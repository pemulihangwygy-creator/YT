# ANAKTELADAN28 — STUDIO MEMORY

> Dibaca dan diperbarui setiap episode. Ini "otak" studio: aturan, identitas, dan pelajaran teknis.

## Identitas kanal
- Watermark: **Anakteladan28** — selalu di pojok kanan atas, setiap frame, semua episode.
- Genre: kisah islami / keteladanan, narasi tenang, cocok untuk keluarga.
- Output: vertikal **720x1280**, 30 fps, H.264 High + AAC 48 kHz, loudness **-14 LUFS**, durasi 2–3 menit.
- Nada: hangat, tidak teatrikal, tanpa musik berisik. Fokus pada cerita.

## Aturan keras (jangan dilanggar)
1. **Setiap episode wajib punya identitas visual sendiri**: palet, motif ornamen, gaya bayangan, tipografi judul, komposisi shot. Tidak boleh memakai kembali template episode sebelumnya.
2. Semua visual **digambar dari kode** (no stock, no aset pihak ketiga, no AI raster). Library: `@napi-rs/canvas` + `studio/src/lib/art.mjs`.
3. Font dari google/fonts (OFL) diambil via GitHub API saat setup, disimpan di `studio/fonts/`.
4. VO pria Indonesia, aksen Indonesia, gaya bercerita — disimpan permanen di `studio/voicebank/` dan dipakai ulang di semua episode.
5. Audio tidak boleh `.wav` untuk kiriman; deliverable VO = `.mp3` (192k).
6. Repo = mesin produksi, bukan dokumentasi/tutorial. Hanya kode studio, memori, voicebank, dan hasil delivery.
7. Semua proses berat (render) di **GitHub Actions**, bukan di workspace chat.
8. Deliverable: `deliveries/<ep>/` berisi mp4, srt, youtube-package.md, thumb.jpg + zip paket.

## Pipeline teknis (2026-12)
- `node studio/src/build.mjs ep-XXX` → audio mix → frame concat per shot → xfade → mux + loudnorm 2-pass → paket.
- Mode bantu: `--still <t>`, `--times a,b,c`, `--sheet n`, `--thumb`, `--limit <sec>` (untuk smoke test).
- Render 2m37s ≈ 4 menit di runner GitHub (2 core). ~18–22 fps render.
- `ffprobe` tidak selalu ada → pakai parsing banner `ffmpeg -i` (lihat `probeDuration`).
- Filter `aevalsrc` di `-i` : **koma wajib di-escape** (`\\,`) jika ekspresi memakai `if(gte(...))`.
- JPEG quality di @napi-rs/canvas = skala **1–100**, bukan 0–1.
- Font family name HARUS sama persis dengan isi TTF (Marcellus / Poppins), kalau tidak jatuh ke font default.
- SRT dibangun dari `meta.srt` (cue per bagian), bobot durasi = panjang teks → sinkron dengan VO.
- Commit hasil render memicu run baru (paths `studio/episodes/**/vo/**`). Jika VO diganti → 2 run; run kedua render ulang dari source terbaru.

## Pelajaran visual (dari ep-002)
- Siluet tokoh: harus punya **leher, kepala, pundak, lipatan** — kalau tidak, terbaca seperti batu.
- Jangan taruh sumber cahaya tepat di belakang siluet (kontras hilang). Geser 10–15° agar rim light terbaca.
- Kalau shot gelap dan subjek gelap: naikkan fill/rim dulu, jangan naikkan exposure global (bikin flat).
- Cakrawala kota: campur rumah atap miring + crenel + kubah supaya tidak seperti kombinasi/gerigi.
- Palet siang harus lebih dalam/berwarna (bukan biru pucat) agar konsisten dengan identitas kanal.
- Tipografi judul selalu di area gelap (scrim) supaya kontras aman.

## Pelajaran pipeline (ep-002, final)
- **Loudness**: jangan andalkan `loudnorm` filter di encode AKHIR (mode dynamic = hasil -20 LUFS). Ukur dengan `ebur128=peak=true`, ambil nilai `I:` terakhir & `TPK:` terakhir, lalu satu pass `volume=XdB,alimiter=limit=0.84`. Target: **-16 LUFS, TP ≥ -1.5 dBFS** → YouTube tidak menurunkan volume, tidak clipping.
- **`ffprobe` boleh tidak ada** di runner: pakai `ffmpeg -i` + regex Duration (sudah dipakai `probeDuration`).
- **aevalsrc di `-i`**: koma di dalam ekspresi wajib `\\,`.
- **SRT**: potong cue per ±48 karakter di batas kata, bobot durasi per panjang teks → sinkron tanpa alat ASR.
- **XFade**: offset `dur - FADE/2` supaya puncak cerita tiap shot jatuh tepat setelah cue-nya.
- **Self-triggering**: `paths` filter harus ketat (jangan `studio/episodes/**`) agar commit hasil render tidak memicu render ulang. Scratch render (`out/`) masuk `.gitignore`.
- **Diagnostik CI**: log host kadang tak terjangkau dari luar; tulis log terakhir ke `deliveries/RENDER-ERROR.log` lewat handler exit.
- **Workflow publish**: commit `deliveries/` dari dalam Actions + `upload-artifact` sebagai cadangan.
- **Drive**: upload pakai connector google_drive (video mp4, zip paket, thumb, srt, md). VO ke folder "Voice Bank".
