// Chains and jewellery: necklaces, chain chokers, wallet chains, key chains, bracelets, studded
// cuffs, rings, earrings, piercings, chain belts. For the player every link, spike and pendant is
// a small solid of its own; people in the streets get the same pieces as cut-out ribbons.
//
// These pieces lie on whatever is worn: a Wrap measures how far the cloth (or the skin) stands off
// an axis of the body, and the chain is laid on it like a string pulled lightly round. So they are
// built on the slim figure directly (rig.js: fit is not applied to them).
//
// The picture (tile JEW, 60 x 60 units): polished metal 0-6, second colour 6-12, fine chain 12-15,
// a stretch of links with holes 16-24, leather band 25-39, plain leather 39.5-41.5, below that
// three pendants (15 wide each) and a buckle.
import { add, sub, scl, dot, cross, norm, mix } from './mesh.js';
import { TAU, SHX, lerp, clamp01, sstep, byHeight } from './rig.js';
import { ZONE } from './surf.js';
import { fingerAt } from './hands.js';
import { headPoint, FEAT } from './body.js';

const X = ZONE.extra, has = (f, w) => (' ' + f + ' ').includes(' ' + w + ' ');
export const JT = { m: [0, 0, 1, 0.1], s: [0, 0.1, 1, 0.1], f: [0, 0.2, 1, 0.05], l: [0, 0.2667, 1, 0.1333], b: [0, 0.4167, 1, 0.2333], p: [0, 0.662, 1, 0.028], c: (i) => [0.25 * i, 0.7, 0.25, 0.3] };
// (setTile: the same strips squeezed into a free corner of another picture)
let MAP = null; export const setTile = (f) => { MAP = f; };
const at = (R, u, v) => { const x = R[0] + R[2] * lerp(0.012, 0.988, clamp01(u)), y = R[1] + R[3] * lerp(0.05, 0.95, clamp01(v)); return MAP ? MAP(x, y) : [x, y]; };

// ---------------------------------------------------------------- the surface under a piece
// radius round a vertical axis (cx, cz) by angle and height: the farthest cloth or skin there
export class Wrap {
  constructor(cx, cz, y0, y1, na = 96, dy = 0.005) { this.cx = cx; this.cz = cz; this.y0 = y0; this.dy = dy; this.na = na; this.ny = Math.ceil((y1 - y0) / dy) + 1; this.R = new Float32Array(this.na * this.ny); }
  // m: a finished mesh; skip: bits of the parts left out; far: ignore what is farther out
  add(m, skip = 0, far = 1) {
    const { cx, cz, y0, dy, na, ny, R } = this, P = m.pos, I = m.idx, A = [0, 0, 0], Y = [0, 0, 0], D = [0, 0, 0], k = na / TAU;
    const set = (i, j, r) => { if (j < 0 || j >= ny) return; const q = j * na + ((i % na) + na) % na; if (r > R[q]) R[q] = r; };
    for (let t = 0; t < I.length; t += 3) {
      if ((skip >> m.part[I[t]]) & 1) continue;
      let ok = true;
      for (let v = 0; v < 3; v++) { const i = I[t + v] * 3, x = P[i] - cx, z = P[i + 2] - cz; D[v] = Math.hypot(x, z); if (D[v] > far) ok = false; A[v] = Math.atan2(x, z) * k; Y[v] = (P[i + 1] - y0) / dy; }
      if (!ok || Math.max(Y[0], Y[1], Y[2]) < 0 || Math.min(Y[0], Y[1], Y[2]) > ny) continue;
      for (let v = 1; v < 3; v++) { if (A[v] - A[0] > na / 2) A[v] -= na; else if (A[0] - A[v] > na / 2) A[v] += na; }
      const a0 = Math.min(A[0], A[1], A[2]), a1 = Math.max(A[0], A[1], A[2]); if (a1 - a0 > na / 3) continue;
      for (let v = 0; v < 3; v++) set(Math.round(A[v]), Math.round(Y[v]), D[v]);
      const d = (A[1] - A[0]) * (Y[2] - Y[0]) - (A[2] - A[0]) * (Y[1] - Y[0]); if (Math.abs(d) < 1e-6) continue;
      for (let j = Math.max(0, Math.ceil(Math.min(Y[0], Y[1], Y[2]))); j <= Math.min(ny - 1, Math.floor(Math.max(Y[0], Y[1], Y[2]))); j++) for (let i = Math.ceil(a0); i <= Math.floor(a1); i++) {
        const u = ((i - A[0]) * (Y[2] - Y[0]) - (A[2] - A[0]) * (j - Y[0])) / d, w = ((A[1] - A[0]) * (j - Y[0]) - (i - A[0]) * (Y[1] - Y[0])) / d;
        if (u > -0.02 && w > -0.02 && u + w < 1.02) set(i, j, D[0] + u * (D[1] - D[0]) + w * (D[2] - D[0]));
      }
    }
    this.full = false; return this;
  }
  // places no triangle touched take their neighbours' value
  fill() {
    const { na, ny, R } = this;
    for (let n = 0; n < 6; n++) { let e = 0; const S = R.slice(); for (let j = 0; j < ny; j++) for (let i = 0; i < na; i++) { const q = j * na + i; if (S[q]) continue; const v = Math.max(S[j * na + ((i + 1) % na)], S[j * na + ((i + na - 1) % na)], j ? S[q - na] : 0, j < ny - 1 ? S[q + na] : 0); if (v) R[q] = v; else e++; } if (!e) break; }
    this.full = true;
  }
  at(a, y) {
    if (!this.full) this.fill();
    const { na, ny, R } = this, u = (a / TAU) * na, v = Math.max(0, Math.min(ny - 1.001, (y - this.y0) / this.dy)), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, I = (k) => ((k % na) + na) % na;
    return lerp(lerp(R[j * na + I(i)], R[j * na + I(i + 1)], f), lerp(R[(j + 1) * na + I(i)], R[(j + 1) * na + I(i + 1)], f), g);
  }
  // the point over angle a and height y, r above the surface, and which way the surface faces
  pt(a, y, r) { const d = this.at(a, y) + r; return [this.cx + Math.sin(a) * d, y, this.cz + Math.cos(a) * d]; }
  nor(a, y) { const e = 0.09, h = 0.012; return norm(cross(sub(this.pt(a + e, y, 0), this.pt(a - e, y, 0)), sub(this.pt(a, y + h, 0), this.pt(a, y - h, 0)))); }
}
// a line laid on a wrap: L = [[angle, height], ...], pulled straight over dips; off: above it
function lay(W, L, off, closed = false, it = 10) {
  const n = L.length, S0 = L.map(([a, y]) => W.at(a, y) + off), g = (A, i) => A[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))], S1 = S0.map((v, i) => Math.max(v, g(S0, i - 1), g(S0, i + 1))), S = S0.map((v, i) => Math.max(v, (g(S1, i - 1) + g(S1, i) * 2 + g(S1, i + 1)) / 4)), R = S.slice();
  for (let k = 0; k < it; k++) for (let i = 0; i < n; i++) { if (!closed && (i === 0 || i === n - 1)) continue; const p = R[(i + n - 1) % n], q = R[(i + 1) % n]; R[i] = Math.max(S[i], (p + q) / 2 - 0.0002); }
  return L.map(([a, y], i) => ({ p: [W.cx + Math.sin(a) * R[i], y, W.cz + Math.cos(a) * R[i]], n: W.nor(a, y), a, y }));
}

// ---------------------------------------------------------------- small solids
// w: weights of the whole piece; uv: the strip of the picture (metal by default)
const MET = (u, v) => at(JT.m, u, v), SEC = (u, v) => at(JT.s, u, v), LEA = (u, v) => at(JT.p, u, v);
// a wire bent into a closed (or open) loop f(t) -> point, t 0..1
function wire(M, f, r, n, nc, w, uv = MET, closed = true, up = null) {
  const P = [], N = n + (closed ? 0 : 1); for (let i = 0; i < N; i++) P.push(f(i / n));
  const c = scl(P.reduce(add, [0, 0, 0]), 1 / N);
  const isl = ++M.nI, F = P.map((p, i) => { const d = norm(sub(P[(i + 1) % N], P[(i + N - 1) % N])); const dd = closed ? d : norm(sub(P[Math.min(N - 1, i + 1)], P[Math.max(0, i - 1)])); let o = up || sub(p, c); o = sub(o, scl(dd, dot(o, dd))); o = norm(o); return [o, cross(dd, o)]; });
  M.grid(n, nc, (i, j) => { const k = i % N, a = (j / nc) * TAU, e = !closed && (i === 0 || i === n) ? 0.35 : 1; return { p: add(P[k], add(scl(F[k][0], Math.cos(a) * r * e), scl(F[k][1], Math.sin(a) * r * e))), uv: uv(i / n, j / nc), w, part: X }; }, { refRow: (i) => mix(P[i % N], P[(i + 1) % N], 0.5), isl });
}
// a link: long way t, wide way b
const link = (M, c, t, b, L, W, r, w, o = {}) => { const e = o.e || 1.35, n = o.n || 8; wire(M, (s) => { const a = s * TAU + 0.2, ca = Math.cos(a), sa = Math.sin(a); return add(c, add(scl(t, Math.sign(ca) * Math.pow(Math.abs(ca), 1 / e) * (L / 2 - r)), scl(b, Math.sign(sa) * Math.pow(Math.abs(sa), 1 / e) * (W / 2 - r)))); }, r, n, o.nc || 4, w, o.uv); };
const torus = (M, c, u, v, R, r, w, n = 12, nc = 5, uv = MET, a0 = 0, a1 = TAU) => wire(M, (s) => { const a = lerp(a0, a1, s); return add(c, add(scl(u, Math.cos(a) * R), scl(v, Math.sin(a) * R))); }, r, n, nc, w, uv, a1 - a0 > TAU - 0.01);
function ball(M, c, r, w, uv = MET, n = 4, nc = 6, k = 1, ax = [0, 1, 0]) {
  const [u, v] = Math.abs(ax[1]) > 0.9 ? [[1, 0, 0], [0, 0, 1]] : (() => { const q = norm(cross(ax, [0, 1, 0])); return [q, cross(ax, q)]; })();
  M.grid(n, nc, (i, j) => { const p = (i / n) * Math.PI, a = (j / nc) * TAU, s = Math.sin(p) * r; return { p: add(c, add(scl(ax, Math.cos(p) * r * k), add(scl(u, Math.cos(a) * s), scl(v, Math.sin(a) * s)))), uv: uv(j / nc, 0.15 + 0.6 * (i / n)), w, part: X }; }, { ref: c });
}
// a cone: b its foot, d the way it points, h high, r wide; bend: leaning over
function cone(M, b, d, h, r, w, n = 6, uv = MET, bend = null) {
  const u = norm(cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v = cross(d, u), m = bend ? 3 : 1, tip = (t) => add(b, add(scl(d, h * t), bend ? scl(bend, h * t * t) : [0, 0, 0]));
  M.grid(m, n, (i, j) => { const t = i / m, a = (j / n) * TAU, k = r * (bend ? Math.pow(1 - t, 0.8) : 1 - t); return { p: add(tip(t), add(scl(u, Math.cos(a) * k), scl(v, Math.sin(a) * k))), uv: uv(j / n * 0.9 + 0.05, 0.1 + 0.5 * (j / n) + 0.1 * t), w, part: X }; }, { refRow: (i) => tip((i + 0.3) / m) });
}
function rod(M, a, b, r0, r1, w, nc = 5, uv = MET) { M.tube([{ c: a, rx: r0, rz: r0 }, { c: b, rx: r1, rz: r1 }], nc, { uv: (u, v) => uv(v, u), w: () => w, up: Math.abs(norm(sub(b, a))[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1], cap0: { uv: uv(0.5, 0.3) }, cap1: { uv: uv(0.5, 0.3) } }); }
// a four-sided stud on a surface: t, b along it, n out of it
function pyr(M, c, t, b, n, s, h, w, uv = MET) {
  const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => add(c, add(scl(t, i * s), scl(b, j * s)))), T = add(c, scl(n, h));
  for (let i = 0; i < 4; i++) { const isl = ++M.nI, V = [C[i], C[(i + 1) % 4], T], q = V.map((p, k) => M.vert({ p, uv: uv(0.2 + 0.2 * i + 0.05 * k, [0.36, 0.2, 0.74, 0.55][i] - 0.05 * (k === 2)), w, part: X }, isl)); const m = cross(sub(V[1], V[0]), sub(V[2], V[0])); if (dot(m, n) > 0) M.T.push(q[0], q[1], q[2]); else M.T.push(q[0], q[2], q[1]); }
}
const dome = (M, c, t, b, n, s, h, w, uv = MET) => { M.grid(2, 7, (i, j) => { const a = (j / 7) * TAU, k = [1, 0.72, 0][i], z = [0, 0.72, 1][i]; return { p: add(c, add(scl(n, h * z), add(scl(t, Math.cos(a) * s * k), scl(b, Math.sin(a) * s * k)))), uv: uv(j / 7, 0.55 - 0.35 * z + 0.1 * Math.sin(a)), w, part: X }; }, { ref: sub(c, scl(n, h)) }); };

// ---------------------------------------------------------------- pendants
// outlines, x to the right and y up, about -1..1
const sym = (R) => R.concat(R.slice().reverse().filter(([x]) => x > 1e-6).map(([x, y]) => [-x, y]));
const starP = (n, q, a0 = Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => { const a = a0 + (i / (2 * n)) * TAU, k = i % 2 ? q : 1; return [Math.cos(a) * k, Math.sin(a) * k]; });
const oval = (rx, ry, n = 12, y = 0) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * rx, y + Math.sin((i / n) * TAU) * ry]);
const OUT = {
  cross: sym([[0, 1], [0.17, 1], [0.17, 0.46], [0.62, 0.46], [0.62, 0.14], [0.17, 0.14], [0.17, -1], [0, -1]]),
  fleur: sym([[0, 1], [0.16, 0.86], [0.34, 0.88], [0.22, 0.7], [0.15, 0.52], [0.46, 0.5], [0.52, 0.66], [0.62, 0.48], [0.8, 0.34], [0.62, 0.2], [0.52, 0.02], [0.46, 0.18], [0.15, 0.16], [0.17, -0.5], [0.36, -0.76], [0.16, -0.74], [0, -1]]),
  ankh: sym([[0, 1], [0.3, 0.88], [0.4, 0.6], [0.26, 0.28], [0.7, 0.34], [0.7, 0.02], [0.14, 0.08], [0.2, -1], [0, -1]]),
  heart: sym([[0, 0.52], [0.24, 0.84], [0.58, 0.88], [0.88, 0.62], [0.9, 0.24], [0.66, -0.24], [0.3, -0.66], [0, -0.94]]),
  star: starP(5, 0.42), spark: starP(4, 0.26), coin: oval(0.92, 0.92, 14), stone: oval(0.66, 0.9, 12), rose: oval(0.8, 0.8, 12),
  coffin: sym([[0, 1], [0.36, 1], [0.6, 0.42], [0.36, -1], [0, -1]]), tag: sym([[0, 1], [0.4, 1], [0.54, 0.84], [0.54, -0.84], [0.4, -1], [0, -1]]),
  sword: sym([[0, 1], [0.1, 0.94], [0.08, 0.66], [0.42, 0.66], [0.42, 0.52], [0.1, 0.52], [0.08, -0.8], [0, -1]]), dagger: sym([[0, 1], [0.16, 0.92], [0.12, 0.5], [0.42, 0.5], [0.46, 0.34], [0.2, 0.32], [0.2, -0.3], [0, -1]]),
  kunai: sym([[0, 1], [0.1, 0.96], [0.1, 0.34], [0.26, 0.06], [0, -1]]), spear: sym([[0, 1], [0.08, 0.9], [0.08, 0.5], [0.3, 0.2], [0, -1]]), razor: sym([[0, 0.56], [0.74, 0.56], [0.74, 0.34], [0.96, 0.34], [0.96, -0.34], [0.74, -0.34], [0.74, -0.56], [0, -0.56]]),
  key: [[-0.12, 0.3], [-0.12, -1], [0.44, -1], [0.44, -0.74], [0.14, -0.74], [0.14, -0.58], [0.36, -0.58], [0.36, -0.36], [0.14, -0.36], [0.12, 0.3], [0.4, 0.5], [0.4, 0.86], [0.16, 1], [-0.16, 1], [-0.4, 0.86], [-0.4, 0.5]],
  lock: sym([[0, 0.3], [0.66, 0.3], [0.72, 0.2], [0.72, -0.9], [0.62, -1], [0, -1]]), bow: sym([[0, 0.16], [0.3, 0.2], [0.94, 0.62], [0.98, -0.02], [0.9, -0.52], [0.34, -0.14], [0.5, -0.9], [0.26, -0.8], [0.1, -0.16], [0, -0.18]]),
  venus: sym([[0, 1], [0.34, 0.9], [0.46, 0.6], [0.3, 0.3], [0.09, 0.22], [0.09, -0.34], [0.42, -0.34], [0.42, -0.52], [0.09, -0.52], [0.09, -1], [0, -1]]),
};
// ears cut off one by one: triangles of an outline
const TRI = new Map();
function ears(P) {
  const I = P.map((_, i) => i), T = [], area = P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), sg = Math.sign(area), cr = (a, b, c) => ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) * sg;
  for (let g = 0; I.length > 3 && g < 500; g++) {
    let cut = false;
    for (let i = 0; i < I.length; i++) { const a = I[(i + I.length - 1) % I.length], b = I[i], c = I[(i + 1) % I.length]; if (cr(P[a], P[b], P[c]) <= 1e-9) continue; if (I.some((k) => k !== a && k !== b && k !== c && cr(P[a], P[b], P[k]) >= 0 && cr(P[b], P[c], P[k]) >= 0 && cr(P[c], P[a], P[k]) >= 0)) continue; T.push([a, b, c]); I.splice(i, 1); cut = true; break; }
    if (!cut) break;
  }
  if (I.length === 3) T.push([...I]); return T;
}
// a pendant: c its middle, u to the right, v up, n to the front, s half its height; cell: which
// of the painted pendants lies on its front
export const PICTURED = new Set(['skull', 'bat', 'spider', 'web', 'wings', 'snake', 'cherry', 'bones', 'butterfly']);
function charm(M, q, name, c, u, v, n, s, w, cell, uv2 = MET) {
  const C = JT.c(cell), uvC = (x, y) => [C[0] + C[2] * (0.5 + 0.47 * x), C[1] + C[3] * (0.5 - 0.47 * y)], P3 = (x, y, z) => add(c, add(scl(u, x * s), add(scl(v, y * s), scl(n, z * s))));
  if (!q || PICTURED.has(name)) {
    // the painted shape, cut out, a little hollow; for the player a second one behind it
    const m = q ? 4 : 1;
    for (const f of q ? [1, -1] : [1]) M.grid(m, m, (i, j) => { const x = (j / m) * 2 - 1, y = 1 - (i / m) * 2; return { p: P3(x, y, f * (q ? 0.05 + 0.13 * (1 - x * x) * (1 - y * y) : 0)), uv: uvC(x, y), w, part: X }; }, { dir: scl(n, f) });
    return;
  }
  if (name === 'ballp') { ball(M, c, s * 0.62, w, (a, b) => at(JT.s, a, b), 6, 10); return; }
  if (name === 'pin') { wire(M, (t) => { const a = t * TAU; return P3(0.3 * Math.cos(a) * (1 + 0.2 * Math.sin(a)), Math.sin(a), 0); }, s * 0.07, 14, 4, w); M.box(P3(0, 0.95, 0), [s * 0.3, s * 0.14, s * 0.1], MET(0.4, 0.25), w, u, v); return; }
  if (name === 'cuffs') { for (const k of [-1, 1]) { torus(M, P3(k * 0.36, -0.2 - 0.3 * k, 0.1 * k), u, v, s * 0.42, s * 0.09, w, 14, 4); M.box(P3(k * 0.36, 0.28 - 0.3 * k, 0.1 * k), [s * 0.2, s * 0.12, s * 0.11], MET(0.4, 0.3), w, u, v); } link(M, P3(0, 0.12, 0.05), norm(add(u, scl(v, 0.8))), n, s * 0.5, s * 0.2, s * 0.05, w); return; }
  const O = OUT[name] || OUT.coin; let T = TRI.get(name); if (!T) TRI.set(name, (T = ears(O)));
  const fat = name === 'heart' ? 0.42 : name === 'stone' ? 0.5 : name === 'lock' ? 0.34 : name === 'coin' || name === 'tag' || name === 'razor' ? 0.07 : 0.15, k = name === 'lock' ? 0.94 : name === 'coin' || name === 'tag' || name === 'razor' ? 0.9 : 0.7, N = O.length;
  const face = (z, kk, f, uvf) => { const isl = ++M.nI, id = O.map(([x, y]) => M.vert({ p: P3(x * kk, y * kk, z), uv: uvf(x * kk, y * kk), w, part: X }, isl)); for (const [a, b, d] of T) { const nn = dot(cross(sub(M.pos(id[b]), M.pos(id[a])), sub(M.pos(id[d]), M.pos(id[a]))), scl(n, f)); if (nn > 0) M.T.push(id[a], id[b], id[d]); else M.T.push(id[a], id[d], id[b]); } };
  if (name === 'heart' || name === 'stone') {     // round: rising in steps to the middle
    M.grid(4, N, (i, j) => { const [x, y] = O[j % N], t = i / 4, kk = Math.cos(t * Math.PI / 2), z = Math.sin(t * Math.PI / 2); return { p: P3(x * kk, y * kk + (name === 'heart' ? 0.1 * (1 - kk) : 0), fat * z), uv: uvC(x * kk, y * kk), w, part: X }; }, { ref: P3(0, 0, -0.2) }); face(-0.02, 1, -1, () => uv2(0.5, 0.5)); return;
  }
  face(fat, k, 1, uvC); face(-fat * 0.6, 1, -1, () => uv2(0.5, 0.45));
  for (let i = 0; i < N; i++) { const [a, b] = O[i], [d, e] = O[(i + 1) % N], sh = 0.5 + 0.35 * norm([b - e, d - a, 0])[1]; M.grid(1, 1, (r, j) => { const x = j ? d : a, y = j ? e : b; return { p: r ? P3(x, y, fat * 0.35) : P3(x * k, y * k, fat), uv: uvC(x * lerp(k, 1, r), y * lerp(k, 1, r)), w, part: X }; }, { dir: add(scl(n, 0.6), add(scl(u, (a + d) / 2), scl(v, (b + e) / 2))) }); M.grid(1, 1, (r, j) => { const x = j ? d : a, y = j ? e : b; return { p: P3(x, y, r ? -fat * 0.6 : fat * 0.35), uv: uv2(0.1 + 0.8 * j, sh), w, part: X }; }, { ref: P3(((a + d) / 2) * 0.8, ((b + e) / 2) * 0.8, 0) }); }
  if (name === 'lock') { wire(M, (t) => { const a = lerp(-0.25, Math.PI + 0.25, t); return P3(0.42 * Math.cos(a), 0.34 + 0.52 * Math.sin(a), 0); }, s * 0.12, 10, 5, w, MET, false); }
}

// ---------------------------------------------------------------- chains
// P: a line of { p, n }, w(point, share of the length): weights; kinds of links by flags
const KIND = ['curb', 'cable', 'square', 'figaro', 'ball', 'beads', 'rope', 'box', 'bike', 'barbed', 'spikel', 'fang', 'bone', 'rings', 'nug', 'braid'];
export const kindOf = (f) => KIND.find((k) => has(f, k)) || 'cable';
export const sizeOf = (f) => (has(f, 'heavy') ? 1.5 : has(f, 'fine') ? 0.6 : 1);
function measure(P) { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(...sub(P[i].p, P[i - 1].p))); return S; }
function along(P, S, s) { let i = 1; while (i < S.length - 1 && S[i] < s) i++; const t = clamp01((s - S[i - 1]) / Math.max(1e-6, S[i] - S[i - 1])), a = P[i - 1], b = P[i]; return { p: mix(a.p, b.p, t), n: norm(mix(a.n, b.n, t)), t: norm(sub(P[Math.min(P.length - 1, i + (t > 0.5 ? 1 : 0))].p, P[Math.max(0, i - 1 - (t < 0.5 ? 1 : 0))].p)) }; }
export function strand(M, q, P, f, w, o = {}) {
  const S = measure(P), len = S[S.length - 1], /* the number of links; the same for both bodies when it is given */ nom = o.nom || len, kind = o.kind || kindOf(f), z = (o.size || sizeOf(f)), F = (s) => { const e = along(P, S, s); e.n = norm(sub(e.n, scl(e.t, dot(e.n, e.t)))); e.b = cross(e.n, e.t); e.w = w(e.p, s / len); return e; };
  if (!q) {
    // a ribbon with the links painted, one stretch of picture per piece
    const m = Math.max(2, o.seg || Math.round(nom / 0.06)), h = 0.0052 * Math.max(0.75, z);
    for (let i = 0; i < m; i++) { const isl = ++M.nI; M.grid(1, 1, (j, k) => { const e = F(((i + j) / m) * len); return { p: add(e.p, scl(e.b, (k * 2 - 1) * h)), uv: at(JT.l, j, k), w: e.w, part: X }; }, { dir: F(((i + 0.5) / m) * len).n, isl }); }
    return;
  }
  const each = (pitch, fn) => { const n = Math.max(1, Math.round(nom / pitch)), st = len / n; for (let i = 0; i < n; i++) fn(F((i + 0.5) * st), i, st, n); };
  const twist = (e, a) => { const c = Math.cos(a), s = Math.sin(a); return add(scl(e.b, c), scl(e.n, s)); };
  if (kind === 'box' || (z < 0.8 && (kind === 'rope' || kind === 'curb'))) {
    const r = 0.0021 * Math.max(0.5, z), n = Math.max(2, Math.round(nom / 0.011)); let u = 0;
    for (let i = 0; i < n; i++) { const isl = i ? M.nI : ++M.nI; void isl; }
    M.grid(n, 5, (i, j) => { const e = F((i / n) * len), a = (j / 5) * TAU; u = i % 2; return { p: add(e.p, add(scl(e.b, Math.cos(a) * r), scl(e.n, Math.sin(a) * r))), uv: at(JT.f, 0.02 + 0.47 * u, j / 5), w: e.w, part: X }; }, { refRow: (i) => F(((i + 0.5) / n) * len).p });
    return;
  }
  if (kind === 'rope' || kind === 'braid') {
    const r = (kind === 'rope' ? 0.0032 : 0.0036) * z, n = Math.round(nom / 0.0042);
    M.grid(n, 8, (i, j) => { const e = F((i / n) * len), a = (j / 8) * TAU, k = r * (1 + 0.3 * Math.cos(2 * a + i * 0.95)); return { p: add(e.p, add(scl(e.b, Math.cos(a) * k), scl(e.n, Math.sin(a) * k))), uv: kind === 'rope' ? MET(j / 8, 0.12 + 0.24 * (0.5 + 0.5 * Math.cos(2 * a + i * 0.95)) + 0.2 * (j / 8)) : LEA(i / n, j / 8), w: e.w, part: X }; }, { refRow: (i) => F(((i + 0.5) / n) * len).p });
    return;
  }
  if (kind === 'ball' || kind === 'beads') { const r = (kind === 'ball' ? 0.0033 : 0.0031) * z; each(r * 2.25, (e, i) => ball(M, e.p, r, e.w, kind === 'beads' ? (i % 11 === 5 ? SEC : LEA) : MET, z > 1.2 ? 5 : 4, z > 1.2 ? 8 : 6)); return; }
  if (kind === 'bike') { each(0.0088 * z, (e, i) => { const wd = i % 2 ? 0.0036 : 0.0056; for (const k of [-1, 1]) M.box(add(e.p, scl(e.n, k * (i % 2 ? 0.0026 : 0.0038) * z)), [0.0058 * z, wd * z, 0.0008 * z], MET(0.3 + 0.1 * (i % 3), i % 2 ? 0.5 : 0.24), e.w, e.t, e.b); if (i % 2) ball(M, add(e.p, scl(e.t, 0)), 0.0032 * z, e.w, MET, 3, 6); }); return; }
  if (kind === 'bone') { each(0.029, (e, i) => { if (i % 2) { link(M, e.p, e.t, twist(e, 0.5), 0.014, 0.009, 0.0014, e.w); return; } const A = add(e.p, scl(e.t, -0.0115)), B = add(e.p, scl(e.t, 0.0115)); rod(M, A, B, 0.0022, 0.0022, e.w, 6); for (const [c, s] of [[A, -1], [B, 1]]) for (const k of [-1, 1]) ball(M, add(c, add(scl(e.b, k * 0.0026), scl(e.t, s * 0.0012))), 0.0032, e.w, MET, 4, 6); }); return; }
  if (kind === 'nug') { each(0.0125 * z, (e, i) => { if (i % 3 === 2) ball(M, e.p, 0.0052 * z, e.w, MET, 5, 8); else { const h = [0.0056 * z, (i % 3 ? 0.0044 : 0.0052) * z, 0.0036 * z]; M.box(e.p, h, MET(0.2 + 0.2 * (i % 3), 0.22), e.w, e.t, e.b); } }); return; }
  if (kind === 'rings') { each(0.0145 * z, (e, i) => torus(M, e.p, e.t, twist(e, i % 2 ? 1.15 : 0.22), 0.0088 * z, 0.0017 * z, e.w, 12, 5)); return; }
  // links: curb links lie over each other like scales, the others stand crosswise by turns
  const cr = kind === 'curb' || kind === 'fang', G = { curb: [0.0122, 0.0088, 0.00175, 0.0074], fang: [0.0122, 0.0084, 0.0018, 0.0076], cable: [0.0125, 0.0082, 0.00135, 0.0094], square: [0.0172, 0.0078, 0.0016, 0.0135], figaro: [0.0118, 0.0082, 0.0015, 0.0078], barbed: [0.0145, 0.0062, 0.0013, 0.0112], spikel: [0.0145, 0.0074, 0.0014, 0.0112] }[kind];
  const one = (e, i, L = G[0]) => link(M, e.p, e.t, twist(e, cr || kind === 'figaro' ? 0.52 : i % 2 ? 1.25 : 0.25), L * z, G[1] * z, G[2] * z, e.w, { e: kind === 'square' ? 1.9 : 1.3, n: z > 1.2 ? 10 : 8, nc: z > 1.2 ? 5 : 4 });
  if (kind === 'figaro') { let s = 0, i = 0; while (s < len) { const L = i % 4 === 3 ? 0.0205 : 0.0118; one(F(Math.min(len, s + L * z * 0.33)), i, L); s += L * 0.66 * z; i++; } return; }
  const out = o.out || ((e) => { const d = e.b[1] > 0 ? scl(e.b, -1) : e.b; return norm(add(scl(d, 0.85), scl(e.n, 0.5))); });
  each(G[3] * z, (e, i) => {
    one(e, i);
    if (kind === 'fang') cone(M, add(e.p, scl(out(e), G[1] * z * 0.3)), out(e), 0.0105 * z, 0.0024 * z, e.w, 5, MET, scl(e.t, 0.35));
    else if (kind === 'spikel' && i % 2 === 0) { ball(M, e.p, 0.0036 * z, e.w, MET, 3, 6); cone(M, e.p, out(e), 0.0145 * z, 0.0031 * z, e.w, 6); }
    else if (kind === 'barbed' && i % 2 === 0) for (const [k, l] of [[1, 0.6], [-1, -0.6], [1, -0.7], [-1, 0.7]]) cone(M, e.p, norm(add(scl(e.b, k), scl(e.t, l))), 0.0085 * z, 0.0011 * z, e.w, 4);
  });
}
export const has2 = has;
export { lay, wire, link, torus, ball, cone, rod, pyr, dome, charm, along, measure, MET, SEC, LEA, OUT, at as tileAt, byHeight, SHX, fingerAt, headPoint, FEAT, sstep };
