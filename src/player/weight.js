// What a body weighs: gravity as it is, air that slows a fall, jumps as high as people jump, legs
// that need a moment to get up to speed and to stop, and the push of a slope. One set of numbers
// for walking, falling and the skateboard.
export const G = 9.81;
const VT = 54;                               // as fast as a body falls through air, m/s
// a step of falling: the speed after h seconds
export const fallen = (vy, h) => vy - G * (1 - Math.sign(-vy) * (vy / VT) ** 2) * h;
// the take-off speed for a jump of so many metres
export const upFor = (m) => Math.sqrt(2 * G * Math.max(0, m));
// how high she jumps: from a stand, walking, at a full run (metres)
export const JUMP = (v) => upFor(0.44 + 0.14 * Math.min(1, v / 7));
// a drop of so many metres and what it does (the speed at the ground): the knees take it, a hard
// one stops the legs for a moment, a very hard one puts her on her hands and knees
export const HARD = -upFor(1.9), DOWN = -upFor(3.6);

// how much of the usual pace is left on a slope (rise per metre): uphill it gets hard, a gentle
// way down goes by itself, a steep one is taken with care
export const pace = (s) => Math.exp(-1.05 * (Math.abs(s + 0.06) - 0.06));

// The legs move the weight: V { x, z } goes towards (tx, tz) with no more push than legs have.
// Getting going is quick, the last bit of a sprint takes a second; pulling up from a run takes a
// few steps. Off the ground there is nothing to push against: the way goes on, bent only a little.
export function push(V, tx, tz, dt, grounded, wet = 0) {
  const dx = tx - V.x, dz = tz - V.z, d = Math.hypot(dx, dz); if (d < 1e-6) return;
  const v = Math.hypot(V.x, V.z), t = Math.hypot(tx, tz);
  let a;
  if (!grounded) { if (t < 0.01) return; a = 2.2; }
  else {
    const along = v > 0.05 && t > 0.05 ? (V.x * tx + V.z * tz) / (v * t) : t > 0.05 ? 1 : -1;
    // speeding up: the push comes as the body tips into it (a moment), then strong, less the faster
    // it already is; slowing down and turning: a firm brake over a few steps
    const q = Math.min(1, v / 1.1), go = (5.5 + 4.6 * q * q * (3 - 2 * q)) / (1 + Math.max(0, v - 1.4) * 0.3), brake = 9.8 + Math.min(3.4, v * 0.45);
    a = (t > v && along > 0.5 ? go : brake) * (1 - 0.22 * wet);
  }
  const k = Math.min(1, (a * dt) / d); V.x += dx * k; V.z += dz * k;
}
