// The player's figure (figure.js: body, hair and clothes on one skeleton) together with what is
// carried: the backpack with the skateboard and spray cans strapped on, the umbrella and the phone.
import * as THREE from 'three';
import { paintPack, REG, ATLAS, palUV, PAL_I } from './skin.js';
import { buildProps } from './props.js';
import { SCALE } from './ik.js';
import { Figure, makeBones } from './figure.js';
import { PLAYER_FACE } from '../wear/face.js';
import { CUTS } from '../wear/index.js';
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
// the head and hair are drawn a touch larger than life, PS2-style
const uvR = (R, u, v) => [(R[0] + u * R[2]) / ATLAS, 1 - (R[1] + (1 - v) * R[3]) / ATLAS];
const vSpan = (s, y) => (y - s[0]) / (s[1] - s[0]);
const W = (b) => [[b, 1]];
// blend between bones by height: anchors ascending [[y, bone], ...]
function wY(anchors) {
  return (y) => {
    if (y <= anchors[0][0]) return W(anchors[0][1]);
    for (let k = 0; k < anchors.length - 1; k++) {
      const [y0, b0] = anchors[k], [y1, b1] = anchors[k + 1];
      if (y <= y1) { const t = sstep(y0, y1, y); return b0 === b1 ? W(b0) : [[b0, 1 - t], [b1, t]]; }
    }
    return W(anchors[anchors.length - 1][1]);
  };
}

// the top of the shoulders goes with the shoulder girdle: out from the neck and up from the
// chest, a growing share of a vertex's weight moves to clL / clR
function withCl(base, p, k = 0.9) {
  const w = sstep(0.055, 0.15, Math.abs(p[0])) * sstep(1.27, 1.39, p[1]) * k;
  if (w <= 0) return base;
  return base.map(([b, v]) => [b, v * (1 - w)]).concat([[p[0] < 0 ? 'clL' : 'clR', w]]);
}

// skeleton in model space (feet at the origin, facing +Z); every rest rotation is identity
class Builder {
  constructor(bi) { this.bi = bi; this.P = []; this.UV = []; this.SI = []; this.SW = []; this.sm = []; this.W = []; this.tris = [[], []]; this.isl = 0; this.part = ''; this.parts = []; }
  vert(p, uv, w, isl) {
    const i = this.P.length / 3;
    this.P.push(p[0], p[1], p[2]); this.UV.push(uv[0], uv[1]); this.W.push(w); this.sm.push(isl); this.parts.push(this.part);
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
    const all = this.tris[0].concat(this.tris[1]);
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
      let k = Math.max(0.42, 1 - 0.85 * Math.min(1, o));
      k *= 0.9 + 0.1 * (n[1] * 0.5 + 0.5);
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
    g.addGroup(0, this.tris[0].length, 0);
    g.addGroup(this.tris[0].length, this.tris[1].length, 1);
    return g;
  }
}

// ---------------------------------------------------------------- primitives
// horizontal superellipse rings stacked top → bottom; u by arc length (front centre at u = 0.5)
function tube(B, R, rings, o = {}) {
  const seg = o.seg || 16;
  const pts = rings.map((r) => {
    const ps = [];
    for (let j = 0; j <= seg; j++) {
      const a = -Math.PI + (j / seg) * TAU, s = Math.sin(a), c = Math.cos(a), e = r.e || o.e || 2;
      const sx = Math.sign(s) * Math.pow(Math.abs(s), 2 / e), sz = Math.sign(c) * Math.pow(Math.abs(c), 2 / e);
      const k = r.rf ? r.rf(a) : 1, rx = s < 0 ? (r.rxL ?? r.rx) : (r.rxR ?? r.rx);
      ps.push([r.x + rx * sx * k, r.y + (r.dy ? r.dy(a) : 0), r.z + (c > 0 ? r.rzF : r.rzB) * sz * k]);
    }
    const L = [0];
    for (let j = 1; j <= seg; j++) L.push(L[j - 1] + Math.hypot(ps[j][0] - ps[j - 1][0], ps[j][2] - ps[j - 1][2]));
    return ps.map((p, j) => ({ p, u: L[j] / L[seg] }));
  });
  return B.grid(rings.length - 1, seg, (i, j) => {
    const q = pts[i][j], r = rings[i];
    const v = o.v ? o.v(r, q.p) : vSpan(o.span, q.p[1]);
    return { p: q.p, uv: uvR(R, q.u, v), w: r.w ? (typeof r.w === 'function' ? r.w(q.p) : r.w) : o.w(q.p) };
  }, o);
}
// a finger hanging from base (arm down, palm facing -sd x): three bones that each bend towards
// the palm by `curl` times a relaxed hand's angles; `back`/`o` place its strip of the texture
// (the nail painted near the tip on the back)
function lathe(B, base, ax, prof, seg, uvF, w, o = {}) {
  const [pu, pv] = perp(ax);
  return B.grid(prof.length - 1, seg, (i, j) => {
    const t = (j / seg) * TAU, [h, r] = prof[i];
    const p = add(add(base, scl(ax, h)), add(scl(pu, Math.cos(t) * r), scl(pv, Math.sin(t) * r)));
    return { p, uv: uvF(j / seg, 1 - i / (prof.length - 1)), w };
  }, o);
}
function box(B, c, ax, ay, az, h, uv, w, mat = 0) {
  const A = [ax, ay, az];
  for (let k = 0; k < 3; k++) {
    for (const s of [-1, 1]) {
      const k1 = (k + 1) % 3, k2 = (k + 2) % 3;
      B.grid(1, 1, (i, j) => ({ p: add(c, add(scl(A[k], s * h[k]), add(scl(A[k1], (i * 2 - 1) * h[k1]), scl(A[k2], (j * 2 - 1) * h[k2])))), uv, w }), { mat, dir: scl(A[k], s) });
    }
  }
}
function sweep(B, path, prof, nrmF, uvF, wF) {
  const L = [0];
  for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(...sub(path[i], path[i - 1])));
  const fr = path.map((p, i) => {
    const t = norm(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
    const b = norm(cross(t, nrmF(p))), n = cross(b, t);
    return { n, b };
  });
  B.grid(path.length - 1, prof.length, (i, j) => {
    const q = prof[j % prof.length], F = fr[i];
    return { p: add(path[i], add(scl(F.n, q[0]), scl(F.b, q[1]))), uv: uvF(L[i] / L[L.length - 1], j / prof.length), w: wF(path[i]) };
  }, { refRow: (i) => scl(add(path[i], path[i + 1]), 0.5) });
}
// closed 2D outline helpers
function outlineNormals(pts) {
  let cx = 0, cy = 0;
  for (const p of pts) { cx += p[0]; cy += p[1]; }
  cx /= pts.length; cy /= pts.length;
  return pts.map((p, i) => {
    const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length];
    let n = [b[1] - a[1], -(b[0] - a[0])];
    const l = Math.hypot(n[0], n[1]) || 1; n = [n[0] / l, n[1] / l];
    if (n[0] * (p[0] - cx) + n[1] * (p[1] - cy) < 0) n = [-n[0], -n[1]];
    return n;
  });
}
function perimU(pts) {
  const L = [0];
  for (let i = 1; i <= pts.length; i++) { const a = pts[i - 1], b = pts[i % pts.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  return L.map((l) => l / L[pts.length]);
}

// e: how far the clothes stand off the body under the straps
function buildBag(B, e = 0) {
  const bagW = wY([[1.0, 'spine'], [1.3, 'chest']]);
  const rr = (hw, y0, y1, rT, rB, n = 5) => {
    const pts = [[0, y0]];
    const arc = (cx, cy, r, b0, b1) => { for (let i = 0; i <= n; i++) { const a = b0 + ((b1 - b0) * i) / n; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
    arc(hw - rB, y0 + rB, rB, -Math.PI / 2, 0); arc(hw - rT, y1 - rT, rT, 0, Math.PI / 2);
    arc(-hw + rT, y1 - rT, rT, Math.PI / 2, Math.PI); arc(-hw + rB, y0 + rB, rB, Math.PI, 1.5 * Math.PI);
    return pts.filter((p, i) => i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 1e-5);
  };
  const out = rr(0.15, 1.04, 1.4, 0.08, 0.04), nrm = outlineNormals(out), U = perimU(out), np = out.length;
  const rows = [[-0.127, 0.022], [-0.136, 0.006], [-0.15, 0], [-0.236, 0], [-0.25, 0.01], [-0.258, 0.03]];
  const planar = (R) => (p) => uvR(R, (p[0] + 0.15) / 0.3, (p[1] - 1.04) / 0.36);
  B.grid(rows.length - 1, np, (i, j) => {
    const [z, ins] = rows[i], q = out[j % np], n = nrm[j % np];
    const p = [q[0] - n[0] * ins, q[1] - n[1] * ins, z];
    return { p, uv: uvR(REG.BAGW, U[j], i / (rows.length - 1)), w: bagW(p[1]) };
  }, { capStart: { uv: planar(REG.BAGB) }, capEnd: { uv: planar(REG.BAGF), p: [0, 1.22, -0.272], smooth: true } });
  // straps over the shoulders and back under the arms
  for (const sd of [-1, 1]) {
    const pts = [[0.09, 1.385, -0.13], [0.098, 1.425, -0.075], [0.104, 1.438, -0.025], [0.108, 1.433, 0.03], [0.11, 1.412, 0.072],
      [0.115, 1.365, 0.106], [0.12, 1.29, 0.131], [0.124, 1.215, 0.13], [0.14, 1.15, 0.112], [0.162, 1.11, 0.06], [0.17, 1.085, -0.02], [0.155, 1.07, -0.09], [0.13, 1.065, -0.13]]
      .map(([x, y, z]) => { const f = sstep(-0.1, 0.06, z), t = sstep(1.36, 1.43, y); return fitTrunk(0, [(x + e * 0.75 * f * (1 - t)) * sd, y + e * 0.42 * t, z + (e - 0.012 * sstep(1.4, 1.33, y)) * f * (1 - 0.7 * t)]); });
    // smooth the path a little by subdividing
    const path = [];
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 2; k++) path.push(add(scl(pts[i], 1 - k / 2), scl(pts[i + 1], k / 2)));
    path.push(pts[pts.length - 1]);
    const th = 0.0028, hw = 0.021;
    sweep(B, path, [[th, hw], [th, -hw], [-th, -hw], [-th, hw]], (p) => [p[0] / 0.03, Math.max(0, p[1] - 1.33) * 60, p[2] / 0.016],
      (u, v) => uvR(REG.STRAP, u, v), (p) => withCl(bagW(p[1]), p));
  }
  // mesh side pockets: the folded umbrella rides in the +X one, the cigarettes in the -X one
  for (const sd of [-1, 1]) {
    const px = sd * 0.163, pz = -0.193;
    const prof = [[1.205, 0.016, 0.044, 0.004], [1.2, 0.02, 0.05, 0], [1.17, 0.023, 0.054, 0], [1.1, 0.024, 0.055, 0], [1.05, 0.022, 0.052, 0], [1.032, 0.016, 0.044, 0]];
    tube(B, REG.POCK, prof.map(([y, rx, rz, dy]) => ({ y: y - dy, x: px, z: pz, rx, rzF: rz, rzB: rz })),
      { seg: 14, v: (r, q) => (q[1] - 1.032) / 0.173, w: (q) => bagW(q[1]), capEnd: { uv: uvR(REG.POCK, 0.5, 0.02) } });
    // the umbrella's elastic loop / the zip pull on the other side
    box(B, [sd * 0.151, 1.27, -0.193], [0, 1, 0], [0, 0, 1], [1, 0, 0], [0.012, 0.03, 0.004], palUV(PAL_I.black), bagW(1.27));
  }
  // spray cans poking out of the top
  const cw = [['chest', 0.85], ['spine', 0.15]];
  for (const [x, z, tilt, R, cap] of [[0.098, -0.2, 0.2, REG.CAN1, PAL_I.pink], [0.04, -0.215, 0.05, REG.CAN2, PAL_I.blue]]) {
    const ax = norm([tilt * 0.8, 1, -0.12]), base = [x, 1.3, z];
    lathe(B, base, ax, [[0.17, 0.0], [0.17, 0.02], [0.163, 0.027], [0.152, 0.028], [0.0, 0.028]], 14, (u, v) => uvR(R, u, v * 0.98 + 0.01), cw);
    lathe(B, add(base, scl(ax, 0.168)), ax, [[0.032, 0], [0.032, 0.018], [0.0, 0.021]], 12, () => palUV(cap), cw);
    box(B, add(base, scl(ax, 0.204)), [1, 0, 0], ax, norm(cross([1, 0, 0], ax)), [0.004, 0.005, 0.004], palUV(PAL_I.white), cw);
  }
}

// Skateboard, in board space: origin at the middle of the deck, nose towards +Z, grip tape up (+Y).
// It is its own (unskinned) mesh so it can come off the backpack and be ridden.
export const BOARD = { L: 0.39, W: 0.1, H: 0.006, RIDE_Y: 0.065, TRUCK: 0.235 };
function buildBoard(B) {
  const { L, W: Wd, H: h } = BOARD;
  const bw = W('root');
  const M = (b, a, t) => [b, t, a];
  const bx = [1, 0, 0], ba = [0, 0, 1], bn = [0, 1, 0];
  const wd = (a) => { const e = Math.abs(a) - (L - Wd); return e <= 0 ? Wd : Wd * Math.sqrt(Math.max(0, 1 - (e / Wd) ** 2)); };
  const kick = (a) => { const e = Math.abs(a) - 0.25; return e > 0 ? 2.1 * e * e : 0; };
  const N = 30, as = [];
  for (let i = 0; i <= N; i++) as.push(-L + (2 * L * i) / N);
  const face = (top) => B.grid(N, 4, (i, j) => {
    const a = as[i], w = wd(a), b = w * (1 - (2 * j) / 4), t = (top ? h : -h) + kick(a);
    const uv = top ? uvR(REG.DECKT, 0.5 + b / (2 * Wd), (a + L) / (2 * L)) : uvR(REG.DECKB, 0.5 - b / (2 * Wd), (a + L) / (2 * L));
    return { p: M(b, a, t), uv, w: bw };
  }, { dir: top ? bn : scl(bn, -1) });
  face(true); face(false);
  for (const sb of [1, -1]) {
    B.grid(N, 1, (i, j) => {
      const a = as[i], w = wd(a);
      return { p: M(sb * w, a, (j ? -h : h) + kick(a)), uv: uvR(REG.DECKW, (a + L) / (2 * L), 1 - j), w: bw };
    }, { dir: scl(bx, sb) });
  }
  // trucks + wheels under the deck
  for (const ta of [-BOARD.TRUCK, BOARD.TRUCK]) {
    box(B, M(0, ta, -h - 0.004), bx, ba, bn, [0.028, 0.035, 0.004], palUV(PAL_I.satin), bw);
    box(B, M(0, ta, -h - 0.016), bx, ba, bn, [0.012, 0.022, 0.009], palUV(PAL_I.satin), bw);
    box(B, M(0, ta, -h - 0.03), bx, ba, bn, [0.072, 0.011, 0.01], palUV(PAL_I.gun), bw);
    for (const sb of [-1, 1]) {
      lathe(B, M(sb * 0.07, ta, -h - 0.032), scl(bx, sb), [[0.032, 0], [0.032, 0.022], [0.028, 0.027], [0.004, 0.027], [0.0, 0.024], [0.0, 0]], 10, () => palUV(PAL_I.wheel), bw);
    }
  }
}
// where things sit on the backpack, relative to the chest bone (rest pose: chest at y 1.22)
const mat4 = (pos, X, Y, Z) => new THREE.Matrix4().makeBasis(new THREE.Vector3(...X), new THREE.Vector3(...Y), new THREE.Vector3(...Z)).setPosition(...pos);
const BZ = norm([0.515, 0.857, 0]), BX = cross([0, 0, 1], BZ);
export const STOW = {
  // diagonally across the back: nose up behind the +X shoulder, grip tape against the bag, wheels out
  board: mat4([0.02, 0.0, -0.278], BX, [0, 0, 1], BZ),
  // the folded umbrella standing handle-up in the +X side pocket
  umb: (() => { const Y = norm([0.14, -0.985, 0.05]), X = norm(cross(Y, [0, 0, 1])); return mat4([0.17, 0.12, -0.195], X, Y, cross(X, Y)); })(),
};

// ---------------------------------------------------------------- assembly
export function buildCharacter() {
  const { bones, list } = makeBones(), bi = {};
  list.forEach((b, i) => { bi[b.name] = i; });
  const root = new THREE.Group();
  root.add(bones.root);
  root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(list);
  const fig = new Figure(root, skeleton, { sex: 0, q: 1, face: PLAYER_FACE, skin: { nails: '18181a', under: '2a2a2e', ink: [['barbed', 0.33, 0.72, 0.05, 0.2], ['cross', 0.35, 0.655, 0.014], ['bat', 0.25, 0.02, 0.03]] }, hair: ['wolf', '#6b2f1c', '#8d4426'], hood: true });
  const { map, rm, nrm } = paintPack();
  const body = new THREE.MeshStandardMaterial({ map, roughnessMap: rm, metalnessMap: rm, normalMap: nrm, roughness: 1, metalness: 1, vertexColors: true, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0 });
  // the backpack: its straps are laid over whatever is worn, so it is rebuilt with the clothes
  const bag = new THREE.SkinnedMesh(new THREE.BufferGeometry(), body);
  bag.castShadow = true; bag.receiveShadow = true; bag.frustumCulled = false;
  bag.bind(skeleton, new THREE.Matrix4());
  root.add(bag);
  bag.userData.own = body; bag.userData.pack = true; fig.near.push(bag);
  const strap = () => {
    let e = 0.004;
    for (const s of ['top', 'outer']) { const it = fig.wear[s], c = it && CUTS[it.sh]; if (c) e = Math.max(e, (c.ch || 0) + 0.006 + (c.puff ? 0.012 : 0)); }
    const BG = new Builder(bi); buildBag(BG, e);
    bag.geometry.dispose(); bag.geometry = BG.finish();
  };
  // drawn at about 1.58 m (see SCALE in ik.js); the animation works in the unscaled model space
  root.scale.setScalar(SCALE);
  // the skateboard: its own mesh, living in world space (the animator places it every frame)
  const BB = new Builder({ root: 0 });
  buildBoard(BB);
  const board = new THREE.Mesh(BB.finish(), body);
  board.castShadow = true; board.receiveShadow = true;
  board.matrixAutoUpdate = false;
  const world = new THREE.Group(); world.name = 'player-props';
  world.add(board);
  const umb = buildUmbrella();
  bones.handR.add(umb);
  // phone, held in the -X hand with the screen on the palm side
  const phone = new THREE.Group();
  const pcv = document.createElement('canvas'); pcv.width = 96; pcv.height = 192;
  const px = pcv.getContext('2d');
  const pg = px.createLinearGradient(0, 0, 0, 192); pg.addColorStop(0, '#2b1d4a'); pg.addColorStop(1, '#0d1630');
  px.fillStyle = pg; px.fillRect(0, 0, 96, 192);
  px.fillStyle = 'rgba(255,255,255,0.8)'; px.fillRect(8, 6, 18, 4); px.fillRect(70, 6, 18, 4);
  px.fillStyle = '#ffffff22'; px.fillRect(0, 16, 96, 18);
  px.fillStyle = '#ff7ab6'; px.beginPath(); px.arc(14, 25, 6, 0, Math.PI * 2); px.fill();
  for (let i = 0; i < 6; i++) {
    const me = i % 2 === 1, w = 30 + ((i * 37) % 30), y = 44 + i * 23;
    px.fillStyle = me ? '#ff5fa2' : '#e8e6f0';
    px.beginPath(); px.roundRect ? px.roundRect(me ? 88 - w : 8, y, w, 15, 6) : px.rect(me ? 88 - w : 8, y, w, 15); px.fill();
  }
  px.fillStyle = '#ffffff33'; px.fillRect(6, 178, 84, 9);
  const ptex = new THREE.CanvasTexture(pcv); ptex.colorSpace = THREE.SRGBColorSpace;
  const pbody = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.142, 0.07), new THREE.MeshStandardMaterial({ color: '#b9a2d6', metalness: 0.15, roughness: 0.45 }));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.134), new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#ffffff', emissiveMap: ptex, emissiveIntensity: 0.9, roughness: 0.15 }));
  screen.rotation.y = Math.PI / 2; screen.position.x = 0.0042;
  phone.add(pbody, screen);
  phone.position.set(0.03, -0.072, 0.008);
  bones.handL.add(phone);
  phone.visible = false;
  // cigarettes, lighter, smoke
  const props = buildProps(world);
  bones.handL.add(props.pack, props.lighter);
  return {
    root, fig, bag, hips: bones.hips, torso: bones.spine, chest: bones.chest, neck: bones.neck, head: bones.head, hair: bones.hair, pend: bones.pend, hang: bones.hang,
    armL: { g: bones.upL, low: bones.loL, hand: bones.handL }, armR: { g: bones.upR, low: bones.loR, hand: bones.handR },
    fingers: [[bones.f1L, bones.f2L], [bones.f1R, bones.f2R]], index: [[bones.i1L, bones.i2L], [bones.i1R, bones.i2R]], thumb: [[bones.t1L, bones.t2L], [bones.t1R, bones.t2R]],
    cl: [bones.clL, bones.clR], clRest: [bones.clL.position.clone(), bones.clR.position.clone()],
    legL: { g: bones.thL, low: bones.shL, foot: bones.ftL, toe: bones.toL }, legR: { g: bones.thR, low: bones.shR, foot: bones.ftR, toe: bones.toR }, umb, phone, phoneScreen: screen,
    board, world, props, stow: STOW, boardDim: BOARD,
    // what is worn: { slot: item }; resolves when the pictures are painted
    dress(outfit) { const p = fig.set(outfit); strap(); return p; },
    set night(k) { if (body.emissiveIntensity !== k) body.emissiveIntensity = k; fig.night = k; },
    get tris() { return fig.tris + (bag.geometry.index.count + board.geometry.index.count) / 3; },
  };
}

// Clear vinyl umbrella, telescopic and folding: setShape(open, ext) rebuilds the canopy for
// open (0 = folded against the shaft .. 1 = open) and ext (0 = collapsed .. 1 = full length).
// The origin is the middle of the handle; the shaft points up +Y.
function buildUmbrella() {
  const umb = new THREE.Group();
  const CAP = Math.PI * 0.33, CR = 0.56, NS = 16, NR = 6, RIB = CR * CAP;
  const cg = new THREE.BufferGeometry();
  const pos = new Float32Array((NR + 1) * (NS + 1) * 3), idx = [];
  for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) {
    const a = i * (NS + 1) + j, b = a + NS + 1;
    idx.push(a, b, b + 1, a, b + 1, a + 1);
  }
  cg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); cg.setIndex(idx);
  const canopy = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: '#eef4f8', transparent: true, opacity: 0.4, roughness: 0.06, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false }));
  canopy.frustumCulled = false;
  const rpos = new Float32Array((8 * NR + NS * 2) * 2 * 3);
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rpos, 3));
  const ribs = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 }));
  ribs.frustumCulled = false;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 5), new THREE.MeshStandardMaterial({ color: '#dddddd', metalness: 0.7, roughness: 0.3 }));
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.12, 8), new THREE.MeshStandardMaterial({ color: '#f4f4f2', roughness: 0.35 }));
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.006), new THREE.MeshStandardMaterial({ color: '#f2f2f0', roughness: 0.6 }));
  umb.add(canopy, ribs, shaft, handle, strap);
  const P = (i, j, o, e, out) => {
    const f = i / NR, th = (j / NS) * TAU, apex = lerp(0.3, 0.975, e), sc = lerp(0.42, 1, e);
    // open: a spherical cap; folded: hanging down the shaft in a slim pleated spindle
    const ph = f * CAP, ro = CR * Math.sin(ph) * sc, yo = apex - CR * (1 - Math.cos(ph)) * sc;
    const pleat = j % 2 ? 1.6 : 1, rc = (0.006 + 0.022 * Math.sin(Math.PI * Math.pow(f, 0.8)) + 0.008 * f) * pleat, yc = apex - RIB * sc * 0.98 * f;
    const k = o * o * (3 - 2 * o), r = lerp(rc, ro, k), y = lerp(yc, yo, k) + Math.sin(Math.PI * k) * 0.05 * f;
    out[0] = r * Math.cos(th); out[1] = y; out[2] = r * Math.sin(th);
    return out;
  };
  const q = [0, 0, 0], q2 = [0, 0, 0];
  umb.userData.setShape = (o, e) => {
    if (umb.userData.o === o && umb.userData.e === e) return;
    umb.userData.o = o; umb.userData.e = e;
    for (let i = 0; i <= NR; i++) for (let j = 0; j <= NS; j++) { P(i, j % NS, o, e, q); pos.set(q, (i * (NS + 1) + j) * 3); }
    cg.attributes.position.needsUpdate = true; cg.computeVertexNormals();
    let n = 0;
    for (let r = 0; r < 8; r++) for (let i = 0; i < NR; i++) { P(i, r * 2, o, e, q); P(i + 1, r * 2, o, e, q2); rpos.set(q, n); rpos.set(q2, n + 3); n += 6; }
    for (let j = 0; j < NS; j++) { P(NR, j, o, e, q); P(NR, (j + 1) % NS, o, e, q2); rpos.set(q, n); rpos.set(q2, n + 3); n += 6; }
    rg.attributes.position.needsUpdate = true;
    const apex = lerp(0.3, 0.975, e);
    shaft.scale.y = apex + 0.055; shaft.position.y = (apex - 0.055) / 2;
    strap.position.set(0, apex - 0.16, 0.03 + 0.03 * (1 - o)); strap.visible = o < 0.5;
  };
  umb.userData.setShape(1, 1);
  umb.userData.grip = new THREE.Vector3(-0.024, -0.072, 0.01); // handle centre, in the hand's space
  umb.visible = false;
  return umb;
}
