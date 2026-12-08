// scenes/y7.mjs — HADIS: kartu kutipan mewah + salawat Arab + baris aktif sinkron VO
import React from "react";
import { AbsoluteFill } from "remotion";
import { PAL, FONT, sp, EI, EASE_OUT, GROUND } from "./kesianganKhaibar.mjs";

const h = React.createElement;

/* ------------------------------------------------------------------ */
/* Ornamen sudut kartu (belah ketupat emas)                            */
/* ------------------------------------------------------------------ */
const CornerDiamond = ({ x, y, size = 22, rot = 0 }) =>
  h(
    "g",
    { transform: `translate(${x},${y}) rotate(${rot})` },
    h("rect", {
      x: -size / 2, y: -size / 2, width: size, height: size,
      fill: PAL.gold, stroke: "#8a6a1e", strokeWidth: 2, rx: 3,
      transform: "rotate(45)",
    }),
    h("circle", { cx: 0, cy: 0, r: size * 0.18, fill: "#061520" })
  );

/* ------------------------------------------------------------------ */
/* Tanda kutip besar (dua strip miring ala desain editorial)           */
/* ------------------------------------------------------------------ */
const QuoteMark = ({ x, y, s = 1 }) =>
  h(
    "g",
    { transform: `translate(${x},${y}) scale(${s})` },
    h("path", { d: "M0,0 L26,0 L14,44 L-12,44 Z", fill: PAL.gold }),
    h("path", { d: "M36,0 L62,0 L50,44 L24,44 Z", fill: PAL.gold }),
    h("path", { d: "M0,54 L26,54 L14,98 L-12,98 Z", fill: PAL.gold2, opacity: 0.85 }),
    h("path", { d: "M36,54 L62,54 L50,98 L24,98 Z", fill: PAL.gold2, opacity: 0.85 })
  );

/* ------------------------------------------------------------------ */
/* Partikel emas di sekitar kartu                                      */
/* ------------------------------------------------------------------ */
const GoldDust = ({ f }) =>
  h(
    "svg",
    { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: { position: "absolute", inset: 0 } },
    Array.from({ length: 18 }, (_, i) => {
      const bx = 90 + ((i * 173) % 900);
      const by = 460 + ((i * 251) % 980);
      const y = by - ((f * (0.3 + (i % 4) * 0.14)) % 40);
      const o = 0.14 + 0.3 * Math.abs(Math.sin(f * 0.05 + i * 1.3));
      return h("circle", {
        key: i,
        cx: bx + Math.sin(f * 0.03 + i) * 14,
        cy: y,
        r: 1.8 + (i % 3),
        fill: PAL.gold2,
        opacity: o,
      });
    })
  );

/* ------------------------------------------------------------------ */
/* Scene utama — baris aktif dikirim dari timeline (props.activeLine)  */
/* ------------------------------------------------------------------ */
export const Y7 = ({ f, dur, activeLine = 0 }) => {
  const inO = EI(f, 0, 16, 0, 1);
  const outO = EI(f, dur - 14, dur, 1, 0);

  // salawat
  const salawatIn = sp(f, 6);
  // header
  const headerIn = sp(f, 2);
  // kartu masuk
  const cardIn = sp(f, 10, { damping: 16, stiffness: 120, mass: 0.9 });
  // arabic line
  const arabicIn = sp(f, 30);
  // citation chip — muncul saat baris sitasi aktif (activeLine >= 5)
  const citeOn = activeLine >= 5;
  const headerActive = activeLine <= 1;
  // denyut glow kartu
  const glow = 0.4 + 0.6 * Math.abs(Math.sin(f * 0.07));

  // baris kutipan (indeks 1..3 pada timeline; 0 = header, 4 = sitasi)
  const quoteLines = [
    "Barangsiapa yang lupa atau tertidur",
    "dari shalat, hendaklah ia shalat",
    "ketika ia ingat. Tidak ada tebusan",
    "baginya kecuali demikian itu.",
  ];
  // mapping activeLine: 0-1 = header, 2..5 = empat baris kutipan
  const qActive = activeLine - 2;

  const veil = EI(f, 0, 18, 0, 0.5);

  return h(
    AbsoluteFill,
    { style: { overflow: "hidden", opacity: Math.min(inO, outO) } },

    // voile gelap agar fokus ke kartu
    h("div", {
      style: {
        position: "absolute", inset: 0,
        background: `linear-gradient(180deg, rgba(4,16,25,${veil}) 0%, rgba(4,16,25,${veil * 1.25}) 100%)`,
      },
    }),

    h(GoldDust, { f }),

    // SALAWAT (Arab)
    h(
      "div",
      {
        style: {
          position: "absolute",
          top: 258,
          left: 0,
          width: "100%",
          textAlign: "center",
          fontFamily: FONT.arabic,
          fontSize: 74,
          color: PAL.gold2,
          opacity: EI(salawatIn, 0, 1, 0, 1),
          transform: `scale(${EI(salawatIn, 0, 1, 0.85, 1)})`,
          textShadow: `0 0 ${26 * glow}px rgba(232,182,76,.65), 0 4px 18px rgba(0,0,0,.6)`,
          direction: "rtl",
        },
      },
      "صلى الله عليه وسلم"
    ),

    // HEADER: Rasulullah shallallahu 'alaihi wasallam bersabda:
    h(
      "div",
      {
        style: {
          position: "absolute",
          top: 392,
          left: 0,
          width: "100%",
          textAlign: "center",
          fontFamily: FONT.main,
          fontWeight: 800,
          fontSize: 45,
          color: headerActive ? PAL.cream : "rgba(255,243,221,.5)",
          opacity: EI(headerIn, 0, 1, 0, 1),
          transform: `translateY(${EI(headerIn, 0, 1, -24, 0)}px)`,
          textShadow: "0 4px 20px rgba(0,0,0,.6)",
          transition: "color .3s",
        },
      },
      "Rasulullah shallallahu",
      h("br"),
      "'alaihi wasallam bersabda:"
    ),

    // KARTU KUTIPAN
    h(
      "div",
      {
        style: {
          position: "absolute",
          left: 70,
          top: 560,
          width: 940,
          height: 700,
          opacity: EI(cardIn, 0, 1, 0, 1),
          transform: `scale(${EI(cardIn, 0, 1, 0.9, 1)}) translateY(${EI(cardIn, 0, 1, 50, 0)}px)`,
          transformOrigin: "50% 40%",
        },
      },
      // border luar
      h("div", {
        style: {
          position: "absolute", inset: 0,
          borderRadius: 36,
          border: `3px solid rgba(232,182,76,${0.55 + glow * 0.35})`,
          boxShadow: `0 0 ${40 * glow}px rgba(232,182,76,.28), 0 30px 70px rgba(0,0,0,.5)`,
          background: "linear-gradient(165deg, rgba(9,32,46,.97), rgba(5,20,32,.97))",
        },
      }),
      // border dalam
      h("div", {
        style: {
          position: "absolute", inset: 12,
          borderRadius: 27,
          border: "1.5px solid rgba(232,182,76,.4)",
          pointerEvents: "none",
        },
      }),
      // ornamen sudut
      h(
        "svg",
        { width: 940, height: 700, viewBox: "0 0 940 700", style: { position: "absolute", inset: 0 } },
        h(CornerDiamond, { x: 40, y: 40 }),
        h(CornerDiamond, { x: 900, y: 40 }),
        h(CornerDiamond, { x: 40, y: 660 }),
        h(CornerDiamond, { x: 900, y: 660 }),
        h(QuoteMark, { x: 54, y: 54, s: 0.72 })
      ),

      // teks Arab hadis (hiasan di dalam kartu)
      h(
        "div",
        {
          style: {
            position: "absolute",
            top: 176,
            left: 0,
            width: "100%",
            textAlign: "center",
            fontFamily: FONT.arabic,
            fontSize: 46,
            color: PAL.gold2,
            opacity: EI(arabicIn, 0, 1, 0, 0.95),
            transform: `translateY(${EI(arabicIn, 0, 1, 18, 0)}px)`,
            direction: "rtl",
            textShadow: "0 2px 12px rgba(0,0,0,.5)",
          },
        },
        "مَنْ نَسِىَ صَلَاةً فَلْيُصَلِّ إِذَا ذَكَرَهَا"
      ),

      // pemisah
      h("div", {
        style: {
          position: "absolute",
          top: 258,
          left: 470 - 110,
          width: 220,
          height: 3,
          background: `linear-gradient(90deg, transparent, ${PAL.gold}, transparent)`,
          opacity: EI(arabicIn, 0, 1, 0, 1),
        },
      }),

      // baris terjemahan (sorot aktif)
      h(
        "div",
        {
          style: {
            position: "absolute",
            top: 300,
            left: 56,
            width: 828,
            display: "flex",
            flexDirection: "column",
            gap: 22,
          },
        },
        quoteLines.map((line, i) => {
          const isActive = qActive === i;
          const isPast = qActive > i;
          const isFuture = qActive < i;
          const lineIn = sp(f, 40 + i * 10);
          const o = isActive ? 1 : isPast ? 0.88 : isFuture ? 0.34 : 0.34;
          return h(
            "div",
            {
              key: i,
              style: {
                fontFamily: FONT.main,
                fontWeight: isActive ? 800 : 700,
                fontSize: isActive ? 50 : 47,
                lineHeight: 1.32,
                textAlign: "center",
                color: isActive ? "#ffffff" : isPast ? PAL.cream : "rgba(255,243,221,.66)",
                opacity: Math.min(o, EI(lineIn, 0, 1, 0, 1)),
                transform: `scale(${isActive ? 1.035 : 1}) translateY(${isActive ? -2 : 0}px)`,
                textShadow: isActive
                  ? "0 0 26px rgba(245,215,138,.55), 0 3px 12px rgba(0,0,0,.6)"
                  : "0 2px 10px rgba(0,0,0,.45)",
                transition: "all .25s ease-out",
              },
            },
            line
          );
        })
      ),

      // CHIP sitasi
      h(
        "div",
        {
          style: {
            position: "absolute",
            bottom: 44,
            left: 0,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            opacity: citeOn ? 1 : 0,
            transform: `scale(${citeOn ? 1 : 0.8})`,
            transition: "opacity .35s ease-out, transform .35s ease-out",
          },
        },
        h(
          "div",
          {
            style: {
              fontFamily: FONT.main,
              fontWeight: 800,
              fontSize: 30,
              letterSpacing: 4,
              color: "#06202b",
              background: `linear-gradient(135deg, ${PAL.gold2}, ${PAL.gold})`,
              borderRadius: 999,
              padding: "14px 38px",
              boxShadow: "0 12px 30px rgba(232,182,76,.35)",
            },
          },
          "HR. BUKHARI & MUSLIM"
        )
      )
    ),

    // anotasi kecil di bawah kartu
    h(
      "div",
      {
        style: {
          position: "absolute",
          top: 1316,
          left: 0,
          width: "100%",
          textAlign: "center",
          fontFamily: FONT.main,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: 2,
          color: "rgba(255,243,221,.8)",
          opacity: EI(f, dur * 0.84, dur * 0.92, 0, 1),
          textShadow: "0 3px 14px rgba(0,0,0,.6)",
        },
      },
      "Kisah Imran bin Hushain radhiyallahu 'anhu"
    )
  );
};

export default Y7;
