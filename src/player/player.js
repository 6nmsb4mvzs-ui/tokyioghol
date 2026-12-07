// Player: capsule physics against the collision world, the skinned character
// (built in model.js), third/first-person camera with collision.
import * as THREE from 'three';
import { clamp, lerp } from '../core/rng.js';
import { buildCharacter } from './model.js';
import { Animator, EMOTE_KEYS } from './anim.js';
import { U } from '../gfx/materials.js';

export { buildCharacter };

const R = 0.32, HEIGHT = 1.75, STEP = 0.5;
const WALK = 1.9, RUN = 6.2, SPRINT = 9.0;
const CRUISE = 7.2, BOMB = 10.5;          // skateboard push targets
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const _sh = new THREE.Vector2();

export class Player {
  constructor(scene, collision, input) {
    this.col = collision;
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
    this.char = buildCharacter();
    scene.add(this.char.root);
    scene.add(this.char.world);
    this.anim = new Animator(this.char);
    this.boardSpeed = 0;
    this.req = { board: false, phone: false, smoke: false };
    this.landV = 0;
    this.camPos = new THREE.Vector3();
    this.camDist = this.dist;
    this.inWater = 0;
    this.umbrella = 'auto';
    this.stepEvent = 0;
    this.noclip = false;
  }

  teleport(x, z) {
    this.pos.set(x, 0, z);
    this.pos.y = this.col.groundAt(x, z, 200) ;
    if (this.pos.y > 30) this.pos.y = this.col.groundAt(x, z, 1);
    this.vy = 0; this.vel.set(0, 0, 0);
  }

  update(dt, camera, rain) {
    this.cam = camera;
    const inp = this.input;
    // --- look
    const look = inp.consumeLook();
    this.yaw -= look.x * inp.sens;
    this.pitch = clamp(this.pitch - look.y * inp.sens * (inp.invertY ? -1 : 1), -1.35, 1.2);
    this.dist = clamp(this.dist + inp.consumeZoom() * 0.004, 1.6, 14);
    if (inp.pressed('KeyV')) this.fp = !this.fp;
    if (inp.pressed('KeyU')) this.umbrella = this.umbrella === 'auto' ? 'off' : this.umbrella === 'off' ? 'on' : 'auto';
    EMOTE_KEYS.forEach((name, i) => { if (inp.pressed('Digit' + (i + 1))) this.anim.playEmote(name); });
    if (inp.pressed('KeyB')) this.req.board = true;
    if (inp.pressed('Digit7')) this.req.phone = true;
    if (inp.pressed('Digit8')) this.req.smoke = true;
    // --- move
    const Bd = this.anim.board;
    const mv = inp.moveVec();
    const run = inp.down('ShiftLeft') || inp.down('ShiftRight') || inp.gpRun;
    const sprint = run && inp.down('ControlLeft');
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw);
    const rx = -fz, rz = fx;
    let dx = 0, dz = 0;
    if (mv.len > 0.01) { dx = (fx * mv.y + rx * mv.x) / mv.len; dz = (fz * mv.y + rz * mv.x) / mv.len; }
    this.ride = { throttle: false, brake: false, pushTarget: run ? BOMB : CRUISE };
    if (Bd.riding) {
      // skateboard: carve towards the camera-relative input direction, push when roughly
      // facing it, S (or getting off) brakes
      const brake = inp.down('KeyS') || inp.down('ArrowDown');
      const steerIn = (mv.y > 0.01 || Math.abs(mv.x) > 0.01) && !brake;
      if (steerIn) {
        const d = wrapA(Math.atan2(dx, dz) - this.facing);
        const rate = lerp(2.8, 1.5, clamp(this.boardSpeed / 10, 0, 1));
        this.facing += clamp(d, -rate * dt, rate * dt);
        this.ride.throttle = Math.abs(d) < 1.3;
      }
      this.ride.brake = brake;
      let sp = this.boardSpeed;
      if (Bd.pushK > 0 && sp < this.ride.pushTarget) sp += 4.6 * dt;
      sp -= (0.14 + 0.0016 * sp * sp) * dt;
      sp -= 5.5 * Bd.brakeK * dt;
      this.boardSpeed = Math.max(0, sp);
      this.vel.x = Math.sin(this.facing) * this.boardSpeed;
      this.vel.z = Math.cos(this.facing) * this.boardSpeed;
      if (inp.pressed('Space') && this.grounded) { this.vy = 4.7; this.grounded = false; }
    } else if (Bd.locked) {
      // getting on or off: stand still
      this.boardSpeed = Math.max(0, this.boardSpeed - 6 * dt);
      const k = 1 - Math.exp(-10 * dt);
      this.vel.x = lerp(this.vel.x, 0, k); this.vel.z = lerp(this.vel.z, 0, k);
    } else {
      this.boardSpeed = 0;
      const target = mv.len > 0.01 ? (sprint ? SPRINT : run ? RUN : WALK) * Math.min(1, mv.len) : 0;
      const water = this.inWater > 0 ? 0.45 : 1;
      const accel = this.grounded ? 12 : 3;
      this.vel.x = lerp(this.vel.x, dx * target * water, 1 - Math.exp(-accel * dt));
      this.vel.z = lerp(this.vel.z, dz * target * water, 1 - Math.exp(-accel * dt));
      if (this.fp) this.facing = this.yaw + Math.PI;
      else if (mv.len > 0.01) {
        const want = Math.atan2(dx, dz);
        let d = want - this.facing;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        this.facing += d * (1 - Math.exp(-12 * dt));
      }
      if (inp.pressed('Space') && (this.grounded || this.inWater > 0)) {
        if (this.inWater > 0 && this.tryClimbOut()) { /* climbed */ }
        else if (this.grounded) { this.vy = 5.2; this.grounded = false; }
      }
    }
    // --- integrate with substeps
    const ox = this.pos.x, oz = this.pos.z;
    const sub = Math.max(1, Math.ceil((Math.hypot(this.vel.x, this.vel.z) * dt) / 0.25));
    const h = dt / sub;
    for (let k = 0; k < sub; k++) this.step(h);
    if (Bd.riding && dt > 0) {
      // bumping into things costs speed
      const along = ((this.pos.x - ox) * Math.sin(this.facing) + (this.pos.z - oz) * Math.cos(this.facing)) / dt;
      if (along < this.boardSpeed - 0.05) this.boardSpeed = Math.max(0, along);
    }
    this.speed = Math.hypot(this.vel.x, this.vel.z);
    // --- animate
    this.moving = (mv.len > 0.01 && !Bd.locked) || !this.grounded;
    this.animate(dt, rain);
    // --- camera
    this.updateCamera(dt, camera);
  }

  step(h) {
    const col = this.col, p = this.pos;
    const ox = p.x, oz = p.z;
    p.x += this.vel.x * h; p.z += this.vel.z * h;
    if (!this.noclip) {
      col.pushOut(p, p.y, HEIGHT, R, STEP);
      // in a channel or off a sea wall: stay in the water until climbing out (a beach or a
      // slipway can simply be walked up)
      if (p.y < -1 && !col.inRiver(p.x, p.z) && col.groundAt(p.x, p.z, p.y + STEP) > p.y + STEP) {
        if (col.inRiver(p.x, oz)) p.z = oz; else if (col.inRiver(ox, p.z)) p.x = ox; else { p.x = ox; p.z = oz; }
      }
    }
    const g = col.groundAt(p.x, p.z, p.y + STEP);
    if (this.grounded) {
      if (g >= p.y - 0.6) { p.y = g; this.vy = 0; }
      else this.grounded = false;
    }
    if (!this.grounded) {
      this.vy -= 18 * h;
      p.y += this.vy * h;
      if (this.vy > 0) {
        const c = col.ceilingAt(p.x, p.z, p.y + HEIGHT - 0.3);
        if (p.y + HEIGHT > c) { p.y = c - HEIGHT; this.vy = 0; }
      }
      if (p.y <= g) { p.y = g; this.landV = this.vy; this.vy = 0; this.grounded = true; this.landed = true; }
    }
    const wl = col.waterLevel(p.x, p.z);
    this.waterY = wl === null ? -99 : wl;
    this.inWater = wl !== null && p.y < wl ? 1 : 0;
    if (p.y < -20) {
      const sp = this.safeSpot ? this.safeSpot(p.x, p.z) : { x: p.x, z: p.z };
      this.teleport(sp.x, sp.z);
    }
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
    const umb = this.umbrella === 'on' || (this.umbrella === 'auto' && rain > 0.15);
    const steps = A.stepCount;
    const r = this.ride || {};
    A.update({
      dt, x: this.pos.x, y: this.pos.y, z: this.pos.z, speed: this.speed, vx: this.vel.x, vz: this.vel.z, vy: this.vy,
      grounded: this.grounded, landed: !!this.landed, landV: this.landV, inWater: this.inWater, depth: (this.waterY ?? -99) - this.pos.y,
      facing: this.facing, yaw: this.yaw, pitch: this.pitch, fp: this.fp, umbrella: umb, moving: this.moving,
      boardReq: this.req.board, phoneReq: this.req.phone, smokeReq: this.req.smoke,
      throttle: !!r.throttle, brake: !!r.brake, pushTarget: r.pushTarget || CRUISE,
    });
    this.req.board = this.req.phone = this.req.smoke = false;
    this.landed = false;
    // root motion at the end of getting on / off the board
    A.board.consumeShift(_sh);
    if (_sh.x || _sh.y) {
      const c = Math.cos(this.facing), s = Math.sin(this.facing);
      this.pos.x += _sh.x * c + _sh.y * s; this.pos.z += -_sh.x * s + _sh.y * c;
      if (!this.noclip) this.col.pushOut(this.pos, this.pos.y, HEIGHT, R, STEP);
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
    if (c.mats[0].emissiveIntensity !== k) { c.mats[0].emissiveIntensity = k; c.mats[1].emissiveIntensity = k; }
    c.root.visible = true;
  }

  updateCamera(dt, camera) {
    const p = this.pos;
    const near = this.fp ? 0.1 : 0.3;
    if (camera.near !== near) { camera.near = near; camera.updateProjectionMatrix(); }
    if (this.fp) {
      // eyes of the animated body; vertical bob softened, a little roll from the lean
      const e = this.anim.eye;
      if (!this.fpEye || this.fpEye.distanceToSquared(e) > 4) this.fpEye = e.clone();
      this.fpEye.x = e.x; this.fpEye.z = e.z;
      this.fpEye.y = lerp(this.fpEye.y, e.y, 1 - Math.exp(-18 * dt));
      camera.position.copy(this.fpEye).addScaledVector(new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)), 0.02);
      camera.rotation.set(this.pitch, this.yaw, -this.anim.lean * 0.35, 'YXZ');
      return;
    }
    const pivot = new THREE.Vector3(p.x, p.y + 1.55, p.z);
    // over the shoulder
    const sx = Math.cos(this.yaw) * 0.35, sz = -Math.sin(this.yaw) * 0.35;
    pivot.x += sx; pivot.z += sz;
    const cp = Math.cos(this.pitch);
    const dir = new THREE.Vector3(Math.sin(this.yaw) * cp, -Math.sin(this.pitch), Math.cos(this.yaw) * cp);
    let d = this.col.ray(pivot.x, pivot.y, pivot.z, dir.x, dir.y, dir.z, this.dist + 0.3) - 0.3;
    d = Math.max(0.4, d);
    this.camDist = d < this.camDist ? d : lerp(this.camDist, d, 1 - Math.exp(-4 * dt));
    camera.position.copy(pivot).addScaledVector(dir, this.camDist);
    camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    this.char.root.visible = this.camDist > 0.7;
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
    this.locked = false;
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
    // mouse look: pointer lock, or click-and-drag where the window won't capture the mouse
    this.lockFails = 0; this.dragging = false; this.onDragMode = null;
    const lockFailed = () => { if (this.locked) return; if (++this.lockFails === 1 && this.onDragMode) this.onDragMode(); };
    this.requestLock = () => {
      if (this.locked || this.lockFails >= 3 || !el.requestPointerLock) { if (!el.requestPointerLock) lockFailed(); return; }
      try { const p = el.requestPointerLock(); if (p && p.catch) p.catch(lockFailed); } catch (e) { lockFailed(); }
      clearTimeout(this.lockT);
      this.lockT = setTimeout(() => { if (!this.locked && this.enabled) lockFailed(); }, 900);
    };
    document.addEventListener('pointerlockerror', lockFailed);
    el.addEventListener('mousedown', (e) => {
      if (!this.enabled) return;
      if (!this.locked) this.requestLock();
      if (e.button === 0 || e.button === 2) this.dragging = true;
    });
    addEventListener('mouseup', () => { this.dragging = false; });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === el; if (this.locked) clearTimeout(this.lockT); });
    addEventListener('mousemove', (e) => {
      if (this.locked || (this.dragging && this.lockFails > 0 && this.enabled)) { this.lookX += e.movementX; this.lookY += e.movementY; }
    });
    addEventListener('wheel', (e) => { if (this.enabled) this.zoom += e.deltaY; }, { passive: true });
  }
  down(c) { return this.keys.has(c); }
  pressed(c) { return this.justPressed.has(c); }
  endFrame() { this.justPressed.clear(); }
  consumeLook() {
    const l = { x: this.lookX, y: this.lookY };
    this.lookX = 0; this.lookY = 0;
    return l;
  }
  consumeZoom() { const z = this.zoom; this.zoom = 0; return z; }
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
    if (!gp) { this.gpMove.x = this.gpMove.y = 0; this.gpRun = false; return; }
    const dz = (v) => (Math.abs(v) < 0.15 ? 0 : v);
    this.gpMove.x = dz(gp.axes[0]); this.gpMove.y = -dz(gp.axes[1]);
    this.lookX += dz(gp.axes[2]) * 900 * dt; this.lookY += dz(gp.axes[3]) * 600 * dt;
    this.gpRun = gp.buttons[10] && gp.buttons[10].pressed || (gp.buttons[7] && gp.buttons[7].value > 0.4);
    const btn = (i, code) => { const b = gp.buttons[i]; const was = this['_gp' + i]; this['_gp' + i] = b && b.pressed; if (b && b.pressed && !was) this.justPressed.add(code); };
    btn(0, 'Space'); btn(3, 'KeyV'); btn(9, 'Escape'); btn(8, 'KeyM'); btn(1, 'KeyB'); btn(14, 'Digit7'); btn(15, 'Digit8');
  }
}
