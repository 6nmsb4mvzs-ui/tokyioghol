// The railway lines besides the loop (data in geo.js RAIL_LINES / SUBWAYS):
// - elevated lines (Chūō Line, Bayside Transit): viaduct deck, tracks or guideway,
//   parapets, piers that keep off streets, curved roads and water edges, catenary,
//   stations with side platforms, canopies and stairs down to the street;
// - ground lines (Kaigan Line, freight line): the track bed itself is drawn with the curved
//   ways (shore.js); here the stations with platforms, ramps and a station building, the
//   level-crossing gear where a line crosses a street, corridor fences and the freight
//   yard with wagons standing on its sidings;
// - subway lines: street entrances (stair halls with signs) near each station.
// No trains run: everything here is static.
import { L } from '../gfx/textures.js';
import { F_ALWAYS, F_GROUND, F_GLASS, F_CUTOUT } from '../gfx/builder.js';
import { SIGN_BY_KEY } from '../gfx/signs.js';
import { RNG } from '../core/rng.js';
import { SEA } from './geo.js';
import { lin } from './kit.js';
import { bench, streetLamp } from './props.js';
import { closedGate } from './modern.js';
import { boardKey } from './transit/boards.js';
import { crossRoadSD, railLift } from './xings.js';

const CURB = 0.14;
const TREAD = 0.34, RISE = 0.19;

// ------------------------------------------------------------------ helpers
function inGrid(city, x, z, m = 0) {
  const ch = city.chunkAt(x, z);
  if (!ch) return false;
  for (const r of ch.roads) if (x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m) return true;
  for (const n of ch.nodes) if (Math.abs(x - n.x) < n.wx / 2 + m && Math.abs(z - n.z) < n.wz / 2 + m) return true;
  return false;
}
// on the carriageway of a street, or of a curved road a railway crosses
const inRoad = (city, x, z) => inGrid(city, x, z, 0) || crossRoadSD(city, x, z) < 0;
// a local frame: x along (dx, dz), z across (left normal), y up
class LF {
  constructor(x, z, dx, dz) {
    const l = Math.hypot(dx, dz) || 1;
    this.ox = x; this.oz = z; this.dx = dx / l; this.dz = dz / l;
    this.yaw = Math.atan2(-this.dz, this.dx); // mesh builder rotation: local +x -> (dx, dz), local +z -> (-dz, dx)
  }
  wx(a, o) { return this.ox + a * this.dx - o * this.dz; }
  wz(a, o) { return this.oz + a * this.dz + o * this.dx; }
  p(a, o) { return [this.wx(a, o), this.wz(a, o)]; }
  use(mb, y = 0) { mb.at(this.ox, y, this.oz, this.yaw); return mb; }
  // oriented box collider: a box where the frame lies along the axes, else a capsule along the
  // longer side, ends trimmed to the box
  col(ctx, a0, y0, o0, a1, y1, o1) {
    const la = a1 - a0, lo = o1 - o0;
    if (Math.min(Math.abs(this.dx), Math.abs(this.dz)) < 1e-3) {
      const p = this.p(a0, o0), q = this.p(a1, o1);
      ctx.box(Math.min(p[0], q[0]), y0, Math.min(p[1], q[1]), Math.max(p[0], q[0]), y1, Math.max(p[1], q[1]));
      return;
    }
    if (la >= lo) {
      const r = lo / 2, oc = (o0 + o1) / 2;
      const p = this.p(a0 + Math.min(r, la / 2), oc), q = this.p(a1 - Math.min(r, la / 2), oc);
      ctx.seg(p[0], p[1], q[0], q[1], y0, y1, r);
    } else {
      const r = la / 2, ac = (a0 + a1) / 2;
      const p = this.p(ac, o0 + Math.min(r, lo / 2)), q = this.p(ac, o1 - Math.min(r, lo / 2));
      ctx.seg(p[0], p[1], q[0], q[1], y0, y1, r);
    }
  }
  light(ctx, a, y, o, col, i, r, thr, opt) { ctx.light(this.wx(a, o), y, this.wz(a, o), col, i, r, thr, opt); }
}
// arc-length helpers on a polyline with cumulative s[]
function at(line, s) {
  const P = line.pts, S = line.s;
  s = Math.max(0, Math.min(line.total, s));
  let lo = 0, hi = S.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
  const a = P[lo], b = P[hi], l = S[hi] - S[lo] || 1, t = (s - S[lo]) / l;
  const dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1;
  return { x: a[0] + dx * t, z: a[1] + dz * t, dx: dx / dl, dz: dz / dl };
}
function arcOf(pts) {
  const s = [0];
  for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return s;
}
// what is under a point: 'road' | 'way' | 'edge' (water or shore edge) | 'sea' | 'water' | 'land'
function groundKind(city, x, z) {
  if (inGrid(city, x, z, 1.2)) return 'road';
  if (city.waySD(x, z) < 2.5) return 'way';
  const c = city.coastSD(x, z);
  if (c < -5) return 'sea';
  if (c < 24) return 'edge';
  const w = city.waterSD(x, z);
  if (w < -4) return 'water';
  if (w < 5) return 'edge';
  return 'land';
}

// ------------------------------------------------------------------ public
export function buildLinesStatic(city, ctx) {
  for (const l of city.lines) {
    if (l.kind === 'elevated') {
      const stations = l.stations.map((st) => ({ st, a0: st.s - 50, a1: st.s + 50 }));
      viaduct(city, ctx, l, stations);
      for (const s of stations) elevStation(city, ctx, l, s.st);
    } else {
      const stations = l.stations.map((st) => ({ st, a0: st.s - 52, a1: st.s + 52 }));
      for (const s of stations) groundStation(city, ctx, l, s.st);
      crossings(city, ctx, l, stations);
      for (const t of tunnelSites(city)) if (t.line === l) coveredWay(city, ctx, l, t);
      if (l.yard) yard(city, ctx, l);
    }
  }
  for (const e of city.subwayEntrances || []) subwayEntrance(ctx, e);
}

// ------------------------------------------------------------------ elevated viaduct
function viaduct(city, ctx, l, stations) {
  const mb = ctx.mb;
  const H = l.half, DECK = l.y, UNDER = l.y - 1.3;
  const transit = !l.id.startsWith('chuo');
  const TO = transit ? 2.2 : 2.4; // track centre offset
  const P = l.pts, N = l.nrm, n = P.length;
  const off = (i, o) => [P[i][0] + N[i].nx * o, P[i][1] + N[i].nz * o];
  const inStation = (s) => stations.some((q) => s > q.a0 + 1 && s < q.a1 - 1);
  // orientation: is the left normal of the frame (nx, nz) to the left of the tangent?
  const up = (i) => { const j = Math.min(n - 1, i + 1), k = j === i ? i - 1 : i; const tx = P[j][0] - P[k][0], tz = P[j][1] - P[k][1]; return tx * N[i].nz - tz * N[i].nx > 0; };
  const quadUp = (a, b, c, d, y, u0 = 0, v0 = 0, u1 = 1, v1 = 1) => {
    const ny = (b[1] - a[1]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[1] - a[1]);
    if (ny >= 0) mb.quad(a[0], y, a[1], b[0], y, b[1], c[0], y, c[1], d[0], y, d[1], u0, v0, u1, v1);
    else mb.quad(a[0], y, a[1], d[0], y, d[1], c[0], y, c[1], b[0], y, b[1], u0, v1, u1, v0);
  };
  // vertical face between two points facing the side `face` (+1 left normal side, -1 right)
  const vface = (i, o, y0, y1, face) => {
    const a = off(i, o), b = off(i + 1, o);
    const left = up(i) ? face > 0 : face < 0;
    if (left) mb.quad(b[0], y0, b[1], a[0], y0, a[1], a[0], y1, a[1], b[0], y1, b[1], 0, y0 / 4, 1, y1 / 4);
    else mb.quad(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1], 0, y0 / 4, 1, y1 / 4);
  };
  for (let i = 0; i < n - 1; i++) {
    const len = l.s[i + 1] - l.s[i];
    const sMid = (l.s[i] + l.s[i + 1]) / 2;
    const st = inStation(sMid);
    mb.reset().white();
    // deck top: side strips + track beds
    mb.mat(L.CONCRETE).hex('#b4b0a8');
    for (const [o0, o1] of [[-H, -TO - 2], [-TO + 2, TO - 2], [TO + 2, H]]) {
      if (o1 - o0 < 0.05) continue;
      quadUp(off(i, o0), off(i + 1, o0), off(i + 1, o1), off(i, o1), DECK, 0, 0, (o1 - o0) / 4, len / 4);
    }
    for (const tc of [-TO, TO]) {
      if (transit) {
        // guideway: raised running slab with guide walls either side
        mb.mat(L.CONCRETE).hex('#c8c4bc');
        quadUp(off(i, tc - 1.5), off(i + 1, tc - 1.5), off(i + 1, tc + 1.5), off(i, tc + 1.5), DECK + 0.12, 0, l.s[i] / 4, 0.75, l.s[i + 1] / 4);
        for (const g of [-1.75, 1.75]) {
          mb.hex('#d6d2ca');
          quadUp(off(i, tc + g - 0.18), off(i + 1, tc + g - 0.18), off(i + 1, tc + g + 0.18), off(i, tc + g + 0.18), DECK + 0.55);
          vface(i, tc + g - 0.18, DECK, DECK + 0.55, -1); vface(i, tc + g + 0.18, DECK, DECK + 0.55, 1);
          mb.mat(L.METAL).hex('#7a8088');
          vface(i, tc + g - Math.sign(g) * 0.19, DECK + 0.3, DECK + 0.42, -Math.sign(g));
          mb.mat(L.CONCRETE);
        }
      } else {
        mb.mat(L.RAIL_TRACK).white();
        quadUp(off(i, tc - 2), off(i + 1, tc - 2), off(i + 1, tc + 2), off(i, tc + 2), DECK - 0.02, 0, l.s[i] / 4, 1, l.s[i + 1] / 4);
        mb.mat(L.METAL).hex('#9aa0a6');
        for (const g of [-0.72, 0.72]) {
          quadUp(off(i, tc + g - 0.035), off(i + 1, tc + g - 0.035), off(i + 1, tc + g + 0.035), off(i, tc + g + 0.035), DECK + 0.16);
          mb.hex('#4a4440');
          vface(i, tc + g - 0.035, DECK, DECK + 0.16, -1); vface(i, tc + g + 0.035, DECK, DECK + 0.16, 1);
          mb.hex('#9aa0a6');
        }
      }
    }
    // deck sides and underside
    mb.mat(L.CONCRETE).hex('#a29e96');
    vface(i, -H, UNDER, DECK, -1); vface(i, H, UNDER, DECK, 1);
    mb.hex('#7e7a74');
    {
      const a = off(i, -H), b = off(i + 1, -H), c = off(i + 1, H), d = off(i, H);
      const ny = (b[1] - a[1]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[1] - a[1]);
      if (ny < 0) mb.quad(a[0], UNDER, a[1], b[0], UNDER, b[1], c[0], UNDER, c[1], d[0], UNDER, d[1]);
      else mb.quad(a[0], UNDER, a[1], d[0], UNDER, d[1], c[0], UNDER, c[1], b[0], UNDER, b[1]);
    }
    // parapets (stations have their own walls)
    if (!st) {
      mb.hex('#bcb8b0');
      for (const side of [-1, 1]) {
        const o0 = side * H, o1 = side * (H - 0.3);
        vface(i, o0, DECK, DECK + 1.2, side); vface(i, o1, DECK, DECK + 1.2, -side);
        quadUp(off(i, o0), off(i + 1, o0), off(i + 1, o1), off(i, o1), DECK + 1.2);
        const a = off(i, side * (H - 0.15)), b = off(i + 1, side * (H - 0.15));
        ctx.seg(a[0], a[1], b[0], b[1], UNDER, DECK + 1.2, 0.18);
      }
    }
    // deck collider: the slab itself
    {
      const a = off(i, 0), b = off(i + 1, 0);
      ctx.seg(a[0], a[1], b[0], b[1], UNDER, DECK, H);
    }
  }
  // end walls with buffer stops
  for (const [i, dir] of [[0, 1], [n - 1, -1]]) {
    const a = off(i, -H), b = off(i, H);
    mb.reset().mat(L.CONCRETE).hex('#bcb8b0');
    mb.quad(a[0], UNDER, a[1], b[0], UNDER, b[1], b[0], DECK + 1.2, b[1], a[0], DECK + 1.2, a[1]);
    mb.quad(b[0], UNDER, b[1], a[0], UNDER, a[1], a[0], DECK + 1.2, a[1], b[0], DECK + 1.2, b[1]);
    ctx.seg(a[0], a[1], b[0], b[1], UNDER, DECK + 1.2, 0.25);
    const t = l.nrm[i];
    for (const tc of [-TO, TO]) {
      const x = P[i][0] + t.nx * tc + t.tx * dir * 1.2, z = P[i][1] + t.nz * tc + t.tz * dir * 1.2;
      mb.reset().at(x, DECK, z, Math.atan2(-t.tz, t.tx)).mat(L.PAINT).hex('#c8a020').box(-0.5, 0, -1.2, 0.5, 1.1, 1.2);
      mb.mat(L.PAINT).hex('#c83020').box(-0.55, 0.6, -0.9, 0.55, 0.85, 0.9);
      mb.reset();
    }
  }
  // piers, catenary
  const LF0 = (s) => { const p = at(l, s); return new LF(p.x, p.z, p.dx, p.dz); };
  for (let s = 6; s < l.total - 4; s += 24) {
    if (inStation(s)) continue;
    const F = LF0(s);
    const kind = groundKind(city, F.ox, F.oz);
    if (kind === 'road' || kind === 'way' || kind === 'edge') continue;
    const base = kind === 'sea' ? SEA.deep : kind === 'water' ? SEA.bed : 0;
    pier(ctx, F, base, UNDER, H, transit);
  }
  if (!transit) {
    for (let s = 20; s < l.total - 4; s += 48) {
      if (inStation(s)) continue;
      const F = LF0(s);
      F.use(mb).mat(L.METAL).hex('#7a8088');
      for (const o of [-(H - 0.6), H - 0.6]) mb.box(-0.12, DECK, o - 0.12, 0.12, DECK + 6.2, o + 0.12);
      mb.box(-0.08, DECK + 5.6, -(H - 0.6), 0.08, DECK + 5.8, H - 0.6, { bottom: true });
      for (const tc of [-TO, TO]) mb.box(-0.03, DECK + 5.28, tc - 0.03, 0.03, DECK + 5.62, tc + 0.03, { bottom: true });
      mb.reset();
      for (const o of [-(H - 0.6), H - 0.6]) { const p = F.p(0, o); ctx.box(p[0] - 0.15, DECK, p[1] - 0.15, p[0] + 0.15, DECK + 6.2, p[1] + 0.15); }
    }
    mb.reset().mat(L.METAL).hex('#2a2a2a');
    for (let i = 0; i < n - 1; i++) for (const tc of [-TO, TO]) {
      const a = off(i, tc), b = off(i + 1, tc);
      mb.beam(a[0], DECK + 5.3, a[1], b[0], DECK + 5.3, b[1], 0.03, 0.03);
      mb.beam(a[0], DECK + 5.75, a[1], b[0], DECK + 5.75, b[1], 0.025, 0.025);
    }
  }
  mb.reset();
  city.linePiers = city.linePiers || [];
}

function pier(ctx, F, base, UNDER, H, round) {
  const mb = ctx.mb;
  F.use(mb).mat(L.CONCRETE).hex('#aaa69e');
  if (round) mb.cyl(0, base, 0, 1.0, 0.9, UNDER - 0.8 - base, 10, 0);
  else mb.box(-0.9, base, -1.3, 0.9, UNDER - 0.9, 1.3, { tile: 4 });
  mb.box(-1.0, UNDER - 0.9, -H + 0.6, 1.0, UNDER, H - 0.6, { tile: 4, bottom: true });
  mb.reset();
  F.col(ctx, -0.9, base, -1.2, 0.9, UNDER, 1.2);
}

// ------------------------------------------------------------------ elevated station
function elevStation(city, ctx, l, st) {
  const mb = ctx.mb, sb = ctx.sb;
  const F = new LF(st.x, st.z, st.dirx, st.dirz);
  const transit = !l.id.startsWith('chuo');
  const H = l.half, DECK = l.y, UNDER = l.y - 1.3, PLAT = DECK + (transit ? 0.95 : 1.1);
  const TO = transit ? 2.2 : 2.4;
  const W = H + 6, A = 50;                 // half width of the widened deck, half length
  const p0 = TO + 1.65, p1 = W - 0.4;      // platform band
  const box = (a0, y0, o0, a1, y1, o1, col = true, opt = null) => { F.use(mb).box(a0, y0, o0, a1, y1, o1, opt); mb.reset(); if (col) F.col(ctx, a0, y0, o0, a1, y1, o1); };
  // widened deck slabs either side (seen from the street below: they need their undersides)
  mb.reset().mat(L.CONCRETE).hex('#aaa69e');
  for (const sg of [-1, 1]) box(-A, UNDER, sg > 0 ? H : -W, A, DECK, sg > 0 ? W : -H, true, { bottom: true });
  // the slabs are straight but a station on a curve has its viaduct bending away under
  // them (up to 3 m at the ends): fill the gap between a slab and the deck edge (top kept
  // 2 cm under the deck, bottom 3 cm under its underside, so no faces fight where they overlap)
  {
    let lo = 0, hi = 0;
    for (const p of l.pts) {
      const dx = p[0] - st.x, dz = p[1] - st.z, a = dx * F.dx + dz * F.dz;
      if (Math.abs(a) > A + 2) continue;
      const o = -dx * F.dz + dz * F.dx;
      lo = Math.min(lo, o); hi = Math.max(hi, o);
    }
    if (hi > 0.05) box(-A, UNDER - 0.03, -H - 0.05, A, DECK - 0.02, -H + hi + 0.3, true, { bottom: true });
    if (lo < -0.05) box(-A, UNDER - 0.03, H + lo - 0.3, A, DECK - 0.02, H + 0.05, true, { bottom: true });
  }
  // stairs: pick a free spot on each side (the street below must be open ground)
  const run = Math.ceil((PLAT - CURB) / RISE) * TREAD;
  const SW = 2.6;
  const stairs = [];
  for (const sg of [-1, 1]) {
    let pick = null;
    for (const a0 of [-A + 2, -24, 0, A - 2 - run - 3].map((v) => (sg > 0 ? v : -v - run - 3))) {
      const a1 = a0 + run;
      let ok = true;
      for (let a = a0 - 2; a <= a1 + 1 && ok; a += 2) for (const o of [W + 0.3, W + SW / 2, W + SW + 0.6]) {
        const [x, z] = F.p(a, sg * o);
        const k = groundKind(city, x, z);
        if (k !== 'land') { ok = false; break; }
      }
      if (ok) { pick = { a0, a1, sg }; break; }
    }
    if (pick) stairs.push(pick);
  }
  // platforms
  for (const sg of [-1, 1]) {
    const o0 = sg > 0 ? p0 : -p1, o1 = sg > 0 ? p1 : -p0;
    mb.reset().mat(L.PLAZA).hex('#c8c6c0');
    box(-A + 4, DECK, o0, A - 4, PLAT, o1);
    const e0 = sg > 0 ? p0 + 0.45 : -p0 - 0.75, e1 = sg > 0 ? p0 + 0.75 : -p0 - 0.45;
    F.use(mb).mat(L.TACTILE).hex('#f0c419').box(-A + 4, PLAT, e0, A - 4, PLAT + 0.01, e1, { sides: 0 });
    mb.mat(L.WHITE).hex('#e8e8e8').box(-A + 4, PLAT, sg > 0 ? p0 : -p0 - 0.15, A - 4, PLAT + 0.01, sg > 0 ? p0 + 0.15 : -p0, { sides: 0 });
    mb.reset();
    // outer wall with an opening where the stair arrives
    const sp = stairs.find((q) => q.sg === sg);
    const gap = sp ? (sg > 0 ? [sp.a1 - 0.5, sp.a1 + 3.5] : [sp.a0 - 3.5, sp.a0 + 0.5]) : null;
    mb.mat(L.F_BLANK).hex('#d8d4cc');
    const wo0 = sg > 0 ? W - 0.4 : -W, wo1 = sg > 0 ? W : -W + 0.4;
    const runs = gap ? [[-A, gap[0]], [gap[1], A]] : [[-A, A]];
    for (const [a, b] of runs) if (b - a > 0.2) { mb.mat(L.F_BLANK).hex('#d8d4cc'); box(a, DECK, wo0, b, PLAT + 1.3, wo1); }
    // end walls of the platform
    for (const a of [-A + 4, A - 4]) { mb.mat(L.METAL).hex('#9aa4ac'); box(a - 0.05, PLAT, o0, a + 0.05, PLAT + 1.1, o1); }
    // canopy on columns
    const cA = sg > 0 ? p0 - 0.2 : -p1 - 0.4, cB = sg > 0 ? p1 + 0.4 : -p0 + 0.2;
    mb.mat(L.METAL).hex('#8a9298');
    for (let a = -36; a <= 36; a += 12) box(a - 0.15, PLAT, sg * (p1 - 0.9) - 0.15, a + 0.15, PLAT + 3.6, sg * (p1 - 0.9) + 0.15);
    F.use(mb).mat(L.ROOF_METAL).hex(transit ? '#c8ccd0' : '#9aa2a8').box(-40, PLAT + 3.6, cA, 40, PLAT + 3.85, cB, { bottom: true });
    // pale soffit panels (catch the bounce light from the platform)
    mb.mat(L.PAINT, 0.32, F_ALWAYS).hex('#dfe3e6').box(-40, PLAT + 3.56, cA + 0.1, 40, PLAT + 3.59, cB - 0.1, { sides: 0, top: false, bottom: true });
    // line-colour fascia
    mb.mat(L.PAINT).hex(l.color).box(-40, PLAT + 3.3, sg > 0 ? cB - 0.08 : cA, 40, PLAT + 3.6, sg > 0 ? cB : cA + 0.08, { bottom: true });
    mb.reset();
    for (let a = -32; a <= 32; a += 8) {
      F.use(mb).mat(L.WHITE, 1.5, 0, 0.05).hex('#f4f8ff').box(a - 1.4, PLAT + 3.5, sg * (p0 + 2.6) - 0.1, a + 1.4, PLAT + 3.58, sg * (p0 + 2.6) + 0.1, { bottom: true });
      mb.reset();
      if (a % 16 === 0) F.light(ctx, a, PLAT + 3.4, sg * (p0 + 2.6), lin('#eef4ff'), 2.0, 11, 0.05, { pool: 4.5, groundY: PLAT + 0.01, halo: 0.4, haloI: 0.4 });
    }
    // name boards under the canopy
    const e = SIGN_BY_KEY['station_' + st.id];
    if (e) {
      for (const a of [-28, 0, 28]) {
        sb.at(F.ox, 0, F.oz, F.yaw).mat(0, 1.6, 0, 0.05).white();
        boardFaces(sb, city, st, F, a, PLAT + 2.3, sg * (p0 + 1.4), sg, e, mb, PLAT + 3.6);
        sb.reset();
      }
    }
    // benches and a vending machine
    mb.mat(L.WOOD).hex('#8a6a4a');
    for (const a of [-20, 12]) box(a - 1.2, PLAT, sg * (p1 - 1.2) - 0.25, a + 1.2, PLAT + 0.45, sg * (p1 - 1.2) + 0.25);
    mb.mat(L.PAINT).hex('#3a6ad8');
    box(-32, PLAT, sg * (p1 - 0.9) - 0.4, -31, PLAT + 1.85, sg * (p1 - 0.9) + 0.4);
    F.use(mb).mat(L.WHITE, 2.2, F_ALWAYS).hex('#e8eef8').box(-31.02, PLAT + 0.9, sg * (p1 - 0.9) - 0.42, -30.9, PLAT + 1.7, sg * (p1 - 0.9) + 0.42, { top: false });
    mb.reset();
  }
  // stairs down to the street
  for (const sp of stairs) stair(ctx, F, sp, W, SW, PLAT, l);
  // station sign on both deck fascias
  const big = SIGN_BY_KEY['stationbig_' + st.id];
  if (big) {
    sb.at(F.ox, 0, F.oz, F.yaw).mat(0, 2.2, F_ALWAYS, 0).white();
    sb.sign(0, UNDER + 0.15, W + 0.13, 14, 14 / big.aspect, Math.PI, big, false);
    sb.sign(0, UNDER + 0.15, -W - 0.13, 14, 14 / big.aspect, 0, big, false);
    sb.reset();
    F.use(mb).mat(L.METAL).hex('#2e3236');
    for (const s of [-1, 1]) mb.box(-7.06, UNDER + 0.09, s > 0 ? W - 0.05 : -W - 0.12, 7.06, UNDER + 0.21 + 14 / big.aspect, s > 0 ? W + 0.12 : -W + 0.05, { bottom: true });
    mb.reset();
  }
  // piers under the station, lit underside
  for (let a = -A + 6; a <= A - 6; a += 16) {
    for (const o of [-(W - 1.2), 0, W - 1.2]) {
      const [x, z] = F.p(a, o);
      const k = groundKind(city, x, z);
      if (k === 'road' || k === 'way' || k === 'edge') continue;
      F.use(mb).mat(L.CONCRETE).hex('#aaa69e');
      const base = k === 'sea' ? SEA.deep : k === 'water' ? SEA.bed : 0;
      mb.box(a - 0.6, base, o - 0.6, a + 0.6, UNDER, o + 0.6);
      mb.reset();
      F.col(ctx, a - 0.6, base, o - 0.6, a + 0.6, UNDER, o + 0.6);
    }
  }
  for (let a = -36; a <= 36; a += 12) {
    F.use(mb).mat(L.WHITE, 1.4, 0, 0).hex('#f0f4ff').box(a - 1.2, UNDER - 0.06, -0.25, a + 1.2, UNDER - 0.02, 0.25, { bottom: true, top: false });
    mb.reset();
    if (a % 24 === 0) F.light(ctx, a, UNDER - 0.3, 0, lin('#eef2ff'), 1.8, 10, 0.0, { pool: 4, groundY: 0.16, halo: 0.3, haloI: 0.3 });
  }
}

// a straight stair beside the deck: from the street (a0) up to the platform level (a1)
function stair(ctx, F, sp, W, SW, PLAT, l) {
  const mb = ctx.mb;
  const { a0, a1, sg } = sp;
  const o0 = sg * W, o1 = sg * (W + SW);
  const lo = Math.min(o0, o1), hi = Math.max(o0, o1);
  const n = Math.ceil((PLAT - CURB) / RISE);
  const rise = (PLAT - CURB) / n, tread = (a1 - a0) / n;
  // climbs towards +a on the +o side, towards -a on the -o side
  const aAt = (k) => (sg > 0 ? a0 + k * tread : a1 - k * tread);
  F.use(mb).mat(L.CONCRETE).hex('#c4c0b8');
  for (let k = 0; k < n; k++) {
    const aa = aAt(k), ab = aAt(k + 1), y0 = CURB + k * rise, y1 = CURB + (k + 1) * rise;
    const [p, q] = sg > 0 ? [aa, ab] : [ab, aa];
    // riser facing down the stair (towards -a on the +o side), tread on top
    if (sg > 0) mb.quad(aa, y0, lo, aa, y0, hi, aa, y1, hi, aa, y1, lo);
    else mb.quad(aa, y0, hi, aa, y0, lo, aa, y1, lo, aa, y1, hi);
    mb.flat(p, lo, q, hi, y1, 2);
    const c0 = F.p((aa + ab) / 2, (lo + hi) / 2 - 0.0);
    // tread collider: a short bar across the stair
    const e0 = F.p((aa + ab) / 2, lo + 0.25), e1 = F.p((aa + ab) / 2, hi - 0.25);
    ctx.seg(e0[0], e0[1], e1[0], e1[1], Math.max(0, y1 - 1.0), y1, Math.abs(tread) / 2 + 0.02);
    void c0;
  }
  // landing at the top, joined to the platform through the wall opening
  const la0 = sg > 0 ? a1 : a0 - 3.2, la1 = sg > 0 ? a1 + 3.2 : a0;
  F.use(mb).mat(L.PLAZA).hex('#c8c6c0').box(la0, PLAT - 0.35, Math.min(lo, sg * (W - 0.6)), la1, PLAT, Math.max(hi, sg * (W - 0.6)), { bottom: true });
  mb.reset();
  F.col(ctx, la0, PLAT - 0.35, Math.min(lo, sg * (W - 0.4)), la1, PLAT, Math.max(hi, sg * (W - 0.4)));
  // stringers (solid side walls under the stair), handrail on the outside, roof
  F.use(mb).mat(L.CONCRETE).hex('#a8a49c');
  const sA = sg > 0 ? a0 : a1, sB = sg > 0 ? a1 : a0;
  // the high end, under the landing: closes the space under the steps (facing the landing)
  if (sg > 0) mb.quad(sB, CURB, hi, sB, CURB, lo, sB, PLAT, lo, sB, PLAT, hi);
  else mb.quad(sB, CURB, lo, sB, CURB, hi, sB, PLAT, hi, sB, PLAT, lo);
  for (const o of [lo, hi]) {
    const outward = (o === hi) === (sg > 0);
    const yA = CURB, yB = PLAT;
    // each panel faces away from the stair
    if (outward) mb.quad(sA, CURB, o, sB, CURB, o, sB, yB, o, sA, yA + 0.3, o);
    else mb.quad(sB, CURB, o, sA, CURB, o, sA, yA + 0.3, o, sB, yB, o);
  }
  mb.mat(L.METAL).hex('#b8c0c6');
  const oo = sg > 0 ? hi - 0.08 : lo + 0.08;
  mb.beam(sA, CURB + 0.95, oo, sB, PLAT + 0.95, oo, 0.05, 0.05);
  for (let k = 0; k <= 6; k++) { const a = sA + ((sB - sA) * k) / 6, y = CURB + ((PLAT - CURB) * k) / 6; mb.box(a - 0.03, y, oo - 0.03, a + 0.03, y + 0.95, oo + 0.03); }
  // translucent roof over the stair in the line colour
  mb.mat(L.ROOF_METAL).hex(l.color);
  const r0 = sg > 0 ? lo - 0.1 : lo - 0.2, r1 = sg > 0 ? hi + 0.2 : hi + 0.1;
  for (let k = 0; k < 4; k++) {
    const aA = sA + ((sB - sA) * k) / 4, aB = sA + ((sB - sA) * (k + 1)) / 4;
    const yA = CURB + 2.6 + ((PLAT - CURB) * k) / 4, yB = CURB + 2.6 + ((PLAT - CURB) * (k + 1)) / 4;
    const [p, q, yp, yq] = aA < aB ? [aA, aB, yA, yB] : [aB, aA, yB, yA];
    mb.quad(p, yp, r1, q, yq, r1, q, yq, r0, p, yp, r0);
    mb.quad(p, yp - 0.06, r0, q, yq - 0.06, r0, q, yq - 0.06, r1, p, yp - 0.06, r1);
  }
  const post = sg > 0 ? hi : lo;
  for (let k = 0; k <= 4; k++) {
    const a = sA + ((sB - sA) * k) / 4, y = CURB + ((PLAT - CURB) * k) / 4;
    mb.mat(L.METAL).hex('#8a9298').box(a - 0.06, y, post - 0.06, a + 0.06, y + 2.6, post + 0.06);
  }
  mb.reset();
  // the outside of the stair stops the player walking into it from the side
  const s0 = F.p(sA, sg > 0 ? hi : lo), s1 = F.p(sB, sg > 0 ? hi : lo);
  ctx.seg(s0[0], s0[1], s1[0], s1[1], 0, PLAT + 1.0, 0.1);
  const i0 = F.p(sA, sg > 0 ? lo : hi), i1 = F.p(sB, sg > 0 ? lo : hi);
  ctx.seg(i0[0], i0[1], i1[0], i1[1], 0, PLAT + 1.0, 0.1);
}

// ------------------------------------------------------------------ ground station
function groundStation(city, ctx, l, st) {
  const mb = ctx.mb, sb = ctx.sb;
  const F = new LF(st.x, st.z, st.dirx, st.dirz);
  const PH = 0.95, A = 42;
  const p0 = 3.75, p1 = 7.6;
  // The streets that cross the line within the length of a station keep their way: the platform
  // is in pieces between them, each with a ramp down at both ends (and room for the crossing's
  // signals beside the road).
  const pieces = (sg) => {
    const E = A + 6.5, out = [];
    const road = (a) => { for (const o of [p0, 5, 6.3, p1]) { const [x, z] = F.p(a, sg * o); if (inGrid(city, x, z, 0.3) || crossRoadSD(city, x, z) < 0.3) return true; } return false; };
    let u = null;
    const add = (a, b) => {
      if (a > -E) a += 2.2;
      if (b < E) b -= 2.2;
      if (b - a < 15) return;
      const r0 = a > -E ? 4.2 : 6.5, r1 = b < E ? 4.2 : 6.5;
      out.push({ a0: a + r0, a1: b - r1, r0, r1 });
    };
    for (let a = -E; a <= E + 1e-6; a += 0.25) { const f = !road(a); if (f && u === null) u = a; if (!f && u !== null) { add(u, a - 0.25); u = null; } }
    if (u !== null) add(u, E);
    return out;
  };
  const box = (a0, y0, o0, a1, y1, o1, col = true) => { F.use(mb).box(a0, y0, o0, a1, y1, o1); mb.reset(); if (col) F.col(ctx, a0, y0, o0, a1, y1, o1); };
  // which side has room for the station building, and how wide it can be there (no house stands
  // within 10 m of the middle: layout.js clearRails)
  const front = (sg) => {
    let best = [0, 0], u = null;
    for (let a = -10; a <= 10.01; a += 0.5) {
      let ok = a < 10;
      for (let o = p1; ok && o <= p1 + 11; o += 1.7) { const [x, z] = F.p(a, sg * o); if (groundKind(city, x, z) === 'road' || groundKind(city, x, z) === 'water' || groundKind(city, x, z) === 'sea') ok = false; }
      if (ok && u === null) u = a;
      if (!ok && u !== null) { if (a - 0.5 - u > best[1] - best[0]) best = [u, a - 0.5]; u = null; }
    }
    return best;
  };
  const fr = { 1: front(1), '-1': front(-1) }, bs = fr[1][1] - fr[1][0] >= fr[-1][1] - fr[-1][0] ? 1 : -1;
  for (const sg of [-1, 1]) {
    const o0 = sg > 0 ? p0 : -p1, o1 = sg > 0 ? p1 : -p0;
    const runs = pieces(sg), on = (a, m = 1) => runs.some((q) => a > q.a0 + m && a < q.a1 - m);
    // positions along the platform: those that lie on a piece of it, else its middle
    const spots = (list, m) => { const k = list.filter((a) => on(a, m)); if (k.length || !runs.length) return k; const q = runs.reduce((p, n) => (n.a1 - n.a0 > p.a1 - p.a0 ? n : p)); return [(q.a0 + q.a1) / 2]; };
    for (const { a0, a1, r0, r1 } of runs) {
    // platform body (with a coping edge) and its colliders
    mb.reset().mat(L.CONCRETE).hex('#bcb8b0');
    box(a0, 0, o0, a1, PH, o1, false);
    F.col(ctx, a0, 0, o0, a1, PH, o1);
    // (square at the ends too)
    for (const [e, d] of [[a0, 1], [a1, -1]]) for (let k = 0; k < 4; k++) { const q0 = F.p(e + d * (0.3 + k * 0.55), o0 + 0.3), q1 = F.p(e + d * (0.3 + k * 0.55), o1 - 0.3); ctx.seg(q0[0], q0[1], q1[0], q1[1], 0, PH, 0.3); }
    F.use(mb).mat(L.PLAZA, 0, F_GROUND).hex('#cfccc4').box(a0, PH, o0, a1, PH + 0.02, o1, { sides: 0 });
    mb.mat(L.TACTILE).hex('#f0c419').box(a0, PH + 0.02, sg > 0 ? p0 + 0.5 : -p0 - 0.8, a1, PH + 0.03, sg > 0 ? p0 + 0.8 : -p0 - 0.5, { sides: 0 });
    mb.mat(L.WHITE).hex('#f0f0ee').box(a0, PH + 0.02, sg > 0 ? p0 : -p0 - 0.15, a1, PH + 0.03, sg > 0 ? p0 + 0.15 : -p0, { sides: 0 });
    mb.reset();
    // ramps at both ends down to the track crossing / the street
    for (const end of [-1, 1]) {
      const aE = end > 0 ? a1 : a0, aR = end > 0 ? a1 + r1 : a0 - r0, RL = end > 0 ? r1 : r0;
      F.use(mb).mat(L.CONCRETE).hex('#c4c0b8');
      const [ia, ib] = end > 0 ? [aE, aR] : [aR, aE];
      const ya = end > 0 ? PH : CURB, yb = end > 0 ? CURB : PH;
      mb.quad(ia, ya, o1, ib, yb, o1, ib, yb, o0, ia, ya, o0);
      mb.quad(ia, 0, o0, ib, 0, o0, ib, yb, o0, ia, ya, o0);
      mb.quad(ib, 0, o1, ia, 0, o1, ia, ya, o1, ib, yb, o1);
      mb.reset();
      const steps = 8;
      for (let k = 0; k < steps; k++) {
        const t = (k + 0.5) / steps;
        const a = aE + (aR - aE) * t, y = PH + (CURB - PH) * t;
        const e0 = F.p(a, o0 + 0.2), e1 = F.p(a, o1 - 0.2);
        ctx.seg(e0[0], e0[1], e1[0], e1[1], 0, y, RL / steps / 2 + 0.05);
      }
    }
    // fence along the back of the platform
    mb.reset().mat(L.METAL).hex('#8a9096');
    const fo = sg > 0 ? p1 - 0.06 : -p1 + 0.06;
    F.use(mb);
    mb.box(a0, PH + 1.05, fo - 0.04, a1, PH + 1.12, fo + 0.04, { bottom: true });
    for (let k = 0, n = Math.max(1, Math.round((a1 - a0) / 2.5)); k <= n; k++) { const a = a0 + 0.04 + ((a1 - a0 - 0.08) * k) / n; mb.box(a - 0.04, PH, fo - 0.04, a + 0.04, PH + 1.12, fo + 0.04); }
    mb.reset();
    const f0 = F.p(a0, fo), f1 = F.p(a1, fo);
    ctx.seg(f0[0], f0[1], f1[0], f1[1], PH, PH + 1.12, 0.08);
    // canopy over the middle of the platform
    mb.mat(L.METAL).hex('#7a8288');
    const c0 = Math.max(-20, a0 + 0.5), c1 = Math.min(20, a1 - 0.5);
    if (c1 - c0 < 6) continue;
    for (let k = 0, n = Math.max(1, Math.round((c1 - c0 - 4) / 9)); k <= n; k++) { const a = c0 + 2 + ((c1 - c0 - 4) * k) / n; box(a - 0.12, PH, sg * (p1 - 0.8) - 0.12, a + 0.12, PH + 3.1, sg * (p1 - 0.8) + 0.12); }
    F.use(mb).mat(L.ROOF_METAL).hex('#8e969c').box(c0, PH + 3.1, sg > 0 ? p0 + 0.2 : -p1 - 0.3, c1, PH + 3.3, sg > 0 ? p1 + 0.3 : -p0 - 0.2, { bottom: true });
    mb.mat(L.PAINT, 0.32, F_ALWAYS).hex('#dfe3e6').box(c0 + 0.1, PH + 3.07, sg > 0 ? p0 + 0.3 : -p1 - 0.2, c1 - 0.1, PH + 3.09, sg > 0 ? p1 + 0.2 : -p0 - 0.3, { sides: 0, top: false, bottom: true });
    mb.mat(L.PAINT).hex(l.color).box(c0, PH + 2.95, sg > 0 ? p0 + 0.2 : -p0 - 0.28, c1, PH + 3.1, sg > 0 ? p0 + 0.28 : -p0 - 0.2, { bottom: true });
    mb.reset();
    }
    const roofed = runs.map((q) => ({ a0: Math.max(-20, q.a0 + 0.5), a1: Math.min(20, q.a1 - 0.5) })).filter((q) => q.a1 - q.a0 >= 6);
    const under = (a, m) => roofed.some((q) => a > q.a0 + m && a < q.a1 - m);
    // (a lamp, a board under each piece of roof at least)
    const hung = (list, m) => { const k = list.filter((a) => under(a, m)); for (const q of roofed) if (!k.some((a) => a > q.a0 && a < q.a1)) k.push((q.a0 + q.a1) / 2); return k; };
    for (const a of hung([-12, 0, 12], 1.4)) {
      F.use(mb).mat(L.WHITE, 1.5, 0, 0.05).hex('#f4f8ff').box(a - 1.2, PH + 3.02, sg * (p0 + 1.6) - 0.08, a + 1.2, PH + 3.08, sg * (p0 + 1.6) + 0.08, { bottom: true });
      mb.reset();
      F.light(ctx, a, PH + 2.9, sg * (p0 + 1.6), lin('#eef4ff'), 1.6, 9, 0.05, { pool: 3.5, groundY: PH + 0.02, halo: 0.35, haloI: 0.4 });
    }
    const e = SIGN_BY_KEY['station_' + st.id];
    if (e) for (const a of hung([-10, 10], 1.6)) {
      sb.at(F.ox, 0, F.oz, F.yaw).mat(0, 1.6, 0, 0.05).white();
      boardFaces(sb, city, st, F, a, PH + 2.05, sg * (p0 + 0.9), sg, e, mb, PH + 3.1);
      sb.reset();
    }
    // exit signs over both ends of the platform, toward the ramps
    const ex = SIGN_BY_KEY.exitsign;
    if (ex) for (const end of [-1, 1]) {
      const q = runs[end > 0 ? runs.length - 1 : 0];
      if (!q) continue;
      const a = end > 0 ? q.a1 - 5 : q.a0 + 5, o = sg * (p0 + 1.9);
      sb.at(F.ox, 0, F.oz, F.yaw).mat(0, 1.4, 0, 0.05).white();
      sb.sign(a, PH + 2.35, o, 1.1, 1.1 / ex.aspect, end > 0 ? -Math.PI / 2 : Math.PI / 2, ex, true);
      sb.reset();
      F.use(mb).mat(L.METAL).hex('#555');
      const y1 = PH + 2.35 + 1.1 / ex.aspect;
      if (under(a, 0.3)) for (const d of [-0.45, 0.45]) mb.box(a - 0.015, y1, o + d - 0.015, a + 0.015, PH + 3.1, o + d + 0.015);
      // (past the end of the roof: on a frame of its own)
      else { for (const d of [-0.62, 0.62]) mb.box(a - 0.04, PH, o + d - 0.04, a + 0.04, y1 + 0.12, o + d + 0.04); mb.box(a - 0.035, y1 + 0.02, o - 0.6, a + 0.035, y1 + 0.1, o + 0.6, { bottom: true }); for (const d of [-0.45, 0.45]) mb.box(a - 0.015, y1 - 0.02, o + d - 0.015, a + 0.015, y1 + 0.03, o + d + 0.015); const q = [F.p(a, o - 0.62), F.p(a, o + 0.62)]; for (const p of q) ctx.seg(p[0], p[1], p[0], p[1], PH, y1, 0.05); }
      mb.reset();
    }
    mb.mat(L.WOOD).hex('#8a6a4a');
    for (const a of spots([-8, 8], 1.6)) box(a - 1.1, PH, sg * (p1 - 0.9) - 0.22, a + 1.1, PH + 0.45, sg * (p1 - 0.9) + 0.22);
  }
  // walkway across the tracks at one end (station crossing)
  {
    const aW = -A - 3.2;
    if (![-p0, 0, p0].some((o) => { const [x, z] = F.p(aW, o); return inGrid(city, x, z, 1.8) || crossRoadSD(city, x, z) < 1.8; })) F.use(mb).mat(L.ASPHALT_LIGHT, 0, F_GROUND).hex('#6a6a68').box(aW - 1.5, 0.3, -p0, aW + 1.5, 0.4, p0, { sides: 0 });
    mb.reset();
  }
  // station building on the freer side
  {
    const o0 = bs * (p1 + 0.6), o1 = bs * (p1 + 8.2);
    const lo = Math.min(o0, o1), hi = Math.max(o0, o1);
    const bm = (fr[bs][0] + fr[bs][1]) / 2, bw = Math.min(9, (fr[bs][1] - fr[bs][0]) / 2 - 0.4);
    if (bw < 3.5) return;
    mb.reset().mat(L.F_TILE_BEIGE).hex('#ffffff');
    F.use(mb).box(bm - bw, 0, lo, bm + bw, 7.2, hi, { tile: 3.4, top: false });
    mb.mat(L.ROOF_CONCRETE).hex('#c8c4bc').box(bm - bw - 0.3, 7.2, lo - 0.3, bm + bw + 0.3, 7.5, hi + 0.3, { bottom: true });
    const gw = Math.min(5, bw - 1.2);
    // glazed entrance and a canopy towards the street
    const of = bs > 0 ? hi + 0.02 : lo - 0.02;
    mb.mat(L.G_LOBBY, 1.2, 0, 0.6).hex('#ffffff').box(bm - gw, 0.14, Math.min(of, of + bs * 0.04), bm + gw, 3.2, Math.max(of, of + bs * 0.04));
    mb.mat(L.PAINT).hex(l.color).box(bm - gw - 1, 3.4, Math.min(of, of + bs * 2.4), bm + gw + 1, 3.7, Math.max(of, of + bs * 2.4), { bottom: true });
    mb.reset();
    F.col(ctx, bm - bw, 0, lo, bm + bw, 7.5, hi);
    const big = SIGN_BY_KEY['stationbig_' + st.id];
    if (big) {
      sb.at(F.ox, 0, F.oz, F.yaw).mat(0, 2.0, F_ALWAYS, 0).white();
      const w = Math.min(9, bw * 2 - 0.8);
      sb.sign(bm, 4.4, bs > 0 ? hi + 0.05 : lo - 0.05, w, w / big.aspect, bs > 0 ? 0 : Math.PI, big, false);
      sb.reset();
    }
    F.light(ctx, bm, 3.2, bs * (p1 + 10.4), lin('#fff0d8'), 1.6, 9, 0.05, { pool: 4, halo: 0.3, haloI: 0.3 });
  }
}

// a station nameboard hung across the platform edge: one face each way, each with the
// neighbouring stations on the sides where they lie
// (mb, top: the board itself and the two rods it hangs by from the roof)
function boardFaces(sb, city, st, F, a, y, o, sg, fallback, mb, top) {
  F.use(mb).mat(L.METAL).hex('#3a3e44').box(a - 1.23, y - 0.03, o - 0.04, a + 1.23, y + 0.69, o + 0.04, { bottom: true });
  for (const d of [-0.9, 0.9]) mb.box(a + d - 0.018, y + 0.69, o - 0.018, a + d + 0.018, top, o + 0.018);
  mb.reset();
  for (const yl of [sg > 0 ? Math.PI : 0, sg > 0 ? 0 : Math.PI]) {
    const ra = Math.cos(yl);
    const e = SIGN_BY_KEY[boardKey(city.transit, st, F.dx * ra, F.dz * ra)] || fallback;
    sb.sign(a, y, o + (yl ? -0.045 : 0.045), 2.4, 0.66, yl, e, false);
  }
}

// ------------------------------------------------------------------ level crossings, fences
// Where the gear of a crossing stands: beside the tracks at offset o, just short of the road at
// track position s (dir 1: the road lies ahead). A road that crosses at an angle reaches
// further back beside the tracks than on them: the nearest free spot, a little further along or
// out. Where two roads lie so close that there is none, it stays between them, or goes if that
// is out on the carriageway.
function gearAt(city, l, s, dir, o) {
  const sg = Math.sign(o), D = [[0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]];
  const taken = (q) => D.some(([u, v]) => inRoad(city, q[0] + u, q[1] + v));
  let best = null;
  for (let a = 1.2; a < 9; a += 0.2) {
    const p = at(l, s - dir * a), F = new LF(p.x, p.z, p.dx, p.dz);
    for (let e = 0; e <= 1.21; e += 0.4) {
      const c = a + e * 1.5, oo = o + sg * e;
      if (best && best.c <= c) break;
      if (!taken(F.p(0, oo)) && !taken(F.p(0, oo + sg * 0.6))) { best = { p, F, a, o: oo, c }; break; }
    }
  }
  if (best) return best;
  const p = at(l, s - dir * 1.2), F = new LF(p.x, p.z, p.dx, p.dz), q = F.p(0, o);
  return inRoad(city, q[0], q[1]) ? null : { p, F, a: 1.2, o };
}
function crossings(city, ctx, l, stations) {
  const mb = ctx.mb;
  const H = l.half, step = 1;
  // walk the line, find where it runs through street carriageways
  const runs = [];
  let cur = null;
  for (let s = 0; s <= l.total; s += step) {
    const p = at(l, s);
    const g = inRoad(city, p.x, p.z);
    if (g && !cur) cur = { s0: s };
    if (!g && cur) { cur.s1 = s - step; runs.push(cur); cur = null; }
  }
  const inSt = (s) => stations.some((q) => s > q.a0 - 4 && s < q.a1 + 4);
  for (const r of runs) {
    if (r.s1 - r.s0 < 3) continue;
    const span = r.s1 - r.s0 + 2.4;
    for (const [s, dir] of [[r.s0, 1], [r.s1, -1]]) {
      const g = gearAt(city, l, s, dir, dir * (H + 0.9));
      if (!g) continue;
      const { F, o } = g, [x, z] = F.p(0, o);
      if (city.waterSD(x, z) < 1 || city.coastSD(x, z) < 1) continue;
      crossingGear(ctx, F, o, dir, Math.min(span / 2 + 0.5, 7.5));
    }
  }
  // corridor fence: chain-link along both sides, open at crossings, stations, bridges and the yard
  const fenceOK = (s, o) => {
    const p = at(l, s); const F = new LF(p.x, p.z, p.dx, p.dz);
    const [x, z] = F.p(0, o);
    if (inGrid(city, x, z, 2.5) || inSt(s) || crossRoadSD(city, x, z, 8, true) < 0.3) return false;
    // (right up to the bridge over a river: it closes the river path off from the tracks)
    if (city.waterSD(x, z) < 0.45 || city.coastSD(x, z) < 6) return false;
    if (l.yard && p.z > l.yard.z0 - 10 && p.z < l.yard.z1 + 10) return false;
    return true;
  };
  const way = city.geo.ways.find((w) => w.line === l && w.kind === 'rail');
  const fo = H + (way ? way.sw : 1.2) - 0.15;
  const segL = 6;
  mb.reset();
  for (const side of [-1, 1]) {
    // panels of up to 6 m over every stretch where a fence can stand
    const panels = [];
    for (let s = 0, s0 = -1; s <= l.total; s += 0.5) {
      const ok = s < l.total - 0.5 && fenceOK(s, side * fo);
      if (ok && s0 < 0) s0 = s;
      if (!ok && s0 >= 0) { const len = s - 0.5 - s0, n = Math.ceil(len / segL); if (len >= 1) for (let k = 0; k < n; k++) panels.push([s0 + (len * k) / n, s0 + (len * (k + 1)) / n]); s0 = -1; }
    }
    for (const [sa, sb] of panels) {
      const pa = at(l, sa), pb = at(l, sb), segL = sb - sa;
      const a = [pa.x - pa.dz * side * fo, pa.z + pa.dx * side * fo], b = [pb.x - pb.dz * side * fo, pb.z + pb.dx * side * fo];
      mb.mat(L.CHAINLINK, 0, F_CUTOUT).hex('#c0c6c8');
      mb.quad(a[0], 0.1, a[1], b[0], 0.1, b[1], b[0], 1.6, b[1], a[0], 1.6, a[1], 0, 0, segL / 1.2, 1.25);
      mb.quad(b[0], 0.1, b[1], a[0], 0.1, a[1], a[0], 1.6, a[1], b[0], 1.6, b[1], 0, 0, segL / 1.2, 1.25);
      mb.mat(L.METAL).hex('#7a8084').cyl(a[0], 0, a[1], 0.04, 0.04, 1.65, 5, 1);
      mb.beam(a[0], 1.6, a[1], b[0], 1.6, b[1], 0.04, 0.04);
      ctx.seg(a[0], a[1], b[0], b[1], 0, 1.65, 0.06);
    }
  }
  mb.reset();
}

// signal post with crossbuck and lamps, warning sign, and a barrier (raised)
function crossingGear(ctx, F, o, dir, arm) {
  const mb = ctx.mb;
  const sg = Math.sign(o);
  // the signal post
  F.use(mb).mat(L.PAINT).hex('#1a1a1a');
  for (let k = 0; k < 6; k++) mb.hex(k % 2 ? '#e8c020' : '#1a1a1a').cyl(0, k * 0.5, o, 0.07, 0.07, 0.5, 6, 0);
  mb.hex('#333').cyl(0, 3.0, o, 0.06, 0.06, 0.8, 6, 1);
  // crossbuck (yellow and black X) facing along the road (± along the line)
  for (const f of [-1, 1]) {
    const a = f * 0.09;
    mb.hex('#f0c419');
    mb.quad(a, 3.0, o - 0.55, a, 3.1, o - 0.62, a, 3.72, o + 0.55, a, 3.62, o + 0.62);
    mb.quad(a, 3.62, o - 0.62, a, 3.72, o - 0.55, a, 3.1, o + 0.62, a, 3.0, o + 0.55);
    if (f < 0) { mb.quad(a, 3.62, o + 0.62, a, 3.72, o + 0.55, a, 3.1, o - 0.62, a, 3.0, o - 0.55); mb.quad(a, 3.0, o + 0.55, a, 3.1, o + 0.62, a, 3.72, o - 0.55, a, 3.62, o - 0.62); }
    // twin red lamps with hoods
    for (const d of [-0.32, 0.32]) {
      mb.mat(L.PAINT).hex('#1a1a1a').box(a - 0.06, 2.55, o + d - 0.16, a + 0.06, 2.87, o + d + 0.16);
      mb.mat(L.WHITE, 0.5, 0, 0).hex('#a02018').box(f > 0 ? a + 0.06 : a - 0.08, 2.6, o + d - 0.12, f > 0 ? a + 0.08 : a - 0.06, 2.82, o + d + 0.12);
      mb.mat(L.PAINT);
    }
  }
  mb.mat(L.PAINT).hex('#1a1a1a').box(-0.05, 2.65, o - 0.32, 0.05, 2.75, o + 0.32);
  // the barrier machine and its arm, standing up
  const ob = o + sg * 0.6;
  mb.mat(L.PAINT).hex('#d8d0b0').box(-0.25, 0, ob - 0.2, 0.25, 1.1, ob + 0.2);
  mb.mat(L.PAINT);
  // (the striped arm itself moves: the transit system raises and lowers it with the trains)
  void arm;
  mb.reset();
  const [x, z] = F.p(0, o), [bx, bz] = F.p(0, ob);
  ctx.box(x - 0.12, 0, z - 0.12, x + 0.12, 3.8, z + 0.12);
  ctx.box(bx - 0.25, 0, bz - 0.25, bx + 0.25, 1.1, bz + 0.25);
  void dir;
}

// The level crossings of the ground lines, for the transit system: where each crossing is
// (the middle of the run through the street) and its two sets of gear, the barrier arm's pivot
// in a frame along the line and the way it comes down across the carriageway.
export function crossingSites(city) {
  if (city._xings) return city._xings;
  const out = [];
  for (const l of city.lines) {
    if (l.kind === 'elevated') continue;
    const runs = [];
    let cur = null;
    for (let s = 0; s <= l.total; s += 1) {
      const p = at(l, s), g = inRoad(city, p.x, p.z);
      if (g && !cur) cur = { s0: s };
      if (!g && cur) { cur.s1 = s - 1; runs.push(cur); cur = null; }
    }
    for (const r of runs) {
      if (r.s1 - r.s0 < 3) continue;
      const pm = at(l, (r.s0 + r.s1) / 2);
      const span = r.s1 - r.s0 + 2.4;
      const X = { line: l, x: pm.x, z: pm.z, dx: pm.dx, dz: pm.dz, span, gears: [] };
      for (const [s, dir] of [[r.s0, 1], [r.s1, -1]]) {
        const at0 = gearAt(city, l, s, dir, dir * (l.half + 0.9));
        if (!at0) continue;
        const { p, F, a, o } = at0;
        const [x, z] = F.p(0, o);
        if (city.waterSD(x, z) < 1 || city.coastSD(x, z) < 1) continue;
        const ob = o + Math.sign(o) * 0.6, [bx, bz] = F.p(0, ob);
        X.gears.push({ yaw: F.yaw, px: p.x, pz: p.z, o, ob, dir, arm: Math.min(Math.min(span / 2 + 0.5, 7.5) + a - 1.2, 10), x, z, bx, bz, y: city.terrain.liftS(bx, 0, bz) });
      }
      if (X.gears.length) out.push(X);
    }
  }
  return (city._xings = out);
}

// ------------------------------------------------------------------ covered ways
// One cut-and-cover box per ground line where it runs longest between streets, clear of the
// stations and the water: the trains run through it, dark but for its wall lamps, and a
// planted deck on top. (The ground lines stay level: the box is built over the corridor.)
export function tunnelSites(city) {
  if (city._tunnels) return city._tunnels;
  const out = [];
  for (const l of city.lines) {
    if (l.kind === 'elevated') continue;
    const way = city.geo.ways.find((w) => w.line === l);
    const half = way ? way.w / 2 + (way.sw || 0) : l.half + 1;
    const yardW = city.geo.ways.find((w) => w.kind === 'yard');
    const good = (s) => {
      if (l.stations.some((st) => Math.abs(st.s - s) < 62)) return false;
      const p = at(l, s);
      if (yardW && yardW.pts.some((q) => Math.abs(q[0] - p.x) + Math.abs(q[1] - p.z) < 60)) return false;
      for (const o of [-half - 3, 0, half + 3]) {
        const x = p.x - p.dz * o, z = p.z + p.dx * o;
        if (inGrid(city, x, z, 4) || city.waterSD(x, z) < 6 || city.coastSD(x, z) < 8) return false;
      }
      return true;
    };
    let best = null, run = null;
    for (let s = 40; s <= l.total - 40; s += 2) {
      if (good(s)) { if (!run) run = { s0: s }; run.s1 = s; }
      else if (run) { if (!best || run.s1 - run.s0 > best.s1 - best.s0) best = run; run = null; }
    }
    if (run && (!best || run.s1 - run.s0 > best.s1 - best.s0)) best = run;
    if (!best || best.s1 - best.s0 < 52) continue;
    const len = Math.min(120, best.s1 - best.s0 - 10), mid = (best.s0 + best.s1) / 2;
    out.push({ line: l, s0: mid - len / 2, s1: mid + len / 2, half, name: TUNNEL_NAMES[out.length % TUNNEL_NAMES.length] });
  }
  return (city._tunnels = out);
}
const TUNNEL_NAMES = ['北町', '桜丘', '緑坂', '旭台'];

function coveredWay(city, ctx, l, t) {
  const mb = ctx.mb, H = t.half, Wt = 0.55, ROOF = 6.6, TOP = 7.3, STEP = 3;
  const n = Math.max(2, Math.ceil((t.s1 - t.s0) / STEP));
  // walls and roof, segment by segment along the line (overlapping a little on the curves)
  for (let i = 0; i < n; i++) {
    const sa = t.s0 + (t.s1 - t.s0) * i / n, sb = t.s0 + (t.s1 - t.s0) * (i + 1) / n;
    const p = at(l, (sa + sb) / 2), F = new LF(p.x, p.z, p.dx, p.dz), h = (sb - sa) / 2 + 0.06;
    F.use(mb);
    // inside: dark, sooty concrete
    mb.mat(L.CONCRETE, 0, 0, 0.16).hex('#6a6862');
    mb.box(-h, 0, H - Wt, h, ROOF, H - Wt + 0.02, { sides: 1 | 4, top: false });
    mb.box(-h, 0, -H + Wt - 0.02, h, ROOF, -H + Wt, { sides: 1 | 4, top: false });
    mb.box(-h, ROOF - 0.02, -H + Wt, h, ROOF, H - Wt, { sides: 0, top: false, bottom: true });
    // outside: the walls, the deck edge and the planted top with its railing
    mb.mat(L.CONCRETE).hex('#a8a49c');
    mb.box(-h, 0, H - Wt + 0.02, h, TOP, H, { sides: 1 | 4, top: false });
    mb.box(-h, 0, -H, h, TOP, -H + Wt - 0.02, { sides: 1 | 4, top: false });
    mb.box(-h, TOP - 0.05, -H, h, TOP + 0.12, -H + 0.3); mb.box(-h, TOP - 0.05, H - 0.3, h, TOP + 0.12, H);
    mb.mat(L.GRASS, 0, F_GROUND).hex('#6a8a4a').box(-h, TOP - 0.02, -H + 0.3, h, TOP, H - 0.3, { sides: 0 });
    mb.mat(L.METAL).hex('#6a7076');
    for (const o of [-H + 0.15, H - 0.15]) mb.box(-h, TOP + 1.0, o - 0.03, h, TOP + 1.06, o + 0.03);
    if (i % 2 === 0) for (const o of [-H + 0.15, H - 0.15]) mb.box(-0.03, TOP, o - 0.03, 0.03, TOP + 1.06, o + 0.03);
    // the wall lamps, warm, every other segment on alternate sides
    if (i % 2 === 1) {
      mb.mat(L.WHITE, 1.8, F_ALWAYS).hex('#ffc070');
      const o = (i % 4 === 1 ? 1 : -1) * (H - Wt - 0.02);
      mb.box(-0.35, 4.3, o - 0.09, 0.35, 4.45, o + 0.09, { bottom: true });
    }
    mb.reset();
    F.col(ctx, -h, 0, H - Wt, h, TOP, H);
    F.col(ctx, -h, 0, -H, h, TOP, -H + Wt);
    F.col(ctx, -h, ROOF, -H + Wt, h, TOP, H - Wt);
  }
  // the portals: a headwall round the opening, the line's colour band and a name plate
  for (const [sp, dir] of [[t.s0, -1], [t.s1, 1]]) {
    const p = at(l, sp), F = new LF(p.x, p.z, p.dx, p.dz);
    const a0 = dir > 0 ? 0 : -0.7, a1 = dir > 0 ? 0.7 : 0, W2 = H + 1.6;
    F.use(mb).mat(L.CONCRETE).hex('#b4b0a8');
    mb.box(a0, 0, H - Wt, a1, TOP + 0.6, W2); mb.box(a0, 0, -W2, a1, TOP + 0.6, -H + Wt);
    mb.box(a0, ROOF, -H + Wt, a1, TOP + 0.6, H - Wt);
    mb.mat(L.PAINT).hex(l.color || '#8a8a8a').box(dir > 0 ? a1 : a0 - 0.01, ROOF + 0.25, -H + Wt, dir > 0 ? a1 + 0.01 : a0, ROOF + 0.45, H - Wt, { sides: dir > 0 ? 2 : 8 });
    mb.mat(L.PAINT).hex('#2a3a4a').box(dir > 0 ? a1 : a0 - 0.02, ROOF + 0.6, -1.3, dir > 0 ? a1 + 0.02 : a0, ROOF + 1.15, 1.3);
    mb.reset();
    F.col(ctx, a0, 0, H - Wt, a1, TOP + 0.6, W2);
    F.col(ctx, a0, 0, -W2, a1, TOP + 0.6, -H + Wt);
  }
}

// ------------------------------------------------------------------ freight yard
function yard(city, ctx, l) {
  const mb = ctx.mb, rng = new RNG(8181);
  const way = city.geo.ways.find((w) => w.kind === 'yard');
  if (!way) return;
  const pts = way.pts;
  const line = { pts, s: arcOf(pts) };
  line.total = line.s[line.s.length - 1];
  const hw = way.w / 2;
  const tracks = way.tracks.map((t) => way.offset + t);
  const YR = 0.37;
  const cols = ['#9a3a2a', '#2a5a8a', '#c8a830', '#3a6a4a', '#7a7a78', '#6a4a7a', '#b85a28'];
  for (const tc of tracks) {
    let s = 18 + rng.range(0, 30);
    while (s < line.total - 30) {
      const n = rng.int(3, 9);
      const kind = rng.pick(['cont', 'cont', 'cont', 'tank', 'hopper']);
      const loco = rng.chance(0.35);
      for (let k = 0; k < n + (loco ? 1 : 0) && s < line.total - 22; k++) {
        const isLoco = loco && k === 0;
        const len = isLoco ? 16 : kind === 'cont' ? 20 : kind === 'tank' ? 13.5 : 14;
        // (never on a street that crosses the yard: the train is parted there)
        let clear = true;
        for (let d = -2.5; d <= len + 2.5 && clear; d += 1.5) { const q = at(line, s + d); if (railLift(city, q.x - q.dz * tc, q.z + q.dx * tc, q.dx, q.dz) < 0.369) clear = false; }
        if (!clear) { s += 3; k--; continue; }
        const p = at(line, s + len / 2);
        const F = new LF(p.x - p.dz * tc, p.z + p.dx * tc, p.dx, p.dz);
        wagon(ctx, F, isLoco ? 'loco' : kind, len, YR, rng, cols);
        s += len + 1.1;
      }
      s += rng.range(25, 90);
    }
  }
  // floodlight masts along the yard edge
  for (const f of [0.15, 0.5, 0.85]) {
    const p = at(line, line.total * f);
    const o = way.offset - hw + 0.7;   // (on the far side of the sidings)
    let x = p.x - p.dz * o, z = p.z + p.dx * o;
    for (let k = 0; k < 40 && city.chunkAt(x, z)?.roads.some((r) => x > r.x0 - 2 && x < r.x1 + 2 && z > r.z0 - 2 && z < r.z1 + 2); k++) { x += p.dx; z += p.dz; }
    mb.reset().mat(L.METAL).hex('#7a8088').cyl(x, 0, z, 0.35, 0.22, 24, 8, 1);
    mb.box(x - 1.6, 24, z - 0.5, x + 1.6, 25.2, z + 0.5);
    mb.mat(L.WHITE, 2.0, 0, 0.05).hex('#fff4e0').box(x - 1.5, 23.9, z - 0.45, x + 1.5, 24.0, z + 0.45, { bottom: true, top: false });
    mb.reset();
    ctx.box(x - 0.35, 0, z - 0.35, x + 0.35, 24, z + 0.35);
    ctx.light(x - p.dz * 10, 23, z + p.dx * 10, lin('#ffe8c0'), 3.0, 40, 0.05, { pool: 22, halo: 1.2, haloI: 0.6 });
  }
  mb.reset();
}

function wagon(ctx, F, kind, len, YR, rng, cols) {
  const mb = ctx.mb;
  const h = len / 2;
  F.use(mb);
  // bogies and wheels, frame
  mb.mat(L.METAL).hex('#2a2a2a');
  for (const b of [-h + 2.2, h - 2.2]) {
    mb.box(b - 1.3, YR + 0.1, -1.0, b + 1.3, YR + 0.75, 1.0);
    for (const w of [-0.9, 0.9]) for (const s of [-0.72, 0.72]) mb.zcyl(b + w, YR + 0.43, s - 0.06, s + 0.06, 0.43, 12);   // (on the rails)
  }
  mb.hex('#3a3a3a').box(-h, YR + 0.75, -1.3, h, YR + 1.15, 1.3);
  const deck = YR + 1.15;
  let top = deck;
  if (kind === 'cont') {
    // 12 ft containers (three or five) or one long box
    const c0 = rng.pick(cols);
    if (rng.chance(0.25)) {
      mb.mat(L.CORRUGATED).hex(c0).box(-h + 0.8, deck, -1.25, h - 0.8, deck + 2.6, 1.25, { tile: 2 });
      top = deck + 2.6;
    } else {
      const nC = len > 18 ? 5 : 3, cl = (len - 1.2) / nC;
      for (let k = 0; k < nC; k++) {
        if (rng.chance(0.18)) continue;
        const a = -h + 0.6 + k * cl;
        mb.mat(L.CORRUGATED).hex(rng.chance(0.6) ? c0 : rng.pick(cols)).box(a + 0.08, deck, -1.22, a + cl - 0.08, deck + 2.5, 1.22, { tile: 2 });
        mb.mat(L.METAL).hex('#d8d8d4').box(a + cl - 0.1, deck + 0.3, -0.5, a + cl - 0.07, deck + 2.2, 0.5);
      }
      top = deck + 2.5;
    }
  } else if (kind === 'tank') {
    const c = rng.pick(['#2a2a2a', '#6a6a68', '#3a4a5a']);
    mb.mat(L.METAL).hex(c);
    mb.at(F.ox, 0, F.oz, F.yaw + Math.PI / 2);
    // cylinder lying along the wagon: build in a rotated frame (local z along)
    mb.reset();
    const steps = 10, R = 1.35, yc = deck + R + 0.1;
    F.use(mb).mat(L.METAL).hex(c);
    for (let k = 0; k < steps; k++) {
      const a0 = (k / steps) * Math.PI * 2, a1 = ((k + 1) / steps) * Math.PI * 2;
      const y0 = yc + Math.sin(a0) * R, z0 = Math.cos(a0) * R, y1 = yc + Math.sin(a1) * R, z1 = Math.cos(a1) * R;
      mb.quad(-h + 0.8, y0, z0, h - 0.8, y0, z0, h - 0.8, y1, z1, -h + 0.8, y1, z1);
      mb.quad(-h + 0.8, y0, z0, -h + 0.8, y1, z1, -h + 0.8, yc, 0, -h + 0.8, yc, 0);
      mb.quad(h - 0.8, y1, z1, h - 0.8, y0, z0, h - 0.8, yc, 0, h - 0.8, yc, 0);
    }
    mb.mat(L.METAL).hex('#8a8a88').cyl(0, yc + R - 0.1, 0, 0.45, 0.45, 0.35, 8, 1);
    // (the saddles it lies in)
    for (const a of [-h + 2.2, h - 2.2]) mb.box(a - 0.25, deck - 0.02, -1.05, a + 0.25, deck + 0.55, 1.05);
    mb.box(-h + 0.6, deck, -1.45, h - 0.6, deck + 0.08, -1.3).box(-h + 0.6, deck, 1.3, h - 0.6, deck + 0.08, 1.45);
    top = yc + R;
  } else if (kind === 'hopper') {
    const c = rng.pick(['#7a6a58', '#8a8a84', '#5a6a72']);
    mb.mat(L.METAL).hex(c).box(-h + 0.7, deck + 0.6, -1.4, h - 0.7, deck + 3.2, 1.4);
    for (const s of [-1, 1]) mb.quad(s * (h - 0.7), deck + 0.6, -1.4, s * (h - 2.4), deck - 0.4, -1.0, s * (h - 2.4), deck - 0.4, 1.0, s * (h - 0.7), deck + 0.6, 1.4);
    for (let a = -h + 2; a < h - 1; a += 1.6) mb.hex('#4a4a48').box(a - 0.05, deck + 0.6, -1.45, a + 0.05, deck + 3.2, -1.4).box(a - 0.05, deck + 0.6, 1.4, a + 0.05, deck + 3.2, 1.45);
    top = deck + 3.2;
  } else {
    // diesel locomotive: long hood, cab, roof fans; red with a grey band
    mb.mat(L.PAINT).hex('#b83a2a').box(-h + 0.4, deck, -1.25, h - 4.2, deck + 2.3, 1.25);
    mb.hex('#c8c4bc').box(-h + 0.4, deck + 0.9, -1.27, h - 4.2, deck + 1.2, 1.27);
    mb.hex('#b83a2a').box(h - 4.2, deck, -1.4, h - 0.5, deck + 3.2, 1.4);
    mb.mat(L.F_GLASS_DARK, 0, F_GLASS).hex('#ffffff').box(h - 0.52, deck + 2.0, -1.1, h - 0.48, deck + 2.9, 1.1);
    mb.box(h - 3.6, deck + 2.1, -1.42, h - 1.2, deck + 2.8, 1.42);
    mb.mat(L.METAL).hex('#5a5a58');
    for (let a = -h + 2; a < h - 5; a += 2.6) mb.cyl(a, deck + 2.3, 0, 0.5, 0.5, 0.15, 8, 1);
    mb.mat(L.WHITE, 1.4, 0, 0.1).hex('#fff8e0').box(h - 0.48, deck + 0.6, -0.9, h - 0.45, deck + 0.85, -0.6).box(h - 0.48, deck + 0.6, 0.6, h - 0.45, deck + 0.85, 0.9);
    top = deck + 3.2;
  }
  mb.reset();
  const p = F.p(-h + 1.4, 0), q = F.p(h - 1.4, 0);
  ctx.seg(p[0], p[1], q[0], q[1], 0, top, 1.4);
}

// ------------------------------------------------------------------ subway entrances
// placed on the pavement of a nearby block, at its inner edge (by the building fronts)
export function placeSubwayEntrances(city) {
  const out = [];
  for (const line of city.geo.subways) {
    line.stations.forEach((jp, k) => {
      const t = line.pts[k];
      if (!t) return;
      let best = null;
      for (const blk of city.blocks) {
        if (blk.type !== 'urban') continue;
        if (blk.x1 < t[0] - 90 || blk.x0 > t[0] + 90 || blk.z1 < t[1] - 90 || blk.z0 > t[1] + 90) continue;
        for (const side of ['n', 's', 'w', 'e']) {
          const sw = blk.sw[side];
          if (sw < 3.8) continue;
          const horiz = side === 'n' || side === 's';
          const a0 = (horiz ? blk.x0 : blk.z0) + 12, a1 = (horiz ? blk.x1 : blk.z1) - 12;
          if (a1 - a0 < 8) continue;
          const a = Math.max(a0 + 3.5, Math.min(a1 - 3.5, horiz ? t[0] : t[1]));
          // across: centre 1.25 m in from the inner edge of the pavement
          const inward = side === 'n' || side === 'w' ? 1 : -1;
          const edge = side === 'n' ? blk.z0 : side === 's' ? blk.z1 : side === 'w' ? blk.x0 : blk.x1;
          const c = edge + inward * (sw - 1.3);
          const x = horiz ? a : c, z = horiz ? c : a;
          if (city.blockedAt(x, z, 4)) continue;
          if (out.some((e) => Math.hypot(e.x - x, e.z - z) < 30)) continue;
          if ((city.footbridges || []).some((fb) => Math.hypot(fb.x - x, fb.z - z) < 20)) continue;
          if (city.allStations.some((s) => Math.hypot(s.x - x, s.z - z) < 40)) continue;
          const d = Math.hypot(x - t[0], z - t[1]);
          if (d < 80 && (!best || d < best.d)) best = { d, x, z, horiz, out: -inward, line, k, jp, blk };
        }
      }
      if (best) out.push(best);
    });
  }
  return out;
}

function subwayEntrance(ctx, e) {
  const mb = ctx.mb, sb = ctx.sb;
  // local frame: x along the kerb, z across, +z towards the road
  const F = e.horiz ? new LF(e.x, e.z, 1, 0) : new LF(e.x, e.z, 0, 1);
  // with dir (1,0): +o = (0, 1) world +z; with dir (0,1): +o = (-1, 0) world -x
  const roadSide = e.horiz ? e.out : -e.out;
  const L2 = 3.2, W2 = 1.15, Hc = 2.6;
  const R = roadSide; // +R side faces the road
  F.use(mb);
  // granite parapet walls on the two long sides and the closed end, glass above
  mb.mat(L.STONE_PATH).hex('#8a8880');
  mb.box(-L2, 0, -W2, L2, 1.0, -W2 + 0.18, { tile: 1 });
  mb.box(-L2, 0, W2 - 0.18, L2, 1.0, W2, { tile: 1 });
  mb.box(-L2, 0, -W2, -L2 + 0.18, 1.0, W2, { tile: 1 });
  mb.mat(L.F_GLASS_SILVER, 0, F_GLASS).hex('#c8d4dc');
  mb.box(-L2, 1.0, -W2 + 0.06, L2 - 0.4, Hc - 0.1, -W2 + 0.1);
  mb.box(-L2, 1.0, W2 - 0.1, L2 - 0.4, Hc - 0.1, W2 - 0.06);
  mb.box(-L2 + 0.06, 1.0, -W2, -L2 + 0.1, Hc - 0.1, W2);
  // posts and the flat roof with a line-colour fascia
  mb.mat(L.METAL).hex('#8a9298');
  for (const a of [-L2, L2 - 0.3]) for (const o of [-W2, W2 - 0.12]) mb.box(a, 1.0, o, a + 0.12, Hc, o + 0.12);
  mb.mat(L.ROOF_METAL).hex('#b8bec4').box(-L2 - 0.2, Hc, -W2 - 0.2, L2 + 0.4, Hc + 0.2, W2 + 0.2, { bottom: true });
  mb.mat(L.PAINT).hex(e.line.color).box(-L2 - 0.22, Hc + 0.02, -W2 - 0.22, L2 + 0.42, Hc + 0.14, W2 + 0.22, { top: false, bottom: false });
  // the stair going down: steps fading into the dark below, a lit wall at the turn
  const n = 9;
  for (let k = 0; k < n; k++) {
    const a1 = L2 - 0.2 - k * 0.62, a0 = a1 - 0.62;
    const v = Math.max(0, 1 - k / (n - 1));
    const g = Math.round(24 + 150 * v * v);
    const col = '#' + [g, g, Math.round(g * 0.97)].map((c) => c.toString(16).padStart(2, '0')).join('');
    mb.mat(L.CONCRETE, 0, F_GROUND).hex(col).box(a0, 0.01, -W2 + 0.18, a1, 0.16, W2 - 0.18, { sides: 0 });
    mb.mat(L.TACTILE).hex(k < 3 ? '#c8a818' : '#3a3420').box(a1 - 0.08, 0.161, -W2 + 0.2, a1, 0.165, W2 - 0.2, { sides: 0 });
  }
  mb.mat(L.WHITE, 0.6, 0, 0).hex('#40444a').box(-L2 + 0.18, 0.16, -W2 + 0.18, -L2 + 0.22, 1.0, W2 - 0.18);
  // a handrail down the middle
  mb.mat(L.METAL).hex('#c0c6cc').beam(L2 - 0.2, 1.0, 0, -L2 + 0.5, 0.95, 0, 0.05, 0.05);
  for (const x of [L2 - 0.3, 0, -L2 + 0.6]) mb.box(x - 0.02, 0.1, -0.02, x + 0.02, 0.99, 0.02);
  // closed: a folding gate across the top of the stair
  closedGate(mb, L2 - 0.1, -W2 + 0.18, W2 - 0.18, 0, 2.1);
  mb.reset();
  // sign box on a pole at the open end, kerb side, and a roundel board on the roof
  const sgn = SIGN_BY_KEY['subway_' + e.line.id + '_' + e.k];
  const px = L2 + 0.6, po = R * (W2 - 0.2);
  F.use(mb).mat(L.METAL).hex('#5a5e62').box(px - 0.05, 0, po - 0.05, px + 0.05, 2.4, po + 0.05);
  mb.mat(L.WHITE).hex('#e8e8e4').box(px - 0.08, 2.4, po - 0.72, px + 0.08, 2.92, po + 0.72);
  mb.reset();
  if (sgn) {
    sb.at(F.ox, 0, F.oz, F.yaw).mat(0, 1.8, 0, 0.05).white();
    sb.sign(px + 0.085, 2.66, po, 1.36, 0.5, Math.PI / 2, sgn, false);
    sb.sign(px - 0.085, 2.66, po, 1.36, 0.5, -Math.PI / 2, sgn, false);
    sb.sign(0, Hc + 0.55, R * (W2 + 0.186), 2.2, 0.82, R > 0 ? 0 : Math.PI, sgn, false);
    sb.reset();
    F.use(mb).mat(L.METAL).hex('#5a5e62').box(-1.1, Hc + 0.2, R * (W2 + 0.15) - 0.03, 1.1, Hc + 0.96, R * (W2 + 0.15) + 0.03);
    mb.reset();
  }
  F.light(ctx, 0, Hc - 0.2, 0, lin('#f0f4ff'), 1.2, 6, 0.05, { pool: 2.5, halo: 0.3, haloI: 0.3 });
  // solid to the player: the whole stair hall up to the gate, and the sign pole
  F.col(ctx, -L2 - 0.1, 0, -W2 - 0.1, L2 - 0.05, Hc + 0.2, W2 + 0.1);
  const [x, z] = F.p(px, po);
  ctx.box(x - 0.1, 0, z - 0.1, x + 0.1, 2.9, z + 0.1);
  void streetLamp; void bench;
}
