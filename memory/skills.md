# Skills — Production Video YouTube (Anakteladan28)

## 1. Pipeline lengkap Remotion (terbukti)
1. Tulis VO dulu (voice battle via add_voice → user pilih → generate_speech per segmen, format mp3).
2. Ukur durasi tiap mp3 (imageio-ffmpeg), bangun timeline: startF segmen = LEAD + akumulasi (dur×30) + GAP×(n-1); TOTAL = end terakhir + TAIL. Sinkron caption = fungsi lineAt per karakter.
3. Bangun file utama `/scenes/<topik>.mjs` (2000-3000 baris: engine + timeline) + `/scenes/y1..yN.mjs` per segmen.
4. Entry: src/index.ts (registerRoot) → src/Root.tsx (Composition 1080×1920, fps 30, durationInFrames=TOTAL) → komponen memuat scenes/*.mjs.
5. Uji: `node --check` tiap file setelah edit; still-test 1 frame per scene (`npx remotion still ... --frame=N`); render penuh baru setelah semua lolos.

## 2. Render headless di sandbox
- Chromium: pakai @sparticuz/chromium — ekstrak bin/al2023.tar.br → /tmp/al2023, `export LD_LIBRARY_PATH=/tmp/al2023/lib`, `--browser-executable=/tmp/chromium --gl=swangle`.
- apt/github-release diblokir; ffmpeg via venv tools/ + imageio-ffmpeg.
- Perkiraan: ~4 dtk/frame @1080×1920 pada 2 core → video 88 dtk (2653 frame) ±1 jam. scale 2/3 (720×1280) ±2× lebih cepat bila perlu.
- Render: `npx remotion render src/index.ts <CompId> out/<nama>.mp4 --browser-executable=/tmp/chromium --gl=swangle --concurrency=2 --crf=17 --audio-bitrate=192k --codec=h264`.

## 3. Arsitektur scene
- Main file berisi: palette (PAL), font (FONT + FontFace+delayRender), helper (EASE_OUT, mixHex/parseColor, Pill, Figure, GroundPlane, SkyField, GodRays, Moon, WaterStream), caption engine (SEGMENTS + lineAt + CaptionPanel + kicker kategori + titik progres), frame chrome (border girih + corner + watermark kanan-atas), outro, main() yang menyusun layer per frame (BG → scene yN → caption → outro).
- Scene yN: ekspor fungsi murni menerima {frame, local, p, fps} — tanpa hook Remotion di luar komponen utama; murni React.createElement (tanpa JSX) supaya aman diwebpack.
- Z-index dikelola eksplisit: sky 1, sun/rays 2, clouds 3, dunes 4-5, scene 20, caption 30, outro 50.

## 4. Identitas visual (video #1: "Fajar Khaibar")
- Langit teal-indigo → fajar amber; aksen emas #E9A93D; pola girih; siluet padang pasir; bulan sabit + bintang/sun naik; god-rays.
- Caption: panel bawah + kicker kategori (KEJADIAN/SIKAP/...) + highlight emas per kata + 9 titik progres kiri.
- Transisi: sapuan halus; Ken Burns pada layer scene; watermark "Anakteladan28" pojok kanan atas selalu tampil.
- Video berikutnya: WAJIB identitas baru (bedakan palet, gaya caption, tekstur).

## 5. Bug yang sudah diketahui (jangan diulang)
- mixHex/parseColor HARUS menerima hex DAN rgb() string — input rgb() dulu bikin NaN → gradien tanah TRANSPARAN (bug "tanah menyerap matahari").
- Setelah edit scene: SELALU `node --check` + still-test 1 frame (error `X is not defined` muncul saat render saja).
- Variabel hasil refactor (chip/anotasi) dicek semua referensi lama saat rename.
- Jangan pakai `.wav` untuk audio; jangan tulis file `.tsx` selain Root.tsx; komponen pakai import {useCurrentFrame...} dari "remotion".
- Upload Drive: `POST /api/v1/files/` (lihat tools/ atau catatan sesi); file deliverable video + metadata.

## 6. Paket metadata YouTube
- Wajib: judul (3 opsi), deskripsi + timestamp per segmen (menit:detik dari startF/30), hadis + sumber, hashtag, tags (koma), catatan teknis. Simpan di `paket/youtube-metadata.txt` + unggah ke Drive bersama mp4.
