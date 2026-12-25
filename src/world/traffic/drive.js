// A car the player can drive (or that stands parked, ready to be driven): a body on four
// wheels with a small vehicle model under it.
//
// Physics: a single-track (bicycle) model in the car's own frame (u forward, w to the left,
// r the yaw rate). The engine has the real car's power, its torque over the revs by the kind of
// engine (a turbo needs a moment to build up its boost) and an automatic gearbox; the drive
// goes to the front, the rear or all four wheels. Each axle can only hold so much between the
// tyres and the road, the weight on it times the grip (less in the wet): what goes into pushing
// the car on is missing sideways, so a strong rear-wheel drive steps out under power, and any
// car does with the handbrake pulled. The front wheels are kept pointing where the car goes
// (the counter-steering), and how far the tail comes round follows the steering: a slide can be
// held on the throttle. Everyday cars have a stability control instead that catches it.
// At walking pace it blends into plain geometric steering. Each wheel finds the ground
// under it (kerbs, ramps, slopes); the body rides on springs (pitch under braking, roll in
// the turns), the wheels stay on the road. Three circles along the body keep it out of walls,
// poles, parked cars and the traffic; what it hits takes the speed off along the contact and
// may spin it a little.
import * as THREE from 'three';
import { carPick, torque } from './models.js';
import { wide } from './crash.js';

const G = 9.81;
const STEPS = 1 / 120;
const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _e = new THREE.Euler(0, 0, 0, 'YXZ');
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const lerp = (a, b, t) => a + (b - a) * t;

export class Vehicle {
  constructor(sys, kind, seed, x, z, yaw) {
    this.sys = sys;
    this.kind = kind; this.seed = seed;
    this.pick = carPick(kind, seed);
    const S = this.S = this.pick.S;
    this.model = sys.openModel(kind, seed, true);
    this.x = x; this.z = z; this.yaw = yaw;
    this.y = sys.col.groundAt(x, z, sys.col.baseHeight(x, z) + 1.5);
    this.vy = 0;
    this.u = 0; this.w = 0; this.r = 0;            // body-frame velocity and yaw rate
    this.steer = 0; this.steerVis = 0;
    this.rpm = S.idle; this.gear = 1; this.shiftT = 0;
    this.throttle = 0; this.brake = 0; this.hand = 1; this.reverse = false;
    this.engine = false; this.lights = false; this.lightsAuto = true;
    this.cruise = 0;
    this.door = 0; this.doorWant = 0;
    this.spin = 0; this.spinR = 0;                  // the wheels' turning, front and rear
    this.boost = 0; this.wheelspin = 0; this.beta = 0; this.camB = 0;
    this.pitch = 0; this.roll = 0; this.pv = 0; this.rv = 0;
    this.ax = 0; this.ay = 0;
    this.slip = 0; this.skid = 0;
    this.hit = 0; this.hitT = 0;
    this.m = new THREE.Matrix4(); this.mw = new THREE.Matrix4();
    this.pitchG = 0; this.rollG = 0; this.air = false;
    this.rig = null;
    this.cols = null; this.colsIn = false; this.dmg = null; this.loose = null; this.tm = 0;
    this.mass = S.mass;
    this.Iz = S.mass * ((S.wheel.zf ** 2 + S.wheel.zr ** 2) * 0.5 + 0.4);
    this.place();
  }

  // ---------------------------------------------------------------- frame
  get speed() { return Math.hypot(this.u, this.w); }
  fwd() { return [Math.sin(this.yaw), Math.cos(this.yaw)]; }
  left() { return [Math.cos(this.yaw), -Math.sin(this.yaw)]; }
  // a point of the car (local x, y, z) in the world
  local(x, y, z, out = _v) { return out.set(x, y, z).applyMatrix4(this.m); }

  place() {
    const S = this.S;
    _e.set(this.pitch, this.yaw, this.roll, 'YXZ');
    this.m.makeRotationFromEuler(_e);
    this.m.setPosition(this.x, this.y, this.z);
    // the wheels stand on the road while the body leans on its springs
    if (this.air) this.mw.copy(this.m);
    else this.mw.makeRotationFromEuler(_e.set(this.pitchG, this.yaw, this.rollG, 'YXZ')).setPosition(this.x, this.y, this.z);
  }

  // ---------------------------------------------------------------- controls
  // inp: { thr 0..1, brk 0..1, steer -1..1 (left +), hand bool, analog bool }
  control(inp, dt, wet) {
    const S = this.S, u = this.u;
    // the speed-sensitive steering lock: full lock at a crawl, and at speed no more than the
    // turn the tyres can hold (a little past it: the front washes wide, the car never spins
    // on the wheel alone); and how fast the wheel turns
    const L = S.wheel.zf - S.wheel.zr, ug = Math.max(1, Math.abs(u));
    const gl = (S.h > 2.1 ? 0.62 : S.h > 1.85 ? 0.8 : 0.94) * S.grip;          // (tall ones: less, they would lean too far)
    const lock = Math.min(0.62, Math.atan(L * (this.wet ? 0.72 : 1) * G * gl / (ug * ug)) + Math.min(0.035, 0.25 / ug));
    // in a slide the front wheels are held where the car is going, and the steering is on top
    const bf = u > 3 ? Math.atan2(this.w + S.wheel.zf * this.r, u) : 0, cs = clamp((Math.abs(this.beta) - 0.05) / 0.1, 0, 1);
    const want = clamp(clamp(inp.steer, -1, 1) * (cs > 0 ? Math.max(lock, 0.16 * cs) : lock) + bf * cs, -0.72, 0.72);
    const rate = (inp.analog ? 6 : Math.abs(want) > Math.abs(this.steer) && Math.sign(want) === Math.sign(this.steer || want) ? 2.4 : 4.2) * (1 + cs);
    this.steerIn = clamp(inp.steer, -1, 1);
    const d = want - this.steer;
    this.steer += clamp(d, -rate * dt, rate * dt);
    // forward / reverse: S at a standstill selects reverse, W selects drive again
    let thr = inp.thr, brk = inp.brk;
    if (!this.reverse && u < 0.4 && brk > 0.1 && thr < 0.05) { this.revT = (this.revT || 0) + dt; if (this.revT > 0.25) { this.reverse = true; this.revT = 0; } }
    else if (this.reverse && u > -0.4 && thr > 0.1 && brk < 0.05) { this.revT = (this.revT || 0) + dt; if (this.revT > 0.15) { this.reverse = false; this.revT = 0; } }
    else this.revT = 0;
    if (this.reverse) { const t = thr; thr = brk; brk = t; }
    // cruise control: holds the set speed until a pedal is touched
    if (this.cruise > 0) {
      if (inp.brk > 0.05 || this.reverse) this.cruise = 0;
      else if (inp.thr < 0.05) { const e = this.cruise - u; thr = clamp(e * 0.5, 0, 1); brk = e < -1.5 ? clamp(-e * 0.15, 0, 0.4) : 0; }
    }
    this.throttle = this.engine ? thr : 0;
    this.brake = brk;
    this.hand = inp.hand ? 1 : 0;
    this.wet = wet;
  }

  // ---------------------------------------------------------------- physics
  update(dt, col) {
    const n = Math.max(1, Math.round(dt / STEPS)), h = dt / n;
    for (let i = 0; i < n; i++) this.step(h, col);
    this.suspend(dt);
    this.place();
    const W = this.S.wheel, om = this.u / W.r, slipW = this.wheelspin * 26 * (this.reverse ? -1 : 1), dr = this.S.drv;
    this.spin = (this.spin + (om + (dr === 'f' || dr === 'a' ? slipW : 0)) * dt) % 62.83185;
    this.spinR = (this.spinR + (this.hand && Math.abs(this.u) > 1 ? 0 : om + (dr === 'f' ? 0 : slipW)) * dt) % 62.83185;
    this.steerVis += (this.steer - this.steerVis) * (1 - Math.exp(-14 * dt));
    this.hitT = Math.max(0, this.hitT - dt);
  }

  step(h, col) {
    const S = this.S, W = S.wheel, T = this.throttle;
    const m = this.mass, L = W.zf - W.zr, b = S.wF * L, a = L - b;     // (the middle of the weight)
    const mu = (this.wet ? 0.72 : 1.0) * S.grip;
    let u = this.u, w = this.w, r = this.r;
    const au = Math.abs(u), n = S.gears.length;
    // engine and gearbox
    if (this.reverse) this.gear = -1; else if (this.gear < 1) this.gear = 1;
    const ratio = (g) => S.gears[clamp(g, 1, n) - 1];
    let gr = this.gear < 0 ? S.gears[0] * 0.95 : ratio(this.gear);
    if (S.cvt && this.gear > 0) { const to = clamp(S.rpmMax * (0.3 + 0.62 * T) * Math.PI / 30 * W.r / Math.max(0.5, au), S.cvt[0], S.cvt[1]); this.vr = this.vr === undefined ? to : this.vr + (to - this.vr) * Math.min(1, h * 5); gr = this.vr; }
    const free = (this.wheelspin > 0.05 ? 1 + this.wheelspin * 6 / Math.max(6, au) : 1) * au / W.r;
    let rpm = Math.max(S.idle, free * gr * 30 / Math.PI);
    // pulling away: the clutch slips until the wheels have caught up with the revs
    if (T > 0.05 && Math.abs(this.gear) === 1 && !S.ev) rpm = Math.max(rpm, S.idle + (S.rpmMax * (S.pw > 100 ? 0.55 : 0.42) - S.idle) * T);
    rpm = Math.min(rpm, S.rpmMax * 1.02);
    this.rpm += (rpm - this.rpm) * Math.min(1, h * 14);
    if (this.shiftT > 0) this.shiftT -= h;
    else if (this.gear > 0 && this.engine && n > 1) {
      const red = S.rpmMax, up = red * (T > 0.75 ? 0.97 : T > 0.4 ? 0.72 : 0.5);
      if (rpm > up && this.gear < n && (this.wheelspin < 0.4 || rpm > red)) { this.gear++; this.shiftT = S.shiftS; this.sys.event('shift', this); }
      else if (this.gear > 1) {
        // down: when the next lower gear would pull better, and not past the red line
        const lo = rpm * ratio(this.gear - 1) / gr;
        if (lo < red * (T > 0.75 ? 0.84 : T > 0.4 ? 0.5 : 0.32)) { this.gear--; this.shiftT = S.shiftS * 0.7; }
      }
    }
    const k = this.rpm / S.rpmMax;
    // a turbo builds its boost up with the revs and the throttle, and lets it off again
    let boost = 1;
    if (S.turbo && !S.diesel) {
      const bt = T * clamp((k - 0.18) / 0.28, 0, 1), was = this.boost;
      this.boost += (bt - was) * Math.min(1, h * (bt > was ? 2.6 : 9));
      if (T < 0.1 && this.lastT > 0.5 && was > 0.6 && this.engine) this.sys.event('blow', this, was);
      boost = 0.68 + 0.32 * this.boost;
    }
    this.lastT = T;
    let Fx = 0;
    const dir = this.reverse ? -1 : 1;
    if (this.engine && this.shiftT <= 0) Fx = dir * T * S.Tpk * torque(S, k) * boost * gr * 0.86 / W.r;
    if (this.reverse && u < -8) Fx = Math.max(0, Fx);
    // after a crash: down on power, missing now and then, the wheels no longer true
    const D = this.dmg, e = D ? D.e : 0;
    if (e > 0) { this.tm += h; Fx *= 1 - 0.55 * e; if (e > 0.55 && Math.sin(this.tm * 23) + Math.sin(this.tm * 37.3) > 1.75 - e) Fx *= 0.1; if (e >= 1) this.engine = false; }
    if (u > S.vmax * (1 - 0.4 * e)) Fx = Math.min(Fx, 0);
    // the weight on each axle (it shifts back when pulling away, forward when braking)
    const Fz = m * G, dz = clamp(this.axS || 0, -9, 9) * m * S.hg / L;
    const Fzf = Math.max(Fz * 0.12, Fz * S.wF - dz), Fzr = Math.max(Fz * 0.12, Fz * (1 - S.wF) + dz);
    // what the driven wheels can put on the road; more than that and they spin
    const sf = S.drv === 'f' ? 1 : S.drv === 'a' ? 0.4 : 0;
    const capF = mu * Fzf, capR = mu * Fzr;
    const esc = 1 - S.drift, al = Math.min(1, Math.abs(this.ay) / (mu * G)), tc = S.tc && al < 0.45 && Math.abs(this.beta) < 0.1 && !this.hand;
    let Ff = Fx * sf, Fr = Fx * (1 - sf), over = 0;
    const put = (F, cap, share) => {
      if (!share) return 0;
      const lim = cap * (esc > 0.99 ? Math.max(0.3, 0.92 * Math.sqrt(1 - al * al * 0.8)) : tc ? 0.95 : 1);   // (traction control)
      if (Math.abs(F) <= lim) return F;
      over = Math.max(over, esc > 0.99 || tc ? 0 : Math.min(1, Math.abs(F) / lim - 1));
      return Math.sign(F) * lim * (esc > 0.99 ? 1 : 0.94);
    };
    Ff = put(Ff, capF, sf); Fr = put(Fr, capR, 1 - sf);
    this.wheelspin += (Math.min(1, over * 1.6) - this.wheelspin) * Math.min(1, h * (over > 0 ? 10 : 6));
    Fx = Ff + Fr;
    // engine braking off the throttle
    if (this.engine && T < 0.05 && au > 0.5) Fx -= Math.sign(u) * m * 0.45 * k;
    // brakes (to the grip, never locking) and the handbrake (the rear wheels)
    // (the heavy ones take longer to stop)
    const bk = (m > 2600 && !S.D.modern ? 0.8 : m > 1900 ? 0.9 : 1) * (S.bk || 1);
    const brakeF = this.brake * mu * Fz * 0.95 * bk + this.hand * mu * Fzr * 0.6;
    // rolling and air resistance
    const resist = brakeF + (0.012 + (D ? 0.14 * (Math.abs(D.toe[0]) + Math.abs(D.toe[1]) + Math.abs(D.toe[2]) + Math.abs(D.toe[3])) : 0)) * Fz + 0.6 * S.CdA * u * u;
    // tyre side forces: the slip of each axle's velocity off its wheels' heading (rolling
    // either way), a soft limit at the grip the drive leaves over
    const delta = this.steer + (D ? D.pull * Math.min(1, au / 5) : 0), cd = Math.cos(delta), sdl = Math.sin(delta);
    const wf = w + a * r, wr = w - b * r;
    const fPar = u * cd + wf * sdl, fPerp = -u * sdl + wf * cd;
    const af = Math.atan2(fPerp, Math.max(Math.abs(fPar), 2.2));
    const ar = Math.atan2(wr, Math.max(au, 2.2));
    const Cs = 11;
    const left = (cap, F, sp) => Math.max(cap * lerp(0.5, 0.36, sp), Math.sqrt(Math.max(0, cap * cap - F * F * 0.85))) * (1 - 0.3 * sp);
    const sat = (alpha, lim, cap) => -lim * Math.tanh(Cs * alpha * cap / Math.max(1e-3, mu * lim));
    const limF = left(capF, Ff, sf ? this.wheelspin * 0.7 : 0);
    let limR = left(capR, Fr, sf < 1 ? this.wheelspin : 0) * (S.drift ? 1.03 : 1.15);
    if (this.hand) limR = Math.min(limR, capR * 0.4);
    const Fyf = sat(af, limF, capF), Fyr = sat(ar, limR, capR);
    this.slip = Math.max(Math.abs(af), Math.abs(ar)) * Math.min(1, au / 4);
    // integrate (body frame)
    let du = (Fx - Fyf * sdl) / m + w * r;
    this.axS = (this.axS || 0) + ((du - w * r - Math.sign(u) * resist / m) - (this.axS || 0)) * Math.min(1, h * 8);
    // resistance always opposes motion and never reverses it
    const rd = resist / m * h;
    const dw = (Fyf * cd + Fyr) / m - u * r;
    let dr = (a * Fyf * cd - b * Fyr) / this.Iz;
    // the slide: how far the car points off its way; on the throttle the tail follows the
    // steering out and stays there, without it (or in an everyday car) it comes back in line
    const beta = u > 2 ? Math.atan2(wr, u) : 0;
    this.beta = beta;
    if (u > 4) {
      const hold = S.drift * Math.max(this.wheelspin, T * clamp(S.pw / 130, 0.4, 1), this.hand) * clamp((u - 4) / 4, 0, 1);
      const bt = -this.steerIn * (0.25 + 0.5 * S.drift) * hold;
      const out = clamp((Math.abs(beta) - 0.09) / 0.12, 0, 1);
      const path = (Fyf * cd + Fyr) / m / u;
      const e = Math.sign(bt) === Math.sign(beta) && Math.abs(beta) < Math.abs(bt) ? (beta - bt) * 0.55 : beta - bt;
      dr += out * clamp(5.5 * e - 3.2 * (r - path), -7, 7);
    }
    u += du * h;
    if (Math.abs(u) <= rd) u = 0; else u -= Math.sign(u) * rd;
    w += dw * h;
    r += dr * h;
    // walking pace: the plain geometric turn (no side slip)
    if (au < 3) {
      const t = (1 - au / 3) * (1 - 0.85 * (S.drift > 0.5 ? this.wheelspin : 0));
      const rk = u * Math.tan(delta) / (a + b);
      r += (rk - r) * t;
      w *= 1 - t * 0.5;
    }
    // a lateral slide dies away when stopped
    if (au < 0.3 && Math.abs(Fx) < 1) { w *= 0.9; r *= 0.9; }
    this.ax = du; this.ay = u * r;
    this.u = u; this.w = w; this.r = r;
    this.skid = Math.max(this.slip > 0.12 ? (this.slip - 0.12) * 4 : 0, this.hand && au > 4 ? 0.6 : 0, this.wheelspin > 0.15 ? 0.3 + this.wheelspin * 0.7 : 0);
    // move
    const f = this.fwd(), l = this.left();
    const ox = this.x, oz = this.z, oyaw = this.yaw;
    this.x += (f[0] * u + l[0] * w) * h;
    this.z += (f[1] * u + l[1] * w) * h;
    this.yaw = wrapA(this.yaw + r * h);
    this.collide(col, ox, oz, oyaw, h);
    this.sys.crash.touch(this);
  }

  // keep the body out of the world: three circles along it
  collide(col, ox, oz, oyaw, h) {
    const S = this.S, R = S.hw + 0.04;
    const z0 = S.zMin + R * 0.9, z1 = S.zMax - R * 0.9;
    const feet = this.y + 0.12, hgt = Math.max(1.1, S.h - 0.25);
    let cx = 0, cz = 0, nHit = 0, best = 0, bnx = 0, bnz = 0, hx = 0, hz = 0;
    const f = this.fwd();
    const p = this._p || (this._p = { x: 0, z: 0 });
    // (people and animals round the car are solid too: it stops against them)
    col.withBodies = true; col.hitBody = null; col.skipCars = true; let hc = null;
    for (const lz of [z0, (z0 + z1) / 2, z1]) {
      const px = this.x + f[0] * lz, pz = this.z + f[1] * lz;
      p.x = px; p.z = pz;
      col.pushOut(p, feet, hgt, R, 0.2);
      const dx = p.x - px, dz = p.z - pz, d = Math.hypot(dx, dz);
      if (d > 1e-4) {
        cx += dx; cz += dz; nHit++;
        if (d > best) { best = d; bnx = dx / d; bnz = dz / d; hx = px - this.x; hz = pz - this.z; hc = col.hitCol; }
      }
    }
    col.withBodies = false; col.skipCars = false;
    const body = col.hitBody;
    col.hitBody = null;
    // water (its banks are walls) and retaining walls (the pad above is no step up)
    const wl = col.waterLevel(this.x, this.z);
    const lead = this.u >= 0 ? S.zMax - 0.3 : S.zMin + 0.3;
    let wall = col.baseHeight(this.x + f[0] * lead, this.z + f[1] * lead) > this.y + 0.5;
    // and a drop of more than a metre at the corners ahead (a river bank, a cutting's edge):
    // no driving off it
    if (!wall && Math.abs(this.u) > 0.02) {
      const l = this.left(), le = lead + (this.u >= 0 ? 0.3 : -0.3);
      for (const sd of [-0.85, 0.85]) {
        const qx = this.x + f[0] * le + l[0] * sd * S.hw, qz = this.z + f[1] * le + l[1] * sd * S.hw;
        if (col.groundAt(qx, qz, this.y + 0.5) < this.y - 1.0) { wall = true; break; }
      }
    }
    if (wall || (wl !== null && col.groundAt(this.x, this.z, this.y + 0.5) < wl - 0.3)) {
      this.x = ox; this.z = oz; this.yaw = oyaw;
      this.u *= -0.15; this.w *= -0.15; this.r = 0;
      this.impact(Math.abs(this.u) * 6 + 2);
      return;
    }
    if (!nHit) return;
    this.x += cx / nHit; this.z += cz / nHit;
    // velocity response: the part into the contact is taken off (a little bounce), and the
    // off-centre push turns the car
    const f2 = this.fwd(), l2 = this.left();
    let vx = f2[0] * this.u + l2[0] * this.w, vz = f2[1] * this.u + l2[1] * this.w;
    const vn = vx * bnx + vz * bnz;
    if (vn < 0) {
      const e = body ? -0.4 : 0.18;   // (a person or an animal does not throw a car back)
      vx -= (1 + e) * vn * bnx; vz -= (1 + e) * vn * bnz;
      // friction along the wall
      const tx = -bnz, tz = bnx, vt = vx * tx + vz * tz;
      vx -= tx * vt * 0.08; vz -= tz * vt * 0.08;
      const J = -(1 + e) * vn * this.mass;
      this.r += (hz * bnx - hx * bnz) * J / this.Iz * 0.6;
      this.u = vx * f2[0] + vz * f2[1];
      this.w = vx * l2[0] + vz * l2[1];
      if (body) this.sys.event('bump', this, -vn, body);
      else if (-vn > 1.2) {
        this.impact(-vn); const C = this.sys.crash, o = C.own1(this); C.wall(o, this.x + hx - bnx * R, this.z + hz - bnz * R, bnx, bnz, -vn, wide(hc, bnx, bnz, S));
      }
    }
  }
  impact(v) {
    if (this.hitT > 0.15 && v < this.hit + 1) return;
    this.hit = v; this.hitT = 0.35;
    this.sys.event('crash', this, v);
  }

  // the wheels on the ground, the body on its springs
  suspend(dt) {
    const S = this.S, W = S.wheel, col = this.sys.col;
    const f = this.fwd(), l = this.left();
    const g = this._g || (this._g = [0, 0, 0, 0]);
    let i = 0;
    for (const z of [W.zf, W.zr]) for (const sd of [1, -1]) {
      const x = this.x + f[0] * z + l[0] * sd * S.wx, zz = this.z + f[1] * z + l[1] * sd * S.wx;
      const prev = this.wy ? this.wy[i] : this.y;
      let gy = col.groundAt(x, zz, prev + 0.42, 0.12);
      if (!isFinite(gy) || gy < -50) gy = prev;
      g[i++] = gy;
    }
    this.wy = this.wy || [0, 0, 0, 0];
    for (let k = 0; k < 4; k++) this.wy[k] = g[k];
    // ground under the body origin, interpolated from the axles
    const fy = (g[0] + g[1]) / 2, ry = (g[2] + g[3]) / 2;
    const tz = -W.zr / (W.zf - W.zr);
    const gy = ry + (fy - ry) * tz;
    // falling off a ledge, or riding on the ground
    this.air = this.y > gy + 0.05;
    if (this.air) {
      this.vy -= G * dt;
      this.y += this.vy * dt;
      if (this.y <= gy) { if (this.vy < -3) this.impact(-this.vy * 0.8); this.y = gy; this.vy = 0; }
    } else {
      // up a kerb or a ramp: smoothly, with a little jolt
      const dy = gy - this.y;
      if (dy > 0.06) this.pv -= dy * 6;
      this.y = gy; this.vy = 0;
    }
    const pitchG = this.pitchG = -Math.atan2(fy - ry, W.zf - W.zr);
    const rollG = this.rollG = Math.atan2((g[0] + g[2]) / 2 - (g[1] + g[3]) / 2, 2 * S.wx);
    // springs: load transfer under braking / acceleration and in the turns
    const pT = pitchG - clamp((this.axS || 0) * 0.007 * S.soft, -0.045, 0.045), rT = rollG + clamp(this.ay * 0.011 * S.soft, -0.075, 0.075);
    const kS = 90, cS = 11;
    this.pv += (-(this.pitch - pT) * kS - this.pv * cS) * dt; this.pitch += this.pv * dt;
    this.rv += (-(this.roll - rT) * kS - this.rv * cS) * dt; this.roll += this.rv * dt;
  }

  // ---------------------------------------------------------------- collider (parked)
  colliders() {
    const S = this.S, out = this.cols || (this.cols = [{ t: 2, m: 0, veh: this, car: 1, ax: 0, az: 0, bx: 0, bz: 0, r: 0, y0: 0, y1: 0, x0: 0, x1: 0, z0: 0, z1: 0 }]);
    const q = out[0], f = this.fwd(), R = S.hw;
    const za = S.zMin + R, zb = S.zMax - R;
    q.ax = this.x + f[0] * za; q.az = this.z + f[1] * za; q.bx = this.x + f[0] * zb; q.bz = this.z + f[1] * zb;
    q.r = R; q.y0 = this.y + 0.2; q.y1 = this.y + Math.min(S.h, 2.2) - 0.1;
    q.x0 = Math.min(q.ax, q.bx) - R; q.x1 = Math.max(q.ax, q.bx) + R; q.z0 = Math.min(q.az, q.bz) - R; q.z1 = Math.max(q.az, q.bz) + R;
    return out;
  }

  // ---------------------------------------------------------------- doors and seats
  // the driver's door point outside the car (where one stands to get in)
  doorPoint(out = {}) {
    const S = this.S, p = this.local(-(S.hw + 0.55), 0, (S.door[0] + S.door[1]) / 2 - 0.1);
    out.x = p.x; out.z = p.z; out.y = this.y;
    return out;
  }
  // the feet point of the driver's 'drive' pose (in the car's frame)
  seatLocal() { const S = this.S; return { x: S.drvX, y: S.floor, z: S.hipZ + 0.37 }; }
}
