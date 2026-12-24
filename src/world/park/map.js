// The ground of a park: a height field on a 1 m grid (soft hills, natural shores, stream beds,
// level where something is built or paved) and what covers it (paths, trails, lawn, meadow, wood
// floor), kept as pictures the ground's shader paints from. The mesh, the walker, the animals and
// the plants all read the same heights.
import { fbm, valueNoise, clamp, smoothstep } from '../../core/rng.js';

export const CURB = 0.14;
const S01 = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const segD = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1e-9; let t = ((x - ax) * dx + (z - az) * dz) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - ax - dx * t, z - az - dz * t); };

// a smooth line through points, about every `step` metres
export function curve(P, step = 2, closed = false) {
  if (P.length < 3 && !closed) { const out = []; for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 0; k < n; k++) out.push(a.map((v, j) => v + (b[j] - v) * k / n)); } out.push([...P[P.length - 1]]); return out; }
  const out = [], n = P.length, at = (i) => (closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), m = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; out.push(b.map((v, j) => j < 2 ? 0.5 * (2 * v + (-a[j] + c[j]) * t + (2 * a[j] - 5 * v + 4 * c[j] - d[j]) * t2 + (-a[j] + 3 * v - 3 * c[j] + d[j]) * t3) : v + (c[j] - v) * t)); }
  }
  if (!closed) out.push([...P[n - 1]]);
  return out;
}
export const polySD = (P, x, z) => { let d = 1e9, inn = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; d = Math.min(d, segD(x, z, a[0], a[1], b[0], b[1])); if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) inn = !inn; } return inn ? -d : d; };
// an uneven round outline
export function blobPoly(x, z, rx, rz, seed, rough = 0.16, n = 40, yaw = 0) {
  const out = [], c = Math.cos(yaw), s = Math.sin(yaw);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = 1 + rough * (Math.sin(a * 2 + seed) * 0.6 + Math.sin(a * 3 + seed * 2.3) * 0.5 + Math.sin(a * 5 + seed * 4.1) * 0.3), u = Math.cos(a) * rx * k, v = Math.sin(a) * rz * k; out.push([x + u * c + v * s, z - u * s + v * c]); }
  return out;
}

const PAINT = { foot: 0, trail: 1, stone: 2 };
export class ParkMap {
  constructor(id, r, seed) {
    this.id = id; Object.assign(this, { x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1 }); this.seed = seed;
    const W = r.x1 - r.x0, D = r.z1 - r.z0; this.nx = Math.round(W / 4) * 4; this.nz = Math.round(D / 4) * 4; this.dx = W / this.nx; this.dz = D / this.nz;
    const N = this.N = (this.nx + 1) * (this.nz + 1); this.hill = new Float32Array(N); this.keep = new Uint8Array(N); this.pin = new Float32Array(N).fill(NaN);
    this.tx = this.nx * 2; this.tz = this.nz * 2; const M = this.tx * this.tz;
    this.sd = [0, 1, 2].map(() => new Float32Array(M).fill(-4)); this.cover = new Float32Array(M).fill(0.25); this.wear = new Float32Array(M); this.gravel = new Float32Array(M); this.moss = new Float32Array(M);
    this.ponds = []; this.streams = []; this.paths = []; this.pads = []; this.done = false;
  }
  has(x, z, m = 0) { return x > this.x0 + m && x < this.x1 - m && z > this.z0 + m && z < this.z1 - m; }
  // go through the texels of a box
  each(x0, z0, x1, z1, f) {
    const sx = this.dx / 2, sz = this.dz / 2, i0 = Math.max(0, Math.floor((x0 - this.x0) / sx)), i1 = Math.min(this.tx - 1, Math.ceil((x1 - this.x0) / sx)), j0 = Math.max(0, Math.floor((z0 - this.z0) / sz)), j1 = Math.min(this.tz - 1, Math.ceil((z1 - this.z0) / sz));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) f(j * this.tx + i, this.x0 + (i + 0.5) * sx, this.z0 + (j + 0.5) * sz);
  }
  // distance inside the edge of a path hw wide each side from a to b
  stamp(sd, a, b, hw, m, gr) {
    const sx = this.dx / 2, sz = this.dz / 2, i0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - m - this.x0) / sx)), i1 = Math.min(this.tx - 1, Math.ceil((Math.max(a[0], b[0]) + m - this.x0) / sx)), j0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - m - this.z0) / sz)), j1 = Math.min(this.tz - 1, Math.ceil((Math.max(a[1], b[1]) + m - this.z0) / sz));
    const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1e-9, G = this.gravel, m2 = m * m;
    for (let j = j0; j <= j1; j++) {
      const z = this.z0 + (j + 0.5) * sz - a[1];
      for (let i = i0, k = j * this.tx + i0; i <= i1; i++, k++) {
        const x = this.x0 + (i + 0.5) * sx - a[0]; let t = (x * dx + z * dz) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; const u = x - dx * t, v = z - dz * t, q = u * u + v * v; if (q > m2) continue;
        const d = hw - Math.sqrt(q); if (d > sd[k]) { sd[k] = d; if (gr >= 0 && d > -1) G[k] = gr; }
      }
    }
  }
  nodes(x0, z0, x1, z1, f) {
    const i0 = Math.max(0, Math.floor((x0 - this.x0) / this.dx)), i1 = Math.min(this.nx, Math.ceil((x1 - this.x0) / this.dx)), j0 = Math.max(0, Math.floor((z0 - this.z0) / this.dz)), j1 = Math.min(this.nz, Math.ceil((z1 - this.z0) / this.dz));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) f(j * (this.nx + 1) + i, this.x0 + i * this.dx, this.z0 + j * this.dz);
  }
  // --- what the plan says
  mound(x, z, rx, rz, h, yaw = 0) { const c = Math.cos(yaw), s = Math.sin(yaw), R = Math.max(rx, rz); this.nodes(x - R, z - R, x + R, z + R, (k, X, Z) => { const u = ((X - x) * c - (Z - z) * s) / rx, v = ((X - x) * s + (Z - z) * c) / rz, d = Math.hypot(u, v); if (d < 1) this.hill[k] += h * S01(1 - d); }); return this; }
  // kind: foot (light asphalt), trail (earth, o.gravel 0..1), stone; o.soft: rides over the hills
  path(pts, w, kind, o = {}) {
    const sd = this.sd[PAINT[kind]], P = { pts, w, kind, closed: !!o.closed, soft: kind === 'trail' && !o.level, ...o }; this.paths.push(P);
    const n = pts.length, hw = w / 2;
    for (let i = 0; i < (P.closed ? n : n - 1); i++) {
      const a = pts[i], b = pts[(i + 1) % n], m = hw + 4;
      this.stamp(sd, a, b, hw, m, kind === 'trail' ? o.gravel || 0 : -1);
      if (!P.soft) this.nodes(Math.min(a[0], b[0]) - m, Math.min(a[1], b[1]) - m, Math.max(a[0], b[0]) + m, Math.max(a[1], b[1]) + m, (k, x, z) => { if (segD(x, z, a[0], a[1], b[0], b[1]) < hw + 0.9) this.keep[k] = 1; });
    }
    return P;
  }
  // a paved or bare area; sdf(x, z): distance inside its edge
  area(x0, z0, x1, z1, kind, sdf, o = {}) { const sd = this.sd[PAINT[kind]]; this.each(x0 - 4, z0 - 4, x1 + 4, z1 + 4, (k, x, z) => { const d = sdf(x, z); if (d > sd[k]) { sd[k] = d; if (kind === 'trail' && d > -1) this.gravel[k] = o.gravel || 0; } }); if (o.level !== false) this.level(x0, z0, x1, z1); return this; }
  rectArea(x0, z0, x1, z1, kind, o) { return this.area(x0, z0, x1, z1, kind, (x, z) => { const ax = Math.min(x - x0, x1 - x), az = Math.min(z - z0, z1 - z); return ax < 0 && az < 0 ? -Math.hypot(ax, az) : Math.min(ax, az); }, o); }
  discArea(x, z, rx, rz, kind, o) { return this.area(x - rx, z - rz, x + rx, z + rz, kind, (X, Z) => (1 - Math.hypot((X - x) / rx, (Z - z) / rz)) * Math.min(rx, rz), o); }
  // level ground for something that is built there
  level(x0, z0, x1, z1, tag = null) { this.nodes(x0, z0, x1, z1, (k, x, z) => { if (x >= x0 - 1 && x <= x1 + 1 && z >= z0 - 1 && z <= z1 + 1) this.keep[k] = 1; }); if (tag) this.pads.push({ x0, z0, x1, z1, tag }); return this; }
  // 0 mown lawn .. 0.5 meadow .. 1 wood floor
  ground(x0, z0, x1, z1, f) { this.each(x0, z0, x1, z1, (k, x, z) => { const v = f(x, z, this.cover[k]); if (v !== undefined && v !== null) this.cover[k] = v; }); return this; }
  bare(x, z, r, a = 1) { this.each(x - r, z - r, x + r, z + r, (k, X, Z) => { const d = Math.hypot(X - x, Z - z) / r; if (d < 1) this.wear[k] = Math.min(1, Math.max(this.wear[k], a * S01((1 - d) * 1.6))); }); return this; }
  mossy(x, z, r, a = 1) { this.each(x - r, z - r, x + r, z + r, (k, X, Z) => { const d = Math.hypot(X - x, Z - z) / r; if (d < 1) this.moss[k] = Math.max(this.moss[k], a * S01((1 - d) * 1.8)); }); return this; }
  // still water: sd(x, z) negative inside; water: its level; depth; bank: how far its shore reaches
  pond(o) { this.ponds.push({ depth: 0.9, bank: 3.6, ...o, sd: o.sd || ((x, z) => polySD(o.poly, x, z)) }); return this; }
  // a stream: points [x, z, level of its water], w: width. A big drop between two points is a fall
  stream(pts, w, o = {}) { const P = curve(pts, 0.8); this.streams.push({ pts: P, w, raw: pts, ...o }); return this; }

  // --- heights
  finish() {
    const { nx, nz } = this, row = nx + 1, N = this.N, H = this.h = new Float32Array(N), D = new Float32Array(N);
    // distance to anything level (two passes over the grid)
    for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) D[k] = this.keep[k] ? 0 : Math.min(i, j, nx - i, nz - j) < 3 ? 0 : 1e3;
    const S2 = Math.SQRT2;
    for (let j = 1; j <= nz; j++) for (let i = 1; i < nx; i++) { const k = j * row + i; D[k] = Math.min(D[k], D[k - 1] + 1, D[k - row] + 1, D[k - row - 1] + S2, D[k - row + 1] + S2); }
    for (let j = nz - 1; j >= 0; j--) for (let i = nx - 1; i > 0; i--) { const k = j * row + i; D[k] = Math.min(D[k], D[k + 1] + 1, D[k + row] + 1, D[k + row + 1] + S2, D[k + row - 1] + S2); }
    this.D = D;
    for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) {
      const x = this.x0 + i * this.dx, z = this.z0 + j * this.dz;
      const uneven = (fbm(x * 0.055, z * 0.055, 3, this.seed) - 0.5) * 0.7 + (valueNoise(x * 0.27, z * 0.27, this.seed + 9) - 0.5) * 0.09;
      H[k] = CURB + (this.hill[k] + uneven * Math.min(1, 0.5 + Math.abs(this.hill[k]) * 0.3)) * S01((D[k] - 0.4) / 9);
    }
    // the water finds its level: a spring just under its rim, a stream always a little lower than
    // its lower bank, and down to where it ends
    const hAt = (x, z) => { const u = clamp(Math.round((x - this.x0) / this.dx), 0, nx), v = clamp(Math.round((z - this.z0) / this.dz), 0, nz); return H[v * row + u]; };
    for (const p of this.ponds) if (p.auto) { let lo = 1e9; for (const q of p.poly) lo = Math.min(lo, hAt(q[0], q[1])); p.water = lo - 0.1; }
    let prev = null;
    for (const s of this.streams) {
      const P = s.pts, n = P.length; let L = s.from ? s.from.water : prev[prev.length - 1][2] - (s.drop || 0);
      for (let i = 0; i < n; i++) {
        const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ox = -(b[1] - a[1]) / l * (s.w / 2 + 3), oz = (b[0] - a[0]) / l * (s.w / 2 + 3);
        L = Math.min(L - 0.003, Math.min(hAt(P[i][0] + ox, P[i][1] + oz), hAt(P[i][0] - ox, P[i][1] - oz)) - 0.14); if (i < 3 && s.from) L = s.from.water; P[i][2] = L;
      }
      if (s.to) { const e = s.to.water; for (let i = 0; i < n; i++) P[i][2] = Math.max(P[i][2], e); for (let i = n - 1, y = e; i >= 0; i--) { y = Math.min(y + 0.055, P[i][2]); P[i][2] = Math.min(P[i][2], Math.max(y, e)); } }
      prev = P;
    }
    // the banks go down (or up) to the water and its bed lies under it
    for (const s of this.streams) {
      const hw = s.w / 2, R = hw + 5, best = new Map(); let xa = 1e9, xb = -1e9, za = 1e9, zb = -1e9;
      s.pts.forEach((p, i) => {
        const q = s.pts[Math.min(i + 1, s.pts.length - 1)];
        xa = Math.min(xa, p[0]); xb = Math.max(xb, p[0]); za = Math.min(za, p[1]); zb = Math.max(zb, p[1]);
        this.nodes(p[0] - R, p[1] - R, p[0] + R, p[1] + R, (k, x, z) => {
          const dx = q[0] - p[0], dz = q[1] - p[1], l = dx * dx + dz * dz || 1e-9, t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / l, 0, 1), d = Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t);
          const e = best.get(k); if (!e || d < e[0]) best.set(k, [d, p[2] + (q[2] - p[2]) * t]);
        });
      });
      s.box = [xa - R, za - R, xb + R, zb + R];
      for (const [k, [d, L]] of best) {
        const u = d / hw, bank = u < 1 ? L - 0.05 - (s.deep || 0.3) * (1 - u * u) : L - 0.05 + Math.min(0.24, (d - hw) * 0.32) + 0;
        H[k] = u < 1.2 ? bank : bank + (H[k] - bank) * S01((d - hw * 1.2) / (this.keep[k] ? 1.6 : 4.2));
        D[k] = Math.min(D[k], d - hw);
      }
    }
    for (const p of this.ponds) {
      const b = p.box = p.box || [Math.min(...p.poly.map((q) => q[0])), Math.min(...p.poly.map((q) => q[1])), Math.max(...p.poly.map((q) => q[0])), Math.max(...p.poly.map((q) => q[1]))];
      this.nodes(b[0] - 9, b[1] - 9, b[2] + 9, b[3] + 9, (k, x, z) => {
        const d = p.sd(x, z); if (d > p.bank + 3) return;
        if (p.walled) { H[k] = d < 0.2 ? p.water - 0.4 - 0.8 * S01(-d / 5) : H[k]; return; }
        const w = (valueNoise(x * 0.35, z * 0.35, 5) - 0.5) * 0.8 + (valueNoise(x * 1.1, z * 1.1, 7) - 0.5) * 0.3, e = d + w;
        if (e < 0) H[k] = p.water - 0.03 - p.depth * S01(-e / 7) - Math.min(0.12, -e * 0.2);
        else { const up = p.water - 0.03 + e * 0.17 + (H[k] - p.water) * 0.0; H[k] = this.keep[k] && d > 1 ? Math.min(H[k], p.water + e * 0.6) : H[k] + (Math.min(H[k], up) - H[k]) * (1 - S01((e - p.bank) / 3)); }
        D[k] = Math.min(D[k], Math.max(0, d));
      });
    }
    for (let k = 0; k < N; k++) if (this.pin[k] === this.pin[k]) H[k] = this.pin[k];
    // where there is water, and how high it stands
    const WL = this.wl = new Float32Array(N).fill(NaN);
    for (const s of this.streams) for (const p of s.pts) this.nodes(p[0] - s.w, p[1] - s.w, p[0] + s.w, p[1] + s.w, (k, x, z) => { if (Math.hypot(x - p[0], z - p[1]) < s.w / 2 + 0.9) WL[k] = WL[k] === WL[k] ? Math.max(WL[k], p[2]) : p[2]; });
    for (const p of this.ponds) this.nodes(p.box[0] - 3, p.box[1] - 3, p.box[2] + 3, p.box[3] + 3, (k, x, z) => { if (p.sd(x, z) < 2.4) WL[k] = p.water; });
    // 4 m squares that are (nearly) flat are drawn as two triangles: their inner points are laid onto them
    const cx = nx / 4, cz = nz / 4; this.fine = new Uint8Array(cx * cz);
    for (let cj = 0; cj < cz; cj++) for (let ci = 0; ci < cx; ci++) {
      const o = cj * 4 * row + ci * 4, a = H[o], b = H[o + 4], c = H[o + 4 * row], d = H[o + 4 * row + 4]; let e = 0;
      for (let v = 0; v <= 4 && e < 0.045; v++) for (let u = 0; u <= 4; u++) e = Math.max(e, Math.abs(H[o + v * row + u] - tri(a, b, c, d, u / 4, v / 4)));
      if (e >= 0.045) this.fine[cj * cx + ci] = 1;
    }
    for (let cj = 0; cj < cz; cj++) for (let ci = 0; ci < cx; ci++) if (!this.fine[cj * cx + ci]) {
      const o = cj * 4 * row + ci * 4, a = H[o], b = H[o + 4], c = H[o + 4 * row], d = H[o + 4 * row + 4];
      for (let v = 0; v <= 4; v++) for (let u = 0; u <= 4; u++) if ((u % 4 || v % 4)) H[o + v * row + u] = tri(a, b, c, d, u / 4, v / 4);
    }
    // paths end at the water (a bridge carries them over)
    for (const s of this.streams) for (const p of s.pts) this.each(p[0] - s.w, p[1] - s.w, p[0] + s.w, p[1] + s.w, (k, x, z) => { const d = Math.hypot(x - p[0], z - p[1]) - s.w / 2 - 0.25; if (d < 3) for (const c of this.sd) c[k] = Math.min(c[k], d); });
    for (const p of this.ponds) this.each(p.box[0] - 4, p.box[1] - 4, p.box[2] + 4, p.box[3] + 4, (k, x, z) => { const d = p.sd(x, z) - 0.4; if (d < 3) for (const c of this.sd) c[k] = Math.min(c[k], d); });
    this.done = true; return this;
  }
  // the ground's height in the world at a point (on the triangles that are drawn)
  y(x, z) {
    const u = clamp((x - this.x0) / this.dx, 0, this.nx - 1e-6), v = clamp((z - this.z0) / this.dz, 0, this.nz - 1e-6), i = Math.floor(u), j = Math.floor(v), o = j * (this.nx + 1) + i, H = this.h;
    return tri(H[o], H[o + 1], H[o + this.nx + 1], H[o + this.nx + 2], u - i, v - j);
  }
  // still or running water over the ground there: its level, or null
  water(x, z) {
    const L = this.wl[clamp(Math.round((z - this.z0) / this.dz), 0, this.nz) * (this.nx + 1) + clamp(Math.round((x - this.x0) / this.dx), 0, this.nx)];
    return L === L && this.y(x, z) < L - 0.01 ? L : null;
  }
  nearStream(s, x, z) { let d = 1e9, L = 0; for (const p of s.pts) { const e = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (e < d) { d = e; L = p[2]; } } return [Math.sqrt(d), L]; }
  // metres to the nearest path, pad, water or edge; negative on it
  room(x, z) {
    const u = clamp(Math.round((x - this.x0) / this.dx), 0, this.nx), v = clamp(Math.round((z - this.z0) / this.dz), 0, this.nz); return Math.min(this.D[v * (this.nx + 1) + u], -this.paint(1, x, z));
  }
  tex(x, z) { return clamp(Math.floor((z - this.z0) / this.dz * 2), 0, this.tz - 1) * this.tx + clamp(Math.floor((x - this.x0) / this.dx * 2), 0, this.tx - 1); }
  paint(c, x, z) { return this.sd[c][this.tex(x, z)]; }
  coverAt(x, z) { return this.cover[this.tex(x, z)]; }
  onPath(x, z, m = 0) { const k = this.tex(x, z); return Math.max(this.sd[0][k], this.sd[1][k], this.sd[2][k]) > -m; }
  slope(x, z) { return Math.hypot(this.y(x + 0.7, z) - this.y(x - 0.7, z), this.y(x, z + 0.7) - this.y(x, z - 0.7)) / 1.4; }

  // --- for the shader: distances to the paths' edges and the cover; bare soil, gravel, moss, wet shore
  pictures() {
    const M = this.tx * this.tz, a = new Uint8Array(M * 4), b = new Uint8Array(M * 4), e = (d) => clamp(Math.round((0.5 + d / 8) * 255), 0, 255);
    this.each(this.x0, this.z0, this.x1, this.z1, (k, x, z) => {
      const o = k * 4; a[o] = e(this.sd[0][k]); a[o + 1] = e(this.sd[1][k]); a[o + 2] = e(this.sd[2][k]); a[o + 3] = Math.round(clamp(this.cover[k], 0, 1) * 255);
      b[o] = Math.round(clamp(this.wear[k], 0, 1) * 255); b[o + 1] = Math.round(this.gravel[k] * 255); b[o + 2] = Math.round(this.moss[k] * 255); b[o + 3] = 0;
    });
    const shore = (x0, z0, x1, z1, f) => this.each(x0, z0, x1, z1, (k, x, z) => { const v = f(x, z); if (v > 0) b[k * 4 + 3] = Math.max(b[k * 4 + 3], Math.round(Math.min(1, v) * 255)); });
    for (const p of this.ponds) if (!p.walled) shore(p.box[0] - 5, p.box[1] - 5, p.box[2] + 5, p.box[3] + 5, (x, z) => (1 - smoothstep(0.15, 0.55, this.y(x, z) - p.water)) * (1 - smoothstep(0.7, 3.4 + 1.3 * Math.sin(x * 0.55 + z * 0.23) + 0.8 * Math.sin(z * 0.8 - x * 0.31), p.sd(x, z))));
    for (const s of this.streams) for (const p of s.pts) shore(p[0] - s.w, p[1] - s.w, p[0] + s.w, p[1] + s.w, (x, z) => (Math.hypot(x - p[0], z - p[1]) < s.w * 0.5 + 0.9 ? 1 - smoothstep(0.1, 0.3, this.y(x, z) - p[2]) : 0));
    return { a, b, w: this.tx, h: this.tz };
  }
  // (what only the building of the park needed)
  release() { this.hill = this.keep = this.pin = this.wear = this.gravel = this.moss = null; }
  heights16() { return { data: this.h, w: this.nx + 1, h: this.nz + 1 }; }
  // the mesh, tile by tile: f({ pos, nor, uv, idx }) for every 64 m
  tiles(f, T = 16) {
    const row = this.nx + 1, H = this.h, cx = this.nx / 4, cz = this.nz / 4;
    const nrm = (i, j) => { const a = H[j * row + Math.max(0, i - 1)], b = H[j * row + Math.min(this.nx, i + 1)], c = H[Math.max(0, j - 1) * row + i], d = H[Math.min(this.nz, j + 1) * row + i], x = (a - b) / (2 * this.dx), z = (c - d) / (2 * this.dz), l = Math.hypot(x, 1, z); return [x / l, 1 / l, z / l]; };
    for (let tj = 0; tj < cz; tj += T) for (let ti = 0; ti < cx; ti += T) {
      const pos = [], nor = [], uv = [], idx = [], seen = new Map();
      const v = (i, j) => { const k = j * row + i; let q = seen.get(k); if (q === undefined) { q = pos.length / 3; seen.set(k, q); const x = this.x0 + i * this.dx, z = this.z0 + j * this.dz; pos.push(x, H[k], z); nor.push(...nrm(i, j)); uv.push(x / 4, -z / 4); } return q; };
      for (let cj = tj; cj < Math.min(cz, tj + T); cj++) for (let ci = ti; ci < Math.min(cx, ti + T); ci++) {
        const s = this.fine[cj * cx + ci] ? 1 : 4;
        for (let b = 0; b < 4; b += s) for (let a = 0; a < 4; a += s) { const i = ci * 4 + a, j = cj * 4 + b, p = v(i, j), q = v(i + s, j), r = v(i, j + s), t = v(i + s, j + s); idx.push(p, r, q, q, r, t); }
      }
      f({ pos, nor, uv, idx, x: ti * 4, z: tj * 4 });
    }
  }
}
// height inside a square cut along its (1,0)-(0,1) diagonal: a (0,0), b (1,0), c (0,1), d (1,1)
function tri(a, b, c, d, u, v) { return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); }
