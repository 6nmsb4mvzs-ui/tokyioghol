// The two default bodies, a man and a woman, in a plain underlayer: head, neck, torso, arms with
// hands, hips, legs and feet. Everything that people wear is a separate layer on top.
import { Mesher, mix, norm } from './mesh.js';
import { TAU, clamp01, lerp, sstep, ringPt } from './rig.js';
import { buildHead, useFace } from './head.js';
export { HEAD, FEAT, headPoint, headU, headV, HEAD_V, faceUV, facePoint } from './head.js';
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
  neck: (t, y) => [0.25 + 0.25 * t, 0.76 + 0.2 * clamp01((1.57 - y) / 0.13)],
};
export const NECK = [0.87, 0.74];
// f: whose face (its shape, eyes and lips); d: detail of the head, 0 .. 2
export function buildBody(sex, q, headUV, f = null, d = q ? 2 : 0) {
  const M = new Mesher(), U = SKIN_UV;
  useFace(f); buildHead(M, sex, d, headUV, ZONE.head, d === 2); useFace(null);
  const N = [[1.602, 0.047, 0.046, 0.068, -0.016], [1.565, 0.048, 0.05, 0.052, -0.004], [1.54, 0.05, 0.051, 0.054, -0.004], [1.51, 0.052, 0.052, 0.055, -0.006], [1.48, 0.056, 0.054, 0.06, -0.008], [1.455, 0.066, 0.056, 0.068, -0.01]], k = NECK[sex];
  const nn = q ? 24 : 10;
  M.grid(N.length - 1, nn, (i, j) => {
    const r = N[i], a = -Math.PI + (j / nn) * TAU, up = 0.62 * sstep(1.505, 1.47, r[0]), t = sstep(1.42, 1.5, r[0]) * 0.75 + 0.0, h = sstep(1.5, 1.56, r[0]);
    return { p: ringPt(0, r[0], r[4], r[1] * k, r[1] * k, r[2] * k, r[3] * k, a), n: norm([Math.sin(a) * (1 - up * 0.4), up, Math.cos(a) * (1 - up * 0.4)]), uv: U.neck(j / nn, r[0]), w: [['chest', (1 - t) * (1 - h)], ['neck', t * (1 - h * 0.6)], ['head', h * 0.7]], part: ZONE.neck, ao: lerp(1, 0.62, sstep(1.495, 1.545, r[0])) };
  }, { ref: [0, 1.51, 0] });
  torso(M, sex, { top: 1.478, hem: 0.98, drop: 0.012, topN: 0.62, lo: (y, p) => 0.009 * sstep(1.477, 1.462, y) + 0.015 * sstep(0.085, 0.12, Math.abs(p[0])) * sstep(1.29, 1.35, y), ease: () => 0, fold: q ? (y, a) => reliefTorso(sex, y, a) : null, n: q ? 44 : 9, nc: q ? 56 : 14, keep: [1.365, 1.2, 1.02, 0.785, 1.462, 1.446, 1.425, 1.4], uv: U.torso });
  for (const sd of [-1, 1]) {
    arm(M, sex, sd, { end: 0.862, lo: (y) => 0.009 * sstep(1.26, 1.32, y), ease: () => 0, fold: q ? (y, a, out) => reliefArm(sex, y, a, out) : null, n: q ? 32 : 6, nc: q ? 24 : 8, uv: U.arm });
    hand(M, sex, sd, d, d === 2 ? (u, v) => [u, v] : U.hand, 0, false, f ? f.nail : undefined);
  }
  legs(M, sex, { hip: () => 0.0012, waist: 1.0, hem: 0.08, fold: q ? (sd, y, t) => (y < 0.8 ? reliefLeg(sex, y, t * TAU) * sstep(0.8, 0.74, y) : 0) : null, n: q ? 46 : 7, nUp: q ? 12 : 4, nc: q ? 36 : 10, uv: U.leg });
  const k2 = sex ? 0.9 : 1;
  for (const sd of [-1, 1]) upper(M, sd, {
    k: k2, z0: -0.066, z1: 0.18, y0: 0.012, n: q ? 18 : 7, nc: q ? 16 : 8, e: 2.2, uv: U.foot,
    W: [[-0.066, 0.02], [-0.05, 0.031], [-0.02, 0.033], [0.03, 0.035], [0.08, 0.041], [0.12, 0.045], [0.15, 0.041], [0.17, 0.031], [0.18, 0.02]],
    TOP: [[-0.066, 0.06], [-0.045, 0.092], [-0.01, 0.1], [0.03, 0.092], [0.07, 0.069], [0.11, 0.049], [0.15, 0.036], [0.18, 0.026]],
  });
  return M.finish(sex);
}
export { mix, rows };
