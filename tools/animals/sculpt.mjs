// Sculpting tool for the animals: a body is a sum of soft shapes (distance fields that melt into
// each other), every shape hanging on one or more bones. Out of it come a smooth closed surface,
// cut down to few triangles, its exact normals, and how much every point hangs on which bone.
import { MeshoptSimplifier } from 'three/examples/jsm/libs/meshopt_simplifier.module.js';
const { hypot, min, max, abs, sqrt, exp, floor, round, PI, sin, cos } = Math;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------- shapes: { d(x, y, z), w(x, y, z, add), k, op }
// a round bar from a to b, ra and rb thick, its cross-section flattened sideways by fx
export function bar(a, b, ra, rb, bone, o = {}) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1e-9, fx = o.fx || 1;
  const t = (x, y, z) => clamp(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l2, 0, 1);
  return { k: o.k ?? 0.012, op: o.op || 1, box: [min(a[0] - ra, b[0] - rb), min(a[1] - ra, b[1] - rb), min(a[2] - ra, b[2] - rb), max(a[0] + ra, b[0] + rb), max(a[1] + ra, b[1] + rb), max(a[2] + ra, b[2] + rb)],
    d: (x, y, z) => { const u = t(x, y, z), qx = (x - a[0] - d[0] * u) / fx, qy = y - a[1] - d[1] * u, qz = z - a[2] - d[2] * u; return (hypot(qx, qy, qz) - mix(ra, rb, o.bulge ? u + o.bulge * sin(u * PI) : u)) * min(1, fx); },
    w: (x, y, z, add, s) => { if (Array.isArray(bone)) { const u = t(x, y, z); add(bone[0], s * (1 - u)); add(bone[1], s * u); } else add(bone, s); } };
}
// an egg: half axes r, turned by rx (about the axis across) and then ry
export function egg(c, r, bone, o = {}) {
  const ca = cos(o.rx || 0), sa = sin(o.rx || 0), cb = cos(o.ry || 0), sb = sin(o.ry || 0), cg = cos(o.rz || 0), sg = sin(o.rz || 0), R = max(...r), m = min(...r);
  return { k: o.k ?? 0.012, op: o.op || 1, box: [c[0] - R, c[1] - R, c[2] - R, c[0] + R, c[1] + R, c[2] + R],
    d: (x, y, z) => {
      x -= c[0]; y -= c[1]; z -= c[2]; let X = x * cb - z * sb, Z = x * sb + z * cb; const Y = y * ca + Z * sa; Z = -y * sa + Z * ca; const X2 = X * cg + Y * sg, Y2 = -X * sg + Y * cg; X = X2;
      const k0 = hypot(X / r[0], Y2 / r[1], Z / r[2]), k1 = hypot(X / (r[0] * r[0]), Y2 / (r[1] * r[1]), Z / (r[2] * r[2])); return k1 < 1e-6 ? -m : k0 * (k0 - 1) / k1; },
    w: (x, y, z, add, s) => add(bone, s) };
}
// a trunk along z: stations [z, y of the middle, half width, up, down], smoothly joined; bones: [[z, bone], ...]
export function trunk(S, bones, o = {}) {
  const n = S.length, cr = (i, t, c) => { const a = S[max(0, i - 1)][c], b = S[i][c], e = S[min(n - 1, i + 1)][c], f = S[min(n - 1, i + 2)][c]; return 0.5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - f) * t * t + (3 * b - a - 3 * e + f) * t * t * t); };
  const z0 = S[0][0], z1 = S[n - 1][0], q = [0, 0, 0, 0], at = (z) => { const Z = clamp(z, z0, z1); let i = 0; while (i < n - 2 && S[i + 1][0] < Z) i++; const t = (Z - S[i][0]) / (S[i + 1][0] - S[i][0]); for (let c = 0; c < 4; c++) q[c] = cr(i, t, c + 1); return q; };
  let bx = 0, by0 = 1e9, by1 = -1e9; for (const s of S) { bx = max(bx, s[2]); by0 = min(by0, s[1] - s[4]); by1 = max(by1, s[1] + s[3]); }
  return { k: o.k ?? 0.012, op: 1, box: [-bx, by0, z0 - 0.01, bx, by1, z1 + 0.01], at,
    d: (x, y, z) => {
      const [cy, rx, up, dn] = at(z), Y = y - cy, ry = Y > 0 ? up : dn, e = o.pow || 2.2, m = max(0.003, min(rx, ry)); const k0 = (abs(x / rx) ** e + abs(Y / ry) ** e) ** (1 / e); let d = (k0 - 1) * m;
      if (d > 0) { const l = hypot(x, Y); d = max(d, l - l / max(1e-6, k0)); } const ez = z < z0 ? z0 - z : z > z1 ? z - z1 : 0; return ez > 0 ? hypot(max(0, d), ez) + min(0, d) * 0 : d; },
    w: (x, y, z, add, s) => { let i = 0; while (i < bones.length - 2 && bones[i + 1][0] < z) i++; const t = smooth(bones[i][0], bones[i + 1][0], z); add(bones[i][1], s * (1 - t)); add(bones[i + 1][1], s * t); } };
}
export const mirrored = (s, swap) => ({ ...s, box: [-s.box[3], s.box[1], s.box[2], -s.box[0], s.box[4], s.box[5]], d: (x, y, z) => s.d(-x, y, z), w: (x, y, z, add, q) => s.w(-x, y, z, (b, v) => add(swap(b), v), q) });

// all of them together: op 1 melts in, -1 cuts out
function field(L) {
  return (x, y, z) => {
    let d = 1e3;
    for (const s of L) {
      const B = s.box, k = s.k, g = max(B[0] - x, x - B[3], B[1] - y, y - B[4], B[2] - z, z - B[5]); if (s.op > 0) { if (g > d + k) continue; const e = s.d(x, y, z), h = max(k - abs(d - e), 0) / k; d = min(d, e) - h * h * h * k / 6; } else { if (-g < d - k && g > k) continue; const e = -s.d(x, y, z), h = max(k - abs(d - e), 0) / k; d = max(d, e) + h * h * h * k / 6; }
    }
    return d;
  };
}
// surface nets on a grid of cells h; left and right are the same
function net(F, box, h) {
  const nx = Math.ceil((box[3] - box[0]) / h) + 3, ny = Math.ceil((box[4] - box[1]) / h) + 3, nz = Math.ceil((box[5] - box[2]) / h) + 3, x0 = box[0] - h, y0 = box[1] - h, z0 = box[2] - h, V = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[id(i, j, k)] = F(x0 + i * h, y0 + j * h, z0 + k * h);
  const P = [], I = [], C = new Int32Array(nx * ny * nz).fill(-1);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0, sx = 0, sy = 0, sz = 0; const v = [];
    for (let c = 0; c < 8; c++) v.push(V[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]);
    for (let a = 0; a < 8; a++) for (const b of [a | 1, a | 2, a | 4]) if (b !== a && (v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); m++; sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; }
    if (m) { C[id(i, j, k)] = P.length; P.push([x0 + (i + sx / m) * h, y0 + (j + sy / m) * h, z0 + (k + sz / m) * h]); }
  }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (f) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v = V[id(i, j, k)] < 0; if (v !== (V[id(i + 1, j, k)] < 0)) quad(C[id(i, j - 1, k - 1)], C[id(i, j, k - 1)], C[id(i, j, k)], C[id(i, j - 1, k)], v);
    if (v !== (V[id(i, j + 1, k)] < 0)) quad(C[id(i - 1, j, k - 1)], C[id(i - 1, j, k)], C[id(i, j, k)], C[id(i, j, k - 1)], v); if (v !== (V[id(i, j, k + 1)] < 0)) quad(C[id(i - 1, j - 1, k)], C[id(i, j - 1, k)], C[id(i, j, k)], C[id(i - 1, j, k)], v);
  }
  return { P, I };
}
// A: { shapes, box, h, tris: [t0, t1, t2], len(p, n) fur length, comb(p, n) way it lies, reg(p, n) kind of surface, adds: [parts], soft }
export async function sculpt(A) {
  await MeshoptSimplifier.ready; const F = field(A.shapes), e = 0.0006, grad = (p) => { const g = [F(p[0] + e, p[1], p[2]) - F(p[0] - e, p[1], p[2]), F(p[0], p[1] + e, p[2]) - F(p[0], p[1] - e, p[2]), F(p[0], p[1], p[2] + e) - F(p[0], p[1], p[2] - e)], l = hypot(...g) || 1; return [g[0] / l, g[1] / l, g[2] / l, l / (2 * e)]; };
  const { P, I } = net(F, A.box, A.h); for (const p of P) for (let i = 0; i < 2; i++) { const g = grad(p), d = clamp(F(...p) / max(0.3, g[3]), -A.h, A.h); for (let c = 0; c < 3; c++) p[c] -= g[c] * d; }
  // fewer triangles, more of them in the face and paws (A.warp makes those bigger while it is done)
  const pos = new Float32Array(P.length * 3), att = new Float32Array(P.length * 3); P.forEach((p, i) => { const g = grad(p); pos.set(A.warp ? A.warp(p) : p, i * 3); att.set([g[0], g[1], g[2]], i * 3); }); const idx = new Uint32Array(I);
  const cut = (n, src) => MeshoptSimplifier.simplifyWithAttributes(src, pos, 3, att, 3, [0.3, 0.3, 0.3], null, n * 3, 1, [])[0]; const L0 = cut(A.tris[0], idx), L1 = cut(A.tris[1], L0), L2 = cut(A.tris[2], L1);
  const map = new Map(), V = [], get = (i) => { let j = map.get(i); if (j === undefined) { map.set(i, (j = V.length)); V.push(P[i]); } return j; }, lods = [L0, L1, L2].map((L) => Array.from(L, get)); const verts = V.map((p) => {
    const g = grad(p), n = [g[0], g[1], g[2]]; let W = new Map(); const dd = A.shapes.filter((s) => s.op > 0).map((s) => [s, s.d(...p)]), m = min(...dd.map((q) => q[1])), kw = A.soft || 0.006;
    for (const [s, d] of dd) { const w = exp(-(d - m) / (s.kw || kw)); if (w > 0.01) s.w(p[0], p[1], p[2], (b, v) => W.set(b, (W.get(b) || 0) + v), w); }
    if (A.weights) W = A.weights(p, W);
    let ao = 0; for (let i = 1; i <= 5; i++) { const h = i * i * 0.004 * (A.size || 1); ao += clamp((h - F(p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h)) / h, 0, 1) / i; } return { p, n, w: W, ao: clamp(1 - ao / 2.28 * 1.1, 0, 1), len: A.len(p, n, W), c: A.comb(p, n, W), r: A.reg ? A.reg(p, n) : 0, ...(A.fx ? A.fx(p, n, W) : {}) };
  });
  // the bones' shares evened out between neighbours, so that skin bends in a round and not in a fold
  if (A.relax) { const nb = verts.map(() => new Set()); for (let i = 0; i < lods[0].length; i += 3) for (let k = 0; k < 3; k++) { nb[lods[0][i + k]].add(lods[0][i + (k + 1) % 3]); nb[lods[0][i + (k + 1) % 3]].add(lods[0][i + k]); } for (let r = 0; r < A.relax; r++) { const N = verts.map((v, i) => { const W = new Map(), all = [...v.w.values()].reduce((a, b) => a + b, 0), n = nb[i].size, me = A.hold && A.hold(v) ? 1 : 0.4; for (const [b, w] of v.w) W.set(b, w / all * me); if (me < 1) for (const j of nb[i]) { const al = [...verts[j].w.values()].reduce((a, b) => a + b, 0); for (const [b, w] of verts[j].w) W.set(b, (W.get(b) || 0) + w / al * 0.6 / n); } return W; }); N.forEach((W, i) => (verts[i].w = W)); } }
  for (const q of A.adds || []) { const o = verts.length; verts.push(...q.v); lods[0].push(...q.i.map((k) => k + o)); lods[1].push(...(q.i1 || q.i).map((k) => k + o)); if (q.far !== false) lods[2].push(...(q.i2 || q.i1 || q.i).map((k) => k + o)); }
  if (A.move) for (const v of verts) v.p = A.move(v.p);   // the whole sculpture drawn together or apart
  return { verts, lods };
}

// ---------------------------------------------------------------- packing: 24 bytes a point
const oct = (n) => { const s = abs(n[0]) + abs(n[1]) + abs(n[2]) || 1; let x = n[0] / s, y = n[1] / s; if (n[2] < 0) { const a = (1 - abs(y)) * (x < 0 ? -1 : 1), b = (1 - abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } return [round(clamp(x, -1, 1) * 127), round(clamp(y, -1, 1) * 127)]; };
export function pack(m, bones) {
  const n = m.verts.length, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const v of m.verts) for (let c = 0; c < 3; c++) { lo[c] = min(lo[c], v.p[c], v.q ? v.q[c] : 1e9); hi[c] = max(hi[c], v.p[c], v.q ? v.q[c] : -1e9); }
  const q = m.verts.some((v) => v.q), st = q ? 32 : 24, B = new DataView(new ArrayBuffer(n * st)); m.verts.forEach((v, i) => {
    let o = i * st; for (let c = 0; c < 3; c++) { B.setInt16(o, round(((v.p[c] - lo[c]) / (hi[c] - lo[c]) * 2 - 1) * 32767), true); o += 2; } for (const a of [...oct(v.n), ...oct(v.c || [0, 0, -1])]) B.setInt8(o++, a);
    const W = [...v.w].map(([b, w]) => [typeof b === 'string' ? bones.indexOf(b) : b, w]).sort((a, b) => b[1] - a[1]).slice(0, 4); if (W.some((w) => w[0] < 0)) throw new Error('bone? ' + [...v.w.keys()]); while (W.length < 4) W.push([0, 0]); const s = W.reduce((a, w) => a + w[1], 0), k = W.map((w) => round(w[1] / s * 255)); k[0] += 255 - k.reduce((a, b) => a + b, 0);
    for (const w of W) B.setUint8(o++, w[0]); for (const w of k) B.setUint8(o++, w); B.setUint8(o++, clamp(round(v.len * 4000), 0, 255)); B.setUint8(o++, round((v.ao ?? 1) * 255)); B.setUint8(o++, v.r || 0); B.setUint8(o++, round(clamp(v.x ?? 0, 0, 1) * 255)); B.setUint8(o++, round(clamp(v.y ?? 0, 0, 1) * 255)); B.setUint8(o++, 0);
    if (q) { for (let c = 0; c < 3; c++) { B.setInt16(o, round((((v.q || v.p)[c] - lo[c]) / (hi[c] - lo[c]) * 2 - 1) * 32767), true); o += 2; } for (const a of oct(v.m || v.n)) B.setInt8(o++, a); }
  });
  return { n, st, lo: lo.map((v) => +v.toFixed(5)), hi: hi.map((v) => +v.toFixed(5)), v: Buffer.from(B.buffer).toString('base64'), i: m.lods.map((L) => Buffer.from(new Uint16Array(L).buffer).toString('base64')), t: m.lods.map((L) => L.length / 3) };
}
