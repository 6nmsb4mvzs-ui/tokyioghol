// Player character: a procedural, skinned low-poly model in the PS2-era style.
// Skater / Y2K street look: layered dark hair with honey-blonde face-framing pieces, black
// graphic tee over a white long sleeve, studded belt and wallet chain, baggy jeans with a
// rust-red paint fade, a hoodie tied round the waist, canvas skate shoes, and a backpack
// with a skateboard and spray cans strapped on. Everything shares one painted atlas.
import * as THREE from 'three';
import { paintCharacter, REG, SPAN, ATLAS, palUV, PAL_I } from './skin.js';
import { headPoint, headU, faceBump, HEAD_V0, HEAD_V1, foldPhase, foldAmp } from './rig.js';
import { buildProps } from './props.js';
import { SCALE } from './ik.js';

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
const HS = (p) => [p[0] * 1.07, 1.505 + (p[1] - 1.505) * 1.07, p[2] * 1.07];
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
const BONE_DEF = [
  ['root', null, 0, 0, 0], ['hips', 'root', 0, 0.95, 0], ['spine', 'hips', 0, 1.03, 0], ['chest', 'spine', 0, 1.22, 0],
  ['neck', 'chest', 0, 1.42, -0.008], ['head', 'neck', 0, 1.5, -0.004], ['hair', 'head', 0, 1.63, -0.02],
  // the shoulder girdles: only ever moved (up, down, forward, back), carrying the arms
  ['clL', 'chest', -0.07, 1.39, -0.01], ['clR', 'chest', 0.07, 1.39, -0.01],
  ['upL', 'clL', -0.165, 1.375, -0.01], ['loL', 'upL', -0.165, 1.105, -0.01], ['handL', 'loL', -0.165, 0.862, -0.01],
  ['upR', 'clR', 0.165, 1.375, -0.01], ['loR', 'upR', 0.165, 1.105, -0.01], ['handR', 'loR', 0.165, 0.862, -0.01],
  // the fingers: f1 curls them at the knuckles, f2 at the middle joints (rotations about z)
  ...[-1, 1].flatMap((sd) => {
    const s = sd < 0 ? 'L' : 'R', x = sd * 0.165 - sd * 0.0055, a = 0.28 * 0.9 * 0.5, l = 0.45 * 0.078;
    return [['f1' + s, 'hand' + s, x, 0.786, -0.007], ['f2' + s, 'f1' + s, x - sd * Math.sin(a) * l, 0.786 - Math.cos(a) * l, -0.007]];
  }),
  ['thL', 'hips', -0.1, 0.9, 0], ['shL', 'thL', -0.1, 0.47, 0], ['ftL', 'shL', -0.1, 0.08, 0],
  ['thR', 'hips', 0.1, 0.9, 0], ['shR', 'thR', 0.1, 0.47, 0], ['ftR', 'shR', 0.1, 0.08, 0],
];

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
function finger(B, R, sd, s1, base, len, r0, r1, curl, spread, back, o) {
  const hb = 'hand' + s1, f1 = 'f1' + s1, f2 = 'f2' + s1;
  const WR = [[[hb, 0.5], [f1, 0.5]], W(f1), [[f1, 0.5], [f2, 0.5]], W(f2), W(f2), W(f2), W(f2)];
  const segs = [0.45, 0.3, 0.25], bend = [0.28, 0.5, 0.26].map((a) => a * curl);
  let d = [0, -Math.cos(spread), Math.sin(spread)], n = [-sd, 0, 0];
  const rot = (a) => { const c = Math.cos(a), s = Math.sin(a); const d2 = add(scl(d, c), scl(n, s)); n = sub(scl(n, c), scl(d, s)); d = d2; };
  // centreline rings: [point, direction, palm normal, s along the finger, radius scale]
  const rings = [];
  let p = base.slice(), s0 = 0;
  rot(bend[0] * 0.5);
  for (let k = 0; k < 3; k++) {
    const L = segs[k] * len;
    rings.push([p, d, n, s0, k ? 1.07 : 1]);                         // the knuckle
    const pm = add(p, scl(d, L * 0.5));
    rings.push([pm, d, n, s0 + segs[k] * 0.5, 1]);
    p = add(p, scl(d, L)); s0 += segs[k];
    if (k < 2) rot(bend[k] * 0.5 + bend[k + 1] * 0.5);
  }
  rings.push([add(p, scl(d, -r1 * 0.35)), d, n, 1, 0.95]);
  const tip = add(p, scl(d, r1 * 0.45));
  const nc = 8;
  B.grid(rings.length - 1, nc, (i, j) => {
    const [c, dd, nn, s, k] = rings[i];
    const pu = scl(nn, -1), pv = cross(pu, dd);
    const t = -Math.PI + (j / nc) * TAU, r = lerp(r0, r1, s) * k;
    const q = add(c, add(scl(pu, Math.cos(t) * r), scl(pv, Math.sin(t) * r * 0.92)));
    return { p: q, uv: uvR(R, back + o + (t / Math.PI) * 0.055, 1 - lerp(0.64, 0.982, s)), w: WR[i] };
  }, { capEnd: { p: tip, uv: uvR(R, back + o, 1 - 0.992), smooth: true } });
}
// a solid of revolution around an arbitrary axis: profile [[h, r], ...] from top to bottom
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
function torus(B, c, Rr, rr, su, sv, uvF, w) {
  B.grid(sv, su, (i, j) => {
    const t = (j / su) * TAU, q = (i / sv) * TAU, rad = Rr + rr * Math.cos(q);
    return { p: [c[0] + rad * Math.sin(t), c[1] + rr * Math.sin(q), c[2] + rad * Math.cos(t)], uv: uvF(j / su, i / sv), w };
  });
}
// sweep a closed profile [[n, b], ...] along a path; nrmF(p) suggests the profile's "up"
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
const interp = (keys, x) => {
  if (x <= keys[0][0]) return keys[0][1];
  for (let k = 0; k < keys.length - 1; k++) if (x <= keys[k + 1][0]) return lerp(keys[k][1], keys[k + 1][1], (x - keys[k][0]) / (keys[k + 1][0] - keys[k][0]));
  return keys[keys.length - 1][1];
};

// ---------------------------------------------------------------- body dimensions
const TORSO = [ // y, half width, front, back, centre z
  [1.447, 0.07, 0.06, 0.056, -0.006], [1.434, 0.084, 0.07, 0.066, -0.006], [1.416, 0.125, 0.084, 0.08, -0.007],
  [1.396, 0.162, 0.098, 0.093, -0.008], [1.372, 0.176, 0.106, 0.099, -0.008], [1.335, 0.18, 0.116, 0.101, -0.005],
  [1.285, 0.176, 0.126, 0.104, 0], [1.225, 0.166, 0.124, 0.104, 0], [1.155, 0.156, 0.117, 0.104, 0],
  [1.085, 0.158, 0.117, 0.108, 0], [1.025, 0.166, 0.121, 0.116, 0], [0.988, 0.174, 0.126, 0.121, 0],
  [0.976, 0.176, 0.127, 0.122, 0], [0.979, 0.167, 0.12, 0.115, 0],
];
const ARM = [ // y, lateral radius, front/back radius (+ a scrunch amount for the long sleeve)
  [1.428, 0.026, 0.028], [1.418, 0.046, 0.05], [1.4, 0.058, 0.062], [1.37, 0.063, 0.067], [1.31, 0.064, 0.068],
  [1.235, 0.064, 0.067], [1.172, 0.064, 0.066], [1.158, 0.063, 0.065], [1.155, 0.05, 0.052], [1.152, 0.044, 0.046],
  [1.128, 0.043, 0.045], [1.105, 0.042, 0.044], [1.075, 0.042, 0.044],
  ...Array.from({ length: 14 }, (_, k) => { const y = 1.052 - k * 0.0115, t = k / 13; return [y, 0.0445 - 0.006 * t, 0.0465 - 0.006 * t, 1]; }),
  [0.893, 0.0335, 0.0355], [0.885, 0.0345, 0.0365], [0.868, 0.033, 0.035], [0.864, 0.024, 0.026],
];
const HAND = [ // the palm, wrist to knuckles: y, rx, rz, inward shift, dz
  [0.868, 0.021, 0.025, 0, 0], [0.852, 0.018, 0.031, 0.001, 0.002], [0.826, 0.0152, 0.0355, 0.002, 0.004],
  [0.8, 0.0142, 0.0365, 0.004, 0.004], [0.783, 0.0134, 0.0345, 0.005, 0.003], [0.774, 0.0105, 0.028, 0.006, 0.002],
];
const THUMB = [[0.842, 0.0105, 0.012, 0.025], [0.815, 0.0098, 0.0145, 0.034], [0.794, 0.0088, 0.0175, 0.038], [0.779, 0.0072, 0.0195, 0.039]];
// fingers from the knuckles: z offset (+ = the thumb side), length, base and tip radius, how far
// it curls (relaxed: the little finger most), how it fans out, its strip of the hand texture
// (offset from the back of the hand, left hand)
const FINGERS = [
  [0.0245, 0.07, 0.0074, 0.0058, 0.75, 0.06, 0.1875], [0.008, 0.078, 0.0077, 0.006, 0.9, 0.0, 0.0625],
  [-0.008, 0.073, 0.0073, 0.0057, 1.0, -0.06, -0.0625], [-0.0235, 0.058, 0.0066, 0.0052, 1.15, -0.14, -0.1875],
];
const PELV = [ // y, half width, front, back
  [0.992, 0.16, 0.112, 0.108], [0.958, 0.166, 0.118, 0.115], [0.922, 0.174, 0.122, 0.124], [0.872, 0.181, 0.124, 0.13],
  [0.822, 0.178, 0.118, 0.125], [0.782, 0.163, 0.105, 0.11], [0.757, 0.118, 0.07, 0.075],
];
const LEG = [ // y, outer, inner, front, back (baggy: wider outside, stacked folds above the shoes)
  [0.93, 0.088, 0.085, 0.09, 0.09], [0.862, 0.102, 0.095, 0.104, 0.104], [0.78, 0.104, 0.094, 0.104, 0.104],
  [0.68, 0.104, 0.09, 0.103, 0.104], [0.58, 0.105, 0.088, 0.104, 0.105], [0.5, 0.107, 0.087, 0.106, 0.107],
  [0.44, 0.108, 0.087, 0.106, 0.108], [0.36, 0.11, 0.087, 0.108, 0.11], [0.29, 0.113, 0.088, 0.111, 0.113],
  ...Array.from({ length: 28 }, (_, k) => { const y = 0.26 - k * 0.0075, t = k / 27; return [y, 0.115 + 0.01 * t, 0.089 + 0.003 * t, 0.113 + 0.009 * t, 0.115 + 0.011 * t]; }),
  [0.05, 0.124, 0.092, 0.122, 0.126], [0.052, 0.115, 0.084, 0.113, 0.117],
];
function pelAt(y) {
  const k = PELV;
  if (y >= k[0][0]) return k[0];
  for (let i = 0; i < k.length - 1; i++) {
    if (y >= k[i + 1][0]) { const t = (y - k[i + 1][0]) / (k[i][0] - k[i + 1][0]); return k[i].map((v, c) => lerp(k[i + 1][c], v, t)); }
  }
  return k[k.length - 1];
}
const PEL_E = 2.4;
function pelPoint(y, a, off) {
  const [, hx, f, b] = pelAt(y), s = Math.sin(a), c = Math.cos(a);
  const sx = Math.sign(s) * Math.pow(Math.abs(s), 2 / PEL_E), sz = Math.sign(c) * Math.pow(Math.abs(c), 2 / PEL_E);
  return [(hx + off) * sx, y, ((c > 0 ? f : b) + off) * sz];
}

// ---------------------------------------------------------------- the model
function buildBody(B) {
  const side = (sd) => (sd < 0 ? 'L' : 'R');
  // torso (tee)
  const torsoW = wY([[0.97, 'hips'], [1.04, 'spine'], [1.16, 'spine'], [1.27, 'chest'], [1.43, 'chest'], [1.47, 'neck']]);
  B.part = 'torso';
  // the hem of the tee ripples a little
  const hemRf = (y) => (y < 1.0 ? (a) => 1 + 0.022 * Math.sin(a * 5 + 0.8) * sstep(1.0, 0.978, y) : null);
  tube(B, REG.TEE, TORSO.map(([y, rx, rzF, rzB, z]) => ({ y, x: 0, z, rx, rzF, rzB, rf: hemRf(y) })),
    { seg: 28, e: 2.5, span: SPAN.tee, w: (p) => withCl(torsoW(p[1]), p), capStart: { uv: palUV(PAL_I.black), p: [0, 1.44, -0.006] } });
  // neck
  const neckW = wY([[1.43, 'chest'], [1.47, 'neck'], [1.51, 'neck'], [1.545, 'head']]);
  tube(B, REG.NECK, [[1.535, 0.046, 0.043, 0.048], [1.505, 0.047, 0.044, 0.049], [1.47, 0.049, 0.045, 0.05], [1.44, 0.052, 0.047, 0.052], [1.415, 0.056, 0.05, 0.056]]
    .map(([y, rx, rzF, rzB]) => ({ y, x: 0, z: -0.012, rx, rzF, rzB })), { seg: 16, span: SPAN.neck, w: (p) => neckW(p[1]) });
  // head
  B.part = 'head';
  const HY = [1.724, 1.716, 1.706, 1.694, 1.68, 1.666, 1.653, 1.642, 1.632, 1.622, 1.613, 1.605, 1.598, 1.591, 1.584,
    1.577, 1.57, 1.562, 1.553, 1.545, 1.538, 1.532, 1.527];
  const hnc = 40, ang = (j) => { const s = (j / hnc) * 2 - 1; return Math.PI * s * (0.5 + 0.5 * s * s); };
  B.grid(HY.length - 1, hnc, (i, j) => {
    const y = HY[i], a = ang(j), c = Math.cos(a), [x, , z0] = headPoint(a, y);
    const z = z0 + (c > 0 ? faceBump(x, y) * Math.min(1, c * 1.5) : 0);
    return { p: HS([x, y, z]), uv: uvR(REG.HEAD, headU(a, y), (y - HEAD_V0) / (HEAD_V1 - HEAD_V0)), w: W('head') };
  }, { capStart: { p: HS([0, 1.728, -0.012]), uv: uvR(REG.HEAD, 0.5, 0.995), smooth: true }, capEnd: { p: HS([0, 1.521, 0.046]), uv: uvR(REG.HEAD, 0.5, 0.08), smooth: true } });
  B.part = 'hair';
  buildHair(B);
  // arms, hands, bracelets
  for (const sd of [-1, 1]) {
    const s = side(sd), ax = sd * 0.165, az = -0.01;
    B.part = 'arm' + s;
    const armW = wY([[0.852, 'hand' + s], [0.878, 'lo' + s], [1.085, 'lo' + s], [1.125, 'up' + s], [1.375, 'up' + s], [1.43, 'cl' + s]]);
    // the long sleeve scrunches up on the forearm in uneven rings
    const scr = (y) => (a) => 1 + 0.04 * Math.sin(y / 0.03 * TAU + 1.4 * Math.sin(a * 2 + 1) + 0.7 * Math.cos(a * 3 - 1));
    tube(B, REG.ARM, ARM.map(([y, rx, rz, sc]) => ({ y, x: ax, z: az, rx, rzF: rz, rzB: rz, rf: sc ? scr(y) : null })),
      { seg: 14, span: SPAN.arm, w: (p) => armW(p[1]), capStart: { uv: uvR(REG.ARM, 0.5, 0.99), p: [ax, 1.432, az], smooth: true }, capEnd: { uv: palUV(PAL_I.black) } });
    const HR = sd < 0 ? REG.HANDL : REG.HANDR;
    tube(B, HR, HAND.map(([y, rx, rz, din, dz]) => ({ y, x: ax - sd * din, z: az + dz, rx, rzF: rz, rzB: rz })),
      { seg: 12, span: SPAN.hand, w: () => W('hand' + s), capEnd: { uv: uvR(HR, sd < 0 ? 0.75 : 0.25, 0.55), p: [ax - sd * 0.007, 0.77, az + 0.002], smooth: true } });
    for (const [fz, len, r0, r1, curl, spread, oL] of FINGERS) {
      finger(B, HR, sd, s, [ax - sd * 0.0055, 0.786, az + 0.003 + fz], len, r0, r1, curl, spread, sd < 0 ? 0.25 : 0.75, sd < 0 ? oL : -oL);
    }
    const TR = [HR[0] + HR[2] * 0.45, HR[1], HR[2] * 0.1, HR[3]];
    tube(B, TR, THUMB.map(([y, r, din, dz]) => ({ y, x: ax - sd * din, z: az + dz, rx: r * 0.85, rzF: r, rzB: r })),
      { seg: 8, span: SPAN.hand, w: () => W('hand' + s), capEnd: { uv: uvR(TR, 0.5, 0.3), smooth: true } });
    const bw = armW(0.88);
    if (sd < 0) {
      const BR = REG.BRAC, row = (r) => (u, v) => uvR(BR, u, 1 - (r + v) / 4);
      torus(B, [ax, 0.886, az], 0.037, 0.0035, 16, 5, row(0), bw);
      torus(B, [ax, 0.877, az], 0.038, 0.0045, 16, 5, row(1), bw);
      torus(B, [ax + 0.002, 0.868, az], 0.039, 0.0028, 16, 4, row(2), bw);
    } else {
      torus(B, [ax, 0.88, az], 0.037, 0.0035, 14, 4, (u, v) => uvR(REG.BRAC, u, 1 - (3 + v) / 4), bw);
    }
  }
  // jeans: pelvis, belt + studs + buckle, legs
  B.part = 'pelvis';
  tube(B, REG.PELV, PELV.map(([y, rx, rzF, rzB]) => ({ y, x: 0, z: 0, rx, rzF, rzB })),
    { seg: 28, e: PEL_E, span: SPAN.pelv, w: () => W('hips'), capEnd: { uv: uvR(REG.PELV, 0.5, 0.05) } });
  tube(B, REG.BELT, [[0.968, 0.003], [0.966, 0.007], [0.932, 0.007], [0.93, 0.003]].map(([y, off]) => {
    const [, hx, f, b] = pelAt(y); return { y, x: 0, z: 0, rx: hx + off, rzF: f + off, rzB: b + off };
  }), { seg: 28, e: PEL_E, span: SPAN.belt, w: () => W('hips') });
  const silver = palUV(PAL_I.silver);
  for (const y of [0.941, 0.957]) {
    for (let k = 0; k < 30; k++) {
      const a = -Math.PI + (k + 0.5) / 30 * TAU;
      if (Math.abs(a) < 0.3) continue;
      const p = pelPoint(y, a, 0.007), p2 = pelPoint(y, a + 0.01, 0.007);
      const t = norm(sub(p2, p)), up = [0, 1, 0], n = norm(cross(t, up));
      const out = dot(n, [p[0], 0, p[2]]) > 0 ? n : scl(n, -1);
      const c = [add(add(p, scl(t, 0.0045)), scl(up, 0.0045)), add(add(p, scl(t, -0.0045)), scl(up, 0.0045)),
        add(add(p, scl(t, -0.0045)), scl(up, -0.0045)), add(add(p, scl(t, 0.0045)), scl(up, -0.0045))];
      const apex = add(p, scl(out, 0.0045));
      for (let e = 0; e < 4; e++) {
        const A = c[e], Bq = c[(e + 1) % 4];
        const isl = ++B.isl, T = B.tris[0], t1 = T.length;
        T.push(B.vert(A, silver, W('hips'), isl), B.vert(Bq, silver, W('hips'), isl), B.vert(apex, silver, W('hips'), isl));
        B.orient(0, t1, { dir: norm(add(out, sub(scl(add(A, Bq), 0.5), p))) });
      }
    }
  }
  const bz = pelAt(0.949)[2] + 0.011;
  box(B, [0, 0.949, bz], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.022, 0.017, 0.004], silver, W('hips'));
  box(B, [0, 0.949, bz + 0.0035], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.014, 0.009, 0.001], palUV(PAL_I.black), W('hips'));
  for (const sd of [-1, 1]) {
    const s = side(sd);
    const legW = wY([[0.43, 'sh' + s], [0.51, 'th' + s], [0.86, 'th' + s], [0.935, 'hips']]);
    // hem: lifted over the instep, dragging at the heel
    const hemDy = (a) => 0.014 * Math.max(0, Math.cos(a)) - 0.026 * Math.max(0, -Math.cos(a));
    // stacked folds above the shoes: rings that wander round the leg
    const stack = (y) => (a) => 1 + 0.055 * sstep(0.29, 0.13, y) * sstep(0.04, 0.07, y) * foldAmp(y, a, sd) * Math.sin(foldPhase(y, a, sd));
    B.part = 'leg' + s;
    tube(B, sd < 0 ? REG.LEGL : REG.LEGR, LEG.map(([y, rO, rI, rzF, rzB]) => ({
      y, x: sd * (0.1 + 0.012 * sstep(0.6, 0.15, y)), z: 0, rx: rO, rxL: sd < 0 ? rO : rI, rxR: sd < 0 ? rI : rO, rzF, rzB, e: 2.1,
      rf: y < 0.3 ? stack(y) : null, dy: y < 0.11 ? (a) => hemDy(a) * sstep(0.11, 0.05, y) : null,
    })), { seg: 24, span: SPAN.leg, w: (p) => legW(p[1]) });
    B.part = 'shoe' + s;
    buildShoe(B, sd);
  }
  B.part = 'hood';
  buildHoodie(B);
  B.part = 'pelvis';
  buildChain(B);
  B.part = 'bag';
  buildBag(B);
}

function buildHair(B) {
  const C = [0, 1.615, -0.01];
  const hbK = [[0, 1.643], [0.42, 1.641], [0.62, 1.54], [0.85, 1.49], [1.3, 1.465], [1.75, 1.44], [Math.PI, 1.425]];
  const hb = (A) => { for (let k = 0; k < hbK.length - 1; k++) if (A <= hbK[k + 1][0]) { const t = sstep(hbK[k][0], hbK[k + 1][0], A); return lerp(hbK[k][1], hbK[k + 1][1], t); } return 1.425; };
  const headPt = (a, y) => headPoint(a, Math.min(y, 1.7279));
  const inflate = (P, off) => { const d = sub(P, C), l = Math.hypot(...d) || 1; return add(P, scl(d, off / l)); };
  const K = 6, M = 12, nc = 44, yh = 1.615, yTop = 1.69, phiMax = Math.acos((yTop - 1.615) / 0.113);
  B.grid(K + M, nc, (i, j) => {
    const a = -Math.PI + (j / nc) * TAU, A = Math.abs(a);
    let p, s;
    if (i <= K) {
      const y = 1.615 + 0.113 * Math.cos((i / K) * phiMax);
      p = inflate(headPt(a, y), 0.013 + 0.004 * (1 - i / K)); s = (i / K) * 0.3;
    } else {
      const m = (i - K) / M, y = lerp(yTop, hb(A), Math.pow(m, 0.9));
      s = 0.3 + 0.7 * m;
      if (y >= yh) p = inflate(headPt(a, y), 0.013 + (A < 0.6 ? 0.004 * sstep(1.685, 1.65, y) : 0));
      else {
        const P0 = inflate(headPt(a, yh), 0.013), fl = 1 + (A < 1.2 ? 0.07 : 0.13) * Math.pow((yh - y) / (yh - 1.42), 1.3);
        p = [C[0] + (P0[0] - C[0]) * fl, y, C[2] + (P0[2] - C[2]) * fl];
      }
    }
    const wh = sstep(1.64, 1.5, p[1]) * (A < 1.0 ? 0.5 : 0.85);
    return { p: HS(p), uv: uvR(REG.HAIR, j / nc, 1 - s), w: [['head', 1 - wh], ['hair', wh]] };
  }, { mat: 1, ref: HS(C) });
  // two hair clips on the left side
  for (const [a, y, col, rot] of [[0.98, 1.668, PAL_I.pink, 0.5], [1.16, 1.676, PAL_I.silver, 0.35]]) {
    const p = inflate(headPt(a, y), 0.017), n = norm(sub(p, C));
    const t = norm(sub(headPt(a + 0.01, y), headPt(a, y))), up = norm(cross(n, t));
    const ax = norm(add(scl(t, Math.cos(rot)), scl(up, Math.sin(rot)))), ay = cross(n, ax);
    box(B, HS(p), ax, ay, n, [0.015, 0.0032, 0.0028], palUV(col), W('head'));
  }
}

function buildShoe(B, sd) {
  const s = sd < 0 ? 'L' : 'R', ang = sd * 0.06, ox = sd * 0.1, ca = Math.cos(ang), sa = Math.sin(ang);
  const X = (lx, y, lz) => [ox + lx * ca + lz * sa, y, -lx * sa + lz * ca];
  const FW = [[-0.08, 0], [-0.075, 0.022], [-0.064, 0.034], [-0.04, 0.042], [0, 0.045], [0.06, 0.049], [0.12, 0.051], [0.16, 0.047], [0.185, 0.037], [0.2, 0.022], [0.206, 0]];
  const z0 = -0.08, z1 = 0.206, N = 18;
  const zs = []; for (let k = 0; k <= N; k++) zs.push(z0 + (z1 - z0) * (0.5 - 0.5 * Math.cos((Math.PI * k) / N)));
  const out = [[0, zs[0]]];
  for (let k = 1; k < N; k++) out.push([interp(FW, zs[k]) + 0.004, zs[k]]);
  out.push([0, zs[N]]);
  for (let k = N - 1; k >= 1; k--) out.push([-interp(FW, zs[k]) - 0.004, zs[k]]);
  out[0][1] -= 0.004; out[N][1] += 0.004;
  const nrm = outlineNormals(out), U = perimU(out), np = out.length;
  const rows = [[0.03, 0.005], [0.026, 0], [0.006, 0], [0, 0.004]];
  B.grid(rows.length - 1, np, (i, j) => {
    const [y, ins] = rows[i], q = out[j % np], n = nrm[j % np];
    return { p: X(q[0] - n[0] * ins, y, q[1] - n[1] * ins), uv: uvR(REG.SOLE, U[j], y / 0.03), w: W('ft' + s) };
  }, { capEnd: { uv: uvR(REG.SOLE, 0.5, 0.05) } });
  const TOP = [[-0.08, 0.055], [-0.07, 0.078], [-0.05, 0.096], [-0.02, 0.101], [0.01, 0.099], [0.04, 0.089], [0.08, 0.073], [0.12, 0.059], [0.15, 0.049], [0.175, 0.041], [0.195, 0.033], [0.206, 0.026]];
  const u0 = -0.077, u1 = 0.203, NR = 14, NC = 16;
  B.grid(NR, NC, (i, j) => {
    const z = u0 + (u1 - u0) * (0.5 - 0.5 * Math.cos((Math.PI * i) / NR));
    const w = Math.max(0.006, interp(FW, z) - 0.001), top = interp(TOP, z), yc = (0.02 + top) / 2, ry = (top - 0.02) / 2;
    const th = (j / NC - 0.5) * TAU, sn = Math.sin(th), cs = Math.cos(th);
    const sx = Math.sign(sn) * Math.pow(Math.abs(sn), 2 / 2.6), sy = Math.sign(cs) * Math.pow(Math.abs(cs), 2 / 2.6);
    return { p: X(w * sx, yc + ry * sy, z), uv: uvR(REG.SHOE, (z - z0) / (z1 - z0), j / NC), w: W('ft' + s) };
  }, { capStart: { p: X(0, 0.045, u0 - 0.004), uv: uvR(REG.SHOE, 0.12, 0.3), smooth: true }, capEnd: { p: X(0, 0.03, u1 + 0.004), uv: uvR(REG.SHOE, 0.97, 0.5), smooth: true } });
}

function buildHoodie(B) {
  // sleeves wrapped round the hips
  tube(B, REG.WRAP, [[0.917, 0.004], [0.911, 0.016], [0.895, 0.022], [0.877, 0.021], [0.864, 0.012], [0.858, 0.003]].map(([y, off]) => {
    const [, hx, f, b] = pelAt(y); return { y, x: 0, z: 0, rx: hx + off, rzF: f + off, rzB: b + off };
  }), { seg: 28, e: PEL_E, span: SPAN.wrap, w: () => W('hips') });
  // the hoodie body hanging over the seat, following the thighs a little
  const nr = 10, nc = 18, a0 = Math.PI - 1.85, a1 = Math.PI + 1.85;
  B.grid(nr, nc, (i, j) => {
    const s = i / nr, a = a0 + ((a1 - a0) * j) / nc, da = a - Math.PI;
    const y = lerp(0.902, 0.655 + 0.07 * (da / 1.85) ** 2, s);
    const fold = 1 + 0.03 * Math.sin(da * 7 + 1) * s;
    const p = pelPoint(Math.max(0.785, Math.min(0.9, y)), a, (0.012 + 0.04 * s));
    const P = [p[0] * fold * (1 + 0.06 * s), y, p[2] * fold * (1 + 0.1 * s)];
    const tL = Math.pow(s, 1.2) * 0.7 * clamp01(0.5 - P[0] / 0.14), tR = Math.pow(s, 1.2) * 0.7 * clamp01(0.5 + P[0] / 0.14);
    return { p: P, uv: uvR(REG.HOOD, j / nc, 1 - s), w: [['hips', 1 - tL - tR], ['thL', tL], ['thR', tR]] };
  }, { mat: 1, ref: [0, 0.82, 0] });
  // knot at the front left and the two sleeve ends hanging from it
  const kp = pelPoint(0.886, -0.55, 0.03), KR = REG.KNOT;
  const kv = (r, p) => vSpan(SPAN.knot, p[1]);
  const knot = [];
  for (let i = 0; i <= 6; i++) { const ph = (i / 6) * Math.PI; knot.push({ y: kp[1] + 0.026 * Math.cos(ph), x: kp[0], z: kp[2], rx: 0.036 * Math.sin(ph) + 0.002, rzF: 0.028 * Math.sin(ph) + 0.002, rzB: 0.028 * Math.sin(ph) + 0.002 }); }
  tube(B, KR, knot, { seg: 10, v: kv, w: () => W('hips') });
  for (const dx of [-0.024, 0.02]) {
    const sl = [[0.885, 0.026], [0.86, 0.029], [0.82, 0.031], [0.78, 0.033], [0.752, 0.035], [0.737, 0.034], [0.735, 0.02]];
    tube(B, KR, sl.map(([y, r]) => {
      const t = (0.885 - y) / 0.15;
      return { y, x: kp[0] + dx * (1 + 0.5 * t), z: kp[2] - 0.004 - 0.012 * t, rx: r, rzF: r * 0.8, rzB: r * 0.8,
        w: [['hips', 1 - 0.6 * t], ['thL', 0.6 * t]] };
    }), { seg: 10, v: kv, capEnd: { uv: palUV(PAL_I.dark) } });
  }
}

function buildChain(B) {
  const path = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26, a = lerp(0.85, 2.35, t);
    const y = lerp(0.94, 0.928, t) - 0.13 * Math.pow(Math.sin(Math.PI * t), 1.2);
    path.push(pelPoint(Math.max(0.78, y), a, 0.03 + (y < 0.92 && y > 0.85 ? 0.004 : 0)).map((v, k) => (k === 1 ? y : v)));
  }
  const prof = []; for (let k = 0; k < 6; k++) { const t = -(k / 6) * TAU; prof.push([Math.cos(t) * 0.0045, Math.sin(t) * 0.0045]); }
  sweep(B, path, prof, (p) => [p[0], 0, p[2]], (u, v) => uvR(REG.CHAIN, u, v), () => W('hips'));
}

function buildBag(B) {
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
      .map(([x, y, z]) => [x * sd, y, z]);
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
  const bones = {}, list = [], bi = {};
  for (const [name, parent, x, y, z] of BONE_DEF) {
    const b = new THREE.Bone(); b.name = name;
    const P = parent ? BONE_DEF.find((d) => d[0] === parent) : null;
    b.position.set(x - (P ? P[2] : 0), y - (P ? P[3] : 0), z - (P ? P[4] : 0));
    if (parent) bones[parent].add(b);
    bones[name] = b; bi[name] = list.length; list.push(b);
  }
  const B = new Builder(bi);
  buildBody(B);
  // capsules standing in for the body in the rest pose, for the baked ambient occlusion
  const cap = (a, b, r, skip, k = 1) => ({ a, b, r, skip, k });
  const occ = [
    cap([0, 1.02, -0.005], [0, 1.33, -0.005], 0.14, ['torso', 'bag', 'hair', 'head']),
    cap([0, 1.43, -0.01], [0, 1.53, -0.01], 0.05, ['torso', 'head', 'hair']),
    cap([0, 1.62, 0.0], [0, 1.64, 0.0], 0.105, ['head', 'hair'], 0.8),
    cap([0, 0.8, 0], [0, 0.93, 0], 0.15, ['pelvis', 'hood', 'torso']),
    cap([-0.07, 1.12, -0.19], [-0.07, 1.32, -0.19], 0.085, ['bag']), cap([0.07, 1.12, -0.19], [0.07, 1.32, -0.19], 0.085, ['bag']),
    cap([0, 0.86, 0], [0, 0.7, 0], 0.18, ['hood', 'pelvis', 'torso', 'legL', 'legR', 'armL', 'armR'], 0.5),
  ];
  for (const sd of [-1, 1]) {
    const s = sd < 0 ? 'L' : 'R', x = sd * 0.165;
    occ.push(cap([x, 1.36, -0.01], [x, 1.13, -0.01], 0.06, ['arm' + s]), cap([x, 1.09, -0.01], [x, 0.9, -0.01], 0.045, ['arm' + s]),
      cap([x - sd * 0.008, 0.84, -0.01], [x - sd * 0.012, 0.75, -0.01], 0.03, ['arm' + s]));
    occ.push(cap([sd * 0.1, 0.86, 0], [sd * 0.105, 0.5, 0], 0.1, ['leg' + s, 'pelvis', 'hood']), cap([sd * 0.105, 0.47, 0], [sd * 0.112, 0.12, 0], 0.1, ['leg' + s, 'shoe' + s], 0.8));
  }
  const geo = B.finish(occ);
  const { map, rm, nrm } = paintCharacter();
  // emissive = the albedo, raised a touch at night so she never goes fully black
  const body = new THREE.MeshStandardMaterial({ map, roughnessMap: rm, metalnessMap: rm, normalMap: nrm, roughness: 1, metalness: 1, vertexColors: true, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0 });
  body.normalScale.set(1, 1);
  const hair = body.clone(); hair.alphaTest = 0.5; hair.side = THREE.DoubleSide;
  const mesh = new THREE.SkinnedMesh(geo, [body, hair]);
  mesh.add(bones.root);
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
  const root = new THREE.Group(); root.add(mesh);
  root.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(list));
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
    root, mesh, hips: bones.hips, torso: bones.spine, chest: bones.chest, neck: bones.neck, head: bones.head, hair: bones.hair,
    armL: { g: bones.upL, low: bones.loL, hand: bones.handL }, armR: { g: bones.upR, low: bones.loR, hand: bones.handR },
    fingers: [[bones.f1L, bones.f2L], [bones.f1R, bones.f2R]],
    cl: [bones.clL, bones.clR], clRest: [bones.clL.position.clone(), bones.clR.position.clone()],
    legL: { g: bones.thL, low: bones.shL, foot: bones.ftL }, legR: { g: bones.thR, low: bones.shR, foot: bones.ftR }, umb, phone, phoneScreen: screen,
    board, world, props, stow: STOW, boardDim: BOARD,
    mats: [body, hair],
    tris: geo.index.count / 3 + board.geometry.index.count / 3,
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
