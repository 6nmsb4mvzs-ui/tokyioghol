// Central Park: the large rectangular park in the middle of the loop line, north of the
// river. A low stone wall with gates, a loop drive, footpaths, the Mall with its double
// tree rows, a terrace and fountain on the lake, an arched footbridge, the reservoir with a
// running track, a bandshell with seating, the Great Lawn and the North Meadow with
// ballfields, a gazebo on the east pond, the Ramble woods with rock outcrops, lamps and
// benches. The lake, reservoir and pond themselves come from the geography (geo.js) and
// their stone edges from shore.js; this only lays out what is around them.
import { RNG } from '../core/rng.js';
import { L } from '../gfx/textures.js';
import { F_GROUND, F_GLASS, F_CUTOUT } from '../gfx/builder.js';
import { segDist } from './layout.js';
import { tree, streetLamp, bench } from './props.js';
import { forestTree, shrub, flowerBed } from './specials.js';

const CURB = 0.14;

// ------------------------------------------------------------------ small geometry helpers
function catmullOpen(P, sub = 4) {
  if (P.length < 3) return P.map((p) => [p[0], p[1]]);
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < sub; k++) {
      const t = k / sub, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push([P[P.length - 1][0], P[P.length - 1][1]]);
  return out;
}
// closed loop through the points, resampled to about `step` metres
function closedLoop(P, step = 4) {
  const n = P.length, out = [];
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const sub = Math.max(1, Math.round(len / step));
    for (let k = 0; k < sub; k++) {
      const t = k / sub, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  return out;
}
function centroid(poly) {
  let x = 0, z = 0;
  for (const p of poly) { x += p[0]; z += p[1]; }
  return [x / poly.length, z / poly.length];
}
// grow a star-shaped polygon radially from its centroid
function grow(poly, d) {
  const [cx, cz] = centroid(poly);
  return poly.map((p) => { const dx = p[0] - cx, dz = p[1] - cz, l = Math.hypot(dx, dz) || 1; return [p[0] + (dx / l) * d, p[1] + (dz / l) * d]; });
}
// the span of a polygon along the line x = c (axis 'x', returns z range) or z = c (axis 'z')
function polySpan(poly, axis, c) {
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const [ac, bc, ao, bo] = axis === 'x' ? [a[0], b[0], a[1], b[1]] : [a[1], b[1], a[0], b[0]];
    if ((ac - c) * (bc - c) > 0 || ac === bc) continue;
    const t = (c - ac) / (bc - ac), o = ao + (bo - ao) * t;
    lo = Math.min(lo, o); hi = Math.max(hi, o);
  }
  return lo <= hi ? [lo, hi] : null;
}
function ellipse(x, z, rx, rz, n = 48) {
  const out = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; out.push([x + Math.cos(a) * rx, z + Math.sin(a) * rz]); }
  return out;
}
function rrect(x0, z0, x1, z1, r, n = 6) {
  const out = [];
  const C = [[x1 - r, z1 - r, 0], [x0 + r, z1 - r, 1], [x0 + r, z0 + r, 2], [x1 - r, z0 + r, 3]];
  for (const [cx, cz, q] of C) for (let i = 0; i <= n; i++) { const a = (q + i / n) * Math.PI / 2; out.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
  return out;
}
function nearestOn(pts, p, closed = true) {
  let best = null, bd = Infinity;
  const n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1e-9;
    let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const q = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (d < bd) { bd = d; best = q; }
  }
  return best;
}
// an upward-facing quad from four [x, z] corners (any winding)
function upQuad(mb, a, b, c, d, y, uv = [0, 0, 1, 1]) {
  const ny = (b[1] - a[1]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[1] - a[1]);
  if (ny >= 0) mb.quad(a[0], y, a[1], b[0], y, b[1], c[0], y, c[1], d[0], y, d[1], uv[0], uv[1], uv[2], uv[3]);
  else mb.quad(a[0], y, a[1], d[0], y, d[1], c[0], y, c[1], b[0], y, b[1], uv[0], uv[3], uv[2], uv[1]);
}
// filled polygon (fan from its centroid) facing up
function fillPoly(mb, poly, y, tile = 4) {
  const c = centroid(poly);
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    upQuad(mb, c, a, b, b, y, [c[0] / tile, c[1] / tile, b[0] / tile, b[1] / tile]);
  }
}
// strip along a polyline (paths, the drive, the track); closed loops wrap around
function strip(mb, pts, w, y, closed = false, tile = 4) {
  const n = pts.length, hw = w / 2;
  const N = pts.map((p, i) => {
    const a = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
    return [-dz / l, dx / l];
  });
  let s = 0;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const j = (i + 1) % n, a = pts[i], b = pts[j];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const L0 = [a[0] + N[i][0] * hw, a[1] + N[i][1] * hw], R0 = [a[0] - N[i][0] * hw, a[1] - N[i][1] * hw];
    const L1 = [b[0] + N[j][0] * hw, b[1] + N[j][1] * hw], R1 = [b[0] - N[j][0] * hw, b[1] - N[j][1] * hw];
    upQuad(mb, R0, L0, L1, R1, y, [0, s / tile, w / tile, (s + l) / tile]);
    s += l;
  }
}
// points every `step` metres along a polyline, with the left normal
function along(pts, step, closed = false, start = step / 2) {
  const out = [];
  const n = pts.length;
  let carry = start;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
    if (l < 1e-6) continue;
    let t = carry;
    while (t <= l) {
      out.push({ x: a[0] + (dx * t) / l, z: a[1] + (dz * t) / l, nx: -dz / l, nz: dx / l, tx: dx / l, tz: dz / l });
      t += step;
    }
    carry = t - l;
  }
  return out;
}

// ------------------------------------------------------------------ the plan (pure data)
export function planCentralPark(blk, city) {
  const r = { x0: blk.x0 + blk.sw.w, z0: blk.z0 + blk.sw.n, x1: blk.x1 - blk.sw.e, z1: blk.z1 - blk.sw.s };
  const ponds = city.geo.ponds;
  const inPark = (p) => p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1;
  const lake = ponds.find((p) => p.kind === 'lake' && inPark(p));
  const res = ponds.find((p) => p.kind === 'reservoir' && inPark(p));
  const pond = ponds.find((p) => p.kind === 'pond' && inPark(p));
  const wsd = (x, z) => city.waterSD(x, z);
  const P = { r, lake, res, pond, paths: [], shapes: [], lawns: [], fields: [], woods: [], gates: [] };

  // gates in the wall (centre on the boundary, half-width)
  const g = (x, z, hw, side) => { const e = { x, z, hw, side }; P.gates.push(e); return e; };
  const S1 = g(-250, r.z1, 5, 's'), S2 = g(-20, r.z1, 8, 's'), S3 = g(200, r.z1, 5, 's'), S4 = g(332, r.z1, 5, 's');
  const W1 = g(r.x0, -420, 5, 'w'), E1 = g(r.x1, -405, 5, 'e'), E2 = g(r.x1, -505, 5, 'e');
  const N1 = g(-150, r.z0, 5, 'n'), N2 = g(70, r.z0, 5, 'n'), N3 = g(265, r.z0, 5, 'n');
  const out = (e, d = 4) => [e.x + (e.side === 'e' ? d : e.side === 'w' ? -d : 0), e.z + (e.side === 's' ? d : e.side === 'n' ? -d : 0)];
  const inn = (e, d) => out(e, -d);

  // the loop drive: a rounded rectangle kept clear of the water
  {
    const ins = 14;
    let pts = closedLoop(rrect(r.x0 + ins, r.z0 + ins, r.x1 - ins, r.z1 - ins, 40, 4), 4);
    const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    for (let it = 0; it < 6; it++) {
      pts = pts.map((p) => {
        const d = wsd(p[0], p[1]);
        if (d >= 13) return p;
        // push outwards (away from the park centre, mostly across the nearest edge)
        const ex = Math.min(p[0] - r.x0, r.x1 - p[0]), ez = Math.min(p[1] - r.z0, r.z1 - p[1]);
        const nx = ex < ez ? Math.sign(p[0] - cx) : 0, nz = ex < ez ? 0 : Math.sign(p[1] - cz);
        const k = Math.min(13 - d, 4);
        return [Math.max(r.x0 + 7, Math.min(r.x1 - 7, p[0] + nx * k)), Math.max(r.z0 + 7, Math.min(r.z1 - 7, p[1] + nz * k))];
      });
      // relax
      pts = pts.map((p, i) => { const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length]; return [(a[0] + b[0] + 2 * p[0]) / 4, (a[1] + b[1] + 2 * p[1]) / 4]; });
    }
    P.drive = { pts, w: 7, closed: true, kind: 'drive' };
  }
  const drive = P.drive.pts;

  // the lake: terrace with fountain on its east shore, arched bridge at its narrowest
  if (lake) {
    const [lcx, lcz] = centroid(lake.poly);
    // terrace just clear of the water over its whole depth
    const tz = lcz - 5, thz = 11;
    let east = -Infinity;
    for (let z = tz - thz - 4; z <= tz + thz + 4; z += 1) { const s = polySpan(lake.poly, 'z', z); if (s) east = Math.max(east, s[1]); }
    if (!isFinite(east)) east = lcx + 60;
    P.terrace = { x: east + 2 + 13, z: tz, hx: 13, hz: thz };
    // bridge across a narrow part of the lake, as close to its middle as possible, clear of the terrace
    let best = null;
    for (let x = lcx - 80; x <= lcx + 80; x += 1) {
      const s = polySpan(lake.poly, 'x', x);
      if (!s || s[1] - s[0] < 24 || s[1] - s[0] > 46 || x > P.terrace.x - P.terrace.hx - 16) continue;
      if (!best || Math.abs(x - lcx) < Math.abs(best.x - lcx)) best = { x, z0: s[0] - 4, z1: s[1] + 4 };
    }
    P.bridge = best;
    P.lakeLoop = closedLoop(grow(lake.poly, 10), 4);
    P.paths.push({ pts: P.lakeLoop, w: 4, closed: true, kind: 'foot' });
    if (best) P.paths.push({ pts: [[best.x, best.z0 - 12], [best.x, best.z0]], w: 3.4, kind: 'foot' }, { pts: [[best.x, best.z1], [best.x, best.z1 + 12]], w: 3.4, kind: 'foot' });
    P.shapes.push({ k: 'rect', x0: P.terrace.x - P.terrace.hx, z0: P.terrace.z - P.terrace.hz, x1: P.terrace.x + P.terrace.hx, z1: P.terrace.z + P.terrace.hz });
  }
  const T = P.terrace || { x: -40, z: -345, hx: 13, hz: 11 };

  // the Mall: a straight promenade from the south gate up to the terrace
  P.mall = { a: inn(S2, -4), b: [T.x + 4, T.z + T.hz], w: 10 };
  P.paths.push({ pts: [P.mall.a, P.mall.b], w: 10, kind: 'mall' });

  // the reservoir: running track and fence around it
  if (res) {
    const x0 = res.x - res.rx, x1 = res.x + res.rx, z0 = res.z - res.rz, z1 = res.z + res.rz;
    P.track = { pts: closedLoop(rrect(x0 - 7, z0 - 7, x1 + 7, z1 + 7, 25, 6), 4), w: 4, closed: true, kind: 'track' };
    P.fence = closedLoop(rrect(x0 - 3, z0 - 3, x1 + 3, z1 + 3, 21, 6), 3);
    P.paths.push(P.track);
    P.shapes.push({ k: 'rect', x0: x0 - 12, z0: z0 - 12, x1: x1 + 12, z1: z1 + 12 });
  }
  const track = P.track ? P.track.pts : null;

  // bandshell south of the reservoir facing south, with rows of seats
  P.band = { x: T.x + 46, z: (res ? res.z + res.rz + 14 : T.z - 50) + 10 };
  P.seats = { x0: P.band.x - 13, x1: P.band.x + 13, z0: P.band.z + 11, z1: P.band.z + 25 };
  P.shapes.push({ k: 'rect', x0: P.band.x - 14, z0: P.band.z - 12, x1: P.band.x + 14, z1: P.seats.z1 + 2 });

  // Great Lawn (oval) with two ballfields, ringed by a path
  const GL = { x: 135, z: -343, rx: 80, rz: 43 };
  if (res) GL.z = Math.max(GL.z, res.z + res.rz + 7 + 2 + 6 + GL.rz + 3);
  P.lawns.push({ k: 'ell', ...GL, fence: true });
  P.shapes.push({ k: 'ell', x: GL.x, z: GL.z, rx: GL.rx + 2, rz: GL.rz + 2 });
  const glRing = closedLoop(ellipse(GL.x, GL.z, GL.rx + 6, GL.rz + 6, 24), 4);
  P.paths.push({ pts: glRing, w: 4, closed: true, kind: 'foot' });
  P.fields.push({ x: GL.x - GL.rx + 9, z: GL.z, dx: 1, dz: 0 }, { x: GL.x + GL.rx - 9, z: GL.z, dx: -1, dz: 0 });

  // North Meadow with two ballfields at opposite corners
  const NM = { x0: (res ? res.x + res.rx + 20 : 186), z0: r.z0 + 28, x1: r.x1 - 27, z1: (res ? res.z + res.rz - 22 : -446) };
  P.lawns.push({ k: 'rect', ...NM });
  P.shapes.push({ k: 'rect', x0: NM.x0 - 1, z0: NM.z0 - 1, x1: NM.x1 + 1, z1: NM.z1 + 1 });
  const s2 = Math.SQRT1_2;
  P.fields.push({ x: NM.x0 + 7, z: NM.z0 + 7, dx: s2, dz: s2 }, { x: NM.x1 - 7, z: NM.z1 - 7, dx: -s2, dz: -s2 });
  const nmRing = closedLoop(rrect(NM.x0 - 5, NM.z0 - 5, NM.x1 + 5, NM.z1 + 5, 12, 4), 4);
  P.paths.push({ pts: nmRing, w: 3.6, closed: true, kind: 'foot' });

  // West Meadow between the west drive and the lake
  if (lake) {
    const sp = polySpan(lake.poly, 'z', centroid(lake.poly)[1]);
    const WM = { x0: r.x0 + 24, z0: -398, x1: Math.min(sp ? sp[0] - 18 : -250, -240), z1: r.z1 - 26 };
    if (WM.x1 - WM.x0 > 30) { P.lawns.push({ k: 'rect', ...WM }); P.shapes.push({ k: 'rect', x0: WM.x0 - 1, z0: WM.z0 - 1, x1: WM.x1 + 1, z1: WM.z1 + 1 }); }
  }

  // the east pond: a loop around it and a walkway out to a gazebo
  if (pond) {
    const [pcx, pcz] = centroid(pond.poly);
    P.pondLoop = closedLoop(grow(pond.poly, 8), 4);
    P.paths.push({ pts: P.pondLoop, w: 3.6, closed: true, kind: 'foot' });
    const s = polySpan(pond.poly, 'x', pcx);
    if (s) P.gazebo = { x: pcx, z: pcz, r: 4.6, walk: [s[1] + 4, pcz + 4.6] };
  }

  // footpaths between the gates, the loops and the features
  const snap = (loop, p) => (loop ? nearestOn(loop, p) : p);
  const foot = (pts, w = 4, kind = 'foot') => { P.paths.push({ pts: catmullOpen(pts, 5), w, kind }); };
  const lakeLoop = P.lakeLoop;
  foot([out(S1), inn(S1, 20), snap(lakeLoop, inn(S1, 40))]);
  foot([out(W1), inn(W1, 22), [W1.x + 50, W1.z + 8], snap(lakeLoop, [W1.x + 70, W1.z + 20])]);
  foot([[T.x + T.hx, T.z - 4], [P.seats.x0 - 4, P.seats.z1 + 4], [P.seats.x1 + 4, P.seats.z1 + 4], snap(glRing, [GL.x - GL.rx - 6, GL.z])]);
  foot([[P.band.x + 15, P.band.z], snap(track, [P.band.x + 30, P.band.z - 30])]);
  foot([out(S3), inn(S3, 18), snap(glRing, [S3.x, GL.z + GL.rz])]);
  foot([snap(glRing, [GL.x, GL.z - GL.rz - 6]), snap(track, [GL.x, GL.z - GL.rz - 20])]);
  if (pond) {
    foot([snap(glRing, [GL.x + GL.rx + 6, GL.z]), snap(P.pondLoop, [GL.x + GL.rx + 30, GL.z])]);
    foot([out(S4), inn(S4, 10), snap(P.pondLoop, inn(S4, 30))]);
    foot([out(E1), inn(E1, 16), snap(P.pondLoop, inn(E1, 40))]);
  }
  foot([out(E2), inn(E2, 10), snap(nmRing, inn(E2, 30))]);
  foot([out(N3), snap(nmRing, inn(N3, 30))]);
  foot([snap(nmRing, [NM.x0 - 5, (NM.z0 + NM.z1) / 2]), snap(track, [NM.x0 - 30, (NM.z0 + NM.z1) / 2])]);
  foot([out(N2), snap(track, inn(N2, 40))]);
  if (pond && track) foot([snap(nmRing, [NM.x1 - 20, NM.z1 + 5]), [NM.x1 - 10, NM.z1 + 30], snap(P.pondLoop, [NM.x1 - 10, NM.z1 + 60])]);
  // Ramble trails: narrow and winding through the woods
  const br = P.bridge;
  if (br) foot([out(N1), inn(N1, 30), [N1.x - 18, N1.z + 70], [br.x + 10, br.z0 - 40], [br.x, br.z0 - 12]], 3, 'trail');
  foot([[W1.x + 30, W1.z - 2], [W1.x + 70, W1.z - 40], [W1.x + 130, W1.z - 62], [W1.x + 190, W1.z - 40], [W1.x + 240, W1.z - 26], track ? snap(track, [W1.x + 290, W1.z - 26]) : [W1.x + 290, W1.z - 26]], 3, 'trail');
  if (lakeLoop) foot([snap(lakeLoop, [W1.x + 110, W1.z + 10]), [W1.x + 95, W1.z - 50], [W1.x + 120, W1.z - 110], [W1.x + 70, W1.z - 135]], 3, 'trail');

  // the Ramble woods (north of the lake) and the denser corner woods
  if (lake) {
    const lz = Math.min(...lake.poly.map((p) => p[1]));
    P.woods.push({ x0: r.x0 + 20, z0: r.z0 + 20, x1: (res ? res.x - res.rx - 14 : T.x + 10), z1: lz - 6, dense: true });
  }
  P.woods.push({ x0: r.x1 - 60, z0: r.z1 - 40, x1: r.x1 - 18, z1: r.z1 - 14, dense: true });

  // everything that keeps trees and rocks away
  P.allPaths = [P.drive, ...P.paths];
  P.busy = (x, z, m = 0) => {
    if (x < r.x0 + 8 || x > r.x1 - 8 || z < r.z0 + 8 || z > r.z1 - 8) return true;
    if (wsd(x, z) < 4 + m) return true;
    for (const s of P.shapes) {
      if (s.k === 'rect' && x > s.x0 - m && x < s.x1 + m && z > s.z0 - m && z < s.z1 + m) return true;
      if (s.k === 'ell' && ((x - s.x) / (s.rx + m)) ** 2 + ((z - s.z) / (s.rz + m)) ** 2 < 1) return true;
    }
    for (const p of P.allPaths) {
      const n = p.pts.length;
      for (let i = 0; i < (p.closed ? n : n - 1); i++) {
        const a = p.pts[i], b = p.pts[(i + 1) % n];
        if (Math.abs(x - a[0]) > 40 && Math.abs(x - b[0]) > 40) continue;
        if (segDist(x, z, a[0], a[1], b[0], b[1]) < p.w / 2 + 1.5 + m) return true;
      }
    }
    if (P.gazebo && Math.hypot(x - P.gazebo.x, z - P.gazebo.z) < 10 + m) return true;
    return false;
  };
  return P;
}

// ------------------------------------------------------------------ build
export function centralPark(blk, ctx, city) {
  const P = planCentralPark(blk, city);
  const mb = ctx.mb, rng = new RNG(blk.seed || 4242);
  const r = P.r;
  const yP = CURB + 0.02;

  // lawns: lighter mown grass
  mb.reset().mat(L.GRASS, 0, F_GROUND).hex('#cfe6b0');
  for (const l of P.lawns) {
    if (l.k === 'ell') fillPoly(mb, ellipse(l.x, l.z, l.rx, l.rz, 40), CURB + 0.008, 5);
    else mb.flat(l.x0, l.z0, l.x1, l.z1, CURB + 0.008, 5);
  }
  for (const f of P.fields) ballfield(ctx, f, rng);

  // the drive, paths, the Mall, the track
  mb.reset().mat(L.ASPHALT, 0, F_GROUND).hex('#c4c2be');
  strip(mb, P.drive.pts, P.drive.w, CURB + 0.012, true, 5);
  // drive edge lines
  mb.mat(L.PAINT, 0, F_GROUND).hex('#e8e4d8');
  {
    const pts = P.drive.pts, n = pts.length;
    for (const side of [-1, 1]) {
      const off = pts.map((p, i) => {
        const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
        return [p[0] - (dz / l) * side * 3.1, p[1] + (dx / l) * side * 3.1];
      });
      strip(mb, off, 0.14, CURB + 0.016, true, 1);
    }
  }
  for (const p of P.paths) {
    if (p.kind === 'mall') mb.reset().mat(L.PLAZA, 0, F_GROUND).hex('#e6e0d4');
    else if (p.kind === 'track') mb.reset().mat(L.DIRT, 0, F_GROUND).hex('#e8c8a8');
    else if (p.kind === 'trail') mb.reset().mat(L.DIRT, 0, F_GROUND).hex('#d8ccb8');
    else mb.reset().mat(L.ASPHALT_LIGHT, 0, F_GROUND).hex('#d4d0c8');
    const y = p.kind === 'mall' ? yP + 0.006 : p.kind === 'trail' ? yP - 0.002 : yP;
    strip(mb, p.pts, p.w, y, !!p.closed, p.kind === 'mall' ? 4 : 3);
  }

  wall(ctx, P);
  if (P.terrace) terrace(ctx, P, rng);
  if (P.bridge) archBridge(ctx, P.bridge.x, P.bridge.z0, P.bridge.z1, 3.6, 1.9, P.lake.water);
  if (P.fence) ironFence(ctx, P.fence);
  bandshell(ctx, P.band.x, P.band.z, P.seats);
  if (P.lawns[0] && P.lawns[0].fence) lawnFence(ctx, P.lawns[0], P);
  if (P.gazebo) gazebo(ctx, P.gazebo, P.pond.water);
  rowboats(ctx, P, rng);

  // trees: the Mall rows, the perimeter row, cherries by the water, woods and scattered
  const treeAt = [];
  const plant = (x, z, kind, s, fancy) => {
    if (fancy) tree(ctx, x, z, kind, s, CURB); else forestTree(ctx, x, z, rng, kind);
    treeAt.push([x, z]);
  };
  {
    const [ax, az] = P.mall.a, [bx, bz] = P.mall.b;
    const l = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / l, tz = (bz - az) / l, nx = -tz, nz = tx;
    for (let t = 10; t < l - 4; t += 9) {
      for (const side of [-1, 1]) for (const o of [7.2, 12.5]) {
        const x = ax + tx * t + nx * side * o, z = az + tz * t + nz * side * o;
        if (city.waterSD(x, z) < 5) continue;
        plant(x, z, 'zelkova', o < 10 ? 1.45 : 1.25, true);
      }
      // benches between the inner rows facing the promenade
      if (((t - 10) / 9) % 2 === 1) for (const side of [-1, 1]) {
        const x = ax + tx * t + nx * side * 5.6, z = az + tz * t + nz * side * 5.6;
        bench(mb, x, z, Math.atan2(-nx * side, -nz * side));
      }
    }
  }
  // perimeter row inside the wall
  for (const side of ['n', 's', 'w', 'e']) {
    const horiz = side === 'n' || side === 's';
    const c = side === 'n' ? r.z0 + 6 : side === 's' ? r.z1 - 6 : side === 'w' ? r.x0 + 6 : r.x1 - 6;
    const a0 = horiz ? r.x0 + 8 : r.z0 + 8, a1 = horiz ? r.x1 - 8 : r.z1 - 8;
    for (let a = a0; a < a1; a += 11) {
      const x = horiz ? a : c, z = horiz ? c : a;
      if (P.gates.some((g) => Math.hypot(g.x - x, g.z - z) < g.hw + 6)) continue;
      if (P.allPaths.some((p) => nearPts(p, x, z, p.w / 2 + 2))) continue;
      plant(x, z, rng.chance(0.2) ? 'pine' : 'broad', 1, false);
    }
  }
  // cherries around the pond and along the south side of the lake
  if (P.pondLoop) for (const q of along(P.pondLoop, 9, true)) {
    const x = q.x - q.nx * 3.6, z = q.z - q.nz * 3.6;
    const o = city.waterSD(x, z) < 6 ? [q.x + q.nx * 3.6, q.z + q.nz * 3.6] : [x, z];
    if (city.waterSD(o[0], o[1]) < 4 || P.allPaths.some((p) => p !== P.paths.find((pp) => pp.pts === P.pondLoop) && nearPts(p, o[0], o[1], p.w / 2 + 1.5))) continue;
    plant(o[0], o[1], 'cherry', rng.range(1.1, 1.4), true);
  }
  if (P.lakeLoop) {
    const [, lcz] = centroid(P.lake.poly);
    for (const q of along(P.lakeLoop, 13, true)) {
      if (q.z < lcz + 10) continue;
      for (const o of [3.8, -3.8]) {
        const x = q.x + q.nx * o, z = q.z + q.nz * o;
        if (city.waterSD(x, z) < 6 || P.busy(x, z, -1.2)) continue;
        plant(x, z, 'cherry', rng.range(1.0, 1.3), true);
        break;
      }
    }
  }
  // woods with an understory of shrubs
  for (const w of P.woods) {
    const step = 6;
    for (let x = w.x0; x < w.x1; x += step) for (let z = w.z0; z < w.z1; z += step) {
      const px = x + rng.range(-2.4, 2.4), pz = z + rng.range(-2.4, 2.4);
      if (rng.chance(0.06) || P.busy(px, pz, 1)) continue;
      plant(px, pz, rng.chance(0.3) ? 'pine' : 'broad', 1, false);
      if (rng.chance(0.55)) {
        const sx = px + rng.range(-2.8, 2.8), sz = pz + rng.range(-2.8, 2.8);
        if (!P.busy(sx, sz, -0.6)) shrub(ctx, sx, sz, rng, rng.range(0.8, 1.4));
      }
    }
  }
  // the rest of the park: groves between the lawns rather than open grass
  const inWoods = (x, z) => P.woods.some((w) => x > w.x0 - 4 && x < w.x1 + 4 && z > w.z0 - 4 && z < w.z1 + 4);
  for (let x = r.x0 + 12; x < r.x1 - 10; x += 7) for (let z = r.z0 + 12; z < r.z1 - 10; z += 7) {
    const px = x + rng.range(-2.8, 2.8), pz = z + rng.range(-2.8, 2.8);
    if (inWoods(px, pz) || !rng.chance(0.82) || P.busy(px, pz, 1.5)) continue;
    if (treeAt.some((t) => Math.abs(t[0] - px) < 4 && Math.abs(t[1] - pz) < 4)) continue;
    const k = rng.next();
    plant(px, pz, k < 0.14 ? 'cherry' : k < 0.3 ? 'pine' : 'broad', 1, false);
    if (rng.chance(0.4)) {
      const sx = px + rng.range(-3, 3), sz = pz + rng.range(-3, 3);
      if (!P.busy(sx, sz, -0.6)) shrub(ctx, sx, sz, rng, rng.range(0.8, 1.3), CURB, 0.2);
    }
  }
  // shrub borders along the paths and the drive, flowering azaleas here and there
  const inShape = (x, z, m) => P.shapes.some((s) => (s.k === 'rect' && x > s.x0 - m && x < s.x1 + m && z > s.z0 - m && z < s.z1 + m) || (s.k === 'ell' && ((x - s.x) / (s.rx + m)) ** 2 + ((z - s.z) / (s.rz + m)) ** 2 < 1));
  for (const p of P.allPaths) {
    if (p.kind === 'track') continue;
    for (const q of along(p.pts, 3.4, !!p.closed)) {
      for (const side of [-1, 1]) {
        if (!rng.chance(p.kind === 'trail' ? 0.6 : 0.5)) continue;
        const o = p.w / 2 + rng.range(1.5, 2.6);
        const x = q.x + q.nx * side * o, z = q.z + q.nz * side * o;
        if (inShape(x, z, 1) || P.busy(x, z, -1.4) || city.waterSD(x, z) < 3) continue;
        if (treeAt.some((t) => Math.abs(t[0] - x) < 1.2 && Math.abs(t[1] - z) < 1.2)) continue;
        shrub(ctx, x, z, rng, rng.range(0.7, 1.15), CURB, 0.3);
      }
    }
  }
  // flower beds inside the gates
  for (const g of P.gates) {
    const horiz = g.side === 'n' || g.side === 's';
    const inw = g.side === 'n' ? 1 : g.side === 's' ? -1 : g.side === 'w' ? 1 : -1;
    for (const sx of [-1, 1]) {
      const a = sx * (g.hw + 3.2), d0 = 3, d1 = 9;
      const bx0 = horiz ? g.x + a - 1.4 : g.x + inw * d0, bx1 = horiz ? g.x + a + 1.4 : g.x + inw * d1;
      const bz0 = horiz ? g.z + inw * d0 : g.z + a - 1.4, bz1 = horiz ? g.z + inw * d1 : g.z + a + 1.4;
      const x0 = Math.min(bx0, bx1), x1 = Math.max(bx0, bx1), z0 = Math.min(bz0, bz1), z1 = Math.max(bz0, bz1);
      if (P.allPaths.some((p) => nearPts(p, (x0 + x1) / 2, (z0 + z1) / 2, p.w / 2 + 2))) continue;
      flowerBed(ctx, x0, z0, x1, z1, rng);
    }
  }
  // rock outcrops in the Ramble and at the meadow edges
  let rocks = 0;
  for (let k = 0; k < 160 && rocks < 26; k++) {
    const w = rng.chance(0.75) && P.woods[0] ? P.woods[0] : null;
    const x = w ? rng.range(w.x0, w.x1) : rng.range(r.x0 + 20, r.x1 - 20), z = w ? rng.range(w.z0, w.z1) : rng.range(r.z0 + 20, r.z1 - 20);
    if (P.busy(x, z, 3) || treeAt.some((t) => Math.hypot(t[0] - x, t[1] - z) < 3.5)) continue;
    outcrop(ctx, x, z, rng.range(2.2, 5.5), rng);
    rocks++;
  }

  // lamps: along the drive, the Mall and the footpaths
  const lampsAlong = (pts, closed, step, off, both) => {
    for (const q of along(pts, step, closed)) {
      for (const side of both ? [1, -1] : [((Math.round(q.x * 0.1 + q.z * 0.1)) & 1) ? 1 : -1]) {
        const x = q.x + q.nx * side * off, z = q.z + q.nz * side * off;
        if (city.waterSD(x, z) < 2.5 || treeAt.some((t) => Math.abs(t[0] - x) < 1.2 && Math.abs(t[1] - z) < 1.2)) continue;
        streetLamp(ctx, x, z, Math.atan2(-q.nx * side, -q.nz * side), 'classic', 0.05 + rng.next() * 0.15);
      }
    }
  };
  lampsAlong(P.drive.pts, true, 34, 4.3, false);
  lampsAlong([P.mall.a, P.mall.b], false, 18, 5.4, true);
  for (const p of P.paths) {
    if (p.kind === 'mall') continue;
    lampsAlong(p.pts, !!p.closed, p.kind === 'trail' ? 40 : 30, p.w / 2 + 0.7, false);
  }
  // benches facing the lake and the Great Lawn
  if (P.lakeLoop) for (const q of along(P.lakeLoop, 22, true, 6)) {
    const [cx, cz] = centroid(P.lake.poly);
    const s = (q.x - cx) * q.nx + (q.z - cz) * q.nz > 0 ? -1 : 1; // side facing the water
    const x = q.x + q.nx * s * 2.8, z = q.z + q.nz * s * 2.8;
    if (city.waterSD(x, z) < 1.5) continue;
    bench(mb, x, z, Math.atan2(q.nx * s, q.nz * s));
  }
  mb.reset().white();
}

function nearPts(p, x, z, d) {
  const n = p.pts.length;
  for (let i = 0; i < (p.closed ? n : n - 1); i++) {
    const a = p.pts[i], b = p.pts[(i + 1) % n];
    if (segDist(x, z, a[0], a[1], b[0], b[1]) < d) return true;
  }
  return false;
}

// ------------------------------------------------------------------ pieces
// low stone wall with capstones along the park edge, pillars at the gates
function wall(ctx, P) {
  const mb = ctx.mb, r = P.r, H = 0.62, T = 0.45, o = 0.6;
  const edges = [
    { side: 'n', a0: r.x0, a1: r.x1, c: r.z0 + o },
    { side: 's', a0: r.x0, a1: r.x1, c: r.z1 - o },
    { side: 'w', a0: r.z0, a1: r.z1, c: r.x0 + o },
    { side: 'e', a0: r.z0, a1: r.z1, c: r.x1 - o },
  ];
  for (const e of edges) {
    const horiz = e.side === 'n' || e.side === 's';
    const gaps = P.gates.filter((g) => g.side === e.side).map((g) => [(horiz ? g.x : g.z) - g.hw, (horiz ? g.x : g.z) + g.hw]).sort((a, b) => a[0] - b[0]);
    const runs = [];
    let a = e.a0 + o;
    for (const [g0, g1] of gaps) { if (g0 > a) runs.push([a, g0]); a = Math.max(a, g1); }
    if (e.a1 - o > a) runs.push([a, e.a1 - o]);
    for (const [a0, a1] of runs) {
      const bx = (lo, hi, y0, y1, t) => (horiz ? [lo, y0, e.c - t, hi, y1, e.c + t] : [e.c - t, y0, lo, e.c + t, y1, hi]);
      mb.reset().mat(L.CONCRETE, 0, 0, 0.6).hex('#b4ac9c');
      mb.box(...bx(a0, a1, 0, CURB + H - 0.08, T / 2), { top: false });
      mb.mat(L.CONCRETE).hex('#cfc8b8').box(...bx(a0 - 0.05, a1 + 0.05, CURB + H - 0.08, CURB + H, T / 2 + 0.06));
      const c = bx(a0, a1, 0, CURB + H, T / 2);
      ctx.box(c[0], c[1], c[2], c[3], c[4], c[5]);
    }
    // gate pillars
    for (const [g0, g1] of gaps) for (const a of [g0, g1]) {
      const x = horiz ? a : e.c, z = horiz ? e.c : a;
      mb.reset().mat(L.CONCRETE).hex('#c2baa8').box(x - 0.45, 0, z - 0.45, x + 0.45, CURB + 1.5, z + 0.45);
      mb.hex('#d6d0c0').box(x - 0.55, CURB + 1.5, z - 0.55, x + 0.55, CURB + 1.66, z + 0.55);
      ctx.box(x - 0.45, 0, z - 0.45, x + 0.45, CURB + 1.66, z + 0.45);
    }
  }
}

// paved terrace on the lake with a two-tier fountain and a balustrade on the water side
function terrace(ctx, P, rng) {
  const mb = ctx.mb, t = P.terrace;
  const x0 = t.x - t.hx, x1 = t.x + t.hx, z0 = t.z - t.hz, z1 = t.z + t.hz;
  mb.reset().mat(L.PLAZA, 0, F_GROUND).hex('#ece4d4').flat(x0, z0, x1, z1, CURB + 0.03, 3);
  // balustrade along the west (water) edge with a gap in the middle for the lake path
  mb.mat(L.CONCRETE).hex('#ddd6c6');
  for (const [za, zb] of [[z0, t.z - 3], [t.z + 3, z1]]) {
    mb.box(x0 - 0.3, CURB, za, x0 + 0.3, CURB + 0.95, zb, { tile: 2 });
    mb.hex('#ebe5d8').box(x0 - 0.38, CURB + 0.95, za, x0 + 0.38, CURB + 1.05, zb);
    mb.hex('#ddd6c6');
    ctx.box(x0 - 0.3, 0, za, x0 + 0.3, CURB + 1.05, zb);
  }
  // fountain
  const fx = t.x + 2, fz = t.z, R = 5.2, n = 24;
  mb.reset().mat(L.CONCRETE).hex('#d4ccbc');
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
    const p = (a, rr) => [fx + Math.cos(a) * rr, fz + Math.sin(a) * rr];
    const o0 = p(a0, R + 0.5), o1 = p(a1, R + 0.5), i0 = p(a0, R), i1 = p(a1, R);
    mb.wall(o1[0], o1[1], o0[0], o0[1], CURB, CURB + 0.55, 0, 0, 1, 0.2);
    mb.wall(i0[0], i0[1], i1[0], i1[1], CURB, CURB + 0.55, 0, 0, 1, 0.2);
    upQuad(mb, i0, o0, o1, i1, CURB + 0.55);
    ctx.seg(o0[0], o0[1], o1[0], o1[1], 0, CURB + 0.55, 0.3);
  }
  mb.reset().mat(L.WATER_DARK, 0, F_GROUND | F_GLASS).hex('#5a7a88');
  fillPoly(mb, ellipse(fx, fz, R, R, n), CURB + 0.4, 4);
  mb.reset().mat(L.CONCRETE).hex('#cfc7b6');
  mb.cyl(fx, CURB, fz, 1.1, 0.8, 1.4, 10, 1);
  mb.cyl(fx, CURB + 1.4, fz, 2.4, 2.6, 0.35, 12, 3);
  mb.cyl(fx, CURB + 1.75, fz, 0.45, 0.35, 1.1, 8, 1);
  mb.cyl(fx, CURB + 2.85, fz, 1.2, 1.3, 0.25, 10, 3);
  // a bronze figure with spread wings on top (abstract)
  mb.mat(L.METAL).hex('#5c6e5a');
  mb.cyl(fx, CURB + 3.1, fz, 0.28, 0.2, 1.3, 7, 1);
  mb.blob(fx, CURB + 4.55, fz, 0.2, 0.24, 0.2, 6, 4, 0, 3);
  mb.beam(fx - 0.15, CURB + 4.1, fz, fx - 1.1, CURB + 4.9, fz - 0.2, 0.5, 0.06);
  mb.beam(fx + 0.15, CURB + 4.1, fz, fx + 1.1, CURB + 4.9, fz - 0.2, 0.5, 0.06);
  ctx.box(fx - 1.1, 0, fz - 1.1, fx + 1.1, CURB + 3, fz + 1.1);
  // planters at the corners
  mb.reset();
  for (const [x, z] of [[x0 + 2, z0 + 2], [x1 - 2, z0 + 2], [x0 + 2, z1 - 2], [x1 - 2, z1 - 2]]) {
    mb.mat(L.CONCRETE).hex('#cbc3b2').box(x - 0.9, CURB, z - 0.9, x + 0.9, CURB + 0.7, z + 0.9);
    tree(ctx, x, z, 'bush', 1.3, CURB + 0.6);
    ctx.box(x - 0.9, 0, z - 0.9, x + 0.9, CURB + 0.7, z + 0.9);
  }
  void rng;
}

// arched footbridge along z at x (cream cast-iron balustrade, stone abutments)
function archBridge(ctx, x, z0, z1, w, rise, water) {
  const mb = ctx.mb, hw = w / 2;
  const L0 = z1 - z0, N = Math.max(8, Math.ceil(L0 / 1.6));
  const yAt = (t) => CURB + 0.06 + rise * Math.sin(Math.PI * t);
  for (let k = 0; k < N; k++) {
    const t0 = k / N, t1 = (k + 1) / N;
    const za = z0 + L0 * t0, zb = z0 + L0 * t1, ya = yAt(t0), yb = yAt(t1);
    mb.reset().mat(L.WOOD, 0, F_GROUND).hex('#b09478');
    mb.quad(x + hw, ya, za, x - hw, ya, za, x - hw, yb, zb, x + hw, yb, zb, 0, t0 * L0 / 2, w / 2, t1 * L0 / 2);
    mb.mat(L.PAINT).hex('#d8cfb8');
    mb.quad(x - hw, ya - 0.3, za, x + hw, ya - 0.3, za, x + hw, yb - 0.3, zb, x - hw, yb - 0.3, zb);
    // fascia and spandrel down to the arch rib
    const ra = Math.min(ya - 0.3, water + 0.3 + (rise + 0.2) * Math.sin(Math.PI * t0) * 0.92);
    const rb = Math.min(yb - 0.3, water + 0.3 + (rise + 0.2) * Math.sin(Math.PI * t1) * 0.92);
    for (const s of [-1, 1]) {
      const xs = x + s * hw;
      mb.hex('#e4dcc6');
      mb.quad(xs, ra, za, xs, rb, zb, xs, yb, zb, xs, ya, za);
      mb.quad(xs, ya, za, xs, yb, zb, xs, rb, zb, xs, ra, za);
      // balustrade: rails and posts
      mb.hex('#eae2cc').beam(xs, ya + 1.0, za, xs, yb + 1.0, zb, 0.09, 0.09).beam(xs, ya + 0.45, za, xs, yb + 0.45, zb, 0.05, 0.05);
      mb.box(xs - 0.05, ya, za - 0.05, xs + 0.05, ya + 1.0, za + 0.05);
      // a turned baluster between the rails
      mb.hex('#cfc4aa').cyl(xs, (ya + yb) / 2 + 0.43, (za + zb) / 2, 0.09, 0.06, 0.54, 6, 0);
    }
    ctx.ramp(x - hw, CURB, Math.min(za, zb), x + hw, Math.max(ya, yb), Math.max(za, zb), yb > ya ? 2 : 3);
    for (const s of [-1, 1]) ctx.seg(x + s * hw, za, x + s * hw, zb, CURB, Math.max(ya, yb) + 1.05, 0.12);
  }
  // end posts and stone abutments
  for (const [z, d] of [[z0, -1], [z1, 1]]) {
    mb.reset().mat(L.CONCRETE).hex('#b8b0a0').box(x - hw - 0.5, water - 1, Math.min(z, z + d * 3), x + hw + 0.5, CURB + 0.05, Math.max(z, z + d * 3));
    for (const s of [-1, 1]) {
      mb.mat(L.PAINT).hex('#eae2cc').box(x + s * hw - 0.14, CURB, z - 0.14, x + s * hw + 0.14, CURB + 1.25, z + 0.14);
      mb.blob(x + s * hw, CURB + 1.33, z, 0.13, 0.13, 0.13, 5, 3, 0, 1);
    }
  }
  mb.reset();
}

// iron fence (posts and two rails) along a closed loop
function ironFence(ctx, pts) {
  const mb = ctx.mb, n = pts.length;
  mb.reset().mat(L.METAL).hex('#2e3230');
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    mb.beam(a[0], CURB + 1.15, a[1], b[0], CURB + 1.15, b[1], 0.05, 0.05);
    mb.beam(a[0], CURB + 0.25, a[1], b[0], CURB + 0.25, b[1], 0.04, 0.04);
    mb.box(a[0] - 0.04, CURB, a[1] - 0.04, a[0] + 0.04, CURB + 1.25, a[1] + 0.04);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let s = 0.35; s < l; s += 0.35) {
      const x = a[0] + ((b[0] - a[0]) * s) / l, z = a[1] + ((b[1] - a[1]) * s) / l;
      mb.beam(x, CURB + 0.25, z, x, CURB + 1.15, z + 0.001, 0.025, 0.025);
    }
    ctx.seg(a[0], a[1], b[0], b[1], 0, CURB + 1.25, 0.08);
  }
  mb.reset();
}

// post-and-rail fence round the Great Lawn with four openings
function lawnFence(ctx, l, P) {
  const mb = ctx.mb;
  const pts = ellipse(l.x, l.z, l.rx + 1.2, l.rz + 1.2, 64);
  mb.reset().mat(L.WOOD).hex('#8a7058');
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (P.paths.some((p) => p.kind !== 'track' && !p.closed && nearPts(p, m[0], m[1], p.w / 2 + 1.5))) continue;
    if (i % 16 === 0 || i % 16 === 1) continue; // openings
    mb.beam(a[0], CURB + 0.8, a[1], b[0], CURB + 0.8, b[1], 0.1, 0.08);
    mb.beam(a[0], CURB + 0.45, a[1], b[0], CURB + 0.45, b[1], 0.08, 0.07);
    mb.box(a[0] - 0.07, 0, a[1] - 0.07, a[0] + 0.07, CURB + 0.9, a[1] + 0.07);
    ctx.seg(a[0], a[1], b[0], b[1], 0, CURB + 0.9, 0.08);
  }
  mb.reset();
}

// a ballfield: home plate at (x, z), facing (dx, dz)
function ballfield(ctx, f, rng) {
  const mb = ctx.mb;
  const { x, z, dx, dz } = f;
  const nx = -dz, nz = dx;
  const P = (fwd, side) => [x + dx * fwd + nx * side, z + dz * fwd + nz * side];
  const base = 19;
  const d = base * Math.SQRT1_2;
  // dirt infield: a fan from behind home plate out to the arc beyond the bases
  mb.reset().mat(L.DIRT, 0, F_GROUND).hex('#e2b890');
  const arc = [];
  for (let i = 0; i <= 12; i++) {
    const a = -Math.PI / 4 + (i / 12) * (Math.PI / 2);
    const rr = base * 1.45;
    arc.push(P(Math.cos(a) * rr, Math.sin(a) * rr));
  }
  const h0 = P(-3, 0);
  for (let i = 0; i < arc.length - 1; i++) upQuad(mb, h0, arc[i], arc[i + 1], arc[i + 1], CURB + 0.014, [0, 0, 1, 1]);
  // grass diamond inside the base paths
  mb.mat(L.GRASS, 0, F_GROUND).hex('#c4e0a0');
  const k = 2.6;
  upQuad(mb, P(k * 1.41, 0), P(d, -d + k), P(2 * d - k * 1.41, 0), P(d, d - k), CURB + 0.02);
  // pitcher's mound
  mb.mat(L.DIRT, 0, F_GROUND).hex('#dcae84');
  fillPoly(mb, ellipse(...P(d, 0), 2.6, 2.6, 12), CURB + 0.03, 2);
  // bases, home plate and foul lines
  mb.reset().mat(L.PAINT).hex('#f4f2ec');
  for (const b of [P(d, -d), P(2 * d, 0), P(d, d), P(0, 0)]) mb.box(b[0] - 0.22, CURB, b[1] - 0.22, b[0] + 0.22, CURB + 0.07, b[1] + 0.22);
  mb.mat(L.PAINT, 0, F_GROUND).hex('#f4f2ec');
  for (const s of [-1, 1]) strip(mb, [P(0, 0), P(52 * Math.SQRT1_2, s * 52 * Math.SQRT1_2)], 0.12, CURB + 0.025, false, 1);
  // backstop: chain-link on posts in an arc behind home plate, team benches
  mb.reset();
  const R = 7, H = 4.2;
  const pts = [];
  for (let i = 0; i <= 6; i++) { const a = Math.PI - Math.PI / 3 + (i / 6) * (Math.PI * 2 / 3); pts.push(P(Math.cos(a) * R, Math.sin(a) * R)); }
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    mb.mat(L.CHAINLINK, 0, F_CUTOUT).hex('#c8ccd0');
    mb.quad(a[0], CURB, a[1], b[0], CURB, b[1], b[0], CURB + H, b[1], a[0], CURB + H, a[1], 0, 0, 2, H / 2);
    mb.quad(b[0], CURB, b[1], a[0], CURB, a[1], a[0], CURB + H, a[1], b[0], CURB + H, b[1], 0, 0, 2, H / 2);
    mb.mat(L.METAL).hex('#5a5e60').cyl(a[0], 0, a[1], 0.06, 0.06, CURB + H, 5, 1);
    ctx.seg(a[0], a[1], b[0], b[1], 0, CURB + H, 0.1);
  }
  const e = pts[pts.length - 1];
  mb.mat(L.METAL).hex('#5a5e60').cyl(e[0], 0, e[1], 0.06, 0.06, CURB + H, 5, 1);
  for (const s of [-1, 1]) {
    const b = P(9, s * 15), yaw = Math.atan2(-nx * s, -nz * s);
    bench(mb, b[0], b[1], yaw);
    bench(mb, b[0] + dx * 2, b[1] + dz * 2, yaw);
  }
  mb.reset();
  void rng;
}

// bandshell: stage with steps and a striped quarter-dome shell, rows of seats in front
function bandshell(ctx, bx, bz, seats) {
  const mb = ctx.mb;
  const SH = 1.2, yS = CURB + SH;
  // stage
  mb.reset().mat(L.CONCRETE).hex('#d8d2c4').box(bx - 11, 0, bz - 8, bx + 11, yS, bz + 6, { tile: 2 });
  mb.mat(L.WOOD, 0, F_GROUND).hex('#a88a6a').flat(bx - 10.6, bz - 7.6, bx + 10.6, bz + 5.6, yS + 0.01, 2);
  ctx.box(bx - 11, 0, bz - 8, bx + 11, yS, bz + 6);
  // steps up at the front
  mb.mat(L.CONCRETE).hex('#cec8ba');
  for (let k = 1; k <= 2; k++) {
    const y = CURB + SH * (1 - k / 3);
    mb.box(bx - 3, 0, bz + 6, bx + 3, y, bz + 6 + k * 0.9);
    ctx.box(bx - 3, 0, bz + 6 + (k - 1) * 0.9, bx + 3, y, bz + 6 + k * 0.9);
  }
  // shell: quarter ellipsoid opening south, centre at the stage's back third
  const cx = bx, cz = bz - 1.5, a = 10.2, b = 9, c = 6.4;
  const NT = 14, NP = 6;
  const pt = (i, j) => {
    const th = (i / NT) * Math.PI, ph = (j / NP) * (Math.PI / 2);
    return [cx + a * Math.cos(th) * Math.cos(ph), yS + b * Math.sin(th) * Math.cos(ph), cz - c * Math.sin(ph)];
  };
  for (let j = 0; j < NP; j++) {
    mb.reset().mat(L.PAINT).hex(j % 2 ? '#efe8d8' : '#e2d8c2');
    for (let i = 0; i < NT; i++) {
      const p00 = pt(i, j), p10 = pt(i + 1, j), p11 = pt(i + 1, j + 1), p01 = pt(i, j + 1);
      // inside (seen from the audience) and outside
      mb.quad(p00[0], p00[1], p00[2], p01[0], p01[1], p01[2], p11[0], p11[1], p11[2], p10[0], p10[1], p10[2]);
      mb.quad(p00[0], p00[1], p00[2], p10[0], p10[1], p10[2], p11[0], p11[1], p11[2], p01[0], p01[1], p01[2]);
    }
  }
  // front arch rim
  mb.reset().mat(L.CONCRETE).hex('#f2ece0');
  for (let i = 0; i < NT; i++) {
    const p = pt(i, 0), q = pt(i + 1, 0);
    mb.beam(p[0], p[1], p[2] + 0.2, q[0], q[1], q[2] + 0.2, 0.7, 0.45);
  }
  // the shell's foot stops walking out through the back
  for (let i = 0; i < NP; i++) for (const s of [-1, 1]) {
    const ph0 = (i / NP) * (Math.PI / 2), ph1 = ((i + 1) / NP) * (Math.PI / 2);
    ctx.seg(cx + s * a * Math.cos(ph0), cz - c * Math.sin(ph0), cx + s * a * Math.cos(ph1), cz - c * Math.sin(ph1), yS, yS + 3, 0.2);
  }
  // footlights
  mb.reset().mat(L.METAL).hex('#2a2a2a');
  for (let x = bx - 8; x <= bx + 8; x += 4) mb.box(x - 0.2, yS, bz + 5.2, x + 0.2, yS + 0.25, bz + 5.6);
  // seats
  for (let z = seats.z0 + 1; z < seats.z1; z += 2.6) {
    for (let x = seats.x0 + 1.2; x < seats.x1; x += 2.3) {
      if (Math.abs(x - bx) < 1.6) continue;
      bench(mb, x, z, Math.PI);
    }
    ctx.seg(seats.x0 + 0.2, z, bx - 1.6, z, 0, 0.85, 0.3);
    ctx.seg(bx + 1.6, z, seats.x1 - 0.2, z, 0, 0.85, 0.3);
  }
  // paved apron under the seats
  mb.reset().mat(L.PLAZA, 0, F_GROUND).hex('#e0dace').flat(seats.x0 - 1, bz + 6, seats.x1 + 1, seats.z1 + 1, CURB + 0.022, 3);
  streetLamp(ctx, bx - 12.5, bz + 7.5, Math.PI / 4, 'classic', 0.08);
  streetLamp(ctx, bx + 12.5, bz + 7.5, -Math.PI / 4, 'classic', 0.12);
  mb.reset();
}

// gazebo out on the pond, reached by a plank walkway from the south shore
function gazebo(ctx, gz, water) {
  const mb = ctx.mb;
  const { x, z, r } = gz;
  const yD = CURB + 0.22;
  const [w0, w1] = gz.walk; // walkway from shore (larger z) to the gazebo edge
  const hw = 1.2;
  mb.reset().mat(L.WOOD, 0, F_GROUND).hex('#9a7a5a');
  mb.flat(x - hw, w1, x + hw, w0, yD, 2);
  mb.mat(L.WOOD).hex('#6a5038');
  mb.box(x - hw, yD - 0.25, w1, x + hw, yD - 0.01, w0, { top: false });
  for (let zz = w1 + 1; zz < w0; zz += 3) for (const s of [-1, 1]) mb.box(x + s * (hw - 0.15) - 0.1, water - 1.5, zz - 0.1, x + s * (hw - 0.15) + 0.1, yD, zz + 0.1);
  for (const s of [-1, 1]) {
    mb.beam(x + s * hw, yD + 0.95, w1, x + s * hw, yD + 0.95, w0, 0.08, 0.08);
    for (let zz = w1; zz <= w0; zz += 2) mb.box(x + s * hw - 0.05, yD, zz - 0.05, x + s * hw + 0.05, yD + 0.95, zz + 0.05);
    ctx.seg(x + s * hw, w1, x + s * hw, w0, 0, yD + 1.0, 0.1);
  }
  ctx.box(x - hw, -3, w1, x + hw, yD, w0);
  // octagonal platform, posts, rail, roof
  const n = 8;
  const pt = (i, rr) => { const a = (i / n) * Math.PI * 2 + Math.PI / 8; return [x + Math.cos(a) * rr, z + Math.sin(a) * rr]; };
  mb.reset().mat(L.WOOD, 0, F_GROUND).hex('#a08060');
  const ring = [];
  for (let i = 0; i < n; i++) ring.push(pt(i, r));
  fillPoly(mb, ring, yD, 2);
  mb.mat(L.WOOD).hex('#6a5038');
  for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n];
    mb.wall(b[0], b[1], a[0], a[1], water - 0.3, yD, 0, 0, 2, 0.5);
  }
  ctx.box(x - r * 0.92, -3, z - r * 0.92, x + r * 0.92, yD, z + r * 0.92);
  const H = 2.7;
  for (let i = 0; i < n; i++) {
    const p = pt(i, r - 0.3), q = pt(i + 1, r - 0.3);
    // (up into the roof, which rises inward from its eaves; a beam from post to post under it)
    const yP = yD + H + 1.9 * (1.4 / (r + 1.1));
    mb.mat(L.WOOD).hex('#5a3e2a').box(p[0] - 0.12, yD, p[1] - 0.12, p[0] + 0.12, yP, p[1] + 0.12).beam(p[0], yP - 0.2, p[1], q[0], yP - 0.2, q[1], 0.16, 0.2);
    ctx.box(p[0] - 0.12, yD, p[1] - 0.12, p[0] + 0.12, yD + H, p[1] + 0.12);
    // rail except where the walkway arrives (south side, larger z)
    const mz = (p[1] + q[1]) / 2, mx = (p[0] + q[0]) / 2;
    if (mz > z + r * 0.6 && Math.abs(mx - x) < r * 0.6) continue;
    mb.beam(p[0], yD + 0.75, p[1], q[0], yD + 0.75, q[1], 0.1, 0.08);
    mb.beam(p[0], yD + 0.35, p[1], q[0], yD + 0.35, q[1], 0.06, 0.06);
    ctx.seg(p[0], p[1], q[0], q[1], yD, yD + 0.85, 0.1);
  }
  // roof: a low octagonal pyramid with wide eaves
  mb.reset().mat(L.ROOF_TILE_GREEN).hex('#8aa898');
  const yE = yD + H, yA = yD + H + 1.9;
  for (let i = 0; i < n; i++) {
    const a = pt(i, r + 1.1), b = pt(i + 1, r + 1.1);
    mb.quad(a[0], yE, a[1], b[0], yE, b[1], x, yA, z, x, yA, z, 0, 0, 2, 1);
    mb.quad(b[0], yE, b[1], a[0], yE, a[1], x, yA, z, x, yA, z, 0, 0, 2, 1);
  }
  mb.mat(L.METAL).hex('#4a5a50').cyl(x, yA - 0.1, z, 0.18, 0.05, 0.7, 6, 1);
  mb.reset();
}

// rowboats tied up and drifting on the lake
function rowboats(ctx, P, rng) {
  if (!P.lake) return;
  const mb = ctx.mb, y = P.lake.water;
  const [cx, cz] = centroid(P.lake.poly);
  for (let k = 0; k < 7; k++) {
    const a = rng.next() * Math.PI * 2, rr = rng.range(0.25, 0.65);
    const x = cx + Math.cos(a) * P.lake.rx * rr, z = cz + Math.sin(a) * P.lake.rz * rr;
    if (P.bridge && Math.abs(x - P.bridge.x) < 6) continue;
    const yaw = rng.next() * Math.PI * 2;
    mb.reset().at(x, y, z, yaw);
    mb.mat(L.PAINT).hex(rng.pick(['#e8e4da', '#3a6a5a', '#b84a3a', '#2e4a6e']));
    // hull: two tapered halves
    mb.quad(-0.7, 0.45, -1.6, 0.7, 0.45, -1.6, 0.4, -0.1, -1.4, -0.4, -0.1, -1.4);
    for (const s of [-1, 1]) {
      mb.quad(s * 0.7, 0.45, -1.6, s * 0.7, 0.45, 1.3, s * 0.4, -0.1, 1.2, s * 0.4, -0.1, -1.4);
      mb.quad(s * 0.4, -0.1, -1.4, s * 0.4, -0.1, 1.2, s * 0.7, 0.45, 1.3, s * 0.7, 0.45, -1.6);
    }
    mb.quad(-0.05, 0.5, 2.0, -0.7, 0.45, 1.3, -0.4, -0.1, 1.2, -0.05, 0.0, 1.8);
    mb.quad(0.05, 0.0, 1.8, 0.4, -0.1, 1.2, 0.7, 0.45, 1.3, 0.05, 0.5, 2.0);
    mb.mat(L.WOOD).hex('#9a7c5c').box(-0.55, 0.05, -1.4, 0.55, 0.12, 1.2).box(-0.6, 0.28, -0.2, 0.6, 0.34, 0.1);
    mb.mat(L.WOOD).hex('#7a5e44').beam(-0.65, 0.42, 0, -1.6, 0.05, 0.4, 0.06, 0.06).beam(0.65, 0.42, 0, 1.6, 0.05, 0.4, 0.06, 0.06);
    ctx.turned(x, z, yaw, 0.62, 1.6, y - 0.3, y + 0.45);
  }
  mb.reset();
}

// granite outcrop: a few weathered boulders
function outcrop(ctx, x, z, s, rng) {
  const mb = ctx.mb;
  mb.reset().mat(L.CONCRETE, 0, 0, 0.5);
  const n = rng.int(2, 4);
  let hMax = 0;
  for (let i = 0; i < n; i++) {
    const a = rng.next() * Math.PI * 2, d = i === 0 ? 0 : rng.range(0.4, 0.9) * s;
    const bx = x + Math.cos(a) * d, bz = z + Math.sin(a) * d;
    const rx = s * rng.range(0.45, 0.8), ry = s * rng.range(0.22, 0.42), rz = s * rng.range(0.4, 0.75);
    mb.hex(rng.pick(['#8c8a84', '#96928a', '#7e7c78', '#a29e96'])).blob(bx, CURB + ry * 0.35, bz, rx, ry, rz, 7, 4, 0.3, (bx * 13 + bz * 7) | 0);
    const top = CURB + ry * 1.25;
    hMax = Math.max(hMax, top);
    // (round, and low enough that one stands on the rock and not over it)
    ctx.turned(bx, bz, 0.8, rx * 0.8, rz * 0.8, 0, top - 0.05);
  }
  mb.reset();
  return hMax;
}
