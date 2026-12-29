// Shared pose + IK helpers for the character animation modules.
// Model space: feet at the origin, facing +Z, +X is the character's left.
// "L" bones sit at -X (sd = -1), "R" bones at +X (sd = +1).
import * as THREE from 'three';
import { SHX, HPX } from '../wear/rig.js';

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const fract = (x) => x - Math.floor(x);
// smooth pseudo-noise from a few incommensurate sines
export const wob = (t, s) => (Math.sin(t * 1.13 + s) * 0.5 + Math.sin(t * 0.71 + s * 2.3) * 0.3 + Math.sin(t * 2.31 + s * 4.1) * 0.2);
// fade in, hold, fade out over a duration
export const env = (t, d, i = 0.35, o = 0.45) => sstep(0, i, t) * sstep(d, d - o, t);

// the whole character is drawn at this scale: model space is a 1.73 m figure, the world sees
// her at about 1.58 m (the height of the women in the crowd). Heights and distances that come
// from the world (seats, railings, the car's seat and wheel) are divided by it before they
// become pose targets, and root motion from a pose is multiplied by it.
export const SCALE = 0.91;
// skeleton dimensions (must match BONE_DEF in model.js)
export const HIP_Y = 0.95, THIGH = 0.43, SHIN = 0.39, ANKLE = 0.08;
export const UPPER = 0.27, FORE = 0.243;
export const LEG_J = [new THREE.Vector3(-HPX, -0.05, 0), new THREE.Vector3(HPX, -0.05, 0)];
export const SHOULDER = [new THREE.Vector3(-SHX, 0.155, -0.01), new THREE.Vector3(SHX, 0.155, -0.01)];
export const SPINE_OFF = new THREE.Vector3(0, 0.08, 0), CHEST_OFF = new THREE.Vector3(0, 0.19, 0);
export const HEEL = 0.08, BALL = 0.13;

export const DOWN = new THREE.Vector3(0, -1, 0), UP = new THREE.Vector3(0, 1, 0);
export const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3();
export const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _q4 = new THREE.Quaternion();
export const _e = new THREE.Euler();
export const qE = (q, x, y, z, o = 'XYZ') => q.setFromEuler(_e.set(x, y, z, o));

// ----------------------------------------------------------------- pose
export const KEYS = ['hx', 'hy', 'hz', 'hrx', 'hry', 'hrz', 'sx', 'sy', 'sz', 'cx', 'cy', 'cz', 'nx', 'ny', 'nz', 'ex', 'ey', 'ez',
  'f0x', 'f0y', 'f0z', 'f0p', 'f0w', 'f0c', 'f1x', 'f1y', 'f1z', 'f1p', 'f1w', 'f1c', 'k0', 'k1', 'phone', 'flash',
  // the shoulder girdles moved off rest (left, right: y up, z forward; metres)
  'u0y', 'u0z', 'u1y', 'u1z'];
// an arm: shoulder, elbow and wrist rotations, and g, how far the fingers curl (0 = relaxed,
// 1 = a fist, below 0 = opening out flat); p: how far the hand is in a pocket
export class Arm {
  constructor() { this.up = new THREE.Quaternion(); this.lo = new THREE.Quaternion(); this.hand = new THREE.Quaternion(); this.g = 0.15; this.p = 0; }
  copy(o) { this.up.copy(o.up); this.lo.copy(o.lo); this.hand.copy(o.hand); this.g = o.g; this.p = o.p; return this; }
  blend(o, w) { this.up.slerp(o.up, w); this.lo.slerp(o.lo, w); this.hand.slerp(o.hand, w); this.g += (o.g - this.g) * w; this.p += (o.p - this.p) * w; }
}
export class Pose {
  constructor() { for (const k of KEYS) this[k] = 0; this.arm = [new Arm(), new Arm()]; }
  copy(o) { for (const k of KEYS) this[k] = o[k]; this.arm[0].copy(o.arm[0]); this.arm[1].copy(o.arm[1]); return this; }
  blend(o, w) {
    if (w <= 0.0005) return this;
    if (w >= 0.9995) return this.copy(o);
    for (const k of KEYS) this[k] += (o[k] - this[k]) * w;
    this.arm[0].blend(o.arm[0], w); this.arm[1].blend(o.arm[1], w);
    return this;
  }
  foot(i, x, y, z, p = 0, w = 0, c = 1) {
    const s = 'f' + i; this[s + 'x'] = x; this[s + 'y'] = y; this[s + 'z'] = z; this[s + 'p'] = p; this[s + 'w'] = w; this[s + 'c'] = c;
  }
}

// two-bone solve: from joint S towards target T with the middle joint pushed towards `pole`.
// Writes the upper direction into U, the lower direction into L and into W the unit vector
// perpendicular to U, in the bend plane, on the outside of the joint (unit vectors).
export const _W = new THREE.Vector3();
export function solve2(S, T, pole, a, b, U, L) {
  const D = _v1.subVectors(T, S);
  let d = D.length();
  if (d < 1e-5) { D.set(0, -1, 0); d = 1e-5; }
  D.divideScalar(d);
  d = clamp(d, Math.abs(a - b) + 0.01, (a + b) * 0.9995);
  const cosA = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
  const P = _v2.copy(pole).addScaledVector(D, -pole.dot(D));
  if (P.lengthSq() < 1e-8) P.set(0, 0, 1).addScaledVector(D, -D.z);
  P.normalize();
  U.copy(D).multiplyScalar(cosA).addScaledVector(P, sinA);
  L.copy(D).multiplyScalar(d).addScaledVector(U, -a).normalize();
  _W.copy(D).multiplyScalar(-sinA).addScaledVector(P, cosA);
}

// limb chain rotations from the solved directions (uses W from the last solve2).
// `bendFwd` true: the lower bone folds towards local +Z (elbow); false: towards -Z (knee).
// Returns the bend angle.
export function chainFromDirs(Ud, Ld, bendFwd, qUp) {
  qUp.setFromUnitVectors(DOWN, Ud);
  // twist about the bone so that local +Z points to the outside of the joint (knee)
  // or to the inside (elbow)
  const inv = _q4.copy(qUp).invert();
  const pz = _v3.copy(_W).applyQuaternion(inv);
  const phi = bendFwd ? Math.atan2(-pz.x, -pz.z) : Math.atan2(pz.x, pz.z);
  qUp.multiply(qE(_q3, 0, phi, 0));
  const l = _v4.copy(Ld).applyQuaternion(_q4.copy(qUp).invert());
  return bendFwd ? Math.max(0, Math.atan2(l.z, -l.y)) : Math.max(0, Math.atan2(-l.z, -l.y));
}

// arm by forward kinematics: x swing (+back), z abduction (+out), elbow bend, twist (+ palm up)
export function armFK(arm, sd, x, z, elbow, twist = 0, hx = 0, hz = 0, y = 0) {
  qE(arm.up, x, y * sd, z * sd); arm.p = 0;
  qE(arm.lo, -elbow, twist * 0.6 * sd, 0);
  qE(arm.hand, hx, twist * 0.4 * sd, hz * sd);
}
// arm by IK towards a hand target in chest space (x given as outward), elbow towards the pole.
// `palm` (chest space, x outward) turns the forearm/wrist so the palm faces that way;
// `twist` is added on top (+ = supinate).
export const _T = new THREE.Vector3(), _P = new THREE.Vector3(), _U = new THREE.Vector3(), _L = new THREE.Vector3();
export const _pa = new THREE.Vector3(), _pd = new THREE.Vector3(), _pc = new THREE.Vector3();
export function armIK(arm, sd, tx, ty, tz, px, py, pz, twist = 0, hx = 0, hz = 0, palm = null) {
  _T.set(tx * sd, ty, tz); _P.set(px * sd, py, pz).normalize(); arm.p = 0;
  solve2(SHOULDER[sd < 0 ? 0 : 1], _T, _P, UPPER, FORE, _U, _L);
  const bend = chainFromDirs(_U, _L, true, arm.up);
  let tw = twist * sd;
  if (palm) {
    const qf = _q1.copy(arm.up).multiply(qE(_q2, -bend, 0, 0));
    const ax = _pa.set(0, -1, 0).applyQuaternion(qf);
    const p0 = _pc.set(-sd, 0, 0).applyQuaternion(qf);   // palm normal with no twist
    const d = _pd.set(palm[0] * sd, palm[1], palm[2]);
    d.addScaledVector(ax, -d.dot(ax));
    if (d.lengthSq() > 1e-8) {
      d.normalize();
      tw -= Math.atan2(_v3.crossVectors(p0, d).dot(ax), p0.dot(d));
    }
  }
  qE(arm.lo, -bend, tw * 0.6, 0);
  qE(arm.hand, hx, tw * 0.4, hz * sd);
}

// root-space position/orientation of the chest bone for a pose (used to place IK targets)
export const CF = { p: new THREE.Vector3(), q: new THREE.Quaternion(), qi: new THREE.Quaternion() };
export function chestFrame(P) {
  const qh = qE(_q1, P.hrx, P.hry, P.hrz), qs = qE(_q2, P.sx, P.sy, P.sz);
  CF.p.set(P.hx, HIP_Y + P.hy, P.hz).add(_v1.copy(SPINE_OFF).applyQuaternion(qh));
  CF.q.copy(qh).multiply(qs);
  CF.p.add(_v1.copy(CHEST_OFF).applyQuaternion(CF.q));
  CF.q.multiply(qE(_q2, P.cx, P.cy, P.cz));
  CF.qi.copy(CF.q).invert();
  return CF;
}
// IK an arm to a root-space target (x actual, not mirrored); pole and palm with x outward
export const _pr = [0, 0, 0];
export function armIKRoot(P, arm, sd, x, y, z, px, py, pz, twist = 0, hx = 0, hz = 0, palm = null) {
  const f = chestFrame(P);
  const t = _v4.set(x, y, z).sub(f.p).applyQuaternion(f.qi);
  const tx = t.x * sd, ty = t.y, tz = t.z;
  const pole = _v3.set(px * sd, py, pz).applyQuaternion(f.qi);
  const ppx = pole.x * sd, ppy = pole.y, ppz = pole.z;
  let pc = null;
  if (palm) { const v = _pd.set(palm[0] * sd, palm[1], palm[2]).applyQuaternion(f.qi); _pr[0] = v.x * sd; _pr[1] = v.y; _pr[2] = v.z; pc = _pr; }
  armIK(arm, sd, tx, ty, tz, ppx, ppy, ppz, twist, hx, hz, pc);
}

// ----------------------------------------------------------------- locomotion gait
// stance foot: the flat-foot ankle position slides back at exactly the body speed,
// rolling over the heel at the start and the ball of the foot at the end
export function stanceFoot(u, range, off, pStrike, pOff, out) {
  const z = range * (0.5 - u) + off;
  const p = u < 0.5 ? pStrike * (1 - sstep(0, 0.17, u)) : pOff * Math.pow(sstep(0.44, 1.04, u), 1.45) * 1.02;
  if (p < 0) { // heel pivot (toes up)
    const hz = z - HEEL, c = Math.cos(p), s = Math.sin(p);
    out.y = ANKLE * c - HEEL * s; out.z = hz + ANKLE * s + HEEL * c;
  } else { // ball pivot (heel up)
    const bz = z + BALL, c = Math.cos(p), s = Math.sin(p);
    out.y = ANKLE * c + BALL * s; out.z = bz + ANKLE * s - BALL * c;
  }
  out.p = p;
}


// ----------------------------------------------------------------- root-space frames of a pose
// (the root's lean is not included). Results go into the given vectors / quaternions.
const _fa = new THREE.Vector3(), _fb = new THREE.Quaternion();
const NECK_OFF = new THREE.Vector3(0, 0.2, -0.008), HEAD_OFF = new THREE.Vector3(0, 0.08, 0.004);
export function hipFrame(P, outP, outQ) {
  outP.set(P.hx, HIP_Y + P.hy, P.hz); qE(outQ, P.hrx, P.hry, P.hrz);
}
export function headFrame(P, outP, outQ) {
  const f = chestFrame(P);
  outQ.copy(f.q); outP.copy(f.p).add(_fa.copy(NECK_OFF).applyQuaternion(outQ));
  outQ.multiply(qE(_fb, P.nx, P.ny, P.nz));
  outP.add(_fa.copy(HEAD_OFF).applyQuaternion(outQ));
  outQ.multiply(qE(_fb, P.ex, P.ey, P.ez));
}
// wrist (hand bone) position and hand orientation
// the neck bone's frame in root space for pose P (its rotation included)
export function neckFrame(P, outP, outQ) {
  const f = chestFrame(P);
  outQ.copy(f.q); outP.copy(f.p).add(_fa.copy(NECK_OFF).applyQuaternion(outQ));
  outQ.multiply(qE(_fb, P.nx, P.ny, P.nz));
}
export function handFrame(P, i, outP, outQ) {
  const f = chestFrame(P);
  outP.copy(SHOULDER[i]).applyQuaternion(f.q).add(f.p);
  outQ.copy(f.q).multiply(P.arm[i].up);
  outP.add(_fa.set(0, -UPPER, 0).applyQuaternion(outQ));
  outQ.multiply(P.arm[i].lo);
  outP.add(_fa.set(0, -FORE, 0).applyQuaternion(outQ));
  outQ.multiply(P.arm[i].hand);
}
// IK an arm so that a point fixed in the hand (`off`, hand space) lands on a root-space target
const _hp = new THREE.Vector3(), _hq = new THREE.Quaternion(), _ho = new THREE.Vector3();
export function placeHand(P, i, off, tx, ty, tz, pole, palm, twist = 0, hx = 0, hz = 0) {
  const sd = i ? 1 : -1;
  let wx = tx, wy = ty, wz = tz;
  for (let k = 0; k < 3; k++) {
    armIKRoot(P, P.arm[i], sd, wx, wy, wz, pole[0], pole[1], pole[2], twist, hx, hz, palm);
    handFrame(P, i, _hp, _hq);
    _ho.copy(off).applyQuaternion(_hq).add(_hp);
    wx += tx - _ho.x; wy += ty - _ho.y; wz += tz - _ho.z;
  }
  armIKRoot(P, P.arm[i], sd, wx, wy, wz, pole[0], pole[1], pole[2], twist, hx, hz, palm);
}
// a point of a chest-attached matrix (e.g. a backpack stow slot) in root space
export function chestPoint(P, m4, local, out) {
  const f = chestFrame(P);
  return out.copy(local).applyMatrix4(m4).applyQuaternion(f.q).add(f.p);
}
// quadratic bezier between three points
export function bez(a, b, c, t, out) {
  const u = 1 - t;
  return out.set(u * u * a.x + 2 * u * t * b.x + t * t * c.x, u * u * a.y + 2 * u * t * b.y + t * t * c.y, u * u * a.z + 2 * u * t * b.z + t * t * c.z);
}
// down on one knee, k 0..1; lead: the foot that stays flat in front
export function stanceKnee(P, k, lead) {
  const r = 1 - lead, d = lead ? 1 : -1, p = 1.12, go = (i, x, y, z, q) => { const f = 'f' + i, up = Math.sin(Math.PI * k) * (i === r ? 0.05 : 0.03); P[f + 'x'] = lerp(P[f + 'x'], x, k); P[f + 'y'] = lerp(P[f + 'y'], y, k) + up; P[f + 'z'] = lerp(P[f + 'z'], z, k); P[f + 'p'] = lerp(P[f + 'p'], q, k); P[f + 'w'] = lerp(P[f + 'w'], i ? 0.12 : -0.12, k); P['k' + i] = lerp(P['k' + i], i === lead ? 0.42 : 0.12, k); };
  go(lead, d * 0.15, ANKLE, 0.2, 0); go(r, -d * 0.1, ANKLE * Math.cos(p) + BALL * Math.sin(p), -0.36, p);
  P.hy -= 0.445 * k; P.hz -= 0.02 * k; P.hrx += 0.16 * k; P.sx += 0.2 * k; P.cx += 0.12 * k; P.nx += 0.02 * k; P.ex -= 0.04 * k;
}
