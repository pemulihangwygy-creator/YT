# Skill Upgrade Log — Anakteladan28

## 2026-12-08
- Remotion 4 pipeline full-GitHub: src/index.ts -> Root -> scenes/*.mjs (React.createElement, tanpa JSX di .mjs).
- Biner ffmpeg tanpa apt: `pip install imageio-ffmpeg` di venv tools/ (host deb & aset GitHub-release diblokir).
- Font custom tanpa Google Fonts: paket npm @fontsource (Plus Jakarta Sans, Amiri) disalin ke public/fonts + @font-face + delayRender document.fonts.ready.
- Render headless: @sparticuz/chromium (biner ikut tarball npm) -> --browser-executable.
- Sinkronisasi VO-caption: generate VO per segmen, ukur durasi mp3, bangun TIMELINE proporsional per karakter.
