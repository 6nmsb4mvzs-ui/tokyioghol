// Road vehicles for the traffic and for driving: low-poly bodies built from a side profile
// (the lower body: bumper to beltline, rear to front) and a greenhouse (the cabin above the
// beltline: windscreen, roof, rear window, side windows between the pillars), plus a load
// bed or a cargo box on the trucks. Local frame: x across (+x is the left of the car), y up,
// z along (front at +z). Japanese cars are right-hand drive: the driver sits at -x.
//
// Every kind comes in two builds: a closed body for the traffic (the windows dark glass, the
// lamps lit at dusk) and an open one for the cars the player can drive (see-through glass, a
// cabin with seats, a dashboard and a steering wheel, a driver's door that opens).
import { MeshBuilder, F_GLASS, F_ALWAYS } from '../../gfx/builder.js';
import { L } from '../../gfx/textures.js';
import { RNG } from '../../core/rng.js';

const GLASS = '#1c242c';
const TRIM = '#26282b';

// ------------------------------------------------------------------ kinds
// prof: [z, top, bottom] of the lower body from the rear to the front; gh: the greenhouse
// (za / za2: the windscreen's foot and head, zc / zc2: the rear window's, yr: the roof,
// inB / inR: how far the cabin sides lean in at the beltline and the roof); win: the side
// windows [z0, z1] (clipped by the slanted pillars); zB: the B pillar (the driver's door runs
// from it to the windscreen pillar); floor / seatH / seatZ: the cabin floor, the seat
// cushion above it and where the driver sits.
export const KINDS = {
  kei: {
    name: 'kei car', hw: 0.74, prof: [[-1.7, 0.95, 0.36], [-1.64, 1.0, 0.3], [1.3, 1.0, 0.3], [1.6, 0.88, 0.32], [1.7, 0.8, 0.4]],
    gh: { za: 1.28, za2: 0.62, zc: -1.66, zc2: -1.6, yr: 1.76, inB: 0.04, inR: 0.1 },
    win: [[-1.25, -0.06], [0.06, 1.3]], zB: 0, wheel: { r: 0.28, w: 0.17, zf: 1.2, zr: -1.2 },
    lamps: { yH: 0.78, yT: 0.74, hT: 0.22 }, kei: true, floor: 0.36, seatH: 0.34, seatZ: 0, rear: 'bench',
    mass: 860, power: 47, vmax: 36, gears: [3.6, 2.1, 1.4, 1.0], final: 4.6, rpmMax: 7000, idle: 900, cyl: 3,
  },
  compact: {
    name: 'hatchback', hw: 0.84, prof: [[-1.98, 0.9, 0.4], [-1.9, 0.95, 0.3], [1.05, 0.95, 0.3], [1.75, 0.84, 0.3], [1.98, 0.72, 0.42]],
    gh: { za: 1.02, za2: 0.12, zc: -1.86, zc2: -1.4, yr: 1.52, inB: 0.05, inR: 0.14 },
    win: [[-1.55, -0.18], [-0.06, 1.1]], zB: -0.12, wheel: { r: 0.3, w: 0.19, zf: 1.32, zr: -1.28 },
    lamps: { yH: 0.74, yT: 0.78, hT: 0.16 }, floor: 0.34, seatH: 0.2, seatZ: -0.25, rear: 'bench',
    mass: 1080, power: 80, vmax: 48, gears: [3.4, 1.9, 1.3, 1.0, 0.8], final: 4.1, rpmMax: 6500, idle: 800, cyl: 4,
  },
  sedan: {
    name: 'sedan', hw: 0.86, prof: [[-2.35, 0.84, 0.4], [-2.25, 0.92, 0.3], [-1.5, 0.94, 0.3], [1.05, 0.94, 0.3], [2.2, 0.8, 0.3], [2.35, 0.7, 0.4]],
    gh: { za: 1.0, za2: 0.15, zc: -1.5, zc2: -0.82, yr: 1.5, inB: 0.06, inR: 0.16 },
    win: [[-1.2, -0.4], [-0.28, 1.1]], zB: -0.34, wheel: { r: 0.31, w: 0.2, zf: 1.5, zr: -1.42 },
    lamps: { yH: 0.7, yT: 0.72, hT: 0.14 }, floor: 0.33, seatH: 0.2, seatZ: -0.28, rear: 'bench',
    mass: 1400, power: 120, vmax: 55, gears: [3.3, 1.9, 1.3, 1.0, 0.8, 0.65], final: 3.9, rpmMax: 6500, idle: 750, cyl: 4,
  },
  wagon: {
    name: 'estate', hw: 0.86, prof: [[-2.35, 0.9, 0.4], [-2.28, 0.94, 0.3], [1.05, 0.94, 0.3], [2.2, 0.8, 0.3], [2.35, 0.7, 0.4]],
    gh: { za: 1.0, za2: 0.15, zc: -2.26, zc2: -2.0, yr: 1.52, inB: 0.06, inR: 0.15 },
    win: [[-2.0, -1.45], [-1.3, -0.4], [-0.28, 1.1]], zB: -0.34, wheel: { r: 0.31, w: 0.2, zf: 1.5, zr: -1.42 },
    lamps: { yH: 0.7, yT: 0.76, hT: 0.16 }, floor: 0.33, seatH: 0.2, seatZ: -0.28, rear: 'bench',
    mass: 1450, power: 115, vmax: 52, gears: [3.3, 1.9, 1.3, 1.0, 0.8, 0.65], final: 3.9, rpmMax: 6300, idle: 750, cyl: 4,
  },
  minivan: {
    name: 'minivan', hw: 0.86, prof: [[-2.35, 0.95, 0.38], [-2.3, 1.0, 0.3], [1.25, 1.0, 0.3], [2.0, 0.9, 0.3], [2.35, 0.76, 0.42]],
    gh: { za: 1.22, za2: 0.35, zc: -2.32, zc2: -2.18, yr: 1.86, inB: 0.04, inR: 0.12 },
    win: [[-2.1, -1.15], [-1.05, 0.05], [0.17, 1.3]], zB: 0.11, wheel: { r: 0.31, w: 0.2, zf: 1.5, zr: -1.4 },
    lamps: { yH: 0.76, yT: 0.86, hT: 0.24 }, floor: 0.36, seatH: 0.3, seatZ: -0.05, rear: 'bench',
    mass: 1600, power: 110, vmax: 48, gears: [3.4, 2.0, 1.35, 1.0, 0.8], final: 4.2, rpmMax: 6000, idle: 750, cyl: 4,
  },
  taxi: {
    name: 'taxi', hw: 0.85, prof: [[-2.35, 0.86, 0.4], [-2.27, 0.94, 0.3], [-1.6, 0.95, 0.3], [1.15, 0.95, 0.3], [2.25, 0.86, 0.3], [2.35, 0.74, 0.42]],
    gh: { za: 1.1, za2: 0.42, zc: -1.58, zc2: -1.1, yr: 1.56, inB: 0.05, inR: 0.12 },
    win: [[-1.35, -0.38], [-0.26, 1.2]], zB: -0.32, wheel: { r: 0.3, w: 0.2, zf: 1.5, zr: -1.4 },
    lamps: { yH: 0.74, yT: 0.74, hT: 0.16 }, floor: 0.33, seatH: 0.22, seatZ: -0.18, rear: 'bench', taxi: true,
    mass: 1450, power: 85, vmax: 46, gears: [3.0, 1.7, 1.1, 0.85], final: 4.1, rpmMax: 5600, idle: 750, cyl: 4,
  },
  tallTaxi: {
    name: 'taxi', hw: 0.86, prof: [[-2.2, 0.95, 0.38], [-2.14, 1.0, 0.3], [1.25, 1.0, 0.3], [1.95, 0.9, 0.3], [2.2, 0.78, 0.42]],
    gh: { za: 1.22, za2: 0.45, zc: -2.14, zc2: -2.0, yr: 1.78, inB: 0.04, inR: 0.1 },
    win: [[-1.9, -1.1], [-1.0, -0.1], [0.02, 1.3]], zB: -0.04, wheel: { r: 0.3, w: 0.2, zf: 1.4, zr: -1.36 },
    lamps: { yH: 0.78, yT: 0.84, hT: 0.22 }, floor: 0.34, seatH: 0.3, seatZ: -0.05, rear: 'bench', taxi: true,
    mass: 1500, power: 75, vmax: 44, gears: [3.4, 2.0, 1.35, 1.0, 0.8], final: 4.2, rpmMax: 5600, idle: 750, cyl: 4,
  },
  van: {
    name: 'van', hw: 0.85, prof: [[-2.35, 1.05, 0.4], [-2.3, 1.06, 0.32], [1.95, 1.06, 0.32], [2.28, 0.96, 0.34], [2.35, 0.86, 0.42]],
    gh: { za: 2.12, za2: 1.62, zc: -2.33, zc2: -2.3, yr: 1.98, inB: 0.04, inR: 0.08 },
    win: [[1.42, 2.2]], winPax: [[-2.1, -1.3], [-1.2, 0.0], [0.12, 1.3], [1.42, 2.2]], zB: 1.36, wheel: { r: 0.3, w: 0.2, zf: 1.45, zr: -1.35 },
    lamps: { yH: 0.82, yT: 0.86, hT: 0.26 }, floor: 0.5, seatH: 0.36, seatZ: 1.12, dash: 0.3, rear: 'cargo',
    mass: 1750, power: 98, vmax: 42, gears: [3.6, 2.1, 1.4, 1.0, 0.8], final: 4.5, rpmMax: 5200, idle: 700, cyl: 4, diesel: true,
  },
  keivan: {
    name: 'kei van', hw: 0.74, prof: [[-1.7, 1.0, 0.38], [-1.66, 1.02, 0.32], [1.45, 1.02, 0.32], [1.66, 0.92, 0.34], [1.7, 0.84, 0.42]],
    gh: { za: 1.5, za2: 1.08, zc: -1.68, zc2: -1.66, yr: 1.88, inB: 0.04, inR: 0.08 },
    win: [[0.62, 1.5]], winPax: [[-1.5, -0.55], [-0.45, 0.5], [0.62, 1.5]], zB: 0.56, wheel: { r: 0.27, w: 0.17, zf: 1.2, zr: -1.15 },
    lamps: { yH: 0.8, yT: 0.8, hT: 0.26 }, kei: true, floor: 0.46, seatH: 0.32, seatZ: 0.5, dash: 0.3, rear: 'cargo',
    mass: 900, power: 40, vmax: 32, gears: [3.9, 2.3, 1.5, 1.0], final: 5.0, rpmMax: 6500, idle: 900, cyl: 3,
  },
  keitruck: {
    name: 'kei truck', hw: 0.74, prof: [[0.3, 1.02, 0.38], [0.34, 1.05, 0.32], [1.5, 1.05, 0.32], [1.68, 0.95, 0.34], [1.72, 0.86, 0.42]],
    gh: { za: 1.56, za2: 1.18, zc: 0.34, zc2: 0.38, yr: 1.84, inB: 0.04, inR: 0.08 },
    win: [[0.42, 1.56]], zB: 0.3, wheel: { r: 0.27, w: 0.17, zf: 1.22, zr: -1.15 },
    lamps: { yH: 0.8, yT: 0.62, hT: 0.2 }, kei: true, floor: 0.46, seatH: 0.3, seatZ: 0.8, dash: 0.26, rear: 'none', bed: { z0: -1.72, z1: 0.28, y: 0.68 },
    mass: 800, power: 38, vmax: 30, gears: [4.0, 2.4, 1.5, 1.0], final: 5.1, rpmMax: 6500, idle: 900, cyl: 3,
  },
  utility: {
    name: 'utility truck', hw: 0.85, prof: [[0.55, 1.12, 0.45], [0.6, 1.15, 0.4], [1.85, 1.15, 0.4], [2.1, 1.02, 0.42], [2.15, 0.92, 0.5]],
    gh: { za: 2.0, za2: 1.62, zc: 0.6, zc2: 0.63, yr: 2.06, inB: 0.04, inR: 0.08 },
    win: [[0.7, 2.0]], zB: 0.55, wheel: { r: 0.32, w: 0.2, zf: 1.55, zr: -1.35 },
    lamps: { yH: 0.86, yT: 0.66, hT: 0.2 }, floor: 0.56, seatH: 0.34, seatZ: 1.07, dash: 0.3, rear: 'none', bed: { z0: -2.15, z1: 0.52, y: 0.86 }, utility: true,
    mass: 2100, power: 100, vmax: 38, gears: [4.6, 2.6, 1.6, 1.0, 0.78], final: 4.9, rpmMax: 4200, idle: 650, cyl: 4, diesel: true,
  },
  boxtruck: {
    name: 'delivery truck', hw: 0.95, prof: [[1.15, 1.56, 0.62], [1.2, 1.62, 0.55], [2.72, 1.62, 0.55], [2.9, 1.45, 0.58], [2.95, 1.3, 0.66]],
    gh: { za: 2.88, za2: 2.68, zc: 1.2, zc2: 1.24, yr: 2.52, inB: 0.04, inR: 0.1 },
    win: [[1.62, 2.88]], zB: 1.52, wheel: { r: 0.38, w: 0.24, zf: 2.0, zr: -1.25, dual: true },
    lamps: { yH: 0.9, yT: 0.62, hT: 0.22 }, floor: 0.98, seatH: 0.36, seatZ: 1.85, dash: 0.3, rear: 'none', box: { z0: -2.95, z1: 1.08, y0: 0.92, y1: 2.95, hw: 1.02 },
    mass: 3600, power: 110, vmax: 30, gears: [5.0, 2.9, 1.7, 1.0, 0.75], final: 5.3, rpmMax: 3600, idle: 600, cyl: 4, diesel: true,
  },
};
for (const k in KINDS) {
  const S = KINDS[k];
  S.key = k;
  const P = S.prof;
  S.hl = Math.max(-P[0][0], P[P.length - 1][0], S.bed ? -S.bed.z0 : 0, S.box ? -S.box.z0 : 0);
  S.zMin = S.bed ? S.bed.z0 : S.box ? S.box.z0 : P[0][0];
  S.zMax = P[P.length - 1][0] + 0.06;
  S.h = S.box ? S.box.y1 : S.gh.yr;
  S.door = [S.zB + 0.06, S.gh.za - 0.04];
  S.wx = S.hw - S.wheel.w / 2 - 0.01;                 // wheel centre across
  S.wb = S.wheel.zf - S.wheel.zr;
  S.drvX = -Math.min(0.42, S.hw * 0.48);              // the driver's seat (right-hand drive)
  S.dash = S.dash || 0.5;                              // dashboard depth (shallow in a cab-over)
  // the steering wheel: where it sits and how it leans
  S.steerAt = { x: S.drvX, y: profAt(S.prof, S.gh.za)[0] + 0.1, z: S.gh.za - S.dash - (S.dash < 0.4 ? 0.2 : 0.3), tilt: S.dash < 0.4 ? 0.75 : 0.42, R: 0.18 };
  S.hipZ = S.seatZ - 0.08;                              // the driver's hips (the feet point is 0.37 ahead)
}

// paint
const CAR_COLS = ['#f2f2f0', '#f2f2f0', '#e8e8e4', '#1a1a1c', '#1a1a1c', '#9aa0a6', '#c8c8cc', '#5a5e64', '#2a3a5a', '#7a1a1a', '#3a4a3a', '#b8a888', '#e8e0d0', '#4a5a6a', '#8a2a2a', '#d8d4c8'];
const KEI_COLS = ['#f2f2f0', '#f2f2f0', '#e8d8b0', '#c8dce0', '#f0c0c8', '#9aa0a6', '#1a1a1c', '#d8e4c0', '#e8c8a0', '#a8c8e8', '#c84a3a', '#5a7a9a'];
const VAN_COLS = ['#f2f2f0', '#f2f2f0', '#f2f2f0', '#e8e8e4', '#9aa0a6', '#c8c0a8', '#1a1a1c', '#5a6e84'];
// taxi companies (invented): body, band, roof sign
const TAXI = [
  ['#1a1a1c', '#e8c020', '#fff2c0'], ['#f0c020', '#1a1a1c', '#fff2c0'], ['#2a7a4a', '#f0f0e8', '#e0ffe8'], ['#e86a1a', '#f0f0e8', '#fff0d0'],
  ['#1a2a5a', '#e8e8e0', '#e8f0ff'], ['#f2f2f0', '#2a6ad8', '#e8f0ff'], ['#7a1a2a', '#e8c878', '#fff0d0'], ['#3a8ac8', '#f0f0e8', '#e8f4ff'],
];
// delivery firms (invented): body, band, accent, emblem
const FIRMS = [
  { body: '#f2f2f0', band: '#2a8a4a', acc: '#e8c020', mark: 'leaf' },
  { body: '#f2f2f0', band: '#d83a2a', acc: '#1a1a1c', mark: 'arrow' },
  { body: '#e8c020', band: '#1a1a1c', acc: '#f2f2f0', mark: 'circle' },
  { body: '#f2f2f0', band: '#2a5ab8', acc: '#e86a1a', mark: 'wing' },
  { body: '#3a6a3a', band: '#f2f2f0', acc: '#e8c020', mark: 'arrow' },
  { body: '#f2f2f0', band: '#e86a1a', acc: '#2a3a5a', mark: 'circle' },
];

// ------------------------------------------------------------------ geometry helpers
// a convex polygon of points [[x, y, z], ...] facing (roughly) direction n, either winding
function face(mb, P, n, tile = 2) {
  let nx = 0, ny = 0, nz = 0;
  const m = P.length;
  for (let i = 0; i < m; i++) {
    const a = P[i], b = P[(i + 1) % m];
    nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
  }
  const l = Math.hypot(nx, ny, nz);
  if (l < 1e-7) return;
  nx /= l; ny /= l; nz /= l;
  let Q = P;
  if (nx * n[0] + ny * n[1] + nz * n[2] < 0) { Q = [P[0], ...P.slice(1).reverse()]; nx = -nx; ny = -ny; nz = -nz; }
  mb.grow(m, (m - 2) * 3);
  const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
  const i0 = mb.n;
  for (const p of Q) {
    const u = ax >= ay && ax >= az ? p[2] : p[0], v = ay >= ax && ay >= az ? p[2] : p[1];
    mb.vert(p[0], p[1], p[2], nx, ny, nz, u / tile, v / tile);
  }
  for (let i = 1; i < m - 1; i++) mb.tri(i0, i0 + i, i0 + i + 1);
}
// both sides of a polygon (glass)
function face2(mb, P, n) { face(mb, P, n); face(mb, P, [-n[0], -n[1], -n[2]]); }
// a box turned about the x axis by `pitch` round (y0p, z0p): seat backs, the steering column
function tbox(mb, x0, y0, z0, x1, y1, z1, pitch = 0, py = 0, pz = 0, skip = 0) {
  const c = Math.cos(pitch), s = Math.sin(pitch);
  const T = (x, y, z) => { const dy = y - py, dz = z - pz; return [x, py + dy * c - dz * s, pz + dy * s + dz * c]; };
  const R = (v) => [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
  const p = [];
  for (const z of [z0, z1]) for (const y of [y0, y1]) for (const x of [x0, x1]) p.push(T(x, y, z));
  // p index = ((z ? 4 : 0) + (y ? 2 : 0) + (x ? 1 : 0))
  const F = [
    [[0, 2, 3, 1], [0, 0, -1], 1], [[4, 5, 7, 6], [0, 0, 1], 2], [[0, 1, 5, 4], [0, -1, 0], 4],
    [[2, 6, 7, 3], [0, 1, 0], 8], [[0, 4, 6, 2], [-1, 0, 0], 16], [[1, 3, 7, 5], [1, 0, 0], 32],
  ];
  for (const [ix, n, bit] of F) if (!(skip & bit)) face(mb, ix.map((i) => p[i]), R(n));
}

// ------------------------------------------------------------------ body
function profAt(prof, z) {
  if (z <= prof[0][0]) return [prof[0][1], prof[0][2]];
  for (let i = 0; i < prof.length - 1; i++) {
    const a = prof[i], b = prof[i + 1];
    if (z <= b[0]) { const t = (z - a[0]) / (b[0] - a[0] || 1); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  }
  const e = prof[prof.length - 1];
  return [e[1], e[2]];
}

// The lower body: sides (the driver's door span on the -x side goes to `door`), shoulder
// chamfers, the hood and boot tops (not under the cabin), the nose and tail, the underside.
function lowerBody(mb, S, col, door) {
  const hw = S.hw, ch = 0.07, G = S.gh;
  const zs = S.prof.map((p) => p[0]);
  for (const z of [G.za, G.zc, door ? S.door[0] : null, door ? S.door[1] : null]) if (z !== null && z > zs[0] && z < zs[zs.length - 1] && !zs.some((q) => Math.abs(q - z) < 1e-3)) zs.push(z);
  zs.sort((a, b) => a - b);
  const pr = zs.map((z) => profAt(S.prof, z));
  mb.mat(L.PAINT, 0, F_GLASS).hex(col);
  for (let i = 0; i < zs.length - 1; i++) {
    const za = zs[i], zb = zs[i + 1], [ta, ba] = pr[i], [tb, bb] = pr[i + 1];
    const inDoor = door && za >= S.door[0] - 1e-3 && zb <= S.door[1] + 1e-3;
    for (const sd of [-1, 1]) {
      const tgt = inDoor && sd < 0 ? door : mb;
      if (tgt !== mb) tgt.mat(L.PAINT, 0, F_GLASS).hex(col);
      const x = sd * hw, xi = sd * (hw - ch);
      face(tgt, [[x, ba, za], [x, bb, zb], [x, tb - ch, zb], [x, ta - ch, za]], [sd, 0, 0]);
      face(tgt, [[x, ta - ch, za], [x, tb - ch, zb], [xi, tb, zb], [xi, ta, za]], [sd, 1, 0]);
    }
    const mid = (za + zb) / 2;
    if (!(mid > G.zc && mid < G.za)) face(mb, [[-hw + ch, ta, za], [hw - ch, ta, za], [hw - ch, tb, zb], [-hw + ch, tb, zb]], [0, 1, 0]);
    face(mb, [[-hw, ba, za], [hw, ba, za], [hw, bb, zb], [-hw, bb, zb]], [0, -1, 0]);
  }
  // the ends
  for (const [z, t, b, dz] of [[zs[0], pr[0][0], pr[0][1], -1], [zs[zs.length - 1], pr[pr.length - 1][0], pr[pr.length - 1][1], 1]]) {
    face(mb, [[-hw, b, z], [hw, b, z], [hw, t - ch, z], [-hw, t - ch, z]], [0, 0, dz]);
    face(mb, [[-hw, t - ch, z], [hw, t - ch, z], [hw - ch, t, z], [-hw + ch, t, z]], [0, 0.3, dz]);
    face(mb, [[-hw, t - ch, z], [-hw + ch, t, z], [-hw, b, z]], [0, 0, dz]);
    face(mb, [[hw, t - ch, z], [hw - ch, t, z], [hw, b, z]], [0, 0, dz]);
  }
}

// the greenhouse side plane: a point at z, t (0 = beltline, 1 = roof) on side sd
function ghPt(S, sd, z, t) {
  const G = S.gh, yb = profAt(S.prof, (G.za + G.zc) / 2)[0];
  const hwB = S.hw - G.inB, hwR = S.hw - G.inR;
  return [sd * (hwB + (hwR - hwB) * t), yb + (G.yr - yb) * t, z];
}
function ghEdges(S, t) {
  const G = S.gh;
  return [G.zc + (G.zc2 - G.zc) * t, G.za + (G.za2 - G.za) * t];
}

// The cabin: roof, windscreen, rear window, sides with their windows. Glass goes to `gl`
// (null: dark glass in the body); the driver's window to `doorGl`; inward faces to `int`.
function greenhouse(mb, S, col, gl, doorGl, int, roofCol, winList) {
  const G = S.gh, yb = profAt(S.prof, (G.za + G.zc) / 2)[0];
  const hwB = S.hw - G.inB, hwR = S.hw - G.inR;
  const T0 = 0.07, T1 = 0.9, PW = 0.07;
  const glass = (target, P, n) => {
    if (target) { target.mat(0).hex('#6a7a82').alpha(0.26); face2(target, P, n); return; }
    mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex(GLASS); face(mb, P, n);
  };
  const paint = (c) => mb.mat(L.PAINT, 0, F_GLASS).hex(c);
  // roof (a little chamfer along its sides)
  const [rc0, ra0] = ghEdges(S, 1);
  paint(roofCol || col);
  face(mb, [[-hwR + 0.05, G.yr, rc0], [hwR - 0.05, G.yr, rc0], [hwR - 0.05, G.yr, ra0], [-hwR + 0.05, G.yr, ra0]], [0, 1, 0]);
  for (const sd of [-1, 1]) face(mb, [[sd * hwR, G.yr - 0.04, rc0], [sd * (hwR - 0.05), G.yr, rc0], [sd * (hwR - 0.05), G.yr, ra0], [sd * hwR, G.yr - 0.04, ra0]], [sd, 1, 0]);
  // windscreen and rear window, each in a painted frame
  const yr4 = G.yr - 0.04;
  for (const [z0, z1, dz] of [[G.za, G.za2, 1], [G.zc, G.zc2, -1]]) {
    const n = [0, Math.abs(z1 - z0) * 1.0, dz * (G.yr - yb)];
    const P = (u, t) => { const hw = hwB + (hwR - hwB) * t; return [u * hw, yb + (yr4 - yb) * t, z0 + (z1 - z0) * t]; };
    const fr = 0.06;
    paint(col);
    face(mb, [P(-1, 0), P(1, 0), P(1, 0.08), P(-1, 0.08)], n);
    face(mb, [P(-1, 0.94), P(1, 0.94), P(1, 1), P(-1, 1)], n);
    for (const sd of [-1, 1]) {
      const a0 = P(sd, 0.08), a1 = P(sd, 0.94);
      const b0 = [a0[0] - sd * fr, a0[1], a0[2]], b1 = [a1[0] - sd * fr, a1[1], a1[2]];
      face(mb, [a0, a1, b1, b0], n);
    }
    const g = [P(-1, 0.08), P(1, 0.08), P(1, 0.94), P(-1, 0.94)].map((p, i) => [p[0] - Math.sign(p[0]) * fr, p[1], p[2]]);
    glass(gl, g, n);
    if (int) {
      int.mat(L.PAINT, 0, 0).hex('#3a3c40');
      const q = (u, t) => { const p = P(u, t); return [p[0] * 0.97, p[1] - 0.02, p[2] - dz * 0.03]; };
      face(int, [q(-1, 0), q(1, 0), q(1, 0.08), q(-1, 0.08)], [-n[0], -n[1], -n[2]]);
      face(int, [q(-1, 0.94), q(1, 0.94), q(1, 1), q(-1, 1)], [-n[0], -n[1], -n[2]]);
    }
  }
  // sides
  const wins = (winList || S.win).slice().sort((a, b) => a[0] - b[0]);
  for (const sd of [-1, 1]) {
    const n = [sd, (G.inR - G.inB) / (G.yr - yb), 0];
    const pt = (z, t) => ghPt(S, sd, z, t);
    const [zr0, zf0] = ghEdges(S, 0), [zr1, zf1] = ghEdges(S, 1);
    const [zrA, zfA] = ghEdges(S, T0), [zrB, zfB] = ghEdges(S, T1);
    paint(col);
    const sideQ = (P2) => {
      face(mb, P2, n);
      if (int) { int.mat(L.PAINT, 0, 0).hex('#3a3c40'); face(int, P2.map((p) => [p[0] - sd * 0.035, p[1], p[2]]), [-n[0], -n[1], -n[2]]); paint(col); }
    };
    sideQ([pt(zr0, 0), pt(zf0, 0), pt(zfA, T0), pt(zrA, T0)]);
    sideQ([pt(zrB, T1), pt(zfB, T1), pt(zf1, 1), pt(zr1, 1)]);
    // the band of windows and pillars
    let lo0 = zrA, lo1 = zrB;
    for (const w of wins) {
      const a0 = Math.max(w[0], zrA + PW), a1 = Math.max(w[0], zrB + PW);
      const b0 = Math.min(w[1], zfA - PW), b1 = Math.min(w[1], zfB - PW);
      if (b0 - a0 < 0.1 || b1 - a1 < 0.05) continue;
      sideQ([pt(lo0, T0), pt(a0, T0), pt(a1, T1), pt(lo1, T1)]);
      const P4 = [pt(a0, T0), pt(b0, T0), pt(b1, T1), pt(a1, T1)];
      const isDoor = sd < 0 && doorGl && w[0] >= S.door[0] - 0.08 && w[1] <= S.door[1] + 0.4;
      glass(isDoor ? doorGl : gl, P4, n);
      lo0 = b0; lo1 = b1;
    }
    sideQ([pt(lo0, T0), pt(zfA, T0), pt(zfB, T1), pt(lo1, T1)]);
  }
  if (int) {
    // headliner
    int.mat(L.I_CEILING, 0, 0, 1).hex('#c8c4bc');
    face(int, [[-hwR + 0.03, G.yr - 0.05, rc0 + 0.03], [hwR - 0.03, G.yr - 0.05, rc0 + 0.03], [hwR - 0.03, G.yr - 0.05, ra0 - 0.03], [-hwR + 0.03, G.yr - 0.05, ra0 - 0.03]], [0, -1, 0]);
  }
}

function wheelsLod(mb, S) {
  const W = S.wheel;
  mb.mat(L.WHITE).hex('#161616');
  for (const z of [W.zf, W.zr]) for (const sd of [-1, 1]) mb.box(sd * S.wx - W.w / 2, 0.02, z - W.r * 0.85, sd * S.wx + W.w / 2, W.r * 1.7, z + W.r * 0.85, { bottom: false });
}

// lamps, bumpers, grille, plates, mirrors, arches
function details(mb, S, col, o) {
  const hw = S.hw, P = S.prof, zf = P[P.length - 1][0], zr = S.box ? S.box.z0 : S.bed ? S.bed.z0 : P[0][0];
  const [tf, bf] = profAt(P, zf), lmp = S.lamps;
  const yH = lmp.yH, yT = lmp.yT, hT = lmp.hT;
  // bumpers
  mb.mat(L.PAINT, 0, 0).hex(o.bumper || TRIM);
  mb.rbox(-hw + 0.02, bf - 0.12, zf - 0.12, hw - 0.02, bf + 0.16, zf + 0.06, 0.06, 1, 0.03);
  const rb = S.bed || S.box ? 0.46 : profAt(P, zr)[1];
  mb.rbox(-hw + 0.02, rb - 0.12, zr - 0.06, hw - 0.02, rb + 0.16, zr + 0.1, 0.06, 1, 0.03);
  // grille
  mb.hex('#1a1c1e');
  face(mb, [[-hw * 0.45, bf + 0.18, zf + 0.004], [hw * 0.45, bf + 0.18, zf + 0.004], [hw * 0.45, Math.min(tf - 0.1, yH + 0.06), zf + 0.004], [-hw * 0.45, Math.min(tf - 0.1, yH + 0.06), zf + 0.004]], [0, 0, 1]);
  // head lamps (lit at dusk on the traffic; separate on a drivable car)
  const hl = o.lit ? [L.WHITE_GLOSS, 1.6, F_GLASS, o.thr] : [L.WHITE_GLOSS, 0, F_GLASS, 0];
  mb.mat(...hl).hex('#eef2f4');
  for (const sd of [-1, 1]) mb.box(sd > 0 ? hw - 0.36 : -hw + 0.06, yH, zf - 0.03, sd > 0 ? hw - 0.06 : -hw + 0.36, yH + 0.11, zf + 0.008, { sides: 4, top: false, bottom: false });
  const tl = o.lit ? [L.WHITE_GLOSS, 0.9, F_GLASS, o.thr] : [L.WHITE_GLOSS, 0, F_GLASS, 0];
  mb.mat(...tl).hex('#b01818');
  for (const sd of [-1, 1]) mb.box(sd > 0 ? hw - 0.28 : -hw + 0.04, yT, zr - 0.008, sd > 0 ? hw - 0.04 : -hw + 0.28, yT + hT, zr + 0.03, { sides: 1, top: false, bottom: false });
  // plates
  mb.mat(L.WHITE).hex(S.kei ? '#f0d020' : o.green ? '#2a7a4a' : '#f4f4ee');
  mb.box(-0.17, bf + 0.0, zf + 0.06, 0.17, bf + 0.17, zf + 0.075, { sides: 4, top: false, bottom: false });
  mb.box(-0.17, rb + 0.2, zr - 0.075, 0.17, rb + 0.37, zr - 0.06, { sides: 1, top: false, bottom: false });
  // wheel arches (a dark band round each wheel on the body sides)
  const W = S.wheel;
  mb.mat(L.PAINT, 0, 0).hex('#141414');
  for (const z of W.dual ? [W.zf] : [W.zf, W.zr]) {
    for (const sd of [-1, 1]) {
      const x = sd * (hw + 0.004), [, b] = profAt(P, z);
      if (z < P[0][0] - 0.01) continue;
      face(mb, [[x, b - 0.01, z - W.r - 0.06], [x, b - 0.01, z + W.r + 0.06], [x, b + 0.08, z + W.r], [x, b + 0.08, z - W.r]], [sd, 0, 0]);
    }
  }
  // side mirrors on the doors, at the foot of the windscreen pillars
  const G = S.gh, yb = profAt(P, G.za)[0];
  for (const sd of [-1, 1]) {
    mb.mat(L.PAINT, 0, F_GLASS).hex(o.mirror || col);
    const x0 = sd * (hw - 0.02), x1 = sd * (hw + 0.17);
    mb.box(Math.min(x0, x1), yb + 0.04, G.za - 0.26, Math.max(x0, x1), yb + 0.2, G.za - 0.12);
    mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#8a9aa4');
    mb.box(Math.min(x0, x1) + 0.01, yb + 0.06, G.za - 0.265, Math.max(x0, x1) - 0.01, yb + 0.18, G.za - 0.26, { sides: 1, top: false, bottom: false });
  }
  // door handles (the driver's on the door itself)
  for (const sd of [-1, 1]) {
    const t = sd < 0 && o.door ? o.door : mb;
    t.mat(L.METAL, 0, F_GLASS).hex('#b8bcc0');
    const x = sd * (hw + 0.006), y = profAt(P, S.door[0])[0] - 0.16;
    t.box(Math.min(x, sd * (hw - 0.01)), y, S.door[0] + 0.08, Math.max(x, sd * (hw - 0.01)), y + 0.04, S.door[0] + 0.24);
  }
}

// cargo: the bed of the kei truck and the utility truck, the delivery truck's box
function cargo(mb, S, col, rng, o) {
  const hw = S.hw;
  if (S.bed) {
    const B = S.bed;
    mb.mat(L.METAL).hex('#3a3c3e').box(-hw + 0.08, 0.36, B.z0 + 0.1, hw - 0.08, B.y - 0.06, B.z1);
    mb.mat(L.PAINT, 0, F_GLASS).hex(col).box(-hw, B.y - 0.06, B.z0, hw, B.y, B.z1);
    // gates
    const gh = S.utility ? 0.42 : 0.3;
    mb.box(-hw, B.y, B.z0, -hw + 0.04, B.y + gh, B.z1).box(hw - 0.04, B.y, B.z0, hw, B.y + gh, B.z1);
    mb.box(-hw, B.y, B.z0, hw, B.y + gh, B.z0 + 0.04);
    mb.box(-hw, B.y, B.z1 - 0.04, hw, S.gh.yr - 0.3, B.z1);          // headboard
    if (S.utility) {
      // toolboxes, a cable reel, cones; a ladder on the rack
      mb.mat(L.METAL, 0, F_GLASS).hex('#c8ccd0').box(-hw + 0.06, B.y, B.z1 - 0.7, hw - 0.06, B.y + 0.45, B.z1 - 0.08);
      mb.mat(L.PAINT).hex('#e86a1a');
      for (let i = 0; i < 3; i++) mb.cyl(-0.4 + i * 0.3, B.y, B.z0 + 0.45, 0.16, 0.03, 0.55, 6);
      mb.mat(L.WOOD).hex('#6a4a2a').xcyl(-0.35, 0.35, B.y + 0.32, B.z0 + 1.3, 0.3, 8);
      mb.mat(L.METAL).hex('#9aa0a6');
      for (const sd of [-1, 1]) mb.box(sd * 0.3 - 0.03, S.gh.yr + 0.14, B.z0 + 0.3, sd * 0.3 + 0.03, S.gh.yr + 0.18, S.gh.zc + 0.6);
      for (let k = 0; k < 7; k++) { const z = B.z0 + 0.3 + k * (S.gh.zc + 0.3 - B.z0) / 6; mb.box(-0.3, S.gh.yr + 0.14, z - 0.02, 0.3, S.gh.yr + 0.17, z + 0.02); }
      mb.box(-0.5, B.y + gh, B.z1 - 0.1, -0.45, S.gh.yr + 0.14, B.z1 - 0.05).box(0.45, B.y + gh, B.z1 - 0.1, 0.5, S.gh.yr + 0.14, B.z1 - 0.05);
      // chevrons on the tailgate
      for (let k = 0; k < 4; k++) {
        mb.mat(L.PAINT, 0, 0).hex(k % 2 ? '#1a1a1a' : '#f0c020');
        const x = -hw + 0.1 + k * (2 * hw - 0.2) / 4;
        face(mb, [[x, B.y + 0.04, B.z0 - 0.006], [x + 0.2, B.y + 0.04, B.z0 - 0.006], [x + 0.35, B.y + gh - 0.04, B.z0 - 0.006], [x + 0.15, B.y + gh - 0.04, B.z0 - 0.006]], [0, 0, -1]);
      }
    } else if (rng.chance(0.65)) {
      // a load: crates, a tarp, sacks
      if (rng.chance(0.55)) {
        mb.mat(L.PAINT).hex(rng.pick(['#2a6ad8', '#e8c020', '#3a8a4a', '#c83030', '#c8a878']));
        const n = rng.int(1, 4);
        for (let i = 0; i < n; i++) mb.box(-0.6 + (i % 2) * 0.62, B.y, B.z0 + 0.2 + Math.floor(i / 2) * 0.7, -0.05 + (i % 2) * 0.62, B.y + 0.32, B.z0 + 0.8 + Math.floor(i / 2) * 0.7);
      } else mb.mat(L.PAINT).hex(rng.pick(['#3a5a8a', '#4a6a3a', '#8a7a5a'])).blob(0, B.y + 0.18, (B.z0 + B.z1) / 2 - 0.1, 0.66, 0.3, (B.z1 - B.z0) / 2 - 0.15, 6, 3, 0.2, rng.int(1, 99));
    }
  }
  if (S.box) {
    const X = S.box, bw = X.hw, f = o.firm;
    mb.mat(L.METAL).hex('#2a2c2e').box(-0.45, 0.5, X.z0 + 0.2, 0.45, X.y0, S.prof[0][0]);
    mb.mat(L.PAINT, 0, F_GLASS).hex(f ? f.body : '#f2f2f0');
    mb.rbox(-bw, X.y0, X.z0, bw, X.y1, X.z1, 0.05, 1, 0.03);
    if (f) {
      // the firm's band along the sides and an emblem (no lettering)
      for (const sd of [-1, 1]) {
        const x = sd * (bw + 0.006);
        mb.mat(L.PAINT, 0, 0).hex(f.band);
        face(mb, [[x, X.y0 + 0.25, X.z0 + 0.1], [x, X.y0 + 0.25, X.z1 - 0.1], [x, X.y0 + 0.62, X.z1 - 0.1], [x, X.y0 + 0.62, X.z0 + 0.1]], [sd, 0, 0]);
        mb.hex(f.acc);
        face(mb, [[x, X.y0 + 0.66, X.z0 + 0.1], [x, X.y0 + 0.66, X.z1 - 0.1], [x, X.y0 + 0.74, X.z1 - 0.1], [x, X.y0 + 0.74, X.z0 + 0.1]], [sd, 0, 0]);
        emblem(mb, f, x, (X.y0 + X.y1) / 2 + 0.45, (X.z0 + X.z1) / 2, 0.55, sd);
      }
    }
    // roller door at the back
    mb.mat(L.METAL, 0, 0).hex('#c8ccd0');
    for (let k = 0; k < 8; k++) {
      const y = X.y0 + 0.15 + k * 0.22;
      face(mb, [[-bw + 0.1, y, X.z0 - 0.006], [bw - 0.1, y, X.z0 - 0.006], [bw - 0.1, y + 0.19, X.z0 - 0.006], [-bw + 0.1, y + 0.19, X.z0 - 0.006]], [0, 0, -1]);
    }
  }
}

// a firm's emblem on a side: a leaf, an arrow, a ring or a wing (simple shapes, no letters)
function emblem(mb, f, x, y, z, s, sd) {
  mb.mat(L.PAINT, 0, 0).hex(f.band);
  const n = [sd, 0, 0], X = x + sd * 0.004;
  const P = (dz, dy) => [X, y + dy * s, z + dz * s * sd];
  if (f.mark === 'circle') {
    const k = 10;
    for (let i = 0; i < k; i++) {
      const a0 = (i / k) * Math.PI * 2, a1 = ((i + 1) / k) * Math.PI * 2;
      face(mb, [P(Math.cos(a0) * 0.5, Math.sin(a0) * 0.5), P(Math.cos(a1) * 0.5, Math.sin(a1) * 0.5), P(Math.cos(a1) * 0.34, Math.sin(a1) * 0.34), P(Math.cos(a0) * 0.34, Math.sin(a0) * 0.34)], n);
    }
    mb.hex(f.acc); face(mb, [P(-0.14, -0.14), P(0.14, -0.14), P(0.14, 0.14), P(-0.14, 0.14)], n);
  } else if (f.mark === 'arrow') {
    face(mb, [P(-0.6, -0.12), P(0.2, -0.12), P(0.2, 0.12), P(-0.6, 0.12)], n);
    face(mb, [P(0.2, -0.32), P(0.6, 0), P(0.2, 0.32)], n);
  } else if (f.mark === 'leaf') {
    face(mb, [P(-0.5, 0), P(0, -0.3), P(0.5, 0), P(0, 0.3)], n);
    mb.hex(f.acc); face(mb, [P(-0.45, -0.02), P(0.45, -0.02), P(0.45, 0.02), P(-0.45, 0.02)], n);
  } else {
    for (let i = 0; i < 3; i++) face(mb, [P(-0.55 + i * 0.12, -0.25 + i * 0.16), P(0.5, -0.12 + i * 0.16), P(0.5, -0.02 + i * 0.16), P(-0.55 + i * 0.12, -0.15 + i * 0.16)], n);
  }
}

// ------------------------------------------------------------------ the cabin of a drivable car
function cabin(int, S) {
  const G = S.gh, hw = S.hw, F = S.floor, yb = profAt(S.prof, G.za)[0];
  const xi = hw - 0.08, zf = G.za - 0.08, zb = Math.max(G.zc + 0.12, S.prof[0][0] + 0.15);
  // floor, door cards (the driver's goes with the door), the firewall
  int.mat(L.I_CARPET, 0, 0, 1).hex('#2a2a2c');
  face(int, [[-xi, F, zb], [xi, F, zb], [xi, F, zf], [-xi, F, zf]], [0, 1, 0]);
  int.mat(L.PAINT, 0, 0).hex('#4a4c50');
  for (const sd of [-1, 1]) {
    const segs = sd < 0 ? [[zb, S.door[0]], [S.door[1], zf]] : [[zb, zf]];
    for (const [a, b] of segs) if (b - a > 0.02) {
      face(int, [[sd * xi, F, a], [sd * xi, F, b], [sd * xi, yb, b], [sd * xi, yb, a]], [-sd, 0, 0]);
      face(int, [[sd * xi, yb, a], [sd * xi, yb, b], [sd * hw, yb, b], [sd * hw, yb, a]], [0, 1, 0]);
    }
  }
  face(int, [[-xi, F, zf], [xi, F, zf], [xi, yb, zf], [-xi, yb, zf]], [0, 0, -1]);
  // the back of the cabin: a bulkhead behind the seats on the trucks, the boot partition
  if (S.rear === 'none') face(int, [[-xi, F, zb], [xi, F, zb], [xi, G.yr - 0.05, zb], [-xi, G.yr - 0.05, zb]], [0, 0, 1]);
  else if (S.gh.zc > S.prof[0][0] + 0.3) {
    face(int, [[-xi, F, zb], [xi, F, zb], [xi, yb, zb], [-xi, yb, zb]], [0, 0, 1]);
    int.mat(L.I_CARPET, 0, 0, 1).hex('#2a2a2c').box(-xi, yb - 0.02, G.zc, xi, yb, zb);
  } else {
    int.mat(L.PAINT, 0, 0).hex('#4a4c50');
    face(int, [[-xi, F, zb], [xi, F, zb], [xi, yb, zb], [-xi, yb, zb]], [0, 0, 1]);
  }
  // dashboard: a sloped top under the windscreen, the instrument hood, the centre stack
  const dz0 = zf - S.dash, dy = yb + 0.04;
  int.mat(L.PAINT, 0, 0).hex('#2c2e30');
  tbox(int, -xi, dy - 0.32, dz0, xi, dy, zf, 0, 0, 0, 2);
  int.hex('#24262a').box(S.drvX - 0.2, dy, dz0 + 0.02, S.drvX + 0.2, dy + 0.07, dz0 + 0.22);
  int.hex('#34363a').box(-0.12, F + 0.05, dz0 - 0.05, 0.12, dy - 0.05, dz0 + 0.25);
  int.hex('#202224').box(-0.1, F + 0.02, dz0 - 0.55, 0.1, F + 0.26, dz0 + 0.0);    // console
  int.mat(L.METAL, 0, F_GLASS).hex('#6a6e72').pipe(0, F + 0.26, dz0 - 0.2, 0, F + 0.4, dz0 - 0.16, 0.012, 4);
  int.mat(L.PAINT, 0, 0).hex('#1a1a1a').box(-0.025, F + 0.4, dz0 - 0.19, 0.025, F + 0.45, dz0 - 0.13);
  // the steering column into the dashboard
  const sy = S.steerAt.y, sz0 = S.steerAt.z;
  int.mat(L.PAINT, 0, 0).hex('#202224');
  tbox(int, S.drvX - 0.04, sy - 0.04, sz0 + 0.04, S.drvX + 0.04, sy + 0.04, sz0 + 0.42, 0.45, sy, sz0);
  // seats: the two in front, a bench behind (not on the trucks and vans)
  const seat = (cx, cz, w, depth) => {
    const y0 = F + S.seatH;
    int.mat(L.I_CARPET, 0, 0, 1).hex('#3a3c42');
    int.rbox(cx - w / 2, F + 0.06, cz - depth / 2, cx + w / 2, y0, cz + depth / 2, 0.05, 1, 0.03, false);
    tbox(int, cx - w / 2, y0 - 0.02, cz - depth / 2 - 0.1, cx + w / 2, y0 + 0.6, cz - depth / 2 + 0.02, -0.22, y0, cz - depth / 2);
    int.hex('#34363c');
    tbox(int, cx - 0.12, y0 + 0.62, cz - depth / 2 - 0.2, cx + 0.12, y0 + 0.82, cz - depth / 2 - 0.08, -0.22, y0, cz - depth / 2);
  };
  const sz = S.seatZ;
  seat(S.drvX, sz, 0.5, 0.46);
  seat(-S.drvX, sz, 0.5, 0.46);
  const bz = Math.max(zb + 0.34, sz - 0.95);
  if (S.rear === 'bench' && bz + 0.22 < sz - 0.3) {
    int.mat(L.I_CARPET, 0, 0, 1).hex('#3a3c42');
    int.rbox(-xi + 0.05, F + 0.06, bz - 0.22, xi - 0.05, F + S.seatH + 0.02, bz + 0.22, 0.05, 1, 0.03, false);
    tbox(int, -xi + 0.05, F + S.seatH, bz - 0.34, xi - 0.05, F + S.seatH + 0.55, bz - 0.22, -0.2, F + S.seatH, bz - 0.22);
  }
  // rear-view mirror and sun visors
  const ra = G.za2 - 0.08;
  int.mat(L.PAINT, 0, 0).hex('#2a2c2e').box(-0.13, G.yr - 0.2, ra - 0.05, 0.13, G.yr - 0.13, ra);
  int.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#9aaab4').box(-0.12, G.yr - 0.195, ra - 0.056, 0.12, G.yr - 0.135, ra - 0.05, { sides: 1, top: false, bottom: false });
  int.mat(L.PAINT, 0, 0).hex('#2a2c2e').box(-0.01, G.yr - 0.13, ra - 0.03, 0.01, G.yr - 0.05, ra - 0.01);
  int.mat(L.I_CEILING, 0, 0, 1).hex('#b8b4aa');
  for (const sd of [-1, 1]) int.box(sd * 0.1, G.yr - 0.08, ra - 0.32, sd * (xi - 0.1), G.yr - 0.06, ra - 0.04);
  // dome lamp
  int.mat(L.WHITE, 0.6, 0, 0.2).hex('#fff4dc').box(-0.08, G.yr - 0.075, (G.za2 + G.zc2) / 2 - 0.05, 0.08, G.yr - 0.05, (G.za2 + G.zc2) / 2 + 0.05);
}

// the steering wheel, in its own frame: centre at 0, the column along -z, rim in the x-y plane
function steeringWheel() {
  const mb = new MeshBuilder(1024), R = 0.18, k = 14;
  mb.mat(L.PAINT, 0, 0).hex('#1c1c1e');
  for (let i = 0; i < k; i++) {
    const a0 = (i / k) * Math.PI * 2, a1 = ((i + 1) / k) * Math.PI * 2;
    const p = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
    const ri = R - 0.025, ro = R + 0.012;
    face(mb, [p(a0, ri, 0.02), p(a1, ri, 0.02), p(a1, ro, 0.02), p(a0, ro, 0.02)], [0, 0, 1]);
    face(mb, [p(a0, ri, -0.02), p(a1, ri, -0.02), p(a1, ro, -0.02), p(a0, ro, -0.02)], [0, 0, -1]);
    face(mb, [p(a0, ro, -0.02), p(a1, ro, -0.02), p(a1, ro, 0.02), p(a0, ro, 0.02)], [Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2), 0]);
    face(mb, [p(a0, ri, -0.02), p(a1, ri, -0.02), p(a1, ri, 0.02), p(a0, ri, 0.02)], [-Math.cos((a0 + a1) / 2), -Math.sin((a0 + a1) / 2), 0]);
  }
  mb.hex('#2a2a2c');
  tbox(mb, -0.16, -0.02, -0.015, 0.16, 0.02, 0.015);
  tbox(mb, -0.02, -0.17, -0.015, 0.02, 0, 0.015);
  mb.hex('#303234').box(-0.06, -0.05, -0.04, 0.06, 0.05, 0.03);
  return mb.toGeometry();
}

// one unit wheel (radius 1, width 1 across x): scaled per car
let WHEEL = null;
export function wheelGeometry() {
  if (WHEEL) return WHEEL;
  const mb = new MeshBuilder(512);
  mb.mat(L.WHITE).hex('#161616').xcyl(-0.5, 0.5, 0, 0, 1, 10);
  mb.mat(L.METAL, 0, F_GLASS).hex('#a8acb0').xcyl(-0.53, -0.5, 0, 0, 0.58, 8).xcyl(0.5, 0.53, 0, 0, 0.58, 8);
  mb.hex('#5a5e62').xcyl(-0.54, -0.53, 0, 0, 0.18, 6).xcyl(0.53, 0.54, 0, 0, 0.18, 6);
  return (WHEEL = mb.toGeometry());
}

// ------------------------------------------------------------------ building a car
// A car of kind `kind`, variant seed `seed`: { S, ext, lod, thr (the dusk its lamps come on
// at), plus for a drivable build: glass, int, door, doorGlass, steer, lamps (head and tail,
// switched) }. A traffic build has its lamps lit at dusk; a parked one (lit false) never.
export function buildCar(kind, seed, drivable = false, lit = true) {
  const S = KINDS[kind];
  const rng = new RNG(seed * 7919 + kind.length * 131 + 7);
  // paint and fittings
  let col, roofCol = null, firm = null, taxi = null;
  if (S.taxi) { taxi = TAXI[seed % TAXI.length]; col = taxi[0]; }
  else if (kind === 'boxtruck') { firm = FIRMS[seed % FIRMS.length]; col = rng.chance(0.7) ? '#f2f2f0' : firm.band; }
  else if (kind === 'keivan') { firm = seed % 3 === 2 ? null : FIRMS[seed % FIRMS.length]; col = firm ? firm.body : rng.pick(VAN_COLS); }
  else if (kind === 'van') { firm = seed % 4 === 3 ? FIRMS[(seed >> 2) % FIRMS.length] : null; col = firm ? firm.body : rng.pick(VAN_COLS); }
  else if (S.utility) col = rng.pick(['#f2f2f0', '#e8c020', '#f2f2f0', '#e86a1a']);
  else if (kind === 'keitruck') col = rng.chance(0.85) ? '#f2f2f0' : rng.pick(['#c8c8cc', '#3a5a8a']);
  else if (S.kei) { col = rng.pick(KEI_COLS); if (rng.chance(0.35)) roofCol = rng.pick(['#f2f2f0', '#1a1a1c', '#6a4a3a']); }
  else col = rng.pick(CAR_COLS);
  if (roofCol === col) roofCol = null;
  const o = { lit: !drivable && lit, thr: 0.04 + rng.next() * 0.14, firm, green: !S.kei && (kind === 'boxtruck' || kind === 'utility' || (kind === 'van' && firm)) };
  if (rng.chance(0.25) && !S.taxi && !firm) o.bumper = col;
  const ext = new MeshBuilder(8192);
  const gl = drivable ? new MeshBuilder(1024) : null;
  const int = drivable ? new MeshBuilder(8192) : null;
  const door = drivable ? new MeshBuilder(1024) : null;
  const doorGl = drivable ? new MeshBuilder(256) : null;
  lowerBody(ext, S, col, door);
  const winList = S.winPax && (rng.chance(0.5) || (kind === 'keivan' && !firm)) && !(firm && kind === 'keivan') ? S.winPax : S.win;
  greenhouse(ext, S, col, gl, doorGl, int, roofCol, winList);
  o.door = door;
  details(ext, S, col, o);
  cargo(ext, S, col, rng, o);
  // liveries and extras
  const G = S.gh, ybelt = profAt(S.prof, G.za)[0];
  if (taxi) {
    // the company band, the roof sign (lit at night), the vacancy plate behind the windscreen
    ext.mat(L.PAINT, 0, 0).hex(taxi[1]);
    for (const sd of [-1, 1]) face(ext, [[sd * (S.hw + 0.005), ybelt - 0.24, S.prof[1][0] + 0.1], [sd * (S.hw + 0.005), ybelt - 0.24, S.prof[S.prof.length - 2][0] - 0.1], [sd * (S.hw + 0.005), ybelt - 0.16, S.prof[S.prof.length - 2][0] - 0.1], [sd * (S.hw + 0.005), ybelt - 0.16, S.prof[1][0] + 0.1]], [sd, 0, 0]);
    const rz = (G.za2 + G.zc2) / 2;
    ext.mat(L.WHITE, 1.4, 0, 0.05 + rng.next() * 0.15).hex(taxi[2]);
    ext.rbox(-0.22, G.yr, rz - 0.14, 0.22, G.yr + 0.16, rz + 0.1, 0.05, 1, 0.03, false);
    ext.mat(L.WHITE, 2.0, F_ALWAYS).hex(rng.chance(0.6) ? '#ff3020' : '#30d040');
    ext.box(0.25, ybelt + 0.05, G.za - 0.12, 0.5, ybelt + 0.13, G.za - 0.1);
  } else if (firm && kind !== 'boxtruck') {
    // a delivery van in the firm's colours
    for (const sd of [-1, 1]) {
      const x = sd * (S.hw + 0.005), z0 = S.prof[1][0] + 0.1, z1 = Math.min(S.door[0] - 0.1, S.prof[S.prof.length - 2][0]);
      ext.mat(L.PAINT, 0, 0).hex(firm.band);
      face(ext, [[x, 0.42, z0], [x, 0.42, z1], [x, 0.58, z1], [x, 0.58, z0]], [sd, 0, 0]);
      if (z1 - z0 > 1.2) emblem(ext, firm, x, ybelt + 0.25, (z0 + z1) / 2, 0.42, sd);
    }
  } else if (!S.kei && !S.bed && !S.box && rng.chance(0.3)) {
    // roof rails or a rack
    ext.mat(L.METAL, 0, F_GLASS).hex(rng.pick(['#2a2c2e', '#9aa0a6']));
    const [c1, a1] = ghEdges(S, 1);
    for (const sd of [-1, 1]) ext.box(sd * (S.hw - G.inR - 0.08) - 0.025, G.yr, c1 + 0.15, sd * (S.hw - G.inR - 0.08) + 0.025, G.yr + 0.05, a1 - 0.1);
  }
  if (S.utility) {
    // the amber beacon bar (always lit: it is working) and a reflective stripe
    ext.mat(L.PAINT, 0, 0).hex('#1a1a1a').box(-0.5, G.yr, (G.za2 + G.zc2) / 2 - 0.1, 0.5, G.yr + 0.05, (G.za2 + G.zc2) / 2 + 0.1);
    ext.mat(L.WHITE, 2.2, F_ALWAYS).hex('#ffa020').rbox(-0.46, G.yr + 0.05, (G.za2 + G.zc2) / 2 - 0.08, 0.46, G.yr + 0.15, (G.za2 + G.zc2) / 2 + 0.08, 0.03, 1, 0.02, false);
    ext.mat(L.PAINT, 0, 0).hex(col === '#e8c020' ? '#1a1a1a' : '#e86a1a');
    for (const sd of [-1, 1]) face(ext, [[sd * (S.hw + 0.005), 0.62, S.prof[1][0] + 0.05], [sd * (S.hw + 0.005), 0.62, S.prof[S.prof.length - 2][0]], [sd * (S.hw + 0.005), 0.7, S.prof[S.prof.length - 2][0]], [sd * (S.hw + 0.005), 0.7, S.prof[1][0] + 0.05]], [sd, 0, 0]);
  }
  // LOD: the body's outline in a few boxes, wheels included
  const lod = new MeshBuilder(512);
  const [ttop] = profAt(S.prof, 0);
  lod.mat(L.PAINT, 0, F_GLASS).hex(col).box(-S.hw, 0.32, S.prof[0][0], S.hw, ttop, S.prof[S.prof.length - 1][0], { bottom: true });
  const [c1, a1] = ghEdges(S, 0.5);
  lod.mat(L.WHITE_GLOSS, 0, F_GLASS).hex(GLASS).box(-S.hw + G.inB + 0.03, ttop, c1, S.hw - G.inB - 0.03, G.yr - 0.06, a1);
  lod.mat(L.PAINT, 0, F_GLASS).hex(roofCol || col).box(-S.hw + G.inR, G.yr - 0.06, c1 + 0.05, S.hw - G.inR, G.yr, a1 - 0.05);
  if (S.box) lod.hex(firm ? firm.body : '#f2f2f0').box(-S.box.hw, S.box.y0, S.box.z0, S.box.hw, S.box.y1, S.box.z1);
  if (S.bed) lod.hex(col).box(-S.hw, S.bed.y - 0.3, S.bed.z0, S.hw, S.bed.y + 0.2, S.bed.z1);
  if (o.lit) {
    lod.mat(L.WHITE_GLOSS, 1.6, F_GLASS, o.thr).hex('#eef2f4');
    const zf = S.prof[S.prof.length - 1][0], zr = S.zMin;
    lod.box(-S.hw + 0.06, S.lamps.yH, zf - 0.03, S.hw - 0.06, S.lamps.yH + 0.1, zf + 0.01, { sides: 4, top: false, bottom: false });
    lod.mat(L.WHITE_GLOSS, 0.9, F_GLASS, o.thr).hex('#b01818');
    lod.box(-S.hw + 0.04, S.lamps.yT, zr - 0.01, S.hw - 0.04, S.lamps.yT + S.lamps.hT, zr + 0.02, { sides: 1, top: false, bottom: false });
  }
  wheelsLod(lod, S);
  const out = { S, kind, seed, col, ext: ext.toGeometry(), lod: lod.toGeometry(), taxi: !!taxi, firm, thr: o.thr };
  if (drivable) {
    cabin(int, S);
    // the door's inner card and its edges
    const [d0, d1] = S.door, yb = ybelt, xi = S.hw - 0.08, F = S.floor;
    door.mat(L.PAINT, 0, 0).hex('#4a4c50');
    face(door, [[-xi, F, d0], [-xi, F, d1], [-xi, yb, d1], [-xi, yb, d0]], [1, 0, 0]);
    face(door, [[-xi, yb, d0], [-xi, yb, d1], [-S.hw, yb, d1], [-S.hw, yb, d0]], [0, 1, 0]);
    door.hex('#3a3c40');
    for (const [z, dz] of [[d0, -1], [d1, 1]]) {
      const [, bz] = profAt(S.prof, z);
      face(door, [[-S.hw, bz, z], [-xi, bz, z], [-xi, yb, z], [-S.hw, yb, z]], [0, 0, dz]);
    }
    door.mat(L.PAINT, 0, 0).hex('#2a2a2c').box(-xi + 0.0, yb - 0.25, d0 + 0.1, -xi + 0.06, yb - 0.18, d0 + 0.3);   // armrest
    // lamps a drivable car switches itself: head, tail, brake and reverse
    const lm = new MeshBuilder(512), zf = S.prof[S.prof.length - 1][0], zr = S.zMin, hw = S.hw;
    lm.mat(L.WHITE, 2.4, F_ALWAYS).hex('#f4f6ff');
    for (const sd of [-1, 1]) lm.box(sd > 0 ? hw - 0.35 : -hw + 0.07, S.lamps.yH + 0.01, zf - 0.02, sd > 0 ? hw - 0.07 : -hw + 0.35, S.lamps.yH + 0.1, zf + 0.012, { sides: 4, top: false, bottom: false });
    lm.mat(L.WHITE, 1.2, F_ALWAYS).hex('#ff2010');
    for (const sd of [-1, 1]) lm.box(sd > 0 ? hw - 0.27 : -hw + 0.05, S.lamps.yT + 0.01, zr - 0.014, sd > 0 ? hw - 0.05 : -hw + 0.27, S.lamps.yT + S.lamps.hT - 0.01, zr + 0.02, { sides: 1, top: false, bottom: false });
    // the instruments, lit while the engine runs
    const dash = new MeshBuilder(64);
    dash.mat(L.WHITE, 1.2, F_ALWAYS).hex('#40c8ff');
    dash.box(S.drvX - 0.15, ybelt + 0.05, G.za - 0.1 - S.dash, S.drvX + 0.15, ybelt + 0.1, G.za - 0.08 - S.dash, { sides: 1, top: false, bottom: false });
    out.dash = dash.toGeometry();
    out.glass = gl.toGeometry();
    out.int = int.toGeometry();
    out.door = door.toGeometry();
    out.doorGlass = doorGl.toGeometry();
    out.lamps = lm.toGeometry();
    out.steer = steeringWheel();
    out.steerAt = S.steerAt;
  }
  return out;
}

// the kinds the traffic draws on, by the place and the hour
export const MIX = {
  business: { sedan: 26, compact: 14, taxi: 16, tallTaxi: 8, wagon: 5, minivan: 6, van: 8, kei: 7, boxtruck: 5, keivan: 3, utility: 1, keitruck: 1 },
  nightlife: { taxi: 22, tallTaxi: 14, sedan: 18, compact: 12, minivan: 8, kei: 9, van: 5, boxtruck: 4, keivan: 4, utility: 2, wagon: 2 },
  homes: { kei: 28, compact: 18, sedan: 10, minivan: 10, wagon: 6, van: 6, keitruck: 8, keivan: 7, taxi: 3, tallTaxi: 1, utility: 2, boxtruck: 1 },
  works: { boxtruck: 20, van: 17, keitruck: 15, keivan: 11, utility: 9, sedan: 8, kei: 8, compact: 5, minivan: 3, taxi: 2, wagon: 2 },
  mixed: { kei: 19, compact: 16, sedan: 16, taxi: 9, tallTaxi: 4, minivan: 8, wagon: 4, van: 9, keivan: 7, keitruck: 5, boxtruck: 4, utility: 2 },
  narrow: { kei: 40, keivan: 25, keitruck: 22, compact: 13 },
};
