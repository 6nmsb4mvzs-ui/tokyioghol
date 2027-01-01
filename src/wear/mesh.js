// Building skinned surfaces: grids of points (a sleeve, a trouser leg, a lock of hair) with
// texture coordinates in the piece's own tile, up to four bones per point, smooth normals across
// texture seams, and a "part" number so a drawing can leave parts out (sleeves under a jacket,
// skin under clothes). "loose" is how far a point could move in along its normal before it sits
// close to the body: a shirt under a jacket is drawn pulled tight by it.
import { BI, TAU, fit } from './rig.js';

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scl = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// two unit vectors across an axis
export const across = (ax) => { const u = norm(cross(ax, Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])); return [u, cross(ax, u)]; };

export class Mesher {
  constructor() { this.P = []; this.UV = []; this.SI = []; this.SW = []; this.A = []; this.PT = []; this.LO = []; this.isl = []; this.N0 = []; this.T = []; this.nI = 0; this.part = 0; this.ao = 1; }
  // q: { p, uv, w: [[bone, weight]], ao, lo, n (a fixed normal) }
  vert(q, isl) {
    const i = this.P.length / 3;
    this.P.push(q.p[0], q.p[1], q.p[2]); this.UV.push(q.uv[0], q.uv[1]);
    const ws = [];
    for (const [b, x] of q.w) {
      if (!(x > 1e-3)) continue;
      const k = BI[b];
      if (k === undefined) throw new Error('no bone ' + b);
      const e = ws.find((o) => o[0] === k);
      if (e) e[1] += x; else ws.push([k, x]);
    }
    ws.sort((a, b) => b[1] - a[1]); if (ws.length > 4) ws.length = 4;
    let sum = 0; for (const o of ws) sum += o[1];
    for (let k = 0; k < 4; k++) { this.SI.push(ws[k] ? ws[k][0] : 0); this.SW.push(ws[k] ? ws[k][1] / sum : 0); }
    this.A.push((q.ao ?? 1) * this.ao); this.PT.push(q.part ?? this.part); this.LO.push(q.lo || 0); this.isl.push(isl); this.N0.push(q.n || null); if (q.hx) (this.HX || (this.HX = new Map())).set(i, q.hx); if (q.gd) (this.GD || (this.GD = new Map())).set(i, q.gd);
    return i;
  }
  pos(i) { return [this.P[i * 3], this.P[i * 3 + 1], this.P[i * 3 + 2]]; }
  // (nr + 1) x (nc + 1) points f(i, j); o: dir (faces look along it) or ref (away from it) or
  // refRow(i); cap0 / cap1: { uv or uv(p), p } closes the first / last row; flat: own normals
  grid(nr, nc, f, o = {}) {
    const isl = o.isl || ++this.nI, idx = [], T = this.T, t0 = T.length;
    for (let i = 0; i <= nr; i++) { const row = []; for (let j = 0; j <= nc; j++) row.push(this.vert(f(i, j), isl)); idx.push(row); }
    let S = 0;
    const ref = o.ref || (o.refRow || o.dir ? null : this.centre(idx));
    const rowT = [];
    for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) {
      if (o.skip === j) continue;            // (an open front: no cloth between two columns)
      const a = idx[i][j], b = idx[i + 1][j], c = idx[i + 1][j + 1], d = idx[i][j + 1];
      for (const t of [[a, b, c], [a, c, d]]) {
        const A = this.pos(t[0]), B = this.pos(t[1]), C = this.pos(t[2]), n = cross(sub(B, A), sub(C, A));
        if (dot(n, n) < 1e-18) continue;       // (a point where rows meet)
        S += o.dir ? dot(n, o.dir) : dot(n, sub(scl(add(add(A, B), C), 1 / 3), o.refRow ? o.refRow(i) : ref));
        T.push(t[0], t[1], t[2]); rowT.push(i);
      }
    }
    if (S < 0) for (let t = t0; t < T.length; t += 3) { const x = T[t + 1]; T[t + 1] = T[t + 2]; T[t + 2] = x; }
    for (const [row, cap, near] of [[idx[0], o.cap0, idx[1]], [idx[nr], o.cap1, idx[nr - 1]]]) if (cap) this.cap(row, cap, near, isl);
    return idx;
  }
  centre(idx) { let c = [0, 0, 0], n = 0; for (const r of idx) for (const k of r) { c = add(c, this.pos(k)); n++; } return scl(c, 1 / n); }
  cap(row, cap, near, isl) {
    const U = typeof cap.uv === 'function' ? cap.uv : () => cap.uv, n = row.length - 1;
    let c = cap.p;
    if (!c) { c = [0, 0, 0]; for (let j = 0; j < n; j++) c = add(c, this.pos(row[j])); c = scl(c, 1 / n); }
    const cp = (k) => ({ p: this.pos(k), uv: U(this.pos(k)), w: this.weights(k), ao: this.A[k] / this.ao, part: this.PT[k], lo: this.LO[k], hx: this.HX && this.HX.get(k), gd: this.GD && this.GD.get(k) });
    const is = cap.smooth ? isl : ++this.nI;
    const cv = this.vert({ ...cp(row[0]), p: c, uv: U(c) }, is), rv = row.map((k) => this.vert(cp(k), is));
    let nr = [0, 0, 0]; for (let j = 0; j < n; j++) nr = add(nr, this.pos(near[j]));
    nr = scl(nr, 1 / n);
    const out = sub(c, nr);
    for (let j = 0; j < n; j++) {
      const n2 = cross(sub(this.pos(rv[j]), c), sub(this.pos(rv[j + 1]), c));
      if (dot(n2, n2) < 1e-18) continue;
      if (dot(n2, out) > 0) this.T.push(cv, rv[j], rv[j + 1]); else this.T.push(cv, rv[j + 1], rv[j]);
    }
  }
  weights(k) { const w = []; for (let q = 0; q < 4; q++) if (this.SW[k * 4 + q] > 0) w.push([Object.keys(BI)[this.SI[k * 4 + q]], this.SW[k * 4 + q]]); return w; }

  // a tube round a line of rings { c, rx, rz, d (axis), up (the direction of angle 0), w, uv(j), ao }
  tube(rings, nc, o = {}) {
    const fr = rings.map((r, i) => {
      const d = norm(r.d || sub(rings[Math.min(rings.length - 1, i + 1)].c, rings[Math.max(0, i - 1)].c));
      const u0 = r.up || o.up || [0, 0, 1], u = norm(sub(u0, scl(d, dot(u0, d))));
      return { u, v: cross(d, u) };
    });
    return this.grid(rings.length - 1, nc, (i, j) => {
      const r = rings[i], F = fr[i], a = -Math.PI + (j / nc) * TAU, k = r.k ? r.k(a) : 1;
      return { p: add(r.c, add(scl(F.u, Math.cos(a) * r.rz * k), scl(F.v, Math.sin(a) * r.rx * k))), uv: o.uv(j / nc, r.s ?? i / (rings.length - 1), i), w: r.w || o.w(r.c, i), ao: r.ao, ...(o.xo ? { ...o.xo(r.c, r.s), hx: o.hx(j / nc, r.s), gd: o.gd && o.gd(r.s) } : null) };
    }, { refRow: (i) => mix(rings[i].c, rings[i + 1].c, 0.5), ...o });
  }
  box(c, h, uv, w, ax = [1, 0, 0], ay = [0, 1, 0]) {
    const az = cross(ax, ay), A = [ax, ay, az];
    for (let k = 0; k < 3; k++) for (const s of [-1, 1]) {
      const k1 = (k + 1) % 3, k2 = (k + 2) % 3;
      this.grid(1, 1, (i, j) => ({ p: add(c, add(scl(A[k], s * h[k]), add(scl(A[k1], (i * 2 - 1) * h[k1]), scl(A[k2], (j * 2 - 1) * h[k2])))), uv: typeof uv === 'function' ? uv(k === 0 ? j : i, k === 0 ? i : j) : uv, w }), { dir: scl(A[k], s) });
    }
  }

  // sex: which body the piece is taken in for
  finish(sex) {
    if (sex !== undefined) fit(sex, this.P, this.SI, this.SW);
    const P = this.P, n = P.length / 3, N = new Float32Array(n * 3), T = this.T;
    for (let t = 0; t < T.length; t += 3) {
      const a = this.pos(T[t]), b = this.pos(T[t + 1]), c = this.pos(T[t + 2]), m = cross(sub(b, a), sub(c, a));
      for (let q = 0; q < 3; q++) { const k = T[t + q] * 3; N[k] += m[0]; N[k + 1] += m[1]; N[k + 2] += m[2]; }
    }
    const M = new Map();
    for (let i = 0; i < n; i++) {
      const key = this.isl[i] + '|' + Math.round(P[i * 3] * 2e4) + ',' + Math.round(P[i * 3 + 1] * 2e4) + ',' + Math.round(P[i * 3 + 2] * 2e4);
      const e = M.get(key);
      if (e) e.push(i); else M.set(key, [i]);
    }
    for (const e of M.values()) {
      let x = 0, y = 0, z = 0;
      for (const i of e) { x += N[i * 3]; y += N[i * 3 + 1]; z += N[i * 3 + 2]; }
      const l = Math.hypot(x, y, z) || 1;
      for (const i of e) { const f = this.N0[i]; if (f) { const k = f.length > 3 ? f[3] : 1, g = (1 - k) / l; let a = f[0] * k + x * g, b = f[1] * k + y * g, c = f[2] * k + z * g; const d = k < 1 ? Math.hypot(a, b, c) || 1 : 1; a /= d; b /= d; c /= d; N[i * 3] = a; N[i * 3 + 1] = b; N[i * 3 + 2] = c; } else { N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; } }
    }
    // whole triangles belong to one part: points on a border are doubled
    const idx = T.slice(), twin = new Map(), A = { P, UV: this.UV, SI: this.SI, SW: this.SW }, Nx = Array.from(N);
    let m = n;
    for (let t = 0; t < idx.length; t += 3) {
      const pt = this.PT[idx[t]];
      for (let q = 1; q < 3; q++) {
        const k = idx[t + q];
        if (this.PT[k] === pt) continue;
        const key = k * 32 + pt; let j = twin.get(key);
        if (j === undefined) {
          j = m++; twin.set(key, j);
          for (let x = 0; x < 3; x++) { A.P.push(P[k * 3 + x]); Nx.push(Nx[k * 3 + x]); }
          A.UV.push(this.UV[k * 2], this.UV[k * 2 + 1]);
          for (let x = 0; x < 4; x++) { A.SI.push(this.SI[k * 4 + x]); A.SW.push(this.SW[k * 4 + x]); }
          this.A.push(this.A[k]); this.PT.push(pt); this.LO.push(this.LO[k]); if (this.HX && this.HX.has(k)) this.HX.set(j, this.HX.get(k)); if (this.GD && this.GD.has(k)) this.GD.set(j, this.GD.get(k));
        }
        idx[t + q] = j;
      }
    }
    // expressions of a face: how far every point moves (metres)
    let morph = null;
    if (this.MO) { morph = {}; for (const [i, e] of this.MO) for (const k in e) { const d = e[k]; if (!d || (!d[0] && !d[1] && !d[2])) continue; const a = morph[k] || (morph[k] = new Float32Array(m * 3)); a[i * 3] = d[0] / 1000; a[i * 3 + 1] = d[1] / 1000; a[i * 3 + 2] = d[2] / 1000; } }
    let hx = null; if (this.HX) { hx = new Float32Array(m * 4); for (const [i, v] of this.HX) hx.set(v, i * 4); }
    return { n: m, morph, hx, pos: new Float32Array(P), nor: new Float32Array(Nx), uv: new Float32Array(this.UV), si: new Uint8Array(this.SI), sw: new Float32Array(this.SW), ao: new Float32Array(this.A), part: new Uint8Array(this.PT), lo: new Float32Array(this.LO), idx };
  }
}
