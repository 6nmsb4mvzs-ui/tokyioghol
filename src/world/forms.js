// The shapes of the buildings.
//
// buildings.js plans every building as one upright box (a tower: a podium and a shaft). Here
// most of them get the outline such buildings have in big cities: upper storeys that step or
// slope back from the street, tiers, cut and rounded corners, wings round a court, slabs on a
// podium, stacked and shifted boxes, open balcony fronts, lift shafts that rise over the roof,
// tapered, turned, round and bundled towers, houses of two volumes and roofs of every kind.
//
// A form only rearranges the inside of the building's own rectangle, keeps the front of its
// ground floor in place and has its own random stream: the city around it stays as it was. The
// storeys keep their heights (storey k starts at gh + (k - 1) * fh), so the rooms, the lift and
// the windows follow from the parts (interiors/floors.js asks every storey for its outline).
// Coordinates are those of the building's frame: x 0..W along the street, z -D..0 into the lot.
import { RNG, clamp } from '../core/rng.js';
import { L, LAYER_META } from '../gfx/textures.js';
import { Frame } from './kit.js';
import { isPlain } from './plain.js';

const PI = Math.PI;
const KEYS = ['n', 'e', 's', 'w'];
const OPP = { n: 's', s: 'n', e: 'w', w: 'e' };
const SIDES = { s: ['w', 'e'], n: ['e', 'w'], e: ['s', 'n'], w: ['n', 's'] };   // left, right seen from the street

// what a form is made with
class Body {
  constructor(b, rng) {
    const s = b.shells[0], F = Frame.forRect(b.fp, b.front);
    Object.assign(this, { b, rng, F, W: F.W, D: F.D, s, f: s.f, n: b.floors || 1, fh: b.fh || 3, dt: b.dt });
    const g = s.f[b.front];
    this.gh = g && g.g >= 0 && g.gh > 0 ? g.gh : this.fh;
    const [l, r] = SIDES[b.front];
    this.side = { front: b.front, back: OPP[b.front], left: l, right: r };
    const t = b.lot.touch || {};
    this.street = { left: !!t[l], right: !!t[r], back: !!t[OPP[b.front]] };
    // the wall for parts of the building that have windows all round: the front's
    this.win = up(g);
    this.out = []; this.parts = [];
  }
  // height of the floor of storey k (0: the pad)
  y(k) { return k <= 0 ? 0 : this.gh + (k - 1) * this.fh; }
  get top() { return this.y(this.n); }
  // the faces of a part r = [x0, z0, x1, z1]: the building's own walls where it reaches its
  // edges, a wall with windows where it stands back from them. o: { all (windows all round), L, t }
  faces(r, ground, o = {}) {
    const at = { front: Math.abs(r[3]) < 0.06, back: Math.abs(r[1] + this.D) < 0.06, left: Math.abs(r[0]) < 0.06, right: Math.abs(r[2] - this.W) < 0.06 }, out = {};
    for (const k of ['front', 'back', 'left', 'right']) {
      const own = this.f[this.side[k]];
      let f = at[k] && !(o.all && !ground) ? own : k === 'front' && ground ? own : this.win;
      if (!ground) f = up(f);
      if (o.L !== undefined && LAYER_META[f.L] && (f.L === this.win.L || o.all)) f = { ...f, L: o.L, t: o.t };
      else if (o.t !== undefined) f = { ...f, t: o.t };
      out[this.side[k]] = f;
    }
    return out;
  }
  // a part of the building: an upright box between two heights
  part(r, y0, y1, o = {}) {
    const { x0, z0, x1, z1 } = this.F.rect(r[0], r[1], r[2], r[3]), s0 = this.s;
    const s = { x0, z0, x1, z1, y0, y1, f: o.f || this.faces(r, y0 < 0.01, o), roof: o.roof ?? L.ROOF_CONCRETE, tint: s0.tint, clean: s0.clean };
    if (s0.shops && y0 < 0.01) s.shops = true;
    if (o.roofT) s.roofT = o.roofT;
    if (o.soffit) s.soffit = o.soffit === true ? this.under : o.soffit;
    if (o.rc) { s.rc = this.corners(o.rc); s.seg = o.seg || 8; s.own = true; }
    if (o.cut) { s.cut = true; s.seg = 1; s.own = true; }
    if (o.sharp) s.own = true;
    if (o.rail) s.rail = o.rail;
    if (o.role) s.role = o.role;
    if (o.pitched) Object.assign(s, o.pitched);
    this.out.push(s);
    return s;
  }
  get under() { return '#c9c6bf'; }
  // [front left, front right, back right, back left] -> [nw, sw, se, ne]
  corners(c) {
    const F = this.F, P = [[0, 0], [1, 0], [1, -1], [0, -1]], out = [0, 0, 0, 0];
    P.forEach(([x, z], i) => {
      const e = x ? 1 : -1, d = z ? -1 : 1, wx = e * F.c + d * F.s, wz = -e * F.s + d * F.c;
      out[wx < 0 ? (wz < 0 ? 0 : 1) : wz > 0 ? 2 : 3] = c[i];
    });
    return out;
  }
  // a part that changes on its way up. Q: [{ y, r: [x0, z0, x1, z1], rx, rz (four corners as in
  // corners()), a, dy: { front, back, left, right } }, ...]
  loft(Q, o = {}) {
    const swap = this.b.front === 'e' || this.b.front === 'w', NIL = [0, 0, 0, 0];
    const sec = Q.map((q) => {
      const r = this.F.rect(q.r[0], q.r[1], q.r[2], q.r[3]), rx = this.corners(q.rx || NIL), rz = this.corners(q.rz || q.rx || NIL);
      const e = { y: q.y, ...r, rx: swap ? rz : rx, rz: swap ? rx : rz, a: q.a || 0 };
      if (q.dy) { e.dy = {}; for (const k in q.dy) e.dy[this.side[k]] = q.dy[k]; }
      return e;
    });
    const B = { x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity };
    for (const q of sec) {
      const mx = (q.x0 + q.x1) / 2, mz = (q.z0 + q.z1) / 2, w = (q.x1 - q.x0) / 2, d = (q.z1 - q.z0) / 2, c = Math.abs(Math.cos(q.a)), n = Math.abs(Math.sin(q.a)), k = q.a && Math.min(...q.rx) > 0.9 * Math.min(w, d) ? 0 : 1;
      const ex = k ? w * c + d * n : Math.max(w, d), ez = k ? w * n + d * c : Math.max(w, d);
      B.x0 = Math.min(B.x0, mx - (q.a ? ex : w)); B.x1 = Math.max(B.x1, mx + (q.a ? ex : w)); B.z0 = Math.min(B.z0, mz - (q.a ? ez : d)); B.z1 = Math.max(B.z1, mz + (q.a ? ez : d));
    }
    const q0 = Q[0], f = o.f || this.faces(q0.r, false, o), s0 = this.s;
    const s = { ...B, y0: q0.y, y1: Q[Q.length - 1].y, f, roof: o.roof ?? L.ROOF_CONCRETE, tint: s0.tint, clean: s0.clean, sec, seg: o.seg || 6, own: true };
    if (o.cut) s.cut = true;
    if (o.smooth) s.smooth = true;
    if (o.soffit) s.soffit = this.under;
    if (o.role) s.role = o.role;
    if (o.rail) s.rail = o.rail;
    this.out.push(s);
    return s;
  }
  // things that belong to the building but are no rooms: slabs, columns, crowns (static, seen from afar)
  add(k, o) { this.parts.push({ k, ...o }); }
  box(x0, y0, z0, x1, y1, z1, c, layer = L.PAINT, o = {}) { this.add('box', { x0, y0, z0, x1, y1, z1, c, L: layer, ...o }); }
  done(name) {
    const { b } = this;
    if (!this.out.length) return false;
    b.shells = [...this.out, ...b.shells.filter((s) => s.annex)];
    b.form = name; b.floors = this.n; b.parts = this.parts; b.F0 = this.F; b.gh0 = this.gh;
    return true;
  }
}
const up = (f) => (f && f.g >= 0 ? { ...f, g: -1, gh: 0 } : f);

// pick by weight among the forms that fit: [[weight, fn], ...] with fn() returning false when
// there is no room for it
function choose(rng, list) {
  const L0 = list.filter((e) => e[0] > 0);
  while (L0.length) {
    let q = rng.next() * L0.reduce((m, e) => m + e[0], 0), i = 0;
    while (i < L0.length - 1 && (q -= L0[i][0]) > 0) i++;
    if (L0[i][1]()) return true;
    L0.splice(i, 1);
  }
  return false;
}

const PALE = ['#f2efe8', '#e9e4da', '#dfe3e5', '#d6cfc3', '#c9c4ba'], DARK = ['#4a4d52', '#5a4f47', '#3f474c', '#6b5a4c', '#54585a'], WARM = ['#b8735a', '#a8644c', '#c08a68', '#9a6b56', '#8c5a48'];
const GLASS = ['F_GLASS_DARK', 'F_GLASS_SILVER', 'F_GLASS_BLUE', 'F_GLASS_TEAL'], WALLS = ['F_TILE_WHITE', 'F_TILE_BEIGE', 'F_TILE_GREY', 'F_TILE_BROWN', 'F_CONCRETE_RAW', 'F_COMMERCIAL'];
const layerOf = (rng, list) => L[rng.pick(list)];

// ================================================================ blocks of several storeys
// Upper storeys stepping back from the street (the slant line every street in Tokyo has).
function steps(C, o = {}) {
  const { rng, W, D, n } = C, per = o.per ?? (n > 7 && rng.chance(0.5) ? 2 : 1);
  let m = Math.min(o.m ?? rng.int(2, 4), Math.floor((n - 2) / per)), run = o.run ?? rng.range(1.3, 2.3) * (per > 1 ? 1.25 : 1);
  while (m > 1 && D - m * run < 6) m--;
  if (m < 1 || D - m * run < 5.5 || (m === 1 && run * C.fh < 4)) return false;
  // (towards the side street as well on a corner)
  const sd = o.side ?? (W > 13 && (C.street.left || C.street.right) && rng.chance(0.55)), l = sd && C.street.left, r = sd && C.street.right && !l, rail = rng.pick(['glass', 'wall', 'bars', 'green']);
  C.part([0, -D, W, 0], 0, C.y(n - m * per), { rail });
  for (let i = 1; i <= m; i++) C.part([l ? i * run : 0, -D, r ? W - i * run : W, -i * run], C.y(n - (m - i + 1) * per), C.y(n - (m - i) * per), { rail });
  return C.done('steps');
}
// The same line as one sloping sheet of glass or tiles over the last storeys.
function slant(C) {
  const { rng, W, D, n, fh } = C, q = Math.min(n - 2, rng.int(2, n > 8 ? 4 : 3)), h = q * fh, run = Math.min(h / rng.range(1.35, 2.1), D - 5);
  if (q < 1 || run < 1.6) return false;
  const y = C.y(n - q);
  C.part([0, -D, W, 0], 0, y);
  const glassy = rng.chance(0.55), f = C.faces([0, -D, W, 0], false);
  if (glassy) f[C.b.front] = { ...f[C.b.front], L: layerOf(rng, ['F_GLASS_DARK', 'F_GLASS_SILVER', 'F_GLASS_TEAL']), t: '#ffffff' };
  const lip = rng.chance(0.35) ? 0.9 : 0;
  C.loft([{ y, r: [0, -D, W, -lip] }, { y: C.top, r: [0, -D, W, -run - lip] }], { f, cut: true, rail: 'wall' });
  return C.done('slant');
}
// A corner of the last storeys left out for a roof terrace.
function notch(C) {
  const { rng, W, D, n } = C;
  if (W < 8.5 || D < 9 || n < 4) return false;
  const q = rng.int(1, Math.min(3, n - 2)), a = clamp(W * rng.range(0.35, 0.5), 3.4, W - 4.2), c = clamp(D * rng.range(0.3, 0.45), 3.4, D - 4.6), y = C.y(n - q), left = C.street.left || (!C.street.right && rng.chance(0.5));
  const rail = rng.pick(['glass', 'bars', 'green']);
  C.part([0, -D, W, 0], 0, y, { rail });
  if (left) { C.part([a, -D, W, 0], y, C.top); C.part([0, -D, a, -c], y, C.top); } else { C.part([0, -D, W - a, 0], y, C.top); C.part([W - a, -D, W, -c], y, C.top); }
  return C.done('notch');
}
// The stairs and the lift in a closed shaft beside the front, higher than the roof.
function shaft(C) {
  const { rng, W, D, n } = C, sw = rng.range(2.3, 2.9);
  if (W < 6.4 || D < 7.5 || n < 4 || W - sw < 3.8) return false;
  const left = rng.chance(0.5), rec = rng.range(0.45, 0.9), sd = Math.min(rng.range(4, 5.5), D - 3.4), y = C.y(1), hi = C.top + rng.range(2.2, 3.6);
  const x0 = left ? 0 : W - sw, x1 = left ? sw : W, layer = rng.pick([L.F_BLANK, L.F_CONCRETE_RAW, L.F_BLANK_ALC, L.F_BLANK_DARK]), t = rng.pick(rng.chance(0.4) ? DARK : rng.chance(0.3) ? WARM : PALE);
  C.part([0, -D, W, 0], 0, y);
  C.part(left ? [sw, -D, W, -rec] : [0, -D, W - sw, -rec], y, C.top, { rail: 'wall' });
  C.part([x0, -D, x1, -sd], y, C.top, { rail: 'wall' });
  const f = {}, w = { L: layer, g: -1, gh: 0, bay: 3, fh: C.fh, t };
  for (const k of KEYS) f[k] = w;
  C.part([x0, -sd, x1, 0], y, hi, { f, role: 'shaft' });
  // a slot of stairwell windows down its middle, or the number of the house at its foot
  if (rng.chance(0.7)) { const c = (x0 + x1) / 2, ww = rng.range(0.3, 0.55); C.add('slot', { x0: c - ww, x1: c + ww, y0: y + 0.9, y1: hi - 1.2, z: 0, step: C.fh }); }
  return C.done('shaft');
}
// Two houses in one: a tall narrow part beside a lower one that stands back a little.
function split(C, o = {}) {
  const { rng, W, D, n } = C;
  if (W < 9 || n < 3) return false;
  const w1 = clamp(W * rng.range(0.36, 0.64), 4.4, W - 4.4), a = rng.int(1, Math.max(1, Math.round(n * 0.22))), d = rng.int(1, Math.max(1, Math.round(n * 0.3)));
  const flip = rng.chance(0.5), n1 = flip ? n + a : Math.max(2, n - d), n2 = flip ? Math.max(2, n - d) : n + a, o1 = flip ? 0 : rng.range(0, 1.4), o2 = flip ? rng.range(0, 1.4) : 0, y = C.y(1);
  const skin = rng.chance(0.62) ? { L: layerOf(rng, o.skins || (rng.chance(0.4) ? GLASS : WALLS)), t: rng.pick(['#ffffff', '#ffffff', '#f3e9dc', '#e6ebee', '#d9d2c8']) } : {};
  C.part([0, -D, W, 0], 0, y);
  C.part([0, -D, w1, -o1], y, C.y(n1), { rail: 'wall', ...(flip ? skin : {}) });
  C.part([w1, -D, W, -o2], y, C.y(n2), { rail: 'wall', ...(flip ? {} : skin) });
  C.n = Math.max(n1, n2);
  return C.done('split');
}
// Boxes of one to three storeys, each pushed a little to another side.
function shift(C, o = {}) {
  const { rng, W, D, n } = C;
  if (n < 4 || W < 6 || D < 8) return false;
  const big = o.big ?? 1, zs = [0, rng.range(0.8, 1.5) * big, rng.range(0.3, 0.7) * big], xs = W > 9 ? [0, rng.range(0.6, 1.3) * big] : [0, 0], y1 = C.y(1);
  C.part([0, -D, W, 0], 0, y1);
  let k = 1, i = rng.int(0, 1), alt = rng.chance(0.4) ? { L: layerOf(rng, rng.chance(0.5) ? GLASS : WALLS), t: '#ffffff' } : {};
  while (k < n) {
    let m = Math.min(n - k, rng.int(1, n > 9 ? 4 : 2));
    if (n - k - m === 1 && m < 3) m++;
    const z = i % 2 ? zs[1 + (i >> 1) % 2] : 0, l = i % 2 ? xs[1] : 0, r = i % 2 ? 0 : xs[1];
    C.part([l, -D, W - r, -z], C.y(k), C.y(k + m), { soffit: true, rail: rng.pick(['glass', 'wall', 'bars']), ...(i % 2 ? alt : {}) });
    k += m; i++;
  }
  return C.done('shift');
}
// Corners cut off straight (as the crossings of Barcelona have it) or round, up the whole height.
function corner(C, o = {}) {
  const { rng, W, D } = C, m = Math.min(W, D), st = C.street.left || C.street.right, cut = o.cut ?? rng.chance(0.5);
  if (m < 6.5) return false;
  let c;
  if (st && rng.chance(0.75)) { const r = clamp(m * rng.range(0.26, 0.42), 2.2, cut ? 5 : 6.5); c = C.street.left ? [r, 0, 0, 0] : [0, r, 0, 0]; if (C.street.left && C.street.right) c = [r, r, 0, 0]; }
  else { const r = clamp(W * rng.range(0.14, 0.26), 1.1, cut ? 3.2 : 4.5); c = [r, r, 0, 0]; }
  if (W - 2 * Math.max(...c) < 3.4) return false;
  C.part([0, -D, W, 0], 0, C.top, { rc: c, cut, rail: 'wall' });
  // a turret over the round corner
  const R = Math.max(...c);
  if (!cut && R >= 2.6 && rng.chance(0.45) && c.filter((v) => v).length === 1) {
    const h = C.fh * rng.pick([1, 1, 2]), l = c[0] > 0;
    C.part(l ? [0, -2 * R, 2 * R, 0] : [W - 2 * R, -2 * R, W, 0], C.top, C.top + h, { rc: [R, R, R, R], all: true, role: 'crown' });
    if (rng.chance(0.6)) C.add('dome', { x: l ? R : W - R, z: -R, y: C.top + h, r: R + 0.25, h: R * rng.pick([0.45, 0.8, 1.5]), cone: rng.chance(0.4), c: rng.pick(['#5a6e68', '#4a5058', '#6a6258', '#7a4a3c']) });
  }
  return C.done(cut ? 'cut' : 'round');
}
// Every storey an open gallery to the street: slabs from side wall to side wall, the glass behind.
function loggia(C, o = {}) {
  const { rng, W, D, n } = C, rec = o.rec ?? rng.range(1.05, 1.5);
  if (D - rec < 6 || n < 3 || W < 4.6) return false;
  const y = C.y(1), c = rng.pick(rng.chance(0.25) ? DARK : PALE), fins = rng.chance(0.55), st = rng.pick(['bars', 'glass', 'wall', 'bars']);
  C.part([0, -D, W, 0], 0, y);
  C.part([0, -D, W, -rec], y, C.top, { rail: 'wall' });
  for (let k = 1; k <= n; k++) C.box(0, C.y(k) - (k === 1 ? 0.02 : 0.2), -rec, W, C.y(k) + (k === 1 ? 0.06 : 0), 0, c, L.CONCRETE);
  if (fins) { C.box(0, y, -rec, 0.16, C.top - 0.2, 0, c, L.CONCRETE); C.box(W - 0.16, y, -rec, W, C.top - 0.2, 0, c, L.CONCRETE); }
  else { const m = Math.max(2, Math.round(W / 4)); for (let i = 0; i <= m; i++) { const x = clamp((W * i) / m, 0.12, W - 0.12); C.box(x - 0.09, y, -0.24, x + 0.09, C.top - 0.2, -0.06, c, L.PAINT); } }
  for (let k = 1; k < n; k++) C.add('rail', { x0: fins ? 0.16 : 0, x1: fins ? W - 0.16 : W, y: C.y(k) + (k === 1 ? 0.06 : 0), z: -0.06, st, c });
  C.b.loggia = rec;
  return C.done('loggia');
}
// The last storey stands back all round under a thin roof that flies out over it.
function floating(C) {
  const { rng, W, D, n } = C, e = rng.range(1.3, 2.1), back = rng.chance(0.5) ? 0 : e;
  if (W - 2 * e < 3.6 || D - e - back < 5 || n < 3) return false;
  const y = C.y(n - 1), c = rng.pick(rng.chance(0.4) ? DARK : PALE), t = 0.28;
  C.part([0, -D, W, 0], 0, y, { rail: rng.pick(['glass', 'bars']) });
  C.part([e, -D + back, W - e, -e], y, C.top, { all: true, L: layerOf(rng, GLASS), t: '#ffffff', rail: 'none' });
  C.box(0.1, C.top, -D + 0.1, W - 0.1, C.top + t, -0.1, c);
  for (const x of [0.35, W - 0.35]) for (const z of [-0.35, ...(back ? [-D + 0.35] : [])]) C.box(x - 0.09, y, z - 0.09, x + 0.09, C.top, z + 0.09, c, L.PAINT);
  C.b.roofLift = t;
  return C.done('floating');
}
// Tiers like a wedding cake (New York after 1916).
function tiers(C, o = {}) {
  const { rng, W, D } = C;
  let n = C.n; if (n < 7 || W < 12 || D < 12) return false;
  n += Math.round(n * rng.range(0.1, 0.3)); C.n = n;
  const m = o.m ?? rng.int(3, n > 14 ? 5 : 4), base = Math.max(2, Math.round(n * rng.range(0.3, 0.45))), per = Math.max(1, Math.floor((n - base) / (m - 1)));
  const q = clamp(Math.min(W, D) * rng.range(0.07, 0.11), 1.2, 3.2), street = rng.chance(0.4);
  C.part([0, -D, W, 0], 0, C.y(base), { rail: 'wall' });
  let k = base;
  for (let i = 1; i < m && k < n; i++) {
    const e = i * q, z0 = -D + (street ? e * 0.35 : e), hi = i === m - 1 ? n : Math.min(n, k + per);
    if (W - 2 * e < 6.5 || -e - z0 < 6.5) { C.out[C.out.length - 1].y1 = C.y(n); break; }
    C.part([e, z0, W - e, -e], C.y(k), C.y(hi), { all: true, rail: 'wall' });
    k = hi;
  }
  return C.done('tiers');
}
// A slender slab on a low podium.
function slab(C) {
  const { rng, W, D } = C;
  if (C.n < 6 || W < 13 || D < 13) return false;
  const p = rng.int(1, 3), n = (C.n += Math.round(C.n * rng.range(0.15, 0.4))), along = W > D * 0.8 && rng.chance(0.65), rail = rng.pick(['green', 'glass']);
  C.part([0, -D, W, 0], 0, C.y(p), { rail });
  let r;
  if (along) { const d = clamp(D * rng.range(0.4, 0.58), 7.5, 15), z = -rng.pick([1.6, (D - d) / 2, D - d]); r = [0.8, z - d, W - 0.8, z]; }
  else { const w = clamp(W * rng.range(0.42, 0.6), 7.5, 16), x = rng.pick([0.8, (W - w) / 2, W - w - 0.8]); r = [x, -D + 0.8, x + w, -1.2]; }
  if (r[1] < -D) { r[3] += -D - r[1]; r[1] = -D; }
  const round = rng.chance(0.3), e = Math.min(r[2] - r[0], r[3] - r[1]) / 2 - 0.01;
  C.part(r, C.y(p), C.y(n), { all: true, rail: 'wall', ...(round ? { rc: rng.chance(0.5) ? [e, e, e, e] : [e, 0, 0, e] } : {}) });
  return C.done('slab');
}
// Wings round a court over a shared ground floor: L, U, T, H and a closed square.
function wings(C, kind) {
  const { rng, W, D } = C;
  let n = C.n; const p = rng.int(1, Math.min(2, n - 2));
  if (n < 4 || W < 13 || D < 13) return false;
  const t = clamp(D * rng.range(0.38, 0.46), 6.4, 13), a = clamp(W * rng.range(0.34, 0.42), 5.6, 12), free = [W - a, D - t], rail = rng.pick(['green', 'wall', 'glass']);
  if (!kind) kind = rng.pick(W - 2 * a > 4.5 ? ['L', 'U', 'V', 'T', 'H', 'O', 'U', 'V'] : ['L', 'L', 'T']);
  if ((kind === 'U' || kind === 'V' || kind === 'H') && W - 2 * a < 4.2) return false;
  if (kind === 'O' && (W - 2 * a < 5 || D - 2 * t < 4.5)) return false;
  if (free[0] < 4 || free[1] < 4) return false;
  const y = C.y(p), H = (d) => C.y(Math.max(p + 1, n + d)), dn = rng.pick([0, 0, -1, -2, 1]), en = rng.pick([0, dn, -1]), o = { rail: 'wall' };
  C.part([0, -D, W, 0], 0, y, { rail });
  const left = C.street.left || (!C.street.right && rng.chance(0.5));
  if (kind === 'L') { C.part([0, -t, W, 0], y, H(0), o); C.part(left ? [0, -D, a, -t] : [W - a, -D, W, -t], y, H(dn), o); }
  else if (kind === 'T') { const x = (W - a) / 2; C.part([0, -t, W, 0], y, H(0), o); C.part([x, -D, x + a, -t], y, H(dn), o); }
  else if (kind === 'U') { C.part([0, -t, W, 0], y, H(0), o); C.part([0, -D, a, -t], y, H(dn), o); C.part([W - a, -D, W, -t], y, H(en), o); }
  // (its court open to the street)
  else if (kind === 'V') { C.part([0, -D, W, -D + t], y, H(0), o); C.part([0, -D + t, a, 0], y, H(dn), o); C.part([W - a, -D + t, W, 0], y, H(en), o); }
  else if (kind === 'H') { const z = -(D - t) / 2; C.part([a, z - t, W - a, z], y, H(Math.min(0, dn)), o); C.part([0, -D, a, 0], y, H(0), o); C.part([W - a, -D, W, 0], y, H(en), o); }
  else { const q = Math.min(t, (D - 4.5) / 2); C.part([0, -q, W, 0], y, H(0), o); C.part([0, -D, W, -D + q], y, H(dn), o); C.part([0, -D + q, a, -q], y, H(en), o); C.part([W - a, -D + q, W, -q], y, H(en), o); }
  C.n = n = Math.max(n, n + dn, n + en);
  C.b.union = true;
  return C.done('wings' + kind);
}
// One or two storeys left open half way up for a garden in the air.
function gap(C, o = {}) {
  const { rng, W, D, n } = C, e = rng.range(1.5, 2.4);
  if (n < 7 || Math.min(W, D) - 2 * e < 6.5) return false;
  const k = rng.int(Math.max(2, Math.round(n * 0.35)), Math.max(3, Math.round(n * 0.65))), m = n > 12 && rng.chance(0.4) ? 2 : 1, y0 = C.y(k), y1 = C.y(k + m);
  C.part([0, -D, W, 0], 0, y0, { rail: 'green' });
  C.part([e, -D + e, W - e, -e], y0, y1, { all: true, L: layerOf(rng, GLASS), t: '#ffffff', rail: 'none' });
  C.part([0, -D, W, 0], y1, C.top, { soffit: true, rail: 'wall', ...o });
  const c = rng.pick(PALE), q = Math.max(1, Math.round(W / 7)), r = Math.max(1, Math.round(D / 7));
  for (let i = 0; i <= q; i++) for (let j = 0; j <= r; j++) if (!(i % q) || !(j % r)) { const x = clamp((W * i) / q, 0.45, W - 0.45), z = -clamp((D * j) / r, 0.45, D - 0.45); C.box(x - 0.22, y0, z - 0.22, x + 0.22, y1, z + 0.22, c, L.CONCRETE); }
  return C.done('gap');
}
// The walls run on over the roof to a line that falls to one side.
function tilted(C, o = {}) {
  const { rng, W, D } = C, h = o.h ?? clamp(rng.range(0.22, 0.45) * Math.min(W, D), 2.4, 9), to = rng.pick(['back', 'left', 'right', 'front']);
  if (C.n < 5) return false;
  const r = [0, -D, W, 0];
  C.part(r, 0, C.top, { sharp: true });
  C.loft([{ y: C.top, r }, { y: C.top + h, r, dy: { [to]: h - 0.5 } }], { role: 'crown', roof: L.ROOF_METAL, cut: true });
  return C.done('tilted');
}
// Steep roof storeys with dormers, as over the boulevards of Paris.
function mansard(C) {
  const { rng, W, D, n, fh } = C, two = n > 5 && rng.chance(0.3), q = two ? 2 : 1, h = q * fh, run = h / rng.range(2.6, 3.4);
  if (n < 3 || D < 8 || W < 5.5) return false;
  const y = C.y(n - q), t = rng.pick(['#5c656e', '#4e565e', '#66706e', '#5a5450', '#6e5a50']), roof = { L: L.ROOF_METAL, g: -1, gh: 0, bay: 3, fh, t }, f = C.faces([0, -D, W, 0], false);
  const open = { front: true, left: C.street.left, right: C.street.right, back: C.street.back };
  for (const k in open) if (open[k]) f[C.side[k]] = roof;
  C.part([0, -D, W, 0], 0, y, { sharp: true });
  C.loft([{ y, r: [0, -D, W, 0] }, { y: C.top, r: [open.left ? run : 0, -D + (open.back ? run : 0), open.right ? W - run : W, -run] }], { f, cut: true, rail: 'none', role: 'mansard' });
  C.box(-0.0, y - 0.18, -0.02, W, y + 0.1, 0.22, '#d9d3c6', L.CONCRETE);
  const m = Math.max(1, Math.round(W / 3.1)), bw = W / m;
  for (let j = 0; j < q; j++) for (let i = 0; i < m; i++) { const x = bw * (i + 0.5), z = -run * ((j * fh) / h); C.add('dormer', { x, y: y + j * fh + 0.55, w: Math.min(1.25, bw * 0.5), h: 1.75, z: z - 0.12, d: run / q + 0.5, c: t, round: C.b.seed % 3 === 0 }); }
  return C.done('mansard');
}
// A curved or folded roof over the last storey instead of a flat one.
function capped(C, kinds = ['barrel', 'gableFront', 'shedB']) {
  const { rng, W, D, n } = C, kind = rng.pick(kinds);
  if (W > 14 || n < 2 || (kind === 'gableFront' && W > 11)) return false;
  const h = kind === 'barrel' ? W * rng.range(0.24, 0.42) : kind === 'gableFront' ? W * rng.range(0.38, 0.75) : D * rng.range(0.12, 0.22);
  const s = C.part([0, -D, W, 0], 0, C.top, { roof: L.ROOF_METAL, sharp: true });
  Object.assign(s, { pitched: kind, roofH: Math.min(h, 5.5), roofT: rng.pick(['#5c656e', '#7a4a3c', '#6e747c', '#4e5a56', '#8a8f94']), gable: L.PAINT, gableC: s.f[C.b.front].t && rng.chance(0.4) ? s.f[C.b.front].t : rng.pick(PALE), eave: 0.12 });
  return C.done('cap' + kind);
}
// A front that rises over the roof as a flat board with a drawn outline (the "signboard" shops).
function boardFront(C) {
  const { rng, W } = C, kind = rng.pick(['step', 'arch', 'peak', 'flat', 'step']);
  if (W > 13) return false;
  C.out.push(C.s);
  C.add('board', { shape: kind, x0: 0, x1: W, y: C.s.y1, h: clamp(W * rng.range(0.16, 0.3), 0.9, 2.3), z: 0, d: 0.34, c: C.s.f[C.b.front].t || rng.pick(PALE), L: C.s.f[C.b.front].L });
  return C.done('board' + kind);
}

// ================================================================ towers
function tower(C) {
  const { b, rng } = C, pod = b.shells[0], r = Frame.forRect(b.crown, b.front), P = C.F;
  // the shaft's place in the building's frame
  const a = P.local(b.shells[1].x0, b.shells[1].z0), c = P.local(b.shells[1].x1, b.shells[1].z1);
  const x0 = Math.min(a[0], c[0]), x1 = Math.max(a[0], c[0]), z0 = Math.min(a[1], c[1]), z1 = Math.max(a[1], c[1]);
  const y0 = pod.y1, y1 = b.top, w = x1 - x0, d = z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, m = Math.min(w, d), fh = C.fh, H = y1 - y0, wf = { ...b.shells[1].f[b.front] };
  void r;
  C.win = wf; C.pod = pod; C.out.push(pod); pod.rail = 'green';
  const f = {}; for (const k of KEYS) f[k] = wf;
  const R = (e, g = e) => [x0 + e, z0 + g, x1 - e, z1 - g], lvl = (t) => y0 + Math.round((H * t) / fh) * fh, four = (v) => [v, v, v, v];
  const ends = (name, s, o = {}) => { C.b.crownShell = s; C.b.crownKind = o.crown || rng.pick(['mast', 'none', 'frame', 'pad', 'none']); C.n = b.floors; return C.done(name); };
  const screens = b.screens.some((s) => s.F !== b.F);      // (its LED walls hang on a flat front)
  const flat = [
    // steps like a wedding cake with a spire
    [16, () => { const q = rng.int(3, 6), e = m * rng.range(0.045, 0.075); let y = y0, s = null; for (let i = 0; i < q; i++) { const t = i === q - 1 ? y1 : lvl(1 - (1 - (i + 1) / q) ** 1.5 * 0.92); if (t - y < fh * 1.5) continue; s = C.part(R(i * e), y, t, { f, rail: 'wall', rc: four(0.35), seg: 2 }); y = t; } return ends('towerTiers', s, { crown: rng.chance(0.6) ? 'spire' : undefined }); }],
    // a bundle of slabs, each with its own height
    [15, () => { const k = rng.int(2, 3), al = rng.chance(0.5), S = []; let s = null, best = -1; const H0 = [1, rng.range(0.72, 0.9), rng.range(0.55, 0.85)].sort(() => rng.next() - 0.5).slice(0, k); if (!H0.includes(1)) H0[0] = 1; for (let i = 0; i < k; i++) { const u = i / k, v = (i + 1) / k, o = (i % 2) * m * 0.07, q = al ? [x0 + w * u, z0 + o, x0 + w * v, z1 - (i === 1 ? 0 : m * 0.07)] : [x0 + o, z0 + d * u, x1 - (i === 1 ? 0 : m * 0.07), z0 + d * v]; const t = lvl(H0[i]); const p = C.part(q, y0, t, { f, rail: 'wall', sharp: true }); S.push(p); if (t > best) { best = t; s = p; } } b.union = true; return ends('towerBundle', s); }],
    // boxes stacked with open storeys between them
    [13, () => { const k = rng.int(3, 4); let y = y0, s = null; const sh = m * rng.range(0.05, 0.1); for (let i = 0; i < k; i++) { const t = i === k - 1 ? y1 : lvl((i + 1) / k), g = i ? fh : 0, o = i % 2 ? sh : 0, q = i % 2 ? 0 : sh; if (g) C.part(R(m * 0.13), y, y + g, { f: glassAll(C), rail: 'none', sharp: true }); s = C.part([x0 + o, z0 + q * 0.6, x1 - q, z1 - o * 0.6], y + g, t, { f, soffit: true, rail: 'green', rc: four(0.3), seg: 2 }); y = t; } return ends('towerStack', s); }],
    // the plan of a cross: four short wings
    [9, () => { const u = m * rng.range(0.2, 0.27), hi = rng.chance(0.5) ? lvl(0.86) : y1, s = C.part([x0 + u, z0, x1 - u, z1], y0, y1, { f, rail: 'wall', sharp: true }); C.part([x0, z0 + u, x0 + u, z1 - u], y0, hi, { f, rail: 'wall', sharp: true }); C.part([x1 - u, z0 + u, x1, z1 - u], y0, hi, { f, rail: 'wall', sharp: true }); b.union = true; return ends('towerCross', s); }],
  ];
  const free = [
    // narrower towards the top
    [14, () => { const e = m * rng.range(0.1, 0.19), k = rng.chance(0.5) ? m * 0.12 : 0, s = C.loft([{ y: y0, r: R(0), rx: four(k) }, { y: y1, r: R(e), rx: four(k * 0.6) }], { f, cut: rng.chance(0.6) }); return ends('towerTaper', s, { crown: rng.chance(0.4) ? 'spire' : undefined }); }],
    // turned a little from storey to storey
    [9, () => { const q = m / 1.34, a = rng.range(0.6, 1.45) * (rng.chance(0.5) ? 1 : -1), N = Math.max(8, Math.round(H / (fh * 1.5))), S = []; for (let i = 0; i <= N; i++) { const t = i / N, e = q / 2 * (1 - 0.12 * t); S.push({ y: y0 + H * t, r: [mx - e, mz - e, mx + e, mz + e], rx: four(e * 0.3), a: a * t }); } const s = C.loft(S, { f, seg: 4, smooth: true }); return ends('towerTurn', s, { crown: 'none' }); }],
    // round
    [12, () => { const e = m / 2, s = C.part([mx - e, mz - e, mx + e, mz + e], y0, y1, { f, rc: four(e - 0.01), rail: 'wall', seg: 9 }); if (rng.chance(0.5)) C.b.rings = { s, c: rng.pick(PALE), out: 0.35, h: 0.34 }; return ends('towerRound', s); }],
    // oval
    [9, () => { const s = C.loft([{ y: y0, r: R(0), rx: four(w / 2), rz: four(d / 2) }, { y: y1, r: R(rng.pick([0, 0, m * 0.07])), rx: four(w / 2 - 0.1), rz: four(d / 2 - 0.1) }], { f, seg: 9 }); return ends('towerOval', s); }],
    // corners cut off, or facets that turn the square by an eighth on the way up
    [12, () => { const k = m * rng.range(0.2, 0.29), s = C.part(R(0), y0, y1, { f, rc: four(k), cut: true, rail: 'wall' }); return ends('towerCut', s); }],
    [9, () => { const e = m / 2, q = [mx - e, mz - e, mx + e, mz + e], s = C.loft([{ y: y0, r: q, rx: four(0) }, { y: y1, r: [mx - e * 0.86, mz - e * 0.86, mx + e * 0.86, mz + e * 0.86], rx: four(e * 0.86 * 0.99) }], { f, cut: true }); return ends('towerFacet', s, { crown: rng.chance(0.6) ? 'spire' : 'none' }); }],
    // swelling in the middle
    [6, () => { const N = 14, S = []; for (let i = 0; i <= N; i++) { const t = i / N, e = (m / 2) * (0.8 + 0.2 * Math.sin(PI * Math.min(1, 0.18 + t * 0.7)) - 0.42 * Math.max(0, t - 0.62) ** 1.5 * 2.4); S.push({ y: y0 + H * t, r: [mx - e, mz - e, mx + e, mz + e], rx: four(e - 0.01) }); } const s = C.loft(S, { f, seg: 7, smooth: true }); return ends('towerSwell', s, { crown: 'none' }); }],
    // one side leaning in like a sail
    [9, () => { const N = 9, S = [], e = d * rng.range(0.3, 0.42), side = rng.chance(0.5); for (let i = 0; i <= N; i++) { const t = i / N, q = e * t ** 2.2; S.push({ y: y0 + H * t, r: side ? [x0, z0, x1 - q * (w / d), z1] : [x0, z0, x1, z1 - q], rx: four(m * 0.06) }); } const s = C.loft(S, { f, seg: 3, smooth: true }); return ends('towerSail', s, { crown: 'none' }); }],
    // the roof one long slope
    [10, () => { const h = clamp(m * rng.range(0.35, 0.7), 9, 22), to = rng.pick(['front', 'back', 'left', 'right']), k = four(rng.pick([0, m * 0.08])), y = y1 - Math.round((h * 0.4) / fh) * fh; C.part(R(0), y0, y, { f, sharp: true, rc: k.some((v) => v) ? k : undefined, cut: k.some((v) => v) }); const s = C.loft([{ y, r: R(0), rx: k }, { y: y + h, r: R(0), rx: k, dy: { [to]: h - 0.6 } }], { f, cut: true, role: 'crown', roof: L.F_GLASS_SILVER }); C.b.crownFlat = true; void s; return ends('towerSlope', C.out[1], { crown: 'none' }); }],
  ];
  // two slender towers with a bridge between them
  const wide = Math.max(C.W, C.D), twin = [wide >= 38 ? 22 : 0, () => {
    const al = C.W >= C.D, q = clamp(wide * 0.31, 11, 18), dd = clamp(Math.min(C.W, C.D) - 6, 12, 26), A = al ? [[2.5, -(C.D + dd) / 2, 2.5 + q, -(C.D - dd) / 2], [C.W - 2.5 - q, -(C.D + dd) / 2, C.W - 2.5, -(C.D - dd) / 2]] : [[(C.W - dd) / 2, -2.5 - q, (C.W + dd) / 2, -2.5], [(C.W - dd) / 2, -C.D + 2.5, (C.W + dd) / 2, -C.D + 2.5 + q]];
    const t2 = rng.chance(0.5) ? y1 : lvl(rng.range(0.8, 0.94)), rc = rng.pick([null, four(q * 0.28), four(q * 0.2)]), o = { f, rail: 'wall', ...(rc ? { rc, cut: rng.chance(0.5), seg: 6 } : { sharp: true }) };
    const s = C.part(A[0], y0, y1, o); C.part(A[1], y0, t2, o);
    const yb = lvl(rng.range(0.55, 0.74)), g = al ? [A[0][2], (A[0][1] + A[0][3]) / 2 - 3, A[1][0], (A[0][1] + A[0][3]) / 2 + 3] : [(A[0][0] + A[0][2]) / 2 - 3, A[1][3], (A[0][0] + A[0][2]) / 2 + 3, A[0][1]];
    C.part(g, yb, yb + 2 * fh, { f: glassAll(C), soffit: true, rail: 'none', sharp: true });
    b.union = true; return ends('towerTwin', s);
  }];
  if (screens) { C.keepFront = true; return rng.chance(0.75) && choose(rng, [flat[0], flat[2], [flat[1][0], flat[1][1]]]); }
  return choose(rng, [...flat, ...free, twin]);
}
const glassAll = (C) => { const f = {}, w = { ...C.win, L: L.F_GLASS_DARK, t: '#ffffff' }; for (const k of KEYS) f[k] = w; return f; };

// ================================================================ blocks of flats
// Flats round a lift hall, with real balconies to the street, instead of the slab with open
// corridors that the plan starts from.
function flats(C) {
  const { b, rng, W, D } = C, n = C.n, fh = C.fh, dt = b.dt;
  if (n < 3 || W < 9.5 || D < 9.5) return false;
  const body = { L: b.shells[0].f[C.side.left].L, t: b.shells[0].f[C.side.left].t }, door = b.shells[0].f[b.front].t || '#ffffff';
  const plain = { L: rng.chance(0.55) ? L.F_APT_PLAIN : body.L, g: -1, gh: 0, bay: 3, fh, t: body.t }, glass = { L: L.F_APT_BALCONY, g: -1, gh: 0, bay: 3, fh, t: door };
  C.gh = 3.6; C.win = plain;
  C.f = {}; for (const k of KEYS) C.f[k] = plain;
  C.f[b.front] = { ...plain, g: L.G_APT_ENTRANCE, gh: C.gh, gt: '#ffffff' };
  C.s = { ...C.s, tint: '#ffffff', shops: false };
  const col = rng.pick(rng.chance(0.22) ? DARK : rng.chance(0.3) ? WARM.map((c) => c) : PALE), st = rng.pick(['bars', 'glass', 'wall', 'wall', 'glass']), dep = rng.range(1.15, 1.5);
  // balconies along the front of a part: a band, boxes one over the other, or a chequer
  const pat = rng.pick(['band', 'band', 'boxes', 'chequer', 'pairs']);
  const decks = (x0, x1, z, k0, k1, p = pat) => {
    const m = Math.max(1, Math.round((x1 - x0) / 3.4)), bw = (x1 - x0) / m;
    for (let k = Math.max(1, k0); k < k1; k++) {
      const y = C.y(k);
      if (p === 'band') { C.add('deck', { x0, x1, z0: z, z1: z + dep, y, st, c: col, m }); continue; }
      for (let i = 0; i < m; i++) {
        if (p === 'chequer' && (i + k) % 2) continue;
        if (p === 'pairs') { if (i % 2 === 0) C.add('deck', { x0: x0 + i * bw + 0.15, x1: x0 + Math.min(m, i + 2) * bw - 0.15, z0: z, z1: z + dep, y, st, c: col, m: Math.min(2, m - i) }); continue; }
        C.add('deck', { x0: x0 + i * bw + 0.3, x1: x0 + (i + 1) * bw - 0.3, z0: z, z1: z + dep, y, st, c: col, m: 1 });
      }
    }
  };
  const fr = (r, ground) => { const f = C.faces(r, ground, { all: true }); f[b.front] = ground ? C.f[b.front] : glass; return f; };
  const wallTop = 'wall';
  b.block = true; b.local = null; b.corrFront = false; b.stairW = 0; b.fh = fh;
  const y1 = C.y(1);
  const list = [
    // a plain slab with balconies to the street
    [26, () => { C.part([0, -D, W, -dep], 0, y1, { f: fr([0, -D, W, 0], true) }); C.part([0, -D, W, -dep], y1, C.top, { f: fr([0, -D, W, 0]), rail: wallTop }); decks(0, W, -dep, 1, n); return C.done('flatsSlab'); }],
    // terraces: every flat has the roof of the one below
    [16, () => { const m = Math.min(n - 1, rng.int(2, 4)), run = rng.range(1.6, 2.4); if (D - m * run < 7) return false; C.part([0, -D, W, 0], 0, C.y(n - m), { f: fr([0, -D, W, 0], true), rail: st }); for (let i = 1; i <= m; i++) C.part([0, -D, W, -i * run], C.y(n - m + i - 1), C.y(n - m + i), { f: fr([0, -D, W, 0]), rail: i === m ? 'wall' : st }); return C.done('flatsTerrace'); }],
    // steps down to one side
    [13, () => { if (W < 13) return false; const m = Math.min(n - 1, rng.int(2, 3)), w = clamp(W * rng.range(0.16, 0.24), 2.8, 5), l = rng.chance(0.5); if (W - m * w < 6) return false; C.part([0, -D, W, -dep], 0, C.y(n - m), { f: fr([0, -D, W, 0], true), rail: st }); decks(0, W, -dep, 1, n - m); for (let i = 1; i <= m; i++) { const r = l ? [i * w, -D, W, -dep] : [0, -D, W - i * w, -dep]; C.part(r, C.y(n - m + i - 1), C.y(n - m + i), { f: fr(r), rail: i === m ? 'wall' : st }); decks(r[0], r[2], -dep, n - m + i - 1, n - m + i); } return C.done('flatsSteps'); }],
    // wings
    [16, () => { if (W < 14 || D < 14) return false; const t = clamp(D * 0.44, 6.4, 11), a = clamp(W * 0.36, 5, 9), U = W - 2 * a > 4.6 && rng.chance(0.55), V = U && rng.chance(0.5), left = rng.chance(0.5); C.part([0, -D, W, -dep], 0, y1, { f: fr([0, -D, W, 0], true), rail: 'green' }); const zb = V ? -D + t : -dep, za = V ? -D : -t - dep; C.part([0, za, W, zb], y1, C.top, { f: fr([0, za, W, zb]), rail: 'wall' }); if (V) { for (const [p, q] of [[0, a], [W - a, W]]) { C.part([p, -D + t, q, -dep], y1, C.top, { f: fr([p, -D + t, q, -dep]), rail: 'wall' }); decks(p, q, -dep, 1, n); } decks(a, W - a, -D + t, 1, n, 'band'); } else { decks(0, W, -dep, 1, n); for (const [p, q] of U ? [[0, a], [W - a, W]] : [left ? [0, a] : [W - a, W]]) C.part([p, -D, q, za], y1, C.top, { f: fr([p, -D, q, za]), rail: 'wall' }); } b.union = true; return C.done(V ? 'flatsV' : U ? 'flatsU' : 'flatsL'); }],
    // a round or eight-sided block with a ring of balcony at every storey
    [dt === 'oldtown' ? 0 : 13, () => { const m = Math.min(W, D); if (m < 12) return false; const q = m - 2 * dep, r = q / 2, cx = W / 2, cz = -D / 2, oct = rng.chance(0.4), rc = oct ? q * 0.293 : r - 0.01, up2 = rng.int(1, 3); C.n = n + up2; const P = [cx - r, cz - r, cx + r, cz + r]; C.part([0, -D, W, 0], 0, y1, { f: fr([0, -D, W, 0], true), rail: 'green' }); const f = {}; for (const k of KEYS) f[k] = glass; const s = C.part(P, y1, C.y(C.n), { f, rc: [rc, rc, rc, rc], cut: oct, seg: 7, rail: 'wall' }); b.rings = { s, c: col, out: dep * 0.92, h: 0.2, st, from: 1 }; return C.done('flatsRound'); }],
    // every other pair of storeys pushed out
    [11, () => { C.part([0, -D, W, -dep], 0, y1, { f: fr([0, -D, W, 0], true) }); let k = 1, i = rng.int(0, 1); while (k < n) { const m = Math.min(n - k, 2), z = i % 2 ? 0 : -dep; C.part([0, -D, W, z], C.y(k), C.y(k + m), { f: fr([0, -D, W, z]), soffit: i % 2 === 1, rail: i % 2 ? st : 'wall', sharp: true }); if (!(i % 2)) decks(0.2, W - 0.2, -dep, k, k + m, 'boxes'); k += m; i++; } return C.done('flatsShift'); }],
    // a closed stair tower at one end
    [12, () => { const sw = 2.7, l = rng.chance(0.5), t = rng.pick(rng.chance(0.5) ? WARM : DARK), w = { L: L.F_BLANK, g: -1, gh: 0, bay: 3, fh, t }, f = {}; if (W < 12) return false; for (const k of KEYS) f[k] = w; C.part([0, -D, W, -dep], 0, y1, { f: fr([0, -D, W, 0], true) }); const r = l ? [sw, -D, W, -dep] : [0, -D, W - sw, -dep], q = l ? [0, -5.2, sw, 0] : [W - sw, -5.2, W, 0]; C.part(r, y1, C.top, { f: fr(r), rail: 'wall' }); C.part([q[0], -D, q[2], -5.2], y1, C.top, { f: fr(r), rail: 'wall' }); C.part(q, y1, C.top + 2.9, { f, role: 'shaft', soffit: true }); C.add('slot', { x0: (q[0] + q[2]) / 2 - 0.35, x1: (q[0] + q[2]) / 2 + 0.35, y0: y1 + 1, y1: C.top + 1.8, z: 0, step: fh }); decks(r[0], r[2], -dep, 1, n); return C.done('flatsShaft'); }],
  ];
  return choose(rng, list);
}

// ================================================================ houses
function house(C) {
  const { b, rng, W, D, s, fh } = C, H = 2 * fh, H1 = fh, l = rng.chance(0.5), roof = { roof: s.roof, roofT: s.roofT }, gable = { gable: s.gable, gableC: s.gableC };
  const wall = (o) => ({ sharp: true, roof: s.roof, roofT: s.roofT, ...o });
  const pitch = (p, kind, h, o = {}) => Object.assign(p, { pitched: kind, roofH: h, ...gable, ...o });
  // (along: the ridge runs along the street)
  const list = [
    // the upper floor stands back behind a skirt of roof
    [20, () => {
      const e = rng.range(1.0, 1.7), a = rng.chance(0.6) ? rng.range(0.8, 1.6) : 0, r = [l ? 0 : a, -D, l ? W - a : W, -e];
      if (r[2] - r[0] < 5 || D - e < 5) return false;
      const g = C.part([0, -D, W, 0], 0, H1, wall()); g.skirt = true;
      pitch(C.part(r, H1, H, wall()), rng.chance(0.6) ? 'hip' : 'gable', rng.range(1.4, 2.2));
      C.add('skirt', { x0: 0, x1: W, z0: -D, z1: 0, r, y: H1, h: 0.75, ov: 0.45, ...roof });
      return C.done('houseSkirt');
    }],
    // two wings with roofs that cross
    [17, () => {
      if (W < 8.2 || D < 8) return false;
      const w = clamp(W * rng.range(0.4, 0.5), 3.6, 5.4), z = -clamp(D * rng.range(0.24, 0.36), 1.8, 3.6), h = rng.range(1.6, 2.2);
      const m = pitch(C.part([0, -D, W, z], 0, H, wall()), 'gableX', h);
      pitch(C.part(l ? [0, z, w, 0] : [W - w, z, W, 0], 0, rng.chance(0.3) ? H1 : H, wall()), 'gableZ', Math.min(h * 0.92, w * 0.42), { into: Math.min(2.6, (-z + D) * 0.4) });
      // (its door is in the long wing)
      void m; b.wing = l ? [0, w] : [W - w, W];
      return C.done('houseL');
    }],
    // white or dark cubes, the upper one pushed sideways
    [17, () => {
      const a = clamp(W * rng.range(0.14, 0.26), 0.9, 2.4), e = rng.range(0.5, 1.1), c2 = rng.chance(0.55) ? { L: L.F_HOUSE_WHITE, t: rng.pick(['#ffffff', '#f4efe6']) } : { L: s.f.n.L, t: rng.pick(['#5a5d60', '#6a5f56', '#4c5054']) };
      if (W - a < 5.4) return false;
      const flatR = { roof: L.ROOF_CONCRETE };
      C.part([l ? a : 0, -D, l ? W : W - a, -e], 0, H1, { sharp: true, ...flatR, rail: 'bars' });
      C.part([l ? 0 : a, -D, l ? W - a : W, 0], H1, H + rng.range(0, 0.35), { sharp: true, soffit: true, ...c2, ...flatR, rail: 'none' });
      const x = l ? 0.1 : W - 0.1; C.box(x - 0.08, 0, -0.18, x + 0.08, H1, -0.02, '#4a4e52', L.METAL, { post: true });
      return C.done('houseCubes');
    }],
    // one long slope
    [13, () => { pitch(C.part([0, -D, W, 0], 0, H, wall()), rng.pick(['shedB', 'shedF', 'shedL', 'shedR']), rng.range(1.2, 2.4), { eave: 0.4 }); return C.done('houseShed'); }],
    // two slopes at different heights with a strip of windows between them
    [8, () => { if (W < 7) return false; const w = W * rng.range(0.42, 0.58); pitch(C.part([0, -D, w, 0], 0, H, wall()), 'shedL', rng.range(1.3, 1.9), { eave: 0.35 }); pitch(C.part([w, -D, W, 0], 0, H - (rng.chance(0.5) ? 0.24 : 0), wall()), 'shedR', rng.range(1.0, 1.5), { eave: 0.35 }); b.union = true; return C.done('houseSplit'); }],
    // a barn roof, a round one
    [7, () => { pitch(C.part([0, -D, W, 0], 0, H, wall()), 'gambrel', rng.range(2.1, 2.8), { eave: 0.35 }); return C.done('houseBarn'); }],
    [4, () => { pitch(C.part([0, -D, W, 0], 0, H, wall()), 'barrel', rng.range(1.5, 2.1), { eave: 0.2, roof: L.ROOF_METAL }); return C.done('houseBarrel'); }],
    // dormers in the old roof
    [9, () => { const p = pitch(C.part([0, -D, W, 0], 0, H, wall()), 'gableX', rng.range(2.0, 2.6)), m = W > 9 ? 2 : 1, sl = p.roofH / (D / 2); for (let i = 0; i < m; i++) C.add('dormer', { x: (W * (i + 0.5)) / m, y: H + 0.35 * sl + 0.1, w: 1.5, h: 1.15, z: -0.35, d: 1.15 / sl + 0.4, c: s.tint || '#f0ece4', roofC: s.roofT || '#6a6e74', roofL: s.roof, peak: true }); return C.done('houseDormer'); }],
    // tall and narrow, with a garage or a shop's width below
    [W < 9.5 ? 16 : 5, () => { C.n = 3; const e = rng.range(0, 1.2), flatTop = rng.chance(0.55); C.part([0, -D, W, 0], 0, H, { sharp: true, roof: L.ROOF_CONCRETE, rail: 'bars' }); const p = C.part([0, -D, W, -e], H, H + fh, flatTop ? { sharp: true, roof: L.ROOF_CONCRETE, rail: 'none' } : wall()); if (!flatTop) pitch(p, rng.pick(['shedB', 'gableFront', 'shedF']), rng.range(0.9, 1.9), { eave: 0.25 }); return C.done('houseTall'); }],
  ];
  return choose(rng, list);
}

function apaato(C) {
  const { b, rng, W, D, s } = C;
  const kind = rng.pick(['gableX', 'hip', 'shedB', 'gableX', 'gableZ', 'shedF', 'steps']);
  if (kind === 'steps') {
    // the flats staggered back from the corridor's line one by one: a stepped back wall
    if (W < 9 || D < 9) return false;
    const z = b.local.corr, a = clamp(W * rng.range(0.34, 0.5), 3.2, W - 3.2), e = rng.range(1.2, 2.2);
    if (D - z - e < 4.8) return false;
    // (only the end of the back is taken away; the corridor and its doors stay)
    C.out.push({ ...s, ...C.F.rect(0, -D + e, W, -z) }); C.part([0, -D, a, -D + e], 0, s.y1, { sharp: true, roof: s.roof, roofT: s.roofT, f: s.f });
    return C.done('walkupSteps');
  }
  const p = { ...s, own: true, pitched: kind, roofH: clamp((kind === 'gableX' || kind === 'hip' ? D : W) * rng.range(0.13, 0.2), 1.1, 2.4), eave: 0.45, gable: L.PAINT, gableC: s.tint || '#f0ece4', roof: rng.chance(0.4) ? L.ROOF_TILE_GREY : L.ROOF_METAL };
  C.out.push(p);
  return C.done('walkup' + kind);
}

function machiya(C) {
  const { rng, W, D, s, fh } = C, gh = 3.2, H = s.y1;
  const list = [
    // the ridge along the street, a second eave over the shop
    [30, () => { C.out.push(Object.assign({ ...s }, { pitched: 'gableX', roofH: clamp(D * 0.17, 1.4, 2.4), eave: 0.55 })); return C.done('shopEaves'); }],
    [16, () => { const e = rng.range(0.9, 1.5); if (D - e < 6) return false; C.part([0, -D, W, 0], 0, gh, { sharp: true, roof: s.roof, roofT: s.roofT }).skirt = true; Object.assign(C.part([0, -D, W, -e], gh, H, { sharp: true, roof: s.roof, roofT: s.roofT }), { pitched: rng.pick(['gableFront', 'gableX']), roofH: rng.range(1.4, 2), gable: s.gable, gableC: s.gableC }); C.add('skirt', { x0: 0, x1: W, z0: -D, z1: 0, r: [0, -D, W, -e], y: gh, h: 0.6, ov: 0.35, roof: s.roof, roofT: s.roofT }); return C.done('shopSkirt'); }],
    [20, () => { const c = rng.pick(['#8a9a8a', '#a87a5c', '#c8bca4', '#6e8a8a', '#b0a08a', '#7a6a5c']); const q = { ...s, pitched: undefined, roof: L.ROOF_METAL }; delete q.pitched; C.out.push(q); C.add('board', { shape: rng.pick(['step', 'arch', 'peak', 'flat']), x0: 0, x1: W, y: H, h: rng.range(0.9, 1.7), z: 0, d: 0.3, c, L: L.F_TIN }); return C.done('shopBoard'); }],
    [12, () => { C.n = 3; const q = { ...s, y1: H + fh, roofH: rng.range(1.2, 1.9) }; C.out.push(q); return C.done('shopTall'); }],
  ];
  return choose(rng, list);
}

function shed(C) {
  // halls: the roofs of real warehouses
  const { rng, W, D, s } = C, kind = rng.pick(['gableFront', 'barrel', 'gableX', 'multi', 'shedB', 'monitor', 'gableFront', 'multi']);
  const span = kind === 'gableX' || kind === 'shedB' ? D : kind === 'multi' ? Math.min(W / 2, 12) : W;
  C.out.push(Object.assign({ ...s }, { own: true, pitched: kind, roofH: clamp(span * rng.range(0.1, 0.17), 1.4, 5), eave: 0.3, gable: L.CORRUGATED, gableC: s.tint, roofT: rng.pick(['#8a9298', '#7a8a86', '#9a8a7a', '#6e7a84', '#a8b0b4']) }));
  void D;
  return C.done('hall' + kind);
}

// ================================================================ which kind gets what
const SHAPE = {
  pencil(C) {
    const { rng, dt, W } = C, old = dt === 'oldtown' || dt === 'shotengai' || dt === 'residential', hub = dt === 'neon' || dt === 'entertainment';
    if (!rng.chance(0.78)) return false;
    return choose(rng, [[16, () => steps(C)], [15, () => slant(C)], [15, () => shaft(C)], [hub ? 6 : 13, () => shift(C)], [14, () => corner(C)], [hub ? 12 : 16, () => loggia(C)], [9, () => floating(C)], [W > 9 ? 12 : 0, () => split(C)], [old ? 12 : 6, () => capped(C)], [old ? 9 : 4, () => mansard(C)], [8, () => notch(C)]]);
  },
  hotel(C) { return C.rng.chance(0.8) && choose(C.rng, [[14, () => steps(C)], [14, () => shaft(C)], [16, () => corner(C)], [12, () => shift(C)], [12, () => split(C)], [16, () => mansard(C)], [10, () => floating(C)], [8, () => wings(C)], [8, () => slant(C)]]); },
  commercial(C) {
    const { rng, dt } = C, up1 = dt === 'upscale';
    if (!rng.chance(0.84)) return false;
    return choose(rng, [[13, () => steps(C)], [up1 ? 8 : 12, () => slant(C)], [up1 ? 18 : 10, () => shift(C, { big: up1 ? 1.25 : 1 })], [18, () => corner(C)], [10, () => shaft(C)], [14, () => split(C)], [12, () => wings(C)], [10, () => floating(C)], [9, () => loggia(C)], [up1 ? 10 : 5, () => tilted(C)], [up1 ? 9 : 5, () => mansard(C)], [7, () => gap(C)], [6, () => notch(C)], [5, () => slab(C)]]);
  },
  dept(C) { return C.rng.chance(0.9) && choose(C.rng, [[24, () => corner(C, { cut: false })], [14, () => steps(C, { run: 3 })], [12, () => corner(C, { cut: true })], [12, () => gap(C)], [12, () => floating(C)], [10, () => wings(C, 'V')], [9, () => tilted(C)], [8, () => shift(C, { big: 1.6 })]]); },
  office(C) {
    const { rng } = C; if (!rng.chance(0.92)) return false;
    return choose(rng, [[15, () => tiers(C)], [14, () => slab(C)], [18, () => wings(C)], [12, () => corner(C)], [11, () => gap(C)], [11, () => tilted(C)], [10, () => split(C, { skins: GLASS })], [9, () => steps(C)], [8, () => slant(C)], [9, () => shift(C, { big: 1.5 })], [8, () => floating(C)], [6, () => taper(C)], [6, () => drum(C)]]);
  },
  tower(C) { return C.rng.chance(0.95) && tower(C); },
  apartment(C) { return C.rng.chance(0.62) && flats(C); },
  apaato(C) { return C.rng.chance(0.62) && apaato(C); },
  house(C) { return C.rng.chance(0.68) && house(C); },
  machiya(C) { return C.rng.chance(0.6) && machiya(C); },
  izakaya(C) { return C.rng.chance(0.64) && choose(C.rng, [[30, () => boardFront(C)], [24, () => capped(C, ['barrel', 'gableFront', 'shedB', 'shedF', 'gableX'])], [C.n > 2 ? 14 : 0, () => steps(C, { m: 1, per: 1, run: 1.8 })], [8, () => corner(C)], [C.n > 2 ? 12 : 0, () => loggia(C)], [C.n > 2 ? 8 : 0, () => mansard(C)]]); },
  warehouse(C) { return C.rng.chance(0.8) && shed(C); },
};
// an office that narrows, a round one on a low base
function taper(C) {
  const { rng, W, D, n } = C; if (n < 7 || Math.min(W, D) < 13) return false;
  const p = rng.int(1, 2), e = Math.min(W, D) * rng.range(0.08, 0.14);
  C.part([0, -D, W, 0], 0, C.y(p), { rail: 'green' });
  C.loft([{ y: C.y(p), r: [0.8, -D + 0.8, W - 0.8, -0.8] }, { y: C.top, r: [0.8 + e, -D + 0.8 + e, W - 0.8 - e, -0.8 - e] }], { all: true, cut: true, rail: 'wall' });
  return C.done('taper');
}
function drum(C) {
  const { rng, W, D } = C, m = Math.min(W, D); if (C.n < 6 || m < 13) return false;
  const p = rng.int(1, 3), r = m / 2 - 0.6, cx = rng.pick([W / 2, r + 0.6, W - r - 0.6]), cz = -r - 0.6 - rng.pick([0, (D - m) / 2]); C.n += rng.int(1, 4);
  C.part([0, -D, W, 0], 0, C.y(p), { rail: 'green' });
  const s = C.part([cx - r, cz - r, cx + r, cz + r], C.y(p), C.y(C.n), { all: true, rc: [r - 0.01, r - 0.01, r - 0.01, r - 0.01], seg: 8, rail: 'wall' });
  if (rng.chance(0.6)) C.b.rings = { s, c: rng.pick(PALE), out: 0.3, h: 0.36 };
  return C.done('drum');
}

// Give a planned building its shape (after its colours are chosen, before corners and roofs).
export function shapeBuilding(b) {
  const fn = SHAPE[b.type];
  if (!fn || !b.shells.length || !b.lot || b.fireStair || b.towerPark || b.carLot || isPlain(b.lot)) return;
  const own = b.shells.filter((s) => !s.annex);
  if (own.length > 1 && b.type !== 'tower' && b.type !== 'apartment' && b.type !== 'office') return;
  const keep = { fh: b.fh, floors: b.floors, local: b.local, corrFront: b.corrFront, stairW: b.stairW, shells: b.shells };
  const C = new Body(b, new RNG((b.seed ^ 0x5a17f) >>> 0));
  let ok = false;
  try { ok = fn(C); } catch (e) { ok = false; console.warn('form', b.type, e); }
  if (!ok) { Object.assign(b, keep); delete b.form; delete b.union; delete b.block; delete b.rings; delete b.parts; return; }
}
