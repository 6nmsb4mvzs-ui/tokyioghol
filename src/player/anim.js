// Procedural character animation.
// Every frame a pose is assembled from layers (idle, locomotion, wading, air,
// idle actions, emotes, umbrella, first-person arms) and then solved onto the
// skeleton: legs by two-bone IK towards planted foot targets, arms by FK or IK.
// Model space: feet at the origin, facing +Z, +X is the character's left.
// "L" bones sit at -X (sd = -1), "R" bones at +X (sd = +1).
import * as THREE from 'three';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const fract = (x) => x - Math.floor(x);
// smooth pseudo-noise from a few incommensurate sines
const wob = (t, s) => (Math.sin(t * 1.13 + s) * 0.5 + Math.sin(t * 0.71 + s * 2.3) * 0.3 + Math.sin(t * 2.31 + s * 4.1) * 0.2);
// fade in, hold, fade out over a duration
const env = (t, d, i = 0.35, o = 0.45) => sstep(0, i, t) * sstep(d, d - o, t);

// skeleton dimensions (must match BONE_DEF in model.js)
const HIP_Y = 0.95, THIGH = 0.43, SHIN = 0.39, ANKLE = 0.08;
const UPPER = 0.27, FORE = 0.243;
const LEG_J = [new THREE.Vector3(-0.1, -0.05, 0), new THREE.Vector3(0.1, -0.05, 0)];
const SHOULDER = [new THREE.Vector3(-0.165, 0.155, -0.01), new THREE.Vector3(0.165, 0.155, -0.01)];
const SPINE_OFF = new THREE.Vector3(0, 0.08, 0), CHEST_OFF = new THREE.Vector3(0, 0.19, 0);
const HEEL = 0.08, BALL = 0.13;

const DOWN = new THREE.Vector3(0, -1, 0), UP = new THREE.Vector3(0, 1, 0);
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3();
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _q4 = new THREE.Quaternion();
const _e = new THREE.Euler();
const qE = (q, x, y, z, o = 'XYZ') => q.setFromEuler(_e.set(x, y, z, o));

// ----------------------------------------------------------------- pose
const KEYS = ['hx', 'hy', 'hz', 'hrx', 'hry', 'hrz', 'sx', 'sy', 'sz', 'cx', 'cy', 'cz', 'nx', 'ny', 'nz', 'ex', 'ey', 'ez',
  'f0x', 'f0y', 'f0z', 'f0p', 'f0w', 'f0c', 'f1x', 'f1y', 'f1z', 'f1p', 'f1w', 'f1c', 'k0', 'k1', 'phone', 'flash'];
class Arm {
  constructor() { this.up = new THREE.Quaternion(); this.lo = new THREE.Quaternion(); this.hand = new THREE.Quaternion(); }
  copy(o) { this.up.copy(o.up); this.lo.copy(o.lo); this.hand.copy(o.hand); return this; }
  blend(o, w) { this.up.slerp(o.up, w); this.lo.slerp(o.lo, w); this.hand.slerp(o.hand, w); }
}
class Pose {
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
const _W = new THREE.Vector3();
function solve2(S, T, pole, a, b, U, L) {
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
function chainFromDirs(Ud, Ld, bendFwd, qUp) {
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
function armFK(arm, sd, x, z, elbow, twist = 0, hx = 0, hz = 0, y = 0) {
  qE(arm.up, x, y * sd, z * sd);
  qE(arm.lo, -elbow, twist * 0.6 * sd, 0);
  qE(arm.hand, hx, twist * 0.4 * sd, hz * sd);
}
// arm by IK towards a hand target in chest space (x given as outward), elbow towards the pole.
// `palm` (chest space, x outward) turns the forearm/wrist so the palm faces that way;
// `twist` is added on top (+ = supinate).
const _T = new THREE.Vector3(), _P = new THREE.Vector3(), _U = new THREE.Vector3(), _L = new THREE.Vector3();
const _pa = new THREE.Vector3(), _pd = new THREE.Vector3(), _pc = new THREE.Vector3();
function armIK(arm, sd, tx, ty, tz, px, py, pz, twist = 0, hx = 0, hz = 0, palm = null) {
  _T.set(tx * sd, ty, tz); _P.set(px * sd, py, pz).normalize();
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
const CF = { p: new THREE.Vector3(), q: new THREE.Quaternion(), qi: new THREE.Quaternion() };
function chestFrame(P) {
  const qh = qE(_q1, P.hrx, P.hry, P.hrz), qs = qE(_q2, P.sx, P.sy, P.sz);
  CF.p.set(P.hx, HIP_Y + P.hy, P.hz).add(_v1.copy(SPINE_OFF).applyQuaternion(qh));
  CF.q.copy(qh).multiply(qs);
  CF.p.add(_v1.copy(CHEST_OFF).applyQuaternion(CF.q));
  CF.q.multiply(qE(_q2, P.cx, P.cy, P.cz));
  CF.qi.copy(CF.q).invert();
  return CF;
}
// IK an arm to a root-space target (x actual, not mirrored); pole and palm with x outward
const _pr = [0, 0, 0];
function armIKRoot(P, arm, sd, x, y, z, px, py, pz, twist = 0, hx = 0, hz = 0, palm = null) {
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
function stanceFoot(u, range, off, pStrike, pOff, out) {
  const z = range * (0.5 - u) + off;
  const p = u < 0.5 ? pStrike * (1 - sstep(0, 0.17, u)) : pOff * Math.pow(sstep(0.5, 1, u), 1.6);
  if (p < 0) { // heel pivot (toes up)
    const hz = z - HEEL, c = Math.cos(p), s = Math.sin(p);
    out.y = ANKLE * c - HEEL * s; out.z = hz + ANKLE * s + HEEL * c;
  } else { // ball pivot (heel up)
    const bz = z + BALL, c = Math.cos(p), s = Math.sin(p);
    out.y = ANKLE * c + BALL * s; out.z = bz + ANKLE * s - BALL * c;
  }
  out.p = p;
}

// ----------------------------------------------------------------- the animator
export class Animator {
  constructor(c) {
    this.c = c;
    this.P = new Pose(); this.Q = new Pose(); this.R = new Pose();
    this.t = 0;
    this.cycle = 0;           // gait phase in cycles
    this.locoW = 0; this.airW = 0; this.wadeW = 0; this.fpW = 0; this.umbW = 0; this.runK = 0; this.sprintK = 0;
    this.speedS = 0;
    this.mv = new THREE.Vector2(0, 1);
    this.idleT = 0;           // seconds standing still
    this.weight = -1; this.weightT = -1; this.weightTimer = 4;
    this.action = null; this.actionT = 0; this.nextAction = 5;
    this.emote = null; this.emoteT = 0; this.emoteOut = 0;
    this.land = 0; this.landV = 0;
    this.airT = 0;
    this.lean = 0; this.pitchLean = 0;
    this.headYaw = 0; this.headPitch = 0;
    this.hairA = 0; this.hairV = 0; this.hairZ = 0; this.hairZV = 0;
    this.prevFacing = 0; this.prevHipY = HIP_Y; this.hipVy = 0;
    this.stepCount = 0; this.contact = [1, 1];
    this.eye = new THREE.Vector3();
    this.flash = 0;
    this.footState = [{ y: 0, z: 0, p: 0 }, { y: 0, z: 0, p: 0 }];
    this._fs = { y: 0, z: 0, p: 0 }; this._fe = { y: 0, z: 0, p: 0 };
    this._qh = new THREE.Quaternion(); this._hip = new THREE.Vector3(); this._feet = [new THREE.Vector3(), new THREE.Vector3()];
  }

  playEmote(name) {
    if (this.emote === name && this.emoteOut === 0) { this.emoteOut = 1e-4; return; }
    this.emote = name; this.emoteT = 0; this.emoteOut = 0; this.emoteFast = false;
    this.action = null;
  }
  get emoting() { return !!this.emote; }

  // s: { dt, speed, vx, vz, vy, grounded, landed, landV, inWater, depth, facing, yaw, pitch, fp, umbrella, moving }
  update(s) {
    const dt = Math.min(s.dt, 0.05), c = this.c, P = this.P, Q = this.Q;
    this.t += dt;
    const t = this.t;
    // --- derived motion state
    const turnRate = clamp(wrap(s.facing - this.prevFacing) / Math.max(dt, 1e-3), -8, 8);
    this.prevFacing = s.facing;
    this.speedS = damp(this.speedS, s.speed, 10, dt);
    const v = this.speedS;
    const cf = Math.cos(s.facing), sf = Math.sin(s.facing);
    if (s.speed > 0.15) this.mv.set(s.vx * cf - s.vz * sf, s.vx * sf + s.vz * cf).normalize();
    else this.mv.lerp(_v2.set(0, 1), 1 - Math.exp(-3 * dt));
    const air = !s.grounded && s.inWater <= 0;
    this.airT = air ? this.airT + dt : 0;
    const airOn = air && (this.airT > 0.12 || s.vy > 0.5);
    this.airW = damp(this.airW, airOn ? 1 : 0, airOn ? 14 : 22, dt);
    this.wadeW = damp(this.wadeW, s.inWater > 0 ? clamp(s.depth / 0.9, 0.35, 1) : 0, 4, dt);
    this.fpW = s.fp ? 1 : 0;
    this.umbW = damp(this.umbW, s.umbrella ? 1 : 0, 6, dt);
    const shuffle = v < 0.4 && !air ? clamp((Math.abs(turnRate) - 1.2) * 0.35, 0, 0.9) : 0;
    const vg = Math.max(v, shuffle);
    this.locoW = damp(this.locoW, sstep(0.04, 0.6, vg), 8, dt);
    this.runK = damp(this.runK, sstep(2.3, 5.2, v), 6, dt);
    this.sprintK = damp(this.sprintK, sstep(6.6, 8.6, v), 4, dt);
    const runK = this.runK, spK = this.sprintK;
    if (s.landed) {
      const imp = clamp((-s.landV - 1.5) / 11, 0, 1.4);
      this.landV += imp * 2.9 + 0.3;
    }
    // landing squash spring (the drop is in metres of hip travel)
    this.landV += (-this.land * 120 - this.landV * 14) * dt;
    this.land = Math.max(-0.02, this.land + this.landV * dt);
    // --- idle bookkeeping: weight shifts, random actions, emotes
    const still = v < 0.25 && !air && shuffle === 0;
    this.idleT = still ? this.idleT + dt : 0;
    if (s.moving && this.emote && this.emoteOut === 0) { this.emoteOut = 1e-4; this.emoteFast = true; }
    if (!still && this.action) this.action = null;
    this.weightTimer -= dt;
    if (this.weightTimer < 0) { this.weightT = -this.weightT; this.weightTimer = 5 + Math.random() * 6; }
    this.weight = damp(this.weight, this.weightT, 2.2, dt);
    if (!still) this.weight = damp(this.weight, 0, 4, dt);
    this.updateAction(dt, still, s);

    // ====== base: idle
    this.poseIdle(P, t);
    // ====== locomotion
    if (this.locoW > 0.001) {
      Q.copy(P); this.poseLoco(Q, dt, vg, v, runK, spK, s);
      P.blend(Q, this.locoW);
    } else this.contact[0] = this.contact[1] = 1;
    // ====== wading
    if (this.wadeW > 0.001) { Q.copy(P); this.poseWade(Q, t, v); P.blend(Q, this.wadeW); }
    // ====== air
    if (this.airW > 0.001) { Q.copy(P); this.poseAir(Q, s); P.blend(Q, this.airW); }
    // ====== first-person arms
    if (this.fpW > 0) { Q.copy(P); this.poseFP(Q, s, v, runK); P.blend(Q, this.fpW); }
    // ====== umbrella
    if (this.umbW > 0.001) { Q.copy(P); this.poseUmbrella(Q, v, runK); P.blend(Q, this.umbW); }
    // ====== idle action
    if (this.action) {
      const a = this.action;
      Q.copy(P); this.poseAction(Q, a.name, this.actionT, a.dur, a.side);
      P.blend(Q, env(this.actionT, a.dur, 0.4, 0.5));
    }
    // ====== emote
    if (this.emote) {
      this.emoteT += dt;
      if (this.emoteOut > 0) this.emoteOut += dt;
      const d = EMOTES[this.emote];
      if (!d.loop && this.emoteT > d.dur) this.emoteOut = Math.max(this.emoteOut, 1e-4);
      const fo = this.emoteFast ? 0.22 : (d.fadeOut || 0.45);
      const w = sstep(0, d.fadeIn || 0.35, this.emoteT) * (1 - sstep(0, fo, this.emoteOut));
      if (this.emoteOut > fo) this.emote = null;
      else { Q.copy(P); this.poseEmote(Q, this.emote, this.emoteT); P.blend(Q, w); }
    }
    // ====== additive: landing, look, lean
    P.hy -= this.land; P.sx += this.land * 2.2; P.cx += this.land * 0.8; P.nx -= this.land * 1.2;
    P.hrx += this.land * 0.6;
    if (this.land > 0) {
      for (const i of [0, 1]) {
        _q1.copy(P.arm[i].up).multiply(qE(_q2, -this.land * 2.5, 0, (i ? 1 : -1) * this.land * 3));
        P.arm[i].up.copy(_q1);
      }
    }
    // head turns to look where the camera looks (third person)
    const rel = wrap(s.yaw + Math.PI - s.facing);
    const look = !s.fp && Math.abs(rel) < 2.1 && !this.emote ? clamp(rel, -0.85, 0.85) : 0;
    this.headYaw = damp(this.headYaw, look * (1 - this.locoW * 0.4), 4, dt);
    this.headPitch = damp(this.headPitch, s.fp ? 0 : clamp(-s.pitch * 0.35, -0.3, 0.35), 4, dt);
    P.ny += this.headYaw * 0.35; P.ey += this.headYaw * 0.55; P.cy += this.headYaw * 0.12;
    P.ex += this.headPitch * (1 - this.wadeW * 0.5);
    // first person: the torso follows the view pitch a little
    if (s.fp) { const pc = clamp(-s.pitch, -0.6, 1.0); P.sx += pc * 0.12; P.cx += pc * 0.18; }
    // lean into turns, and with acceleration
    const leanT = air ? 0 : clamp(-turnRate * v * 0.022, -0.3, 0.3);
    this.lean = damp(this.lean, leanT, 6, dt);
    this.apply(P, s, dt, turnRate);
  }

  // ---------------------------------------------------------------- layers
  poseIdle(P, t) {
    const w = this.weight, br = Math.sin(t * 1.55), br2 = Math.sin(t * 1.55 - 0.6);
    const a = 1 - this.locoW;
    // contrapposto: hips shift over the standing leg and drop on the free side
    P.hx = 0.032 * w + wob(t * 0.4, 1) * 0.006; P.hy = -0.012 + br * 0.002; P.hz = wob(t * 0.3, 2) * 0.006;
    P.hrx = 0.02; P.hry = 0.07 * w + wob(t * 0.25, 3) * 0.03; P.hrz = 0.055 * w;
    P.sx = 0.01 + wob(t * 0.3, 4) * 0.01; P.sy = -0.04 * w; P.sz = -0.032 * w + wob(t * 0.35, 5) * 0.012;
    P.cx = -0.015 * br2; P.cy = -0.03 * w; P.cz = -0.02 * w;
    P.nx = 0.02; P.ny = wob(t * 0.31, 6) * 0.08 * a; P.nz = 0.02 * w;
    P.ex = 0.04 + wob(t * 0.27, 7) * 0.05 * a; P.ey = wob(t * 0.22, 8) * 0.12 * a; P.ez = -0.04 * w + wob(t * 0.2, 9) * 0.03;
    // feet: the standing foot under the hip, the free one forward, out and relaxed
    const sup = w < 0 ? 0 : 1, fr = 1 - sup, k = Math.abs(w);
    const sx = (i) => (i ? 1 : -1);
    P.foot(sup, sx(sup) * 0.105, ANKLE, 0.0, 0, sx(sup) * 0.08, 1);
    P.foot(fr, sx(fr) * lerp(0.11, 0.135, k), ANKLE + 0.008 * k, lerp(0.02, 0.085, k), 0.06 * k, sx(fr) * lerp(0.08, 0.3, k), 1);
    P.k0 = 0.12; P.k1 = 0.12;
    // relaxed arms that breathe a little
    for (const i of [0, 1]) {
      const sd = i ? 1 : -1, side = sd * w;
      armFK(P.arm[i], sd, -0.05 + wob(t * 0.3, 10 + i) * 0.03, 0.1 + br * 0.012 + Math.max(0, side) * 0.04, 0.24 + 0.06 * Math.max(0, -side), 0.1, -0.12, 0.04);
    }
    P.phone = 0; P.flash = 0;
  }

  poseLoco(P, dt, vg, v, runK, spK, s) {
    // gait parameters by speed
    const walkStride = 0.5 + 0.5 * Math.min(v, 2.6);
    const fWalk = Math.max(0.75, vg / Math.max(walkStride, 0.5));
    const fRun = 1.3 + 0.06 * v;
    const f = lerp(fWalk, fRun, runK);
    const beta = lerp(0.58, lerp(0.24, 0.2, spK), runK);      // duty factor (stance fraction)
    const prev = this.cycle;
    this.cycle += f * dt;
    const range = v * beta / f;
    const mv = this.mv;
    const off = lerp(-0.04, lerp(-0.12, -0.15, spK), runK);      // where under the body the stance sits
    const width = lerp(0.095, 0.06, runK) + Math.abs(mv.x) * 0.1;
    const pStrike = lerp(-0.3, -0.06, runK), pOff = lerp(0.62, 0.95, runK);
    const lift = lerp(0.075, lerp(0.3, 0.42, spK), runK) * clamp(vg / 1.2, 0.35, 1) + this.wadeW * 0.18;
    const fs = this._fs, fe = this._fe;
    for (const i of [0, 1]) {
      const sd = i ? 1 : -1;
      const ph = fract(this.cycle + (i ? 0.5 : 0)), pp = fract(prev + (i ? 0.5 : 0));
      let y, z, p, contact;
      if (ph < beta) {
        stanceFoot(ph / beta, range, off, pStrike, pOff, fs);
        y = fs.y; z = fs.z; p = fs.p; contact = 1;
        if (pp > ph || pp >= beta) { this.stepCount++; } // foot touched down
      } else {
        const w = (ph - beta) / (1 - beta);
        stanceFoot(1, range, off, pStrike, pOff, fs);
        stanceFoot(0, range, off, pStrike, pOff, fe);
        const wz = runK > 0.5 ? smoother(clamp(w * 1.08 - 0.04, 0, 1)) : smoother(w);
        z = lerp(fs.z, fe.z, wz);
        const hw = Math.pow(w, lerp(1, 0.62, runK));
        y = lerp(fs.y, fe.y, w) + lift * Math.pow(Math.sin(Math.PI * hw), 1.2);
        // toes trail down after push-off then lift for the next strike
        const pm = lerp(0.12, 0.55, runK);
        p = w < 0.5 ? lerp(fs.p, pm, sstep(0, 0.5, w)) : lerp(pm, fe.p, sstep(0.5, 1, w));
        z += runK * 0.12 * Math.sin(Math.PI * w) * (1 - w) * -1; // heel tucks under the body when running
        contact = 0;
      }
      this.contact[i] = contact;
      // move the foot along the direction of travel (handles strafing / backpedalling in first person)
      const lx = sd * width;
      P.foot(i, lx + mv.x * z, y, mv.y * z, p * Math.sign(mv.y || 1), sd * 0.04, contact);
      P['k' + i] = lerp(0.12, 0.05, runK);
    }
    const ph = this.cycle * TAU, amp = clamp(vg / 1.4, 0, 1);
    // pelvis: rotation with the stride, drop on the swing side, sway over the stance foot
    P.hx = -Math.sin(ph) * lerp(0.024, 0.01, runK) * amp;
    const bounce = Math.cos(2 * TAU * (this.cycle - (beta * 0.5 + 0.25))); // peaks mid-flight
    P.hy = lerp(0.015, lerp(-0.05, -0.07, spK) + 0.055 * bounce, runK);
    P.hz = 0;
    P.hrx = lerp(0.03, 0.1 + spK * 0.08, runK);
    P.hry = Math.cos(ph) * lerp(0.11, 0.16, runK) * amp;
    P.hrz = -Math.sin(ph * 2) * lerp(0.06, 0.035, runK) * amp * (1 + this.wadeW);
    // spine counter-twists so the shoulders swing against the hips
    const lean = lerp(0.02, lerp(0.14, 0.24, spK), runK) + this.wadeW * 0.12;
    P.sx = lean + Math.cos(ph * 2) * 0.015 * amp; P.sy = -P.hry * 0.7; P.sz = -P.hrz * 0.7;
    P.cx = lean * 0.4; P.cy = -P.hry * 0.9; P.cz = -P.hrz * 0.4;
    // head stays level and looks ahead
    P.nx = -(P.hrx + P.sx + P.cx) * 0.45; P.ny = -(P.hry + P.sy + P.cy) * 0.5; P.nz = -(P.hrz + P.sz + P.cz) * 0.5;
    P.ex = -(P.hrx + P.sx + P.cx) * 0.4 + Math.cos(ph * 2) * 0.02 * amp; P.ey = P.ny; P.ez = P.nz;
    // arms swing against the legs, elbows fold more when running
    const sw = lerp(0.36, lerp(0.75, 1.0, spK), runK) * amp;
    for (const i of [0, 1]) {
      const sd = i ? 1 : -1;
      const a = Math.cos(ph - 0.35 + (i ? Math.PI : 0)); // + = arm back
      const fwd = Math.max(0, -a);
      const x = lerp(-0.03, -0.18, runK) + a * sw;
      const elbow = lerp(0.22 + fwd * 0.35 * amp, 1.45 + fwd * 0.35 - Math.max(0, a) * 0.3 + spK * 0.15, runK);
      const z = lerp(0.1, 0.17, runK);
      armFK(P.arm[i], sd, x, z, elbow, lerp(0.1, 0.4, runK), lerp(-0.1, 0.05, runK), 0.04, lerp(0, -0.35, runK));
    }
    P.phone = 0; P.flash = 0;
  }

  poseWade(P, t, v) {
    // arms held up out of the water, elbows out, a slow heavy rocking
    const r = Math.sin(t * 2.4 + this.cycle * TAU * 0.5);
    for (const i of [0, 1]) {
      const sd = i ? 1 : -1;
      armIK(P.arm[i], sd, 0.27 + r * sd * 0.02, -0.02 + Math.abs(r) * 0.03, 0.2, 1, -0.4, -0.3, 0, -0.2, 0.15, [-0.2, -1, 0.2]);
    }
    P.sx += 0.08; P.cz += r * 0.05 * (0.4 + Math.min(1, v));
  }

  poseAir(P, s) {
    const up = clamp(s.vy / 5, -1, 1), t = this.t, fall = sstep(0.7, 1.4, this.airT) * sstep(-6, -12, s.vy);
    // rising: one knee up; falling: legs reach down for the landing; long falls: flail
    const k = sstep(0.3, -0.6, up);
    const fl = Math.sin(t * 9), fl2 = Math.cos(t * 9);
    P.hx = 0; P.hz = 0; P.hy = 0.05;
    P.hrx = lerp(0.12, 0, k); P.hry = 0; P.hrz = 0;
    P.sx = lerp(-0.06, 0.04, k) + fall * 0.1; P.sy = 0; P.sz = fall * fl * 0.08;
    P.cx = lerp(-0.05, 0, k); P.cy = 0; P.cz = 0;
    P.nx = 0.06; P.ny = 0; P.nz = 0; P.ex = lerp(-0.05, 0.12, k) + fall * 0.1; P.ey = 0; P.ez = 0;
    P.foot(0, -0.1, lerp(0.42, 0.2, k) + fall * fl * 0.12, lerp(0.22, 0.1, k) + fall * fl2 * 0.12, lerp(0.25, -0.1, k), -0.06, 0);
    P.foot(1, 0.11, lerp(0.25, 0.18, k) - fall * fl * 0.12, lerp(-0.14, 0.02, k) - fall * fl2 * 0.12, lerp(0.5, 0.1, k), 0.06, 0);
    P.k0 = 0.15; P.k1 = 0.15;
    for (const i of [0, 1]) {
      const sd = i ? 1 : -1, f = fall * (i ? fl : -fl);
      armFK(P.arm[i], sd, lerp(i ? -0.65 : 0.25, -0.35, k) + f * 1.2, lerp(0.4, 0.95, k) + fall * 0.3, lerp(0.7, 0.35, k), 0.2, -0.1);
    }
  }

  poseFP(P, s, v, runK) {
    // first person: hands sit in the lower part of the view, backs of the hands up,
    // pumping with the gait when moving
    const ph = this.cycle * TAU, amp = clamp(v / 1.4, 0, 1) * this.locoW;
    const pc = clamp(s.pitch, -0.8, 0.35) * 0.8;
    const eyeY = HIP_Y + P.hy + 0.68, eyeZ = 0.06;
    const cp = Math.cos(pc), sp = Math.sin(pc);
    const t = this.t, br = Math.sin(t * 1.55);
    for (const i of [0, 1]) {
      const sd = i ? 1 : -1;
      const sw = Math.cos(ph - 0.35 + (i ? Math.PI : 0)); // + = this arm swinging back
      // view-space offsets: x outward (screen right for sd = -1), y up, z forward
      const vx = lerp(0.19, 0.16, runK) - amp * 0.015;
      const vy = lerp(-0.2, -0.15, runK) + br * 0.003 + (1 - Math.abs(sw)) * 0.012 * amp + Math.max(0, -sw) * lerp(0.01, 0.04, runK) * amp;
      const vz = 0.39 - sw * lerp(0.035, 0.07, runK) * amp;
      const y = eyeY + vy * cp + vz * sp, z = eyeZ - vy * sp + vz * cp;
      armIKRoot(P, P.arm[i], sd, sd * vx, y, z, 0.8, -0.6, -0.3, 0, 0.1, lerp(-0.3, -0.1, runK), [lerp(-0.45, -0.9, runK), -1, 0.15]);
    }
  }

  poseUmbrella(P, v, runK) {
    // the +X hand holds the umbrella in front of the chest
    // (first person: further out so the shaft is not in front of the eyes)
    const f = this.fpW;
    armIK(P.arm[1], 1, lerp(0.075, 0.17, f), lerp(0.01, 0.06, f) + runK * 0.03, lerp(0.25, 0.3, f), 0.8, -0.65, -0.2, 0, -0.05, 0.0, [-1, 0, 0.1]);
  }

  // ---------------------------------------------------------------- idle actions
  updateAction(dt, still, s) {
    if (this.action) {
      this.actionT += dt;
      if (this.actionT > this.action.dur) { this.action = null; this.nextAction = 4 + Math.random() * 7; }
      return;
    }
    if (!still || this.emote || s.fp) return;
    this.nextAction -= dt;
    if (this.nextAction > 0 || this.idleT < 2.5) return;
    const pool = s.umbrella ? ['look', 'tap', 'neck', 'kick', 'look2'] : ['phone', 'hair', 'straps', 'stretch', 'tap', 'look', 'neck', 'nails', 'kick', 'phone', 'look2'];
    let name = pool[Math.floor(Math.random() * pool.length)];
    if (name === this.lastAction) name = pool[Math.floor(Math.random() * pool.length)];
    this.lastAction = name;
    const dur = { phone: 7 + Math.random() * 4, hair: 2.2, straps: 1.9, stretch: 3.6, tap: 3.2, look: 4.2, look2: 3.4, neck: 3.4, nails: 3, kick: 1.8 }[name];
    this.action = { name, dur, side: Math.random() < 0.5 ? 0 : 1 };
    this.actionT = 0;
  }

  poseAction(P, name, t, dur, side) {
    const sd = side ? 1 : -1;
    if (name === 'phone') {
      // check messages: hand up in front of the chest, head down, the thumb scrolling
      const sc = Math.sin(t * 7) * 0.006 * sstep(0.8, 1.2, t), pa = Math.sin(t * 0.7) * 0.01;
      armIK(P.arm[0], -1, 0.04 + pa, 0.0 + sc, 0.27, 1, -0.6, -0.4, 0, -0.1, 0.1, [0.15, 1, -0.4]);
      P.nx += 0.18; P.ex += 0.28; P.ey += 0.1; P.ez += 0.08; P.cx += 0.04;
      P.phone = 1;
    } else if (name === 'hair') {
      // tuck hair behind the ear
      const k = sstep(0.2, 0.8, t) * sstep(2.0, 1.4, t), tk = sstep(0.8, 1.3, t);
      armIK(P.arm[side], sd, lerp(0.15, 0.14, tk), lerp(0.24, 0.27, tk), lerp(0.08, 0.0, tk), 1, -0.5, 0.5, 0, 0.1, 0.5, [-1, 0.1, -0.2]);
      P.ez += sd * 0.1 * k; P.ey -= sd * 0.12 * k;
    } else if (name === 'straps') {
      // grab both straps and hitch the backpack up
      const h = Math.sin(sstep(0.5, 1.3, t) * Math.PI);
      for (const i of [0, 1]) armIK(P.arm[i], i ? 1 : -1, 0.125, 0.02 + h * 0.05, 0.1, 0.6, -1, -0.3, 0, 0.0, -0.7, [-0.6, 0, -1]);
      P.hy += h * 0.018; P.cx -= h * 0.06;
    } else if (name === 'stretch') {
      const u = sstep(0.3, 1.0, t), sb = Math.sin(sstep(1.1, 2.9, t) * TAU) * sstep(1.0, 1.3, t);
      for (const i of [0, 1]) armIK(P.arm[i], i ? 1 : -1, lerp(0.14, 0.07, u), lerp(0.05, 0.62, u), lerp(0.28, 0.0, u), 1, -0.1, 0.2, 0, 0.2, 0.3, [-0.3, 1, 0.1]);
      P.sx -= 0.1 * u; P.cx -= 0.08 * u; P.cz += sb * 0.24; P.sz += sb * 0.14; P.ex -= 0.15 * u; P.hy += 0.012 * u;
      P.f0y += 0.03 * u; P.f1y += 0.03 * u; P.f0p += 0.35 * u; P.f1p += 0.35 * u;
    } else if (name === 'tap') {
      // tap the free foot impatiently
      const fr = this.weight < 0 ? 1 : 0, s = 'f' + fr, tp = Math.max(0, Math.sin(t * 13)) * sstep(0.3, 0.6, t) * sstep(dur, dur - 0.5, t);
      P[s + 'p'] = -0.42 * tp; P[s + 'y'] += 0.045 * tp; P[s + 'z'] -= 0.02 * tp;
    } else if (name === 'look' || name === 'look2') {
      // look around: one side, then the other
      const a = name === 'look' ? Math.sin(sstep(0.3, dur - 0.4, t) * TAU) : Math.sin(sstep(0.3, dur - 0.4, t) * Math.PI) * sd;
      P.ny += a * 0.45; P.ey += a * 0.55; P.cy += a * 0.15; P.sy += a * 0.06; P.ex -= Math.abs(a) * 0.05;
    } else if (name === 'neck') {
      // stretch the neck side to side
      const a = Math.sin(sstep(0.3, dur - 0.3, t) * TAU);
      P.nz += a * 0.28; P.ez += a * 0.18; P.nx += 0.05;
    } else if (name === 'nails') {
      // look at her nails / bracelets
      const r = Math.sin(t * 2.2) * 0.25;
      armIK(P.arm[0], -1, 0.02, 0.05, 0.3, 1, -0.6, -0.5, r, 0.0, -0.2, [0, -1, 0.3]);
      P.nx += 0.12; P.ex += 0.2; P.ey += 0.15;
    } else if (name === 'kick') {
      // scuff a pebble with the free foot
      const fr = this.weight < 0 ? 1 : 0, s = 'f' + fr, k = Math.sin(sstep(0.3, 1.3, t) * Math.PI);
      const sw = sstep(0.55, 0.95, t);
      P[s + 'y'] += 0.06 * k; P[s + 'z'] += lerp(-0.12, 0.2, sw) * k; P[s + 'p'] += 0.2 * k; P[s + 'c'] = 1 - k;
      P.ex += 0.12 * k;
    }
  }

  // ---------------------------------------------------------------- emotes
  poseEmote(P, name, t) {
    if (name === 'wave') {
      const w = Math.sin(t * 9) * sstep(0.3, 0.6, t);
      armIK(P.arm[0], -1, 0.36 + w * 0.06, 0.31 - Math.abs(w) * 0.015, 0.14, 1, -1.5, 0, 0, 0.0, 0.3 * w, [0, 0.1, 1]);
      P.ez -= 0.1; P.ny -= 0.05; P.cz -= 0.04; P.hx -= 0.01;
    } else if (name === 'dance') {
      const b = t * 2.1 * TAU * 0.5, beat = Math.abs(Math.sin(b)), sideT = Math.sin(b * 0.5);
      const move = Math.floor(t * 2.1 / 8) % 3;
      P.hy = -0.06 - beat * 0.045; P.hx = sideT * 0.06; P.hrz = -sideT * 0.08; P.hry = Math.sin(b * 0.5 + 0.5) * 0.15;
      P.sx = 0.06 + beat * 0.05; P.sz = sideT * 0.08; P.sy = -P.hry * 0.5; P.cz = sideT * 0.06; P.cy = -P.hry * 0.4;
      P.nx = -beat * 0.08 + 0.05; P.ex = beat * 0.1; P.ez = sideT * 0.08; P.ny = 0; P.ey = 0;
      // step side to side, tapping the unweighted foot
      const ws = sideT;
      const tap0 = Math.max(0, Math.sin(b)) * sstep(0.2, -0.6, ws), tap1 = Math.max(0, Math.sin(b)) * sstep(-0.2, 0.6, ws);
      P.foot(0, -0.17 + ws * 0.03, ANKLE + tap0 * 0.06, 0.03 + tap0 * 0.04, tap0 * 0.4, -0.25, 1 - tap0);
      P.foot(1, 0.17 + ws * 0.03, ANKLE + tap1 * 0.06, 0.03 + tap1 * 0.04, tap1 * 0.4, 0.25, 1 - tap1);
      P.k0 = P.k1 = 0.35;
      if (move === 0) { // fists pumping up alternately
        for (const i of [0, 1]) {
          const u = Math.max(0, Math.sin(b + (i ? Math.PI : 0)));
          armIK(P.arm[i], i ? 1 : -1, 0.2, lerp(0.08, 0.55, u), lerp(0.2, 0.12, u), 1, -0.5, -0.2, 0, 0, -0.3, [-1, 0, 0.2]);
        }
      } else if (move === 1) { // elbows-in shimmy with the shoulders
        for (const i of [0, 1]) {
          const u = Math.sin(b * 2 + (i ? Math.PI : 0));
          armIK(P.arm[i], i ? 1 : -1, 0.16, 0.02 + u * 0.03, 0.22 + u * 0.05, 1, -0.9, -0.2, 0, -0.2, 0, [-0.3, -1, 0]);
        }
        P.cy += Math.sin(b * 2) * 0.12;
      } else { // arms roll overhead side to side
        for (const i of [0, 1]) {
          const u = sideT * (i ? 1 : -1);
          armIK(P.arm[i], i ? 1 : -1, 0.22 + u * 0.12, 0.45 + u * 0.08, 0.12, 1, -0.3, 0, 0, 0.2, 0.2, [0, 0, 1]);
        }
      }
    } else if (name === 'sit') {
      // sit down on the ground, knees up, forearms resting on the knees
      const d = sstep(0, 0.9, t), lk = Math.sin(t * 0.4);
      P.hx = 0; P.hz = lerp(0, -0.12, d); P.hy = lerp(P.hy, -0.76, d);
      P.hrx = lerp(P.hrx, -0.35, d); P.hry = 0; P.hrz = 0;
      P.sx = lerp(P.sx, 0.42, d); P.sy = 0; P.sz = 0; P.cx = lerp(P.cx, 0.22, d) + Math.sin(this.t * 1.5) * 0.01; P.cz = 0;
      P.nx = lerp(P.nx, -0.15, d); P.ex = lerp(P.ex, -0.12, d) + Math.sin(t * 0.3) * 0.05; P.ny = lk * 0.25; P.ey = lk * 0.3;
      P.foot(0, -0.16, ANKLE, lerp(0, 0.3, d), 0, -0.2, 0);
      P.foot(1, 0.15, ANKLE, lerp(0, 0.34, d), 0, 0.2, 0);
      P.k0 = P.k1 = 0.25;
      for (const i of [0, 1]) armIKRoot(P, P.arm[i], i ? 1 : -1, (i ? 1 : -1) * 0.12, 0.43, 0.36, 1, 0, -0.6, 0, 0, -0.4, [-0.3, -1, 0.2]);
    } else if (name === 'selfie') {
      const k = Math.floor((t - 0.6) / 1.7), u = fract((t - 0.6) / 1.7), pose = t < 0.6 ? 0 : k % 3;
      this.flashT = u > 0.55 && u < 0.62 && t > 0.6 ? 1 : 0;
      const tilt = [0.16, -0.12, 0.08][pose];
      armIK(P.arm[0], -1, 0.24, 0.42, 0.34, 1, -0.5, -0.2, 0, 0.0, 0, [-0.6, -0.1, -0.8]);
      P.ez += tilt; P.ey -= 0.25; P.ny -= 0.08; P.ex -= 0.06; P.cz -= 0.04;
      P.hx += [0.03, -0.03, 0.04][pose]; P.hrz += [0.06, -0.06, 0.07][pose];
      if (pose === 1) armIK(P.arm[1], 1, 0.05, 0.27, 0.2, 1, -1.2, -0.3, 0, 0, 0.3, [-0.3, 0.5, -0.8]); // hand under the chin
      else if (pose === 2) armIKRoot(P, P.arm[1], 1, 0.2, 0.98, 0.02, 1, -0.2, -0.6, 0, 0, 0.5, [-1, 0, 0]); // hand on hip
      P.phone = 1; P.flash = this.flashT;
    } else if (name === 'stretch') {
      this.poseAction(P, 'stretch', t * 0.9, 4.2, 0);
    } else if (name === 'squat') {
      // a deep flat-footed squat, forearms on the knees, scrolling the phone
      const d = sstep(0, 0.8, t), sc = Math.sin(t * 6) * 0.005 * sstep(1.2, 1.6, t);
      P.hx = 0; P.hz = lerp(0, -0.08, d); P.hy = lerp(P.hy, -0.6, d);
      P.hrx = lerp(P.hrx, 0.15, d); P.hry = 0; P.hrz = 0;
      P.sx = lerp(P.sx, 0.38, d); P.sy = 0; P.sz = 0; P.cx = lerp(P.cx, 0.12, d); P.cz = 0; P.cy = 0;
      P.nx = lerp(P.nx, -0.05, d); P.ex = lerp(P.ex, 0.3, d); P.ey = 0.05;
      P.foot(0, -0.19, ANKLE, 0.04, 0, -0.45, 1);
      P.foot(1, 0.19, ANKLE, 0.04, 0, 0.45, 1);
      P.k0 = P.k1 = lerp(0.12, 0.9, d);
      armIKRoot(P, P.arm[0], -1, -0.05, 0.55 + sc, 0.3, 1, -0.3, -0.4, 0, -0.1, 0.1, [0.1, 1, -0.4]);
      armIKRoot(P, P.arm[1], 1, 0.15, 0.47, 0.27, 1, 0, -0.5, 0, 0, -0.3, [-0.3, -1, 0]);
      P.phone = d > 0.5 ? 1 : 0;
    }
  }

  // ---------------------------------------------------------------- solve onto the skeleton
  apply(P, s, dt, turnRate) {
    const c = this.c;
    // root: position, facing and the lean (feet stay where they are)
    c.root.position.set(s.x, s.y, s.z);
    const tilt = qE(_q1, 0, 0, this.lean);
    c.root.quaternion.setFromEuler(_e.set(0, s.facing, 0)).multiply(tilt);
    const tiltI = tilt.invert();
    // keep planted feet reachable: lower the hips when a contact foot is too far
    const qh = qE(this._qh, P.hrx, P.hry, P.hrz);
    const hip = this._hip.set(P.hx, HIP_Y + P.hy, P.hz);
    const feet = this._feet;
    for (const i of [0, 1]) {
      const f = 'f' + i, A = feet[i].set(P[f + 'x'], P[f + 'y'], P[f + 'z']).applyQuaternion(tiltI);
      const cw = clamp(P[f + 'c'], 0, 1);
      if (cw <= 0) continue;
      const J = _v2.copy(LEG_J[i]).applyQuaternion(qh).add(hip);
      const reach = (THIGH + SHIN) * 0.985;
      const dxz2 = (A.x - J.x) ** 2 + (A.z - J.z) ** 2;
      const maxY = A.y + Math.sqrt(Math.max(0, reach * reach - dxz2));
      if (J.y > maxY) hip.y -= (J.y - maxY) * cw;
    }
    c.hips.position.copy(hip);
    c.hips.quaternion.copy(qh);
    c.torso.quaternion.setFromEuler(_e.set(P.sx, P.sy, P.sz));
    c.chest.quaternion.setFromEuler(_e.set(P.cx, P.cy, P.cz));
    c.neck.quaternion.setFromEuler(_e.set(P.nx, P.ny, P.nz));
    c.head.quaternion.setFromEuler(_e.set(P.ex, P.ey, P.ez));
    // legs
    const qhi = _q2.copy(qh).invert();
    const legs = [c.legL, c.legR];
    for (const i of [0, 1]) {
      const sd = i ? 1 : -1, f = 'f' + i, leg = legs[i];
      const T = _T.copy(feet[i]).sub(hip).applyQuaternion(qhi);
      const pole = _P.set(sd * P['k' + i], 0, 1).normalize();
      solve2(LEG_J[i], T, pole, THIGH, SHIN, _U, _L);
      const knee = chainFromDirs(_U, _L, false, leg.g.quaternion);
      qE(leg.low.quaternion, knee, 0, 0);
      // foot orientation wanted in root space -> local to the shin
      const qf = _q3.setFromEuler(_e.set(P[f + 'p'], P[f + 'w'], 0, 'YXZ'));
      qf.premultiply(tiltI);
      const chain = _q4.copy(qh).multiply(leg.g.quaternion).multiply(leg.low.quaternion).invert();
      leg.foot.quaternion.copy(chain.multiply(qf));
    }
    // arms
    const arms = [c.armL, c.armR];
    for (const i of [0, 1]) { arms[i].g.quaternion.copy(P.arm[i].up); arms[i].low.quaternion.copy(P.arm[i].lo); arms[i].hand.quaternion.copy(P.arm[i].hand); }
    // first person hides the head (and hair) by collapsing the head bone
    c.head.scale.setScalar(s.fp ? 0.001 : 1);
    // hair: a damped spring driven by vertical bounce, speed and turning
    const hy = hip.y;
    const vy = (hy - this.prevHipY) / Math.max(dt, 1e-3);
    const ay = (vy - this.hipVy) / Math.max(dt, 1e-3);
    this.prevHipY = hy; this.hipVy = vy;
    const target = this.runK * 0.26 + Math.min(1, this.speedS / 6) * 0.07 + (s.grounded ? 0 : clamp(s.vy * 0.05, -0.2, 0.3)) + clamp(-ay * 0.004, -0.15, 0.15);
    this.hairV += ((target - this.hairA) * 90 - this.hairV * 9) * dt;
    this.hairA += this.hairV * dt;
    const zt = clamp(-turnRate * 0.05, -0.25, 0.25) + clamp(-this.c.chest.rotation.z * 0.5, -0.1, 0.1);
    this.hairZV += ((zt - this.hairZ) * 70 - this.hairZV * 8) * dt;
    this.hairZ += this.hairZV * dt;
    c.hair.quaternion.setFromEuler(_e.set(clamp(this.hairA, -0.3, 0.5), 0, clamp(this.hairZ, -0.3, 0.3)));
    // props
    c.root.updateMatrixWorld(true);
    if (c.phone) {
      c.phone.visible = P.phone > 0.5;
      this.flash = Math.max(P.flash, this.flash - dt * 4);
      if (c.phoneScreen) c.phoneScreen.material.emissiveIntensity = 0.9 + this.flash * 6;
    }
    c.umb.visible = this.umbW > 0.5;
    if (c.umb.visible) {
      // keep the shaft upright over the head whatever the hand is doing
      const grip = c.umb.parent.localToWorld(_v3.copy(c.umb.userData.grip));
      const top = _v4.set(0, 2.05, -0.03 + this.speedS * 0.03 + this.fpW * 0.22).applyMatrix4(c.root.matrixWorld);
      const dir = top.sub(grip).normalize();
      const want = _q3.setFromUnitVectors(UP, dir);
      const hq = c.umb.parent.getWorldQuaternion(_q4);
      c.umb.quaternion.copy(hq.invert().multiply(want));
      // the handle (umbrella origin) sits in the fist
      c.umb.position.copy(c.umb.userData.grip);
    }
    // eye position for the first-person camera
    c.head.getWorldPosition(this.eye);
    _v2.set(0, 0.125, 0.075).applyQuaternion(c.neck.getWorldQuaternion(_q1));
    this.eye.add(_v2);
  }
}

export const EMOTES = {
  wave: { loop: false, dur: 3.2 },
  dance: { loop: true },
  sit: { loop: true, fadeIn: 0.9, fadeOut: 0.8 },
  selfie: { loop: true },
  stretch: { loop: false, dur: 4.4 },
  squat: { loop: true, fadeIn: 0.8, fadeOut: 0.7 },
};
export const EMOTE_KEYS = ['wave', 'dance', 'sit', 'selfie', 'stretch', 'squat'];
