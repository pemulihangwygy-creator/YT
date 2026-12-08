# Ingatan Proyek — Anakteladan28

## Identitas kanal
- Nama channel: Anakteladan28. Watermark nama channel WAJIB di pojok KANAN ATAS setiap video.

## Aturan VO (tetap)
- Pria, bahasa Indonesia dengan aksen Indonesia, nada tidak dalam (natural/ringan).
- Format audio: MP3 (bukan .wav). VO disimpan di GitHub (public/vo/) dan dipakai ulang.
- VO, caption, dan visual harus sinkron (timeline dihitung dari durasi klip VO per segmen).

## Aturan struktur kode (wajib)
- /scenes/<topik>.mjs = file utama 2000-3000 baris (timeline + engine visual global).
- /scenes/y1.mjs .. yN.mjs = scene per segmen, sesuai kebutuhan.
- Remotion dirender penuh lewat CLI (tidak ada localhost/dev-server di chat).
- File scenes/*.mjs memakai JS murni React.createElement (tanpa JSX) agar aman di webpack Remotion.

## Identitas visual video #1 (sudah jadi)
- Tema "Fajar Khaibar": langit teal-indigo -> fajar amber, aksen emas, pola girih,
  siluet padang pasir berlapis, caption panel gelap + kicker kategori + highlight emas,
  penanda 9 titik segmen di kiri, kamera Ken Burns, sapuan transisi bernuansa aksen.
- BERBEDA dari referensi (navy bintang + stick figure + caption stroke oranye).
- Video berikutnya WAJIB pakai identitas visual baru yang berbeda.

## Pipeline teknis (terbukti jalan di sandbox)
- Remotion 4.0.549; entry src/index.ts -> Root.tsx -> scenes/kesianganKhaibar.mjs (2146 baris).
- Chrome headless: @sparticuz/chromium -> ekstrak al2023.tar.br ke /tmp/al2023,
  export LD_LIBRARY_PATH=/tmp/al2023/lib, jalankan dengan --browser-executable=/tmp/chromium --gl=swangle.
- ffmpeg: venv tools/ + imageio-ffmpeg (host apt & aset GitHub-release diblokir).
- Font: @fontsource (Plus Jakarta Sans + Amiri) -> public/fonts + FontFace + delayRender.
- BUG PENTING: mixHex/rgba wajib menerima input hex MAUPUN rgb() string (dulu NaN -> gradien tanah transparan).

## Status
- Referensi: "Kisah Rasulullah saat kesiangan sepulang berperang" (Drive, 67 dtk, 720x1280).
- Fakta: kisah kesiangan sepulang Khaibar = HR. Bukhari & Muslim (Imran bin Hushain);
  hadis "man nasiya salatah" = Bukhari 597 & Muslim 684.
- VO: voice-03 (pria Indonesia, aksen Indonesia) — 9 segmen, total 84.12 detik.
- Video #1: 2653 frame @30fps (±88 detik), 1080x1920, paket metadata di paket/youtube-metadata.txt.
- Deliverable: kode + VO di GitHub; video + paket metadata di Google Drive.
