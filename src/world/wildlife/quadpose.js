// How cats and dogs hold themselves and move. The body is a chain from the hips over the spine to
// the shoulders, the head keeps level on its neck, the tail trails behind. The paws belong to the
// ground: a paw that stands stays where it is while the body moves on over it, and is only then
// carried forward to its next place; the joints of the legs follow from that. What an animal is
// doing (sitting, lying, licking a paw, scratching ...) is a set of wishes for all of this, and
// the body goes over from one to the next like something with weight.
import { Q, QB } from './bones.js';

const { sin, cos, abs, min, max, hypot, sqrt, atan2, exp, PI, floor, asin } = Math;
const TAU = PI * 2, NB = QB.length;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, sm = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), wrap = (a) => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; }, fr = (x) => x - floor(x);
export const R3 = () => new Float64Array(9), V3 = () => new Float64Array(3);
// turned by yaw (left), pitch (front up) and roll
export function eul(o, y, p, r) { const a = cos(y), b = sin(y), c = cos(p), d = sin(p), e = cos(r), f = sin(r); o[0] = a * e - b * d * f; o[1] = -a * f - b * d * e; o[2] = b * c; o[3] = c * f; o[4] = c * e; o[5] = d; o[6] = -b * e - a * d * f; o[7] = b * f - a * d * e; o[8] = a * c; return o; }
export const mv = (o, R, x, y, z) => { o[0] = R[0] * x + R[1] * y + R[2] * z; o[1] = R[3] * x + R[4] * y + R[5] * z; o[2] = R[6] * x + R[7] * y + R[8] * z; return o; };
export function mm(o, A, B) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return o; }
// a frame whose second axis is d and whose first is as near to s as possible
export function frame(o, sx, sy, sz, dx, dy, dz) { const k = sx * dx + sy * dy + sz * dz; let x = sx - dx * k, y = sy - dy * k, z = sz - dz * k; const l = hypot(x, y, z) || 1; x /= l; y /= l; z /= l; o[0] = x; o[3] = y; o[6] = z; o[1] = dx; o[4] = dy; o[7] = dz; o[2] = y * dz - z * dy; o[5] = z * dx - x * dz; o[8] = x * dy - y * dx; return o; }

// ---------------------------------------------------------------- a skeleton, measured once
export class Skeleton {
  constructor(K) {
    this.K = K; const J = (this.J = new Float64Array(NB * 3)), set = (b, p, s = 1) => J.set([p[0] * s, p[1], p[2]], Q[b] * 3); for (const b of ['hip', 'sp1', 'sp2', 'chest', 'nk1', 'nk2', 'head', 'jaw']) set(b, K[b]);
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) { set('ear' + n, K.ear, s); set('lid' + n, K.eye, s); set('eye' + n, K.eye, s); for (const c of 'sulp') set('F' + n + c, K.F[c], s); for (const c of 'ulmp') set('H' + n + c, K.H[c], s); }
    for (let i = 0; i < 6; i++) set('t' + i, K.tail.map((v, c) => v + K.tdir[c] * K.link * i));
    const len = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), F = K.F, H = K.H; this.fa = len(F.u, F.l); this.fb = len(F.l, F.p); this.fp = len(F.p, F.t); this.ha = len(H.u, H.l); this.hb = len(H.l, H.m); this.hm = len(H.m, H.p);
    // the frames of the limbs in the sculpture, turned round
    const inv = (a, b) => { const d = b.map((v, i) => v - a[i]), l = hypot(...d), o = frame(R3(), 1, 0, 0, d[0] / l, d[1] / l, d[2] / l); return Float64Array.from([o[0], o[3], o[6], o[1], o[4], o[7], o[2], o[5], o[8]]); }, mir = (p) => [-p[0], p[1], p[2]];
    this.I = [1, -1].map((s) => { const m = (p) => (s > 0 ? p : mir(p)); return { s: inv(m(F.s), m(F.u)), u: inv(m(F.u), m(F.l)), l: inv(m(F.l), m(F.p)), p: inv(m(F.p), m(F.t)), a: inv(m(H.u), m(H.l)), b: inv(m(H.l), m(H.m)), m: inv(m(H.m), m(H.p)) }; });
    this.k = K.hip[1] / 0.226; this.wrist = atan2(F.p[1] - F.t[1], F.t[2] - F.p[2]); this.heel = atan2(H.m[1] - H.p[1], H.p[2] - H.m[2]); this.nk = atan2(K.head[1] - K.nk1[1], K.head[2] - K.nk1[2]); this.neck = len(K.nk1, K.nk2) + len(K.nk2, K.head);
    this.home = [[F.t[0], F.t[2]], [-F.t[0], F.t[2]], [H.p[0], H.p[2]], [-H.p[0], H.p[2]]]; this.py = [F.t[1], F.t[1], H.p[1], H.p[1]]; this.spine = [len(K.hip, K.sp1), len(K.sp1, K.sp2), len(K.sp2, K.chest)]; this.back = [K.hip, K.sp1, K.sp2, K.chest].map((p, i, L) => (i < 3 ? atan2(L[i + 1][1] - p[1], L[i + 1][2] - p[2]) : 0));
  }
}

// ---------------------------------------------------------------- what the body wants
// hy: height of the hips, hz: how far they are moved back or forward, pp / cp: tilt of hips and shoulders, ro: roll, bd: bend to the side,
// ar: arched back, nk / ny: neck up and sideways (from level), hp / hy2 / hr: head, F / H: where the paws go [x, z, y], fw / hw: how much they
// are held by the body instead of standing, pa: how the front paw is folded, te / ta: root of the tail up and sideways, tc / tb: its curl up and round,
// jaw, lid, eb: ears back, eo: ears out, rh / rc: hips and chest rest on the ground
const KEYS = ['hy', 'hz', 'pp', 'cp', 'ro', 'bd', 'ar', 'nk', 'ny', 'hp', 'hd', 'hr', 'te', 'ta', 'tc', 'tb', 'jaw', 'lid', 'eb', 'eo', 'br', 'pa', 'fl', 'rh', 'rc'];
const BASE = { hy: 1, hz: 0, pp: 0, cp: 0, ro: 0, bd: 0, ar: 0, nk: 0, ny: 0, hp: 0, hd: 0, hr: 0, te: -0.5, ta: 0, tc: 0.1, tb: 0, jaw: 0, lid: 0, eb: 0, eo: 0, br: 1, pa: 0, fl: 0, rh: 0, rc: 0 };
// paws: [side, height, forward] of the left ones; w: held by the body
const P = (F, H, o = {}) => ({ F, H, F2: o.F2, H2: o.H2, fw: o.fw || 0, hw: o.hw || 0 });
const POSES = {
  cat: {
    stand: [{}, P([1, 0, 0], [1, 0, 0])],
    sit: [{ hy: 0.33, hz: 0.07, pp: 1.2, cp: 0.36, ar: 0.08, nk: 0.42, hp: -0.03, te: -0.9, ta: 0.75, tc: 0.02, tb: 0.5, fl: 1, rh: 1 }, P([0.62, 0, -0.024], [1.25, 0, 0.115])],
    loaf: [{ hy: 0.34, hz: 0.04, pp: 0.32, cp: 0.05, ar: 0.32, nk: 0.55, hp: -0.04, te: -0.6, ta: 0.8, tc: 0.0, tb: 0.42, fl: 1, pa: 1, eo: 0.15, rh: 1, rc: 1 }, P([0.8, 0.002, 0.05], [1.15, 0, 0.085])],
    lie: [{ hy: 0.34, hz: 0.03, pp: 0.2, cp: 0.05, ar: 0.15, nk: 0.45, te: -0.5, ta: 0.5, tc: 0, tb: 0.36, fl: 1, rh: 1, rc: 1 }, P([0.85, 0, 0.1], [1.25, 0, 0.075])],
    sleep: [{ hy: 0.335, hz: 0.02, pp: 0.05, cp: 0, ar: 0.12, ro: 0.3, bd: 2.2, nk: -0.5, ny: 0.95, hd: 0.75, hp: -0.42, hr: 0.4, te: -0.3, ta: -1.35, tc: 0, tb: -0.4, lid: 1, fl: 1, br: 1.8, eo: 0.2, rh: 1, rc: 1 }, P([0.4, 0.008, -0.02], [1.2, 0.004, 0.1], { fw: 0.75, hw: 0.75 })],
    crouch: [{ hy: 0.66, hz: -0.02, pp: -0.05, cp: -0.12, nk: -0.25, hp: 0.12, te: -0.45, tc: -0.05, fl: 0.5, eb: 0.1 }, P([1, 0, 0.005], [1.15, 0, 0.045])],
    air: [{ hy: 1.02, pp: 0, cp: 0, nk: -0.2, te: 0.1, tc: 0.1, eb: 0.3 }, P([0.9, 0.1, 0.09], [0.9, 0.07, -0.08], { fw: 1, hw: 1 })],
  },
};
POSES.dog = { ...POSES.cat,
  stand: [{ te: 0.2, tc: 0.12 }, P([1, 0, 0], [1, 0, 0])],
  sit: [{ hy: 0.33, hz: 0.06, pp: 1.05, cp: 0.3, ar: 0.04, nk: 0.22, te: -0.65, ta: 0.35, tc: 0.02, tb: 0.12, fl: 1, rh: 1 }, P([0.8, 0, -0.012], [1.3, 0, 0.11])],
  lie: [{ hy: 0.33, hz: 0.03, pp: 0.15, cp: 0.03, ar: 0.1, nk: 0.3, te: -0.4, ta: 0.4, tb: 0.14, fl: 1, rh: 1, rc: 1 }, P([1.0, 0, 0.1], [1.25, 0, 0.075])],
  sleep: [{ hy: 0.33, hz: 0.03, pp: 0.15, cp: 0.02, ar: 0.08, ro: 0.1, bd: 0.4, nk: -0.95, ny: 0.3, hd: 0.2, hp: -0.04, hr: 0.12, te: -0.4, ta: -0.5, tb: -0.22, lid: 1, fl: 1, br: 1.8, rh: 1, rc: 1 }, P([0.9, 0, 0.07], [1.25, 0, 0.075])] };

// ---------------------------------------------------------------- the ways of walking: when each paw lands (front left, front right, hind left, hind right), how long it stays
const GAIT = { walk: { off: [0.27, 0.77, 0, 0.5], duty: 0.64 }, trot: { off: [0.5, 0, 0, 0.5], duty: 0.5 }, run: { off: [0.5, 0.6, 0, 0.1], duty: 0.3 } };

// what it does by itself now and then: [seconds, from which postures, how likely, what it changes]. e: 0 .. 1 .. 0 over its time
const soft = (t, a, b) => min(sm(t / a), sm((1 - t) / b));
const ACTS = {
  stretch: { t: 3.4, at: 'stand', w: 1, f(T, t, r) { const a = sm(t / 0.16) * sm((0.56 - t) / 0.12), b = sm((t - 0.5) / 0.14) * sm((1 - t) / 0.2); T.cp -= 0.52 * a; T.hy += 0.02 * a; T.hz -= 0.03 * a; T.pp -= 0.2 * a; T.nk += 0.5 * a; T.hp += 0.1 * a; T.te += 0.9 * a; T.Fz += 0.085 * a; T.Fh = max(T.Fh, a); T.ar += 0.5 * b; T.hy += 0.05 * b; T.nk -= 0.5 * b; T.hp -= 0.4 * b; T.te -= 0.3 * b; T.lid = max(T.lid, 0.8 * max(a, b)); if (r.cat) T.jaw = max(T.jaw, 0.9 * soft(clamp((t - 0.2) / 0.28, 0, 1), 0.3, 0.3)); } },
  yawn: { t: 2.2, at: 'sit stand lie loaf', w: 0.8, f(T, t) { const e = soft(t, 0.32, 0.3); T.jaw = max(T.jaw, e); T.hp += 0.38 * e; T.nk += 0.1 * e; T.lid = max(T.lid, e * 0.95); T.eb = max(T.eb, 0.6 * e); } },
  shake: { t: 1.15, at: 'stand', w: 0.7, f(T, t, r) { const e = soft(t, 0.15, 0.3), h = sin(t * 1.15 * 38); T.ro += 0.2 * e * sin(t * 1.15 * 38 - 0.9); T.hr += 0.55 * e * h; T.ny += 0.12 * e * h; T.lid = max(T.lid, e); T.eb = max(T.eb, 0.5 * e); T.ta += 0.5 * e * sin(t * 1.15 * 38 - 1.8); T.nk -= 0.15 * e; T.quick = 1; } },
  sniff: { t: 3.6, at: 'stand', w: 1.6, f(T, t, r) { const e = soft(t, 0.2, 0.2); T.nk -= 1.0 * e; T.cp -= 0.16 * e; T.hp -= 0.42 * e; T.ny += 0.3 * e * sin(t * 7 + r.sd); T.hp += 0.035 * e * max(0, sin(t * 3.6 * 21)); T.Fz -= 0.01 * e; } },
  lickpaw: { t: 5.5, at: 'sit groom', w: 1.1, cat: 1, f(T, t, r) { const e = soft(t, 0.13, 0.13), s = r.side, wipe = t > 0.5 ? soft((t - 0.5) * 2, 0.15, 0.2) : 0, c = sin(t * 5.5 * 9.5); T.nk -= 0.35 * e; T.hp -= 0.42 * e * (1 - wipe * 0.4); T.hy2 += 0; T.ny += 0.18 * s * e; T.hr -= 0.18 * s * e; T.jaw = max(T.jaw, e * (1 - wipe) * (0.18 + 0.14 * c)); T.hp += 0.07 * c * e * (1 - wipe); T.lid = max(T.lid, 0.62 * e + 0.35 * wipe); r.hold(s > 0 ? 0 : 1, e, 'mouth', wipe, sin((t - 0.5) * 5.5 * 5)); } },
  lickflank: { t: 5, at: 'sit groom loaf lie', w: 0.9, cat: 1, f(T, t, r) { const e = soft(t, 0.14, 0.14), s = r.side, c = sin(t * 5 * 9); T.bd += 0.75 * s * e; T.ny += 1.05 * s * e; T.hd += 0.75 * s * e; T.nk -= 0.5 * e; T.hp -= 0.35 * e - 0.1 * c * e; T.hr += 0.25 * s * e; T.jaw = max(T.jaw, e * (0.16 + 0.12 * c)); T.lid = max(T.lid, 0.6 * e); } },
  scratch: { t: 2.6, at: 'sit', w: 0.8, f(T, t, r) { const e = soft(t, 0.18, 0.16), s = r.side; T.ny += 0.5 * s * e; T.hr += 0.55 * s * e; T.nk -= 0.28 * e; T.hp -= 0.12 * e; T.bd += 0.32 * s * e; T.ro -= 0.14 * s * e; T.lid = max(T.lid, 0.75 * e); T.eb = max(T.eb, 0.3 * e); r.hold(s > 0 ? 2 : 3, e, 'ear', 0, sin(t * 2.6 * 46)); } },
  tilt: { t: 2.4, at: 'sit stand', w: 1, dog: 1, f(T, t, r) { const e = soft(t, 0.12, 0.2); T.hr += 0.42 * r.side * e; T.eo -= 0.2 * e; T.nk += 0.05 * e; } },
  bow: { t: 2.6, at: 'stand', w: 0.35, dog: 1, f(T, t, r) { const e = soft(t, 0.15, 0.2); T.cp -= 0.5 * e; T.pp -= 0.2 * e; T.nk += 0.55 * e; T.hp += 0.1 * e; T.Fz += 0.09 * e; T.Fh = max(T.Fh, e); T.wag = max(T.wag, 0.5 * e); T.te += 0.35 * e; } },
  rest: { t: 9, at: 'lie', w: 1.4, dog: 1, f(T, t) { const e = soft(t, 0.12, 0.1); T.nk -= 0.95 * e; T.hp -= 0.05 * e; T.cp -= 0.05 * e; T.lid = max(T.lid, 0.45 * e); } },
  turnear: { t: 1.6, at: 'sleep', w: 1, f(T, t, r) { r.ear[r.side > 0 ? 0 : 1] = 0.6 * soft(t, 0.1, 0.4) * (0.6 + 0.4 * sin(t * 30)); } },
  dream: { t: 3, at: 'sleep', w: 0.6, dog: 1, f(T, t, r) { const e = soft(t, 0.2, 0.3); T.jaw = max(T.jaw, 0.08 * e * max(0, sin(t * 40))); T.hp += 0.03 * e * sin(t * 31); } },
};
const AN = Object.keys(ACTS), FAST = { ny: 9, hd: 9, hr: 9, hp: 9, jaw: 16, lid: 22, eb: 14, eo: 10, nk: 7.5, te: 6, ta: 6, tc: 5, tb: 5 };

// the bones as they are drawn: R, pos (relative to the animal, heading +z), J their joints in the sculpture; yaw and size, place
export function toWorld(M, R, pos, J, yaw, s, X, Y, Z) {
  const cy = cos(yaw), sy = sin(yaw), n = R.length; for (let b = 0; b < n; b++) { const A = R[b], j = b * 3, o = b * 12, tx = pos[j] - (A[0] * J[j] + A[1] * J[j + 1] + A[2] * J[j + 2]), ty = pos[j + 1] - (A[3] * J[j] + A[4] * J[j + 1] + A[5] * J[j + 2]), tz = pos[j + 2] - (A[6] * J[j] + A[7] * J[j + 1] + A[8] * J[j + 2]); for (let c = 0; c < 3; c++) { M[o + c] = (cy * A[c] + sy * A[6 + c]) * s; M[o + 4 + c] = A[3 + c] * s; M[o + 8 + c] = (-sy * A[c] + cy * A[6 + c]) * s; } M[o + 3] = X + (cy * tx + sy * tz) * s; M[o + 7] = Y + ty * s; M[o + 11] = Z + (-sy * tx + cy * tz) * s; }
}

const NARROW = [[1, 1], [0.35, 1], [1, 0.6], [0.35, 0.6], [0.35, 0.3]];
export class QuadPose {
  constructor(sk, sp) { this.sk = sk; this.sp = sp; this.cat = sp === 'cat'; this.M = new Float32Array(NB * 12); this.R = Array.from({ length: NB }, R3); this.t1 = R3(); this.t3 = { x: 0, z: 0 }; this.v = Array.from({ length: 10 }, V3); this.pos = new Float64Array(NB * 3); this.T = { quick: 0, Fz: 0, Fh: 0, wag: 0 }; this.homes = Array.from({ length: 4 }, () => ({ x: 0, y: 0, z: 0, w: 0 })); this.err = 0; }
  // a new animal, or one that has not been seen for a while: at rest in its pose at once
  fresh(a) {
    const S = {}, V = {}; for (const k of KEYS) S[k] = V[k] = 0; const sd = (a.seed % 997) / 997;
    const r = (a.R = { S, V, cat: this.cat, sd: sd * 6, side: sd < 0.5 ? 1 : -1, paw: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, z: 0, s: -1, T: 0.2, lx: 0, ly: 0, lz: 0, yaw: a.yaw, hw: 0, hk: null, hh: 0, ho: 0, want: 0 })), ph: fr(sd * 7.3), v: 0, w: 0, vx: 0, vz: 0, x: a.x, z: a.z, yaw: a.yaw, off: GAIT.walk.off.slice(), duty: 0.64, ty: new Float64Array(6), tp: new Float64Array(6), ear: [0, 0], earT: 1 + sd * 3, blinkT: 1 + sd * 4, blink: 0, act: null, actT: 2 + sd * 7, at: 0, t: sd * 100, look: [0, 0], lookT: 0, gz: [0, 0], sl: 0, gy: 0, air: 0, g: 0, first: true, wag: 0, stp: 0, rn: floor(sd * 1e6) + 1 });
    r.hold = (i, w, k, h, o) => { const p = r.paw[i]; p.want = w; p.hk = k; p.hh = h; p.ho = o; }; return r;
  }
  rnd(r) { r.rn = (r.rn * 1103515245 + 12345) & 0x7fffffff; return (r.rn >> 8) / 0x7fffff; }
  // the wishes for what it is doing now
  want(a, r, dt) {
    const T = this.T, set = POSES[this.sp], S = this.sk; let st = a.st === 'walk' ? 'stand' : a.st === 'groom' ? 'sit' : a.st === 'jump' ? 'air' : a.st; if (!set[st]) st = 'stand'; if (st === 'loaf' && a.lieT) st = 'lie';
    Object.assign(T, BASE); const [o, P] = set[st]; Object.assign(T, o); T.quick = T.Fz = T.Fh = T.wag = 0; this.P = P; this.st = st; const m = r.side; for (const k of ['ro', 'bd', 'ny', 'hd', 'hr', 'ta', 'tb']) T[k] *= m;
    const cat = this.cat, moving = a.st === 'walk'; if (moving) { T.nk = cat ? (a.fast ? -0.22 : -0.12) : a.fast ? -0.12 : 0.02; T.hp = 0; if (cat) { T.te = a.fast ? 0.1 : r.sd < 3.4 ? 0.62 : -0.35; T.tc = a.fast ? 0 : r.sd < 3.4 ? 0.14 : 0.13; } else { T.te = 0.3; T.tc = 0.1; } }
    if (a.curl) { T.te = st === 'sleep' ? 0.55 : st === 'stand' || st === 'air' ? 1.05 : 0.75; T.tc = st === 'sleep' ? 0.8 : 0.86; T.tb = 0.1 * m; T.ta = 0; }
    // on a wall or a bench the tail hangs down its side
    this.hang = !!(a.spot && (a.spot.k === 'wall' || a.spot.k === 'bench') && T.hy < 0.6); if (this.hang && st !== 'sleep') { T.te = -1.05; T.tc = -0.05; T.ta = 0.2 * m; T.tb = 0; }
    if (st === 'air') { const J = a.jump, u = J ? clamp((J.t - 0.22) / J.d, 0, 1) : 0.5, up = a.jumpUp ? 0.55 : a.jumpDown ? -0.12 : 0.18, dn = a.jumpUp ? 0 : a.jumpDown ? -0.42 : -0.2; r.air = u; const p = mix(up, dn, sm(u * 1.15)); T.pp = p + 0.1; T.cp = p; T.ar = 0.25 * (sin(u * PI) - 0.6); T.quick = 1; T.hp = -0.05 - p * 0.3; }
    // watching something, or just looking round
    let ly = 0, lp = 0; if (st !== 'sleep' && st !== 'air' && st !== 'crouch') {
      const t = a.look; r.lookT -= dt; if (t) { const dx = t.x - a.x, dz = t.z - a.z, d = hypot(dx, dz); ly = clamp(wrap(atan2(dx, dz) - a.yaw), -1.25, 1.25); lp = clamp(atan2((t.me || t.person ? 1.45 : 0.5) - 0.25, d), 0, 0.5) * (d < 5 ? 1 : 0.5); T.eo -= 0.25; if (!cat && t.me && d < 9) { T.wag = 1; T.te += 0.25; } }
      else { if (r.lookT <= 0) { const q = this.rnd(r); r.lookT = q < 0.25 ? 0.5 + q * 3 : 1.4 + this.rnd(r) * 4.5; const c = this.rnd(r) < 0.35; r.look[0] = c ? 0 : (this.rnd(r) - 0.5) * (moving ? 0.8 : 1.9); r.look[1] = (this.rnd(r) - 0.42) * 0.36; } ly = r.look[0]; lp = r.look[1]; }
      if (r.act && ACTS[r.act].f && r.act !== 'yawn' && r.act !== 'tilt') { ly *= 0.15; lp *= 0.15; }
      T.ny += ly * 0.62; T.hd += ly * 0.38; T.hp += lp; T.nk += lp * 0.4;
    }
    r.ly = ly; r.lp = lp;
    // something of its own accord
    for (const p of r.paw) p.want = 0; const posture = a.st === 'walk' ? 'walk' : a.st === 'groom' ? 'groom' : st;
    if (r.act) { const A = ACTS[r.act]; r.at += dt / A.t; if (r.at >= 1 || !A.at.includes(posture)) { r.act = null; r.actT = a.st === 'groom' ? 0.3 + this.rnd(r) * 0.8 : 4 + this.rnd(r) * 11; } else A.f(T, r.at, r); }
    else if ((r.actT -= dt) <= 0 && !a.turning && !a.calm) { let sum = 0; const ok = AN.filter((k) => ACTS[k].at.split(' ').includes(posture) && !(ACTS[k].cat && !cat) && !(ACTS[k].dog && cat) && (a.st !== 'groom' || ACTS[k].cat) && !(this.hang && k !== 'yawn')); for (const k of ok) sum += ACTS[k].w; let q = this.rnd(r) * sum; r.act = null; for (const k of ok) if ((q -= ACTS[k].w) <= 0) { r.act = k; break; } r.at = 0; r.side = this.keep(st) ? r.side : this.rnd(r) < 0.5 ? 1 : -1; r.actT = 3; }
    return T;
  }
  keep(st) { return st === 'sleep' || st === 'sit' || st === 'loaf' || st === 'lie'; }
  // joint of two bones between u and w: bent towards the pole, but never into the ground
  two(j, u, w, La, Lb, px, py, pz, fl, ox) {
    let dx = w[0] - u[0], dy = w[1] - u[1], dz = w[2] - u[2], d = hypot(dx, dy, dz) || 1e-6; const D = clamp(d, abs(La - Lb) + 0.002, La + Lb - 0.0004); if (d > D) { const e = D / d; w[0] = u[0] + dx * e; w[1] = u[1] + dy * e; w[2] = u[2] + dz * e; this.err = max(this.err, d - D); }
    dx /= d; dy /= d; dz /= d; const x = (La * La - Lb * Lb + D * D) / (2 * D), h = sqrt(max(0, La * La - x * x)); let k = px * dx + py * dy + pz * dz, ax = px - dx * k, ay = py - dy * k, az = pz - dz * k, l = hypot(ax, ay, az); if (l < 1e-4) { ax = 0; ay = 1; az = 0; k = dy; ax -= dx * k; ay -= dy * k; az -= dz * k; l = hypot(ax, ay, az) || 1; } ax /= l; ay /= l; az /= l;
    const cy = u[1] + dy * x; if (cy + ay * h < fl) { // round the line between the ends until it is above the ground, outwards
      const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax, sg = bx * ox >= 0 ? 1 : -1; let best = 0; for (let i = 1; i <= 16; i++) { best = (i / 16) * PI; if (cy + (ay * cos(best) + by * sg * sin(best)) * h >= fl) break; } const c = cos(best), s = sin(best) * sg; ax = ax * c + bx * s; ay = ay * c + by * s; az = az * c + bz * s; }
    j[0] = u[0] + dx * x + ax * h; j[1] = u[1] + dy * x + ay * h; j[2] = u[2] + dz * x + az * h; return j;
  }
  // knee and elbow j of a running leg come up level with the hip or shoulder u at most (up: the body's own),
  // and what is below them (Lb long, down to w) hangs from there
  rise(j, u, R, l) { return ((j[0] - u[0]) * R[1] + (j[1] - u[1]) * R[4] + (j[2] - u[2]) * R[7]) / l; }
  level(j, u, w, La, Lb, R, wt, room) {
    const e = this.rise(j, u, R, La), c0 = -0.5, c1 = -0.08; if (wt < 0.01 || e <= c0) return;
    const e1 = mix(e, c1 - (c1 - c0) * exp(-(e - c0) / (c1 - c0)), wt), f = sqrt(max(0.0001, 1 - e1 * e1) / max(0.0001, 1 - e * e)), g = e1 * La - e * La * f, y0 = w[1]; for (let i = 0; i < 3; i++) j[i] = u[i] + (j[i] - u[i]) * f + R[1 + i * 3] * g;
    const p = w[0] - j[0], q = w[1] - j[1], r = w[2] - j[2], l = Lb / (hypot(p, q, r) || 1); w[0] = j[0] + p * l; w[1] = j[1] + q * l; w[2] = j[2] + r * l;
    // not lower than the paw has room above the ground: it swings forwards or back instead
    const lo = y0 - max(0, room); if (w[1] < lo) { const v = clamp((lo - j[1]) / Lb, -1, 1), h = hypot(w[0] - j[0], w[2] - j[2]) || 1e-6, n = Lb * sqrt(1 - v * v) / h; w[0] = j[0] + (w[0] - j[0]) * n; w[2] = j[2] + (w[2] - j[2]) * n; w[1] = lo; }
  }
  bone(b, R, x, y, z) { const i = Q[b]; this.R[i].set(R); this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z; }
  limb(b, p, q, sx, sy, sz, I) { const l = hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) || 1, i = Q[b]; frame(this.t1, sx, sy, sz, (q[0] - p[0]) / l, (q[1] - p[1]) / l, (q[2] - p[2]) / l); mm(this.R[i], this.t1, I); this.pos[i * 3] = p[0]; this.pos[i * 3 + 1] = p[1]; this.pos[i * 3 + 2] = p[2]; }

  // a: x, y, z, yaw, scale, st, fast, look, jump ...; dt: seconds since the last picture (1 and more: afresh);
  // ground(x, z, y): height of the ground there. The bones come out in this.M, relative to (ox, oy, oz)
  pose(a, dt, ground, ox = 0, oy = 0, oz = 0) {
    const sk = this.sk, K = sk.K, s = a.scale * (a.fit || 1), k = sk.k, cat = this.cat; let r = a.R; const jumpGap = r && hypot(a.x - r.x, a.z - r.z) > 0.6 + dt * 6; if (!r || dt >= 1 || jumpGap) { r = this.fresh(a); dt = 0.016; }
    r.t += dt; const idt = 1 / max(dt, 1e-3), ev = 1 - exp(-dt * 12); r.vx = mix(r.vx, (a.x - r.x) * idt, ev); r.vz = mix(r.vz, (a.z - r.z) * idt, ev); r.w = mix(r.w, wrap(a.yaw - r.yaw) * idt, ev); r.x = a.x; r.z = a.z; r.yaw = a.yaw; if (r.first) { r.vx = r.vz = r.w = 0; }
    const T = this.want(a, r, dt), P = this.P, S = r.S, V = r.V, st = this.st, air = st === 'air', cy = cos(a.yaw), sy = sin(a.yaw), v = hypot(r.vx, r.vz) / s, fwd = (r.vx * sy + r.vz * cy) / s, H0 = K.hip[1], Fr = v / sqrt(9.8 * H0), walk = !air && (v > 0.07 || (a.st === 'walk' && v > 0.03));
    // the body goes over to what is wanted like something on springs
    for (const q of KEYS) { const w = (FAST[q] || (T.quick ? 13 : 5.2)) * (T.quick ? 1.8 : 1), x = S[q] - T[q], n = 2 * w; if (r.first) { S[q] = T[q]; V[q] = 0; continue; } const e = exp(-w * dt), t = (V[q] + w * x) * dt; V[q] = (V[q] - w * t) * e; S[q] = T[q] + (x + t) * e; }
    // ---- the gait
    const g = Fr > (cat ? 0.95 : 1.05) ? GAIT.run : Fr > (cat ? 0.55 : 0.5) ? GAIT.trot : GAIT.walk, eg = 1 - exp(-dt * 7); for (let i = 0; i < 4; i++) { let d = g.off[i] - r.off[i]; d -= Math.round(d); r.off[i] = fr(r.off[i] + d * eg); } r.duty = mix(r.duty, g.duty, eg);
    const stride = H0 * (0.95 + 1.55 * Fr), f = walk ? max(0.5, v / stride) : 0; r.g = mix(r.g, walk ? 1 : 0, 1 - exp(-dt * 9)); r.run = mix(r.run || 0, walk && g === GAIT.run ? 1 : 0, eg); r.trot = mix(r.trot || 0, walk && g === GAIT.trot ? 1 : 0, eg); if (walk && !r.was) r.ph = fr(r.off[2] + r.duty - 0.02); r.was = walk; r.ph = fr(r.ph + f * dt);
    const W = (lx, lz, o) => { o.x = a.x + (lx * cy + lz * sy) * s; o.z = a.z + (-lx * sy + lz * cy) * s; return o; }, flat = Math.max(0, T.hy < 0.6 ? 1 : 0); let nsw = 0; for (const p of r.paw) if (p.s >= 0) nsw++;
    for (let i = 0; i < 4; i++) {
      const p = r.paw[i], fr2 = i < 2, sd = i % 2 ? -1 : 1, o = fr2 ? P.F : P.H, held = fr2 ? P.fw : P.hw, h = this.homes[i]; let hx, hz, hy = o ? o[1] * k : 0; if (o) { hx = sk.home[i][0] * o[0]; hz = sk.home[i][1] + o[2] * k; } else { hx = sk.home[i][0]; hz = sk.home[i][1]; } if (fr2) hz += T.Fz * k; if (walk) hx *= cat ? 0.62 : 0.72; const fx = p.fx ?? 1, fz = p.fz ?? 1;
      if (air) { const u = r.air; if (fr2) { hy = k * mix(a.jumpUp ? 0.13 : 0.06, a.jumpDown ? -0.03 : 0.0, sm(u * 1.3 - 0.2)); hz = sk.home[i][1] + k * mix(0.05, a.jumpUp ? 0.03 : 0.075, sm(u * 1.4)); } else { hy = k * mix(-0.02, 0.055, sm(u * 2)) * (1 - sm((u - 0.75) * 4) * 0.8); hz = sk.home[i][1] + k * mix(-0.115, 0.05, sm(u * 1.5 - 0.15)); } hx *= 0.85; }
      W(hx * (air ? 1 : fx), hz * (air ? 1 : fz), h); const u = fr(r.ph - r.off[i]); h.w = held;
      // where the paw can be put down: closer under the body where the wall or step it stands on ends
      const under = (x, z) => { if (!ground) { p.fx = p.fz = 1; return a.y; } const dx = x - h.x, dz = z - h.z; for (const q of NARROW) { W(hx * q[0], hz * q[1], this.t3); const y = ground(this.t3.x + dx, this.t3.z + dz, a.y); if (y !== null) { p.fx = q[0]; p.fz = q[1]; return y; } } p.fx = p.fz = 1; return a.y; };
      if (r.first) { p.fx = p.fz = 1; W(hx, hz, h); p.y = !held && !air ? under(h.x, h.z) : a.y; W(hx * p.fx, hz * p.fz, h); p.x = h.x; p.z = h.z; p.s = -1; p.yaw = a.yaw; if (walk) p.s = -1; }
      if (air || held > 0.5) { const e = 1 - exp(-dt * (air ? 18 : 5)); p.x += (h.x - p.x) * e; p.z += (h.z - p.z) * e; p.y += (a.y + hy * s - p.y) * e; if (air) { p.x += r.vx * dt * (1 - e); p.z += r.vz * dt * (1 - e); } p.s = -1; p.free = 1; p.yaw = a.yaw; continue; }
      if (p.free) { p.free = 0; p.s = -1; if (r.wasAir) { p.x = h.x; p.z = h.z; p.y = under(h.x, h.z); } else { p.s = 0; p.T = 0.3; p.lx = p.x; p.ly = p.y; p.lz = p.z; } }
      const far = hypot(p.x - h.x, p.z - h.z) / s; if (far > 0.75 * H0 * 2) { p.x = h.x; p.z = h.z; p.y = a.y; p.s = -1; }
      if (p.s < 0) { let go = false; if (walk) { go = u >= r.duty && u < 0.93; if (go) p.T = (1 - u) / f; else if (p.miss > 0.003 * k && u > 0.3 * r.duty && (p.x - a.x) * r.vx + (p.z - a.z) * r.vz < (h.x - a.x) * r.vx + (h.z - a.z) * r.vz) { go = true; p.T = max(0.1, (r.duty - u + 1 - r.duty) / f * 0.8); } else if (far > stride * 0.5 * r.duty + 0.05 * k && ((p.x - a.x) * r.vx + (p.z - a.z) * r.vz) < 0 && u > r.duty * 0.6) { go = true; p.T = 0.22; } } else { const lim = (flat ? 0.012 : 0.02) * k + abs(wrap(p.yaw - a.yaw)) * 0; const need = far > lim || abs(wrap(p.yaw - a.yaw)) > 0.32; if (need && nsw < (far > 0.09 * k ? 2 : 1) && r.stp <= 0) { go = true; p.T = 0.17 + min(0.12, far * 0.9 / k); r.stp = 0.05; } } if (go) { p.s = 0; p.lx = p.x; p.ly = p.y; p.lz = p.z; p.ty = null; nsw++; } }
      if (p.s >= 0) { p.s = min(1, p.s + dt / p.T); const rem = (1 - p.s) * p.T, ahead = walk ? rem + (0.5 * r.duty) / f : rem * 0.5; let tx, tz; { const tw = clamp(r.w * ahead, -0.6, 0.6), c = cos(tw), q = sin(tw), dx = h.x - a.x, dz = h.z - a.z; tx = a.x + dx * c + dz * q + r.vx * ahead; tz = a.z - dx * q + dz * c + r.vz * ahead; if (p.ty === null || p.s < 0.6) p.ty = under(tx, tz); } p.tx = tx; p.tz = tz; const e = sm(p.s); p.x = p.lx + (tx - p.lx) * e; p.z = p.lz + (tz - p.lz) * e; const lift = k * s * (walk ? mix(fr2 ? 0.032 : 0.026, 0.075, r.run) + 0.012 * r.trot : 0.012 + min(0.02, far * 0.2)); p.y = mix(p.ly, p.ty, e) + lift * sin(PI * min(1, p.s * 1.04)) ** 1.2; p.yaw += wrap(a.yaw - p.yaw) * min(1, e * 0.5); if (p.s >= 1) { p.s = -1; p.x = tx; p.z = tz; p.y = p.ty; p.yaw = a.yaw + clamp(r.w * 0.1, -0.2, 0.2); nsw--; } }
      p.hw += (p.want - p.hw) * (1 - exp(-dt * 10)); if (p.want > 0) p.k2 = p.hk;
    }
    r.stp -= dt; if (r.wasAir && !air) V.hy -= 2.2; r.wasAir = air;
    // the slope it stands on
    const L = (o, q) => { const dx = (q.x - a.x) / s, dz = (q.z - a.z) / s; o[0] = dx * cy - dz * sy; o[1] = (q.y - a.y) / s; o[2] = dx * sy + dz * cy; return o; }, w = r.paw, base = (i) => (w[i].s >= 0 ? mix(w[i].ly, w[i].ty ?? w[i].ly, sm(w[i].s)) : w[i].y), yF = air || P.fw > 0.5 ? 0 : ((base(0) + base(1)) / 2 - a.y) / s, yH = air || P.hw > 0.5 ? 0 : ((base(2) + base(3)) / 2 - a.y) / s, es = r.first ? 1 : 1 - exp(-dt * 9), len = sk.home[0][1] - sk.home[2][1]; r.sl = mix(r.sl, clamp(atan2(yF - yH, len), -0.6, 0.6), es); r.gy = mix(r.gy, clamp(yH, -0.12, 0.12), es);
    // ---- hips and spine
    const G = r.g, wk = G * (1 - r.run), ph = r.ph * TAU, c2 = cos(2 * ph - 0.6), br = sin(r.t * (S.br > 1.4 ? 1.7 : 2.6)) * 0.011 * S.br * (1 - G);
    const hx = wk * 0.0045 * k * sin(ph + 0.4), hy = H0 * S.hy + r.gy + G * (0.0035 * k * c2 * (1 + 2.2 * r.trot) - 0.013 * k) + r.run * 0.016 * k * sin(ph + 2.4), hz = K.hip[2] + S.hz * k, ar = S.ar + r.run * (0.3 * cos(ph - 0.5)), pit = r.sl + r.run * 0.1 * sin(ph - 0.6), bend = S.bd + clamp(r.w * 0.16, -0.45, 0.45) * G, sway = wk * 0.055 * sin(ph + 0.3), roll = S.ro + wk * 0.045 * sin(ph + 0.2);
    const N = ['hip', 'sp1', 'sp2', 'chest'], p = this.v[0]; p[0] = hx - 0.35 * sin(bend) * 0.12 * k; p[1] = hy; p[2] = hz; const tw = [0, 0.33, 0.67, 1], R = this.t1;
    // (lying down it sinks until hips and chest rest on the ground)
    const lowOf = (R, h) => R[3] * h[0] + R[4] * h[1] + R[5] * h[2] - sqrt((R[3] * h[3]) ** 2 + (R[4] * h[4]) ** 2 + (R[5] * h[5]) ** 2); let dp = 0; const low = !air && (S.rh > 0.01 || S.rc > 0.01 || S.hy < 0.9); if (low) { eul(R, 0, S.pp + pit + ar * 0.8, roll); const q = r.gy - lowOf(R, K.hullH) + 0.002 * k; p[1] = max(q, mix(p[1], q, S.rh)); }
    const y0 = p[1], x0 = p[0], z0 = p[2]; for (let it = low ? 0 : 3; it < 4; it++) {
      p[0] = x0; p[1] = y0; p[2] = z0;
      for (let i = 0; i < 4; i++) { const t = tw[i], b = N[i], q = Q[b] * 3; eul(R, bend * (t - 0.5) + sway * (1 - 2 * t), mix(S.pp, S.cp, t) + pit + ar * (1 - 2 * t) * 0.8 + dp * (0.25 + 0.75 * t), roll * mix(1, 0.92, t)); this.bone(b, R, p[0], p[1], p[2]); if (i < 3) { const J = sk.J, n = Q[N[i + 1]] * 3, o = this.v[1]; mv(o, R, J[n] - J[q], J[n + 1] - J[q + 1], J[n + 2] - J[q + 2]); p[0] += o[0]; p[1] += o[1]; p[2] += o[2]; } }
      if (it < 3) { const g = p[1] + lowOf(R, K.hullC) - r.gy - 0.002 * k, cc = Q.chest * 3, J = sk.J, up = p[1] + R[4] * (K.F.u[1] - J[cc + 1]) + R[5] * (K.F.u[2] - J[cc + 2]) - r.gy - (sk.fa + sk.fb) * 0.985 - K.F.p[1] - 0.012 * k; dp = clamp(dp - ((g < 0 ? 1 : S.rc) * g + (up > 0 && P.fw < 0.5 ? up : 0)) / (0.17 * k), -0.9, 0.7); }
    }
    for (const b of ['sp1', 'sp2']) { const m = this.R[Q[b]], e = 1 + br; m[0] *= e; m[1] *= e; m[3] *= e; m[4] *= e; m[6] *= e; m[7] *= e; }
    const RC = this.R[Q.chest], RH = this.R[Q.hip], cb = Q.chest * 3, hb = Q.hip * 3, at = (o, R, b, x, y, z) => { mv(o, R, x - sk.J[b], y - sk.J[b + 1], z - sk.J[b + 2]); o[0] += this.pos[b]; o[1] += this.pos[b + 1]; o[2] += this.pos[b + 2]; return o; };
    // ---- neck and head: held level whatever the body does
    const cyaw = bend * 0.5, cpi = S.cp + pit - ar * 0.8 + dp, nod = wk * 0.03 * sin(2 * ph + 0.5) - r.run * 0.12 * sin(ph), n1 = at(this.v[2], RC, cb, ...K.nk1), hyaw = clamp(cyaw + S.ny + S.hd, -2.7, 2.7), hpi = S.hp + nod * 0.4;
    eul(R, cyaw + S.ny * 0.4, mix(cpi, S.nk + nod, 0.62), roll * 0.6); this.bone('nk1', R, n1[0], n1[1], n1[2]); const n2 = this.v[3]; mv(n2, R, 0, K.nk2[1] - K.nk1[1], K.nk2[2] - K.nk1[2]); n2[0] += n1[0]; n2[1] += n1[1]; n2[2] += n1[2]; eul(R, cyaw + S.ny * 0.85 + S.hd * 0.15, mix(S.nk + nod, hpi, 0.2), roll * 0.3 + S.hr * 0.25); this.bone('nk2', R, n2[0], n2[1], n2[2]);
    const hd = this.v[4]; mv(hd, R, 0, K.head[1] - K.nk2[1], K.head[2] - K.nk2[2]); hd[0] += n2[0]; hd[1] += n2[1]; hd[2] += n2[2]; const RHd = this.R[Q.head]; eul(R, hyaw, hpi, S.hr); { const floorY = r.gy + (K.headLow || 0.03) * k; if (hd[1] < floorY) { this.low = floorY - hd[1]; hd[1] = floorY; } } this.bone('head', R, hd[0], hd[1], hd[2]); const hh = Q.head * 3, sub = (b, pt, yw, pi, ro) => { const o = at(this.v[5], RHd, hh, ...pt); eul(this.t1, yw, pi, ro); mm(this.R[Q[b]], RHd, this.t1); const i = Q[b] * 3; this.pos[i] = o[0]; this.pos[i + 1] = o[1]; this.pos[i + 2] = o[2]; };
    sub('jaw', K.jaw, 0, -0.62 * S.jaw, 0);
    // ears listen, eyes blink and look
    r.earT -= dt; if (r.earT <= 0) { r.earT = 0.7 + this.rnd(r) * 4; r.ear[this.rnd(r) < 0.5 ? 0 : 1] = (this.rnd(r) - 0.3) * 0.9; } r.e0 = mix(r.e0 || 0, r.ear[0], 1 - exp(-dt * 16)); r.e1 = mix(r.e1 || 0, r.ear[1], 1 - exp(-dt * 16)); r.blinkT -= dt; if (r.blinkT <= 0) { r.blinkT = 1.6 + this.rnd(r) * 5; r.blink = 1; } r.blink = max(0, r.blink - dt / (cat ? 0.42 : 0.24)); const lid = max(S.lid + (cat ? 0.13 : 0.08) * (1 - S.lid) * (1 - S.eb), r.act || a.st === 'walk' ? sin(PI * r.blink) : sin(PI * r.blink)), fe = K.flop ? 0.35 : 1, eb = S.eb + r.run * 0.55, fl2 = K.flop ? 0.16 * G * sin(2 * ph) + 0.3 * r.run * sin(ph) : 0;
    for (const [n, sg, e] of [['L', 1, r.e0], ['R', -1, r.e1]]) { const m = (q) => [q[0] * sg, q[1], q[2]]; sub('ear' + n, m(K.ear), sg * (S.eo * 0.6 + e * 0.75 + eb * 0.75) * fe, (eb * 0.5 + S.eo * 0.1) * fe, -sg * (S.eo * 0.35 + eb * 0.45 + fl2) * (K.flop ? 1 : 0.9)); sub('eye' + n, m(K.eye), 0, 0, 0); sub('lid' + n, m(K.eye), 0, -(K.lidA || 1.02) * clamp(lid, 0, 1), 0); }
    { const e = 1 - exp(-dt * 20), wx = clamp((r.ly ?? 0) - (S.ny + S.hd), -0.5, 0.5), wy = clamp((r.lp ?? 0) - S.hp, -0.3, 0.3); r.gz[0] = mix(r.gz[0], wx * 0.5, e); r.gz[1] = mix(r.gz[1], wy * 0.4, e); }
    // ---- the tail: every link follows the one before a little later
    r.wag = mix(r.wag, T.wag, 1 - exp(-dt * 4)); const wag = r.wag * sin(r.t * 13) * (a.curl ? 0.3 : 0.62), tl = at(this.v[5], RH, hb, ...K.tail), hy0 = atan2(RH[2], RH[8]), hp0 = asin(clamp(RH[5], -1, 1)), tr = (K.tr || 0.011), lazy = cat ? (st === 'sleep' ? 0 : 1) : 0.25;
    for (let i = 0; i < 6; i++) { const flick = lazy * (0.05 * sin(r.t * 0.9 + r.sd - i * 0.7) * i * 0.5 + 0.16 * max(0, sin(r.t * 0.63 + r.sd * 3)) * sin(r.t * 2.3 - i * 0.8) * (i > 2 ? (i - 2) * 0.5 : 0)); const wy = hy0 + S.ta + S.tb * i + flick + wag * (0.5 + 0.16 * i) - clamp(r.w * 0.05 * (i + 1), -0.6, 0.6) * G + wk * 0.05 * sin(ph - i * 0.6), wp = S.te + S.tc * i - hp0 * 0.35 * (st === 'stand' ? 1 : 0) + wk * 0.04 * sin(2 * ph - i * 0.7) - r.run * 0.22 * sin(ph - 0.8 - i * 0.5) * (0.4 + i * 0.12); const q = 1 - exp(-dt * (17 - i * 2.1)); if (r.first) { r.ty[i] = wy; r.tp[i] = wp; } else { r.ty[i] += (wy - r.ty[i]) * q; r.tp[i] += (wp - r.tp[i]) * q; }
      let e = r.tp[i]; const fy = this.hang ? -9 : r.gy + tr * (1 - i * 0.07), low = (fy - tl[1]) / K.link; if (sin(e) < low) e = asin(clamp(low, -1, 1)); eul(R, r.ty[i], -(e + atan2(-K.tdir[1], -K.tdir[2]) * 1), 0); this.bone('t' + i, R, tl[0], tl[1], tl[2]); const ce = cos(e); tl[0] -= sin(r.ty[i]) * ce * K.link; tl[1] += sin(e) * K.link; tl[2] -= cos(r.ty[i]) * ce * K.link; }
    // ---- legs, from the paws upwards
    this.err = 0; const mouth = at(this.v[9], RHd, hh, ...(K.mouth || [0, K.jaw[1] - 0.004 * k, K.jaw[2] + 0.02 * k]));
    for (let i = 0; i < 4; i++) {
      const p = w[i], sg = i % 2 ? -1 : 1, n = i % 2 ? 'R' : 'L', q = L(this.v[1], p), I = sk.I[i % 2], RB = i < 2 ? RC : RH, sx = RB[0], syy = RB[3], sz = RB[6], yw = wrap(p.yaw - a.yaw), sw = p.s >= 0 ? sin(PI * p.s) : 0; let fold = 0;
      if (p.hw > 0.002) { const hw = sm(p.hw), o = this.v[8]; if (p.k2 === 'mouth') { const wi = p.hh; at(o, RHd, hh, sg * mix(0.004, 0.026 + 0.004 * p.ho, wi) * k, K.head[1] + mix(K.jaw[1] - K.head[1] - 0.012 * k, (0.012 + 0.022 * p.ho) * k, wi), K.jaw[2] + mix(0.032, 0.01, wi) * k); } else { at(o, RHd, hh, sg * (K.ear[0] + 0.02 * k), K.ear[1] - 0.045 * k + p.ho * 0.008 * k, K.ear[2] - 0.016 * k + p.ho * 0.013 * k); } q[0] = mix(q[0], o[0], hw); q[1] = mix(q[1], o[1], hw) + 0.03 * k * sin(PI * hw); q[2] = mix(q[2], o[2], hw); fold = hw; }
      if (i < 2) {
        // shoulder blade: glides over the ribs with the leg
        const sj = at(this.v[5], RC, cb, K.F.s[0] * sg, K.F.s[1], K.F.s[2]), rel = clamp((q[2] - (sj[2] + sk.home[0][1] - K.F.s[2])) / H0, -0.7, 0.7), lift = clamp((q[1] + H0 - sj[1]) / H0, -0.3, 0.6); eul(R, 0, rel * 0.55 + max(0, lift) * 0.25, 0); const uo = this.v[6]; mv(uo, R, (K.F.u[0] - K.F.s[0]) * sg, K.F.u[1] - K.F.s[1], K.F.u[2] - K.F.s[2]); const u = this.v[7]; mv(u, RC, uo[0], uo[1], uo[2]); u[0] += sj[0]; u[1] += sj[1]; u[2] += sj[2];
        const pt = K.F.p, tt = K.F.t, dy = pt[1] - tt[1], dz = pt[2] - tt[2], back = clamp((sk.home[0][1] - q[2]) / (stride * 0.4), -1, 1); let pa = (p.s < 0 && !p.free && G > 0.05 ? -0.75 * max(0, back) ** 1.6 * G : 0) - sw * (walk ? 1.05 : 0.6) * (1 - 0.5 * p.s) - 0.75 * fold - (air ? 0.5 * (1 - r.air) : 0); const wr = this.v[8]; const paw = (ang) => { eul(R, yw, ang, 0); mv(wr, R, 0, dy, dz); const pk = S.pa; wr[0] = q[0] + mix(wr[0], 0, pk); wr[1] = q[1] + tt[1] + mix(wr[1], 0.004 * k, pk); wr[2] = q[2] + mix(wr[2], 0.012 * k, pk); };
        paw(pa); const mx = sk.fa + sk.fb - 0.0008; { const gx = wr[0] - u[0], gy = wr[1] - u[1], gz = wr[2] - u[2], gd = hypot(gx, gy, gz), gv = clamp(gd - mx, 0, 0.026 * k) / gd; for (const o of [u, sj]) { o[0] += gx * gv; o[1] += gy * gv; o[2] += gz * gv; } } for (let j = 0; j < 5 && hypot(wr[0] - u[0], wr[1] - u[1], wr[2] - u[2]) > mx && pa > -1.3; j++) { pa -= 0.22; paw(pa); } const wx = wr[0], wy = wr[1], wz = wr[2], el = this.v[1], qx = q[0], qy = q[1], qz = q[2]; this.two(el, u, wr, sk.fa, sk.fb, -RC[2] + sx * sg * 0.12, -RC[5] + 0.05, -RC[8], r.gy + 0.014 * k, sg); this.level(el, u, wr, sk.fa, sk.fb, RC, G * (1 - fold), q[1] - r.gy);
        this.limb('F' + n + 's', sj, u, sx, syy, sz, I.s); this.limb('F' + n + 'u', u, el, sx, syy, sz, I.u); this.limb('F' + n + 'l', el, wr, sx, syy, sz, I.l); eul(R, yw, pa - 2.75 * S.pa, 0); this.bone('F' + n + 'p', R, wr[0], wr[1], wr[2]); p.miss = hypot(wr[0] - wx, wr[1] - wy, wr[2] - wz);
      } else {
        const u = at(this.v[7], RH, hb, K.H.u[0] * sg, K.H.u[1], K.H.u[2]), dy = K.H.m[1] - K.H.p[1], dz = K.H.m[2] - K.H.p[2], dx = (K.H.m[0] - K.H.p[0]) * sg, back = clamp((sk.home[2][1] - q[2]) / (stride * 0.4), -1, 1); let pm = S.fl * (sk.flatH || (sk.flatH = PI / 2 - atan2(-dz, dy) - 0.06)) * (1 - fold) - (p.s < 0 && !p.free ? 0.42 * max(0, back) * G - 0.18 * max(0, -back) * G : 0) - sw * (walk ? 0.3 : 0.1) + 0.5 * fold - (air ? 0.7 * (1 - r.air) - 0.3 * r.air : 0); const m = this.v[8], by = q[1] + K.H.p[1], met = (ang) => { eul(R, yw, ang, 0); mv(m, R, dx, dy, dz); m[0] += q[0]; m[1] += by; m[2] += q[2]; }; met(pm); const mx = sk.ha + sk.hb - 0.0008; for (let j = 0; j < 6 && hypot(m[0] - u[0], m[1] - u[1], m[2] - u[2]) > mx && pm > -1.2; j++) { pm -= 0.2; met(pm); } const kn = this.v[6], wt = G * (1 - fold), lv = 1 - 0.85 * S.fl * (1 - fold), q8 = Math.max(0.2, RH[8]); let m0, m1, m2; const knee = () => { m0 = m[0]; m1 = m[1]; m2 = m[2]; this.two(kn, u, m, sk.ha, sk.hb, mix(sin(hy0), RH[2], lv) + sx * sg * 0.18, RH[5] * lv + 0.1 + 0.16 * S.fl, mix(cos(hy0), q8, lv), r.gy + 0.02 * k, sg); }; knee();
        // a leg pushed together gives at the heel first, then the thigh stays where it is
        if (wt > 0.01) { const e = this.rise(kn, u, RH, sk.ha); if (e > -0.5) { pm += wt * min(0.75, (e + 0.5) * 0.85); met(pm); knee(); } this.level(kn, u, m, sk.ha, sk.hb, RH, wt, q[1] - r.gy); } p.miss = hypot(m[0] - m0, m[1] - m1, m[2] - m2);
        this.limb('H' + n + 'u', u, kn, sx, syy, sz, I.a); this.limb('H' + n + 'l', kn, m, sx, syy, sz, I.b); eul(R, yw, pm, 0); this.bone('H' + n + 'm', R, m[0], m[1], m[2]); const o = this.v[5]; mv(o, R, -dx, -dy, -dz); eul(R, yw, -sw * (walk ? 0.8 : 0.3) - 0.4 * fold - (air ? 0.8 * (1 - r.air) : 0), 0); this.bone('H' + n + 'p', R, m[0] + o[0], m[1] + o[1], m[2] + o[2]);
      }
    }
    r.first = false;
    // ---- out into the world
    toWorld(this.M, this.R, this.pos, sk.J, a.yaw, s, a.x - ox, a.y - oy, a.z - oz);
    return r;
  }
}
