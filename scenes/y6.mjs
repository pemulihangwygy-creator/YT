// scenes/y6.mjs — PELAJARAN: 3 kartu kaca (jaga waktu / segera ganti / jangan menunda)
import React from "react";
import { AbsoluteFill } from "remotion";
import { PAL, FONT, sp, EI, EASE_OUT, Pill, GROUND } from "./kesianganKhaibar.mjs";

const h = React.createElement;

/* ------------------------------------------------------------------ */
/* Ikon: jam dinding (jarum detik berputar)                            */
/* ------------------------------------------------------------------ */
const ClockIcon = ({ size = 150, f }) => {
  const sec = (f * 14) % 360;
  const min = 42 + f * 0.3;
  return h(
    "svg",
    { width: size, height: size, viewBox: "0 0 100 100" },
    h("circle", { cx: 50, cy: 50, r: 40, fill: "rgba(232,182,76,.12)", stroke: PAL.gold, strokeWidth: 6 }),
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 * Math.PI) / 180;
      return h("line", {
        key: i,
        x1: 50 + Math.cos(a) * 31, y1: 50 + Math.sin(a) * 31,
        x2: 50 + Math.cos(a) * 36, y2: 50 + Math.sin(a) * 36,
        stroke: "rgba(255,243,221,.75)", strokeWidth: i % 3 === 0 ? 5 : 2.5,
        strokeLinecap: "round",
      });
    }),
    h("line", {
      x1: 50, y1: 50,
      x2: 50 + Math.cos(((min - 90) * Math.PI) / 180) * 22,
      y2: 50 + Math.sin(((min - 90) * Math.PI) / 180) * 22,
      stroke: PAL.cream, strokeWidth: 6, strokeLinecap: "round",
    }),
    h("line", {
      x1: 50, y1: 50,
      x2: 50 + Math.cos(((sec - 90) * Math.PI) / 180) * 30,
      y2: 50 + Math.sin(((sec - 90) * Math.PI) / 180) * 30,
      stroke: PAL.coral, strokeWidth: 3.4, strokeLinecap: "round",
    }),
    h("circle", { cx: 50, cy: 50, r: 5, fill: PAL.coral })
  );
};

/* ------------------------------------------------------------------ */
/* Ikon: panah lingkar (qadha segera) — berputar terus                 */
/* ------------------------------------------------------------------ */
const RefreshIcon = ({ size = 150, f }) => {
  const rot = f * 3.2;
  return h(
    "svg",
    { width: size, height: size, viewBox: "0 0 100 100" },
    h(
      "g",
      { transform: `rotate(${rot} 50 50)` },
      h("path", {
        d: "M50,14 A36,36 0 1 1 16,44",
        fill: "none", stroke: PAL.gold, strokeWidth: 9, strokeLinecap: "round",
      }),
      h("path", { d: "M50,2 L50,26 L28,14 Z", fill: PAL.gold2 })
    ),
    h("path", {
      d: "M38,50 L47,60 L64,40",
      fill: "none", stroke: PAL.cream, strokeWidth: 7, strokeLinecap: "round", strokeLinejoin: "round",
    })
  );
};

/* ------------------------------------------------------------------ */
/* Ikon: jam pasir (pasir mengalir)                                    */
/* ------------------------------------------------------------------ */
const HourglassIcon = ({ size = 150, f }) => {
  const loop = (f % 120) / 120;
  const topLevel = 26 - loop * 22;   // menyusut
  const botLevel = 6 + loop * 20;    // membesar
  const grainY = 44 + ((f * 3.4) % 18);
  return h(
    "svg",
    { width: size, height: size, viewBox: "0 0 100 100" },
    h("rect", { x: 24, y: 8, width: 52, height: 8, rx: 4, fill: PAL.gold }),
    h("rect", { x: 24, y: 84, width: 52, height: 8, rx: 4, fill: PAL.gold }),
    h("path", {
      d: "M30,16 L70,16 L54,50 L70,84 L30,84 L46,50 Z",
      fill: "rgba(232,182,76,.1)", stroke: PAL.gold, strokeWidth: 5, strokeLinejoin: "round",
    }),
    // pasir atas
    h("path", {
      d: `M${36},${18} L${64},${18} L${54},${18 + topLevel} L${46},${18 + topLevel} Z`,
      fill: PAL.gold2,
    }),
    // pasir bawah
    h("path", {
      d: `M46,${82 - botLevel} L54,${82 - botLevel} L66,82 L34,82 Z`,
      fill: PAL.gold2,
    }),
    // butiran jatuh
    h("circle", { cx: 50, cy: grainY, r: 3, fill: PAL.gold2, opacity: 0.95 })
  );
};

/* ------------------------------------------------------------------ */
/* Badge centang (path tergambar)                                      */
/* ------------------------------------------------------------------ */
const CheckBadge = ({ f, delay, x, y, r = 30 }) => {
  const pop = sp(f, delay, { damping: 11, stiffness: 200, mass: 0.7 });
  const draw = EI(f, delay + 6, delay + 22, 1, 0); // strokeDashoffset 1 -> 0
  if (pop <= 0.01) return null;
  const c = 2 * Math.PI * (r - 7);
  return h(
    "g",
    { transform: `translate(${x},${y}) scale(${EI(pop, 0, 1, 0, 1)})` },
    h("circle", { cx: 0, cy: 0, r, fill: "#1f9d55", stroke: "#0c3b22", strokeWidth: 5 }),
    h("path", {
      d: `M${-r * 0.42},${2} L${-r * 0.08},${r * 0.34} L${r * 0.46},${-r * 0.32}`,
      fill: "none", stroke: "#ffffff", strokeWidth: 8,
      strokeLinecap: "round", strokeLinejoin: "round",
      strokeDasharray: c,
      strokeDashoffset: c * draw,
    })
  );
};

/* ------------------------------------------------------------------ */
/* Kartu pelajaran                                                      */
/* ------------------------------------------------------------------ */
const LessonCard = ({ x, y, w, h: hh, f, delay, title, sub, icon, children }) => {
  const pop = sp(f, delay, { damping: 15, stiffness: 130, mass: 0.9 });
  const ty = EI(pop, 0, 1, 120, 0);
  const op = EI(f, delay, delay + 10, 0, 1);
  const lift = Math.sin((f - delay) * 0.06) * 4;

  return h(
    "div",
    {
      style: {
        position: "absolute",
        left: x,
        top: y + ty + (pop > 0.9 ? lift : 0),
        width: w,
        height: hh,
        opacity: op,
        transform: `scale(${EI(pop, 0, 1, 0.82, 1)}) rotate(${EI(pop, 0, 1, 6, 0)}deg)`,
        borderRadius: 30,
        background: "linear-gradient(160deg, rgba(14,44,60,.94), rgba(6,25,38,.94))",
        border: "2.5px solid rgba(232,182,76,.6)",
        boxShadow: "0 24px 60px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.12)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "26px 16px 20px",
        boxSizing: "border-box",
      },
    },
    h("div", { style: { height: 150, display: "flex", alignItems: "center" } }, children),
    h(
      "div",
      {
        style: {
          marginTop: 18,
          fontFamily: FONT.main,
          fontWeight: 800,
          fontSize: 30,
          letterSpacing: 1,
          color: PAL.cream,
          textAlign: "center",
          lineHeight: 1.25,
        },
      },
      title
    ),
    h(
      "div",
      {
        style: {
          marginTop: 10,
          fontFamily: FONT.main,
          fontWeight: 600,
          fontSize: 21,
          color: "rgba(255,243,221,.62)",
          textAlign: "center",
          lineHeight: 1.35,
        },
      },
      sub
    )
  );
};

/* ------------------------------------------------------------------ */
/* Scene utama                                                         */
/* ------------------------------------------------------------------ */
export const Y6 = ({ f, dur }) => {
  const inO = EI(f, 0, 14, 0, 1);
  const outO = EI(f, dur - 14, dur, 1, 0);
  const titleIn = sp(f, 4);

  const cards = [
    {
      x: 66, delay: 14, title: "JAGA WAKTU", sub: "Shalat dikerjakan saat masuk waktunya",
      badge: 84,
      icon: h(ClockIcon, { f }),
    },
    {
      x: 396, delay: 30, title: "SEGERA GANTI", sub: "Lupa? Qadha begitu teringat",
      badge: 104,
      icon: h(RefreshIcon, { f }),
    },
    {
      x: 726, delay: 46, title: "JANGAN MENUNDA", sub: "Menunda membuka pintu lalai",
      badge: 124,
      icon: h(HourglassIcon, { f }),
    },
  ];

  return h(
    AbsoluteFill,
    { style: { overflow: "hidden", opacity: Math.min(inO, outO) } },

    h(Pill, { label: "3 PELAJARAN", f, delay: 4, top: 330 }),

    // judul kecil di atas kartu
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
          fontSize: 52,
          color: PAL.cream,
          opacity: titleIn,
          transform: `translateY(${EI(titleIn, 0, 1, 30, 0)}px)`,
          textShadow: "0 6px 26px rgba(0,0,0,.55)",
        },
      },
      "Ambil Pelajarannya"
    ),

    // kartu-kartu
    cards.map((c, i) =>
      h(
        React.Fragment,
        { key: i },
        h(
          LessonCard,
          {
            x: c.x, y: 640, w: 288, h: 420, f, delay: c.delay,
            title: c.title, sub: c.sub,
          },
          c.icon
        ),
        // badge centang menempel di pojok kanan atas kartu
        h(
          "svg",
          {
            width: 1080, height: 1920, viewBox: "0 0 1080 1920",
            style: { position: "absolute", inset: 0, pointerEvents: "none" },
          },
          h(CheckBadge, { f, delay: c.badge, x: c.x + 288 - 34, y: 640 + 34 })
        )
      )
    ),

    // garis dekoratif emas di bawah judul
    h("div", {
      style: {
        position: "absolute",
        top: 536,
        left: 540 - EI(titleIn, 0, 1, 0, 130),
        width: EI(titleIn, 0, 1, 0, 260),
        height: 5,
        borderRadius: 4,
        background: `linear-gradient(90deg, transparent, ${PAL.gold}, transparent)`,
        opacity: titleIn,
      },
    }),

    // bayangan lantai untuk kartu
    h("div", {
      style: {
        position: "absolute",
        left: 60,
        top: 1080,
        width: 960,
        height: 60,
        background: "radial-gradient(ellipse at center, rgba(0,0,0,.4), transparent 70%)",
        opacity: sp(f, 40),
      },
    })
  );
};

export default Y6;
