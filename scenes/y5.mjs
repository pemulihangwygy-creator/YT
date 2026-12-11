export default function sceneY5(ctx) {
  const {
    h, C, F, local, beat, prog, inv, lerp, clamp, rgba, pointAlong,
    Group, Txt, Plate, FieldTag, Callout, SourceStamp, ContourHill,
    FigureRig, GoatHerd, FootprintTrail, MilkWarmingPlate
  } = ctx;

  const enter = prog(local, 0, 16);
  const amirP = prog(local, beat("amir", 0.1, -6), 18);
  const nightP = prog(local, beat("night", 0.26, -6), 18);
  const goatsP = prog(local, beat("goats", 0.36, -8), 22);
  const milkP = prog(local, beat("milk", 0.48, -6), 18);
  const stonesP = prog(local, beat("stones", 0.58, -6), 20);
  const predawnP = prog(local, beat("predawn", 0.7, -6), 20);
  const sameP = prog(local, beat("samePath", 0.8, -6), 20);
  const eraseP = prog(local, beat("erase", 0.9, -10), 24);

  const arriveT = inv(beat("goats", 0.36, -8), beat("milk", 0.48) + 8, local);
  const leaveT = inv(beat("predawn", 0.7, -6), beat("erase", 0.9) + 12, local);
  const pathUp = [[88, 556], [190, 508], [300, 444], [404, 376], [478, 316]];
  const posUp = pointAlong(pathUp, arriveT);
  const posDown = pointAlong(pathUp, 1 - leaveT);
  const returning = local >= beat("predawn", 0.7, -6);
  const herderPos = returning ? posDown : posUp;
  const moving = (arriveT < 1 && local >= beat("goats", 0.36, -8)) || (returning && leaveT < 1);
  const walk = moving ? local / 13 : 0.08;

  const fp = [];
  for (let i = 0; i < 11; i += 1) {
    const q = pointAlong(pathUp, 0.16 + (i / 10) * 0.72);
    fp.push([q.x, q.y + 8, q.angle]);
  }

  const zoomPrints = (cx, cy, erased, key) => {
    const items = [];
    for (let i = 0; i < 5; i += 1) {
      const px = cx - 72 + i * 34;
      const py = cy + (i % 2 ? 9 : -9);
      items.push(
        h("ellipse", {
          key: `s${i}`,
          cx: px,
          cy: py,
          rx: 11,
          ry: 6,
          fill: C.leatherDeep,
          opacity: erased ? 0.16 * (1 - eraseP * 0.6) : 0.62
        })
      );
      if (erased) {
        items.push(
          h("path", {
            key: `h${i}`,
            d: `M ${px - 9} ${py - 14} l -5 8 m 5 -8 l 5 8 M ${px + 6} ${py + 8} l -5 8 m 5 -8 l 5 8`,
            stroke: C.oliveDeep,
            strokeWidth: 2.2,
            strokeLinecap: "round",
            opacity: eraseP
          })
        );
      }
    }
    return h(Group, { key }, ...items);
  };

  return h(
    Group,
    { opacity: enter },
    h(
      Plate,
      {
        x: 52,
        y: 132,
        w: 600,
        h: 684,
        title: "KAWANAN PERAH DI LERENG",
        code: "FIG. 05-A",
        tone: "olive",
        p: enter,
        footer: "Datang selepas malam tiba · dipanggil kembali saat masih gelap sebelum fajar · Bukhari 3905"
      },
      h("rect", { x: 12, y: 12, width: 576, height: 604, fill: C.nightInk, opacity: 0.1 * nightP * (1 - predawnP * 0.7) }),
      h(ContourHill, { cx: 410, cy: 310, rx: 180, ry: 190, rings: 7, seed: 18, p: enter, fillTop: C.stone }),
      h("path", { d: "M 444 288 Q 474 270 504 288 L 504 312 L 442 314 Z", fill: C.cave, stroke: C.ink, strokeWidth: 1.2 }),
      h("path", {
        d: "M 20 588 Q 180 520 316 456 T 576 304 L 576 616 L 20 616 Z",
        fill: rgba(C.paperDeep, 0.8),
        stroke: C.stoneDeep,
        strokeWidth: 1
      }),
      h("path", { d: "M 20 588 Q 180 520 316 456 T 576 304 L 576 616 L 20 616 Z", fill: "url(#stippleSand)", opacity: 0.8 }),
      h("path", {
        d: "M 88 556 Q 260 472 478 316",
        fill: "none",
        stroke: C.paperLight,
        strokeWidth: 18,
        opacity: 0.7
      }),
      h(FootprintTrail, { points: fp, p: sameP, eraseP }),
      h(
        Group,
        {
          x: herderPos.x + (returning ? 64 : -74),
          y: herderPos.y + 26,
          scale: 0.82
        },
        h(GoatHerd, {
          x: 0,
          y: 0,
          scale: 0.92,
          p: goatsP,
          walk,
          count: 5,
          facing: returning ? -1 : 1,
          eraseP
        })
      ),
      h(FigureRig, {
        x: herderPos.x,
        y: herderPos.y + 16,
        scale: 1.02,
        facing: returning ? -1 : 1,
        walk,
        robe: C.paperLight,
        robeShade: C.olivePale,
        cloak: C.oliveDeep,
        turban: C.paperDeep,
        carry: "staff",
        armR: 24,
        foreR: -14,
        seed: 4
      }),
      amirP > 0.04
        ? h(FieldTag, {
            x: 24,
            y: 24,
            label: "‘ĀMIR BIN FUHAIRAH",
            sub: "penggembala & maulā Abu Bakar",
            tone: "olive",
            p: amirP,
            width: 238
          })
        : null,
      predawnP > 0.04
        ? h(FieldTag, {
            x: 318,
            y: 24,
            label: returning ? "PRA-FAJAR · KEMBALI" : "MALAM · SUSU SEGAR",
            sub: returning ? "jalur yang sama" : "kambing diistirahatkan",
            tone: returning ? "verdigris" : "olive",
            p: predawnP,
            width: 232
          })
        : null
    ),
    h(
      Plate,
      {
        x: 674,
        y: 132,
        w: 354,
        h: 684,
        title: "SUSU HANGAT SAFAR",
        code: "FIG. 05-B",
        tone: stonesP > 0.2 ? "terra" : "olive",
        p: milkP
      },
      h(MilkWarmingPlate, { x: 176, y: 168, scale: 1.45, fillP: milkP, heatP: stonesP }),
      h(Txt, {
        x: 176,
        y: 272,
        size: 15,
        family: F.serif,
        weight: 700,
        anchor: "middle",
        fill: C.ink,
        children: "Detail literal Bukhari 3905"
      }),
      h(Txt, {
        x: 176,
        y: 296,
        size: 12,
        weight: 600,
        anchor: "middle",
        fill: C.inkSoft,
        children: "susu dihangatkan dengan batu panas"
      }),
      h("line", { x1: 22, y1: 322, x2: 332, y2: 322, stroke: C.hairline, strokeWidth: 1 }),
      ...[
        ["1", "Kambing perah dibawa malam", nightP],
        ["2", "Susu segar tersedia setiap malam", milkP],
        ["3", "Batu panas menghangatkan susu", stonesP],
        ["4", "Kawanan digiring sebelum fajar", predawnP]
      ].map(([no, label, ip], i) =>
        h(
          Group,
          { key: `st${i}`, y: 346 + i * 64, opacity: 0.35 + ip * 0.65 },
          h("circle", { cx: 34, cy: 14, r: 13, fill: ip > 0.3 ? C.olive : C.paperDeep, stroke: C.oliveDeep, strokeWidth: 1 }),
          h(Txt, { x: 34, y: 19, size: 11, family: F.mono, weight: 600, anchor: "middle", fill: ip > 0.3 ? C.paperLight : C.inkSoft, children: no }),
          h(Txt, { x: 58, y: 19, size: 12.5, weight: 600, fill: C.ink, children: label })
        )
      )
    ),
    h(
      Plate,
      {
        x: 52,
        y: 840,
        w: 976,
        h: 596,
        title: "PEMBESARAN JEJAK DI JALUR LERENG",
        code: "FIG. 05-C",
        tone: eraseP > 0.2 ? "verdigris" : "olive",
        p: sameP
      },
      h("circle", { cx: 240, cy: 216, r: 138, fill: C.paperDeep, stroke: C.leatherDeep, strokeWidth: 2 }),
      h("circle", { cx: 240, cy: 216, r: 138, fill: "url(#stippleSand)" }),
      h("circle", { cx: 240, cy: 216, r: 126, fill: "none", stroke: C.hairline, strokeWidth: 0.8, strokeDasharray: "4 4" }),
      zoomPrints(240, 216, false, "before"),
      h(FieldTag, { x: 240, y: 372, align: "middle", label: "JEJAK KAKI JELAS", sub: "sebelum kawanan lewat", tone: "terra", p: sameP, width: 216 }),
      h("line", { x1: 404, y1: 216, x2: 568, y2: 216, stroke: C.oliveDeep, strokeWidth: 2.4, markerEnd: "url(#arrOlive)" }),
      h(Txt, { x: 486, y: 196, size: 11.5, family: F.mono, weight: 600, anchor: "middle", fill: C.oliveDeep, children: "JEJAK KAMBING" }),
      h(Txt, { x: 486, y: 242, size: 11.5, family: F.serif, italic: true, anchor: "middle", fill: C.inkSoft, children: "menutupi tapak" }),
      h("circle", { cx: 736, cy: 216, r: 138, fill: C.paperDeep, stroke: C.verdigrisDeep, strokeWidth: 2 }),
      h("circle", { cx: 736, cy: 216, r: 138, fill: "url(#stippleSand)" }),
      h("circle", { cx: 736, cy: 216, r: 126, fill: "none", stroke: C.verdigrisMid, strokeWidth: 0.9, strokeDasharray: "4 4" }),
      zoomPrints(736, 216, true, "after"),
      h(FieldTag, {
        x: 736,
        y: 372,
        align: "middle",
        label: "JEJAK TERSAMARKAN",
        sub: "tertutup tapak kawanan",
        tone: "verdigris",
        p: Math.max(0.2 * sameP, eraseP),
        width: 226
      }),
      h("line", { x1: 24, y1: 444, x2: 952, y2: 444, stroke: C.hairline, strokeWidth: 0.9 }),
      h(Txt, {
        x: 24,
        y: 474,
        size: 13,
        weight: 600,
        fill: C.inkSoft,
        children: "Ketelitian sumber: jadwal kambing perah, susu segar, dan penghangatan dengan batu"
      }),
      h(Txt, {
        x: 24,
        y: 497,
        size: 13,
        weight: 600,
        fill: C.inkSoft,
        children: "tercatat dalam Bukhari 3905; fungsi penyamaran jejak dijelaskan para ulama syarah."
      }),
      h(SourceStamp, {
        x: 24,
        y: 520,
        w: 342,
        text: "BUKHARI 3905 & SYARAHNYA",
        sub: "logistik malam · tiga malam",
        tone: "olive",
        p: eraseP
      })
    )
  );
}
