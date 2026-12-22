// The two default bodies, a man and a woman, in a plain underlayer: head, neck, torso, arms with
// hands, hips, legs and feet. Everything that people wear is a separate layer on top.
import { Mesher, mix, norm, cross, sub } from './mesh.js';
import { TAU, clamp01, lerp, sstep, table, ringPt } from './rig.js';
import { ZONE, torso, arm, legs, hand, upper, rows } from './surf.js';

// ---------------------------------------------------------------- the head
// rings from the crown to the jaw: y, centre z, half width, front, back
export const HEAD = [table([
  [1.737, -0.018, 0.01, 0.012, 0.014], [1.733, -0.018, 0.032, 0.036, 0.042], [1.722, -0.017, 0.0505, 0.057, 0.067], [1.702, -0.015, 0.0628, 0.074, 0.0855], [1.676, -0.012, 0.0688, 0.084, 0.0955],
  [1.648, -0.009, 0.07, 0.0875, 0.0975], [1.622, -0.007, 0.0686, 0.0855, 0.0935], [1.6, -0.004, 0.066, 0.084, 0.085], [1.58, 0, 0.0628, 0.0825, 0.0735], [1.562, 0.006, 0.0582, 0.0788, 0.062],
  [1.545, 0.0125, 0.0526, 0.0735, 0.052], [1.532, 0.018, 0.0458, 0.068, 0.046], [1.522, 0.0225, 0.0375, 0.0605, 0.041], [1.515, 0.025, 0.027, 0.049, 0.036], [1.511, 0.026, 0.012, 0.026, 0.026],
]), table([
  [1.732, -0.018, 0.01, 0.012, 0.014], [1.728, -0.018, 0.032, 0.036, 0.042], [1.717, -0.017, 0.0498, 0.0565, 0.066], [1.697, -0.015, 0.0618, 0.0735, 0.0845], [1.671, -0.012, 0.0675, 0.0835, 0.094],
  [1.645, -0.009, 0.068, 0.0862, 0.095], [1.62, -0.007, 0.0665, 0.084, 0.0905], [1.6, -0.004, 0.0635, 0.0822, 0.081], [1.581, 0.0005, 0.0594, 0.0802, 0.069], [1.565, 0.0065, 0.0538, 0.0758, 0.058],
  [1.55, 0.0135, 0.0472, 0.07, 0.0485], [1.538, 0.0195, 0.0392, 0.0638, 0.042], [1.5285, 0.024, 0.0302, 0.0562, 0.037], [1.522, 0.0265, 0.0205, 0.0445, 0.032], [1.5185, 0.027, 0.009, 0.023, 0.024],
])];
// how round the front is at each height: the brow is broad, the mouth and chin come to a point
const ROUND = table([[1.7, 2.12], [1.645, 2.22], [1.6, 2.1], [1.565, 2], [1.53, 1.95], [1.51, 2]]);
const g = (v, c, s) => Math.exp(-(((v - c) / s) ** 2));
// the heights of the features (the painter uses the same): eyes, tip and foot of the nose, the
// line between the lips, chin; ex: the middle of the eye, sideways
export const FEAT = [
  { eye: 1.6195, ex: 0.031, tip: 1.5885, base: 1.5775, mouth: 1.5588, chin: 1.525 },
  { eye: 1.6178, ex: 0.0307, tip: 1.5905, base: 1.58, mouth: 1.562, chin: 1.5325 },
];
const RIDGE = table([[46, 0], [38, 0.03], [30, 0.2], [20, 0.52], [10, 0.86], [3, 1.02], [0, 1.04], [-4, 0.86], [-8, 0.42], [-11.5, 0.08], [-15, 0]]);
const rq = [], eq = [];
// what the features add in front of the plain egg (x = sideways from the middle)
function face(sex, x, y) {
  const X = Math.abs(x), F = FEAT[sex], w = sex ? 1 : 0, Y = (y - F.tip) * 1000;
  let d = 0;
  // the nose: a ridge that grows down to the tip, turns under, with wings at its sides
  if (Y < 46 && Y > -15) {
    const h = RIDGE(Y, rq)[1], t = clamp01((40 - Y) / 40), b = lerp(0.0062, w ? 0.0078 : 0.009, t * t);
    d += (w ? 0.0158 : 0.0188) * h * Math.exp(-Math.pow(X / b, 2.2));
    d += (w ? 0.0048 : 0.0062) * g(X, w ? 0.0102 : 0.0118, 0.0046) * g(Y, -4.2, 5.2);
  }
  // eyes: hollow, the ball under the lids, the corner by the nose; brow
  d -= (w ? 0.006 : 0.0072) * g(X, F.ex * 0.96, 0.0165) * g(y, F.eye + 0.0025, 0.0115);
  d += 0.0052 * g(X, F.ex + 0.0008, 0.0118) * g(y, F.eye + 0.0006, 0.0072);
  d -= 0.0026 * g(X, 0.0145, 0.0052) * g(y, F.eye + 0.003, 0.0085);
  d += (w ? 0.0008 : 0.0034) * g(y, F.eye + 0.021, 0.0075) * g(X, 0.024, 0.024);
  // cheek bones, the hollow below them, the muzzle
  d += (w ? 0.0032 : 0.0028) * g(X, 0.045, 0.016) * g(y, 1.6005, 0.0125);
  d -= (w ? 0.0016 : 0.0026) * g(X, 0.041, 0.013) * g(y, 1.571, 0.0135);
  d += 0.0022 * g(X, 0, 0.019) * g(y, F.mouth + 0.004, 0.0145);
  // lips: two cushions with the line between them, the groove above, the dip below, the corners
  const M = (y - F.mouth) * 1000, lw = Math.exp(-Math.pow(X / (w ? 0.0155 : 0.0165), 2.6));
  d += lw * ((w ? 0.0043 : 0.0033) * g(M, 4.2, 3.1) + (w ? 0.0049 : 0.0039) * g(M, -4.6, 3.6) - 0.0016 * g(M, 0, 1.6));
  d -= 0.0009 * g(X, 0, 0.0028) * g(M, 11.5, 4); d -= 0.0028 * g(X, 0, 0.0145) * g(M, -12.5, 3.8); d -= 0.0017 * g(X, 0.0225, 0.0055) * g(M, 0, 5);
  // chin
  d += (w ? 0.0034 : 0.0048) * g(X, 0, w ? 0.0125 : 0.0165) * g(y, F.chin, 0.0085);
  return d;
}
const E_B = 2.1;
// texture across the head: the face gets most of it
const FU = table([[Math.PI, 0.5], [2.2, 0.482], [1.5, 0.445], [1.15, 0.395], [0.8, 0.3], [0.4, 0.157], [0, 0]]);
const T2 = [];
export const headU = (a) => 0.5 + Math.sign(a) * FU(Math.abs(a), T2)[1];
export const HEAD_V = [1.71, 1.505];
export const headV = (y) => clamp01((HEAD_V[0] - y) / (HEAD_V[0] - HEAD_V[1]));
const hq = [];
export function headPoint(sex, a, y, out = 0, k = 1) {
  HEAD[sex](y, hq);
  const s = Math.sin(a), c = Math.cos(a), ef = 2 / ROUND(y, eq)[1];
  const x = (hq[2] + out) * Math.sign(s) * Math.pow(Math.abs(s), c > 0 ? lerp(2 / E_B, ef, Math.min(1, c * 3)) : 2 / E_B), z = hq[1] + (c > 0 ? (hq[3] + out) * Math.pow(c, ef) : -(hq[4] + out) * Math.pow(-c, 2 / E_B));
  // the jaw rises towards the ears
  const rise = sstep(1.6, 1.525, y) * (0.012 * sstep(0.7, 0.05, c) + 0.046 * sstep(-0.3, -0.9, c));
  return [x, y + rise, z + (c > 0 ? face(sex, x, y) * k * sstep(0.12, 0.5, c) : 0)];
}
// the way the skin faces there, with the features a little flattened: light falls softly on a face
function headN(sex, a, y) {
  const e = 0.02, f = 0.0012, K = 0.72, p = headPoint(sex, a - e, y, 0, K), q = headPoint(sex, a + e, y, 0, K), r = headPoint(sex, a, y - f, 0, K), t = headPoint(sex, a, y + f, 0, K);
  return norm(cross(sub(q, p), sub(t, r)));
}
// texture place of a point on the face given in metres from its middle: for the painters
export function faceUV(sex, x, y) {
  let lo = 0, hi = 1.5;
  for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (headPoint(sex, m, y)[0] < Math.abs(x)) lo = m; else hi = m; }
  return [headU(Math.sign(x) * lo), (HEAD_V[0] - y) / (HEAD_V[0] - HEAD_V[1])];
}

// columns and rows of the head: close together where the features are
const run = (...s) => { const R = [s[0]]; for (let i = 1; i < s.length; i += 2) { const a = R[R.length - 1], b = s[i], n = s[i + 1]; for (let k = 1; k <= n; k++) R.push(lerp(a, b, k / n)); } return R; };
const COLS = [[0, 0.075, 0.155, 0.27, 0.4, 0.55, 0.75, 1.02, 1.42, 1.95, 2.55, Math.PI], run(0, 0.6, 15, 1.2, 9, Math.PI, 11)];
const ROWS = [[1.733, 1.716, 1.69, 1.662, 1.643, 1.632, 1.6245, 1.6165, 1.6065, 1.597, 1.5895, 1.5835, 1.577, 1.5705, 1.5645, 1.5588, 1.553, 1.5455, 1.536, 1.5255, 1.516], run(1.7366, 1.7335, 2, 1.722, 3, 1.66, 7, 1.512, 54)];
export function buildHead(M, sex, q, uv) {
  const cols = COLS[q ? 1 : 0]; let rw = ROWS[q ? 1 : 0];
  const A = cols.slice(1).reverse().map((v) => -v).concat(cols), n = A.length - 1;
  if (sex) rw = rw.map((y) => (y > 1.68 ? y - 0.004 : y < 1.6 ? 1.6 + (y - 1.6) * 0.915 : y));
  M.grid(rw.length - 1, n, (i, j) => {
    const p = headPoint(sex, A[j], rw[i]), top = i === 0 || i === rw.length - 1;
    return { p, n: top ? null : headN(sex, A[j], rw[i]), uv: uv(headU(A[j]), headV(rw[i])), w: [['head', 1]], part: ZONE.head, lo: Math.max(0.014 * sstep(1.675, 1.705, rw[i]), 0.012 * sstep(1.35, 1.9, Math.abs(A[j])) * sstep(1.59, 1.615, rw[i])), ao: lerp(0.72, 1, sstep(1.52, 1.55, p[1] - Math.max(0, p[2]) * 0.1)) };
  }, { ref: [0, 1.63, 0], cap0: { uv: uv(0.5, 0.005), smooth: true }, cap1: { uv: uv(0.5, 0.99), smooth: true } });
  // ears
  for (const sd of [-1, 1]) {
    const c = headPoint(sex, sd * 1.72, 1.609), n1 = q ? 5 : 2, n2 = q ? 12 : 6;
    M.grid(n1, n2, (i, j) => {
      const r = i / n1, a = (j / n2) * TAU, y = Math.sin(a) * 0.0275 * r * (Math.sin(a) < 0 ? 0.95 : 1.05), z = Math.cos(a) * 0.0155 * r * (1 - 0.25 * Math.sin(a) * -1);
      const out = 0.0008 + 0.007 * Math.sqrt(1 - r * r) + (z < 0 ? -z * 0.34 : z * -0.1) - (q ? 0.0035 * g(r, 0.45, 0.2) : 0);
      return { p: [c[0] + sd * (r > 0.98 ? -0.002 : out), c[1] + y, c[2] - 0.004 + z * 1.05 - 0.003], uv: uv(headU(sd * (1.72 - z * 14)), headV(1.609 + y)), w: [['head', 1]], part: ZONE.head, ao: 0.92 };
    }, { dir: [sd, 0, 0] });
  }
}

// ---------------------------------------------------------------- the rest of the skin
// (under clothes and hair the chest, shoulders and skull are drawn a little slimmer: "lo")
// texture places in the body's tile: torso the upper left half, legs the right half, arms, hands
export const SKIN_UV = {
  torso: (t, y) => [0.5 * t, 0.5 * clamp01((1.5 - y) / 0.75)],
  leg: (sd, t, y) => [0.5 + 0.25 * (sd < 0 ? t : 1 - t) + (sd < 0 ? 0 : 0.25), clamp01((1.03 - y) / 1.0) * 0.86],
  arm: (t, y) => [0.25 * t, 0.5 + 0.5 * clamp01((1.44 - y) / 0.6)],
  hand: (u, v) => [0.25 + 0.25 * u, 0.5 + 0.25 * v],
  foot: (u, v) => [0.5 + 0.5 * u, 0.87 + 0.13 * v],
  neck: (t, y) => [0.25 + 0.25 * t, 0.76 + 0.2 * clamp01((1.57 - y) / 0.13)],
};
export const NECK = [0.87, 0.74];
export function buildBody(sex, q, headUV) {
  const M = new Mesher(), U = SKIN_UV;
  buildHead(M, sex, q, headUV);
  const N = [[1.602, 0.047, 0.046, 0.068, -0.016], [1.565, 0.048, 0.05, 0.052, -0.004], [1.54, 0.05, 0.051, 0.054, -0.004], [1.51, 0.052, 0.052, 0.055, -0.006], [1.48, 0.056, 0.054, 0.06, -0.008], [1.455, 0.066, 0.056, 0.068, -0.01]], k = NECK[sex];
  const nn = q ? 24 : 10;
  M.grid(N.length - 1, nn, (i, j) => {
    const r = N[i], a = -Math.PI + (j / nn) * TAU, up = 0.62 * sstep(1.505, 1.47, r[0]), t = sstep(1.42, 1.5, r[0]) * 0.75 + 0.0, h = sstep(1.5, 1.56, r[0]);
    return { p: ringPt(0, r[0], r[4], r[1] * k, r[1] * k, r[2] * k, r[3] * k, a), n: norm([Math.sin(a) * (1 - up * 0.4), up, Math.cos(a) * (1 - up * 0.4)]), uv: U.neck(j / nn, r[0]), w: [['chest', (1 - t) * (1 - h)], ['neck', t * (1 - h * 0.6)], ['head', h * 0.7]], part: ZONE.neck, ao: lerp(1, 0.62, sstep(1.495, 1.545, r[0])) };
  }, { ref: [0, 1.51, 0] });
  torso(M, sex, { top: 1.478, hem: 0.98, drop: 0.012, topN: 0.62, lo: (y, p) => 0.009 * sstep(1.477, 1.462, y) + 0.015 * sstep(0.085, 0.12, Math.abs(p[0])) * sstep(1.29, 1.35, y), ease: () => 0, n: q ? 24 : 9, nc: q ? 36 : 14, keep: [1.365, 1.2, 1.02, 0.785, 1.462, 1.446, 1.425, 1.4], uv: U.torso });
  for (const sd of [-1, 1]) {
    arm(M, sex, sd, { end: 0.862, lo: (y) => 0.009 * sstep(1.26, 1.32, y), ease: () => 0, n: q ? 22 : 6, nc: q ? 20 : 8, uv: U.arm });
    hand(M, sex, sd, q, U.hand);
  }
  legs(M, sex, { waist: 1.0, hem: 0.08, n: q ? 30 : 7, nUp: q ? 9 : 4, nc: q ? 28 : 10, uv: U.leg });
  const k2 = sex ? 0.9 : 1;
  for (const sd of [-1, 1]) upper(M, sd, {
    k: k2, z0: -0.066, z1: 0.18, y0: 0.012, n: q ? 18 : 7, nc: q ? 16 : 8, e: 2.2, uv: U.foot,
    W: [[-0.066, 0.02], [-0.05, 0.031], [-0.02, 0.033], [0.03, 0.035], [0.08, 0.041], [0.12, 0.045], [0.15, 0.041], [0.17, 0.031], [0.18, 0.02]],
    TOP: [[-0.066, 0.06], [-0.045, 0.092], [-0.01, 0.1], [0.03, 0.092], [0.07, 0.069], [0.11, 0.049], [0.15, 0.036], [0.18, 0.026]],
  });
  return M.finish(sex);
}
export { mix, rows };
