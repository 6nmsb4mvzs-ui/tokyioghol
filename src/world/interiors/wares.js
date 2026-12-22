// Things that are for sale: shoes, bags, bottles, tins, plush animals, cameras, knives, rolls
// of cloth, and the shelves they stand on. Every piece is a small shape of its own (turned,
// lofted or padded), cheap enough to stand on a shelf by the dozen. All of them draw in the
// current part frame (IB.at); stock() fills a shelf with runs of one product after another,
// the way shops face their goods.
import { L } from '../../gfx/textures.js';
import { F_ALWAYS, F_GLASS } from '../../gfx/builder.js';
import { shade } from './furn.js';

const PI = Math.PI, FAB = L.I_FABRIC;
const BRIGHT = ['#e23b2e', '#f2b21c', '#2f7fd6', '#3aa655', '#f4f2ec', '#e86aa0', '#7a4fc0', '#1fa7a0', '#f07a28', '#26282c'];
const PALE = ['#f4ece6', '#e9d3cf', '#d9c3b0', '#cfd8d2', '#ffffff', '#c9b7d6', '#e8b8b4', '#2a2a2c', '#c79b6a', '#b8cfd8'];
const EARTH = ['#e8e4dc', '#3a5a6a', '#b0603a', '#2a2a2e', '#c8b890', '#7a8a6a', '#8a5a44', '#d8d0bc', '#4a5a7a'];

// ---------------------------------------------------------------- shapes
// a convex outline [[x, y], ...] (counterclockwise from the front) as a plate from z0 to z1
export function plate(mb, P, z0, z1) {
  const n = P.length;
  mb.grow(n, (n - 2) * 3);
  const b = mb.n;
  for (const [x, y] of P) mb.vert(x, y, z1, 0, 0, 1, x, y);
  for (let i = 1; i < n - 1; i++) mb.tri(b, b + i, b + i + 1);
  if (z1 > z0) for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; mb.quad(p[0], p[1], z0, q[0], q[1], z0, q[0], q[1], z1, p[0], p[1], z1); }
}
// outlines: a rounded rectangle, an arch, a disc
export function rr(x0, y0, x1, y1, r, k = 3) {
  const P = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -PI / 2], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, PI / 2], [x0 + r, y0 + r, PI]]) for (let i = 0; i <= k; i++) { const t = a + (i / k) * PI / 2; P.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); }
  return P;
}
export function archShape(w, h, y0 = 0, n = 12) {
  const r = w / 2, P = [[-r, y0], [r, y0]];
  for (let i = 0; i <= n; i++) { const t = (i / n) * PI; P.push([Math.cos(t) * r, y0 + h - r + Math.sin(t) * r]); }
  return P;
}
export const disc2 = (cx, cy, r, n = 14) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * PI * 2) * r, cy + Math.sin((i / n) * PI * 2) * r]);

export function can(ib, x, y, z, r, h, col, top = '#c8c8c4') {
  ib.m(L.PAINT, 0, F_GLASS).hex(col); ib.mb.lathe(x, y, z, [[r * 0.92, 0], [r, h * 0.06], [r, h * 0.92], [r * 0.86, h]], 8, { caps: 0 });
  ib.m(L.METAL).hex(top); ib.mb.disc(x, y + h, z, r * 0.86, 8);
}
export function bottle(ib, x, y, z, r, h, col, o = {}) {
  const mb = ib.mb, sh = o.sh ?? 0.56, nk = o.neck ?? 0.36;
  ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(col); mb.lathe(x, y, z, [[r * 0.9, 0], [r, h * 0.04], [r, h * sh], [r * nk, h * (sh + 0.18)], [r * nk, h * 0.92]], o.seg ?? 8, { caps: 0 });
  ib.m(L.PAINT).hex(o.cap || '#2a2a2c'); mb.lathe(x, y, z, [[r * nk * 1.2, h * 0.88], [r * nk * 1.2, h]], 7);
  if (o.label) { ib.m(L.PAINT).hex(o.label); mb.lathe(x, y, z, [[r * 1.02, h * 0.12], [r * 1.02, h * (sh - 0.08)]], o.seg ?? 8, { caps: 0 }); }
}
export function carton(ib, x, y, z, w, h, d, col, col2) {
  ib.m(L.PAINT).hex(col); ib.mb.softBox(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, 0.003, 31, 1, 1);
  if (col2) { ib.m(L.PAINT).hex(col2); ib.mb.quad(x - w * 0.42, y + h * 0.3, z + d / 2 + 0.001, x + w * 0.42, y + h * 0.3, z + d / 2 + 0.001, x + w * 0.42, y + h * 0.62, z + d / 2 + 0.001, x - w * 0.42, y + h * 0.62, z + d / 2 + 0.001); }
}
export function pouch(ib, x, y, z, w, h, col, col2) {
  ib.m(L.PAINT, 0, F_GLASS).hex(col); ib.mb.lathe(x, y, z, [[w * 0.4, 0], [w * 0.5, h * 0.2], [w * 0.5, h * 0.75], [w * 0.46, h]], 8, { sz: 0.42, caps: 0 });
  if (col2) { ib.m(L.PAINT).hex(col2); plate(ib.mb, disc2(x, y + h * 0.48, w * 0.26, 9), 0, z + w * 0.215); }
}
export function jar(ib, x, y, z, r, h, col, lid) {
  ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(col); ib.mb.lathe(x, y, z, [[r * 0.9, 0], [r, h * 0.08], [r, h * 0.72], [r * 0.8, h * 0.8]], 9, { caps: 0 });
  ib.m(L.PAINT).hex(lid); ib.mb.lathe(x, y, z, [[r * 0.86, h * 0.78], [r * 0.86, h * 0.96], [r * 0.8, h]], 9);
}
export function bowl(ib, x, y, z, r, h, col, inner) {
  ib.m(L.WHITE_GLOSS).hex(col); ib.mb.lathe(x, y, z, [[r * 0.45, 0], [r * 0.5, h * 0.1], [r * 0.92, h * 0.6], [r, h], [r * 0.93, h], [r * 0.6, h * 0.3], [0.001, h * 0.18]], 11, { caps: 0 });
  void inner;
}
export function vase(ib, x, y, z, h, col, k = 0) {
  const r = Math.min(0.12, h * 0.32), P = [[[0.6, 0], [1, 0.3], [0.9, 0.55], [0.4, 0.8], [0.5, 1]], [[0.75, 0], [1, 0.15], [1, 0.5], [0.8, 0.62], [0.85, 1]], [[0.5, 0], [0.62, 0.35], [1, 0.72], [0.6, 0.95], [0.66, 1]], [[0.5, 0], [0.95, 0.12], [0.6, 0.45], [0.35, 0.7], [0.4, 1]]][k & 3];
  ib.m(L.WHITE_GLOSS).hex(col); const e = P[P.length - 1][0]; ib.mb.lathe(x, y, z, [...P, [e * 0.86, 1], [e * 0.7, 0.8]].map(([a, b]) => [a * r, b * h]), 12, { caps: 0 }); ib.m(L.PAINT).hex('#1c1816'); ib.mb.disc(x, y + h * 0.82, z, r * e * 0.72, 8);
}

// One shoe, its toe toward +z (o.side: toward +x, as shoes stand on a wall). o: { s, sole, col2, boot }
export function shoe(ib, x, y, z, col, o = {}) {
  const mb = ib.mb, s = o.s ?? 1, V = o.side ? (px, py, pz, a, b, c) => mb.vert(x + pz * s, y + py * s, z - px * s, c, b, -a, pz, py) : (px, py, pz, a, b, c) => mb.vert(x + px * s, y + py * s, z + pz * s, a, b, c, px, py);
  const loft = (S, m, prof) => {
    mb.grow(S.length * m, (S.length - 1) * (m - 1) * 6);
    const b = mb.n;
    for (let j = 0; j < S.length; j++) { const [pz, w, h] = S[j], sl = j < 2 ? -0.5 : j > S.length - 3 ? 0.5 : 0; for (const [u, v, nx, ny] of prof) { const l = Math.hypot(nx, ny, sl); V(u * w, v * h + (o.lift || 0), pz, nx / l, ny / l, sl / l); } }
    for (let j = 0; j < S.length - 1; j++) for (let i = 0; i < m - 1; i++) { const p = b + j * m + i; mb.tri(p, p + m, p + 1); mb.tri(p + 1, p + m, p + m + 1); }
  };
  const U = [[-1, 0, -1, 0], [-1, 0.55, -0.95, 0.3], [-0.5, 1, -0.3, 0.95], [0.5, 1, 0.3, 0.95], [1, 0.55, 0.95, 0.3], [1, 0, 1, 0]], B = [[-1, 0, -1, 0], [-1, 1, -0.8, 0.6], [1, 1, 0.8, 0.6], [1, 0, 1, 0]];
  const T = o.boot ? 0.24 : 0.092;
  ib.m(L.PAINT).hex(o.sole || '#f4f4f0'); loft([[-0.137, 0.022, 0.02], [-0.125, 0.039, 0.028], [0.03, 0.041, 0.024], [0.1, 0.045, 0.024], [0.145, 0.034, 0.022], [0.158, 0.012, 0.016]], 4, B);
  ib.m(o.layer ?? L.PAINT).hex(col); loft([[-0.13, 0.016, T * 0.85], [-0.118, 0.034, T], [-0.045, 0.034, T], [0.012, 0.036, o.boot ? 0.13 : 0.078], [0.07, 0.041, 0.054], [0.12, 0.037, 0.043], [0.15, 0.014, 0.03]], 6, U);
  if (o.col2) { ib.m(L.PAINT).hex(o.col2); loft([[-0.133, 0.02, 0.066], [-0.118, 0.036, 0.074], [-0.07, 0.036, 0.05], [-0.03, 0.0365, 0.03]], 6, U); }
  // the opening
  ib.m(L.PAINT).hex('#1a1a1c'); const q = (a, b) => (o.side ? [x + b * s, y + (T + 0.002) * s, z - a * s] : [x + a * s, y + (T + 0.002) * s, z + b * s]);
  const c = [q(-0.017, -0.045), q(0.017, -0.045), q(0.017, -0.118), q(-0.017, -0.118)];
  mb.quad(...c[0], ...c[1], ...c[2], ...c[3]);
}

// A bag at (x, y, z) facing +z. kind: 'flap' | 'tote' | 'bucket' | 'duffel' | 'top' | 'pack'
export function bag(ib, x, y, z, col, kind = 'flap', o = {}) {
  const mb = ib.mb, s = o.s ?? 1, ly = o.layer ?? L.I_LEATHER, gold = o.metal || '#c8a050', dk = shade(col, 0.82);
  const metal = () => ib.m(L.METAL, 0, F_GLASS).hex(gold);
  if (kind === 'flap') {
    ib.m(ly).hex(col); mb.pad(x - 0.12 * s, y, z - 0.035 * s, x + 0.12 * s, y + 0.15 * s, z + 0.035 * s, 0.018 * s, { k: 1 });
    ib.m(ly).hex(dk); plate(mb, rr(x - 0.115 * s, y + 0.055 * s, x + 0.115 * s, y + 0.15 * s, 0.03 * s, 2), z + 0.03 * s, z + 0.042 * s);
    metal(); mb.torus(x, y + 0.145 * s, z, 0.085 * s, 0.004 * s, 10, 4, { up: true, a0: 0, a1: PI, k: 1.5 }); mb.softBox(x - 0.014 * s, y + 0.06 * s, z + 0.042 * s, x + 0.014 * s, y + 0.08 * s, z + 0.05 * s, 0.003, 63, 1, 1);
  } else if (kind === 'tote') {
    ib.m(ly).hex(col); const P = [[-0.13, 0], [0.13, 0], [0.165, 0.24], [-0.165, 0.24]].map(([a, b]) => [x + a * s, y + b * s]); plate(mb, P, z - 0.05 * s, z + 0.05 * s);
    ib.m(ly).hex(dk); for (const d of [-0.03, 0.045]) mb.torus(x, y + 0.235 * s, z + d * s, 0.07 * s, 0.006 * s, 9, 4, { up: true, a0: 0, a1: PI, k: 1.7 });
    ib.m(L.PAINT).hex('#1a1612'); mb.quad(x - 0.15 * s, y + 0.2405 * s, z + 0.045 * s, x + 0.15 * s, y + 0.2405 * s, z + 0.045 * s, x + 0.15 * s, y + 0.2405 * s, z - 0.045 * s, x - 0.15 * s, y + 0.2405 * s, z - 0.045 * s);
  } else if (kind === 'bucket') {
    ib.m(ly).hex(col); mb.lathe(x, y, z, [[0.075 * s, 0], [0.085 * s, 0.015 * s], [0.1 * s, 0.17 * s], [0.082 * s, 0.2 * s], [0.095 * s, 0.22 * s], [0.084 * s, 0.215 * s], [0.001, 0.2 * s]], 12, { caps: 0, sz: 0.8 });
    ib.m(ly).hex(dk); mb.torus(x, y + 0.2 * s, z, 0.08 * s, 0.005 * s, 10, 4, { up: true, a0: 0, a1: PI, k: 2 });
  } else if (kind === 'duffel') {
    ib.m(ly).hex(col); mb.pad(x - 0.24 * s, y, z - 0.11 * s, x + 0.24 * s, y + 0.24 * s, z + 0.11 * s, 0.09 * s, { k: 2 });
    ib.m(ly).hex('#6a4426'); for (const sx of [-1, 1]) mb.torus(x + sx * 0.11 * s, y + 0.121 * s, z, 0.124 * s, 0.009 * s, 14, 4, { up: true }); mb.torus(x, y + 0.22 * s, z + 0.05 * s, 0.09 * s, 0.007 * s, 9, 4, { up: true, a0: 0, a1: PI, k: 1.1 });
  } else if (kind === 'pack') {
    ib.m(o.layer ?? FAB).hex(col); mb.pad(x - 0.14 * s, y, z - 0.07 * s, x + 0.14 * s, y + 0.38 * s, z + 0.06 * s, 0.05 * s, { k: 1 }); ib.m(o.layer ?? FAB).hex(dk); mb.pad(x - 0.11 * s, y + 0.03 * s, z + 0.03 * s, x + 0.11 * s, y + 0.2 * s, z + 0.1 * s, 0.03 * s, { k: 1 });
  } else {
    ib.m(ly).hex(col); mb.pad(x - 0.14 * s, y, z - 0.05 * s, x + 0.14 * s, y + 0.19 * s, z + 0.05 * s, 0.022 * s, { k: 1 });
    ib.m(ly).hex(dk); mb.torus(x, y + 0.185 * s, z, 0.055 * s, 0.007 * s, 9, 4, { up: true, a0: 0, a1: PI, k: 1.3 }); metal(); mb.softBox(x - 0.03 * s, y + 0.1 * s, z + 0.049 * s, x + 0.03 * s, y + 0.115 * s, z + 0.056 * s, 0.003, 63, 1, 1);
  }
}
const BAGS = ['flap', 'top', 'tote', 'bucket', 'top', 'flap'];
export const bagKind = (rng) => rng.pick(BAGS);

export function cap(ib, x, y, z, col) {
  ib.m(FAB).hex(col); ib.mb.lathe(x, y, z, [[0.085, 0], [0.088, 0.035], [0.066, 0.08], [0.001, 0.098]], 11, { caps: 0 });
  ib.mb.lathe(x, y + 0.004, z + 0.075, [[0.07, 0], [0.074, 0.004], [0.068, 0.008]], 10, { sz: 0.85 });
}
export function specs(ib, x, y, z, col, k = 0, lens = null) {
  const mb = ib.mb, q = [0.8, 1, 0.68][k % 3];
  ib.m(L.PAINT, 0, F_GLASS).hex(col);
  for (const s of [-1, 1]) { mb.torus(x + s * 0.034, y, z, 0.026, 0.0034, 8, 3, { up: true, k: q }); mb.rod(x + s * 0.062, y + 0.008, z, x + s * 0.06, y + 0.004, z - 0.11, 0.0028, 0.0024, 4, false); }
  mb.rod(x - 0.01, y + 0.006, z, x + 0.01, y + 0.006, z, 0.003, 0.003, 4, false);
  if (lens) { ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(lens); for (const s of [-1, 1]) plate(mb, disc2(0, 0, 0.024, 9).map(([a, b]) => [x + s * 0.034 + a, y + b * q]), 0, z + 0.001); }
}
export function figure(ib, x, y, z, h, rng) {
  const mb = ib.mb, c = rng.pick(BRIGHT), c2 = rng.pick(BRIGHT), hair = rng.pick(['#f2c84a', '#e86aa0', '#3a2a22', '#5ab8e8', '#e8e4f0', '#8a5ad0', '#d84a2a']);
  ib.m(L.PAINT).hex('#26262a'); mb.lathe(x, y, z, [[h * 0.2, 0], [h * 0.2, h * 0.04]], 10);
  ib.m(L.WHITE_GLOSS).hex(c2); mb.lathe(x, y + h * 0.04, z, [[h * 0.075, 0], [h * 0.07, h * 0.3], [h * 0.13, h * 0.36], [h * 0.07, h * 0.5]], 8, { sz: 0.7, caps: 0 });
  ib.m(L.WHITE_GLOSS).hex(c); mb.lathe(x, y + h * 0.5, z, [[h * 0.07, 0], [h * 0.1, h * 0.16], [h * 0.04, h * 0.2]], 8, { sz: 0.7, caps: 0 });
  const t = rng.range(-0.5, 1); for (const s of [-1, 1]) mb.rod(x + s * h * 0.09, y + h * 0.66, z, x + s * h * 0.2, y + h * (0.55 + (s > 0 ? t * 0.3 : 0)), z + h * 0.05, h * 0.028, h * 0.022, 5);
  ib.m(L.WHITE_GLOSS).hex('#f6dcc8'); mb.blob(x, y + h * 0.8, z, h * 0.085, h * 0.095, h * 0.085, 7, 5, 0, 1);
  ib.m(L.WHITE_GLOSS).hex(hair); mb.blob(x, y + h * 0.835, z - h * 0.03, h * 0.11, h * 0.1, h * 0.1, 7, 5, 0.12, 3);
}
// a plush animal, sitting
export function plush(ib, x, y, z, s, rng, col) {
  const mb = ib.mb, c = col || rng.pick(['#f2d48a', '#e8b0b8', '#a8c8e8', '#f4f0e6', '#b08a62', '#b8d8a8', '#8a8a92', '#d8b0e0', '#f0a868']), k = rng.int(0, 3), belly = shade(c, 1.18), q = s > 0.4 ? 12 : s > 0.22 ? 8 : 7, m = s > 0.4 ? 8 : s > 0.22 ? 6 : 5;
  ib.m(L.I_PLUSH).hex(c); mb.blob(x, y + s * 0.3, z, s * 0.3, s * 0.31, s * 0.27, q, m, 0.03, 1); mb.blob(x, y + s * 0.74, z + s * 0.03, s * 0.27, s * 0.24, s * 0.24, q, m, 0.03, 2);
  for (const e of [-1, 1]) {
    if (k === 0) mb.blob(x + e * s * 0.2, y + s * 0.95, z, s * 0.09, s * 0.09, s * 0.05, 6, 4, 0, 1);                       // bear
    else if (k === 1) mb.blob(x + e * s * 0.1, y + s * 1.12, z - s * 0.02, s * 0.06, s * 0.24, s * 0.04, 6, 4, 0, 1);         // rabbit
    else if (k === 2) mb.lathe(x + e * s * 0.16, y + s * 0.88, z, [[s * 0.09, 0], [s * 0.05, s * 0.1], [0.001, s * 0.17]], 6, { sz: 0.5, caps: 0 }); // cat
    else mb.blob(x + e * s * 0.27, y + s * 0.74, z - s * 0.02, s * 0.05, s * 0.17, s * 0.09, 6, 4, 0, 1);                       // dog
    mb.blob(x + e * s * 0.17, y + s * 0.09, z + s * 0.24, s * 0.1, s * 0.09, s * 0.13, 6, 4, 0, 1);
    ib.m(L.WHITE_GLOSS).hex('#1c1a1a'); mb.blob(x + e * s * 0.09, y + s * 0.78, z + s * 0.255, s * 0.026, s * 0.03, s * 0.014, s > 0.22 ? 5 : 4, s > 0.22 ? 3 : 2, 0, 1); ib.m(L.I_PLUSH).hex(c);
  }
  ib.m(L.I_PLUSH).hex(belly); mb.blob(x, y + s * 0.7, z + s * 0.22, s * 0.09, s * 0.07, s * 0.06, 6, 4, 0, 1);
}
export function camera(ib, x, y, z, rng) {
  const mb = ib.mb, c = rng.pick(['#1c1c1e', '#c8c8c4', '#1c1c1e', '#8a7a62']);
  ib.m(L.METAL).hex(c); mb.softBox(x - 0.062, y, z - 0.018, x + 0.062, y + 0.066, z + 0.018, 0.008, 63, 1, 1); mb.softBox(x - 0.022, y + 0.06, z - 0.016, x + 0.022, y + 0.086, z + 0.016, 0.006, 31, 1, 1);
  if (c !== '#1c1c1e') { ib.m(L.I_LEATHER).hex('#26221e'); mb.softBox(x - 0.063, y + 0.012, z - 0.019, x + 0.063, y + 0.044, z + 0.019, 0.003, 15, 1, 1); }
  ib.m(L.METAL).hex('#2a2a2c'); const q = 0.045, r = 0.026; mb.tube([[x, y + 0.034, z + 0.016], [x, y + 0.034, z + 0.016 + q]], r, 10);
  ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#3a4a6a'); plate(mb, disc2(x, y + 0.034, r * 0.8, 10), 0, z + 0.017 + q);
}
export function watch(ib, x, y, z, rng, metal) {
  const mb = ib.mb, m = metal || rng.pick(['#c8c8cc', '#c8a050', '#c8c8cc', '#2a2a2c']);
  ib.m(L.I_PLUSH).hex('#e8e2d6'); mb.lathe(x, y, z, [[0.03, 0], [0.036, 0.02], [0.028, 0.062]], 8, { sz: 0.75 });
  ib.m(rng.chance(0.4) ? L.I_LEATHER : L.METAL, 0, F_GLASS).hex(rng.chance(0.3) ? '#3a2418' : m); mb.torus(x, y + 0.045, z, 0.034, 0.0085, 10, 4, { k: 0.8 });
  ib.m(L.METAL, 0, F_GLASS).hex(m); mb.tube([[x, y + 0.045, z + 0.028], [x, y + 0.045, z + 0.043]], 0.021, 11);
  ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(rng.pick(['#14181e', '#f4f2ea', '#1c3a6a', '#1a4a34'])); plate(mb, disc2(x, y + 0.045, 0.0175, 11), 0, z + 0.044);
}
// a neck form with a necklace; a ring on a cone
export function jewel(ib, x, y, z, rng, metal = '#d8d8dc', cloth = '#f0ece4') {
  const mb = ib.mb;
  if (rng.chance(0.45)) { ib.m(L.I_PLUSH).hex(cloth); mb.lathe(x, y, z, [[0.075, 0], [0.085, 0.03], [0.04, 0.12], [0.032, 0.17]], 10, { sz: 0.6 }); ib.m(L.METAL, 0, F_GLASS).hex(metal); mb.tube([[x - 0.036, y + 0.13, z + 0.01], [x - 0.03, y + 0.085, z + 0.044], [x, y + 0.055, z + 0.052], [x + 0.03, y + 0.085, z + 0.044], [x + 0.036, y + 0.13, z + 0.01]], 0.003, 4); mb.blob(x, y + 0.045, z + 0.054, 0.009, 0.012, 0.006, 6, 4, 0, 1); }
  else for (const dx of [-0.045, 0.005, 0.05]) { ib.m(L.I_PLUSH).hex(cloth); mb.lathe(x + dx, y, z + dx * 0.4, [[0.016, 0], [0.007, 0.045], [0.004, 0.05]], 7); ib.m(L.METAL, 0, F_GLASS).hex(rng.chance(0.7) ? metal : '#c8a050'); mb.torus(x + dx, y + 0.026, z + dx * 0.4, 0.0125, 0.0028, 9, 4); mb.blob(x + dx, y + 0.031, z + dx * 0.4 + 0.013, 0.006, 0.006, 0.005, 5, 4, 0, 1); }
}
// a cross with flared arms, h high, standing in the xy plane
export function cross(ib, x, y, z, h, col = '#c8c8cc') {
  const mb = ib.mb, w = h * 0.36, a = h * 0.055, f = h * 0.13, cy = y + h * 0.62, t = h * 0.045;
  ib.m(L.METAL, 0, F_GLASS).hex(col);
  plate(mb, [[x - f, y], [x + f, y], [x + a, y + f * 1.1], [x + a, cy], [x - a, cy], [x - a, y + f * 1.1]], z, z + t); plate(mb, [[x - a, cy], [x + a, cy], [x + a, y + h - f], [x + f, y + h], [x - f, y + h], [x - a, y + h - f]], z, z + t);
  for (const s of [-1, 1]) { const P = [[x + s * a * 0.4, cy - a], [x + s * (w - f), cy - a], [x + s * w, cy - f], [x + s * w, cy + f], [x + s * (w - f), cy + a], [x + s * a * 0.4, cy + a]]; plate(mb, s > 0 ? P : P.reverse(), z, z + t); }
  mb.blob(x, cy, z + t, a * 1.5, a * 1.5, a * 0.9, 7, 4, 0, 1);
}
export function knife(ib, x, y, z, len, rng, up = false) {
  // lying along x on a rack, or point down on a strip
  const mb = ib.mb, h = len * rng.range(0.16, 0.26), P0 = [[0, 0], [len * 0.7, 0], [len, h * 0.75], [len, h], [0, h]], T = up ? ([a, b]) => [x - h / 2 + b, y - a] : ([a, b]) => [x + a, y + b];
  let P = P0.map(T); if (up) P = P.reverse();
  ib.m(L.METAL, 0, F_GLASS).hex('#d4d8dc'); plate(mb, up ? P.reverse() : P, z, z + 0.004);
  ib.m(L.WOOD).hex(rng.pick(['#a87848', '#4a2e1c', '#26221e', '#c89a68']));
  if (up) mb.rod(x + h * 0.1, y, z + 0.004, x + h * 0.1, y + 0.13, z + 0.004, 0.013, 0.015, 7); else mb.rod(x, y + h * 0.6, z + 0.004, x - 0.13, y + h * 0.6, z + 0.004, 0.013, 0.015, 7);
}
// a record sleeve or a book cover, its foot at (x, y), leaning back by k
export function cover(ib, x, y, z, w, h, rng, lean = 0.03, d = 0.006) {
  const mb = ib.mb, c = rng.pick([...BRIGHT, ...EARTH]), c2 = rng.pick(BRIGHT), k = rng.int(0, 4), z1 = z + d;
  // (a leaning plate: the bottom stands forward)
  const Q = (x0, y0, x1, y1, e) => { const zz = (yy) => z1 - lean * ((yy - y) / h) + e; mb.quad(x0, y0, zz(y0), x1, y0, zz(y0), x1, y1, zz(y1), x0, y1, zz(y1)); };
  ib.m(L.PAINT).hex(c); Q(x - w / 2, y, x + w / 2, y + h, 0); ib.m(L.PAINT).hex('#f0ece2'); mb.quad(x - w / 2, y + h, z1 - lean, x + w / 2, y + h, z1 - lean, x + w / 2, y + h, z - lean, x - w / 2, y + h, z - lean); mb.quad(x + w / 2, y, z1, x + w / 2, y, z, x + w / 2, y + h, z - lean, x + w / 2, y + h, z1 - lean); mb.quad(x - w / 2, y, z, x - w / 2, y, z1, x - w / 2, y + h, z1 - lean, x - w / 2, y + h, z - lean);
  ib.m(L.PAINT).hex(c2);
  if (k === 0) Q(x - w * 0.38, y + h * 0.16, x + w * 0.38, y + h * 0.62, 0.001);
  else if (k === 1) { const n = 12, b = (mb.grow(n, (n - 2) * 3), mb.n); for (const [a, e] of disc2(x, y + h * 0.46, Math.min(w, h) * 0.3, n)) mb.vert(a, e, z1 - lean * ((e - y) / h) + 0.001, 0, 0, 1, 0, 0); for (let i = 1; i < n - 1; i++) mb.tri(b, b + i, b + i + 1); }
  else if (k === 2) { Q(x - w * 0.5, y, x + w * 0.5, y + h * 0.34, 0.001); }
  else if (k === 3) for (let i = 0; i < 3; i++) Q(x - w * 0.5, y + h * (0.12 + i * 0.2), x + w * 0.5, y + h * (0.2 + i * 0.2), 0.001);
  ib.m(L.PAINT).hex(k === 2 ? c2 : '#f4f2ea'); Q(x - w * 0.34, y + h * 0.78, x + w * (rng.chance(0.5) ? 0.34 : 0.1), y + h * 0.86, 0.001);
}
// a run of books on edge from x0 to x1
export function spines(ib, x0, x1, y, zf, h, rng, o = {}) {
  const mb = ib.mb;
  // sets of one series stand together: one body, its volumes marked by thin joints and a title band
  if (o.run) { for (let x = x0; x < x1 - 0.03;) { const n = rng.int(3, o.run + 3), w = Math.min(x1 - x, n * 0.024), hh = h * rng.range(0.84, 1), c = rng.pick(o.pal || [...EARTH, ...BRIGHT]), z = zf - rng.range(0, 0.012); ib.m(L.PAINT).hex(c); mb.box(x, y, zf - 0.16, x + w - 0.003, y + hh, z, { sides: 14 }); ib.m(L.PAINT).hex(shade(c, 0.45)); for (let i = 1; i < n; i += 2) { const q = x + i * 0.024; if (q < x + w - 0.008) mb.quad(q - 0.0012, y, z + 0.0006, q + 0.0012, y, z + 0.0006, q + 0.0012, y + hh, z + 0.0006, q - 0.0012, y + hh, z + 0.0006); } ib.m(L.PAINT).hex('#f4f0e4'); mb.quad(x + 0.002, y + hh * 0.7, z + 0.0005, x + w - 0.005, y + hh * 0.7, z + 0.0005, x + w - 0.005, y + hh * 0.88, z + 0.0005, x + 0.002, y + hh * 0.88, z + 0.0005); x += w; } return; }
  for (let x = x0; x < x1 - 0.015;) { const w = Math.min(x1 - x, rng.range(0.018, 0.044)), hh = h * rng.range(0.78, 1), c = rng.pick(o.pal || [...EARTH, ...BRIGHT]); ib.m(L.PAINT).hex(c); mb.box(x, y, zf - 0.16, x + w - 0.002, y + hh, zf - rng.range(0, 0.02), { sides: 14 }); x += w; }
}
export function deck(ib, x, y, z, rng) {
  // a skateboard deck hanging upright, its graphic to the front
  const mb = ib.mb, c = rng.pick(BRIGHT), c2 = rng.pick(BRIGHT), w = 0.1, h = 0.8, P = rr(x - w, y, x + w, y + h, 0.095, 5);
  ib.m(L.WOOD).hex('#d8b888'); plate(mb, P, z, z + 0.012); ib.m(L.PAINT).hex(c); plate(mb, rr(x - w + 0.003, y + 0.003, x + w - 0.003, y + h - 0.003, 0.092, 5), 0, z + 0.0128);
  ib.m(L.PAINT).hex(c2); const k = rng.int(0, 3);
  if (k === 0) plate(mb, disc2(x, y + h * 0.5, 0.075), 0, z + 0.0136); else if (k === 1) for (let i = 0; i < 4; i++) plate(mb, rr(x - 0.09, y + 0.2 + i * 0.11, x + 0.09, y + 0.25 + i * 0.11, 0.01, 1), 0, z + 0.0136);
  else if (k === 2) plate(mb, [[x - 0.07, y + 0.22], [x + 0.08, y + 0.3], [x + 0.02, y + 0.6], [x - 0.08, y + 0.5]], 0, z + 0.0136); else { plate(mb, rr(x - 0.075, y + 0.18, x + 0.075, y + 0.62, 0.07, 4), 0, z + 0.0136); ib.m(L.PAINT).hex(c); plate(mb, disc2(x, y + 0.44, 0.045), 0, z + 0.0144); }
  ib.m(L.METAL).hex('#8a8a88'); for (const yy of [0.17, 0.23, h - 0.23, h - 0.17]) for (const s of [-1, 1]) plate(mb, disc2(x + s * 0.02, y + yy, 0.005, 6), 0, z + 0.0152);
}

// ---------------------------------------------------------------- products by the shelf
// Each entry makes one product line: { w: the width it takes, h: its height, f(x, y, z) }, z being the
// front edge of the shelf less a little.
const P1 = {
  can: (rng) => { const r = 0.034, h = rng.range(0.1, 0.13), c = rng.pick(BRIGHT); return { w: r * 2 + 0.008, h, f: (ib, x, y, z) => can(ib, x, y, z - r, r, h, c) }; },
  bottle: (rng, pal, o = {}) => { const r = rng.range(0.026, 0.038), h = rng.range(0.17, 0.25), c = rng.pick(pal || ['#3a6a3a', '#e8c040', '#c8e0e8', '#7a3a1c', '#d84a2a', '#f4f4f0']), l = rng.pick(['#f4f2ea', ...BRIGHT]), cp = rng.pick(['#e23b2e', '#f4f4f0', '#2a2a2c', '#c8a050']); return { w: r * 2 + 0.012, h, f: (ib, x, y, z) => bottle(ib, x, y, z - r, r, h, c, { label: l, cap: cp, ...o }) }; },
  box: (rng, pal) => { const w = rng.range(0.07, 0.17), h = rng.range(0.1, 0.24), c = rng.pick(pal || BRIGHT), c2 = rng.pick(['#f4f2ea', '#26282c', ...BRIGHT]); return { w: w + 0.006, h, f: (ib, x, y, z) => carton(ib, x, y, z - 0.05, w, h, 0.1, c, c2) }; },
  pouch: (rng, pal) => { const w = rng.range(0.12, 0.17), h = rng.range(0.16, 0.23), c = rng.pick(pal || BRIGHT), c2 = rng.pick(['#f4f2ea', ...BRIGHT]); return { w: w + 0.008, h, f: (ib, x, y, z) => pouch(ib, x, y, z - 0.05, w, h, c, c2) }; },
  jar: (rng, pal) => { const r = rng.range(0.032, 0.05), h = rng.range(0.08, 0.15), c = rng.pick(pal || ['#c86a2a', '#8a2a2a', '#e8c060', '#5a7a3a', '#e8e0c8', '#4a2a1c']), l = rng.pick(['#c8a050', '#f4f2ea', '#c82820', '#2a2a2c']); return { w: r * 2 + 0.01, h, f: (ib, x, y, z) => jar(ib, x, y, z - r, r, h, c, l) }; },
  tin: (rng) => { const r = rng.range(0.04, 0.055), h = rng.range(0.1, 0.17), c = rng.pick(['#3a5a3a', '#8a2a2a', '#c8a050', '#1c2a4a', '#e8dcc0', '#5a3a2a', '#2a2a2c']); return { w: r * 2 + 0.012, h, f: (ib, x, y, z) => { can(ib, x, y, z - r, r, h, c, c); ib.m(L.PAINT).hex('#f0e8d4'); plate(ib.mb, rr(x - r * 0.55, y + h * 0.28, x + r * 0.55, y + h * 0.68, 0.006, 1), 0, z + 0.002); } }; },
  pump: (rng) => { const r = rng.range(0.03, 0.04), h = rng.range(0.17, 0.24), c = rng.pick(['#f4f4f0', '#e8b0b8', '#a8d0e0', '#c8b0e0', '#b8d8a0', '#e8d8b0', '#2a4a8a']); return { w: r * 2 + 0.012, h, f: (ib, x, y, z) => { bottle(ib, x, y, z - r, r, h * 0.92, c, { sh: 0.62, neck: 0.3, label: '#ffffff', cap: '#f4f4f0' }); ib.m(L.PAINT).hex('#f4f4f0'); ib.mb.softBox(x - 0.01, y + h * 0.9, z - r - 0.012, x + 0.01, y + h * 0.95, z - r + 0.035, 0.004, 63, 1, 1); } }; },
  compact: (rng) => { const r = rng.range(0.026, 0.036), h = 0.045, c = rng.pick(PALE), l = rng.pick(['#c8a050', '#2a2a2c', '#f4f2ea', '#e8b0b8']); return { w: r * 2 + 0.014, h, f: (ib, x, y, z) => jar(ib, x, y, z - r, r, h, c, l) }; },
  lipstick: (rng) => { const c = rng.pick(['#b82a3a', '#d86a6a', '#8a1a2a', '#e88a8a', '#c84a6a', '#a85a4a']), b = rng.pick(['#1c1c1e', '#c8a050', '#f4f2ea']); return { w: 0.03, h: 0.08, f: (ib, x, y, z) => { ib.m(L.PAINT, 0, F_GLASS).hex(b); ib.mb.lathe(x, y, z - 0.012, [[0.011, 0], [0.011, 0.045]], 7); ib.m(L.PAINT).hex(c); ib.mb.lathe(x, y + 0.045, z - 0.012, [[0.007, 0], [0.007, 0.02], [0.002, 0.032]], 6); } }; },
  serum: (rng, pal) => { const r = rng.range(0.018, 0.026), h = rng.range(0.1, 0.16), c = rng.pick(pal || PALE), l = rng.pick(['#c8a050', '#2a2a2c', '#ffffff']); return { w: r * 2 + 0.012, h, f: (ib, x, y, z) => bottle(ib, x, y, z - r, r, h, c, { sh: 0.6, neck: 0.5, cap: l, seg: 8 }) }; },
  bowls: (rng) => { const r = rng.range(0.055, 0.08), h = r * 0.75, c = rng.pick(EARTH), n = rng.int(1, 3); return { w: r * 2 + 0.015, h: h * (1 + n * 0.35), f: (ib, x, y, z) => { for (let i = 0; i < n; i++) bowl(ib, x, y + i * h * 0.35, z - r, r, h, c); } }; },
  cup: (rng) => { const r = rng.range(0.032, 0.045), h = rng.range(0.07, 0.1), c = rng.pick(EARTH); return { w: r * 2 + 0.02, h, f: (ib, x, y, z) => { ib.m(L.WHITE_GLOSS).hex(c); ib.mb.lathe(x, y, z - r, [[r * 0.8, 0], [r, h * 0.2], [r, h], [r * 0.9, h], [r * 0.85, h * 0.3]], 10, { caps: 0 }); } }; },
  vase: (rng) => { const h = rng.range(0.12, 0.26), c = rng.pick(EARTH), k = rng.int(0, 3); return { w: h * 0.66 + 0.02, h, f: (ib, x, y, z) => vase(ib, x, y, z - h * 0.33, h, c, k) }; },
  basket: (rng) => { const c = rng.pick(['#c8a878', '#e8dcc8', '#8a8a86', '#e8a0a8', '#a8c8c0']); return { w: 0.24, h: 0.13, f: (ib, x, y, z) => { ib.m(L.I_SLATS).hex(c); ib.mb.lathe(x, y, z - 0.1, [[0.085, 0], [0.11, 0.12], [0.1, 0.13], [0.08, 0.02]], 12, { caps: 0, sz: 0.85 }); } }; },
  pens: (rng) => { const c = rng.pick(BRIGHT), q = [0, 1, 2, 3, 4].map(() => [rng.range(-0.022, 0.022), rng.range(-0.022, 0.022), rng.pick(BRIGHT)]); return { w: 0.1, h: 0.17, f: (ib, x, y, z) => { ib.m(L.PAINT).hex('#e8e4dc'); ib.mb.lathe(x, y, z - 0.04, [[0.034, 0], [0.036, 0.09], [0.032, 0.09], [0.03, 0.01]], 9, { caps: 0 }); for (const [a, b, d] of q) { ib.m(L.PAINT).hex(d); ib.mb.rod(x + a * 0.7, y + 0.01, z - 0.04 + b * 0.7, x + a * 1.5, y + 0.16, z - 0.04 + b * 1.5, 0.0045, 0.004, 5); } void c; } }; },
  notes: (rng) => { const c = rng.pick([...EARTH, ...BRIGHT]), n = rng.int(3, 7); return { w: 0.16, h: 0.12, f: (ib, x, y, z) => { for (let i = 0; i < n; i++) { ib.m(L.PAINT).hex(i % 3 === 2 ? shade(c, 1.2) : c); ib.mb.softBox(x - 0.073, y + i * 0.013, z - 0.21, x + 0.073, y + i * 0.013 + 0.012, z - 0.005, 0.002, 31, 1, 1); } } }; },
  toybox: (rng) => { const w = rng.range(0.13, 0.2), h = rng.range(0.18, 0.26), c = rng.pick(BRIGHT), c2 = rng.pick(BRIGHT), c3 = rng.pick(BRIGHT); return { w: w + 0.008, h, f: (ib, x, y, z) => { carton(ib, x, y, z - 0.05, w, h, 0.1, c); ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(shade(c2, 0.6)); plate(ib.mb, rr(x - w * 0.36, y + h * 0.12, x + w * 0.36, y + h * 0.7, 0.012, 2), 0, z + 0.001); ib.m(L.PAINT).hex(c3); plate(ib.mb, disc2(x, y + h * 0.5, w * 0.16, 9), 0, z + 0.002); plate(ib.mb, [[x - w * 0.14, y + h * 0.15], [x + w * 0.14, y + h * 0.15], [x + w * 0.2, y + h * 0.38], [x - w * 0.2, y + h * 0.38]], 0, z + 0.002); } }; },
  plushie: (rng) => { const s = rng.range(0.15, 0.2), c = rng.pick(['#f2d48a', '#e8b0b8', '#a8c8e8', '#f4f0e6', '#b08a62', '#b8d8a8', '#8a8a92']); return { w: s * 0.72, h: s * 1.2, f: (ib, x, y, z) => plush(ib, x, y, z - s * 0.35, s, ib.rng, c) }; },
  fig: (rng) => { const h = rng.range(0.16, 0.24); return { w: h * 0.62, h, one: true, f: (ib, x, y, z) => figure(ib, x, y, z - h * 0.24, h, ib.rng) }; },
  game: (rng) => { const c = rng.pick(BRIGHT); return { w: 0.03, h: 0.18, run: rng.int(4, 9), f: (ib, x, y, z) => { ib.m(L.PAINT).hex(ib.rng.chance(0.6) ? c : ib.rng.pick(BRIGHT)); ib.mb.box(x - 0.013, y, z - 0.14, x + 0.013, y + 0.18, z, { sides: 14 }); } }; },
  techbox: (rng) => { const w = rng.range(0.14, 0.3), h = rng.range(0.14, 0.26), c = rng.pick(['#f4f4f2', '#1c1c20', '#26282c', '#e8e8ea', '#2a4a8a', '#c8282a']), c2 = rng.pick(['#3a7ae0', '#5ad08a', '#e8542a', '#a8a8ac', '#f2c84a']); return { w: w + 0.01, h, f: (ib, x, y, z) => { carton(ib, x, y, z - 0.07, w, h, 0.14, c); ib.m(L.PAINT).hex(c2); plate(ib.mb, rr(x - w * 0.3, y + h * 0.24, x + w * 0.3, y + h * 0.72, 0.01, 2), 0, z + 0.001); } }; },
  shoebox: (rng) => { const c = rng.pick(['#e8642a', '#26282c', '#2a4a8a', '#c8282a', '#e8e4dc', '#b08a62']); return { w: 0.33, h: 0.13, f: (ib, x, y, z) => { for (let i = 0; i < 2; i++) { carton(ib, x, y + i * 0.128, z - 0.12, 0.32, 0.125, 0.22, c); ib.m(L.PAINT).hex('#f4f2ec'); plate(ib.mb, rr(x - 0.14, y + i * 0.128 + 0.03, x - 0.04, y + i * 0.128 + 0.09, 0.004, 1), 0, z - 0.009); } } }; },
  sake: (rng) => { const r = 0.046, h = rng.range(0.32, 0.4), c = rng.pick(['#3a5a34', '#5a3a1c', '#2a4a6a', '#c8dcd8', '#24302a']), l = rng.pick(['#f4f0e4', '#e8dcc0', '#c82a20', '#1c1c1e', '#e8c860']); return { w: r * 2 + 0.014, h, f: (ib, x, y, z) => bottle(ib, x, y, z - r, r, h, c, { sh: 0.58, neck: 0.32, label: l, cap: rng.pick(['#c8a050', '#1c1c1e', '#c8c8c8']) }) }; },
  folded: (rng, pal) => { const c = rng.pick(pal || EARTH), n = rng.int(2, 4); return { w: 0.33, h: 0.2, one: true, f: (ib, x, y, z) => { for (let i = 0; i < n; i++) { ib.m(FAB).hex(i % 2 ? shade(c, 1.08) : c); ib.mb.pad(x - 0.148, y + i * 0.042, z - 0.3, x + 0.148, y + i * 0.042 + 0.042, z - 0.01, 0.018, { k: 1 }); } } }; },
  caps: (rng, pal) => { const c = rng.pick(pal || BRIGHT); return { w: 0.21, h: 0.12, one: true, f: (ib, x, y, z) => cap(ib, x, y, z - 0.15, c) }; },
  bagc: (rng, pal) => { const c = rng.pick(pal || ['#1c1a1a', '#8a5a34', '#c8a888', '#8a2a2a']), k = bagKind(rng); return { w: 0.34, h: 0.26, one: true, f: (ib, x, y, z) => bag(ib, x, y, z - 0.11, c, k, { s: 0.9 }) }; },
  shoec: (rng, pal) => { const c = rng.pick(pal || ['#1c1a1a', '#6a4426', '#e8e0d0', '#8a2a2a']); return { w: 0.32, h: 0.12, one: true, f: (ib, x, y, z) => shoe(ib, x, y, z - 0.09, c, { side: true, sole: '#2a1e16' }) }; },
  candy: (rng) => { const c = rng.pick(BRIGHT); return { w: 0.17, h: 0.18, f: (ib, x, y, z) => { ib.m(L.PAINT).hex(c); ib.mb.lathe(x, y, z - 0.08, [[0.068, 0.004], [0.07, 0.11], [0.001, 0.13]], 9, { caps: 0 }); ib.gl.mat(0).hex('#eef6f8').alpha(0.24); ib.gl.lathe(x, y, z - 0.08, [[0.074, 0], [0.076, 0.14], [0.058, 0.155]], 10, { caps: 0 }); ib.m(L.PAINT).hex('#c82820'); ib.mb.lathe(x, y + 0.152, z - 0.08, [[0.062, 0], [0.06, 0.022]], 10); } }; },
  reel: (rng) => { const c = rng.pick(['#1c1c20', '#c8a050', '#c82a2a', '#2a5aa8']); return { w: 0.13, h: 0.13, f: (ib, x, y, z) => { ib.m(L.METAL, 0, F_GLASS).hex(c); ib.mb.tube([[x - 0.035, y + 0.055, z - 0.06], [x + 0.03, y + 0.055, z - 0.06]], (q) => (q > 0.2 && q < 0.8 ? 0.034 : 0.05), 10); ib.mb.rod(x + 0.03, y + 0.055, z - 0.06, x + 0.055, y + 0.09, z - 0.02, 0.005, 0.005, 5); } }; },
  burner: (rng) => { const c = rng.pick(['#b08a3a', '#3a4a3a', '#6a6a66']); return { w: 0.14, h: 0.12, f: (ib, x, y, z) => { ib.m(L.METAL, 0, F_GLASS).hex(c); ib.mb.lathe(x, y, z - 0.07, [[0.03, 0], [0.05, 0.02], [0.06, 0.06], [0.045, 0.085], [0.056, 0.1]], 11, { caps: 0 }); } }; },
};
export const STOCK = {
  food: ['can', 'box', 'pouch', 'bottle', 'jar', 'pouch', 'box'], drinks: ['can', 'bottle', 'bottle'], drug: ['box', 'pump', 'bottle', 'box', 'jar', 'pouch'], cosm: ['serum', 'compact', 'lipstick', 'serum', 'pump', 'box'],
  home: ['bowls', 'basket', 'pump', 'cup', 'jar', 'box', 'notes'], mix: ['pouch', 'toybox', 'box', 'box', 'can', 'bottle', 'techbox', 'pouch', 'candy'], paper: ['pens', 'notes', 'notes', 'box', 'jar', 'pens'],
  tech: ['techbox', 'techbox', 'box'], toy: ['toybox', 'plushie', 'toybox', 'fig'], fig: ['fig', 'toybox', 'fig'], game: ['game', 'game', 'toybox'], tackle: ['reel', 'box', 'jar', 'pouch'], spray: ['spray'],
  tea: ['tin', 'tin', 'cup', 'pouch'], sake: ['sake'], pot: ['bowls', 'cup', 'vase', 'bowls'], incense: ['burner', 'box', 'tin', 'vase'], sweets: ['box', 'candy', 'pouch', 'tin'], dagashi: ['candy', 'pouch', 'box', 'candy'],
  shoebox: ['shoebox'], fold: ['folded'], wear: ['folded', 'folded', 'bagc', 'caps', 'shoec'], street: ['folded', 'caps', 'folded', 'shoebox'], bagshoe: ['bagc', 'shoec'], home2: ['vase', 'bowls', 'basket', 'cup', 'notes', 'folded'],
  audio: ['techbox', 'game'], pet: ['pouch', 'can', 'pouch', 'jar'], kitchen: ['bowls', 'cup', 'jar', 'burner'],
};
P1.spray = (rng) => { const c = rng.pick([...BRIGHT, '#8ad04a', '#5a2a8a', '#c8b8a0', '#e8d0b0', '#4ab8e8']); return { w: 0.07, h: 0.19, f: (ib, x, y, z) => { can(ib, x, y, z - 0.032, 0.031, 0.155, '#c8c8c8', '#a8a8a4'); ib.m(L.PAINT).hex(c); ib.mb.lathe(x, y, z - 0.032, [[0.032, 0.03], [0.032, 0.12]], 8, { caps: 0 }); ib.mb.lathe(x, y + 0.15, z - 0.032, [[0.018, 0], [0.018, 0.03], [0.012, 0.035]], 8); } }; };
// products along a shelf from x0 to x1 at height y, their fronts at zf; gap: the height free above it
export function stock(ib, kind, x0, x1, y, zf, gap, o = {}) {
  const rng = ib.rng, list = STOCK[kind] || STOCK.food;
  let x = x0 + 0.01, guard = 0;
  while (x < x1 - 0.05 && guard++ < 40) {
    const q = P1[rng.pick(list)](rng, o.pal);
    if (q.h > gap - 0.01 || x + q.w > x1) { if (guard > 30) break; continue; }
    let n = q.run || (q.one ? 1 : rng.int(2, q.w < 0.09 ? 5 : 3));
    if (o.sparse) n = Math.max(1, Math.round(n * 0.6));
    for (; n > 0 && x + q.w <= x1; n--) { q.f(ib, x + q.w / 2, y, zf); x += q.w; }
    x += o.sparse ? rng.range(0.05, 0.16) : 0.008;
  }
}

// ---------------------------------------------------------------- shelving
// Shelves of width w, height h, depth d, back at z = 0, with goods on them.
// o: { col, layer, back, backGlow, metal, rows, base, kind | fill(y, gap, row), pal, sparse, rail, trim }
export function shelves(ib, x, z, a, w, h, d, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, hw = w / 2, col = o.col || '#f2f0ec', ly = o.layer ?? L.PAINT, t = 0.022, base = o.base ?? 0.1;
  const n = o.rows ?? Math.max(2, Math.round((h - base) / 0.38)), gap = (h - base - t) / n;
  if (o.metal) { ib.m(L.METAL).hex(o.metal); for (const s of [-1, 1]) for (const zz of [0.02, d - 0.02]) mb.rod(s * (hw - 0.012), 0, zz, s * (hw - 0.012), h, zz, 0.011, 0.011, 6); }
  else { ib.m(ly).hex(col); for (const s of [-1, 1]) mb.softBox(s > 0 ? hw - t : -hw, 0, 0, s > 0 ? hw : -hw + t, h, d, 0.006, 63, 1, 1); if (base > 0.05) mb.box(-hw + t, 0, 0, hw - t, base, d - 0.04, { sides: 4, top: false }); }
  if (o.back !== false) { ib.m(o.backGlow ? L.WHITE : ly, o.backGlow || 0, o.backGlow ? F_ALWAYS : 0).hex(o.back || col); mb.quad(-hw + t, base, 0.008, hw - t, base, 0.008, hw - t, h - t, 0.008, -hw + t, h - t, 0.008); }
  for (let k = 0; k <= n; k++) {
    const y = k === n ? h - t : base + k * gap;
    ib.m(ly).hex(col); mb.softBox(-hw + (o.metal ? 0 : t), y, 0.004, hw - (o.metal ? 0 : t), y + t, d - 0.004, 0.006, 63, 1, 1);
    if (o.rail) { ib.m(L.PAINT).hex(o.rail); mb.quad(-hw + t, y + 0.002, d + 0.001, hw - t, y + 0.002, d + 0.001, hw - t, y + t - 0.002, d + 0.001, -hw + t, y + t - 0.002, d + 0.001); }
    if (k === n) break;
    if (o.lit) { ib.m(L.WHITE, 1.3, F_ALWAYS).hex(o.lit); mb.box(-hw + t, y + gap - 0.012, d - 0.05, hw - t, y + gap - 0.002, d - 0.03, { sides: 0, top: false, bottom: true }); }
    mb.half = o.back !== false; if (o.fill) o.fill(y + t, gap - t, k, -hw + t, hw - t, d); else stock(ib, o.kind || 'food', -hw + t + 0.01, hw - t - 0.01, y + t, d - 0.03, gap - t, { pal: o.pal, sparse: o.sparse }); mb.half = false;
  }
  p.solid(-hw, 0, 0, hw, h, d); p.take(-hw, 0, hw, d);
  if (o.text !== false) p.item(0, Math.min(1.25, h * 0.8), d + 0.35, { label: o.label || 'Look at the shelf', text: o.text || 'Rows of the same thing in slightly different colours, all facing the front.', r: Math.max(1, hw), ...o.item });
  return p;
}
// A lit glass case with goods on glass shelves. o: { base (height of the cupboard under it), col,
// layer, back, goods(x, y, z, k), step, rows, frame, text, label, d, lightCol }
export function showcase(ib, x, z, a, w, h, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, hw = w / 2, d = o.d ?? 0.42, base = o.base ?? 0.5, fr = o.frame || '#c8c8c4', ly = o.layer ?? L.PAINT;
  ib.m(ly).hex(o.col || '#e8e8e4'); mb.softBox(-hw, 0.05, 0, hw, base, d, 0.008, 63, 1, 1); ib.m(L.PAINT).hex('#26262a'); mb.box(-hw + 0.03, 0, 0, hw - 0.03, 0.05, d - 0.04, { sides: 15, top: false });
  if (base > 0.35) { ib.m(L.METAL, 0, F_GLASS).hex(fr); for (const s of [-1, 1]) mb.rod(s * 0.05, base * 0.72, d + 0.012, s * 0.05, base * 0.72 - 0.14, d + 0.012, 0.005, 0.005, 5); ib.m(ly).hex(shade(o.col || '#e8e8e4', 0.7)); mb.box(-0.002, 0.07, d, 0.002, base - 0.02, d + 0.001, { sides: 4, top: false }); }
  ib.m(L.METAL, 0, F_GLASS).hex(fr); for (const s of [-1, 1]) for (const zz of [0.012, d - 0.012]) mb.rod(s * (hw - 0.012), base, zz, s * (hw - 0.012), h, zz, 0.01, 0.01, 6);
  ib.m(ly).hex(o.col || '#e8e8e4'); mb.softBox(-hw - 0.01, h, 0, hw + 0.01, h + 0.05, d + 0.01, 0.01, 63, 1, 1);
  glowQ(ib, o.back || '#f4f4f8', o.backGlow ?? 0.55, -hw + 0.02, base, hw - 0.02, h, 0.008);
  ib.m(L.WHITE, 1.8, F_ALWAYS).hex(o.lightCol || '#fff6e8'); mb.box(-hw + 0.04, h - 0.012, d * 0.4, hw - 0.04, h - 0.002, d * 0.4 + 0.03, { sides: 0, top: false, bottom: true });
  const n = o.rows ?? Math.max(2, Math.round((h - base) / 0.36)), step = o.step ?? 0.18, m = Math.max(1, Math.floor((w - 0.1) / step));
  for (let k = 0; k < n; k++) {
    const y = base + 0.004 + k * (h - base) / n;
    if (k) { ib.gl.mat(0).hex('#dfeef2').alpha(0.26); ib.gl.softBox(-hw + 0.02, y - 0.008, 0.02, hw - 0.02, y, d - 0.03, 0.002, 63, 1, 1); }
    for (let i = 0; i < m; i++) { const gx = -hw + 0.05 + (w - 0.1) * (i + 0.5) / m; o.goods(gx, y, d * 0.5, k, i, (h - base) / n); }
  }
  ib.gl.mat(0).hex('#e8f0f4').alpha(0.12); ib.gl.quad(-hw + 0.02, base, d - 0.004, hw - 0.02, base, d - 0.004, hw - 0.02, h, d - 0.004, -hw + 0.02, h, d - 0.004);
  p.solid(-hw, 0, 0, hw, h + 0.05, d); p.take(-hw, 0, hw, d);
  p.item(0, 1.2, d + 0.35, { label: o.label || 'Look in the case', text: o.text || 'Behind glass, each with a small card.', r: Math.max(1, hw), ...o.item });
  if (o.light) p.light(0, h - 0.3, d + 0.25, o.lightCol || '#fff0dc', 0.35, 2, { grp: 'lamp' });
  p.end();
}
export function glowQ(ib, col, e, x0, y0, x1, y1, z) { ib.m(L.WHITE, e, F_ALWAYS).hex(col); ib.mb.quad(x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z); }
export { BRIGHT, PALE, EARTH, P1 };
