import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { ensureBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { EPISODE } from "../src/script.mjs";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "out");
const QC = path.join(OUT, "qc");
fs.mkdirSync(QC, { recursive: true });

function findSystemChrome() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  for (const bin of ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"]) {
    try {
      const p = execFileSync("bash", ["-lc", `command -v ${bin}`], { encoding: "utf8" }).trim();
      if (p && fs.existsSync(p)) return p;
    } catch {}
  }
  return null;
}

const mode = process.argv[2] || "all";
const timeline = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "generated", "timeline.json"), "utf8"));

let browserExecutable = null;
let chromeMode;
try {
  const status = await ensureBrowser();
  if (status && status.type === "no-browser") {
    browserExecutable = findSystemChrome();
    chromeMode = "chrome-for-testing";
    console.log(`[render] Headless shell tidak tersedia; browserExecutable=${browserExecutable || "default"}`);
  } else {
    console.log(`[render] Remotion headless browser siap (${status?.type || "ok"}).`);
  }
} catch (err) {
  browserExecutable = findSystemChrome();
  chromeMode = "chrome-for-testing";
  console.log(`[render] ensureBrowser dilewati; browserExecutable=${browserExecutable || "default"} (${String(err.message).slice(0, 140)})`);
}
if (!browserExecutable && process.env.FORCE_SYSTEM_CHROME === "1") {
  browserExecutable = findSystemChrome();
  chromeMode = "chrome-for-testing";
}

console.log("[render] Bundling src/index.ts ...");
const serveUrl = await bundle({
  entryPoint: path.join(ROOT, "src", "index.ts"),
  outDir: path.join(OUT, "bundle"),
  publicDir: path.join(ROOT, "public"),
  onProgress: (p) => {
    if (p % 25 === 0) process.stdout.write(`[bundle] ${p}%\r`);
  }
});
console.log("\n[render] Bundle siap:", serveUrl);

const common = {
  serveUrl,
  browserExecutable,
  ...(chromeMode ? { chromeMode } : {}),
  chromiumOptions: { gl: "swangle", headless: true },
  timeoutInMilliseconds: 120000,
  logLevel: "info"
};

const composition = await selectComposition({ ...common, id: EPISODE.compositionId });
if (composition.durationInFrames !== timeline.totalFrames) {
  throw new Error(`durationInFrames komposisi (${composition.durationInFrames}) != timeline (${timeline.totalFrames})`);
}
console.log(`[render] Komposisi ${composition.id}: ${composition.width}x${composition.height} @${composition.fps}fps · ${composition.durationInFrames} frame`);

if (mode !== "video") {
const preflightFrames = [];
for (const seg of timeline.segments) {
  preflightFrames.push(seg.startFrame + Math.round(seg.audioFrames * 0.32));
  preflightFrames.push(seg.startFrame + Math.round(seg.audioFrames * 0.82));
}
preflightFrames.push(timeline.totalFrames - Math.round(timeline.tailFrames * 0.45));

const failures = [];
for (const f of preflightFrames) {
  const file = path.join(QC, `preflight-${String(f).padStart(5, "0")}.jpg`);
  try {
    await renderStill({
      ...common,
      composition,
      frame: f,
      output: file,
      imageFormat: "jpeg",
      jpegQuality: 90
    });
    process.stdout.write(`[preflight] frame ${f} OK\n`);
  } catch (err) {
    failures.push({ frame: f, error: String(err.stack || err.message) });
    console.error(`[preflight] frame ${f} GAGAL: ${String(err.message).slice(0, 400)}`);
  }
}
if (failures.length) {
  fs.writeFileSync(path.join(QC, "preflight-errors.json"), JSON.stringify(failures, null, 2));
  throw new Error(`Preflight gagal pada ${failures.length} frame. Render penuh dihentikan.`);
}

await renderStill({
  ...common,
  composition: await selectComposition({ ...common, id: "Thumbnail" }),
  frame: 0,
  output: path.join(OUT, "thumbnail.png"),
  imageFormat: "png"
});
console.log("[render] Thumbnail PNG selesai.");

if (mode === "preflight") {
  console.log("[render] Mode preflight selesai.");
  process.exit(0);
}
}

const rawOut = path.join(OUT, "raw.mp4");
const concurrency = Math.min(
  4,
  Math.max(2, Number(process.env.RENDER_CONCURRENCY || (os.availableParallelism ? os.availableParallelism() : os.cpus().length)))
);
console.log(`[render] Memulai render penuh · concurrency=${concurrency}`);
const t0 = Date.now();
let lastPct = -5;
await renderMedia({
  ...common,
  composition,
  codec: "h264",
  crf: 19,
  pixelFormat: "yuv420p",
  audioCodec: "aac",
  audioBitrate: "192k",
  concurrency,
  imageFormat: "jpeg",
  jpegQuality: 96,
  outputLocation: rawOut,
  onProgress: ({ progress, renderedFrames }) => {
    const elapsedSec = Math.max(1, Math.round((Date.now() - t0) / 1000));
    const fpsEffective = Math.round((renderedFrames / elapsedSec) * 100) / 100;
    const pct = Math.floor(progress * 100);
    if (pct >= lastPct + 5 || pct === 100) {
      lastPct = pct;
      const etaSec = fpsEffective > 0 ? Math.round((composition.durationInFrames - renderedFrames) / fpsEffective) : null;
      fs.writeFileSync(
        path.join(QC, "render-progress.json"),
        JSON.stringify({ pct, renderedFrames, totalFrames: composition.durationInFrames, elapsedSec, fpsEffective, etaSec, concurrency }, null, 2)
      );
      console.log(`[render] ${pct}% (${renderedFrames}/${composition.durationInFrames} frame) · ${fpsEffective} fps · elapsed ${elapsedSec}s`);
    }
  }
});

const stat = fs.statSync(rawOut);
console.log(`[render] Selesai: ${rawOut} (${(stat.size / 1048576).toFixed(2)} MiB) dalam ${Math.round((Date.now() - t0) / 1000)}s`);
