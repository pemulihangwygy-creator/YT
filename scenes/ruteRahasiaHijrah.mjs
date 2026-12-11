import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import timelineData from "../src/generated/timeline.json";
import { EPISODE } from "../src/script.mjs";
import sceneY1 from "./y1.mjs";
import sceneY2 from "./y2.mjs";
import sceneY3 from "./y3.mjs";
import sceneY4 from "./y4.mjs";
import sceneY5 from "./y5.mjs";
import sceneY6 from "./y6.mjs";
import sceneY7 from "./y7.mjs";
import sceneY8 from "./y8.mjs";
import sceneY9 from "./y9.mjs";

const h = React.createElement;

export const TIMELINE = timelineData;

export const PAL = {
  paper: "#F4EFE3",
  paperLight: "#FBF8F1",
  paperDeep: "#E9E0CC",
  paperEdge: "#D8C9AC",
  paperShade: "#C8B791",
  ink: "#1C2A30",
  inkSoft: "#3D5058",
  inkFaint: "#6E7F85",
  hairline: "#A9B2A9",
  verdigris: "#1C776F",
  verdigrisDeep: "#11514D",
  verdigrisMid: "#4E968D",
  verdigrisPale: "#CFE2DC",
  seaFoam: "#E2EEEA",
  seaDeep: "#9FC5BD",
  terra: "#BC4B35",
  terraDeep: "#8C3223",
  terraMid: "#D37A63",
  terraPale: "#F2DCD4",
  olive: "#687949",
  oliveDeep: "#46562E",
  olivePale: "#DFE5CD",
  brass: "#A97F35",
  brassDeep: "#7C5A21",
  brassPale: "#ECDFC0",
  leather: "#8B5C3C",
  leatherDeep: "#5B3A24",
  leatherLight: "#B8845C",
  camel: "#CBA577",
  camelShade: "#A77F53",
  camelLight: "#E5CCAA",
  stone: "#CCC4B2",
  stoneMid: "#ABA28D",
  stoneDeep: "#847B68",
  stoneDark: "#4B4B43",
  cave: "#222B2E",
  caveMid: "#344045",
  nightInk: "#243745",
  milk: "#FFFDF6",
  ember: "#C25A33",
  goldLeaf: "#C6A15B",
  white: "#FFFFFF",
  black: "#101719",
};

export const FONT = {
  serif: '"Newsreader", Georgia, "Times New Roman", serif',
  sans: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, monospace',
  arabic: '"Amiri", "Traditional Arabic", serif',
};

export const LAY = { W: 1080, H: 1920, padX: 44, artTop: 116, artBottom: 1452, capTop: 1472, capBottom: 1706, safeBottom: 220 };

const TAU = Math.PI * 2;

export function clamp(v, lo = 0, hi = 1) {
  return Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : lo));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function inv(a, b, v) {
  if (a === b) return v >= b ? 1 : 0;
  return clamp((v - a) / (b - a));
}

export function smooth(t) {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
}

export function easeOut(t) {
  const x = clamp(t);
  return 1 - Math.pow(1 - x, 3);
}

export function easeInOut(t) {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeBack(t) {
  const x = clamp(t);
  const c1 = 1.35;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function prog(frame, start, dur = 18, fn = easeOut) {
  return fn(inv(start, start + Math.max(1, dur), frame));
}

export function spring(frame, start, stiffness = 0.16, damping = 0.72) {
  const t = Math.max(0, frame - start);
  if (t <= 0) return 0;
  const omega = stiffness * 10;
  const decay = Math.exp(-damping * omega * (t / 30) * 3.2);
  return clamp(1 - decay * Math.cos(omega * (t / 30) * Math.PI), 0, 1.12);
}

export function pulse(frame, start, dur = 24) {
  const t = inv(start, start + dur, frame);
  return Math.sin(t * Math.PI);
}

export function rng(seed = 1) {
  let a = Math.floor(seed) >>> 0 || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function vnoise(seed, x) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), u) * 2 - 1;
}

export function fbm(seed, x) {
  return ( vnoise(seed, x) * 0.55 + vnoise(seed + 7, x * 2.03) * 0.27 + vnoise(seed + 19, x * 4.11) * 0.13 + vnoise(seed + 31, x * 8.07) * 0.05 );
}

const NAMED = { white: [255, 255, 255, 1], black: [0, 0, 0, 1], transparent: [0, 0, 0, 0], none: [0, 0, 0, 0] };

export function parseColor(input) {
  if (Array.isArray(input)) {
    return [input[0] || 0, input[1] || 0, input[2] || 0, input[3] ?? 1];
  }
  if (typeof input !== "string") return [28, 42, 48, 1];
  const s = input.trim().toLowerCase();
  if (NAMED[s]) return NAMED[s].slice();
  if (s[0] === "#") {
    const hex = s.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      const a = hex.length === 4 ? parseInt(hex[3] + hex[3], 16) / 255 : 1;
      if ([r, g, b, a].every(Number.isFinite)) return [r, g, b, a];
    }
    if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
      if ([r, g, b, a].every(Number.isFinite)) return [r, g, b, a];
    }
  }
  const m = s.match( /rgba?\(\s*([0-9.]+)%?\s*[, ]\s*([0-9.]+)%?\s*[, ]\s*([0-9.]+)%?(?:\s*[,/]\s*([0-9.]+%?))?\s*\)/ );
  if (m) {
    const conv = (raw) => (raw.includes("%") ? parseFloat(raw) * 2.55 : parseFloat(raw));
    const r = clamp(conv(m[1]), 0, 255);
    const g = clamp(conv(m[2]), 0, 255);
    const b = clamp(conv(m[3]), 0, 255);
    const a = m[4] === undefined ? 1 : m[4].includes("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    if ([r, g, b, a].every(Number.isFinite)) return [r, g, b, clamp(a, 0, 1)];
  }
  return [28, 42, 48, 1];
}

export function rgba(input, alphaOverride) {
  const [r, g, b, a] = parseColor(input);
  const al = alphaOverride === undefined ? a : clamp(alphaOverride);
  return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${Math.round(al * 1000) / 1000})`;
}

export function mixColor(a, b, t) {
  const ca = parseColor(a);
  const cb = parseColor(b);
  const k = clamp(t);
  return rgba([lerp(ca[0], cb[0], k), lerp(ca[1], cb[1], k), lerp(ca[2], cb[2], k), lerp(ca[3], cb[3], k)]);
}

export function shade(c, amt) {
  return amt >= 0 ? mixColor(c, PAL.paperLight, amt) : mixColor(c, PAL.black, -amt);
}

export function toneColor(tone) {
  if (tone === "terra") return PAL.terra;
  if (tone === "olive") return PAL.olive;
  if (tone === "brass") return PAL.brass;
  if (tone === "ink") return PAL.inkSoft;
  return PAL.verdigris;
}

export function tonePale(tone) {
  if (tone === "terra") return PAL.terraPale;
  if (tone === "olive") return PAL.olivePale;
  if (tone === "brass") return PAL.brassPale;
  if (tone === "ink") return PAL.paperDeep;
  return PAL.verdigrisPale;
}

export function fmt(n) {
  return Math.round(n * 100) / 100;
}

export function ptsToLine(points, close = false) {
  if (!points || !points.length) return "";
  let d = `M ${fmt(points[0][0])} ${fmt(points[0][1])}`;
  for (let i = 1; i < points.length; i += 1) {
    d += ` L ${fmt(points[i][0])} ${fmt(points[i][1])}`;
  }
  if (close) d += " Z";
  return d;
}

export function smoothPath(points, close = false, tension = 0.5) {
  if (!points || points.length < 2) return ptsToLine(points, close);
  const n = points.length;
  const get = (i) => {
    if (close) return points[(i + n) % n];
    return points[Math.max(0, Math.min(n - 1, i))];
  };
  let d = `M ${fmt(points[0][0])} ${fmt(points[0][1])}`;
  const last = close ? n : n - 1;
  for (let i = 0; i < last; i += 1) {
    const p0 = get(i - 1);
    const p1 = get(i);
    const p2 = get(i + 1);
    const p3 = get(i + 2);
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * tension * 2;
    const c1y = p1[1] + ((p2[1] - p0[1]) / 6) * tension * 2;
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * tension * 2;
    const c2y = p2[1] - ((p3[1] - p1[1]) / 6) * tension * 2;
    d += ` C ${fmt(c1x)} ${fmt(c1y)}, ${fmt(c2x)} ${fmt(c2y)}, ${fmt(p2[0])} ${fmt(p2[1])}`;
  }
  if (close) d += " Z";
  return d;
}

export function polarLoop(cx, cy, rx, ry, seed, amp = 0.08, steps = 72) {
  const pts = [];
  for (let i = 0; i < steps; i += 1) {
    const a = (i / steps) * TAU;
    const w =
      Math.sin(a * 2 + seed * 0.7) * 0.45 +
      Math.cos(a * 3 - seed * 0.4) * 0.3 +
      Math.sin(a * 5 + seed * 1.3) * 0.16 +
      fbm(seed, i * 0.11) * 0.35;
    const k = 1 + w * amp;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smoothPath(pts, true, 0.5);
}

export function pointAlong(points, t) {
  if (!points.length) return { x: 0, y: 0, angle: 0 };
  if (points.length === 1) return { x: points[0][0], y: points[0][1], angle: 0 };
  const lens = [];
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    const dx = points[i][0] - points[i - 1][0];
    const dy = points[i][1] - points[i - 1][1];
    const l = Math.hypot(dx, dy);
    lens.push(l);
    total += l;
  }
  let target = clamp(t) * total;
  for (let i = 0; i < lens.length; i += 1) {
    if (target <= lens[i] || i === lens.length - 1) {
      const k = lens[i] ? clamp(target / lens[i]) : 0;
      const a = points[i];
      const b = points[i + 1];
      return {
        x: lerp(a[0], b[0], k),
        y: lerp(a[1], b[1], k),
        angle: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI,
      };
    }
    target -= lens[i];
  }
  const p = points[points.length - 1];
  return { x: p[0], y: p[1], angle: 0 };
}

export function subPath(points, t) {
  if (t >= 1) return smoothPath(points, false, 0.35);
  if (t <= 0) return "";
  const out = [points[0]];
  const steps = Math.max(2, points.length - 1);
  const exact = clamp(t) * steps;
  for (let i = 1; i <= Math.floor(exact) && i < points.length; i += 1) out.push(points[i]);
  const p = pointAlong(points, t);
  out.push([p.x, p.y]);
  return smoothPath(out, false, 0.35);
}

export function arcPath(cx, cy, r, a0, a1) {
  const x0 = cx + Math.cos(a0) * r;
  const y0 = cy + Math.sin(a0) * r;
  const x1 = cx + Math.cos(a1) * r;
  const y1 = cy + Math.sin(a1) * r;
  const large = Math.abs(a1 - a0) > Math.PI ? 1 : 0;
  const sweep = a1 > a0 ? 1 : 0;
  return `M ${fmt(x0)} ${fmt(y0)} A ${fmt(r)} ${fmt(r)} 0 ${large} ${sweep} ${fmt(x1)} ${fmt(y1)}`;
}

export function Svg(props) {
  const {
    x = 0,
    y = 0,
    w = LAY.W,
    h: height = LAY.H,
    viewBox,
    scale = 1,
    rotate = 0,
    opacity = 1,
    flip = false,
    children,
    style = {},
  } = props;
  return h(
    "svg",
    {
      width: w,
      height: height,
      viewBox: viewBox || `0 0 ${w} ${height}`,
      style: {
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: height,
        overflow: "visible",
        opacity,
        transform: `translate(${rotate || scale !== 1 || flip ? 0 : 0}px, 0px) rotate(${rotate}deg) scale(${flip ? -scale : scale}, ${scale})`,
        transformOrigin: "center center",
        pointerEvents: "none",
        ...style,
      },
    },
    children,
  );
}

export function Group(props) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    rotate = 0,
    originX = 0,
    originY = 0,
    opacity = 1,
    flip = false,
    children,
    clip,
    dash,
  } = props;
  const sx = flip ? -scale : scale;
  return h(
    "g",
    {
      transform: `translate(${fmt(x)} ${fmt(y)}) rotate(${fmt(rotate)} ${fmt(originX)} ${fmt(originY)}) translate(${fmt(originX)} ${fmt(originY)}) scale(${fmt(sx)} ${fmt(scale)}) translate(${fmt(-originX)} ${fmt(-originY)})`,
      opacity: clamp(opacity),
      clipPath: clip ? `url(#${clip})` : undefined,
      strokeDasharray: dash,
    },
    children,
  );
}

export function Txt(props) {
  const {
    x = 0,
    y = 0,
    size = 22,
    fill = PAL.ink,
    weight = 600,
    family = FONT.sans,
    anchor = "start",
    spacing = 0,
    italic = false,
    opacity = 1,
    rotate = 0,
    children,
    style = {},
  } = props;
  return h(
    "text",
    {
      x: fmt(x),
      y: fmt(y),
      fill,
      fontSize: size,
      fontWeight: weight,
      fontFamily: family,
      textAnchor: anchor,
      letterSpacing: spacing,
      fontStyle: italic ? "italic" : "normal",
      opacity: clamp(opacity),
      transform: rotate ? `rotate(${fmt(rotate)} ${fmt(x)} ${fmt(y)})` : undefined,
      style: { whiteSpace: "pre", ...style },
    },
    children,
  );
}

export function AtlasDefs() {
  const fibers = [];
  const r = rng(2841);
  for (let i = 0; i < 46; i += 1) {
    const x = r() * 180;
    const y = r() * 180;
    const len = 6 + r() * 22;
    const ang = (r() - 0.5) * 1.2;
    fibers.push(
      h("line", {
        key: `fb${i}`,
        x1: fmt(x),
        y1: fmt(y),
        x2: fmt(x + Math.cos(ang) * len),
        y2: fmt(y + Math.sin(ang) * len),
        stroke: i % 3 === 0 ? PAL.paperShade : PAL.inkSoft,
        strokeWidth: 0.55,
        opacity: i % 3 === 0 ? 0.32 : 0.1,
        strokeLinecap: "round",
      }),
    );
  }
  const specks = [];
  for (let i = 0; i < 22; i += 1) {
    specks.push(h("circle", { key: `sp${i}`, cx: fmt(r() * 180), cy: fmt(r() * 180), r: fmt(0.4 + r() * 0.7), fill: PAL.paperShade, opacity: 0.35 }));
  }

  function hatchPattern(id, color, spacing, angle, width, cross) {
    return h(
      "pattern",
      { id, width: spacing, height: spacing, patternUnits: "userSpaceOnUse", patternTransform: `rotate(${angle})` },
      h("line", { x1: 0, y1: 0, x2: 0, y2: spacing, stroke: color, strokeWidth: width, opacity: 0.55 }),
      cross
        ? h("line", { x1: 0, y1: 0, x2: spacing, y2: 0, stroke: color, strokeWidth: width * 0.8, opacity: 0.35 })
        : null,
    );
  }

  function marker(id, color, size = 8) {
    return h(
      "marker",
      { id, viewBox: "0 0 10 10", refX: 8.5, refY: 5, markerWidth: size, markerHeight: size, orient: "auto-start-reverse", markerUnits: "userSpaceOnUse" },
      h("path", { d: "M 0.8 1.2 L 9 5 L 0.8 8.8 L 3.1 5 Z", fill: color }),
    );
  }

  return h(
    "svg",
    { width: 0, height: 0, "aria-hidden": true, style: { position: "absolute", left: 0, top: 0, width: 0, height: 0, overflow: "hidden", pointerEvents: "none" } },
    h(
      "defs",
      null,
      h( "pattern", { id: "paperFiber", width: 180, height: 180, patternUnits: "userSpaceOnUse" }, ...fibers, ...specks ),
      hatchPattern("hatchInk", PAL.inkSoft, 7, 38, 0.85, false),
      hatchPattern("hatchFine", PAL.inkSoft, 4.5, -42, 0.65, false),
      hatchPattern("crossStone", PAL.stoneDark, 9, 35, 0.75, true),
      hatchPattern("hatchTerra", PAL.terra, 8, -40, 1.1, false),
      hatchPattern("hatchVerdigris", PAL.verdigris, 8, 42, 1.05, false),
      hatchPattern("hatchOlive", PAL.oliveDeep, 6, -30, 0.8, false),
      hatchPattern("hatchBrass", PAL.brassDeep, 6, 45, 0.75, false),
      hatchPattern("robeWeave", PAL.inkSoft, 5, 90, 0.45, true),
      hatchPattern("leatherHatch", PAL.leatherDeep, 6, 25, 0.7, false),
      h(
        "pattern",
        { id: "beltWeave", width: 12, height: 8, patternUnits: "userSpaceOnUse" },
        h("rect", { width: 12, height: 8, fill: PAL.terra }),
        h("rect", { x: 0, y: 0, width: 6, height: 4, fill: PAL.brassPale, opacity: 0.85 }),
        h("rect", { x: 6, y: 4, width: 6, height: 4, fill: PAL.brassPale, opacity: 0.85 }),
        h("line", { x1: 0, y1: 4, x2: 12, y2: 4, stroke: PAL.terraDeep, strokeWidth: 0.6, opacity: 0.6 }),
      ),
      h(
        "pattern",
        { id: "blanketWeave", width: 14, height: 14, patternUnits: "userSpaceOnUse" },
        h("rect", { width: 14, height: 14, fill: PAL.verdigrisDeep }),
        h("path", { d: "M 7 1 L 13 7 L 7 13 L 1 7 Z", fill: "none", stroke: PAL.brassPale, strokeWidth: 1.1, opacity: 0.85 }),
        h("circle", { cx: 7, cy: 7, r: 1.3, fill: PAL.terraPale }),
      ),
      h(
        "pattern",
        { id: "waterTicks", width: 34, height: 18, patternUnits: "userSpaceOnUse" },
        h("path", { d: "M 2 9 Q 10 5 18 9 T 32 9", fill: "none", stroke: PAL.verdigrisMid, strokeWidth: 0.9, opacity: 0.5 }),
      ),
      h(
        "pattern",
        { id: "stippleSand", width: 22, height: 22, patternUnits: "userSpaceOnUse" },
        h("circle", { cx: 4, cy: 6, r: 0.9, fill: PAL.leatherDeep, opacity: 0.35 }),
        h("circle", { cx: 15, cy: 3, r: 0.7, fill: PAL.leatherDeep, opacity: 0.28 }),
        h("circle", { cx: 11, cy: 15, r: 0.85, fill: PAL.leatherDeep, opacity: 0.32 }),
        h("circle", { cx: 19, cy: 19, r: 0.6, fill: PAL.leatherDeep, opacity: 0.25 }),
      ),
      h(
        "linearGradient",
        { id: "paperWash", x1: "0", y1: "0", x2: "0.85", y2: "1" },
        h("stop", { offset: "0%", stopColor: PAL.paperLight }),
        h("stop", { offset: "48%", stopColor: PAL.paper }),
        h("stop", { offset: "100%", stopColor: PAL.paperDeep }),
      ),
      h(
        "radialGradient",
        { id: "folioVignette", cx: "50%", cy: "42%", r: "72%" },
        h("stop", { offset: "55%", stopColor: PAL.paperShade, stopOpacity: 0 }),
        h("stop", { offset: "100%", stopColor: PAL.paperShade, stopOpacity: 0.42 }),
      ),
      h(
        "linearGradient",
        { id: "seaGrad", x1: "0", y1: "0", x2: "1", y2: "0" },
        h("stop", { offset: "0%", stopColor: PAL.verdigrisPale }),
        h("stop", { offset: "75%", stopColor: PAL.seaFoam }),
        h("stop", { offset: "100%", stopColor: PAL.seaFoam, stopOpacity: 0.25 }),
      ),
      h(
        "linearGradient",
        { id: "stoneFace", x1: "0", y1: "0", x2: "0.4", y2: "1" },
        h("stop", { offset: "0%", stopColor: shade(PAL.stone, 0.28) }),
        h("stop", { offset: "55%", stopColor: PAL.stone }),
        h("stop", { offset: "100%", stopColor: PAL.stoneMid }),
      ),
      h(
        "linearGradient",
        { id: "caveDepth", x1: "0", y1: "0", x2: "0", y2: "1" },
        h("stop", { offset: "0%", stopColor: PAL.cave }),
        h("stop", { offset: "70%", stopColor: PAL.caveMid }),
        h("stop", { offset: "100%", stopColor: shade(PAL.caveMid, 0.2) }),
      ),
      h(
        "linearGradient",
        { id: "camelCoat", x1: "0", y1: "0", x2: "0.2", y2: "1" },
        h("stop", { offset: "0%", stopColor: PAL.camelLight }),
        h("stop", { offset: "55%", stopColor: PAL.camel }),
        h("stop", { offset: "100%", stopColor: PAL.camelShade }),
      ),
      h(
        "linearGradient",
        { id: "brassFace", x1: "0", y1: "0", x2: "1", y2: "1" },
        h("stop", { offset: "0%", stopColor: PAL.brassPale }),
        h("stop", { offset: "50%", stopColor: PAL.goldLeaf }),
        h("stop", { offset: "100%", stopColor: PAL.brass }),
      ),
      h(
        "radialGradient",
        { id: "emberGlow", cx: "50%", cy: "50%", r: "50%" },
        h("stop", { offset: "0%", stopColor: PAL.ember, stopOpacity: 0.55 }),
        h("stop", { offset: "100%", stopColor: PAL.ember, stopOpacity: 0 }),
      ),
      h(
        "radialGradient",
        { id: "calmWash", cx: "68%", cy: "55%", r: "60%" },
        h("stop", { offset: "0%", stopColor: PAL.verdigrisPale, stopOpacity: 0.7 }),
        h("stop", { offset: "100%", stopColor: PAL.verdigrisPale, stopOpacity: 0 }),
      ),
      marker("arrInk", PAL.ink, 10),
      marker("arrVerdigris", PAL.verdigris, 11),
      marker("arrTerra", PAL.terra, 11),
      marker("arrOlive", PAL.olive, 10),
      marker("arrBrass", PAL.brass, 10),
      marker("arrPaper", PAL.paperLight, 10),
    ),
  );
}

export function RegistrationCross({ x, y, size = 9, color = PAL.inkFaint, opacity = 0.75 }) {
  return h(
    Group,
    { opacity },
    h("line", { x1: x - size, y1: y, x2: x + size, y2: y, stroke: color, strokeWidth: 0.9 }),
    h("line", { x1: x, y1: y - size, x2: x, y2: y + size, stroke: color, strokeWidth: 0.9 }),
    h("circle", { cx: x, cy: y, r: size * 0.45, fill: "none", stroke: color, strokeWidth: 0.7 }),
  );
}

export function DeckleFrame({ plateNo = "01", tone = "verdigris" }) {
  const accent = toneColor(tone);
  const ticksTop = [];
  const ticksLeft = [];
  for (let i = 0; i <= 24; i += 1) {
    const x = 52 + (i / 24) * (LAY.W - 104);
    const major = i % 4 === 0;
    ticksTop.push(h("line", { key: `tt${i}`, x1: fmt(x), y1: 92, x2: fmt(x), y2: major ? 102 : 98, stroke: PAL.inkFaint, strokeWidth: major ? 1 : 0.65, opacity: 0.7 }));
    if (major && i > 0 && i < 24) {
      ticksTop.push(h(Txt, { key: `ttl${i}`, x, y: 88, size: 9.5, family: FONT.mono, weight: 500, fill: PAL.inkFaint, anchor: "middle", children: String(i * 2).padStart(2, "0") }));
    }
  }
  for (let i = 0; i <= 30; i += 1) {
    const y = 116 + (i / 30) * 1730;
    const major = i % 5 === 0;
    ticksLeft.push(h("line", { key: `tl${i}`, x1: 26, y1: fmt(y), x2: major ? 37 : 32, y2: fmt(y), stroke: PAL.inkFaint, strokeWidth: major ? 1 : 0.65, opacity: 0.65 }));
  }
  return h(
    Group,
    null,
    h("rect", { x: 18, y: 18, width: LAY.W - 36, height: LAY.H - 36, rx: 6, fill: "none", stroke: PAL.paperEdge, strokeWidth: 5 }),
    h("rect", { x: 25, y: 25, width: LAY.W - 50, height: LAY.H - 50, rx: 3, fill: "none", stroke: PAL.inkSoft, strokeWidth: 1.1, opacity: 0.75 }),
    h("rect", { x: 40, y: 106, width: LAY.W - 80, height: LAY.H - 148, fill: "none", stroke: PAL.hairline, strokeWidth: 0.8, opacity: 0.8 }),
    h("line", { x1: 40, y1: 106, x2: LAY.W - 40, y2: 106, stroke: PAL.inkSoft, strokeWidth: 1 }),
    h("line", { x1: 40, y1: 110, x2: LAY.W - 40, y2: 110, stroke: accent, strokeWidth: 1.4, opacity: 0.8 }),
    ...ticksTop,
    ...ticksLeft,
    h(RegistrationCross, { x: 40, y: 106, size: 7 }),
    h(RegistrationCross, { x: LAY.W - 40, y: 106, size: 7 }),
    h(RegistrationCross, { x: 40, y: LAY.H - 42, size: 7 }),
    h(RegistrationCross, { x: LAY.W - 40, y: LAY.H - 42, size: 7 }),
    h(RegistrationCross, { x: LAY.W / 2, y: 1868, size: 6, opacity: 0.45 }),
  );
}

export function PaperStage({ children, tone = "verdigris", wash = null }) {
  return h(
    AbsoluteFill,
    { style: { backgroundColor: PAL.paper } },
    h(
      Svg,
      { x: 0, y: 0, w: LAY.W, h: LAY.H },
      h("rect", { x: 0, y: 0, width: LAY.W, height: LAY.H, fill: "url(#paperWash)" }),
      wash
        ? h("rect", { x: 0, y: 0, width: LAY.W, height: LAY.H, fill: wash.color, opacity: wash.opacity ?? 0.12 })
        : null,
      h("rect", { x: 0, y: 0, width: LAY.W, height: LAY.H, fill: "url(#paperFiber)", opacity: 0.85 }),
      h("rect", { x: 0, y: 0, width: LAY.W, height: LAY.H, fill: "url(#folioVignette)" }),
      h("line", { x1: 58, y1: 112, x2: 64, y2: 1870, stroke: PAL.paperShade, strokeWidth: 1.2, opacity: 0.22 }),
      h(DeckleFrame, { tone }),
    ),
    children,
  );
}

export function Watermark() {
  return h(
    "div",
    {
      style: {
        position: "absolute",
        top: 32,
        right: 34,
        height: 54,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "0 16px 0 11px",
        background: rgba(PAL.paperLight, 0.96),
        border: `1.5px solid ${PAL.ink}`,
        boxShadow: `3px 3px 0 ${rgba(PAL.ink, 0.12)}`,
        borderRadius: 3,
        zIndex: 80,
      },
    },
    h(
      "svg",
      { width: 30, height: 30, viewBox: "0 0 30 30", style: { flex: "0 0 auto" } },
      h("rect", { x: 1.5, y: 1.5, width: 27, height: 27, fill: PAL.verdigrisDeep, rx: 2 }),
      h("path", { d: "M 15 4 L 18 12 L 26 15 L 18 18 L 15 26 L 12 18 L 4 15 L 12 12 Z", fill: PAL.brassPale }),
      h("path", { d: "M 15 8 L 16.4 13.6 L 22 15 L 16.4 16.4 L 15 22 L 13.6 16.4 L 8 15 L 13.6 13.6 Z", fill: PAL.terra }),
      h("circle", { cx: 15, cy: 15, r: 2.1, fill: PAL.paperLight }),
    ),
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", lineHeight: 1.05 } },
      h( "span", { style: { fontFamily: FONT.sans, fontWeight: 800, fontSize: 21, letterSpacing: -0.3, color: PAL.ink } }, "Anakteladan28" ),
      h( "span", { style: { fontFamily: FONT.mono, fontWeight: 500, fontSize: 9.5, letterSpacing: 1.8, color: PAL.verdigrisDeep, marginTop: 4 } }, "ATLAS SIRAH · FAKTA & HADIS" ),
    ),
  );
}

export function ChapterHeader({ seg, local, activeIndex }) {
  const accent = toneColor(seg ? seg.accent : "verdigris");
  const numeral = seg ? seg.numeral : "I";
  const kicker = seg ? seg.kicker : EPISODE.code;
  const total = TIMELINE.segments.length;
  const idx = seg ? seg.index : activeIndex;
  const tabs = [];
  for (let i = 0; i < total; i += 1) {
    const on = i <= idx;
    tabs.push(h("rect", { key: `tab${i}`, x: 46 + i * 23, y: 78, width: 17, height: 3, fill: on ? accent : PAL.hairline, opacity: on ? 0.95 : 0.55 }));
  }
  return h(
    Svg,
    { x: 0, y: 0, w: LAY.W, h: 112, style: { zIndex: 75 } },
    h("rect", { x: 36, y: 32, width: 52, height: 54, rx: 2, fill: accent, stroke: PAL.ink, strokeWidth: 1 }),
    h(Txt, { x: 62, y: 66, size: 24, family: FONT.serif, weight: 700, fill: PAL.paperLight, anchor: "middle", children: numeral }),
    h(Txt, { x: 99, y: 53, size: 16.5, weight: 800, fill: PAL.ink, spacing: 1.6, children: kicker }),
    h(Txt, {
      x: 99,
      y: 71,
      size: 10.5,
      family: FONT.mono,
      weight: 500,
      fill: PAL.inkFaint,
      spacing: 0.6,
      children: `${EPISODE.code} · LEMBAR ${String(idx + 1).padStart(2, "0")}/${String(total).padStart(2, "0")}`,
    }),
    ...tabs,
  );
}

export function FolioFooter({ seg, frame }) {
  const progress = clamp(frame / Math.max(1, TIMELINE.totalFrames - 1));
  const src = seg ? seg.source : "Bukhari 3905 · 2264 · 2979 · 3907 · 3653 · 3906";
  return h(
    Svg,
    { x: 0, y: 1806, w: LAY.W, h: 90, style: { zIndex: 70 } },
    h("line", { x1: 46, y1: 12, x2: LAY.W - 46, y2: 12, stroke: PAL.hairline, strokeWidth: 0.8 }),
    h("line", { x1: 46, y1: 12, x2: fmt(46 + (LAY.W - 92) * progress), y2: 12, stroke: PAL.verdigris, strokeWidth: 2 }),
    h(Txt, { x: 48, y: 36, size: 11.5, family: FONT.mono, weight: 500, fill: PAL.inkSoft, children: `RUJUKAN: ${src}` }),
    h(Txt, { x: 48, y: 55, size: 10, family: FONT.mono, weight: 400, fill: PAL.inkFaint, children: "VEKTOR 2D DARI KODE · TANPA GAMBAR AI · TANPA PENGGAMBARAN NABI ﷺ" }),
    h(Txt, { x: LAY.W - 48, y: 36, size: 12, family: FONT.serif, weight: 600, italic: true, fill: PAL.inkSoft, anchor: "end", children: "Makkah → Jabal Tsur → Pesisir → Yatsrib" }),
    h(Txt, {
      x: LAY.W - 48,
      y: 55,
      size: 10.5,
      family: FONT.mono,
      weight: 500,
      fill: PAL.verdigrisDeep,
      anchor: "end",
      children: `${String(Math.floor(frame / 30)).padStart(3, "0")} · ${EPISODE.channel}`,
    }),
  );
}

export function Plate(props) {
  const {
    x,
    y,
    w,
    h: height,
    title,
    code,
    tone = "verdigris",
    p = 1,
    fill = PAL.paperLight,
    rotate = 0,
    children,
    footer,
  } = props;
  const accent = toneColor(tone);
  const lift = (1 - easeOut(p)) * 18;
  const headerH = title ? 38 : 0;
  return h(
    Group,
    { x, y: y + lift, rotate, originX: w / 2, originY: height / 2, opacity: clamp(p * 1.4) },
    h("rect", { x: 4, y: 5, width: w, height: height, rx: 3, fill: PAL.ink, opacity: 0.1 * clamp(p) }),
    h("rect", { x: 0, y: 0, width: w, height: height, rx: 3, fill, stroke: PAL.inkSoft, strokeWidth: 1.2 }),
    h("rect", { x: 5, y: 5, width: w - 10, height: height - 10, rx: 1.5, fill: "none", stroke: PAL.hairline, strokeWidth: 0.7 }),
    title
      ? h(
          Group,
          null,
          h("rect", { x: 0, y: 0, width: w, height: headerH, fill: tonePale(tone), opacity: 0.85 }),
          h("rect", { x: 0, y: 0, width: 5, height: headerH, fill: accent }),
          h("line", { x1: 0, y1: headerH, x2: w, y2: headerH, stroke: PAL.inkSoft, strokeWidth: 0.9 }),
          h(Txt, { x: 16, y: 25, size: 13.5, weight: 800, spacing: 1.3, fill: PAL.ink, children: title }),
          code
            ? h(Txt, { x: w - 14, y: 25, size: 11, family: FONT.mono, weight: 500, anchor: "end", fill: accent, children: code })
            : null,
        )
      : null,
    h(Group, { y: headerH }, children),
    footer
      ? h(
          Group,
          null,
          h("line", { x1: 12, y1: height - 28, x2: w - 12, y2: height - 28, stroke: PAL.hairline, strokeWidth: 0.7 }),
          h(Txt, { x: 14, y: height - 10, size: 10.5, family: FONT.mono, weight: 500, fill: PAL.inkFaint, children: footer }),
        )
      : null,
  );
}

export function FieldTag({ x, y, label, sub, tone = "verdigris", p = 1, width, align = "start" }) {
  const accent = toneColor(tone);
  const w = width || Math.max(96, label.length * 8.4 + (sub ? 18 : 24));
  const hgt = sub ? 44 : 28;
  const left = align === "end" ? x - w : align === "middle" ? x - w / 2 : x;
  return h(
    Group,
    { x: left, y: y + (1 - easeOut(p)) * 8, opacity: clamp(p * 1.5) },
    h("rect", { x: 0, y: 0, width: w, height: hgt, rx: 2, fill: PAL.paperLight, stroke: accent, strokeWidth: 1.2 }),
    h("rect", { x: 0, y: 0, width: 4, height: hgt, fill: accent }),
    h(Txt, { x: 12, y: sub ? 19 : 19, size: sub ? 12.5 : 12, weight: 800, spacing: 0.8, fill: PAL.ink, children: label }),
    sub
      ? h(Txt, { x: 12, y: 35, size: 10.5, family: FONT.mono, weight: 500, fill: PAL.inkSoft, children: sub })
      : null,
  );
}

export function Callout(props) {
  const { x, y, tx, ty, label, sub, tone = "verdigris", p = 1, align = "start", elbow, width } = props;
  const accent = toneColor(tone);
  const tagW = width || Math.max(100, label.length * 8.4 + 22);
  const startX = align === "end" ? x - 10 : align === "middle" ? x : x + 10;
  const startY = sub ? y + 44 : y + 14;
  const ex = elbow ? elbow[0] : lerp(startX, tx, 0.55);
  const ey = elbow ? elbow[1] : startY;
  const lineP = easeOut(p);
  const mx = lerp(startX, ex, clamp(lineP * 1.6));
  const my = lerp(startY, ey, clamp(lineP * 1.6));
  const endX = lerp(ex, tx, clamp((lineP - 0.35) / 0.65));
  const endY = lerp(ey, ty, clamp((lineP - 0.35) / 0.65));
  return h(
    Group,
    null,
    h("path", {
      d: `M ${fmt(startX)} ${fmt(startY)} L ${fmt(mx)} ${fmt(my)} L ${fmt(endX)} ${fmt(endY)}`,
      fill: "none",
      stroke: PAL.paperLight,
      strokeWidth: 4,
      opacity: 0.85 * lineP,
      strokeLinejoin: "round",
    }),
    h("path", {
      d: `M ${fmt(startX)} ${fmt(startY)} L ${fmt(mx)} ${fmt(my)} L ${fmt(endX)} ${fmt(endY)}`,
      fill: "none",
      stroke: accent,
      strokeWidth: 1.4,
      opacity: lineP,
      strokeLinejoin: "round",
    }),
    h("circle", { cx: fmt(endX), cy: fmt(endY), r: 4.5, fill: PAL.paperLight, stroke: accent, strokeWidth: 1.6, opacity: clamp((lineP - 0.6) / 0.4) }),
    h(FieldTag, { x, y, label, sub, tone, p, align, width: tagW }),
  );
}

export function SourceStamp({ x, y, text, sub, p = 1, tone = "verdigris", rotate = -2, w }) {
  const accent = toneColor(tone);
  const width = w || Math.max(190, text.length * 8.6 + 28);
  const height = sub ? 52 : 34;
  const s = lerp(1.14, 1, easeBack(p));
  return h(
    Group,
    { x, y, scale: s, rotate, originX: width / 2, originY: height / 2, opacity: clamp(p * 1.3) },
    h("rect", { x: 0, y: 0, width, height, rx: 2, fill: tonePale(tone), fillOpacity: 0.72, stroke: accent, strokeWidth: 2 }),
    h("rect", { x: 3.5, y: 3.5, width: width - 7, height: height - 7, rx: 1, fill: "none", stroke: accent, strokeWidth: 0.8, strokeDasharray: sub ? "none" : "3 2" }),
    h(Txt, { x: width / 2, y: sub ? 23 : 22.5, size: 13, weight: 800, spacing: 1.4, anchor: "middle", fill: accent, children: text }),
    sub
      ? h(Txt, { x: width / 2, y: 41, size: 10.5, family: FONT.mono, weight: 600, anchor: "middle", fill: PAL.inkSoft, children: sub })
      : null,
  );
}

export function CompassRose({ cx, cy, r = 66, p = 1, heading = 0, label = true }) {
  const ticks = [];
  for (let i = 0; i < 72; i += 1) {
    const a = (i / 72) * TAU - Math.PI / 2;
    const major = i % 18 === 0;
    const mid = i % 6 === 0;
    const r0 = r - (major ? 11 : mid ? 7 : 4);
    ticks.push(
      h("line", {
        key: `ct${i}`,
        x1: fmt(cx + Math.cos(a) * r0),
        y1: fmt(cy + Math.sin(a) * r0),
        x2: fmt(cx + Math.cos(a) * r),
        y2: fmt(cy + Math.sin(a) * r),
        stroke: major ? PAL.ink : PAL.inkFaint,
        strokeWidth: major ? 1.3 : 0.7,
        opacity: major ? 0.9 : 0.65,
      }),
    );
  }
  const petals = [];
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU - Math.PI / 2;
    const len = i % 2 === 0 ? r * 0.72 : r * 0.46;
    const half = i % 2 === 0 ? r * 0.12 : r * 0.09;
    const tipX = cx + Math.cos(a) * len;
    const tipY = cy + Math.sin(a) * len;
    const lx = cx + Math.cos(a - Math.PI / 2) * half;
    const ly = cy + Math.sin(a - Math.PI / 2) * half;
    const rx = cx + Math.cos(a + Math.PI / 2) * half;
    const ry = cy + Math.sin(a + Math.PI / 2) * half;
    petals.push(
      h("path", {
        key: `pl${i}`,
        d: `M ${fmt(cx)} ${fmt(cy)} L ${fmt(lx)} ${fmt(ly)} L ${fmt(tipX)} ${fmt(tipY)} Z`,
        fill: i === 0 ? PAL.terra : i % 2 === 0 ? PAL.ink : PAL.verdigrisMid,
        opacity: i === 0 ? 0.92 : 0.85,
      }),
      h("path", { key: `pr${i}`, d: `M ${fmt(cx)} ${fmt(cy)} L ${fmt(rx)} ${fmt(ry)} L ${fmt(tipX)} ${fmt(tipY)} Z`, fill: PAL.paperLight, stroke: PAL.inkSoft, strokeWidth: 0.65 }),
    );
  }
  const s = easeOut(p);
  const dirs = [ ["U", 0, -r - 12], ["T", r + 13, 4], ["S", 0, r + 19], ["B", -r - 13, 4] ];
  return h(
    Group,
    { opacity: clamp(p * 1.4) },
    h("circle", { cx, cy, r: r + 3, fill: rgba(PAL.paperLight, 0.88), stroke: PAL.inkSoft, strokeWidth: 1 }),
    h("circle", { cx, cy, r: r - 12, fill: "none", stroke: PAL.hairline, strokeWidth: 0.7 }),
    h(Group, { x: cx, y: cy, scale: s }, h(Group, { x: -cx, y: -cy }, ...petals)),
    ...ticks,
    ...dirs.map(([ch, dx, dy], i) =>
      h(Txt, {
        key: `dir${i}`,
        x: cx + dx,
        y: cy + dy,
        size: i === 0 ? 14 : 11.5,
        weight: 800,
        family: FONT.serif,
        anchor: "middle",
        fill: i === 0 ? PAL.terra : PAL.ink,
        children: ch,
      }),
    ),
    h(
      Group,
      { rotate: heading, originX: cx, originY: cy },
      h("line", { x1: cx, y1: cy + r * 0.32, x2: cx, y2: cy - r * 0.6, stroke: PAL.brassDeep, strokeWidth: 2 }),
      h("circle", { cx, cy: cy - r * 0.6, r: 2.8, fill: PAL.brassDeep }),
    ),
    h("circle", { cx, cy, r: 5.2, fill: PAL.brassPale, stroke: PAL.ink, strokeWidth: 1.2 }),
    h("circle", { cx, cy, r: 1.8, fill: PAL.ink }),
    label
      ? h(Txt, { x: cx, y: cy + r + 33, size: 9.5, family: FONT.mono, weight: 500, anchor: "middle", spacing: 1, fill: PAL.inkFaint, children: "MATA ANGIN" })
      : null,
  );
}

export function ScaleBar({ x, y, w = 180, label = "SKALA RELATIF · BUKAN PETA UKUR", p = 1 }) {
  const segW = w / 4;
  return h(
    Group,
    { opacity: clamp(p * 1.5) },
    ...[0, 1, 2, 3].map((i) =>
      h("rect", {
        key: `sb${i}`,
        x: x + i * segW,
        y,
        width: segW * clamp(p * 1.2 - i * 0.1),
        height: 6,
        fill: i % 2 === 0 ? PAL.ink : PAL.paperLight,
        stroke: PAL.ink,
        strokeWidth: 0.8,
      }),
    ),
    h(Txt, { x, y: y - 5, size: 9.5, family: FONT.mono, fill: PAL.inkSoft, children: "0" }),
    h(Txt, { x: x + w / 2, y: y - 5, size: 9.5, family: FONT.mono, anchor: "middle", fill: PAL.inkSoft, children: "≈" }),
    h(Txt, { x: x + w, y: y - 5, size: 9.5, family: FONT.mono, anchor: "end", fill: PAL.inkSoft, children: "KM" }),
    h(Txt, { x, y: y + 20, size: 9.5, family: FONT.mono, weight: 500, fill: PAL.inkFaint, children: label }),
  );
}

export function ContourHill(props) {
  const {
    cx,
    cy,
    rx,
    ry,
    rings = 7,
    seed = 3,
    p = 1,
    tone = "ink",
    fillTop = PAL.stone,
    label,
    peakMark = true,
    hatchSide = true,
  } = props;
  const color = tone === "ink" ? PAL.inkSoft : toneColor(tone);
  const items = [];
  for (let i = 0; i < rings; i += 1) {
    const k = 1 - i / (rings + 0.6);
    const rp = clamp(p * (rings + 2) - i * 0.85);
    if (rp <= 0) continue;
    const d = polarLoop(cx, cy, rx * k, ry * k, seed + i * 1.7, 0.07 + i * 0.004, 64);
    const inner = i >= rings - 2;
    items.push(
      h("path", {
        key: `cf${i}`,
        d,
        fill: inner ? rgba(fillTop, 0.28 * rp) : "none",
        stroke: color,
        strokeWidth: inner ? 1.25 : i % 2 === 0 ? 1.05 : 0.7,
        strokeOpacity: (inner ? 0.85 : 0.55) * rp,
        strokeDasharray: i % 2 === 0 ? undefined : "5 3",
      }),
    );
    if (hatchSide && i % 2 === 0 && rp > 0.5) {
      for (let j = 0; j < 9; j += 1) {
        const a = Math.PI * 0.15 + j * 0.085;
        const x0 = cx + Math.cos(a) * rx * k * 0.98;
        const y0 = cy + Math.sin(a) * ry * k * 0.98;
        items.push(h("line", { key: `hs${i}-${j}`, x1: fmt(x0), y1: fmt(y0), x2: fmt(x0 - 6), y2: fmt(y0 + 9), stroke: color, strokeWidth: 0.7, opacity: 0.4 * rp }));
      }
    }
  }
  if (peakMark && p > 0.45) {
    const pp = clamp((p - 0.45) / 0.4);
    items.push(
      h("path", {
        key: "peak",
        d: `M ${fmt(cx - 7)} ${fmt(cy + 5)} L ${fmt(cx)} ${fmt(cy - 6)} L ${fmt(cx + 7)} ${fmt(cy + 5)} Z`,
        fill: PAL.paperLight,
        stroke: PAL.ink,
        strokeWidth: 1.1,
        opacity: pp,
      }),
    );
  }
  if (label && p > 0.6) {
    items.push(
      h(Txt, {
        key: "clab",
        x: cx,
        y: cy + ry * 0.32,
        size: 11.5,
        family: FONT.mono,
        weight: 600,
        anchor: "middle",
        fill: PAL.inkSoft,
        opacity: clamp((p - 0.6) / 0.3),
        children: label,
      }),
    );
  }
  return h(Group, null, ...items);
}

export function CoastBand({ x, y, w, h: height, p = 1, seed = 5, label = "LAUT MERAH" }) {
  const shore = [];
  const reef = [];
  for (let i = 0; i <= 24; i += 1) {
    const yy = y + (i / 24) * height;
    const xx = x + w * (0.72 + fbm(seed, i * 0.33) * 0.11 + Math.sin(i * 0.55 + seed) * 0.04);
    shore.push([xx, yy]);
    reef.push([xx - 20 - Math.sin(i * 0.8) * 6, yy]);
  }
  const poly = [[x, y], ...shore, [x, y + height]];
  const waves = [];
  const rows = Math.floor(height / 34);
  for (let r = 0; r < rows; r += 1) {
    const yy = y + 20 + r * 34;
    const shoreX = x + w * (0.72 + fbm(seed, r * 0.8) * 0.1);
    const count = Math.max(1, Math.floor((shoreX - x - 24) / 42));
    for (let c = 0; c < count; c += 1) {
      const wx = x + 14 + c * 42 + (r % 2) * 16;
      const wp = clamp(p * 1.4 - (r / rows) * 0.4);
      waves.push(h("path", { key: `wv${r}-${c}`, d: `M ${fmt(wx)} ${fmt(yy)} q 7 -4 14 0 t 14 0`, fill: "none", stroke: PAL.verdigrisMid, strokeWidth: 1, opacity: 0.5 * wp }));
    }
  }
  const depths = [];
  for (let i = 0; i < 7; i += 1) {
    const dx = x + 26 + hash(seed * 9 + i) * Math.max(20, w * 0.36);
    const dy = y + 46 + (i / 7) * (height - 80);
    depths.push(
      h(Txt, {
        key: `dp${i}`,
        x: dx,
        y: dy,
        size: 9.5,
        family: FONT.serif,
        italic: true,
        fill: PAL.verdigrisDeep,
        opacity: 0.6 * p,
        children: String(12 + Math.floor(hash(i + seed) * 40)),
      }),
    );
  }
  return h(
    Group,
    { opacity: clamp(p * 1.3) },
    h("path", { d: ptsToLine(poly, true), fill: "url(#seaGrad)" }),
    h("path", { d: ptsToLine(poly, true), fill: "url(#waterTicks)", opacity: 0.35 }),
    ...waves,
    ...depths,
    h("path", { d: smoothPath(reef, false, 0.4), fill: "none", stroke: PAL.verdigrisMid, strokeWidth: 0.9, strokeDasharray: "3 4", opacity: 0.7 }),
    h("path", { d: smoothPath(shore, false, 0.4), fill: "none", stroke: PAL.verdigrisDeep, strokeWidth: 2 }),
    h("path", {
      d: smoothPath(
        shore.map(([sx, sy]) => [sx + 5, sy]),
        false,
        0.4,
      ),
      fill: "none",
      stroke: PAL.stoneDeep,
      strokeWidth: 0.9,
      opacity: 0.6,
    }),
    h(Txt, {
      x: x + Math.min(62, w * 0.3),
      y: y + height * 0.52,
      size: 15,
      family: FONT.serif,
      weight: 600,
      italic: true,
      spacing: 2,
      anchor: "middle",
      rotate: -90,
      fill: PAL.verdigrisDeep,
      opacity: 0.85,
      children: label,
    }),
  );
}

export function HarrahField({ x, y, w, h: height, seed = 11, p = 1, label }) {
  const r = rng(seed);
  const rocks = [];
  const count = Math.floor((w * height) / 900);
  for (let i = 0; i < count; i += 1) {
    const rx = r() * w;
    const ry = r() * height;
    const s = 3 + r() * 6;
    rocks.push(
      h("path", {
        key: `hr${i}`,
        d: `M ${fmt(rx - s)} ${fmt(ry + s * 0.4)} L ${fmt(rx - s * 0.2)} ${fmt(ry - s * 0.6)} L ${fmt(rx + s)} ${fmt(ry)} L ${fmt(rx + s * 0.4)} ${fmt(ry + s * 0.6)} Z`,
        fill: i % 3 === 0 ? PAL.nightInk : PAL.stoneDark,
        opacity: (0.45 + r() * 0.3) * p,
      }),
    );
  }
  return h(
    Group,
    { x, y, opacity: clamp(p * 1.4) },
    h("ellipse", { cx: w / 2, cy: height / 2, rx: w / 2, ry: height / 2, fill: rgba(PAL.stoneMid, 0.25) }),
    ...rocks,
    label
      ? h(Txt, { x: w / 2, y: height + 14, size: 9.5, family: FONT.serif, italic: true, anchor: "middle", fill: PAL.inkSoft, children: label })
      : null,
  );
}

export function PalmTree({ x, y, scale = 1, p = 1, sway = 0, seed = 1 }) {
  const fronds = [];
  for (let i = 0; i < 9; i += 1) {
    const a = -Math.PI + (i / 8) * Math.PI + (sway * Math.PI) / 180;
    const len = 34 + hash(seed * 5 + i) * 10;
    const ex = Math.cos(a) * len;
    const ey = Math.sin(a) * len * 0.55 + 10;
    fronds.push(
      h("path", {
        key: `fr${i}`,
        d: `M 0 -66 Q ${fmt(ex * 0.45)} ${fmt(-72 + ey * 0.3)} ${fmt(ex)} ${fmt(-66 + ey)}`,
        fill: "none",
        stroke: i % 2 ? PAL.oliveDeep : PAL.olive,
        strokeWidth: 3.2,
        strokeLinecap: "round",
      }),
      h("path", {
        key: `fl${i}`,
        d: `M 0 -66 Q ${fmt(ex * 0.45)} ${fmt(-72 + ey * 0.3)} ${fmt(ex)} ${fmt(-66 + ey)}`,
        fill: "none",
        stroke: PAL.olivePale,
        strokeWidth: 1,
        strokeDasharray: "2 3",
        opacity: 0.8,
      }),
    );
  }
  const rings = [];
  for (let i = 0; i < 6; i += 1) {
    rings.push(h("line", { key: `tr${i}`, x1: -4 + i * 0.4, y1: -i * 11 - 6, x2: 5 + i * 0.3, y2: -i * 11 - 9, stroke: PAL.leatherDeep, strokeWidth: 1 }));
  }
  return h(
    Group,
    { x, y, scale: scale * easeBack(p), opacity: clamp(p * 1.6) },
    h("ellipse", { cx: 4, cy: 1, rx: 14, ry: 3.5, fill: PAL.ink, opacity: 0.12 }),
    h("path", { d: "M -4 0 Q -1 -32 0 -66 Q 4 -32 5 0 Z", fill: PAL.leatherLight, stroke: PAL.leatherDeep, strokeWidth: 1 }),
    ...rings,
    h(Group, { rotate: sway * 0.6, originX: 0, originY: -66 }, ...fronds),
    h("circle", { cx: -3, cy: -62, r: 3.2, fill: PAL.brassDeep }),
    h("circle", { cx: 3, cy: -61, r: 3, fill: PAL.brassDeep }),
  );
}

export function MakkahQuarter({ x, y, w = 360, h: height = 190, p = 1, seed = 21, tone = "ink" }) {
  const r = rng(seed);
  const blocks = [];
  const count = 11;
  for (let i = 0; i < count; i += 1) {
    const bw = 34 + r() * 34;
    const bh = 42 + r() * (height * 0.52);
    const bx = 10 + (i / count) * (w - 44) + (r() - 0.5) * 10;
    const by = height - bh;
    const bp = clamp(p * 1.5 - i * 0.05);
    const wall =
      i % 3 === 0 ? shade(PAL.stone, 0.18) : i % 3 === 1 ? PAL.paperDeep : shade(PAL.camelLight, 0.08);
    const windows = [];
    const cols = Math.max(1, Math.floor(bw / 18));
    const rowsW = Math.max(1, Math.floor(bh / 26));
    for (let rr = 0; rr < rowsW; rr += 1) {
      for (let cc = 0; cc < cols; cc += 1) {
        windows.push(h("rect", { key: `wn${rr}-${cc}`, x: fmt(bx + 8 + cc * 16), y: fmt(by + 10 + rr * 22), width: 6, height: 9, fill: PAL.inkSoft, opacity: 0.65 }));
      }
    }
    blocks.push(
      h(
        Group,
        { key: `bl${i}`, opacity: bp },
        h("rect", { x: bx + 4, y: by + 4, width: bw, height: bh, fill: PAL.ink, opacity: 0.08 }),
        h("rect", { x: bx, y: by, width: bw, height: bh, fill: wall, stroke: PAL.inkSoft, strokeWidth: 1 }),
        h("line", { x1: bx - 2, y1: by, x2: bx + bw + 2, y2: by, stroke: PAL.ink, strokeWidth: 2 }),
        h("rect", { x: bx + 4, y: by - 5, width: bw * 0.35, height: 5, fill: wall, stroke: PAL.inkSoft, strokeWidth: 0.8 }),
        ...windows,
        i % 4 === 1
          ? h("path", { d: `M ${fmt(bx + bw * 0.4)} ${fmt(by + bh)} v -16 q 6 -8 12 0 v 16 Z`, fill: PAL.leatherDeep, opacity: 0.75 })
          : null,
      ),
    );
  }
  const awnings = [0.18, 0.52, 0.78].map((k, i) => {
    const ax = w * k;
    return h(
      Group,
      { key: `aw${i}`, opacity: clamp(p * 1.4 - 0.4) },
      h("line", { x1: ax, y1: height - 26, x2: ax, y2: height, stroke: PAL.leatherDeep, strokeWidth: 1.4 }),
      h("line", { x1: ax + 36, y1: height - 26, x2: ax + 36, y2: height, stroke: PAL.leatherDeep, strokeWidth: 1.4 }),
      h("path", {
        d: `M ${fmt(ax - 3)} ${fmt(height - 34)} L ${fmt(ax + 39)} ${fmt(height - 34)} L ${fmt(ax + 35)} ${fmt(height - 25)} L ${fmt(ax + 1)} ${fmt(height - 25)} Z`,
        fill: i % 2 ? PAL.terraPale : PAL.verdigrisPale,
        stroke: toneColor(tone),
        strokeWidth: 0.9,
      }),
      h("line", { x1: ax + 12, y1: height - 34, x2: ax + 10, y2: height - 25, stroke: PAL.inkSoft, strokeWidth: 0.7 }),
      h("line", { x1: ax + 25, y1: height - 34, x2: ax + 23, y2: height - 25, stroke: PAL.inkSoft, strokeWidth: 0.7 }),
    );
  });
  return h(
    Group,
    { x, y },
    h("path", {
      d: `M 0 ${height - 12} Q ${fmt(w * 0.22)} ${fmt(height - 42)} ${fmt(w * 0.42)} ${fmt(height - 18)} T ${w} ${fmt(height - 22)} L ${w} ${height + 4} L 0 ${height + 4} Z`,
      fill: rgba(PAL.stoneMid, 0.35),
    }),
    ...blocks,
    ...awnings,
    h("line", { x1: 0, y1: height, x2: w, y2: height, stroke: PAL.inkSoft, strokeWidth: 1.3 }),
  );
}

export function Waypoint({ x, y, label, sub, tone = "verdigris", p = 1, shape = "circle", align = "start", dx = 16, dy = -12 }) {
  const accent = toneColor(tone);
  const s = easeBack(p);
  const haloW = label ? Math.max(label.length * 7.4, sub ? sub.length * 5.9 : 0) + 14 : 0;
  return h(
    Group,
    { opacity: clamp(p * 1.5) },
    h("circle", { cx: x, cy: y, r: 13 * s, fill: "none", stroke: accent, strokeWidth: 1, opacity: 0.55 }),
    shape === "diamond"
      ? h("rect", { x: x - 5.5 * s, y: y - 5.5 * s, width: 11 * s, height: 11 * s, fill: PAL.paperLight, stroke: accent, strokeWidth: 2, transform: `rotate(45 ${x} ${y})` })
      : shape === "cave"
        ? h("path", {
            d: `M ${fmt(x - 7 * s)} ${fmt(y + 5 * s)} L ${fmt(x)} ${fmt(y - 6 * s)} L ${fmt(x + 7 * s)} ${fmt(y + 5 * s)} Z`,
            fill: PAL.cave,
            stroke: accent,
            strokeWidth: 1.6,
          })
        : h( Group, null, h("circle", { cx: x, cy: y, r: 7 * s, fill: PAL.paperLight, stroke: accent, strokeWidth: 2 }), h("circle", { cx: x, cy: y, r: 2.8 * s, fill: accent }) ),
    label
      ? h(
          Group,
          { x: x + dx, y: y + dy, opacity: clamp((p - 0.25) / 0.5) },
          h("rect", {
            x: align === "end" ? -(haloW - 6) : align === "middle" ? -haloW / 2 : -6,
            y: -16,
            width: haloW,
            height: sub ? 32 : 21,
            rx: 2,
            fill: rgba(PAL.paperLight, 0.88),
            stroke: rgba(accent, 0.28),
            strokeWidth: 0.7,
          }),
          h(Txt, { x: 0, y: 0, size: 15, family: FONT.serif, weight: 700, anchor: align, fill: PAL.ink, children: label }),
          sub
            ? h(Txt, { x: 0, y: 13, size: 9.8, family: FONT.mono, weight: 500, anchor: align, fill: accent, children: sub })
            : null,
        )
      : null,
  );
}

export function RoutePath(props) {
  const {
    points,
    p = 1,
    tone = "verdigris",
    width = 3,
    dashed = false,
    arrow = true,
    halo = true,
    traveler = false,
    travelerKind = "camel",
    travelerScale = 0.35,
    ticks = true,
  } = props;
  const accent = toneColor(tone);
  const marker =
    tone === "terra"
      ? "arrTerra"
      : tone === "olive"
        ? "arrOlive"
        : tone === "brass"
          ? "arrBrass"
          : tone === "ink"
            ? "arrInk"
            : "arrVerdigris";
  const d = subPath(points, p);
  const fullD = smoothPath(points, false, 0.35);
  const pos = pointAlong(points, p);
  const crossTicks = [];
  if (ticks && points.length > 2) {
    for (let i = 1; i < 8; i += 1) {
      const tp = i / 8;
      if (tp > p) continue;
      const q = pointAlong(points, tp);
      const rad = ((q.angle + 90) * Math.PI) / 180;
      crossTicks.push(
        h("line", {
          key: `rt${i}`,
          x1: fmt(q.x - Math.cos(rad) * 5),
          y1: fmt(q.y - Math.sin(rad) * 5),
          x2: fmt(q.x + Math.cos(rad) * 5),
          y2: fmt(q.y + Math.sin(rad) * 5),
          stroke: accent,
          strokeWidth: 1.2,
          opacity: 0.85,
        }),
      );
    }
  }
  return h(
    Group,
    null,
    dashed
      ? h("path", { d: fullD, fill: "none", stroke: accent, strokeWidth: Math.max(1.2, width * 0.55), strokeDasharray: "5 7", opacity: 0.35 })
      : null,
    halo && d
      ? h("path", { d, fill: "none", stroke: PAL.paperLight, strokeWidth: width + 4, strokeLinecap: "round", opacity: 0.85 })
      : null,
    d
      ? h("path", {
          d,
          fill: "none",
          stroke: accent,
          strokeWidth: width,
          strokeDasharray: dashed ? "9 6" : undefined,
          strokeLinecap: "round",
          markerEnd: arrow && p > 0.02 ? `url(#${marker})` : undefined,
        })
      : null,
    ...crossTicks,
    traveler && p > 0.01 && p < 1
      ? h(
          Group,
          { x: pos.x, y: pos.y },
          h("circle", { cx: 0, cy: 0, r: 9, fill: PAL.paperLight, stroke: accent, strokeWidth: 2 }),
          h("circle", { cx: 0, cy: 0, r: 3.2, fill: accent }),
        )
      : null,
  );
}

export function MetricStrip({ x, y, items, p = 1, w = 560, tone = "verdigris" }) {
  const accent = toneColor(tone);
  const gap = 10;
  const bw = (w - gap * (items.length - 1)) / items.length;
  return h(
    Group,
    { x, y },
    ...items.map((it, i) => {
      const ip = clamp(p * (items.length + 0.5) - i * 0.7);
      const active = it.active ?? true;
      const col = it.tone ? toneColor(it.tone) : accent;
      return h(
        Group,
        { key: `ms${i}`, x: i * (bw + gap), y: (1 - easeOut(ip)) * 10, opacity: clamp(ip * 1.5) },
        h("rect", { x: 0, y: 0, width: bw, height: 74, rx: 2, fill: active ? PAL.paperLight : PAL.paperDeep, stroke: active ? col : PAL.hairline, strokeWidth: active ? 1.4 : 1 }),
        h("rect", { x: 0, y: 0, width: bw, height: 4, fill: col, opacity: active ? 1 : 0.4 }),
        h(Txt, { x: bw / 2, y: 37, size: it.big ? 28 : 23, family: FONT.serif, weight: 700, anchor: "middle", fill: active ? col : PAL.inkFaint, children: it.value }),
        h(Txt, { x: bw / 2, y: 59, size: 10.5, weight: 700, spacing: 0.8, anchor: "middle", fill: PAL.inkSoft, children: it.label }),
      );
    }),
  );
}

export function NightDial({ cx, cy, r = 74, p = 1, activeNight = 1, phase = 0 }) {
  const arcs = [];
  for (let i = 0; i < 3; i += 1) {
    const a0 = -Math.PI / 2 + (i / 3) * TAU + 0.14;
    const a1 = -Math.PI / 2 + ((i + 1) / 3) * TAU - 0.14;
    const on = i < activeNight;
    arcs.push(
      h("path", {
        key: `na${i}`,
        d: arcPath(cx, cy, r, a0, a1),
        fill: "none",
        stroke: on ? PAL.nightInk : PAL.hairline,
        strokeWidth: on ? 7 : 3,
        strokeLinecap: "round",
        opacity: on ? 0.9 : 0.55,
      }),
      h(Txt, {
        key: `nl${i}`,
        x: cx + Math.cos((a0 + a1) / 2) * (r + 18),
        y: cy + Math.sin((a0 + a1) / 2) * (r + 18) + 4,
        size: 11,
        family: FONT.mono,
        weight: 600,
        anchor: "middle",
        fill: on ? PAL.ink : PAL.inkFaint,
        children: `M${i + 1}`,
      }),
    );
  }
  const handA = -Math.PI / 2 + clamp(phase) * TAU;
  return h(
    Group,
    { opacity: clamp(p * 1.5) },
    h("circle", { cx, cy, r: r - 12, fill: PAL.paperLight, stroke: PAL.inkSoft, strokeWidth: 1 }),
    h("circle", { cx, cy, r: r - 22, fill: "none", stroke: PAL.hairline, strokeWidth: 0.7, strokeDasharray: "2 3" }),
    ...arcs,
    h("path", { d: `M ${fmt(cx - 11)} ${fmt(cy - 6)} a 13 13 0 1 0 12 20 a 10.5 10.5 0 0 1 -12 -20 Z`, fill: PAL.nightInk }),
    h("line", { x1: cx, y1: cy, x2: fmt(cx + Math.cos(handA) * (r - 4)), y2: fmt(cy + Math.sin(handA) * (r - 4)), stroke: PAL.terra, strokeWidth: 1.6 }),
    h("circle", { cx, cy, r: 3.4, fill: PAL.brass, stroke: PAL.ink, strokeWidth: 0.8 }),
    h(Txt, { x: cx, y: cy + r + 36, size: 10.5, family: FONT.mono, weight: 600, anchor: "middle", fill: PAL.inkSoft, children: `${Math.min(3, Math.max(1, activeNight))} / 3 MALAM` }),
  );
}

export function FigureRig(props) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    facing = 1,
    pose = "stand",
    robe = PAL.paperLight,
    robeShade = PAL.paperDeep,
    cloak = PAL.verdigrisDeep,
    turban = PAL.paperLight,
    sash = PAL.leatherDeep,
    skin = "#B98863",
    beard = true,
    female = false,
    walk = 0,
    lean = 0,
    headTilt = 0,
    armL = -8,
    armR = 10,
    foreL = -10,
    foreR = -18,
    opacity = 1,
    carry = null,
    spearDown = 0,
    rim = PAL.brassPale,
    seed = 1,
  } = props;
  const dir = facing >= 0 ? 1 : -1;
  const seated = pose === "sit" || pose === "kneel";
  const climb = pose === "climb";
  const step = Math.sin(walk * TAU);
  const stepB = Math.sin(walk * TAU + Math.PI);
  const bob = Math.abs(Math.cos(walk * TAU)) * 2.2;
  const hipY = seated ? -34 : -66 - bob;
  const shoulderY = hipY - 52;
  const headY = shoulderY - 25;
  const legSwingL = seated ? 0 : step * 16 + (climb ? 10 : 0);
  const legSwingR = seated ? 0 : stepB * 16 - (climb ? 6 : 0);

  function joint(x0, y0, upperDeg, foreDeg, l1, l2) {
    const a1 = ((upperDeg + 90) * Math.PI) / 180;
    const kx = x0 + Math.cos(a1) * l1;
    const ky = y0 + Math.sin(a1) * l1;
    const a2 = ((upperDeg + foreDeg + 90) * Math.PI) / 180;
    return { kx, ky, ex: kx + Math.cos(a2) * l2, ey: ky + Math.sin(a2) * l2 };
  }

  function limb(x0, y0, upperDeg, foreDeg, l1, l2, color, isArm, key) {
    const { kx, ky, ex, ey } = joint(x0, y0, upperDeg, foreDeg, l1, l2);
    return h(
      Group,
      { key },
      h("path", {
        d: `M ${fmt(x0)} ${fmt(y0)} L ${fmt(kx)} ${fmt(ky)} L ${fmt(ex)} ${fmt(ey)}`,
        fill: "none",
        stroke: PAL.ink,
        strokeWidth: isArm ? 13 : 11,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      }),
      h("path", {
        d: `M ${fmt(x0)} ${fmt(y0)} L ${fmt(kx)} ${fmt(ky)} L ${fmt(ex)} ${fmt(ey)}`,
        fill: "none",
        stroke: color,
        strokeWidth: isArm ? 10 : 8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      }),
      isArm
        ? h("ellipse", { cx: fmt(ex), cy: fmt(ey + 1), rx: 4.6, ry: 5.4, fill: skin, stroke: PAL.ink, strokeWidth: 1 })
        : h("path", {
            d: `M ${fmt(ex - 5)} ${fmt(ey - 1)} L ${fmt(ex + 8)} ${fmt(ey + 1)} L ${fmt(ex + 9)} ${fmt(ey + 4)} L ${fmt(ex - 6)} ${fmt(ey + 4)} Z`,
            fill: PAL.leatherDeep,
            stroke: PAL.ink,
            strokeWidth: 0.9,
          }),
    );
  }

  const backLeg = seated
    ? limb(-6, hipY + 4, 18, 74, 26, 20, shade(skin, -0.12), false, "legB")
    : limb(-6, hipY + 4, legSwingR, Math.max(0, -legSwingR) * 0.5, 34, 32, shade(skin, -0.12), false, "legB");
  const backArm = limb(-12, shoulderY + 5, armL + stepB * 8, foreL, 27, 24, shade(female ? cloak : robe, -0.08), true, "armB");
  const frontLeg = seated
    ? limb(6, hipY + 4, -68, 78, 30, 24, skin, false, "legF")
    : limb(6, hipY + 4, legSwingL, Math.max(0, -legSwingL) * 0.45, 34, 32, skin, false, "legF");
  const frontHand = joint(12, shoulderY + 5, armR + step * 8, foreR, 27, 24);
  const frontArm = limb(12, shoulderY + 5, armR + step * 8, foreR, 27, 24, female ? cloak : robe, true, "armF");

  const foldLines = [];
  for (let i = 0; i < 4; i += 1) {
    const fx = -12 + i * 8;
    foldLines.push(
      h("path", {
        key: `fd${i}`,
        d: `M ${fx} ${fmt(hipY - 34)} Q ${fmt(fx + (i - 1.5) * 3)} ${fmt(hipY - 6)} ${fmt(fx + step * (i - 1.5) * 2)} ${fmt(hipY + 24)}`,
        fill: "none",
        stroke: PAL.inkSoft,
        strokeWidth: 0.8,
        opacity: 0.55,
      }),
    );
  }

  const robeBottom = seated ? hipY + 26 : hipY + 30;
  return h(
    Group,
    { x, y, scale, flip: dir < 0, opacity },
    h("ellipse", { cx: 3, cy: 3, rx: seated ? 30 : 24, ry: 5.5, fill: PAL.ink, opacity: 0.14 }),
    backLeg,
    seated
      ? h("path", {
          d: `M -20 ${fmt(hipY + 12)} Q 4 ${fmt(hipY + 4)} 30 ${fmt(hipY + 16)} L 26 ${fmt(hipY + 28)} L -22 ${fmt(hipY + 28)} Z`,
          fill: robeShade,
          stroke: PAL.ink,
          strokeWidth: 1.2,
        })
      : null,
    h(
      Group,
      { rotate: lean, originX: 0, originY: hipY },
      backArm,
      h("path", {
        d: `M -16 ${fmt(shoulderY + 2)} Q -22 ${fmt(hipY - 18)} ${fmt(-21 - step * 2)} ${fmt(robeBottom)} L ${fmt(22 + step * 2)} ${fmt(robeBottom)} Q 21 ${fmt(hipY - 20)} 16 ${fmt(shoulderY + 2)} Q 0 ${fmt(shoulderY - 5)} -16 ${fmt(shoulderY + 2)} Z`,
        fill: female ? cloak : robe,
        stroke: PAL.ink,
        strokeWidth: 1.4,
        strokeLinejoin: "round",
      }),
      h("path", {
        d: `M -16 ${fmt(shoulderY + 2)} Q -22 ${fmt(hipY - 18)} ${fmt(-21 - step * 2)} ${fmt(robeBottom)} L -7 ${fmt(robeBottom)} Q -8 ${fmt(hipY - 20)} -5 ${fmt(shoulderY - 2)} Z`,
        fill: female ? shade(cloak, -0.12) : robeShade,
        opacity: 0.75,
      }),
      ...foldLines,
      female
        ? null
        : h(
            Group,
            null,
            h("path", {
              d: `M -16 ${fmt(shoulderY + 4)} Q -4 ${fmt(shoulderY + 16)} 18 ${fmt(hipY - 16)} L 14 ${fmt(hipY - 8)} Q -6 ${fmt(shoulderY + 24)} -18 ${fmt(shoulderY + 12)} Z`,
              fill: cloak,
              stroke: PAL.ink,
              strokeWidth: 1,
            }),
            h("line", { x1: -18, y1: fmt(hipY - 20), x2: 19, y2: fmt(hipY - 20), stroke: sash, strokeWidth: 5 }),
            h("path", { d: `M 4 ${fmt(hipY - 18)} l 5 16 l -4 -2 l -4 3 Z`, fill: sash, stroke: PAL.ink, strokeWidth: 0.6 }),
          ),
      h("path", { d: `M -14 ${fmt(shoulderY + 5)} Q -18 ${fmt(hipY - 16)} -19 ${fmt(robeBottom - 2)}`, fill: "none", stroke: rim, strokeWidth: 2, opacity: 0.75 }),
      h("rect", { x: -5, y: fmt(headY + 9), width: 10, height: 13, rx: 3, fill: shade(skin, -0.08), stroke: PAL.ink, strokeWidth: 1 }),
      h(
        Group,
        { rotate: headTilt, originX: 0, originY: headY + 14 },
        female
          ? h(
              Group,
              null,
              h("path", {
                d: `M -14 ${fmt(headY + 16)} Q -18 ${fmt(headY - 8)} 0 ${fmt(headY - 15)} Q 18 ${fmt(headY - 8)} 14 ${fmt(headY + 18)} Q 0 ${fmt(headY + 22)} -14 ${fmt(headY + 16)} Z`,
                fill: shade(cloak, 0.14),
                stroke: PAL.ink,
                strokeWidth: 1.2,
              }),
              h("ellipse", { cx: 3, cy: headY + 2, rx: 8, ry: 10, fill: skin, stroke: PAL.ink, strokeWidth: 0.9 }),
              h("path", { d: `M -9 ${fmt(headY + 4)} Q 0 ${fmt(headY - 9)} 11 ${fmt(headY - 3)}`, fill: "none", stroke: cloak, strokeWidth: 3.5 }),
            )
          : h(
              Group,
              null,
              h("ellipse", { cx: 1, cy: headY + 2, rx: 10.5, ry: 12.5, fill: skin, stroke: PAL.ink, strokeWidth: 1.1 }),
              h("path", { d: `M 10 ${fmt(headY)} l 4 3 l -4 2 Z`, fill: skin, stroke: PAL.ink, strokeWidth: 0.8 }),
              beard
                ? h("path", { d: `M -7 ${fmt(headY + 6)} Q 2 ${fmt(headY + 20)} 11 ${fmt(headY + 7)} Q 5 ${fmt(headY + 12)} -7 ${fmt(headY + 6)} Z`, fill: PAL.inkSoft, opacity: 0.9 })
                : null,
              h("line", { x1: 3, y1: headY - 1, x2: 7, y2: headY - 1, stroke: PAL.ink, strokeWidth: 1.2 }),
              h("path", {
                d: `M -13 ${fmt(headY - 3)} Q -12 ${fmt(headY - 15)} 1 ${fmt(headY - 15)} Q 14 ${fmt(headY - 14)} 14 ${fmt(headY - 2)} Q 2 ${fmt(headY - 7)} -13 ${fmt(headY - 3)} Z`,
                fill: turban,
                stroke: PAL.ink,
                strokeWidth: 1.1,
              }),
              h("path", {
                d: `M -11 ${fmt(headY - 6)} Q 1 ${fmt(headY - 11)} 13 ${fmt(headY - 6)} M -8 ${fmt(headY - 10)} Q 2 ${fmt(headY - 13)} 10 ${fmt(headY - 10)}`,
                fill: "none",
                stroke: PAL.inkSoft,
                strokeWidth: 0.8,
                opacity: 0.75,
              }),
              seed % 2 === 0
                ? h("path", { d: `M -12 ${fmt(headY - 3)} q -4 14 -2 24 l 5 -2 q -2 -12 0 -21 Z`, fill: turban, stroke: PAL.ink, strokeWidth: 0.8 })
                : null,
            ),
      ),
      frontArm,
      carry === "scroll"
        ? h(
            Group,
            { x: frontHand.ex + 4, y: frontHand.ey - 4, rotate: -18 },
            h("rect", { x: -3, y: -10, width: 8, height: 20, rx: 3, fill: PAL.paperLight, stroke: PAL.ink, strokeWidth: 1 }),
            h("line", { x1: -3, y1: 0, x2: 5, y2: 0, stroke: PAL.terra, strokeWidth: 1.6 }),
          )
        : carry === "staff"
          ? h("path", {
              d: `M ${fmt(frontHand.ex - 3)} ${fmt(frontHand.ey - 34)} L ${fmt(frontHand.ex)} ${fmt(frontHand.ey)} L ${fmt(frontHand.ex + 6)} 2`,
              stroke: PAL.leatherDeep,
              strokeWidth: 3,
              strokeLinecap: "round",
            })
          : carry === "rope"
            ? h("path", { d: `M ${fmt(frontHand.ex)} ${fmt(frontHand.ey)} q 26 12 58 6`, fill: "none", stroke: PAL.leatherDeep, strokeWidth: 2 })
            : carry === "spear"
              ? (() => {
                  const tilt = (lerp(-12, -54, spearDown) * Math.PI) / 180;
                  const sx = Math.sin(tilt);
                  const sy = Math.cos(tilt);
                  const tx = frontHand.ex - sx * 74;
                  const ty = frontHand.ey - sy * 74;
                  return h(
                    Group,
                    null,
                    h("line", {
                      x1: fmt(tx),
                      y1: fmt(ty),
                      x2: fmt(frontHand.ex + sx * 58),
                      y2: fmt(frontHand.ey + sy * 58),
                      stroke: PAL.leatherDeep,
                      strokeWidth: 2.6,
                      strokeLinecap: "round",
                    }),
                    h("path", {
                      d: `M ${fmt(tx)} ${fmt(ty)} l ${fmt(-sx * 13 - sy * 3.4)} ${fmt(-sy * 13 + sx * 3.4)} l ${fmt(sy * 6.8)} ${fmt(-sx * 6.8)} Z`,
                      fill: PAL.inkSoft,
                      stroke: PAL.ink,
                      strokeWidth: 0.7,
                    }),
                  );
                })()
              : null,
    ),
    frontLeg,
  );
}

export function CamelRig(props) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    facing = 1,
    coat = "url(#camelCoat)",
    line = PAL.leatherDeep,
    walk = 0,
    kneel = 0,
    nod = 0,
    tail = 0,
    saddle = true,
    pack = true,
    blanket = "url(#blanketWeave)",
    opacity = 1,
    chewing = false,
  } = props;
  const dir = facing >= 0 ? 1 : -1;
  const drop = kneel * 34;
  const s1 = Math.sin(walk * TAU);
  const s2 = Math.sin(walk * TAU + Math.PI);
  const bodyBob = Math.abs(Math.cos(walk * TAU)) * 2;

  function camelLeg(ax, ay, swing, back, key) {
    const kneeX = ax + swing * 7;
    const kneeY = lerp(ay + 36, ay + 22, kneel);
    const footX = ax - swing * 9 + kneel * (back ? -14 : 12);
    const footY = lerp(ay + 76, ay + 48, kneel);
    return h(
      Group,
      { key },
      h("path", {
        d: `M ${ax} ${ay} Q ${fmt(ax + swing * 3)} ${fmt(ay + 18)} ${fmt(kneeX)} ${fmt(kneeY)} L ${fmt(footX)} ${fmt(footY)}`,
        fill: "none",
        stroke: line,
        strokeWidth: 11,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      }),
      h("path", {
        d: `M ${ax} ${ay} Q ${fmt(ax + swing * 3)} ${fmt(ay + 18)} ${fmt(kneeX)} ${fmt(kneeY)} L ${fmt(footX)} ${fmt(footY)}`,
        fill: "none",
        stroke: back ? PAL.camelShade : PAL.camel,
        strokeWidth: 8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      }),
      h("ellipse", { cx: fmt(footX + 3), cy: fmt(footY + 2), rx: 8, ry: 3.6, fill: back ? PAL.camelShade : PAL.camel, stroke: line, strokeWidth: 1.1 }),
    );
  }

  const chewY = chewing ? Math.sin(walk * TAU * 2) * 1.4 : 0;
  return h(
    Group,
    { x, y, scale, flip: dir < 0, opacity },
    h("ellipse", { cx: 0, cy: 4, rx: 66, ry: 7, fill: PAL.ink, opacity: 0.12 * (1 - kneel * 0.4) }),
    camelLeg(-32, -62 + drop, s2, true, "cl1"),
    camelLeg(30, -62 + drop, s1, true, "cl2"),
    h(
      Group,
      { y: drop - bodyBob },
      h("path", {
        d: `M -52 -78 Q -58 -96 -40 -98 Q -24 -126 -8 -118 Q 2 -114 10 -100 Q 30 -102 44 -92 Q 54 -84 50 -68 Q 20 -58 -12 -60 Q -40 -60 -52 -78 Z`,
        fill: coat,
        stroke: line,
        strokeWidth: 1.6,
        strokeLinejoin: "round",
      }),
      h("path", { d: "M -44 -72 Q -10 -63 44 -72", fill: "none", stroke: PAL.camelShade, strokeWidth: 3, opacity: 0.6 }),
      h("path", { d: `M -50 -80 Q ${fmt(-60 + tail * 6)} -62 ${fmt(-55 + tail * 8)} -46`, fill: "none", stroke: line, strokeWidth: 3.4, strokeLinecap: "round" }),
      h(
        Group,
        { rotate: nod, originX: 42, originY: -88 },
        h("path", { d: "M 36 -92 Q 50 -118 54 -146 Q 56 -160 68 -162 L 76 -152 Q 68 -126 60 -102 Q 54 -86 46 -80 Z", fill: coat, stroke: line, strokeWidth: 1.5 }),
        h("path", { d: "M 58 -148 Q 62 -126 54 -100", fill: "none", stroke: PAL.camelLight, strokeWidth: 2, opacity: 0.8 }),
        h("path", { d: `M 64 -166 Q 80 -170 91 -161 L 93 ${fmt(-153 + chewY)} Q 80 -149 66 -153 Q 60 -158 64 -166 Z`, fill: coat, stroke: line, strokeWidth: 1.4 }),
        h("path", { d: "M 66 -165 l -5 -9 q 6 -1 9 7 Z", fill: PAL.camelShade, stroke: line, strokeWidth: 1 }),
        h("circle", { cx: 75, cy: -162, r: 1.7, fill: PAL.ink }),
        h("circle", { cx: 90, cy: -158, r: 1.1, fill: line }),
        h("path", { d: "M 66 -159 L 91 -156 M 82 -162 L 80 -151", fill: "none", stroke: PAL.terraDeep, strokeWidth: 1.4 }),
      ),
      saddle
        ? h(
            Group,
            null,
            h("path", { d: "M -34 -96 L 26 -98 L 32 -72 L -38 -70 Z", fill: blanket, stroke: PAL.ink, strokeWidth: 1.2 }),
            ...[-32, -20, -8, 4, 16, 27].map((tx, i) =>
              h("line", { key: `tg${i}`, x1: tx, y1: -70, x2: tx - 1, y2: -64, stroke: PAL.brassPale, strokeWidth: 1.3 }),
            ),
            h("path", { d: "M -24 -104 Q -18 -118 -12 -104 M 14 -105 Q 20 -120 26 -104", fill: "none", stroke: PAL.leatherDeep, strokeWidth: 4, strokeLinecap: "round" }),
            h("rect", { x: -22, y: -106, width: 42, height: 7, rx: 3, fill: PAL.leather, stroke: PAL.leatherDeep, strokeWidth: 1 }),
            h("path", { d: "M -18 -72 Q -14 -58 -12 -58 M 20 -72 Q 16 -58 14 -58", fill: "none", stroke: PAL.leatherDeep, strokeWidth: 2.2 }),
            pack
              ? h(
                  Group,
                  null,
                  h("path", { d: "M -40 -92 q -8 12 -2 24 l 15 0 l 2 -24 Z", fill: PAL.leather, stroke: PAL.leatherDeep, strokeWidth: 1.1 }),
                  h("line", { x1: -40, y1: -82, x2: -26, y2: -82, stroke: PAL.brassPale, strokeWidth: 1.2 }),
                  h("path", { d: "M 26 -94 q 8 10 5 22 l -14 2 l -2 -24 Z", fill: PAL.leatherLight, stroke: PAL.leatherDeep, strokeWidth: 1.1 }),
                )
              : null,
          )
        : null,
    ),
    camelLeg(-26, -60 + drop * 0.7, s1, false, "cl3"),
    camelLeg(36, -60 + drop * 0.7, s2, false, "cl4"),
  );
}

export function GoatRig({ x = 0, y = 0, scale = 1, facing = 1, coat = "#E9E1D1", patch = PAL.stoneDark, walk = 0, headDown = 0, milch = true, seed = 1 }) {
  // horizontal mirror handled by flip on root Group (never negative uniform scale)
  const dir = facing >= 0 ? 1 : -1;
  const s1 = Math.sin(walk * TAU);
  const s2 = Math.sin(walk * TAU + Math.PI);
  const legs = [ [-16, s2, true], [15, s1, true], [-13, s1, false], [18, s2, false] ].map(([lx, sw, back], i) =>
    h("path", {
      key: `gl${i}`,
      d: `M ${lx} -24 L ${fmt(lx + sw * 4)} -11 L ${fmt(lx - sw * 4)} 0`,
      fill: "none",
      stroke: back ? shade(patch, 0.15) : PAL.inkSoft,
      strokeWidth: 3.6,
      strokeLinecap: "round",
      strokeLinejoin: "round",
    }),
  );
  return h(
    Group,
    { x, y, scale, flip: dir < 0 },
    h("ellipse", { cx: 0, cy: 2, rx: 24, ry: 3.5, fill: PAL.ink, opacity: 0.12 }),
    legs[0],
    legs[1],
    h("path", { d: "M -24 -34 Q -8 -42 18 -36 Q 27 -31 23 -22 Q 0 -18 -22 -23 Q -28 -28 -24 -34 Z", fill: coat, stroke: PAL.inkSoft, strokeWidth: 1.2 }),
    seed % 2 === 0
      ? h("path", { d: "M -10 -38 q 10 -2 16 4 q -4 9 -15 8 Z", fill: patch, opacity: 0.85 })
      : h("path", { d: "M -22 -33 q 8 -5 13 2 l -4 8 l -10 -2 Z", fill: patch, opacity: 0.8 }),
    milch
      ? h("ellipse", { cx: -8, cy: -21, rx: 6, ry: 3.8, fill: "#D8B39B", stroke: PAL.inkSoft, strokeWidth: 0.7 })
      : null,
    h("path", { d: "M -24 -34 l -6 -6", stroke: patch, strokeWidth: 3, strokeLinecap: "round" }),
    h(
      Group,
      { rotate: headDown * 32, originX: 20, originY: -33 },
      h("path", { d: "M 18 -34 Q 26 -42 34 -38 L 38 -31 Q 31 -27 23 -28 Z", fill: patch, stroke: PAL.ink, strokeWidth: 1 }),
      h("path", { d: "M 25 -40 q -3 -8 3 -11 M 29 -39 q 1 -8 6 -10", fill: "none", stroke: PAL.leatherDeep, strokeWidth: 1.6, strokeLinecap: "round" }),
      h("path", { d: "M 29 -28 q 2 6 -1 8", fill: "none", stroke: patch, strokeWidth: 2, strokeLinecap: "round" }),
      h("circle", { cx: 31, cy: -35, r: 1.1, fill: PAL.paperLight }),
    ),
    legs[2],
    legs[3],
  );
}

export function GoatHerd({ x, y, scale = 1, p = 1, walk = 0, count = 5, eraseP = 0, facing = 1 }) {
  const goats = [];
  for (let i = 0; i < count; i += 1) {
    const row = i % 2;
    const gx = -i * 54 * facing + row * 16;
    const gy = row * 16 - Math.floor(i / 2) * 4;
    const gp = clamp(p * (count + 1) - i * 0.8);
    goats.push(
      h(GoatRig, {
        key: `gh${i}`,
        x: gx + (1 - easeOut(gp)) * 36 * facing,
        y: gy,
        scale: (i === 0 ? 1 : 0.88 + hash(i * 3.1) * 0.18) * scale,
        facing,
        walk: walk + i * 0.21,
        coat: i % 3 === 0 ? "#EFE8DA" : i % 3 === 1 ? "#D9CBB6" : "#F5F0E6",
        patch: i % 2 ? PAL.stoneDark : PAL.leatherDeep,
        milch: true,
        seed: i + 1,
      }),
    );
  }
  return h(Group, { x, y }, ...goats);
}

export function FootprintTrail({ points, p = 1, eraseP = 0, tone = "ink" }) {
  const marks = [];
  for (let i = 0; i < points.length; i += 1) {
    const [fx, fy, ang = 0] = points[i];
    const show = clamp(p * points.length - i);
    const gone = clamp(eraseP * points.length - (points.length - 1 - i));
    const op = show * (1 - gone * 0.92);
    if (op <= 0.01) continue;
    const side = i % 2 === 0 ? -4 : 4;
    marks.push(
      h(
        Group,
        { key: `fp${i}`, x: fx, y: fy + side, rotate: ang, opacity: op },
        h("ellipse", { cx: 0, cy: 0, rx: 5.5, ry: 2.8, fill: PAL.leatherDeep, opacity: 0.55 }),
        gone > 0.1
          ? h("path", { d: "M -7 -4 L 7 4 M -6 4 L 6 -4", stroke: PAL.oliveDeep, strokeWidth: 1.4, opacity: gone })
          : null,
      ),
    );
  }
  return h(Group, null, ...marks);
}

export function HorseRig(props) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    facing = -1,
    sink = 0,
    walk = 0,
    toss = 0,
    rider = true,
    riderLean = 0,
    spearDown = 0,
    coat = "#7A5038",
  } = props;
  const dir = facing >= 0 ? 1 : -1;
  const sk = easeOut(sink);
  const pitch = sk * 11;
  const bodyY = sk * 16;
  const s1 = Math.sin(walk * TAU) * (1 - sk);
  const s2 = Math.sin(walk * TAU + Math.PI) * (1 - sk);

  function hLeg(ax, front, sw, back, key) {
    const sinkDrop = front ? sk * 30 : 0;
    const kneeX = ax + sw * 9 + (front ? sk * 4 : -sk * 3);
    const kneeY = -38 + bodyY * 0.5;
    const hoofY = front ? sk * 30 : 0;
    const col = back ? shade(coat, -0.15) : coat;
    return h(
      Group,
      { key },
      h("path", {
        d: `M ${ax} ${fmt(-66 + bodyY)} L ${fmt(kneeX)} ${fmt(kneeY)} L ${fmt(ax - sw * 7)} ${fmt(hoofY - sinkDrop * 0.2)}`,
        fill: "none",
        stroke: PAL.ink,
        strokeWidth: 10,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      }),
      h("path", {
        d: `M ${ax} ${fmt(-66 + bodyY)} L ${fmt(kneeX)} ${fmt(kneeY)} L ${fmt(ax - sw * 7)} ${fmt(hoofY - sinkDrop * 0.2)}`,
        fill: "none",
        stroke: col,
        strokeWidth: 7,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      }),
      front && sk > 0.05
        ? h(
            Group,
            { opacity: sk },
            h("line", { x1: kneeX - 10, y1: kneeY, x2: kneeX + 10, y2: kneeY, stroke: PAL.terra, strokeWidth: 1.2, strokeDasharray: "3 2" }),
            h(Txt, { x: kneeX + 13, y: kneeY + 4, size: 9.5, family: FONT.mono, weight: 600, fill: PAL.terraDeep, children: "LUTUT" }),
          )
        : null,
    );
  }

  return h(
    Group,
    { x, y, scale, flip: dir < 0 },
    h("ellipse", { cx: 0, cy: 3, rx: 64, ry: 7, fill: PAL.ink, opacity: 0.14 }),
    sk > 0.02
      ? h(
          Group,
          { opacity: sk },
          h("path", { d: "M 22 0 L 74 0 L 70 34 L 28 36 Z", fill: PAL.stoneMid, stroke: PAL.stoneDark, strokeWidth: 1 }),
          h("path", { d: "M 22 0 L 74 0 L 70 34 L 28 36 Z", fill: "url(#crossStone)", opacity: 0.65 }),
          h("ellipse", { cx: 36, cy: 1, rx: 11, ry: 4, fill: PAL.stoneDark }),
          h("ellipse", { cx: 54, cy: 1, rx: 11, ry: 4, fill: PAL.stoneDark }),
        )
      : null,
    hLeg(-36, false, s2, true, "hl1"),
    hLeg(34, true, s1, true, "hl2"),
    h(
      Group,
      { rotate: pitch, originX: -34, originY: -64 },
      h("path", {
        d: `M -52 ${fmt(-78 + bodyY)} Q -58 ${fmt(-94 + bodyY)} -38 ${fmt(-96 + bodyY)} Q -6 ${fmt(-102 + bodyY)} 34 ${fmt(-94 + bodyY)} Q 50 ${fmt(-88 + bodyY)} 46 ${fmt(-68 + bodyY)} Q 10 ${fmt(-58 + bodyY)} -34 ${fmt(-62 + bodyY)} Q -50 ${fmt(-66 + bodyY)} -52 ${fmt(-78 + bodyY)} Z`,
        fill: coat,
        stroke: PAL.ink,
        strokeWidth: 1.6,
      }),
      h("path", { d: `M -50 ${fmt(-84 + bodyY)} Q -68 ${fmt(-74 + bodyY)} -70 ${fmt(-50 + bodyY)}`, fill: "none", stroke: PAL.ink, strokeWidth: 6, strokeLinecap: "round" }),
      h(
        Group,
        { rotate: -toss * 10 - sk * 8, originX: 36, originY: -88 + bodyY },
        h("path", {
          d: `M 30 ${fmt(-90 + bodyY)} Q 44 ${fmt(-118 + bodyY)} 52 ${fmt(-136 + bodyY)} L 66 ${fmt(-132 + bodyY)} Q 58 ${fmt(-106 + bodyY)} 48 ${fmt(-82 + bodyY)} Z`,
          fill: coat,
          stroke: PAL.ink,
          strokeWidth: 1.5,
        }),
        h("path", { d: `M 32 ${fmt(-94 + bodyY)} Q 44 ${fmt(-120 + bodyY)} 52 ${fmt(-138 + bodyY)}`, fill: "none", stroke: PAL.ink, strokeWidth: 5, strokeDasharray: "5 3" }),
        h("path", {
          d: `M 54 ${fmt(-142 + bodyY)} Q 68 ${fmt(-146 + bodyY)} 78 ${fmt(-134 + bodyY)} L 74 ${fmt(-124 + bodyY)} L 56 ${fmt(-128 + bodyY)} Z`,
          fill: coat,
          stroke: PAL.ink,
          strokeWidth: 1.4,
        }),
        h("path", { d: `M 58 ${fmt(-141 + bodyY)} l -2 -9 l 6 7 Z`, fill: coat, stroke: PAL.ink, strokeWidth: 1 }),
        h("circle", { cx: 65, cy: -136 + bodyY, r: 1.6, fill: PAL.ink }),
        h("path", { d: `M 58 ${fmt(-132 + bodyY)} L 76 ${fmt(-129 + bodyY)}`, stroke: PAL.brassPale, strokeWidth: 1.6 }),
      ),
      h("path", {
        d: `M -22 ${fmt(-94 + bodyY)} L 20 ${fmt(-95 + bodyY)} L 24 ${fmt(-72 + bodyY)} L -26 ${fmt(-72 + bodyY)} Z`,
        fill: PAL.terraDeep,
        stroke: PAL.brassPale,
        strokeWidth: 1.2,
      }),
      h("path", { d: `M -16 ${fmt(-98 + bodyY)} Q -2 ${fmt(-104 + bodyY)} 14 ${fmt(-98 + bodyY)}`, fill: "none", stroke: PAL.leatherDeep, strokeWidth: 5, strokeLinecap: "round" }),
      rider
        ? h(
            Group,
            { y: bodyY * 0.6 },
            h("path", { d: "M -8 -100 L 10 -74 L 20 -50", fill: "none", stroke: PAL.inkSoft, strokeWidth: 7, strokeLinecap: "round" }),
            h("path", { d: "M 16 -52 l 10 2 l 0 5 l -12 -1 Z", fill: PAL.leatherDeep, stroke: PAL.ink, strokeWidth: 0.9 }),
            h(FigureRig, {
              x: -6,
              y: -50,
              scale: 0.75,
              facing: 1,
              robe: PAL.paperDeep,
              robeShade: PAL.stone,
              cloak: PAL.leatherDeep,
              turban: PAL.paperLight,
              lean: riderLean + sk * 10,
              armR: lerp(-58, -32, spearDown),
              foreR: lerp(-24, -16, spearDown),
              armL: -18,
              foreL: -26,
              carry: "spear",
              spearDown,
              seed: 4,
              beard: true,
            }),
          )
        : null,
    ),
    hLeg(-30, false, s1, false, "hl3"),
    hLeg(40, true, s2, false, "hl4"),
  );
}

export function SamurSprig({ x, y, scale = 1, p = 1, labels = true, sway = 0 }) {
  const grow = easeOut(p);
  const leaflets = [];
  const branches = [ { t: 0.28, side: -1, len: 56 }, { t: 0.46, side: 1, len: 64 }, { t: 0.64, side: -1, len: 50 }, { t: 0.8, side: 1, len: 42 } ];
  for (let b = 0; b < branches.length; b += 1) {
    const br = branches[b];
    const by = -br.t * 150;
    const bx = Math.sin(br.t * 2.4) * 8;
    const bp = clamp(grow * 1.5 - br.t * 0.6);
    const tipX = bx + br.side * br.len * bp;
    const tipY = by - br.len * 0.55 * bp;
    leaflets.push(
      h("path", {
        key: `sb${b}`,
        d: `M ${fmt(bx)} ${fmt(by)} Q ${fmt((bx + tipX) / 2)} ${fmt(by - 14 * bp)} ${fmt(tipX)} ${fmt(tipY)}`,
        fill: "none",
        stroke: PAL.oliveDeep,
        strokeWidth: 2,
      }),
    );
    for (let i = 1; i <= 5; i += 1) {
      const k = (i / 6) * bp;
      const lx = lerp(bx, tipX, k);
      const ly = lerp(by, tipY, k) - Math.sin(k * Math.PI) * 8;
      for (const s of [-1, 1]) {
        leaflets.push(
          h("ellipse", {
            key: `lf${b}-${i}-${s}`,
            cx: fmt(lx + s * 4 * br.side),
            cy: fmt(ly + s * 4.5),
            rx: 6.5 * bp,
            ry: 2.8 * bp,
            fill: i % 2 ? PAL.olive : shade(PAL.olive, 0.18),
            stroke: PAL.oliveDeep,
            strokeWidth: 0.6,
            transform: `rotate(${br.side * -28 + s * 24} ${fmt(lx)} ${fmt(ly)})`,
          }),
        );
      }
    }
    leaflets.push(
      h("path", { key: `th${b}`, d: `M ${fmt(bx + br.side * 3)} ${fmt(by + 4)} l ${fmt(br.side * 7 * bp)} 5`, stroke: PAL.brassDeep, strokeWidth: 1.4, strokeLinecap: "round" }),
    );
  }
  return h(
    Group,
    { x, y, scale, rotate: sway, originX: 0, originY: 0, opacity: clamp(p * 1.6) },
    h("path", { d: `M 0 0 Q -8 ${fmt(-60 * grow)} 8 ${fmt(-150 * grow)}`, fill: "none", stroke: PAL.leatherDeep, strokeWidth: 3.2, strokeLinecap: "round" }),
    ...leaflets,
    h("path", { d: `M 6 ${fmt(-118 * grow)} q 14 10 10 28 q -8 -6 -10 -28 Z`, fill: PAL.brassPale, stroke: PAL.brassDeep, strokeWidth: 1, opacity: clamp((grow - 0.6) / 0.4) }),
    labels
      ? h(
          Group,
          { opacity: clamp((grow - 0.55) / 0.45) },
          h("line", { x1: 34, y1: -96, x2: 96, y2: -118, stroke: PAL.oliveDeep, strokeWidth: 1 }),
          h(Txt, { x: 100, y: -120, size: 13, family: FONT.serif, weight: 700, fill: PAL.oliveDeep, children: "Daun samur" }),
          h(Txt, { x: 100, y: -104, size: 10, family: FONT.serif, italic: true, fill: PAL.inkSoft, children: "pakan penguat safar" }),
          h("line", { x1: 10, y1: -42, x2: 86, y2: -34, stroke: PAL.brassDeep, strokeWidth: 1 }),
          h(Txt, { x: 90, y: -31, size: 10.5, family: FONT.mono, fill: PAL.inkSoft, children: "ranting & duri" }),
        )
      : null,
  );
}

export function ProvisionRig({ x, y, scale = 1, splitP = 0, waterP = 0, foodP = 0, cutP = 0 }) {
  const sp = easeOut(splitP);
  const gap = sp * 13;
  const weave = [];
  for (let i = 0; i < 22; i += 1) {
    const wx = -132 + i * 12.5;
    const dip = Math.sin((i / 21) * Math.PI) * 14;
    weave.push(
      h("path", {
        key: `wv${i}`,
        d: `M ${fmt(wx)} ${fmt(-6 + dip - gap / 2)} l 6 0 M ${fmt(wx)} ${fmt(6 + dip + gap / 2)} l 6 0`,
        stroke: i % 2 ? PAL.brassPale : PAL.terraDeep,
        strokeWidth: 2,
        opacity: 0.85,
      }),
    );
  }
  const strapWater = easeOut(waterP);
  const strapFood = easeOut(foodP);
  return h(
    Group,
    { x, y, scale },
    h("path", {
      d: `M -134 -18 Q 0 8 134 -18 L 134 ${fmt(-2 - gap / 2)} Q 0 ${fmt(22 - gap / 2)} -134 ${fmt(-2 - gap / 2)} Z`,
      fill: "url(#beltWeave)",
      stroke: PAL.terraDeep,
      strokeWidth: 1.3,
    }),
    h("path", {
      d: `M -134 ${fmt(2 + gap / 2)} Q 0 ${fmt(26 + gap / 2)} 134 ${fmt(2 + gap / 2)} L 134 18 Q 0 42 -134 18 Z`,
      fill: "url(#beltWeave)",
      stroke: PAL.terraDeep,
      strokeWidth: 1.3,
    }),
    ...weave,
    sp > 0.02 && sp < 0.99
      ? h("line", { x1: fmt(lerp(-134, 134, cutP)), y1: 8, x2: 134, y2: -4, stroke: PAL.ink, strokeWidth: 1.2, strokeDasharray: "4 3" })
      : null,
    h(
      Group,
      { x: -185, y: 74, opacity: clamp(strapWater * 1.6) },
      h("path", { d: "M -18 -44 Q -30 -12 -24 34 Q 0 48 24 34 Q 30 -12 18 -44 Q 0 -52 -18 -44 Z", fill: PAL.leather, stroke: PAL.leatherDeep, strokeWidth: 1.6 }),
      h("path", { d: "M -18 -44 Q -30 -12 -24 34 Q 0 48 24 34 Q 30 -12 18 -44 Q 0 -52 -18 -44 Z", fill: "url(#leatherHatch)", opacity: 0.5 }),
      h("rect", { x: -10, y: -52, width: 20, height: 10, rx: 2, fill: PAL.leatherLight, stroke: PAL.leatherDeep, strokeWidth: 1 }),
      h("path", {
        d: `M -14 -46 Q 0 ${fmt(-40 - 6 * strapWater)} 14 -46 M 0 -44 l ${fmt(-10 * strapWater)} ${fmt(-14 * strapWater)} M 0 -44 l ${fmt(11 * strapWater)} ${fmt(-12 * strapWater)}`,
        fill: "none",
        stroke: PAL.terra,
        strokeWidth: 3.2,
        strokeLinecap: "round",
      }),
      h("path", { d: "M 14 -38 Q 22 -4 16 28", fill: "none", stroke: PAL.leatherLight, strokeWidth: 2, opacity: 0.8 }),
      h(Txt, { x: 0, y: 64, size: 11.5, family: FONT.mono, weight: 600, anchor: "middle", fill: PAL.verdigrisDeep, children: "SIQĀ’ · AIR" }),
      h(Txt, { x: 0, y: 80, size: 10.5, family: FONT.sans, weight: 600, anchor: "middle", fill: PAL.inkSoft, children: "ikat bagian 1" }),
    ),
    h(
      Group,
      { x: 185, y: 74, opacity: clamp(strapFood * 1.6) },
      h("ellipse", { cx: 0, cy: 12, rx: 44, ry: 18, fill: PAL.brassPale, stroke: PAL.leatherDeep, strokeWidth: 1.5 }),
      h("path", { d: "M -44 12 Q -36 42 0 44 Q 36 42 44 12 Q 0 28 -44 12 Z", fill: PAL.leatherLight, stroke: PAL.leatherDeep, strokeWidth: 1.4 }),
      h("ellipse", { cx: 0, cy: 10, rx: 34, ry: 11, fill: PAL.paperDeep, stroke: PAL.brassDeep, strokeWidth: 1 }),
      h("path", { d: "M -18 8 q 8 -9 16 0 q 8 -8 18 1 q -10 7 -34 -1 Z", fill: PAL.camelShade, opacity: 0.85 }),
      h("path", {
        d: `M ${fmt(-36 * strapFood)} 6 Q 0 ${fmt(22 * strapFood)} ${fmt(36 * strapFood)} 6 M 0 16 l -10 -12 M 0 16 l 12 -11`,
        fill: "none",
        stroke: PAL.terra,
        strokeWidth: 3.2,
        strokeLinecap: "round",
      }),
      h(Txt, { x: 0, y: 64, size: 11.5, family: FONT.mono, weight: 600, anchor: "middle", fill: PAL.terraDeep, children: "SUFRAH · BEKAL" }),
      h(Txt, { x: 0, y: 80, size: 10.5, family: FONT.sans, weight: 600, anchor: "middle", fill: PAL.inkSoft, children: "ikat bagian 2" }),
    ),
    h("path", {
      d: `M -134 ${fmt(10 + gap / 2)} Q ${fmt(-158 * strapWater)} ${fmt(44 * strapWater)} -172 ${fmt(42 * strapWater)}`,
      fill: "none",
      stroke: PAL.terra,
      strokeWidth: 4,
      strokeLinecap: "round",
      opacity: strapWater,
    }),
    h("path", {
      d: `M 134 ${fmt(-10 - gap / 2)} Q ${fmt(158 * strapFood)} ${fmt(22 * strapFood)} 160 ${fmt(60 * strapFood)}`,
      fill: "none",
      stroke: PAL.terra,
      strokeWidth: 4,
      strokeLinecap: "round",
      opacity: strapFood,
    }),
  );
}

export function MilkWarmingPlate({ x, y, scale = 1, fillP = 1, heatP = 0 }) {
  const hp = easeOut(heatP);
  const stoneY = lerp(-54, 4, hp);
  return h(
    Group,
    { x, y, scale },
    h("ellipse", { cx: 0, cy: 24, rx: 52, ry: 10, fill: PAL.ink, opacity: 0.12 }),
    h("path", { d: "M -50 -8 Q -44 32 0 34 Q 44 32 50 -8 Z", fill: PAL.leather, stroke: PAL.leatherDeep, strokeWidth: 1.6 }),
    h("ellipse", { cx: 0, cy: -8, rx: 50, ry: 14, fill: PAL.leatherDeep, stroke: PAL.ink, strokeWidth: 1.2 }),
    h("ellipse", { cx: 0, cy: -8, rx: 43 * clamp(fillP), ry: 10 * clamp(fillP), fill: PAL.milk, stroke: PAL.paperEdge, strokeWidth: 1 }),
    hp > 0.05 ? h("ellipse", { cx: 0, cy: -8, rx: 62 * hp, ry: 22 * hp, fill: "url(#emberGlow)" }) : null,
    h("ellipse", { cx: 6, cy: stoneY, rx: 11, ry: 8, fill: mixColor(PAL.stoneDark, PAL.ember, 1 - hp * 0.55), stroke: PAL.ink, strokeWidth: 1.2 }),
    h("path", { d: `M 42 -66 L ${fmt(12)} ${fmt(stoneY - 3)} M 48 -60 L ${fmt(16)} ${fmt(stoneY + 2)}`, stroke: PAL.inkSoft, strokeWidth: 2.4, strokeLinecap: "round" }),
    hp > 0.75
      ? h("path", { d: "M -14 -24 q -5 -10 0 -18 M 4 -26 q -5 -10 0 -18 M 20 -24 q -5 -10 0 -18", fill: "none", stroke: PAL.inkFaint, strokeWidth: 1.2, opacity: (hp - 0.75) * 3 })
      : null,
  );
}

export function CaveCutaway({ x, y, w = 920, h: height = 560, p = 1, nearP = 0, calmP = 0, sightP = 0 }) {
  const cx = w * 0.56;
  const cy = height * 0.56;
  const strata = [];
  for (let i = 0; i < 9; i += 1) {
    const yy = 70 + i * 52;
    const pts = [];
    for (let k = 0; k <= 14; k += 1) {
      const xx = 30 + (k / 14) * (w - 60);
      const ridge = Math.max(0, 1 - Math.abs(xx - cx) / (w * 0.42)) * (150 - i * 9);
      pts.push([xx, yy - ridge + fbm(40 + i, k * 0.5) * 10]);
    }
    strata.push(
      h("path", { key: `st${i}`, d: smoothPath(pts, false, 0.4), fill: "none", stroke: i % 2 ? PAL.stoneDark : PAL.stoneDeep, strokeWidth: i % 3 === 0 ? 1.3 : 0.8, opacity: 0.55 * p }),
    );
  }
  const ridgeTop = [
    [24, height * 0.62],
    [w * 0.18, height * 0.5],
    [w * 0.33, height * 0.34],
    [w * 0.46, height * 0.16],
    [w * 0.55, height * 0.1],
    [w * 0.63, height * 0.15],
    [w * 0.74, height * 0.32],
    [w * 0.88, height * 0.48],
    [w - 24, height * 0.6],
  ];
  const mass = [...ridgeTop, [w - 24, height - 34], [24, height - 34]];
  const climbPath = [ [44, height - 44], [w * 0.2, height * 0.56], [w * 0.34, height * 0.42], [w * 0.45, height * 0.33], [cx - 74, cy - 16] ];
  return h(
    Group,
    { x, y },
    h("path", { d: smoothPath(mass, true, 0.25), fill: "url(#stoneFace)", stroke: PAL.inkSoft, strokeWidth: 1.8, opacity: p }),
    h("path", { d: smoothPath(mass, true, 0.25), fill: "url(#crossStone)", opacity: 0.28 * p }),
    h(Group, { opacity: p }, ...strata),
    h("path", {
      d: smoothPath(
        ridgeTop.map(([rx, ry]) => [rx + 12, ry + 34]),
        false,
        0.3,
      ),
      fill: "none",
      stroke: PAL.paperLight,
      strokeWidth: 1.4,
      opacity: 0.6 * p,
    }),
    h("path", {
      d: `M ${fmt(cx - 118)} ${fmt(cy + 44)} Q ${fmt(cx - 128)} ${fmt(cy - 28)} ${fmt(cx - 62)} ${fmt(cy - 48)} Q ${fmt(cx + 12)} ${fmt(cy - 62)} ${fmt(cx + 108)} ${fmt(cy - 36)} Q ${fmt(cx + 126)} ${fmt(cy + 12)} ${fmt(cx + 110)} ${fmt(cy + 46)} Z`,
      fill: "url(#caveDepth)",
      stroke: PAL.ink,
      strokeWidth: 2,
    }),
    h("path", {
      d: `M ${fmt(cx - 118)} ${fmt(cy + 44)} Q ${fmt(cx - 128)} ${fmt(cy - 28)} ${fmt(cx - 62)} ${fmt(cy - 48)} Q ${fmt(cx - 20)} ${fmt(cy - 58)} ${fmt(cx + 30)} ${fmt(cy - 52)}`,
      fill: "none",
      stroke: PAL.stoneMid,
      strokeWidth: 3,
      opacity: 0.7,
    }),
    h("ellipse", { cx: cx + 42, cy: cy + 2, rx: 92 * calmP, ry: 54 * calmP, fill: "url(#calmWash)", opacity: calmP }),
    h("path", { d: `M ${fmt(cx - 108)} ${fmt(cy + 44)} L ${fmt(cx + 110)} ${fmt(cy + 46)}`, stroke: PAL.stoneDark, strokeWidth: 2 }),
    h(RoutePath, { points: climbPath, p: easeOut(p), tone: "ink", width: 2, dashed: true, arrow: false, ticks: true }),
    h(FigureRig, {
      x: cx - 52,
      y: cy + 42,
      scale: 0.66,
      facing: 1,
      pose: "sit",
      robe: PAL.paperDeep,
      robeShade: PAL.stone,
      cloak: PAL.verdigrisDeep,
      turban: PAL.paperLight,
      headTilt: lerp(-10, 2, calmP),
      armR: lerp(-38, -14, calmP),
      foreR: lerp(-52, -24, calmP),
      rim: PAL.verdigrisPale,
      seed: 3,
    }),
    h("path", { d: `M ${fmt(cx + 18)} ${fmt(cy + 38)} l 62 0 l 6 7 l -72 0 Z`, fill: PAL.verdigrisPale, stroke: PAL.verdigrisMid, strokeWidth: 1, opacity: 0.85 }),
    h("path", { d: `M ${fmt(cx + 88)} ${fmt(cy + 38)} L ${fmt(cx + 94)} ${fmt(cy - 26)}`, stroke: PAL.leatherLight, strokeWidth: 2.6, strokeLinecap: "round" }),
    h("path", { d: `M ${fmt(cx + 52)} ${fmt(cy + 36)} q 8 -16 22 -6 l 2 8 l -24 0 Z`, fill: PAL.leather, stroke: PAL.leatherLight, strokeWidth: 1 }),
    nearP > 0.02
      ? h(
          Group,
          { x: cx - 46, y: cy - 126 + (1 - easeOut(nearP)) * -18, opacity: nearP },
          h("path", { d: "M -14 -34 L -12 -6 M 12 -34 L 10 -6", stroke: PAL.inkSoft, strokeWidth: 9, strokeLinecap: "round" }),
          h("path", { d: "M -18 -6 l 14 2 l 0 5 l -16 -1 Z M 4 -6 l 14 2 l 0 5 l -16 -1 Z", fill: PAL.leatherDeep, stroke: PAL.ink, strokeWidth: 1 }),
        )
      : null,
    sightP > 0.02
      ? h(
          Group,
          { opacity: sightP },
          h("path", {
            d: `M ${fmt(cx - 34)} ${fmt(cy - 128)} L ${fmt(cx - 30)} ${fmt(cy - 86)}`,
            stroke: PAL.terra,
            strokeWidth: 1.8,
            strokeDasharray: "4 3",
            markerEnd: "url(#arrTerra)",
          }),
          h("line", { x1: cx - 42, y1: cy - 82, x2: cx - 18, y2: cy - 82, stroke: PAL.stoneDark, strokeWidth: 4 }),
        )
      : null,
    calmP > 0.05
      ? h(
          Group,
          { x: cx - 120, y: height - 118, opacity: calmP },
          h("rect", { x: 0, y: 0, width: 380, height: 72, rx: 2, fill: rgba(PAL.paperLight, 0.94), stroke: PAL.verdigrisDeep, strokeWidth: 1.2 }),
          h(Txt, { x: 190, y: 34, size: 25, family: FONT.arabic, weight: 700, anchor: "middle", fill: PAL.verdigrisDeep, children: "لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا" }),
          h(Txt, {
            x: 190,
            y: 57,
            size: 11.5,
            family: FONT.sans,
            weight: 600,
            anchor: "middle",
            fill: PAL.inkSoft,
            children: "“Jangan bersedih, sesungguhnya Allah bersama kita.” · QS 9:40",
          }),
        )
      : null,
  );
}

export function LeatherWrit({ x, y, scale = 1, writeP = 0, sealP = 0 }) {
  const wp = easeOut(writeP);
  const lines = [0.9, 0.76, 0.84, 0.52];
  const penX = lerp(26, 26 + 210 * (lines[Math.min(3, Math.floor(wp * 4))] || 0.5), (wp * 4) % 1);
  const penY = 38 + Math.min(3, Math.floor(wp * 4)) * 16;
  return h(
    Group,
    { x, y, scale },
    h("path", { d: "M 4 6 Q 70 -2 140 4 Q 205 0 262 8 L 258 118 Q 190 124 130 118 Q 66 126 0 116 Z", fill: PAL.brassPale, stroke: PAL.leatherDeep, strokeWidth: 1.6 }),
    h("path", { d: "M 4 6 Q 70 -2 140 4 Q 205 0 262 8 L 258 118 Q 190 124 130 118 Q 66 126 0 116 Z", fill: "url(#leatherHatch)", opacity: 0.35 }),
    ...lines.map((lk, i) =>
      h("line", { key: `wl${i}`, x1: 24, y1: 38 + i * 16, x2: fmt(24 + 210 * lk * clamp(wp * 4 - i)), y2: 38 + i * 16, stroke: PAL.ink, strokeWidth: 1.8, strokeLinecap: "round" }),
    ),
    wp > 0.02 && wp < 0.99
      ? h("path", { d: `M ${fmt(penX)} ${fmt(penY)} L ${fmt(penX + 22)} ${fmt(penY - 34)}`, stroke: PAL.oliveDeep, strokeWidth: 3, strokeLinecap: "round" })
      : null,
    sealP > 0.05
      ? h(
          Group,
          { x: 224, y: 92, scale: easeBack(sealP), opacity: sealP },
          h("circle", { cx: 0, cy: 0, r: 15, fill: PAL.terraPale, stroke: PAL.terraDeep, strokeWidth: 1.8 }),
          h("path", { d: "M -6 0 l 4 5 l 9 -10", fill: "none", stroke: PAL.terraDeep, strokeWidth: 2.2, strokeLinecap: "round" }),
        )
      : null,
    h(Txt, { x: 24, y: 24, size: 10, family: FONT.mono, weight: 600, spacing: 1, fill: PAL.leatherDeep, children: "KITĀB AMĀN · DI ATAS KULIT" }),
  );
}

export function MythCheckPlate({ x, y, w = 900, h: height = 430, sketchP = 1, weakP = 0, quranP = 0, hadithP = 0 }) {
  const web = [];
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU;
    web.push(
      h("line", {
        key: `wr${i}`,
        x1: 180,
        y1: 165,
        x2: fmt(180 + Math.cos(a) * 78 * sketchP),
        y2: fmt(165 + Math.sin(a) * 68 * sketchP),
        stroke: PAL.inkSoft,
        strokeWidth: 0.9,
        strokeDasharray: "3 3",
      }),
    );
  }
  for (let ring = 1; ring <= 4; ring += 1) {
    const pts = [];
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU;
      pts.push([ 180 + Math.cos(a) * (ring / 4) * 78 * sketchP, 165 + Math.sin(a) * (ring / 4) * 68 * sketchP ]);
    }
    web.push(h("path", { key: `wc${ring}`, d: ptsToLine(pts, true), fill: "none", stroke: PAL.inkSoft, strokeWidth: 0.8, strokeDasharray: "3 3" }));
  }
  const dove = (dx, flip) =>
    h(
      Group,
      { key: `dv${dx}`, x: dx, y: 262, scale: 1, flip, opacity: Math.max(0.65, sketchP) },
      h("ellipse", { cx: 0, cy: 0, rx: 18, ry: 10, fill: PAL.paperDeep, stroke: PAL.inkSoft, strokeWidth: 1.2 }),
      h("circle", { cx: 14, cy: -8, r: 6.5, fill: PAL.paperDeep, stroke: PAL.inkSoft, strokeWidth: 1.1 }),
      h("path", { d: "M 20 -8 l 6 2 l -6 2 Z", fill: PAL.brass }),
      h("path", { d: "M -12 -2 q 10 -12 20 -2 q -8 8 -20 2 Z", fill: PAL.stone, stroke: PAL.inkSoft, strokeWidth: 0.9 }),
    );
  const solidCard = (cx, title, arabic, sub, p, tone) => {
    const on = p > 0.2;
    const col = on ? toneColor(tone) : PAL.inkSoft;
    return h(
      Plate,
      { x: cx, y: 104, w: 252, h: 204, title, tone: on ? tone : "ink", p: 1 },
      h("rect", { x: 14, y: 14, width: 224, height: 3, fill: col, opacity: on ? 1 : 0.4 }),
      h(Txt, { x: 126, y: 72, size: 26, family: FONT.arabic, weight: 700, anchor: "middle", fill: col, children: arabic }),
      h("line", { x1: 34, y1: 90, x2: 218, y2: 90, stroke: PAL.hairline, strokeWidth: 0.8 }),
      h("line", { x1: 34, y1: 90, x2: fmt(34 + 184 * Math.max(0.3, easeOut(p))), y2: 90, stroke: col, strokeWidth: on ? 1.8 : 1 }),
      h(Txt, { x: 126, y: 118, size: 12.5, weight: 700, anchor: "middle", fill: PAL.ink, children: sub }),
      h(Txt, { x: 126, y: 140, size: 11, family: FONT.mono, anchor: "middle", fill: PAL.inkSoft, children: tone === "verdigris" ? "Al-Qur'an · qat'i" : "Hadis shahih" }),
      h("rect", { x: 56, y: 160, width: 140, height: 24, rx: 2, fill: on ? tonePale(tone) : PAL.paperDeep, stroke: col, strokeWidth: 1 }),
      h(Txt, { x: 126, y: 176, size: 10.5, weight: 800, anchor: "middle", fill: col, children: on ? "PIJAKAN KOKOH" : "SUMBER PASTI" }),
    );
  };
  return h(
    Group,
    { x, y },
    h(
      Group,
      { opacity: 0.85 + 0.15 * clamp(sketchP) },
      h("rect", { x: 16, y: 54, width: 336, height: 272, rx: 3, fill: rgba(PAL.paperDeep, 0.55), stroke: PAL.inkSoft, strokeWidth: 1.3, strokeDasharray: "7 5" }),
      h(FieldTag, { x: 30, y: 36, label: "ILUSTRASI POPULER", sub: "bukan pijakan video ini", tone: "ink", p: 1 }),
      ...web,
      h("ellipse", { cx: 180, cy: 269, rx: 62, ry: 9, fill: "none", stroke: PAL.inkSoft, strokeWidth: 1 }),
      dove(152, false),
      dove(212, true),
      h(Txt, { x: 184, y: 310, size: 12, family: FONT.serif, italic: true, anchor: "middle", fill: PAL.inkSoft, children: "sarang laba-laba & dua merpati" })
    ),
    weakP > 0.02
      ? h(SourceStamp, { x: 30, y: 340, w: 312, text: "DIPERSELISIHKAN · LEMAH", sub: "al-Albani: Dha'ifah 1128/1129/1189", tone: "terra", rotate: -1.5, p: weakP })
      : h(Txt, { x: 30, y: 364, size: 11.5, family: FONT.mono, fill: PAL.inkSoft, children: "menunggu uji takhrij riwayat…" }),
    solidCard( 378, "QS. AT-TAUBAH [9]: 40", "إِنَّ اللَّهَ مَعَنَا", "Allah menolong & menyertai", quranP, "verdigris" ),
    solidCard( 648, "BUKHARI · MUSLIM", "اللَّهُ ثَالِثُهُمَا", "Bukhari 3653 · Muslim 2381", hadithP, "olive" ),
    weakP > 0.3
      ? h(Txt, {
          x: 392,
          y: 356,
          size: 12,
          family: FONT.sans,
          weight: 600,
          fill: PAL.inkSoft,
          opacity: clamp((weakP - 0.3) / 0.5),
          children: "Catatan adil: Ibn Hajar menghasankan salah satu isnad laba-laba;",
        })
      : null,
    weakP > 0.3
      ? h(Txt, {
          x: 392,
          y: 375,
          size: 12,
          family: FONT.sans,
          weight: 600,
          fill: PAL.inkSoft,
          opacity: clamp((weakP - 0.3) / 0.5),
          children: "penjagaan Allah tetap kokoh dari ayat & hadis muttafaq.",
        })
      : null,
  );
}

export function SynthesisPillars({ x, y, p1 = 0, p2 = 0, p3 = 0, p4 = 0, maxim1 = 0, maxim2 = 0 }) {
  const cols = [
    { title: "KENDARAAN", sub: "disiapkan 4 bulan", tone: "olive", p: p1, glyph: "camel" },
    { title: "INFORMASI", sub: "dijaga 3 malam", tone: "brass", p: p2, glyph: "eye" },
    { title: "KEAHLIAN", sub: "ahli jalur dipakai", tone: "verdigris", p: p3, glyph: "compass" },
  ];
  const colW = 262;
  const gap = 24;
  const totalW = colW * 3 + gap * 2;
  const p4On = p4 > 0.2;
  return h(
    Group,
    { x, y },
    ...cols.map((c, i) => {
      const cx = i * (colW + gap);
      const cp = easeOut(c.p);
      const col = toneColor(c.tone);
      return h(
        Group,
        { key: `pil${i}`, x: cx, y: (1 - cp) * 14 },
        h("rect", { x: 0, y: 0, width: colW, height: 238, rx: 3, fill: PAL.paperLight, stroke: col, strokeWidth: c.p > 0.2 ? 1.6 : 0.9, strokeOpacity: c.p > 0.2 ? 1 : 0.45 }),
        h("rect", { x: 0, y: 0, width: colW, height: 12, fill: col, opacity: c.p > 0.2 ? 1 : 0.3 }),
        h(
          Group,
          { opacity: 0.45 + 0.55 * clamp(c.p * 1.5) },
        h("rect", { x: 14, y: 24, width: colW - 28, height: 6, fill: tonePale(c.tone), stroke: col, strokeWidth: 0.8 }),
        h("line", { x1: 28, y1: 42, x2: 28, y2: 166, stroke: col, strokeWidth: 2 }),
        h("line", { x1: colW - 28, y1: 42, x2: colW - 28, y2: 166, stroke: col, strokeWidth: 2 }),
        h("line", { x1: 38, y1: 42, x2: 38, y2: 166, stroke: col, strokeWidth: 0.8, opacity: 0.5 }),
        h("line", { x1: colW - 38, y1: 42, x2: colW - 38, y2: 166, stroke: col, strokeWidth: 0.8, opacity: 0.5 }),
        c.glyph === "camel"
          ? h(CamelRig, { x: colW / 2 - 6, y: 140, scale: 0.46, facing: 1, walk: 0.1, pack: true })
          : c.glyph === "eye"
            ? h(
                Group,
                { x: colW / 2, y: 106 },
                h("path", { d: "M -38 0 Q 0 -26 38 0 Q 0 26 -38 0 Z", fill: PAL.brassPale, stroke: PAL.brassDeep, strokeWidth: 1.6 }),
                h("circle", { cx: 0, cy: 0, r: 11, fill: PAL.nightInk }),
                h("circle", { cx: 3, cy: -3, r: 3, fill: PAL.paperLight }),
              )
            : h(CompassRose, { cx: colW / 2, cy: 108, r: 40, p: cp, label: false }),
        h("rect", { x: 10, y: 168, width: colW - 20, height: 8, fill: tonePale(c.tone), stroke: col, strokeWidth: 0.8 }),
        h(Txt, { x: colW / 2, y: 202, size: 15, weight: 800, spacing: 1.2, anchor: "middle", fill: col, children: c.title }),
        h(Txt, { x: colW / 2, y: 222, size: 12.5, weight: 600, anchor: "middle", fill: PAL.inkSoft, children: c.sub }),
        h("rect", { x: 24, y: 230, width: (colW - 48) * cp, height: 3, fill: col })
        )
      );
    }),
    h(
      Group,
      { y: 254 },
      h("rect", {
        x: -6,
        y: 0,
        width: totalW + 12,
        height: 58,
        rx: 3,
        fill: p4On ? PAL.verdigrisDeep : PAL.verdigrisPale,
        fillOpacity: p4On ? 1 : 0.45,
        stroke: PAL.verdigrisDeep,
        strokeWidth: p4On ? 1.5 : 0.9,
        strokeOpacity: p4On ? 1 : 0.45,
      }),
      h(Txt, {
        x: totalW / 2,
        y: 36,
        size: 17,
        weight: 800,
        spacing: 1.5,
        anchor: "middle",
        fill: p4On ? PAL.paperLight : PAL.verdigrisDeep,
        opacity: p4On ? 1 : 0.65,
        children: "LALU HASIL DISERAHKAN KEPADA ALLAH",
      }),
      h("rect", { x: 0, y: 55, width: totalW * easeOut(p4), height: 3, fill: p4On ? PAL.brassPale : PAL.verdigrisMid })
    ),
    maxim1 > 0.02
      ? h(
          Group,
          { y: 340, opacity: clamp(maxim1 * 1.5) },
          h(Txt, { x: totalW / 2, y: 0, size: 34, family: FONT.serif, weight: 700, anchor: "middle", fill: PAL.ink, children: "Ikhtiar serapat mungkin," }),
          h(Txt, {
            x: totalW / 2,
            y: 44,
            size: 36,
            family: FONT.serif,
            weight: 700,
            italic: true,
            anchor: "middle",
            fill: PAL.verdigrisDeep,
            opacity: clamp(maxim2 * 1.5),
            children: "hati setenang mungkin.",
          }),
          h("line", { x1: totalW / 2 - 220, y1: 62, x2: fmt(totalW / 2 - 220 + 440 * easeOut(maxim2)), y2: 62, stroke: PAL.terra, strokeWidth: 2.2 }),
        )
      : h(Txt, {
          x: totalW / 2,
          y: 350,
          size: 14,
          family: FONT.serif,
          italic: true,
          anchor: "middle",
          fill: PAL.inkSoft,
          opacity: 0.75,
          children: "empat lapis disiplin: kendaraan · informasi · keahlian · tawakal",
        }),
  );
}

export function CaptionFolio({ seg, local, fps }) {
  if (!seg) return null;
  const accent = toneColor(seg.accent);
  const pale = tonePale(seg.accent);
  const tSec = Math.max(0, local / fps);
  let active = seg.cues[0];
  for (const c of seg.cues) {
    if (tSec + 0.001 >= c.start) active = c;
  }
  const cueIdx = seg.cues.indexOf(active);
  const words = active.text.split(" ");
  const cp = inv(active.sf, active.ef, local);
  const fadeIn = prog(local, active.sf, 5, easeOut);
  return h(
    "div",
    {
      style: {
        position: "absolute",
        left: 44,
        top: LAY.capTop,
        width: LAY.W - 88,
        minHeight: 186,
        background: rgba(PAL.paperLight, 0.97),
        border: `1.5px solid ${PAL.inkSoft}`,
        boxShadow: `4px 5px 0 ${rgba(PAL.ink, 0.1)}`,
        borderRadius: 4,
        display: "flex",
        zIndex: 60,
        overflow: "hidden",
      },
    },
    h(
      "div",
      {
        style: {
          width: 74,
          flex: "0 0 74px",
          background: pale,
          borderRight: `1px solid ${rgba(accent, 0.45)}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "18px 0 16px",
        },
      },
      h( "span", { style: { fontFamily: FONT.serif, fontWeight: 700, fontSize: 30, color: accent } }, seg.numeral ),
      h(
        "span",
        { style: { fontFamily: FONT.mono, fontWeight: 600, fontSize: 11, color: PAL.inkSoft, writingMode: "vertical-rl", transform: "rotate(180deg)", letterSpacing: 1.5 } },
        seg.kicker,
      ),
      h(
        "span",
        { style: { fontFamily: FONT.mono, fontWeight: 600, fontSize: 11, color: accent } },
        `${String(cueIdx + 1).padStart(2, "0")}/${String(seg.cues.length).padStart(2, "0")}`,
      ),
    ),
    h(
      "div",
      { style: { flex: 1, padding: "16px 26px 18px 24px", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative" } },
      h(
        "div",
        { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 } },
        h( "span", { style: { fontFamily: FONT.mono, fontWeight: 600, fontSize: 11.5, letterSpacing: 1.2, color: accent } }, `BAB ${seg.numeral} · ${seg.chapter.toUpperCase()}` ),
        h( "span", { style: { fontFamily: FONT.mono, fontWeight: 500, fontSize: 10.5, color: PAL.inkFaint } }, seg.source ),
      ),
      h(
        "div",
        {
          style: {
            fontFamily: FONT.sans,
            fontSize: 31,
            lineHeight: 1.34,
            fontWeight: 700,
            letterSpacing: -0.35,
            display: "flex",
            flexWrap: "wrap",
            columnGap: 9,
            rowGap: 4,
            opacity: 0.55 + fadeIn * 0.45,
            transform: `translateY(${(1 - fadeIn) * 5}px)`,
          },
        },
        ...words.map((w, i) => {
          const wd = active.words[i];
          const spoken = wd ? local >= wd.sf - 1 : false;
          const speaking = wd ? local >= wd.sf - 1 && local <= wd.ef + 2 : false;
          const isHi = active.hi.includes(i);
          const wp = wd ? inv(wd.sf, Math.max(wd.sf + 3, wd.ef + 3), local) : 0;
          return h(
            "span",
            {
              key: `${active.id}-w${i}`,
              style: {
                position: "relative",
                display: "inline-block",
                color: isHi && spoken ? accent : spoken ? PAL.ink : rgba(PAL.inkSoft, 0.4),
                fontWeight: isHi || speaking ? 800 : 700,
                paddingBottom: 3,
                borderBottom: isHi
                  ? `3px solid ${rgba(accent, spoken ? 0.35 + wp * 0.65 : 0.16)}`
                  : "3px solid transparent",
                transform: speaking ? "translateY(-1px)" : "translateY(0px)",
              },
            },
            w,
          );
        }),
      ),
      h(
        "div",
        { style: { marginTop: 12, height: 3, background: PAL.paperDeep, position: "relative", overflow: "hidden", borderRadius: 2 } },
        h("div", { style: { width: `${Math.round(cp * 1000) / 10}%`, height: "100%", background: accent } }),
      ),
    ),
  );
}

export function PageSweep({ frame }) {
  const segs = TIMELINE.segments;
  for (let i = 1; i < segs.length; i += 1) {
    const start = segs[i].startFrame - TIMELINE.gapFrames;
    const end = segs[i].startFrame + 6;
    if (frame >= start && frame <= end) {
      const t = easeInOut(inv(start, end, frame));
      const x = lerp(-120, LAY.W + 120, t);
      return h(
        Svg,
        { x: 0, y: 0, w: LAY.W, h: LAY.H, style: { zIndex: 55 } },
        h("rect", { x: x - 46, y: 106, width: 42, height: LAY.H - 150, fill: PAL.ink, opacity: 0.06 * Math.sin(t * Math.PI) }),
        h("line", { x1: x, y1: 106, x2: x, y2: LAY.H - 44, stroke: PAL.verdigrisDeep, strokeWidth: 2, opacity: 0.75 }),
        h("line", { x1: x + 6, y1: 106, x2: x + 6, y2: LAY.H - 44, stroke: PAL.brassDeep, strokeWidth: 1, opacity: 0.6 }),
      );
    }
  }
  return null;
}

const SCENES = [sceneY1, sceneY2, sceneY3, sceneY4, sceneY5, sceneY6, sceneY7, sceneY8, sceneY9];

export const KIT = {
  h,
  React,
  C: PAL,
  F: FONT,
  L: LAY,
  clamp,
  lerp,
  inv,
  smooth,
  easeOut,
  easeInOut,
  easeBack,
  prog,
  spring,
  pulse,
  rng,
  hash,
  vnoise,
  fbm,
  parseColor,
  rgba,
  mixColor,
  shade,
  toneColor,
  tonePale,
  fmt,
  ptsToLine,
  smoothPath,
  polarLoop,
  pointAlong,
  subPath,
  arcPath,
  Svg,
  Group,
  Txt,
  RegistrationCross,
  PaperStage,
  Plate,
  FieldTag,
  Callout,
  SourceStamp,
  CompassRose,
  ScaleBar,
  ContourHill,
  CoastBand,
  HarrahField,
  PalmTree,
  MakkahQuarter,
  Waypoint,
  RoutePath,
  MetricStrip,
  NightDial,
  FigureRig,
  CamelRig,
  GoatRig,
  GoatHerd,
  FootprintTrail,
  HorseRig,
  SamurSprig,
  ProvisionRig,
  MilkWarmingPlate,
  CaveCutaway,
  LeatherWrit,
  MythCheckPlate,
  SynthesisPillars,
  EPISODE,
};

function useFontsReady() {
  const [handle] = React.useState(() => delayRender("Menyiapkan tipografi atlas"));
  React.useEffect(() => {
    let finished = false;
    const finish = () => {
      if (!finished) {
        finished = true;
        continueRender(handle);
      }
    };
    const timer = setTimeout(finish, 5000);
    if (typeof document !== "undefined" && document.fonts) {
      const loads = [
        document.fonts.load('700 32px "Plus Jakarta Sans"'),
        document.fonts.load('800 32px "Plus Jakarta Sans"'),
        document.fonts.load('700 36px "Newsreader"'),
        document.fonts.load('italic 600 28px "Newsreader"'),
        document.fonts.load('500 14px "IBM Plex Mono"'),
        document.fonts.load('700 26px "Amiri"'),
      ];
      Promise.allSettled([document.fonts.ready, ...loads])
        .then(finish)
        .catch(finish);
    } else {
      finish();
    }
    return () => clearTimeout(timer);
  }, [handle]);
}

function buildCtx(seg, frame, local, fps) {
  const artLocal = Math.max(0, local);
  return {
    ...KIT,
    frame,
    local: artLocal,
    rawLocal: local,
    dur: seg.durationInFrames,
    audioDur: seg.audioFrames,
    p: clamp(artLocal / Math.max(1, seg.audioFrames)),
    fps,
    seg,
    beats: seg.beats || {},
    beat: (key, fallbackFrac = 0.5, offset = 0) => {
      const b =
        seg.beats && Number.isFinite(seg.beats[key])
          ? seg.beats[key]
          : Math.round(fallbackFrac * seg.audioFrames);
      return Math.max(0, b + offset);
    },
  };
}

export default function RuteRahasiaHijrah() {
  useFontsReady();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const segs = TIMELINE.segments;
  let idx = 0;
  for (let i = 0; i < segs.length; i += 1) {
    if (frame >= segs[i].startFrame - TIMELINE.gapFrames) idx = i;
  }
  const seg = segs[idx];
  const prev = idx > 0 ? segs[idx - 1] : null;
  const local = frame - seg.startFrame;
  const transitionT = prev ? inv(prev.endFrame, seg.startFrame + 4, frame) : 1;
  const showPrev = prev && frame >= prev.endFrame && frame < seg.startFrame + 4;
  const activeTone = seg.accent;

  return h(
    AbsoluteFill,
    { style: { backgroundColor: PAL.paper, overflow: "hidden" } },
    h(AtlasDefs),
    ...segs.map((s) =>
      h( Sequence, { key: `aud-${s.id}`, from: s.startFrame, durationInFrames: s.audioFrames, layout: "none", name: `VO ${s.id}` }, h(Audio, { src: staticFile(s.file) }) ),
    ),
    h(
      PaperStage,
      { tone: activeTone },
      showPrev
        ? h(
            "div",
            { style: { position: "absolute", inset: 0, opacity: 1 - easeInOut(transitionT), transform: `translateX(${-26 * easeInOut(transitionT)}px)` } },
            h( Svg, { x: 0, y: 0, w: LAY.W, h: LAY.H }, SCENES[prev.index](buildCtx(prev, frame, frame - prev.startFrame, fps)) ),
          )
        : null,
      h(
        "div",
        {
          style: { position: "absolute", inset: 0, opacity: showPrev ? easeInOut(transitionT) : 1, transform: showPrev ? `translateX(${26 * (1 - easeInOut(transitionT))}px)` : "none" },
        },
        h(Svg, { x: 0, y: 0, w: LAY.W, h: LAY.H }, SCENES[idx](buildCtx(seg, frame, local, fps))),
      ),
    ),
    h(PageSweep, { frame }),
    h(ChapterHeader, { seg, local, activeIndex: idx }),
    h(CaptionFolio, { seg, local: Math.max(0, local), fps }),
    h(FolioFooter, { seg, frame }),
    h(Watermark),
  );
}

export function PosterCard() {
  useFontsReady();
  const T = EPISODE.thumbnailText;
  const routeSouth = [ [520, 1010], [500, 1080], [475, 1150], [456, 1218] ];
  const routeNorth = [ [520, 1010], [560, 880], [590, 760], [615, 642] ];
  return h(
    AbsoluteFill,
    { style: { backgroundColor: PAL.paper, overflow: "hidden" } },
    h(AtlasDefs),
    h(
      PaperStage,
      { tone: "verdigris" },
      h(
        Svg,
        { x: 0, y: 0, w: LAY.W, h: LAY.H },
        h(FieldTag, { x: 56, y: 132, label: T.eyebrow, tone: "verdigris", p: 1, width: 360 }),
        h(Txt, { x: 54, y: 244, size: 62, family: FONT.serif, weight: 700, fill: PAL.ink, children: T.line1 }),
        h(Txt, { x: 54, y: 316, size: 62, family: FONT.serif, weight: 700, fill: PAL.verdigrisDeep, children: T.line2 }),
        h("line", { x1: 56, y1: 340, x2: 680, y2: 340, stroke: PAL.terra, strokeWidth: 4 }),
        h(Txt, { x: 56, y: 378, size: 25, family: FONT.sans, weight: 700, fill: PAL.inkSoft, children: T.foot }),
        h(CoastBand, { x: 46, y: 430, w: 300, h: 940, p: 1 }),
        h(ContourHill, { cx: 810, cy: 640, rx: 190, ry: 120, rings: 7, seed: 9, p: 1 }),
        h(HarrahField, { x: 510, y: 560, w: 78, h: 150, p: 1 }),
        h(HarrahField, { x: 705, y: 550, w: 74, h: 150, seed: 13, p: 1 }),
        h(PalmTree, { x: 632, y: 668, scale: 0.9, p: 1 }),
        h(PalmTree, { x: 668, y: 678, scale: 0.72, p: 1, seed: 3 }),
        h(ContourHill, { cx: 456, cy: 1218, rx: 170, ry: 125, rings: 8, seed: 4, p: 1, fillTop: PAL.stone }),
        h(ContourHill, { cx: 830, cy: 1040, rx: 150, ry: 200, rings: 6, seed: 17, p: 1 }),
        h(RoutePath, { points: routeNorth, p: 1, tone: "terra", width: 3.5, dashed: true }),
        h(RoutePath, { points: routeSouth, p: 1, tone: "verdigris", width: 5 }),
        h(Waypoint, { x: 615, y: 642, label: "Yatsrib / Madinah", sub: "TUJUAN · UTARA", tone: "terra", dx: 18, dy: -6 }),
        h(Waypoint, { x: 520, y: 1010, label: "Makkah", tone: "ink", dx: 18, dy: 6 }),
        h(Waypoint, { x: 456, y: 1218, label: "Gua Tsur", sub: "3 MALAM · SELATAN", tone: "verdigris", shape: "cave", dx: 18, dy: 12 }),
        h(CompassRose, { cx: 876, cy: 470, r: 62, p: 1 }),
        h(SourceStamp, { x: 584, y: 1284, text: "BUKHARI 3905 · QS 9:40", tone: "verdigris", rotate: 0, p: 1, w: 326 }),
        h(CamelRig, { x: 646, y: 1466, scale: 0.96, facing: -1, walk: 0.2 }),
        h(CamelRig, { x: 842, y: 1482, scale: 0.84, facing: -1, walk: 0.6 }),
        h(
          Group,
          { x: 54, y: 1566 },
          h("rect", { x: 0, y: 0, width: 972, height: 116, rx: 3, fill: PAL.verdigrisDeep, stroke: PAL.ink, strokeWidth: 1.5 }),
          ...[
            ["4 BULAN", "2 unta disiapkan"],
            ["3 MALAM", "kabar & susu di Tsur"],
            ["1 PANDU", "ahli jalur pesisir"],
          ].map(([big, small], i) =>
            h(
              Group,
              { key: `th${i}`, x: 24 + i * 314 },
              i > 0 ? h("line", { x1: -14, y1: 22, x2: -14, y2: 94, stroke: PAL.verdigrisMid, strokeWidth: 1.2 }) : null,
              h(Txt, { x: 0, y: 50, size: 30, family: FONT.serif, weight: 700, fill: PAL.paperLight, children: big }),
              h(Txt, { x: 0, y: 82, size: 16, weight: 600, fill: PAL.brassPale, children: small }),
            ),
          ),
        ),
        h(Txt, {
          x: 54,
          y: 1726,
          size: 18,
          family: FONT.serif,
          weight: 700,
          fill: PAL.ink,
          children: "Bukan sekadar bersembunyi — strategi rapi & tawakal.",
        }),
        h("line", { x1: 54, y1: 1746, x2: 420, y2: 1746, stroke: PAL.terra, strokeWidth: 2.6 }),
      ),
    ),
    h(Watermark),
  );
}
