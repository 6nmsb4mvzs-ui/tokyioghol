// Rivers and canals where they meet the city: the walls and their coping, the paved path along
// the water (w.walk wide, geo.js), the strips of planting behind it, the culvert mouths, the
// green verges where a street was cut back (layout.js planVerges) and the street bridges.
//
// The blocks and the open ground stop at the outer edge of the river path (the cut texture),
// so the path is drawn here everywhere along the banks. A street that crosses keeps its own
// surface from bank to bank; the path, the coping and the railings are clipped exactly to the
// edges of its approaches, whatever the angle between the two.
import { RNG } from '../core/rng.js';
import { L } from '../gfx/textures.js';
import { F_GROUND, F_RIVERCUT, F_WALKCUT } from '../gfx/builder.js';
import { SEA, CURB } from './geo.js';
import { railDist, RAIL } from './layout.js';
import { tree, streetLamp, bench, bollard, chochin } from './props.js';
import { areaOf, clipTo, cutAll, polyUp, face, segParts, boxOf, meets, mix } from './clip.js';
import { crossRoadSD } from './xings.js';

const BED = -3.6;            // the walls reach down below the water line
const EDGE = 0.6;            // width of the coping on land
const YP = CURB + 0.012;     // the path, a hair over the blocks beside it
const YC = CURB + 0.045;     // the coping
const RAIL_D = 0.25;         // railing: this far from the water's edge
const PARA = 0.3;            // thickness of a bridge parapet
const PARA_H = 0.5;          // its solid plinth; the railing on it reaches RAIL_H
const RAIL_H = 1.12;
const DECK = 1.2;            // depth of a bridge deck

// ------------------------------------------------------------------ street bridges: plan
// One per crossing (layout.js fitRivers has made sure each is a clean one):
//   a0..a1  the approaches: along the road from outer edge to outer edge of the river paths
//   w0..w1  the deck over the water
//   fw      width of the footway on the low and high side (0: a lane without one)
//   fa      how far each footway runs: over the river paths, but not over a street beside them
//   par     where the parapets stand on either side (from bank to bank)
//   cut     the rectangles the paths are clipped to; x0..z1 the whole bridge
export function findBridges(city) {
  const at = (r, a, o) => (r.axis === 'x' ? [a, r.c + o] : [r.c + o, a]);
  const S = 0.25;
  for (const r of city.roads) {
    if (r.seaBridge) { seaBridges(city, r); continue; }
    const near = (a) => { const w = city.waterAt(...at(r, a, 0)); return w && w.walk ? w : null; };
    for (let a = r.a0; a <= r.a1; a += S) {
      if (city.waterSD(...at(r, a, 0)) >= 0 || !near(a)) continue;
      const w = near(a);
      // the far bank
      let e = a;
      while (e < r.a1 && city.waterSD(...at(r, e, 0)) < 0) e += S;
      const fw = [-1, 1].map((sd) => footway(city, r, sd, a, e));
      const min = (q) => { let m = 99; for (let k = 0; k <= 6; k++) { const o = -r.w / 2 - fw[0] - PARA + (r.w + fw[0] + fw[1] + 2 * PARA) * k / 6; m = Math.min(m, city.waterSD(...at(r, q, o))); } return m; };
      let w0 = a, w1 = e, a0, a1;
      while (w0 > r.a0 - 20 && min(w0) < 0) w0 -= S;
      while (w1 < r.a1 + 20 && min(w1) < 0) w1 += S;
      a0 = w0; a1 = w1;
      while (a0 > r.a0 - 20 && min(a0) < w.walk + 0.25) a0 -= S;
      while (a1 < r.a1 + 20 && min(a1) < w.walk + 0.25) a1 += S;
      const par = [-1, 1].map((sd, i) => {
        const o = sd * (r.w / 2 + fw[i] + PARA / 2);
        let p0 = a, p1 = e;
        const wet = (q) => city.waterSD(...at(r, q, o)) < 0.2;
        const m = (a + e) / 2;
        p0 = m; p1 = m;
        while (p0 > w0 - 3 && wet(p0)) p0 -= S;
        while (p1 < w1 + 3 && wet(p1)) p1 += S;
        return [p0 - 0.15, p1 + 0.15];
      });
      const box = (q0, q1, l, h) => (r.axis === 'x' ? { x0: q0, x1: q1, z0: r.c + l, z1: r.c + h } : { x0: r.c + l, x1: r.c + h, z0: q0, z1: q1 });
      const hw = r.w / 2, all = box(a0, a1, -hw - fw[0] - PARA, hw + fw[1] + PARA);
      const beside = city.roads.filter((o) => o !== r && meets(o, all));
      const fa = [-1, 1].map((sd, i) => {
        if (!fw[i]) return [w0, w1];
        const go = (q, d) => {
          for (; q > a0 && q < a1; q += d * S) {
            let m = 99, stop = false;
            for (const k of [0.05, 0.5, 1]) {
              const [x, z] = at(r, q + d * S, sd * (hw + fw[i] * k));
              m = Math.min(m, city.waterSD(x, z));
              if (city.wayCorridorSD(x, z) < 0 || beside.some((o) => x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1)) stop = true;
            }
            if (stop || m > w.walk + 0.25) break;
          }
          return q;
        };
        return [go(par[i][0], -1), go(par[i][1], 1)];
      });
      const cut = [box(a0, a1, -hw, hw)];
      for (const [i, sd] of [[0, -1], [1, 1]]) if (fw[i]) cut.push(sd < 0 ? box(...fa[i], -hw - fw[i], -hw) : box(...fa[i], hw, hw + fw[i]));
      city.bridges.push({ ...all, road: r, axis: r.axis, a0, a1, w0, w1, fw, fa, par, cut, water: w, id: city.bridges.length });
      a = e;
    }
  }
}
function seaBridges(city, r) {
  let inR = false, start = 0;
  const wet = (x, z) => city.coastSD(x, z) < 2 || city.waterSD(x, z) < 1.5;
  for (let a = r.a0; a <= r.a1; a += 1) {
    const inside = [-0.5, 0, 0.5].some((k) => (r.axis === 'x' ? wet(a, r.c + k * r.w) : wet(r.c + k * r.w, a)));
    if (inside && !inR) { inR = true; start = a; }
    if ((!inside || a + 1 > r.a1) && inR) {
      inR = false;
      const a0 = Math.max(r.a0, start - 2.5), a1 = Math.min(r.a1, a + 2.5);
      const b = r.axis === 'x' ? { x0: a0, x1: a1, z0: r.z0 - 0.6, z1: r.z1 + 0.6 } : { x0: r.x0 - 0.6, x1: r.x1 + 0.6, z0: a0, z1: a1 };
      city.bridges.push({ ...b, road: r, axis: r.axis, a0, a1, sea: true, id: city.bridges.length });
    }
  }
}
// the footway carries the pavement of the blocks either side across
function footway(city, r, sd, a, e) {
  if (r.kind !== 'arterial' && r.kind !== 'street') return 0;
  const f = [];
  for (const q of [a - 7, e + 7]) {
    const [x, z] = r.axis === 'x' ? [q, r.c + sd * (r.w / 2 + 0.5)] : [r.c + sd * (r.w / 2 + 0.5), q];
    const b = city.blocks.find((k) => x > k.x0 && x < k.x1 && z > k.z0 && z < k.z1);
    const s = b && b.sw ? (r.axis === 'x' ? (sd > 0 ? b.sw.n : b.sw.s) : sd > 0 ? b.sw.w : b.sw.e) : 0;
    if (s > 0.5) f.push(s);
  }
  return f.length ? Math.max(1.6, Math.min(4.5, ...f)) : r.kind === 'arterial' ? 3 : 2;
}

// height of a bridge over its road's grade: the footways are a kerb higher
export function bridgeStep(city, x, z) {
  for (const b of city.bridges) {
    if (b.sea || x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) continue;
    const o = (b.axis === 'x' ? z : x) - b.road.c, a = b.axis === 'x' ? x : z, f = b.fa[o < 0 ? 0 : 1];
    if (Math.abs(o) > b.road.w / 2 && a > f[0] && a < f[1]) return CURB;
  }
  return 0;
}

// ------------------------------------------------------------------ street bridges: geometry
export function bridgeStatic(city, mb, br, addCol) {
  const r = br.road, X = br.axis === 'x';
  // a box and an upright face in the road's frame: a along it, o across it
  const box = (a0, o0, y0, a1, o1, y1, opt) => (X ? mb.box(a0, y0, r.c + o0, a1, y1, r.c + o1, opt) : mb.box(r.c + o0, y0, a0, r.c + o1, y1, a1, opt));
  const flat = (a0, o0, a1, o1, y, t) => (X ? mb.flat(a0, r.c + o0, a1, r.c + o1, y, t) : mb.flat(r.c + o0, a0, r.c + o1, a1, y, t));
  const pt = (a, o) => (X ? [a, r.c + o] : [r.c + o, a]);
  const col = (a0, o0, y0, a1, o1, y1) => { const p = pt(a0, o0), q = pt(a1, o1); addCol({ t: 0, x0: p[0], z0: p[1], x1: q[0], z1: q[1], y0, y1, m: 0 }); };
  const hw = r.w / 2, lo = -hw - br.fw[0], hi = hw + br.fw[1];
  mb.reset().white();
  // the deck: a girder box under the road surface (which the street draws)
  const old = city.districtAt(...pt((br.w0 + br.w1) / 2, 0)).type, stone = old === 'oldtown' || old === 'shotengai' || old === 'alt';
  mb.mat(L.CONCRETE).hex(stone ? '#b4aa98' : '#a8a49c');
  box(br.w0 - 0.7, lo - PARA, -DECK, br.w1 + 0.7, hi + PARA, -0.03, { top: false, bottom: true });
  // piers in the wide river, thin walls along the stream
  const span = br.w1 - br.w0, nP = Math.floor(span / 19);
  mb.mat(L.CONCRETE).hex('#a29e96');
  for (let k = 1; k <= nP; k++) {
    const a = br.w0 + span * k / (nP + 1);
    box(a - 0.55, lo + 0.5, BED - 1, a + 0.55, hi - 0.5, -DECK + 0.02, { top: false });
    col(a - 0.55, lo + 0.5, BED - 1, a + 0.55, hi - 0.5, -DECK);
  }
  // footways, level with the pavements they join, a kerb over the road
  for (const [i, sd] of [[0, -1], [1, 1]]) {
    const fw = br.fw[i];
    if (fw > 0) {
      const o0 = sd > 0 ? hw + 0.2 : lo, o1 = sd > 0 ? hi : -hw - 0.2;
      mb.mat(L.SIDEWALK, 0, F_GROUND).white();
      const [f0, f1] = br.fa[i];
      flat(f0, o0, f1, o1, YP, 3);
      mb.mat(L.CONCRETE).hex('#c4c0b8');
      flat(f0, Math.min(sd * hw, sd * (hw + 0.2)), f1, Math.max(sd * hw, sd * (hw + 0.2)), YP, 2);
    } else mb.mat(L.CONCRETE).hex('#c4c0b8');
    // the kerb along the carriageway (without a footway: the end of the river path)
    const runs = fw > 0 ? [br.fa[i]] : [[br.a0, br.par[i][0] + 0.3], [br.par[i][1] - 0.3, br.a1]];
    for (const [q0, q1] of runs) face(mb, pt(q0, sd * (hw - 0.006)), pt(q1, sd * (hw - 0.006)), 0, YP, X ? 0 : -sd, X ? -sd : 0, 2);
    // under the open edge of the footway, on the deck
    // parapet: a plinth with a pillar at each end (the railing on it is near detail)
    const p0 = sd * (hw + fw), a = Math.min(p0, p0 + sd * PARA), b = Math.max(p0, p0 + sd * PARA), [q0, q1] = br.par[i];
    mb.mat(L.CONCRETE).hex(stone ? '#bdb29e' : '#bab6ae');
    box(q0, a + sd * 0.006, -0.05, q1, b + sd * 0.006, PARA_H, { bottom: false });
    for (const q of [q0, q1]) {
      const e0 = q === q0 ? q - 0.133 : q - 0.367;
      box(e0, a - 0.09, -0.05, e0 + 0.5, b + 0.09, 1.2, { bottom: false });
      box(e0 - 0.05, a - 0.13, 1.2, e0 + 0.55, b + 0.13, 1.28);
      col(e0, a - 0.08, 0, e0 + 0.5, b + 0.08, 1.28);
    }
    col(q0, a, 0, q1, b, RAIL_H);
  }
}
// railings and lamps on the parapets
export function bridgeNear(city, br, ctx, fits, hits) {
  const r = br.road, X = br.axis === 'x', mb = ctx.mb;
  const pt = (a, o) => (X ? [a, r.c + o] : [r.c + o, a]);
  const major = r.kind === 'arterial' || r.kind === 'street';
  for (const [i, sd] of [[0, -1], [1, 1]]) {
    const o = sd * (r.w / 2 + br.fw[i] + PARA / 2), [q0, q1] = br.par[i];
    const s0 = q0 + 0.4, s1 = q1 - 0.4, n = Math.max(1, Math.round((s1 - s0) / 1.6));
    mb.reset().mat(L.METAL).hex(major ? '#3e4c48' : '#5a6468');
    const bar = (a0, a1, y0, y1, t) => { const p = pt(a0, o - t / 2), q = pt(a1, o + t / 2); if (!hits || !hits(p[0], p[1], q[0], q[1], y0, y1)) mb.box(p[0], y0, p[1], q[0], y1, q[1]); };
    bar(s0, s1, RAIL_H - 0.07, RAIL_H, 0.09);
    bar(s0, s1, 0.8, 0.83, 0.04);
    for (let k = 0; k <= n; k++) { const a = s0 + (s1 - s0) * k / n; bar(a - 0.025, a + 0.025, PARA_H, RAIL_H - 0.06, 0.05); }
    if (!major) continue;
    // lamps stand on the footway, just inside the parapet
    const len = q1 - q0, m = Math.max(1, Math.round(len / 16));
    for (let k = 0; k < m; k++) {
      const [x, z] = pt(q0 + len * (k + 0.5) / m, sd * (r.w / 2 + br.fw[i] - 0.3));
      const yaw = X ? (sd < 0 ? 0 : Math.PI) : sd < 0 ? Math.PI / 2 : -Math.PI / 2;
      if (fits(x, z, X)) streetLamp(ctx, x, z, yaw, 'classic', 0.1 + ctx.rng.next() * 0.1);
    }
  }
}

// ------------------------------------------------------------------ banks: plan
// For every water, side and vertex: how much open ground lies behind the path (to the next
// building lot, street, riverside road or other water), and which segments need care
// (a curved road or railway crosses, another water joins, the shore begins).
function bankPlan(city) {
  if (city._banks) return city._banks;
  const T = city.terrain, out = [];
  const rects = city.bridges.filter((b) => !b.sea);
  const lotNear = (x, z) => { const o = T.find(x, z); if (!o) return null; if (o.kindT < 2) return 'road'; for (const l of o.lots) if (x > l.x0 - 0.4 && x < l.x1 + 0.4 && z > l.z0 - 0.4 && z < l.z1 + 0.4) return 'lot'; return null; };
  for (const w of city.geo.waters) {
    const P = w.pts, N = w.nrm;
    const pt = (i, side, d) => [P[i][0] + N[i].nx * side * (P[i][2] + d), P[i][1] + N[i].nz * side * (P[i][2] + d)];
    const box = boxOf(P), rs = rects.filter((r) => meets(r, { x0: box.x0 - 40, x1: box.x1 + 40, z0: box.z0 - 40, z1: box.z1 + 40 }));
    const sides = {};
    for (const side of [1, -1]) {
      const D = P.map((p, i) => {
        let d = w.walk;
        for (; d < 14; d += 0.5) {
          const [x, z] = pt(i, side, d + 0.5);
          if (city.wayCorridorSD(x, z) < 0.35 || city.landSD(x, z) < 0.6 || city.waterSD(x, z) < d - 0.9 || city.wildSD(x, z) < 1) break;
          const on = lotNear(x, z);
          if (on === 'lot' || (on === 'road' && !rs.some((r) => { const q = r.road; return x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1; }))) break;
        }
        return d;
      });
      const free = D.map((d, i) => Math.min(d, D[Math.max(0, i - 1)], D[Math.min(D.length - 1, i + 1)]));
      // segments that are not plain bank on their whole width
      const care = P.map((p, i) => {
        if (i === P.length - 1) return false;
        for (const k of [0, 0.5, 1]) for (const d of [-0.5, 1, w.walk * 0.6, w.walk + 0.4]) {
          const a = pt(i, side, d), b = pt(i + 1, side, d), [x, z] = mix(a, b, k);
          if (city.wayCorridorSD(x, z) < 0.05 && d < w.walk) return true;
          if (city.landSD(x, z) < 0.5) return true;
          if (Math.abs(city.waterSD(x, z) - d) > 0.45) return true;
        }
        return false;
      });
      // planting behind the path where there is room for it, in stretches of 12 m or more
      const green = P.map((p, i) => i < P.length - 1 && Math.min(free[i], free[i + 1], 12) - w.walk - 0.15 >= 1.6);
      for (let i = 0; i < green.length; i++) { if (!green[i]) continue; let e = i; while (green[e + 1]) e++; if (e - i < 2) for (let k = i; k <= e; k++) green[k] = false; i = e; }
      sides[side] = { free, care, green };
    }
    out.push({ w, pt, sides, rects: rs });
  }
  return (city._banks = out);
}
const segRects = (rects, a, b, m = 8) => rects.filter((r) => meets(r, { x0: Math.min(a[0], b[0]) - m, x1: Math.max(a[0], b[0]) + m, z0: Math.min(a[1], b[1]) - m, z1: Math.max(a[1], b[1]) + m }));

// ------------------------------------------------------------------ banks: geometry
export function buildBanks(city, ctx) {
  const mb = ctx.mb;
  mb.reset().white();
  for (const { w, pt, sides, rects } of bankPlan(city)) {
    const P = w.pts, N = w.nrm, y = w.kind === 'river' ? YP : YP - 0.005;
    const wallC = w.kind === 'canal' ? '#8a8680' : '#9a968e';
    const deck = () => mb.mat(L.PLAZA, 0, F_GROUND).hex(w.kind === 'canal' ? '#cfcac0' : '#dcd6ca');
    const cope = () => mb.mat(L.CONCRETE).hex('#c8c4bc');
    for (const side of [1, -1]) {
      const { free, care, green } = sides[side];
      let was = null;
      for (let i = 0; i < P.length - 1; i++) {
        const nx = N[i].nx * side, nz = N[i].nz * side;
        const A = (d) => pt(i, side, d), B = (d) => pt(i + 1, side, d);
        const e0 = A(0), e1 = B(0);
        if (city.coastSD((e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2) < 1) continue;
        const near = segRects(rects, e0, e1);
        const cut = near.flatMap((r) => r.cut);
        const fine = care[i], parts = Math.max(1, Math.round(Math.hypot(e1[0] - e0[0], e1[1] - e0[1]) / (fine ? 0.5 : 2)));
        for (let q = 0; q < parts; q++) {
          const t0 = q / parts, t1 = (q + 1) / parts, tm = (t0 + t1) / 2;
          const a = (d) => mix(A(d), B(d), t0), b = (d) => mix(A(d), B(d), t1), m = (d) => mix(A(d), B(d), tm);
          const mo = m(0.7);
          // where another water joins there is no bank; a pillar stands on the corner
          const open = fine && city.waterSD(mo[0], mo[1]) < 0.15;
          if (was !== null && open !== was && fine) { const c = a(-0.1); if (city.coastSD(c[0], c[1]) > 4) { mb.mat(L.CONCRETE).hex('#bab6ae'); mb.cyl(c[0], BED, c[1], 0.75, 0.75, YC + 0.12 - BED, 10, 2); corner(city, mb, c, w.walk + 0.15, cut, deck); } }
          was = open;
          const strip = (d0, d1, yy, tile) => { for (const p of cutAll([a(d0), b(d0), b(d1), a(d1)], cut)) polyUp(mb, p, yy, tile); };
          const W = w.walk + 0.15;
          // the path in small cells, only on the bank (beside a curved road, the shore, another water)
          const cells = (yy) => {
            deck();
            for (let d = EDGE; d < W; d += 0.5) {
              const d1 = Math.min(W, d + 0.5), c = m((d + d1) / 2), wc = Math.min(city.wayCorridorSD(c[0], c[1]), crossRoadSD(city, c[0], c[1], 8, true));
              if (wc < -0.3 || city.waterSD(c[0], c[1]) < -0.1 || city.landSD(c[0], c[1]) < -0.4) continue;
              strip(d, d1, wc < 0.4 ? CURB - 0.006 : yy, 4);
            }
          };
          if (open) { cells(y - 0.008); continue; }
          const mw = m(-0.2), under = fine && city.wayCorridorSD(mw[0], mw[1]) < -0.25;
          // the wall, up to the coping; under a bridge up to the deck
          const wa = a(-0.5), wb = b(-0.5);
          mb.mat(L.CONCRETE_DARK).hex(wallC);
          const whole = near.map((r) => ({ x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1 }));
          if (under) face(mb, wa, wb, BED, -0.06, -nx, -nz);
          else {
            for (const [s0, s1] of segParts(wa, wb, whole)) face(mb, mix(wa, wb, s0), mix(wa, wb, s1), BED, YC, -nx, -nz);
            for (const [s0, s1] of segParts(wa, wb, whole, true)) face(mb, mix(wa, wb, s0), mix(wa, wb, s1), BED, -0.06, -nx, -nz);
          }
          // coping and path
          if (!under) {
            cope();
            strip(-0.5, EDGE, YC, 2);
            for (const [s0, s1] of segParts(a(EDGE), b(EDGE), cut)) face(mb, mix(a(EDGE), b(EDGE), s0), mix(a(EDGE), b(EDGE), s1), CURB - 0.03, YC, nx, nz, 2);
          }
          if (fine) cells(y);
          else { deck(); strip(EDGE, W / 2, y, 4); strip(W / 2, W, y, 4); }
          if (under) continue;
          // the outer edge, down to a street or a verge that ends here
          mb.mat(L.CONCRETE).hex('#b8b4ac');
          for (const [s0, s1] of segParts(a(W), b(W), cut)) face(mb, mix(a(W), b(W), s0), mix(a(W), b(W), s1), -0.1, y, nx, nz, 2);
        }
        // planting on the open ground of the blocks behind the path
        const f0 = Math.min(free[i], 12), f1 = Math.min(free[i + 1], 12), g0 = w.walk + 0.15;
        if (!green[i]) continue;
        const Q = [A(g0), B(g0), B(f1 - 0.7), A(f0 - 0.7)], bands = Math.ceil((Math.max(f0, f1) - g0) / 1.8), mid = (d) => mix(A(d), B(d), 0.5);
        for (const bl of blocksAt(city, Q)) {
          const sw = bl.sw || {}, inn = { x0: bl.x0 + Math.max(0.5, sw.w || 0), x1: bl.x1 - Math.max(0.5, sw.e || 0), z0: bl.z0 + Math.max(0.5, sw.n || 0), z1: bl.z1 - Math.max(0.5, sw.s || 0) };
          const whole = clipTo(Q, inn);
          // (no slivers where a pavement takes all but the edge of it)
          if (!whole || Math.abs(areaOf(whole)) < 1.2 * Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1])) continue;
          const lots = bl.lots.map((l) => ({ x0: l.x0 - 0.5, x1: l.x1 + 0.5, z0: l.z0 - 0.5, z1: l.z1 + 0.5 })).filter((l) => meets(l, boxOf(whole)));
          mb.mat(L.GRASS, 0, F_RIVERCUT | F_WALKCUT).hex('#c4d0b0');
          // (in small pieces: the ground between them slopes)
          const da = (k) => g0 + (f0 - 0.7 - g0) * k / bands, db = (k) => g0 + (f1 - 0.7 - g0) * k / bands, dm = (k) => (da(k) + db(k)) / 2;
          for (let k = 0; k < bands; k++) for (const half of [[A(da(k)), mid(dm(k)), mid(dm(k + 1)), A(da(k + 1))], [mid(dm(k)), B(db(k)), B(db(k + 1)), mid(dm(k + 1))]]) {
            const c = clipTo(half, inn);
            if (c) for (const p of cutAll(c, lots)) polyUp(mb, p, CURB + 0.05, 4);
          }
        }
        // its kerb along the path
        mb.mat(L.CONCRETE).hex('#bcb8b0');
        for (const [d0, d1, yy] of [[g0 - 0.02, g0 + 0.14, CURB + 0.075]]) for (const bl of blocksAt(city, Q)) {
          const sw = bl.sw || {}, inn = { x0: bl.x0 + Math.max(0.5, sw.w || 0), x1: bl.x1 - Math.max(0.5, sw.e || 0), z0: bl.z0 + Math.max(0.5, sw.n || 0), z1: bl.z1 - Math.max(0.5, sw.s || 0) };
          const c = clipTo([A(d0), B(d0), B(d1), A(d1)], inn);
          if (c) polyUp(mb, c, yy, 2);
          for (const [s0, s1] of segParts(A(d0), B(d0), [inn], true)) face(mb, mix(A(d0), B(d0), s0), mix(A(d0), B(d0), s1), CURB, yy, -nx, -nz, 2);
        }
      }
    }
    if (w.portal) culvert(city, mb, w);
  }
  mb.reset().white();
}
// The paving round the corner of two joining waters, under both their paths: between the two
// the distance field behind the cut texture is rounded off, and opens more than they cover.
function corner(city, mb, c, W, cut, deck) {
  deck();
  const R = 14, g = 0.5, x0 = Math.floor(c[0] - R), z0 = Math.floor(c[1] - R);
  const open = (x, z) => {
    const sd = city.waterSD(x, z), r = Math.hypot(x - c[0], z - c[1]);
    if (sd < 0.1 || r > R || (r > W + 3 && sd > W + 0.4) || city.wayCorridorSD(x, z) < -0.3) return false;
    const on = city.terrain.find(x, z);
    return !on || on.kindT === 2;
  };
  for (let j = 0; j < (2 * R) / g; j++) for (let i = 0, i0 = -1; i <= (2 * R) / g; i++) {
    const z = z0 + j * g, ok = i < (2 * R) / g && open(x0 + (i + 0.5) * g, z + g / 2);
    if (ok && i0 < 0) i0 = i;
    // (runs of up to 2 m: the paving follows the ground)
    if (i0 >= 0 && (!ok || i - i0 === 4)) { for (const p of cutAll([[x0 + i0 * g, z], [x0 + i * g, z], [x0 + i * g, z + g], [x0 + i0 * g, z + g]], cut)) polyUp(mb, p, CURB - 0.015, 4); i0 = ok ? i : -1; }
  }
}
function blocksAt(city, Q) {
  const b = boxOf(Q), out = new Set(), T = city.terrain;
  for (const p of [...Q, [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2]]) { const o = T.find(p[0], p[1]); if (o && o.kindT === 2 && (o.type === 'urban' || o.type === 'pocketpark')) out.add(o); }
  return out;
}

// where a river comes out of the ground: a headwall across the channel with a dark arch
function culvert(city, mb, w) {
  const p = w.pts[0], n = w.nrm[0], hw = p[2] + 0.5;
  const at = (a, o) => [p[0] + n.tx * a + n.nx * o, p[1] + n.tz * a + n.nz * o];
  mb.mat(L.CONCRETE_DARK).hex('#8e8a82');
  face(mb, at(0.5, -hw), at(0.5, hw), BED, YC, n.tx, n.tz);
  // the arch: a dark opening just proud of the wall, with a ring of lighter stone
  const y0 = BED, spring = SEA.water + 0.5, R = Math.min(p[2] - 1.2, 4.6), rise = 1.25, K = 10;
  const arch = (r, k, d) => { const a = Math.PI * k / K; return [at(d, -Math.cos(a) * r), spring + Math.sin(a) * rise * (r / R)]; };
  for (const [r, d, m, c] of [[R + 0.4, 0.53, L.CONCRETE, '#b4aea2'], [R, 0.56, L.PAINT, '#0a0b0d']]) {
    mb.mat(m).hex(c);
    for (let k = 0; k < K; k++) {
      const [a, ya] = arch(r, k, d), [b, yb] = arch(r, k + 1, d);
      let q = [[a, y0], [b, y0], [b, yb], [a, ya]];
      const dx = b[0] - a[0], dz = b[1] - a[1];
      if (dx * n.tz - dz * n.tx < 0) q = [q[1], q[0], q[3], q[2]];
      mb.quad(q[0][0][0], q[0][1], q[0][0][1], q[1][0][0], q[1][1], q[1][0][1], q[2][0][0], q[2][1], q[2][0][1], q[3][0][0], q[3][1], q[3][0][1]);
    }
  }
  mb.mat(L.CONCRETE).hex('#c8c4bc');
  polyUp(mb, [at(0.5, -hw), at(0.5, hw), at(-EDGE, hw), at(-EDGE, -hw)], YC, 2);
  mb.mat(L.PLAZA, 0, F_GROUND).hex('#dcd6ca');
  const o = p[2] + w.walk + 0.15;
  polyUp(mb, [at(-EDGE, -o), at(-EDGE, o), at(-w.walk - 0.15, o), at(-w.walk - 0.15, -o)], YP + 0.004, 4);
  for (const s of [-1, 1]) polyUp(mb, [at(0.05, s * hw), at(0.05, s * o), at(-EDGE, s * o), at(-EDGE, s * hw)], YP + 0.004, 4);
}

// ------------------------------------------------------------------ verges: geometry
export function vergeStatic(city, mb, v) {
  const cut = F_RIVERCUT | F_WALKCUT, w = Math.min(v.x1 - v.x0, v.z1 - v.z0);
  mb.reset().white();
  if (w < 3.2) mb.mat(L.PLAZA, 0, cut | F_GROUND).hex('#d2cdc2').flat(v.x0, v.z0, v.x1, v.z1, CURB, 4);
  else {
    const e = 0.22;
    mb.mat(L.GRASS, 0, cut).hex('#c4d0b0').flat(v.x0 + e, v.z0 + e, v.x1 - e, v.z1 - e, CURB, 4);
    mb.mat(L.CONCRETE, 0, cut).hex('#c0bcb4');
    mb.flat(v.x0, v.z0, v.x1, v.z0 + e, CURB, 2).flat(v.x0, v.z1 - e, v.x1, v.z1, CURB, 2);
    mb.flat(v.x0, v.z0 + e, v.x0 + e, v.z1 - e, CURB, 2).flat(v.x1 - e, v.z0 + e, v.x1, v.z1 - e, CURB, 2);
  }
  // (a skirt just under the open ground, which is cut a little past the verge's own edge)
  mb.mat(L.PLAZA, 0, cut | F_GROUND).hex('#c8c4ba').flat(v.x0 - 0.5, v.z0 - 0.5, v.x1 + 0.5, v.z1 + 0.5, -0.03, 4);
  mb.mat(L.CONCRETE, 0, cut).hex('#a8a49c');
  face(mb, [v.x0, v.z0], [v.x1, v.z0], -0.02, CURB, 0, -1, 2); face(mb, [v.x0, v.z1], [v.x1, v.z1], -0.02, CURB, 0, 1, 2);
  face(mb, [v.x0, v.z0], [v.x0, v.z1], -0.02, CURB, -1, 0, 2); face(mb, [v.x1, v.z0], [v.x1, v.z1], -0.02, CURB, 1, 0, 2);
}

// ------------------------------------------------------------------ near detail
// under or right beside a viaduct: no trees
function underRail(city, x, z, m) {
  if (railDist(city.rail, x, z) < RAIL.half + m) return true;
  for (const l of city.lines) {
    if (l.bx0 !== undefined && (x < l.bx0 - 30 || x > l.bx1 + 30 || z < l.bz0 - 30 || z > l.bz1 + 30)) continue;
    for (let i = 0; i < l.pts.length; i += 3) if (Math.abs(l.pts[i][0] - x) < l.half + m && Math.abs(l.pts[i][1] - z) < l.half + m) return true;
  }
  return false;
}
const GREEN = ['zelkova', 'zelkova', 'cherry', 'ginkgo', 'maple'];

// railings along the water, trees in pits by the railing, lamps, lanterns and benches on the
// path, trees and shrubs in the planting, bollards where a lane ends at the path
export function bankDetail(city, ctx, ch, rng) {
  const mb = ctx.mb;
  const inCh = (x, z) => x >= ch.x0 && x < ch.x1 && z >= ch.z0 && z < ch.z1;
  const trunk = (x, z) => ctx.box(x - 0.22, 0, z - 0.22, x + 0.22, 3, z + 0.22);
  for (const { w, pt, sides, rects } of bankPlan(city)) {
    const P = w.pts, N = w.nrm, river = w.kind === 'river', kanda = w === city.geo.main;
    for (const side of [1, -1]) {
      const { free, care, green } = sides[side];
      for (let i = 0; i < P.length - 1; i++) {
        const a = pt(i, side, RAIL_D), b = pt(i + 1, side, RAIL_D), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
        if (!inCh(mx, mz) || city.coastSD(mx, mz) < 3) continue;
        const near = segRects(rects, a, b), L0 = Math.hypot(b[0] - a[0], b[1] - a[1]);
        // --- railing
        let runs = segParts(a, b, near);
        if (care[i]) {
          const n = Math.max(1, Math.round(L0 / 0.5)), keep = [];
          for (let q = 0; q < n; q++) {
            const c = mix(a, b, (q + 0.5) / n), o = mix(pt(i, side, 0.8), pt(i + 1, side, 0.8), (q + 0.5) / n);
            if (city.wayCorridorSD(c[0], c[1]) < 0.02 || city.waterSD(o[0], o[1]) < 0.2 || city.landSD(c[0], c[1]) < 0) continue;
            for (const [s0, s1] of runs) { const t0 = Math.max(s0, q / n), t1 = Math.min(s1, (q + 1) / n); if (t1 > t0) { const k = keep[keep.length - 1]; if (k && Math.abs(k[1] - t0) < 1e-6) k[1] = t1; else keep.push([t0, t1]); } }
          }
          runs = keep;
        }
        for (const [s0, s1] of runs) {
          const p = mix(a, b, s0), q = mix(a, b, s1);
          if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.12) continue;
          mb.reset().mat(L.METAL).hex(river ? '#4c5a50' : '#4a5a6a');
          mb.beam(p[0], YC + 1.05, p[1], q[0], YC + 1.05, q[1], 0.06, 0.06);
          mb.beam(p[0], YC + 0.68, p[1], q[0], YC + 0.68, q[1], 0.035, 0.035);
          mb.beam(p[0], YC + 0.32, p[1], q[0], YC + 0.32, q[1], 0.035, 0.035);
          const n = Math.max(1, Math.round((s1 - s0) * L0 / 2));
          for (let k = 0; k < n + (s1 < 0.999 ? 1 : 0); k++) { const c = mix(p, q, k / n); mb.at(c[0], YC, c[1], 0).cyl(0, 0, 0, 0.04, 0.04, 1.08, 5, 1); }
          mb.reset();
          ctx.seg(p[0], p[1], q[0], q[1], -8, YC + 1.1, 0.08);
        }
        // --- on the path
        if (care[i]) continue;
        const spot = (d, m) => { const c = pt(i, side, d); return rects.some((r) => c[0] > r.x0 - m && c[0] < r.x1 + m && c[1] > r.z0 - m && c[1] < r.z1 + m) || city.wayCorridorSD(c[0], c[1]) < (d < 2 ? 1.4 : 0.2) ? null : c; };
        const yaw = Math.atan2(-N[i].nx * side, -N[i].nz * side);   // facing the water
        const every = kanda ? 4 : river ? 2 : 5, k = i + (side > 0 ? 0 : 1);
        if (k % 8 === 3) {
          const c = spot(w.walk - 0.35, 1.2);
          if (c && !kanda) streetLamp(ctx, c[0], c[1], yaw, 'classic', 0.12 + rng.next() * 0.1);
        } else if (k % every === 0) {
          const c = spot(1.2, 3);
          if (c && !underRail(city, c[0], c[1], 5)) {
            // a pit in the paving
            mb.reset().mat(L.CONCRETE).hex('#a8a49a').at(c[0], 0, c[1], yaw).box(-0.62, CURB, -0.55, 0.62, CURB + 0.05, 0.62);
            mb.mat(L.DIRT).hex('#8a7a62').box(-0.5, CURB, -0.43, 0.5, CURB + 0.06, 0.5);
            mb.reset();
            tree(ctx, c[0], c[1], river || rng.chance(0.4) ? 'cherry' : 'zelkova', river ? rng.range(0.95, 1.2) : rng.range(0.75, 0.95), CURB);
            trunk(c[0], c[1]);
          }
        } else if (river && !kanda && k % 6 === 5) {
          const c = spot(0.95, 1);
          if (c) {
            mb.reset().mat(L.WOOD).hex('#6a4a30').at(c[0], CURB, c[1], 0).cbox(0, 0, 0, 0.14, 2.6, 0.14);
            mb.reset();
            chochin(ctx, c[0], CURB + 1.9, c[1], rng.range(0.05, 0.25), 0.9, 'bonbori');
            ctx.box(c[0] - 0.1, 0, c[1] - 0.1, c[0] + 0.1, 2.6, c[1] + 0.1);
          }
        }
        if (k % 12 === 7 && free[i] > w.walk + 0.4) { const c = spot(w.walk - 0.35, 1.6); if (c) { bench(mb, c[0], c[1], yaw); mb.reset(); } }
        // --- in the planting
        const g0 = w.walk + 0.15, g1 = Math.min(free[i], free[i + 1], 12) - 0.7;
        if (!green[i] || g1 - g0 < 0.85) continue;
        const grass = (d, m) => { const c = spot(d, 2); if (!c) return null; const o = city.terrain.find(c[0], c[1]); if (!o || o.kindT !== 2 || o.type !== 'urban') return null; const s = o.sw; return c[0] > o.x0 + Math.max(0.5, s.w) + m && c[0] < o.x1 - Math.max(0.5, s.e) - m && c[1] > o.z0 + Math.max(0.5, s.n) + m && c[1] < o.z1 - Math.max(0.5, s.s) - m ? c : null; };
        // a low clipped hedge along the path, broken now and then
        if (i % 9 < 6) for (const t of [0.25, 0.75]) {
          const c = grass(g0 + 0.65, 0.4);
          if (!c) continue;
          const q = mix(c, pt(i + 1, side, g0 + 0.65), t);
          if (!rects.some((r) => q[0] > r.x0 - 1.5 && q[0] < r.x1 + 1.5 && q[1] > r.z0 - 1.5 && q[1] < r.z1 + 1.5)) tree(ctx, q[0], q[1], 'bush', rng.range(0.7, 0.95), CURB);
        }
        if (g1 - g0 > 4 && k % 3 === 1) {
          const c = grass(rng.range(g0 + 2.4, g1 - 1.2), 1);
          if (c && !underRail(city, c[0], c[1], 5)) { tree(ctx, c[0], c[1], rng.pick(GREEN), rng.range(0.85, 1.15), CURB); trunk(c[0], c[1]); }
        }
      }
    }
    // railing over a culvert mouth
    if (w.portal) {
      const p = P[0], n = N[0], hw = p[2] + RAIL_D, a = [p[0] - n.tx * RAIL_D - n.nx * hw, p[1] - n.tz * RAIL_D - n.nz * hw], b = [p[0] - n.tx * RAIL_D + n.nx * hw, p[1] - n.tz * RAIL_D + n.nz * hw];
      if (inCh(p[0], p[1])) {
        mb.reset().mat(L.METAL).hex('#4c5a50');
        for (const h of [1.05, 0.68, 0.32]) mb.beam(a[0], YC + h, a[1], b[0], YC + h, b[1], 0.05, 0.05);
        for (let k = 0; k <= 8; k++) { const c = mix(a, b, k / 8); mb.at(c[0], YC, c[1], 0).cyl(0, 0, 0, 0.04, 0.04, 1.08, 5, 1); }
        mb.reset();
        ctx.seg(a[0], a[1], b[0], b[1], -8, YC + 1.1, 0.08);
      }
    }
  }
  // --- lanes that end at a river path: bollards across the end
  for (const r of city.roads) for (const [k, d] of [['a0', -1], ['a1', 1]]) {
    if (!r['lead_' + k]) continue;
    const at = (a, o) => (r.axis === 'x' ? [a, r.c + o] : [r.c + o, a]), c = at(r[k], 0);
    if (!inCh(c[0], c[1])) continue;
    const n = Math.max(1, Math.round(r.w / 1.5) - 1);
    for (let q = 1; q <= n; q++) { const p = at(r[k] - d * 0.5, -r.w / 2 + r.w * q / (n + 1)); bollard(mb, p[0], p[1]); }
  }
  // --- verges: trees and shrubs on the grass, a bench by the path
  for (const v of ch.verges || []) {
    const W = v.x1 - v.x0, H = v.z1 - v.z0;
    if (Math.min(W, H) < 3.2) continue;
    const vr = new RNG(v.seed), nx = Math.max(1, Math.round(W / 7)), nz = Math.max(1, Math.round(H / 7));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x = v.x0 + W * (i + vr.range(0.3, 0.7)) / nx, z = v.z0 + H * (j + vr.range(0.3, 0.7)) / nz, kind = vr.pick(GREEN), s = vr.range(0.8, 1.15), roll = vr.next();
      const w = city.waterAt(x, z);
      if (city.waterSD(x, z) < ((w && w.walk) || 1) + 1.2 || city.wayCorridorSD(x, z) < 1.4 || city.landSD(x, z) < 1.5) continue;
      if (roll < 0.55) {
        // trees not right in front of a doorway: a strip of grass stays open along the blocks
        if (Math.min(x - v.x0, v.x1 - x, z - v.z0, v.z1 - z) < 1.5 || underRail(city, x, z, 5)) continue;
        tree(ctx, x, z, kind, s, CURB); trunk(x, z);
      } else if (roll < 0.85) { tree(ctx, x, z, 'bush', s, CURB); if (roll < 0.7) tree(ctx, x + 1.1, z + 0.5, 'bush', s * 0.8, CURB); }
    }
  }
  mb.reset();
}
