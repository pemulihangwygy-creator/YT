export default function sceneY7(ctx) {
  const {
    h, C, F, local, audioDur, beat, prog, inv, lerp, clamp, rgba, pointAlong,
    Group, Txt, Plate, FieldTag, Callout, SourceStamp, MetricStrip, CompassRose,
    ContourHill, CoastBand, Waypoint, RoutePath, FigureRig, CamelRig
  } = ctx;

  const enter = prog(local, 0, 16);
  const guideP = prog(local, beat("guide", 0.14, -8), 18);
  const skillP = prog(local, beat("skill", 0.28, -6), 18);
  const faithP = prog(local, beat("faith", 0.4, -6), 18);
  const entrustP = prog(local, beat("entrust", 0.5, -6), 20);
  const nightsP = prog(local, beat("tigaMalam", 0.6, -6), 18);
  const promiseP = prog(local, beat("promise", 0.68, -4), 18);
  const coastP = prog(local, beat("coast", 0.8, -8), 28);
  const offRoadP = prog(local, beat("offRoad", 0.9, -8), 18);
  const travelT = inv(beat("promise", 0.68), audioDur + 8, local);
  const shoreRoute = [[318, 768], [254, 712], [214, 618], [198, 514], [214, 404], [246, 302], [286, 208]];
  const inlandRoute = [[350, 768], [386, 650], [404, 520], [412, 388], [426, 252], [438, 156]];
  const convoy = pointAlong(shoreRoute, travelT);

  return h(
    Group,
    { opacity: enter },
    h(
      Plate,
      {
        x: 52,
        y: 132,
        w: 434,
        h: 664,
        title: "AKAD IJĀRAH · AHLI JALUR",
        code: "FIG. 07-A",
        tone: "verdigris",
        p: enter,
        footer: "Kitab al-Ijārah · Bukhari 2264 & 3905"
      },
      h(Txt, { x: 22, y: 34, size: 11.5, weight: 800, spacing: 1.2, fill: C.verdigrisDeep, children: "PENUNJUK JALAN" }),
      h(Txt, { x: 22, y: 68, size: 24, family: F.serif, weight: 700, fill: C.ink, children: "‘Abdullah bin Uraiqit" }),
      h(Txt, { x: 22, y: 94, size: 13.5, weight: 600, fill: C.inkSoft, children: "al-Laitsī · dari Banī al-Dail" }),
      h(FigureRig, {
        x: 346,
        y: 210,
        scale: 1.24,
        facing: -1,
        robe: C.paperDeep,
        robeShade: C.stone,
        cloak: C.verdigrisDeep,
        turban: C.brassPale,
        armR: coastP > 0.2 ? -54 : -20,
        foreR: -20,
        armL: 4,
        carry: coastP > 0.2 ? "staff" : null,
        seed: 2
      }),
      h(FieldTag, {
        x: 22,
        y: 122,
        label: "HĀDIN KHIRRĪT",
        sub: "ahli pandu & pengenal medan",
        tone: "verdigris",
        p: skillP,
        width: 248
      }),
      h("line", { x1: 22, y1: 228, x2: 412, y2: 228, stroke: C.hairline, strokeWidth: 1 }),
      h(Txt, { x: 22, y: 258, size: 11.5, weight: 800, spacing: 1.2, fill: C.brassDeep, children: "DASAR KEPERCAYAAN" }),
      h(Txt, { x: 22, y: 288, size: 14, weight: 600, fill: C.ink, children: "Saat itu beliau masih di atas agama Quraisy;" }),
      h(Txt, { x: 22, y: 312, size: 14, weight: 600, fill: C.ink, children: "ia diupah karena keahlian jalur & amanah janji." }),
      h(Txt, { x: 22, y: 344, size: 12, family: F.serif, italic: true, fill: C.inkSoft, children: "Kompetensi teknis dinilai secara tepat," }),
      h(Txt, { x: 22, y: 364, size: 12, family: F.serif, italic: true, fill: C.inkSoft, children: "dengan ikatan waktu & tempat yang jelas." }),
      h("rect", {
        x: 20,
        y: 386,
        width: 394,
        height: 128,
        rx: 2,
        fill: entrustP > 0.2 ? C.verdigrisPale : C.paperDeep,
        fillOpacity: 0.55,
        stroke: C.verdigrisMid,
        strokeWidth: 1
      }),
      h(CamelRig, { x: 88, y: 486, scale: 0.42, facing: 1, walk: 0.2, pack: false, opacity: entrustP }),
      h(CamelRig, { x: 152, y: 492, scale: 0.38, facing: 1, walk: 0.7, pack: false, opacity: entrustP }),
      h(Txt, { x: 202, y: 426, size: 12, weight: 800, fill: C.verdigrisDeep, children: "2 UNTA DITITIPKAN" }),
      h(Txt, { x: 202, y: 450, size: 11.5, weight: 600, fill: C.inkSoft, children: "dijanjikan tiba di Gua Tsur" }),
      h(Txt, { x: 202, y: 470, size: 11.5, weight: 600, fill: C.inkSoft, children: "pagi setelah tiga malam" }),
      h("line", { x1: 202, y1: 486, x2: 202 + 186 * nightsP, y2: 486, stroke: C.verdigris, strokeWidth: 2 }),
      promiseP > 0.03
        ? h(SourceStamp, {
            x: 22,
            y: 534,
            w: 390,
            text: "AMANAH · JANJI DITEPATI",
            sub: "unta dibawa sesuai waktu yang disepakati",
            tone: "verdigris",
            rotate: -1,
            p: promiseP
          })
        : null
    ),
    h(
      Plate,
      {
        x: 508,
        y: 132,
        w: 520,
        h: 1304,
        title: "PETA JALUR PESISIR",
        code: "FIG. 07-B",
        tone: "verdigris",
        p: enter,
        footer: "Penunjuk jalan membawa rombongan menyusuri jalan pantai · Bukhari 3905"
      },
      h(CoastBand, { x: 14, y: 50, w: 236, h: 1180, p: enter, seed: 16, label: "PESISIR HIJAZ" }),
      h(ContourHill, { cx: 430, cy: 520, rx: 86, ry: 250, rings: 6, seed: 28, p: enter, label: "lereng darat" }),
      h(ContourHill, { cx: 356, cy: 788, rx: 70, ry: 54, rings: 5, seed: 6, p: enter, tone: "verdigris", label: "Tsur" }),
      h(RoutePath, { points: inlandRoute, p: 1, tone: offRoadP > 0.2 ? "terra" : "ink", width: 2.2, dashed: true, arrow: true }),
      h(RoutePath, {
        points: shoreRoute,
        p: Math.max(0.12 * promiseP, coastP > 0 ? Math.max(coastP * 0.85, travelT) : 0),
        tone: "verdigris",
        width: 4.2,
        arrow: true,
        ticks: true
      }),
      h(Waypoint, { x: 350, y: 768, label: "Gua Tsur", sub: "SETELAH 3 MALAM", tone: "verdigris", shape: "cave", p: promiseP, align: "end", dx: -14, dy: 16 }),
      h(Waypoint, { x: 438, y: 156, label: "Arah Yatsrib", tone: "ink", p: enter, align: "end", dx: -12, dy: -8 }),
      offRoadP > 0.04
        ? h(
            Group,
            { opacity: offRoadP },
            h("line", { x1: 360, y1: 520, x2: 458, y2: 520, stroke: C.terra, strokeWidth: 2 }),
            h("line", { x1: 360, y1: 512, x2: 458, y2: 528, stroke: C.terra, strokeWidth: 2 }),
            h(FieldTag, {
              x: 498,
              y: 548,
              align: "end",
              label: "JALUR KAFILAH BIASA",
              sub: "dijauhi rombongan",
              tone: "terra",
              p: offRoadP,
              width: 214
            })
          )
        : null,
      coastP > 0.04
        ? h(FieldTag, {
            x: 34,
            y: 1040,
            label: "MENYUSURI PANTAI",
            sub: "lintasan di luar kebiasaan",
            tone: "verdigris",
            p: coastP,
            width: 220
          })
        : null,
      travelT > 0.02
        ? h(
            Group,
            { opacity: clamp(travelT * 3) },
            h(CamelRig, { x: convoy.x + 22, y: convoy.y + 10, scale: 0.26, facing: -1, walk: local / 20, pack: true }),
            h(CamelRig, { x: convoy.x + 46, y: convoy.y + 18, scale: 0.23, facing: -1, walk: local / 20 + 0.4, pack: true })
          )
        : null,
      h(CompassRose, { cx: 436, cy: 858, r: 42, p: enter, label: false }),
      h(
        Group,
        { x: 262, y: 936 },
        h("rect", { x: 0, y: 0, width: 238, height: 286, rx: 2, fill: rgba(C.paperLight, 0.95), stroke: C.verdigrisDeep, strokeWidth: 1.1 }),
        h(Txt, { x: 16, y: 26, size: 11.5, weight: 800, spacing: 1.2, fill: C.verdigrisDeep, children: "KUNCI PETA JALUR" }),
        h("line", { x1: 16, y1: 48, x2: 66, y2: 48, stroke: C.verdigris, strokeWidth: 4 }),
        h(Txt, { x: 78, y: 52, size: 11.5, weight: 700, fill: C.ink, children: "Jalur pantai" }),
        h(Txt, { x: 78, y: 68, size: 10, weight: 500, fill: C.inkSoft, children: "Bukhari 3905 · pesisir" }),
        h("line", { x1: 16, y1: 96, x2: 66, y2: 96, stroke: C.terra, strokeWidth: 2.2, strokeDasharray: "6 5" }),
        h(Txt, { x: 78, y: 100, size: 11.5, weight: 700, fill: C.ink, children: "Jalur kafilah biasa" }),
        h(Txt, { x: 78, y: 116, size: 10, weight: 500, fill: C.inkSoft, children: "lebih mudah diawasi" }),
        h("line", { x1: 16, y1: 134, x2: 222, y2: 134, stroke: C.hairline, strokeWidth: 0.8 }),
        h(CamelRig, { x: 48, y: 218, scale: 0.42, facing: 1, walk: local / 24, pack: true }),
        h(Txt, { x: 94, y: 164, size: 11, weight: 700, fill: C.verdigrisDeep, children: "2 unta titipan" }),
        h(Txt, { x: 94, y: 182, size: 10.5, weight: 500, fill: C.inkSoft, children: "tiba pagi setelah" }),
        h(Txt, { x: 94, y: 198, size: 10.5, weight: 500, fill: C.inkSoft, children: "tiga malam di Tsur" }),
        h(Txt, { x: 16, y: 248, size: 10.5, family: F.serif, italic: true, fill: C.inkSoft, children: "Pandu Banī Dail membaca" }),
        h(Txt, { x: 16, y: 266, size: 10.5, family: F.serif, italic: true, fill: C.inkSoft, children: "medan pesisir Hijaz." })
      )
    ),
    h(
      Plate,
      {
        x: 52,
        y: 820,
        w: 434,
        h: 616,
        title: "TIGA PELAJARAN MANAJERIAL",
        code: "FIG. 07-C",
        tone: "verdigris",
        p: enter
      },
      ...[
        ["01", "Pilih keahlian terbaik", ["Pandu medan adalah kompetensi khusus;", "upahkan pihak yang paling menguasai jalur."], skillP, "verdigris"],
        ["02", "Ikat dengan kesepakatan", ["Unta titipan, tenggat tiga malam, serta", "titik temu di Gua Tsur dinyatakan jelas."], entrustP, "brass"],
        ["03", "Keluar dari pola terduga", ["Lintasan pesisir menjauhkan rombongan", "dari jalur kafilah yang lazim diawasi."], offRoadP, "olive"]
      ].map(([no, title, lines, ip, tone], i) => {
        const y = 26 + i * 168;
        const col = tone === "brass" ? C.brassDeep : tone === "olive" ? C.oliveDeep : C.verdigrisDeep;
        return h(
          Group,
          { key: `mg${i}`, y },
          h("rect", { x: 18, y: 0, width: 398, height: 150, rx: 2, fill: ip > 0.3 ? rgba(col === C.brassDeep ? C.brassPale : col === C.oliveDeep ? C.olivePale : C.verdigrisPale, 0.32) : C.paperLight, stroke: ip > 0.3 ? col : C.hairline, strokeWidth: 1.1 }),
          h(Txt, { x: 34, y: 36, size: 24, family: F.serif, weight: 700, fill: col, children: no }),
          h(Txt, { x: 82, y: 34, size: 17, family: F.serif, weight: 700, fill: C.ink, children: title }),
          h("line", { x1: 82, y1: 46, x2: 396, y2: 46, stroke: C.hairline, strokeWidth: 0.8 }),
          h(Txt, { x: 34, y: 78, size: 12.5, weight: 500, fill: C.inkSoft, children: lines[0] }),
          h(Txt, { x: 34, y: 100, size: 12.5, weight: 500, fill: C.inkSoft, children: lines[1] }),
          h("rect", { x: 34, y: 124, width: 360, height: 4, fill: C.paperDeep }),
          h("rect", { x: 34, y: 124, width: 360 * ip, height: 4, fill: col, opacity: 0.85 })
        );
      }),
      h(SourceStamp, { x: 22, y: 544, w: 388, text: "BUKHARI 2264 · KITAB AL-IJĀRAH", sub: "mengupah pekerja dengan akad & tempo jelas", tone: "verdigris", p: Math.max(0.4 * enter, nightsP) })
    )
  );
}
