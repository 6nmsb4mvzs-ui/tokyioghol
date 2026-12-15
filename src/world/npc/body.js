// The city's people: one shared 18-bone skeleton and a catalogue of skinned meshes for the
// body, hair, clothes, shoes, bags, hats, accessories and hand-held things. Every mesh is
// drawn instanced (render.js); a person is the set of meshes their outfit names, all skinned
// by that person's bones.
//
// Rest pose: feet at the origin, facing +z, +y up, +x the person's left. 1.73 m to the crown at
// scale 1 (the instances are scaled). Bones have identity rest rotations; a bone's rest
// position is its pivot (render.js / pose.js make the skin matrices).
//
// Colour regions: each face carries its region in uv.x (the meshes use the plain white texture
// layer, so the uv does not show); the instance gives the colours:
//   0 skin, 1 colour A (the garment's main fabric, patterned), 2 colour B (trim, sole, lining),
//   3 colour C (an inner layer: the shirt under an open jacket, bare legs or tights), 4 hair,
//   5 the vertex colour as it is (eyes, metal, lenses, the phone's screen).
// The rest-pose position doubles as the fabric pattern's coordinate (render.js).
import * as THREE from 'three';
import { L } from '../../gfx/textures.js';

const TAU = Math.PI * 2;
export const BONES = ['root', 'hips', 'spine', 'chest', 'neck', 'head', 'upL', 'loL', 'handL', 'upR', 'loR', 'handR', 'thL', 'shL', 'ftL', 'thR', 'shR', 'ftR'];
export const NB = BONES.length;
export const BI = {};
BONES.forEach((n, i) => (BI[n] = i));
export const PARENT = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 3, 9, 10, 1, 12, 13, 1, 15, 16];
export const REST = [
  [0, 0, 0], [0, 0.92, 0], [0, 1.04, 0], [0, 1.22, 0], [0, 1.42, -0.005], [0, 1.5, 0],
  [0.175, 1.385, -0.01], [0.205, 1.105, -0.015], [0.225, 0.845, -0.005],
  [-0.175, 1.385, -0.01], [-0.205, 1.105, -0.015], [-0.225, 0.845, -0.005],
  [0.09, 0.88, 0], [0.095, 0.48, 0.005], [0.1, 0.08, -0.01],
  [-0.09, 0.88, 0], [-0.095, 0.48, 0.005], [-0.1, 0.08, -0.01],
];
const MIRROR = BONES.map((n) => BI[n.endsWith('L') ? n.slice(0, -1) + 'R' : n.endsWith('R') ? n.slice(0, -1) + 'L' : n]);

export const R_SKIN = 0, R_A = 1, R_B = 2, R_C = 3, R_HAIR = 4, R_FIX = 5;

// ---------------------------------------------------------------- vector helpers
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// angle from the front (+z) of a direction at angle a (0 = +x, the left side): 0 front, PI back
const fromFront = (a) => { let d = ((a - Math.PI / 2) % TAU + TAU) % TAU; return d > Math.PI ? TAU - d : d; };
const W = (b0, b1 = b0, w = 1) => [BI[b0], BI[b1], w];

// ---------------------------------------------------------------- skinned geometry builder
class SG {
  constructor() { this.P = []; this.N = []; this.UV = []; this.C = []; this.D = []; this.S = []; this.I = []; this.col = [255, 255, 255]; this.emis = 0; this.flags = 0; this.side = 1; }
  hex(h) { const v = parseInt(h.slice(1), 16); this.col = [(v >> 16) & 255, (v >> 8) & 255, v & 255]; return this; }
  white() { this.col = [255, 255, 255]; return this; }
  // a vertex (the side mirror flips x and swaps the left and right bones)
  v(p, n, reg, w) {
    const sx = this.side;
    this.P.push(p[0] * sx, p[1], p[2]); this.N.push(n[0] * sx, n[1], n[2]);
    this.UV.push(reg, 0);
    this.C.push(this.col[0], this.col[1], this.col[2], 255);
    this.D.push(L.WHITE, this.emis, this.flags, 0);
    const b0 = sx < 0 ? MIRROR[w[0]] : w[0], b1 = sx < 0 ? MIRROR[w[1]] : w[1];
    this.S.push(b0, b1, w[2], 0);
    return this.P.length / 3 - 1;
  }
  // a triangle wound to face the way its vertex normals point
  tri(a, b, c) {
    const P = this.P, N = this.N;
    const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2];
    const vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
    const gx = uy * vz - uz * vy, gy = uz * vx - ux * vz, gz = ux * vy - uy * vx;
    const sx = N[a * 3] + N[b * 3] + N[c * 3], sy = N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1], sz = N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2];
    if (gx * sx + gy * sy + gz * sz < 0) this.I.push(a, c, b); else this.I.push(a, b, c);
  }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  mark() { return [this.P.length / 3, this.I.length]; }
  // the back faces of everything since mark m (thin things seen from both sides)
  backFrom(m) {
    const [v0, i0] = m, n = this.P.length / 3, map = new Map();
    for (let i = v0; i < n; i++) {
      const k = this.P.length / 3;
      this.P.push(this.P[i * 3], this.P[i * 3 + 1], this.P[i * 3 + 2]);
      this.N.push(-this.N[i * 3], -this.N[i * 3 + 1], -this.N[i * 3 + 2]);
      this.UV.push(this.UV[i * 2], this.UV[i * 2 + 1]);
      for (let q = 0; q < 4; q++) { this.C.push(this.C[i * 4 + q]); this.D.push(this.D[i * 4 + q]); this.S.push(this.S[i * 4 + q]); }
      map.set(i, k);
    }
    const i1 = this.I.length;
    for (let t = i0; t < i1; t += 3) this.I.push(map.get(this.I[t]), map.get(this.I[t + 2]), map.get(this.I[t + 1]));
  }

  // A tube through rings { c: centre, rx, rz (radii along e1 ~ +x and e2 ~ +z), w: weights or
  // fn(angle, point), m: optional fn(angle) radius multiplier, d: optional axis }. Angle 0 is
  // +x (the left), PI/2 the front. o.reg: region, or fn(i, angle) (-1 leaves a hole);
  // o.cap0 / o.cap1: regions of the end caps (undefined: open).
  loft(rings, seg, o = {}) {
    const n = rings.length, ph = o.phase || 0;
    const fr = rings.map((r, i) => {
      let d = r.d;
      if (!d) { const a = rings[Math.max(0, i - 1)].c, b = rings[Math.min(n - 1, i + 1)].c; d = norm(sub(b, a)); }
      const ref = r.e1 || o.e1 || [1, 0, 0];
      const e1 = norm(sub(ref, mul(d, dot(d, ref))));
      let e2 = cross(e1, d);
      if (dot(e2, o.front || [0, 0, 1]) < 0) e2 = mul(e2, -1);
      return { d, e1, e2 };
    });
    const ang = (j) => ph + (j % seg) / seg * TAU;
    const pt = (i, a) => {
      const r = rings[i], F = fr[i], m = r.m ? r.m(a) : 1, ca = Math.cos(a) * r.rx * m, sa = Math.sin(a) * r.rz * m;
      return [r.c[0] + F.e1[0] * ca + F.e2[0] * sa, r.c[1] + F.e1[1] * ca + F.e2[1] * sa, r.c[2] + F.e1[2] * ca + F.e2[2] * sa];
    };
    const nrm = (i, a) => {
      const r = rings[i], F = fr[i], ca = Math.cos(a) / Math.max(r.rx, 1e-3), sa = Math.sin(a) / Math.max(r.rz, 1e-3);
      let nn = norm([F.e1[0] * ca + F.e2[0] * sa, F.e1[1] * ca + F.e2[1] * sa, F.e1[2] * ca + F.e2[2] * sa]);
      const rp = rings[Math.max(0, i - 1)], rn = rings[Math.min(n - 1, i + 1)];
      const dl = Math.hypot(...sub(rn.c, rp.c)) || 1;
      const sl = clamp(((rp.rx + rp.rz) - (rn.rx + rn.rz)) / 2 / dl, -3, 3);
      return norm(add(nn, mul(F.d, sl)));
    };
    const keys = new Map();
    const vtx = (i, j, reg) => {
      const k = (i * 512 + (j % seg)) * 8 + reg;
      let v = keys.get(k);
      if (v === undefined) {
        const a = ang(j), p = pt(i, a), r = rings[i];
        v = this.v(p, nrm(i, a), reg, typeof r.w === 'function' ? r.w(a, p) : r.w);
        keys.set(k, v);
      }
      return v;
    };
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < seg; j++) {
        const reg = typeof o.reg === 'function' ? o.reg(i, ang(j) + Math.PI / seg) : (o.reg === undefined ? R_A : o.reg);
        if (reg < 0) continue;
        this.quad(vtx(i, j, reg), vtx(i, j + 1, reg), vtx(i + 1, j + 1, reg), vtx(i + 1, j, reg));
      }
    }
    const cap = (i, reg, sgn) => {
      const r = rings[i], F = fr[i], nn = mul(F.d, sgn);
      const w = typeof r.w === 'function' ? r.w(0, r.c) : r.w;
      const c = this.v(r.c, nn, reg, w);
      const vs = [];
      for (let j = 0; j < seg; j++) { const a = ang(j), p = pt(i, a); vs.push(this.v(p, nn, reg, typeof r.w === 'function' ? r.w(a, p) : r.w)); }
      for (let j = 0; j < seg; j++) this.tri(c, vs[j], vs[(j + 1) % seg]);
    };
    if (o.cap0 !== undefined) cap(0, o.cap0, -1);
    if (o.cap1 !== undefined) cap(n - 1, o.cap1, 1);
  }

  // a flat-shaded box (centre c, half sizes h) turned by yaw about y and pitch about x
  box(c, h, reg, w, rot = null) {
    const R = (p) => {
      let [x, y, z] = p;
      if (rot && rot.pitch) { const cp = Math.cos(rot.pitch), sp = Math.sin(rot.pitch); [y, z] = [y * cp - z * sp, y * sp + z * cp]; }
      if (rot && rot.roll) { const cr = Math.cos(rot.roll), sr = Math.sin(rot.roll); [x, y] = [x * cr - y * sr, x * sr + y * cr]; }
      if (rot && rot.yaw) { const cy = Math.cos(rot.yaw), sy = Math.sin(rot.yaw); [x, z] = [x * cy + z * sy, -x * sy + z * cy]; }
      return [x, y, z];
    };
    const F = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [0, 0, 1], [-1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, -1, 0]]];
    for (const [nn, u, t] of F) {
      const pc = [nn[0] * h[0], nn[1] * h[1], nn[2] * h[2]];
      const ue = [u[0] * h[0], u[1] * h[1], u[2] * h[2]], te = [t[0] * h[0], t[1] * h[1], t[2] * h[2]];
      const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => this.v(add(c, R([pc[0] + ue[0] * a + te[0] * b, pc[1] + ue[1] * a + te[1] * b, pc[2] + ue[2] * a + te[2] * b])), R(nn), reg, w));
      this.quad(q[0], q[1], q[2], q[3]);
    }
  }
  // a flat panel through four points, facing n (both sides if two)
  panel(pts, n, reg, w, two = false) {
    const m = this.mark();
    const q = pts.map((p) => this.v(p, n, reg, w));
    this.tri(q[0], q[1], q[2]);
    if (q.length > 3) this.tri(q[0], q[2], q[3]);
    if (two) this.backFrom(m);
  }

  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.N), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.UV), 2));
    g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(this.C), 4, true));
    g.setAttribute('aData', new THREE.BufferAttribute(new Float32Array(this.D), 4));
    g.setAttribute('aSk', new THREE.BufferAttribute(new Float32Array(this.S), 4));
    const nv = this.P.length / 3;
    g.setIndex(new THREE.BufferAttribute(nv > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I), 1));
    g.computeBoundingSphere();
    return g;
  }
}
// build both sides of a person: f(sg) is run for the left side and again mirrored
function both(sg, f) { sg.side = 1; f(sg); sg.side = -1; f(sg); sg.side = 1; }

// ---------------------------------------------------------------- the head
// rings [y, rx, rz, z offset] from the chin to the crown
const HEAD = [[1.49, 0.03, 0.035, 0.035], [1.515, 0.058, 0.07, 0.022], [1.55, 0.07, 0.088, 0.012], [1.59, 0.076, 0.095, 0.004],
  [1.63, 0.077, 0.096, 0], [1.665, 0.073, 0.091, -0.004], [1.695, 0.062, 0.079, -0.008], [1.718, 0.042, 0.055, -0.01], [1.732, 0.012, 0.016, -0.01]];
export const HEAD_TOP = 1.735;
function headAt(y) {
  y = clamp(y, HEAD[0][0], HEAD[HEAD.length - 1][0]);
  for (let i = 0; i < HEAD.length - 1; i++) {
    const a = HEAD[i], b = HEAD[i + 1];
    if (y <= b[0]) { const t = (y - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t]; }
  }
  const h = HEAD[HEAD.length - 1]; return [h[1], h[2], h[3]];
}
// a point on the head's surface at angle a, height y, and the outward normal there
const HE = { c: [0, 1.605, 0.0], r: [0.077, 0.13, 0.096] };
function headPt(a, y) {
  const [rx, rz, zo] = headAt(y);
  return [rx * Math.cos(a), y, zo + rz * Math.sin(a)];
}
function headN(p) {
  return norm([(p[0] - HE.c[0]) / (HE.r[0] * HE.r[0]), (p[1] - HE.c[1]) / (HE.r[1] * HE.r[1]), (p[2] - HE.c[2]) / (HE.r[2] * HE.r[2])]);
}
// a small flat feature on the face at angle a, height y: w x h, lifted off the surface by off
function feature(sg, a, y, w, h, off, reg, wt, tilt = 0) {
  const p = headPt(a, y), n = headN(p);
  const c = add(p, mul(n, off));
  let u = norm(cross([0, 1, 0], n)); u = mul(u, -1);
  const v = norm(cross(n, u));
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const uu = add(mul(u, ct), mul(v, st)), vv = add(mul(v, ct), mul(u, -st));
  const P = [add(add(c, mul(uu, -w / 2)), mul(vv, -h / 2)), add(add(c, mul(uu, w / 2)), mul(vv, -h / 2)), add(add(c, mul(uu, w / 2)), mul(vv, h / 2)), add(add(c, mul(uu, -w / 2)), mul(vv, h / 2))];
  sg.panel(P, n, reg, wt);
}
const aAt = (x) => Math.acos(clamp(x, -1, 1));   // angle of a point at +x fraction x on the front half

function buildBody() {
  const sg = new SG();
  const H = W('head');
  // neck
  sg.loft([
    { c: [0, 1.36, -0.012], rx: 0.052, rz: 0.05, w: W('neck', 'chest', 0.6) },
    { c: [0, 1.44, -0.008], rx: 0.048, rz: 0.047, w: W('neck') },
    { c: [0, 1.52, 0.0], rx: 0.046, rz: 0.045, w: W('head', 'neck', 0.7) },
  ], 8, { reg: R_SKIN });
  // skull and face
  sg.loft(HEAD.map(([y, rx, rz, zo]) => ({ c: [0, y, zo], rx, rz, d: [0, 1, 0], w: H })), 12, { reg: R_SKIN, cap0: R_SKIN, cap1: R_SKIN });
  // nose: a little wedge
  {
    const top = [0, 1.612, 0.098], tip = [0, 1.585, 0.113], bl = [0.011, 1.576, 0.1], br = [-0.011, 1.576, 0.1];
    sg.hex('#f2e4dc');
    sg.panel([top, bl, tip], norm([0.6, 0.1, 0.8]), R_SKIN, H);
    sg.panel([top, tip, br], norm([-0.6, 0.1, 0.8]), R_SKIN, H);
    sg.hex('#d8c0b4');
    sg.panel([bl, br, tip], [0, -0.6, 0.8], R_SKIN, H);
    sg.white();
  }
  // eyes (whites, dark irises), brows in the hair colour, the mouth a darker skin tone
  for (const s of [1, -1]) {
    const a = s > 0 ? aAt(0.031 / 0.0765) : Math.PI - aAt(0.031 / 0.0765);
    sg.hex('#e8e4dc'); feature(sg, a, 1.614, 0.02, 0.009, 0.002, R_FIX, H);
    sg.hex('#1c1612'); feature(sg, a, 1.614, 0.009, 0.009, 0.0032, R_FIX, H);
    sg.white(); feature(sg, a, 1.633, 0.022, 0.0055, 0.003, R_HAIR, H, s * 0.12);
    // ears
    const ep = [0.077, 1.6, -0.004];
    const ez = [[0.075, 1.625, -0.012], [0.085, 1.612, -0.022], [0.084, 1.585, -0.016], [0.075, 1.575, -0.002]];
    sg.side = s;
    sg.hex('#e6d2c6'); sg.panel(ez, [1, 0, -0.2], R_SKIN, H, true); sg.white();
    sg.side = 1;
    void ep;
  }
  sg.hex('#b47670'); feature(sg, Math.PI / 2, 1.556, 0.03, 0.007, 0.0025, R_SKIN, H); sg.white();
  // hands: mittens with a thumb, palms toward the body
  both(sg, (q) => {
    q.loft([
      { c: [0.225, 0.855, -0.005], rx: 0.02, rz: 0.03, w: W('handL', 'loL', 0.6) },
      { c: [0.228, 0.8, -0.002], rx: 0.017, rz: 0.04, w: W('handL') },
      { c: [0.232, 0.735, 0.0], rx: 0.015, rz: 0.038, w: W('handL') },
      { c: [0.236, 0.675, 0.002], rx: 0.01, rz: 0.03, w: W('handL') },
    ], 8, { reg: R_SKIN, cap1: R_SKIN });
    q.loft([
      { c: [0.219, 0.82, 0.02], rx: 0.01, rz: 0.011, w: W('handL') },
      { c: [0.214, 0.78, 0.04], rx: 0.009, rz: 0.009, w: W('handL') },
      { c: [0.212, 0.755, 0.046], rx: 0.006, rz: 0.006, w: W('handL') },
    ], 6, { reg: R_SKIN, cap1: R_SKIN });
  });
  return sg.geometry();
}

// ---------------------------------------------------------------- hair
// A shell over the head from the crown down to cut(a) (a: angle, 0 = left, PI/2 = front),
// thickness t(a, y). Below the skull it hangs as a curtain (long hair), pushed back clear of the
// neck and shoulders.
function shell(sg, o) {
  const seg = o.seg || 16, rows = o.rows || 7, top = o.top || HEAD_TOP, reg = o.reg === undefined ? R_HAIR : o.reg, w = o.w || W('head');
  const m = sg.mark();
  const idx = [];
  for (let r = 0; r <= rows; r++) {
    const row = [];
    for (let j = 0; j <= seg; j++) {
      const a = (j % seg) / seg * TAU + Math.PI / 2;
      const cut = o.cut(a);
      const k = Math.pow(r / rows, o.pow || 1);
      const y = top - k * (top - cut);
      const t = o.t(a, y);
      let p, n;
      if (y >= 1.52) {
        const b = headPt(a, y); n = headN(b);
        p = add(b, mul(n, t + 0.003));
      } else {
        const b = headPt(a, 1.555), ff = fromFront(a);
        n = norm([Math.cos(a), 0, Math.sin(a)]);
        p = add(b, mul(n, t + 0.003));
        p[1] = y;
        // flare out a little and fall behind the shoulders
        const below = 1.52 - y;
        p[0] *= 1 + below * 0.25;
        if (ff > 1.6) p[2] = Math.min(p[2], 0.012 - 0.088 - t - sstep(1.48, 1.36, y) * 0.05);
        p[2] -= below * 0.05;
      }
      row.push(sg.v(p, n, reg, w));
    }
    idx.push(row);
  }
  for (let r = 0; r < rows; r++) for (let j = 0; j < seg; j++) sg.quad(idx[r][j], idx[r][j + 1], idx[r + 1][j + 1], idx[r + 1][j]);
  if (o.two !== false) sg.backFrom(m);
}
// hairline helpers: a smooth cut from the front (f) over the sides (s) to the back (b)
const cutFSB = (f, s, b, fw = 0.75, sw = 1.55) => (a) => {
  const ff = fromFront(a);
  if (ff < fw) return f;
  if (ff < sw) return f + (s - f) * sstep(fw, sw, ff);
  return s + (b - s) * sstep(sw, Math.PI, ff);
};
const noise3 = (a, y) => Math.sin(a * 5.1 + y * 37) * 0.5 + Math.sin(a * 9.3 - y * 61) * 0.3 + Math.sin(a * 2.3 + y * 17) * 0.2;
function tube(sg, pts, rs, w, reg = R_HAIR, seg = 6, cap = true) {
  sg.loft(pts.map((c, i) => ({ c, rx: rs[i], rz: rs[i], w: Array.isArray(w[0]) ? w[i] : w })), seg, { reg, cap1: cap ? reg : undefined, e1: [1, 0, 0], front: [0, 0, -1] });
}
const HAIR = {
  buzz: (sg) => shell(sg, { cut: cutFSB(1.672, 1.605, 1.535), t: () => 0.004 }),
  recede: (sg) => shell(sg, { cut: cutFSB(1.70, 1.6, 1.53, 0.5), t: () => 0.004 }),
  crop: (sg) => shell(sg, { cut: cutFSB(1.652, 1.6, 1.52), t: (a, y) => 0.012 + 0.008 * sstep(1.62, 1.7, y) }),
  twoblock: (sg) => shell(sg, { cut: cutFSB(1.64, 1.6, 1.53), t: (a, y) => 0.005 + 0.024 * sstep(1.645, 1.675, y) + (fromFront(a) < 0.6 ? 0.006 : 0) }),
  perm: (sg) => shell(sg, { seg: 18, rows: 8, cut: cutFSB(1.645, 1.565, 1.5), t: (a, y) => 0.028 + 0.009 * noise3(a, y) }),
  sidepart: (sg) => shell(sg, { cut: (a) => cutFSB(1.655, 1.595, 1.52)(a) - (Math.cos(a) > 0.3 && fromFront(a) < 0.9 ? 0.012 : 0), t: (a, y) => 0.016 + 0.008 * sstep(1.65, 1.72, y) * (Math.cos(a) < 0 ? 1.4 : 0.6) }),
  wolf: (sg) => shell(sg, { seg: 18, rows: 8, cut: cutFSB(1.64, 1.55, 1.39, 0.75, 1.9), t: (a, y) => 0.022 + 0.006 * noise3(a, y) }),
  bob: (sg) => shell(sg, { seg: 18, rows: 8, cut: cutFSB(1.632, 1.515, 1.49, 0.7, 1.2), t: (a, y) => 0.02 + 0.006 * sstep(1.6, 1.53, y) }),
  long: (sg) => shell(sg, { seg: 18, rows: 9, cut: (a) => { const ff = fromFront(a); return ff < 0.7 ? 1.632 : ff < 1.25 ? 1.632 + (1.47 - 1.632) * sstep(0.7, 1.25, ff) : ff < 2.1 ? 1.47 + (1.42 - 1.47) * sstep(1.25, 2.1, ff) : 1.42 + (1.24 - 1.42) * sstep(2.1, 2.6, ff); }, t: (a, y) => 0.02 + 0.004 * noise3(a, y) }),
  hime: (sg) => shell(sg, { seg: 18, rows: 9, cut: (a) => { const ff = fromFront(a); return ff < 0.68 ? 1.628 : ff < 0.82 ? 1.628 + (1.47 - 1.628) * sstep(0.68, 0.82, ff) : ff < 2.1 ? 1.47 - 0.03 * sstep(1.2, 2.1, ff) : 1.44 + (1.22 - 1.44) * sstep(2.1, 2.6, ff); }, t: () => 0.018 }),
  pony: (sg) => {
    shell(sg, { cut: cutFSB(1.66, 1.585, 1.53), t: () => 0.01 });
    tube(sg, [[0, 1.63, -0.11], [0, 1.6, -0.135], [0, 1.52, -0.15], [0, 1.43, -0.155], [0, 1.38, -0.15]], [0.026, 0.03, 0.026, 0.018, 0.008], W('head'));
  },
  bun: (sg) => {
    shell(sg, { cut: cutFSB(1.66, 1.585, 1.53), t: () => 0.01 });
    sg.loft([[1.68, 0.01], [1.69, 0.035], [1.715, 0.046], [1.745, 0.04], [1.765, 0.022], [1.772, 0.005]].map(([y, r]) => ({ c: [0, y, -0.065 + (y - 1.68) * 0.4], rx: r, rz: r, w: W('head'), d: [0, 1, 0] })), 8, { reg: R_HAIR, cap1: R_HAIR });
  },
  twin: (sg) => {
    shell(sg, { cut: cutFSB(1.645, 1.58, 1.53), t: () => 0.011 });
    both(sg, (q) => tube(q, [[0.07, 1.66, -0.07], [0.092, 1.63, -0.085], [0.1, 1.55, -0.095], [0.104, 1.46, -0.09], [0.1, 1.38, -0.085]], [0.02, 0.026, 0.023, 0.017, 0.007], W('head')));
  },
};

// ---------------------------------------------------------------- hats
function brim(sg, a0, a1, y, r0, r1, drop, reg, seg = 10) {
  const m = sg.mark(), w = W('head');
  const row = (r, dy) => {
    const out = [];
    for (let j = 0; j <= seg; j++) {
      const a = a0 + (a1 - a0) * j / seg, b = headPt(a, y);
      const dir = norm([Math.cos(a), 0, Math.sin(a) * 1.15]);
      out.push(sg.v([b[0] + dir[0] * r, y - dy, b[2] + dir[2] * r], [0, 1, 0], reg, w));
    }
    return out;
  };
  const A = row(r0, 0), B = row(r1, drop);
  for (let j = 0; j < seg; j++) sg.quad(A[j], A[j + 1], B[j + 1], B[j]);
  sg.backFrom(m);
}
const HATS = {
  cap: (sg) => { shell(sg, { cut: cutFSB(1.64, 1.615, 1.6), t: (a, y) => 0.03 + 0.004 * sstep(1.66, 1.72, y), reg: R_A }); brim(sg, Math.PI / 2 - 0.95, Math.PI / 2 + 0.95, 1.643, 0.028, 0.1, 0.012, R_B); },
  capback: (sg) => { shell(sg, { cut: cutFSB(1.65, 1.615, 1.605), t: () => 0.031, reg: R_A }); brim(sg, -Math.PI / 2 - 0.85, -Math.PI / 2 + 0.85, 1.61, 0.028, 0.085, -0.008, R_B); },
  beanie: (sg) => {
    shell(sg, { seg: 16, cut: cutFSB(1.638, 1.615, 1.575), t: (a, y) => 0.03 + 0.018 * sstep(1.68, 1.75, y), reg: R_A, top: 1.745 });
    shell(sg, { seg: 16, rows: 1, cut: cutFSB(1.636, 1.613, 1.573), top: 1.668, t: () => 0.036, reg: R_B, two: false });
  },
  bucket: (sg) => { shell(sg, { cut: () => 1.632, t: (a, y) => 0.032 + 0.01 * sstep(1.7, 1.73, y), reg: R_A }); brim(sg, 0, TAU, 1.632, 0.03, 0.085, 0.04, R_A, 18); },
  beret: (sg) => {
    shell(sg, { cut: cutFSB(1.668, 1.65, 1.63), t: () => 0.026, reg: R_A });
    sg.loft([[1.7, 0.09, 0.105], [1.73, 0.11, 0.12], [1.748, 0.08, 0.095], [1.754, 0.01, 0.01]].map(([y, rx, rz]) => ({ c: [0.015, y, -0.015], rx, rz, w: W('head'), d: [0.15, 1, 0] })), 12, { reg: R_A });
  },
  helmet: (sg) => { shell(sg, { cut: cutFSB(1.65, 1.62, 1.6), t: (a, y) => 0.042, reg: R_A, top: 1.75 }); brim(sg, 0, TAU, 1.62, 0.045, 0.065, 0.008, R_A, 18); },
};

// ---------------------------------------------------------------- tops
// the torso of a fitted body: [y, rx, rz, z offset]
const TORSO = [[0.86, 0.15, 0.1, -0.005], [0.95, 0.146, 0.098, 0], [1.04, 0.135, 0.092, 0.004], [1.13, 0.143, 0.097, 0.008], [1.22, 0.155, 0.105, 0.01],
  [1.3, 0.16, 0.103, 0.005], [1.36, 0.15, 0.092, -0.002], [1.4, 0.115, 0.075, -0.008], [1.43, 0.066, 0.058, -0.008]];
function torsoW(y) {
  if (y <= 0.97) return W('hips');
  if (y < 1.12) return W('spine', 'hips', (y - 0.97) / 0.15);
  if (y < 1.26) return W('chest', 'spine', (y - 1.12) / 0.14);
  return W('chest');
}
// below the hips (long tops, coats): the hem follows the thigh on its side
const skirtW = (y, top, hem, k) => (a) => {
  const t = clamp((top - y) / Math.max(0.05, top - hem), 0, 1) * k * (0.45 + 0.55 * Math.abs(Math.cos(a)));
  return Math.cos(a) >= 0 ? [BI.hips, BI.thL, 1 - t] : [BI.hips, BI.thR, 1 - t];
};
// the arm, shoulder to wrist: [x, y, z, r]
const ARM = [[0.158, 1.435, -0.01, 0.03], [0.177, 1.378, -0.01, 0.057], [0.19, 1.25, -0.012, 0.05], [0.205, 1.105, -0.015, 0.044], [0.215, 0.975, -0.012, 0.039], [0.224, 0.862, -0.006, 0.033]];
const ARM_W = [W('chest', 'upL', 0.5), W('upL', 'chest', 0.85), W('upL'), W('upL', 'loL', 0.5), W('loL'), W('loL', 'handL', 0.9)];
function armAt(y) {
  for (let i = 1; i < ARM.length - 1; i++) {
    const a = ARM[i], b = ARM[i + 1];
    if (y >= b[1]) { const t = (a[1] - y) / (a[1] - b[1]); return { p: lerp3(a, b, t), r: a[3] + (b[3] - a[3]) * t, i, t }; }
  }
  const e = ARM[ARM.length - 1]; return { p: [e[0], e[1], e[2]], r: e[3], i: ARM.length - 2, t: 1 };
}
const blendW = (a, b, t) => (t < 0.5 ? a : b);

// o: fit, g (fabric offset), hem, sleeve ('none' | 'short' | 'long' | 'three'), sw (sleeve
// width), open (front shows colour C), collar ('crew' | 'shirt' | 'hood' | 'lapel' | 'high' | 'v'),
// rib (cuffs and hem in colour B), pocket, drop (dropped shoulders), quilt
function buildTop(o) {
  const sg = new SG();
  const fit = o.fit || 1, g = o.g || 0.008, hem = o.hem || 0.86, sw = o.sw || 1;
  const open = o.open || 0;
  // torso rings from the hem up
  const prof = [];
  if (hem < 0.86) {
    const flare = o.flare || 0.02;
    const n = Math.max(1, Math.ceil((0.86 - hem) / 0.12));
    for (let i = 0; i < n; i++) {
      const y = hem + (0.86 - hem) * i / n, k = (0.86 - y) / (0.86 - hem || 1);
      prof.push([y, 0.15 + flare * k + 0.006, 0.1 + flare * k * 1.2 + 0.012, -0.008 - 0.012 * k]);
    }
  }
  for (const p of TORSO) if (p[0] >= hem - 1e-6) prof.push(p);
  if (prof[0][0] > hem + 1e-6) {
    const a = TORSO.find((p) => p[0] >= hem), i = TORSO.indexOf(a), b = TORSO[Math.max(0, i - 1)], t = (hem - b[0]) / ((a[0] - b[0]) || 1);
    prof.unshift([hem, b[1] + (a[1] - b[1]) * t, b[2] + (a[2] - b[2]) * t, b[3] + (a[3] - b[3]) * t]);
  }
  const boxy = o.boxy || 0;
  const rings = prof.map(([y, rx, rz, zo], i) => {
    const top = y > 1.39;
    const bx = boxy && !top ? Math.max(rx, 0.152) : rx, bz = boxy && !top ? Math.max(rz, 0.1) : rz;
    const sc = top ? 1 + (fit - 1) * 0.35 : fit;
    const w = y < 0.86 ? skirtW(y, 0.9, hem, 0.7) : torsoW(y);
    return { c: [0, y, zo], rx: bx * sc + g, rz: bz * sc + g, w, d: [0, 1, 0], m: o.quilt && i % 2 === 0 ? () => 1.035 : null };
  });
  if (o.collar === 'high') rings.push({ c: [0, 1.5, -0.006], rx: 0.058 + g, rz: 0.056 + g, w: W('neck'), d: [0, 1, 0] });
  const lastY = rings[rings.length - 1].c[1];
  const reg = (i, a) => {
    const y = (rings[i].c[1] + rings[i + 1].c[1]) / 2, ff = fromFront(a);
    if (open && ff < open && y < 1.39) return R_C;
    if (o.collar === 'v' && ff < 0.42 && y > 1.27) return R_SKIN;
    if (o.rib && i === 0) return R_B;
    if (o.collar === 'high' && y > 1.43) return o.ribNeck ? R_B : R_A;
    return R_A;
  };
  sg.loft(rings, 16, { reg, cap1: lastY > 1.45 ? R_A : (o.open ? R_C : R_A) });
  // open front: lapels / plackets in A on each side of the opening
  if (open) {
    for (const s of [1, -1]) {
      const a = Math.PI / 2 - s * open;
      const p0 = headPt(a, 1.55);
      void p0;
      const r = rings.find((q) => q.c[1] >= 1.22) || rings[rings.length - 2];
      const x = Math.cos(a) * (r.rx + 0.004), z = r.c[2] + Math.sin(a) * (r.rz + 0.004);
      if (o.collar === 'lapel') {
        // a lapel: a narrow triangle folded back from the collar to the chest
        const top = [s * 0.07, 1.425, 0.06 + g], mid = [x + s * 0.035, 1.3, z + 0.004], low = [x, 1.16, z + 0.002];
        sg.panel([top, mid, low], [0, 0.1, 1], R_A, W('chest'), true);
      }
    }
  }
  // collars
  if (o.collar === 'shirt' || o.collar === 'lapel') {
    for (const s of [1, -1]) {
      const pts = [[s * 0.012, 1.425, 0.068 + g], [s * 0.066, 1.452, 0.03 + g], [s * 0.078, 1.418, 0.04 + g], [s * 0.04, 1.385, 0.078 + g]];
      sg.panel(pts, norm([s * 0.3, 0.4, 1]), o.collar === 'lapel' ? R_A : (o.collarB ? R_B : R_A), W('chest'), true);
    }
    sg.loft([{ c: [0, 1.41, -0.012], rx: 0.07 + g, rz: 0.064 + g, w: W('chest', 'neck', 0.6) }, { c: [0, 1.455, -0.016], rx: 0.062 + g, rz: 0.058 + g, w: W('neck', 'chest', 0.7) }], 12, { reg: (i, a) => (fromFront(a) < 0.5 ? -1 : o.collar === 'lapel' ? R_A : (o.collarB ? R_B : R_A)) });
  }
  if (o.collar === 'hood') {
    // the hood bunched behind the neck
    const pts = [], rs = [];
    for (let k = 0; k <= 8; k++) {
      const a = -0.25 + (Math.PI + 0.5) * k / 8;
      pts.push([Math.cos(a) * 0.105, 1.435 + 0.02 * Math.sin(a * 1.0 + 0.3) * -1 + (fromFront(a) > 2.2 ? 0.035 : 0.01), -0.02 - Math.sin(a) * 0.09 - 0.01]);
      rs.push(0.03 + 0.016 * Math.sin(Math.PI * k / 8));
    }
    sg.loft(pts.map((c, i) => ({ c, rx: rs[i], rz: rs[i] * 1.2, w: W('chest', 'neck', 0.8) })), 7, { reg: R_A, cap0: R_A, cap1: R_A, e1: [0, 1, 0], front: [0, 0, -1] });
    // drawstrings
    sg.hex('#e8e6e0');
    for (const s of [1, -1]) sg.box([s * 0.035, 1.33, 0.095 + g], [0.004, 0.06, 0.004], R_FIX, W('chest'));
    sg.white();
  }
  if (o.pocket) {
    sg.hex('#d8d8d8');
    sg.box([0, 1.0, 0.098 * fit + g + 0.006], [0.1, 0.055, 0.006], R_A, torsoW(1.0));
    sg.white();
  }
  if (o.zip) { sg.hex('#bdbdbd'); sg.box([0, (Math.max(hem, 0.86) + 1.42) / 2, (0.1 * fit + g) + 0.004], [0.004, (1.42 - Math.max(hem, 0.86)) / 2, 0.003], R_FIX, W('spine')); sg.white(); }
  // sleeves
  both(sg, (q) => {
    if (o.sleeve === 'none') {
      // a bare arm
      q.loft(ARM.map(([x, y, z, r], i) => ({ c: [x, y, z], rx: r * 0.82, rz: r * 0.82, w: ARM_W[i] })).slice(1), 10, { reg: R_SKIN, cap0: R_SKIN });
      return;
    }
    const drop = o.drop ? 0.05 : 0;
    const end = o.sleeve === 'short' ? 1.19 : o.sleeve === 'three' ? 1.0 : 0.868;
    const rr = [];
    for (let i = 0; i < ARM.length; i++) {
      const [x, y, z, r] = ARM[i];
      if (y < end) break;
      const k = i === 0 ? 1 : sw;
      rr.push({ c: [x + (i === 1 ? drop * 0.4 : 0), y - (i === 1 ? drop : 0), z], rx: r * k * (i === 0 ? 1 + (fit - 1) * 0.5 : 1) + g, rz: r * k + g, w: ARM_W[i] });
    }
    const e = armAt(end);
    const er = e.r * (sw > 1.2 ? sw * 0.94 : sw) + g;
    rr.push({ c: e.p, rx: er, rz: er, w: blendW(ARM_W[e.i], ARM_W[e.i + 1], e.t) });
    q.loft(rr, 12, { reg: (i) => (o.rib && i === rr.length - 2 && o.sleeve === 'long' ? R_B : R_A) });
    // the cuff's inner rim
    const inner = o.sleeve === 'long' ? e.r * 0.85 : e.r * 0.82;
    q.loft([{ c: e.p, rx: er, rz: er, w: rr[rr.length - 1].w, d: [0, -1, 0] }, { c: add(e.p, [0, 0.004, 0]), rx: inner, rz: inner, w: rr[rr.length - 1].w, d: [0, -1, 0] }], 12, { reg: o.rib && o.sleeve === 'long' ? R_B : R_A });
    if (o.sleeve !== 'long') {
      // the bare forearm below the sleeve
      const arm = [{ c: add(e.p, [0, 0.04, 0]), rx: e.r * 0.85, rz: e.r * 0.85, w: rr[rr.length - 1].w }];
      for (let i = e.i + 1; i < ARM.length; i++) { const [x, y, z, r] = ARM[i]; arm.push({ c: [x, y, z], rx: r * 0.82, rz: r * 0.82, w: ARM_W[i] }); }
      q.loft(arm, 10, { reg: R_SKIN });
    }
  });
  return sg.geometry();
}

// ---------------------------------------------------------------- bottoms
const LEG = [[0.088, 0.9, 0.0, 0.085], [0.09, 0.78, 0.004, 0.079], [0.092, 0.66, 0.006, 0.071], [0.094, 0.56, 0.006, 0.062], [0.095, 0.48, 0.006, 0.056],
  [0.097, 0.36, -0.004, 0.054], [0.098, 0.22, -0.008, 0.045], [0.1, 0.11, -0.01, 0.04]];
const LEG_W = [W('hips', 'thL', 0.5), W('thL'), W('thL'), W('thL'), W('thL', 'shL', 0.5), W('shL'), W('shL'), W('shL')];
function legAt(y) {
  for (let i = 0; i < LEG.length - 1; i++) {
    const a = LEG[i], b = LEG[i + 1];
    if (y >= b[1]) { const t = (a[1] - y) / (a[1] - b[1]); return { p: lerp3(a, b, t), r: a[3] + (b[3] - a[3]) * t, i, t }; }
  }
  const e = LEG[LEG.length - 1]; return { p: [e[0], y, e[2]], r: e[3], i: LEG.length - 2, t: 1 };
}
// o: type ('pants' | 'shorts' | 'skirt'), wid (width below the knee), slim, end (hem height), g,
// cargo, cuff, belt, skirt: { hem, flare }, pleats
// a ring of a bottom at or above a top's hem, kept inside the tightest top there
function underTop(r) {
  const y = r.c[1];
  if (y < 0.885) return r;
  const T = torsoAt(y, { fit: 1, g: 0.0045, boxy: 0 });
  return { ...r, rx: Math.min(r.rx, T.RX), rz: Math.min(r.rz, T.RZ), c: [r.c[0], y, T.zo + (r.c[2] - T.zo) * 0.3] };
}
function buildBottom(o) {
  const sg = new SG();
  const g = o.g || 0.008, wid = o.wid || 1, slim = o.slim || 1;
  // pelvis (above the hem of a top it stays inside the tightest top, so none pokes through)
  sg.loft([
    { c: [0, 0.8, -0.01], rx: 0.11 + g, rz: 0.075 + g, w: W('hips') },
    { c: [0, 0.84, -0.01], rx: 0.146 * slim + g, rz: 0.096 + g, w: W('hips') },
    { c: [0, 0.9, -0.006], rx: 0.155 * slim + g, rz: 0.104 + g, w: W('hips') },
    { c: [0, 0.96, 0], rx: 0.152 * slim + g, rz: 0.102 + g, w: W('hips') },
    { c: [0, 1.0, 0.003], rx: 0.143 + g, rz: 0.096 + g, w: W('hips', 'spine', 0.75) },
    { c: [0, 1.03, 0.004], rx: 0.139 + g, rz: 0.093 + g, w: W('hips', 'spine', 0.6) },
  ].map(underTop), 16, { reg: (i) => (o.belt && i === 4 ? R_B : R_A), cap0: R_A, cap1: R_A, d: [0, 1, 0] });
  const legEnd = o.type === 'pants' ? (o.end || 0.075) : o.type === 'shorts' ? (o.end || 0.56) : 0.1;
  both(sg, (q) => {
    if (o.type !== 'skirt') {
      const rr = [];
      for (let i = 0; i < LEG.length; i++) {
        const [x, y, z, r] = LEG[i];
        if (y < legEnd + 0.01) break;
        const below = clamp((0.56 - y) / 0.45, 0, 1);
        const k = (i < 4 ? slim : 1) * (1 + (wid - 1) * (0.35 + 0.65 * below)) * (o.type === 'shorts' && i > 1 ? 1.15 : 1);
        let R = r * k + g, X = x;
        // the top of the leg at the hip stays inside the tightest top too
        if (y >= 0.885) { const T = torsoAt(y, { fit: 1, g: 0.0045, boxy: 0 }); R = Math.min(R, Math.max(0.068, T.RX - x), T.RZ - 0.004); X = Math.min(x, T.RX - R); }
        rr.push({ c: [X, y, z], rx: R, rz: R, w: LEG_W[i] });
      }
      const e = legAt(legEnd);
      const below = clamp((0.56 - legEnd) / 0.45, 0, 1);
      const ke = (1 + (wid - 1) * (0.35 + 0.65 * below)) * (o.type === 'shorts' ? 1.15 : 1);
      rr.push({ c: e.p, rx: e.r * ke + g, rz: e.r * ke + g, w: LEG_W[Math.min(LEG.length - 1, e.i + (e.t > 0.5 ? 1 : 0))] });
      q.loft(rr, 12, { reg: (i) => (o.cuff && i === rr.length - 2 ? R_B : R_A) });
      // hem rim
      const re = rr[rr.length - 1];
      q.loft([{ c: re.c, rx: re.rx, rz: re.rz, w: re.w, d: [0, -1, 0] }, { c: add(re.c, [0, 0.004, 0]), rx: e.r * 0.8, rz: e.r * 0.8, w: re.w, d: [0, -1, 0] }], 12, { reg: o.cuff ? R_B : R_A });
      if (o.cargo) {
        q.hex('#d4d4d4');
        q.box([LEG[2][0] + LEG[2][3] * wid * 0.9 + g, 0.64, 0.01], [0.016, 0.07, 0.06], R_A, W('thL'));
        q.white();
      }
    }
    if (o.type !== 'pants') {
      // bare legs (or tights) under shorts and skirts
      const top = o.type === 'shorts' ? legEnd + 0.04 : 0.86;
      const rr = [];
      const e = legAt(top);
      rr.push({ c: e.p, rx: e.r * 0.9, rz: e.r * 0.9, w: LEG_W[e.i] });
      for (let i = e.i + 1; i < LEG.length; i++) { const [x, y, z, r] = LEG[i]; rr.push({ c: [x, y, z], rx: r * 0.9, rz: r * 0.9, w: LEG_W[i] }); }
      rr.push({ c: [0.1, 0.075, -0.01], rx: 0.036, rz: 0.036, w: W('shL') });
      q.loft(rr, 10, { reg: R_C });
    }
  });
  if (o.type === 'skirt') {
    const S = o.skirt, n = Math.max(3, Math.ceil((1.0 - S.hem) / 0.09));
    const rings = [];
    for (let i = 0; i <= n; i++) {
      const y = 1.0 - (1.0 - S.hem) * i / n, k = i / n;
      const rx = 0.146 + g + S.flare * Math.pow(k, 0.8), rz = 0.098 + g + S.flare * 1.1 * Math.pow(k, 0.8);
      const r = underTop({ c: [0, y, -0.004 - 0.01 * k], rx, rz, w: i === 0 ? W('hips') : skirtW(y, 0.92, S.hem, S.follow || 0.55), d: [0, -1, 0], m: S.pleats && i > 0 ? (a) => 1 + 0.025 * k * Math.cos(a * S.pleats) : null });
      if (y >= 0.885 && r.m) r.m = null;
      rings.push(r);
    }
    sg.loft(rings, S.pleats ? 24 : 16, { reg: (i) => (o.belt && i === 0 ? R_B : R_A) });
    const last = rings[rings.length - 1];
    sg.loft([{ ...last, d: [0, -1, 0] }, { ...last, c: add(last.c, [0, 0.006, 0]), rx: last.rx - 0.01, rz: last.rz - 0.01, m: null }], 16, { reg: R_A });
  }
  return sg.geometry();
}

// ---------------------------------------------------------------- shoes
// o: sole, h (height scale), len, wid, shaft (top of a boot shaft), toe (pointed)
function buildShoe(o) {
  const sg = new SG();
  const s = o.sole || 0.025, hk = o.h || 1, wk = o.wid || 1, lk = o.len || 1;
  const prof = [[-0.075, 0.033, 0.075], [-0.045, 0.039, 0.1], [0.0, 0.042, 0.095], [0.05, 0.045, 0.078], [0.1, 0.047, 0.06], [0.15, 0.042, 0.046], [0.185, 0.03, 0.036], [0.198, 0.016, 0.026]];
  both(sg, (q) => {
    const sec = (z, w, h) => {
      w *= wk; h = s + (h - 0.025) * hk;
      return [[-w, 0], [w, 0], [w, s], [w * 0.97, s + (h - s) * 0.55], [w * 0.62, h], [-w * 0.62, h], [-w * 0.97, s + (h - s) * 0.55], [-w, s]];
    };
    const P = prof.map(([z, w, h]) => sec(z, w, h).map(([x, y]) => [0.1 + x, y, -0.005 + z * lk]));
    const regs = [R_B, R_B, R_A, R_A, R_A, R_A, R_A, R_B];   // faces from point k to k + 1
    const ftW = (z) => (z < -0.02 ? W('ftL', 'shL', 0.85) : W('ftL'));
    for (let i = 0; i < P.length - 1; i++) {
      for (let k = 0; k < 8; k++) {
        const k1 = (k + 1) % 8, reg = k === 0 ? R_B : regs[k];
        const a = P[i][k], b = P[i][k1], c = P[i + 1][k1], d = P[i + 1][k];
        const mid = [0.1, (s + 0.04) / 2, (a[2] + c[2]) / 2];
        const n = norm(sub(add(add(a, b), add(c, d)).map((v) => v / 4), mid));
        const vs = [a, b, c, d].map((p) => q.v(p, n, reg, ftW(p[2])));
        q.quad(vs[0], vs[1], vs[2], vs[3]);
      }
    }
    // end caps (heel and toe)
    for (const [i, dir] of [[0, -1], [P.length - 1, 1]]) {
      const c = [0.1, s * 0.6, P[i][0][2]];
      const n = [0, 0, dir];
      const cv = q.v(c, n, R_A, ftW(c[2]));
      const vs = P[i].map((p, k) => q.v(p, n, k < 2 ? R_B : R_A, ftW(p[2])));
      for (let k = 0; k < 8; k++) q.tri(cv, vs[k], vs[(k + 1) % 8]);
    }
    if (o.shaft) {
      q.loft([{ c: [0.1, 0.07, -0.012], rx: 0.05 * wk, rz: 0.058, w: W('ftL', 'shL', 0.5) }, { c: [0.1, (0.07 + o.shaft) / 2, -0.01], rx: 0.052 * wk, rz: 0.056, w: W('shL') }, { c: [0.1, o.shaft, -0.008], rx: 0.055 * wk, rz: 0.058, w: W('shL') }], 10, { reg: R_A });
      q.loft([{ c: [0.1, o.shaft, -0.008], rx: 0.055 * wk, rz: 0.058, w: W('shL'), d: [0, 1, 0] }, { c: [0.1, o.shaft - 0.004, -0.008], rx: 0.044, rz: 0.046, w: W('shL'), d: [0, 1, 0] }], 10, { reg: R_B });
    }
  });
  return sg.geometry();
}

// ---------------------------------------------------------------- bags
// Straps lie over the top the person wears: the bags with straps come in three sizes of top
// (BAG_ENV: fitted, a jacket or hoodie, oversized or padded), each strap following the outside
// of that top's torso, so none of it sinks into the cloth.
export const BAG_ENV = [{ fit: 1.06, g: 0.008, boxy: 0 }, { fit: 1.15, g: 0.022, boxy: 0 }, { fit: 1.3, g: 0.03, boxy: 1 }];
// the outside of a top's torso at height y: half widths and the front-back offset
export function torsoAt(y, env) {
  const T = TORSO;
  let a = T[T.length - 1], b = a, t = 0;
  if (y <= T[0][0]) { a = b = T[0]; }
  else for (let i = 0; i < T.length - 1; i++) if (y <= T[i + 1][0]) { a = T[i]; b = T[i + 1]; t = (y - a[0]) / (b[0] - a[0]); break; }
  let rx = a[1] + (b[1] - a[1]) * t, rz = a[2] + (b[2] - a[2]) * t;
  const zo = a[3] + (b[3] - a[3]) * t, top = y > 1.39;
  if (env.boxy && !top) { rx = Math.max(rx, 0.152); rz = Math.max(rz, 0.1); }
  const sc = top ? 1 + (env.fit - 1) * 0.35 : env.fit;
  return { RX: rx * sc + env.g, RZ: rz * sc + env.g, zo };
}
// the smallest strap size a top fits under
export function bagTier(top) {
  const o = TOPS[top];
  if (!o) return 0;
  const e = { fit: o.fit || 1, g: o.g || 0.008, boxy: o.boxy || 0 };
  for (let k = 0; k < BAG_ENV.length; k++) {
    let ok = true;
    for (const y of [1.0, 1.1, 1.2, 1.3, 1.36, 1.4]) {
      const A = torsoAt(y, e), B = torsoAt(y, BAG_ENV[k]);
      if (A.RX > B.RX + 1e-4 || A.RZ > B.RZ + 1e-4) { ok = false; break; }
    }
    if (ok) return k;
  }
  return BAG_ENV.length - 1;
}
// a strap over the top from p0 to p1 ([x, y]) on its front (side 1) or back (-1), lifted by off
function strap(sg, p0, p1, side, env, reg, wd = 0.017, off = 0.007) {
  const N = 10, dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1;
  const px = -dy / L * wd, py = dx / L * wd;
  const on = (x, y) => {
    const { RX, RZ, zo } = torsoAt(y, env), u = clamp(x / RX, -0.97, 0.97), c = Math.sqrt(1 - u * u);
    const n = norm([u / RX, 0, side * c / RZ]);
    return { p: [x + n[0] * off, y, zo + side * RZ * c + n[2] * off], n };
  };
  let prev = null;
  for (let i = 0; i <= N; i++) {
    const t = i / N, x = p0[0] + dx * t, y = p0[1] + dy * t;
    const vs = [-1, 1].map((k) => { const q = on(x + px * k, y + py * k); return sg.v(q.p, q.n, reg, torsoW(y + py * k)); });
    if (prev) sg.quad(prev[0], prev[1], vs[1], vs[0]);
    prev = vs;
  }
}
// the strap's way over the top of the shoulder at x, front to back
function over(sg, x, env, reg, wd = 0.017) {
  const y = 1.412, { RX, RZ, zo } = torsoAt(y, env), u = clamp(x / RX, -0.97, 0.97), c = Math.sqrt(1 - u * u);
  const zf = zo + RZ * c, zb = zo - RZ * c;
  sg.box([x, 1.422 + env.g * 0.8, (zf + zb) / 2], [wd, 0.008, (zf - zb) / 2 + 0.006], reg, W('chest', 'neck', 0.85));
}
function buildBag(kind, env = BAG_ENV[0]) {
  const sg = new SG();
  const C = W('chest');
  // how much further out this size of top is than a fitted one (at the chest and the hip)
  const T0 = torsoAt(1.2, BAG_ENV[0]), T1 = torsoAt(1.2, env), H0 = torsoAt(1.0, BAG_ENV[0]), H1 = torsoAt(1.0, env);
  const dzb = (T1.RZ - T1.zo) - (T0.RZ - T0.zo), dx = T1.RX - T0.RX, dzf = (H1.RZ + H1.zo) - (H0.RZ + H0.zo), dxh = H1.RX - H0.RX;
  if (kind === 'backpack') {
    sg.box([0, 1.2, -0.185 - dzb], [0.135, 0.17, 0.065], R_A, C);
    sg.box([0, 1.29, -0.253 - dzb], [0.12, 0.07, 0.006], R_B, C);
    sg.box([0, 1.11, -0.257 - dzb], [0.1, 0.05, 0.012], R_A, C);
    for (const s of [1, -1]) {
      strap(sg, [s * 0.075, 1.41], [s * 0.1, 1.15], 1, env, R_B, 0.02);
      strap(sg, [s * 0.075, 1.41], [s * 0.085, 1.3], -1, env, R_B, 0.02);
      over(sg, s * 0.075, env, R_B, 0.02);
    }
  } else if (kind === 'tote') {
    // on the right shoulder, hanging at the hip
    strap(sg, [-0.1, 1.41], [-0.17 - dx, 1.12], 1, env, R_B, 0.012);
    strap(sg, [-0.1, 1.41], [-0.17 - dx, 1.12], -1, env, R_B, 0.012);
    over(sg, -0.1, env, R_B, 0.014);
    sg.box([-0.235 - dxh, 0.98, -0.02], [0.03, 0.16, 0.15], R_A, W('hips', 'chest', 0.5));
  } else if (kind === 'sling') {
    // across the chest from the left shoulder to a pouch at the right front
    strap(sg, [0.085, 1.415], [-0.06, 1.12], 1, env, R_B);
    strap(sg, [0.085, 1.415], [-0.13, 1.1], -1, env, R_B);
    over(sg, 0.085, env, R_B);
    sg.box([-0.1, 1.08, 0.12 + dzf], [0.1, 0.05, 0.035], R_A, W('spine', 'chest', 0.5), { roll: 0.25 });
  } else if (kind === 'messenger') {
    // from the right shoulder across to a bag at the left hip, behind
    strap(sg, [-0.085, 1.415], [0.14, 1.04], 1, env, R_B, 0.019);
    strap(sg, [-0.085, 1.415], [0.12, 1.06], -1, env, R_B, 0.019);
    over(sg, -0.085, env, R_B, 0.019);
    sg.box([0.17 + dxh * 0.7, 0.98, -0.1 - dzb * 0.5], [0.045, 0.12, 0.15], R_A, W('hips', 'spine', 0.7), { yaw: 0.6 });
  } else if (kind === 'handbag' || kind === 'shopper') {
    // held in the right hand, hanging below it
    const big = kind === 'shopper';
    const H = W('handR');
    const x = -0.24, top = big ? 0.72 : 0.76;
    sg.box([x, top - (big ? 0.17 : 0.1), 0.0], [big ? 0.06 : 0.045, big ? 0.17 : 0.1, big ? 0.16 : 0.12], R_A, H);
    sg.box([x, top + 0.04, 0.05], [0.006, 0.05, 0.006], R_B, H);
    sg.box([x, top + 0.04, -0.05], [0.006, 0.05, 0.006], R_B, H);
    sg.box([x, top + 0.09, 0.0], [0.006, 0.006, 0.055], R_B, H);
  }
  return sg.geometry();
}

// ---------------------------------------------------------------- accessories
function buildAcc(kind) {
  const sg = new SG();
  const H = W('head');
  const eyeA = aAt(0.031 / 0.0765);
  if (kind === 'glasses' || kind === 'shades') {
    sg.hex(kind === 'shades' ? '#0e0e10' : '#1a1a1c');
    for (const s of [1, -1]) {
      const a = s > 0 ? eyeA : Math.PI - eyeA;
      if (kind === 'shades') { sg.hex('#101216'); feature(sg, a, 1.614, 0.036, 0.024, 0.013, R_FIX, H); }
      else {
        sg.hex('#1a1a1c');
        feature(sg, a, 1.627, 0.036, 0.004, 0.013, R_FIX, H);
        feature(sg, a, 1.601, 0.036, 0.004, 0.013, R_FIX, H);
        feature(sg, a + s * 0.2, 1.614, 0.004, 0.028, 0.013, R_FIX, H);
        feature(sg, a - s * 0.2, 1.614, 0.004, 0.028, 0.013, R_FIX, H);
      }
      // the arm back to the ear
      sg.side = s;
      sg.box([0.079, 1.62, 0.035], [0.003, 0.003, 0.05], R_FIX, H);
      sg.side = 1;
    }
    feature(sg, Math.PI / 2, 1.618, 0.014, 0.004, 0.012, R_FIX, H);
    sg.white();
  } else if (kind === 'mask') {
    // a pleated face mask over the nose and mouth, loops to the ears
    const m = sg.mark();
    const rows = [1.535, 1.56, 1.585, 1.605];
    const idx = rows.map((y) => {
      const out = [];
      for (let j = 0; j <= 8; j++) {
        const a = 0.42 + (Math.PI - 0.84) * j / 8, b = headPt(a, y), n = headN(b);
        out.push(sg.v(add(b, mul(n, 0.009 + (j > 2 && j < 6 && y > 1.57 ? 0.012 : 0.004))), n, R_A, H));
      }
      return out;
    });
    for (let r = 0; r < rows.length - 1; r++) for (let j = 0; j < 8; j++) sg.quad(idx[r][j], idx[r][j + 1], idx[r + 1][j + 1], idx[r + 1][j]);
    sg.backFrom(m);
    for (const s of [1, -1]) { sg.side = s; sg.box([0.077, 1.58, 0.02], [0.002, 0.002, 0.04], R_A, H); sg.side = 1; }
  } else if (kind === 'headphones') {
    const pts = [];
    for (let k = 0; k <= 8; k++) { const a = Math.PI * k / 8; pts.push([Math.cos(a) * 0.1, 1.6 + Math.sin(a) * 0.17, -0.01]); }
    sg.loft(pts.map((c) => ({ c, rx: 0.012, rz: 0.008, w: H })), 6, { reg: R_A, e1: [0, 0, 1], front: [0, 1, 0] });
    for (const s of [1, -1]) { sg.side = s; sg.loft([{ c: [0.08, 1.6, -0.008], rx: 0.034, rz: 0.04, w: H, d: [1, 0, 0] }, { c: [0.1, 1.6, -0.008], rx: 0.036, rz: 0.042, w: H, d: [1, 0, 0] }], 10, { reg: R_A, cap1: R_B, e1: [0, 1, 0] }); sg.side = 1; }
  } else if (kind === 'scarf') {
    const pts = [];
    for (let k = 0; k <= 12; k++) { const a = TAU * k / 12; pts.push([Math.cos(a) * 0.072, 1.42 + 0.01 * Math.sin(a), -0.008 + Math.sin(a) * 0.066]); }
    sg.loft(pts.map((c) => ({ c, rx: 0.026, rz: 0.03, w: W('neck', 'chest', 0.5) })), 6, { reg: R_A, e1: [0, 1, 0] });
    sg.box([0.045, 1.3, 0.105], [0.04, 0.1, 0.012], R_A, W('chest'), { roll: 0.05 });
  } else if (kind === 'chain') {
    sg.hex('#c9c6be');
    const pts = [];
    for (let k = 0; k <= 10; k++) { const a = 0.35 + (Math.PI - 0.7) * k / 10; pts.push([Math.cos(a) * 0.08, 1.38 - Math.sin(a) * 0.05, Math.sin(a) * 0.085 + 0.012]); }
    sg.loft(pts.map((c) => ({ c, rx: 0.004, rz: 0.004, w: W('chest') })), 4, { reg: R_FIX, e1: [0, 1, 0] });
    sg.white();
  }
  return sg.geometry();
}

// ---------------------------------------------------------------- hand-held things
function buildProp(kind) {
  const sg = new SG();
  if (kind === 'umbrella') {
    // held up in front of the right shoulder (the pose puts the hand on the shaft)
    const C = W('chest');
    const base = [-0.045, 1.04, 0.335], top = [-0.04, 2.1, 0.2];
    sg.hex('#2a2a2c');
    sg.loft([{ c: base, rx: 0.012, rz: 0.012, w: C }, { c: top, rx: 0.007, rz: 0.007, w: C }], 6, { reg: R_FIX });
    sg.white();
    const m = sg.mark();
    const ribs = 8, R = 0.5, apex = add(top, [0, 0.02, 0]);
    const ring = [], mid = [];
    for (let k = 0; k <= ribs; k++) {
      const a = TAU * k / ribs;
      ring.push([apex[0] + Math.cos(a) * R, apex[1] - 0.3, apex[2] + Math.sin(a) * R]);
      mid.push([apex[0] + Math.cos(a + Math.PI / ribs) * R * 0.55, apex[1] - 0.08, apex[2] + Math.sin(a + Math.PI / ribs) * R * 0.55]);
    }
    for (let k = 0; k < ribs; k++) {
      const n = norm(add(sub(mid[k], apex), [0, 0.6, 0]));
      const a = sg.v(apex, [0, 1, 0], R_A, C), b = sg.v(ring[k], n, R_A, C), c = sg.v(mid[k], n, R_A, C), d = sg.v(ring[k + 1], n, R_A, C);
      sg.tri(a, b, c); sg.tri(a, c, d); sg.tri(b, d, c);
    }
    sg.backFrom(m);
  } else if (kind === 'phone') {
    const H = W('handR');
    sg.hex('#202024');
    sg.box([-0.235, 0.705, 0.03], [0.006, 0.07, 0.036], R_FIX, H);
    // the lit screen on the side facing the person's face in the phone pose
    sg.hex('#9ec4e8'); sg.emis = 1.1; sg.flags = 4;
    sg.panel([[-0.2275, 0.645, 0.0], [-0.2275, 0.645, 0.06], [-0.2275, 0.765, 0.06], [-0.2275, 0.765, 0.0]], [1, 0, 0], R_FIX, H);
    sg.emis = 0; sg.flags = 0; sg.white();
  } else if (kind === 'skate') {
    // carried by a truck at the right hand, the deck hanging along the leg
    const H = W('handR');
    sg.box([-0.26, 0.42, 0.0], [0.006, 0.4, 0.1], R_A, H);
    sg.box([-0.252, 0.42, 0.0], [0.002, 0.39, 0.095], R_B, H);
    sg.hex('#d8d2c4');
    for (const y of [0.7, 0.14]) for (const z of [0.07, -0.07]) sg.box([-0.29, y, z], [0.02, 0.025, 0.025], R_FIX, H);
    sg.white();
  }
  return sg.geometry();
}

// ---------------------------------------------------------------- the catalogue
// slot: which part of the outfit it is; cast: draws into the shadow map; far: kept for distant
// people (the small things are left off them)
export const TOPS = {
  tee: { fit: 1.04, sleeve: 'short', collar: 'crew' },
  teebig: { fit: 1.22, boxy: 1, hem: 0.78, sleeve: 'short', sw: 1.35, drop: 1, collar: 'crew' },
  longtee: { fit: 1.05, sleeve: 'long', collar: 'crew' },
  shirt: { fit: 1.06, sleeve: 'long', collar: 'shirt', hem: 0.84 },
  shirts: { fit: 1.1, boxy: 1, sleeve: 'short', sw: 1.2, collar: 'shirt', hem: 0.83 },
  hoodie: { fit: 1.12, g: 0.014, sleeve: 'long', sw: 1.12, collar: 'hood', pocket: 1, rib: 1 },
  hoodiebig: { fit: 1.28, boxy: 1, g: 0.016, hem: 0.76, sleeve: 'long', sw: 1.4, drop: 1, collar: 'hood', pocket: 1, rib: 1 },
  sweat: { fit: 1.1, g: 0.012, sleeve: 'long', sw: 1.1, collar: 'crew', rib: 1 },
  knit: { fit: 1.1, g: 0.014, sleeve: 'long', sw: 1.12, collar: 'high', rib: 1 },
  tank: { fit: 1.0, sleeve: 'none', collar: 'v' },
  jacket: { fit: 1.14, g: 0.02, sleeve: 'long', sw: 1.15, open: 0.3, collar: 'shirt', hem: 0.84 },
  bomber: { fit: 1.2, g: 0.024, sleeve: 'long', sw: 1.25, collar: 'high', ribNeck: 1, rib: 1, zip: 1, hem: 0.9 },
  blazer: { fit: 1.1, g: 0.018, sleeve: 'long', sw: 1.08, open: 0.36, collar: 'lapel', hem: 0.76 },
  coat: { fit: 1.14, g: 0.024, sleeve: 'long', sw: 1.15, open: 0.24, collar: 'lapel', hem: 0.5, flare: 0.07 },
  puffer: { fit: 1.3, g: 0.03, sleeve: 'long', sw: 1.4, collar: 'high', quilt: 1, zip: 1, hem: 0.82 },
  tracktop: { fit: 1.12, g: 0.012, sleeve: 'long', sw: 1.12, collar: 'high', ribNeck: 1, rib: 1, zip: 1 },
  cardigan: { fit: 1.1, g: 0.014, sleeve: 'long', sw: 1.12, open: 0.32, collar: 'v', rib: 1, hem: 0.82 },
};
const BOTTOMS = {
  slim: { type: 'pants', slim: 0.98, wid: 0.88 },
  straight: { type: 'pants', wid: 1.06 },
  slacks: { type: 'pants', wid: 1.08, belt: 1, end: 0.08 },
  wide: { type: 'pants', wid: 1.55, slim: 1.04, g: 0.012 },
  cargo: { type: 'pants', wid: 1.32, slim: 1.04, cargo: 1, g: 0.012 },
  track: { type: 'pants', wid: 1.1, cuff: 1 },
  cropped: { type: 'pants', wid: 1.2, end: 0.2 },
  shorts: { type: 'shorts', wid: 1.1, end: 0.56 },
  shortswide: { type: 'shorts', wid: 1.3, end: 0.44, g: 0.012 },
  skirtmini: { type: 'skirt', skirt: { hem: 0.72, flare: 0.05, follow: 0.4 } },
  skirtpleat: { type: 'skirt', skirt: { hem: 0.55, flare: 0.09, pleats: 14, follow: 0.55 } },
  skirtmidi: { type: 'skirt', skirt: { hem: 0.4, flare: 0.1, follow: 0.62 } },
  skirtlong: { type: 'skirt', skirt: { hem: 0.14, flare: 0.17, follow: 0.7 } },
};
const SHOES = {
  sneaker: { sole: 0.025 },
  chunky: { sole: 0.048, h: 1.1, wid: 1.12, len: 1.06 },
  hightop: { sole: 0.028, wid: 1.04, shaft: 0.17 },
  boot: { sole: 0.035, wid: 1.06, shaft: 0.26, h: 1.05 },
  loafer: { sole: 0.016, h: 0.72, wid: 0.92 },
};

export function buildCatalogue() {
  const list = [];
  const add2 = (name, slot, geom, cast, far = true) => list.push({ name, slot, geom, cast, far, id: list.length });
  add2('body', 'body', buildBody(), true);
  for (const k in TOPS) add2(k, 'top', buildTop(TOPS[k]), true);
  for (const k in BOTTOMS) add2(k, 'bottom', buildBottom(BOTTOMS[k]), true);
  for (const k in SHOES) add2(k, 'shoes', buildShoe(SHOES[k]), false);
  for (const k in HAIR) { const sg = new SG(); HAIR[k](sg); add2(k, 'hair', sg.geometry(), true); }
  for (const k in HATS) { const sg = new SG(); HATS[k](sg); add2(k, 'hat', sg.geometry(), true); }
  for (const k of ['backpack', 'tote', 'sling', 'messenger']) for (let t = 0; t < BAG_ENV.length; t++) add2(t ? k + '.' + t : k, 'bag', buildBag(k, BAG_ENV[t]), k === 'backpack' || k === 'tote', k === 'backpack' || k === 'tote');
  for (const k of ['handbag', 'shopper']) add2(k, 'bag', buildBag(k), false, k === 'shopper');
  for (const k of ['glasses', 'shades', 'mask', 'headphones', 'scarf', 'chain']) add2(k, 'acc', buildAcc(k), false, k === 'mask' || k === 'scarf');
  for (const k of ['umbrella', 'phone', 'skate']) add2(k, 'prop', buildProp(k), k === 'umbrella', k !== 'phone');
  const byName = {};
  for (const e of list) byName[e.name] = e;
  return { list, byName };
}
// what the hats sit over: the hair styles too full for a hat
export const HAT_HAIR_OK = { buzz: 1, recede: 1, crop: 1, twoblock: 1, sidepart: 1, wolf: 1, bob: 1, long: 1, hime: 1, pony: 1, twin: 1 };
