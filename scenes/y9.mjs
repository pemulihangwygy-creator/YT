export default function sceneY9(ctx) {
  const {
    h, C, F, local, audioDur, dur, beat, prog, inv, lerp, clamp, rgba,
    Group, Txt, Plate, FieldTag, SourceStamp, MythCheckPlate, SynthesisPillars,
    RoutePath, Waypoint, CompassRose, CoastBand, ContourHill, PalmTree, CamelRig, EPISODE
  } = ctx;

  const enter = prog(local, 0, 14);
  const factP = prog(local, beat("fact", 0.04, -2), 12);
  const mythP = prog(local, beat("myth", 0.12, -8), 22);
  const weakP = prog(local, beat("weak", 0.24, -4), 16);
  const baseP = prog(local, beat("base", 0.31, -4), 16);
  const quranP = prog(local, beat("quran", 0.35, -6), 18);
  const hadithP = prog(local, beat("hadith", 0.41, -6), 18);

  const insightStart = beat("insight", 0.47, -10);
  const actB = prog(local, insightStart, 18);
  const actAOut = 1 - actB;
  const p1 = prog(local, beat("p1", 0.6, -4), 16);
  const p2 = prog(local, beat("p2", 0.66, -4), 16);
  const p3 = prog(local, beat("p3", 0.72, -4), 16);
  const p4 = prog(local, beat("p4", 0.79, -4), 20);
  const max1 = prog(local, beat("maxim1", 0.88, -4), 18);
  const max2 = prog(local, beat("maxim2", 0.94, -4), 20);
  const recapP = Math.max(max2, prog(local, audioDur - 6, 18));

  const recapRoute = [[246, 250], [344, 288], [470, 248], [630, 206], [836, 170]];

  return h(
    Group,
    { opacity: enter },
    actAOut > 0.01
      ? h(
          Group,
          { y: -actB * 28, opacity: actAOut },
          h(
            Plate,
            {
              x: 52,
              y: 132,
              w: 976,
              h: 570,
              title: "UJI SUMBER · MEMISAHKAN POPULER DAN PASTI",
              code: "FIG. 09-A",
              tone: weakP > 0.2 ? "terra" : "ink",
              p: enter,
              footer: "Sikap adil: sebutkan perbedaan penilaian ulama; berpijak pada ayat & riwayat shahih yang tegas"
            },
            h(MythCheckPlate, {
              x: 30,
              y: 54,
              w: 916,
              h: 430,
              sketchP: Math.max(0.45 * enter, mythP),
              weakP,
              quranP: Math.max(baseP * 0.35, quranP),
              hadithP: Math.max(baseP * 0.35, hadithP)
            })
          ),
          h(
            Plate,
            {
              x: 52,
              y: 728,
              w: 976,
              h: 704,
              title: "PRINSIP PENYAMPAIAN ILMU",
              code: "FIG. 09-B",
              tone: "verdigris",
              p: enter
            },
            h(Txt, {
              x: 488,
              y: 74,
              size: 30,
              family: F.serif,
              weight: 700,
              anchor: "middle",
              fill: C.ink,
              children: "Penjagaan Allah tidak butuh dibumbui."
            }),
            h(Txt, {
              x: 488,
              y: 112,
              size: 16,
              weight: 600,
              anchor: "middle",
              fill: C.inkSoft,
              children: "Al-Qur’an Surah At-Taubah ayat 40 dan hadis Bukhari–Muslim sudah kokoh."
            }),
            h("line", { x1: 48, y1: 142, x2: 928, y2: 142, stroke: C.hairline, strokeWidth: 1 }),
            ...[
              ["AYAT", "QS. At-Taubah [9]: 40", ["Allah menurunkan sakinah dan menolong", "dengan bala tentara yang tidak terlihat."], quranP, "verdigris"],
              ["SUNNAH", "Bukhari 3653 · Muslim 2381", ["Keyakinan “Allah yang ketiga” diucapkan", "langsung di dalam gua kepada Abu Bakar."], hadithP, "olive"],
              ["ADAB RIWAYAT", "Dha‘ifah 1128 / 1129 / 1189", ["al-Albani melemahkan kisah laba-laba & dua merpati;", "Ibn Hajar menghasankan salah satu isnad laba-laba."], weakP, "terra"]
            ].map(([tag, ref, lines, ip, tone], i) => {
              const y = 172 + i * 132;
              const col = tone === "terra" ? C.terraDeep : tone === "olive" ? C.oliveDeep : C.verdigrisDeep;
              const pale = tone === "terra" ? C.terraPale : tone === "olive" ? C.olivePale : C.verdigrisPale;
              const on = ip > 0.25;
              return h(
                Group,
                { key: `pr${i}`, y },
                h("rect", { x: 32, y: 0, width: 912, height: 114, rx: 2, fill: on ? rgba(pale, 0.35) : C.paperLight, stroke: on ? col : C.hairline, strokeWidth: 1.1 }),
                h("rect", { x: 32, y: 0, width: 136, height: 114, fill: rgba(pale, on ? 0.85 : 0.35) }),
                h("rect", { x: 32, y: 0, width: 5, height: 114, fill: col, opacity: on ? 1 : 0.4 }),
                h(Txt, { x: 102, y: 64, size: tag.length > 8 ? 11 : 13, weight: 800, anchor: "middle", fill: col, children: tag }),
                h(Txt, { x: 192, y: 36, size: 19, family: F.serif, weight: 700, fill: C.ink, children: ref }),
                h(Txt, { x: 192, y: 66, size: 13, weight: 500, fill: C.inkSoft, children: lines[0] }),
                h(Txt, { x: 192, y: 90, size: 13, weight: 500, fill: C.inkSoft, children: lines[1] }),
                h("rect", { x: 812, y: 18, width: 112, height: 6, fill: C.paperDeep }),
                h("rect", { x: 812, y: 18, width: 112 * ip, height: 6, fill: col })
              );
            }),
            h(SourceStamp, {
              x: 32,
              y: 590,
              w: 460,
              text: "PIJAKAN PASTI · WAHYU & HADIS SHAHIH",
              sub: "tanpa menjadikan detail yang diperselisihkan sebagai dalil",
              tone: "verdigris",
              rotate: 0,
              p: Math.max(0.4 * enter, hadithP)
            }),
            h(Txt, {
              x: 944,
              y: 618,
              size: 12.5,
              family: F.serif,
              italic: true,
              anchor: "end",
              fill: C.inkSoft,
              children: "Akurat sumber, tetap kuat maknanya."
            })
          )
        )
      : null,
    actB > 0.01
      ? h(
          Group,
          { y: (1 - actB) * 30, opacity: actB },
          h(Txt, {
            x: 540,
            y: 152,
            size: 13,
            family: F.mono,
            weight: 600,
            spacing: 2,
            anchor: "middle",
            fill: C.verdigrisDeep,
            children: "WAWASAN UTAMA · SINTESIS SEMBILAN LEMBAR"
          }),
          h(Txt, {
            x: 540,
            y: 204,
            size: 38,
            family: F.serif,
            weight: 700,
            anchor: "middle",
            fill: C.ink,
            children: "Tawakal bukan pengganti perencanaan."
          }),
          h("line", {
            x1: 160,
            y1: 226,
            x2: 160 + 760 * actB,
            y2: 226,
            stroke: C.verdigris,
            strokeWidth: 2.6
          }),
          h(SynthesisPillars, {
            x: 139,
            y: 270,
            p1,
            p2,
            p3,
            p4,
            maxim1: max1,
            maxim2: max2
          }),
          h(
            Plate,
            {
              x: 52,
              y: 764,
              w: 976,
              h: 284,
              title: "REKAP DISIPLIN HIJRAH",
              code: "FIG. 09-D",
              tone: "verdigris",
              p: actB
            },
            ...[
              ["4 bulan", "2 unta + daun samur", p1],
              ["3 malam", "kabar & susu terjaga", p2],
              ["1 ahli", "ijārah pandu pesisir", p3],
              ["1 sandaran", "hasil milik Allah", p4]
            ].map(([v, l, ip], i) =>
              h(
                Group,
                { key: `rk${i}`, x: 24 + i * 232, y: 22 },
                h("rect", { x: 0, y: 0, width: 216, height: 166, rx: 2, fill: C.paperLight, stroke: ip > 0.3 ? C.verdigris : C.hairline, strokeWidth: 1.2 }),
                h("rect", { x: 0, y: 0, width: 216, height: 4, fill: C.verdigris, opacity: ip > 0.3 ? 1 : 0.3 }),
                h(Txt, { x: 108, y: 56, size: 26, family: F.serif, weight: 700, anchor: "middle", fill: C.verdigrisDeep, children: v }),
                h("line", { x1: 36, y1: 74, x2: 180, y2: 74, stroke: C.brass, strokeWidth: 1.6 }),
                h(Txt, { x: 108, y: 108, size: 12.5, weight: 700, anchor: "middle", fill: C.ink, children: l }),
                h(Txt, { x: 108, y: 138, size: 10.5, family: F.mono, weight: 500, anchor: "middle", fill: C.inkFaint, children: `PILAR 0${i + 1}` })
              )
            ),
            h(Txt, {
              x: 488,
              y: 230,
              size: 14,
              family: F.serif,
              weight: 600,
              italic: true,
              anchor: "middle",
              fill: C.inkSoft,
              children: "Persiapan rapi di tangan manusia · ketenangan sempurna di sisi Allah"
            })
          ),
          h(
            Plate,
            {
              x: 52,
              y: 1072,
              w: 976,
              h: 364,
              title: "PETA RINGKAS · DARI TSUR MENUJU YATSRIB",
              code: "FIG. 09-E",
              tone: recapP > 0.2 ? "olive" : "verdigris",
              p: actB
            },
            h(CoastBand, { x: 14, y: 14, w: 206, h: 292, p: actB, seed: 21, label: "PESISIR" }),
            h(ContourHill, { cx: 316, cy: 288, rx: 84, ry: 56, rings: 5, seed: 4, p: actB, tone: "verdigris" }),
            h(ContourHill, { cx: 846, cy: 168, rx: 104, ry: 84, rings: 5, seed: 9, p: actB, tone: "olive" }),
            h(PalmTree, { x: 892, y: 188, scale: 0.62, p: actB }),
            h(RoutePath, { points: recapRoute, p: Math.max(0.4, recapP), tone: "verdigris", width: 3.6, ticks: true }),
            h(Waypoint, { x: 246, y: 250, label: "Makkah", tone: "ink", p: actB, dx: 0, dy: -20, align: "middle" }),
            h(Waypoint, { x: 344, y: 288, label: "Tsur · 3 malam", tone: "verdigris", shape: "cave", p: actB, dx: 0, dy: 24, align: "middle" }),
            h(Waypoint, { x: 556, y: 228, label: "Jalur pantai", tone: "verdigris", p: actB, dx: 0, dy: 26, align: "middle" }),
            h(Waypoint, { x: 836, y: 170, label: "Quba → Madinah", tone: "olive", shape: "diamond", p: actB, align: "end", dx: -12, dy: -22 }),
            h(CamelRig, { x: 636, y: 262, scale: 0.38, facing: 1, walk: local / 24, pack: true, opacity: 0.35 + p4 * 0.65 }),
            h(CompassRose, { cx: 922, cy: 266, r: 32, p: actB, label: false }),
            h("line", { x1: 24, y1: 314, x2: 952, y2: 314, stroke: C.hairline, strokeWidth: 0.8 }),
            h(Txt, {
              x: 26,
              y: 340,
              size: 12,
              family: F.mono,
              weight: 600,
              spacing: 1.1,
              fill: C.verdigrisDeep,
              children: `${EPISODE.channel.toUpperCase()} · ILMU, FAKTA & KETELADANAN`
            }),
            h(Txt, {
              x: 950,
              y: 340,
              size: 12.5,
              family: F.serif,
              weight: 700,
              anchor: "end",
              fill: max2 > 0.3 ? C.verdigrisDeep : C.inkSoft,
              children: "Ikhtiar serapat mungkin · hati setenang mungkin"
            })
          )
        )
      : null
  );
}
