// Small things people do with themselves while nothing else is going on: look at their hands,
// scratch an arm, rub the neck, pull a sleeve down, wipe the nose, warm the fingers. Used by the
// player (player/anim.js) and by everybody else (world/npc/pose.js): the hands go to places given
// from the chest bone (x outward from the middle on that hand's side, y up, z forward), like
// everywhere in the animations. What comes out is laid over the pose with a weight that comes and goes.
const { sin, cos, max, min, PI } = Math, TAU = PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// up from a to b, down from c to d
const hill = (a, b, c, d, x) => ss(a, b, x) * (1 - ss(c, d, x));

// arm: [x, y, z, elbow towards x, y, z, twist (+ palm up), wrist x, wrist z, fist], w: its weight
// gx, gy: where the eyes go. v: spine, chest, neck, head (x forward, y turn, z tilt); sh: the shoulders up, up, forward, forward
export const IDLE = { arm: [new Float32Array(10), new Float32Array(10)], w: [0, 0], v: new Float32Array(12), sh: [0, 0, 0, 0], hy: 0, shut: 0, jaw: 0, gx: 0, gy: 0, fing: [null, null] };
const mk = () => ({ k: 0, f: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], t: [0, 0, 0, 0] }), FG = [mk(), mk()];
const arm = (i, w, ...a) => { IDLE.w[i] = w; for (let k = 0; k < 10; k++) IDLE.arm[i][k] = a[k] ?? (k === 9 ? 0.25 : 0); };
const ang = (k, x, y = 0, z = 0) => { IDLE.v[k * 3] += x; IDLE.v[k * 3 + 1] += y; IDLE.v[k * 3 + 2] += z; };       // 0 spine, 1 chest, 2 neck, 3 head
// single fingers of a hand: curl(finger 0..3) 0 straight, 1 closed; the thumb
const fing = (i, k, curl, spread = 0, th = 0.2) => { const F = FG[i]; F.k = k; for (let f = 0; f < 4; f++) { const c = curl(f), q = F.f[f]; q[0] = c * 1.05 + 0.04; q[1] = c * 1.35 + 0.08; q[2] = c * 0.8 + 0.05; q[3] = [0.12, 0.03, -0.07, -0.17][f] * spread; } F.t[0] = -0.1; F.t[1] = th * 0.5; F.t[2] = th * 0.7; F.t[3] = 0; IDLE.fing[i] = F; };

const DO = {
  // both hands up in front, palms first; the fingers close one after the other and open again; then
  // the backs of the hands
  hands(t, T, s, r) {
    const w = hill(0, 0.9, T - 1.0, T, t), k = ss(0.46, 0.6, t / T), op = ss(0.06, 0.2, t / T), wave = (f, o) => { const u = (t - 1.2 - f * 0.12 - o) / (T * 0.34); return u > 0 && u < 1 ? sin(u * PI) ** 2 : 0; };
    for (const i of [0, 1]) {
      const l = i === s ? 0 : 0.03, tr = 0.004 * sin(t * 31 + i * 2) * r;
      arm(i, w, 0.115 - 0.01 * k, -0.075 - l + tr, 0.265 - l * 0.5, 0.6, -1, -0.3, lerp(1.45, -1.15, k), lerp(-0.1, 0.1, k), lerp(-0.12, 0.12, k), 0.15);
      fing(i, w * op, (f) => lerp(0.3 + 0.62 * wave(f, i * 0.08), 0.1 + 0.08 * sin(t * 1.7 + f + i), k), 0.6 + 0.5 * k, 0.15 + 0.5 * wave(1.5, 0));
    }
    ang(0, 0.05 * w); ang(1, 0.05 * w); ang(2, 0.2 * w); ang(3, 0.36 * w, 0.1 * w * sin(t * 0.8), 0.05 * w * (s ? 1 : -1)); IDLE.gy = -0.55 * w; IDLE.gx = 0.35 * w * sin(t * 1.9 + 0.6);
  },
  // one forearm held out, the other hand scratches along it
  scratch(t, T, s, r) {
    const w = hill(0, 0.7, T - 0.8, T, t), on = hill(0.65, 0.95, T - 1.1, T - 0.8, t), q = sin(t * 17) * on, sl = 0.05 * sin(t * 1.9), o = 1 - s;
    arm(o, w, 0.075, -0.125, 0.235, 0.9, -0.8, -0.35, 0.55, 0.05, 0, 0.42);
    arm(s, w, -0.05 - sl + 0.012 * q, -0.03 + 0.01 * q, 0.235 - sl * 0.6, 1, -0.25, 0.25, -0.55, 0.12 + 0.2 * q, -0.5 - 0.1 * q, 0.4);
    fing(s, w, (f) => 0.4 + 0.12 * sin(t * 17 + f * 0.5) * on, 0.5, 0.3);
    ang(0, 0.04 * w); ang(1, 0.03 * w, (o ? 0.08 : -0.08) * w); ang(2, 0.12 * w, (o ? 0.12 : -0.12) * w); ang(3, 0.26 * w, (o ? 0.2 : -0.2) * w); IDLE.gy = -0.5 * w; IDLE.gx = (o ? 0.35 : -0.35) * w; void r;
  },
  // the back of the neck
  neck(t, T, s) {
    const w = hill(0, 0.75, T - 0.8, T, t), on = hill(0.7, 1, T - 1.1, T - 0.8, t), q = sin(t * 5.5) * on, d = s ? 1 : -1;
    arm(s, w, 0.075, 0.262 + 0.018 * q, -0.045, 1, 0.55, 0.35, 0.55, -0.35, 0.15 + 0.12 * q, 0.32);
    ang(1, 0.05 * w); ang(2, 0.16 * w, 0, -0.06 * d * w); ang(3, 0.18 * w, -0.1 * d * w, -0.12 * d * w); IDLE.sh[s] += 0.02 * w; IDLE.shut = 0.75 * on;
  },
  // through the hair, from the forehead back
  hair(t, T, s) {
    const w = hill(0, 0.65, T - 0.7, T, t), u = ss(0.65, T - 0.75, t), d = s ? 1 : -1;
    arm(s, w, lerp(0.115, 0.1, u), lerp(0.425, 0.355, u) + 0.05 * sin(u * PI), lerp(0.15, -0.05, u), lerp(0.7, 1, u), lerp(-0.8, 0.3, u), lerp(0.45, 0.12, u), 0.35, lerp(-0.1, -0.7, u), 0.1, 0.3);
    fing(s, w, () => 0.22, 0.9, 0.1); ang(2, lerp(0.1, -0.02, u) * w); ang(3, lerp(0.14, -0.1, u) * w, -0.05 * d * w, 0.1 * d * w); IDLE.sh[s] += 0.022 * w;
  },
  // the nose, with the back of the hand
  nose(t, T, s) {
    const w = hill(0, 0.45, T - 0.55, T, t), u = ss(0.45, T - 0.55, t), d = s ? 1 : -1;
    arm(s, w, lerp(0.045, 0.125, u), 0.345, 0.2, 1, -0.45, 0.25, -0.5, 0.05, 0.1, 0.62);
    ang(2, 0.05 * w); ang(3, 0.1 * w, (0.14 - 0.22 * u) * d * w, 0.04 * d * w);
  },
  // the eyes, tired
  eyes(t, T, s) {
    const w = hill(0, 0.6, T - 0.7, T, t), on = hill(0.55, 0.8, T - 0.9, T - 0.6, t), q = sin(t * 8) * on;
    arm(s, w, 0.075 + 0.006 * q, 0.3 + 0.006 * q, 0.2, 0.55, -1, 0.15, 0.35, -0.25, -0.15, 0.45); fing(s, w, (f) => (f < 1 ? 0.18 : 0.62), 0.2, 0.35);
    ang(1, 0.05 * w); ang(2, 0.16 * w); ang(3, 0.2 * w); IDLE.shut = on;
  },
  // a sleeve pulled down over the wrist
  sleeve(t, T, s) {
    const w = hill(0, 0.6, T - 0.65, T, t), n = (t - 0.7) / 0.62, q = n > 0 && t < T - 0.75 ? sin((n % 1) * PI) ** 2 : 0, o = 1 - s;
    arm(o, w, 0.1, -0.15, 0.245, 0.95, -0.75, -0.35, 0.2, 0, 0, 0.55); arm(s, w, -0.075 + 0.045 * q, -0.155, 0.235 + 0.02 * q, 1, -0.45, 0.05, 0.25, 0.15, 0.2, 0.75);
    ang(1, 0.03 * w); ang(2, 0.1 * w, (o ? 0.1 : -0.1) * w); ang(3, 0.22 * w, (o ? 0.14 : -0.14) * w); IDLE.gy = -0.5 * w; IDLE.gx = (o ? 0.3 : -0.3) * w;
  },
  // cold fingers rubbed against each other, then breath on them
  cold(t, T) {
    const w = hill(0, 0.7, T - 0.8, T, t), b = ss(T * 0.5, T * 0.62, t), q = sin(t * 15) * (1 - b) * ss(0.6, 0.9, t);
    for (const i of [0, 1]) arm(i, w, lerp(0.022, 0.03, b), lerp(-0.03, 0.265, b) + 0.02 * q * (i ? 1 : -1), lerp(0.25, 0.225, b), 0.7, -1, -0.1, 0.12, lerp(0, -0.25, b), 0, lerp(0.06, 0.5, b));
    ang(0, 0.05 * w); ang(1, 0.07 * w); ang(2, 0.1 * w); ang(3, 0.2 * w); for (let k = 0; k < 2; k++) IDLE.sh[k] += 0.02 * w; IDLE.jaw = 0.25 * b * w * (0.5 + 0.5 * sin(t * 4));
  },
  // both arms round oneself, the hands rubbing the upper arms
  hug(t, T, s) {
    const w = hill(0, 0.9, T - 0.9, T, t), q = sin(t * 7) * hill(0.9, 1.3, T * 0.55, T * 0.65, t);
    arm(s, w, -0.135, 0.02 + 0.02 * q, 0.13, 1, -0.75, 0.35, -0.35, 0.1, 0.3, 0.2); arm(1 - s, w, -0.125, -0.02 - 0.02 * q, 0.165, 1, -0.75, 0.4, -0.35, 0.1, 0.3, 0.2);
    ang(0, 0.07 * w); ang(1, 0.09 * w); ang(2, 0.06 * w); ang(3, 0.1 * w); for (let k = 0; k < 2; k++) { IDLE.sh[k] += 0.024 * w; IDLE.sh[2 + k] += 0.02 * w; }
  },
  // the shoulders roll back once or twice
  roll(t, T) {
    const w = hill(0, 0.4, T - 0.5, T, t), a = t / T * TAU * 2;
    for (let k = 0; k < 2; k++) { IDLE.sh[k] += 0.026 * w * (0.4 + 0.6 * sin(a)); IDLE.sh[2 + k] += 0.026 * w * cos(a); }
    ang(1, -0.05 * w * (0.5 + 0.5 * sin(a))); ang(2, 0, 0, 0.16 * w * sin(t / T * TAU)); ang(3, 0.03 * w, 0, 0.1 * w * sin(t / T * TAU));
  },
  // a breath that goes deep and comes out as a sigh
  sigh(t, T) {
    const u = hill(0, T * 0.4, T * 0.45, T * 0.7, t), d = hill(T * 0.42, T * 0.72, T * 0.8, T, t);
    ang(1, -0.075 * u + 0.06 * d); ang(0, -0.02 * u + 0.05 * d); ang(2, -0.03 * u + 0.08 * d); ang(3, -0.06 * u + 0.12 * d); for (let k = 0; k < 2; k++) IDLE.sh[k] += 0.02 * u - 0.012 * d; IDLE.jaw = 0.12 * d; IDLE.shut = 0.6 * d;
  },
  // the time
  watch(t, T, s) {
    const o = 1 - s, w = hill(0, 0.5, T - 0.6, T, t), d = o ? 1 : -1; void s;
    arm(o, w, 0.02, 0.0, 0.275, 1, -0.35, -0.2, -0.65, 0.1, 0, 0.55); ang(1, 0, 0.06 * d * w); ang(2, 0.14 * w, 0.05 * d * w); ang(3, 0.28 * w, 0.08 * d * w); IDLE.gy = -0.5 * w;
  },
  // the back of one hand rubbed with the other thumb
  thumb(t, T, s) {
    const w = hill(0, 0.8, T - 0.8, T, t), o = 1 - s, q = 0.012 * sin(t * 3.4);
    arm(o, w, 0.03, -0.23, 0.2, 1, -0.2, -0.45, -0.25, 0.1, 0, 0.35); arm(s, w, 0.0 + q, -0.205, 0.225, 1, -0.2, -0.45, 0.15, 0.1, 0, 0.45); ang(2, 0.12 * w); ang(3, 0.2 * w); ang(0, 0.03 * w); IDLE.gy = -0.45 * w;
  },
};
export const IDLE_T = { hands: 7.4, scratch: 4.2, neck: 3.8, hair: 2.5, nose: 1.6, eyes: 2.7, sleeve: 3.0, cold: 4.8, hug: 6.5, roll: 3.4, sigh: 3.4, watch: 2.4, thumb: 5.5 };
// what a thing looks like at time t of T; s: the hand that does it (0 left, 1 right), r: unrest 0..1
export function idleAt(name, t, T, s, r = 0) {
  IDLE.w[0] = IDLE.w[1] = 0; IDLE.v.fill(0); IDLE.sh[0] = IDLE.sh[1] = IDLE.sh[2] = IDLE.sh[3] = 0; IDLE.hy = IDLE.shut = IDLE.jaw = IDLE.gx = IDLE.gy = 0; IDLE.fing[0] = IDLE.fing[1] = null;
  DO[name](t, T, s, r); return IDLE;
}
// pick(list of [name, weight], random number)
export function pickIdle(L, x) { let S = 0; for (const q of L) S += q[1]; x *= S; for (const q of L) { x -= q[1]; if (x <= 0) return q[0]; } return L[0][0]; }

// ---------------------------------------------------------------- springs: a limb arrives with a
// little weight behind it instead of following the plan to the letter. x: where it should be, w: how
// stiff (1/s), z: damping. (implicit steps: steady at any frame rate)
export class Springs {
  constructor(n) { this.x = new Float32Array(n); this.v = new Float32Array(n); this.on = false; }
  at(i, x, w, z, dt) {
    if (!this.on) { this.x[i] = x; this.v[i] = 0; return x; }
    const h = min(dt, 0.1), k = w * w * h; this.v[i] = (this.v[i] + k * (x - this.x[i])) / (1 + 2 * z * w * h + k * h); return (this.x[i] += this.v[i] * h);
  }
  // a quaternion in Q at o, kept at i
  quat(i, Q, o, w, z, dt) {
    const X = this.x; if (this.on && X[i] * Q[o] + X[i + 1] * Q[o + 1] + X[i + 2] * Q[o + 2] + X[i + 3] * Q[o + 3] < 0) for (let k = 0; k < 4; k++) Q[o + k] = -Q[o + k];
    let l = 0; for (let k = 0; k < 4; k++) { Q[o + k] = this.at(i + k, Q[o + k], w, z, dt); l += Q[o + k] ** 2; } l = 1 / Math.sqrt(l || 1); for (let k = 0; k < 4; k++) Q[o + k] *= l;
  }
}
void max;
