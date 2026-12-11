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
      { key: `mo${i}`, x: 22 + i * 84, y: 282 },
      h("rect", {
        x: 0,
        y: 0,
        width: 74,
        height: 64,
        rx: 2,
        fill: mp > 0.5 ? C.olivePale : C.paperLight,
        stroke: mp > 0.5 ? C.oliveDeep : C.hairline,
        strokeWidth: 1.1
      }),
      h("rect", { x: 0, y: 0, width: 74, height: 14, fill: mp > 0.5 ? C.olive : C.stoneMid }),
      h(Txt, {
        x: 37,
        y: 40,
        size: 22,
        family: F.serif,
        weight: 700,
        anchor: "middle",
        fill: mp > 0.5 ? C.oliveDeep : C.inkSoft,
        children: `B${i + 1}`
      }),
      h(Txt, {
        x: 37,
        y: 56,
        size: 8.5,
        family: F.mono,
        weight: 600,
        anchor: "middle",
        fill: C.inkSoft,
        children: "SAMUR"
      }),
      h("rect", { x: 8, y: 60, width: 58 * mp, height: 3, fill: C.oliveDeep })
    );
  });

  const coins = [0, 1, 2, 3].map((i) =>
    h("ellipse", {
      key: `cn${i}`,
      cx: 68 + i * 17,
      cy: 178 - i * 4,
      rx: 14,
      ry: 5.5,
      fill: payP > 0.1 ? "url(#brassFace)" : C.paperDeep,
      stroke: C.brassDeep,
      strokeWidth: 1.1,
      opacity: 0.45 + payP * 0.55
    })
  );

  const rowVisual = (i, ip) => {
    const y = 38 + i * 112;
    if (i === 0) {
      return h(
        Group,
        { key: `rv${i}`, x: 636, y: y + 4 },
        h("rect", { x: 0, y: 0, width: 312, height: 92, rx: 2, fill: rgba(C.olivePale, 0.45), stroke: C.oliveDeep, strokeWidth: 0.9 }),
        h(SamurSprig, { x: 56, y: 82, scale: 0.46, p: Math.max(0.5, samurP), labels: false, sway: Math.sin(local * 0.06) * 2 }),
        h(
          Group,
          { rotate: Math.sin(local * 0.12) * 4 * ip, originX: 96, originY: 8 },
          h("line", { x1: 96, y1: 8, x2: 62, y2: 46, stroke: C.leatherDeep, strokeWidth: 3.4, strokeLinecap: "round" })
        ),
        h(Txt, { x: 296, y: 38, size: 22, family: F.arabic, weight: 700, anchor: "end", fill: C.oliveDeep, children: "يَخْبِطُ السَّمُرَ" }),
        h(Txt, { x: 124, y: 56, size: 11.5, weight: 600, fill: C.inkSoft, children: "dirontokkan dgn tongkat" }),
        h(Txt, { x: 124, y: 74, size: 10, family: F.mono, fill: C.oliveDeep, children: "khabth · Bukhari 3905" })
      );
    }
    if (i === 1) {
      return h(
        Group,
        { key: `rv${i}`, x: 636, y: y + 4 },
        h("rect", { x: 0, y: 0, width: 312, height: 92, rx: 2, fill: rgba(C.olivePale, 0.35), stroke: C.oliveDeep, strokeWidth: 0.9 }),
        ...[0, 1, 2, 3].map((m) => {
          const mp = clamp(monthsP * 4 - m);
          const cx = 42 + m * 60;
          return h(
            Group,
            { key: `mm${m}` },
            h("path", { d: `M ${cx - 7} 26 a 13 13 0 1 0 11 22 a 10 10 0 0 1 -11 -22 Z`, fill: mp > 0.4 ? C.oliveDeep : C.stoneMid }),
            h(Txt, { x: cx, y: 66, size: 10.5, family: F.mono, weight: 600, anchor: "middle", fill: C.inkSoft, children: `B${m + 1}` })
          );
        }),
        h("line", { x1: 20, y1: 76, x2: 20 + 210 * monthsP, y2: 76, stroke: C.oliveDeep, strokeWidth: 2.4 }),
        h(Txt, { x: 296, y: 32, size: 18, family: F.serif, weight: 700, anchor: "end", fill: C.oliveDeep, children: "4 bulan" }),
        h(Txt, { x: 296, y: 52, size: 10.5, weight: 600, anchor: "end", fill: C.inkSoft, children: "penguatan tunggangan" })
      );
    }
    return h(
      Group,
      { key: `rv${i}`, x: 636, y: y + 4 },
      h("rect", { x: 0, y: 0, width: 312, height: 92, rx: 2, fill: rgba(C.brassPale, 0.42), stroke: C.brassDeep, strokeWidth: 0.9 }),
      ...[0, 1, 2, 3, 4].map((cn) =>
        h("ellipse", {
          key: `rc${cn}`,
          cx: 44 + (cn % 2) * 22,
          cy: 58 - Math.floor(cn / 2) * 9,
          rx: 15,
          ry: 5.5,
          fill: payP > 0.1 ? "url(#brassFace)" : C.paperDeep,
          stroke: C.brassDeep,
          strokeWidth: 1.1
        })
      ),
      h(Txt, { x: 112, y: 48, size: 19, family: F.serif, weight: 700, fill: C.brassDeep, children: "tsaman · bayaran" }),
      h(Txt, { x: 112, y: 68, size: 11, weight: 600, fill: C.inkSoft, children: "hak harta tetap dijaga" }),
      h(Txt, { x: 296, y: 36, size: 22, family: F.arabic, weight: 700, anchor: "end", fill: C.brassDeep, children: "بِثَمَنٍ" })
    );
  };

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
          opacity: 0.65
        })
      ),
      h("line", { x1: 26, y1: 282, x2: 210, y2: 278, stroke: C.leatherDeep, strokeWidth: 3, opacity: 0.75 }),
      h("line", { x1: 26, y1: 330, x2: 210, y2: 326, stroke: C.leatherDeep, strokeWidth: 3, opacity: 0.75 }),
      h(
        Group,
        { x: 338, y: 412 },
        h("path", { d: "M -72 -18 L 72 -18 L 62 12 L -62 12 Z", fill: C.stoneMid, stroke: C.stoneDark, strokeWidth: 1.4 }),
        h("path", { d: "M -62 -18 Q 0 -34 62 -18 Q 0 -8 -62 -18 Z", fill: C.olivePale, stroke: C.oliveDeep, strokeWidth: 1 }),
        h(SamurSprig, { x: -20, y: -18, scale: 0.28, p: samurP, labels: false }),
        h(SamurSprig, { x: 26, y: -16, scale: 0.24, p: samurP, labels: false, sway: 8 })
      ),
      h(CamelRig, {
        x: 414,
        y: 428,
        scale: 1.02,
        facing: -1,
        walk: chew,
        nod: nod * (samurP > 0.3 ? 1 : 0.3),
        tail,
        chewing: samurP > 0.2,
        pack: true
      }),
      h(CamelRig, {
        x: lerp(620, 246, camel2P),
        y: 446,
        scale: 0.88,
        facing: 1,
        walk: camel2P < 1 ? local / 26 : chew + 0.3,
        nod: -nod * 0.7,
        tail: -tail,
        chewing: samurP > 0.4,
        pack: false,
        opacity: clamp(camel2P * 1.5)
      }),
      h(FigureRig, {
        x: 102,
        y: 440,
        scale: 1.22,
        facing: 1,
        robe: C.paperLight,
        robeShade: C.paperDeep,
        cloak: C.verdigrisDeep,
        turban: C.paperLight,
        walk: 0,
        armR: offerP > 0.2 ? -58 : -38,
        foreR: offerP > 0.2 ? -16 : -28,
        armL: -10,
        foreL: -22,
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
            x: 286,
            y: 28,
            tx: 196,
            ty: 348,
            label: "“AMBIL SALAH SATU”",
            sub: "tawaran Abu Bakar",
            tone: "brass",
            p: offerP,
            width: 262
          })
        : null,
      h(MetricStrip, {
        x: 22,
        y: 532,
        w: 530,
        tone: "olive",
        p: enter,
        items: [
          { value: "2 ekor", label: "UNTA BETINA", big: false, active: camel2P > 0.2 },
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
      h("rect", { x: 14, y: 14, width: 352, height: 238, fill: rgba(C.olivePale, 0.22) }),
      h("line", { x1: 22, y1: 262, x2: 358, y2: 262, stroke: C.hairline, strokeWidth: 0.8, strokeDasharray: "3 3" }),
      h(SamurSprig, { x: 94, y: 248, scale: 1.34, p: Math.max(0.45 * enter, samurP), labels: true, sway: Math.sin(local * 0.05) * 1.2 }),
      h(Txt, { x: 24, y: 32, size: 10.5, family: F.mono, weight: 600, fill: C.oliveDeep, children: "Acacia / samur · Hijaz" }),
      ...monthBlocks,
      h(Txt, {
        x: 190,
        y: 376,
        size: 13.5,
        family: F.serif,
        weight: 700,
        anchor: "middle",
        fill: C.oliveDeep,
        children: "Empat bulan pemberian pakan"
      }),
      h(Txt, {
        x: 190,
        y: 396,
        size: 11,
        family: F.sans,
        weight: 600,
        anchor: "middle",
        fill: C.inkSoft,
        children: "kendaraan disiapkan sebelum waktu berangkat"
      }),
      h("rect", { x: 24, y: 410, width: 332, height: 5, fill: C.paperDeep }),
      h("rect", { x: 24, y: 410, width: 332 * monthsP, height: 5, fill: C.oliveDeep })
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
        p: enter
      },
      h(Txt, {
        x: 190,
        y: 66,
        size: 36,
        family: F.arabic,
        weight: 700,
        anchor: "middle",
        fill: payP > 0.2 ? C.brassDeep : C.inkSoft,
        children: "إِلَّا بِثَمَنٍ"
      }),
      h(Txt, {
        x: 190,
        y: 106,
        size: 26,
        family: F.serif,
        weight: 700,
        anchor: "middle",
        fill: payP > 0.2 ? C.ink : C.inkSoft,
        children: "“Dengan bayaran.”"
      }),
      h("line", {
        x1: 64,
        y1: 122,
        x2: 64 + 252 * payP,
        y2: 122,
        stroke: C.brass,
        strokeWidth: 2.6
      }),
      h("line", { x1: 64, y1: 122, x2: 316, y2: 122, stroke: C.hairline, strokeWidth: 0.8 }),
      ...coins,
      h(Txt, { x: 40, y: 152, size: 9.5, family: F.mono, weight: 600, fill: C.brassDeep, children: "TSAMAN" }),
      h(
        Group,
        { x: 278, y: 176, opacity: 0.55 + payP * 0.45 },
        h("line", { x1: 0, y1: -30, x2: 0, y2: 16, stroke: C.brassDeep, strokeWidth: 2.4 }),
        h("line", { x1: -36, y1: -22, x2: 36, y2: -22, stroke: C.brassDeep, strokeWidth: 2 }),
        h("path", { d: "M -36 -22 l -12 20 h 24 Z M 36 -22 l -12 20 h 24 Z", fill: C.brassPale, stroke: C.brassDeep, strokeWidth: 1 }),
        h("line", { x1: -12, y1: 16, x2: 12, y2: 16, stroke: C.brassDeep, strokeWidth: 3 })
      ),
      h(Txt, {
        x: 190,
        y: 222,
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
        p: enter
      },
      h("line", { x1: 612, y1: 30, x2: 612, y2: 364, stroke: C.hairline, strokeWidth: 1 }),
      ...[
        ["01", "Pakan terpilih", ["Daun samur dirontokkan dengan tongkat", "untuk pakan dua ekor unta betina."]],
        ["02", "Empat bulan", ["Kondisi fisik tunggangan dijaga rapi", "berbulan sebelum perjalanan jauh."]],
        ["03", "Kejelasan hak", ["Tawaran sahabat diterima dengan prinsip", "bayaran yang jelas, bukan klaim gratis."]]
      ].map(([no, title, lines], i) => {
        const y = 38 + i * 112;
        const ip = prog(local, beat(i === 0 ? "samur" : i === 1 ? "months" : "pay", 0.4 + i * 0.15, -8), 18);
        return h(
          Group,
          { key: `tl${i}`, y },
          h("rect", { x: 18, y: 2, width: 4, height: 82, fill: i === 2 ? C.brass : C.olive, opacity: 0.25 + ip * 0.75 }),
          h("circle", { cx: 44, cy: 32, r: 20, fill: ip > 0.3 ? (i === 2 ? C.brass : C.olive) : C.paperDeep, stroke: i === 2 ? C.brassDeep : C.oliveDeep, strokeWidth: 1.2 }),
          h(Txt, { x: 44, y: 38, size: 14, family: F.mono, weight: 600, anchor: "middle", fill: ip > 0.3 ? C.paperLight : C.inkSoft, children: no }),
          i < 2 ? h("line", { x1: 44, y1: 54, x2: 44, y2: 112, stroke: C.olive, strokeWidth: 1.5, strokeDasharray: "3 3" }) : null,
          h(Txt, { x: 82, y: 28, size: 20, family: F.serif, weight: 700, fill: C.ink, children: title }),
          h(Txt, { x: 82, y: 54, size: 13.5, weight: 500, fill: C.inkSoft, children: lines[0] }),
          h(Txt, { x: 82, y: 74, size: 13.5, weight: 500, fill: C.inkSoft, children: lines[1] })
        );
      }),
      ...[0, 1, 2].map((i) => rowVisual(i, i === 0 ? samurP : i === 1 ? monthsP : payP)),
      h("line", { x1: 24, y1: 382, x2: 952, y2: 382, stroke: C.hairline, strokeWidth: 0.9 }),
      h(Txt, {
        x: 26,
        y: 414,
        size: 14.5,
        family: F.serif,
        weight: 600,
        italic: true,
        fill: C.ink,
        children: "Hijrah berjalan aman bukan karena kebetulan, melainkan persiapan berbulan-bulan."
      }),
      h(Txt, {
        x: 26,
        y: 452,
        size: 12,
        family: F.mono,
        weight: 500,
        fill: C.inkFaint,
        children: "Kitab Manāqib al-Anshār · bab hijrah"
      }),
      h(SourceStamp, {
        x: 606,
        y: 420,
        w: 342,
        text: "SHAHIH · AL-BUKHARI 3905",
        sub: "diriwayatkan ‘Ā’isyah رضي الله عنها",
        tone: "olive",
        p: Math.max(0.001, bukhariP)
      })
    )
  );
}
