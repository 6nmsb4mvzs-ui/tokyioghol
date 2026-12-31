// Elevated loop railway: viaduct, tracks, catenary, piers and walkable stations.
import { L } from '../gfx/textures.js';
import { F_ALWAYS } from '../gfx/builder.js';
import { SIGN_BY_KEY } from '../gfx/signs.js';
import { adFor } from './adplaces.js';
import { PRINT } from '../gfx/prints.js';
import { RAIL } from './layout.js';
import { SEA } from './geo.js';
import { Frame, lin } from './kit.js';
import { tree, bench, streetLamp, bollard } from './props.js';
import { boardKey } from './transit/boards.js';
import { shellsIn } from './near.js';

export const TRACK_OFF = 2.4;   // track centre offset from the viaduct axis
export const DECK_Y = RAIL.y;    // top of deck (sleepers)
const UNDER = RAIL.y - 1.2;      // underside of deck
const PLAT_Y = RAIL.y + 1.1;
const ST_HALF = 76;              // half length of the station section
const STAIR = { x0: -9, x1: 8, o0: 7.6, o1: 10.4 };

function stationNear(city, s) {
  const T = city.rail.total;
  for (const st of city.stations) {
    let d = Math.abs(s - st.s); d = Math.min(d, T - d);
    if (d < ST_HALF + 2) return st;
  }
  return null;
}

function inRoad(city, x, z, m = 1) {
  const ch = city.chunkAt(x, z);
  for (const r of ch.roads) if (x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m) return true;
  return false;
}

// Build "runs" of collinear samples so straight sections become single quads.
function runs(city) {
  const R = city.rail, P = R.pts, n = P.length;
  const out = [];
  let i = 0;
  const dir = (k) => { const a = P[k % n], b = P[(k + 1) % n]; const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return [dx / l, dz / l]; };
  while (i < n) {
    const d0 = dir(i);
    let j = i + 1;
    const st0 = !!stationNear(city, i * R.step);
    while (j < n) {
      const d1 = dir(j);
      if (Math.abs(d1[0] - d0[0]) + Math.abs(d1[1] - d0[1]) > 1e-4) break;
      if (!!stationNear(city, j * R.step) !== st0) break;
      if (j - i > 40) break;
      j++;
    }
    const a = P[i], b = P[j % n];
    out.push({ ax: a[0], az: a[1], bx: b[0], bz: b[1], dx: d0[0], dz: d0[1], s0: i * R.step, s1: j * R.step, station: st0, straight: j - i > 1 || Math.abs(d0[0]) > 0.9999 || Math.abs(d0[1]) > 0.9999 });
    i = j;
  }
  return out;
}

export function buildRailStatic(city, ctx) {
  const mb = ctx.mb;
  const H = RAIL.half;
  const list = runs(city);
  city.railRuns = list;
  for (const r of list) {
    const nx = -r.dz, nz = r.dx; // +o (inside of the loop)
    const len = Math.hypot(r.bx - r.ax, r.bz - r.az);
    // mitred joints: neighbouring pieces of a curve share the cut between them, so the deck has
    // neither a gap on the outside of the bend nor a double surface on the inside
    const k = list.indexOf(r), prev = list[(k + list.length - 1) % list.length], next = list[(k + 1) % list.length];
    const miter = (q, joined) => {
      if (!joined) return [nx, nz];
      const mx = nx - q.dz, mz = nz + q.dx, l = 2 / (mx * mx + mz * mz);
      return [mx * l, mz * l];
    };
    const m0 = miter(prev, Math.hypot(prev.bx - r.ax, prev.bz - r.az) < 0.05), m1 = miter(next, Math.hypot(next.ax - r.bx, next.az - r.bz) < 0.05);
    const Q = (s, o) => (s === 0 ? [r.ax + m0[0] * o, r.az + m0[1] * o] : [r.bx + m1[0] * o, r.bz + m1[1] * o]);
    mb.reset().white();
    // deck top: concrete side strips + two ballast track beds
    mb.mat(L.CONCRETE).hex('#b4b0a8');
    for (const [o0, o1] of [[-H, -4.4], [4.4, H]]) {
      const a = Q(0, o0), b = Q(1, o0), c = Q(1, o1), d = Q(0, o1);
      mb.quad(a[0], DECK_Y, a[1], d[0], DECK_Y, d[1], c[0], DECK_Y, c[1], b[0], DECK_Y, b[1], 0, 0, 1, len / 4);
    }
    // between the beds: the covered channel of the cables (else one looks through the deck into the shops below)
    {
      const y = DECK_Y + 0.1, a = Q(0, -0.41), b = Q(1, -0.41), c = Q(1, 0.41), d = Q(0, 0.41);
      mb.hex('#a8a49a').quad(a[0], y, a[1], d[0], y, d[1], c[0], y, c[1], b[0], y, b[1], 0, r.s0 / 1.2, 0.7, r.s0 / 1.2 + len / 1.2);
      mb.hex('#8a867e').quad(b[0], DECK_Y - 0.03, b[1], a[0], DECK_Y - 0.03, a[1], a[0], y, a[1], b[0], y, b[1], 0, 0, len / 4, 0.03);
      mb.quad(d[0], DECK_Y - 0.03, d[1], c[0], DECK_Y - 0.03, c[1], c[0], y, c[1], d[0], y, d[1], 0, 0, len / 4, 0.03);
    }
    mb.mat(L.RAIL_TRACK).white();
    for (const tc of [-TRACK_OFF, TRACK_OFF]) {
      const a = Q(0, tc - 2), b = Q(1, tc - 2), c = Q(1, tc + 2), d = Q(0, tc + 2);
      mb.quad(a[0], DECK_Y - 0.02, a[1], d[0], DECK_Y - 0.02, d[1], c[0], DECK_Y - 0.02, c[1], b[0], DECK_Y - 0.02, b[1], 0, r.s0 / 4, 1, r.s0 / 4 + len / 4);
      // rails (top + inner face)
      mb.mat(L.METAL).hex('#9aa0a6');
      for (const g of [-0.72, 0.72]) {   // (the gauge of every track in town, and of the wheels on it)
        const o = tc + g;
        const p0 = Q(0, o - 0.035), p1 = Q(1, o - 0.035), p2 = Q(1, o + 0.035), p3 = Q(0, o + 0.035);
        mb.quad(p0[0], DECK_Y + 0.16, p0[1], p3[0], DECK_Y + 0.16, p3[1], p2[0], DECK_Y + 0.16, p2[1], p1[0], DECK_Y + 0.16, p1[1]);
        mb.hex('#4a4440').quad(p1[0], DECK_Y, p1[1], p0[0], DECK_Y, p0[1], p0[0], DECK_Y + 0.16, p0[1], p1[0], DECK_Y + 0.16, p1[1]);
        mb.quad(p3[0], DECK_Y, p3[1], p2[0], DECK_Y, p2[1], p2[0], DECK_Y + 0.16, p2[1], p3[0], DECK_Y + 0.16, p3[1]);
        mb.hex('#9aa0a6');
      }
      mb.mat(L.RAIL_TRACK).white();
    }
    // deck sides + underside
    mb.mat(L.CONCRETE).hex('#a29e96');
    {
      const a = Q(0, -H), b = Q(1, -H), c = Q(1, H), d = Q(0, H);
      mb.wall(b[0], b[1], a[0], a[1], UNDER, DECK_Y, 0, 0, len / 4, 0.3);
      mb.wall(d[0], d[1], c[0], c[1], UNDER, DECK_Y, 0, 0, len / 4, 0.3);
      mb.hex('#7e7a74').quad(a[0], UNDER, a[1], b[0], UNDER, b[1], c[0], UNDER, c[1], d[0], UNDER, d[1], 0, 0, len / 4, 3);
    }
    // parapets (skip at stations; the station has its own walls)
    if (!r.station) {
      mb.mat(L.CONCRETE).hex('#bcb8b0');
      for (const side of [-1, 1]) {
        const o0 = side * H, o1 = side * (H - 0.3);
        const a = Q(0, o0), b = Q(1, o0), c = Q(1, o1), d = Q(0, o1);
        const top = DECK_Y + 1.2;
        if (side > 0) { mb.wall(a[0], a[1], b[0], b[1], DECK_Y, top, 0, 0, len / 4, 0.3); mb.wall(c[0], c[1], d[0], d[1], DECK_Y, top, 0, 0, len / 4, 0.3); }
        else { mb.wall(b[0], b[1], a[0], a[1], DECK_Y, top, 0, 0, len / 4, 0.3); mb.wall(d[0], d[1], c[0], c[1], DECK_Y, top, 0, 0, len / 4, 0.3); }
        mb.quad(a[0], top, a[1], b[0], top, b[1], c[0], top, c[1], d[0], top, d[1]);
        ctx.seg(r.ax + nx * side * (H - 0.15), r.az + nz * side * (H - 0.15), r.bx + nx * side * (H - 0.15), r.bz + nz * side * (H - 0.15), UNDER, top, 0.18);
      }
    }
    // deck colliders
    if (r.straight && (Math.abs(r.dx) > 0.999 || Math.abs(r.dz) > 0.999)) {
      ctx.box(Math.min(r.ax, r.bx) - Math.abs(nx) * H, UNDER, Math.min(r.az, r.bz) - Math.abs(nz) * H, Math.max(r.ax, r.bx) + Math.abs(nx) * H, DECK_Y, Math.max(r.az, r.bz) + Math.abs(nz) * H);
    } else {
      for (let t = 0; t <= len; t += 1.6) {
        const cx = r.ax + r.dx * t, cz = r.az + r.dz * t;
        for (let o = -H + 1.2; o <= H - 1.2 + 1e-6; o += 2.3) {
          const px = cx + nx * o, pz = cz + nz * o;
          ctx.box(px - 1.25, UNDER, pz - 1.25, px + 1.25, DECK_Y, pz + 1.25);
        }
      }
    }
  }
  // piers + catenary along the loop
  const R = city.rail;
  city.railPiers = [];
  for (let s = 0; s < R.total; s += 20) {
    const st = stationNear(city, s);
    const i = Math.floor(s / R.step);
    const p = R.pts[i % R.pts.length], q = R.pts[(i + 1) % R.pts.length];
    const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz);
    const ux = dx / l, uz = dz / l, nx = -uz, nz = ux;
    const yaw = Math.atan2(-uz, ux);
    if (!st) {
      // keep off streets, curved roads and the edges of rivers and canals (piers in the water reach the bed)
      const wsd = city.waterSD(p[0], p[1]);
      const base = wsd < -4 ? SEA.bed : 0;
      if (!inRoad(city, p[0], p[1], 1.5) && city.waySD(p[0], p[1]) > 2.5 && (wsd < -4 || wsd > 4)) {
        mb.at(p[0], 0, p[1], yaw).mat(L.CONCRETE).hex('#aaa69e');
        mb.box(-0.9, base, -1.2, 0.9, UNDER - 0.9, 1.2, { tile: 4 });
        mb.box(-1.0, UNDER - 0.9, -RAIL.half + 0.5, 1.0, UNDER, RAIL.half - 0.5, { tile: 4, bottom: true });
        mb.reset();
        const F = new Frame(p[0], p[1], yaw);
        F.box(ctx, -0.9, base - 1, -1.2, 0.9, UNDER, 1.2);
        city.railPiers.push({ x: p[0], z: p[1], yaw, h: UNDER - 0.9 });
      }
    }
    // catenary masts every 40 m
    if (Math.round(s / 20) % 2 === 0) {
      mb.at(p[0], 0, p[1], yaw).mat(L.METAL).hex('#7a8088');
      const offs = st ? [-4.2, 4.2] : [-(RAIL.half - 0.6), RAIL.half - 0.6];
      for (const o of offs) mb.box(-0.12, DECK_Y, o - 0.12, 0.12, DECK_Y + 6.2, o + 0.12);
      mb.box(-0.08, DECK_Y + 5.6, offs[0], 0.08, DECK_Y + 5.8, offs[1], { bottom: true });
      // (the arms that hold the two wires over each track)
      for (const tc of [-TRACK_OFF, TRACK_OFF]) mb.box(-0.03, DECK_Y + 5.28, tc - 0.03, 0.03, DECK_Y + 5.62, tc + 0.03, { bottom: true });
      mb.reset();
      for (const o of offs) ctx.box(p[0] + nx * o - 0.15, DECK_Y, p[1] + nz * o - 0.15, p[0] + nx * o + 0.15, DECK_Y + 6.2, p[1] + nz * o + 0.15);
    }
  }
  // contact wires: one long thin beam per run (merged on straights)
  mb.reset().mat(L.METAL).hex('#2a2a2a');
  // (where two runs meet at an angle the wires meet halfway)
  const wireEnd = (r, x, z, tc) => {
    let nx = 0, nz = 0;
    for (const q of list) if (Math.hypot(q.ax - x, q.az - z) < 0.05 || Math.hypot(q.bx - x, q.bz - z) < 0.05) { nx -= q.dz; nz += q.dx; }
    const l = Math.hypot(nx, nz);
    return l > 0.1 ? [x + (nx / l) * tc, z + (nz / l) * tc] : [x - r.dz * tc, z + r.dx * tc];
  };
  for (const r of list) for (const tc of [-TRACK_OFF, TRACK_OFF]) {
    const a = wireEnd(r, r.ax, r.az, tc), b = wireEnd(r, r.bx, r.bz, tc);
    mb.beam(a[0], DECK_Y + 5.3, a[1], b[0], DECK_Y + 5.3, b[1], 0.03, 0.03);
    mb.beam(a[0], DECK_Y + 5.75, a[1], b[0], DECK_Y + 5.75, b[1], 0.025, 0.025);
  }
  for (const st of city.stations) buildStation(city, ctx, st);
}

function buildStation(city, ctx, st) {
  const mb = ctx.mb, sb = ctx.sb;
  const dx = st.dirx, dz = st.dirz;
  const yaw = Math.atan2(-dz, dx);
  const F = new Frame(st.x, st.z, yaw);
  const use = (y = 0) => { mb.at(st.x, y, st.z, yaw); return mb; };
  const box = (x0, y0, z0, x1, y1, z1, col = true, o = null) => { mb.box(x0, y0, z0, x1, y1, z1, o); if (col) F.box(ctx, x0, y0, z0, x1, y1, z1); };
  const X = ST_HALF;
  use().white();
  // widened deck: side slabs between |o| 7 and 13, with stair holes (seen from the street
  // below, so they need their undersides)
  mb.mat(L.CONCRETE).hex('#aaa69e');
  const SLAB = { bottom: true };
  for (const sg of [-1, 1]) {
    const o0 = sg > 0 ? 7 : -13, o1 = sg > 0 ? 13 : -7;
    const h0 = sg > 0 ? STAIR.o0 : -STAIR.o1, h1 = sg > 0 ? STAIR.o1 : -STAIR.o0;
    // pieces around the hole
    box(-X, UNDER, o0, STAIR.x0, DECK_Y, o1, true, SLAB);
    box(STAIR.x1, UNDER, o0, X, DECK_Y, o1, true, SLAB);
    box(STAIR.x0, UNDER, o0, STAIR.x1, DECK_Y, Math.min(h0, h1) === h0 ? h0 : h1, true, SLAB);
    if (sg > 0) box(STAIR.x0, UNDER, STAIR.o1, STAIR.x1, DECK_Y, 13, true, SLAB); else box(STAIR.x0, UNDER, -STAIR.o0, STAIR.x1, DECK_Y, -7, true, SLAB);
  }
  // platforms (top at PLAT_Y) with the stair openings
  for (const sg of [-1, 1]) {
    // (set for each platform: the first one ends on the vending machine's glowing panel,
    // which once lit the whole second platform floor)
    mb.mat(L.PLAZA).hex('#c8c6c0');
    const pa = sg > 0 ? 4.0 : -11.6, pb = sg > 0 ? 11.6 : -4.0;
    const ha = sg > 0 ? STAIR.o0 : -STAIR.o1, hb = sg > 0 ? STAIR.o1 : -STAIR.o0;
    box(-X + 4, DECK_Y, pa, STAIR.x0, PLAT_Y, pb);
    box(STAIR.x1, DECK_Y, pa, X - 4, PLAT_Y, pb);
    box(STAIR.x0, DECK_Y, pa, STAIR.x1, PLAT_Y, ha);
    box(STAIR.x0, DECK_Y, hb, STAIR.x1, PLAT_Y, pb);
    // yellow tactile line near the edge
    const e0 = sg > 0 ? 4.5 : -4.8, e1 = sg > 0 ? 4.8 : -4.5;
    mb.mat(L.TACTILE).hex('#f0c419').box(-X + 4, PLAT_Y, e0, X - 4, PLAT_Y + 0.01, e1, { sides: 0 });
    mb.mat(L.WHITE).hex('#e8e8e8').box(-X + 4, PLAT_Y, sg > 0 ? 4.0 : -4.15, X - 4, PLAT_Y + 0.01, sg > 0 ? 4.15 : -4.0, { sides: 0 });
    mb.mat(L.PLAZA).hex('#c8c6c0');
    // ramps at platform ends
    // outer wall
    mb.mat(L.F_BLANK).hex('#d8d4cc');
    const w0 = sg > 0 ? 11.6 : -12.0, w1 = sg > 0 ? 12.0 : -11.6;
    box(-X, DECK_Y, w0, X, PLAT_Y + 1.3, w1);
    // stair hole railings
    mb.mat(L.METAL).hex('#9aa4ac');
    const r0 = sg > 0 ? STAIR.o0 : -STAIR.o1, r1 = sg > 0 ? STAIR.o1 : -STAIR.o0;
    box(STAIR.x0, PLAT_Y, r0 - 0.05, STAIR.x1, PLAT_Y + 1.05, r0 + 0.05);
    box(STAIR.x0, PLAT_Y, r1 - 0.05, STAIR.x1, PLAT_Y + 1.05, r1 + 0.05);
    box(STAIR.x0 - 0.1, PLAT_Y, r0, STAIR.x0, PLAT_Y + 1.05, r1);
    // the stair (solid ramp with steps) from street level up to the platform
    const ya = 0.14, yb = PLAT_Y;
    const n = Math.round((yb - ya) / 0.18);
    mb.mat(L.CONCRETE).hex('#c4c0b8');
    for (let k = 0; k < n; k++) {
      const xa = STAIR.x0 + ((STAIR.x1 - STAIR.x0) * k) / n, xb = STAIR.x0 + ((STAIR.x1 - STAIR.x0) * (k + 1)) / n;
      const y0 = ya + ((yb - ya) * k) / n, y1 = ya + ((yb - ya) * (k + 1)) / n;
      mb.quad(xa, y0, r0, xa, y0, r1, xa, y1, r1, xa, y1, r0);           // riser (faces -x)
      mb.flat(xa, Math.min(r0, r1), xb, Math.max(r0, r1), y1, 2);          // tread
    }
    // stair side walls (stringers) and underside
    mb.hex('#a8a49c');
    for (const o of [r0, r1]) {
      const outward = o === r0 ? -1 : 1;
      if (outward < 0) mb.quad(STAIR.x1, ya, o, STAIR.x0, ya, o, STAIR.x0, ya + 0.3, o, STAIR.x1, yb, o);
      else mb.quad(STAIR.x0, ya, o, STAIR.x1, ya, o, STAIR.x1, yb, o, STAIR.x0, ya + 0.3, o);
    }
    // the high end of the stair, under the stair hole: closes the space under the steps
    mb.quad(STAIR.x1, ya, r1, STAIR.x1, ya, r0, STAIR.x1, yb, r0, STAIR.x1, yb, r1);
    F.ramp(ctx, STAIR.x0, r0, STAIR.x1, r1, ya, yb, '+x');
    // handrails
    mb.mat(L.METAL).hex('#b8c0c6');
    for (const o of [r0 + 0.08, r1 - 0.08]) mb.beam(STAIR.x0, ya + 0.95, o, STAIR.x1, yb + 0.95, o, 0.05, 0.05);
    // canopy over the platform on columns
    mb.mat(L.METAL).hex('#8a9298');
    const cA = sg > 0 ? 3.8 : -12.2, cB = sg > 0 ? 12.2 : -3.8;
    for (let x = -60; x <= 60; x += 12) {
      if (x > STAIR.x0 - 1 && x < STAIR.x1 + 1) continue;
      const co = sg * 10.9;
      box(x - 0.15, PLAT_Y, co - 0.15, x + 0.15, PLAT_Y + 3.6, co + 0.15);
    }
    mb.mat(L.ROOF_METAL).hex('#9aa2a8').box(-62, PLAT_Y + 3.6, cA, 62, PLAT_Y + 3.85, cB, { bottom: true });
    // light strips under the canopy
    for (let x = -56; x <= 56; x += 8) {
      mb.mat(L.WHITE, 1.5, 0, 0.05).hex('#f4f8ff').box(x - 1.4, PLAT_Y + 3.5, sg * 7.8 - 0.1, x + 1.4, PLAT_Y + 3.58, sg * 7.8 + 0.1, { bottom: true });
      if (x % 16 === 0) F.light(ctx, x, PLAT_Y + 3.4, sg * 7.8, lin('#eef4ff'), 2.2, 11, 0.05, { pool: 4.5, groundY: PLAT_Y + 0.01, halo: 0.4, haloI: 0.4 });
    }
    // station name boards hung from the canopy, readable from the platform
    const e = SIGN_BY_KEY['station_' + st.id];
    if (e) {
      sb.at(st.x, 0, st.z, yaw).mat(0, 1.6, 0, 0.05).white();
      for (const x of [-40, -16, 24, 48]) {
        // one face each way, the neighbouring stations on the sides they lie
        for (const yl of [sg > 0 ? Math.PI : 0, sg > 0 ? 0 : Math.PI]) {
          const ra = Math.cos(yl), en = SIGN_BY_KEY[boardKey(city.transit, st, dx * ra, dz * ra)] || e;
          sb.sign(x, PLAT_Y + 2.3, sg * 8.9, 2.4, 0.66, yl, en, false);
        }
        mb.mat(L.METAL).hex('#555');
        mb.box(x - 0.9, PLAT_Y + 2.95, sg * 8.9 - 0.02, x - 0.88, PLAT_Y + 3.6, sg * 8.9 + 0.02);
        mb.box(x + 0.88, PLAT_Y + 2.95, sg * 8.9 - 0.02, x + 0.9, PLAT_Y + 3.6, sg * 8.9 + 0.02);
      }
      sb.reset();
    }
    // adverts along the platforms' outer walls
    for (let x = -54; x <= 54; x += 12) {
      const z = sg * 11.6, a = x - 1.55, b = x + 1.55, y = PLAT_Y + 0.36, e2 = adFor('billboard', F.wx(x, z), F.wz(x, z), 6, { size: 14 });
      use().mat(L.METAL).hex('#5c6268').box(a, y - 0.05, Math.min(z, z - sg * 0.07), b, y + 1.55, Math.max(z, z - sg * 0.07), { bottom: true }).box(a, PLAT_Y + 1.3, Math.min(z, z + sg * 0.05), b, y + 1.55, Math.max(z, z + sg * 0.05));
      sb.at(st.x, 0, st.z, yaw).mat(0, 0.55 * (e2.em ?? 1), 0, 0.05).white().sign(x, y, z - sg * 0.075, 3.0, 1.5, sg > 0 ? Math.PI : 0, e2, false); sb.reset();
    }
    // benches and vending machines on the platform
    mb.mat(L.WOOD).hex('#8a6a4a');
    for (const x of [-30, 12, 36]) box(x - 1.2, PLAT_Y, sg * 10.6 - 0.25, x + 1.2, PLAT_Y + 0.45, sg * 10.6 + 0.25);
    mb.mat(L.PAINT).hex('#d84030');
    box(-50, PLAT_Y, sg * 11.0 - 0.4, -49, PLAT_Y + 1.85, sg * 11.0 + 0.4);
    mb.mat(L.WHITE, 2.2, F_ALWAYS).hex('#e8eef8').box(-49.9, PLAT_Y + 0.9, sg * 11.0 - 0.42, -49.1, PLAT_Y + 1.7, sg * 11.0 + 0.42, { top: false });
    mb.mat(L.CONCRETE).white();
  }
  // track-side posts between platforms ends (end walls)
  mb.mat(L.F_BLANK).hex('#d0ccc4');
  // concourse under the station: lit ceiling, ticket gates, back wall with posters
  for (let x = -36; x <= 36; x += 6) {
    for (const o of [-9, 0, 9]) {
      if (o !== 0 && x > STAIR.x0 - 2 && x < STAIR.x1 + 1) continue;
      use().mat(L.WHITE, 1.5, 0, 0.0).hex('#f0f4ff').box(x - 1.2, UNDER - 0.06, o - 0.25, x + 1.2, UNDER - 0.02, o + 0.25, { bottom: true, top: false });
      if (x % 12 === 0 && o !== 0) F.light(ctx, x, UNDER - 0.3, o, lin('#eef2ff'), 2.0, 10, 0.0, { pool: 4.2, groundY: 0.16, halo: 0.35, haloI: 0.3 });
    }
  }
  use().mat(L.F_BLANK).hex('#e4e0d8');
  // (the back wall stops short of a river running under the station, and is open where a street does)
  const wetAt = (x, o, m) => { const wx = F.wx(x, o), wz = F.wz(x, o), w = city.waterAt(wx, wz); return inRoad(city, wx, wz, m + 0.3) || city.waterSD(wx, wz) < ((w && w.walk) || 0) + m || city.wayCorridorSD(wx, wz) < m; };
  const dry = (x0, x1, o, m = 0.4) => { for (let x = x0; x <= x1 + 1e-6; x += 0.5) if (wetAt(x, o, m)) return false; return true; };
  for (let x = -40, x0 = null; x <= 40.01; x += 0.5) {
    const ok = x < 40 && !wetAt(x, -13.2, 0.4) && !wetAt(x + 0.5, -13.2, 0.4);
    if (ok && x0 === null) x0 = x;
    if (!ok && x0 !== null) { if (x - x0 > 2) box(x0, 0, -13.4, x, UNDER, -13.0); x0 = null; }
  }
  // posters on the back wall (lit)
  sb.at(st.x, 0, st.z, yaw).white();
  for (let x = -34; x <= 34; x += 5.5) {
    if (!dry(x - 1, x + 1, -13.2)) continue;
    const e = adFor('adv', F.wx(x, -13), F.wz(x, -13), 5, { size: 24 });
    sb.mat(0, 0.9 * (e.em ?? 1), 0, 0.0);
    sb.sign(x, 0.9, -12.98, 1.1, 2.2, 0, e);
  }
  sb.reset();
  // fare machines between the posters
  for (const x of [-25.75, -20.25, 23.75]) {
    if (!dry(x - 1.4, x + 1.4, -13.2)) continue;
    for (let k = -1; k <= 1; k++) {
      const c = x + k * 0.8, y = 0.14, z = -12.5, [u0, v0, u1, v1] = PRINT.small.ticket;
      use().mat(L.PAINT).hex('#c4cacf'); box(c - 0.38, y, -13.0, c + 0.38, y + 1.72, z);
      mb.mat(L.PAINT).hex('#1c7a58').box(c - 0.38, y + 1.5, z, c + 0.38, y + 1.72, z + 0.03, { bottom: true }).hex('#26282c').box(c - 0.3, y + 0.5, z, c + 0.02, y + 0.66, z + 0.02, { bottom: true });
      mb.mat(L[PRINT.small.name], 0.28, F_ALWAYS).hex('#ffffff').quad(c - 0.36, y + 0.9, z + 0.004, c + 0.36, y + 0.9, z + 0.004, c + 0.36, y + 1.44, z + 0.004, c - 0.36, y + 1.44, z + 0.004, u0, v0, u1, v1);
    }
  }
  // ticket gates (gaps between machines)
  use().mat(L.METAL).hex('#c8ccd0');
  for (const sg of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const o = sg * (1.8 + k * 1.6);
      if (Math.abs(o) > 12.4) continue;
      box(-14.5, 0.14, o - 0.2, -12.5, 1.15, o + 0.2);
      mb.mat(L.WHITE, 2.4, F_ALWAYS).hex(k % 2 ? '#40ff80' : '#ffffff').box(-12.75, 1.15, o - 0.12, -12.5, 1.2, o + 0.12);
      mb.mat(L.METAL).hex('#c8ccd0');
    }
  }
  // piers under the station
  use().mat(L.CONCRETE).hex('#aaa69e');
  for (let x = -X + 6; x <= X - 6; x += 15) {
    for (const o of [-12.6, 0, 12.6]) {
      if (Math.abs(o) > 1 && x > STAIR.x0 - 2.5 && x < STAIR.x1 + 1) continue;
      const wx = F.wx(x, o), wz = F.wz(x, o);
      // (off the road, the banks and the path along a river; in the water they stand on its bed)
      const wsd = city.waterSD(wx, wz), wa = city.waterAt(wx, wz);
      if (inRoad(city, wx, wz, 0.8) || city.wayCorridorSD(wx, wz) < 1 || (wsd > -3 && wsd < Math.max(3, ((wa && wa.walk) || 0) + 0.8))) continue;
      box(x - 0.6, wsd < 0 ? -4.6 : 0, o - 0.6, x + 0.6, UNDER, o + 0.6);
    }
  }
  // big station sign facing the plaza (+o side)
  const big = SIGN_BY_KEY['stationbig_' + st.id];
  if (big) {
    sb.at(st.x, 0, st.z, yaw).mat(0, 2.2, F_ALWAYS, 0).white();
    sb.sign(0, UNDER + 0.2, 13.13, 16, 16 / big.aspect, Math.PI, big, false);
    sb.sign(0, UNDER + 0.2, -13.13, 16, 16 / big.aspect, 0, big, false);
    sb.reset();
    // (the light box behind the letters)
    mb.at(st.x, 0, st.z, yaw).mat(L.METAL).hex('#2e3236');
    for (const s of [-1, 1]) mb.box(-8.06, UNDER + 0.14, s > 0 ? 12.95 : -13.12, 8.06, UNDER + 0.26 + 16 / big.aspect, s > 0 ? 13.12 : -12.95, { bottom: true });
    mb.reset();
    F.light(ctx, 0, UNDER + 1.5, 15.5, lin('#c8ffd8'), 2.2, 14, 0, { pool: 6, halo: 0, always: true, poolI: 0.3 });
  }
  // plaza: trees, benches, lamps, a bronze dog statue, bollards
  const rng = ctx.rng;
  const place = (x, o) => [F.wx(x, o), F.wz(x, o)];
  const free = (x, o) => { const [wx, wz] = place(x, o); return !inRoad(city, wx, wz, 2) && !city.blockedAt(wx, wz, 1.2) && !shellsIn(city, wx - 1.2, wz - 1.2, wx + 1.2, wz + 1.2).length ? [wx, wz] : null; };
  for (const [x, o] of [[-24, 22], [24, 22], [-24, 40], [24, 40], [-8, 46], [10, 46]]) {
    const p = free(x, o); if (!p) continue;
    mb.reset().mat(L.CONCRETE).hex('#8a8680').box(p[0] - 1, 0.14, p[1] - 1, p[0] + 1, 0.55, p[1] + 1);
    ctx.box(p[0] - 1, 0, p[1] - 1, p[0] + 1, 0.55, p[1] + 1);
    tree(ctx, p[0], p[1], rng.chance(0.5) ? 'zelkova' : 'cherry', 1.1, 0.55);
  }
  for (const [x, o] of [[-14, 30], [14, 30]]) { const p = free(x, o); if (p) streetLamp(ctx, p[0], p[1], yaw, 'classic', 0.05); }
  for (const [x, o, a] of [[-6, 26, 0], [6, 26, 0], [0, 36, Math.PI]]) { const p = free(x, o); if (p) bench(mb, p[0], p[1], yaw + a); }
  const sp = free(-14, 18);
  if (sp) {
    const [x, z] = sp;
    mb.reset().mat(L.STONE_PATH).hex('#9a968c').box(x - 0.8, 0.14, z - 0.5, x + 0.8, 1.2, z + 0.5);
    mb.at(x, 1.2, z, yaw + Math.PI / 2).mat(L.METAL).hex('#5a4a32');
    mb.blob(0, 0.45, 0, 0.55, 0.32, 0.25, 6, 4, 0.05, 3);           // body
    mb.blob(0.55, 0.85, 0, 0.2, 0.22, 0.18, 6, 4, 0.05, 4);          // head
    mb.box(0.6, 0.85, -0.15, 0.85, 0.95, 0.15);                       // snout
    for (const [lx, lz] of [[-0.35, -0.15], [-0.35, 0.15], [0.35, -0.15], [0.35, 0.15]]) mb.box(lx - 0.05, 0, lz - 0.05, lx + 0.05, 0.4, lz + 0.05);
    mb.reset();
    ctx.box(x - 0.8, 0, z - 0.5, x + 0.8, 2.2, z + 0.5);
  }
  for (let k = -3; k <= 3; k++) { const p = free(k * 2.5, 14.5); if (p) bollard(mb, p[0], p[1]); }
}

export function buildRailDetail() { /* everything for the railway is static */ }

// position + heading on a track at arc length s (dir = +1 clockwise track, -1 the other)
export function trackPoint(rail, s, track) {
  const n = rail.pts.length;
  s = ((s % rail.total) + rail.total) % rail.total;
  const f = s / rail.step;
  const i = Math.floor(f) % n, j = (i + 1) % n, t = f - Math.floor(f);
  const a = rail.pts[i], b = rail.pts[j];
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
  const ux = dx / l, uz = dz / l;
  const o = track * TRACK_OFF;
  return { x: a[0] + dx * t - uz * o, z: a[1] + dz * t + ux * o, ux, uz };
}
