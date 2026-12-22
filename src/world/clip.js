// Convex polygons in plan ([[x, z], ...]) cut exactly to the edges of streets, bridges and
// blocks, and the faces drawn from them (banks.js, shore.js).

// convex polygons as [[x, z], ...]
function halfPlane(P, ax, c, keepLow) {
  const out = [], n = P.length;
  const ins = (p) => (keepLow ? p[ax] <= c : p[ax] >= c);
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n], ia = ins(a), ib = ins(b);
    if (ia) out.push(a);
    if (ia !== ib) { const t = (c - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out.length > 2 ? out : null;
}
export function clipTo(P, r) {
  let q = halfPlane(P, 0, r.x0, false);
  if (q) q = halfPlane(q, 0, r.x1, true);
  if (q) q = halfPlane(q, 1, r.z0, false);
  if (q) q = halfPlane(q, 1, r.z1, true);
  return q;
}
// what is left of P outside the rectangle: up to four convex pieces
function cutOut(P, r) {
  const out = [];
  let q = P;
  for (const [ax, c, low] of [[0, r.x0, true], [0, r.x1, false], [1, r.z0, true], [1, r.z1, false]]) {
    const o = halfPlane(q, ax, c, low);
    if (o) out.push(o);
    q = halfPlane(q, ax, c, !low);
    if (!q) break;
  }
  return out;
}
// the same with any convex polygons C instead of rectangles: outside, and the part inside one
function side(P, a, b, keep) {
  const f = (p) => ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) * keep, out = [], n = P.length;
  for (let i = 0; i < n; i++) {
    const p = P[i], q = P[(i + 1) % n], u = f(p), v = f(q);
    if (u >= 0) out.push(p);
    if (u >= 0 !== v >= 0) { const t = u / (u - v); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  }
  return out.length > 2 ? out : null;
}
export function clipPoly(P, C) {
  const s = areaOf(C) > 0 ? 1 : -1;
  let q = P;
  for (let i = 0; i < C.length && q; i++) q = side(q, C[i], C[(i + 1) % C.length], s);
  return q;
}
export function cutPolys(L0, Cs) {
  for (const C of Cs) {
    const s = areaOf(C) > 0 ? 1 : -1, bc = boxOf(C), o = [];
    for (const P of L0) {
      if (!meets(boxOf(P), bc) || !clipPoly(P, C)) { o.push(P); continue; }
      let q = P;
      for (let i = 0; i < C.length && q; i++) { const a = C[i], b = C[(i + 1) % C.length], out = side(q, a, b, -s); if (out) o.push(out); q = side(q, a, b, s); }
    }
    L0 = o;
  }
  return L0;
}
export const areaOf = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
export const boxOf = (P) => ({ x0: Math.min(...P.map((p) => p[0])), x1: Math.max(...P.map((p) => p[0])), z0: Math.min(...P.map((p) => p[1])), z1: Math.max(...P.map((p) => p[1])) });
export const meets = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
export const cutAll = (P, rects) => { let L0 = [P]; for (const r of rects) { const o = []; for (const p of L0) o.push(...cutOut(p, r)); L0 = o; } return L0; };
// a polygon facing up
export function polyUp(mb, P, y, tile) {
  const a = areaOf(P);
  if (Math.abs(a) < 0.0004) return;
  const Q = a < 0 ? P : P.slice().reverse();
  mb.grow(Q.length, (Q.length - 2) * 3);
  let i0 = -1;
  Q.forEach((p, k) => { const v = mb.vert(p[0], y, p[1], 0, 1, 0, p[0] / tile, -p[1] / tile); if (!k) i0 = v; });
  for (let k = 1; k < Q.length - 1; k++) mb.tri(i0, i0 + k, i0 + k + 1);
}
// an upright face from a to b, seen from the side (nx, nz)
export function face(mb, a, b, y0, y1, nx, nz, tile = 4) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
  if (l < 0.01) return;
  if (dx * nz - dz * nx < 0) { const t = a; a = b; b = t; }
  mb.quad(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1], 0, y0 / tile, l / tile, y1 / tile);
}
// the parts of the segment a-b outside (or inside) a set of rectangles, as [t0, t1]
export function segParts(a, b, rects, inside = false) {
  const ts = [];
  for (const r of rects) {
    let t0 = 0, t1 = 1, ok = true;
    for (const [ax, lo, hi] of [[0, r.x0, r.x1], [1, r.z0, r.z1]]) {
      const d = b[ax] - a[ax];
      if (Math.abs(d) < 1e-9) { if (a[ax] <= lo || a[ax] >= hi) ok = false; continue; }
      const p = (lo - a[ax]) / d, q = (hi - a[ax]) / d;
      t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q));
    }
    if (ok && t1 > t0) ts.push([t0, t1]);
  }
  return joined(ts, inside);
}
// overlapping spans merged, or the gaps between them over 0..1
function joined(ts, inside) {
  ts.sort((p, q) => p[0] - q[0]);
  const merged = [];
  for (const t of ts) { const m = merged[merged.length - 1]; if (m && t[0] <= m[1]) m[1] = Math.max(m[1], t[1]); else merged.push(t.slice()); }
  if (inside) return merged;
  const out = [];
  let s = 0;
  for (const t of merged) { if (t[0] > s + 1e-4) out.push([s, t[0]]); s = t[1]; }
  if (s < 1 - 1e-4) out.push([s, 1]);
  return out;
}
// the parts of the segment a-b inside (or outside) any of the convex polygons, as [t0, t1]
export function polyParts(a, b, Cs, inside = false) {
  const ts = [];
  for (const C of Cs) {
    const s = areaOf(C) > 0 ? 1 : -1;
    let t0 = 0, t1 = 1;
    for (let i = 0; i < C.length && t1 > t0; i++) {
      const p = C[i], q = C[(i + 1) % C.length], f = (m) => ((q[0] - p[0]) * (m[1] - p[1]) - (q[1] - p[1]) * (m[0] - p[0])) * s, u = f(a), v = f(b);
      if (u < 0 && v < 0) t1 = -1; else if (u < 0) t0 = Math.max(t0, u / (u - v)); else if (v < 0) t1 = Math.min(t1, u / (u - v));
    }
    if (t1 > t0) ts.push([t0, t1]);
  }
  return joined(ts, inside);
}
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
