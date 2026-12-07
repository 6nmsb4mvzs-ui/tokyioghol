// Shared body dimensions for the player model and its painted skin.
// Metres, model space: feet at the origin, facing +Z, +X is the character's left.
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const TAU = Math.PI * 2;

// the head texture's vertical span (chin → crown)
export const HEAD_V0 = 1.498, HEAD_V1 = 1.73;

// head cross-sections, top → bottom: y, centre z, half width, front depth, back depth.
// A soft oval: full cheeks, short face, small rounded chin.
const HEAD_KEYS = [
  [1.705, -0.012, 0.058, 0.062, 0.072],
  [1.68, -0.01, 0.072, 0.082, 0.092],
  [1.65, -0.008, 0.077, 0.09, 0.096],
  [1.62, -0.004, 0.077, 0.091, 0.093],
  [1.595, 0.0, 0.074, 0.089, 0.087],
  [1.572, 0.008, 0.068, 0.082, 0.077],
  [1.553, 0.018, 0.058, 0.071, 0.064],
  [1.539, 0.028, 0.045, 0.058, 0.048],
  [1.529, 0.037, 0.029, 0.044, 0.031],
  [1.523, 0.044, 0.013, 0.03, 0.016],
];
const E_FRONT = 2.45, E_BACK = 2.15;

function catmull(keys, y, k) {
  let i = 0;
  while (i < keys.length - 2 && y < keys[i + 1][0]) i++;
  const p0 = keys[Math.max(0, i - 1)], p1 = keys[i], p2 = keys[i + 1], p3 = keys[Math.min(keys.length - 1, i + 2)];
  const t = clamp01((p1[0] - y) / (p1[0] - p2[0]));
  const a = p0[k], b = p1[k], c = p2[k], d = p3[k];
  return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
}
const ring = (y) => ({ cz: catmull(HEAD_KEYS, y, 1), rw: catmull(HEAD_KEYS, y, 2), rf: catmull(HEAD_KEYS, y, 3), rb: catmull(HEAD_KEYS, y, 4) });
const TOP = ring(1.705), BOT = ring(1.523);

export function headRing(y) {
  if (y >= 1.705) {
    const s = Math.sqrt(clamp01((1.728 - y) / 0.023));
    return { cz: TOP.cz, rw: TOP.rw * s, rf: TOP.rf * s, rb: TOP.rb * s };
  }
  if (y <= 1.523) {
    const s = clamp01((y - 1.519) / 0.004);
    return { cz: BOT.cz + 0.003 * (1 - s), rw: BOT.rw * s, rf: BOT.rf * s, rb: BOT.rb * s };
  }
  return ring(y);
}
// point on the head surface at angle a (0 = straight ahead, +π/2 = +X) and height y
export function headXZ(h, a) {
  const s = Math.sin(a), c = Math.cos(a);
  const x = h.rw * Math.sign(s) * Math.pow(Math.abs(s), 2 / E_FRONT);
  const z = h.cz + (c > 0 ? h.rf * Math.pow(c, 2 / E_FRONT) : -h.rb * Math.pow(-c, 2 / E_BACK));
  return [x, z];
}
export function headPoint(a, y) { const p = headXZ(headRing(y), a); return [p[0], y, p[1]]; }

// arc-length texture coordinate around each head row (front centre at u = 0.5)
const N = 192, rows = new Map();
function row(y) {
  const key = Math.round(y * 4000);
  let r = rows.get(key);
  if (r) return r;
  const h = headRing(key / 4000), A = [], X = [], U = [0];
  let prev = null;
  for (let i = 0; i <= N; i++) {
    const a = -Math.PI + (TAU * i) / N, p = headXZ(h, a);
    A.push(a); X.push(p[0]);
    if (prev) U.push(U[i - 1] + Math.hypot(p[0] - prev[0], p[1] - prev[1]) + 1e-9);
    prev = p;
  }
  const L = U[N];
  for (let i = 0; i <= N; i++) U[i] /= L;
  r = { A, X, U };
  rows.set(key, r);
  return r;
}
function lookup(xs, ys, x, i0, i1) {
  let lo = i0, hi = i1;
  const up = xs[i1] > xs[i0];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if ((xs[m] < x) === up) lo = m; else hi = m; }
  const t = clamp01((x - xs[lo]) / (xs[hi] - xs[lo] || 1));
  return ys[lo] + (ys[hi] - ys[lo]) * t;
}
export const headU = (a, y) => { const r = row(y); return lookup(r.A, r.U, a, 0, N); };
export const headAFromU = (u, y) => { const r = row(y); return lookup(r.U, r.A, u, 0, N); };
// front half only: lateral offset x → u
export const headUFromX = (x, y) => { const r = row(y); return lookup(r.X, r.U, x, N / 4, (3 * N) / 4); };

// facial relief pushed forward from the head shape: a small soft nose, brow, eye sockets, lips, chin
export function faceBump(x, y) {
  const g = (v, c, s) => Math.exp(-(((v - c) / s) ** 2));
  let d = 0;
  if (y > 1.588 && y < 1.64) {
    const ny = y > 1.598 ? 0.25 + 0.75 * Math.pow(clamp01((1.64 - y) / 0.042), 1.5) : clamp01((y - 1.588) / 0.01);
    d += 0.0105 * ny * g(x, 0, 0.0105 + 0.004 * (1 - ny));
  }
  d -= 0.0035 * g(Math.abs(x), 0.033, 0.014) * g(y, 1.622, 0.011);
  d += 0.0015 * g(y, 1.648, 0.008) * g(Math.abs(x), 0.03, 0.03);
  d += 0.0035 * g(x, 0, 0.02) * g(y, 1.574, 0.008);
  d += 0.0025 * g(x, 0, 0.016) * g(y, 1.534, 0.009);
  d += 0.002 * g(Math.abs(x), 0.048, 0.016) * g(y, 1.6, 0.016);
  return d;
}

// hairline on the scalp: the skin texture paints hair colour above it
export function hairline(a) {
  const A = Math.abs(a);
  if (A < 0.6) return 1.69;
  if (A < 1.35) return 1.69 - (A - 0.6) / 0.75 * 0.09;
  return 1.6 - Math.min(1, (A - 1.35) / 0.9) * 0.06;
}

// stacked denim folds: irregularly spaced rings that tilt and wander round the leg
// (shared by the leg geometry and the relief map so the shading sits on the folds)
export const foldPhase = (y, a, sd) => (y / 0.04) * Math.PI * 2 + 2.0 * Math.sin(a + 0.6 * sd) + 0.9 * Math.cos(a * 2 - sd) + 1.3 * Math.sin(y * 41 + a + sd);
export const foldAmp = (y, a, sd) => 0.55 + 0.45 * Math.sin(a * 3 + y * 23 + sd);
