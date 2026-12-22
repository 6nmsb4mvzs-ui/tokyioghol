// The two default bodies, a man and a woman, in a plain underlayer: head, neck, torso, arms with
// hands, hips, legs and feet. Everything that people wear is a separate layer on top.
import { Mesher, mix } from './mesh.js';
import { TAU, clamp01, lerp, sstep, table, ringPt } from './rig.js';
import { ZONE, torso, arm, legs, hand, upper, rows } from './surf.js';

// ---------------------------------------------------------------- the head
// rings from the crown to the jaw: y, centre z, half width, front, back
const HEAD = [table([
  [1.737, -0.016, 0.012, 0.014, 0.016], [1.733, -0.016, 0.034, 0.04, 0.045], [1.722, -0.015, 0.054, 0.062, 0.07], [1.702, -0.013, 0.0675, 0.079, 0.0885], [1.676, -0.01, 0.0745, 0.0885, 0.0985],
  [1.648, -0.008, 0.0755, 0.091, 0.1005], [1.622, -0.006, 0.0735, 0.0875, 0.0965], [1.6, -0.003, 0.0715, 0.086, 0.088], [1.58, 0.001, 0.0692, 0.0835, 0.0765], [1.562, 0.006, 0.0655, 0.08, 0.066],
  [1.544, 0.013, 0.059, 0.074, 0.056], [1.528, 0.02, 0.0485, 0.066, 0.049], [1.516, 0.025, 0.033, 0.054, 0.042], [1.511, 0.026, 0.01, 0.026, 0.03],
]), table([
  [1.732, -0.016, 0.012, 0.014, 0.016], [1.728, -0.016, 0.034, 0.04, 0.045], [1.717, -0.015, 0.053, 0.061, 0.069], [1.697, -0.013, 0.066, 0.078, 0.087], [1.671, -0.01, 0.0725, 0.0875, 0.0965],
  [1.645, -0.008, 0.073, 0.0895, 0.0975], [1.62, -0.006, 0.071, 0.0865, 0.0925], [1.599, -0.003, 0.069, 0.0845, 0.083], [1.58, 0.002, 0.0655, 0.081, 0.071], [1.563, 0.008, 0.0598, 0.076, 0.06],
  [1.546, 0.0155, 0.0505, 0.069, 0.05], [1.532, 0.022, 0.0385, 0.06, 0.043], [1.521, 0.026, 0.024, 0.048, 0.038], [1.517, 0.027, 0.008, 0.024, 0.028],
])];
const g = (v, c, s) => Math.exp(-(((v - c) / s) ** 2));
// what the features add in front of the plain egg (x = sideways from the middle)
function face(sex, x, y) {
  const X = Math.abs(x), m = sex ? 0 : 1;
  let d = 0;
  // nose: bridge, tip, wings
  if (y > 1.576 && y < 1.648) {
    const t = clamp01((1.644 - y) / 0.052), h = Math.pow(t, 1.25) * sstep(1.5665, 1.5965, y);
    d += (sex ? 0.0175 : 0.0205) * h * g(X, 0, 0.0078 + 0.003 * t);
    d += 0.0036 * g(X, 0.0112, 0.0055) * g(y, 1.589, 0.0075);
  }
  d -= (sex ? 0.0062 : 0.0072) * g(X, 0.031, 0.0165) * g(y, 1.6215, 0.0115);            // sockets
  d += (sex ? 0.0012 : 0.0042) * g(y, 1.642, 0.0085) * g(X, 0.026, 0.026);               // brow
  d += 0.003 * g(X, 0.045, 0.018) * g(y, 1.6, 0.013);                                    // cheek bones
  d -= 0.0022 * g(X, 0.042, 0.014) * g(y, 1.571, 0.014) * (m ? 1.2 : 1);
  d += (sex ? 0.0052 : 0.0038) * g(X, 0, 0.0165) * (g(y, 1.5665, 0.0042) + 1.05 * g(y, 1.5575, 0.0048));   // lips
  d -= 0.0022 * g(X, 0, 0.016) * g(y, 1.5475, 0.0045);
  d += (sex ? 0.0035 : 0.0055) * g(X, 0, 0.018) * g(y, 1.532, 0.0095);                   // chin
  return d;
}
const E_F = 2.35, E_B = 2.1;
// texture across the head: the face gets most of it
const FU = table([[Math.PI, 0.5], [2.2, 0.445], [1.5, 0.37], [1.0, 0.27], [0.5, 0.14], [0, 0]]);
const T2 = [];
export const headU = (a) => 0.5 + Math.sign(a) * FU(Math.abs(a), T2)[1];
export const HEAD_V = [1.742, 1.505];
export const headV = (y) => (HEAD_V[0] - y) / (HEAD_V[0] - HEAD_V[1]);
const hq = [];
export function headPoint(sex, a, y, out = 0) {
  HEAD[sex](y, hq);
  const s = Math.sin(a), c = Math.cos(a);
  const x = (hq[2] + out) * Math.sign(s) * Math.pow(Math.abs(s), 2 / (c > 0 ? E_F : E_B)), z = hq[1] + (c > 0 ? (hq[3] + out) * Math.pow(c, 2 / E_F) : -(hq[4] + out) * Math.pow(-c, 2 / E_B));
  // the jaw rises towards the ears
  const rise = sstep(1.6, 1.52, y) * 0.034 * (1 - c) * 0.62;
  return [x, y + rise, z + (c > 0 ? face(sex, x, y) * sstep(0.15, 0.55, c) : 0)];
}
// texture place of a point on the face given in metres from its middle: for the painters
export function faceUV(sex, x, y) {
  let lo = 0, hi = 1.5;
  for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (headPoint(sex, m, y)[0] < Math.abs(x)) lo = m; else hi = m; }
  return [headU(Math.sign(x) * lo), headV(y)];
}

const COLS = [0, 0.1, 0.21, 0.35, 0.52, 0.74, 1.0, 1.32, 1.72, 2.2, 2.68, Math.PI];
const ROWS = [1.733, 1.72, 1.7, 1.674, 1.655, 1.642, 1.631, 1.621, 1.611, 1.6, 1.591, 1.581, 1.5735, 1.5665, 1.5625, 1.5575, 1.5475, 1.538, 1.529, 1.52, 1.514];
export function buildHead(M, sex, q, uv) {
  let cols = COLS, rw = ROWS;
  if (q) {
    const fine = (A, n) => A.flatMap((v, i) => (i < A.length - 1 ? Array.from({ length: n }, (_, k) => lerp(v, A[i + 1], k / n)) : [v]));
    cols = fine(COLS, 2); rw = fine(ROWS, 2);
  } else rw = ROWS.filter((_, i) => ![6, 8, 14, 18].includes(i));
  const A = cols.slice(1).reverse().map((v) => -v).concat(cols), n = A.length - 1;
  if (sex) rw = rw.map((y) => (y > 1.69 ? y - 0.004 : y < 1.53 ? y + 0.005 : y));
  M.grid(rw.length - 1, n, (i, j) => {
    const p = headPoint(sex, A[j], rw[i]);
    return { p, uv: uv(headU(A[j]), headV(rw[i])), w: [['head', 1]], part: ZONE.head, ao: lerp(0.72, 1, sstep(1.525, 1.56, p[1] - Math.max(0, p[2]) * 0.1)) };
  }, { ref: [0, 1.63, 0], cap0: { uv: uv(0.5, 0.005), smooth: true }, cap1: { uv: uv(0.5, 0.99), smooth: true } });
  // ears
  for (const sd of [-1, 1]) {
    const c = headPoint(sex, sd * 1.72, 1.612), n1 = q ? 5 : 2, n2 = q ? 10 : 6;
    M.grid(n1, n2, (i, j) => {
      const r = i / n1, a = (j / n2) * TAU, y = Math.sin(a) * 0.03 * r * (Math.sin(a) < 0 ? 0.95 : 1.05), z = Math.cos(a) * 0.0165 * r * (1 - 0.25 * Math.sin(a) * -1);
      const out = 0.0015 + 0.0095 * Math.sqrt(1 - r * r) + (z < 0 ? -z * 0.42 : z * -0.1) - (q ? 0.0035 * g(r, 0.45, 0.2) : 0);
      return { p: [c[0] + sd * (r > 0.98 ? -0.002 : out), c[1] + y, c[2] - 0.004 + z * 1.05 - 0.003], uv: uv(headU(sd * (1.72 - z * 14)), headV(1.612 + y)), w: [['head', 1]], part: ZONE.head, ao: 0.92 };
    }, { dir: [sd, 0, 0] });
  }
}

// ---------------------------------------------------------------- the rest of the skin
// texture places in the body's tile: torso the upper left half, legs the right half, arms, hands
export const SKIN_UV = {
  torso: (t, y) => [0.5 * t, 0.5 * clamp01((1.5 - y) / 0.75)],
  leg: (sd, t, y) => [0.5 + 0.25 * (sd < 0 ? t : 1 - t) + (sd < 0 ? 0 : 0.25), clamp01((1.03 - y) / 1.0) * 0.86],
  arm: (t, y) => [0.25 * t, 0.5 + 0.5 * clamp01((1.44 - y) / 0.6)],
  hand: (u, v) => [0.25 + 0.25 * u, 0.5 + 0.25 * v],
  foot: (u, v) => [0.5 + 0.5 * u, 0.87 + 0.13 * v],
  neck: (t, y) => [0.25 + 0.25 * t, 0.76 + 0.2 * clamp01((1.57 - y) / 0.13)],
};
export function buildBody(sex, q, headUV) {
  const M = new Mesher(), U = SKIN_UV;
  buildHead(M, sex, q, headUV);
  const N = [[1.565, 0.048, 0.05, 0.052, -0.004], [1.54, 0.05, 0.051, 0.054, -0.004], [1.51, 0.052, 0.052, 0.055, -0.006], [1.48, 0.056, 0.054, 0.06, -0.008], [1.455, 0.066, 0.056, 0.068, -0.01]], k = sex ? 0.8 : 0.94;
  const nn = q ? 24 : 10;
  M.grid(N.length - 1, nn, (i, j) => {
    const r = N[i], a = -Math.PI + (j / nn) * TAU, t = sstep(1.42, 1.5, r[0]) * 0.75 + 0.0, h = sstep(1.5, 1.56, r[0]);
    return { p: ringPt(0, r[0], r[4], r[1] * k, r[1] * k, r[2] * k, r[3] * k, a), uv: U.neck(j / nn, r[0]), w: [['chest', (1 - t) * (1 - h)], ['neck', t * (1 - h * 0.6)], ['head', h * 0.7]], part: ZONE.neck, ao: lerp(1, 0.7, sstep(1.5, 1.55, r[0])) };
  }, { ref: [0, 1.51, 0] });
  torso(M, sex, { top: 1.478, hem: 0.98, drop: 0.012, ease: () => 0, n: q ? 24 : 9, nc: q ? 36 : 14, uv: U.torso });
  for (const sd of [-1, 1]) {
    arm(M, sex, sd, { end: 0.862, ease: () => 0, n: q ? 22 : 6, nc: q ? 20 : 8, uv: U.arm });
    hand(M, sex, sd, q, U.hand);
  }
  legs(M, sex, { waist: 1.0, hem: 0.08, n: q ? 30 : 7, nUp: q ? 9 : 4, nc: q ? 28 : 10, uv: U.leg });
  const k2 = sex ? 0.9 : 1;
  for (const sd of [-1, 1]) upper(M, sd, {
    k: k2, z0: -0.066, z1: 0.18, y0: 0.012, n: q ? 18 : 7, nc: q ? 16 : 8, e: 2.2, uv: U.foot,
    W: [[-0.066, 0.02], [-0.05, 0.031], [-0.02, 0.033], [0.03, 0.035], [0.08, 0.041], [0.12, 0.045], [0.15, 0.041], [0.17, 0.031], [0.18, 0.02]],
    TOP: [[-0.066, 0.06], [-0.045, 0.092], [-0.01, 0.1], [0.03, 0.092], [0.07, 0.069], [0.11, 0.049], [0.15, 0.036], [0.18, 0.026]],
  });
  return M.finish();
}
export { mix, rows };
