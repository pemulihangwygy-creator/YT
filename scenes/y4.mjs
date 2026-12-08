// scenes/y4.mjs — SIKAP: tenang, segera berwudhu (air mengalir + riak)
import React from "react";
import { AbsoluteFill } from "remotion";
import { PAL, FONT, sp, EI, EASE_OUT, Pill, Figure, GROUND } from "./kesianganKhaibar.mjs";

const h = React.createElement;

/* ------------------------------------------------------------------ */
/* Kendi (keranah air) khas perjalanan                                 */
/* ------------------------------------------------------------------ */
const Pitcher = ({ x, y, s = 1 }) =>
  h(
    "g",
    { transform: `translate(${x},${y}) scale(${s})` },
    h("ellipse", { cx: 0, cy: 2, rx: 40, ry: 8, fill: "rgba(0,0,0,.3)" }),
    h("path", {
      d: "M-26,-6 Q-40,-46 -18,-64 L18,-64 Q40,-46 26,-6 Q14,8 -14,8 Q-32,6 -26,-6 Z",
      fill: "#b98a5a",
      stroke: "#7a5636",
      strokeWidth: 4,
    }),
    h("rect", { x: -13, y: -74, width: 26, height: 12, rx: 5, fill: "#8a6140" }),
    h("path", { d: "M-30,-34 Q-52,-30 -44,-8", stroke: "#8a6140", strokeWidth: 8, fill: "none", strokeLinecap: "round" }),
    h("path", { d: "M-22,-48 Q0,-38 22,-48", stroke: "#7a5636", strokeWidth: 3.5, fill: "none" }),
    h("ellipse", { cx: 0, cy: -18, rx: 15, ry: 11, fill: "#6f9fb8", opacity: 0.85 })
  );

/* ------------------------------------------------------------------ */
/* Tetesan air + riak di kolam                                         */
/* ------------------------------------------------------------------ */
const WaterStream = ({ x, yHand, yPool, xEnd, f }) => {
  // kurva kuadratik dari tangan menuju kolam
  const c1x = x + 34;
  const c1y = (yHand + yPool) / 2;
  const bez = (t) => ({
    x: (1 - t) * (1 - t) * x + 2 * (1 - t) * t * c1x + t * t * xEnd,
    y: (1 - t) * (1 - t) * yHand + 2 * (1 - t) * t * c1y + t * t * yPool,
  });
  // tetesan jatuh berulang sepanjang kurva
  const drops = Array.from({ length: 6 }, (_, i) => {
    const local = (f * 1.6 + i * 9) % 46;
    const t = local / 46;
    const pt = bez(t);
    return h("ellipse", {
      key: `d${i}`,
      cx: pt.x + Math.sin(i * 2.2) * 3,
      cy: pt.y,
      rx: 6 - t * 2,
      ry: 9 - t * 3,
      fill: "#7ec8ee",
      opacity: 0.95 - t * 0.25,
    });
  });
  // garis aliran tipis
  const streamOpacity = 0.55 + Math.sin(f * 0.5) * 0.12;
  return h(
    React.Fragment,
    null,
    h("path", {
      d: `M${x},${yHand} Q${c1x},${c1y} ${xEnd},${yPool}`,
      stroke: "#7ec8ee",
      strokeWidth: 7,
      fill: "none",
      opacity: streamOpacity,
      strokeLinecap: "round",
    }),
    drops
  );
};

const Ripples = ({ cx, cy, f, scale = 1 }) =>
  h(
    "g",
    null,
    [0, 1, 2].map((i) => {
      const local = (f * 0.9 + i * 22) % 66;
      const t = local / 66;
      return h("ellipse", {
        key: i,
        cx,
        cy,
        rx: (24 + t * 88) * scale,
        ry: (7 + t * 24) * scale,
        fill: "none",
        stroke: "#bfe6ff",
        strokeWidth: 4 - t * 2.4,
        opacity: (1 - t) * 0.85,
      });
    }),
    // percikan kecil
    Array.from({ length: 4 }, (_, i) => {
      const local = (f * 1.5 + i * 16) % 54;
      const t = local / 54;
      return h("circle", {
        key: `sp${i}`,
        cx: cx + (i % 2 ? 1 : -1) * (26 + i * 14) + t * (i % 2 ? 26 : -26),
        cy: cy - Math.sin(t * Math.PI) * (30 + i * 8),
        r: 4.5 - t * 2,
        fill: "#bfe6ff",
        opacity: (1 - t) * 0.9,
      });
    })
  );

/* ------------------------------------------------------------------ */
/* Sosok berwudhu: lengan menyeka berulang                             */
/* ------------------------------------------------------------------ */
const WuduFigure = ({ x, y, s = 1, f, fill = "#f7f3ea" }) => {
  const cycle = (f % 56) / 56; // 0..1
  // angkat -> usap -> turun
  const armLift = cycle < 0.35
    ? EI(cycle, 0, 0.35, 0, 1, EASE_OUT)
    : cycle < 0.7
      ? 1
      : EI(cycle, 0.7, 1, 1, 0.35, EASE_OUT);
  const armAngle = -20 - armLift * 74; // derajat (0 = lurus ke bawah)
  const sway = Math.sin(f * 0.07) * 1.6;

  const rad = (armAngle * Math.PI) / 180;
  const handX = 6 + Math.sin(rad + 0.5) * 44;
  const handY = -74 - Math.cos(rad + 0.5) * 44;

  return h(
    "g",
    { transform: `translate(${x},${y}) scale(${s}) rotate(${sway})` },
    h("ellipse", { cx: 0, cy: 4, rx: 40, ry: 9, fill: "rgba(0,0,0,.3)" }),
    // kaki (posisi siap, sedikit menekuk)
    h("path", {
      d: "M-8,-48 L-14,0 M8,-48 L16,0",
      stroke: fill, strokeWidth: 13, strokeLinecap: "round", fill: "none",
    }),
    // badan
    h("path", {
      d: "M0,-48 L0,-84",
      stroke: fill, strokeWidth: 17, strokeLinecap: "round",
    }),
    // lengan kiri diam di sisi
    h("path", {
      d: "M-4,-78 L-22,-46",
      stroke: fill, strokeWidth: 12, strokeLinecap: "round", fill: "none",
    }),
    // lengan kanan bergerak (mengusap wudhu)
    h("path", {
      d: `M4,-80 L${handX},${handY}`,
      stroke: fill, strokeWidth: 12, strokeLinecap: "round", fill: "none",
    }),
    // kepala + sorban tipis (aksen)
    h("circle", { cx: 0, cy: -100, r: 16, fill }),
    h("path", {
      d: "M-16,-104 Q0,-124 16,-104",
      stroke: PAL.gold, strokeWidth: 7, fill: "none", strokeLinecap: "round",
    }),
    // titik air di tangan
    h("circle", { cx: handX, cy: handY + 12, r: 5, fill: "#7ec8ee", opacity: EI(f % 56, 18, 30, 0, 1) })
  );
};

/* ------------------------------------------------------------------ */
/* Scene utama                                                         */
/* ------------------------------------------------------------------ */
export const Y4 = ({ f, dur }) => {
  const inO = EI(f, 0, 14, 0, 1);
  const outO = EI(f, dur - 14, dur, 1, 0);
  const haloPulse = 0.5 + 0.5 * Math.sin(f * 0.1);
  const figureIn = sp(f, 8);

  const figX = 560;
  const figY = GROUND + 6;
  // posisi tangan kasar untuk ujung aliran (berubah mengikuti siklus lengan)
  const cycle = (f % 56) / 56;
  const armLift = cycle < 0.35
    ? EI(cycle, 0, 0.35, 0, 1, EASE_OUT)
    : cycle < 0.7
      ? 1
      : EI(cycle, 0.7, 1, 1, 0.35, EASE_OUT);
  const handX = figX + (6 + Math.sin(((-20 - armLift * 74) * Math.PI) / 180 + 0.5) * 44) * 1.28;
  const handY = figY + (-74 - Math.cos(((-20 - armLift * 74) * Math.PI) / 180 + 0.5) * 44) * 1.28;

  const poolX = 800;
  const poolY = GROUND + 26;

  // label langkah wudhu (tiga tahap muncul bergiliran)
  const steps = ["AIR", "USAP", "SUCI"];
  const activeStep = Math.min(2, Math.floor(EI(f, 20, dur - 10, 0, 2.999)));

  return h(
    AbsoluteFill,
    { style: { overflow: "hidden", opacity: Math.min(inO, outO) } },

    h(Pill, { label: "WUDHU", f, delay: 5, top: 330 }),

    // halo tenang di belakang sosok
    h("div", {
      style: {
        position: "absolute",
        left: figX - 300,
        top: figY - 420,
        width: 600,
        height: 600,
        borderRadius: "50%",
        background: `radial-gradient(circle, rgba(126,200,238,${0.14 + haloPulse * 0.08}) 0%, rgba(126,200,238,0) 68%)`,
      },
    }),

    h(
      "svg",
      { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: { position: "absolute", inset: 0 } },

      // kolam air
      h("ellipse", { cx: poolX, cy: poolY, rx: 150, ry: 34, fill: "#2e6f96" }),
      h("ellipse", { cx: poolX, cy: poolY - 4, rx: 138, ry: 27, fill: "#4f93bd" }),
      h("ellipse", { cx: poolX - 30, cy: poolY - 8, rx: 60, ry: 11, fill: "#7ec8ee", opacity: 0.7 }),
      h(Ripples, { cx: poolX - 40, cy: poolY - 6, f, scale: 1 }),

      // kendi di kiri
      h(Pitcher, { x: 300, y: GROUND + 10, s: 1.15 }),

      // sosok berwudhu
      h(
        "g",
        { opacity: EI(figureIn, 0, 1, 0, 1), transform: `translate(${EI(figureIn, 0, 1, 40, 0)},0)` },
        h(WuduFigure, { x: figX, y: figY, s: 1.28, f, fill: "#f7f3ea" })
      ),

      // aliran air dari tangan ke kolam
      h(WaterStream, { x: handX + 4, yHand: handY + 14, yPool: poolY - 10, xEnd: poolX - 60, f })
    ),

    // tiga tahap langkah
    h(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          top: 1300,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          gap: 22,
        },
      },
      steps.map((s, i) => {
        const on = i <= activeStep;
        const pop = sp(f, 24 + i * 14);
        return h(
          "div",
          {
            key: s,
            style: {
              fontFamily: FONT.main,
              fontWeight: 800,
              fontSize: 26,
              letterSpacing: 3,
              color: on ? "#06202b" : "rgba(255,243,221,.55)",
              background: on ? PAL.gold : "rgba(4,16,25,.55)",
              border: `2.5px solid ${on ? PAL.gold : "rgba(232,182,76,.4)"}`,
              borderRadius: 999,
              padding: "10px 24px",
              opacity: on ? 1 : 0.5,
              transform: `scale(${on ? EI(pop, 0, 1, 0.85, 1) : 1})`,
              boxShadow: on ? "0 8px 22px rgba(232,182,76,.35)" : "none",
            },
          },
          `${i + 1}. ${s}`
        );
      })
    )
  );
};

export default Y4;
