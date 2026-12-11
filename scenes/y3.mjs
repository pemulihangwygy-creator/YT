
export default function sceneY3(ctx) {
  const {
    h, C, F, local, audioDur, beat, prog, inv, lerp, clamp, rgba,
    Group, Txt, Plate, FieldTag, Callout, SourceStamp, MetricStrip, NightDial, CaveCutaway
  } = ctx;

  const enter = prog(local, 0, 16);
  const distP = prog(local, beat("dist", 0.14, -8), 20);
  const southP = prog(local, beat("south", 0.22, -6), 18);
  const tigaP = prog(local, beat("tiga", 0.3, -6), 20);
  const nearP = prog(local, beat("near", 0.42, -8), 20);
  const worryP = prog(local, beat("worry", 0.52, -6), 18);
  const feetP = prog(local, beat("feet", 0.64, -8), 16);
  const calmP = prog(local, beat("calm", 0.72, -4), 24);
  const thirdP = prog(local, beat("third", 0.88, -6), 18);
  const allahP = prog(local, beat("allah", 0.94, -6), 16);
  const nightProgress = inv(beat("tiga", 0.3), audioDur * 0.72, local);
  const activeNight = Math.min(3, 1 + Math.floor(nightProgress * 2.99));

  return h(
    Group,
    { opacity: enter },
    h(MetricStrip, {
      x: 52,
      y: 130,
      w: 976,
      tone: "verdigris",
      p: distP,
      items: [
        { value: "Jabal Tsur", label: "GUNUNG BERBATU · TERJAL", big: false },
        { value: "±6–7 km", label: "JARAK DARI MAKKAH", tone: "ink", active: distP > 0.2 },
        { value: "Selatan", label: "MELAWAN ARAH MADINAH", tone: "verdigris", active: southP > 0.2 },
        { value: "3 malam", label: "BERLINDUNG DI GUA", tone: "brass", active: tigaP > 0.2 }
      ]
    }),
    h(
      Plate,
      {
        x: 52,
        y: 226,
        w: 976,
        h: 736,
        title: "PENAMPANG LERENG JABAL TSUR",
        code: "FIG. 03-A",
        tone: calmP > 0.3 ? "verdigris" : "ink",
        p: enter,
        footer: "Skema penampang geologis naratif · posisi gua di lereng atas · tanpa penggambaran Nabi ﷺ"
      },
      h(CaveCutaway, {
        x: 18,
        y: 18,
        w: 940,
        h: 600,
        p: enter,
        nearP,
        sightP: feetP * (1 - calmP * 0.65),
        calmP
      }),
      southP > 0.05
        ? h(FieldTag, {
            x: 24,
            y: 626,
            label: "SELATAN MAKKAH",
            sub: "dekat kota, sulit didaki",
            tone: "verdigris",
            p: southP,
            width: 206
          })
        : null,
      nearP > 0.05 && calmP < 0.9
        ? h(Callout, {
            x: 736,
            y: 52,
            tx: 520,
            ty: 252,
            label: "PENGEJAR DEKAT",
            sub: "di sekitar mulut gua",
            tone: "terra",
            p: nearP * (1 - calmP * 0.6),
            width: 194
          })
        : null,
      feetP > 0.05 && calmP < 0.85
        ? h(Callout, {
            x: 724,
            y: 128,
            tx: 512,
            ty: 320,
            label: "GARIS PANDANG",
            sub: "terhalang bibir batu",
            tone: "terra",
            p: feetP * (1 - calmP * 0.7),
            width: 190
          })
        : null,
      h(FieldTag, {
        x: 520,
        y: 610,
        label: "ABU BAKAR",
        sub: worryP > 0.2 && calmP < 0.4 ? "cemas terlihat" : "ditenangkan wahyu",
        tone: calmP > 0.3 ? "verdigris" : "brass",
        p: worryP,
        width: 210
      })
    ),
    h(
      Plate,
      {
        x: 52,
        y: 986,
        w: 296,
        h: 448,
        title: "SIKLUS WAKTU",
        code: "FIG. 03-B",
        tone: "brass",
        p: enter
      },
      h(NightDial, {
        cx: 148,
        cy: 186,
        r: 88,
        p: enter,
        activeNight: tigaP > 0.1 ? activeNight : 1,
        phase: nightProgress
      }),
      ...[0, 1, 2].map((n) => {
        const on = tigaP > 0.1 && n < activeNight;
        return h(
          Group,
          { key: `nt${n}`, x: 24 + n * 84, y: 318 },
          h("rect", { x: 0, y: 0, width: 80, height: 30, rx: 2, fill: on ? C.nightInk : C.paperDeep, stroke: on ? C.brass : C.hairline, strokeWidth: 1 }),
          h(Txt, { x: 40, y: 20, size: 11, family: F.mono, weight: 600, anchor: "middle", fill: on ? C.brassPale : C.inkSoft, children: `MALAM ${n + 1}` })
        );
      }),
      h(Txt, {
        x: 148,
        y: 372,
        size: 14,
        family: F.serif,
        weight: 700,
        anchor: "middle",
        fill: C.ink,
        children: "menunggu pencarian mereda"
      }),
      h("rect", { x: 28, y: 392, width: 240, height: 6, fill: C.paperDeep }),
      h("rect", { x: 28, y: 392, width: 240 * nightProgress, height: 6, fill: C.brass })
    ),
    h(
      Plate,
      {
        x: 370,
        y: 986,
        w: 658,
        h: 448,
        title: "DARI CEMAS MENUJU TENANG",
        code: "FIG. 03-C",
        tone: calmP > 0.25 ? "verdigris" : "brass",
        p: enter
      },
      h("rect", { x: 16, y: 14, width: 626, height: 86, rx: 2, fill: rgba(C.brassPale, 0.28 + worryP * 0.35) }),
      h(Txt, { x: 24, y: 32, size: 12, weight: 800, spacing: 1.2, fill: C.brassDeep, children: "KEKHAWATIRAN ABU BAKAR" }),
      h(Txt, {
        x: 24,
        y: 62,
        size: 18,
        family: F.serif,
        weight: 500,
        italic: true,
        fill: C.ink,
        children: "“Seandainya salah seorang dari mereka menoleh"
      }),
      h(Txt, {
        x: 24,
        y: 86,
        size: 18,
        family: F.serif,
        weight: 500,
        italic: true,
        fill: C.ink,
        children: "ke bawah kakinya, ia akan melihat kita.”"
      }),
      h("line", { x1: 24, y1: 112, x2: 634, y2: 112, stroke: C.hairline, strokeWidth: 1 }),
      h("rect", { x: 16, y: 122, width: 626, height: 176, rx: 2, fill: rgba(C.verdigrisPale, 0.15 + calmP * 0.45) }),
      h(Txt, { x: 24, y: 144, size: 12, weight: 800, spacing: 1.2, fill: C.verdigrisDeep, children: "JAWABAN RASULULLAH ﷺ" }),
      h(Txt, {
        x: 634,
        y: 186,
        size: 31,
        family: F.arabic,
        weight: 700,
        anchor: "end",
        fill: thirdP > 0.2 ? C.verdigrisDeep : C.inkSoft,
        children: "مَا ظَنُّكَ بِاثْنَيْنِ اللَّهُ ثَالِثُهُمَا"
      }),
      h(Txt, {
        x: 24,
        y: 234,
        size: 22,
        family: F.serif,
        weight: 700,
        fill: C.ink,
        children: "“Bagaimana pendapatmu tentang dua orang"
      }),
      h(Txt, {
        x: 24,
        y: 268,
        size: 23,
        family: F.serif,
        weight: 700,
        fill: allahP > 0.2 ? C.verdigrisDeep : C.ink,
        children: "yang ketiganya adalah Allah?”"
      }),
      h("line", { x1: 24, y1: 284, x2: 444, y2: 284, stroke: C.hairline, strokeWidth: 1 }),
      h("line", {
        x1: 24,
        y1: 284,
        x2: 24 + 420 * Math.max(calmP * 0.35, allahP),
        y2: 284,
        stroke: C.verdigris,
        strokeWidth: 3
      }),
      h(Txt, {
        x: 24,
        y: 322,
        size: 13.5,
        weight: 600,
        fill: C.inkSoft,
        children: "Ikhtiar memilih tempat tersembunyi berjalan bersama keyakinan"
      }),
      h(Txt, {
        x: 24,
        y: 344,
        size: 13.5,
        weight: 600,
        fill: C.inkSoft,
        children: "penuh pada pertolongan dan ma‘iyyah (kebersamaan) Allah."
      }),
      h(SourceStamp, {
        x: 24,
        y: 368,
        w: 400,
        text: "MUTTAFAQ ‘ALAIH · BUKHARI 3653 · MUSLIM 2381",
        tone: "verdigris",
        rotate: 0,
        p: Math.max(0.35, thirdP)
      }),
      h(FieldTag, {
        x: 634,
        y: 370,
        align: "end",
        label: "لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا",
        sub: "QS. At-Taubah [9]: 40",
        tone: "verdigris",
        p: enter,
        width: 196
      })
    )
  );
}
