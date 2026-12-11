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
- Untuk `ATLAS-004`: `scenes/ruteRahasiaHijrah.mjs` = **2.955 baris** + `scenes/y1.mjs`–`scenes/y9.mjs` (lolos guard & harness 281 frame: 0 isu / 0 overflow).

## Buku besar identitas visual (jangan diulang)
1. **Video #1 — Fajar Khaibar** (`kesianganKhaibar.mjs`, branch lama `arena/b6eccd3e-yt`): langit teal-indigo → fajar amber, aksen emas `#E9A93D`, pola girih, siluet gurun berlapis, caption panel gelap + highlight emas + 9 titik progres kiri, Ken Burns.
2. **EP-002 — Lentera di Tengah Malam / Umar bin Khattab** (`studio/`, branch lama `arena/bc60a6e6-yt`): "Lantern Night", indigo `#020513` / emas `#f2b34a` / bara `#e2712f` / perkamen `#f6ecd9`, khatam 8 sudut, lengkung mihrab, lentera minyak, siluet rim-light (`@napi-rs/canvas`).
3. **ATLAS-004 — Rute Rahasia Hijrah & Tiga Malam di Gua Tsur** (branch `arena/bab2a1b3-yt`): **"Copperplate Field Atlas"** — folio kertas batu-kapur terang `#F4EFE3`, tinta `#1C2A30`, verdigris `#1C776F`, terakota `#BC4B35`, zaitun `#687949`, kuningan `#A97F35`; tipografi Newsreader + Plus Jakarta Sans + IBM Plex Mono + Amiri; peta kontur kartografis 2D, garis pantai, stempel sumber miring, pelat figura bernomor (`FIG. 01-A`), rig unta/kambing/kuda/tokoh bergaya ukiran garis, caption folio terang di bawah area gambar. Beda total dari Khaibar & Lantern Night.
- Sebelum episode baru: cek juga folder Drive `Anakteladan28` untuk memastikan topik & gaya belum pernah diproduksi (Khaibar sudah pernah dibuat, jadi ATLAS-004 memakai Hijrah).

## Pipeline `atlas` (Remotion di GitHub Actions)
- Stack: `remotion` + `@remotion/{bundler,cli,renderer}` **4.0.351**, React **19.1.0**, `@fontsource/{amiri,ibm-plex-mono,newsreader,plus-jakarta-sans}` **5.2.6**, Node **22**, Python **3.12** (`faster-whisper` best-effort).
- Single source of truth: `src/script.mjs` (`EPISODE`, `TIMING` 30 fps / lead 9f / gap 10f / hold 8f / tail 54f / target **-16 LUFS** / TP maks **-1.5 dBFS**, `SEGMENTS` berisi `text`, `cues`+`hi`, `beats`).
- Workflow `.github/workflows/render.yml` (`render-atlas`, `contents: write`, timeout job **80 menit**): cek host tools (`set +e`, log langsung tanpa `| head`, `apt-get` kondisional `ffmpeg`/`zip`) → guard struktur/2.000–3.000 baris/no-README/no-`.wav`/no-3D/`node --check`/`py_compile` → `npm ci` → `pip install "faster-whisper==1.2.1" "huggingface-hub>=0.30,<0.35"` (best-effort) → `HF_HUB_DISABLE_XET=1 node scripts/prepare.mjs` → `node scripts/render.mjs preflight` → **checkpoint `Publish preflight stills & thumbnail`** (19 still + thumbnail terbit ±4 menit pertama untuk QC sebelum render penuh) → `node scripts/render.mjs video` → `node scripts/finalize.mjs` (tiap tahap `tee out/qc/*.log`) → **publish `deliveries/atlas-004/` ke branch (`if: always()`, `git add -f -A` maks 3× rebase)** + `upload-artifact` sebagai cadangan. Publish ke `deliveries/` diperlukan karena host log/artifact GitHub diblokir dari sandbox; `paths` workflow tidak mencakup `deliveries/**` & `memory/**` sehingga keduanya tidak memicu render ulang.
- `scripts/prepare.mjs`: `ffprobe` durasi + `ffmpeg silencedetect` (-38 dB) → `scripts/align.py` (decode `ffmpeg -ac 1 -ar 16000 -f f32le -` → `np.float32` ndarray agar melewati `av.open` PyAV baru; faster-whisper `base` int8 `id`, normalisasi Arab-Indonesia, pemetaan monotonik; fallback suku kata bila ASR gagal) → `src/generated/timeline.json` (frame kata, cue, dan beat per segmen). Mode `--offline` hanya untuk cek statis lokal via header MP3/Xing saat `ffprobe` tidak ada.
- `scripts/render.mjs`: bundle `src/index.ts`, `ensureBrowser()` (fallback Chrome sistem dengan `chromeMode: "chrome-for-testing"`, `gl: "swangle"`); mode `preflight`: 19 still ke `out/qc/` + `Thumbnail` → `out/thumbnail.png` lalu berhenti; mode `video`/`all`: `renderMedia` H.264 CRF 19 `yuv420p` + AAC 192k, `imageFormat: "jpeg"` q96, concurrency adaptif `min(4, max(2, RENDER_CONCURRENCY || availableParallelism()))` → `out/raw.mp4`, progres tiap 5% ke `out/qc/render-progress.json`.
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
- Folder channel `Anakteladan28`: `1flktrCNS_gizSQuM5hjrO-QQ-gHIobgW` (EP-001 `1n17ZtdTZZYx5x993ph7JK-wn5pC9TEGq`, EP-002 `1Hn8QQPsbV8aWfo_XM498oiPl9NnDqkuV`; buat subfolder per episode di bawahnya).
- Folder episode **ATLAS-004**: **`1VewSfDHMmo4PnTloymAWOqTcmmdlzVYC`** (`Anakteladan28 - ATLAS-004 Rute Rahasia Hijrah - Video & Upload Pack`).
- Folder `Voice Bank`: `1cGOr4yo3lAeR-upUCLe9lCQNzyzs4ZKm` — unggah `VOICE-BANK-Anakteladan28-Narator-Pria-Referensi.mp3` & master VO MP3 episode.
- Konektor `google_drive.upload_file` dibatasi ≤100 MB; selalu cek ukuran dari `out/qc/report.json` sebelum upload dan verifikasi ulang lewat `list_files` (nama + ukuran byte).

## Hasil produksi & serah terima ATLAS-004 (SELESAI 2026-12-11)
- **Run sukses**: GitHub Actions **`48718695010`** (`completed/success`, 06:11:28Z), source **`de04073`**, preflight bot `e049f3a`, publish akhir bot **`d4de23a`** (`deliveries/atlas-004/` lengkap).
- **QC final (`qc/report.json`)**: `ok: true` · **5.636 frame / 187,87 dtk** (MP4 container `187,925 s`, 03:08) · **1080×1920 @30 fps** H.264 + AAC 48 kHz stereo · **25.172.573 B (24,01 MiB)** · loudness `-19,6 LUFS / TP -4,0 dBFS` → gain `+2,5 dB` + limiter `0,84` → **`-17,2 LUFS` · TP `-1,5 dBFS` · LRA `3,5 LU`** · **0 `.wav`** · **92 cue** · **9/9 segmen `faster-whisper-base`**. Render penuh `3.477 dtk` (~58 mnt) @ **1,62 fps** (concurrency 4).
- **Unggahan folder episode `1VewSfDHMmo4PnTloymAWOqTcmmdlzVYC` (10 file, terverifikasi ukuran)**:
  - `Anakteladan28-Rute-Rahasia-Hijrah.mp4` → `1ElTewHC-lStyq0qbSczVx1ZGaUl48mfl` (25.172.573 B)
  - `Anakteladan28-Rute-Rahasia-Hijrah-upload-pack.zip` → `1KQ2zkBSsO4glRTdsSoOizozqk_wfL1Zk` (1.725.942 B)
  - `paket-youtube-RuteRahasiaHijrah.txt` → `10bp2APKazbDQ1782wzVvJMOAoWu1OmA3` (6.640 B)
  - `metadata.json` → `1HptxPaNQSvRPfK9U_VDNOW0gF6z4c9Cu` (8.110 B)
  - `naskah-vo.txt` → `1PYqYZdEQUjdES554DjNSPvYOjYv1PS3j` (4.113 B)
  - `subtitle-id.srt` → `1jnEn2DLBBr4cEofCVPe6DiaWgcFCbgGH` (5.639 B)
  - `subtitle-id.vtt` → `1aFMdr4UoBxiEnSyiW-lk_M8szXHkuUXz` (5.380 B)
  - `thumbnail.jpg` → `1wZHuj_9uIrxXiT3ApxRwZ34He4llqc5m` (389.052 B)
  - `qc-report.json` → `1QX371BiKQfntLYa5jdU-w4lmn-2cQspJ` (1.934 B)
  - `contact-sheet.jpg` → `1InllYc2UCutjROPVKaqpQRdyy0qfmMqF` (328.639 B)
- **Unggahan Voice Bank `1cGOr4yo3lAeR-upUCLe9lCQNzyzs4ZKm`**: `VO-Anakteladan28-Rute-Rahasia-Hijrah-master.mp3` → `1NyZY2sflR9_YAgk38Xc-lrdRhSFi1xge` (4.510.124 B); `VOICE-BANK-Anakteladan28-Narator-Pria-Referensi.mp3` → `1FFoKqjO8K9Su8RPn2NouI0wdQ2v-brWZ` (568.556 B). File lama voice-00 (`1QxYzmut3bKZ1avGdOfiYjwipw5bluPwi`, `1sg81m_4_GfdaQK1ITGXMoZ6V8NSiOgVi`) dibiarkan utuh.
- **Catatan koreksi pasca-QC**: pada salinan Drive (`paket-youtube-*.txt`, `metadata.json`, ZIP), salah ketik ganda `"dua orang yang yang ketiganya"` di rujukan no. 4 (Bukhari 3653/Muslim 2381) sudah dirapikan menjadi `"dua orang yang ketiganya"`. Di `src/script.mjs` (`EPISODE.sources`, ±baris 23) sengaja belum di-push terpisah agar tidak memicu render 58 menit & `rm -rf deliveries/` hanya untuk deskripsi — rapikan string yang sama saat perubahan kode berikutnya. Tidak memengaruhi VO, subtitle, maupun visual.
