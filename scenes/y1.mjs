// scenes/y1.mjs — HOOK: "Kesinyaangan?" + alarm clock + shockwave
// Identitas visual video ini: "Fajar Khaibar" (teal-indigo -> fajar amber, aksen emas)
import React from "react";
import { AbsoluteFill } from "remotion";
import { PAL, FONT, sp, EI, EASE_OUT, Pill, GROUND } from "./kesianganKhaibar.mjs";

const h = React.createElement;

/* ------------------------------------------------------------------ */
/* Alarm clock (SVG) — lonceng bergetar saat dibunyikan                */
/* ------------------------------------------------------------------ */
const AlarmClock = ({ f }) => {
  // getaran: aktif antara f=22..120, meluruh
  const shakeWindow = EI(f, 22, 34, 0, 1) * EI(f, 96, 124, 1, 0);
  const shake = Math.sin(f * 1.9) * 9 * shakeWindow;
  const tilt = Math.sin(f * 0.35) * 2;

  // lonceng kiri/kanan berdenyut
  const bellPulse = 1 + Math.sin(f * 0.55) * 0.04 * shakeWindow;
  // jarum detik berputar
  const secAngle = f * 12;
  const minAngle = -40 + f * 0.4;
  // garis suara berputar-putar
  const soundOpacity = shakeWindow * (0.35 + 0.65 * Math.abs(Math.sin(f * 0.5)));
  const soundR = 150 + ((f * 6) % 40);

  return h(
    "div",
    {
      style: {
        position: "absolute",
        left: 540,
        top: 1010,
        transform: `translate(-50%,-50%) rotate(${tilt + shake}deg)`,
        width: 0,
        height: 0,
      },
    },
    h(
      "svg",
      {
        width: 520,
        height: 520,
        viewBox: "-260 -260 520 520",
        style: { position: "absolute", left: -260, top: -260, overflow: "visible" },
      },
      h(
        "defs",
        null,
        h(
          "radialGradient",
          { id: "y1ClockBody", cx: "38%", cy: "30%", r: "82%" },
          h("stop", { offset: "0%", stopColor: "#2c4e64" }),
          h("stop", { offset: "58%", stopColor: "#16333f" }),
          h("stop", { offset: "100%", stopColor: "#0a1c28" })
        )
      ),
      // gelombang suara
      [0, 1, 2].map((i) =>
        h("circle", {
          key: `snd${i}`,
          cx: 0,
          cy: -10,
          r: soundR + i * 46,
          fill: "none",
          stroke: PAL.gold,
          strokeWidth: 3,
          opacity: soundOpacity * (1 - i * 0.28) * 0.5,
          strokeDasharray: "18 26",
        })
      ),
      // badan jam
      h("circle", {
        cx: 0,
        cy: 0,
        r: 96,
        fill: "url(#y1ClockBody)",
        stroke: PAL.gold,
        strokeWidth: 6,
      }),
      h("circle", {
        cx: 0,
        cy: 0,
        r: 80,
        fill: "none",
        stroke: "rgba(255,255,255,.35)",
        strokeWidth: 2,
      }),
      // lonceng kiri-kanan
      h("g", { transform: `scale(${bellPulse})` },
        h("circle", { cx: -74, cy: -84, r: 30, fill: PAL.coral, stroke: PAL.ink, strokeWidth: 6 }),
        h("circle", { cx: 74, cy: -84, r: 30, fill: PAL.coral, stroke: PAL.ink, strokeWidth: 6 })
      ),
      // kaki jam
      h("path", {
        d: "M-56,80 L-74,112 M56,80 L74,112",
        stroke: PAL.ink,
        strokeWidth: 10,
        strokeLinecap: "round",
        fill: "none",
      }),
      // tombol atas
      h("rect", { x: -16, y: -128, width: 32, height: 18, rx: 8, fill: PAL.gold, stroke: PAL.ink, strokeWidth: 5 }),
      // jarum
      h("line", {
        x1: 0, y1: 0,
        x2: 44 * Math.cos((minAngle * Math.PI) / 180),
        y2: 44 * Math.sin((minAngle * Math.PI) / 180),
        stroke: "#fff3dd", strokeWidth: 8, strokeLinecap: "round",
      }),
      h("line", {
        x1: 0, y1: 0,
        x2: 58 * Math.cos((secAngle * Math.PI) / 180),
        y2: 58 * Math.sin((secAngle * Math.PI) / 180),
        stroke: PAL.coral, strokeWidth: 5, strokeLinecap: "round",
      }),
      h("circle", { cx: 0, cy: 0, r: 9, fill: "#fff3dd" }),
      // angka 12/3/6/9 sebagai titik
      [[0, -62], [62, 0], [0, 62], [-62, 0]].map((p, i) =>
        h("circle", { key: `tk${i}`, cx: p[0], cy: p[1], r: 5.5, fill: "rgba(255,243,221,.85)" })
      )
    )
  );
};

/* ------------------------------------------------------------------ */
/* Shockwave rings (gelombang kejut saat stamp turun)                 */
/* ------------------------------------------------------------------ */
const ShockRings = ({ f, delay, cx, cy }) => {
  const rings = [0, 1, 2].map((i) => {
    const t = EI(f, delay + i * 7, delay + i * 7 + 34, 0, 1, EASE_OUT);
    const o = EI(f, delay + i * 7, delay + i * 7 + 34, 0.55, 0);
    if (t <= 0 || t >= 1) return null;
    return h("circle", {
      key: i,
      cx, cy,
      r: 60 + t * 460,
      fill: "none",
      stroke: i % 2 ? PAL.gold : PAL.coral,
      strokeWidth: 5 - i,
      opacity: o,
    });
  });
  return h("svg", {
    width: 1080, height: 1920, viewBox: "0 0 1080 1920",
    style: { position: "absolute", inset: 0 },
  }, rings);
};

/* ------------------------------------------------------------------ */
/* Partikel debu melayang (dust motes)                                 */
/* ------------------------------------------------------------------ */
const MOTES = Array.from({ length: 14 }, (_, i) => ({
  x: ((i * 137) % 1080),
  y: 320 + ((i * 211) % 900),
  r: 2 + ((i * 13) % 4),
  spd: 0.25 + ((i * 7) % 5) * 0.11,
  ph: i * 1.7,
}));

const Motes = ({ f }) =>
  h(
    "svg",
    { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: { position: "absolute", inset: 0 } },
    MOTES.map((m, i) => {
      const yy = m.y - ((f * m.spd) % 1200);
      const y = yy < 200 ? yy + 1200 : yy;
      const x = m.x + Math.sin(f * 0.03 + m.ph) * 26;
      const o = 0.18 + 0.3 * Math.abs(Math.sin(f * 0.05 + m.ph));
      return h("circle", { key: i, cx: x, cy: y, r: m.r, fill: PAL.gold, opacity: o });
    })
  );

/* ------------------------------------------------------------------ */
/* Komponen utama scene HOOK                                           */
/* ------------------------------------------------------------------ */
export const Y1 = ({ f, dur }) => {
  // kicker muncul lebih dulu
  const kickerIn = sp(f, 4);
  // stamp "KESIANGAN?" — slam dari atas dengan overshoot
  const stampIn = sp(f, 26, { damping: 11, stiffness: 170, mass: 0.75 });
  const stampScale = EI(stampIn, 0, 1, 2.3, 1);
  const stampRot = EI(stampIn, 0, 1, -9, 0);
  const stampOpacity = EI(f, 26, 34, 0, 1);
  // goyangan pasca-tumbukan
  const postShake = f > 30 && f < 60 ? Math.sin((f - 30) * 1.1) * 4 * EI(f, 30, 60, 1, 0) : 0;
  // sub-baris kecil di bawah stamp
  const subIn = sp(f, 62);
  // jam masuk
  const clockIn = sp(f, 14, { damping: 13, stiffness: 120 });
  // kilatan cahaya di horizon (global sun) diperkuat sesekali
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.12);

  return h(
    AbsoluteFill,
    { style: { overflow: "hidden" } },

    // dust motes
    h(Motes, { f }),

    // gelombang kejut di tengah layar
    h(ShockRings, { f, delay: 30, cx: 540, cy: 660 }),

    // KICKER
    h(
      "div",
      {
        style: {
          position: "absolute",
          top: 328,
          left: 0,
          width: "100%",
          textAlign: "center",
          fontFamily: FONT.main,
          fontWeight: 700,
          fontSize: 26,
          letterSpacing: 7,
          color: PAL.gold2,
          opacity: kickerIn,
          transform: `translateY(${EI(kickerIn, 0, 1, -26, 0)}px)`,
          textShadow: "0 2px 14px rgba(0,0,0,.55)",
        },
      },
      "FAKTA & KISAH ISLAM"
    ),

    // STAMP KESIANGAN?
    h(
      "div",
      {
        style: {
          position: "absolute",
          top: 420,
          left: 0,
          width: "100%",
          textAlign: "center",
          transform: `scale(${stampScale}) rotate(${stampRot + postShake}deg)`,
          opacity: stampOpacity,
          transformOrigin: "50% 40%",
        },
      },
      h(
        "div",
        {
          style: {
            fontFamily: FONT.main,
            fontWeight: 800,
            fontSize: 148,
            letterSpacing: -2,
            color: PAL.coral,
            WebkitTextStroke: "7px #061520",
            paintOrder: "stroke fill",
            textShadow: "0 10px 0 rgba(4,16,25,.55), 0 26px 60px rgba(0,0,0,.5)",
            lineHeight: 1,
          },
        },
        "KESIANGAN?"
      )
    ),

    // sub-teks
    h(
      "div",
      {
        style: {
          position: "absolute",
          top: 618,
          left: 0,
          width: "100%",
          textAlign: "center",
          fontFamily: FONT.main,
          fontWeight: 700,
          fontSize: 34,
          color: "rgba(255,243,221,.92)",
          opacity: subIn,
          transform: `translateY(${EI(subIn, 0, 1, 22, 0)}px)`,
          textShadow: "0 3px 16px rgba(0,0,0,.6)",
        },
      },
      "Rasulullah pun pernah mengalaminya"
    ),

    // alarm clock
    h(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          opacity: EI(clockIn, 0, 1, 0, 1),
          transform: `scale(${EI(clockIn, 0, 1, 0.6, 1)})`,
          transformOrigin: "540px 1010px",
        },
      },
      h(AlarmClock, { f })
    ),

    // cahaya denyut di balik jam (aksen fajar)
    h("div", {
      style: {
        position: "absolute",
        left: 540 - 340,
        top: 1010 - 340,
        width: 680,
        height: 680,
        borderRadius: "50%",
        background: `radial-gradient(circle, rgba(246,169,74,${0.16 + pulse * 0.1}) 0%, rgba(246,169,74,0) 65%)`,
        opacity: EI(f, 10, 40, 0, 1),
      },
    }),

    // PILL bawah — memperkuat konteks
    h(Pill, { label: "KISAH RASULULLAH SAW", f, delay: 96, top: 1268, size: "sm" })
  );
};

export default Y1;
