/**
 * scenes/kesianganKhaibar.mjs
 * Video #1 channel Anakteladan28 — "Kisah Rasulullah Kesiangan Sepulang Khaibar"
 * Identitas visual: FAJAR KHAIBAR — langit teal-indigo menuju fajar amber,
 * aksen emas, pola girih geometri, siluet padang pasir berlapis.
 */

import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  interpolate,
  spring,
  Easing,
  delayRender,
  continueRender,
} from "remotion";
import { Y1 } from "./y1.mjs";
import { Y2 } from "./y2.mjs";
import { Y3 } from "./y3.mjs";
import { Y4 } from "./y4.mjs";
import { Y5 } from "./y5.mjs";
import { Y6 } from "./y6.mjs";
import { Y7 } from "./y7.mjs";
import { Y8 } from "./y8.mjs";
import { Y9 } from "./y9.mjs";

const h = React.createElement;

/* ================================================================== */
/* KONSTANTA DASAR                                                     */
/* ================================================================== */

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const GROUND = 1160;

/** Timeline: jeda sebelum segmen pertama, jeda antar segmen, ekor kartu penutup */
const LEAD = 0.35;
const GAP = 0.18;
const TAIL = 2.6;

/* ================================================================== */
/* PALET WARNA — identitas "Fajar Khaibar"                             */
/* ================================================================== */

export const PAL = {
  ink: "#041019",
  night: "#06131f",
  navy: "#0a2233",
  teal: "#0e3b4a",
  teal2: "#17656e",
  gold: "#e8b64c",
  gold2: "#f5d78a",
  amber: "#f6a94a",
  cream: "#fff3dd",
  white: "#ffffff",
  coral: "#ff7a5c",
  green: "#1f9d55",
  mute: "#9fb4c0",
  sand: "#cbb89a",
};

export const FONT = {
  main: "'Plus Jakarta Sans', 'Segoe UI', sans-serif",
  arabic: "'Amiri', 'Times New Roman', serif",
};

/* ================================================================== */
/* UTILITAS EASING & ANIMASI                                           */
/* ================================================================== */

export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_BACK = Easing.bezier(0.34, 1.56, 0.64, 1);

/** Interpolate yang selalu ter-clamp di kedua ujung */
export const EI = (f, a, b, from, to, easing) =>
  interpolate(f, [a, b], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easing || Easing.linear,
  });

/** Spring baku (dipakai seluruh scene y1..y9) */
export const sp = (f, delay, config) =>
  spring({
    frame: f - delay,
    fps: FPS,
    config: config || { damping: 16, stiffness: 130, mass: 0.9 },
  });

/** PRNG deterministik agar partikel/bintang stabil antar render */
const mulberry = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/* ================================================================== */
/* UTILITAS WARNA                                                      */
/* ================================================================== */

/** Terima warna "#rrggbb" maupun "rgb(r,g,b)" -> [r,g,b] */
const parseColor = (c) => {
  const s = String(c);
  if (s.charAt(0) === "#") {
    const v = s.replace("#", "");
    return [
      parseInt(v.slice(0, 2), 16),
      parseInt(v.slice(2, 4), 16),
      parseInt(v.slice(4, 6), 16),
    ];
  }
  const m = s.match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  return [0, 0, 0];
};

/** Campur dua warna (hex/rgb string), t = 0..1 */
export const mixHex = (a, b, t) => {
  const ca = parseColor(a);
  const cb = parseColor(b);
  const tt = Math.max(0, Math.min(1, t));
  const m = ca.map((v, i) => Math.round(v + (cb[i] - v) * tt));
  return `rgb(${m[0]},${m[1]},${m[2]})`;
};

/** Warna -> rgba dengan alpha (menerima hex maupun rgb string) */
export const rgba = (c, a) => {
  const v = parseColor(c);
  return `rgba(${v[0]},${v[1]},${v[2]},${a})`;
};

/* ================================================================== */
/* PEMUAT FONT (delayRender sampai woff2 benar-benar siap)             */
/* ================================================================== */

const FONT_DEFS = [
  ["Plus Jakarta Sans", "fonts/plus-jakarta-sans-latin-400-normal.woff2", "400"],
  ["Plus Jakarta Sans", "fonts/plus-jakarta-sans-latin-500-normal.woff2", "500"],
  ["Plus Jakarta Sans", "fonts/plus-jakarta-sans-latin-600-normal.woff2", "600"],
  ["Plus Jakarta Sans", "fonts/plus-jakarta-sans-latin-700-normal.woff2", "700"],
  ["Plus Jakarta Sans", "fonts/plus-jakarta-sans-latin-800-normal.woff2", "800"],
  ["Amiri", "fonts/amiri-arabic-400-normal.woff2", "400"],
  ["Amiri", "fonts/amiri-arabic-700-normal.woff2", "700"],
];

if (typeof document !== "undefined") {
  const handle = delayRender("memuat font video");
  Promise.all(
    FONT_DEFS.map(([family, path, weight]) => {
      const face = new FontFace(family, `url("${staticFile(path)}")`, {
        weight,
        style: "normal",
        display: "block",
      });
      return face.load().then((loaded) => document.fonts.add(loaded));
    })
  )
    .then(() => document.fonts.ready)
    .then(() => continueRender(handle))
    .catch((err) => {
      console.warn("Gagal memuat font:", err);
      continueRender(handle);
    });
}

/* ================================================================== */
/* KOMPONEN UI BERSAMA                                                 */
/* ================================================================== */

/**
 * Pill label emas — dipakai y1..y9 sebagai penanda konteks segmen.
 * props: { label, f, delay, top, size: 'md' | 'sm' }
 */
export const Pill = ({ label, f, delay = 0, top = 330, size = "md" }) => {
  const pop = sp(f, delay, { damping: 14, stiffness: 170, mass: 0.8 });
  const o = EI(f, delay, delay + 8, 0, 1);
  const sm = size === "sm";
  const fs = sm ? 24 : 30;
  const padY = sm ? 10 : 14;
  const padX = sm ? 26 : 36;
  const ls = sm ? 3 : 4;

  return h(
    "div",
    {
      style: {
        position: "absolute",
        top,
        left: 0,
        width: "100%",
        display: "flex",
        justifyContent: "center",
        zIndex: 30,
        pointerEvents: "none",
      },
    },
    h(
      "div",
      {
        style: {
          fontFamily: FONT.main,
          fontWeight: 700,
          fontSize: fs,
          letterSpacing: ls,
          color: PAL.gold2,
          border: `2.5px solid ${rgba(PAL.gold, 0.85)}`,
          borderRadius: 999,
          padding: `${padY}px ${padX}px`,
          background: "rgba(4,16,25,.62)",
          boxShadow: `0 10px 30px rgba(0,0,0,.4), inset 0 0 22px ${rgba(PAL.gold, 0.12)}`,
          opacity: o,
          transform: `translateY(${EI(pop, 0, 1, -30, 0)}px) scale(${EI(pop, 0, 1, 0.86, 1)})`,
          whiteSpace: "nowrap",
        },
      },
      label
    )
  );
};

/* ================================================================== */
/* FIGURE — siluet subjek (berdiri / berjalan / rukuk)                  */
/* ================================================================== */

const rotDown = (origin, len, deg) => {
  const rad = (deg * Math.PI) / 180;
  return { x: origin.x + Math.sin(rad) * len, y: origin.y + Math.cos(rad) * len };
};

/**
 * Figur siluet manusia (berkubah/berselimut) untuk scene y2, y5, y9.
 * mode: 'stand' | 'walk' | 'bow' (rukuk memakai prop bend 0..1)
 */
export const Figure = ({
  x,
  y,
  s = 1,
  mode = "stand",
  phase = 0,
  bend = 0,
  fill = "#f7f3ea",
  flip = false,
  opacity = 1,
}) => {
  const hip = { x: 0, y: -54 };
  const torsoLen = 36;
  const angleDeg = mode === "bow" ? bend * 78 : 0;
  const angle = (angleDeg * Math.PI) / 180;
  const sh = {
    x: hip.x + Math.sin(angle) * torsoLen,
    y: hip.y - Math.cos(angle) * torsoLen,
  };
  const headC = {
    x: hip.x + Math.sin(angle) * (torsoLen + 24),
    y: hip.y - Math.cos(angle) * (torsoLen + 24),
  };

  const bob = mode === "walk" ? Math.abs(Math.cos(phase)) * 4 : 0;

  // kaki
  let feet;
  if (mode === "walk") {
    const swA = Math.sin(phase) * 30;
    const swB = Math.sin(phase + Math.PI) * 30;
    feet = [rotDown(hip, 54, swA), rotDown(hip, 54, swB)];
  } else if (mode === "bow") {
    feet = [
      { x: -8, y: 0 },
      { x: 11, y: 0 },
    ];
  } else {
    const sway = Math.sin(phase * 0.6) * 3;
    feet = [
      { x: -9 + sway, y: 0 },
      { x: 9 + sway, y: 0 },
    ];
  }

  // tangan
  let hands;
  if (mode === "walk") {
    hands = [
      rotDown(sh, 40, Math.sin(phase + Math.PI) * 26),
      rotDown(sh, 40, Math.sin(phase) * 26),
    ];
  } else if (mode === "bow") {
    hands = [
      { x: sh.x - 3, y: sh.y + 42 },
      { x: sh.x + 9, y: sh.y + 40 },
    ];
  } else {
    const a = Math.sin(phase * 0.6) * 7;
    hands = [rotDown(sh, 38, -9 + a), rotDown(sh, 38, 9 - a)];
  }

  const stroke = fill;
  const line = (x1, y1, x2, y2, w, key) =>
    h("path", {
      key,
      d: `M${x1},${y1} L${x2},${y2}`,
      stroke,
      strokeWidth: w,
      strokeLinecap: "round",
      fill: "none",
    });

  return h(
    "g",
    {
      transform: `translate(${x},${y - bob}) scale(${flip ? -s : s},${s})`,
      opacity,
    },
    // bayangan lantai
    h("ellipse", { cx: 0, cy: 3, rx: 26, ry: 6.5, fill: "rgba(0,0,0,.3)" }),
    // kaki
    line(hip.x, hip.y, feet[0].x, feet[0].y, 12, "l1"),
    line(hip.x, hip.y, feet[1].x, feet[1].y, 12, "l2"),
    // badan
    line(hip.x, hip.y, sh.x, sh.y, 16, "body"),
    // lengan
    line(sh.x, sh.y, hands[0].x, hands[0].y, 10, "a1"),
    line(sh.x, sh.y, hands[1].x, hands[1].y, 10, "a2"),
    // kepala + tudung
    h(
      "g",
      { transform: `translate(${headC.x},${headC.y}) rotate(${angleDeg})` },
      h("circle", { cx: 0, cy: 0, r: 14.5, fill: stroke }),
      h("path", {
        d: "M-14.5,4 Q0,-21 14.5,4 Q0,-6 -14.5,4 Z",
        fill: stroke,
      })
    )
  );
};

/* ================================================================== */
/* PEMBANTU TAMPILAN KECIL                                             */
/* ================================================================== */

/** Titik aksen belah ketupat emas (dipakai ornamen bingkai) */
export const Diamond = ({ x, y, size = 16, fill = PAL.gold, opacity = 1 }) =>
  h(
    "g",
    { transform: `translate(${x},${y})`, opacity },
    h("rect", {
      x: -size / 2,
      y: -size / 2,
      width: size,
      height: size,
      transform: "rotate(45)",
      fill,
      stroke: rgba(PAL.ink, 0.7),
      strokeWidth: 1.5,
      rx: 2,
    })
  );

/** Garis dekoratif emas horizontal dengan gradasi ujung pudar */
export const GoldRule = ({ y, width = 300, f, delay = 0, cx = W / 2 }) => {
  const t = sp(f, delay);
  return h("div", {
    style: {
      position: "absolute",
      top: y,
      left: cx - (width * t) / 2,
      width: width * t,
      height: 4,
      borderRadius: 3,
      background: `linear-gradient(90deg, transparent, ${PAL.gold}, transparent)`,
      opacity: t,
      zIndex: 25,
    },
  });
};

/** Sorot cahaya radial lembut (dipakai beberapa scene) */
export const RadialGlow = ({ cx, cy, r, color = PAL.amber, alpha = 0.3 }) =>
  h("div", {
    style: {
      position: "absolute",
      left: cx - r,
      top: cy - r,
      width: r * 2,
      height: r * 2,
      borderRadius: "50%",
      background: `radial-gradient(circle, ${rgba(color, alpha)} 0%, ${rgba(color, 0)} 68%)`,
      pointerEvents: "none",
    },
  });

/* ================================================================== */
/* MESIN LATAR — langit, bintang, bulan, matahari, girih, bukit pasir  */
/* ================================================================== */

/** Tiga fase langit: malam -> senja -> pagi cerah */
const SKY_NIGHT = { top: "#030a13", mid: "#071a2a", hor: "#113145" };
const SKY_DUSK = { top: "#102c46", mid: "#444066", hor: "#e8874c" };
const SKY_MORNING = { top: "#1a6a86", mid: "#5aa8b8", hor: "#ffd98a" };

const skyPhase = (p) => {
  if (p < 0.5) {
    const t = p / 0.5;
    return {
      top: mixHex(SKY_NIGHT.top, SKY_DUSK.top, t),
      mid: mixHex(SKY_NIGHT.mid, SKY_DUSK.mid, t),
      hor: mixHex(SKY_NIGHT.hor, SKY_DUSK.hor, t),
    };
  }
  const t = (p - 0.5) / 0.5;
  return {
    top: mixHex(SKY_DUSK.top, SKY_MORNING.top, t),
    mid: mixHex(SKY_DUSK.mid, SKY_MORNING.mid, t),
    hor: mixHex(SKY_DUSK.hor, SKY_MORNING.hor, t),
  };
};

/** Latar langit gradien tiga tingkat + pita cakrawala hangat */
export const Sky = ({ p, f }) => {
  const c = skyPhase(p);
  const haze = EI(p, 0.1, 0.75, 0.0, 0.55);
  return h(
    "div",
    {
      style: {
        position: "absolute",
        inset: 0,
        background: `linear-gradient(180deg,
          ${c.top} 0%,
          ${c.mid} 38%,
          ${c.hor} 66%,
          ${mixHex(c.hor, "#ffe9c2", 0.55)} 76%,
          ${mixHex(c.hor, "#f4c98d", 0.75)} 100%)`,
        zIndex: 0,
      },
    },
    // pita kabut panas di cakrawala (makin kuat saat fajar)
    h("div", {
      style: {
        position: "absolute",
        left: 0,
        top: 1010,
        width: "100%",
        height: 260,
        background: `linear-gradient(180deg, rgba(255,214,150,0) 0%, rgba(255,206,140,${haze * 0.5}) 60%, rgba(255,196,120,${haze * 0.25}) 100%)`,
        filter: "blur(6px)",
      },
    }),
    // kilau lembut berdenyut pelan agar langit tidak datar
    h("div", {
      style: {
        position: "absolute",
        left: "50%",
        top: 940,
        width: 1500,
        height: 500,
        marginLeft: -750,
        borderRadius: "50%",
        background: `radial-gradient(ellipse at center, rgba(255,220,170,${0.1 + 0.06 * Math.sin(f * 0.03)}) 0%, rgba(255,220,170,0) 70%)`,
      },
    })
  );
};

/* ------------------------------------------------------------------ */
/* Bintang + kilau bintang empat sudut                                 */
/* ------------------------------------------------------------------ */

const STARS = (() => {
  const rnd = mulberry(1234);
  return Array.from({ length: 84 }, () => ({
    x: rnd() * W,
    y: 30 + rnd() * 1000,
    r: 0.9 + rnd() * 2.3,
    ph: rnd() * Math.PI * 2,
    spd: 0.4 + rnd() * 1.5,
  }));
})();

const SPARKLES = (() => {
  const rnd = mulberry(777);
  return Array.from({ length: 14 }, () => ({
    x: rnd() * W,
    y: 60 + rnd() * 940,
    s: 7 + rnd() * 9,
    ph: rnd() * Math.PI * 2,
  }));
})();

export const Stars = ({ p, f }) => {
  // bintang memudar saat fajar datang
  const vis = EI(p, 0.14, 0.55, 1, 0);
  if (vis <= 0.01) return null;
  return h(
    "svg",
    {
      width: W,
      height: H,
      viewBox: `0 0 ${W} ${H}`,
      style: { position: "absolute", inset: 0, zIndex: 1 },
      opacity: vis,
    },
    STARS.map((s, i) =>
      h("circle", {
        key: i,
        cx: s.x,
        cy: s.y,
        r: s.r,
        fill: "#ffffff",
        opacity: 0.25 + 0.7 * Math.abs(Math.sin(f * 0.045 * s.spd + s.ph)),
      })
    ),
    SPARKLES.map((s, i) => {
      const tw = 0.3 + 0.7 * Math.abs(Math.sin(f * 0.05 + s.ph));
      const arm = s.s * tw;
      return h(
        "g",
        { key: `sp${i}`, transform: `translate(${s.x},${s.y})`, opacity: tw * 0.9 },
        h("path", {
          d: `M0,${-arm} Q1.6,-1.6 ${arm},0 Q1.6,1.6 0,${arm} Q-1.6,1.6 ${-arm},0 Q-1.6,-1.6 0,${-arm} Z`,
          fill: "#fff7e0",
        })
      );
    })
  );
};

/* ------------------------------------------------------------------ */
/* Bulan sabit — perlahan memudar seiring fajar                         */
/* ------------------------------------------------------------------ */

export const Moon = ({ p, f }) => {
  const vis = EI(p, 0.1, 0.6, 1, 0);
  if (vis <= 0.01) return null;
  const floatY = Math.sin(f * 0.012) * 8;
  const cx = 852;
  const cy = 268 + floatY;
  const glow = 0.45 + 0.25 * Math.sin(f * 0.06);
  return h(
    "svg",
    {
      width: W,
      height: H,
      viewBox: `0 0 ${W} ${H}`,
      style: { position: "absolute", inset: 0, zIndex: 1 },
      opacity: vis,
    },
    h("defs", null,
      h("radialGradient", { id: "moonGlow" },
        h("stop", { offset: "0%", stopColor: "rgba(240,244,255,0.5)" }),
        h("stop", { offset: "55%", stopColor: "rgba(220,232,255,0.14)" }),
        h("stop", { offset: "100%", stopColor: "rgba(220,232,255,0)" })
      )
    ),
    h("circle", { cx, cy, r: 170 * glow + 60, fill: "url(#moonGlow)" }),
    h("circle", { cx, cy, r: 54, fill: "#f3f6ff" }),
    h("circle", { cx: cx + 26, cy: cy - 12, r: 48, fill: SKY_NIGHT.top, opacity: 0.96 }),
    // bintang kecil di sekitar bulan
    [
      [cx - 96, cy - 70],
      [cx + 88, cy - 52],
      [cx - 70, cy + 92],
      [cx + 110, cy + 64],
    ].map((pt, i) =>
      h("circle", {
        key: i,
        cx: pt[0],
        cy: pt[1],
        r: 2.4,
        fill: "#fff",
        opacity: 0.4 + 0.5 * Math.abs(Math.sin(f * 0.07 + i * 1.9)),
      })
    )
  );
};

/* ------------------------------------------------------------------ */
/* Matahari naik + cincin sinar berputar (identitas visual utama)       */
/* ------------------------------------------------------------------ */

const SUN_RAYS = (() => {
  const rnd = mulberry(99);
  return Array.from({ length: 18 }, (_, i) => ({
    a: (i * 360) / 180,
    inner: 128,
    outer: 128 + 44 + rnd() * 46,
    w: i % 3 === 0 ? 6 : 3.4,
  }));
})();

export const Sun = ({ p, f }) => {
  // posisi vertikal matahari naik sepanjang video (fajar -> pagi)
  const cy = interpolate(p, [0, 1], [1420, 560], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cx = 540;
  const glowR = interpolate(p, [0, 1], [420, 640], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const coreOp = EI(p, 0, 0.12, 0.55, 1);
  const rayOp = EI(p, 0.02, 0.3, 0.35, 0.95);
  const rot = f * 0.35;

  return h(
    "div",
    { style: { position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none" } },
    // glow raksasa
    h("div", {
      style: {
        position: "absolute",
        left: cx - glowR,
        top: cy - glowR,
        width: glowR * 2,
        height: glowR * 2,
        borderRadius: "50%",
        background: `radial-gradient(circle, rgba(255,214,150,${0.5 * coreOp}) 0%, rgba(246,169,74,${0.26 * coreOp}) 34%, rgba(246,169,74,0) 72%)`,
      },
    }),
    h(
      "svg",
      { width: W, height: H, viewBox: `0 0 ${W} ${H}`, style: { position: "absolute", inset: 0 } },
      // cincin sinar berputar
      h(
        "g",
        { transform: `rotate(${rot} ${cx} ${cy})`, opacity: rayOp },
        SUN_RAYS.map((r, i) => {
          const rad = (r.a * Math.PI) / 180;
          return h("line", {
            key: i,
            x1: cx + Math.cos(rad) * r.inner,
            y1: cy + Math.sin(rad) * r.inner,
            x2: cx + Math.cos(rad) * r.outer,
            y2: cy + Math.sin(rad) * r.outer,
            stroke: PAL.gold2,
            strokeWidth: r.w,
            strokeLinecap: "round",
            opacity: 0.75,
          });
        })
      ),
      // cincin putus-putus
      h("circle", {
        cx, cy, r: 118,
        fill: "none",
        stroke: rgba(PAL.gold2, 0.55),
        strokeWidth: 2.6,
        strokeDasharray: "16 22",
        transform: `rotate(${-rot * 1.6} ${cx} ${cy})`,
        opacity: rayOp,
      }),
      // inti matahari
      h("circle", { cx, cy, r: 96, fill: "#fff6df", opacity: coreOp }),
      h("circle", { cx, cy, r: 96, fill: "none", stroke: PAL.gold2, strokeWidth: 7, opacity: coreOp * 0.9 }),
      h("circle", { cx, cy, r: 74, fill: "#ffffff", opacity: coreOp * 0.95 })
    )
  );
};

/* ------------------------------------------------------------------ */
/* Pola girih (bintang delapan) — identitas tekstual video              */
/* ------------------------------------------------------------------ */

export const Girih = ({ p, f }) => {
  const dx = (f * 0.14) % 170;
  const dy = (f * 0.08) % 170;
  const op = 0.055 + EI(p, 0.3, 1, 0, 0.045);
  return h(
    "svg",
    {
      width: W,
      height: H,
      viewBox: `0 0 ${W} ${H}`,
      style: { position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" },
      opacity: op,
    },
    h(
      "defs",
      null,
      h(
        "pattern",
        { id: "girihTile", width: 170, height: 170, patternUnits: "userSpaceOnUse" },
        h(
          "g",
          { stroke: "#f0c878", strokeWidth: 1.6, fill: "none" },
          // bintang delapan = dua persegi bersilang
          h("rect", { x: 42, y: 42, width: 86, height: 86 }),
          h("rect", { x: 42, y: 42, width: 86, height: 86, transform: "rotate(45 85 85)" }),
          // garis penghubung antar ubin
          h("path", { d: "M0,85 L28,85 M142,85 L170,85 M85,0 L85,28 M85,142 L85,170" }),
          // belah kecil di sudut ubin
          h("rect", { x: -8, y: -8, width: 16, height: 16, transform: "rotate(45 0 0)" }),
          h("rect", { x: 162, y: -8, width: 16, height: 16, transform: "rotate(45 170 0)" }),
          h("rect", { x: -8, y: 162, width: 16, height: 16, transform: "rotate(45 0 170)" }),
          h("rect", { x: 162, y: 162, width: 16, height: 16, transform: "rotate(45 170 170)" })
        )
      )
    ),
    h(
      "g",
      { transform: `translate(${dx - 170},${dy - 170})` },
      h("rect", { x: 0, y: 0, width: W + 340, height: H + 340, fill: "url(#girihTile)" })
    )
  );
};

/* ------------------------------------------------------------------ */
/* Bukit pasir berlapis (parallax) + bidang tanah                       */
/* ------------------------------------------------------------------ */

const DUNE_LAYERS = [
  {
    path: "M-140,1160 L-140,1046 Q160,976 430,1042 Q700,1108 990,1030 Q1260,962 1420,1024 L1420,1160 Z",
    night: "#0a2130",
    day: "#6d4a52",
    shift: 34,
    z: 4,
  },
  {
    path: "M-140,1160 L-140,1092 Q220,1030 520,1090 Q820,1150 1120,1082 Q1330,1038 1420,1074 L1420,1160 Z",
    night: "#0d2939",
    day: "#8a5b54",
    shift: -46,
    z: 5,
  },
  {
    path: "M-140,1160 L-140,1122 Q260,1078 560,1126 Q860,1174 1160,1118 Q1340,1090 1420,1112 L1420,1160 Z",
    night: "#103244",
    day: "#a9765e",
    shift: 26,
    z: 6,
  },
  {
    path: "M-140,1160 L-140,1144 Q300,1118 620,1148 Q940,1176 1240,1140 Q1370,1128 1420,1140 L1420,1160 Z",
    night: "#143a4d",
    day: "#c79268",
    shift: -18,
    z: 7,
  },
];

export const Dunes = ({ p }) =>
  h(
    "div",
    { style: { position: "absolute", inset: 0, zIndex: 4, pointerEvents: "none" } },
    DUNE_LAYERS.map((L, i) => {
      const tx = EI(p, 0, 1, 0, L.shift);
      return h(
        "svg",
        {
          key: i,
          width: W,
          height: H,
          viewBox: `0 0 ${W} ${H}`,
          style: { position: "absolute", inset: 0 },
          transform: `translate(${tx},0)`,
        },
        h("path", { d: L.path, fill: mixHex(L.night, L.day, p) })
      );
    })
  );

/** Bidang tanah tempat seluruh subjek berpijak */
export const GroundPlane = ({ p }) => {
  const g = mixHex("#081824", "#54382f", p);
  return h(
    "div",
    {
      style: {
        position: "absolute",
        left: 0,
        top: GROUND,
        width: "100%",
        height: H - GROUND + 4,
        background: `linear-gradient(180deg, ${g} 0%, ${mixHex(g, "#041019", 0.55)} 45%, #041019 100%)`,
        zIndex: 5,
        pointerEvents: "none",
      },
    },
    // garis cahaya tepi tanah saat fajar
    h("div", {
      style: {
        position: "absolute",
        left: 0,
        top: 0,
        width: "100%",
        height: 5,
        background: `linear-gradient(90deg, transparent, rgba(255,214,150,${0.15 + p * 0.4}), transparent)`,
      },
    })
  );
};

/* ------------------------------------------------------------------ */
/* Debu melayang global                                                */
/* ------------------------------------------------------------------ */

const MOTES = (() => {
  const rnd = mulberry(5150);
  return Array.from({ length: 16 }, () => ({
    x: rnd() * W,
    y: 300 + rnd() * 1000,
    r: 1.8 + rnd() * 3.4,
    spd: 0.2 + rnd() * 0.5,
    ph: rnd() * Math.PI * 2,
  }));
})();

export const DustMotes = ({ p, f }) =>
  h(
    "svg",
    {
      width: W,
      height: H,
      viewBox: `0 0 ${W} ${H}`,
      style: { position: "absolute", inset: 0, zIndex: 6, pointerEvents: "none" },
      opacity: 0.5 + p * 0.4,
    },
    MOTES.map((m, i) => {
      const yy = m.y - ((f * m.spd) % 1300);
      const y = yy < 240 ? yy + 1300 : yy;
      const x = m.x + Math.sin(f * 0.025 + m.ph) * 30;
      return h("circle", {
        key: i,
        cx: x,
        cy: y,
        r: m.r,
        fill: PAL.gold2,
        opacity: 0.14 + 0.28 * Math.abs(Math.sin(f * 0.04 + m.ph)),
      });
    })
  );

/* ------------------------------------------------------------------ */
/* Vinyet + peredup bawah agar caption selalu terbaca                  */
/* ------------------------------------------------------------------ */

export const Vignette = () =>
  h(
    "div",
    {
      style: {
        position: "absolute",
        inset: 0,
        zIndex: 7,
        pointerEvents: "none",
        background:
          "radial-gradient(ellipse at 50% 44%, rgba(0,0,0,0) 52%, rgba(2,8,14,.42) 100%)," +
          "linear-gradient(180deg, rgba(2,8,14,.4) 0%, rgba(2,8,14,0) 14%)," +
          "linear-gradient(0deg, rgba(2,8,14,.5) 0%, rgba(2,8,14,0) 26%)",
      },
    }
  );

/* ================================================================== */
/* TIMELINE — sumber kebenaran sinkronisasi VO / caption / scene       */
/* ================================================================== */

/**
 * Setiap segmen punya: durasi VO (detik, hasil pengukuran mp3),
 * daftar baris caption (persis ucapan VO), dan scene y-nya.
 * 'none' = caption ditampilkan oleh scene sendiri (y7 kartu hadis).
 */
export const SEGMENTS = [
  {
    vo: "vo/seg1.mp3",
    dur: 7.92,
    Comp: Y1,
    mode: "panel",
    caps: [
      "Pernahkah kamu membayangkan?",
      "Rasulullah pernah kesiangan",
      "hingga matahari terbit,",
      "shalat Subuh belum dikerjakan.",
    ],
  },
  {
    vo: "vo/seg2.mp3",
    dur: 8.48,
    Comp: Y2,
    mode: "panel",
    caps: [
      "Peristiwa ini terjadi",
      "sepulang dari perang Khaibar.",
      "Perjalanan malam membuat beliau",
      "dan para sahabat berhenti untuk istirahat.",
    ],
  },
  {
    vo: "vo/seg3.mp3",
    dur: 9.0,
    Comp: Y3,
    mode: "panel",
    caps: [
      "Mereka tertidur begitu lelapnya",
      "hingga panas sinar matahari",
      "membangunkan semua orang.",
      "Subuh pun belum juga dikerjakan.",
    ],
  },
  {
    vo: "vo/seg4.mp3",
    dur: 8.32,
    Comp: Y4,
    mode: "panel",
    caps: [
      "Perhatikan sikap Rasulullah.",
      "Beliau tidak panik",
      "dan tidak menyalahkan siapa pun.",
      "Segera beliau berwudhu.",
    ],
  },
  {
    vo: "vo/seg5.mp3",
    dur: 7.36,
    Comp: Y5,
    mode: "panel",
    caps: [
      "Lalu azan dan iqamah dikumandangkan.",
      "Shalat Subuh pun langsung",
      "dikerjakan berjamaah,",
      "tanpa menunda.",
    ],
  },
  {
    vo: "vo/seg6.mp3",
    dur: 9.04,
    Comp: Y6,
    mode: "panel",
    caps: [
      "Dari kisah ini kita belajar:",
      "jaga shalat tepat waktu,",
      "segera qadha ketika teringat,",
      "dan jangan pernah menunda.",
    ],
  },
  {
    vo: "vo/seg7.mp3",
    dur: 14.48,
    Comp: Y7,
    mode: "none",
    caps: [
      "Rasulullah shallallahu",
      "'alaihi wasallam bersabda:",
      "Barangsiapa yang lupa atau tertidur dari shalat,",
      "hendaklah ia shalat ketika ia ingat.",
      "Tidak ada tebusan baginya kecuali demikian.",
      "HR. Bukhari dan Muslim",
    ],
  },
  {
    vo: "vo/seg8.mp3",
    dur: 9.72,
    Comp: Y8,
    mode: "panel",
    caps: [
      "Shalat yang terlewat",
      "bukan akhir dari segalanya.",
      "Yang berbahaya adalah kebiasaan menunda,",
      "karena menunda membuka pintu lalai.",
    ],
  },
  {
    vo: "vo/seg9.mp3",
    dur: 9.8,
    Comp: Y9,
    mode: "panel",
    caps: [
      "Jadikan kisah ini pengingat.",
      "Jaga Subuh, jaga shalat,",
      "jangan pernah menunda.",
      "Sampai jumpa di Anakteladan28.",
    ],
  },
];

/** Hitung posisi frame seluruh segmen + jendela tiap baris caption */
const buildTimeline = () => {
  const gapF = Math.round(GAP * FPS);
  let acc = Math.round(LEAD * FPS);
  SEGMENTS.forEach((s, i) => {
    s.index = i;
    s.startF = acc;
    s.durF = Math.round(s.dur * FPS);
    s.endF = s.startF + s.durF;
    acc = s.endF + gapF;

    // jendela baris caption dibagi proporsional terhadap panjang teks
    const weights = s.caps.map((c) => Math.max(8, c.length));
    const sum = weights.reduce((a, b) => a + b, 0);
    let consumed = 0;
    s.windows = weights.map((w) => {
      const rawSt = s.startF + Math.round((consumed / sum) * s.durF);
      consumed += w;
      const rawEn = s.startF + Math.round((consumed / sum) * s.durF);
      // caption maju 3 frame agar terlihat sedikit lebih dulu dari ucapan
      const st = Math.max(s.startF, rawSt - 3);
      return { st, en: rawEn };
    });

    // jendela scene (memberi ruang crossfade)
    s.sceneIn = Math.max(0, s.startF - 8);
    s.sceneOut = s.endF + 14;
  });
  const last = SEGMENTS[SEGMENTS.length - 1];
  return last.endF + Math.round(TAIL * FPS);
};

export const TOTAL_FRAMES = buildTimeline();
export const TOTAL_DURATION = TOTAL_FRAMES / FPS;

/** Batas antar-segmen (untuk efek sapuan transisi) */
export const BOUNDARIES = SEGMENTS.slice(1).map((s) => s.startF);

/** Indeks segmen yang sedang aktif pada frame tertentu (-1 jika jeda) */
export const segmentAt = (frame) => {
  for (let i = 0; i < SEGMENTS.length; i++) {
    if (frame >= SEGMENTS[i].startF && frame < SEGMENTS[i].endF) return i;
  }
  return -1;
};

/** Indeks baris caption aktif dalam satu segmen (-1 jika di luar jendela) */
export const lineAt = (seg, frame) => {
  for (let i = 0; i < seg.windows.length; i++) {
    const w = seg.windows[i];
    if (frame >= w.st && frame < w.en) return i;
  }
  // frame terakhir segmen: tahan baris terakhir sampai habis
  if (frame >= seg.windows[seg.windows.length - 1].st) return seg.windows.length - 1;
  return -1;
};

/* ================================================================== */
/* KATA KUNCI SOROT EMAS (dipakai panel caption)                        */
/* ================================================================== */

const GOLD_WORDS = new Set([
  "rasulullah", "kesiangan", "subuh", "khaibar", "wudhu", "berwudhu",
  "azan", "iqamah", "qadha", "menunda", "shalat", "waktu", "teringat",
  "pengingat", "anakteladan28", "berjamaah", "lalai", "tebusan", "ingat",
  "belajar", "istirahat", "matahari", "dikerjakan", "panik", "menyalahkan",
  "terlewat", "peristiwa", "perjalanan", "malam", "sholat",
]);

const stripPunct = (w) => w.replace(/^[^\w]+|[^\w]+$/g, "").toLowerCase();

/* ================================================================== */
/* PANEL CAPTION BAWAH — teks besar + sorot emas + cascade per kata     */
/* ================================================================== */

export const CaptionPanel = ({ seg, frame }) => {
  const idx = lineAt(seg, frame);
  if (idx < 0) return null;

  const text = seg.caps[idx];
  const win = seg.windows[idx];
  const local = frame - win.st;
  if (local < 0) return null;

  const words = text.split(" ");
  const lineIn = EI(local, 0, 7, 0, 1);
  const lineY = EI(local, 0, 9, 34, 0);
  const lineScale = EI(local, 0, 9, 0.965, 1);

  return h(
    "div",
    {
      style: {
        position: "absolute",
        left: "50%",
        bottom: 148,
        transform: "translateX(-50%)",
        maxWidth: 960,
        minWidth: 560,
        zIndex: 40,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 13,
        pointerEvents: "none",
      },
    },
    // kicker kategori segmen (sinkron dengan VO yang sedang berjalan)
    h(
      "div",
      {
        style: {
          fontFamily: FONT.main,
          fontWeight: 800,
          fontSize: 21,
          letterSpacing: 5,
          color: rgba(PAL.gold2, 0.96),
          background: "rgba(3,13,21,.72)",
          border: `1.6px solid ${rgba(PAL.gold, 0.42)}`,
          borderRadius: 999,
          padding: "7px 21px",
          opacity: lineIn,
          transform: `translateY(${lineY * 0.55}px)`,
          boxShadow: "0 8px 22px rgba(0,0,0,.4)",
        },
      },
      SEG_CATEGORIES[seg.index] || ""
    ),
    // titik progres baris di dalam segmen
    h(
      "div",
      {
        style: {
          display: "flex",
          gap: 8,
          alignItems: "center",
          opacity: lineIn * 0.95,
          transform: `translateY(${lineY * 0.4}px)`,
        },
      },
      seg.windows.map((w, i) => {
        const state = i < idx ? "past" : i === idx ? "now" : "next";
        return h("div", {
          key: `pd-${i}`,
          style: {
            width: state === "now" ? 26 : 9,
            height: 8,
            borderRadius: 5,
            background:
              state === "now"
                ? PAL.gold2
                : state === "past"
                  ? rgba(PAL.gold, 0.6)
                  : "rgba(255,255,255,.24)",
            boxShadow: state === "now" ? `0 0 10px ${rgba(PAL.gold2, 0.7)}` : "none",
            transition: "width .2s ease-out",
          },
        });
      })
    ),
    h(
      "div",
      {
        style: {
          background: "linear-gradient(180deg, rgba(3,13,21,.82), rgba(3,13,21,.9))",
          border: `2px solid ${rgba(PAL.gold, 0.36)}`,
          ...captionAccentStyle(seg.index),
          borderRadius: 30,
          padding: "26px 40px 30px",
          boxShadow:
            "0 26px 60px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.08)",
          opacity: lineIn,
          transform: `translateY(${lineY}px) scale(${lineScale})`,
          backdropFilter: "blur(7px)",
        },
      },
      h(
        "div",
        {
          style: {
            fontFamily: FONT.main,
            fontWeight: 800,
            fontSize: 54,
            lineHeight: 1.34,
            textAlign: "center",
            color: "#ffffff",
            letterSpacing: 0.2,
            textShadow: "0 4px 18px rgba(0,0,0,.55)",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            columnGap: "0.32em",
            rowGap: "0.06em",
          },
        },
        words.map((w, i) => {
          const key = stripPunct(w);
          const isGold = GOLD_WORDS.has(key);
          const wIn = EI(local, i * 1.3, i * 1.3 + 6, 0, 1);
          return h(
            "span",
            {
              key: `${i}-${w}`,
              style: {
                display: "inline-block",
                color: isGold ? PAL.gold2 : "#ffffff",
                opacity: wIn,
                transform: `translateY(${EI(wIn, 0, 1, 16, 0)}px)`,
                textShadow: isGold
                  ? "0 0 26px rgba(245,215,138,.5), 0 3px 12px rgba(0,0,0,.5)"
                  : "0 4px 18px rgba(0,0,0,.55)",
                filter: `blur(${EI(wIn, 0, 1, 4, 0)}px)`,
              },
            },
            w
          );
        })
      )
    )
  );
};

/* ================================================================== */
/* SAPUAN TRANSISI EMAS antar segmen                                    */
/* ================================================================== */

export const Sweep = ({ frame }) => {
  let active = null;
  let accent = PAL.gold2;
  // cari batas segmen terdekat di depan frame berjalan
  for (let i = 1; i < SEGMENTS.length; i++) {
    const t = frame - (SEGMENTS[i].startF - 7);
    if (t >= 0 && t <= 17) {
      active = t / 17;
      accent = accentFor(i);
      break;
    }
  }
  if (active === null) return null;

  const x = interpolate(active, [0, 1], [-1560, 1560]);
  const glow = Math.sin(active * Math.PI);

  return h(
    "div",
    {
      style: {
        position: "absolute",
        inset: 0,
        zIndex: 60,
        overflow: "hidden",
        pointerEvents: "none",
      },
    },
    // sapuan utama bernuansa aksen segmen berikutnya
    h("div", {
      style: {
        position: "absolute",
        top: -260,
        left: x,
        width: 560,
        height: 2440,
        transform: "rotate(16deg)",
        background: `linear-gradient(90deg, ${rgba(accent, 0)} 0%, ${rgba(accent, 0.46)} 50%, ${rgba(accent, 0)} 100%)`,
        opacity: glow,
        filter: "blur(2px)",
      },
    }),
    // sapuan tipis sekunder sedikit tertinggal
    h("div", {
      style: {
        position: "absolute",
        top: -260,
        left: x + 420,
        width: 150,
        height: 2440,
        transform: "rotate(16deg)",
        background:
          "linear-gradient(90deg, rgba(255,246,230,0) 0%, rgba(255,246,230,.5) 50%, rgba(255,246,230,0) 100%)",
        opacity: glow * 0.85,
        filter: "blur(1px)",
      },
    }),
    // kilau putih lembut menyamarkan potongan scene
    h("div", {
      style: {
        position: "absolute",
        inset: 0,
        background: "#fff6e6",
        opacity: glow * 0.12,
      },
    })
  );
};

/* ================================================================== */
/* WATERMARK NAMA CHANNEL — pojok kanan atas (wajib)                    */
/* ================================================================== */

export const Watermark = ({ frame }) => {
  const inO = EI(frame, 6, 22, 0, 1);
  const shimmer = 0.55 + 0.45 * Math.sin(frame * 0.07);
  return h(
    "div",
    {
      style: {
        position: "absolute",
        top: 42,
        right: 38,
        zIndex: 78,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "11px 22px",
        borderRadius: 999,
        background: "rgba(3,13,21,.58)",
        border: `1.6px solid ${rgba(PAL.gold, 0.5)}`,
        boxShadow: `0 8px 26px rgba(0,0,0,.4), inset 0 0 18px ${rgba(PAL.gold, 0.1 * shimmer)}`,
        opacity: inO,
        transform: `translateY(${EI(inO, 0, 1, -18, 0)}px)`,
        pointerEvents: "none",
      },
    },
    h(
      "span",
      {
        style: {
          fontSize: 22,
          color: PAL.gold2,
          transform: `rotate(45deg)`,
          display: "inline-block",
          textShadow: `0 0 ${10 * shimmer}px rgba(245,215,138,.8)`,
        },
      },
      "◆"
    ),
    h(
      "span",
      {
        style: {
          fontFamily: FONT.main,
          fontWeight: 800,
          fontSize: 29,
          letterSpacing: 0.6,
          color: PAL.cream,
          textShadow: "0 2px 12px rgba(0,0,0,.6)",
        },
      },
      "Anakteladan28"
    )
  );
};

/* ================================================================== */
/* TAG SERI — pojok kiri atas                                            */
/* ================================================================== */

export const SeriesTag = ({ frame }) => {
  const inO = EI(frame, 10, 26, 0, 1);
  return h(
    "div",
    {
      style: {
        position: "absolute",
        top: 46,
        left: 38,
        zIndex: 78,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 20px",
        borderRadius: 999,
        background: "rgba(3,13,21,.5)",
        border: "1.6px solid rgba(232,182,76,.34)",
        opacity: inO,
        transform: `translateY(${EI(inO, 0, 1, -18, 0)}px)`,
        pointerEvents: "none",
      },
    },
    h(
      "span",
      {
        style: {
          fontFamily: FONT.main,
          fontWeight: 700,
          fontSize: 21,
          letterSpacing: 3.4,
          color: "rgba(255,243,221,.82)",
          whiteSpace: "nowrap",
        },
      },
      "KISAH RASULULLAH"
    ),
    h("span", { style: { fontSize: 15, color: PAL.gold2 } }, "◆")
  );
};

/* ================================================================== */
/* BINGKAI ORNAMEN + SUDUT EMAS                                         */
/* ================================================================== */

const cornerAccent = (x, y, sx, sy) =>
  h(
    "g",
    { transform: `translate(${x},${y}) scale(${sx},${sy})` },
    h("path", {
      d: "M0,64 L0,0 L64,0",
      fill: "none",
      stroke: rgba(PAL.gold, 0.55),
      strokeWidth: 3,
      strokeLinecap: "round",
    }),
    h("path", {
      d: "M0,104 L0,14 L104,14",
      fill: "none",
      stroke: rgba(PAL.gold, 0.26),
      strokeWidth: 1.6,
      strokeLinecap: "round",
    }),
    h(
      "g",
      { transform: "translate(0,0)" },
      h("rect", {
        x: -7,
        y: -7,
        width: 14,
        height: 14,
        transform: "rotate(45)",
        fill: PAL.gold,
        stroke: rgba(PAL.ink, 0.6),
        strokeWidth: 1.4,
        rx: 2,
      })
    )
  );

export const FrameBorder = ({ frame }) => {
  const inO = EI(frame, 0, 24, 0, 1);
  return h(
    "div",
    {
      style: {
        position: "absolute",
        inset: 0,
        zIndex: 74,
        pointerEvents: "none",
        opacity: inO,
      },
    },
    // garis tepi membulat
    h("div", {
      style: {
        position: "absolute",
        inset: 26,
        border: `2px solid ${rgba(PAL.gold, 0.3)}`,
        borderRadius: 26,
      },
    }),
    h(
      "svg",
      { width: W, height: H, viewBox: `0 0 ${W} ${H}`, style: { position: "absolute", inset: 0 } },
      cornerAccent(40, 40, 1, 1),
      cornerAccent(W - 40, 40, -1, 1),
      cornerAccent(40, H - 40, 1, -1),
      cornerAccent(W - 40, H - 40, -1, -1)
    )
  );
};

/* ================================================================== */
/* PROGRES DI BAWAH LAYAR                                               */
/* ================================================================== */

export const ProgressBar = ({ frame }) => {
  const p = frame / TOTAL_FRAMES;
  return h(
    "div",
    {
      style: {
        position: "absolute",
        left: 0,
        bottom: 0,
        width: "100%",
        height: 9,
        zIndex: 82,
        background: "rgba(255,255,255,.07)",
        pointerEvents: "none",
      },
    },
    h("div", {
      style: {
        width: `${Math.min(100, p * 100)}%`,
        height: "100%",
        background: `linear-gradient(90deg, ${rgba(PAL.gold, 0.55)}, ${PAL.gold2})`,
        boxShadow: `0 0 14px ${rgba(PAL.gold2, 0.65)}`,
        borderRadius: "0 6px 6px 0",
      },
    }),
    // titik penanda di ujung progres
    h("div", {
      style: {
        position: "absolute",
        left: `calc(${Math.min(100, p * 100)}% - 6px)`,
        top: -4,
        width: 12,
        height: 17,
        borderRadius: 6,
        background: PAL.gold2,
        boxShadow: `0 0 12px ${PAL.gold2}`,
      },
    }),
    // penanda batas segmen pada bar progres
    ...BOUNDARIES.map((b) =>
      h("div", {
        key: `tick-${b}`,
        style: {
          position: "absolute",
          left: `${(b / TOTAL_FRAMES) * 100}%`,
          top: 0,
          width: 2,
          height: 9,
          background: "rgba(4,16,25,.72)",
        },
      })
    )
  );
};

/* ================================================================== */
/* KARTU PENUTUP (OUTRO) — muncul setelah VO selesai                    */
/* ================================================================== */

export const Outro = ({ f }) => {
  const veil = EI(f, 0, 16, 0, 1);
  const orn = sp(f, 6, { damping: 13, stiffness: 160 });
  const nameIn = sp(f, 12, { damping: 15, stiffness: 130 });
  const ruleIn = sp(f, 26);
  const tagIn = sp(f, 32);
  const lineIn = sp(f, 46);
  const glow = 0.5 + 0.5 * Math.sin(f * 0.14);

  return h(
    "div",
    {
      style: {
        position: "absolute",
        inset: 0,
        zIndex: 46,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      },
    },
    // tirai lembut agar latar tidak terlalu ramai
    h("div", {
      style: {
        position: "absolute",
        inset: 0,
        background:
          "radial-gradient(ellipse at 50% 52%, rgba(4,16,25,.62) 0%, rgba(4,16,25,.86) 78%)",
        opacity: veil,
      },
    }),
    // ornamen belah ketupat atas
    h(
      "div",
      {
        style: {
          fontSize: 44,
          color: PAL.gold2,
          opacity: EI(orn, 0, 1, 0, 1),
          transform: `rotate(${EI(orn, 0, 1, -90, 45)}deg) scale(${EI(orn, 0, 1, 0.4, 1)})`,
          textShadow: `0 0 ${22 * glow}px rgba(245,215,138,.85)`,
          marginBottom: 30,
        },
      },
      "◆"
    ),
    // NAMA CHANNEL
    h(
      "div",
      {
        style: {
          fontFamily: FONT.main,
          fontWeight: 800,
          fontSize: 94,
          letterSpacing: -1,
          background: `linear-gradient(135deg, ${PAL.gold2} 10%, ${PAL.amber} 48%, ${PAL.gold} 90%)`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          opacity: EI(nameIn, 0, 1, 0, 1),
          transform: `translateY(${EI(nameIn, 0, 1, 60, 0)}px) scale(${EI(nameIn, 0, 1, 0.9, 1)})`,
          filter: `drop-shadow(0 10px 30px rgba(0,0,0,.55)) drop-shadow(0 0 ${18 * glow}px rgba(232,182,76,.4))`,
        },
      },
      "Anakteladan28"
    ),
    // garis emas
    h("div", {
      style: {
        width: 240 * ruleIn,
        height: 5,
        borderRadius: 4,
        marginTop: 34,
        background: `linear-gradient(90deg, transparent, ${PAL.gold}, transparent)`,
        opacity: ruleIn,
      },
    }),
    // tagline seri
    h(
      "div",
      {
        style: {
          marginTop: 30,
          fontFamily: FONT.main,
          fontWeight: 700,
          fontSize: 27,
          letterSpacing: 6,
          color: "rgba(255,243,221,.86)",
          opacity: EI(tagIn, 0, 1, 0, 1),
          transform: `translateY(${EI(tagIn, 0, 1, 24, 0)}px)`,
          textShadow: "0 3px 14px rgba(0,0,0,.55)",
        },
      },
      "KISAH · PELAJARAN · FAKTA ISLAM"
    ),
    // ajakan penutup
    h(
      "div",
      {
        style: {
          marginTop: 46,
          fontFamily: FONT.main,
          fontWeight: 800,
          fontSize: 37,
          color: PAL.gold2,
          opacity: EI(lineIn, 0, 1, 0, 1),
          transform: `translateY(${EI(lineIn, 0, 1, 30, 0)}px) scale(${EI(lineIn, 0, 1, 0.94, 1)})`,
          textShadow: "0 4px 20px rgba(0,0,0,.6)",
          textAlign: "center",
          lineHeight: 1.5,
          padding: "0 60px",
        },
      },
      "Jaga Subuh. Jaga Shalat.",
      h("br"),
      "Jangan Menunda."
    ),
    // chip kecil follow
    h(
      "div",
      {
        style: {
          marginTop: 52,
          fontFamily: FONT.main,
          fontWeight: 700,
          fontSize: 25,
          letterSpacing: 2.4,
          color: "rgba(255,243,221,.72)",
          border: `2px solid ${rgba(PAL.gold, 0.45)}`,
          borderRadius: 999,
          padding: "12px 30px",
          background: "rgba(3,13,21,.6)",
          opacity: EI(f, 56, 70, 0, 1),
          transform: `scale(${EI(sp(f, 56), 0, 1, 0.85, 1)})`,
        },
      },
      "IKUTI UNTUK KISAH BERIKUTNYA"
    )
  );
};

/* ================================================================== */
/* KOMPONEN UTAMA — merangkai seluruh lapisan video                     */
/* ================================================================== */

export const KesianganKhaibar = () => {
  const frame = useCurrentFrame();
  const p = Math.min(1, frame / TOTAL_FRAMES);
  const segIdx = segmentAt(frame);
  const seg = segIdx >= 0 ? SEGMENTS[segIdx] : null;
  const activeLine = seg ? lineAt(seg, frame) : -1;
  const lastEnd = SEGMENTS[SEGMENTS.length - 1].endF;
  const showOutro = frame >= lastEnd;

  return h(
    AbsoluteFill,
    { style: { background: PAL.ink, overflow: "hidden" } },

    /* --- latar --- */
    h(Sky, { p, f: frame }),
    h(Stars, { p, f: frame }),
    h(Constellations, { p, f: frame }),
    h(Moon, { p, f: frame }),
    h(Sun, { p, f: frame }),
    h(GodRays, { p, f: frame }),
    h(Clouds, { p, f: frame }),
    h(Girih, { p, f: frame }),
    h(Dunes, { p }),
    h(GroundPlane, { p }),
    h(DustMotes, { p, f: frame }),
    h(Texture),
    h(ShootingStars, { p, f: frame }),

    /* --- scene y1..y9 (crossfade lewat fade internal masing-masing) --- */
    SEGMENTS.map((s) => {
      if (frame < s.sceneIn || frame >= s.sceneOut) return null;
      const Comp = s.Comp;
      // kamera Ken Burns: dorongan pelan 3.5% sepanjang segmen
      const prog = Math.max(0, Math.min(1, (frame - s.startF) / s.durF));
      const kb = 1 + prog * 0.035;
      return h(
        "div",
        {
          key: `scene-${s.index}`,
          style: {
            position: "absolute",
            inset: 0,
            zIndex: 20,
            transform: `scale(${kb})`,
            transformOrigin: "50% 42%",
          },
        },
        h(Comp, {
          f: frame - s.startF,
          dur: s.durF,
          activeLine: s.index === 6 ? activeLine : 0,
        })
      );
    }),

    /* --- lapisan di atas scene --- */
    h(Vignette),

    /* --- caption panel (segmen dengan mode 'panel') --- */
    seg && seg.mode === "panel" ? h(CaptionPanel, { seg, frame }) : null,

    /* --- kartu penutup --- */
    showOutro ? h(Outro, { f: frame - lastEnd }) : null,

    /* --- transisi sapuan emas --- */
    h(Sweep, { frame }),
    h(IntroFlash, { frame }),

    /* --- chrome global --- */
    h(FrameBorder, { frame }),
    h(SeriesTag, { frame }),
    h(SegmentDots, { frame }),
    h(Watermark, { frame }),
    h(ProgressBar, { frame }),

    /* --- audio VO per segmen (sinkron dengan startF) --- */
    SEGMENTS.map((s) =>
      h(
        Sequence,
        {
          key: `audio-${s.index}`,
          from: s.startF,
          durationInFrames: s.durF + 6,
          layout: "none",
        },
        h(Audio, {
          src: staticFile(s.vo),
          volume: (lf) =>
            Math.min(1, Math.max(0, lf / 5), Math.max(0, (s.durF + 6 - lf) / 9)),
        })
      )
    )
  );
};

/* ================================================================== */
/* EKSPOR                                                               */
/* ================================================================== */

export { KesianganKhaibar as default };

/* ================================================================== */
/* KATEGORI SEGUMEN — kicker kecil di atas panel caption                */
/* ================================================================== */

export const SEG_CATEGORIES = [
  "PEMBUKA",
  "KONTEKS",
  "KEJADIAN",
  "SIKAP",
  "AMAL",
  "PELAJARAN",
  "HADIS",
  "WAWASAN",
  "PENUTUP",
];

/** Warna aksen per segmen (dipakai untuk variasi halus antar segmen) */
export const SEG_ACCENTS = [
  PAL.coral,
  PAL.gold,
  PAL.coral,
  "#7ec8ee",
  PAL.gold2,
  PAL.gold,
  PAL.gold2,
  "#ff9d86",
  PAL.gold2,
];

export const accentFor = (index) => SEG_ACCENTS[index % SEG_ACCENTS.length];

/* ================================================================== */
/* AWAN FAWAR — bergerak perlahan, makin jelas saat pagi datang         */
/* ================================================================== */

const CLOUDS = (() => {
  const rnd = mulberry(31337);
  return Array.from({ length: 8 }, (_, i) => ({
    x: rnd() * (W + 560) - 280,
    y: 220 + rnd() * 560,
    s: 0.62 + rnd() * 1.4,
    spd: (0.06 + rnd() * 0.2) * (rnd() > 0.5 ? 1 : -1),
    op: 0.3 + rnd() * 0.3,
    layer: i % 2,
  }));
})();

const CloudShape = ({ s, op, tint }) =>
  h(
    "g",
    { transform: `scale(${s})`, opacity: op },
    h("ellipse", { cx: 0, cy: 0, rx: 88, ry: 30, fill: tint }),
    h("ellipse", { cx: -60, cy: 9, rx: 52, ry: 24, fill: tint }),
    h("ellipse", { cx: 58, cy: 11, rx: 56, ry: 25, fill: tint }),
    h("ellipse", { cx: 14, cy: -23, rx: 54, ry: 26, fill: tint }),
    h("ellipse", { cx: -32, cy: -14, rx: 40, ry: 20, fill: tint }),
    h("ellipse", { cx: 44, cy: -16, rx: 34, ry: 17, fill: tint })
  );

export const Clouds = ({ p, f }) => {
  const vis = EI(p, 0.26, 0.64, 0, 1);
  if (vis <= 0.01) return null;
  const span = W + 760;
  const tintDay = "#fff3e0";
  const tintDawn = "#ffe2c4";

  return h(
    "svg",
    {
      width: W,
      height: H,
      viewBox: `0 0 ${W} ${H}`,
      style: { position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" },
      opacity: vis,
    },
    // awan-awan utama
    CLOUDS.map((c, i) => {
      let x = c.x + f * c.spd;
      x = (((x + 380) % span) + span) % span - 380;
      const y = c.y + Math.sin(f * 0.009 + i * 1.4) * 9;
      const tint = p < 0.5 ? tintDawn : tintDay;
      return h(
        "g",
        { key: i, transform: `translate(${x},${y})` },
        h(CloudShape, { s: c.s, op: c.op * (c.layer === 0 ? 1 : 0.72), tint })
      );
    }),
    // awan lapis mendatar di dekat cakrawala (tipis panjang)
    h(
      "g",
      { opacity: EI(p, 0.36, 0.78, 0, 0.55) },
      Array.from({ length: 7 }, (_, i) => {
        const x = (((i * 240 + f * 0.16) % (W + 320)) + W + 320) % (W + 320) - 160;
        const y = 770 + i * 44 + (i % 2) * 12;
        return h("ellipse", {
          key: `st${i}`,
          cx: x,
          cy: y,
          rx: 130 + (i % 3) * 46,
          ry: 6 + (i % 2) * 3,
          fill: i % 2 ? "rgba(255,236,210,.55)" : "rgba(255,224,196,.42)",
        });
      })
    )
  );
};

/* ================================================================== */
/* SINAR TUHAN (GOD RAYS) — berpusat dari matahari                      */
/* ================================================================== */

const RAY_BEAMS = (() => {
  const rnd = mulberry(2024);
  return Array.from({ length: 11 }, (_, i) => ({
    a: (i * 360) / 11 + (rnd() * 14 - 7),
    w: 54 + rnd() * 60,
    len: 980 + rnd() * 420,
    ph: rnd() * Math.PI * 2,
  }));
})();

export const GodRays = ({ p, f }) => {
  const vis = EI(p, 0.16, 0.58, 0, 0.5);
  if (vis <= 0.01) return null;
  const cy = interpolate(p, [0, 1], [1420, 560], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return h(
    "svg",
    {
      width: W,
      height: H,
      viewBox: `0 0 ${W} ${H}`,
      style: { position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" },
      opacity: vis,
    },
    h(
      "defs",
      null,
      h(
        "linearGradient",
        { id: "rayGrad", x1: "0", y1: "0", x2: "0", y2: "1" },
        h("stop", { offset: "0%", stopColor: "rgba(255,238,196,.9)" }),
        h("stop", { offset: "45%", stopColor: "rgba(255,226,170,.36)" }),
        h("stop", { offset: "100%", stopColor: "rgba(255,226,170,0)" })
      )
    ),
    RAY_BEAMS.map((r, i) => {
      const rot = r.a + Math.sin(f * 0.007 + r.ph) * 5;
      const flick = 0.5 + 0.5 * Math.sin(f * 0.045 + r.ph * 2);
      return h("path", {
        key: i,
        d: `M-26,0 L26,0 L${r.w},${r.len} L${-r.w},${r.len} Z`,
        fill: "url(#rayGrad)",
        opacity: 0.3 + 0.45 * flick,
        transform: `translate(540,${cy}) rotate(${rot})`,
      });
    })
  );
};

/* ================================================================== */
/* KONSTELASI — rantai bintang samar saat malam                        */
/* ================================================================== */

const CONSTELLATIONS = [
  [[150, 190], [232, 246], [318, 206], [396, 282]],
  [[688, 132], [764, 196], [842, 150], [918, 214]],
  [[118, 540], [196, 586], [268, 520]],
  [[612, 466], [690, 520], [762, 462], [836, 512]],
  [[430, 700], [512, 748], [596, 706]],
];

export const Constellations = ({ p, f }) => {
  const vis = EI(p, 0.1, 0.48, 1, 0);
  if (vis <= 0.01) return null;
  const breathe = 0.55 + 0.45 * Math.sin(f * 0.03);

  return h(
    "svg",
    {
      width: W,
      height: H,
      viewBox: `0 0 ${W} ${H}`,
      style: { position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none" },
      opacity: vis * (0.55 + breathe * 0.45),
    },
    CONSTELLATIONS.map((chain, i) =>
      h(
        React.Fragment,
        { key: i },
        h("polyline", {
          points: chain.map((pt) => pt.join(",")).join(" "),
          fill: "none",
          stroke: "rgba(206,226,255,.34)",
          strokeWidth: 1.5,
          strokeLinejoin: "round",
        }),
        chain.map((pt, j) =>
          h("circle", {
            key: `${i}-${j}`,
            cx: pt[0],
            cy: pt[1],
            r: j === 0 ? 4 : 3.2,
            fill: "#eaf3ff",
            opacity: 0.7 + 0.3 * Math.sin(f * 0.05 + i + j),
          })
        )
      )
    )
  );
};

/* ================================================================== */
/* PENANDA POSISI CERITA — sembilan titik di tepi kiri                 */
/* ================================================================== */

export const SegmentDots = ({ frame }) => {
  const cur = segmentAt(frame);
  const inO = EI(frame, 30, 54, 0, 1);

  return h(
    "div",
    {
      style: {
        position: "absolute",
        left: 36,
        top: "50%",
        transform: "translateY(-50%)",
        zIndex: 78,
        display: "flex",
        flexDirection: "column",
        gap: 15,
        alignItems: "flex-start",
        opacity: inO * 0.9,
        pointerEvents: "none",
      },
    },
    SEGMENTS.map((s, i) => {
      const done = frame >= s.endF;
      const active = i === cur;
      const width = active ? 30 : done ? 15 : 11;
      return h("div", {
        key: i,
        style: {
          width,
          height: active ? 11 : 11,
          borderRadius: 7,
          background: active
            ? PAL.gold2
            : done
              ? rgba(PAL.gold, 0.62)
              : "rgba(255,255,255,.26)",
          boxShadow: active ? `0 0 13px ${rgba(PAL.gold2, 0.85)}` : "none",
          transition: "width .25s ease-out, background .25s ease-out",
          alignSelf: "flex-start",
        },
      });
    })
  );
};

/* ================================================================== */
/* TEKSTUR DIAGONAL HALUS — memberi kedalaman pada bidang datar         */
/* ================================================================== */

export const Texture = () =>
  h("div", {
    style: {
      position: "absolute",
      inset: 0,
      zIndex: 9,
      pointerEvents: "none",
      opacity: 0.05,
      mixBlendMode: "overlay",
      backgroundImage:
        "repeating-linear-gradient(45deg, rgba(255,255,255,.55) 0 1px, rgba(0,0,0,0) 1px 5px)",
    },
  });

/* ================================================================== */
/* SOROT KATA PADA CAPTION — dipakai panel untuk aksen tambahan         */
/* ================================================================== */

/** Balik warna latar caption mengikuti aksen segmen (variasi visual) */
export const captionAccentStyle = (index) => ({
  borderTop: `3px solid ${accentFor(index)}`,
});


/* ================================================================== */
/* METEOR MALAM — sesekali melintas saat langit masih gelap            */
/* ================================================================== */

export const ShootingStars = ({ p, f }) => {
  const vis = EI(p, 0.04, 0.42, 1, 0);
  if (vis <= 0.01) return null;

  const cycle = 210;
  const idx = Math.floor(f / cycle);
  const local = f % cycle;
  const trigger = (idx * 7919) % 10;
  if (local >= 34 || trigger >= 4) return null;

  const t = local / 34;
  const x0 = 120 + ((idx * 337) % 660);
  const y0 = 110 + ((idx * 149) % 280);
  const x = x0 + t * 460;
  const y = y0 + t * 230;
  const op = Math.sin(t * Math.PI) * vis;

  return h(
    "svg",
    {
      width: W,
      height: H,
      viewBox: `0 0 ${W} ${H}`,
      style: { position: "absolute", inset: 0, zIndex: 8, pointerEvents: "none" },
    },
    h("defs", null,
      h(
        "linearGradient",
        { id: "meteorGrad", x1: "0", y1: "0", x2: "1", y2: "1" },
        h("stop", { offset: "0%", stopColor: "rgba(255,255,255,0)" }),
        h("stop", { offset: "100%", stopColor: "rgba(255,255,255,.95)" })
      )
    ),
    h("path", {
      d: `M${x - 150},${y - 75} L${x},${y}`,
      stroke: "url(#meteorGrad)",
      strokeWidth: 4,
      strokeLinecap: "round",
      fill: "none",
      opacity: op,
    }),
    h("circle", { cx: x, cy: y, r: 4.4, fill: "#ffffff", opacity: op }),
    h("circle", { cx: x, cy: y, r: 11, fill: "rgba(255,255,255,.35)", opacity: op })
  );
};

/* ================================================================== */
/* KILAU PEMBUKA — kilatan cahaya fajar di detik pertama               */
/* ================================================================== */

export const IntroFlash = ({ frame }) => {
  if (frame > 20) return null;
  const flash =
    frame < 7
      ? EI(frame, 0, 7, 0.68, 0.14)
      : EI(frame, 7, 20, 0.14, 0);
  const ring = EI(frame, 0, 20, 0.5, 0);

  return h(
    "div",
    {
      style: {
        position: "absolute",
        inset: 0,
        zIndex: 70,
        pointerEvents: "none",
      },
    },
    h("div", {
      style: {
        position: "absolute",
        inset: 0,
        background: `radial-gradient(circle at 50% 40%, rgba(255,246,228,${flash}) 0%, rgba(246,169,74,${flash * 0.5}) 42%, rgba(4,16,25,0) 76%)`,
      },
    }),
    h("div", {
      style: {
        position: "absolute",
        left: "50%",
        top: "40%",
        width: 300 + (1 - ring) * 1600,
        height: 300 + (1 - ring) * 1600,
        marginLeft: -(300 + (1 - ring) * 800),
        marginTop: -(300 + (1 - ring) * 800),
        borderRadius: "50%",
        border: `3px solid rgba(245,215,138,${ring * 0.7})`,
      },
    })
  );
};
