// Hair the way it grows: roots all over the scalp, a comb direction, a length, and gravity. Every
// lock is a thin card of fine strands (paintHair in face.js cuts out its edges and tips) that is
// grown step by step over the skull, the ears and the shoulders; later rows lie on earlier ones.
// Below it the scalp itself carries short hair that gets sparser towards the hairline, which is
// all there is where a cut is shaved. A style is a haircut: how long the hair is on top, at the
// sides and at the neck, where it is parted, how it is combed and where the scissors stopped.
import { Mesher, norm, sub, add, scl, cross, mix } from './mesh.js';
import { TAU, TORSO, BI, clamp01, fit, lerp, sstep, table } from './rig.js';
import { crownOf, skullPoint, LINE } from './head.js';
import { ZONE } from './surf.js';
import { loose } from './loose.js';
import { prepare } from './strands.js';

const { sin, cos, abs, min, max, PI, sqrt, atan2, hypot, floor, round, exp } = Math;
const h = (n) => { const s = sin(n * 91.7 + 3.1) * 43758.5453; return s - floor(s); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// how low the hair may come at an angle round the head (0 front, 1.57 ear, PI back): [angle, height]
export const tips = (...r) => { const f = table(r.map(([a, y]) => [-a, y])), o = []; return (a) => f(-min(PI, abs(a)), o)[1]; };
// len: metres on top, fringe, sides, back, neck · cut: where the scissors stopped · lift: how
// steeply it leaves the skin · soft: how fast it falls over · vol: how far the pile stands off ·
// part: where it is parted, pz: from there to the back (-) or the front · sw: the fringe to a side
// mess: every lock its own way · wave, curl: metres · fade: how dense a shaved side is · fluff: ends that turn out
export const S = (o) => ({ sex: 2, n: 300, w: 0.0185, lift: 0.3, soft: 55, vol: 0.013, mess: 0.3, wave: 0, curl: 0, jit: 0.16, blunt: 0, out: 0, kinds: [0, 1, 2, 0, 1, 3], hat: 1, ...o });
const EAR = [[0.95, 1.64], [1.2, 1.624], [1.5, 1.622], [1.78, 1.612]];
export const HAIR = {
  buzz: S({ sex: 0, n: 0, fade: 0.66, top: 1 }),
  crop: S({ sex: 0, n: 440, w: 0.0135, kinds: [2, 3, 1, 2, 3, 2], fringe: 16, len: [0.036, 0.04, 0.01, 0.014, 0.008], cut: tips([0, 1.655], [0.7, 1.655], ...EAR, [2.2, 1.585], [3.2, 1.565]), lift: 0.5, soft: 45, vol: 0.006, sw: 0.35, mess: 0.4, fade: 0.74, shave: 1.672 }),
  twoblock: S({ sex: 0, n: 250, w: 0.031, len: [0.11, 0.112, 0.03, 0.07, 0.03], cut: tips([0, 1.617], [0.35, 1.622], [0.6, 1.61], [0.95, 1.6], [1.25, 1.612], [1.6, 1.63], [2.2, 1.585], [3.2, 1.565]), lift: 0.38, soft: 48, vol: 0.012, sw: 0.45, mess: 0.32, jit: 0.24, fade: 0.8, shave: 1.65, cl: { top: 24, e: tips([0, 0.085], [0.6, 0.1], [0.95, 0.075], [1.5, 0.04], [2.2, 0.045], [3.2, 0.04]), m: tips([0, 0.1], [0.95, 0.075], [1.5, 0.054], [2.2, 0.062], [3.2, 0.066]), c: 0.074, bend: 0.5, mess: 0.42, jit: 0.5, n: 84, fly: 8, flick: 0.35, frA: 1.0, fr: [[-0.86, 1.622, -0.1, 0.1, 0.5], [-0.7, 1.628, 0.2, 0.24, 0.7], [-0.52, 1.636, 0.35, 0.1, 0.5], [-0.36, 1.624, 0.42, 0.28, 0.85], [-0.2, 1.64, 0.4, 0.1, 0.45], [-0.05, 1.626, 0.5, 0.3, 0.85], [0.1, 1.636, 0.42, 0.1, 0.5], [0.26, 1.618, 0.5, 0.3, 0.85], [0.42, 1.63, 0.42, 0.1, 0.5], [0.58, 1.614, 0.4, 0.24, 0.7], [0.78, 1.615, 0.25, 0.1, 0.5]] } }),
  curtain: S({ sex: 0, n: 250, w: 0.031, len: [0.13, 0.13, 0.075, 0.1, 0.07], cut: tips([0, 1.606], [0.6, 1.588], [1.1, 1.58], [1.6, 1.582], [2.2, 1.55], [3.2, 1.53]), lift: 0.46, vol: 0.012, part: 0.012, pz: 0.62, mess: 0.3, jit: 0.22, cl: { e: tips([0, 0.1], [0.6, 0.12], [0.95, 0.105], [1.4, 0.075], [1.75, 0.07], [2.2, 0.095], [3.2, 0.1]), m: tips([0, 0.13], [0.95, 0.105], [1.5, 0.078], [2.2, 0.11], [3.2, 0.125]), c: 0.09, bend: 0.55, mess: 0.36, jit: 0.46, flick: 0.4, n: 88, tuck: 0.7, frA: 1.0, fr: [[-1.0, 1.585, -0.05, 0.08, 0.5], [-0.84, 1.588, -0.2, 0.18, 0.6], [-0.66, 1.592, -0.4, 0.24, 0.8], [-0.48, 1.6, -0.55, 0.12, 0.7], [-0.3, 1.594, -0.72, 0.3, 1], [-0.14, 1.612, -0.8, 0.16, 0.9], [0.0, 1.622, -0.55, 0.3, 0.9], [0.1, 1.61, 0.8, 0.16, 0.9], [0.27, 1.59, 0.75, 0.32, 1], [0.46, 1.602, 0.55, 0.12, 0.7], [0.64, 1.588, 0.42, 0.24, 0.8], [0.84, 1.592, 0.2, 0.16, 0.6], [1.0, 1.58, 0.05, 0.08, 0.5]] } }),
  spiky: S({ sex: 0, n: 340, w: 0.019, kinds: [2, 3, 1, 3, 3, 2], fringe: 22, len: [0.06, 0.07, 0.03, 0.045, 0.035], cut: tips([0, 1.635], [0.8, 1.63], ...EAR, [3.2, 1.55]), lift: 0.5, soft: 30, vol: 0.012, sw: 0.45, mess: 0.42 }),
  wolf: S({ n: 260, w: 0.029, len: [0.115, 0.108, 0.08, 0.105, 0.1], cut: tips([0, 1.616], [0.5, 1.605], [0.95, 1.588], [1.5, 1.578], [2.1, 1.52], [3.2, 1.47]), lift: 0.42, soft: 70, vol: 0.0125, sw: 0.7, mess: 0.3, jit: 0.24, cl: { top: 26, e: tips([0, 0.09], [0.6, 0.11], [0.95, 0.1], [1.5, 0.075], [2.2, 0.09], [3.2, 0.11]), m: tips([0, 0.11], [0.95, 0.105], [1.5, 0.095], [2.2, 0.105], [3.2, 0.12]), c: 0.1, bend: 0.55, mess: 0.34, tuck: 0.35, side: 0.32, flick: 0.7, frA: 1.0, fr: [[-0.98, 1.572, -0.05, 0.08, 0.5], [-0.82, 1.588, -0.12, 0.22, 0.7], [-0.66, 1.606, -0.1, 0.08, 0.5], [-0.5, 1.616, -0.08, 0.28, 0.8], [-0.36, 1.632, 0.1, 0.1, 0.4], [-0.22, 1.617, 0.16, 0.3, 0.85], [-0.09, 1.641, 0.2, 0.1, 0.4], [0.05, 1.623, 0.3, 0.28, 0.8], [0.19, 1.636, 0.28, 0.1, 0.4], [0.33, 1.612, 0.34, 0.28, 0.8], [0.49, 1.626, 0.28, 0.1, 0.5], [0.64, 1.6, 0.28, 0.25, 0.75], [0.81, 1.588, 0.2, 0.1, 0.6], [0.98, 1.57, 0.05, 0.08, 0.5]] } }),
  shag: S({ n: 260, w: 0.031, len: [0.15, 0.125, 0.13, 0.15, 0.12], cut: tips([0, 1.618], [0.45, 1.602], [0.9, 1.555], [1.5, 1.53], [2.2, 1.49], [3.2, 1.46]), lift: 0.38, vol: 0.0115, sw: -0.4, mess: 0.36, jit: 0.24, cl: { top: 28, e: tips([0, 0.1], [0.6, 0.14], [0.95, 0.15], [1.5, 0.15], [2.2, 0.17], [3.2, 0.19]), m: tips([0, 0.13], [0.95, 0.14], [1.5, 0.15], [2.2, 0.17], [3.2, 0.18]), c: 0.135, bend: 0.6, mess: 0.34, n: 78, tuck: 0.3, side: 0.3, flick: 0.85, frA: 1.0, fr: [[-1.0, 1.55, -0.05, 0.08, 0.5], [-0.86, 1.562, -0.1, 0.22, 0.7], [-0.7, 1.588, -0.12, 0.08, 0.5], [-0.55, 1.604, -0.1, 0.27, 0.8], [-0.41, 1.624, 0.05, 0.1, 0.4], [-0.28, 1.616, -0.12, 0.3, 0.85], [-0.15, 1.637, 0.1, 0.1, 0.4], [-0.02, 1.62, -0.15, 0.3, 0.85], [0.11, 1.634, 0.1, 0.1, 0.4], [0.24, 1.614, 0.18, 0.28, 0.8], [0.38, 1.63, 0.1, 0.1, 0.45], [0.53, 1.604, 0.2, 0.26, 0.75], [0.69, 1.58, 0.2, 0.1, 0.5], [0.85, 1.558, 0.12, 0.22, 0.7], [1.0, 1.548, 0.05, 0.08, 0.5]] } }),
  mop: S({ sex: 0, n: 320, w: 0.027, len: [0.1, 0.1, 0.055, 0.075, 0.05], cut: tips([0, 1.63], [0.7, 1.624], [1.1, 1.612], [1.6, 1.606], [2.2, 1.57], [3.2, 1.545]), lift: 0.34, soft: 60, vol: 0.013, sw: 0.3, mess: 0.36, kinds: [3, 2, 1, 1, 2, 0], cl: { top: 30, e: tips([0, 0.08], [0.6, 0.085], [0.95, 0.07], [1.5, 0.055], [2.2, 0.06], [3.2, 0.055]), m: tips([0, 0.1], [0.95, 0.09], [1.5, 0.08], [2.2, 0.085], [3.2, 0.085]), c: 0.082, bend: 0.55, mess: 0.5, jit: 0.44, n: 90, k: 4, side: 0.35, frA: 1.0, fr: [[-0.9, 1.6, -0.05, 0.1, 0.6], [-0.74, 1.612, 0.05, 0.24, 0.8], [-0.58, 1.626, -0.08, 0.1, 0.5], [-0.42, 1.617, 0.16, 0.28, 0.9], [-0.27, 1.636, -0.1, 0.1, 0.5], [-0.12, 1.621, 0.2, 0.3, 0.95], [0.03, 1.64, -0.1, 0.1, 0.5], [0.18, 1.622, 0.18, 0.28, 0.9], [0.33, 1.634, -0.1, 0.1, 0.5], [0.49, 1.614, 0.18, 0.27, 0.85], [0.65, 1.622, 0.1, 0.1, 0.5], [0.82, 1.604, 0.12, 0.2, 0.7]] } }),
  afro: S({ n: 520, w: 0.027, len: [0.045, 0.045, 0.04, 0.045, 0.035], cut: tips([0, 1.66], [0.9, 1.63], [1.5, 1.6], [2.2, 1.56], [3.2, 1.54]), lift: 0.22, soft: 10, vol: 0.006, mess: 2.4, curl: 0.006, turns: 75, puff: 0.024, kinds: [3, 2, 3, 2, 3, 3], hat: 0 }),
  recede: S({ sex: 0, n: 300, w: 0.0092, len: [0.03, 0.028, 0.014, 0.018, 0.01], cut: tips([0, 1.68], [0.7, 1.67], ...EAR, [3.2, 1.565]), lift: 0.12, vol: 0.003, part: 0.045, pz: -0.4, mess: 0.15, fade: 0.72, thin: 1, shave: 1.665, kinds: [3, 4, 3, 2, 4, 3] }),
  sidepart: S({ sex: 0, n: 260, w: 0.028, len: [0.085, 0.09, 0.02, 0.04, 0.014], cut: tips([0, 1.655], [0.7, 1.645], ...EAR, [2.2, 1.59], [3.2, 1.568]), lift: 0.6, soft: 60, vol: 0.013, part: 0.042, pz: -0.55, mess: 0.1, jit: 0.1, fade: 0.8, hold: 0.55, shave: 1.672 }),
  bob: S({ sex: 1, n: 250, w: 0.029, len: [0.24, 0.1, 0.2, 0.22, 0.12], cut: tips([0, 1.637], [0.38, 1.633], [0.6, 1.614], [0.8, 1.576], [0.98, 1.55], [1.3, 1.538], [2.0, 1.532], [3.2, 1.526]), lift: 0.3, vol: 0.0115, mess: 0.14, jit: 0.16, kinds: [0, 5, 0, 1, 5, 0], tuck: 0.6, cl: { top: 28, thick: 0.75, e: tips([0, 0.09], [0.6, 0.14], [0.95, 0.15], [1.5, 0.15], [2.2, 0.13], [3.2, 0.12]), m: tips([0, 0.17], [0.95, 0.18], [1.5, 0.18], [2.2, 0.17], [3.2, 0.17]), c: 0.2, bend: 0.4, mess: 0.2, tuck: 0.7, frA: 1.0, fly: 24, n: 86, conv: 0.72, fr: [[-1.0, 1.556, -0.05, 0.1, 0.5], [-0.86, 1.57, -0.06, 0.24, 0.6], [-0.72, 1.6, -0.06, 0.1, 0.4], [-0.59, 1.625, -0.04, 0.25, 0.55], [-0.46, 1.637, 0.06, 0.1, 0.35], [-0.34, 1.629, -0.08, 0.27, 0.55], [-0.22, 1.642, 0.06, 0.1, 0.35], [-0.1, 1.631, 0.08, 0.27, 0.55], [0.02, 1.645, 0.04, 0.1, 0.35], [0.14, 1.631, -0.08, 0.27, 0.55], [0.26, 1.64, 0.08, 0.1, 0.35], [0.38, 1.627, 0.1, 0.25, 0.55], [0.5, 1.635, 0.06, 0.1, 0.4], [0.62, 1.619, 0.1, 0.25, 0.55], [0.74, 1.595, 0.08, 0.1, 0.45], [0.87, 1.568, 0.08, 0.24, 0.6], [1.0, 1.553, 0.05, 0.1, 0.5]] } }),
  hime: S({ sex: 1, n: 280, w: 0.022, len: [0.55, 0.1, 0.5, 0.5, 0.4], cut: tips([0, 1.636], [0.6, 1.633], [0.78, 1.57], [1.1, 1.55], [1.3, 1.3], [2.0, 1.22], [3.2, 1.2]), lift: 0.24, vol: 0.0095, mess: 0.05, jit: 0.02, blunt: 1, kinds: [5, 5, 5, 5, 5, 5], tuck: 0.7, part: 0, pz: 0.06, cl: { top: 26, tw: 0.44, thick: 0.9, e: tips([0, 0.06], [0.7, 0.12], [1, 0.2], [1.5, 0.42], [2.2, 0.44], [3.2, 0.42]), m: tips([0, 0.4], [0.95, 0.44], [1.5, 0.46], [2.2, 0.48], [3.2, 0.48]), c: 0.5, bend: 0.22, mess: 0.12, tuck: 0.35, conv: 0.55, frA: 0.92, n: 84, flick: 0.03, even: 1, fr: [[-1.02, 1.46, -0.03, 0.1, 0.5], [-0.92, 1.5, -0.05, 0.22, 0.6], [-0.82, 1.56, -0.05, 0.14, 0.5], [-0.7, 1.6565, 0.0, 0.1, 0.3], [-0.6, 1.6577000000000002, 0.0, 0.2, 0.45], [-0.5, 1.6565, 0.0, 0.1, 0.3], [-0.4, 1.6577000000000002, 0.0, 0.2, 0.45], [-0.3, 1.6565, 0.0, 0.1, 0.3], [-0.2, 1.6577000000000002, 0.0, 0.2, 0.45], [-0.1, 1.6565, 0.0, 0.1, 0.3], [0.0, 1.6577000000000002, 0.0, 0.2, 0.45], [0.1, 1.6565, 0.0, 0.1, 0.3], [0.2, 1.6577000000000002, 0.0, 0.2, 0.45], [0.3, 1.6565, 0.0, 0.1, 0.3], [0.4, 1.6577000000000002, 0.0, 0.2, 0.45], [0.5, 1.6565, 0.0, 0.1, 0.3], [0.6, 1.6577000000000002, 0.0, 0.2, 0.45], [0.7, 1.6565, 0.0, 0.1, 0.3], [0.82, 1.555, 0.05, 0.14, 0.5], [0.92, 1.495, 0.05, 0.22, 0.6], [1.02, 1.455, 0.03, 0.1, 0.5]] } }),
  long: S({ sex: 1, n: 270, w: 0.032, len: [0.5, 0.105, 0.44, 0.48, 0.36], cut: tips([0, 1.64], [0.3, 1.634], [0.55, 1.6], [0.8, 1.42], [1.2, 1.3], [2.0, 1.24], [3.2, 1.21]), lift: 0.24, vol: 0.0095, mess: 0.16, jit: 0.24, tuck: 0.85, part: 0, pz: 0.1, cl: { top: 26, tw: 0.44, thick: 0.6, e: tips([0, 0.09], [0.6, 0.2], [0.95, 0.38], [1.5, 0.42], [2.2, 0.42], [3.2, 0.4]), m: tips([0, 0.36], [0.95, 0.44], [1.5, 0.46], [2.2, 0.48], [3.2, 0.48]), c: 0.5, bend: 0.32, mess: 0.16, tuck: 0.35, conv: 0.6, frA: 1.0, n: 80, fr: [[-1.02, 1.47, -0.03, 0.1, 0.5], [-0.9, 1.5, -0.05, 0.22, 0.6], [-0.78, 1.55, -0.06, 0.12, 0.5], [-0.64, 1.592, -0.1, 0.26, 0.6], [-0.48, 1.62, -0.06, 0.1, 0.35], [-0.31, 1.628, 0.08, 0.25, 0.5], [-0.14, 1.634, -0.06, 0.1, 0.3], [0.03, 1.623, 0.08, 0.26, 0.5], [0.2, 1.632, 0.05, 0.1, 0.3], [0.37, 1.624, -0.06, 0.25, 0.5], [0.52, 1.614, 0.1, 0.1, 0.35], [0.66, 1.585, 0.1, 0.26, 0.6], [0.8, 1.545, 0.06, 0.12, 0.5], [0.92, 1.495, 0.05, 0.22, 0.6], [1.03, 1.465, 0.03, 0.1, 0.5]] } }),
  longpart: S({ n: 270, w: 0.032, len: [0.5, 0.45, 0.44, 0.46, 0.34], cut: tips([0, 1.45], [0.6, 1.4], [1.0, 1.33], [1.4, 1.27], [2.0, 1.23], [3.2, 1.2]), lift: 0.36, vol: 0.01, part: 0.012, pz: -0.12, mess: 0.1, jit: 0.2, tuck: 0.8, cl: { e: tips([0, 0.42], [0.6, 0.42], [0.95, 0.42], [1.5, 0.42], [2.2, 0.42], [3.2, 0.4]), m: tips([0, 0.44], [0.95, 0.46], [1.5, 0.47], [2.2, 0.48], [3.2, 0.48]), c: 0.5, bend: 0.34, mess: 0.14, tuck: 0.35, conv: 0.6, n: 82, frA: 1.0, fr: [[-1.0, 1.44, -0.05, 0.1, 0.5], [-0.8, 1.47, -0.2, 0.18, 0.6], [-0.58, 1.5, -0.42, 0.12, 0.6], [-0.36, 1.54, -0.6, 0.24, 0.85], [-0.16, 1.572, -0.75, 0.14, 0.85], [0.1, 1.565, 0.78, 0.14, 0.85], [0.3, 1.53, 0.65, 0.26, 0.9], [0.52, 1.495, 0.46, 0.12, 0.6], [0.76, 1.465, 0.24, 0.18, 0.6], [1.0, 1.44, 0.05, 0.1, 0.5]] } }),
  layers: S({ sex: 1, n: 280, w: 0.031, len: [0.3, 0.17, 0.27, 0.3, 0.25], cut: tips([0, 1.56], [0.45, 1.535], [0.9, 1.47], [1.4, 1.4], [2.0, 1.35], [3.2, 1.32]), lift: 0.4, vol: 0.0125, part: -0.018, pz: 0.12, mess: 0.24, jit: 0.34, tuck: 0.75, cl: { wave: 0.003, waves: 66, e: tips([0, 0.17], [0.6, 0.21], [0.95, 0.25], [1.5, 0.26], [2.2, 0.27], [3.2, 0.27]), m: tips([0, 0.2], [0.95, 0.24], [1.5, 0.28], [2.2, 0.3], [3.2, 0.31]), c: 0.25, bend: 0.55, mess: 0.26, tuck: 0.5, conv: 0.72, n: 82, frA: 1.0, fr: [[-1.0, 1.525, -0.05, 0.1, 0.5], [-0.84, 1.55, -0.14, 0.22, 0.7], [-0.66, 1.58, -0.3, 0.1, 0.6], [-0.48, 1.603, -0.4, 0.28, 0.9], [-0.32, 1.622, -0.35, 0.1, 0.5], [-0.16, 1.614, -0.5, 0.3, 0.95], [0, 1.632, 0.3, 0.12, 0.5], [0.14, 1.62, 0.5, 0.3, 0.95], [0.3, 1.628, 0.38, 0.1, 0.5], [0.46, 1.598, 0.42, 0.28, 0.9], [0.64, 1.578, 0.32, 0.1, 0.6], [0.83, 1.548, 0.15, 0.22, 0.7], [1.0, 1.52, 0.05, 0.1, 0.5]] } }),
  waves: S({ sex: 1, n: 290, w: 0.032, len: [0.42, 0.36, 0.38, 0.4, 0.32], cut: tips([0, 1.45], [0.6, 1.42], [1.0, 1.36], [1.5, 1.31], [2.2, 1.28], [3.2, 1.26]), lift: 0.36, soft: 82, vol: 0.0115, part: 0.026, pz: -0.035, mess: 0.09, jit: 0.13, tuck: 0.6, cl: { wave: 0.0065, waves: 78, e: tips([0, 0.34], [0.6, 0.34], [0.95, 0.34], [1.5, 0.35], [2.2, 0.36], [3.2, 0.34]), m: tips([0, 0.36], [0.95, 0.38], [1.5, 0.4], [2.2, 0.4], [3.2, 0.4]), c: 0.42, bend: 0.4, mess: 0.14, tuck: 0.35, conv: 0.62, n: 80, frA: 1.0, fr: [[-1.0, 1.46, -0.05, 0.1, 0.5], [-0.8, 1.49, -0.18, 0.2, 0.65], [-0.6, 1.52, -0.36, 0.12, 0.6], [-0.4, 1.55, -0.55, 0.26, 0.9], [-0.2, 1.585, -0.7, 0.14, 0.8], [-0.02, 1.6, -0.75, 0.3, 1], [0.24, 1.575, 0.72, 0.26, 1], [0.44, 1.54, 0.55, 0.12, 0.65], [0.64, 1.51, 0.42, 0.2, 0.75], [0.84, 1.48, 0.2, 0.12, 0.6], [1.02, 1.45, 0.05, 0.1, 0.5]] } }),
  pixie: S({ sex: 1, n: 260, w: 0.027, len: [0.075, 0.088, 0.045, 0.05, 0.03], cut: tips([0, 1.622], [0.6, 1.612], [1.0, 1.606], [1.4, 1.606], [1.8, 1.6], [2.3, 1.57], [3.2, 1.55]), lift: 0.38, vol: 0.0115, part: -0.035, pz: 0.5, mess: 0.3, jit: 0.24, cl: { top: 24, e: tips([0, 0.085], [0.6, 0.09], [0.95, 0.075], [1.5, 0.05], [2.2, 0.05], [3.2, 0.06]), m: tips([0, 0.1], [0.95, 0.09], [1.5, 0.075], [2.2, 0.075], [3.2, 0.08]), c: 0.085, bend: 0.55, mess: 0.42, n: 66, side: 0.32, frA: 1.0, fr: [[-0.92, 1.59, -0.05, 0.08, 0.4], [-0.76, 1.612, 0.05, 0.22, 0.6], [-0.6, 1.634, 0.2, 0.1, 0.45], [-0.45, 1.646, 0.35, 0.26, 0.7], [-0.31, 1.655, 0.4, 0.1, 0.4], [-0.17, 1.64, 0.45, 0.28, 0.75], [-0.03, 1.656, 0.4, 0.1, 0.4], [0.11, 1.636, 0.45, 0.28, 0.75], [0.25, 1.65, 0.35, 0.1, 0.4], [0.39, 1.63, 0.4, 0.26, 0.7], [0.54, 1.638, 0.3, 0.1, 0.45], [0.7, 1.612, 0.24, 0.22, 0.6], [0.88, 1.592, 0.1, 0.08, 0.4]] } }),
  pony: S({ len: [0.1, 0.085, 0.1, 0.1, 0.1], cut: tips([0, 1.641], [0.25, 1.638], [0.5, 1.622], [0.75, 1.595], [3.2, 1.55]), tie: [[0, 1.688, -0.106, 0.32]], part: 0, pz: 0.3, mess: 0.14, vol: 0.006, w: 0.024, cl: { e: tips([0, 0.09], [0.8, 0.14], [3.2, 0.12]), m: tips([0, 0.12], [3.2, 0.12]), c: 0.12, bend: 0.45, mess: 0.2, tuck: 0.3, flick: 0.3, frA: 1.0, fr: [[-1.02, 1.545, -0.02, 0.06, 0.5], [-0.88, 1.57, -0.08, 0.16, 0.6], [-0.7, 1.606, -0.15, 0.08, 0.5], [-0.52, 1.622, -0.12, 0.24, 0.7], [-0.36, 1.636, 0.06, 0.1, 0.4], [-0.21, 1.621, -0.14, 0.26, 0.7], [-0.06, 1.638, 0.1, 0.1, 0.4], [0.09, 1.622, 0.18, 0.26, 0.7], [0.24, 1.634, 0.1, 0.1, 0.4], [0.4, 1.618, 0.2, 0.24, 0.65], [0.56, 1.628, 0.12, 0.1, 0.45], [0.72, 1.6, 0.16, 0.18, 0.6], [0.88, 1.566, 0.08, 0.12, 0.6], [1.02, 1.54, 0.02, 0.06, 0.5]] } }),
  twin: S({ sex: 1, len: [0.1, 0.09, 0.1, 0.1, 0.1], cut: tips([0, 1.638], [0.35, 1.634], [0.55, 1.615], [0.8, 1.58], [3.2, 1.55]), tie: [[-0.079, 1.664, -0.05, 0.33], [0.079, 1.664, -0.05, 0.33]], part: 0, pz: 0.3, mess: 0.14, vol: 0.006, w: 0.024, wave: 0.004, cl: { e: tips([0, 0.09], [0.8, 0.14], [3.2, 0.12]), m: tips([0, 0.12], [3.2, 0.12]), c: 0.12, bend: 0.45, mess: 0.2, tuck: 0.3, flick: 0.3, frA: 1.0, fr: [[-1.02, 1.545, -0.02, 0.06, 0.5], [-0.88, 1.57, -0.08, 0.16, 0.6], [-0.7, 1.606, -0.15, 0.08, 0.5], [-0.52, 1.622, -0.12, 0.24, 0.7], [-0.36, 1.636, 0.06, 0.1, 0.4], [-0.21, 1.621, -0.14, 0.26, 0.7], [-0.06, 1.638, 0.1, 0.1, 0.4], [0.09, 1.622, 0.18, 0.26, 0.7], [0.24, 1.634, 0.1, 0.1, 0.4], [0.4, 1.618, 0.2, 0.24, 0.65], [0.56, 1.628, 0.12, 0.1, 0.45], [0.72, 1.6, 0.16, 0.18, 0.6], [0.88, 1.566, 0.08, 0.12, 0.6], [1.02, 1.54, 0.02, 0.06, 0.5]] } }),
  buns: S({ sex: 1, len: [0.1, 0.09, 0.1, 0.1, 0.1], cut: tips([0, 1.638], [0.35, 1.634], [0.55, 1.615], [0.8, 1.58], [3.2, 1.55]), bun: [[-0.06, 1.716, -0.04, 0.034], [0.06, 1.716, -0.04, 0.034]], part: 0, pz: 0.3, mess: 0.14, vol: 0.006, w: 0.024, cl: { e: tips([0, 0.09], [0.8, 0.14], [3.2, 0.12]), m: tips([0, 0.12], [3.2, 0.12]), c: 0.12, bend: 0.45, mess: 0.2, tuck: 0.3, flick: 0.3, frA: 1.0, fr: [[-1.02, 1.545, -0.02, 0.06, 0.5], [-0.88, 1.57, -0.08, 0.16, 0.6], [-0.7, 1.606, -0.15, 0.08, 0.5], [-0.52, 1.622, -0.12, 0.24, 0.7], [-0.36, 1.636, 0.06, 0.1, 0.4], [-0.21, 1.621, -0.14, 0.26, 0.7], [-0.06, 1.638, 0.1, 0.1, 0.4], [0.09, 1.622, 0.18, 0.26, 0.7], [0.24, 1.634, 0.1, 0.1, 0.4], [0.4, 1.618, 0.2, 0.24, 0.65], [0.56, 1.628, 0.12, 0.1, 0.45], [0.72, 1.6, 0.16, 0.18, 0.6], [0.88, 1.566, 0.08, 0.12, 0.6], [1.02, 1.54, 0.02, 0.06, 0.5]] } }),
  bun: S({ sex: 1, bun: [[0, 1.69, -0.108, 0.038]], vol: 0.006, w: 0.024, part: 0, pz: 0, mess: 0.1, cl: { e: tips([0, 0.09], [0.8, 0.14], [3.2, 0.12]), m: tips([0, 0.12], [3.2, 0.12]), c: 0.12, bend: 0.45, mess: 0.2, tuck: 0.3, flick: 0.3, frA: 0.9, fk: 1, fw: 0.004, fwd: 0.0058, fr: [[-0.99, 1.545, -0.04, 0.03, 0.4], [-0.86, 1.59, -0.1, 0.05, 0.4], [0.84, 1.575, 0.1, 0.04, 0.4], [0.98, 1.56, 0.05, 0.03, 0.4]] } }),
};
// the same cuts on hair that is not straight. wave, waves: how far it swings and how often, waveR: how little
// one clump keeps to the next, waveT: from which height down; curl, turns: clumps that wind
const grown = (id, o, cl) => { const H = HAIR[id]; return { ...H, ...o, cl: { ...H.cl, ...cl } }; };
Object.assign(HAIR, {
  mopwave: grown('mop', { mess: 0.4 }, { wave: 0.0055, waves: 125, waveR: 7, waveT: [1.738, 1.69], flick: 0.5 }),
  mopcurl: grown('mop', { soft: 50, vol: 0.011 }, { curl: 0.0062, turns: 150, mess: 0.45, conv: 0.5 }),
  wolfwave: grown('wolf', {}, { wave: 0.006, waves: 105, waveR: 5, waveT: [1.72, 1.64], flick: 0.55 }),
  shagwave: grown('shag', {}, { wave: 0.0068, waves: 92, waveR: 3.6, waveT: [1.71, 1.62] }),
  longwave: grown('long', {}, { wave: 0.0078, waves: 66, waveR: 1.7, waveT: [1.66, 1.54] }),
  bobwave: grown('bob', {}, { wave: 0.0065, waves: 96, waveR: 2.6, waveT: [1.7, 1.61] }),
  curly: grown('layers', { soft: 60, vol: 0.011 }, { wave: 0, curl: 0.0076, turns: 128, conv: 0.5, mess: 0.4 }),
  coils: grown('mop', { len: [0.05, 0.05, 0.03, 0.04, 0.03], soft: 24, vol: 0.008 }, { curl: 0.0046, turns: 260, mess: 0.6, conv: 0.35, e: tips([0, 0.045], [0.95, 0.04], [1.5, 0.03], [2.2, 0.035], [3.2, 0.03]), m: tips([0, 0.05], [3.2, 0.045]), c: 0.05, fr: null, n: 150 }),
});
// the cuts of the hair salons (salon.js): only the player wears them, the people in the streets keep to
// the ones above. They may say more about themselves:
// shave, cut: a function of the angle, cutS: with its sign (one side longer) · back: combed backwards
// 0..1, slick: laid flat at the sides, pomp: metres of height above the forehead · strip: hair only
// this far beside the middle, up: how far it stands, crest(t): its length from the forehead (0) to the
// neck (1) · spikes: [angle over the head, to the side, length, thickness] · half: tied only above this
// height · skin: [from, to] faded to the skin between these heights, ropes: { t: 1 twisted, 2 plaited, 3 matted, r, n } · rows: cornrows · tails: long thin locks
// from under the rest { n, a: [from, to], y: [from, to], len, w } · plait: the tail is one thick plait
export const MORE = {};
// the middle of the skull that directions are taken from
const C0 = [0, 1.64, -0.012];

// the skull as a distance in every direction: half a turn, both sides are alike
const NA = 24, NE = 32, E0 = -1.25, E1 = PI / 2;
function skullMap(sex, ears) {
  const T = new Float32Array((NA + 1) * (NE + 1)), q0 = skullPoint(sex, PI / 2, crownOf(sex) - 0.0042), top = q0[1] + 0.0006, r1 = abs(q0[0]), dome = (d) => top + 0.004 * (1 - min(1, d / r1) ** 2);
  for (let i = 0; i <= NA; i++) {
    const az = (i / NA) * PI;
    for (let k = 0; k <= NE; k++) {
      const el = lerp(E0, E1, k / NE); let lo = 1.42, hi = top, r = 0;
      if (k === NE) { T[i * (NE + 1) + k] = dome(0) - C0[1]; continue; }
      for (let q = 0; q < 14; q++) {
        const m = (lo + hi) / 2; let a = az, p;
        if (el > 0.8) { let u = 0, v = PI; for (let z = 0; z < 11; z++) { a = (u + v) / 2; p = skullPoint(sex, a, m); if (atan2(abs(p[0]), p[2] - C0[2]) < az) u = a; else v = a; } } else for (let z = 0; z < 4; z++) { p = skullPoint(sex, a, m); a = min(PI, max(0, a + az - atan2(abs(p[0]), p[2] - C0[2]))); }
        const d = hypot(p[0], p[2] - C0[2]); r = hypot(d, p[1] - C0[1]);
        if (p[1] - C0[1] > Math.tan(el) * d) hi = m; else lo = m;
      }
      const dt = (top - C0[1]) / Math.tan(el); if (el > 0.8 && hypot(sin(az) * dt, C0[2] + cos(az) * dt - q0[2]) < r1 + 0.0006) r = (dome(dt) - C0[1]) / sin(el);
      const y = C0[1] + sin(el) * r;
      T[i * (NE + 1) + k] = r + ears * exp(-(((az - 1.72) / 0.36) ** 2) - ((y - 1.605) / 0.042) ** 2);
    }
  }
  return (D) => {
    const u = (abs(atan2(D[0], D[2])) / PI) * NA, v = max(0, min(NE - 1e-4, ((Math.asin(max(-1, min(1, D[1]))) - E0) / (E1 - E0)) * NE)), i = min(NA - 1, floor(u)), k = floor(v), fu = u - i, fv = v - k, n = NE + 1;
    return lerp(lerp(T[i * n + k], T[(i + 1) * n + k], fu), lerp(T[i * n + k + 1], T[(i + 1) * n + k + 1], fu), fv);
  };
}
// A head with a shape of its own under hair made for the usual one: above the hairline it goes no
// farther out than that one does, or skin would come through at the crown.
const USUAL = [];
// far: what stands out further than this is an ear
export function underHair(sex, pos, far = 0.01) {
  const R = USUAL[sex] || (USUAL[sex] = skullMap(sex, 0));
  for (let i = 0; i < pos.length; i += 3) {
    const y = pos[i + 1]; if (y < 1.6) continue; const x = pos[i], z = pos[i + 2] - C0[2], l = LINE(atan2(abs(x), z)), k = sstep(l + 0.002, l + 0.014, y); if (k <= 0) continue;
    const r = hypot(x, y - C0[1], z), m = R([x / r, (y - C0[1]) / r, z / r]) - 0.0008; if (r > m && r < m + far) { const q = lerp(1, m / r, k); pos[i] = x * q; pos[i + 1] = C0[1] + (y - C0[1]) * q; pos[i + 2] = C0[2] + z * q; }
  }
}
// how far the skin of one very head is from the middle in every direction, so that short hair lies on it
const MA = 64, ME = 40;
export function skullOf(m) {
  const T = new Float32Array((MA + 1) * (ME + 1)).fill(1), P = m.pos, I = m.idx, u = [0, 0, 0], v = [0, 0, 0], w = [0, 0, 0], ang = (p) => atan2(p[0], p[2]);
  for (let t = 0; t < I.length; t += 3) {
    if (m.part[I[t]] !== ZONE.head) continue; for (const [q, k] of [[u, 0], [v, 1], [w, 2]]) { const i = I[t + k] * 3; q[0] = P[i] - C0[0]; q[1] = P[i + 1] - C0[1]; q[2] = P[i + 2] - C0[2]; }
    if (max(u[1], v[1], w[1]) < -0.1) continue; const E1a = sub(v, u), E2 = sub(w, u);
    // the cells its directions lie in
    let e0 = 9, e1 = -9, a0 = 9, a1 = -9; const r0 = ang(u); for (const q of [u, v, w]) { const e = atan2(q[1], hypot(q[0], q[2])); e0 = min(e0, e); e1 = max(e1, e); let a = ang(q); if (a - r0 > PI) a -= TAU; if (r0 - a > PI) a += TAU; a0 = min(a0, a); a1 = max(a1, a); } if (e1 > 1.25) { a0 = -PI; a1 = PI; e1 = PI / 2; }
    for (let k = max(0, floor((e0 - E0) / (E1 - E0) * ME)); k <= min(ME, floor((e1 - E0) / (E1 - E0) * ME) + 1); k++) for (let i = floor((a0 + PI) / TAU * MA); i <= floor((a1 + PI) / TAU * MA) + 1; i++) {
      const el = lerp(E0, E1, k / ME), az = -PI + (i / MA) * TAU, D = [sin(az) * cos(el), sin(el), cos(az) * cos(el)], h1 = cross(D, E2), d = dot(E1a, h1); if (abs(d) < 1e-12) continue; const f = 1 / d, s = scl(u, -1), b = f * dot(s, h1); if (b < -1e-4 || b > 1.0001) continue; const q = cross(s, E1a), c = f * dot(D, q); if (c < -1e-4 || b + c > 1.0001) continue; const r = f * dot(E2, q); if (r < 0.03) continue;
      const x = ((i % MA) + MA) % MA; for (const j of x ? [x] : [0, MA]) { const o = j * (ME + 1) + k; if (r < T[o]) T[o] = r; }
    }
  }
  return (D) => { const a = (atan2(D[0], D[2]) + PI) / TAU * MA, b = max(0, min(ME - 1e-4, (Math.asin(max(-1, min(1, D[1]))) - E0) / (E1 - E0) * ME)), i = min(MA - 1, floor(a)), k = floor(b), n = ME + 1, x = a - i, y = b - k; return lerp(lerp(T[i * n + k], T[(i + 1) * n + k], x), lerp(T[i * n + k + 1], T[(i + 1) * n + k + 1], x), y); };
}
// Which bone carries a point: the skull at the root, then the hanging hair of its side (rig.js:
// hairF fringe, hairL, hairR, hairB and the lower halves of the last three). free: 0 root .. 1 tip
const HEAD = [['head', 1]], HB = (a, y, free, fringe) => {
  const A = abs(a), side = a < 0 ? 'hairL' : 'hairR';
  if (fringe) { const f = 0.9 * free ** 1.7; return [['head', 1 - f], ['hairF', f]]; }
  const hang = sstep(1.645, 1.45, y), f = clamp01(0.75 * free ** 1.7 * sstep(1.74, 1.6, y) + 0.95 * hang * free), g = sstep(1.52, 1.36, y), b = sstep(1.75, 2.35, A), w = [['head', 1 - f]];
  if (b < 0.999) w.push([side, f * (1 - b) * (1 - g)], [side + '2', f * (1 - b) * g]);
  if (b > 0.001) w.push(['hairB', f * b * (1 - g)], ['hairB2', f * b * g]);
  return w.sort((p, q) => q[1] - p[1]).slice(0, 4);
};
// the picture (paintHair): a quarter of short hair on the skin, then six kinds of lock
export const HAIR_CARD = (k) => [0.25 + k * 0.125, 0.125];

// The outline hair keeps to from the front, as half a width by height: fullest at the temples, in again below the
// ears to the neck. Without it hair hangs down from its widest place like a bell. MID: up to the shoulders, FAR: longer
const MID = tips([1.38, 0.058], [1.46, 0.052], [1.5, 0.052], [1.54, 0.0555], [1.56, 0.059], [1.58, 0.0645], [1.6, 0.0705], [1.62, 0.0755], [1.64, 0.0795], [1.66, 0.0795], [1.7, 0.073]);
const FAR = tips([1.3, 0.095], [1.4, 0.084], [1.46, 0.073], [1.5, 0.0665], [1.54, 0.063], [1.57, 0.065], [1.6, 0.071], [1.62, 0.0755], [1.64, 0.0785], [1.66, 0.078], [1.7, 0.071]);
// a cut that only says where the scissors stopped gets the lengths of its clumps from there, and a fringe
// that falls the way the cut does: from the parting to both sides, or to the side it is combed to
function clumpsOf(o) {
  if (o.cl || !o.n || o.n < 60 || !o.cut || o.strip || o.ropes || o.tie || o.bun || o.puff || o.thin || o.half || o.blunt) return o.cl;
  const cut = o.cutS || o.cut, L = o.len, mid = 0.5 * (o.jit || 0.16), zone = tips([0, L[1]], [0.7, max(L[1] * 0.9, L[2])], [1.4, L[2]], [2.1, L[3]], [2.9, L[4]], [3.2, L[4]]);
  // from a height on the skull to the cut, along the head, and a little for the bow a lock makes
  const e = (a) => max(0.012, min(zone(a) * 1.05, (LINE(a) - cut(a)) * 1.06 + 0.016)), m = (a) => max(0.014, min(L[0] * 1.05, (1.722 - max(cut(a), 1.4)) * 1.05 + 0.03)), c = L[0], short = L[0] < 0.06, fr = [], n = short ? 13 : 10, p0 = Math.asin(max(-0.9, min(0.9, (o.part ?? 0) / 0.075)));
  // combed back or set to one side: nothing falls over the forehead, the lengths are the ones of the hair itself
  if (o.back || o.hold) { const lens = (a) => zone(a); return (o.cl = { e: lens, m: () => L[0], c: L[0], fr: null, jit: 0.16 + mid, bend: o.slick ? 0.16 : 0.3, mess: min(0.4, (o.mess ?? 0.1) * 0.8 + 0.04), flick: 0, tuck: 0.35, side: 0.5, k: 4, n: 92, r: 0.0105, wd: 0.0098, conv: 0.62, under: 130, fly: o.slick ? 6 : 14 }); }
  for (let i = 0; i < n; i++) {
    const a = lerp(-0.84, 0.84, (i + 0.5) / n) + 0.05 * (h(i * 3.1) - 0.5), row = i % 2, side = a < p0 ? -1 : 1, way = o.part !== undefined ? side * lerp(0.62, 0.3, sstep(0.1, 0.8, abs(a - p0))) : (o.sw || 0) * 0.6 + 0.5 * (h(i * 1.7 + 2) - 0.5) + 0.2 * a;
    fr.push([a, (e(a) + 0.008) * (row ? 1.12 : 0.9) * (0.9 + 0.25 * h(i * 2.3)) * (o.part !== undefined ? 1.12 : 1), way, row ? 0.26 : 0.09, (row ? 0.75 : 0.4) * (short ? 0.7 : 1)]);
  }
  return (o.cl = { e, m, c, fr, jit: 0.2 + mid, bend: short ? 0.3 : 0.5, mess: min(0.55, (o.mess ?? 0.3) * 0.75 + 0.06), flick: o.out || o.wave ? 0.45 : 0.3, tuck: 0.35, side: 0.4, k: short ? 3 : 4, n: short ? 130 : o.curl ? 96 : 78, r: short ? 0.0075 : 0.011, wd: short ? 0.0075 : 0.0105, under: short ? 90 : 120, fly: short ? 6 : 18, ...(o.curl ? { curl: o.curl * 0.95, turns: 95 * Math.sqrt(0.0062 / o.curl), conv: 0.6 } : {}) });
}
// q: 1 close up, 0.5 near by, 0 far away; flat: pressed down by a hat
// dyed: { skull } every point also knows its lock and how far down it is (hx, locks), for salon.js; the
// short hair lies on the skin of this very head (skullOf)
export function buildHair(style, sex, q, flat, dyed) {
  const o = HAIR[style] || MORE[style], CL = clumpsOf(o), M = new Mesher(), dn = q === 1 ? 1.5 : q ? 0.46 : 0.17, wk = q === 1 ? 0.8 : q ? 1.45 : 2.35, t0 = [], tied = o.tie || o.bun, puff = flat ? 0 : o.puff || 0, phys = q >= 0.75, lay0 = puff || o.ropes || o.strip ? 1 : o.curl ? 0.8 : o.pomp ? 0.75 : 0.55, vol = o.vol * (flat ? 0.3 : lay0), lift0 = o.lift * (flat ? 0.2 : lay0 < 0.6 ? 0.7 : 1);
  const ears = tied || !o.cut || o.cut(1.6) > 1.6 ? 0 : 0.0105, R0 = skullMap(sex, ears);
  // hair has a rounder crown than the skull below it: from the hairline up it is filled a little
  const full = !CL || flat || puff || o.curl ? 0 : (o.len && o.len[0] < 0.06) ? 0.3 : CL.full ?? (tied ? 0.45 : o.back || o.hold ? 0.55 : 1), bare = o.shave ? (typeof o.shave === 'function' ? o.shave : () => o.shave) : () => 0;
  const fill = (D, k) => { if (!full) return 0; const e = 1 / sqrt((D[0] / 0.0755) ** 2 + (D[1] / (CL.tall ?? 0.0895)) ** 2 + (D[2] / 0.1045) ** 2) - k; if (e <= 0 || D[1] < -0.2) return 0; const z = atan2(D[0], D[2]); return e * full * sstep(0, 0.042, C0[1] + D[1] * k - max(LINE(z), bare(z))); };
  const rad = puff ? (o.shape && !flat ? (D) => o.shape(D, R0(D), puff) : (D) => R0(D) + puff * sstep(-0.35, 0.25, D[1])) : full ? (D) => { const k = R0(D); return k + fill(D, k); } : R0;
  const at = (D, off = 0) => add(C0, scl(D, rad(D) + off)), dirOf = (az, el) => [sin(az) * cos(el), sin(el), cos(az) * cos(el)], azOf = (p) => atan2(p[0], p[2] - C0[2]);
  const nrm = (p) => { const y = max(p[1], 1.6); return norm([p[0], lerp(0.008, (y - 1.63) * 0.9, sstep(1.625, 1.66, y)), p[2] - C0[2]]); };
  const part = (y) => (y > 1.672 ? ZONE.trim : ZONE.extra);
  // keep a point off the skull, the neck and the shoulders; a: which side of the shoulder it falls
  const push = (p, off, a) => {
    if (p[1] > 1.52) { const d = sub(p, C0), r = hypot(...d), D = scl(d, 1 / r), R = rad(D) + off; if (r < R) p = add(C0, scl(D, R)); }
    if (p[1] < 1.56) {
      TORSO[sex](p[1], t0); const s = sstep(1.56, 1.5, p[1]), e = 0.012 + off * 0.6 + 0.012 * sstep(1.46, 1.4, p[1]), rx = t0[1] + e, k = clamp01(1 - (p[0] / rx) ** 2);
      if (k > 0) { const front = abs(a) < 1.45, zf = t0[4] + (t0[2] + e) * sqrt(k), zb = t0[4] - (t0[3] + e) * sqrt(k); if (front && p[2] < zf && p[2] > zb) p = [p[0], p[1], lerp(p[2], zf, s)]; else if (!front && p[2] > zb && p[2] < zf) p = [p[0], p[1], lerp(p[2], zb, s)]; }
    }
    return p;
  };
  // ---- which lock a point belongs to and how far down it is, for more than one colour (salon.js)
  const keep = !!dyed, LK = []; let lk = 0; const lock = (o) => { if (keep) lk = LK.push(o) - 1; }, hx = (s, L) => (keep ? [lk, s * L, s] : null);
  // ---- what moves by itself (strands.js): every clump says along which line it hangs (own: it gets a chain
  // of its own, the others go with the nearest one); bend: how soon its weight bends it, drag: how the air takes it
  const LN = [], chain = (P, own = 1, { bend = 0.05, drag = 0.15 } = {}) => (phys ? LN.push({ P, own, bend: bend * (o.hold || o.slick ? 2.2 : o.curl ? 1.5 : 1), drag }) - 1 : -1);
  const HW = phys ? () => HEAD : HB;
  // ---- a card along a line of points
  let nC = 0;
  const card = (P, W, w, { kind = 0, light = 1, root = 0.62, roll = 0, out, tip = 1, rise = 0.12, free = 1, chn = -1, arc = 0 } = {}) => {
    const r1 = h(++nC * 1.31 + style.length), gl = chn >= 0 ? [0] : null, ns = P.length - 1, cs = q === 1 ? 2 : 1, [u0, uw] = HAIR_CARD(kind), fl = r1 > 0.5, I = []; let len = 0; for (let i = 1; i <= ns; i++) { len += hypot(...sub(P[i], P[i - 1])); if (gl) gl.push(len); } const pf = h(nC * 2.17 + 0.6);
    const F = P.map((p, i) => { const T = norm(sub(P[min(ns, i + 1)], P[max(0, i - 1)])), n0 = out ? out(p, i / ns) : nrm(p), B = norm(cross(T, n0)), n1 = cross(B, T), c = cos(roll), g = sin(roll); return [add(scl(B, c), scl(n1, g)), add(scl(n1, c), scl(B, -g)), n0]; });
    M.grid(ns, cs, (i, j) => {
      const s = i / ns, u = (j / cs) * 2 - 1, wd = W * lerp(0.55, 1, sstep(0, 0.3, s)) * lerp(1, tip, sstep(0.6, 1, s)), p = add(P[i], add(scl(F[i][0], u * wd), scl(F[i][1], -rise * wd * u * u)));
      I.push(p);
      return { p, n: norm(add(scl(F[i][2], 0.8), add(scl(F[i][1], 0.35), scl(F[i][0], u * 0.35)))), uv: [u0 + uw * (0.03 + 0.94 * (fl ? 1 - j / cs : j / cs)), 0.004 + 0.992 * s], w: w(p, s), part: part(p[1]), ao: light * lerp(root, 1, sstep(0, 0.4, s)) * (0.93 + 0.12 * r1), lo: 1 + (free ? loose(len * s * free, pf) : 0), hx: hx(s, len), gd: gl && [chn, gl[i] + arc] };
    }, { refRow: (i) => sub(P[i], scl(F[i][1], 0.05)) });
  };
  const resample = (L, ns) => {
    const A = [0]; for (let i = 1; i < L.length; i++) A.push(A[i - 1] + hypot(...sub(L[i], L[i - 1])));
    const O = [], T = A[A.length - 1]; let k = 0;
    for (let i = 0; i <= ns; i++) { const d = (T * i) / ns; while (k < L.length - 2 && A[k + 1] < d) k++; const g = A[k + 1] - A[k]; O.push(mix(L[k], L[k + 1], g > 1e-9 ? clamp01((d - A[k]) / g) : 0)); }
    return O;
  };
  // ---- which way the hair is combed at a direction from the middle of the skull
  const W = norm([(o.wx ?? 0.012), 0.075, -0.05]), tang = (v, n) => { const t = sub(v, scl(n, dot(v, n))), l = hypot(...t); return l > 1e-5 ? scl(t, 1 / l) : [0, 0, 0]; };
  const comb = (D, g) => {
    let c = o.part === undefined ? norm(tang(scl(W, -1), D)) : mix([g.sd, -0.05, o.pz], [g.sd * 0.12, -1, -0.5], sstep(0.1, -0.45, D[2]));
    if (o.back && !g.bang) c = mix(c, [D[0] * 0.22 + (o.sw || 0) * 0.5 * g.f, 0.12 * g.f - 1.1 * sstep(0.15, -0.55, D[2]), -1], o.back);
    if (g.bang) c = [(o.sw || 0) * 0.6 + g.out, -1, 0.2];
    else if (o.sw && g.f) c = add(c, [o.sw * g.f * 1.2, 0, 0.3 * g.f]);
    c = add(c, scl(cross(D, tang(c, D)), g.r)); return tang(c, D);
  };
  // ---- one lock, grown from the scalp
  const cutAt = o.cutS || o.cut;
  const grow = (az, el, seed, { len, lift = lift0, wide = 1, kind, lay, bang = 0, light, tip = 1, cutBy = 0, ns, mess = o.mess, dn: fall = bang, rope, tail = 0, up = o.up || 0 } = {}) => {
    const r1 = h(seed), r2 = h(seed + 0.37), r3 = h(seed + 0.71), r4 = h(seed + 0.93), D0 = dirOf(az, el), nearW = o.up || o.part !== undefined || flat || bang ? 0 : sstep(0.5, 0.1, Math.acos(clamp01(dot(D0, W)))), p0 = at(D0, 0.0008 + nearW * vol * 0.2), y0 = p0[1], hi = clamp01((y0 - 1.59) / 0.135), f = sstep(1.15, 0.5, abs(az)) * sstep(1.66, 1.7, y0) * sstep(-0.02, 0.04, p0[2]);
    const g = { sd: p0[0] + (h(seed + 0.51) - 0.5) * 0.004 > (o.part ?? 0) ? 1 : -1, f, r: (r2 - 0.5) * 2 * mess, bang: fall, out: bang && !o.blunt ? 0.75 * az * abs(az) : 0 }, L = len * (1 - o.jit * r1); let pile = (lay ?? hi) * vol * (len > 0.2 ? 0.85 + 0.25 * r3 : 0.75 + 0.5 * r3) + 0.0018 + 0.0012 * r4;
    if (o.pomp && !flat) pile += o.pomp * sstep(1.68, 1.715, y0) * sstep(-0.07, 0.05, p0[2]) * (0.8 + 0.3 * r3);
    lock({ a: az, x: p0[0], y: y0, z: p0[2], r: r1, q: r3, lay: lay ?? hi, sd: g.sd, tail, bang: bang || fall });
    const roof = up || flat || puff || o.pomp ? 0 : 0.003 + pile * (0.95 + 0.45 * r2) + 0.004 * sstep(0.85, 0.97, r4), fl = (o.flick || 0) * (r3 < 0.62 ? 0.35 + r4 : 0.1), fy = (r2 - 0.42) * 1.1;
    const ds = 0.007, N = max(3, round(L / ds)), c0 = comb(D0, g), P = [p0], rt = bang ? 0.35 * lift : lift * lerp(0.12, 1, sstep(-0.35, 0.2, el)) * lerp(0.35, 1, hi) * lerp(0.12, 1, sstep(0.15, 0.75, Math.acos(clamp01(dot(D0, W))))) * (o.back ? lerp(0.3, 1, sstep(-0.05, 0.05, p0[2])) : 1);
    let d = norm(add(scl(D0, rt), scl(c0, 1 - rt))), p = p0; const jy = ((r1 - 0.3) * o.jit * 0.12 + (o.ragged || 0) * (h(seed * 1.9 + 5) - 0.45)) * min(1, len / 0.08) + cutBy;
    for (let i = 1; i <= N; i++) {
      const D = norm(sub(p, C0)), on = p[1] > 1.6, s = i / N, down = sstep(1.7, 1.655, p[1]) * (o.hold ? 1 - o.hold * sstep(1.64, 1.67, p[1]) : 1) * (o.slick && !fall ? 1 - o.slick * sstep(-0.085, -0.035, p[2]) * sstep(1.6, 1.63, p[1]) : 1) * (1 - up);
      let want = on ? comb(D, g) : [0, 0, 0];
      want = norm(add(scl(want, 1 - 0.85 * down), [0, -(0.12 * (1 - up) + 0.95 * down), 0])); if (up) want = norm(mix(want, [D0[0] * 0.3 + (r2 - 0.5) * 0.35 * mess, D0[1] + (o.lean ? 0.05 : 0), D0[2] + (o.lean || 0) + (r3 - 0.5) * 0.4 * mess], up));
      // long hair hangs towards the neck, not straight down like a curtain
      if (len > 0.16 && !puff && p[1] < 1.62) want = add(want, [-Math.sign(p[0]) * (o.tuck || 0.34) * sstep(0.055, 0.085, abs(p[0])) * sstep(1.62, 1.56, p[1]) * sstep(1.46, 1.52, p[1]), 0, 0]);
      if (o.slick && p[1] < 1.655 && p[2] < 0) want = add(want, [-p[0] * 5, 0, 0.62 * sstep(1.655, 1.61, p[1]) * sstep(-0.02, -0.08, p[2])]);
      if (fl && s > 0.5 && !fall) want = add(want, add(scl(nrm(p), fl * (s - 0.5) * 5.2), add([0, fl * (s - 0.5) * 2.4, 0], scl(cross(nrm(p), [0, 1, 0]), fy * fl * (s - 0.5) * 3))));
      if (o.out && s > 0.62) want = add(want, scl(nrm(p), o.out * (s - 0.62) * 3.2 * (0.6 + 0.8 * r4)));
      d = norm(add(d, scl(want, min(1.5, o.soft * ds * (0.6 + s)))));
      let e = push(add(p, scl(d, ds)), 0.0014 + pile * sstep(0, 0.3 - 0.2 * nearW, s), az);
      // no lock stands off the head like a handle: what is far above the pile is drawn back to it
      if (roof && e[1] > 1.63) { const v = sub(e, C0), r = hypot(...v), top = rad(scl(v, 1 / r)) + roof; if (r > top) e = add(C0, scl(v, lerp(r, top, 0.7) / r)); }
      const l = hypot(...sub(e, p)); if (l > ds * 1.6) e = add(p, scl(sub(e, p), (ds * 1.6) / l));
      d = norm(sub(e, p)); p = e; P.push(p);
      if (cutAt && !tail && i > 2 && p[1] < cutAt(azOf(p)) + jy) break;
    }
    const line = phys ? P.slice() : null;
    if (o.wave || o.curl) { // locks that swing to and fro, or wind
      const A = o.curl || o.wave, T = o.curl ? o.turns * TAU / 6.28 : 34, ph = o.curl ? r1 * TAU : az * 2.2 + r2 * 1.1; let l = 0;
      for (let i = 1; i < P.length; i++) { l += hypot(...sub(P[i], P[i - 1])); const n = nrm(P[i]), b = norm(cross(n, sub(P[i], P[i - 1]))), k = A * sstep(0.01, o.curl ? 0.035 : 0.14, l), w = l * T * (o.curl ? 1.9 : 1) + ph; P[i] = add(P[i], add(scl(b, k * cos(w)), scl(n, k * (o.curl ? 0.55 : 0.35) * (1 + sin(w))))); }
    }
    if (rope) { ropeOf(P, rope, (x, s) => HW(az, x[1], s, false), r1, chain(line, 1, { bend: 0.06, drag: 0.07 })); return; }
    const fr = bang || (f > 0.5 && len < 0.14), n1 = ns || max(3, min(q === 1 ? (o.curl ? 14 : len > 0.2 ? 19 : 12) : q ? 7 : 4, round(len / (q === 1 ? (o.curl ? 0.007 : 0.0125) : q ? 0.024 : 0.05))));
    card(resample(P, n1), (o.w / 2) * wk * wide * (0.8 + 0.4 * r2), (x, s) => HW(az, x[1], s, fr && x[1] > 1.59), { chn: chain(line, wide > 0.6, { bend: up ? 0.16 : puff ? 0.14 : 0.05 }), kind: kind ?? o.kinds[floor(r3 * 5.999)], light: (light ?? lerp(0.7, 1, sstep(0.05, 0.75, lay ?? hi))) * (o.curl ? 0.78 + 0.35 * r4 : 1), roll: (r4 - 0.5) * (o.blunt ? 0.16 : 0.55), tip, out: up ? () => norm([g.sd, 0.15, 0.25 * (r4 - 0.5)]) : undefined });
  };
  // ---- a rope of hair along a line: twisted (1), plaited (2) or matted (3); the pattern on it is the
  // shader's (figure.js), here it gets thinner towards its end and is a little uneven
  const ropeOf = (L, { t = 2, r = 0.0045, tip = 0.62, nc = 6, flat: fl = 1, seg = 0.016 }, w, ph, chn = -1) => {
    let len = 0; for (let i = 1; i < L.length; i++) len += hypot(...sub(L[i], L[i - 1])); const ns = max(3, min(26, round(len / seg))), P = resample(L, ns), pf = h(++nC * 2.17 + 0.6);
    M.tube(P.map((c, i) => { const s = i / ns, e = r * lerp(1, tip, s) * (t === 3 ? 0.86 + 0.28 * h(i * 1.7 + ph * 90) : 1) * (i === ns ? 0.55 : 1); return { c, rx: e, rz: e * fl, up: nrm(c), w: w(c, s), s }; }), nc, { up: [0, 0, 1], cap1: { uv: [0.88, 0.5] }, uv: () => [0.88, 0.5], hx: (j, s) => [lk, s * len, s, t * 2 + j], gd: chn >= 0 ? (s) => [chn, s * len] : null, xo: (c, s) => ({ part: part(c[1]), lo: 1 + loose(len * s, pf), ao: lerp(0.66, 1, sstep(0, 0.12, s)) * (0.88 + 0.2 * ph) }) });
  };

  // ---- the scalp: short hair on the skin, sparser towards the hairline and where it is shaved
  const nc = q === 1 ? 44 : q ? 24 : 14, nr = q === 1 ? 18 : q ? 10 : 6, lowE = (az) => { let a = -0.6, b = 1.2; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (at(dirOf(az, m))[1] > LINE(az) - 0.004) b = m; else a = m; } return b; };
  const shave = o.shave || (o.fade && o.n ? 1.655 : 0), shaveAt = typeof shave === 'function' ? shave : () => shave, CW = norm([0, 0.09, -0.03]);
  const on = dyed && dyed.skull && !puff ? (D, off) => add(C0, scl(D, min(rad(D), dyed.skull(D) + fill(D, R0(D))) + off)) : at;
  M.grid(nr, nc, (i, j) => {
    const s = i / nr, az = -PI + (j / nc) * TAU, e = lowE(az), Q = dirOf(az, e), wd = Math.acos(clamp01(dot(CW, Q))), D = i ? norm(add(scl(CW, sin((1 - s) * wd) / sin(wd)), scl(Q, sin(s * wd) / sin(wd)))) : CW, p = on(D, (tied ? 0.001 : o.n && !shave && !o.thin ? 0.0024 * (1 - s * s) + 0.0009 : 0.0019) + (q === 1 ? 0 : q ? 0.0016 : 0.0045) * (1 - s * s)), edge = (1 - s) * wd * 0.095, back = abs(az) > 2 ? 0.02 : o.cl && !shave ? lerp(0.034, 0.014, sstep(0.5, 1.2, abs(az))) : 0.014;
    const temple = sstep(0.75, 1, abs(az)) * sstep(1.75, 1.45, abs(az)) * sstep(1.685, 1.66, p[1]); let den = sstep(0, lerp(o.top ? back * 1.7 : back, 0.034, temple), edge) * lerp(1, 0.8, temple); if (o.fade) den *= lerp(o.fade, o.top ? o.fade : 1, sstep(shaveAt(az) - 0.012, shaveAt(az) + 0.006, p[1])) * lerp(0.62, 1, sstep(1.575, 1.63, p[1])); if (o.thin) den *= lerp(1, 0.42, sstep(1.675, 1.71, p[1]) * sstep(-0.09, 0.02, p[2]));
    if (o.strip) { const k = sstep(o.strip * 0.8, o.strip * 1.25, abs(p[0])); den *= lerp(1, (o.fade || 0.7) * lerp(0.62, 1, sstep(1.575, 1.63, p[1])), k); } if (o.bare) den *= o.bare; if (o.skin) den *= sstep(o.skin[0] + 0.004, o.skin[1] + 0.012, p[1] + 0.012 * sstep(1.9, 2.6, abs(az))); 
    lock({ a: az, x: p[0], y: p[1], z: p[2], r: 0.5, q: 0.5, lay: 0, sd: p[0] > (o.part ?? 0) ? 1 : -1, tail: 0, skin: 1, own: o.strip ? sstep(o.strip * 0.9, o.strip * 1.3, abs(p[0])) : 0 });
    const uu = (abs(az) / PI) * 4, tri = abs(((uu + 1) % 2) - 1);
    return { p, n: nrm(p), uv: [0.004 + 0.242 * tri, 0.02 + 0.94 * s], w: [['head', 1]], part: part(p[1]), ao: (o.n || tied ? (shave ? lerp(1, 0.6, sstep(shaveAt(az) - 0.01, shaveAt(az) + 0.01, p[1])) : tied ? 0.5 : 0.62) : 1) * lerp(0.8, 1, s), lo: den, hx: hx(0, 0) };
  }, { ref: [0, 1.6, 0] });
  const nSkin = M.T.length;
  // ---- hair that falls: roots spread evenly, the lowest first
  const roots = [], nAll = 900, few = (n) => round(n * dn);
  for (let i = 0; i < nAll; i++) { const y = lerp(-0.45, 0.995, (i + 0.5) / nAll), a = ((i * 2.399963) % TAU) - PI; roots.push([a, Math.asin(y)]); }
  const inside = roots.filter(([a, e], i) => { const D = dirOf(a, e), y = C0[1] + D[1] * 0.095; return y > LINE(a) + 0.002 && !(shave && y < shaveAt(a) - 0.004) && !(o.thin && y > 1.69 && D[2] > 0.1 && abs(D[0]) < 0.6 && h(i * 1.7) > 0.42); });
  const lens = (a, e) => { const A = abs(a), y = C0[1] + sin(e) * 0.095, top = sstep(1.665, 1.7, y), fr = sstep(1.05, 0.6, A) * sstep(1.735, 1.715, y), bk = sstep(1.9, 2.4, A), np = sstep(1.63, 1.6, y) * bk, L = o.len; return lerp(lerp(lerp(L[2], L[3], bk), L[4], np), lerp(L[0], L[1], fr), max(top, fr * 0.9)); };
  if (CL) layered();
  else if (o.n && !tied && !o.strip && !o.ropes) {
    const n = few(o.n), pickd = inside.map((r, i) => [h(i * 1.17 + 3), r]).sort((x, y) => x[0] - y[0]).slice(0, n).map((x) => x[1]).sort((x, y) => x[1] - y[1]);
    pickd.forEach(([a, e], i) => { if (o.see && abs(a) < 0.95 && e < 0.95 && h(i * 2.9 + 7) < o.see) return; if (o.len[2] > 0.16 && e < (HAIR[style] ? -0.12 : 0.02) && abs(a) > 0.9 && abs(a) < 1.95) return; if (o.bang && abs(a) < o.bang + 0.1 && e < 1.0) return grow(a, e, i * 1.73 + 11, { len: 0.17, bang: 1, lay: 0.15 + 0.5 * h(i), light: 0.86, wide: 0.7, kind: o.blunt ? 5 : 0, mess: 0.05, lift: 0.4 }); const l = lens(a, e); grow(a, e, i * 1.73 + 11, { len: l }); });
    // the front line, so that the forehead does not begin like the edge of a cap
    const nf = few(o.bang ? 0 : 46 * (1 - 0.8 * (o.see || 0))); const low = (a) => o.shave && LINE(a) < shaveAt(a) - 0.01; for (let i = 0; i < nf; i++) { const a = lerp(-1.0, 1.0, (i + 0.5) / nf) + 0.05 * (h(i + 3) - 0.5); if (low(a)) continue; grow(a, lowE(a) + 0.012 + 0.1 * h(i * 2.3), 500 + i * 1.9, { len: lens(a, 0.7) * lerp(0.8, 1, h(i + 0.3)), wide: 0.6, kind: 1 + (i % 3), lay: 0.8, light: 0.94 }); }
    // and the finest hairs along its edge
    const nb = q === 1 && !o.bang ? 90 : 0; for (let i = 0; i < nb; i++) { const a = lerp(-1.5, 1.5, (i + h(i * 1.3)) / nb); if (low(a)) continue; grow(a, lowE(a) - 0.012 + 0.05 * h(i * 2.9), 1500 + i * 1.7, { len: min(0.05, lens(a, 0.7)) * lerp(0.35, 1, h(i + 0.7)), wide: 0.5, kind: i % 3 ? 3 : 4, lay: 0.1, light: 0.95, mess: 0.5, lift: 0.12 }); }
    // a few heavy locks fall over the forehead to the eyes, each its own way
    if (o.fringe) { const nb = max(5, round(o.fringe * (q === 1 ? dn : q ? 0.75 : 0.36))); for (let i = 0; i < nb; i++) { const row = i % 2, a = lerp(-0.86, 0.86, (i + 0.5) / nb) + 0.09 * (h(i * 1.9 + 8) - 0.5), r = h(i * 2.7 + 4); if (low(a)) continue; grow(a, lowE(a) + (row ? 0.3 : 0.1) * (0.7 + 0.6 * r), 1200 + i * 2.3, { len: o.len[1] * (row ? 1.12 : 0.9), dn: 1, lay: row ? 1 : 0.55, light: row ? 1 : 0.86, wide: 0.62 + 0.5 * r, kind: [3, 2, 3, 1][i % 4], cutBy: -0.012 + 0.036 * h(i * 3.1), mess: 0.3, lift: 0.75 }); } }
    // the parting is covered by the hair that starts right beside it
    if (o.part !== undefined && !o.thin) { const np = few(34); for (let i = 0; i < np; i++) { const sd = i % 2 ? 1 : -1, z = lerp(0.066, -0.05, (i + 0.5) / np), D = norm([(o.part + sd * 0.0035), 0.088, z]), a = atan2(D[0], D[2]), e = Math.asin(D[1]); if (o.bang && z > 0.03) continue; grow(a, e, 700 + i * 2.3, { len: lens(a, e), lay: 1.05, light: 1, wide: 0.9 }); } }
    // single strands that go their own way
    const ny = q !== 1 || o.len[0] > 0.35 ? 0 : o.blunt ? 8 : 26; for (let i = 0; i < ny; i++) { const [a, e] = inside[floor(h(i * 3.3 + 1) * inside.length)]; if (o.len[2] > 0.16 && e < -0.05 && abs(a) > 0.9 && abs(a) < 1.95) continue; grow(a, e, 900 + i * 1.9, { len: min(0.2, lens(a, e)) * 1.04, wide: 0.7, kind: 4, lay: 1.2, light: 1.05, mess: o.mess * 1.4 + 0.08 }); }
  }
  // ---- a cut in layers (o.cl). Hair gathers in clumps that bend, lie over each other and close to a point.
  // Nothing is cut to one line: how long a clump is depends on where it grows (cl.e along the hairline, cl.m
  // half way up, cl.c at the crown), and no two beside each other are the same. cl.fr: the fringe, clump by
  // clump: [angle, length, to the side, how high it starts, how far it stands off]
  function layered() {
    const C = CL, swing = C.wave && C.waves > 70 && !flat, mid = q === 0.75, near = q === 1 || mid, some = (n) => max(1, round(n * (mid ? 0.78 : near ? 1 : q ? 0.56 : 0.3))), mess = (C.mess ?? 0.35) * (flat ? 0.6 : 1), UP = PI / 2;
    const LEN = (a, e) => { const lo = lowE(a), u = clamp01((e - lo) / (UP - lo)); return u < 0.5 ? lerp(C.e(a), C.m(a), sstep(0, 0.5, u)) : lerp(C.m(a), C.c, sstep(0.5, 1, u)); };
    const high = (a, e) => { const lo = lowE(a); return clamp01((e - lo) / (UP - lo)); };
    // under a hat it lies close to the skull until it comes out below the brim
    const press = (x) => { if (!flat || x[1] < 1.572) return x; const v = sub(x, C0), l = hypot(...v), top = rad(scl(v, 1 / l)) + lerp(0.02, 0.0045, sstep(1.572, 1.606, x[1])); return l > top ? add(C0, scl(v, top / l)) : x; };
    // the line in the middle of a clump
    const strand = (a, e, L, R) => {
      const D0 = dirOf(a, e), ds = near ? 0.006 : 0.01, N = max(4, round(L / ds)), long = sstep(0.2, 0.3, L), over = long && abs(a) > 0.85 && abs(a) < 2 ? (abs(a) < 1.55 && h(R.id * 5.3) < 0.62 ? 1.2 : 1.8) : abs(a), g = { sd: R.sd ?? (sin(a) * cos(e) * 0.09 > (o.part ?? 0) ? 1 : -1), f: 0, r: 0, bang: 0, out: 0 }, ct = cos(R.turn), st = sin(R.turn);
      const way = (D, k) => { const c = norm(R.fr === undefined ? comb(D, g) : tang([R.fr * k, -1, R.far ? 0.9 : 0.12], D)); return add(scl(c, ct), scl(cross(D, c), st)); };
      let p = at(D0, 0.0008 + (o.part !== undefined && !flat ? vol * 0.6 * sstep(1.7, 1.722, C0[1] + D0[1] * 0.095) : 0)), l = 0; const P = [p], front = sstep(1.15, 0.5, abs(a)) * sstep(1.66, 1.7, p[1]) * sstep(-0.02, 0.04, p[2]); g.f = o.back || o.hold ? front : 0; const pile = R.pile + (o.pomp && !flat ? o.pomp * sstep(1.68, 1.715, p[1]) * sstep(-0.07, 0.05, p[2]) * (0.75 + 0.4 * h(R.id * 2.9)) : 0), dome = flat || o.back || o.hold || tied || q < 0.4 ? 0 : (C.dome ?? (o.part !== undefined || C.thick > 0.5 ? 0 : 0.0025)) * (0.8 + 0.4 * h(R.id * 3.7)), roof = 0.0035 + pile * 1.3, lim = (C.wide ?? 1) * (0.92 + 0.14 * h(R.id * 4.3 + 1)), lie = sstep(-0.05, 0.05, p[2]), lift = o.back ? R.lift * lerp(0.35, 1.25, lie) : R.lift;
      let d = norm(add(scl(D0, min(0.9, lift)), scl(way(D0, 1), 1 - min(0.9, lift))));
      for (let i = 1; i <= N; i++) {
        const s = i / N, D = norm(sub(p, C0)), n = nrm(p), fall = sstep(1.705, 1.65, p[1]) * (o.hold ? 1 - o.hold * sstep(1.64, 1.67, p[1]) : 1) * (o.slick ? 1 - o.slick * sstep(-0.085, -0.035, p[2]) * sstep(1.6, 1.63, p[1]) : 1), b = norm(cross(n, d)); l += ds;
        let w = p[1] > 1.6 ? scl(way(D, 1 - 0.7 * s), 1 - 0.8 * fall) : [0, 0, 0];
        w = add(w, [0, -(0.14 + 0.9 * fall), 0]);
        // the head gets narrower below the cheekbones, and the hair goes with it
        const sx = p[0] < 0 ? -1 : 1;
        if (long && over < 1.45) { const q = sstep(1.57, 1.5, p[1]); if (q > 0) w = add(w, [0.6 * q * max(-1, min(1, (sx * lerp(0.05, 0.086, h(R.id * 6.1)) - p[0]) * 45)), 0, 0]); }
        const tk = (C.tuck ?? 0.45) * sstep(1.632, 1.585, p[1]) * sstep(1.45, 1.52, p[1]) * sstep(lerp(0.035, 0.06, long), lerp(0.07, 0.085, long), abs(p[0])); w = add(w, [-sx * (tk + 1.6 * long * sstep(0.08, 0.105, abs(p[0])) * sstep(1.58, 1.52, p[1])), 0, 0]); if (long && p[1] < 1.6) w = add(w, [0, 0, (over < 1.45 ? 0.5 : -0.5) * sstep(1.6, 1.54, p[1]) * sstep(1.42, 1.47, p[1])]);
        w = add(w, add(scl(b, R.bend * cos(l * R.w + R.ph)), scl(n, 0.45 * R.bend * cos(l * R.w * 0.83 + R.ph * 1.7))));
        if (o.slick && p[1] < 1.655 && p[2] < 0) w = add(w, [-p[0] * 5, 0, 0.62 * sstep(1.655, 1.61, p[1]) * sstep(-0.02, -0.08, p[2])]);
        if (R.flick && s > 0.5) w = add(w, add(scl(n, R.flick * (s - 0.5) * 5), [0, abs(R.flick) * (s - 0.5) * 1.8, 0]));
        d = norm(add(d, scl(w, min(1.2, o.soft * ds * (0.55 + s)))));
        let x = push(add(p, scl(d, ds)), 0.0013 + (pile + dome * sstep(1.695, 1.735, p[1])) * sstep(0, 0.32, s), over);
        if (!o.curl && !puff && x[1] < 1.7 && !tied) { const m = (long ? FAR : MID)(x[1]) * lim + 0.018 * max(0, R.flick || 0) * sstep(0.7, 1, s), q = abs(x[0]) - m; if (q > 0) { x = [x[0] - sx * q * 0.45, x[1], x[2]]; d = norm(add(d, [-sx * min(0.5, q * 45), 0, 0])); } }
        if (x[1] > 1.62 && !flat) { const v = sub(x, C0), r = hypot(...v), top = rad(scl(v, 1 / r)) + roof + dome * 1.3 * sstep(1.69, 1.735, x[1]); if (r > top) x = add(C0, scl(v, lerp(r, top, 0.6) / r)); }
        x = press(x);
        const q1 = hypot(...sub(x, p)); if (q1 > ds * 1.6) x = add(p, scl(sub(x, p), (ds * 1.6) / q1));
        d = norm(sub(x, p)); p = x; P.push(p);
      }
      const line = phys ? P.slice() : null;
      if (C.curl) for (let i = 1, o0 = P[0]; i < P.length; i++) { const o1 = P[i], n = nrm(o1), b = norm(add(cross(n, sub(o1, o0)), [1e-6, 0, 1e-6])); o0 = o1; const k = C.curl * sstep(0, 0.35, i / P.length), w = i * ds * C.turns + R.ph; P[i] = add(o1, add(scl(b, k * cos(w)), scl(n, k * 0.6 * (1 + sin(w))))); }
      if (C.wave && !flat) for (let i = 1; i < P.length; i++) { const x = P[i], n = nrm(x), T = norm(sub(x, P[i - 1])), k = C.wave * (C.waveT ? sstep(C.waveT[0], C.waveT[1], x[1]) * min(1, i * ds * 22) : sstep(1.67, 1.56, x[1])), w = (C.waveT ? x[1] - i * ds * 0.35 : x[1]) * C.waves + (C.waveR ?? 1.6) * h(R.id * 0.37); P[i] = add(x, add(scl(norm(cross(n, T)), k * cos(w)), scl(n, k * 0.5 * (1 + sin(w))))); }
      const O = resample(P, 24); O.line = line; O.over = over; O.low = P[P.length - 1][1]; return O;
    };
    // a clump: k cards that start apart and end together; the inner ones lie deeper and are darker
    const clump = (a, e, L, R) => {
      let G = strand(a, e, L > 1 ? 0.1 : L, R); if (L > 1) { let l = 0.1; for (let z = 0; z < 3; z++) { const q = G.low - L + 0.007; if (abs(q) < 0.0025) break; l = max(0.02, min(0.5, l + q * (z ? 0.9 : 1.04))); G = strand(a, e, l, R); } L = l; } const get = (t) => { const x = clamp01(t) * 24, i = min(23, floor(x)); return mix(G[i], G[i + 1], x - i); }, m = near ? min(mid ? (C.curl ? 15 : swing ? 13 : R.kind === 0 ? 7 : 10) : C.curl ? 26 : swing ? 22 : R.kind === 0 ? 11 : 16, max(mid ? 5 : 6, round(L / ((C.curl ? lerp(0.0062, 0.0085, sstep(0.1, 0.25, L)) : swing ? 0.0092 : 0.0135) * (mid ? 1.5 : 1))))) : q ? (L > 0.2 ? 8 : 6) : L > 0.2 ? 5 : 4;
      lock({ a, x: G[0][0], y: G[0][1], z: G[0][2], r: h(R.id * 1.1), q: h(R.id * 1.7), lay: R.lay, sd: R.sd ?? (G[0][0] > (o.part ?? 0) ? 1 : -1), tail: 0, bang: R.fr !== undefined ? 1 : 0 });
      const chn = chain(G.line, R.k > 1 || R.own);
      for (let c = 0; c < R.k; c++) {
        const r1 = h(R.id * 3.1 + c * 7.7), r2 = h(R.id * 1.3 + c * 3.9), r3 = h(R.id * 2.3 + c * 5.3), u = R.k > 1 ? c / (R.k - 1) : 1, th = (c * 2.4 + r1 * 1.2), ro = R.r * (R.k > 1 ? 0.4 + 0.75 * r2 : 0), cut = R.k > 1 ? lerp(0.74, 1, c === R.k - 1 ? 1 : r3) : 1, P = [];
        for (let i = 0; i <= m; i++) {
          const t = (i / m) * cut, p = get(t), T = norm(sub(get(t + 0.05), get(t - 0.05))), n = nrm(p), b = norm(cross(n, T)), k = 1 - R.conv * sstep(0.02, 1, t), a1 = th + R.twist * t;
          let x = add(p, add(scl(b, cos(a1) * ro * k + (0.0015 + 0.004 * r2) * t * sin(t * (5 + 3 * r1) + r3 * TAU)), add(scl(T, sin(th) * ro * (1 - sstep(0, 0.3, t))), scl(n, (u - 0.35) * R.body * sstep(0, 0.22, t) + 0.35 * sin(a1) * ro * k * sstep(0.1, 0.5, t)))));
          x = press(push(x, 0.0011 + 0.0022 * u, G.over)); P.push(x);
        }
        const kd = R.kind ?? (!near ? [1, 0, 2, 1][floor(r2 * (q ? 4 : 2))] : u < 0.34 ? [0, 1][floor(r2 * 2)] : u < 0.75 ? [1, 2, 3][floor(r2 * 3)] : [2, 3, 3][floor(r2 * 3)]);
        card(P, R.wd * (0.8 + 0.45 * r3) * (kd === 4 ? 0.8 : 1), (x, s) => HW(a, x[1], s * cut, R.fr !== undefined && x[1] > 1.59), { chn, kind: kd, light: R.light * lerp(0.76, 1.06, u) * (0.93 + 0.14 * r1), roll: cos(th) * 0.45 + (r3 - 0.5) * 0.4, tip: R.tip ?? (near ? 0.5 : 0.7), root: near ? 0.58 : 0.75, rise: 0.22 });
      }
    };
    const calm = near ? 1 : q ? 0.55 : 0.25, loose = near ? 1 : q ? 0.62 : 0.4;
    const sleek = C.thick ?? 0;
    const base = (id, a, e, u) => { const r = (k) => h(id * 1.37 + k * 0.61), crown = sstep(0.1, 0.7, Math.acos(clamp01(dot(dirOf(a, e), W)))); return {
      id, lay: u, turn: (r(1) - 0.5) * 2 * mess * lerp(1, 0.6, u) * (near ? 1 : 0.75), lift: lift0 * lerp(0.3, 1, u) * lerp(0.25, 1, crown) * (1 - 0.65 * sleek * u), pile: vol * (1 - 0.35 * sleek * u) * lerp(C.side ?? 0.4, 1, sstep(0.05, 0.6, u)) * (0.6 + 0.7 * r(2)), bend: (C.bend ?? 0.5) * (0.5 + r(3)) * calm, w: 50 + 45 * r(4), ph: r(5) * TAU, flick: (C.flick || 0) * (r(6) < 0.7 ? 0.4 + r(7) : -0.35) * sstep(0.75, 0.3, u), k: mid ? max(2, (C.k || 4) - 1) : near ? C.k || 4 : q ? 2 : 1, r: C.r || 0.011, wd: (C.wd || 0.0105) * (mid ? 1.22 : near ? 1 : q ? 1.65 : 2.7), conv: (C.conv ?? 0.82) * loose, twist: (r(8) - 0.5) * 2.2, body: C.body || 0.005, light: lerp(0.78, 1, u) * (0.86 + 0.24 * r(9)) * (r(10) < 0.24 ? 1.2 : 1) }; };
    const frA = C.fr ? C.frA ?? 0.8 : 0, top = C.fr && C.top && !flat ? C.top : 0, tw = C.tw ?? 0.62, inFr = (a, u, e) => { if (abs(a) < frA && u < 0.3) return true; if (!top) return false; const D = dirOf(a, e); return D[2] > lerp(-0.12, 0.42, clamp01(abs(D[0]) / tw) ** 1.6) && abs(D[0]) < tw; }, okay = (a) => !(o.shave && LINE(a) < shaveAt(a) - 0.01);
    // 1. what lies on the skin and fills the gaps: close, dark, a little shorter
    if (!tied) { const n = some(C.under ?? 120), st = inside.length / n; for (let i = 0; i < n; i++) { const [a, e] = inside[min(inside.length - 1, floor((i + h(i * 1.3)) * st))], u = high(a, e); if (inFr(a, u, e)) continue; const R = base(3000 + i, a, e, u); clump(a, e, LEN(a, e) * (0.72 + 0.2 * h(i * 2.1)), { ...R, k: 1, r: 0, wd: R.wd * 1.35, pile: R.pile * 0.25, lift: R.lift * 0.4, light: 0.76, kind: 0, flick: R.flick * 0.4, tip: 0.7, bend: R.bend * 0.6 }); } }
    // 2. the clumps, from below upwards
    if (!tied) { const n = some(C.n || 74), L = []; for (let i = 0; i < n * 2.2; i++) { const y = min(0.992, lerp(-0.45, 0.99, (i + 0.5) / (n * 2.2))), a = ((i * 2.399963) % TAU) - PI, e = Math.asin(y); if (C0[1] + y * 0.095 > LINE(a) + 0.004 && okay(a) && !(shave && C0[1] + y * 0.095 < shaveAt(a) - 0.004)) L.push([a, e]); }
      L.forEach(([a0, e0], i) => { const a = a0 + 0.12 * (h(i * 1.9) - 0.5), e = min(1.52, e0 + 0.08 * (h(i * 2.7) - 0.5)), u = high(a, e); if (inFr(a, u, e) || (C.skip && C.skip(a, u))) return; const R = base(i, a, e, u), sh = h(i * 4.1) < 0.18 && u > 0.35; if (o.back || o.hold) { const k = lerp(0.5, 1, sstep(0.06, 0.34, u)); R.r *= k; R.wd *= lerp(0.7, 1, k); R.lift *= k; R.flick = 0; } clump(a, e, LEN(a, e) * (sh ? 0.66 : 1 - (C.jit ?? 0.3) * h(i * 3.3)), sh ? { ...R, lift: R.lift * 1.1, pile: R.pile * 1.05, k: max(1, R.k - 1), light: R.light * 1.06 } : R); }); }
    // 3. beside the parting: the front ones come down over the temples with the fringe
    if (o.part !== undefined && !tied) { const n = some(top ? 16 : 30); for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1, z = lerp(top ? -0.012 : 0.074, -0.05, (i + 0.5) / n), D = norm([o.part + sd * (0.005 + 0.012 * h(i * 2.3) * (i % 4 > 1 ? 1 : 0)), 0.088, z]), a = atan2(D[0], D[2]), e = Math.asin(D[1]), R = base(700 + i, a, e, 1), g = top ? 0 : sstep(0.012, 0.045, z);
      if (g > 0.3 && C.fr) { const F = C.fr.filter((f) => (f[0] > (o.part ?? 0) * 10 ? 1 : -1) === sd && f[2] * sd > 0), f = F[floor(h(i * 1.9) * F.length)]; if (f) { clump(a, e, f[1] > 1 ? f[1] + 0.014 * h(i * 4.7) : f[1] * 1.15, { ...R, sd, fr: undefined, turn: R.turn * 0.3 - sd * 0.12 * h(i * 1.1), lift: 0.42, pile: vol * (0.75 + 0.3 * h(i * 2.9)), light: 1.0 }); continue; } }
      clump(a, e, LEN(a, e) * (0.86 + 0.2 * h(i * 1.9)), { ...R, sd, turn: R.turn * 0.4, lift: lift0 * 0.9, light: 1.02 }); } }
    // 4. the fringe: first what comes over from the crown, then what grows along the hairline
    if (top) { const n = some(top), F = C.fr, end = (a) => { let i = 0; while (i < F.length - 2 && F[i + 1][0] < a) i++; const t = clamp01((a - F[i][0]) / (F[i + 1][0] - F[i][0])); return [lerp(F[i][1], F[i + 1][1], t), lerp(F[i][2], F[i + 1][2], t)]; };
      for (let i = 0; i < n; i++) { const v = ((i + 0.5) / n) ** 0.8, x = 2 * tw * (((i * 0.618034) % 1) - 0.5), zb = lerp(0.72, -0.1, v) + 0.1 * (h(i * 3.3) - 0.5), D = norm([x, sqrt(max(0.12, 1 - x * x - zb * zb)), max(zb, lerp(-0.12, 0.42, clamp01(abs(x) / tw) ** 1.6))]), a = atan2(D[0], D[2]), e = max(lowE(a) + 0.12, Math.asin(D[1])); if (!okay(a)) continue;
        const [L, sw] = end(max(-1, min(1, x * 1.5))), R = base(1300 + i, a, e, 0.75), z = h(i * 2.1), low = max(L, C.tw ? 1.618 : 0) + (z < 0.55 ? 0.004 + 0.01 * z : 0.02 + 0.035 * h(i * 5.1)); clump(a, e, low, { ...R, far: 1, fr: sw * 0.6 + (h(i * 1.7) - 0.5) * 0.5 * mess, turn: R.turn * 0.5, lift: lerp(0.3 + 0.25 * v, 0.1, sleek) * calm, pile: vol * lerp(0.7 + 0.5 * v, 0.45, sleek) * lerp(0.45, 1, calm), bend: (C.bend ?? 0.5) * 0.7, flick: 0, k: near ? 3 : q ? 2 : 1, r: lerp(C.r || 0.0105, 0.0065, sleek), wd: (C.wd || 0.0105) * lerp(1, 1.2, sleek) * (mid ? 1.2 : near ? 1 : q ? 1.6 : 2.6), conv: lerp(0.8, 0.3, sleek) * loose, tip: lerp(0.4, 0.8, sleek) }); } }
    if (C.fr) { const F = near ? C.fr : C.fr.filter((_, i) => q || i % 2 === 0); F.forEach(([a, L, way, up = 0.1, off0 = 0.5], i) => { if (!okay(a)) return; const off = tied || o.back || o.hold ? off0 * 0.3 : off0; const e = lowE(a) + up, R = base(1200 + i, a, e, 0.5); clump(a, e, L, { ...R, fr: way, turn: 0, lift: flat ? 0.1 : 0.35 + 0.4 * off, pile: vol * (0.35 + 0.8 * off), bend: (C.bend ?? 0.5) * 0.55, flick: (C.flick || 0) * 0.35 * (h(i * 1.7) - 0.2), k: near ? (C.fk || 3) + (abs(a) > 0.62 && !tied ? 1 : 0) : q ? 2 : 1, r: (C.fw || 0.0085) * lerp(1, 1.35, sstep(0.55, 0.8, abs(a))), wd: (C.fwd || 0.0078) * lerp(1, tied ? 1 : 1.45, sstep(0.55, 0.8, abs(a))) * (mid ? 1.12 : near ? 1 : q ? 1.4 : 2.1), conv: lerp(0.86, 0.25, C.thick ?? 0) * loose, light: 0.9 + 0.16 * up / 0.35, tip: lerp(near ? 0.35 : 0.55, 0.85, C.thick ?? 0), ...(C.thick > 0.5 && h(i * 1.3) < 0.6 ? { kind: 5 } : {}), ...(C.even && abs(a) < 0.75 ? { kind: 5, conv: 0.05, tip: 0.95, bend: 0.06, flick: 0, twist: 0.2 } : {}) }); }); }
    // 5. the finest hairs along the front line, and single strands that go their own way
    if (near) {
      const nb = round((o.back || o.hold ? 130 : 80) * (mid ? 0.35 : 1)); for (let i = 0; i < nb; i++) { const a = lerp(-1.25, 1.25, (i + h(i * 1.3)) / nb); if (!okay(a)) continue; const e = lowE(a) - 0.012 + 0.05 * h(i * 2.9), R = base(1500 + i, a, e, 0.2); clump(a, e, min(o.back || o.hold ? 0.055 : 0.045, LEN(a, e)) * lerp(0.35, 1, h(i + 0.7)), { ...R, k: 1, r: 0, wd: 0.0062, pile: 0.0008, lift: 0.1, kind: 4, bend: R.bend * 1.4, light: 0.95 }); }
      const nf = round((tied ? 0 : flat ? 10 : C.fly ?? 22) * (mid ? 0.4 : 1)); for (let i = 0; i < nf; i++) { const [a, e] = inside[floor(h(i * 3.3 + 1) * inside.length)], u = high(a, e); if (inFr(a, u, e)) continue; const R = base(900 + i, a, e, u); clump(a, e, LEN(a, e) * (0.8 + 0.35 * h(i * 1.9)), { ...R, k: 1, r: 0, wd: 0.0065, kind: 4, pile: R.pile * 1.5 + 0.002, turn: R.turn * 1.6, bend: R.bend * 1.6, flick: R.flick * 1.3, light: 1.08 }); }
    }
  }
  // ---- what only the salon cuts have
  function salonHair() {
    if (o.half && !shave) { const n = few(o.n), R = inside.filter(([a, e]) => C0[1] + sin(e) * 0.095 < o.half + 0.004); for (let i = 0; i < n; i++) { const [a, e] = R[floor(h(i * 1.31 + 2) * R.length)]; if (abs(a) < 0.95 || (o.len[2] > 0.16 && e < -0.12 && abs(a) < 1.9)) continue; grow(a, e + 0.03 * (h(i * 2.9) - 0.5), i * 1.73 + 11, { len: lens(a, e), lift: 0.12 }); } }
    // a crest from the forehead to the neck
    if (o.strip) { const n = few(o.n); for (let i = 0; i < n; i++) { const t = (i + h(i * 1.9)) / n, th = lerp(lowE(0) + 0.03, PI - lowE(PI) - 0.02, t), x = (h(i * 2.3 + 1) * 2 - 1) * o.strip / 0.1, D = norm([x, sin(th), cos(th)]); grow(atan2(D[0], D[2]), Math.asin(D[1]), i * 1.73 + 11, { len: (o.crest ? o.crest(t) : o.len[0]) * (flat ? 0.6 : 1), lift: flat ? 0.2 : 0.95, lay: 0.5 + 0.5 * h(i), up: flat ? 0 : (typeof o.stand === 'function' ? o.stand(t) : o.up), light: 0.78 + 0.24 * h(i * 3.7) }); } }
    // hair set into points
    if (o.spikes && !flat) for (const [th, sd, len, r] of o.spikes) {
      const D = norm([sin(sd), sin(th) * cos(sd), cos(th) * cos(sd)]), b = at(D, 0), u = norm(cross(D, abs(D[0]) < 0.8 ? [1, 0, 0] : [0, 0, 1])), w = cross(D, u), a = atan2(D[0], D[2]), n = q === 1 ? 11 : 5, bend = [0, 0.006, -0.012];
      lock({ a, x: b[0], y: b[1], z: b[2], r: h(th * 7), q: h(th * 5), lay: 1, sd: D[0] > 0 ? 1 : -1, tail: 0 });
      for (let k = 0; k < n; k++) { const an = ((k + 0.5 * h(k + th)) / n) * TAU, e = add(scl(u, cos(an)), scl(w, sin(an))), P = [], m = 8; for (let i = 0; i <= m; i++) { const s = i / m, L = len * (0.93 + 0.1 * h(k * 1.7 + th)), g = add(b, add(scl(D, L * s), scl(bend, s * s))); let p = add(g, scl(e, r * Math.pow(1 - s, 0.8) + 0.0006)); const Q = sub(p, C0), l = hypot(...Q), rr = rad(scl(Q, 1 / l)) + 0.001; if (l < rr) p = add(C0, scl(Q, rr / l)); P.push(p); } card(P, r * 0.62, () => [['head', 1]], { kind: [0, 5, 1][k % 3], out: () => e, light: 0.82 + 0.24 * h(k * 2.9 + th), root: 0.7, tip: 0.12, rise: 0.3 }); }
    }
    // rows plaited close to the skin, and what hangs from their ends
    if (o.rows) { const n = o.rows, K = o.ropes; for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n * 2 - 1, zz = o.zig || 0, D0 = dirOf(u * 1.42, lowE(u * 1.42) + 0.03), Dm = norm([u * 1.12, cos(u * 1.25), -0.12]), D1 = dirOf(PI * (u < 0 ? -1 : 1) - u * 1.02, lowE(PI - abs(u) * 1.02) + 0.03), L = [];
      for (let k = 0; k <= 34; k++) { const t = k / 34, D = norm(add(add(scl(D0, (1 - t) ** 2), scl(Dm, 2.6 * t * (1 - t))), scl(D1, t * t))); L.push(at(norm(add(D, scl(norm(cross(D, [0, 0.3, 1])), zz * (abs(((t * 6) % 2) - 1) - 0.5)))), K.r * 0.45)); }
      lock({ a: u * 1.4, x: L[17][0], y: L[17][1], z: 0, r: h(i + 3), q: h(i * 1.7), lay: 1, sd: u > 0 ? 1 : -1, tail: 0, row: i });
      ropeOf(L, { ...K, tip: 0.95, seg: 0.013, nc: 7 }, () => [['head', 1]], h(i * 1.3));
      if (o.len[4]) { const e = L[34], a = atan2(e[0], e[2]), P = [L[33], e]; let p = e, d = norm(sub(e, L[33])); const l = o.len[4] * (0.9 + 0.2 * h(i * 2.1)); for (let k = 0; k < round(l / 0.007); k++) { d = norm(add(d, [0, -0.35, -0.03])); p = push(add(p, scl(d, 0.007)), K.r * 0.9, a); P.push(p); } ropeOf(P, { ...K, r: K.r * 0.9, tip: 0.6 }, (x, s) => HW(a, x[1], s, false), h(i * 1.3), chain(P, 1, { bend: 0.05, drag: 0.06 })); }
    } }
    // hair that is all twists, plaits or locks: evenly parted
    else if (o.ropes && !tied) { const K = o.ropes, N = round(o.ropes.n * (q === 1 ? 1 : 0.6)); for (let i = 0; i < N; i++) { const y = lerp(-0.42, 0.995, (i + 0.5) / N), e = Math.asin(y), a = ((i * 2.399963) % TAU) - PI, yy = C0[1] + y * 0.095; if (yy < LINE(a) + 0.004 || (shave && yy < shaveAt(a)) || (o.len[2] > 0.16 && e < -0.05 && abs(a) > 0.9 && abs(a) < 1.95)) continue; grow(a, e, i * 1.73 + 11, { len: lens(a, e), rope: { ...K, r: K.r * (q === 1 ? 1 : 1.35) } }); } }
    // long thin locks from under the rest
    if (o.tails && !flat) { const K = o.tails, n = round(K.n * (q === 1 ? 1 : 0.4)); for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1, t = h(i * 1.37 + 4), a = sd * lerp(K.a[0], K.a[1], ((i >> 1) + 0.7 * t) / (n / 2)), y = lerp(K.y[0], K.y[1], h(i * 2.7 + 1)); grow(a, Math.asin(max(-0.6, min(1, (max(y, LINE(a) + 0.006) - C0[1]) / 0.095))), 3100 + i * 1.9, { len: K.len * (0.72 + 0.4 * h(i * 3.3)), tail: 1, lay: 0.12 + 0.5 * h(i * 1.9), wide: K.w || 0.7, kind: [3, 1, 2, 3][i % 4], lift: 0.1, mess: 0.08, light: 0.92 }); } }
  }
  // a cut fringe: rows of locks from above the forehead straight down
  if (o.bang) { const nb = few(o.thinBang ? 38 : 60); for (let i = 0; i < nb; i++) { const row = i % 3, a = lerp(-o.bang, o.bang, (i + 0.5) / nb) * (row ? 0.98 : 1) + 0.03 * (h(i + 3) - 0.5); grow(a, lowE(a) + [0.04, 0.2, 0.38][row] * (0.8 + 0.4 * h(i * 1.9)), 300 + i * 2.1, { len: 0.16, bang: 1, lay: [0.25, 0.6, 1][row], light: [0.8, 0.92, 1][row], wide: o.blunt ? 0.85 : 0.72, kind: o.blunt ? 5 : [0, 1, 3][row], cutBy: o.blunt ? 0 : 0.012 * (h(i * 3.7) - 0.6), mess: 0.06, lift: 0.5 }); } }
  // tied back with a fringe: it thins out over the temples, and gets longer, instead of ending like a curtain
  if (o.bang && tied && q) { const nb = few(q === 1 ? 26 : 8); for (let i = 0; i < nb; i++) { const sd = i % 2 ? 1 : -1, u = ((i >> 1) + 0.6 * h(i * 1.7 + 5)) / (nb / 2), a = sd * (o.bang - 0.06 + 0.42 * u), row = (i >> 1) % 2; grow(a, lowE(a) + (row ? 0.17 : 0.05) * (0.8 + 0.4 * h(i * 1.3)), 2300 + i * 1.7, { len: lerp(0.13, max(0.1, 1.68 - (o.frame || 1.6)), u) * (0.85 + 0.25 * h(i * 2.9)), dn: 1, lay: row ? 0.9 : 0.5, light: row ? 0.96 : 0.84, wide: 0.78 - 0.3 * u, kind: [0, 1, 3][i % 3], mess: 0.07, lift: 0.4 }); } }
  // the fringe goes forward and the rest to the side: the wedge that opens between them is covered from above
  if (o.bang && !tied) { const nb = few(24); for (let i = 0; i < nb; i++) { const sd = i % 2 ? 1 : -1, a = sd * lerp(o.bang - 0.2, o.bang + 0.5, h(i * 1.3 + 6)); grow(a, lerp(0.75, 1.22, h(i * 2.1 + 3)), 2700 + i * 2.7, { len: lens(sd * 1.15, 0.2), dn: 1, lay: 0.9, light: 0.94 + 0.08 * h(i * 1.1), wide: 0.95, mess: 0.05, lift: 0.3 }); } }
  // beside the fringe the hair falls straight down over the temples
  if (o.bang && !tied) { const nb = few(44); for (let i = 0; i < nb; i++) { const sd = i % 2 ? 1 : -1, row = (i >> 1) % 3, a = sd * lerp(o.bang - 0.12, 1.3, h(i * 1.7 + 2)); grow(a, lowE(a) + [0.03, 0.18, 0.36][row], 400 + i * 2.7, { len: lens(sd * 1.1, 0.2), dn: 1, lay: [0.3, 0.7, 1.05][row], light: [0.8, 0.92, 1][row], cutBy: o.blunt ? 0 : -0.01 * h(i), mess: 0.04, lift: 0.3 }); } }
  salonHair();
  // ---- hair that is tied: from the hairline to the band
  if (tied) {
    const E1a = (a) => (o.half ? max(lowE(a) + 0.02, Math.asin(clamp01((o.half - C0[1]) / 0.1)) * sstep(0.5, 0.95, abs(a))) : lowE(a) + 0.02);
    const K = (o.tie || o.bun).map((t) => t.slice(0, 3)), n = q === 1 ? 110 : q === 0.75 ? 62 : q ? 34 : 18, tw = q === 1 ? 0.62 : 1;
    // two tails: the hair is parted from the forehead to the neck, and combed to both sides from there
    const E2 = lowE(0) + 0.05, E3 = PI - lowE(PI) - 0.05;
    if (K.length > 1) for (const lay of q ? [0, 1] : [1]) for (let i = 0; i < n; i++) {
      const r1 = h(i * 2.1 + 70 + lay * 9), r2 = h(i * 1.3 + 80 + lay * 7), sd = i % 2 ? 1 : -1, k = K.find((t) => t[0] * sd > 0), th = lerp(E2, E3, (i + r1) / n), da = norm([sd * 0.012, sin(th), cos(th)]), db = norm(sub(k, C0)), w0 = Math.acos(max(-1, min(1, dot(da, db)))), sn = sin(w0) || 1, m = q === 1 ? 8 : 4, P = [];
      for (let z = 0; z <= m; z++) { const t = z / m, D = norm(add(scl(da, sin((1 - t) * w0) / sn), scl(db, sin(t * w0) / sn))); P.push(at(D, 0.0036 + 0.0022 * lay + 0.004 * sin(min(1, t * 1.1) * PI) * (0.4 + 0.9 * r2))); }
      lock({ a: sd * 1.2, x: P[0][0], y: P[0][1], z: P[0][2], r: r1, q: r2, lay, sd, tail: 0 }); card(P, (o.w / 2) * wk * tw * (0.95 + 0.4 * r2), () => [['head', 1]], { free: 0, kind: floor(r1 * 2.99), light: lay ? 1 : 0.8, root: 0.75, tip: 0.7, roll: (r1 - 0.5) * 0.2 });
    }
    for (const [lay, off, light, n1] of q ? [[0, 0.0032, 0.74, n], [1, 0.0056, 1, round(n * 0.9)]] : [[1, 0.004, 0.95, n]]) for (let i = 0; i < n1; i++) {
      const r1 = h(i * 1.9 + lay * 40), r2 = h(i * 2.7 + 3 + lay * 11), a = -PI + ((i + 0.5 * lay + 0.3 * r1) / n1) * TAU, k = K.length > 1 ? (a < 0 ? (K[0][0] < 0 ? K[0] : K[1]) : K[0][0] < 0 ? K[1] : K[0]) : K[0];
      const da = dirOf(a, E1a(a)), db = norm(sub(k, C0)), w0 = Math.acos(max(-1, min(1, dot(da, db)))), sn = sin(w0) || 1, from = lay * 0.14 * r2, m = q === 1 ? 9 : 4, P = [];
      for (let z = 0; z <= m; z++) { const t = lerp(from, 1, z / m), D = norm(add(scl(da, sin((1 - t) * w0) / sn), scl(db, sin(t * w0) / sn))); P.push(at(norm([D[0], D[1] + 0.05 * (r2 - 0.5) * sin(t * PI), D[2]]), off + 0.0035 * sin(min(1, t * 1.1) * PI) * (0.4 + 0.9 * r1))); }
      lock({ a, x: P[0][0], y: P[0][1], z: P[0][2], r: r1, q: r2, lay, sd: a > 0 ? 1 : -1, tail: 0 }); card(P, (o.w / 2) * wk * tw * (0.85 + 0.4 * r2), () => [['head', 1]], { free: 0, kind: floor(r1 * 2.99), light: lerp(light, 1, 0.4), root: 0.85, tip: 0.7, roll: (r1 - 0.5) * 0.2 });
    }
    if (o.frame) for (const sd of [-1, 1]) for (let i = 0; i < (q === 1 ? 4 : 2); i++) { const a = sd * (0.72 + i * 0.1), r = h(i + sd * 3 + 7); grow(a, lowE(a) + 0.05 + 0.1 * r, 90 + i * 1.3 + sd, { len: max(0.05, 1.68 - o.frame) * (0.8 + 0.3 * r), wide: 0.5 + 0.3 * r, lay: 1.2, kind: i % 2 ? 3 : 1, dn: 1, mess: 0.16 }); }
    if (q === 1 && !o.half) for (let i = 0; i < 12; i++) { const a = -PI + ((i + h(i * 3.1 + 5)) / 12) * TAU, r = h(i * 2.2); if (abs(a) < 0.8) continue; const e = lowE(a), P = [0, 1, 2, 3, 4].map((z) => at(dirOf(a + 0.03 * z * (r - 0.5), e + 0.03 - 0.09 * z * (0.5 + 0.5 * r)), 0.002 + 0.0022 * z)); card(P, 0.0055, () => [['head', 1]], { kind: 4, light: 0.9 }); }
  }
  // ---- tails: locks round a line that leaves the band and hangs
  for (const [x, y, z, len] of o.tie || []) {
    const side = x < -0.01 ? 'hairL' : x > 0.01 ? 'hairR' : 'hairB', dir = norm([x * 1.1, 0.3, z * 1.3 - 0.02]), m = q === 1 ? 12 : q ? 7 : 4;
    const mid = (s, L) => { const e = 1 - Math.pow(1 - s, 2.4), c = add([x, y, z], add(scl(dir, 0.05 * e), [0, -L * Math.pow(s, 1.35), 0])); if (z < -0.08) c[2] = min(c[2], y - L * s < 1.45 ? -0.15 : c[2]); return c; };
    const wt = phys ? () => HEAD : (p, s) => { const f = sstep(0.02, 0.4, s) * 0.96, g = sstep(0.35, 0.9, s); return [['head', 1 - f], [side, f * (1 - g)], [side + '2', f * g]]; };
    if (o.plait) { const P = []; for (let i = 0; i <= 20; i++) P.push(mid(i / 20, len)); lock({ a: atan2(x, z), x, y, z, r: 0.5, q: 0.5, lay: 1, sd: x > 0 ? 1 : -1, tail: 1 }); const cp = chain(P, 1, { bend: 0.06, drag: 0.05 }); let lp = 0; for (let i = 1; i <= 20; i++) lp += hypot(...sub(P[i], P[i - 1])); ropeOf(P, { t: 2, r: o.plait, tip: 0.5, nc: 9, seg: 0.012 }, wt, 0.6, cp); const e = P[20]; for (let k = 0; k < 9; k++) { const an = (k / 9) * TAU, d = [cos(an), 0, sin(an)]; card([0, 1, 2, 3].map((i) => add(e, [d[0] * o.plait * (0.35 + 0.25 * i), 0.012 - 0.017 * i, d[2] * o.plait * (0.35 + 0.25 * i)])), 0.006, () => wt(e, 1), { kind: 2, out: () => d, root: 0.9, chn: cp, arc: lp }); } }
    else for (const [n, rad2, light, sc] of q === 1 ? [[16, 0.5, 0.62, 1.1], [26, 1, 1, 1]] : q === 0.75 ? [[8, 0.5, 0.66, 1.2], [18, 1, 1, 1.1]] : [[q ? 12 : 6, 1, 0.95, q ? 1.2 : 1]]) for (let k = 0; k < n; k++) {
      const an = ((k + 0.3 * h(k + 3)) / n) * TAU, r1 = h(k * 1.7 + 3 + n), r2 = h(k * 2.3 + n), g0 = floor(k * 7 / n), g1 = h(g0 * 3.7 + 2), L = len * (0.62 + 0.26 * g1 + 0.16 * r1), tw = (r2 - 0.5) * 0.7 + 0.25, ga = ((g0 + 0.5) / 7) * TAU + 0.5 * (g1 - 0.5), fat = (s) => (0.009 + (0.02 + 0.007 * r2) * sin(Math.pow(min(1, s * 1.02), 0.6) * PI * 0.8)) * rad2, wv = (o.wave || 0) * 1.6;
      const dirA = (s) => { const a = an + tw * s, k1 = 0.75 * sstep(0.1, 0.9, s); return norm([lerp(cos(a), cos(ga + 0.4 * s), k1), 0.06, lerp(sin(a), sin(ga + 0.4 * s), k1)]); }, P = []; for (let i = 0; i <= m; i++) { const s = i / m, sw = 0.011 * s * sin(s * (4 + 3 * g1) + g1 * TAU), b = [-sin(ga), 0, cos(ga)]; P.push(add(mid(s, L), add(scl(dirA(s), fat(s) * (1 + 0.5 * g1 * s) + wv * sin(s * 13 + an) * s), scl(b, sw)))); }
      lock({ a: atan2(x, z) + (r1 - 0.5), x: x + cos(an) * 0.02, y, z, r: r1, q: r2, lay: rad2, sd: (x || cos(an)) > 0 ? 1 : -1, tail: 1, an }); card(P, 0.0098 * sc * wk * 0.9, wt, { chn: chain(P, 1, { bend: 0.045 }), kind: o.kinds[floor(r2 * 5.999)], light, root: 0.8, out: (p, s) => norm(dirA(s)), roll: (r1 - 0.5) * 0.5 });
    }
    M.tube([0, 0.5, 1].map((i) => ({ c: add([x, y, z], scl(dir, 0.002 + 0.014 * i)), rx: 0.0125 + 0.002 * sin(i * PI), rz: 0.0125 + 0.002 * sin(i * PI), w: [['head', 1]] })), q ? 14 : 6, { up: [0, 1, 0], uv: () => [0.243, 0.992] });
  }
  // ---- buns: locks wound round and round
  for (const [x, y, z, r] of o.bun || []) {
    const c = [x, y, z], up = norm(sub(c, C0)), ax = norm(cross(up, [0, 0, 1])), az = cross(ax, up), n = q === 1 ? 16 : 5, a1 = q ? 8 : 4, a2 = q ? 16 : 8;
    M.grid(a1, a2, (i, j) => { const ph = (i / a1) * PI, a = (j / a2) * TAU, d = add(scl(up, cos(ph)), add(scl(ax, sin(ph) * cos(a)), scl(az, sin(ph) * sin(a)))); return { p: add(c, scl(d, r * 0.88)), n: d, uv: [0.004 + 0.242 * abs(((j / a2) * 4) % 2 - 1), 0.1 + 0.6 * (i / a1)], w: [['head', 1]], part: ZONE.trim, ao: 0.55, lo: 1 }; }, { ref: c });
    for (let k = 0; k < n; k++) { const ph = lerp(0.3, 2.2, k / max(1, n - 1)), a0 = h(k + 5) * TAU, d = (s) => { const a = a0 + s * 3.6, f = ph + 0.35 * sin(s * 5 + k); return add(scl(up, cos(f)), add(scl(ax, sin(f) * cos(a)), scl(az, sin(f) * sin(a)))); }, m = q === 1 ? 14 : 6, P = []; for (let i = 0; i <= m; i++) P.push(add(c, scl(d(i / m), r * (0.94 + 0.1 * h(k * 1.7))))); lock({ a: atan2(x, z), x: x + cos(a0) * 0.02, y, z, r: h(k), q: h(k * 1.9), lay: 1, sd: (x || cos(a0)) > 0 ? 1 : -1, tail: 1, an: a0 }); card(P, r * (q ? 0.3 : 0.6), () => [['head', 1]], { kind: k % 2, out: (p, s) => d(s), light: 0.95, root: 0.75, rise: 0.35 }); }
  }
  // a hat presses everything down that is above its rim (shapes.js: the narrowest one stands 11 mm off)
  if (flat && dyed) for (let i = 0; i < M.P.length; i += 3) {
    const x = M.P[i], y = M.P[i + 1], z = M.P[i + 2]; if (y < 1.635) continue; const D = norm([x - C0[0], y - C0[1], z - C0[2]]), r = hypot(x - C0[0], y - C0[1], z - C0[2]), rim = lerp(1.648, 1.68, (1 + cos(atan2(x, z))) / 2), k = sstep(rim - 0.013, rim + 0.001, y), R = R0(D) + lerp(0.12, 0.0058, k);
    if (k > 0 && r > R) for (let n = 0; n < 3; n++) M.P[i + n] = C0[n] + D[n] * R;
  }
  const m = M.finish(sex); m.skinIdx = nSkin; if (keep) m.locks = LK;
  if (LN.length) chains(m, M.GD, LN, q, flat, sex, R0);
  return { ...m, strands: 1, hide: 0, over: 0, lift: 0 };
}
// The lines of all clumps become the chains that are reckoned with (strands.js): those that lie together share
// one, and what has none of its own goes with the nearest. Says for every point where it is beside its chain
function chains(m, GD, LN, q, flat, sex, R) {
  let longest = 0; const along = (P, K) => { const A = [0], O = []; for (let i = 1; i < P.length; i++) A.push(A[i - 1] + hypot(...sub(P[i], P[i - 1]))); const T = A[A.length - 1]; let k = 0; for (let i = 0; i < K; i++) { const d = (T * i) / (K - 1); while (k < P.length - 2 && A[k + 1] < d) k++; const g = A[k + 1] - A[k]; O.push(mix(P[k], P[k + 1], g > 1e-9 ? clamp01((d - A[k]) / g) : 0)); } return [O, T]; };
  for (const l of LN) { let T = 0; for (let i = 1; i < l.P.length; i++) T += hypot(...sub(l.P[i], l.P[i - 1])); longest = max(longest, T); }
  const K = q === 1 ? (longest > 0.2 ? 11 : 8) : 8, cap = q === 1 ? 190 : 56, M = K >> 1, d3 = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), far = (a, b) => d3(a.O[0], b.O[0]) * 1.2 + d3(a.O[M], b.O[M]) + d3(a.O[K - 1], b.O[K - 1]);
  for (const l of LN) { const [O, T] = along(l.P, K); l.O = O; l.T = T; }
  let own = LN.filter((l) => l.own && l.T > 0.012), G = []; if (!own.length) own = LN.slice();
  for (let tol = q === 1 ? 0.008 : 0.02; ; tol *= 1.35) { G = []; for (const l of own) if (!G.some((g) => far(g, l) < tol)) { G.push(l); if (G.length > cap) break; } if (G.length <= cap) break; }
  const n = G.length, P = new Float32Array(n * K * 3), one = new Uint8Array(n * K * 4), w1 = new Float32Array(n * K * 4), fix = new Uint8Array(n * K); G.forEach((g, i) => { g.i = i; g.O.forEach((p, j) => { P.set(p, (i * K + j) * 3); one[(i * K + j) * 4] = BI.head; w1[(i * K + j) * 4] = 1; fix[i * K + j] = flat && p[1] > 1.632 ? 1 : 0; }); }); fit(sex, P, one, w1);
  for (const l of LN) if (l.i === undefined) { let b = 1e9; for (const g of G) { const d = far(g, l); if (d < b) { b = d; l.i = g.i; } } }
  const A = new Float32Array(m.n * 4).fill(-1); for (const [v, [c, arc]] of GD) {
    // (to the nearest place on the chain: what lies shifted along it would fold where the chain bends. At the
    // skin it stays where it grows)
    const l = LN[c], g = G[l.i], top = K - 1.001, t0 = min(top, max(0, (arc / g.T) * (K - 1))); let t = t0;
    for (let n = 0; n < 4; n++) { const a = (g.i * K + floor(t)) * 3, f = t - floor(t); let e = 0, L = 0; for (let x = 0; x < 3; x++) { const s = P[a + 3 + x] - P[a + x]; e += (m.pos[v * 3 + x] - P[a + x] - s * f) * s; L += s * s; } t = min(top, t0 + 3, max(0, t0 - 3, t + max(-1, min(1, e / (L + 1e-9))))); } const near = clamp01((arc - 0.006) / 0.03); t = lerp(t0, t, near * near * (3 - 2 * near));
    const j = floor(t), f = t - j, a = (g.i * K + j) * 3; for (let x = 0; x < 3; x++) { const b = P[a + x], c = P[a + 3 + x], d0 = j ? (c - P[a - 3 + x]) * 0.5 : c - b, d1 = j + 2 < K ? (P[a + 6 + x] - b) * 0.5 : c - b; A[v * 4 + x] = m.pos[v * 3 + x] - lerp(b, c, f * f * (3 - 2 * f)) - d0 * f * (1 - f) * (1 - f) + d1 * f * f * (1 - f); } A[v * 4 + 3] = g.i * 16 + t;
  }
  m.gd = A; m.chains = prepare({ n, K, P, fix, bend: new Float32Array(G.map((g) => g.bend)), drag: new Float32Array(G.map((g) => g.drag * (0.8 + 0.4 * h(g.i * 1.9)))), ph: new Float32Array(G.map((g) => g.O[K - 1][0] * 14 + g.O[K - 1][1] * 9 + g.O[K - 1][2] * 11 + 1.4 * h(g.i * 2.7))) }, R, sex);
}
