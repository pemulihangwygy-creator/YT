import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { EPISODE, SEGMENTS, TIMING } from "../src/script.mjs";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "out");
const QC = path.join(OUT, "qc");
const VB = path.join(OUT, "voicebank");
const PAKET = path.join(ROOT, "paket");
for (const d of [OUT, QC, VB, PAKET]) fs.mkdirSync(d, { recursive: true });

const timeline = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "generated", "timeline.json"), "utf8"));
const raw = path.join(OUT, "raw.mp4");
const finalMp4 = path.join(OUT, EPISODE.outputName);

function sh(cmd) {
  return execFileSync("bash", ["-lc", cmd], { encoding: "utf8", maxBuffer: 32 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
}

function measureLoudness(file) {
  const log = sh(`ffmpeg -hide_banner -nostats -i "${file}" -map 0:a:0 -af ebur128=peak=true -f null - 2>&1`);
  const summary = log.slice(log.lastIndexOf("Summary:"));
  const iMatch = summary.match(/I:\s*(-?[0-9.]+)\s*LUFS/);
  const pMatch = summary.match(/Peak:\s*(-?[0-9.]+)\s*dBFS/);
  const lraMatch = summary.match(/LRA:\s*([0-9.]+)\s*LU/);
  return {
    integratedLufs: iMatch ? Number(iMatch[1]) : null,
    truePeakDbfs: pMatch ? Number(pMatch[1]) : null,
    lraLu: lraMatch ? Number(lraMatch[1]) : null
  };
}

const before = measureLoudness(raw);
if (before.integratedLufs === null || before.truePeakDbfs === null) {
  throw new Error(`Gagal membaca ebur128: ${JSON.stringify(before)}`);
}
let gainDb = TIMING.targetLufs - before.integratedLufs;
if (before.truePeakDbfs + gainDb > TIMING.maxTruePeakDb) {
  gainDb = TIMING.maxTruePeakDb - before.truePeakDbfs;
}
gainDb = Math.round(gainDb * 100) / 100;
console.log(`[audio] raw I=${before.integratedLufs} LUFS TP=${before.truePeakDbfs} dBFS -> gain ${gainDb} dB`);

sh(
  `ffmpeg -y -hide_banner -loglevel error -i "${raw}" -map 0:v:0 -map 0:a:0 ` +
  `-c:v copy -af "volume=${gainDb}dB,alimiter=limit=0.84:level=false" ` +
  `-c:a aac -b:a 192k -ar 48000 -movflags +faststart -metadata title="${EPISODE.shortTitle}" ` +
  `-metadata artist="${EPISODE.channel}" "${finalMp4}"`
);
const after = measureLoudness(finalMp4);
console.log(`[audio] final I=${after.integratedLufs} LUFS TP=${after.truePeakDbfs} dBFS`);

function srtTime(sec) {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const r = ms % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(r).padStart(3, "0")}`;
}
function vttTime(sec) {
  return srtTime(sec).replace(",", ".");
}

let srt = "";
let vtt = "WEBVTT\n\n";
let n = 1;
for (const seg of timeline.segments) {
  for (const c of seg.cues) {
    const t0 = (seg.startFrame + c.sf) / timeline.fps;
    const t1 = Math.max(t0 + 0.3, (seg.startFrame + c.ef) / timeline.fps);
    srt += `${n}\n${srtTime(t0)} --> ${srtTime(t1)}\n${c.text}\n\n`;
    vtt += `${vttTime(t0)} --> ${vttTime(t1)}\n${c.text}\n\n`;
    n += 1;
  }
}
fs.writeFileSync(path.join(OUT, "subtitle-id.srt"), srt);
fs.writeFileSync(path.join(OUT, "subtitle-id.vtt"), vtt);

// Master VO MP3 with exact episode gaps (never WAV).
const inputs = timeline.segments.map((s) => `-i "${path.join(ROOT, "public", s.file)}"`).join(" ");
const filterParts = timeline.segments.map((s, i) => {
  const delayMs = Math.round((s.startFrame / timeline.fps) * 1000);
  return `[${i}:a]aresample=48000,adelay=${delayMs}|${delayMs}[a${i}]`;
});
const mixIn = timeline.segments.map((_s, i) => `[a${i}]`).join("");
const totalMs = Math.ceil((timeline.totalFrames / timeline.fps) * 1000);
const voFilter =
  filterParts.join(";") +
  `;${mixIn}amix=inputs=${timeline.segments.length}:normalize=0,` +
  `volume=${gainDb}dB,alimiter=limit=0.84:level=false,apad=whole_dur=${(totalMs / 1000).toFixed(3)}[vo]`;
const masterVo = path.join(VB, `VO-Anakteladan28-Rute-Rahasia-Hijrah-master.mp3`);
sh(
  `ffmpeg -y -hide_banner -loglevel error ${inputs} -filter_complex "${voFilter}" ` +
  `-map "[vo]" -t ${(totalMs / 1000).toFixed(3)} -c:a libmp3lame -b:a 192k -ar 48000 "${masterVo}"`
);
sh(
  `ffmpeg -y -hide_banner -loglevel error -i "${path.join(ROOT, "public", "voicebank", "narrator-reference.mp3")}" ` +
  `-ar 48000 -c:a libmp3lame -b:a 192k "${path.join(VB, "VOICE-BANK-Anakteladan28-Narator-Pria-Referensi.mp3")}"`
);

// Thumbnail JPG + QC stills extracted from FINAL mp4.
sh(`ffmpeg -y -hide_banner -loglevel error -i "${path.join(OUT, "thumbnail.png")}" -q:v 2 "${path.join(OUT, "thumbnail.jpg")}"`);
const midFrames = timeline.segments.map((s) => s.startFrame + Math.round(s.audioFrames * 0.55));
for (let i = 0; i < midFrames.length; i += 1) {
  const t = (midFrames[i] / timeline.fps).toFixed(3);
  sh(`ffmpeg -y -hide_banner -loglevel error -ss ${t} -i "${finalMp4}" -frames:v 1 -q:v 3 "${path.join(QC, `final-y${i + 1}.jpg`)}"`);
}
sh(
  `ffmpeg -y -hide_banner -loglevel error ` +
  timeline.segments.map((_s, i) => `-i "${path.join(QC, `final-y${i + 1}.jpg`)}"`).join(" ") +
  ` -filter_complex "${timeline.segments.map((_s, i) => `[${i}:v]scale=360:640[v${i}]`).join(";")};` +
  `${timeline.segments.map((_s, i) => `[v${i}]`).join("")}xstack=inputs=9:layout=0_0|w0_0|w0+w1_0|0_h0|w0_h0|w0+w1_h0|0_h0+h3|w0_h0+h3|w0+w1_h0+h3:fill=0x1c2a30[out]" ` +
  `-map "[out]" -q:v 3 "${path.join(QC, "contact-sheet.jpg")}"`
);

const chapterLines = timeline.segments
  .map((s) => `${s.timestamp} ${s.numeral}. ${s.chapter}`)
  .join("\n");

const tagLine = EPISODE.tags.join(", ");
const descriptionFull = [
  EPISODE.descriptionLead,
  "",
  "DALAM VIDEO INI:",
  chapterLines,
  "",
  "WAWASAN UTAMA:",
  EPISODE.descriptionInsight,
  "",
  "RUJUKAN & CATATAN RIWAYAT:",
  ...EPISODE.sources.map((s, i) => `${i + 1}. ${s}`),
  "",
  `${EPISODE.channel} menyajikan kisah, ilmu, fakta, dan wawasan Islam secara lugas, terstruktur, dan bersumber jelas. Subscribe untuk episode berikutnya, Sahabat.`,
  "",
  EPISODE.hashtags.join(" ")
].join("\n");

const bar = "=".repeat(72);
const sub = "-".repeat(72);
const youtubeTxt = [
  bar,
  `PAKET UPLOAD YOUTUBE — ${EPISODE.channel}`,
  `Episode: ${EPISODE.code} · Rute Rahasia Hijrah & Tiga Malam di Gua Tsur`,
  `Durasi: ${timeline.totalSeconds.toFixed(2)} detik (${Math.floor(timeline.totalSeconds / 60)}:${String(Math.round(timeline.totalSeconds % 60)).padStart(2, "0")}) · 1080x1920 (9:16) · ${timeline.fps} fps`,
  `Audio: VO pria Indonesia (MP3/AAC 48 kHz 192 kbps) · ${after.integratedLufs} LUFS · TP ${after.truePeakDbfs} dBFS`,
  bar,
  "",
  sub,
  "JUDUL UTAMA (siap tempel — di bawah 100 karakter)",
  sub,
  EPISODE.titles[0],
  "",
  "OPSION JUDUL ALTERNATIF:",
  `2. ${EPISODE.titles[1]}`,
  `3. ${EPISODE.titles[2]}`,
  "",
  sub,
  "DESKRIPSI (siap tempel)",
  sub,
  descriptionFull,
  "",
  sub,
  "HASHTAG",
  sub,
  `3 hashtag utama (Shorts/judul): ${EPISODE.shortHashtags.join(" ")}`,
  `Set lengkap: ${EPISODE.hashtags.join(" ")}`,
  "",
  sub,
  `TAGS (koma — ${tagLine.length}/500 karakter)`,
  sub,
  tagLine,
  "",
  sub,
  "KOMENTAR PINNED",
  sub,
  EPISODE.pinnedComment,
  "",
  sub,
  "PENGATURAN UNGGAHAN",
  sub,
  "- Kategori: Pendidikan",
  "- Bahasa video & caption: Bahasa Indonesia (id)",
  "- Audiens: Bukan konten khusus anak-anak",
  "- Subtitle: unggah subtitle-id.srt",
  "- Cover/frame representatif: thumbnail.jpg (1080x1920)",
  `- Teks thumbnail: ${EPISODE.thumbnailText.line1} ${EPISODE.thumbnailText.line2}`,
  "",
  sub,
  "CATATAN PRODUKSI",
  sub,
  `- Watermark "${EPISODE.channel}" di pojok kanan atas sepanjang video.`,
  `- Identitas visual khusus episode: ${EPISODE.identity} (bukan template episode sebelumnya).`,
  "- Visual 100% vektor 2D dari kode Remotion (SVG/DOM): tanpa gambar AI, tanpa 3D, tanpa efek partikel.",
  "- Tidak menggambarkan sosok Rasulullah ﷺ.",
  "- Caption & beat animasi dikunci ke timestamp klip VO per segmen; seluruh render dilakukan di GitHub Actions.",
  "- Tidak ada file audio berformat .wav.",
  ""
].join("\n");

if (tagLine.length > 500) console.warn(`[paket] Peringatan: tags ${tagLine.length} karakter (>500)`);
if ([...EPISODE.titles[0]].length > 100) console.warn("[paket] Peringatan: judul utama >100 karakter");

fs.writeFileSync(path.join(PAKET, "youtube-metadata.txt"), youtubeTxt);
fs.writeFileSync(path.join(OUT, "paket-youtube-RuteRahasiaHijrah.txt"), youtubeTxt);

const naskah = [
  `NASKAH VO — ${EPISODE.channel} · ${EPISODE.code}`,
  `Narator: pria Indonesia (voice-00) · format MP3`,
  "",
  ...timeline.segments.map((s) => [
    `[${s.timestamp}] ${s.id.toUpperCase()} — ${s.kicker} (${s.audioDurationSec.toFixed(2)} dtk · ${s.source})`,
    s.text,
    `Klip: public/${s.file} | startFrame=${s.startFrame} | audioFrames=${s.audioFrames} | align=${s.alignEngine}`,
    ""
  ].join("\n"))
].join("\n");
fs.writeFileSync(path.join(OUT, "naskah-vo.txt"), naskah);

const metadataJson = {
  channel: EPISODE.channel,
  episode: EPISODE.code,
  title: EPISODE.titles[0],
  alternativeTitles: EPISODE.titles.slice(1),
  description: descriptionFull,
  hashtags: EPISODE.hashtags,
  shortHashtags: EPISODE.shortHashtags,
  tags: EPISODE.tags,
  tagsCharCount: tagLine.length,
  categoryId: "27",
  defaultLanguage: "id",
  madeForKids: false,
  pinnedComment: EPISODE.pinnedComment,
  files: {
    video: EPISODE.outputName,
    subtitleSrt: "subtitle-id.srt",
    subtitleVtt: "subtitle-id.vtt",
    thumbnailJpg: "thumbnail.jpg",
    thumbnailPng: "thumbnail.png",
    script: "naskah-vo.txt"
  },
  chapters: timeline.segments.map((s) => ({ time: s.timestamp, seconds: s.startSec, title: `${s.numeral}. ${s.chapter}` })),
  sources: EPISODE.sources,
  loudness: { before, gainDb, after }
};
fs.writeFileSync(path.join(OUT, "metadata.json"), JSON.stringify(metadataJson, null, 2) + "\n");

const probe = sh(
  `ffprobe -v error -show_entries format=duration,size,bit_rate:stream=index,codec_name,codec_type,width,height,r_frame_rate,sample_rate,channels ` +
  `-of json "${finalMp4}"`
);
const probeJson = JSON.parse(probe);
const sizeMb = fs.statSync(finalMp4).size / 1048576;
const wavs = sh(`find . -path ./node_modules -prune -o -path ./.git -prune -o -iname "*.wav" -print`).trim();
const report = {
  ok: true,
  video: EPISODE.outputName,
  sizeMiB: Math.round(sizeMb * 100) / 100,
  underDriveLimit100MB: fs.statSync(finalMp4).size < 100 * 1048576,
  wavFilesFound: wavs ? wavs.split("\n") : [],
  mainFileLines: Number(sh(`wc -l < "${path.join(ROOT, EPISODE.mainFile)}"`).trim()),
  sceneFiles: SEGMENTS.map((s) => `scenes/${s.id}.mjs`),
  probe: probeJson,
  loudness: { before, gainDb, after },
  alignEngines: timeline.engines,
  cueCount: n - 1,
  totalFrames: timeline.totalFrames,
  totalSeconds: timeline.totalSeconds
};
fs.writeFileSync(path.join(QC, "report.json"), JSON.stringify(report, null, 2) + "\n");

if (!report.underDriveLimit100MB) throw new Error(`Video ${report.sizeMiB} MiB melebihi batas upload 100 MB.`);
if (report.wavFilesFound.length) throw new Error(`Ditemukan file .wav: ${report.wavFilesFound.join(", ")}`);

const zipPath = path.join(OUT, "Anakteladan28-Rute-Rahasia-Hijrah-upload-pack.zip");
sh(
  `cd "${OUT}" && rm -f "${zipPath}" && zip -q -9 "${zipPath}" ` +
  `paket-youtube-RuteRahasiaHijrah.txt metadata.json naskah-vo.txt subtitle-id.srt subtitle-id.vtt thumbnail.jpg thumbnail.png qc/report.json && ` +
  `cd "${ROOT}" && zip -q -9 "${zipPath}" src/generated/timeline.json`
);

console.log(`[finalize] Video: ${finalMp4} (${report.sizeMiB} MiB)`);
console.log(`[finalize] Paket ZIP: ${zipPath}`);
console.log(`[finalize] Cue subtitle: ${n - 1} · Main file: ${report.mainFileLines} baris`);
