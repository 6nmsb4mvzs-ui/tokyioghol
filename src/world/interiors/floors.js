// The storeys above the street: lift halls and the rooms that open off them, and the flats
// behind every door of the open corridors of apartment blocks.
//
// Nothing here exists until somebody goes there. A storey is planned (planStorey) when the
// lift is told to go to it or the stairs to it come into reach, a flat (corridorUnit) when its
// door does; the same building, storey and door always give the same rooms, because every
// choice comes from their seeds. The manager builds, opens and forgets them again.
import { Frame } from '../kit.js';
import { RNG, hashInt } from '../../core/rng.js';
import { faceSegments, forEachWindow } from '../facade.js';
import { pickTheme } from './themes.js';
import { nameUnit } from './place.js';
import { KINDS, CURB_T, FRONT_T, PART, CAB_D, groundH, makeVenue, setTheme, limits } from './plan.js';
import { fitsIn, upperRoom } from './space.js';
import { planOf, storeysIn, shapeWindows } from './shapes.js';

const PI = Math.PI;

// floor height of storey k over the pad (0 = the ground floor)
export function storeyY(b, k) { return k ? groundH(b) + (k - 1) * (b.fh || 3) + 0.02 : CURB_T + 0.02; }

// the body of the building at storey k (towers step back above their podium)
export function plateOf(b, k) {
  const y = storeyY(b, k), top = y + (b.fh || 3) - 0.6;
  let best = null, ba = 0;
  for (const s of b.shells) {
    if (s.y0 > y + 0.3 || s.y1 < top) continue;
    const a = (s.x1 - s.x0) * (s.z1 - s.z0);
    if (a > ba) { ba = a; best = s; }
  }
  return best;
}
// how many storeys the lift or the stairs reach (including the ground floor)
export function storeysOf(b) {
  if (b._storeys !== undefined) return b._storeys;
  if (b.form) return (b._storeys = storeysIn(b));
  let n = 1;
  while (n < (b.floors || 1) && plateOf(b, n)) n++;
  return (b._storeys = n);
}

const ANG = { s: 0, e: PI / 2, n: PI, w: -PI / 2 };
const DIRS = ['s', 'e', 'n', 'w'];
// the world direction ('n', 'e', 's', 'w') of a local one (angle a from +z) in a building frame
export function worldDir(front, a) {
  const t = ANG[front] + a;
  return DIRS[((Math.round(t / (PI / 2)) % 4) + 4) % 4];
}

// ---------------------------------------------------------------- who is up there
// What the upper storeys of a building are used for.
const HOMES = { residential: 0.85, suburb: 0.9, oldtown: 0.6, seaside: 0.65, mixed: 0.45, shotengai: 0.45, alt: 0.3, harbor: 0.2, upscale: 0.12, neon: 0.06, entertainment: 0.04, office: 0.04, towers: 0.1, industrial: 0.3, port: 0.2 };
export function useOf(b) {
  if (b._use) return b._use;
  const r = new RNG((b.seed ^ 0x51f7) >>> 0), q = r.next(), h = HOMES[b.dt] ?? 0.3;
  let u = 'mixed';
  if (b.type === 'apartment' || b.type === 'apaato') u = 'flats';
  else if (b.type === 'hotel') u = 'hotel';
  else if (b.type === 'dept') u = 'dept';
  else if (b.type === 'office') u = 'office';
  else if (b.type === 'tower') u = q < 0.3 ? 'flats' : 'office';
  else if (b.core && b.core.lodge) u = 'flats';
  else if (b.type === 'machiya') u = q < h * 0.9 ? 'flats' : 'mixed';
  else if (b.type === 'commercial') u = q < h * 0.35 ? 'flats' : q > 0.86 ? 'office' : 'mixed';
  else u = q < h ? 'flats' : 'mixed';
  return (b._use = u);
}
// the slot of themes for one unit (see themes.js 'up', 'unit', 'desk', 'sky', 'floor')
function slotFor(b, k, use, rng) {
  const top = storeysOf(b) - 1;
  if (use === 'flats') return 'unit';
  if (use === 'hotel') return 'room';
  if (use === 'dept') return k >= top && top > 2 ? 'dine' : 'floor';
  if (use === 'office') {
    if (k === top && top >= 9) return rng.chance(0.6) ? 'sky' : 'desk';
    if (k <= 2 && rng.chance(0.4)) return 'up';
    return rng.chance(0.88) ? 'desk' : 'up';
  }
  return 'up';
}
// how wide a unit wants to be along the hall
export const WANT = { flats: [4.4, 6.6], hotel: [3.2, 3.9], dept: [9, 14], office: [9, 13], mixed: [5, 8.5] };

// ---------------------------------------------------------------- a storey
// { b, k, hall (null: the stairs' own landing), units, doors, box } or null; planned once
export function storey(b, k) {
  const m = b._st || (b._st = new Map());
  if (!m.has(k)) m.set(k, planStorey(b, k));
  return m.get(k);
}
function planStorey(b, k) {
  const core = b.core;
  if (b.house1) return k === 1 ? houseUp(b) : null;
  if (!core || k < 0 || k >= storeysOf(b)) return null;
  if (k === 0 && !core.ground) return null;
  if (b.form) return planShaped(b, k);
  const s = k ? plateOf(b, k) : b.shells[0];
  if (!s || (core.type === 'stairs' && s !== b.shells[0])) return null;
  const F = Frame.forRect(s, core.front), W = F.W, D = F.D;
  const rc = s.rc ? Math.max(...s.rc) : 0, wi = Math.max(0.2, rc * 0.293 + 0.08);
  const rng = new RNG(hashInt(b.seed & 0xffff, k + 1, 0x5e1) >>> 0);
  const fy = storeyY(b, k), cy = k ? fy + (b.fh || 3) - 0.29 : Math.min(groundH(b) - 0.3, 3.1);
  const use = useOf(b), same = s === b.shells[0];
  const full = D - 2 * wi;            // depth of the plate inside its walls
  // the hall: a strip along one side of a small plate, down the middle of a big one
  const mid = core.type === 'lobby' || core.wide ? W >= 13.5 : false;
  let a0, a1;
  if (core.type === 'stairs' || k === 0) { a0 = core.x0; a1 = core.x1; }
  else if (mid) { const w = W > 26 ? 2.8 : 2.1; a0 = (W - w) / 2; a1 = a0 + w; }
  else {
    const w = same && core.x1 ? Math.min(2.3, core.x1 - core.x0) : 2.0;
    if (core.side === 'r') { a1 = W - wi; a0 = a1 - w; } else if (core.side === 'm' && same) { a0 = (core.x0 + core.x1) / 2 - w / 2; a1 = a0 + w; } else { a0 = wi; a1 = wi + w; }
  }
  const wings = [];
  if (a0 - PART - wi >= 3) wings.push({ sg: -1, x0: wi, x1: a0 });
  if (W - wi - a1 - PART >= 3) wings.push({ sg: 1, x0: a1, x1: W - wi });
  // a narrow plate: the lift at the back and one room across the whole front
  if (!wings.length) return k && core.type !== 'stairs' ? frontRoom(b, k, s, F, wi, { fy, cy, use, rng, r: core.side === 'r' }) : null;
  // the stretch of the hall the doors can open onto: [from the front, to] as depths
  const lift = CAB_D + 0.2;
  let span;
  if (core.type === 'stairs') span = k ? [-core.st.z1 + 0.02, core.len + FRONT_T - 0.03] : [FRONT_T + 0.02, FRONT_T + core.st.foot];
  else if (k === 0) span = [FRONT_T + 0.1, core.len + FRONT_T - lift - 0.05];
  else span = [wi + 0.1, D - wi - lift - 0.05];
  const single = core.type === 'stairs';
  if (span[1] - span[0] < 0.93) return null;
  // the units along each side
  const units = [], [w0, w1] = WANT[use], doorsOf = { l: [], r: [] };
  let deep = 0, j = 0;
  for (const g of wings) {
    let n = single ? 1 : Math.max(1, Math.min(6, Math.round(full / rng.range(w0, w1))));
    if (use === 'mixed' && n > 1 && k > 1 && rng.chance(0.25)) n--;
    // every unit's door must reach the hall: the last one starts a door's width before its end
    while (n > 1 && (full / n < 3.2 || wi + full * (n - 1) / n + 0.25 + 0.95 > span[1])) n--;
    const uw = full / n;
    for (let i = 0; i < n; i++, j++) {
      const z1 = -(wi + i * uw) - (i ? PART / 2 : 0), z0 = -(wi + (i + 1) * uw) + (i < n - 1 ? PART / 2 : 0);
      // the unit's frame: its door wall on the hall
      const a = g.sg > 0 ? -PI / 2 : PI / 2;
      const q = F.rect(g.x0, z0, g.x1, z1), Fu = Frame.forRect(q, worldDir(core.front, a));
      const dw = 0.9;
      // the door: near the street end of the unit, within the hall
      const lo = Math.max(span[0] + 0.02, -z1 + 0.25), hi = Math.min(span[1], -z0 - 0.2) - dw;
      if (hi < lo - 1e-6) continue;
      const zd = -(lo + Math.min(hi - lo, rng.chance(0.6) ? 0.15 : (hi - lo) * rng.next()));
      const p = Fu.local(F.wx(g.sg > 0 ? g.x0 : g.x1, zd - dw / 2), F.wz(g.sg > 0 ? g.x0 : g.x1, zd - dw / 2));
      const v = planUnit(b, s, Fu, k, j, { fy, cy, dx: p[0] - dw / 2, dw, use, wi });
      if (!v) continue;
      units.push(v);
      deep = Math.max(deep, -zd + dw);
      doorsOf[g.sg > 0 ? 'r' : 'l'].push({ a0: zd - dw, a1: zd, y0: fy, y1: fy + v.doors[0].h, unit: v });
    }
  }
  if (!units.length) return null;
  const S = { b, k, units, hall: null, id: 's' + b.idx + '.' + k, doors: doorsOf, box: F.wbox(0, fy + (b.pad || 0), -D, W, cy + (b.pad || 0), 0) };
  if (k === 0 || core.type === 'stairs') { for (const v of units) v.hallV = core.v; return S; }
  // the lift hall itself
  const hl = Math.min(D - 2 * wi, Math.max(3.9, mid ? D : deep + 0.7 + lift));
  const hall = liftHall(b, k, s, F, { x0: a0, x1: a1, z0: -(wi + hl), z1: -wi, fy, cy, cx: (a0 + a1) / 2, cw: Math.min(1.5, a1 - a0 - 0.2), use, rng, wi, ops: doorsOf });
  for (const v of units) v.hallV = hall;
  S.hall = hall;
  return S;
}

// A storey of a building of several parts, or with round, cut or leaning walls (shapes.js)
function planShaped(b, k) {
  const core = b.core, A = planOf(b, k);
  if (!A) return null;
  const { F, fy, cy, use } = A, wi = 0.2, rng = new RNG(hashInt(b.seed & 0xffff, k + 1, 0x5e1) >>> 0), front = A.side || core.front;
  const partAt = (x, z) => { let s = null; const wx = F.wx(x, z), wz = F.wz(x, z); for (const t of b.shells) if (!t.annex && t.y0 < fy + 0.4 && t.y1 > fy + 1 && wx > t.x0 && wx < t.x1 && wz > t.z0 && wz < t.z1) s = t; return s || plateOf(b, k) || b.shells[0]; };
  const box = F.wbox(0, fy + (b.pad || 0), -F.D, F.W, cy + (b.pad || 0), 0), id = 's' + b.idx + '.' + k;
  if (A.one) {
    const g = A.one, z0 = g.zb, z1 = z0 + A.hl, W = g.x1 - g.x0, right = b.seed % 2 === 0, za = Math.min(g.za, z1 + 13), dw = 0.9;
    const Fu = Frame.forRect(F.rect(g.x0, z1, g.x1, za), worldDir(front, PI)), cw = Math.min(1.5, W - 0.2), cx = right ? g.x1 - cw / 2 - 0.1 : g.x0 + cw / 2 + 0.1;
    const dc = W > 3.4 ? (right ? g.x0 + 0.75 : g.x1 - 0.75) : (g.x0 + g.x1) / 2, p = Fu.local(F.wx(dc, z1), F.wz(dc, z1)), s = partAt(dc, (z1 + za) / 2);
    const v = planUnit(b, s, Fu, k, 0, { fy, cy, dx: p[0] - dw / 2, dw, use, wi });
    if (!v) return null;
    const S = { b, k, units: [v], id, doors: { l: [], r: [], f: [{ a0: dc - dw / 2, a1: dc + dw / 2, y0: fy, y1: fy + v.doors[0].h, unit: v }] }, box };
    S.hall = v.hallV = liftHall(b, k, s, F, { x0: g.x0, x1: g.x1, z0, z1, fy, cy, cx, cw, use, rng, wi, ops: S.doors });
    return S;
  }
  const units = [], doors = { l: [], r: [] }, dw = 0.9; let deep = 0, j = 0;
  for (const [sg, U] of A.sides) for (const u of U) {
    const x0 = sg > 0 ? A.x1 : A.x0 - u.m, x1 = sg > 0 ? A.x1 + u.m : A.x0, Fu = Frame.forRect(F.rect(x0, u.zb, x1, u.za), worldDir(front, sg > 0 ? -PI / 2 : PI / 2));
    const lo = Math.max(A.span[0] + 0.02, -u.za + 0.25), hi = Math.min(A.span[1], -u.zb - 0.2) - dw;
    if (hi < lo - 1e-6) continue;
    const zd = -(lo + Math.min(hi - lo, rng.chance(0.6) ? 0.15 : (hi - lo) * rng.next())), xd = sg > 0 ? A.x1 : A.x0;
    const p = Fu.local(F.wx(xd, zd - dw / 2), F.wz(xd, zd - dw / 2)), v = planUnit(b, partAt((x0 + x1) / 2, (u.za + u.zb) / 2), Fu, k, j++, { fy, cy, dx: p[0] - dw / 2, dw, use, wi });
    if (!v) continue;
    units.push(v); deep = Math.max(deep, -zd + dw);
    doors[sg > 0 ? 'r' : 'l'].push({ a0: zd - dw, a1: zd, y0: fy, y1: fy + v.doors[0].h, unit: v });
  }
  if (!units.length) return null;
  const S = { b, k, units, hall: null, id, doors, box };
  if (k === 0 || core.type === 'stairs') { for (const v of units) v.hallV = core.v; return S; }
  // (the hall ends where the last door does, the lift behind it)
  const z0 = Math.max(A.zb, Math.min(A.za - 3.9, -(deep + 0.7 + CAB_D + 0.2)));
  const hall = liftHall(b, k, partAt((A.x0 + A.x1) / 2, (A.za + z0) / 2), F, { x0: A.x0, x1: A.x1, z0, z1: A.za, fy, cy, cx: (A.x0 + A.x1) / 2, cw: Math.min(1.5, A.x1 - A.x0 - 0.2), use, rng, wi, ops: doors });
  for (const v of units) v.hallV = hall;
  S.hall = hall;
  return S;
}

// The upper floor of a house: over its ground floor, reached by the stairs inside.
function houseUp(b) {
  const g = b.house1, st = g.st, s = plateOf(b, 1);
  if (!s) return null;
  const F = g.Fp, fy = st.top, r = b.form ? upperRoom(b, F, g.room, st, fy, fy + (b.fh || 2.8) - 0.31) : g.room;
  if (!r) return null;
  const v = makeVenue(b, s, F, 'apartment', new RNG((g.seed ^ 0x2f1d) >>> 0), {
    dynamic: true, front: null, plug: null, doors: [], entry: { x: (st.x0 + st.x1) / 2, z: st.ze - 0.4 },
    room: { x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1, y0: fy, y1: fy + (b.fh || 2.8) - 0.31 },
  });
  // (the well through the slab)
  const q = F.rect(st.x0, st.ze, st.x1, st.zs);
  v.holes.push({ x0: q.x0, z0: q.z0, x1: q.x1, z1: q.z1, y0: g.room.y1 - 0.02, y1: fy + 0.05 });
  v.id = 'u' + b.idx + '.1.0'; v.k = v.floor = 1; v.indoor = true; v.house2 = true; v.st = st; v.lower = g;
  v.theme = g.theme; v.name = null;
  v.wins = b.form ? shapeWindows(v) : facadeWindows(v, s, 0.3);
  return { b, k: 1, units: [v], hall: null, id: 's' + b.idx + '.1', doors: { l: [], r: [], f: [] }, box: v.box };
}

// One room over the whole width at the street, its door on the small lift hall behind it.
function frontRoom(b, k, s, F, wi, o) {
  const { fy, cy, use, rng } = o, W = F.W, D = F.D, hl = CAB_D + 0.2 + 1.5, z0 = -(D - wi), z1 = z0 + hl;
  if (-wi - z1 < 3.2 || W - 2 * wi < 2.6) return null;
  const q = F.rect(wi, z1, W - wi, -wi), Fu = Frame.forRect(q, worldDir(b.core.front, PI)), dw = 0.9;
  const cw = Math.min(1.5, W - 2 * wi - 0.2), cx = o.r ? W - wi - cw / 2 - 0.1 : wi + cw / 2 + 0.1;
  // (the door on the side away from the lift where there is room for it)
  const dc = W - 2 * wi > 3.4 ? (o.r ? wi + 0.75 : W - wi - 0.75) : W / 2;
  const p = Fu.local(F.wx(dc, z1), F.wz(dc, z1));
  const v = planUnit(b, s, Fu, k, 0, { fy, cy, dx: p[0] - dw / 2, dw, use, wi });
  if (!v) return null;
  const S = { b, k, units: [v], id: 's' + b.idx + '.' + k, doors: { l: [], r: [], f: [{ a0: dc - dw / 2, a1: dc + dw / 2, y0: fy, y1: fy + v.doors[0].h, unit: v }] }, box: F.wbox(0, fy + (b.pad || 0), -D, W, cy + (b.pad || 0), 0) };
  S.hall = v.hallV = liftHall(b, k, s, F, { x0: wi, x1: W - wi, z0, z1, fy, cy, cx, cw, use, rng, wi, ops: S.doors });
  return S;
}
function liftHall(b, k, s, F, o) {
  const { fy, cx } = o;
  const hall = makeVenue(b, s, F, 'hall', new RNG(o.rng.int(1, 1e9)), {
    dynamic: true, room: { x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1, y0: fy, y1: Math.min(o.cy, fy + 2.75) }, front: null, plug: null,
    doors: [{ x0: cx - 0.45, x1: cx + 0.45, y0: fy, h: 2.05, z: o.z0 + CAB_D + 0.13, kind: 'elev', main: true, lift: true }],
  });
  hall.id = 'h' + b.idx + '.' + k; hall.k = hall.floor = k; hall.indoor = true;
  hall.ops = o.ops; hall.core = b.core; hall.cab = { cx, cw: o.cw, z: o.z0, d: CAB_D };
  hall.wins = b.form ? shapeWindows(hall) : facadeWindows(hall, s, o.wi);
  hall.name = b.core.v.name;
  hall.use = o.use;
  return hall;
}

function planUnit(b, s, Fu, k, j, o) {
  const rng = new RNG(hashInt(b.seed & 0xffff, k * 31 + j, 0x7a3) >>> 0);
  const W = Fu.W, D = Fu.D;
  const fit = (th) => { const [mw, md] = limits(th); return W >= mw && D - FRONT_T >= md && (KINDS[th.k].minH || 0) <= o.cy - o.fy; };
  const slot = slotFor(b, k, o.use, rng);
  const th = pickTheme(slot, b.dt, rng, fit) || pickTheme('up', b.dt, rng, fit) || pickTheme('unit', b.dt, rng);
  if (!th) return null;
  const K = KINDS[th.k], steel = o.use === 'flats' || rng.chance(0.55);
  const y1 = Math.min(o.cy, o.fy + Math.max(2.5, (K.ceil || 2.7) + 0.2));
  const dh = Math.min(2.02, y1 - o.fy - 0.12);
  // (rooms much bigger than their kind allows are cut short at the far side)
  const [, , mw, md] = limits(th), big = 1.25;
  const x0 = Math.max(0, Math.min(o.dx - 0.4, W - mw * big)), x1 = Math.min(W, Math.max(o.dx + o.dw + 0.4, x0 + mw * big));
  const v = makeVenue(b, s, Fu, th.k === 'home' ? 'apartment' : th.k, rng, {
    dynamic: true, front: null, plug: null,
    room: { x0, x1, z0: -Math.min(D, th.k === 'apartment' ? 14 : md * big), z1: -FRONT_T, y0: o.fy, y1 },
    doors: [{ x0: o.dx, x1: o.dx + o.dw, y0: o.fy, h: dh, z: -FRONT_T / 2, kind: 'swing', main: true, steel, inward: true }],
  });
  v.id = 'u' + b.idx + '.' + k + '.' + j; v.k = v.floor = k; v.unit = { j, num: (k + 1) * 100 + j + 1 }; v.indoor = true;
  v.leaf = steel ? { frame: '#8a8e92', steel: rng.pick(['#5a6068', '#6a5a4a', '#4a5a6a', '#8a7a6a', '#3a4a44', '#b8b4aa']) }
    : { frame: rng.pick(['#3a3c40', '#5a4a3a', '#8a8a86']), swing: rng.pick(['solid', 'solid', 'glass', 'wood']), solid: rng.pick(['#2a2420', '#5a1a1a', '#1a2a3a', '#e8e4dc', '#6a4a30', '#20302a']), wood: rng.pick(['#6a4a30', '#3a2a20', '#a8845a']) };
  v.approach = { x: Fu.wx(o.dx + o.dw / 2, 0.7), z: Fu.wz(o.dx + o.dw / 2, 0.7), y: b.pad + o.fy, yaw: v.F.yaw + PI };
  v.wins = b.form ? shapeWindows(v) : facadeWindows(v, s, o.wi);
  setTheme(v, th, rng);
  nameUnit(v, th, b, slot);
  return v;
}

// ---------------------------------------------------------------- windows
// The painted windows of the building's faces that belong to a room: per wall of the room
// (b back, l left, r right, f front) the openings { w, a0, a1, y0, y1, d } with a along the
// wall (x, or z for the side walls) and d the depth from the room's wall out to the face.
export function facadeWindows(v, s, wi) {
  const out = [], r = v.room, F = v.F;
  const lim = wi + 0.12;
  for (const q of faceSegments(s)) {
    if (!q.M) continue;
    // the face in the room's frame
    const A = F.local(q.ax, q.az), B = F.local(q.bx, q.bz);
    const along = Math.abs(A[1] - B[1]) < 0.02;     // the face runs along x
    let w = null, d = 0;
    if (along) {
      if (Math.abs(A[1] - r.z0) <= lim && A[1] < r.z0) { w = 'b'; d = r.z0 - A[1]; }
      else if (Math.abs(A[1] - r.z1) <= lim && A[1] > r.z1) { w = 'f'; d = A[1] - r.z1; }
    } else if (Math.abs(A[0] - r.x0) <= lim && A[0] < r.x0) { w = 'l'; d = r.x0 - A[0]; }
    else if (Math.abs(A[0] - r.x1) <= lim && A[0] > r.x1) { w = 'r'; d = A[0] - r.x1; }
    if (!w) continue;
    const [t0, t1] = along ? [r.x0 + 0.08, r.x1 - 0.08] : [r.z0 + 0.08, r.z1 - 0.08];
    forEachWindow(s, q, (win, xa, za, xb, zb, y0, y1) => {
      if (y1 < r.y0 + 0.5 || y0 > r.y1 - 0.4) return;
      const a = F.local(xa, za), c = F.local(xb, zb), i = along ? 0 : 1;
      const a0 = Math.max(t0, Math.min(a[i], c[i])), a1 = Math.min(t1, Math.max(a[i], c[i]));
      const v0 = Math.max(r.y0 + 0.02, y0), v1 = Math.min(r.y1 - 0.04, y1);
      if (a1 - a0 < 0.35 || v1 - v0 < 0.35) return;
      // (not where another part of the building stands before it, nor behind the door)
      const ox = (xa + xb) / 2 + q.nx * 0.4, oz = (za + zb) / 2 + q.nz * 0.4;
      if (v.b.shells.length > 1 && v.b.shells.some((e) => e !== s && ox > e.x0 && ox < e.x1 && oz > e.z0 && oz < e.z1 && e.y1 > v0 + 0.4 && e.y0 < v1 - 0.4)) return;
      if (w === 'f' && v.doors.some((e) => e.x0 - 0.12 < a1 && e.x1 + 0.12 > a0 && e.y0 + e.h > v0)) return;
      out.push({ w, a0, a1, y0: v0, y1: v1, d });
    }, r.y1 + 0.4);
  }
  // panes that nearly touch become one opening
  out.sort((p, q) => (p.w < q.w ? -1 : p.w > q.w ? 1 : p.a0 - q.a0));
  const m = [];
  for (const o of out) {
    const l = m[m.length - 1];
    if (l && l.w === o.w && o.a0 - l.a1 < 0.14 && Math.abs(l.y0 - o.y0) < 0.05 && Math.abs(l.y1 - o.y1) < 0.05 && o.a1 - l.a0 < 3.2) { l.mull = [...(l.mull || []), (l.a1 + o.a0) / 2]; l.a1 = o.a1; } else m.push({ ...o });
  }
  return m;
}

// ---------------------------------------------------------------- flats on the open corridors
// the flat behind the door of bay i on storey k; the last bay of a block without outside
// stairs is its lift
export function corridorUnit(b, k, i) {
  const m = b._cu || (b._cu = new Map()), key = k * 64 + i;
  if (!m.has(key)) m.set(key, planCorridorUnit(b, k, i));
  return m.get(key);
}
function planCorridorUnit(b, k, i) {
  const c = b.corr, fh = b.fh, bw = c.bw;
  const lift = c.isApt && !c.reach && b.floors > 1 && i === c.nb - 1;
  const rng = new RNG(hashInt(b.seed & 0xffff, k * 37 + i, 0x3c9) >>> 0);
  const x0 = i * bw, x1 = x0 + bw, yb = k * fh, fy = yb + (k ? 0.02 : CURB_T + 0.02), cy = yb + fh - 0.25;
  const dx0 = x0 + 0.10 * bw, dx1 = x0 + 0.38 * bw, dh = Math.min(0.828 * fh, cy - fy) - 0.01;
  let rd = lift ? 2.0 + CAB_D : Math.min(c.F.D - 0.2, 9.8);
  // (where the back of the block steps out behind this flat, the flat goes on into it)
  if (!lift && b.form && b.shells.length > 1) for (const e of [4, 3, 2, 1]) if (rd + e <= 9.8 && fitsIn(b, c.F, { x0: x0 + 0.08, x1: x1 - 0.08, z0: -rd - e, z1: -FRONT_T, y0: fy, y1: cy }, 0.12)) { rd += e; break; }
  const door = { x0: dx0, x1: dx1, y0: yb, h: dh, z: -FRONT_T / 2, kind: 'swing', main: true, steel: true };
  const v = makeVenue(b, c.s, c.F, lift ? 'hall' : 'apartment', rng, {
    dynamic: true, front: null,
    room: { x0: x0 + 0.08, x1: x1 - 0.08, z0: -rd, z1: -FRONT_T, y0: fy, y1: cy },
    doors: [door],
    plug: { x0: dx0 - 0.005, x1: dx1 + 0.005, y0: yb - 0.02, y1: yb + 0.832 * fh },
  });
  v.id = 'c' + b.idx + '.' + k + '.' + i; v.k = v.floor = k; v.unit = { bay: i, bw, nb: c.nb }; v.corr = true;
  { const d = door, dc = (d.x0 + d.x1) / 2; v.approach.x = v.F.wx(dc, 0.65); v.approach.z = v.F.wz(dc, 0.65); }
  if (lift) {
    const cx = (x0 + x1) / 2;
    v.cab = { cx, cw: Math.min(1.5, bw - 0.5), cars: 1, z: -rd, d: CAB_D };
    v.use = 'flats'; v.bay = true;
    v.ops = { l: [], r: [] }; v.wins = [];
    return v;
  }
  v.wins = (b.form ? shapeWindows(v) : facadeWindows(v, c.s, 0.2)).filter((q) => q.w === 'b');
  const top = k === (b.floors || 1) - 1;
  const th = pickTheme('unit', b.dt, rng, (t) => (t.mode !== 'penthouse' && t.mode !== 'rooftop') || (top && k > 1));
  if (!th) return null;
  setTheme(v, th, rng);
  return v;
}
// does this block's lift stand behind its last corridor door?
export const liftBay = (b) => !!(b.corr && b.corr.isApt && !b.corr.reach && b.floors > 1 && b.corr.nb > 1);
// The stops of the lift of a building: [{ k, v (where its car opens), units }], ground floor first.
export function liftStop(b, k) {
  if (liftBay(b)) return corridorUnit(b, k, b.corr.nb - 1);
  if (!b.core) return null;
  if (k === 0) return b.core.v;
  const S = storey(b, k);
  return S && S.hall;
}
export function liftStops(b) { return liftBay(b) ? b.floors : b.core && b.core.type !== 'stairs' ? storeysOf(b) : 0; }
