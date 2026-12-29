// What people do with their whole body in the parks: hold a cup, eat, clap, play the guitar,
// take pictures, stretch, swing along a bar, play ball, ride a board. Each is a layer over the
// pose (pose.js), eased in and out: n.mv is the one they are at (or null), n.mt0 when it began
// (for the ones that run once: a throw, a shot, a kick).
//
// Heights are those of the rig: hips 0.95, chest bone 1.22, shoulders 0.155 over that. An arm goes
// to a place given from the chest bone (x outward), like the ones in pose.js.
import { REST, BI } from '../../wear/rig.js';

const TAU = Math.PI * 2, { sin, cos, max, min, abs, PI } = Math;
const clamp = (v, a, b) => (!(v > a) ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const pulse = (a, b, c, d, x) => ss(a, b, x) * (1 - ss(c, d, x));
const r01 = (a, b) => { const x = sin(a * 127.1 + b * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };

// filled in by pose.js: ARM, TMP, armTo, armFK, addV, V (15 angles), F (feet), trunk, inChest, tc;
// ox, oy, oz: the hips' offset, legK, gl, gr: the shoulders' reach
export const MK = { ox: 0, oy: 0, oz: 0, legK: 1, gl: 0, gr: 0 };
const ANKLE = 0.08, HIP = 0.95;

const arm = (i, w, x, y, z, px, py, pz, t = 0, hx = 0, hz = 0, g = 0.3, p = 0) => MK.ARM[i].mix(MK.armTo(MK.TMP, i ? 1 : -1, x, y, z, px, py, pz, t, hx, hz, g, p), w);
const arms = (w, x, y, z, px, py, pz, t, hx, hz, g, p) => { arm(0, w, x, y, z, px, py, pz, t, hx, hz, g, p); arm(1, w, x, y, z, px, py, pz, t, hx, hz, g, p); };
// the hand at a place in the person's frame (from the ground), after the trunk is set
const reach = (i, w, x, y, z, px, py, pz, t, hx, hz, g) => { MK.trunk(MK.oy, MK.oz, MK.legK); MK.inChest(x, y, z); arm(i, w, x, MK.tc[0], MK.tc[1], px, py, pz, t, hx, hz, g); };
const bend = (k, x, y, z, w) => MK.addV(k, x, y, z, w);
const foot = (i, w, x, y, z, p = 0, yaw = 0, toe = 1) => { const f = MK.F[i]; f[0] = lerp(f[0], x, w); f[1] = lerp(f[1], y, w); f[2] = lerp(f[2], z, w); f[3] = lerp(f[3], p, w); f[4] = lerp(f[4], yaw, w); f[5] = lerp(f[5], toe, w); };
const hips = (w, x, y, z) => { MK.ox = lerp(MK.ox, x, w); MK.oy = lerp(MK.oy, y, w); MK.oz = lerp(MK.oz, z, w); };
const straight = (w) => { const b = MK.base; for (let i = 0; i < 15; i++) MK.V[i] = b ? b[i] + (MK.V[i] - b[i]) * (1 - w) : MK.V[i] * (1 - w); };
const hop = (h, w) => { MK.oy += h * w; MK.F[0][1] += h * w; MK.F[1][1] += h * w; };
// knees bent, feet apart
const low = (d, wide, w) => { MK.oy -= d * w; MK.F[0][0] -= wide * w; MK.F[1][0] += wide * w; };

// ---------------------------------------------------------------------------------------- yoga
// the seat of someone sitting on the ground with their legs crossed
const cross = (w) => { hips(w, 0, 0.125 + 0.05 - HIP * MK.legK, -0.1); straight(w); foot(0, w, 0.07, 0.075, 0.19, 0.25, -1.35, 0); foot(1, w, -0.1, 0.085, 0.27, 0.25, 1.35, 0); };
const YOGA = [
  // seated: hands on the knees; arms up; over to one side and the other; a twist; forward
  (w) => { cross(w); bend(0, 0.05, 0, 0, w); arms(w, 0.27, -0.3, 0.2, 1, -0.3, -0.4, 0.95, -0.1, 0, 0.12); },
  (w) => { cross(w); bend(0, 0.04, 0, 0, w); bend(4, -0.18, 0, 0, w); arms(w, 0.035, 0.655, 0.03, 1, 0.1, 0.1, 0.1, 0, 0, 0.02); },
  (w) => { cross(w); bend(1, 0, 0, 0.3, w); bend(2, 0, 0, 0.26, w); bend(4, 0, 0.1, 0.12, w); arm(0, w, 0.3, -0.24, 0.02, 1, 0.1, -0.4, 0, -0.6, 0, 0.05); arm(1, w, -0.09, 0.62, 0.03, 1, 0.3, 0, 0.1, 0, 0, 0.03); },
  (w) => { cross(w); bend(1, 0, 0, -0.3, w); bend(2, 0, 0, -0.26, w); bend(4, 0, -0.1, -0.12, w); arm(1, w, 0.3, -0.24, 0.02, 1, 0.1, -0.4, 0, -0.6, 0, 0.05); arm(0, w, -0.09, 0.62, 0.03, 1, 0.3, 0, 0.1, 0, 0, 0.03); },
  (w) => { cross(w); bend(1, 0.02, 0.42, 0, w); bend(2, 0, 0.42, 0, w); bend(3, 0, 0.3, 0, w); bend(4, 0, 0.3, 0, w); arm(0, w, -0.16, -0.25, 0.22, 0.6, -0.6, 0.2, 0, 0.1, 0, 0.15); arm(1, w, 0.16, -0.28, -0.24, 0.7, 0, -1, -0.4, -0.9, 0, 0.05); },
  (w) => { cross(w); bend(0, 0.35, 0, 0, w); bend(1, 0.55, 0, 0, w); bend(2, 0.4, 0, 0, w); bend(4, 0.1, 0, 0, w); arms(w, 0.13, 0.42, 0.32, 1, 0.1, 0.3, 0, -0.5, 0, 0.02); },
  // on the feet: the mountain; the warrior; the tree; down to the toes
  (w) => { straight(w); hips(w, 0, -0.01, 0); foot(0, w, -0.07, ANKLE, 0, 0, -0.05); foot(1, w, 0.07, ANKLE, 0, 0, 0.05); arms(w, 0.022, -0.02, 0.16, 1, -0.3, -0.1, 0, 0.95, 0, 0.02); },
  (w) => { straight(w); hips(w, 0.12, -0.24, 0); bend(4, 0, 1.0, 0, w); bend(3, 0, 0.35, 0, w); foot(0, w, -0.52, ANKLE, 0, 0, -0.1); foot(1, w, 0.5, ANKLE, 0, 0, 1.5); for (const i of [0, 1]) arm(i, w, 0.66, 0.16, 0, 0, -1, -0.2, 0.2, 0, 0, 0.02); },
  (w) => { straight(w); hips(w, 0.055, -0.005, 0); foot(1, w, 0.06, ANKLE, 0, 0, 0.05); foot(0, w, -0.02, 0.5, 0.05, 1.2, -1.75, 0); arms(w, 0.022, 0.62, 0.02, 1, 0.1, 0.1, 0, 0, 0, 0.02); },
  (w) => { straight(w); hips(w, 0, -0.03, -0.13); bend(0, 0.95, 0, 0, w); bend(1, 0.65, 0, 0, w); bend(2, 0.4, 0, 0, w); bend(4, 0.2, 0, 0, w); foot(0, w, -0.09, ANKLE, 0); foot(1, w, 0.09, ANKLE, 0); arms(w, 0.1, 0.5, 0.2, 1, 0, 0.2, 0, 0, 0, 0.05); },
];
export const YOGA_N = YOGA.length, YOGA_SEAT = 6;

// ------------------------------------------------------------------------------------ the moves
export const MOVES = {
  // a cup in the right hand, a sip now and then (n.tip: how far it is tipped)
  cup(w, n, t, s) {
    const per = 8 + r01(s, 51) * 9, q = t / per + s * 1.3, c = (q - Math.floor(q)) * per, up = pulse(0.3, 1.2, 2.4, 3.4, c), tp = pulse(1.2, 1.6, 2.1, 2.5, c);
    arm(1, w, lerp(0.12, 0.045, up), lerp(-0.11, 0.2 + 0.02 * tp, up), lerp(0.24, 0.215, up), 1, -0.75, -0.3, lerp(0.05, 0.25, up), -0.08 - 0.22 * tp, 0.05, 0.55); n.tip = 0.75 * tp; bend(4, -0.13 * tp, 0, 0, w);
  },
  // something to eat in the right hand
  snack(w, n, t, s) {
    const per = 4 + r01(s, 52) * 3, q = t / per + s * 1.7, c = q - Math.floor(q), up = r01(Math.floor(q), s) < 0.3 ? 0 : pulse(0.05, 0.22, 0.34, 0.5, c);
    arm(1, w, lerp(0.1, 0.035, up), lerp(-0.12, 0.2, up), lerp(0.25, 0.2, up), 1, -0.75, -0.3, 0.4, 0.1 - 0.2 * up, 0.05, 0.6); arm(0, w * 0.7, 0.06, -0.15, 0.24, 1, -0.7, -0.3, 0.6, 0, 0, 0.35); bend(4, 0.06 * (1 - up), 0, 0, w); if (c > 0.5) bend(4, 0.014 * sin(t * 11), 0, 0, w);
  },
  clap(w, n, t, s) { const f = abs(sin(t * (7.6 + r01(s, 53) * 1.6) + s)); arms(w, 0.028 + 0.085 * f, 0.0 + 0.02 * sin(t), 0.27, 1, -0.6, -0.3, 0.05, 0.15, 0, 0.04); bend(4, 0.03 * sin(t * 2), 0, 0, w); },
  cheer(w, n, t) { const u = t - n.mt0, h = max(0, sin(u * 8.5)); arms(w, 0.2 + 0.03 * sin(u * 7), 0.56, 0.08, 1, 0, -0.2, 0, 0, 0, 0.8); hop(0.09 * h, w); bend(4, -0.18, 0, 0, w); },
  wave(w, n, t) { arm(1, w, 0.2 + 0.07 * sin(t * 9), 0.44, 0.12, 1, -0.6, -0.1, 0, 0, 0.3 * sin(t * 9), 0.05); },
  // the guitar across the body: the left hand on the neck, the right over the strings
  guitar(w, n, t, s) {
    const b = t * 2.9, c = Math.floor(b / 4), sh = r01(c, 3) * 0.12, st = sin(b * PI) * (r01(Math.floor(b), 7) < 0.8 ? 1 : 0.3);
    arm(0, w, 0.3 + sh * 0.7, 0.005 + sh * 0.3, 0.235, 0.7, -1, -0.1, 0.75, 0.2, 0, 0.45 + 0.1 * sin(b)); arm(1, w, 0.13, -0.15 + 0.035 * st, 0.24, 1, 0.15, -0.35, 0.05, 0.35, -0.12 * st, 0.3);
    bend(4, 0.16, -0.22 * r01(c, 5), 0.06 * sin(b * PI / 2), w); bend(1, 0.05, 0.02 * st, 0, w); if (!(n.k.sit > 0.5)) bend(0, 0, 0, 0.02 * sin(b * PI / 2), w);
  },
  // a box to sit on and drum
  drum(w, n, t, s) { const b = t * 5.8, a = max(0, sin(b * PI)) ** 2, c = max(0, sin(b * PI + (r01(Math.floor(b / 2), 9) < 0.6 ? PI : 1.8))) ** 2; bend(1, 0.32, 0, 0, w); bend(2, 0.14, 0, 0.03 * sin(b * PI / 4), w); bend(4, -0.12 + 0.05 * sin(b * PI / 2), 0, 0, w); arm(0, w, 0.09, -0.33 + 0.09 * a, 0.2, 1, 0, -0.4, 0, -0.35 * a, 0, 0.05); arm(1, w, 0.09, -0.33 + 0.09 * c, 0.2, 1, 0, -0.4, 0, -0.35 * c, 0, 0.05); },
  // at the microphone
  sing(w, n, t, s) { const g = max(0, sin(t * 0.7 + s)) ** 2; arm(0, w, 0.0, 0.14, 0.27, 1, -0.9, -0.2, 0.1, -0.1, 0, 0.75); arm(1, w * g, 0.3, 0.06 + 0.04 * sin(t * 1.9), 0.26, 0.8, -1, -0.3, 0.8, -0.1, 0, 0.1); bend(4, -0.06 + 0.05 * sin(t * 1.45), 0, 0.07 * sin(t * 0.72), w); bend(0, 0, 0, 0.03 * sin(t * 2.9), w); },
  // a camera at the eye, lowered now and then to look at the picture
  shoot(w, n, t, s) {
    const c = (t * 0.13 + s) % 1, dn = pulse(0.62, 0.68, 0.92, 0.98, c), sq = r01(s, 55) < 0.35 ? pulse(0.1, 0.2, 0.55, 0.62, c) : 0; low(0.3 * sq, 0.03, w); MK.F[0][2] += 0.12 * sq * w; MK.F[1][2] -= 0.12 * sq * w; bend(0, 0.12 * sq, 0, 0, w);
    arms(w, 0.05, lerp(0.225, -0.02, dn), lerp(0.2, 0.24, dn), 0.75, -1, 0.0, 0.35, -0.1, 0, 0.45); bend(4, lerp(0.03, 0.3, dn), 0, 0, w); n.shot = c;
  },
  // for the picture: a sign with the hand, one hand on the hip; or both arms out
  posing(w, n, t, s) { const k = (Math.floor(t / 5 + s * 3) * 7) % 3; bend(4, -0.02, 0.06, k === 1 ? 0.14 : -0.1, w); bend(0, 0, 0, 0.05, w); if (k === 0) { arm(1, w, 0.13, 0.2, 0.2, 1, -0.8, -0.1, 0, -0.1, 0, 0.45); arm(0, w, 0.19, -0.17, 0.02, 1, 0.05, -0.6, -0.6, 0.5, -1.1, 0.3); } else if (k === 1) { arms(w, 0.09, 0.17, 0.2, 1, -0.7, -0.1, 0, -0.2, 0, 0.4); } else { arm(0, w, 0.24, 0.52, 0.02, 1, 0, -0.1, 0, 0, 0, 0.05); arm(1, w, 0.3, 0.44, 0.02, 1, -0.2, -0.1, 0, 0, 0, 0.05); } },
  // tongs over the fire
  grill(w, n, t, s) { const c = t * 0.8 + s, a = 0.07 * sin(c) + 0.03 * sin(c * 2.7); arm(1, w, 0.1 + a, -0.12 + 0.025 * sin(c * 3.1), 0.36, 0.9, -0.8, -0.3, -0.35 + 0.5 * pulse(0.7, 0.85, 0.9, 1, (c * 0.37) % 1), 0.25, 0, 0.7); arm(0, w, 0.19, -0.17, 0.02, 1, 0.05, -0.6, -0.6, 0.5, -1.1, 0.3); bend(1, 0.1, 0, 0, w); bend(4, 0.24, 0, 0, w); },
  // over a board: the chin on a hand; n.play (0..1): the hand goes out over it
  think(w, n, t, s) {
    const u = n.play || 0; bend(1, 0.17 + 0.1 * u, 0, 0, w); bend(2, 0.1, 0, 0, w); bend(4, 0.2, 0, 0, w); arm(0, w, 0.06, -0.17, 0.33, 1, -0.45, -0.3, -0.45, -0.2, -0.3, 0.2);
    if (r01(s, 57) < 0.6) arm(1, w, 0.03, 0.12, 0.215, 0.55, -1, 0.35, 0.35, 0.1, 0, 0.65); else arm(1, w, 0.08, -0.16, 0.34, 1, -0.45, -0.3, -0.45, -0.2, -0.3, 0.2); if (u > 0.01) arm(1, w * u, 0.03 + (n.playX || 0), -0.14, 0.46, 1, -0.6, -0.2, -0.4, 0.3, 0, 0.55);
  },
  // on the seat of a swing, the hands on the chains
  swing(w, n, t, s) { arms(w, 0.23, 0.06, 0.12, 1, -0.7, -0.2, 0, 0, 0, 0.85); bend(4, 0.03, 0, 0.05 * sin(t * 0.7 + s), w); const k = 0.05 * sin(t * 0.9 + s); MK.F[0][2] += k * w; MK.F[1][2] -= k * w; },
  // down on the heels
  squat(w, n, t, s) { straight(w); hips(w, 0, 0.36 - HIP * MK.legK, -0.12); foot(0, w, -0.13, ANKLE + 0.02, 0.05, 0.25, -0.35); foot(1, w, 0.14, ANKLE + 0.02, 0.0, 0.3, 0.35); bend(0, 0.25, 0, 0, w); bend(1, 0.4, 0, 0, w); bend(4, -0.35, 0, 0, w); /* (the forearms over the knees, the hands hanging between them) */ reach(0, w, 0.055, 0.44, 0.42, 1, -0.3, -0.2, 0, 0.35, -0.1, 0.3); if (n.pet) arm(1, w, 0.08, -0.16 + 0.03 * sin(t * 5), 0.44, 1, -0.5, -0.2, -0.4, 0.2, 0, 0.15); else reach(1, w, 0.035, 0.4, 0.43, 1, -0.3, -0.2, 0, 0.4, -0.1, 0.25); },
  // --- exercises (the hands stay on the bar, the body moves)
  pull(w, n, t, s) { const u = pullAt(t, s); straight(w); hips(w, 0, 0, 0); bend(1, -0.06, 0, 0, w); bend(4, -0.15 + 0.1 * u, 0, 0, w); for (const i of [0, 1]) { const sd = i ? 1 : -1; foot(i, w, sd * 0.05, 0.36 + 0.1 * u, -0.24 - i * 0.05, 1.0, 0, 0); arm(i, w, 0.27, lerp(0.63, 0.24, u), 0.05 + 0.08 * u, 1, -0.4, -0.35, -0.3, 0, 0, 0.95); } },
  dip(w, n, t, s) { const u = pullAt(t, s); straight(w); hips(w, 0, 0, 0); bend(0, 0.1, 0, 0, w); bend(1, 0.1 + 0.15 * u, 0, 0, w); for (const i of [0, 1]) { const sd = i ? 1 : -1; foot(i, w, sd * 0.05, 0.42, -0.28 - i * 0.04, 1.1, 0, 0); arm(i, w, 0.255, lerp(-0.34, -0.07, u), 0.03, 0.4, 0, -1, -0.3, -0.7, 0, 0.9); } },
  pushup(w, n, t, s) {
    const u = 0.5 - 0.5 * cos(t * 2.3 + s), a = 1.42 - 0.13 * (1 - u); straight(w); const h = lerp(0.53, 0.27, u); hips(w, 0, h + 0.02 - HIP * MK.legK, 0.05); bend(0, a, 0, 0, w); bend(4, -0.5, 0, 0, w); foot(0, w, -0.07, 0.13, -0.78, 1.25, 0, 1); foot(1, w, 0.07, 0.13, -0.78, 1.25, 0, 1);
    for (const i of [0, 1]) reach(i, w, 0.24, 0.09, 0.42, 0.8, 0.5, -0.8, -0.3, -1.2, 0, 0.03);
  },
  situp(w, n, t, s) { const u = pulse(0, 0.4, 0.5, 0.95, (t * 0.4 + s) % 1), a = lerp(-1.36, -0.25, u); straight(w); hips(w, 0, 0.13 + 0.05 - HIP * MK.legK, -0.15); bend(0, a * 0.72, 0, 0, w); bend(1, a * 0.28 + 0.35 * u, 0, 0, w); bend(4, 0.25, 0, 0, w); foot(0, w, -0.1, ANKLE, 0.38); foot(1, w, 0.1, ANKLE, 0.38); arms(w, 0.13, 0.29, -0.02, 1, 0.1, 0.35, 0, 0, 0, 0.3); },
  kneebend(w, n, t, s) { const u = 0.5 - 0.5 * cos(t * 1.9 + s); low(0.42 * u, 0.07, w); MK.oz -= 0.14 * u * w; bend(0, 0.42 * u, 0, 0, w); bend(1, 0.2 * u, 0, 0, w); bend(4, -0.4 * u, 0, 0, w); arms(w, 0.14, 0.12 * u - 0.2 * (1 - u), 0.1 + 0.38 * u, 1, -0.5, -0.2, 0, 0, 0, 0.1); },
  // stretching: over to the toes, an arm across, a foot held behind
  stretch(w, n, t, s) {
    const q = t / 7 + s, k = Math.floor(q) % 3, c = q - Math.floor(q), v = w * pulse(0, 0.16, 0.84, 1, c); if (k === 0) { bend(0, 0.75, 0, 0, v); bend(1, 0.6, 0, 0, v); bend(2, 0.3, 0, 0, v); MK.oz -= 0.12 * v; MK.oy -= 0.02 * v; arms(v, 0.09, 0.46, 0.26, 1, 0, 0.2, 0, 0, 0, 0.1); }
    else if (k === 1) { arm(1, v, -0.2, 0.13, 0.2, 0.5, -0.5, 0.6, 0, 0, 0, 0.2); arm(0, v, -0.02, 0.05, 0.27, 1, -0.4, 0.2, 0.3, 0, -0.5, 0.4); bend(2, 0, -0.12, 0, v); }
    else { const f = MK.F[1]; f[0] = lerp(f[0], 0.1, v); f[1] = lerp(f[1], 0.62, v); f[2] = lerp(f[2], -0.32, v); f[3] = lerp(f[3], 1.9, v); f[5] *= 1 - v; MK.ox -= 0.045 * v; arm(1, v, 0.16, -0.36, -0.24, 0.6, 0, -1, 0, -0.4, 0, 0.7); arm(0, v, 0.5, 0.1, 0.12, 0, -1, 0, 0, 0, 0, 0.1); }
  },
  yoga(w, n, t) { const P = n.yo; if (!P) return; YOGA[P[0]](w); if (P[1] !== P[0]) { const u = clamp((t - P[2]) / 2.2, 0, 1), e = u * u * (3 - 2 * u); if (e > 0) YOGA[P[1]](w * e); if (u >= 1) P[0] = P[1]; } bend(2, -0.02 * sin(t * 1.4), 0, 0, w); },
  // legs crossed on a blanket, the hands in the lap
  tailor(w, n, t, s) { cross(w); bend(0, -0.05, 0, 0, w); bend(1, 0.16, 0.05 * sin(t * 0.3 + s), 0, w); bend(2, 0.1, 0, 0, w); bend(4, -0.1, 0, 0, w); arm(0, w, 0.05, -0.27, 0.22, 1, -0.4, -0.3, 0.3, 0.1, -0.2, 0.3); arm(1, w, 0.12, -0.27, 0.24, 1, -0.4, -0.3, 0.2, 0.1, -0.2, 0.3); },
  // --- balls
  // bouncing it beside them, n.drb: 0 the hand at its lowest .. 1
  dribble(w, n, t) { const h = n.drb || 0; low(0.1, 0.05, w * (1 - 0.6 * clamp(n.v / 2, 0, 1))); bend(1, 0.24, 0, 0, w); bend(4, -0.24, 0, 0, w); arm(1, w, 0.25, -0.24 + 0.14 * h, 0.24, 1, -0.2, -0.6, -0.6, -0.15 + 0.4 * (1 - h), 0, 0.08); arm(0, w * 0.8, 0.26, -0.12, 0.24, 1, -0.4, -0.3, 0, 0, 0, 0.15); },
  hold2(w) { arms(w, 0.1, -0.06, 0.24, 1, -0.5, -0.3, 0.1, 0.1, -0.1, 0.15); },
  overhead(w) { arms(w, 0.1, 0.42, 0.12, 1, 0, 0.1, 0.1, -0.4, -0.1, 0.12); },
  // a shot at the basket: down, up, off the finger tips at 0.58 s
  shootB(w, n, t) { const u = t - n.mt0, d = pulse(0.02, 0.24, 0.32, 0.5, u), up = ss(0.3, 0.56, u), h = 0.26 * pulse(0.4, 0.62, 0.66, 0.92, u); low(0.22 * d, 0.03, w); bend(1, 0.2 * d, 0, 0, w); bend(4, -0.2, 0, 0, w); hop(h, w); const fl = ss(0.55, 0.68, u), dn = ss(0.95, 1.25, u); arm(1, w, 0.06, lerp(lerp(-0.02, 0.56, up), -0.1, dn), lerp(lerp(0.25, 0.22, up), 0.2, dn), 1, -0.3, 0.2, 0.1, lerp(-0.9, 0.7, fl) * (1 - dn), 0, 0.08); arm(0, w * (1 - fl * 0.7), 0.1, lerp(lerp(-0.02, 0.5, up), -0.2, dn), lerp(0.25, 0.2, up), 1, -0.3, 0.2, 0, 0, 0, 0.08); },
  // hands out to catch, both hands push it off, one hand rolls the disc off
  catch2(w) { low(0.05, 0.03, w); arms(w, 0.09, 0.02, 0.4, 1, -0.6, -0.1, 0.1, -0.2, -0.1, 0.06); },
  pass2(w, n, t) { const u = t - n.mt0, o = ss(0.12, 0.28, u), b = ss(0.45, 0.8, u); arms(w, 0.08, 0.02, lerp(lerp(0.2, 0.5, o), 0.25, b), 1, -0.4, -0.2, 0.1, 0.2 * o, 0, 0.08); MK.F[1][2] += 0.2 * o * (1 - b) * w; bend(1, 0.18 * o * (1 - b), 0, 0, w); },
  disc(w, n, t) { const u = t - n.mt0, o = ss(0.18, 0.42, u), b = ss(0.6, 0.95, u), y = lerp(lerp(-0.55, 0.35, o), 0, b); low(0.06 * (1 - b), 0.05, w); bend(1, 0.08, y * 0.5, 0, w); bend(2, 0, y * 0.7, 0, w); bend(4, 0, -y * 0.9, 0, w); arm(1, w, lerp(lerp(-0.22, 0.34, o), 0.16, b), lerp(-0.05, 0.02, o), lerp(0.22, 0.42, o), 0.6, -0.8, 0.1, -0.2, 0, lerp(0.7, -0.4, o), lerp(0.7, 0.1, o)); arm(0, w * 0.7, 0.32, -0.1, -0.05, 1, -0.5, -0.5, 0, 0, 0, 0.2); },
  guard(w, n, t, s) { low(0.14, 0.08, w); bend(1, 0.2, 0, 0, w); bend(4, -0.18, 0, 0, w); const q = 0.05 * sin(t * 4 + s); arms(w, 0.42, 0.06 + q, 0.24, 0.6, -1, -0.3, 0.2, -0.2, 0, 0.05); },
  ready(w, n, t, s) { low(0.12 + 0.015 * sin(t * 5 + s), 0.07, w); bend(1, 0.26, 0, 0, w); bend(4, -0.24, 0, 0, w); arms(w, 0.12, -0.12, 0.33, 1, -0.5, -0.3, 0.3, -0.1, 0, 0.15); },
  bump(w, n, t) { const u = t - n.mt0, k = pulse(0, 0.12, 0.2, 0.5, u); low(0.2 - 0.1 * k, 0.08, w); bend(1, 0.32 - 0.12 * k, 0, 0, w); bend(4, -0.35, 0, 0, w); arms(w, 0.03, -0.2 + 0.22 * k, 0.44, 0.7, -1, 0, 0.9, 0.35, 0, 0.35); },
  setup(w, n, t) { const u = t - n.mt0, k = pulse(0, 0.14, 0.3, 0.6, u); arms(w, 0.09, 0.36 + 0.22 * k, 0.17, 1, -0.2, 0.15, 0, -0.45 + 0.3 * k, 0, 0.1); bend(4, -0.32, 0, 0, w); low(0.1 * (1 - k), 0.03, w); },
  // one arm over the head: a spike, a serve (contact at 0.3 s)
  smash(w, n, t) { const u = t - n.mt0, o = ss(0.18, 0.36, u), b = ss(0.5, 0.85, u); hop((n.leap || 0) * pulse(0.05, 0.28, 0.3, 0.56, u), w); bend(1, lerp(-0.14, 0.22, o) * (1 - b), lerp(-0.25, 0.2, o) * (1 - b), 0, w); arm(1, w, lerp(lerp(0.26, 0.08, o), 0.14, b), lerp(lerp(0.42, 0.45, o), -0.15, b), lerp(lerp(-0.2, 0.42, o), 0.25, b), 1, 0.2, -0.3, 0, 0, 0, 0.12); arm(0, w * (1 - b), 0.12, lerp(0.5, 0.0, o), 0.2, 1, -0.3, 0, 0, 0, 0, 0.1); bend(4, -0.2 * (1 - o), 0, 0, w); },
  // the racket: at the ready; forehand (or backhand, n.back2) with the contact at 0.28 s
  racket(w, n, t, s) { low(0.09 + 0.02 * sin(t * 5 + s), 0.07, w * (1 - clamp(n.v, 0, 1) * 0.7)); bend(1, 0.2, 0, 0, w); bend(4, -0.18, 0, 0, w); arm(1, w, 0.1, -0.12, 0.3, 1, -0.6, -0.3, 0.1, 0.1, 0, 0.8); arm(0, w * 0.8, -0.02, -0.08, 0.36, 1, -0.6, -0.2, 0.2, 0, 0, 0.5); },
  hit(w, n, t) { const u = t - n.mt0, B = n.backhand ? -1 : 1, o = ss(0.12, 0.38, u), b = ss(0.6, 0.95, u), y = lerp(-0.6, 0.45, o) * (1 - b) * B; low(0.08 * (1 - b), 0.07, w); bend(1, 0.12, y * 0.6, 0, w); bend(2, 0, y * 0.7, 0, w); bend(4, 0, -y, 0, w); if (B > 0) arm(1, w, lerp(lerp(0.44, -0.12, o), 0.1, b), lerp(lerp(-0.1, 0.16, o), -0.12, b), lerp(lerp(-0.1, 0.32, o), 0.3, b), 0.8, -0.8, -0.3, 0.1, 0, 0, 0.85); else arm(1, w, lerp(lerp(-0.26, 0.36, o), 0.1, b), lerp(lerp(-0.12, 0.1, o), -0.12, b), lerp(lerp(0.18, 0.34, o), 0.3, b), 0.8, -0.8, 0, -0.2, 0, 0, 0.85); arm(0, w * 0.6, 0.34, 0, 0.12, 1, -0.6, -0.4, 0, 0, 0, 0.15); },
  // a kick with the right foot, the ball met at 0.2 s
  kick(w, n, t) { const u = t - n.mt0, k = u < 0.2 ? lerp(0, 1, ss(0, 0.2, u)) : 1, b = ss(0.34, 0.6, u), v = w * (1 - b); const f = MK.F[1]; f[2] = lerp(f[2], lerp(-0.4, 0.42, k), v); f[1] = lerp(f[1], ANKLE + (u < 0.2 ? 0.16 * (1 - k) : 0.22 * ss(0.2, 0.32, u)) + 0.02, v); f[0] = lerp(f[0], 0.07, v); f[3] = lerp(f[3], lerp(0.7, -0.2, k), v); f[5] *= 1 - v; MK.ox -= 0.03 * v; MK.oy -= 0.03 * v; bend(1, 0.12, 0.2 * (1 - 2 * k), 0, v); arm(0, v * 0.8, 0.42, 0.0, lerp(0.05, 0.2, k), 0.5, -1, -0.3, 0, 0, 0, 0.2); arm(1, v * 0.8, 0.4, -0.05, lerp(0.1, -0.2, k), 0.5, -1, -0.3, 0, 0, 0, 0.2); },
  // --- on the board: sideways, the knees soft; n.cr crouch, n.air how far up, n.side 1 (left foot
  // in front) or -1, n.psh the push (0..1, the back foot on the ground)
  board(w, n, t, s) {
    const S = n.side || 1, cr = n.cr || 0, air = n.air || 0, q = sin(t * 1.7 + s), bk = S > 0 ? 1 : 0, ps = n.psh || 0; straight(w); hips(w, 0.02 * q, -0.1 - 0.24 * cr + 0.02 * q, -0.05);
    foot(0, w, -0.26, ANKLE, 0.0, 0, -0.25 + S * 0.15); foot(1, w, 0.26, ANKLE, 0.0, 0, 0.25 + S * 0.15); bend(0, 0.12 + 0.2 * cr, 0, 0, w); bend(1, 0.16 + 0.25 * cr, -S * 0.25, 0.05 * q, w); bend(2, 0.05, -S * 0.3, 0, w); bend(3, -0.1, -S * 0.35, 0, w); bend(4, -0.15 - 0.2 * cr, -S * 0.45, 0, w);
    if (ps > 0.001) { const u = ps, on = pulse(0, 0.12, 0.88, 1, u), x = lerp(0.02, 0.62, ss(0.15, 0.7, u)) * (bk ? 1 : -1), lift = 0.12 * ss(0.68, 0.85, u); foot(bk, w * on, x, ANKLE - 0.1 + lift, 0.14, 0.5 * ss(0.5, 0.75, u), bk ? -0.9 : 0.9, 0.4); MK.oy -= 0.05 * on * w; bend(0, 0.08 * on, 0, 0, w); }
    const u = 0.1 * q; arm(0, w, 0.42 - 0.08 * cr, 0.0 + u + 0.2 * air, 0.12, 0.4, -1, -0.4, 0, -0.1, 0, 0.12); arm(1, w, 0.42 - 0.08 * cr, 0.0 - u + 0.22 * air, 0.12, 0.4, -1, -0.4, 0, -0.1, 0, 0.12);
  },
  // the board upright under the arm; one foot on it at rest
  carryB(w) { arm(0, w, 0.13, -0.23, 0.05, 1, -0.2, -0.7, 0, 0.3, 0.1, 0.6); },
  restB(w) { foot(1, w, 0.12, ANKLE + 0.105, 0.17, 0.02, 0.12); MK.ox -= 0.03 * w; },
  pullT(w, n, t, s) { arm(1, w, 0.16, -0.12 + 0.02 * sin(t * 3 + s), 0.36, 0.9, -0.8, -0.2, 0, 0, 0, 0.8); },
};
// how far up someone is on the bar: a count of repetitions, then a rest hanging
export function pullAt(t, s) { const per = 2.1, set = 6 + Math.floor(r01(s, 61) * 4), T = set * per + 3.5, u = (t + s * 7) % T; if (u > set * per) return 0; const c = (u % per) / per; return ss(0, 0.42, c) * (1 - ss(0.5, 0.95, c)); }
// the height of the bar over the feet's ground when someone hangs from it at rest
export const HANG = 1.22 + 0.63 + 0.075, DIP = 1.22 - 0.34 - 0.075;

// run by pose.js between the layers of the upper body
const SM = (x) => (x > 0 ? (x < 1 ? x * x * (3 - 2 * x) : 1) : 0);
export function moves(n, t, dt) {
  let M = n.mw; if (!M) { if (!n.mv) return; M = n.mw = {}; } if (n.mv && M[n.mv] === undefined) M[n.mv] = 0;
  const e = 1 - Math.exp(-dt * (n.mvE || 6)); let b = 0;
  for (const k in M) { const T = k === n.mv ? 1 : 0; M[k] += (T - M[k]) * e; if (!T && M[k] < 0.004) { delete M[k]; continue; } const w = SM(M[k]); if (w > 0.002 && MOVES[k]) { MOVES[k](w, n, t, n.seed2 || 0); b += k === 'story' ? n.layB : w; } }
  n.mb = min(1, b); if (!n.mv && b === 0) n.mw = null;
}
export const inHand = (i) => REST[i ? BI.handR : BI.handL];
// for the poses of the story (story/poses.js)
export const HELP = { arm, arms, reach, bend, foot, hips, straight, low, cross, ss, pulse, lerp, clamp, r01 };
void TAU;
