// Procedural character animation.
// Every frame a pose is assembled from layers (idle, locomotion, wading, air,
// idle actions, emotes, umbrella, first-person arms) and then solved onto the
// skeleton: legs by two-bone IK towards planted foot targets, arms by FK or IK.
// Model space: feet at the origin, facing +Z, +X is the character's left.
// "L" bones sit at -X (sd = -1), "R" bones at +X (sd = +1).
import * as THREE from 'three';
import { AIR } from '../gfx/air.js';
import {
  TAU, clamp, lerp, sstep, smoother, damp, wrap, fract, wob, env, HIP_Y, UPPER, LEG_J, SHOULDER, SPINE_OFF, HEEL, DOWN, _v1, _q1, _e, qE, KEYS, Arm, Pose, _W, solve2, chainFromDirs, armFK, _T, _pa, armIK, CF, chestFrame, _pr, armIKRoot, stanceFoot, THIGH, SHIN, ANKLE, FORE, CHEST_OFF, BALL, UP, _v2, _v3, _v4, _q2, _q3, _q4, _P, _U, _L, _pd, _pc, SCALE,
} from './ik.js';
import { fallAt, FALL_T } from '../world/npc/falls.js';
import { Clear, clearArms } from '../wear/clear.js';
import { BI, REST } from '../wear/rig.js';
import { BoardCtl } from './board.js';
import { Gear } from './gear.js';
import { Items } from './items.js';
import { Gait, pitchAt } from './gait.js';
import { Idles } from './idles.js';
import { Soft } from './soft.js';
import { Shift, pickWay, JUMPS, JUMP_W, LANDS, LAND_W, CHAIR_W, GROUND_W, chair, ground, mood, walkMood } from './vary.js';

// emotes that are a way of standing or sitting somewhere: the hands stay free for the phone, a
// cigarette, a drink or food
const POSED = new Set(['sit', 'chair', 'lean', 'rail']);
// the pose as the arms are looked at (apply): bone by bone, the hips off rest, how each hand is
const BQ = new Float32Array(REST.length * 4), BO = [0, 0, 0], ONES = new Float32Array(REST.length * 3).fill(1), CO = { g: [0, 0], free: [0, 0], held: [0, 0], hold: [0, 0], pin: [0, 0], sh: [0, 0, 0, 0, 0, 0] };
const putQ = (n, q) => { const k = BI[n] * 4; BQ[k] = q.x; BQ[k + 1] = q.y; BQ[k + 2] = q.z; BQ[k + 3] = q.w; }, getQ = (n, q) => { const k = BI[n] * 4; q.set(BQ[k], BQ[k + 1], BQ[k + 2], BQ[k + 3]); };
const UA = ['upL', 'upR'], LO = ['loL', 'loR'], HA = ['handL', 'handR'], CL = ['clL', 'clR'], TH = ['thL', 'thR'], SH = ['shL', 'shR'];
const _arm = new Arm();
const _ft = { x: 0, z: 0, yaw: 0, p: 0, y: 0 };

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
    this.action = null; this.actionT = 0;
    this.emote = null; this.emoteT = 0; this.emoteOut = 0;
    this.land = 0; this.landV = 0;
    this.airT = 0;
    this.lean = 0; this.pitchLean = 0;
    this.headYaw = 0; this.headPitch = 0;
    this.hairA = 0; this.hairV = 0; this.hairZ = 0; this.hairZV = 0;
    this.sw = [[0, 0, 0, 0], [0, 0, 0, 0]];      // necklace and chain at the hip: angle and speed, forwards and sideways
    // breathing, and the upper body's own weight: springs for the chest dipping as a step
    // lands (ts) and lagging sideways (tl); the hips' accelerations that drive them
    this.breathPh = 0; this.ts = 0; this.tsV = 0; this.tl = 0; this.tlV = 0;
    this.hipAy = 0; this._hxP = 0; this._hxV = 0;
    this.prevFacing = 0; this.prevHipY = HIP_Y; this.hipVy = 0;
    this.stepCount = 0; this.contact = [1, 1];
    // the feet (gait.js), and how she stands: where each foot likes to be
    this.idle = new Idles(this); this.gait = new Gait(); this.stance = { x: [0.105, 0.125], z: [0, 0.05], w: [0.08, 0.24] }; this.airLead = 0;
    this.eye = new THREE.Vector3();
    this.flash = 0;
    this._qh = new THREE.Quaternion(); this._hip = new THREE.Vector3(); this._feet = [new THREE.Vector3(), new THREE.Vector3()];
    this.facing = 0; this.boardW = 0;
    this.board = new BoardCtl(this);
    this.gear = new Gear(this);
    this.items = new Items(this);
    this.pendingPhone = false; this.pendingSmoke = false;
    this.pendingSmokeKind = null;   // a clove cigarette or a roll from the stash (subuse.js)
    this.subEvents = [];      // doses taken, for the substances system (subs/system.js)
    this.fx = null;           // the substances' effects on movement (player.js sets it)
    this.notes = [];          // short messages for the player (hands full, not while running...)
    // weight transfer: speed lagged behind the real one (starting leans forward, stopping
    // sits back), a spring for the lean, and how out of breath a sprint has left her
    this.vLag = 0; this.accL = 0; this.accLV = 0; this.tired = 0;
    this.takeoffT = -1; this.wasGrounded = true;
    // the pose drawn this far off the root (root space x, z) while it eases back: getting up
    // from a seat moves the player, the body follows over a moment instead of jumping
    this.shift = new THREE.Vector2();
    this.toe = [0, 0];         // the bend of the toes
    this.jumpV = 0; this.landW = 0; this.reachV = 0;     // which way the last jump, landing and reach went (vary.js)
    this.mood = { rain: 0, cold: 0, tired: 0 }; this.soft = new Soft(); this.hipDrop = 0;
    // how he sits and leans: changed every so often
    this.shifts = { chair: new Shift(CHAIR_W, 9, 22, 1.5), sit: new Shift(GROUND_W, 11, 26, 1.7), lean: new Shift([2, 1.6, 1.3, 1.3, 1.5], 9, 20, 1.5), rail: new Shift([2, 1.6, 1.3, 1.3], 9, 20, 1.4) };
    this.clear = { legs: true, trunk: true };
    this.apart = new Clear(); this.full = [0, 0]; // (how the arms stay out of the body; what is in the hands)
    this.blinkT = 2; this.railH = 1.0; this.railD = 0.42; this.seatH = 0.45;
  }
  note(msg) { if (msg && this.notes[this.notes.length - 1] !== msg) this.notes.push(msg); }
  // the player was moved by (dx, dz) in the world: draw the body where it was and let it follow
  shiftRoot(dx, dz, facing) {
    const c = Math.cos(facing) / SCALE, s = Math.sin(facing) / SCALE;
    this.shift.x -= dx * c - dz * s; this.shift.y -= dx * s + dz * c;
  }

  // force: a pose the game puts her in (a seat, a wall to lean on) rather than a key press
  playEmote(name, force = false) {
    if (this.board.active || this.board.want) return false;
    if (this.emote === name && this.emoteOut === 0 && !force) { this.emoteOut = 1e-4; return true; }
    const posed = POSED.has(name);
    if (!force && (this.items.held || this.items.busy)) { this.note('Your hands are full. Put it away first (Tab, put away).'); return false; }
    if (!posed) {
      if (this.gear.smoking) this.gear.stopSmoke(this.lastS || {}, 'instant');
      this.gear.stopPhone(true);
    }
    this.emote = name; this.emoteT = 0; this.emoteOut = 0; this.emoteFast = false;
    this.action = null;
    if (this.shifts[name]) { this.shifts[name].start(); if (this.ahead) this.ahead(this.clear); if (name === 'chair' && !this.sitOk(this.shifts.chair.a)) this.shifts.chair.start(0); }
    return true;
  }
  // whether a way of sitting fits here: room for the legs, nothing before the chest, not at a plate
  sitOk(v) { const M = this.items.meal.on; return !(M && M.way === 'dine') && (v === 1 || v === 5 ? this.clear.legs : v === 2 ? this.clear.trunk && !(this.lastS && this.lastS.fp) : true); }
  get emoting() { return !!this.emote; }
  stopEmote() { if (this.emote && this.emoteOut === 0) this.emoteOut = 1e-4; }

  // s: { dt, speed, vx, vz, vy, grounded, landed, landV, inWater, depth, facing, yaw, pitch, fp, umbrella, moving }
  update(s) {
    const dt = Math.min(s.dt, 0.05), c = this.c, P = this.P, Q = this.Q;
    this.t += dt;
    const t = this.t;
    this.facing = s.facing; this.lastS = s; this.fpNow = !!s.fp;
    this.handleRequests(s, dt);
    const riding = this.board.active;
    // --- derived motion state
    const hd = s.heading ?? s.facing;
    const turnRate = clamp(wrap(hd - this.prevFacing) / Math.max(dt, 1e-3), -8, 8);
    this.prevFacing = hd;
    this.speedS = damp(this.speedS, s.speed, 10, dt);
    const v = this.speedS;
    const cf = Math.cos(s.facing), sf = Math.sin(s.facing);
    if (s.speed > 0.15) this.mv.set(s.vx * cf - s.vz * sf, s.vx * sf + s.vz * cf).normalize();
    else this.mv.lerp(_v2.set(0, 1), 1 - Math.exp(-3 * dt));
    const air = !s.grounded && s.inWater <= 0;
    this.airT = air ? this.airT + dt : 0;
    const airOn = air && (this.airT > 0.1 || s.vy > 0.5) && !riding;
    // take-off: the moment the feet leave the ground going up
    // (off the foot that is down: the other knee goes up)
    if (air && this.wasGrounded) { const F = this.gait.f; this.airLead = F[0].on !== F[1].on ? (F[0].on ? 1 : 0) : F[0].az > F[1].az ? 0 : 1; this.jumpV = pickWay(JUMP_W, this.jumpV); }
    if (air && this.wasGrounded && s.vy > 1.8) this.takeoffT = 0;
    else if (this.takeoffT >= 0) { this.takeoffT += dt; if (this.takeoffT > 0.4 || !air) this.takeoffT = -1; }
    this.wasGrounded = !air;
    this.airW = damp(this.airW, airOn ? 1 : 0, airOn ? 14 : 22, dt);
    this.wadeW = damp(this.wadeW, s.inWater > 0 ? clamp(s.depth / 0.9, 0.35, 1) : 0, 4, dt);
    this.fpW = s.fp ? 1 : 0;
    const vg = riding ? 0 : v;
    this.locoW = riding ? 0 : damp(this.locoW, sstep(0.04, 0.6, Math.max(vg, s.speed)), s.speed > 0.3 ? 11 : 7, dt);
    // the feet: planted, stepping, the walk and the run (gait.js)
    {
      const T = this.gait, O = this._go || (this._go = { mv: this.mv, stand: (i, q) => this.standAt(i, q) });
      if (riding || s.car || s.seat || (this.emote && POSED.has(this.emote)) || this.rideW > 0) { T.walking = false; T.face = s.facing; T.v0 = s.speed; T.drive = T.brake = T.run = T.runT = T.runK = 0; for (const i of [0, 1]) { this.standAt(i, _ft); T.plant(i, _ft.x, _ft.z, _ft.yaw); T.ankle(T.f[i]); } }
      else {
        O.v = v; O.speed = s.speed; O.want = s.want || 0; O.facing = s.facing; O.vx = s.vx * cf - s.vz * sf; O.vz = s.vx * sf + s.vz * cf; O.weight = this.weightT; O.wade = this.wadeW; O.air = airOn; O.airLead = this.airLead;
        const st = T.steps, wk = T.walking; T.update(dt, O); this.stepCount += T.steps - st; if (wk && !T.walking) this.settle();
      }
      this.cycle = T.cycle; this.contact = T.contact; this.runK = T.runK || 0; this.sprintK = T.sprint;
    }
    const runK = this.runK, spK = this.sprintK;
    // starting and stopping: the lagged speed runs behind the real one, the body leans into
    // the change (forward when setting off, back when pulling up) through a springy lean
    this.vLag = damp(this.vLag, s.speed, 4, dt);
    const leadT = riding || air || this.emote ? 0 : clamp((s.speed - this.vLag) * 0.035, -0.24, 0.14);
    this.accLV += ((leadT - this.accL) * 70 - this.accLV * 12) * dt;
    this.accL += this.accLV * dt;
    // out of breath after sprinting: the chest heaves for a while once she stops
    // (a stimulant keeps her from tiring; other effects leave her short of breath sooner)
    const stam = Math.max(0, 1 + (this.fx ? this.fx.stamina : 0));
    this.tired = clamp(this.tired + (spK > 0.5 ? dt * 0.12 * stam : runK > 0.5 ? dt * 0.04 * stam : -dt * 0.05), 0, 1);
    if (s.landed) {
      this.landW = pickWay(LAND_W, this.landW);
      // what the knees have to take is the speed of the drop: a hop is a nod, two metres a deep squat
      const imp = clamp((-s.landV - 0.6) / 6.6, 0, 1.25);
      this.landK = Math.max(this.landK || 0, clamp((-s.landV - 4) / 3, 0, 1)); this.landV += imp * 3.3 + 0.18 + this.landK * 1.1;
    }
    // landing squash spring (the drop is in metres of hip travel)
    // (after a hard one the legs push up slowly)
    this.landK = Math.max(0, (this.landK || 0) - dt * 1.5); const lk = this.landK;
    this.landV += (-this.land * lerp(100, this.landV < 0 ? 30 : 46, lk) - this.landV * lerp(13, 10, lk)) * dt;
    this.land = clamp(this.land + this.landV * dt, -0.02, 0.42);
    // up and down a kerb or a stair the body follows the feet a moment later: the knee takes the step
    const dyG = s.y - (this.prevY ?? s.y); this.prevY = s.y;
    if (s.grounded && !riding && !air && !s.landed && Math.abs(dyG) < 0.6 && s.inWater <= 0) this.stepY = clamp((this.stepY || 0) - (Math.abs(dyG) > 0.015 ? dyG / SCALE : 0), -0.3, 0.2);
    else if (s.pop && !riding) this.stepY = clamp((this.stepY || 0) - s.pop / SCALE, -0.34, 0.2);
    this.stepY = damp(this.stepY || 0, 0, 5 + Math.min(9, s.speed * 1.6), dt); if (Math.abs(this.stepY) < 1e-4) this.stepY = 0;
    this.slopeS = damp(this.slopeS || 0, !riding && !air ? s.slope || 0 : 0, 6, dt);
    // --- idle bookkeeping: weight shifts, random actions, emotes
    const still = v < 0.25 && !air && !riding;
    this.idleT = still ? this.idleT + dt : 0;
    if (s.moving && this.emote && this.emoteOut === 0) { this.emoteOut = 1e-4; this.emoteFast = true; }
    if (!still && this.action) this.action = null;
    this.weightTimer -= dt;
    if (this.weightTimer < 0) { this.weightT = -this.weightT; this.weightTimer = 5 + Math.random() * 6; if (still && Math.random() < 0.4) this.newStance(); }
    this.weight = damp(this.weight, this.weightT, 2.2, dt);
    if (!still) this.weight = damp(this.weight, 0, 4, dt);
    if (this.action) { this.actionT += dt; if (this.actionT > this.action.dur) this.action = null; }
    this.idle.update(s, dt, still && !this.action);

    // ====== base: idle
    this.poseIdle(P, t);
    // ====== locomotion
    if (this.locoW > 0.001) {
      Q.copy(P); this.poseLoco(Q, vg, v, runK, spK);
      P.blend(Q, this.locoW);
    }
    // ====== wading
    if (this.wadeW > 0.001) { Q.copy(P); this.poseWade(Q, t, v); P.blend(Q, this.wadeW); }
    // ====== air
    if (this.airW > 0.001) { Q.copy(P); this.poseAir(Q, s); P.blend(Q, this.airW); }
    // ====== skateboard
    const B = this.board;
    this.boardW = B.state === 'mount' ? sstep(0, 0.25, B.t) : B.active ? 1 : 0;
    if (this.boardW > 0) { Q.copy(P); B.pose(Q, s, t); P.blend(Q, this.boardW); }
    // (first person draws the same body: the arms hang and swing as they do in third person,
    // out of the view when looking ahead, beside the legs when looking down)
    // ====== idle action
    P.fingers = null; const L0 = this.c.fig.life; L0.shutI = L0.jawI = 0; L0.look[0] = L0.look[1] = 0;
    this.idle.pose(P, s);
    if (this.idle.act) { const w = this.idle.w; if (w > 0.0005) { Q.copy(P); this.idle.poseAct(Q, s); P.blend(Q, w); const e = Math.min(1, w * 1.5); L0.shutI *= e; L0.jawI *= e; } }
    // down to something heavy with a straight back, and up again (jobs/jobs.js)
    if (this.stoop) { const S = this.stoop, k = S.k * (1 - sstep(0.3, 1.0, S.y)); P.hy -= 0.36 * k; P.hz -= 0.17 * k; P.sx += 0.5 * k; P.cx += 0.16 * k; P.nx -= 0.22 * k; if (S.one) { P.hy -= 0.24 * k; P.sx += 0.35 * k; P.cx += 0.24 * k; P.hz -= 0.03 * k; Q.copy(P); armIKRoot(Q, Q.arm[1], 1, 0.08, Math.max(0.03, S.y + 0.03), 0.32, 0.6, -0.7, -0.35, 0.1, 0, 0); P.arm[1].blend(Q.arm[1], sstep(0.1, 0.8, k)); if (!this.items.usesArm(0)) { armIKRoot(Q, Q.arm[0], -1, -0.13, 0.53, 0.27, -0.9, 0.1, -0.5, 0, 0, -0.3, [-0.2, -1, 0.3]); Q.arm[0].g = 0.3; P.arm[0].blend(Q.arm[0], sstep(0.2, 0.9, k)); } } }
    if (this.action) { Q.copy(P); this.poseReach(Q, this.action.y); P.blend(Q, env(this.actionT, this.action.dur, 0.4, 0.5)); }
    // ====== emote
    if (this.emote) {
      this.emoteT += dt; if (this.shifts[this.emote] && this.emoteT > 1) this.shifts[this.emote].update(dt, this.emote === 'chair' ? (v) => this.sitOk(v) : null);
      if (this.emoteOut > 0) this.emoteOut += dt;
      const d = EMOTES[this.emote];
      if (!d.loop && this.emoteT > d.dur) this.emoteOut = Math.max(this.emoteOut, 1e-4);
      const fo = this.emoteFast ? 0.22 : (d.fadeOut || 0.45);
      const w = sstep(0, d.fadeIn || 0.35, this.emoteT) * (1 - sstep(0, fo, this.emoteOut));
      if (this.emoteOut > fo) this.emote = null;
      else {
        Q.copy(P); this.poseEmote(Q, this.emote, this.emoteT);
        if (this.emoteOut > 0 && (this.emote === 'chair' || this.emote === 'sit')) {
          const u = Math.sin(Math.PI * sstep(0, fo, this.emoteOut));
          Q.sx += 0.45 * u; Q.cx += 0.12 * u; Q.nx -= 0.2 * u;
        }
        P.blend(Q, w); this.rideW = this.emote === 'ride' && this.rider && this.rider.c ? w : 0;
      }
    } else this.rideW = 0;
    // ====== umbrella, phone, cigarette; drinks, food, headphones (over a seat or a lean too)
    this.items.pack.pose(P, s, dt);
    this.gear.pose(P, s);
    this.items.pose(P, s);
    this.gripFingers(P);
    // ====== crouching for a standing jump
    if (s.jumpPrep > 0.001) {
      const k = s.jumpPrep;
      P.hy -= 0.11 * k; P.sx += 0.16 * k; P.hrx += 0.12 * k; P.cx += 0.05 * k; P.nx -= 0.1 * k;
      for (const i of [0, 1]) { Q.arm[i].copy(P.arm[i]); armFK(Q.arm[i], i ? 1 : -1, 0.6, 0.14, 0.35, 0.1); P.arm[i].blend(Q.arm[i], 0.75 * k); }
    }
    // ====== ran into somebody
    this.poseHit(P, dt, v);
    // ====== additive: landing, look, lean
    P.hy -= this.land; P.sx += this.land * 2.2; P.cx += this.land * 0.8; P.nx -= this.land * 1.2;
    P.hrx += this.land * 0.6;
    if (this.land > 0) {
      const V = LANDS[this.landW], ld = this.land; P.sx += V.sx * ld; P.sy += V.sy * ld; P.cy += V.sy * ld * 0.6; P.ny -= V.sy * ld * 0.8;
      for (const i of [0, 1]) {
        const q = i === this.airLead ? 1 : 1 - 0.7 * V.one;
        _q1.copy(P.arm[i].up).multiply(qE(_q2, V.x * ld * q, 0, (i ? 1 : -1) * ld * V.z * q));
        P.arm[i].up.copy(_q1);
      }
    }
    // a hard landing: the hands go down in front, towards the ground or onto the knees
    if (this.land > 0.17) { const k = sstep(0.17, 0.34, this.land) * 0.85; for (const i of [0, 1]) { armIKRoot(P, Q.arm[i], i ? 1 : -1, (i ? 1 : -1) * 0.2, 0.42, 0.34, 0.6, -0.6, -0.5, 0, 0, 0.1); P.arm[i].blend(Q.arm[i], k); } }
    if (this.stepY) { P.hy += this.stepY; const d = Math.max(0, -this.stepY); P.sx += d * 0.5; P.hrx += d * 0.35; }
    // uphill the body leans into the slope, downhill it sits back over the heels
    if (Math.abs(this.slopeS) > 0.004) { const a = clamp(this.slopeS, -0.6, 0.6), k = a > 0 ? 0.34 : 0.2; P.hrx += a * k * 0.45; P.sx += a * k * 0.6; P.nx -= a * k * 0.6; P.hy -= Math.abs(a) * 0.045; if (a < 0) P.hz += a * 0.03; }
    // weight transfer when starting and stopping
    if (Math.abs(this.accL) > 1e-4) {
      const a = this.accL;
      P.sx += a * 0.9; P.cx += a * 0.35; P.hrx += a * 0.3; P.hz -= a * 0.05; P.hy -= Math.max(0, -a) * 0.1;
      P.nx -= a * 0.5; P.ex -= a * 0.3;
    }
    // rain, cold and a long run show in how he carries himself
    mood(this.mood, s, this, dt); walkMood(P, this.mood, riding || this.emote ? 0 : 1 - this.airW, runK);
    // breathing hard after a sprint
    if (this.tired > 0.01) { const b = Math.sin(this.t * 5.2) * this.tired * (1 - this.locoW * 0.7); P.cx += b * 0.025; P.sx += b * 0.012 + this.tired * 0.04 * (1 - this.locoW); P.nx -= b * 0.02; }
    // breathing: the chest and the shoulders rise on the (quicker) in-breath and settle on the
    // out-breath; faster and shallower on the move
    this.breathPh = fract(this.breathPh + (lerp(0.25, 0.4, this.locoW) + runK * 0.35) * dt);
    {
      const u = this.breathPh, b = (u < 0.42 ? sstep(0, 0.42, u) : 1 - sstep(0.42, 1, u)) - 0.5, ba = 1 - 0.6 * runK;
      P.cx -= b * 0.026 * ba; P.sx -= b * 0.008 * ba; P.nx += b * 0.012 * ba; P.ex += b * 0.012 * ba;
      P.u0y += b * 0.006 * ba; P.u1y += b * 0.006 * ba; P.u0z -= b * 0.002 * ba; P.u1z -= b * 0.002 * ba;
    }
    // the upper body has weight of its own: it dips forward a touch as each step lands (the
    // hips stop falling, the chest goes on a moment), and lags to the side when the hips
    // move across or she turns
    {
      const h = Math.min(dt, 0.05);
      this.tsV += (clamp(this.hipAy, -30, 30) * 0.32 - this.ts * 170 - this.tsV * 13) * h;
      this.ts = clamp(this.ts + this.tsV * h, -0.08, 0.08);
      const vx = (P.hx - this._hxP) / Math.max(dt, 1e-3), ax = (vx - this._hxV) / Math.max(dt, 1e-3);
      this._hxP = P.hx; this._hxV = vx;
      const lat = clamp(ax, -12, 12) + (air ? 0 : clamp(v * turnRate, -8, 8) * 0.3);
      this.tlV += (lat * 0.6 - this.tl * 150 - this.tlV * 12) * h;
      this.tl = clamp(this.tl + this.tlV * h, -0.08, 0.08);
      const k = riding || this.emote === 'drive' ? 0.5 : this.rideW > 0 ? 0.25 : 1;
      P.sx += this.ts * 0.6 * k; P.cx += this.ts * 0.6 * k; P.nx -= this.ts * 0.3 * k;
      P.u0y -= this.ts * 0.15 * k; P.u1y -= this.ts * 0.15 * k;
      P.sz += this.tl * 0.5 * k; P.cz += this.tl * 0.5 * k; P.nz -= this.tl * 0.5 * k; P.ez -= this.tl * 0.3 * k;
    }
    // the head leads a turn, the chest a little behind it
    if (!riding && !air) { const tl = clamp(turnRate * 0.06, -0.22, 0.22) * (this.emote ? 0 : 1); P.ny += tl; P.ey += tl * 0.6; P.cy += tl * 0.35; }
    // head turns to look where the camera looks (third person)
    const rel = wrap(s.yaw + Math.PI - s.facing);
    const look = !s.fp && Math.abs(rel) < 2.1 && (!this.emote || POSED.has(this.emote)) && !riding && !this.gear.mouthBusy && !this.items.mouthBusy ? clamp(rel, -0.85, 0.85) : 0;
    // (somebody the eye goes to by itself)
    const ey = s.eye && !s.fp && !this.gear.mouthBusy && !this.items.mouthBusy ? s.eye : null;
    this.headYaw = damp(this.headYaw, ey ? look * (1 - ey.k) + ey.rel * ey.k : look * (1 - this.locoW * 0.4), 4, dt);
    this.headPitch = damp(this.headPitch, s.fp ? 0 : clamp(-s.pitch * 0.35, -0.3, 0.35), 4, dt);
    P.ny += this.headYaw * 0.35; P.ey += this.headYaw * 0.55; P.cy += this.headYaw * 0.12;
    P.ex += this.headPitch * (1 - this.wadeW * 0.5);
    // first person: the upper back rounds a touch when looking down (the neck does the rest)
    if (s.fp) { const pc = clamp(-s.pitch, -0.6, 1.0); P.sx += pc * 0.05; P.cx += pc * 0.07; }
    // lean into turns, and with acceleration
    const leanT = air ? 0 : B.riding ? clamp(-turnRate * v * 0.05, -0.4, 0.4) : clamp(-turnRate * v * 0.022, -0.3, 0.3);
    if (B.riding) { P.ny += clamp(turnRate * 0.06, -0.15, 0.15); P.ey += clamp(turnRate * 0.08, -0.2, 0.2); }
    // (on a bicycle: the lean is the bike's, and the hands go back to the grips wherever the
    // shoulders went)
    const rw = this.rideW || 0; if (rw > 0) { this.lean = this.rider.lean; if (rw < 1) Q.arm[0].copy(P.arm[0]), Q.arm[1].copy(P.arm[1]); this.rider.hands(P, rw); if (rw < 1) for (const i of [0, 1]) { Q.arm[i].blend(P.arm[i], rw); P.arm[i].copy(Q.arm[i]); } }
    else this.lean = damp(this.lean, leanT, 6, dt);
    const mv = B.pending; if (mv.x || mv.y) this.soft.shift(mv.x, mv.y);
    if (this.emote === 'drive') this.soft.reset(); else this.soft.update(P, dt, rw > 0 && (s.speed > 0.4 || !s.grounded));
    this.apply(P, s, dt, turnRate);
  }

  // the fingers close round whatever the hands hold
  gripFingers(P) {
    const G = this.gear, I = this.items, B = this.board, U = G.umb, S = G.sm, H = I.held;
    this.full[0] = this.full[1] = 0; const to = (i, g, w) => { if (w > 0.001) { P.arm[i].g += (g - P.arm[i].g) * Math.min(1, w); this.full[i] = Math.max(this.full[i], Math.min(1, w)); } };
    to(1, 0.95, U.anchorW);                                             // the umbrella's handle
    to(0, 0.5, G.phoneVis);                                             // the phone, thumb free
    if (S.state !== 'off' && S.anchor === 'hand') to(0, 0.35, 1);      // a cigarette between two fingers
    if (I.look.on) { const o = I.look.open(I.look.on); to(1, 0.12, 1); if (I.look.on.big) to(0, 0.12, o); }
    const M = I.meal.on; if (M) { if (M.way === 'dine') { to(0, 0.45, M.done || M.first === undefined ? 0 : 1); to(1, M.place === 'hand' ? 0.25 : 0.12, M.done || M.first === undefined ? 0 : 1); } else if (M.held) to(M.h, M.way === 'cup' ? 0.62 : 0.5, 1); }
    if (H && H.vis) to(H.h, H.kind === 'drink' ? 0.72 : 0.5, 1);
    const Lo = I.load; for (const i of [0, 1]) if (Lo.uses(i)) to(i, P.arm[i].g, Lo.w);                // carried for somebody
    const bw = B.anchorA === 'hand' ? 1 - B.anchorW : B.anchorB === 'hand' ? B.anchorW : 0;
    to(1, 0.9, bw);                                                     // the board by its truck
  }

  // board / phone / cigarette requests and who gets the hands
  handleRequests(s, dt) {
    const G = this.gear, B = this.board;
    if (s.boardReq && B.state === 'off' && !B.want && this.items.load.both) { this.note('Not with this in your hands.'); s.boardReq = false; }
    if (s.boardReq) {
      if (B.state === 'off') B.want = !B.want;
      else if (B.state === 'ride') B.want = false;
    }
    if (B.want || B.active) {
      G.stopPhone(true);
      if (G.smoking) G.stopSmoke(s, 'flick');
      this.pendingPhone = this.pendingSmoke = false; this.pendingSmokeKind = null;
      if (this.emote && this.emoteOut === 0) { this.emoteOut = 1e-4; this.emoteFast = true; }
      this.action = null;
    } else {
      const I = this.items;
      if (s.phoneReq) {
        if (G.ph.state === 'on') G.stopPhone();
        else if (I.usesArm(0)) this.note('Your hands are full.');
        else { if (G.smoking) G.stopSmoke(s); this.pendingPhone = true; this.pendingSmoke = false; }
      }
      if (s.smokeReq) {
        if (G.smoking && G.sm.state !== 'flick' && G.sm.state !== 'drop') G.stopSmoke(s);
        else if (!G.smoking) {
          if (I.usesArm(0)) this.note('Your hands are full.');
          else if (s.where === 'indoor' || s.where === 'transit') this.note(s.where === 'transit' ? 'No smoking on board.' : 'No smoking in here.');
          else { if (G.phoneOn) G.stopPhone(); this.pendingSmoke = true; this.pendingSmokeKind = null; this.pendingPhone = false; }
        }
      }
      if ((this.pendingPhone || this.pendingSmoke) && this.emote && this.emoteOut === 0) { this.emoteOut = 1e-4; }
      if (this.pendingPhone && !G.smoking && !this.emote) { G.startPhone(); this.pendingPhone = false; }
      if (this.pendingSmoke && !G.phoneOn && !this.emote) {
        G.startSmoke(this.pendingSmokeKind);
        if (this.pendingSmokeKind) this.items.sub.consume(this.pendingSmokeKind);
        this.pendingSmoke = false; this.pendingSmokeKind = null; this.action = null;
      }
    }
    if (s.itemReq) this.note(this.items.tryStart(s.itemReq, s));
    if (s.speed > 3.6 || s.inWater > 0 || !s.grounded && s.vy < -4.6) {
      G.stopPhone(true);
      if (G.smoking) G.stopSmoke(s, 'flick');
    }
    if ((G.smoking || G.phoneOn) && this.action) this.action = null;
    const I = this.items;
    // the board needs both hands: whatever is held goes in the bag first
    if (B.want && B.state === 'off' && (I.held || I.look.on || (I.meal.on && I.meal.on.place === 'hand')) && !I.busy) I.tryStart('bag', s);
    if (I.held || I.busy || I.meal.on || I.look.on) this.action = null;
    const canStart = !G.umbBusy && !G.smoking && !G.phoneOn && s.grounded && s.inWater <= 0 && !this.emote && !I.held && !I.busy && !I.look.on && !(I.meal.on && I.meal.on.place === 'hand');
    B.update(s, dt, canStart);
    G.umb.want = !!s.umbrella && !B.want && !B.active && !I.usesArm(1);
    G.update(s, dt);
    I.update(s, dt);
  }

  // ---------------------------------------------------------------- standing
  // a new way of standing: feet close or apart, one a little ahead, turned out more or less. ahead:
  // the foot that is in front already
  newStance(ahead = Math.random() < 0.5 ? 0 : 1, apart = Math.random()) {
    const S = this.stance, r = Math.random, w = 0.092 + 0.038 * apart, o = 1 - ahead;
    S.x[ahead] = w + 0.012 * r(); S.x[o] = w; S.z[ahead] = 0.02 + 0.075 * r(); S.z[o] = -0.03 * r(); S.w[ahead] = 0.1 + 0.24 * r(); S.w[o] = 0.04 + 0.12 * r();
  }
  standAt(i, q) { const S = this.stance; q.x = (i ? 1 : -1) * S.x[i]; q.z = S.z[i]; q.yaw = (i ? 1 : -1) * S.w[i]; q.p = 0; q.y = 0; }
  // coming to rest: whichever foot is ahead stays ahead, and the weight ends up on it or behind it
  settle() { const F = this.gait.f, a = F[0].az > F[1].az ? 0 : 1; this.newStance(a); this.weightT = (a ? 1 : -1) * (Math.random() < 0.6 ? 1 : -1); this.weightTimer = 3 + Math.random() * 5; }

  // ---------------------------------------------------------------- layers
  poseIdle(P, t) {
    const w = this.weight, br = Math.sin(t * 1.55);
    const a = 1 - this.locoW;
    // contrapposto: hips shift over the standing leg and drop on the free side
    P.hx = 0.032 * w + wob(t * 0.4, 1) * 0.006; P.hy = -0.012 + br * 0.002; P.hz = wob(t * 0.3, 2) * 0.006;
    P.hrx = 0.02; P.hry = 0.07 * w + wob(t * 0.25, 3) * 0.03; P.hrz = 0.055 * w;
    // the trunk never quite holds still: a slow sway and twist on top of the weight shift
    // (the breathing is added later, in every pose)
    P.sx = 0.01 + wob(t * 0.3, 4) * 0.014; P.sy = -0.04 * w + wob(t * 0.19, 12) * 0.022; P.sz = -0.032 * w + wob(t * 0.35, 5) * 0.018;
    P.cx = wob(t * 0.23, 14) * 0.007; P.cy = -0.03 * w + wob(t * 0.21, 15) * 0.015; P.cz = -0.02 * w + wob(t * 0.27, 13) * 0.01;
    // the shoulders: the one over the standing leg sits lower, and both drift a little
    P.u0y = 0.004 * w + wob(t * 0.17, 30) * 0.003; P.u1y = -0.004 * w + wob(t * 0.17, 31) * 0.003;
    P.u0z = wob(t * 0.13, 32) * 0.004; P.u1z = wob(t * 0.13, 33) * 0.004;
    P.nx = 0.02; P.ny = wob(t * 0.31, 6) * 0.08 * a; P.nz = 0.02 * w;
    P.ex = 0.04 + wob(t * 0.27, 7) * 0.05 * a; P.ey = wob(t * 0.22, 8) * 0.12 * a; P.ez = -0.04 * w + wob(t * 0.2, 9) * 0.03;
    // the feet are where they were put down (gait.js)
    for (const i of [0, 1]) { const f = this.gait.f[i]; P.foot(i, f.ax, f.ay, f.az, f.p, f.yaw, f.c); }
    { const q = this.gait.shift; P.hx += 0.03 * q; P.hrz += 0.03 * q; P.hy -= 0.012 * Math.abs(q); }
    P.k0 = 0.12; P.k1 = 0.12;
    // relaxed arms that breathe a little
    for (const i of [0, 1]) {
      const sd = i ? 1 : -1, side = sd * w;
      armFK(P.arm[i], sd, -0.05 + wob(t * 0.3, 10 + i) * 0.03, 0.1 + br * 0.012 + Math.max(0, side) * 0.04, 0.24 + 0.06 * Math.max(0, -side), -0.3, -0.12, 0.04);
      P.arm[i].g = 0.27 + wob(t * 0.23, 20 + i) * 0.08;
    }
    P.phone = 0; P.flash = 0;
  }

  poseLoco(P, vg, v, runK, spK) {
    const fp = this.fpNow, T = this.gait, V = T.vary, j = T.jog, d = T.drive * (fp ? 0.4 : 1), b = T.brake * (fp ? 0.6 : 1), R = (x, y, z) => lerp(lerp(y, x, j), z, spK), beta = T.beta;
    for (const i of [0, 1]) P['k' + i] = lerp(0.12, 0.05, runK);
    const ph = this.cycle * TAU, amp = clamp(vg / 1.4, 0, 1);
    // pelvis: rotation with the stride, drop on the swing side, sway over the stance foot
    P.hx = -Math.sin(ph) * lerp(0.024 * V.sway, 0.01, runK) * amp;
    const bounce = Math.cos(2 * TAU * (this.cycle - (beta * 0.5 + 0.25))); // peaks mid-flight
    // walking: the hips ride on the standing leg. Its knee is almost straight as the heel
    // lands, gives a little while it takes the weight, straightens again as the body passes
    // over it, and only folds once the other foot is down; that alone makes the rise and
    // fall of a walk. Averaged over a short window so the change of legs stays smooth.
    let hyW = 0.004;
    if (runK < 0.98) {
      let H = 0;
      for (let k = -3; k <= 3; k++) {
        const u = Math.min(1, fract((this.cycle + k * 0.022) * 2) * 0.5 / beta), p = pitchAt(u, T.pA, T.pB), c = Math.cos(p), sn = Math.sin(p);      // the leg that landed last
        const y = p < 0 ? ANKLE * c - HEEL * sn : ANKLE * c + BALL * sn, z = T.range * (0.5 - u) + T.off + (p < 0 ? -HEEL + ANKLE * sn + HEEL * c : BALL + ANKLE * sn - BALL * c);
        const kn = 0.1 + 0.21 * Math.exp(-(((u - 0.2) / 0.13) ** 2)) + 0.05 * sstep(0.7, 0.86, u), d2 = THIGH * THIGH + SHIN * SHIN + 2 * THIGH * SHIN * Math.cos(kn);
        H += y + Math.sqrt(Math.max(0.1, d2 - z * z));
      }
      hyW = lerp(0.004, H / 7 - LEG_J[0].y - HIP_Y, amp);
    }
    P.hy = lerp(hyW - 0.015 * d, R(-0.022, -0.028, -0.042) + bounce * R(0.034, 0.046, 0.042) * (1 - 0.35 * d - 0.3 * b), runK) - 0.045 * d * runK - 0.085 * b;
    P.hz = 0.03 * d - 0.05 * b;
    P.hrx = lerp(0.03, R(0.06, 0.1, 0.18), runK) + d * lerp(0.07, 0.17, runK) - 0.13 * b;
    P.hry = Math.cos(ph) * lerp(0.11, R(0.12, 0.16, 0.2), runK) * amp;
    P.hrz = -Math.sin(ph * 2) * lerp(0.06, 0.035, runK) * amp * (1 + this.wadeW);
    // the spine counter-twists so the shoulders swing against the hips, a beat behind them
    // and more as she runs (the arms drive the chest round); the shoulder line rocks a little
    // against the pelvis's drop. Getting up to speed the whole trunk lies ahead of the feet;
    // pulling up it stays behind them
    const lean = lerp(0.02, R(0.08, 0.14, 0.22) * (fp ? 0.6 : 1), runK) + this.wadeW * 0.12 + d * lerp(0.07, 0.2, runK) - 0.15 * b;
    const tw = Math.cos(ph - 0.3) * lerp(0.075, R(0.11, 0.15, 0.2), runK) * amp;
    P.sx = lean + Math.cos(ph * 2) * 0.015 * amp; P.sy = -P.hry * 0.6 - tw * 0.35; P.sz = -P.hrz * 0.75;
    P.cx = lean * 0.4; P.cy = -P.hry * 0.7 - tw * 0.65; P.cz = -P.hrz * 0.5 + Math.sin(ph * 2 - 0.5) * 0.012 * amp;
    // head stays level and looks ahead (pushing off, a little down at the road)
    const hu = 1 - 0.3 * d;
    P.nx = -(P.hrx + P.sx + P.cx) * 0.45 * hu; P.ny = -(P.hry + P.sy + P.cy) * 0.5; P.nz = -(P.hrz + P.sz + P.cz) * 0.5;
    P.ex = -(P.hrx + P.sx + P.cx) * 0.4 * hu + Math.cos(ph * 2) * 0.02 * amp; P.ey = P.ny; P.ez = P.nz;
    // arms swing against the legs from the shoulder; the forearm and the hand trail behind
    // the upper arm (the elbow folds most just after the arm passes forward, the wrist flops
    // after that), the forward swing crosses a little towards the middle of the body, and
    // the fingers close into loose fists as she runs
    const sw = lerp(0.33 * V.arms, R(0.44, 0.62, 0.84), runK) * amp + 0.2 * d * runK;
    for (const i of [0, 1]) {
      const sd = i ? 1 : -1, o = i ? Math.PI : 0;
      const a = Math.cos(ph - 0.35 + o);              // + = arm back
      const al = Math.cos(ph - 0.9 + o);              // the forearm, lagging
      const fwd = Math.max(0, -a), back = Math.max(0, a), fwdL = Math.max(0, -al), backL = Math.max(0, al), own = 1 + sd * V.bias * (1 - runK);
      const x = lerp(-0.02, R(0.1, 0.06, 0.0) - (fp ? 0.3 : 0), runK) + a * sw * own - 0.1 * b;
      const elbow = lerp(0.2 + (fwdL * 0.42 - backL * 0.05) * amp + 0.25 * d, R(1.5, 1.6, 1.62) + fwdL * R(0.22, 0.4, 0.5) - back * R(0.15, 0.25, 0.42) + 0.12 * d - 0.45 * b, runK);
      const fk = fwd * fwd * (3 - 2 * fwd), z = lerp(0.1 + (0.055 + backL * 0.03 - fk * 0.07) * amp, 0.25 - fk * 0.09, runK) + 0.24 * b;      // (past the hip beside it, not through it; in front of the body the hands come in)
      const hx = lerp(-0.08 + 0.13 * Math.sin(ph - 1.4 + o) * amp, 0.05 - 0.1 * fwdL, runK);
      armFK(P.arm[i], sd, x, z, elbow, lerp(-0.35 - 0.2 * fwd, 0.05, runK), hx, 0.04, lerp(-0.12 * fwd * amp, 0.03 - 0.48 * fk, runK));
      // the shoulder goes with its arm: forward as it swings forward, back behind it, and
      // up a touch as a running arm drives forward
      P['u' + i + 'z'] = -a * lerp(0.011, 0.022, runK) * amp;
      P['u' + i + 'y'] = (fwd * lerp(0.003, 0.009, runK) - Math.max(0, a) * 0.002) * amp;
      P.arm[i].g = lerp(0.36 + 0.1 * fwdL * amp, R(0.84, 0.98, 0.95) + 0.08 * d - 0.4 * b, runK);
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
    const up = clamp(s.vy / 3.2, -1, 1), t = this.t, at = this.airT, fall = sstep(0.45, 0.9, at) * sstep(-4.6, -8, s.vy);
    // rising: one knee up; at the top of a jump the knees tuck; falling: legs reach down for
    // the landing; long falls: flail
    const k = sstep(0.3, -0.6, up);
    // the push-off: legs straight under the body, toes pointed, for a moment after take-off
    const ext = this.takeoffT >= 0 ? 1 - sstep(0.04, 0.2, this.takeoffT) : 0;
    const J = JUMPS[this.jumpV], tuck = J.tuck * (1 - ext) * Math.max(0, 1 - Math.abs(s.vy) / 2.4) * sstep(0.1, 0.28, at) * (1 - fall);
    const fl = Math.sin(t * 9), fl2 = Math.cos(t * 9);
    P.hx = 0; P.hz = 0; P.hy = 0.05 + ext * 0.03 - tuck * 0.03;
    P.hrx = lerp(0.12, 0, k) + tuck * 0.1; P.hry = 0; P.hrz = 0;
    P.sx = lerp(-0.06, 0.04, k) + fall * 0.1 + tuck * 0.12 - ext * 0.05; P.sy = J.tw * (1 - fall); P.sz = fall * fl * 0.08;
    P.cx = lerp(-0.05, 0, k) + tuck * 0.05; P.cy = J.tw * 1.3 * (1 - fall); P.cz = 0;
    P.nx = 0.06 - tuck * 0.08; P.ny = 0; P.nz = 0; P.ex = lerp(-0.05, 0.12, k) + fall * 0.1; P.ey = 0; P.ez = 0;
    let y0 = lerp(0.42, 0.2, k) + fall * fl * 0.12, z0 = lerp(0.22, 0.1, k) + fall * fl2 * 0.12, p0 = lerp(0.25, -0.1, k);
    let y1 = lerp(0.25, 0.18, k) - fall * fl * 0.12, z1 = lerp(-0.14, 0.02, k) - fall * fl2 * 0.12, p1 = lerp(0.5, 0.1, k);
    if (ext > 0) { y0 = lerp(y0, 0.03, ext); z0 = lerp(z0, -0.02, ext); p0 = lerp(p0, 0.75, ext); y1 = lerp(y1, 0.05, ext); z1 = lerp(z1, -0.08, ext); p1 = lerp(p1, 0.8, ext); }
    if (tuck > 0) { y0 += 0.12 * tuck; z0 += 0.05 * tuck; y1 += 0.2 * tuck; z1 += 0.12 * tuck; }
    const L = this.airLead, ls = L ? 1 : -1;
    P.foot(L, ls * 0.1, y0, z0, p0, ls * 0.06, 0);
    P.foot(1 - L, -ls * 0.11, y1, z1, p1, -ls * 0.06, 0);
    P.k0 = 0.15; P.k1 = 0.15;
    for (const i of [0, 1]) {
      const sd = i ? 1 : -1, f = fall * (i ? fl : -fl);
      // arms swing up with the push-off, out to the sides on the way down
      const ax = lerp(lerp(lerp(i !== L ? -0.65 : 0.25, -1.15, J.both), lerp(-0.35, -0.6, J.both), k), -0.95, ext * 0.8) + f * 1.2;
      armFK(P.arm[i], sd, ax, lerp(0.36, 0.74, k) + J.wide * (1 - ext) + fall * 0.3 - ext * 0.2, lerp(0.7, 0.35, k) + tuck * 0.25, 0.2, -0.1);
    }
  }


  // the right hand goes to a thing in front of him: down to a box, up to a switch
  poseReach(P, y) {
    const low = 1 - sstep(0.35, 1.0, y), hi = sstep(1.35, 1.55, y), v = this.action.v || 0;
    // (the other hand on the thigh to go down; on the toes to a high one)
    if (v === 1 && low > 0.1 && !this.items.usesArm(0)) { armIKRoot(P, this.items.arm0, -1, -0.17, 0.72 - 0.1 * low, 0.16 + 0.05 * low, 1, 0, -0.5, 0, 0, -0.3, [-0.2, -1, 0.3]); this.items.arm0.g = 0.25; P.arm[0].blend(this.items.arm0, sstep(0.1, 0.5, low)); }
    if (v === 2) { P.sy += 0.12; P.cy += 0.1; P.hx -= 0.02; P.sz -= 0.06 * low; }
    if (hi > 0) { P.hy += 0.035 * hi; for (const f of ['f0', 'f1']) { P[f + 'y'] += 0.04 * hi; P[f + 'p'] += 0.4 * hi; } }
    P.sx += 0.1 + 0.62 * low; P.cx += 0.06 + 0.24 * low; P.cy += 0.14; P.nx += 0.16 - 0.1 * low; P.ex += 0.1; P.hy -= 0.09 * low; P.hz -= 0.07 * low;
    armIKRoot(P, P.arm[1], 1, 0.12, Math.max(0.42, y), 0.46, 0.5, -0.8, -0.35, 0.1, 0, 0);
  }

  // ---------------------------------------------------------------- emotes
  poseEmote(P, name, t) {
    if (name === 'wave') {
      const w = Math.sin(t * 9) * sstep(0.3, 0.6, t);
      armIK(P.arm[0], -1, 0.36 + w * 0.06, 0.31 - Math.abs(w) * 0.015, 0.14, 1, -1.5, 0, 0, 0.0, 0.3 * w, [0, 0.1, 1]);
      P.arm[0].g = -0.25;   // an open hand
      P.ez -= 0.1; P.ny -= 0.05; P.cz -= 0.04; P.hx -= 0.01;
    } else if (name === 'pay' || name === 'card' || name === 'take') {
      // at a till: the card held to the reader, then the paper bag taken with both hands and
      // put away over the shoulder
      // ('card' is the first half of it, 'take' the second)
      if (name === 'take') t += 2.15; const a = name === 'take' ? 0 : sstep(0.15, 0.7, t) * (1 - sstep(1.35, 1.8, t)), b = name === 'card' ? 0 : sstep(2.2, 2.75, t) * (1 - sstep(3.0, 3.5, t)), d = name === 'card' ? 0 : sstep(3.1, 3.75, t) * (1 - sstep(4.0, 4.4, t));
      const Q = this._pq || (this._pq = new Pose());
      if (a > 0.001) { Q.copy(P); armIKRoot(Q, Q.arm[1], 1, 0.13, 1.17 - 0.03 * sstep(0.75, 0.95, t) * (1 - sstep(1.15, 1.3, t)), 0.4, 0.9, -1, -0.4, 0, 0.15, 0, [0, -1, 0.1]); P.arm[1].blend(Q.arm[1], a); P.arm[1].g = lerp(P.arm[1].g, 0.6, a); }
      if (b > 0.001) { Q.copy(P); for (const i of [0, 1]) { const sd = i ? 1 : -1; armIKRoot(Q, Q.arm[i], sd, 0.07, 1.3, 0.38, 1, -0.8, -0.2, 0, 0, 0, [-0.7, 0.2, 0.3]); P.arm[i].blend(Q.arm[i], b); P.arm[i].g = lerp(P.arm[i].g, 0.7, b); } }
      if (d > 0.001) { Q.copy(P); armIK(Q.arm[1], 1, 0.2, 0.12, -0.12, 1, 0.1, -0.6, 0, 0, 0, [-1, 0, 0]); P.arm[1].blend(Q.arm[1], d); P.arm[1].g = lerp(P.arm[1].g, 0.7, d); }
      P.sx += 0.05 * a + 0.06 * b; P.cx += 0.03 * a + 0.03 * b; P.cy += 0.1 * a - 0.16 * d; P.nx += 0.1 * (a + b); P.ex += 0.12 * a + 0.1 * b; P.ey += -0.1 * a - 0.35 * d;
    } else if (name === 'dress') {
      // a piece just put on: both hands tug it straight, a look down at it, a small turn
      const a = sstep(0, 0.35, t), u = 0.5 + 0.5 * Math.sin(t * 7.5), k = 1 - sstep(1.0, 1.5, t);
      for (const i of [0, 1]) { const sd = i ? 1 : -1; armIKRoot(P, P.arm[i], sd, 0.13 + 0.02 * u, 1.08 + 0.1 * (1 - a) + 0.05 * u * k, 0.15, 1, -0.2, -0.7, 0, 0.1, 0, [-0.7, 0, -0.7]); P.arm[i].g = 0.75; }
      P.sx += 0.05 * a; P.cx += 0.05 * a; P.nx += 0.2 * a * k; P.ex += 0.28 * a * k; P.cy += 0.1 * Math.sin(t * 3.4) * a; P.hry += 0.06 * Math.sin(t * 3.4) * a;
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
          P.arm[i].g = 1;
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
          P.arm[i].g = -0.1;
        }
      }
    } else if (name === 'sit') {
      // sit down on the ground, knees up, forearms resting on the knees
      const d = sstep(0, 0.9, t), lk = Math.sin(t * 0.4);
      P.hx = 0; P.hz = lerp(0, -0.12, d); P.hy = lerp(P.hy, -0.76, d);
      P.hrx = lerp(P.hrx, -0.35, d); P.hry = 0; P.hrz = 0;
      P.sx = lerp(P.sx, 0.42, d); P.sy = 0; P.sz = 0; P.cx = lerp(P.cx, 0.22, d) + Math.sin(this.t * 1.5) * 0.01; P.cz = 0;
      P.nx = lerp(P.nx, -0.15, d); P.ex = lerp(P.ex, -0.12, d) + Math.sin(t * 0.3) * 0.05; P.ny = lk * 0.25; P.ey = lk * 0.3;
      this.shifts.sit.pose(P, (Q, v) => ground(Q, v, d, this));
    } else if (name === 'chair') {
      // sitting on a chair, a stool or a sofa of seat height seatH: thighs on the seat, feet
      // on the floor (or on the stool's rail), hands resting on the thighs
      // (the seat's height and depth are world sizes: in model units they are a little larger)
      const h = (this.seatH || 0.45) / SCALE, d = sstep(0, 0.7, t), br = Math.sin(this.t * 1.4) * 0.008;
      const hipY = h + 0.09, fy = Math.max(ANKLE, h - 0.42 + ANKLE);
      P.hx = 0; P.hz = lerp(P.hz, -0.2 / SCALE, d); P.hy = lerp(P.hy, hipY - HIP_Y, d);
      P.hrx = lerp(P.hrx, -0.12, d); P.hry = 0; P.hrz = 0;
      P.sx = lerp(P.sx, 0.1, d) + br; P.sy = 0; P.sz = 0; P.cx = lerp(P.cx, 0.04, d); P.cz = 0;
      const lk = Math.sin(t * 0.35);
      P.nx = lerp(P.nx, 0.02, d); P.ex = lerp(P.ex, 0.02, d); P.ny = lk * 0.3; P.ey = lk * 0.25;
      P.foot(0, -0.13, lerp(ANKLE, fy, d), lerp(0, 0.16, d), 0, -0.12, 1 - d);
      P.foot(1, 0.13, lerp(ANKLE, fy, d), lerp(0, 0.2, d), 0, 0.12, 1 - d);
      P.k0 = P.k1 = 0.25;
      this.shifts.chair.pose(P, (Q, v) => chair(Q, v, hipY, lerp(ANKLE, fy, d), d, this));
    } else if (name === 'ride') {
      if (this.rider) this.rider.pose(P, t);
    } else if (name === 'drive') {
      // at the wheel: a low seat, the legs forward to the pedals, both hands on the rim at ten
      // to two, turning with it (driveAt: seat height, the wheel's centre from the feet point,
      // its lean, radius and turn)
      const D0 = this.driveAt || { h: 0.25, wy: 0.72, wz: 0.18, tilt: 0.42, R: 0.18, steer: 0 };
      const D = this._drv || (this._drv = {});
      D.h = D0.h / SCALE; D.wy = D0.wy / SCALE; D.wz = D0.wz / SCALE; D.R = D0.R / SCALE; D.tilt = D0.tilt; D.steer = D0.steer;
      const d = sstep(0, 0.45, t), hipY = D.h + 0.09;
      P.hx = 0; P.hz = lerp(P.hz, -0.37 / SCALE, d); P.hy = lerp(P.hy, hipY - HIP_Y, d);
      P.hrx = lerp(P.hrx, -0.2, d); P.hry = 0; P.hrz = 0;
      P.sx = lerp(P.sx, -0.06, d); P.sy = 0; P.sz = 0; P.cx = lerp(P.cx, 0.02, d); P.cz = 0; P.cy = 0;
      P.nx = lerp(P.nx, 0.06, d); P.ex = lerp(P.ex, 0.04, d); P.ny = 0; P.ey = clamp(-D.steer * 0.25, -0.3, 0.3);
      P.foot(0, -0.17, lerp(ANKLE, ANKLE + 0.04, d), lerp(0, 0.06, d), -0.35 * d, -0.08, 1 - d);
      P.foot(1, 0.15, lerp(ANKLE, ANKLE + 0.04, d), lerp(0, 0.1, d), -0.35 * d, 0.08, 1 - d);
      P.k0 = P.k1 = 0.3;
      const ct = Math.cos(D.tilt), st = Math.sin(D.tilt);
      for (const i of [0, 1]) {
        const sd = i ? 1 : -1, a = (sd > 0 ? 0.42 : Math.PI - 0.42) - D.steer;
        const ca = Math.cos(a) * D.R, sa = Math.sin(a) * D.R;
        armIKRoot(P, P.arm[i], sd, ca, D.wy + sa * ct, D.wz - sa * st, 1, -0.7, -0.2, 0, 0, 0, [-0.6, 0.1, 0.8]);
        P.arm[i].g = 0.95;   // round the rim
      }
    } else if (name === 'selfie') {
      const k = Math.floor((t - 0.6) / 1.7), u = fract((t - 0.6) / 1.7), pose = t < 0.6 ? 0 : k % 3;
      this.flashT = u > 0.55 && u < 0.62 && t > 0.6 ? 1 : 0;
      const tilt = [0.16, -0.12, 0.08][pose];
      const G = this.gear, tm = G.phoneTiming(t, this.emoteOut > 0 ? this.emoteOut : -1);
      G.phoneBlend(P, tm.k, (Q) => armIK(Q.arm[0], -1, 0.24, 0.42, 0.34, 1, -0.5, -0.2, 0, 0.0, 0, [-0.6, -0.1, -0.8]));
      if (!this.emoteFast) G.phoneVis = Math.max(G.phoneVis, tm.vis);
      P.ez += tilt; P.ey -= 0.25; P.ny -= 0.08; P.ex -= 0.06; P.cz -= 0.04;
      P.hx += [0.03, -0.03, 0.04][pose]; P.hrz += [0.06, -0.06, 0.07][pose];
      if (pose === 1) { armIK(P.arm[1], 1, 0.05, 0.27, 0.2, 1, -1.2, -0.3, 0, 0, 0.3, [-0.3, 0.5, -0.8]); P.arm[1].g = 0.55; } // hand under the chin
      else if (pose === 2) { armIKRoot(P, P.arm[1], 1, 0.2, 0.98, 0.02, 1, -0.2, -0.6, 0, 0, 0.5, [-1, 0, 0]); P.arm[1].g = 0.1; } // hand on hip
      P.flash = tm.k > 0.9 ? this.flashT : 0;
    } else if (name === 'lean') {
      this.shifts.lean.pose(P, (Q, v) => this.poseLean(Q, t, v));
    } else if (name === 'rail') {
      this.shifts.rail.pose(P, (Q, v) => this.poseRail(Q, t, v));
    } else if (name === 'stretch') {
      this.idle.stretch(P, t * 0.9, 4.2);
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
      const G = this.gear, tm = G.phoneTiming(t - 0.5, this.emoteOut > 0 ? this.emoteOut : -1);
      G.phoneBlend(P, tm.k, (Q) => armIKRoot(Q, Q.arm[0], -1, -0.05, 0.55 + sc, 0.3, 1, -0.3, -0.4, 0, -0.1, 0.1, [0.1, 1, -0.4]));
      if (!this.emoteFast) G.phoneVis = Math.max(G.phoneVis, tm.vis);
      armIKRoot(P, P.arm[1], 1, 0.15, 0.47, 0.27, 1, 0, -0.5, 0, 0, -0.3, [-0.3, -1, 0]); P.arm[1].g = 0.4;
    }
  }

  // knocked: 'nudge' (a shoulder), 'trip' (a stumble that goes on), 'front' (onto hands and knees
  // and up again: npc/falls.js); returns the state { kind, t, T }
  knock(kind, T) { if (this.hit && FALL_T[this.hit.kind]) return this.hit; this.hit = { kind, t: 0, T: T || FALL_T[kind] * 0.92, sd: Math.random() < 0.5 ? -1 : 1 }; if (FALL_T[kind]) { this.action = null; if (this.emote) { this.emoteOut = 1e-4; this.emoteFast = true; } } return this.hit; }
  poseHit(P, dt, v) {
    const H = this.hit; if (!H) return; H.t += dt; const t = H.t, T = H.T, Q = this.Q; if (t >= T) { this.hit = null; return; }
    if (FALL_T[H.kind]) {
      const f = FALL_T[H.kind] / T, R = fallAt(H.kind, t * f), w = sstep(0, 0.09, t) * (1 - sstep(T - 0.35, T, t)); Q.copy(P);
      Q.hx = 0; Q.hy = -R[0] * (HIP_Y - 0.165); Q.hz = R[1]; Q.hrx = R[2]; Q.hry = 0; Q.hrz = 0; Q.sx = R[3]; Q.sy = R[7] * 0.5; Q.sz = 0; Q.cx = R[4]; Q.cy = R[7] * 0.5; Q.cz = 0; Q.nx = R[5]; Q.ny = 0; Q.nz = 0; Q.ex = R[6]; Q.ey = 0; Q.ez = 0;
      for (const i of [0, 1]) { const q = 8 + i * 4, h = 16 + i * 3, sd = i ? 1 : -1, g = R[23]; Q.foot(i, R[q], R[q + 1], R[q + 2], R[q + 3], sd * 0.16, R[q + 1] < 0.12 ? 1 : 0); if (R[22] > 0.02) { this.items.arm0.copy(Q.arm[i]); armIKRoot(Q, Q.arm[i], sd, R[h], R[h + 1] + 0.01, R[h + 2], 1, -0.3, -0.5, 0, -1.05 * g, 0, [-0.4 * (1 - g), -1, 0.1]); this.items.arm1.copy(Q.arm[i]); Q.arm[i].copy(this.items.arm0).blend(this.items.arm1, Math.min(1, R[22])); Q.arm[i].g = lerp(0.3, 0.05, g); } }
      P.blend(Q, w); return;
    }
    // (the legs go on: the trunk is thrown forward and round, the arms come out)
    const k = H.kind === 'trip' ? 1 : 0.45, ln = sstep(0, 0.1, t) * (1 - sstep(0.18, T, t)), sd = H.sd; void v;
    P.hy -= 0.05 * ln * k; P.hrx += 0.1 * ln * k; P.sx += 0.34 * ln * k; P.cx += 0.1 * ln * k; P.sy += sd * 0.22 * ln; P.cy += sd * 0.25 * ln; P.sz += sd * 0.08 * ln * k; P.nx -= 0.12 * ln * k; P.ex -= 0.16 * ln * k; P.ey -= sd * 0.25 * ln;
    for (const i of [0, 1]) { if (this.items.usesArm(i) || this.items.gearArm(i)) continue; const s1 = i ? 1 : -1, q = t * 10 + i * 2.4; Q.arm[i].copy(P.arm[i]); armFK(Q.arm[i], s1, -0.6 + 0.5 * Math.sin(q) * k, 0.55 + 0.25 * Math.cos(q) * k, 0.6, 0.2, -0.05, 0.1); P.arm[i].blend(Q.arm[i], Math.min(1, ln * (k > 0.9 ? 1 : 0.55))); }
  }

  // back against a wall (it is behind the root, the backpack touching it): feet out in front,
  // the weight on the wall; arms crossed, hands in pockets, or one foot up against the wall
  poseLean(P, t, v) {
    const d = sstep(0, 0.6, t), br = Math.sin(this.t * 1.4) * 0.006, lk = Math.sin(t * 0.3);
    // the root stands 0.33 m (world) off the wall: back to it in model units
    const wb = (0.33 / SCALE - 0.33) * d;
    P.hx = 0.01; P.hz = lerp(P.hz, 0.02, d) - wb; P.hy = lerp(P.hy, -0.035, d);
    P.hrx = lerp(P.hrx, -0.06, d); P.hry = lerp(P.hry, 0.06, d); P.hrz = lerp(P.hrz, 0.02, d);
    P.sx = lerp(P.sx, -0.1, d) + br; P.sy = -0.03; P.sz = 0; P.cx = lerp(P.cx, -0.03, d); P.cy = 0; P.cz = 0;
    P.nx = lerp(P.nx, 0.12, d); P.ex = lerp(P.ex, 0.05, d) + lk * 0.04; P.ny = lk * 0.3; P.ey = lk * 0.28;
    P.foot(0, -0.12, ANKLE, lerp(0, 0.16, d) - wb, 0, -0.2, 1);
    if (v === 2 || v === 3) {
      // one sole flat against the wall, knee forward
      const u = sstep(0.3, 0.9, t);
      P.foot(1, 0.08, lerp(ANKLE, 0.36, u), lerp(0, -0.17, u) - wb, lerp(0, -1.1, u), 0.25, 1 - u);
    } else P.foot(1, 0.13, ANKLE, lerp(0, 0.24, d) - wb, 0, 0.28, 1);
    P.k0 = P.k1 = 0.25;
    // the arms: folded, both hands in the pockets, one in a pocket and the other hanging
    for (const i of [0, 1]) { if (v === 1 || v === 3 || (v === 4 && i)) this.idle.arm(P, i, 'pockets', 1, 0); else if (v !== 4) this.idle.arm(P, i, 'cross', v ? 0 : 1, 0); else { armFK(P.arm[i], -1, 0.02 + br, 0.1, 0.2, -0.3, -0.1, 0.05); P.arm[i].g = 0.35; } }
    if (v === 4) { P.hx -= 0.02 * d; P.hrz -= 0.04 * d; P.sz += 0.04 * d; }
  }
  // forearms on a railing in front (top railH above the feet, its axis railD ahead), leaning
  // over it, looking out; one foot up on the lower bar now and then
  poseRail(P, t, v) {
    const d = sstep(0, 0.7, t), H = this.railH / SCALE, Dz = this.railD / SCALE, lk = Math.sin(t * 0.25);
    const bend = clamp((1.15 - H) * 1.2 + 0.25, 0.15, 0.6) * (v === 3 ? 0.35 : 1);
    P.hx = 0; P.hz = lerp(P.hz, -0.04, d); P.hy = lerp(P.hy, -0.03, d);
    P.hrx = lerp(P.hrx, 0.08, d); P.hry = 0; P.hrz = 0;
    P.sx = lerp(P.sx, bend, d) + Math.sin(this.t * 1.3) * 0.006; P.sy = 0; P.sz = 0; P.cx = lerp(P.cx, 0.08, d); P.cy = 0; P.cz = 0;
    P.nx = lerp(P.nx, -bend * 0.5, d); P.ex = lerp(P.ex, -bend * 0.45 - 0.05, d); P.ny = lk * 0.35; P.ey = lk * 0.3;
    P.foot(0, -0.12, ANKLE, 0.0, 0, -0.15, 1);
    if (v === 2) { const u = sstep(0.4, 1.0, t); P.foot(1, 0.1, lerp(ANKLE, Math.min(0.34, H * 0.32) + ANKLE, u), lerp(0.02, Dz - 0.12, u), 0, 0.15, 1 - u); }
    else P.foot(1, 0.12, ANKLE, 0.06, 0, 0.2, 1);
    P.k0 = P.k1 = 0.2;
    for (const i of [0, 1]) {
      const sd = i ? 1 : -1;
      // the hands just over the top bar, one wrist over the other in variant 1
      // (3: standing back from it, the hands round the bar)
      if (v === 3) { armIKRoot(P, P.arm[i], sd, sd * 0.24, H + 0.03, Dz - 0.02, 1, -0.5, -0.4, 0, -0.4, 0, [0, -1, 0.1]); P.arm[i].g = 0.7; continue; }
      const x = v === 1 ? sd * 0.04 : sd * 0.15;
      armIKRoot(P, P.arm[i], sd, x, H + 0.035, Dz + 0.06, 0.6, -0.8, -0.2, 0, 0.1, 0, [0, -1, 0.2]);
      P.arm[i].g = 0.25;
    }
  }

  // ---------------------------------------------------------------- solve onto the skeleton
  apply(P, s, dt, turnRate) {
    const c = this.c;
    // root: position, facing and the lean (feet stay where they are)
    // thick soles: the whole figure stands higher; on the board or a seat only the feet do
    const L = c.fig.lift, on = this.board.active, sat = !!s.seat || !!s.car || this.emote === 'sit';
    this.soleK = damp(this.soleK || 0, on || sat ? 1 : 0, 9, dt);
    c.root.position.set(s.x, s.y + L * (1 - this.soleK) * SCALE, s.z);
    const rd = this.rideW > 0, tilt = rd ? this.rider.tilt(_q1) : qE(_q1, 0, 0, this.lean);
    c.root.quaternion.setFromEuler(_e.set(0, s.facing, 0)).multiply(tilt);
    this.board.face = s.facing; const tiltI = rd ? tilt.identity() : tilt.invert();
    // keep planted feet reachable: lower the hips when a contact foot is too far
    const qh = qE(this._qh, P.hrx, P.hry, P.hrz);
    const hip = this._hip.set(P.hx, HIP_Y + P.hy + (on ? L * this.soleK : 0), P.hz);
    const feet = this._feet; let drop = 0;
    for (const i of [0, 1]) {
      const f = 'f' + i, A = feet[i].set(P[f + 'x'], P[f + 'y'] + L * this.soleK, P[f + 'z']).applyQuaternion(tiltI);
      const cw = clamp(P[f + 'c'], 0, 1);
      if (cw <= 0) continue;
      const J = _v2.copy(LEG_J[i]).applyQuaternion(qh).add(hip);
      const reach = (THIGH + SHIN) * 0.994;
      const dxz2 = (A.x - J.x) ** 2 + (A.z - J.z) ** 2;
      const maxY = A.y + Math.sqrt(Math.max(0, reach * reach - dxz2));
      if (J.y > maxY) drop = Math.max(drop, (J.y - maxY) * cw);
    }
    // (it is let go again over a moment: the body does not hop up as the foot leaves the ground)
    this.hipDrop = drop > (this.hipDrop || 0) ? Math.min(drop, (this.hipDrop || 0) + 2.4 * dt) : damp(this.hipDrop || 0, drop, 11, dt); hip.y -= this.hipDrop;
    // after a mount/dismount the pose sits off the root until the player has been moved
    const rs = this.board.resid;
    if (rs.x || rs.y) { hip.x += rs.x; hip.z += rs.y; for (const f of feet) { f.x += rs.x; f.z += rs.y; } }
    const sh = this.shift;
    if (sh.x || sh.y) {
      hip.x += sh.x; hip.z += sh.y; for (const f of feet) { f.x += sh.x; f.z += sh.y; }
      const k = Math.exp(-6 * dt); sh.multiplyScalar(k);
      if (Math.abs(sh.x) + Math.abs(sh.y) < 0.002) sh.set(0, 0);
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
      // the toes stay flat on the ground while the heel comes up over them, and lift a little
      // before the heel lands
      const fp = P[f + 'p'], on = clamp(P[f + 'c'], 0, 1);
      this.toe[i] = damp(this.toe[i], fp > 0 ? -Math.min(fp, 0.95) * (0.25 + 0.75 * on) : fp * 0.5, 30, dt);
      qE(leg.toe.quaternion, this.toe[i], 0, 0);
    }
    // arms: not through the body, the legs or each other, whatever the layers add up to (wear/clear.js)
    const arms = [c.armL, c.armR];
    {
      putQ('hips', qh); putQ('spine', c.torso.quaternion); putQ('chest', c.chest.quaternion); putQ('neck', c.neck.quaternion); putQ('head', c.head.quaternion); BO[0] = hip.x; BO[1] = hip.y - HIP_Y; BO[2] = hip.z;
      const wheel = this.emote === 'drive' && this.emoteOut === 0 ? sstep(0.1, 0.35, this.emoteT) : 0;
      for (const i of [0, 1]) {
        const A = P.arm[i]; putQ(CL[i], c.cl[i].quaternion); putQ(TH[i], legs[i].g.quaternion); putQ(SH[i], legs[i].low.quaternion); putQ(UA[i], A.up); putQ(LO[i], A.lo); putQ(HA[i], A.hand);
        CO.g[i] = A.g; CO.free[i] = sstep(0.55, 0.96, A.p); CO.held[i] = CO.hold[i] = this.full[i]; CO.pin[i] = Math.max(wheel, this.rideW || 0); CO.sh[i * 3 + 1] = clamp(P['u' + i + 'y'], -0.03, 0.035); CO.sh[i * 3 + 2] = clamp(P['u' + i + 'z'], -0.035, 0.035);
      }
      clearArms(this.apart, BQ, BO, ONES, c.fig.vol, dt, CO);
      for (const i of [0, 1]) { getQ(UA[i], arms[i].g.quaternion); getQ(LO[i], arms[i].low.quaternion); getQ(HA[i], arms[i].hand.quaternion); }
    }
    // the shoulder girdles, moved off rest (a few centimetres at most)
    for (const i of [0, 1]) {
      const r = c.clRest[i];
      c.cl[i].position.set(r.x, r.y + clamp(P['u' + i + 'y'], -0.03, 0.035), r.z + clamp(P['u' + i + 'z'], -0.035, 0.035));
    }
    // fingers: curled at the knuckles and the middle joints, towards the palm (about z)
    for (const i of [0, 1]) {
      const g = clamp(P.arm[i].g, -0.35, 1.15), sd = i ? 1 : -1, F = c.fingers[i];
      qE(F[0].quaternion, 0, 0, -sd * g * 0.95); qE(F[1].quaternion, 0, 0, -sd * g * 1.25);
      // the index a little straighter than the others, the thumb closing across the palm
      const I = c.index[i], T = c.thumb[i], h = Math.max(0, g);
      qE(I[0].quaternion, 0, 0, -sd * g * 0.82); qE(I[1].quaternion, 0, 0, -sd * g * 1.1);
      qE(T[0].quaternion, 0.24 * sstep(0.02, 0.2, g) * (1 - sstep(0.42, 0.7, g)), sd * h * 0.35, -sd * (h * 0.55 - this.apart.lies[i] * 0.4)); qE(T[1].quaternion, 0, 0, -sd * h * 0.7);
    }
    // first person hides the head (and hair) by collapsing the head bone
    c.head.scale.setScalar(s.fp ? 0.001 : 1);
    c.fig.hands(this.t || 0, P.fingers || null);
    c.fig.life.update(dt, this.t || 0);
    if (!s.fp) c.fig.swing.update(dt, this.t || 0, AIR.out, AIR.own);
    // hair: a damped spring driven by vertical bounce, speed and turning
    const hy = hip.y;
    const vy = (hy - this.prevHipY) / Math.max(dt, 1e-3);
    const ay = (vy - this.hipVy) / Math.max(dt, 1e-3);
    this.prevHipY = hy; this.hipVy = vy; this.hipAy = ay;
    const target = this.runK * 0.26 + Math.min(1, this.speedS / 6) * 0.07 + (s.grounded ? 0 : clamp(s.vy * 0.05, -0.2, 0.3)) + clamp(-ay * 0.004, -0.15, 0.15);
    this.hairV += ((target - this.hairA) * 90 - this.hairV * 9) * dt;
    this.hairA += this.hairV * dt;
    const zt = clamp(-turnRate * 0.05, -0.25, 0.25) + clamp(-this.c.chest.rotation.z * 0.5, -0.1, 0.1);
    this.hairZV += ((zt - this.hairZ) * 70 - this.hairZV * 8) * dt;
    this.hairZ += this.hairZV * dt;
    c.hair.quaternion.setFromEuler(_e.set(clamp(this.hairA, -0.3, 0.5), 0, clamp(this.hairZ, -0.3, 0.3)));
    // a necklace and a chain at the hip hang straight down whatever the body does: small pendulums
    // that cannot swing into it. Steps and turns set them going
    {
      const sd = Math.min(dt, 0.033), push = clamp(ay * 0.012, -0.5, 0.5) * (s.grounded ? 1 : 0.4), side = clamp(turnRate * 0.06, -0.35, 0.35);
      const go = (W, bone, q, x0, x1, z0, z1, k, c1 = 5.5, far = 9) => {
        const g = _v2.set(0, -1, 0).applyQuaternion(_q1.copy(q).invert()), tx = Math.atan2(-g.z, -g.y) - Math.abs(push) * k, tz = Math.atan2(g.x, -g.y) + side + push * k * 0.6; x0 = Math.max(x0, tx - far);
        W[1] += ((tx - W[0]) * 70 - W[1] * c1) * sd; W[0] += W[1] * sd; if (W[0] > x1) { W[0] = x1; W[1] *= -0.25; } else if (W[0] < x0) { W[0] = x0; W[1] = 0; }
        W[3] += ((tz - W[2]) * 70 - W[3] * 5) * sd; W[2] += W[3] * sd; if (W[2] < z0) { W[2] = z0; W[3] *= -0.25; } else if (W[2] > z1) { W[2] = z1; W[3] = 0; }
        qE(bone.quaternion, W[0], 0, W[2]);
      };
      go(this.sw[0], c.pend, _q2.copy(qh).multiply(c.torso.quaternion).multiply(c.chest.quaternion), -1.2, 0.03, -0.16, 0.16, 0.3, 9, 0.16);      // (it rubs on the cloth: never far from where it would hang)
      go(this.sw[1], c.hang, _q2.copy(qh), -0.7, 0.6, -0.02, 0.5, 0.8);
      // the backpack hangs from its straps: a step pushes it up a moment later than the body, setting
      // off leaves it behind, stopping throws it against the back; in free fall it floats up
      const air0 = !s.grounded && s.inWater <= 0, G = this.bagS || (this.bagS = { y: 0, vy: 0, x: 0, vx: 0, z: 0, vz: 0 }), a0 = clamp((s.speed - (this.sp0 ?? s.speed)) / Math.max(dt, 1e-3), -16, 16), aF = this.aFw = damp(this.aFw || 0, a0, 14, dt), aV = clamp(ay * (air0 ? 0 : 1), -30, 30) - (air0 ? 9.8 : 0), h = sd; this.sp0 = s.speed;
      if (s.landed) { G.vy += s.landV * 0.11; G.vx -= s.landV * 0.12; }
      G.vy += (-G.y * 300 - G.vy * 13 - aV * 0.62) * h; G.y += G.vy * h; if (Math.abs(G.y) > 0.016) { G.y = clamp(G.y, -0.016, 0.016); G.vy *= -0.2; }
      const back = clamp(-(P.hrx + P.sx + P.cx) * 0.25, 0, 0.08); G.vx += ((back - G.x) * 150 - G.vx * 8 + aF * 0.55 - aV * 0.16) * h; G.x += G.vx * h; if (G.x < 0) { G.x = 0; G.vx *= -0.25; } else if (G.x > 0.13) { G.x = 0.13; G.vx = 0; }
      G.vz += ((clamp(turnRate * 0.018, -0.05, 0.05) - G.z) * 130 - G.vz * 7) * h; G.z = clamp(G.z + G.vz * h, -0.06, 0.06);
      if (!this.items.pack.apply(P)) { c.bagB.position.set(0, 0.15 + G.y, -0.125); qE(c.bagB.quaternion, G.x, 0, G.z); }
      go(this.sw[2] || (this.sw[2] = [0, 0, 0, 0]), c.tagB, _q2.copy(qh).multiply(c.torso.quaternion).multiply(c.chest.quaternion).multiply(c.bagB.quaternion), -1.1, 1.1, -0.9, 0.03, 1);
    }
    // props
    c.root.updateMatrixWorld(true);
    this.items.pack.place(s, dt);
    this.flash = Math.max(P.flash, this.flash - dt * 4);
    if (c.phoneScreen) c.phoneScreen.material.emissiveIntensity = 0.9 + this.flash * 6;
    this.board.place();
    this.gear.place(s, dt);
    this.items.place(s, dt);
    // eye position for the first-person camera
    c.head.getWorldPosition(this.eye);
    _v2.set(0, 0.125 * SCALE, 0.075 * SCALE).applyQuaternion(c.neck.getWorldQuaternion(_q1));
    this.eye.add(_v2);
  }
}

export const EMOTES = {
  wave: { loop: false, dur: 3.2 },
  pay: { loop: false, dur: 4.2, fadeIn: 0.2, fadeOut: 0.4 },
  card: { loop: false, dur: 1.75, fadeIn: 0.2, fadeOut: 0.3 },
  take: { loop: false, dur: 2.2, fadeIn: 0.15, fadeOut: 0.35 },
  dress: { loop: false, dur: 1.5, fadeIn: 0.25, fadeOut: 0.45 },
  dance: { loop: true },
  sit: { loop: true, fadeIn: 0.9, fadeOut: 0.8 },
  lean: { loop: true, fadeIn: 0.55, fadeOut: 0.4 },
  rail: { loop: true, fadeIn: 0.6, fadeOut: 0.45 },
  chair: { loop: true, fadeIn: 0.6, fadeOut: 0.45 },
  drive: { loop: true, fadeIn: 0.35, fadeOut: 0.3 },
  ride: { loop: true, fadeIn: 0.3, fadeOut: 0.35 },
  selfie: { loop: true, fadeOut: 0.75 },
  stretch: { loop: false, dur: 4.4 },
  squat: { loop: true, fadeIn: 0.8, fadeOut: 0.8 },
};
export const EMOTE_KEYS = ['wave', 'dance', 'sit', 'selfie', 'stretch', 'squat'];
