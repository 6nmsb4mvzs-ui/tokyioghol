// Central Park: the large rectangular park in the middle of the loop line, north of the
// river. Here is its plan (the lake, the reservoir, the pond, the drive, the paths, the Mall)
// and what no other park has: the low stone wall, the terrace on the lake, the arched
// footbridge, the bandshell with its seats, the fence of the Great Lawn, the gazebo on the
// pond, the rowing boats. The ground, the plants and everything else: park/plan.js, site.js.
import { RNG } from '../core/rng.js';
import { L } from '../gfx/textures.js';
import { F_GROUND } from '../gfx/builder.js';
import { segDist } from './layout.js';
import { tree, streetLamp, bench } from './props.js';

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
  // (the ground, the paths, everything planted and the furniture: park/site.js; here only what
  // makes this park this one)
  const P = planCentralPark(blk, city), mb = ctx.mb, rng = new RNG(blk.seed || 4242), map = blk.park.map;
  ctx.setLift((x, y, z) => map.y(x, z) - CURB); wall(ctx, P); bandshell(ctx, P.band.x, P.band.z, P.seats); if (P.lawns[0] && P.lawns[0].fence) lawnFence(ctx, P.lawns[0], P); ctx.setLift(null);
  if (P.terrace) terrace(ctx, P);
  if (P.bridge) archBridge(ctx, P.bridge.x, P.bridge.z0, P.bridge.z1, 3.6, 1.9, P.lake.water);
  if (P.fence) ironFence(ctx, P.fence);
  if (P.gazebo) gazebo(ctx, P.gazebo, P.pond.water);
  rowboats(ctx, P, rng);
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
    const gaps = P.gates.filter((g) => g.side === e.side).map((g) => [(horiz ? g.x : g.z) - g.hw - 0.86, (horiz ? g.x : g.z) + g.hw + 0.86]).sort((a, b) => a[0] - b[0]);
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
  }
}

// paved terrace on the lake with a two-tier fountain and a balustrade on the water side
function terrace(ctx, P) {
  const mb = ctx.mb, t = P.terrace;
  const x0 = t.x - t.hx, x1 = t.x + t.hx, z0 = t.z - t.hz, z1 = t.z + t.hz;
  // balustrade along the west (water) edge with a gap in the middle for the lake path
  mb.reset().mat(L.CONCRETE).hex('#ddd6c6');
  for (const [za, zb] of [[z0, t.z - 3], [t.z + 3, z1]]) {
    mb.box(x0 - 0.3, CURB, za, x0 + 0.3, CURB + 0.95, zb, { tile: 2 });
    mb.hex('#ebe5d8').box(x0 - 0.38, CURB + 0.95, za, x0 + 0.38, CURB + 1.05, zb);
    mb.hex('#ddd6c6');
    ctx.box(x0 - 0.3, 0, za, x0 + 0.3, CURB + 1.05, zb);
  }
  // planters at the corners
  mb.reset();
  for (const [x, z] of [[x0 + 2, z0 + 2], [x1 - 2, z0 + 2], [x0 + 2, z1 - 2], [x1 - 2, z1 - 2]]) {
    mb.mat(L.CONCRETE).hex('#cbc3b2').box(x - 0.9, CURB, z - 0.9, x + 0.9, CURB + 0.7, z + 0.9);
    tree(ctx, x, z, 'bush', 1.3, CURB + 0.6);
    ctx.box(x - 0.9, 0, z - 0.9, x + 0.9, CURB + 0.7, z + 0.9);
  }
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


