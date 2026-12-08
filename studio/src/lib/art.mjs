// Rendering primitives for the Anakteladan28 2D studio.
// Canvas is 720x1280 (portrait). Everything is hand-drawn 2D vector art:
// no stock images, no templates, no reused art kits.

export const W = 720;
export const H = 1280;
export const TAU = Math.PI * 2;

// ---------- deterministic noise ----------
export function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
export function noise1(x, seed = 0) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  const a = hash(i + seed * 101.3);
  const b = hash(i + 1 + seed * 101.3);
  return a + (b - a) * u;
}
export function n2(x, y, seed = 0) {
  return (
    Math.sin(x * 1.7 + seed) * Math.cos(y * 2.3 - seed * 0.7) * 0.5 +
    Math.sin(x * 3.1 - y * 2.7 + seed * 1.3) * 0.3 +
    Math.sin(y * 4.9 + seed * 2.1) * 0.2
  );
}
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => {
  t = clamp(t);
  return t * t * (3 - 2 * t);
};
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOut = (t) => {
  t = clamp(t);
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
};

// ---------- color ----------
export function hexToRgb(h) {
  const v = parseInt(h.replace('#', ''), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
export function rgba(h, a = 1) {
  const [r, g, b] = hexToRgb(h);
  return `rgba(${r},${g},${b},${a})`;
}
export function mix(h1, h2, t) {
  const a = hexToRgb(h1);
  const b = hexToRgb(h2);
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

// ---------- shapes ----------
export function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function ellipse(ctx, cx, cy, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), rot, 0, TAU);
}

// soft radial light
export function glow(ctx, x, y, r, color, alpha = 0.6) {
  if (r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(0.35, rgba(color, alpha * 0.55));
  g.addColorStop(1, rgba(color, 0));
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function stars(ctx, seed, count, t, maxY, density = 1) {
  for (let i = 0; i < count; i++) {
    const x = hash(i * 3.1 + seed) * W;
    const y = Math.pow(hash(i * 7.7 + seed * 2.3), 1.25) * maxY;
    const base = 0.25 + hash(i * 13.7 + seed) * 0.6;
    const tw = 0.55 + 0.45 * Math.sin(t * (0.7 + hash(i + seed) * 1.6) + i);
    const r = (0.7 + hash(i * 5.3 + seed) * 1.5) * density;
    ctx.fillStyle = `rgba(255,246,224,${base * tw})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
}

// ornamental 8-point star (khatam) — the identity motif of this episode
export function khatam(ctx, cx, cy, r, rot = 0, line = 1.5) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  // two overlapping squares -> 8 point star outline
  for (let k = 0; k < 2; k++) {
    ctx.save();
    ctx.rotate(k * Math.PI / 4);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + Math.PI / 4;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.restore();
  }
  ctx.strokeStyle = ctx.strokeStyle;
  ctx.lineWidth = line;
  ctx.stroke();
  // inner octagon
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const x = Math.cos(a) * r * 0.62;
    const y = Math.sin(a) * r * 0.62;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

// textile grain / paper grain overlay (cached per-process)
let grainCanvas = null;
export function getGrain(size = 256) {
  if (grainCanvas) return grainCanvas;
  const { createCanvas } = globalThis.__canvas;
  const c = createCanvas(size, size);
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  let s = 1234567;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (rnd() - 0.5) * 120;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  grainCanvas = c;
  return grainCanvas;
}

export function grain(ctx, alpha = 0.05, t = 0, scale = 1) {
  const g = getGrain();
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = alpha;
  const off = Math.floor(t * 60) % 256;
  for (let y = -256; y < H + 256; y += 256 * scale) {
    for (let x = -256; x < W + 256; x += 256 * scale) {
      ctx.drawImage(g, x + off * 0.3, y + off * 0.7, 256 * scale, 256 * scale);
    }
  }
  ctx.restore();
}

export function vignette(ctx, strength = 0.55, color = '#000000') {
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.22, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, rgba(color, 0));
  g.addColorStop(0.65, rgba(color, strength * 0.35));
  g.addColorStop(1, rgba(color, strength));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

// perspective helper: ground plane mapping for parallax depth
export function layerT(depth, t) {
  // depth 0 = far sky, 1 = very near foreground
  return 1 + depth * 0.075;
}
