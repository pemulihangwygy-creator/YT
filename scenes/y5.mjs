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

  const sole = (px, py, rot, op, key) =>
    h(
      Group,
      { key, x: px, y: py, rotate: rot, opacity: op },
      h("ellipse", { cx: 0, cy: -12, rx: 10.5, ry: 15, fill: C.leatherDeep }),
      h("ellipse", { cx: 0, cy: 15, rx: 8, ry: 9.5, fill: C.leatherDeep }),
      h("path", { d: "M -6 2 Q 0 -2 6 2", fill: "none", stroke: C.leatherDeep, strokeWidth: 3.2, strokeLinecap: "round" })
    );
  const hoof = (px, py, rot, op, key) =>
    h(
      Group,
      { key, x: px, y: py, rotate: rot, opacity: op },
      h("path", { d: "M -2 -11 Q -11 -8 -10 4 Q -8 12 -2 11 Q -5 0 -2 -11 Z", fill: C.oliveDeep, stroke: C.oliveDeep, strokeWidth: 1 }),
      h("path", { d: "M 2 -11 Q 11 -8 10 4 Q 8 12 2 11 Q 5 0 2 -11 Z", fill: C.oliveDeep, stroke: C.oliveDeep, strokeWidth: 1 })
    );
  const zoomPrints = (cx, cy, erased, key) => {
    const items = [];
    for (let i = 0; i < 4; i += 1) {
      const px = cx - 66 + i * 42;
      const py = cy + (i % 2 ? 18 : -16);
      items.push(sole(px, py, -52, erased ? 0.14 : 0.58, `s${i}`));
      if (erased) {
        for (let j = 0; j < 3; j += 1) {
          const hp = clamp(eraseP * 4 - (i + j * 0.4) * 0.6);
          items.push(hoof(px - 22 + j * 20, py - 18 + ((i + j) % 2) * 26, -38 + j * 22, hp * 0.9, `h${i}-${j}`));
        }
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
      h("rect", { x: 12, y: 12, width: 576, height: 300, fill: C.nightInk, opacity: 0.16 * nightP * (1 - predawnP * 0.75) }),
      h("rect", { x: 12, y: 236, width: 576, height: 76, fill: C.brassPale, opacity: 0.5 * predawnP }),
      nightP > 0.1 && predawnP < 0.8
        ? h("path", {
            d: "M 500 92 a 20 20 0 1 0 17 34 a 16 16 0 0 1 -17 -34 Z",
            fill: C.nightInk,
            stroke: C.brassDeep,
            strokeWidth: 1,
            opacity: nightP * (1 - predawnP)
          })
        : null,
      h("line", { x1: 16, y1: 312, x2: 16 + 560 * predawnP, y2: 312, stroke: C.brassDeep, strokeWidth: 1.6, opacity: predawnP * 0.8 }),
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
          scale: 0.96
        },
        h(GoatHerd, {
          x: 0,
          y: 0,
          scale: 1.04,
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
        scale: 1.16,
        facing: returning ? -1 : 1,
        walk,
        robe: C.paperLight,
        robeShade: C.olivePale,
        cloak: C.oliveDeep,
        turban: C.paperDeep,
        carry: "staff",
        armR: -50,
        foreR: -16,
        armL: 6,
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
        p: enter
      },
      h("rect", { x: 16, y: 14, width: 322, height: 304, rx: 2, fill: rgba(C.terraPale, 0.18 + stonesP * 0.25) }),
      h(MilkWarmingPlate, { x: 140, y: 204, scale: 1.72, fillP: Math.max(0.35, milkP), heatP: stonesP }),
      h(
        Group,
        { x: 276, y: 238 },
        h("ellipse", { cx: 0, cy: 8, rx: 36, ry: 12, fill: C.stoneDark, stroke: C.ink, strokeWidth: 1 }),
        h("ellipse", { cx: 0, cy: 6, rx: 30 * Math.max(0.2, stonesP), ry: 9 * Math.max(0.2, stonesP), fill: "url(#emberGlow)" }),
        h("ellipse", { cx: -10, cy: 3, rx: 10, ry: 7, fill: stonesP > 0.3 ? C.ember : C.stoneDark, stroke: C.ink, strokeWidth: 1 }),
        h("ellipse", { cx: 11, cy: 6, rx: 9, ry: 6.5, fill: stonesP > 0.5 ? C.terraMid : C.stoneMid, stroke: C.ink, strokeWidth: 1 }),
        h(Txt, { x: 0, y: 36, size: 9.5, family: F.mono, weight: 600, anchor: "middle", fill: C.terraDeep, children: "PERAPIAN BATU" })
      ),
      h(Callout, {
        x: 20,
        y: 28,
        tx: 132,
        ty: 176,
        label: "SUSU PERAH SEGAR",
        sub: "wadah di atas batu panas",
        tone: "olive",
        p: Math.max(0.4 * enter, milkP),
        width: 208
      }),
      h(Txt, {
        x: 176,
        y: 290,
        size: 15,
        family: F.serif,
        weight: 700,
        anchor: "middle",
        fill: C.ink,
        children: "Detail literal Bukhari 3905"
      }),
      h(Txt, {
        x: 176,
        y: 310,
        size: 11.5,
        weight: 600,
        anchor: "middle",
        fill: C.inkSoft,
        children: "susu dihangatkan dengan batu panas"
      }),
      h("line", { x1: 22, y1: 332, x2: 332, y2: 332, stroke: C.hairline, strokeWidth: 1 }),
      ...[
        ["1", "Kambing perah dibawa malam", nightP],
        ["2", "Susu segar tersedia tiap malam", milkP],
        ["3", "Batu panas menghangatkan susu", stonesP],
        ["4", "Kawanan digiring sebelum fajar", predawnP]
      ].map(([no, label, ip], i) =>
        h(
          Group,
          { key: `st${i}`, y: 352 + i * 62 },
          h("rect", { x: 20, y: -2, width: 314, height: 46, rx: 2, fill: ip > 0.3 ? rgba(C.olivePale, 0.55) : C.paperLight, stroke: ip > 0.3 ? C.oliveDeep : C.hairline, strokeWidth: 0.9 }),
          h("circle", { cx: 38, cy: 21, r: 13, fill: ip > 0.3 ? (no === "3" ? C.terra : C.olive) : C.paperDeep, stroke: C.oliveDeep, strokeWidth: 1 }),
          h(Txt, { x: 38, y: 26, size: 11, family: F.mono, weight: 600, anchor: "middle", fill: ip > 0.3 ? C.paperLight : C.inkSoft, children: no }),
          h(Txt, { x: 62, y: 26, size: 12.5, weight: 600, fill: C.ink, children: label })
        )
      ),
      h(Txt, { x: 22, y: 626, size: 11.5, family: F.serif, italic: true, fill: C.inkSoft, children: "Penjepit mengangkat batu dari bara ke wadah susu." })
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
        p: enter
      },
      h("circle", { cx: 234, cy: 210, r: 148, fill: C.paperDeep, stroke: C.leatherDeep, strokeWidth: 2 }),
      h("circle", { cx: 234, cy: 210, r: 148, fill: "url(#stippleSand)" }),
      h("circle", { cx: 234, cy: 210, r: 135, fill: "none", stroke: C.hairline, strokeWidth: 0.8, strokeDasharray: "4 4" }),
      zoomPrints(234, 210, false, "before"),
      h(FieldTag, { x: 234, y: 374, align: "middle", label: "JEJAK KAKI JELAS", sub: "sebelum kawanan lewat", tone: "terra", p: enter, width: 216 }),
      h("line", { x1: 400, y1: 158, x2: 574, y2: 158, stroke: C.oliveDeep, strokeWidth: 2.4, markerEnd: "url(#arrOlive)" }),
      h(Txt, { x: 487, y: 132, size: 11, family: F.mono, weight: 600, anchor: "middle", fill: C.oliveDeep, children: "KAWANAN LEWAT" }),
      h("rect", { x: 402, y: 184, width: 170, height: 130, rx: 2, fill: C.paperLight, stroke: C.hairline, strokeWidth: 0.9 }),
      sole(432, 226, -20, 0.75, "keySole"),
      h(Txt, { x: 458, y: 230, size: 10.5, weight: 700, fill: C.leatherDeep, children: "telapak kaki" }),
      hoof(432, 278, 15, 0.9, "keyHoof"),
      h(Txt, { x: 458, y: 276, size: 10.5, weight: 700, fill: C.oliveDeep, children: "kuku belah" }),
      h(Txt, { x: 458, y: 293, size: 10, weight: 500, fill: C.inkSoft, children: "kambing/domba" }),
      h("circle", { cx: 742, cy: 210, r: 148, fill: C.paperDeep, stroke: C.verdigrisDeep, strokeWidth: 2 }),
      h("circle", { cx: 742, cy: 210, r: 148, fill: "url(#stippleSand)" }),
      h("circle", { cx: 742, cy: 210, r: 135, fill: "none", stroke: C.verdigrisMid, strokeWidth: 0.9, strokeDasharray: "4 4" }),
      zoomPrints(742, 210, true, "after"),
      h(FieldTag, {
        x: 742,
        y: 374,
        align: "middle",
        label: "JEJAK TERSAMARKAN",
        sub: "tertutup tapak kawanan",
        tone: "verdigris",
        p: enter,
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
