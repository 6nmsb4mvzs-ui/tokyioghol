// Small helpers shared by the geometry generators: local frames, glow geometry, build context.
import * as THREE from 'three';

// Local frame: origin at a building's front-left corner, +x along the facade (to the
// right seen from the street), +z out of the facade toward the street, interior at -z.
export class Frame {
  constructor(ox, oz, yaw, oy = 0) {
    this.ox = ox; this.oz = oz; this.oy = oy; this.yaw = yaw;
    this.c = Math.round(Math.cos(yaw) * 1e6) / 1e6;
    this.s = Math.round(Math.sin(yaw) * 1e6) / 1e6;
  }
  static forRect(r, front) {
    switch (front) {
      case 's': return Object.assign(new Frame(r.x0, r.z1, 0), { W: r.x1 - r.x0, D: r.z1 - r.z0 });
      case 'n': return Object.assign(new Frame(r.x1, r.z0, Math.PI), { W: r.x1 - r.x0, D: r.z1 - r.z0 });
      case 'e': return Object.assign(new Frame(r.x1, r.z1, Math.PI / 2), { W: r.z1 - r.z0, D: r.x1 - r.x0 });
      default: return Object.assign(new Frame(r.x0, r.z0, -Math.PI / 2), { W: r.z1 - r.z0, D: r.x1 - r.x0 });
    }
  }
  wx(x, z) { return this.ox + x * this.c + z * this.s; }
  wz(x, z) { return this.oz - x * this.s + z * this.c; }
  use(mb, y = 0) { mb.at(this.ox, this.oy + y, this.oz, this.yaw); return mb; }
  // world AABB of a local box
  rect(x0, z0, x1, z1) {
    const ax = this.wx(x0, z0), az = this.wz(x0, z0), bx = this.wx(x1, z1), bz = this.wz(x1, z1);
    return { x0: Math.min(ax, bx), z0: Math.min(az, bz), x1: Math.max(ax, bx), z1: Math.max(az, bz) };
  }
  // the same as a box with heights (over the frame's base), for isClear / claim
  wbox(x0, y0, z0, x1, y1, z1) {
    const r = this.rect(x0, z0, x1, z1);
    return { x0: r.x0, y0: this.oy + y0, z0: r.z0, x1: r.x1, y1: this.oy + y1, z1: r.z1 };
  }
  // local position of a world point
  local(X, Z) { const dx = X - this.ox, dz = Z - this.oz; return [dx * this.c - dz * this.s, dx * this.s + dz * this.c]; }
  box(ctx, x0, y0, z0, x1, y1, z1, mat = 0) {
    const r = this.rect(x0, z0, x1, z1);
    ctx.box(r.x0, this.oy + y0, r.z0, r.x1, this.oy + y1, r.z1, mat);
  }
  // ramp rising toward local direction dir ('+x','-x','+z','-z'); th = solid thickness under
  // the slope (stairs are open underneath: a flight overhead must not hit the head of someone
  // on the flight below)
  ramp(ctx, x0, z0, x1, z1, y0, y1, dir, mat = 0, th = STAIR_SLAB) {
    const r = this.rect(x0, z0, x1, z1);
    let dx = dir === '+x' ? 1 : dir === '-x' ? -1 : 0, dz = dir === '+z' ? 1 : dir === '-z' ? -1 : 0;
    const wdx = Math.round(dx * this.c + dz * this.s), wdz = Math.round(-dx * this.s + dz * this.c);
    const wd = wdx === 1 ? 0 : wdx === -1 ? 1 : wdz === 1 ? 2 : 3;
    ctx.ramp(r.x0, this.oy + y0, r.z0, r.x1, this.oy + y1, r.z1, wd, mat, th);
  }
  light(ctx, x, y, z, col, inten, range, thr, o) {
    ctx.light(this.wx(x, z), this.oy + y, this.wz(x, z), col, inten, range, thr, o);
  }
}

// ---------------------------------------------------------------- free space around buildings
// Parts of a building (awnings, stairs, AC units, parked cars, signs...) must not run into its
// own walls, into each other or into the building next door. Boxes here are world x/z with
// heights over the building's pad (the local y of its detail).

// The shells of a building and of its neighbours on the block, with heights over b's pad.
const _around = new WeakMap();
export function shellsAround(b) {
  let out = _around.get(b);
  if (out) return out;
  out = [];
  const fp = b.fp, P = b.pad || 0;
  const lots = b.lot && b.lot.block ? b.lot.block.lots : [b.lot];
  for (const lot of lots) {
    const o = lot && lot.b;
    if (!o) continue;
    const dy = (o.pad || 0) - P;
    for (const s of o.shells) {
      if (s.x1 < fp.x0 - 8 || s.x0 > fp.x1 + 8 || s.z1 < fp.z0 - 8 || s.z0 > fp.z1 + 8) continue;
      out.push({ x0: s.x0, z0: s.z0, x1: s.x1, z1: s.z1, y0: s.y0 + dy, y1: s.y1 + dy, s, own: o === b });
    }
  }
  _around.set(b, out);
  return out;
}

// Is box r clear of the shells around b and of the space in `busy` (default: what b's near
// detail claimed)? Overlaps up to o.tol deep count as contact. o.skip: a shell to ignore (the
// wall a part hangs on); o.own === false: ignore all of b's own shells.
export function isClear(b, r, o = {}) {
  const t = o.tol ?? 0.02;
  const hit = (q, y0 = q.y0) => r.x1 > q.x0 + t && r.x0 < q.x1 - t && r.z1 > q.z0 + t && r.z0 < q.z1 - t && r.y1 > y0 + t && r.y0 < q.y1 - t;
  // a low part outside the lot stands on the ground there, not on the pad: a wall on a
  // higher pad (or the retaining wall under it) is in its way whatever the pad heights say
  const low = r.y0 < 2.5;
  for (const q of shellsAround(b)) if (q.s !== o.skip && (o.own !== false || !q.own) && hit(q, low && !q.own ? Math.min(q.y0, r.y0 - 1) : q.y0)) return false;
  const busy = o.busy || b.busy;
  if (busy) for (const q of busy) if (hit(q)) return false;
  return true;
}
// Claim box r for a part (into `busy`, default b's near-detail list).
export function claim(b, r, busy = null) { (busy || b.busy || (b.busy = [])).push(r); return r; }

// Additive glow geometry (light pools on the ground + halos)
export class GlowBuilder {
  constructor() {
    this.pos = []; this.uv = []; this.col = []; this.glow = []; this.idx = []; this.n = 0;
    this.liftFn = null;
  }
  get empty() { return this.n === 0; }
  _v(x, y, z, u, v, r, g, b, a0, a1, a2, a3) {
    if (this.liftFn) y += this.liftFn(x, y, z);
    this.pos.push(x, y, z); this.uv.push(u, v); this.col.push(r, g, b); this.glow.push(a0, a1, a2, a3);
    return this.n++;
  }
  // horizontal pool. kind: 0 night-gated, 2 always on
  pool(x, y, z, rad, color, inten, thr, always = false, sx = 1, sz = 1) {
    const k = always ? 2 : 0;
    const rx = rad * sx, rz = rad * sz;
    const a = this._v(x - rx, y, z + rz, 0, 0, color.r, color.g, color.b, inten, thr, k, 0);
    this._v(x + rx, y, z + rz, 1, 0, color.r, color.g, color.b, inten, thr, k, 0);
    this._v(x + rx, y, z - rz, 1, 1, color.r, color.g, color.b, inten, thr, k, 0);
    this._v(x - rx, y, z - rz, 0, 1, color.r, color.g, color.b, inten, thr, k, 0);
    this.idx.push(a, a + 1, a + 2, a, a + 2, a + 3);
  }
  // vertical pool on a wall (light spill), centred at x,y,z, facing normal (nx,nz)
  wallPool(x, y, z, nx, nz, w, h, color, inten, thr, always = false) {
    const k = always ? 2 : 0;
    const rx = -nz * w / 2, rz = nx * w / 2;
    const ox = nx * 0.03, oz = nz * 0.03;
    const a = this._v(x - rx + ox, y - h / 2, z - rz + oz, 0, 0, color.r, color.g, color.b, inten, thr, k, 0);
    this._v(x + rx + ox, y - h / 2, z + rz + oz, 1, 0, color.r, color.g, color.b, inten, thr, k, 0);
    this._v(x + rx + ox, y + h / 2, z + rz + oz, 1, 1, color.r, color.g, color.b, inten, thr, k, 0);
    this._v(x - rx + ox, y + h / 2, z - rz + oz, 0, 1, color.r, color.g, color.b, inten, thr, k, 0);
    this.idx.push(a, a + 1, a + 2, a, a + 2, a + 3, a, a + 2, a + 1, a, a + 3, a + 2);
  }
  halo(x, y, z, size, color, inten, thr, always = false) {
    const a = this._v(x, y, z, 0, 0, color.r, color.g, color.b, inten, thr, always ? 3 : 1, size);
    this._v(x, y, z, 1, 0, color.r, color.g, color.b, inten, thr, always ? 3 : 1, size);
    this._v(x, y, z, 1, 1, color.r, color.g, color.b, inten, thr, always ? 3 : 1, size);
    this._v(x, y, z, 0, 1, color.r, color.g, color.b, inten, thr, always ? 3 : 1, size);
    this.idx.push(a, a + 1, a + 2, a, a + 2, a + 3);
  }
  toGeometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aGlow', new THREE.Float32BufferAttribute(this.glow, 4));
    g.setIndex(this.idx);
    g.computeBoundingSphere();
    return g;
  }
}

const _c = new THREE.Color();
// stair flights are modelled as sloped slabs this thick (covers the steps and stringer underneath)
const STAIR_SLAB = 0.6;
export function col(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }
export function lin(hex) { _c.set(hex).convertSRGBToLinear(); return { r: _c.r, g: _c.g, b: _c.b }; }

// Build context handed to generators: geometry builders + colliders + lights.
export class BuildCtx {
  constructor(mb, sb, gb, rng) {
    this.mb = mb; this.sb = sb; this.gb = gb; this.rng = rng;
    this.cols = [];
    this.lights = [];
    this.spots = [];
    this.emitters = [];
    this.liftFn = null;
  }
  // A point the environment sounds or drips from, picked up by the spatial audio and the
  // rain drips near the player: 'vend' vending machine, 'ac' outdoor AC unit, 'hum'
  // transformer / cabinet, 'neon' buzzing sign, 'drip' an edge rain runs off (to x1, z1).
  emit(type, x, y, z, x1 = x, z1 = z) {
    if (this.liftFn) y += this.liftFn(x, y, z);
    this.emitters.push({ type, x, y, z, x1, z1 });
  }
  // Terrain lift for everything built from here on (see MeshBuilder.setLift): geometry,
  // glow, colliders, lights and decal spots. fn(x, y, z) -> metres; null = none.
  setLift(fn, o = {}) {
    this.liftFn = fn;
    this.mb.setLift(fn, o);
    if (this.sb) this.sb.setLift(fn, { top: o.top });
    if (this.gb) this.gb.liftFn = fn;
    return this;
  }
  // lift range of a footprint: [min at y0, max at y1] over its corners and centre
  _lr(x0, y0, z0, x1, y1, z1) {
    const f = this.liftFn;
    let lo = Infinity, hi = -Infinity;
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [(x0 + x1) / 2, (z0 + z1) / 2]]) {
      const a = f(x, y0, z), b = f(x, y1, z);
      if (a < lo) lo = a;
      if (b > hi) hi = b;
    }
    return [lo, Math.max(lo, hi)];
  }
  // A surface for stickers / tags / flyers, decorated later by the close-range dressing:
  // centre (x, y, z), outward normal (nx, nz), size w x h. kind: 'box' | 'pole' | 'wall'
  spot(x, y, z, nx, nz, w, h, kind = 'box') {
    if (this.liftFn) y += this.liftFn(x, y, z);
    this.spots.push({ x, y, z, nx, nz, w, h, kind });
  }
  box(x0, y0, z0, x1, y1, z1, mat = 0) {
    if (x1 - x0 < 1e-3 || z1 - z0 < 1e-3) return;
    if (this.liftFn) { const [lo, hi] = this._lr(x0, y0, z0, x1, y1, z1); y0 += lo; y1 += hi; }
    this.cols.push({ t: 0, x0, y0, z0, x1, y1, z1, m: mat });
  }
  // th: solid thickness below the sloped surface (0 / omitted = a solid wedge down to min(y0, y1))
  ramp(x0, y0, z0, x1, y1, z1, dir, mat = 0, th = 0) {
    if (this.liftFn) {
      // y0 at the low end (dir 0: +x rises, 1: -x, 2: +z, 3: -z), y1 at the high end
      const f = this.liftFn, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      const lo = dir === 0 ? [x0, mz] : dir === 1 ? [x1, mz] : dir === 2 ? [mx, z0] : [mx, z1];
      const hi = dir === 0 ? [x1, mz] : dir === 1 ? [x0, mz] : dir === 2 ? [mx, z1] : [mx, z0];
      y0 += f(lo[0], y0, lo[1]); y1 += f(hi[0], y1, hi[1]);
    }
    this.cols.push({ t: 1, x0, y0, z0, x1, y1, z1, d: dir, m: mat, th });
  }
  seg(ax, az, bx, bz, y0, y1, r = 0.15, mat = 0) {
    if (this.liftFn) {
      const f = this.liftFn, a0 = f(ax, y0, az), b0 = f(bx, y0, bz), a1 = f(ax, y1, az), b1 = f(bx, y1, bz);
      y0 += Math.min(a0, b0); y1 += Math.max(a1, b1, Math.min(a0, b0));
    }
    this.cols.push({ t: 2, ax, az, bx, bz, x0: Math.min(ax, bx) - r, x1: Math.max(ax, bx) + r, z0: Math.min(az, bz) - r, z1: Math.max(az, bz) + r, y0, y1, r, m: mat });
  }
  // A light source: shows as point light when near + ground pool + halo
  light(x, y, z, color, inten, range, thr, o = {}) {
    const c = typeof color === 'string' ? lin(color) : color;
    this.lights.push({ x, y: this.liftFn ? y + this.liftFn(x, y, z) : y, z, r: c.r, g: c.g, b: c.b, i: inten, range, thr, always: !!o.always });
    const groundY = o.groundY !== undefined ? o.groundY : 0.16;
    if (o.pool !== 0) {
      const rad = o.pool || range * 0.55;
      this.gb.pool(x + (o.px || 0), groundY + 0.02, z + (o.pz || 0), rad, c, (o.poolI || 0.3) * Math.min(1.6, inten / 3), thr, !!o.always, o.sx || 1, o.sz || 1);
    }
    if (o.halo !== 0) this.gb.halo(x, y, z, o.halo || 0.6, c, o.haloI || 0.7, thr, !!o.always);
  }
}
