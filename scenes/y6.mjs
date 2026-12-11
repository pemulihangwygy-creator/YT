export default function sceneY6(ctx) {
  const {
    h, C, F, local, beat, prog, inv, lerp, clamp, rgba,
    Group, Txt, Plate, FieldTag, Callout, SourceStamp, MetricStrip,
    FigureRig, ProvisionRig
  } = ctx;

  const enter = prog(local, 0, 16);
  const asmaP = prog(local, beat("asma", 0.1, -6), 18);
  const noRopeP = prog(local, beat("noRope", 0.26, -6), 16);
  const splitP = prog(local, beat("split", 0.46, -6), 24);
  const cutP = prog(local, beat("split", 0.46, -8), 20);
  const waterP = prog(local, beat("water", 0.62, -8), 22);
  const foodP = prog(local, beat("food", 0.74, -8), 22);
  const titleP = prog(local, beat("title", 0.84, -6), 22);

  return h(
    Group,
    { opacity: enter },
    h(
      Plate,
      {
        x: 52,
        y: 132,
        w: 312,
        h: 748,
        title: "DI RUMAH ABU BAKAR",
        code: "FIG. 06-A",
        tone: "terra",
        p: enter,
        footer: "Persiapan zād (bekal) & siqā’ (kantong air)"
      },
      h("rect", { x: 14, y: 14, width: 284, height: 520, fill: rgba(C.terraPale, 0.28) }),
      h("line", { x1: 14, y1: 486, x2: 298, y2: 486, stroke: C.stoneDeep, strokeWidth: 1.2 }),
      h("rect", { x: 24, y: 70, width: 104, height: 140, fill: C.paperDeep, stroke: C.inkSoft, strokeWidth: 1.1 }),
      h("line", { x1: 36, y1: 104, x2: 116, y2: 104, stroke: C.leatherDeep, strokeWidth: 2 }),
      h("line", { x1: 36, y1: 152, x2: 116, y2: 152, stroke: C.leatherDeep, strokeWidth: 2 }),
      h("path", { d: "M 54 152 q -6 18 0 30 q 6 -18 0 -30 Z M 94 152 q -6 18 0 30 q 6 -18 0 -30 Z", fill: C.brassPale, stroke: C.brassDeep, strokeWidth: 1 }),
      h("line", { x1: 214, y1: 72, x2: 214, y2: 112, stroke: C.inkSoft, strokeWidth: 2.4, strokeLinecap: "round" }),
      h("path", { d: "M 206 112 q 8 8 16 0", fill: "none", stroke: C.inkSoft, strokeWidth: 2 }),
      noRopeP > 0.04
        ? h(
            Group,
            { opacity: noRopeP },
            h("circle", { cx: 214, cy: 98, r: 28, fill: "none", stroke: C.terra, strokeWidth: 1.6, strokeDasharray: "4 3" }),
            h("line", { x1: 194, y1: 118, x2: 234, y2: 78, stroke: C.terra, strokeWidth: 2 }),
            h(FieldTag, { x: 140, y: 136, label: "TALI: NIHIL", sub: "pengikat tak ada", tone: "terra", p: noRopeP, width: 142 })
          )
        : null,
      h(
        Group,
        { x: 176, y: 416 },
        h("rect", { x: -58, y: -44, width: 116, height: 10, fill: C.leather, stroke: C.leatherDeep, strokeWidth: 1.2 }),
        h("line", { x1: -48, y1: -34, x2: -48, y2: 66, stroke: C.leatherDeep, strokeWidth: 4 }),
        h("line", { x1: 48, y1: -34, x2: 48, y2: 66, stroke: C.leatherDeep, strokeWidth: 4 }),
        h("ellipse", { cx: -20, cy: -50, rx: 22, ry: 7, fill: C.brassPale, stroke: C.brassDeep, strokeWidth: 1 }),
        h("path", { d: "M 14 -46 q 10 -18 24 -4 l -2 6 l -22 0 Z", fill: C.leatherLight, stroke: C.leatherDeep, strokeWidth: 1 })
      ),
      h(FigureRig, {
        x: 96,
        y: 488,
        scale: 1.42,
        facing: 1,
        female: true,
        robe: C.paperLight,
        cloak: C.terraDeep,
        turban: C.paperLight,
        armR: lerp(-30, -54, splitP),
        foreR: lerp(-36, -22, splitP),
        armL: -16,
        foreL: -28,
        headTilt: 5,
        seed: 3
      }),
      h(FieldTag, {
        x: 24,
        y: 548,
        label: "ASMĀ’ BINTI ABI BAKAR",
        sub: "menyiapkan bekal hijrah",
        tone: "terra",
        p: asmaP,
        width: 258
      })
    ),
    h(
      Plate,
      {
        x: 386,
        y: 132,
        w: 642,
        h: 748,
        title: "ANATOMI PEMBELAHAN NITHĀQ",
        code: "FIG. 06-B",
        tone: splitP > 0.2 ? "terra" : "ink",
        p: enter,
        footer: "Satu bagian untuk siqā’ (air) · satu bagian untuk sufrah (bekal) · Bukhari 2979"
      },
      h("rect", { x: 16, y: 16, width: 610, height: 240, rx: 2, fill: rgba(C.terraPale, 0.32), stroke: C.hairline, strokeWidth: 0.8 }),
      h(Txt, { x: 32, y: 44, size: 11.5, weight: 800, spacing: 1.2, fill: C.terraDeep, children: "ARAHAN ABU BAKAR" }),
      h(Txt, { x: 610, y: 96, size: 32, family: F.arabic, weight: 700, anchor: "end", fill: splitP > 0.2 ? C.terraDeep : C.inkSoft, children: "فَشُقِّيهِ بِاثْنَيْنِ" }),
      h(Txt, { x: 32, y: 138, size: 24, family: F.serif, weight: 700, fill: C.ink, children: "“Belahlah memanjang menjadi dua:”" }),
      h(Txt, { x: 32, y: 170, size: 15, weight: 600, fill: C.inkSoft, children: "ikatkan satu pada kantong air, dan yang lain pada wadah makanan." }),
      h(Txt, { x: 32, y: 208, size: 11.5, family: F.mono, weight: 500, fill: C.terraDeep, opacity: splitP, children: `PEMBELAHAN MEMANJANG · ${Math.round(splitP * 100)}%` }),
      h("rect", { x: 32, y: 220, width: 576, height: 5, fill: C.paperDeep }),
      h("rect", { x: 32, y: 220, width: 576 * splitP, height: 5, fill: C.terra }),
      h(ProvisionRig, {
        x: 320,
        y: 356,
        scale: 1.08,
        splitP,
        cutP,
        waterP,
        foodP
      }),
      h(Callout, {
        x: 24,
        y: 580,
        tx: 146,
        ty: 448,
        label: "BAGIAN 1 · AIR",
        sub: "mengikat leher siqā’",
        tone: "verdigris",
        p: waterP,
        width: 190
      }),
      h(Callout, {
        x: 618,
        y: 580,
        tx: 504,
        ty: 448,
        label: "BAGIAN 2 · BEKAL",
        sub: "mengikat sufrah",
        tone: "terra",
        p: foodP,
        align: "end",
        width: 196
      })
    ),
    h(
      Plate,
      {
        x: 52,
        y: 904,
        w: 976,
        h: 532,
        title: "GELAR YANG LAHIR DARI KESIAGAAN",
        code: "FIG. 06-C",
        tone: titleP > 0.2 ? "terra" : "ink",
        p: enter
      },
      h(Txt, {
        x: 488,
        y: 94,
        size: 52,
        family: F.arabic,
        weight: 700,
        anchor: "middle",
        fill: titleP > 0.2 ? C.terraDeep : C.inkSoft,
        children: "ذَاتُ النِّطَاقَيْنِ"
      }),
      h(Txt, {
        x: 488,
        y: 152,
        size: 40,
        family: F.serif,
        weight: 700,
        anchor: "middle",
        spacing: 1,
        fill: titleP > 0.2 ? C.ink : C.inkSoft,
        children: "Dzatun Nithaqain"
      }),
      h(Txt, {
        x: 488,
        y: 186,
        size: 17,
        weight: 700,
        anchor: "middle",
        fill: titleP > 0.2 ? C.terraDeep : C.inkSoft,
        children: "Pemilik Dua Ikat Pinggang"
      }),
      h("line", { x1: 278, y1: 204, x2: 698, y2: 204, stroke: C.hairline, strokeWidth: 1 }),
      h("line", { x1: 278, y1: 204, x2: 278 + 420 * Math.max(splitP * 0.25, titleP), y2: 204, stroke: C.terra, strokeWidth: 2.8 }),
      h(MetricStrip, {
        x: 28,
        y: 232,
        w: 920,
        tone: "terra",
        p: Math.max(0.55 * enter, foodP),
        items: [
          { value: "1 nithāq", label: "IKAT PINGGANG ASMA’", big: false, active: asmaP > 0.2 },
          { value: "→", label: "DIBELAH MEMANJANG", tone: "ink", active: splitP > 0.2, big: true },
          { value: "2 tali", label: "AIR & BEKAL TERIKAT", tone: "terra", active: foodP > 0.2 },
          { value: "1 gelar", label: "DIKENAL SEPANJANG SEJARAH", tone: "brass", active: titleP > 0.2 }
        ]
      }),
      h(Txt, {
        x: 28,
        y: 350,
        size: 14,
        weight: 600,
        fill: C.ink,
        children: "Bukan menunggu alat ideal: sumber daya yang ada dibagi fungsi secara cerdas."
      }),
      h(Txt, {
        x: 28,
        y: 374,
        size: 13.5,
        weight: 500,
        fill: C.inkSoft,
        children: "Satu nithāq memanjang menjadi dua tali — kantong air (siqā’) dan wadah bekal (sufrah) sama-sama aman."
      }),
      h(SourceStamp, {
        x: 28,
        y: 410,
        w: 386,
        text: "SHAHIH · BUKHARI 2979 & 3907",
        sub: "riwayat Asmā’ binti Abi Bakar رضي الله عنها",
        tone: "terra",
        p: Math.max(0.4 * foodP, titleP)
      }),
      h(FieldTag, {
        x: 948,
        y: 414,
        align: "end",
        label: "BUKHARI 2979",
        sub: "merinci siqā’ & sufrah",
        tone: "ink",
        p: Math.max(0.4 * enter, foodP),
        width: 206
      })
    )
  );
}
