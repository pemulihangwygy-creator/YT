// scenes/y9.mjs — PENUTUP: fajar penuh, sosok berdiri, ajakan "Jaga Shalat"
import React from "react";
import { AbsoluteFill } from "remotion";
import { PAL, FONT, sp, EI, EASE_OUT, Pill, Figure, GROUND } from "./kesianganKhaibar.mjs";

const h = React.createElement;

/* ------------------------------------------------------------------ */
/* Burung pagi melintas (siluet V sederhana)                           */
/* ------------------------------------------------------------------ */
const MorningBirds = ({ f, dur }) => {
  const birds = [
    { y: 420, s: 1, spd: 1.7, ph: 0 },
    { y: 372, s: 0.7, spd: 2.1, ph: 40 },
    { y: 468, s: 0.55, spd: 1.4, ph: 90 },
  ];
  return h(
    "svg",
    { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: { position: "absolute", inset: 0 } },
    birds.map((b, i) => {
      const x = 1240 - ((f * b.spd + b.ph) % 1500);
      const flap = Math.sin(f * 0.3 + b.ph) * 9;
      const y = b.y + Math.sin(f * 0.05 + b.ph) * 18;
      const o = EI(f, 10 + i * 8, 30 + i * 8, 0, 0.8) * EI(f, dur - 20, dur, 1, 0);
      return h(
        "path",
        {
          key: i,
          d: `M${x},${y} q${14 * b.s},${-(14 + flap) * b.s} ${28 * b.s},0 q${14 * b.s},${-(14 + flap) * b.s} ${28 * b.s},0`,
          stroke: "rgba(10,30,40,.75)",
          strokeWidth: 5 * b.s,
          fill: "none",
          strokeLinecap: "round",
          opacity: o,
        }
      );
    })
  );
};

/* ------------------------------------------------------------------ */
/* Sosok berdiri tenang menghadap fajar (sedikit bergerak)              */
/* ------------------------------------------------------------------ */
const DawnGroup = ({ f }) =>
  h(
    "svg",
    { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: { position: "absolute", inset: 0 } },
    // bayangan panjang pagi
    [240, 430, 620, 810].map((x, i) =>
      h("ellipse", {
        key: `sh${i}`,
        cx: x - 46, cy: GROUND + 26,
        rx: 92, ry: 12,
        fill: "rgba(120,60,20,.3)",
      })
    ),
    [240, 430, 620, 810].map((x, i) =>
      h(Figure, {
        key: i,
        x,
        y: GROUND + 10,
        s: 1.18 - i * 0.05,
        mode: "stand",
        phase: f * 0.045 + i * 1.6,
        fill: i === 1 ? "#fff8ec" : "#f4efe4",
        flip: true,
      })
    ),
    // sapuan cahaya emas di tanah
    h("ellipse", {
      cx: 540, cy: GROUND + 40, rx: 460, ry: 30,
      fill: "rgba(246,169,74,.28)",
    })
  );

/* ------------------------------------------------------------------ */
/* Teks penutup besar                                                  */
/* ------------------------------------------------------------------ */
const ClosingType = ({ f }) => {
  const l1 = sp(f, 46, { damping: 15, stiffness: 130 });
  const l2 = sp(f, 66, { damping: 15, stiffness: 130 });
  const kick = sp(f, 24);
  const rule = EI(sp(f, 86), 0, 1, 0, 1);
  return h(
    React.Fragment,
    null,
    // kicker
    h(
      "div",
      {
        style: {
          position: "absolute",
          top: 430,
          left: 0,
          width: "100%",
          textAlign: "center",
          fontFamily: FONT.main,
          fontWeight: 700,
          fontSize: 27,
          letterSpacing: 7,
          color: PAL.gold2,
          opacity: kick,
          transform: `translateY(${EI(kick, 0, 1, -22, 0)}px)`,
          textShadow: "0 2px 14px rgba(0,0,0,.5)",
        },
      },
      "PELAJARAN DARI KISAH INI"
    ),
    // garis emas
    h("div", {
      style: {
        position: "absolute",
        top: 492,
        left: 540 - rule * 150,
        width: rule * 300,
        height: 5,
        borderRadius: 4,
        background: `linear-gradient(90deg, transparent, ${PAL.gold}, transparent)`,
        opacity: rule,
      },
    }),
    // baris 1
    h(
      "div",
      {
        style: {
          position: "absolute",
          top: 540,
          left: 0,
          width: "100%",
          textAlign: "center",
          fontFamily: FONT.main,
          fontWeight: 800,
          fontSize: 96,
          letterSpacing: -1,
          color: PAL.cream,
          opacity: EI(l1, 0, 1, 0, 1),
          transform: `translateY(${EI(l1, 0, 1, 70, 0)}px) scale(${EI(l1, 0, 1, 0.9, 1)})`,
          textShadow: "0 10px 34px rgba(0,0,0,.55)",
        },
      },
      "JAGA SHALAT."
    ),
    // baris 2
    h(
      "div",
      {
        style: {
          position: "absolute",
          top: 654,
          left: 0,
          width: "100%",
          textAlign: "center",
          fontFamily: FONT.main,
          fontWeight: 800,
          fontSize: 96,
          letterSpacing: -1,
          color: PAL.gold2,
          WebkitTextStroke: "2px rgba(6,21,32,.65)",
          paintOrder: "stroke fill",
          opacity: EI(l2, 0, 1, 0, 1),
          transform: `translateY(${EI(l2, 0, 1, 70, 0)}px) scale(${EI(l2, 0, 1, 0.9, 1)})`,
          textShadow: "0 10px 0 rgba(4,16,25,.4), 0 22px 50px rgba(0,0,0,.5)",
        },
      },
      "JANGAN MENUNDA."
    )
  );
};

/* ------------------------------------------------------------------ */
/* Chip nama channel                                                    */
/* ------------------------------------------------------------------ */
const ChannelChip = ({ f, delay }) => {
  const inn = sp(f, delay, { damping: 14, stiffness: 150 });
  const glow = 0.5 + 0.5 * Math.sin(f * 0.12);
  return h(
    "div",
    {
      style: {
        position: "absolute",
        top: 1318,
        left: 0,
        width: "100%",
        display: "flex",
        justifyContent: "center",
        opacity: EI(f, delay, delay + 10, 0, 1),
        transform: `scale(${EI(inn, 0, 1, 0.85, 1)})`,
      },
    },
    h(
      "div",
      {
        style: {
          fontFamily: FONT.main,
          fontWeight: 800,
          fontSize: 33,
          letterSpacing: 3,
          color: "#06202b",
          background: `linear-gradient(135deg, ${PAL.gold2}, ${PAL.gold})`,
          borderRadius: 999,
          padding: "15px 42px",
          boxShadow: `0 0 ${28 * glow}px rgba(232,182,76,.5), 0 14px 34px rgba(0,0,0,.4)`,
        },
      },
      "◆  ANAKTELADAN28  ◆"
    )
  );
};

/* ------------------------------------------------------------------ */
/* Scene utama                                                         */
/* ------------------------------------------------------------------ */
export const Y9 = ({ f, dur }) => {
  const inO = EI(f, 0, 14, 0, 1);
  const outO = EI(f, dur - 14, dur, 1, 0);

  return h(
    AbsoluteFill,
    { style: { overflow: "hidden", opacity: Math.min(inO, outO) } },

    h(Pill, { label: "KESIMPULAN", f, delay: 4, top: 330, size: "sm" }),

    h(MorningBirds, { f, dur }),
    h(ClosingType, { f }),
    h(DawnGroup, { f }),
    h(ChannelChip, { f, delay: Math.round(dur * 0.52) })
  );
};

export default Y9;
