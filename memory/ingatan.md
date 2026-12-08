# Ingatan Proyek — Anakteladan28

## Identitas kanal
- Nama channel: Anakteladan28. Watermark nama channel WAJIB di pojok KANAN ATAS setiap video.

## Aturan VO (tetap)
- Pria, bahasa Indonesia dengan aksen Indonesia, nada tidak dalam (natural/ringan).
- Format audio: MP3 (bukan .wav). VO disimpan di GitHub (public/vo/) dan dipakai ulang.
- VO, caption, dan visual harus sinkron (timeline dihitung dari durasi klip VO).

## Aturan struktur kode (wajib)
- /scenes/<topik>.mjs = file utama 2000-3000 baris (timeline + engine visual global).
- /scenes/y1.mjs .. yN.mjs = scene per segmen, sesuai kebutuhan.
- Remotion dirender penuh lewat CLI (tidak ada localhost/dev-server di chat).

## Identitas visual video #1 (Kesiangan Khaibar)
- Tema "Fajar Khaibar": langit teal-indigo ke fajar amber, emas + krem, pola girih geometri,
  siluet padang pasir berlapis, caption panel gelap rounded dengan highlight emas.
- BERBEDA dari referensi (navy bintang + stick figure + caption stroke oranye).
- Video berikutnya WAJIB pakai identitas visual baru yang berbeda.

## Status
- Referensi: video dakwah "Kisah Rasulullah saat kesiangan sepulang berperang" (Drive, 67 dtk, 720x1280).
- Fakta: kisah kesiangan sepulang Khaibar = HR. Bukhari (Imran bin Hushain / Abu Hurairah jalur);
  hadis "man nasiya salatah" = Bukhari 597 & Muslim 684.
- Pipeline: npm remotion 4.0.549, font Plus Jakarta Sans + Amiri (fontsource),
  chrome headless via @sparticuz/chromium, ffmpeg via imageio-ffmpeg (venv tools/).
