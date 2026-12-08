#!/usr/bin/env node
// Anakteladan28 studio builder.
//  node studio/src/build.mjs ep-002 --still 42       -> one preview frame
//  node studio/src/build.mjs ep-002 --sheet 8        -> contact sheet of beat frames
//  node studio/src/build.mjs ep-002                  -> full episode (audio + frames + cuts)
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { renderFrame, shotAt, SHOTS, FADE, renderThumb } from './art/ep002.mjs';

globalThis.__canvas = { createCanvas };
const ROOT = process.cwd();
const args = process.argv.slice(2);
const logLines = [];
const log = (...a) => { const line = a.map(String).join(" "); logLines.push(line); console.log(line); };
const writeLog = () => {
  try {
    const dir = path.join(process.cwd(), 'deliveries');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'RENDER-ERROR.log'), logLines.slice(-500).join('\n'));
  } catch (e) { /* ignore */ }
};
process.on('uncaughtException', (e) => { log('FATAL', e && e.stack ? e.stack : e); writeLog(); process.exit(1); });
process.on('exit', (code) => { if (code !== 0) writeLog(); });
const epId = args.find((a) => a.startsWith('ep-')) || 'ep-002';
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
const EP = path.join(ROOT, 'studio', 'episodes', epId);
const OUT = path.join(EP, 'out');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const W = 720, H = 1280, FPS = 30;
const meta = JSON.parse(fs.readFileSync(path.join(EP, 'meta.json'), 'utf8'));

for (const [file, fam] of [['Marcellus-Regular.ttf', 'Mar'], ['Poppins-SemiBold.ttf', 'PopS'], ['Poppins-Medium.ttf', 'PopM']]) {
  const p = path.join(ROOT, 'studio', 'fonts', file);
  if (fs.existsSync(p)) GlobalFonts.registerFromPath(p, fam);
}
const fonts = { serif: 'Mar', sans: 'PopS', sansM: 'PopM' };
const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');

function probeDuration(file) {
  // robust in both environments: parse ffmpeg's banner (ffprobe may be absent)
  const r = spawnSync('ffmpeg', ['-hide_banner', '-i', file], { encoding: 'utf8' });
  const m = (r.stderr || '').match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  if (!m) return 0;
  return (+m[1]) * 3600 + (+m[2]) * 60 + parseFloat(m[3]);
}
function run(cmd, argv, label) {
  log('>', label);
  const r = spawnSync(cmd, argv, { encoding: 'utf8' });
  if (r.stdout) log(r.stdout.trim().split('\n').slice(-3).join('\n'));
  if (r.stderr) log(r.stderr.trim().split('\n').slice(-6).join('\n'));
  if (r.status !== 0) { log(`${label} FAILED (exit ${r.status})`); process.exit(1); }
}

// ---------- preview modes ----------
const still = opt('still', null);
if (still !== null) {
  const t = parseFloat(still);
  renderFrame(ctx, t, { fonts });
  const { shot, local } = shotAt(t);
  const p = path.join(OUT, `still-${shot.id}-${local.toFixed(1)}.jpg`);
  fs.writeFileSync(p, canvas.toBuffer('image/jpeg', 94));
  log('wrote', p);
  process.exit(0);
}
const thumb = opt('thumb', null);
if (thumb !== null) {
  renderThumb(ctx, { fonts });
  const p = path.join(EP, 'thumb.jpg');
  fs.writeFileSync(p, canvas.toBuffer('image/jpeg', 95));
  log('wrote', p);
  process.exit(0);
}
const times = opt('times', null);
if (times !== null) {
  const ts = times.split(',').map(Number);
  const cols = ts.length <= 3 ? ts.length : 3, rows = Math.ceil(ts.length / cols);
  const tw = Math.floor(900 / cols), th = Math.round(tw * H / W);
  const sc = createCanvas(cols * tw, rows * th);
  const sx = sc.getContext('2d');
  ts.forEach((t, i) => {
    renderFrame(ctx, t, { fonts });
    const col = i % cols, row = Math.floor(i / cols);
    sx.drawImage(canvas, col * tw, row * th, tw, th);
    sx.fillStyle = 'rgba(0,0,0,0.65)'; sx.fillRect(col * tw, row * th, 150, 26);
    sx.fillStyle = '#fff'; sx.font = '600 16px "PopS"'; sx.fillText(`t=${t}`, col * tw + 8, row * th + 19);
  });
  fs.writeFileSync(path.join(OUT, 'times.jpg'), sc.toBuffer('image/jpeg', 92));
  log('times sheet written');
  process.exit(0);
}
const sheet = opt('sheet', null);
if (sheet !== null) {
  const n = parseInt(sheet, 10);
  const cols = 3, rows = Math.ceil(n / cols);
  const tw = 300, th = Math.round(tw * H / W);
  const sc = createCanvas(cols * tw, rows * th);
  const sx = sc.getContext('2d');
  const beats = [];
  let acc = 0;
  for (const s of SHOTS) { beats.push(acc + Math.min(10, s.dur * 0.45)); acc += s.dur; }
  beats.push(totalDurationEstimate());
  fs.mkdirSync(path.join(OUT, 'sheet'), { recursive: true });
  for (let i = 0; i < n; i++) {
    const t = Math.min(beats[Math.min(i, beats.length - 1)] + (i >= beats.length ? i : 0), 999);
    renderFrame(ctx, t, { fonts });
    fs.writeFileSync(path.join(OUT, 'sheet', `s${i}.jpg`), canvas.toBuffer('image/jpeg', 92));
    const col = i % cols, row = Math.floor(i / cols);
    sx.drawImage(canvas, col * tw, row * th, tw, th);
    sx.fillStyle = 'rgba(0,0,0,0.6)'; sx.fillRect(col * tw, row * th, 240, 26);
    sx.fillStyle = '#fff'; sx.font = '600 16px "Poppins"'; sx.fillText(`t=${t.toFixed(1)}`, col * tw + 8, row * th + 19);
  }
  fs.writeFileSync(path.join(OUT, 'sheet.jpg'), sc.toBuffer('image/jpeg', 92));
  log('sheet written');
  process.exit(0);
}
function totalDurationEstimate() {
  const voFiles = fs.readdirSync(path.join(EP, 'vo')).filter((f) => f.endsWith('.mp3')).sort();
  const d = voFiles.reduce((a, f) => a + probeDuration(path.join(EP, 'vo', f)), 0);
  return d + (meta.leadIn ?? 1.2) + (meta.tail ?? 3.0);
}

// ---------- full render ----------
const voFiles = fs.readdirSync(path.join(EP, 'vo')).filter((f) => f.endsWith('.mp3')).sort();
const voDur = voFiles.reduce((a, f) => a + probeDuration(path.join(EP, 'vo', f)), 0);
const leadIn = meta.leadIn ?? 1.2;
const tail = meta.tail ?? 3.0;
let duration = Math.ceil((voDur + leadIn + tail) * 10) / 10;
const limit = opt('limit', null);
if (limit) duration = Math.min(duration, parseFloat(limit));
log(`VO ${voDur.toFixed(2)}s  video ${duration}s  shots ${SHOTS.map(s => s.dur).join('+')}`);

// music bed: soft pad + sparse plucked "santur" notes, generated as audio
const music = path.join(OUT, 'bed.wav');
// twelve plucked notes (santur-like) over a soft pad; commas escaped for the filter parser
const notes = [220, 261.63, 329.63, 392, 293.66, 349.23];
const expr = [];
for (let i = 0; i < 12; i++) {
  const f = notes[i % notes.length] / 2;
  const start = (i * 2.6 + 1.0).toFixed(2);
  expr.push(`if(gte(t\\,${start})\\,${f.toFixed(2)}*0.09*exp(-(t-${start})*1.6)*sin(2*PI*${f.toFixed(2)}*(t-${start}))\\,0)`);
}
const pluck = expr.join('+');
const pad = `0.030*(0.65+0.35*sin(2*PI*0.04*t))*sin(2*PI*110*t)+0.020*(0.6+0.4*cos(2*PI*0.031*t))*sin(2*PI*164.81*t)+0.010*sin(2*PI*329.63*t)`;
run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi',
  '-i', `aevalsrc=${pad}+0.5*(${pluck}):s=48000:d=${duration}`,
  '-af', 'lowpass=f=2600,aecho=0.7:0.6:220|380:0.25|0.18',
  '-c:a', 'pcm_s16le', music], 'music');

// voice track: concat + gentle level, delayed to leadIn
const ffIn = [];
voFiles.forEach((f) => ffIn.push('-i', path.join(EP, 'vo', f)));
ffIn.push('-i', music);
const fc = [];
voFiles.forEach((_, i) => fc.push(`[${i}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=mono,apad=pad_dur=0.35[v${i}]`));
fc.push(`${voFiles.map((_, i) => `[v${i}]`).join('')}concat=n=${voFiles.length}:v=0:a=1[vo]`);
fc.push(`[vo]highpass=f=70,lowpass=f=13000,acompressor=threshold=-20dB:ratio=2.6:attack=14:release=240:makeup=2,volume=1.15[voP]`);
fc.push(`[voP]adelay=${Math.round(leadIn * 1000)}|${Math.round(leadIn * 1000)},apad,atrim=0:${duration}[voD]`);
fc.push(`[${voFiles.length}:a]volume=0.42,atrim=0:${duration}[bed]`);
fc.push(`[voD][bed]amix=inputs=2:duration=first:dropout_transition=0,afade=t=out:st=${(duration - 3.2).toFixed(2)}:d=3.2[mix]`);
run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...ffIn, '-filter_complex', fc.join(';'), '-map', '[mix]',
  '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', path.join(OUT, 'audio.m4a')], 'audio');

// ---------- subtitles (SRT) ----------
function buildSrt(duration) {
  const cues = meta.srt || [];
  const parts = voFiles.map((f) => probeDuration(path.join(EP, 'vo', f)));
  const fmt = (x) => {
    const hh = String(Math.floor(x / 3600)).padStart(2, '0');
    const mm = String(Math.floor((x % 3600) / 60)).padStart(2, '0');
    const ss = String(Math.floor(x % 60)).padStart(2, '0');
    const ms = String(Math.round((x - Math.floor(x)) * 1000)).padStart(3, '0');
    return `${hh}:${mm}:${ss},${ms}`;
  };
  // split long cues at ", " so each subtitle stays readable (max ~52 chars)
  const chunks = [];
  for (const c of cues) {
    const text = c.text.trim();
    if (text.length <= 52) { chunks.push({ part: c.part, text }); continue; }
    const words = text.split(' ');
    let line = '';
    for (const w of words) {
      if ((line + ' ' + w).trim().length > 48) { chunks.push({ part: c.part, text: line.trim() }); line = w; }
      else line += ' ' + w;
    }
    if (line.trim()) chunks.push({ part: c.part, text: line.trim() });
  }
  let n = 1, cursor = leadIn;
  const out = [];
  parts.forEach((pd, pi) => {
    const lines = chunks.filter((c) => c.part === pi + 1);
    const weights = lines.map((c) => 0.6 + c.text.length / 40 + (c.text.match(/[,.]/g) ? 0.35 : 0));
    const total = weights.reduce((a, b) => a + b, 0) || 1;
    let t = cursor;
    lines.forEach((line, li) => {
      const dur = (weights[li] / total) * pd;
      const a = t + 0.05;
      const b = Math.min(t + dur - 0.08, duration - 0.4);
      if (b > a) out.push(`${n++}\n${fmt(a)} --> ${fmt(b)}\n${line.text}\n`);
      t += dur;
    });
    cursor += pd;
  });
  return out.join('\n');
}

// ---------- YouTube package ----------
function buildPackage(duration) {
  const stamp = (x) => {
    const mm = Math.floor(x / 60);
    const ss = String(Math.floor(x % 60)).padStart(2, '0');
    return `${mm}:${ss}`;
  };
  const chapters = [];
  const names = meta.chapters || [];
  let acc = 0;
  for (let i = 0; i < SHOTS.length; i++) {
    if (acc > duration - 6) break;
    chapters.push(`${stamp(acc)} ${names[i] || SHOTS[i].id}`);
    acc += SHOTS[i].dur;
  }
  const body = `# ${meta.youtubeTitle}

JENIS: paket upload YouTube (siap copy-paste)

## JUDUL
${meta.youtubeTitle}

## DESKRIPSI
${meta.description}

## HASHTAG
${meta.hashtags.join(' ')}

## TAG (isi kolom "Tag" YouTube, pisahkan dengan koma)
${meta.tags.join(', ')}

## CHAPTER
${chapters.join('\n')}

## THUMBNAIL
thumb.jpg (720x1280, vertikal)

## ATURAN UPLOAD
- Judul: tempel dari bagian JUDUL
- Deskripsi: tempel dari bagian DESKRIPSI, lalu tambahkan baris hashtag di paling bawah
- Tag: tempel dari bagian TAG
- Thumbnail: thumb.jpg
- Subtitle: ep-002.srt (opsional, sudah sinkron dengan narasi)
- Kategori: Education / People & Blogs · Bahasa: Indonesia · Komentar: aktif
`;
  return body;
}

// ---------- video segments (one per shot) with crossfades ----------
const shotsWithChapter = SHOTS.map((s, i) => ({ ...s, chapter: (meta.chapters || [])[i] || s.id }));
const totalFrames = Math.round(duration * FPS);
let acc = 0;
const segs = [];
for (const s of shotsWithChapter) {
  let dur = s.dur;
  if (acc >= duration) break;
  if (acc + dur > duration) dur = duration - acc;
  const frames = Math.round(dur * FPS);
  if (frames <= 0) break;
  segs.push({ id: s.id, start: acc, dur, frames, index: segs.length, draw: s.draw });
  acc += dur;
}
if (acc < duration) {
  const extra = duration - acc;
  const lastShot = SHOTS[SHOTS.length - 1];
  segs.push({ id: lastShot.id, start: acc, dur: extra + 0.001, frames: Math.round(extra * FPS), index: segs.length, draw: lastShot.draw });
}
log('segments', segs.map((s) => `${s.id}:${s.frames}f`).join(' '));

for (const seg of segs) {
  const listPath = path.join(OUT, `seg-${seg.id}-${seg.index}.txt`);
  const lines = [];
  for (let i = 0; i < seg.frames; i++) {
    const tAbs = seg.start + i / FPS;
    const { shot, local } = shotAt(tAbs);
    shot.draw(ctx, local, fonts);
    const p = path.join(OUT, `f${String(i).padStart(5, '0')}.jpg`);
    fs.writeFileSync(p, canvas.toBuffer('image/jpeg', 95));
    lines.push(`file '${p}'`);
    lines.push('duration 0.0333333');
  }
  const last = path.join(OUT, `f${String(seg.frames - 1).padStart(5, '0')}.jpg`);
  lines.push(`file '${last}'`);
  fs.writeFileSync(listPath, lines.join('\n'));
  run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', listPath,
    '-vf', 'format=yuv420p', '-r', String(FPS), '-c:v', 'libx264', '-preset', 'medium', '-crf', '19',
    '-x264-params', 'keyint=60:min-keyint=30', path.join(OUT, `seg-${seg.id}-${seg.index}.mp4`)], `seg ${seg.id}`);
  for (let i = 0; i < seg.frames; i++) fs.rmSync(path.join(OUT, `f${String(i).padStart(5, '0')}.jpg`), { force: true });
  fs.rmSync(listPath);
  log(`segment ${seg.id} done (${seg.frames} frames)`);
}

const segFiles = segs.map((s) => path.join(OUT, `seg-${s.id}-${s.index}.mp4`));
if (segs.length === 1) {
  fs.renameSync(segFiles[0], path.join(OUT, 'video.mp4'));
} else {
  const ffArgs = [];
  segFiles.forEach((f) => ffArgs.push('-i', f));
  const fc2 = [];
  let v = '[0:v]';
  let offset = 0;
  for (let i = 1; i < segs.length; i++) {
    offset += segs[i - 1].dur - FADE / 2;
    const out = i === segs.length - 1 ? '[vout]' : `[vx${i}]`;
    fc2.push(`${v}[${i}:v]xfade=transition=fade:duration=${FADE}:offset=${offset.toFixed(3)}${out}`);
    v = out;
  }
  run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...ffArgs, '-filter_complex', fc2.join(';'),
    '-map', '[vout]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
    path.join(OUT, 'video.mp4')], 'xfade video');
  segFiles.forEach((f) => fs.rmSync(f, { force: true }));
}

// mux, then measure (EBU R128) and apply one exact gain to land at a safe, consistent master level
run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', path.join(OUT, 'video.mp4'), '-i', path.join(OUT, 'audio.m4a'),
  '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-ar', '48000', '-b:a', '192k',
  '-shortest', '-movflags', '+faststart', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-r', String(FPS), path.join(OUT, 'pre.mp4')], 'mux');

// -16 LUFS integrated, true peak <= -1.5 dBTP: loud enough for YouTube, never clipped.
const TARGET_I = -16.0;
const MAX_TP = -1.5;
const ebu = spawnSync('ffmpeg', ['-hide_banner', '-i', path.join(OUT, 'pre.mp4'), '-af',
  'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' });
const errTxt = ebu.stderr || '';
const iAll = [...errTxt.matchAll(/\bI:\s*(-?\d+(?:\.\d+)?)\s*LUFS/g)];
const tpAll = [...errTxt.matchAll(/\bTPK:\s*(-?\d+(?:\.\d+)?)\s*dBFS/g)];
const iMatch = iAll.length ? iAll[iAll.length - 1] : null;
const tpMatch = tpAll.length ? tpAll[tpAll.length - 1] : null;
let gainDb = 0;
if (iMatch) {
  const I = parseFloat(iMatch[1]);
  const tp = tpMatch ? parseFloat(tpMatch[1]) : -2;
  gainDb = Math.min(TARGET_I - I, MAX_TP - tp);
  gainDb = Math.max(-12, Math.min(12, gainDb));
  log(`loudness: I=${I.toFixed(2)} LUFS TP=${tp.toFixed(2)} dBFS -> gain ${gainDb.toFixed(2)} dB`);
} else {
  log('loudness: measurement unavailable, writing as-is');
}
run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', path.join(OUT, 'pre.mp4'),
  '-c:v', 'copy', '-af', `volume=${gainDb.toFixed(2)}dB,alimiter=limit=0.84:attack=0.5:release=60:level=false`,
  '-c:a', 'aac', '-ar', '48000', '-b:a', '192k', '-movflags', '+faststart', path.join(OUT, `${epId}.mp4`)], 'final level');
fs.rmSync(path.join(OUT, 'pre.mp4'), { force: true });

// ---------- package: srt, meta, thumbnail, vo archive ----------
fs.writeFileSync(path.join(OUT, `${epId}.srt`), buildSrt(duration));
fs.writeFileSync(path.join(OUT, 'youtube-package.md'), buildPackage(duration));
renderThumb(ctx, { fonts });
fs.writeFileSync(path.join(OUT, 'thumb.jpg'), canvas.toBuffer('image/jpeg', 95));

// VO archive (permanent, reused for every future episode)
const vb = path.join(ROOT, 'studio', 'voicebank');
fs.mkdirSync(vb, { recursive: true });
const voList = ['-hide_banner', '-loglevel', 'error', '-y'];
voFiles.forEach((f) => voList.push('-i', path.join(EP, 'vo', f)));
if (voFiles.length > 1) {
  const fcv = [];
  voFiles.forEach((_, i) => fcv.push(`[${i}:a]`));
  run('ffmpeg', [...voList, '-filter_complex', `${fcv.join('')}concat=n=${voFiles.length}:v=0:a=1[o]`, '-map', '[o]',
    '-c:a', 'libmp3lame', '-b:a', '192k', '-ar', '48000', path.join(vb, 'vo-anakteladan28-ep002.mp3')], 'vo archive');
} else if (voFiles.length === 1) {
  fs.copyFileSync(path.join(EP, 'vo', voFiles[0]), path.join(vb, 'vo-anakteladan28-ep002.mp3'));
}

// ---------- delivery folder ----------
const del = path.join(ROOT, 'deliveries', epId);
fs.mkdirSync(del, { recursive: true });
for (const f of [`${epId}.mp4`, `${epId}.srt`, 'youtube-package.md', 'thumb.jpg']) {
  fs.copyFileSync(path.join(OUT, f), path.join(del, f));
}
const size = (fs.statSync(path.join(del, `${epId}.mp4`)).size / 1048576).toFixed(1);
fs.writeFileSync(path.join(ROOT, 'deliveries', 'DELIVERY-LOG.md'),
  `# DELIVERY LOG\n\n| episode | tanggal | durasi | ukuran | status |\n|---|---|---|---|---|\n| ${epId} | ${new Date().toISOString().slice(0, 10)} | ${duration.toFixed(1)} s | ${size} MB | siap upload |\n`);
log(`DONE ${epId}.mp4 ${size} MB, ${duration.toFixed(1)}s`);
