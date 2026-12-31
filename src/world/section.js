// The outline of a building part at any height.
//
// Every part ("shell") is an upright box { x0, z0, x1, z1, y0, y1 } to most of the game. What
// it really looks like is told by a few more properties:
//   rc  [nw, sw, se, ne]   corner radii (0: sharp); up to half the width, so a square box with
//                          the largest radius is a round tower
//   cut true               those corners are cut off straight instead of rounded
//   sec [{ y, x0, z0, x1, z1, rx, rz, a, dy }, ...]
//                          sections from the foot to the top for parts that change on the way
//                          up: tapered, leaning, turned (a, radians), bulging. rx, rz: corner
//                          radii along x and z (an ellipse is a box whose corners meet), dy
//                          { n, e, s, w }: how far the roof falls toward that side (last one)
// The box is always the bounding box of the part, so whoever only asks for the box is safe.
import { rrOutline } from '../gfx/builder.js';

const NIL = [0, 0, 0, 0];
const lerp = (a, b, t) => a + (b - a) * t;
const lerp4 = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t), lerp(p[3], q[3], t)];

// is this part more than a box with softened edges?
export const shaped = (s) => !!s.sec || !!(s.rc && Math.max(s.rc[0], s.rc[1], s.rc[2], s.rc[3]) > 1.2);

// the section of a part at height y
export function secAt(s, y) {
  const S = s.sec;
  if (!S) return { y, x0: s.x0, z0: s.z0, x1: s.x1, z1: s.z1, rx: s.rc || NIL, rz: s.rc || NIL, a: 0 };
  if (y <= S[0].y) return S[0];
  for (let i = 0; i + 1 < S.length; i++) {
    const p = S[i], q = S[i + 1];
    if (y > q.y) continue;
    const t = q.y - p.y < 1e-6 ? 1 : (y - p.y) / (q.y - p.y);
    return { y, x0: lerp(p.x0, q.x0, t), z0: lerp(p.z0, q.z0, t), x1: lerp(p.x1, q.x1, t), z1: lerp(p.z1, q.z1, t), rx: lerp4(p.rx, q.rx, t), rz: lerp4(p.rz, q.rz, t), a: lerp(p.a || 0, q.a || 0, t) };
  }
  return S[S.length - 1];
}

// The points of a section, n -> w -> s -> e like rrOutline (outward walls from point i to
// i + 1), always 4 * (seg + 1) of them. { x, z, nx, nz, k }: k the corner (-1: the wall beside
// it is flat and gets its own normal). o: grown by that much.
const A0 = [-Math.PI / 2, -Math.PI, -1.5 * Math.PI, -2 * Math.PI], SX = [1, 1, -1, -1], SZ = [1, -1, -1, 1];
export function secOutline(q, seg, cut = false, o = 0) {
  const out = [], x0 = q.x0 - o, z0 = q.z0 - o, x1 = q.x1 + o, z1 = q.z1 + o;
  const X = [x0, x0, x1, x1], Z = [z0, z1, z1, z0], mx = (q.x0 + q.x1) / 2, mz = (q.z0 + q.z1) / 2;
  const c = Math.cos(q.a || 0), n = Math.sin(q.a || 0), kx = (x1 - x0) / 2, kz = (z1 - z0) / 2;
  const put = (x, z, nx, nz, k) => { const u = x - mx, v = z - mz; out.push({ x: mx + u * c + v * n, z: mz - u * n + v * c, nx: nx * c + nz * n, nz: -nx * n + nz * c, k }); };
  for (let k = 0; k < 4; k++) {
    const rx = q.rx[k] > 0.01 ? Math.min(kx, Math.max(0.012, q.rx[k] + (cut ? o * 0.586 : o))) : 0, rz = q.rz[k] > 0.01 ? Math.min(kz, Math.max(0.012, q.rz[k] + (cut ? o * 0.586 : o))) : 0;
    const ox = X[k] + SX[k] * rx, oz = Z[k] + SZ[k] * rz;
    for (let i = 0; i <= seg; i++) {
      const a = A0[k] - (i / seg) * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      let nx = ca * rz, nz = sa * rx; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
      put(ox + ca * rx, oz + sa * rz, nx, nz, cut || !rx ? -1 : k);
    }
  }
  return out;
}
// The outline of a part's roof (or at height y), grown by o. Plain boxes give the points of rrOutline.
export function outlineOf(s, o = 0, y = s.y1) {
  if (s.sec) return secOutline(secAt(s, y), s.cut ? 1 : s.seg || 6, !!s.cut, o);
  const rc = s.rc || NIL;
  if (s.cut) return dedupe(secOutline({ x0: s.x0, z0: s.z0, x1: s.x1, z1: s.z1, rx: rc, rz: rc }, 1, true, o));
  return rrOutline(s.x0 - o, s.z0 - o, s.x1 + o, s.z1 + o, rc.map((v) => (v > 0.01 ? Math.max(0.012, v + o) : 0)), s.seg || 2);
}
function dedupe(p) { return p.filter((q, i) => { const r = p[(i + 1) % p.length]; return Math.hypot(q.x - r.x, q.z - r.z) > 1e-3; }); }

// The largest upright box that fits into a part between two heights (whole part: y0..y1).
export function rectAt(s, ya = s.y0, yb = s.y1) {
  if (!s.sec && !s.rc) return { x0: s.x0, z0: s.z0, x1: s.x1, z1: s.z1 };
  const Q = [secAt(s, ya), secAt(s, yb)];
  if (s.sec) for (const q of s.sec) if (q.y > ya && q.y < yb) Q.push(q);
  let best = null, ba = -Infinity;
  for (let i = 0; i <= 4; i++) {
    const t = i / 4, fx = s.cut ? t : 1 - Math.cos((t * Math.PI) / 2), fz = s.cut ? 1 - t : 1 - Math.sin((t * Math.PI) / 2);
    const r = { x0: -Infinity, z0: -Infinity, x1: Infinity, z1: Infinity };
    for (const q of Q) {
      const [r0, r1, r2, r3] = q.rx, [t0, t1, t2, t3] = q.rz;
      let x0 = q.x0 + fx * Math.max(r0, r1), x1 = q.x1 - fx * Math.max(r2, r3), z0 = q.z0 + fz * Math.max(t0, t3), z1 = q.z1 - fz * Math.max(t1, t2);
      if (q.a) {
        const w = x1 - x0, d = z1 - z0, c = Math.abs(Math.cos(q.a)), n = Math.abs(Math.sin(q.a)), k = Math.min(w / (w * c + d * n), d / (w * n + d * c));
        const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; x0 = mx - (w * k) / 2; x1 = mx + (w * k) / 2; z0 = mz - (d * k) / 2; z1 = mz + (d * k) / 2;
      }
      r.x0 = Math.max(r.x0, x0); r.x1 = Math.min(r.x1, x1); r.z0 = Math.max(r.z0, z0); r.z1 = Math.min(r.z1, z1);
    }
    const w = r.x1 - r.x0, d = r.z1 - r.z0, a = w > 0 && d > 0 ? w * d : -1;
    if (a > ba + 1e-6) { ba = a; best = r; }
  }
  return ba > 0 ? best : null;
}

// the lowest point of the roof (one that falls to a side) and its height at a point
export function roofLow(s) { const q = s.sec && s.sec[s.sec.length - 1].dy; return q ? s.y1 - Math.max(q.n || 0, q.s || 0) - Math.max(q.e || 0, q.w || 0) : s.y1; }
export function roofY(s, x, z) {
  const q = s.sec && s.sec[s.sec.length - 1], d = q && q.dy;
  if (!d) return s.y1;
  const u = (x - q.x0) / (q.x1 - q.x0 || 1), v = (z - q.z0) / (q.z1 - q.z0 || 1);
  return s.y1 - (d.e || 0) * u - (d.w || 0) * (1 - u) - (d.s || 0) * v - (d.n || 0) * (1 - v);
}

// The roof of a part as a part of its own, for whatever is put on it: the box that fits under
// the outline at the top.
export function roofPlate(s) {
  if (!shaped(s)) return s;
  if (s._rp) return s._rp;
  const q = secAt(s, s.y1), r = rectAt({ ...s, y0: s.y1 - 0.01, sec: s.sec ? [q] : undefined }, s.y1 - 0.01, s.y1) || s;
  return (s._rp = { x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1, y0: s.y0, y1: s.y1, f: s.f, base: s, hasParapet: true, tilted: !!q.dy });
}

// Is a point inside a part at height y (its real shape, not its box)?
export function insideAt(s, x, z, y, tol = 0) {
  if (y < s.y0 - tol || y > s.y1 + tol || x < s.x0 - tol || x > s.x1 + tol || z < s.z0 - tol || z > s.z1 + tol) return false;
  if (!s.sec && !s.rc) return true;
  const q = secAt(s, y), mx = (q.x0 + q.x1) / 2, mz = (q.z0 + q.z1) / 2;
  let u = x - mx, v = z - mz;
  if (q.a) { const c = Math.cos(q.a), n = Math.sin(q.a); [u, v] = [u * c - v * n, u * n + v * c]; }
  const w = (q.x1 - q.x0) / 2, d = (q.z1 - q.z0) / 2;
  if (Math.abs(u) > w + tol || Math.abs(v) > d + tol) return false;
  const k = u < 0 ? (v < 0 ? 0 : 1) : v < 0 ? 3 : 2, rx = Math.min(w, q.rx[k]), rz = Math.min(d, q.rz[k]);
  const p = Math.abs(u) - (w - rx), t = Math.abs(v) - (d - rz);
  if (rx < 0.01 || rz < 0.01 || p <= 0 || t <= 0) return true;
  return s.cut ? p / rx + t / rz <= 1 + tol : (p / rx) ** 2 + (t / rz) ** 2 <= 1 + tol;
}

// The part as upright boxes for collisions: strips that follow round and cut corners, and for
// parts that change on the way up a few layers of them.
export function solidRects(s) {
  if (!s.sec) return strips(s, s.rc || NIL, s.rc || NIL, s.cut).map((r) => ({ ...r, y0: s.y0, y1: s.y1 }));
  const n = Math.min(5, Math.max(2, s.sec.length - 1)), out = [], h = (roofLow(s) - s.y0) / n;
  for (let i = 0; i < n; i++) {
    const ya = s.y0 + i * h, yb = ya + h, q = secAt(s, (ya + yb) / 2);
    if (q.a) { const r = rectAt({ ...s, sec: [q] }, q.y, q.y); if (r) out.push({ ...r, y0: ya, y1: yb }); } else for (const r of strips(q, q.rx, q.rz, s.cut)) out.push({ ...r, y0: ya, y1: yb });
  }
  return out;
}
function strips(s, RX, RZ, cut) {
  const rx = RX.map((r) => (r > 0.5 ? r : 0)), rz = RZ.map((r, i) => (rx[i] ? r : 0));
  if (!rx.some((r) => r)) return [{ x0: s.x0, z0: s.z0, x1: s.x1, z1: s.z1 }];
  const cuts = [s.z0, s.z1];
  const ins = (k, t) => (t >= rz[k] || !rz[k] ? 0 : cut ? rx[k] * (1 - t / rz[k]) : rx[k] * (1 - Math.sqrt(Math.max(0, 1 - (1 - t / rz[k]) ** 2))));
  for (const [r, z, d] of [[Math.max(rz[0], rz[3]), s.z0, 1], [Math.max(rz[1], rz[2]), s.z1, -1]]) {
    const n = r ? Math.max(2, Math.min(9, Math.ceil(r / 0.5))) : 0;
    for (let i = 1; i <= n; i++) cuts.push(z + d * r * (cut ? i / n : 1 - Math.cos((i / n) * Math.PI / 2)));
  }
  cuts.sort((a, c) => a - c);
  const out = [];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const z0 = cuts[i], z1 = cuts[i + 1], m = (z0 + z1) / 2;
    if (z1 - z0 < 0.02) continue;
    const x0 = s.x0 + Math.max(ins(0, m - s.z0), ins(1, s.z1 - m)), x1 = s.x1 - Math.max(ins(3, m - s.z0), ins(2, s.z1 - m));
    if (x1 - x0 < 0.1) continue;
    const q = out[out.length - 1];
    if (q && Math.abs(q.x0 - x0) < 0.02 && Math.abs(q.x1 - x1) < 0.02) q.z1 = z1; else out.push({ x0, z0, x1, z1 });
  }
  return out;
}
