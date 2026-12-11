export default function sceneY8(ctx) {
  const {
    h, C, F, local, audioDur, beat, prog, inv, lerp, clamp, rgba,
    Group, Txt, Plate, FieldTag, Callout, SourceStamp, MetricStrip,
    HorseRig, CamelRig, LeatherWrit, FigureRig
  } = ctx;

  const enter = prog(local, 0, 16);
  const pursueP = prog(local, beat("pursue", 0.12, -8), 20);
  const nearP = prog(local, beat("near", 0.24, -4), 18);
  const sinkP = prog(local, beat("sink", 0.34, -4), 18);
  const realizeP = prog(local, beat("realize", 0.48, -4), 20);
  const offerP = prog(local, beat("offer", 0.64, -4), 18);
  const refuseP = prog(local, beat("refuse", 0.74, -4), 16);
  const concealP = prog(local, beat("conceal", 0.84, -6), 18);
  const letterP = prog(local, beat("letter", 0.93, -10), 24);
  const approach = inv(0, beat("sink", 0.34, -4), local);
  const horseX = lerp(214, 392, approach);
  const gallop = sinkP < 0.5 ? local / 11 : 0.15;
  const spearDown = realizeP;

  return h(
    Group,
    { opacity: enter },
    h(
      Plate,
      {
        x: 52,
        y: 132,
        w: 976,
        h: 714,
        title: "PENGEJARAN DI TANAH PESISIR · SURĀQAH BIN MĀLIK",
        code: "FIG. 08-A",
        tone: realizeP > 0.25 ? "verdigris" : "terra",
        p: enter,
        footer: "Kaki depan kuda terbenam hingga lutut · Bukhari 3906 & Muslim 2009 · rombongan Nabi ﷺ hanya ditandai jarak jauh"
      },
      h("rect", { x: 12, y: 12, width: 952, height: 626, fill: rgba(C.verdigrisPale, 0.22) }),
      h("path", {
        d: "M 12 120 Q 220 104 420 122 T 964 114 L 964 248 Q 700 234 480 250 T 12 244 Z",
        fill: C.seaFoam,
        stroke: C.verdigrisMid,
        strokeWidth: 1
      }),
      ...[0, 1, 2, 3, 4, 5, 6].map((i) =>
        h("path", {
          key: `sw${i}`,
          d: `M ${40 + i * 136} 176 q 18 -7 36 0 t 36 0`,
          fill: "none",
          stroke: C.verdigrisMid,
          strokeWidth: 1.1,
          opacity: 0.7
        })
      ),
      h("path", {
        d: "M 12 492 Q 260 480 520 496 T 964 486 L 964 638 L 12 638 Z",
        fill: C.paperDeep,
        stroke: C.stoneDeep,
        strokeWidth: 1.2
      }),
      h("path", { d: "M 12 492 Q 260 480 520 496 T 964 486 L 964 638 L 12 638 Z", fill: "url(#stippleSand)", opacity: 0.85 }),
      ...[0, 1, 2, 3, 4].map((i) =>
        h("line", {
          key: `sl${i}`,
          x1: 20,
          y1: 526 + i * 22,
          x2: 960,
          y2: 520 + i * 22,
          stroke: C.stoneMid,
          strokeWidth: 0.8,
          opacity: 0.55
        })
      ),
      h(
        Group,
        { opacity: 0.8 },
        h(CamelRig, { x: 836, y: 476, scale: 0.34, facing: 1, walk: local / 26, pack: true }),
        h(CamelRig, { x: 894, y: 480, scale: 0.31, facing: 1, walk: local / 26 + 0.5, pack: true }),
        h(Txt, { x: 858, y: 392, size: 10.5, family: F.mono, weight: 500, anchor: "middle", fill: C.verdigrisDeep, children: "rombongan di depan" })
      ),
      h(HorseRig, {
        x: horseX,
        y: 496,
        scale: 1.32,
        facing: 1,
        sink: sinkP,
        walk: gallop,
        toss: pulseToss(local, beat("sink", 0.34, -4)),
        rider: true,
        riderLean: lerp(12, -4, realizeP),
        spearDown,
        coat: "#7B5036"
      }),
      pursueP > 0.04 && realizeP < 0.6
        ? h(FieldTag, {
            x: 26,
            y: 24,
            label: "BURUAN HADIAH QURAISY",
            sub: "Surāqah mengejar sendiri",
            tone: "terra",
            p: pursueP * (1 - realizeP * 0.7),
            width: 242
          })
        : null,
      sinkP > 0.05
        ? h(Callout, {
            x: 452,
            y: 534,
            tx: horseX + 56,
            ty: 468,
            label: "TERPEROSOK HINGGA LUTUT",
            sub: "kaki depan kuda terbenam",
            tone: "terra",
            p: sinkP,
            width: 254
          })
        : null,
      realizeP > 0.04
        ? h(
            Group,
            { x: 468, y: 264, opacity: realizeP },
            h("rect", { x: 0, y: 0, width: 474, height: 96, rx: 3, fill: rgba(C.paperLight, 0.95), stroke: C.verdigrisDeep, strokeWidth: 1.4 }),
            h(Txt, { x: 18, y: 24, size: 11, weight: 800, spacing: 1.2, fill: C.verdigrisDeep, children: "KESADARAN SURĀQAH · BUKHARI 3906" }),
            h(Txt, { x: 18, y: 54, size: 18, family: F.serif, weight: 700, fill: C.ink, children: "“Terlintas padaku bahwa urusan" }),
            h(Txt, { x: 18, y: 80, size: 18, family: F.serif, weight: 700, fill: C.verdigrisDeep, children: "Rasulullah ﷺ ini akan menang.”" })
          )
        : null
    ),
    h(
      Plate,
      {
        x: 52,
        y: 870,
        w: 452,
        h: 566,
        title: "TAWARAN BEKAL & HARTA",
        code: "FIG. 08-B",
        tone: refuseP > 0.2 ? "verdigris" : "brass",
        p: enter
      },
      h(
        Group,
        { x: 118, y: 132 },
        h("path", { d: "M -34 -22 Q -42 18 -30 44 Q 0 56 30 44 Q 42 18 34 -22 Q 0 -34 -34 -22 Z", fill: C.leatherLight, stroke: C.leatherDeep, strokeWidth: 1.6 }),
        h("path", { d: "M -26 -22 Q 0 -12 26 -22 M 0 -24 l -12 -14 M 0 -24 l 12 -14", fill: "none", stroke: C.leatherDeep, strokeWidth: 2.4 }),
        h(Txt, { x: 0, y: 82, size: 11.5, family: F.mono, weight: 600, anchor: "middle", fill: C.inkSoft, children: "ZĀD · BEKAL" })
      ),
      h(
        Group,
        { x: 318, y: 132 },
        h("rect", { x: -46, y: 22, width: 92, height: 24, rx: 3, fill: C.brassPale, stroke: C.brassDeep, strokeWidth: 1.4 }),
        ...[0, 1, 2, 3, 4].map((i) =>
          h("ellipse", { key: `mc${i}`, cx: -24 + i * 12, cy: 18 - (i % 2) * 8, rx: 11, ry: 4.5, fill: "url(#brassFace)", stroke: C.brassDeep, strokeWidth: 1 })
        ),
        h(Txt, { x: 0, y: 82, size: 11.5, family: F.mono, weight: 600, anchor: "middle", fill: C.inkSoft, children: "MĀL · HARTA" })
      ),
      refuseP > 0.03
        ? h(
            Group,
            { opacity: refuseP },
            h("circle", { cx: 226, cy: 124, r: 96, fill: "none", stroke: C.verdigrisDeep, strokeWidth: 3 }),
            h("path", { d: "M 196 124 l 20 22 l 42 -48", fill: "none", stroke: C.verdigrisDeep, strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" }),
            h(SourceStamp, { x: 84, y: 240, w: 284, text: "0 DIAMBIL · 0 DIMINTA", sub: "tidak menerima bekal maupun harta", tone: "verdigris", p: refuseP })
          )
        : h(
            Group,
            { x: 56, y: 240 },
            h("rect", { x: 0, y: 0, width: 340, height: 56, rx: 2, fill: rgba(C.brassPale, 0.35), stroke: C.brassDeep, strokeWidth: 1 }),
            h(Txt, { x: 170, y: 24, size: 12, weight: 800, spacing: 1, anchor: "middle", fill: C.brassDeep, children: "TAWARAN DUNIAWI SURĀQAH" }),
            h(Txt, { x: 170, y: 43, size: 11, weight: 600, anchor: "middle", fill: C.inkSoft, children: "diuji: diambil atau ditinggalkan?" })
          ),
      h("line", { x1: 24, y1: 316, x2: 24 + 404 * offerP, y2: 316, stroke: C.brassDeep, strokeWidth: 2 }),
      h(Txt, { x: 24, y: 342, size: 13.5, weight: 600, fill: C.ink, children: "Pengejar hadiah justru menawarkan bekal & hartanya;" }),
      h(Txt, { x: 24, y: 366, size: 13.5, weight: 600, fill: C.inkSoft, children: "tidak satu pun diambil sebagai imbalan duniawi." }),
      h(FieldTag, {
        x: 24,
        y: 404,
        label: "YANG DIMINTA HANYA SATU",
        sub: "agar jejak tidak disebarkan",
        tone: "ink",
        p: Math.max(0.4 * enter, concealP),
        width: 396
      })
    ),
    h(
      Plate,
      {
        x: 526,
        y: 870,
        w: 502,
        h: 566,
        title: "DISKRESI & JAMINAN KEAMANAN",
        code: "FIG. 08-C",
        tone: "verdigris",
        p: enter
      },
      h(Txt, {
        x: 466,
        y: 62,
        size: 33,
        family: F.arabic,
        weight: 700,
        anchor: "end",
        fill: concealP > 0.2 ? C.verdigrisDeep : C.inkSoft,
        children: "اكْتُمْ عَلَيْنَا"
      }),
      h(Txt, { x: 24, y: 98, size: 22, family: F.serif, weight: 700, fill: C.ink, children: "“Rahasiakan keberadaan kami.”" }),
      h("line", { x1: 24, y1: 114, x2: 384, y2: 114, stroke: C.hairline, strokeWidth: 1 }),
      h("line", { x1: 24, y1: 114, x2: 24 + 360 * concealP, y2: 114, stroke: C.verdigris, strokeWidth: 2.6 }),
      h(LeatherWrit, { x: 72, y: 150, scale: 1.2, writeP: letterP, sealP: prog(local, beat("letter", 0.93), 14) }),
      h(
        Group,
        { x: 424, y: 262, opacity: 0.6 + letterP * 0.4 },
        h("path", { d: "M -18 0 L 18 0 L 14 24 L -14 24 Z", fill: C.nightInk, stroke: C.ink, strokeWidth: 1.2 }),
        h("ellipse", { cx: 0, cy: 0, rx: 18, ry: 5, fill: C.inkSoft, stroke: C.ink, strokeWidth: 1 }),
        h("line", { x1: 4, y1: -2, x2: 26, y2: -56, stroke: C.oliveDeep, strokeWidth: 3.2, strokeLinecap: "round" }),
        h(Txt, { x: 0, y: 42, size: 9, family: F.mono, weight: 600, anchor: "middle", fill: C.inkSoft, children: "QALAM & DAWĀH" })
      ),
      h(Txt, {
        x: 250,
        y: 330,
        size: 12.5,
        weight: 700,
        anchor: "middle",
        fill: C.ink,
        children: "Surat jaminan keamanan untuk Surāqah"
      }),
      h(Txt, {
        x: 250,
        y: 352,
        size: 11.5,
        family: F.mono,
        weight: 500,
        anchor: "middle",
        fill: C.inkSoft,
        children: "ditulis ‘Āmir bin Fuhairah di lembar kulit"
      }),
      h(SourceStamp, {
        x: 24,
        y: 392,
        w: 454,
        text: "BUKHARI 3906 · MUSLIM 2009",
        sub: "dari pengejar hadiah menjadi peminta aman",
        tone: "verdigris",
        p: Math.max(0.4 * enter, letterP)
      }),
      h(Txt, {
        x: 24,
        y: 472,
        size: 12.5,
        weight: 600,
        fill: C.inkSoft,
        children: "Ketenangan misi tidak bergantung pada harta pengejar,"
      }),
      h(Txt, {
        x: 24,
        y: 494,
        size: 12.5,
        weight: 600,
        fill: C.inkSoft,
        children: "melainkan pada pertolongan Allah & adab menjaga amanah."
      })
    )
  );
}

function pulseToss(local, start) {
  const t = Math.max(0, Math.min(1, (local - start) / 24));
  return Math.sin(t * Math.PI);
}
