// The same thing is never done quite the same way twice. Two kinds of change:
//   Shift: a pose held for long (a seat, a wall, a railing, a can in the hand) is left for another
//     way of holding it after a while, blended over a second or so;
//   pickWay: something done once (a sip, a bite, a jump) gets one of its ways, never the last one.
// And what the time of day, the weather and the breath do to the way somebody walks (mood).
import { Arm, Pose, lerp, sstep, damp, clamp, armIKRoot, ANKLE } from './ik.js';

const rnd = Math.random;
// W: how often each way comes; last: the one that must not come again at once
export function pickWay(W, last = -1) {
  let s = 0; for (let i = 0; i < W.length; i++) s += i === last ? 0 : W[i]; let r = rnd() * s;
  for (let i = 0; i < W.length; i++) { if (i === last) continue; r -= W[i]; if (r <= 0 && W[i] > 0) return i; } return 0;
}

export class Shift {
  constructor(W, lo, hi, T = 1.1) { this.W = W; this.lo = lo; this.hi = hi; this.T = T; this.start(); }
  start(v = pickWay(this.W, this.a)) { this.a = this.b = v; this.k = 1; this.t = lerp(this.lo, this.hi, rnd()); }
  to(v) { if (v === this.a || this.k < 1) return; this.b = this.a; this.a = v; this.k = 0; }
  // ok(v): whether way v fits right now; way 0 always does
  update(dt, ok = null) {
    if (this.k < 1) this.k = Math.min(1, this.k + dt / this.T);
    else if (ok && this.a && !ok(this.a)) this.to(0);
    else if ((this.t -= dt) < 0) { this.t = lerp(this.lo, this.hi, rnd()); const v = pickWay(this.W, this.a); this.to(!ok || ok(v) ? v : 0); }
  }
  get e() { return sstep(0, 1, this.k); }
  num(fn) { const a = fn(this.a); return this.k >= 1 ? a : lerp(fn(this.b), a, this.e); }
  // an arm by fn(P, way)
  arm(P, i, fn) { fn(P, this.a); if (this.k >= 1) return; A1.copy(P.arm[i]); fn(P, this.b); P.arm[i].blend(A1, this.e); }
  // the whole pose by fn(P, way), which starts from P
  pose(P, fn) { if (this.k >= 1) { fn(P, this.a); return; } P1.copy(P); fn(P, this.b); fn(P1, this.a); P.blend(P1, this.e); }
}
const A1 = new Arm(), P1 = new Pose();

// ---------------------------------------------------------------- one-off things
// a drink: how long, how far the head goes back, where the eyes go, what comes after
export const SIPS = [
  { dur: 2.15, tilt: 0.75, back: 1, yaw: 0, end: 1.35 },
  { dur: 2.9, tilt: 0.95, back: 1.45, yaw: 0, end: 2.1, lean: 0.05 },                   // a long one
  { dur: 1.95, tilt: 0.6, back: 0.55, yaw: 0.32, end: 1.15 },                             // a small one, looking somewhere
  { dur: 2.7, tilt: 0.7, back: 0.8, yaw: -0.12, end: 1.3, look: 1 },                     // a look at what is left
  { dur: 2.5, tilt: 0.78, back: 1.1, yaw: 0.1, end: 1.4, wipe: 1 },                      // the mouth wiped on the wrist
];
export const SIP_W = [2, 1.2, 1.6, 1, 1];
export const BITES = [
  { dur: 1.8, lean: 1, yaw: 0, down: 0 },
  { dur: 2.1, lean: 0.5, yaw: 0.35, down: 0 },                                           // chewing, looking around
  { dur: 2.0, lean: 1.5, yaw: 0, down: 0.12, pre: 0.1 },                                 // bent over it, so nothing falls on the clothes
  { dur: 2.2, lean: 0.8, yaw: -0.25, down: 0.05, look: 1 },                              // a look at it after
];
export const BITE_W = [2, 1.5, 1.2, 1];

// a jump: arms (both up / against the legs / kept low), how far the knees come up, a turn in the shoulders
export const JUMPS = [
  { both: 0, tuck: 1, tw: 0, wide: 0 }, { both: 1, tuck: 0.75, tw: 0, wide: 0.02 }, { both: 0.35, tuck: 1.35, tw: 0.12, wide: -0.05 }, { both: 0.15, tuck: 0.5, tw: -0.1, wide: 0.16 },
];
export const JUMP_W = [2, 1.2, 1.2, 1.2];
// coming down: the arms, a turn, how the back takes it
export const LANDS = [
  { x: -2.5, z: 3, sy: 0, sx: 0, one: 0 }, { x: -1.2, z: 4.2, sy: 0, sx: -0.35, one: 0 }, { x: -3.6, z: 1.6, sy: 0.8, sx: 0.4, one: 1 }, { x: 1.4, z: 3.4, sy: -0.6, sx: 0.55, one: 1 },
];
export const LAND_W = [2, 1.3, 1.3, 1];

// ---------------------------------------------------------------- sitting, leaning
const knee = (P, i, x, y, z, r = -0.3) => { const sd = i ? 1 : -1; armIKRoot(P, P.arm[i], sd, sd * x, y + 0.055, z + 0.07, 1, 0, -0.5, 0, -0.35, r, [-0.2, -1, 0.3]); P.arm[i].g = 0.3; };
// on a chair or a bench. h: the hips above the ground, fy: the feet's height, d: how far he sits (0..1)
export const CHAIR_W = [2.4, 1.8, 1.6, 1.5, 1.3, 1.2];
export function chair(P, v, h, fy, d, A) {
  const t = A.t, hipY = h;
  switch (v) {
    case 0: for (const i of [0, 1]) knee(P, i, 0.15, hipY + 0.06, 0.08); break;
    // slid down a little, the legs out in front with the ankles crossed, hands in the lap
    case 1:
      P.hz += 0.05 * d; P.hrx -= 0.16 * d; P.sx -= 0.02 * d; P.nx += 0.12 * d; P.ex += 0.04 * d;
      P.foot(0, -0.03, fy + 0.03, lerp(0, 0.4, d), -0.3 * d, 0.12, 0); P.foot(1, 0.05, fy + 0.055, lerp(0, 0.44, d), -0.35 * d, 0.02, 0);
      for (const i of [0, 1]) { const sd = i ? 1 : -1; armIKRoot(P, P.arm[i], sd, sd * 0.055, hipY + 0.115 + i * 0.02, 0.04, 1, 0, -0.6, 0, 0, 0, [-0.5, -0.6, -0.3]); P.arm[i].g = 0.45; } break;
    // bent forward, the forearms on the thighs, the hands together between the knees
    case 2:
      P.sx += 0.4 * d; P.cx += 0.14 * d; P.nx -= 0.22 * d; P.ex -= 0.16 * d; P.hrx += 0.1 * d;
      P.foot(0, -0.17, fy, lerp(0, 0.12, d), 0, -0.2, 1 - d); P.foot(1, 0.17, fy, lerp(0, 0.16, d), 0, 0.2, 1 - d);
      for (const i of [0, 1]) { const sd = i ? 1 : -1; armIKRoot(P, P.arm[i], sd, sd * 0.05, hipY + 0.115 + i * 0.02, 0.27, 1, -0.2, -0.5, 0, 0.2, 0, [-0.7, 0.1, -0.2]); P.arm[i].g = 0.5; } break;
    // one hand on the thigh, the other arm along the lap, the feet pulled back under the seat
    case 3:
      P.foot(0, -0.12, fy + 0.03, lerp(0, -0.02, d), 0.35 * d, -0.1, 0); P.foot(1, 0.13, fy, lerp(0, 0.2, d), 0, 0.2, 1 - d); P.sz += 0.05 * d; P.cz -= 0.03 * d; P.hx -= 0.01 * d; P.cy += 0.08 * d;
      knee(P, 1, 0.16, hipY + 0.06, 0.12); armIKRoot(P, P.arm[0], -1, 0.02, hipY + 0.12, 0.05, 1, -0.1, -0.5, 0, 0, 0, [-0.1, -1, 0.1]); P.arm[0].g = 0.35; break;
    // the hands beside him on the edge of the seat, the shoulders up a little
    case 4:
      P.sx += 0.08 * d; P.cx += 0.02 * d; P.u0y += 0.02 * d; P.u1y += 0.02 * d; P.nx += 0.02 * d;
      P.foot(0, -0.1, fy, lerp(0, 0.3, d), 0, -0.05, 1 - d); P.foot(1, 0.1, fy, lerp(0, 0.24, d), 0, 0.1, 1 - d);
      for (const i of [0, 1]) { const sd = i ? 1 : -1; armIKRoot(P, P.arm[i], sd, sd * 0.225, hipY - 0.055, -0.1, 1, 0, -0.9, 0, 0.35, 0, [0, -1, 0]); P.arm[i].g = 0.35; } break;
    // one leg stretched, that heel on the ground; a foot that taps now and then
    default: {
      const tap = Math.max(0, Math.sin(t * 8.5)) * sstep(0.2, 0.6, Math.sin(t * 0.42));
      P.foot(0, -0.14, fy, lerp(0, 0.12, d), 0, -0.15, 1 - d); P.foot(1, 0.17, fy + 0.02, lerp(0, 0.46, d), -(0.42 - 0.2 * tap) * d, 0.22, 0);
      P.hrz -= 0.03 * d; P.sz += 0.03 * d; knee(P, 0, 0.14, hipY + 0.06, 0.1); armIKRoot(P, P.arm[1], 1, 0.17, hipY + 0.06, 0.02, 1, 0, -0.6, 0, 0, -0.3, [-0.3, -1, 0.2]); P.arm[1].g = 0.35;
    }
  }
}
// on the ground
export const GROUND_W = [2, 1.5, 1.5, 1.2];
export function ground(P, v, d, A) {
  void A;
  switch (v) {
    // the knees up, the forearms on them
    case 0: P.foot(0, -0.16, ANKLE, lerp(0, 0.3, d), 0, -0.2, 0); P.foot(1, 0.15, ANKLE, lerp(0, 0.34, d), 0, 0.2, 0); P.k0 = P.k1 = 0.25; for (const i of [0, 1]) { const sd = i ? 1 : -1; armIKRoot(P, P.arm[i], sd, sd * 0.12, 0.43, 0.36, 1, 0, -0.6, 0, 0, -0.4, [-0.3, -1, 0.2]); P.arm[i].g = 0.4; } break;
    // one leg out, an arm on the other knee, the other hand on the ground behind
    case 1:
      P.sx -= 0.1 * d; P.cx -= 0.04 * d; P.nx += 0.1 * d; P.cy -= 0.12 * d; P.foot(0, -0.17, ANKLE, lerp(0, 0.3, d), 0, -0.15, 0); P.foot(1, 0.16, ANKLE - 0.01, lerp(0, 0.66, d), -0.2 * d, 0.3, 0); P.k0 = 0.2; P.k1 = 0.1;
      armIKRoot(P, P.arm[0], -1, -0.14, 0.43, 0.34, 1, 0, -0.6, 0, 0, -0.4, [-0.3, -1, 0.2]); P.arm[0].g = 0.4; armIKRoot(P, P.arm[1], 1, 0.27, 0.085, -0.2, 1, 0, -1, 0, -0.9, 0, [0, -1, 0]); P.arm[1].g = 0.05; break;
    // the arms round both knees
    case 2: P.sx += 0.06 * d; P.cx += 0.05 * d; P.foot(0, -0.09, ANKLE, lerp(0, 0.24, d), 0, -0.06, 0); P.foot(1, 0.09, ANKLE, lerp(0, 0.26, d), 0, 0.06, 0); P.k0 = P.k1 = 0.08; for (const i of [0, 1]) { const sd = i ? 1 : -1; armIKRoot(P, P.arm[i], sd, sd * 0.04, 0.34 - i * 0.03, 0.37, 1, 0, -0.4, 0, 0, 0, [-0.1, 0, -1]); P.arm[i].g = 0.5; } break;
    // leaning back on both hands, the legs out
    default: P.sx -= 0.36 * d; P.cx -= 0.12 * d; P.nx += 0.2 * d; P.ex += 0.1 * d; P.foot(0, -0.1, ANKLE, lerp(0, 0.6, d), -0.15 * d, -0.2, 0); P.foot(1, 0.1, ANKLE + 0.03, lerp(0, 0.64, d), -0.2 * d, 0.15, 0); P.k0 = P.k1 = 0.1; for (const i of [0, 1]) { const sd = i ? 1 : -1; armIKRoot(P, P.arm[i], sd, sd * 0.24, 0.085, -0.34, 1, 0, -1, 0, -0.9, 0, [0, -1, 0]); P.arm[i].g = 0.05; }
  }
}

// how he walks in the rain, in the cold, tired: m is kept by the Animator
export function mood(m, s, A, dt) {
  const air = s.air, out = !air || air.out > 0.5, rain = out && s.rain > 0.15 && !s.umbrella ? clamp(s.rain * 1.4, 0, 1) : 0, cold = out && air ? sstep(9, 1, air.t) : 0;
  m.rain = damp(m.rain, rain, 1.2, dt); m.cold = damp(m.cold, cold, 0.8, dt); m.tired = damp(m.tired, A.tired, 1.5, dt);
}
export function walkMood(P, m, w, run) {
  const r = m.rain * w * (1 - 0.4 * run), c = m.cold * w * (1 - run), t = m.tired * w * (1 - run);
  if (r + c + t < 0.004) return;
  const h = Math.max(r, c * 0.6);
  P.u0y += 0.016 * h; P.u1y += 0.016 * h; P.sx += 0.06 * r + 0.035 * t; P.cx += 0.05 * r + 0.03 * c + 0.05 * t; P.nx += 0.12 * r + 0.05 * c + 0.03 * t; P.ex += 0.06 * r - 0.02 * t; P.hy -= 0.008 * t;
}
