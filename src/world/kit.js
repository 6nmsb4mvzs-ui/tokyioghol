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
    // Pools on the ground drape over it when these are set (see groundPool): groundFn(x, z, o)
    // is the height of the surface there (NaN: no pool, e.g. over water) and puts the part
    // of it that is a kerb's step up into o.k; blockFn(x, z) is true where none may be
    // drawn (inside a building's ground floor).
    this.groundFn = null;
    this.blockFn = null;
  }
  get empty() { return this.n === 0; }
  _v(x, y, z, u, v, r, g, b, a0, a1, a2, a3) {
    if (this.liftFn) y += this.liftFn(x, y, z);
    return this._raw(x, y, z, u, v, r, g, b, a0, a1, a2, a3);
  }
  _raw(x, y, z, u, v, r, g, b, a0, a1, a2, a3) {
    this.pos.push(x, y, z); this.uv.push(u, v); this.col.push(r, g, b); this.glow.push(a0, a1, a2, a3);
    return this.n++;
  }
  // A horizontal pool draped over the ground (groundFn): a grid of cells that follows the
  // slopes under it. A kerb (groundFn's o.k: how much of the height is a kerb's step up)
  // lifts the light over the road beside it, so it ramps up onto the pavement instead of
  // dipping under the kerb stones. A cell across a step (a retaining wall, a pad edge) keeps
  // to the lower side, tucked under the higher surface, so the light runs up to the wall
  // rather than hanging in the air between the two. Cells over water or in a building are
  // left out; even ground stays one quad.
  groundPool(x, z, rad, color, inten, thr, always = false, sx = 1, sz = 1) {
    const f = this.groundFn, blk = this.blockFn, k = always ? 2 : 0, o = { k: 0 };
    const UP = 0.03, STEP = 0.35, rx = rad * sx, rz = rad * sz;
    const cell = Math.max(0.85, Math.max(rx, rz) / 5.5);
    const nx = Math.min(16, Math.max(1, Math.ceil(2 * rx / cell))), nz = Math.min(16, Math.max(1, Math.ceil(2 * rz / cell)));
    const W = nx + 1, N = W * (nz + 1), X = (i) => x - rx + 2 * rx * i / nx, Z = (j) => z + rz - 2 * rz * j / nz;
    // the cells with some of the disc in them (outside it the shader discards anyway), and
    // the grid points they need (plus the outer corners, for the single quad)
    const live = new Uint8Array(nx * nz), need = new Uint8Array(N);
    for (let j = 0; j < nz; j++) {
      const v0 = j / nz * 2 - 1, v1 = (j + 1) / nz * 2 - 1, dv = v0 > 0 ? v0 : v1 < 0 ? v1 : 0;
      for (let i = 0; i < nx; i++) {
        const u0 = i / nx * 2 - 1, u1 = (i + 1) / nx * 2 - 1, du = u0 > 0 ? u0 : u1 < 0 ? u1 : 0;
        if (du * du + dv * dv >= 1) continue;
        live[j * nx + i] = 1;
        need[j * W + i] = need[j * W + i + 1] = need[(j + 1) * W + i] = need[(j + 1) * W + i + 1] = 1;
      }
    }
    need[0] = need[nx] = need[nz * W] = need[nz * W + nx] = 1;
    // H: the surface, S: the same without kerbs (smooth across them), K: the kerb part
    const H = new Float64Array(N), S = new Float64Array(N), K = new Float64Array(N);
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const q = j * W + i;
      if (!need[q]) continue;
      o.k = 0; H[q] = f(X(i), Z(j), o); K[q] = o.k; S[q] = H[q] - o.k;
    }
    const cr = color.r, cg = color.g, cb = color.b;
    const h00 = H[0], h10 = H[nx], h01 = H[nz * W], h11 = H[nz * W + nx];
    // flat (or one even slope) and nothing in the way: a single quad
    let plain = true;
    for (let j = 0; j <= nz && plain; j++) for (let i = 0; i <= nx; i++) {
      if (!need[j * W + i]) continue;
      const u = i / nx, v = j / nz, h = H[j * W + i];
      const b = (h00 * (1 - u) + h10 * u) * (1 - v) + (h01 * (1 - u) + h11 * u) * v;
      if (!(Math.abs(h - b) < 0.02)) { plain = false; break; }
    }
    if (plain && blk) for (let j = 0; j < nz && plain; j++) for (let i = 0; i < nx; i++) if (live[j * nx + i] && blk((X(i) + X(i + 1)) / 2, (Z(j) + Z(j + 1)) / 2)) { plain = false; break; }
    if (plain) {
      const a = this._raw(x - rx, h00 + UP, z + rz, 0, 0, cr, cg, cb, inten, thr, k, 0);
      this._raw(x + rx, h10 + UP, z + rz, 1, 0, cr, cg, cb, inten, thr, k, 0);
      this._raw(x + rx, h11 + UP, z - rz, 1, 1, cr, cg, cb, inten, thr, k, 0);
      this._raw(x - rx, h01 + UP, z - rz, 0, 1, cr, cg, cb, inten, thr, k, 0);
      this.idx.push(a, a + 1, a + 2, a, a + 2, a + 3);
      return;
    }
    // where the light lies: the smooth surface, plus the highest kerb at or next to the point
    // (a cell across a kerb lies on the kerb top, the road cell beside it ramps down)
    const Y = new Float64Array(N);
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      if (!need[j * W + i]) continue;
      let km = 0;
      for (let b = Math.max(0, j - 1); b <= Math.min(nz, j + 1); b++) for (let a = Math.max(0, i - 1); a <= Math.min(nx, i + 1); a++) {
        const q = b * W + a;
        if (need[q] && K[q] > km && Math.abs(S[q] - S[j * W + i]) < STEP) km = K[q];
      }
      Y[j * W + i] = S[j * W + i] + km + UP;
    }
    const at = new Int32Array(N).fill(-1);
    const vert = (i, j) => {
      const q = j * W + i;
      if (at[q] < 0) at[q] = this._raw(X(i), Y[q], Z(j), i / nx, j / nz, cr, cg, cb, inten, thr, k, 0);
      return at[q];
    };
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        if (!live[j * nx + i]) continue;
        const qa = j * W + i, qb = qa + 1, qc = qa + W + 1, qd = qa + W;
        const lo = Math.min(S[qa], S[qb], S[qc], S[qd]), hi = Math.max(S[qa], S[qb], S[qc], S[qd]);
        if (!(hi - lo < 50)) continue;   // NaN: water
        if (blk && blk((X(i) + X(i + 1)) / 2, (Z(j) + Z(j + 1)) / 2)) continue;
        // a steep slope and a step both spread a cell's corners: on a slope the middle lies
        // near the corners' mean, at a step it sits on one side of the drop
        let gap = 0, cut = 0;
        if (hi - lo > STEP) {
          o.k = 0;
          const sm = f((X(i) + X(i + 1)) / 2, (Z(j) + Z(j + 1)) / 2, o) - o.k;
          if (!(Math.abs(sm - (S[qa] + S[qb] + S[qc] + S[qd]) / 4) < 0.085)) {
            // split the corners at the widest gap between their heights
            const hs = [Y[qa], Y[qb], Y[qc], Y[qd]].sort((p, q) => p - q);
            for (let q = 0; q < 3; q++) if (hs[q + 1] - hs[q] > gap) { gap = hs[q + 1] - hs[q]; cut = hs[q]; }
          }
        }
        if (gap < 0.25) {
          const a = vert(i, j), b = vert(i + 1, j), c = vert(i + 1, j + 1), d = vert(i, j + 1);
          this.idx.push(a, b, c, a, c, d);
          continue;
        }
        // a step: a cell of its own on the lower side, its high corners tucked under the top
        const a = this.n;
        for (const [ii, jj] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]) this._raw(X(ii), Math.min(Y[jj * W + ii], cut), Z(jj), ii / nx, jj / nz, cr, cg, cb, inten, thr, k, 0);
        this.idx.push(a, a + 1, a + 2, a, a + 2, a + 3);
      }
    }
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
    // (props handed only the builder find their colliders' home through it)
    mb.ctx = this;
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
  // run cb with another lift, then put the current one (and its options) back
  withLift(fn, cb) {
    const f0 = this.liftFn, o0 = { tess: this.mb.liftTess, top: this.mb.liftTop };
    this.setLift(fn);
    try { return cb(); } finally { this.setLift(f0, o0); }
  }
  // things fixed to the front of a building, seen as one with the wall behind them: all at the
  // height of its frame F (out over a sloping street the lift would let them sink one by one)
  onWall(F, cb) {
    if (!this.liftFn) return cb();
    const k = this.liftFn(F.ox, F.oy, F.oz);
    return this.withLift(() => k, cb);
  }
  // something that stands as a whole on the walkable surface, over a footprint about (x, z)
  standAt(x, z, r, cb) {
    if (!this.walkY) return cb();
    const k = Math.min(this.walkY(x, z), this.walkY(x - r, z - r), this.walkY(x + r, z - r), this.walkY(x + r, z + r), this.walkY(x - r, z + r));
    return this.withLift(() => k, cb);
  }
  // May a thing of radius r stand at (x, z)? Not on a stair street, and in a narrow alley only
  // where a person still gets past it and whatever else stands there already (0.78 m).
  room(x, z, r = 0.4) {
    // (nor in front of a door or on the steps up to one: world.js loadJob)
    const q = Math.min(r, 0.5);
    for (const c of this.clear || []) if (x + q > c[0] && x - q < c[2] && z + q > c[1] && z - q < c[3]) return false;
    return this.roomFor(x - r, z - r, x + r, z + r);
  }
  keepFree(q) { if (this.clear) this.clear.push([Math.min(q[0], q[2]), Math.min(q[1], q[3]), Math.max(q[0], q[2]), Math.max(q[1], q[3])]); }
  roomFor(x0, z0, x1, z1) {
    const city = this.city, T = city && city.terrain, x = (x0 + x1) / 2, z = (z0 + z1) / 2, rx = (x1 - x0) / 2, rz = (z1 - z0) / 2;
    if (!T || !T.find) return true;
    if (rx < 1 && rz < 1 && city.onStair(x, z, Math.min(rx, rz, 0.5))) return false;
    let o = T.find(x, z);
    if (!o || o.kindT !== 1) for (const [dx, dz] of [[rx, 0], [-rx, 0], [0, rz], [0, -rz]]) { const q = T.find(x + dx, z + dz); if (q && q.kindT === 1) { o = q; break; } }
    if (!o || o.kindT !== 1 || !o.road || o.road.w > 3.4) return true;
    const X = o.road.axis === 'x', c = o.road.c, hw = o.road.w / 2, a0 = (X ? x0 : z0) - 0.45, a1 = (X ? x1 : z1) + 0.45;
    const g0 = T.groundY(X ? a0 : c, X ? c : a0), g1 = T.groundY(X ? a1 : c, X ? c : a1), glo = Math.min(g0, g1), ghi = Math.max(g0, g1);
    const iv = [[(X ? z0 : x0) - c, (X ? z1 : x1) - c]];
    // (the stoops up to doors along the alley, built or not yet: world.js loadJob)
    for (const q of this.stoops || []) {
      if (X ? q.x1 < a0 || q.x0 > a1 : q.z1 < a0 || q.z0 > a1) continue;
      const o0 = (X ? q.z0 : q.x0) - c, o1 = (X ? q.z1 : q.x1) - c;
      if (o1 > -hw && o0 < hw) iv.push([o0, o1]);
    }
    for (const q of this.cols) {
      if (q.t === 1 || q.y1 <= glo + 0.5 || q.y0 >= ghi + 1.6) continue;
      const l0 = X ? q.x0 : q.z0, l1 = X ? q.x1 : q.z1;
      if (l1 < a0 || l0 > a1) continue;
      const o0 = (X ? q.z0 : q.x0) - c, o1 = (X ? q.z1 : q.x1) - c;
      if (o1 < -hw || o0 > hw) continue;
      iv.push([o0, o1]);
    }
    iv.sort((p, q) => p[0] - q[0]);
    let at = -hw, gap = 0;
    for (const [p, q] of iv) { gap = Math.max(gap, Math.min(p, hw) - at); at = Math.max(at, q); }
    return Math.max(gap, hw - at) >= 0.78;
  }
  // props that stand on the walkable surface (a kerb over a block's or a pad's lift base)
  stand(cb) { return this.walkLift ? this.withLift(this.walkLift, cb) : cb(); }
  // lift range of a footprint: [min at y0, max at y1] over its corners and centre
  _lr(x0, y0, z0, x1, y1, z1) {
    const f = this.liftFn;
    let lo = Infinity, hi = -Infinity;
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [(x0 + x1) / 2, (z0 + z1) / 2]]) {
      const a = f(x, y0, z), b = f(x, y1, z);
      if (a < lo) lo = a;
      if (b > hi) hi = b;
    }
    // (a small thing stands as a whole where its middle does, also at the edge of a raised plot:
    // not stretched into a pillar from the street up to there)
    if (hi - lo > 0.4 && x1 - x0 < 1.7 && z1 - z0 < 1.7) lo = hi = f((x0 + x1) / 2, y0, (z0 + z1) / 2);
    return [lo, Math.max(lo, hi)];
  }
  // is the ground under a rectangle level, to within tol?
  level(r, tol = 0.25) {
    const f = this.liftFn;
    if (!f) return true;
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i <= 4; i++) for (const z of [r.z0, (r.z0 + r.z1) / 2, r.z1]) { const y = f(r.x0 + ((r.x1 - r.x0) * i) / 4, 0, z); if (y < lo) lo = y; if (y > hi) hi = y; }
    return hi - lo <= tol;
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
  // the footprint of a thing 2 hw wide and 2 hd deep turned by yaw about (x, z): a box where it
  // stands (nearly) along the axes, else a capsule along its longer side
  turned(x, z, yaw, hw, hd, y0, y1, mat = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw), ac = Math.abs(c), as = Math.abs(s);
    if (Math.min(ac, as) < 0.26) {
      const [ex, ez] = ac > as ? [hw, hd] : [hd, hw];
      return this.box(x - ex, y0, z - ez, x + ex, y1, z + ez, mat);
    }
    const r = Math.min(hw, hd), l = Math.max(hw, hd) - r, [ux, uz] = hw >= hd ? [c, -s] : [s, c];
    this.seg(x - ux * l, z - uz * l, x + ux * l, z + uz * l, y0, y1, r, mat);
  }
  seg(ax, az, bx, bz, y0, y1, r = 0.15, mat = 0) {
    if (this.liftFn) {
      const f = this.liftFn, a0 = f(ax, y0, az), b0 = f(bx, y0, bz), a1 = f(ax, y1, az), b1 = f(bx, y1, bz);
      if (Math.abs(a0 - b0) > 0.4 && Math.hypot(bx - ax, bz - az) < 2.4) { const k = f((ax + bx) / 2, y0, (az + bz) / 2); y0 += k; y1 += k; }
      else { y0 += Math.min(a0, b0); y1 += Math.max(a1, b1, Math.min(a0, b0)); }
    }
    const c = { t: 2, ax, az, bx, bz, x0: Math.min(ax, bx) - r, x1: Math.max(ax, bx) + r, z0: Math.min(az, bz) - r, z1: Math.max(az, bz) + r, y0, y1, r, m: mat };
    this.cols.push(c);
    return c;
  }
  // A light source: shows as point light when near + ground pool + halo
  light(x, y, z, color, inten, range, thr, o = {}) {
    const c = typeof color === 'string' ? lin(color) : color;
    this.lights.push({ x, y: this.liftFn ? y + this.liftFn(x, y, z) : y, z, r: c.r, g: c.g, b: c.b, i: inten, k: o.gain || 1, range, thr, always: !!o.always });
    const groundY = o.groundY !== undefined ? o.groundY : 0.16;
    if (o.pool !== 0) {
      const rad = o.pool || range * 0.55, pi = (o.poolI || 0.3) * Math.min(1.6, inten / 3);
      // (worn paving throws a loud colour back as little more than a tinge of it)
      const c0 = c, l = 0.3 * c0.r + 0.5 * c0.g + 0.2 * c0.b, hi = Math.max(c0.r, c0.g, c0.b), k = hi > 0 ? 0.62 * (1 - Math.min(c0.r, c0.g, c0.b) / hi) : 0, P = { r: c0.r + (l * 1.06 - c0.r) * k, g: c0.g + (l - c0.g) * k, b: c0.b + (l * 0.8 - c0.b) * k };
      // a pool on the ground drapes over it where the builder knows the terrain; one on a
      // floor, deck or platform (groundY well above the ground) stays a flat quad
      if (this.gb.groundFn && groundY < 0.25) this.gb.groundPool(x + (o.px || 0), z + (o.pz || 0), rad, P, pi, thr, !!o.always, o.sx || 1, o.sz || 1);
      else this.gb.pool(x + (o.px || 0), groundY + 0.02, z + (o.pz || 0), rad, P, pi, thr, !!o.always, o.sx || 1, o.sz || 1);
    }
    if (o.halo !== 0) this.gb.halo(x, y, z, o.halo || 0.6, c, o.haloI || 0.7, thr, !!o.always);
  }
}
