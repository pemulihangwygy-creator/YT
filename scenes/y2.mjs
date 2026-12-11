
export default function sceneY2(ctx) {
  const {
    h, C, F, local, beat, prog, inv, lerp, clamp, rgba, shade,
    Group, Txt, Plate, FieldTag, Callout, SourceStamp, MetricStrip,
    FigureRig, CamelRig, SamurSprig
  } = ctx;

  const enter = prog(local, 0, 16);
  const bukhariP = prog(local, beat("bukhari", 0.2, -6), 18);
  const camel2P = prog(local, beat("camels", 0.36, -10), 26);
  const samurP = prog(local, beat("samur", 0.46, -10), 26);
  const monthsP = prog(local, beat("months", 0.56, -6), 24);
  const offerP = prog(local, beat("offer", 0.68, -6), 20);
  const payP = prog(local, beat("pay", 0.84, -6), 18);
  const chew = (local / 30) * 0.5;
  const nod = Math.sin(local * 0.07) * 2.2;
  const tail = Math.sin(local * 0.11) * 0.8;

  const monthBlocks = [0, 1, 2, 3].map((i) => {
    const mp = clamp(monthsP * 4 - i);
    return h(
      Group,
      { key: `mo${i}`, x: 22 + i * 82, y: 282 },
      h("rect", {
        x: 0,
        y: 0,
        width: 72,
        height: 62,
        rx: 2,
        fill: mp > 0.5 ? C.olivePale : C.paperDeep,
        stroke: mp > 0.5 ? C.oliveDeep : C.hairline,
        strokeWidth: 1.1
      }),
      h("rect", { x: 0, y: 0, width: 72, height: 14, fill: mp > 0.5 ? C.olive : C.hairline }),
      h(Txt, {
        x: 36,
        y: 39,
        size: 22,
        family: F.serif,
        weight: 700,
        anchor: "middle",
        fill: mp > 0.5 ? C.oliveDeep : C.inkFaint,
        children: `B${i + 1}`
      }),
      h(Txt, {
        x: 36,
        y: 54,
        size: 8.5,
        family: F.mono,
        weight: 600,
        anchor: "middle",
        fill: C.inkSoft,
        children: "SAMUR"
      })
    );
  });

  const coins = [0, 1, 2, 3].map((i) =>
    h("ellipse", {
      key: `cn${i}`,
      cx: 74 + i * 16,
      cy: 174 - i * 4,
      rx: 13,
      ry: 5,
      fill: "url(#brassFace)",
      stroke: C.brassDeep,
      strokeWidth: 1.1,
      opacity: payP
    })
  );

  return h(
    Group,
    { opacity: enter },
    h(
      Plate,
      {
        x: 52,
        y: 132,
        w: 574,
        h: 736,
        title: "KANDANG & PERBEKALAN ABU BAKAR",
        code: "FIG. 02-A",
        tone: "olive",
        p: enter,
        footer: "Dua rāhilah (unta tunggangan betina) disiapkan jauh sebelum berangkat"
      },
      h("rect", { x: 14, y: 14, width: 546, height: 500, fill: rgba(C.olivePale, 0.3) }),
      h("path", {
        d: "M 14 430 Q 170 412 330 428 T 560 422 L 560 514 L 14 514 Z",
        fill: C.paperDeep,
        stroke: C.stoneDeep,
        strokeWidth: 1
      }),
      h("path", { d: "M 14 430 Q 170 412 330 428 T 560 422 L 560 514 L 14 514 Z", fill: "url(#stippleSand)" }),
      ...[0, 1, 2, 3, 4, 5].map((i) =>
        h("line", {
          key: `fn${i}`,
          x1: 30 + i * 34,
          y1: 250,
          x2: 30 + i * 34,
          y2: 414,
          stroke: C.leatherDeep,
          strokeWidth: 3,
          opacity: 0.75
        })
      ),
      h("line", { x1: 26, y1: 282, x2: 210, y2: 278, stroke: C.leatherDeep, strokeWidth: 3 }),
      h("line", { x1: 26, y1: 330, x2: 210, y2: 326, stroke: C.leatherDeep, strokeWidth: 3 }),
      h(
        Group,
        { x: 338, y: 412 },
        h("path", { d: "M -72 -18 L 72 -18 L 62 12 L -62 12 Z", fill: C.stoneMid, stroke: C.stoneDark, strokeWidth: 1.4 }),
        h("path", { d: "M -62 -18 Q 0 -34 62 -18 Q 0 -8 -62 -18 Z", fill: C.olivePale, stroke: C.oliveDeep, strokeWidth: 1 }),
        h(SamurSprig, { x: -20, y: -18, scale: 0.28, p: samurP, labels: false }),
        h(SamurSprig, { x: 26, y: -16, scale: 0.24, p: samurP, labels: false, sway: 8 })
      ),
      h(CamelRig, {
        x: 398,
        y: 430,
        scale: 1.06,
        facing: -1,
        walk: chew,
        nod: nod * (samurP > 0.3 ? 1 : 0.3),
        tail,
        chewing: samurP > 0.2,
        pack: true
      }),
      h(CamelRig, {
        x: lerp(620, 232, camel2P),
        y: 446,
        scale: 0.9,
        facing: 1,
        walk: camel2P < 1 ? local / 26 : chew + 0.3,
        nod: -nod * 0.7,
        tail: -tail,
        chewing: samurP > 0.4,
        pack: false,
        opacity: clamp(camel2P * 1.5)
      }),
      h(FigureRig, {
        x: 104,
        y: 442,
        scale: 1.22,
        facing: 1,
        robe: C.paperLight,
        robeShade: C.paperDeep,
        cloak: C.verdigrisDeep,
        turban: C.paperLight,
        walk: 0,
        armR: offerP > 0.2 ? 48 : 26,
        foreR: offerP > 0.2 ? -8 : -22,
        headTilt: offerP * 4,
        carry: "rope",
        seed: 3
      }),
      h(FieldTag, {
        x: 28,
        y: 26,
        label: "ABU BAKAR رضي الله عنه",
        sub: "menyiapkan & menawarkan",
        tone: "olive",
        p: prog(local, beat("camels", 0.36, -18), 16),
        width: 214
      }),
      offerP > 0.04
        ? h(Callout, {
            x: 32,
            y: 462,
            tx: 178,
            ty: 386,
            label: "“AMBIL SALAH SATU”",
            sub: "tawaran Abu Bakar",
            tone: "brass",
            p: offerP,
            width: 196
          })
        : null,
      h(MetricStrip, {
        x: 22,
        y: 532,
        w: 530,
        tone: "olive",
        p: camel2P,
        items: [
          { value: "2 ekor", label: "UNTA BETINA", big: false },
          { value: "4 bulan", label: "DAUN SAMUR", tone: "olive", active: monthsP > 0.2 },
          { value: "dibayar", label: "BUKAN GRATIS", tone: "brass", active: payP > 0.2 }
        ]
      })
    ),
    h(
      Plate,
      {
        x: 648,
        y: 132,
        w: 380,
        h: 438,
        title: "PELAT BOTANI · SAMUR",
        code: "FIG. 02-B",
        tone: "olive",
        p: enter
      },
      h("line", { x1: 22, y1: 262, x2: 358, y2: 262, stroke: C.hairline, strokeWidth: 0.8, strokeDasharray: "3 3" }),
      h(SamurSprig, { x: 112, y: 256, scale: 1.05, p: Math.max(0.25 * enter, samurP), labels: true, sway: Math.sin(local * 0.05) * 1.2 }),
      ...monthBlocks,
      h(Txt, {
        x: 190,
        y: 372,
        size: 13,
        family: F.serif,
        weight: 700,
        anchor: "middle",
        fill: C.oliveDeep,
        opacity: monthsP,
        children: "Empat bulan pemberian pakan"
      }),
      h(Txt, {
        x: 190,
        y: 394,
        size: 11,
        family: F.sans,
        weight: 600,
        anchor: "middle",
        fill: C.inkSoft,
        opacity: monthsP,
        children: "kendaraan disiapkan sebelum waktu berangkat"
      })
    ),
    h(
      Plate,
      {
        x: 648,
        y: 592,
        w: 380,
        h: 276,
        title: "AMANAH TRANSAKSI",
        code: "FIG. 02-C",
        tone: payP > 0.2 ? "brass" : "ink",
        p: offerP
      },
      h(Txt, {
        x: 190,
        y: 68,
        size: 36,
        family: F.arabic,
        weight: 700,
        anchor: "middle",
        fill: payP > 0.2 ? C.brassDeep : C.inkFaint,
        children: "إِلَّا بِثَمَنٍ"
      }),
      h(Txt, {
        x: 190,
        y: 108,
        size: 26,
        family: F.serif,
        weight: 700,
        anchor: "middle",
        fill: payP > 0.2 ? C.ink : C.inkFaint,
        children: "“Dengan bayaran.”"
      }),
      h("line", {
        x1: 64,
        y1: 124,
        x2: 64 + 252 * payP,
        y2: 124,
        stroke: C.brass,
        strokeWidth: 2.4
      }),
      ...coins,
      h(
        Group,
        { x: 276, y: 172, opacity: payP },
        h("line", { x1: 0, y1: -30, x2: 0, y2: 16, stroke: C.brassDeep, strokeWidth: 2.4 }),
        h("line", { x1: -36, y1: -22, x2: 36, y2: -22, stroke: C.brassDeep, strokeWidth: 2 }),
        h("path", { d: "M -36 -22 l -12 20 h 24 Z M 36 -22 l -12 20 h 24 Z", fill: C.brassPale, stroke: C.brassDeep, strokeWidth: 1 }),
        h("line", { x1: -12, y1: 16, x2: 12, y2: 16, stroke: C.brassDeep, strokeWidth: 3 })
      ),
      h(Txt, {
        x: 190,
        y: 218,
        size: 12.5,
        weight: 600,
        anchor: "middle",
        fill: C.inkSoft,
        children: "Kedekatan tidak menghapus kejelasan hak harta."
      })
    ),
    h(
      Plate,
      {
        x: 52,
        y: 892,
        w: 976,
        h: 544,
        title: "LINIMASA PERSIAPAN · BUKAN KEPUTUSAN MENDADAK",
        code: "FIG. 02-D",
        tone: "olive",
        p: bukhariP
      },
      ...[
        ["01", "Pakan terpilih", "Daun samur dirontokkan dengan tongkat untuk pakan dua unta."],
        ["02", "Empat bulan", "Kondisi fisik tunggangan dijaga sebelum perjalanan jauh."],
        ["03", "Kejelasan hak", "Tawaran sahabat diterima dengan prinsip bayaran yang jelas."]
      ].map(([no, title, body], i) => {
        const y = 38 + i * 112;
        const ip = prog(local, beat(i === 0 ? "samur" : i === 1 ? "months" : "pay", 0.4 + i * 0.15, -8), 18);
        return h(
          Group,
          { key: `tl${i}`, y, opacity: 0.35 + ip * 0.65 },
          h("circle", { cx: 44, cy: 32, r: 20, fill: ip > 0.3 ? C.olive : C.paperDeep, stroke: C.oliveDeep, strokeWidth: 1.2 }),
          h(Txt, { x: 44, y: 38, size: 14, family: F.mono, weight: 600, anchor: "middle", fill: ip > 0.3 ? C.paperLight : C.inkSoft, children: no }),
          i < 2 ? h("line", { x1: 44, y1: 54, x2: 44, y2: 112, stroke: C.olive, strokeWidth: 1.5, strokeDasharray: "3 3" }) : null,
          h(Txt, { x: 82, y: 26, size: 19, family: F.serif, weight: 700, fill: C.ink, children: title }),
          h(Txt, { x: 82, y: 52, size: 13.5, weight: 500, fill: C.inkSoft, children: body })
        );
      }),
      h(SourceStamp, {
        x: 618,
        y: 402,
        w: 330,
        text: "SHAHIH · AL-BUKHARI 3905",
        sub: "diriwayatkan ‘Ā’isyah رضي الله عنها",
        tone: "olive",
        p: bukhariP
      }),
      h(Txt, {
        x: 26,
        y: 424,
        size: 12,
        family: F.mono,
        weight: 500,
        fill: C.inkFaint,
        children: "Kitab Manāqib al-Anshār · bab hijrah"
      })
    )
  );
}
