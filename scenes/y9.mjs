export default function sceneY9(ctx) {
  const {
    h, C, F, local, audioDur, dur, beat, prog, inv, lerp, clamp, rgba,
    Group, Txt, Plate, FieldTag, SourceStamp, MythCheckPlate, SynthesisPillars,
    RoutePath, Waypoint, CompassRose, EPISODE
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

  const recapRoute = [[176, 1296], [316, 1338], [468, 1302], [642, 1268], [846, 1246]];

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
              p: factP,
              footer: "Sikap adil: sebutkan perbedaan penilaian ulama; berpijak pada ayat & riwayat shahih yang tegas"
            },
            h(MythCheckPlate, {
              x: 30,
              y: 54,
              w: 916,
              h: 430,
              sketchP: Math.max(0.25 * factP, mythP),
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
              p: baseP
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
              ["AYAT", "QS. At-Taubah [9]: 40", "Allah menurunkan sakinah & menolong dengan bala tentara yang tak terlihat.", quranP, "verdigris"],
              ["SUNNAH", "Bukhari 3653 · Muslim 2381", "Keyakinan “Allah yang ketiga” diucapkan langsung di dalam gua.", hadithP, "olive"],
              ["ADAB RIWAYAT", "Dha‘ifah 1128 / 1129 / 1189", "al-Albani melemahkan kisah laba-laba & dua merpati; Ibn Hajar menghasankan salah satu isnad laba-laba.", weakP, "terra"]
            ].map(([tag, ref, body, ip, tone], i) => {
              const y = 174 + i * 132;
              const col = tone === "terra" ? C.terraDeep : tone === "olive" ? C.oliveDeep : C.verdigrisDeep;
              return h(
                Group,
                { key: `pr${i}`, y, opacity: 0.3 + ip * 0.7 },
                h("rect", { x: 32, y: 0, width: 912, height: 112, rx: 2, fill: C.paperLight, stroke: col, strokeWidth: 1.1 }),
                h("rect", { x: 32, y: 0, width: 136, height: 112, fill: rgba(col, 0.1) }),
                h(Txt, { x: 100, y: 64, size: 13, weight: 800, anchor: "middle", fill: col, children: tag }),
                h(Txt, { x: 192, y: 36, size: 18, family: F.serif, weight: 700, fill: C.ink, children: ref }),
                h(Txt, { x: 192, y: 64, size: 12.5, weight: 500, fill: C.inkSoft, children: body.length > 78 ? body.slice(0, 78) : body }),
                body.length > 78
                  ? h(Txt, { x: 192, y: 86, size: 12.5, weight: 500, fill: C.inkSoft, children: body.slice(78).trim() })
                  : null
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
              p: hadithP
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
            y: 158,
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
            y: 210,
            size: 38,
            family: F.serif,
            weight: 700,
            anchor: "middle",
            fill: C.ink,
            children: "Tawakal bukan pengganti perencanaan."
          }),
          h("line", {
            x1: 160,
            y1: 232,
            x2: 160 + 760 * actB,
            y2: 232,
            stroke: C.verdigris,
            strokeWidth: 2.6
          }),
          h(SynthesisPillars, {
            x: 139,
            y: 290,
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
              y: 816,
              w: 976,
              h: 300,
              title: "REKAP RUTE & DISIPLIN HIJRAH",
              code: "FIG. 09-D",
              tone: "verdigris",
              p: p1
            },
            ...[
              ["4 bulan", "2 unta + daun samur", p1],
              ["3 malam", "kabar & susu terjaga", p2],
              ["1 ahli", "ijārah pandu pesisir", p3],
              ["1 sandaran", "hasil milik Allah", p4]
            ].map(([v, l, ip], i) =>
              h(
                Group,
                { key: `rk${i}`, x: 24 + i * 232, y: 24, opacity: 0.3 + ip * 0.7 },
                h("rect", { x: 0, y: 0, width: 216, height: 168, rx: 2, fill: C.paperLight, stroke: ip > 0.3 ? C.verdigris : C.hairline, strokeWidth: 1.2 }),
                h(Txt, { x: 108, y: 56, size: 26, family: F.serif, weight: 700, anchor: "middle", fill: C.verdigrisDeep, children: v }),
                h("line", { x1: 36, y1: 74, x2: 180, y2: 74, stroke: C.brass, strokeWidth: 1.6 }),
                h(Txt, { x: 108, y: 108, size: 12.5, weight: 700, anchor: "middle", fill: C.ink, children: l }),
                h(Txt, { x: 108, y: 138, size: 10.5, family: F.mono, weight: 500, anchor: "middle", fill: C.inkFaint, children: `PILAR 0${i + 1}` })
              )
            ),
            h(Txt, {
              x: 488,
              y: 232,
              size: 13.5,
              family: F.serif,
              weight: 600,
              italic: true,
              anchor: "middle",
              fill: C.inkSoft,
              children: "Persiapan rapi di tangan manusia · ketenangan sempurna di sisi Allah"
            })
          ),
          h(
            Group,
            { opacity: recapP },
            h(RoutePath, { points: recapRoute, p: recapP, tone: "verdigris", width: 3.4, ticks: true }),
            h(Waypoint, { x: 176, y: 1296, label: "Makkah", tone: "ink", p: recapP, dx: 0, dy: -22, align: "middle" }),
            h(Waypoint, { x: 316, y: 1338, label: "Tsur", tone: "verdigris", shape: "cave", p: recapP, dx: 0, dy: 30, align: "middle" }),
            h(Waypoint, { x: 520, y: 1292, label: "Pesisir", tone: "verdigris", p: recapP, dx: 0, dy: 30, align: "middle" }),
            h(Waypoint, { x: 846, y: 1246, label: "Quba → Madinah", tone: "olive", shape: "diamond", p: recapP, align: "end", dx: -12, dy: -22 }),
            h(CompassRose, { cx: 922, cy: 1368, r: 38, p: recapP, label: false }),
            h(Txt, {
              x: 56,
              y: 1404,
              size: 13,
              family: F.mono,
              weight: 600,
              spacing: 1.2,
              fill: C.verdigrisDeep,
              children: `${EPISODE.channel.toUpperCase()} · ILMU, FAKTA & KETELADANAN`
            })
          )
        )
      : null
  );
}
