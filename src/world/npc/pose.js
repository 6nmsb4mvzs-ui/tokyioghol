// How the people move. A pose is built the way a body does it: the feet are placed first (planted
// on the ground while they carry weight, rolling from the heel over the ball to the toes, swung
// through in between), the hips ride on the standing leg, the knees and ankles follow from that;
// the spine turns the shoulders against the hips, the arms hang from the shoulders and swing with a
// lag in the elbow and the wrist, the head stays level. On top of the walk, the stand, the bench and
// the ground lie the things people do with their upper body: talking with their hands, laughing,
// the phone (to look at, or at the ear), an umbrella, hands in the pockets, arms folded, a hand on
// the hip, working at a till. Everyone has their own gait.
//
// Local rotations are quaternions; helpers take angles x, y, z applied as Ry * Rx * Rz: +x leans the
// spine forward and swings a hanging limb back; +z swings a hanging limb toward +X. "L" is at -X.
// fk() turns a pose into one skin matrix per bone in the person's own frame; compose() puts that
// frame into the world every drawn frame, so somebody posed a few frames ago still glides along.
import { NB, BI, PARENT, REST, SHX, HPX } from '../../wear/rig.js';
import { fallAt, FALL_T, stepAt, along } from './falls.js';
import { moves, MK } from './moves.js';
import { idleAt, pickIdle, IDLE_T, Springs } from '../../wear/idles.js';
import { Clear, clearArms } from '../../wear/clear.js';

const TAU = Math.PI * 2, { sin, cos, max, min, abs, exp, sqrt, atan2, PI } = Math;
const clamp = (v, a, b) => (!(v > a) ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const fract = (x) => x - Math.floor(x);
const rnd01 = (a, b) => fract(sin(a * 127.1 + b * 311.7 + 0.5) * 43758.5453);
const wob = (t, s) => sin(t * 1.13 + s) * 0.5 + sin(t * 0.71 + s * 2.3) * 0.3 + sin(t * 2.31 + s * 4.1) * 0.2;

const THIGH = 0.43, SHIN = 0.39, ANKLE = 0.08, HEEL = 0.08, BALL = 0.13, HIP_Y = 0.95, UPPER = 0.27, FORE = 0.243;
const B = BI, SIDE = [
  { sd: -1, cl: B.clL, up: B.upL, lo: B.loL, hand: B.handL, i1: B.i1L, i2: B.i2L, f1: B.f1L, f2: B.f2L, t1: B.t1L, t2: B.t2L, th: B.thL, sh: B.shL, ft: B.ftL, to: B.toL },
  { sd: 1, cl: B.clR, up: B.upR, lo: B.loR, hand: B.handR, i1: B.i1R, i2: B.i2R, f1: B.f1R, f2: B.f2R, t1: B.t1R, t2: B.t2R, th: B.thR, sh: B.shR, ft: B.ftR, to: B.toR },
];

// the pose being built: local rotations and the offset of the hips
const Q = new Float32Array(NB * 4), OFF = [0, 0, 0];
const q4 = new Float32Array(4);
// quaternion of Ry * Rx * Rz
function qE(x, y, z, o, at = 0) {
  const a = cos(x / 2), b = sin(x / 2), c = cos(y / 2), d = sin(y / 2), e = cos(z / 2), f = sin(z / 2);
  o[at] = b * c * e + a * d * f; o[at + 1] = a * d * e - b * c * f; o[at + 2] = a * c * f - b * d * e; o[at + 3] = a * c * e + b * d * f;
  return o;
}
const rot = (b, x, y, z) => { qE(x, y, z, Q, b * 4); };
// a bone turned about its own length, after its other turns
const roll = (b, a) => { const o = b * 4, s = sin(a / 2), c = cos(a / 2), x = Q[o], y = Q[o + 1], z = Q[o + 2], w = Q[o + 3]; Q[o] = x * c - z * s; Q[o + 1] = y * c + w * s; Q[o + 2] = z * c + x * s; Q[o + 3] = w * c - y * s; };

// ---------------------------------------------------------------- arms
// an arm: rotation of the upper arm, elbow, twist (+ palm up; t swings the forearm along with it, r
// turns it about its own length only), wrist, fist 0..1
class Arm {
  constructor() { this.q = new Float32Array([0, 0, 0, 1]); this.e = 0; this.t = 0; this.hx = 0; this.hz = 0; this.g = 0.2; this.p = 0; this.r = 0; }
  mix(o, w) {
    if (w <= 0.001) return;
    const a = this.q, b = o.q, s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
    let l = 0;
    for (let i = 0; i < 4; i++) { a[i] += (b[i] * s - a[i]) * w; l += a[i] * a[i]; }
    l = 1 / sqrt(l); for (let i = 0; i < 4; i++) a[i] *= l;
    this.e += (o.e - this.e) * w; this.t += (o.t - this.t) * w; this.hx += (o.hx - this.hx) * w; this.hz += (o.hz - this.hz) * w; this.g += (o.g - this.g) * w; this.p += (o.p - this.p) * w; this.r += (o.r - this.r) * w;
  }
}
const ARM = [new Arm(), new Arm()], TMP = new Arm();
// from the shoulder: x swing (+ back), out (away from the body), elbow, twist, wrist, fist
function armFK(a, sd, x, out, e, t = 0, y = 0, hx = 0, hz = 0, g = 0.25) { qE(x, y * sd, out * sd, a.q); a.e = e; a.t = t; a.hx = hx; a.hz = hz; a.g = g; a.p = 0; a.r = 0; return a; }
// to a place in front of the chest: the wrist at (x outward, y, z) from the chest bone, the elbow
// towards (px outward, py, pz)
function armTo(a, sd, x, y, z, px, py, pz, t = 0, hx = 0, hz = 0, g = 0.3, p = 0) {
  return armD(a, x * sd - SHX * sd, y - 0.155, z + 0.01, px * sd, py, pz, t, hx, hz, g, p);
}
// the same from the shoulder joint: the wrist at (dx, dy, dz), the elbow towards (ox, oy, oz)
function armD(a, dx, dy, dz, ox, oy, oz, t, hx, hz, g, p) {
  let d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-4; dx /= d; dy /= d; dz /= d; d = clamp(d, 0.08, (UPPER + FORE) * 0.998);
  const ca = clamp((UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d), -1, 1), sa = sqrt(1 - ca * ca);
  const k = ox * dx + oy * dy + oz * dz; ox -= k * dx; oy -= k * dy; oz -= k * dz;
  const l = sqrt(ox * ox + oy * oy + oz * oz) || 1e-4; ox /= l; oy /= l; oz /= l;
  const ux = dx * ca + ox * sa, uy = dy * ca + oy * sa, uz = dz * ca + oz * sa;             // upper arm
  let fx = dx * d - ux * UPPER, fy = dy * d - uy * UPPER, fz = dz * d - uz * UPPER; const fl = sqrt(fx * fx + fy * fy + fz * fz) || 1; fx /= fl; fy /= fl; fz /= fl;
  const c = clamp(ux * fx + uy * fy + uz * fz, -1, 1), e = Math.acos(c);
  let zx = fx - c * ux, zy = fy - c * uy, zz = fz - c * uz; let zl = sqrt(zx * zx + zy * zy + zz * zz);
  if (zl < 1e-3) { zx = 0; zy = -uz * uy; zz = 1; const w = zy * uy + zz * uz; zx -= w * ux; zy -= w * uy; zz -= w * uz; zl = sqrt(zx * zx + zy * zy + zz * zz) || 1; }
  zx /= zl; zy /= zl; zz /= zl;
  // columns X = Y x Z, Y = -U, Z
  const yx = -ux, yy = -uy, yz = -uz, xx = yy * zz - yz * zy, xy = yz * zx - yx * zz, xz = yx * zy - yy * zx;
  matQ(xx, yx, zx, xy, yy, zy, xz, yz, zz, a.q);
  a.e = e; a.t = t; a.hx = hx; a.hz = hz; a.g = g; a.p = p; a.r = 0;
  return a;
}
function matQ(a, b, c, d, e, f, g, h, i, o) {
  const t = a + e + i; let s;
  if (t > 0) { s = 0.5 / sqrt(t + 1); o[3] = 0.25 / s; o[0] = (h - f) * s; o[1] = (c - g) * s; o[2] = (d - b) * s; }
  else if (a > e && a > i) { s = 2 * sqrt(1 + a - e - i); o[3] = (h - f) / s; o[0] = 0.25 * s; o[1] = (b + d) / s; o[2] = (c + g) / s; }
  else if (e > i) { s = 2 * sqrt(1 + e - a - i); o[3] = (c - g) / s; o[0] = (b + d) / s; o[1] = 0.25 * s; o[2] = (f + h) / s; }
  else { s = 2 * sqrt(1 + i - a - e); o[3] = (d - b) / s; o[0] = (c + g) / s; o[1] = (f + h) / s; o[2] = 0.25 * s; }
}

// Each person's own way of moving, from seven numbers 0..1
export function gaitOf(h) {
  return {
    swing: 0.24 + h[0] * 0.24,      // arms
    stride: 0.93 + h[1] * 0.16,
    bounce: 0.6 + h[2] * 0.8,
    slouch: h[3] * 0.13 - 0.02,
    sway: 0.6 + h[4] * 0.9,         // hips
    elbow: 0.12 + h[5] * 0.22,
    turnOut: 0.03 + h[6] * 0.14,
    width: 0.082 + h[6] * 0.03,
    lag: 0.1 + h[0] * 0.25,
  };
}

// the foot on the ground from touch-down (u 0) to toe-off (1): heel, flat, over the ball
const fs = { y: 0, z: 0, p: 0 }, fe = { y: 0, z: 0, p: 0 };
function stance(u, range, off, pStrike, pOff, o) {
  const z = range * (0.5 - u) + off, p = u < 0.5 ? pStrike * (1 - sstep(0, 0.17, u)) : pOff * Math.pow(sstep(0.44, 1.04, u), 1.45) * 1.02, c = cos(p), s = sin(p);
  if (p < 0) { o.y = ANKLE * c - HEEL * s; o.z = z - HEEL + ANKLE * s + HEEL * c; } else { o.y = ANKLE * c + BALL * s; o.z = z + BALL + ANKLE * s - BALL * c; }
  o.p = p;
}
// feet: x, y, z of the ankle, pitch (+ heel up), yaw, how far the toes stay flat
const F = [new Float32Array(6), new Float32Array(6)];
const addF = (i, w, x, y, z, p, yaw, toe) => { const f = F[i]; f[0] += x * w; f[1] += y * w; f[2] += z * w; f[3] += p * w; f[4] += yaw * w; f[5] += toe * w; };
// hips and spine angles, summed over the layers
const V = new Float32Array(15);          // hips, spine, chest, neck, head
const addV = (k, x, y, z, w) => { V[k * 3] += x * w; V[k * 3 + 1] += y * w; V[k * 3 + 2] += z * w; };

// what people do with themselves standing, and sitting
// (in a scene of the story only the quiet ones)
const QUIET = [['scratch', 2], ['neck', 2], ['hair', 2], ['nose', 1.4], ['sleeve', 1.6], ['roll', 1.2], ['sigh', 1.4], ['watch', 1.6], ['hands', 0.7], ['cold', 0.6], ['eyes', 0.8]];
const STANDS = [['scratch', 2], ['neck', 2], ['hair', 2], ['nose', 1.4], ['sleeve', 1.6], ['roll', 1.2], ['sigh', 1.4], ['watch', 1.6], ['hands', 0.7], ['cold', 0.6], ['eyes', 0.8], ['yawn', 1], ['wipe', 0.8], ['dust', 1], ['knuckles', 0.7], ['up', 1.1], ['behind', 1], ['toes', 1.2], ['tap', 1.4], ['pat', 1], ['chin', 1.1], ['ear', 1.2], ['back', 0.7], ['leg', 0.7], ['swing', 0.7]], SITQ = [['hands', 1.2], ['scratch', 1.6], ['neck', 2], ['eyes', 1.4], ['sigh', 2], ['thumb', 2.4], ['hair', 1.4], ['nose', 1]], SITS = [['hands', 1.2], ['scratch', 1.6], ['neck', 2], ['eyes', 1.4], ['sigh', 2], ['thumb', 2.4], ['hair', 1.4], ['nose', 1], ['ear', 1], ['chin', 1.2], ['yawn', 0.9], ['knuckles', 0.6], ['up', 0.6], ['tap', 1]];
// what somebody standing about does with their arms for a while
const IDLES = ['hang', 'pockets', 'cross', 'hip', 'clasp', 'strap', 'hair'];

// The pose of person n at time t. n.k holds the weights of what they do (eased here towards n.kt):
// walk, sit, gnd, talk, laugh, phone, call, umb, carry, pockets, till; n.ph the gait phase (the left
// foot lands at 0, the right at 0.5), n.v the speed, n.G the gait, n.seat the height of a bench,
// n.look [yaw, pitch] of the head, n.lean how far a hurried walk leans, n.extra further turns.
export function posePerson(n, t, dt) {
  const G = n.G, K = n.k, T = n.kt, s0 = n.seed2 || 0, sc = n.sc || 1, S = n.S, legK = n.legK || 1;
  const e = 1 - exp(-dt * 5.5);
  for (const key in T) K[key] = (K[key] || 0) + (T[key] - (K[key] || 0)) * e;
  const wW = smoothW(K.walk), wS = smoothW(K.sit), wG = smoothW(K.gnd), w0 = max(0, 1 - wW - wS - wG);
  Q.fill(0); for (let b = 0; b < NB; b++) Q[b * 4 + 3] = 1;
  V.fill(0); F[0].fill(0); F[1].fill(0);
  let ox = 0, oy = 0, oz = 0, girL = 0, girR = 0, shuL = 0, shuR = 0;        // hips offset, shoulder girdles (forward)
  for (const a of ARM) { a.q[0] = a.q[1] = a.q[2] = 0; a.q[3] = 1; a.e = a.t = a.hx = a.hz = a.p = 0; a.g = 0.25; }
  // posture
  addV(1, G.slouch, 0, 0, 1); addV(2, G.slouch * 0.7, 0, 0, 1); addV(3, G.slouch * 0.5, 0, 0, 1); addV(4, -G.slouch * 1.6, 0, 0, 1);
  let armW = 0;
  const br = sin(t * 1.55 + s0);
  addV(2, -br * 0.012, 0, 0, 1);

  // ---- standing: the weight rests on one leg and changes over now and then, with a small step
  if (w0 > 0.001) {
    const per = 6 + rnd01(s0, 1) * 5, q = t / per + s0, i0 = Math.floor(q), u = q - i0;
    const st = (i, k) => rnd01(i + s0 * 3.3, k);
    const chg = sstep(0, 0.09, u), prev = st(i0 - 1, 2) < 0.5 ? -1 : 1, cur = st(i0, 2) < 0.5 ? -1 : 1;
    const side = lerp(prev, cur, sstep(0, 0.16, u)) * (0.75 + 0.25 * sin(t * 0.3 + s0));     // -1 left leg, 1 right
    ox += side * 0.034 * w0; oy += (-0.006 - 0.004 * abs(side)) * w0;
    addV(0, 0.01, side * 0.05, side * 0.045, w0); addV(1, 0, -side * 0.03, -side * 0.055, w0); addV(2, 0, side * 0.01, -side * 0.012 + 0.008 * wob(t * 0.4, s0), w0);
    addV(4, 0.02 * wob(t * 0.35, s0 + 4), 0, side * 0.015, w0);
    for (let i = 0; i < 2; i++) {
      const sd = i ? 1 : -1, rest = clamp(-side * sd, 0, 1);
      const at = (k) => { const r = clamp((k === i0 ? cur : prev) * -sd, 0, 1); return [sd * (G.width - 0.006 + st(k, 5 + i) * 0.018 + r * 0.03), 0.015 + r * (st(k, 7 + i) * 0.11 - 0.02) - 0.01]; };
      const a = at(i0 - 1), b = at(i0), mv = max(0, sin(PI * chg)) * min(1, abs(a[0] - b[0]) * 25 + abs(a[1] - b[1]) * 12);
      addF(i, w0, lerp(a[0], b[0], chg), ANKLE + 0.02 * mv + 0.012 * rest * st(i0, 11), lerp(a[1], b[1], chg), 0.1 * mv + 0.12 * rest * st(i0, 11), sd * (G.turnOut + 0.1 + rest * 0.16), 1);
    }
    // the arms: hanging, or one of the ways to stand
    if (n.idleK !== i0 && !(n.kt.phone > 0.5) && !(n.kt.call > 0.5)) {
      n.idleK = i0; const r = st(i0, 20); let k = r < 0.42 ? 'hang' : IDLES[1 + Math.floor(rnd01(i0, s0 + 21) * 6)];
      if (n.noIdle || (k === 'strap' && !n.bagR) || (k === 'hair' && !n.longHair)) k = 'hang';
      n.idle = k;
    }
    armW += w0;
    for (let i = 0; i < 2; i++) {
      const sd = i ? 1 : -1, z = clamp(side * sd, -1, 1);
      armFK(TMP, sd, 0.02 + 0.03 * wob(t * 0.31, s0 + i * 7), 0.085 + 0.02 * max(0, z) + br * 0.006, G.elbow + 0.08 * max(0, -z), 0.12, 0, -0.06, 0.03, 0.3 + 0.1 * wob(t * 0.2, s0 + i)); TMP.r = -0.35; ARM[i].mix(TMP, w0 / armW);
    }
  }
  // ---- walking and running
  if (wW > 0.001) {
    const w = wW, v = clamp(n.v, 0.02, 4) / sc, run = sstep(1.95, 3.1, n.v), beta = lerp(0.6, 0.3, run), str = n.strideM || 1.36, amp = clamp(v / 1.15, 0.25, 1.15);
    const range = str * beta * lerp(1, 0.8, run), off = lerp(-0.05, -0.12, run), pS = lerp(-0.2 - 0.12 * min(1, v / 1.4), -0.05, run), pO = lerp(0.72 + 0.32 * min(1, v / 1.4), 0.95, run), lift = lerp(0.055 + 0.02 * G.bounce, 0.26, run);
    for (let i = 0; i < 2; i++) {
      const sd = i ? 1 : -1, ph = fract(n.ph + i * 0.5); let y, z, p, toe;
      if (ph < beta) { stance(ph / beta, range, off, pS, pO, fs); y = fs.y; z = fs.z; p = fs.p; toe = 1; } else {
        const q = (ph - beta) / (1 - beta);
        stance(1, range, off, pS, pO, fs); stance(0, range, off, pS, pO, fe);
        z = lerp(fs.z, fe.z, smoother(q)); y = lerp(fs.y, fe.y, q) + lift * Math.pow(sin(PI * Math.pow(q, lerp(1, 0.62, run))), 1.2);
        const pm = lerp(0.14, 0.55, run); p = q < 0.5 ? lerp(fs.p, pm, sstep(0, 0.5, q)) : lerp(pm, fe.p, sstep(0.5, 1, q)); toe = 1 - sstep(0, 0.25, q);
      }
      addF(i, w, sd * lerp(G.width, 0.06, run) + 0.006 * wob(t * 0.9, s0 + i * 5), y, z, p, sd * G.turnOut, toe);
    }
    const ph = n.ph * TAU, sn = sin(ph), cs = cos(ph);
    // the hips over the standing leg (see the player's walk in player/anim.js)
    let H = 0;
    for (let k = -2; k <= 2; k++) {
      const u = fract((n.ph + k * 0.03) * 2) * 0.5 / beta;
      stance(min(u, 1), range, off, pS, pO, fs);
      const kn = 0.1 + 0.2 * exp(-(((u - 0.2) / 0.13) ** 2)) + 0.05 * sstep(0.7, 0.86, u), a = THIGH * legK, b = SHIN * legK;
      H += fs.y + sqrt(max(0.1, a * a + b * b + 2 * a * b * cos(kn) - fs.z * fs.z));
    }
    const hyW = H / 5 + 0.05 - HIP_Y * legK, hyR = -0.022 + 0.042 * cos(2 * TAU * (n.ph - (beta * 0.5 + 0.25)));
    oy += lerp(hyW, hyR, run) * w; ox += -sn * 0.022 * G.sway * amp * w * (1 - run * 0.5);
    const hy = cs * lerp(0.1, 0.15, run) * amp, hz = -sin(ph) * 0.05 * G.sway * amp, lean = 0.015 + (n.lean || 0) + 0.02 * max(0, v - 1.1) + run * 0.14, tw = cos(ph - 0.3) * lerp(0.08, 0.16, run) * amp;
    addV(0, 0.03 + run * 0.06, hy, hz, w); addV(1, lean + cos(ph * 2) * 0.012 * amp, -hy * 0.6 - tw * 0.35, -hz * 0.8, w); addV(2, lean * 0.4, -hy * 0.7 - tw * 0.65, -hz * 0.35 + sin(ph * 2 - 0.5) * 0.01, w);
    const ry = hy * 0.3 + tw; addV(3, -lean * 0.5, ry * 0.45, 0, w); addV(4, -lean * 0.8 - 0.02 + cos(ph * 2) * 0.018 * amp, ry * 0.45, hz * 0.1, w);
    armW += w;
    // no two steps are the same, one arm always swings more than the other, and the eyes wander
    const sw0 = lerp(G.swing, 0.72, run) * amp * (1 + 0.13 * wob(t * 0.55, s0 + 2)); addV(4, 0.02 * wob(t * 0.47, s0 + 9), 0.09 * wob(t * 0.23, s0 + 6), 0.012 * wob(t * 0.31, s0 + 1), w * (1 - run));
    for (let i = 0; i < 2; i++) { const sw = sw0 * lerp(0.72 + 0.5 * rnd01(s0, 31 + i), 1, run);
      const sd = i ? 1 : -1, o = i ? PI : 0, a = cos(ph - G.lag + o), al = cos(ph - G.lag - 0.55 + o), fwd = max(0, -a), fl = max(0, -al), bl = max(0, al), hold = i ? clamp(K.carry || 0, 0, 1) : 0, k = 1 - hold * 0.8;
      armFK(TMP, sd, lerp(-0.01, -0.16, run) + a * sw * k, lerp(0.085 + (bl * 0.03 - fwd * 0.045) * amp, 0.16, run), lerp((G.elbow + 0.06 + (fl * 0.27 - bl * 0.05) * amp) * lerp(1, 0.35, hold), 1.4 + fwd * 0.3 - max(0, a) * 0.3, run),
        lerp(0.15, 0.4, run), lerp(-0.12 * fwd * amp, -0.3, run), lerp(-0.07 + 0.12 * sin(ph - 1.4 + o) * amp, 0.05, run), 0.04, lerp(0.42 + 0.08 * fl * amp, 0.85, run)); TMP.r = lerp(-0.45 - 0.25 * fwd, -0.15, run); ARM[i].mix(TMP, w / armW);
      if (i) girR += -a * 0.1 * amp * w * k; else girL += -a * 0.1 * amp * w;
    }
  }
  // going round a corner: the head goes first, the shoulders follow, the body leans in
  if (n.yaw !== undefined && dt > 0) { const y1 = n.yaw, dy = n.yw0 === undefined ? 0 : Math.atan2(sin(y1 - n.yw0), cos(y1 - n.yw0)) / max(dt, 1e-3); n.yw0 = y1; n.yr = (n.yr || 0) + (clamp(dy, -4, 4) - (n.yr || 0)) * (1 - exp(-dt * 7)); const r = n.yr, lead = clamp(r * 0.11, -0.32, 0.32) * (1 - wS) * (1 - wG); addV(4, 0, lead * 0.65, 0, 1); addV(3, 0, lead * 0.35, 0, 1); addV(2, 0, lead * 0.3, 0, 1); addV(0, 0, 0, -clamp(r * min(n.v, 3) * 0.022, -0.09, 0.09), wW); }
  // ---- sitting on a bench or a chair
  if (wS > 0.001) {
    const w = wS, H = ((n.seat || 0.45) + 0.085) / sc, sp = 0.05 + rnd01(s0, 3) * 0.09, tuck = rnd01(s0, 4), back = n.back ? 1 : 0;
    oy += (H + 0.05 - HIP_Y * legK) * w; oz += -0.06 * w;
    addV(0, -0.12 - back * 0.12, 0.03 * wob(t * 0.2, s0), 0, w); addV(1, 0.08 + 0.05 * wob(t * 0.17, s0 + 2) - back * 0.02, 0, 0.02 * wob(t * 0.23, s0), w); addV(2, 0.06 + back * 0.04, 0, 0, w); addV(4, 0.02, 0, 0, w);
    for (let i = 0; i < 2; i++) { const sd = i ? 1 : -1, f = i === (tuck > 0.5 ? 1 : 0) ? 0.08 : -0.03; addF(i, w, sd * (0.09 + sp), ANKLE + (f < 0 ? 0.015 : 0), 0.36 * legK + f - 0.06, f < 0 ? 0.12 : 0, sd * (0.1 + sp), 1); }
    armW += w;
    for (let i = 0; i < 2; i++) ARM[i].mix(armTo(TMP, i ? 1 : -1, 0.12 + sp * 0.5, -0.17 + 0.01 * wob(t * 0.4, s0 + i), 0.27, 1, -0.4, -0.5, 0.0, 0.25, 0, 0.18), w / armW);
  }
  // ---- sitting on the ground: knees up, arms round them; or legs out, leaning back on the hands
  if (wG > 0.001) {
    const w = wG, gv = n.gv;
    oy += (0.115 / sc + 0.05 - HIP_Y * legK) * w; oz += (gv === 1 ? -0.2 : -0.12) * w;
    if (gv === 2) {
      addV(0, -0.02, 0, 0, w); addV(1, 0.16, 0.05 * sin(t * 0.3 + s0), 0, w); addV(2, 0.1, 0, 0, w); addV(4, -0.1, 0, 0, w);
      addF(0, w, 0.07, 0.075, 0.19, 0.25, -1.35, 0); addF(1, w, -0.1, 0.085, 0.27, 0.25, 1.35, 0);
    } else if (gv) {
      addV(0, -0.35, 0, 0, w); addV(1, -0.05, 0, 0, w); addV(2, 0.12, 0, 0, w); addV(4, 0.16, 0, 0, w);
      addF(0, w, -0.12, ANKLE + 0.01, 0.6, -0.35, -0.3, 0); addF(1, w, 0.14, ANKLE, 0.33, 0, 0.15, 1);
    } else {
      addV(0, -0.12, 0, 0, w); addV(1, 0.3, 0, 0, w); addV(2, 0.22, 0, 0, w); addV(3, -0.1, 0, 0, w); addV(4, -0.25, 0, 0, w);
      addF(0, w, -0.072, ANKLE, 0.33, 0, -0.04, 1); addF(1, w, 0.072, ANKLE, 0.35, 0, 0.06, 1);
    }
    armW += w; if (!gv) trunk(oy, oz, legK);
    // (round the outside of the knees, one hand holds the other wrist in front of the shins)
    const round = (sd, i) => { inChest(0, i ? 0.27 * legK : 0.33 * legK, i ? 0.355 : 0.33); return armTo(TMP, sd, i ? -0.005 : 0.015, tc[0], tc[1], 1, -0.1, -0.1, 0, 0.1, -0.35, 0.4); };
    for (let i = 0; i < 2; i++) { const sd = i ? 1 : -1; ARM[i].mix(gv === 2 ? armTo(TMP, sd, i ? 0.12 : 0.05, -0.27, i ? 0.24 : 0.22, 1, -0.4, -0.3, 0.25, 0.1, -0.2, 0.3) : gv ? armTo(TMP, sd, 0.24, -0.36, -0.2, 0.6, 0, -1, -0.4, -1.1, 0, 0.05) : round(sd, i), w / armW); }
  }

  // ---- what the upper body does besides
  const still = 1 - wW, idle = n.idle, busy = clamp((K.phone || 0) + (K.call || 0) + (K.umb || 0) + (K.carry || 0) + (K.till || 0) + (K.trim || 0) + (K.rail || 0) + (K.hold || 0) + (K.mix || 0) + (K.pour || 0) + (K.eat || 0) + (K.sip || 0) + (K.dance || 0) + (K.strap || 0) + (n.mb || 0) + (K.talk || 0) * 0.7, 0, 1);
  // the ways to stand, each eased in and out
  for (let i = 1; i < IDLES.length; i++) { const k = IDLES[i], key = 'i_' + k, on = (idle === k && w0 > 0.5) || (k === 'pockets' && T.pockets > 0.5 && wS < 0.5 && wG < 0.5); K[key] = (K[key] || 0) + ((on ? 1 : 0) - (K[key] || 0)) * (1 - exp(-dt * 3.2)); }
  let w = smoothW(K.i_pockets) * (1 - busy);
  if (w > 0.002) for (let i = 0; i < 2; i++) ARM[i].mix(armTo(TMP, i ? 1 : -1, 0.185, -0.235, 0.075 + ARM[i].q[0] * 0.05, 1, -0.1, -0.75, 0.1, 0.35, 0.05, 0.35, 1), w);
  w = smoothW(K.i_cross) * (1 - busy) * still;
  if (w > 0.002) { ARM[0].mix(armTo(TMP, -1, -0.09, 0.0, 0.2, 1, -0.6, 0.1, -0.2, 0, -0.1, 0.3), w); ARM[1].mix(armTo(TMP, 1, -0.1, -0.045, 0.175, 1, -0.55, 0.15, 0.1, 0.1, 0, 0.4), w); addV(1, -0.03, 0, 0, w); }
  w = smoothW(K.i_hip) * (1 - busy) * still;
  if (w > 0.002) { const i = rnd01(s0, 31) < 0.5 ? 0 : 1; ARM[i].mix(armTo(TMP, i ? 1 : -1, 0.19, -0.17, 0.02, 1, 0.05, -0.6, -0.6, 0.5, -1.1, 0.3), w); addV(0, 0, 0, (i ? 1 : -1) * 0.03, w); }
  w = smoothW(K.i_clasp) * (1 - busy) * still;
  if (w > 0.002) for (let i = 0; i < 2; i++) ARM[i].mix(armTo(TMP, i ? 1 : -1, 0.05, -0.235 - i * 0.022, 0.215 + i * 0.012, 1, -0.25, -0.35, 0.1, 0.15, -0.3, 0.45), w);
  // at somebody's hair: one hand holds a strand, the other cuts
  w = smoothW(K.trim || 0);
  if (w > 0.002) { const c = sin(t * 5.2), d = sin(t * 0.9 + s0); ARM[0].mix(armTo(TMP, -1, 0.07 + 0.02 * d, -0.1 + 0.03 * sin(t * 1.3), 0.33, 1, -0.4, -0.2, 0.1, 0.2, -0.1, 0.5), w); ARM[1].mix(armTo(TMP, 1, 0.06 - 0.03 * d, -0.08 + 0.02 * sin(t * 1.1 + 1) + 0.006 * c, 0.34 + 0.012 * c, 1, -0.4, -0.25, 0.1, 0.2, -0.1, 0.45 + 0.12 * c), w); addV(4, 0.16, 0, 0, w); }
  w = smoothW(K.i_strap) * (1 - busy);
  if (w > 0.002) ARM[1].mix(armTo(TMP, 1, 0.125, 0.02, 0.17, 1, -0.7, -0.1, 0.4, -0.2, 0, 0.75), w);
  w = smoothW(K.i_hair) * (1 - busy) * still;
  if (w > 0.002) { const c = 0.5 + 0.5 * sin(t * 1.4 + s0); ARM[0].mix(armTo(TMP, -1, 0.1, 0.33 - c * 0.12, 0.06 + c * 0.03, 1, -0.35, 0.5, 0.5, -0.3, 0, 0.35), w * 0.95); addV(4, 0.03, 0.12, -0.08, w); }

  w = clamp(K.talk || 0, 0, 1);
  if (w > 0.002) {
    // the hands come up to make a point, together or by turns; nods and tilts with it
    const g1 = max(0, sin(t * 0.93 + s0 * 3)) ** 2, g2 = max(0, sin(t * 0.71 + s0 * 5 + 2)) ** 2, b1 = sin(t * 5.1 + s0), b2 = sin(t * 4.3 + s0 * 2);
    ARM[1].mix(armTo(TMP, 1, 0.21 + 0.05 * b2, -0.1 + 0.035 * b1, 0.24 + 0.03 * b2, 0.7, -1, -0.4, 0.7 + 0.25 * b1, -0.2 + 0.25 * b1, 0, 0.12), g1 * w * (1 - clamp((K.umb || 0) + (K.carry || 0), 0, 1)) * 0.95);
    ARM[0].mix(armTo(TMP, -1, 0.2 + 0.04 * b1, -0.12 + 0.03 * b2, 0.23, 0.7, -1, -0.4, 0.6 + 0.2 * b2, -0.2 - 0.2 * b2, 0, 0.15), g2 * w * 0.9);
    addV(4, 0.05 * sin(t * 2.3 + s0) * (0.4 + g1), 0.07 * sin(t * 0.6 + s0), 0.05 * sin(t * 0.8 + s0), w); addV(2, 0, 0.05 * (g1 - g2), 0, w); addV(1, 0.03 * (g1 + g2), 0, 0, w);
  }
  w = clamp(K.laugh || 0, 0, 1);
  if (w > 0.002) {
    const q = sin(t * 14) * 0.025; addV(4, -0.2 + q, 0, 0.04, w); addV(2, 0.05 + q, 0, 0, w); addV(1, 0.06, 0, 0, w); girL += 0.02 * w; girR += 0.02 * w;
    ARM[0].mix(rnd01(s0, 8) < 0.5 ? armTo(TMP, -1, 0.0, -0.13, 0.17, 1, -0.5, 0, -0.1, 0.1, 0, 0.3) : armTo(TMP, -1, 0.045, 0.27, 0.16, 0.9, -0.8, 0.1, 0.2, -0.3, 0, 0.3), w * 0.9);
  }
  w = smoothW(K.phone);
  if (w > 0.002) {
    // the phone in front of the chest, the thumb busy, the head bent over it
    ARM[1].mix(armTo(TMP, 1, 0.075, 0.0, 0.24, 0.8, -1, -0.15, 0.72, 0.12, 0.05, 0.42, 0.25 + 0.2 * max(0, sin(t * 6 + s0))), w);
    addV(4, 0.3, -0.06, 0, w); addV(3, 0.14, 0, 0, w); addV(2, 0.03, 0, 0, w);
  }
  w = smoothW(K.call);
  if (w > 0.002) { ARM[1].mix(armTo(TMP, 1, 0.118, 0.318, 0.045, 1, -0.75, 0.25, 0.15, 0.1, 0.35, 0.4), w); addV(4, 0.02, 0, 0.1, w); }
  w = smoothW(K.umb);
  if (w > 0.002) ARM[1].mix(armTo(TMP, 1, 0.17, -0.12, 0.19, 0.9, -1, -0.5, 0.1, -0.15, -0.1, 0.85), w);
  w = smoothW(K.till);
  if (w > 0.002) {
    // behind a counter: hands on it, one now and then busy with the till
    const b = sstep(0.2, 0.6, wob(t * 0.55, s0)), tap = b * 0.02 * max(0, sin(t * 7));
    ARM[1].mix(armTo(TMP, 1, 0.16 - 0.05 * b, -0.19 + 0.05 * b - tap, 0.29 + 0.05 * b, 1, -0.5, -0.6, -0.55, -0.55 + 0.2 * b, 0, 0.15), w);
    ARM[0].mix(armTo(TMP, -1, 0.17, -0.2, 0.28, 1, -0.5, -0.6, -0.55, -0.6, 0, 0.12), w); addV(1, 0.06, 0, 0, w); addV(4, 0.12 * b, 0, 0, w);
  }
  w = smoothW(K.rail);
  if (w > 0.002) {
    // at a rail: one hand holds on, the other slides the hangers along; now and then a piece is
    // held out and looked at
    const c = (t * 0.23 + s0 * 1.7) % 1, sl = c < 0.7 ? (c / 0.7 * 5) % 1 : 0, look = sstep(0.7, 0.78, c) * (1 - sstep(0.93, 1, c)), go = c < 0.7 ? sstep(0, 0.55, sl) - sstep(0.7, 1, sl) : 0;
    ARM[1].mix(armTo(TMP, 1, 0.03 + 0.17 * go + 0.03 * look, 0.12 - 0.05 * look, 0.33 + 0.02 * look, 1, -0.7, -0.35, -0.15, 0.7 - 0.4 * look, 0.05, 0.4), w);
    ARM[0].mix(armTo(TMP, -1, 0.13 - 0.05 * look, 0.12 - 0.27 * look, 0.31 - 0.03 * look, 1, -0.65, -0.4, 0.05, 0.6 - 0.3 * look, 0.05, 0.42), w);
    addV(4, 0.12 + 0.12 * look, -0.08 + 0.16 * go * (1 - look), 0.05 * look, w); addV(1, 0.05, 0.05 * (go - 0.5), 0, w);
  }
  w = clamp(K.carry || 0, 0, 1);
  if (w > 0.002) ARM[1].mix(armFK(TMP, 1, ARM[1].q[0] * 0.6 + 0.02, 0.13, 0.08, 0, 0, -ARM[1].q[0] * 0.9 + 0.05, -0.13, 0.9), w * (1 - clamp(K.umb || 0, 0, 1)));
  w = smoothW(K.give);
  if (w > 0.002) { ARM[1].mix(armTo(TMP, 1, 0.1, 0.0, 0.42, 0.8, -1, -0.2, 0.9, 0, 0, 0.3), w); addV(1, 0.1, 0, 0, w); }
  // the hands at a place in the person's own frame: carrying a dish, setting it down (n.hold: { x, y, z,
  // r: half its width, down: the back bends as far as the arms need, one: the right hand alone })
  w = smoothW(K.hold);
  if (w > 0.002 && n.hold) {
    const h = n.hold; bend(h, V, w * (h.down || 0), legK); if (h.down) oy -= 0.05 * w * h.down * sstep(1.0, 0.75, h.y); trunk(oy, oz, legK);
    for (let i = 0; i < 2; i++) { if (h.one && !i) continue; const sd = i ? 1 : -1; inChest(h.x, h.y, h.z); ARM[i].mix(armTo(TMP, sd, sd * h.x + h.r + 0.012, tc[0] - 0.012, tc[1] - 0.055, 1, -0.95, -0.35, h.one ? -0.1 : 0.75, 0.1, 0, h.one ? 0.4 : 0.16), w); }
    addV(4, 0.1 + 0.2 * (h.down || 0), 0, 0, w);
  }
  // a hand up in a strap, the body giving a little with the car (n.strapY: how high, n.strapS: which hand)
  w = smoothW(K.strap);
  if (w > 0.002) {
    const i = n.strapS ? 1 : 0, sd = i ? 1 : -1, q = sin(t * 1.7 + s0 * 5) + 0.6 * sin(t * 2.9 + s0); addV(1, 0, 0, 0.012 * q, w); addV(0, 0.008 * sin(t * 1.3 + s0), 0, 0.01 * q, w); trunk(oy, oz, legK); inChest(sd * 0.13, n.strapY || 1.6, 0.2);
    ARM[i].mix(armTo(TMP, sd, 0.13, tc[0], tc[1], 1, -0.55, 0.3, 0.1, -0.12, 0, 0.75), w);
  }
  // shaking a drink beside the shoulder; pouring one
  w = smoothW(K.mix);
  if (w > 0.002) {
    const q = sin(t * 23), q2 = sin(t * 23 + 1.2); ARM[1].mix(armTo(TMP, 1, 0.05 + 0.012 * q2, 0.205 + 0.05 * q, 0.235 + 0.035 * q2, 1, -0.55, -0.2, 0.1, -0.25 + 0.2 * q, -0.1, 0.5), w); ARM[0].mix(armTo(TMP, -1, 0.045 - 0.012 * q2, 0.075 + 0.05 * q, 0.265 + 0.035 * q2, 1, -0.8, 0.0, 0.5, 0.15 + 0.2 * q, 0.1, 0.5), w);
    addV(2, 0.01 * q, -0.1, 0.02 * q2, w); addV(4, -0.03 + 0.012 * q, 0.1, 0.05, w);
  }
  w = smoothW(K.pour);
  if (w > 0.002 && n.pourAt) { const h = n.pourAt; bend(h, V, w * 0.7, legK); trunk(oy, oz, legK); inChest(h.x, h.y, h.z); ARM[1].mix(armTo(TMP, 1, h.x + 0.13, tc[0] + 0.1, tc[1] - 0.08, 1, -0.25, -0.5, -0.5, 0.2, 0.1, 0.62), w); addV(4, 0.2, 0, 0, w); }
  // at a table with something on it: the hand goes down to it and up to the mouth, the other lies beside it
  w = smoothW(K.eat);
  if (w > 0.002) {
    const per = 3.4 + rnd01(s0, 41) * 2.2, q = t / per + s0 * 1.3, c = q - Math.floor(q), n0 = Math.floor(q), rest = rnd01(n0, s0 + 42) < 0.34, u = rest ? 0 : sstep(0.3, 0.46, c) * (1 - sstep(0.56, 0.74, c)), dn = rest ? 0 : sstep(0.04, 0.16, c) * (1 - sstep(0.24, 0.36, c)), hi = rnd01(s0, 43) * 0.03;
    addV(1, 0.08 + 0.09 * dn + 0.04 * u, 0, 0, w); addV(4, 0.16 + 0.12 * dn - 0.06 * u, 0, 0, w); addV(3, 0.05 + 0.06 * u, 0, 0, w); if (c > 0.7 && !rest) addV(4, 0.014 * sin(t * 11), 0, 0, w);
    ARM[1].mix(armTo(TMP, 1, 0.1 - 0.075 * u, -0.17 - 0.05 * dn + (0.395 + hi) * u, 0.33 + 0.02 * dn - 0.125 * u, 1, -0.65, -0.2 + 0.3 * u, 0.0 + 0.55 * u, 0.1 - 0.35 * u, 0.05, 0.5), w); ARM[0].mix(armTo(TMP, -1, 0.15, -0.2, 0.31, 1, -0.5, -0.55, -0.45, -0.35, 0, 0.15), w * 0.9);
  }
  // with a glass before them (n.glass, in their own frame): the hand goes to it, lifts it to the
  // mouth, tips it, puts it back; n.held: how much the glass follows the hand, n.tip: its tilt
  w = smoothW(K.sip); n.held = 0;
  if (w > 0.002 && n.glass) {
    const per = 9 + rnd01(s0, 51) * 7, q = t / per + s0 * 1.7, c = (q - Math.floor(q)) * per, g = n.glass, rc = sstep(0.1, 0.75, c) * (1 - sstep(4.1, 4.8, c)), up = sstep(0.85, 1.75, c) * (1 - sstep(2.9, 3.9, c)), tp = sstep(1.7, 2.1, c) * (1 - sstep(2.7, 3.0, c));
    addV(1, 0.06 + 0.1 * rc * (1 - up), 0, 0, w); addV(4, 0.08 * (1 - up) - 0.14 * tp, 0, 0, w); trunk(oy, oz, legK); inChest(g.x + 0.03, g.y, g.z - 0.015); const gx = g.x + 0.035, gy = tc[0], gz = tc[1], x0 = lerp(0.15, gx, rc), y0 = lerp(-0.2, gy, rc), z0 = lerp(0.29, gz, rc);
    ARM[1].mix(armTo(TMP, 1, lerp(x0, 0.045, up), lerp(y0, 0.205 + 0.02 * tp, up), lerp(z0, 0.215, up), 1, -0.6, -0.3 + 0.2 * up, lerp(-0.45, 0.25, max(rc, up)), lerp(-0.35, 0.05, rc) - 0.25 * tp, 0.05, lerp(0.15, 0.55, rc)), w); ARM[0].mix(armTo(TMP, -1, 0.15, -0.2, 0.31, 1, -0.5, -0.55, -0.45, -0.35, 0, 0.15), w * 0.8);
    n.held = w > 0.7 ? sstep(0.72, 0.86, c) * (1 - sstep(3.95, 4.1, c)) : 0; n.tip = 0.75 * tp * n.held;
  }
  // dancing (124 beats a minute, as the club plays): the knees give on the beat, the weight goes from
  // foot to foot, the arms do what this person's arms do
  w = smoothW(K.dance);
  if (w > 0.002) {
    const b = t * 2.0667 + (s0 % 1) * 0.12, ph = b * TAU, d = 0.5 - 0.5 * cos(ph), sw = sin(ph / 2), kind = Math.floor(rnd01(s0, 61) * 4), amp = 0.7 + rnd01(s0, 62) * 0.6, slow = 0.5 + 0.5 * sin(t * 0.37 + s0 * 9), tw = sin(ph / 4 + s0) * 0.16 * amp;
    oy -= (0.028 + 0.04 * d) * amp * w; ox += 0.055 * sw * amp * w; addV(0, 0.05, tw, -0.06 * sw * amp, w); addV(1, 0.06 + 0.05 * d, -tw * 0.7, 0.05 * sw * amp, w); addV(2, 0.05 * d, tw * 0.9, 0.05 * sw, w); addV(4, 0.12 * d * amp, -tw * 0.6, -0.05 * sw, w);
    for (let i = 0; i < 2; i++) { const sd = i ? 1 : -1, l = max(0, -sd * sw); F[i][1] += 0.045 * l * l * amp * w; F[i][3] += 0.28 * l * w; F[i][5] *= 1 - 0.6 * l * w; F[i][0] += sd * 0.035 * w; F[i][4] += sd * 0.1 * w;
      const o = ph / 2 + (i ? 0 : Math.PI), hi = kind === 1 ? (i ? 1 : 0.1) * (0.35 + 0.65 * slow) : kind === 3 ? 0.85 * slow : 0;
      armFK(TMP, sd, -0.42 - 0.22 * sin(o) * amp - 0.1 * d, 0.26 + 0.1 * sin(ph / 2 + s0), 1.25 + 0.3 * sin(o + 0.6) * amp, 0.3, 0, -0.1, 0, 0.55); if (kind === 2) armFK(TMP, sd, -0.12 - 0.3 * sin(o) * amp, 0.36, 0.75 + 0.35 * sin(o + 0.9), 0.25, 0, -0.1, 0, 0.4); ARM[i].mix(TMP, w); if (hi > 0.02) ARM[i].mix(armTo(TMP, sd, 0.3 + 0.05 * sw, 0.5 + 0.05 * d, 0.2 + 0.05 * sin(o), 1, -0.1, -0.35, 0.3, 0.1, 0, 0.45), w * hi); }
  }
  // small things people do with themselves now and then (wear/idles.js); n.fid: what suits them
  { const free = (w0 + wS * 0.9) * (1 - busy), g = n.gs || (n.gs = { at: t + 2 + rnd01(s0, 71) * 14, on: null, t: 0, T: 1, s: 1, k: 0 });
    if (g.on) { g.t += dt; if (g.t >= g.T || free < 0.4 && g.t < g.T - 0.5) { if (g.t < g.T) g.t = Math.max(g.t, g.T - 0.5); else { g.on = null; g.at = t + (n.restless ? 1.5 + 5 * Math.random() : 5 + 15 * Math.random()); } } } else if (t > g.at && free > 0.95 && !n.nofid && (!n.mv || n.mv === 'story')) { g.on = pickIdle(n.fid || (n.mv === 'story' ? (wS > 0.5 ? SITQ : QUIET) : wS > 0.5 ? SITS : STANDS), Math.random()); if (g.on === 'hair' && n.hatOn) g.on = 'neck'; if (n.close && !/^(sigh|roll|thumb)$/.test(g.on)) g.on = Math.random() < 0.7 || wS > 0.5 ? 'sigh' : 'roll'; if (n.mv === 'story' && (g.on === 'hair' || g.on === 'neck')) g.on = 'sigh'; g.t = 0; g.T = IDLE_T[g.on] * (0.9 + 0.25 * Math.random()); g.s = Math.random() < 0.7 ? 1 : 0; const hh = n.heldH || 0; if (hh) { if (hh === 3) g.on = 'sigh'; else if (!/^(neck|hair|nose|eyes|roll|sigh|up|behind|toes|tap|ear)$/.test(g.on)) g.on = Math.random() < 0.5 || n.mv === 'story' ? 'sigh' : 'neck'; g.T = IDLE_T[g.on]; g.s = hh === 1 ? 1 : 0; } } else if (t < g.at - 60) g.at = t + 4;
    n.gsW = null; n.shutI = 0; n.jawI = 0; n.gxI = 0; n.gyI = 0; n.fing = null;
    if (g.on) { const I = idleAt(g.on, g.t, g.T, g.s, n.restless || 0), k = clamp(free * 1.3, 0, 1); for (let i = 0; i < 2; i++) if (I.w[i] > 0.002) { const a = I.arm[i], q = wS > 0.5 ? 0.02 : 0; armTo(TMP, i ? 1 : -1, a[0], a[1], a[2] + q, a[3], a[4], a[5], 0, a[7], a[8], a[9]); TMP.r = a[6]; ARM[i].mix(TMP, I.w[i] * k); } if (n.act && k > 0.05) n.gsW = [I.w[0], I.w[1]];
      for (let j = 0; j < 4; j++) addV(j + 1, I.v[j * 3], I.v[j * 3 + 1], I.v[j * 3 + 2], k); ox += I.hx * k; oy += I.hy * k; oz += I.hz * k; addV(0, 0, I.turn, 0, k); for (let i = 0; i < 2; i++) { const f = F[i], q = I.ft[i]; f[1] += q[0] * k; f[2] += q[1] * k; f[3] += q[2] * k; f[4] += (i ? 1 : -1) * q[3] * k; f[5] *= 1 - (1 - q[4]) * k; } girL += I.sh[2] * 4 * k; girR += I.sh[3] * 4 * k; shuL += I.sh[0] * 7 * k; shuR += I.sh[1] * 7 * k; n.shutI = I.shut * k; n.jawI = I.jaw * k; n.gxI = I.gx * k; n.gyI = I.gy * k; if (I.fing[0] || I.fing[1]) { n.fing = I.fing; } } }
  // what goes on in the parks (moves.js)
  MK.free = 0; if (n.mv || n.mw) { MK.ox = ox; MK.oy = oy; MK.oz = oz; MK.legK = legK; MK.gl = MK.gr = MK.sl = MK.sr = 0; moves(n, t, dt); shuL += MK.sl; shuR += MK.sr; ox = MK.ox; oy = MK.oy; oz = MK.oz; girL += MK.gl; girR += MK.gr; }
  if (K.bow > 0.002) { w = K.bow; addV(1, 0.28, 0, 0, w); addV(2, 0.12, 0, 0, w); addV(4, 0.15, 0, 0, w); }
  if (n.extra) for (const [b, x, y, z] of n.extra) { const k = [B.hips, B.spine, B.chest, B.neck, B.head].indexOf(b); if (k >= 0) addV(k, x, y, z, 1); }
  // knocked by somebody (falls.js): hurried steps with the arms out, or down on the ground and up
  const H = n.hit;
  if (H && H.t < H.T) {
    const T = H.T, ht = H.t, a = H.a, sa = sin(a), ca = cos(a);
    if (FALL_T[H.kind]) {
      const R = fallAt(H.kind, ht), w = sstep(0, 0.07, ht) * (1 - sstep(T - 0.3, T, ht)), d = R[0]; oy = lerp(oy, -d * (HIP_Y * legK - 0.165), w); ox *= 1 - w; oz = lerp(oz, R[1], w);
      for (let i = 0; i < 15; i++) V[i] *= 1 - w; for (let i = 0; i < 5; i++) V[i * 3] += R[2 + i] * w; V[4] += R[7] * 0.5 * w; V[7] += R[7] * 0.5 * w; girL *= 1 - w; girR *= 1 - w;
      trunk(oy, oz, legK); const g = R[23]; for (let i = 0; i < 2; i++) {
        const f = F[i], q = 8 + i * 4, h = 16 + i * 3, sd = i ? 1 : -1; f[0] = lerp(f[0], R[q], w); f[1] = lerp(f[1], R[q + 1], w); f[2] = lerp(f[2], R[q + 2], w); f[3] = lerp(f[3], R[q + 3], w); f[4] = lerp(f[4], sd * 0.16, w); f[5] = lerp(f[5], 1, w);
        inChest(R[h], R[h + 1], R[h + 2]); ARM[i].mix(armTo(TMP, sd, R[h] * sd, tc[0], tc[1], 1, -0.35 + 0.3 * g, -0.55, -0.35 * g, -1.05 * g, 0, lerp(0.22, 0.04, g)), w * min(1, R[22]));
      }
    } else {
      const lt = H.kind === 'step' || H.kind === 'turn', w = sstep(0, 0.07, ht) * (1 - sstep(T - 0.28, T, ht)), D = H.D / sc, bo = lt ? 0.8 * sstep(0, 0.2, ht) * (1 - sstep(0.42, 0.78, ht)) : along(ht, T), ln = sstep(0, 0.12, ht) * (1 - sstep(0.2, T * 0.8, ht)), k = lt ? 0.55 : 1; if (lt) { ox += sa * bo * D; oz += ca * bo * D; }
      for (let i = 0; i < 2; i++) { stepAt(H.kind, i, ht, ss); const r = (ss[0] - (lt ? 0 : bo)) * D, f = F[i], sd = i ? 1 : -1; f[0] = lerp(f[0], sd * (G.width + 0.02 * ln) + sa * r, w); f[1] = lerp(f[1], ANKLE + 0.085 * ss[1], w); f[2] = lerp(f[2], 0.01 + ca * r, w); f[3] = lerp(f[3], 0.3 * ss[1], w); f[5] = lerp(f[5], 1 - ss[1], w); }
      const tw = H.kind === 'turn' ? H.sd * 0.75 : H.kind === 'reel' ? H.sd * 0.5 * sin(ht * 6) : H.sd * 0.15; oy -= 0.045 * ln * k; addV(0, ca * 0.07, tw * 0.25, -sa * 0.06, ln * k); addV(1, ca * 0.26, tw * 0.4, -sa * 0.16, ln * k); addV(2, ca * 0.1, tw * 0.4, -sa * 0.08, ln * k); addV(4, -ca * 0.34 * (1 - sstep(0.1, 0.5, ht)) - 0.05, -tw * 0.5, sa * 0.12, ln * k);
      for (let i = 0; i < 2; i++) { const sd = i ? 1 : -1, q = ht * 9.5 + i * 2.5 + H.sd; ARM[i].mix(armFK(TMP, sd, (lt ? -0.35 : -0.55) + sin(q) * (lt ? 0.15 : 0.6), (lt ? 0.5 : 0.95) + 0.22 * cos(q), 0.55 + 0.2 * sin(q + 1), 0.2, 0, -0.25, 0, 0.12), min(1, ln * (lt ? 0.75 : 1.15)) * w); }
    }
  }
  // the head looks about, the shoulders a little with it
  if (n.look) { const ly = n.look[0], lp = n.look[1]; addV(2, 0, ly * 0.1, 0, 1); addV(3, lp * 0.35, ly * 0.35, 0, 1); addV(4, lp * 0.65, ly * 0.55, -ly * 0.05, 1); }

  // the trunk and the arms have weight of their own: they arrive a moment late and settle
  { const sp = n.sp || (n.sp = new Springs(48)); if (abs(t - (n.spT || 0)) > 0.5) sp.on = false; n.spT = t; const hard = (K.hold || 0) + (K.sip || 0) + (K.eat || 0) + (K.pour || 0) + (K.till || 0) + (K.trim || 0) + (K.rail || 0) + (n.mv === 'story' ? n.extB || 0 : n.mb || 0) + (n.hit ? 1 : 0) + (n.exact || 0) > 0.05 ? 1 : 0; sp.k = sp.on ? sp.k + (hard - sp.k) * min(1, dt * 6) : hard;
    const f = (a) => a + (70 - a) * sp.k, up = 1 + wW * 1.4, wv = f(26 * up), wa = f(21 * up), we = f(17 * up), wh = f(12 * up);
    for (let i = 3; i < 15; i++) V[i] = sp.at(i, V[i], wv, 0.8, dt);
    for (let i = 0; i < 2; i++) { const A = ARM[i], o = 16 + i * 14; sp.quat(o, A.q, 0, wa, 0.78, dt); A.e = max(0, sp.at(o + 4, A.e, we, 0.72, dt)); A.t = sp.at(o + 5, A.t, we, 0.85, dt); A.hx = sp.at(o + 6, A.hx, wh, 0.55, dt); A.hz = sp.at(o + 7, A.hz, wh, 0.55, dt); A.g = sp.at(o + 8, A.g, wh, 0.9, dt); A.p = sp.at(o + 9, A.p, wh, 0.9, dt); A.r = sp.at(o + 10, A.r, we, 0.85, dt); }
    girL = sp.at(44, girL, 15, 0.8, dt); girR = sp.at(45, girR, 15, 0.8, dt); shuL = sp.at(46, shuL, 15, 0.8, dt); shuR = sp.at(47, shuR, 15, 0.8, dt); sp.on = true; }

  // ---- put together: trunk
  OFF[0] = ox; OFF[1] = oy; OFF[2] = oz;
  rot(B.hips, V[0], V[1], V[2]); rot(B.spine, V[3], V[4], V[5]); rot(B.chest, V[6], V[7], V[8]); rot(B.neck, V[9], V[10], V[11]); rot(B.head, V[12], V[13], V[14]);
  rot(B.hair, clamp(-0.05 * n.v * wW - V[12] * 0.35, -0.3, 0.3) + 0.012 * sin(t * 2.1 + s0) + 0.02 * wW * cos(n.ph * TAU * 2), 0, 0.012 * wob(t, s0));
  // necklaces and chains at the hip hang down however the body leans
  rot(B.pend, clamp(-(V[0] + V[3] + V[6]) - 0.05 * wW * (1 + sin(n.ph * TAU * 2)), -1.2, 0.03), 0, clamp(-(V[2] + V[5] + V[8]), -0.2, 0.2) + 0.05 * wW * sin(n.ph * TAU));
  rot(B.hang, clamp(-V[0] + 0.14 * wW * sin(n.ph * TAU + 0.7), -0.7, 0.6), 0, max(-0.02, -V[2] + 0.04 * wW * (1 + cos(n.ph * TAU * 2))));
  // legs: from the hip joint (in the hips' frame) to the ankle
  const hq = B.hips * 4, qx = -Q[hq], qy = -Q[hq + 1], qz = -Q[hq + 2], qw = Q[hq + 3], shx = S ? S[B.hips * 3] : 1, a = THIGH * legK, b = SHIN * legK, hipY = HIP_Y * legK + oy;
  for (let i = 0; i < 2; i++) {
    const L = SIDE[i], f = F[i], sd = L.sd, vx = f[0] - ox, vy = f[1] - hipY, vz = f[2] - oz;
    // into the hips' frame (the inverse rotation), then from the joint
    const cx = qy * vz - qz * vy + qw * vx, cy = qz * vx - qx * vz + qw * vy, cz = qx * vy - qy * vx + qw * vz;
    let dx = vx + 2 * (qy * cz - qz * cy) - sd * HPX * shx, dy = vy + 2 * (qz * cx - qx * cz) + 0.05, dz = vz + 2 * (qx * cy - qy * cx);
    let D = sqrt(dx * dx + dy * dy + dz * dz); const lim = (a + b) * 0.9985;
    if (D > lim) { const k = lim / D; dx *= k; dy *= k; dz *= k; D = lim; }
    const ck = clamp((D * D - a * a - b * b) / (2 * a * b), -1, 1), kn = Math.acos(ck), al = atan2(b * sin(kn), a + b * ck);
    // the knee points where the foot does, more or less
    const yaw = f[4] * 0.75, cyw = cos(yaw), syw = sin(yaw), rx = dx * cyw - dz * syw, rz = dx * syw + dz * cyw;
    const z = Math.asin(clamp(rx / D, -1, 1)), x = atan2(-rz, -dy) - al;
    rot(L.th, x, yaw, z); rot(L.sh, kn, 0, 0); if (n.pins) legAt(i, sd, shx, ox, hipY, oz, a, b);
    const pit = f[3] - V[0] - x - kn, fr = MK.free; if (fr > 0.001) rot(L.ft, lerp(pit, 0.42, fr), (f[4] - yaw - V[1] * 0.8) * (1 - fr), (-z - V[2]) * (1 - fr)); else rot(L.ft, pit, f[4] - yaw - V[1] * 0.8, -z - V[2]); rot(L.to, -max(0, f[3]) * f[5] * 0.95, 0, 0);
  }
  // arms and hands
  for (let i = 0; i < 2; i++) {
    const L = SIDE[i], A = ARM[i], sd = L.sd, o = L.up * 4, gir = i ? girR : girL;
    rot(L.cl, 0, -sd * gir, sd * (0.012 * br * 0.5 + max(0, -A.q[0]) * 0.12 + (i ? shuR : shuL)));
    Q[o] = A.q[0]; Q[o + 1] = A.q[1]; Q[o + 2] = A.q[2]; Q[o + 3] = A.q[3];
    rot(L.lo, -A.e, A.t * 0.6 * sd, 0); rot(L.hand, A.hx, (A.t + A.r) * 0.4 * sd, A.hz * sd); if (A.r) roll(L.lo, A.r * 0.6 * sd);
  }
  if (n.pins) { chestAt(ox, hipY, oz); n.pinFn(n, PIN, t, dt); for (let i = 0; i < 2; i++) if (n.pins[i].w > 0.002) pinArm(n.pins[i], ARM[i], SIDE[i], SIDE[i].sd); }
  if (S && !((n.dCam || 0) > CLEAR_R)) {
    // nothing of an arm inside the body or the other arm (a hand in a pocket may be)
    const hl = n.heldH || 0, rh = clamp((K.phone || 0) + (K.call || 0) + (K.umb || 0) + (K.carry || 0) + (K.sip || 0) + (K.mix || 0) + (K.pour || 0) + (K.give || 0), 0, 1);
    CO.t = t; CO.n = n.dCam > 12 ? 3 : 6; for (let i = 0; i < 2; i++) { CO.g[i] = ARM[i].g; CO.pin[i] = n.pins ? (n.pins[i].fix || 0) * n.pins[i].w : 0; CO.free[i] = sstep(0.55, 0.96, ARM[i].p); CO.held[i] = CO.hold[i] = hl & (i + 1) ? 1 : 0; } CO.held[1] = CO.held[1] || rh > 0.4 ? 1 : 0; CO.hold[1] = max(CO.hold[1], rh);
    clearArms(n.clr || (n.clr = new Clear()), Q, OFF, S, n.L ? n.L.vol : n.vol, dt, CO);
  }
  for (let i = 0; i < 2; i++) {
    const L = SIDE[i], g = ARM[i].g, k = -L.sd, A = ARM[i], ly = n.clr ? n.clr.lies[i] : 0;
    rot(L.f1, 0, 0, k * (0.12 + g * 1.25)); rot(L.f2, 0, 0, k * (0.15 + g * 1.4)); rot(L.i1, 0, 0, k * (0.06 + g * 1.1)); rot(L.i2, 0, 0, k * (0.1 + g * 1.3));
    rot(L.t1, lerp(lerp(0.24, -0.1, sstep(0.42, 0.7, g)), -0.4, A.p), 0, k * (0.1 + g * 0.5 - ly * 0.4)); rot(L.t2, 0, 0, k * (0.15 + g * 0.6 + A.p * 0.4));
  }
  return n;
}
const ss = [0, 0];
const CO = { g: [0, 0], free: [0, 0], held: [0, 0], hold: [0, 0], pin: [0, 0] }, CLEAR_R = 26; // (metres from the camera: further off nobody sees it)

// ---------------------------------------------------------------- hands that stay where they are
// Whoever has n.pins gets the hands put at places in their own frame (metres of the rig, from the
// ground between the feet) after everything else is done: on the own thigh, on a table, on a
// steering wheel. The whole chain from the hips to the wrist is followed, so nothing slides when
// the body moves. n.pinFn(n, PIN, t, dt) says where, once the legs and the trunk stand:
//   n.pins[i] = { w, x, y, z: the wrist, f: where the fingers point, u: where the back of the hand
//   looks, e: where the elbow points, g: how far the hand is closed }
// PIN: legs[i] { h, k, a: hip, knee, ankle }, C { p, q }: the chest bone; toRoot(x, y, z, out),
// dir(x, y, z, out): from the chest's frame into that of the person
const qm = (a, ao, b, bo, o, oo) => { const x = a[ao], y = a[ao + 1], z = a[ao + 2], w = a[ao + 3], X = b[bo], Y = b[bo + 1], Z = b[bo + 2], W = b[bo + 3]; o[oo] = w * X + x * W + y * Z - z * Y; o[oo + 1] = w * Y - x * Z + y * W + z * X; o[oo + 2] = w * Z + x * Y - y * X + z * W; o[oo + 3] = w * W - x * X - y * Y - z * Z; return o; };
const qv = (q, x, y, z, o) => { const a = q[0], b = q[1], c = q[2], w = q[3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o; };
const qc = (q, o) => { o[0] = -q[0]; o[1] = -q[1]; o[2] = -q[2]; o[3] = q[3]; return o; };
const nq = () => new Float32Array(4), nv = () => [0, 0, 0];
const _q1 = nq(), _q2 = nq(), _q3 = nq(), _q4 = nq(), _q5 = nq(), _v1 = nv(), _v2 = nv(), PA2 = new Arm();
export const PIN = { legs: [0, 1].map(() => ({ h: nv(), k: nv(), a: nv() })), C: { p: nv(), q: nq() }, sh: [nv(), nv()],
  toRoot(x, y, z, o) { const C = PIN.C; qv(C.q, x, y, z, o); o[0] += C.p[0]; o[1] += C.p[1]; o[2] += C.p[2]; return o; }, dir(x, y, z, o) { return qv(PIN.C.q, x, y, z, o); },
  toChest(x, y, z, o) { const C = PIN.C; return qv(qc(C.q, _q5), x - C.p[0], y - C.p[1], z - C.p[2], o); } };
function legAt(i, sd, shx, ox, hipY, oz, a, b) {
  const L = SIDE[i], G = PIN.legs[i], h = B.hips * 4; for (let k = 0; k < 4; k++) _q1[k] = Q[h + k];
  qv(_q1, sd * HPX * shx, -0.05, 0, G.h); G.h[0] += ox; G.h[1] += hipY; G.h[2] += oz;
  qm(_q1, 0, Q, L.th * 4, _q2, 0); qv(_q2, 0, -a, 0, G.k); qm(_q2, 0, Q, L.sh * 4, _q3, 0); qv(_q3, 0, -b, 0, G.a); for (let k = 0; k < 3; k++) { G.k[k] += G.h[k]; G.a[k] += G.k[k]; }
}
function chestAt(ox, hipY, oz) {
  const C = PIN.C, h = B.hips * 4; for (let k = 0; k < 4; k++) _q1[k] = Q[h + k]; qv(_q1, 0, 0.08, 0, _v1); C.p[0] = ox + _v1[0]; C.p[1] = hipY + _v1[1]; C.p[2] = oz + _v1[2];
  qm(_q1, 0, Q, B.spine * 4, _q2, 0); qv(_q2, 0, 0.19, 0, _v1); for (let k = 0; k < 3; k++) C.p[k] += _v1[k]; qm(_q2, 0, Q, B.chest * 4, C.q, 0);
}
// the rotation of a hand whose fingers point along f and whose back looks along u
function handQ(f, u, sd, o) {
  let fl = 1 / (sqrt(f[0] * f[0] + f[1] * f[1] + f[2] * f[2]) || 1); const yx = -f[0] * fl, yy = -f[1] * fl, yz = -f[2] * fl; let xx = u[0] * sd, xy = u[1] * sd, xz = u[2] * sd; const d = xx * yx + xy * yy + xz * yz; xx -= d * yx; xy -= d * yy; xz -= d * yz; fl = 1 / (sqrt(xx * xx + xy * xy + xz * xz) || 1); xx *= fl; xy *= fl; xz *= fl;
  matQ(xx, yx, xy * yz - xz * yy, xy, yy, xz * yx - xx * yz, xz, yz, xx * yy - xy * yx, o); return o;
}
const slerpTo = (o, i, q, w) => { const s = Q === o && o[i] * q[0] + o[i + 1] * q[1] + o[i + 2] * q[2] + o[i + 3] * q[3] < 0 ? -1 : 1; let l = 0; for (let k = 0; k < 4; k++) { o[i + k] += (q[k] * s - o[i + k]) * w; l += o[i + k] ** 2; } l = 1 / sqrt(l || 1); for (let k = 0; k < 4; k++) o[i + k] *= l; };
function pinArm(P, A, L, sd) {
  const C = PIN.C, w = P.w; qv(C.q, sd * 0.063, 0.17, -0.01, _v1); qm(C.q, 0, Q, L.cl * 4, _q1, 0); qv(_q1, sd * (SHX - 0.063), -0.015, 0, _v2); const sx = C.p[0] + _v1[0] + _v2[0], sy = C.p[1] + _v1[1] + _v2[1], sz = C.p[2] + _v1[2] + _v2[2];
  qc(_q1, _q2); qv(_q2, P.x - sx, P.y - sy, P.z - sz, _v1); qv(_q2, P.e[0], P.e[1], P.e[2], _v2); armD(PA2, _v1[0], _v1[1], _v1[2], _v2[0], _v2[1], _v2[2], 0, 0, 0, P.g, 0);
  // the hand as it has to lie, seen from the forearm: the turn about its length is shared with it
  qm(_q1, 0, PA2.q, 0, _q2, 0); qE(-PA2.e, 0, 0, _q3); qm(_q2, 0, _q3, 0, _q4, 0); qc(_q4, _q4); handQ(P.f, P.u, sd, _q2); qm(_q4, 0, _q2, 0, _q1, 0); if (_q1[3] < 0) for (let k = 0; k < 4; k++) _q1[k] = -_q1[k];
  const tw = 2 * atan2(_q1[1], _q1[3]), k = clamp(tw * 0.62, -1.35, 1.35); qE(0, k, 0, _q4); qm(_q3, 0, _q4, 0, _q2, 0); qE(0, -k, 0, _q4); qm(_q4, 0, _q1, 0, _q3, 0);
  // no wrist bends further than a wrist does
  { const y = 2 * atan2(_q3[1], _q3[3]); qE(0, -y, 0, _q4); qm(_q3, 0, _q4, 0, _q5, 0); const s = 2 * Math.acos(clamp(abs(_q5[3]), 0, 1)), lim = 1.15; if (s > lim) { const m = sin(lim / 2) / sin(s / 2) * (_q5[3] < 0 ? -1 : 1); _q5[0] *= m; _q5[1] *= m; _q5[2] *= m; _q5[3] = cos(lim / 2); qE(0, y, 0, _q4); qm(_q5, 0, _q4, 0, _q3, 0); } }
  slerpTo(Q, L.up * 4, PA2.q, w); slerpTo(Q, L.lo * 4, _q2, w); slerpTo(Q, L.hand * 4, _q3, w); A.g += (P.g - A.g) * w; A.p *= 1 - w;
}
// where the wrist (or a point of the hand: d metres on towards the fingers) of the finished pose is
export function wristAt(i, d, o) {
  const L = SIDE[i], sd = L.sd, C = PIN.C; qv(C.q, sd * 0.063, 0.17, -0.01, o); o[0] += C.p[0]; o[1] += C.p[1]; o[2] += C.p[2]; qm(C.q, 0, Q, L.cl * 4, _q1, 0); const add = (x, y, z) => { qv(_q1, x, y, z, _v1); o[0] += _v1[0]; o[1] += _v1[1]; o[2] += _v1[2]; }, on = (b) => { qm(_q1, 0, Q, b * 4, _q2, 0); _q1.set(_q2); };
  add(sd * (SHX - 0.063), -0.015, 0); on(L.up); add(0, -UPPER, 0); on(L.lo); add(0, -FORE, 0); if (d) { on(L.hand); add(0, -d, 0.01); } return o;
}
// the arm as the pose has it, as a pin: [the wrist], [fingers], [back of the hand], [elbow]
export function armAt(i, P) {
  const L = SIDE[i], sd = L.sd, C = PIN.C; qv(C.q, sd * 0.063, 0.17, -0.01, _v1); let x = C.p[0] + _v1[0], y = C.p[1] + _v1[1], z = C.p[2] + _v1[2]; qm(C.q, 0, Q, L.cl * 4, _q1, 0); qv(_q1, sd * (SHX - 0.063), -0.015, 0, _v1); x += _v1[0]; y += _v1[1]; z += _v1[2]; const sx = x, sy = y, sz = z;
  qm(_q1, 0, Q, L.up * 4, _q2, 0); qv(_q2, 0, -UPPER, 0, _v1); x += _v1[0]; y += _v1[1]; z += _v1[2]; const ex = x, ey = y, ez = z; qm(_q2, 0, Q, L.lo * 4, _q3, 0); qv(_q3, 0, -FORE, 0, _v1); P.x = x + _v1[0]; P.y = y + _v1[1]; P.z = z + _v1[2];
  qm(_q3, 0, Q, L.hand * 4, _q4, 0); qv(_q4, 0, -1, 0, P.f); qv(_q4, sd, 0, 0, P.u); const mx = (sx + P.x) / 2, my = (sy + P.y) / 2, mz = (sz + P.z) / 2; P.e[0] = (ex - mx) * 4; P.e[1] = (ey - my) * 4; P.e[2] = (ez - mz) * 4; P.g = ARM[i].g; return P;
}
// how far the back bends so that the arms reach h; where the chest is then; a point as the chest sees it
const tr = [0, 0, 0], tc = [0, 0];
function bend(h, V, w, legK) {
  if (w < 0.01) return; let a = 0; for (; a < 1.05; a += 0.07) { const y = HIP_Y * legK + 0.08 + 0.345 * cos(a) - h.y, z = h.z - 0.055 - 0.345 * sin(a); if (y * y + z * z + 0.012 < 0.235) break; } a = max(0, a - V[0] - V[3] - V[6]); addV(1, a * 0.62, 0, 0, w); addV(2, a * 0.38, 0, 0, w); addV(4, -a * 0.35, 0, 0, w);
}
function trunk(oy, oz, legK) { const a = V[0], b = a + V[3]; tr[0] = HIP_Y * legK + oy + 0.08 * cos(a) + 0.19 * cos(b); tr[1] = oz + 0.08 * sin(a) + 0.19 * sin(b); tr[2] = b + V[6]; }
function inChest(x, y, z) { const dy = y - tr[0], dz = z - tr[1], c = cos(tr[2]), s = sin(tr[2]); tc[0] = dy * c + dz * s; tc[1] = -dy * s + dz * c; }
Object.assign(MK, { ARM, TMP, armTo, armFK, addV, V, F, trunk, inChest, tc });
const smoothW = (x) => (x > 0 ? (x < 1 ? x * x * (3 - 2 * x) : 1) : 0);

// Forward kinematics: the pose and the person's bone scales S (NB * 3) to skin matrices in the
// person's frame, out: NB rows of a 3x4 matrix.
const RW = new Float32Array(NB * 9), PW = new Float32Array(NB * 3);
export function fk(S, out) {
  for (let b = 0; b < NB; b++) {
    const i3 = b * 3, i4 = b * 4, x = Q[i4], y = Q[i4 + 1], z = Q[i4 + 2], w = Q[i4 + 3], p = PARENT[b], o9 = b * 9, R = REST[b];
    const x2 = x + x, y2 = y + y, z2 = z + z, xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2;
    const r00 = 1 - yy - zz, r01 = xy - wz, r02 = xz + wy, r10 = xy + wz, r11 = 1 - xx - zz, r12 = yz - wx, r20 = xz - wy, r21 = yz + wx, r22 = 1 - xx - yy;
    let px, py, pz;
    if (p < 0) {
      RW[o9] = r00; RW[o9 + 1] = r01; RW[o9 + 2] = r02; RW[o9 + 3] = r10; RW[o9 + 4] = r11; RW[o9 + 5] = r12; RW[o9 + 6] = r20; RW[o9 + 7] = r21; RW[o9 + 8] = r22;
      px = R[0]; py = R[1]; pz = R[2];
    } else {
      const q9 = p * 9, P = REST[p], q3 = p * 3, k = p === 0 ? 1 : 0;
      const a00 = RW[q9], a01 = RW[q9 + 1], a02 = RW[q9 + 2], a10 = RW[q9 + 3], a11 = RW[q9 + 4], a12 = RW[q9 + 5], a20 = RW[q9 + 6], a21 = RW[q9 + 7], a22 = RW[q9 + 8];
      RW[o9] = a00 * r00 + a01 * r10 + a02 * r20; RW[o9 + 1] = a00 * r01 + a01 * r11 + a02 * r21; RW[o9 + 2] = a00 * r02 + a01 * r12 + a02 * r22;
      RW[o9 + 3] = a10 * r00 + a11 * r10 + a12 * r20; RW[o9 + 4] = a10 * r01 + a11 * r11 + a12 * r21; RW[o9 + 5] = a10 * r02 + a11 * r12 + a12 * r22;
      RW[o9 + 6] = a20 * r00 + a21 * r10 + a22 * r20; RW[o9 + 7] = a20 * r01 + a21 * r11 + a22 * r21; RW[o9 + 8] = a20 * r02 + a21 * r12 + a22 * r22;
      // the offset from the parent, in the parent's scale (the hips carry the pose's offset)
      const dx = (R[0] - P[0]) * S[q3] + k * OFF[0], dy = (R[1] - P[1]) * S[q3 + 1] + k * OFF[1], dz = (R[2] - P[2]) * S[q3 + 2] + k * OFF[2];
      px = PW[q3] + a00 * dx + a01 * dy + a02 * dz; py = PW[q3 + 1] + a10 * dx + a11 * dy + a12 * dz; pz = PW[q3 + 2] + a20 * dx + a21 * dy + a22 * dz;
    }
    PW[i3] = px; PW[i3 + 1] = py; PW[i3 + 2] = pz;
    // skin = [Rw * diag(S)] (v - rest) + pw
    const s0 = S[i3], s1 = S[i3 + 1], s2 = S[i3 + 2], o = b * 12;
    const m00 = RW[o9] * s0, m01 = RW[o9 + 1] * s1, m02 = RW[o9 + 2] * s2, m10 = RW[o9 + 3] * s0, m11 = RW[o9 + 4] * s1, m12 = RW[o9 + 5] * s2, m20 = RW[o9 + 6] * s0, m21 = RW[o9 + 7] * s1, m22 = RW[o9 + 8] * s2;
    out[o] = m00; out[o + 1] = m01; out[o + 2] = m02; out[o + 3] = px - (m00 * R[0] + m01 * R[1] + m02 * R[2]);
    out[o + 4] = m10; out[o + 5] = m11; out[o + 6] = m12; out[o + 7] = py - (m10 * R[0] + m11 * R[1] + m12 * R[2]);
    out[o + 8] = m20; out[o + 9] = m21; out[o + 10] = m22; out[o + 11] = pz - (m20 * R[0] + m21 * R[1] + m22 * R[2]);
  }
  return out;
}
// the position of bone b after the last fk (in the person's frame)
export function boneAt(b) { return [PW[b * 3], PW[b * 3 + 1], PW[b * 3 + 2]]; }

// the palm of a hand of person p in the world (after their pose has been set): i 0 = -X, 1 = +X
export function handPoint(p, i, o) {
  const b = SIDE[i].hand, m = p.local, k = b * 12, R = REST[b], x = R[0], y = R[1] - 0.072, z = R[2] + 0.02, a = m[k] * x + m[k + 1] * y + m[k + 2] * z + m[k + 3], h = m[k + 4] * x + m[k + 5] * y + m[k + 6] * z + m[k + 7], d = m[k + 8] * x + m[k + 9] * y + m[k + 10] * z + m[k + 11], c = cos(p.yaw) * p.sc, s = sin(p.yaw) * p.sc;
  o.x = p.x + c * a + s * d; o.y = p.y + p.L.lift * p.sc + h * p.sc; o.z = p.z - s * a + c * d; return o;
}

// a thing fixed to bone b of person p: o = world matrix of T(x, y, z in the rest pose) * R (3x3, rows)
export function boneMatrix(p, b, x, y, z, R, o) {
  const m = p.local, k = b * 12, c = cos(p.yaw) * p.sc, s = sin(p.yaw) * p.sc, e = o.elements, t = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let r = 0; r < 3; r++) { const a0 = m[k + r * 4], a1 = m[k + r * 4 + 1], a2 = m[k + r * 4 + 2]; for (let q = 0; q < 3; q++) t[r * 4 + q] = a0 * R[q] + a1 * R[3 + q] + a2 * R[6 + q]; t[r * 4 + 3] = a0 * x + a1 * y + a2 * z + m[k + r * 4 + 3]; }
  // (the scale of the bone is left out: things do not grow with the arm that holds them)
  for (let q = 0; q < 3; q++) { const l = Math.sqrt(t[q] * t[q] + t[4 + q] * t[4 + q] + t[8 + q] * t[8 + q]) * p.sc || 1, X = t[q], Y = t[4 + q], Z = t[8 + q]; e[q * 4] = (c * X + s * Z) / l; e[q * 4 + 1] = p.sc * Y / l; e[q * 4 + 2] = (-s * X + c * Z) / l; e[q * 4 + 3] = 0; }
  e[12] = p.x + c * t[3] + s * t[11]; e[13] = p.y + p.L.lift * p.sc + p.sc * t[7]; e[14] = p.z - s * t[3] + c * t[11]; e[15] = 1; return o;
}

// Place the person's frame in the world: out = T(x, y, z) * Ry(yaw) * scale(sc) * local
export function compose(local, x, y, z, yaw, sc, out) {
  const c = cos(yaw) * sc, s = sin(yaw) * sc;
  for (let b = 0; b < NB; b++) {
    const o = b * 12;
    const a0 = local[o], a1 = local[o + 1], a2 = local[o + 2], a3 = local[o + 3], b0 = local[o + 4], b1 = local[o + 5], b2 = local[o + 6], b3 = local[o + 7], c0 = local[o + 8], c1 = local[o + 9], c2 = local[o + 10], c3 = local[o + 11];
    // Ry rows: [c 0 s], [0 sc 0], [-s 0 c]
    out[o] = c * a0 + s * c0; out[o + 1] = c * a1 + s * c1; out[o + 2] = c * a2 + s * c2; out[o + 3] = c * a3 + s * c3 + x;
    out[o + 4] = sc * b0; out[o + 5] = sc * b1; out[o + 6] = sc * b2; out[o + 7] = sc * b3 + y;
    out[o + 8] = -s * a0 + c * c0; out[o + 9] = -s * a1 + c * c1; out[o + 10] = -s * a2 + c * c2; out[o + 11] = -s * a3 + c * c3 + z;
  }
  return out;
}
export { NB, BI, Q, OFF };
