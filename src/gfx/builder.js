// Fast mesh accumulator. All static city geometry is emitted through this.
// Vertex format: position, normal, uv, color (u8x4), aData = (layer, emissive, flags, occ/threshold)
// A non-emissive vertex that was lifted onto the terrain keeps the ground height it was
// lifted by in aData.y, as -(10 + height), so the shader's weathering (rising damp at the
// foot of walls) stays at the foot of the wall wherever the ground is.
import * as THREE from 'three';
import { LAYER_META } from './textures.js';

export const F_GROUND = 1;     // wettable, reflective ground
export const F_RIVERCUT = 2;   // discard over water and the shore band (geography cut texture)
export const F_ALWAYS = 4;     // emissive stays on day and night
export const F_GLASS = 8;      // extra glossy
export const F_SWAY = 16;      // foliage: sways in the wind
export const F_NOFADE = 32;
export const F_ROADCUT = 64;   // discard on the carriageway of a curved road
export const F_WALKCUT = 128;  // discard on a curved road and its pavements
export const F_BASECUT = 256;  // discard where the street grid covers the ground (land base)
export const F_CUTOUT = 512;
export const F_FLAP = 1024;    // with a flex weight: flaps away from its surface (loose posters)
export const F_PLUG = 2048;    // a wall an interior can open up (discarded inside the active hole boxes)
// Flex weight 0..1 (MeshBuilder.flex / flexFn), stored as 4 bits from bit 12 of the flags:
// a vertex with a weight moves in the wind by that much (cables mid-span, banner tails,
// lanterns, the free corners of a poster); weight 0 keeps the plain foliage sway.   // see-through where the texture is dark (chain-link, mesh)

const LIFT_BED = -3.6;   // the lift fades out from just below street level down to the sea bed
const LIFT_SKIN = -0.6;  // (ground drawn a hair under street level is lifted in full)
const LIFT_TOL = 0.025;  // ground tessellation tolerance (m)
const LIFT_SEG = 12;     // and the longest piece it leaves (m)

// softBox topology. Faces 0..5 = N E S W top bottom, corners as bits x y z.
const SOFT_ID = new Int32Array(48);
const SOFT_N = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
const SOFT_FACES = [], SOFT_EDGES = [], SOFT_CORNERS = [];
{
  const P = (c) => [c & 1 ? 1 : -1, c & 2 ? 1 : -1, c & 4 ? 1 : -1];
  const on = (f, c) => { const p = P(c), n = SOFT_N[f]; return p[0] * n[0] + p[1] * n[1] + p[2] * n[2] > 0; };
  const turn = (a, b, c, n) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; return (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2]; };
  // face corners in counter-clockwise order seen from outside
  for (let f = 0; f < 6; f++) {
    const cs = [0, 1, 2, 3, 4, 5, 6, 7].filter((c) => on(f, c));
    let q = [cs[0], cs[1], cs[3], cs[2]];
    if (turn(P(q[0]), P(q[1]), P(q[2]), SOFT_N[f]) < 0) q = q.reverse();
    SOFT_FACES.push([f, ...q]);
  }
  for (let f = 0; f < 6; f++) for (let g = f + 1; g < 6; g++) {
    const cs = [0, 1, 2, 3, 4, 5, 6, 7].filter((c) => on(f, c) && on(g, c));
    if (cs.length !== 2) continue;
    // the bevel's quad (f: c0 c1, g: c1 c0) must face outward: test with the faces inset
    const at = (h, c) => { const p = P(c), n = SOFT_N[h]; return p.map((v, i) => (n[i] ? v : cs.length && (SOFT_N[h === f ? g : f][i]) ? v * 0.5 : v)); };
    const n = SOFT_N[f].map((v, i) => v + SOFT_N[g][i]);
    const [c0, c1] = turn(at(f, cs[0]), at(f, cs[1]), at(g, cs[1]), n) > 0 ? cs : [cs[1], cs[0]];
    SOFT_EDGES.push([f, g, c0, c1]);
  }
  for (let c = 0; c < 8; c++) {
    let q = [0, 1, 2, 3, 4, 5].filter((f) => on(f, c));
    const at = (f) => P(c).map((v, i) => (SOFT_N[f][i] ? v : v * 0.5));
    if (turn(at(q[0]), at(q[1]), at(q[2]), P(c)) < 0) q = [q[0], q[2], q[1]];
    SOFT_CORNERS.push([...q, c]);
  }
}

export class MeshBuilder {
  constructor(cap = 4096) {
    this.cap = cap;
    this.icap = cap * 2;
    this.n = 0;
    this.ni = 0;
    this.pos = new Float32Array(cap * 3);
    this.nrm = new Float32Array(cap * 3);
    this.uv = new Float32Array(cap * 2);
    this.col = new Uint8Array(cap * 4);
    this.dat = new Float32Array(cap * 4);
    this.idx = new Uint32Array(this.icap);
    this.ox = 0; this.oy = 0; this.oz = 0; this.c = 1; this.s = 0;
    this.cr = 255; this.cg = 255; this.cb = 255; this.ca = 255;
    this.layer = 0; this.emis = 0; this.flags = 0; this.occ = 0;
    // terrain lift (see setLift)
    this.liftFn = null; this.liftTess = false; this.liftTop = 0; this.anch = false; this.anchDy = 0;
    // ground reference for geometry drawn at absolute heights (no lift): fn(x, z) -> height
    this.groundRef = null;
    // wind flex: a constant weight, or fn(x, y, z) of the local position before the transform
    this.flex = 0; this.flexFn = null;
    // flags OR-ed into every vertex (F_PLUG on the shells of accessible buildings)
    this.orFlags = 0;
    // edge radius of every box() (0: sharp). The interiors set it for furniture and fittings.
    this.soft = 0;
  }

  // Terrain: from now on every vertex is raised by fn(x, y, z) (world position before the
  // lift), faded out below street level toward the sea bed (sea walls keep their foot) and,
  // with o.top, toward that height (viaduct piers stand on the ground, decks stay put).
  // Objects placed with at() move rigidly with the value at their origin, blending into the
  // per-vertex value beyond 1.5-4 m from it (so walls and fences follow the ground). With
  // o.tess, quads drawn at the reset origin are subdivided where the ground bends, and
  // upward faces tilt their normals with the slope.
  setLift(fn, o = {}) {
    this.liftFn = fn; this.liftTess = !!o.tess; this.liftTop = o.top || 0;
    this.anch = false;
    if (fn && (this.ox !== 0 || this.oz !== 0)) { this.anch = true; this.anchDy = fn(this.ox, this.oy, this.oz); }
    return this;
  }
  _lift(px, py, pz) {
    let dy;
    if (this.anch) {
      dy = this.anchDy;
      const dx = px - this.ox, dz = pz - this.oz, d2 = dx * dx + dz * dz;
      if (d2 > 2.25) {
        const d = Math.sqrt(d2), t = d >= 4 ? 1 : (d - 1.5) / 2.5, w = t * t * (3 - 2 * t);
        dy += (this.liftFn(px, py, pz) - dy) * w;
      }
    } else dy = this.liftFn(px, py, pz);
    if (py < LIFT_SKIN) dy *= py <= LIFT_BED ? 0 : 1 - (py - LIFT_SKIN) / (LIFT_BED - LIFT_SKIN);
    if (this.liftTop) dy *= py >= this.liftTop ? 0 : 1 - py / this.liftTop;
    return dy;
  }

  // scratch arrays handed on from one short-lived builder to the next (toGeometry copies what it
  // needs): a room's worth of them is tens of megabytes, too much to throw away each time
  give() { return this.cap > 600000 ? null : { cap: this.cap, icap: this.icap, pos: this.pos, nrm: this.nrm, uv: this.uv, col: this.col, dat: this.dat, idx: this.idx }; }
  adopt(a) { if (a) Object.assign(this, a); return this; }

  get empty() { return this.ni === 0; }

  grow(nv, ni) {
    if (this.n + nv > this.cap) {
      let c = this.cap * 2;
      while (this.n + nv > c) c *= 2;
      const g = (a, k, T) => { const b = new T(c * k); b.set(a); return b; };
      this.pos = g(this.pos, 3, Float32Array);
      this.nrm = g(this.nrm, 3, Float32Array);
      this.uv = g(this.uv, 2, Float32Array);
      this.col = g(this.col, 4, Uint8Array);
      this.dat = g(this.dat, 4, Float32Array);
      this.cap = c;
    }
    if (this.ni + ni > this.icap) {
      let c = this.icap * 2;
      while (this.ni + ni > c) c *= 2;
      const b = new Uint32Array(c); b.set(this.idx); this.idx = b; this.icap = c;
    }
  }

  // --- state
  at(ox, oy, oz, yaw = 0) {
    this.ox = ox; this.oy = oy; this.oz = oz; this.c = Math.cos(yaw); this.s = Math.sin(yaw);
    if (this.liftFn) { this.anch = ox !== 0 || oz !== 0; if (this.anch) this.anchDy = this.liftFn(ox, oy, oz); }
    return this;
  }
  reset() { return this.at(0, 0, 0, 0); }
  rgb(r, g, b) { this.cr = clampByte(r * 255); this.cg = clampByte(g * 255); this.cb = clampByte(b * 255); return this; }
  // sRGB hex colour -> linear vertex colour
  hex(h) {
    if (typeof h === 'string') h = parseInt(h.slice(1), 16);
    this.cr = S2L[(h >> 16) & 255]; this.cg = S2L[(h >> 8) & 255]; this.cb = S2L[h & 255]; return this;
  }
  white() { this.cr = this.cg = this.cb = 255; return this; }
  // vertex alpha (glass panes: clear, tinted or frosted)
  alpha(a) { this.ca = clampByte(a * 255); return this; }
  mat(layer, emis = 0, flags = 0, occ = 0) { this.layer = layer; this.emis = emis; this.flags = flags; this.occ = occ; return this; }

  // --- low level
  vert(x, y, z, nx, ny, nz, u, v) {
    const i = this.n++;
    const c = this.c, s = this.s;
    const i3 = i * 3;
    const px = this.ox + x * c + z * s, pz = this.oz - x * s + z * c;
    let py = this.oy + y;
    let wx = nx * c + nz * s, wy = ny, wz = -nx * s + nz * c;
    let gref = 0;
    if (this.liftFn) {
      const dy = this._lift(px, py, pz);
      gref = dy;
      if (this.liftTess && !this.anch && wy > 0.5) {
        // tilt upward normals with the ground
        const e = 0.5, f = this.liftFn, h0 = f(px, py, pz);
        const gx = (f(px + e, py, pz) - h0) / e, gz = (f(px, py, pz + e) - h0) / e;
        wx -= gx * wy; wz -= gz * wy;
        const l = Math.hypot(wx, wy, wz) || 1;
        wx /= l; wy /= l; wz /= l;
      }
      py += dy;
    } else if (this.groundRef) gref = this.groundRef(px, pz);
    this.pos[i3] = px;
    this.pos[i3 + 1] = py;
    this.pos[i3 + 2] = pz;
    this.nrm[i3] = wx;
    this.nrm[i3 + 1] = wy;
    this.nrm[i3 + 2] = wz;
    this.uv[i * 2] = u;
    this.uv[i * 2 + 1] = v;
    const i4 = i * 4;
    this.col[i4] = this.cr; this.col[i4 + 1] = this.cg; this.col[i4 + 2] = this.cb; this.col[i4 + 3] = this.ca;
    let fl = this.flags | this.orFlags;
    const fx = this.flexFn ? this.flexFn(x, y, z) : this.flex;
    if (fx > 0) { const q = Math.min(15, Math.round(fx * 15)); if (q) fl = (fl | F_SWAY) + q * 4096; }
    this.dat[i4] = this.layer; this.dat[i4 + 2] = fl; this.dat[i4 + 3] = this.occ;
    this.dat[i4 + 1] = this.emis > 0 || gref === 0 ? this.emis : -10 - Math.max(-9, gref);
    return i;
  }
  tri(a, b, c) { const k = this.ni; this.idx[k] = a; this.idx[k + 1] = b; this.idx[k + 2] = c; this.ni += 3; }

  // Quad from 4 points (counter-clockwise seen from the front). uv: [u0,v0,u1,v1]
  quad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
    if (this.liftTess && this.liftFn && !this.anch && this._tess(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, u0, v0, u1, v1)) return this;
    this.grow(4, 6);
    let ux = bx - ax, uy = by - ay, uz = bz - az;
    let vx = dx - ax, vy = dy - ay, vz = dz - az;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    const i = this.vert(ax, ay, az, nx, ny, nz, u0, v0);
    this.vert(bx, by, bz, nx, ny, nz, u1, v0);
    this.vert(cx, cy, cz, nx, ny, nz, u1, v1);
    this.vert(dx, dy, dz, nx, ny, nz, u0, v1);
    this.tri(i, i + 1, i + 2);
    this.tri(i, i + 2, i + 3);
    return this;
  }

  // Split a quad where the lift bends between its corners (more than LIFT_TOL off the
  // bilinear blend of the corner values). Returns true when it drew the pieces itself.
  _tess(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, u0, v0, u1, v1) {
    if ((this._td || 0) > 10) return false;
    const c = this.c, s = this.s, ox = this.ox, oz = this.oz, f = this.liftFn;
    const W = (x, y, z) => f(ox + x * c + z * s, this.oy + y, oz - x * s + z * c);
    const fa = W(ax, ay, az), fb = W(bx, by, bz), fc = W(cx, cy, cz), fd = W(dx, dy, dz);
    const lu = Math.hypot(bx - ax, bz - az, by - ay) + Math.hypot(cx - dx, cz - dz, cy - dy);
    const lv = Math.hypot(dx - ax, dz - az, dy - ay) + Math.hypot(cx - bx, cz - bz, cy - by);
    const eu = lu > 1.2 ? Math.max(Math.abs(W((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2) - (fa + fb) / 2), Math.abs(W((dx + cx) / 2, (dy + cy) / 2, (dz + cz) / 2) - (fd + fc) / 2)) : 0;
    const ev = lv > 1.2 ? Math.max(Math.abs(W((ax + dx) / 2, (ay + dy) / 2, (az + dz) / 2) - (fa + fd) / 2), Math.abs(W((bx + cx) / 2, (by + cy) / 2, (bz + cz) / 2) - (fb + fc) / 2)) : 0;
    const ec = lu > 1.2 || lv > 1.2 ? Math.abs(W((ax + bx + cx + dx) / 4, (ay + by + cy + dy) / 4, (az + bz + cz + dz) / 4) - (fa + fb + fc + fd) / 4) : 0;
    // pieces longer than LIFT_SEG are split whatever their midpoints say: a long strip can
    // be straight at its midpoints and still sag over a bump between them
    const su = lu > 2 * LIFT_SEG || eu > LIFT_TOL || (ec > LIFT_TOL && lu >= lv), sv = lv > 2 * LIFT_SEG || ev > LIFT_TOL || (ec > LIFT_TOL && lv > lu);
    if (!su && !sv) return false;
    this._td = (this._td || 0) + 1;
    const L = (p, q, t) => p + (q - p) * t;
    if (su && sv) {
      const mx = (ax + bx + cx + dx) / 4, my = (ay + by + cy + dy) / 4, mz = (az + bz + cz + dz) / 4;
      const abx = (ax + bx) / 2, aby = (ay + by) / 2, abz = (az + bz) / 2, dcx = (dx + cx) / 2, dcy = (dy + cy) / 2, dcz = (dz + cz) / 2;
      const adx = (ax + dx) / 2, ady = (ay + dy) / 2, adz = (az + dz) / 2, bcx = (bx + cx) / 2, bcy = (by + cy) / 2, bcz = (bz + cz) / 2;
      const um = (u0 + u1) / 2, vm = (v0 + v1) / 2;
      this.quad(ax, ay, az, abx, aby, abz, mx, my, mz, adx, ady, adz, u0, v0, um, vm);
      this.quad(abx, aby, abz, bx, by, bz, bcx, bcy, bcz, mx, my, mz, um, v0, u1, vm);
      this.quad(mx, my, mz, bcx, bcy, bcz, cx, cy, cz, dcx, dcy, dcz, um, vm, u1, v1);
      this.quad(adx, ady, adz, mx, my, mz, dcx, dcy, dcz, dx, dy, dz, u0, vm, um, v1);
    } else if (su) {
      const um = (u0 + u1) / 2;
      const abx = L(ax, bx, 0.5), aby = L(ay, by, 0.5), abz = L(az, bz, 0.5), dcx = L(dx, cx, 0.5), dcy = L(dy, cy, 0.5), dcz = L(dz, cz, 0.5);
      this.quad(ax, ay, az, abx, aby, abz, dcx, dcy, dcz, dx, dy, dz, u0, v0, um, v1);
      this.quad(abx, aby, abz, bx, by, bz, cx, cy, cz, dcx, dcy, dcz, um, v0, u1, v1);
    } else {
      const vm = (v0 + v1) / 2;
      const adx = L(ax, dx, 0.5), ady = L(ay, dy, 0.5), adz = L(az, dz, 0.5), bcx = L(bx, cx, 0.5), bcy = L(by, cy, 0.5), bcz = L(bz, cz, 0.5);
      this.quad(ax, ay, az, bx, by, bz, bcx, bcy, bcz, adx, ady, adz, u0, v0, u1, vm);
      this.quad(adx, ady, adz, bcx, bcy, bcz, cx, cy, cz, dx, dy, dz, u0, vm, u1, v1);
    }
    this._td--;
    return true;
  }

  // Vertical wall from (x0,z0) to (x1,z1); outward normal = (-dz, 0, dx).
  wall(x0, z0, x1, z1, y0, y1, u0, v0, u1, v1) {
    this.quad(x0, y0, z0, x1, y0, z1, x1, y1, z1, x0, y1, z0, u0, v0, u1, v1);
    return this;
  }
  // Same but uv derived from world metres / tile size
  wallT(x0, z0, x1, z1, y0, y1, tu, tv, uoff = 0, voff = 0) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    this.wall(x0, z0, x1, z1, y0, y1, uoff / tu, (y0 + voff) / tv, (uoff + len) / tu, (y1 + voff) / tv);
    return this;
  }
  // Horizontal rectangle facing up (or down)
  flat(x0, z0, x1, z1, y, tile = 4, down = false) {
    const u0 = x0 / tile, u1 = x1 / tile, v0 = -z1 / tile, v1 = -z0 / tile;
    if (!down) this.quad(x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0, u0, v0, u1, v1);
    else this.quad(x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1, u0, v1, u1, v0);
    return this;
  }
  // flat with explicit unit uv (0..1) - used for decals/markings
  flatUV(x0, z0, x1, z1, y, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
    this.quad(x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0, u0, v0, u1, v1);
    return this;
  }

  // Axis-aligned box in local space. o: { tile, top, bottom, sides (bitmask NESW = 1,2,4,8), topLayer, sideLayer }
  // Without an explicit `bottom`, a box gets its underside when it starts AUTO_BOTTOM or more
  // above the builder's ground (origin height + y0): anything hanging overhead (canopies,
  // balconies, decks, lamp heads, signal heads, AC units) is seen from below, and an open
  // underside lets you look straight through it. Boxes standing on the ground stay open.
  box(x0, y0, z0, x1, y1, z1, o = null) {
    const tile = (o && o.tile) || defaultTile(this.layer);
    const sides = o && o.sides !== undefined ? o.sides : 15;
    const top = !o || o.top !== false;
    const bottom = o && o.bottom !== undefined ? o.bottom : MeshBuilder.autoBottom !== null && this.oy + Math.min(y0, y1) >= MeshBuilder.autoBottom;
    const L0 = this.layer;
    // furniture: rounded edges (see softBox)
    if (this.soft > 0 && !(o && (o.sideLayer !== undefined || o.topLayer !== undefined)) && x1 > x0 && y1 > y0 && z1 > z0) {
      const r = Math.min(this.soft, (x1 - x0) * 0.3, (y1 - y0) * 0.3, (z1 - z0) * 0.3);
      if (r > 0.0012) return this.softBox(x0, y0, z0, x1, y1, z1, r, sides | (top ? 16 : 0) | (bottom ? 32 : 0), tile, (o && o.topTile) || tile);
    }
    const sl = o && o.sideLayer !== undefined ? o.sideLayer : L0;
    const tl = o && o.topLayer !== undefined ? o.topLayer : L0;
    this.layer = sl;
    // north (z0) facing -z
    if (sides & 1) this.wallT(x1, z0, x0, z0, y0, y1, tile, tile, -x1);
    // east (x1) facing +x
    if (sides & 2) this.wallT(x1, z1, x1, z0, y0, y1, tile, tile, -z1);
    // south (z1) facing +z
    if (sides & 4) this.wallT(x0, z1, x1, z1, y0, y1, tile, tile, x0);
    // west (x0) facing -x
    if (sides & 8) this.wallT(x0, z0, x0, z1, y0, y1, tile, tile, z0);
    this.layer = tl;
    if (top) this.flat(x0, z0, x1, z1, y1, (o && o.topTile) || tile);
    if (bottom) this.flat(x0, z0, x1, z1, y0, tile, true);
    this.layer = L0;
    return this;
  }
  // ---------------------------------------------------------------- soft shapes (furniture)
  // A box whose visible edges are rounded off by r. Each face keeps its own four vertices (with
  // the face's normal) and the narrow bevels between them blend the normals, so an edge catches
  // the light like a sanded one for the same number of vertices as a plain box.
  // `mask`: drawn faces as bits N E S W top bottom (1 2 4 8 16 32).
  softBox(x0, y0, z0, x1, y1, z1, r, mask, tile, topTile) {
    this.grow(24, 132);
    const id = SOFT_ID, ins = (f, g) => ((mask >> f) & 1 && (mask >> g) & 1 ? r : 0);
    const L = this.layer;
    for (let f = 0; f < 6; f++) {
      if (!((mask >> f) & 1)) continue;
      const t = f === 4 ? topTile : tile;
      // insets of this face at x0 x1 y0 y1 z0 z1
      const ix0 = ins(f, 3), ix1 = ins(f, 1), iy0 = ins(f, 5), iy1 = ins(f, 4), iz0 = ins(f, 0), iz1 = ins(f, 2);
      const nx = f === 1 ? 1 : f === 3 ? -1 : 0, ny = f === 4 ? 1 : f === 5 ? -1 : 0, nz = f === 0 ? -1 : f === 2 ? 1 : 0;
      for (let c = 0; c < 8; c++) {
        const hx = c & 1, hy = c & 2, hz = c & 4;
        if ((f === 0 && hz) || (f === 2 && !hz) || (f === 1 && !hx) || (f === 3 && hx) || (f === 4 && !hy) || (f === 5 && hy)) continue;
        const x = f === 1 ? x1 : f === 3 ? x0 : hx ? x1 - ix1 : x0 + ix0;
        const y = f === 4 ? y1 : f === 5 ? y0 : hy ? y1 - iy1 : y0 + iy0;
        const z = f === 0 ? z0 : f === 2 ? z1 : hz ? z1 - iz1 : z0 + iz0;
        const u = f === 0 ? -x : f === 2 ? x : f === 1 ? -z : f === 3 ? z : x, v = f >= 4 ? -z : y;
        id[f * 8 + c] = this.vert(x, y, z, nx, ny, nz, u / t, v / t);
      }
    }
    for (const q of SOFT_FACES) if ((mask >> q[0]) & 1) { const k = q[0] * 8; this.tri(id[k + q[1]], id[k + q[2]], id[k + q[3]]); this.tri(id[k + q[1]], id[k + q[3]], id[k + q[4]]); }
    for (const e of SOFT_EDGES) {
      if (!((mask >> e[0]) & 1) || !((mask >> e[1]) & 1)) continue;
      const a = id[e[0] * 8 + e[2]], b = id[e[0] * 8 + e[3]], c = id[e[1] * 8 + e[3]], d = id[e[1] * 8 + e[2]];
      this.tri(a, b, c); this.tri(a, c, d);
    }
    for (const q of SOFT_CORNERS) if ((mask >> q[0]) & 1 && (mask >> q[1]) & 1 && (mask >> q[2]) & 1) this.tri(id[q[0] * 8 + q[3]], id[q[1] * 8 + q[3]], id[q[2] * 8 + q[3]]);
    this.layer = L;
    return this;
  }
  // A cushion: a box with edges of radius r all round (k steps) and faces that swell by `crown`
  // (top and bottom; `side` for the four sides). Smooth shaded.
  pad(x0, y0, z0, x1, y1, z1, r = 0.05, o = {}) {
    const k = o.k ?? 2, crown = o.crown ?? 0, side = o.side ?? 0;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hy = (y1 - y0) / 2, hz = (z1 - z0) / 2;
    r = Math.min(r, hx * 0.98, hy * 0.98, hz * 0.98);
    const tile = o.tile ?? defaultTile(this.layer);
    // (a swelling face gets a middle sample)
    const mids = crown || side ? [-1, 0, 1] : [-1, 1];
    // a face spanned by unit axes U, V with normal N; h* half sizes along them
    const face = (ux, uy, uz, vx, vy, vz, nx, ny, nz, hu, hv, hn, swell) => {
      const S = (h) => { const a = []; for (let i = 0; i < k; i++) a.push([-(h - r), -Math.sin((1 - i / k) * Math.PI / 4)]); for (const m of mids) a.push([m * (h - r), 0]); for (let i = k - 1; i >= 0; i--) a.push([h - r, Math.sin((1 - i / k) * Math.PI / 4)]); return a; };
      const A = S(hu), B = S(hv), na = A.length, nb = B.length;
      this.grow(na * nb, (na - 1) * (nb - 1) * 6);
      const base = this.n;
      for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) {
        const [pu, du] = A[i], [pv, dv] = B[j];
        // direction from the inner box: the cube-sphere point (du, dv, 1)
        const tu = du === 0 ? 0 : Math.tan(Math.asin(Math.min(0.7072, Math.abs(du)))) * Math.sign(du), tv = dv === 0 ? 0 : Math.tan(Math.asin(Math.min(0.7072, Math.abs(dv)))) * Math.sign(dv);
        const l = Math.hypot(tu, tv, 1), a = tu / l, b = tv / l, c = 1 / l;
        const su = hu > r ? pu / (hu - r + 1e-9) : 0, sv = hv > r ? pv / (hv - r + 1e-9) : 0;
        const w = swell * (1 - su * su) * (1 - sv * sv);
        const eu = pu + a * r, ev = pv + b * r, en = hn - r + c * r + w;
        // the swell tilts the normal a little
        const ga = a + (swell ? 2 * su * swell * (1 - sv * sv) / Math.max(0.05, hu) : 0), gb = b + (swell ? 2 * sv * swell * (1 - su * su) / Math.max(0.05, hv) : 0);
        const gl = Math.hypot(ga, gb, c), Nu = ga / gl, Nv = gb / gl, Nn = c / gl;
        this.vert(cx + ux * eu + vx * ev + nx * en, cy + uy * eu + vy * ev + ny * en, cz + uz * eu + vz * ev + nz * en,
          ux * Nu + vx * Nv + nx * Nn, uy * Nu + vy * Nv + ny * Nn, uz * Nu + vz * Nv + nz * Nn, (cx + cz + eu) / tile, (cy + ev) / tile);
      }
      for (let j = 0; j < nb - 1; j++) for (let i = 0; i < na - 1; i++) {
        const p = base + j * na + i;
        this.tri(p, p + 1, p + na + 1); this.tri(p, p + na + 1, p + na);
      }
    };
    face(1, 0, 0, 0, 0, -1, 0, 1, 0, hx, hz, hy, crown);          // top
    if (o.bottom !== false) face(1, 0, 0, 0, 0, 1, 0, -1, 0, hx, hz, hy, o.under ?? 0);
    face(1, 0, 0, 0, 1, 0, 0, 0, 1, hx, hy, hz, side);            // front (+z)
    face(-1, 0, 0, 0, 1, 0, 0, 0, -1, hx, hy, hz, side);          // back
    face(0, 0, -1, 0, 1, 0, 1, 0, 0, hz, hy, hx, side);           // +x
    face(0, 0, 1, 0, 1, 0, -1, 0, 0, hz, hy, hx, side);           // -x
    return this;
  }
  // A turned shape: profile [[radius, y], ...] from bottom to top round the axis (cx, cz). Two
  // equal points in a row make a hard edge. Smooth shaded; ends are closed when o.caps.
  // (this.half: only the side toward +z and a little round the corner, for things in a row on a shelf)
  lathe(cx, cy, cz, prof, seg = 14, o = {}) {
    const n = prof.length, sx = o.sx ?? 1, sz = o.sz ?? 1, h0 = this.half ? -0.5 : 0, span = this.half ? Math.PI + 1 : Math.PI * 2, full = seg;
    if (this.half) seg = Math.max(4, Math.round(seg * 0.64));
    this.grow(n * (seg + 1), (n - 1) * seg * 6);
    const base = this.n;
    let arc = 0;
    for (let i = 0; i < n; i++) {
      const [r, y] = prof[i];
      const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;
      let a = prof[i], b = prof[i];
      if (i > 0 && !same(prof[i - 1], prof[i])) a = prof[i - 1];
      if (i < n - 1 && !same(prof[i + 1], prof[i])) b = prof[i + 1];
      let dr = b[0] - a[0], dy = b[1] - a[1];
      const l = Math.hypot(dr, dy) || 1; dr /= l; dy /= l;
      if (i > 0) arc += Math.hypot(r - prof[i - 1][0], y - prof[i - 1][1]);
      for (let k = 0; k <= seg; k++) {
        const t = h0 + (k / seg) * span, c = Math.cos(t), s = Math.sin(t);
        const nl = Math.hypot(dy * c / sx, dr, dy * s / sz) || 1;
        this.vert(cx + c * r * sx, cy + y, cz + s * r * sz, dy * c / sx / nl, -dr / nl, dy * s / sz / nl, k / seg, arc);
      }
    }
    const st = seg + 1;
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) {
      const p = base + i * st + k;
      this.tri(p, p + st, p + 1); this.tri(p + 1, p + st, p + st + 1);
    }
    if (o.caps !== 0) {
      if (prof[n - 1][0] > 1e-4 && sx === sz) this.disc(cx, cy + prof[n - 1][1], cz, prof[n - 1][0] * sx, full);
      if (o.caps === 3 && prof[0][0] > 1e-4) this.disc(cx, cy + prof[0][1], cz, prof[0][0] * sx, full, true);
    }
    return this;
  }
  // A printed sleeve round the axis (cx, cz): the design uv = [u0, v0, u1, v1] covers the half toward
  // +z and once more the half behind (cans, cups), or only o.arc radians of the front (a paper label).
  // prof: [[radius, y, how far up the design 0..1], ...]; o.turn: turned by hand on the shelf
  wrap(cx, cy, cz, prof, seg, uv, o = {}) {
    const n = prof.length, [u0, v0, u1, v1] = uv, sx = o.sx ?? 1, sz = o.sz ?? 1, arc = o.arc ?? Math.PI, a0 = Math.PI / 2 - arc / 2 + (o.turn || 0), T = [];
    for (let k = 0; k <= seg; k++) T.push([a0 + (k / seg) * arc, 1 - k / seg]);
    if (!o.arc && this.half) { T.unshift([a0 - 0.5, 1]); T.push([a0 + arc + 0.5, 0]); }
    const m = T.length, laps = !o.arc && !this.half ? 2 : 1, y0 = prof[0][1], yh = prof[n - 1][1] - y0 || 1;
    this.grow(n * m * laps, (n - 1) * (m - 1) * laps * 6);
    for (let lap = 0; lap < laps; lap++) {
      const base = this.n;
      for (let i = 0; i < n; i++) {
        const [r, y, f] = prof[i], a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)], v = v0 + (v1 - v0) * (f ?? (y - y0) / yh);
        let dr = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dr, dy) || 1; dr /= l; dy /= l;
        for (const [t0, u] of T) {
          const t = t0 + lap * Math.PI, c = Math.cos(t), s = Math.sin(t), nl = Math.hypot(dy * c / sx, dr, dy * s / sz) || 1;
          this.vert(cx + c * r * sx, cy + y, cz + s * r * sz, dy * c / sx / nl, -dr / nl, dy * s / sz / nl, u0 + (u1 - u0) * u, v);
        }
      }
      for (let i = 0; i < n - 1; i++) for (let k = 0; k < m - 1; k++) { const p = base + i * m + k; this.tri(p, p + m, p + 1); this.tri(p + 1, p + m, p + m + 1); }
    }
    return this;
  }
  // A tapering round rod between two points (chair legs, lamp arms), with a cap at the b end
  rod(ax, ay, az, bx, by, bz, r0, r1 = r0, seg = 7, cap = true) {
    let tx = bx - ax, ty = by - ay, tz = bz - az;
    const L = Math.hypot(tx, ty, tz) || 1e-6; tx /= L; ty /= L; tz /= L;
    let ux, uy, uz;
    if (Math.abs(ty) < 0.9) { ux = -tz; uy = 0; uz = tx; } else { ux = 1; uy = 0; uz = 0; }
    { const d = ux * tx + uy * ty + uz * tz; ux -= d * tx; uy -= d * ty; uz -= d * tz; const l = Math.hypot(ux, uy, uz); ux /= l; uy /= l; uz /= l; }
    const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux;
    this.grow((seg + 1) * 2 + (cap ? seg + 1 : 0), seg * 9);
    const b = this.n;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const nx = ux * c + vx * s, ny = uy * c + vy * s, nz = uz * c + vz * s;
      this.vert(ax + nx * r0, ay + ny * r0, az + nz * r0, nx, ny, nz, i / seg, 0);
      this.vert(bx + nx * r1, by + ny * r1, bz + nz * r1, nx, ny, nz, i / seg, L);
    }
    for (let i = 0; i < seg; i++) { const p = b + i * 2; this.tri(p, p + 2, p + 1); this.tri(p + 1, p + 2, p + 3); }
    if (cap && r1 > 0.004) {
      const c0 = this.vert(bx, by, bz, tx, ty, tz, 0.5, 0.5);
      for (let i = 0; i < seg; i++) { const q = b + i * 2 + 1; const j = b + ((i + 1) % seg) * 2 + 1; this.tri(c0, q, j); }
    }
    return this;
  }
  // A ring tube (torus) lying flat round (cx, cz), or upright facing +z with o.up
  torus(cx, cy, cz, R, r, seg = 18, sides = 6, o = {}) {
    const pts = [], a0 = o.a0 ?? 0, a1 = o.a1 ?? Math.PI * 2;
    for (let i = 0; i <= seg; i++) { const t = a0 + (a1 - a0) * (i / seg); pts.push(o.up ? [cx + Math.cos(t) * R, cy + Math.sin(t) * R * (o.k ?? 1), cz] : [cx + Math.cos(t) * R, cy, cz + Math.sin(t) * R * (o.k ?? 1)]); }
    return this.tube(pts, r, sides);
  }
  // A smooth round tube along points (bent wood, wire frames), closed at both ends
  tube(pts, r, sides = 6) {
    const n = pts.length;
    if (n < 2) return this;
    this.grow(n * (sides + 1), (n - 1) * sides * 6);
    const base = this.n;
    // parallel-transported frame, so bends do not twist or pinch
    let ux = 0, uy = 0, uz = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
      const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      if (i === 0) { if (Math.abs(ty) < 0.9) { ux = -tz; uy = 0; uz = tx; } else { ux = 1; uy = 0; uz = 0; } }
      const d = ux * tx + uy * ty + uz * tz; ux -= d * tx; uy -= d * ty; uz -= d * tz;
      const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
      const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux;
      const [x, y, z] = pts[i], rr = typeof r === 'function' ? r(i / (n - 1)) : r;
      for (let k = 0; k <= sides; k++) {
        const g = (k / sides) * Math.PI * 2, c = Math.cos(g), s = Math.sin(g);
        const nx = ux * c + vx * s, ny = uy * c + vy * s, nz = uz * c + vz * s;
        this.vert(x + nx * rr, y + ny * rr, z + nz * rr, nx, ny, nz, k / sides, i * 0.1);
      }
    }
    const st = sides + 1;
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) { const p = base + i * st + k; this.tri(p, p + 1, p + st); this.tri(p + 1, p + st + 1, p + st); }
    return this;
  }
  // A curved panel (chair backs, bent plywood, tub walls): an arc round (cx, cz) from angle a0 to
  // a1 (0 = +z, turning toward +x), radii R (inside) to R + t, from y0 to y1, leaning back by
  // `lean` over its height, with rounded upper corners when o.round.
  arcPanel(cx, cz, R, t, a0, a1, y0, y1, o = {}) {
    const n = o.n ?? 8, m = o.m ?? 3, lean = o.lean ?? 0, rc = o.round ?? 0;
    const P = (i, j, k) => {
      const f = i / n, a = a0 + (a1 - a0) * f, q = j / m;
      // rounded top corners: the top edge drops toward both ends
      const e = Math.min(f, 1 - f) * Math.abs(a1 - a0) * R, drop = rc && e < rc ? (rc - Math.sqrt(Math.max(0, rc * rc - (rc - e) ** 2))) : 0;
      const y = y0 + (y1 - drop - y0) * q, rr = R + (k ? t : 0) + lean * q;
      return [cx + Math.sin(a) * rr, y, cz + Math.cos(a) * rr, a];
    };
    for (const k of [0, 1]) {
      this.grow((n + 1) * (m + 1), n * m * 6);
      const base = this.n, s = k ? 1 : -1;
      for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const p = P(i, j, k); this.vert(p[0], p[1], p[2], Math.sin(p[3]) * s, 0, Math.cos(p[3]) * s, i / n, j / m); }
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = base + j * (n + 1) + i, fl = (k === 1) === (a1 > a0); if (fl) { this.tri(p, p + 1, p + n + 2); this.tri(p, p + n + 2, p + n + 1); } else { this.tri(p, p + n + 2, p + 1); this.tri(p, p + n + 1, p + n + 2); } }
    }
    // rims: top, bottom and both ends
    const rim = (A, B, fl) => { for (let i = 0; i < A.length - 1; i++) { const a = A[i], b = A[i + 1], c = B[i + 1], d = B[i]; if (fl) this.quad(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]); else this.quad(d[0], d[1], d[2], c[0], c[1], c[2], b[0], b[1], b[2], a[0], a[1], a[2]); } };
    const row = (j, k) => Array.from({ length: n + 1 }, (_, i) => P(i, j, k)), col = (i, k) => Array.from({ length: m + 1 }, (_, j) => P(i, j, k));
    const up = a1 > a0;
    rim(row(m, 1), row(m, 0), up); rim(row(0, 0), row(0, 1), up); rim(col(0, 0), col(0, 1), !up); rim(col(n, 1), col(n, 0), !up);
    return this;
  }
  // Centred box helper
  cbox(cx, cy, cz, sx, sy, sz, o) {this.box(cx - sx / 2, cy, cz - sz / 2, cx + sx / 2, cy + sy, cz + sz / 2, o); return this; }

  // Oriented box between two points on the ground plane (beam / rail / wire segment)
  beam(ax, ay, az, bx, by, bz, w, h) {
    const dx = bx - ax, dz = bz - az, dy = by - ay;
    const flat = Math.hypot(dx, dz), hh = h / 2;
    // (upright, or nearly: the height of the profile lies along the ground, else it would have no width)
    if (flat < Math.abs(dy) * 0.08) {
      const ux = flat > 1e-4 ? dx / flat : 1, uz = flat > 1e-4 ? dz / flat : 0, s = dy < 0 ? -1 : 1, X = ux * hh * s, Z = uz * hh * s, sx = (-uz * w) / 2, sz = (ux * w) / 2;
      const c = [[sx - X, sz - Z], [-sx - X, -sz - Z], [-sx + X, -sz + Z], [sx + X, sz + Z]], L = Math.abs(dy) / 2;
      for (let i = 0; i < 4; i++) { const [px, pz] = c[(i + 1) % 4], [qx, qz] = c[i]; this.quad(ax + px, ay, az + pz, ax + qx, ay, az + qz, bx + qx, by, bz + qz, bx + px, by, bz + pz, 0, 0, 0.5, L); }
      return this;
    }
    const len = flat || 1e-6;
    const px = (-dz / len) * w / 2, pz = (dx / len) * w / 2;
    // 4 long faces
    const A = [ax + px, ay - hh, az + pz], B = [ax - px, ay - hh, az - pz], C = [ax - px, ay + hh, az - pz], D = [ax + px, ay + hh, az + pz];
    const A2 = [A[0] + dx, A[1] + dy, A[2] + dz], B2 = [B[0] + dx, B[1] + dy, B[2] + dz], C2 = [C[0] + dx, C[1] + dy, C[2] + dz], D2 = [D[0] + dx, D[1] + dy, D[2] + dz];
    const q = (p0, p1, p2, p3) => this.quad(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], p3[0], p3[1], p3[2], 0, 0, len / 2, 0.5);
    q(D, D2, C2, C); // top
    q(B, B2, A2, A); // bottom
    q(A, A2, D2, D); // side +
    q(C, C2, B2, B); // side -
    return this;
  }

  // Cylinder (low poly). caps: 1 = top, 2 = bottom
  cyl(cx, y0, cz, r0, r1, h, seg = 8, caps = 1, uTile = 1) {
    this.grow(seg * 4 + 2 * (seg + 1), seg * 12);
    const y1 = y0 + h;
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const nx = Math.cos((a0 + a1) / 2), nz = Math.sin((a0 + a1) / 2);
      const base = this.n;
      const sl = (r0 - r1) / h;
      const nl = Math.hypot(1, sl);
      this.vert(cx + c0 * r0, y0, cz + s0 * r0, c0 / nl, sl / nl, s0 / nl, (i / seg) * uTile, 0);
      this.vert(cx + c1 * r0, y0, cz + s1 * r0, c1 / nl, sl / nl, s1 / nl, ((i + 1) / seg) * uTile, 0);
      this.vert(cx + c1 * r1, y1, cz + s1 * r1, c1 / nl, sl / nl, s1 / nl, ((i + 1) / seg) * uTile, 1);
      this.vert(cx + c0 * r1, y1, cz + s0 * r1, c0 / nl, sl / nl, s0 / nl, (i / seg) * uTile, 1);
      this.tri(base, base + 2, base + 1);
      this.tri(base, base + 3, base + 2);
      void nx; void nz;
    }
    if (caps & 1 && r1 > 0) this.disc(cx, y1, cz, r1, seg, false);
    if (caps & 2 && r0 > 0) this.disc(cx, y0, cz, r0, seg, true);
    return this;
  }
  // cylinder with uv mapped onto a sign-atlas rect (lanterns)
  cylUV(cx, y0, cz, r0, rm, r1, h, seg, u0, v0, u1, v1) {
    // bulging lantern: two stacked frustums
    const ym = y0 + h / 2;
    for (let part = 0; part < 2; part++) {
      const ya = part ? ym : y0, yb = part ? y0 + h : ym;
      const ra = part ? rm : r0, rb = part ? r1 : rm;
      const va = part ? (v0 + v1) / 2 : v0, vb = part ? v1 : (v0 + v1) / 2;
      this.grow(seg * 4, seg * 6);
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
        const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        const ua = u0 + (u1 - u0) * (i / seg), ub = u0 + (u1 - u0) * ((i + 1) / seg);
        const b = this.n;
        const ny = part ? 0.3 : -0.3;
        this.vert(cx + c0 * ra, ya, cz + s0 * ra, c0, ny, s0, ua, va);
        this.vert(cx + c1 * ra, ya, cz + s1 * ra, c1, ny, s1, ub, va);
        this.vert(cx + c1 * rb, yb, cz + s1 * rb, c1, ny, s1, ub, vb);
        this.vert(cx + c0 * rb, yb, cz + s0 * rb, c0, ny, s0, ua, vb);
        this.tri(b, b + 2, b + 1);
        this.tri(b, b + 3, b + 2);
      }
    }
    return this;
  }
  disc(cx, y, cz, r, seg = 8, down = false) {
    this.grow(seg + 1, seg * 3);
    const ny = down ? -1 : 1;
    const c = this.vert(cx, y, cz, 0, ny, 0, 0.5, 0.5);
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      this.vert(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r, 0, ny, 0, 0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5);
    }
    for (let i = 0; i < seg; i++) {
      const a = c + 1 + i, b = c + 1 + ((i + 1) % seg);
      if (down) this.tri(c, a, b); else this.tri(c, b, a);
    }
    return this;
  }
  // Low poly blob (for tree canopies / bushes): UV sphere with jitter
  blob(cx, cy, cz, rx, ry, rz, seg = 7, rings = 5, jitter = 0.15, seed = 1) {
    const h0 = this.half ? -0.5 : 0, span = this.half ? Math.PI + 1 : Math.PI * 2;
    if (this.half) seg = Math.max(4, Math.round(seg * 0.64));
    this.grow((seg + 1) * (rings + 1), seg * rings * 6);
    const base = this.n;
    let h = seed * 9301 + 49297;
    const rnd = () => { h = (h * 9301 + 49297) % 233280; return h / 233280; };
    const jit = [];
    for (let i = 0; i <= seg; i++) jit.push(1 + (rnd() - 0.5) * jitter * 2);
    for (let r = 0; r <= rings; r++) {
      const phi = (r / rings) * Math.PI;
      const sp = Math.sin(phi), cp = Math.cos(phi);
      let j0 = 1;
      for (let i = 0; i <= seg; i++) {
        const th = h0 + (i / seg) * span;
        // (all the way round it ends where it began: no slit at the seam)
        let j = (r === 0 || r === rings) ? 1 : jit[i % seg] * (1 + (rnd() - 0.5) * jitter);
        if (i === 0) j0 = j; else if (i === seg && !this.half) j = j0;
        const nx = Math.cos(th) * sp, ny = cp, nz = Math.sin(th) * sp;
        this.vert(cx + nx * rx * j, cy + ny * ry * j, cz + nz * rz * j, nx, ny, nz, (i / seg) * 2, (r / rings) * 2);
      }
    }
    for (let r = 0; r < rings; r++) {
      for (let i = 0; i < seg; i++) {
        const a = base + r * (seg + 1) + i, b = a + seg + 1;
        this.tri(a, a + 1, b);
        this.tri(a + 1, b + 1, b);
      }
    }
    return this;
  }
  // Pyramid / hip roof over rect, ridge along longer axis
  hipRoof(x0, z0, x1, z1, y, h, overhang = 0.4, tile = 3) {
    x0 -= overhang; z0 -= overhang; x1 += overhang; z1 += overhang;
    const w = x1 - x0, d = z1 - z0;
    const yt = y + h;
    if (w >= d) {
      const r = d / 2;
      const rx0 = x0 + r, rx1 = x1 - r, zm = (z0 + z1) / 2;
      // south slope
      this.quad2(x0, y, z1, x1, y, z1, rx1, yt, zm, rx0, yt, zm, 0, 0, w / tile, r / tile * 1.3);
      // north slope
      this.quad2(x1, y, z0, x0, y, z0, rx0, yt, zm, rx1, yt, zm, 0, 0, w / tile, r / tile * 1.3);
      // east/west triangles
      this.triFace2(x1, y, z1, x1, y, z0, rx1, yt, zm, d / tile, r / tile);
      this.triFace2(x0, y, z0, x0, y, z1, rx0, yt, zm, d / tile, r / tile);
    } else {
      const r = w / 2;
      const rz0 = z0 + r, rz1 = z1 - r, xm = (x0 + x1) / 2;
      this.quad2(x1, y, z1, x1, y, z0, xm, yt, rz0, xm, yt, rz1, 0, 0, d / tile, r / tile * 1.3);
      this.quad2(x0, y, z0, x0, y, z1, xm, yt, rz1, xm, yt, rz0, 0, 0, d / tile, r / tile * 1.3);
      this.triFace2(x0, y, z1, x1, y, z1, xm, yt, rz1, w / tile, r / tile);
      this.triFace2(x1, y, z0, x0, y, z0, xm, yt, rz0, w / tile, r / tile);
    }
    return this;
  }
  // Roof slopes overhang their walls: from the street under the eaves their undersides show,
  // so they are drawn from both sides
  quad2(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
    this.quad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, u0, v0, u1, v1);
    this.quad(ax, ay, az, dx, dy, dz, cx, cy, cz, bx, by, bz, u0, v1, u1, v0);
    return this;
  }
  triFace2(ax, ay, az, bx, by, bz, cx, cy, cz, us = 1, vs = 1) {
    this.triFace(ax, ay, az, bx, by, bz, cx, cy, cz, us, vs);
    this.triFace(ax, ay, az, cx, cy, cz, bx, by, bz, us, vs);
    return this;
  }
  // Gable roof; ridge along x if alongX
  // gable: the wall colour of the two gable triangles (sRGB hex; the roof's colour otherwise),
  // gt: metres per texture repeat on them (0: the layer once across the triangle)
  gableRoof(x0, z0, x1, z1, y, h, alongX, overhang = 0.4, tile = 3, gableLayer = null, gable = null, gt = 0) {
    x0 -= overhang; z0 -= overhang; x1 += overhang; z1 += overhang;
    const yt = y + h;
    if (alongX) {
      const zm = (z0 + z1) / 2, w = x1 - x0, r = (z1 - z0) / 2;
      this.quad2(x0, y, z1, x1, y, z1, x1, yt, zm, x0, yt, zm, 0, 0, w / tile, r / tile * 1.3);
      this.quad2(x1, y, z0, x0, y, z0, x0, yt, zm, x1, yt, zm, 0, 0, w / tile, r / tile * 1.3);
      const L0 = this.layer, c0 = [this.cr, this.cg, this.cb], us = gt ? r * 2 / gt : 1, vs = gt ? h / gt : 1;
      if (gableLayer !== null) this.layer = gableLayer; if (gable) this.hex(gable);
      const xa = x0 + overhang, xb = x1 - overhang, za = z0 + overhang, zb = z1 - overhang, ye = y + h * overhang / r;
      // the long walls go on up to the slope above the eaves
      if (overhang > 0.02) { const q = (xb - xa) / (gt || 3), v = (ye - y) / (gt || 3); this.quad(xa, y, zb, xb, y, zb, xb, ye, zb, xa, ye, zb, 0, 0, q, v).quad(xb, y, za, xa, y, za, xa, ye, za, xb, ye, za, 0, 0, q, v); }
      this.triFace(xb, y, zb, xb, y, za, xb, yt, zm, us, vs);
      this.triFace(xa, y, za, xa, y, zb, xa, yt, zm, us, vs);
      // the slivers between the wall's corner and the slope above it
      if (overhang > 0.02) { this.triFace(xb, y, zb, xb, yt, zm, xb, ye, zb, 0.2, 0.2).triFace(xb, y, za, xb, ye, za, xb, yt, zm, 0.2, 0.2); this.triFace(xa, y, za, xa, yt, zm, xa, ye, za, 0.2, 0.2).triFace(xa, y, zb, xa, ye, zb, xa, yt, zm, 0.2, 0.2); }
      this.layer = L0; [this.cr, this.cg, this.cb] = c0;
    } else {
      const xm = (x0 + x1) / 2, d = z1 - z0, r = (x1 - x0) / 2;
      this.quad2(x1, y, z1, x1, y, z0, xm, yt, z0, xm, yt, z1, 0, 0, d / tile, r / tile * 1.3);
      this.quad2(x0, y, z0, x0, y, z1, xm, yt, z1, xm, yt, z0, 0, 0, d / tile, r / tile * 1.3);
      const L0 = this.layer, c0 = [this.cr, this.cg, this.cb], us = gt ? r * 2 / gt : 1, vs = gt ? h / gt : 1;
      if (gableLayer !== null) this.layer = gableLayer; if (gable) this.hex(gable);
      const xa = x0 + overhang, xb = x1 - overhang, za = z0 + overhang, zb = z1 - overhang, ye = y + h * overhang / r;
      if (overhang > 0.02) { const q = (zb - za) / (gt || 3), v = (ye - y) / (gt || 3); this.quad(xb, y, zb, xb, y, za, xb, ye, za, xb, ye, zb, 0, 0, q, v).quad(xa, y, za, xa, y, zb, xa, ye, zb, xa, ye, za, 0, 0, q, v); }
      this.triFace(xa, y, zb, xb, y, zb, xm, yt, zb, us, vs);
      this.triFace(xb, y, za, xa, y, za, xm, yt, za, us, vs);
      if (overhang > 0.02) { this.triFace(xa, y, zb, xm, yt, zb, xa, ye, zb, 0.2, 0.2).triFace(xb, y, zb, xb, ye, zb, xm, yt, zb, 0.2, 0.2); this.triFace(xb, y, za, xm, yt, za, xb, ye, za, 0.2, 0.2).triFace(xa, y, za, xa, ye, za, xm, yt, za, 0.2, 0.2); }
      this.layer = L0; [this.cr, this.cg, this.cb] = c0;
    }
    return this;
  }
  triFace(ax, ay, az, bx, by, bz, cx, cy, cz, us = 1, vs = 1) {
    this.grow(3, 3);
    const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const i = this.vert(ax, ay, az, nx, ny, nz, 0, 0);
    this.vert(bx, by, bz, nx, ny, nz, us, 0);
    this.vert(cx, cy, cz, nx, ny, nz, us / 2, vs);
    this.tri(i, i + 1, i + 2);
    return this;
  }
  // Sign quad facing direction yaw (local frame), double sided optional. e = sign atlas entry
  sign(cx, cy, cz, w, h, yaw, e, both = false, flipBack = true) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    // facing direction (sin(yaw), cos(yaw)) -> right vector = (cos, -sin)
    const rx = c * w / 2, rz = -s * w / 2;
    const fx = s * 0.002, fz = c * 0.002;
    this.quad(cx - rx + fx, cy, cz - rz + fz, cx + rx + fx, cy, cz + rz + fz, cx + rx + fx, cy + h, cz + rz + fz, cx - rx + fx, cy + h, cz - rz + fz, e.u0, e.v0, e.u1, e.v1);
    if (both) {
      if (flipBack) this.quad(cx + rx - fx, cy, cz + rz - fz, cx - rx - fx, cy, cz - rz - fz, cx - rx - fx, cy + h, cz - rz - fz, cx + rx - fx, cy + h, cz + rz - fz, e.u0, e.v0, e.u1, e.v1);
      else this.quad(cx + rx - fx, cy, cz + rz - fz, cx - rx - fx, cy, cz - rz - fz, cx - rx - fx, cy + h, cz - rz - fz, cx + rx - fx, cy + h, cz + rz - fz, e.u1, e.v0, e.u0, e.v1);
    }
    return this;
  }

  // Scale the colour of the last quad's bottom and top edges (floodlight falloff on a sign face).
  shadeLast(bot, top) {
    const n = this.n, f = [bot, bot, top, top];
    for (let k = 0; k < 4; k++) {
      const i4 = (n - 4 + k) * 4;
      for (let j = 0; j < 3; j++) this.col[i4 + j] = clampByte(this.col[i4 + j] * f[k]);
    }
    return this;
  }

  // ---------------------------------------------------------------- rounded shapes
  // Smooth-shaded vertical quad from A to B with a normal per end.
  wallN(ax, az, bx, bz, y0, y1, nax, naz, nbx, nbz, u0, v0, u1, v1) {
    if (this.liftTess && this.liftFn && !this.anch) return this.quad(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y1, az, u0, v0, u1, v1);
    this.grow(4, 6);
    const i = this.vert(ax, y0, az, nax, 0, naz, u0, v0);
    this.vert(bx, y0, bz, nbx, 0, nbz, u1, v0);
    this.vert(bx, y1, bz, nbx, 0, nbz, u1, v1);
    this.vert(ax, y1, az, nax, 0, naz, u0, v1);
    this.tri(i, i + 1, i + 2);
    this.tri(i, i + 2, i + 3);
    return this;
  }
  // Vertical walls along a closed outline (see rrOutline). inward = facing the inside.
  outlineWalls(pts, y0, y1, tile = 4, inward = false, u0 = 0) {
    let u = u0;
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz);
      if (len < 1e-4) continue;
      const smooth = a.k >= 0 && a.k === b.k;
      const fx = -dz / len, fz = dx / len;
      const nax = smooth ? a.nx : fx, naz = smooth ? a.nz : fz, nbx = smooth ? b.nx : fx, nbz = smooth ? b.nz : fz;
      if (!inward) this.wallN(a.x, a.z, b.x, b.z, y0, y1, nax, naz, nbx, nbz, u / tile, y0 / tile, (u + len) / tile, y1 / tile);
      else this.wallN(b.x, b.z, a.x, a.z, y0, y1, -nbx, -nbz, -nax, -naz, u / tile, y0 / tile, (u + len) / tile, y1 / tile);
      u += len;
    }
    return this;
  }
  // Flat convex polygon over a closed outline (fan from the centroid)
  outlineCap(pts, y, tile = 4, down = false) {
    const n = pts.length;
    this.grow(n + 1, n * 3);
    let cx = 0, cz = 0;
    for (const p of pts) { cx += p.x; cz += p.z; }
    cx /= n; cz /= n;
    const ny = down ? -1 : 1;
    const c = this.vert(cx, y, cz, 0, ny, 0, cx / tile, -cz / tile);
    for (const p of pts) this.vert(p.x, y, p.z, 0, ny, 0, p.x / tile, -p.z / tile);
    for (let i = 0; i < n; i++) {
      const a = c + 1 + i, b = c + 1 + ((i + 1) % n);
      if (down) this.tri(c, b, a); else this.tri(c, a, b);
    }
    return this;
  }
  // Horizontal ring between an outer and an inner outline with the same point count
  outlineRing(outer, inner, y, tile = 4, down = false, yi = y) {
    const n = outer.length;
    const ny = down ? -1 : 1;
    if (this.liftTess && this.liftFn && !this.anch && !down) {
      // as quads, so the ground tessellation can bend them over the terrain
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, a = outer[i], b = outer[j], c = inner[j], d = inner[i];
        if (Math.hypot(b.x - a.x, b.z - a.z) < 1e-4 && Math.hypot(c.x - d.x, c.z - d.z) < 1e-4) continue;
        this._quadUV(a.x, y, a.z, b.x, y, b.z, c.x, yi, c.z, d.x, yi, d.z, tile);
      }
      return this;
    }
    this.grow(n * 2, n * 6);
    const b = this.n;
    for (let i = 0; i < n; i++) {
      this.vert(outer[i].x, y, outer[i].z, 0, ny, 0, outer[i].x / tile, -outer[i].z / tile);
      this.vert(inner[i].x, yi, inner[i].z, 0, ny, 0, inner[i].x / tile, -inner[i].z / tile);
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const o0 = b + i * 2, i0 = o0 + 1, o1 = b + j * 2, i1 = o1 + 1;
      if (!down) { this.tri(o0, o1, i0); this.tri(o1, i1, i0); } else { this.tri(o0, i0, o1); this.tri(o1, i0, i1); }
    }
    return this;
  }
  // ground quad with world-planar uv (x / tile, -z / tile) at every corner; split into two
  // triangles' worth of quads where the corners are not a parallelogram in uv
  _quadUV(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, tile) {
    // keep it facing up whichever way the outline runs
    const nyv = (bz - az) * (dx - ax) - (bx - ax) * (dz - az);
    if (nyv < 0) { let t; t = bx; bx = dx; dx = t; t = by; by = dy; dy = t; t = bz; bz = dz; dz = t; }
    // planar mapping cannot be expressed as one uv rect on a trapezoid: draw it as a
    // tessellated quad on a bounding parallelogram is overkill; split into its triangles instead
    this._triUV(ax, ay, az, bx, by, bz, cx, cy, cz, tile);
    this._triUV(ax, ay, az, cx, cy, cz, dx, dy, dz, tile);
  }
  // upward ground triangle with planar uv, subdivided where the lift bends
  _triUV(ax, ay, az, bx, by, bz, cx, cy, cz, tile, depth = 0) {
    const ab = Math.hypot(bx - ax, bz - az), bc = Math.hypot(cx - bx, cz - bz), ca = Math.hypot(ax - cx, az - cz);
    if (ab < 1e-4 || bc < 1e-4 || ca < 1e-4) return;
    if (depth < 8 && this.liftFn && Math.max(ab, bc, ca) > 1.2) {
      const f = this.liftFn, oy = this.oy;
      const fa = f(ax, oy + ay, az), fb = f(bx, oy + by, bz), fc = f(cx, oy + cy, cz);
      // split the longest edge the lift bends along. What happens to an edge depends on that
      // edge alone, so two triangles sharing one always agree on it (no cracks between them)
      const bend = (px, py, pz, qx, qy, qz, fp, fq) => Math.abs(f((px + qx) / 2, oy + (py + qy) / 2, (pz + qz) / 2) - (fp + fq) / 2) > LIFT_TOL;
      let e = -1, m = 1.2;
      if (ab > m && bend(ax, ay, az, bx, by, bz, fa, fb)) { m = ab; e = 0; }
      if (bc > m && bend(bx, by, bz, cx, cy, cz, fb, fc)) { m = bc; e = 1; }
      if (ca > m && bend(cx, cy, cz, ax, ay, az, fc, fa)) { m = ca; e = 2; }
      if (e < 0) {
        // straight edges over a bump: a point in the middle
        const gx = (ax + bx + cx) / 3, gy = (ay + by + cy) / 3, gz = (az + bz + cz) / 3;
        if (Math.abs(f(gx, oy + gy, gz) - (fa + fb + fc) / 3) > LIFT_TOL) {
          this._triUV(ax, ay, az, bx, by, bz, gx, gy, gz, tile, depth + 2); this._triUV(bx, by, bz, cx, cy, cz, gx, gy, gz, tile, depth + 2); this._triUV(cx, cy, cz, ax, ay, az, gx, gy, gz, tile, depth + 2);
          return;
        }
      } else {
        const P = e === 0 ? [ax, ay, az, bx, by, bz] : e === 1 ? [bx, by, bz, cx, cy, cz] : [cx, cy, cz, ax, ay, az];
        const mx = (P[0] + P[3]) / 2, my = (P[1] + P[4]) / 2, mz = (P[2] + P[5]) / 2;
        if (e === 0) { this._triUV(ax, ay, az, mx, my, mz, cx, cy, cz, tile, depth + 1); this._triUV(mx, my, mz, bx, by, bz, cx, cy, cz, tile, depth + 1); }
        else if (e === 1) { this._triUV(ax, ay, az, bx, by, bz, mx, my, mz, tile, depth + 1); this._triUV(ax, ay, az, mx, my, mz, cx, cy, cz, tile, depth + 1); }
        else { this._triUV(ax, ay, az, bx, by, bz, mx, my, mz, tile, depth + 1); this._triUV(mx, my, mz, bx, by, bz, cx, cy, cz, tile, depth + 1); }
        return;
      }
    }
    this.grow(3, 3);
    const i = this.vert(ax, ay, az, 0, 1, 0, ax / tile, -az / tile);
    this.vert(bx, by, bz, 0, 1, 0, bx / tile, -bz / tile);
    this.vert(cx, cy, cz, 0, 1, 0, cx / tile, -cz / tile);
    // counter-clockwise seen from above
    if ((bz - az) * (cx - ax) - (bx - ax) * (cz - az) > 0) this.tri(i, i + 1, i + 2); else this.tri(i, i + 2, i + 1);
  }
  // Sloped band from an outer outline at ya up to an inner outline at yb (bevels, copings)
  outlineSlope(outer, inner, ya, yb) {
    const n = outer.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const a = outer[i], b = outer[j], c = inner[j], d = inner[i];
      if (Math.hypot(b.x - a.x, b.z - a.z) < 1e-4 && Math.hypot(c.x - d.x, c.z - d.z) < 1e-4) continue;
      this.quad(a.x, ya, a.z, b.x, ya, b.z, c.x, yb, c.z, d.x, yb, d.z, 0, 0, 1, 0.2);
    }
    return this;
  }
  // Solid band around a rounded rect: outer walls + top + bottom ring (ledges, cornices, skirting)
  rrBand(x0, z0, x1, z1, r, seg, y0, y1, out, tile = 4, inset = 0) {
    const inner = rrOffset(x0, z0, x1, z1, r, seg, -inset);
    const outer = rrOffset(x0, z0, x1, z1, r, seg, out);
    this.outlineWalls(outer, y0, y1, tile);
    this.outlineRing(outer, inner, y1, tile);
    this.outlineRing(outer, inner, y0, tile, true);
    return this;
  }
  // Box with rounded vertical edges and a bevelled top edge
  // (bottom: null follows the same rule as box(): an underside when it hangs overhead)
  rbox(x0, y0, z0, x1, y1, z1, r = 0.08, seg = 2, bevel = -1, bottom = null) {
    if (bottom === null) bottom = MeshBuilder.autoBottom !== null && this.oy + Math.min(y0, y1) >= MeshBuilder.autoBottom;
    r = Math.max(0, Math.min(r, (x1 - x0) * 0.49, (z1 - z0) * 0.49));
    if (bevel < 0) bevel = Math.min(r, (y1 - y0) * 0.4);
    const tile = defaultTile(this.layer);
    const R = [r, r, r, r];
    const outer = rrOutline(x0, z0, x1, z1, R, seg);
    const yb = y1 - bevel;
    this.outlineWalls(outer, y0, yb, tile);
    if (bevel > 0.002) {
      const inner = rrOffset(x0, z0, x1, z1, R, seg, -bevel);
      this.outlineSlope(outer, inner, yb, y1);
      this.outlineCap(inner, y1, tile);
    } else this.outlineCap(outer, y1, tile);
    if (bottom) this.outlineCap(outer, y0, tile, true);
    return this;
  }
  // Round pipe between two points (smooth shaded, open ends)
  // (cap: closed ends)
  pipe(ax, ay, az, bx, by, bz, r, seg = 6, cap = false) {
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const L = Math.hypot(dx, dy, dz) || 1e-6;
    const tx = dx / L, ty = dy / L, tz = dz / L;
    let ux, uy, uz;
    if (Math.abs(ty) < 0.9) { ux = -tz; uy = 0; uz = tx; } else { ux = 1; uy = 0; uz = 0; }
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux;
    this.grow((seg + 1) * 2, seg * 6);
    const b = this.n;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const nx = ux * c + vx * s, ny = uy * c + vy * s, nz = uz * c + vz * s;
      this.vert(ax + nx * r, ay + ny * r, az + nz * r, nx, ny, nz, i / seg, 0);
      this.vert(bx + nx * r, by + ny * r, bz + nz * r, nx, ny, nz, i / seg, L);
    }
    for (let i = 0; i < seg; i++) {
      const p = b + i * 2;
      this.tri(p, p + 2, p + 1);
      this.tri(p + 1, p + 2, p + 3);
    }
    if (cap) for (const e of [0, 1]) {
      this.grow(seg, (seg - 2) * 3);
      const q = this.n, px = e ? bx : ax, py = e ? by : ay, pz = e ? bz : az, sg = e ? 1 : -1;
      for (let i = 0; i < seg; i++) {
        const a = (i / seg) * Math.PI * 2, c = Math.cos(a) * r, s = Math.sin(a) * r;
        this.vert(px + ux * c + vx * s, py + uy * c + vy * s, pz + uz * c + vz * s, tx * sg, ty * sg, tz * sg, 0.5, 0.5);
      }
      for (let i = 1; i < seg - 1; i++) if (e) this.tri(q, q + i, q + i + 1); else this.tri(q, q + i + 1, q + i);
    }
    return this;
  }
  // Thin continuous tube along a polyline of [x,y,z] points (cables, wires, vines).
  // Shares ring vertices between segments, so a sagging wire costs 2*sides tris per segment.
  cable(pts, r, sides = 3, flexW = null) {
    const n = pts.length;
    const fx0 = this.flex;
    if (n < 2) return this;
    this.grow(n * (sides + 1), (n - 1) * sides * 6);
    const base = this.n;
    let px = 0, py = 1, pz = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
      const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      // u = t x up (horizontal), v = u x t
      let ux = -tz, uy = 0, uz = tx;
      let ul = Math.hypot(ux, uz);
      if (ul < 1e-3) { ux = 1; uz = 0; ul = 1; }
      ux /= ul; uz /= ul;
      const vx = uy * tz - uz * ty, vy = uz * tx - ux * tz, vz = ux * ty - uy * tx;
      const [x, y, z] = pts[i];
      if (flexW) this.flex = flexW[i];
      for (let k = 0; k <= sides; k++) {
        const ang = (k / sides) * Math.PI * 2, c = Math.cos(ang), s = Math.sin(ang);
        const nx = ux * c + vx * s, ny = uy * c + vy * s, nz = uz * c + vz * s;
        this.vert(x + nx * r, y + ny * r, z + nz * r, nx, ny, nz, k / sides, i);
      }
      void px; void py; void pz;
    }
    this.flex = fx0;
    const st = sides + 1;
    for (let i = 0; i < n - 1; i++) {
      for (let k = 0; k < sides; k++) {
        const p = base + i * st + k;
        this.tri(p, p + st, p + 1);
        this.tri(p + 1, p + st, p + st + 1);
      }
    }
    return this;
  }

  // Pipe along a polyline with small rounded joints (drainpipes, conduits, railings)
  pipeLine(pts, r, seg = 6) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      this.pipe(a[0], a[1], a[2], b[0], b[1], b[2], r, seg);
      if (i > 0) this.blob(a[0], a[1], a[2], r * 1.05, r * 1.05, r * 1.05, seg, 3, 0, 1);
    }
    return this;
  }

  // Cylinder lying along local x (wheels, rollers) with optional end caps
  xcyl(x0, x1, cy, cz, r, seg = 8, caps = true) {
    this.grow((seg + 1) * 2 + (caps ? (seg + 2) * 2 : 0), seg * 12);
    const b = this.n;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      this.vert(x0, cy + s * r, cz + c * r, 0, s, c, i / seg, 0);
      this.vert(x1, cy + s * r, cz + c * r, 0, s, c, i / seg, 1);
    }
    for (let i = 0; i < seg; i++) {
      const p = b + i * 2;
      this.tri(p, p + 1, p + 2);
      this.tri(p + 1, p + 3, p + 2);
    }
    if (caps) {
      for (const [x, nx] of [[x0, -1], [x1, 1]]) {
        const c0 = this.vert(x, cy, cz, nx, 0, 0, 0.5, 0.5);
        for (let i = 0; i <= seg; i++) {
          const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
          this.vert(x, cy + s * r, cz + c * r, nx, 0, 0, 0.5 + c * 0.5, 0.5 + s * 0.5);
        }
        for (let i = 0; i < seg; i++) {
          if (nx < 0) this.tri(c0, c0 + 1 + i, c0 + 2 + i); else this.tri(c0, c0 + 2 + i, c0 + 1 + i);
        }
      }
    }
    return this;
  }

  // The same along local z: discs and drums that face the front (signs, fans, lenses, mirrors).
  // back: false leaves out the far cap
  zcyl(cx, cy, z0, z1, r, seg = 10, back = true) {
    this.grow((seg + 1) * 2 + (seg + 2) * 2, seg * 12);
    const b = this.n;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      this.vert(cx + c * r, cy + s * r, z0, c, s, 0, i / seg, 0);
      this.vert(cx + c * r, cy + s * r, z1, c, s, 0, i / seg, 1);
    }
    for (let i = 0; i < seg; i++) {
      const p = b + i * 2;
      this.tri(p, p + 2, p + 1);
      this.tri(p + 1, p + 2, p + 3);
    }
    for (const [z, nz] of back ? [[z0, -1], [z1, 1]] : [[z1, 1]]) {
      const c0 = this.vert(cx, cy, z, 0, 0, nz, 0.5, 0.5);
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        this.vert(cx + c * r, cy + s * r, z, 0, 0, nz, 0.5 + c * 0.5, 0.5 + s * 0.5);
      }
      for (let i = 0; i < seg; i++) if (nz > 0) this.tri(c0, c0 + 1 + i, c0 + 2 + i); else this.tri(c0, c0 + 2 + i, c0 + 1 + i);
    }
    return this;
  }

  // small: for what is only drawn and never worked on again. The directions of the surfaces take a
  // byte for each axis (half a degree) instead of four, the triangles two bytes a point.
  toGeometry(small = false) {
    const g = new THREE.BufferGeometry();
    const n = this.n;
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.slice(0, n * 3), 3));
    if (small) {
      const a = this.nrm, b = new Int8Array(n * 4);
      for (let i = 0, j = 0, k = 0; i < n; i++, j += 3, k += 4) {
        const l = 127 / (Math.sqrt(a[j] * a[j] + a[j + 1] * a[j + 1] + a[j + 2] * a[j + 2]) || 1);
        b[k] = Math.round(a[j] * l); b[k + 1] = Math.round(a[j + 1] * l); b[k + 2] = Math.round(a[j + 2] * l);
      }
      g.setAttribute('normal', new THREE.BufferAttribute(b, 4, true));
    } else g.setAttribute('normal', new THREE.BufferAttribute(this.nrm.slice(0, n * 3), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(this.uv.slice(0, n * 2), 2));
    g.setAttribute('color', new THREE.BufferAttribute(this.col.slice(0, n * 4), 4, true));
    g.setAttribute('aData', new THREE.BufferAttribute(this.dat.slice(0, n * 4), 4));
    g.setIndex(new THREE.BufferAttribute(small && n < 65536 ? new Uint16Array(this.idx.subarray(0, this.ni)) : this.idx.slice(0, this.ni), 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
  clear() { this.n = 0; this.ni = 0; this.ca = 255; this.liftFn = null; this.anch = false; this.groundRef = null; this.flex = 0; this.flexFn = null; this.orFlags = 0; this.reset(); }
}
// boxes starting this high above their builder's ground get an underside by default (null: never)
MeshBuilder.autoBottom = 0.3;

// The triangles of a street's furniture and fittings by how thick they are, the thickest first:
// seen from some way off, or in the shadow map, the thinnest (rounded edges, screws, labels,
// wires ...) are a fraction of a pixel, and drawing stops before them. `keep`: runs of the index
// that must stay together (they count as thick; their new places are written back). Returns how
// many points belong to the thick ones, to these and the slim ones, and to all.
const THIN = 0.018, SLIM = 0.05, SHORT = 0.1;
export function sortBySize(g, keep = null) {
  const I = g.index.array, P = g.attributes.position.array, nt = I.length / 3, cls = new Uint8Array(nt), n = [0, 0, 0];
  for (let t = 0, o = 0; t < nt; t++, o += 3) {
    const a = I[o] * 3, b = I[o + 1] * 3, c = I[o + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], wx = ux - vx, wy = uy - vy, wz = uz - vz;
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    const l2 = Math.max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, wx * wx + wy * wy + wz * wz), h2 = (x * x + y * y + z * z) / (l2 || 1);
    cls[t] = h2 < THIN * THIN || l2 < SHORT * SHORT ? 2 : h2 < SLIM * SLIM ? 1 : 0;
  }
  if (keep) for (const r of keep) cls.fill(0, r.i0 / 3, r.i1 / 3);
  for (let t = 0; t < nt; t++) n[cls[t]]++;
  if (keep) for (const r of keep) { let q = 0; for (let t = 0, e = r.i0 / 3; t < e; t++) if (!cls[t]) q++; r.i1 = q * 3 + r.i1 - r.i0; r.i0 = q * 3; }
  const out = new I.constructor(I.length), at = [0, n[0] * 3, (n[0] + n[1]) * 3];
  for (let t = 0, o = 0; t < nt; t++, o += 3) { const k = cls[t], w = at[k]; at[k] = w + 3; out[w] = I[o]; out[w + 1] = I[o + 1]; out[w + 2] = I[o + 2]; }
  g.index.array = out;
  return [n[0] * 3, (n[0] + n[1]) * 3, nt * 3];
}

// Split an indexed geometry into square cells (by triangle centroid in x/z) so each part can be
// culled on its own. Returns [{ key, i, j, geometry }]; attributes keep their types.
export function splitGeometry(g, cs) {
  const pos = g.attributes.position.array, idx = g.index.array;
  const nt = idx.length / 3;
  const cellOf = new Int32Array(nt);
  const count = new Map();
  for (let t = 0; t < nt; t++) {
    const a = idx[t * 3] * 3, b = idx[t * 3 + 1] * 3, c = idx[t * 3 + 2] * 3;
    const i = Math.floor((pos[a] + pos[b] + pos[c]) / 3 / cs), j = Math.floor((pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3 / cs);
    const key = (i + 2048) * 4096 + (j + 2048);
    cellOf[t] = key;
    count.set(key, (count.get(key) || 0) + 1);
  }
  const nv = pos.length / 3;
  const remap = new Int32Array(nv), stamp = new Int32Array(nv).fill(-1);
  const names = Object.keys(g.attributes);
  const out = [];
  // counting sort of the triangles by cell
  const keys = [...count.keys()];
  const slot = new Map(keys.map((k, i) => [k, i]));
  const start = new Int32Array(keys.length + 1);
  for (let i = 0; i < keys.length; i++) start[i + 1] = start[i] + count.get(keys[i]);
  const fill = start.slice(0, keys.length);
  const sorted = new Uint32Array(nt);
  for (let t = 0; t < nt; t++) sorted[fill[slot.get(cellOf[t])]++] = t;
  let ci = 0;
  for (const key of keys) {
    const tris = sorted.subarray(start[ci], start[ci + 1]);
    const ntri = tris.length;
    // vertices of this cell
    let n = 0;
    const order = [];
    for (const t of tris) for (let q = 0; q < 3; q++) {
      const v = idx[t * 3 + q];
      if (stamp[v] !== ci) { stamp[v] = ci; remap[v] = n++; order.push(v); }
    }
    const ng = new THREE.BufferGeometry();
    for (const name of names) {
      const at = g.attributes[name], sz = at.itemSize, src = at.array;
      const dst = new src.constructor(n * sz);
      for (let m = 0; m < n; m++) { const v = order[m]; for (let s = 0; s < sz; s++) dst[m * sz + s] = src[v * sz + s]; }
      ng.setAttribute(name, new THREE.BufferAttribute(dst, sz, at.normalized));
    }
    const ni = n > 65535 ? new Uint32Array(ntri * 3) : new Uint16Array(ntri * 3);
    for (let m = 0; m < ntri; m++) { const t = tris[m]; ni[m * 3] = remap[idx[t * 3]]; ni[m * 3 + 1] = remap[idx[t * 3 + 1]]; ni[m * 3 + 2] = remap[idx[t * 3 + 2]]; }
    ng.setIndex(new THREE.BufferAttribute(ni, 1));
    ng.computeBoundingSphere();
    ng.computeBoundingBox();
    out.push({ key, i: Math.floor(key / 4096) - 2048, j: (key % 4096) - 2048, geometry: ng });
    ci++;
  }
  return out;
}

// Outline of a rounded rectangle walking north -> west -> south -> east edges, so
// walls drawn from point i to i+1 face outward. r = corner radii [nw, sw, se, ne].
// Each point: { x, z, nx, nz, k } with k = corner index (or -1 for a sharp corner).
export function rrOutline(x0, z0, x1, z1, r, seg = 3) {
  const out = [];
  const C = [[x0, z0, 1, 1, -Math.PI / 2], [x0, z1, 1, -1, -Math.PI], [x1, z1, -1, -1, -1.5 * Math.PI], [x1, z0, -1, 1, -2 * Math.PI]];
  for (let k = 0; k < 4; k++) {
    const [cx, cz, sx, sz, a0] = C[k];
    const rr = r[k];
    if (!(rr > 0.01)) { out.push({ x: cx, z: cz, nx: 0, nz: 0, k: -1 }); continue; }
    const ox = cx + sx * rr, oz = cz + sz * rr;
    for (let i = 0; i <= seg; i++) {
      const a = a0 - (i / seg) * Math.PI / 2;
      const c = Math.cos(a), s = Math.sin(a);
      out.push({ x: ox + c * rr, z: oz + s * rr, nx: c, nz: s, k });
    }
  }
  return out;
}
// Same outline grown (o > 0) or shrunk (o < 0); keeps the point count of rrOutline(r)
export function rrOffset(x0, z0, x1, z1, r, seg, o) {
  const rr = r.map((v) => (v > 0.01 ? Math.max(0.012, v + o) : 0));
  return rrOutline(x0 - o, z0 - o, x1 + o, z1 + o, rr, seg);
}

const S2L = new Uint8Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  S2L[i] = Math.round((c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)) * 255);
}

function clampByte(v) { return v < 0 ? 0 : v > 255 ? 255 : v | 0; }
function defaultTile(layer) {
  const m = LAYER_META[layer];
  return (m && m.tile) || 4;
}
