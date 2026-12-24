// The bicycles and scooters that stand about the city, to ride. A street's bikes are part of the
// street's own mesh (bike.js); taken, one comes out of it and stands on its own two wheels: a
// frame, a fork that turns with the bars, wheels that roll, cranks and pedals that go round, a
// stand that folds up. Riding is what it is on a real one: legs or a small engine against the
// air, the slope and the tyres; it leans into its bends as far as the speed asks, and a wall, a
// car or a kerb taken too fast ends in the road. Left somewhere, it stays there (the last few).
import * as THREE from 'three';
import { LAST, TAKEN, keyOf, rideModel } from './bike.js';
import { Saddle } from '../player/saddle.js';

const { PI, abs, min, max, hypot, sin, cos, atan, atan2, tan, sqrt, exp, sign } = Math;
const G = 9.81, KEEP = 6;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), wrap = (a) => atan2(sin(a), cos(a)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _a = new THREE.Vector3(), _q = new THREE.Quaternion();
void LAST;

// what each can do: mass with its rider, power (W; hard: standing on it), most push (N), drag,
// rolling (N), brakes (m/s2), how far it leans, how far the bars turn
const DO = {
  mama: { m: 78, P: 125, hard: 290, F: 120, D: 0.36, roll: 8, brake: 3.8, lean: 0.36, steer: 0.72, tr: 0.021, cad: 5.6 },
  cross: { m: 70, P: 165, hard: 430, F: 150, D: 0.27, roll: 4.5, brake: 4.8, lean: 0.46, steer: 0.62, tr: 0.017, cad: 6.4 },
  velo: { m: 69, P: 135, hard: 330, F: 130, D: 0.31, roll: 6.5, brake: 4.2, lean: 0.4, steer: 0.72, tr: 0.022, cad: 4.6 },
  scoot: { m: 145, P: 2900, hard: 2900, F: 365, D: 0.4, roll: 22, brake: 5.6, lean: 0.52, steer: 0.62, tr: 0.042, cad: 0, top: 60 / 3.6 },
};

export class Cycle {
  constructor(sys, o) {
    this.sys = sys; this.kind = DO[o.kind] ? o.kind : 'mama'; this.col = o.col; this.h = o.h; this.key = o.key || null; this.cycle = true; this.moto = this.kind === 'scoot';
    this.d = DO[this.kind]; this.M = rideModel(this.kind, this.col, this.h); const M = this.M;
    this.x = o.x; this.z = o.z; this.y = o.y || 0; this.yaw = o.yaw; this.u = 0; this.r = 0; this.steer = 0; this.lean = o.fallen ? o.fallen : this.restLean(); this.pitch = 0; this.fell = o.fallen || 0;
    this.wy = [0, 0]; this.vy = [0, 0]; this.spin = [0, 0]; this.crank = 0; this.standK = 1; this.foot = 1; this.gas = 0; this.brake = 0; this.dip = 0; this.dipV = 0; this.camD = 3.9; this.engine = false; this.rpm = 0; this.wob = 0; this.way = 0; this.push = 0;
    // (the player's camera and the people in the street ask a vehicle for its size)
    this.S = { h: 1.2, zMin: M.rx - 0.35, zMax: M.fx + 0.35, hw: 0.3, hl: 0.95, D: {}, full: this.moto ? 'scooter' : 'bicycle' };
    this.g = new THREE.Group(); this.g.matrixAutoUpdate = false; const mat = sys.T.mats.ext, P = this.P = {};
    const add = (n, parent, px = 0, py = 0) => { if (!M.parts[n]) return null; const p = P[n] = new THREE.Group(), m = new THREE.Mesh(M.parts[n], mat); m.castShadow = m.receiveShadow = true; p.position.set(px, py, 0); m.position.set(-px, -py, 0); m.frustumCulled = false; p.add(m); parent.add(p); return p; };
    add('frame', this.g); add('steer', this.g, M.head[0], M.head[1]); add('wf', P.steer, 0, 0); add('wr', this.g, M.rx, M.R); add('stand', this.g, M.hinge[0], M.hinge[1]);
    // (the front wheel turns in the fork: its place is measured from the steering head)
    P.wf.position.set(M.fx - M.head[0], M.R - M.head[1], 0); P.wf.children[0].position.set(-M.fx, -M.R, 0);
    if (M.bb) { add('crank', this.g, M.bb[0], M.bb[1]); this.pd = ['pl', 'pr'].map((n, i) => { const e = M.parts[n].boundingBox || (M.parts[n].computeBoundingBox(), M.parts[n].boundingBox), c = [(e.min.x + e.max.x) / 2, (e.min.y + e.max.y) / 2]; add(n, this.g, c[0], c[1]); return { a: atan2(c[1] - M.bb[1], c[0] - M.bb[0]), r: hypot(c[0] - M.bb[0], c[1] - M.bb[1]), z: (i ? 1 : -1) * M.pz, x: 0, y: 0 }; }); }
    this.ax = new THREE.Vector3(M.ax[0], M.ax[1], 0); this.m = this.g.matrix; this.cols = null; this.colsIn = false;
    sys.group.add(this.g); this.settle(); this.pose();
  }
  restLean() { return this.kind === 'cross' || this.kind === 'velo' ? -0.09 : 0; }
  // a point of the bike in the world
  at(x, y, z, out) { return out.set(x, y, z).applyMatrix4(this.m); }
  // a point that turns with the bars
  bar(x, y, z, out) { const H = this.M.head; return out.set(x - H[0], y - H[1], z).applyAxisAngle(this.ax, this.steer).add(_a.set(H[0], H[1], 0)).applyMatrix4(this.m); }
  // the ground a wheel stands on: as high as its rim lets it down onto whatever is under it
  under(lx, y1) {
    const col = this.sys.g.collision, f = sin(this.yaw), c = cos(this.yaw), R = this.M.R, y = y1 + 0.2; let h = -1e9;   // (a kerb, not a wall)
    for (let i = -3; i <= 3; i++) { const d = i * 0.31 * R, q = col.groundAt(this.x + f * (lx + d), this.z + c * (lx + d), y, 0.03); if (isFinite(q)) h = max(h, q - (R - sqrt(max(0, R * R - d * d)))); }
    return h > -1e8 ? h : y1;
  }
  settle() { this.y = isFinite(this.y) ? this.y : 0; const g0 = this.sys.g.collision.groundAt(this.x, this.z, this.y + 0.35); if (isFinite(g0)) this.y = g0; this.wy[0] = this.under(this.M.rx, this.y); this.wy[1] = this.under(this.M.fx, this.y); this.vy[0] = this.vy[1] = 0; }
  drop() { this.g.removeFromParent(); for (const n in this.M.parts) this.M.parts[n].dispose(); this.unsolid(); this.gone = true; }
  solid() {
    this.unsolid(); const f = sin(this.yaw), c = cos(this.yaw), r = this.fell ? 0.3 : 0.21, a = 0.7 - (r - 0.21), y0 = min(this.wy[0], this.wy[1]);
    const o = { t: 2, m: 0, ax: this.x - f * a, az: this.z - c * a, bx: this.x + f * a, bz: this.z + c * a, y0, y1: y0 + (this.fell ? 0.45 : 1.1), r };
    if (this.fell) { const s = sign(this.lean) * 0.4; o.ax -= c * s; o.bx -= c * s; o.az += f * s; o.bz += f * s; }
    o.x0 = min(o.ax, o.bx) - r; o.x1 = max(o.ax, o.bx) + r; o.z0 = min(o.az, o.bz) - r; o.z1 = max(o.az, o.bz) + r; this.sys.g.collision._insert(o); this.cols = o; this.colsIn = true;
  }
  unsolid() { if (this.cols) { this.sys.g.collision._remove(this.cols); this.cols = null; this.colsIn = false; } }

  // one step of riding: gas 0..1, brk 0..1, st -1..1 (left +), hard: with all one has, hand: the
  // back brake for all it is worth
  step(h, gas, brk, st, hard, hand) {
    const D = this.d, M = this.M, sys = this.sys, wet = sys.T.wet ? 0.72 : 1, av = abs(this.u); let u = this.u;
    const slope = -G * sin(this.pitch); let F = 0; this.push = gas; this.brake = max(brk, hand ? 1 : 0);
    if (gas > 0 && u > -0.05 && (!this.moto || this.engine)) { const P = hard ? D.hard : D.P; F = min(D.F * (hard ? 1.35 : 1), P / max(u, 0.8)) * gas; if (D.top) F *= clamp((D.top - u) * 0.8, 0, 1); }
    let a = F / D.m + slope - (D.D * u * av + (av > 0.05 ? sign(u) * D.roll : 0)) / D.m;
    if (gas > 0 && u < -0.05) a += 3;
    // brakes; standing, the feet push it back a step at a time
    if (hand || (brk > 0 && u > 0.12)) { const b = (hand ? D.brake * 1.25 : D.brake) * wet * (hand ? 1 : brk); a = u > 0 ? min(a, 0) - b : a + b; if (abs(u) < b * h * 1.2 && abs(slope) < b) { u = 0; a = 0; } }
    else if (brk > 0) a = (-0.75 * brk - u) * 4;
    else if (gas === 0 && (av < 0.35 || u < 0)) { u *= exp(-6 * h); a = 0; }   // (a foot down holds it, on a hill too)
    u = clamp(u + a * h, -1.1, 40); if (this.brake && this.u > 0 && u < 0 && !(!hand && brk > 0 && this.u < 0.12)) u = 0;
    this.skid = hand && av > 2.4 ? min(1, av / 7) : 0; this.u = u;
    // the bars: as far as the speed allows, for it falls into the bend only so far
    const lim = min(D.steer, atan(M.wb * G * tan(D.lean * (wet < 1 ? 0.75 : 1)) / max(0.4, u * u))), k = 1 - exp(-(av > 5 ? 4.2 : 5.5) * h); this.way += h * (1 + av);
    this.wob = !this.moto && av < 2.2 && av > 0.2 && gas > 0 ? sin(this.way * 1.9) * 0.05 * (1 - av / 2.2) : 0;
    this.steer += (st * lim + this.wob - this.steer) * k; const r = u * tan(this.steer) / M.wb; this.r = r;
    // the back wheel follows the front one
    const f0 = sin(this.yaw), c0 = cos(this.yaw); let X = this.x + f0 * M.rx, Z = this.z + c0 * M.rx; this.yaw = wrap(this.yaw + r * h); X += sin(this.yaw) * u * h; Z += cos(this.yaw) * u * h;
    const ox = this.x, oz = this.z; this.x = X - sin(this.yaw) * M.rx; this.z = Z - cos(this.yaw) * M.rx;
    if (this.bump(ox, oz)) return;
    this.wheels(h);
    this.spin[0] -= u * h / M.R; this.spin[1] -= u * h / (M.R * max(0.6, cos(this.steer)));
    // the legs go round with the back wheel while they push, slower than it when they let it run
    if (M.bb) { const w = min(8.6, max(u, 0) / M.R * (this.kind === 'velo' ? 0.42 : 0.48)); this.cad = (this.cad || 0) + ((gas > 0 ? w + 0.6 : 0) - (this.cad || 0)) * (1 - exp(-6 * h)); if (this.cad > 0.05) this.crank -= this.cad * h; else if (av < 0.3) { const t = -0.9, q = wrap(t - (this.crank + this.pd[1].a)); this.crank += q * (1 - exp(-4 * h)); } else { const q = wrap(-0.05 - (this.crank + this.pd[1].a)); this.crank += (abs(q) > PI / 2 ? wrap(q + PI) : q) * (1 - exp(-3 * h)); } }
    // upright at a stop with a foot down (its left), into the bend as it goes
    this.foot += ((av < 0.55 && !(gas > 0 && u > 0.3) ? 1 : 0) - this.foot) * (1 - exp(-7 * h));
    const want = -atan(u * r / G) * (1 - this.foot) - (this.moto ? 0.07 : 0.11) * this.foot + this.wob * 0.5; this.lean += (want - this.lean) * (1 - exp(-7 * h));
    this.gas = gas; this.hard = hard && gas > 0 && !this.moto; if (this.moto) { const t = this.engine ? 1750 + min(1, max(0, u) / D.top) * 5200 + gas * 900 * (1 - min(1, u / 6)) : 0; this.rpm += (t - this.rpm) * (1 - exp(-5 * h)); }
  }
  wheels(h) {
    const M = this.M; let hit = 0;
    for (const i of [0, 1]) {
      const e = this.under(i ? M.fx : M.rx, this.wy[i]); this.vy[i] -= G * h; let y = this.wy[i] + this.vy[i] * h;
      if (y <= e) { const v = (e - this.wy[i]) / h; if (this.vy[i] < -1.6) hit = max(hit, -this.vy[i]); if (e - this.wy[i] > 0.05) hit = max(hit, min(4, abs(this.u) * (e - this.wy[i]) * 6)); this.vy[i] = clamp(v, -6, min(1.2, abs(this.u) * 0.35)); y = e; }
      this.wy[i] = y;
    }
    if (hit > 0.7) { this.dipV -= min(1.4, hit * 0.3); if (hit > 1.4) this.sys.sound('thud', this, hit); }
    this.dipV += (-this.dip * 190 - this.dipV * 15) * h; this.dip = clamp(this.dip + this.dipV * h, -0.07, 0.04);
    this.y = this.wy[0] + (this.wy[1] - this.wy[0]) * (-M.rx / M.wb);
  }
  // houses, posts, cars, people: three rounds along it; true when that ended the ride
  bump(ox, oz) {
    const sys = this.sys, col = sys.g.collision, f = [sin(this.yaw), cos(this.yaw)], R = 0.24, step = 0.23; let bx = 0, bz = 0, best = 0, veh = null, who = null, nx = 0, nz = 0;
    col.withBodies = true; col.hitBody = null; col.hitCol = null;
    for (let it = 0; it < 3; it++) {
      let any = false;
      for (const lx of [this.M.fx + 0.08, 0.05, this.M.rx + 0.05]) {
        const p = _b; p.x = this.x + f[0] * lx; p.z = this.z + f[1] * lx; const a = p.x, b = p.z; col.hitBody = null; col.hitCol = null; col.pushOut(p, this.y, 1.45, R, step); const dx = p.x - a, dz = p.z - b, d = hypot(dx, dz);
        if (d < 1e-4) continue; any = true; this.x += dx; this.z += dz; bx += dx; bz += dz; if (d > best) { best = d; nx = dx / d; nz = dz / d; veh = col.hitCol && col.hitCol.veh; who = col.hitBody; }
      }
      if (!any) break;
    }
    col.withBodies = false;
    const wl = col.waterLevel(this.x, this.z), gy = col.groundAt(this.x + f[0] * this.M.fx, this.z + f[1] * this.M.fx, this.y + 0.5);
    // a drop no wheel goes over, water: the brakes, at the very edge
    if (gy < this.y - 1.1 || (wl !== null && gy < wl - 0.1)) { this.x = ox; this.z = oz; this.u = 0; return false; }
    if (!best) return false;
    // how fast it ran into it (a car brings a speed of its own)
    let vx = f[0] * this.u, vz = f[1] * this.u; const cv = veh && veh.v ? veh.v : 0; if (cv) { vx -= (veh.fx || 0) * cv; vz -= (veh.fz || 0) * cv; } const vn = -(vx * nx + vz * nz);
    if (who) { if (vn > 0.4) sys.ranInto(this, who, vn, nx, nz); this.u *= 0.55; return false; }
    if (vn > (this.moto ? 5.2 : 4.4)) { sys.fall(this, vn, nx, nz, veh); return true; }
    if (vn > 0.8) sys.sound('knock', this, vn);
    // along the wall, or stopped by it
    const al = f[0] * nx + f[1] * nz; if (al * sign(this.u) < 0) { this.u *= max(0, 1 - al * al * 1.4) * (vn > 0.8 ? 0.85 : 1); if (abs(al) < 0.8) { const s = sign(f[1] * nx - f[0] * nz); this.yaw = wrap(this.yaw + s * min(0.05, best * 0.8)); } }
    return false;
  }
  // everything where it belongs: both wheels on the ground at their lowest point, whatever the lean
  pose() {
    const M = this.M, P = this.P, R = M.R, tr = this.d.tr, L = this.lean + (this.moto || !this.push ? 0 : 0);
    P.steer.quaternion.setFromAxisAngle(this.ax, this.steer); P.wf.rotation.z = this.spin[1]; P.wr.rotation.z = this.spin[0]; if (P.stand) P.stand.rotation.z = M.up * (1 - this.standK);
    if (this.pd) { P.crank.rotation.z = this.crank; for (const i of [0, 1]) { const q = this.pd[i], n = i ? 'pr' : 'pl', a = q.a + this.crank; q.x = M.bb[0] + cos(a) * q.r; q.y = M.bb[1] + sin(a) * q.r; if (P[n]) P[n].position.set(q.x, q.y, 0); } }
    let y0 = this.wy[0], pitch = Math.asin(clamp((this.wy[1] - this.wy[0]) / M.wb, -0.7, 0.7)); const lift = this.fell ? this.lay() : 0;
    for (let i = 0; i < 2; i++) {
      this.m.makeRotationY(this.yaw - PI / 2).setPosition(this.x, y0 + lift, this.z).multiply(_m.makeRotationZ(pitch).setPosition(M.rx - M.rx * cos(pitch), -M.rx * sin(pitch), 0)).multiply(_n.makeRotationX(L));
      if (this.fell) break;
      // the lowest point of each wheel against the ground under it
      this.at(M.rx, R, 0, _v); _w.set(0, 0, 1).transformDirection(this.m); const a = _v.y - (R - tr) * sqrt(max(0, 1 - _w.y * _w.y)) - tr - this.wy[0];
      this.bar(M.fx, R, 0, _v); _w.set(0, 0, 1).applyAxisAngle(this.ax, this.steer).transformDirection(this.m); const b = _v.y - (R - tr) * sqrt(max(0, 1 - _w.y * _w.y)) - tr - this.wy[1];
      y0 -= a; pitch -= (b - a) / M.wb;
    }
    this.pitch = pitch; this.g.matrixWorldNeedsUpdate = true;
  }
  // lying on its side: down on the pedal and the bar's end, whatever comes first
  lay() { const s = sin(abs(this.lean)), c = cos(this.lean), M = this.M; let up = 0; const t = (y, z) => { up = max(up, z * s - y * c); }; t(M.grip[1], M.grip[2] + 0.07); if (this.pd) for (const q of this.pd) t(q.y, abs(q.z) + 0.05); else { t(0.21, 0.17); t(0.45, 0.17); } return up; }
}
const _b = { x: 0, z: 0 };

export class Cycles {
  constructor(g) {
    this.g = g; this.T = g.traffic; this.group = new THREE.Group(); g.scene.add(this.group); this.on = null; this.seq = null; this.left = []; this.focus = null; this.near = []; this.scan = 0; this.saddle = new Saddle(this); this.fallen = null; this.bell = 0; this.hornOn = false;
  }
  sound(k, c, v = 1) { this.T.sounds.push({ type: 'cyc', k, x: c.x, z: c.z, v, moto: c.moto }); }
  // the ones in reach, of the street's and of those left somewhere
  look() {
    const P = this.g.player.pos, out = this.near; out.length = 0;
    for (const nc of this.g.world.near.values()) { const R = nc.rides; if (R) for (const r of R) if (!r.gone && abs(r.x - P.x) < 3.5 && abs(r.z - P.z) < 3.5 && abs(r.y - P.y) < 1.4) { r.nc = nc; out.push(r); } }
  }
  pick() {
    const g = this.g, P = g.player; this.focus = null;
    if (this.on) { if (!this.seq) this.focus = { exit: true, label: abs(this.on.u) < 1.6 ? 'Get off' : '' }; return; }
    if (this.seq || P.car || P.seat || P.aboard || P.fall || P.script || P.where !== 'out' || P.inWater > 0 || P.anim.board.active || P.anim.board.riding || (g.story && g.story.D && g.story.D.on)) return;
    let best = null, bd = 1.15; const fx = sin(P.facing), fz = cos(P.facing), T = (o, yaw) => { const s = sin(yaw), c = cos(yaw), dx = P.pos.x - o.x, dz = P.pos.z - o.z, a = clamp(dx * s + dz * c, -0.6, 0.6), ex = dx - s * a, ez = dz - c * a, d = hypot(ex, ez) + (d2(ex, ez) > 0.3 ? 0.35 : 0); if (d < bd) { bd = d; best = o; } }, d2 = (x, z) => (x * fx + z * fz) / (hypot(x, z) || 1);
    for (const r of this.near) if (!r.gone) T(r, r.yaw);
    for (const c of this.left) if (abs(c.y - P.pos.y) < 1.4) T(c, c.yaw);
    if (best) this.focus = { b: best, label: (best.cycle ? best.fell ? 'Pick up the ' : 'Ride your ' : 'Ride the ') + (best.kind === 'scoot' ? 'scooter' : 'bicycle') };
  }
  use() { const f = this.focus; if (!f || this.seq) return null; if (f.exit) return f.label ? this.off() : null; return this.take(f.b); }
  // out of the street's mesh, onto its own wheels
  lift(r) {
    const nc = r.nc, m = nc.solid; r.gone = true; TAKEN.add(r.key);
    if (m && m.geometry.index) { const ix = m.geometry.index; ix.array.fill(ix.array[r.i0] || 0, r.i0, r.i1); ix.addUpdateRange(r.i0, r.i1 - r.i0); ix.needsUpdate = true; }
    if (r.c) { const col = this.g.collision, L = col.chunks.get(nc.handle), i = L ? L.indexOf(r.c) : -1; col._remove(r.c); if (i >= 0) L.splice(i, 1); }
    return new Cycle(this, r);
  }
  take(b) {
    const P = this.g.player, A = P.anim; if (A.board.active) return 'Step off the board first.';
    const c = b.cycle ? b : this.lift(b); if (b.cycle) this.left.splice(this.left.indexOf(b), 1); c.unsolid();
    if (A.items.held || A.items.busy) A.items.stowNow(); A.gear.stopPhone(true); if (A.gear.smoking) A.gear.stopSmoke(A.lastS || {}, 'flick'); if (A.emote) A.stopEmote();
    this.on = c; P.car = c; P.seat = null; P.baseFov = this.g.settings.fov; c.u = 0; c.push = 0; c.engine = false; c.yawPrev = c.yaw;
    this.seq = { k: 'on', t: 0, x: P.pos.x, y: P.pos.y, z: P.pos.z, f: P.facing, l0: c.lean, up: c.fell ? 0.55 : 0 }; this.saddle.start(c); return null;
  }
  off() {
    const c = this.on; if (!c) return null; const p = this.side(c); if (!p) return 'No room to get off here.';
    c.u = 0; c.push = 0; c.engine = false; c.rpm = 0; this.seq = { k: 'off', t: 0, to: p, l0: c.lean, s: c.steer }; return null;
  }
  // where one stands beside it: on its left, else on its right, else behind it
  side(c) {
    const col = this.g.collision, sx = c.M.seat[0], f = sin(c.yaw), k = cos(c.yaw);
    for (const [lx, lz] of [[sx + 0.12, -0.46], [sx + 0.12, 0.46], [sx - 0.75, -0.2], [sx + 0.12, -0.75], [sx + 0.12, 0.75]]) { const x = c.x + f * lx - k * lz, z = c.z + k * lx + f * lz, y = col.groundAt(x, z, c.y + 0.6); if (!isFinite(y) || abs(y - c.y) > 0.45) continue; if (col.penetration({ x, z }, y, 1.6, 0.26, 0.4) > 0.03) continue; return { x, y, z, sd: lz > 0 ? 1 : -1 }; }
    return null;
  }
  // set down where it is, at once (fast travel, a scene)
  leave() {
    const c = this.on, P = this.g.player; if (!c) return; P.anim.stopEmote(); P.anim.emoteFast = true; P.car = null; c.u = c.r = 0; c.steer = 0.1; this.stand(c); const p = this.side(c); if (p) P.pos.set(p.x, p.y, p.z); this.cam(); this.on = null; this.seq = null;
  }
  cam() { const C = this.g.camera, f = this.g.settings.fov; if (C.fov !== f) { C.fov = f; C.updateProjectionMatrix(); } }
  // on its stand, one of the few that are remembered
  stand(c) { c.standK = 1; c.engine = false; c.push = 0; c.lean = c.fell ? c.lean : c.restLean(); c.settle(); c.pose(); c.solid(); this.left.push(c); while (this.left.length > KEEP) { const o = this.left.shift(); if (o.key) TAKEN.delete(o.key); o.drop(); } }
  // over the bars
  fall(c, v, nx, nz, veh) {
    const g = this.g, P = g.player, A = P.anim; this.sound('crash', c, v); if (veh && veh.S && g.traffic.crash) { veh.horn = 1.2; }
    A.stopEmote(); A.emoteFast = true; P.car = null; this.on = null; this.seq = null; this.cam(); this.saddle.end();
    // the bike goes down to one side of him, he comes down beside it
    const w0 = c.lean > 0.02 ? 1 : c.lean < -0.02 ? -1 : Math.random() < 0.5 ? 1 : -1, f = sin(c.yaw), l = cos(c.yaw), col = g.collision; let sd = 0, to = null;
    for (const w of [w0, -w0]) for (const [a, b] of [[-0.15, 0.62], [-0.55, 0.62], [-0.9, 0.45]]) { if (to) break; const q = { x: c.x + f * a + l * b * w, z: c.z + l * a - f * b * w }, y = col.groundAt(q.x, q.z, c.y + 0.4); if (isFinite(y) && abs(y - c.y) < 0.4 && col.penetration(q, y, 1.6, 0.26, 0.4) < 0.03) { to = { ...q, y }; sd = w; } }
    if (!to) { to = this.side(c) || { x: c.x - f * 1.2, y: c.y, z: c.z - l * 1.2 }; sd = w0; } P.pos.set(to.x, to.y, to.z); P.facing = c.yaw;
    P.vel.set(0, 0, 0); P.vy = 0; P.grounded = true; P.fall = A.knock('front', 0); P.fallV = v; c.u = 0; c.fell = 1; this.fallen = { c, t: 0, l0: c.lean, sd, s0: c.steer, vx: nx * v * 0.22, vz: nz * v * 0.22 };
    if (g.traffic.crash) { g.traffic.crash.jolt = max(g.traffic.crash.jolt, min(0.8, v / 12)); g.traffic.crash.jt = 0; }
  }
  // into somebody on foot
  ranInto(c, b, v, nx, nz) {
    const g = this.g; if ((this.bumpT || 0) > 0) return; this.bumpT = 0.7; if (typeof b.sp === 'string') { if (g.wildlife && g.wildlife.bumped) g.wildlife.bumped(b, { ...c, S: c.S, u: c.u, x: c.x, z: c.z, yaw: c.yaw }); return; }
    const N = g.people; if (!N) return; this.sound('knock', c, v); if (N.knock(b, -nx, -nz, min(4.5, v), c)) N.says(b, v > 2.6 ? 'knock' : 'bump');
  }

  // before the player moves: the ride itself, getting on and off
  update(dt) {
    const g = this.g, P = g.player, inp = g.input, c = this.on; this.bumpT = max(0, (this.bumpT || 0) - dt); this.scan -= dt;
    if (this.scan <= 0) { this.scan = 0.25; if (!c) this.look(); for (const o of this.left) { const d = abs(o.x - P.pos.x) + abs(o.z - P.pos.z); o.g.visible = d < 220; if (d > 90) o.set = false; else if (!o.set) { o.set = true; o.settle(); o.pose(); o.solid(); } } }
    if (this.fallen) this.tumble(dt);
    if (!c) { this.hornOn = false; this.pick(); return; }
    // (somebody else took the player: a scene, a fast journey)
    if (P.car !== c) { P.car = c; this.leave(); this.pick(); return; }
    if (this.seq) this.run(dt); else {
      const live = !g.hud.open && g.started !== false && !P.script, k = (q) => live && inp.down(q), gp = live && inp.gp;
      let gas = k('KeyW') || k('ArrowUp') ? 1 : 0, brk = k('KeyS') || k('ArrowDown') ? 1 : 0, st = (k('KeyA') || k('ArrowLeft') ? 1 : 0) - (k('KeyD') || k('ArrowRight') ? 1 : 0); if (gp) { gas = max(gas, gp.rt); brk = max(brk, gp.lt); if (abs(gp.lx) > 0.12) st = -gp.lx; }
      const hard = k('ShiftLeft') || k('ShiftRight') || !!(live && inp.gpRun), hand = k('Space') || !!(gp && gp.hand), n = max(1, Math.ceil(dt / 0.021));
      for (let i = 0; i < n && this.on === c; i++) c.step(dt / n, brk ? 0 : gas, brk, st, hard, hand);
      const horn = (k('KeyQ') && !inp.frozen) || !!(gp && gp.horn); if (horn && !this.hornOn) this.sound(c.moto ? 'beep' : 'bell', c); this.hornOn = horn;
      if (this.on !== c) { this.pick(); return; }
    }
    c.pose(); this.saddle.place(dt);
    // the view goes round with it
    const dy = wrap(c.yaw - (c.yawPrev ?? c.yaw)); c.yawPrev = c.yaw; P.yaw += dy; this.pick();
  }
  tumble(dt) {
    const F = this.fallen, c = F.c; F.t += dt; const k = ss(0, 0.55, F.t), col = this.g.collision; c.lean = F.l0 + (F.sd * 1.12 - F.l0) * k * k; c.steer = F.s0 + (F.sd * -0.5 - F.s0) * k; const e = exp(-2.2 * dt); F.vx *= e; F.vz *= e; _b.x = c.x + F.vx * dt; _b.z = c.z + F.vz * dt; col.pushOut(_b, c.y, 0.8, 0.3, 0.25); c.x = _b.x; c.z = _b.z; c.wy[0] = c.under(c.M.rx, c.wy[0]); c.wy[1] = c.under(c.M.fx, c.wy[1]); c.y = (c.wy[0] + c.wy[1]) / 2; c.spin[0] -= 6 * e * dt * (1 - k * 0.5); c.pose(); if (F.t > 0.45 && !F.s) { F.s = 1; this.sound('drop', c, 3); }
    if (F.t > 1.2) { this.fallen = null; c.fell = c.lean; this.stand(c); }
  }
  // a step up to it, the stand, a leg over; and back
  run(dt) {
    const q = this.seq, c = this.on, P = this.g.player, S = this.saddle; q.t += dt;
    if (q.k === 'on') {
      const T0 = 0.35 + q.up, s = this.side(c) || { x: q.x, y: q.y, z: q.z, sd: -1 }; if (!q.sd) { q.sd = s.sd; q.s = s; }
      const s1 = q.s; if (c.fell && q.t > 0.3) { const k = ss(0.3, 0.3 + q.up, q.t); c.lean = q.l0 * (1 - k); if (k >= 1) { c.fell = 0; c.lean = 0; } }
      if (q.t < T0) { const k = ss(0, T0, q.t); P.pos.set(q.x + (s1.x - q.x) * k, q.y + (s1.y - q.y) * k, q.z + (s1.z - q.z) * k); P.facing = q.f + wrap(c.yaw - q.f) * k; S.k = 0; S.sd = q.sd; }
      else {
        if (!q.a) { q.a = 1; c.fell = 0; P.anim.playEmote('ride'); }
        const t = q.t - T0; S.k = clamp(t / 0.95, 0, 1); S.sd = q.sd; if (t > 0.42 && !q.b) { q.b = 1; this.sound('stand', c); } if (t > 0.42) c.standK = max(0, c.standK - dt / 0.25); c.lean += (-(c.moto ? 0.07 : 0.11) - c.lean) * (1 - exp(-5 * dt)); c.foot = 1; c.steer += (0 - c.steer) * (1 - exp(-5 * dt));
        const e = 1 - exp(-6 * dt); P.yaw += wrap(c.yaw + PI - P.yaw) * e; P.pitch += (-0.14 - P.pitch) * e;
        if (c.moto && t > 0.95 && !q.c) { q.c = 1; this.sound('start', c); }
        if (t > (c.moto ? 1.35 : 0.95)) { this.seq = null; c.engine = c.moto; }
      }
      return;
    }
    // off: down to its left, the stand kicked out
    const t = q.t; S.k = 1 - clamp((t - 0.1) / 0.85, 0, 1); S.sd = q.to.sd; S.to = q.to; c.steer += (0.12 - c.steer) * (1 - exp(-4 * dt)); if (t > 0.45) c.standK = min(1, c.standK + dt / 0.25); if (t > 0.6 && !q.b) { q.b = 1; this.sound('stand', c); } if (t > 0.5) c.lean += (c.restLean() - c.lean) * (1 - exp(-7 * dt));
    if (t > 1) { P.anim.stopEmote(); P.pos.set(q.to.x, q.to.y, q.to.z); P.facing = c.yaw; P.car = null; P.vy = 0; P.grounded = true; P.vel.set(0, 0, 0); this.on = null; this.seq = null; S.end(); this.stand(c); this.cam(); this.scan = 0; }
  }
  // the lamps in the dark: the bicycle's little dynamo lamp needs the wheel to turn
  glow(quad) {
    const c = this.on; if (!c || this.seq) return; const run = c.moto ? 1 : clamp(abs(c.u) / 2, 0, 1); if (run < 0.05) return; const M = c.M; c.bar(M.lamp[0] + 0.03, M.lamp[1], M.lamp[2], _v); quad(_v.x, _v.y, _v.z, 0, 0, 0, 0, 1, 0.92, 0.76, 0.55 * run, 3, c.moto ? 0.24 : 0.13);
    c.at(M.tail[0] - 0.03, M.tail[1], 0, _v); quad(_v.x, _v.y, _v.z, 0, 0, 0, 0, 1, 0.1, 0.05, (c.brake > 0.05 && c.moto ? 0.8 : 0.35), 3, 0.12);
    const f = c.yaw + c.steer * 0.8, len = c.moto ? 7 : 3.4, hw = c.moto ? 2.3 : 1.1, x = c.x + sin(f) * (len + 0.7), z = c.z + cos(f) * (len + 0.7), y = this.g.collision.groundAt(x, z, c.y + 1); if (isFinite(y) && abs(y - c.y) < 1.2) quad(x, y + 0.05, z, -cos(f) * hw, sin(f) * hw, sin(f) * len, cos(f) * len, 1, 0.93, 0.78, (c.moto ? 0.5 : 0.3) * run, 2, 0);
  }
  save() { const f = (c, on) => ({ k: c.kind, c: c.col, h: +c.h.toFixed(4), x: +c.x.toFixed(2), y: +c.y.toFixed(2), z: +c.z.toFixed(2), w: +c.yaw.toFixed(3), key: c.key || undefined, f: c.fell ? +c.fell.toFixed(2) : undefined, on: on ? 1 : undefined }); const L = this.left.map((c) => f(c)); if (this.on) L.push(f(this.on, 1)); else if (this.fallen) L.push(f(this.fallen.c)); return L.length ? L : undefined; }
  // before the streets are built: the ones that are not where they were
  prepare(L) { this.saved = Array.isArray(L) ? L.filter((q) => q && DO[q.k] && isFinite(q.x) && isFinite(q.z) && /^#[0-9a-f]{6}$/i.test(q.c)).slice(-KEEP - 1) : []; for (const q of this.saved) if (typeof q.key === 'string') TAKEN.add(q.key.slice(0, 40)); }
  restore() {
    const P = this.g.player; for (const q of this.saved || []) {
      const c = new Cycle(this, { kind: q.k, col: q.c, h: clamp(+q.h || 0.3, 0, 1), x: q.x, y: isFinite(q.y) ? q.y : 0, z: q.z, yaw: +q.w || 0, key: q.key, fallen: q.f || 0 });
      if (q.on && !P.car && !P.seat) { this.on = c; P.car = c; P.baseFov = this.g.settings.fov; c.standK = 0; c.engine = c.moto; c.yawPrev = c.yaw; this.saddle.start(c); this.saddle.k = 1; P.anim.playEmote('ride'); P.yaw = c.yaw + PI; P.pitch = -0.18; c.pose(); this.saddle.place(0); } else this.stand(c);
    }
    this.saved = null;
  }
  // a new game: all of them back where they stood
  reset() { this.leave(); for (const c of this.left.splice(0)) { if (c.key) TAKEN.delete(c.key); c.drop(); } TAKEN.clear(); }
}
void keyOf;
