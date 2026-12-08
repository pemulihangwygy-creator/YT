// scenes/y3.mjs — KEJADIAN: berkemah, tertidur lelap, Subuh belum dikerjakan
import React from "react";
import { AbsoluteFill } from "remotion";
import { PAL, FONT, sp, EI, EASE_OUT, Pill, Figure, GROUND } from "./kesianganKhaibar.mjs";

const h = React.createElement;

/* ------------------------------------------------------------------ */
/* Tenda berkemah                                                      */
/* ------------------------------------------------------------------ */
const Tent = ({ x, y, s = 1, f }) => {
  const flap = Math.sin(f * 0.11) * 6;
  const flagWave = Math.sin(f * 0.18) * 9;
  return h(
    "g",
    { transform: `translate(${x},${y}) scale(${s})` },
    h("ellipse", { cx: 0, cy: 4, rx: 130, ry: 12, fill: "rgba(0,0,0,.3)" }),
    // badan tenda
    h("path", {
      d: "M-120,0 L0,-168 L120,0 Z",
      fill: "#20364a",
      stroke: "rgba(255,243,221,.75)",
      strokeWidth: 6,
      strokeLinejoin: "round",
    }),
    // garis kain
    h("path", {
      d: "M-72,0 L0,-168 M72,0 L0,-168",
      stroke: "rgba(255,243,221,.3)",
      strokeWidth: 4,
      fill: "none",
    }),
    // pintu (belah ketupat gelap) dengan sedikit bukaan bergerak
    h("path", {
      d: `M${-30 + flap * 0.4},0 L0,-74 L${30 + flap * 0.4},0 Z`,
      fill: "#0a1a26",
      stroke: "rgba(255,243,221,.55)",
      strokeWidth: 4,
    }),
    // tiang bendera
    h("path", {
      d: "M0,-168 L0,-218",
      stroke: "#f2ece1",
      strokeWidth: 6,
      strokeLinecap: "round",
    }),
    // bendera kecil bergoyang
    h("path", {
      d: `M0,-218 q28,${8 + flagWave} 56,${2 + flagWave * 0.4} q-28,${10 - flagWave * 0.5} -56,${4 - flagWave * 0.3} Z`,
      fill: PAL.gold,
      stroke: PAL.ink,
      strokeWidth: 3,
    }),
    // tali pasak
    h("path", {
      d: "M-120,0 L-166,20 M120,0 L166,20",
      stroke: "rgba(255,243,221,.5)",
      strokeWidth: 4,
      fill: "none",
    }),
    h("circle", { cx: -166, cy: 20, r: 6, fill: "#f2ece1" }),
    h("circle", { cx: 166, cy: 20, r: 6, fill: "#f2ece1" })
  );
};

/* ------------------------------------------------------------------ */
/* Perkemahan api unggun — nyala berdenyut + bara naik                 */
/* ------------------------------------------------------------------ */
const Campfire = ({ x, y, f }) => {
  const flick = 1 + Math.sin(f * 0.7) * 0.09 + Math.sin(f * 1.7) * 0.05;
  const flick2 = 1 + Math.sin(f * 0.9 + 2) * 0.12;
  const glow = 0.5 + 0.5 * Math.sin(f * 0.4);

  const embers = Array.from({ length: 7 }, (_, i) => {
    const local = (f * 1.4 + i * 23) % 110;
    const t = local / 110;
    return h("circle", {
      key: i,
      cx: x + Math.sin(f * 0.09 + i * 2) * (10 + i * 3) + (i % 2 ? 8 : -8),
      cy: y - 30 - t * 170,
      r: (3.6 - t * 2.4) * (i % 3 === 0 ? 1.5 : 1),
      fill: i % 2 ? PAL.gold2 : PAL.amber,
      opacity: (1 - t) * 0.85,
    });
  });

  return h(
    React.Fragment,
    null,
    // cahaya di tanah
    h("ellipse", { cx: x, cy: y + 4, rx: 130, ry: 24, fill: "rgba(246,169,74,.35)" }),
    h("ellipse", { cx: x, cy: y + 4, rx: 74, ry: 14, fill: "rgba(255,217,138,.5)" }),
    // kayu bakar
    h("path", {
      d: `M${x - 52},${y + 2} L${x + 46},${y - 14}`,
      stroke: "#4a3626", strokeWidth: 17, strokeLinecap: "round",
    }),
    h("path", {
      d: `M${x - 46},${y - 14} L${x + 50},${y + 4}`,
      stroke: "#5d4230", strokeWidth: 15, strokeLinecap: "round",
    }),
    // lidah api
    h("path", {
      d: `M${x - 30},${y - 6}
          Q${x - 34},${y - 56 * flick} ${x - 8},${y - 84 * flick}
          Q${x + 2},${y - 108 * flick2} ${x + 12},${y - 78 * flick}
          Q${x + 36},${y - 48 * flick2} ${x + 28},${y - 6} Z`,
      fill: "url(#y3Flame)",
    }),
    h("path", {
      d: `M${x - 12},${y - 6}
          Q${x - 14},${y - 34 * flick} ${x + 2},${y - 52 * flick}
          Q${x + 18},${y - 30 * flick2} ${x + 12},${y - 6} Z`,
      fill: "#fff3dd",
      opacity: 0.9,
    }),
    embers
  );
};

/* ------------------------------------------------------------------ */
/* Huruf Z melayang (tidur lelap)                                      */
/* ------------------------------------------------------------------ */
const ZCluster = ({ x, y, f, scale = 1, count = 3, offset = 0 }) =>
  h(
    "g",
    { transform: `scale(${scale})` },
    Array.from({ length: count }, (_, i) => {
      const local = (f * 0.8 + i * 34 + offset) % 102;
      const t = local / 102;
      const size = 30 + i * 15;
      return h(
        "text",
        {
          key: i,
          x: x + i * 34 + Math.sin(f * 0.05 + i) * 8,
          y: y - t * 150,
          fontSize: size,
          fontWeight: 800,
          fill: "#cfe3ff",
          opacity: (1 - t) * 0.95,
          fontFamily: FONT.main,
          transform: `rotate(${-8 + Math.sin(f * 0.04 + i) * 6} ${x + i * 34} ${y - t * 150})`,
        },
        "Z"
      );
    })
  );

/* ------------------------------------------------------------------ */
/* Badan tertidur — dada naik-turun (bernafas)                         */
/* ------------------------------------------------------------------ */
const SleepingFigure = ({ x, y, s = 1, phase = 0, fill = "#f7f3ea" }) => {
  const breath = 1 + Math.sin(phase) * 0.045;
  return h(
    "g",
    { transform: `translate(${x},${y}) scale(${s})` },
    h("ellipse", { cx: 0, cy: 4, rx: 76, ry: 9, fill: "rgba(0,0,0,.3)" }),
    // badan memanjang (membonjol saat bernafas)
    h("path", {
      d: `M-40,-10 Q-6,-30 ${28 * breath},-14 Q46,-8 52,0 L-44,0 Q-52,-4 -40,-10 Z`,
      fill,
    }),
    // kepala
    h("circle", { cx: -56, cy: -16, r: 16, fill }),
    // lengan menyilap di sisi
    h("path", {
      d: "M-16,-16 Q6,-4 30,-8",
      stroke: fill, strokeWidth: 10, strokeLinecap: "round", fill: "none",
    }),
    // selimut / kain
    h("path", {
      d: `M4,-14 Q30,-22 54,-6 L54,2 L2,2 Z`,
      fill: PAL.gold,
      opacity: 0.85,
    }),
    // mata terpejam (garis kecil)
    h("path", {
      d: "M-64,-18 q6,3 12,0",
      stroke: PAL.ink, strokeWidth: 3, fill: "none", strokeLinecap: "round",
    })
  );
};

/* ------------------------------------------------------------------ */
/* Stamp darurat                                                       */
/* ------------------------------------------------------------------ */
const EmergencyStamp = ({ f, delay }) => {
  const inn = sp(f, delay, { damping: 12, stiffness: 180, mass: 0.7 });
  const sc = EI(inn, 0, 1, 2.4, 1);
  const rot = EI(inn, 0, 1, -7, -2.5);
  const shake = f > delay + 6 && f < delay + 34
    ? Math.sin((f - delay) * 1.4) * 5 * EI(f, delay + 6, delay + 34, 1, 0)
    : 0;
  return h(
    "div",
    {
      style: {
        position: "absolute",
        top: 430,
        left: 0,
        width: "100%",
        display: "flex",
        justifyContent: "center",
        opacity: EI(f, delay, delay + 6, 0, 1),
        transform: `scale(${sc}) rotate(${rot + shake}deg)`,
      },
    },
    h(
      "div",
      {
        style: {
          fontFamily: FONT.main,
          fontWeight: 800,
          fontSize: 74,
          letterSpacing: 2,
          color: "#ff7a5c",
          WebkitTextStroke: "5px #061520",
          paintOrder: "stroke fill",
          textShadow: "0 8px 0 rgba(4,16,25,.6), 0 20px 44px rgba(0,0,0,.55)",
          padding: "10px 30px",
          textAlign: "center",
          lineHeight: 1.15,
        },
      },
      h("div", null, "SUBUH BELUM"),
      h("div", null, "DIKERJAKAN!")
    )
  );
};

/* ------------------------------------------------------------------ */
/* Scene utama                                                         */
/* ------------------------------------------------------------------ */
export const Y3 = ({ f, dur }) => {
  const inO = EI(f, 0, 14, 0, 1);
  const outO = EI(f, dur - 14, dur, 1, 0);
  // matahari lokal: semakin tinggi selama segmen (ditekan global juga)
  const localRise = EI(f, 0, dur, 0, 1);

  return h(
    AbsoluteFill,
    { style: { overflow: "hidden", opacity: Math.min(inO, outO) } },

    // label waktu
    h(Pill, { label: "SAAT PERJALANAN MALAM", f, delay: 4, top: 330, size: "sm" }),

    // stamp
    h(EmergencyStamp, { f, delay: Math.round(dur * 0.34) }),

    h(
      "svg",
      { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: { position: "absolute", inset: 0 } },

      // gradient api dibutuhkan di sini
      h(
        "defs",
        null,
        h(
          "radialGradient",
          { id: "y3Flame", cx: "50%", cy: "80%", r: "70%" },
          h("stop", { offset: "0%", stopColor: "#fff3dd" }),
          h("stop", { offset: "45%", stopColor: "#ffd98a" }),
          h("stop", { offset: "100%", stopColor: "#f6862f" })
        )
      ),

      // tenda di kiri
      h(Tent, { x: 260, y: GROUND + 8, s: 1.12, f }),

      // api unggun
      h(Campfire, { x: 700, y: GROUND + 6, f }),

      // dua sosok tertidur
      h(SleepingFigure, { x: 470, y: GROUND + 12, s: 1.06, phase: f * 0.09 }),
      h(SleepingFigure, { x: 880, y: GROUND + 14, s: 0.92, phase: f * 0.09 + 2.4, fill: "#e9e2d4" }),

      // ZZZ
      h(ZCluster, { x: 430, y: GROUND - 60, f, scale: 1, count: 3, offset: 0 }),
      h(ZCluster, { x: 856, y: GROUND - 48, f, scale: 0.8, count: 2, offset: 40 }),

      // sinar panas matahari mulai menyentuh tanah (gelombang panas)
      Array.from({ length: 3 }, (_, i) => {
        const t = (f * 0.02 + i * 0.33) % 1;
        return h("path", {
          key: `hz${i}`,
          d: `M${150 + i * 360},${1120 - t * 90} q18,-12 36,0`,
          stroke: "rgba(255,217,138,.4)",
          strokeWidth: 4,
          fill: "none",
          opacity: localRise * (1 - t),
          strokeLinecap: "round",
        });
      })
    ),

    // kartu waktu: pukul berapa kira-kira
    h(
      "div",
      {
        style: {
          position: "absolute",
          right: 74,
          top: 1320,
          padding: "16px 26px",
          borderRadius: 20,
          background: "rgba(4,16,25,.66)",
          border: "2px solid rgba(232,182,76,.45)",
          fontFamily: FONT.main,
          fontWeight: 700,
          fontSize: 27,
          color: PAL.cream,
          opacity: sp(f, Math.round(dur * 0.5)),
          transform: `translateX(${EI(sp(f, Math.round(dur * 0.5)), 0, 1, 40, 0)}px)`,
          boxShadow: "0 10px 30px rgba(0,0,0,.35)",
        },
      },
      "Sinar matahari sudah tinggi"
    )
  );
};

export default Y3;
