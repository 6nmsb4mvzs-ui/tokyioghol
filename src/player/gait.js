// The feet. A foot that is down stays where it is on the ground while the body goes over it; it
// comes up when its time is over and is put down where the next step needs it. Standing, a foot
// that ends up in a bad place takes a step of its own. From a stand one foot goes first, a few
// short pushing steps with the body ahead of them get her up to speed, and she comes to rest
// over the last step instead of freezing in the middle of one.
//
// Places are in root space (+X her left, +Z ahead, metres of the model): x, z is the point under
// the ankle of a flat foot.
import { clamp, lerp, sstep, smoother, damp, wrap, fract, ANKLE, HEEL, BALL, SCALE } from './ik.js';

const { sin, cos, abs, hypot, max, min, sign, PI, exp } = Math;
const foot = () => ({ x: 0, z: 0, yaw: 0, p: 0, on: true, ax: 0, ay: ANKLE, az: 0, c: 1, t: 0, T: 0.3, h: 0.05, fx: 0, fy: 0, fz: 0, fp: 0, fw: 0 });
// the ankle of a foot turned up on its heel (p < 0) or its ball (p > 0) about the point it stands on
const roll = (p, o) => { const c = cos(p), s = sin(p); if (p < 0) { o.y = ANKLE * c - HEEL * s; o.d = -HEEL + ANKLE * s + HEEL * c; } else { o.y = ANKLE * c + BALL * s; o.d = BALL + ANKLE * s - BALL * c; } return o; };
const _r = { y: 0, d: 0 };
// how a foot is turned while it is down (u 0..1): heel first, flat, up over the ball
export const pitchAt = (u, a, b) => (u < 0.5 ? a * (1 - sstep(0, 0.17, u)) : b * Math.pow(sstep(0.44, 1.04, u), 1.45) * 1.02);

export class Gait {
  constructor() {
    this.f = [foot(), foot()]; this.f[0].x = -0.105; this.f[1].x = 0.105;
    this.cycle = 0; this.steps = 0; this.walking = false; this.face = null; this.contact = [1, 1];
    this.run = 0; this.runT = 0; this.sprint = 0; this.jog = 0;      // walk (0) or run (1), sprinting, an easy run
    this.drive = 0; this.brake = 0; this.v0 = 0; this.acc = 0;       // getting up to speed, pulling up
    this.first = 0; this.lead = 0; this.pause = 0; this.shift = 0;    // since setting off; the foot that went first; the weight taken off a foot that steps
    this.beta = 0.58; this.freq = 1; this.range = 0; this.off = 0; this.pA = 0; this.pB = 0;
    // a walk is never quite the same twice
    this.vary = { rate: 1, arms: 1, bias: 0, sway: 1, wide: 0 };
  }
  // put the feet down here now (after a jump, getting up)
  plant(i, x, z, yaw = 0) { const f = this.f[i]; f.x = x; f.z = z; f.yaw = yaw; f.p = 0; f.on = true; f.c = 1; }
  ankle(f) { roll(f.p, _r); f.ax = f.x + sin(f.yaw) * _r.d; f.az = f.z + cos(f.yaw) * _r.d; f.ay = _r.y; }
  from(f) { f.on = false; f.fx = f.ax; f.fy = f.ay; f.fz = f.az; f.fp = f.p; f.fw = f.yaw; f.t = 0; }

  // o: { v (smoothed speed), vx, vz (root space, world metres), speed, want (speed asked for), facing, mv (direction), weight, wade, air, ride, stand(i, out) }
  update(dt, o) {
    const F = this.f, V = this.vary, turn = this.face === null ? 0 : wrap(o.facing - this.face); this.face = o.facing;
    // what the ground does under the feet: it goes back as she goes on, and round as she turns
    const cd = cos(turn), sd = sin(turn), gx = (o.vx * dt) / SCALE, gz = (o.vz * dt) / SCALE;
    for (const f of F) { if (f.on) { const x = f.x * cd - f.z * sd - gx, z = f.x * sd + f.z * cd - gz; f.x = x; f.z = z; f.yaw = wrap(f.yaw - turn); } else { const x = f.fx * cd - f.fz * sd, z = f.fx * sd + f.fz * cd; f.fx = x; f.fz = z; f.fw = wrap(f.fw - turn); } }
    // speeding up or slowing down
    const a = clamp((o.speed - this.v0) / max(dt, 1e-3), -20, 20); this.v0 = o.speed; this.acc = damp(this.acc, a, 16, dt);
    const wn = o.want || 0, dT = o.air ? 0 : max(clamp(this.acc / 6.5, 0, 1), 0.9 * clamp((wn - o.speed) / 2.6, 0, 1)) * sstep(0.8, 5.5, wn), bT = o.air ? 0 : clamp(-this.acc / 9, 0, 1) * sstep(0.8, 3.2, o.speed + 0.4);
    this.drive = damp(this.drive, dT, dT > this.drive ? 17 : 4.2, dt); this.brake = damp(this.brake, bT, bT > this.brake ? 14 : 7, dt);
    // walking turns into running from one step to the next, not little by little
    if (o.v > (this.runT ? 1.95 : 2.25)) this.runT = 1; else this.runT = 0;
    this.run += clamp(this.runT - this.run, -dt * 4.2, dt * (4.2 + 2 * this.drive)); const rk = this.runK = smoother(this.run);
    this.sprint = damp(this.sprint, sstep(6.6, 8.6, o.v), 4, dt); this.jog = damp(this.jog, 1 - sstep(3.0, 5.4, o.v), 5, dt);
    if (o.air) { this.walking = o.speed > 0.3; for (const f of F) f.on = false; this.aired = true; return; }
    const go = o.speed > 0.3 && !o.ride;
    if (this.aired) this.land(go, o); this.aired = false;
    if (go) { if (!this.walking) this.begin(o); this.walk(dt, o, rk); } else { if (this.walking) this.settle(o); this.stand(dt, o); }
    for (const i of [0, 1]) this.contact[i] = F[i].on ? 1 : 0;
  }
  // both feet come down from a jump: the leading one first when she runs on
  land(go, o) {
    const L = o.airLead || 0;
    if (go) { this.walking = true; this.cycle = L ? 0.5 : 0; this.params(o, this.runK || 0); const f = this.f[L], z = this.range * 0.5 + this.off; this.plant(L, (L ? 1 : -1) * 0.07 + o.mv.x * z, o.mv.y * z); const g = this.f[1 - L]; g.ax = -f.x; g.ay = ANKLE + 0.18; g.az = -0.25; g.p = 0.5; this.from(g); this.steps++; return; }
    this.walking = false; this.plant(L, (L ? 1 : -1) * 0.13, 0.1, L ? 0.16 : -0.16); this.plant(1 - L, (L ? -1 : 1) * 0.12, -0.06, L ? -0.12 : 0.12);
  }
  // setting off: the foot without weight on it goes first, or the one on the side she turns to
  begin(o) {
    const F = this.f; this.walking = true; this.first = 0;
    let L = o.weight < 0 ? 1 : 0; const lag = (F[0].x - F[1].x) * o.mv.x + (F[0].z - F[1].z) * o.mv.y;
    if (abs(lag) > 0.16) L = lag < 0 ? 0 : 1; else if (abs(o.mv.x) > 0.5) L = o.mv.x > 0 ? 1 : 0;
    if (!F[1 - L].on) L = 1 - L; this.lead = L; this.params(o, 0); this.cycle = fract(this.beta + 0.012 + (L ? 0.5 : 0));
    this.from(F[L]); const V = this.vary, r = Math.random; V.rate = 0.96 + 0.08 * r(); V.arms = 0.82 + 0.36 * r(); V.bias = (r() - 0.5) * 0.3; V.sway = 0.8 + 0.5 * r(); V.wide = (r() - 0.35) * 0.02;
  }
  params(o, rk) {
    const v = o.v, vg = max(v, 0.3), j = this.jog, sp = this.sprint, d = this.drive, b = this.brake, R = (a, c, e) => lerp(lerp(c, a, j), e, sp), brisk = clamp(vg / 1.9, 0, 1);
    // how often: a walk by the length of its stride; running, quick short steps while the speed builds or goes
    const fW = max(0.82, vg / max(0.52 + 0.46 * min(v, 2.6), 0.5)) * this.vary.rate * (1 + 0.16 * d + 0.12 * b), fR = R(1.36, 1.3 + 0.056 * v, 1.32 + 0.06 * v) * (1 + 0.13 * d + 0.18 * b); this.freq = lerp(fW, fR, rk);
    this.beta = lerp(0.58, R(0.35, 0.25, 0.205) + 0.07 * d + 0.06 * b, rk);
    // where under the body a foot is down: behind it while she pushes on, ahead of it to pull up
    this.off = lerp(lerp(-0.03, -0.1, brisk) - 0.07 * d + 0.08 * b, R(-0.09, -0.12, -0.16) - 0.17 * d * (1 - 0.75 * sstep(3, 6, v)) + 0.2 * b, rk);
    // (no further back than the leg reaches with the hips up: then the foot is up again sooner)
    this.range = ((v / SCALE) * this.beta) / this.freq; { const m = 2 * max(0.14, lerp(0.74, 0.6, rk) + this.off); if (this.range > m) { this.beta = max(0.16, this.beta * m / this.range); this.range = ((v / SCALE) * this.beta) / this.freq; } }
    this.pA = lerp(lerp(-0.2, -0.36, brisk), R(-0.14, -0.06, 0.03) + 0.12 * d - 0.34 * b, rk); this.pB = lerp(lerp(0.62, 1.12, brisk), R(0.92, 1.0, 1.05), rk) + 0.1 * d - 0.35 * b;
    this.lift = lerp(0.075, R(0.17, 0.3, 0.42) * (1 - 0.35 * d - 0.45 * b), rk) * clamp(vg / 1.2, 0.35, 1) + (o.wade || 0) * 0.18;
    this.width = lerp(0.092 + this.vary.wide, 0.06, rk) + 0.05 * b;
  }
  walk(dt, o, rk) {
    this.first += dt; this.params(o, rk); const prev = this.cycle; this.cycle += this.freq * dt; const be = this.beta, mx = o.mv.x, mz = o.mv.y, wd = this.width + abs(mx) * 0.1, dir = clamp(mz * 2, -1, 1), F = this.f;
    for (const i of [0, 1]) {
      const f = F[i], sd = i ? 1 : -1, ph = fract(this.cycle + (i ? 0.5 : 0)), pp = fract(prev + (i ? 0.5 : 0)), aim = (u) => this.range * (0.5 - u) + this.off, lx = sd * wd;
      if (ph < be) {
        const u = ph / be, z = aim(u);
        if (!f.on) { f.on = true; f.x = lx + mx * z; f.z = mz * z; if (o.speed > 0.3) this.steps++; void pp; }
        // (the plan and the ground agree but for small things: they are evened out on the way)
        const k = 1 - exp(-3 * dt), tx = lx + mx * z, tz = mz * z; f.x += (tx - f.x) * k; f.z += (tz - f.z) * k; const ex = f.x - tx, ez = f.z - tz, e = hypot(ex, ez); if (e > 0.3) { f.x = tx + (ex * 0.3) / e; f.z = tz + (ez * 0.3) / e; }
        f.yaw = damp(f.yaw, clamp(f.yaw, -0.7, 0.7), 20, dt); const p = pitchAt(u, this.pA, this.pB) * dir; f.p = damp(f.p, p, 60, dt); f.c = 1; this.ankle(f);
      } else {
        if (f.on) { this.ankle(f); this.from(f); }
        const w = (ph - be) / (1 - be), z = aim(0); roll(this.pA * dir, _r); const tx = lx + mx * z, tz = mz * z + _r.d, ty = _r.y;
        const wz = rk > 0.5 ? smoother(clamp(w * 1.08 - 0.04, 0, 1)) : smoother(w), hw = Math.pow(w, lerp(1, 0.62, rk)), pm = lerp(0.12, 0.6, rk) * dir, yT = sd * lerp(0.09, 0.05, rk);
        f.ax = lerp(f.fx, tx, wz); f.az = lerp(f.fz, tz, wz) - rk * 0.12 * sin(PI * w) * (1 - w) * mz; f.ay = lerp(f.fy, ty, w) + this.lift * Math.pow(max(0, sin(PI * hw)), 1.2);
        // (the toes trail after the push, then come up for the landing)
        f.p = w < 0.5 ? lerp(f.fp, pm, sstep(0, 0.5, w)) : lerp(pm, this.pA * dir, sstep(0.5, 1, w)); f.yaw = f.fw + wrap(yT - f.fw) * sstep(0, 0.75, w); f.c = sstep(0.7, 1, w);
      }
    }
  }
  // the speed is gone: a foot in the air comes down beside the other
  settle(o) { this.walking = false; this.pause = 0.02; for (const i of [0, 1]) { const f = this.f[i]; if (!f.on) { this.from(f); f.T = 0.24; f.h = 0.035; } } void o; }
  // standing: at (x, z, yaw) is where a foot would like to be; one that is far off takes a step
  stand(dt, o) {
    const F = this.f, q = this._q || (this._q = { x: 0, z: 0, yaw: 0, y: 0, p: 0 }); this.pause -= dt; let sh = 0, up = F[0].on ? (F[1].on ? -1 : 1) : 0, best = -1, bw = 1;
    for (const i of [0, 1]) {
      const f = F[i]; o.stand(i, q);
      if (f.on) {
        const e = hypot(q.x - f.x, q.z - f.z) / 0.075 + abs(wrap(q.yaw - f.yaw)) / 0.42; if (up < 0 && this.pause <= 0 && e > bw) { bw = e; best = i; }
        // (nearly right: it stays, and gives the last centimetre while no weight is on it)
        const k = 1 - exp(-1.2 * dt); f.x += (q.x - f.x) * k; f.z += (q.z - f.z) * k; f.yaw += wrap(q.yaw - f.yaw) * k; f.p = damp(f.p, q.p, 13, dt); f.c = 1; this.ankle(f); f.ay += q.y;
      } else {
        f.t += dt; const w = min(1, f.t / f.T), k = smoother(w), pm = 0.28; f.x = q.x; f.z = q.z; f.ax = lerp(f.fx, q.x, k); f.az = lerp(f.fz, q.z, k); f.ay = lerp(f.fy, ANKLE, k) + f.h * Math.pow(sin(PI * Math.pow(w, 0.8)), 1.1); f.p = w < 0.45 ? lerp(f.fp, pm, sstep(0, 0.45, w)) : lerp(pm, 0, sstep(0.45, 1, w)); f.yaw = f.fw + wrap(q.yaw - f.fw) * k; f.c = sstep(0.7, 1, w); sh = (i ? -1 : 1) * sin(PI * w);
        if (w >= 1) { f.on = true; f.p = 0; f.yaw = q.yaw; f.c = 1; this.pause = 0.1; this.ankle(f); }
      }
    }
    if (best >= 0) { const f = F[best]; this.from(f); f.T = clamp(0.24 + 0.05 * bw, 0.27, 0.42); f.h = clamp(0.022 + 0.012 * bw, 0.03, 0.07); }
    this.shift = damp(this.shift, sh, 14, dt); void sign;
  }
}
