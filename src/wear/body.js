// The two default bodies, a man and a woman, in a plain underlayer: head, neck, torso, arms with
// hands, hips, legs and feet. Everything that people wear is a separate layer on top.
import { Mesher, mix } from './mesh.js';
import { TAU, clamp01, sstep, useYoung } from './rig.js';
import { buildHead, useFace } from './head.js';
export { FEAT, headPoint, skullPoint, headU, headV, HEAD_V, NECK } from './head.js';
import { ZONE, torso, arm, legs, upper, rows } from './surf.js';
import { reliefTorso, reliefArm, reliefLeg } from './folds.js';
import { hand } from './hands.js';

// ---------------------------------------------------------------- the rest of the skin
// (under clothes and hair the chest, shoulders and skull are drawn a little slimmer: "lo")
// texture places in the body's tile: torso the upper left half, legs the right half, arms, hands
export const SKIN_UV = {
  torso: (t, y) => [0.5 * t, 0.5 * clamp01((1.5 - y) / 0.75)],
  leg: (sd, t, y) => [0.5 + 0.25 * (sd < 0 ? t : 1 - t) + (sd < 0 ? 0 : 0.25), clamp01((1.03 - y) / 1.0) * 0.86],
  arm: (t, y) => [0.25 * t, 0.5 + 0.5 * clamp01((1.44 - y) / 0.6)],
  hand: (u, v) => [0.25 + 0.25 * u, 0.5 + 0.25 * v],
  foot: (u, v) => [0.5 + 0.5 * u, 0.87 + 0.13 * v],
  neck: (t, y) => [0.25 + 0.25 * t, 0.76 + 0.2 * clamp01((1.52 - y) / 0.08)],
};
// f: whose face (its shape, eyes and lips); d: detail of the head, 0 .. 2
// fine: how many more points trunk, arms and legs get (the player: sculpt.js)
export function buildBody(sex, q, headUV, f = null, d = q ? 2 : 0, fine = 1) {
  const N = (v, e = 1) => Math.round((v * fine) / e) * e;
  const M = new Mesher(), U = SKIN_UV;
  useFace(f); buildHead(M, sex, d, headUV, ZONE, d === 2, U.neck); useFace(null); useYoung(f && f.child);
  torso(M, sex, { top: 1.478, hem: 0.98, drop: 0.012, topN: 0.62, lo: (y, p) => 0.009 * sstep(1.477, 1.462, y) + 0.015 * sstep(0.085, 0.12, Math.abs(p[0])) * sstep(1.29, 1.35, y), ease: () => 0, fold: q ? (y, a) => reliefTorso(sex, y, a) : null, n: q ? N(44) : 9, nc: q ? N(56, 4) : 14, keep: [1.365, 1.2, 1.02, 0.785, 1.462, 1.446, 1.425, 1.4], uv: U.torso });
  for (const sd of [-1, 1]) {
    arm(M, sex, sd, { end: 0.862, lo: (y) => 0.009 * sstep(1.26, 1.32, y), ease: () => 0, fold: q ? (y, a, out) => reliefArm(sex, y, a, out) : null, n: q ? N(32) : 6, nc: q ? N(24, 4) : 8, uv: U.arm });
    hand(M, sex, sd, d, d === 2 ? (u, v) => [u, v] : U.hand, 0, false, f ? f.nail : undefined);
  }
  legs(M, sex, { hip: () => 0.0012, waist: 1.0, hem: 0.08, fold: q ? (sd, y, t) => (y < 0.8 ? reliefLeg(sex, y, t * TAU) * sstep(0.8, 0.74, y) : 0) : null, n: q ? N(46) : 7, nUp: q ? N(12) : 4, nc: q ? N(36, 4) : 10, uv: U.leg });
  const k2 = sex ? 0.9 : 1;
  for (const sd of [-1, 1]) upper(M, sd, {
    k: k2, z0: -0.066, z1: 0.18, y0: 0.012, n: q ? 18 : 7, nc: q ? 16 : 8, e: 2.2, uv: U.foot,
    W: [[-0.066, 0.02], [-0.05, 0.031], [-0.02, 0.033], [0.03, 0.035], [0.08, 0.041], [0.12, 0.045], [0.15, 0.041], [0.17, 0.031], [0.18, 0.02]],
    TOP: [[-0.066, 0.06], [-0.045, 0.092], [-0.01, 0.1], [0.03, 0.092], [0.07, 0.069], [0.11, 0.049], [0.15, 0.036], [0.18, 0.026]],
  });
  useYoung(0); return M.finish(sex);
}
export { mix, rows };
