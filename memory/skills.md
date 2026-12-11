# Skills — Produksi Video YouTube Anakteladan28

> Playbook teknis internal. Diperbarui 2026-12-11 dari produksi `ATLAS-004` (`atlas` pipeline).

## 1. Alur produksi end-to-end (100% GitHub Actions)
1. **Riset & dedupe**: cek memori + Drive `Anakteladan28` agar topik tidak duplikat. Takhrij ke sumber primer (Quran, Bukhari/Muslim, Sunan) + pisahkan keterangan geografi & riwayat yang diperselisihkan ulama.
2. **Naskah & VO**: susun `SEGMENTS` (`text`, `cues`+`hi`, `beats`) mengikuti hook kontra-intuitif → dalil → cek riwayat → insight. Audisi bila belum ada pilihan; default permanen kini **`voice-00`** (`add_voice` `id-ID` maskulin → `generate_speech` per segmen `.mp3` ke `public/vo/yN.mp3`, sampel ke `public/voicebank/narrator-reference.mp3`).
3. **Timeline**: CI menjalankan `node scripts/prepare.mjs` (`ffprobe` + `silencedetect` + `scripts/align.py` faster-whisper monotonik → `src/generated/timeline.json`). Pastikan top-level `gapFrames`, `leadFrames`, `tailFrames`, `totalFrames`, dan tiap segmen punya `startFrame`, `durationInFrames`, `endFrame`, `startSec`, `timestamp`, `audioFrames`, `words`, `cues`, `beats`.
4. **Engine & scene**: bangun `/scenes/<topik>.mjs` (2.000–3.000 baris: `PAL`, `FONT`, `LAY`, math/warna aman, `AtlasDefs`/defs vektor, primitif `Group`/`Txt`/`Svg`, chrome + `Watermark` kanan atas, kartografi/diagram, rig objek & karakter, `CaptionFolio`, `KIT`, `buildCtx`, komposisi default, `PosterCard`) + `/scenes/y1..yN.mjs`.
5. **Verifikasi lokal ringan (tanpa render/browser/server)**: `node --check` semua `.mjs`, `py_compile`, jalankan **persis blok guard workflow**, `node scripts/prepare.mjs --offline` bila `ffprobe` tiada, lalu jalankan **element-tree harness** (lihat §5). Jangan `npm install` ke repo bila hanya perlu lockfile (`npm install --package-lock-only --ignore-scripts`).
6. **Render CI**: `render.mjs` melakukan preflight 2 still/segmen + tail sebelum render penuh; kegagalan still menulis `out/qc/preflight-errors.json` dan menghentikan render penuh agar hemat menit Actions.
7. **Finalize CI**: mastering loudness ukur→gain+limiter→ukur ulang, SRT/VTT, master VO & voicebank MP3, thumbnail JPG, `final-yN.jpg` + contact sheet 3×3, paket YouTube (txt/json/naskah), `report.json` (<100 MB, 0 `.wav`), ZIP upload-pack.
8. **QC & Drive**: unduh artifact `*-deliverable` & `atlas-qc-frames`, baca `out/qc/report.json`, inspeksi `contact-sheet.jpg`, `final-y1..9.jpg`, `thumbnail.jpg`, lalu upload deliverable ke folder `Anakteladan28` dan MP3 referensi/master ke `Voice Bank`. Perbarui `memory/` setiap selesai.

## 2. Arsitektur scene `atlas` tanpa bug sirkular / TDZ
- File utama mengimpor `timelineData`, `EPISODE`, dan `sceneY1..sceneYN`. Scene **tidak mengimpor balik** konstanta file utama di top-level; semua dependensi diteruskan lewat `ctx` (`KIT` + `{ frame, local, rawLocal, dur, audioDur, p, fps, seg, beats, beat }`).
- Di `yN.mjs` cukup `export default function sceneYN(ctx) { const { h, C, F, ... } = ctx; ... }`. Jangan sisakan `import React from "react"` yang tak terpakai.
- Area aman 1080×1920: header di atas `y=116`, pelat gambar `x=52..1028`, `y=132..1436` (jarak antar pelat ≥24 px), caption folio `y=1472..1706`, footer di bawahnya, watermark kanan atas.
- Transisi antar-segmen dilakukan di komposisi utama (crossfade + geser 26 px pada celah `gapFrames`); scene membaca `local = max(0, frame - startFrame)` dan `inv`/`prog` yang sudah di-clamp.

## 3. Kaidah rig & SVG dari kode
- **Jangan pernah memasukkan objek koordinat sebagai child `h(...)`**: hitung titik siku/pergelangan lewat fungsi murni (`joint()` → `{kx,ky,ex,ey}`), lalu bangun `frontHand` terpisah. Dilarang membaca `someElement.props.children[4]` — rapuh dan memicu error React *Objects are not valid as a React child*.
- Rig meneruskan prop visual ke `<g>`: `FigureRig` menerima `opacity` & `rim`; `CamelRig` menerima `opacity` & `kneel`; `HorseRig` menerima `sink` (kaki depan amblas hingga lutut), `toss`, `riderLean`, `spearDown`.
- Tekstur memakai `<pattern>`/gradient vektor ringan di `defs` (serat kertas, stipple pasir, anyaman selimut/ikat pinggang, hatch kulit/batu), bukan filter SVG berat, bukan raster AI, bukan 3D, bukan partikel dekoratif.
- Semua `fill`/`stroke`/`clip-path` `url(#id)` harus punya `id` di `defs`. Warna tidak valid membuat gradien/pola tampak hilang/hitam.
- Penggambaran Nabi ﷺ: cukup unta berbekal dari kejauhan, penanda rute, bekas tapak, dan narasi/dialog teks; jangan menggambar sosoknya di gua maupun perjalanan.

## 4. Bug & jebakan yang sudah diketahui (jangan diulang)
1. **Parser warna**: `parseColor`/`mixColor`/`rgba`/`shade` wajib menerima hex 3/6/8 digit **dan** string `rgb()`/`rgba()` (bug lama Khaibar: `NaN` → gradien tanah transparan).
2. **Loudness**: jangan `loudnorm` dinamis satu-pass di encode akhir (pernah turun ke -20 LUFS). Pakai `ebur128=peak=true` → ambil `I:` & `Peak:` → hitung gain dengan plafon `maxTruePeakDb` → `volume=${gain}dB,alimiter=limit=0.84:level=false` (`0.84` ≈ -1,51 dBFS) → ukur ulang. Target **-16 LUFS**, TP ≤ **-1.5 dBFS**.
3. **Guard anti-3D menangkap substring biasa**: regex workflow `three|WebGLRenderer|perspective\(` ikut cocok pada `threeP`, `"three"`, `"threeNights"`. Gunakan nama `tigaP` / `tiga` / `tigaMalam` dan selalu uji blok guard persis sebelum push.
4. **Beat fallback diam-diam**: `ctx.beat(key, fallbackFrac)` memakai pecahan durasi bila key tidak ada di `SEGMENTS[].beats`. Cocokkan seluruh `beat("…")` di `y1..yN` dengan key `script.mjs` (dan cocokkan token `beats` dengan kata di `text` agar alignment tepat).
5. **Jumlah baris vs Prettier**: Prettier mempertahankan objek multiline sehingga file membengkak >4.400 baris; salah ketik `--no-semi false` dianggap pola file; `npx` juga membuat `node_modules/`. Bila perlu memadatkan, gunakan pemadat kurung sadar string/template/komentar (~185 kolom), buktikan ekuivalensi token dengan versi sebelumnya, `node --check`, dan pastikan `node_modules/` bersih.
6. **Impor JSON di Node vs bundler**: Remotion/esbuild menangani `import timelineData from "../src/generated/timeline.json"` setelah `prepare`; native Node ESM butuh atribut impor. Untuk harness lokal, suntikkan JSON yang sudah di-parse — jangan mengubah kode produksi demi harness.
7. **Fontsource**: verifikasi path CSS (mis. `@fontsource/newsreader/400-italic.css`) lewat `npm pack <pkg>@<versi>` + `tar -tzf` tanpa memasang `node_modules`. Font Arab memakai Amiri; pastikan `useFontsReady` (`document.fonts.load` + `delayRender`/`continueRender`) tidak menggantung.
8. **Headless Chrome**: gunakan `ensureBrowser()` dengan fallback Chrome sistem dan `chromiumOptions: { gl: "swangle", headless: true }`; concurrency 2 untuk runner 2–4 vCPU. Jangan render penuh di sandbox chat.
9. **Tooling & akses GitHub**: `gh repo view --json isPrivate` (bukan `visibility`); `secrets`/Actions permissions ditolak 403 token integrasi → workflow tidak boleh bergantung secret baru; `git/trees/<sha-pendek>` bisa 404, pakai SHA penuh; `commits` tanpa `?sha=` hanya membaca `main`.
10. **Self-trigger CI**: batasi `paths` workflow ke sumber produksi (`scenes/**`, `src/**`, `scripts/**`, `public/vo/**`, konfigurasi); jangan commit `out/` atau `paket/` ke Git.
11. **Host log & artifact GitHub diblokir dari sandbox**: `results-receiver.actions.githubusercontent.com` (log), `blob.core.windows.net` (artifact), dan `objects.githubusercontent.com` (release) tidak dapat diakses; hanya `github.com`/`api.github.com`/`codeload.github.com` yang terbuka. Karena itu workflow wajib `permissions: contents: write`, merekam log via `2>&1 | tee out/qc/<tahap>.log`, dan mem-publish salinan ringkas + MP4 <100 MB ke `deliveries/<ep>/` (`if: always()`, bersihkan folder tujuan dulu agar file basi tidak tersisa) lalu diambil lokal dengan `git fetch` + `git checkout FETCH_HEAD -- deliveries/<ep>` tanpa pindah branch. `paths` tidak mencakup `deliveries/**` sehingga tidak memicu loop.
12. **`pipefail` bawaan shell Actions + `| head`**: shell default Actions memakai `bash -e -o pipefail`; `ffmpeg -version | head -1` membuat `ffmpeg` kena SIGPIPE (exit 141) dan menggagalkan langkah `Verify host tools` (run `48708668530`). Gunakan `sed -n '1p'` (membaca seluruh stream) atau `tee`.
13. **Fallback browser Remotion 4.0.351**: `ensureBrowser()` mengembalikan `{type: 'local-puppeteer-browser' | 'user-defined-path' | 'no-browser'}` — bukan selalu throw. Bila `no-browser` atau error, pakai Chrome sistem (`command -v google-chrome/chromium`) dengan `chromeMode: "chrome-for-testing"` (headless baru), bukan mode headless-shell lama.

## 5. Harness uji elemen statis (cepat, <2 detik, tanpa render)
- Stub `React.createElement` & API `remotion` (`useCurrentFrame`, `useVideoConfig`, `staticFile`, `Sequence`, `delayRender`), lalu evaluasi pohon komponen secara rekursif pada: lead, awal/tengah/akhir tiap segmen, `beat-2` / `beat` / `beat+12`, transisi celah, dan `PosterCard`.
- Periksa otomatis:
  - plain object sebagai child React;
  - `NaN` / `Infinity` / `undefined` / `[object Object]` pada angka, `d`, `transform`, dan style (izinkan persentase SVG seperti `"50%"` pada gradient);
  - `Proxy` pada `PAL`/`FONT`/`LAY` untuk menangkap salah ketik token;
  - himpunan `url(#…)` berbanding semua `id` di `defs`;
  - estimasi lebar teks (faktor lebar glif per jenis skrip) agar tidak keluar kanvas 0..1080.
- Pada `ATLAS-004`: 281 sampel frame / 233.088 elemen → 0 error, 22/22 `url(#…)` valid, 0 token hilang, 0 overflow estimasi. Tetap wajib ditindaklanjuti preflight still nyata + contact sheet dari CI.

## 6. Standar paket upload YouTube & Drive
- Judul: 3 opsi ≤100 karakter; judul utama lugas memuat paradoks + topik (ATLAS-004: 86/80/82 karakter).
- Deskripsi: lead singkat, daftar chapter `mm:ss` dari `startFrame/fps` (chapter pertama `00:00`), wawasan utama, rujukan bernomor + catatan derajat riwayat/geografi, ajakan subscribe wajar, hashtag.
- Tag: dipisah koma, total ≤500 karakter (`join(", ")` ATLAS-004 = 450). Sertakan 3 hashtag utama dan set lengkap, plus pinned comment.
- File paket: `out/paket-youtube-<Topik>.txt`, `out/metadata.json`, `out/naskah-vo.txt`, `out/subtitle-id.srt`, `out/subtitle-id.vtt`, `out/thumbnail.jpg`/`.png`, `out/qc/report.json`, dan `*-upload-pack.zip`.
- Video final: 1080×1920 @30 fps, H.264 `yuv420p` + AAC 48 kHz 192 kbps, `+faststart`, **<100 MB** agar lolos batas `google_drive.upload_file`.
- Pelajaran visual dari EP-002 yang tetap berlaku: figur manusia harus punya leher, kepala, pundak, dan lipatan busana agar tidak terbaca seperti batu; geser arah cahaya/rim agar siluet tidak menyatu dengan latar; jaga kontras teks di atas bidang tenang.
