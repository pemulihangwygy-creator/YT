// scenes/y5.mjs — AZAN & IQAMAH: masjid, gelombang azan, shalat berjamaah (rukuk berjama)
import React from "react";
import { AbsoluteFill } from "remotion";
import { PAL, FONT, sp, EI, EASE_OUT, Pill, Figure, GROUND } from "./kesianganKhaibar.mjs";

const h = React.createElement;

/* ------------------------------------------------------------------ */
/* Masjid siluet: kubah + menara                                        */
/* ------------------------------------------------------------------ */
const Mosque = ({ x, y, s = 1, f }) => {
  const crescentGlow = 0.6 + 0.4 * Math.sin(f * 0.12);
  const windowGlow = 0.75 + 0.25 * Math.sin(f * 0.08 + 1);

  return h(
    "g",
    { transform: `translate(${x},${y}) scale(${s})` },
    h("ellipse", { cx: 0, cy: 6, rx: 230, ry: 16, fill: "rgba(0,0,0,.3)" }),

    // badan utama
    h("rect", { x: -180, y: -190, width: 360, height: 196, rx: 14, fill: "#153043", stroke: "rgba(255,243,221,.7)", strokeWidth: 6 }),
    // kubah besar
    h("path", {
      d: "M-110,-190 Q-110,-330 0,-330 Q110,-330 110,-190 Z",
      fill: "#1d4258", stroke: "rgba(255,243,221,.7)", strokeWidth: 6,
    }),
    // garis kubah
    h("path", {
      d: "M-70,-206 Q-70,-300 0,-314 Q70,-300 70,-206",
      stroke: "rgba(255,243,221,.28)", strokeWidth: 4, fill: "none",
    }),
    // tiang kubah + bulan sabit
    h("path", { d: "M0,-330 L0,-372", stroke: "#f2ece1", strokeWidth: 7, strokeLinecap: "round" }),
    h("circle", {
      cx: 0, cy: -392, r: 17,
      fill: "none", stroke: PAL.gold, strokeWidth: 7,
      opacity: crescentGlow,
    }),
    h("circle", { cx: 7, cy: -396, r: 14, fill: "#0b2233" }),

    // gerbang utama (lengkung)
    h("path", {
      d: "M-52,6 L-52,-96 Q0,-152 52,-96 L52,6 Z",
      fill: "#081924", stroke: "rgba(232,182,76,.85)", strokeWidth: 5,
    }),
    // jendela lengkung kiri-kanan
    [-124, 124].map((wx, i) =>
      h("path", {
        key: i,
        d: `M${wx - 26},6 L${wx - 26},-56 Q${wx},-96 ${wx + 26},-56 L${wx + 26},6 Z`,
        fill: `rgba(255,217,138,${windowGlow * 0.85})`,
        stroke: "rgba(255,243,221,.6)", strokeWidth: 4,
      })
    ),

    // menara kanan
    h("rect", { x: 214, y: -330, width: 74, height: 336, rx: 10, fill: "#153043", stroke: "rgba(255,243,221,.7)", strokeWidth: 6 }),
    h("rect", { x: 198, y: -268, width: 106, height: 26, rx: 8, fill: "#1d4258", stroke: "rgba(255,243,221,.6)", strokeWidth: 5 }),
    // jendela menara menyala
    h("rect", { x: 234, y: -316, width: 34, height: 52, rx: 16, fill: `rgba(255,217,138,${windowGlow})` }),
    // mahkota menara
    h("path", {
      d: "M206,-330 Q251,-406 296,-330 Z",
      fill: "#1d4258", stroke: "rgba(255,243,221,.7)", strokeWidth: 6,
    }),
    h("path", { d: "M251,-406 L251,-438", stroke: "#f2ece1", strokeWidth: 6, strokeLinecap: "round" }),
    h("circle", { cx: 251, cy: -452, r: 13, fill: "none", stroke: PAL.gold, strokeWidth: 6, opacity: crescentGlow })
  );
};

/* ------------------------------------------------------------------ */
/* Gelombang azan — busur berdenyut dari puncak menara                 */
/* ------------------------------------------------------------------ */
const AzanWaves = ({ x, y, f, active }) => {
  if (active <= 0) return null;
  return h(
    "g",
    { opacity: active },
    [0, 1, 2, 3].map((i) => {
      const local = (f * 0.55 + i * 14) % 56;
      const t = local / 56;
      const sc = 0.45 + t * 1.35;
      return h(
        "path",
        {
          key: i,
          d: "M0,-60 Q46,-10 0,40 Q-46,-10 0,-60 Z",
          fill: "none",
          stroke: i % 2 ? PAL.gold : PAL.gold2,
          strokeWidth: 5 - t * 2.5,
          opacity: (1 - t) * 0.9,
          transform: `translate(${x},${y}) scale(${sc}) rotate(${i % 2 ? 18 : -14})`,
        },
        null
      );
    })
  );
};

/* ------------------------------------------------------------------ */
/* Baris makmum: berdiri -> rukuk -> berdiri (siklus)                  */
/* ------------------------------------------------------------------ */
const JamaahRow = ({ x, y, f, count = 4, gap = 96, s = 1.06 }) =>
  h(
    "g",
    null,
    Array.from({ length: count }, (_, i) => {
      // tiap orang sedikit fase berbeda agar terlihat alami
      const local = (f + i * 3) % 84;
      // 0-18 berdiri | 18-32 turun ke rukuk | 32-58 rukuk | 58-72 naik | 72-84 berdiri
      let bend = 0;
      if (local >= 18 && local < 32) bend = EI(local, 18, 32, 0, 1, EASE_OUT);
      else if (local >= 32 && local < 58) bend = 1;
      else if (local >= 58 && local < 72) bend = EI(local, 58, 72, 1, 0, EASE_OUT);
      return h(Figure, {
        key: i,
        x: x + i * gap,
        y,
        s,
        mode: "bow",
        bend,
        phase: f * 0.05 + i,
        fill: i === 0 ? "#fff6e6" : "#f2ece1",
      });
    })
  );

/* ------------------------------------------------------------------ */
/* Scene utama                                                         */
/* ------------------------------------------------------------------ */
export const Y5 = ({ f, dur }) => {
  const inO = EI(f, 0, 14, 0, 1);
  const outO = EI(f, dur - 14, dur, 1, 0);

  // azan aktif di awal segmen, lalu iqamah (denyut lebih rapat)
  const azanPhase = EI(f, 0, 18, 0, 1) * EI(f, dur * 0.45, dur * 0.6, 1, 0.35);
  const iqamahBlink = f > dur * 0.6 ? 0.55 + 0.45 * Math.sin(f * 0.8) : 1;

  const rowsIn = sp(f, Math.round(dur * 0.28));

  return h(
    AbsoluteFill,
    { style: { overflow: "hidden", opacity: Math.min(inO, outO) } },

    h(Pill, {
      label: "AZAN & IQAMAH",
      f,
      delay: 4,
      top: 330,
    }),

    h(
      "svg",
      { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: { position: "absolute", inset: 0 } },

      // masjid
      h(Mosque, { x: 300, y: GROUND + 14, s: 1.02, f }),

      // gelombang azan dari puncak menara
      h(AzanWaves, { x: 556, y: GROUND - 318, f, active: azanPhase }),

      // baris jamaah masuk dari kanan bawah
      h(
        "g",
        {
          opacity: EI(rowsIn, 0, 1, 0, 1),
          transform: `translate(${EI(rowsIn, 0, 1, 130, 0)},${EI(rowsIn, 0, 1, 60, 0)})`,
        },
        h(JamaahRow, { x: 640, y: GROUND + 10, f, count: 4, gap: 92, s: 1.02 })
      ),

      // bayangan baris
      h("ellipse", { cx: 810, cy: GROUND + 30, rx: 240, ry: 14, fill: "rgba(4,16,25,.32)" })
    ),

    // penanda waktu: azan -> iqamah
    h(
      "div",
      {
        style: {
          position: "absolute",
          right: 70,
          top: 330,
          display: "flex",
          flexDirection: "column",
          gap: 14,
          alignItems: "flex-end",
        },
      },
      ["AZAN", "IQAMAH"].map((t, i) => {
        const on = i === 0 ? azanPhase > 0.4 : f > dur * 0.55;
        return h(
          "div",
          {
            key: t,
            style: {
              fontFamily: FONT.main,
              fontWeight: 800,
              fontSize: 24,
              letterSpacing: 4,
              color: on ? "#06202b" : "rgba(255,243,221,.5)",
              background: on ? PAL.gold : "rgba(4,16,25,.5)",
              border: `2.5px solid ${on ? PAL.gold : "rgba(232,182,76,.35)"}`,
              borderRadius: 999,
              padding: "9px 20px",
              opacity: on ? iqamahBlink : 0.45,
              transform: `scale(${on ? 1 : 0.94})`,
            },
          },
          t
        );
      })
    ),

    // keterangan bawah: shalat berjamaah
    h(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          top: 1300,
          width: "100%",
          textAlign: "center",
          fontFamily: FONT.main,
          fontWeight: 800,
          fontSize: 34,
          letterSpacing: 3,
          color: PAL.cream,
          opacity: EI(rowsIn, 0, 1, 0, 1),
          textShadow: "0 3px 18px rgba(0,0,0,.6)",
        },
      },
      "SHALAT SUBUH BERJAMAAH"
    )
  );
};

export default Y5;
