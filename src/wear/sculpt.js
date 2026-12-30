// The bare body as one surface. Under clothes a body is a box with four tubes in it (body.js), which
// nobody sees; without them the skin is laid over real anatomy: a rib cage, a pelvis and muscles that
// run from bone to bone across the joints. The skin is wrapped round them in the pose it is seen in,
// so that a raised arm takes the chest and the back along with it. All measures in metres, for the
// right side of a resting man (rig.js); the left one is its mirror.
import { ZONE } from './surf.js';
import { BI, BONES, TAU, TORSO, TORSO_E, clamp01, fitTrunk, lerp, sstep } from './rig.js';

const { abs, min, max, sqrt, pow, exp, sin, hypot, PI } = Math, G = (x, s) => exp(-((x / s) ** 2));
// the trunk without its muscles: height, half width, front, back, middle
const TRUNK = [
  [1.452, 0.05, 0.036, 0.042, -0.022], [1.435, 0.082, 0.047, 0.056, -0.022], [1.41, 0.106, 0.064, 0.07, -0.019], [1.375, 0.121, 0.08, 0.082, -0.015], [1.33, 0.13, 0.092, 0.089, -0.011], [1.28, 0.1345, 0.099, 0.09, -0.007],
  [1.23, 0.1325, 0.099, 0.087, -0.004], [1.18, 0.1275, 0.093, 0.082, -0.001], [1.13, 0.1205, 0.086, 0.079, 0], [1.08, 0.1155, 0.082, 0.08, 0], [1.03, 0.1215, 0.084, 0.088, -0.001], [0.98, 0.1335, 0.086, 0.097, -0.004],
  [0.93, 0.142, 0.083, 0.1, -0.008], [0.89, 0.136, 0.073, 0.092, -0.01], [0.855, 0.112, 0.056, 0.07, -0.01], [0.825, 0.07, 0.036, 0.044, -0.008],
].reverse();
const TE = 2.25;
// m: a muscle from a to b. [bone, x, y, z] or [[bone, share], ...]; w: half width, d: half thickness,
// n: which way it is thin, e0 / e1: how thick the ends are (parts of the belly), bow: how far the
// belly stands off the straight line, k: how softly it runs into the others, v: it swells when short, up: only there with the arm lifted
const at = (b, x, y, z) => ({ b: typeof b === 'string' ? [[b, 1]] : b, p: [x, y, z] });
const m = (g, a, b, w, d, n, o = {}) => ({ g, a, b, w, d, n, e0: 0.55, e1: 0.5, bow: 0, k: 0.018, pw: 0.8, ...o });
const F = [0, 0, 1], Bk = [0, 0, -1], O = [1, 0, 0], U = [0, 1, 0];
const PART = [
  // ---- neck and shoulder girdle
  m('n', at('chest', 0, 1.415, -0.0155), at('neck', 0, 1.57, -0.0125), 0.0525, 0.0505, F, { e0: 0.98, e1: 1, pw: 1, k: 0.022 }),
  m('t', at('neck', 0.034, 1.468, -0.034), at('clR', 0.135, 1.421, -0.028), 0.025, 0.017, U, { e0: 0.7, e1: 0.68, k: 0.02, bow: -0.003 }),
  m('t', at('chest', 0.02, 1.37, -0.086), at('clR', 0.128, 1.408, -0.052), 0.05, 0.016, Bk, { e0: 0.7, k: 0.024, bow: 0.008 }),
  m('t', at('chest', 0.02, 1.4045, 0.043), at('clR', 0.132, 1.424, 0.002), 0.0085, 0.0085, F, { e0: 1, e1: 0.9, bow: 0.012, k: 0.011 }),
  m('t', at([['chest', 0.62], ['clR', 0.38]], 0.052, 1.385, -0.084), at([['chest', 0.6], ['clR', 0.4]], 0.086, 1.268, -0.08), 0.036, 0.017, Bk, { e0: 0.8, e1: 0.5, bow: 0.006, k: 0.018 }),
  // ---- the cap of the shoulder
  m('s', at('clR', 0.146, 1.407, -0.012), at('upR', 0.183, 1.245, -0.01), 0.043, 0.031, O, { e0: 0.8, e1: 0.3, bow: 0.007, v: 1, k: 0.016 }),
  m('s', at('clR', 0.116, 1.413, 0.014), at('upR', 0.176, 1.25, 0.002), 0.026, 0.024, F, { e0: 0.6, e1: 0.35, bow: 0.012, v: 1, k: 0.013 }),
  m('s', at('clR', 0.118, 1.4, -0.05), at('upR', 0.176, 1.25, -0.02), 0.027, 0.024, Bk, { e0: 0.6, e1: 0.35, bow: 0.01, v: 1, k: 0.014 }),
  // ---- chest: three fans to the arm
  m('b', at('chest', 0.03, 1.392, 0.052), at('upR', 0.166, 1.31, 0.012), 0.03, 0.017, F, { e0: 0.7, e1: 0.5, bow: 0.012, k: 0.02 }),
  m('b', at('chest', 0.024, 1.335, 0.079), at('upR', 0.166, 1.318, 0.012), 0.038, 0.0175, F, { e0: 0.72, e1: 0.45, bow: 0.019, k: 0.02 }),
  m('b', at('chest', 0.03, 1.29, 0.086), at('upR', 0.164, 1.325, 0.01), 0.03, 0.0135, F, { e0: 0.72, e1: 0.5, bow: 0.021, k: 0.022 }),
  m('b', at('chest', 0.05, 1.272, 0.08), at('chest', 0.108, 1.29, 0.058), 0.026, 0.0125, [0.35, -0.1, 0.93], { e0: 0.7, e1: 0.8, bow: 0.003, k: 0.026 }),
  // ---- back: the broad muscle and the round one behind the armpit
  m('b', at('spine', 0.05, 1.08, -0.066), at('upR', 0.158, 1.315, -0.012), 0.044, 0.022, [0.62, 0, -0.78], { e0: 0.5, e1: 0.6, bow: 0.004, k: 0.036 }),
  m('b', at('chest', 0.075, 1.19, -0.07), at('upR', 0.158, 1.32, -0.014), 0.038, 0.022, [0.7, 0, -0.7], { e0: 0.7, e1: 0.6, bow: 0.001, k: 0.034 }),
  m('b', at('chest', 0.094, 1.262, 0.019), at('upR', 0.15, 1.262, -0.004), 0.046, 0.042, F, { e0: 0.95, e1: 0.68, bow: 0, k: 0.03, up: 1 }),
  m('b', at([['chest', 0.6], ['clR', 0.4]], 0.084, 1.292, -0.082), at('upR', 0.16, 1.325, -0.022), 0.023, 0.018, Bk, { e0: 0.7, e1: 0.6, bow: 0.006, k: 0.016 }),
  m('t', at('hips', 0.03, 0.965, -0.088), at('chest', 0.032, 1.28, -0.082), 0.021, 0.014, Bk, { e0: 0.7, e1: 0.6, bow: -0.004, k: 0.018 }),
  // ---- belly and flanks
  m('t', at('chest', 0.036, 1.29, 0.072), at('hips', 0.022, 0.915, 0.066), 0.034, 0.0125, F, { e0: 0.45, e1: 0.6, bow: 0.001, k: 0.02 }),
  m('t', at('chest', 0.11, 1.25, 0.03), at('hips', 0.108, 0.985, 0.036), 0.046, 0.0135, [0.83, 0, 0.55], { e0: 0.3, e1: 0.75, bow: -0.003, k: 0.026 }),
  // ---- seat and hips
  m('h', at([['hips', 0.75], ['thR', 0.25]], 0.052, 0.95, -0.072), at([['hips', 0.5], ['thR', 0.5]], 0.076, 0.83, -0.062), 0.06, 0.046, Bk, { e0: 0.6, e1: 0.75, bow: 0.012, k: 0.022 }),
  m('h', at('hips', 0.108, 0.99, -0.012), at('thR', 0.124, 0.85, -0.006), 0.046, 0.034, O, { e0: 0.6, e1: 0.75, bow: 0.004, k: 0.026 }),
  m('h', at('hips', 0, 0.875, 0.004), at('hips', 0, 0.832, -0.006), 0.052, 0.05, F, { e0: 0.95, e1: 0.7, k: 0.024 }),
  // ---- thigh
  m('l', at('thR', 0.094, 0.9, -0.002), at('thR', 0.091, 0.49, 0), 0.056, 0.055, F, { e0: 1, e1: 0.76, pw: 1, k: 0.02 }),
  m('l', at('hips', 0.104, 0.915, 0.034), at('thR', 0.092, 0.525, 0.027), 0.04, 0.037, F, { e0: 0.5, e1: 0.5, bow: 0.014, k: 0.018 }),
  m('l', at('thR', 0.126, 0.85, 0.002), at('thR', 0.115, 0.535, 0.016), 0.034, 0.028, O, { e0: 0.6, e1: 0.5, bow: 0.006, k: 0.018 }),
  m('l', at('thR', 0.074, 0.7, 0.022), at('thR', 0.068, 0.51, 0.02), 0.025, 0.026, F, { e0: 0.4, e1: 0.7, bow: 0.004, k: 0.014 }),
  m('l', at('hips', 0.036, 0.845, -0.004), at('thR', 0.066, 0.6, -0.008), 0.044, 0.034, [-1, 0, 0], { e0: 0.8, e1: 0.45, k: 0.022 }),
  m('l', at([['hips', 0.4], ['thR', 0.6]], 0.078, 0.85, -0.042), at('thR', 0.074, 0.485, -0.024), 0.034, 0.033, Bk, { e0: 0.7, e1: 0.4, bow: 0.008, k: 0.018 }),
  m('l', at([['hips', 0.4], ['thR', 0.6]], 0.104, 0.85, -0.042), at('thR', 0.112, 0.485, -0.024), 0.03, 0.031, Bk, { e0: 0.7, e1: 0.4, bow: 0.008, k: 0.018 }),
  // ---- knee
  m('l', at('thR', 0.091, 0.505, 0.002), at('shR', 0.091, 0.445, -0.002), 0.046, 0.043, F, { e0: 0.98, e1: 0.95, k: 0.018 }),
  m('l', at('thR', 0.091, 0.5, 0.036), at('shR', 0.091, 0.462, 0.036), 0.023, 0.015, F, { e0: 0.75, e1: 0.7, k: 0.012 }),
  m('l', at('shR', 0.091, 0.462, 0.034), at('shR', 0.091, 0.415, 0.03), 0.012, 0.011, F, { e0: 0.8, e1: 0.8, k: 0.014 }),
  // ---- lower leg
  m('l', at('shR', 0.09, 0.45, 0.002), at('shR', 0.091, 0.09, -0.006), 0.037, 0.036, F, { e0: 1.05, e1: 0.72, pw: 1.2, k: 0.016 }),
  m('l', at('shR', 0.074, 0.445, -0.024), at('shR', 0.082, 0.215, -0.02), 0.031, 0.032, Bk, { e0: 0.62, e1: 0.22, bow: 0.011, k: 0.013 }),
  m('l', at('shR', 0.109, 0.44, -0.024), at('shR', 0.102, 0.245, -0.02), 0.029, 0.029, Bk, { e0: 0.62, e1: 0.22, bow: 0.009, k: 0.013 }),
  m('l', at('shR', 0.091, 0.32, -0.02), at('shR', 0.091, 0.13, -0.022), 0.03, 0.02, Bk, { e0: 0.8, e1: 0.45, k: 0.016 }),
  m('l', at('shR', 0.104, 0.425, 0.014), at('shR', 0.096, 0.17, 0.008), 0.022, 0.02, F, { e0: 0.6, e1: 0.4, k: 0.013 }),
  m('l', at('shR', 0.091, 0.2, -0.032), at('ftR', 0.091, 0.055, -0.036), 0.012, 0.011, Bk, { e0: 0.9, e1: 1, k: 0.014 }),
  m('l', at('shR', 0.062, 0.09, -0.004), at('shR', 0.12, 0.084, -0.012), 0.013, 0.013, F, { e0: 0.9, e1: 0.9, k: 0.016 }),
  // ---- upper arm
  m('a', at('upR', 0.158, 1.385, -0.01), at('upR', 0.158, 1.11, -0.01), 0.03, 0.03, F, { e0: 1.15, e1: 0.96, pw: 1, k: 0.016 }),
  m('a', at('upR', 0.152, 1.335, 0.006), at('loR', 0.156, 1.088, 0.002), 0.026, 0.026, F, { e0: 0.5, e1: 0.4, bow: 0.006, v: 1, k: 0.013 }),
  m('a', at('upR', 0.146, 1.335, -0.03), at('upR', 0.154, 1.125, -0.03), 0.024, 0.024, Bk, { e0: 0.6, e1: 0.5, bow: 0.005, k: 0.014 }),
  m('a', at('upR', 0.172, 1.31, -0.028), at('upR', 0.167, 1.14, -0.03), 0.019, 0.021, Bk, { e0: 0.5, e1: 0.5, bow: 0.005, k: 0.012 }),
  m('a', at('upR', 0.173, 1.23, -0.006), at('upR', 0.168, 1.105, -0.004), 0.014, 0.014, O, { e0: 0.4, e1: 0.7, k: 0.012 }),
  m('a', at('upR', 0.158, 1.125, -0.012), at('loR', 0.158, 1.085, -0.012), 0.034, 0.03, F, { e0: 0.92, e1: 0.92, k: 0.016 }),
  m('a', at('upR', 0.158, 1.118, -0.034), at('loR', 0.158, 1.092, -0.034), 0.012, 0.01, Bk, { e0: 0.9, e1: 0.8, k: 0.014 }),
  // ---- forearm
  m('a', at('loR', 0.158, 1.1, -0.01), at('loR', 0.158, 0.85, -0.01), 0.0225, 0.026, F, { e0: 1.1, e1: 0.92, pw: 1, k: 0.015 }),
  m('a', at('upR', 0.174, 1.15, 0.0), at('loR', 0.163, 0.93, 0.004), 0.018, 0.018, F, { e0: 0.5, e1: 0.35, bow: 0.004, k: 0.013 }),
  m('a', at('upR', 0.142, 1.112, -0.012), at('loR', 0.15, 0.905, -0.002), 0.021, 0.021, F, { e0: 0.6, e1: 0.35, k: 0.014 }),
  m('a', at('loR', 0.172, 1.092, -0.022), at('loR', 0.163, 0.905, -0.022), 0.018, 0.018, Bk, { e0: 0.7, e1: 0.4, k: 0.013 }),
  m('a', at('loR', 0.171, 0.888, -0.026), at('loR', 0.171, 0.876, -0.026), 0.008, 0.008, F, { e0: 1, e1: 1, k: 0.01 }),
];

const mulP = (M, o, p) => [M[o] * p[0] + M[o + 4] * p[1] + M[o + 8] * p[2] + M[o + 12], M[o + 1] * p[0] + M[o + 5] * p[1] + M[o + 9] * p[2] + M[o + 13], M[o + 2] * p[0] + M[o + 6] * p[1] + M[o + 10] * p[2] + M[o + 14]];
const mulD = (M, o, p) => [M[o] * p[0] + M[o + 4] * p[1] + M[o + 8] * p[2], M[o + 1] * p[0] + M[o + 5] * p[1] + M[o + 9] * p[2], M[o + 2] * p[0] + M[o + 6] * p[1] + M[o + 10] * p[2]];
const len = (a) => hypot(a[0], a[1], a[2]);

const SOFT = { t: 1.9, b: 1.9, s: 1.6, h: 1.5, l: 1.2, a: 1.2, n: 1 };
// how far the arm is lifted, 0 .. 1
const lift = (M) => sstep(0.06, 0.4, 1 - M[BI.upR * 16 + 5]);
// the muscles where the bones are. M: one matrix per bone, from rest to pose
function place(M) {
  const put = (A) => { const r = [0, 0, 0], d = A.p; for (const [b, w] of A.b) { const q = mulP(M, BI[b] * 16, d); for (let i = 0; i < 3; i++) r[i] += q[i] * w; } return r; };
  const L = [], el = lift(M);
  for (const s of PART) {
    if (s.up && el < 0.1) continue;
    const a = put(s.a), b = put(s.b), ax = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = len(ax) || 1e-4, l0 = hypot(...s.a.p.map((v, i) => v - s.b.p[i])) || 1e-4; for (let i = 0; i < 3; i++) ax[i] /= l;
    let n = [0, 0, 0]; for (const e of [s.a, s.b]) for (const [bn, w] of e.b) { const q = mulD(M, BI[bn] * 16, s.n); for (let i = 0; i < 3; i++) n[i] += q[i] * w; }
    let k = n[0] * ax[0] + n[1] * ax[1] + n[2] * ax[2]; n = n.map((v, i) => v - ax[i] * k); k = len(n) || 1; n = n.map((v) => v / k);
    const f = s.up ? 0.55 + 0.45 * el : s.v ? max(0.94, min(1.22, pow(l0 / l, 0.4))) : max(0.88, min(1.1, pow(l0 / l, 0.35))), w = s.w * f, d = s.d * f, mid = [0, 1, 2].map((i) => (a[i] + b[i]) / 2);
    L.push({ g: s.g, a, ax, l, n, sd: [ax[1] * n[2] - ax[2] * n[1], ax[2] * n[0] - ax[0] * n[2], ax[0] * n[1] - ax[1] * n[0]], w, d, e0: s.e0, e1: s.e1, bow: s.bow * f, k: s.k * SOFT[s.g], pw: s.pw, mid, R: l / 2 + max(w, d) + abs(s.bow) });
  }
  return L;
}
function muscle(s, x, y, z) {
  const px = x - s.a[0], py = y - s.a[1], pz = z - s.a[2], h = px * s.ax[0] + py * s.ax[1] + pz * s.ax[2], t = h < 0 ? 0 : h > s.l ? 1 : h / s.l, c = s.e0 + (s.e1 - s.e0) * t, sn = sin(PI * t), f = max(c, c + (1 - c) * (s.pw === 1 ? sn : pow(sn, s.pw))), r = h - t * s.l;
  const u = px * s.sd[0] + py * s.sd[1] + pz * s.sd[2], v = px * s.n[0] + py * s.n[1] + pz * s.n[2] - s.bow * sn, W = s.w * f, D = s.d * f, E = min(W, D), A = u / W, B = v / D, C = r / E, k0 = sqrt(A * A + B * B + C * C), a1 = A / W, b1 = B / D, c1 = C / E, k1 = sqrt(a1 * a1 + b1 * b1 + c1 * c1);
  return k1 < 1e-6 ? -E : (k0 * (k0 - 1)) / k1;
}
const smin = (a, b, k) => { const h = k - abs(a - b); return h > 0 ? min(a, b) - (h * h) / (4 * k) : min(a, b); };
const tq = [0, 0, 0, 0];
function trunkAt(y) { const T = TRUNK; let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], p = T[i - 1] || a, q = T[i + 2] || b, h = b[0] - a[0], t = clamp01((y - a[0]) / h), t2 = t * t, t3 = t2 * t; for (let c = 1; c < 5; c++) { const m0 = ((b[c] - p[c]) / (b[0] - p[0])) * h, m1 = ((q[c] - a[c]) / (q[0] - a[0])) * h; tq[c - 1] = (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b[c] + (t3 - t2) * m1; } return tq; }
function trunk(x, y, z) {
  const lo = TRUNK[0][0], hi = TRUNK[TRUNK.length - 1][0], yy = max(lo, min(hi, y)), [rx, rf, rb, cz] = trunkAt(yy), q = z - cz, rz = q > 0 ? rf : rb, a = abs(x) / rx, b = abs(q) / rz, s = pow(a, TE) + pow(b, TE); if (s < 1e-9) return -min(rx, rz);
  const k0 = pow(s, 1 / TE), c = pow(k0, 1 - TE), gx = (c * pow(a, TE - 1)) / rx, gz = (c * pow(b, TE - 1)) / rz, d = (k0 - 1) / hypot(gx, gz), o = y - yy; return o ? (d > 0 ? hypot(d, o) : max(d, abs(o))) : d;
}

// ---- the whole body in one pose. H: from the pose back to the resting trunk (it stays straight)
class Field {
  constructor(M) { this.L = place(M); this.kA = lerp(0.011, 0.026, lift(M)); this.o = [M[BI.hips * 16 + 12], M[BI.hips * 16 + 13], M[BI.hips * 16 + 14]]; this.G = {}; for (const g of ['t', 'n', 'b', 's', 'a', 'h', 'l']) this.G[g] = this.L.filter((s) => s.g === g); }
  run(L, d, x, y, z) { for (const s of L) { const ex = x - s.mid[0], ey = y - s.mid[1], ez = z - s.mid[2], r = d + s.k + s.R; if (d < 1e8 && r > 0 && ex * ex + ey * ey + ez * ez > r * r) continue; d = d > 1e8 ? muscle(s, x, y, z) : smin(d, muscle(s, x, y, z), s.k); } return d; }
  // the muscles that can matter round a place (the rest would only cost time)
  near(x, y, z, m = 0.065) { const G = {}, on = (s, a) => hypot(a - s.mid[0], y - s.mid[1], z - s.mid[2]) < s.R + s.k + m; for (const g in this.G) G[g] = this.G[g].filter((s) => on(s, abs(x))); G.o = this.G.l.filter((s) => on(s, -abs(x))); return G; }
  // chest, back, belly, seat; x is the right side
  trunk(x, y, z, S = this.G) {
    const o = this.o, X = hypot(x, 0.008), Y = y - o[1], Z = z - o[2]; let d = trunk(X, Y, Z); d = this.run(S.t, d, X, y, z); d = this.run(S.n, d, X, y, z); d = this.run(S.b, d, X, y, z); d = this.run(S.h, d, X, y, z);
    // the lines between the muscles: down the front, down the back, across the belly, the groins
    if (X > 0.07 && Y > 1.1 && Y < 1.33) d -= 0.0004 * sstep(-0.05, -0.01, Z) * sin((Y - (Z + 0.02) * 0.5) * 195) * sstep(0.075, 0.105, X) * sstep(1.13, 1.17, Y) * sstep(1.32, 1.28, Y);
    if (Z > 0) { d += 0.003 * G(X, 0.011) * sstep(1.225, 1.27, Y) * sstep(1.4, 1.37, Y) + 0.002 * G(X, 0.009) * sstep(1.25, 1.22, Y) * sstep(1.0, 1.06, Y); if (X < 0.07) for (const l of [1.176, 1.13, 1.08]) d += 0.0007 * G(Y - l, 0.008) * sstep(0.066, 0.04, X); d += 0.0046 * G(hypot(X, Y - 1.057), 0.0085) + 0.0016 * G((Y - 0.945) - (X - 0.05) * 0.8, 0.016) * sstep(0.03, 0.06, X) * sstep(0.14, 0.1, X) + 0.003 * G(hypot(X, Y - 1.412), 0.015); }
    else d += 0.0055 * G(X, 0.014) * sstep(0.985, 1.05, Y) * sstep(1.41, 1.34, Y) + 0.004 * G(X, 0.01) * sstep(0.955, 0.9, Y);
    return d;
  }
  arm(x, y, z, S = this.G) { return this.run(S.s, this.run(S.a, 1e9, x, y, z), x, y, z); }
  leg(x, y, z, S = this.G) { return this.run(S.l, 1e9, x, y, z); }
  // the arms grow out of the shoulders, the legs out of the hips; elsewhere they only touch them
  arms(x, y, z, S = this.G) { return smin(this.trunk(x, y, z, S), this.arm(abs(x), y, z, S), this.kA); }
  legs(x, y, z, S = this.G) { return smin(smin(this.trunk(x, y, z, S), this.run(S.l, 1e9, abs(x), y, z), 0.022), this.run(S.o || S.l, 1e9, -abs(x), y, z), 0.02); }
}

// ---- one closed skin out of trunk, arms, neck and legs: what overlaps is cut away and the edges are
// sewn together. m: what buildBody made; returns the same with other triangles and some more points
const Q5 = (v) => Math.round(v * 2e4), pkey = (P, i) => `${Q5(P[i * 3])},${Q5(P[i * 3 + 1])},${Q5(P[i * 3 + 2])}`;
export function sew(b) {
  const P = b.pos, n = b.n, T = b.idx, Z = ZONE, up = new Int32Array(n), K = new Map(); for (let i = 0; i < n; i++) up[i] = i; const root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, join = (i, j) => { up[root(i)] = root(j); };
  const id = new Int32Array(n); for (let i = 0; i < n; i++) { const k = (b.part[i] === Z.foot || b.part[i] === Z.hand ? 'x' : '') + pkey(P, i), o = K.get(k); if (o === undefined) { K.set(k, i); id[i] = i; } else { id[i] = o; join(i, o); } }
  for (let t = 0; t < T.length; t += 3) { join(T[t], T[t + 1]); join(T[t], T[t + 2]); }
  const of = (z, f = () => true) => { for (let i = 0; i < n; i++) if (b.part[i] === z && f(P[i * 3])) return root(i); return -1; }, C = { trunk: of(Z.yoke), neck: of(Z.neck), legs: of(Z.leg1), R: of(Z.arm1, (x) => x > 0), L: of(Z.arm1, (x) => x < 0) };
  const hole = (i) => { const x = abs(P[i * 3]), y = P[i * 3 + 1], z = P[i * 3 + 2]; return x > 0.092 && ((y - 1.386) / 0.058) ** 2 + ((z + 0.012) / 0.054) ** 2 < 1; }, inner = (i) => { const x = abs(P[i * 3]), y = P[i * 3 + 1], z = P[i * 3 + 2]; return y < 1.3 || trunk(x, y, z) > 0.002; }, keep = [];
  for (let t = 0; t < T.length; t += 3) { const c = root(T[t]); let ok = true; for (let q = 0; q < 3 && ok; q++) { const i = T[t + q], y = P[i * 3 + 1]; if (c === C.trunk) ok = !hole(i) && y > 1.006 && y < (abs(P[i * 3]) < 0.07 ? 1.45 : 1.463); else if (c === C.neck && b.part[i] === Z.neck) ok = y > 1.464; else if (c === C.R || c === C.L) ok = inner(i); } if (ok) keep.push(T[t], T[t + 1], T[t + 2]); }
  // the open edges, in rings
  const E = new Map(); for (let t = 0; t < keep.length; t += 3) for (let q = 0; q < 3; q++) { const u = id[keep[t + q]], v = id[keep[t + (q + 1) % 3]]; if (u === v) continue; const k = u < v ? u * 1e5 + v : v * 1e5 + u; if (E.has(k)) E.set(k, null); else E.set(k, [u, v]); }
  const next = new Map(); for (const e of E.values()) if (e) next.set(e[0], e[1]); const rings = [], seen = new Set(); for (const s of next.keys()) { if (seen.has(s)) continue; const r = []; let i = s; while (i !== undefined && !seen.has(i)) { seen.add(i); r.push(i); i = next.get(i); } if (r.length > 7) { const m = [0, 0, 0]; for (const j of r) for (let q = 0; q < 3; q++) m[q] += P[j * 3 + q] / r.length; rings.push({ r, m, c: root(r[0]) }); } }
  const pick = (c, f) => rings.filter((o) => (c < 0 ? o.c !== C.trunk : o.c === c) && f(o.m)).sort((u, v) => v.r.length - u.r.length)[0], O = { pos: Array.from(P), nor: Array.from(b.nor), uv: Array.from(b.uv), si: Array.from(b.si), sw: Array.from(b.sw), ao: Array.from(b.ao), part: Array.from(b.part), lo: Array.from(b.lo) }; let N = n;
  // where a point lies in the picture of the trunk
  const q = [], place = (i) => { const y = P[i * 3 + 1]; TORSO[0](max(0.86, y), q); const r = fitTrunk(0, [q[1], y, 0]), f = fitTrunk(0, [0, y, q[4] + q[2]])[2], k = fitTrunk(0, [0, y, q[4] - q[3]])[2], c = fitTrunk(0, [0, y, q[4]])[2], e = (y > 1.44 ? lerp(TORSO_E, 2, sstep(1.44, 1.47, y)) : TORSO_E) / 2, x = P[i * 3], z = P[i * 3 + 2] - c, a = Math.atan2(Math.sign(x) * pow(abs(x) / r[0], e), Math.sign(z) * pow(abs(z) / (z > 0 ? f - c : c - k), e)); return [0.5 * (a / TAU + 0.5), 0.5 * clamp01((1.5 - y) / 0.75)]; };
  const seams = [], stitch = (A, B, z) => {
    if (!A || !B) return false; const D = (i, j) => hypot(P[i * 3] - P[j * 3], P[i * 3 + 1] - P[j * 3 + 1], P[i * 3 + 2] - P[j * 3 + 2]), a = A.r;
    // of all ways to walk both rings together the one with the shortest edges, and the right way round
    const walk = (c) => {
      let s = 0, d0 = 9; for (let q = 0; q < c.length; q++) { const d = D(a[0], c[q]); if (d < d0) { d0 = d; s = q; } } const n1 = a.length, n2 = c.length, w = n2 + 1, C0 = new Float64Array((n1 + 1) * w), at_ = (q) => a[q % n1], ct = (q) => c[(s + q) % n2], F = [];
      for (let i = 0; i <= n1; i++) for (let j = 0; j <= n2; j++) if (i || j) C0[i * w + j] = D(at_(i), ct(j)) + min(i ? C0[(i - 1) * w + j] : 1e9, j ? C0[i * w + j - 1] : 1e9);
      for (let i = n1, j = n2; i || j;) { if (i && (!j || C0[(i - 1) * w + j] < C0[i * w + j - 1])) { F.push([at_(i), at_(i - 1), ct(j)]); i--; } else { F.push([ct(j - 1), ct(j), at_(i)]); j--; } } return { F, sum: C0[n1 * w + n2] };
    };
    const f1 = walk(B.r.slice().reverse()), f2 = walk(B.r), F = (f1.sum <= f2.sum ? f1 : f2).F; seams.push(f1.sum.toFixed(2) + '/' + f2.sum.toFixed(2));
    for (const f of F) { const U = f.map(place); for (let k = 1; k < 3; k++) if (abs(U[k][0] - U[0][0]) > 0.25) U[k][0] += U[k][0] < U[0][0] ? 0.5 : -0.5; const w = max(...U.map((u) => u[0])) > 0.5 ? max(0, min(...U.map((u) => u[0])) - 0.44) && 0 : 0; f.forEach((v, k) => { for (let e = 0; e < 3; e++) { O.pos.push(P[v * 3 + e]); O.nor.push(b.nor[v * 3 + e]); } O.uv.push(min(0.5, max(0, U[k][0] - w)), U[k][1]); for (let e = 0; e < 4; e++) { O.si.push(b.si[v * 4 + e]); O.sw.push(b.sw[v * 4 + e]); } O.ao.push(b.ao[v]); O.part.push(z); O.lo.push(b.lo[v]); keep.push(N++); }); } return true;
  };
  // (the legs keep off the edge of their picture, or the skin beside it would shine through)
  const inset = (i) => { const leg = i < n && ((b.part[i] >= Z.leg1 && b.part[i] <= Z.leg5) || (b.part[i] >= Z.yoke && b.part[i] <= Z.pelvis && root(i) !== C.trunk)); if (leg) O.uv[i * 2] = 0.504 + (O.uv[i * 2] - 0.5) * 0.984; else if (O.part[i] >= Z.yoke && O.part[i] <= Z.pelvis) O.uv[i * 2] = 0.003 + O.uv[i * 2] * 0.988; };
  const ok = [stitch(pick(C.trunk, (m) => m[0] > 0.05), pick(C.R, (m) => m[1] > 1.3), Z.yoke), stitch(pick(C.trunk, (m) => m[0] < -0.05), pick(C.L, (m) => m[1] > 1.3), Z.yoke), stitch(pick(C.trunk, (m) => abs(m[0]) < 0.03 && m[1] > 1.4), pick(C.neck, (m) => m[1] < 1.53), Z.yoke), stitch(pick(C.trunk, (m) => abs(m[0]) < 0.03 && m[1] < 1.1), pick(-1, (m) => abs(m[0]) < 0.03 && m[1] > 0.95 && m[1] < 1.1), Z.pelvis)];
  for (let i = 0; i < N; i++) inset(i);
  for (let i = 0; i < N; i++) if (O.part[i] >= Z.yoke && O.part[i] <= Z.pelvis) O.lo[i] = min(O.lo[i], 0.009);
  const fl = (a) => Float32Array.from(a), out = { ...b, n: N, idx: Uint32Array.from(keep), pos: fl(O.pos), nor: fl(O.nor), uv: fl(O.uv), si: Uint16Array.from(O.si), sw: fl(O.sw), ao: fl(O.ao), part: Uint8Array.from(O.part), lo: fl(O.lo), sewn: ok, seams, rings: rings.map((o) => [Object.keys(C).find((k) => C[k] === o.c) || '?', o.r.length, ...o.m.map((v) => +v.toFixed(3))].join(' ')) };
  if (b.morph) { out.morph = {}; for (const k in b.morph) { const a = b.morph[k], c = new Float32Array(N * 3); if (a) c.set(a); out.morph[k] = c; } } return out;
}

const REST = new Float32Array(BONES.length * 16); for (let i = 0; i < BONES.length; i++) REST[i * 16] = REST[i * 16 + 5] = REST[i * 16 + 10] = REST[i * 16 + 15] = 1;
// How the skin lies. body: what buildBody made, M: the bones' matrices of a pose that is the same on
// both sides
export function sculpt(body, M = REST) {
  const n = body.n, P = body.pos, N = body.nor, Q = body.part, Z = ZONE, f = new Field(M), W = new Float32Array(n * 3), B = new Float32Array(n * 12), pos = Float32Array.from(P), nor = Float32Array.from(N), ao = Float32Array.from(body.ao);
  // ---- one point per place (the seams of the pictures are doubled)
  const key = new Map(), id = new Int32Array(n).fill(-1), rep = [], K = [], A = [];
  for (let i = 0; i < n; i++) {
    const z = Q[i], y = P[i * 3 + 1], ar = z >= Z.arm1 && z <= Z.arm4, lg = z >= Z.leg1 && z <= Z.leg5, tr = z >= Z.yoke && z <= Z.pelvis, nk = z === Z.neck; if (!ar && !lg && !tr && !nk) continue;
    const kind = ar ? 1 : lg ? 2 : tr ? 3 : 4, a = ar ? sstep(0.872, 0.905, y) : lg ? sstep(0.1, 0.15, y) : nk ? 0 : 1; if (a <= 0 && !(nk && y < 1.503)) continue;
    const k = pkey(P, i); let j = key.get(k); if (j === undefined) { j = rep.length; key.set(k, j); rep.push(i); K.push(kind); A.push(a); } id[i] = j;
  }
  const m_ = rep.length, X = new Float32Array(m_ * 3), D = new Float32Array(m_ * 3), hid = new Uint8Array(m_), nb = Array.from({ length: m_ }, () => []), edge = new Map();
  // ---- where the bones alone would take it
  const mat = (i) => { const o = i * 12; for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) { let v = 0; for (let q = 0; q < 4; q++) { const w = body.sw[i * 4 + q]; if (w) v += w * M[body.si[i * 4 + q] * 16 + c * 4 + r]; } B[o + c * 3 + r] = v; } };
  for (let i = 0; i < n; i++) if (id[i] >= 0) mat(i);
  for (let j = 0; j < m_; j++) { const i = rep[j], o = i * 12, x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; for (let r = 0; r < 3; r++) X[j * 3 + r] = B[o + r] * x + B[o + 3 + r] * y + B[o + 6 + r] * z + B[o + 9 + r]; }
  for (let t = 0; t < body.idx.length; t += 3) { const a = [id[body.idx[t]], id[body.idx[t + 1]], id[body.idx[t + 2]]]; for (let q = 0; q < 3; q++) { const u = a[q], v = a[(q + 1) % 3]; if (u < 0 || v < 0 || u === v) { if (u >= 0) hid[u] |= 2; if (v >= 0) hid[v] |= 2; continue; } const e = u < v ? u * 65536 + v : v * 65536 + u, c = (edge.get(e) || 0) + 1; edge.set(e, c); if (c === 1) { nb[u].push(v); nb[v].push(u); } } }
  for (let j = 0; j < m_; j++) if (!(A[j] > 0)) hid[j] = 4;
  for (const [e, c] of edge) if (c === 1) { hid[Math.floor(e / 65536)] |= 2; hid[e % 65536] |= 2; }
  // ---- which part of the field a point listens to
  const cells = new Map(), fld = (j) => { const i = rep[j], y = P[i * 3 + 1], s = P[i * 3] < 0 ? -1 : 1, k = K[j], cx = Math.round(X[j * 3] * 40), cy = Math.round(X[j * 3 + 1] * 40), cz = Math.round(X[j * 3 + 2] * 40), ck = cx + cy * 1000 + cz * 1e6; let S = cells.get(ck); if (!S) cells.set(ck, S = f.near(cx / 40, cy / 40, cz / 40));
    if (k === 1) { const t = sstep(1.235, 1.3, y); if (t <= 0) return (a, b, c) => f.arm(a * s, b, c, S); if (t >= 1) return (a, b, c) => f.arms(a, b, c, S); return (a, b, c) => { const d = f.arm(a * s, b, c, S); return lerp(d, min(d, f.arms(a, b, c, S)), t); }; }
    if (k === 2 || (k === 3 && y < 0.9)) { const t = sstep(0.7, 0.8, y); if (t <= 0) return (a, b, c) => f.leg(a * s, b, c, S); if (t >= 1) return (a, b, c) => f.legs(a, b, c, S); return (a, b, c) => lerp(f.leg(a * s, b, c, S), f.legs(a, b, c, S), t); }
    const t = sstep(1.2, 1.28, y); return t >= 1 ? (a, b, c) => f.arms(a, b, c, S) : t <= 0 ? (a, b, c) => f.legs(a, b, c, S) : (a, b, c) => { const d = f.trunk(a, b, c, S); return lerp(d, f.arms(a, b, c, S), t); };
  };
  const g = [0, 0, 0, 0], grad = (F, x, y, z) => { const h = 0.0012, a = F(x + h, y - h, z - h), b = F(x - h, y - h, z + h), c = F(x - h, y + h, z - h), d = F(x + h, y + h, z + h); g[0] = (a - b - c + d) / (4 * h); g[1] = (-a - b + c + d) / (4 * h); g[2] = (-a + b - c + d) / (4 * h); g[3] = (a + b + c + d) / 4; return g; };
  const FF = new Array(m_), mir = new Map(), on = [];
  // (the left side is the mirror of the right one)
  for (let j = 0; j < m_; j++) { const i = rep[j], x = Math.round(P[i * 3] * 5e3), k = `${Math.round(P[i * 3 + 1] * 5e3)},${Math.round(P[i * 3 + 2] * 5e3)},`; if (x >= 0) mir.set(k + x, j); }
  const twin = new Int32Array(m_).fill(-1); for (let j = 0; j < m_; j++) { const i = rep[j], x = Math.round(P[i * 3] * 5e3); if (!nb[j].length) continue; /* (cut away while sewing) */ if (x >= 0) { on.push(j); continue; } const k = `${Math.round(P[i * 3 + 1] * 5e3)},${Math.round(P[i * 3 + 2] * 5e3)},`, o = mir.get(k + -x); if (o === undefined || (hid[o] ^ hid[j]) & 1) on.push(j); else twin[j] = o; }
  const pull = (j, steps) => { const F = FF[j]; let x = X[j * 3], y = X[j * 3 + 1], z = X[j * 3 + 2]; for (let q = 0; q < steps; q++) { grad(F, x, y, z); const l = g[0] * g[0] + g[1] * g[1] + g[2] * g[2]; if (l < 1e-4) break; let s = g[3] / max(0.25, l); const L = sqrt(l) * abs(s); if (L > 0.02) s *= 0.02 / L; x -= g[0] * s; y -= g[1] * s; z -= g[2] * s; if (L < 2e-4) break; } X[j * 3] = x; X[j * 3 + 1] = y; X[j * 3 + 2] = z; };
  const both = () => { for (let j = 0; j < m_; j++) if (twin[j] >= 0) { const o = twin[j]; X[j * 3] = 2 * f.o[0] - X[o * 3]; X[j * 3 + 1] = X[o * 3 + 1]; X[j * 3 + 2] = X[o * 3 + 2]; } };
  // ---- shrunk on from a little outside: smoothed, blown up, then drawn in step by step
  const relax = (e, step) => { const Y = X.slice(); for (const j of on) { if (hid[j] & 4) continue; if (hid[j] & 2) { if (step) pull(j, step); continue; } const L = nb[j], c = L.length; let x = 0, y = 0, z = 0; for (const o of L) { x += Y[o * 3]; y += Y[o * 3 + 1]; z += Y[o * 3 + 2]; } X[j * 3] += (x / c - Y[j * 3]) * e; X[j * 3 + 1] += (y / c - Y[j * 3 + 1]) * e * hold[j]; X[j * 3 + 2] += (z / c - Y[j * 3 + 2]) * e; if (abs(P[rep[j] * 3]) < 1e-4) X[j * 3] = Y[j * 3]; if (step) pull(j, step); } both(); };
  const hold = new Float32Array(m_).fill(1), sh = []; for (const j of on) { const i = rep[j], x = abs(P[i * 3]), y = P[i * 3 + 1], z = P[i * 3 + 2]; if (K[j] === 2 || K[j] === 3) hold[j] = 1 - G(y - 1.0, 0.05); if (hypot(x - 0.128, y - 1.37, z + 0.01) < 0.085 && !(hid[j] & 6)) sh.push(j); FF[j] = fld(j); }
  both(); for (let r = 0; r < 6; r++) relax(0.5, 0);
  for (let r = 0; r < 40; r++) { for (const j of sh) { const L = nb[j]; let x = 0, y = 0, z = 0; for (const o of L) { x += X[o * 3]; y += X[o * 3 + 1]; z += X[o * 3 + 2]; } X[j * 3] += (x / L.length - X[j * 3]) * 0.6; X[j * 3 + 1] += (y / L.length - X[j * 3 + 1]) * 0.6; X[j * 3 + 2] += (z / L.length - X[j * 3 + 2]) * 0.6; } } both();
  const facing = () => { const Y = new Float32Array(m_ * 3); for (let t = 0; t < body.idx.length; t += 3) { const u = id[body.idx[t]], v = id[body.idx[t + 1]], w = id[body.idx[t + 2]]; if (u < 0 || v < 0 || w < 0) continue; const ax = X[v * 3] - X[u * 3], ay = X[v * 3 + 1] - X[u * 3 + 1], az = X[v * 3 + 2] - X[u * 3 + 2], bx = X[w * 3] - X[u * 3], by = X[w * 3 + 1] - X[u * 3 + 1], bz = X[w * 3 + 2] - X[u * 3 + 2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; for (const q of [u, v, w]) { Y[q * 3] += nx; Y[q * 3 + 1] += ny; Y[q * 3 + 2] += nz; } } for (let j = 0; j < m_; j++) { const l = hypot(Y[j * 3], Y[j * 3 + 1], Y[j * 3 + 2]) || 1; Y[j * 3] /= l; Y[j * 3 + 1] /= l; Y[j * 3 + 2] /= l; } return Y; };
  { const Y = facing(); for (const j of on) if (!(hid[j] & 6)) { const e = K[j] === 3 ? 0.022 : 0.012; for (let q = 0; q < 3; q++) if (q || abs(P[rep[j] * 3]) > 1e-4) X[j * 3 + q] += Y[j * 3 + q] * e; } both(); }
  for (let r = 0; r < 13; r++) relax(r < 10 ? 0.45 : 0.25, r & 1 ? 0 : 1); for (const j of on) if (!(hid[j] & 4)) pull(j, 2);
  // the neck stays what it was: the skin of the shoulders is drawn up to it
  const nk = []; for (let j = 0; j < m_; j++) if (K[j] === 4) nk.push(j); const nd = new Float32Array(m_).fill(1), nl = [];
  for (const j of on) if (K[j] === 3 && P[rep[j] * 3 + 1] > 1.4) { let d = 9; for (const o of nk) d = min(d, hypot(X[j * 3] - X[o * 3], X[j * 3 + 1] - X[o * 3 + 1], X[j * 3 + 2] - X[o * 3 + 2])); nd[j] = d / 0.036; if (d < 0.036) nl.push(j); } both();
  for (let r = 0; r < 40; r++) { for (const j of nl) { const L = nb[j], c = L.length, e = 0.6 * sstep(1, 0.5, nd[j]); let x = 0, y = 0, z = 0; for (const o of L) { x += X[o * 3]; y += X[o * 3 + 1]; z += X[o * 3 + 2]; } if (abs(P[rep[j] * 3]) > 1e-4) X[j * 3] += (x / c - X[j * 3]) * e; X[j * 3 + 1] += (y / c - X[j * 3 + 1]) * e; X[j * 3 + 2] += (z / c - X[j * 3 + 2]) * e; } if (r % 4 === 3) both(); }
  // ---- which way it faces, and how much light gets there
  const S = new Float32Array(m_); for (const j of on) { if (hid[j] & 1) continue; const F = FF[j], x = X[j * 3], y = X[j * 3 + 1], z = X[j * 3 + 2]; grad(F, x, y, z); const l = len(g) || 1, a = g[0] / l, b = g[1] / l, c = g[2] / l; D[j * 3] = a; D[j * 3 + 1] = b; D[j * 3 + 2] = c; const all = (h) => { const u = x + a * h, v = y + b * h, w = z + c * h; return K[j] === 2 ? f.legs(u, v, w) : f.arms(u, v, w); }; const h1 = 0.012, h2 = 0.045; S[j] = clamp01(1 - 0.5 * clamp01(1 - all(h1) / h1) - 0.5 * clamp01(1 - all(h2) / h2)); }
  { const Y = facing(); for (const j of nl) { const e = sstep(1.05, 0.6, nd[j]); for (let q = 0; q < 3; q++) D[j * 3 + q] = lerp(D[j * 3 + q], Y[j * 3 + q], e); } }
  for (let j = 0; j < m_; j++) if (twin[j] >= 0) { const o = twin[j]; D[j * 3] = -D[o * 3]; D[j * 3 + 1] = D[o * 3 + 1]; D[j * 3 + 2] = D[o * 3 + 2]; S[j] = S[o]; }
  // ---- and back to the resting body, so that the bones carry it from there
  for (let i = 0; i < n; i++) {
    const j = id[i]; if (j < 0) continue; const o = i * 12, a = B[o], b = B[o + 3], c = B[o + 6], d = B[o + 1], e = B[o + 4], k = B[o + 7], p = B[o + 2], q = B[o + 5], r = B[o + 8], det = a * (e * r - k * q) - b * (d * r - k * p) + c * (d * q - e * p); if (abs(det) < 0.05) continue; const v = 1 / det;
    if (hid[j] & 1) { pos[i * 3] = P[i * 3] * 0.72; pos[i * 3 + 2] = -0.01 + (P[i * 3 + 2] + 0.01) * 0.72; continue; }
    const x = X[j * 3] - B[o + 9], y = X[j * 3 + 1] - B[o + 10], z = X[j * 3 + 2] - B[o + 11], R = [((e * r - k * q) * x + (c * q - b * r) * y + (b * k - c * e) * z) * v, ((k * p - d * r) * x + (a * r - c * p) * y + (c * d - a * k) * z) * v, ((d * q - e * p) * x + (b * p - a * q) * y + (a * e - b * d) * z) * v];
    let t = A[j]; const dx = R[0] - P[i * 3], dy = R[1] - P[i * 3 + 1], dz = R[2] - P[i * 3 + 2];
    pos[i * 3] = P[i * 3] + dx * t; pos[i * 3 + 1] = P[i * 3 + 1] + dy * t; pos[i * 3 + 2] = P[i * 3 + 2] + dz * t;
    const u = D[j * 3], w = D[j * 3 + 1], h = D[j * 3 + 2], nx = a * u + d * w + p * h, ny = b * u + e * w + q * h, nz = c * u + k * w + r * h, l = hypot(nx, ny, nz) || 1, T = t; let vx = lerp(N[i * 3], nx / l, T), vy = lerp(N[i * 3 + 1], ny / l, T), vz = lerp(N[i * 3 + 2], nz / l, T); const L = hypot(vx, vy, vz) || 1; nor[i * 3] = vx / L; nor[i * 3 + 1] = vy / L; nor[i * 3 + 2] = vz / L;
    ao[i] = lerp(body.ao[i], 0.5 + 0.5 * S[j], T);
  }
  return { pos, nor, ao };
}

// Bare skin over a joint belongs to both bones: round the shoulder and the armpit the pull of chest,
// collar bone and arm runs smoothly from one to the other. (Under a shirt the skin keeps the plain
// weights, which the cloth has too.)
export function soften(body) {
  const n = body.n, P = body.pos, key = new Map(), id = new Int32Array(n), rep = [], NB = 12, bones = ['hips', 'spine', 'chest', 'neck', 'head', 'clL', 'clR', 'upL', 'upR', 'loL', 'loR', 'handL'].map((b) => BI[b]), at_ = new Map(bones.map((b, i) => [b, i]));
  for (let i = 0; i < n; i++) { const k = pkey(P, i); let j = key.get(k); if (j === undefined) { j = rep.length; key.set(k, j); rep.push(i); } id[i] = j; }
  const e = rep.map((i) => { const d = hypot(abs(P[i * 3]) - 0.13, (P[i * 3 + 1] - 1.31) * 0.95, P[i * 3 + 2] + 0.01) / 0.125, z = body.part[i]; return (z >= ZONE.arm1 && z <= ZONE.arm4) || (z >= ZONE.yoke && z <= ZONE.pelvis) ? 0.55 * sstep(1, 0.6, d) : 0; }), nb = rep.map(() => new Set()), W = new Float32Array(rep.length * NB), on = [];
  for (let t = 0; t < body.idx.length; t += 3) for (let q = 0; q < 3; q++) { const a = id[body.idx[t + q]], b = id[body.idx[t + (q + 1) % 3]]; if (a !== b && (e[a] || e[b])) { nb[a].add(b); nb[b].add(a); } }
  rep.forEach((i, j) => { for (let q = 0; q < 4; q++) { const w = body.sw[i * 4 + q], k = at_.get(body.si[i * 4 + q]); if (w && k !== undefined) W[j * NB + k] += w; } if (e[j] > 0 && nb[j].size) on.push(j); });
  for (let r = 0; r < 26; r++) for (const j of on) { const L = nb[j]; for (let k = 0; k < NB; k++) { let v = 0; for (const o of L) v += W[o * NB + k]; W[j * NB + k] += (v / L.size - W[j * NB + k]) * e[j]; } }
  const si = Uint16Array.from(body.si), sw = Float32Array.from(body.sw), hot = new Uint8Array(rep.length); for (const j of on) hot[j] = 1;
  for (let i = 0; i < n; i++) { const j = id[i]; if (!hot[j]) continue; const L = []; let u = 0; for (let k = 0; k < NB; k++) if (W[j * NB + k] > 0.002) L.push([W[j * NB + k], bones[k]]); L.sort((a, b) => b[0] - a[0]); L.length = min(4, L.length); for (const [w] of L) u += w; for (let q = 0; q < 4; q++) { si[i * 4 + q] = L[q] ? L[q][1] : 0; sw[i * 4 + q] = L[q] ? L[q][0] / u : 0; } }
  return { si, sw };
}

// The resting body under what is worn: where there is cloth it keeps to the plain shape the clothes are
// cut for (a few millimetres more at most), so that nothing pokes through; what is bare is as it is.
export function dressed(b, wear) {
  const top = !!(wear.top || wear.outer), low = !!wear.bottom, sleeve = !!wear.arms, feet = !!(wear.shoes || wear.legs); if (!top && !low && !sleeve && !feet) return b.rest;
  const Z = ZONE, n = b.n, p0 = b.plain, p1 = b.rest, { si, sw } = top ? p0 : p1, pos = Float32Array.from(p1.pos), nor = Float32Array.from(p1.nor), ao = Float32Array.from(p1.ao), P = p0.pos, N = p0.nor;
  for (let i = 0; i < n; i++) {
    const z = b.part[i], y = P[i * 3 + 1], arm = z >= Z.arm1 && z <= Z.arm4, leg = z >= Z.leg1 && z <= Z.leg5; let c = 1; if (!arm && !leg && !(z >= Z.yoke && z <= Z.pelvis)) continue;
    if (arm) { if (sleeve) c = 0.001; else if (top) c = lerp(0.0015, 0.008, sstep(1.15, 1.07, y)); } else { if (top && !leg) c = 0.004; if (low) { const q = leg && y < 0.5 ? lerp(0.0005, 0.006, sstep(0.48, 0.42, y)) : y < 1.2 ? 0.0005 + 0.026 * sstep(1.02, 1.2, y) : 1; c = min(c, q); } if (feet && y < 0.42) c = min(c, lerp(0.0005, 0.006, sstep(0.3, 0.42, y))); }
    if (c >= 1) continue; const dx = pos[i * 3] - P[i * 3], dy = pos[i * 3 + 1] - y, dz = pos[i * 3 + 2] - P[i * 3 + 2], o = dx * N[i * 3] + dy * N[i * 3 + 1] + dz * N[i * 3 + 2]; if (o <= c) continue; const t = c / o;
    pos[i * 3] = P[i * 3] + dx * t; pos[i * 3 + 1] = y + dy * t; pos[i * 3 + 2] = P[i * 3 + 2] + dz * t; let l = 0; for (let k = 0; k < 3; k++) { const v = (nor[i * 3 + k] = lerp(N[i * 3 + k], nor[i * 3 + k], t)); l += v * v; } l = sqrt(l) || 1; for (let k = 0; k < 3; k++) nor[i * 3 + k] /= l; ao[i] = lerp(p0.ao[i], ao[i], t);
  }
  return { pos, nor, ao, si, sw };
}
