// Player: capsule physics against the collision world, procedural low-poly character,
// third/first-person camera with collision.
import * as THREE from 'three';
import { RIVER } from '../world/layout.js';
import { clamp, lerp } from '../core/rng.js';

const R = 0.32, HEIGHT = 1.75, STEP = 0.5;
const WALK = 2.4, RUN = 6.2, SPRINT = 9.0;

function part(w, h, d, color, oy = -h / 2) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(0, oy, 0);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
  m.castShadow = true;
  return m;
}

export function buildCharacter(o = {}) {
  const root = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 0.95; root.add(hips);
  const jacket = o.jacket || '#2a2f3a', pants = o.pants || '#22252c', skin = o.skin || '#e0b896', hair = o.hair || '#1a1412', shoes = o.shoes || '#e8e8e8';
  const torso = new THREE.Group(); hips.add(torso);
  const chest = part(0.42, 0.56, 0.24, jacket, 0.28); torso.add(chest);
  const hood = part(0.34, 0.1, 0.12, jacket, 0.05); hood.position.set(0, 0.52, -0.12); torso.add(hood);
  const neck = part(0.1, 0.08, 0.1, skin, 0.04); neck.position.y = 0.56; torso.add(neck);
  const head = new THREE.Group(); head.position.y = 0.62; torso.add(head);
  head.add(part(0.22, 0.25, 0.24, skin, 0.125));
  const hairM = part(0.24, 0.12, 0.26, hair, 0.06); hairM.position.y = 0.2; head.add(hairM);
  const hairB = part(0.24, 0.16, 0.06, hair, 0.08); hairB.position.set(0, 0.08, -0.11); head.add(hairB);
  const limb = (x, y, len, w, col, endCol) => {
    const g = new THREE.Group(); g.position.set(x, y, 0);
    const up = part(w, len / 2, w, col); g.add(up);
    const low = new THREE.Group(); low.position.y = -len / 2; g.add(low);
    low.add(part(w * 0.9, len / 2, w * 0.9, col));
    const end = part(w * (endCol === shoes ? 1.05 : 0.8), 0.1, endCol === shoes ? w * 1.9 : w * 0.8, endCol, -0.05);
    end.position.set(0, -len / 2, endCol === shoes ? w * 0.4 : 0);
    low.add(end);
    return { g, low };
  };
  const armL = limb(-0.27, 0.52, 0.62, 0.11, jacket, skin), armR = limb(0.27, 0.52, 0.62, 0.11, jacket, skin);
  torso.add(armL.g, armR.g);
  const legL = limb(-0.11, 0, 0.88, 0.15, pants, shoes), legR = limb(0.11, 0, 0.88, 0.15, pants, shoes);
  hips.add(legL.g, legR.g);
  // backpack
  const bag = part(0.32, 0.38, 0.14, o.bag || '#3a4a3a', 0.19); bag.position.set(0, 0.1, -0.19); torso.add(bag);
  // clear umbrella (shown in rain)
  const umb = new THREE.Group();
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 4, 0, Math.PI * 2, 0, Math.PI * 0.42),
    new THREE.MeshStandardMaterial({ color: '#e8f0f4', transparent: true, opacity: 0.32, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }));
  canopy.position.y = 0.55;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.95, 4), new THREE.MeshStandardMaterial({ color: '#dddddd' }));
  shaft.position.y = 0.1;
  umb.add(canopy, shaft);
  umb.position.set(0.04, -0.05, 0.12);
  armR.low.add(umb);
  umb.visible = false;
  return { root, hips, torso, head, armL, armR, legL, legR, umb };
}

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
    const inp = this.input;
    // --- look
    const look = inp.consumeLook();
    this.yaw -= look.x * inp.sens;
    this.pitch = clamp(this.pitch - look.y * inp.sens * (inp.invertY ? -1 : 1), -1.35, 1.2);
    this.dist = clamp(this.dist + inp.consumeZoom() * 0.004, 1.6, 14);
    if (inp.pressed('KeyV')) this.fp = !this.fp;
    if (inp.pressed('KeyU')) this.umbrella = this.umbrella === 'auto' ? 'off' : this.umbrella === 'off' ? 'on' : 'auto';
    // --- move
    const mv = inp.moveVec();
    const run = inp.down('ShiftLeft') || inp.down('ShiftRight') || inp.gpRun;
    const sprint = run && inp.down('ControlLeft');
    const target = mv.len > 0.01 ? (sprint ? SPRINT : run ? RUN : WALK) * Math.min(1, mv.len) : 0;
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw);
    const rx = -fz, rz = fx;
    let dx = 0, dz = 0;
    if (mv.len > 0.01) { dx = (fx * mv.y + rx * mv.x) / mv.len; dz = (fz * mv.y + rz * mv.x) / mv.len; }
    const water = this.inWater > 0 ? 0.45 : 1;
    const accel = this.grounded ? 12 : 3;
    this.vel.x = lerp(this.vel.x, dx * target * water, 1 - Math.exp(-accel * dt));
    this.vel.z = lerp(this.vel.z, dz * target * water, 1 - Math.exp(-accel * dt));
    if (mv.len > 0.01) {
      const want = Math.atan2(dx, dz);
      let d = want - this.facing;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      this.facing += d * (1 - Math.exp(-12 * dt));
    }
    if (inp.pressed('Space') && (this.grounded || this.inWater > 0)) {
      if (this.inWater > 0 && this.tryClimbOut()) { /* climbed */ }
      else if (this.grounded) { this.vy = 5.2; this.grounded = false; }
    }
    // --- integrate with substeps
    const sub = Math.max(1, Math.ceil((Math.hypot(this.vel.x, this.vel.z) * dt) / 0.25));
    const h = dt / sub;
    for (let k = 0; k < sub; k++) this.step(h);
    this.speed = Math.hypot(this.vel.x, this.vel.z);
    // --- animate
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
      // stay in the river channel until climbing out
      if (p.y < -1 && !col.inRiver(p.x, p.z)) {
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
      if (p.y <= g) { p.y = g; this.vy = 0; this.grounded = true; this.landed = true; }
    }
    this.inWater = col.inRiver(p.x, p.z) && p.y < RIVER.water ? 1 : 0;
    if (p.y < -20) this.teleport(-578, 236);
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
    const c = this.char;
    c.root.position.copy(this.pos);
    if (this.inWater) c.root.position.y = this.pos.y;
    c.root.rotation.y = this.facing;
    const sp = this.speed;
    const runK = clamp((sp - WALK) / (RUN - WALK), 0, 1);
    const prev = this.phase;
    this.phase += dt * (sp > 0.1 ? lerp(7.5, 11, runK) * Math.min(1, sp / WALK) * 0.9 : 0);
    if (Math.floor(prev / Math.PI) !== Math.floor(this.phase / Math.PI) && this.grounded && sp > 0.3) this.stepEvent++;
    const amp = clamp(sp / WALK, 0, 1) * lerp(0.55, 0.95, runK);
    const s = Math.sin(this.phase);
    const air = !this.grounded;
    c.legL.g.rotation.x = air ? -0.6 : s * amp;
    c.legR.g.rotation.x = air ? 0.3 : -s * amp;
    c.legL.low.rotation.x = air ? 0.9 : Math.max(0, -Math.cos(this.phase)) * amp * 1.3;
    c.legR.low.rotation.x = air ? 0.4 : Math.max(0, Math.cos(this.phase)) * amp * 1.3;
    const umb = this.umbrella === 'on' || (this.umbrella === 'auto' && rain > 0.15);
    c.umb.visible = umb;
    c.armL.g.rotation.x = air ? -2.4 : -s * amp * 0.9;
    c.armL.low.rotation.x = -0.25 - runK * 0.9;
    if (umb) { c.armR.g.rotation.x = -0.9; c.armR.low.rotation.x = -0.65; c.armR.g.rotation.z = 0.15; }
    else { c.armR.g.rotation.x = air ? -2.4 : s * amp * 0.9; c.armR.low.rotation.x = -0.25 - runK * 0.9; c.armR.g.rotation.z = 0; }
    c.umb.rotation.x = umb ? 1.55 : 0;
    c.torso.rotation.x = runK * 0.22;
    c.hips.position.y = 0.95 + (sp > 0.1 ? Math.abs(Math.cos(this.phase)) * 0.05 * amp : Math.sin(performance.now() * 0.002) * 0.006);
    c.root.visible = !this.fp;
  }

  updateCamera(dt, camera) {
    const p = this.pos;
    if (this.fp) {
      camera.position.set(p.x, p.y + 1.62 + Math.sin(this.phase * 2) * 0.03 * Math.min(1, this.speed / 3), p.z);
      camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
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
    addEventListener('keydown', (e) => {
      if (!this.enabled) return;
      if (!this.keys.has(e.code)) this.justPressed.add(e.code);
      this.keys.add(e.code);
      if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code)) e.preventDefault();
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    el.addEventListener('mousedown', () => { if (this.enabled && !this.locked) el.requestPointerLock && el.requestPointerLock(); });
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === el; });
    addEventListener('mousemove', (e) => { if (this.locked) { this.lookX += e.movementX; this.lookY += e.movementY; } });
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
    btn(0, 'Space'); btn(3, 'KeyV'); btn(9, 'Escape'); btn(8, 'KeyM');
  }
}
