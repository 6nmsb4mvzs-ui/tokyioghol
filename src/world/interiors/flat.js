// Floor plans for homes: a rectangle with a door on its front wall and windows on the others
// becomes a genkan and a hall, a bathroom, a kitchen, a living room and bedrooms, with walls
// and doorways between them. homes.js furnishes the rooms.
// Same frame as layouts.js: x along the street face, z = 0 at the face and negative inward.
import { L } from '../../gfx/textures.js';
import { solidPieces } from './build.js';
import { stripDepth } from './plan.js';

export const TH = 0.08;           // partition thickness
const HALF = TH / 2, DW = 0.82;   // width of an inner doorway
const PI = Math.PI;

// ---------------------------------------------------------------- one room of the plan
export class Room {
  constructor(kind, x0, z0, x1, z1) { this.kind = kind; this.x0 = x0; this.z0 = z0; this.x1 = x1; this.z1 = z1; this.doors = []; this.ways = []; this.clears = []; this.wins = { b: [], l: [], r: [], f: [] }; }
  get w() { return this.x1 - this.x0; }
  get d() { return this.z1 - this.z0; }
  get cx() { return (this.x0 + this.x1) / 2; }
  get cz() { return (this.z0 + this.z1) / 2; }
  get area() { return this.w * this.d; }
  span(w) { return w === 'l' || w === 'r' ? [this.z0, this.z1] : [this.x0, this.x1]; }
}

// ---------------------------------------------------------------- the plans
// o: { x0, x1, z0, z1, door: {x0, x1} | null, stair, up (upper floor of a house), beds (wanted),
//      bath (false: none), kitchen (false: hotel) }
// Returns { rooms, walls: [{ ax ('x': a wall along z at x = c | 'z'), c, a0, a1, ops: [{a0, a1, kind}] }] }
export function planFlat(o) {
  const P = { rooms: [], walls: [] };
  const W = o.x1 - o.x0, D = o.z1 - o.z0;
  if (o.up) planUp(P, o, W, D);
  else if (W < 2.35 || D < 3.3) planTiny(P, o, W, D);
  else if (W >= 6.9 && D < 5) planRow(P, o, W, D);
  else if (!o.stair && (W < 5.9 || D < 5)) planStrip(P, o, W, D);
  else planWide(P, o, W, D);
  return P;
}
// a wide shallow home: the flat round the door in the middle, a bedroom at one or both ends
function planRow(P, o, W, D) {
  const dc = (o.door.x0 + o.door.x1) / 2, q = { ...o }, ends = [];
  let left = o.beds;
  for (const s of dc < (o.x0 + o.x1) / 2 ? [1, -1] : [-1, 1]) {
    const w = q.x1 - q.x0, room = s > 0 ? q.x1 - o.door.x1 : o.door.x0 - q.x0;
    if (left < 1 || w < 6.7) break;
    const bw = Math.min(D < 3.6 ? 3.8 : 3.3, w - 4.1, room - 0.3);
    if (bw < 2.5) continue;
    ends.push({ s, x: s > 0 ? q.x1 - bw : q.x0 + bw, x0: s > 0 ? q.x1 - bw + HALF : q.x0, x1: s > 0 ? q.x1 : q.x0 + bw - HALF });
    if (s > 0) q.x1 -= bw + HALF; else q.x0 += bw + HALF;
    left--;
  }
  q.beds = left;
  planStrip(P, q, q.x1 - q.x0, D);
  // (the main room is the one that touches both; a bedroom beside it moves to the other list)
  ends.forEach((e, i) => {
    const R = add(P, i === 0 && o.tatami ? 'tatami' : 'bed', e.x0, o.z0, e.x1, o.z1); R.second = i > 0; R.order = i;
    const N = P.rooms.find((r) => (r.kind === 'one' || r.kind === 'ldk') && (e.s > 0 ? Math.abs(r.x1 - e.x) < 0.1 : Math.abs(r.x0 - e.x) < 0.1)) || P.rooms.find((r) => r.kind === 'bed' && r !== R && (e.s > 0 ? Math.abs(r.x1 - e.x) < 0.1 : Math.abs(r.x0 - e.x) < 0.1));
    wall(P, 'x', e.x, o.z0, o.z1, [N && doorway('x', N, R, N.z1 - 0.7)]);
  });
}
const add = (P, kind, x0, z0, x1, z1) => { const r = new Room(kind, x0, z0, x1, z1); P.rooms.push(r); return r; };
const wall = (P, ax, c, a0, a1, ops = [], o = {}) => { const w = { ax, c, a0, a1, ops: ops.filter(Boolean), ...o }; P.walls.push(w); return w; };
// a doorway in a wall between two rooms, DW wide, near `at`, inside both rooms' stretch
function doorway(ax, A, B, at, kind = 'slide', w = DW) {
  const s0 = ax === 'x' ? 'z0' : 'x0', s1 = ax === 'x' ? 'z1' : 'x1';
  const lo = Math.max(A[s0], B[s0]) + 0.1, hi = Math.min(A[s1], B[s1]) - 0.1;
  if (hi - lo < 0.62) return null;
  const ww = Math.min(w, hi - lo), a0 = Math.max(lo, Math.min(hi - ww, at - ww / 2));
  return { a0, a1: a0 + ww, kind };
}

// a single room (a tiny flat, a dormitory cell); a shower stall if there is any way to fit one
function planTiny(P, o, W, D) {
  const g = Math.min(0.95, D * 0.3), dc = (o.door.x0 + o.door.x1) / 2, left = dc < (o.x0 + o.x1) / 2;
  // wide but shallow: genkan and bathroom one behind the other at the door's end, the room beside
  const e = left ? Math.max(o.door.x1 + 0.15, o.x0 + 1.4) : Math.min(o.door.x0 - 0.15, o.x1 - 1.4), cw = left ? e - o.x0 : o.x1 - e;
  if (W >= 3.6 && cw <= 2.4 && W - cw >= 2.2) {
    const c0 = left ? o.x0 : e, c1 = left ? e : o.x1, main = P.main = add(P, 'one', left ? e + TH : o.x0, o.z0, left ? o.x1 : e - TH, o.z1), zg = o.z1 - g;
    P.gen = add(P, 'genkan', c0, zg + HALF, c1, o.z1); P.side = true;
    const ops = [{ a0: zg + HALF + 0.03, a1: o.z1 - 0.04, kind: 'open', wide: true }];
    const b = add(P, o.bath !== false && D - g >= 1.45 ? 'unitbath' : D - g >= 0.9 ? 'store' : 'void', c0, o.z0, c1, zg - HALF);
    if (b.kind !== 'void') ops.push(doorway('x', main, b, zg - 0.6, 'slide', 0.74));
    wall(P, 'z', zg, c0, c1); wall(P, 'x', left ? e + HALF : e - HALF, o.z0, o.z1, ops);
    return;
  }
  const gen = add(P, 'genkan', o.x0, o.z1 - g, o.x1, o.z1);
  let zt = o.z1 - g;
  if (W >= 1.95 && D >= 5.2 && o.bath !== false) {
    const bw = Math.min(1.1, W - 0.95), bx0 = left ? o.x1 - bw : o.x0, bx1 = bx0 + bw, bz0 = zt - 1.45;
    const lane = add(P, 'hall', left ? o.x0 : bx1 + TH, bz0, left ? bx0 - TH : o.x1, zt);
    const b = add(P, 'unitbath', bx0, bz0 + HALF, bx1, zt - HALF);
    wall(P, 'x', left ? bx0 - HALF : bx1 + HALF, bz0, zt, [doorway('x', lane, b, zt - 0.6, 'slide', 0.74)]);
    wall(P, 'z', bz0, bx0 - (left ? TH : 0), bx1 + (left ? 0 : TH));
    wall(P, 'z', zt, bx0 - (left ? TH : 0), bx1 + (left ? 0 : TH));
    zt = bz0;
  }
  P.main = add(P, 'one', o.x0, o.z0, o.x1, zt);
  P.gen = gen;
}

// the classic one-room flat: hall and bathroom at the door, the room behind them; a bedroom at
// the back of a deep one
function planStrip(P, o, W, D) {
  const dc = (o.door.x0 + o.door.x1) / 2, left = dc < (o.x0 + o.x1) / 2;   // hall on the door's side
  const sd = o.bath === false ? 1.0 : stripDepth(W, D), zs = o.z1 - sd;
  const h0 = left ? o.x0 : Math.min(o.door.x0 - 0.12, o.x1 - 1.0), h1 = left ? Math.max(o.door.x1 + 0.12, o.x0 + 1.0) : o.x1;
  const ww = left ? o.x1 - h1 - TH : h0 - TH - o.x0;
  let hall, stripWall = null;
  if (o.bath !== false && ww >= 1.15 && D >= 3.3) {
    const g = 0.95;
    P.gen = add(P, 'genkan', h0, o.z1 - g, h1, o.z1);
    hall = add(P, 'hall', h0, zs, h1, o.z1 - g);
    const b0 = left ? h1 + TH : o.x0, b1 = left ? o.x1 : h0 - TH;
    wetBlock(P, hall, b0, zs + HALF, b1, o.z1, left);
    // the wall to the main room, open at the hall
    P.zs = zs;
    stripWall = wall(P, 'z', zs, o.x0, o.x1, [{ a0: h0 + (left ? 0 : 0.03), a1: h1 - (left ? 0.03 : 0), kind: 'open', wide: true }]);
  } else {
    P.gen = add(P, 'genkan', Math.max(o.x0, o.door.x0 - 0.2), o.z1 - 0.9, Math.min(o.x1, o.door.x1 + 0.2), o.z1);
    P.zs = o.z1 - 0.9; P.open = true;
  }
  const Dm = P.zs - o.z0, area = Dm * W;
  if (Dm >= 5.7 && W >= 2.7 && o.beds > 0) {
    // a bedroom across the back (two side by side in a wide flat)
    const bd = Math.max(2.65, Math.min(3.3, Dm * 0.45)), zb = o.z0 + bd;
    P.main = add(P, 'ldk', o.x0, zb + HALF, o.x1, P.zs - HALF);
    if (W >= 5.2 && o.beds > 1) {
      const xm = (o.x0 + o.x1) / 2, A = add(P, 'bed', o.x0, o.z0, xm - HALF, zb - HALF), B = add(P, 'bed', xm + HALF, o.z0, o.x1, zb - HALF);
      wall(P, 'x', xm, o.z0, zb - HALF);
      wall(P, 'z', zb, o.x0, o.x1, [doorway('z', P.main, A, xm - 0.8), doorway('z', P.main, B, xm + 0.8)]);
      B.second = true;
    } else {
      const A = add(P, 'bed', o.x0, o.z0, o.x1, zb - HALF);
      wall(P, 'z', zb, o.x0, o.x1, [doorway('z', P.main, A, left ? o.x0 + 1.2 : o.x1 - 1.2, 'slide', W > 3.4 ? 1.5 : 0.9)]);
    }
  } else if (W >= 5.0 && area >= 17 && o.beds > 0 && Dm >= 3) {
    // a bedroom beside the living room
    const bw = Math.min(2.9, W * 0.44), x = left ? o.x1 - bw : o.x0 + bw;
    P.main = add(P, 'ldk', left ? o.x0 : x + HALF, o.z0, left ? x - HALF : o.x1, P.zs - HALF);
    const A = add(P, 'bed', left ? x + HALF : o.x0, o.z0, left ? o.x1 : x - HALF, P.zs - HALF);
    wall(P, 'x', x, o.z0, P.zs - HALF, [doorway('x', P.main, A, P.zs - 1.0)]);
  } else P.main = add(P, 'one', o.x0, o.z0, o.x1, P.zs - (P.open ? 0 : HALF));
  if (stripWall) ontoMain(P, stripWall);
}
// the doors of the rooms of the strip that no hall serves
function ontoMain(P, w) {
  for (const R of P.onMain || []) for (const N of P.rooms) if ((N === P.main || N.kind === 'bed') && Math.abs(N.z1 - (w.c - HALF)) < 0.01) { const d = doorway('z', N, R, R.cx, 'slide', 0.76); if (d) { w.ops.push(d); break; } }
}

// washroom, bath and toilet between the hall and the outer wall; z0 is their inner edge
function wetBlock(P, hall, x0, z0, x1, z1, right) {
  const w = x1 - x0, edge = right ? x0 : x1;
  const A = (a, b) => (right ? [x0 + a, x0 + b] : [x1 - b, x1 - a]);   // distances from the hall
  const cell = (kind, a, b) => { const [p, q] = A(a, b); return add(P, kind, p, z0, q, z1); };
  const div = (a, X, Y, kind = 'swing') => { const x = right ? x0 + a : x1 - a; wall(P, 'x', x, z0, z1, X && Y ? [doorway('x', X, Y, z0 + 0.6, kind, 0.66)] : []); };
  const hw = right ? edge - HALF : edge + HALF, first = (R) => { const d = doorway('x', { z0: z0 - 0.02, z1: Math.min(z1, hall.z1 + 0.05) }, { z0: z0 - 0.02, z1 }, hall.z0 + 0.45, 'slide', 0.74); if (!d) (P.onMain || (P.onMain = [])).push(R); wall(P, 'x', hw, z0 - HALF, z1, [d]); };
  if (w < 2.55) { const b = cell('unitbath', 0, Math.min(w, 2.1)); first(b); if (w > 2.1 + 0.3) { div(2.1 + HALF); cell('void', 2.1 + TH, w); } return; }
  const wash = cell('wash', 0, Math.min(1.55, w * 0.46)); first(wash);
  const c = Math.min(1.55, w * 0.46);
  const bw = Math.min(1.7, w - c - TH), bath = cell('bath', c + TH, c + TH + bw);
  div(c + HALF, wash, bath);
  const rest = w - c - TH - bw - TH;
  if (rest > 0.2) { div(c + TH + bw + HALF); const q = cell(rest >= 0.95 ? 'store' : 'void', c + TH + bw + TH, w); if (rest >= 0.95) (P.onMain || (P.onMain = [])).push(q); }
}

// a house or a big flat: private rooms down one side, hall and washrooms at the front of the
// other, the living room behind them
function planWide(P, o, W, D) {
  const dc = (o.door.x0 + o.door.x1) / 2;
  const sd = stripDepth(W, D), zs = o.z1 - sd;
  const st = o.stair;
  // the column of private rooms: on the side away from the door (and from the stairs of a house)
  let wa = Math.max(2.6, Math.min(3.8, W * 0.4)), right = st ? st.left : dc < (o.x0 + o.x1) / 2;
  const fits = (rt) => (rt ? o.door.x1 + 0.12 + HALF <= o.x1 - wa : o.door.x0 - 0.12 - HALF >= o.x0 + wa);
  if (W - wa < 3.6) wa = W - 3.6;
  if (!fits(right)) { const k = right ? o.x1 - (o.door.x1 + 0.2) : o.door.x0 - 0.2 - o.x0; if (k >= 2.5) wa = Math.min(wa, k); else if (!st && fits(!right)) right = !right; else wa = 0; }
  const useCol = wa >= 2.5 && o.beds > 0 && !(st && W < 6.6);
  const bx0 = useCol && !right ? o.x0 + wa + HALF : o.x0, bx1 = useCol && right ? o.x1 - wa - HALF : o.x1;
  // hall: from the door to the column (or to the nearer wall)
  const toRight = useCol ? right : o.x1 - dc < dc - o.x0 ? true : false;
  let h0 = Math.max(bx0, o.door.x0 - 0.14), h1 = Math.min(bx1, o.door.x1 + 0.14);
  if (toRight) { if (bx1 - h1 < 1.6) h1 = bx1; } else if (h0 - bx0 < 1.6) h0 = bx0;
  // (a leftover too narrow for a room goes to the hall)
  if (h0 - bx0 < 0.95 && bx1 - h1 > 1.2) h0 = bx0; else if (bx1 - h1 < 0.95 && h0 - bx0 > 1.2) h1 = bx1;
  if (h0 - bx0 < 0.3) h0 = bx0;
  if (bx1 - h1 < 0.3) h1 = bx1;
  P.gen = add(P, 'genkan', h0, o.z1 - 1.0, h1, o.z1);
  const hall = add(P, 'hall', h0, zs, h1, o.z1 - 1.0);
  // on either side of the hall: the washrooms where there is more room, a store or study at the other
  const lw = h0 - TH - bx0, rw = bx1 - h1 - TH, wetRight = rw >= lw;
  const small = wetRight ? lw : rw;
  if (Math.max(lw, rw) >= 1.15) { if (wetRight) wetBlock(P, hall, h1 + TH, zs + HALF, bx1, o.z1, true); else wetBlock(P, hall, bx0, zs + HALF, h0 - TH, o.z1, false); }
  if (small > 0.2) {
    const q = wetRight ? add(P, small >= 0.95 ? 'store' : 'void', bx0, zs + HALF, h0 - TH, o.z1) : add(P, small >= 0.95 ? 'store' : 'void', h1 + TH, zs + HALF, bx1, o.z1);
    wall(P, 'x', wetRight ? h0 - HALF : h1 + HALF, zs, o.z1, small >= 0.95 ? [doorway('x', hall, q, zs + 0.5, 'slide', 0.74)] : []);
  }
  P.zs = zs;
  const main = P.main = add(P, 'ldk', bx0, o.z0, bx1, zs - HALF);
  ontoMain(P, wall(P, 'z', zs, bx0, bx1, [{ a0: h0 + 0.03, a1: h1 - 0.03, kind: 'open', wide: true }]));
  if (!useCol) {
    // no column: bedrooms across the back when it is deep enough
    const Dm = main.d;
    if (o.beds > 0 && !st && Dm >= 5.9) {
      const zb = o.z0 + Math.min(3.4, Dm * 0.42), n = W >= 5.4 && o.beds > 1 ? 2 : 1;
      main.z0 = zb + HALF;
      const ops = [];
      for (let i = 0; i < n; i++) { const R = add(P, 'bed', o.x0 + (W / n) * i + (i ? HALF : 0), o.z0, o.x0 + (W / n) * (i + 1) - (i < n - 1 ? HALF : 0), zb - HALF); R.second = i > 0; ops.push(doorway('z', main, R, R.cx)); }
      if (n > 1) wall(P, 'x', o.x0 + W / 2, o.z0, zb - HALF);
      wall(P, 'z', zb, o.x0, o.x1, ops);
    }
    return;
  }
  // the private rooms, front to back
  const cx0 = right ? o.x1 - wa + HALF : o.x0, cx1 = right ? o.x1 : o.x0 + wa - HALF, xw = right ? o.x1 - wa : o.x0 + wa;
  const n = D >= 9 && o.beds > 2 ? 3 : D >= 5.4 ? 2 : 1, ops = [];
  let z = o.z1;
  const cuts = n === 1 ? [D] : n === 2 ? [Math.max(2.7, Math.min(D * 0.46, D - 2.7))] : [D * 0.32, D * 0.34];
  for (let i = 0; i < n; i++) {
    const dd = i === n - 1 ? z - o.z0 : cuts[i], R = add(P, i === 0 && o.tatami ? 'tatami' : 'bed', cx0, z - dd + (i < n - 1 ? HALF : 0), cx1, z - (i ? HALF : 0));
    R.second = i > 0; R.order = i;
    // its door: onto the hall if they meet, else onto the living room
    const nearHall = Math.abs((right ? h1 : h0) - (right ? bx1 : bx0)) < 0.01;
    const d = (nearHall && doorway('x', { z0: zs - HALF, z1: o.z1 - 1.0 }, R, zs + 0.45, 'slide')) || doorway('x', { z0: main.z0, z1: main.z1 }, R, i === 0 ? main.z1 - 0.7 : R.z1 - 0.7, 'slide');
    ops.push(d);
    if (i < n - 1) wall(P, 'z', z - dd, cx0 - HALF, cx1 + HALF);
    z -= dd;
  }
  wall(P, 'x', xw, o.z0, o.z1, ops);
}

// the upper floor of a house: a landing round the stairwell, a small room before and behind it,
// the bedrooms on the other side
function planUp(P, o, W, D) {
  const st = o.stair, L0 = st.left;
  const cw = 0.95, xe = L0 ? st.x1 + cw : st.x0 - cw;       // the inner edge of the landing
  const lx0 = L0 ? o.x0 : xe, lx1 = L0 ? xe : o.x1;
  const zf = o.z1 - 1.35, back = st.ze - 0.95;
  const n = D >= 8.3 ? 3 : D >= 5.6 ? 2 : 1, hs = D / n;
  // (the landing runs back as far as the door of the last bedroom)
  const lb = n > 1 ? Math.min(back, o.z1 - hs * (n - 1) - 1.05) : back, deep = lb - o.z0 >= 1.5, lz0 = deep ? lb : o.z0;
  const land = P.main = add(P, 'landing', lx0, lz0, lx1, zf - HALF);
  const wc = add(P, 'toilet', lx0, zf + HALF, lx1, o.z1);
  wall(P, 'z', zf, lx0, lx1, [doorway('z', land, wc, L0 ? xe - 0.5 : xe + 0.5, 'slide', 0.74)]);
  if (deep) { const s = add(P, 'store', lx0, o.z0, lx1, lb - HALF); wall(P, 'z', lb, lx0, lx1, [doorway('z', land, s, L0 ? xe - 0.5 : xe + 0.5)]); }
  const rx0 = L0 ? xe + TH : o.x0, rx1 = L0 ? o.x1 : xe - TH, xw = L0 ? xe + HALF : xe - HALF;
  const ops = [];
  for (let i = 0; i < n; i++) {
    const a = o.z1 - hs * i, b = i === n - 1 ? o.z0 : o.z1 - hs * (i + 1);
    const R = add(P, i === n - 1 && o.tatami ? 'tatami' : 'bed', rx0, b + (i < n - 1 ? HALF : 0), rx1, a - (i ? HALF : 0));
    R.second = i > 0; R.order = i;
    ops.push(doorway('x', land, R, i === 0 ? Math.max(R.z0 + 0.6, land.z1 - 0.6) : Math.max(land.z0 + 0.6, i === n - 1 ? R.z1 - 0.6 : (R.z0 + R.z1) / 2)));
    if (i < n - 1) wall(P, 'z', a - hs, rx0 - HALF, rx1 + HALF);
  }
  wall(P, 'x', xw, o.z0, o.z1, ops);
}

// ---------------------------------------------------------------- building the plan
// Puts up the partitions with their doorways, and tells every room about its doors and windows.
// K: { wall, wallCol, trim, door, doorLayer, fusuma }
export function raiseWalls(ib, plan, r, fy, K) {
  const mb = ib.mb, H = r.y1;
  ib.home();
  for (const w of plan.walls) {
    const ops = w.ops.map((o) => ({ x0: o.a0, x1: o.a1, y0: fy - 0.2, y1: o.wide ? H - 0.16 : Math.min(fy + 2.0, H - 0.12) }));
    for (const p of solidPieces({ x0: w.a0, x1: w.a1, y0: r.y0, y1: H }, ops)) {
      ib.m(K.wall).hex(K.wallCol);
      const q = w.ax === 'x' ? [w.c - HALF, p.x0, w.c + HALF, p.x1] : [p.x0, w.c - HALF, p.x1, w.c + HALF];
      mb.box(q[0], p.y0, q[1], q[2], p.y1, q[3], { sides: 15, top: false, bottom: p.y0 > fy + 0.5 });
      ib.solid(q[0], p.y0, q[1], q[2], p.y1, q[3]);
      if (K.skirt && p.y0 < fy + 0.1) { ib.m(L.PAINT).hex(K.skirt); if (w.ax === 'x') mb.box(q[0] - 0.01, fy, q[1], q[2] + 0.01, fy + 0.07, q[3], { sides: 15 }); else mb.box(q[0], fy, q[1] - 0.01, q[2], fy + 0.07, q[3] + 0.01, { sides: 15 }); }
    }
    w.ops.forEach((o, i) => {
      const y1 = ops[i].y1, m = (o.a0 + o.a1) / 2, hw = (o.a1 - o.a0) / 2, h = y1 - fy;
      const p = w.ax === 'x' ? ib.at(w.c, m, PI / 2, fy) : ib.at(m, w.c, 0, fy);
      // (part frame: x along the wall, z across it)
      const soft = mb.soft; mb.soft = 0;
      ib.m(L.WOOD).hex(K.trim);
      const t = o.wide ? 0.03 : 0.045, e = HALF + 0.012;
      mb.box(-hw - t, 0, -e, -hw, h + t, e, { sides: 15 }); mb.box(hw, 0, -e, hw + t, h + t, e, { sides: 15 }); mb.box(-hw, h, -e, hw, h + t, e, { sides: 5, bottom: true });
      if (o.kind === 'slide') {
        // a sliding door on the outside of the wall, pushed open along it
        const len = hw * 2 + 0.04, room = (s) => { const a = s > 0 ? m + hw + len : m - hw - len; return s > 0 ? a <= w.a1 + 0.02 : a >= w.a0 - 0.02; };
        const other = (s) => w.ops.some((q) => q !== o && (s > 0 ? q.a0 < m + hw + len && q.a1 > m : q.a1 > m - hw - len && q.a0 < m));
        const dir = w.ax === 'x' ? -1 : 1;
        const s = [1, -1].find((k) => room(k * dir) && !other(k * dir));
        const f = o.face ?? 1, z0 = f * (HALF + 0.014), z1 = f * (HALF + 0.044), a0 = s ? (s > 0 ? hw - 0.1 : -hw - len + 0.1) : -hw + hw * 1.25, a1 = s ? a0 + len : hw;
        if (K.fusuma) {
          ib.m(L.SHOJI ?? L.PAINT).hex(K.door); mb.box(a0, 0.02, Math.min(z0, z1), a1, h - 0.005, Math.max(z0, z1), { sides: 15 });
          ib.m(L.WOOD).hex('#2e2018'); for (const [u0, v0, u1, v1] of [[a0, 0.01, a0 + 0.02, h], [a1 - 0.02, 0.01, a1, h], [a0, 0.01, a1, 0.05], [a0, h - 0.03, a1, h]]) mb.box(u0, v0, Math.min(z0, z1) - 0.003, u1, v1, Math.max(z0, z1) + 0.003, { sides: 15 });
          ib.m(L.METAL).hex('#8a7a50'); mb.lathe((a0 + a1) / 2 - (s || 1) * (len / 2 - 0.08), h * 0.46, z1, [[0.001, 0], [0.026, 0.001], [0.026, 0.004]], 12, { caps: 0 });
        } else {
          ib.m(K.doorLayer ?? L.WOOD).hex(K.door); mb.softBox(a0, 0.015, Math.min(z0, z1), a1, h + 0.02, Math.max(z0, z1), 0.004, 63, 1, 1);
          ib.m(L.METAL).hex('#b8b4a8'); const kx = (a0 + a1) / 2 - (s || 1) * dir * dir * (len / 2 - 0.09); mb.rod(kx, h * 0.42, z1 + f * 0.022, kx, h * 0.56, z1 + f * 0.022, 0.008, 0.008, 7);
        }
        ib.m(L.METAL).hex('#9a968c'); mb.box(Math.min(a0, -hw), h + 0.02, Math.min(f * HALF, z1), Math.max(a1, hw), h + 0.045, Math.max(f * HALF, z1), { sides: 15 });
        o.leaf = { a0: m + (w.ax === 'x' ? -a1 : a0), a1: m + (w.ax === 'x' ? -a0 : a1), f };
      } else if (o.kind === 'swing') {
        // a hinged door standing open against the wall inside the small room
        const f = o.face ?? 1, sg = w.ax === 'x' ? 1 : 1, hx = -hw * sg;
        void f; void hx;
        ib.m(K.doorLayer ?? L.WOOD).hex(K.door);
        const q = (o.into ?? 1) > 0 ? [HALF + 0.005, HALF + hw * 2 - 0.02] : [-HALF - hw * 2 + 0.02, -HALF - 0.005];
        const ex = (o.hinge ?? 1) > 0 ? [hw + 0.002, hw + 0.036] : [-hw - 0.036, -hw - 0.002];
        mb.softBox(ex[0], 0.012, q[0], ex[1], h - 0.01, q[1], 0.004, 63, 1, 1);
        ib.m(L.METAL).hex('#b8b4a8'); const hz = (o.into ?? 1) > 0 ? q[1] - 0.06 : q[0] + 0.06, hx2 = (o.hinge ?? 1) > 0 ? ex[0] - 0.03 : ex[1] + 0.03; mb.rod(hx2, h * 0.49, hz, hx2, h * 0.49, hz - ((o.into ?? 1) > 0 ? 0.1 : -0.1), 0.008, 0.008, 7);
      }
      mb.soft = soft;
      p.end();
    });
  }
  for (const R of plan.rooms) if (R.kind === 'void') ib.solid(R.x0, r.y0, R.z0, R.x1, H, R.z1);
  if (!plan.side && (plan.open || !plan.zs)) { const g = plan.gen, R = plan.main; if (g && Math.abs(R.z1 - g.z0) < 0.05) { clearAt(R, 'f', g.x0 + 0.05, g.x1 - 0.05, 0.6); R.ways.push([(g.x0 + g.x1) / 2, R.z1 - 0.28]); } }
  // doors and windows per room
  const E = 0.14;
  for (const q of ib.v.wins || []) { const k = q.o0 || (q.o0 = { a0: q.a0, a1: q.a1, mull: q.mull }); q.a0 = k.a0; q.a1 = k.a1; q.mull = k.mull; q.owner = null; q.cut = q.wall = undefined; }
  for (const R of plan.rooms) {
    for (const w of plan.walls) for (const o of w.ops) {
      const side = w.ax === 'x' ? (Math.abs(R.x0 - w.c) < E ? 'l' : Math.abs(R.x1 - w.c) < E ? 'r' : null) : Math.abs(R.z0 - w.c) < E ? 'b' : Math.abs(R.z1 - w.c) < E ? 'f' : null;
      if (!side) continue;
      const [s0, s1] = R.span(side);
      if (o.a1 < s0 + 0.05 || o.a0 > s1 - 0.05) continue;
      const door = { w: side, a0: o.a0, a1: o.a1, op: o, leaf: null };
      R.doors.push(door);
      { const p = onWall(R, side, (Math.max(o.a0, s0) + Math.min(o.a1, s1)) / 2, 0.28); R.ways.push([p[0], p[1]]); }
      clearAt(R, side, o.a0 - 0.02, o.a1 + 0.02, R.kind === 'ldk' || R.kind === 'one' ? 0.85 : 0.7);
      if (o.leaf) { const f = o.leaf.f > 0, me = w.ax === 'x' ? (f ? side === 'l' : side === 'r') : f ? side === 'b' : side === 'f'; if (me) { door.leaf = o.leaf; clearAt(R, side, o.leaf.a0, o.leaf.a1, 0.05); } }
    }
    for (const q of ib.v.wins || []) {
      const at = q.w === 'b' ? Math.abs(R.z0 - r.z0) < 0.02 : q.w === 'f' ? Math.abs(R.z1 - r.z1) < 0.02 : q.w === 'l' ? Math.abs(R.x0 - r.x0) < 0.02 : Math.abs(R.x1 - r.x1) < 0.02;
      if (!at) continue;
      const [s0, s1] = R.span(q.w);
      if (q.a1 <= s0 + 0.02 || q.a0 >= s1 - 0.02) continue;
      // (a window cut by a partition ends at it)
      if (q.a0 < s0 + 0.04 || q.a1 > s1 - 0.04) {
        const a0 = Math.max(q.a0, s0 + 0.06), a1 = Math.min(q.a1, s1 - 0.06);
        if (a1 - a0 < 0.4) { q.cut = q.cut ?? true; continue; }
        if (q.owner) continue;
        q.a0 = a0; q.a1 = a1; q.mull = q.mull && q.mull.filter((a) => a > a0 + 0.1 && a < a1 - 0.1);
      }
      q.owner = R; q.cut = false;
      R.wins[q.w].push(q);
    }
  }
  // (what the doorways need: the pieces add theirs behind it)
  for (const R of plan.rooms) R.nc = R.clears.length;
  if (ib.v.wins) for (const q of ib.v.wins) if (q.cut || !q.owner || q.owner.kind === 'void') q.wall = true;
}
export function clearAt(R, w, a0, a1, d) {
  R.clears.push(w === 'b' ? [a0, R.z0, a1, R.z0 + d] : w === 'f' ? [a0, R.z1 - d, a1, R.z1] : w === 'l' ? [R.x0, a0, R.x0 + d, a1] : [R.x1 - d, a0, R.x1, a1]);
}

// ---------------------------------------------------------------- finding places
const hits = (a, b, e = 0.004) => a[0] < b[2] - e && a[2] > b[0] + e && a[1] < b[3] - e && a[3] > b[1] + e;
const rectAt = (R, w, a0, a1, d0, d1) => (w === 'b' ? [a0, R.z0 + d0, a1, R.z0 + d1] : w === 'f' ? [a0, R.z1 - d1, a1, R.z1 - d0] : w === 'l' ? [R.x0 + d0, a0, R.x0 + d1, a1] : [R.x1 - d1, a0, R.x1 - d0, a1]);
export const facing = { b: 0, l: PI / 2, r: -PI / 2, f: PI };
// a point t along wall w of room R, off from it
export function onWall(R, w, t, off = 0) {
  return w === 'b' ? [t, R.z0 + off, 0] : w === 'f' ? [t, R.z1 - off, PI] : w === 'l' ? [R.x0 + off, t, PI / 2] : [R.x1 - off, t, -PI / 2];
}
const isFree = (ib, R, q, pad = 0) => {
  if (q[0] < R.x0 - 1e-3 || q[1] < R.z0 - 1e-3 || q[2] > R.x1 + 1e-3 || q[3] > R.z1 + 1e-3) return false;
  const p = pad ? [q[0] - pad, q[1] - pad, q[2] + pad, q[3] + pad] : q;
  for (const b of ib.busy) if (hits(p, b)) return false;
  return true;
};
// clear of the doorways and their leaves only
const offDoors = (R, q) => { for (let i = 0; i < (R.nc ?? R.clears.length); i++) if (hits(q, R.clears[i])) return false; return true; };
const isClear = (R, q) => { for (const c of R.clears) if (hits(q, c)) return false; return true; };

// The best place along the walls of R for a piece uw wide and dd deep.
// o: { h (its height: nothing taller than a sill goes before a window), clear (free floor in
//      front), walls, want: 'corner' | 'centre' | 'window' | 'far' | 'near', pt: [x, z] (near), ok(w, t),
//      above (it hangs: its lower edge), top (its upper edge), chair (a chair stands before it) }
export function spot(ib, R, uw, dd, o = {}) {
  const h = o.h ?? 0.5, clear = o.clear ?? 0.55, walls = o.walls || ['b', 'l', 'r', 'f'], want = o.want || 'corner', fy = ib.r.y0, C = [];
  walls.forEach((w, wi) => {
    const [s0, s1] = R.span(w), len = s1 - s0;
    if (len < uw + 0.02) return;
    const n = Math.max(1, Math.round((len - uw) / 0.07));
    for (let i = 0; i <= n; i++) {
      const t = s0 + uw / 2 + 0.01 + ((len - uw - 0.02) * i) / n, a0 = t - uw / 2, a1 = t + uw / 2;
      let win = 0, bad = false;
      for (const q of R.wins[w]) {
        if (a1 < q.a0 - 0.04 || a0 > q.a1 + 0.04) continue;
        const sill = q.y0 - fy;
        win = Math.max(win, h > sill ? 0.9 : 0.3);
        // (before a window that reaches down to the floor, only what stays below the hip)
        if (o.above ? q.y1 - fy > o.above : h > Math.max(sill, 0.95) + 0.02) { bad = true; break; }
      }
      if (bad || (o.ok && !o.ok(w, t))) continue;
      const q = rectAt(R, w, a0, a1, 0, dd);
      // (nor may something tall on the wall beside it stand into a window)
      if (!o.above && h > 0.95 && shades(ib, R, q, w, h)) continue;
      if (o.above) { if (!isFreeHigh(ib, q, o.above, o.top ?? o.above + 0.9) || acrossDoor(ib, R, w, a0, a1, o.above) || (o.above < 2.06 && !offDoors(R, q))) continue; } else {
        if (!isFree(ib, R, q) || !isClear(R, q) || (h > 0.9 && !isFreeHigh(ib, q, 0.9, h))) continue;
        if (o.chair && !offDoors(R, rectAt(R, w, t - 0.33, t + 0.33, dd, dd + 0.8))) continue;
        const c = rectAt(R, w, a0 + 0.05, a1 - 0.05, dd, Math.min(dd + clear, (w === 'l' || w === 'r' ? R.w : R.d)));
        if (clear && !isFree(ib, R, c)) continue;
      }
      const e = Math.min(a0 - s0, s1 - a1);
      let sc = -wi * (o.wp ?? 0.8);
      if (want === 'corner') sc -= e; else if (want === 'centre') sc -= Math.abs(t - (s0 + s1) / 2);
      else if (want === 'window') { let m = 3; for (const q2 of R.wins[w]) m = Math.min(m, Math.abs(t - (q2.a0 + q2.a1) / 2)); sc -= m * 1.5; }
      if (o.pt) { const p = onWall(R, w, t, dd / 2); sc -= Math.hypot(p[0] - o.pt[0], p[1] - o.pt[1]) * (o.ptw ?? 1); }
      if (win && want !== 'window') sc -= win;
      C.push([sc, w, t, q]);
    }
  });
  C.sort((p, q) => q[0] - p[0]);
  let best = null;
  for (let i = 0, k = 0; i < C.length && k < 9; i++) {
    const [, w, t, q] = C[i];
    if (!o.above) { if (i && C.slice(Math.max(0, i - 40), i).some((e) => e.tried && e[1] === w && Math.abs(e[2] - t) < 0.2)) continue; k++; C[i].tried = true; if (!passes(ib, R, [q])) continue; }
    const p = onWall(R, w, t, 0); best = { x: p[0], z: p[1], a: p[2], w, t, rect: q, uw, dd };
    break;
  }
  // (nothing hangs where something tall stands)
  if (best && h > 0.9 && !o.above) tall(ib, best.rect, 0, h);
  if (best && clear && !o.above && o.keep !== false) R.clears.push(rectAt(R, best.w, best.t - uw / 2 + 0.05, best.t + uw / 2 - 0.05, dd, dd + Math.min(clear, 0.5)));
  return best;
}
// Would the room stay in one piece with these pieces in it? All its doorways must still meet, and
// no corner of floor worth standing in may be cut off.
const G = 0.15, BODY = 0.31;
export function passes(ib, R, rects) {
  let g = R.grid;
  const mark = (occ, q) => {
    const i0 = Math.max(0, Math.ceil((q[0] - BODY - R.x0) / G - 0.5)), i1 = Math.min(g.nx - 1, Math.floor((q[2] + BODY - R.x0) / G - 0.5));
    const j0 = Math.max(0, Math.ceil((q[1] - BODY - R.z0) / G - 0.5)), j1 = Math.min(g.nz - 1, Math.floor((q[3] + BODY - R.z0) / G - 0.5));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) occ[j * g.nx + i] = 1;
  };
  if (!g) {
    g = R.grid = { nx: Math.max(1, Math.round(R.w / G)), nz: Math.max(1, Math.round(R.d / G)), nb: 0, cut: 0 };
    g.occ = new Uint8Array(g.nx * g.nz);
    for (let j = 0; j < g.nz; j++) for (let i = 0; i < g.nx; i++) { const x = (i + 0.5) * G, z = (j + 0.5) * G; if (x < BODY || z < BODY || R.w - x < BODY || R.d - z < BODY) g.occ[j * g.nx + i] = 1; }
  }
  let fresh = false;
  for (; g.nb < ib.busy.length; g.nb++) { mark(g.occ, ib.busy[g.nb]); fresh = true; }
  if (fresh || g.cut === 0) g.cut = flood(g, g.occ, R);
  const occ = g.occ.slice();
  for (const q of rects) mark(occ, q);
  // (one can still walk up to every larger piece, and to this one)
  const was0 = reach(g, g.occ, R), now0 = reach(g, occ, R);
  if (was0 && now0) {
    const by = (seen, q) => {
      const i0 = Math.max(0, Math.floor((q[0] - 0.5 - R.x0) / G)), i1 = Math.min(g.nx - 1, Math.floor((q[2] + 0.5 - R.x0) / G)), j0 = Math.max(0, Math.floor((q[1] - 0.5 - R.z0) / G)), j1 = Math.min(g.nz - 1, Math.floor((q[3] + 0.5 - R.z0) / G));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (seen[j * g.nx + i]) return true;
      return false;
    };
    for (const q of rects) if (!by(now0, q)) return false;
    for (const q of ib.busy) if ((q[2] - q[0]) * (q[3] - q[1]) > 0.14 && q[2] > R.x0 && q[0] < R.x1 && q[3] > R.z0 && q[1] < R.z1 && by(was0, q) && !by(now0, q)) return false;
  }
  // (a room already in two pieces: whatever is still reached must stay so)
  if (g.cut > 0.6) { let was = 0, now = 0, taken = 0; const a = reach(g, g.occ, R), b = reach(g, occ, R); if (!a || !b) return false; for (let k = 0; k < occ.length; k++) { was += a[k]; now += b[k]; if (a[k] && occ[k]) taken++; } return (was - taken - now) * G * G <= 0.4; }
  return flood(g, occ, R) <= Math.max(g.cut, 0) + 0.4;
}
// the area (m²) that cannot be reached from the first doorway; 99 if a doorway is cut off
const cellAt = (g, occ, R, p) => {
  const i = Math.min(g.nx - 1, Math.max(0, Math.floor((p[0] - R.x0) / G))), j = Math.min(g.nz - 1, Math.max(0, Math.floor((p[1] - R.z0) / G)));
  let b = -1, bd = 9;
  for (let y = Math.max(0, j - 2); y <= Math.min(g.nz - 1, j + 2); y++) for (let x = Math.max(0, i - 2); x <= Math.min(g.nx - 1, i + 2); x++) { const k = y * g.nx + x, d = (x - i) ** 2 + (y - j) ** 2; if (!occ[k] && d < bd) { bd = d; b = k; } }
  return b;
};
// what is reached from the room's first doorway
function reach(g, occ, R) {
  let start = -1;
  if (R.ways.length) start = cellAt(g, occ, R, R.ways[0]); else for (let k = 0; k < occ.length; k++) if (!occ[k]) { start = k; break; }
  if (start < 0) return null;
  const seen = new Uint8Array(occ.length), st = [start]; seen[start] = 1;
  while (st.length) {
    const k = st.pop(), x = k % g.nx, y = (k / g.nx) | 0;
    if (x > 0 && !occ[k - 1] && !seen[k - 1]) { seen[k - 1] = 1; st.push(k - 1); }
    if (x < g.nx - 1 && !occ[k + 1] && !seen[k + 1]) { seen[k + 1] = 1; st.push(k + 1); }
    if (y > 0 && !occ[k - g.nx] && !seen[k - g.nx]) { seen[k - g.nx] = 1; st.push(k - g.nx); }
    if (y < g.nz - 1 && !occ[k + g.nx] && !seen[k + g.nx]) { seen[k + g.nx] = 1; st.push(k + g.nx); }
  }
  return seen;
}
// the floor cut off from it (99: a doorway is)
function flood(g, occ, R) {
  const seen = reach(g, occ, R);
  if (!seen) return 99;
  for (const p of R.ways) { const k = cellAt(g, occ, R, p); if (k < 0 || !seen[k]) return 99; }
  let n = 0;
  for (let k = 0; k < occ.length; k++) if (!occ[k] && !seen[k]) n++;
  return n * G * G;
}
const shades = (ib, R, q, w0, h) => { for (const w of ['b', 'l', 'r', 'f']) if (w !== w0) for (const n of R.wins[w]) if (h > Math.max(n.y0 - ib.r.y0, 0.95) + 0.02 && hits(q, rectAt(R, w, n.a0, n.a1, 0, 0.36))) return true; return false; };
// what stands or hangs high along the walls: rects with their lower and upper edge (over the floor)
export const tall = (ib, q, y0 = 0, y1 = 9) => { (ib.high || (ib.high = [])).push([q[0], q[1], q[2], q[3], y0, y1]); };
const isFreeHigh = (ib, q, y0 = 0, y1 = 9) => { for (const b of ib.high || []) if (hits(q, b) && y0 < (b[5] ?? 9) - 0.01 && y1 > (b[4] ?? 0) + 0.01) return false; return true; };
// would something hung from a0 to a1 on wall w, its lower edge at y, hang across a doorway, a
// sliding door or the way in?
function acrossDoor(ib, R, w, a0, a1, y) {
  const r = ib.r, head = Math.min(2.0, r.y1 - (ib.fy ?? r.y0) - 0.12) + 0.06;
  for (const d of R.doors) {
    if (d.w !== w) continue;
    if (a1 > d.a0 - 0.07 && a0 < d.a1 + 0.07 && (d.op.wide || y < head)) return true;
    if (d.leaf && y < head && a1 > d.leaf.a0 - 0.02 && a0 < d.leaf.a1 + 0.02) return true;
  }
  if (w === 'f' && Math.abs(R.z1 - r.z1) < 0.02) for (const d of ib.v.doors) if (a1 > d.x0 - 0.08 && a0 < d.x1 + 0.08) return true;
  return false;
}
// a free place in the open floor for something w x d, pad clear all round
export function middle(ib, R, w, d, o = {}) {
  const pad = o.pad ?? 0.5, wl = o.wall ?? 0.45, tx = o.x ?? R.cx, tz = o.z ?? R.cz;
  let best = null, bs = Infinity;
  for (let x = R.x0 + wl + w / 2; x <= R.x1 - wl - w / 2 + 1e-6; x += 0.12) for (let z = R.z0 + wl + d / 2; z <= R.z1 - wl - d / 2 + 1e-6; z += 0.12) {
    const s = Math.hypot(x - tx, z - tz);
    if (s >= bs) continue;
    const q = [x - w / 2, z - d / 2, x + w / 2, z + d / 2];
    if (!isFree(ib, R, q, pad) || !isClear(R, q) || (o.solid !== false && !passes(ib, R, [q]))) continue;
    bs = s; best = { x, z };
  }
  return best;
}
// A screen on one wall and seats facing it across the room: returns { tv: {x, z, a}, sofa: {x, z, a, w}, table: {x, z} }
export function lounge(ib, R, o = {}) {
  const tw = o.tw ?? 1.4, td = 0.44, sd = o.sd ?? 0.86;
  let best = null, bs = -Infinity;
  for (const w of ['b', 'l', 'r', 'f']) {
    const across = w === 'l' || w === 'r' ? R.w : R.d, [s0, s1] = R.span(w), len = s1 - s0;
    for (const sw of o.sws || [2.1, 1.7, 1.4]) {
      const uw = Math.max(tw, sw);
      if (len < uw + 0.1) continue;
      for (const gap of [2.0, 1.65, 1.35, 1.1]) {
        const deep = td + gap + sd;
        if (deep > across + 1e-3) continue;
        const n = Math.max(1, Math.round((len - uw) / 0.12));
        for (let i = 0; i <= n; i++) {
          const t = s0 + uw / 2 + 0.02 + ((len - uw - 0.04) * i) / n;
          if (R.wins[w].some((q) => t + tw / 2 > q.a0 && t - tw / 2 < q.a1)) continue;
          const a = rectAt(R, w, t - tw / 2, t + tw / 2, 0, td), b = rectAt(R, w, t - sw / 2, t + sw / 2, td + gap, deep), m = rectAt(R, w, t - 0.55, t + 0.55, td, td + gap);
          if (!isFree(ib, R, a) || !isClear(R, a) || !isFree(ib, R, b) || !isClear(R, b) || !isFree(ib, R, m)) continue;
          const back = across - deep;
          // (against a wall or well clear of it, never a slot nobody fits through)
          if (back > 0.06 && back < 0.62) continue;
          const sc = sw * 0.6 + gap * 0.7 - (back > 0.06 ? 0.35 : 0) - Math.abs(t - (s0 + s1) / 2) * 0.12 + (o.prefer === w ? 0.6 : 0);
          if (sc > bs && passes(ib, R, [a, b])) {
            bs = sc;
            const p = onWall(R, w, t, 0), f = facing[w], q = onWall(R, w, t, deep), c = onWall(R, w, t, td + gap / 2 + 0.1);
            best = { w, t, gap, tv: { x: p[0], z: p[1], a: p[2] }, sofa: { x: q[0], z: q[1], a: f + PI, w: sw }, mid: { x: c[0], z: c[1], a: f }, lane: rectAt(R, w, t - 0.4, t + 0.4, td, td + 0.45) };
          }
        }
      }
    }
  }
  return best;
}
export { isFree, isClear, offDoors, hits, rectAt };
