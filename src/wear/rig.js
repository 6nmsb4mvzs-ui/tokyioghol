// The one skeleton that the player and everybody in the streets share, and the two default bodies
// (a man and a woman) as cross-sections along the torso, the arms and the legs. The clothes are
// built from the same sections with some air in between, so any piece fits either body.
//
// The sections (and everything built on them) are drawn on a broad pattern; fit() below takes the
// finished pieces in to the slim figure, clothes and body together, so what fits the pattern fits
// the person. The bones are given for the slim figure.
//
// Metres; feet at the origin, facing +Z, +Y up. "L" bones sit at -X, "R" bones at +X (as in
// player/ik.js, whose dimensions these are). 1.73 m to the crown; people are scaled when drawn.
// Every rest rotation is the identity.
export const SHX = 0.158, HPX = 0.091;       // shoulder and hip joints, sideways from the middle
const PSH = 0.165, PHP = 0.1;               // the same on the pattern
// one grown hand in millimetres (wear/hands.js): the fingers from the index to the little one, their
// place towards the thumb, half width, knuckle, middle joint, last joint and tip down from the wrist;
// the thumb's joints [to the back, down, to the front]; metres per millimetre along and across
export const HAND = {
  C: [27.5, 9.5, -8.5, -25], HW: [8.3, 8.5, 8, 7], MCP: [82, 84, 79.5, 72], PIP: [126, 133, 125, 107], DIP: [151, 162, 153, 126], TIP: [176, 188, 179, 147],
  TH: [[-8, 22, 20], [-15, 58, 42], [-20, 89, 52], [-23, 117, 56]], LEN: 0.92, WID: [1.1, 0.98],
};
const HP = (x, sd, o, d, w) => [x + sd * o / 1000, 0.862 - d * 0.92 / 1000, -0.01 + w / 1000];
export const BONE_DEF = [
  ['root', null, 0, 0, 0], ['hips', 'root', 0, 0.95, 0], ['spine', 'hips', 0, 1.03, 0], ['chest', 'spine', 0, 1.22, 0],
  ['neck', 'chest', 0, 1.42, -0.008], ['head', 'neck', 0, 1.5, -0.004], ['hair', 'head', 0, 1.63, -0.02],
  ...[-1, 1].flatMap((sd) => {
    const s = sd < 0 ? 'L' : 'R', x = SHX * sd, H = HAND, p = (o, d, w) => HP(x, sd, o, d, w);
    return [
      ['cl' + s, 'chest', sd * 0.063, 1.39, -0.01],
      ['up' + s, 'cl' + s, x, 1.375, -0.01], ['lo' + s, 'up' + s, x, 1.105, -0.01], ['hand' + s, 'lo' + s, x, 0.862, -0.01],
      // the fingers: the index on its own, the other three together (knuckles, middle joints), the thumb
      ['i1' + s, 'hand' + s, ...p(-2.5, H.MCP[0], H.C[0])], ['i2' + s, 'i1' + s, ...p(-3, H.PIP[0], H.C[0])],
      ['f1' + s, 'hand' + s, ...p(-2.5, 80, -8)], ['f2' + s, 'f1' + s, ...p(-3, 125, -8)],
      ['t1' + s, 'hand' + s, ...p(...H.TH[0])], ['t2' + s, 't1' + s, ...p(...H.TH[1])],
      ['th' + s, 'hips', sd * HPX, 0.9, 0], ['sh' + s, 'th' + s, sd * HPX, 0.47, 0], ['ft' + s, 'sh' + s, sd * HPX, 0.08, 0], ['to' + s, 'ft' + s, sd * (HPX + 0.003), 0.024, 0.112],
    ];
  }),
  // what swings: a necklace on the chest, a chain at the right hip
  ['pend', 'chest', 0, 1.45, 0.012], ['hang', 'hips', 0.115, 0.96, 0.02],
];
// the player and the people of the story move every finger joint: these bones follow the ones above
// (fingers.js), the crowd's meshes are folded back onto them (CORE)
export const EXTRA_DEF = [-1, 1].flatMap((sd) => {
  const s = sd < 0 ? 'L' : 'R', x = SHX * sd, H = HAND, p = (o, d, w) => HP(x, sd, o, d, w), F = (n, f) => [[n + 1 + s, 'hand' + s, ...p(-2.5, H.MCP[f], H.C[f])], [n + 2 + s, n + 1 + s, ...p(-3, H.PIP[f], H.C[f])], [n + 3 + s, n + 2 + s, ...p(-3.8, H.DIP[f], H.C[f])]];
  return [F('i', 0)[2], ...F('m', 1), ...F('r', 2), ...F('p', 3), ['t3' + s, 't2' + s, ...p(...H.TH[2])]];
}).concat([['hairF', 'head', 0, 1.69, 0.06], ['hairL', 'head', -0.074, 1.625, -0.01], ['hairR', 'head', 0.074, 1.625, -0.01], ['hairB', 'head', 0, 1.625, -0.085], ['hairL2', 'hairL', -0.082, 1.49, 0.0], ['hairR2', 'hairR', 0.082, 1.49, 0.0], ['hairB2', 'hairB', 0, 1.49, -0.09],
  // the eyeballs; everybody's own place is set with the face (player/figure.js)
  ['eyeL', 'head', -0.0295, 1.62, 0.0576], ['eyeR', 'head', 0.0295, 1.62, 0.0576]]);
export const BONES = BONE_DEF.map((b) => b[0]);
export const NB = BONES.length;
export const BI = {};
BONES.forEach((n, i) => { BI[n] = i; });
const ALL = BONES.concat(EXTRA_DEF.map((b) => b[0])); ALL.forEach((n, i) => { BI[n] = i; });
export const CORE = ALL.map((n, i) => (i < NB ? i : /^hair/.test(n) ? BI.hair : /^eye/.test(n) ? BI.head : BI[(n[0] === 'i' ? 'i2' : n[0] === 't' ? 't2' : n[1] === '1' ? 'f1' : 'f2') + n[2]]));
export const PARENT = BONE_DEF.map((b) => (b[1] ? BI[b[1]] : -1));
export const REST = BONE_DEF.map((b) => [b[2], b[3], b[4]]);

export const TAU = Math.PI * 2;
export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// a table of rows [y, a, b, ...] read at y with a smooth curve through the rows (any order of y)
export function table(rows) {
  const R = rows.slice().sort((p, q) => q[0] - p[0]), n = R.length, w = R[0].length;
  return (y, out = new Array(w)) => {
    if (y >= R[0][0]) { for (let k = 0; k < w; k++) out[k] = R[0][k]; return out; }
    if (y <= R[n - 1][0]) { for (let k = 0; k < w; k++) out[k] = R[n - 1][k]; return out; }
    let i = 0;
    while (y < R[i + 1][0]) i++;
    const p1 = R[i], p2 = R[i + 1], p0 = R[Math.max(0, i - 1)], p3 = R[Math.min(n - 1, i + 2)];
    const h = p1[0] - p2[0], t = (p1[0] - y) / h, t2 = t * t, t3 = t2 * t;
    out[0] = y;
    for (let k = 1; k < w; k++) {
      // tangents limited so that the curve never overshoots its rows
      const d = p2[k] - p1[k];
      const m1 = tang(p1[k] - p0[k], p0[0] - p1[0], d, h) * h, m2 = tang(d, h, p3[k] - p2[k], p2[0] - p3[0]) * h;
      out[k] = (2 * t3 - 3 * t2 + 1) * p1[k] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[k] + (t3 - t2) * m2;
    }
    return out;
  };
}
function tang(d0, h0, d1, h1) {
  if (!(h0 > 0) || !(h1 > 0)) return 0;
  const a = d0 / h0, b = d1 / h1;
  if (a * b <= 0) return 0;
  return 3 * (h0 + h1) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b);
}

// ---------------------------------------------------------------- the two bodies (0 man, 1 woman)
// torso: y, half width, front, back, centre z
export const TORSO = [table([
  [1.478, 0.052, 0.052, 0.058, -0.009], [1.466, 0.075, 0.059, 0.068, -0.011], [1.454, 0.105, 0.064, 0.078, -0.013], [1.442, 0.135, 0.071, 0.086, -0.013], [1.428, 0.152, 0.08, 0.091, -0.012],
  [1.402, 0.162, 0.092, 0.097, -0.011], [1.365, 0.168, 0.103, 0.102, -0.008], [1.32, 0.17, 0.111, 0.104, -0.004], [1.27, 0.167, 0.112, 0.104, -0.001],
  [1.21, 0.158, 0.106, 0.099, 0], [1.14, 0.146, 0.099, 0.092, 0], [1.08, 0.1405, 0.096, 0.091, 0], [1.03, 0.144, 0.098, 0.098, 0],
  [0.98, 0.151, 0.102, 0.108, -0.001], [0.93, 0.157, 0.104, 0.117, -0.003], [0.885, 0.161, 0.1, 0.121, -0.004], [0.845, 0.164, 0.088, 0.114, -0.004],
  [0.805, 0.165, 0.066, 0.09, -0.004], [0.775, 0.165, 0.042, 0.055, -0.004],
]), table([
  [1.478, 0.0435, 0.044, 0.049, -0.009], [1.466, 0.062, 0.051, 0.06, -0.011], [1.454, 0.088, 0.056, 0.068, -0.012], [1.442, 0.116, 0.063, 0.076, -0.012], [1.428, 0.133, 0.071, 0.081, -0.012],
  [1.402, 0.144, 0.083, 0.087, -0.011], [1.365, 0.149, 0.094, 0.091, -0.008], [1.32, 0.149, 0.103, 0.092, -0.004], [1.278, 0.146, 0.106, 0.091, -0.001],
  [1.24, 0.14, 0.102, 0.088, 0], [1.195, 0.131, 0.094, 0.084, 0], [1.15, 0.122, 0.088, 0.08, 0], [1.1, 0.1175, 0.085, 0.08, 0], [1.05, 0.128, 0.088, 0.089, 0],
  [1.0, 0.148, 0.094, 0.103, -0.001], [0.95, 0.161, 0.099, 0.118, -0.003], [0.905, 0.169, 0.1, 0.124, -0.004], [0.86, 0.173, 0.092, 0.119, -0.004],
  [0.815, 0.175, 0.069, 0.094, -0.004], [0.78, 0.175, 0.044, 0.056, -0.004],
])];
// a body that has not grown up yet: a flat chest, a straighter waist (set while a figure is built)
let YOUNG = 0; export const useYoung = (v) => { YOUNG = v ? 1 : 0; }, young = () => YOUNG;
{ const grown = TORSO[1], g = (x, s) => Math.exp(-((x / s) ** 2)); TORSO[1] = (y, q) => { const r = grown(y, q); if (YOUNG) { q[2] -= 0.011 * g(y - 1.275, 0.07); q[1] += 0.004 * g(y - 1.1, 0.06); } return r; }; }
export const TORSO_E = 2.35;
// arm: y, lateral radius, front/back radius, outward shift, centre z (from the arm's bone line)
export const ARM = [table([
  [1.432, 0.016, 0.02, -0.02, 0], [1.424, 0.034, 0.038, -0.014, 0], [1.408, 0.047, 0.05, -0.008, 0], [1.38, 0.053, 0.057, -0.003, 0], [1.345, 0.054, 0.059, 0, 0],
  [1.29, 0.05, 0.055, 0, 0.001], [1.23, 0.045, 0.051, 0, 0.002], [1.17, 0.041, 0.046, 0, 0], [1.12, 0.038, 0.041, 0, -0.002], [1.095, 0.0385, 0.041, 0, -0.002],
  [1.055, 0.041, 0.043, 0, 0], [1.01, 0.04, 0.041, 0, 0.001], [0.95, 0.034, 0.0345, 0, 0], [0.9, 0.0275, 0.029, 0, 0], [0.866, 0.0235, 0.028, 0, 0], [0.85, 0.021, 0.0285, 0, 0.001],
]), table([
  [1.432, 0.013, 0.017, -0.024, 0], [1.424, 0.029, 0.033, -0.018, 0], [1.408, 0.041, 0.044, -0.012, 0], [1.38, 0.046, 0.05, -0.007, 0], [1.345, 0.0465, 0.051, -0.004, 0],
  [1.29, 0.043, 0.047, -0.002, 0], [1.23, 0.039, 0.043, 0, 0.001], [1.17, 0.0355, 0.039, 0, 0], [1.12, 0.033, 0.0355, 0, -0.001], [1.095, 0.0335, 0.0355, 0, -0.001],
  [1.055, 0.0355, 0.037, 0, 0], [1.01, 0.034, 0.0355, 0, 0], [0.95, 0.029, 0.03, 0, 0], [0.9, 0.0235, 0.0255, 0, 0], [0.866, 0.0205, 0.025, 0, 0], [0.85, 0.0185, 0.0255, 0, 0.001],
])];
// the shoulder: rings that turn from the armhole (standing upright) to the hanging arm:
// nominal height, outer point x y, inner point x y, half depth
export const SHOULDER = [[
  [1.432, 0.115, 1.4495, 0.12, 1.325, 0.07], [1.416, 0.1545, 1.4405, 0.123, 1.308, 0.076], [1.39, 0.1925, 1.4225, 0.123, 1.292, 0.0745],
  [1.355, 0.2185, 1.3885, 0.121, 1.276, 0.069], [1.31, 0.2305, 1.3415, 0.1175, 1.259, 0.062], [1.262, 0.227, 1.277, 0.1165, 1.238, 0.056],
], [
  [1.432, 0.103, 1.448, 0.108, 1.326, 0.06], [1.416, 0.1375, 1.438, 0.1105, 1.309, 0.0645], [1.39, 0.171, 1.4185, 0.1115, 1.293, 0.063],
  [1.355, 0.1975, 1.3845, 0.112, 1.277, 0.058], [1.31, 0.211, 1.338, 0.113, 1.262, 0.052], [1.262, 0.2105, 1.276, 0.1165, 1.24, 0.047],
]].map(table);
// leg: y, outer, inner, front, back (from the leg's bone line), centre z
export const LEG = [table([
  [0.93, 0.062, 0.07, 0.08, 0.09, -0.004], [0.88, 0.066, 0.082, 0.088, 0.096, -0.004], [0.82, 0.068, 0.084, 0.087, 0.092, -0.003], [0.74, 0.07, 0.079, 0.083, 0.082, 0],
  [0.65, 0.072, 0.07, 0.077, 0.071, 0.003], [0.56, 0.063, 0.06, 0.068, 0.061, 0.004], [0.5, 0.057, 0.056, 0.062, 0.056, 0.004], [0.46, 0.055, 0.055, 0.059, 0.055, 0.002],
  [0.41, 0.053, 0.052, 0.052, 0.059, -0.002], [0.35, 0.055, 0.052, 0.049, 0.066, -0.006], [0.29, 0.051, 0.048, 0.046, 0.061, -0.007], [0.22, 0.043, 0.04, 0.041, 0.048, -0.006],
  [0.15, 0.035, 0.034, 0.036, 0.038, -0.005], [0.1, 0.034, 0.033, 0.036, 0.037, -0.006], [0.07, 0.036, 0.035, 0.042, 0.042, -0.004],
]), table([
  [0.93, 0.07, 0.074, 0.08, 0.092, -0.004], [0.88, 0.076, 0.087, 0.09, 0.1, -0.004], [0.82, 0.078, 0.088, 0.089, 0.095, -0.003], [0.74, 0.077, 0.081, 0.085, 0.084, 0],
  [0.65, 0.073, 0.07, 0.077, 0.071, 0.003], [0.56, 0.06, 0.058, 0.065, 0.058, 0.004], [0.5, 0.053, 0.052, 0.058, 0.052, 0.004], [0.46, 0.051, 0.05, 0.055, 0.051, 0.002],
  [0.41, 0.049, 0.047, 0.048, 0.055, -0.002], [0.35, 0.05, 0.047, 0.045, 0.061, -0.006], [0.29, 0.046, 0.043, 0.042, 0.055, -0.007], [0.22, 0.038, 0.036, 0.037, 0.043, -0.006],
  [0.15, 0.031, 0.03, 0.032, 0.034, -0.005], [0.1, 0.0305, 0.0295, 0.033, 0.034, -0.006], [0.07, 0.033, 0.032, 0.039, 0.039, -0.004],
])];

// a point on a ring: angle a from the front (0), +PI/2 = +X; radii per side, superellipse e
export function ringPt(cx, y, cz, rxR, rxL, rf, rb, a, e = 2, k = 1) {
  const s = Math.sin(a), c = Math.cos(a);
  const sx = e === 2 ? s : Math.sign(s) * Math.pow(Math.abs(s), 2 / e), sz = e === 2 ? c : Math.sign(c) * Math.pow(Math.abs(c), 2 / e);
  return [cx + (s > 0 ? rxR : rxL) * sx * k, y, cz + (c > 0 ? rf : rb) * sz * k];
}

// ---------------------------------------------------------------- weights
const W1 = (b) => [[b, 1]];
// blend between bones by height: anchors ascending [[y, bone], ...]
export function byHeight(anchors) {
  return (y) => {
    if (y <= anchors[0][0]) return W1(anchors[0][1]);
    for (let k = 0; k < anchors.length - 1; k++) {
      const [y0, b0] = anchors[k], [y1, b1] = anchors[k + 1];
      if (y <= y1) { if (b0 === b1) return W1(b0); const t = sstep(y0, y1, y); return [[b0, 1 - t], [b1, t]]; }
    }
    return W1(anchors[anchors.length - 1][1]);
  };
}
const TW = byHeight([[0.95, 'hips'], [1.05, 'spine'], [1.15, 'spine'], [1.27, 'chest'], [1.45, 'chest'], [1.5, 'neck']]);
// the torso: hips to chest by height; the top of the shoulders goes with the shoulder girdles
// and, towards the arm, a little with the arm itself
export function torsoW(p) {
  const b = TW(p[1]);
  const w = sstep(0.06, 0.15, Math.abs(p[0])) * sstep(1.25, 1.39, p[1]) * 0.9;
  if (w <= 0) return b;
  const s = p[0] < 0 ? 'L' : 'R', u = sstep(0.12, 0.19, Math.abs(p[0])) * sstep(1.16, 1.28, p[1]) * 0.35 * w;
  return b.map(([n, v]) => [n, v * (1 - w)]).concat([['cl' + s, w - u], ['up' + s, u]]);
}
export function armW(s) {
  const f = byHeight([[0.835, 'hand' + s], [0.885, 'lo' + s], [1.05, 'lo' + s], [1.16, 'up' + s], [1.375, 'up' + s], [1.45, 'cl' + s]]);
  return (y) => f(y);
}
export function legW(s) {
  return byHeight([[0.05, 'ft' + s], [0.13, 'sh' + s], [0.4, 'sh' + s], [0.535, 'th' + s], [0.86, 'th' + s], [0.97, 'hips']]);
}

// ---------------------------------------------------------------- from the pattern to the slim figure
// torso: y, width, depth; arms and legs: y, thickness round the bone. Per body.
const FT = [table([[1.56, 1, 1], [1.535, 1.04, 1.02], [1.5, 1.04, 1.0], [1.47, 1.0, 0.94], [1.43, 0.91, 0.87], [1.4, 0.9, 0.85], [1.3, 0.875, 0.83], [1.2, 0.85, 0.83], [1.1, 0.835, 0.83], [1.0, 0.84, 0.83], [0.9, 0.86, 0.83], [0.75, 0.88, 0.85], [0.4, 0.9, 0.88]]),
  table([[1.56, 1, 1], [1.535, 1.02, 1.01], [1.5, 1.0, 0.98], [1.47, 0.96, 0.92], [1.43, 0.89, 0.87], [1.4, 0.885, 0.86], [1.3, 0.87, 0.85], [1.2, 0.845, 0.83], [1.1, 0.83, 0.82], [1.0, 0.845, 0.82], [0.9, 0.865, 0.82], [0.75, 0.875, 0.84], [0.4, 0.9, 0.88]])];
const FA = [table([[1.44, 0.8], [1.3, 0.78], [1.1, 0.83], [0.95, 0.86], [0.86, 0.93], [0.8, 0.95]]), table([[1.44, 0.78], [1.3, 0.77], [1.1, 0.83], [0.95, 0.87], [0.86, 0.94], [0.8, 0.96]])];
const FL = [table([[0.9, 0.84], [0.7, 0.83], [0.47, 0.84], [0.3, 0.84], [0.14, 0.88], [0.09, 0.96]]), table([[0.9, 0.84], [0.7, 0.82], [0.47, 0.84], [0.3, 0.84], [0.14, 0.88], [0.09, 0.96]])];
const GROUP = ALL.map((n) => { const s = n.endsWith('L') ? -1 : n.endsWith('R') ? 1 : 0; return s && !/^(cl|hair|eye)/.test(n) ? (/^(th|sh|ft|to)[LR]/.test(n) ? 2 : 1) * s : 0; });
const ft = [], fa = [], fl = [];
// P: points, SI / SW: four bones per point; changes P
export function fit(sex, P, SI, SW) {
  const n = P.length / 3;
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    let wx = 0, wz = 0;
    for (let q = 0; q < 4; q++) {
      const w = SW[i * 4 + q]; if (!w) continue;
      const g = GROUP[SI[i * 4 + q]], sd = Math.sign(g);
      if (!g) { if (y < 1.56) { FT[sex](y, ft); wx += w * x * ft[1]; wz += w * (-0.005 + (z + 0.005) * ft[2]); } else { wx += w * x; wz += w * z; } }
      else if (g * sd === 1) { FA[sex](y, fa); wx += w * (sd * SHX + (x - sd * PSH) * fa[1]); wz += w * (-0.01 + (z + 0.01) * fa[1]); }
      else { FL[sex](y, fl); wx += w * (sd * HPX + (x - sd * PHP) * fl[1]); wz += w * (y < 0.14 ? z * fl[1] : -0.002 + (z + 0.002) * fl[1]); }
    }
    P[i * 3] = wx; P[i * 3 + 2] = wz;
  }
}
// a point of the trunk (straps and bags that are not part of a garment)
export const fitTrunk = (sex, p) => { if (p[1] >= 1.56) return p; FT[sex](p[1], ft); return [p[0] * ft[1], p[1], -0.005 + (p[2] + 0.005) * ft[2]]; };
