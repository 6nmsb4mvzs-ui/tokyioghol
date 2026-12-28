// Hand gear: the umbrella (out of the backpack's side pocket, telescoped and popped open),
// the phone (out of the front jeans pocket) and cigarettes (pack from the backpack, lighter
// from the jeans pocket, smoking with drags and exhaled smoke, flicked away or stubbed out).
// Arm 1 (+X hand) holds the umbrella; arm 0 (-X hand) the phone or the cigarette.
import * as THREE from 'three';
import { Shift, pickWay } from './vary.js';
import {
  clamp, lerp, sstep, damp, env, ANKLE, Arm, armIK, armIKRoot, placeHand, bez, hipFrame, headFrame, handFrame, armFK
} from './ik.js';
import { headPoint, FEAT } from '../wear/body.js';
import { SUB } from '../subs/defs.js';
import { BAGP } from './kit.js';

const ease = (t) => t * t * (3 - 2 * t);
const T_DRAW = 1.55, T_CLOSE = 1.5, T_LIGHT = 4.4;
// lips in head-bone space (the head is drawn 7% large around y 1.505)
export const LIPS = new THREE.Vector3(0, FEAT[0].mouth - 1.5, headPoint(0, 0, FEAT[0].mouth)[2] + 0.004 + 0.003);
const MOUTH_CIG = new THREE.Matrix4().compose(new THREE.Vector3(0.011, LIPS.y - 0.003, LIPS.z - 0.006),
  new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0.18, -0.3, 1).normalize()), new THREE.Vector3(1, 1, 1));
// the cigarette between the fingers of the -X hand: filter on the palm side, burning end out the back
const HAND_CIG = new THREE.Matrix4().compose(new THREE.Vector3(0.03, -0.112, 0.014),
  new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, -0.15, 0.25).normalize()), new THREE.Vector3(1, 1, 1));
const CIG_FILTER_HAND = new THREE.Vector3(0.03, -0.112, 0.014);
const PACK_TOP_HAND = new THREE.Vector3(0.026, -0.078, 0.064);
const FLAME_HAND = new THREE.Vector3(0.016, -0.075, 0.068);
const PALM_HAND = new THREE.Vector3(0.0, -0.075, 0.0);
const BAG_POCKET_L = new THREE.Vector3(-0.172, 0.02, -0.195);   // chest space (rest model y 1.24)
const UMB_HAND = new THREE.Matrix4();

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3();
const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1);
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4();
const _p1 = new THREE.Vector3(), _p2 = new THREE.Vector3(), _q1 = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);

export class Gear {
  constructor(A) {
    this.A = A; this.c = A.c;
    // umbrella
    this.umb = { state: 'stow', t: 0, want: false, o: 0, e: 0, k: 0, anchorW: 0, w: 0 };
    UMB_HAND.compose(this.c.umb.userData.grip, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2), _s);
    // phone carried (key 7)
    this.ph = { state: 'off', t: 0, out: 0, w: 0 };
    this.phoneVis = 0;
    // smoking (key 8)
    // (kind: null for an ordinary cigarette, else what is smoked: 'kretek', 'joint')
    this.sm = { state: 'off', t: 0, anchor: 'none', burn: 1, heat: 0, drag: -1, dragIn: 6, flickIn: 14, wisp: 0, puff: 0, exhale: 0, stub: null, pack: false, lighter: false, flame: false, kind: null };
    this.arm0 = new Arm(); this.arm1 = new Arm(); this.armT = new Arm();
    // the ways the phone, the cigarette and the umbrella are held (vary.js); the last breath out; eyes up from the phone now and then
    this.pw = new Shift([2, 2, 1.2], 7, 16); this.sw = new Shift([2, 1.5, 1.2], 7, 17); this.uw = new Shift([2, 1.4, 1], 9, 22, 1.4); this.dragV = 0; this.glance = 0; this.glT = 4;
    this.mouthW = new THREE.Vector3();
    this.lipsRoot = new THREE.Vector3(); this._hq = new THREE.Quaternion();
  }

  get smoking() { return this.sm.state !== 'off'; }
  get phoneOn() { return this.ph.state !== 'off'; }
  get umbBusy() { return this.umb.state !== 'stow'; }
  get mouthBusy() { const s = this.sm; return s.state === 'light' || (s.state === 'smoke' && s.drag >= 0); }

  // ------------------------------------------------------------ state
  update(s, dt) {
    const U = this.umb;
    U.t += dt;
    if (U.state === 'stow' && U.want) { U.state = 'draw'; U.t = 0; }
    else if (U.state === 'draw' && U.t >= T_DRAW) { U.state = 'open'; U.t = 0; }
    else if (U.state === 'open' && !U.want) { U.state = 'close'; U.t = 0; }
    else if (U.state === 'close' && U.t >= T_CLOSE) { U.state = 'stow'; U.t = 0; }
    // changed its mind half way: run the other sequence from the matching moment
    else if (U.state === 'draw' && !U.want) { U.state = 'close'; U.t = clamp(1.65 - U.t, 0, T_CLOSE); }
    else if (U.state === 'close' && U.want) { U.state = 'draw'; U.t = clamp(1.65 - U.t, 0, T_DRAW); }
    const t = U.t;
    if (U.state === 'draw') {
      U.e = sstep(0.9, 1.15, t);
      U.o = t < 1.1 ? 0 : t < 1.3 ? 1.08 * ease((t - 1.1) / 0.2) : lerp(1.08, 1, sstep(1.3, 1.45, t));
      U.k = sstep(1.25, 1.55, t); U.anchorW = sstep(0.45, 0.6, t); U.w = sstep(0, 0.3, t);
    } else if (U.state === 'open') { U.o = 1; U.e = 1; U.k = 1; U.anchorW = 1; U.w = 1; }
    else if (U.state === 'close') {
      U.k = 1 - sstep(0, 0.3, t); U.o = 1 - sstep(0.25, 0.55, t); U.e = 1 - sstep(0.5, 0.75, t);
      U.anchorW = 1 - sstep(1.05, 1.2, t); U.w = 1 - sstep(1.15, 1.5, t);
    } else { U.o = 0; U.e = 0; U.k = 0; U.anchorW = 0; U.w = 0; }
    const alone = (i) => !(i && this.umbBusy) && !(i && this.A.board.active) && !(this.A.items && (this.A.items.usesArm(i) || this.A.items.pack.on));
    if (U.state === 'open') this.uw.update(dt, (v) => v !== 1 || s.speed < 2.4);
    // phone carry
    const H = this.ph;
    H.t += dt;
    if (H.state === 'on') { this.pw.update(dt, (v) => !s.fp && (v !== 1 || (s.speed < 2.4 && alone(1)))); if ((this.glT -= dt) < 0) this.glT = 3 + Math.random() * 6; }
    this.glance = damp(this.glance, H.state === 'on' && !s.fp && this.glT < (s.speed > 0.4 ? 1.7 : 1.1) ? 1 : 0, 6, dt);
    if (H.state === 'out') { H.out += dt; if (H.out > 0.8) { H.state = 'off'; H.t = 0; } }
    // smoking
    const S = this.sm;
    S.t += dt;
    // the first draw while lighting it, then each drag: a dose of what it is
    if (S.state === 'light' && S.t >= T_LIGHT) { S.state = 'smoke'; S.t = 0; S.dragIn = 4 + Math.random() * 3; this.drawn(); }
    if (S.state === 'smoke') {
      if (S.drag >= 0) { const d0 = S.drag; S.drag += dt; if (d0 === 0) this.dragV = pickWay([1.6, 1.4, 1.2, 1], this.dragV); if (d0 < 1.0 && S.drag >= 1.0) this.drawn(); if (S.drag > 2.0) { S.drag = -1; S.dragIn = 5 + Math.random() * 4; } }
      else { S.dragIn -= dt; if (S.dragIn < 0) { if (this.A.items && this.A.items.mouthBusy) S.dragIn = 0.4; else S.drag = 0; } }
      if (S.drag < 0) this.sw.update(dt, (v) => !s.fp && (v !== 2 || (s.speed < 0.3 && alone(1))));
      S.flickIn -= dt;
      S.burn -= dt / 80 + (S.drag > 0.55 && S.drag < 1.4 ? dt / 30 : 0);
      if (S.burn < 0.14) this.stopSmoke(s);
    }
    if ((S.state === 'flick' && S.t > 0.75) || (S.state === 'drop' && S.t > 1.6)) { S.state = 'off'; S.t = 0; }
    if (S.state === 'light' || S.state === 'smoke') {
      const inhale = S.state === 'smoke' && S.drag > 0.55 && S.drag < 1.45;
      const lit = S.state === 'smoke' || S.t > 2.25;
      S.heat = damp(S.heat, !lit ? 0 : inhale || (S.state === 'light' && S.t < 3.0) ? 1 : 0.38 + 0.06 * Math.sin(S.t * 3), lit ? 6 : 20, dt);
    }
  }

  startPhone() { if (this.ph.state === 'off') { this.ph.state = 'on'; this.ph.t = 0; this.ph.out = 0; } else if (this.ph.state === 'out') { this.ph.state = 'on'; this.ph.t = 0.8; } }
  stopPhone(fast) { if (this.ph.state === 'on') { this.ph.state = 'out'; this.ph.out = fast ? 0.5 : 0; } }
  startSmoke(kind = null) { const S = this.sm; if (S.state === 'off') { Object.assign(S, { state: 'light', t: 0, burn: 1, heat: 0, drag: -1, anchor: 'none', kind }); } }
  // a drag taken: the drug system doses it (kretek crackle)
  drawn() {
    const id = this.sm.kind || 'cig', d = SUB[id];
    if (!d) return;
    this.A.subEvents.push({ type: 'dose', id, amount: d.use.drag });
    if (d.use.crackle && this.A.items) this.A.items.say('crackle');
  }
  stopSmoke(s, mode) {
    const S = this.sm;
    if (S.state === 'off' || S.state === 'flick' || S.state === 'drop') return;
    if (mode === 'instant' || S.state === 'light' || S.anchor !== 'hand') {
      // still lighting up: just drop it
      if (S.anchor !== 'none') this.release(s, 0, 0, 0);
      S.state = 'off'; S.t = 0; S.pack = S.lighter = S.flame = false; return;
    }
    S.state = (mode === 'flick' || s.speed > 0.6) ? 'flick' : 'drop'; S.t = 0; S.stub = null;
  }
  // let go of the cigarette: it becomes a world object
  release(s, vx, vy, vz) {
    const S = this.sm, cig = this.c.props.cig;
    if (S.anchor === 'none' || !cig.parent) return;
    cig.updateMatrixWorld(true);
    _a.set(vx, vy, vz);
    this.c.props.butts.spawn(cig, _a, s.y, S.burn, Math.max(0.3, S.heat));
    S.anchor = 'none';
  }

  // ------------------------------------------------------------ arm poses
  pocketArm(P, i) {
    const sd = i ? 1 : -1;
    hipFrame(P, _p, _q);
    _a.set(sd * 0.152, 0.005, 0.088).applyQuaternion(_q).add(_p);
    armIKRoot(P, P.arm[i], sd, _a.x, _a.y, _a.z, 1, 0.2, -0.6, 0, 0.1, -0.15, [-1, 0, 0.1]);
  }
  phoneUseArm(P) {
    // through her own eyes the phone is held up a little higher and nearer the middle, where
    // the eyes can read it without the head bowed right down
    const t = this.A.t, sc = Math.sin(t * 7) * 0.006, pa = Math.sin(t * 0.7) * 0.01, f = this.A.fpW;
    // (1: in both hands, 2: lower and nearer, the elbow at the side)
    this.pw.arm(P, 0, (Q, v) => armIK(Q.arm[0], -1, [0.04, 0.032, 0.1][v] + pa + 0.06 * f, [0, -0.045, -0.085][v] + sc + 0.07 * f, [0.27, 0.275, 0.235][v] + 0.03 * f, 1, -0.6, -0.4, 0, -0.1, 0.1, [0.15, 1, -0.4]));
  }
  // blend arm 0 between "hand in the pocket" (k = 0) and the use pose (k = 1)
  phoneBlend(P, k, useFn) {
    this.pocketArm(P, 0); this.arm0.copy(P.arm[0]);
    useFn(P); this.arm1.copy(P.arm[0]);
    P.arm[0].copy(this.arm0).blend(this.arm1, ease(clamp(k, 0, 1)));
  }
  // phone in/out timing from the time since the start and since putting away (-1 = not yet)
  phoneTiming(t, out) {
    const kin = sstep(0.32, 0.8, t), kout = out >= 0 ? 1 - sstep(0, 0.4, out) : 1;
    const vis = t > 0.3 && (out < 0 || out < 0.38) ? 1 : 0;
    return { k: Math.min(kin, kout), vis };
  }

  umbHoldArm(P) {
    const f = this.A.fpW, runK = this.A.runK;
    // (the shaft goes up beside the head, not through it)
    armIK(P.arm[1], 1, lerp(this.uw.num((v) => [0.12, 0.165, 0.11][v]), 0.17, f), lerp(this.uw.num((v) => [0.01, -0.02, 0.02][v]), 0.06, f) + runK * 0.03, lerp(this.uw.num((v) => [0.25, 0.2, 0.26][v]), 0.3, f), 0.8, -0.65, -0.2, 0, -0.05, 0.0, [-1, 0, 0.1]);
  }
  umbFrontArm(P) { armIK(P.arm[1], 1, 0.17, -0.16, 0.27, 0.8, -0.7, -0.2, 0, 0.1, 0, [-1, 0.1, 0.15]); }
  umbPocketArm(P, k) {
    const q = this.A.items.pack; q.setBag(P); _b.setFromMatrixPosition(this.c.stowB.umb).applyQuaternion(q.Bq).add(q.Bp);
    placeHand(P, 1, this.c.umb.userData.grip, _b.x, _b.y + 0.01, _b.z, [1, 0.45, -0.75], [-1, 0, 0], 0, -0.1, 0);
  }

  pose(P, s) {
    const U = this.umb, A = this.A;
    // ---- umbrella (arm 1)
    if (U.w > 0.001) {
      const t = U.t;
      this.armT.copy(P.arm[1]);
      if (U.state === 'open') this.umbHoldArm(P);
      else if (U.state === 'draw') {
        if (t < 0.45) this.umbPocketArm(P);
        else if (t < 1.25) this.blendArm(P, 1, (Q) => this.umbPocketArm(Q), (Q) => this.umbFrontArm(Q), sstep(0.45, 0.95, t));
        else this.blendArm(P, 1, (Q) => this.umbFrontArm(Q), (Q) => this.umbHoldArm(Q), sstep(1.25, 1.55, t));
      } else if (U.state === 'close') {
        if (t < 0.3) this.blendArm(P, 1, (Q) => this.umbHoldArm(Q), (Q) => this.umbFrontArm(Q), t / 0.3);
        else if (t < 0.7) this.umbFrontArm(P);
        else this.blendArm(P, 1, (Q) => this.umbFrontArm(Q), (Q) => this.umbPocketArm(Q), sstep(0.7, 1.1, t));
      }
      // (the body turns to the pocket with the hand: pack.js)
      // fade in/out against what the arm was doing
      this.arm1.copy(P.arm[1]); P.arm[1].copy(this.armT).blend(this.arm1, U.w);
    }
    // ---- phone carried (arm 0)
    const H = this.ph;
    if (H.state !== 'off') {
      const out = H.state === 'out' ? H.out : -1, tm = this.phoneTiming(H.t, out);
      const w = sstep(0, 0.3, H.t) * (out >= 0 ? 1 - sstep(0.4, 0.75, out) : 1);
      this.armT.copy(P.arm[0]);
      this.phoneBlend(P, tm.k, (Q) => this.phoneUseArm(Q));
      this.arm1.copy(P.arm[0]); P.arm[0].copy(this.armT).blend(this.arm1, w);
      const two = w * tm.k * this.pw.num((v) => (v === 1 ? 1 : 0));
      if (two > 0.01) { const t = A.t, th = Math.sin(t * 9) * 0.004 * (1 - this.glance); this.arm0.copy(P.arm[1]); armIK(P.arm[1], 1, 0.052 - Math.sin(t * 0.7) * 0.01, -0.055 + th, 0.268, 1, -0.6, -0.4, 0, -0.1, 0.1, [0.15, 1, -0.4]); P.arm[1].g = 0.42; this.arm1.copy(P.arm[1]); P.arm[1].copy(this.arm0).blend(this.arm1, two); }
      const hd = w * tm.k * (1 - 0.85 * this.glance);
      P.nx += 0.18 * hd; P.ex += 0.25 * hd; P.ey += 0.08 * hd; P.ez += 0.06 * hd; P.cx += 0.03 * hd;
      this.phoneVis = Math.max(this.phoneVis, tm.vis);
    }
    // ---- smoking (arm 0, arm 1 cups the flame)
    const S = this.sm;
    if (S.state !== 'off') this.poseSmoke(P, s);
  }

  smokeHoldArm(P) {
    const t = this.A.t, br = Math.sin(t * 0.9) * 0.01;
    // up beside the chest; down at the side; the elbow resting in the other hand
    this.sw.arm(P, 0, (Q, v) => { if (v === 1) armFK(Q.arm[0], -1, 0.02 + br, 0.13, 0.24, -0.35, -0.05, 0.05); else if (v === 2) armIK(Q.arm[0], -1, 0.13, 0.075 + br, 0.2, 0.5, -1, 0.1, 0, 0.15, 0.1, [0.3, 0, -0.9]); else armIK(Q.arm[0], -1, 0.17, -0.03 + br, 0.17, 0.7, -1, -0.35, 0, 0.15, 0.1, [-0.5, 0, -0.8]); });
  }
  smokeLowArm(P) { armIK(P.arm[0], -1, 0.2, -0.32, 0.2, 1, -0.6, -0.2, 0, 0.1, 0, [-0.4, 0.2, -0.6]); }
  mouthArm(P, off, dy = 0, dz = 0) {
    headFrame(P, _p, _q);
    const L = this.lipsRoot.copy(LIPS).applyQuaternion(_q).add(_p);
    placeHand(P, 0, off, L.x, L.y + dy, L.z + dz, [0.85, -0.95, 0], [0.2, 0.1, -1], 0, 0.1, 0);
  }
  bagPocketArm(P) {
    const q = this.A.items.pack; q.setBag(P); q.pt(BAG_POCKET_L.x, BAG_POCKET_L.y - BAGP[1], BAG_POCKET_L.z - BAGP[2], _b); _b.y += Math.sin(this.sm.t * 14) * 0.006;
    placeHand(P, 0, PALM_HAND, _b.x, _b.y, _b.z, [1, 0.45, -0.75], [-1, 0, 0], 0, -0.1, 0);
  }
  // cigarette tip in root space while it sits in the mouth
  tipRoot(P, out) {
    headFrame(P, _p, _q);
    return out.set(0, 0, 0.083).applyMatrix4(MOUTH_CIG).applyQuaternion(_q).add(_p);
  }
  blendArm(P, i, fa, fb, k) {
    fa(P); this.arm0.copy(P.arm[i]); fb(P); this.arm1.copy(P.arm[i]);
    P.arm[i].copy(this.arm0).blend(this.arm1, ease(clamp(k, 0, 1)));
  }

  poseSmoke(P, s) {
    const S = this.sm, t = S.t;
    const armBefore = this.armT.copy(P.arm[0]);
    let w = 1;
    const cupFree = this.umb.state === 'stow' && !this.A.board.active && !(this.A.items && this.A.items.usesArm(1));
    S.pack = S.lighter = S.flame = false;
    if (S.state === 'light') {
      w = sstep(0, 0.3, t);
      if (t < 0.5) this.bagPocketArm(P);
      else if (t < 1.0) this.blendArm(P, 0, (Q) => this.bagPocketArm(Q), (Q) => this.mouthArm(Q, PACK_TOP_HAND, -0.012, 0.012), sstep(0.5, 0.92, t));
      else if (t < 1.45) this.blendArm(P, 0, (Q) => this.mouthArm(Q, PACK_TOP_HAND, -0.012, 0.012), (Q) => this.pocketArm(Q, 0), sstep(1.0, 1.4, t));
      else if (t < 1.95) {
        this.tipRoot(P, _d);
        this.blendArm(P, 0, (Q) => this.pocketArm(Q, 0), (Q) => placeHand(Q, 0, FLAME_HAND, _d.x, _d.y - 0.014, _d.z, [1, -0.5, -0.2], [-0.6, 0, -0.8]), sstep(1.45, 1.9, t));
      } else if (t < 2.8) { this.tipRoot(P, _d); placeHand(P, 0, FLAME_HAND, _d.x, _d.y - 0.014 + Math.sin(t * 9) * 0.001, _d.z, [1, -0.5, -0.2], [-0.6, 0, -0.8]); }
      else if (t < 3.25) { this.tipRoot(P, _d); this.blendArm(P, 0, (Q) => placeHand(Q, 0, FLAME_HAND, _d.x, _d.y - 0.014, _d.z, [1, -0.5, -0.2], [-0.6, 0, -0.8]), (Q) => this.pocketArm(Q, 0), sstep(2.8, 3.2, t)); }
      else if (t < 3.52) this.blendArm(P, 0, (Q) => this.pocketArm(Q, 0), (Q) => this.smokeHoldArm(Q), sstep(3.25, 3.52, t));
      else if (t < 3.8) this.blendArm(P, 0, (Q) => this.smokeHoldArm(Q), (Q) => this.mouthArm(Q, CIG_FILTER_HAND), sstep(3.52, 3.76, t));
      else this.blendArm(P, 0, (Q) => this.mouthArm(Q, CIG_FILTER_HAND), (Q) => this.smokeHoldArm(Q), sstep(3.8, 4.35, t));
      S.pack = t > 0.45 && t < 1.35; S.lighter = t > 1.4 && t < 3.2; S.flame = t > 1.95 && t < 2.8;
      if (t > 0.95 && S.anchor === 'none' && t < 3.75) S.anchor = 'mouth';
      if (t >= 3.75 && S.anchor === 'mouth') S.anchor = 'hand';
      // head: dip to the pack, still while lighting, a small tilt back after
      const dip = Math.sin(Math.PI * sstep(0.55, 1.05, t)) * 0.12, lit = sstep(1.6, 2.0, t) * (1 - sstep(2.7, 3.0, t));
      P.nx += dip + lit * 0.08; P.ex += dip * 0.5 + lit * 0.1 - Math.sin(Math.PI * sstep(2.9, 3.6, t)) * 0.08;
      // the free hand cups the flame
      if (cupFree && t > 1.45 && t < 2.95) {
        const k = sstep(1.5, 1.85, t) * (1 - sstep(2.6, 2.95, t));
        this.tipRoot(P, _d);
        const a1 = this.arm0.copy(P.arm[1]);
        placeHand(P, 1, PALM_HAND, _d.x + 0.045, _d.y - 0.02, _d.z + 0.01, [1, -0.5, -0.3], [-1, 0, -0.3]);
        this.arm1.copy(P.arm[1]); P.arm[1].copy(a1).blend(this.arm1, ease(k));
      }
    } else if (S.state === 'smoke') {
      const d = S.drag;
      if (d < 0) this.smokeHoldArm(P);
      else if (d < 0.55) this.blendArm(P, 0, (Q) => this.smokeHoldArm(Q), (Q) => this.mouthArm(Q, CIG_FILTER_HAND), d / 0.55);
      else if (d < 1.4) this.mouthArm(P, CIG_FILTER_HAND);
      else this.blendArm(P, 0, (Q) => this.mouthArm(Q, CIG_FILTER_HAND), (Q) => this.smokeHoldArm(Q), (d - 1.4) / 0.55);
      // an ash flick now and then
      if (d < 0 && S.flickIn < 0.5) { const f = Math.max(0, Math.sin((0.5 - S.flickIn) * 25)) * sstep(0.5, 0.4, S.flickIn) * sstep(0, 0.1, S.flickIn); P.arm[0].hand.multiply(_q.setFromAxisAngle(_a.set(0, 0, 1), f * 0.25)); if (S.flickIn < 0) S.flickIn = 12 + Math.random() * 10; }
      // exhale: chin up a little
      // (up, to the side, past the shoulder, down)
      if (d > 1.4) { const k = Math.sin(Math.PI * sstep(1.4, 2.0, d)), v = this.dragV, y = [0, 0.38, -0.34, 0.08][v], x = [1.3, 0.35, 0.3, -0.7][v]; P.ex -= 0.12 * x * k; P.nx -= 0.04 * x * k; P.ey += y * 0.6 * k; P.ny += y * 0.4 * k; }
      { const w2 = this.sw.num((v) => (v === 2 ? 1 : 0)); if (w2 > 0.01 && cupFree && !s.fp) { this.arm0.copy(P.arm[1]); armIK(P.arm[1], 1, -0.075, -0.115, 0.15, 1, -0.6, 0, 0, 0, 0, [-0.1, 0.5, -0.9]); P.arm[1].g = 0.35; this.arm1.copy(P.arm[1]); P.arm[1].copy(this.arm0).blend(this.arm1, w2); } }
      if (d >= 0 && d < 1.5) { const k = Math.sin(Math.PI * sstep(0, 1.5, d)); P.nx += 0.04 * k; }
    } else if (S.state === 'flick') {
      // wind up and flick it away
      this.blendArm(P, 0, (Q) => this.smokeHoldArm(Q), (Q) => armIK(Q.arm[0], -1, 0.25, -0.05, 0.32, 1, -0.6, -0.2, 0, -0.4, 0, [-0.3, 0.3, -0.8]), Math.sin(Math.PI * sstep(0, 0.35, t)));
      if (t > 0.16 && S.anchor === 'hand') {
        const f = Math.sin(this.A.facing), cf = Math.cos(this.A.facing);
        this.release(s, s.vx + (f * 3.2 - cf * 0.8), 1.8, s.vz + (cf * 3.2 + f * 0.8));
      }
      w = 1 - sstep(0.35, 0.75, t);
    } else if (S.state === 'drop') {
      this.blendArm(P, 0, (Q) => this.smokeHoldArm(Q), (Q) => this.smokeLowArm(Q), sstep(0, 0.32, t));
      if (t > 0.3 && S.anchor === 'hand') {
        const f = Math.sin(this.A.facing), cf = Math.cos(this.A.facing);
        this.release(s, f * 0.5, -0.3, cf * 0.5);
        S.stub = this.c.props.butts.list[this.c.props.butts.list.length - 1] || null;
      }
      w = 1 - sstep(0.5, 0.9, t);
      // step on it and twist
      if (S.stub && t > 0.55) {
        const g = S.stub.g;
        this.c.root.updateMatrixWorld();
        _a.copy(g.position); this.c.root.worldToLocal(_a);
        const near = Math.hypot(_a.x, _a.z) < 0.6;
        if (near) {
          const k = sstep(0.55, 0.85, t) * (1 - sstep(1.35, 1.6, t)), tw = t > 0.85 && t < 1.35 ? Math.sin((t - 0.85) * 22) * 0.45 : 0;
          const i = _a.x < 0 ? 0 : 1, f = 'f' + i;
          P[f + 'x'] = lerp(P[f + 'x'], _a.x, k); P[f + 'z'] = lerp(P[f + 'z'], _a.z - 0.06, k);
          P[f + 'y'] = lerp(P[f + 'y'], ANKLE, k) + 0.05 * Math.sin(Math.PI * sstep(0.55, 0.85, t)) + 0.03 * Math.sin(Math.PI * sstep(1.35, 1.6, t));
          P[f + 'w'] += tw; P[f + 'p'] += 0.15 * k; P[f + 'c'] = t > 0.85 && t < 1.35 ? 1 : 0;
          P.ex += 0.25 * k; P.nx += 0.1 * k;
          if (t > 1.0 && !S.stub.stub) this.c.props.butts.stubLast();
        }
      }
    }
    this.arm1.copy(P.arm[0]); P.arm[0].copy(armBefore).blend(this.arm1, w);
  }

  // ------------------------------------------------------------ props in the world (after posing)
  place(s, dt) {
    const c = this.c, U = this.umb, props = c.props;
    // umbrella: stowed in the pocket, held fixed in the fist, or held upright over the head
    const umb = c.umb;
    umb.visible = true;
    umb.userData.setShape(Math.max(0, U.o), U.e);
    _m.multiplyMatrices(c.bagB.matrixWorld, c.stowB.umb);
    if (U.anchorW > 0.001) {
      const hand = c.armR.hand;
      _m2.multiplyMatrices(hand.matrixWorld, UMB_HAND);
      if (U.k > 0.001) {
        // upright: the shaft from the fist towards a point over the head
        const grip = hand.localToWorld(_p1.copy(umb.userData.grip));
        const lx = this.A.fpNow ? 0 : this.uw.num((v) => [0.13, 0.2, 0.12][v]), lz = this.A.fpNow ? 0 : this.uw.num((v) => [0.1, -0.05, 0.2][v]);      // (against the shoulder; a little into the rain)
        const top = _p2.set(lx, 2.05, -0.03 + lz + this.A.speedS * 0.03 + this.A.fpW * 0.22).applyMatrix4(c.root.matrixWorld);
        const want = _q1.setFromUnitVectors(UP, top.sub(grip).normalize());
        _m2.decompose(_p, _q, _s); _q.slerp(want, U.k);
        _m2.compose(_p, _q, _s);
      }
      if (U.anchorW < 0.999) { _m.decompose(_p1, _q1, _s); _m2.decompose(_p2, _q2, _s); _p1.lerp(_p2, U.anchorW); _q1.slerp(_q2, U.anchorW); _m.compose(_p1, _q1, _s); }
      else _m.copy(_m2);
    }
    // into the hand bone's space (the umbrella is parented there)
    umb.matrix.copy(_m2.copy(c.armR.hand.matrixWorld).invert().multiply(_m));
    umb.matrix.decompose(umb.position, umb.quaternion, umb.scale);
    umb.userData.hang(); umb.updateMatrixWorld(true);
    // phone
    if (c.phone) {
      c.phone.visible = this.phoneVis > 0.5;
      this.phoneVis = 0;
    }
    // cigarette, pack, lighter
    const S = this.sm, cig = props.cig;
    props.pack.visible = S.pack; props.lighter.visible = S.lighter; props.flame.visible = S.flame;
    if (S.flame) { const f = 1 + Math.sin(this.A.t * 31) * 0.12 + Math.sin(this.A.t * 47) * 0.08; props.flame.scale.set(1, f, 1); props.fglow.material.opacity = 0.7; }
    const parent = S.anchor === 'mouth' ? c.head : S.anchor === 'hand' ? c.armL.hand : null;
    if (parent) {
      if (cig.parent !== parent) parent.add(cig);
      cig.userData.setKind(S.kind || 'cig');
      (S.anchor === 'mouth' ? MOUTH_CIG : HAND_CIG).decompose(cig.position, cig.quaternion, cig.scale);
      // in first person a cigarette between the lips would sit right on the lens
      cig.visible = !(S.anchor === 'mouth' && this.A.fpW > 0.5);
      cig.userData.setBurn(Math.max(0.12, S.burn), S.heat);
      cig.updateMatrixWorld(true);
    } else if (cig.parent) { cig.parent.remove(cig); cig.visible = false; }
    // smoke: a thin wisp from the tip, puffs when lighting, the exhale from the mouth
    const sm = props.smoke;
    if (parent && S.heat > 0.05 && cig.visible) {
      S.wisp -= dt;
      if (S.wisp < 0) {
        S.wisp = 0.035 + Math.random() * 0.03;
        cig.userData.tip(_a);
        sm.emit(_a.x, _a.y, _a.z, (Math.random() - 0.5) * 0.03, 0.1 + Math.random() * 0.05, (Math.random() - 0.5) * 0.03, 0.02, 0.12, 2.2, 0.06 + 0.08 * S.heat);
      }
    }
    let exhale = 0;
    if (S.state === 'light' && S.t > 2.4 && S.t < 2.9) exhale = 0.6;
    if (S.state === 'light' && S.t > 3.9) exhale = 1;
    if (S.state === 'smoke' && S.t < 1.3) exhale = 1 - S.t / 1.3;
    if (S.state === 'smoke' && S.drag > 1.5) exhale = 1 - sstep(1.5, 2.0, S.drag) * 0.4;
    if (S.state === 'smoke' && S.drag < 0 && S.dragIn > 3.4) exhale = Math.max(exhale, sstep(1.0, 0.0, Math.abs(S.dragIn - 4.2)) * 0.6);
    if (exhale > 0) {
      S.puff -= dt;
      if (S.puff < 0) {
        S.puff = 0.05;
        c.head.updateMatrixWorld();
        _a.copy(LIPS).applyMatrix4(c.head.matrixWorld);
        c.head.getWorldQuaternion(_q);
        _b.set((Math.random() - 0.5) * 0.15, -0.15 + Math.random() * 0.1, 0.55 + Math.random() * 0.2).applyQuaternion(_q);
        const fpk = s.fp ? 0.35 : 1;
        sm.emit(_a.x + _b.x * 0.05, _a.y + _b.y * 0.05, _a.z + _b.z * 0.05, _b.x, _b.y, _b.z, 0.03, 0.26, 2.4, 0.3 * exhale * fpk);
      }
    }
    sm.update(dt);
    props.butts.update(dt, sm);
  }
}
