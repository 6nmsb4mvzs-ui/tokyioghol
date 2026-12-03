// Fast mesh accumulator. All static city geometry is emitted through this.
// Vertex format: position, normal, uv, color (u8x4), aData = (layer, emissive, flags, occ/threshold)
import * as THREE from 'three';
import { LAYER_META } from './textures.js';

export const F_GROUND = 1;     // wettable, reflective ground
export const F_RIVERCUT = 2;   // discard where the river channel is
export const F_ALWAYS = 4;     // emissive stays on day and night
export const F_GLASS = 8;      // extra glossy
export const F_SWAY = 16;      // foliage: sways in the wind
export const F_NOFADE = 32;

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
    this.cr = 255; this.cg = 255; this.cb = 255;
    this.layer = 0; this.emis = 0; this.flags = 0; this.occ = 0;
  }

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
  at(ox, oy, oz, yaw = 0) { this.ox = ox; this.oy = oy; this.oz = oz; this.c = Math.cos(yaw); this.s = Math.sin(yaw); return this; }
  reset() { return this.at(0, 0, 0, 0); }
  rgb(r, g, b) { this.cr = clampByte(r * 255); this.cg = clampByte(g * 255); this.cb = clampByte(b * 255); return this; }
  // sRGB hex colour -> linear vertex colour
  hex(h) {
    if (typeof h === 'string') h = parseInt(h.slice(1), 16);
    this.cr = S2L[(h >> 16) & 255]; this.cg = S2L[(h >> 8) & 255]; this.cb = S2L[h & 255]; return this;
  }
  white() { this.cr = this.cg = this.cb = 255; return this; }
  mat(layer, emis = 0, flags = 0, occ = 0) { this.layer = layer; this.emis = emis; this.flags = flags; this.occ = occ; return this; }

  // --- low level
  vert(x, y, z, nx, ny, nz, u, v) {
    const i = this.n++;
    const c = this.c, s = this.s;
    const i3 = i * 3;
    this.pos[i3] = this.ox + x * c + z * s;
    this.pos[i3 + 1] = this.oy + y;
    this.pos[i3 + 2] = this.oz - x * s + z * c;
    this.nrm[i3] = nx * c + nz * s;
    this.nrm[i3 + 1] = ny;
    this.nrm[i3 + 2] = -nx * s + nz * c;
    this.uv[i * 2] = u;
    this.uv[i * 2 + 1] = v;
    const i4 = i * 4;
    this.col[i4] = this.cr; this.col[i4 + 1] = this.cg; this.col[i4 + 2] = this.cb; this.col[i4 + 3] = 255;
    this.dat[i4] = this.layer; this.dat[i4 + 1] = this.emis; this.dat[i4 + 2] = this.flags; this.dat[i4 + 3] = this.occ;
    return i;
  }
  tri(a, b, c) { const k = this.ni; this.idx[k] = a; this.idx[k + 1] = b; this.idx[k + 2] = c; this.ni += 3; }

  // Quad from 4 points (counter-clockwise seen from the front). uv: [u0,v0,u1,v1]
  quad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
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
  box(x0, y0, z0, x1, y1, z1, o = null) {
    const tile = (o && o.tile) || defaultTile(this.layer);
    const sides = o && o.sides !== undefined ? o.sides : 15;
    const top = !o || o.top !== false;
    const bottom = o && o.bottom;
    const L0 = this.layer;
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
  // Centred box helper
  cbox(cx, cy, cz, sx, sy, sz, o) {this.box(cx - sx / 2, cy, cz - sz / 2, cx + sx / 2, cy + sy, cz + sz / 2, o); return this; }

  // Oriented box between two points on the ground plane (beam / rail / wire segment)
  beam(ax, ay, az, bx, by, bz, w, h) {
    const dx = bx - ax, dz = bz - az, dy = by - ay;
    const len = Math.hypot(dx, dz) || 1e-6;
    const px = (-dz / len) * w / 2, pz = (dx / len) * w / 2;
    const hh = h / 2;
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
    this.grow((seg + 1) * (rings + 1), seg * rings * 6);
    const base = this.n;
    let h = seed * 9301 + 49297;
    const rnd = () => { h = (h * 9301 + 49297) % 233280; return h / 233280; };
    const jit = [];
    for (let i = 0; i <= seg; i++) jit.push(1 + (rnd() - 0.5) * jitter * 2);
    for (let r = 0; r <= rings; r++) {
      const phi = (r / rings) * Math.PI;
      const sp = Math.sin(phi), cp = Math.cos(phi);
      for (let i = 0; i <= seg; i++) {
        const th = (i / seg) * Math.PI * 2;
        const j = (r === 0 || r === rings) ? 1 : jit[i % seg] * (1 + (rnd() - 0.5) * jitter);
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
      this.quad(x0, y, z1, x1, y, z1, rx1, yt, zm, rx0, yt, zm, 0, 0, w / tile, r / tile * 1.3);
      // north slope
      this.quad(x1, y, z0, x0, y, z0, rx0, yt, zm, rx1, yt, zm, 0, 0, w / tile, r / tile * 1.3);
      // east/west triangles
      this.triFace(x1, y, z1, x1, y, z0, rx1, yt, zm, d / tile, r / tile);
      this.triFace(x0, y, z0, x0, y, z1, rx0, yt, zm, d / tile, r / tile);
    } else {
      const r = w / 2;
      const rz0 = z0 + r, rz1 = z1 - r, xm = (x0 + x1) / 2;
      this.quad(x1, y, z1, x1, y, z0, xm, yt, rz0, xm, yt, rz1, 0, 0, d / tile, r / tile * 1.3);
      this.quad(x0, y, z0, x0, y, z1, xm, yt, rz1, xm, yt, rz0, 0, 0, d / tile, r / tile * 1.3);
      this.triFace(x0, y, z1, x1, y, z1, xm, yt, rz1, w / tile, r / tile);
      this.triFace(x1, y, z0, x0, y, z0, xm, yt, rz0, w / tile, r / tile);
    }
    return this;
  }
  // Gable roof; ridge along x if alongX
  gableRoof(x0, z0, x1, z1, y, h, alongX, overhang = 0.4, tile = 3, gableLayer = null) {
    x0 -= overhang; z0 -= overhang; x1 += overhang; z1 += overhang;
    const yt = y + h;
    if (alongX) {
      const zm = (z0 + z1) / 2, w = x1 - x0, r = (z1 - z0) / 2;
      this.quad(x0, y, z1, x1, y, z1, x1, yt, zm, x0, yt, zm, 0, 0, w / tile, r / tile * 1.3);
      this.quad(x1, y, z0, x0, y, z0, x0, yt, zm, x1, yt, zm, 0, 0, w / tile, r / tile * 1.3);
      const L0 = this.layer; if (gableLayer !== null) this.layer = gableLayer;
      this.triFace(x1 - overhang, y, z1 - overhang, x1 - overhang, y, z0 + overhang, x1 - overhang, yt, zm, 1, 1);
      this.triFace(x0 + overhang, y, z0 + overhang, x0 + overhang, y, z1 - overhang, x0 + overhang, yt, zm, 1, 1);
      this.layer = L0;
    } else {
      const xm = (x0 + x1) / 2, d = z1 - z0, r = (x1 - x0) / 2;
      this.quad(x1, y, z1, x1, y, z0, xm, yt, z0, xm, yt, z1, 0, 0, d / tile, r / tile * 1.3);
      this.quad(x0, y, z0, x0, y, z1, xm, yt, z1, xm, yt, z0, 0, 0, d / tile, r / tile * 1.3);
      const L0 = this.layer; if (gableLayer !== null) this.layer = gableLayer;
      this.triFace(x0 + overhang, y, z1 - overhang, x1 - overhang, y, z1 - overhang, xm, yt, z1 - overhang, 1, 1);
      this.triFace(x1 - overhang, y, z0 + overhang, x0 + overhang, y, z0 + overhang, xm, yt, z0 + overhang, 1, 1);
      this.layer = L0;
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

  toGeometry() {
    const g = new THREE.BufferGeometry();
    const n = this.n;
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.slice(0, n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nrm.slice(0, n * 3), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(this.uv.slice(0, n * 2), 2));
    g.setAttribute('color', new THREE.BufferAttribute(this.col.slice(0, n * 4), 4, true));
    g.setAttribute('aData', new THREE.BufferAttribute(this.dat.slice(0, n * 4), 4));
    g.setIndex(new THREE.BufferAttribute(this.idx.slice(0, this.ni), 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
  clear() { this.n = 0; this.ni = 0; this.reset(); }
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
