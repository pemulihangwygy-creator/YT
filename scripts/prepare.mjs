import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { EPISODE, SEGMENTS, TIMING } from "../src/script.mjs";

const ROOT = process.cwd();
const fps = TIMING.fps;
const OFFLINE = process.argv.includes("--offline");

function hasBin(bin) {
  if (OFFLINE) return false;
  try {
    execFileSync("bash", ["-lc", `command -v ${bin}`], { stdio: ["ignore", "pipe", "pipe"] });
    return true;
  } catch {
    return false;
  }
}

const HAS_FFPROBE = hasBin("ffprobe");
const HAS_FFMPEG = hasBin("ffmpeg");

function run(cmd, args, opts = {}) {
  return execFileSync(cmd, args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024, ...opts });
}

function probeMp3Header(file) {
  const buf = fs.readFileSync(file);
  const bitratesV1L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
  const bitratesV2L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
  const rates = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
  let i = buf.length > 3 && buf.toString("ascii", 0, 3) === "ID3" ? 10 + ((buf[6] & 127) << 21 | (buf[7] & 127) << 14 | (buf[8] & 127) << 7 | (buf[9] & 127)) : 0;
  let frames = 0;
  let seconds = 0;
  let first = null;
  while (i + 4 < buf.length) {
    const h = (buf[i] << 24) | (buf[i + 1] << 16) | (buf[i + 2] << 8) | buf[i + 3];
    if (((h >>> 21) & 0x7ff) !== 0x7ff) { i += 1; continue; }
    const ver = (h >>> 19) & 3;
    const layer = (h >>> 17) & 3;
    const brIdx = (h >>> 12) & 15;
    const srIdx = (h >>> 10) & 3;
    const pad = (h >>> 9) & 1;
    if (ver === 1 || layer !== 1 || brIdx === 0 || brIdx === 15 || srIdx === 3) { i += 1; continue; }
    const sr = rates[ver][srIdx];
    const kbps = ver === 3 ? bitratesV1L3[brIdx] : bitratesV2L3[brIdx];
    const samples = ver === 3 ? 1152 : 576;
    const len = Math.floor(((ver === 3 ? 144 : 72) * kbps * 1000) / sr) + pad;
    if (len <= 4) { i += 1; continue; }
    if (!first && i + 36 < buf.length) {
      const side = ver === 3 ? ((h >>> 6) & 1 ? 17 : 32) : ((h >>> 6) & 1 ? 9 : 17);
      const tagOff = i + 4 + side;
      const tag = buf.toString("ascii", tagOff, tagOff + 4);
      if (tag === "Xing" || tag === "Info") {
        const flags = buf.readUInt32BE(tagOff + 4);
        if (flags & 1) {
          const total = buf.readUInt32BE(tagOff + 8);
          if (total > 0) return (total * samples) / sr;
        }
      }
    }
    first = first || { sr, kbps };
    frames += 1;
    seconds += samples / sr;
    i += len;
  }
  if (!frames) throw new Error(`MP3 frame tidak ditemukan: ${file}`);
  return Math.round(seconds * 1000) / 1000;
}

function probeDuration(file) {
  if (!HAS_FFPROBE) return probeMp3Header(file);
  const out = run("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1",
    file
  ]);
  const d = Number.parseFloat(out.trim());
  if (!Number.isFinite(d) || d <= 0) throw new Error(`Durasi tidak valid: ${file}`);
  return d;
}

function detectEdges(file, dur) {
  if (!HAS_FFMPEG) return { lead: 0.04, end: Math.round((dur - 0.08) * 1000) / 1000 };
  let txt = "";
  try {
    run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "silencedetect=noise=-38dB:d=0.08", "-f", "null", "-"], { stdio: ["ignore", "pipe", "pipe"] });
  } catch (err) {
    txt = String(err.stderr || "");
  }
  try {
    const p = execFileSync("bash", ["-lc", `ffmpeg -hide_banner -nostats -i "${file}" -af silencedetect=noise=-38dB:d=0.08 -f null - 2>&1`], { encoding: "utf8" });
    txt += "\n" + p;
  } catch {}
  const starts = [...txt.matchAll(/silence_start:\s*([0-9.]+)/g)].map((m) => Number(m[1]));
  const ends = [...txt.matchAll(/silence_end:\s*([0-9.]+)/g)].map((m) => Number(m[1]));
  let lead = 0.03;
  if (starts.length && starts[0] <= 0.08 && ends.length) {
    lead = Math.min(0.35, Math.max(0.0, ends[0] - 0.02));
  }
  let end = dur - 0.05;
  const lastStart = starts.length ? starts[starts.length - 1] : null;
  if (lastStart !== null && dur - lastStart < 0.8 && lastStart > dur * 0.5) {
    end = lastStart + 0.12;
  }
  end = Math.min(dur, Math.max(dur * 0.7, end));
  return { lead: Math.round(lead * 1000) / 1000, end: Math.round(end * 1000) / 1000 };
}

function syllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 1;
  const groups = w.replace(/[aiueo]+/g, "V").match(/V/g);
  return Math.max(1, groups ? groups.length : Math.ceil(w.length / 3));
}

function fallbackWords(tokens, lead, speechDur) {
  const weights = tokens.map((t) => {
    let w = 0.55 + syllables(t) * 0.62;
    if (/[,;:]$/.test(t)) w += 0.9;
    if (/[.?!]$/.test(t)) w += 1.5;
    return w;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let t = lead;
  return tokens.map((tok, i) => {
    const dur = (weights[i] / total) * speechDur;
    const item = { w: tok, start: Math.round(t * 1000) / 1000, end: Math.round((t + dur * 0.9) * 1000) / 1000 };
    t += dur;
    return item;
  });
}

function normalize(s) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function mmss(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

let cursor = TIMING.leadFrames;
const built = [];
const engines = [];

for (let i = 0; i < SEGMENTS.length; i += 1) {
  const seg = SEGMENTS[i];
  const audioPath = path.join(ROOT, "public", seg.file);
  if (!fs.existsSync(audioPath)) throw new Error(`VO hilang: ${seg.file}`);
  if (/\.wav$/i.test(seg.file)) throw new Error("Format .wav dilarang.");
  const dur = probeDuration(audioPath);
  const { lead, end } = detectEdges(audioPath, dur);
  const speechDur = Math.max(0.5, end - lead);
  const tokens = seg.text.split(/\s+/).filter(Boolean);
  const cueText = seg.cues.map((c) => c.t).join(" ");
  if (cueText !== seg.text) {
    throw new Error(`Cues ${seg.id} tidak identik dengan naskah:\n${cueText}\n!=\n${seg.text}`);
  }

  let engine = OFFLINE ? "offline-syllable" : "syllable-fallback";
  let words = null;
  try {
    if (OFFLINE) throw new Error("mode offline");
    const raw = run("python3", [path.join(ROOT, "scripts", "align.py"), audioPath, seg.text, String(lead), String(speechDur)], { stdio: ["ignore", "pipe", "pipe"] });
    const parsed = JSON.parse(raw.trim().split("\n").pop());
    if (parsed.ok && Array.isArray(parsed.words) && parsed.words.length === tokens.length) {
      words = parsed.words;
      engine = parsed.engine;
    } else if (parsed.error) {
      console.log(`[prepare] ${seg.id}: whisper fallback (${parsed.error})`);
    }
  } catch (err) {
    console.log(`[prepare] ${seg.id}: aligner tidak tersedia (${String(err.message).slice(0, 120)})`);
  }
  if (!words) words = fallbackWords(tokens, lead, speechDur);
  engines.push({ id: seg.id, engine });

  // Enforce strict monotonicity.
  for (let w = 1; w < words.length; w += 1) {
    if (words[w].start < words[w - 1].end - 0.01) {
      words[w].start = Math.round((words[w - 1].end - 0.01) * 1000) / 1000;
    }
    if (words[w].end <= words[w].start) {
      words[w].end = Math.round((words[w].start + 0.05) * 1000) / 1000;
    }
    words[w].w = tokens[w];
  }

  const audioFrames = Math.ceil(dur * fps);
  const durationInFrames = audioFrames + TIMING.holdFrames;
  const startFrame = cursor;
  const endFrame = startFrame + durationInFrames;

  // Build cues with exact word spans.
  let wi = 0;
  const cues = seg.cues.map((c, ci) => {
    const n = c.t.split(/\s+/).filter(Boolean).length;
    const w0 = wi;
    const w1 = wi + n - 1;
    wi += n;
    const start = Math.max(0, words[w0].start - 0.03);
    const nextCueStart = ci < seg.cues.length - 1 ? null : end;
    const rawEnd = Math.max(start + 0.25, words[w1].end + 0.12);
    const hiIndices = [];
    for (let k = w0; k <= w1; k += 1) {
      if ((c.hi || []).some((h) => normalize(h) === normalize(tokens[k]))) {
        hiIndices.push(k - w0);
      }
    }
    return {
      id: `${seg.id}-c${ci + 1}`,
      text: c.t,
      w0,
      w1,
      hi: hiIndices,
      start: Math.round(start * 1000) / 1000,
      end: Math.round(rawEnd * 1000) / 1000,
      nextStart: nextCueStart
    };
  });
  for (let ci = 0; ci < cues.length; ci += 1) {
    const nextStart = ci < cues.length - 1 ? cues[ci + 1].start : end + 0.18;
    cues[ci].nextStart = Math.round(nextStart * 1000) / 1000;
    cues[ci].end = Math.round(Math.max(cues[ci].start + 0.25, Math.min(Math.max(cues[ci].end, nextStart - 0.02), nextStart)) * 1000) / 1000;
    cues[ci].sf = Math.max(0, Math.round(cues[ci].start * fps));
    cues[ci].ef = Math.min(durationInFrames, Math.max(cues[ci].sf + 8, Math.round((nextStart - 0.02) * fps)));
    cues[ci].words = [];
    for (let k = cues[ci].w0; k <= cues[ci].w1; k += 1) {
      cues[ci].words.push({
        w: tokens[k],
        globalIndex: k,
        localIndex: k - cues[ci].w0,
        start: words[k].start,
        end: words[k].end,
        sf: Math.max(0, Math.round(words[k].start * fps)),
        ef: Math.max(0, Math.round(words[k].end * fps))
      });
    }
  }

  const beats = {};
  const beatEntries = Object.entries(seg.beats || {});
  for (let b = 0; b < beatEntries.length; b += 1) {
    const [key, target] = beatEntries[b];
    const nt = normalize(target);
    const idx = tokens.findIndex((t) => normalize(t) === nt);
    if (idx >= 0) {
      beats[key] = Math.max(0, Math.round(words[idx].start * fps));
    } else {
      beats[key] = Math.round(((b + 1) / (beatEntries.length + 1)) * audioFrames);
    }
  }

  built.push({
    id: seg.id,
    index: i,
    numeral: seg.numeral,
    kicker: seg.kicker,
    chapter: seg.chapter,
    source: seg.source,
    accent: seg.accent,
    file: seg.file,
    text: seg.text,
    audioDurationSec: Math.round(dur * 1000) / 1000,
    speechStartSec: lead,
    speechEndSec: end,
    audioFrames,
    startFrame,
    durationInFrames,
    endFrame,
    startSec: Math.round((startFrame / fps) * 100) / 100,
    timestamp: mmss(startFrame / fps),
    alignEngine: engine,
    words: words.map((w, k) => ({
      w: tokens[k],
      start: w.start,
      end: w.end,
      sf: Math.max(0, Math.round(w.start * fps)),
      ef: Math.max(0, Math.round(w.end * fps))
    })),
    cues,
    beats
  });

  cursor = endFrame + TIMING.gapFrames;
  console.log(`[prepare] ${seg.id}: ${dur.toFixed(2)}s · ${audioFrames}f VO · start ${startFrame}f (${mmss(startFrame / fps)}) · ${engine}`);
}

const last = built[built.length - 1];
const totalFrames = last.endFrame + TIMING.tailFrames;
const timeline = {
  episode: EPISODE.code,
  slug: EPISODE.slug,
  fps,
  width: TIMING.width,
  height: TIMING.height,
  leadFrames: TIMING.leadFrames,
  gapFrames: TIMING.gapFrames,
  tailFrames: TIMING.tailFrames,
  totalFrames,
  totalSeconds: Math.round((totalFrames / fps) * 100) / 100,
  generatedAt: new Date().toISOString(),
  engines,
  segments: built
};

fs.mkdirSync(path.join(ROOT, "src", "generated"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "src", "generated", "timeline.json"), JSON.stringify(timeline, null, 2) + "\n");
console.log(`[prepare] TOTAL ${totalFrames} frame (${(totalFrames / fps).toFixed(2)} dtk) -> src/generated/timeline.json`);
