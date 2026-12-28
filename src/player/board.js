// Skateboard: taking it off the backpack, riding (push, foot brake, carving, ollie) and
// kicking it back up onto the bag. The board is its own mesh in world space; every frame it
// is placed from one of three anchors (stowed on the backpack, in the +X hand, or on the
// ground in root space), blending between them during hand-offs.
//
// Riding stance is "regular": +X (left) foot in front, the body sideways facing -X (the
// toe side), the board pointing along the root's +Z (the direction of travel).
import * as THREE from 'three';
import { Shift } from './vary.js';
import {
  clamp, lerp, sstep, damp, ANKLE, Arm, Pose, armFK, placeHand, chestPoint, bez, handFrame, SCALE,
} from './ik.js';

const T_MOUNT = 1.75, T_DISMOUNT = 1.65;
const T_SWING = 0.4, T_BACK = 0.52, STROKE = 0.72, PLANT_Z = 0.2;   // a push: the foot forward, back onto the tail; how far it drives
const MOUNT_Z = 0.34;                 // the board lands this far in front, then she steps forward onto it
const DIS_X = -0.2, DIS_Z = -0.1;     // where she ends up after stepping off (root space)
const STANCE_YAW = -1.25;
const TWISTS = 1.23;                  // spine+chest+neck+head yaw that brings the face back to +Z
const FRONT = new THREE.Vector3(-0.01, 0, 0.17), BACK = new THREE.Vector3(0.0, 0, -0.235);

// the board in the +X hand: grip tape facing the palm side (-X), nose towards the wrist
const GRIP = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)).setPosition(-0.012, -0.38, 0);
const NOSE_GRAB = new THREE.Vector3(0, 0, 0.3);           // board space
const HAND_NOSE = new THREE.Vector3(-0.012, -0.08, 0);    // the same point in hand space

const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _m3 = new THREE.Matrix4(), _p1 = new THREE.Vector3(), _p2 = new THREE.Vector3(), _s = new THREE.Vector3();
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _hq = new THREE.Quaternion();
const ZAX = new THREE.Vector3(0, 0, 1);
const ease = (t) => t * t * (3 - 2 * t);
// a curve from a to b in T seconds that leaves with speed va and arrives with vb
const herm = (a, va, b, vb, T, u) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * va * T + (3 * u2 - 2 * u3) * b + (u3 - u2) * vb * T; };
// a value on a spring without overshoot: it starts and stops softly
class Soft { constructor() { this.x = 0; this.v = 0; } to(t, w, dt) { const e = Math.exp(-w * dt), d = this.x - t, q = (this.v + w * d) * dt; this.v = (this.v - w * q) * e; this.x = t + (d + q) * e; return this.x; } }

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
  // the ground under it is not level: everything turns with it about the point it stands on
  lie(pitch, roll) { if (pitch || roll) { _q2.setFromEuler(_e.set(-pitch, 0, roll, 'YXZ')); this.p.applyQuaternion(_q2); this.q.premultiply(_q2); } return this; }
  // the deck leans on its trucks: it turns about its length at the height of the axles, d under it
  lean(a, d) { if (a) { _p1.set(0, -d, 0).applyQuaternion(this.q); this.p.add(_p1); _q2.setFromAxisAngle(ZAX, a); this.q.multiply(_q2); this.p.sub(_p1.set(0, -d, 0).applyQuaternion(this.q)); } return this; }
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
    // the push: which part of it (null | 'swing' | 'drive' | 'back'), how far through, and what
    // the body does with it (turned forward, sunk over the front knee, the arms), all on springs
    this.stage = null; this.su = 0; this.sT = 1; this.n = 0; this.rest = 0; this.vg = 1; this.pushK = 0; this.turnK = 0; this.brakeK = 0;
    this.sTurn = new Soft(); this.sDip = new Soft(); this.sArm = new Soft(); this.dip = 0; this.arm = 0;
    this.pushFrom = new THREE.Vector3(); this.pushFoot = new THREE.Vector3(); this.pushV = 0; this.nMax = 4;
    this.style = new Shift([2, 1.6, 1.2, 1.2], 5, 12, 1.2); this.calmK = 0; this.look = 0; this.A2 = new Arm(); this.A3 = new Arm();
    this.ollieT = -1; this.lift = 0; this.pitch = 0; this.wasGrounded = true;
    this.ride = new Xf(); this.free = new Xf();
    this.anchorA = 'stow'; this.anchorB = 'stow'; this.anchorW = 0;
    this.R = new Pose(); this.F = new Pose();
    const D = this.c.boardDim;
    this.H = D.RIDE_Y; this.TRUCK = D.TRUCK; this.AX = D.RIDE_Y - D.WHEEL;
    this.kick = D.kick;
    this.tilt = 0; this.tiltS = 0; this.face = 0; this.spin = [0, 0, 0, 0]; this.vw = [0, 0, 0, 0]; this.om = 0;      // how far the deck leans, how far the wheels have turned
    this.deckTop = D.H;
    this.stowNose = new THREE.Vector3();
    this.catchP = new THREE.Vector3();
    // the skate physics (skate.js, set by the player): tricks, manuals, grinds, slides
    this.sk = null;
    this.manK = 0; this.grK = 0; this.k50 = 0; this.bsK = 0; this.slK = 0; this.tuck = 0;
    this.flipA = 0; this.shuvA = 0; this.bal = 0; this.flick = 0;
  }

  get active() { return this.state !== 'off'; }
  get riding() { return this.state === 'ride'; }
  get locked() { return this.state === 'mount' || this.state === 'dismount'; }
  consumeShift(out) { out.copy(this.pending); this.pending.set(0, 0); this.resid.set(0, 0); return out; }

  // instantly put the board away (falling in the river etc.)
  stowNow() {
    if (this.state === 'off') return;
    this.state = 'off'; this.anchorA = this.anchorB = 'stow'; this.anchorW = 0;
  }
  update(s, dt, canStart) {
    this.t += dt;
    const t = this.t;
    if (this.state === 'off') {
      if (this.want && canStart) { this.state = 'mount'; this.t = 0; }
    } else if (this.state === 'mount') {
      if (s.inWater > 0) { this.stowNow(); return; }
      if (t >= T_MOUNT) {
        this.state = 'ride'; this.t = 0;
        this.pending.set(0, MOUNT_Z); this.resid.set(0, MOUNT_Z);
        this.stage = null; this.pushK = 0; this.ollieT = -1; this.pushFoot.set(0, 0.15, -0.235);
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
    // how a board turns: it leans, and leaning steers the trucks (the tighter the turn, the further)
    const om = sk ? sk.om : 0, k = md === 'roll' && sk ? om / Math.max(v, 1.3) : 0;
    this.tilt = damp(this.tilt, clamp(-Math.atan(k * this.TRUCK * 1.15), -0.3, 0.3), 11, dt);
    // the wheels roll with the ground; in the air they run on and slow down
    const roll = s.grounded && !gk ? v / (this.c.boardDim.WHEEL * SCALE) : 0; for (let i = 0; i < 4; i++) { const free = !roll || (md === 'manual' && i < 2); this.vw[i] = free ? this.vw[i] * Math.exp(-(gk ? 3 : 0.35) * dt) : roll * (this.slK > 0.4 ? 0.35 : 1); this.spin[i] = (this.spin[i] + this.vw[i] * dt) % (Math.PI * 2); }
    // a little sway over the back wheels or along a rail (just the body finding its balance)
    const sway = sk && (sk.mode === 'grind' || sk.mode === 'manual') ? Math.sin(sk.t * 1.9) * 0.16 + Math.sin(sk.t * 3.3 + 1) * 0.07 : 0;
    this.bal = damp(this.bal, sway, 6, dt);
    if (sk && sk.trick) this.flick = sk.trick.def.roll;
    // ollie: the take-off is the player's jump
    if (!s.grounded && this.wasGrounded && s.vy > 1.9) this.ollieT = 0;
    this.wasGrounded = s.grounded;
    if (this.ollieT >= 0) {
      this.ollieT += dt;
      if (s.grounded && this.ollieT > 0.1) this.ollieT = -1;
    }
    const o = this.ollieT;
    this.pitch = o < 0 ? damp(this.pitch, 0, 18, dt) : o < 0.09 ? 0.48 * sstep(0, 0.05, o) : lerp(0.48, 0, sstep(0.09, 0.26, o));
    const liftT = s.grounded ? 0 : o >= 0 ? (o < 0.09 ? 0.07 : s.vy > -1.8 ? 0.13 : 0.06) : 0.04;
    this.lift = damp(this.lift, liftT, s.grounded ? 25 : 14, dt);
    // foot brake
    this.brakeK = damp(this.brakeK, (s.brake || !this.want) && v > 0.35 && s.grounded ? 1 : 0, 8, dt);
    // pushing with the back foot: a few strokes one after the other, then the feet stay on and
    // the board rolls until it has lost some speed
    const top = s.pushTarget || 7, free = s.grounded && this.brakeK < 0.3 && o < 0 && !gk && md === 'roll', go = s.throttle && free;
    this.rest = Math.max(0, this.rest - dt); this.pushK = 0;
    if (!this.stage) { if (go && this.rest <= 0 && v < top - (v < 3 ? 0.1 : 0.9)) { this.n = 0; this.nMax = 2 + Math.floor(Math.random() * 3.4); this.begin('swing', v); } }
    else {
      this.su += dt / this.sT;
      if (this.stage === 'drive') this.pushK = Math.sin(Math.PI * Math.min(1, this.su));
      if (!free && this.stage === 'swing') this.begin('back', v);
      else if (this.su >= 1) {
        const over = (this.su - 1) * this.sT;     // (the next part starts where this one ended, in the middle of a frame)
        if (this.stage === 'swing') this.begin('drive', v, over, dt);
        else if (this.stage === 'drive') { this.n++; this.begin(go && v < top && this.n < this.nMax ? 'swing' : 'back', v, over, dt); }
        else { this.stage = null; this.rest = 0.35 + 0.5 * Math.random(); }
      }
      if (!s.grounded && this.stage) { this.stage = null; this.rest = 0.3; }
    }
    const st = this.stage, on = st === 'swing' || st === 'drive';
    this.turnK = this.sTurn.to(on ? 1 : this.brakeK * 0.55, 8, dt);
    this.dip = this.sDip.to(st === 'swing' ? 0.45 + 0.4 * this.su : st === 'drive' ? 1 - 0.35 * this.su : 0, 11, dt);
    this.arm = this.sArm.to(st === 'swing' ? 0.3 : st === 'drive' ? -0.38 : 0, 7, dt);
    // rolling along with nothing to do: loose, low arms; a hand in the pocket; a little lower on the board
    this.style.update(dt); const calm = !st && !gk && md === 'roll' && o < 0 && s.grounded && this.brakeK < 0.1 && Math.abs(om) < 0.9 && v < 6.5 && !s.fp && !s.umbrella;
    this.calmK = damp(this.calmK, calm ? 1 : 0, calm ? 1.6 : 7, dt); this.look = damp(this.look, calm ? Math.sin(this.t * 0.47) * sstep(0.35, 0.8, Math.sin(this.t * 0.23 + 1)) : 0, 2.5, dt);
  }
  begin(stage, v, over = 0, dt = 0) {
    this.pushFrom.copy(this.pushFoot); this.pushV = this.stage === 'drive' ? -this.vg : 0; this.stage = stage; this.su = 0;
    // the foot goes back with the ground: the faster, the shorter it stays down
    if (stage === 'swing') { this.sT = T_SWING; this.vg = STROKE / clamp(STROKE / Math.max(v + 0.5, 1.2), 0.19, 0.46); } else this.sT = stage === 'drive' ? STROKE / this.vg : T_BACK;
    this.pushFrom.z += this.pushV * (dt - over); this.su = over / this.sT;
  }

  // ------------------------------------------------------------ poses
  // stance on a board standing at (bx, bz) in root space; writes the board's root placement
  ridePose(P, bx, bz, s, t, full = true) {
    const v = s.speed, tk = full ? this.turnK : 0, ct = full ? this.dip : 0, bk = full ? this.brakeK : 0;
    const mk = full ? this.manK : 0, gk = full ? this.grK : 0, k5 = full ? this.k50 : 0, bs = full ? this.bsK : 0, sl = full ? this.slK : 0, tu = full ? this.tuck : 0;
    // nose up on a manual or a 5-0 (about the back wheels), the deck down on the rail in a
    // boardslide, the board up under the feet while it flips
    const pitch0 = (full ? this.pitch : 0) + 0.24 * mk + 0.27 * k5;
    const xf = this.ride.ground(bx, bz, pitch0, (full ? this.lift : 0) - (this.H - this.deckTop) * bs + 0.13 * tu, this.H, this.TRUCK);
    const lean = full ? this.tilt * (1 - bs) * (1 - tu) : 0; this.tiltS = lean; if (full) { if (this.sk) xf.lie(this.sk.tiltP, this.sk.tiltR); xf.lean(lean, this.AX); }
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
    const stage = full ? this.stage : null, F0 = this.pushFrom, u = Math.min(1, this.su), T0 = this.sT, px = bx - 0.21, pz = bz + PLANT_Z, vg = this.vg;
    if (stage === 'swing') {        // past the board to where it is put down, already going back with the ground
      fx = herm(F0.x, 0, px, 0, T0, u); fz = herm(F0.z, this.pushV, pz, -vg, T0, u); fy = herm(F0.y, this.pushV ? 0.5 : 0.3, ANKLE, -0.25, T0, u) + 0.035 * Math.sin(Math.PI * u);
      fc = 0; fw = lerp(this.pushV ? -0.1 : -1.5, -0.1, ease(Math.min(1, u * 1.3))); fp = (this.pushV ? 0.45 * (1 - ease(Math.min(1, u * 1.6))) : 0) - 0.12 * ease(u);
    } else if (stage === 'drive') { // on the ground, the heel coming up at the end
      fx = px; fy = ANKLE + 0.03 * ease(clamp((u - 0.55) / 0.45, 0, 1)); fz = pz - vg * T0 * u; fw = -0.1; fc = u < 0.75 ? 1 : 0; fp = -0.12 + 0.57 * ease(clamp((u - 0.25) / 0.75, 0, 1));
    } else if (stage === 'back') {  // round and up onto the tail
      const k = ease(u); fx = herm(F0.x, 0, _b.x, 0, T0, u); fz = herm(F0.z, this.pushV, _b.z, 0, T0, u); fy = herm(F0.y, 0.4, _b.y, 0, T0, u) + 0.06 * Math.sin(Math.PI * u);
      fc = u > 0.95 ? 1 : 0; fw = lerp(-0.1, -1.5, k); fp = 0.45 * (1 - ease(Math.min(1, u * 1.7)));
    } else if (bk > 0.01) { // foot brake: the back foot drags behind on the toe side
      fx = lerp(_b.x, bx - 0.2, bk); fy = lerp(_b.y, ANKLE + 0.005, bk); fz = lerp(_b.z, bz - 0.33, bk); fw = lerp(-1.5, -0.6, bk); fc = 1 - bk; fp = -0.1 * bk;
    }
    if (full) this.pushFoot.set(fx, fy, fz);
    // (the ground beside the board rises and falls with it)
    if (full && this.sk && (stage || bk > 0.01)) fy += (Math.tan(this.sk.tiltP) * fz + Math.tan(this.sk.tiltR) * fx) * (stage === 'swing' ? u : stage === 'back' ? 1 - u : stage ? 1 : bk);
    if (tu > 0.01) { fy += 0.13 * tu; fc = tu > 0.2 ? 0 : fc; }
    P.foot(0, fx, fy, fz, fp, fw, fc);
    P.k0 = 0.14 + 0.1 * tu; P.k1 = 0.14 + 0.1 * tu;
    // arms out for balance; they swing a little with the push
    const sw = full ? this.arm : 0, wb = Math.sin(t * 1.3) * 0.06;
    // arms: out wide on a rail or a manual (working against the balance), up in a flip
    const wide = 0.35 * Math.max(gk, mk) + 0.25 * tu + 0.2 * sl;
    armFK(P.arm[1], 1, lerp(-0.25, -0.1, tk) + sw, lerp(0.45, 0.2, tk) + wb + air + wide + bal * 0.4 * (gk + mk), 0.55, 0.3, -0.05, 0.1);
    armFK(P.arm[0], -1, lerp(0.22, -0.05, tk) - sw, lerp(0.34, 0.18, tk) - wb + air + wide - bal * 0.4 * (gk + mk), 0.6, 0.2, -0.05, 0.1);
    if (full && this.calmK > 0.01) {
      const c = ease(this.calmK), low = this.style.num((v) => [0, 1, 0.6, 0.3][v]) * c, dn = this.style.num((v) => (v === 3 ? 1 : 0)) * c, wv = Math.sin(t * 0.9) * 0.05 * c;
      P.hy -= 0.045 * dn; P.sx += 0.1 * dn; P.cx += 0.03 * dn; P.sy += wv; P.cy += wv * 0.8; P.hx += 0.012 * Math.sin(t * 0.7) * c; P.ey += this.look * 0.35; P.ny += this.look * 0.25; P.ex += 0.05 * c * Math.max(0, Math.sin(t * 0.31));
      for (const i of [0, 1]) { if (low < 0.01) break; const Q = this.A2; armFK(Q, i ? 1 : -1, (i ? -0.08 : 0.06) + wv * (i ? 1 : -1), 0.17 + wb * 0.5, 0.32, 0, -0.05, 0.05); Q.g = 0.3; P.arm[i].blend(Q, low); }
      const pk = this.style.num((v) => (v === 2 ? 1 : 0)) * c; if (pk > 0.01 && !this.A.items.usesArm(0)) { this.A2.copy(P.arm[0]); this.A.idle.arm(P, 0, 'pocket', 0, 0); this.A3.copy(P.arm[0]); P.arm[0].copy(this.A2).blend(this.A3, pk); }
    }
    P.phone = 0; P.flash = 0;
    // the board turns under the feet (after they are placed): flip about its length, spin
    if (full && (this.flipA || this.shuvA)) xf.q.multiply(_hq.setFromEuler(_e.set(0, this.shuvA, this.flipA, 'YXZ')));
    return xf;
  }

  // the +X hand reaches over its shoulder to the nose of the stowed board
  grabTarget(P, out) { return chestPoint(P, this.c.stow.board, NOSE_GRAB, out); }

  pose(P, s, t) {
    const A = this.A, T = this.t;
    if (this.state === 'off') return;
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

  // world placement of the board mesh (after the skeleton has been posed)
  place() {
    const c = this.c, b = c.board;
    if (this.state === 'off') { this.anchorA = this.anchorB = 'stow'; this.anchorW = 0; }
    const M = (name, out) => {
      if (name === 'stow') return out.multiplyMatrices(c.bagB.matrixWorld, c.stowB.board);
      if (name === 'hand') return out.multiplyMatrices(c.armR.hand.matrixWorld, GRIP);
      const xf = name === 'free' ? this.free : this.ride;
      xf.toMatrix(_m2); _m2.elements[12] += this.resid.x; _m2.elements[14] += this.resid.y;
      // (on the ground, whatever the body leans)
      const r = c.root.matrixWorld.elements; _m3.makeRotationY(this.face).scale(_s.setScalar(c.root.scale.x)).setPosition(r[12], r[13], r[14]); return out.multiplyMatrices(_m3, _m2);
    };
    const on = this.anchorA === 'stow' ? this.anchorB === 'stow' || this.anchorW < 0.25 : this.anchorB === 'stow' && this.anchorW > 0.97; if (on !== (c.bag.userData.full !== false)) c.straps(on);
    // the trucks turn the way the deck leans, both sets of wheels stay flat; the wheels roll
    c.boardB.trucks.forEach((t, i) => t.rotation.set(0, i ? this.tiltS : -this.tiltS, -this.tiltS)); c.boardB.wheels.forEach((w, i) => { w.rotation.x = this.spin[i]; });
    M(this.anchorA, b.matrix);
    if (this.anchorW > 0.001 && this.anchorB !== this.anchorA) {
      M(this.anchorB, _m);
      b.matrix.decompose(_p1, _q1, _s); _m.decompose(_p2, _q2, _s);
      _p1.lerp(_p2, this.anchorW); _q1.slerp(_q2, this.anchorW);
      b.matrix.compose(_p1, _q1, _s);   // (the character's scale, the same at every anchor)
    }
    b.matrixWorldNeedsUpdate = true;
    b.updateMatrixWorld(true);
  }
}
