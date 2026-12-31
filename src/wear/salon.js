// What the hair salons can do for the player: the cuts beside the ones everybody wears (hair.js), how
// hair is dyed in more than one colour, and the special looks that are a cut and a dye together.
import { HAIR, MORE, S, tips } from './hair.js';
import { sstep, lerp, clamp01 } from './rig.js';

const { abs, sin, cos, min, max, PI } = Math;
const EAR = [[0.95, 1.64], [1.2, 1.624], [1.5, 1.622], [1.78, 1.612]], NECK = [[2.2, 1.585], [3.2, 1.565]];
// one height on the left (a < 0), another on the right
const both = (l, r) => (a) => (a < 0 ? l(a) : r(a));
// shaved at the sides, not at the back
const sidesOnly = (y, back, from = 1.7, to = 2.3) => (a) => lerp(y, back, sstep(from, to, abs(a)));
const spikesRow = (n, len, r, a0 = 0.62, a1 = 2.75) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [lerp(a0, a1, t), 0, len * (0.78 + 0.3 * sin((0.18 + 0.66 * t) * PI)), r]; });
const spikesAll = () => { const o = []; for (const [sd, n, a, b, l] of [[0, 8, 0.5, 2.6, 0.06], [0.3, 8, 0.55, 2.55, 0.058], [-0.3, 8, 0.62, 2.62, 0.058], [0.6, 8, 0.6, 2.6, 0.052], [-0.6, 8, 0.66, 2.55, 0.052], [0.9, 6, 0.75, 2.5, 0.042], [-0.9, 6, 0.8, 2.45, 0.042]]) for (let i = 0; i < n; i++) o.push([lerp(a, b, i / (n - 1)), sd + 0.07 * sin(i * 5.1 + sd * 4), l * (0.75 + 0.45 * abs(sin(i * 3.7 + sd * 9))), 0.0125]); return o; };

Object.assign(MORE, {
  // ---- short
  crew: S({ sex: 0, n: 460, w: 0.0125, kinds: [2, 3, 1, 2, 3, 2], len: [0.026, 0.032, 0.007, 0.01, 0.006], cut: tips([0, 1.67], [0.7, 1.665], ...EAR, ...NECK), lift: 0.62, soft: 26, vol: 0.004, back: 0.3, sw: 0.3, mess: 0.3, fade: 0.7, shave: 1.684 , skin: [1.6, 1.668]}),
  french: S({ sex: 0, n: 440, w: 0.0145, kinds: [2, 5, 1, 2, 3, 5], fringe: 14, len: [0.045, 0.05, 0.01, 0.014, 0.008], cut: tips([0, 1.662], [0.6, 1.66], ...EAR, ...NECK), lift: 0.42, soft: 60, vol: 0.006, mess: 0.22, jit: 0.1, fade: 0.76, shave: 1.678 , skin: [1.6, 1.668]}),
  texture: S({ sex: 0, n: 330, w: 0.021, kinds: [2, 3, 1, 3, 3, 2], fringe: 30, len: [0.075, 0.084, 0.012, 0.02, 0.01], cut: tips([0, 1.638], [0.5, 1.636], [0.8, 1.645], ...EAR, ...NECK), lift: 0.56, soft: 44, vol: 0.014, sw: 0.25, mess: 0.62, fade: 0.78, shave: 1.682 , skin: [1.6, 1.668]}),
  slick: S({ sex: 0, n: 300, w: 0.026, kinds: [0, 1, 0, 1, 0, 1], len: [0.12, 0.13, 0.075, 0.085, 0.04], cut: tips([0, 1.655], [0.95, 1.63], [1.5, 1.612], [2.2, 1.57], [3.2, 1.545]), lift: 0.42, soft: 70, vol: 0.006, pomp: 0.004, back: 1, slick: 1, mess: 0.05, jit: 0.08 }),
  pompadour: S({ sex: 0, n: 320, w: 0.027, kinds: [0, 1, 0, 1, 0, 2], len: [0.07, 0.15, 0.014, 0.022, 0.01], cut: tips([0, 1.67], [0.95, 1.645], [1.5, 1.63], [2.2, 1.59], [3.2, 1.567]), lift: 0.85, soft: 42, vol: 0.01, pomp: 0.022, back: 1, slick: 1, hold: 0.7, mess: 0.09, jit: 0.1, fade: 0.8, shave: 1.672 , skin: [1.6, 1.665]}),
  quiff: S({ sex: 0, n: 320, w: 0.023, kinds: [2, 1, 3, 1, 2, 3], len: [0.05, 0.096, 0.012, 0.018, 0.01], cut: tips([0, 1.675], [0.95, 1.645], [1.5, 1.63], [2.2, 1.59], [3.2, 1.567]), lift: 0.8, soft: 24, vol: 0.012, pomp: 0.016, back: 0.9, sw: 0.5, hold: 0.6, mess: 0.24, jit: 0.24, fade: 0.76, shave: 1.678 , skin: [1.6, 1.668]}),
  comma: S({ sex: 0, n: 260, w: 0.03, len: [0.125, 0.125, 0.03, 0.06, 0.02], cut: tips([0, 1.62], [0.45, 1.617], [0.7, 1.61], [0.95, 1.606], [1.3, 1.62], [1.6, 1.628], ...NECK), lift: 0.55, soft: 58, vol: 0.016, part: 0.03, pz: 0.5, mess: 0.12, jit: 0.12, fade: 0.8, shave: 1.652, out: -0.55, wave: 0.003 , skin: [1.59, 1.64]}),
  bowl: S({ sex: 0, n: 330, w: 0.026, kinds: [5, 5, 0, 5, 5, 0], len: [0.14, 0.14, 0.1, 0.12, 0.08], cut: tips([0, 1.636], [0.9, 1.633], [1.6, 1.626], [2.3, 1.612], [3.2, 1.606]), lift: 0.3, soft: 60, vol: 0.013, bang: 0.95, blunt: 1, mess: 0.05, jit: 0.02, fade: 0.76, shave: 1.63, skin: [1.605, 1.655]}),
  curlytop: S({ sex: 0, n: 420, w: 0.024, fringe: 24, len: [0.085, 0.09, 0.016, 0.02, 0.01], cut: tips([0, 1.648], [0.7, 1.648], ...EAR, ...NECK), lift: 0.5, soft: 34, vol: 0.02, sw: 0.2, mess: 0.8, curl: 0.0068, turns: 34, kinds: [3, 2, 1, 3, 2, 3], fade: 0.78, shave: 1.682 , skin: [1.6, 1.668]}),
  ringlets: S({ n: 380, w: 0.026, fringe: 18, len: [0.17, 0.13, 0.15, 0.17, 0.14], cut: tips([0, 1.622], [0.5, 1.605], [1.0, 1.56], [1.6, 1.535], [2.3, 1.505], [3.2, 1.49]), lift: 0.4, soft: 44, vol: 0.02, part: 0.01, pz: 0.3, mess: 0.4, curl: 0.0105, turns: 23, kinds: [3, 2, 1, 3, 2, 0] }),
  hightop: S({ sex: 0, n: 620, w: 0.024, len: [0.05, 0.05, 0.02, 0.02, 0.01], cut: tips([0, 1.66], [0.9, 1.65], [1.5, 1.64], [2.2, 1.6], [3.2, 1.56]), lift: 0.22, soft: 10, vol: 0.005, mess: 2.4, curl: 0.0055, turns: 80, puff: 0.05, shape: (D, r, p) => { const k = sstep(0.38, 0.62, D[1]), side = 0.079 / max(0.05, Math.hypot(D[0], D[2] * 0.82)), top = 0.152 / max(0.1, D[1]); return lerp(r, max(r, min(side, top, r + p * 1.3)), k); }, kinds: [3, 2, 3, 2, 3, 3], hat: 0, fade: 0.74, shave: 1.686 , skin: [1.6, 1.675]}),
  // ---- medium
  flow: S({ sex: 0, n: 280, w: 0.03, len: [0.17, 0.17, 0.12, 0.13, 0.09], cut: tips([0, 1.62], [0.7, 1.6], [1.2, 1.575], [1.7, 1.55], [2.3, 1.525], [3.2, 1.515]), lift: 0.62, soft: 52, vol: 0.014, pomp: 0.01, back: 0.86, slick: 0.6, mess: 0.2, jit: 0.18, wave: 0.006, out: 0.3 }),
  middle: S({ n: 260, w: 0.031, len: [0.19, 0.19, 0.13, 0.15, 0.11], cut: tips([0, 1.575], [0.6, 1.562], [1.1, 1.55], [1.6, 1.54], [2.2, 1.515], [3.2, 1.505]), lift: 0.42, vol: 0.013, part: 0.004, pz: 0.42, mess: 0.14, jit: 0.16, wave: 0.004, out: -0.3 }),
  mullet: S({ n: 300, w: 0.028, fringe: 22, len: [0.085, 0.09, 0.05, 0.12, 0.17], cut: tips([0, 1.632], [0.6, 1.628], [0.95, 1.624], [1.35, 1.618], [1.7, 1.6], [2.1, 1.51], [2.5, 1.455], [3.2, 1.44]), lift: 0.46, soft: 50, vol: 0.013, sw: 0.3, mess: 0.4, jit: 0.22, out: 0.35, wave: 0.004 }),
  modmullet: S({ sex: 0, n: 300, w: 0.024, fringe: 24, kinds: [2, 3, 1, 3, 0, 2], len: [0.075, 0.082, 0.02, 0.1, 0.13], cut: tips([0, 1.64], [0.7, 1.64], [1.2, 1.63], [1.7, 1.6], [2.2, 1.52], [2.6, 1.485], [3.2, 1.475]), lift: 0.54, soft: 42, vol: 0.013, sw: 0.25, mess: 0.55, jit: 0.24, out: 0.4, fade: 0.76, shave: sidesOnly(1.678, 1.56, 1.75, 2.15) , skin: [1.6, 1.668]}),
  curlymullet: S({ n: 400, w: 0.025, fringe: 24, len: [0.09, 0.09, 0.03, 0.13, 0.17], cut: tips([0, 1.644], [0.8, 1.64], [1.3, 1.62], [1.7, 1.59], [2.2, 1.49], [3.2, 1.455]), lift: 0.48, soft: 40, vol: 0.019, mess: 0.6, curl: 0.0072, turns: 32, kinds: [3, 2, 1, 3, 2, 3], fade: 0.78, shave: sidesOnly(1.668, 1.56, 1.75, 2.15) , skin: [1.6, 1.668]}),
  emo: S({ n: 300, w: 0.027, len: [0.19, 0.2, 0.12, 0.13, 0.12], cut: tips([0, 1.6], [3.2, 1.49]), cutS: both(tips([0, 1.598], [0.35, 1.582], [0.75, 1.558], [1.1, 1.545], [1.6, 1.535], [2.2, 1.5], [3.2, 1.488]), tips([0, 1.622], [0.4, 1.632], [0.8, 1.61], [1.1, 1.585], [1.6, 1.555], [2.2, 1.5], [3.2, 1.488])), lift: 0.28, soft: 66, vol: 0.0105, part: 0.046, pz: 0.95, mess: 0.13, jit: 0.24, kinds: [3, 1, 2, 3, 1, 3], out: 0.15 }),
  scene: S({ n: 330, w: 0.026, len: [0.13, 0.19, 0.15, 0.13, 0.16], cut: tips([0, 1.6], [3.2, 1.45]), cutS: both(tips([0, 1.6], [0.35, 1.585], [0.75, 1.555], [1.1, 1.53], [1.6, 1.51], [2.2, 1.48], [3.2, 1.47]), tips([0, 1.62], [0.4, 1.625], [0.8, 1.595], [1.1, 1.55], [1.6, 1.52], [2.2, 1.48], [3.2, 1.47])), lift: 0.36, soft: 46, vol: 0.0135, part: 0.042, pz: 0.85, mess: 0.3, jit: 0.34, kinds: [3, 1, 2, 3, 3, 2], out: 0.5, tails: { n: 34, a: [0.95, 3.0], y: [1.6, 1.66], len: 0.33, w: 0.62 } }),
  spikes: S({ sex: 0, n: 420, w: 0.015, kinds: [2, 3, 1, 2, 3, 2], len: [0.03, 0.03, 0.02, 0.022, 0.018], cut: tips([0, 1.665], [0.7, 1.66], ...EAR, ...NECK), lift: 0.6, soft: 20, vol: 0.005, mess: 0.4, spikes: spikesAll(), hat: 0 }),
  // ---- long
  layered: S({ n: 290, w: 0.031, len: [0.32, 0.27, 0.32, 0.36, 0.3], cut: tips([0, 1.52], [0.5, 1.5], [0.9, 1.44], [1.4, 1.37], [2.0, 1.31], [3.2, 1.27]), lift: 0.42, vol: 0.013, part: 0.006, pz: 0.05, mess: 0.18, jit: 0.34, wave: 0.006, out: 0.25 }),
  halfup: S({ n: 250, w: 0.027, half: 1.682, len: [0.2, 0.2, 0.2, 0.22, 0.18], cut: tips([0, 1.5], [1.0, 1.5], [1.6, 1.47], [2.2, 1.45], [3.2, 1.44]), bun: [[0, 1.732, -0.075, 0.029]], vol: 0.007, part: 0, pz: 0, frame: 1.6, mess: 0.12, jit: 0.18, wave: 0.005 }),
  manbun: S({ sex: 2, bun: [[0, 1.705, -0.103, 0.033]], vol: 0.006, w: 0.024, part: 0, pz: 0, frame: 1.6, mess: 0.12 }),
  topknot: S({ sex: 2, bun: [[0, 1.755, -0.035, 0.028]], vol: 0.006, w: 0.022, part: 0, pz: 0, mess: 0.1, fade: 0.74, shave: 1.68, half: 1.686, skin: [1.6, 1.672] }),
  lowpony: S({ tie: [[0, 1.602, -0.118, 0.2]], vol: 0.006, w: 0.024, part: 0, pz: 0, frame: 1.575, mess: 0.12 }),
  highpony: S({ tie: [[0, 1.722, -0.09, 0.36]], vol: 0.006, w: 0.024, part: 0, pz: 0, frame: 1.59, mess: 0.1 }),
  plaited: S({ tie: [[0, 1.612, -0.116, 0.36]], plait: 0.0165, vol: 0.006, w: 0.024, part: 0, pz: 0, frame: 1.58, mess: 0.12 }),
  // ---- twisted, plaited, matted
  cornrows: S({ n: 1, len: [0, 0, 0, 0, 0.13], rows: 9, ropes: { t: 2, r: 0.0066, n: 0, flat: 0.8 }, fade: 0.55, bare: 0.62, top: 1 }),
  cornshort: S({ n: 1, len: [0, 0, 0, 0, 0], rows: 11, zig: 0.09, ropes: { t: 2, r: 0.0056, n: 0, flat: 0.8 }, fade: 0.55, bare: 0.62, top: 1 }),
  braids: S({ n: 1, len: [0.34, 0.34, 0.3, 0.34, 0.28], cut: tips([0, 1.44], [0.6, 1.43], [1.0, 1.4], [1.6, 1.37], [3.2, 1.34]), ropes: { t: 2, r: 0.0048, n: 230, tip: 0.72 }, lift: 0.3, soft: 60, vol: 0.013, part: 0.003, pz: 0.1, mess: 0.06, jit: 0.06, bare: 0.7 }),
  twists: S({ sex: 0, n: 1, len: [0.085, 0.09, 0.055, 0.07, 0.05], cut: tips([0, 1.64], [0.6, 1.632], [1.1, 1.61], [1.6, 1.6], [2.2, 1.57], [3.2, 1.55]), ropes: { t: 1, r: 0.0052, n: 250, tip: 0.6 }, lift: 0.75, soft: 26, vol: 0.017, mess: 0.4, jit: 0.2, bare: 0.75 }),
  twistfade: S({ sex: 0, n: 1, len: [0.065, 0.072, 0.02, 0.03, 0.02], cut: tips([0, 1.655], [0.8, 1.655], ...EAR, ...NECK), ropes: { t: 1, r: 0.0052, n: 270, tip: 0.6 }, lift: 0.85, soft: 22, vol: 0.014, mess: 0.5, jit: 0.24, bare: 0.8, fade: 0.76, shave: 1.684 , skin: [1.6, 1.668]}),
  dreads: S({ n: 1, len: [0.24, 0.23, 0.2, 0.24, 0.2], cut: tips([0, 1.54], [0.6, 1.53], [1.0, 1.5], [1.6, 1.47], [3.2, 1.43]), ropes: { t: 3, r: 0.0068, n: 150, tip: 0.8, nc: 7 }, lift: 0.42, soft: 50, vol: 0.018, part: 0.004, pz: 0.12, mess: 0.16, jit: 0.16, bare: 0.75 }),
  dreadtop: S({ sex: 0, n: 1, len: [0.13, 0.14, 0.03, 0.09, 0.03], cut: tips([0, 1.6], [0.6, 1.6], [1.0, 1.59], [1.6, 1.6], [2.2, 1.56], [3.2, 1.55]), ropes: { t: 3, r: 0.0064, n: 170, tip: 0.8, nc: 7 }, lift: 0.6, soft: 40, vol: 0.018, mess: 0.3, jit: 0.22, bare: 0.8, fade: 0.76, shave: 1.676 , skin: [1.6, 1.668]}),
  // ---- up in the air
  fauxhawk: S({ sex: 0, n: 300, w: 0.018, kinds: [2, 3, 1, 3, 2, 3], len: [0.06, 0.06, 0.012, 0.02, 0.01], strip: 0.03, crest: (t) => 0.062 * lerp(1, 0.3, sstep(0.25, 0.95, t)), up: 0.8, lean: 0.1, lift: 0.9, soft: 24, vol: 0.004, mess: 0.5, fade: 0.72, skin: [1.6, 1.672] }),
  mohawk: S({ sex: 0, n: 250, w: 0.024, kinds: [0, 1, 2, 3, 0, 1], len: [0.11], strip: 0.013, crest: (t) => 0.118 * (0.72 + 0.28 * sin(min(1, t * 1.15 + 0.1) * PI)) * lerp(1, 0.62, sstep(0.7, 1, t)), up: 1, lift: 0.95, soft: 30, vol: 0.003, mess: 0.16, jit: 0.1, fade: 0.3, skin: [1.59, 1.66], hat: 0 }),
  longhawk: S({ n: 330, w: 0.028, len: [0.2], strip: 0.024, crest: (t) => lerp(0.17, 0.25, sstep(0.45, 0.95, t)), up: 0, sw: 1.1, back: 0.2, cut: tips([0, 1.58], [0.6, 1.56], [1.2, 1.55], [1.8, 1.5], [2.4, 1.43], [3.2, 1.41]), lift: 0.7, soft: 40, vol: 0.017, mess: 0.24, jit: 0.2, fade: 0.3, skin: [1.59, 1.66] }),
  liberty: S({ sex: 0, n: 0, spikes: spikesRow(8, 0.15, 0.021), strip: 0.012, len: [0.03], fade: 0.3, skin: [1.59, 1.66], top: 1, hat: 0 }),
  deathhawk: S({ n: 460, w: 0.026, kinds: [3, 1, 2, 3, 4, 3], len: [0.15], strip: 0.026, crest: (t) => lerp(0.125, 0.3, sstep(0.5, 0.92, t)), up: 1, stand: (t) => lerp(0.92, 0, sstep(0.42, 0.75, t)), cut: tips([0, 1.4], [3.2, 1.38]), lift: 0.95, soft: 34, vol: 0.02, mess: 0.75, jit: 0.4, fade: 0.3, skin: [1.59, 1.66], hat: 0 }),
});
export const cutOf = (id) => HAIR[id] || MORE[id];

// ---------------------------------------------------------------- dye
// at(l): how much of the second and of the third colour a lock carries. l: where it grows (a: angle,
// 0 front, right +; x, y, z metres), r, q: its own chance, lay: 0 under the rest .. 1 on top, tail:
// from under the rest or in a tail, skin: the short hair on the skin (own: beside a crest it keeps the
// colour it grows in: the third one is then -1)
// rings: [period, share, from this height down] m · tips: [from, soft] of its length · root: metres
// tips3: the same with the third colour · print: a drawing on short hair (paintPrint)
export const DYE = {
  plain: {},
  racoon: { at: (l) => [l.tail || (abs(l.a) > 0.55 && abs(l.a) < 1.3 && l.y > 1.65 && l.x < 0.05 && l.lay < 0.95) ? 1 : 0, 0], rings: [0.052, 0.5, 1.655] },
  coon3: { at: (l) => [l.tail ? 1 : 0, !l.tail && abs(l.a) < 1.2 && l.x > 0.03 && l.r > 0.45 ? 1 : 0], rings: [0.046, 0.46, 1.65] },
  coonlong: { at: (l) => [(abs(l.a) > 0.4 && abs(l.a) < 1.35) || (abs(l.a) > 2.0 && abs(l.a) < 2.6 && l.y < 1.7) ? 1 : 0, 0], rings: [0.06, 0.5, 1.62] },
  split: { at: (l) => [l.x > 0 ? 1 : 0, 0] },
  skunk: { at: (l) => [abs(l.x - 0.004) < 0.021 && l.y > 1.69 ? 1 : 0, 0] },
  sideskunk: { at: (l) => [l.x > 0.018 && l.x < 0.05 && l.z > -0.02 && l.y > 1.68 ? 1 : 0, 0] },
  money: { at: (l) => [abs(l.a) < 1.05 && l.z > 0.036 && l.y > 1.66 && abs(l.x) > 0.004 ? 1 : 0, 0] },
  halo: { at: (l) => [l.y > 1.682 && l.y < 1.71 ? 1 : 0, 0] },
  peek: { at: (l) => [l.y < 1.668 || l.tail ? 1 : 0, 0] },
  under: { at: (l) => [l.y < 1.655 && abs(l.a) > 1.15 ? 1 : 0, 0] },
  streaks: { at: (l) => [!l.skin && l.q < 0.26 ? 1 : 0, !l.skin && l.q > 0.86 ? 1 : 0] },
  panels: { at: (l) => { const k = Math.floor(((l.a + PI) / (2 * PI)) * 9 + 0.25 * sin(l.y * 90)) % 3; return [k === 1 ? 1 : 0, k === 2 ? 1 : 0]; } },
  dip: { tips: [0.56, 0.1] },
  frost: { at: (l) => [0, 0], tips: [0.5, 0.16] },
  roots: { root: [0.02, 0.022] },
  ghost: { root: [0.026, 0.012] },
  fire: { tips: [0.36, 0.22], tips3: [0.72, 0.2] },
  bands: { at: () => [1, 0], rings: [0.05, 0.5, 9] },
  leopard: { print: 'leopard' }, snow: { print: 'snow' }, zebra: { print: 'zebra' }, checker: { print: 'checker' }, tiger: { print: 'tiger' }, cow: { print: 'cow' },
  stars: { print: 'stars' }, hearts: { print: 'hearts' }, flames: { print: 'flames' }, bolts: { print: 'bolts' }, kisses: { print: 'kisses' }, daisies: { print: 'daisies' }, smileys: { print: 'smileys' }, web: { print: 'web' },
};
// the dye of every point: second colour, third colour, metres and share down the lock
export function dyeOf(m, id) {
  const D = DYE[id] || DYE.plain, n = m.n, O = new Float32Array(n * 4), K = (m.locks || []).map((l) => { const k = D.at ? D.at(l) : [0, 0]; return l.own ? [k[0], lerp(k[1], -1, l.own)] : k; }), X = m.hx;
  if (X) for (let i = 0; i < n; i++) { const k = K[X[i * 4]] || K[0] || [0, 0]; O[i * 4] = k[0]; O[i * 4 + 1] = k[1]; O[i * 4 + 2] = X[i * 4 + 1]; O[i * 4 + 3] = X[i * 4 + 2]; }
  return O;
}
export function ropeOf(m) { const O = new Float32Array(m.n), X = m.hx; if (X) for (let i = 0; i < m.n; i++) O[i] = X[i * 4 + 3]; return O; }
export const isRope = (id) => { const c = cutOf(id); return !!(c && (c.ropes || c.plait)); };
void cos; void clamp01;
