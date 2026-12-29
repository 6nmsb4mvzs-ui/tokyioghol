// How the people of the story sit, lie, hold somebody: layers over the common pose (npc/pose.js),
// each eased in and out by the actor. Measures are the rig's: hips 0.95 over the ground, chest bone
// 1.22, shoulders 0.155 over that; x outward (or - to the left), z to the front.
import { MOVES, MK, HELP } from '../world/npc/moves.js';

const { arm, arms, reach, bend, foot, hips, straight, low, cross, ss, pulse, lerp, clamp, r01 } = HELP;
const { sin, cos, max, PI } = Math, ANKLE = 0.08;
// the seat bone over what one sits on
const SEAT = 0.1, hipAt = (h) => h - 0.95 * MK.legK;

// a pose: kt weights of the common pose (sit, gnd ..), f the layer, o: how it sits on its place
// somebody who lies there: how far the head is turned to the side, which knee is up (story/actor.js, lieing)
const LIE0 = { turn: 0, tilt: 0, knee: 0, arm: 0, roll: 0 };
export const POSES = {
  stand: {}, enter: {}, face: {},
  hip: { f(w) { arm(0, w, 0.19, -0.17, 0.02, 1, 0.05, -0.6, -0.6, 0.5, -1.1, 0.3); bend(0, 0, 0, -0.05, w); bend(1, 0, 0, 0.05, w); } },
  // the back of the left hand held up in front of the chest
  number: { f(w) { arm(0, w, 0.0, -0.1, 0.3, 1, -0.5, -0.6, 0.1, 0.1, 0, 0.12); arm(1, w * 0.7, 0.1, -0.16, 0.26, 1, -0.5, -0.6, 0.2, 0, 0, 0.3); bend(4, 0.18, 0, 0, w); } },
  arms: { f(w) { arm(0, w, -0.09, 0.0, 0.2, 1, -0.6, 0.1, -0.2, 0, -0.1, 0.3); arm(1, w, -0.1, -0.045, 0.175, 1, -0.55, 0.15, 0.1, 0.1, 0, 0.4); bend(1, -0.03, 0, 0, w); } },
  pockets: { f(w) { arms(w, 0.185, -0.235, 0.075, 1, -0.1, -0.75, 0.1, 0.35, 0.05, 0.35, 1); bend(1, 0.05, 0, 0, w); bend(4, 0.05, 0, 0, w); } },
  // the back against a wall, one foot up on it
  lean: { f(w, n, t) { straight(w); hips(w, 0, -0.045, -0.02); bend(0, -0.16, 0, 0, w); bend(1, 0.04, 0, 0, w); bend(2, 0.05, 0, 0, w); bend(4, 0.08, 0, 0, w); foot(0, w, -0.09, ANKLE, 0.2, 0, -0.12); foot(1, w, 0.09, 0.36, -0.16, 0.9, 0.12, 0.2); arms(w * 0.92, 0.185, -0.235, 0.075, 1, -0.1, -0.75, 0.1, 0.35, 0.05, 0.35, 1); } },
  leanwall: { f(w, n, t) { straight(w); hips(w, 0, -0.03, -0.02); bend(0, -0.13, 0, 0, w); bend(1, 0.06, 0, 0, w); bend(2, 0.08, 0, 0, w); bend(4, 0.12, 0, 0, w); foot(0, w, -0.1, ANKLE, 0.19, 0, -0.1); foot(1, w, 0.08, ANKLE, 0.23, 0, 0.15); arm(0, w, -0.05, -0.12, 0.2, 1, -0.6, -0.2, 0, 0.1, 0, 0.4); arm(1, w, -0.03, -0.16, 0.22, 1, -0.6, -0.2, 0, 0.1, 0, 0.4); } },
  // over a railing in front, on the forearms
  rail: { f(w, n, t, s) { straight(w); const q = 0.012 * sin(t * 0.5 + s); hips(w, 0.03, -0.05, -0.2 + q); bend(0, 0.34, 0, 0.02, w); bend(1, 0.2, 0, 0, w); bend(2, 0.05, 0, 0, w); bend(4, -0.34, 0, 0, w); foot(0, w, -0.1, ANKLE, -0.22, 0, -0.1); foot(1, w, 0.12, ANKLE, -0.05, 0, 0.18); reach(0, w, -0.02, 1.07, 0.33, 0.9, -0.2, 0.2, -0.3, 0.1, 0, 0.3); reach(1, w, -0.04, 1.11, 0.31, 0.9, -0.2, 0.2, -0.3, 0.1, 0, 0.3); } },
  give: { kt: { give: 1 } },
  reach: { f(w) { arm(1, w, 0.09, 0.05, 0.47, 0.7, -1, -0.2, 0.4, 0, 0, 0.12); bend(1, 0.14, -0.12, 0, w); } },
  throw: { f(w, n, t) { const u = t - n.t0, b = pulse(0, 0.5, 0.7, 0.95, u), o = ss(0.85, 1.12, u) * (1 - ss(1.8, 2.6, u)); arms(w, 0.17, lerp(-0.22 - 0.1 * b, 0.22, o), lerp(0.24 - 0.16 * b, 0.5, o), 1, -0.5, -0.4, 0.4, 0, 0, 0.3 * (1 - o)); bend(1, 0.1 + 0.22 * b - 0.05 * o, 0, 0, w); bend(4, -0.1, 0, 0, w); low(0.1 * b, 0.03, w); foot(0, w * 0.8, -0.12, ANKLE, 0.2); } },
  peace: { f(w, n, t) { arm(1, w, 0.16, 0.24, 0.2, 1, -0.7, -0.1, 0.1, -0.1, 0.1, 0.3); arm(0, w, 0.19, -0.17, 0.02, 1, 0.05, -0.6, -0.6, 0.5, -1.1, 0.3); bend(4, 0, 0, -0.16, w); bend(0, 0, 0, 0.05, w); } },
  arcade: { f(w, n, t) { arm(0, w, 0.1, -0.16, 0.33, 1, -0.5, -0.4, -0.4, -0.3, 0, 0.55); arm(1, w, 0.1 + 0.01 * sin(t * 2), -0.18 + 0.012 * max(0, sin(t * 5)), 0.35, 1, -0.5, -0.4, -0.5, -0.4, 0, 0.2); bend(1, 0.15, 0, 0, w); bend(4, 0.16, 0, 0, w); } },
  smoke: { f(w, n, t, s) { const c = (t / 7 + s) % 1, u = pulse(0.05, 0.15, 0.3, 0.42, c); arm(1, w, lerp(0.2, 0.03, u), lerp(-0.2, 0.2, u), lerp(0.18, 0.2, u), 1, -0.7, -0.3, 0.3, 0, 0, 0.45); arm(0, w * 0.9, 0.185, -0.235, 0.075, 1, -0.1, -0.75, 0.1, 0.35, 0.05, 0.35, 1); bend(4, -0.12 * pulse(0.34, 0.42, 0.55, 0.7, c), 0, 0, w); } },
  cup: { f(w, n, t, s) { MOVES.cup(w, n, t, s); } },
  // a receiver at the ear; a shoe that has to be tied
  call: { f(w, n, t, s) { arm(1, w, 0.09, 0.27, 0.1, 1, -0.9, 0.1, 0.35, -0.15, 0.1, 0.55); arm(0, w, 0.185, -0.235, 0.075, 1, -0.1, -0.75, 0.1, 0.35, 0.05, 0.35, 1); bend(4, 0.1 + 0.02 * sin(t * 0.6 + s), 0, 0.08, w); } },
  // tying a shoe: squatting, one foot in front, or sitting, bent down to it (acting.js, lace: the hands)
  tie: { f(w, n, t, s) { MOVES.squat(w, n, t, s); foot(1, w, 0.1, 0.075, 0.2, 0, 0.1); bend(1, 0.62, 0, 0, w); bend(2, 0.22, 0, 0, w); bend(4, 0.2, 0.1, 0, w); } },
  tiesit: { kt: { sit: 1 }, seat: 1, f(w) { foot(1, w, 0.05, 0.19, 0.31, 0.75, 0); bend(0, 0.42, 0, 0, w); bend(1, 0.92, -0.1, 0, w); bend(2, 0.62, -0.1, 0, w); bend(3, -0.25, 0, 0, w); bend(4, -0.1, 0.05, 0, w); } },
  till: { kt: { till: 1 } }, bow: { f(w) { bend(0, 0.36, 0, 0, w); bend(1, 0.3, 0, 0, w); bend(4, 0.18, 0, 0, w); MK.oz -= 0.09 * w; arms(w, 0.12, -0.33, 0.2, 1, 0, -0.5, -0.1, 0.1, 0, 0.12); } },
  dance: { kt: { dance: 1 } },
  // stirring a pot, cutting stems: the hands busy at the height of a table
  work: { f(w, n, t, s) { const c = t * 2.6 + s; arm(1, w, 0.03 + 0.05 * sin(c), -0.11 + 0.012 * sin(c * 2), 0.34 + 0.045 * cos(c), 0.9, -0.8, -0.3, -0.3, 0.2, 0, 0.6); if (n.stir) arm(2 - n.stir, w, 0.19, -0.17, 0.02, 1, 0.05, -0.6, -0.6, 0.5, -1.1, 0.3); else arm(0, w, 0.08, -0.16, 0.33, 1, -0.6, -0.3, -0.2, 0.1, 0, 0.45); bend(1, 0.13, 0, 0, w); bend(4, 0.24, 0, 0, w); } },
  paint: { f(w, n, t, s) { const c = t * 1.7 + s; arm(1, w, 0.06 + 0.09 * sin(c), 0.14 + 0.13 * sin(c * 0.43), 0.4, 0.9, -0.8, -0.2, -0.3, 0.5, 0, 0.55); arm(0, w, 0.18, -0.24, 0.16, 1, -0.3, -0.6, 0, 0.1, 0, 0.8); bend(1, 0.04, 0, 0, w); } },
  // ---- on seats (kt.sit: the height comes with the place)
  sit: { kt: { sit: 1 }, seat: 1 },
  bench: { kt: { sit: 1 }, seat: 1, free: 1, f(w) { bend(1, 0.05, 0, 0, w); bend(2, 0.03, 0, 0, w); } },
  // at a table, the forearms on it
  desk: { kt: { sit: 1 }, seat: 1, free: 1, f(w, n, t, s) { bend(1, 0.1, 0, 0, w); bend(2, 0.05, 0, 0, w); arm(0, w, 0.0, 0.06, 0.5 + 0.004 * sin(t * 0.7 + s), 1, -0.7, -0.2, -0.3, 0.2, -0.1, 0.32); arm(1, w, 0.03, 0.06, 0.52, 1, -0.7, -0.2, -0.3, 0.2, -0.1, 0.28); } },
  sleepchair: { kt: { sit: 1 }, seat: 1, f(w, n, t) { const q = 0.02 * sin(t * 1.1); bend(0, -0.12, 0, 0, w); bend(1, 0.1 + q, 0, 0.09, w); bend(3, 0.2, 0, 0.14, w); bend(4, 0.38 + q, 0, 0.26, w); arm(0, w, -0.06, -0.15, 0.17, 1, -0.5, -0.1, -0.1, 0, 0, 0.3); arm(1, w, -0.07, -0.19, 0.18, 1, -0.5, -0.1, 0.1, 0, 0, 0.3); n.shut = max(n.shut || 0, w); } },
  slump: { kt: { sit: 1 }, seat: 1, f(w, n, t) { bend(0, 0.16, 0, 0, w); bend(1, 0.4 + 0.015 * sin(t * 1.3), 0, 0, w); bend(2, 0.2, 0, 0, w); bend(4, 0.42, 0, 0, w); arms(w, 0.06, -0.23, 0.32, 1, -0.3, -0.5, -0.1, 0.3, 0, 0.2); } },
  slump2: { kt: { gnd: 1 }, gv: 1, f(w, n, t) { straight(w); hips(w, 0, hipAt(0.15), -0.18); bend(0, -0.42, 0, 0, w); bend(1, 0.32, 0, 0.06, w); bend(2, 0.2, 0, 0.04, w); bend(3, 0.1, 0, 0.1, w); bend(4, 0.3 + 0.02 * sin(t * 1.2), 0, 0.2, w); foot(0, w, -0.16, 0.09, 0.62, -1.1, -0.45, 0); foot(1, w, 0.13, ANKLE, 0.32, 0, 0.2, 1); arm(0, w, 0.24, -0.38, 0.02, 0.6, 0, -1, 0.6, 0, 0, 0.1); arm(1, w, 0.1, -0.2, 0.3, 1, -0.4, -0.4, -0.2, 0.4, 0, 0.12); } },
  bedside: { kt: { sit: 1 }, seat: 1, f(w, n, t) { bend(0, 0.12, 0, 0, w); bend(1, 0.28, 0, 0, w); bend(4, 0.1, 0, 0, w); arm(1, w, -0.02, -0.17, 0.42, 0.9, -0.5, -0.4, -0.4, 0.1, 0, 0.3); arm(0, w, 0.04, -0.18, 0.38, 0.9, -0.5, -0.4, -0.2, 0.1, 0, 0.3); } },
  // ---- on the ground
  sitdown: { kt: { gnd: 1 }, gv: 0 }, tailor: { kt: { gnd: 1 }, gv: 2 },
  curb: { kt: { sit: 1 }, seat: 0.16, f(w, n, t, s) { bend(1, 0.2, 0, 0, w); bend(2, 0.08, 0, 0, w); bend(4, -0.16, 0, 0, w); foot(0, w, -0.12, ANKLE, 0.36, 0, -0.2); foot(1, w, 0.13, ANKLE, 0.41, 0, 0.2); arm(0, w, -0.02, 0.0, 0.32, 1, -0.5, -0.2, -0.2, 0.2, -0.2, 0.3); arm(1, w, -0.03, -0.035, 0.34, 1, -0.5, -0.2, -0.1, 0.2, -0.2, 0.35); } },
  // knees up, the arms round them, the head down on them
  knees: { kt: { gnd: 1 }, gv: 0, f(w, n, t) { straight(w); hips(w, 0, hipAt(0.14), -0.14); bend(0, 0.05, 0, 0, w); bend(1, 0.42, 0, 0, w); bend(2, 0.26, 0, 0, w); bend(4, 0.2 + 0.012 * sin(t * 1.4), 0, 0, w); foot(0, w, -0.07, ANKLE, 0.24, 0, -0.03); foot(1, w, 0.07, ANKLE, 0.26, 0, 0.04); /* (round the outside of the knees, one hand holding the other wrist in front of the shins) */ reach(0, w, 0.015, 0.325, 0.265, 1, -0.1, -0.1, 0, 0.1, -0.35, 0.4); reach(1, w, -0.005, 0.265, 0.295, 1, -0.1, -0.1, 0, 0.1, -0.35, 0.4); } },
  // down on both knees, sitting on the heels
  kneel: { f(w, n, t) { straight(w); hips(w, 0, hipAt(0.31), -0.1); bend(0, 0.06, 0, 0, w); bend(1, 0.12 + 0.01 * sin(t * 1.4), 0, 0, w); bend(4, 0.12, 0, 0, w); foot(0, w, -0.08, 0.07, -0.26, 1.5, 0, 0); foot(1, w, 0.08, 0.07, -0.24, 1.5, 0, 0); arms(w, 0.09, -0.24, 0.26, 1, -0.3, -0.5, -0.5, 0.1, 0, 0.15); } },
  // kneeling upright, over somebody on the ground
  // counting: both arms straight, up and down
  pump: { f(w, n, t) { const c = n.still ? 0 : 0.5 - 0.5 * cos(t * 11.4), q = 0.035 * c; straight(w); hips(w, 0, hipAt(0.44), -0.02); bend(0, 0.62 + 0.05 * c, 0, 0, w); bend(1, 0.14, 0, 0, w); bend(4, 0.12, 0, 0, w); foot(0, w, -0.14, 0.07, -0.38, 1.5, 0, 0); foot(1, w, 0.14, 0.07, -0.36, 1.5, 0, 0); reach(0, w, -0.01, 0.24 - q, 0.4, 0.2, -0.1, -0.9, 0, -0.3, 0, 0.1); reach(1, w, 0.01, 0.262 - q, 0.41, 0.2, -0.1, -0.9, 0, -0.3, 0, 0.1); } },
  // down on the heels in front of somebody's feet
  lace: { f(w, n, t) { straight(w); hips(w, 0, hipAt(0.3), -0.02); bend(0, 0.66, 0, 0, w); bend(1, 0.42 + 0.012 * sin(t * 1.3), 0, 0, w); bend(2, 0.16, 0, 0, w); bend(4, -0.12, 0, 0, w); foot(0, w, -0.09, 0.07, -0.27, 1.5, 0, 0); foot(1, w, 0.1, 0.07, -0.24, 1.5, 0, 0); arms(w, 0.05, -0.1, 0.42, 1, -0.3, -0.5, -0.5, 0.1, 0, 0.3); } },
  // asleep at the low table: on the knees, over it, the head on the folded arms
  doze: { f(w, n, t) { straight(w); hips(w, 0, hipAt(0.29), -0.16); bend(0, 0.42, 0, 0, w); bend(1, 0.56 + 0.014 * sin(t * 1.25), 0, 0, w); bend(2, 0.26, 0, 0, w); bend(3, -0.1, 0.2, 0.1, w); bend(4, 0.02, 0.5, 0.22, w); foot(0, w, -0.08, 0.07, -0.32, 1.5, 0, 0); foot(1, w, 0.08, 0.07, -0.3, 1.5, 0, 0); reach(0, w, -0.07, 0.42, 0.4, 0.9, -0.2, 0.2, -0.9, 0.1, 0.1, 0.3); reach(1, w, -0.08, 0.455, 0.33, 0.9, -0.2, 0.2, -0.9, 0.1, 0.1, 0.3); } },
  kneelover: { f(w, n, t) { straight(w); hips(w, 0, hipAt(0.42), 0.0); bend(0, 0.42, 0, 0, w); bend(1, 0.3, 0, 0, w); bend(4, -0.1, 0, 0, w); foot(0, w, -0.12, 0.07, -0.36, 1.5, 0, 0); foot(1, w, 0.12, 0.07, -0.34, 1.5, 0, 0); reach(0, w, 0.06, 0.34, 0.5, 0.8, -0.3, -0.3, 0, -0.3, 0, 0.15); reach(1, w, 0.08, 0.3, 0.54, 0.8, -0.3, -0.3, 0, -0.3, 0, 0.15); } },
  crouch: { f(w, n, t, s) { MOVES.squat(w, n, t, s); } },
  // face down on the asphalt, the head turned, one arm out
  collapsed: { flat: 1, f(w, n, t) { const b = 0.006 * sin(t * 1.5); straight(w); hips(w, 0, hipAt(0.125), 0); bend(0, 1.5, 0, 0, w); bend(1, 0.06 + b, 0, 0, w); bend(3, 0.05, 0.42, 0, w); bend(4, -0.06, 0.86, 0.05, w); foot(0, w, -0.13, 0.11, -0.84, 1.42, -0.25, 0); foot(1, w, 0.36, 0.1, -0.52, 1.35, 1.9, 0); arm(0, w, 0.31, 0.3, 0.03, 1, -0.4, 0.1, -0.2, 0, 0, 0.12); arm(1, w, 0.3, -0.12, 0.05, 1, 0.3, -0.1, -0.4, 0, 0, 0.2); n.shut = max(n.shut || 0, w); } },
  // on the back; on the side with the knees drawn up
  lying: { flat: 1, f(w, n, t, s) { const b = 0.012 * sin(t * 1.5 + s), q = n.lie || LIE0, K = q.knee, A = q.arm, mv = 0.006 * sin(t * 0.7 + s * 3); straight(w); hips(w, 0, hipAt(0.12), 0); bend(0, -1.5, 0, 0, w); bend(1, 0.03 - b, q.turn * 0.1, 0, w); bend(3, 0.16, q.turn * 0.42, 0, w); bend(4, 0.16, 0.04 + q.turn * 0.55, q.tilt, w); foot(0, w, -0.12, 0.11, 0.83, -1.25, -0.3 + 0.12 * q.roll, 0); foot(1, w, 0.13 + 0.015 * q.roll, 0.2 - 0.09 * K, 0.62 + 0.2 * K, -0.5 - 0.72 * K, 0.25, 0); arm(0, w, -0.02 + mv, -0.2 + b + 0.1 * A, 0.15, 1, -0.2, -0.2, 0, 0.1, 0, 0.2 + 0.1 * A); arm(1, w, 0.21, -0.3 + 0.03 * q.roll, 0.02, 1, 0, -0.3, -0.3, 0, 0, 0.2); } },
  // on the side, drawn up (the head lies to the left, x < 0, of where one looks)
  curled: { flat: 1, f(w, n, t) { const b = 0.01 * sin(t * 1.4) * (n.still ? 0 : 1); straight(w); hips(w, 0, hipAt(0.17), -0.1); bend(0, 0, 0, 1.46, w); bend(1, 0.38 + b, 0, 0.02, w); bend(2, 0.24, 0, 0.02, w); bend(3, 0.02, 0, 0.08, w); bend(4, -0.06, 0, 0.1, w); foot(0, w, 0.36, 0.1, 0.13, 0.5, 1.5, 0); foot(1, w, 0.3, 0.27, 0.2, 0.4, 1.5, 0); arm(0, w, 0.03, 0.02, 0.27, 1, -0.3, -0.2, 0, 0, 0, 0.3); arm(1, w, 0.0, -0.06, 0.3, 1, -0.5, -0.1, 0, 0, 0, 0.35); n.shut = max(n.shut || 0, w); } },
  // on an edge, the legs hanging down
  ledge: { f(w, n, t, s) { straight(w); hips(w, 0, hipAt(SEAT), -0.05); const q = 0.05 * sin(t * 0.9 + s), r = 0.05 * sin(t * 0.9 + s + 1.9); bend(0, -0.08, 0, 0, w); bend(1, 0.2 + 0.01 * sin(t * 1.4), 0, 0, w); bend(2, 0.1, 0, 0, w); bend(4, -0.12, 0, 0, w); foot(0, w, -0.09, -0.27, 0.37 + q, 0.4, -0.05, 0); foot(1, w, 0.09, -0.27, 0.37 + r, 0.4, 0.05, 0); MK.free = w; reach(0, w, 0.24, 0.045, -0.02, 0.8, 0, -1, -0.6, -1.0, 0, 0.08); reach(1, w, 0.24, 0.045, 0.0, 0.8, 0, -1, -0.6, -1.0, 0, 0.08); } },
  // sitting on the ground with somebody lying in one's arms; the one who lies in them (at right
  // angles, the head in the bend of the left arm)
  // somebody lies over the own lap: one arm under the back, the hand round the far shoulder, the other at the head, drawing it close
  hold: { kt: { gnd: 1 }, gv: 2, f(w, n, t) { const r = 0.022 * sin(t * 0.85); straight(w); cross(w); bend(0, 0.05 + r, 0, 0, w); bend(1, 0.17, -0.05, 0.05, w); bend(2, 0.13, -0.08, 0.05, w); bend(3, 0.14, -0.12, 0.05, w); bend(4, 0.2 + r, -0.18, 0.12, w); reach(0, w, -0.08, 0.37, 0.46, 1, -0.7, -0.3, 0.5, 0.2, 0, 0.3); reach(1, w, 0.01, 0.63, 0.46, 1, -0.2, -0.1, 0.1, 0, 0, 0.16); } },
  held: { f(w, n, t) { const b = 0.012 * sin(t * 1.1) * (n.still ? 0 : 1); straight(w); hips(w, 0, hipAt(0.27), 0); bend(0, -0.98, 0, 0, w); bend(1, 0.1 + b, 0, 0, w); bend(2, 0.06, 0, 0, w); bend(3, -0.06, -0.1, 0, w); bend(4, -0.02, -0.1, 0, w); foot(0, w, -0.06, 0.09, 0.76, -0.9, -0.2, 0); foot(1, w, 0.08, 0.1, 0.6, -0.35, 0.1, 0); arm(1, w, 0.04, -0.12, 0.2, 1, -0.2, -0.3, 0, 0.1, 0, 0.25); arm(0, w, 0.06, -0.24, 0.16, 1, 0.1, -0.4, 0, 0.1, 0, 0.2); } },
  heldgone: { f(w, n, t) { straight(w); hips(w, 0, hipAt(0.27), 0); bend(0, -1.02, 0, 0, w); bend(1, 0.05, 0, 0, w); bend(3, -0.14, -0.06, 0, w); bend(4, -0.22, -0.12, 0.06, w); foot(0, w, -0.07, 0.09, 0.78, -1.0, -0.4, 0); foot(1, w, 0.1, 0.09, 0.72, -0.9, 0.4, 0); arm(1, w, 0.36, -0.42, 0.02, 0.4, 0, -1, 0.6, 0.1, 0, 0.14); arm(0, w, 0.06, -0.24, 0.15, 1, 0.1, -0.4, 0, 0.1, 0, 0.12); n.shut = max(n.shut || 0, w); n.still = 1; } },
  // sitting in a car
  car: { kt: { sit: 1 }, seat: 1, f(w) { bend(0, -0.2, 0, 0, w); bend(4, 0.14, 0, 0, w); arms(w, 0.1, -0.24, 0.27, 1, -0.4, -0.5, 0, 0.25, 0, 0.2); foot(0, w, -0.1, 0.12, 0.62, -0.3, -0.1); foot(1, w, 0.1, 0.12, 0.6, -0.3, 0.1); } },
};
POSES.standsit = POSES.sit; POSES.knees2 = POSES.knees;

// layers on top of a pose: what is done to somebody else (P: where they are in one's own frame:
// { x, z, d, side: +1 at the right }), or how one feels
export const EXTRA = {
  // both arms round somebody one stands in front of; sitting side by side: an arm round the shoulders
  hug(w, n, t) {
    const P = n.P; if (!P) return;
    if (n.beside) { const i = P.side > 0 ? 1 : 0, s = P.side; reach(i, w, Math.abs(P.x) + 0.1, n.shY + 0.0, P.z - 0.02, 0.6, -0.2, -1, -0.4, -0.2, -0.35, 0.22); bend(1, 0, 0, -s * 0.11, w); bend(3, 0, 0, -s * 0.06, w); bend(4, 0, s * 0.12, -s * 0.13, w); return; }
    const d = P.z, q = P.side, big = n.hugS > 0 ? 1 : 0; /* (cheek by cheek: the chin over the other one's shoulder, the taller one bends down) */ bend(0, 0.05, 0, 0, w); bend(1, 0.13 + 0.05 * big, 0, q * 0.07, w); bend(2, 0.07, 0, q * 0.05, w); bend(3, 0.16 + 0.1 * big, 0, q * 0.1, w); bend(4, -0.12 - 0.02 * big, -q * 0.16, -q * 0.13, w); const r = 0.008 * sin(t * 1.2);
    reach(0, w, -0.02 + r, (n.hugS > 0 ? 1.34 : 1.12) * n.hugH, d + 0.1, 1, -0.15, 0.1, 0, 0.1, -0.5, 0.12); reach(1, w, -0.02 + r, (n.hugS > 0 ? 1.12 : 1.34) * n.hugH, d + 0.12, 1, -0.15, 0.1, 0, 0.1, -0.5, 0.12);
  },
  // the head on their shoulder
  lean(w, n) { const P = n.P; if (!P) return; const s = P.side; bend(1, 0, 0, -s * 0.15, w); bend(2, 0, 0, -s * 0.1, w); bend(3, 0.05, 0, -s * 0.16, w); bend(4, 0.1, 0, -s * 0.24, w); },
  // hand in hand, between the two
  hands(w, n) { const P = n.P; if (!P) return; const i = P.side > 0 ? 1 : 0; if (n.beside) reach(i, w, Math.abs(P.x) * 0.5, n.hdY, 0.16 + P.z * 0.5, 0.7, -0.3, -0.5, -0.3, 0.1, 0, 0.35); else { reach(0, w, 0.06, 0.98, P.z * 0.5, 1, -0.4, -0.3, 0.3, 0, 0, 0.4); reach(1, w, 0.06, 0.98, P.z * 0.5, 1, -0.4, -0.3, 0.3, 0, 0, 0.4); } },
  // face to face, and nearer
  kiss(w, n) { const P = n.P; if (!P) return; const s = P.side; if (n.beside) { bend(1, 0.02, s * 0.3, -s * 0.12, w); bend(2, 0, s * 0.3, -s * 0.05, w); bend(3, 0.04, s * 0.35, 0, w); bend(4, 0.02, s * 0.4, -s * 0.1, w); const i = s > 0 ? 0 : 1; reach(i, w, -Math.abs(P.x) * 0.8, n.shY + 0.16, 0.16, 1, -0.4, 0.2, 0, -0.2, 0, 0.1); } else { bend(0, 0.05, 0, 0, w); bend(1, 0.09, 0, 0, w); bend(4, 0.02, 0, 0.12, w); } n.shut = max(n.shut || 0, w); },
  // a hand laid on somebody's cheek or shoulder
  touch(w, n) { const P = n.P; if (!P) return; reach(1, w, P.x * 1 + 0.02, n.touchY, P.z - 0.14, 0.8, -0.7, -0.1, 0.1, -0.2, 0, 0.12); },
  cry(w, n, t) { const q = 0.022 * sin(t * 9) * max(0, sin(t * 0.9 + 0.4)); bend(1, 0.06 + q, 0, 0, w); bend(2, 0.05 + q, 0, 0, w); bend(4, 0.12 - q, 0, 0, w); MK.gl += 0.012 * w; MK.gr += 0.012 * w; },
  shake(w, n, t) { const q = 0.012 * sin(t * 31) + 0.008 * sin(t * 47); bend(1, q, q, 0, w); bend(4, q, -q, q, w); },
  hurt(w, n, t) { arm(0, w * 0.9, -0.05, -0.16, 0.14, 1, -0.4, -0.2, 0, 0.1, 0, 0.3); bend(1, 0.1 + 0.02 * sin(t * 2.6), 0, 0.05, w); },
  wrap(w) { arm(0, w, -0.12, -0.02, 0.17, 1, -0.5, 0.1, -0.2, 0, -0.2, 0.35); arm(1, w, -0.13, -0.07, 0.16, 1, -0.5, 0.1, -0.2, 0, -0.2, 0.35); bend(1, 0.1, 0, 0, w); bend(4, 0.1, 0, 0, w); },
  read(w) { arm(0, w, 0.05, -0.06, 0.3, 1, -0.8, -0.2, 0.7, 0.1, 0, 0.3); arm(1, w, 0.05, -0.06, 0.3, 1, -0.8, -0.2, 0.7, 0.1, 0, 0.3); bend(4, 0.26, 0, 0, w); bend(3, 0.08, 0, 0, w); },
  eat(w, n, t, s) { MOVES.snack(w, n, t, s); },
  // the violin under the jaw (fiddle.js): the head comes down to the wood, the trunk goes with the tune
  fiddle(w, n, t) { bend(1, 0.03, 0.05 * sin(t * 0.8), 0.022 * sin(t * 0.55), w); bend(3, 0.14, 0.26, -0.12, w); bend(4, 0.16 + 0.02 * sin(t * 0.7), 0.3, -0.2, w); },
  // the same with the knees pulled up: over them
  handsk(w) { for (const i of [0, 1]) reach(i, w, 0.045, 0.55, 0.37, 1, -0.2, -0.4, 0.1, 0.15, -0.25, 0.45); },
  carry(w) { arms(w, 0.09, -0.1, 0.25, 1, -0.6, -0.4, 0.5, 0.05, 0, 0.35); },
};
// all of them, run by moves.js as one: n.lay = { name: weight }, n.ext = { name: weight }
const SM = (x) => (x > 0 ? (x < 1 ? x * x * (3 - 2 * x) : 1) : 0);
MOVES.story = (w, n, t, s) => {
  n.shut = 0; n.still = 0; n.layB = 0; n.extB = 0; const A = n.act;
  if (A) { const B = A.base; for (let i = 0; i < 5; i++) MK.addV(i, B[i * 3], B[i * 3 + 1], B[i * 3 + 2], 1); MK.base = B; }
  for (const k in n.lay) { const p = POSES[k]; if (p && p.f && n.lay[k] > 0.002) { p.f(SM(n.lay[k]) * w, n, t, s); if (!p.free) n.layB += n.lay[k]; } }
  for (const k in n.ext) if (n.ext[k] > 0.002) { EXTRA[k](SM(n.ext[k]) * w, n, t, s); n.extB += n.ext[k]; }
  n.layB = Math.min(1, n.layB + n.extB); MK.base = null;
  if (A) { MK.gl += A.sh * 0.3; MK.gr += A.sh * 0.3; MK.sl = MK.sr = A.sh; if (n.kt.sit) for (let i = 0; i < 2; i++) { const f = A.feet[i], F = MK.F[i], jg = i === 1 ? A.jig * 0.012 * (0.5 + 0.5 * sin(t * 26)) : 0; F[0] += (i ? 1 : -1) * f[0] * A.k; F[2] += f[1] * A.k; F[1] += (f[2] || 0) + jg; F[3] += jg * 9; } }
};
void clamp; void PI; void r01;
