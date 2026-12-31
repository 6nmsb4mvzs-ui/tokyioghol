// Geometry of one venue: the room shell, the real storefront that replaces the painted one while
// the venue is open, the door leaves and what the kind's layout puts inside (layouts.js).
//
// Everything is drawn in the venue's local frame (v.F: x along the street face, z = 0 on the
// face and negative into the building, y over the pad base). Four builders share it:
//   mb  interior surfaces (interior shader: room lights and ambient only)
//   xb  surfaces facing the street (storefront, door reveals: the city shader, lit by the sky)
//   sb  sign atlas parts inside (menus, posters, clocks)   dm  decals inside (flyers, notices)
//   gl  glass (transparent, vertex alpha: clear, tinted or frosted)
// plus toggle builders (tb) for parts that switch on and off (lamps, screens).
import * as THREE from 'three';
import { adOf } from '../adplaces.js';
import { MeshBuilder } from '../../gfx/builder.js';
import { L } from '../../gfx/textures.js';
import { RNG } from '../../core/rng.js';
import { lin } from '../kit.js';
import { FRONT_T } from './plan.js';

const INDOOR = new Map([[L.PAINT, L.I_CLEAN], [L.WOOD, L.I_GRAIN], [L.METAL, L.I_METAL]]);

// The big vertex arrays of a finished room serve the next one (recycle, after its meshes are made).
const SPARE = [null, null, null];
function scratch(k, cap) { const a = SPARE[k]; SPARE[k] = null; return a ? new MeshBuilder(1).adopt(a) : new MeshBuilder(cap); }
export function recycle(ib) { [ib.mb, ib.xb, ib.gl].forEach((b, k) => { if (b) SPARE[k] = b.give(); }); ib.mb = ib.xb = ib.gl = null; }

export class IB {
  constructor(v) {
    const F = v.F;
    this.v = v; this.F = F; this.r = v.room; this.kind = v.kind;
    // the venue's theme (themes.js): look, mode and words for the layouts
    this.T = v.theme || null;
    this.rng = new RNG(v.seed);
    this.variant = 0;
    this.mb = F.use(scratch(0, 16384));
    // furniture and fittings have rounded edges (builder.js softBox)
    this.mb.soft = 0.012;
    this.xb = F.use(scratch(1, 4096));
    // weathering on the street side measures heights from the pad, like the shell around it
    this.xb.groundRef = () => v.P;
    this.sb = F.use(new MeshBuilder(1024));
    this.dm = F.use(new MeshBuilder(1024));
    this.gl = F.use(scratch(2, 1024));
    // window panes: lit by the daylight outside (a material the manager tints with the sky)
    this.wb = F.use(new MeshBuilder(256));
    this.togs = {};
    // inner doors (elevators): like v.doors, drawn and run by the manager
    this.inner = [];
    this.cols = []; this.lights = []; this.folk = []; this.counters = []; this.till = null;
    this.seats = []; this.items = []; this.emit = []; this.plates = [];
    this.busy = [];
    this.amb = 1;
    this.floor = 'wood';
    // collider context for Frame.box / Frame.ramp (world coordinates, no terrain lift)
    const cols = this.cols;
    this.cc = {
      box(x0, y0, z0, x1, y1, z1, m = 0) { if (x1 - x0 > 1e-3 && z1 - z0 > 1e-3) cols.push({ t: 0, x0, y0, z0, x1, y1, z1, m }); },
      ramp(x0, y0, z0, x1, y1, z1, dir, m = 0, th = 0) { cols.push({ t: 1, x0, y0, z0, x1, y1, z1, d: dir, m, th }); },
    };
  }
  // material state of the interior builder; amb is the ambient level of the room
  // (street-worn paint, planks and metal have clean indoor counterparts)
  m(layer, emis = 0, flags = 0) { return this.mb.mat(INDOOR.get(layer) ?? layer, emis, flags, this.amb); }
  // a toggle builder: drawn into its own mesh that switches on and off
  tb(key) {
    let b = this.togs[key];
    if (!b) { b = this.togs[key] = this.F.use(new MeshBuilder(1024)); if (this.cur) this.cur.use(b); }
    return b;
  }
  // a solid box (collider) in local coordinates
  solid(x0, y0, z0, x1, y1, z1) { this.F.box(this.cc, x0, y0, z0, x1, y1, z1); }
  // a stair flight / ramp collider rising toward local dir ('+x', '-x', '+z', '-z')
  ramp(x0, z0, x1, z1, y0, y1, dir, th = 0.45) { this.F.ramp(this.cc, x0, z0, x1, z1, y0, y1, dir, 0, th); }
  // a room light (one of the pooled point lights while the player is near)
  light(x, y, z, hex, i, range, o = {}) {
    const c = lin(hex), F = this.F;
    const Lt = { x: F.wx(x, z), y: F.oy + y, z: F.wz(x, z), r: c.r, g: c.g, b: c.b, i, range, thr: 0, indoor: true, always: true, off: false, grp: o.grp || 'main', pri: o.pri || 1 };
    this.lights.push(Lt);
    return Lt;
  }
  // somewhere to sit: seat centre (x, z), seat height h over the floor, facing local angle a
  seat(x, z, h, a, o = {}) {
    const F = this.F, y = o.y ?? this.r.y0;
    const fx = Math.sin(a), fz = Math.cos(a);
    const fw = o.fwd ?? (h < 0.2 ? 0 : 0.14), out = o.out ?? 0.65;
    const px = x + fx * fw, pz = z + fz * fw, sx = x + fx * out, sz = z + fz * out;
    this.seats.push({ x: F.wx(px, pz), z: F.wz(px, pz), y: F.oy + y, h, yaw: F.yaw + a, sx: F.wx(sx, sz), sz: F.wz(sx, sz), cx: F.wx(x, z), cz: F.wz(x, z), label: o.label || 'Sit down' });
  }
  // something to look at or use (E): o = { label, act, text, r, ... }
  item(x, y, z, o) {
    const F = this.F;
    // nothing is sold under the counter in a place that carries somebody's real name
    if (o.buy === 'sub' && this.v.real && o.shop !== 'konbini') return { x: 0, y: 0, z: 0 };
    const it = Object.assign({ x: F.wx(x, z), y: F.oy + y, z: F.wz(x, z), r: 1.1, act: 'look' }, o);
    this.items.push(it);
    return it;
  }
  // somebody who works or looks round here: role 'clerk' (behind a counter) or 'browse' (at a
  // rail or a shelf), standing at (x, z) facing local angle a (npc/system.js brings them to life)
  person(x, z, a, role, o = {}) { const F = this.F; this.folk.push({ x: F.wx(x, z), z: F.wz(x, z), y: F.oy + this.r.y0, yaw: F.yaw + a, role, ...o }); }
  emitter(type, x, y, z) { const F = this.F; this.emit.push({ type, x: F.wx(x, z), y: F.oy + y, z: F.wz(x, z) }); }
  // floor space (local x/z rects) taken by furniture and walkways
  take(x0, z0, x1, z1) { this.busy.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]); }
  free(x0, z0, x1, z1, pad = 0) {
    const r = this.r;
    if (Math.min(x0, x1) < r.x0 - 1e-3 || Math.max(x0, x1) > r.x1 + 1e-3 || Math.min(z0, z1) < r.z0 - 1e-3 || Math.max(z0, z1) > r.z1 + 1e-3) return false;
    const a0 = Math.min(x0, x1) - pad, a1 = Math.max(x0, x1) + pad, b0 = Math.min(z0, z1) - pad, b1 = Math.max(z0, z1) + pad;
    for (const q of this.busy) if (a1 > q[0] + 1e-3 && a0 < q[2] - 1e-3 && b1 > q[1] + 1e-3 && b0 < q[3] - 1e-3) return false;
    return true;
  }
  // does something solid stand in this rect (room coordinates) that reaches from y0 to y1 over the floor?
  tallAt(x0, z0, x1, z1, y0, y1 = 9) {
    const F = this.F, f = F.oy + this.r.y0;
    for (const c of this.cols) {
      if (c.t !== 0 || c.y1 <= f + y0 || c.y0 >= f + y1) continue;
      const a = F.local(c.x0, c.z0), b = F.local(c.x1, c.z1);
      if (Math.min(a[0], b[0]) < x1 - 0.01 && Math.max(a[0], b[0]) > x0 + 0.01 && Math.min(a[1], b[1]) < z1 - 0.01 && Math.max(a[1], b[1]) > z0 + 0.01) return true;
    }
    return false;
  }
  // Place a part: its own frame at local (x, z) turned by local angle a (its front, +z, then
  // faces (sin a, cos a)), standing at height y (default the floor). Every builder follows it
  // until home().
  at(x, z, a = 0, y = this.r.y0) {
    const p = new PF(this, x, z, a, y);
    this.cur = p;
    for (const b of this.builders()) p.use(b);
    return p;
  }
  home() { this.cur = null; for (const b of this.builders()) this.F.use(b); }
  builders() { return [this.mb, this.sb, this.dm, this.gl, this.wb, ...Object.values(this.togs)]; }
  // an inward-facing wall quad from (x0, z0) to (x1, z1) (normal = (-dz, 0, dx))
  wallIn(b, x0, z0, x1, z1, y0, y1, tile) {
    b.wallT(x0, z0, x1, z1, y0, y1, tile, tile, x0 + z0);
  }
}

// A part's frame inside the room (see IB.at): part-local x across it, z toward its front.
export class PF {
  constructor(ib, x, z, a, y) {
    this.ib = ib; this.x = x; this.z = z; this.a = a; this.y = y;
    this.c = Math.round(Math.cos(a) * 1e6) / 1e6; this.s = Math.round(Math.sin(a) * 1e6) / 1e6;
  }
  lx(px, pz) { return this.x + px * this.c + pz * this.s; }
  lz(px, pz) { return this.z - px * this.s + pz * this.c; }
  use(b) {
    const F = this.ib.F, x = this.x, z = this.z;
    b.at(F.wx(x, z), F.oy + this.y, F.wz(x, z), F.yaw + this.a);
    return b;
  }
  // local (room) rect of a part-local rect
  rect(x0, z0, x1, z1) {
    const px = (x0 + x1) / 2, pz = (z0 + z1) / 2, hw = Math.abs(x1 - x0) / 2, hd = Math.abs(z1 - z0) / 2, c = Math.abs(this.c), s = Math.abs(this.s);
    const x = this.lx(px, pz), z = this.lz(px, pz), ex = hw * c + hd * s, ez = hw * s + hd * c;
    return [x - ex, z - ez, x + ex, z + ez];
  }
  solid(x0, y0, z0, x1, y1, z1) {
    if (Math.abs(this.c * this.s) < 0.09) { const q = this.rect(x0, z0, x1, z1); this.ib.solid(q[0], this.y + y0, q[1], q[2], this.y + y1, q[3]); return; }
    // standing askew: small upright boxes along it, for boxes lie square to the room
    const n = Math.max(1, Math.min(6, Math.round(Math.abs(x1 - x0) / 0.3))), m = Math.max(1, Math.min(6, Math.round(Math.abs(z1 - z0) / 0.3)));
    const e = (Math.abs(x1 - x0) / n + Math.abs(z1 - z0) / m) / 4;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const px = x0 + ((x1 - x0) * (i + 0.5)) / n, pz = z0 + ((z1 - z0) * (j + 0.5)) / m, x = this.lx(px, pz), z = this.lz(px, pz);
      this.ib.solid(x - e, this.y + y0, z - e, x + e, this.y + y1, z + e);
    }
  }
  take(x0, z0, x1, z1) { const q = this.rect(x0, z0, x1, z1); this.ib.take(q[0], q[1], q[2], q[3]); }
  light(px, py, pz, hex, i, range, o) { return this.ib.light(this.lx(px, pz), this.y + py, this.lz(px, pz), hex, i, range, o); }
  seat(px, pz, h, pa = 0, o = {}) { this.ib.seat(this.lx(px, pz), this.lz(px, pz), h, this.a + pa, { ...o, y: this.y }); }
  item(px, py, pz, o) { return this.ib.item(this.lx(px, pz), this.y + py, this.lz(px, pz), o); }
  person(px, pz, pa, role, o) { this.ib.person(this.lx(px, pz), this.lz(px, pz), this.a + pa, role, o); }
  // a counter w wide and d deep (its front at +z): somebody can stand behind it
  counter(w, d, h) { this.ib.counters.push({ x: this.x, z: this.z, a: this.a, w, d, h }); }
  emitter(type, px, py, pz) { this.ib.emitter(type, this.lx(px, pz), this.y + py, this.lz(px, pz)); }
  end() { this.ib.home(); }
}

// ---------------------------------------------------------------- room shell
// S: { floor, floorCol, floorTile, wall, wallCol, wallTile, ceil, ceilCol, ceilTile,
//      skirt (hex | null), wain: { layer, col, h, tile } | null, cornice (hex | null) }
export function roomShell(ib, S) {
  const r = ib.r, mb = ib.mb;
  const soft = mb.soft; mb.soft = 0;
  if (S.floor !== null) { ib.m(S.floor).hex(S.floorCol || '#ffffff'); mb.flat(r.x0, r.z0, r.x1, r.z1, r.y0, S.floorTile || 2); }
  ib.m(S.ceil).hex(S.ceilCol || '#ffffff');
  // (a stairwell goes through the ceiling)
  for (const q of ib.ceilHole ? around(r, ib.ceilHole) : [r]) mb.flat(q.x0, q.z0, q.x1, q.z1, r.y1, S.ceilTile || 2.4, true);
  // the walls round their openings (windows onto the street, the doors of a hall's units)
  ib.m(S.wall).hex(S.wallCol || '#ffffff');
  const cut = { l: wallOps(ib, 'l'), r: wallOps(ib, 'r'), b: wallOps(ib, 'b') };
  for (const w of ['b', 'l', 'r']) wallPieces(ib, mb, w, cut[w], r.y0, r.y1, 0, S.wallTile || 3);
  // a door-only front (apartments, walk-up halls): the inner face of the front wall
  if (!ib.v.front) frontWallIn(ib, S);
  if (S.wain) {
    const o = 0.012, h = r.y0 + S.wain.h;
    for (const w of ['b', 'l', 'r']) {
      ib.m(S.wain.layer).hex(S.wain.col);
      wallPieces(ib, mb, w, cut[w], r.y0, h, o, S.wain.tile || 1);
      ib.m(L.WOOD).hex(S.wain.rail || '#5a4030');
      wallStrip(ib, mb, w, cut[w], h, h + 0.04, 0.035);
    }
  }
  if (S.skirt) {
    ib.m(L.PAINT).hex(S.skirt);
    for (const w of ['b', 'l', 'r']) wallStrip(ib, mb, w, cut[w], r.y0, r.y0 + 0.08, 0.014);
  }
  if (S.cornice) {
    ib.m(L.PAINT).hex(S.cornice);
    const y = r.y1 - 0.06, t = 0.03;
    mb.box(r.x0, y, r.z0, r.x1, r.y1, r.z0 + t, { sides: 4, top: false, bottom: true });
    mb.box(r.x0, y, r.z0, r.x0 + t, r.y1, r.z1, { sides: 2, top: false, bottom: true });
    mb.box(r.x1 - t, y, r.z0, r.x1, r.y1, r.z1, { sides: 8, top: false, bottom: true });
  }
  mb.soft = soft;
}

// the floor rectangle r less the rectangle h, as up to four rectangles
export function around(r, h) {
  return [{ x0: r.x0, x1: r.x1, z0: r.z0, z1: h.z0 }, { x0: r.x0, x1: r.x1, z0: h.z1, z1: r.z1 }, { x0: r.x0, x1: h.x0, z0: h.z0, z1: h.z1 }, { x0: h.x1, x1: r.x1, z0: h.z0, z1: h.z1 }].filter((q) => q.x1 - q.x0 > 1e-3 && q.z1 - q.z0 > 1e-3);
}

// ---------------------------------------------------------------- openings in the walls
// The openings of a wall in along-wall coordinates (x for the back and front, z for the sides):
// its windows (v.wins that the fittings left free, see windowsPass) and the doors of the units
// that open off a hall (v.ops: { a0, a1, y0, y1 }).
export function wallOps(ib, w) {
  const out = [], v = ib.v;
  if (v.wins) for (const q of v.wins) if (q.w === w && !q.shut) out.push({ x0: q.a0, x1: q.a1, y0: q.y0, y1: q.y1 });
  const O = v.ops && v.ops[w];
  if (O) for (const d of O) out.push({ x0: d.a0, x1: d.a1, y0: d.y0, y1: d.y1 });
  return out;
}
// the wall w between two heights without its openings, facing the room, o proud of the wall
function wallPieces(ib, b, w, ops, y0, y1, o, tile) {
  const r = ib.r, side = w === 'l' || w === 'r';
  const R = side ? { x0: r.z0, x1: r.z1, y0, y1 } : { x0: r.x0, x1: r.x1, y0, y1 };
  for (const p of ops.length ? solidPieces(R, ops) : [R]) {
    if (w === 'b') b.wallT(p.x0, r.z0 + o, p.x1, r.z0 + o, p.y0, p.y1, tile, tile, p.x0);
    else if (w === 'l') b.wallT(r.x0 + o, p.x1, r.x0 + o, p.x0, p.y0, p.y1, tile, tile, -p.x1);
    else if (w === 'r') b.wallT(r.x1 - o, p.x0, r.x1 - o, p.x1, p.y0, p.y1, tile, tile, p.x0);
    else b.wallT(p.x1, r.z1 - o, p.x0, r.z1 - o, p.y0, p.y1, tile, tile, -p.x1);
  }
}
// a strip (skirting, dado rail) along the wall, broken at the openings
function wallStrip(ib, b, w, ops, y0, y1, t) {
  const r = ib.r, side = w === 'l' || w === 'r';
  const R = side ? { x0: r.z0, x1: r.z1, y0, y1 } : { x0: r.x0, x1: r.x1, y0, y1 };
  for (const p of ops.length ? solidPieces(R, ops) : [R]) {
    if (p.y1 - p.y0 < (y1 - y0) * 0.9) continue;
    if (w === 'b') b.box(p.x0, y0, r.z0, p.x1, y1, r.z0 + t, { sides: 4 });
    else if (w === 'l') b.box(r.x0, y0, p.x0, r.x0 + t, y1, p.x1, { sides: 2 });
    else b.box(r.x1 - t, y0, p.x0, r.x1, y1, p.x1, { sides: 8 });
  }
}
// Which of the room's windows stay windows: those with nothing standing or hanging in front of
// them. Kinds that live from their walls (shops, bars, clubs, karaoke) may cover theirs, as the
// painted-over windows of their buildings show; everyone else plans round them (run() in
// layouts.js, homes.js). Runs after the room is filled and before its walls are drawn.
export function windowsPass(ib) {
  const v = ib.v, r = ib.r, W = v.wins;
  if (!W || !W.length) return 0;
  const F = v.F, N = W.map(() => 0);
  const rect = W.map((q) => (q.w === 'b' ? [q.a0 + 0.05, r.z0 - 0.05, q.a1 - 0.05, r.z0 + 0.34] : q.w === 'f' ? [q.a0 + 0.05, r.z1 - 0.34, q.a1 - 0.05, r.z1 + 0.05]
    : q.w === 'l' ? [r.x0 - 0.05, q.a0 + 0.05, r.x0 + 0.34, q.a1 - 0.05] : [r.x1 - 0.34, q.a0 + 0.05, r.x1 + 0.05, q.a1 - 0.05]));
  // (a bed, a desk with its screen or a table may stand before a window)
  const y0 = F.oy, lo = W.map((q) => Math.max(q.y0 + 0.12, r.y0 + (ib.lowOk ? 1.4 : 1.3))), hit = (x, y, z) => {
    for (let i = 0; i < W.length; i++) {
      const q = W[i], b = rect[i];
      if (y > lo[i] && y < q.y1 - 0.1 && x > b[0] && x < b[2] && z > b[1] && z < b[3]) N[i]++;
    }
  };
  for (const b of [ib.mb, ib.sb, ib.dm, ...Object.values(ib.togs)]) {
    const n = b.n, P = b.pos, c = F.c, s = F.s;
    for (let k = 0; k < n; k++) { const dx = P[k * 3] - F.ox, dz = P[k * 3 + 2] - F.oz; hit(dx * c - dz * s, P[k * 3 + 1] - y0, dx * s + dz * c); }
  }
  // (a tall box between its corners)
  for (const c of ib.cols) {
    if (c.t !== 0) continue;
    const A = F.local(c.x0, c.z0), B = F.local(c.x1, c.z1), x0 = Math.min(A[0], B[0]), x1 = Math.max(A[0], B[0]), z0 = Math.min(A[1], B[1]), z1 = Math.max(A[1], B[1]);
    W.forEach((q, i) => { const b = rect[i]; if (x0 < b[2] && x1 > b[0] && z0 < b[3] && z1 > b[1] && c.y1 - y0 > lo[i] + 0.13 && c.y0 - y0 < q.y1 - 0.2) N[i] += 50; });
  }
  let shut = 0;
  W.forEach((q, i) => { q.shut = N[i] > 0 || !!q.wall; if (q.shut) shut++; });
  return shut;
}
// The windows themselves: the reveal through the wall, an aluminium sash and its glass, a sill.
export function windowsIn(ib, S, o0 = {}) {
  const v = ib.v, r = ib.r;
  for (const q of v.wins || []) {
    if (q.shut) continue;
    // (a room of a home has its own curtains)
    const o = q.look ? { ...o0, ...q.look } : o0;
    const len = q.a1 - q.a0, m = (q.a0 + q.a1) / 2, h = q.y1 - q.y0;
    const at = q.w === 'b' ? [m, r.z0, 0] : q.w === 'f' ? [m, r.z1, Math.PI] : q.w === 'l' ? [r.x0, m, Math.PI / 2] : [r.x1, m, -Math.PI / 2];
    const p = ib.at(at[0], at[1], at[2], q.y0), hw = len / 2, d = q.d + 0.02, mb = ib.mb;
    const soft = mb.soft; mb.soft = 0;
    // the reveal
    ib.m(S.wall).hex(S.wallCol || '#ffffff');
    mb.wall(-hw, 0, -hw, -d, 0, h, 0, 0, d / 3, h / 3); mb.wall(hw, -d, hw, 0, 0, h, 0, 0, d / 3, h / 3);
    mb.quad(-hw, h, -d, hw, h, -d, hw, h, 0, -hw, h, 0);
    const low = q.y0 - r.y0 < 0.3;
    if (low) { ib.m(L.METAL).hex('#a8a8a4'); mb.quad(-hw, 0, 0, hw, 0, 0, hw, 0, -d, -hw, 0, -d); }
    else { ib.m(L.PAINT).hex(o.sill || '#f0ede6'); mb.box(-hw - 0.03, -0.03, -d, hw + 0.03, 0.005, 0.035, { sides: 15, bottom: true }); }
    // sash: a frame, a bar down the middle of wide ones (or where two panes meet), a transom low
    // on floor-length ones
    const fc = o.sash || '#5a5c60', t = 0.045, z0 = -d + 0.02, z1 = z0 + 0.05;
    ib.m(L.METAL).hex(fc);
    mb.box(-hw, 0, z0, hw, t, z1, { sides: 15 }); mb.box(-hw, h - t, z0, hw, h, z1, { sides: 15, bottom: true });
    mb.box(-hw, t, z0, -hw + t, h - t, z1, { sides: 15, top: false }); mb.box(hw - t, t, z0, hw, h - t, z1, { sides: 15, top: false });
    const bars = q.mull ? q.mull.map((a) => (q.w === 'b' || q.w === 'r' ? a - m : m - a)) : len > 1.25 ? [0] : [];
    for (const x of bars) mb.box(x - 0.025, t, z0, x + 0.025, h - t, z1 + 0.012, { sides: 15, top: false });
    if (h > 1.9 && !low) mb.box(-hw + t, 0.55, z0, hw - t, 0.59, z1, { sides: 15, bottom: true });
    ib.gl.mat(0).hex('#c4d2d8').alpha(o.glassA ?? 0.07);
    ib.gl.quad(-hw + t, t, (z0 + z1) / 2, hw - t, t, (z0 + z1) / 2, hw - t, h - t, (z0 + z1) / 2, -hw + t, h - t, (z0 + z1) / 2);
    // a crescent lock
    if (bars.length) { ib.m(L.METAL).hex('#c8c8c4'); mb.box(bars[0] - 0.02, h * 0.48, z1 + 0.012, bars[0] + 0.02, h * 0.48 + 0.07, z1 + 0.03, { sides: 15 }); }
    if (o.shoji) shoji(ib, hw, h, o);
    else if (o.curtain) curtains(ib, hw, h, low ? 0.02 : -Math.min(0.2, q.y0 - r.y0 - 0.05), o);
    else if (o.blind) {
      const bc = o.blindCol || '#e8e4dc', down = o.blind;
      ib.m(L.PAINT).hex(bc);
      for (let y = h - 0.06; y > h - h * down; y -= 0.06) mb.box(-hw + 0.02, y - 0.012, -d + 0.09, hw - 0.02, y, -d + 0.13, { sides: 5, bottom: true });
      mb.box(-hw + 0.01, h - 0.05, -d + 0.08, hw - 0.01, h, -d + 0.14, { sides: 7, bottom: true });
    }
    mb.soft = soft;
    p.end();
  }
}
// paper screens before a window: two panels, one pushed half open
function shoji(ib, hw, h, o) {
  const mb = ib.mb;
  for (const [a, b, z] of [[-hw - 0.03, 0.02, 0.012], [hw * (o.open ?? 0.45), hw * (o.open ?? 0.45) + hw + 0.05, 0.036]]) {
    const x1 = Math.min(b, hw + 0.05 + hw * 0.4);
    ib.m(L.SHOJI ?? L.PAINT, 0.12).hex('#fff8ea'); mb.quad(a, 0, z, x1, 0, z, x1, h, z, a, h, z, 0, 0, Math.max(1, Math.round((x1 - a) / 0.8)), 1);
    ib.m(L.WOOD).hex(o.frame || '#7a5a3a');
    mb.box(a, -0.02, z - 0.01, a + 0.03, h + 0.02, z + 0.012, { sides: 15 }); mb.box(x1 - 0.03, -0.02, z - 0.01, x1, h + 0.02, z + 0.012, { sides: 15 });
    mb.box(a, -0.02, z - 0.01, x1, 0.02, z + 0.012, { sides: 15 }); mb.box(a, h - 0.015, z - 0.01, x1, h + 0.02, z + 0.012, { sides: 15, bottom: true });
  }
  ib.m(L.WOOD).hex(o.frame || '#7a5a3a'); mb.box(-hw - 0.05, h + 0.02, 0, hw * 1.5, h + 0.06, 0.06, { sides: 15, bottom: true }); mb.box(-hw - 0.05, -0.06, 0, hw * 1.5, -0.02, 0.06, { sides: 15, bottom: true });
}
// curtains drawn back to either side of a window: a rail and two gathers of soft folds
function curtains(ib, hw, h, y0, o) {
  const mb = ib.mb, top = h + 0.1;
  ib.m(L.METAL).hex(o.rail || '#c8c4bc');
  mb.box(-hw - 0.16, top, 0.05, hw + 0.16, top + 0.025, 0.075, { sides: 15, bottom: true });
  const k = o.drawn ?? 0.16, w = Math.max(0.2, hw * 2 * k);
  ib.m(L.I_FABRIC).hex(o.curtain);
  for (const s of [-1, 1]) {
    const a = s < 0 ? -hw - 0.14 : hw + 0.14 - w, n = Math.max(4, Math.round(w / 0.055)) * 2;
    let px = null, pz = null;
    for (let i = 0; i <= n; i++) {
      const x = a + (w * i) / n, z = 0.062 + Math.sin((i / 2) * Math.PI) * 0.03 + (i % 4 === 1 ? 0.008 : 0);
      if (px !== null) {
        mb.wall(px, pz, x, z, y0, top + 0.01, (i - 1) * 0.03, 0, i * 0.03, (top - y0) / 1.2);
        mb.wall(x, z, px, pz, y0, top + 0.01, i * 0.03, 0, (i - 1) * 0.03, (top - y0) / 1.2);
      }
      px = x; pz = z;
    }
  }
}

// inner face of a solid front wall with its door openings (and their reveals)
function frontWallIn(ib, S) {
  const r = ib.r, mb = ib.mb, z = r.z1;
  const ops = ib.v.doors.filter((d) => (d.main || d.front) && !d.lift).map((d) => ({ x0: d.x0, x1: d.x1, y0: d.y0, y1: d.y0 + d.h }));
  ops.push(...wallOps(ib, 'f'));
  ib.m(S.wall).hex(S.wallCol || '#ffffff');
  for (const p of solidPieces({ x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1 }, ops)) mb.wallT(p.x1, z, p.x0, z, p.y0, p.y1, S.wallTile || 3, S.wallTile || 3, -p.x1);
}

// the rectangle R minus the openings, as boxes (x strips)
export function solidPieces(R, ops) {
  const xs = [R.x0, R.x1];
  for (const o of ops) { if (o.x0 > R.x0 && o.x0 < R.x1) xs.push(o.x0); if (o.x1 > R.x0 && o.x1 < R.x1) xs.push(o.x1); }
  xs.sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < xs.length - 1; i++) {
    const a = xs[i], b = xs[i + 1];
    if (b - a < 1e-4) continue;
    const m = (a + b) / 2;
    const cut = ops.filter((o) => o.x0 < m && o.x1 > m).map((o) => [Math.max(R.y0, o.y0), Math.min(R.y1, o.y1)]).filter((q) => q[1] > q[0]).sort((p, q) => p[0] - q[0]);
    let y = R.y0;
    for (const [c0, c1] of cut) { if (c0 > y + 1e-4) out.push({ x0: a, x1: b, y0: y, y1: c0 }); y = Math.max(y, c1); }
    if (R.y1 > y + 1e-4) out.push({ x0: a, x1: b, y0: y, y1: R.y1 });
  }
  return out;
}

// ---------------------------------------------------------------- storefront
// The street side of a shop while it is open: solid parts (bulkhead, piers, fascia, plinth)
// as boxes through the wall's thickness, framed panes of glass and the door openings. It fills
// exactly the hole cut into the painted facade (v.plugL).
// F: { style, ext (hex), extLayer, frame (hex), glassA, frost, lattice, kick, head }
export function storefront(ib, Fs) {
  const v = ib.v, r = ib.r, P = v.plugL, fr = v.front;
  const style = fr.style, top = fr.top, fy = r.y0;
  const T = FRONT_T, rng = ib.rng;
  const ops = [];
  for (const d of v.doors) if (d.main || d.front) ops.push({ x0: d.x0, x1: d.x1, y0: d.y0, y1: d.y0 + d.h, door: d });
  const kick = Fs.kick ?? (style === 'curtain' ? fy + 0.05 : style === 'wood' ? fy + 0.55 : fy + 0.4);
  const head = Fs.head ?? (style === 'curtain' ? top - 0.3 : style === 'wood' ? Math.min(top - 0.55, fy + 2.15) : Math.min(top - 0.45, fy + 2.45));
  const panes = [];
  const d0 = v.doors[0];
  const spans = [];
  if (style === 'glass' || style === 'curtain' || style === 'wood') {
    spans.push([r.x0 + 0.08, d0.x0 - (style === 'curtain' ? 0.06 : 0.14)], [d0.x1 + (style === 'curtain' ? 0.06 : 0.14), r.x1 - 0.08]);
  } else if (style === 'entrance') {
    // a sidelight beside the door
    const left = d0.x0 - r.x0 > r.x1 - d0.x1;
    spans.push(left ? [d0.x0 - 0.55, d0.x0 - 0.1] : [d0.x1 + 0.1, d0.x1 + 0.55]);
  } else if (style === 'solid' && Fs.window !== false) {
    // one small window on the wider side
    const left = d0.x0 - r.x0 > r.x1 - d0.x1;
    const c = left ? (r.x0 + d0.x0) / 2 : (d0.x1 + r.x1) / 2, w = Math.min(0.9, (left ? d0.x0 - r.x0 : r.x1 - d0.x1) - 0.6);
    if (w > 0.45) panes.push({ x0: c - w / 2, x1: c + w / 2, y0: fy + 1.05, y1: fy + 1.75, glass: true, small: true });
  }
  for (const [a, b] of spans) {
    if (b - a < 0.45) continue;
    const n = Math.max(1, Math.ceil((b - a) / (style === 'curtain' ? 1.5 : 1.7)));
    const mw = style === 'curtain' ? 0.05 : 0.07, w = (b - a - mw * (n - 1)) / n;
    const y0 = style === 'entrance' ? fy + 0.05 : kick, y1 = style === 'entrance' ? d0.y0 + d0.h : head;
    for (let k = 0; k < n; k++) panes.push({ x0: a + k * (w + mw), x1: a + k * (w + mw) + w, y0, y1, glass: true });
  }
  for (const p of panes) ops.push(p);
  // solid parts: exterior faces with the city shader, the inner face with the room's
  const R = { x0: P.x0, x1: P.x1, y0: P.y0, y1: P.y1 };
  const xb = ib.xb, mb = ib.mb;
  for (const p of solidPieces(R, ops)) {
    const bulk = p.y1 <= kick + 1e-3 && p.y0 >= fy - 1e-3, plinth = p.y1 <= fy + 1e-3, fascia = p.y0 >= head - 1e-3;
    if (plinth) xb.mat(L.CONCRETE).hex('#a8a49c');
    else if (bulk) xb.mat(Fs.bulkLayer ?? Fs.extLayer, 0, 0, 0).hex(Fs.bulk || Fs.ext);
    else if (fascia) xb.mat(Fs.extLayer, 0, 0, 0).hex(Fs.ext);
    else xb.mat(Fs.pierLayer ?? Fs.extLayer, 0, 0, 0).hex(Fs.pier || Fs.ext);
    xb.box(p.x0, p.y0, -T, p.x1, p.y1, 0, { sides: 14, bottom: true });
    // inner face, only where the room sees it
    const a = Math.max(p.x0, r.x0), b = Math.min(p.x1, r.x1), y0 = Math.max(p.y0, r.y0), y1 = Math.min(p.y1, r.y1);
    if (b - a > 1e-3 && y1 - y0 > 1e-3) {
      const wt = Fs.inTile || 3, wh = Fs.wain ? Math.max(y0, Math.min(y1, r.y0 + Fs.wain.h)) : y0;
      if (y1 - wh > 1e-3) { ib.m(Fs.inLayer ?? L.I_PLASTER).hex(Fs.inCol || '#e8e4dc'); mb.wallT(b, -T, a, -T, wh, y1, wt, wt, -b); }
      if (wh - y0 > 1e-3) {
        // the panelling runs on round the room
        ib.m(Fs.wain.layer).hex(Fs.wain.col); mb.wallT(b, -T, a, -T, y0, wh, Fs.wain.tile || 1, Fs.wain.tile || 1, -b);
        if (Math.abs(wh - r.y0 - Fs.wain.h) < 1e-3) { ib.m(L.WOOD).hex(Fs.wain.rail || '#5a4030'); mb.box(a, wh - 0.03, -T - 0.025, b, wh + 0.02, -T, { sides: 11 }); }
      }
    }
  }
  // a room taller than the opening (walk-up halls): the inside of the wall above it
  if (r.y1 > P.y1 + 1e-3) {
    ib.m(Fs.inLayer ?? L.I_PLASTER).hex(Fs.inCol || '#e8e4dc');
    mb.wallT(r.x1, -T, r.x0, -T, P.y1, r.y1, 3, 3, -r.x1);
  }
  // the shop's own advert behind the glass: on one or two of the panes, white from inside
  const own = !Fs.lattice && v.real && v.br && adOf(v.br.n, ['adt', 'adv', 'billboard', 'adw']), wide = own && own.aspect > 1;
  if (own && ib.sb) {
    const big = panes.filter((p) => !p.small && p.x1 - p.x0 > 0.85), n = Math.min(big.length, big.length > 4 && !wide ? 3 : 2), s0 = (v.seed >>> 3) & 7;
    for (let k = 0; k < n; k++) {
      const p = big[Math.floor(((k + 0.5) / n) * big.length + s0) % big.length], lo = p.y0 + 0.07 + (Fs.frost || 0), w = Math.min(wide ? (own.aspect > 3 ? 2.2 : 1.7) : 0.56, (p.x1 - p.x0) * (wide ? 0.86 : 0.42), (p.y1 - 0.1 - lo) * own.aspect), h = w / own.aspect, left = (s0 + k) & 1, cx = wide ? (p.x0 + p.x1) / 2 : left ? p.x0 + 0.1 + w / 2 : p.x1 - 0.1 - w / 2, y = Math.max(lo, Math.min(fy + 1.62 - h, p.y1 - h - 0.1)), z = -T / 2 - 0.012;
      ib.F.use(ib.sb).mat(0, 0.14 * (own.em ?? 1), 0, 0.1).white().sign(cx, y, z, w, h, 0, own, false); ib.sb.reset();
      ib.m(L.PAINT).hex('#e6e5e0'); mb.quad(cx + w / 2, y, z - 0.004, cx - w / 2, y, z - 0.004, cx - w / 2, y + h, z - 0.004, cx + w / 2, y + h, z - 0.004);
    }
  }
  // frames and glass
  const fc = Fs.frame || '#3a3c40', fl = Fs.frameLayer ?? L.METAL;
  for (const p of panes) {
    const t = p.small ? 0.05 : 0.045, zf = -T / 2;
    xb.mat(fl).hex(fc);
    xb.box(p.x0, p.y0, zf - 0.04, p.x1, p.y0 + t, zf + 0.04, { sides: 15 });
    xb.box(p.x0, p.y1 - t, zf - 0.04, p.x1, p.y1, zf + 0.04, { sides: 15, bottom: true });
    xb.box(p.x0, p.y0, zf - 0.04, p.x0 + t, p.y1, zf + 0.04, { sides: 15, top: false });
    xb.box(p.x1 - t, p.y0, zf - 0.04, p.x1, p.y1, zf + 0.04, { sides: 15, top: false });
    // a transom bar across tall shop windows
    if (!p.small && p.y1 - p.y0 > 2.4 && style !== 'curtain') xb.box(p.x0, p.y1 - 0.5, zf - 0.03, p.x1, p.y1 - 0.46, zf + 0.03, { sides: 15, bottom: true });
    ib.gl.mat(0).hex(Fs.glass || '#b8c8d0').alpha(Fs.glassA ?? 0.12);
    ib.gl.quad(p.x0 + t, p.y0 + t, zf, p.x1 - t, p.y0 + t, zf, p.x1 - t, p.y1 - t, zf, p.x0 + t, p.y1 - t, zf);
    // frosted lower part (wooden shopfronts, bars)
    if (Fs.frost && !p.small) {
      const fy1 = Math.min(p.y1 - t, p.y0 + Fs.frost);
      ib.gl.hex('#f0f0ea').alpha(0.72).quad(p.x0 + t, p.y0 + t, zf - 0.004, p.x1 - t, p.y0 + t, zf - 0.004, p.x1 - t, fy1, zf - 0.004, p.x0 + t, fy1, zf - 0.004);
    }
    // a wooden lattice in front (koshi)
    if (Fs.lattice && !p.small) {
      xb.mat(L.WOOD).hex(Fs.lattice);
      const step = 0.085, z0 = -0.05, z1 = -0.012;
      for (let x = p.x0 + t + 0.02; x < p.x1 - t - 0.02; x += step) xb.box(x, p.y0 + t, z0, x + 0.024, p.y1 - t, z1, { sides: 15, top: false });
      xb.box(p.x0, p.y0 + t, z0, p.x1, p.y0 + t + 0.05, z1, { sides: 15 });
      xb.box(p.x0, p.y1 - t - 0.05, z0, p.x1, p.y1 - t, z1, { sides: 15, bottom: true });
    }
  }
  // door frames and thresholds (the reveal of the opening)
  for (const o of ops) if (o.door) doorReveal(ib, o.door, fc, fl);
  void rng;
}

// jambs, head and threshold of a door opening through the front wall
export function doorReveal(ib, d, fc = '#3a3c40', fl = L.METAL, xb = ib.xb, occ = 0) {
  const T = FRONT_T;
  const y0 = d.y0, y1 = d.y0 + d.h;
  xb.mat(fl, 0, 0, occ).hex(fc);
  // jambs facing into the opening, the head facing down, a metal threshold
  xb.wall(d.x0, 0, d.x0, -T, y0, y1, 0, 0, 1, 1);
  xb.wall(d.x1, -T, d.x1, 0, y0, y1, 0, 0, 1, 1);
  xb.quad(d.x0, y1, -T, d.x1, y1, -T, d.x1, y1, 0, d.x0, y1, 0);
  xb.mat(L.METAL, 0, 0, occ).hex('#8a8a86').quad(d.x0, y0 + 0.004, 0, d.x1, y0 + 0.004, 0, d.x1, y0 + 0.004, -T, d.x0, y0 + 0.004, -T);
  // a slim frame proud of the wall on the street side
  xb.mat(fl, 0, 0, occ).hex(fc);
  xb.box(d.x0 - 0.05, y0, -0.005, d.x0, y1 + 0.05, 0.02, { sides: 14 });
  xb.box(d.x1, y0, -0.005, d.x1 + 0.05, y1 + 0.05, 0.02, { sides: 14 });
  xb.box(d.x0 - 0.05, y1, -0.005, d.x1 + 0.05, y1 + 0.05, 0.02, { sides: 14, bottom: true });
}

// ---------------------------------------------------------------- door leaves
// Each leaf is a group of meshes built around its pivot: swing leaves turn about the hinge,
// sliding leaves move along the face on the inside of the wall.
// Returns door runtime objects: { d, leaves: [{ pivot (local x, z), type, dir, travel, w, geo }], ... }
export function doorLeaves(ib, look) {
  const out = [];
  const v = ib.v, T = FRONT_T;
  for (const d of [...v.doors, ...ib.inner]) {
    const w = d.x1 - d.x0, h = d.h;
    const leaves = [];
    const L1 = (o) => { leaves.push(o); return o; };
    if (d.kind === 'auto2' || d.kind === 'slide2' || d.kind === 'elev') {
      const hw = w / 2 + 0.02, z = d.kind === 'elev' ? d.z : -T - 0.04;
      L1({ px: d.x0, pz: z, type: 'slide', dir: -1, travel: hw - 0.06, w: hw, h, mode: d.kind === 'slide2' ? 'lattice' : d.kind === 'elev' ? 'elev' : 'glass' });
      L1({ px: d.x1 - hw, pz: z, type: 'slide', dir: 1, travel: hw - 0.06, w: hw, h, mode: d.kind === 'slide2' ? 'lattice' : d.kind === 'elev' ? 'elev' : 'glass' });
    } else if (d.kind === 'slide') {
      // slides toward the side with more wall
      const r = ib.r, left = d.x0 - r.x0 > r.x1 - d.x1;
      L1({ px: d.x0 - 0.02, pz: -T - 0.04, type: 'slide', dir: left ? -1 : 1, travel: w - 0.08, w: w + 0.04, h, mode: look.slide || 'lattice' });
    } else {
      // hinged: shops open inward, flats outward (onto the corridor)
      const out = !!d.steel && !d.inward;
      const hingeLeft = d.hinge ? d.hinge === 'l' : ((v.seed >> 3) & 1) === 0;
      const z = out ? -0.035 : -T + 0.035;
      L1({ px: hingeLeft ? d.x0 + 0.005 : d.x1 - 0.005, pz: z, type: 'swing', dir: (hingeLeft ? 1 : -1) * (out ? -1 : 1), hinge: hingeLeft ? 1 : -1, w: w - 0.01, h, mode: d.steel ? 'steel' : look.swing || 'wood' });
    }
    for (const lf of leaves) lf.geo = leafGeometry(ib, lf, d, look);
    out.push({ d, leaves });
  }
  return out;
}

// leaf geometry around its pivot: { ext, int, glass } MeshBuilders (leaf local, unrotated)
function leafGeometry(ib, lf, d, look) {
  const ext = new MeshBuilder(512), int = new MeshBuilder(512), gl = new MeshBuilder(64);
  ext.groundRef = () => ib.v.P;
  const amb = ib.amb;
  // swing leaves extend from the hinge along +x (hinge 1) or -x (hinge -1); sliding ones +x
  const s = lf.type === 'swing' ? lf.hinge : 1;
  const a = s > 0 ? 0 : -lf.w, b = s > 0 ? lf.w : 0;
  const h = lf.h - 0.01, t = 0.045, y0 = 0.005;
  const both = (fn) => { fn(ext, 0); fn(int, amb); };
  const slab = (B, lay, col, x0, yy0, x1, yy1, z0, z1, k) => {
    // exterior builder: +z face and edges; interior builder: -z face
    if (B === ext) B.mat(lay, 0, 0, 0).hex(col).box(x0, yy0, z0, x1, yy1, z1, { sides: 14, bottom: true });
    else B.mat(lay, 0, 0, k).hex(col).box(x0, yy0, z0, x1, yy1, z1, { sides: 1, top: false });
  };
  const mode = lf.mode;
  if (mode === 'glass' || mode === 'elev') {
    const fc = mode === 'elev' ? look.elev || '#b8bcc0' : look.frame || '#3a3c40';
    const fw = 0.05;
    if (mode === 'elev') {
      both((B, k) => slab(B, L.I_METAL, fc, a, y0, b, h, -0.02, 0.02, k));
    } else {
      both((B, k) => {
        slab(B, L.METAL, fc, a, y0, b, y0 + 0.11, -t / 2, t / 2, k);
        slab(B, L.METAL, fc, a, h - fw, b, h, -t / 2, t / 2, k);
        slab(B, L.METAL, fc, a, y0, a + fw, h, -t / 2, t / 2, k);
        slab(B, L.METAL, fc, b - fw, y0, b, h, -t / 2, t / 2, k);
      });
      gl.mat(0).hex('#b8c8d0').alpha(0.12).quad(a + fw, y0 + 0.11, 0, b - fw, y0 + 0.11, 0, b - fw, h - fw, 0, a + fw, h - fw, 0);
      // a pull bar
      ext.mat(L.METAL, 0, 0, 0).hex('#c8c8c4').box(s > 0 ? b - 0.12 : a + 0.09, 0.85, 0.02, s > 0 ? b - 0.09 : a + 0.12, 1.35, 0.05);
    }
  } else if (mode === 'lattice') {
    // wooden sliding leaf: frame, frosted panes, lattice
    const wc = look.wood || '#6a4a30';
    both((B, k) => {
      slab(B, L.WOOD, wc, a, y0, b, y0 + 0.14, -t / 2, t / 2, k);
      slab(B, L.WOOD, wc, a, h - 0.07, b, h, -t / 2, t / 2, k);
      slab(B, L.WOOD, wc, a, y0, a + 0.06, h, -t / 2, t / 2, k);
      slab(B, L.WOOD, wc, b - 0.06, y0, b, h, -t / 2, t / 2, k);
      slab(B, L.WOOD, wc, a, y0 + 0.95, b, y0 + 1.0, -t / 2, t / 2, k);
    });
    gl.mat(0).hex('#f4f0e4').alpha(0.78).quad(a + 0.06, y0 + 0.14, 0, b - 0.06, y0 + 0.14, 0, b - 0.06, y0 + 0.95, 0, a + 0.06, y0 + 0.95, 0);
    gl.hex('#e8e0cc').alpha(0.5).quad(a + 0.06, y0 + 1.0, 0, b - 0.06, y0 + 1.0, 0, b - 0.06, h - 0.07, 0, a + 0.06, h - 0.07, 0);
    ext.mat(L.WOOD, 0, 0, 0).hex(wc);
    for (let x = a + 0.12; x < b - 0.08; x += 0.09) ext.box(x, y0 + 1.0, t / 2 - 0.005, x + 0.022, h - 0.07, t / 2 + 0.012, { sides: 14, top: false });
    int.mat(L.WOOD, 0, 0, amb).hex(wc);
    for (let x = a + 0.12; x < b - 0.08; x += 0.09) int.box(x, y0 + 1.0, -t / 2 - 0.012, x + 0.022, h - 0.07, -t / 2 + 0.005, { sides: 11, top: false });
  } else if (mode === 'steel') {
    const c = look.steel || '#5a6068';
    both((B, k) => slab(B, d.inward ? L.I_CLEAN : L.DOOR_STEEL, c, a, y0, b, h, -t / 2, t / 2, k));
    const hx = s > 0 ? b - 0.1 : a + 0.1;
    for (const [B, zz, k] of [[ext, t / 2, 0], [int, -t / 2, amb]]) {
      const sg = zz > 0 ? 1 : -1;
      B.mat(L.METAL, 0, 0, k).hex('#c8c8c4');
      B.box(hx - 0.04, 0.98, zz, hx + 0.04, 1.08, zz + sg * 0.03, { sides: 15, bottom: true });
      B.box(hx - (s > 0 ? 0.13 : -0.0), 1.02, zz + sg * 0.03, hx + (s > 0 ? 0 : 0.13), 1.045, zz + sg * 0.055, { sides: 15, bottom: true });
      B.mat(L.METAL, 0, 0, k).hex('#202020').box((a + b) / 2 - 0.012, 1.5, zz - 0.002 * sg, (a + b) / 2 + 0.012, 1.524, zz + sg * 0.012, { sides: 15 });
    }
    // mail slot and a name plate outside
    ext.mat(L.METAL, 0, 0, 0).hex('#9a9a96').box((a + b) / 2 - 0.15, 0.82, t / 2, (a + b) / 2 + 0.15, 0.88, t / 2 + 0.012, { sides: 15 });
  } else if (mode === 'solid') {
    const c = look.solid || '#2a2420';
    both((B, k) => slab(B, L.PAINT, c, a, y0, b, h, -t / 2, t / 2, k));
    // a round porthole
    const cx = (a + b) / 2;
    ext.mat(L.METAL, 0, 0, 0).hex('#b8a070').box(cx - 0.14, 1.42, t / 2, cx + 0.14, 1.7, t / 2 + 0.01, { sides: 15 });
    gl.mat(0).hex('#302820').alpha(0.85).quad(cx - 0.11, 1.45, t / 2 + 0.012, cx + 0.11, 1.45, t / 2 + 0.012, cx + 0.11, 1.67, t / 2 + 0.012, cx - 0.11, 1.67, t / 2 + 0.012);
    const hx = s > 0 ? b - 0.09 : a + 0.09;
    ext.mat(L.METAL, 0, 0, 0).hex('#c8b070').box(hx - 0.015, 0.9, t / 2, hx + 0.015, 1.25, t / 2 + 0.05);
    int.mat(L.METAL, 0, 0, amb).hex('#c8b070').box(hx - 0.015, 0.9, -t / 2 - 0.05, hx + 0.015, 1.25, -t / 2);
  } else {
    // wooden shop door with a glazed upper half
    const wc = look.wood || '#7a5a3a';
    both((B, k) => {
      slab(B, L.WOOD, wc, a, y0, b, y0 + 0.9, -t / 2, t / 2, k);
      slab(B, L.WOOD, wc, a, h - 0.12, b, h, -t / 2, t / 2, k);
      slab(B, L.WOOD, wc, a, y0, a + 0.1, h, -t / 2, t / 2, k);
      slab(B, L.WOOD, wc, b - 0.1, y0, b, h, -t / 2, t / 2, k);
    });
    gl.mat(0).hex('#c0d0d4').alpha(0.16).quad(a + 0.1, y0 + 0.9, 0, b - 0.1, y0 + 0.9, 0, b - 0.1, h - 0.12, 0, a + 0.1, h - 0.12, 0);
    const hx = s > 0 ? b - 0.07 : a + 0.07;
    ext.mat(L.METAL, 0, 0, 0).hex('#c8a860').box(hx - 0.02, 0.92, t / 2, hx + 0.02, 1.12, t / 2 + 0.05);
    int.mat(L.METAL, 0, 0, amb).hex('#c8a860').box(hx - 0.02, 0.92, -t / 2 - 0.05, hx + 0.02, 1.12, -t / 2);
  }
  return { ext, int, gl };
}

// ---------------------------------------------------------------- meshes
// Turn a finished build into three.js objects. mats: { int, ext, sign, decal, glass }
export function makeMeshes(ib, doors, mats) {
  const group = new THREE.Group();
  group.matrixAutoUpdate = false;
  const meshes = [];
  const add = (b, mat, parent = group, o = {}) => {
    if (!b || b.empty || !mat) return null;
    const m = new THREE.Mesh(b.toGeometry(), mat);
    m.castShadow = false;
    m.receiveShadow = !!o.recv;
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    if (o.order) m.renderOrder = o.order;
    parent.add(m);
    meshes.push(m);
    return m;
  };
  const int = add(ib.mb, mats.int);
  // (the doors and frames of a room off an indoor hall have no sky over them)
  const indoor = !!ib.v.indoor, ext = indoor ? mats.int : mats.ext;
  const amb = (b) => { for (let k = 0; k < b.n; k++) { b.dat[k * 4 + 3] = ib.amb; if (b.dat[k * 4 + 1] < 0) b.dat[k * 4 + 1] = 0; } return b; };
  const lit = (b) => (indoor && b ? amb(b) : b);
  add(lit(ib.xb), ext, group, { recv: !indoor });
  add(ib.sb, mats.sign);
  add(ib.dm, mats.decal);
  const glass = add(ib.gl, mats.glass, group, { order: 3 });
  add(ib.wb, mats.win);
  const togs = {};
  for (const k in ib.togs) togs[k] = add(ib.togs[k], mats.int);
  // door leaves: a group per leaf, placed at its pivot
  const F = ib.F;
  for (const door of doors) {
    for (const lf of door.leaves) {
      const g = new THREE.Group();
      g.matrixAutoUpdate = false;
      // (a lift's doors never see the sky)
      if (door.d.kind === 'elev') add(amb(lf.geo.ext), mats.int, g); else add(lit(lf.geo.ext), ext, g, { recv: !indoor });
      add(lf.geo.int, mats.int, g);
      add(lf.geo.gl, mats.glass, g, { order: 3 });
      lf.geo = null;
      lf.group = g;
      lf.base = { x: F.wx(lf.px, lf.pz), z: F.wz(lf.px, lf.pz), y: F.oy + door.d.y0, yaw: F.yaw };
      group.add(g);
    }
  }
  // the doors standing in for those of the rooms off this hall (hidden while a room is open)
  const stand = new Map();
  for (const q of ib.standIns || []) {
    const G = new THREE.Group(), H = q.u.F;
    G.matrixAutoUpdate = false;
    for (const door of q.doors) for (const lf of door.leaves) {
      const g = new THREE.Group();
      g.matrixAutoUpdate = false;
      add(amb(lf.geo.ext), mats.int, g); add(lf.geo.int, mats.int, g); add(lf.geo.gl, mats.glass, g, { order: 3 });
      g.matrix.makeRotationY(H.yaw).setPosition(H.wx(lf.px, lf.pz), H.oy + door.d.y0, H.wz(lf.px, lf.pz));
      G.add(g);
    }
    group.add(G);
    stand.set(q.u.id, G);
  }
  recycle(ib);
  return { group, meshes, togs, stand, int, glass };
}

// ---------------------------------------------------------------- reach
// Where one orders in a place that serves food or drink: a stretch of counter with floor behind it
// for whoever works there and floor before it one can walk to. The desk with the till wins, then
// whatever is nearest to where the layout says one orders. Fills ib.till (as a shop's), and puts
// one thing to use there: the menu (act 'menu').
const EATS = { cafe: 1, restaurant: 1, food: 1, bar: 1, club: 1, lounge: 1, konbini: 1 };
function orderPoint(ib, { free, got, reach, clerks, behind, ok }) {
  const F = ib.v.F, y = F.oy + ib.r.y0, says = ib.items.filter((it) => /^(Order|Counter|Bar|Take a|Ask the bartender|Reception)/.test(it.label || ''));
  let best = null, bs = Infinity;
  const near = (x, z) => { let b = 9; for (const it of says) b = Math.min(b, Math.hypot(it.x - x, it.z - z) + (/^Order|^Bar/.test(it.label) ? 0 : 0.6)); return b; };
  // (the grid is coarse for a narrow gap: somebody slim fits where nothing solid is within 0.22)
  const r = ib.r, cols = ib.cols.filter((c) => c.t === 0 && c.y1 > y + 0.5 && c.y0 < y + 1.6), stands = (x, z) => {
    const [lx, lz] = F.local(x, z); if (lx < r.x0 + 0.2 || lx > r.x1 - 0.2 || lz < r.z0 + 0.2 || lz > r.z1 - 0.2) return false;
    for (const c of cols) { const dx = x - Math.max(c.x0, Math.min(x, c.x1)), dz = z - Math.max(c.z0, Math.min(z, c.z1)); if (dx * dx + dz * dz < 0.048) return false; } return true;
  };
  for (const c of ib.counters) {
    const p = new PF(ib, c.x, c.z, c.a, ib.r.y0), lim = Math.max(0, c.w / 2 - 0.28), n = Math.max(1, Math.round(lim / 0.15));
    for (let i = -n; i <= n; i++) {
      const q = lim * i / n, at = (z) => [F.wx(p.lx(q, z), p.lz(q, z)), F.wz(p.lx(q, z), p.lz(q, z))];
      let bk = null, fr = null;
      for (const z of [-0.32, -0.27, -0.4, -0.5]) { const w = at(z); if (ok(w[0], w[1], free) || stands(w[0], w[1])) { bk = w; break; } }
      // (between the stools, or past them)
      for (const z of [0.32, 0.4, 0.5, 0.62, 0.75, 0.9]) { const w = at(c.d + z); if (ok(w[0], w[1], got) && reach(w[0], w[1], 0.2, got) <= 0.13) { fr = [w, z]; break; } }
      if (!bk || !fr) continue;
      const sc = near(fr[0][0], fr[0][1]) + (fr[1] - 0.32) * 2.2 + Math.abs(q) * 0.05; if (sc < bs) { bs = sc; best = { c, q, bk, fr: fr[0], z: fr[1] }; }
    }
  }
  if (!best) { ib.till = null; if (ib.debugOrder) for (const c of ib.counters) { const p = new PF(ib, c.x, c.z, c.a, ib.r.y0), w = [F.wx(p.lx(0, -0.3), p.lz(0, -0.3)), F.wz(p.lx(0, -0.3), p.lz(0, -0.3))], f = [F.wx(p.lx(0, c.d + 0.4), p.lz(0, c.d + 0.4)), F.wz(p.lx(0, c.d + 0.4), p.lz(0, c.d + 0.4))]; console.log('  counter', c.w.toFixed(2), c.d, 'back', ok(w[0], w[1], free), stands(w[0], w[1]), 'front', ok(f[0], f[1], free), ok(f[0], f[1], got)); } return; }
  const { c, bk, fr } = best, yaw = F.yaw + c.a;
  // whoever stands there already takes the orders, else somebody new
  let e = clerks.find((k) => Math.hypot(k.x - bk[0], k.z - bk[1]) < 1.15);
  if (e) { e.x = bk[0]; e.z = bk[1]; e.yaw = yaw; } else { e = { x: bk[0], z: bk[1], y, yaw, role: 'clerk', pay: true }; if (clerks.length > 1) { const k = clerks.pop(); ib.folk = ib.folk.filter((f) => f !== k); } clerks.push(e); ib.folk.push(e); }
  ib.till = { x: fr[0], z: fr[1], y, yaw: yaw + Math.PI, h: c.h || 1.0, clerk: e, gap: best.z + c.d };
  // what stood here to be read stays as the words under the menu
  const say = says.find((it) => it.text); ib.menuSay = say ? say.text : '';
  ib.items = ib.items.filter((it) => !(says.includes(it) && it.text && Math.hypot(it.x - fr[0], it.z - fr[1]) < 2.4 && it.act === 'look'));
  for (const it of ib.items) if (it.buy === 'food') delete it.buy;
  const mx = fr[0] + (bk[0] - fr[0]) * 0.4, mz = fr[1] + (bk[1] - fr[1]) * 0.4;
  ib.items.unshift({ x: mx, y: y + 1.05, z: mz, r: Math.hypot(mx - fr[0], mz - fr[1]) + 0.75, act: 'menu', label: ib.v.kind === 'bar' || ib.v.kind === 'club' || ib.v.kind === 'lounge' ? 'Order a drink' : 'Order' });
}
// Walkability of a finished room: a grid flood fill from the main door against the furniture
// colliders (low boxes such as a raised floor are stepped onto). Things to use that are out of
// reach get a longer reach when they are seen across a counter (the floor the player can
// stand on is within 2.6 m), and are dropped otherwise; seats out of reach are dropped.
// Returns the share of the free floor that can be reached from the door.
const PR_W = 0.255, STEP_W = 0.5, HEAD_W = 1.7;
// Chairs and stools stop you like any other piece, except where that would close the way to
// a part of the room or to something to use: those can be brushed past.
function seatBodies(ib, cells, flood, seen, free, reach, g) {
  const B = [];
  for (const st of ib.seats) {
    if (st.h < 0.34 || st.h > 1) continue;
    const y0 = st.y, r = st.h > 0.58 ? 0.15 : 0.17, y1 = y0 + Math.max(0.56, st.h + (st.h > 0.58 ? 0.02 : 0.3));
    if (ib.cols.some((c) => c.t === 0 && c.y1 > y0 + 0.3 && c.y0 < y0 + 0.4 && st.cx > c.x0 - 0.12 && st.cx < c.x1 + 0.12 && st.cz > c.z0 - 0.12 && st.cz < c.z1 + 0.12)) continue;
    B.push({ t: 0, x0: st.cx - r, y0, z0: st.cz - r, x1: st.cx + r, y1, z1: st.cz + r, m: 0 });
  }
  if (!B.length) return seen;
  const own = B.map((c) => { const l = []; cells(c, PR_W, (k, x, z) => { const cx = Math.max(c.x0, Math.min(x, c.x1)), cz = Math.max(c.z0, Math.min(z, c.z1)); if ((x - cx) ** 2 + (z - cz) ** 2 < PR_W * PR_W) l.push(k); }); return l; });
  const on = B.map(() => true), n = seen.length;
  let now = seen;
  for (let pass = 0; pass < 7; pass++) {
    const occ = new Uint8Array(n);
    on.forEach((q, i) => { if (q) for (const k of own[i]) occ[k] = 1; });
    now = flood(occ);
    // floor that can no longer be reached, and things to use that have moved out of reach
    const bad = [], lost = new Uint8Array(n);
    let area = 0;
    for (let k = 0; k < n; k++) if (seen[k] && !occ[k] && !now[k]) { lost[k] = 1; area += g * g; }
    if (area > 0.35) B.forEach((c, i) => { if (!on[i]) return; let near = false; cells(c, PR_W + g * 1.6, (k) => { if (lost[k]) near = true; }); if (near) bad.push(i); });
    if (pass < 6) for (const it of [...ib.items, ...ib.seats.map((s) => ({ x: s.cx, z: s.cz, r: 1.1 }))]) {
      const lim = it.r || 1.1;
      if (reach(it.x, it.z, lim, now) <= lim || reach(it.x, it.z, lim, seen) > lim) continue;
      B.forEach((c, i) => { if (on[i] && Math.hypot((c.x0 + c.x1) / 2 - it.x, (c.z0 + c.z1) / 2 - it.z) < lim + 0.45 && !bad.includes(i)) bad.push(i); });
    }
    if (!bad.length && area <= 0.35) break;
    if (!bad.length || pass === 5) { on.fill(false); continue; }
    for (const i of bad) on[i] = false;
  }
  B.forEach((c, i) => { if (on[i]) ib.cols.push(c); });
  ib.bodies = [on.filter(Boolean).length, B.length];
  return now;
}
// The people of a room: a clerk behind the counter one orders or pays at, guests only where one
// can walk to. (Places are looked up on the grid of reachPass.)
const DESK_ITEM = /^(Counter|Order|Take a tray|Reception|Front desk|Ticket|Till|Ask the bartender|Tickets)/, NO_STAFF = { home: 1, apartment: 1, hotelroom: 1, hall: 1, core: 1, vending: 1, laundry: 1, walkup: 1 };
function folkPass(ib, { free, got, reach, nx, nz, g, b }) {
  const F = ib.v.F, cell = (x, z) => { const i = Math.floor((x - b.x0) / g), j = Math.floor((z - b.z0) / g); return i < 0 || j < 0 || i >= nx || j >= nz ? -1 : j * nx + i; };
  const ok = (x, z, set) => { const k = cell(x, z); return k >= 0 && !!set[k]; };
  const folk = [], clerks = [];
  const clear = (x, z) => clerks.every((c) => Math.hypot(c.x - x, c.z - z) > 1.1);
  // behind the counter c (room coordinates), as near to q along it as there is room
  const behind = (c, q0, o) => {
    const p = new PF(ib, c.x, c.z, c.a, ib.r.y0), lim = Math.max(0, c.w / 2 - 0.25);
    for (const z of [-0.32, -0.27, -0.4]) for (const dq of [0, 0.2, -0.2, 0.4, -0.4, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6]) {
      const q = Math.max(-lim, Math.min(lim, q0 + dq)), x = F.wx(p.lx(q, z), p.lz(q, z)), w = F.wz(p.lx(q, z), p.lz(q, z));
      if (!ok(x, w, free) || !clear(x, w)) continue;
      const e = { x, z: w, y: F.oy + ib.r.y0, yaw: F.yaw + c.a, role: 'clerk', ...o };
      clerks.push(e); return e;
    }
    return null;
  };
  if (!NO_STAFF[ib.v.kind]) {
    for (const f of ib.folk) if (f.role === 'clerk') { const [lx, lz] = F.local(f.x, f.z); let c = null, bd = 1; for (const q of ib.counters) { const d = Math.hypot(q.x - lx, q.z - lz); if (d < bd) { bd = d; c = q; } } if (c) behind(c, 0, { pay: true }); }
    // everywhere else: the counter in front of which one orders
    for (const it of ib.items) {
      if (clerks.length >= 2 || !DESK_ITEM.test(it.label || '')) continue;
      const [lx, lz] = F.local(it.x, it.z); let best = null, bd = 1.6;
      for (const c of ib.counters) {
        const cs = Math.cos(c.a), sn = Math.sin(c.a), dx = lx - c.x, dz = lz - c.z, px = dx * cs - dz * sn, pz = dx * sn + dz * cs;
        if (pz < c.d - 0.1 || pz > c.d + 1.4 || Math.abs(px) > c.w / 2 + 0.3) continue;
        const d = pz - c.d + Math.max(0, Math.abs(px) - c.w / 2); if (d < bd) { bd = d; best = [c, px]; }
      }
      if (best && !clerks.some((k) => k.desk === best[0])) { const e = behind(best[0], best[1], { desk: best[0] }); if (e) delete e.desk; }
    }
  }
  for (const it of ib.items) if (it.work) { it.act = it.work; it.label = it.work === 'ink' ? 'Get a tattoo' : 'Have your hair done'; }
  folk.push(...clerks);
  for (const f of ib.folk) if (f.role !== 'clerk' && ok(f.x, f.z, got) && reach(f.x, f.z, 0.3, got) <= 0.2) folk.push(f);
  ib.folk = folk;
  if (EATS[ib.v.kind]) { orderPoint(ib, { free, got, reach, clerks, behind, ok }); browsePass(ib, { got, ok, reach }); return; }
  // where one stands to pay: the nearest floor one can walk to
  if (ib.till) {
    const T = ib.till, x = F.wx(T.x, T.z), z = F.wz(T.x, T.z); let bd = 0.8, at = null;
    for (let k = 0; k < got.length; k++) if (got[k]) { const px = b.x0 + ((k % nx) + 0.5) * g, pz = b.z0 + (((k / nx) | 0) + 0.5) * g, d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; at = [px, pz]; } }
    ib.till = at ? { x: at[0], z: at[1], y: F.oy + ib.r.y0, yaw: F.yaw + T.a, h: T.h || 0.98, clerk: clerks.length ? clerks[0] : null } : null;
  }
  browsePass(ib, { got, ok, reach });
}
// before the shelves and racks of a shop: where customers stand who look at what is there
const WARES = { konbini: 1, store: 1, boutique: 1, vintage: 1, clothing: 1, gallery: 1, atrium: 1 };
function browsePass(ib, { got, ok, reach }) {
  if (!WARES[ib.v.kind]) return; const F = ib.v.F, y0 = F.oy + ib.r.y0, L = ib.folk.filter((f) => f.role !== 'clerk'), T = ib.till, d = ib.v.doors[0], dx = d ? F.wx((d.x0 + d.x1) / 2, d.z) : 1e9, dz = d ? F.wz((d.x0 + d.x1) / 2, d.z) : 1e9; if (L.length >= 10) return;
  const S = [...ib.cols].filter((c) => c.t === 0 && c.y0 < y0 + 0.5 && c.y1 > y0 + 0.7 && c.y1 < y0 + 2.7 && Math.max(c.x1 - c.x0, c.z1 - c.z0) < 9), off = PR_W + 0.13; const at = [];
  for (const c of S) { const w = c.x1 - c.x0, h = c.z1 - c.z0; for (const [len, ax, sg] of [[w, 0, 1], [w, 0, -1], [h, 1, 1], [h, 1, -1]]) { if (len < 0.25) continue; const n = Math.max(1, Math.round(len / 1.25)); for (let k = 0; k < n; k++) { const q = (k + 0.5 + 0.22 * Math.sin(k * 7.1 + c.x0 * 3.3 + sg)) / n; at.push(ax ? [sg > 0 ? c.x1 + off : c.x0 - off, c.z0 + h * q, sg > 0 ? -Math.PI / 2 : Math.PI / 2] : [c.x0 + w * q, sg > 0 ? c.z1 + off : c.z0 - off, sg > 0 ? Math.PI : 0]); } } }
  // (spread over the room: every third first, then the ones between)
  for (let r = 0; r < 3; r++) for (let i = r; i < at.length && L.length < 18; i += 3) {
    const [x, z, yaw] = at[i]; if (!ok(x, z, got) || reach(x, z, 0.3, got) > 0.2 || Math.hypot(x - dx, z - dz) < 1.6 || (T && Math.hypot(x - T.x, z - T.z) < 1.3) || L.some((f) => Math.hypot(f.x - x, f.z - z) < 1.05) || ib.folk.some((f) => f.role === 'clerk' && Math.hypot(f.x - x, f.z - z) < 1.1)) continue;
    const e = { x, z, y: y0, yaw, role: 'browse' }; L.push(e); ib.folk.push(e);
  }
}
export function reachPass(ib) {
  const v = ib.v, F = v.F, r = v.room, b = v.box, g = (r.x1 - r.x0) * (r.z1 - r.z0) < 170 ? 0.125 : 0.25;
  const cols = ib.cols.filter((c) => c.t === 0).sort((p, q) => p.y1 - q.y1);
  const nx = Math.max(1, Math.ceil((b.x1 - b.x0) / g)), nz = Math.max(1, Math.ceil((b.z1 - b.z0) / g));
  const free = new Uint8Array(nx * nz), lvl = new Float32Array(nx * nz), seen = new Uint8Array(nx * nz);
  const y0 = F.oy + r.y0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const [lx, lz] = F.local(b.x0 + (i + 0.5) * g, b.z0 + (j + 0.5) * g), k = j * nx + i;
    lvl[k] = y0;
    if (lx < r.x0 + PR_W || lx > r.x1 - PR_W || lz < r.z0 + PR_W || lz > r.z1 + 0.5) continue;
    free[k] = 1;
  }
  // the cells of a collider (grown by e): the floor it raises, then the bodies it stops
  const cells = (c, e, fn) => {
    const i0 = Math.max(0, Math.ceil((c.x0 - e - b.x0) / g - 0.5)), i1 = Math.min(nx - 1, Math.floor((c.x1 + e - b.x0) / g - 0.5));
    const j0 = Math.max(0, Math.ceil((c.z0 - e - b.z0) / g - 0.5)), j1 = Math.min(nz - 1, Math.floor((c.z1 + e - b.z0) / g - 0.5));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(j * nx + i, b.x0 + (i + 0.5) * g, b.z0 + (j + 0.5) * g);
  };
  for (const c of cols) if (c.y1 > y0 && c.y1 < y0 + 4) cells(c, 0, (k) => { if (c.y1 > lvl[k] && c.y1 <= lvl[k] + STEP_W + 0.01) lvl[k] = c.y1; });
  for (const c of cols) {
    if (c.y1 <= y0 + STEP_W) continue;
    cells(c, PR_W, (k, x, z) => {
      if (!free[k] || c.y1 <= lvl[k] + STEP_W || c.y0 >= lvl[k] + HEAD_W) return;
      const cx = Math.max(c.x0, Math.min(x, c.x1)), cz = Math.max(c.z0, Math.min(z, c.z1));
      if ((x - cx) ** 2 + (z - cz) ** 2 < PR_W * PR_W) free[k] = 0;
    });
  }
  // start just inside the first door
  const d = v.doors[0], ex = d ? (d.x0 + d.x1) / 2 : v.entry.x, ez = d ? d.z - 0.5 : v.entry.z;
  const si = Math.floor((F.wx(ex, ez) - b.x0) / g), sj = Math.floor((F.wz(ex, ez) - b.z0) / g);
  let start = -1, bd = Infinity;
  const sw = Math.round(1 / g);
  for (let j = Math.max(0, sj - sw); j <= Math.min(nz - 1, sj + sw); j++) for (let i = Math.max(0, si - sw); i <= Math.min(nx - 1, si + sw); i++) {
    const k = j * nx + i, dd = (i - si) ** 2 + (j - sj) ** 2;
    if (free[k] && dd < bd) { bd = dd; start = k; }
  }
  let nFree = 0, nSeen = 0;
  // (occ: cells taken as well)
  const flood = (seen, start, occ) => {
    const q = [start]; seen[start] = 1;
    while (q.length) {
      const k = q.pop(), i = k % nx, j = (k / nx) | 0;
      for (let n = 0; n < 4; n++) {
        const a = i + (n === 0 ? 1 : n === 1 ? -1 : 0), c = j + (n === 2 ? 1 : n === 3 ? -1 : 0);
        if (a < 0 || c < 0 || a >= nx || c >= nz) continue;
        const kk = c * nx + a;
        if (seen[kk] || !free[kk] || (occ && occ[kk]) || Math.abs(lvl[kk] - lvl[k]) > STEP_W) continue;
        seen[kk] = 1; q.push(kk);
      }
    }
    return seen;
  };
  if (start >= 0) flood(seen, start);
  for (let k = 0; k < free.length; k++) { nFree += free[k]; nSeen += seen[k]; }
  let got = seen;
  // distance from a point to the nearest reachable cell (up to lim)
  const reach = (x, z, lim, seen = got) => {
    const i0 = Math.max(0, Math.floor((x - lim - b.x0) / g)), i1 = Math.min(nx - 1, Math.floor((x + lim - b.x0) / g));
    const j0 = Math.max(0, Math.floor((z - lim - b.z0) / g)), j1 = Math.min(nz - 1, Math.floor((z + lim - b.z0) / g));
    let best = Infinity;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      if (!seen[j * nx + i]) continue;
      const dd = Math.hypot(b.x0 + (i + 0.5) * g - x, b.z0 + (j + 0.5) * g - z);
      if (dd < best) best = dd;
    }
    return best;
  };
  const dropped = [];
  if (start >= 0) {
    got = seatBodies(ib, cells, (occ) => {
      let s = start;
      if (occ[s]) { s = -1; let bd = Infinity; for (let k = 0; k < occ.length; k++) if (seen[k] && !occ[k]) { const d = ((k % nx) - (start % nx)) ** 2 + (((k / nx) | 0) - ((start / nx) | 0)) ** 2; if (d < bd) { bd = d; s = k; } } }
      return s < 0 ? new Uint8Array(occ.length) : flood(new Uint8Array(occ.length), s, occ);
    }, seen, free, reach, g);
    ib.items = ib.items.filter((it) => {
      const dd = reach(it.x, it.z, 2.6);
      if (dd <= (it.r || 1.1)) return true;
      if (dd < 2.6) { it.r = dd + 0.3; return true; }
      dropped.push(it.label);
      return false;
    });
    ib.seats = ib.seats.filter((st) => { const ok = reach(st.cx, st.cz, 1.2) <= 1.1; if (!ok) dropped.push(st.label); return ok; });
  }
  if (start >= 0) folkPass(ib, { free, got, reach, nx, nz, g, b });
  // (the floor one can walk on, for the ways people take through the room: shop/path.js)
  ib.nav = start >= 0 ? { seen: got, nx, nz, g, x0: b.x0, z0: b.z0, y: y0 } : null;
  ib.reach = { share: nSeen / Math.max(1, nFree), free: nFree, dropped, blocked: start < 0 };
  if (ib.debugReach || v.debugReach) ib.reach.grid = { seen, free, nx, nz, b, g };
  return ib.reach;
}
