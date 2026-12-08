// scenes/y2.mjs — KONTEKS: "Sepulang dari Khaibar" — kafilah berjalan di malam hari
import React from "react";
import { AbsoluteFill } from "remotion";
import { PAL, FONT, sp, EI, EASE_OUT, Pill, Figure, GROUND } from "./kesianganKhaibar.mjs";

const h = React.createElement;

/* ------------------------------------------------------------------ */
/* Unta (camel) — siluet berjalan dengan kaki berayun                  */
/* ------------------------------------------------------------------ */
const Camel = ({ x, y, s = 1, phase = 0, flip = false }) => {
  const swingA = Math.sin(phase) * 26;
  const swingB = Math.sin(phase + Math.PI) * 26;
  const swingC = Math.sin(phase + Math.PI / 2) * 20;
  const swingD = Math.sin(phase + Math.PI * 1.5) * 20;
  const bob = Math.abs(Math.sin(phase)) * 5;
  const tailFlick = Math.sin(phase * 0.5) * 10;

  const leg = (hx, hy, angle, key) => {
    const rad = (angle * Math.PI) / 180;
    const fx = hx + Math.sin(rad) * 52;
    const fy = hy + Math.cos(rad) * 52;
    return h("path", {
      key,
      d: `M${hx},${hy} L${fx},${fy}`,
      stroke: "#f2ece1",
      strokeWidth: 13,
      strokeLinecap: "round",
      fill: "none",
    });
  };

  return h(
    "g",
    { transform: `translate(${x},${y - bob}) scale(${flip ? -s : s},${s})` },
    // bayangan
    h("ellipse", { cx: 0, cy: 4, rx: 74, ry: 10, fill: "rgba(0,0,0,.28)" }),
    // kaki belakang & depan (dua pasang, fase berbeda)
    leg(-34, -46, swingB, "lb"),
    leg(-20, -46, swingA, "la"),
    leg(30, -46, swingD, "rd"),
    leg(42, -46, swingC, "rc"),
    // ekor
    h("path", {
      d: `M-56,-72 Q-72,-64 ${-70 + tailFlick},-44`,
      stroke: "#f2ece1",
      strokeWidth: 8,
      strokeLinecap: "round",
      fill: "none",
    }),
    // badan
    h("ellipse", { cx: -4, cy: -74, rx: 56, ry: 27, fill: "#f2ece1" }),
    // punuk
    h("path", { d: "M-30,-92 Q-4,-124 22,-92 Z", fill: "#f2ece1" }),
    // selimut sadel (aksen emas)
    h("path", {
      d: "M-26,-96 L18,-96 L26,-74 L-34,-74 Z",
      fill: PAL.gold,
      opacity: 0.95,
    }),
    h("circle", { cx: -30, cy: -74, r: 6, fill: PAL.gold2 }),
    h("circle", { cx: 22, cy: -74, r: 6, fill: PAL.gold2 }),
    // leher
    h("path", {
      d: "M40,-84 Q64,-104 62,-134",
      stroke: "#f2ece1",
      strokeWidth: 17,
      strokeLinecap: "round",
      fill: "none",
    }),
    // kepala
    h("ellipse", { cx: 70, cy: -142, rx: 19, ry: 12, fill: "#f2ece1", transform: "rotate(-18 70 -142)" }),
    h("circle", { cx: 78, cy: -146, r: 3.4, fill: PAL.ink }),
    // telinga
    h("path", { d: "M62,-152 L56,-162", stroke: "#f2ece1", strokeWidth: 7, strokeLinecap: "round" }),
    // punuk kecil sekunder
    h("path", { d: "M-46,-92 Q-58,-106 -66,-92 Z", fill: "#f2ece1" }),
  );
};

/* ------------------------------------------------------------------ */
/* Debu langkah — lingkaran kecil yang memudar di belakang kaki         */
/* ------------------------------------------------------------------ */
const DustPuffs = ({ f, x, y, count = 4 }) =>
  h(
    "g",
    null,
    Array.from({ length: count }, (_, i) => {
      const local = (f * 0.9 + i * 17) % 68;
      const t = local / 68;
      const o = (1 - t) * 0.4;
      return h("circle", {
        key: i,
        cx: x - 60 - i * 34 - t * 40,
        cy: y - 6 - t * 26,
        r: 5 + t * 16,
        fill: "#cbb89a",
        opacity: o,
      });
    })
  );

/* ------------------------------------------------------------------ */
/* Bintang lokal tambahan (dekat bulan)                                 */
/* ------------------------------------------------------------------ */
const NEAR_STARS = Array.from({ length: 8 }, (_, i) => ({
  x: 700 + ((i * 97) % 320),
  y: 180 + ((i * 143) % 320),
  r: 2 + (i % 3),
  ph: i * 2.1,
}));

/* ------------------------------------------------------------------ */
/* Scene utama: kafilah menuju tempat istirahat                        */
/* ------------------------------------------------------------------ */
export const Y2 = ({ f, dur }) => {
  const pillIn = sp(f, 6);
  // perjalanan: masuk dari kiri, menuju kanan (sedikit di atas garis dune)
  const travel = EI(f, 0, dur, -300, 1360, EASE_OUT);
  const travelSoft = EI(f, 0, dur, -300, 1360); // linear untuk burung? dipakai untuk efek
  const phase = f * 0.16;

  // dua pejalan kaki di depan & belakang unta
  const walker1X = travel + 168;
  const walker2X = travel - 176;

  // burung kecil melintas (penanda malam berlalu)
  const birdX = EI(f, 20, dur, 1240, -80);
  const birdY = 420 + Math.sin(f * 0.07) * 26;

  // fade scene
  const inO = EI(f, 0, 14, 0, 1);
  const outO = EI(f, dur - 14, dur, 1, 0);

  return h(
    AbsoluteFill,
    { style: { overflow: "hidden", opacity: Math.min(inO, outO) } },

    // bintang lokal dekat bulan
    h(
      "svg",
      { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: { position: "absolute", inset: 0 } },
      NEAR_STARS.map((s, i) =>
        h("circle", {
          key: i,
          cx: s.x,
          cy: s.y,
          r: s.r,
          fill: "#fff",
          opacity: 0.35 + 0.55 * Math.abs(Math.sin(f * 0.06 + s.ph)),
        })
      ),
      // burung siluet
      h("path", {
        d: `M${birdX},${birdY} q14,-14 28,0 q14,-14 28,0`,
        stroke: "rgba(255,255,255,.6)",
        strokeWidth: 5,
        fill: "none",
        strokeLinecap: "round",
        opacity: EI(f, 20, 40, 0, 1) * EI(f, dur - 30, dur, 1, 0),
      })
    ),

    // PILL konteks
    h(Pill, { label: "SEPULANG DARI KHAIBAR", f, delay: 6, top: 330 }),

    // lintasan kafilah
    h(
      "svg",
      { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: { position: "absolute", inset: 0 } },

      // jejak langkah di pasir (titik-titik yang sudah dilalui)
      Array.from({ length: 12 }, (_, i) => {
        const px = travel - 220 - i * 74;
        if (px < -40 || px > 1120) return null;
        return h("ellipse", {
          key: `tr${i}`,
          cx: px,
          cy: GROUND + 16 + (i % 2) * 8,
          rx: 7,
          ry: 3.4,
          fill: "rgba(255,243,221,.28)",
          opacity: EI(f, 0, 30, 0, 1),
        });
      }),

      h(DustPuffs, { f, x: travel, y: GROUND + 10 }),

      // unta
      h(Camel, { x: travel, y: GROUND + 6, s: 1.35, phase }),

      // pejalan di depan unta
      h(Figure, { x: walker1X, y: GROUND + 8, s: 1.25, mode: "walk", phase: phase + 1.3, fill: "#f7f3ea" }),
      // pejalan di belakang (lebih kecil = jarak)
      h(Figure, { x: walker2X, y: GROUND + 10, s: 1.05, mode: "walk", phase: phase + 2.6, fill: "#e9e2d4" }),

      // bayangan panjang fajar tipis di bawah kafilah
      h("ellipse", {
        cx: travel,
        cy: GROUND + 24,
        rx: 320,
        ry: 14,
        fill: "rgba(4,16,25,.3)",
      })
    ),

    // kartu kecil: jarak tempuh malam (fakta)
    h(
      "div",
      {
        style: {
          position: "absolute",
          left: 74,
          top: 1320,
          padding: "16px 26px",
          borderRadius: 20,
          background: "rgba(4,16,25,.66)",
          border: "2px solid rgba(232,182,76,.45)",
          fontFamily: FONT.main,
          fontWeight: 700,
          fontSize: 27,
          color: PAL.cream,
          letterSpacing: 1,
          opacity: sp(f, 70),
          transform: `translateX(${EI(sp(f, 70), 0, 1, -40, 0)}px)`,
          boxShadow: "0 10px 30px rgba(0,0,0,.35)",
        },
      },
      "Perjalanan malam • berhenti istirahat"
    )
  );
};

export default Y2;
