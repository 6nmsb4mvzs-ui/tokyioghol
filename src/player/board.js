// Skateboard: taking it off the backpack, riding (push, foot brake, carving, ollie) and
// kicking it back up onto the bag. The board is its own mesh in world space; every frame it
// is placed from one of three anchors (stowed on the backpack, in the +X hand, or on the
// ground in root space), blending between them during hand-offs.
//
// Riding stance is "regular": +X (left) foot in front, the body sideways facing -X (the
// toe side), the board pointing along the root's +Z (the direction of travel).
import * as THREE from 'three';
import {
  clamp, lerp, sstep, damp, ANKLE, Pose, armFK, placeHand, chestPoint, bez, handFrame,
} from './ik.js';

const T_MOUNT = 1.75, T_DISMOUNT = 1.65, T_PUSH = 0.9;
const MOUNT_Z = 0.34;                 // the board lands this far in front, then she steps forward onto it
const DIS_X = -0.2, DIS_Z = -0.1;     // where she ends up after stepping off (root space)
const STANCE_YAW = -1.25;
const TWISTS = 1.23;                  // spine+chest+neck+head yaw that brings the face back to +Z
const FRONT = new THREE.Vector3(-0.01, 0, 0.17), BACK = new THREE.Vector3(0.0, 0, -0.235);

// the board in the +X hand: grip tape facing the palm side (-X), nose towards the wrist
const GRIP = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)).setPosition(-0.012, -0.38, 0);
const NOSE_GRAB = new THREE.Vector3(0, 0, 0.3);           // board space
const HAND_NOSE = new THREE.Vector3(-0.012, -0.08, 0);    // the same point in hand space

const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _p1 = new THREE.Vector3(), _p2 = new THREE.Vector3(), _s = new THREE.Vector3();
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _hq = new THREE.Quaternion();
const ease = (t) => t * t * (3 - 2 * t);

// a root-space board placement
class Xf {
  constructor() { this.p = new THREE.Vector3(); this.q = new THREE.Quaternion(); }
  // flat on the ground at (x, z), nose pitched up by `pitch` about the rear axle, lifted by `lift`
  ground(x, z, pitch, lift, H, truck, yaw = 0) {
    _q1.setFromEuler(_e.set(-pitch, yaw, 0, 'YXZ'));
    this.q.copy(_q1);
    // pivot at the rear wheels' contact point
    this.p.set(0, H, truck).applyQuaternion(_q1).add(_p1.set(x - Math.sin(yaw) * truck, lift, z - Math.cos(yaw) * truck));
    return this;
  }
  toMatrix(m) { return m.compose(this.p, this.q, _s.set(1, 1, 1)); }
}

export class BoardCtl {
  constructor(A) {
    this.A = A; this.c = A.c;
    this.state = 'off'; this.t = 0;
    this.want = false;
    // at the end of a mount/dismount the body has moved off the root: the player is moved by
    // `pending`, and until then `resid` keeps the (new-frame) pose where it was
    this.pending = new THREE.Vector2(); this.resid = new THREE.Vector2();
    this.pushPh = -1; this.pushK = 0; this.turnK = 0; this.contact = 0; this.brakeK = 0;
    this.pushFrom = new THREE.Vector3(); this.pushFoot = new THREE.Vector3();
    this.ollieT = -1; this.lift = 0; this.pitch = 0; this.wasGrounded = true;
    this.ride = new Xf(); this.free = new Xf();
    this.anchorA = 'stow'; this.anchorB = 'stow'; this.anchorW = 0;
    this.R = new Pose(); this.F = new Pose();
    const D = this.c.boardDim;
    this.H = D.RIDE_Y; this.TRUCK = D.TRUCK;
    this.kick = (z) => { const e = Math.abs(z) - 0.25; return e > 0 ? 2.1 * e * e : 0; };
    this.deckTop = D.H;
    this.stowNose = new THREE.Vector3();
    this.catchP = new THREE.Vector3();
    // the skate physics (skate.js, set by the player): tricks, manuals, grinds, slides, the
    // board loose after a bail
    this.sk = null;
    this.manK = 0; this.grK = 0; this.k50 = 0; this.bsK = 0; this.slK = 0; this.tuck = 0;
    this.flipA = 0; this.shuvA = 0; this.bal = 0; this.flick = 0;
    this.fade = 0;              // after a bail: the stance lets go over a moment
    this.loose = new THREE.Matrix4();
    this.pickP = new THREE.Vector3();
  }

  get active() { return this.state !== 'off'; }
  get riding() { return this.state === 'ride'; }
  get locked() { return this.state === 'mount' || this.state === 'dismount' || this.state === 'pickup'; }
  consumeShift(out) { out.copy(this.pending); this.pending.set(0, 0); this.resid.set(0, 0); return out; }

  // instantly put the board away (falling in the river etc.)
  stowNow() {
    if (this.sk) this.sk.loose = null;
    if (this.state === 'off') return;
    this.state = 'off'; this.anchorA = this.anchorB = 'stow'; this.anchorW = 0;
  }
  // thrown off: the board goes its own way (skate.js moves it), the stance lets go
  bailOut() {
    this.state = 'off'; this.t = 0; this.want = false; this.fade = 0.3;
    this.ollieT = -1; this.pushPh = -1; this.pushK = 0; this.brakeK = 0; this.contact = 0;
    this.anchorA = this.anchorB = 'loose'; this.anchorW = 0;
  }
  // pick the loose board up off the ground and put it on the bag
  startPickup() { this.state = 'pickup'; this.t = 0; }

  update(s, dt, canStart) {
    this.t += dt;
    const t = this.t;
    if (this.state === 'off') {
      this.fade = Math.max(0, this.fade - dt);
      if (this.want && canStart && !(this.sk && this.sk.loose)) { this.state = 'mount'; this.t = 0; }
    } else if (this.state === 'pickup') {
      if (t >= 1.25) { this.state = 'off'; this.t = 0; if (this.sk) this.sk.loose = null; }
    } else if (this.state === 'mount') {
      if (s.inWater > 0) { this.stowNow(); return; }
      if (t >= T_MOUNT) {
        this.state = 'ride'; this.t = 0;
        this.pending.set(0, MOUNT_Z); this.resid.set(0, MOUNT_Z);
        this.pushPh = -1; this.ollieT = -1; this.pushFoot.set(0, 0.15, -0.235);
      }
    } else if (this.state === 'ride') {
      if (s.inWater > 0) { this.stowNow(); return; }
      if (!this.want && s.speed < 1.3 && s.grounded && this.ollieT < 0 && (!this.sk || this.sk.mode === 'roll')) { this.state = 'dismount'; this.t = 0; }
      this.updateRide(s, dt);
    } else if (this.state === 'dismount') {
      if (s.inWater > 0) { this.stowNow(); return; }
      if (t >= T_DISMOUNT) { this.state = 'off'; this.t = 0; this.pending.set(DIS_X, DIS_Z); this.resid.set(DIS_X, DIS_Z); }
    }
  }

  updateRide(s, dt) {
    const v = s.speed;
    // what the skate physics is doing, eased for the pose
    const sk = this.sk && this.sk.on ? this.sk : null, md = sk ? sk.mode : 'roll';
    const gk = sk && sk.grind ? sk.grind.kind : null;
    this.manK = damp(this.manK, md === 'manual' ? 1 : 0, 12, dt);
    this.grK = damp(this.grK, gk ? 1 : 0, 16, dt);
    this.k50 = damp(this.k50, gk === '5-0' ? 1 : 0, 14, dt);
    this.bsK = damp(this.bsK, gk === 'board' ? 1 : 0, 14, dt);
    this.slK = damp(this.slK, sk ? sk.slide : 0, 10, dt);
    this.tuck = sk && sk.trick ? Math.sin(Math.PI * Math.min(1, sk.trick.k * 1.15)) : damp(this.tuck, 0, 14, dt);
    this.flipA = sk ? sk.flip : 0; this.shuvA = sk ? sk.shuv : 0;
    this.bal = damp(this.bal, sk ? sk.bal : 0, 12, dt);
    if (sk && sk.trick) this.flick = sk.trick.def.roll;
    // ollie: the take-off is the player's jump
    if (!s.grounded && this.wasGrounded && s.vy > 2) this.ollieT = 0;
    this.wasGrounded = s.grounded;
    if (this.ollieT >= 0) {
      this.ollieT += dt;
      if (s.grounded && this.ollieT > 0.1) this.ollieT = -1;
    }
    const o = this.ollieT;
    this.pitch = o < 0 ? damp(this.pitch, 0, 18, dt) : o < 0.09 ? 0.48 * sstep(0, 0.05, o) : lerp(0.48, 0, sstep(0.09, 0.26, o));
    const liftT = s.grounded ? 0 : o >= 0 ? (o < 0.09 ? 0.07 : s.vy > -2.5 ? 0.15 : 0.08) : 0.04;
    this.lift = damp(this.lift, liftT, s.grounded ? 25 : 14, dt);
    // foot brake
    this.brakeK = damp(this.brakeK, (s.brake || !this.want) && v > 0.35 && s.grounded ? 1 : 0, 8, dt);
    // pushing with the back foot
    const wantPush = s.throttle && s.grounded && this.brakeK < 0.3 && o < 0 && v < (s.pushTarget || 7) - 0.15;
    const footNow = this.pushFoot;
    if (this.pushPh < 0) {
      if (wantPush) { this.pushPh = 0; this.pushFrom.copy(footNow); }
    } else {
      const prev = this.pushPh;
      this.pushPh += dt / T_PUSH;
      if (prev < 0.6 && this.pushPh >= 0.6 && wantPush) { this.pushPh = 0; this.pushFrom.copy(footNow); }
      if (this.pushPh >= 1) this.pushPh = -1;
      if (!s.grounded && this.pushPh > 0.6) this.pushPh = -1;
    }
    const ph = this.pushPh;
    this.contact = ph >= 0.22 && ph < 0.6 ? 1 : 0;
    this.pushK = ph >= 0.25 && ph < 0.58 ? 1 : 0;
    this.turnK = damp(this.turnK, ph >= 0 && ph < 0.85 ? 1 : this.brakeK * 0.55, 7, dt);
  }

  // ------------------------------------------------------------ poses
  // stance on a board standing at (bx, bz) in root space; writes the board's root placement
  ridePose(P, bx, bz, s, t, full = true) {
    const v = s.speed, tk = full ? this.turnK : 0, ct = full ? this.contact : 0, bk = full ? this.brakeK : 0;
    const mk = full ? this.manK : 0, gk = full ? this.grK : 0, k5 = full ? this.k50 : 0, bs = full ? this.bsK : 0, sl = full ? this.slK : 0, tu = full ? this.tuck : 0;
    // nose up on a manual or a 5-0 (about the back wheels), the deck down on the rail in a
    // boardslide, the board up under the feet while it flips
    const pitch0 = (full ? this.pitch : 0) + 0.24 * mk + 0.27 * k5;
    const xf = this.ride.ground(bx, bz, pitch0, (full ? this.lift : 0) - 0.055 * bs + 0.13 * tu, this.H, this.TRUCK);
    const hipYaw = lerp(STANCE_YAW, -0.3, tk);
    const vib = Math.sin(t * 17) * 0.0025 * Math.min(1, v / 6);
    const air = full ? this.lift : 0;
    const bal = full ? this.bal : 0, side = this.sk ? this.sk.slideSide : 1;
    P.hx = bx + lerp(-0.01, -0.09, tk) + bal * 0.05 * gk + 0.07 * sl * side; P.hz = bz + lerp(0, 0.05, tk) - 0.06 * mk + bal * 0.05 * mk;
    P.hy = this.H + this.deckTop - 0.1 - 0.075 * ct - 0.03 * bk + vib + air * 0.55 - 0.05 * gk - 0.1 * sl - 0.03 * mk + 0.13 * tu - 0.055 * bs;
    P.hrx = 0; P.hry = hipYaw; P.hrz = 0;
    const tw = (-hipYaw) / TWISTS;
    P.sx = lerp(0.12, 0.2, tk) + 0.08 * bk - 0.12 * mk + 0.1 * gk + 0.12 * tu + 0.1 * sl; P.sy = 0.28 * tw; P.sz = -0.04 * tk - bal * 0.16 * (gk + mk * 0.3) - 0.14 * sl * side;
    P.cx = 0.05; P.cy = 0.22 * tw; P.cz = 0;
    P.nx = -0.06; P.ny = 0.35 * tw; P.nz = 0;
    P.ex = 0.04; P.ey = 0.38 * tw; P.ez = 0;
    // feet
    const deck = (lx, lz, out) => out.set(lx, this.deckTop + this.kick(lz) + ANKLE, lz).applyQuaternion(xf.q).add(xf.p);
    deck(FRONT.x, FRONT.z + (full && this.ollieT >= 0 && this.ollieT < 0.2 ? 0.07 * Math.sin(Math.PI * this.ollieT / 0.2) : 0), _a);
    // a flip: the front foot flicks off the toe or heel edge, both feet lift to let it turn
    const fl = tu * (full ? this.flick : 0);
    P.foot(1, _a.x - 0.09 * fl, _a.y + 0.11 * tu, _a.z + 0.04 * tu, -0.3 * tu, lerp(-1.2, -0.22, tk), tu > 0.2 ? 0 : 1);
    deck(BACK.x, BACK.z, _b);
    let fx = _b.x, fy = _b.y, fz = _b.z, fw = -1.5, fc = 1, fp = 0;
    const ph = full ? this.pushPh : -1;
    if (ph >= 0) {
      const plant = _c.set(bx - 0.21, ANKLE, bz + 0.13);
      if (ph < 0.22) { // swing forward to the plant spot
        const k = ease(ph / 0.22);
        fx = lerp(this.pushFrom.x, plant.x, k); fz = lerp(this.pushFrom.z, plant.z, k); fy = lerp(this.pushFrom.y, plant.y, k) + 0.06 * Math.sin(Math.PI * k);
        fc = 0; fw = lerp(-1.5, -0.1, k);
      } else if (ph < 0.6) { // on the ground, sliding back with the ground
        const k = (ph - 0.22) * T_PUSH;
        fx = plant.x; fy = ANKLE; fz = Math.max(bz - 0.6, plant.z - v * k); fw = -0.1; fp = -0.15 + 0.5 * sstep(0.35, 0.6, ph);
        this.pushEnd = fz;
      } else { // back up onto the tail
        const k = ease((ph - 0.6) / 0.4), z0 = this.pushEnd ?? plant.z;
        fx = lerp(plant.x, _b.x, k); fz = lerp(z0, _b.z, k); fy = lerp(ANKLE, _b.y, k) + 0.08 * Math.sin(Math.PI * k);
        fc = k > 0.95 ? 1 : 0; fw = lerp(-0.1, -1.5, k); fp = lerp(0.35, 0, k);
      }
    } else if (bk > 0.01) { // foot brake: the back foot drags behind on the toe side
      fx = lerp(_b.x, bx - 0.2, bk); fy = lerp(_b.y, ANKLE + 0.005, bk); fz = lerp(_b.z, bz - 0.33, bk); fw = lerp(-1.5, -0.6, bk); fc = 1 - bk; fp = -0.1 * bk;
    }
    if (full) this.pushFoot.set(fx, fy, fz);
    if (tu > 0.01) { fy += 0.13 * tu; fc = tu > 0.2 ? 0 : fc; }
    P.foot(0, fx, fy, fz, fp, fw, fc);
    P.k0 = 0.14 + 0.1 * tu; P.k1 = 0.14 + 0.1 * tu;
    // arms out for balance; they swing a little with the push
    const sw = ph >= 0 ? Math.sin(ph * Math.PI * 2) * 0.35 : 0, wb = Math.sin(t * 1.3) * 0.06;
    // arms: out wide on a rail or a manual (working against the balance), up in a flip
    const wide = 0.35 * Math.max(gk, mk) + 0.25 * tu + 0.2 * sl;
    armFK(P.arm[1], 1, lerp(-0.25, -0.1, tk) + sw, lerp(0.45, 0.2, tk) + wb + air + wide + bal * 0.4 * (gk + mk), 0.55, 0.3, -0.05, 0.1);
    armFK(P.arm[0], -1, lerp(0.22, -0.05, tk) - sw, lerp(0.34, 0.18, tk) - wb + air + wide - bal * 0.4 * (gk + mk), 0.6, 0.2, -0.05, 0.1);
    P.phone = 0; P.flash = 0;
    // the board turns under the feet (after they are placed): flip about its length, spin
    if (full && (this.flipA || this.shuvA)) xf.q.multiply(_hq.setFromEuler(_e.set(0, this.shuvA, this.flipA, 'YXZ')));
    return xf;
  }

  // the +X hand reaches over its shoulder to the nose of the stowed board
  grabTarget(P, out) { return chestPoint(P, this.c.stow.board, NOSE_GRAB, out); }

  pose(P, s, t) {
    const A = this.A, T = this.t;
    if (this.state === 'off') { this.ridePose(P, 0, 0, s, t, false); return; }
    if (this.state === 'pickup') { this.posePickup(P, s, T); return; }
    if (this.state === 'ride') {
      this.ridePose(P, 0, 0, s, t);
      this.anchorA = this.anchorB = 'ride'; this.anchorW = 0;
      return;
    }
    const R = this.R.copy(P);
    if (this.state === 'mount') {
      const bz = MOUNT_Z;
      // arm path: over the shoulder to the nose, up and round, down in front, let go
      this.grabTarget(P, _a);
      const G = _d.copy(_a);
      if (T < 1.15) {
        let tx, ty, tz;
        if (T < 0.42) { const k = ease(T / 0.42); tx = lerp(0.24, G.x, k); ty = lerp(1.0, G.y, k); tz = lerp(0.05, G.z, k); }
        else if (T < 0.95) { bez(G, _b.set(0.3, 1.75, -0.02), _c.set(0.3, 1.0, 0.26), ease((T - 0.42) / 0.53), _p1); tx = _p1.x; ty = _p1.y; tz = _p1.z; }
        else { const k = ease((T - 0.95) / 0.2); tx = lerp(0.3, 0.24, k); ty = lerp(1.0, 0.78, k); tz = lerp(0.26, 0.38, k); }
        const pole = T < 0.6 ? [0.4, 1, 0.5] : [1, -0.3, -0.4];
        const palm = T < 0.6 ? [0, -0.3, 1] : [-1, 0, 0.1];
        if (T < 0.42) placeHand(P, 1, HAND_NOSE, tx, ty, tz, pole, palm, 0, -0.2, 0);
        else placeHand(P, 1, HAND_NOSE, tx, ty, tz, pole, palm, 0, 0, 0);
        const look = Math.sin(Math.PI * sstep(0, 0.9, T));
        P.ny += 0.35 * look; P.ey += 0.25 * look; P.cy += 0.1 * look; P.cz -= 0.05 * look;
        P.ex += 0.25 * sstep(0.8, 1.1, T);
      }
      // stepping on
      const k = sstep(1.1, 1.65, T);
      if (k > 0) {
        this.ridePose(R, 0, bz, s, t, false);
        const f0 = [P.f0x, P.f0y, P.f0z, P.f0w], f1 = [P.f1x, P.f1y, P.f1z, P.f1w];
        P.blend(R, k);
        const step = (i, from, a, b) => {
          const u = ease(sstep(a, b, T)), s2 = 'f' + i;
          P[s2 + 'x'] = lerp(from[0], R[s2 + 'x'], u); P[s2 + 'z'] = lerp(from[2], R[s2 + 'z'], u);
          P[s2 + 'y'] = lerp(from[1], R[s2 + 'y'], u) + 0.09 * Math.sin(Math.PI * u);
          P[s2 + 'w'] = lerp(from[3], R[s2 + 'w'], u); P[s2 + 'c'] = u <= 0 || u >= 1 ? 1 : 0; P[s2 + 'p'] = 0.2 * Math.sin(Math.PI * u);
        };
        step(1, f1, 1.15, 1.4); step(0, f0, 1.38, 1.62);
      }
      // board: stowed -> in hand -> dropped -> on the ground
      this.free.ground(0, bz, 0, 0, this.H, this.TRUCK);
      if (T < 0.42) { this.anchorA = this.anchorB = 'stow'; this.anchorW = 0; }
      else if (T < 1.05) { this.anchorA = 'stow'; this.anchorB = 'hand'; this.anchorW = sstep(0.42, 0.62, T); }
      else {
        this.anchorA = 'hand'; this.anchorB = 'free'; const u = clamp((T - 1.05) / 0.2, 0, 1); this.anchorW = u * u;
        if (T > 1.25 && T < 1.37) this.free.p.y += 0.014 * Math.sin(Math.PI * (T - 1.25) / 0.12);
      }
      if (T >= 1.25) { this.ride.ground(0, bz, 0, 0, this.H, this.TRUCK); }
      return;
    }
    if (this.state === 'dismount') {
      // stance -> step off with the back foot -> front foot onto the tail -> pop -> catch -> onto the bag
      this.ridePose(R, 0, 0, s, t, false);
      const k0 = 1 - sstep(1.3, 1.6, T);
      // the final standing pose: the base pose moved to where she stepped off to
      const fin = this.F.copy(P); fin.hx += DIS_X; fin.hz += DIS_Z; fin.f0x += DIS_X; fin.f0z += DIS_Z; fin.f1x += DIS_X; fin.f1z += DIS_Z;
      P.copy(R);
      const u1 = ease(sstep(0, 0.3, T)), u2 = ease(sstep(0.25, 0.55, T));
      P.hry = lerp(lerp(STANCE_YAW, -0.5, u1), 0, u2);
      const tw = (-P.hry) / TWISTS;
      P.sy = 0.28 * tw; P.cy = 0.22 * tw; P.ny = 0.35 * tw; P.ey = 0.38 * tw;
      P.hx = lerp(lerp(R.hx, -0.12, u1), DIS_X, u2); P.hz = lerp(0, DIS_Z, u2);
      P.hy = lerp(R.hy, -0.03, u1);
      // back (-X) foot: off the tail onto the ground
      const bf = [R.f0x, R.f0y, R.f0z];
      P.f0x = lerp(bf[0], DIS_X - 0.105, u1); P.f0z = lerp(bf[2], DIS_Z, u1); P.f0y = lerp(bf[1], ANKLE, u1) + 0.07 * Math.sin(Math.PI * u1);
      P.f0w = lerp(-1.5, -0.1, u1); P.f0c = u1 >= 1 ? 1 : 0; P.f0p = 0;
      // front (+X) foot: onto the tail, press, then down to the ground
      const press = sstep(0.5, 0.62, T), pop = sstep(0.62, 0.8, T);
      const pitch = press * 0.55 + pop * 0.8;
      if (T < 0.62) this.free.ground(0, 0, press * 0.55, 0, this.H, this.TRUCK);
      else {
        // free flight up towards the hand, nose first
        const u = ease(pop);
        this.free.ground(0, 0, 0.55, 0, this.H, this.TRUCK);
        _p2.set(0.04, 0.5, -0.06);
        this.free.p.lerp(_p2, u);
        _q1.setFromEuler(_e.set(-lerp(0.55, 1.35, u), 0, 0, 'YXZ')); this.free.q.copy(_q1);
      }
      const tail = _b.set(-0.03, this.deckTop + this.kick(-0.31) + ANKLE, -0.31).applyQuaternion(this.free.q).add(this.free.p);
      const ff = [R.f1x, R.f1y, R.f1z];
      if (T < 0.62) {
        P.f1x = lerp(ff[0], tail.x, u2); P.f1z = lerp(ff[2], tail.z, u2); P.f1y = lerp(ff[1], tail.y, u2) + 0.07 * Math.sin(Math.PI * u2);
        P.f1w = lerp(-1.2, 0, u2); P.f1c = u2 >= 1 ? 1 : 0; P.f1p = -pitch * 0.5;
      } else {
        const u = ease(sstep(0.62, 0.78, T));
        P.f1x = lerp(tail.x, DIS_X + 0.11, u); P.f1z = lerp(tail.z, DIS_Z + 0.03, u); P.f1y = lerp(ANKLE + 0.02, ANKLE, u) + 0.03 * Math.sin(Math.PI * u);
        P.f1w = 0.05; P.f1c = u >= 1 ? 1 : 0; P.f1p = 0;
      }
      // the +X hand catches the nose and carries the board up onto the bag
      this.free.toMatrix(_m); this.catchP.copy(NOSE_GRAB).applyMatrix4(_m);
      if (T > 0.5) {
        this.grabTarget(P, _d);
        let tx, ty, tz;
        if (T < 0.8) {
          const nose = _a.set(0, 0, 0.3).applyQuaternion(_q2.setFromEuler(_e.set(-1.35, 0, 0, 'YXZ'))).add(_p2.set(0.04, 0.5, -0.06));
          const u = ease(sstep(0.5, 0.78, T)); tx = lerp(0.2, nose.x, u); ty = lerp(0.95, nose.y, u); tz = lerp(0.1, nose.z, u);
        } else {
          bez(_a.set(0.04, 0.8, 0.0), _b.set(0.28, 1.8, 0.05), _d, ease(sstep(0.8, 1.32, T)), _c); tx = _c.x; ty = _c.y; tz = _c.z;
        }
        const pole = T < 0.95 ? [1, -0.3, -0.3] : [0.4, 1, 0.5];
        const palm = T < 0.95 ? [-1, 0, 0.1] : [0, -0.3, 1];
        placeHand(P, 1, HAND_NOSE, tx, ty, tz, pole, palm, 0, T < 0.95 ? 0 : -0.2, 0);
        const look = Math.sin(Math.PI * sstep(0.85, 1.5, T));
        P.ny += 0.35 * look; P.ey += 0.2 * look;
      }
      // settle into the standing pose
      if (k0 < 1) P.blend(fin, 1 - k0);
      if (T < 0.62) { this.anchorA = this.anchorB = 'free'; this.anchorW = 0; }
      else if (T < 1.2) { this.anchorA = 'free'; this.anchorB = 'hand'; this.anchorW = sstep(0.76, 0.86, T); }
      else { this.anchorA = 'hand'; this.anchorB = 'stow'; this.anchorW = sstep(1.2, 1.38, T); }
    }
  }

  // Crouch beside the loose board, take it by the nose with the +X hand, swing it up over the
  // shoulder onto the bag. The player has walked up so it lies in front and to the +X side.
  posePickup(P, s, T) {
    const L = this.sk && this.sk.loose;
    if (L) {
      // the board's middle in root space
      const c = Math.cos(s.facing), sn = Math.sin(s.facing), dx = L.x - s.x, dz = L.z - s.z;
      this.pickP.set(dx * c - dz * sn, L.y - s.y + 0.05, dx * sn + dz * c);
    }
    const k = sstep(0, 0.38, T) * (1 - sstep(0.55, 0.95, T));
    P.hy -= 0.36 * k; P.hrx += 0.3 * k; P.sx += 0.5 * k; P.cx += 0.18 * k; P.nx += 0.3 * k; P.ex += 0.15 * k;
    P.hz -= 0.06 * k; P.hx += 0.04 * k;
    P.f1z += 0.14 * k; P.f1x += 0.03 * k; P.f0z -= 0.06 * k; P.k0 = P.k1 = 0.2 + 0.2 * k;
    const G = this.pickP;
    let tx, ty, tz, pole, palm;
    if (T < 0.55) {
      const u = ease(sstep(0.05, 0.42, T));
      tx = lerp(0.22, G.x, u); ty = lerp(0.85, G.y + 0.03, u); tz = lerp(0.1, G.z, u);
      pole = [1, 0.3, -0.2]; palm = [-0.3, -1, 0.2];
    } else {
      this.grabTarget(P, _d);
      bez(_a.set(G.x, G.y + 0.03, G.z), _b.set(0.3, 1.8, 0.05), _d, ease(sstep(0.55, 1.12, T)), _c); tx = _c.x; ty = _c.y; tz = _c.z;
      pole = T < 0.85 ? [1, -0.3, -0.3] : [0.4, 1, 0.5]; palm = T < 0.85 ? [-1, 0, 0.1] : [0, -0.3, 1];
    }
    placeHand(P, 1, HAND_NOSE, tx, ty, tz, pole, palm, 0, T < 0.85 ? 0 : -0.2, 0);
    if (T < 0.45) { this.anchorA = this.anchorB = 'loose'; this.anchorW = 0; }
    else if (T < 0.95) { this.anchorA = 'loose'; this.anchorB = 'hand'; this.anchorW = sstep(0.45, 0.6, T); }
    else { this.anchorA = 'hand'; this.anchorB = 'stow'; this.anchorW = sstep(0.95, 1.12, T); }
  }

  // the loose board's world matrix
  looseMatrix(out) {
    const L = this.sk && this.sk.loose;
    if (!L) return out.multiplyMatrices(this.c.chest.matrixWorld, this.c.stow.board);
    _q1.setFromEuler(_e.set(L.pitch, L.yaw, L.roll, 'YXZ'));
    const up = L.air ? 0.1 : L.flipped ? 0.045 : this.H;
    return out.compose(_p1.set(L.x, L.y + up, L.z), _q1, _s.set(1, 1, 1));
  }

  // world placement of the board mesh (after the skeleton has been posed)
  place() {
    const c = this.c, b = c.board;
    if (this.state === 'off') {
      const loose = this.sk && this.sk.loose;
      this.anchorA = this.anchorB = loose ? 'loose' : 'stow'; this.anchorW = 0;
    }
    const M = (name, out) => {
      if (name === 'stow') return out.multiplyMatrices(c.chest.matrixWorld, c.stow.board);
      if (name === 'hand') return out.multiplyMatrices(c.armR.hand.matrixWorld, GRIP);
      if (name === 'loose') return this.looseMatrix(out);
      const xf = name === 'free' ? this.free : this.ride;
      xf.toMatrix(_m2); _m2.elements[12] += this.resid.x; _m2.elements[14] += this.resid.y;
      return out.multiplyMatrices(c.root.matrixWorld, _m2);
    };
    M(this.anchorA, b.matrix);
    if (this.anchorW > 0.001 && this.anchorB !== this.anchorA) {
      M(this.anchorB, _m);
      b.matrix.decompose(_p1, _q1, _s); _m.decompose(_p2, _q2, _s);
      _p1.lerp(_p2, this.anchorW); _q1.slerp(_q2, this.anchorW);
      b.matrix.compose(_p1, _q1, _s.set(1, 1, 1));
    }
    b.matrixWorldNeedsUpdate = true;
    b.updateMatrixWorld(true);
  }
}
