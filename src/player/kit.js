// What the player carries, as shapes: the skateboard (deck, trucks that turn, wheels that spin), the
// backpack with its straps, zips, pockets and spray cans, the umbrella and the phone.
import * as THREE from 'three';
import { REG, palUV, PAL_I, uvR } from './skin.js';
import { fitTrunk } from '../wear/rig.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scl = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const perp = (ax) => { const u = norm(cross(ax, Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])); return [u, cross(ax, u)]; };
const W = (b) => [[b, 1]];
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const wave = (x, s) => Math.sin(x + s * 2.1) * 0.5 + Math.sin(x * 2.3 + s * 5.3) * 0.3 + Math.sin(x * 4.9 + s * 1.7) * 0.2;

// skeleton in model space (feet at the origin, facing +Z); every rest rotation is identity
export class Builder {
  constructor(bi) { this.bi = bi; this.P = []; this.UV = []; this.SI = []; this.SW = []; this.sm = []; this.W = []; this.tris = [[], [], []]; this.isl = 0; this.part = ''; this.parts = []; this.ao = []; this.shade = 1; }
  vert(p, uv, w, isl) {
    const i = this.P.length / 3;
    this.P.push(p[0], p[1], p[2]); this.UV.push(uv[0], uv[1]); this.W.push(w); this.sm.push(isl); this.parts.push(this.part); this.ao.push(this.shade);
    const ws = [];
    for (const [b, x] of w) {
      if (x <= 1e-4) continue;
      const k = this.bi[b];
      if (k === undefined) throw new Error('no bone ' + b);
      const e = ws.find((q) => q[0] === k);
      if (e) e[1] += x; else ws.push([k, x]);
    }
    ws.sort((a, b) => b[1] - a[1]); ws.length = Math.min(ws.length, 4);
    const sum = ws.reduce((s, q) => s + q[1], 0) || 1;
    for (let k = 0; k < 4; k++) { this.SI.push(ws[k] ? ws[k][0] : 0); this.SW.push(ws[k] ? ws[k][1] / sum : 0); }
    return i;
  }
  pos(i) { return [this.P[i * 3], this.P[i * 3 + 1], this.P[i * 3 + 2]]; }
  // flip triangles [t0, end) so they face away from ref (per-triangle ref via refOf) or along dir
  orient(mat, t0, o) {
    const T = this.tris[mat];
    let S = 0;
    for (let t = t0; t < T.length; t += 3) {
      const a = this.pos(T[t]), b = this.pos(T[t + 1]), c = this.pos(T[t + 2]);
      const n = cross(sub(b, a), sub(c, a));
      if (o.dir) S += dot(n, o.dir);
      else { const r = o.refOf ? o.refOf(t) : o.ref; S += dot(n, sub(scl(add(add(a, b), c), 1 / 3), r)); }
    }
    if (S < 0) for (let t = t0; t < T.length; t += 3) { const x = T[t + 1]; T[t + 1] = T[t + 2]; T[t + 2] = x; }
  }
  // (nr+1)×(nc+1) vertex surface; f(i, j) → { p, uv, w }; optional fan caps on the first/last row
  grid(nr, nc, f, o = {}) {
    const mat = o.mat || 0, T = this.tris[mat], isl = o.island || ++this.isl;
    const idx = [], all = [];
    for (let i = 0; i <= nr; i++) {
      const row = [];
      for (let j = 0; j <= nc; j++) { const q = f(i, j); const k = this.vert(q.p, q.uv, q.w, isl); row.push(k); all.push(k); }
      idx.push(row);
    }
    let cen = [0, 0, 0];
    for (const k of all) cen = add(cen, this.pos(k));
    cen = scl(cen, 1 / all.length);
    const t0 = T.length, rowOf = [];
    for (let i = 0; i < nr; i++) {
      for (let j = 0; j < nc; j++) {
        const a = idx[i][j], b = idx[i + 1][j], c = idx[i + 1][j + 1], d = idx[i][j + 1];
        T.push(a, b, c, a, c, d); rowOf.push(i, i);
      }
    }
    if (o.refRow) this.orient(mat, t0, { refOf: (t) => o.refRow(rowOf[(t - t0) / 3]) });
    else this.orient(mat, t0, { ref: o.ref || cen, dir: o.dir });
    const cap = (row, spec) => {
      const t1 = T.length, U = typeof spec.uv === 'function' ? spec.uv : () => spec.uv;
      let c = spec.p;
      if (!c) { c = [0, 0, 0]; for (let j = 0; j < nc; j++) c = add(c, this.pos(row[j])); c = scl(c, 1 / nc); }
      const ci = spec.smooth ? isl : ++this.isl;
      const cv = this.vert(c, U(c), this.W[row[0]], ci);
      const rv = row.map((k) => this.vert(this.pos(k), U(this.pos(k)), this.W[k], ci));
      for (let j = 0; j < nc; j++) T.push(cv, rv[j], rv[j + 1]);
      this.orient(mat, t1, { ref: o.ref || cen });
    };
    if (o.capStart) cap(idx[0], o.capStart);
    if (o.capEnd) cap(idx[nr], o.capEnd);
    return idx;
  }
  finish(occ = []) {
    const P = this.P, nV = P.length / 3, N = new Float32Array(nV * 3);
    const all = this.tris[1].concat(this.tris[0], this.tris[2]);   // (1: only with the board on the bag, 2: only without)
    for (let t = 0; t < all.length; t += 3) {
      const a = this.pos(all[t]), b = this.pos(all[t + 1]), c = this.pos(all[t + 2]);
      const n = cross(sub(b, a), sub(c, a));
      for (const k of [all[t], all[t + 1], all[t + 2]]) { N[k * 3] += n[0]; N[k * 3 + 1] += n[1]; N[k * 3 + 2] += n[2]; }
    }
    // smooth across uv seams within each island
    const acc = new Map();
    for (let i = 0; i < nV; i++) {
      const key = this.sm[i] + '|' + Math.round(P[i * 3] * 1e4) + ',' + Math.round(P[i * 3 + 1] * 1e4) + ',' + Math.round(P[i * 3 + 2] * 1e4);
      let e = acc.get(key);
      if (!e) acc.set(key, (e = [0, 0, 0, []]));
      e[0] += N[i * 3]; e[1] += N[i * 3 + 1]; e[2] += N[i * 3 + 2]; e[3].push(i);
    }
    for (const e of acc.values()) {
      const l = Math.hypot(e[0], e[1], e[2]) || 1;
      for (const i of e[3]) { N[i * 3] = e[0] / l; N[i * 3 + 1] = e[1] / l; N[i * 3 + 2] = e[2] / l; }
    }
    // baked ambient occlusion from capsules that stand in for the body parts (rest pose)
    const C = new Float32Array(nV * 3);
    for (let i = 0; i < nV; i++) {
      const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], n = [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]], part = this.parts[i];
      let o = 0;
      for (const q of occ) {
        if (q.skip.includes(part)) continue;
        const ab = sub(q.b, q.a), t = clamp01(dot(sub(p, q.a), ab) / (dot(ab, ab) || 1));
        const d = sub(add(q.a, scl(ab, t)), p), l = Math.hypot(d[0], d[1], d[2]);
        if (l < q.r * 1.02) continue;
        const cs = dot(n, d) / l;
        if (cs <= 0) continue;
        o += cs * (q.r * q.r) / (l * l) * (q.k || 1);
      }
      const k = Math.max(0.36, 1 - 0.85 * Math.min(1, o)) * (0.9 + 0.1 * (n[1] * 0.5 + 0.5)) * this.ao[i];
      C[i * 3] = C[i * 3 + 1] = C[i * 3 + 2] = k;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.UV, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.SI, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.SW, 4));
    g.setIndex(all);
    g.userData.n = this.tris[1].length; g.userData.m = this.tris[0].length;
    return g;
  }
}

// ---------------------------------------------------------------- primitives
// a turned shape along ax from base: prof = [[along, radius], ...]
function lathe(B, base, ax, prof, seg, uvF, w, o = {}) {
  const [pu, pv] = perp(ax);
  return B.grid(prof.length - 1, seg, (i, j) => { const t = (j / seg) * TAU, [h, r] = prof[i], c = Math.cos(t), s = Math.sin(t); return { p: add(add(base, scl(ax, h)), add(scl(pu, c * r), scl(pv, s * r))), uv: uvF(j / seg, 1 - i / (prof.length - 1), r, c, s, h), w }; }, o);
}
// a flat piece with rounded corners and a broken edge: centre c, half sizes h along ax, az, half as thick as t along ay
function slab(B, c, ax, ay, az, hx, hz, t, r, uv, w, n = 4, e = 0.0012, mat = 0) {
  const pts = []; for (let q = 0; q < 4; q++) { const sx = q === 0 || q === 3 ? 1 : -1, sz = q < 2 ? 1 : -1; for (let i = 0; i <= n; i++) { const a = (q + i / n) * Math.PI / 2; pts.push([sx * (hx - r) + r * Math.cos(a), sz * (hz - r) + r * Math.sin(a)]); } }
  const N = pts.length, at = (q, k, y) => { const l = Math.hypot(q[0], q[1]) || 1, m = 1 - k / l; return add(c, add(add(scl(ax, q[0] * m), scl(az, q[1] * m)), scl(ay, y))); }, U = typeof uv === 'function' ? uv : () => uv;
  const rows = [[e, t], [e * 0.3, t - e * 0.3], [0, t - e], [0, -t + e], [e * 0.3, -t + e * 0.3], [e, -t]];
  B.grid(rows.length - 1, N, (i, j) => ({ p: at(pts[j % N], rows[i][0], rows[i][1]), uv: U(pts[j % N][0], pts[j % N][1]), w }), { mat, capStart: { uv: (p) => U(dot(sub(p, c), ax), dot(sub(p, c), az)) }, capEnd: { uv: (p) => U(dot(sub(p, c), ax), dot(sub(p, c), az)) } });
}
// a band or tube along a path; prof(u) gives the outline at each place as [out, across] pairs
function sweep(B, path, prof, nrmF, uvF, wF, o = {}) {
  const L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(...sub(path[i], path[i - 1])));
  const T = L[L.length - 1], fr = path.map((p, i) => { const t = norm(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)])), b = norm(cross(t, nrmF(p, i))); return { n: cross(b, t), b }; }), M = prof(0).length;
  B.grid(path.length - 1, M, (i, j) => { const q = prof(L[i] / T)[j % M], F = fr[i]; return { p: add(path[i], add(scl(F.n, q[0]), scl(F.b, q[1]))), uv: uvF(L[i], j / M, L[i] / T), w: wF(path[i], i) }; }, { ...o, refRow: (i) => scl(add(path[i], path[i + 1]), 0.5) });
}
// outlines for sweeps: a flat band, a soft padded band, a round cord
const band = (hw, t) => [[t, hw], [t, -hw], [-t, -hw], [-t, hw]];
const pad = (hw, t) => [[-t * 0.6, hw * 0.98], [0, hw], [t * 0.7, hw * 0.93], [t, hw * 0.6], [t * 1.06, 0], [t, -hw * 0.6], [t * 0.7, -hw * 0.93], [0, -hw], [-t * 0.6, -hw * 0.98]];
const cord = (r, n = 6) => Array.from({ length: n }, (_, k) => [r * Math.cos(k / n * TAU), r * Math.sin(k / n * TAU)]);
// a smooth line through points
function through(pts, n) {
  const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map((c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t3))); } }
  out.push(pts[pts.length - 1]); return out;
}

// ---------------------------------------------------------------- the skateboard
// In board space: the origin in the middle of the deck, nose towards +Z, grip tape up (+Y). The
// deck, both trucks and the four wheels are bones: the trucks steer, the wheels turn.
// kick: how far the ends rise; the hollow across is only in the shape.
const kick = (z) => { const e = Math.abs(z) - 0.245, R = 0.16, e0 = 0.0576; return e <= 0 ? 0 : e < e0 ? (e * e) / (2 * R) : (e0 * e0) / (2 * R) + (e - e0) * (e0 / R); };
export const BOARD = { L: 0.393, W: 0.101, H: 0.0055, RIDE_Y: 0.0815, TRUCK: 0.213, WHEEL: 0.0265, kick };
export function boardBones() {
  const deck = new THREE.Bone(), trucks = [], wheels = [], y = BOARD.WHEEL - BOARD.RIDE_Y; deck.name = 'deck';
  [1, -1].forEach((s, i) => { const t = new THREE.Bone(); t.name = 'tr' + i; t.rotation.order = 'ZYX'; t.position.set(0, y, s * BOARD.TRUCK); deck.add(t); trucks.push(t); [1, -1].forEach((q, k) => { const w = new THREE.Bone(); w.name = 'wh' + (i * 2 + k); w.position.set(q * 0.085, 0, 0); t.add(w); wheels.push(w); }); });
  return { deck, trucks, wheels, list: [deck, ...trucks, ...wheels] };
}
export function buildBoard(B) {
  const { L, W: Wd, H: h, TRUCK: TZ } = BOARD, bw = W('deck'), AY = BOARD.WHEEL - BOARD.RIDE_Y;
  // the outline: straight sides that draw in a little, blunt round ends (the nose a little fuller)
  const wd = (z) => { const e = (Math.abs(z) - (L - (z > 0 ? 0.118 : 0.126))) / (z > 0 ? 0.118 : 0.126), side = Wd - 0.0022 * sstep(0.1, 0.27, Math.abs(z)); return e <= 0 ? side : side * Math.pow(Math.max(0, 1 - Math.pow(e, 2.35)), 1 / 2.05); };
  const hollow = (b, z) => { const k = 1 - 0.75 * sstep(0.235, 0.33, Math.abs(z)); return 0.0098 * k * Math.pow(Math.abs(b) / Wd, 2.1); };
  const yAt = (b, z) => kick(z) + hollow(b, z);
  // rows closer together towards the ends
  const zs = []; { const n = 17; for (let i = -n; i <= n; i++) { const t = i / n, a = Math.abs(t); zs.push(Math.sign(t) * L * (a < 0.6 ? a * 1.1 : 0.66 + 0.34 * Math.sin(((a - 0.6) / 0.4) * Math.PI / 2))); } }
  const cs = [-1, -0.86, -0.58, -0.25, 0.25, 0.58, 0.86, 1];
  const face = (top) => B.grid(zs.length - 1, cs.length - 1, (i, j) => { const z = zs[i], ins = top ? 0.0012 : 0.0022, w = Math.max(0, wd(z) - ins), b = w * cs[j], zz = z * (1 - ins / L), y = (top ? h : -h) + yAt(b, z), v = (z + L) / (2 * L); return { p: [b, y, zz], uv: uvR(top ? REG.DECKT : REG.DECKB, 0.5 + (top ? 1 : -1) * b / (2 * Wd), v), w: bw }; }, { dir: top ? Y : scl(Y, -1) });
  face(true); face(false);
  // the edge: seven plies, rounded over above and below
  { const loop = []; for (const s of [1, -1]) for (let i = 0; i < zs.length; i++) { const z = zs[s > 0 ? i : zs.length - 1 - i]; if (i || s > 0) loop.push([s * wd(z), z]); }
    const N = loop.length, rows = [[0.0012, h], [0.0003, h - 0.0009], [0, h - 0.0022], [0, -h + 0.0034], [0.0006, -h + 0.0012], [0.0022, -h]]; let len = 0; const U = loop.map((p, i) => (i ? (len += Math.hypot(p[0] - loop[i - 1][0], p[1] - loop[i - 1][1])) : 0));
    B.grid(rows.length - 1, N - 1, (i, j) => { const [b, z] = loop[j], [ins, y] = rows[i], k = Math.max(0, 1 - ins / Math.max(0.004, Math.abs(b))), zz = z * (1 - ins / L); return { p: [b * k, y + yAt(b, z), zz], uv: uvR(REG.PLY, (U[j] / len * 3) % 1 * 0.96 + 0.02, 1 - (h - y) / (2 * h)), w: bw }; }, { ref: [0, 0, 0] }); }
  // bolts through the deck: heads above, nuts below
  const alu = palUV(PAL_I.alu), sat = palUV(PAL_I.satin), gun = palUV(PAL_I.gun), bolt = palUV(PAL_I.bolt), sil = palUV(PAL_I.silver), hole = palUV(PAL_I.hole);
  for (const s of [1, -1]) for (const x of [-0.0206, 0.0206]) for (const z of [-0.027, 0.027]) {
    const c = [x, h + yAt(x, 0), s * TZ + z]; lathe(B, sub(c, [0, 0.0012, 0]), Y, [[0, 0.0046], [0.0016, 0.0044], [0.0019, 0.0036], [0.0012, 0.0014], [0.0008, 0]], 8, (u, v, r) => (r < 0.0016 ? hole : bolt), bw);
  }
  [1, -1].forEach((s, ti) => {
    const tw = W('tr' + ti), A = [0, AY, s * TZ], y0 = -h - 0.0002, P = (x, y, z) => [x, y, s * (TZ + z)];   // (z: outwards, away from the middle)
    B.shade = 0.8;
    // base plate with its holes, the seat of the kingpin and the cup the truck turns in
    slab(B, [0, y0 - 0.0033, s * TZ], X, Y, scl(Z, s), 0.0285, 0.0415, 0.0033, 0.009, alu, bw, 4, 0.0012);
    for (const x of [-0.0206, 0.0206]) for (const z of [-0.027, 0.027]) lathe(B, [x, y0 - 0.0064, s * TZ + z], [0, -1, 0], [[0, 0.0052], [0.004, 0.0052], [0.0046, 0.0044], [0.0046, 0.002], [0.007, 0.002], [0.007, 0]], 6, () => bolt, bw);
    const kp = P(0, y0 - 0.0045, -0.0075), K = norm([0, -0.905, -0.425 * s]);
    lathe(B, kp, K, [[-0.004, 0.0205], [0.003, 0.0185], [0.0075, 0.0162], [0.0082, 0.0145], [0.0082, 0]], 14, () => alu, bw);
    lathe(B, P(0, y0 - 0.005, 0.0235), norm([0, -0.86, -0.5 * s]), [[-0.003, 0.0135], [0.006, 0.0115], [0.0115, 0.0092], [0.0118, 0.0062], [0.007, 0.005]], 12, () => alu, bw);
    // bushings, washers, kingpin and nut
    const at = (d) => add(kp, scl(K, d)), bush = palUV(PAL_I.bush);
    lathe(B, at(0.0084), K, [[0, 0.0142], [0.0015, 0.0142], [0.0015, 0.0126], [0.004, 0.0136], [0.0095, 0.0138], [0.013, 0.0126], [0.0132, 0.008]], 14, (u, v, r, c, q, d) => (d < 0.0014 ? sil : bush), bw);
    lathe(B, at(0.0335), K, [[0, 0.0125], [0.0012, 0.0132], [0.007, 0.0118], [0.0098, 0.0104], [0.0098, 0.0122], [0.0112, 0.0122], [0.0112, 0.0078], [0.0172, 0.0078], [0.0182, 0.0068], [0.0182, 0.0042], [0.0215, 0.004], [0.022, 0]], 12, (u, v, r, c, q, d) => (d < 0.0097 ? bush : sil), bw);
    // the hanger: ring, web, axle housing and the pin that sits in the cup
    const ring = at(0.0275); lathe(B, sub(ring, scl(K, 0.0058)), K, [[0, 0.0118], [0, 0.0172], [0.0014, 0.0186], [0.0102, 0.0186], [0.0116, 0.0172], [0.0116, 0.0118]], 16, () => alu, tw);
    { const n = 4, C = 14; B.grid(n, C, (i, j) => { const t = i / n, a = (j / C) * TAU, c = add(scl(ring, 1 - t), scl(A, t)), hx = lerp(0.0165, 0.0385, Math.pow(t, 1.5)), hy = lerp(0.0056, 0.0098, t), e = 2 / 2.8, sx = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), e), sy = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), e); return { p: add(c, add(scl(X, hx * sx), scl(K, hy * sy))), uv: alu, w: tw }; }); }
    lathe(B, [-0.0665, A[1], A[2]], X, [[0, 0], [0, 0.0078], [0.001, 0.0086], [0.02, 0.0097], [0.0395, 0.0122], [0.0665, 0.0134], [0.0935, 0.0122], [0.113, 0.0097], [0.132, 0.0086], [0.133, 0.0078], [0.133, 0]], 14, () => alu, tw);
    { const c = P(0, y0 - 0.0135, 0.0178), d = sub(c, A), l = Math.hypot(...d); lathe(B, A, norm(d), [[0.004, 0.0125], [l * 0.55, 0.0088], [l, 0.0056], [l + 0.004, 0.003]], 12, () => sat, tw); }
    B.shade = 1;
    // axles and wheels
    [1, -1].forEach((q, k) => {
      const ww = W('wh' + (ti * 2 + k)), ax = scl(X, q), at0 = (x) => [q * x, A[1], A[2]], RW = BOARD.WHEEL;
      lathe(B, at0(0.064), ax, [[0, 0.004], [0.0365, 0.004], [0.0375, 0.003], [0.0375, 0]], 8, () => gun, tw);
      const prof = [[0.0072, 0.0042], [0.0072, 0.0108], [0.0022, 0.0112], [0.0008, 0.0126], [0.0004, 0.0175], [0.0018, 0.0222], [0.0048, 0.0251], [0.0082, 0.02625], [0.0104, RW], [0.0246, RW], [0.0266, 0.02625], [0.0296, 0.0251], [0.0322, 0.0222], [0.0334, 0.0175], [0.0328, 0.0126], [0.0316, 0.0112], [0.0272, 0.0108], [0.0268, 0.0042]];
      const RR = REG.WHEEL; lathe(B, at0(0.0682), ax, prof, 22, (u, v, r, c, s) => uvR(RR, 0.5 + (q * c * r / RW) * 0.496, 0.5 + (s * r / RW) * 0.496), ww);
      lathe(B, at0(0.0948), ax, [[0, 0.0066], [0.0052, 0.0066], [0.006, 0.0056], [0.006, 0.004]], 6, () => sil, ww);
    });
  });
}

// ---------------------------------------------------------------- the backpack
// where things sit on it, relative to the chest bone (rest pose: chest at y 1.22)
const mat4 = (pos, x, y, z) => new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z)).setPosition(...pos);
const BZ = norm([0.515, 0.857, 0]), BX = cross([0, 0, 1], BZ), CH = 1.22;
export const STOW = {
  // diagonally across the back: nose up behind the +X shoulder, grip tape against the bag, wheels out
  board: mat4([0.02, 0.0, -0.286], BX, [0, 0, 1], BZ),
  // the folded umbrella standing handle-up in the +X side pocket
  umb: (() => { const y = norm([0.1, -0.99, 0.04]), x = norm(cross(y, [0, 0, 1])); return mat4([0.176, 0.125, -0.186], x, y, cross(x, y)); })(),
};
// The bones of its own: the bag hangs from the shoulders and gives a little behind every step, the
// tag swings from its zip. (relative to the chest)
export const BAGP = [0, 0.15, -0.125], TAGP = [-0.156, 0.075, -0.192];

// the shape of the pack: an outline (seen from behind) that is squarer below and rounder above, and
// how deep it is at every height
const OX = 0.147, OY0 = 1.036, OY1 = 1.408, OYC = 1.2, FRONT = (y) => lerp(-0.246, -0.224, sstep(1.06, 1.4, y));
const outline = (n, hx, y0, y1, yc, eb, et) => {
  const D = []; for (let i = 0; i <= 480; i++) { const a = -Math.PI / 2 + (i / 480) * TAU, s = Math.sin(a), c = Math.cos(a), e = 2 / (s < 0 ? eb : et); D.push([hx * Math.sign(c) * Math.pow(Math.abs(c), e), yc + (s < 0 ? yc - y0 : y1 - yc) * Math.sign(s) * Math.pow(Math.abs(s), e)]); }
  const L = [0]; for (let i = 1; i <= 480; i++) L.push(L[i - 1] + Math.hypot(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1]));
  const out = []; let k = 0; for (let i = 0; i < n; i++) { const t = (i / n) * L[480]; while (L[k + 1] < t) k++; const f = (t - L[k]) / (L[k + 1] - L[k] || 1); out.push([lerp(D[k][0], D[k + 1][0], f), lerp(D[k][1], D[k + 1][1], f)]); } return out;
};
const outN = (P) => P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], l = Math.hypot(b[1] - a[1], b[0] - a[0]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
const metric = (x, y, hx, y0, y1, yc, eb, et) => { const e = y < yc ? eb : et; return Math.pow(Math.pow(Math.abs(x) / hx, e) + Math.pow(Math.abs(y - yc) / (y < yc ? yc - y0 : y1 - yc), e), 1 / e); };
const PO = [0.147, OY0, OY1, OYC, 4.6, 3.1], PK = [0.112, 1.056, 1.236, 1.14, 4.2, 3.4];
const swell = (s) => 0.013 * (1 - Math.pow(Math.min(1, s), 2.3));
const crease = (x, y) => 0.0022 * wave(x * 31 + y * 12, 1) * wave(y * 24 - x * 9, 2) * 2;
const frontAt = (x, y) => FRONT(y) - swell(metric(x, y, ...PO)) + crease(x, y);
const pocketAt = (x, y) => { const s = metric(x, y, ...PK); return s >= 1 ? 0 : frontAt(x, y) - 0.015 * Math.min(1, (1 - s) * 7) - 0.007 * (1 - s * s); };
const surfAt = (x, y) => Math.min(frontAt(x, y), pocketAt(x, y));

// how a shoulder strap lies over the clothes: its line from the top of the bag over the shoulder and
// under the arm to the foot of the bag, the outside of it, and what each place hangs on.
// e: how far the clothes stand off the body under it
export function strapPath(sd, e = 0) {
  const pts = [[0.082, 1.36, -0.128], [0.09, 1.398, -0.112], [0.098, 1.43, -0.07], [0.104, 1.439, -0.025], [0.108, 1.434, 0.03], [0.11, 1.412, 0.072], [0.1145, 1.365, 0.106], [0.119, 1.29, 0.131], [0.1235, 1.215, 0.13], [0.14, 1.15, 0.112], [0.162, 1.105, 0.06], [0.169, 1.08, -0.02], [0.155, 1.066, -0.09], [0.134, 1.06, -0.13]]
    .map(([x, y, z]) => { const f = sstep(-0.1, 0.06, z), t = sstep(1.36, 1.43, y); return fitTrunk(0, [(x + e * 0.75 * f * (1 - t)) * sd, y + e * 0.42 * t, z + (e - 0.012 * sstep(1.4, 1.33, y)) * f * (1 - 0.7 * t)]); });
  const nr = (p) => [p[0] / 0.03, Math.max(0, p[1] - 1.33) * 60, p[2] / 0.016];
  const sw = (p) => { const y = sstep(1.0, 1.3, p[1]), c = sstep(0.055, 0.15, Math.abs(p[0])) * sstep(1.27, 1.39, p[1]) * 0.9, b = sstep(-0.085, -0.125, p[2]); return [['spine', (1 - y) * (1 - c) * (1 - b)], ['chest', y * (1 - c) * (1 - b)], [p[0] < 0 ? 'clL' : 'clR', c * (1 - b)], ['bag', b]]; };
  return { path: through(pts, 4), nr, sw };
}
// off the back the straps hang and swing (pack.js): each lies along a chain of this many joints
// (bones sL0 .. and sR0 ..), at rest straight down from a point beside the bag
export const CHAIN = 10;
export const chainRest = (sd, l) => [sd * 0.6, 1.4 - l, 0];

// loose: with the straps on their chains, and the open corner on a bone of its own (it is pulled wide)
export function buildBag(B, e = 0, loose = false) {
  const bw = W('bag'), N = 64, P = outline(N, ...PO), Q = outN(P), blk = palUV(PAL_I.plastic), dark = palUV(PAL_I.dark), sil = palUV(PAL_I.silver);
  // back panel, sides, front: the sides swell a little and carry the folds of a bag that is not full
  const rows = [[0, 0.02], [0.05, 0.007], [0.12, 0.001], [0.27, -0.004], [0.45, -0.0065], [0.62, -0.006], [0.8, -0.0035], [0.92, 0], [0.98, 0.0035], [1, 0.008]], zb = -0.123;
  const side = (j, t, ins) => { const q = P[j % N], n = Q[j % N], f = 0.0034 * wave(j / N * TAU * 5, 3) * Math.sin(Math.PI * t) + 0.002 * wave(j / N * TAU * 11 + t * 4, 7) * Math.sin(Math.PI * t), k = ins - f; return [q[0] - n[0] * k, q[1] - n[1] * k, lerp(zb, FRONT(q[1]), t)]; };
  B.grid(rows.length - 1, N, (i, j) => ({ p: side(j, rows[i][0], rows[i][1]), uv: uvR(REG.BAGW, j / N, 1 - rows[i][0]), w: bw }), { ref: [0, 1.22, -0.185], capStart: { uv: (p) => uvR(REG.BAGB, 0.5 + p[0] / 0.3, (p[1] - OY0) / (OY1 - OY0)) } });
  const fuv = (p) => uvR(REG.BAGF, 0.5 - p[0] / (2 * OX), (p[1] - OY0) / (OY1 - OY0)), rings = [1, 0.93, 0.8, 0.62, 0.42, 0.2, 0.001];
  B.grid(rings.length - 1, N, (i, j) => { const q = P[j % N], n = Q[j % N], s = rings[i], x = (q[0] - n[0] * 0.008) * s, y = OYC + (q[1] - n[1] * 0.008 - OYC) * s, p = [x, y, lerp(FRONT(q[1]), FRONT(y), 1 - s) - swell(s) + crease(x, y) * (1 - s ** 6)]; return { p, uv: fuv(p), w: bw }; }, { dir: [0, 0, -1] });
  // piping along the front seam
  sweep(B, [...P, P[0]].map((q, j) => { const n = Q[j % N]; return [q[0] - n[0] * 0.0035, q[1] - n[1] * 0.0035, FRONT(q[1]) + 0.0002]; }), () => cord(0.0027, 5), (p) => [p[0], p[1] - OYC, 0], () => dark, () => bw);
  // the main zip: up one side, over the top and down the other, with two sliders
  const zi = []; for (let j = 0; j < N; j++) if (P[j][1] > 1.17) zi.push(j); zi.sort((a, b) => a - b);
  const zp = zi.map((j) => side(j, 0.52, -0.0072)), zn = zi.map((j) => [Q[j][0], Q[j][1], 0]);
  sweep(B, zp, () => band(0.0085, 0.0011), (p, i) => zn[i], (l, v) => uvR(REG.ZIP, (l * 2.2) % 1, v < 0.4 ? 0.98 : 0.02), () => bw);
  sweep(B, zp.map((p, i) => add(p, scl(zn[i], 0.0014))), () => [[0, 0.0032], [0.0009, 0], [0, -0.0032]], (p, i) => zn[i], (l, v) => uvR(REG.ZIP, (l * 2.2) % 1, 0.32 + v * 0.36), () => bw);
  const slider = (p, n, d, w, l = 0.03) => { const t = norm(d), b = norm(cross(n, t)); slab(B, add(p, scl(n, 0.0035)), t, n, b, 0.0068, 0.0046, 0.0024, 0.0018, sil, bw, 2, 0.0008); const c = add(add(p, scl(n, 0.0056)), scl(t, 0.005 + l / 2)); slab(B, c, t, n, b, l / 2, 0.0036, 0.0011, 0.0024, blk, w, 3, 0.0006); };
  { const a = 3, b = zi.length - 4; slider(zp[b], zn[b], [0, -1, 0], bw, 0.026); slider(zp[a], zn[a], [0, -1, 0], bw, 0.032);
    // from the other one hangs a tag on a cord: it swings
    const T = [TAGP[0], TAGP[1] + CH, TAGP[2]], tw = W('tag'), n = [-1, 0, 0]; sweep(B, [add(zp[b], [-0.004, -0.004, 0]), T, add(T, [-0.0005, -0.018, 0])], () => cord(0.0012, 4), () => [0, 0, 1], () => palUV(PAL_I.yellow), (p, i) => (i ? tw : bw));
    slab(B, add(T, [-0.0005, -0.036, 0]), [0, -1, 0], n, [0, 0, 1], 0.0185, 0.0125, 0.0013, 0.004, (x, z) => uvR(REG.TAG, 0.5 + z / 0.026, 0.5 - x / 0.038), tw, 3, 0.0006); }
  // the front pocket, stuffed, with its own zip under a lip
  const K = outline(44, ...PK), kuv = (p) => uvR(REG.PCK, 0.5 - p[0] / 0.224, (p[1] - 1.056) / 0.18), kr = [1.012, 1, 0.985, 0.955, 0.9, 0.75, 0.5, 0.25, 0.001];
  B.grid(kr.length - 1, 44, (i, j) => { const q = K[j % 44], s = kr[i], x = q[0] * s, y = PK[3] + (q[1] - PK[3]) * s, d = [0.002, -0.004, -0.0105, -0.0145][i] ?? -0.015; return { p: [x, y, frontAt(x, y) + d - 0.007 * (1 - Math.min(1, s) ** 2) + 0.0016 * wave(x * 40 + y * 21, 4) * (1 - s ** 4)], uv: kuv([x, y]), w: bw }; }, { dir: [0, 0, -1] });
  { const pz = []; for (let i = 0; i <= 14; i++) { const x = lerp(-0.092, 0.092, i / 14), y = 1.2095 - 0.012 * (x / 0.092) ** 2; pz.push([x, y, surfAt(x, y) - 0.0012]); } sweep(B, pz, () => band(0.0062, 0.0009), () => [0, 0.25, -1], (l, v) => uvR(REG.ZIP, (l * 2.2) % 1, v < 0.4 ? 0.96 : 0.04), () => bw); slider(add(pz[3], [0, 0, -0.0006]), [0, 0, -1], [-0.25, -1, 0], bw, 0.024); }
  // haul loop at the top of the back
  sweep(B, through([[-0.03, 1.392, -0.129], [-0.027, 1.425, -0.134], [0, 1.442, -0.137], [0.027, 1.425, -0.134], [0.03, 1.392, -0.129]], 4), () => band(0.0105, 0.0016), () => [0, 0.2, 1], (l, v) => uvR(REG.WEB, (l * 2.4) % 1, v), () => bw);

  // the shoulder straps: padded over the shoulder and down the chest, then webbing through a ladder
  // buckle and back under the arm to the foot of the bag
  for (const sd of [-1, 1]) {
    let { path, nr, sw } = strapPath(sd, e); const cut = 7.35 * 4 | 0;
    if (loose) {
      const L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(...sub(path[i], path[i - 1]))); const len = L[L.length - 1], k = sd < 0 ? 'sL' : 'sR';
      path = L.map((l) => chainRest(sd, l)); nr = () => Z; sw = (p) => { const u = clamp01((1.4 - p[1]) / len) * (CHAIN - 1), a = Math.min(CHAIN - 2, Math.floor(u)); return [[k + a, 1 - (u - a)], [k + (a + 1), u - a]]; }; B.len = len;
    }
    const lay = (path, d) => path.map((p, i) => { const t = norm(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)])), n0 = norm(nr(p)), n = norm(sub(n0, scl(t, dot(n0, t)))); return add(p, scl(n, d)); });
    sweep(B, lay(path.slice(0, cut + 1), 0.0015), (u) => pad(lerp(0.0255, 0.021, sstep(0.55, 1, u)) * (0.86 + 0.14 * sstep(0, 0.12, u)) * (1 - 0.35 * sstep(0.95, 1, u)), 0.0072 * (1 - 0.5 * sstep(0.93, 1, u))), nr, (l, v) => uvR(REG.STRAP, (l * 2) % 1, 0.02 + 0.96 * (1 - Math.abs(v * 2 - 1))), sw);
    const web = path.slice(cut - 1); sweep(B, lay(web, 0.0026), () => band(0.0118, 0.0011), nr, (l, v) => uvR(REG.WEB, (l * 2.4) % 1, v), sw);
    // the buckle, and the loose end of the webbing that hangs down in front
    const b = lay([path[cut]], 0)[0], n = norm(nr(path[cut])), t = norm(sub(path[cut + 1], path[cut - 1])), nn = norm(sub(n, scl(t, dot(n, t)))), x = norm(cross(nn, t)), bc = add(b, scl(nn, 0.0062)); slab(B, bc, t, nn, x, 0.0125, 0.0165, 0.0026, 0.004, blk, sw(b), 2, 0.001);
    for (const q of [-0.005, 0.005]) slab(B, add(bc, add(scl(t, q), scl(nn, 0.002))), t, nn, x, 0.0018, 0.0128, 0.0018, 0.0012, blk, sw(b), 1, 0.0006);
    sweep(B, [add(bc, scl(nn, 0.0032)), add(add(bc, scl(t, 0.03)), scl(nn, 0.005)), add(add(bc, scl(t, 0.062)), scl(nn, 0.0036)), add(add(bc, scl(t, 0.088)), scl(nn, 0.003))], () => band(0.0112, 0.001), () => nn, (l, v) => uvR(REG.WEB, (l * 2.4) % 1, v), sw);
  }
  // mesh side pockets with an elastic hem, full or slack
  for (const sd of [-1, 1]) {
    const px = sd * 0.15, pz = -0.186, prof = [[1.196, 0.0275, 0.046], [1.19, 0.029, 0.047], [1.165, 0.034, 0.05], [1.12, 0.037, 0.052], [1.08, 0.036, 0.052], [1.056, 0.03, 0.05], [1.046, 0.014, 0.042]], S = 18;
    B.grid(prof.length - 1, S, (i, j) => { const [y, rx, rz] = prof[i], a = (j / S - 0.5) * Math.PI * 1.08, c = Math.cos(a), s = Math.sin(a), f = 1 + 0.05 * wave(a * 5 + i, 6) * (i > 0 && i < 5 ? 1 : 0.3); return { p: [px + sd * rx * Math.pow(Math.max(0, c), 0.7) * f, y + (i < 2 ? 0.004 * Math.abs(s) : 0), pz + rz * s], uv: uvR(REG.MESH, j / S, 1 - i / (prof.length - 1)), w: bw }; }, { ref: [px - sd * 0.05, 1.12, pz] });
    B.grid(1, S, (i, j) => { const [y, rx, rz] = prof[0], a = (j / S - 0.5) * Math.PI * 1.08, c = Math.max(0, Math.cos(a)); return { p: [px + sd * (rx - (i ? 0.003 : 0)) * Math.pow(c, 0.7), y - i * 0.02 + 0.004 * Math.abs(Math.sin(a)), pz + rz * Math.sin(a)], uv: palUV(PAL_I.hole), w: bw }; }, { dir: [-sd, 0, 0] });
  }
  // the corner of the main zip stands open: two spray cans look out
  { const c = [0.052, 1.4, -0.178], S = 20, mw = loose ? W('mouth') : bw; B.grid(2, S, (i, j) => { const a = (j / S) * TAU, k = [1, 0.8, 0.001][i], x = c[0] + 0.078 * Math.cos(a) * k, y = lipY(x); return { p: [x, y + [0.0004, 0.0045, 0.001][i], c[2] + 0.031 * Math.sin(a) * k], uv: palUV(PAL_I.hole), w: mw }; }, { dir: Y });
    const lip = Array.from({ length: S + 1 }, (_, j) => { const a = (j / S) * TAU, x = c[0] + 0.08 * Math.cos(a); return [x, lipY(x) + 0.004, c[2] + 0.033 * Math.sin(a)]; }); sweep(B, lip, () => band(0.0055, 0.0011), (p) => norm([p[0] - c[0], 0.5, p[2] - c[2]]), (l, v) => uvR(REG.ZIP, (l * 2.2) % 1, v < 0.4 ? 0.96 : 0.04), () => mw); }
  spray(B, [0.083, 1.3, -0.177], norm([0.12, 1, 0.02]), REG.CAN1, 0, bw); spray(B, [0.018, 1.276, -0.18], norm([-0.05, 1, -0.05]), REG.CAN2, 1, bw);

  // two straps hold the board: over its underside, or flat on the empty bag
  const M = STOW.board, m = M.elements, on = (b, y, n) => { const a = (y - CH - m[13] - m[1] * b - m[5] * n) / m[9]; return [m[12] + m[0] * b + m[4] * n + m[8] * a, y, m[14] + m[2] * b + m[6] * n + m[10] * a]; };
  for (const [y, bx] of [[1.128, -0.05], [1.292, 0.055]]) {
    const sx = (s) => { let b = 0; for (const q of P) if (Math.sign(q[0]) === s && Math.abs(q[1] - y) < 0.02) b = Math.max(b, Math.abs(q[0])); return s * (b + 0.005); }, h = BOARD.H, dn = [0, 0, -1];
    const foot = (s) => [sx(s), y, -0.178], webs = (l, v) => uvR(REG.WEB, (l * 2.4) % 1, v);
    // (the board's +b side lies towards -x on the back)
    const e1 = [on(BOARD.W + 0.003, y, h + 0.008), on(BOARD.W + 0.003, y, -h + 0.006), on(BOARD.W - 0.01, y, -h - 0.0012)], e2 = [on(-BOARD.W + 0.01, y, -h - 0.0012), on(-BOARD.W - 0.003, y, -h + 0.006), on(-BOARD.W - 0.003, y, h + 0.008)], one = [...e1, ...e2]; if (one[0][0] > one[5][0]) one.reverse();
    const mid = [], a0 = one[2], a1 = one[3]; for (let i = 1; i < 4; i++) { const t = i / 4; mid.push(lerp3(a0, a1, t)); }
    const over = [foot(-1), ...one.slice(0, 3), ...mid, ...one.slice(3), foot(1)], c0 = [0, y, -0.2];
    sweep(B, over, () => band(0.0105, 0.0011), (p) => (Math.abs(p[2] - a0[2]) < 0.003 ? dn : sub(p, c0)), webs, () => bw, { mat: 1 });
    const flat = []; for (let i = 0; i <= 16; i++) { const x = lerp(-0.137, 0.137, i / 16); flat.push([x, y, surfAt(x, y) - 0.0022]); }
    sweep(B, [foot(-1), [sx(-1) * 0.995, y, FRONT(y) + 0.012], ...flat, [sx(1) * 0.995, y, FRONT(y) + 0.012], foot(1)], () => band(0.0105, 0.0011), (p) => (Math.abs(p[0]) < 0.138 ? dn : [p[0], 0, 0]), webs, () => bw, { mat: 2 });
    for (const [mat, z] of [[1, a0[2] - 0.004], [2, surfAt(bx, y) - 0.0055]]) { slab(B, [bx, y, z], X, dn, Y, 0.0165, 0.0135, 0.0034, 0.004, blk, bw, 2, 0.0012, mat); slab(B, [bx + 0.012, y, z - 0.0006], X, dn, Y, 0.011, 0.0082, 0.0032, 0.002, dark, bw, 1, 0.001, mat); }
  }
}
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const lipY = (x) => { const e = 2 / PO[5]; return OYC + (OY1 - OYC) * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / OX), 1 / (e / 2))), e / 2) + 0.0035; };
// A spray can: rolled rim, printed body, shoulder, cup and valve; with its cap on, or with a fat nozzle
function spray(B, p, ax, R, cap, w) {
  const sil = palUV(PAL_I.silver), r = 0.0292;
  lathe(B, p, ax, [[0, 0], [0.002, 0.024], [0, r + 0.0004], [0.0025, r + 0.0008], [0.005, r], [0.143, r]], 20, (u, v, q, c, s, h) => (h < 0.005 && q < r + 0.0006 ? sil : uvR(R, u, h / 0.143)), w);
  lathe(B, p, ax, [[0.143, r], [0.1445, r + 0.0007], [0.147, r + 0.0005], [0.149, r - 0.0012], [0.1555, 0.0245], [0.1605, 0.0175], [0.1622, 0.0162], [0.1645, 0.0164], [0.1655, 0.0146], [0.1635, 0.0132], [0.1625, 0.006], [0.1625, 0]], 20, () => sil, w);
  if (cap) lathe(B, p, ax, [[0.1555, 0.0247], [0.1575, 0.0252], [0.184, 0.0238], [0.1865, 0.0222], [0.187, 0.019], [0.1862, 0]], 20, () => palUV(PAL_I.blue), w);
  else { const col = palUV(PAL_I.pink), wh = palUV(PAL_I.white), [u] = perp(ax); lathe(B, p, ax, [[0.162, 0.0022], [0.1675, 0.0022]], 8, () => wh, w); lathe(B, p, ax, [[0.167, 0.006], [0.1675, 0.0072], [0.177, 0.0068], [0.1785, 0.0056], [0.178, 0.003], [0.178, 0]], 12, () => wh, w); lathe(B, add(add(p, scl(ax, 0.1735)), scl(u, 0.006)), u, [[0, 0.0021], [0.0016, 0.0021], [0.0016, 0.0009], [0.0006, 0]], 8, (a, b, q) => (q < 0.001 ? palUV(PAL_I.hole) : col), w); }
}

// ---------------------------------------------------------------- the umbrella
// Clear vinyl, telescopic and folding: setShape(open, ext) lays the canopy, ribs, stretchers and
// shaft for open (0 = rolled up .. 1 = open) and ext (0 = pushed together .. 1 = full length).
// The origin is the middle of the handle; the shaft points up +Y.
export function buildUmbrella() {
  const umb = new THREE.Group(), CAP = Math.PI * 0.33, CR = 0.56, NP = 8, NS = 32, NR = 8, RIB = CR * CAP;
  const cg = new THREE.BufferGeometry(), pos = new Float32Array((NR + 1) * (NS + 1) * 3), idx = [];
  for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const a = i * (NS + 1) + j, b = a + NS + 1; idx.push(a, b, b + 1, a, b + 1, a + 1); }
  cg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); cg.setIndex(idx);
  const vinyl = new THREE.MeshStandardMaterial({ color: '#e6eef2', transparent: true, opacity: 0.34, roughness: 0.16, metalness: 0, side: THREE.DoubleSide, depthWrite: false }), canopy = new THREE.Mesh(cg, vinyl); canopy.frustumCulled = false;
  // everything stiff: rods between two points (shaft, ferrule, runner, tie, ribs, stretchers, hem)
  const RN = 6, rods = 6 + NP * NR + NP + NS, fp = new Float32Array(rods * RN * 2 * 3), fn = new Float32Array(fp.length), fc = new Float32Array(fp.length), fi = [];
  for (let k = 0; k < rods; k++) { const v = k * RN * 2, col = k === 3 || k >= 6 + NP * NR + NP ? [0.88, 0.9, 0.9] : k === 2 || k === 5 ? [0.1, 0.1, 0.11] : [0.5, 0.51, 0.53]; for (let q = 0; q < RN; q++) { const a = v + q, b = v + (q + 1) % RN; fi.push(a, a + RN, b + RN, a, b + RN, b); } for (let q = 0; q < RN * 2; q++) fc.set(col, (v + q) * 3); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setAttribute('normal', new THREE.BufferAttribute(fn, 3)); fg.setAttribute('color', new THREE.BufferAttribute(fc, 3)); fg.setIndex(fi);
  const frame = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.38, side: THREE.DoubleSide })); frame.frustumCulled = false; frame.castShadow = true;
  const qh = new THREE.Quaternion(), u = new THREE.Vector3(), v = new THREE.Vector3(), d = new THREE.Vector3(), n = new THREE.Vector3();
  const rod = (k, a, b, ra, rb) => {
    d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (d.lengthSq() < 1e-12) d.set(0, 1, 0); d.normalize(); u.set(Math.abs(d.y) < 0.9 ? 0 : 1, Math.abs(d.y) < 0.9 ? 1 : 0, 0).cross(d).normalize(); v.crossVectors(d, u);
    for (let q = 0; q < RN; q++) { const t = (q / RN) * TAU, i = (k * RN * 2 + q) * 3, j = i + RN * 3; n.copy(u).multiplyScalar(Math.cos(t)).addScaledVector(v, Math.sin(t)); for (const [o, p, r] of [[i, a, ra], [j, b, rb]]) { fp[o] = p[0] + n.x * r; fp[o + 1] = p[1] + n.y * r; fp[o + 2] = p[2] + n.z * r; fn[o] = n.x; fn[o + 1] = n.y; fn[o + 2] = n.z; } }
  };
  // the handle: a turned grip with a ring, and the cord round the wrist
  const grip = new THREE.Mesh(new THREE.LatheGeometry([[0, -0.064], [0.0085, -0.0635], [0.0118, -0.06], [0.0128, -0.05], [0.0122, -0.02], [0.0132, 0.02], [0.0126, 0.045], [0.0098, 0.056], [0.0072, 0.06], [0.0066, 0.068], [0, 0.068]].map(([r, y]) => new THREE.Vector2(r, y)), 14), new THREE.MeshStandardMaterial({ color: '#efeeea', roughness: 0.42 }));
  const loop = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0.004], [0.0165, -0.012, 0.004], [0.0195, -0.06, 0.002], [0, -0.092, 0], [-0.0195, -0.06, -0.002], [-0.0165, -0.012, 0.002]].map((q) => new THREE.Vector3(...q)), true), 28, 0.0013, 4), new THREE.MeshStandardMaterial({ color: '#d9d8d4', roughness: 0.8 }));
  loop.position.y = -0.061; umb.add(canopy, frame, grip, loop);
  // (the cord hangs down whichever way the umbrella is held)
  umb.userData.hang = () => { umb.getWorldQuaternion(qh).invert(); v.set(0, -1, 0).applyQuaternion(qh); loop.quaternion.setFromUnitVectors(u.set(0, -1, 0), v); };
  // a point of the canopy: row i from the tip, j round it
  const P = (i, j, o, e, out) => {
    const f = i / NR, th = (j / NS) * TAU, apex = lerp(0.3, 0.975, e), sc = lerp(0.42, 1, e), sag = Math.sin(Math.PI * ((j % 4) / 4));
    // open: a cap, flatter between the ribs, the hem drawn in; rolled: pleats wound round the shaft
    const ph = f * CAP, ro = CR * Math.sin(ph) * sc * (1 - (0.055 + 0.03 * f) * sag), yo = apex - CR * (1 - Math.cos(ph)) * sc + 0.012 * sag * f * sc;
    const thick = lerp(0.0205, 0.0145, e), rc = thick * Math.min(1, 0.32 + 5.5 * f) * (1 - 0.32 * f * f) * (1 + 0.13 * Math.sin(j * Math.PI / 2 + 0.6)), yc = apex - 0.004 - RIB * sc * 0.98 * f * (1 + 0.012 * sag);
    const k = o * o * (3 - 2 * o), r = lerp(rc, ro, k), y = lerp(yc, yo, k) + Math.sin(Math.PI * k) * 0.05 * f, a = th + (1 - k) * f * 1.5;
    out[0] = r * Math.cos(a); out[1] = y; out[2] = r * Math.sin(a); return out;
  };
  const q = [0, 0, 0], q2 = [0, 0, 0];
  umb.userData.setShape = (o, e) => {
    if (umb.userData.o === o && umb.userData.e === e) return;
    umb.userData.o = o; umb.userData.e = e;
    for (let i = 0; i <= NR; i++) for (let j = 0; j <= NS; j++) { P(i, j % NS, o, e, q); pos.set(q, (i * (NS + 1) + j) * 3); }
    cg.attributes.position.needsUpdate = true; cg.computeVertexNormals();
    // (rolled up it lies in many layers: milky, and nothing shows through)
    vinyl.opacity = lerp(0.93, 0.34, sstep(0.05, 0.6, o)); vinyl.depthWrite = o < 0.3; vinyl.roughness = lerp(0.42, 0.16, o);
    const apex = lerp(0.3, 0.975, e), k = o * o * (3 - 2 * o), sc = lerp(0.42, 1, e), run = apex - lerp(RIB * sc * 0.55, 0.235 * sc, k), mid = Math.max(0.12, apex * 0.55);
    rod(0, [0, 0.055, 0], [0, mid, 0], 0.0056, 0.0056); rod(1, [0, mid, 0], [0, apex, 0], 0.0043, 0.0043); rod(2, [0, apex - 0.006, 0], [0, apex + 0.012, 0], 0.0085, 0.006); rod(5, [0, apex + 0.012, 0], [0, apex + 0.05, 0], 0.0042, 0.0026); rod(4, [0, run - 0.018, 0], [0, run + 0.012, 0], 0.0088, 0.0075);
    const ty = apex - RIB * sc * 0.62, tr = o < 0.35 ? lerp(0.0205, 0.0145, e) * 1.1 : 0; rod(3, [0, ty - 0.008, 0], [0, ty + 0.008, 0], tr, tr);
    let m = 6; for (let r = 0; r < NP; r++) for (let i = 0; i < NR; i++) { P(i, r * 4, o, e, q); P(i + 1, r * 4, o, e, q2); if (k < 1) for (const w of [q, q2]) { w[0] *= lerp(0.6, 1, k); w[2] *= lerp(0.6, 1, k); } rod(m++, q, q2, 0.0018, 0.0015); }
    for (let r = 0; r < NP; r++) { P(NR / 2, r * 4, o, e, q); q[0] *= lerp(0.5, 0.995, k); q[2] *= lerp(0.5, 0.995, k); rod(m++, [0, run, 0], q, 0.0016, 0.0016); }
    for (let j = 0; j < NS; j++) { P(NR, j, o, e, q); P(NR, (j + 1) % NS, o, e, q2); rod(m++, q, q2, 0.0014 * Math.max(0.3, k), 0.0014 * Math.max(0.3, k)); }
    for (const a of ['position', 'normal']) fg.attributes[a].needsUpdate = true;
  };
  umb.userData.setShape(1, 1);
  umb.userData.grip = new THREE.Vector3(-0.024, -0.072, 0.01); // handle centre, in the hand's space
  umb.visible = false;
  return umb;
}

// ---------------------------------------------------------------- the phone
// Held in the -X hand, screen on the palm side (+X): a rounded body in a soft case, glass in front, the
// lenses behind, two buttons at the edge
export function buildPhone() {
  const g = new THREE.Group(), shape = (w, h, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
  const ex = (w, h, r, d, b) => { const q = new THREE.ExtrudeGeometry(shape(w - 2 * b, h - 2 * b, r - b), { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 5 }); q.translate(0, 0, b - d / 2); q.rotateY(Math.PI / 2); return q; };
  const cv = document.createElement('canvas'); cv.width = 192; cv.height = 400; const c = cv.getContext('2d'), G = c.createLinearGradient(0, 0, 0, 400); G.addColorStop(0, '#2b1d4a'); G.addColorStop(1, '#0d1630'); c.fillStyle = G; c.fillRect(0, 0, 192, 400);
  const rr = (x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fill(); };
  rr(16, 14, 30, 7, 3, 'rgba(255,255,255,0.85)'); rr(146, 14, 30, 7, 3, 'rgba(255,255,255,0.85)'); rr(76, 10, 40, 14, 7, '#000'); rr(0, 34, 192, 40, 0, 'rgba(255,255,255,0.12)'); c.fillStyle = '#ff7ab6'; c.beginPath(); c.arc(28, 54, 12, 0, TAU); c.fill(); rr(48, 48, 62, 9, 4, 'rgba(255,255,255,0.8)');
  for (let i = 0; i < 7; i++) { const me = i % 2 === 1, w = 60 + ((i * 53) % 66), y = 92 + i * 38, h = i === 2 ? 30 : 24; rr(me ? 178 - w : 14, y, w, h, 11, me ? '#ff5fa2' : '#e8e6f0'); rr((me ? 178 - w : 14) + 10, y + 9, w - 22, 5, 2, me ? 'rgba(255,255,255,0.75)' : 'rgba(40,36,60,0.55)'); }
  rr(12, 366, 168, 22, 11, 'rgba(255,255,255,0.2)');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const cased = new THREE.Mesh(ex(0.0725, 0.1455, 0.0125, 0.0092, 0.0022), new THREE.MeshStandardMaterial({ color: '#a792c4', roughness: 0.62 })), black = new THREE.MeshStandardMaterial({ color: '#08080a', roughness: 0.14, metalness: 0.2 });
  const glass = new THREE.Mesh(new THREE.ShapeGeometry(shape(0.0685, 0.1415, 0.0105), 5).rotateY(Math.PI / 2), black); glass.position.x = 0.00475;
  const sg = new THREE.ShapeGeometry(shape(0.0645, 0.1365, 0.0085), 5), sp = sg.attributes.position, su = sg.attributes.uv; for (let i = 0; i < sp.count; i++) su.setXY(i, 0.5 + sp.getX(i) / 0.0645, 0.5 + sp.getY(i) / 0.1365); sg.rotateY(Math.PI / 2);
  const screen = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.9, roughness: 0.15 })); screen.position.x = 0.0049;
  const island = new THREE.Mesh(ex(0.031, 0.033, 0.008, 0.0026, 0.0008), new THREE.MeshStandardMaterial({ color: '#8f7bab', roughness: 0.5 })); island.position.set(-0.0055, 0.0505, 0.0155); g.add(cased, glass, screen, island);
  for (const [y, z, r] of [[0.0575, 0.0215, 0.0056], [0.0435, 0.0215, 0.0056], [0.0505, 0.0085, 0.0045]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.0016, 14).rotateZ(Math.PI / 2), black); l.position.set(-0.0072, y, z); g.add(l); }
  for (const [y, h] of [[0.028, 0.017], [0.0065, 0.012]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.0028, h, 0.0012), cased.material); b.position.set(0, y, -0.0366); g.add(b); }
  g.position.set(0.03, -0.072, 0.008); g.visible = false; g.userData.screen = screen; return g;
}
