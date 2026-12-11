# Ingatan Proyek — Anakteladan28

> Memori kerja internal studio (bukan dokumentasi pengguna). Dibaca dan diperbarui setiap episode.

## Identitas kanal & aturan tetap pemilik
- Nama channel: **Anakteladan28**. Watermark `Anakteladan28` WAJIB di pojok **kanan atas** setiap frame.
- Peran asisten: **editor video** yang memproduksi video + menyiapkan paket upload YouTube (judul, deskripsi, chapter, hashtag, tag ≤500 karakter, pinned comment), lalu mengunggah video & paket ke Google Drive.
- **100% proses berat di GitHub Actions**: dilarang menjalankan dev-server/localhost preview atau render Remotion penuh di workspace chat.
- **Tanpa dokumentasi umum di GitHub**: jangan membuat `README.md`, tutorial, atau docs instruksi. Hanya kode produksi, konfigurasi CI, voicebank, dan `memory/` yang diminta pemilik.
- **Identitas visual unik per episode**: jangan memakai ulang template visual episode sebelumnya; kualitas harus lebih baik dari referensi.
- **Batasan visual**: murni objek/karakter/latar/grafik/tekstur/animasi elemen & subjek dari kode 2D. Tanpa gambar hasil generate AI, tanpa 3D, tanpa partikel/efek dekoratif tak penting. Tidak menggambarkan sosok Rasulullah ﷺ.
- **Isi & sinkron**: naskah lugas, terstruktur, membawa ilmu/fakta/insight baru dan bersumber jelas; pola acuan: **hook kontra-intuitif → fakta sejarah berdalil → cek riwayat → insight praktis**. VO, caption, dan beat visual wajib sinkron.

## Aturan VO permanen (DIPERBARUI 2026-12-11)
- **VO resmi default saat ini: `voice-00`** — pria Indonesia (`id-ID`), aksen Indonesia, narasi hangat-natural, dipilih langsung pemilik kanal lewat battle `add_voice` pada produksi `ATLAS-004` (2026-12-11).
- Pilihan ini **menggantikan** default lama `voice-02` (2026-12-08 di `studio/memory/VOICE.md`) dan catatan `voice-03` di memori Khaibar lama. Jangan ganti `voice_id` tanpa persetujuan pemilik.
- Sampel referensi permanen di repo: `public/voicebank/narrator-reference.mp3` (94.989 B).
- Salinan Drive di folder **Voice Bank** (`1cGOr4yo3lAeR-upUCLe9lCQNzyzs4ZKm`): `VOICE-BANK-Anakteladan28-Narator-Pria-Referensi.mp3` + master VO per episode (`VO-Anakteladan28-<Topik>-master.mp3`, MP3 192 kbps 48 kHz).
- Format VO/audio: **MP3 / AAC saja — dilarang `.wav`** (guard repo & `out/qc/report.json` memeriksa nol `.wav`).
- Klip per segmen disimpan di `public/vo/y1.mp3 … yN.mp3` dan dipakai ulang; jangan regenerasi bila teks tidak berubah.

## Struktur kode wajib
- `/scenes/<topik>.mjs` = file utama **2.000–3.000 baris** (engine visual global, primitif/rig, chrome, caption engine, komposisi utama, `PosterCard`).
- `/scenes/y1.mjs … /scenes/yN.mjs` = scene per segmen VO sesuai kebutuhan episode (fungsi murni `export default function sceneYN(ctx)` memakai `React.createElement` via `ctx.h`, tanpa JSX, tanpa hook Remotion).
- Untuk `ATLAS-004`: `scenes/ruteRahasiaHijrah.mjs` = **2.854 baris** + `scenes/y1.mjs`–`scenes/y9.mjs`.

## Buku besar identitas visual (jangan diulang)
1. **Video #1 — Fajar Khaibar** (`kesianganKhaibar.mjs`, branch lama `arena/b6eccd3e-yt`): langit teal-indigo → fajar amber, aksen emas `#E9A93D`, pola girih, siluet gurun berlapis, caption panel gelap + highlight emas + 9 titik progres kiri, Ken Burns.
2. **EP-002 — Lentera di Tengah Malam / Umar bin Khattab** (`studio/`, branch lama `arena/bc60a6e6-yt`): "Lantern Night", indigo `#020513` / emas `#f2b34a` / bara `#e2712f` / perkamen `#f6ecd9`, khatam 8 sudut, lengkung mihrab, lentera minyak, siluet rim-light (`@napi-rs/canvas`).
3. **ATLAS-004 — Rute Rahasia Hijrah & Tiga Malam di Gua Tsur** (branch `arena/bab2a1b3-yt`): **"Copperplate Field Atlas"** — folio kertas batu-kapur terang `#F4EFE3`, tinta `#1C2A30`, verdigris `#1C776F`, terakota `#BC4B35`, zaitun `#687949`, kuningan `#A97F35`; tipografi Newsreader + Plus Jakarta Sans + IBM Plex Mono + Amiri; peta kontur kartografis 2D, garis pantai, stempel sumber miring, pelat figura bernomor (`FIG. 01-A`), rig unta/kambing/kuda/tokoh bergaya ukiran garis, caption folio terang di bawah area gambar. Beda total dari Khaibar & Lantern Night.
- Sebelum episode baru: cek juga folder Drive `Anakteladan28` untuk memastikan topik & gaya belum pernah diproduksi (Khaibar sudah pernah dibuat, jadi ATLAS-004 memakai Hijrah).

## Pipeline `atlas` (Remotion di GitHub Actions)
- Stack: `remotion` + `@remotion/{bundler,cli,renderer}` **4.0.351**, React **19.1.0**, `@fontsource/{amiri,ibm-plex-mono,newsreader,plus-jakarta-sans}` **5.2.6**, Node **22**, Python **3.12** (`faster-whisper` best-effort).
- Single source of truth: `src/script.mjs` (`EPISODE`, `TIMING` 30 fps / lead 9f / gap 10f / hold 8f / tail 54f / target **-16 LUFS** / TP maks **-1.5 dBFS**, `SEGMENTS` berisi `text`, `cues`+`hi`, `beats`).
- Workflow `.github/workflows/render.yml` (`render-atlas`, `contents: write`): cek host tools (tanpa `| head`) → guard struktur/2.000–3.000 baris/no-README/no-`.wav`/no-3D/`node --check`/`py_compile` → `npm ci` → `pip install faster-whisper` (best-effort) → `node scripts/prepare.mjs` → `node scripts/render.mjs all` → `node scripts/finalize.mjs` (tiap tahap `tee out/qc/*.log`) → **publish `deliveries/atlas-004/` ke branch (`if: always()`)** + `upload-artifact` sebagai cadangan. Publish ke `deliveries/` diperlukan karena host log/artifact GitHub diblokir dari sandbox; `paths` workflow tidak mencakup `deliveries/**` sehingga tidak memicu render ulang.
- `scripts/prepare.mjs`: `ffprobe` durasi + `ffmpeg silencedetect` (-38 dB) → `scripts/align.py` (faster-whisper `base` int8 `id`, normalisasi Arab-Indonesia, pemetaan monotonik; fallback suku kata bila ASR gagal) → `src/generated/timeline.json` (frame kata, cue, dan beat per segmen). Mode `--offline` hanya untuk cek statis lokal via header MP3/Xing saat `ffprobe` tidak ada.
- `scripts/render.mjs`: bundle `src/index.ts`, `ensureBrowser()` (fallback Chrome sistem, `gl: "swangle"`), preflight 19 still ke `out/qc/`, `Thumbnail` → `out/thumbnail.png`, lalu `renderMedia` H.264 CRF 19 `yuv420p` + AAC 192k (concurrency 2) → `out/raw.mp4`.
- `scripts/finalize.mjs`: ukur `ebur128=peak=true` → `volume=<gain>dB,alimiter=limit=0.84:level=false` → ukur ulang; hasilkan MP4 final, SRT/VTT, master VO MP3 & salinan voicebank MP3, `thumbnail.jpg`, `out/qc/final-y1..9.jpg` + `contact-sheet.jpg` (xstack 3×3), `out/paket-youtube-RuteRahasiaHijrah.txt`, `out/metadata.json`, `out/naskah-vo.txt`, `out/qc/report.json` (wajib <100 MB & nol `.wav`), dan `out/Anakteladan28-Rute-Rahasia-Hijrah-upload-pack.zip`.

## Batas ketepatan takhrij (ATLAS-004)
- **Bukhari 3905 & 2264**: dua unta betina diberi daun samur 4 bulan; unta diterima **dengan bayaran**; tiga malam di Gua Tsur; Abdullah bin Abi Bakar menyimak Quraisy siang hari, melapor malam, kembali sebelum fajar; Amir bin Fuhairah membawa ternak perah, susu dihangatkan dengan batu panas, menggiring kawanan sebelum fajar melewati jalur (fungsi penyamaran jejak dijelaskan ulama syarah); pandu dari Bani Dail (`هَادِيًا خِرِّيتًا`, Abdullah bin Urayqit) diupah saat masih di atas agama Quraisy, dipercaya membawa unta setelah tiga malam; berangkat menyusuri **jalan pantai**.
- **Bukhari 2979 & 3907**: Asma binti Abi Bakar membelah nithaq untuk kantong air (`siqa'`) dan wadah makanan (`sufrah`) → **Dzatun Nithaqain**.
- **Bukhari 3653 & Muslim 2381 + QS At-Taubah [9]: 40**: kekhawatiran Abu Bakar bila pengejar melihat ke kakinya; "dua orang yang ketiganya adalah Allah"; `لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا`.
- **Bukhari 3906 & Muslim 2009**: kaki depan kuda Suraqah terperosok hingga lutut; bekal & harta ditolak; permintaan `اكْتُمْ عَلَيْنَا`; surat aman di lembar kulit ditulis **Amir bin Fuhairah**. Jangan campur detail gelang Kisra / penulis Urayqit dari riwayat/blog lain.
- **Geografi**: Jabal Tsur ±6–7 km di selatan Makkah = keterangan geografis, bukan lafaz hadis.
- **Cek riwayat laba-laba & merpati**: dinilai lemah oleh sebagian ulama hadis (al-Albani, `as-Silsilah adh-Dha'ifah` 1128/1129/1189; mursal Hasan al-Bashri lemah), sedangkan Ibn Hajar menghasankan salah satu isnad laba-laba. Sebutkan secara adil; jangan jadikan dalil/visual fakta utama — pijakan pasti adalah QS 9:40 & Bukhari–Muslim.
- **Insight**: tawakal bukan pengganti perencanaan — **ikhtiar serapat mungkin, hati setenang mungkin** (kendaraan, informasi, keahlian, hasil diserahkan kepada Allah).

## Target Google Drive
- Folder channel `Anakteladan28`: `1flktrCNS_gizSQuM5hjrO-QQ-gHIobgW` — unggah MP4 final (<100 MB), ZIP paket YouTube, `paket-youtube-*.txt`, `metadata.json`, `subtitle-id.srt`/`.vtt`, `thumbnail.jpg`, `naskah-vo.txt`.
- Folder `Voice Bank`: `1cGOr4yo3lAeR-upUCLe9lCQNzyzs4ZKm` — unggah `VOICE-BANK-Anakteladan28-Narator-Pria-Referensi.mp3` & master VO MP3 episode.
- Konektor `google_drive.upload_file` dibatasi ≤100 MB; selalu cek ukuran dari `out/qc/report.json` sebelum upload.
