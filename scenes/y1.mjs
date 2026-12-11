
export default function sceneY1(ctx) {
  const {
    h, C, F, local, p, beat, prog, inv, lerp, clamp, rgba,
    Group, Txt, Plate, FieldTag, Callout, SourceStamp, CompassRose, ScaleBar,
    ContourHill, CoastBand, HarrahField, PalmTree, Waypoint, RoutePath, MetricStrip
  } = ctx;

  const enter = prog(local, 0, 16);
  const northP = prog(local, beat("north", 0.16, -10), 24);
  const hijrahP = prog(local, beat("hijrah", 0.28, -8), 18);
  const southP = prog(local, beat("south", 0.42, -8), 26);
  const caveP = prog(local, beat("cave", 0.5, -6), 20);
  const verdictP = prog(local, beat("notWrong", 0.58), 18);
  const huntP = prog(local, beat("hunt", 0.76, -12), 26);
  const endSettle = prog(local, ctx.audioDur - 24, 24);

  const makkah = [548, 1046];
  const madinah = [626, 486];
  const tsur = [462, 1244];
  const northRoad = [
    makkah,
    [566, 956],
    [552, 866],
    [586, 776],
    [572, 692],
    [604, 596],
    madinah
  ];
  const southRoad = [
    makkah,
    [526, 1092],
    [504, 1136],
    [482, 1182],
    tsur
  ];
  const coastTrack = [
    tsur,
    [368, 1272],
    [312, 1196],
    [292, 1064],
    [306, 924],
    [336, 776],
    [382, 642]
  ];
  const searchFanA = [[586, 776], [644, 728], [702, 668]];
  const searchFanB = [[572, 692], [528, 636], [510, 566]];
  const searchFanC = [[604, 596], [664, 560], [712, 520]];

  return h(
    Group,
    { opacity: enter },
    h(
      Group,
      null,
      h(Txt, {
        x: 56,
        y: 152,
        size: 30,
        family: F.serif,
        weight: 700,
        fill: C.ink,
        children: "Mengapa langkah pertama justru ke selatan?"
      }),
      h(Txt, {
        x: 56,
        y: 180,
        size: 13,
        family: F.mono,
        weight: 500,
        fill: C.inkSoft,
        children: "LEMBAR PETA 01 · HIJAZ · SKEMATIS ARAH, BUKAN SKALA UKUR"
      }),
      h("line", { x1: 56, y1: 196, x2: 1024, y2: 196, stroke: C.hairline, strokeWidth: 1 }),
      h("line", { x1: 56, y1: 196, x2: 56 + 280 * enter, y2: 196, stroke: C.verdigris, strokeWidth: 2.2 })
    ),
    h("rect", {
      x: 52,
      y: 214,
      width: 976,
      height: 1078,
      rx: 3,
      fill: rgba(C.paperLight, 0.45),
      stroke: C.hairline,
      strokeWidth: 0.9
    }),
    h(CoastBand, { x: 54, y: 216, w: 300, h: 1074, p: enter, seed: 8, label: "LAUT MERAH" }),
    h(ContourHill, { cx: 862, cy: 910, rx: 156, ry: 260, rings: 7, seed: 14, p: enter, label: "Peg. Hijaz" }),
    h(ContourHill, { cx: 846, cy: 1248, rx: 150, ry: 120, rings: 5, seed: 23, p: enter }),
    h(ContourHill, {
      cx: tsur[0],
      cy: tsur[1],
      rx: 132 + endSettle * 4,
      ry: 92 + endSettle * 3,
      rings: 8,
      seed: 6,
      p: prog(local, 6, 22),
      tone: caveP > 0.2 ? "verdigris" : "ink",
      fillTop: C.stone,
      label: "Jabal Tsur"
    }),
    h(ContourHill, { cx: 610, cy: 1046, rx: 90, ry: 62, rings: 4, seed: 31, p: enter, peakMark: false }),
    h(
      Group,
      { opacity: northP },
      h(HarrahField, { x: 528, y: 418, w: 66, h: 136, seed: 12, p: northP, label: "harrah" }),
      h(HarrahField, { x: 664, y: 410, w: 66, h: 136, seed: 19, p: northP }),
      h(PalmTree, { x: 608, y: 514, scale: 0.72, p: northP, seed: 2 }),
      h(PalmTree, { x: 640, y: 520, scale: 0.62, p: northP, seed: 5 }),
      h(PalmTree, { x: 626, y: 498, scale: 0.55, p: northP, seed: 7 })
    ),
    huntP > 0.02
      ? h("path", {
          d: "M 520 1010 L 650 450 L 760 470 L 626 1010 Z",
          fill: "url(#hatchTerra)",
          opacity: 0.22 * huntP
        })
      : null,
    h(RoutePath, {
      points: coastTrack,
      p: 1,
      tone: "verdigris",
      width: 1.8,
      dashed: true,
      arrow: false,
      ticks: false,
      halo: false
    }),
    h(Txt, {
      x: 334,
      y: 820,
      size: 10.5,
      family: F.serif,
      italic: true,
      fill: C.verdigrisDeep,
      rotate: -82,
      opacity: 0.75,
      children: "jalur pesisir (bab VII)"
    }),
    h(RoutePath, {
      points: northRoad,
      p: prog(local, 4, 28),
      tone: huntP > 0.3 ? "terra" : "ink",
      width: 3,
      dashed: true,
      arrow: true,
      ticks: true
    }),
    southP > 0.01
      ? h(RoutePath, {
          points: southRoad,
          p: southP,
          tone: "verdigris",
          width: 5,
          arrow: true,
          ticks: true,
          traveler: southP < 1
        })
      : null,
    huntP > 0.02
      ? h(
          Group,
          { opacity: huntP },
          h(RoutePath, { points: searchFanA, p: huntP, tone: "terra", width: 2.4, ticks: false }),
          h(RoutePath, { points: searchFanB, p: huntP, tone: "terra", width: 2.4, ticks: false }),
          h(RoutePath, { points: searchFanC, p: huntP, tone: "terra", width: 2.4, ticks: false })
        )
      : null,
    h(Waypoint, {
      x: madinah[0],
      y: madinah[1],
      label: "Yatsrib (Madinah)",
      sub: "TUJUAN · DI UTARA",
      tone: "ink",
      p: northP,
      dx: 20,
      dy: -12
    }),
    h(Waypoint, {
      x: makkah[0],
      y: makkah[1],
      label: "Makkah",
      sub: "TITIK BERANGKAT",
      tone: "ink",
      p: enter,
      shape: "diamond",
      dx: 18,
      dy: 10
    }),
    h(Waypoint, {
      x: tsur[0],
      y: tsur[1],
      label: "Gua Tsur",
      sub: "KE SELATAN",
      tone: "verdigris",
      p: Math.max(southP * 0.6, caveP),
      shape: "cave",
      align: "end",
      dx: -18,
      dy: 18
    }),
    northP > 0.05
      ? h(
          Group,
          { opacity: northP },
          h("line", {
            x1: 782,
            y1: madinah[1],
            x2: 782,
            y2: makkah[1],
            stroke: C.inkSoft,
            strokeWidth: 1.2,
            strokeDasharray: "4 4"
          }),
          h("line", { x1: 772, y1: madinah[1], x2: 792, y2: madinah[1], stroke: C.ink, strokeWidth: 1.5 }),
          h("line", { x1: 772, y1: makkah[1], x2: 792, y2: makkah[1], stroke: C.ink, strokeWidth: 1.5 }),
          h("path", { d: `M 782 ${madinah[1] + 12} l -4 -10 l 8 0 Z`, fill: C.ink }),
          h(FieldTag, {
            x: 770,
            y: 724,
            align: "end",
            label: "RATUSAN KM",
            sub: "arah utara",
            tone: "ink",
            p: northP,
            width: 150
          })
        )
      : null,
    caveP > 0.05
      ? h(Callout, {
          x: 556,
          y: 1132,
          tx: tsur[0] + 12,
          ty: tsur[1] - 10,
          label: "±6–7 KM SELATAN",
          sub: "melawan arah tujuan",
          tone: "verdigris",
          p: caveP,
          width: 196
        })
      : null,
    hijrahP > 0.05
      ? h(FieldTag, {
          x: 382,
          y: 964,
          label: "HIJRAH · 1 H",
          sub: "keluar dari dugaan",
          tone: "verdigris",
          p: hijrahP,
          width: 176
        })
      : null,
    huntP > 0.05
      ? h(FieldTag, {
          x: 712,
          y: 420,
          label: "PENCARIAN QURAISY",
          sub: "terfokus ke jalur utara",
          tone: "terra",
          p: huntP,
          width: 232
        })
      : null,
    h(CompassRose, { cx: 908, cy: 298, r: 62, p: enter, heading: lerp(-18, 0, enter) }),
    h(ScaleBar, { x: 782, y: 1254, w: 208, p: enter }),
    verdictP > 0.02
      ? h(
          Plate,
          {
            x: 52,
            y: 1312,
            w: 976,
            h: 126,
            tone: "verdigris",
            p: verdictP
          },
          h(Txt, {
            x: 26,
            y: 46,
            size: 18,
            weight: 700,
            fill: C.inkFaint,
            children: "“Salah arah?”"
          }),
          h("line", {
            x1: 24,
            y1: 39,
            x2: 24 + 126 * verdictP,
            y2: 39,
            stroke: C.terra,
            strokeWidth: 2.6
          }),
          h(Txt, {
            x: 172,
            y: 47,
            size: 24,
            family: F.serif,
            weight: 700,
            fill: C.verdigrisDeep,
            children: "Keputusan terukur: pindah ke titik buta pengejar."
          }),
          h(Txt, {
            x: 26,
            y: 88,
            size: 14.5,
            weight: 600,
            fill: C.inkSoft,
            children: "Jalur paling lurus menuju tujuan justru yang paling dijaga; bergerak ke selatan membeli waktu."
          }),
          h(SourceStamp, {
            x: 760,
            y: 16,
            text: "BUKHARI 3905",
            tone: "verdigris",
            p: prog(local, beat("hunt", 0.76), 14),
            w: 190
          })
        )
      : null
  );
}
