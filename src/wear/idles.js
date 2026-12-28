// Small things people do with themselves while nothing else is going on: look at their hands,
// scratch an arm, rub the neck, pull a sleeve down, wipe the nose, warm the fingers. Used by the
// player (player/anim.js) and by everybody else (world/npc/pose.js): the hands go to places given
// from the chest bone (x outward from the middle on that hand's side, y up, z forward), like
// everywhere in the animations. What comes out is laid over the pose with a weight that comes and goes.
const { sin, cos, max, min, abs, PI } = Math, TAU = PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// up from a to b, down from c to d
const hill = (a, b, c, d, x) => ss(a, b, x) * (1 - ss(c, d, x));

// hx, hy, hz: the hips moved, turn: turned; ft: a foot's ankle moved up, ahead, its toes down (+), turned out, on the ground (1)
// arm: [x, y, z, elbow towards x, y, z, twist (+ palm up), wrist x, wrist z, fist], w: its weight
// gx, gy: where the eyes go. v: spine, chest, neck, head (x forward, y turn, z tilt); sh: the shoulders up, up, forward, forward
export const IDLE = { arm: [new Float32Array(10), new Float32Array(10)], w: [0, 0], v: new Float32Array(12), sh: [0, 0, 0, 0], hy: 0, shut: 0, jaw: 0, gx: 0, gy: 0, fing: [null, null], hx: 0, hz: 0, turn: 0, ft: [new Float32Array(5), new Float32Array(5)] };
const mk = () => ({ k: 0, f: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], t: [0, 0, 0, 0] }), FG = [mk(), mk()];
const arm = (i, w, ...a) => { IDLE.w[i] = w; for (let k = 0; k < 10; k++) IDLE.arm[i][k] = a[k] ?? (k === 9 ? 0.25 : 0); };
const ang = (k, x, y = 0, z = 0) => { IDLE.v[k * 3] += x; IDLE.v[k * 3 + 1] += y; IDLE.v[k * 3 + 2] += z; };       // 0 spine, 1 chest, 2 neck, 3 head
// single fingers of a hand: curl(finger 0..3) 0 straight, 1 closed; the thumb
const fing = (i, k, curl, spread = 0, th = 0.2) => { const F = FG[i]; F.k = k; for (let f = 0; f < 4; f++) { const c = curl(f), q = F.f[f]; q[0] = c * 1.05 + 0.04; q[1] = c * 1.35 + 0.08; q[2] = c * 0.8 + 0.05; q[3] = [0.12, 0.03, -0.07, -0.17][f] * spread; } F.t[0] = -0.1; F.t[1] = th * 0.5; F.t[2] = th * 0.7; F.t[3] = 0; IDLE.fing[i] = F; };

// a heel lifted by the angle p (the ball of the foot stays), or the toes (p < 0: the heel stays)
const ANKLE = 0.08, HEEL = 0.08, BALL = 0.13;
const heel = (i, p, out = 0) => { const F = IDLE.ft[i], s = sin(abs(p)), c = 1 - cos(p); if (p >= 0) { F[0] = BALL * s - ANKLE * c; F[1] = BALL * c + ANKLE * s; } else { F[0] = HEEL * s - ANKLE * c; F[1] = -HEEL * c - ANKLE * s; } F[2] = p; F[3] = out; F[4] = 1; };
const toe = (i, p) => heel(i, -p);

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
  // a yawn: the back of the hand before the mouth, the shoulders up, the eyes shut; let go of again
  yawn(t, T, s) {
    const w = hill(0, 0.75, T - 1.3, T - 0.5, t), u = hill(0.35, 1.5, T * 0.55, T - 0.5, t), d = s ? 1 : -1, e = hill(T * 0.6, T - 0.7, T - 0.4, T, t);
    arm(s, w, 0.062, 0.248 + 0.006 * u, 0.168 - 0.042 * u, 0.95, -0.7, -0.05, -0.45, 0.25, 0.1, 0.3); fing(s, w, (f) => 0.24 + 0.05 * f, 0.25, 0.3);
    ang(0, -0.03 * u + 0.04 * e); ang(1, -0.09 * u + 0.05 * e); ang(2, -0.05 * u + 0.05 * e); ang(3, -0.15 * u + 0.1 * e, -0.06 * d * w, 0.05 * d * u);
    for (let k = 0; k < 2; k++) { IDLE.sh[k] += 0.026 * u - 0.01 * e; IDLE.sh[2 + k] -= 0.012 * u; } IDLE.shut = 0.95 * u; IDLE.jaw = 0.85 * u;
  },
  // the palms wiped down the trousers
  wipe(t, T) {
    const w = hill(0, 0.5, T - 0.6, T, t), q = 0.5 - 0.5 * cos(clamp((t - 0.45) / (T - 1.1), 0, 1) * TAU * 2);
    for (const i of [0, 1]) { arm(i, w, 0.155, -0.235 - 0.075 * q, 0.125 + 0.045 * q, 0.95, 0.15, -0.6, -0.9, 0.1, 0.05, 0.08); fing(i, w, () => 0.06, 0.4, 0.1); IDLE.sh[i] -= 0.008 * q * w; }
    ang(0, 0.05 * w + 0.04 * q * w); ang(1, 0.03 * w); ang(2, 0.05 * w); ang(3, 0.13 * w);
  },
  // something brushed off the shoulder and the sleeve
  dust(t, T, s) {
    const w = hill(0, 0.55, T - 0.6, T, t), d = s ? 1 : -1, n = clamp((t - 0.5) / (T - 1.1), 0, 1) * 3, q = n > 0 && n < 3 ? n % 1 : 0, f = sin(q * PI), lo = Math.floor(min(n, 2.99)) * 0.035;
    arm(s, w, -0.135 - 0.055 * q, 0.13 - lo - 0.05 * q, 0.1 + 0.035 * f, 0.95, -0.35, 0.5, -0.45, 0.05 + 0.4 * (q - 0.5) * (n > 0 && n < 3 ? 1 : 0), -0.2, 0.12); fing(s, w, () => 0.1, 0.3, 0.15);
    ang(1, 0.02 * w, -0.06 * d * w); ang(2, 0.08 * w, -0.24 * d * w); ang(3, 0.16 * w, -0.34 * d * w, 0.04 * d * w); IDLE.gy = -0.35 * w; IDLE.gx = -0.5 * d * w; IDLE.sh[1 - s] += 0.012 * w;
  },
  // the fingers laced and pushed away in front until they crack
  knuckles(t, T) {
    const w = hill(0, 0.65, T - 0.7, T, t), u = hill(0.75, 1.5, T - 1.4, T - 0.7, t);
    for (const i of [0, 1]) { arm(i, w, lerp(0.026, 0.034, u), lerp(-0.1, 0.005, u), lerp(0.245, 0.46, u), 1, lerp(-0.65, -0.1, u), lerp(-0.1, 0.1, u), lerp(-0.1, -1.0, u), lerp(0, -0.95, u), 0.1, lerp(0.55, 0.3, u)); fing(i, w, () => lerp(0.62, 0.38, u), 0.4, 0.3); IDLE.sh[2 + i] += 0.03 * u; IDLE.sh[i] += 0.008 * u; }
    ang(0, 0.03 * u); ang(1, 0.08 * u); ang(2, 0.06 * w); ang(3, 0.12 * w); IDLE.gy = -0.3 * w;
  },
  // one arm drawn across the chest with the other
  pull(t, T, s) {
    const w = hill(0, 0.8, T - 0.8, T, t), u = hill(0.7, 1.6, T - 1.4, T - 0.7, t), o = 1 - s, d = o ? 1 : -1;
    arm(o, w, -0.165 - 0.045 * u, 0.07, 0.275 - 0.03 * u, 1, 0.05, 0.6, -0.4, 0, 0, 0.35); arm(s, w, -0.035 + 0.02 * u, 0.055, 0.3 - 0.045 * u, 0.7, -1, 0.1, 0.6, -0.35, 0, 0.55);
    ang(0, 0, -0.05 * d * u); ang(1, 0, -0.12 * d * u); ang(2, 0.02 * w, 0.14 * d * u); ang(3, 0, 0.2 * d * u); IDLE.sh[2 + o] += 0.022 * w;
  },
  // the hands on the hips, leaning back into the stiff small of it
  back(t, T) {
    const w = hill(0, 0.7, T - 0.8, T, t), u = hill(0.7, 1.7, T - 1.6, T - 0.7, t), q = sin(t * 1.9) * u;
    for (const i of [0, 1]) { arm(i, w, 0.172, -0.215, -0.005, 1, 0.1, -0.85, -0.7, 0.55, -0.45, 0.3); IDLE.sh[2 + i] -= 0.024 * u; }
    ang(0, -0.17 * u, 0, 0.05 * q); ang(1, -0.13 * u, 0, 0.05 * q); ang(2, -0.06 * u); ang(3, -0.1 * u, 0, -0.04 * q); IDLE.shut = 0.8 * hill(0.9, 1.4, T - 1.7, T - 1.2, t); IDLE.hz = 0.045 * u;
  },
  // up at the sky, the roofs, the wires
  up(t, T, s) {
    const w = hill(0, 1.0, T - 1.0, T, t), d = s ? 1 : -1, g = sin(clamp((t - 0.6) / (T - 1.4), 0, 1) * PI * 1.5);
    ang(0, -0.04 * w); ang(1, -0.06 * w, 0.07 * d * g * w); ang(2, -0.24 * w, 0.2 * d * g * w); ang(3, -0.24 * w, 0.24 * d * g * w, 0.05 * d * g * w); IDLE.gy = 0.4 * w; IDLE.gx = 0.25 * d * g * w; IDLE.jaw = 0.08 * w;
  },
  // round over the shoulder: was there something
  behind(t, T, s) {
    const w = hill(0, 0.7, T - 1.0, T, t), d = s ? 1 : -1;
    ang(0, 0.01 * w, 0.2 * d * w, 0.02 * d * w); ang(1, 0, 0.28 * d * w); ang(2, 0, 0.5 * d * w, 0.02 * d * w); ang(3, -0.02 * w, 0.46 * d * w); IDLE.gx = 0.6 * d * w; IDLE.turn = 0.12 * d * w; IDLE.sh[2 + s] -= 0.018 * w;
    heel(1 - s, 0.34 * w, 0.18 * d * w);
  },
  // up on the toes, back on the heels
  toes(t, T) {
    const w = hill(0, 0.5, T - 0.6, T, t), n = (t - 0.3) / (T - 0.7), q = n > 0 && n < 1 ? sin(n * TAU * 2.5) * (1 - 0.35 * n) : 0, a = max(0, q) * w, b = max(0, -q) * w;
    heel(0, 0.5 * a - 0.24 * b); heel(1, 0.5 * a - 0.24 * b); IDLE.hy = 0.055 * a - 0.004 * b; IDLE.hz = 0.03 * a - 0.028 * b; ang(0, -0.03 * a + 0.05 * b); ang(1, -0.02 * a); ang(3, 0.03 * a - 0.04 * b);
  },
  // small bounces against the cold, the hands rubbed
  bounce(t, T) {
    const w = hill(0, 0.6, T - 0.7, T, t), q = (0.5 - 0.5 * cos(t * 11.5)) * w, r = sin(t * 14);
    for (const i of [0, 1]) { arm(i, w, 0.022, -0.045 + 0.02 * r * (i ? 1 : -1), 0.235, 0.8, -1, -0.1, 0.12, 0, 0, 0.08); heel(i, 0.3 * q); IDLE.sh[i] += 0.022 * w; IDLE.sh[2 + i] += 0.012 * w; }
    IDLE.hy = 0.034 * q - 0.012 * w; ang(0, 0.05 * w); ang(1, 0.05 * w); ang(2, 0.05 * w); ang(3, 0.1 * w - 0.02 * q);
  },
  // a leg gone to sleep: shaken out, the ankle turned
  leg(t, T, s) {
    const w = hill(0, 0.5, T - 0.6, T, t), d = s ? 1 : -1, a = hill(0.4, 0.6, T * 0.45, T * 0.55, t), b = ss(T * 0.5, T * 0.58, t), F = IDLE.ft[s];
    F[0] = (0.07 + 0.012 * sin(t * 23) * a) * w; F[1] = (0.1 + 0.02 * sin(t * 21) * a) * w; F[2] = (0.2 + 0.22 * sin(t * 24) * a + 0.24 * sin(t * 5) * b) * w; F[3] = 0.3 * cos(t * 5) * b * w; F[4] = 0;
    IDLE.hx = -0.035 * d * w; ang(0, 0.03 * w, 0, 0.05 * d * w); ang(1, 0, 0, 0.03 * d * w); ang(2, 0.1 * w); ang(3, 0.18 * w, 0.06 * d * w); IDLE.gy = -0.5 * w;
  },
  // the foot going on its own while waiting
  tap(t, T, s) {
    const q = max(0, sin(t * 12.5)) * hill(0.2, 0.5, T - 0.6, T - 0.1, t); toe(s, 0.34 * q); ang(3, 0.02 * q);
  },
  // is it all there: the hands pat the trousers, then the jacket
  pat(t, T, s) {
    const w = hill(0, 0.4, T - 0.5, T, t), k = ss(T * 0.4, T * 0.55, t), q = abs(sin((t - 0.4) * 8.5)) * hill(0.35, 0.5, T - 0.75, T - 0.5, t), d = s ? 1 : -1;
    arm(s, w, lerp(0.165, 0.085, k), lerp(-0.235, 0.02, k), lerp(0.09, 0.165, k) + 0.03 * q, 1, lerp(-0.05, -0.75, k), lerp(-0.7, -0.05, k), lerp(-0.7, -0.3, k), 0.1, 0.05, 0.14); arm(1 - s, w * (1 - 0.65 * k), 0.165, -0.235, 0.09 + 0.03 * abs(cos((t - 0.4) * 8.5)) * (1 - k), 1, -0.05, -0.7, -0.7, 0.1, 0.05, 0.14);
    ang(0, 0.03 * w); ang(1, 0.03 * w, -0.05 * d * w * k); ang(2, 0.1 * w); ang(3, 0.2 * w, 0.12 * d * w * (1 - 2 * k)); IDLE.gy = -0.45 * w;
  },
  // the chin in the hand, that elbow in the other: thinking
  chin(t, T, s) {
    const w = hill(0, 0.8, T - 0.8, T, t), o = 1 - s, d = s ? 1 : -1, q = sin(t * 2.6) * 0.5 + 0.5;
    arm(s, w, 0.03, 0.235, 0.2, 0.75, -1, -0.02, 0.35, -0.2, -0.15, 0.6); fing(s, w, (f) => (f < 1 ? 0.35 + 0.15 * q : 0.8), 0.1, 0.25); arm(o, w, -0.075, -0.085, 0.2, 1, -0.4, -0.05, 0.25, 0.1, 0.1, 0.3);
    ang(0, 0.02 * w); ang(1, 0.03 * w); ang(2, 0.08 * w, 0.05 * d * w); ang(3, 0.08 * w, -0.1 * d * w, 0.06 * d * w); IDLE.gx = 0.5 * d * w * sin(t * 0.9); IDLE.gy = 0.2 * w * sin(t * 0.7);
  },
  // an ear that itches
  ear(t, T, s) {
    const w = hill(0, 0.5, T - 0.55, T, t), on = hill(0.5, 0.7, T - 0.8, T - 0.6, t), q = sin(t * 19) * on, d = s ? 1 : -1;
    arm(s, w, 0.12, 0.33 + 0.008 * q, 0.055 + 0.006 * q, 1, -0.25, 0.4, 0.3, -0.15 + 0.08 * q, 0.1, 0.5); fing(s, w, (f) => (f < 2 ? 0.28 + 0.1 * q : 0.7), 0.1, 0.3);
    ang(2, 0.03 * w, 0, 0.05 * d * w); ang(3, 0.05 * w, -0.05 * d * w, 0.14 * d * w); IDLE.shut = 0.3 * on;
  },
  // a hand at the brow, looking far off
  shade(t, T, s) {
    const w = hill(0, 0.6, T - 0.7, T, t), d = s ? 1 : -1, g = sin(clamp((t - 0.7) / (T - 1.5), 0, 1) * PI) * d;
    arm(s, w, 0.075, 0.405, 0.172, 1, -0.35, 0.1, -0.55, 0.05, 0.05, 0.08); fing(s, w, () => 0.08, 0, 0.2); ang(0, 0.03 * w); ang(1, 0.02 * w, 0.06 * g); ang(2, 0, 0.16 * g); ang(3, -0.05 * w, 0.2 * g); IDLE.gx = 0.3 * g; IDLE.shut = 0.3 * w;
  },
  // the arms swung to and fro, the hands met in front: nothing to do
  swing(t, T) {
    const w = hill(0, 0.5, T - 0.6, T, t), n = (t - 0.2) / (T - 0.8), c = n > 0 && n < 1 ? cos(n * TAU * 3) : 1, f = 0.5 - 0.5 * c;
    for (const i of [0, 1]) { arm(i, w, lerp(0.225, 0.03, f), lerp(-0.3, -0.13, f), lerp(-0.12, 0.285, f), lerp(0.4, 1, f), lerp(0.2, -0.6, f), -0.7, lerp(-0.2, 0.1, f), 0, 0, 0.25); IDLE.sh[2 + i] += (f - 0.5) * 0.026 * w; }
    ang(0, 0.03 * (f - 0.5) * w); ang(1, 0.06 * (f - 0.5) * w); IDLE.hy = -0.012 * w * sin(n * TAU * 6) ** 2; ang(3, 0.04 * f * w);
  },
};
export const IDLE_T = { hands: 7.4, scratch: 4.2, neck: 3.8, hair: 2.5, nose: 1.6, eyes: 2.7, sleeve: 3.0, cold: 4.8, hug: 6.5, roll: 3.4, sigh: 3.4, watch: 2.4, thumb: 5.5, yawn: 3.6, wipe: 2.3, dust: 2.8, knuckles: 3.4, pull: 4.6, back: 4.2, up: 5.0, behind: 3.2, toes: 4.4, bounce: 4.2, leg: 3.4, tap: 3.2, pat: 2.6, chin: 6.5, ear: 1.9, shade: 3.8, swing: 4.4 };
// what a thing looks like at time t of T; s: the hand that does it (0 left, 1 right), r: unrest 0..1
export function idleAt(name, t, T, s, r = 0) {
  IDLE.w[0] = IDLE.w[1] = 0; IDLE.v.fill(0); IDLE.sh[0] = IDLE.sh[1] = IDLE.sh[2] = IDLE.sh[3] = 0; IDLE.hx = IDLE.hz = IDLE.turn = 0; IDLE.ft[0].fill(0); IDLE.ft[1].fill(0); IDLE.ft[0][4] = IDLE.ft[1][4] = 1; IDLE.hy = IDLE.shut = IDLE.jaw = IDLE.gx = IDLE.gy = 0; IDLE.fing[0] = IDLE.fing[1] = null;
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
