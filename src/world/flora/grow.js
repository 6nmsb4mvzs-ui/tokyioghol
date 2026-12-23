// Growing the plants: from a few numbers per species (height, crown, habit) comes a trunk with
// boughs and twigs, and round their ends the tufts of leaves that make up the crown. Nothing is
// a ball or a box: a crown is made of many small leaf clusters that overlap like shingles, with
// gaps one can see the branches through.
//
// Every plant is grown in several shapes, and each at three levels: close by, further off, and
// far away (where the crown is a flat picture painted from its own leaves, see atlas.js).
import { RNG } from '../../core/rng.js';
import { C, GRID } from './atlas.js';

const T = Math.PI * 2, GA = 2.39996;
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const nrm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// what a vertex belongs to (aB.x): bark, leaves that fall, leaves that stay, winter twigs (seen
// when the leaves are gone), the far picture of the crown and of the bare tree, still parts
export const K = { bark: 0, leaf: 1, ever: 2, twig: 3, farLeaf: 4, farBare: 5, farEver: 6 };

export class Geo {
  constructor() { this.p = []; this.n = []; this.uv = []; this.a = []; this.b = []; this.i = []; }
  get tris() { return this.i.length / 3; }
  v(p, n, u, v, c, r, k, cell, ao, sw) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.uv.push(u, v); this.a.push(c[0], c[1], c[2], r); this.b.push(k, cell, ao, sw); return this.p.length / 3 - 1; }
  // a leaf card: centre c, half axes ax (right) and ay (up), light normal nn
  card(c, ax, ay, nn, cell, o) {
    const q = [];
    for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const p = [c[0] + ax[0] * s + ay[0] * t, c[1] + ax[1] * s + ay[1] * t, c[2] + ax[2] * s + ay[2] * t];
      const n = o.flatN ? nn : nrm([nn[0] + (p[0] - c[0]) * o.round, nn[1] + (p[1] - c[1]) * (o.roundY === undefined ? o.round : o.roundY), nn[2] + (p[2] - c[2]) * o.round]);
      q.push(this.v(p, n, (s + 1) / 2, (1 - t) / 2, c, o.r || 0, o.k, cell, (o.ao === undefined ? 1 : o.ao) * (o.aoB !== undefined && t < 0 ? o.aoB : 1), o.sw === undefined ? 0.5 : (o.root && t < 0 ? 0 : o.sw)));
    }
    this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]);
  }
  // a tapering tube along points [[x, y, z, r]...]
  tube(P, sides, o = {}) {
    let up = null, prev = null, v = 0;
    for (let i = 0; i < P.length; i++) {
      const d = nrm(i === 0 ? [P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]] : i === P.length - 1 ? [P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]] : [P[i + 1][0] - P[i - 1][0], P[i + 1][1] - P[i - 1][1], P[i + 1][2] - P[i - 1][2]]);
      if (!up) up = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const s = nrm(cross(d, up)), t = cross(s, d); up = t;
      if (i) v += len([P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]]);
      const ring = [];
      for (let k = 0; k <= sides; k++) {
        const a = (k / sides) * T, ca = Math.cos(a), sa = Math.sin(a), n = [s[0] * ca + t[0] * sa, s[1] * ca + t[1] * sa, s[2] * ca + t[2] * sa];
        const R = P[i][3] * (o.flare && i < o.flare.length ? 1 + o.flare[i] * Math.max(0, Math.cos(a * o.roots + o.ph)) : 1);
        ring.push(this.v([P[i][0] + n[0] * R, P[i][1] + n[1] * R, P[i][2] + n[2] * R], n, (k / sides) * Math.max(1, Math.round(P[0][3] * 5)), v * 0.55, [P[i][0], P[i][1], P[i][2]], 0, K.bark, 0, o.ao || 1, o.sw ? o.sw(P[i]) : 0));
      }
      if (prev) for (let k = 0; k < sides; k++) this.i.push(prev[k], ring[k], prev[k + 1], prev[k + 1], ring[k], ring[k + 1]);
      prev = ring;
    }
    if (o.cap) { const e = P[P.length - 1], c = this.v([e[0], e[1], e[2]], [0, 1, 0], 0.5, v * 0.55, e, 0, K.bark, 0, 1, o.sw ? o.sw(e) : 0); for (let k = 0; k < sides; k++) this.i.push(prev[k], c, prev[k + 1]); }
  }
}

// ---------------------------------------------------------------- species
// H height, hb where the crown begins, R its radius, r0 trunk radius, prof(t) its width from
// bottom to top (0..1), lobes: [how many, radius, flatness], cards per lobe, card size (of the
// lobe's radius), up: how steeply the boughs rise, habit 'fork' | 'mast' | 'pads' | 'weep'
export const SPECIES = {
  zelkova: { n: 3, H: 12.5, hb: 3.4, R: 5.6, r0: 0.34, prof: (t) => 0.42 + 0.68 * Math.sin(Math.min(1, t * 0.86 + 0.1) * Math.PI * 0.62) - Math.max(0, t - 0.75) * 1.5, lobes: [15, 2.0, 0.82], cards: 11, size: 0.98, up: 1.15, habit: 'fork', cell: 'fine', roots: 6 },
  camphor: { n: 3, H: 12, hb: 3.0, R: 7.0, r0: 0.52, prof: (t) => Math.sqrt(Math.max(0, 1 - (t * 1.0) ** 2.2)) * 0.98 + 0.05, lobes: [17, 2.35, 0.78], cards: 11, size: 0.95, up: 0.75, habit: 'fork', cell: 'broad', ever: 1, roots: 7 },
  oak: { n: 3, H: 13.5, hb: 3.6, R: 5.0, r0: 0.36, prof: (t) => Math.sin(Math.PI * (0.16 + 0.76 * t)) * 1.02, lobes: [16, 1.95, 0.9], cards: 11, size: 0.98, up: 0.9, habit: 'fork', cell: 'broad', roots: 6 },
  ginkgo: { n: 2, H: 14.5, hb: 2.8, R: 3.6, r0: 0.3, prof: (t) => (1 - t) ** 0.72 * 0.95 + 0.12, lobes: [18, 1.4, 0.92], cards: 9, size: 1.02, up: 0.95, habit: 'mast', cell: 'ginkgo', roots: 5 },
  maple: { n: 3, H: 6.2, hb: 1.5, R: 3.7, r0: 0.17, prof: (t) => Math.sqrt(Math.max(0, 1 - (t * 0.95) ** 2)) + 0.06, lobes: [13, 1.45, 0.5], cards: 9, size: 0.96, up: 0.62, habit: 'fork', cell: 'maple', roots: 5, lean: 0.7 },
  cherry: { n: 3, H: 7.4, hb: 1.9, R: 5.0, r0: 0.3, prof: (t) => Math.sqrt(Math.max(0, 1 - (t * 0.92) ** 2.4)) + 0.05, lobes: [15, 1.75, 0.66], cards: 10, size: 0.98, up: 0.6, habit: 'fork', cell: 'fine', spring: 'blossom', roots: 5, lean: 0.8 },
  pine: { n: 3, H: 9.5, hb: 3.4, R: 3.6, r0: 0.28, prof: (t) => 1.05 - 0.62 * t, lobes: [11, 1.6, 0.36], cards: 9, size: 0.92, up: 0.22, habit: 'pads', cell: 'needle', ever: 1, roots: 5, lean: 1.5 },
  cedar: { n: 2, H: 17, hb: 2.6, R: 2.7, r0: 0.34, prof: (t) => (1 - t) ** 0.85 + 0.09, lobes: [30, 1.15, 0.85], cards: 5, size: 1.22, up: -0.12, habit: 'mast', cell: 'frond', ever: 1, roots: 6 },
  willow: { n: 2, H: 8.6, hb: 2.6, R: 4.4, r0: 0.34, prof: (t) => Math.sqrt(Math.max(0, 1 - (t * 0.95) ** 2.4)) + 0.05, lobes: [13, 1.45, 0.62], cards: 6, size: 0.95, up: 0.9, habit: 'weep', cell: 'fine', strand: 'willow', roots: 6, lean: 0.6 },
  birch: { n: 2, H: 11.5, hb: 3.6, R: 2.6, r0: 0.14, prof: (t) => Math.sin(Math.PI * (0.2 + 0.72 * t)) * 0.95, lobes: [15, 1.12, 0.95], cards: 8, size: 1.0, up: 0.95, habit: 'mast', cell: 'fine', roots: 4 },
  // the trees of the pavements: cut slim
  street: { n: 3, H: 7.4, hb: 2.7, R: 1.95, r0: 0.13, prof: (t) => Math.sin(Math.PI * (0.2 + 0.68 * t)) * 1.0, lobes: [11, 1.12, 0.98], cards: 9, size: 1.0, up: 1.05, habit: 'mast', cell: 'fine', roots: 4, slim: 1 },
  avenue: { n: 2, H: 8.6, hb: 2.8, R: 1.75, r0: 0.15, prof: (t) => (1 - t) ** 0.6 * 0.95 + 0.14, lobes: [12, 0.98, 1.0], cards: 8, size: 1.02, up: 1.05, habit: 'mast', cell: 'ginkgo', roots: 4, slim: 1 },
  // garden trees, clipped in clouds
  niwaki: { n: 3, H: 3.3, hb: 0.9, R: 1.55, r0: 0.12, prof: (t) => 1.05 - 0.6 * t, lobes: [8, 0.68, 0.42], cards: 8, size: 0.92, up: 0.25, habit: 'pads', cell: 'needle', ever: 1, roots: 4, lean: 1.7, low: 0.55 },
};

const bez = (a, b, c, t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1], u * u * a[2] + 2 * u * t * b[2] + t * t * c[2]]; };

export function growTree(name, k) {
  const S = SPECIES[name], r = new RNG(4177 + k * 911 + name.length * 131 + name.charCodeAt(0) * 17);
  const H = S.H * r.range(0.93, 1.07), hb = S.hb * r.range(0.9, 1.15), R = S.R * r.range(0.94, 1.08), lean = (S.lean || 0.35), la = r.next() * T;
  const g0 = new Geo(), g1 = new Geo(), sticks = [];
  const top = S.habit === 'mast' ? H * 0.97 : S.habit === 'pads' ? H * 0.93 : hb + (H - hb) * 0.45;
  // the trunk: a slightly wandering line (a pine's leans and turns)
  const wob = (S.habit === 'pads' ? 0.5 : 0.16) * lean, w1 = r.next() * T, w2 = r.next() * T;
  const tr = (y) => { const t = y / top; return [Math.cos(la) * lean * 0.55 * t * t + Math.sin(t * 5 + w1) * wob * t, y, Math.sin(la) * lean * 0.55 * t * t + Math.cos(t * 4.4 + w2) * wob * t]; };
  const tr0 = tr(0), at = (y) => { const p = tr(y); return [p[0] - tr0[0], y, p[2] - tr0[2]]; };
  const rad = (y) => { const t = clamp(y / top, 0, 1); return S.r0 * (S.habit === 'mast' ? (1 - t) ** 0.85 * 0.92 + 0.08 : S.habit === 'pads' ? 1 - 0.72 * t : 1 - 0.42 * t); };
  const sw = (p) => 0.45 * clamp(p[1] / H, 0, 1) ** 1.6;
  const ph0 = r.next() * T;
  const trunk = (n) => { const P = [[...at(-0.14), rad(0) * 1.55], ...(n > 4 ? [[...at(0.07), rad(0) * 1.3]] : []), [...at(0.36), rad(0.3) * 1.08]]; const l = P.length - 1; for (let i = 0; i < l; i++) { P[i][0] = P[l][0] * 0.2; P[i][2] = P[l][2] * 0.2; } for (let i = 1; i <= n; i++) { const y = 0.36 + (top - 0.36) * (i / n); P.push([...at(y), rad(y)]); } return P; };
  g0.tube(trunk(S.habit === 'mast' ? 7 : 6), name === 'cedar' || S.r0 > 0.25 ? 8 : 6, { flare: [0.7, 0.42, 0.12], roots: S.roots, ph: ph0, sw, cap: S.habit !== 'fork' });
  g1.tube(trunk(S.habit === 'mast' ? 3 : 3), 5, { flare: [0.3, 0.05], roots: 4, ph: 0, sw });
  const TP = trunk(5); for (let i = 1; i < TP.length; i++) sticks.push([...TP[i - 1], ...TP[i]]);
  // roots that show above the ground
  if (S.r0 > 0.22) for (let i = 0; i < S.roots; i++) {
    // (each runs out of a fold of the foot, bends, dips and goes under)
    const a = (i * T - ph0) / S.roots - Math.PI / 2 + r.range(-0.15, 0.15), l = S.r0 * r.range(2.8, 5.6), w = r.range(-0.55, 0.55), q = S.r0 * r.range(0.3, 0.42), P = [], n = 5;
    for (let k = 0; k <= n; k++) { const t = k / n, d = S.r0 * 0.75 + (l - S.r0 * 0.75) * t, b = a + w * t * t + Math.sin(t * 5 + i * 2.1) * 0.09 * t; P.push([Math.cos(b) * d, 0.3 * S.r0 * (1 - t) ** 2 + 0.035 * Math.sin(t * 7 + i) * (1 - t) - 0.075 * t - q * 0.25 * t, Math.sin(b) * d, q * (1 - 0.72 * t)]); }
    g0.tube(P, 5, { ao: 1.2 });
  }

  // the tufts: where the crown's lobes sit
  const [nl, lr, fl] = S.lobes, L = [], y0 = hb + lr * fl * 0.55, y1 = H - lr * fl * 0.75, off = r.next() * T;
  for (let i = 0; i < nl; i++) {
    const t = nl === 1 ? 0.5 : (i + r.range(0.1, 0.9)) / nl, a = off + i * GA + r.range(-0.35, 0.35), y = y0 + (y1 - y0) * t;
    const q = i === nl - 1 ? 0.12 : S.habit === 'mast' ? r.range(0.6, 0.92) : Math.sqrt(r.range(0.16, 0.82)), k2 = lr * r.range(0.82, 1.18) * (S.habit === 'mast' || S.habit === 'pads' ? 1.12 - 0.5 * t : 1);
    const m = at(Math.min(y, top)), e = Math.max(0, S.prof(t) * R - k2 * 0.62) * q / (S.habit === 'mast' ? 0.92 : 0.85);
    L.push({ c: [m[0] + Math.cos(a) * e, y, m[2] + Math.sin(a) * e], r: k2, ry: k2 * fl, a, t });
  }
  const cx = L.reduce((q, l) => q + l.c[0], 0) / nl, cz = L.reduce((q, l) => q + l.c[2], 0) / nl, mid = [cx, y0 + (y1 - y0) * 0.38, cz];
  // a bough to each of them
  for (const l of L) {
    const d = Math.hypot(l.c[0], l.c[2]);
    let ys = l.c[1] - d * S.up - l.ry * 0.3; ys = clamp(ys, hb * (S.habit === 'mast' ? 0.92 : 0.8), top * 0.97);
    const s = at(ys), e = [l.c[0], l.c[1] - l.ry * 0.28, l.c[2]];
    if (len([e[0] - s[0], e[1] - s[1], e[2] - s[2]]) < 0.3) continue;
    const c = S.habit === 'pads' ? [s[0] + (e[0] - s[0]) * 0.55, s[1] + (e[1] - s[1]) * 0.2 + 0.25, s[2] + (e[2] - s[2]) * 0.55] : S.up < 0 ? [s[0] + (e[0] - s[0]) * 0.5, s[1] + 0.25, s[2] + (e[2] - s[2]) * 0.5] : [s[0] + (e[0] - s[0]) * 0.34, s[1] + (e[1] - s[1]) * 0.62, s[2] + (e[2] - s[2]) * 0.34];
    const q0 = Math.min(rad(ys) * 0.72, S.r0 * (0.2 + 0.32 * (l.r / lr)) * (S.habit === 'mast' ? 0.5 : 0.92)), P = [], P1 = [], n = 5;
    for (let i = 0; i <= n; i++) { const t = i / n, p = bez(s, c, e, t); P.push([...p, q0 * (1 - 0.72 * t)]); }
    for (const t of [0, 0.45, 1]) P1.push([...bez(s, c, e, t), q0 * (1 - 0.7 * t)]);
    g0.tube(P, q0 > 0.09 ? 5 : 4, { sw }); g1.tube(P1, 3, { sw });
    for (let i = 1; i < P.length; i++) sticks.push([...P[i - 1], ...P[i]]);
    // twigs inside the tuft
    const nt = S.habit === 'mast' ? 2 : 3;
    for (let i = 0; i < nt; i++) {
      const f = P[3 + (i % 2)], a = l.a + ((i / nt) * 2 - 1) * 1.9 + r.range(-0.4, 0.4), b = r.range(0.15, 0.75) * (S.habit === 'pads' ? 0.35 : 1), q = l.r * r.range(0.6, 0.88);
      const h = [f[0] + Math.cos(a) * Math.cos(b) * q, f[1] + Math.sin(b) * q * (S.up < 0 ? -0.4 : 1), f[2] + Math.sin(a) * Math.cos(b) * q], m = mix(f, h, 0.5); m[1] += 0.1 * q;
      g0.tube([[f[0], f[1], f[2], q0 * 0.34], [...m, q0 * 0.24], [...h, q0 * 0.08]], 3, { sw });
      sticks.push([f[0], f[1], f[2], q0 * 0.3, ...h, q0 * 0.08]);
    }
  }
  // the leaves
  const LOW = S.low === undefined ? (S.H > 7 ? 2.45 : 1.95) : S.low, cards = [], cell = C[S.cell], kind = S.ever ? K.ever : K.leaf;
  const put = (g, l, m, size, far) => {
    const off = r.next() * T;
    for (let i = 0; i < m; i++) {
      const y = 1 - 2 * ((i + 0.5) / m), q = Math.sqrt(1 - y * y), a = off + i * GA; let d = [Math.cos(a) * q, y, Math.sin(a) * q];
      // (a flat pad has little underneath; nothing deep inside the crown)
      if (S.habit === 'pads' && d[1] < -0.3) d = nrm([d[0], -d[1] * 0.4, d[2]]);
      const out = nrm([l.c[0] - mid[0], (l.c[1] - mid[1]) * 0.8, l.c[2] - mid[2]]), io = d[0] * out[0] + d[1] * out[1] + d[2] * out[2];
      if (io < -0.62 && !far) { d = nrm([d[0] + out[0] * 1.3, d[1] + out[1] * 1.3, d[2] + out[2] * 1.3]); }
      const e = r.range(0.42, 0.8), c = [l.c[0] + d[0] * l.r * e, l.c[1] + d[1] * l.ry * e, l.c[2] + d[2] * l.r * e];
      const N = nrm([d[0] + r.range(-0.55, 0.55), d[1] * 0.9 + r.range(-0.3, 0.5) + (S.habit === 'pads' ? 0.7 : 0), d[2] + r.range(-0.55, 0.55)]);
      const ax = nrm(cross(Math.abs(N[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], N)), ay = cross(N, ax);
      const z = l.r * size * r.range(0.82, 1.15), ro = S.cell === 'frond' ? r.range(-0.35, 0.35) : S.cell === 'needle' ? r.range(-0.3, 0.3) : r.next() * T, co = Math.cos(ro) * z, si = Math.sin(ro) * z;
      const A = [ax[0] * co + ay[0] * si, ax[1] * co + ay[1] * si, ax[2] * co + ay[2] * si], B = [ay[0] * co - ax[0] * si, ay[1] * co - ax[1] * si, ay[2] * co - ax[2] * si];
      // no spray hangs into the way of people under the tree: it sits higher, a little drawn in
      const lo = c[1] - Math.abs(A[1]) - Math.abs(B[1]) * 0.86; if (lo < LOW) { const u = LOW - lo; c[1] += u; if (u > l.ry * 0.7) { c[0] += (l.c[0] - c[0]) * 0.35; c[2] += (l.c[2] - c[2]) * 0.35; } }
      // how much light gets there: outside and on top the most
      const rel = [c[0] - mid[0], c[1] - mid[1], c[2] - mid[2]], o = clamp(Math.hypot(rel[0] / R, rel[1] / ((y1 - y0) * 0.75), rel[2] / R), 0, 1);
      const ao = clamp(0.3 + 0.42 * o + 0.3 * (d[1] * 0.5 + 0.5) + 0.12 * (rel[1] / (y1 - y0)), 0.26, 1.06);
      const nn = nrm([d[0] * 0.6 + rel[0] / R * 0.85, d[1] * 0.55 + 0.32 + rel[1] / (y1 - y0) * 0.6, d[2] * 0.6 + rel[2] / R * 0.85]);
      g.card(c, A, B, nn, cell, { k: kind, r: r.next(), ao, sw: 0.45 * clamp(c[1] / H, 0, 1) ** 1.6 + 0.1, round: 0.45 / z });
      if (g === g0) cards.push([c[0], c[1], z * 2, -ro, c[2], ao, cell]);
    }
  };
  for (const l of L) { put(g0, l, S.cards, S.size); put(g1, l, Math.max(3, Math.round(S.cards * 0.36)), S.size * 1.5, true); }
  // hanging strands
  if (S.strand) for (const l of L) for (const [g, m, zk] of [[g0, 7, 1], [g1, 3, 1.7]]) for (let i = 0; i < m; i++) {
    const a = (i / m) * T + r.next(), e = r.range(0.6, 1.05), ox = l.c[0] - mid[0], oz = l.c[2] - mid[2], ol = Math.hypot(ox, oz) || 1;
    const x = l.c[0] + Math.cos(a) * l.r * e * 0.8 + (ox / ol) * 0.35, z = l.c[2] + Math.sin(a) * l.r * e * 0.8 + (oz / ol) * 0.35, h = Math.min(l.c[1] - 0.95, r.range(2.4, 4.2)), w = r.range(0.62, 0.95) * zk, b = Math.atan2(oz, ox) + Math.PI / 2 + r.range(-0.7, 0.7);
    const c = [x, l.c[1] + 0.25 - h / 2, z], nn = nrm([ox / ol + Math.cos(a) * 0.4, 0.45, oz / ol + Math.sin(a) * 0.4]);
    g.card(c, [Math.cos(b) * w, 0, Math.sin(b) * w], [0, h / 2, 0], nn, C[S.strand], { k: K.leaf, r: r.next(), ao: 0.92, aoB: 0.85, sw: 0.75, round: 0.2 });
    if (g === g0) cards.push([x, l.c[1] + 0.25 - h / 2, h * 0.9, 0, z, 0.8, C[S.strand]]);
  }
  // twigs of winter
  if (!S.ever) for (const l of L) for (const [g, m] of [[g0, 3], [g1, 1]]) for (let i = 0; i < m; i++) { const a = r.next() * T, N = nrm([Math.cos(a), r.range(-0.2, 0.5), Math.sin(a)]), ax = nrm(cross([0, 1, 0], N)), ay = cross(N, ax), z = l.r * 1.25; g.card([l.c[0], l.c[1] + l.ry * 0.1, l.c[2]], ax.map((q) => q * z), ay.map((q) => q * z), nrm([N[0], 0.6, N[2]]), C.twig, { k: K.twig, r: 0, ao: 0.95, sw: 0.4, round: 0.2 }); }
  // the far picture, seen from the side
  let W = 0, HT = 0; for (const c of cards) { W = Math.max(W, Math.abs(c[0]) + c[2] * 0.42, Math.abs(c[4]) + c[2] * 0.42); HT = Math.max(HT, c[1] + c[2] * 0.42); }
  W = W * 2 + 0.2; HT += 0.1;
  const shot = { w: W, h: HT, sticks: sticks.map((s) => [s[0], s[1], s[4], s[5], s[3], s[7]]), twigs: S.ever ? [] : L.map((l) => [l.c[0], l.c[1], l.r * 2.3, l.a]), cards: cards.sort((a, b) => a[4] - b[4]).map((c) => [c[0], c[1], c[2] * (c[6] === C.willow ? 1 : 0.76), c[3], c[6], clamp(c[4] / W + 0.5, 0, 1), c[5]]) };
  return { name, k, S, H: HT, R, hb, r0: S.r0, geo: [g0, g1], shot, W };
}
// the far tree: three upright pictures through the trunk and one lying in the crown, and the
// bare tree inside them. cellL, cellB: their places on the far sheet
export function farTree(G, cellL, cellB) {
  const g = new Geo(), w = G.W / 2, h = G.H, k = G.S.ever ? K.farEver : K.farLeaf;
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI + 0.2, ax = [Math.cos(a) * w, 0, Math.sin(a) * w]; g.card([0, h / 2, 0], ax, [0, h / 2, 0], [0, 0.55, 0], cellL, { k, r: 0, ao: 0.86, aoB: 0.5, sw: 0.4, round: 0.75 / w, roundY: 0.5 / h }); }
  for (let i = 0; i < 2; i++) { const a = (i / 2) * Math.PI + 0.5; g.card([0, h / 2, 0], [Math.cos(a) * w, 0, Math.sin(a) * w], [0, h / 2, 0], [0, 0.55, 0], cellB, { k: K.farBare, r: 0, ao: 0.62, sw: 0.3, round: 0.4 / w, roundY: 0.3 / h }); }
  return g;
}

// ---------------------------------------------------------------- bushes and all that is small
// cards standing on the ground, turned about the middle
function stand(g, cell, w, h, n, o = {}) {
  const r = o.r || new RNG(7), off = o.off || 0;
  for (let i = 0; i < n; i++) { const a = off + (i / n) * Math.PI + (o.jit ? r.range(-o.jit, o.jit) : 0), x = o.sp ? r.range(-o.sp, o.sp) : 0, z = o.sp ? r.range(-o.sp, o.sp) : 0, l = (o.lean || 0) * (i % 2 ? 1 : -1), hh = h * r.range(0.85, 1.1); g.card([x + -Math.sin(a) * l * 0.5, hh / 2 - 0.02, z + Math.cos(a) * l * 0.5], [Math.cos(a) * w / 2, 0, Math.sin(a) * w / 2], [-Math.sin(a) * l * 0.5, hh / 2, Math.cos(a) * l * 0.5], [0, 1, 0], cell, { k: K.ever, r: r.next(), ao: 1, aoB: o.dark || 0.55, sw: o.sw === undefined ? 0.4 : o.sw, root: true, round: 0.3 }); }
  return g;
}
// fronds that rise from one foot and arch outwards: l long, w wide, each of m pieces
function rosette(g, cell, n, l, w, m, seed) {
  const r = new RNG(seed), off = r.next() * T;
  for (let i = 0; i < n; i++) {
    const a = off + i * (T / n) + r.range(-0.22, 0.22), q = l * r.range(0.78, 1.08), up = r.range(0.62, 1.15), ca = Math.cos(a), sa = Math.sin(a), tw = r.range(-0.35, 0.35), rnd = r.next(), ao = r.range(0.86, 1.06);
    // the line of its rib: steep at first, then over and a little down
    const P = (t) => [ca * q * (0.04 + 0.86 * t * (0.55 + 0.45 * t) * (1.18 - up * 0.3)), q * (up * t - 0.62 * up * t * t * t) - 0.02, sa * q * (0.04 + 0.86 * t * (0.55 + 0.45 * t) * (1.18 - up * 0.3))];
    const c = P(0.5); let prev = null;
    for (let j = 0; j <= m; j++) {
      const t = j / m, p = P(t), e = P(Math.min(1, t + 0.05)), b = P(Math.max(0, t - 0.05)), d = nrm([e[0] - b[0], e[1] - b[1], e[2] - b[2]]), h = w * q / l / 2;
      const s = nrm([-sa, tw * (0.4 + t), ca]), nn = nrm([-ca * d[1] * 0.4, 0.9, -sa * d[1] * 0.4]), row = [];
      for (const u of [-1, 1]) row.push(g.v([p[0] + s[0] * h * u, p[1] + s[1] * h * u, p[2] + s[2] * h * u], nrm([nn[0] + s[0] * u * 0.3, nn[1], nn[2] + s[2] * u * 0.3]), (u + 1) / 2, 1 - t, c, rnd, K.ever, cell, ao * (0.5 + 0.5 * Math.min(1, t * 1.7)), 0.45 * t));
      if (prev) g.i.push(prev[0], prev[1], row[1], prev[0], row[1], row[0]);
      prev = row;
    }
  }
  return g;
}
// a mound of leaf clusters: R radius, h height
function mound(g, cell, R, h, m, size, seed, kind = K.ever, o = {}) {
  const r = new RNG(seed), b = [r.range(0.86, 1.1), r.range(0.86, 1.1)], off = r.next() * T;
  for (let i = 0; i < m; i++) {
    const y = 1 - 1.08 * ((i + 0.5) / m), q = Math.sqrt(Math.max(0, 1 - y * y)), a = off + i * GA, d = [Math.cos(a) * q, y, Math.sin(a) * q], e = r.range(0.62, 0.84);
    const z = R * size * r.range(0.85, 1.15), c = [d[0] * R * e * b[0], Math.max(z * 0.42, h * (0.12 + 0.72 * Math.max(0, d[1]) * r.range(0.86, 1.06))), d[2] * R * e * b[1]];
    const N = nrm([d[0] + r.range(-0.4, 0.4), d[1] * 0.8 + 0.25 + r.range(-0.2, 0.3), d[2] + r.range(-0.4, 0.4)]), ax = nrm(cross(Math.abs(N[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], N)), ay = cross(N, ax), ro = o.upright ? r.range(-0.3, 0.3) : r.next() * T, co = Math.cos(ro) * z, si = Math.sin(ro) * z;
    g.card(c, [ax[0] * co + ay[0] * si, ax[1] * co + ay[1] * si, ax[2] * co + ay[2] * si], [ay[0] * co - ax[0] * si, ay[1] * co - ax[1] * si, ay[2] * co - ax[2] * si], nrm([d[0], d[1] + 0.45, d[2]]), typeof cell === 'number' ? cell : cell[i % cell.length], { k: kind, r: r.next(), ao: clamp(0.42 + 0.62 * (c[1] / h), 0.4, 1.05), sw: 0.12 + 0.25 * (c[1] / 2), round: 0.35 / z });
  }
  return g;
}
// a clipped hedge: leaf clusters laid flat on its faces, a metre of it at a time (along x)
function clipped(g, W, D, H, nx, ny, size, seed) {
  const r = new RNG(seed), leaf = (x, y, z, N, s) => { const ax = nrm(cross(Math.abs(N[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], N)), ay = cross(N, ax), a = r.next() * T, q = s * r.range(0.86, 1.14), co = Math.cos(a) * q, si = Math.sin(a) * q, t = [r.range(-0.16, 0.16), r.range(-0.12, 0.16), r.range(-0.16, 0.16)]; g.card([x, y, z], [ax[0] * co + ay[0] * si + t[0] * q, ax[1] * co + ay[1] * si, ax[2] * co + ay[2] * si + t[2] * q], [ay[0] * co - ax[0] * si, ay[1] * co - ax[1] * si + t[1] * q, ay[2] * co - ax[2] * si], N, C.hedge, { k: K.ever, r: r.next(), ao: clamp(0.5 + 0.55 * y / H, 0.45, 1.05), sw: 0.03, round: 0.25 }); };
  for (const s of [-1, 1]) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) leaf(((i + 0.5) / nx - 0.5) * W + r.range(-0.03, 0.03), Math.max(size * 0.72, (j + 0.5) / ny * (H - size * 0.35)), s * (D / 2 - 0.03 + r.range(-0.02, 0.02)), nrm([0, 0.25, s]), size);
  const nz = Math.max(1, Math.round(nx * D / W)); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) leaf(((i + 0.5) / nx - 0.5) * W + r.range(-0.03, 0.03), H - 0.045 + r.range(-0.015, 0.02), ((j + 0.5) / nz - 0.5) * (D - 0.16), nrm([0, 1, 0.05]), size);
  for (const s of [-1, 1]) for (let j = 0; j < Math.min(2, ny); j++) leaf(s * (W / 2 - 0.06), (j + 0.5) / Math.min(2, ny) * H * 0.9, 0, nrm([s, 0.25, 0]), size * 1.05);
  return g;
}
const G = () => new Geo();
// name: [variants (seed) -> [near, mid] shapes, how far it is drawn, radius, height]
export const PLANTS = {
  bush: { n: 3, d: 190, R: 0.95, h: 1.15, f: (k) => [mound(G(), C.bush, 0.95, 1.15, 26, 0.5, 31 + k), mound(G(), C.bush, 0.95, 1.15, 9, 0.82, 31 + k)] },
  holly: { n: 2, d: 190, R: 0.85, h: 1.5, f: (k) => [mound(G(), C.broad, 0.85, 1.5, 26, 0.56, 61 + k), mound(G(), C.broad, 0.85, 1.5, 9, 0.9, 61 + k)] },
  azalea: { n: 2, d: 190, R: 1.0, h: 0.95, f: (k) => [mound(G(), C.azalea, 1.0, 0.95, 26, 0.48, 41 + k), mound(G(), C.azalea, 1.0, 0.95, 9, 0.8, 41 + k)] },
  hydrangea: { n: 2, d: 150, R: 0.85, h: 1.1, f: (k) => [mound(G(), C.hydrangea, 0.85, 1.1, 22, 0.55, 51 + k), mound(G(), C.hydrangea, 0.85, 1.1, 8, 0.9, 51 + k)] },
  rose: { n: 2, d: 130, R: 0.6, h: 1.0, f: (k) => [mound(G(), C.rose, 0.6, 1.0, 17, 0.6, 71 + k), mound(G(), C.rose, 0.6, 1.0, 7, 0.95, 71 + k)] },
  hedge: { n: 2, d: 210, R: 0.62, h: 1.0, f: (k) => [clipped(G(), 0.95, 0.6, 1.0, 4, 4, 0.2, 251 + k), clipped(G(), 0.95, 0.6, 1.0, 2, 2, 0.36, 251 + k)] },
  // a yew cut to a cone
  cone: { n: 1, d: 210, R: 0.42, h: 1.5, f: () => { const mk = (rows, m, size) => { const g = G(), r = new RNG(261); for (let j = 0; j < rows; j++) { const t = (j + 0.5) / rows, y = 0.12 + t * 1.32, R = 0.4 * (1 - t) + 0.05, n = Math.max(3, Math.round(m * (1 - t * 0.7))); for (let i = 0; i < n; i++) { const a = (i / n + j * 0.37) * T, N = nrm([Math.cos(a), 0.42, Math.sin(a)]), ax = [-Math.sin(a), 0, Math.cos(a)], ay = cross(N, ax), z = size * (1.05 - t * 0.5), b = r.range(-0.5, 0.5), co = Math.cos(b) * z, si = Math.sin(b) * z; g.card([Math.cos(a) * (R - 0.02), Math.max(y, z * 0.8), Math.sin(a) * (R - 0.02)], [ax[0] * co + ay[0] * si, ay[1] * si, ax[2] * co + ay[2] * si], [ay[0] * co - ax[0] * si, ay[1] * co, ay[2] * co - ax[2] * si], N, C.hedge, { k: K.ever, r: r.next(), ao: clamp(0.55 + t * 0.6, 0.5, 1.05), sw: 0.03, round: 0.2 }); } } return g; }; return [mk(7, 8, 0.2), mk(4, 5, 0.32)]; } },
  shoots: { n: 2, d: 90, R: 0.8, h: 1.2, f: (k) => { const r = new RNG(81 + k); return [stand(G(), C.sprig, 1.5, 1.2, 5, { r, jit: 0.25, lean: 0.35, sp: 0.18 }), stand(G(), C.sprig, 1.6, 1.2, 2, { r, lean: 0.1 })]; } },
  fern: { n: 3, d: 70, R: 0.7, h: 0.6, f: (k) => [rosette(G(), C.fern, 9 + k, 0.86, 0.42, 2, 91 + k), rosette(G(), C.fern, 6, 0.84, 0.54, 1, 91 + k)] },
  sasa: { n: 2, d: 90, R: 0.8, h: 0.9, f: (k) => { const r = new RNG(101 + k); return [stand(G(), C.sasa, 1.25, 1.0, 6, { r, jit: 0.3, lean: 0.3, sp: 0.24 }), stand(G(), C.sasa, 1.5, 1.0, 2, { r })]; } },
  grass: { n: 2, d: 60, R: 0.4, h: 0.55, f: (k) => { const r = new RNG(111 + k); return [stand(G(), C.grass, 0.8, 0.55, 3, { r, jit: 0.2, lean: 0.1, sp: 0.05 }), stand(G(), C.grass, 0.85, 0.52, 1, { r })]; } },
  weed: { n: 1, d: 45, R: 0.3, h: 0.35, f: (k) => { const r = new RNG(121 + k); return [stand(G(), C.weed, 0.6, 0.38, 3, { r, jit: 0.2, lean: 0.1 }), stand(G(), C.weed, 0.6, 0.35, 1, { r })]; } },
  plume: { n: 2, d: 120, R: 0.7, h: 1.9, f: (k) => { const r = new RNG(131 + k); return [stand(G(), C.plume, 1.9, 1.95, 4, { r, jit: 0.2, lean: 0.35, sp: 0.1, sw: 0.8 }), stand(G(), C.plume, 1.9, 1.9, 2, { r, sw: 0.8 })]; } },
  reed: { n: 2, d: 130, R: 0.6, h: 1.7, f: (k) => { const r = new RNG(141 + k), c = k ? C.cattail : C.reed; return [stand(G(), c, 1.3, 1.75, 4, { r, jit: 0.4, lean: 0.15, sp: 0.25, sw: 0.7 }), stand(G(), c, 1.5, 1.7, 2, { r, sw: 0.7 })]; } },
  iris: { n: 1, d: 80, R: 0.4, h: 0.8, f: (k) => { const r = new RNG(151 + k); return [stand(G(), C.iris, 0.85, 0.85, 3, { r, jit: 0.3, lean: 0.1, sp: 0.08 }), stand(G(), C.iris, 0.9, 0.8, 1, { r })]; } },
  daisy: { n: 1, d: 60, R: 0.4, h: 0.42, f: () => { const r = new RNG(161); return [stand(G(), C.daisy, 0.8, 0.45, 3, { r, jit: 0.3, sp: 0.08 }), stand(G(), C.daisy, 0.85, 0.42, 1, { r })]; } },
  tulip: { n: 1, d: 90, R: 0.35, h: 0.5, f: () => { const r = new RNG(171); return [stand(G(), C.tulip, 0.72, 0.52, 3, { r, jit: 0.2, sp: 0.06 }), stand(G(), C.tulip, 0.8, 0.5, 1, { r })]; } },
  lavender: { n: 1, d: 100, R: 0.45, h: 0.7, f: () => { const r = new RNG(181); return [stand(G(), C.lavender, 0.95, 0.72, 4, { r, jit: 0.2, lean: 0.2, sp: 0.05 }), stand(G(), C.lavender, 1.0, 0.7, 2, { r })]; } },
  cosmos: { n: 1, d: 90, R: 0.45, h: 0.8, f: () => { const r = new RNG(191); return [stand(G(), C.cosmos, 0.9, 0.85, 3, { r, jit: 0.3, sp: 0.1, sw: 0.6 }), stand(G(), C.cosmos, 0.95, 0.8, 1, { r, sw: 0.6 })]; } },
  canna: { n: 1, d: 100, R: 0.5, h: 1.2, f: () => { const r = new RNG(201); return [stand(G(), C.canna, 1.1, 1.25, 4, { r, jit: 0.3, lean: 0.2, sp: 0.08 }), stand(G(), C.canna, 1.1, 1.2, 2, { r })]; } },
  // lying flat: on the water, on the ground
  pads: { n: 1, d: 110, R: 0.9, h: 0.05, f: () => { const g = G(); g.card([0, 0, 0], [0.95, 0, 0], [0, 0, -0.95], [0, 1, 0], C.pad, { k: K.ever, r: 0, ao: 1, sw: 0, flatN: 1 }); return [g, g]; } },
  lotus: { n: 1, d: 80, R: 0.3, h: 0.3, f: () => { const r = new RNG(211); return [stand(G(), C.lotus, 0.46, 0.36, 3, { r, sw: 0, dark: 0.9 }), stand(G(), C.lotus, 0.46, 0.36, 1, { r, sw: 0, dark: 0.9 })]; } },
  leaves: { n: 1, d: 55, R: 0.9, h: 0.03, f: () => { const g = G(); g.card([0, 0.012, 0], [0.45, 0, 0], [0, 0.02, -0.9], [0, 1, 0], C.litter, { k: K.ever, r: 0, ao: 1, sw: 0, flatN: 1 }); for (let i = 0; i < 4; i++) g.uv[i * 2] *= 0.5; return [g, g]; } },
  fallen: { n: 1, d: 45, R: 0.75, h: 0.03, f: () => { const g = G(); g.card([0, 0.012, 0], [0.36, 0, 0], [0, 0.02, -0.72], [0, 1, 0], C.litter, { k: K.ever, r: 0, ao: 1, sw: 0, flatN: 1 }); for (let i = 0; i < 4; i++) g.uv[i * 2] = 0.5 + g.uv[i * 2] * 0.5; return [g, g]; } },
  clover: { n: 1, d: 45, R: 0.7, h: 0.05, f: () => { const g = G(); g.card([0, 0.03, 0], [0.75, 0.02, 0], [0, 0.02, -0.75], [0, 1, 0], C.clover, { k: K.ever, r: 0, ao: 1, sw: 0, flatN: 1 }); return [g, g]; } },
  // climbing plants: a panel 1 x 1 m hung on whatever carries them, a little off it, uneven
  ivy: { n: 2, d: 120, R: 0.6, h: 1, f: (k) => { const r = new RNG(221 + k), g = G(), g1 = G(); for (let i = 0; i < 5; i++) g.card([r.range(-0.2, 0.2), 0.5 + r.range(-0.2, 0.2), 0.04 + r.next() * 0.1], [0.5, 0, r.range(-0.14, 0.14)], [0, 0.5, r.range(-0.1, 0.1)], [0, 0.5, 0.86], C.ivy, { k: K.ever, r: r.next(), ao: r.range(0.75, 1.05), sw: 0.1, round: 0.4 }); g1.card([0, 0.5, 0.08], [0.62, 0, 0], [0, 0.62, 0], [0, 0.5, 0.86], C.ivy, { k: K.ever, r: 0, ao: 0.95, sw: 0.1, round: 0.4 }); return [g, g1]; } },
  wisteria: { n: 2, d: 150, R: 0.9, h: 1.1, f: (k) => { const r = new RNG(231 + k), g = G(), g1 = G(); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI + r.range(-0.2, 0.2); g.card([r.range(-0.25, 0.25), -0.36, r.range(-0.25, 0.25)], [Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9], [0, 0.55, 0], nrm([Math.sin(a), 0.7, -Math.cos(a)]), C.wisteria, { k: K.ever, r: r.next(), ao: r.range(0.85, 1.05), sw: 0.35, round: 0.25 }); } for (let i = 0; i < 4; i++) { const a = r.next() * T; g.card([r.range(-0.4, 0.4), 0.12 + r.next() * 0.1, r.range(-0.4, 0.4)], [Math.cos(a) * 0.65, r.range(-0.1, 0.1), Math.sin(a) * 0.65], [-Math.sin(a) * 0.65, r.range(-0.1, 0.1), Math.cos(a) * 0.65], [0, 1, 0], C.broad, { k: K.leaf, r: r.next(), ao: 1, sw: 0.1, round: 0.3 }); } g1.card([0, -0.36, 0], [0.9, 0, 0], [0, 0.55, 0], [0, 0.7, 0.7], C.wisteria, { k: K.ever, r: 0, ao: 1, sw: 0.3, round: 0.2 }); g1.card([0, 0.15, 0], [0.8, 0, 0], [0, 0, -0.8], [0, 1, 0], C.broad, { k: K.leaf, r: 0, ao: 1, sw: 0.1, round: 0.2 }); return [g, g1]; } },
  // a stand of bamboo: canes with their leaves at the top
  bamboo: { n: 2, d: 320, R: 0.9, h: 7, f: (k) => { const r = new RNG(241 + k), out = []; for (const [m, sides, cl] of [[8, 4, 10], [5, 3, 4]]) { const g = G(); for (let i = 0; i < m; i++) { const a = i * GA + k, q = 0.75 * Math.sqrt((i + 0.4) / m), x = Math.cos(a) * q, z = Math.sin(a) * q, H = r.range(5.4, 7.6), lx = Math.cos(a) * r.range(0.4, 1.1), lz = Math.sin(a) * r.range(0.4, 1.1); const P = (t) => [x + lx * t * t, H * t, z + lz * t * t]; g.tube([[x, -0.1, z, 0.045], [...P(0.4), 0.042], [...P(0.75), 0.03], [...P(1), 0.012]], sides, { sw: (p) => clamp(p[1] / 7, 0, 1) ** 2 }); for (let j = 0; j < cl; j++) { const t = 0.42 + 0.58 * ((j + r.next()) / cl), p = P(t), b = r.next() * T, s = (cl > 4 ? 0.5 : 0.9) * r.range(0.8, 1.2); g.card([p[0] + Math.cos(b) * 0.4, p[1], p[2] + Math.sin(b) * 0.4], [Math.cos(b) * s, r.range(-0.2, 0.2), Math.sin(b) * s], [r.range(-0.2, 0.2), s * 0.9, r.range(-0.2, 0.2)], nrm([Math.cos(b) * 0.5, 0.8, Math.sin(b) * 0.5]), C.bamboo, { k: K.ever, r: r.next(), ao: clamp(0.55 + 0.5 * t, 0, 1), sw: 0.6 * t, round: 0.3 }); } } out.push(g); } return out; } },
};
void GRID;
