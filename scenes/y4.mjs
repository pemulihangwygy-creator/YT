export default function sceneY4(ctx) {
  const {
    h, C, F, local, beat, prog, inv, lerp, clamp, rgba, pointAlong,
    Group, Txt, Plate, FieldTag, Callout, SourceStamp, ContourHill,
    MakkahQuarter, Waypoint, RoutePath, FigureRig, NightDial
  } = ctx;

  const enter = prog(local, 0, 16);
  const netP = prog(local, beat("network", 0.15, -8), 18);
  const dayP = prog(local, beat("day", 0.22, -6), 16);
  const listenP = prog(local, beat("listen", 0.4, -8), 18);
  const nightP = prog(local, beat("night", 0.52, -4), 20);
  const reportP = prog(local, beat("report", 0.62, -4), 18);
  const predawnP = prog(local, beat("predawn", 0.76, -8), 22);
  const cityP = prog(local, beat("city", 0.9, -6), 18);

  const upPath = [[364, 764], [470, 726], [566, 654], [658, 568], [748, 496]];
  const downPath = [[748, 496], [700, 606], [606, 704], [492, 784], [340, 816]];
  const climbT = inv(beat("night", 0.52), beat("report", 0.62) + 10, local);
  const descendT = inv(beat("predawn", 0.76, -8), beat("city", 0.9), local);
  let pos = { x: 292, y: 760, angle: 0 };
  let pose = "stand";
  let walk = 0;
  let facing = 1;
  let carry = null;
  if (local >= beat("night", 0.52) && local < beat("predawn", 0.76, -8)) {
    const q = pointAlong(upPath, climbT);
    pos = q;
    pose = climbT < 1 ? "climb" : "stand";
    walk = climbT < 1 ? local / 15 : 0;
    carry = "scroll";
    facing = 1;
  } else if (local >= beat("predawn", 0.76, -8)) {
    const q = pointAlong(downPath, descendT);
    pos = descendT >= 1 ? { x: 292, y: 760, angle: 0 } : q;
    pose = descendT < 1 ? "climb" : "stand";
    walk = descendT < 1 ? local / 15 : 0;
    facing = -1;
    carry = null;
  }

  const dayWash = 1 - nightP * 0.85 + cityP * 0.65;
  const nightWash = nightP * (1 - predawnP * 0.75);
  const phases = [
    { label: "SIANG", sub: "di tengah Quraisy", p: dayP, on: local < beat("night", 0.52) || cityP > 0.5 },
    { label: "MALAM", sub: "naik & lapor ke gua", p: nightP, on: local >= beat("night", 0.52) && local < beat("predawn", 0.76, -8) },
    { label: "PRA-FAJAR", sub: "turun sebelum subuh", p: predawnP, on: local >= beat("predawn", 0.76, -8) && cityP < 0.5 },
    { label: "PAGI", sub: "tampak seperti biasa", p: cityP, on: cityP > 0.3 }
  ];

  return h(
    Group,
    { opacity: enter },
    h(
      Group,
      { x: 52, y: 130 },
      ...phases.map((ph, i) => {
        const w = 232;
        const x = i * (w + 16);
        const col = ph.on ? C.brassDeep : C.inkFaint;
        return h(
          Group,
          { key: `ph${i}`, x, opacity: clamp(ph.p * 1.4 + 0.15) },
          h("rect", {
            x: 0,
            y: 0,
            width: w,
            height: 72,
            rx: 3,
            fill: ph.on ? C.brassPale : C.paperLight,
            stroke: ph.on ? C.brassDeep : C.hairline,
            strokeWidth: ph.on ? 1.8 : 1
          }),
          h(Txt, { x: 16, y: 28, size: 14, weight: 800, spacing: 1.3, fill: col, children: `${i + 1}. ${ph.label}` }),
          h(Txt, { x: 16, y: 52, size: 12, weight: 600, fill: C.inkSoft, children: ph.sub }),
          i < 3 ? h("path", { d: `M ${w + 3} 36 l 9 0 m -4 -4 l 4 4 l -4 4`, stroke: C.brassDeep, strokeWidth: 1.6, fill: "none" }) : null
        );
      })
    ),
    h(
      Plate,
      {
        x: 52,
        y: 224,
        w: 976,
        h: 772,
        title: "SIKLUS HARIAN ‘ABDULLAH BIN ABI BAKAR",
        code: "FIG. 04-A",
        tone: "brass",
        p: enter,
        footer: "Pemuda yang cerdas dan cermat: menginap dekat gua, pagi kembali berada bersama Quraisy · Bukhari 3905"
      },
      h("rect", { x: 12, y: 12, width: 952, height: 704, fill: C.brassPale, opacity: 0.22 * clamp(dayWash) }),
      h("rect", { x: 12, y: 12, width: 952, height: 704, fill: C.nightInk, opacity: 0.16 * nightWash }),
      h("rect", { x: 12, y: 12, width: 952, height: 704, fill: C.verdigrisPale, opacity: 0.3 * predawnP * (1 - cityP) }),
      h("line", { x1: 492, y1: 24, x2: 492, y2: 700, stroke: C.hairline, strokeWidth: 0.9, strokeDasharray: "4 5" }),
      h(Txt, { x: 32, y: 44, size: 12, family: F.mono, weight: 600, spacing: 1, fill: C.inkSoft, children: "KOTA MAKKAH · SIANG" }),
      h(Txt, { x: 944, y: 44, size: 12, family: F.mono, weight: 600, spacing: 1, anchor: "end", fill: C.nightInk, children: "LERENG TSUR · MALAM" }),
      h(
        Group,
        { opacity: 0.9 },
        h("path", { d: "M 566 196 Q 742 66 920 196", fill: "none", stroke: C.hairline, strokeWidth: 1, strokeDasharray: "4 4" }),
        h("line", { x1: 548, y1: 196, x2: 938, y2: 196, stroke: C.hairline, strokeWidth: 0.9 }),
        h(
          Group,
          { x: 584, y: 170, opacity: dayP > 0.2 && nightP < 0.4 ? 1 : 0.45 },
          h("circle", { cx: 0, cy: 0, r: 11, fill: C.brassPale, stroke: C.brassDeep, strokeWidth: 1.5 }),
          ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
            const a = (k * Math.PI) / 4;
            return h("line", { key: `sr${k}`, x1: Math.cos(a) * 14, y1: Math.sin(a) * 14, x2: Math.cos(a) * 18, y2: Math.sin(a) * 18, stroke: C.brassDeep, strokeWidth: 1.1 });
          }),
          h(Txt, { x: 0, y: 36, size: 9.5, family: F.mono, weight: 600, anchor: "middle", fill: C.brassDeep, children: "SIANG" })
        ),
        h(
          Group,
          { x: 742, y: 114, opacity: nightP > 0.2 && predawnP < 0.4 ? 1 : 0.45 },
          h("path", { d: "M 4 -12 a 12 12 0 1 0 10 19 a 9.5 9.5 0 0 1 -10 -19 Z", fill: C.nightInk, stroke: C.brassDeep, strokeWidth: 0.9 }),
          h(Txt, { x: 0, y: 36, size: 9.5, family: F.mono, weight: 600, anchor: "middle", fill: C.nightInk, children: "MALAM" })
        ),
        h(
          Group,
          { x: 902, y: 170, opacity: predawnP > 0.2 ? 1 : 0.45 },
          h("path", { d: "M -12 6 a 12 12 0 0 1 24 0 Z", fill: C.verdigrisPale, stroke: C.verdigrisDeep, strokeWidth: 1.3 }),
          h("line", { x1: -18, y1: 7, x2: 18, y2: 7, stroke: C.verdigrisDeep, strokeWidth: 1.2 }),
          h(Txt, { x: 0, y: 36, size: 9.5, family: F.mono, weight: 600, anchor: "middle", fill: C.verdigrisDeep, children: cityP > 0.4 ? "PAGI" : "PRA-FAJAR" })
        ),
        h(Txt, {
          x: 742,
          y: 232,
          size: 11,
          family: F.serif,
          italic: true,
          anchor: "middle",
          fill: C.inkSoft,
          children: "Satu siklus harian penuh · diulang selama tiga malam"
        })
      ),
      ...[
        ["Siang", "berbaur & himpun rencana Quraisy", dayP, nightP < 0.3 || cityP > 0.4],
        ["Malam", "naik ke Tsur, sampaikan kabar", nightP, nightP > 0.3 && predawnP < 0.3],
        ["Pra-fajar", "turun sebelum subuh; pagi tampak biasa", predawnP, predawnP > 0.3]
      ].map(([tag, desc, ip, on], i) =>
        h(
          Group,
          { key: `cy${i}`, x: 32, y: 210 + i * 44 },
          h("rect", { x: 0, y: -16, width: 424, height: 36, rx: 2, fill: on ? rgba(C.brassPale, 0.72) : rgba(C.paperLight, 0.82), stroke: on ? C.brassDeep : C.hairline, strokeWidth: on ? 1.1 : 0.7 }),
          h("circle", { cx: 16, cy: 2, r: 4.5, fill: on ? C.brassDeep : C.paperDeep, stroke: C.brassDeep, strokeWidth: 0.9 }),
          h(Txt, { x: 30, y: 6, size: 11.5, weight: 800, fill: on ? C.brassDeep : C.inkSoft, children: `${tag}:` }),
          h(Txt, { x: 30 + (tag === "Pra-fajar" ? 64 : tag === "Malam" ? 50 : 44), y: 6, size: 11.5, weight: 600, fill: C.ink, children: desc }),
          h("rect", { x: 0, y: 18, width: 424 * ip, height: 2, fill: C.brassDeep, opacity: 0.8 })
        )
      ),
      h(
        Group,
        { x: 26, y: 372, opacity: 0.35 + 0.35 * dayP },
        h("path", {
          d: "M 0 108 L 0 74 L 22 74 L 22 58 L 48 58 L 48 82 L 76 82 L 76 46 L 98 46 L 98 30 L 110 30 L 110 46 L 120 46 L 120 86 L 152 86 L 152 62 L 184 62 L 184 78 L 214 78 L 214 50 L 244 50 L 244 72 L 270 72 L 270 40 L 282 40 L 282 24 L 294 24 L 294 40 L 304 40 L 304 84 L 336 84 L 336 60 L 366 60 L 366 76 L 396 76 L 396 54 L 424 54 L 424 108 Z",
          fill: rgba(C.stone, 0.55),
          stroke: C.stoneDeep,
          strokeWidth: 0.9
        }),
        h(Txt, { x: 8, y: 102, size: 9, family: F.mono, weight: 500, fill: C.inkSoft, children: "siluet permukiman Makkah · skematik" })
      ),
      h(ContourHill, { cx: 760, cy: 468, rx: 196, ry: 200, rings: 8, seed: 12, p: enter, fillTop: C.stone, label: "Jabal Tsur" }),
      h("path", { d: "M 716 468 Q 746 442 782 458 L 788 482 L 716 486 Z", fill: C.cave, stroke: C.ink, strokeWidth: 1.4 }),
      h(Waypoint, { x: 752, y: 468, label: "Gua", sub: "titik lapor", tone: "brass", p: netP, dx: 18, dy: -18 }),
      h(MakkahQuarter, { x: 26, y: 480, w: 446, h: 210, p: dayP, seed: 24, tone: "brass" }),
      h(RoutePath, { points: upPath, p: Math.max(netP * 0.35, climbT), tone: "brass", width: 2.6, dashed: true, ticks: true }),
      h(RoutePath, { points: downPath, p: predawnP > 0 ? Math.max(0.2, descendT) : 0, tone: "verdigris", width: 2.4, dashed: true, ticks: false }),
      h(FigureRig, {
        x: 176,
        y: 688,
        scale: 0.92,
        facing: 1,
        robe: C.paperDeep,
        cloak: C.stoneDark,
        turban: C.stone,
        armR: -12,
        foreR: -30,
        seed: 5
      }),
      h(FigureRig, {
        x: 226,
        y: 692,
        scale: 0.88,
        facing: -1,
        robe: C.stone,
        cloak: C.leatherDeep,
        turban: C.paperDeep,
        headTilt: listenP * -5,
        seed: 6
      }),
      h(FigureRig, {
        x: pos.x,
        y: pos.y,
        scale: 1.04,
        facing,
        pose,
        walk,
        robe: C.paperLight,
        robeShade: C.brassPale,
        cloak: C.brassDeep,
        turban: C.paperLight,
        beard: false,
        sash: C.terraDeep,
        headTilt: listenP > 0.2 && nightP < 0.2 ? 6 : 0,
        armR: reportP > 0.2 && climbT >= 1 ? -48 : -10,
        foreR: reportP > 0.2 && climbT >= 1 ? -18 : -24,
        carry,
        seed: 2
      }),
      listenP > 0.04 && nightP < 0.3
        ? h(Callout, {
            x: 32,
            y: 88,
            tx: 292,
            ty: 620,
            label: "MENYIMAK RENCANA",
            sub: "berbaur tanpa mencurigakan",
            tone: "brass",
            p: listenP,
            width: 226
          })
        : null,
      reportP > 0.04 && predawnP < 0.3
        ? h(FieldTag, {
            x: 560,
            y: 92,
            label: "KABAR MALAM",
            sub: "rencana Quraisy disampaikan",
            tone: "brass",
            p: reportP,
            width: 232
          })
        : null,
      predawnP > 0.04
        ? h(FieldTag, {
            x: 536,
            y: 632,
            label: cityP > 0.4 ? "PAGI: KEMBALI DI KOTA" : "SEBELUM FAJAR: TURUN",
            sub: cityP > 0.4 ? "seakan bermalam di Makkah" : "menjaga rutinitas pagi",
            tone: "verdigris",
            p: predawnP,
            width: 236
          })
        : null,
      h(FieldTag, { x: 118, y: 528, label: "‘ABDULLAH", sub: "bin Abi Bakar", tone: "brass", p: dayP, width: 140 })
    ),
    h(
      Plate,
      {
        x: 52,
        y: 1020,
        w: 976,
        h: 416,
        title: "MENGAPA POLA INI EFEKTIF?",
        code: "FIG. 04-B",
        tone: "brass",
        p: netP
      },
      ...[
        ["01", "Sumber langsung", ["Informasi diambil dari pusat", "pembicaraan Quraisy di Makkah,", "bukan dari tebakan jarak jauh."]],
        ["02", "Alibi rutin", ["Kehadiran pagi di tengah kota", "menjaga pergerakan malamnya", "tetap tampak seperti biasa."]],
        ["03", "Diulang disiplin", ["Pola yang sama dijaga rapi", "sepanjang tiga malam", "persembunyian di Jabal Tsur."]]
      ].map(([no, title, lines], i) =>
        h(
          Group,
          { key: `rs${i}`, x: 24 + i * 314, y: 30 },
          h("rect", { x: 0, y: 0, width: 296, height: 256, rx: 2, fill: i === 1 ? rgba(C.brassPale, 0.4) : C.paperLight, stroke: C.hairline, strokeWidth: 1 }),
          h(Txt, { x: 18, y: 38, size: 26, family: F.serif, weight: 700, fill: C.brassDeep, children: no }),
          h("line", { x1: 18, y1: 52, x2: 90, y2: 52, stroke: C.brass, strokeWidth: 2 }),
          h(Txt, { x: 18, y: 88, size: 18, family: F.serif, weight: 700, fill: C.ink, children: title }),
          ...lines.map((line, ln) =>
            h(Txt, { key: `ln${ln}`, x: 18, y: 124 + ln * 24, size: 12.5, weight: 500, fill: C.inkSoft, children: line })
          )
        )
      ),
      h(SourceStamp, { x: 24, y: 314, text: "HR. AL-BUKHARI 3905", sub: "tiga malam berturut-turut", tone: "brass", p: reportP, w: 290 })
    )
  );
}
