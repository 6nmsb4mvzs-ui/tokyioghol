// The storeys of buildings that are more than one box (forms.js): how much room there is at a
// storey between the walls of all its parts, where the lift hall runs, and the rooms that fit
// beside it; the windows of rooms behind round, cut and leaning walls. Only geometry: what the
// rooms are is decided in floors.js as for every other building.
import { Frame } from '../kit.js';
import { L, LAYER_META } from '../../gfx/textures.js';
import { roofLow, insideAt } from '../section.js';
import { parts, boxAt, rowsOf, cross, holds } from './space.js';
import { PART, CAB_D, FRONT_T, groundH } from './plan.js';
import { storeyY, facadeWindows, useOf, worldDir, WANT } from './floors.js';

const PI = Math.PI, FAR = 1.75, DW = 0.9, lift = () => CAB_D + 0.2;     // (depth of the lift behind its hall)

// The rooms along one side of a strip: rows j0..j1, E[j] how far one can go out from it there.
// Picks the cuts that make the most of the space, in rooms about as wide as wanted.
function cutUp(R, E, j0, j1, span, [w0, w1], one) {
  const S = 2, N = Math.floor((j1 - j0) / S), Z = (i) => R[Math.min(j1, j0 + i * S)].z, best = [0], from = [null];
  for (let i = 1; i <= N; i++) {
    best[i] = best[i - 1]; from[i] = null;
    let m = 1e9;
    for (let h = i - 1; h >= 0; h--) {
      for (let j = j0 + h * S; j <= Math.min(j1, j0 + (h + 1) * S); j++) m = Math.min(m, E[j - j0]);
      if (m < 3) break;
      const l = Z(h) - Z(i); if (l < 3.2) continue; if (l > (one ? 13 : w1 * 1.5) + 0.01) break;
      const lo = Math.max(span[0] + 0.02, -Z(h) + 0.25), hi = Math.min(span[1], -Z(i) - 0.2) - DW; if (hi < lo) continue;
      const v = l * Math.min(m, 13) * (l < w0 ? 0.55 + 0.45 * (l / w0) : l > w1 && !one ? 1 - 0.5 * (l / w1 - 1) : 1) - 2;
      if (best[h] + v > best[i] + 1e-6 && (!one || !best[h])) { best[i] = best[h] + v; from[i] = [h, m]; }
    }
  }
  const out = []; let i = N;
  while (i > 0) { if (!from[i]) { i--; continue; } const [h, m] = from[i]; out.push({ za: Z(h), zb: Z(i), m, h, i }); i = h; }
  out.reverse();
  for (let k = 0; k + 1 < out.length; k++) if (out[k].i === out[k + 1].h) { out[k].zb += PART / 2; out[k + 1].za -= PART / 2; }
  return { value: best[N], units: out };
}
// the stretch of rows a strip fits into (the longest)
function runOf(R, x0, x1) {
  let a = -1, best = null;
  for (let j = 0; j <= R.length; j++) { if (j < R.length && holds(R[j], x0, x1)) { if (a < 0) a = j; continue; } if (a >= 0 && (!best || j - 1 - a > best[1] - best[0])) best = [a, j - 1]; if (a >= 0) a = -1; }
  return best;
}
function along(R, x0, x1, use, span0, one) {
  const run = runOf(R, x0, x1); if (!run) return null;
  const [j0, j1] = run, za = R[j0].z, zb = R[j1].z;
  const span = span0 || [-za + 0.1, -zb - lift() - 0.05]; if (span[1] - span[0] < 0.93) return null;
  const side = (g) => { const E = []; for (let j = j0; j <= j1; j++) { const q = holds(R[j], x0, x1); E.push(g > 0 ? q[1] - x1 : x0 - q[0]); } return cutUp(R, E, j0, j1, span, WANT[use], one); };
  const l = side(-1), r = side(1);
  return { x0, x1, za, zb, span, value: l.value + r.value, sides: [[-1, l.units], [1, r.units]] };
}

// ---------------------------------------------------------------- one storey
// { F, x0, x1 (the hall's strip), za, zb, span, sides } or { F, room, hall } (one room across a
// narrow plate), or null: nothing of use fits here.
export function planOf(b, k) {
  const m = b._sp || (b._sp = new Map());
  if (!m.has(k)) m.set(k, make(b, k));
  return m.get(k);
}
function make(b, k) {
  const core = b.core, fh = b.fh || 3, fy = storeyY(b, k), cy = k ? fy + fh - 0.29 : Math.min(groundH(b) - 0.3, 3.1), use = useOf(b);
  if (core.type === 'stairs' || k === 0) {
    const F = Frame.forRect(b.shells[0], core.front), R = rowsOf(b, F, fy + 0.05, cy);
    const span = core.type === 'stairs' ? (k ? [-core.st.z1 + 0.02, core.len + FRONT_T - 0.03] : [FRONT_T + 0.02, FRONT_T + core.st.foot]) : [FRONT_T + 0.1, core.len + FRONT_T - lift() - 0.05];
    const A = along(R, core.x0, core.x1, use, span, core.type === 'stairs');
    return A && A.value > 0 ? { F, fy, cy, use, ...A } : null;
  }
  const P = parts(b, fy + 0.05, cy);
  if (!P.length) return null;
  const box = boxAt(P), front = core.front;
  let best = null;
  // (the lifts stand over each other: the hall runs where it does on the last storey of these parts)
  const top = Math.min((b.floors || 1) - 1, k + Math.max(0, Math.floor((Math.min(...P.map(roofLow)) - cy + 0.02) / fh))), U = top > k && parts(b, storeyY(b, top) + 0.05, storeyY(b, top) + fh - 0.29).length === P.length ? planOf(b, top) : null;
  if (U && !U.one) {
    const F = Frame.forRect(box, U.side), A = along(rowsOf(b, F, fy + 0.05, cy), U.x0, U.x1, use, null, false);
    if (A && A.value > 0) return { F, side: U.side, fy, cy, use, ...A };
  }
  for (const side of [front, worldDir(front, PI / 2)]) {
    const F = Frame.forRect(box, side), R = rowsOf(b, F, fy + 0.05, cy); if (R.length < 12) continue;
    let a = 1e9, c = -1e9; const X = new Set(); for (const q of R) for (const [p, r] of q.I) { a = Math.min(a, p); c = Math.max(c, r); }
    const wide = c - a, w = wide > 26 ? 2.8 : wide > 15 ? 2.2 : wide < 6.4 ? 1.8 : 2;
    // (where the hall may run: at either wall, down the middle, and between)
    const n = Math.max(2, Math.min(9, Math.round((wide - w) / 2.2))); for (let i = 0; i <= n; i++) X.add(a + ((wide - w) * i) / n); X.add((a + c - w) / 2);
    for (const x of X) { const A = along(R, x, x + w, use, null, false); if (!A || A.value <= 0) continue; const v = A.value * (side === front ? 1.04 : 1); if (!best || v > best.v + 0.5) best = { F, side, fy, cy, use, ...A, v }; }
  }
  if (best) return best;
  // one room across the front, the lift behind it
  const F = Frame.forRect(box, front), R = rowsOf(b, F, fy + 0.05, cy), hl = lift() + 1.5; let g = null;
  for (let i = 0; i < R.length; i++) {
    let A = R[i].I;
    for (let j = i; j < R.length; j++) {
      A = cross(A, R[j].I); if (!A.length) break; const l = R[i].z - R[j].z; if (l < hl + 3.2) continue;
      for (const [p, q] of A) { const v = (q - p) * Math.min(l, hl + 13); if (q - p >= 2.6 && (!g || v > g.v)) g = { v, x0: p, x1: q, za: R[i].z, zb: R[j].z }; }
    }
  }
  return g ? { F, side: front, fy, cy, use, one: g, hl } : null;
}
// how many storeys the lift or the stairs reach
export function storeysIn(b) {
  if (!b.core) return 1;
  const top = (b.core.type === 'stairs' ? Math.min(2, b.floors || 1) : b.floors || 1) - 1;
  for (let k = top; k > 0; k--) if (planOf(b, k)) return k + 1;
  return 1;
}

// ---------------------------------------------------------------- windows
// (glass from floor to ceiling; the other fronts have painted windows or none)
const GLASS = new Set([L.F_GLASS_BLUE, L.F_GLASS_TEAL, L.F_GLASS_DARK, L.F_GLASS_SILVER, L.F_OFFICE_RIBBON]);
export const glassy = (b) => b.shells.some((s) => ['n', 'e', 's', 'w'].some((k) => s.f && s.f[k] && GLASS.has(s.f[k].L)));
// The windows painted on flat walls beside a room; for walls behind glass, or behind a round, cut
// or leaning front, new ones: as far out as the front allows, so that nothing stands out of it.
export function shapeWindows(v) {
  const b = v.b, r = v.room, F = v.F, y0 = r.y0, y1 = r.y1, P = parts(b, y0, y1), out = [];
  for (const s of P) if (!s.sec) out.push(...facadeWindows(v, s, 0.5));
  // (two parts may show the same stretch of wall: keep the nearer window)
  const W = []; for (const q of out.sort((p, q) => p.d - q.d)) if (!W.some((o) => o.w === q.w && o.a0 < q.a1 + 0.1 && o.a1 > q.a0 - 0.1 && o.y0 < q.y1 && o.y1 > q.y0)) W.push(q);
  const H = [y0 + 0.5, y1 - 0.25], X = (x, z) => F.wx(x, z), Zz = (x, z) => F.wz(x, z);
  const at = (x, z, y) => P.find((s) => insideAt(s, X(x, z), Zz(x, z), Math.min(roofLow(s), Math.max(s.y0, y)), 0.01) && s.y0 < y && roofLow(s) > y);
  for (const w of ['b', 'l', 'r']) {
    if (W.some((q) => q.w === w)) continue;
    const zz = w === 'b', a0 = (zz ? r.x0 : r.z0) + 0.2, a1 = (zz ? r.x1 : r.z1) - 0.2, n = Math.floor((a1 - a0) / 0.25), D = [];
    let glass = false, dir = null;
    // (which way the wall looks, and whether any part has windows there)
    const [ux, uz] = zz ? [0, -1] : w === 'l' ? [-1, 0] : [1, 0], nx = X(ux, uz) - X(0, 0), nz = Zz(ux, uz) - Zz(0, 0), side = Math.abs(nx) > Math.abs(nz) ? (nx > 0 ? 'e' : 'w') : nz > 0 ? 's' : 'n';
    const paned = (s) => { const f = s.f && s.f[side]; return f ? (GLASS.has(f.L) ? 2 : (LAYER_META[f.L] || {}).wins ? 1 : 0) : 0; };
    if (!P.some(paned)) continue;
    for (let i = 0; i <= n; i++) {
      const a = a0 + i * 0.25; let d = 0.06, last = null, ok = true;
      const p = (e) => (zz ? [a, r.z0 - e] : w === 'l' ? [r.x0 - e, a] : [r.x1 + e, a]);
      const free = (e) => { const q = p(e), s = at(q[0], q[1], H[0]); return s && at(q[0], q[1], H[1]) ? (last = s) : null; };
      if (!free(FAR) && free(d)) { for (; d < FAR; d += 0.19) if (!free(d + 0.19)) break; if (d < FAR) for (let h = 0.095; h > 0.02; h /= 2) if (free(d + h)) d += h; }
      if (d >= FAR || !last) ok = false;
      else { for (const e of [0.35, 0.8]) { const q = p(d + e); if (at(q[0], q[1], H[0]) || at(q[0], q[1], H[1])) ok = false; } }
      if (ok) {
        const g = paned(last); if (!g) ok = false; else { glass = g > 1; dir = side; }
      }
      D.push(ok ? d - 0.02 : 0);
    }
    if (!dir) continue;
    const want = glass ? 2.6 : 1.35, gap = glass ? 0.14 : 0.75;
    for (let i = 0; i <= n;) {
      if (!D[i]) { i++; continue; }
      let j = i; while (j < n && D[j + 1]) j++;
      const len = (j - i) * 0.25, m = Math.max(1, Math.floor((len + gap) / (want + gap))), ww = Math.min(glass ? 3 : 1.6, (len - gap * (m - 1)) / m), lead = (len - ww * m - gap * (m - 1)) / 2;
      if (len >= 0.6 && ww >= 0.55) for (let q = 0; q < m; q++) {
        const s0 = a0 + i * 0.25 + lead + q * (ww + gap), s1 = s0 + ww; let d = 9; for (let h = i; h <= j; h++) { const a = a0 + h * 0.25; if (a > s0 - 0.26 && a < s1 + 0.26) d = Math.min(d, D[h]); }
        if (d < 0.05 || d > FAR) continue;
        W.push({ w, a0: s0, a1: s1, y0: y0 + (glass ? 0.12 : 0.88), y1: Math.min(y1 - 0.12, y0 + (glass ? 2.6 : 2.1)), d });
      }
      i = j + 1;
    }
  }
  return W;
}
