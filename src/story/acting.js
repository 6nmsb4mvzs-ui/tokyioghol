// What a body does while its owner talks, listens, waits or drives: the hands speak along with the
// words (each phrase of a line gets the gesture that goes with what is said, its stroke on the word
// that carries it), the trunk leans in and back, people settle differently in their seat, nod, look
// away to think and back again. Hands that rest lie on something: the own thighs, a table, a
// steering wheel, and stay there when the body moves (pins: world/npc/pose.js).
import * as THREE from 'three';
import { armAt } from '../world/npc/pose.js';
import { HOLD, gripOf } from './grips.js';
import { HALF, CUP } from './handset.js';

const { sin, cos, min, max, abs, sqrt, PI, random } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, rr = (a, b) => a + (b - a) * random(), sgn = () => (random() < 0.5 ? -1 : 1);
const pick = (L) => { let s = 0; for (const q of L) s += q[1]; let x = random() * s; for (const q of L) if ((x -= q[1]) <= 0) return q[0]; return L[0][0]; };
const norm = (v) => { const l = sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; return v; };
const mkPin = () => ({ w: 0, x: 0, y: 0, z: 0, f: [0, -1, 0], u: [1, 0, 0], e: [1, 0, -0.5], g: 0.3 });
const put = (P, x, y, z, f, u, e, g) => { P.x = x; P.y = y; P.z = z; for (let k = 0; k < 3; k++) { P.f[k] = f[k]; P.u[k] = u[k]; P.e[k] = e[k]; } P.g = g; P.w = 1; return P; };
const copy = (P, q) => { put(P, q.x, q.y, q.z, q.f, q.u, q.e, q.g); P.w = q.w; return P; };

// how everybody is: how much they talk with their hands (how often, how far), how restless they are
const TEMPER = {
  kai: [0.5, 0.75, 0.5], jun: [0.45, 0.8, 0.12], alex: [0.9, 1, 0.5], moth: [0.8, 0.85, 1], mio: [0.6, 0.7, 0.35], yuna: [0.85, 0.95, 0.45], kurose: [0.3, 0.7, 0], ara: [0.5, 0.8, 0.1], father: [0.35, 0.7, 0.2], takumi: [0.8, 0.85, 1],
};
const ANY = [0.6, 0.8, 0.3];

// ---------------------------------------------------------------- the gestures
// From the chest bone, x outward on the side of the hand that makes them: a: where the hand gets
// ready, b: where the stroke ends [x, y, z]; f: the fingers, u: the back of the hand; g: how closed
const G = {
  beat: { a: [0.17, -0.045, 0.27], b: [0.16, -0.115, 0.31], f: [-0.2, 0.25, 1], u: [0.8, 0.5, 0], g: 0.32 },
  open: { a: [0.13, -0.09, 0.24], b: [0.2, -0.085, 0.35], f: [-0.05, 0.18, 1], u: [0.5, -0.8, 0.1], g: 0.16 },
  both: { two: 1, a: [0.11, -0.06, 0.26], b: [0.21, -0.075, 0.33], f: [-0.1, 0.2, 1], u: [0.8, -0.45, 0], g: 0.2 },
  off: { a: [0.07, -0.05, 0.29], fa: [-0.5, 0.05, 0.85], b: [0.3, -0.1, 0.3], f: [0.5, -0.05, 0.85], u: [0.3, 0.9, 0.1], g: 0.18 },
  chop: { a: [0.13, 0.01, 0.28], b: [0.13, -0.095, 0.33], f: [-0.12, 0.3, 0.95], u: [0.97, 0.2, 0], g: 0.1, n: 2 },
  self: { a: [0.12, -0.05, 0.24], b: [0.075, 0.02, 0.17], f: [-0.85, 0.38, -0.05], u: [0.3, 0.1, 0.95], g: 0.2, hold: 1 },
  shrug: { two: 1, a: [0.14, -0.1, 0.24], b: [0.25, -0.05, 0.27], f: [0.3, 0.2, 0.9], u: [0.3, -0.9, 0.15], g: 0.18, sh: 0.03 },
  pinch: { a: [0.12, 0.01, 0.27], b: [0.12, -0.04, 0.32], f: [-0.28, 0.45, 0.85], u: [0.75, 0.6, 0], g: 0.3, fing: 'pinch', n: 2 },
  there: { a: [0.15, -0.05, 0.27], b: [0.33, 0.0, 0.29], f: [0.55, 0.12, 0.85], u: [0.45, 0.85, 0], g: 0.24, hold: 1 },
  press: { a: [0.15, 0.0, 0.29], b: [0.16, -0.1, 0.33], f: [-0.15, 0.12, 1], u: [0.15, 1, 0], g: 0.12 },
  turn: { a: [0.16, -0.13, 0.27], b: [0.17, -0.105, 0.31], f: [-0.08, 0.1, 1], u: [0.55, -0.75, 0.1], g: 0.24 },
};
const POLE = [0.75, -0.65, -0.35];
const FINGERS = { pinch: { f: [[0.75, 0.8, 0.45, 0], [0.55, 0.7, 0.4, 0], [0.4, 0.55, 0.35, -0.05], [0.3, 0.45, 0.3, -0.1]], t: [-0.12, 0.42, 0.45, 0] } };
// which one goes with the words of a phrase
const RULES = [
  [/don'?t know|no idea|maybe|whatever|who knows|i guess|somehow|doesn'?t matter|so what|why not/i, 'shrug', 3],
  [/\b(all|every|everything|everybody|everyone|whole|always|both|together|nobody)\b/i, 'both', 2],
  [/\b(no|nothing|never|not|don'?t|didn'?t|can'?t|won'?t|forget|stop|enough|leave|gone|over)\b/i, 'off', 1.6],
  [/\b(i|i'?m|i'?ve|i'?d|i'?ll|me|my|mine|myself)\b/i, 'self', 0.7],
  [/\b(there|that|outside|door|back|street|home|upstairs|downstairs|behind|away|out)\b/i, 'there', 0.9],
  [/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|hundred|thousand|once|twice|just|only|little|bit|small)\b/i, 'pinch', 1.1],
  [/\b(you|your|yours|yourself)\b/i, 'open', 1.1],
  [/\b(listen|calm|easy|wait|slow|quiet|sit|okay|fine)\b/i, 'press', 1.6],
  [/\b(must|have to|need|has to|exactly|because|first|then|every time)\b/i, 'chop', 1],
  [/\?/, 'open', 1.6],
];
function gestureFor(s, quiet) {
  if (quiet) return pick([['turn', 3], ['open', 1], ['press', 0.5]]);
  const L = [['beat', 0.9], ['turn', 0.8]]; for (const [re, g, w] of RULES) if (re.test(s)) L.push([g, w * 1.6]); return pick(L);
}

// ---------------------------------------------------------------- where hands rest
const _pv = new THREE.Vector3(), _pw = new THREE.Vector3(), _a = [0, 0, 0], _d = [0, 0, 0], _n = [0, 0, 0], _o = [0, 0, 0], _p = [0, 0, 0];
const CLOTH = 0.016, topR = (s) => lerp(0.09, 0.062, clamp(s, 0, 1));
// a place on top of a thigh: s along it, a round it (+ outward), h over the cloth; d along the
// thigh, n away from it, o outward
function onThigh(L, i, s, a, h) {
  const g = L.legs[i], sd = i ? 1 : -1; for (let k = 0; k < 3; k++) _d[k] = g.k[k] - g.h[k]; const l = sqrt(_d[0] ** 2 + _d[1] ** 2 + _d[2] ** 2); norm(_d);
  const q = _d[1]; _n[0] = -_d[0] * q; _n[1] = 1 - _d[1] * q; _n[2] = -_d[2] * q; norm(_n); _o[0] = (_n[1] * _d[2] - _n[2] * _d[1]) * sd; _o[1] = (_n[2] * _d[0] - _n[0] * _d[2]) * sd; _o[2] = (_n[0] * _d[1] - _n[1] * _d[0]) * sd;
  const r = topR(s) + CLOTH + h, c = cos(a) * r, e = sin(a) * r; for (let k = 0; k < 3; k++) _p[k] = g.h[k] + _d[k] * l * s + _n[k] * c + _o[k] * e; return _p;
}
const mix3 = (o, d, n, a, b, c) => { for (let k = 0; k < 3; k++) o[k] = d[k] * a + n[k] * b + _o[k] * c; return norm(o); };
const F = [0, 0, 0], UU = [0, 0, 0];
const _cm = new THREE.Matrix4(), [_c0, _c1, _c2, _c3, _c4, _c5, _c6] = [0, 0, 0, 0, 0, 0, 0].map(() => new THREE.Vector3());
const HOMES = {
  // the hand on the own thigh, the fingers towards the knee and a little inward
  thigh(i, P, L, A) { const j = A.j[i], s = 0.56 + 0.12 * j[0], p = onThigh(L, i, s, 0.12 + 0.2 * j[1], 0.026), sd = i ? 1 : -1; mix3(F, _d, _n, 1, -0.2, -0.22 - 0.3 * j[2]); mix3(UU, _d, _n, 0.12, 1, 0.12); put(P, p[0], p[1], p[2], F, UU, [sd * 0.62, -0.35, -0.55], 0.2 + 0.1 * j[1]); },
  // empty hands: their backs on the thighs, open, the fingers a little bent
  // the receiver at the ear: where the fist has to be for it
  ear(i, P, L, A) {
    const a = A.a, sd = i ? 1 : -1, M = _cm.copy(a.root.matrixWorld).invert().multiply(a.byName.head.matrixWorld), G = gripOf('receiver', i).p;
    const E = _c0.set(sd * 0.088, 0.092, -0.004).applyMatrix4(M), h = _c1.set(sd * 0.05, 0.02, 0.112).applyMatrix4(M).sub(E).normalize().negate(), o = _c2.set(sd, 0, 0).transformDirection(M).addScaledVector(h, -_c2.dot(h)).normalize();
    // (from the mouth to the ear lies the thumb, the palm to the cheek)
    const f = _c3.crossVectors(o, h).multiplyScalar(sd), C = _c4.copy(E).addScaledVector(h, -HALF).addScaledVector(o, CUP), W = _c5.copy(C).addScaledVector(o, -sd * G.x).addScaledVector(f, G.y).addScaledVector(h, -G.z);
    put(P, W.x, W.y, W.z, [f.x, f.y, f.z], [o.x, o.y, o.z], [sd * 0.55, -0.85, 0.12], 0.6);
  },
  // the ladle hangs from the fist into the pot and goes round in it
  stir(i, P, L, A) {
    const a = A.a, sd = i ? 1 : -1, p = _c0.copy(a.stir).applyMatrix4(_cm.copy(a.root.matrixWorld).invert()), c = A.t * 1.7, k = 0.75 + 0.25 * sin(A.t * 0.31), f = [-sd * 0.25, -0.18, 0.95], u = [sd * 0.97, 0.1, 0.25];
    put(P, p.x + 0.06 * k * Math.cos(c) - f[0] * 0.075 + u[0] * 0.02, p.y + 0.125 + 0.006 * sin(c * 2), p.z - 0.055 + 0.05 * k * sin(c) - f[2] * 0.075, f, u, [sd * 0.75, -0.55, -0.3], 0.6);
  },
  // somebody lies over the lap: one hand round the far shoulder from below, the other at the side of the head
  cradle(i, P, L, A) {
    const a = A.a, o = a.cradle, B = o.byName, M = _cm.copy(a.root.matrixWorld).invert(), at = (b, v) => v.setFromMatrixPosition(b.matrixWorld).applyMatrix4(M);
    const N = _c0.set(0, 0, 1).transformDirection(B.chest.matrixWorld).transformDirection(M), l = at(B.upL, _c1), r = at(B.upR, _c2), far = l.z > r.z ? l : r, O = _c3.copy(far).sub(far === l ? r : l).normalize();
    const h = at(B.head, _c4), up = _c5.set(0, 1, 0).transformDirection(B.head.matrixWorld).transformDirection(M), low = (h.x < at(B.hips, _c6).x) === (i === 0), b = 0.006 * sin(A.t * 0.8);
    if (low) put(P, far.x - N.x * 0.075 + O.x * 0.06, far.y - N.y * 0.075 + O.y * 0.06, far.z - N.z * 0.075 + O.z * 0.06, [N.x * 0.9 + O.x * 0.12 - up.x * 0.25, N.y * 0.9 + O.y * 0.12 - up.y * 0.25, N.z * 0.9 + O.z * 0.12 - up.z * 0.25], [O.x, O.y, O.z], [i ? 0.7 : -0.7, -0.7, -0.2], 0.28);
    else { const q = 0.012 * sin(A.t * 0.55), k = 0.03 + q, f = B.head.matrixWorld; _c6.set(0, 0, 1).transformDirection(f).transformDirection(M); put(P, h.x + up.x * k + O.x * 0.112 - _c6.x * 0.03, h.y + up.y * k + O.y * 0.112 - _c6.y * 0.03 + b, h.z + up.z * k + O.z * 0.112 - _c6.z * 0.03, [up.x - _c6.x * 0.35, up.y - _c6.y * 0.35, up.z - _c6.z * 0.35], [O.x, O.y, O.z], [i ? 0.8 : -0.8, 0.55, 0], 0.2); }
  },
  // two who stand and hold each other: the arm next to the other one's head goes over the shoulder, the
  // other one round the ribs below the arm; both hands lie flat on the back
  embrace(i, P, L, A) {
    const a = A.a, o = a.ext.hug, M = _cm.copy(a.root.matrixWorld).invert(), W = o.byName.chest.matrixWorld, q = a.n.P.side, sd = i ? 1 : -1, over = sd === q, b = sin(A.t * 0.9 + i * 2), to = (v) => v.transformDirection(W).transformDirection(M);
    const w = (over ? _c0.set(-q * 0.085, 0.12, -0.155) : _c0.set(q * 0.085, -0.06 + 0.012 * b, -0.165)).applyMatrix4(W).applyMatrix4(M), f = to(over ? _c1.set(q * 0.62, -0.75, -0.04) : _c1.set(-q * 0.95, 0.28, 0.1)), u = to(_c2.set(0, 0.06, -1));
    put(P, w.x, w.y, w.z, [f.x, f.y, f.z], [u.x, u.y, u.z], over ? [sd * 0.75, 0.66, 0] : [sd * 0.75, -0.65, -0.05], 0.12);
  },
  palms(i, P, L, A) { const j = A.j[i], sd = i ? 1 : -1, p = onThigh(L, i, 0.52 + 0.03 * j[0], -0.12, 0.024); mix3(F, _d, _n, 1, 0.02, -0.5 - 0.12 * j[2]); mix3(UU, _d, _n, 0.02, -1, 0.1); put(P, p[0], p[1], p[2], F, UU, [sd * 0.8, -0.25, -0.5], 0.3 + 0.05 * sin(A.t * 0.7 + i * 2)); },
  // both hands in the lap, one over the other
  lap(i, P, L, A) { const top = i === A.top, sd = i ? 1 : -1, a = onThigh(L, i, 0.42, 0, 0), y0 = a[1], z0 = a[2], b = L.legs[1 - i]; void b; put(P, sd * 0.075, y0 + (top ? 0.05 : 0.024), z0 + (top ? 0.012 : -0.005), [-sd * 0.92, -0.08, 0.36], [sd * 0.1, 1, 0.3], [sd * 0.75, -0.3, -0.5], top ? 0.24 : 0.32); },
  // both hands at the laces of the right shoe: loops, and pulled tight
  lace(i, P, L, A) { const a = L.legs[1].a, sd = i ? 1 : -1, u = (A.t * 0.55) % 1, pull = 0.03 * sin(PI * min(1, max(0, (u - 0.62) / 0.3))) ** 2, w = 0.007 * sin(A.t * 7.3 + i * 2.1) * (u < 0.6 ? 1 : 0.2); put(P, a[0] + sd * (0.052 + pull) + w, a[1] + 0.088 + pull * 0.5 + 0.006 * sin(A.t * 6.1 + i * 1.7), a[2] + 0.075 + w, [-sd * 0.46, -0.62, 0.62], [sd * 0.72, 0.36, 0.55], [sd * 0.9, 0.2, -0.4], 0.52); },
  // the forearms on the thighs, the hands together between the knees
  clasp(i, P, L, A) { const top = i === A.top, sd = i ? 1 : -1, k0 = L.legs[0].k, k1 = L.legs[1].k, y = (k0[1] + k1[1]) / 2, z = (k0[2] + k1[2]) / 2, x = (k0[0] + k1[0]) / 2; put(P, x + sd * 0.062, y + 0.066 + (top ? 0.012 : 0), z - 0.005 + (top ? 0.018 : -0.008), [-sd * 0.62, -0.42, 0.62], [sd * 0.55, 0.62, 0.5], [sd * 0.85, -0.35, -0.3], top ? 0.42 : 0.5); },
  // the forearm on the thigh, the hand hanging loose over the inside of the knee
  loose(i, P, L, A) { const j = A.j[i], sd = i ? 1 : -1, p = onThigh(L, i, 0.93, -0.35, 0.028); put(P, p[0], p[1], p[2], [-sd * (0.35 + 0.25 * j[0]), -0.66, 0.62], [sd * 0.2, 0.62, 0.7], [sd * 0.8, -0.35, -0.35], 0.26); },
  // standing: one hand holding the other wrist low in front
  front(i, P, L, A) { const top = i === A.top, sd = i ? 1 : -1, y = (L.legs[0].h[1] + L.legs[1].h[1]) / 2, z = (L.legs[0].h[2] + L.legs[1].h[2]) / 2; put(P, sd * 0.065, y + (top ? 0.045 : 0.015), z + (top ? 0.185 : 0.155), [-sd * 0.62, -0.74, 0.12], [sd * 0.25, 0.05, 0.95], [sd * 0.9, -0.1, -0.35], top ? 0.42 : 0.25); },
  // on a table (A.a.table: { y, z: its near edge } in the person's own frame)
  table(i, P, L, A) { const j = A.j[i], sd = i ? 1 : -1, T = A.table(); put(P, sd * (0.15 + 0.05 * j[0]), T.y + 0.024, T.z + 0.13 + 0.05 * j[1], [-sd * (0.6 + 0.3 * j[2]), -0.03, 0.7], [sd * 0.12, 1, 0.02], [sd * 0.9, -0.2, -0.45], 0.24 + 0.12 * j[0]); },
  tclasp(i, P, L, A) { const top = i === A.top, sd = i ? 1 : -1, T = A.table(); put(P, sd * 0.072, T.y + 0.034 + (top ? 0.012 : 0), T.z + 0.15 + (top ? 0.014 : -0.008), [-sd * 0.66, 0.05, 0.72], [sd * 0.72, 0.68, 0.1], [sd * 0.95, -0.2, -0.25], top ? 0.42 : 0.5); },
  // at the wheel (A.a.wheel: { x, y, z: the hub, tilt, R, steer }): the hands close round the rim
  wheel(i, P, L, A) {
    const W = A.a.wheel, sd = i ? 1 : -1, hold = clamp(W.steer || 0, -0.85, 0.85), a = (sd > 0 ? A.grip[1] : PI - A.grip[0]) - hold, ct = cos(W.tilt), st = sin(W.tilt), rx = cos(a), ry = sin(a), nx = 0, ny = st, nz = -ct;      // (n: out of the wheel, at the driver)
    const px = W.x + rx * W.R, py = W.y + ry * W.R * ct, pz = W.z + ry * W.R * st, ox = rx, oy = ry * ct, oz = ry * st; void nx;
    // the fingers go round it from outside, forward and in; the back of the hand looks out
    const f = [-ox * 0.42, -ny * 0.9 - oy * 0.42 + 0.1, -nz * 0.9 - oz * 0.42], u = [ox * 0.9, ny * 0.35 + oy * 0.9, nz * 0.35 + oz * 0.9]; norm(f); norm(u);
    put(P, px - f[0] * 0.078 + u[0] * 0.026, py - f[1] * 0.078 + u[1] * 0.026, pz - f[2] * 0.078 + u[2] * 0.026, f, u, [sd * 0.75, -0.75, -0.1], 0.72);
  },
  // on the gear lever; on the arm rest or the sill of the door beside one (A.a.gear, A.a.sill). Once
  // something has been handed over (low) that hand lies on the leg
  gear(i, P, L, A) { const q = A.a.gear, sd = i ? 1 : -1; put(P, q.x - sd * 0.0, q.y + 0.045, q.z - 0.065, [0, -0.45, 0.85], [sd * 0.15, 0.85, 0.45], [sd * 0.6, -0.5, -0.6], 0.5); },
  sill(i, P, L, A) { const q = A.a.sill, sd = i ? 1 : -1, j = A.j[i]; put(P, q.x, q.y + 0.03, q.z + 0.05 * j[0], [-sd * 0.15, -0.16, 1], [sd * 0.35, 0.95, 0.05], [sd * 0.75, -0.5, -0.5], 0.26); },
};
// ---- a hand with something in it. From the chest: in front of one, the thumb up (a cup, flowers) or
// the palm towards the eyes (a letter); down at the side, clear of the leg, with what hangs from it;
// seated the wrist rests on the thigh
Object.assign(HOMES, {
  hup(i, P, L, A) { const sd = i ? 1 : -1, j = A.j[i], c = Math.cos(A.x[2] * 0.4), s = Math.sin(A.x[2] * 0.4), x = sd * (0.115 + 0.012 * j[0]), z = 0.265 + 0.015 * j[1]; L.toRoot(x * c + z * s, -0.185 + 0.012 * j[2], -x * s + z * c, _a); put(P, _a[0], _a[1], _a[2], [-sd * 0.42, 0.06, 0.9], [sd * 0.9, 0.08, 0.42], [sd * 0.65, -0.8, -0.35], 0.4); },
  hread(i, P, L, A) { const sd = i ? 1 : -1, j = A.j[i]; L.toRoot(sd * (0.095 + 0.01 * j[0]), -0.165 + 0.012 * j[2], 0.265 + 0.012 * j[1], _a); put(P, _a[0], _a[1], _a[2], [-sd * 0.72, 0.16, 0.62], [sd * 0.6, -0.3, 0.74], [sd * 0.75, -0.65, -0.3], 0.3); },
  hside(i, P, L, A) { const sd = i ? 1 : -1, g = L.legs[i], j = A.j[i], q = g.s || 0; void q; put(P, g.h[0] + sd * (0.125 + 0.008 * j[0]), g.h[1] - 0.085, g.h[2] + 0.02 + 0.02 * j[1], [sd * 0.03, -1, 0.08], [sd, 0.05, 0.2], [sd * 0.5, 0, -0.9], 0.6); },
  sup(i, P, L, A) { const sd = i ? 1 : -1, j = A.j[i], p = onThigh(L, i, 0.66 + 0.05 * j[0], -0.12, 0.034); put(P, p[0], p[1], p[2], [-sd * 0.5, 0.05, 0.86], [sd * 0.86, 0.12, 0.5], [sd * 0.72, -0.4, -0.55], 0.35); },
  sread(i, P, L, A) { const sd = i ? 1 : -1, j = A.j[i], p = onThigh(L, i, 0.6 + 0.05 * j[0], -0.3, 0.05); put(P, p[0] - sd * 0.02, p[1] + 0.02, p[2], [-sd * 0.7, 0.32, 0.62], [sd * 0.52, -0.42, 0.72], [sd * 0.75, -0.45, -0.5], 0.3); },
  // a bag stands on the lap, the hand on its fold
  slap(i, P, L, A) { const sd = i ? 1 : -1, p = onThigh(L, i, 0.52, -0.3, 0.2); void A; put(P, p[0] - sd * 0.045, p[1], p[2] - 0.05, [-sd * 0.55, -0.5, 0.66], [sd * 0.55, 0.62, 0.55], [sd * 0.8, -0.4, -0.4], 0.55); },
});
const SMALL = new Set(['foil', 'key', 'coins', 'pillbox', 'pills', 'bean', 'egg', 'riceball', 'tape', 'cap', 'seal', 'spoon', 'pencil', 'pen', 'brush', 'wetcloth', 'scarf', 'tissues']);
const way = (kind) => { const h = HOLD[kind]; return !h ? '' : h.hang ? 'side' : h.k !== 'p' || SMALL.has(kind) ? 'up' : 'read'; };
const PAIR = { lap: 1, clasp: 1, front: 1, tclasp: 1 };

// ---------------------------------------------------------------- ways to sit and stand
// [chance, lean forward, home of the two hands, feet forward, feet apart]
const SEAT = { up: [1.2, 0.03, ['thigh', 'thigh'], 0, 0], lap: [0.8, 0.05, ['lap', 'lap'], -0.02, -0.01], elbows: [1.5, 0.4, ['clasp', 'clasp'], -0.05, 0.035], loose: [0.9, 0.36, ['loose', 'loose'], -0.04, 0.045], one: [0.7, 0.24, ['loose', 'thigh'], -0.02, 0.03], back: [1, -0.1, ['thigh', 'lap1'], 0.1, 0.02] };
const TABLE = { up: [1, 0.04, ['table', 'table'], 0, 0], on: [1.3, 0.17, ['tclasp', 'tclasp'], -0.04, 0], back: [0.7, -0.07, ['table', 'table'], 0.05, 0.01] };
const STAND = { hang: [3, 0, ['', ''], 0, 0], front: [0.9, 0.02, ['front', 'front'], 0, 0] };
// how much of all this a pose allows: k the trunk, h the hands that are free to speak, set: the ways to sit
export const PLAY = {
  stand: { k: 1, h: [1, 1], set: STAND }, enter: { k: 1, h: [1, 1], set: STAND }, face: { k: 1, h: [1, 1], set: STAND }, hip: { k: 0.8, h: [0, 1] }, arms: { k: 0.8, h: [0, 0.6] }, pockets: { k: 0.8, h: [0.25, 0.7] }, lean: { k: 0.45, h: [0.3, 0.8] }, leanwall: { k: 0.45, h: [0.4, 0.9] },
  rail: { k: 0.35, h: [0, 0.8] }, smoke: { k: 0.7, h: [0.25, 0] }, cup: { k: 0.7, h: [0.7, 0] }, call: { k: 0.7, h: [0.6, 0] }, till: { k: 0.4, h: [0, 0] }, work: { k: 0.4, h: [0, 0] }, paint: { k: 0.6, h: [0, 0] }, arcade: { k: 0.5, h: [0, 0] }, number: { k: 0.4, h: [0, 0] }, give: { k: 0.6, h: [0.5, 0] }, reach: { k: 0.4, h: [0, 0] }, peace: { k: 0.5, h: [0, 0] }, tie: { k: 0.2, h: [0, 0] }, tiesit: { k: 0.2, h: [0, 0] }, bow: { k: 0, h: [0, 0] },
  sit: { k: 1, h: [1, 1], set: SEAT }, bench: { k: 1, h: [1, 1], set: SEAT }, desk: { k: 1, h: [1, 1], set: TABLE }, bedside: { k: 0.5, h: [0.5, 0.7] }, slump: { k: 0.35, h: [0, 0.4] }, curb: { k: 0.8, h: [0.8, 1], set: SEAT }, ledge: { k: 0.5, h: [0.5, 0.9] }, car: { k: 0.8, h: [0, 1], car: 1 },
  sitdown: { k: 0.5, h: [0, 0.7] }, tailor: { k: 0.8, h: [0.8, 0.9] }, kneel: { k: 0.6, h: [0.6, 0.7] }, kneelover: { k: 0.35, h: [0, 0] }, doze: { k: 0.2, h: [0, 0] }, crouch: { k: 0.5, h: [0, 0.7] }, knees: { k: 0.35, h: [0, 0] }, hold: { k: 0.2, h: [0, 0] }, held: { k: 0.2, h: [0, 0] },
};
PLAY.standsit = PLAY.sit; PLAY.knees2 = PLAY.knees;
const NONE = { k: 0, h: [0, 0] };
// the poses that leave the hand with something in it to itself; how long the hands take for the parts of a hand-over (pass.js)
const HANDY = new Set(['hip', 'arms', 'lean', 'leanwall', 'rail', 'bedside', 'slump', 'ledge', 'sitdown', 'tailor', 'kneel', 'lace', 'crouch', 'knees']), FIXED = new Set(['wheel', 'gear', 'sill', 'embrace', 'cradle']), TASKT = { push: 0.6, pocket: 0.55, reach: 0.8, meet: 0.62, see: 0.6, away: 0.7 };

export class Acting {
  constructor(a) {
    this.a = a; const [r, m, n] = TEMPER[a.id] || ANY; this.rate = r; this.amp = m; this.nerve = n; this.t = 0; this.top = random() < 0.6 ? 1 : 0; this.j = [0, 1].map(() => [rr(-1, 1), rr(-1, 1), rr(-1, 1)]); this.grip = [0.3, 0.25];
    this.H = [0, 1].map(() => ({ key: null, t0: 0, T: 0.01, r: new Float64Array(14), v: new Float64Array(14), out: new Float64Array(14), vel: new Float64Array(14), g: null, q: [], T0: mkPin(), T1: mkPin(), B: mkPin(), jit: 0 }));
    this.task = [null, null]; this.bow = 0; this.way = null; this.wayT = 0; this.x = new Float64Array(16); this.vx = new Float64Array(16); this.lean = this.side = this.twist = 0; this.hy = this.hp = this.hz = 0; this.nods = []; this.gz = [0, 0]; this.gzT = 0; this.gzOff = 0; this.feet = [[0, 0], [0, 0]]; this.ft = [[0, 0, 0], [0, 0, 0]]; this.env = this.slow = 0; this.sayT = -1; this.sayD = 0; this.shr = 0; this.k = 0; this.base = new Float32Array(15); this.bump = [0, 0]; this.fg = [null, null];
    const n0 = a.n; n0.pins = [mkPin(), mkPin()]; n0.pinFn = (nn, L, t, dt) => this.pins(nn, L, t, dt); n0.act = this;
  }
  get play() { return PLAY[this.a.pose] || NONE; }
  // the table in front, in the person's own measures (rig metres)
  table() { const a = this.a, T = a.tableAt; return T || (this._tb || (this._tb = { y: 0, z: 0 }), this._tb.y = 0.72 / a.sc, this._tb.z = 0.2, this._tb); }
  // ---- the words
  say(text, dur, o = {}) {
    this.sayT = 0; this.sayD = dur; this.quiet = !!o.quiet; const T = text.replace(/\[[^\]]*\]/g, ' ').trim(), len = max(1, T.length), P = []; let at = 0;
    for (const s of T.split(/(?<=[.,;:!?…])\s+/)) { if (!s) continue; const t0 = at / len * dur, t1 = (at + s.length) / len * dur; at += s.length + 1; if (P.length && t1 - P[P.length - 1].t0 < 1.3) { P[P.length - 1].t1 = t1; P[P.length - 1].s += ' ' + s; } else P.push({ t0, t1, s }); }
    this.phr = P; this.pi = 0; const sad = o.sad; this.soft = this.quiet || sad;
    // which phrases the hands take part in, and when: on the longest word
    let last = -9; const R = this.rate * (this.soft ? 0.6 : 1); for (const [i, p] of P.entries()) {
      p.ges = null; if (p.t1 - p.t0 < 0.5 || random() > R + (i === 0 && P.length === 1 && dur > 2.5 ? 0.25 : 0)) continue; const w = [...p.s.matchAll(/[\w']+/g)]; let b = w[0], bl = 0; for (const q of w) { const l = q[0].length + (q.index > p.s.length * 0.4 ? 1.5 : 0); if (l > bl) { bl = l; b = q; } }
      const ts = max(0.35, p.t0 + (b ? b.index / p.s.length : 0.4) * (p.t1 - p.t0) + 0.08); if (ts - last < 1.25) continue; last = ts; p.ges = { ts, k: gestureFor(p.s, this.soft), end: min(dur + 0.3, max(p.t1, ts + 0.6)) };
    }
    // (looks away to find the words, and back)
    if (random() < 0.62 && dur > 1.4) this.glance(rr(0.6, 1.3), rr(0.16, 0.45) * sgn(), rr(-0.1, 0.24)); if (dur > 4) this.later = rr(0.4, 0.65) * dur; else this.later = 0;
    if (dur > 2 && random() < 0.55) this.settle(rr(0.1, 0.6));
  }
  hush() { this.sayT = -1; this.phr = null; }
  // somebody else speaks for dur seconds
  hear(text, dur) { if (!this.play.k) return; const L = text.split(/(?<=[.,;:!?…])\s+/); let at = 0; for (const s of L) { at += s.length + 1; const t = at / text.length * dur; if (t > 0.9 && random() < 0.28) this.nods.push([t - 0.1, rr(0.05, 0.1), random() < 0.35 ? 2 : 1]); } if (random() < 0.4) this.settle(rr(0.4, max(1, dur * 0.6))); }
  glance(T, y, p) { this.gz[0] = y; this.gz[1] = p; this.gzT = T; }
  // change the way one sits or stands in s seconds
  settle(s) { if (this.wayT > s) this.wayT = s; }
  change() {
    const P = this.play, a = this.a; this.wayT = rr(7, 14) * (1.25 - 0.6 * this.nerve); for (const j of this.j) for (let k = 0; k < 3; k++) j[k] = rr(-1, 1); this.jv[0]++; this.jv[1]++;
    this.side = rr(-0.05, 0.05); this.twist = rr(-0.07, 0.07); if (!P.set) { this.way = null; this.lean = rr(-0.03, 0.06); return; }
    const S = P.set, o = this.way, L = Object.entries(S).filter(([k]) => k !== o && !(a.low && k === 'back')).map(([k, v]) => [k, v[0] * (a.mood === 'sad' || a.mood === 'cry' || a.mood === 'tired' ? (v[1] > 0.1 ? 1.8 : 0.6) : 1)]); const k = a.way && S[a.way] ? a.way : pick(L); if (PAIR[S[k][2][0]] && random() < 0.4) this.top = 1 - this.top;
    this.way = k; this.lean = S[k][1] + rr(-0.03, 0.04); const flip = random() < 0.5 ? 1 : 0; this.flip = flip; const fz = S[k][3], fx = S[k][4]; if (P.set !== STAND) for (let i = 0; i < 2; i++) this.ft[i] = [this.t + i * 0.18 + rr(0, 0.2), fx + rr(-0.01, 0.015), fz + rr(-0.05, 0.05)];
  }
  stirs(i) { const a = this.a, p = a.stir; return !!p && a.holds === 'ladle' && i === (a.holdI ?? 1) && Math.hypot(p.x - a.x, p.z - a.z) < 0.95; }
  embraces() { const a = this.a, o = a.ext.hug; return !!o && !!o.byName && !!a.n.P && !a.n.beside && !a.seated && !o.seated && o.ext.hug === a; }
  homeOf(i) {
    const P = this.play, a = this.a; if (a.pose === 'hold' && a.cradle) return 'cradle'; if (this.embraces()) return 'embrace'; if (this.stirs(i)) return 'stir'; if (a.holds === 'receiver' && i === (a.holdI ?? 1)) return 'ear'; if (a.pose === 'tie' || a.pose === 'tiesit') return 'lace'; if (a.holdHome && a.holdHome[i]) return a.holdHome[i]; if (a.holds && i === (a.holdI ?? 1)) { const w = way(a.holds), s = P.set === SEAT || P.car; return !w ? '' : s ? (w === 'side' ? 'slap' : 's' + w) : P.set === TABLE ? 'h' + (w === 'side' ? 'up' : w) : 'h' + w; } if (P.car) { if (a.wheel) return i === 1 && this.shift > 0 && a.gear ? 'gear' : 'wheel'; if (this.task[1 - i]) this.low = 1; return a.sill && i === a.sill.i && !this.low ? 'sill' : 'thigh'; }
    if (a.palms && P.set === SEAT) return 'palms'; if (!P.set || !this.way) return ''; const h = P.set[this.way][2], q = h[this.flip ? 1 - i : i]; return q === 'lap1' ? 'thigh' : PAIR[q] || q === '' ? h[0] === h[1] ? h[0] : q : q;
  }
  free(i) { const n = this.a.n, P = this.play; return (P.h[i] || 0) * ((i === (this.a.holdI ?? 1) && this.a.holds) || this.task[i] ? 0 : 1) * (this.a.fid2 ? 0 : 1) * ((n.extB || 0) > 0.05 ? 0 : 1); }

  // ---- before the pose: what the trunk, the head and the eyes do
  tick(dt, t) {
    const a = this.a, n = a.n, P = this.play; this.t = t; n.stir = this.stirs(a.holdI ?? 1) ? 1 + (a.holdI ?? 1) : 0; const seat = P.set === SEAT || P.set === TABLE; if (a.palms && P.set === SEAT) { const e = a.palms === true ? (a.palms = new THREE.Vector3()) : a.palms; a.hand(0, _pv); e.copy(a.hand(1, _pw)).add(_pv).multiplyScalar(0.5); a.eyesOn = e; }
    if (this.pose !== a.pose) { this.pose = a.pose; this.way = null; this.wayT = 0; this.low = 0; } if ((this.wayT -= dt) <= 0) this.change();
    const mv = a.v > 0.1 || n.kt.walk ? 1 : 0; this.k += ((mv ? 0.35 : 1) * P.k * (1 - 0.65 * min(1, n.extB || 0)) - this.k) * min(1, dt * 2.5);
    // speaking: the loudness, quick and slow
    const E = a.talking ? a.mouth || 0 : 0; this.env += (E - this.env) * min(1, dt * 14); this.slow += (E - this.slow) * min(1, dt * 1.6); const beat = clamp(this.env - this.slow, -0.4, 0.6);
    if (this.sayT >= 0) {
      this.sayT += dt; const s = this.sayT; if (this.later && s > this.later) { this.later = 0; this.glance(rr(0.6, 1.5), rr(0.18, 0.48) * sgn(), rr(-0.08, 0.26)); }
      const p = this.phr && this.phr[this.pi]; if (p && s >= p.t0) { this.pi++; this.hy = rr(-0.09, 0.09); this.hz = rr(-0.075, 0.075); this.hp = rr(-0.04, 0.05); if (p.ges) this.gesture(p.ges, s); }
      if (!a.talking && s > this.sayD + 0.5) this.hush();
    } else { this.hy *= 1 - min(1, dt * 0.8); this.hp *= 1 - min(1, dt * 0.8); this.hz += ((this.lz || 0) - this.hz) * min(1, dt * 0.8); if ((this.lzT = (this.lzT || 0) - dt) < 0) { this.lzT = rr(3, 7); this.lz = rr(-0.07, 0.07); } }
    // the eyes go off for a moment and come back
    if (this.gzT > 0) this.gzT -= dt; else { this.gz[0] = this.gz[1] = 0; if ((this.gzOff -= dt) <= 0) { this.gzOff = rr(1.9, 5.2) * (1.3 - 0.6 * this.nerve); if (a.lookAt && !a.stare) { const sad = a.mood === 'sad' || a.mood === 'cry' || a.mood === 'numb'; this.glance(rr(0.7, 2.2) * (sad ? 1.6 : 1), rr(0.18, 0.55) * sgn(), sad ? rr(0.14, 0.38) : rr(-0.1, 0.28)); } } }
    // nods
    let nod = 0; for (let i = this.nods.length - 1; i >= 0; i--) { const q = this.nods[i]; q[0] -= dt; if (q[0] < 0) { const u = -q[0], D = 0.42 * q[2]; if (u > D) this.nods.splice(i, 1); else nod += q[1] * sin(u / 0.42 * PI) ** 2 * (u > 0.42 ? 0.6 : 1); } }
    // the trunk follows the eyes, a little late
    const ly = n.look[0], tw = this.twist + clamp((abs(ly) - 0.18) * 0.34, 0, 0.26) * Math.sign(ly), lean = this.lean + (a.talking ? 0.035 : 0) + this.bow * 1.6, sway = seat ? 0.012 : 0.008;
    const X = this.x, V = this.vx, to = (i, v, w) => { const h = min(dt, 0.05), k = w * w * h; V[i] = (V[i] + k * (v - X[i])) / (1 + 2 * 0.95 * w * h + k * h); return (X[i] += V[i] * h); }, s0 = a.seed;
    const L = to(0, lean, 3.1), S = to(1, this.side, 2.6), T = to(2, tw, 3.4), hy = to(3, this.hy, 5), hp = to(4, this.hp + 0.14 * beat, 9), hz = to(5, this.hz, 4), be = to(6, beat, 8), sh = to(7, this.shr, 7), k = this.k;
    // (what a car or a train does to those inside: n.sway [side, forward])
    const cx = to(8, (a.sway ? a.sway[0] : 0), 5), cz = to(9, (a.sway ? a.sway[1] : 0), 5);
    const B = this.base, w1 = sway * sin(t * 0.47 + s0 * 3) + sway * 0.6 * sin(t * 0.83 + s0), w2 = sway * sin(t * 0.39 + s0 * 5); B.fill(0);
    B[0] = L * 0.42 + w1 * 0.5; B[3] = L * 0.42 + be * 0.02 - cz * 0.5; B[6] = L * 0.16 + be * 0.025 - cz * 0.3; B[2] = S * 0.25; B[5] = S * 0.6 + w2 - cx * 0.6; B[8] = S * 0.3 - cx * 0.3; B[4] = T * 0.55; B[7] = T * 0.45;
    B[9] = -L * 0.3 + hp * 0.4 + nod * 0.35 + cz * 0.3; B[12] = -L * 0.52 + hp * 0.6 + nod + cz * 0.35 - w1; B[10] = -T * 0.4 + hy * 0.4; B[13] = -T * 0.6 + hy * 0.6; B[11] = hz * 0.4 - S * 0.3 + cx * 0.4; B[14] = hz * 0.6 - S * 0.4 + cx * 0.4 - w2;
    for (let i = 0; i < 15; i++) B[i] *= k; this.sh = sh * k; this.shr = max(0, this.shr - dt * 0.03);
    // the feet, one after the other
    for (let i = 0; i < 2; i++) { const f = this.feet[i], q = this.ft[i], u = clamp((t - q[0]) / 0.55, 0, 1); if (!q[3] || q[4] !== q[0]) { q[3] = [f[0], f[1]]; q[4] = q[0]; } const e = u * u * (3 - 2 * u); if (seat) { f[0] = lerp(q[3][0], q[1], e); f[1] = lerp(q[3][1], q[2], e); f[2] = 0.028 * sin(PI * u) * min(1, abs(q[2] - q[3][1]) * 14); } else { f[0] *= 0.96; f[1] *= 0.96; f[2] = 0; } }
    this.jig = this.nerve > 0.7 && seat && sin(t * 0.21 + s0 * 7) > 0.1 ? min(1, (this.jig || 0) + dt) : max(0, (this.jig || 0) - dt);
    // the driver: the gears now and then
    if (this.shift > 0) this.shift -= dt;
  }
  // ---- a gesture: ready, the stroke on the word, hold, and back
  gesture(q, s) {
    const g = G[q.k], one = () => { const l = this.free(0), r = this.free(1); return r >= l * (random() < 0.3 ? 0.4 : 0.9) && r > 0 ? 1 : l > 0 ? 0 : -1; }; let L = g.two ? [0, 1].filter((i) => random() < this.free(i)) : [one()].filter((i) => i >= 0 && random() < this.free(i)); if (g.two && !L.length) return; if (!L.length) return;
    const amp = this.amp * (this.soft ? 0.5 : 1) * rr(0.8, 1.05), now = this.t, d = max(0.05, q.ts - s), jx = rr(-0.02, 0.02), jy = rr(-0.02, 0.025);
    for (const i of L) { const H = this.H[i], o = { k: q.k, amp, jx, jy: jy + (i ? 0 : 0.012) }, lag = i === L[0] ? 0 : 0.05, R = min(0.7, max(0.5, d - 0.12)); H.q = [{ at: now + max(0, d - 0.14 - R) + lag, T: R + 0.08, g: { ...o, st: 0 } }, { at: now + max(0.4, d - 0.16) + lag, T: 0.36, g: { ...o, st: 1 } }];
      let e = now + (q.end - s); if (g.n && q.end - q.ts > 0.9) { H.q.push({ at: now + d + 0.32, T: 0.26, g: { ...o, st: 0.45 } }, { at: now + d + 0.62, T: 0.24, g: { ...o, st: 1 } }); } H.q.push({ at: max(now + d + (g.hold ? 0.9 : 0.45), e - rr(0, 0.35)) + lag, T: rr(0.7, 1), g: null }); }
    if (g.sh) this.shr = g.sh * amp; if (q.k === 'shrug') this.hz = rr(0.06, 0.12) * sgn();
  }

  // ---- after the legs and the trunk: where the hands are
  pins(n, L, t, dt) {
    const h = max(1e-4, min(dt, 0.1)); for (let i = 0; i < 2; i++) {
      const H = this.H[i], B = armAt(i, H.B), T = H.T0, sd = i ? 1 : -1, P = n.pins[i]; B.w = 0;
      while (H.q.length && t >= H.q[0].at) { const q = H.q.shift(); H.g = q.g; H.next = q.T; }
      if (H.g && (n.extB > 0.3 || !PLAY[this.a.pose])) { H.g = null; H.q.length = 0; }
      // things somebody does with that hand in between (scratching ..), or with what they hold: the pose's own arm
      const idle = n.gsW ? n.gsW[i] : 0, tk = this.task[i], held = this.a.holds && i === (this.a.holdI ?? 1), busy = !tk && (idle > 0.02 || ((n.extB || 0) > 0.05 && !this.embraces()) || (held && !this.play.set && !this.play.car && !HANDY.has(this.a.pose) && !this.a.n.stir && this.a.holds !== 'receiver') || this.a.fid2); let home = busy || tk ? '' : this.homeOf(i); if (this.a.v > 0.15 && !(held && !home.startsWith('s'))) home = '';
      let tn = ''; if (tk) { tn = tk(T, L); if (!tn) { home = this.homeOf(i); if (home) HOMES[home](i, T, L, this); else copy(T, B); } } else if (home) HOMES[home](i, T, L, this); else copy(T, B);
      if (H.g) {
        const g = G[H.g.k], st = H.g.st, A = H.g.amp, q = H.T1, yw = clamp(n.look[0] - this.x[2], -0.7, 0.7) * 0.5, c = cos(yw), s = sin(yw), rot = (x, y, z, o, v) => { const X = x * c + z * s, Z = -x * s + z * c; return v ? L.toRoot(X, y, Z, o) : L.dir(X, y, Z, o); }, b = this.env * 0.03 * st;
        const x = (lerp(g.a[0], g.b[0], st) + H.g.jx) * sd, y = lerp(g.a[1], g.b[1], st) + H.g.jy - b, z = lerp(g.a[2], g.b[2], st); rot(x, y, z, _a, 1); q.x = _a[0]; q.y = _a[1]; q.z = _a[2]; const f0 = g.fa || g.f, fx = lerp(f0[0], g.f[0], st), fy = lerp(f0[1], g.f[1], st) - b * 5, fz = lerp(f0[2], g.f[2], st); rot(fx * sd, fy, fz, q.f); rot(g.u[0] * sd, g.u[1], g.u[2], q.u); rot(POLE[0] * sd, POLE[1], POLE[2], q.e); norm(q.f); norm(q.u); norm(q.e);
        const k = clamp(0.35 + 0.65 * A, 0, 1), m = min(1, A * 1.35); T.x = lerp(T.x, q.x, k); T.y = lerp(T.y, q.y, k); T.z = lerp(T.z, q.z, k); norm(T.e); for (let j = 0; j < 3; j++) { T.f[j] = lerp(T.f[j], q.f[j], m); T.u[j] = lerp(T.u[j], q.u[j], m); T.e[j] = lerp(T.e[j], q.e[j], m); } T.g = lerp(T.g, g.g, m); T.w = 1;
      }
      norm(T.e);
      // from where the hand was to where it goes: what is left of the way dies away smoothly
      const O = H.out, key = H.g ? 'g' + H.g.k + H.g.st : tn ? 't' + tn : home + (busy ? '!' : ''), Y = this.arr || (this.arr = new Float64Array(14)); Y[0] = T.x; Y[1] = T.y; Y[2] = T.z; for (let j = 0; j < 3; j++) { Y[3 + j] = T.f[j]; Y[6 + j] = T.u[j]; Y[9 + j] = T.e[j]; } Y[12] = T.g; Y[13] = T.w;
      if (H.key === null || this.a.cut || dt > 0.3) { H.r.fill(0); H.v.fill(0); H.t0 = t - 9; H.T = 0.01; H.key = key; if (!H.g) H.q.length = 0; }
      else if (key !== H.key || this.jv[i] !== H.jv) { const T1 = H.next || (tn ? TASKT[tn] || 0.7 : busy && idle > 0.02 ? 0.45 : rr(0.7, 0.95)); H.next = 0; for (let j = 0; j < 14; j++) { H.r[j] = O[j] - Y[j]; H.v[j] = clamp(H.vel[j], -6, 6) * T1; } H.t0 = t - h; H.T = T1; H.key = key; H.up = !H.g && home && home !== 'wheel' ? 0.045 : 0.012; }
      H.jv = this.jv[i];
      const u = clamp((t - H.t0) / H.T, 0, 1), u2 = u * u, u3 = u2 * u, r0 = 1 - u3 * (10 - 15 * u + 6 * u2), r1 = u - u3 * (6 - 8 * u + 3 * u2); let l2 = 0;
      for (let j = 0; j < 14; j++) { const r = H.r[j] * r0 + H.v[j] * r1, o = Y[j] + r; H.vel[j] = u < 1 ? (r - (H.pr ? H.pr[j] : r)) / h : 0; (H.pr || (H.pr = new Float64Array(14)))[j] = r; O[j] = o; if (j < 3) l2 += H.r[j] * H.r[j]; }
      // (in an arc, not through what lies between)
      const arc = u < 1 ? (H.up || 0) * sin(PI * u) ** 2 * min(1, sqrt(l2) * 6) : 0; P.x = O[0]; P.y = O[1] + arc; P.z = O[2]; for (let j = 0; j < 3; j++) { P.f[j] = O[3 + j]; P.u[j] = O[6 + j]; P.e[j] = O[9 + j]; } norm(P.f); P.g = clamp(O[12], 0, 1); const w = clamp(O[13] * 2.2, 0, 1); P.w = w * w * (3 - 2 * w);
      const F0 = H.g && G[H.g.k].fing ? FINGERS[G[H.g.k].fing] : null; if (F0) this.fg[i] = { k: this.fg[i] ? this.fg[i].k : 0, ...F0 }; if (this.fg[i]) { this.fg[i].k = clamp(this.fg[i].k + (F0 ? 1 : -1) * h * 4, 0, 1); if (!this.fg[i].k) this.fg[i] = null; }
      P.fix = (P.fix || 0) + ((!H.g && (tn === 'meet' || !tn && FIXED.has(home)) ? 1 : 0) - (P.fix || 0)) * min(1, h * 6);
      this.guard(P, L, i);
    }
  }
  get jv() { return this._jv || (this._jv = [0, 0]); }
  // no hand in the own thighs: out of them along the shortest way
  guard(P, L, i) {
    if (!this.a.seated || PLAY[this.a.pose] === undefined) return; let mx = 0; const D = [0, 0, 0];
    for (let q = 0; q < 2; q++) { const g = L.legs[q], ax = g.h[0], ay = g.h[1], az = g.h[2], bx = g.k[0] - ax, by = g.k[1] - ay, bz = g.k[2] - az, bb = bx * bx + by * by + bz * bz;
      for (const d of [0, 0.085, 0.15]) { const x = P.x + P.f[0] * d - ax, y = P.y + P.f[1] * d - ay, z = P.z + P.f[2] * d - az, s = (x * bx + y * by + z * bz) / bb; if (s < -0.1 || s > 1.12) continue; const S = clamp(s, 0, 1), dx = x - bx * S, dy = y - by * S, dz = z - bz * S, l = sqrt(dx * dx + dy * dy + dz * dz) || 1e-4, R = topR(S) + CLOTH + (d === 0 ? 0.02 : d < 0.1 ? 0.014 : 0.006), e = R - l; if (e > mx) { mx = e; const ny = max(dy / l, 0.25), k = 1 / sqrt(dx * dx / (l * l) + ny * ny + dz * dz / (l * l)); D[0] = dx / l * k; D[1] = ny * k; D[2] = dz / l * k; } } }
    if (mx > 0) { P.x += D[0] * mx; P.y += D[1] * mx; P.z += D[2] * mx; P.w = max(P.w, clamp(mx * 60, 0, 1)); } void i;
  }
}
