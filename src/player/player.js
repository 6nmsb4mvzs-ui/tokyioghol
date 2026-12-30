// Player: capsule physics against the collision world, the skinned character
// (built in model.js), third/first-person camera with collision.
import * as THREE from 'three';
import { clamp, lerp } from '../core/rng.js';
import { buildCharacter } from './model.js';
import { pickWay } from './vary.js';
import { Animator } from './anim.js';
import { SCALE } from './ik.js';
import { Skate } from './skate.js';
import { fallen, push, pace, JUMP, HARD, DOWN } from './weight.js';
import { U } from '../gfx/materials.js';
import { OWN, OUTFIT0 } from '../wear/index.js';

export { buildCharacter };

// the collision capsule: radius, height (she is about 1.58 m), the step she walks up
// (slimmer inside buildings, where doorways are 0.8 m and rooms are full of furniture)
const R = 0.32, R_IN = 0.24, HEIGHT = 1.64, STEP = 0.5;
const DROP = 0.36;               // lower than a stair the feet step down; deeper than this she drops
const SHOULDER = 0.35;          // third-person camera offset to the right of the head
const WALK = 1.9, RUN = 6.2, SPRINT = 9.0;
const CRUISE = 7.2, BOMB = 10.5;          // skateboard push targets
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const SEATED = new Set(['chair', 'sit', 'drive', 'ride', 'lean', 'rail', 'squat']);
const _sh = new THREE.Vector2();

const NOMOVE = { x: 0, y: 0, len: 0 };
export class Player {
  constructor(scene, collision, input, outfit = null, look = undefined) {
    this.col = collision;
    this.rad = R; this.indoors = false;   // (set by the interiors)
    this.input = input;
    this.pos = new THREE.Vector3(-578, 0.14, 236);
    this.vel = new THREE.Vector3();
    this.vy = 0;
    this.grounded = true;
    this.facing = 0;
    this.yaw = Math.PI * 0.75;    // camera yaw
    this.pitch = -0.12;
    this.dist = 4.2;
    this.fp = false;
    this.phase = 0;
    this.speed = 0;
    this.char = buildCharacter(look);
    scene.add(this.char.root);
    scene.add(this.char.world);
    this.anim = new Animator(this.char);
    // is there room to put the bag down and kneel: level ground ahead and behind, nothing in the way
    this.anim.roomy = () => { const p = this.pos, s = Math.sin(this.facing), c = Math.cos(this.facing), G = (d) => Math.abs(this.col.groundAt(p.x + s * d, p.z + c * d, p.y + 0.4) - p.y) < 0.03; return this.where !== 'transit' && G(0.35) && G(0.62) && G(-0.35) && !(this.col.cast(p.x, p.y + 0.3, p.z, s, 0, c, 0.95, 0.16) < 0.95); };
    // room in front of a seat: for legs stretched out, for bending forward
    this.anim.ahead = (o) => { const p = this.pos, f = this.seat ? this.seat.yaw : this.facing, s = Math.sin(f), c = Math.cos(f), F = (h, d) => this.where !== 'transit' && !(this.col.cast(p.x, p.y + h, p.z, s, 0, c, d, 0.12) < d); o.legs = F(0.22, 0.78); o.trunk = F(0.6, 0.72) && F(0.9, 0.6); };
    this.wear(outfit || Object.fromEntries(Object.entries(OUTFIT0).map(([k, id]) => [k, OWN.find((o) => o.id === id)])));
    this.boardSpeed = 0;
    this.req = { board: false, phone: false, smoke: false };
    this.fx = null;                       // the substances' blended effect parameters (subs/system.js)
    this.mvLag = new THREE.Vector2();     // the move input as the body hears it, under input lag
    this.landV = 0;
    this.camPos = new THREE.Vector3();
    this.camDist = this.dist;
    this.inWater = 0;
    this.umbrella = 'auto';
    this.stepEvent = 0;
    this.noclip = false;
    this.seat = null;         // a chair, stool, sofa or cushion the player sits on (interiors)
    this.wantStand = false;
    this.distCap = 99;        // camera distance limit (small rooms)
    this.camCeil = Infinity;  // the camera stays under this height (the roof of a train car)
    this.car = null;          // the car the player is driving (traffic/drive.js), getting in or out of
    this.lookIdle = 0;
    // skateboarding physics (the board's animation is in anim.board)
    this.sk = new Skate(this);
    this.anim.board.sk = this.sk;
    this.req.item = null;      // 'drink' | 'food' | 'bag' | 'phones'
    this.msgs = [];            // short notes for the HUD
    this.auto = null;          // walking up to something: { target(), then(), t }
    this.hardT = 0;            // legs taking a hard landing
    this.jumpT = -1;           // crouching for a standing jump
    this.yawOff = 0;           // the body turned off the heading (boardslides, powerslides)
    this.where = 'out';        // 'out' | 'indoor' | 'transit' (set by the game)
    this.people = null;        // the pedestrian system (benches to grind)
    this.script = null;        // walked by the game, not by the keys: { dx, dz, len } (shop/checkout.js); look: stands and turns that way
    this.shot = null;          // the camera of a scene (shop/camera.js), while it lasts
    this.view = null;          // the camera held by a menu or a scene: { yaw, pitch, dist, up }
  }

  // put clothes on: { slot: item } (wear/index.js)
  wear(outfit) { this.outfit = outfit; this.dressing = this.char.dress(outfit); return this.dressing; }

  // sit on a seat ({ x, z feet point, y floor, h seat height, yaw, cx, cz centre, sx, sz })
  sitAt(st) {
    this.seat = st;
    this.auto = null;
    this.vel.set(0, 0, 0); this.vy = 0; this.grounded = true; this.speed = 0;
    const ox = this.pos.x, oz = this.pos.z;
    this.facing = st.yaw;
    this.pos.set(st.x, st.y, st.z);
    // the body eases onto the seat rather than jumping there
    if (Math.hypot(st.x - ox, st.z - oz) < 1.5) this.anim.shiftRoot(st.x - ox, st.z - oz, this.facing);
    // a street seat: the camera swings round in front (unless the view is held)
    if (st.street && !this.fp) this.camSwing = st.yaw + 0.55;
    if (st.h < 0.25) { this.pos.y = st.y + st.h; this.anim.seatH = 0; this.anim.playEmote('sit'); }
    else { this.anim.seatH = st.h; this.anim.playEmote('chair'); }
  }
  // get up again: in front of the seat if there is room, else behind or beside it
  standFrom(st) {
    this.seat = null;
    this.anim.stopEmote();
    const c = Math.cos(st.yaw), s = Math.sin(st.yaw);
    const fx = s, fz = c, rx = c, rz = -s;
    const tries = [[fx, fz, 0.62], [-fx, -fz, 0.55], [rx, rz, 0.6], [-rx, -rz, 0.6], [fx, fz, 0.95], [-fx, -fz, 0.85]];
    const ox = this.pos.x, oz = this.pos.z;
    for (const [dx, dz, k] of tries) {
      const x = st.cx + dx * k, z = st.cz + dz * k;
      const y = this.col.groundAt(x, z, st.y + 0.45);
      if (Math.abs(y - st.y) > 0.45) continue;
      if (this.col.penetration({ x, z }, y, HEIGHT, this.rad, STEP) > 0.01) continue;
      this.pos.set(x, y, z);
      if (Math.hypot(x - ox, z - oz) < 1.5) this.anim.shiftRoot(x - ox, z - oz, this.facing);
      return;
    }
    this.pos.set(st.sx, this.col.groundAt(st.sx, st.sz, st.y + 0.45), st.sz);
    this.col.pushOut(this.pos, this.pos.y, HEIGHT, this.rad, STEP);
  }

  // moved with the floor under the feet (a lift arriving on another storey): the body, the view
  // and everything that eases toward them go along
  shift(dx, dy, dz, turn = 0) {
    this.pos.x += dx; this.pos.y += dy; this.pos.z += dz;
    if (this.pivY !== undefined) this.pivY += dy;
    this.vy = 0; this.vel.set(0, 0, 0);
    if (turn) { this.yaw += turn; this.facing += turn; }
  }

  // one short motion in a scene that one plays oneself: act('reach', height of the thing)
  act(name, y = this.pos.y + 1) {
    const A = this.anim; if (this.script || this.seat || A.items.held || A.items.busy || A.items.meal.on || A.board.active) return;
    A.emote = null; A.action = { name, dur: 1.15, side: 1, y: Math.min(1.6, Math.max(0.3, y - this.pos.y)) }; A.action.v = A.reachV = pickWay([1.4, 1.2, 1], A.reachV); A.actionT = 0;
  }

  // (near: the height of the ground there, where it is known: not onto an awning or a roof)
  teleport(x, z, near) {
    if (!isFinite(x) || !isFinite(z)) return;
    this.pos.set(x, 0, z);
    this.pos.y = this.col.groundAt(x, z, near === undefined ? 200 : near + 0.8);
    if (near === undefined && this.pos.y > 30) this.pos.y = this.col.groundAt(x, z, 1);
    this.vy = 0; this.vel.set(0, 0, 0);
  }

  update(dt, camera, rain) {
    this.cam = camera;
    const inp = this.input;
    // the substances' effects (subs/system.js; null when sober): only targets and response
    // rates are scaled, in narrow ranges, so the physics and the controls stay as they are
    const SFX = this.fx;
    this.anim.fx = SFX;
    // --- look
    const look = inp.consumeLook(dt);
    if (look.x || look.y) this.lookIdle = 0; else this.lookIdle += dt;
    this.yaw -= look.x * inp.sens;
    this.pitch = clamp(this.pitch - look.y * inp.sens * (inp.invertY ? -1 : 1), -1.35, 1.2);
    this.dist = clamp(this.dist + inp.consumeZoom() * 0.004, 1.6, 14);
    if (inp.pressed('KeyV')) {
      this.fp = !this.fp;
      // on a seat the eyes look where the body faces: over the table
      if (this.fp && this.anim.emote === 'chair') { this.yaw = this.facing + Math.PI; this.pitch = this.anim.items.meal.on ? -0.5 : -0.12; }
    }
    // through her own eyes while seated, at the wheel or leaning: the head and shoulders turn
    // only so far, never round to her own back
    if (this.fp && (this.seat || this.car || SEATED.has(this.anim.emote))) {
      const f = this.car ? this.car.yaw : this.facing, r = wrapA(this.yaw - f - Math.PI);
      if (Math.abs(r) > 1.75) this.yaw = f + Math.PI + Math.sign(r) * 1.75;
    }
    const Bd = this.anim.board, I = this.anim.items, SK = this.sk;
    if (this.car || this.aboard) {
      // at the wheel (the traffic system moves the car and seats the driver): look round
      if (I.held || I.busy) I.stowNow();
      this.auto = null;
      this.vel.set(0, 0, 0); this.vy = 0; this.speed = 0; this.moving = false; this.grounded = true;
      this.req.board = this.req.phone = this.req.smoke = false; this.req.item = null;
      this.animate(dt, 0);
      if (this.fp || this.aboard || this.shot) this.updateCamera(dt, camera); else this.driveCamera(dt, camera);
      return;
    }
    this.hardT = Math.max(0, this.hardT - dt);
    // the umbrella, the board, the things in the bag and the drugs are picked in the bag menu
    // (ui/wheel.js), which sets the requests below or calls boardKey
    // the camera comes round to show her face when she sits down or leans on a wall (until the
    // mouse moves it)
    if (this.camSwing !== undefined) {
      if (this.lookIdle === 0 || this.fp || !this.seat) this.camSwing = undefined;
      else { const d = wrapA(this.camSwing - this.yaw); this.yaw += d * (1 - Math.exp(-3.5 * dt)); if (Math.abs(d) < 0.02) this.camSwing = undefined; }
    }
    this.holdView(dt, camera);
    // --- move
    if (this.fall && (this.fall.t >= this.fall.T || this.anim.hit !== this.fall)) this.fall = null;
    let mv = this.script || this.fall ? NOMOVE : inp.moveVec();
    // walking up to something (a bench, a wall, the board): any input takes over again
    if (this.auto && (mv.len > 0.3 || inp.pressed('Space') || Bd.riding)) this.auto = null;
    if (this.seat && this.seat.lean && (mv.len > 0.3 || inp.pressed('Space'))) this.leaveLean();
    if (this.seat) {
      // seated (or leaning): look around; walking off (or jumping) gets up
      if (!this.seat.lean && (mv.len > 0.3 || inp.pressed('Space'))) this.wantStand = true;
      this.vel.set(0, 0, 0); this.speed = 0; this.moving = false;
      this.req.board = false;
      this.animate(dt, 0);
      this.updateCamera(dt, camera);
      return;
    }
    const run = inp.down('ShiftLeft') || inp.down('ShiftRight') || inp.gpRun;
    const sprint = run && inp.down('ControlLeft');
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw);
    const rx = -fz, rz = fx;
    let dx = 0, dz = 0, mlen = mv.len;
    if (mv.len > 0.01) { dx = (fx * mv.y + rx * mv.x) / mv.len; dz = (fz * mv.y + rz * mv.x) / mv.len; }
    // a dissociated mind: the body answers the keys a moment late (at most a tenth of a second)
    const lagT = SFX ? SFX.inLag : 0;
    if (lagT > 0.002 && !Bd.riding) {
      const k = 1 - Math.exp(-dt / lagT);
      this.mvLag.x += (dx * mlen - this.mvLag.x) * k; this.mvLag.y += (dz * mlen - this.mvLag.y) * k;
      mlen = Math.min(1, this.mvLag.length());
      if (mlen > 0.01) { dx = this.mvLag.x / Math.max(1e-6, this.mvLag.length()); dz = this.mvLag.y / Math.max(1e-6, this.mvLag.length()); } else { dx = dz = 0; mlen = 0; }
    } else this.mvLag.set(dx * mlen, dz * mlen);
    // drunk: the way wanders from side to side
    const stg = this.stagger = SFX && !Bd.riding ? SFX.stagger : 0;
    if (stg > 0.02 && mlen > 0.05) { const t = this.anim.t, a = stg * (0.5 * Math.sin(t * 1.9) + 0.32 * Math.sin(t * 0.83 + 1.3)), c = Math.cos(a), q = Math.sin(a), x = dx * c + dz * q; dz = dz * c - dx * q; dx = x; }
    let auto = null;
    if (this.script) { auto = this.script; dx = auto.dx; dz = auto.dz; mlen = auto.len; }
    else if (this.auto && !Bd.active) { auto = this.autoStep(dt); if (auto) { dx = auto.dx; dz = auto.dz; mlen = auto.len; } }
    // sat down on arriving: the rest of this step would set the body on top of the seat
    if (this.seat) { this.vel.set(0, 0, 0); this.speed = 0; this.moving = false; this.req.board = false; this.animate(dt, 0); this.updateCamera(dt, camera); return; }
    this.ride = { throttle: false, brake: false, pushTarget: run ? BOMB : CRUISE };
    // rolled in through a door: step off the board
    if (Bd.riding && this.where !== 'out' && SK.mode === 'roll' && Bd.want) { Bd.want = false; this.msgs.push('You step off the board.'); }
    if (Bd.riding) {
      // skateboard: skate.js moves the board and the rider
      SK.ride(dt, inp, mv, dx, dz, run);
      this.speed = Math.hypot(this.vel.x, this.vel.z);
      this.moving = true;
      // the camera swings round behind the board when the mouse is left alone
      if (this.lookIdle > 0.8 && SK.v > 1.5 && !this.fp) {
        const e = 1 - Math.exp(-1.6 * dt);
        this.yaw += wrapA(SK.heading + Math.PI - this.yaw) * e;
      }
      this.animate(dt, rain);
      this.updateCamera(dt, camera);
      return;
    }
    if (SK.on) SK.end();
    if (Bd.locked) {
      // getting on or off, picking the board up: stand still
      this.boardSpeed = Math.max(0, this.boardSpeed - 6 * dt);
      const k = 1 - Math.exp(-10 * dt);
      this.vel.x = lerp(this.vel.x, 0, k); this.vel.z = lerp(this.vel.z, 0, k);
    } else {
      this.boardSpeed = 0;
      // stumbling out of a bail or taking a hard landing: the legs answer slowly
      const ctl = this.hardT > 0 ? 0.4 : 1;
      const target = this.want = mlen > 0.01 ? (auto ? WALK : sprint ? SPRINT : run ? RUN : WALK) * Math.min(1, mlen) * (SFX ? 1 + SFX.speed : 1) : 0;
      const water = this.inWater > 0 ? 0.45 : 1;
      if (auto || this.inWater > 0) {
        const k = 1 - Math.exp(-12 * ctl * dt); this.vel.x = lerp(this.vel.x, dx * target * water, k); this.vel.z = lerp(this.vel.z, dz * target * water, k);
      } else {
        // the ground under the way ahead: slower uphill, a little quicker down
        const sl = this.grounded && this.speed > 0.4 ? this.slopeAhead() : 0; this.slope = lerp(this.slope || 0, sl, 1 - Math.exp(-7 * dt));
        const go = target * pace(this.slope); push(this.vel, dx * go, dz * go, dt * ctl * (SFX ? 1 + SFX.accel : 1), this.grounded, U.uWet ? U.uWet.value : 0);
      }
      if (this.fp && !auto) this.facing = this.yaw + Math.PI;
      else if (mlen > 0.01 || (auto && auto.look)) {
        const want = Math.atan2(dx, dz);
        let d = want - this.facing;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        // (at a run the body comes round over a step or two, it does not spin on the spot)
        const e = d * (1 - Math.exp(-12 * ctl * (SFX ? 1 + SFX.turn : 1) * dt)), mx = (11 - 5 * Math.min(1, this.speed / 6)) * dt;
        this.facing += Math.max(-mx, Math.min(mx, e));
      }
      if (inp.pressed('Space') && !this.fall && (this.grounded || this.inWater > 0) && this.jumpT < 0) {
        if (this.inWater > 0 && this.tryClimbOut()) { /* climbed */ }
        // from a standstill the knees bend first (a moment); on the move she just goes
        else if (this.grounded) { if (this.speed < 1.2) this.jumpT = 0; else { this.vy = JUMP(this.speed); this.grounded = false; } }
      }
      if (this.jumpT >= 0) {
        this.jumpT += dt;
        if (!this.grounded || this.inWater > 0) this.jumpT = -1;
        else if (this.jumpT >= 0.13) { this.vy = JUMP(0); this.grounded = false; this.jumpT = -1; }
      }
    }
    // --- integrate with substeps
    const sub = Math.max(1, Math.ceil((Math.hypot(this.vel.x, this.vel.z) * dt) / 0.25));
    const h = dt / sub;
    const bx = this.pos.x, bz = this.pos.z;
    for (let k = 0; k < sub; k++) this.step(h);
    if (this.landed) this.touchDown();
    this.speed = Math.hypot(this.vel.x, this.vel.z);
    // stopped by a wall: the way that is blocked loses its speed (the legs do not run on the spot)
    if (this.speed > 0.4 && dt > 1e-4 && !this.noclip) {
      const mx = (this.pos.x - bx) / dt, mz = (this.pos.z - bz) / dt, m = Math.hypot(mx, mz);
      if (m < this.speed * 0.72) { const k = 1 - Math.exp(-16 * dt); this.vel.x = lerp(this.vel.x, mx, k); this.vel.z = lerp(this.vel.z, mz, k); this.speed = Math.hypot(this.vel.x, this.vel.z); }
    }
    // --- animate
    this.moving = (mlen > 0.01 && !Bd.locked) || !this.grounded;
    this.animate(dt, rain);
    // --- camera
    this.updateCamera(dt, camera);
  }

  // an emote from the wheel: standing only (a lean is let go of first)
  emote(name) {
    if (this.car) return 'Not while driving.';
    if (this.seat && !this.seat.lean) return 'Stand up first.';
    if (this.anim.board.active) return 'Not while skating.';
    if (this.seat) this.leaveLean();
    this.anim.playEmote(name);
    return null;
  }
  // ran into somebody at v m/s (npc/system.js): a stumble that takes the speed, or down with them
  ranInto(q, v) {
    if (this.fall || this.car || this.aboard || this.seat || this.script) return; const A = this.anim; if (this.sk.on) { this.sk.v *= 0.45; this.hardT = 0.2; return; }
    if (v < 2.6) { A.knock('nudge', 0.5); return; }
    const down = v > 7.5 ? 0.3 : v > 5 ? 0.1 : 0; if (Math.random() < down && this.grounded && this.inWater <= 0 && this.where !== 'transit') { if (A.items.held || A.items.meal.on || A.items.look.on) A.items.stowNow(); A.gear.stopPhone(true); if (A.gear.smoking) A.gear.stopSmoke(A.lastS || {}, 'flick'); this.fall = A.knock('front', 0); this.fallV = v; }
    else { A.knock('trip', 0.85); this.hardT = 0.5; this.vel.x *= 0.45; this.vel.z *= 0.45; }
  }
  // on or off the board
  boardKey() {
    const Bd = this.anim.board;
    if (this.noBoard && this.noBoard()) { this.msgs.push('Your board is gone.'); return; }
    // no skating in shops, stations' insides or on a train
    if (Bd.state === 'off' && !Bd.want && this.where !== 'out') { this.msgs.push(this.where === 'transit' ? 'Not on board, please.' : 'Not in here.'); return; }
    this.req.board = true;
  }
  // a step of walking up to a spot and turning to face the way given
  // a menu or a scene has the camera: third person, turned smoothly to where it wants it; given
  // back as it was
  holdView(dt, camera) {
    const V = this.view;
    if (V && !this._held) { this._held = { fp: this.fp, dist: this.dist, pitch: this.pitch }; if (this.fp) { this.fp = false; this.dist = V.dist; } }
    if (!V && this._held) { const H = this._held; this._held = null; this.fp = H.fp; this.back = { t: 0.8, dist: H.dist, pitch: H.pitch }; if (H.fp) { this.yaw = this.facing + Math.PI; this.pitch = H.pitch; this.dist = H.dist; this.back = null; } }
    if (V) { const k = 1 - Math.exp(-dt * 4.5); this.yaw += wrapA(V.yaw - this.yaw) * k; this.pitch += (V.pitch - this.pitch) * k; this.dist += (V.dist - this.dist) * k; this.camSwing = undefined; }
    else if (this.back) { const B = this.back, k = 1 - Math.exp(-dt * 6); this.dist += (B.dist - this.dist) * k; B.t -= dt; if (B.t <= 0) this.back = null; }
    // the picture pushed up, over a menu in the lower half of the window
    const up = V && V.up ? V.up : 0, was = this.viewUp || 0, u = Math.abs(up - was) < 0.002 ? up : was + (up - was) * (1 - Math.exp(-dt * 6));
    if (u > 0) { const w = innerWidth, h = innerHeight; if (Math.abs(u - was) > 1e-5 || !camera.view || camera.view.fullWidth !== w || camera.view.fullHeight !== h) camera.setViewOffset(w, h, 0, Math.round(u * h), w, h); } else if (was > 0) camera.clearViewOffset();
    this.viewUp = u;
    const lw = V && V.low || 0; this.viewLow = (this.viewLow || 0) + (lw - (this.viewLow || 0)) * (1 - Math.exp(-dt * 6));
    // a wider or narrower lens for the scene
    const fa = V && V.fov ? V.fov - (this.fovSet || camera.fov) : 0; this.fovAdd = (this.fovAdd || 0) + (fa - (this.fovAdd || 0)) * (1 - Math.exp(-dt * 6)); if (!fa && Math.abs(this.fovAdd) < 0.05) this.fovAdd = 0;
  }
  autoStep(dt) {
    const A = this.auto, p = this.pos;
    A.t += dt;
    const T = A.target();
    if (!T || A.t > 7) { this.auto = null; return null; }
    const dx = T.x - p.x, dz = T.z - p.z, d = Math.hypot(dx, dz);
    if (!A.arrived) {
      // stuck against something: close enough will do, else give up
      if (A.best === undefined || d < A.best - 0.05) { A.best = d; A.bestT = A.t; }
      else if (A.t - A.bestT > 0.8) {
        if (d < 0.7) A.arrived = true;
        else { this.auto = null; this.msgs.push("Can't get there from here."); return null; }
      }
      if (d > 0.08 && !A.arrived) return { dx: dx / d, dz: dz / d, len: clamp(d / 0.6, 0.3, 1) };
      A.arrived = true;
    }
    // turn on the spot to face the right way, then do the thing
    const dy = wrapA(T.yaw - this.facing);
    this.facing += clamp(dy, -5 * dt, 5 * dt);
    if (Math.abs(dy) < 0.1 || A.t > 6) {
      // the last few centimetres: the body follows over a moment
      if (d > 0.005 && d < 0.8) { this.anim.shiftRoot(dx, dz, this.facing); p.x = T.x; p.z = T.z; }
      const fn = A.then; this.auto = null; fn();
    }
    return { dx: 0, dz: 0, len: 0 };
  }
  // walk to (x, z), face yaw, then call fn
  walkTo(x, z, yaw, fn) {
    this.auto = { t: 0, target: () => ({ x, z, yaw }), then: fn };
  }
  // let go of a wall or a railing
  leaveLean() {
    if (!this.seat || !this.seat.lean) return;
    const st = this.seat;
    this.seat = null;
    this.anim.stopEmote();
    if (st.release) st.release();
  }
  // down on the feet: a small drop is taken by the knees, a hard one stops the legs, a very hard one
  // puts her on hands and knees
  touchDown() {
    const v = this.landV; if (v > HARD || this.fall) return; const A = this.anim;
    if (v < DOWN && !this.sk.on && this.where !== 'transit') {
      if (A.items.held || A.items.meal.on || A.items.look.on) A.items.stowNow();
      A.gear.stopPhone(true); if (A.gear.smoking) A.gear.stopSmoke(A.lastS || {}, 'flick');
      this.fall = A.knock('front'); this.vel.x *= 0.2; this.vel.z *= 0.2; return;
    }
    const k = clamp((v - HARD) / (DOWN - HARD), 0, 1); this.hardT = 0.3 + 0.35 * k; this.vel.x *= 0.55 - 0.3 * k; this.vel.z *= 0.55 - 0.3 * k;
  }
  // rise per metre of the ground along the way she is going (stairs count as what they climb)
  slopeAhead() {
    const p = this.pos, v = this.speed || 1, ux = this.vel.x / v, uz = this.vel.z / v, d = 0.45, a = this.col.groundAt(p.x + ux * d, p.z + uz * d, p.y + STEP), b = this.col.groundAt(p.x - ux * d, p.z - uz * d, p.y + STEP);
    if (Math.abs(a - p.y) > 0.5 || Math.abs(b - p.y) > 0.5) return 0; return clamp((a - b) / (2 * d), -0.7, 0.7);
  }
  step(h) {
    const col = this.col;
    // (people and animals round the player are solid: walked into, not through)
    // (so are retaining walls and quays: the body keeps its width from them)
    col.withBodies = col.banks = true;
    try { this.move(h); } finally { col.withBodies = col.banks = false; }
  }
  move(h) {
    const col = this.col, p = this.pos;
    const ox = p.x, oz = p.z, tr = this.indoors ? R_IN : R;
    if (this.rad !== tr) this.rad += Math.max(-0.5 * h, Math.min(0.5 * h, tr - this.rad));
    p.x += this.vel.x * h; p.z += this.vel.z * h;
    if (!this.noclip) {
      col.pushOut(p, p.y, HEIGHT, this.rad, STEP);
      if (col.depth > 0.02 && col.penetration({ x: ox, z: oz }, p.y, HEIGHT, this.rad, STEP) < col.depth) {
        // wedged between colliders (a gap narrower than the body): slide along one axis
        // only, or stay put, rather than squeeze through or shake
        let ok = false;
        for (const [tx, tz] of [[p.x, oz], [ox, p.z], [ox + this.vel.x * h, oz], [ox, oz + this.vel.z * h]]) {
          const q = { x: tx, z: tz };
          col.pushOut(q, p.y, HEIGHT, this.rad, STEP);
          if (col.depth <= 0.02 && Math.hypot(q.x - ox, q.z - oz) < 0.5) { p.x = q.x; p.z = q.z; ok = true; break; }
        }
        if (!ok) { p.x = ox; p.z = oz; }
      }
      // in a channel or off a sea wall: stay in the water until climbing out (a beach or a
      // slipway can simply be walked up)
      if (p.y < -1 && !col.inRiver(p.x, p.z) && col.groundAt(p.x, p.z, p.y + STEP) > p.y + STEP) {
        if (col.inRiver(p.x, oz)) p.z = oz; else if (col.inRiver(ox, p.z)) p.x = ox; else { p.x = ox; p.z = oz; }
      }
    }
    let g = col.groundAt(p.x, p.z, p.y + STEP);
    if (this.grounded && !this.noclip && !this.terrainOK(p.x, p.z, p.y, ox, oz, g)) {
      // a retaining wall or a slope too steep to climb: slide along it, or stay put
      let ok = false;
      for (const [tx, tz] of [[p.x, oz], [ox, p.z]]) {
        const gg = col.groundAt(tx, tz, p.y + STEP);
        if ((tx !== ox || tz !== oz) && this.terrainOK(tx, tz, p.y, ox, oz, gg) && col.penetration({ x: tx, z: tz }, p.y, HEIGHT, this.rad, STEP) <= 0.02) { p.x = tx; p.z = tz; g = gg; ok = true; break; }
      }
      if (!ok) { p.x = ox; p.z = oz; g = col.groundAt(ox, oz, p.y + STEP); }
    }
    if (this.grounded) {
      if (g >= p.y - DROP) {
        // a step up or down must leave room for the body: no climbing a stair edge into the
        // slab above it, no stepping off a ledge into the side of a wall
        if (g !== p.y && !this.noclip && !this.headroom(p, g, ox, oz)) {
          // (off a ledge of the ground itself: a little drop, the body clear of it by the time
          // the feet are down)
          col.banks = false;
          const ledge = g < p.y - 0.26 && this.headroom(p, g, ox, oz);
          col.banks = true;
          if (ledge) this.grounded = false; else { p.x = ox; p.z = oz; }
        } else p.y = g;
        this.vy = 0;
      } else this.grounded = false;
    }
    if (!this.grounded) {
      const v0 = this.vy; this.vy = fallen(v0, h);
      p.y += (v0 + this.vy) * 0.5 * h;
      if (this.vy > 0) {
        const c = col.ceilingAt(p.x, p.z, p.y + HEIGHT - 0.3);
        if (p.y + HEIGHT > c) { p.y = c - HEIGHT; this.vy = 0; }
      }
      // (still on the way up beside a step: the feet are carried onto it, the jump goes on)
      if (p.y <= g && this.vy > 0.4) { this.pop = (this.pop || 0) + g - p.y; p.y = g; } else if (p.y <= g) { if (g - p.y > 0.12) this.pop = (this.pop || 0) + g - p.y; p.y = g; this.landV = this.vy; this.vy = 0; this.grounded = true; this.landed = true; this.landEvent = (this.landEvent || 0) + 1; }
    }
    const wl = col.waterLevel(p.x, p.z);
    this.waterY = wl === null ? -99 : wl;
    this.inWater = wl !== null && p.y < wl ? 1 : 0;
    if (p.y < (col.under ? -60 : -20) && !col.cellar) {
      const sp = this.safeSpot ? this.safeSpot(p.x, p.z) : { x: p.x, z: p.z };
      this.teleport(sp.x, sp.z);
    }
  }

  // Terrain the feet can take from (ox, oz): no stepping up a wall higher than STEP, no
  // walking up ground steeper than about 42 degrees (kerbs and stairs are steps, not slopes)
  terrainOK(x, z, y, ox, oz, g) {
    if (g > y + STEP + 0.01) return false;
    const dx = x - ox, dz = z - oz, d = Math.hypot(dx, dz);
    if (d < 1e-5 || g <= y + 0.01) return true;
    const col = this.col, b = col.baseHeight(x, z, y);
    if (b < g - 1e-3) return true; // standing on a collider (stairs, platforms)
    // (and from the last of some steps onto the ground they lead up to: the slope under them
    // does not count)
    if (y > col.baseHeight(ox, oz, y) + 0.02) return true;
    const back = col.baseHeight(x - (dx / d) * 0.6, z - (dz / d) * 0.6);
    return (b - back) / 0.6 <= 0.9;
  }

  // Can the body stand at feet height y here? Nudges p sideways (a few cm) off an overhang edge
  // if that frees it; false when the move has to be refused.
  headroom(p, y, ox, oz) {
    const col = this.col;
    if (col.penetration(p, y, HEIGHT, this.rad, STEP) <= 0.02) return true;
    const q = { x: p.x, z: p.z };
    col.pushOut(q, y, HEIGHT, this.rad, STEP);
    if (col.depth <= 0.02 && Math.hypot(q.x - p.x, q.z - p.z) < 0.15 && Math.hypot(q.x - ox, q.z - oz) < 0.5) { p.x = q.x; p.z = q.z; return true; }
    return false;
  }

  tryClimbOut() {
    const p = this.pos;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
      for (const d of [1.2, 2.0, 2.8]) {
        const x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d;
        if (!this.col.inRiver(x, z)) {
          p.x = x + Math.sin(a) * 0.6; p.z = z + Math.cos(a) * 0.6;
          p.y = this.col.groundAt(p.x, p.z, 2);
          this.vy = 0; this.grounded = true;
          return true;
        }
      }
    }
    return false;
  }

  animate(dt, rain) {
    const c = this.char, A = this.anim;
    const umb = !(this.car && this.car.cycle) && (this.umbrella === 'on' || (this.umbrella === 'auto' && rain > 0.15));
    const steps = A.stepCount;
    const r = this.ride || {};
    // the body turned across the board's heading in a boardslide or a powerslide
    const SK = this.sk;
    const yt = !SK.on ? 0 : SK.grind && SK.grind.kind === 'board' ? SK.grind.side * Math.PI / 2 : SK.slide > 0 ? SK.slideSide * (Math.PI / 2) * Math.min(1, SK.slide * 1.2) : 0;
    this.yawOff += (yt - this.yawOff) * (1 - Math.exp(-14 * dt));
    if (Math.abs(this.yawOff) < 1e-4) this.yawOff = 0;
    A.update({
      dt, x: this.pos.x, y: this.pos.y, z: this.pos.z, speed: this.speed, want: this.moving ? this.want : 0, vx: this.vel.x, vz: this.vel.z, vy: this.vy,
      grounded: this.grounded, landed: !!this.landed, landV: this.landV, inWater: this.inWater, depth: (this.waterY ?? -99) - this.pos.y,
      facing: this.facing + this.yawOff, heading: this.facing, yaw: this.yaw, pitch: this.pitch, fp: this.fp, umbrella: umb, moving: this.moving,
      boardReq: this.req.board, phoneReq: this.req.phone, smokeReq: this.req.smoke, itemReq: this.req.item,
      throttle: !!r.throttle, brake: !!r.brake, pushTarget: r.pushTarget || CRUISE,
      posed: !!this.seat, scene: !!this.script || !!this.shot, seat: this.seat, where: this.where, car: !!this.car, air: this.air, rain, eye: this.eyeFor ? this.eyeFor() : null,
      jumpPrep: this.jumpT >= 0 ? Math.min(1, this.jumpT / 0.11) : 0, slope: this.grounded && this.speed > 0.4 ? this.slope || 0 : 0, pop: this.pop || 0,
    });
    this.pop = 0;
    this.req.board = this.req.phone = this.req.smoke = false; this.req.item = null;
    this.landed = false;
    if (A.notes.length) { for (const n of A.notes) this.msgs.push(n); A.notes.length = 0; }
    // root motion at the end of getting on / off the board
    A.board.consumeShift(_sh);
    if (_sh.x || _sh.y) {
      const c = Math.cos(this.facing) * SCALE, s = Math.sin(this.facing) * SCALE;
      this.pos.x += _sh.x * c + _sh.y * s; this.pos.z += -_sh.x * s + _sh.y * c;
      // (a wall in the way: the body is not thrown back by it, it eases over)
      const x = this.pos.x, z = this.pos.z; if (!this.noclip) this.col.pushOut(this.pos, this.pos.y, HEIGHT, this.rad, STEP);
      if (this.pos.x !== x || this.pos.z !== z) A.shiftRoot(this.pos.x - x, this.pos.z - z, this.facing);
    }
    // smoke follows the night like everything else
    c.props.smoke.light = 1 - 0.72 * U.uNight.value;
    // point sprites are sized in framebuffer pixels: keep the smoke the same size in the world
    if (this.cam) {
      const cv = this.canvas || (this.canvas = document.querySelector('canvas'));
      const hpx = cv ? cv.height : innerHeight;
      c.props.smoke.mat.uniforms.uScale.value = hpx / (2 * Math.tan((this.cam.fov * Math.PI) / 360));
    }
    if (A.stepCount !== steps && this.grounded && this.speed > 0.3) this.stepEvent++;
    this.phase = A.cycle * Math.PI * 2;
    // a faint albedo glow at night so the character never turns into a silhouette
    const k = 0.1 * U.uNight.value;
    c.night = k;
    if (c.fig.fp !== this.fp) c.fig.view(this.fp);
    c.root.visible = true; c.board.visible = true;
  }

  // Behind the car: a boom from above its middle, swung round behind it when the mouse has
  // been left alone a moment, pulled in where something is in the way, a little wider at speed.
  driveCamera(dt, camera) {
    const V = this.car, S = V.S, col = this.col;
    const near = 0.3;
    const k = Math.tan((camera.fov * Math.PI) / 360) * Math.sqrt(1 + camera.aspect * camera.aspect);
    const nearR = near * k + 0.03;
    if (this.lookIdle > 1.2 && Math.abs(V.u) > 1.5) {
      const e = 1 - Math.exp(-2.2 * dt);
      this.yaw += wrapA(V.yaw + (V.camB || 0) + Math.PI - this.yaw) * e;
      this.pitch += (-0.2 - this.pitch) * e * 0.6;
    }
    const hy = V.y + S.h + (V.cycle ? 0.32 : 0.5);
    if (this.drvPivY === undefined || Math.abs(hy - this.drvPivY) > 3) this.drvPivY = hy;
    this.drvPivY += (hy - this.drvPivY) * (1 - Math.exp(-8 * dt));
    const px = V.x, py = this.drvPivY, pz = V.z;
    const base = (V.cycle ? 3.9 : Math.max(4.8, (S.zMax - S.zMin) + 2.4)) * clamp(this.dist / 4.2, 0.55, 2.6);
    this.drvDist = this.drvDist === undefined ? base : lerp(this.drvDist, base, 1 - Math.exp(-8 * dt));
    const cp = Math.cos(this.pitch);
    const dx = Math.sin(this.yaw) * cp, dy = -Math.sin(this.pitch), dz = Math.cos(this.yaw) * cp;
    col.skipVeh = true;
    let want = col.cast(px, py, pz, dx, dy, dz, this.drvDist, nearR);
    col.skipVeh = false;
    if (want < this.camDist) { this.camDist = want; this.camHold = 0.3; }
    else if ((this.camHold = (this.camHold || 0) - dt) <= 0) this.camDist = lerp(this.camDist, want, 1 - Math.exp(-4 * dt));
    const cx = px + dx * this.camDist, cz = pz + dz * this.camDist;
    let cy = py + dy * this.camDist;
    const gy = col.groundAt(cx, cz, cy + 0.5);
    if (isFinite(gy) && cy < gy + 0.4) cy = gy + 0.4;
    const wl = col.waterLevel(cx, cz);
    if (wl !== null && cy < wl + 0.25) cy = wl + 0.25;
    camera.position.set(cx, cy, cz);
    camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    this.fitNear(camera, near, k, cx, cy, cz);
    const fov = (this.baseFov || camera.fov) + clamp((Math.abs(V.u) - 9) * 0.35, 0, 13);
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * (1 - Math.exp(-3 * dt)); camera.updateProjectionMatrix(); }
    this.char.root.visible = true;
  }

  // the near plane at its normal distance, shortened where the camera sits in a gap narrower
  // than the near plane (it would cut into the walls on both sides)
  fitNear(camera, near, k, x, y, z) {
    let n = near;
    if (!this.noclip) {
      const nearR = near * k + 0.03, c = this.col.clearance(x, y, z, nearR);
      if (c < nearR) n = Math.max(0.04, (c - 0.03) / k);
    }
    if (Math.abs(camera.near - n) > 1e-4) { camera.near = n; camera.updateProjectionMatrix(); }
  }

  // (a scene may have the camera: shop/camera.js)
  updateCamera(dt, camera) {
    const S = this.shot;
    if (S && S.hold(dt, camera)) { const n = S.near || 0.1; if (camera.near !== n) { camera.near = n; camera.updateProjectionMatrix(); } this.char.root.visible = !S.alone && !(S.S && S.S.hide && S.S.hide.char); return; }
    this.followCamera(dt, camera);
    if (S) S.back(dt, camera);
  }
  followCamera(dt, camera) {
    const p = this.pos, col = this.col;
    const near = this.fp ? 0.1 : 0.3;
    // radius of a sphere around the camera that holds its near plane: keeping that sphere out
    // of the geometry means the near plane never cuts into a wall, a stair or a ceiling
    const k = Math.tan((camera.fov * Math.PI) / 360) * Math.sqrt(1 + camera.aspect * camera.aspect);
    const nearR = near * k + 0.03;
    const free = this.noclip;

    if (this.fp) {
      // eyes of the animated body; vertical bob softened, a little roll from the lean
      const e = this.anim.eye;
      if (!this.fpEye || this.fpEye.distanceToSquared(e) > 4) this.fpEye = e.clone();
      if (this.anim.board.active && !this.anim.board.locked && !(this.where !== 'out')) {
        // on the board the eyes ride along level: what the hips and shoulders do in a push reaches
        // them softened, as the neck does it
        const o = this.fpOff || (this.fpOff = new THREE.Vector3().subVectors(this.fpEye, p)), k = 1 - Math.exp(-6 * dt), ky = 1 - Math.exp(-(this.grounded ? 7 : 16) * dt), gy = this.fpBase === undefined ? p.y : this.fpBase + (p.y - this.fpBase) * (1 - Math.exp(-(this.grounded ? 14 : 30) * dt));
        this.fpBase = Math.abs(gy - p.y) > 0.5 ? p.y : gy; o.x += (e.x - p.x - o.x) * k; o.z += (e.z - p.z - o.z) * k; o.y += (e.y - p.y - o.y) * ky; this.fpEye.set(p.x + o.x, this.fpBase + o.y, p.z + o.z);
      } else {
        this.fpOff = null; this.fpBase = undefined; this.fpEye.x = e.x; this.fpEye.z = e.z;
        this.fpEye.y = lerp(this.fpEye.y, e.y, 1 - Math.exp(-18 * dt));
      }
      // the phone coming out of the pocket: the eyes drop to it, as anyone's do (only on the
      // way out, only ever down; the mouse is free all along)
      const ph = this.anim.gear.ph;
      if (ph.state === 'on' && ph.t > 0.3 && ph.t < 1.4 && this.pitch > -0.62) this.pitch += (-0.62 - this.pitch) * (1 - Math.exp(-5 * dt));
      // (and into the backpack, as it comes round to the front)
      const bg = this.anim.items.pack; if (bg.on && bg.on.T.swing && bg.on.t > bg.on.T.swing[0] + 0.3 && bg.on.t < bg.on.grab && this.pitch > -0.84) this.pitch += (-0.84 - this.pitch) * (1 - Math.exp(-5 * dt));
      // the eyes turn about the neck rather than about themselves: looking down they come a
      // little forward and drop, as the head bows over the chest
      const th = -this.pitch, kth = th > 0 ? 1 : 0.4;
      const fw = 0.025 * Math.sin(th) * kth * SCALE, up = -0.05 * (1 - Math.cos(th)) * kth * SCALE;
      const fo = 0.02 + fw;
      let ex = this.fpEye.x - Math.sin(this.yaw) * fo, ez = this.fpEye.z - Math.cos(this.yaw) * fo;
      const ey = this.fpEye.y + up;
      // the head leans and bobs ahead of the collision capsule: never let the eye into a wall
      const vx = ex - p.x, vz = ez - p.z, l = Math.hypot(vx, vz);
      if (!free && l > 1e-3) {
        const t = col.cast(p.x, ey, p.z, vx / l, 0, vz / l, l, nearR);
        if (t < l) { ex = p.x + (vx / l) * t; ez = p.z + (vz / l) * t; }
      }
      camera.position.set(ex, ey, ez);
      camera.rotation.set(this.pitch, this.yaw, -this.anim.lean * 0.35, 'YXZ');
      // the view opens up when looking down: the eyes see far below where they point (the
      // legs, the shoes, the hands at the sides), much more than a game camera's narrow frame
      const dn = clamp((-this.pitch - 0.25) / 0.85, 0, 1);
      const fov = (this.fovSet || camera.fov) + 20 * dn * dn * (3 - 2 * dn);
      if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
      this.fitNear(camera, near, k, ex, ey, ez);
      this.camDist = 0;
      return;
    }
    // pivot at head height; its height follows the body with a short lag (at most 0.3 m) so
    // curbs, steps and landings don't jolt the view
    const hy = p.y + 1.55 * SCALE;
    if (this.pivY === undefined || Math.abs(hy - this.pivY) > 3) this.pivY = hy;
    this.pivY += (hy - this.pivY) * (1 - Math.exp(-14 * dt));
    this.pivY = clamp(this.pivY, hy - 0.3, hy + 0.3);
    let py = this.pivY - (this.viewLow || 0);
    // ...but never above a low ceiling (a stair flight overhead, a corridor slab)
    if (!free && py > p.y + 1.0) py = p.y + 1.0 + col.cast(p.x, p.y + 1.0, p.z, 0, 1, 0, py - p.y - 1.0, nearR);
    // over the right shoulder, pulled in at once where a wall is beside the head, eased back out
    const sx = Math.cos(this.yaw), sz = -Math.sin(this.yaw);
    let sh = SHOULDER;
    if (!free) sh = clamp(col.cast(p.x, py, p.z, sx, 0, sz, SHOULDER, nearR), 0, SHOULDER);
    this.shoulder = this.shoulder === undefined || sh < this.shoulder ? sh : lerp(this.shoulder, sh, 1 - Math.exp(-6 * dt));
    let ox = p.x + sx * this.shoulder, oz = p.z + sz * this.shoulder;
    // the head can be closer to a wall than the camera's radius (body pressed against it): nudge
    // the pivot out a few centimetres so even the closest camera keeps its near plane clear
    if (!free) {
      const q = this._pv || (this._pv = { x: 0, z: 0 });
      q.x = ox; q.z = oz;
      col.pushOut(q, py - nearR, 2 * nearR, nearR, 0);
      if (Math.hypot(q.x - ox, q.z - oz) < 0.2) { ox = q.x; oz = q.z; }
    }
    // zoom eases toward the wheel setting
    this.distS = this.distS === undefined ? this.dist : lerp(this.distS, this.dist, 1 - Math.exp(-10 * dt));
    const cp = Math.cos(this.pitch);
    const dx = Math.sin(this.yaw) * cp, dy = -Math.sin(this.pitch), dz = Math.cos(this.yaw) * cp;
    // swept sphere from the pivot back to the wanted distance; it ignores poles, thin rails and
    // low clutter, which only flicker past
    let want = free ? this.distS : col.cast(ox, py, oz, dx, dy, dz, Math.min(this.distS, this.distCap), nearR);
    if (!free && dy > 0 && this.camCeil < Infinity) want = Math.min(want, Math.max(0, (this.camCeil - nearR - py) / dy));
    // pull in at once (never show the inside of a wall); hold a moment before easing back out so
    // passing a pillar or a doorway doesn't pump the view in and out
    if (want < this.camDist) { this.camDist = want; this.camHold = 0.3; }
    else if ((this.camHold = (this.camHold || 0) - dt) <= 0) this.camDist = lerp(this.camDist, want, 1 - Math.exp(-4 * dt));
    let cy = py + dy * this.camDist;
    const cx = ox + dx * this.camDist, cz = oz + dz * this.camDist;
    // stay above the water surface (looking up from a quay or a pier)
    const wl = col.waterLevel(cx, cz);
    if (wl !== null && cy < wl + 0.25 && py > wl + 0.25) cy = wl + 0.25;
    camera.position.set(cx, cy, cz);
    camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    // back to the set field of view after first person looked down
    { const f = this.fovSet + (this.fovAdd || 0); if (this.fovSet && Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); } }
    this.fitNear(camera, near, k, cx, cy, cz);
    this.char.root.visible = this.camDist > 0.7;
    if (this.camDist <= 0.7 && !this.anim.board.active) this.char.board.visible = false; // (what is on the back goes with the body)
  }
}

// Keyboard / mouse / gamepad input
export class Input {
  constructor(el) {
    this.keys = new Set();
    this.justPressed = new Set();
    this.lookX = 0; this.lookY = 0; this.zoom = 0;
    this.sens = 0.0022;
    this.invertY = false;
    this.enabled = true;
    this.gpRun = false;
    this.gpMove = { x: 0, y: 0 };
    // inside the native Mac player every key the page leaves alone would make the system beep
    const nativeApp = /TokyoNightsApp/.test(navigator.userAgent);
    addEventListener('keydown', (e) => {
      if (nativeApp && !e.metaKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target && e.target.tagName)) e.preventDefault();
      if (!this.enabled) return;
      if (!this.keys.has(e.code)) this.justPressed.add(e.code);
      this.keys.add(e.code);
      if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code)) e.preventDefault();
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    // mouse look: the mouse alone turns the camera, no button held. In the Mac player the
    // window captures the mouse itself (macos/player/main.c: the cursor is hidden and held, and
    // its movements arrive through window.__tnLook); in a browser, pointer lock. Where neither
    // is granted, every movement over the game turns it and the cursor is hidden; holding it at
    // the window's edge keeps turning.
    const NB = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.tnMouse;
    this.native = !!NB;
    this.captured = false;     // the mouse is ours: native capture or pointer lock
    this.free = false;         // the fallback (neither works)
    this.lockFails = 0; this.onFreeMode = null;
    this.edge = { x: 0, y: 0 };
    window.__tnLook = (dx, dy) => { if (this.captured && this.enabled) { this.lookX += dx / 100; this.lookY += dy / 100; } };
    window.__tnLookLost = () => { this.captured = false; };
    const goFree = () => {
      if (this.free) return;
      this.free = true; document.body.classList.add('freelook');
      if (this.onFreeMode) this.onFreeMode();
    };
    // gesture: asked from a click or a key press (a browser refuses pointer lock otherwise, which
    // is no reason to give up on it)
    this.requestLock = (gesture = false) => {
      if (!this.enabled || this.captured) return;
      if (NB) { NB.postMessage('lock'); this.captured = true; return; }
      if (this.free) return;
      if (!el.requestPointerLock) { goFree(); return; }
      const failed = () => { if (!this.captured && gesture && ++this.lockFails >= 2) goFree(); };
      try { const p = el.requestPointerLock(); if (p && p.catch) p.catch(failed); } catch (e) { failed(); }
      clearTimeout(this.lockT);
      if (gesture) this.lockT = setTimeout(() => { if (!this.captured && this.enabled) failed(); }, 1500);
    };
    this.release = () => {
      if (NB) { if (this.captured) NB.postMessage('unlock'); this.captured = false; return; }
      if (document.pointerLockElement) document.exitPointerLock();
    };
    document.addEventListener('pointerlockerror', () => {});
    document.addEventListener('pointerlockchange', () => { this.captured = document.pointerLockElement === el; this.lockAt = performance.now(); if (this.captured) clearTimeout(this.lockT); });
    el.addEventListener('mousedown', () => { if (this.enabled && !this.captured) this.requestLock(true); });
    // a key press counts as a gesture too (not Escape, which opens the menu)
    addEventListener('keydown', (e) => { if (this.enabled && !this.captured && !this.free && e.code !== 'Escape' && this.wantLock && this.wantLock()) this.requestLock(true); });
    addEventListener('mousemove', (e) => {
      if (!this.enabled) return;
      // (just after the mouse was taken some browsers report the way to the middle of the window as a movement)
      if (this.captured && !NB && performance.now() - (this.lockAt || 0) < 120 && Math.abs(e.movementX) + Math.abs(e.movementY) > 120) return;
      if (this.captured && !NB) { this.lookX += e.movementX; this.lookY += e.movementY; }
      else if (this.free) {
        this.lookX += e.movementX || 0; this.lookY += e.movementY || 0;
        const w = innerWidth, h = innerHeight, m = 0.035;
        this.edge.x = e.clientX < w * m ? -1 : e.clientX > w * (1 - m) ? 1 : 0;
        this.edge.y = e.clientY < h * m ? -1 : e.clientY > h * (1 - m) ? 1 : 0;
      }
    });
    document.addEventListener('mouseleave', () => { this.edge.x = this.edge.y = 0; });
    // no browser or system menu on right click, anywhere in the game
    addEventListener('contextmenu', (e) => e.preventDefault(), true);
    addEventListener('dragstart', (e) => e.preventDefault(), true);
    addEventListener('wheel', (e) => { if (this.enabled) this.zoom += e.deltaY; }, { passive: true });
  }
  down(c) { return this.keys.has(c); }
  pressed(c) { return this.justPressed.has(c); }
  endFrame() { this.justPressed.clear(); }
  // the camera's share of the mouse: nothing while a selection wheel has it (frozen)
  consumeLook(dt = 1 / 60) {
    if (this.frozen) return { x: 0, y: 0 };
    return this.takeLook(dt);
  }
  // (the pad's stick, for pointing in the bag)
  gpLook = { x: 0, y: 0 };
  takeLook(dt = 1 / 60) {
    // the fallback: the cursor held at the window's edge keeps turning
    if (this.free && this.enabled) { this.lookX += this.edge.x * 900 * dt; this.lookY += this.edge.y * 450 * dt; }
    const l = { x: this.lookX, y: this.lookY };
    this.lookX = 0; this.lookY = 0;
    return l;
  }
  consumeZoom() { if (this.frozen) return 0; const z = this.zoom; this.zoom = 0; return z; }
  moveVec() {
    let x = 0, y = 0;
    if (this.enabled) {
      if (this.down('KeyW') || this.down('ArrowUp')) y += 1;
      if (this.down('KeyS') || this.down('ArrowDown')) y -= 1;
      if (this.down('KeyD') || this.down('ArrowRight')) x += 1;
      if (this.down('KeyA') || this.down('ArrowLeft')) x -= 1;
      x += this.gpMove.x; y += this.gpMove.y;
    }
    const len = Math.min(1, Math.hypot(x, y));
    return { x, y, len };
  }
  pollGamepad(dt) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = pads && [...pads].find((p) => p);
    if (!gp) { this.gpMove.x = this.gpMove.y = 0; this.gpRun = false; this.gp = null; return; }
    const dz = (v) => (Math.abs(v) < 0.15 ? 0 : v);
    this.gpMove.x = dz(gp.axes[0]); this.gpMove.y = -dz(gp.axes[1]);
    this.lookX += dz(gp.axes[2]) * 900 * dt; this.lookY += dz(gp.axes[3]) * 600 * dt;
    this.gpRun = gp.buttons[10] && gp.buttons[10].pressed || (gp.buttons[7] && gp.buttons[7].value > 0.4);
    // driving: the triggers are the pedals, the left stick steers, A the handbrake, LB the horn
    const bv = (i) => (gp.buttons[i] ? gp.buttons[i].value || (gp.buttons[i].pressed ? 1 : 0) : 0);
    this.gp = this.gp || {};
    this.gp.rt = bv(7); this.gp.lt = bv(6); this.gp.lx = dz(gp.axes[0]); this.gp.hand = bv(0) > 0.5; this.gp.horn = bv(4) > 0.5;
    const btn = (i, code) => { const b = gp.buttons[i]; const was = this['_gp' + i]; this['_gp' + i] = b && b.pressed; if (b && b.pressed && !was) this.justPressed.add(code); };
    const hold = (i, code) => { const b = gp.buttons[i], on = !!(b && b.pressed), was = this['_gh' + i]; this['_gh' + i] = on; if (on && !was) { this.keys.add(code); this.justPressed.add(code); } else if (!on && was) this.keys.delete(code); };
    btn(0, 'Space'); btn(2, 'KeyE'); btn(3, 'KeyV'); btn(9, 'Escape'); btn(8, 'KeyM');
    // the bag: B or d-pad left (held like the key); the right stick points, LB and RB turn its pages
    this.gpLook.x = dz(gp.axes[2]); this.gpLook.y = dz(gp.axes[3]);
    hold(1, 'Tab'); hold(14, 'Tab');
    btn(5, 'PageNext'); btn(4, 'PagePrev');
  }
}
