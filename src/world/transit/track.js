// Paths along a line: shared by the railway, the tram and the underground.
import { Path } from './path.js';

const STEP = 2;                 // path sampling (m)
export const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// centre-line frame of a line at track position u (straight on past the ends)
export function frameOf(pts, S, u) {
  const n = pts.length;
  let k;
  if (u <= 0) k = 0;
  else if (u >= S[n - 1]) k = n - 2;
  else { let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= u) lo = m; else hi = m; } k = lo; }
  const a = pts[k], b = pts[k + 1], l = S[k + 1] - S[k] || 1e-6, t = (u - S[k]) / l;
  const tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l;
  return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, tx, tz };
}
// moving average of the heights over +-w metres (smooths the dips at level crossings)
function smoothY(pts, w) {
  const n = pts.length / 3, k = Math.max(1, Math.round(w / STEP));
  const y = new Float64Array(n);
  for (let i = 0; i < n; i++) y[i] = pts[3 * i + 1];
  for (let i = 0; i < n; i++) {
    let s = 0, c = 0;
    for (let j = Math.max(0, i - k); j <= Math.min(n - 1, i + k); j++) { s += y[j]; c++; }
    pts[3 * i + 1] = Math.max(y[i] - 0.05, s / c);
  }
}

// A path along a line from u0 to u1 (either way) at the lateral offset o(u) on the left
// normal of the +u direction. Returns a Path with u[] recorded.
export function linePath(city, line, u0, u1, o, yAt, smoothW = 0) {
  const pts = [], us = [];
  const dir = u1 >= u0 ? 1 : -1, n = Math.max(2, Math.ceil(Math.abs(u1 - u0) / STEP) + 1);
  for (let i = 0; i < n; i++) {
    const u = u0 + (u1 - u0) * (i / (n - 1));
    const f = frameOf(line.pts, line.s, u);
    const off = o(u);
    const x = f.x + f.tz * off, z = f.z - f.tx * off;
    pts.push(x, yAt(x, z, f.tx, f.tz), z); us.push(u);
  }
  if (smoothW) smoothY(pts, smoothW);
  void dir;
  return new Path(pts, false, us);
}

