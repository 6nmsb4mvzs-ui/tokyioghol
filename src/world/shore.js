// Geography geometry: the coast (sea walls, promenades with steps down to the water,
// beaches, quays, rocky shores), river, canal and pond edges, the curved roads and the
// ground-level railway corridors, the land base under everything the street grid does not
// cover, and the waterfront structures (piers, the marina, container cranes and a ship,
// the bay bridge, the shrine islet, the lighthouse). Static far geometry with colliders,
// plus a near-detail pass for railings, bollards, lamps and trees.
import { put, growAt } from './flora/plant.js';
import { L } from '../gfx/textures.js';
import { F_GROUND, F_RIVERCUT, F_WALKCUT, F_BASECUT, F_GLASS, F_ALWAYS, F_SWAY } from '../gfx/builder.js';
import { RNG, hashF, valueNoise } from '../core/rng.js';
import { MASSIFS } from './terrain.js';
import { SEA, CURB, SHORE_BY_ID, FIELD } from './geo.js';
import { PROM_STEPS } from './collision.js';
import { PORT_APRON } from './layout.js';
import { lin } from './kit.js';
import { tree, streetLamp, bench, bollard, chochin } from './props.js';
import { buildBanks, bankDetail } from './banks.js';
import { clipTo, cutAll, clipPoly, cutPolys, polyParts, polyUp, face, segParts, boxOf, meets, mix } from './clip.js';
import { wayCrossings, crossRoadSD, onCrossing, railLift } from './xings.js';
import { torii, stoneLantern } from './buildings.js';
import { shellsIn, squeeze } from './near.js';

const EDGE = 0.6;          // granite edging where shore and banks meet the ground
const BED = -3.6;          // walls reach down below the water line
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// ------------------------------------------------------------------ helpers
// on a street of the grid (streets cover their junctions)
function onGrid(city, x, z, m = 0) {
  const ch = city.chunkAt(x, z);
  for (const r of ch.roads) if (x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m) return true;
  return false;
}
// the streets of the grid that meet a box
function streetsAt(city, b) {
  const out = new Set();
  for (const [x, z] of [[b.x0, b.z0], [b.x1, b.z0], [b.x0, b.z1], [b.x1, b.z1]]) for (const r of city.chunkAt(x, z).roads) if (meets(r, b)) out.add(r);
  return [...out];
}
// A short apron past each end of a way. The cut texture is filtered: the ground it opens
// for the way reaches a few tenths of a metre past the way's last point, so the way's
// surfaces go on 1 m further, a little proud of the ground beyond so the two never fight.
function wayAprons(city, mb, w, bands) {
  const P = w.pts, at = wayFrame(w), n = P.length - 1;
  for (const [k, k2] of [[0, 1], [n, n - 1]]) {
    const dx = P[k][0] - P[k2][0], dz = P[k][1] - P[k2][1], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
    if (overWater(city, P[k][0], P[k][1])) continue;
    for (const [d0, d1, y, setMat] of bands) {
      const a = at(k, d0), b = at(k, d1);
      let yy = y;
      if (onGrid(city, a[0], a[1]) && onGrid(city, b[0], b[1])) { if (y > 0.05) continue; yy = -0.012; }   // under the street it ends on
      setMat();
      const c = [b[0] + ux, b[1] + uz], d = [a[0] + ux, a[1] + uz];
      // upward winding
      const ny = (b[1] - a[1]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[1] - a[1]);
      if (ny > 0) mb.quad(a[0], yy, a[1], b[0], yy, b[1], c[0], yy, c[1], d[0], yy, d[1], 0, 0, 1, 0.1);
      else mb.quad(a[0], yy, a[1], d[0], yy, d[1], c[0], yy, c[1], b[0], yy, b[1], 0, 0, 0.1, 1);
    }
  }
}
function onStreetBridge(city, x, z, m = 0) {
  for (const b of city.bridges) if (x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m) return true;
  return false;
}
// Ribbon builder: a cross-section (profile) swept along a polyline. Each profile vertex is
// [d, y, part] where d is the offset along the normal and part names the material of the
// strip that starts at this vertex. Strips are emitted between consecutive samples i, i+1.
function sweep(mb, P, N, i, prof0, prof1, mats, flip, s0, s1) {
  for (let k = 0; k < prof0.length - 1; k++) {
    const m = mats[prof0[k][2]];
    if (!m) continue;
    const a0 = prof0[k], b0 = prof0[k + 1], a1 = prof1[k], b1 = prof1[k + 1];
    const A = [P[i][0] + N[i].nx * a0[0], a0[1], P[i][1] + N[i].nz * a0[0]];
    const B = [P[i + 1][0] + N[i + 1].nx * a1[0], a1[1], P[i + 1][1] + N[i + 1].nz * a1[0]];
    const C = [P[i + 1][0] + N[i + 1].nx * b1[0], b1[1], P[i + 1][1] + N[i + 1].nz * b1[0]];
    const D = [P[i][0] + N[i].nx * b0[0], b0[1], P[i][1] + N[i].nz * b0[0]];
    const vert = Math.abs(a0[0] - b0[0]) < 0.01;
    const v0 = vert ? a0[1] / m.t : a0[0] / m.t, v1 = vert ? b0[1] / m.t : b0[0] / m.t;
    mb.mat(m.L, 0, m.f || 0).hex(m.c);
    if (!flip) mb.quad(A[0], A[1], A[2], B[0], B[1], B[2], C[0], C[1], C[2], D[0], D[1], D[2], s0 / m.t, v0, s1 / m.t, v1);
    else mb.quad(A[0], A[1], A[2], D[0], D[1], D[2], C[0], C[1], C[2], B[0], B[1], B[2], v0, s0 / m.t, v1, s1 / m.t);
  }
}
// winding: does (tangent x normal) point up?
function upward(P, N, i) {
  const tx = P[i + 1][0] - P[i][0], tz = P[i + 1][1] - P[i][1];
  return tz * N[i].nx - tx * N[i].nz > 0;
}

// ------------------------------------------------------------------ shore profiles
const SHORE_MATS = {
  wall: { L: L.CONCRETE_DARK, c: '#8e8a84', t: 4 },
  cope: { L: L.CONCRETE, c: '#cdc9c1', t: 2 },
  deck: { L: L.PLAZA, c: '#d6d2ca', t: 4, f: F_GROUND },
  quay: { L: L.CONCRETE, c: '#aeaaa2', t: 4, f: F_GROUND },
  step: { L: L.CONCRETE, c: '#bfbbb3', t: 2 },
  sand: { L: L.SAND, c: '#ffffff', t: 5 },
  rock: { L: L.GRAVEL, c: '#7e7a74', t: 3 },
  riser: { L: L.CONCRETE_DARK, c: '#a09c94', t: 2 },
  edge: { L: L.CONCRETE, c: '#bab6ae', t: 2 },
};
// the same where a curved road runs over the shore: its top gives way to the road
const SHORE_CUT = {};
for (const k in SHORE_MATS) SHORE_CUT[k] = k === 'wall' || k === 'sand' || k === 'rock' ? SHORE_MATS[k] : { ...SHORE_MATS[k], f: (SHORE_MATS[k].f || 0) | F_WALKCUT };
function shoreProfile(type, W) {
  const top = (d0, deck = 'deck') => [[d0, CURB, deck], [W - 0.2, CURB, 'edge'], [W - 0.2, CURB + 0.025, 'edge'], [W + EDGE, CURB + 0.025, 'riser'], [W + EDGE, -0.1, null]];
  // all profiles have the same vertex count, so neighbouring types can be stitched
  switch (type) {
    case 'promenade': {
      const S = PROM_STEPS, p = [[0, BED, 'wall'], [0, CURB - S.n * S.rise, 'step']];
      for (let k = S.n; k >= 1; k--) {
        const d1 = S.d0 - (k - 1) * S.run;
        p.push([d1, CURB - k * S.rise, 'step']);
        p.push([d1, CURB - (k - 1) * S.rise, k === 1 ? 'deck' : 'step']);
      }
      return p.concat(pad(top(S.d0 + 0.0), p.length));
    }
    case 'beach': {
      const p = [[-14, BED - 0.3, 'sand'], [0, SEA.water + 0.05, 'sand'], [(W - 5) * 0.5, (SEA.water + 0.05 + -0.3) / 2 + 0.25, 'sand'], [W - 5, -0.3, 'wall'], [W - 5, CURB, 'cope'], [W - 4.5, CURB, 'deck']];
      return p.concat(pad(top(W - 4.5), p.length));
    }
    case 'rocks': {
      const p = [[-3, BED - 0.5, 'rock'], [0, SEA.water + 0.3, 'rock'], [(W - 2) * 0.5, SEA.water + 0.3 + 0.5 * (CURB - SEA.water - 0.3), 'rock'], [W - 2, CURB, 'deck']];
      return p.concat(pad(top(W - 2), p.length));
    }
    case 'quay': {
      const p = [[0, BED, 'wall'], [0, CURB + 0.06, 'cope'], [0.8, CURB + 0.06, 'riser'], [0.8, CURB, 'quay']];
      return p.concat(pad(top(0.8, 'quay'), p.length));
    }
    default: {
      const p = [[0, BED, 'wall'], [0, CURB + 0.06, 'cope'], [0.7, CURB + 0.06, 'riser'], [0.7, CURB, 'deck']];
      return p.concat(pad(top(0.7), p.length));
    }
  }
}
// profiles are padded to a common length with zero-width strips (so any two can be stitched)
const PROF_LEN = 24;
function pad(tail, used) {
  const out = [];
  const extra = PROF_LEN - used - tail.length;
  for (let k = 0; k < extra; k++) out.push([tail[0][0], tail[0][1], null]);
  return out.concat(tail);
}
// lowest height of a profile at offset d (for the end caps between two shore types)
function profY(prof, d) {
  let y = Infinity;
  for (let k = 0; k < prof.length - 1; k++) {
    const a = prof[k], b = prof[k + 1];
    const lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]);
    if (d < lo - 1e-3 || d > hi + 1e-3) continue;
    const t = hi - lo < 1e-3 ? 0 : (d - a[0]) / (b[0] - a[0]);
    y = Math.min(y, a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, t)));
  }
  return y === Infinity ? CURB : y;
}

// is the open ground cut away here (or nearly) for the shore band?
function bandCut(geo, x, z) {
  const i = Math.floor((x - FIELD.x0) / FIELD.cs), j = Math.floor((z - FIELD.z0) / FIELD.cs);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (geo.tex[((j + b) * FIELD.nx + i + a) * 4 + 1] < 128) return true;
  return false;
}
function buildShores(city, ctx) {
  const mb = ctx.mb, geo = city.geo;
  for (const c of geo.coasts) {
    const P = c.pts, N = c.nrm, n = P.length;
    const PP = P.concat([P[0]]), NN = N.concat([N[0]]), S = c.s.concat([c.s[n - 1] + Math.hypot(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1])]);
    const flip = !upward(PP, NN, 0);
    mb.reset().white();
    let prevType = null;
    for (let i = 0; i < n; i++) {
      const type = P[i].type, W = SHORE_BY_ID.find((q) => q && q.name === type).W;
      const mx = (PP[i][0] + PP[i + 1][0]) / 2, mz = (PP[i][1] + PP[i + 1][1]) / 2;
      const ix = mx + (NN[i].nx + NN[i + 1].nx) * 0.5 * W * 0.5, iz = mz + (NN[i].nz + NN[i + 1].nz) * 0.5 * W * 0.5;
      // river mouths and the bay bridge cut through the shore
      const skip = city.waterSD(ix, iz) < 1 || city.waterSD(mx, mz) < 1 || onStreetBridge(city, mx, mz, 2) || onGrid(city, ix, iz) || onGrid(city, mx, mz);
      if (!skip) {
        const prof = shoreProfile(type, W);
        let road = 99;
        for (let d = W; d > 0; d -= 1.5) for (const q of [i, i + 1]) road = Math.min(road, city.wayCorridorSD(PP[q][0] + NN[q].nx * d, PP[q][1] + NN[q].nz * d));
        sweep(mb, PP, NN, i, prof, prof, road < 0.4 ? SHORE_CUT : SHORE_MATS, flip, S[i], S[i + 1]);
      }
      // end wall where the shore type changes (closes the step between two profiles)
      if (prevType && prevType !== type && !skip) {
        const Wp = SHORE_BY_ID.find((q) => q && q.name === prevType).W;
        const pa = shoreProfile(prevType, Wp), pb = shoreProfile(type, W);
        const Wm = Math.max(W, Wp);
        mb.mat(L.CONCRETE_DARK).hex('#9a968e');
        for (let d = 0; d < Wm; d += 1) {
          const d1 = Math.min(Wm, d + 1);
          const y0 = Math.min(profY(pa, d), profY(pb, d)), y1 = Math.min(profY(pa, d1), profY(pb, d1));
          if (y0 > CURB - 0.05 && y1 > CURB - 0.05) continue;
          const x0 = P[i][0] + N[i].nx * d, z0 = P[i][1] + N[i].nz * d, x1 = P[i][0] + N[i].nx * d1, z1 = P[i][1] + N[i].nz * d1;
          mb.quad(x0, y0, z0, x1, y1, z1, x1, CURB, z1, x0, CURB, z0, d / 4, y0 / 4, d1 / 4, CURB / 4);
          mb.quad(x1, y1, z1, x0, y0, z0, x0, CURB, z0, x1, CURB, z1, d1 / 4, y1 / 4, d / 4, CURB / 4);
        }
        ctx.seg(P[i][0], P[i][1], P[i][0] + N[i].nx * Wm, P[i][1] + N[i].nz * Wm, -8, CURB - 0.02, 0.15);
      }
      // beside a change of width the open ground is cut back for the wider shore along a little of
      // the narrower one: paving just under it (at the height of a block, or of the open ground)
      if (prevType && prevType !== type) {
        const Wp = SHORE_BY_ID.find((q) => q && q.name === prevType).W, w0 = Math.min(W, Wp), w1 = Math.max(W, Wp) + 1.5;
        for (let q = i - 3; W !== Wp && q < i + 3; q++) {
          const u = (q + n) % n, v = (u + 1) % n, at = (k, d) => [P[k][0] + N[k].nx * d, P[k][1] + N[k].nz * d];
          for (let d = w0 - 0.5; d < w1; d++) {
            const A = at(u, d), B = at(v, d), C = at(v, d + 1), D = at(u, d + 1), cx = (A[0] + C[0]) / 2, cz = (A[1] + C[1]) / 2;
            if (city.waterSD(cx, cz) < 2 || onStreetBridge(city, cx, cz, 1) || !bandCut(geo, cx, cz)) continue;
            const o = city.terrain.find(cx, cz), y = !o ? 0 : o.kindT === 2 ? CURB - 0.012 : -0.045;
            mb.mat(L.PLAZA, 0, F_GROUND | F_WALKCUT).hex('#d6d2ca');
            polyUp(mb, [A, B, C, D], y, 4);
          }
        }
      }
      prevType = type;
    }
    // boulders along the rocky shores
    const rng = new RNG(4242 + c.id);
    mb.mat(L.CONCRETE).white();
    for (let i = 0; i < n; i += 2) {
      if (P[i].type !== 'rocks' || rng.chance(0.35)) continue;
      const d = rng.range(-1.5, 6), r = rng.range(0.8, 2.2);
      const x = P[i][0] + N[i].nx * d, z = P[i][1] + N[i].nz * d;
      const y = SEA.water + 0.3 + smooth(Math.max(0, d) / 9) * (CURB - SEA.water - 0.3);
      mb.hex(rng.pick(['#8a867e', '#7a766e', '#96928a', '#6e6a64'])).blob(x, y, z, r, r * 0.7, r * 0.9, 6, 4, 0.3, i + c.id * 1000);
    }
  }
}

// ------------------------------------------------------------------ ponds (rivers: banks.js)
function buildPonds(city, ctx) {
  const mb = ctx.mb, geo = city.geo;
  mb.reset().white();
  // ponds: stone edge
  for (const p of geo.ponds) {
    if (p.natural) continue;
    const Q = p.poly, n = Q.length;
    let cx = 0, cz = 0;
    for (const q of Q) { cx += q[0] / n; cz += q[1] / n; }
    const io = (q, d) => { const dx = q[0] - cx, dz = q[1] - cz, l = Math.hypot(dx, dz) || 1; return [q[0] + (dx / l) * d, q[1] + (dz / l) * d]; };
    // no edge where a river runs out of the pond (cut to the river's walls in short pieces)
    const runs = [];
    for (let i = 0; i < n; i++) {
      const a = Q[i], b = Q[(i + 1) % n], at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const wet = (t) => { const o = io(at(t), 1.3); return city.waterSD(o[0], o[1]) < -0.35; };
      const N = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.4));
      let any = false;
      for (let k = 0; k <= N && !any; k++) any = wet(k / N);
      if (!any) runs.push([a, b]); else for (let k = 0; k < N; k++) if (!wet((k + 0.5) / N)) runs.push([at(k / N), at((k + 1) / N)]);
    }
    for (const [a, b] of runs) {
      const ai = io(a, -0.5), bi = io(b, -0.5), ao = io(a, EDGE), bo = io(b, EDGE);
      const y = CURB + 0.03;
      mb.mat(L.STONE_PATH).hex('#8e8a80');
      mb.quad(ai[0], p.water - 1.2, ai[1], ai[0], y, ai[1], bi[0], y, bi[1], bi[0], p.water - 1.2, bi[1], 0, 0, 1, 1);
      mb.quad(bi[0], p.water - 1.2, bi[1], bi[0], y, bi[1], ai[0], y, ai[1], ai[0], p.water - 1.2, ai[1], 0, 0, 1, 1);
      mb.quad(ai[0], y, ai[1], ao[0], y, ao[1], bo[0], y, bo[1], bi[0], y, bi[1], 0, 0, 1, 1);
      mb.quad(ai[0], y, ai[1], bi[0], y, bi[1], bo[0], y, bo[1], ao[0], y, ao[1], 0, 0, 1, 1);
    }
  }
}

// ------------------------------------------------------------------ curved roads and rail corridors
function wayFrame(w) {
  const off = w.offset || 0;
  return (k, d) => [w.pts[k][0] + w.nrm[k].nx * (off + d), w.pts[k][1] + w.nrm[k].nz * (off + d)];
}
function overWater(city, x, z) { return city.waterSD(x, z) < 0.3 || city.coastSD(x, z) < 0.3; }

function buildWays(city, ctx) {
  const mb = ctx.mb;
  for (const w of city.geo.ways) {
    if (w.kind === 'road') roadWay(city, ctx, w);
    else railWay(city, ctx, w);
  }
  mb.reset().white();
}

function roadWay(city, ctx, w) {
  const mb = ctx.mb, P = w.pts, N = w.nrm, at = wayFrame(w);
  const hw = w.w / 2, sw = w.sw;
  const up = upward(P, N, 0);
  // quad in the (along, across) frame with the right winding
  // points over the part t0..t1 of segment i
  let T0 = 0, T1 = 1;
  const pa = (i, d) => { const p = at(i, d), q = at(i + 1, d); return [p[0] + (q[0] - p[0]) * T0, p[1] + (q[1] - p[1]) * T0]; };
  const pb = (i, d) => { const p = at(i, d), q = at(i + 1, d); return [p[0] + (q[0] - p[0]) * T1, p[1] + (q[1] - p[1]) * T1]; };
  const strip = (i, d0, d1, y0, y1, tile) => {
    const a = pa(i, d0), b = pb(i, d0), c = pb(i, d1), d = pa(i, d1);
    const u0 = ((i + T0) * 6) / tile, u1 = ((i + T1) * 6) / tile;
    if (up) mb.quad(a[0], y0, a[1], b[0], y0, b[1], c[0], y1, c[1], d[0], y1, d[1], u0, d0 / tile, u1, d1 / tile);
    else mb.quad(a[0], y0, a[1], d[0], y1, d[1], c[0], y1, c[1], b[0], y0, b[1], d0 / tile, u0, d1 / tile, u1);
  };
  const vstrip = (i, d, y0, y1, facePos) => {
    const a = pa(i, d), b = pb(i, d);
    // vertical face along the way at offset d, facing +normal (facePos) or -normal
    const fwd = up ? facePos : !facePos;
    if (fwd) mb.quad(b[0], y0, b[1], a[0], y0, a[1], a[0], y1, a[1], b[0], y1, b[1], 0, 0, 1, 0.1);
    else mb.quad(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1], 0, 0, 1, 0.1);
  };
  // the railways across this road: its pavements dip there
  const rails = wayCrossings(city).filter((X) => X.road === w).flatMap((X) => X.railQ);
  const n = P.length - 1;
  for (let i = 0; i < n; i++) {
    const m = at(i, 0), m1 = at(i + 1, 0);
    const mx = (m[0] + m1[0]) / 2, mz = (m[1] + m1[1]) / 2;
    const wet = overWater(city, mx, mz);
    const grid = onGrid(city, mx, mz);
    // carriageway
    mb.mat(L.ASPHALT, 0, F_GROUND).white();
    strip(i, -hw, hw, 0, 0, 8);
    // markings (not across junctions)
    if (!grid) {
      mb.mat(L.WHITE, 0, F_GROUND);
      if (w.w >= 11) { mb.hex('#e8c23a'); strip(i, -0.25, -0.1, 0.012, 0.012, 4); strip(i, 0.1, 0.25, 0.012, 0.012, 4); }
      else if (i % 2 === 0) { mb.hex('#e8e8e4'); strip(i, -0.08, 0.08, 0.012, 0.012, 4); }
      mb.hex('#e8e8e4');
      strip(i, hw - 0.5, hw - 0.35, 0.012, 0.012, 4);
      strip(i, -hw + 0.35, -hw + 0.5, 0.012, 0.012, 4);
    }
    // pavements with kerbs, broken where a street of the grid crosses (only where the
    // street really is: the ground under the rest of the pavement band is cut away)
    for (const side of [1, -1]) {
      const d0 = side > 0 ? hw : -hw - sw, d1 = side > 0 ? hw + sw : -hw;
      const Q = [at(i, side * hw), at(i + 1, side * hw), at(i + 1, side * (hw + sw)), at(i, side * (hw + sw))];
      const bq = boxOf(Q), streets = wet ? [] : streetsAt(city, bq), tr = wet ? [] : rails.filter((q) => meets(boxOf(q), { x0: bq.x0 - 4, x1: bq.x1 + 4, z0: bq.z0 - 4, z1: bq.z1 + 4 }));
      if (!streets.length && !tr.length) {
        mb.mat(L.SIDEWALK, 0, F_GROUND).white();
        strip(i, d0, d1, CURB, CURB, 3);
        mb.mat(L.CONCRETE).hex('#b8b4ac');
        vstrip(i, side * hw, 0, CURB, side < 0);                 // kerb facing the carriageway
        // edge facing outwards, deep enough to be a low embankment wall where the road runs
        // along a steep slope (the hillside there is drawn in 4 m triangles that can lie well
        // below the road's edge); on level ground it is buried
        vstrip(i, side * (hw + sw), -1.9, CURB, side > 0);
      } else {
        // a street crosses or ends here: cut the pavement exactly to its edges, with a kerb
        // round the cut. The cut texture is filtered, so the street's own surface may open a
        // little way past the carriageway: a strip of asphalt lies under it there. (Beside a
        // railway the blocks are not cut back exactly: the pavement lies a hair over them.)
        const nx = N[i].nx * side, nz = N[i].nz * side;
        mb.mat(L.SIDEWALK, 0, F_GROUND).white();
        // (in pieces of up to 2 m: the pavement follows the slope)
        const n2 = Math.ceil(Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]) / 2);
        for (let k = 0; k < n2; k++) for (const p of cutAll([mix(Q[0], Q[1], k / n2), mix(Q[0], Q[1], (k + 1) / n2), mix(Q[3], Q[2], (k + 1) / n2), mix(Q[3], Q[2], k / n2)], streets)) for (const c of cutPolys([p], tr)) polyUp(mb, c, tr.length ? CURB + 0.013 : CURB, 3);
        mb.mat(L.CONCRETE).hex('#b8b4ac');
        const edge = (a, b, fn) => { for (const [s0, s1] of segParts(a, b, streets)) { const p = mix(a, b, s0), q = mix(a, b, s1); for (const [u0, u1] of polyParts(p, q, tr)) fn(mix(p, q, u0), mix(p, q, u1)); } };
        edge(Q[0], Q[1], (a, b) => face(mb, a, b, 0, CURB, -nx, -nz));
        edge(Q[3], Q[2], (a, b) => face(mb, a, b, -1.9, CURB, nx, nz));
        for (const C of tr) {
          // a railway crosses: flush asphalt with a kerb down to it on either side
          for (const [a, b, o] of [[C[0], C[1], C[3]], [C[3], C[2], C[0]]]) for (const [s0, s1] of polyParts(a, b, [Q], true)) face(mb, mix(a, b, s0), mix(a, b, s1), -0.02, CURB, o[0] - a[0], o[1] - a[1]);
          const c = clipPoly(Q, C);
          if (c) { mb.mat(L.ASPHALT, 0, F_GROUND).white(); polyUp(mb, c, 0, 8); mb.mat(L.CONCRETE).hex('#b8b4ac'); }
        }
        for (const r of streets) {
          const c = clipTo(Q, r), others = streets.filter((o) => o !== r);
          if (!c) continue;
          for (let k = 0; k < c.length; k++) {
            const p = c[k], q = c[(k + 1) % c.length], w0 = Math.abs(p[0] - q[0]) < 1e-6 && (Math.abs(p[0] - r.x0) < 1e-6 ? 1 : Math.abs(p[0] - r.x1) < 1e-6 ? -1 : 0), w1 = Math.abs(p[1] - q[1]) < 1e-6 && (Math.abs(p[1] - r.z0) < 1e-6 ? 1 : Math.abs(p[1] - r.z1) < 1e-6 ? -1 : 0);
            if (w0 || w1) for (const [s0, s1] of segParts(p, q, others)) face(mb, mix(p, q, s0), mix(p, q, s1), -0.02, CURB, w0 || 0, w0 ? 0 : w1);
          }
          const u = clipTo([Q[0], Q[1], at(i + 1, side * (hw + 0.6)), at(i, side * (hw + 0.6))], r);
          if (u) { mb.mat(L.ASPHALT, 0, F_GROUND).white(); polyUp(mb, u, -0.012, 8); mb.mat(L.CONCRETE).hex('#b8b4ac'); }
        }
      }
      // parapet and its collider, over the water only (not on across the bank and its path)
      const o = side * (hw + sw), oi = o - side * 0.3, K = 24, spans = [];
      for (let k = 0; k < K; k++) {
        const p = mix(at(i, oi), at(i + 1, oi), (k + 0.5) / K);
        if (city.waterSD(p[0], p[1]) > 0.55 && city.coastSD(p[0], p[1]) > 0.55) continue;
        const l = spans[spans.length - 1];
        if (l && Math.abs(l[1] - k / K) < 1e-6) l[1] = (k + 1) / K; else spans.push([k / K, (k + 1) / K]);
      }
      for (const [s0, s1] of spans) {
        T0 = s0; T1 = s1;
        mb.mat(L.CONCRETE).hex('#b8b4ac');
        vstrip(i, oi, CURB, CURB + 1.0, side < 0);
        vstrip(i, o, -1.4, CURB + 1.0, side > 0);
        const t0 = pa(i, oi), t1 = pb(i, oi), q0 = pa(i, o), q1 = pb(i, o);
        if (up === side > 0) mb.quad(t0[0], CURB + 1, t0[1], t1[0], CURB + 1, t1[1], q1[0], CURB + 1, q1[1], q0[0], CURB + 1, q0[1]);
        else mb.quad(t0[0], CURB + 1, t0[1], q0[0], CURB + 1, q0[1], q1[0], CURB + 1, q1[1], t1[0], CURB + 1, t1[1]);
        // (closed at the ends)
        const ex = t1[0] - t0[0], ez = t1[1] - t0[1];
        if (s0 > 0) face(mb, t0, q0, CURB, CURB + 1.0, -ex, -ez);
        if (s1 < 1) face(mb, t1, q1, CURB, CURB + 1.0, ex, ez);
        ctx.seg(t0[0], t0[1], t1[0], t1[1], -8, CURB + 1.0, 0.2);
      }
      T0 = 0; T1 = 1;
    }
    if (wet) {
      // deck underside
      mb.mat(L.CONCRETE).hex('#a8a49c');
      const a = at(i, -hw - sw), b = at(i + 1, -hw - sw), c = at(i + 1, hw + sw), d = at(i, hw + sw);
      if (up) mb.quad(a[0], -1.4, a[1], d[0], -1.4, d[1], c[0], -1.4, c[1], b[0], -1.4, b[1]);
      else mb.quad(a[0], -1.4, a[1], b[0], -1.4, b[1], c[0], -1.4, c[1], d[0], -1.4, d[1]);
      if (i % 8 === 0) {
        // piers
        const c0 = at(i, 0);
        mb.mat(L.CONCRETE).hex('#a29e96').cyl(c0[0], BED - 2, c0[1], 1.4, 1.2, -1.4 - (BED - 2), 10, 0);
      }
    }
  }
  // the four corners where a railway crosses: the cut texture knows only the nearer of the
  // two there, so one piece of paving covers what is left between road, tracks and blocks
  for (const X of wayCrossings(city)) {
    if (X.road !== w) continue;
    for (const [e, f] of [[0, 1], [3, 2]]) for (const side of [1, -1]) {
      let best = 1e9, p = null;
      for (const C of X.railQ) for (let t = 0; t < 1; t += 0.05) {
        const q = mix(C[e], C[f], t), d = Math.abs(crossRoadSD(city, q[0], q[1], 8, true));
        if (d < best && (q[0] - P[X.j0][0]) * N[X.j0].nx * side + (q[1] - P[X.j0][1]) * N[X.j0].nz * side > 0) { best = d; p = q; }
      }
      if (!p || best > 0.5 || city.waterSD(p[0], p[1]) < 2.5) continue;
      if (city.waterSD(p[0], p[1]) < 9) mb.mat(L.PLAZA, 0, F_GROUND).hex('#dcd6ca'); else mb.mat(L.SIDEWALK, 0, F_GROUND).white();
      const h = 4.5;
      for (const q of cutPolys([[[p[0] - h, p[1] - h], [p[0] + h, p[1] - h], [p[0] + h, p[1] + h], [p[0] - h, p[1] + h]]], [...X.railQ, ...X.roadQ])) polyUp(mb, q, CURB + 0.014, 4);
    }
  }
  const asphalt = () => mb.mat(L.ASPHALT, 0, F_GROUND).white(), walk = () => mb.mat(L.SIDEWALK, 0, F_GROUND).white();
  wayAprons(city, mb, w, [[-hw, hw, 0.03, asphalt], [hw, hw + sw, CURB, walk], [-hw - sw, -hw, CURB, walk]]);
  // Where a road ends in the middle of a square, not at a street, the pavement goes straight across its end, with a
  // kerb and bollards. (The cut texture knows a slanting edge only to about a metre: the paving would end in waves.)
  for (const [k, k2] of [[0, 1], [n, n - 1]]) {
    const dx = P[k][0] - P[k2][0], dz = P[k][1] - P[k2][1], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
    if (![0, 1.5, 3, 5, 7].every((d) => { const o = city.terrain.find(P[k][0] + ux * d, P[k][1] + uz * d); return o && o.kindT === 2; })) continue;
    const q = (d, s) => { const c = at(k, d); return [c[0] + ux * s, c[1] + uz * s]; }, W = hw + sw, m = Math.ceil(2 * W / 2);
    for (let i = 0; i < m; i++) {
      const d0 = -W + (2 * W * i) / m, d1 = -W + (2 * W * (i + 1)) / m;
      walk(); for (const [s0, s1] of [[-1.7, -0.1], [-0.1, 1.5]]) polyUp(mb, [q(d0, s0), q(d1, s0), q(d1, s1), q(d0, s1)], CURB + 0.012, 3);
      if (d1 > -hw && d0 < hw) { mb.mat(L.CONCRETE).hex('#b8b4ac'); face(mb, q(Math.max(d0, -hw), -1.7), q(Math.min(d1, hw), -1.7), 0, CURB + 0.012, -ux, -uz); }
    }
    const nb = Math.round(w.w / 1.7); for (let i = 1; i < nb; i++) { const b = q(-hw + (w.w * i) / nb, -1.2); bollard(mb, b[0], b[1]); }
  }
}

function railWay(city, ctx, w) {
  const mb = ctx.mb, P = w.pts, N = w.nrm, at = wayFrame(w);
  const hw = w.w / 2, sw = w.sw;
  const up = upward(P, N, 0);
  // points over the part T0..T1 of segment i
  let T0 = 0, T1 = 1;
  const pa = (i, d) => { const p = at(i, d), q = at(i + 1, d); return [p[0] + (q[0] - p[0]) * T0, p[1] + (q[1] - p[1]) * T0]; };
  const pb = (i, d) => { const p = at(i, d), q = at(i + 1, d); return [p[0] + (q[0] - p[0]) * T1, p[1] + (q[1] - p[1]) * T1]; };
  const strip = (i, d0, d1, y0, y1, tile) => {
    const a = pa(i, d0), b = pb(i, d0), c = pb(i, d1), d = pa(i, d1);
    const u0 = ((i + T0) * 2) / tile, u1 = ((i + T1) * 2) / tile;
    if (up) mb.quad(a[0], y0, a[1], b[0], y0, b[1], c[0], y1, c[1], d[0], y1, d[1], u0, d0 / tile, u1, d1 / tile);
    else mb.quad(a[0], y0, a[1], d[0], y1, d[1], c[0], y1, c[1], b[0], y0, b[1], d0 / tile, u0, d1 / tile, u1);
  };
  const vstrip = (i, d, y0, y1, facePos) => {
    const a = pa(i, d), b = pb(i, d);
    const fwd = up ? facePos : !facePos;
    if (fwd) mb.quad(b[0], y0, b[1], a[0], y0, a[1], a[0], y1, a[1], b[0], y1, b[1], 0, 0, 1, 0.1);
    else mb.quad(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1], 0, 0, 1, 0.1);
  };
  // track centres across the corridor
  const tracks = w.kind === 'yard' ? w.tracks : [];
  // the bed's two edges; the yard's ends where the line's own begins, and there is no kerb between
  const e0 = -hw - sw, e1 = w.inner ?? hw + sw;
  const yd = w.kind === 'rail' && city.geo.ways.find((q) => q.kind === 'yard' && q.line === w.line);
  const openEdge = (s, i) => (w.kind === 'yard' ? s > 0 : !!yd && s < 0 && yd.pts.includes(P[i]) && yd.pts.includes(P[i + 1]));
  if (w.kind === 'yard') { /* given */ }
  else if (w.w >= 9) tracks.push(-2.25, 2.25);
  else tracks.push(0);
  w.tracks = tracks;
  // where the line crosses a street or a curved road the ballast stops exactly at the road's
  // edge and the rails come down into the surface between rubber panels
  const roads = wayCrossings(city).filter((X) => X.rail === w).flatMap((X) => X.roadQ).map((q) => [q, boxOf(q)]);
  const onRoad = (p) => onGrid(city, p[0], p[1]) || (roads.length > 0 && crossRoadSD(city, p[0], p[1], 2, true) < 0);
  // four heights: at the start and the end of the piece, on its d0 and d1 side
  const slope = (i, d0, d1, a0, b0, b1, a1, tile) => {
    const a = pa(i, d0), b = pb(i, d0), c = pb(i, d1), d = pa(i, d1), u0 = ((i + T0) * 2) / tile, u1 = ((i + T1) * 2) / tile;
    if (up) mb.quad(a[0], a0, a[1], b[0], b0, b[1], c[0], b1, c[1], d[0], a1, d[1], u0, d0 / tile, u1, d1 / tile);
    else mb.quad(a[0], a0, a[1], d[0], a1, d[1], c[0], b1, c[1], b[0], b0, b[1], d0 / tile, u0, d1 / tile, u1);
  };
  const side = (i, d, ya, yb, h, facePos) => {
    const a = pa(i, d), b = pb(i, d);
    if (up ? facePos : !facePos) mb.quad(b[0], yb - h, b[1], a[0], ya - h, a[1], a[0], ya, a[1], b[0], yb, b[1], 0, 0, 1, 0.1);
    else mb.quad(a[0], ya - h, a[1], b[0], yb - h, b[1], b[0], yb, b[1], a[0], ya, a[1], 0, 0, 1, 0.1);
  };
  for (let i = 0; i < P.length - 1; i++) {
    const m = at(i, 0), m1 = at(i + 1, 0);
    const mx = (m[0] + m1[0]) / 2, mz = (m[1] + m1[1]) / 2;
    const wet = overWater(city, mx, mz);
    const tx = P[i + 1][0] - P[i][0], tz = P[i + 1][1] - P[i][1], tl = Math.hypot(tx, tz) || 1, ux = tx / tl, uz = tz / tl;
    const lift = (p) => railLift(city, p[0], p[1], ux, uz);
    const E = [at(i, e0), at(i + 1, e0), at(i + 1, e1), at(i, e1)], be = boxOf(E);
    const cross = !wet && streetsAt(city, be), rq = wet ? [] : roads.filter((q) => meets(q[1], be)).map((q) => q[0]);
    const near = (cross && cross.length) || rq.length || tracks.some((t) => lift(at(i, t)) < 0.369 || lift(at(i + 1, t)) < 0.369);
    const n = near ? Math.max(1, Math.ceil(tl * 4)) : 1;
    // ballast wherever the corridor is not on a street: the blocks either side are cut away
    // over the whole corridor, so it must be covered right up to the street
    mb.mat(L.GRAVEL, 0, F_GROUND).hex('#8c8a82');
    if ((cross && cross.length) || rq.length) { for (const p of cutPolys(cutAll(E, cross), rq)) polyUp(mb, p, 0.02, 3); }
    else strip(i, e0, e1, wet ? 0 : 0.02, wet ? 0 : 0.02, 3);
    for (let k = 0; k < n; k++) {
      T0 = k / n; T1 = (k + 1) / n;
      const mid = (d) => mix(at(i, d), at(i + 1, d), (T0 + T1) / 2);
      for (const t of tracks) {
        const ra = near ? lift(pa(i, t)) : 0.37, rb = near ? lift(pb(i, t)) : 0.37, ya = ra - 0.15, yb = rb - 0.15;
        if (near && !wet && onRoad(mid(t))) {
          // level crossing: rubber panels between the rails
          mb.mat(L.ASPHALT_LIGHT, 0, F_GROUND).hex('#5a5a5a');
          strip(i, t - 1.0, t + 1.0, 0.03, 0.03, 2);
        } else if (Math.max(ya, yb) > 0.02) {
          mb.mat(L.GRAVEL).hex('#7a7468');
          slope(i, t - 1.6, t - 1.3, Math.min(0.02, ya), Math.min(0.02, yb), yb, ya, 2);
          slope(i, t - 1.3, t + 1.3, ya, yb, yb, ya, 2);
          slope(i, t + 1.3, t + 1.6, ya, yb, Math.min(0.02, yb), Math.min(0.02, ya), 2);
          // sleepers (one per segment, at its start)
          if (k === 0 && ra > 0.2) {
            mb.mat(L.CONCRETE).hex('#9a968e');
            const a = at(i, t - 1.25), b = at(i, t + 1.25), ex = ux * 0.12, ez = uz * 0.12, y = ra - 0.1;
            mb.quad(a[0] - ex, y, a[1] - ez, b[0] - ex, y, b[1] - ez, b[0] + ex, y, b[1] + ez, a[0] + ex, y, a[1] + ez);
            mb.quad(a[0] - ex, y, a[1] - ez, a[0] + ex, y, a[1] + ez, b[0] + ex, y, b[1] + ez, b[0] - ex, y, b[1] - ez);
          }
        }
        // rails
        mb.mat(L.METAL, 0, F_GLASS).hex('#a8a8a4');
        for (const g of [-0.72, 0.72]) {
          slope(i, t + g - 0.035, t + g + 0.035, ra, rb, rb, ra, 1);
          side(i, t + g - 0.035, ra, rb, 0.12, false);
          side(i, t + g + 0.035, ra, rb, 0.12, true);
        }
      }
      // corridor edges (the blocks either side are kerb height)
      mb.mat(L.CONCRETE).hex('#a8a49c');
      for (const s of [-1, 1]) if (!openEdge(s, i) && (!near || !onRoad(mid(s * (hw + sw))))) vstrip(i, s * (hw + sw), 0.02, CURB, s < 0);
    }
    T0 = 0; T1 = 1;
    if (wet) {
      // girder bridge: deck, steel side girders, piers
      mb.mat(L.CONCRETE).hex('#a8a49c');
      const a = at(i, -hw - sw), b = at(i + 1, -hw - sw), c = at(i + 1, hw + sw), d = at(i, hw + sw);
      if (up) mb.quad(a[0], -1.2, a[1], d[0], -1.2, d[1], c[0], -1.2, c[1], b[0], -1.2, b[1]);
      else mb.quad(a[0], -1.2, a[1], b[0], -1.2, b[1], c[0], -1.2, c[1], d[0], -1.2, d[1]);
      mb.mat(L.METAL).hex('#5a6a7a');
      vstrip(i, -hw - sw, -1.2, 1.6, false); vstrip(i, -hw - sw + 0.25, -0.2, 1.6, true);
      vstrip(i, hw + sw, -1.2, 1.6, true); vstrip(i, hw + sw - 0.25, -0.2, 1.6, false);
      const e0 = at(i, -hw - sw + 0.12), e1 = at(i + 1, -hw - sw + 0.12), f0 = at(i, hw + sw - 0.12), f1 = at(i + 1, hw + sw - 0.12);
      ctx.seg(e0[0], e0[1], e1[0], e1[1], -8, 1.6, 0.15);
      ctx.seg(f0[0], f0[1], f1[0], f1[1], -8, 1.6, 0.15);
      if (i % 12 === 0) mb.mat(L.CONCRETE).hex('#a29e96').cyl(m[0], BED - 2, m[1], 1.6, 1.4, -1.2 - (BED - 2), 10, 0);
    }
  }
  wayAprons(city, mb, w, [[e0, e1, 0.03, () => mb.mat(L.GRAVEL, 0, F_GROUND).hex('#8c8a82')]]);
}

// ------------------------------------------------------------------ land base
// Ground under everything the street grid leaves open (strips left where streets were cut
// back from the coast, dropped coastal blocks, the land below the mountains). The shader
// opens it wherever a block or street covers the ground, and over water, shore and curved
// roads. Flat-ish ground is drawn as merged rectangles bent over the terrain; the mountains
// as a 4 m height field shaded by slope: grass, scrub and forest floor, bare rock on the
// steepest faces.
function buildLandBase(city, ctx) {
  const mb = ctx.mb, tex = city.geo.tex, F = FIELD, T = city.terrain;
  const C = 8, nx = Math.ceil(F.w / C), nz = Math.ceil(F.h / C);
  const covered = (x, z) => {
    const i = Math.floor((x - F.x0) / F.cs), j = Math.floor((z - F.z0) / F.cs);
    if (i < 0 || j < 0 || i >= F.nx || j >= F.nz) return true;
    return tex[(j * F.nx + i) * 4 + 3] === 0;
  };
  const need = (x0, z0) => {
    if (city.coastSD(x0 + C / 2, z0 + C / 2) < -6) return false;
    for (let a = 0; a <= C; a += C / 4) for (let b = 0; b <= C; b += C / 4) if (!covered(x0 + a, z0 + b)) return true;
    return false;
  };
  const kind = (x, z) => { const t = city.districtAt(x, z).type; return t === 'industrial' || t === 'port' ? 1 : t === 'park' ? 2 : 0; };
  const MATS = [
    { L: L.GRASS, c: '#a4ac8c' },
    { L: L.CONCRETE_DARK, c: '#8e8b84' },
    { L: L.GRASS, c: '#b8c8a0' },
  ];
  const wildish = T.wildish;   // (collision follows the same rule: T.meshY)
  const flags = F_GROUND | F_RIVERCUT | F_WALKCUT | F_BASECUT;
  for (let j = 0; j < nz; j++) {
    let run = -1, runK = 0;
    const z0 = F.z0 + j * C;
    const flush = (end) => {
      if (run < 0) return;
      const m = MATS[runK];
      mb.setLift(T.liftS, { tess: true });
      mb.reset().mat(m.L, 0, flags).hex(m.c).flat(F.x0 + run * C, z0, F.x0 + end * C, z0 + C, -0.05, 6);
      run = -1;
    };
    for (let i = 0; i < nx; i++) {
      const x0 = F.x0 + i * C;
      if (need(x0, z0)) {
        if (wildish(x0 + C / 2, z0 + C / 2)) { flush(i); heightCell(mb, T, x0, z0, C); continue; }
        const k = kind(x0 + C / 2, z0 + C / 2);
        if (run >= 0 && (k !== runK || i - run >= 16)) flush(i);
        if (run < 0) { run = i; runK = k; }
      } else flush(i);
    }
    flush(nx);
  }
  mb.setLift(null);
  COVER_MEMO.clear();
  summitDecks(city, ctx);
  buildWilds(city, ctx, covered);
}

// one 8 m cell of mountain ground: 2 x 2 quads on the terrain, coloured by what grows there.
// Most of a Japanese hillside is closed forest, so the ground under the woods is canopy
// shade, not soil; bare rock only shows on the steepest faces and in a few scree patches.
const MOUNT_MATS = {
  grass: { L: L.GRASS, c: ['#7e8a58', '#748251', '#86915e'] },
  scrub: { L: L.GRASS, c: ['#5d6a3e', '#55623a', '#63703f'] },
  wood: { L: L.GRASS, c: ['#3f5a2c', '#38522a', '#46612f'] },
  cedar: { L: L.GRASS, c: ['#2f4628', '#2b4125', '#334b2a'] },
  floor: { L: L.DIRT, c: ['#6d5e44', '#655842', '#74644a'] },
  rock: { L: L.GRAVEL, c: ['#85817a', '#7a766f', '#8e8a82'] },
};
// forest cover at a point of the mountains: 0 open ... 1 closed canopy, and whether it is
// a cedar plantation (dark, even stands in patches) rather than mixed broadleaf woods
function forestAt(T, x, z) {
  const d = valueNoise(x * 0.011, z * 0.011, 961) * 0.7 + valueNoise(x * 0.04, z * 0.04, 962) * 0.3;
  const alt = T.s(x, z);
  // the woods thin out on the highest, windiest ground and on the gentle foothills nearest
  // the town (fields, clearings), and are densest on the mid slopes
  const top = Math.max(0, (alt - 105) / 50), foot = Math.max(0, 1 - T.M(x, z) / 8);
  const cover = Math.min(1, Math.max(0, d * 1.5 - 0.05 - top * 0.6 - foot * 0.5));
  const cedar = valueNoise(x * 0.018 + 40, z * 0.018, 963) > 0.62 && alt > 20 && alt < 120;
  return { cover, cedar };
}
// what covers the mountain ground at a point (the colour blends between neighbouring
// vertices, so patches have soft edges; the texture layer is chosen per quad)
function mountCover(T, x, z) {
  const e = 2, gx = (T.s(x + e, z) - T.s(x - e, z)) / (2 * e), gz = (T.s(x, z + e) - T.s(x, z - e)) / (2 * e), sl = Math.hypot(gx, gz);
  const n = valueNoise(x * 0.03, z * 0.03, 951);
  const fo = forestAt(T, x, z);
  if (sl > 1.3 || (sl > 1.0 && n < 0.35)) return MOUNT_MATS.rock;
  if (T.M(x, z) < 0.4) return MOUNT_MATS.grass;
  if (fo.cover > 0.35) return fo.cedar ? MOUNT_MATS.cedar : MOUNT_MATS.wood;
  if (sl > 0.75 && n < 0.3) return MOUNT_MATS.floor;
  return fo.cover > 0.12 || sl > 0.35 ? MOUNT_MATS.scrub : MOUNT_MATS.grass;
}
const COVER_MEMO = new Map();
function heightCell(mb, T, x0, z0, C) {
  const S = C / 2, f = 0.05;
  mb.setLift(null).reset();
  const v = (x, z) => {
    const h = T.s(x, z) - f;
    const gx = (T.s(x + 2, z) - T.s(x - 2, z)) / 4, gz = (T.s(x, z + 2) - T.s(x, z - 2)) / 4;
    const l = Math.hypot(gx, 1, gz);
    // corners are shared by up to four quads: classify each once
    const key = Math.round(x * 4) * 131071 + Math.round(z * 4);
    let c = COVER_MEMO.get(key);
    if (c === undefined) { c = mountCover(T, x, z).c[Math.floor(hashF(Math.round(x), Math.round(z), 17) * 3)]; COVER_MEMO.set(key, c); }
    mb.hex(c);
    return mb.vert(x, h, z, -gx / l, 1 / l, -gz / l, x / 6, -z / 6);
  };
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
    const xa = x0 + a * S, za = z0 + b * S, xb = xa + S, zb = za + S;
    const m = mountCover(T, xa + S / 2, za + S / 2);
    mb.mat(m.L, 0, F_RIVERCUT | F_WALKCUT | F_BASECUT);
    mb.grow(4, 6);
    const i = v(xa, zb); v(xb, zb); v(xb, za); v(xa, za);
    mb.tri(i, i + 1, i + 2); mb.tri(i, i + 2, i + 3);
  }
}

// Forest and rock on the mountains. Closed woods are drawn as canopy clumps (one lumpy
// crown standing for a few trees, which reads as forest from the city at a fraction of the
// triangles), with single trees along the edges, cedar plantations as dark spires in even
// stands, bare crags on the steep faces, and the woods thinning toward the summits, the
// cliffs and the roads.
const HILL = [['oak', 'oak', 5.1], ['oak', 'oak', 5.1], ['camphor', 'camphor', 7.3], ['zelkova', 'zelkova2', 5.8], ['zelkova', 'zelkova', 5.8], ['maple', 'maple', 3.6], ['cherry', 'cherry', 5.1]];
function buildWilds(city, ctx, covered) {
  const mb = ctx.mb, T = city.terrain;
  // (the plants bring their own trunks to stop a walker: heights here are the terrain's own)
  const wild = { flora: ctx.flora, mb, liftFn: null, box: (x0, y0, z0, x1, y1, z1) => solid((x0 + x1) / 2, (z0 + z1) / 2, y0 - 0.4, y1, (x1 - x0) / 2) };
  mb.setLift(null);
  // what stops a walker: the trunk, or the heart of a boulder (nothing to stand on)
  const solid = (x, z, y0, y1, r) => { ctx.cols.push({ t: 2, ax: x, az: z, bx: x, bz: z, x0: x - r, x1: x + r, z0: z - r, z1: z + r, y0, y1, r, m: 0 }); };
  for (const M of MASSIFS) {
    const R = Math.max(M.rx, M.rz) + 40, G = 7;
    for (let gx = M.x - R; gx < M.x + R; gx += G) for (let gz = M.z - R; gz < M.z + R; gz += G) {
      const x = gx + (hashF(Math.round(gx * 3), Math.round(gz * 3), 3) - 0.5) * G * 0.9;
      const z = gz + (hashF(Math.round(gx * 3), Math.round(gz * 3), 5) - 0.5) * G * 0.9;
      // each point belongs to the massif it is closest to, so overlapping ones don't double up
      if (MASSIFS.some((o) => o !== M && Math.hypot((x - o.x) / o.rx, (z - o.z) / o.rz) < Math.hypot((x - M.x) / M.rx, (z - M.z) / M.rz))) continue;
      const mh = T.M(x, z);
      if (city.viewpoints.some((v) => Math.abs(v.x - x) < 13 && Math.abs(v.z - z) < 13)) continue;
      if (mh < 1.5 || covered(x, z) || city.coastSD(x, z) < 14 || city.waterSD(x, z) < 7 || city.waySD(x, z) < 8) continue;
      const h = T.s(x, z);
      // houses below the woods: what grows beside them stays out of their rooms
      const near = shellsIn(city, x - 13, z - 13, x + 13, z + 13).length > 0;
      const fit = (R, H) => (near ? squeeze(city, x, z, R, h - 1, h + H, 0.35) : [x, z, 1]);
      const [ex, ez] = T.grad(x, z, 1.5), sl = Math.hypot(ex, ez);
      const hs = hashF(Math.round(x * 7), Math.round(z * 7), 9);
      const h2 = hashF(Math.round(x * 5), Math.round(z * 5), 21);
      if (sl > 1.15) {
        // crags: big rough boulders half sunk into the slope, with a little scrub
        if (hs < 0.3) {
          const r = 1.4 + hs * 6;
          if (near && fit(r * 1.5, r)?.[2] !== 1) continue;
          mb.at(x, h - r * 0.35, z, hs * 20).mat(L.GRAVEL).hex(hs < 0.15 ? '#8a867e' : '#7b776f').blob(0, 0, 0, r * 1.2, r * 0.8, r, 6, 4, 0.35, Math.floor(hs * 1e4));
          solid(x, z, h - 1, h + r * 0.42, r * 0.8);
        } else if (hs > 0.8 && fit(2.0, 2)?.[2] === 1) {
          put(wild, 'holly', x, h - 0.2, z, 1.5, 1.1, 'laurel', new RNG((hs * 1e6 | 0) + 1));
        }
        continue;
      }
      const fo = forestAt(T, x, z);
      // fewer, smaller trees in the open; nothing on the bare tops
      if (fo.cover < 0.12) {
        if (near && fit(1.8, 1.5)?.[2] !== 1) continue;
        if (hs < 0.05) mb.at(x, h - 0.4, z, hs * 50).mat(L.GRAVEL).hex('#86827a').blob(0, 0, 0, 1.3, 0.9, 1.1, 6, 3, 0.35, Math.floor(hs * 1e5)), solid(x, z, h - 1, h + 0.42, 0.85);
        else if (hs > 0.9) put(wild, 'bush', x, h - 0.2, z, 1.35, 1.0, 'box', new RNG((hs * 1e6 | 0) + 1));
        continue;
      }
      if (fo.cover < 0.35 && hs > fo.cover * 2.2) continue;
      const alt = h / 120, s = (0.85 + hs * 0.8) * (1 - Math.min(0.4, alt * 0.35));
      if (fo.cedar) {
        // a plantation stand: two or three straight, dark spires close together
        const k = 2 + (h2 > 0.5 ? 1 : 0);
        for (let q = 0; q < k; q++) {
          const a = q * 2.1 + hs * 6, r = q ? 2.2 : 0;
          const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, ph = T.s(px, pz);
          const th = (9 + h2 * 4) * s;
          if (near && shellsIn(city, px - 1.8 * s, pz - 1.8 * s, px + 1.8 * s, pz + 1.8 * s, ph - 1, ph + th).length) continue;
          { const r2 = new RNG((Math.abs(px * 91 + pz * 57) | 0) + 1), g = growAt(wild, 'cedar', px, ph - 0.25, pz, th / 15, th / 14, 'cedar', r2); void g; }
        }
      } else if (fo.cover > 0.55 && sl < 0.95) {
        // closed broadleaf woods: one broad lumpy crown on a stub of trunk standing for a
        // clump of trees, a second smaller one beside it now and then
        let cr = (3.4 + h2 * 2.2) * s, ch = (3.6 + hs * 2.4) * s;
        const f = fit(cr * 1.45, ch + cr * 1.5);
        if (!f) continue;
        cr *= f[2]; ch *= 0.5 + 0.5 * f[2];
        const r2 = new RNG((hs * 1e6 | 0) + 1), [nm, pal, R0] = r2.pick(HILL), k = cr * 1.22 / R0;
        growAt(wild, nm, f[0], T.s(f[0], f[1]) - 0.2, f[1], k, k * r2.range(0.85, 1.05), pal, r2);
      } else if (hashF(Math.round(x), Math.round(z), 13) < 0.2 + alt * 0.8) {
        // a lone conifer
        const th = 6.5 * s;
        if (near && fit(2.1 * s, th)?.[2] !== 1) continue;
        growAt(wild, h2 < 0.5 ? 'cedar' : 'pine', x, h - 0.15, z, (h2 < 0.5 ? 0.55 : 0.72) * s, (h2 < 0.5 ? 0.5 : 0.74) * s, h2 < 0.5 ? 'cedar' : 'pine', new RNG((hs * 1e6 | 0) + 1));
      } else {
        // a single broadleaf tree
        const th = 3.2 * s;
        if (near && fit(3.1 * s, th * 2)?.[2] !== 1) continue;
        { const r2 = new RNG((hs * 1e6 | 0) + 1), [nm, pal, R0] = r2.pick(HILL), k = 3.0 * s / R0; growAt(wild, nm, x, h - 0.15, z, k, k * r2.range(0.9, 1.1), pal, r2); }
      }
    }
  }
  mb.reset();
}

// ------------------------------------------------------------------ summit lookouts
// Each sizeable mountain has a lookout deck on its top: a timber deck on posts over the
// rock, railings round it, an open pavilion, benches and coin binoculars facing the city.
// city.viewpoints keeps them so the woods leave a clearing round each.
function findSummits(city) {
  const T = city.terrain, out = [];
  for (const M of MASSIFS) {
    if (M.peak < 50) continue;
    let best = null;
    const R = Math.max(M.rx, M.rz);
    for (let x = M.x - R; x <= M.x + R; x += 6) for (let z = M.z - R; z <= M.z + R; z += 6) {
      if (Math.hypot((x - M.x) / M.rx, (z - M.z) / M.rz) > 1) continue;
      if (city.coastSD(x, z) < 20) continue;
      const h = T.s(x, z);
      if (!best || h > best.h) best = { x, z, h };
    }
    if (!best || best.h < 30) continue;
    // a real top (lower all round), and not the same peak another massif already has
    let top = true;
    for (let a = 0; a < 8 && top; a++) if (T.s(best.x + Math.cos(a * Math.PI / 4) * 30, best.z + Math.sin(a * Math.PI / 4) * 30) > best.h) top = false;
    if (top && !out.some((o) => Math.hypot(o.x - best.x, o.z - best.z) < 80)) out.push({ ...best, id: M.id });
  }
  return out;
}
function summitDecks(city, ctx) {
  const T = city.terrain, mb = ctx.mb;
  city.viewpoints = findSummits(city);
  for (const v of city.viewpoints) {
    // face the middle of the city (to the nearest quarter turn, so colliders stay boxes)
    const yaw = Math.round(Math.atan2(-v.x, -v.z) / (Math.PI / 2)) * (Math.PI / 2);
    const W = 10, D = 7;   // across x 10 m, deep 7 m (local z toward the city)
    const c = Math.round(Math.cos(yaw)), s = Math.round(Math.sin(yaw));
    const P = (lx, lz) => [v.x + lx * c + lz * s, v.z - lx * s + lz * c];
    let gmax = -1e9, gmin = 1e9;
    for (let lx = -W / 2; lx <= W / 2; lx += 1) for (let lz = -D / 2; lz <= D / 2; lz += 1) {
      const [x, z] = P(lx, lz), g = T.s(x, z);
      gmax = Math.max(gmax, g); gmin = Math.min(gmin, g);
    }
    const top = gmax + 0.35;
    v.y = top;
    mb.setLift(null);
    mb.at(v.x, 0, v.z, yaw);
    // deck and its posts down to the rock
    mb.mat(L.WOOD).hex('#8a6a4c').box(-W / 2, top - 0.2, -D / 2, W / 2, top, D / 2);
    mb.mat(L.WOOD).hex('#5e4632');
    for (let lx = -W / 2 + 0.3; lx <= W / 2; lx += (W - 0.6) / 3) for (const lz of [-D / 2 + 0.3, 0, D / 2 - 0.3]) {
      const [x, z] = P(lx, lz), g = T.s(x, z) - 0.3;
      if (top - 0.2 - g > 0.05) mb.box(lx - 0.12, g, lz - 0.12, lx + 0.12, top - 0.2, lz + 0.12);
    }
    // railings on three sides, a gap at the back where the path comes up
    mb.mat(L.WOOD).hex('#6e5238');
    const rail = (ax, az, bx, bz) => {
      const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 1.6));
      for (let i = 0; i <= n; i++) { const t = i / n; mb.cbox(ax + (bx - ax) * t, top, az + (bz - az) * t, 0.12, 1.05, 0.12); }
      for (const y of [0.5, 1.0]) mb.beam(ax, top + y, az, bx, top + y, bz, 0.08, 0.08);
    };
    rail(-W / 2, D / 2, W / 2, D / 2);
    rail(-W / 2, -D / 2, -W / 2, D / 2);
    rail(W / 2, -D / 2, W / 2, D / 2);
    rail(-W / 2, -D / 2, -1.2, -D / 2);
    rail(1.2, -D / 2, W / 2, -D / 2);
    // steps down at the back
    mb.mat(L.WOOD).hex('#7a5c40');
    const back = T.s(...P(0, -D / 2 - 1.5));
    const n = Math.max(1, Math.min(8, Math.round((top - back) / 0.2)));
    for (const x of [-1.14, 1.04]) mb.beam(x + 0.05, top - 0.16, -D / 2 + 0.05, x + 0.05, back - 0.1, -D / 2 - n * 0.3, 0.1, 0.24);
    for (let k = 1; k < n; k++) mb.box(-1.1, top - k * (top - back) / n - 0.15, -D / 2 - k * 0.3, 1.1, top - k * (top - back) / n, -D / 2 - (k - 1) * 0.3);
    // open pavilion: four posts and a hipped roof, at one end
    const px0 = -W / 2 + 0.6, px1 = -W / 2 + 4.0, pz0 = -D / 2 + 0.8, pz1 = D / 2 - 1.2;
    mb.mat(L.WOOD).hex('#5a3e2a');
    for (const [x, z] of [[px0, pz0], [px1, pz0], [px0, pz1], [px1, pz1]]) mb.cbox(x, top, z, 0.18, 2.5, 0.18);
    mb.mat(L.ROOF_TILE_GREY).hex('#ffffff').hipRoof(px0 - 0.6, pz0 - 0.6, px1 + 0.6, pz1 + 0.6, top + 2.5, 1.2, 0.2);
    // benches, a coin binocular on a post at the rail, a board naming the peak
    mb.mat(L.WOOD).hex('#8a6a4c').box(px0 + 0.3, top + 0.42, pz1 - 0.5, px1 - 0.3, top + 0.48, pz1 - 0.1);
    mb.box(1.5, top + 0.42, D / 2 - 1.1, 4.2, top + 0.48, D / 2 - 0.7, { bottom: true });
    for (const [a, b, z] of [[px0 + 0.3, px1 - 0.3, pz1 - 0.3], [1.5, 4.2, D / 2 - 0.9]]) for (const x of [a + 0.25, b - 0.33]) mb.box(x, top, z - 0.17, x + 0.08, top + 0.43, z + 0.17);
    mb.mat(L.PAINT).hex('#2f6e4a').cyl(0.2, top, D / 2 - 0.6, 0.06, 0.06, 1.1, 6, 1);
    mb.mat(L.PAINT).hex('#3a8a5a').box(-0.05, top + 1.1, D / 2 - 0.85, 0.45, top + 1.35, D / 2 - 0.35);
    mb.mat(L.METAL).hex('#202224').cyl(0.08, top + 1.2, D / 2 - 0.33, 0.05, 0.05, 0.1, 6, 1).cyl(0.32, top + 1.2, D / 2 - 0.33, 0.05, 0.05, 0.1, 6, 1);
    mb.mat(L.WOOD).hex('#6e5238').box(W / 2 - 2.2, top, -D / 2 + 0.3, W / 2 - 2.1, top + 1.6, -D / 2 + 0.4);
    mb.mat(L.WOOD).hex('#d8ccb4').box(W / 2 - 2.9, top + 1.0, -D / 2 + 0.28, W / 2 - 1.4, top + 1.55, -D / 2 + 0.32);
    mb.reset();
    // colliders: deck, railings, pavilion posts, benches, the back steps as a ramp
    const box = (lx0, y0, lz0, lx1, y1, lz1) => {
      const pts = [P(lx0, lz0), P(lx1, lz0), P(lx0, lz1), P(lx1, lz1)];
      const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
      ctx.cols.push({ t: 0, x0: Math.min(...xs), y0, z0: Math.min(...zs), x1: Math.max(...xs), y1, z1: Math.max(...zs), m: 0 });
    };
    box(-W / 2, gmin - 1, -D / 2, W / 2, top, D / 2);
    for (const [a, b] of [[[-W / 2, D / 2], [W / 2, D / 2]], [[-W / 2, -D / 2], [-W / 2, D / 2]], [[W / 2, -D / 2], [W / 2, D / 2]], [[-W / 2, -D / 2], [-1.2, -D / 2]], [[1.2, -D / 2], [W / 2, -D / 2]]]) box(Math.min(a[0], b[0]) - 0.08, top, Math.min(a[1], b[1]) - 0.08, Math.max(a[0], b[0]) + 0.08, top + 1.05, Math.max(a[1], b[1]) + 0.08);
    for (const [x, z] of [[px0, pz0], [px1, pz0], [px0, pz1], [px1, pz1]]) box(x - 0.1, top, z - 0.1, x + 0.1, top + 2.5, z + 0.1);
    for (let k = 1; k < n; k++) box(-1.1, gmin - 1, -D / 2 - k * 0.3, 1.1, top - k * (top - back) / n, -D / 2 - (k - 1) * 0.3);
    // a warm lamp under the pavilion roof at night
    ctx.light(P((px0 + px1) / 2, (pz0 + pz1) / 2)[0], top + 2.3, P((px0 + px1) / 2, (pz0 + pz1) / 2)[1], '#ffd9a0', 1.6, 9, 0.3, { pool: 3, groundY: top + 0.02, halo: 0.4 });
  }
}

// ------------------------------------------------------------------ waterfront structures
// point and inland normal of a coast at a fraction along one of its control segments
function coastAt(c, seg, f = 0.5) {
  const idx = [];
  c.pts.forEach((p, i) => { if (p.seg === seg) idx.push(i); });
  if (!idx.length) return null;
  const i = idx[Math.min(idx.length - 1, Math.floor(f * idx.length))];
  return { i, x: c.pts[i][0], z: c.pts[i][1], nx: c.nrm[i].nx, nz: c.nrm[i].nz, type: c.pts[i].type };
}

function pier(city, ctx, p, len, w = 4.5) {
  const mb = ctx.mb;
  const W = SHORE_BY_ID.find((q) => q && q.name === p.type).W;
  const ox = -p.nx, oz = -p.nz;            // seaward
  const tx = -p.nz, tz = p.nx;             // along the coast
  const sx = p.x + p.nx * (W - 3), sz = p.z + p.nz * (W - 3);
  const ex = p.x + ox * len, ez = p.z + oz * len;
  const y = CURB;
  const yaw = Math.atan2(ox, oz);
  const L0 = Math.hypot(ex - sx, ez - sz);
  mb.reset().at(sx, 0, sz, yaw);
  // deck (local: +z seaward, x across)
  mb.mat(L.WOOD, 0, F_GROUND).hex('#b89a74').box(-w / 2, y - 0.35, 0, w / 2, y, L0, { tile: 2, bottom: true });
  mb.mat(L.WOOD).hex('#8a6a4a');
  for (let z = 4; z < L0; z += 6) for (const x of [-w / 2 + 0.3, w / 2 - 0.3]) mb.cyl(x, BED - 3, z, 0.22, 0.22, y - 0.35 - (BED - 3), 6, 0);
  // railings
  mb.mat(L.METAL).hex('#d8d8d4');
  for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) {
    mb.box(x - 0.04, y + 0.95, 0, x + 0.04, y + 1.05, L0);
    for (let z = 1; z < L0; z += 3) mb.box(x - 0.03, y, z - 0.03, x + 0.03, y + 1.0, z + 0.03);
  }
  mb.reset();
  // colliders: deck and rails (in world space)
  const c0 = [sx, sz], c1 = [ex, ez];
  const pl = (d) => [tx * d, tz * d];
  const [lx, lz] = pl(w / 2 - 0.05);
  ctx.seg(c0[0] + lx, c0[1] + lz, c1[0] + lx, c1[1] + lz, y, y + 1.05, 0.06);
  ctx.seg(c0[0] - lx, c0[1] - lz, c1[0] - lx, c1[1] - lz, y, y + 1.05, 0.06);
  ctx.seg(ex - lx, ez - lz, ex + lx, ez + lz, y, y + 1.05, 0.06);
  // deck collider as a chain of boxes (axis aligned approximations along the pier)
  for (let d = 0; d < L0; d += 3) {
    const cx = sx + ox * (d + 1.5), cz = sz + oz * (d + 1.5);
    const hx = Math.abs(tx) * (w / 2) + Math.abs(ox) * 1.6, hz = Math.abs(tz) * (w / 2) + Math.abs(oz) * 1.6;
    ctx.box(cx - hx * 0.92, y - 0.35, cz - hz * 0.92, cx + hx * 0.92, y, cz + hz * 0.92);
  }
  return { sx, sz, ex, ez, ox, oz, tx, tz, w, L: L0, y };
}

function marina(city, ctx, c) {
  // pontoons with fingers in the south basin, moored boats
  const mb = ctx.mb, rng = new RNG(5151);
  const yP = SEA.water + 0.35;
  const segs = [33, 34];
  for (const seg of segs) {
    const idx = [];
    c.pts.forEach((p, i) => { if (p.seg === seg) idx.push(i); });
    for (let k = 0; k < idx.length - 3; k += 3) {
      const i = idx[k], j = idx[k + 3];
      const a = c.pts[i], b = c.pts[j], na = c.nrm[i], nb = c.nrm[j];
      // spine: 1..3.5 m seaward of the bottom step
      const A0 = [a[0] - na.nx * 0.2, a[1] - na.nz * 0.2], B0 = [b[0] - nb.nx * 0.2, b[1] - nb.nz * 0.2];
      const A1 = [a[0] - na.nx * 2.6, a[1] - na.nz * 2.6], B1 = [b[0] - nb.nx * 2.6, b[1] - nb.nz * 2.6];
      mb.reset().mat(L.WOOD, 0, F_GROUND).hex('#a89070');
      mb.quad(A0[0], yP, A0[1], A1[0], yP, A1[1], B1[0], yP, B1[1], B0[0], yP, B0[1]);
      mb.quad(A0[0], yP, A0[1], B0[0], yP, B0[1], B1[0], yP, B1[1], A1[0], yP, A1[1]);
      mb.mat(L.PAINT).hex('#e8e8e4');
      mb.quad(A1[0], yP - 0.4, A1[1], B1[0], yP - 0.4, B1[1], B1[0], yP, B1[1], A1[0], yP, A1[1]);
      mb.quad(B1[0], yP - 0.4, B1[1], A1[0], yP - 0.4, A1[1], A1[0], yP, A1[1], B1[0], yP, B1[1]);
      ctxBoxAlong(ctx, A0, B1, yP - 0.4, yP);
      // finger + boat
      if (k % 6 === 0) {
        const f0 = [(A1[0] + B1[0]) / 2, (A1[1] + B1[1]) / 2];
        const nx = -(na.nx + nb.nx) / 2, nz = -(na.nz + nb.nz) / 2;
        const f1 = [f0[0] + nx * 10, f0[1] + nz * 10];
        const tx = -nz, tz = nx;
        mb.mat(L.WOOD, 0, F_GROUND).hex('#a89070');
        mb.quad(f0[0] - tx * 0.7, yP, f0[1] - tz * 0.7, f0[0] + tx * 0.7, yP, f0[1] + tz * 0.7, f1[0] + tx * 0.7, yP, f1[1] + tz * 0.7, f1[0] - tx * 0.7, yP, f1[1] - tz * 0.7);
        mb.quad(f0[0] - tx * 0.7, yP, f0[1] - tz * 0.7, f1[0] - tx * 0.7, yP, f1[1] - tz * 0.7, f1[0] + tx * 0.7, yP, f1[1] + tz * 0.7, f0[0] + tx * 0.7, yP, f0[1] + tz * 0.7);
        ctxBoxAlong(ctx, [f0[0] - tx * 0.7, f0[1] - tz * 0.7], [f1[0] + tx * 0.7, f1[1] + tz * 0.7], yP - 0.4, yP);
        if (rng.chance(0.8)) boat(ctx, f0[0] + nx * 5 + tx * 3.2, f0[1] + nz * 5 + tz * 3.2, Math.atan2(nx, nz), rng);
        if (rng.chance(0.6)) boat(ctx, f0[0] + nx * 5 - tx * 3.2, f0[1] + nz * 5 - tz * 3.2, Math.atan2(nx, nz), rng);
      }
    }
  }
}
function ctxBoxAlong(ctx, a, b, y0, y1) {
  ctx.box(Math.min(a[0], b[0]), y0, Math.min(a[1], b[1]), Math.max(a[0], b[0]), y1, Math.max(a[1], b[1]));
}
function boat(ctx, x, z, yaw, rng) {
  const mb = ctx.mb;
  const len = rng.range(7, 11), bw = rng.range(2.4, 3.2), y = SEA.water;
  mb.reset().at(x, y, z, yaw);
  const hull = rng.pick(['#f4f4f0', '#e8e8e4', '#2a3a5a', '#f0ece0']);
  mb.mat(L.PAINT, 0, F_GLASS).hex(hull);
  // hull: box tapering into a bow
  mb.box(-bw / 2, -0.5, -len / 2, bw / 2, 0.8, len / 2 - 1.6);
  mb.quad(-bw / 2, 0.8, len / 2 - 1.6, 0, 0.8, len / 2 + 0.4, 0, -0.5, len / 2 - 0.4, -bw / 2, -0.5, len / 2 - 1.6);
  mb.quad(0, 0.8, len / 2 + 0.4, bw / 2, 0.8, len / 2 - 1.6, bw / 2, -0.5, len / 2 - 1.6, 0, -0.5, len / 2 - 0.4);
  mb.quad(-bw / 2, 0.8, len / 2 - 1.6, bw / 2, 0.8, len / 2 - 1.6, 0, 0.8, len / 2 + 0.4, 0, 0.8, len / 2 + 0.4);
  mb.mat(L.WOOD).hex('#c8a878').box(-bw / 2 + 0.15, 0.8, -len / 2 + 0.2, bw / 2 - 0.15, 0.82, len / 2 - 1.8);
  // cabin with windows, mast on sailing boats
  mb.mat(L.PAINT).hex('#f8f8f4').box(-bw / 2 + 0.4, 0.8, -len * 0.2, bw / 2 - 0.4, 1.9, len * 0.15);
  mb.mat(L.F_GLASS_DARK, 0, F_GLASS).hex('#8a9aa8').box(-bw / 2 + 0.38, 1.3, -len * 0.18, bw / 2 - 0.38, 1.7, len * 0.13, { top: false });
  if (rng.chance(0.5)) {
    mb.mat(L.METAL).hex('#d8d8d8').cyl(0, 0.8, len * 0.18, 0.07, 0.05, rng.range(9, 13), 5, 1);
  }
  mb.reset();
  const c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw));
  const hx = (bw / 2) * c + (len / 2) * s, hz = (bw / 2) * s + (len / 2) * c;
  ctx.box(x - hx * 0.85, y - 0.5, z - hz * 0.85, x + hx * 0.85, y + 1.9, z + hz * 0.85);
}

// ship-to-shore container cranes on the port quays, a moored container ship
function portCranes(city, ctx, c) {
  const mb = ctx.mb, rng = new RNG(7070);
  for (const seg of [24, 25, 26, 27]) {
    const idx = [];
    c.pts.forEach((p, i) => { if (p.seg === seg && p.type === 'quay') idx.push(i); });
    if (idx.length < 10) continue;
    const mid = (k) => ({ x: c.pts[idx[k]][0], z: c.pts[idx[k]][1], nx: c.nrm[idx[k]].nx, nz: c.nrm[idx[k]].nz });
    const pA = mid(2), pB = mid(idx.length - 3);
    const dx = pB.x - pA.x, dz = pB.z - pA.z, len = Math.hypot(dx, dz);
    const tx = dx / len, tz = dz / len;
    const nx = (pA.nx + pB.nx) / 2, nz = (pA.nz + pB.nz) / 2;
    // only where the district is the port (the apron is open there), away from bridges
    const isPort = (x, z) => city.districtAt(x + nx * 30, z + nz * 30).type === 'port' && !onStreetBridge(city, x, z, 40);
    // clear of a river mouth that opens on the quay, and of the paths along it
    const dry = (x, z, hl, hw, m) => [[0, 0], [hl, hw], [-hl, hw], [hl, -hw], [-hl, -hw], [0, hw], [0, -hw]].every(([a, b]) => { const px = x + tx * a + nx * b, pz = z + tz * a + nz * b, w = city.waterAt(px, pz); return city.waterSD(px, pz) > ((w && w.walk) || 0) + m; });
    // ... and of the streets that lead out onto the apron
    const open = (x, z, hl, hw, m) => [-1, -0.5, 0, 0.5, 1].every((a) => [-1, 0, 1].every((b) => {
      const px = x + tx * hl * a + nx * hw * b, pz = z + tz * hl * a + nz * hw * b;
      return !city.edges.some((e) => {
        if (!e.road) return false;
        const ex = e.b.x - e.a.x, ez = e.b.z - e.a.z, k = Math.max(0, Math.min(1, ((px - e.a.x) * ex + (pz - e.a.z) * ez) / (ex * ex + ez * ez || 1)));
        return Math.hypot(px - e.a.x - ex * k, pz - e.a.z - ez * k) < e.road.w / 2 + m;
      });
    }));
    const count = Math.max(1, Math.floor(len / 70));
    let placed = 0;
    for (let k = 0; k < count; k++) {
      const f = (k + 0.5) / count, by = [0, 12, -12, 24, -24].find((o) => dry(pA.x + dx * f + tx * o + nx * 13.5, pA.z + dz * f + tz * o + nz * 13.5, 9.5, 14.5, 1));
      if (by === undefined) continue;
      const x = pA.x + dx * f + tx * by, z = pA.z + dz * f + tz * by;
      if (!isPort(x, z) || [-8, 8].some((lx) => [1.5, 25.5].some((lz) => !open(x + tx * lx + nx * lz, z + tz * lx + nz * lz, 2.5, 1.2, 0.5)))) continue;
      crane(ctx, x, z, tx, tz, nx, nz, rng);
      placed++;
    }
    if (!placed) continue;
    // the ship alongside
    if (len > 160) containerShip(ctx, (pA.x + pB.x) / 2 - nx * 20, (pA.z + pB.z) / 2 - nz * 20, tx, tz, Math.min(220, len - 30), rng);
    // container stacks on the apron behind the crane legs
    const cols = ['#b83a2a', '#2a5a9a', '#3a8a4a', '#d8a020', '#7a3a7a', '#5a6a7a', '#c86a2a', '#e8e4dc'];
    mb.reset().mat(L.CORRUGATED);
    const yaw = Math.atan2(tx, tz);
    for (let s = 10; s < len - 14; s += 13.5) {
      for (let row = 0; row < 3; row++) {
        if (rng.chance(0.25)) continue;
        const d = 28 + row * 5.6;
        if (d > PORT_APRON - 4) continue;
        const x = pA.x + tx * s + nx * d, z = pA.z + tz * s + nz * d;
        if (!isPort(pA.x + tx * s, pA.z + tz * s) || !dry(x, z, 6.1, 1.3, 2) || !open(x, z, 6.1, 1.3, 1.5)) continue;
        const h = rng.int(1, 4);
        mb.at(x, 0, z, yaw);
        for (let q = 0; q < h; q++) mb.hex(rng.pick(cols)).box(-1.22, q ? CURB + q * 2.6 : -0.1, -6.1, 1.22, CURB + q * 2.6 + 2.58, 6.1, { tile: 2.6 });
        const hx = Math.abs(tz) * 1.22 + Math.abs(tx) * 6.1, hz = Math.abs(tx) * 1.22 + Math.abs(tz) * 6.1;
        ctx.box(x - hx, 0, z - hz, x + hx, CURB + h * 2.6, z + hz);
      }
    }
    mb.reset();
  }
}
function crane(ctx, x, z, tx, tz, nx, nz, rng) {
  const mb = ctx.mb;
  const col = rng.pick(['#d84a2a', '#2a6ab8', '#e8c020', '#e8e8e4']);
  // local frame: +x along the quay, +z seaward
  const yaw = Math.atan2(-nx, -nz);
  mb.reset().at(x + nx * 1.5, 0, z + nz * 1.5, yaw);
  const gauge = 24, span = 16, H = 38;
  mb.mat(L.PAINT).hex(col);
  for (const lx of [-span / 2, span / 2]) for (const lz of [0, -gauge]) {
    mb.box(lx - 0.8, CURB, lz - 0.8, lx + 0.8, H, lz + 0.8);
    mb.mat(L.METAL).hex('#3a3e42').box(lx - 1.2, CURB, lz - 2.5, lx + 1.2, CURB + 1.4, lz + 2.5);
    mb.mat(L.PAINT).hex(col);
  }
  // portal beams and diagonal bracing
  for (const lz of [0, -gauge]) mb.box(-span / 2 - 0.8, H - 2.2, lz - 0.8, span / 2 + 0.8, H, lz + 0.8);
  for (const lx of [-span / 2, span / 2]) {
    mb.box(lx - 0.7, H - 2.2, -gauge, lx + 0.7, H, 0);
    mb.beam(lx, CURB + 8, 0, lx, H - 2.2, -gauge, 0.5, 0.5);
  }
  // boom: out over the water and back over the apron
  mb.box(-2.2, H + 4, -gauge - 16, 2.2, H + 6.5, 50);
  mb.mat(L.METAL).hex('#4a4e52').box(-1.9, H + 1.5, -6, 1.9, H + 4, 6);
  // A-frame and stays
  mb.mat(L.PAINT).hex(col);
  mb.beam(-span / 2, H, -gauge * 0.5, -1.5, H + 22, -gauge * 0.3, 0.7, 0.7);
  mb.beam(span / 2, H, -gauge * 0.5, 1.5, H + 22, -gauge * 0.3, 0.7, 0.7);
  mb.mat(L.METAL).hex('#2a2e32');
  mb.beam(0, H + 22, -gauge * 0.3, 0, H + 6.5, 48, 0.18, 0.18);
  mb.beam(0, H + 22, -gauge * 0.3, 0, H + 6.5, -gauge - 14, 0.18, 0.18);
  // trolley and spreader over the ship
  mb.mat(L.PAINT).hex('#f0f0ec').box(-2.4, H + 2.4, 30, 2.4, H + 4, 34);
  mb.mat(L.METAL).hex('#2a2e32');
  for (const sx of [-1, 1]) mb.box(sx * 1.6 - 0.04, H - 14, 31.9, sx * 1.6 + 0.04, H + 2.4, 32.1);
  mb.mat(L.PAINT).hex('#e8c020').box(-1.4, H - 15, 26, 1.4, H - 14, 38);
  mb.reset();
  // aircraft warning light at the top of the A-frame + leg colliders
  const wx = (lx, lz) => [x + nx * 1.5 + Math.cos(yaw) * lx + Math.sin(yaw) * lz, z + nz * 1.5 - Math.sin(yaw) * lx + Math.cos(yaw) * lz];
  for (const lx of [-span / 2, span / 2]) for (const lz of [0, -gauge]) {
    const [cx, cz] = wx(lx, lz);
    ctx.box(cx - 1.1, 0, cz - 1.1, cx + 1.1, H, cz + 1.1);
  }
  const [ax, az] = wx(0, -gauge * 0.3);
  ctx.light(ax, H + 22.4, az, lin('#ff3020'), 0.6, 6, 0.2, { pool: 0, halo: 1.6, haloI: 1.2 });
}
function containerShip(ctx, x, z, tx, tz, len, rng) {
  const mb = ctx.mb;
  const yaw = Math.atan2(tx, tz);
  const B = 30, y0 = SEA.deep - 2, yd = SEA.water + 9;
  mb.reset().at(x, 0, z, yaw);
  // hull (local z along the ship)
  mb.mat(L.PAINT).hex('#2a3a4a').box(-B / 2, y0, -len / 2 + 10, B / 2, yd, len / 2 - 14);
  mb.hex('#9a2a2a').box(-B / 2 - 0.02, y0, -len / 2 + 10, B / 2 + 0.02, SEA.water + 1.2, len / 2 - 14, { top: false });
  // bow
  mb.hex('#2a3a4a');
  mb.quad(-B / 2, yd, len / 2 - 14, 0, yd, len / 2 + 4, 0, y0, len / 2 - 4, -B / 2, y0, len / 2 - 14);
  mb.quad(0, yd, len / 2 + 4, B / 2, yd, len / 2 - 14, B / 2, y0, len / 2 - 14, 0, y0, len / 2 - 4);
  mb.quad(-B / 2, yd, len / 2 - 14, B / 2, yd, len / 2 - 14, 0, yd, len / 2 + 4, 0, yd, len / 2 + 4);
  // stern + bridge house
  mb.box(-B / 2, y0, -len / 2, B / 2, yd, -len / 2 + 10);
  mb.mat(L.F_APT_PLAIN).hex('#f0f0ec').box(-B / 2 + 1, yd, -len / 2 + 2, B / 2 - 1, yd + 16, -len / 2 + 14, { tile: 3 });
  mb.mat(L.PAINT).hex('#2a2a2a').box(-2, yd + 16, -len / 2 + 5, 2, yd + 22, -len / 2 + 10);
  // container bays
  const cols = ['#b83a2a', '#2a5a9a', '#3a8a4a', '#d8a020', '#7a3a7a', '#5a6a7a', '#c86a2a', '#e8e4dc', '#4a6a3a'];
  mb.mat(L.CORRUGATED);
  for (let bz = -len / 2 + 16; bz < len / 2 - 22; bz += 13) {
    const tiers = rng.int(2, 6);
    for (let col = -5; col <= 5; col++) {
      const h = Math.max(1, tiers - (Math.abs(col) > 4 ? 1 : 0) - (rng.chance(0.2) ? 1 : 0));
      for (let t = 0; t < h; t++) mb.hex(rng.pick(cols)).box(col * 2.5 - 1.22, yd + t * 2.6, bz - 6.1, col * 2.5 + 1.22, yd + t * 2.6 + 2.58, bz + 6.1, { tile: 2.6 });
    }
  }
  mb.reset();
  const c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw));
  const hx = (B / 2) * c + (len / 2) * s, hz = (B / 2) * s + (len / 2) * c;
  void hx; void hz;
  // hull collider as boxes along its length (keeps swimmers out)
  for (let d = -len / 2; d < len / 2 - 8; d += 12) {
    const cx = x + tx * (d + 6), cz = z + tz * (d + 6);
    const ex = Math.abs(tz) * B / 2 + Math.abs(tx) * 6, ez = Math.abs(tx) * B / 2 + Math.abs(tz) * 6;
    ctx.box(cx - ex, y0, cz - ez, cx + ex, yd, cz + ez);
  }
}

// the bay bridge to the artificial island: two towers, cables and hangers over the deck
function bayBridge(city, ctx) {
  const r = city.roads.find((q) => q.seaBridge);
  if (!r) return;
  const br = city.bridges.filter((b) => b.road === r);
  if (!br.length) return;
  const a0 = Math.min(...br.map((b) => b.a0)), a1 = Math.max(...br.map((b) => b.a1));
  const mb = ctx.mb, zc = r.c, half = r.w / 2 + 0.6;
  const t0 = a0 + (a1 - a0) * 0.22, t1 = a0 + (a1 - a0) * 0.78, H = 62;
  mb.reset().mat(L.CONCRETE).hex('#d8d8d4');
  for (const tx of [t0, t1]) {
    for (const s of [-1, 1]) {
      const zl = zc + s * (half + 1.6);
      mb.box(tx - 1.4, SEA.deep, zl - 1.2, tx + 1.4, H, zl + 1.2);
      ctx.box(tx - 1.4, SEA.deep, zl - 1.2, tx + 1.4, H, zl + 1.2);
    }
    for (const y of [12, H - 8, H - 1]) mb.box(tx - 1.2, y, zc - half - 2.6, tx + 1.2, y + 2.2, zc + half + 2.6);
    mb.box(tx - 3.5, SEA.deep, zc - half - 4, tx + 3.5, SEA.water + 1.5, zc + half + 4);
    ctx.light(tx, H + 0.6, zc, lin('#ff3020'), 0.6, 6, 0.2, { pool: 0, halo: 2.4, haloI: 1.3 });
  }
  // deck piers between the towers and the shores
  for (let x = a0 + 18; x < a1 - 10; x += 36) {
    if (Math.abs(x - t0) < 20 || Math.abs(x - t1) < 20) continue;
    mb.mat(L.CONCRETE).hex('#b8b4ac').box(x - 1.5, SEA.deep, zc - 4, x + 1.5, -1.4, zc + 4);
  }
  // main cables (catenary between the towers, straight back-stays to the anchorages) and hangers
  mb.mat(L.METAL).hex('#e8e8e4');
  for (const s of [-1, 1]) {
    const zl = zc + s * (half + 1.6);
    const pts = [[a0 - 4, CURB + 1.5, zl]];
    const N = 24;
    for (let k = 0; k <= N; k++) {
      const x = t0 + ((t1 - t0) * k) / N, u = (k / N) * 2 - 1;
      pts.push([x, 8 + (H - 8) * u * u, zl]);
    }
    pts.push([a1 + 4, CURB + 1.5, zl]);
    mb.cable(pts, 0.32, 6);
    for (let k = 1; k < N; k++) {
      const x = t0 + ((t1 - t0) * k) / N, u = (k / N) * 2 - 1;
      mb.beam(x, CURB + 1, zl, x, 8 + (H - 8) * u * u, zl, 0.17, 0.17);
    }
  }
  mb.reset();
}

// the shrine islet: a footbridge from the main shore, a torii, a small hall and lanterns
function shrineIslet(city, ctx) {
  const geo = city.geo, mb = ctx.mb;
  const I = geo.islets.benten, main = geo.coasts[0], isl = geo.coasts[2];
  if (!isl) return;
  let bi = 0, bd = Infinity;
  main.pts.forEach((p, i) => { const d = (p[0] - I.x) ** 2 + (p[1] - I.z) ** 2; if (d < bd) { bd = d; bi = i; } });
  const p = main.pts[bi], n = main.nrm[bi];
  const W = SHORE_BY_ID.find((q) => q && q.name === p.type).W;
  const sx = p[0] + n.nx * (W - 2), sz = p[1] + n.nz * (W - 2);
  // islet landing: nearest islet coast point, a few metres inland
  let ii = 0, id = Infinity;
  isl.pts.forEach((q, i) => { const d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2; if (d < id) { id = d; ii = i; } });
  const q = isl.pts[ii], qn = isl.nrm[ii];
  const ex = q[0] + qn.nx * 12, ez = q[1] + qn.nz * 12;
  const len = Math.hypot(ex - sx, ez - sz), dx = (ex - sx) / len, dz = (ez - sz) / len;
  const yaw = Math.atan2(dx, dz);
  const y = CURB + 0.3, w = 3.2;
  mb.reset().at(sx, 0, sz, yaw);
  mb.mat(L.WOOD, 0, F_GROUND).hex('#9a7a5a').box(-w / 2, y - 0.4, -1, w / 2, y, len + 1, { tile: 2, bottom: true });
  mb.mat(L.PAINT).hex('#c8402a');
  for (const x of [-w / 2, w / 2]) {
    mb.box(x - 0.06, y + 0.85, -1, x + 0.06, y + 1.0, len + 1);
    for (let zz = 0; zz <= len; zz += 4) mb.box(x - 0.09, y, zz - 0.09, x + 0.09, y + 1.15, zz + 0.09);
  }
  mb.mat(L.WOOD).hex('#6a4a30');
  for (let zz = 6; zz < len - 4; zz += 9) for (const x of [-w / 2 + 0.3, w / 2 - 0.3]) mb.cyl(x, BED - 2, zz, 0.25, 0.25, y - 0.4 - (BED - 2), 6, 0);
  mb.reset();
  const tx = -dz, tz = dx;
  for (const s of [-1, 1]) ctx.seg(sx + tx * s * w / 2, sz + tz * s * w / 2, ex + tx * s * w / 2, ez + tz * s * w / 2, y, y + 1.0, 0.08);
  for (let d = -1; d < len + 1; d += 3) {
    const cx = sx + dx * (d + 1.5), cz = sz + dz * (d + 1.5);
    const hx = Math.abs(tx) * (w / 2) + Math.abs(dx) * 1.6, hz = Math.abs(tz) * (w / 2) + Math.abs(dz) * 1.6;
    ctx.box(cx - hx * 0.9, y - 0.4, cz - hz * 0.9, cx + hx * 0.9, y, cz + hz * 0.9);
  }
  // ramps up to the deck at both ends are folded into the low deck height (0.3 m above the paving)
  // shrine: torii at the landing, lanterns, a small hall at the top of the islet
  torii(ctx, ex + dx * 3, ez + dz * 3, yaw, 3.6, 4.2);
  mb.reset();
  const hx = I.x + (I.x - ex) * 0.15, hz = I.z + (I.z - ez) * 0.15;
  mb.at(hx, CURB, hz, yaw).mat(L.WOOD).hex('#8a5a3a').box(-3, -0.5, -2.5, 3, 0.6, 2.5);
  mb.mat(L.WOOD).hex('#c8402a').box(-2.6, 0.6, -2.1, 2.6, 3.0, 2.1, { top: false });
  mb.mat(L.SHOJI).hex('#ffffff').box(-1.6, 0.8, 2.08, 1.6, 2.6, 2.12, { top: false });
  mb.mat(L.ROOF_TILE_GREEN).hex('#ffffff').hipRoof(-3.4, -3.0, 3.4, 3.0, 3.0, 1.8, 0.4, 2);
  mb.reset();
  ctx.box(hx - 3.2, 0, hz - 3.2, hx + 3.2, 3.2, hz + 3.2);
  stoneLantern(ctx, ex + dx * 6 + tx * 2.2, ez + dz * 6 + tz * 2.2, 0.9);
  stoneLantern(ctx, ex + dx * 6 - tx * 2.2, ez + dz * 6 - tz * 2.2, 0.9);
  mb.reset();
}

function lighthouse(city, ctx) {
  const I = city.geo.islets.lighthouse, mb = ctx.mb;
  const x = I.x, z = I.z, H = 24;
  mb.reset().mat(L.CONCRETE).hex('#b8b4ac').cyl(x, 0, z, 4.2, 4.2, CURB + 0.6, 12, 1);
  mb.mat(L.PAINT).hex('#f4f4f0').cyl(x, CURB, z, 2.6, 1.9, H * 0.45, 12, 0);
  mb.hex('#c8302a').cyl(x, CURB + H * 0.45, z, 1.9, 1.75, H * 0.12, 12, 0);
  mb.hex('#f4f4f0').cyl(x, CURB + H * 0.57, z, 1.75, 1.5, H * 0.43, 12, 0);
  // gallery, lantern room, cap
  mb.mat(L.METAL).hex('#3a3e42').cyl(x, CURB + H, z, 2.3, 2.3, 0.25, 12, 3);
  mb.mat(L.F_GLASS_SILVER, 1.2, F_GLASS | F_ALWAYS).hex('#fff4d8').cyl(x, CURB + H + 0.25, z, 1.2, 1.2, 1.8, 10, 0);
  mb.mat(L.PAINT).hex('#c8302a').cyl(x, CURB + H + 2.05, z, 1.4, 0.2, 1.2, 10, 1);
  mb.reset();
  ctx.box(x - 2.4, 0, z - 2.4, x + 2.4, CURB + H + 3, z + 2.4);
  ctx.light(x, CURB + H + 1.2, z, lin('#fff0c8'), 2.6, 30, 0.15, { pool: 0, halo: 4.5, haloI: 1.4 });
}

// ------------------------------------------------------------------ public: static
export function buildGeoStatic(city, ctx) {
  buildLandBase(city, ctx);
  ctx.setLift(city.terrain.liftS, { tess: true });
  buildShores(city, ctx);
  buildBanks(city, ctx);
  buildPonds(city, ctx);
  buildWays(city, ctx);
  const main = city.geo.coasts[0], odaiba = city.geo.coasts[1];
  // piers off the beaches and promenades
  city.piers = [];
  const pierAt = (c, seg, f, len) => { const p = c && coastAt(c, seg, f); if (p) city.piers.push(pier(city, ctx, p, len)); };
  pierAt(main, 40, 0.5, 70);       // south beach cove
  pierAt(main, 47, 0.4, 85);       // west beach
  pierAt(main, 30, 0.5, 55);       // south promenade
  pierAt(main, 17, 0.5, 40);       // east promenade north of the estuary
  pierAt(odaiba, 5, 0.5, 50);      // seaside park beach on the artificial island
  marina(city, ctx, main);
  portCranes(city, ctx, main);
  bayBridge(city, ctx);
  shrineIslet(city, ctx);
  lighthouse(city, ctx);
  ctx.mb.reset().white();
}

// ------------------------------------------------------------------ public: near detail
// railings along the walls, bollards on the quays, lamps and trees on the promenades and
// along the curved roads, lamps on the piers
export function buildGeoDetail(city, ctx, ch) {
  const rng = new RNG(ch.id * 131 + 17);
  ctx.rng = rng;
  const inCh = (x, z) => x >= ch.x0 && x < ch.x1 && z >= ch.z0 && z < ch.z1;
  const mb = ctx.mb;
  // --- coast
  for (const c of city.geo.coasts) {
    if (c.bx0 === undefined) {
      c.bx0 = Math.min(...c.pts.map((p) => p[0])) - 60; c.bx1 = Math.max(...c.pts.map((p) => p[0])) + 60;
      c.bz0 = Math.min(...c.pts.map((p) => p[1])) - 60; c.bz1 = Math.max(...c.pts.map((p) => p[1])) + 60;
    }
    if (ch.x1 < c.bx0 || ch.x0 > c.bx1 || ch.z1 < c.bz0 || ch.z0 > c.bz1) continue;
    const P = c.pts, N = c.nrm, n = P.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      if (!inCh(P[i][0], P[i][1])) continue;
      const type = P[i].type, W = SHORE_BY_ID.find((q) => q && q.name === type).W;
      if (city.waterSD(P[i][0], P[i][1]) < 2 || onStreetBridge(city, P[i][0], P[i][1], 3) || onGrid(city, P[i][0] + N[i].nx * W * 0.5, P[i][1] + N[i].nz * W * 0.5)) continue;
      const rail = (d, h, col, ends) => {
        const a = [P[i][0] + N[i].nx * d, P[i][1] + N[i].nz * d], b = [P[j][0] + N[j].nx * d, P[j][1] + N[j].nz * d];
        // (open where a curved road runs through)
        if (city.waySD(a[0], a[1]) < 0.3 || city.waySD(b[0], b[1]) < 0.3 || city.waySD((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) < 0.3) return;
        mb.reset().mat(L.METAL).hex(col);
        mb.beam(a[0], h + 1.05, a[1], b[0], h + 1.05, b[1], 0.06, 0.06);
        mb.beam(a[0], h + 0.55, a[1], b[0], h + 0.55, b[1], 0.04, 0.04);
        if (i % 2 === 0 || ends) mb.at(a[0], h, a[1], 0).cyl(0, 0, 0, 0.045, 0.045, 1.1, 4, 1);
        if (ends) mb.at(b[0], h, b[1], 0).cyl(0, 0, 0, 0.045, 0.045, 1.1, 4, 1);
        mb.reset();
        ctx.seg(a[0], a[1], b[0], b[1], -8, h + 1.1, 0.08);
      };
      const lamp = (d, every) => {
        if (i % every !== 0) return;
        const x = P[i][0] + N[i].nx * d, z = P[i][1] + N[i].nz * d;
        if (city.waySD(x, z) < 0.4 || (ctx.walkY && ctx.liftFn && ctx.walkY(x, z) < ctx.liftFn(x, 0, z) - 0.3)) return;
        if (city.piers && city.piers.some((p) => Math.hypot(p.sx - x, p.sz - z) < 5)) return;
        streetLamp(ctx, x, z, Math.atan2(-N[i].nx, -N[i].nz), 'classic', 0.12 + rng.next() * 0.1);
      };
      if (type === 'seawall') { rail(0.35, CURB + 0.06, '#5a6a6a'); lamp(W - 2, 7); }
      else if (type === 'promenade') {
        lamp(PROM_STEPS.d0 + 1.2, 6);
        if (i % 4 === 2) {
          const x = P[i][0] + N[i].nx * (W - 3.5), z = P[i][1] + N[i].nz * (W - 3.5);
          tree(ctx, x, z, rng.chance(0.3) ? 'cherry' : 'zelkova', rng.range(0.9, 1.15), CURB);
          ctx.box(x - 0.25, 0, z - 0.25, x + 0.25, 3, z + 0.25);
        } else if (i % 4 === 0 && rng.chance(0.5)) {
          bench(mb, P[i][0] + N[i].nx * (W - 6), P[i][1] + N[i].nz * (W - 6), Math.atan2(-N[i].nx, -N[i].nz));
          mb.reset();
        }
      } else if (type === 'beach') {
        rail(W - 4.9, CURB, '#d8d8d0');
        lamp(W - 2, 8);
        if (i % 9 === 4) {
          // beach hut / lifeguard tower
          const x = P[i][0] + N[i].nx * (W * 0.4), z = P[i][1] + N[i].nz * (W * 0.4);
          const y = SEA.water + 0.05 + 0.4 * (-0.3 - SEA.water - 0.05);
          mb.reset().at(x, y, z, Math.atan2(-N[i].nx, -N[i].nz)).mat(L.WOOD).hex('#e8e0d0');
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) mb.box(sx * 0.9 - 0.08, 0, sz * 0.9 - 0.08, sx * 0.9 + 0.08, 2.2, sz * 0.9 + 0.08);
          mb.hex('#d84a2a').box(-1.1, 2.2, -1.1, 1.1, 3.6, 1.1);
          mb.hex('#f4f0e8').box(-1.3, 3.6, -1.3, 1.3, 3.75, 1.3);
          mb.reset();
          ctx.box(x - 1.1, y, z - 1.1, x + 1.1, y + 3.75, z + 1.1);
        } else if (i % 5 === 2 && rng.chance(0.6)) {
          // parasol
          const x = P[i][0] + N[i].nx * rng.range(8, W - 12), z = P[i][1] + N[i].nz * rng.range(8, W - 12);
          const cs = Math.hypot(x - P[i][0], z - P[i][1]);
          const y = SEA.water + 0.05 + (cs / (W - 5)) * (-0.3 - SEA.water - 0.05);
          mb.reset().at(x, y, z, rng.next() * 6).mat(L.METAL).hex('#d8d8d8').cyl(0, 0, 0, 0.03, 0.03, 2.2, 4, 0);
          mb.mat(L.PAINT).hex(rng.pick(['#d84a2a', '#2a6ab8', '#e8c020', '#f4f0e8', '#3a9a5a'])).cyl(0, 1.9, 0, 1.4, 0.05, 0.5, 8, 0);
          mb.reset();
        }
      } else if (type === 'quay') {
        if (i % 4 === 0) { const x = P[i][0] + N[i].nx * 0.45, z = P[i][1] + N[i].nz * 0.45; mb.reset().at(x, CURB + 0.06, z, 0).mat(L.METAL).hex('#3a3e42').cyl(0, 0, 0, 0.22, 0.28, 0.55, 8, 1).reset(); ctx.box(x - 0.25, 0, z - 0.25, x + 0.25, CURB + 0.6, z + 0.25); }
        lamp(W - 1.5, 10);
      } else if (type === 'rocks') {
        if (i % 3 === 0) rail(W - 1.6, CURB, '#6a6e72', true);
      }
    }
  }
  // --- piers: lamps
  for (const p of city.piers || []) {
    for (let d = 8; d < p.L; d += 16) {
      const x = p.sx + p.ox * d + p.tx * (p.w / 2 - 0.3), z = p.sz + p.oz * d + p.tz * (p.w / 2 - 0.3);
      if (!inCh(x, z)) continue;
      mb.reset().at(x, p.y, z, 0).mat(L.METAL).hex('#3a3e42').cyl(0, 0, 0, 0.06, 0.05, 3.2, 5, 1);
      mb.mat(L.WHITE, 3, 0, 0.1).hex('#fff0d0').cyl(0, 3.2, 0, 0.18, 0.18, 0.35, 6, 1);
      mb.reset();
      ctx.light(x, p.y + 3.4, z, lin('#ffe2b0'), 1.2, 10, 0.12, { pool: 3.2, halo: 0.6, groundY: p.y });
    }
  }
  // --- river and canal banks, verges
  bankDetail(city, ctx, ch, rng);
  // --- curved roads: street lamps and roadside trees on the pavements
  for (const w of city.geo.ways) {
    if (w.kind !== 'road') continue;
    const at = wayFrame(w), hw = w.w / 2;
    for (let i = 0; i < w.pts.length - 1; i += 1) {
      const c = at(i, 0);
      if (!inCh(c[0], c[1])) continue;
      if (i % 5 !== 0) continue;
      for (const side of [1, -1]) {
        const p = at(i, side * (hw + 0.7));
        if (onGrid(city, p[0], p[1], 1.5) || overWater(city, p[0], p[1]) || onCrossing(city, p[0], p[1], 1.5)) continue;
        const nx = w.nrm[i].nx * side, nz = w.nrm[i].nz * side;
        if (ctx.walkY && ctx.liftFn && ctx.walkY(p[0], p[1]) < ctx.liftFn(p[0], 0, p[1]) - 0.3) continue;
        if ((i / 5 + (side > 0 ? 0 : 1)) % 2 === 0) streetLamp(ctx, p[0], p[1], Math.atan2(-nx, -nz), 'modern', 0.1 + rng.next() * 0.1);
        else if (w.sw >= 3.5) {
          const q = at(i, side * (hw + w.sw * 0.55));
          tree(ctx, q[0], q[1], rng.chance(0.3) ? 'ginkgo' : 'zelkova', rng.range(0.8, 1.0), CURB);
          ctx.box(q[0] - 0.25, 0, q[1] - 0.25, q[0] + 0.25, 3, q[1] + 0.25);
        }
      }
    }
  }
  mb.reset();
}

// ------------------------------------------------------------------ the mainland
// Non-collidable city across the water to the north, west and east, fading into the fog.
export function buildMainland(mb, onAviation) {
  const rng = new RNG(31337);
  mb.reset();
  const facs = [L.F_TILE_WHITE, L.F_TILE_BEIGE, L.F_TILE_GREY, L.F_OFFICE_PUNCH, L.F_APT_BALCONY, L.F_GLASS_BLUE, L.F_TILE_BROWN, L.F_OFFICE_RIBBON, L.F_APT_PLAIN, L.F_MORTAR_OLD, L.F_MOSAIC];
  // (far: how much further the ground goes on, left, right and back, under the foot of the hills)
  const zone = (x0, z0, x1, z1, step, tallK, far) => {
    mb.white().mat(L.ASPHALT, 0, F_GROUND).flat(x0 - far[0], z0 - far[2], x1 + far[1], z1, 0.2, 8);
    // sea wall facing the island
    for (let x = x0; x < x1 - step / 2; x += step) {
      for (let z = z0; z < z1 - step / 2; z += step) {
        const nb = rng.int(2, 4);
        for (let k = 0; k < nb; k++) {
          const w = rng.range(12, 24), d = rng.range(12, 24);
          const bx = x + 4 + rng.range(0, step - w - 8), bz = z + 4 + rng.range(0, step - d - 8);
          const tall = rng.chance(0.07 * tallK) ? rng.range(60, 170) : rng.range(8, 40);
          const fac = rng.pick(facs);
          mb.hex(rng.pick(['#ffffff', '#f0ece4', '#e4e8ec', '#f4ece0']));
          mb.mat(fac, 0, 0, rng.range(0.3, 1));
          const bays = Math.max(1, Math.round(w / 3.4)), fl = tall / 3.4;
          mb.wall(bx + w, bz, bx, bz, 0, tall, 0, 0, bays / 4, fl / 4);
          mb.wall(bx + w, bz + d, bx + w, bz, 0, tall, 0, 0, bays / 4, fl / 4);
          mb.wall(bx, bz + d, bx + w, bz + d, 0, tall, 0, 0, bays / 4, fl / 4);
          mb.wall(bx, bz, bx, bz + d, 0, tall, 0, 0, bays / 4, fl / 4);
          mb.mat(L.ROOF_CONCRETE).white().flat(bx, bz, bx + w, bz + d, tall, 6);
          if (tall > 70 && onAviation) onAviation([bx + w / 2, tall + 2, bz + d / 2]);
        }
      }
    }
    // the shore line of the mainland: a concrete wall down into the sea
    mb.mat(L.CONCRETE_DARK).hex('#8a8680');
    mb.wall(x1, z1, x0, z1, SEA.water - 1, 0.2, 0, 0, (x1 - x0) / 8, 1);
    mb.wall(x0, z0, x1, z0, SEA.water - 1, 0.2, 0, 0, (x1 - x0) / 8, 1);
    mb.wall(x0, z1, x0, z0, SEA.water - 1, 0.2, 0, 0, (z1 - z0) / 8, 1);
    mb.wall(x1, z0, x1, z1, SEA.water - 1, 0.2, 0, 0, (z1 - z0) / 8, 1);
  };
  zone(-5200, -4600, 3000, -2900, 58, 1.2, [0, 0, 160]);   // north shore
  zone(-4700, -2900, -3000, 3200, 62, 0.8, [160, 0, 0]);   // west shore (hills behind it)
  zone(3400, -2600, 4600, 1800, 64, 1.0, [0, 160, 0]);     // east shore across the bay
  // hazy mountain ranges behind the mainland towns, so the horizon isn't flat
  range(mb, -5600, -5450, 3400, -4620, 'x', 520, 11);
  range(mb, 4620, -3000, 5450, 2300, 'z', 380, 23);
  range(mb, -5480, -2600, -4700, 2600, 'z', 300, 37, true);
}
// a ridge of mountains over a rectangle: the long axis along 'x' or 'z', rising from the
// edge facing the island (the high-z / low-x / high-x side) to a ragged crest
function range(mb, x0, z0, x1, z1, along, peak, seed, westward = false) {
  const nu = 64, nv = 10;
  const H = (u, v) => {
    // u along the range 0..1, v from the front (0) to the back (1)
    const ridge = 1 - Math.abs(valueNoise(u * 9 + seed, 0.5, seed) * 2 - 1);
    const crest = 0.45 + 0.55 * ridge * (0.6 + 0.4 * valueNoise(u * 23, seed, seed + 1));
    const prof = Math.sin(Math.min(1, v / 0.75) * Math.PI / 2) ** 1.6 * (v > 0.75 ? 1 - (v - 0.75) * 0.6 : 1);
    const ends = Math.min(1, u * 6, (1 - u) * 6);
    return peak * crest * prof * (0.35 + 0.65 * ends) + valueNoise(u * 60, v * 8, seed + 2) * 18 * v;
  };
  const pt = (u, v) => {
    if (along === 'x') return [x0 + (x1 - x0) * u, z1 - (z1 - z0) * v];
    return westward ? [x1 - (x1 - x0) * v, z0 + (z1 - z0) * u] : [x0 + (x1 - x0) * v, z0 + (z1 - z0) * u];
  };
  const col = (h) => (h < peak * 0.35 ? '#4e6247' : h < peak * 0.7 ? '#55645a' : '#68706f');
  mb.reset().mat(L.GRASS, 0, 0);
  const base = mb.n;
  mb.grow((nu + 1) * (nv + 1), nu * nv * 6);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, h = H(u, v), [x, z] = pt(u, v);
    const e = 0.004, hu = (H(Math.min(1, u + e), v) - H(Math.max(0, u - e), v)), hv = (H(u, Math.min(1, v + e)) - H(u, Math.max(0, v - e)));
    const [xu, zu] = pt(Math.min(1, u + e), v), [xa, za] = pt(Math.max(0, u - e), v), [xv, zv] = pt(u, Math.min(1, v + e)), [xb, zb] = pt(u, Math.max(0, v - e));
    // normal = cross of the two surface tangents
    const tu = [xu - xa, hu, zu - za], tv = [xv - xb, hv, zv - zb];
    let nx = tu[1] * tv[2] - tu[2] * tv[1], ny = tu[2] * tv[0] - tu[0] * tv[2], nz = tu[0] * tv[1] - tu[1] * tv[0];
    if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const l = Math.hypot(nx, ny, nz) || 1;
    mb.hex(col(h));
    mb.vert(x, h - 6, z, nx / l, ny / l, nz / l, x / 40, z / 40);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = base + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    // wind each triangle upward
    const up = (p, q, r) => {
      const P = mb.pos, ax = P[q * 3] - P[p * 3], az = P[q * 3 + 2] - P[p * 3 + 2], bx = P[r * 3] - P[p * 3], bz = P[r * 3 + 2] - P[p * 3 + 2];
      if (az * bx - ax * bz > 0) mb.tri(p, q, r); else mb.tri(p, r, q);
    };
    up(a, b, d); up(a, d, c);
  }
}
