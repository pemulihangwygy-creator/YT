// scenes/y8.mjs — WAWASAN: grafik garis waktu "waktu shalat -> terlewat -> segera qadha"
import React from "react";
import { AbsoluteFill } from "remotion";
import { PAL, FONT, sp, EI, EASE_OUT, Pill, GROUND } from "./kesianganKhaibar.mjs";

const h = React.createElement;

/* ------------------------------------------------------------------ */
/* Label berlabel di atas garis waktu                                   */
/* ------------------------------------------------------------------ */
const TimeLabel = ({ x, y, f, delay, text, sub, color, align = "center", width = 300 }) => {
  const inn = sp(f, delay, { damping: 14, stiffness: 150 });
  const o = EI(f, delay, delay + 8, 0, 1);
  const translateY = EI(inn, 0, 1, 34, 0);
  return h(
    "div",
    {
      style: {
        position: "absolute",
        left: x - width / 2,
        top: y + translateY,
        width,
        textAlign: align,
        opacity: o,
      },
    },
    h(
      "div",
      {
        style: {
          fontFamily: FONT.main,
          fontWeight: 800,
          fontSize: 33,
          letterSpacing: 2,
          color,
          textShadow: "0 3px 14px rgba(0,0,0,.6)",
          whiteSpace: "nowrap",
        },
      },
      text
    ),
    sub
      ? h(
          "div",
          {
            style: {
              marginTop: 8,
              fontFamily: FONT.main,
              fontWeight: 600,
              fontSize: 24,
              color: "rgba(255,243,221,.66)",
              whiteSpace: "nowrap",
            },
          },
          sub
        )
      : null
  );
};

/* ------------------------------------------------------------------ */
/* Badge X (jangan menunda) — bergetar menolak                          */
/* ------------------------------------------------------------------ */
const XBadge = ({ x, y, f, delay }) => {
  const pop = sp(f, delay, { damping: 10, stiffness: 210, mass: 0.7 });
  const shake = f > delay + 10 ? Math.sin((f - delay) * 0.9) * 7 * EI(f, delay + 10, delay + 60, 1, 0.35) : 0;
  if (pop <= 0.01) return null;
  return h(
    "g",
    { transform: `translate(${x},${y}) rotate(${shake}) scale(${EI(pop, 0, 1, 0, 1)})` },
    h("circle", { cx: 0, cy: 0, r: 40, fill: PAL.coral, stroke: "#5c1f14", strokeWidth: 6 }),
    h("path", {
      d: "M-15,-15 L15,15 M15,-15 L-15,15",
      stroke: "#fff", strokeWidth: 9, strokeLinecap: "round",
    })
  );
};

/* ------------------------------------------------------------------ */
/* Badge centang (segera qadha)                                        */
/* ------------------------------------------------------------------ */
const OkBadge = ({ x, y, f, delay }) => {
  const pop = sp(f, delay, { damping: 11, stiffness: 190, mass: 0.7 });
  if (pop <= 0.01) return null;
  const c = 2 * Math.PI * 33;
  const draw = EI(f, delay + 6, delay + 24, 1, 0);
  return h(
    "g",
    { transform: `translate(${x},${y}) scale(${EI(pop, 0, 1, 0, 1)})` },
    h("circle", { cx: 0, cy: 0, r: 42, fill: "#1f9d55", stroke: "#0c3b22", strokeWidth: 6 }),
    h("path", {
      d: "M-17,2 L-4,16 L19,-13",
      fill: "none", stroke: "#fff", strokeWidth: 9,
      strokeLinecap: "round", strokeLinejoin: "round",
      strokeDasharray: c, strokeDashoffset: c * draw,
    })
  );
};

/* ------------------------------------------------------------------ */
/* Scene utama                                                         */
/* ------------------------------------------------------------------ */
export const Y8 = ({ f, dur }) => {
  const inO = EI(f, 0, 14, 0, 1);
  const outO = EI(f, dur - 14, dur, 1, 0);

  const TRACK_X = 96;
  const TRACK_W = 888;
  const TRACK_Y = 880;
  const TRACK_H = 16;

  // tiga segmen garis waktu
  const segAW = TRACK_W * 0.3;                        // waktu shalat
  const segBW = TRACK_W * 0.32;                       // terlewat
  const segCW = TRACK_W * 0.38;                       // segera qadha
  const segBX = TRACK_X + segAW;
  const segCX = segBX + segBW;

  // animasi gambar segmen C
  const drawC = EI(f, Math.round(dur * 0.32), Math.round(dur * 0.58), 0, 1, EASE_OUT);
  const pulse = 0.55 + 0.45 * Math.sin(f * 0.16);

  // kartu bawah: kalimat wawasan
  const insightIn = sp(f, Math.round(dur * 0.62));

  return h(
    AbsoluteFill,
    { style: { overflow: "hidden", opacity: Math.min(inO, outO) } },

    h(Pill, { label: "WAWASAN", f, delay: 4, top: 330 }),

    // judul
    h(
      "div",
      {
        style: {
          position: "absolute",
          top: 452,
          left: 0,
          width: "100%",
          textAlign: "center",
          fontFamily: FONT.main,
          fontWeight: 800,
          fontSize: 54,
          color: PAL.cream,
          opacity: sp(f, 8),
          transform: `translateY(${EI(sp(f, 8), 0, 1, 28, 0)}px)`,
          textShadow: "0 6px 26px rgba(0,0,0,.55)",
        },
      },
      "Saat Shalat Terlewat"
    ),

    h(
      "svg",
      { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: { position: "absolute", inset: 0 } },

      // track dasar
      h("rect", {
        x: TRACK_X, y: TRACK_Y, width: TRACK_W, height: TRACK_H,
        rx: TRACK_H / 2, fill: "rgba(255,255,255,.13)",
      }),

      // segmen A — emas penuh
      h("rect", {
        x: TRACK_X, y: TRACK_Y, width: segAW * EI(f, 8, 30, 0, 1), height: TRACK_H,
        rx: TRACK_H / 2, fill: PAL.gold,
      }),

      // segmen B — putus-putus pudar (waktu terlewat)
      h("rect", {
        x: segBX, y: TRACK_Y + 3, width: segBW, height: TRACK_H - 6,
        rx: (TRACK_H - 6) / 2, fill: "none",
        stroke: "rgba(217,112,91,.85)", strokeWidth: TRACK_H - 6,
        strokeDasharray: "18 16",
        opacity: EI(f, Math.round(dur * 0.18), Math.round(dur * 0.3), 0, 1),
      }),

      // segmen C — emas menyala menggambar ke kanan
      h("rect", {
        x: segCX, y: TRACK_Y, width: segCW * drawC, height: TRACK_H,
        rx: TRACK_H / 2, fill: `linear-gradient(90deg, ${PAL.gold}, ${PAL.gold2})`,
      }),

      // titik awal (waktu shalat)
      h("circle", {
        cx: TRACK_X, cy: TRACK_Y + TRACK_H / 2, r: 20,
        fill: PAL.gold, stroke: "#061520", strokeWidth: 6,
        opacity: EI(f, 8, 24, 0, 1),
      }),
      // cincin denyut di titik awal
      h("circle", {
        cx: TRACK_X, cy: TRACK_Y + TRACK_H / 2, r: 20 + pulse * 16,
        fill: "none", stroke: PAL.gold, strokeWidth: 3, opacity: (1 - pulse) * 0.7,
      }),

      // titik peralihan B->C
      h("circle", {
        cx: segCX, cy: TRACK_Y + TRACK_H / 2, r: 15,
        fill: PAL.coral, stroke: "#061520", strokeWidth: 5,
        opacity: EI(f, Math.round(dur * 0.28), Math.round(dur * 0.36), 0, 1),
      }),

      // kepala panah emas di ujung C
      drawC > 0.92
        ? h("path", {
            d: `M${segCX + segCW - 4},${TRACK_Y + TRACK_H / 2} l34,8 l-34,8 Z`,
            fill: PAL.gold2,
            opacity: pulse,
          })
        : null,

      // badge X di atas segmen B
      h(XBadge, { x: segBX + segBW / 2, y: TRACK_Y - 96, f, delay: Math.round(dur * 0.34) }),
      // badge centang di ujung C
      h(OkBadge, { x: TRACK_X + TRACK_W - 26, y: TRACK_Y + 96, f, delay: Math.round(dur * 0.6) }),

      // garis penghubung badge ke track
      h("path", {
        d: `M${segBX + segBW / 2},${TRACK_Y - 54} L${segBX + segBW / 2},${TRACK_Y - 8}`,
        stroke: "rgba(217,112,91,.7)", strokeWidth: 4, strokeDasharray: "8 8",
        opacity: EI(f, Math.round(dur * 0.36), Math.round(dur * 0.44), 0, 1),
      }),
      h("path", {
        d: `M${TRACK_X + TRACK_W - 26},${TRACK_Y + 54} L${TRACK_X + TRACK_W - 26},${TRACK_Y + 22}`,
        stroke: "rgba(31,157,85,.7)", strokeWidth: 4,
        opacity: EI(f, Math.round(dur * 0.62), Math.round(dur * 0.7), 0, 1),
      })
    ),

    // label di atas/bawah track
    h(TimeLabel, {
      x: TRACK_X + segAW / 2, y: TRACK_Y + 54, f, delay: 16,
      text: "WAKTU SHALAT", sub: "jangan ditunda", color: PAL.gold2, width: 320,
    }),
    h(TimeLabel, {
      x: segBX + segBW / 2, y: TRACK_Y + 176, f, delay: Math.round(dur * 0.36),
      text: "TERLEWAT", sub: "lupa / tertidur", color: "#ff9d86", width: 300,
    }),
    h(TimeLabel, {
      x: segCX + segCW / 2 - 30, y: TRACK_Y - 176, f, delay: Math.round(dur * 0.62),
      text: "SEGERA QADHA", sub: "begitu teringat", color: PAL.gold2, width: 380,
    }),

    // kartu wawasan bawah
    h(
      "div",
      {
        style: {
          position: "absolute",
          left: 90,
          top: 1150,
          width: 900,
          padding: "30px 36px",
          boxSizing: "border-box",
          borderRadius: 28,
          background: "linear-gradient(160deg, rgba(14,44,60,.95), rgba(6,25,38,.95))",
          border: "2.5px solid rgba(232,182,76,.55)",
          boxShadow: "0 22px 54px rgba(0,0,0,.45)",
          opacity: EI(insightIn, 0, 1, 0, 1),
          transform: `translateY(${EI(insightIn, 0, 1, 60, 0)}px) scale(${EI(insightIn, 0, 1, 0.94, 1)})`,
          textAlign: "center",
        },
      },
      h(
        "div",
        {
          style: {
            fontFamily: FONT.main,
            fontWeight: 800,
            fontSize: 37,
            color: PAL.cream,
            lineHeight: 1.4,
          },
        },
        "Menunda shalat ",
        h("span", { style: { color: "#ff9d86" } }, "= pintu lalai"),
        h("br"),
        h("span", { style: { color: PAL.gold2 } }, "Segera qadha "),
        "= taat & tenang"
      )
    )
  );
};

export default Y8;
