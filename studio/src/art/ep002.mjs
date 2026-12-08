// EP-002 "LENTERA DI TENGAH MALAM" — 5-shot 2D film. Identity: LANTERN NIGHT.
// Shots: A moonlit walk · B the doorway · C1 carrying · C2 cooking fire · D dawn · E closing card.
// Hand-built vector art, no templates, no stock assets.

import {
  W, H, TAU, hash, n2, clamp, lerp, smooth, easeOut, easeInOut,
  rgba, mix, glow, stars, khatam, roundRect, ellipse,
} from '../lib/art.mjs';

export const PAL = {
  skyTop: '#020513', skyUpper: '#070f2b', skyMid: '#0c1a41', skyLow: '#182a58', horizon: '#33477a',
  moon: '#fff5df', gold: '#f2b34a', amber: '#ffc96e', ember: '#e2712f',
  parchment: '#f6ecd9', sand: '#2a3552', sandNear: '#0f1830',
  cityFar: '#0c1730', city: '#070e1f', figure: '#02040c', rim: '#ffcb7d',
};

// ---------- post ----------
let grainFull = null;
function grainLayer(ctx, t, alpha = 0.05) {
  if (!grainFull) {
    const { createCanvas } = globalThis.__canvas;
    const c = createCanvas(W, H);
    const g = c.getContext('2d');
    const img = g.createImageData(W, H);
    let s = 987654321;
    for (let i = 0; i < img.data.length; i += 4) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      const v = 122 + ((s / 0x7fffffff) - 0.5) * 150;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    grainFull = c;
  }
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = alpha;
  ctx.drawImage(grainFull, (t * 41) % 5, (t * 59) % 5);
  ctx.restore();
}

function vignetteLayer(ctx, strength = 0.7, color = '#01030a') {
  const g = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.2, W / 2, H * 0.5, H * 0.82);
  g.addColorStop(0, rgba(color, 0));
  g.addColorStop(0.6, rgba(color, strength * 0.3));
  g.addColorStop(1, rgba(color, strength));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function skyGrad(ctx, stops, height = H) {
  const g = ctx.createLinearGradient(0, 0, 0, height);
  for (const [p, c] of stops) g.addColorStop(p, c);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function duneBand(ctx, yBase, amp, color, seed, rim = null) {
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const x = -40 + (i / 24) * (W + 80);
    const y = yBase - Math.sin((i / 24) * Math.PI * 1.15 + 0.3) * amp - n2(i * 0.9, seed, seed * 0.7) * amp * 0.3;
    pts.push([x, y]);
  }
  ctx.beginPath();
  ctx.moveTo(-40, H);
  ctx.lineTo(-40, pts[0][1]);
  for (const [x, y] of pts) ctx.lineTo(x, y);
  ctx.lineTo(W + 40, H);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (rim) {
    ctx.save();
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (const [x, y] of pts) ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();
  }
}

// ---------- architecture ----------
function domeShape(ctx, cx, baseY, w, h) {
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, baseY);
  ctx.lineTo(cx - w / 2, baseY - h * 0.42);
  ctx.bezierCurveTo(cx - w / 2, baseY - h * 0.98, cx + w / 2, baseY - h * 0.98, cx + w / 2, baseY - h * 0.42);
  ctx.lineTo(cx + w / 2, baseY);
  ctx.closePath();
  ctx.fill();
}

function minaretShape(ctx, cx, baseY, w, h) {
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.72, baseY);
  ctx.lineTo(cx - w * 0.46, baseY - h * 0.58);
  ctx.lineTo(cx - w * 0.78, baseY - h * 0.61);
  ctx.lineTo(cx - w * 0.5, baseY - h * 0.67);
  ctx.lineTo(cx - w * 0.38, baseY - h * 0.84);
  ctx.lineTo(cx - w * 0.2, baseY - h * 0.94);
  ctx.quadraticCurveTo(cx, baseY - h * 1.02, cx + w * 0.2, baseY - h * 0.94);
  ctx.lineTo(cx + w * 0.38, baseY - h * 0.84);
  ctx.lineTo(cx + w * 0.5, baseY - h * 0.67);
  ctx.lineTo(cx + w * 0.78, baseY - h * 0.61);
  ctx.lineTo(cx + w * 0.46, baseY - h * 0.58);
  ctx.lineTo(cx + w * 0.72, baseY);
  ctx.closePath();
  ctx.fill();
}

// varied town: clusters of domes/minarets + low flat-roof houses, all seed-driven
function town(ctx, baseY, color, scale, seed, lights = 0, t = 0, lightAlpha = 1, opts = {}) {
  ctx.save();
  ctx.fillStyle = color;
  const rnd = (i) => hash(i * 3.77 + seed * 13.3);
  // low houses along the horizon (flat or sloped roofs, occasional parapet)
  let x = -20;
  let i = 0;
  while (x < W + 30) {
    const w = (26 + rnd(i) * 62) * scale;
    const h = (16 + rnd(i + 40) * 44) * scale;
    const roof = rnd(i + 120);
    if (roof > 0.62) {
      // sloped roof (tent shape)
      ctx.beginPath();
      ctx.moveTo(x, baseY - h);
      ctx.lineTo(x + w * 0.5, baseY - h - (14 + rnd(i) * 22) * scale);
      ctx.lineTo(x + w, baseY - h);
      ctx.closePath(); ctx.fill();
    } else if (roof > 0.4) {
      // parapet with crenels
      for (let cx2 = x; cx2 < x + w - 4; cx2 += 12 * scale) {
        ctx.fillRect(cx2, baseY - h - 7 * scale, 7 * scale, 8 * scale);
      }
    }
    ctx.fillRect(x, baseY - h, w, h + 4);
    x += w + (4 + rnd(i + 20) * 22) * scale;
    i += 1;
  }
  // mosque clusters
  const clusters = opts.clusters ?? [
    { cx: 0.22, s: 1.0, minarets: 2, dome: 1 },
    { cx: 0.66, s: 0.72, minarets: 2, dome: 1 },
  ];
  clusters.forEach((c, ci) => {
    const cx = c.cx * W;
    const sc = scale * c.s;
    const dh = (58 + rnd(ci + 7) * 26) * sc;
    const dw = (86 + rnd(ci + 9) * 34) * sc;
    // prayer hall
    ctx.fillRect(cx - dw * 0.62, baseY - dh * 0.52, dw * 1.24, dh * 0.52 + 4);
    domeShape(ctx, cx, baseY - dh * 0.5, dw, dh);
    ctx.fillRect(cx - 2 * sc, baseY - dh * 1.02, 4 * sc, 9 * sc);
    // side minarets
    if (c.minarets > 0) minaretShape(ctx, cx - dw * 0.78, baseY, 22 * sc, dh * 2.05);
    if (c.minarets > 1) minaretShape(ctx, cx + dw * 0.78, baseY, 18 * sc, dh * 1.72);
    if (c.minarets > 2) minaretShape(ctx, cx, baseY, 14 * sc, dh * 2.3);
    // lamp in the courtyard
    if (lights > 0) { /* handled below */ }
  });
  if (lights > 0) {
    for (let k = 0; k < lights; k++) {
      const lx = 20 + hash(k * 3.7 + seed) * (W - 40);
      const ly = baseY - (6 + hash(k * 9.1 + seed) * 40) * scale;
      const fl = 0.5 + 0.5 * Math.sin(t * (0.9 + hash(k + seed) * 2.4) + k * 1.7);
      ctx.fillStyle = rgba('#ffbb63', 0.55 * fl * lightAlpha);
      ctx.fillRect(lx, ly, 2.2 * scale, 3.0 * scale);
    }
  }
  ctx.restore();
}

function frond(ctx, x0, y0, ang, len, droop, w0, color) {
  const N = 12;
  const cx = [], cy = [], w = [];
  for (let k = 0; k <= N; k++) {
    const u = k / N;
    const bend = ang + droop * u * u * 0.85;
    const px = x0 + Math.cos(ang) * len * u + Math.cos(bend) * len * 0.18 * u * u;
    const py = y0 + Math.sin(ang) * len * u + Math.sin(bend) * len * 0.18 * u * u + droop * len * 0.42 * u * u;
    cx.push(px); cy.push(py);
    w.push(w0 * Math.pow(1 - u, 0.65) + 0.6);
  }
  ctx.beginPath();
  ctx.moveTo(cx[0], cy[0]);
  for (let k = 1; k <= N; k++) {
    const zig = k % 2 === 0 ? 1 : 0.62;
    ctx.lineTo(cx[k] - Math.sin(ang) * w[k] * zig, cy[k] + Math.cos(ang) * w[k] * zig);
  }
  for (let k = N; k >= 0; k--) {
    const zig = k % 2 === 0 ? 1 : 0.62;
    ctx.lineTo(cx[k] + Math.sin(ang) * w[k] * zig, cy[k] - Math.cos(ang) * w[k] * zig);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function palmTree(ctx, x, baseY, h, lean, seed, color, fronds = 9) {
  const tipX = x + lean * h * 0.16;
  const tipY = baseY - h;
  ctx.fillStyle = color;
  // trunk with root flare
  ctx.beginPath();
  ctx.moveTo(x - h * 0.026, baseY + 4);
  ctx.quadraticCurveTo(x - h * 0.012 + lean * h * 0.09, baseY - h * 0.5, tipX - h * 0.011, tipY);
  ctx.lineTo(tipX + h * 0.011, tipY);
  ctx.quadraticCurveTo(x + h * 0.03 + lean * h * 0.09, baseY - h * 0.5, x + h * 0.03, baseY + 4);
  ctx.closePath();
  ctx.fill();
  // crown knot
  ctx.beginPath();
  ctx.arc(tipX, tipY + 6, h * 0.026, 0, TAU);
  ctx.fill();
  for (let i = 0; i < fronds; i++) {
    const up = i < 2;
    const a = up
      ? -Math.PI / 2 + (i === 0 ? -0.35 : 0.35)
      : -Math.PI * 0.96 + ((i - 2) / (fronds - 3)) * Math.PI * 0.92;
    const L = h * (0.34 + 0.16 * hash(i * 4.3 + seed)) * (up ? 0.85 : 1);
    const droop = up ? 0.25 : 0.55 + 0.6 * hash(i * 7.1 + seed);
    frond(ctx, tipX, tipY + 4, a, L, droop, h * 0.021, color);
  }
  // hanging date cluster
  ctx.beginPath();
  ctx.ellipse(tipX + h * 0.02, tipY + h * 0.05, h * 0.02, h * 0.035, 0.2, 0, TAU);
  ctx.fill();
}

// slim minaret that can be lit by a rim light
function rimMinaret(ctx, cx, baseY, w, h, bodyColor, rimColor, rimAlpha) {
  ctx.fillStyle = bodyColor;
  minaretShape(ctx, cx, baseY, w, h);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = rgba(rimColor, rimAlpha);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.6, baseY - 4);
  ctx.lineTo(cx + w * 0.3, baseY - h * 0.62);
  ctx.lineTo(cx + w * 0.2, baseY - h * 0.88);
  ctx.stroke();
  ctx.restore();
}

// ============ figures ============
// Umar: draped silhouette, head wrap, facing right. Reads clearly at small size.
function figure(ctx, x, feetY, s, opt = {}) {
  const phase = opt.phase || 0;
  const walk = opt.walk !== false;
  const bob = walk ? Math.sin(phase) * 1.4 * s : 0;
  const sack = !!opt.sack;
  ctx.save();
  ctx.translate(x, feetY + bob);
  ctx.scale(s, s);
  ctx.fillStyle = opt.color || PAL.figure;

  // ground shadow
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.ellipse(4, 1, 40, 7, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = opt.color || PAL.figure;

  // --- robe body: shoulders -> waist -> wide hem ---
  ctx.beginPath();
  ctx.moveTo(-22, -168);                       // back shoulder
  ctx.quadraticCurveTo(-30, -140, -24, -104);  // back ribcage
  ctx.quadraticCurveTo(-30, -60, -34, -6);     // back hem
  ctx.quadraticCurveTo(-18, 2, 0, 0);
  ctx.quadraticCurveTo(20, 2, 34, -4);         // front hem
  ctx.quadraticCurveTo(30, -54, 26, -104);     // front hip
  ctx.quadraticCurveTo(28, -146, 20, -168);    // front shoulder
  ctx.quadraticCurveTo(0, -178, -22, -168);
  ctx.closePath();
  ctx.fill();

  // --- neck ---
  ctx.fillRect(-6, -186, 12, 16);

  // --- head + head wrap ---
  ctx.beginPath();
  ctx.ellipse(1, -198, 12, 13.5, 0.05, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-13, -200);
  ctx.quadraticCurveTo(-16, -216, 0, -220);
  ctx.quadraticCurveTo(16, -218, 15, -204);
  ctx.quadraticCurveTo(17, -192, 10, -188);
  ctx.quadraticCurveTo(6, -197, -13, -200);
  ctx.closePath();
  ctx.fill();
  // headcloth tail down the back
  ctx.beginPath();
  ctx.moveTo(-11, -201);
  ctx.quadraticCurveTo(-24, -186, -21, -156);
  ctx.quadraticCurveTo(-13, -172, -6, -194);
  ctx.closePath();
  ctx.fill();
  // beard
  ctx.beginPath();
  ctx.moveTo(-9, -196);
  ctx.quadraticCurveTo(-15, -186, -7, -181);
  ctx.quadraticCurveTo(-1, -187, -3, -195);
  ctx.closePath();
  ctx.fill();

  if (sack) {
    ctx.beginPath();
    ctx.ellipse(-26, -164, 27, 23, -0.35, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, -178);
    ctx.quadraticCurveTo(-40, -198, -50, -162);
    ctx.quadraticCurveTo(-30, -150, -10, -158);
    ctx.closePath();
    ctx.fill();
  }

  // --- forward arm: shoulder -> elbow -> wrist (lantern hangs from wrist) ---
  ctx.beginPath();
  ctx.moveTo(16, -164);
  ctx.quadraticCurveTo(30, -150, 34, -134);
  ctx.quadraticCurveTo(38, -120, 44, -114);
  ctx.lineTo(38, -106);
  ctx.quadraticCurveTo(28, -118, 24, -134);
  ctx.quadraticCurveTo(18, -150, 8, -158);
  ctx.closePath();
  ctx.fill();
  // hand
  ctx.beginPath();
  ctx.arc(41, -110, 5.6, 0, TAU);
  ctx.fill();

  // --- back arm ---
  ctx.beginPath();
  ctx.moveTo(-16, -162);
  ctx.quadraticCurveTo(-28, -144, -23, -120);
  ctx.quadraticCurveTo(-16, -112, -11, -121);
  ctx.quadraticCurveTo(-15, -140, -8, -158);
  ctx.closePath();
  ctx.fill();

  // --- robe folds + hem shadow ---
  ctx.strokeStyle = 'rgba(30,44,78,0.45)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    const fx = -20 + i * 14;
    ctx.beginPath();
    ctx.moveTo(fx + 2, -74 - i * 5);
    ctx.quadraticCurveTo(fx - 1, -36, fx - 3, -6);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, -8, 34, 9, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = opt.color || PAL.figure;

  // --- warm rim light (right side, from the lantern) ---
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.filter = 'blur(1.1px)';
  ctx.strokeStyle = rgba(opt.rim || PAL.rim, 0.55);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(20, -170);
  ctx.quadraticCurveTo(27, -142, 26, -108);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -211);
  ctx.quadraticCurveTo(17, -206, 16, -198);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function lantern(ctx, x, y, s, flicker, t, glowScale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 1.4) * 0.05);
  ctx.scale(s, s);
  ctx.strokeStyle = '#2b1d0f';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, -38, 7, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#1c130a';
  ctx.beginPath(); ctx.moveTo(-12, -32); ctx.lineTo(12, -32); ctx.lineTo(8, -25); ctx.lineTo(-8, -25); ctx.closePath(); ctx.fill();
  const g = ctx.createRadialGradient(-1, -2, 2, 0, 2, 32);
  g.addColorStop(0, 'rgba(255,251,232,1)');
  g.addColorStop(0.45, rgba(PAL.amber, 1));
  g.addColorStop(1, rgba(PAL.ember, 0.95));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-10, -25); ctx.lineTo(10, -25); ctx.lineTo(13, 5); ctx.lineTo(7, 19); ctx.lineTo(-7, 19); ctx.lineTo(-13, 5);
  ctx.closePath(); ctx.fill();
  const fh = 7 + flicker * 5;
  ctx.beginPath();
  ctx.moveTo(0, 7);
  ctx.bezierCurveTo(-5, 0, -3, -7, 0, -5 - fh * 0.45);
  ctx.bezierCurveTo(3, -7, 5, 0, 0, 7);
  ctx.fillStyle = '#fffdf4'; ctx.fill();
  ctx.strokeStyle = 'rgba(35,22,10,0.9)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-10, -25); ctx.lineTo(-13, 5); ctx.lineTo(-7, 19);
  ctx.moveTo(10, -25); ctx.lineTo(13, 5); ctx.lineTo(7, 19);
  ctx.stroke();
  ctx.fillStyle = '#1c130a'; ctx.fillRect(-8, 18, 16, 4);
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  glow(ctx, x, y, 170 * s * glowScale, '#ffae55', 0.19 * flicker);
  glow(ctx, x, y, 74 * s * glowScale, '#ffd28c', 0.28 * flicker);
  glow(ctx, x, y, 28 * s * glowScale, '#fff2cf', 0.4 * flicker);
  ctx.restore();
}

function motes(ctx, t, cx, cy, spreadX, spreadY, seed, color = '#ffd79a', count = 46) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < count; i++) {
    const life = (t * (0.03 + hash(i + seed) * 0.05) + hash(i * 3.1)) % 1;
    const x = cx + (hash(i * 7.3) - 0.5) * spreadX + Math.sin(life * 7 + i) * 12;
    const y = cy + spreadY * (0.5 - life);
    const a = Math.sin(life * Math.PI) * 0.55;
    ctx.fillStyle = rgba(color, a * 0.75);
    ctx.beginPath(); ctx.arc(x, y, 0.7 + hash(i * 12.7) * 1.9, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ---------- type ----------
function spaced(ctx, text, x, y, spacing, align = 'center') {
  const chars = [...text];
  const total = chars.reduce((acc, ch) => acc + ctx.measureText(ch).width + spacing, -spacing);
  let cx = align === 'center' ? x - total / 2 : x;
  for (const ch of chars) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + spacing; }
}
function hairline(ctx, cx, y, w, alpha) {
  const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  g.addColorStop(0, rgba(PAL.gold, 0));
  g.addColorStop(0.5, rgba(PAL.gold, alpha));
  g.addColorStop(1, rgba(PAL.gold, 0));
  ctx.fillStyle = g; ctx.fillRect(cx - w / 2, y, w, 1.2);
}
function watermark(ctx, fonts, alpha = 0.94) {
  const x = W - 24, y = 42;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'right';
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 9;
  ctx.fillStyle = rgba(PAL.parchment, 0.94);
  ctx.font = `22px "${fonts.sans}"`;
  ctx.fillText('Anakteladan28', x - 22, y);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = rgba(PAL.gold, 0.95); ctx.lineWidth = 1.2;
  khatam(ctx, x - 11, y - 8, 8, 0.35, 1.2);
  ctx.restore();
}

// ============ SHOT A — moonlit walk ============
function shotA(ctx, t, fonts) {
  const flicker = 0.85 + 0.15 * Math.sin(t * 7.3) * Math.sin(t * 2.1 + 1.2) + 0.03 * Math.sin(t * 17);
  const push = 1 + 0.05 * easeInOut(clamp(t / 37));
  ctx.save();
  ctx.translate(W / 2, H * 0.62); ctx.scale(push, push); ctx.translate(-W / 2, -H * 0.62);

  skyGrad(ctx, [[0, '#01040f'], [0.26, '#050b22'], [0.5, '#0a1740'], [0.7, '#14315e'], [0.85, '#2a4a7c'], [1, '#3f5c8a']], 980);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const hz = ctx.createRadialGradient(400, 906, 20, 400, 906, 520);
  hz.addColorStop(0, rgba('#c8a06a', 0.30));
  hz.addColorStop(0.35, rgba('#6f7fae', 0.16));
  hz.addColorStop(1, rgba('#2b3f70', 0));
  ctx.fillStyle = hz; ctx.fillRect(0, 420, W, 620);
  // soft nebula
  ctx.filter = 'blur(34px)';
  const neb = ctx.createRadialGradient(250, 300, 10, 250, 300, 260);
  neb.addColorStop(0, rgba('#5f6fb8', 0.16));
  neb.addColorStop(1, rgba('#5f6fb8', 0));
  ctx.fillStyle = neb; ctx.fillRect(0, 0, 620, 640);
  ctx.restore();

  stars(ctx, 11, 150, t, 720, 0.9);
  stars(ctx, 47, 30, t * 1.3, 520, 1.3);

  const mx = 540, my = 176, mr = 38;
  glow(ctx, mx, my, 180, '#ffe9c0', 0.10);
  const mg = ctx.createRadialGradient(mx - 11, my - 13, 4, mx, my, mr);
  mg.addColorStop(0, '#fffdf6'); mg.addColorStop(0.72, PAL.moon); mg.addColorStop(1, '#e8d4ab');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();

  // distant city
  town(ctx, 958, '#0e1e40', 0.5, 3, 10, t, 0.55, { clusters: [{ cx: 0.24, s: 0.9, minarets: 2, dome: 1 }, { cx: 0.7, s: 0.6, minarets: 1, dome: 1 }] });
  // hazy mid ridge + palms behind the city
  palmTree(ctx, 128, 976, 290, 0.2, 3, '#0a1530', 8);
  palmTree(ctx, 600, 972, 250, -0.22, 9, '#0a1530', 8);
  // main city with palms integrated
  town(ctx, 1000, '#060e1f', 0.78, 9, 22, t, 0.85, { clusters: [{ cx: 0.16, s: 1.05, minarets: 2, dome: 1 }, { cx: 0.58, s: 0.8, minarets: 2, dome: 1 }, { cx: 0.9, s: 0.6, minarets: 1, dome: 1 }] });

  // sand planes with moonlight on the crests
  duneBand(ctx, 1024, 24, '#1b2a4c', 7, 'rgba(150,180,240,0.16)');
  duneBand(ctx, 1096, 16, '#111a30', 11, 'rgba(150,180,240,0.07)');

  // road
  const pg = ctx.createLinearGradient(0, 1000, 0, H);
  pg.addColorStop(0, '#2a3854'); pg.addColorStop(0.35, '#18223c'); pg.addColorStop(1, '#080d1a');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.moveTo(20, H); ctx.lineTo(238, 1020); ctx.quadraticCurveTo(360, 1000, 492, 1024); ctx.lineTo(720, H);
  ctx.closePath(); ctx.fill();
  // road edge catch-light
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = 'rgba(160,186,240,0.13)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(238, 1020); ctx.quadraticCurveTo(360, 1000, 492, 1024); ctx.stroke();
  ctx.restore();

  // framing palms, nearer, larger
  palmTree(ctx, 32, 1250, 700, 0.3, 21, '#02040b', 11);
  palmTree(ctx, 704, 1210, 640, -0.26, 27, '#02040b', 11);

  const fgX = 352, fgY = 936;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const pool = ctx.createRadialGradient(fgX, fgY + 190, 6, fgX, fgY + 190, 300);
  pool.addColorStop(0, rgba(PAL.amber, 0.30 * flicker));
  pool.addColorStop(0.3, rgba(PAL.ember, 0.15 * flicker));
  pool.addColorStop(1, rgba(PAL.ember, 0));
  ctx.fillStyle = pool; ctx.fillRect(0, 800, W, 480);
  ctx.restore();
  for (let i = 0; i < 60; i++) {
    const px = 50 + hash(i * 2.3) * (W - 100);
    const py = 1030 + hash(i * 6.7) * 250;
    const d = Math.hypot(px - fgX, py - (fgY + 160)) / 330;
    const a = clamp(1 - d) * 0.5 * flicker;
    if (a > 0.03) {
      ctx.fillStyle = rgba('#ffce8a', a * 0.55);
      ctx.beginPath(); ctx.ellipse(px, py, 1.4 + hash(i * 9.3) * 2.6, 1 + hash(i * 4.1) * 1.4, 0, 0, TAU); ctx.fill();
    }
  }

  // Umar walking toward us, slightly right of centre
  figure(ctx, 380, 1058, 1.3, { phase: t * 1.9 });
  lantern(ctx, 380 + 58 * 1.3 + 4, 1058 - 112 * 1.3 + 26, 1.15, flicker, t);

  // foreground sand
  ctx.fillStyle = '#03060e';
  ctx.beginPath();
  ctx.moveTo(-20, H); ctx.lineTo(-20, 1198);
  ctx.bezierCurveTo(160, 1178, 300, 1212, 460, 1200);
  ctx.bezierCurveTo(590, 1192, 660, 1220, 740, 1202);
  ctx.lineTo(740, H); ctx.closePath(); ctx.fill();
  motes(ctx, t, fgX, fgY, 470, 430, 5);
  ctx.restore();

  vignetteLayer(ctx, 0.8);
  grainLayer(ctx, t, 0.042);

  const reveal = clamp(t / 1.9);
  const out = 1 - clamp((t - 8.2) / 1.5);
  const a = easeOut(reveal) * out;
  if (a > 0.001) {
    ctx.save();
    const scrim = ctx.createLinearGradient(0, 946, 0, H);
    scrim.addColorStop(0, 'rgba(2,4,12,0)');
    scrim.addColorStop(0.36, 'rgba(2,4,12,0.66)');
    scrim.addColorStop(1, 'rgba(2,4,12,0.92)');
    ctx.globalAlpha = a; ctx.fillStyle = scrim; ctx.fillRect(0, 946, W, H - 946);
    const cx = W / 2;
    ctx.textAlign = 'left';
    ctx.globalAlpha = a * clamp((reveal - 0.05) / 0.45);
    ctx.font = `16px "${fonts.sansM}"`; ctx.fillStyle = rgba(PAL.gold, 0.95);
    spaced(ctx, 'KISAH SAHABAT NABI  ·  EPISODE 02', cx, 1042, 2.7);
    hairline(ctx, cx, 1060, 252, 0.4);
    ctx.globalAlpha = a * clamp((reveal - 0.2) / 0.5);
    ctx.font = `90px "${fonts.serif}"`;
    const grad = ctx.createLinearGradient(0, 1062, 0, 1152);
    grad.addColorStop(0, '#fffbf4'); grad.addColorStop(0.6, PAL.parchment); grad.addColorStop(1, '#dcc59c');
    ctx.fillStyle = grad;
    ctx.shadowColor = rgba('#ffb457', 0.30); ctx.shadowBlur = 24;
    spaced(ctx, 'LENTERA', cx, 1142 + (1 - easeOut(clamp(reveal * 1.15))) * 22, 10);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = a * clamp((reveal - 0.42) / 0.45);
    ctx.font = `25px "${fonts.sansM}"`; ctx.fillStyle = rgba('#ecdfc8', 0.95);
    spaced(ctx, 'di Tengah Malam', cx, 1180, 1.8);
    ctx.globalAlpha = a * clamp((reveal - 0.58) / 0.45);
    hairline(ctx, cx, 1202, 190, 0.32);
    ctx.strokeStyle = rgba(PAL.gold, 0.85); ctx.lineWidth = 1.2;
    khatam(ctx, cx, 1228, 10, t * 0.2, 1.2);
    ctx.font = `15px "${fonts.sansM}"`; ctx.fillStyle = rgba(PAL.parchment, 0.64);
    spaced(ctx, 'UMAR BIN KHATTAB  ·  AMIRUL MUKMININ', cx, 1260, 2.1);
    ctx.restore();
  }
  watermark(ctx, fonts);
}

// ============ SHOT B — the doorway ============
function shotB(ctx, t, fonts) {
  const flicker = 0.9 + 0.1 * Math.sin(t * 6.1) * Math.sin(t * 1.8 + 0.6);
  const push = 1.03 + 0.05 * easeInOut(clamp(t / 33));
  ctx.save();
  ctx.translate(W * 0.6, H * 0.58); ctx.scale(push, push); ctx.translate(-W * 0.6, -H * 0.58);

  skyGrad(ctx, [[0, '#01030c'], [0.4, '#040a1e'], [0.72, '#091430'], [1, '#132347']], H);
  stars(ctx, 23, 70, t, 520, 0.75);
  // low moon behind, thin sliver of light
  glow(ctx, 120, 300, 200, '#cfe0ff', 0.05);
  town(ctx, 960, '#050b18', 0.42, 5, 8, t, 0.35, { clusters: [{ cx: 0.2, s: 0.7, minarets: 2, dome: 1 }] });

  // palm crown in the top-left corner, same brush as shot A
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const a = 0.30 + i * 0.20;
    const L = 240 + hash(i * 5.1) * 120;
    frond(ctx, -6, 6, a, L, 0.62, 11, '#02050b');
  }
  ctx.restore();

  // ---- neighbour houses across the street (left, angular roofs) ----
  ctx.fillStyle = '#04070f';
  ctx.beginPath();
  ctx.moveTo(-20, 1044); ctx.lineTo(-20, 792); ctx.lineTo(96, 756); ctx.lineTo(206, 800);
  ctx.lineTo(206, 744); ctx.lineTo(286, 704); ctx.lineTo(330, 792); ctx.lineTo(330, 1044);
  ctx.closePath(); ctx.fill();
  // a lit window in the far house (life going on)
  ctx.fillStyle = 'rgba(255,186,110,0.55)';
  ctx.fillRect(150, 828, 20, 26);
  ctx.fillStyle = 'rgba(255,186,110,0.25)';
  ctx.fillRect(150, 828, 20, 4);

  // ---- courtyard wall with doorway (right side, dominant) ----
  const wallL = 420, wallTop = 470;
  ctx.fillStyle = '#05080e';
  ctx.beginPath();
  ctx.moveTo(wallL, 1050);
  ctx.lineTo(wallL, wallTop + 40);
  ctx.quadraticCurveTo(590, wallTop - 26, 760, wallTop + 26);
  ctx.lineTo(760, 1050);
  ctx.closePath(); ctx.fill();
  // crenellations
  for (let x = wallL + 8; x < 754; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, wallTop + 44);
    ctx.lineTo(x + 8, wallTop + 22);
    ctx.lineTo(x + 24, wallTop + 22);
    ctx.lineTo(x + 30, wallTop + 44);
    ctx.closePath(); ctx.fill();
  }
  // mud-plaster courses, faint
  ctx.strokeStyle = 'rgba(130,148,186,0.06)'; ctx.lineWidth = 1;
  for (let y = wallTop + 56; y < 1050; y += 34) {
    ctx.beginPath(); ctx.moveTo(wallL + 4, y); ctx.lineTo(760, y - 6); ctx.stroke();
  }
  // wooden beams poking from the wall top
  ctx.fillStyle = '#0b1018';
  for (let x = wallL + 30; x < 740; x += 54) ctx.fillRect(x, wallTop + 30, 9, 22);
  // small high window with wooden shutter
  ctx.fillStyle = '#02050c';
  roundRect(ctx, 646, 620, 52, 74, 24); ctx.fill();
  ctx.strokeStyle = 'rgba(150,166,200,0.20)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(150,166,200,0.14)';
  for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(650, 620 + i * 24); ctx.lineTo(694, 620 + i * 24); ctx.stroke(); }

  // ---- doorway ----
  const dx = 470, dTop = 690, dw = 196, dBot = 1050;
  const doorPath = () => {
    ctx.beginPath();
    ctx.moveTo(dx, dBot);
    ctx.lineTo(dx, dTop + 86);
    ctx.quadraticCurveTo(dx + dw / 2, dTop + 2, dx + dw, dTop + 86);
    ctx.lineTo(dx + dw, dBot);
    ctx.closePath();
  };
  ctx.save();
  doorPath(); ctx.clip();
  // room interior: warm gradient, darker at the ceiling
  const dg = ctx.createLinearGradient(0, dTop, 0, dBot);
  dg.addColorStop(0, rgba('#5e2a12', 0.98));
  dg.addColorStop(0.32, rgba('#b0571f', 0.97));
  dg.addColorStop(0.62, rgba('#f0a95f', 0.96));
  dg.addColorStop(1, rgba('#ffe0ab', 0.98));
  ctx.fillStyle = dg; ctx.fillRect(dx, dTop, dw, dBot - dTop);
  // interior floor + back wall shadow
  ctx.fillStyle = 'rgba(80,32,12,0.55)';
  ctx.beginPath();
  ctx.moveTo(dx, dBot - 74); ctx.lineTo(dx + dw, dBot - 74);
  ctx.lineTo(dx + dw, dBot); ctx.lineTo(dx, dBot);
  ctx.closePath(); ctx.fill();
  // inner arch shadow
  ctx.strokeStyle = 'rgba(70,26,10,0.55)'; ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(dx + 4, dBot); ctx.lineTo(dx + 4, dTop + 88);
  ctx.quadraticCurveTo(dx + dw / 2, dTop + 12, dx + dw - 4, dTop + 88);
  ctx.stroke();
  // shelf with two pots on the back wall
  ctx.fillStyle = 'rgba(58,20,8,0.8)';
  ctx.fillRect(dx + 16, dTop + 176, 46, 4);
  ctx.beginPath(); ctx.ellipse(dx + 28, dTop + 168, 7, 8, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(dx + 48, dTop + 166, 6, 7, 0, 0, TAU); ctx.fill();

  // --- mother seated on the floor, child in her lap ---
  const mx = dx + 104, my = dBot - 58;  // her floor point
  ctx.fillStyle = 'rgba(46,18,7,0.96)';
  // seated body (wide, low, rounded back)
  ctx.beginPath();
  ctx.moveTo(mx - 46, my);
  ctx.quadraticCurveTo(mx - 56, my - 40, mx - 38, my - 78);
  ctx.quadraticCurveTo(mx - 22, my - 112, mx + 4, my - 110);
  ctx.quadraticCurveTo(mx + 34, my - 106, mx + 44, my - 62);
  ctx.quadraticCurveTo(mx + 50, my - 24, mx + 50, my);
  ctx.closePath(); ctx.fill();
  // hijab + bowed head
  ctx.beginPath(); ctx.ellipse(mx + 4, my - 136, 22, 25, -0.14, 0, TAU); ctx.fill();
  // child sitting in the lap, leaning back
  ctx.beginPath();
  ctx.moveTo(mx + 8, my - 70);
  ctx.quadraticCurveTo(mx + 10, my - 104, mx + 30, my - 112);
  ctx.quadraticCurveTo(mx + 52, my - 116, mx + 58, my - 96);
  ctx.quadraticCurveTo(mx + 62, my - 70, mx + 52, my - 58);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 44, my - 120, 14, 0, TAU); ctx.fill();
  // mother's arm wrapping the child
  ctx.beginPath();
  ctx.moveTo(mx - 8, my - 100);
  ctx.quadraticCurveTo(mx + 10, my - 66, mx + 44, my - 62);
  ctx.quadraticCurveTo(mx + 52, my - 72, mx + 42, my - 80);
  ctx.quadraticCurveTo(mx + 16, my - 84, mx + 12, my - 104);
  ctx.closePath(); ctx.fill();
  // clay pot on the floor
  ctx.beginPath();
  ctx.moveTo(mx - 52, my);
  ctx.quadraticCurveTo(mx - 58, my - 26, mx - 40, my - 30);
  ctx.quadraticCurveTo(mx - 22, my - 26, mx - 28, my);
  ctx.closePath(); ctx.fill();
  // hanging clay lamp + halo
  ctx.strokeStyle = 'rgba(50,20,8,0.85)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(dx + dw * 0.74, dTop + 34); ctx.lineTo(dx + dw * 0.74, dTop + 86); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(dx + dw * 0.74, dTop + 100, 10, 13, 0, 0, TAU); ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  glow(ctx, dx + dw * 0.74, dTop + 100, 54, '#ffe6b0', 0.5 * flicker);
  ctx.restore();
  ctx.restore();

  // door posts carrying the arch
  ctx.strokeStyle = 'rgba(16,12,9,0.95)'; ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(dx - 8, dBot); ctx.lineTo(dx - 8, dTop + 90);
  ctx.quadraticCurveTo(dx + dw / 2, dTop - 12, dx + dw + 8, dTop + 90);
  ctx.lineTo(dx + dw + 8, dBot);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,196,124,0.35)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(dx - 3, dBot); ctx.lineTo(dx - 3, dTop + 90);
  ctx.quadraticCurveTo(dx + dw / 2, dTop - 6, dx + dw + 3, dTop + 90);
  ctx.stroke();

  // ground plane
  const g = ctx.createLinearGradient(0, 1000, 0, H);
  g.addColorStop(0, '#0a1120'); g.addColorStop(1, '#04070e');
  ctx.fillStyle = g; ctx.fillRect(0, 1000, W, H - 1000);
  // trodden path in front of the door
  ctx.fillStyle = 'rgba(255,190,120,0.06)';
  ctx.beginPath();
  ctx.moveTo(dx + 20, 1050); ctx.lineTo(dx + dw - 10, 1050);
  ctx.lineTo(dx + dw + 66, H); ctx.lineTo(dx - 46, H);
  ctx.closePath(); ctx.fill();

  // light spill onto the sand
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const spill = ctx.createRadialGradient(dx + dw / 2, 1058, 8, dx + dw / 2, 1058, 300);
  spill.addColorStop(0, rgba('#ffbc74', 0.36 * flicker));
  spill.addColorStop(0.34, rgba('#e2712f', 0.15 * flicker));
  spill.addColorStop(1, rgba('#e2712f', 0));
  ctx.fillStyle = spill; ctx.fillRect(dx - 340, 860, 700, 420);
  ctx.restore();

  // Umar just outside the wall, looking in, lantern low
  figure(ctx, 268, 1074, 1.08, { phase: t * 0.6, walk: false });
  lantern(ctx, 268 + 62 * 1.08, 1074 - 112 * 1.08 + 18, 1.0, flicker, t, 0.85);
  // cool moonlight rim on his back
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = 'rgba(150,180,240,0.32)'; ctx.lineWidth = 2.4; ctx.filter = 'blur(1.4px)';
  ctx.beginPath();
  ctx.moveTo(268 - 22, 1074 - 180);
  ctx.quadraticCurveTo(268 - 34, 1074 - 110, 268 - 32, 1074 - 6);
  ctx.stroke();
  ctx.restore();

  // sand ripples + motes
  ctx.strokeStyle = 'rgba(120,140,190,0.05)'; ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    const y = 1064 + i * 26;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(200, y - 8, 460, y + 10, 720, y - 3); ctx.stroke();
  }
  motes(ctx, t, dx + dw / 2, 940, 400, 320, 9, '#ffd7a0', 26);
  ctx.restore();

  vignetteLayer(ctx, 0.74);
  grainLayer(ctx, t, 0.04);
  watermark(ctx, fonts);
}

// ============ SHOT C1 — carrying the sack ============
function shotC1(ctx, t, fonts) {
  const flicker = 0.9 + 0.1 * Math.sin(t * 5.3);
  const push = 1 + 0.05 * easeInOut(clamp(t / 34));
  ctx.save();
  ctx.translate(W / 2, H * 0.62); ctx.scale(push, push); ctx.translate(-W / 2, -H * 0.62);

  skyGrad(ctx, [[0, '#02040e'], [0.3, '#060d24'], [0.62, '#0d1a3b'], [0.85, '#1b2c56'], [1, '#2b3f68']], H);
  stars(ctx, 31, 110, t, 660, 0.85);

  const mx = 452, my = 520, mr = 86;
  glow(ctx, mx, my, 320, '#ffe7bb', 0.10);
  glow(ctx, mx, my, 140, '#ffe7b8', 0.12);
  const mg = ctx.createRadialGradient(mx - 24, my - 28, 8, mx, my, mr);
  mg.addColorStop(0, '#fffdf6'); mg.addColorStop(0.72, PAL.moon); mg.addColorStop(1, '#e6d0a6');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(198,178,142,0.16)';
  for (const [dx, dy, cr] of [[-30, -10, 20], [28, 24, 15], [4, 52, 10], [40, -30, 8], [-44, 34, 11]]) {
    ctx.beginPath(); ctx.arc(mx + dx, my + dy, cr, 0, TAU); ctx.fill();
  }
  ctx.restore();

  // hillside ridge
  ctx.fillStyle = '#0a1228';
  ctx.beginPath();
  ctx.moveTo(-40, H); ctx.lineTo(-40, 920);
  ctx.bezierCurveTo(180, 880, 380, 812, 560, 754);
  ctx.bezierCurveTo(650, 726, 700, 712, 760, 702);
  ctx.lineTo(760, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#060c1c';
  ctx.beginPath();
  ctx.moveTo(-40, H); ctx.lineTo(-40, 1002);
  ctx.bezierCurveTo(200, 966, 430, 916, 760, 848);
  ctx.lineTo(760, H); ctx.closePath(); ctx.fill();

  // distant city below
  town(ctx, 890, '#08102a', 0.4, 12, 8, t, 0.38, { clusters: [{ cx: 0.3, s: 0.62, minarets: 1, dome: 1 }, { cx: 0.76, s: 0.4, minarets: 1, dome: 1 }] });

  // palms along the path
  palmTree(ctx, 96, 986, 300, 0.35, 4, '#04080f', 8);
  palmTree(ctx, 626, 806, 220, -0.3, 8, '#04080f', 7);

  // path up the hill
  ctx.strokeStyle = 'rgba(150,168,210,0.07)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(180 + i * 20, H);
    ctx.bezierCurveTo(260, 1080 - i * 10, 380, 940, 560, 760 + i * 16);
    ctx.stroke();
  }

  const climb = easeInOut(clamp(t / 34));
  const fx = 320 + climb * 22;
  const fy = 1006 - climb * 18;
  figure(ctx, fx, fy, 1.1, { phase: t * 1.5, sack: true });
  const hx = fx + 64 * 1.1;
  const hy = fy - 148 * 1.1 + 18;
  lantern(ctx, hx, hy, 0.9, flicker, t, 0.8);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const pool = ctx.createRadialGradient(hx + 30, fy + 30, 6, hx + 30, fy + 30, 260);
  pool.addColorStop(0, rgba('#ffb968', 0.2 * flicker));
  pool.addColorStop(1, rgba('#ffb968', 0));
  ctx.fillStyle = pool; ctx.fillRect(hx - 250, fy - 170, 500, 360);
  ctx.restore();

  motes(ctx, t, hx, hy, 360, 400, 13);
  ctx.restore();
  vignetteLayer(ctx, 0.8);
  grainLayer(ctx, t, 0.042);
  watermark(ctx, fonts);
}

// ============ SHOT C2 — cooking at the hearth ============
function shotC2(ctx, t, fonts) {
  const flicker = 0.8 + 0.2 * Math.sin(t * 7.3) * Math.sin(t * 2.9 + 0.4);
  const push = 1.01 + 0.05 * easeInOut(clamp(t / 16));
  ctx.save();
  ctx.translate(W * 0.5, H * 0.585); ctx.scale(push, push); ctx.translate(-W * 0.5, -H * 0.585);

  skyGrad(ctx, [[0, '#0c0809'], [0.5, '#171010'], [1, '#211512']], H);
  // clay wall + soft arch of darker plaster behind the hearth
  ctx.fillStyle = '#080506';
  ctx.beginPath();
  ctx.moveTo(40, 1060); ctx.lineTo(40, 360);
  ctx.quadraticCurveTo(360, 150, 680, 360);
  ctx.lineTo(680, 1060); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(180,116,70,0.055)'; ctx.lineWidth = 1;
  for (let y = 120; y < 1060; y += 42) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y + 6); ctx.stroke(); }

  // fire bloom — centred behind Umar so his silhouette reads as a halo
  const hx = 350, hy = 880;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const wallGlow = ctx.createRadialGradient(hx, hy + 120, 20, hx, hy + 120, 560);
  wallGlow.addColorStop(0, rgba('#ffab52', 0.60 * flicker));
  wallGlow.addColorStop(0.26, rgba('#c96728', 0.30 * flicker));
  wallGlow.addColorStop(0.6, rgba('#6b2c12', 0.12 * flicker));
  wallGlow.addColorStop(1, rgba('#2a1108', 0));
  ctx.fillStyle = wallGlow; ctx.fillRect(0, 120, W, 1160);
  ctx.restore();

  // cold night window (contrast)
  ctx.save();
  ctx.beginPath(); roundRect(ctx, 104, 232, 86, 112, 8); ctx.clip();
  const wg = ctx.createLinearGradient(0, 232, 0, 344);
  wg.addColorStop(0, '#08142b'); wg.addColorStop(1, '#12325c');
  ctx.fillStyle = wg; ctx.fillRect(104, 232, 86, 112);
  stars(ctx, 88, 12, t, 356, 0.9);
  glow(ctx, 150, 276, 46, '#cfe0ff', 0.26);
  ctx.restore();
  ctx.strokeStyle = '#170f0c'; ctx.lineWidth = 6;
  roundRect(ctx, 104, 232, 86, 112, 8); ctx.stroke();
  ctx.strokeStyle = 'rgba(24,16,12,0.95)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(147, 236); ctx.lineTo(147, 340); ctx.moveTo(107, 288); ctx.lineTo(187, 288); ctx.stroke();

  // shelf, pots, hanging herbs
  ctx.fillStyle = '#120b09'; ctx.fillRect(548, 452, 140, 8);
  for (const [px2, pr, ph] of [[582, 21, 30], [630, 16, 24]]) {
    ctx.beginPath();
    ctx.moveTo(px2 - pr, 450);
    ctx.quadraticCurveTo(px2 - pr * 1.15, 450 - ph * 2, px2, 450 - ph * 2.1);
    ctx.quadraticCurveTo(px2 + pr * 1.15, 450 - ph * 2, px2 + pr, 450);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(70,48,30,0.85)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(516, 190); ctx.lineTo(512, 424); ctx.stroke();
  ctx.fillStyle = '#0e0a08';
  ctx.beginPath(); ctx.ellipse(512, 446, 12, 27, 0.15, 0, TAU); ctx.fill();

  // floor + mat
  const fl = ctx.createLinearGradient(0, 1000, 0, H);
  fl.addColorStop(0, '#2a1a12'); fl.addColorStop(1, '#0b0706');
  ctx.fillStyle = fl; ctx.fillRect(0, 1000, W, H - 1000);
  ctx.fillStyle = '#170f0b';
  ctx.beginPath(); ctx.ellipse(400, 1200, 380, 76, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(140,92,58,0.18)'; ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(400, 1200, 310 - i * 64, 62 - i * 11, 0, 0, TAU); ctx.stroke(); }

  // ---- hearth ----
  const px = 452, gy = 1014;           // hearth centre / ground
  // stones
  ctx.fillStyle = '#0b0808';
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    ctx.beginPath();
    ctx.ellipse(px + Math.cos(a) * 96, gy + Math.sin(a) * 26, 22 + hash(i) * 9, 13 + hash(i * 2) * 5, 0, 0, TAU);
    ctx.fill();
  }
  // embers + flames (in front of the pot base)
  const flames = [];
  for (let i = 0; i < 11; i++) {
    const fx = px - 56 + i * 11;
    const hh = 40 + 40 * hash(i * 3.7 + Math.floor(t * 6.5) * 0.41) + 10 * Math.sin(t * 8 + i);
    const sway = Math.sin(t * 5 + i * 1.3) * 6;
    flames.push([fx, hh, sway]);
  }
  for (const [fx, hh, sway] of flames) {
    ctx.beginPath();
    ctx.moveTo(fx - 9, gy - 6);
    ctx.quadraticCurveTo(fx - 5 + sway, gy - hh * 0.55, fx + sway * 1.5, gy - hh);
    ctx.quadraticCurveTo(fx + 7 + sway, gy - hh * 0.5, fx + 9, gy - 6);
    ctx.closePath();
    const fg = ctx.createLinearGradient(0, gy - hh, 0, gy);
    fg.addColorStop(0, rgba('#fff0b8', 0.9));
    fg.addColorStop(0.35, rgba('#ffb648', 0.95));
    fg.addColorStop(1, rgba('#c23c0c', 0.6));
    ctx.fillStyle = fg; ctx.fill();
  }
  // pot: rim, belly, base — sits above the flames
  const potTop = gy - 128, potBot = gy - 44;
  ctx.fillStyle = '#0e0a0a';
  ctx.beginPath();
  ctx.moveTo(px - 62, potTop + 10);
  ctx.quadraticCurveTo(px - 78, potTop + 62, px - 44, potBot);
  ctx.lineTo(px + 44, potBot);
  ctx.quadraticCurveTo(px + 78, potTop + 62, px + 62, potTop + 10);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(px, potTop + 10, 62, 13, 0, 0, TAU); ctx.fill();
  // pot rim light + contents glow
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = 'rgba(255,196,120,0.55)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(px, potTop + 10, 58, 11, 0, 0, Math.PI); ctx.stroke();
  glow(ctx, px, potTop + 8, 46, '#ffd08a', 0.35 * flicker);
  glow(ctx, px, gy - 30, 150, '#ff9333', 0.30 * flicker);
  ctx.restore();

  // Umar: back view, three-quarter, leaning in to stir
  const kx = 258, ky = 1150;
  ctx.save();
  ctx.translate(kx, ky);
  ctx.scale(1.28, 1.28);
  ctx.fillStyle = PAL.figure;
  ctx.globalAlpha = 0.5;
  ctx.beginPath(); ctx.ellipse(6, 2, 74, 15, 0, 0, TAU); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = PAL.figure;
  // kneeling mass: shoulders slope, hips wide
  ctx.beginPath();
  ctx.moveTo(-56, 0);
  ctx.quadraticCurveTo(-74, -40, -60, -84);
  ctx.quadraticCurveTo(-48, -124, -18, -140);
  ctx.quadraticCurveTo(14, -152, 38, -132);
  ctx.quadraticCurveTo(58, -112, 56, -74);
  ctx.quadraticCurveTo(54, -32, 64, 0);
  ctx.closePath(); ctx.fill();
  // neck (with a small gap so the head reads separately)
  ctx.beginPath();
  ctx.moveTo(4, -160);
  ctx.quadraticCurveTo(6, -150, 4, -138);
  ctx.lineTo(20, -138);
  ctx.quadraticCurveTo(18, -152, 22, -160);
  ctx.closePath(); ctx.fill();
  // head turned three-quarter away
  ctx.beginPath();
  ctx.ellipse(14, -178, 16, 15, -0.1, 0, TAU);
  ctx.fill();
  // headcloth: crown + tail, slightly pointed (Nabati style)
  ctx.beginPath();
  ctx.moveTo(-2, -184);
  ctx.quadraticCurveTo(-2, -202, 16, -206);
  ctx.quadraticCurveTo(34, -204, 35, -186);
  ctx.quadraticCurveTo(36, -174, 28, -168);
  ctx.quadraticCurveTo(24, -180, -2, -184);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(30, -172);
  ctx.quadraticCurveTo(38, -152, 32, -134);
  ctx.quadraticCurveTo(22, -150, 20, -168);
  ctx.closePath(); ctx.fill();
  // beard tip on the far side
  ctx.beginPath();
  ctx.moveTo(-1, -176);
  ctx.quadraticCurveTo(-8, -168, 0, -164);
  ctx.quadraticCurveTo(6, -170, 6, -175);
  ctx.closePath(); ctx.fill();
  // shoulder seam + back fold (breaks the smooth dome)
  ctx.strokeStyle = 'rgba(26,38,70,0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-30, -128);
  ctx.quadraticCurveTo(-6, -146, 24, -132);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-46, -58);
  ctx.quadraticCurveTo(-24, -44, 18, -52);
  ctx.stroke();
  // near arm to the pot + spoon
  ctx.beginPath();
  ctx.moveTo(34, -128);
  ctx.quadraticCurveTo(68, -112, 92, -92);
  ctx.quadraticCurveTo(100, -82, 92, -76);
  ctx.quadraticCurveTo(80, -80, 70, -92);
  ctx.quadraticCurveTo(50, -104, 24, -110);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(94, -80, 6, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#0b0808'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(94, -82); ctx.lineTo(120, -116); ctx.stroke();
  // fire rim light
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.filter = 'blur(1.4px)';
  ctx.strokeStyle = rgba('#ffc27c', 0.85); ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(26, -150);
  ctx.quadraticCurveTo(54, -130, 55, -76);
  ctx.quadraticCurveTo(55, -34, 62, -4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(20, -196);
  ctx.quadraticCurveTo(32, -190, 32, -180);
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  // small prep board with a sliced onion and a knife (he is cooking, not just sitting)
  const bx = 636, by = 1136;
  ctx.fillStyle = '#2a1a10';
  roundRect(ctx, bx - 52, by - 8, 104, 18, 4); ctx.fill();
  ctx.fillStyle = '#e8d7b4';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(bx - 26 + i * 20, by - 12, 12, 6, 0, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = '#d8ccb6'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(bx + 8, by - 3); ctx.lineTo(bx + 46, by - 13); ctx.stroke();
  ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(bx + 44, by - 13); ctx.lineTo(bx + 56, by - 16); ctx.stroke();

  // embers drifting
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 34; i++) {
    const life = (t * (0.14 + hash(i) * 0.22) + hash(i * 5.5)) % 1;
    const ex = px - 60 + hash(i * 2.7) * 120 + Math.sin(life * 9 + i) * 22;
    const ey = gy - 60 - life * 320;
    ctx.fillStyle = rgba('#ffb257', (1 - life) * 0.75);
    ctx.beginPath(); ctx.arc(ex, ey, 0.8 + hash(i * 8.1) * 2.2, 0, TAU); ctx.fill();
  }
  ctx.restore();
  // steam
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 7; i++) {
    const life = (t * 0.2 + i / 7) % 1;
    const sy = potTop - 20 - life * 210;
    const sx = px + Math.sin(life * 6 + i) * 26;
    const r = 24 + life * 40;
    const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
    sg.addColorStop(0, rgba('#ffe3bd', 0.10 * (1 - life)));
    sg.addColorStop(1, rgba('#ffe3bd', 0));
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, r, 0, TAU); ctx.fill();
  }
  ctx.restore();

  ctx.restore();
  vignetteLayer(ctx, 0.8, '#08040a');
  grainLayer(ctx, t, 0.045);
  watermark(ctx, fonts);
}

// ============ SHOT M — morning market ============
function shotM(ctx, t, fonts) {
  const k = easeInOut(clamp(t / 24));
  ctx.save();
  ctx.translate(W / 2, H * 0.62); const sc = 1.03 + 0.05 * k;
  ctx.scale(sc, sc); ctx.translate(-W / 2, -H * 0.62);

  // morning sky: warm gold near the horizon, pale blue above
  const g = ctx.createLinearGradient(0, 0, 0, 980);
  g.addColorStop(0, '#4d6f9e');
  g.addColorStop(0.3, '#8fa9c0');
  g.addColorStop(0.6, '#dfc49c');
  g.addColorStop(0.85, '#f4d6a4');
  g.addColorStop(1, '#ffe3ad');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sun haze top-right
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  glow(ctx, 588, 246, 460, '#fff0cd', 0.32);
  ctx.restore();

  // distant town + palms in light haze
  town(ctx, 962, '#b8b39c', 0.72, 21, 0, t, 0, { clusters: [{ cx: 0.18, s: 1.0, minarets: 2, dome: 1 }, { cx: 0.62, s: 0.8, minarets: 2, dome: 1 }, { cx: 0.9, s: 0.55, minarets: 1, dome: 1 }] });
  ctx.save();
  ctx.globalAlpha = 0.5;
  town(ctx, 986, '#8e8f7f', 0.5, 33, 0, t, 0, { clusters: [{ cx: 0.4, s: 0.8, minarets: 2, dome: 1 }] });
  ctx.restore();
  palmTree(ctx, 96, 986, 240, 0.22, 4, '#8e9275', 8);
  palmTree(ctx, 632, 980, 210, -0.2, 8, '#948f74', 8);

  // market ground: sunlit sand
  const gg = ctx.createLinearGradient(0, 986, 0, H);
  gg.addColorStop(0, '#ddc094'); gg.addColorStop(0.45, '#c9a676'); gg.addColorStop(1, '#a97e52');
  ctx.fillStyle = gg; ctx.fillRect(0, 986, W, H - 986);
  // long cast shadows away from the sun (toward viewer-left)
  ctx.save();
  ctx.globalAlpha = 0.20;
  ctx.fillStyle = '#6b4a2e';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(150 + i * 78, 1042);
    ctx.lineTo(60 + i * 78, 1250);
    ctx.lineTo(120 + i * 78, 1250);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // --- market stalls: striped awnings, baskets, hanging lanterns ---
  const stall = (x, y, w, c1, c2) => {
    // posts
    ctx.fillStyle = '#5b3a22';
    ctx.fillRect(x + 6, y, 7, 150);
    ctx.fillRect(x + w - 13, y, 7, 150);
    // awning: sloped with stripes
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - 14, y + 6); ctx.lineTo(x + w + 14, y + 6);
    ctx.lineTo(x + w + 26, y + 54); ctx.lineTo(x - 26, y + 54);
    ctx.closePath(); ctx.clip();
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = i % 2 ? c1 : c2;
      ctx.fillRect(x - 30 + i * ((w + 60) / 12), y, (w + 60) / 12 + 1, 60);
    }
    ctx.restore();
    // shaded under-awning
    ctx.fillStyle = 'rgba(60,36,18,0.55)';
    ctx.fillRect(x, y + 54, w, 96);
    // goods: baskets
    ctx.fillStyle = '#8a5f34';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(x + 26 + i * (w / 3.2), y + 150, 20, 12, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#c98b3a';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(x + 26 + i * (w / 3.2), y + 142, 17, 8, 0, 0, TAU);
      ctx.fill();
    }
    // hanging lantern
    ctx.strokeStyle = '#5b3a22'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x + w * 0.5, y + 54); ctx.lineTo(x + w * 0.5, y + 76); ctx.stroke();
    ctx.fillStyle = '#e6b06a';
    ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + 88, 9, 12, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(90,58,30,0.8)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + 88, 9, 12, 0, 0, TAU); ctx.stroke();
  };
  // background stalls (smaller, hazier)
  ctx.save();
  ctx.globalAlpha = 0.85;
  stall(30, 884, 128, '#a85a3c', '#e3c79c');
  stall(556, 878, 140, '#8a7a44', '#e3c79c');
  ctx.restore();
  // foreground stall (right, big, partially cropped)
  ctx.save();
  stall(470, 994, 214, '#9c4c33', '#efd8b4');
  ctx.restore();

  // --- the mother, mid-ground left, turning in surprise ---
  const mxp = 226, myp = 1108;
  ctx.save();
  // cast shadow
  ctx.globalAlpha = 0.22; ctx.fillStyle = '#5d4029';
  ctx.beginPath();
  ctx.moveTo(mxp - 18, myp); ctx.lineTo(mxp - 96, 1240); ctx.lineTo(mxp - 40, 1240); ctx.lineTo(mxp + 14, myp);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // figure: standing woman with a water jar
  ctx.fillStyle = '#3a2418';
  ctx.beginPath();
  ctx.moveTo(mxp - 26, myp);
  ctx.quadraticCurveTo(mxp - 32, myp - 78, mxp - 20, myp - 116);
  ctx.quadraticCurveTo(mxp - 10, myp - 140, mxp + 4, myp - 122);
  ctx.quadraticCurveTo(mxp + 16, myp - 84, mxp + 18, myp);
  ctx.closePath(); ctx.fill();
  // head + hijab
  ctx.beginPath(); ctx.arc(mxp - 4, myp - 148, 15, 0, TAU); ctx.fill();
  // raised arm pointing off-frame (surprise)
  ctx.beginPath();
  ctx.moveTo(mxp + 8, myp - 112);
  ctx.quadraticCurveTo(mxp + 44, myp - 132, mxp + 62, myp - 158);
  ctx.lineTo(mxp + 68, myp - 150);
  ctx.quadraticCurveTo(mxp + 44, myp - 118, mxp + 14, myp - 100);
  ctx.closePath(); ctx.fill();
  // jar on her hip
  ctx.fillStyle = '#6a4526';
  ctx.beginPath(); ctx.ellipse(mxp - 30, myp - 96, 15, 18, 0.2, 0, TAU); ctx.fill();
  // sunlit rim
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = 'rgba(255,224,170,0.65)'; ctx.lineWidth = 2.4; ctx.filter = 'blur(0.8px)';
  ctx.beginPath();
  ctx.moveTo(mxp + 12, myp - 120);
  ctx.quadraticCurveTo(mxp + 17, myp - 84, mxp + 18, myp - 2);
  ctx.stroke();
  ctx.restore();

  // --- Umar, small, walking away down the sunlit street (back view) ---
  const ux = 400 + k * 26, uy = 1042;
  ctx.save();
  ctx.globalAlpha = 0.25; ctx.fillStyle = '#5d4029';
  ctx.beginPath();
  ctx.moveTo(ux - 14, uy); ctx.lineTo(ux - 62, 1110); ctx.lineTo(ux - 34, 1110); ctx.lineTo(ux + 2, uy);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(ux, uy);
  ctx.fillStyle = '#2a1a12';
  ctx.beginPath();
  ctx.moveTo(-16, 0); ctx.quadraticCurveTo(-20, -60, -12, -96);
  ctx.quadraticCurveTo(-6, -112, 2, -96);
  ctx.quadraticCurveTo(9, -58, 8, 0);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(-2, -120, 12, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-2, -128, 14, 9, 0, 0, TAU); ctx.fill();
  ctx.restore();

  // foreground: big date palm trunk + fronds framing right edge
  ctx.save();
  ctx.fillStyle = '#6f5133';
  ctx.beginPath();
  ctx.moveTo(700, H); ctx.lineTo(660, 640); ctx.lineTo(700, 640); ctx.lineTo(736, H);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#61482d';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.ellipse(668 + i * 3, 660 + i * 74, 24, 8, -0.2, 0, TAU);
    ctx.fill();
  }
  for (let i = 0; i < 9; i++) {
    const a = -2.95 + i * 0.33;
    frond(ctx, 668, 656, a, 190 + hash(i * 3.1) * 95, 0.5 + hash(i * 5.7) * 0.5, 12, i % 2 ? '#3f4a2f' : '#49543a');
  }
  // warm rim on the fronds facing the sun
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = 'rgba(255,226,168,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const a = -2.85 + i * 0.42;
    ctx.beginPath();
    ctx.moveTo(668, 656);
    ctx.quadraticCurveTo(668 + Math.cos(a) * 110, 656 + Math.sin(a) * 90, 668 + Math.cos(a) * 210, 656 + Math.sin(a) * 150 + 40);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  // warm haze overlay + vignette
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const haze = ctx.createLinearGradient(0, 780, 0, 1180);
  haze.addColorStop(0, 'rgba(255,226,176,0)');
  haze.addColorStop(0.5, 'rgba(255,226,176,0.18)');
  haze.addColorStop(1, 'rgba(255,214,160,0.05)');
  ctx.fillStyle = haze; ctx.fillRect(0, 700, W, 520);
  ctx.restore();

  ctx.restore();
  // daylight vignette: warm, softer than the night shots
  const vg = ctx.createRadialGradient(W / 2, H * 0.5, H * 0.28, W / 2, H * 0.5, H * 0.86);
  vg.addColorStop(0, 'rgba(80,44,20,0)');
  vg.addColorStop(1, 'rgba(80,44,20,0.42)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  grainLayer(ctx, t, 0.03);
  watermark(ctx, fonts);
}

// ============ SHOT D — dawn over the plaza ============
// Eye-level crowd shot: the whole ummah at dawn, Umar walking through them toward the sun.
function shotD(ctx, t, fonts) {
  const k = easeInOut(clamp(t / 24));
  ctx.save();
  ctx.translate(W / 2, H * 0.56); const sc = 1.02 + 0.06 * k;
  ctx.scale(sc, sc); ctx.translate(-W / 2, -H * 0.56);

  const g = ctx.createLinearGradient(0, 0, 0, 760);
  g.addColorStop(0, '#171a42');
  g.addColorStop(0.28, '#3c2a5c');
  g.addColorStop(0.52, '#8b4966');
  g.addColorStop(0.74, '#d4755c');
  g.addColorStop(1, '#ffd39a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 900);

  // stars fading
  ctx.globalAlpha = 0.45 - k * 0.32;
  stars(ctx, 61, 44, t, 340, 0.7);
  ctx.globalAlpha = 1;

  // sun sitting just above the far town
  const sx = 420, sy = 700, sr = 62 + k * 4;
  glow(ctx, sx, sy, 560, '#ffd39a', 0.30);
  glow(ctx, sx, sy, 200, '#ffe7c0', 0.44);
  const sg = ctx.createRadialGradient(sx, sy, 4, sx, sy, sr);
  sg.addColorStop(0, '#fffdf2'); sg.addColorStop(0.62, '#ffe9bb'); sg.addColorStop(1, '#ffcb8b');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();

  // thin clouds lit from below
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 4; i++) {
    const cy = 470 + i * 54;
    const cx = 140 + ((t * (2 + i * 0.7) + i * 240) % 820);
    const cg = ctx.createLinearGradient(cx - 190, cy, cx + 210, cy);
    cg.addColorStop(0, 'rgba(255,190,140,0)');
    cg.addColorStop(0.5, i % 2 ? 'rgba(255,200,156,0.24)' : 'rgba(230,140,146,0.22)');
    cg.addColorStop(1, 'rgba(255,190,140,0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.ellipse(cx, cy, 190 - i * 14, 7 + i * 2, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();

  // far town silhouette
  town(ctx, 792, '#4a2b50', 0.6, 3, 0, t, 0, { clusters: [{ cx: 0.14, s: 0.8, minarets: 2, dome: 1 }, { cx: 0.6, s: 0.62, minarets: 2, dome: 1 }, { cx: 0.88, s: 0.46, minarets: 1, dome: 1 }] });

  // plaza: sunlit earth
  const pg2 = ctx.createLinearGradient(0, 780, 0, H);
  pg2.addColorStop(0, '#c98a72');
  pg2.addColorStop(0.3, '#a9605c');
  pg2.addColorStop(0.68, '#70415a');
  pg2.addColorStop(1, '#3a1d33');
  ctx.fillStyle = pg2; ctx.fillRect(0, 780, W, H - 780);
  // sun path on the ground
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const sunPath = ctx.createLinearGradient(0, 788, 0, 1240);
  sunPath.addColorStop(0, 'rgba(255,214,160,0.42)');
  sunPath.addColorStop(0.45, 'rgba(255,206,150,0.13)');
  sunPath.addColorStop(1, 'rgba(255,206,150,0)');
  ctx.fillStyle = sunPath;
  ctx.filter = 'blur(14px)';
  ctx.beginPath();
  ctx.moveTo(sx - 44, 790); ctx.lineTo(sx + 44, 790);
  ctx.lineTo(sx + 170, 1240); ctx.lineTo(sx - 170, 1240);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  // long shadows
  ctx.save();
  ctx.globalAlpha = 0.18; ctx.fillStyle = '#2c1636';
  for (let i = 0; i < 10; i++) {
    const x0 = 40 + i * 80;
    ctx.beginPath();
    ctx.moveTo(x0, 900); ctx.lineTo(x0 - 120, 1280); ctx.lineTo(x0 - 56, 1280);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  const person = (x, y, h, col, arm = 0, rim = 0) => {
    ctx.save();
    ctx.globalAlpha = 0.2; ctx.fillStyle = '#2a1530';
    ctx.beginPath();
    ctx.moveTo(x - h * 0.12, y); ctx.lineTo(x - h * 0.62, y + h * 0.2);
    ctx.lineTo(x - h * 0.46, y + h * 0.22); ctx.lineTo(x - h * 0.02, y + h * 0.03);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - h * 0.14, y);
    ctx.quadraticCurveTo(x - h * 0.17, y - h * 0.5, x - h * 0.09, y - h * 0.72);
    ctx.quadraticCurveTo(x, y - h * 0.86, x + h * 0.09, y - h * 0.72);
    ctx.quadraticCurveTo(x + h * 0.15, y - h * 0.4, x + h * 0.12, y);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - h * 0.84, h * 0.095, 0, TAU); ctx.fill();
    if (arm) {
      ctx.beginPath();
      ctx.moveTo(x + h * 0.07, y - h * 0.66);
      ctx.quadraticCurveTo(x + h * 0.26, y - h * 0.82, x + h * 0.32, y - h * 1.0);
      ctx.lineTo(x + h * 0.38, y - h * 0.96);
      ctx.quadraticCurveTo(x + h * 0.26, y - h * 0.74, x + h * 0.11, y - h * 0.6);
      ctx.closePath(); ctx.fill();
    }
    if (rim) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = rgba('#ffcf96', rim);
      ctx.lineWidth = Math.max(1.4, h * 0.014);
      ctx.filter = 'blur(1px)';
      ctx.beginPath();
      ctx.moveTo(x + h * 0.02, y - h * 0.9);
      ctx.quadraticCurveTo(x + h * 0.14, y - h * 0.55, x + h * 0.12, y - 2);
      ctx.stroke();
      ctx.restore();
    }
  };

  // far row (small, hazy)
  for (let i = 0; i < 18; i++) {
    const x = 20 + i * 42 + hash(i * 3.1) * 14;
    person(x, 890 + hash(i * 5.7) * 6, 46 + hash(i * 2.3) * 14, '#6b3f57', i % 6 === 0 ? 1 : 0, 0.25);
  }
  // mid row
  for (let i = 0; i < 12; i++) {
    const x = 46 + i * 58 + hash(i * 7.7) * 18;
    person(x, 984 + hash(i * 4.1) * 10, 74 + hash(i * 8.9) * 20, '#4f2b48', i % 5 === 2 ? 1 : 0, 0.35);
  }
  // near row: big silhouettes, framing the walk
  person(120, 1150, 178, '#2c1630', 0, 0.45);
  person(268, 1128, 142, '#2c1630', 1, 0.4);
  person(620, 1140, 158, '#2c1630', 0, 0.45);
  person(692, 1104, 118, '#2c1630', 0, 0.3);

  // Umar, mid-distance, walking into the light with the lantern
  const wx = 430 + k * 26, wy = 1030;
  person(wx, wy, 96, '#1e1024', 0, 0.5);
  glow(ctx, wx + 20, wy - 62, 30, '#ffd9a0', 0.6);

  // drifting birds
  ctx.strokeStyle = 'rgba(70,34,48,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const bx = 90 + i * 96 + Math.sin(t * 0.3 + i) * 8;
    const by = 260 + (i % 3) * 34 + Math.sin(t * 0.8 + i * 2) * 4;
    const fl = Math.sin(t * 6 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 12, by + fl);
    ctx.quadraticCurveTo(bx - 4, by - 6 - fl, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 6 - fl, bx + 12, by + fl);
    ctx.stroke();
  }
  ctx.restore();

  const vg = ctx.createRadialGradient(W / 2, H * 0.55, H * 0.26, W / 2, H * 0.55, H * 0.88);
  vg.addColorStop(0, 'rgba(60,20,40,0)');
  vg.addColorStop(1, 'rgba(30,9,26,0.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  grainLayer(ctx, t, 0.035);
  watermark(ctx, fonts);
}

// ============ SHOT E — closing card ============
function shotE(ctx, t, fonts) {
  const k = easeOut(clamp(t / 2.2));
  skyGrad(ctx, [[0, '#02040f'], [0.45, '#050b1c'], [1, '#080f22']], H);
  const breathe = 0.5 + 0.5 * Math.sin(t * 0.9);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  glow(ctx, W / 2, 520, 430, '#3b5aa8', 0.09 + 0.03 * breathe);
  glow(ctx, W / 2, 700, 230, '#ffb457', 0.09 + 0.04 * breathe);
  ctx.restore();
  stars(ctx, 71, 46, t, 900, 0.7);

  // ornament frame built from khatam rings
  ctx.save();
  ctx.globalAlpha = 0.42 * k;
  ctx.strokeStyle = rgba(PAL.gold, 0.55); ctx.lineWidth = 1;
  khatam(ctx, W / 2, 520, 196, t * 0.05, 1);
  ctx.globalAlpha = 0.2 * k;
  khatam(ctx, W / 2, 520, 250, -t * 0.035, 1);
  ctx.restore();
  lantern(ctx, W / 2, 556, 1.35, 0.9 + 0.1 * breathe, t, 1.15);

  // halo arch behind the name
  ctx.save();
  ctx.globalAlpha = 0.5 * k;
  ctx.strokeStyle = rgba(PAL.gold, 0.3); ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 150, 800);
  ctx.lineTo(W / 2 - 150, 760);
  ctx.quadraticCurveTo(W / 2, 690, W / 2 + 150, 760);
  ctx.lineTo(W / 2 + 150, 800);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'left';
  const cx = W / 2;
  ctx.globalAlpha = k * clamp((t - 0.5) / 1.6);
  ctx.font = `17px "${fonts.sansM}"`; ctx.fillStyle = rgba(PAL.gold, 0.95);
  spaced(ctx, 'KISAH SAHABAT NABI', cx, 850, 5);
  ctx.globalAlpha = k * clamp((t - 0.9) / 1.6);
  hairline(ctx, cx, 872, 230, 0.4);
  ctx.globalAlpha = k * clamp((t - 1.1) / 1.6);
  ctx.font = `60px "${fonts.serif}"`;
  const grad = ctx.createLinearGradient(0, 900, 0, 972);
  grad.addColorStop(0, '#fffbf4'); grad.addColorStop(0.65, PAL.parchment); grad.addColorStop(1, '#d8c096');
  ctx.fillStyle = grad;
  spaced(ctx, 'Anakteladan28', cx, 958, 2.6);
  ctx.globalAlpha = k * clamp((t - 1.6) / 1.8);
  ctx.font = `20px "${fonts.sansM}"`; ctx.fillStyle = rgba('#e7d9c0', 0.8);
  spaced(ctx, 'Jadilah lentera bagi orang lain', cx, 1018, 1.5);
  ctx.globalAlpha = k * clamp((t - 2.4) / 2.0);
  ctx.font = `16px "${fonts.sansM}"`; ctx.fillStyle = rgba(PAL.parchment, 0.5);
  spaced(ctx, 'Sampai jumpa di kisah berikutnya', cx, 1082, 1.2);
  ctx.restore();

  vignetteLayer(ctx, 0.72);
  grainLayer(ctx, t, 0.04);
  watermark(ctx, fonts, 0.45 * k);
}


// ============ THUMBNAIL — different framing from any video frame ============
export function renderThumb(ctx, opt = {}) {
  const fonts = opt.fonts || { serif: 'Mar', sans: 'PopS', sansM: 'PopM' };
  const t = 3.0;
  const flicker = 0.95;
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W / 2, H * 0.62); ctx.scale(1.14, 1.14); ctx.translate(-W / 2, -H * 0.62);

  skyGrad(ctx, [[0, '#01040f'], [0.3, '#061027'], [0.58, '#0d1c46'], [0.8, '#1b3563'], [1, '#3b5583']], 1000);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const hz = ctx.createRadialGradient(380, 930, 20, 380, 930, 520);
  hz.addColorStop(0, rgba('#d3a868', 0.34));
  hz.addColorStop(0.4, rgba('#6f80b4', 0.16));
  hz.addColorStop(1, rgba('#2b3f70', 0));
  ctx.fillStyle = hz; ctx.fillRect(0, 420, W, 640);
  ctx.restore();
  stars(ctx, 11, 120, t, 700, 0.95);

  // big low moon (hero light source)
  const mx = 300, my = 470, mr = 96;
  glow(ctx, mx, my, 340, '#ffe7bb', 0.13);
  const mg = ctx.createRadialGradient(mx - 28, my - 32, 8, mx, my, mr);
  mg.addColorStop(0, '#fffdf6'); mg.addColorStop(0.72, PAL.moon); mg.addColorStop(1, '#e6d0a6');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(198,178,142,0.16)';
  for (const [dx, dy, cr] of [[-34, -14, 24], [30, 28, 17], [6, 58, 11], [46, -32, 9], [-50, 40, 12]]) {
    ctx.beginPath(); ctx.arc(mx + dx, my + dy, cr, 0, TAU); ctx.fill();
  }
  ctx.restore();

  town(ctx, 962, '#08101f', 0.46, 3, 14, t, 0.6, { clusters: [{ cx: 0.16, s: 0.8, minarets: 2, dome: 1 }, { cx: 0.55, s: 0.6, minarets: 2, dome: 1 }] });
  duneBand(ctx, 1000, 24, '#182644', 7, 'rgba(160,190,245,0.20)');
  duneBand(ctx, 1080, 18, '#0e172a', 11, 'rgba(160,190,245,0.08)');
  // single framing palm on the right — keeps the moon clean
  palmTree(ctx, 706, 1240, 660, -0.34, 27, '#02040b', 12);

  // hero figure standing on the sand, upper body above the title block
  figure(ctx, 396, 1078, 1.42, { phase: 1.1, walk: false });
  lantern(ctx, 396 + 58 * 1.42, 1078 - 112 * 1.42 + 22, 1.35, flicker, t, 1.1);
  motes(ctx, t, 470, 900, 430, 380, 5);
  ctx.restore();

  vignetteLayer(ctx, 0.82);
  grainLayer(ctx, t, 0.035);

  // ---- thumbnail type: big, legible at 210px wide ----
  const cx = W / 2;
  ctx.save();
  ctx.textAlign = 'left';
  // category chip
  ctx.fillStyle = 'rgba(2,4,12,0.62)';
  roundRect(ctx, 46, 74, 268, 46, 6); ctx.fill();
  ctx.strokeStyle = rgba(PAL.gold, 0.55); ctx.lineWidth = 1.2;
  roundRect(ctx, 46, 74, 268, 46, 6); ctx.stroke();
  ctx.fillStyle = rgba(PAL.gold, 1);
  ctx.font = `18px "${fonts.sansM}"`;
  spaced(ctx, 'KISAH ISLAMI', 72, 106, 3.4, 'left');

  // scrim for the title block
  const sc = ctx.createLinearGradient(0, 900, 0, H);
  sc.addColorStop(0, 'rgba(2,4,12,0)');
  sc.addColorStop(0.32, 'rgba(2,4,12,0.68)');
  sc.addColorStop(1, 'rgba(2,4,12,0.94)');
  ctx.fillStyle = sc; ctx.fillRect(0, 900, W, H - 900);

  const grad = ctx.createLinearGradient(0, 990, 0, 1120);
  grad.addColorStop(0, '#fffdf6'); grad.addColorStop(0.62, PAL.parchment); grad.addColorStop(1, '#e0c99f');
  ctx.fillStyle = grad;
  ctx.font = `118px "${fonts.serif}"`;
  ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 24;
  spaced(ctx, 'LENTERA', cx, 1082, 4);
  ctx.shadowBlur = 12;
  ctx.font = `44px "${fonts.sans}"`;
  ctx.fillStyle = rgba('#ffd9a0', 1);
  spaced(ctx, 'DI TENGAH MALAM', cx, 1146, 3.2);
  ctx.shadowBlur = 0;
  hairline(ctx, cx, 1182, 330, 0.55);
  ctx.font = `26px "${fonts.sansM}"`;
  ctx.fillStyle = rgba('#f2e6cf', 0.95);
  spaced(ctx, 'UMAR BIN KHATTAB', cx, 1228, 2.6);
  ctx.font = `19px "${fonts.sansM}"`;
  ctx.fillStyle = rgba(PAL.amber, 0.9);
  spaced(ctx, 'KISAH SAHABAT NABI', cx, 1266, 3);
  ctx.restore();
  watermark(ctx, fonts, 1);
}

// ============ timeline ============
export const SHOTS = [
  { id: 'A', dur: 34, draw: shotA },
  { id: 'B', dur: 32, draw: shotB },
  { id: 'C1', dur: 19, draw: shotC1 },
  { id: 'C2', dur: 16, draw: shotC2 },
  { id: 'D', dur: 29, draw: shotD },
  { id: 'M', dur: 18, draw: shotM },
  { id: 'E', dur: 999, draw: shotE },
];
export const FADE = 0.9;

export function shotAt(t) {
  let acc = 0;
  for (let i = 0; i < SHOTS.length; i++) {
    if (t < acc + SHOTS[i].dur || i === SHOTS.length - 1) return { shot: SHOTS[i], local: t - acc, index: i };
    acc += SHOTS[i].dur;
  }
  return { shot: SHOTS[SHOTS.length - 1], local: t };
}

export function handOf(x, feetY, s, walk = true, phase = 0) {
  const bob = walk ? Math.sin(phase) * 1.5 * s : 0;
  return { x: x + 58 * s, y: feetY + bob - 112 * s };
}

export function renderFrame(ctx, t, opt = {}) {
  const fonts = opt.fonts || { serif: 'Mar', sans: 'PopS', sansM: 'PopM' };
  const { shot, local } = shotAt(t);
  shot.draw(ctx, local, fonts);
}
