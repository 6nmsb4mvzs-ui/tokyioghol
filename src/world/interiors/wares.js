// Things that are for sale: shoes, bags, bottles, tins, plush animals, cameras, knives, rolls
// of cloth, and the shelves they stand on. Every piece is a small shape of its own (turned,
// lofted or padded), cheap enough to stand on a shelf by the dozen. All of them draw in the
// current part frame (IB.at); stock() fills a shelf with runs of one product after another,
// the way shops face their goods.
import { L } from '../../gfx/textures.js';
import { F_ALWAYS, F_GLASS } from '../../gfx/builder.js';
import { shade } from './furn.js';
import { can, bottle, carton, pouch, jar, like, tub, onigiri, sandwich, bento, milk, cover, spines, tags, backing, tone } from './packs.js';
import { PRINT, cell, tagCell } from '../../gfx/prints.js';
export { backing };

export { can, bottle, carton, pouch, jar, cover, spines };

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
export function deck(ib, x, y, z, rng) {
  // a skateboard deck hanging upright, its graphic to the front
  const mb = ib.mb, c = rng.pick(BRIGHT), c2 = rng.pick(BRIGHT), w = 0.1, h = 0.8, P = rr(x - w, y, x + w, y + h, 0.095, 5);
  ib.m(L.WOOD).hex('#d8b888'); plate(mb, P, z, z + 0.012); ib.m(L.PAINT).hex(c); plate(mb, rr(x - w + 0.003, y + 0.003, x + w - 0.003, y + h - 0.003, 0.092, 5), 0, z + 0.0128);
  ib.m(L.PAINT).hex(c2); const k = rng.int(0, 3);
  if (k === 0) plate(mb, disc2(x, y + h * 0.5, 0.075), 0, z + 0.0136); else if (k === 1) for (let i = 0; i < 4; i++) plate(mb, rr(x - 0.09, y + 0.2 + i * 0.11, x + 0.09, y + 0.25 + i * 0.11, 0.01, 1), 0, z + 0.0136);
  else if (k === 2) plate(mb, [[x - 0.07, y + 0.22], [x + 0.08, y + 0.3], [x + 0.02, y + 0.6], [x - 0.08, y + 0.5]], 0, z + 0.0136); else { plate(mb, rr(x - 0.075, y + 0.18, x + 0.075, y + 0.62, 0.07, 4), 0, z + 0.0136); ib.m(L.PAINT).hex(c); plate(mb, disc2(x, y + 0.44, 0.045), 0, z + 0.0144); }
  ib.m(L.METAL).hex('#8a8a88'); for (const yy of [0.17, 0.23, h - 0.23, h - 0.17]) for (const s of [-1, 1]) plate(mb, disc2(x + s * 0.02, y + yy, 0.005, 6), 0, z + 0.0152);
}

// a bag or a box lying flat with its print up, w wide and d deep, turned by a
export function flatPack(ib, x, y, z, w, d, k, a = 0, sheet = 'bag') {
  const mb = ib.mb, c = Math.cos(a), s = Math.sin(a), X = (p, q) => x + p * c + q * s, Z = (p, q) => z - p * s + q * c, hw = w / 2, hd = d / 2, t = 0.018, [u0, v0, u1, v1] = cell(sheet, k), ly = L[PRINT[sheet].name];
  (ib.lit ? ib.m(ly, ib.lit, F_ALWAYS) : ib.m(ly)).hex('#ffffff'); mb.quad(X(-hw, hd), y + t * 0.6, Z(-hw, hd), X(hw, hd), y + t * 0.6, Z(hw, hd), X(hw, 0), y + t, Z(hw, 0), X(-hw, 0), y + t, Z(-hw, 0), u0, v0, u1, (v0 + v1) / 2); mb.quad(X(-hw, 0), y + t, Z(-hw, 0), X(hw, 0), y + t, Z(hw, 0), X(hw, -hd), y + t * 0.6, Z(hw, -hd), X(-hw, -hd), y + t * 0.6, Z(-hw, -hd), u0, (v0 + v1) / 2, u1, v1);
  (ib.lit ? ib.m(L.PAINT, ib.lit, F_ALWAYS) : ib.m(L.PAINT)).hex(shade(tone(sheet, k), 0.7)); mb.quad(X(-hw, hd), y - 0.004, Z(-hw, hd), X(hw, hd), y - 0.004, Z(hw, hd), X(hw, hd), y + t * 0.6, Z(hw, hd), X(-hw, hd), y + t * 0.6, Z(-hw, hd)); for (const e of [-1, 1]) { const A = [X(e * hw, e * hd), y - 0.004, Z(e * hw, e * hd)], B = [X(e * hw, -e * hd), y - 0.004, Z(e * hw, -e * hd)]; mb.quad(...A, ...B, B[0], y + t * 0.6, B[2], A[0], y + t * 0.6, A[2]); }
}
// ---------------------------------------------------------------- products by the shelf
// Each entry makes one product line: { w: the width it takes, h: its height, f(x, y, z) }, z being the
// front edge of the shelf less a little.
// one of the designs ds of a sheet, else the nearest to a colour of the shop's palette, else any
const des = (sheet, rng, ds, pal) => (ds ? rng.pick(ds) : pal ? like(sheet, rng.pick(pal), rng.int(0, 2)) : rng.int(0, PRINT[sheet].n - 1));
// what is in the drinks bottles, by their label
const LIQUID = ['#a8b848', '#c08030', '#8a4a1c', '#d8b850', '#e4f2f8', '#dfe8f0', '#2a1410', '#f0e070', '#f4d8c0', '#e8d890', '#d8b48c', '#2a1a12', '#f0901c', '#d86a24', '#f4f4f0', '#f0c0cc'];
// goods do not stand quite in line: how far back this one is
const hz = (x, y) => { const s = Math.sin(x * 91.7 + y * 47.3) * 9631.7; return (s - Math.floor(s)) * 0.012; };
const P1 = {
  can: (rng, pal, o, ds) => { const long = rng.chance(0.4), r = long ? 0.033 : 0.0265, h = long ? 0.122 : 0.104, k = des('can', rng, ds, pal), top = rng.chance(0.8) ? '#d4d4d0' : '#c8a860'; return { w: r * 2 + 0.006, h, c: tone('can', k), f: (ib, x, y, z) => can(ib, x, y, z - r, r, h, '#ffffff', top, { k }) }; },
  tinned: (rng, pal, o, ds) => { const r = 0.037, h = rng.pick([0.055, 0.082, 0.11]), k = des('wide', rng, ds || [4, 7, 14], pal), c = tone('wide', k); return { w: r * 2 + 0.006, h: h * (h < 0.07 ? 2 : 1), c, f: (ib, x, y, z) => { for (let i = 0; i < (h < 0.07 ? 2 : 1); i++) { ib.m(L.METAL).hex('#c8c8c4'); ib.mb.lathe(x, y + i * h, z - r, [[r, 0], [r, h * 0.05], [r * 0.96, h * 0.07], [r * 0.96, h * 0.93], [r, h * 0.95], [r, h], [r * 0.93, h], [r * 0.93, h * 0.94]], 9, { caps: 0 }); ib.mb.disc(x, y + (i + 0.94) * h, z - r, r * 0.93, 9); ib.m(L[PRINT.wide.name]).hex('#ffffff'); ib.mb.wrap(x, y + i * h, z - r, [[r * 0.975, h * 0.09], [r * 0.975, h * 0.91]], 7, cell('wide', k)); } } }; },
  bottle: (rng, pal, o = {}, ds) => { const big = rng.chance(0.2), r = big ? 0.044 : 0.031, h = big ? 0.29 : rng.pick([0.205, 0.215, 0.225]), k = des('bot', rng, ds, o && o.pal ? pal : null), c = LIQUID[k], cp = rng.pick(['#f4f4f0', '#f4f4f0', '#e23b2e', '#3a8a4a', '#2a62b0']); return { w: r * 2 + 0.006, h, c, f: (ib, x, y, z) => bottle(ib, x, y, z - r, r, h, c, { sheet: 'bot', k, cap: cp, sh: 0.62, neck: 0.42 }) }; },
  sauce: (rng, pal, o, ds) => { const r = 0.03, h = rng.range(0.19, 0.24), k = des('liq', rng, ds || [14, 15, 6, 14], null), c = k === 15 ? '#e8c848' : '#2a1610'; return { w: r * 2 + 0.008, h, c, f: (ib, x, y, z) => bottle(ib, x, y, z - r, r, h, c, { sheet: 'liq', k, cap: k === 15 ? '#e8b020' : '#c8281c', sh: 0.58, neck: 0.34 }) }; },
  box: (rng, pal, o, ds) => { const h = rng.range(0.15, 0.23), w = h * rng.range(0.68, 0.76), k = des('box', rng, ds, pal), d = rng.range(0.045, 0.07); return { w: w + 0.004, h, c: tone('box', k), f: (ib, x, y, z) => carton(ib, x, y, z - d / 2 - hz(x, y), w, h, d, '#ffffff', null, { sheet: 'box', k }) }; },
  flat: (rng, pal, o, ds) => { const w = rng.range(0.13, 0.2), h = w * rng.range(0.52, 0.6), k = des('wide', rng, ds, pal), n = h < 0.09 ? 2 : 1; return { w: w + 0.005, h: h * n, c: tone('wide', k), f: (ib, x, y, z) => { for (let i = 0; i < n; i++) carton(ib, x, y + i * h, z - 0.05 - hz(x, y + i), w, h, 0.1, '#ffffff', null, { sheet: 'wide', k }); } }; },
  onigiri: (rng) => { const k = rng.int(0, 3); return { w: 0.092, h: 0.09, c: '#e8e6de', n: rng.int(2, 4), f: (ib, x, y, z) => onigiri(ib, x, y, z - 0.024 - hz(x, y), 0.086, k) }; },
  sandwich: (rng) => { const k = rng.int(4, 5); return { w: 0.112, h: 0.09, c: '#e8d4b0', n: rng.int(2, 4), f: (ib, x, y, z) => sandwich(ib, x, y, z - hz(x, y), 0.105, 0.088, k) }; },
  bento: (rng) => { const k = rng.int(6, 8); return { w: 0.205, h: 0.12, c: '#2a2422', n: rng.int(1, 3), f: (ib, x, y, z) => bento(ib, x, y + 0.002, z, 0.195, 0.17, k) }; },
  salad: () => ({ w: 0.15, h: 0.1, c: '#4a8a3a', n: 2, f: (ib, x, y, z) => bento(ib, x, y + 0.002, z, 0.14, 0.14, 15, 0.4) }),
  noodle: (rng, pal, o, ds) => { const k = rng.pick(ds || [9, 10, 11]), h = rng.pick([0.105, 0.115]); return { w: 0.1, h, c: tone('fresh', k), f: (ib, x, y, z) => tub(ib, x, y, z - 0.05, 0.047, h, k, k === 10 ? '#e8f0f8' : '#f4ead0') }; },
  milk: () => ({ w: 0.076, h: 0.2, c: '#f4f4f4', n: 4, f: (ib, x, y, z) => milk(ib, x, y, z - 0.036, 0.07, 0.2) }),
  dessert: (rng) => { const k = rng.pick([13, 14, 14]); return { w: 0.08, h: 0.07, c: tone('fresh', k), n: 4, f: (ib, x, y, z) => tub(ib, x, y, z - 0.038, 0.037, 0.068, k, k === 13 ? '#f0d080' : '#e8ecf4') }; },
  book: (rng) => { const mag = rng.chance(0.4), h = mag ? 0.26 : rng.pick([0.15, 0.19]), sheet = mag ? 'mag' : 'book', w = h * PRINT[sheet].ar, k = rng.int(0, 15); return { w: w + 0.012, h, c: tone(sheet, k), n: 1, f: (ib, x, y, z) => cover(ib, x, y, z - 0.03, w, h, ib.rng, 0.04, 0.014, { sheet, k }) }; },
  pouch: (rng, pal, o, ds) => { const h = rng.range(0.17, 0.245), w = h * rng.range(0.72, 0.8), k = des('bag', rng, ds, pal); return { w: w * 0.98, h, c: tone('bag', k), f: (ib, x, y, z) => pouch(ib, x, y, z - w * 0.2 - 0.004 - hz(x, y), w, h, '#ffffff', null, { k }) }; },
  jar: (rng, pal, o, ds) => { const r = rng.range(0.032, 0.045), h = rng.range(0.09, 0.14), c = rng.pick(pal || ['#c86a2a', '#8a2a2a', '#e8c060', '#5a7a3a', '#e8e0c8', '#4a2a1c']), l = rng.pick(['#c8a050', '#f4f2ea', '#c82820', '#2a2a2c']), sheet = ds ? 'care' : 'wide', k = des(sheet, rng, ds || [4, 5, 11, 12, 10], null); return { w: r * 2 + 0.008, h, c, f: (ib, x, y, z) => jar(ib, x, y, z - r, r, h, c, l, { sheet, k }) }; },
  tin: (rng, pal, o, ds) => { const r = rng.range(0.038, 0.05), h = rng.range(0.11, 0.16), c = rng.pick(['#3a5a3a', '#8a2a2a', '#c8a050', '#1c2a4a', '#e8dcc0', '#5a3a2a', '#2a2a2c']), k = rng.pick(ds || [10, 11, 14]); return { w: r * 2 + 0.01, h, c, f: (ib, x, y, z) => { ib.m(L.METAL, 0, F_GLASS).hex(c); ib.mb.lathe(x, y, z - r, [[r, 0], [r, h * 0.78], [r * 1.02, h * 0.78], [r * 1.02, h * 0.985], [r * 0.97, h]], 10); ib.m(L[PRINT.box.name]).hex('#ffffff'); ib.mb.wrap(x, y, z - r, [[r * 1.008, h * 0.1], [r * 1.008, h * 0.7]], 4, cell('box', k), { arc: Math.min(2.2, h * 0.6 / r * 0.72) }); } }; },
  pump: (rng, pal, o, ds) => { const r = rng.range(0.031, 0.037), h = rng.range(0.18, 0.23), k = rng.pick(ds || [3, 4, 5, 9, 12, 13, 10]), c = tone('care', k); return { w: r * 2 + 0.01, h, c, f: (ib, x, y, z) => { bottle(ib, x, y, z - r, r, h * 0.9, shade(c, 0.96), { sh: 0.66, neck: 0.32, k, sheet: 'care', cap: '#f4f4f0' }); ib.m(L.PAINT).hex('#f4f4f0'); ib.mb.softBox(x - 0.01, y + h * 0.9, z - r - 0.012, x + 0.01, y + h * 0.95, z - r + 0.035, 0.004, 63, 1, 1); } }; },
  compact: (rng) => { const r = rng.range(0.026, 0.034), h = 0.045, k = rng.pick([0, 1, 14, 7, 6]), c = tone('care', k), l = rng.pick(['#c8a050', '#2a2a2c', '#f4f2ea', '#e8b0b8']); return { w: r * 2 + 0.012, h, c, f: (ib, x, y, z) => jar(ib, x, y, z - r, r, h, c, l, { k }) }; },
  lipstick: (rng) => { const c = rng.pick(['#b82a3a', '#d86a6a', '#8a1a2a', '#e88a8a', '#c84a6a', '#a85a4a']), b = rng.pick(['#1c1c1e', '#c8a050', '#f4f2ea']); return { w: 0.03, h: 0.08, f: (ib, x, y, z) => { ib.m(L.PAINT, 0, F_GLASS).hex(b); ib.mb.lathe(x, y, z - 0.012, [[0.011, 0], [0.011, 0.045]], 7); ib.m(L.PAINT).hex(c); ib.mb.lathe(x, y + 0.045, z - 0.012, [[0.007, 0], [0.007, 0.02], [0.002, 0.032]], 6); } }; },
  serum: (rng, pal) => { const r = rng.range(0.018, 0.026), h = rng.range(0.1, 0.16), k = rng.pick([0, 1, 2, 3, 6, 14]), c = pal ? rng.pick(pal) : tone('care', k), l = rng.pick(['#c8a050', '#2a2a2c', '#ffffff']); return { w: r * 2 + 0.012, h, c, f: (ib, x, y, z) => bottle(ib, x, y, z - r, r, h, c, { sh: 0.6, neck: 0.5, cap: l, seg: 8, sheet: 'care', k }) }; },
  care: (rng, pal, o, ds) => { const h = rng.range(0.09, 0.15), w = h * 0.62, k = rng.pick(ds || [0, 1, 2, 3, 6, 8, 11, 14]); return { w: w + 0.006, h, c: tone('care', k), f: (ib, x, y, z) => carton(ib, x, y, z - w * 0.4, w, h, w * 0.7, '#ffffff', null, { sheet: 'care', k }) }; },
  bowls: (rng) => { const r = rng.range(0.055, 0.08), h = r * 0.75, c = rng.pick(EARTH), n = rng.int(1, 3); return { w: r * 2 + 0.015, h: h * (1 + n * 0.35), f: (ib, x, y, z) => { for (let i = 0; i < n; i++) bowl(ib, x, y + i * h * 0.35, z - r, r, h, c); } }; },
  cup: (rng) => { const r = rng.range(0.032, 0.045), h = rng.range(0.07, 0.1), c = rng.pick(EARTH); return { w: r * 2 + 0.02, h, f: (ib, x, y, z) => { ib.m(L.WHITE_GLOSS).hex(c); ib.mb.lathe(x, y, z - r, [[r * 0.8, 0], [r, h * 0.2], [r, h], [r * 0.9, h], [r * 0.85, h * 0.3]], 10, { caps: 0 }); } }; },
  vase: (rng) => { const h = rng.range(0.12, 0.26), c = rng.pick(EARTH), k = rng.int(0, 3); return { w: h * 0.66 + 0.02, h, f: (ib, x, y, z) => vase(ib, x, y, z - h * 0.33, h, c, k) }; },
  basket: (rng) => { const c = rng.pick(['#c8a878', '#e8dcc8', '#8a8a86', '#e8a0a8', '#a8c8c0']); return { w: 0.24, h: 0.13, f: (ib, x, y, z) => { ib.m(L.I_SLATS).hex(c); ib.mb.lathe(x, y, z - 0.1, [[0.085, 0], [0.11, 0.12], [0.1, 0.13], [0.08, 0.02]], 12, { caps: 0, sz: 0.85 }); } }; },
  pens: (rng) => { const c = rng.pick(BRIGHT), q = [0, 1, 2, 3, 4].map(() => [rng.range(-0.022, 0.022), rng.range(-0.022, 0.022), rng.pick(BRIGHT)]); return { w: 0.1, h: 0.17, f: (ib, x, y, z) => { ib.m(L.PAINT).hex('#e8e4dc'); ib.mb.lathe(x, y, z - 0.04, [[0.034, 0], [0.036, 0.09], [0.032, 0.09], [0.03, 0.01]], 9, { caps: 0 }); for (const [a, b, d] of q) { ib.m(L.PAINT).hex(d); ib.mb.rod(x + a * 0.7, y + 0.01, z - 0.04 + b * 0.7, x + a * 1.5, y + 0.16, z - 0.04 + b * 1.5, 0.0045, 0.004, 5); } void c; } }; },
  notes: (rng) => { const c = rng.pick([...EARTH, ...BRIGHT]), n = rng.int(3, 7); return { w: 0.16, h: 0.12, f: (ib, x, y, z) => { for (let i = 0; i < n; i++) { ib.m(L.PAINT).hex(i % 3 === 2 ? shade(c, 1.2) : c); ib.mb.softBox(x - 0.073, y + i * 0.013, z - 0.21, x + 0.073, y + i * 0.013 + 0.012, z - 0.005, 0.002, 31, 1, 1); } } }; },
  toybox: (rng, pal, o, ds) => { const h = rng.range(0.17, 0.27), w = h * rng.range(0.86, 1.05), k = des('tech', rng, ds || [8, 9, 10, 11, 12, 13, 14], pal), d = rng.range(0.07, 0.12); return { w: w + 0.006, h, c: tone('tech', k), n: rng.int(1, 3), f: (ib, x, y, z) => carton(ib, x, y, z - d / 2 - hz(x, y), w, h, d, '#ffffff', null, { sheet: 'tech', k }) }; },
  plushie: (rng) => { const s = rng.range(0.15, 0.2), c = rng.pick(['#f2d48a', '#e8b0b8', '#a8c8e8', '#f4f0e6', '#b08a62', '#b8d8a8', '#8a8a92']); return { w: s * 0.72, h: s * 1.2, f: (ib, x, y, z) => plush(ib, x, y, z - s * 0.35, s, ib.rng, c) }; },
  fig: (rng) => { const h = rng.range(0.16, 0.24); return { w: h * 0.62, h, one: true, f: (ib, x, y, z) => figure(ib, x, y, z - h * 0.24, h, ib.rng) }; },
  game: (rng) => { const k = rng.int(0, 15), h = 0.142; return { w: 0.128, h, c: tone('disc', k), n: 1, f: (ib, x, y, z) => cover(ib, x, y, z - 0.03, 0.124, h, ib.rng, 0.02, 0.012, { sheet: 'disc', k }) }; },
  cases: (rng) => { const n = rng.int(6, 14), row = 3; return { w: n * 0.0148 + 0.004, h: 0.15, c: '#2a2a2e', n: 1, f: (ib, x, y, z) => { const mb = ib.mb; for (let i = 0; i < n; i++) { const a = x - n * 0.0074 + i * 0.0148, k = row * 16 + ib.rng.int(0, 15); ib.m(L[PRINT.spine.name], 0, F_GLASS).hex('#ffffff'); mb.quad(a, y, z - 0.006, a + 0.0138, y, z - 0.006, a + 0.0138, y + 0.145, z - 0.006, a, y + 0.145, z - 0.006, ...cell('spine', k)); ib.m(L.PAINT).hex('#3a3c42'); mb.quad(a, y + 0.145, z - 0.006, a + 0.0138, y + 0.145, z - 0.006, a + 0.0138, y + 0.145, z - 0.13, a, y + 0.145, z - 0.13); } } }; },
  techbox: (rng, pal, o, ds) => { const h = rng.range(0.13, 0.24), w = h * rng.range(0.94, 1.12), k = des('tech', rng, ds || [0, 0, 1, 1, 2, 3, 3, 4, 5, 5, 6, 6, 7, 15], pal), d = rng.range(0.06, 0.14); return { w: w + 0.008, h, c: tone('tech', k), n: rng.int(1, 3), f: (ib, x, y, z) => carton(ib, x, y, z - d / 2 - hz(x, y), w, h, d, '#ffffff', null, { sheet: 'tech', k }) }; },
  shoebox: (rng) => { const c = rng.pick(['#e8642a', '#26282c', '#2a4a8a', '#c8282a', '#e8e4dc', '#b08a62']); return { w: 0.33, h: 0.13, f: (ib, x, y, z) => { for (let i = 0; i < 2; i++) { carton(ib, x, y + i * 0.128, z - 0.12, 0.32, 0.125, 0.22, c); ib.m(L.PAINT).hex('#f4f2ec'); plate(ib.mb, rr(x - 0.14, y + i * 0.128 + 0.03, x - 0.04, y + i * 0.128 + 0.09, 0.004, 1), 0, z - 0.009); } } }; },
  sake: (rng, pal, o, ds) => { const k = rng.pick(ds || [0, 1, 2, 3, 4, 5, 6, 7]), wine = k >= 8 && k < 12, r = wine ? 0.038 : k > 11 ? 0.041 : 0.045, h = wine ? 0.31 : rng.range(0.3, 0.37), c = ['#3a5a34', '#4a2e18', '#e0ecec', '#a8cce0', '#5a3a1c', '#2c4a30', '#e8e8e0', '#5a2040', '#24301c', '#5a6a2c', '#1c2418', '#e0a0a0', '#b8701c', '#d8ecf0'][k], cp = rng.pick(['#c8a050', '#1c1c1e', '#c8281c']); return { w: r * 2 + 0.01, h, c, f: (ib, x, y, z) => bottle(ib, x, y, z - r, r, h, c, { sh: wine ? 0.62 : 0.56, neck: 0.32, sheet: 'liq', k, cap: cp }) }; },
  wine: (rng, pal, o) => P1.sake(rng, pal, o, [8, 9, 10, 11]),
  spirit: (rng, pal, o) => P1.sake(rng, pal, o, [12, 13]),
  folded: (rng, pal) => { const c = rng.pick(pal || EARTH), n = rng.int(2, 4); return { w: 0.33, h: 0.2, one: true, f: (ib, x, y, z) => { for (let i = 0; i < n; i++) { ib.m(FAB).hex(i % 2 ? shade(c, 1.08) : c); ib.mb.pad(x - 0.148, y + i * 0.042, z - 0.3, x + 0.148, y + i * 0.042 + 0.042, z - 0.01, 0.018, { k: 1 }); } } }; },
  caps: (rng, pal) => { const c = rng.pick(pal || BRIGHT); return { w: 0.21, h: 0.12, one: true, f: (ib, x, y, z) => cap(ib, x, y, z - 0.15, c) }; },
  bagc: (rng, pal) => { const c = rng.pick(pal || ['#1c1a1a', '#8a5a34', '#c8a888', '#8a2a2a']), k = bagKind(rng); return { w: 0.34, h: 0.26, one: true, f: (ib, x, y, z) => bag(ib, x, y, z - 0.11, c, k, { s: 0.9 }) }; },
  shoec: (rng, pal) => { const c = rng.pick(pal || ['#1c1a1a', '#6a4426', '#e8e0d0', '#8a2a2a']); return { w: 0.32, h: 0.12, one: true, f: (ib, x, y, z) => shoe(ib, x, y, z - 0.09, c, { side: true, sole: '#2a1e16' }) }; },
  candy: (rng) => { const c = rng.pick(BRIGHT); return { w: 0.17, h: 0.18, f: (ib, x, y, z) => { for (let i = 0; i < 16; i++) { const a = i * 2.4, k = 0.05 + (i % 2) * 0.004; ib.m(L.PAINT, 0, F_GLASS).hex(i % 3 ? c : shade(c, 1.35)); ib.mb.blob(x + Math.cos(a) * k, y + 0.016 + (i >> 2) * 0.026, z - 0.08 + Math.sin(a) * k, 0.017, 0.014, 0.017, 5, 3, 0, 1); } ib.m(L.PAINT).hex(shade(c, 0.7)); ib.mb.lathe(x, y, z - 0.08, [[0.05, 0.004], [0.05, 0.1], [0.001, 0.112]], 8, { caps: 0 }); ib.m(L[PRINT.tag.name]).hex('#ffffff'); { const u = tagCell(Math.round(x * 13) & 3); ib.mb.quad(x - 0.035, y + 0.045, z - 0.0015, x + 0.035, y + 0.045, z - 0.0015, x + 0.035, y + 0.095, z - 0.0015, x - 0.035, y + 0.095, z - 0.0015, ...u); } ib.gl.mat(0).hex('#eef6f8').alpha(0.24); ib.gl.lathe(x, y, z - 0.08, [[0.074, 0], [0.076, 0.14], [0.058, 0.155]], 10, { caps: 0 }); ib.m(L.PAINT).hex('#c82820'); ib.mb.lathe(x, y + 0.152, z - 0.08, [[0.062, 0], [0.06, 0.022]], 10); } }; },
  reel: (rng) => { const c = rng.pick(['#1c1c20', '#c8a050', '#c82a2a', '#2a5aa8']); return { w: 0.13, h: 0.13, f: (ib, x, y, z) => { ib.m(L.METAL, 0, F_GLASS).hex(c); ib.mb.tube([[x - 0.035, y + 0.055, z - 0.06], [x + 0.03, y + 0.055, z - 0.06]], (q) => (q > 0.2 && q < 0.8 ? 0.034 : 0.05), 10); ib.mb.rod(x + 0.03, y + 0.055, z - 0.06, x + 0.055, y + 0.09, z - 0.02, 0.005, 0.005, 5); } }; },
  burner: (rng) => { const c = rng.pick(['#b08a3a', '#3a4a3a', '#6a6a66']); return { w: 0.14, h: 0.12, f: (ib, x, y, z) => { ib.m(L.METAL, 0, F_GLASS).hex(c); ib.mb.lathe(x, y, z - 0.07, [[0.03, 0], [0.05, 0.02], [0.06, 0.06], [0.045, 0.085], [0.056, 0.1]], 11, { caps: 0 }); } }; },
};
// What stands on the shelves of a shop: product, or product:designs (the prints of gfx/prints.js).
export const STOCK = {
  food: ['tinned', 'box:0,1,3,4', 'pouch:0,1,2,3,4,7,8,9', 'sauce', 'jar', 'pouch:10,11,14', 'flat:4,6,7,2', 'noodle', 'box:14,3,12'], drinks: ['can', 'bottle', 'bottle', 'can'], snack: ['pouch:0,1,2,3,4,5,6,7,8,9,15', 'pouch:0,1,2,3,9', 'box:0,1,2', 'flat:2,3,10', 'noodle'],
  drug: ['box:5,6,7,8,9', 'pump', 'box:5,6,7,8', 'care', 'jar:1,7,14', 'flat:0,1,9', 'box:13,9', 'pump:9,10,12,13'], cosm: ['serum', 'compact', 'lipstick', 'serum', 'pump:0,1,3,5', 'care', 'care'],
  home: ['bowls', 'basket', 'pump:9,12,13', 'cup', 'flat:0,1,8,9,13', 'box:13,15', 'notes'], mix: ['pouch', 'toybox', 'box', 'flat', 'can', 'bottle', 'techbox', 'pouch', 'candy', 'noodle', 'pump'], paper: ['pens', 'notes', 'notes', 'flat:14', 'pens', 'book'],
  tech: ['techbox', 'techbox', 'flat:15'], toy: ['toybox', 'plushie', 'toybox', 'fig'], fig: ['fig', 'toybox:8,14', 'fig'], game: ['game', 'cases', 'cases', 'toybox:4'], tackle: ['reel', 'box:14', 'jar', 'pouch:12'], spray: ['spray'],
  tea: ['tin', 'tin', 'cup', 'box:10', 'flat:5'], sake: ['sake'], wine: ['wine', 'wine', 'spirit'], pot: ['bowls', 'cup', 'vase', 'bowls'], incense: ['burner', 'box:11,15', 'tin:11', 'vase'], sweets: ['box:1,2,12', 'candy', 'flat:11,12,2', 'pouch:7,5', 'tin'], dagashi: ['candy', 'pouch:5,6,9,3,15', 'box:0,1,2', 'candy', 'flat:10,2'],
  shoebox: ['shoebox'], fold: ['folded'], wear: ['folded', 'folded', 'bagc', 'caps', 'shoec'], street: ['folded', 'caps', 'folded', 'shoebox'], bagshoe: ['bagc', 'shoec'], home2: ['vase', 'bowls', 'basket', 'cup', 'notes', 'folded'],
  audio: ['techbox:0,1', 'game', 'cases'], pet: ['pouch:12,13', 'tinned', 'pouch:12,13', 'jar'], kitchen: ['bowls', 'cup', 'jar', 'burner'], fresh: ['onigiri', 'onigiri', 'sandwich', 'bento', 'salad', 'dessert'], dairy: ['milk', 'dessert', 'dessert', 'milk'], liquor: ['sake', 'wine', 'spirit'], beer: ['can:8,9,8,9,15', 'can:9'], books: ['book'], behind: ['box:0,5,6,7,10', 'flat:3,15', 'can:2,3', 'box:2,8,9'],
};
P1.spray = (rng) => { const c = rng.pick([...BRIGHT, '#8ad04a', '#5a2a8a', '#c8b8a0', '#e8d0b0', '#4ab8e8']); return { w: 0.07, h: 0.19, f: (ib, x, y, z) => { can(ib, x, y, z - 0.032, 0.031, 0.155, '#c8c8c8', '#a8a8a4'); ib.m(L.PAINT).hex(c); ib.mb.lathe(x, y, z - 0.032, [[0.032, 0.03], [0.032, 0.12]], 8, { caps: 0 }); ib.mb.lathe(x, y + 0.15, z - 0.032, [[0.018, 0], [0.018, 0.03], [0.012, 0.035]], 8); } }; };
// what is put two high where there is room for it
const PILE = new Set(['box', 'flat', 'tinned', 'can', 'techbox', 'toybox', 'noodle', 'cases', 'game', 'notes', 'shoebox', 'folded']);
// products along a shelf from x0 to x1 at height y, their fronts at zf; gap: the height free above it
// o: { pal, sparse, deep: how far back the row goes }
export function stock(ib, kind, x0, x1, y, zf, gap, o = {}) {
  const rng = ib.rng, mb = ib.mb, list = Array.isArray(kind) ? kind : STOCK[kind] || STOCK.food;
  let x = x0 + 0.006, guard = 0;
  while (x < x1 - 0.045 && guard++ < 60) {
    const [name, ds] = rng.pick(list).split(':'), q = P1[name](rng, o.pal, o, ds ? ds.split(',').map(Number) : null);
    if (q.h > gap - 0.008 || x + q.w > x1) { if (guard > 45) break; continue; }
    let n = q.run || q.n || (q.one ? 1 : rng.int(2, q.w < 0.09 ? 5 : 3)); if (o.sparse) n = Math.max(1, Math.round(n * 0.6));
    const xs = x; let gone = 0, up = PILE.has(name) && !o.sparse && q.h * 2 + 0.012 < gap && rng.chance(0.8) ? 1 : 0;
    for (; n > 0 && x + q.w <= x1; n--) { if (!q.one && !o.sparse && !gone && n > 1 && rng.chance(0.045)) { gone = 1; q.f(ib, x + q.w / 2, y, zf - 0.075); } else { q.f(ib, x + q.w / 2, y, zf); if (up && (n > 1 || rng.chance(0.6))) q.f(ib, x + q.w / 2, y + q.h + 0.001, zf - 0.004); } x += q.w; }
    // the ones behind them: their tops in shade, so one looks at a full shelf and not at the wall
    if (q.c && mb.half && !o.sparse && o.deep !== 0) {
      const zb = zf - (o.deep || 0.26), z1 = zf - Math.min(0.13, q.w * 0.95 + 0.012), yt = y + q.h * (up ? 1.93 : 0.93); if (z1 - zb > 0.03) { ib.m(L.PAINT, ib.lit ? ib.lit * 0.4 : 0, ib.lit ? F_ALWAYS : 0).hex(shade(q.c, 0.68)); mb.quad(xs + 0.004, y, z1, x - 0.004, y, z1, x - 0.004, yt, z1, xs + 0.004, yt, z1); mb.quad(xs + 0.004, y, zb, xs + 0.004, y, z1, xs + 0.004, yt, z1, xs + 0.004, yt, zb); mb.quad(x - 0.004, y, z1, x - 0.004, y, zb, x - 0.004, yt, zb, x - 0.004, yt, z1); mb.quad(xs + 0.004, yt, z1, x - 0.004, yt, z1, x - 0.004, yt, zb, xs + 0.004, yt, zb); }
    }
    x += o.sparse ? rng.range(0.05, 0.16) : 0.005;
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
  if (o.back !== false) { if (!o.backGlow && ly !== L.PAINT) { ib.m(ly).hex(o.back || col); mb.quad(-hw + t, base, 0.008, hw - t, base, 0.008, hw - t, h - t, 0.008, -hw + t, h - t, 0.008); } else for (let k = 0; k < n; k++) backing(ib, -hw + t, hw - t, base + k * gap + t, base + (k + 1) * gap, 0.008, shade(o.back || col, o.backGlow ? 0.94 : 1)); }
  for (let k = 0; k <= n; k++) {
    const y = k === n ? h - t : base + k * gap;
    ib.m(ly).hex(col); mb.softBox(-hw + (o.metal ? 0 : t), y, 0.004, hw - (o.metal ? 0 : t), y + t, d - 0.004, 0.006, 63, 1, 1);
    if (o.rail && k < n) { ib.m(L.PAINT).hex(o.rail); mb.quad(-hw + t, y - 0.021, d, hw - t, y - 0.021, d, hw - t, y - 0.016, d + 0.001, -hw + t, y - 0.016, d + 0.001); tags(ib, -hw + t, hw - t, y + t - 0.001, d + 0.003, o.tag ?? (ib.rng.chance(0.25) ? 1 : 0), 0.037, ib.rng.next()); } else if (o.tag !== undefined && k < n) tags(ib, -hw + t, hw - t, y + t - 0.001, d + 0.002, o.tag, 0.03, ib.rng.next());
    if (k === n) break;
    if (o.lit) { ib.m(L.WHITE, 1.3, F_ALWAYS).hex(o.lit); mb.box(-hw + t, y + gap - 0.012, d - 0.05, hw - t, y + gap - 0.002, d - 0.03, { sides: 0, top: false, bottom: true }); }
    mb.half = o.back !== false; if (o.fill) o.fill(y + t, gap - t, k, -hw + t, hw - t, d); else stock(ib, o.kind || 'food', -hw + t + 0.01, hw - t - 0.01, y + t, d - 0.022, gap - t, { pal: o.pal, sparse: o.sparse, deep: d - 0.04 }); mb.half = false;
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
  ib.m(L.WHITE, 1.8, F_ALWAYS).hex(o.lightCol || '#fff6e8'); mb.box(-hw + 0.04, h - 0.012, d * 0.4, hw - 0.04, h - 0.002, d * 0.4 + 0.03, { sides: 0, top: false, bottom: true });
  const n = o.rows ?? Math.max(2, Math.round((h - base) / 0.36)), step = o.step ?? 0.18, m = Math.max(1, Math.floor((w - 0.1) / step)), bc = shade(o.back || '#e4e0d8', 0.84);
  // (the back is in the light of the lamp above it: bright at the top of each shelf, dim at the foot)
  for (let k = 0; k < n; k++) backing(ib, -hw + 0.02, hw - 0.02, base + k * (h - base) / n, base + (k + 1) * (h - base) / n, 0.008, bc);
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
