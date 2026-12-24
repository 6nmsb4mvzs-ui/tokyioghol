// Car bodies as curved surfaces. A car is measured like on a drawing: s in metres back from
// the front bumper, y up from the road, x across from the middle (left +). From those
// measures come
//   - the side skin: a band wrapped round the car's outline seen from above, from the middle
//     of the front round the corner, along the side and round to the middle of the back. How
//     far it leans in at each height is a front profile, a side section and a rear profile,
//     blended round the corners. The wheel arches are cut out of it;
//   - the top: bonnet, scuttle, the shelf beside the windows, boot;
//   - the cabin: windscreen, roof, rear window and the sides with windows of any outline;
//   - everything that lies on these surfaces (lamps, grilles, panel gaps, trim, letters):
//     outlines drawn on the surface, following its curves.
// Meshes are made at three levels of detail from the same measures.
import { MeshBuilder, F_GLASS, F_ALWAYS } from '../../gfx/builder.js';
import { L } from '../../gfx/textures.js';

export const lerp = (a, b, t) => a + (b - a) * t;
export const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const sm = (t) => { t = cl(t); return t * t * (3 - 2 * t); };

// a smooth curve through knots [[x, y], ...] that never overshoots them (monotone cubic)
export function curve(K) {
  const n = K.length;
  if (n === 1) return () => K[0][1];
  const X = K.map((k) => k[0]), Y = K.map((k) => k[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / Math.max(1e-6, X[i + 1] - X[i]));
  m.push(d[0]);
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) { m.push(0); continue; }
    const a = X[i] - X[i - 1], b = X[i + 1] - X[i], w1 = 2 * b + a, w2 = b + 2 * a;
    m.push((w1 + w2) / (w1 / d[i - 1] + w2 / d[i]));
  }
  m.push(d[n - 2]);
  return (x) => {
    if (x <= X[0]) return Y[0];
    if (x >= X[n - 1]) return Y[n - 1];
    let i = 0;
    while (x > X[i + 1]) i++;
    const h = X[i + 1] - X[i], t = (x - X[i]) / h, t2 = t * t, t3 = t2 * t;
    return Y[i] * (2 * t3 - 3 * t2 + 1) + h * m[i] * (t3 - 2 * t2 + t) + Y[i + 1] * (3 * t2 - 2 * t3) + h * m[i + 1] * (t3 - t2);
  };
}
// straight lines between the knots
export function lines(K) {
  const n = K.length;
  return (x) => {
    if (x <= K[0][0]) return K[0][1];
    if (x >= K[n - 1][0]) return K[n - 1][1];
    let i = 0;
    while (x > K[i + 1][0]) i++;
    return lerp(K[i][1], K[i + 1][1], (x - K[i][0]) / Math.max(1e-6, K[i + 1][0] - K[i][0]));
  };
}
const uniq = (a, e) => { a.sort((p, q) => p - q); const o = []; for (const v of a) if (!o.length || v - o[o.length - 1] > e) o.push(v); return o; };

// ------------------------------------------------------------------ materials
// Painted parts are marked in the vertex alpha (the paint slot): the shape is built once and
// coloured afterwards for every car (see tint).
export const SLOT = { body: 254, roof: 253, extra: 252, rim: 251 };
export const M = {
  paint: (b, slot = 'body', gloss = true) => { b.mat(L.WHITE_GLOSS, 0, gloss ? F_GLASS : 0).hex('#ffffff'); b.ca = SLOT[slot]; return b; },
  gloss: (b, c) => { b.mat(L.WHITE_GLOSS, 0, F_GLASS).hex(c); b.ca = 255; return b; },
  matt: (b, c) => { b.mat(L.WHITE, 0, 0).hex(c); b.ca = 255; return b; },
  lamp: (b, c, e, thr) => { b.mat(L.WHITE_GLOSS, e, F_GLASS, thr).hex(c); b.ca = 255; return b; },
  on: (b, c, e) => { b.mat(L.WHITE, e, F_ALWAYS).hex(c); b.ca = 255; return b; },
};
export const DARK = '#0b0c0d', TRIM = '#17191b', GLASSC = '#10161b', CHROME = '#c9cdd2', RUBBER = '#0a0a0b';

// ------------------------------------------------------------------ meshes
// normals of a grid of points P[i][j] (faces weighted by their size), pointing the way
// hint(p) says on the whole
function gridNormals(P, hint) {
  const ni = P.length, nj = P[0].length, N = P.map((r) => r.map(() => [0, 0, 0]));
  let sum = 0;
  for (let i = 0; i < ni - 1; i++) for (let j = 0; j < nj - 1; j++) {
    const a = P[i][j], b = P[i + 1][j], c = P[i + 1][j + 1], d = P[i][j + 1];
    const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = d[0] - b[0], vy = d[1] - b[1], vz = d[2] - b[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const n of [N[i][j], N[i + 1][j], N[i + 1][j + 1], N[i][j + 1]]) { n[0] += nx; n[1] += ny; n[2] += nz; }
    const h = hint(a);
    sum += nx * h[0] + ny * h[1] + nz * h[2];
  }
  const sg = sum < 0 ? -1 : 1;
  for (let i = 0; i < ni; i++) for (let j = nj - 1; j >= 0; j--) {
    const n = N[i][j], l = Math.hypot(n[0], n[1], n[2]);
    if (l < 1e-9) { const q = j < nj - 1 ? N[i][j + 1] : [0, 1, 0]; n[0] = q[0]; n[1] = q[1]; n[2] = q[2]; } else { n[0] *= sg / l; n[1] *= sg / l; n[2] *= sg / l; }
  }
  return { N, flip: sg < 0 };
}
// put a grid into builders: to(i, j) names the builder of a cell (null: left out); mir: the
// other side of the car
function putGrid(P, G, to, mir = false, uv = 0.25) {
  const ni = P.length, nj = P[0].length, sx = mir ? -1 : 1, V = new Map();
  const fl = mir ? !G.flip : G.flip;
  for (let i = 0; i < ni - 1; i++) for (let j = 0; j < nj - 1; j++) {
    const b = to(i, j);
    if (!b) continue;
    let ids = V.get(b);
    if (!ids) V.set(b, (ids = new Int32Array(ni * nj).fill(-1)));
    const id = (p, q) => {
      const k = p * nj + q;
      if (ids[k] >= 0) return ids[k];
      b.grow(1, 0);
      const v = P[p][q], n = G.N[p][q];
      return (ids[k] = b.vert(sx * v[0], v[1], v[2], sx * n[0], n[1], n[2], v[2] * uv, v[1] * uv));
    };
    const A = P[i][j], B = P[i + 1][j], C = P[i + 1][j + 1], D = P[i][j + 1];
    const e = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) < 1e-5;
    const a = id(i, j), bb = id(i + 1, j), c = id(i + 1, j + 1), d = id(i, j + 1);
    b.grow(0, 6);
    if (!e(A, B) && !e(B, C) && !e(A, C)) { if (fl) b.tri(a, c, bb); else b.tri(a, bb, c); }
    if (!e(A, C) && !e(C, D) && !e(A, D)) { if (fl) b.tri(a, d, c); else b.tri(a, c, d); }
  }
}
export function sheet(b, P, hint, mir = false) { const G = gridNormals(P, typeof hint === 'function' ? hint : () => hint); putGrid(P, G, () => b, mir); }
// a flat polygon, convex, facing n
export function poly(b, P, n) {
  let nx = 0, ny = 0, nz = 0;
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[0], p = P[i], q = P[i + 1];
    const ux = p[0] - a[0], uy = p[1] - a[1], uz = p[2] - a[2], vx = q[0] - a[0], vy = q[1] - a[1], vz = q[2] - a[2];
    nx += uy * vz - uz * vy; ny += uz * vx - ux * vz; nz += ux * vy - uy * vx;
  }
  if (nx * n[0] + ny * n[1] + nz * n[2] < 0) { P = P.slice().reverse(); nx = -nx; ny = -ny; nz = -nz; }
  const l = Math.hypot(nx, ny, nz) || 1;
  b.grow(P.length, (P.length - 2) * 3);
  const i0 = P.map((p) => b.vert(p[0], p[1], p[2], nx / l, ny / l, nz / l, p[2] * 0.25, p[1] * 0.25))[0];
  for (let i = 1; i < P.length - 1; i++) b.tri(i0, i0 + i, i0 + i + 1);
}
// an egg-shaped body (mirrors, knobs): e 1 round .. 0.3 boxy
export function pod(b, x, y, z, rx, ry, rz, e = 0.6, k = 10, r = 6) {
  const f = (v) => Math.sign(v) * Math.pow(Math.abs(v), e), P = [];
  for (let i = 0; i <= k; i++) {
    const a = (i / k) * Math.PI * 2, row = [];
    for (let j = 0; j <= r; j++) { const h = (j / r - 0.5) * Math.PI, c = f(Math.cos(h)); row.push([x + rx * c * f(Math.cos(a)), y + ry * f(Math.sin(h)), z + rz * c * f(Math.sin(a))]); }
    P.push(row);
  }
  sheet(b, P, (p) => [p[0] - x, p[1] - y, p[2] - z]);
}

// the vertical slices of a polygon [[a, b], ...]: f(a0, a1, lo0, hi0, lo1, hi1), cut at every
// corner and at the given places
function slices(Q, cuts, f) {
  const n = Q.length;
  let lo = Infinity, hi = -Infinity;
  for (const q of Q) { lo = Math.min(lo, q[0]); hi = Math.max(hi, q[0]); }
  const st = uniq([...Q.map((q) => q[0]), ...cuts.filter((c) => c > lo && c < hi)], 1e-4);
  for (let k = 0; k < st.length - 1; k++) {
    const a0 = st[k], a1 = st[k + 1], am = (a0 + a1) / 2, X = [];
    for (let i = 0; i < n; i++) {
      const p = Q[i], q = Q[(i + 1) % n];
      if ((p[0] <= am) === (q[0] <= am)) continue;
      const y = (a) => p[1] + (q[1] - p[1]) * (a - p[0]) / (q[0] - p[0]);
      X.push([y(am), y(a0), y(a1)]);
    }
    X.sort((p, q) => p[0] - q[0]);
    for (let i = 0; i + 1 < X.length; i += 2) f(a0, a1, X[i][1], X[i + 1][1], X[i][2], X[i + 1][2]);
  }
}
const inPoly = (Q, a, b) => { let r = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const p = Q[i], q = Q[j]; if ((p[1] > b) !== (q[1] > b) && a < (q[0] - p[0]) * (b - p[1]) / (q[1] - p[1]) + p[0]) r = !r; } return r; };
export { inPoly };

const NT = 260;
export class Body {
  // D: the measures (catalog.js), K: how this one is built { low, wide: [front, rear] }
  constructor(D, K = {}) {
    this.D = D; this.K = K;
    const [Lg, W, H, WB, FO] = D.d;
    this.L = D.cab || Lg; this.hw = W / 2; this.H = H; this.sf = FO; this.sr = FO + WB; this.Z0 = FO + WB / 2;
    this.low = K.low || 0;
    const nose = D.nose || [0.8, 3.6], tail = D.tail || [0.7, 4.2];
    // the outline from above
    const O = [], pw = curve(D.pw || [[0, 0.97], [FO, 1], [FO + WB, 1], [Lg, 0.97]]), nq = 40;
    const q = (n, t) => Math.pow(Math.max(0, t), 2 / n);
    for (let i = 0; i <= nq; i++) { const a = (i / nq) * Math.PI / 2, s = nose[0] * (1 - q(nose[1], Math.cos(a))); O.push([this.hw * pw(s) * q(nose[1], Math.sin(a)), s]); }
    const s0 = nose[0], s1 = this.L - tail[0];
    for (let i = 1; i < 60; i++) { const s = lerp(s0, s1, i / 60); O.push([this.hw * pw(s), s]); }
    for (let i = 0; i <= nq; i++) { const a = (1 - i / nq) * Math.PI / 2, s = this.L - tail[0] * (1 - q(tail[1], Math.cos(a))); O.push([this.hw * pw(s) * q(tail[1], Math.sin(a)), s]); }
    const A = [0];
    for (let i = 1; i < O.length; i++) A.push(A[i - 1] + Math.hypot(O[i][0] - O[i - 1][0], O[i][1] - O[i - 1][1]));
    this.U = A[A.length - 1];
    this.T = new Float64Array((NT + 1) * 4);
    for (let i = 0, k = 0; i <= NT; i++) {
      const u = (i / NT) * this.U;
      while (k < O.length - 2 && A[k + 1] < u) k++;
      const t = (u - A[k]) / Math.max(1e-9, A[k + 1] - A[k]);
      this.T[i * 4] = lerp(O[k][0], O[k + 1][0], t); this.T[i * 4 + 1] = lerp(O[k][1], O[k + 1][1], t);
    }
    for (let i = 0; i <= NT; i++) {
      const a = Math.max(0, i - 1), b = Math.min(NT, i + 1);
      let dx = this.T[b * 4] - this.T[a * 4], ds = this.T[b * 4 + 1] - this.T[a * 4 + 1];
      if (i === 0) { dx = 1; ds = 0; } else if (i === NT) { dx = -1; ds = 0; }
      const l = Math.hypot(dx, ds) || 1;
      this.T[i * 4 + 2] = ds / l; this.T[i * 4 + 3] = -dx / l;
    }
    // heights and leans
    this.topF = curve(D.top);
    const b = D.bot || [0.18, 0.2, 0.22];
    this.bF = b[0]; this.bS = b[1]; this.bR = b[2];
    this.sec = curve(D.sec || [[0, 0.05], [0.1, 0.018], [0.3, 0.002], [0.55, 0], [0.8, 0.006], [0.91, 0.016], [0.965, 0.032], [1, 0.06]]);
    this.fp = curve(D.fp); this.rp = curve(D.rp);
    const [cf, cr] = D.cr || [0.05, 0.04];
    this.crown = curve(D.crn || [[0, 0], [0.45, cf * 0.8], [1, cf], [this.L - 1, cr], [this.L - 0.35, cr * 0.8], [this.L, 0]]);
    // the arches: circles round the wheel centres
    const r = D.ty[0], ac = D.arch || [r + 0.05, r + 0.05], wide = K.wide || [0, 0], fl = D.flare || [0.012, 0.014];
    this.arch = [{ s: this.sf, R: ac[0], f: fl[0] + (wide[0] || 0), k: D.fk || 0.13 }];
    if (this.sr < this.L - 0.2) this.arch.push({ s: this.sr, R: ac[1], f: fl[1] + (wide[1] || 0), k: D.fk || 0.13 });
    this.yW = r + this.low;                      // wheel centre height in the body's own frame
    for (const a of this.arch) a.y = this.yW;
    this.capTable();
    this.cabinShape();
  }
  z(s) { return this.Z0 - s; }
  // the outline at arc length u: [x, s, nx, ns]
  out(u, o) {
    const f = cl(u / this.U) * NT, i = Math.min(NT - 1, f | 0), t = f - i, T = this.T, k = i * 4;
    o[0] = lerp(T[k], T[k + 4], t); o[1] = lerp(T[k + 1], T[k + 5], t);
    let a = lerp(T[k + 2], T[k + 6], t), b = lerp(T[k + 3], T[k + 7], t);
    const l = Math.hypot(a, b) || 1;
    o[2] = a / l; o[3] = b / l;
    return o;
  }
  // arc length of a place s along the side
  uS(s) {
    let lo = 0, hi = NT;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (this.T[m * 4 + 1] < s) lo = m; else hi = m; }
    const a = this.T[lo * 4 + 1], b = this.T[hi * 4 + 1];
    return ((lo + cl((s - a) / Math.max(1e-6, b - a))) / NT) * this.U;
  }
  edges(o) { // top and bottom edge of the skin at an outline place
    const wF = o[3] < 0 ? o[3] * o[3] : 0, wR = o[3] > 0 ? o[3] * o[3] : 0, wS = o[2] * o[2];
    return [this.topF(o[1]), wF * this.bF + wS * this.bS + wR * this.bR, wF, wS, wR];
  }
  // a point of the skin: u, height y, raised by off -> [x, y, z]
  at(u, y, off = 0) {
    const o = this.out(u, this._o || (this._o = [0, 0, 0, 0])), e = this.edges(o), t = (y - e[1]) / Math.max(0.05, e[0] - e[1]);
    let d = off - (e[2] * this.fp(y) + e[3] * this.sec(cl(t)) + e[4] * this.rp(y));
    if (e[3] > 0.5) for (const a of this.arch) {
      const h = Math.hypot(o[1] - a.s, y - a.y) - a.R;
      if (h < a.k) d += a.f * sm(1 - Math.max(0, h) / a.k) * (e[3] - 0.5) * 2;
    }
    return [o[0] + o[2] * d, y, this.Z0 - (o[1] + o[3] * d)];
  }
  // how low the skin reaches at u: over a wheel arch its edge, else its foot
  foot(u) {
    const o = this.out(u, this._q || (this._q = [0, 0, 0, 0]));
    let y = -9;
    if (o[2] > 0.7) for (const a of this.arch) { const d = Math.abs(o[1] - a.s); if (d < a.R) y = Math.max(y, a.y + Math.sqrt(a.R * a.R - d * d)); }
    return y;
  }
  // the same with its normal
  atN(u, y, off = 0) {
    y = Math.max(y, this.foot(u));
    const e = 0.012, p = this.at(u, y, off), a = this.at(Math.min(this.U, u + e), y), b = this.at(Math.max(0, u - e), y), c = this.at(u, y + e), d = this.at(u, y - e);
    const ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], vx = c[0] - d[0], vy = c[1] - d[1], vz = c[2] - d[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const o = this._o; // outline normal at u + ... (sign only)
    this.out(u, o);
    if (nx * o[2] - nz * o[3] < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const l = Math.hypot(nx, ny, nz) || 1;
    return [p, [nx / l, ny / l, nz / l]];
  }
  top(u) { return this.topF(this.out(u, [0, 0, 0, 0])[1]); }
  bottom(u) { return this.edges(this.out(u, [0, 0, 0, 0]))[1]; }

  // ---------------------------------------------------------------- the top
  capTable() {
    const n = 220, E = [];
    let last = -1;
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * this.U, y = this.top(u), p = this.at(u, y), s = this.Z0 - p[2];
      if (s <= last + 1e-5) continue;
      last = s; E.push([s, p[0], y]);
    }
    this.cE = E;
  }
  // the edge of the top at s: [x, y]
  edge(s) {
    const E = this.cE;
    if (s <= E[0][0]) return [E[0][1], E[0][2]];
    if (s >= E[E.length - 1][0]) return [E[E.length - 1][1], E[E.length - 1][2]];
    let lo = 0, hi = E.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (E[m][0] < s) lo = m; else hi = m; }
    const t = (s - E[lo][0]) / Math.max(1e-6, E[hi][0] - E[lo][0]);
    return [lerp(E[lo][1], E[hi][1], t), lerp(E[lo][2], E[hi][2], t)];
  }
  capY(s, x) {
    const e = this.edge(s), q = Math.min(1, Math.abs(x) / Math.max(0.05, e[0]));
    let y = e[1] + this.crown(s) * (1 - Math.pow(q, 2.3));
    for (const d of this.D.dome || []) { // raised or sunk places on the top: [s0, s1, x0, x1, height, soft]
      const [a, b, x0, x1, h, k = 0.08] = d, ax = Math.abs(x);
      y += h * sm((s - a) / k) * sm((b - s) / k) * (x0 > 0 ? sm((ax - x0 + k / 2) / k) : 1) * sm((x1 - ax + k / 2) / k);
    }
    return y;
  }
  cap(x, s, off = 0) {
    const xm = Math.max(0, this.edge(s)[0] - 0.006);
    if (Math.abs(x) > xm) x = Math.sign(x) * xm; // (never off the edge)
    const y = this.capY(s, x), e = 0.02;
    const gx = (this.capY(s, x + e) - this.capY(s, x - e)) / (2 * e), gs = (this.capY(s + e, x) - this.capY(s - e, x)) / (2 * e);
    const l = Math.hypot(gx, 1, gs), n = [-gx / l, 1 / l, gs / l];
    return [[x + n[0] * off, y + n[1] * off, this.Z0 - s + n[2] * off], n];
  }

  // ---------------------------------------------------------------- the cabin
  cabinShape() {
    const G = this.G = { shelf: 0.05, lean: 0.17, bow: [0.16, 0.07, 0.04, 0.09], cr: 0.045, tap: [0.01, 0.02], bulge: [0.012, 0.012], ...this.D.gh };
    if (this.K.roofCut) G.roof = G.roof.map(([s, y]) => [s, y - this.K.roofCut]);
    const R = G.roof, n = R.length;
    this.R = curve(R);
    this.a1 = R[0][0]; this.c1 = R[n - 1][0];
    let [b0, b1, r0, r1] = G.bow;
    { // (the rear pane stands inside the rounded corners of the tail)
      const E = this.cE, end = E[E.length - 1][0] - 0.005;
      G.rw = Math.min(G.rw, end);
      let i = E.length - 1;
      while (i > 0 && E[i][1] < this.hw * 0.9) i--;
      if (E[i][0] > G.rw - 0.6) r0 = Math.max(r0, G.rw - E[i][0]);
    }
    this.sA0 = G.ws + b0; this.sA1 = this.a1 + b1; this.sC1 = this.c1 - r1; this.sC0 = Math.max(this.sC1 + 0.012, G.rw - r0);
    this.sM = (this.sA0 + this.sC0) / 2;
    this.yRoof = Math.max(...R.map((r) => r[1]));
    // the belt under the windows (kept off the rounded corners of the outline)
    this.yA0 = this.baseY(this.sA0); this.yC0 = this.baseY(this.sC0);
    this.yA1 = this.R(this.sA1) - G.cr; this.yC1 = this.R(this.sC1) - G.cr;
    this.win = this.D.win || (this.D.w ? this.autoWin(this.D.w) : []);
  }
  // Side windows from the places of the pillars. w: [B pillar, (rear door's end,) the rear
  // edge's foot and head]; o: { a: the front pillar's thickness, up: the frame above, p: half
  // a pillar's width, kink: the foot of the rear edge lifted by this much }
  autoWin(w) {
    const o = this.D.wo || {}, p = o.p ?? 0.03, up = o.up ?? 0.034, a = o.a ?? 0.065, dn = o.dn ?? 0.014;
    const top = (s) => this.sailTop(s) - up, bot = (s) => this.baseY(s) + dn;
    // a window between a front and a rear edge, each [s at the foot, s at the head]
    const mk = (f, r, kink = 0) => {
      const Q = [], n = 7, b0 = f[0], b1 = r[0], t0 = Math.min(f[1], r[1] - 0.01), t1 = r[1];
      for (let i = 0; i <= n; i++) { const s = lerp(b0, b1, i / n); Q.push([s, bot(s) + kink * Math.pow(i / n, 3)]); }
      for (let i = 0; i <= n; i++) { const s = lerp(t1, t0, i / n); Q.push([s, Math.max(top(s), bot(cl(s, Math.min(b0, b1), Math.max(b0, b1))) + 0.004)]); }
      return Q;
    };
    const A = [this.sA0 + a * 1.5, this.sA1 + a], out = [];
    if (o.vent) { const v = o.vent; out.push(mk(A, [v, v]), mk([v + 0.02, v + 0.02], [w[0] - p, w[0] - p])); this.vent = 1; } else out.push(mk(A, [w[0] - p, w[0] - p]));
    if (w.length === 3 && w[1] > w[0] + 0.05) out.push(mk([w[0] + p, w[0] + p], [w[1], w[2]], o.kink));
    if (w.length === 4) {
      const [, C, e0, e1] = w;
      if (e0 > C + 0.09) { out.push(mk([w[0] + p, w[0] + p], [C - 0.016, Math.min(C - 0.016, e1)])); out.push(mk([C + 0.016, Math.min(C + 0.016, e1 - 0.01)], [e0, e1], o.kink)); } else out.push(mk([w[0] + p, w[0] + p], [e0, e1], o.kink));
    }
    if (w.length === 6) { out.push(mk([w[0] + p, w[0] + p], [w[1] - p, w[1] - p])); out.push(mk([w[2], w[3]], [w[4], w[5]], o.kink)); }
    return out;
  }
  baseX(s) {
    const G = this.G, e = this.edge(s)[0], k = s < this.sM ? (this.sM - s) / (this.sM - this.sA0) : (s - this.sM) / (this.sC0 - this.sM);
    return e - G.shelf - (s < this.sM ? G.tap[0] : G.tap[1]) * k * k;
  }
  baseY(s) { return this.capY(s, this.baseX(s)); }
  // the cabin's side: x at s and height y
  sideX(s, y) {
    const G = this.G, yb = this.baseY(s), h = cl((y - yb) / Math.max(0.2, this.yRoof - 0.045 - yb), 0, 1.2);
    return this.baseX(s) - G.lean * (0.82 * h + 0.18 * h * h) + G.bulge[0] * 4 * h * (1 - Math.min(1, h));
  }
  // the upper edge of the cabin's side
  sailTop(s) {
    if (s <= this.sA1) { const t = cl((s - this.sA0) / Math.max(1e-6, this.sA1 - this.sA0)); return lerp(this.yA0, this.yA1, t) + this.G.bulge[1] * 4 * t * (1 - t); }
    if (s >= this.sC1) { const t = cl((s - this.sC1) / Math.max(1e-6, this.sC0 - this.sC1)); return lerp(this.yC1, this.yC0, t) + (this.G.cb ?? this.G.bulge[1]) * 4 * t * (1 - t); }
    return this.R(s) - this.G.cr;
  }
  side(s, y, off = 0) {
    const e = 0.02, x = this.sideX(s, y), gy = (this.sideX(s, y + e) - this.sideX(s, y - e)) / (2 * e), gs = (this.sideX(s + e, y) - this.sideX(s - e, y)) / (2 * e);
    const l = Math.hypot(1, gy, gs), n = [1 / l, -gy / l, gs / l];
    return [[x + n[0] * off, y + n[1] * off, this.Z0 - s + n[2] * off], n];
  }
  // a pane from side to side: end 'F' the windscreen, 'R' the rear window; q -1..1 across,
  // v 0 foot .. 1 head
  pane(end, q, v, off = 0) {
    const f = end === 'F', s0 = f ? this.sA0 : this.sC0, y0 = f ? this.yA0 : this.yC0, s1 = f ? this.sA1 : this.sC1, y1 = f ? this.yA1 : this.yC1;
    const c0 = f ? this.G.ws : this.G.rw, c1 = f ? this.a1 : this.c1, g = f ? this.G.bulge[1] : this.G.cb ?? this.G.bulge[1];
    const pt = (Q, w) => {
      const se = lerp(s0, s1, w), ye = lerp(y0, y1, w) + g * 4 * w * (1 - w), xe = this.sideX(se, ye), k = Math.pow(Math.abs(Q), 2.2);
      const sc = lerp(c0, c1, w), yc = lerp(this.capY(c0, 0), this.R(c1), w) + g * 4 * w * (1 - w);
      return [Q * xe, lerp(yc, ye, k), this.Z0 - lerp(sc, se, k)];
    };
    const p = pt(q, v), e = 0.02;
    if (off === 0 && !this._pn) return [p, null];
    const a = pt(q + e, v), b = pt(q - e, v), c = pt(q, v + e), d = pt(q, v - e);
    const ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], vx = c[0] - d[0], vy = c[1] - d[1], vz = c[2] - d[2];
    let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    if (n[2] * (f ? 1 : -1) + n[1] * 0.3 < 0) n = n.map((w) => -w);
    const l = Math.hypot(...n) || 1;
    n = n.map((w) => w / l);
    return [[p[0] + n[0] * off, p[1] + n[1] * off, p[2] + n[2] * off], n];
  }
  roofPt(s, q, off = 0) {
    const y1 = this.R(s) - this.G.cr, xe = this.sideX(s, y1), k = Math.pow(Math.abs(q), 2.8);
    const sf = this.a1 + this.G.bow[1] * Math.pow(Math.abs(q), 2.2), sr = this.c1 - this.G.bow[3] * Math.pow(Math.abs(q), 2.2);
    const S = lerp(sf, sr, (s - this.a1) / Math.max(1e-6, this.c1 - this.a1));
    const X = this.sideX(S, this.R(S) - this.G.cr);
    let y = this.R(S) - this.G.cr * k;
    if (this.G.bub) y += this.G.bub * Math.exp(-(((Math.abs(q) - 0.45) / 0.22) ** 2)) * sm((S - this.a1) / 0.2) * sm((this.c1 - S) / 0.3); // double-bubble roof
    return [q * (off ? X - off : X), y - off, this.Z0 - S];
  }

  // ---------------------------------------------------------------- the shell
  // q: 0 full, 1 half, 2 far. T: { ext, door (null: closed car), int, gl, doorGl }
  // (made in small steps: a car near by takes longer than a frame has room for)
  *shell(T, q) {
    const D = this.D, ext = T.ext, open = !!T.int, door = T.door;
    // where the driver's door is: [front edge, rear edge] along s
    const dr = D.door || [this.sA0 + 0.02, this.sB()];
    this.dr = dr;
    // stations along the outline
    const us = [], nF = [9, 5, 3][q], uf = this.uS(D.nose ? D.nose[0] * 0.8 : 0.6), ur = this.uS(this.L - (D.tail ? D.tail[0] : 0.7) * 0.8);
    for (let i = 0; i <= nF; i++) us.push(uf * i / nF);
    const nS = [Math.ceil((ur - uf) / 0.2), Math.ceil((ur - uf) / 0.5), 3][q];
    for (let i = 1; i < nS; i++) us.push(lerp(uf, ur, i / nS));
    for (let i = 0; i <= nF; i++) us.push(lerp(ur, this.U, i / nF));
    if (q < 2) for (const a of this.arch) {
      const k = [8, 4][q];
      for (let i = -k; i <= k; i++) us.push(this.uS(a.s + a.R * Math.sin((i / k) * Math.PI / 2)));
      if (!q) for (const e of [a.R + 0.03, a.R + 0.08, a.R + a.k]) us.push(this.uS(a.s - e), this.uS(a.s + e));
    }
    const G = this.G, keep = [];
    if (q < 2) for (let i = 0; i <= 3; i++) { keep.push(G.ws + (this.sA0 - G.ws) * i / 3, G.rw - (G.rw - this.sC0) * i / 3); }
    if (q < 1) keep.push(dr[0], dr[1]);
    let cols = uniq(us, q ? 0.03 : 0.016);
    for (const s of keep) { const u = this.uSt(s); cols = cols.filter((c) => Math.abs(c - u) > 0.012 || c === 0 || c === this.U); cols.push(u); }
    cols = uniq(cols, 0.002);
    cols[0] = 0; cols[cols.length - 1] = this.U;
    // rows: every knot of the three profiles
    const tF = this.top(0), tR = this.top(this.U), tk = [0, 1];
    for (const k of (D.sec || [[0.08], [0.3], [0.55], [0.8], [0.91], [0.965]])) tk.push(k[0]);
    if (q < 2) tk.push(...(D.crease || []));
    if (q < 2) { for (const k of D.fp) tk.push((k[0] - this.bF) / (tF - this.bF)); for (const k of D.rp) tk.push((k[0] - this.bR) / (tR - this.bR)); }
    let rows = uniq(tk.filter((t) => t > 0.02 && t < 0.985), [0.022, 0.07, 0.24][q]);
    rows = [0, ...rows, 1];
    const gap = [0.11, 0.24, 0.5][q];
    for (let i = 0; i < rows.length - 1; i++) if (rows[i + 1] - rows[i] > gap) { rows.splice(i + 1, 0, (rows[i] + rows[i + 1]) / 2); i--; }
    if (rows.length > 2 && 1 - rows[rows.length - 2] < 0.012) rows.splice(rows.length - 2, 1);
    const O = [0, 0, 0, 0], P = [], info = [];
    for (const u of cols) {
      this.out(u, O);
      const s = O[1], e = this.edges(O), row = [];
      let yA = -1;
      if (q < 2 && O[2] > 0.7) for (const a of this.arch) { const d = Math.abs(s - a.s); if (d < a.R) yA = Math.max(yA, a.y + Math.sqrt(a.R * a.R - d * d)); }
      for (const t of rows) row.push(this.at(u, Math.max(lerp(e[1], e[0], t), Math.min(yA, e[0] - 0.02))));
      P.push(row); info.push({ u, s, yA, bot: e[1], sd: O[2] });
    }
    for (const j of [0, P.length - 1]) for (const p of P[j]) p[0] = 0;
    // (hard edges: the skin's shading starts afresh there)
    const hard = q === 2 ? [] : (D.crease || []).map((t) => rows.reduce((b, v, j) => (Math.abs(v - t) < Math.abs(rows[b] - t) ? j : b), 0)).filter((j) => j > 0 && j < rows.length - 1);
    const cutsJ = uniq([0, ...hard, rows.length - 1], 0.5), bands = [];
    for (let k = 0; k < cutsJ.length - 1; k++) { const Pk = P.map((r) => r.slice(cutsJ[k], cutsJ[k + 1] + 1)); bands.push({ j0: cutsJ[k], P: Pk, G: gridNormals(Pk, (p) => [p[0], 0, p[2]]) }); }
    const NL = bands[bands.length - 1];
    if (!q) yield 1;
    // the top: from the edge in to the middle, or to the foot of the cabin
    const ks = [[0, 0.04, 0.1, 0.2, 0.36, 0.56, 0.78, 1], [0, 0.08, 0.25, 0.6, 1], [0, 0.3, 1]][q], C = [], under = [];
    for (let i = 0; i < cols.length; i++) {
      const e = P[i][rows.length - 1], s = this.Z0 - e[2];
      let xin = 0;
      if (q < 2 && s > G.ws && s < G.rw) {
        if (s < this.sA0) xin = this.baseX(this.sA0) * Math.pow(cl((s - G.ws) / (this.sA0 - G.ws)), 1 / 2.2);
        else if (s > this.sC0) xin = this.baseX(this.sC0) * Math.pow(cl((G.rw - s) / Math.max(1e-6, G.rw - this.sC0)), 1 / 2.2);
        else xin = this.baseX(s);
      }
      under.push(xin > 0);
      C.push(ks.map((k) => { const x = lerp(e[0], Math.min(e[0], xin), k); return k === 0 ? e.slice() : [x, this.capY(s, x), e[2]]; }));
    }
    const NC = gridNormals(C, () => [0, 1, 0]);
    // one normal where the side runs into the top
    const J = rows.length - 1 - NL.j0;
    for (let i = 0; i < cols.length; i++) {
      if (D.sharp) break;
      const a = NL.G.N[i][J], b = NC.N[i][0], n = [a[0] + b[0], a[1] + b[1], a[2] + b[2]], l = Math.hypot(...n) || 1;
      for (let k = 0; k < 3; k++) a[k] = b[k] = n[k] / l;
    }
    for (let i = 0; i < cols.length; i++) {
      NC.N[i][ks.length - 1][0] *= xinZero(C[i][ks.length - 1][0]); NC.N[i][ks.length - 1] = unit(NC.N[i][ks.length - 1]);
    }
    for (const i of [0, cols.length - 1]) for (const bd of bands) for (const n of bd.G.N[i]) { n[0] = 0; const l = Math.hypot(n[1], n[2]) || 1; n[1] /= l; n[2] /= l; }
    if (!q) yield 1;
    const tD = 0.16;   // the door's foot: above the sill
    const isDoor = (i) => door && info[i].s >= dr[0] - 0.004 && info[i + 1].s <= dr[1] + 0.004 && info[i].sd > 0.7;
    const slot = D.slot || 'body';
    for (const mir of [false, true]) {
      const bT = (i, j) => (mir && isDoor(i) && rows[j] >= tD - 0.02 ? door : ext);
      M.paint(ext, slot); if (door) M.paint(door, slot);
      for (const bd of bands) putGrid(bd.P, bd.G, (i, j) => bT(i, j + bd.j0), mir);
      const hood = D.hoodSlot;
      if (hood) { putGrid(C, NC, (i) => (info[i].s < G.ws ? null : mir && isDoor(i) ? door : ext), mir); M.paint(ext, hood); putGrid(C, NC, (i) => (info[i].s < G.ws ? ext : null), mir); M.paint(ext, slot); }
      else putGrid(C, NC, (i) => (mir && isDoor(i) ? door : ext), mir);
      if (!q) yield 1;
    }
    this.cols = cols; this.info = info; this.rows = rows; this.P = P; this.tD = tD;
    if (q < 2) this.belly(ext, q);
    if (!q) yield 1;
    this.cabin(T, q);
    if (open) this.jambs(T);
    return this;
  }
  uSt(s) { // the outline place whose top edge is at s (the top leans in, near the ends that moves it)
    let u = this.uS(s);
    for (let k = 0; k < 3; k++) { const p = this.at(u, this.top(u)); u = cl(u + (s - (this.Z0 - p[2])), 0, this.U); }
    return u;
  }
  sB() { // the B pillar: the rear edge of the front window
    const w = this.win[this.vent ? 1 : 0];
    return this.D.w ? this.D.w[0] : w ? Math.max(...w.map((p) => p[0])) + 0.03 : this.sA0 + 1;
  }
  // the underside and the wheel wells
  belly(ext, q) {
    const n = this.cols.length, xi = this.hw - this.D.ty[1] - 0.2;
    M.matt(ext, '#0a0a0b');
    for (const mir of [false, true]) {
      const P = [];
      for (let i = 0; i < n; i++) { const I = this.info[i], p = this.at(I.u, I.bot), x = I.yA > I.bot ? Math.min(p[0], xi) : p[0]; P.push([[x, I.bot + 0.004, p[2]], [0, I.bot + 0.004, p[2]]]); }
      sheet(ext, P, [0, -1, 0], mir);
      for (const a of this.arch) {
        const k = q ? 6 : 12, W = [], Wi = [];
        const y0 = Math.max(this.bS, a.y - a.R + 0.001), a0 = Math.asin(cl((y0 - a.y) / a.R, -1, 1));
        for (let i = 0; i <= k; i++) {
          const t = lerp(a0, Math.PI - a0, i / k), s = cl(a.s + a.R * Math.cos(t), 0.07, this.L - 0.11), y = a.y + a.R * Math.sin(t), u = this.uS(s), p = this.at(u, y);
          W.push([[p[0] - 0.004, y, p[2]], [xi, y, p[2]]]); Wi.push([[xi, y, p[2]], [xi, y0, p[2]]]);
        }
        sheet(ext, W, (p) => [0, a.y - p[1], this.z(a.s) - p[2]], mir);
        sheet(ext, Wi, [1, 0, 0], mir);
        // the rolled lip of the wing
        if (!q) {
          M.paint(ext, this.D.lipSlot || this.D.slot || 'body');
          const Lp = W.map((w, i) => { const t = lerp(a0, Math.PI - a0, i / k), p = w[0]; return [[p[0] + 0.004, p[1], p[2]], [p[0] - 0.012, p[1] - 0.012 * Math.sin(t), p[2] + 0.012 * Math.cos(t)], [p[0] - 0.024, p[1] - 0.012 * Math.sin(t), p[2] + 0.012 * Math.cos(t)]]; });
          sheet(ext, Lp, (p) => [0, a.y - p[1], this.z(a.s) - p[2]], mir);
          M.matt(ext, '#0a0a0b');
        }
      }
    }
  }
  // the panes, pillars and roof
  cabin(T, q) {
    const D = this.D, G = this.G, ext = T.ext, open = !!T.int, wins = this.win, dr = this.dr;
    const rs = D.roofSlot || 'roof';
    this._pn = true;
    // --- the sides
    const nst = [0.14, 0.4, 0.9][q], st = [this.sA0, this.sA1, this.sC1, this.sC0];
    for (let s = this.sA0 + nst; s < this.sC0 - 0.02; s += nst) st.push(s);
    for (const w of wins) for (const p of w) st.push(p[0]);
    if (open) st.push(dr[0], dr[1]);
    const S = uniq(st.filter((s) => s >= this.sA0 - 1e-6 && s <= this.sC0 + 1e-6), 0.004);
    const pieces = [];     // [s0, s1, lo0, hi0, lo1, hi1, window index or -1]
    const e = 1e-4;
    for (let k = 0; k < S.length - 1; k++) {
      const a = S[k], b = S[k + 1], m = (a + b) / 2, iv = [];
      wins.forEach((w, wi) => {
        const X = [];
        for (let i = 0; i < w.length; i++) { const p = w[i], r = w[(i + 1) % w.length]; if ((p[0] <= m) === (r[0] <= m)) continue; const y = (s) => p[1] + (r[1] - p[1]) * (s - p[0]) / (r[0] - p[0]); X.push([y(m), y(a), y(b)]); }
        X.sort((p, r) => p[0] - r[0]);
        for (let i = 0; i + 1 < X.length; i += 2) iv.push([X[i], X[i + 1], wi]);
      });
      iv.sort((p, r) => p[0][0] - r[0][0]);
      let l0 = this.baseY(a) - 0.01, l1 = this.baseY(b) - 0.01;
      const h0 = this.sailTop(a), h1 = this.sailTop(b);
      const lim = (v, t) => Math.min(v, t - 0.012);
      for (const [lo, hi, wi] of iv) {
        const a0 = Math.max(l0, lim(lo[1], h0)), a1 = Math.max(l1, lim(lo[2], h1)), b0 = Math.max(a0, lim(hi[1], h0)), b1 = Math.max(a1, lim(hi[2], h1));
        pieces.push([a, b, l0, a0, l1, a1, -1]); pieces.push([a, b, a0, b0, a1, b1, wi]);
        l0 = b0; l1 = b1;
      }
      pieces.push([a, b, l0, h0, l1, h1, -1]);
    }
    // (neighbours share the points on their common edge, so that no gap shows between them)
    const EY = new Map(), key = (s) => Math.round(s * 1e4);
    for (const s of S) { const l = this.baseY(s) - 0.01, h = this.sailTop(s), n = q ? 1 : Math.max(2, Math.ceil((h - l) / 0.13)), Y = []; for (let i = 0; i <= n; i++) Y.push(lerp(l, h, i / n)); EY.set(key(s), Y); }
    for (const pc of pieces) { EY.get(key(pc[0])).push(pc[2], pc[3]); EY.get(key(pc[1])).push(pc[4], pc[5]); }
    for (const [k, Y] of EY) EY.set(k, uniq(Y, 0.001));
    const col = (s, l, h) => [l, ...EY.get(key(s)).filter((y) => y > l + 0.0015 && y < h - 0.0015), ...(h - l > e ? [h] : [])];
    const quadSide = (bld, pc, sd, off, inward) => {
      const [a, b, l0, h0, l1, h1] = pc;
      if (h0 - l0 < e && h1 - l1 < e) return;
      const YA = col(a, l0, h0), YB = col(b, l1, h1), g = inward ? -1 : 1, f = (sd > 0) !== !inward;
      bld.grow(YA.length + YB.length, (YA.length + YB.length) * 3);
      const put = (s, Y) => Y.map((y) => { const [A, N] = this.side(s, y, off); return bld.vert(sd * A[0], A[1], A[2], g * sd * N[0], g * N[1], g * N[2], A[2] * 0.25, A[1] * 0.25); });
      const A = put(a, YA), B = put(b, YB);
      let i = 0, j = 0;
      while (i < A.length - 1 || j < B.length - 1) {
        const up = j >= B.length - 1 || (i < A.length - 1 && (YA[i + 1] - l0) / Math.max(e, h0 - l0) <= (YB[j + 1] - l1) / Math.max(e, h1 - l1));
        const t = up ? [A[i], B[j], A[i + 1]] : [A[i], B[j], B[j + 1]];
        if (up) i++; else j++;
        if (f) bld.tri(t[1], t[0], t[2]); else bld.tri(t[0], t[1], t[2]);
      }
    };
    const setGlass = (b) => { b.mat(0).hex(D.tint || '#3a454b').alpha(D.tint ? 0.5 : 0.34); };
    const pil = D.pillar || 0;           // black pillars between the windows (0 painted)
    const wB = wins.length > 1;
    for (const sd of [1, -1]) for (const pc of pieces) {
      const m = (pc[0] + pc[1]) / 2, inDoor = sd < 0 && open && m > dr[0] && m < dr[1];
      if (pc[6] >= 0) {
        if (!open) { M.gloss(ext, GLASSC); quadSide(ext, pc, sd, -0.004); continue; }
        const g = inDoor && pc[6] <= (this.vent || 0) ? T.doorGl : T.gl;
        setGlass(g); quadSide(g, pc, sd, -0.004); quadSide(g, pc, sd, -0.004, true);
        continue;
      }
      // the strip under the driver's window goes with the door
      const low = inDoor && pc[2] <= this.baseY(pc[0]) + 0.001 && pc[4] <= this.baseY(pc[1]) + 0.001 && pieces.some((p) => p[0] === pc[0] && p[6] >= 0 && p[6] <= (this.vent || 0) && p[2] === pc[3]);
      const b = low ? T.door : ext;
      const between = pil && wB && m > wins[0].reduce((v, p) => Math.min(v, p[0]), 9) + 0.2 && m < wins[wins.length - 1].reduce((v, p) => Math.max(v, p[0]), 0) - 0.1 && pc[3] > this.baseY(m) + 0.08 && !(pc[3] >= this.sailTop(pc[0]) - 1e-4 && pieces.some((p) => p[0] === pc[0] && p[6] >= 0));
      const cloth = G.soft && m > this.D.w[0] - 0.02;
      if (cloth) M.matt(b, G.soft); else if (between) M.gloss(b, '#0d0e10'); else M.paint(b, G.floatC && m > this.sC1 - 0.25 ? 'body' : D.pillarSlot || 'body');
      quadSide(b, pc, sd, 0);
      if (open && !low) { M.matt(T.int, '#2b2d30'); T.int.occ = 1; quadSide(T.int, pc, sd, -0.007, true); }
    }
    // --- windscreen and rear window
    for (const end of ['F', 'R']) {
      const f = end === 'F', wm = f ? G.wm || [0.05, 0.02, 0.95] : G.rm || [0.07, 0.06, 0.93];
      if (!f && D.noRear) wm[0] = 1;
      const xe = this.pane(end, 1, 0.5)[0][0], qw = Math.max(0, 1 - wm[0] / xe);
      const Q = q === 2 ? [0, 1] : q === 1 ? [0, 0.5, qw, 1] : [0, 0.25, 0.5, 0.72, qw, 1], V = q === 2 ? [0, wm[1], wm[2], 1] : [0, wm[1], lerp(wm[1], wm[2], 0.33), lerp(wm[1], wm[2], 0.67), wm[2], 1];
      const P = Q.map((x) => V.map((v) => this.pane(end, x, v === 0 ? -0.05 : v)[0]));
      const N = gridNormals(P, () => [0, 0.4, f ? 1 : -1]);
      for (const n of N.N[0]) { n[0] = 0; const l = Math.hypot(n[1], n[2]) || 1; n[1] /= l; n[2] /= l; }
      const glass = (i, j) => (q === 2 ? j === 1 : i < Q.length - 2 && j > 0 && j < V.length - 2) && !(D.noRear && !f);
      const solid = !f && (D.noRear || G.rs) ? D.slot || 'body' : D.pillarSlot || 'body';
      for (const mir of [false, true]) {
        if (G.soft && !f) M.matt(ext, G.soft); else M.paint(ext, solid);
        putGrid(P, N, (i, j) => (glass(i, j) ? null : ext), mir);
        if (open) {
          setGlass(T.gl); putGrid(P, N, (i, j) => (glass(i, j) ? T.gl : null), mir);
          setGlass(T.gl); putGrid(P, { N: N.N.map((r) => r.map((n) => n.map((v) => -v))), flip: !N.flip }, (i, j) => (glass(i, j) ? T.gl : null), mir);
          M.matt(T.int, '#2b2d30'); T.int.occ = 1;
          const Pi = Q.map((x) => V.map((v) => this.pane(end, x, v === 0 ? -0.05 : v, -0.007)[0]));
          putGrid(Pi, { N: N.N.map((r) => r.map((n) => n.map((v) => -v))), flip: !N.flip }, (i, j) => (glass(i, j) ? null : T.int), mir);
        } else { M.gloss(ext, GLASSC); putGrid(P, N, (i, j) => (glass(i, j) ? ext : null), mir); }
      }
    }
    // --- the roof
    const nr = [Math.max(3, Math.ceil((this.c1 - this.a1) / 0.2)), 3, 1][q], qs = [[0, 0.3, 0.55, 0.75, 0.88, 0.95, 1], [0, 0.5, 0.85, 1], [0, 0.8, 1]][q], RP = [];
    for (let i = 0; i <= nr; i++) { const s = lerp(this.a1, this.c1, i / nr); RP.push(qs.map((x) => this.roofPt(s, x))); }
    const NR = gridNormals(RP, () => [0, 1, 0]);
    for (const r of NR.N) { r[0][0] = 0; r[0] = unit(r[0]); const l = r[r.length - 1]; l[0] += 0.5; r[r.length - 1] = unit(l); }
    for (const mir of [false, true]) {
      if (G.soft) M.matt(ext, G.soft); else M.paint(ext, rs);
      putGrid(RP, NR, () => ext, mir);
      if (open) {
        T.int.mat(L.I_CEILING, 0, 0, 1).hex(D.lining || '#a8a49c'); T.int.ca = 255;
        const Ri = RP.map((r, i) => qs.map((x) => { const p = this.roofPt(lerp(this.a1, this.c1, i / nr), x); return [p[0] * 0.97, p[1] - 0.035, p[2]]; }));
        sheet(T.int, Ri, [0, -1, 0], mir);
      }
    }
    // seals round the glass, the gutter
    if (!q) {
      const tr = D.trim || RUBBER, w = D.trimW || 0.014, shiny = D.trim && D.trim !== RUBBER;
      for (const sd of [1, -1]) wins.forEach((W, wi) => {
        const t = sd < 0 && open && wi <= (this.vent || 0) ? T.door : ext;
        (shiny ? M.gloss : M.matt)(t, tr);
        for (let i = 0; i < W.length; i++) { const p = W[i], r = W[(i + 1) % W.length]; this.ribbon(t, 'W', sd, [this.clampW(p), this.clampW(r)], w, 0.004); }
      });
      M.matt(ext, RUBBER);
      for (const sd of [1, -1]) this.ribbon(ext, 'P', sd, [[1, 0.0], [1, 0.25], [1, 0.5], [1, 0.75], [1, 1]], 0.012, 0.004, 'F');
    }
  }
  clampW(p) { return [p[0], Math.max(this.baseY(p[0]) + 0.004, Math.min(p[1], this.sailTop(p[0]) - 0.012))]; }

  // the edges of the driver's opening and of the door
  jambs(T) {
    const D = this.D, [d0, d1] = this.dr, J = this.rows.length, r0 = this.rows.findIndex((t) => t >= this.tD - 0.02);
    const xi = (s) => this.edge(s)[0] - 0.09;
    this.xi = xi;
    for (const [s, dir] of [[d0, 1], [d1, -1]]) {
      let i = 0, best = 9;
      this.info.forEach((I, k) => { const d = Math.abs(I.s - s); if (d < best && I.sd > 0.7) { best = d; i = k; } });
      const A = this.P[i].slice(r0, J), x = xi(s), P = [A.map((p) => [-p[0] + 0.002, p[1], p[2]]), A.map((p) => [-x, p[1], p[2]])];
      M.paint(T.ext, D.slot || 'body', false); sheet(T.ext, P, [0, 0, -dir]);       // on the body: facing into the opening
      M.matt(T.door, '#1c1d1f'); sheet(T.door, P, [0, 0, dir]);                       // on the door: its own edge
    }
    // the sill
    const Q = [];
    this.info.forEach((I, k) => { if (I.s >= d0 - 0.01 && I.s <= d1 + 0.01 && I.sd > 0.7) { const p = this.P[k][r0]; Q.push([[-p[0] + 0.002, p[1], p[2]], [-xi(I.s), p[1], p[2]]]); } });
    if (Q.length > 1) { M.matt(T.ext, '#1c1d1f'); sheet(T.ext, Q, [0, 1, 0]); M.matt(T.door, '#1c1d1f'); sheet(T.door, Q, [0, -1, 0]); }
    this.ySill = this.P[Math.floor(this.P.length / 2)][r0][1];
  }

  // ---------------------------------------------------------------- drawing on the surfaces
  // A place on a surface. R: 'F' front (a across from the middle, left +), 'B' back (a across,
  // as seen from behind to the right +), 'S' side sd (a = s), 'T' top (a = x, b = s),
  // 'W' the cabin's side (a = s), 'P' a pane (a = q, b = v). Returns [point, normal].
  on(R, sd, a, b, off, end) {
    let r, m = 1;
    if (R === 'F') { m = a < 0 ? -1 : 1; r = this.atN(Math.min(Math.abs(a), this.U), b, off); }
    else if (R === 'B') { m = a > 0 ? -1 : 1; r = this.atN(this.U - Math.abs(a), b, off); }
    else if (R === 'S') { m = sd; r = this.atN(this.uS(a), b, off); }
    else if (R === 'T') r = this.cap(a * sd, b, off);
    else if (R === 'W') { m = sd; r = this.side(a, b, off); }
    else if (R === 'P') { r = this.pane(end, a * sd, b, off); }
    if (m < 0) return [[-r[0][0], r[0][1], r[0][2]], [-r[1][0], r[1][1], r[1][2]]];
    return r;
  }
  // an outline [[a, b], ...] filled in on a surface
  patch(bl, R, sd, Q, off = 0.004, o = {}) {
    const da = o.da || (R === 'P' ? 0.15 : 0.055), db = o.db || (R === 'P' ? 0.2 : 0.055);
    let lo = Infinity, hi = -Infinity;
    for (const p of Q) { lo = Math.min(lo, p[0]); hi = Math.max(hi, p[0]); }
    const cuts = [], n = Math.ceil((hi - lo) / da);
    for (let i = 1; i < n; i++) cuts.push(lerp(lo, hi, i / n));
    if (lo < 0 && hi > 0) cuts.push(0);
    if (R === 'S') for (const c of this.arch) for (let i = -7; i <= 7; i++) cuts.push(c.s + c.R * Math.sin(i / 14 * Math.PI));
    slices(Q, cuts, (a0, a1, l0, h0, l1, h1) => {
      const k = Math.max(1, Math.ceil(Math.max(h0 - l0, h1 - l1) / db));
      bl.grow((k + 1) * 2, k * 6);
      let p0 = -1, p1 = -1, A0, B0, NN;
      for (let i = 0; i <= k; i++) {
        const [A, NA] = this.on(R, sd, a0, lerp(l0, h0, i / k), off, o.end), [B, Nb] = this.on(R, sd, a1, lerp(l1, h1, i / k), off, o.end);
        const x = bl.vert(A[0], A[1], A[2], NA[0], NA[1], NA[2], a0 * 0.25, A[1] * 0.25), y = bl.vert(B[0], B[1], B[2], Nb[0], Nb[1], Nb[2], a1 * 0.25, B[1] * 0.25);
        if (p0 >= 0) this.twoTris(bl, p0, p1, y, x, NN);
        p0 = x; p1 = y; A0 = A; B0 = B; NN = NA;
      }
    });
  }
  twoTris(bl, a, b, c, d, n) { // quad a b c d the way round that faces n
    const p = bl.pos, v = (i) => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]], A = v(a), B = v(b), C = v(c), D = v(d);
    const ux = C[0] - A[0], uy = C[1] - A[1], uz = C[2] - A[2], vx = D[0] - B[0], vy = D[1] - B[1], vz = D[2] - B[2];
    const f = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2];
    if (f >= 0) { bl.tri(a, b, c); bl.tri(a, c, d); } else { bl.tri(a, c, b); bl.tri(a, d, c); }
  }
  // a thin strip along a path [[a, b], ...]
  ribbon(bl, R, sd, path, w, off = 0.003, end) {
    const pts = [], stp = R === 'P' ? 0.25 : R === 'W' ? 0.09 : 0.045;
    for (let i = 0; i < path.length - 1; i++) {
      const p = path[i], q = path[i + 1], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / stp));
      for (let k = i ? 1 : 0; k <= n; k++) pts.push([lerp(p[0], q[0], k / n), lerp(p[1], q[1], k / n)]);
    }
    const C = pts.map((p) => this.on(R, sd, p[0], p[1], off, end));
    let a = -1, b = -1, N0;
    bl.grow(C.length * 2, C.length * 6);
    for (let i = 0; i < C.length; i++) {
      const p = C[Math.max(0, i - 1)][0], q = C[Math.min(C.length - 1, i + 1)][0], [c, n] = C[i];
      const tx = q[0] - p[0], ty = q[1] - p[1], tz = q[2] - p[2];
      let x = ty * n[2] - tz * n[1], y = tz * n[0] - tx * n[2], z = tx * n[1] - ty * n[0];
      const l = (w / 2) / (Math.hypot(x, y, z) || 1);
      x *= l; y *= l; z *= l;
      const u = bl.vert(c[0] - x, c[1] - y, c[2] - z, n[0], n[1], n[2], i * 0.1, 0), v = bl.vert(c[0] + x, c[1] + y, c[2] + z, n[0], n[1], n[2], i * 0.1, 0.1);
      if (a >= 0) this.twoTris(bl, a, b, v, u, N0);
      a = u; b = v; N0 = n;
    }
  }
  // a round lamp or badge at (a, b), as a flat disc standing off the surface, tilted with it
  // (up: how far it is turned upright, 1 = facing straight ahead)
  round(bl, R, sd, a, b, r, off = 0.006, o = {}) {
    const [c, n0] = this.on(R, sd, a, b, off, o.end);
    let n = n0;
    if (o.up) { const f = R === 'B' ? -1 : R === 'S' ? 0 : 1; const m = R === 'S' ? [sd, 0, 0] : [0, 0, f]; n = unit([lerp(n0[0], m[0], o.up), lerp(n0[1], m[1], o.up), lerp(n0[2], m[2], o.up)]); }
    const t = unit(Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [n[2], 0, -n[0]]), v = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
    const k = o.k || 14, ri = o.ri || 0, ry = o.ry || r, h = o.dome || 0;
    const ring = (q, z) => Array.from({ length: k + 1 }, (_, i) => { const w = (i / k) * Math.PI * 2, x = Math.cos(w) * r * q, y = Math.sin(w) * ry * q; return [c[0] + t[0] * x + v[0] * y + n[0] * z, c[1] + t[1] * x + v[1] * y + n[1] * z, c[2] + t[2] * x + v[2] * y + n[2] * z]; });
    const P = ri ? [ring(1, 0), ring(ri / r, o.in || 0)] : h ? [ring(1, 0), ring(0.72, h * 0.65), ring(0.36, h * 0.93), ring(0, h)] : [ring(1, 0), ring(0, 0)];
    if (!h && !(o.in)) { const Nr = { N: P.map((q) => q.map(() => n)), flip: false }; const g = gridNormals(P, () => n); Nr.flip = g.flip; putGrid(P, Nr, () => bl); } else sheet(bl, P, () => n);
  }
  // a band standing out from the skin between heights y0 and y1 (bumpers, side mouldings,
  // skirts, lips): a from .. to along the region, r how round its edges are
  band(bl, R, sd, a0, a1, y0, y1, out, o = {}) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / (o.da || 0.1))), r = Math.min(o.r ?? 0.02, (y1 - y0) / 2, out), P = [];
    const yf = o.y ? curve(o.y) : null;
    for (let i = 0; i <= n; i++) {
      const a = lerp(a0, a1, i / n), dy = yf ? yf(a) : 0, k = o.taper ? sm(Math.min(i / n, 1 - i / n) / o.taper) : 1, ou = out * k;
      const q = (y, d) => this.on(R, sd, a, y + dy, d)[0], rr = r * k;
      P.push([q(y0, -0.02), q(y0 + 0.001, ou - rr), q(y0 + r * 0.3, ou - rr * 0.3), q(y0 + r, ou), q(y1 - r, ou), q(y1 - r * 0.3, ou - rr * 0.3), q(y1 - 0.001, ou - rr), q(y1, -0.02)]);
    }
    const m = [0, (y0 + y1) / 2, 0];
    const mid = this.on(R, sd, (a0 + a1) / 2, (y0 + y1) / 2, 0)[1];
    const G = gridNormals(P, () => mid);
    putGrid(P, G, () => bl);
    if (!o.open) for (const [i, s] of [[0, 1], [n, -1]]) { const A = P[i], B = P[i + s]; const d = [A[3][0] - B[3][0], A[3][1] - B[3][1], A[3][2] - B[3][2]]; poly(bl, A, d); }
    void m;
  }
  // letters lying on a surface: write(b) draws them flat round 0, 0 into a scratch builder
  letters(tx, R, sd, a, b, write, off = 0.007, o = {}) {
    const t = SCR; t.clear();
    t.layer = 0; t.emis = o.emis || 0; t.flags = o.flags || 0; t.occ = 0;
    write(t);
    if (!t.n) return;
    tx.grow(t.n, t.ni);
    const n0 = tx.n;
    for (let i = 0; i < t.n; i++) {
      const x = t.pos[i * 3], y = t.pos[i * 3 + 1];
      const A = R === 'F' ? a + x : R === 'B' ? a + x : R === 'T' ? a + x * (o.dir || 1) : a + x * sd;
      const [p, n] = this.on(R, R === 'T' || R === 'P' ? 1 : sd, A, R === 'T' ? b - y * (o.dir || 1) : b + y, off, o.end);
      tx.cr = o.c ? tx.cr : t.col[i * 4]; tx.layer = 0; tx.emis = o.emis || 0; tx.flags = o.flags || 0; tx.occ = 0; tx.ca = 255;
      tx.vert(p[0], p[1], p[2], n[0], n[1], n[2], t.uv[i * 2], t.uv[i * 2 + 1]);
    }
    // (turned round where the surface runs the other way)
    const q = tx.pos, I = t.idx, v = (i) => [q[(n0 + i) * 3], q[(n0 + i) * 3 + 1], q[(n0 + i) * 3 + 2]], A = v(I[0]), B = v(I[1]), C = v(I[2]), N = [tx.nrm[(n0 + I[0]) * 3], tx.nrm[(n0 + I[0]) * 3 + 1], tx.nrm[(n0 + I[0]) * 3 + 2]];
    const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2];
    const f = (uy * vz - uz * vy) * N[0] + (uz * vx - ux * vz) * N[1] + (ux * vy - uy * vx) * N[2] < 0;
    for (let i = 0; i < t.ni; i += 3) { if (f) tx.tri(n0 + I[i], n0 + I[i + 2], n0 + I[i + 1]); else tx.tri(n0 + I[i], n0 + I[i + 1], n0 + I[i + 2]); }
  }
}
const SCR = new MeshBuilder(1024);
const unit = (n) => { const l = Math.hypot(n[0], n[1], n[2]) || 1; return [n[0] / l, n[1] / l, n[2] / l]; };
const xinZero = (x) => (Math.abs(x) < 1e-6 ? 0 : 1);
export { unit };
