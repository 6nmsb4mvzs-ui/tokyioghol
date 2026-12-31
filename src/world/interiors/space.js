// How much room there is between the walls of a building of several parts, or with round, cut or
// leaning walls, at any height (section.js). Used by the plan of its rooms on the ground (plan.js)
// and above (shapes.js, floors.js).
import { outlineOf, roofLow } from '../section.js';

const WALL = 0.2, STEP = 0.25;

// the parts of a building that stand at a height
export const parts = (b, y0, y1) => b.shells.filter((s) => !s.annex && s.y0 < y1 - 0.1 && roofLow(s) > y0 + 0.1);
// the box round everything there is at a storey
export function boxAt(P) { const r = { x0: 1e9, z0: 1e9, x1: -1e9, z1: -1e9 }; for (const s of P) { r.x0 = Math.min(r.x0, s.x0); r.z0 = Math.min(r.z0, s.z0); r.x1 = Math.max(r.x1, s.x1); r.z1 = Math.max(r.z1, s.z1); } return r; }

// The free space between y0 and y1 seen in frame F: rows from the front to the back, STEP apart,
// { z, I: [[from, to], ...] } in F's x, WALL inside the outer walls of all parts together.
export function rowsOf(b, F, y0, y1, wall = WALL) {
  const P = parts(b, y0, y1), H = [y0, (y0 + y1) / 2, y1];
  if (!P.length) return [];
  // per height the outlines, in the frame
  const O = H.map((y) => P.filter((s) => s.y0 <= y + 0.06 && roofLow(s) >= y - 0.02).map((s) => outlineOf(s, 0, Math.min(s.y1, Math.max(s.y0, y))).map((p) => F.local(p.x, p.z))));
  if (O.some((o) => !o.length)) return [];
  let za = -1e9, zb = 1e9;
  for (const o of O) { let a = -1e9, c = 1e9; for (const Q of o) for (const p of Q) { a = Math.max(a, p[1]); c = Math.min(c, p[1]); } za = za === -1e9 ? a : Math.min(za, a); zb = zb === 1e9 ? c : Math.max(zb, c); }
  const chord = (z) => {
    let R = null;
    for (const o of O) {
      const U = [];
      for (const Q of o) {
        let lo = 1e9, hi = -1e9;
        for (let i = 0; i < Q.length; i++) {
          const [ax, az] = Q[i], [bx, bz] = Q[(i + 1) % Q.length];
          if ((az < z - 1e-4 && bz < z - 1e-4) || (az > z + 1e-4 && bz > z + 1e-4)) continue;
          if (Math.abs(bz - az) < 1e-3) { lo = Math.min(lo, ax, bx); hi = Math.max(hi, ax, bx); continue; }
          const x = ax + (bx - ax) * Math.max(0, Math.min(1, (z - az) / (bz - az))); if (x < lo) lo = x; if (x > hi) hi = x;
        }
        if (hi > lo) U.push([lo, hi]);
      }
      U.sort((p, q) => p[0] - q[0]);
      const M = []; for (const u of U) { const l = M[M.length - 1]; if (l && u[0] <= l[1] + 0.03) l[1] = Math.max(l[1], u[1]); else M.push([...u]); }
      R = R ? cross(R, M) : M;
    }
    return R;
  };
  const out = [], n = Math.floor((za - zb - 2 * wall) / STEP + 1e-6);
  // (a wall's thickness before and behind each row has to be free as well)
  const Z = []; for (let i = 0; i <= n; i++) Z.push(za - wall - i * STEP);
  if (za - wall - n * STEP - (zb + wall) > 0.02) Z.push(zb + wall);
  const C = Z.map(chord), near = wall >= WALL, end = [chord(za - 0.002), chord(zb + 0.002)];
  Z.forEach((z, i) => {
    const p = near ? (i ? C[i - 1] : end[0]) : chord(z + wall - 0.002), q = near && i < Z.length - 2 ? C[i + 1] : i === Z.length - 1 ? end[1] : chord(z - wall + 0.002);
    out.push({ z, I: cross(cross(C[i], p), q).map(([a, c]) => [a + wall, c - wall]).filter(([a, c]) => c - a > 0.4) });
  });
  return out;
}
export function cross(A, B) { const o = []; for (const a of A) for (const c of B) { const x = Math.max(a[0], c[0]), y = Math.min(a[1], c[1]); if (y > x + 0.01) o.push([x, y]); } return o; }
export const holds = (r, x0, x1) => r.I.find((q) => q[0] <= x0 + 0.012 && q[1] >= x1 - 0.012);
// does a room (in frame F) fit between the walls?
export function fitsIn(b, F, r, wall = 0.08) {
  const R = rowsOf(b, F, r.y0 + 0.05, r.y1, wall);
  if (!R.length || r.z1 > R[0].z + 0.02 || r.z0 < R[R.length - 1].z - 0.02) return false;
  return R.every((q) => q.z > r.z1 + 0.02 || q.z < r.z0 - 0.02 || holds(q, r.x0, r.x1));
}

// The upper floor of a house over its ground room r (frame F): the largest room round the
// well of the stairs st that stays between the walls up there, on the same side wall.
export function upperRoom(b, F, r, st, y0, y1) {
  const R = rowsOf(b, F, y0 + 0.05, y1), L0 = st.left; let best = null;
  if (R.length < 10) return null;
  const E = R.map((q) => { const s = holds(q, st.x0 + (L0 ? 0 : -1.8), st.x1 + (L0 ? 1.8 : 0)); return s ? (L0 ? Math.min(s[1], r.x1) : Math.max(s[0], r.x0)) : null; });
  const Z = (j) => Math.max(r.z0, Math.min(r.z1, R[j].z));
  for (let i = 0; i < R.length; i++) {
    if (R[i].z > r.z1 + 0.3 || Z(i) < st.zs + 1.45) continue;
    let w = L0 ? 1e9 : -1e9;
    for (let j = i; j < R.length; j++) {
      if (E[j] === null) break; w = L0 ? Math.min(w, E[j]) : Math.max(w, E[j]);
      const W = L0 ? w - r.x0 : r.x1 - w; if (W < 4.2) break; if (Z(j) > st.ze - 0.85) continue;
      const a = W * (Z(i) - Z(j)); if (!best || a > best.a + 0.05) best = { a, x0: L0 ? r.x0 : w, x1: L0 ? w : r.x1, z0: Z(j), z1: Z(i) };
    }
  }
  return best && { x0: best.x0, x1: best.x1, z0: best.z0, z1: best.z1, y0, y1 };
}
