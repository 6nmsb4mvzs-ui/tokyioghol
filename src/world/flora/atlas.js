// The painted leaves: one sheet of leaf clusters, grasses, flowers and twigs for every plant in
// the city. What is painted is not a colour but how a leaf is lit (red), which of the plant's two
// leaf colours it takes (green) and whether it is a petal (blue): the colours themselves come
// from the season (season.js), so one sheet does for spring, summer and autumn.
import * as THREE from 'three';
import { RNG } from '../../core/rng.js';

export const GRID = 6, CELL = 340;                  // cells across, pixels of a cell
export const SHEET = GRID * CELL;
const NAMES = ['broad', 'fine', 'maple', 'ginkgo', 'blossom', 'needle', 'frond', 'willow', 'bush', 'azalea', 'hydrangea', 'fern',
  'grass', 'sasa', 'plume', 'reed', 'cattail', 'ivy', 'wisteria', 'twig', 'daisy', 'tulip', 'lavender', 'cosmos',
  'rose', 'canna', 'pad', 'lotus', 'litter', 'clover', 'hedge', 'iris', 'moss', 'sprig', 'bamboo', 'weed'];
export const C = {};
NAMES.forEach((n, i) => { C[n] = i; });

const T = Math.PI * 2;
const c3 = (l, g, b = 0) => `rgb(${Math.max(0, Math.min(255, l * 255)) | 0},${Math.max(0, Math.min(255, g * 255)) | 0},${(b * 255) | 0})`;

// ---- leaf shapes, drawn from their stalk at (0, 0) along +x, length 1
const SHAPES = {
  oval(c) { c.moveTo(0, 0); c.bezierCurveTo(0.2, -0.34, 0.68, -0.32, 1, 0); c.bezierCurveTo(0.68, 0.32, 0.2, 0.34, 0, 0); },
  slim(c) { c.moveTo(0, 0); c.bezierCurveTo(0.25, -0.17, 0.7, -0.14, 1, 0); c.bezierCurveTo(0.7, 0.14, 0.25, 0.17, 0, 0); },
  round(c) { c.moveTo(0, 0); c.bezierCurveTo(0.05, -0.56, 0.95, -0.56, 0.98, 0); c.bezierCurveTo(0.95, 0.56, 0.05, 0.56, 0, 0); },
  fan(c) { c.moveTo(0, 0); c.lineTo(0.34, -0.06); c.bezierCurveTo(0.42, -0.5, 0.7, -0.62, 0.86, -0.56); c.quadraticCurveTo(1.0, -0.3, 0.98, -0.05); c.lineTo(0.72, 0); c.lineTo(0.98, 0.05); c.quadraticCurveTo(1.0, 0.3, 0.86, 0.56); c.bezierCurveTo(0.7, 0.62, 0.42, 0.5, 0.34, 0.06); },
  star(c) {
    // a maple leaf: seven pointed lobes about its foot
    const L = [[-2.25, 0.42], [-1.5, 0.66], [-0.76, 0.86], [0, 1], [0.76, 0.86], [1.5, 0.66], [2.25, 0.42]];
    c.moveTo(0.02, 0);
    L.forEach(([a, r], i) => {
      const n = L[i + 1], m = 0.3;
      c.lineTo(0.12 + Math.cos(a - 0.2) * r * 0.52, Math.sin(a - 0.2) * r * 0.52);
      c.lineTo(0.12 + Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88);
      c.lineTo(0.12 + Math.cos(a + 0.2) * r * 0.52, Math.sin(a + 0.2) * r * 0.52);
      if (n) c.lineTo(0.12 + Math.cos((a + n[0]) / 2) * m, Math.sin((a + n[0]) / 2) * m);
    });
  },
};
function leaf(c, x, y, len, a, light, hue, shape = 'oval', o = {}) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(len, len * (o.w || 1));
  c.beginPath(); SHAPES[shape](c); c.closePath();
  c.fillStyle = c3(light, hue, o.b || 0); c.fill();
  // the half in shade, and the rib
  c.save(); c.clip(); c.fillStyle = c3(light * 0.8, hue, o.b || 0); c.fillRect(0, 0, 1.1, 0.7); c.restore();
  if (len > 13 && !o.plain) { c.strokeStyle = c3(Math.min(1, light * 1.28), Math.min(1, hue + 0.12), o.b || 0); c.lineWidth = 0.035; c.beginPath(); c.moveTo(0, 0); c.lineTo(0.92, 0); c.stroke(); }
  c.restore();
}
function twig(c, x0, y0, x1, y1, w0, w1, bend = 0, l = 0.3) {
  const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend;
  c.strokeStyle = c3(l, 1, 1); c.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const f = (t) => { const u = 1 - t; return [u * u * x0 + 2 * u * t * mx + t * t * x1, u * u * y0 + 2 * u * t * my + t * t * y1]; };
    const a = f(i / 6), b = f((i + 1) / 6);
    c.lineWidth = w0 + (w1 - w0) * (i / 6); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  }
}
// a cluster of leaves as it looks from outside the crown: dark ones deep inside, bright ones on
// top, their tips breaking the outline
function cluster(c, r, S, { n, len, shape, w = 1, spread = 0.4, up = 0.25, hue = [0.1, 0.9], b = 0, plain = false, dark = 0.3, lit = 0.96, wob = 0.9 }) {
  const m = S / 2;
  // (a few arms, so the outline is a tuft and not a disc)
  const arms = 9 + (r.next() * 4 | 0), off = r.next() * T, L = [];
  for (let i = 0; i < arms; i++) L.push([off + (i / arms) * T + r.range(-0.2, 0.2), r.range(0.66, 1)]);
  for (let k = 0; k < n; k++) {
    const q = k / n, A = L[(r.next() * arms) | 0], a = A[0] + r.range(-0.3, 0.3), d = Math.pow(r.next(), 0.62) * spread * A[1] * S * (1 - q * 0.12);
    const x = m + Math.cos(a) * d, y = m + Math.sin(a) * d;
    const l = len * r.range(0.72, 1.2), dir = a + r.range(-wob, wob);
    // light from above: the top of the tuft is brighter
    const v = dark + (lit - dark) * q + (up * (m - y)) / m * 0.55 + r.range(-0.2, 0.16);
    leaf(c, x - Math.cos(dir) * l * 0.35, y - Math.sin(dir) * l * 0.35, l, dir, Math.max(0.14, Math.min(1, v)), r.range(hue[0], hue[1]), shape, { w, b: typeof b === 'function' ? b(r, q) : b, plain });
  }
}
function flower(c, x, y, rad, n, light, hue, o = {}) {
  for (let i = 0; i < n; i++) { const a = (i / n) * T + (o.a || 0); c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = c3(light * (0.88 + 0.12 * Math.cos(a - 1.6)), hue, 1); c.beginPath(); c.ellipse(rad * 0.55, 0, rad * 0.52, rad * (o.w || 0.3), 0, 0, T); c.fill(); c.restore(); }
  c.fillStyle = c3(o.eye === undefined ? 0.9 : o.eye, o.eyeHue === undefined ? 1 : o.eyeHue, o.eyeB === undefined ? 0.5 : o.eyeB); c.beginPath(); c.arc(x, y, rad * (o.er || 0.24), 0, T); c.fill();
}
const blade = (c, x, y, h, lean, w, l, hue, b = 0) => {
  c.fillStyle = c3(l, hue, b); c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x + lean * 0.25 - w / 2, y - h * 0.6, x + lean, y - h); c.quadraticCurveTo(x + lean * 0.35 + w / 2, y - h * 0.55, x + w / 2, y); c.closePath(); c.fill();
};
function tuft(c, r, S, n, h0, h1, spread, lean, w, base = 0.99) {
  for (let k = 0; k < n; k++) { const q = k / n, x = S / 2 + r.range(-spread, spread) * S, u = (x / S - 0.5) * 2; blade(c, x, S * base, S * r.range(h0, h1) * (1 - Math.abs(u) * 0.3), S * (u * lean + r.range(-0.1, 0.1)), S * w * r.range(0.7, 1.2), 0.42 + 0.5 * q + r.range(-0.06, 0.06), r.range(0.05, 0.95)); }
}

const PAINT = {
  broad(c, r, S) { twig(c, S * 0.5, S * 0.62, S * 0.42, S * 0.24, 4, 1.5, 0.1); twig(c, S * 0.5, S * 0.55, S * 0.8, S * 0.42, 4, 1.5, -0.1); cluster(c, r, S, { n: 330, len: S * 0.105, shape: 'oval', w: 0.95, spread: 0.43, dark: 0.22 }); },
  fine(c, r, S) { cluster(c, r, S, { n: 520, len: S * 0.074, shape: 'oval', w: 0.9, spread: 0.445, dark: 0.22 }); },
  maple(c, r, S) { cluster(c, r, S, { n: 260, len: S * 0.105, shape: 'star', w: 1, spread: 0.43, plain: true, wob: 0.8, dark: 0.24 }); },
  ginkgo(c, r, S) { cluster(c, r, S, { n: 340, len: S * 0.095, shape: 'fan', spread: 0.435, plain: true, dark: 0.24 }); },
  blossom(c, r, S) {
    twig(c, S * 0.3, S * 0.7, S * 0.72, S * 0.26, 4, 1.5, 0.12); twig(c, S * 0.5, S * 0.52, S * 0.24, S * 0.28, 3, 1.5, -0.1);
    for (let k = 0; k < 190; k++) { const q = k / 190, a = r.next() * T, d = Math.pow(r.next(), 0.6) * S * 0.41 * (0.82 + 0.18 * Math.sin(a * 5 + 1)), x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d; flower(c, x, y, S * r.range(0.03, 0.043), 5, 0.52 + 0.42 * q + (S / 2 - y) / S * 0.3, r.next() * 0.7, { a: r.next() * T, w: 0.36, eye: 0.6, eyeHue: 1, eyeB: 1, er: 0.17 }); }
  },
  needle(c, r, S) {
    for (let k = 0; k < 46; k++) {
      const q = k / 46, a = r.next() * T, d = Math.pow(r.next(), 0.6) * S * 0.3, x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d * 0.8;
      for (let i = 0; i < 26; i++) { const b = -Math.PI / 2 + r.range(-1.9, 1.9), l = S * r.range(0.1, 0.165); c.strokeStyle = c3(0.34 + 0.5 * q + r.range(0, 0.16) + (S / 2 - y) / S * 0.35, r.next(), 0); c.lineWidth = S * 0.0062; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); c.stroke(); }
    }
  },
  frond(c, r, S) {
    // the flat sprays of cedar and cypress: boughs hanging from the top middle
    for (let k = 0; k < 15; k++) {
      const q = k / 15, a = Math.PI / 2 + r.range(-1.25, 1.25), l = S * r.range(0.4, 0.62), x0 = S * 0.5 + r.range(-0.12, 0.12) * S, y0 = S * r.range(0.12, 0.3);
      const v = 0.34 + 0.5 * q;
      for (let i = 2; i < 22; i++) { const t = i / 22, x = x0 + Math.cos(a) * l * t, y = y0 + Math.sin(a) * l * t + t * t * S * 0.05, w = S * 0.085 * (1 - t * 0.75); for (const s of [-1, 1]) { const b = a + s * 0.62; c.strokeStyle = c3(v + r.range(-0.06, 0.12) + (1 - t) * 0.06, r.next(), 0); c.lineWidth = S * 0.0105; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(b) * w, y + Math.sin(b) * w); c.stroke(); } }
    }
  },
  willow(c, r, S) {
    for (let k = 0; k < 17; k++) {
      const q = k / 17, x = S * r.range(0.08, 0.92), l = S * r.range(0.72, 0.97), sw = r.range(-0.03, 0.03) * S;
      c.strokeStyle = c3(0.4, 0.8, 0); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, S * 0.01); c.quadraticCurveTo(x + sw, l * 0.5, x + sw * 1.4, l); c.stroke();
      for (let y = S * 0.02; y < l; y += S * 0.024) { const t = y / l, s = (Math.round(y / (S * 0.024)) % 2) * 2 - 1; leaf(c, x + sw * 1.4 * t, y, S * r.range(0.055, 0.075), Math.PI / 2 + s * r.range(0.3, 0.6), 0.4 + q * 0.5 + r.range(-0.06, 0.06), r.next(), 'slim', { plain: true }); }
    }
  },
  bush(c, r, S) { cluster(c, r, S, { n: 380, len: S * 0.088, shape: 'oval', w: 1.1, spread: 0.45, up: 0.4 }); },
  hedge(c, r, S) {
    c.fillStyle = c3(0.2, 0.4); c.fillRect(0, 0, S, S);
    for (let k = 0; k < 1500; k++) { const q = k / 1500, x = r.next() * S, y = r.next() * S; for (const dx of [0, S, -S]) for (const dy of [0, S, -S]) if (x + dx > -S * 0.08 && x + dx < S * 1.08 && y + dy > -S * 0.08 && y + dy < S * 1.08) { const a = (k * 2.4) % T; leaf(c, x + dx, y + dy, S * 0.058, a, 0.3 + 0.5 * q + ((k * 7) % 13) / 90, ((k * 13) % 17) / 17, 'oval', { w: 1.1, plain: true }); } }
  },
  azalea(c, r, S) { cluster(c, r, S, { n: 300, len: S * 0.08, shape: 'oval', spread: 0.44, up: 0.35 }); for (let k = 0; k < 74; k++) { const a = r.next() * T, d = Math.pow(r.next(), 0.55) * S * 0.41, x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d; flower(c, x, y, S * r.range(0.036, 0.05), 5, 0.72 + 0.26 * (k / 74), r.next() * 0.6, { a: r.next() * T, w: 0.4, eye: 0.62, eyeB: 1, er: 0.18 }); } },
  hydrangea(c, r, S) { cluster(c, r, S, { n: 150, len: S * 0.15, shape: 'oval', w: 1.15, spread: 0.42, up: 0.3 }); for (let k = 0; k < 9; k++) { const a = r.next() * T, d = Math.sqrt(r.next()) * S * 0.33, x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d - S * 0.03, R = S * r.range(0.075, 0.1); for (let i = 0; i < 40; i++) { const b = r.next() * T, e = Math.sqrt(r.next()) * R; flower(c, x + Math.cos(b) * e, y + Math.sin(b) * e, S * 0.018, 4, 0.55 + 0.4 * (i / 40) + (-Math.sin(b) * e / R) * 0.12, r.next(), { a: r.next(), w: 0.5, er: 0.12, eyeB: 1 }); } } },
  fern(c, r, S) {
    // one frond, its stalk at the foot: feathers on both sides, each a feather again
    const n = 17, x0 = S / 2, X = (t) => x0 + Math.sin(t * 3) * S * 0.018, Y = (t) => S * (0.99 - 0.95 * t);
    for (let i = 0; i < n; i++) {
      const t = 0.09 + 0.89 * (i / (n - 1)), l = S * 0.45 * Math.min(1, 0.4 + t * 2.6) * Math.pow(1 - t, 0.72) + S * 0.03;
      for (const s of [-1, 1]) {
        const a = -Math.PI / 2 + s * (1.25 - t * 0.35 + r.range(-0.05, 0.05)), q = 0.5 + 0.32 * t + r.range(-0.08, 0.08) + (s > 0 ? 0.05 : -0.04), hue = r.range(0.1, 0.9), m = Math.max(3, Math.round(l / (S * 0.034))), at = (u) => [X(t) + Math.cos(a) * l * u, Y(t) + Math.sin(a) * l * u + u * u * S * 0.02];
        for (let k = 0; k < m; k++) { const u = (k + 0.3) / m, [x, y] = at(u), w = S * 0.046 * (1 - u * 0.55) * (0.62 + 0.38 * (1 - t)); for (const e of [-1, 1]) leaf(c, x, y, w, a + e * 0.95, q + r.range(-0.05, 0.07) - (e * s > 0 ? 0.07 : 0), hue, 'oval', { w: 1.35, plain: true }); }
        for (let k = 0; k < 6; k++) { const p = at(k / 6), e = at((k + 1) / 6); c.strokeStyle = c3(q + 0.05, hue); c.lineCap = 'round'; c.lineWidth = S * 0.015 * (1 - k / 8); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(e[0], e[1]); c.stroke(); }
      }
    }
    c.strokeStyle = c3(0.5, 0.9); c.lineCap = 'round'; for (let i = 0; i < 20; i++) { const t = i / 20, u = (i + 1) / 20; c.lineWidth = S * 0.013 * (1 - t * 0.75); c.beginPath(); c.moveTo(X(t), Y(t)); c.lineTo(X(u), Y(u)); c.stroke(); }
  },
  grass(c, r, S) { tuft(c, r, S, 62, 0.45, 0.97, 0.3, 0.3, 0.022); },
  sasa(c, r, S) {
    // bamboo grass: thin canes, each with a fan of long leaves at its top and one or two below
    for (let k = 0; k < 12; k++) {
      const q = k / 12, u = ((k * 0.618) % 1) * 2 - 1, x0 = S / 2 + u * S * 0.16, x1 = S / 2 + u * S * 0.33, y1 = S * (0.24 + 0.36 * ((k * 0.382) % 1)), n = 5 + (r.next() * 3 | 0), v = 0.3 + 0.52 * q;
      twig(c, x0, S * 0.995, x1, y1, S * 0.012, S * 0.006, u * 0.08, 0.5);
      for (const [t, m] of [[0.62, 2], [1, n]]) for (let i = 0; i < m; i++) { const f = m > 1 ? i / (m - 1) - 0.5 : 0, a = -Math.PI / 2 + u * 0.45 + f * 2.8 + r.range(-0.16, 0.16), l = S * r.range(0.2, 0.29) * (1 - Math.abs(f) * 0.25); leaf(c, x0 + (x1 - x0) * t, S * 0.995 + (y1 - S * 0.995) * t, l, a, v + r.range(-0.08, 0.1) + (t < 1 ? -0.14 : 0), r.range(0.05, 0.95), 'slim', { w: 1.05 }); }
    }
  },
  weed(c, r, S) { tuft(c, r, S, 30, 0.3, 0.7, 0.3, 0.3, 0.03); for (let k = 0; k < 26; k++) { const a = -Math.PI / 2 + r.range(-1.5, 1.5); leaf(c, S * r.range(0.35, 0.65), S * r.range(0.72, 0.97), S * r.range(0.14, 0.26), a, r.range(0.45, 0.85), r.next(), 'oval', { w: 0.8 }); } },
  plume(c, r, S) { tuft(c, r, S, 56, 0.35, 0.72, 0.22, 0.42, 0.016); for (let k = 0; k < 9; k++) { const u = r.range(-1, 1), x0 = S / 2 + u * S * 0.08, x1 = S / 2 + u * S * 0.34, y1 = S * r.range(0.05, 0.2); c.strokeStyle = c3(0.62, 0.9, 0.5); c.lineWidth = 2; c.beginPath(); c.moveTo(x0, S * 0.98); c.quadraticCurveTo(x0 + u * S * 0.08, S * 0.5, x1, y1); c.stroke(); for (let i = 0; i < 60; i++) { const t = i / 60, y = y1 + t * S * 0.2, x = x1 - u * S * 0.05 * t; c.strokeStyle = c3(0.72 + r.next() * 0.28, r.next(), 1); c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r.range(-1, 1) * S * 0.035 * (0.3 + t), y + S * 0.03); c.stroke(); } } },
  reed(c, r, S) { tuft(c, r, S, 40, 0.6, 0.99, 0.34, 0.12, 0.022); },
  cattail(c, r, S) { tuft(c, r, S, 34, 0.55, 0.92, 0.34, 0.16, 0.02); for (let k = 0; k < 6; k++) { const x = S * r.range(0.24, 0.76), y = S * r.range(0.06, 0.3); c.strokeStyle = c3(0.62, 0.6); c.lineWidth = 3; c.beginPath(); c.moveTo(x, S * 0.98); c.lineTo(x, y); c.stroke(); c.strokeStyle = c3(0.42, 1, 1); c.lineWidth = S * 0.026; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + S * 0.04); c.lineTo(x, y + S * 0.17); c.stroke(); } },
  ivy(c, r, S) { for (let k = 0; k < 6; k++) twig(c, S * r.next(), S, S * r.next(), 0, 2.4, 1.2, r.range(-0.2, 0.2)); for (let k = 0; k < 240; k++) { const q = k / 240; leaf(c, r.next() * S, r.next() * S * 0.95 + S * 0.05, S * r.range(0.06, 0.1), r.next() * T, 0.3 + 0.62 * q, r.next(), 'star', { w: 1.05, plain: true }); } },
  wisteria(c, r, S) {
    for (let k = 0; k < 60; k++) leaf(c, r.next() * S, S * r.range(0.02, 0.26), S * r.range(0.09, 0.13), r.next() * T, r.range(0.4, 0.95), r.next(), 'slim', { w: 1.4 });
    for (let k = 0; k < 10; k++) { const x = S * r.range(0.08, 0.92), l = S * r.range(0.45, 0.76); for (let i = 0; i < 74; i++) { const t = i / 74, w = S * 0.055 * (1 - t * 0.8); flower(c, x + r.range(-w, w), S * 0.16 + t * l, S * 0.019 * (1 - t * 0.4), 3, 0.6 + 0.38 * r.next(), r.next(), { a: r.next() * T, w: 0.5, er: 0.1, eyeB: 1 }); } }
  },
  twig(c, r, S) {
    // bare winter twigs, forking outwards from the middle
    const grow = (x, y, a, l, w, d) => { const b = a + r.range(-0.25, 0.25), x1 = x + Math.cos(b) * l, y1 = y + Math.sin(b) * l; twig(c, x, y, x1, y1, w, w * 0.72, r.range(-0.08, 0.08), 0.42 + 0.06 * d); if (d < 4) for (let i = 0; i < 2 + (r.next() < 0.45 ? 1 : 0); i++) grow(x1, y1, b + r.range(-0.75, 0.75), l * r.range(0.6, 0.86), w * 0.72, d + 1); };
    for (let k = 0; k < 6; k++) grow(S / 2, S / 2, (k / 6) * T + r.range(-0.3, 0.3), S * 0.14, 5.6, 0);
  },
  daisy(c, r, S) { tuft(c, r, S, 26, 0.2, 0.5, 0.3, 0.2, 0.018); for (let k = 0; k < 17; k++) { const x = S * r.range(0.1, 0.9), y = S * r.range(0.1, 0.55); c.strokeStyle = c3(0.55, 0.4); c.lineWidth = 2.2; c.beginPath(); c.moveTo(S / 2 + (x - S / 2) * 0.55, S * 0.98); c.quadraticCurveTo(x, S * 0.7, x, y); c.stroke(); flower(c, x, y, S * r.range(0.045, 0.06), 11, 0.95, 0, { a: r.next(), w: 0.17, eye: 0.95, eyeHue: 0.95, eyeB: 0.5, er: 0.32 }); } },
  tulip(c, r, S) { for (let k = 0; k < 20; k++) { const x = S * r.range(0.14, 0.86); leaf(c, x, S * 0.99, S * r.range(0.3, 0.5), -Math.PI / 2 + r.range(-0.35, 0.35), r.range(0.45, 0.85), r.next(), 'slim', { w: 1.3 }); } for (let k = 0; k < 9; k++) { const x = S * (0.12 + 0.76 * ((k + r.next() * 0.6) / 9)), y = S * r.range(0.1, 0.36), w = S * 0.062, h = S * 0.13; c.strokeStyle = c3(0.62, 0.4); c.lineWidth = 3.4; c.beginPath(); c.moveTo(x, S * 0.98); c.lineTo(x, y + h * 0.8); c.stroke(); for (const [d, l] of [[-0.6, 0.72], [0.6, 0.8], [0, 0.97]]) { c.fillStyle = c3(l, 0.2 + 0.3 * r.next(), 1); c.beginPath(); c.moveTo(x, y + h); c.bezierCurveTo(x + (d - 1.1) * w, y + h * 0.8, x + (d - 0.6) * w, y + h * 0.2, x + d * w * 0.9, y); c.bezierCurveTo(x + (d + 0.6) * w, y + h * 0.2, x + (d + 1.1) * w, y + h * 0.8, x, y + h); c.fill(); } } },
  lavender(c, r, S) { tuft(c, r, S, 60, 0.25, 0.55, 0.3, 0.3, 0.012); for (let k = 0; k < 26; k++) { const u = r.range(-1, 1), x = S / 2 + u * S * 0.42, y = S * r.range(0.08, 0.34); c.strokeStyle = c3(0.5, 0.5); c.lineWidth = 2; c.beginPath(); c.moveTo(S / 2 + u * S * 0.16, S * 0.98); c.quadraticCurveTo(S / 2 + u * S * 0.24, S * 0.6, x, y); c.stroke(); for (let i = 0; i < 26; i++) { const t = i / 26; c.fillStyle = c3(0.55 + 0.42 * r.next(), r.next(), 1); c.beginPath(); c.arc(x + r.range(-1, 1) * S * 0.015 + -u * S * 0.02 * t, y + t * S * 0.19, S * 0.0095, 0, T); c.fill(); } } },
  cosmos(c, r, S) { tuft(c, r, S, 46, 0.3, 0.72, 0.32, 0.25, 0.008); for (let k = 0; k < 14; k++) { const x = S * r.range(0.1, 0.9), y = S * r.range(0.08, 0.5); c.strokeStyle = c3(0.55, 0.4); c.lineWidth = 2; c.beginPath(); c.moveTo(S / 2 + (x - S / 2) * 0.5, S * 0.98); c.quadraticCurveTo(x, S * 0.7, x, y); c.stroke(); flower(c, x, y, S * r.range(0.05, 0.072), 8, r.range(0.8, 1), r.next(), { a: r.next(), w: 0.27, eye: 0.95, eyeHue: 0.95, eyeB: 0.5, er: 0.2 }); } },
  rose(c, r, S) { cluster(c, r, S, { n: 190, len: S * 0.105, shape: 'oval', w: 1.15, spread: 0.44, up: 0.3 }); for (let k = 0; k < 15; k++) { const a = r.next() * T, d = Math.sqrt(r.next()) * S * 0.36, x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d, R = S * r.range(0.042, 0.06); for (let i = 5; i > 0; i--) flower(c, x, y, R * (i / 5), 5, 0.62 + 0.38 * (1 - i / 6), 0.2 + 0.5 * (i % 2), { a: i * 0.7, w: 0.5, er: 0.3, eye: 0.55, eyeB: 1 }); } },
  canna(c, r, S) { for (let k = 0; k < 22; k++) leaf(c, S * r.range(0.3, 0.7), S * r.range(0.6, 0.98), S * r.range(0.3, 0.44), -Math.PI / 2 + r.range(-0.9, 0.9), r.range(0.4, 0.9), r.next(), 'oval', { w: 0.8 }); for (let k = 0; k < 5; k++) { const x = S * r.range(0.25, 0.75), y = S * r.range(0.08, 0.25); c.strokeStyle = c3(0.6, 0.4); c.lineWidth = 4; c.beginPath(); c.moveTo(x, S * 0.9); c.lineTo(x, y + S * 0.05); c.stroke(); for (let i = 0; i < 7; i++) flower(c, x + r.range(-1, 1) * S * 0.04, y + r.next() * S * 0.12, S * 0.05, 4, r.range(0.7, 1), r.next(), { a: r.next() * T, w: 0.4, eyeB: 1, er: 0.12 }); } },
  iris(c, r, S) { tuft(c, r, S, 26, 0.5, 0.86, 0.3, 0.2, 0.034); for (let k = 0; k < 8; k++) { const x = S * r.range(0.16, 0.84), y = S * r.range(0.08, 0.3); c.strokeStyle = c3(0.55, 0.4); c.lineWidth = 3; c.beginPath(); c.moveTo(x, S * 0.98); c.lineTo(x, y); c.stroke(); for (const a of [0.5, 1.57, 2.64]) leaf(c, x, y, S * 0.095, a, 0.86, 0.3, 'round', { b: 1, w: 0.8, plain: true }); for (const a of [-1.1, -2.04]) leaf(c, x, y, S * 0.075, a, 1, 0.7, 'round', { b: 1, w: 0.7, plain: true }); c.fillStyle = c3(1, 1, 0.5); c.fillRect(x - 2, y, 4, S * 0.03); } },
  pad(c, r, S) { for (const [x, y, R, a] of [[0.36, 0.4, 0.27, 0.3], [0.73, 0.68, 0.2, 2.2], [0.75, 0.27, 0.16, 4], [0.3, 0.8, 0.15, 5.2]]) { const X = x * S, Y = y * S, Q = R * S; c.fillStyle = c3(0.72, 0.4); c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, Q, a + 0.22, a + T - 0.22); c.closePath(); c.fill(); c.strokeStyle = c3(0.5, 0.9); c.lineWidth = 3; c.stroke(); c.strokeStyle = c3(0.9, 0.6); c.lineWidth = 1.5; for (let i = 1; i < 12; i++) { const b = a + 0.22 + (i / 12) * (T - 0.44); c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(b) * Q * 0.9, Y + Math.sin(b) * Q * 0.9); c.stroke(); } } },
  lotus(c, r, S) { const X = S / 2, Y = S * 0.62; for (const [n, R, l, o] of [[9, 0.42, 0.68, 0], [8, 0.34, 0.84, 0.3], [6, 0.24, 1, 0.1]]) for (let i = 0; i < n; i++) { const a = -Math.PI * (0.02 + 0.96 * ((i + o) / (n - 1 + o))); leaf(c, X, Y, S * R, a, l, 0.2 + 0.5 * (i % 2), 'oval', { b: 1, w: 0.95, plain: true }); } c.fillStyle = c3(1, 1, 0.5); c.beginPath(); c.ellipse(X, Y - S * 0.05, S * 0.06, S * 0.03, 0, 0, T); c.fill(); },
  // (left half: fallen leaves; right half: petals)
  litter(c, r, S) { for (let k = 0; k < 30; k++) leaf(c, S * r.range(0.05, 0.45), S * r.range(0.05, 0.95), S * r.range(0.036, 0.058), r.next() * T, r.range(0.5, 1), r.next(), r.next() < 0.5 ? 'oval' : 'star', { plain: true }); for (let k = 0; k < 46; k++) leaf(c, S * r.range(0.54, 0.96), S * r.range(0.04, 0.96), S * r.range(0.02, 0.03), r.next() * T, r.range(0.75, 1), r.next(), 'oval', { plain: true, w: 1.5 }); },
  clover(c, r, S) { for (let k = 0; k < 150; k++) { const x = S * r.range(0.06, 0.94), y = S * r.range(0.06, 0.94), a = r.next() * T, l = r.range(0.5, 0.95), h = r.next(); for (let i = 0; i < 3; i++) leaf(c, x, y, S * 0.036, a + (i / 3) * T, l, h, 'round', { plain: true }); } for (let k = 0; k < 26; k++) { c.fillStyle = c3(1, 0, 1); c.beginPath(); c.arc(S * r.range(0.1, 0.9), S * r.range(0.1, 0.9), S * 0.013, 0, T); c.fill(); } },
  moss(c, r, S) { for (let k = 0; k < 2400; k++) { const a = r.next() * T, d = Math.pow(r.next(), 0.5) * S * 0.47 * (0.8 + 0.2 * Math.sin(a * 4 + 2) * Math.sin(a * 7)); c.fillStyle = c3(r.range(0.35, 0.95), r.next()); c.beginPath(); c.arc(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, S * r.range(0.004, 0.011), 0, T); c.fill(); } },
  sprig(c, r, S) { for (let k = 0; k < 13; k++) { const u = r.range(-1, 1), x1 = S / 2 + u * S * 0.42, y1 = S * r.range(0.06, 0.4); twig(c, S / 2 + u * S * 0.06, S * 0.98, x1, y1, 3, 1.2, u * 0.12, 0.35); for (let i = 1; i < 11; i++) { const t = i / 11, x = S / 2 + u * S * 0.06 + (x1 - S / 2 - u * S * 0.06) * t, y = S * 0.98 + (y1 - S * 0.98) * t; for (const s of [-1, 1]) leaf(c, x, y, S * r.range(0.07, 0.11), -Math.PI / 2 + u * 0.5 + s * r.range(0.5, 1.1), 0.4 + 0.045 * k + r.range(-0.06, 0.08), r.next(), 'oval'); } } },
  bamboo(c, r, S) { for (let k = 0; k < 21; k++) { const b = r.next() * T, d = Math.sqrt(r.next()) * S * 0.3, x = S / 2 + Math.cos(b) * d, y = S / 2 + Math.sin(b) * d * 0.9, a = r.range(0.3, 2.8), q = k / 21; for (let i = 0; i < 5; i++) leaf(c, x, y, S * r.range(0.14, 0.2), a + (i / 4 - 0.5) * 1.5 + r.range(-0.15, 0.15), 0.24 + 0.6 * q + r.range(-0.07, 0.1), r.next(), 'slim', { w: 0.85 }); } },
};

const mk = (s, h = s) => { const c = document.createElement('canvas'); c.width = s; c.height = h; return c; };

// colour under the clear pixels: the mean of the cell, so smaller mip levels get no dark rims
function bleed(D, W, H, cw, ch) {
  for (let cy = 0; cy < H; cy += ch) for (let cx = 0; cx < W; cx += cw) {
    let r = 0, g = 0, b = 0, n = 0;
    const x1 = Math.min(W, cx + cw), y1 = Math.min(H, cy + ch);
    for (let y = cy; y < y1; y += 2) for (let x = cx; x < x1; x += 2) { const i = (y * W + x) * 4; if (D[i + 3] > 200) { r += D[i]; g += D[i + 1]; b += D[i + 2]; n++; } }
    if (!n) continue;
    r /= n; g /= n; b /= n;
    for (let y = cy; y < y1; y++) for (let x = cx, i = (y * W + cx) * 4; x < x1; x++, i += 4) { const a = D[i + 3]; if (a < 140) { const k = a / 140; D[i] = r + (D[i] - r) * k; D[i + 1] = g + (D[i + 1] - g) * k; D[i + 2] = b + (D[i + 2] - b) * k; } }
  }
}
function texture(cv, cw, ch, aniso = 4) {
  const W = cv.width, H = cv.height, img = cv.getContext('2d').getImageData(0, 0, W, H);
  bleed(img.data, W, H, cw, ch);
  const t = new THREE.DataTexture(new Uint8Array(img.data.buffer), W, H, THREE.RGBAFormat);
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = aniso; t.needsUpdate = true;
  t.onUpdate = () => { t.image.data = null; t.onUpdate = null; };
  return t;
}

let sheet = null;
export function leafCanvas() {
  if (sheet) return sheet;
  sheet = mk(SHEET);
  const c = sheet.getContext('2d', { willReadFrequently: true });
  NAMES.forEach((n, i) => {
    const s = mk(CELL), q = s.getContext('2d', { willReadFrequently: true });
    PAINT[n](q, new RNG(9001 + i * 77), CELL);
    // (a clear rim, but for the sheets that run on: hedge)
    const m = n === 'hedge' ? 0 : 5;
    c.drawImage(s, m, m, CELL - 2 * m, CELL - 2 * m, (i % GRID) * CELL + m, Math.floor(i / GRID) * CELL + m, CELL - 2 * m, CELL - 2 * m);
  });
  return sheet;
}
export const leafTexture = () => texture(leafCanvas(), CELL, CELL);

// ---- far trees: each crown painted flat from its own leaf cards, and its bare branches beside it
export const FAR = { cols: 8, w: 256, h: 256 };
// shots: [{ cards: [[x, y, size, angle, cell, depth 0..1, light]], sticks: [[x0, y0, x1, y1, w0, w1]], w, h }] in metres, x to the
// right of the trunk, y up from the ground; the crown fills [-w/2, w/2] x [0, h]
export function farTexture(shots) {
  const rows = Math.ceil(shots.length * 2 / FAR.cols), cv = mk(FAR.cols * FAR.w, rows * FAR.h), src = leafCanvas();
  const c = cv.getContext('2d', { willReadFrequently: true });
  shots.forEach((s, i) => {
    const kx = FAR.w / s.w, ky = FAR.h / s.h;
    for (const bare of [0, 1]) {
      const k = i * 2 + bare, ox = (k % FAR.cols) * FAR.w, oy = Math.floor(k / FAR.cols) * FAR.h;
      const t = mk(FAR.w, FAR.h), q = t.getContext('2d', { willReadFrequently: true });
      for (const [x0, y0, x1, y1, w0, w1] of s.sticks) { q.strokeStyle = 'rgb(150,255,255)'; q.lineCap = 'round'; q.lineWidth = Math.max(1.1, (w0 + w1) * kx * 0.6); q.beginPath(); q.moveTo((x0 + s.w / 2) * kx, FAR.h - y0 * ky); q.lineTo((x1 + s.w / 2) * kx, FAR.h - y1 * ky); q.stroke(); }
      if (bare) for (const [x, y, z, a] of s.twigs) { q.globalAlpha = 0.9; q.setTransform(kx, 0, 0, ky, (x + s.w / 2) * kx, FAR.h - y * ky); q.rotate(a); q.drawImage(src, (C.twig % GRID) * CELL, Math.floor(C.twig / GRID) * CELL, CELL, CELL, -z / 2, -z / 2, z, z); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; }
      else for (const [x, y, z, a, cell, d, l] of s.cards) {
        const g = mk(64), u = g.getContext('2d'), at = () => u.drawImage(src, (cell % GRID) * CELL, Math.floor(cell / GRID) * CELL, CELL, CELL, 0, 0, 64, 64);
        // (deep in the crown it is dark: only the light channel goes down)
        at(); u.globalCompositeOperation = 'multiply'; u.fillStyle = `rgb(${Math.max(40, Math.min(255, 255 * l * (0.4 + 0.6 * d))) | 0},255,255)`; u.fillRect(0, 0, 64, 64); u.globalCompositeOperation = 'destination-in'; at();
        q.setTransform(kx, 0, 0, ky, (x + s.w / 2) * kx, FAR.h - y * ky); q.rotate(a); q.drawImage(g, -z / 2, -z / 2, z, z); q.setTransform(1, 0, 0, 1, 0, 0);
      }
      c.drawImage(t, 3, 3, FAR.w - 6, FAR.h - 6, ox + 3, oy + 3, FAR.w - 6, FAR.h - 6);
    }
  });
  return Object.assign(texture(cv, FAR.w, FAR.h, 2), { userData: { rows } });
}
