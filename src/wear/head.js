// The head: a skull with a sculpted face, real eyelids over eyeballs that turn, lips that part.
// Everything is measured in millimetres on one plain face ("canonical": X sideways from the middle,
// Y up from the height 1.6 m); the painter (face.js) uses the same outlines, so a painted lip lies
// exactly on the modelled one. What makes somebody look like themselves (a longer nose, a narrow
// jaw, large eyes) is a list of numbers, "shape", that moves the finished points.
// Expressions are kept as offsets for every point (blink, jaw, smile ...) and mixed when drawn.
import { TAU, clamp01, lerp, sstep, table } from './rig.js';

const { abs, sin, cos, exp, max, min, sqrt, pow, sign, PI } = Math;
const g = (v, c, s) => exp(-(((v - c) / s) ** 2));
const mm = (v) => (v - 1.6) * 1000;

// ---------------------------------------------------------------- the plain egg
// rings from the crown to the jaw: y, centre z, half width, front, back
export const HEAD = [table([
  [1.7263, -0.018, 0.01, 0.012, 0.014], [1.7227, -0.018, 0.032, 0.036, 0.042], [1.7128, -0.017, 0.0505, 0.057, 0.067], [1.6948, -0.015, 0.0628, 0.074, 0.0855], [1.6714, -0.012, 0.0688, 0.0845, 0.0955],
  [1.6462, -0.009, 0.0702, 0.0885, 0.0975], [1.622, -0.007, 0.0694, 0.0868, 0.0935], [1.6, -0.004, 0.0678, 0.0838, 0.085], [1.58, 0, 0.0642, 0.0802, 0.0735], [1.562, 0.006, 0.0588, 0.0745, 0.061],
  [1.548, 0.0115, 0.0522, 0.0688, 0.051], [1.537, 0.0165, 0.0446, 0.0635, 0.044], [1.5285, 0.0208, 0.0352, 0.0575, 0.039], [1.522, 0.0235, 0.0245, 0.0472, 0.033], [1.5185, 0.0248, 0.0105, 0.025, 0.024],
]), table([
  [1.7218, -0.018, 0.01, 0.012, 0.014], [1.7182, -0.018, 0.032, 0.036, 0.042], [1.7083, -0.017, 0.0498, 0.0565, 0.066], [1.6903, -0.015, 0.0618, 0.0738, 0.0845], [1.6669, -0.012, 0.0675, 0.0845, 0.094],
  [1.6435, -0.009, 0.0684, 0.0876, 0.095], [1.62, -0.007, 0.0672, 0.0855, 0.0905], [1.6, -0.004, 0.0652, 0.0826, 0.081], [1.581, 0.0005, 0.0608, 0.0782, 0.069], [1.565, 0.0065, 0.0541, 0.0725, 0.0575],
  [1.552, 0.0125, 0.0468, 0.0662, 0.048], [1.5415, 0.018, 0.0383, 0.0604, 0.041], [1.5335, 0.0225, 0.0288, 0.0542, 0.036], [1.5275, 0.025, 0.0192, 0.0445, 0.031], [1.5245, 0.026, 0.0085, 0.023, 0.023],
])];
// how square the front is at each height: broad at the brow and the eyes, pointed at the chin
const ROUND = table([[1.7, 2.15], [1.645, 2.42], [1.615, 2.5], [1.585, 2.3], [1.56, 2.05], [1.53, 1.95], [1.51, 2]]);
// the heights of the features (the painter uses the same) and the middle of the eye, sideways
export const FEAT = [
  { eye: 1.6178, ex: 0.0312, tip: 1.5898, base: 1.5803, mouth: 1.5612, chin: 1.5335 },
  { eye: 1.6165, ex: 0.0308, tip: 1.5912, base: 1.5822, mouth: 1.5636, chin: 1.5392 },
];

// ---------------------------------------------------------------- outlines shared with the painter
// eyes: half width, upper and lower height, how much the outer corner is lifted, fold of the lid,
// where the upper line is highest (-1 nose .. 1 temple)
export const EYES = [
  { w: 16, u: 7.4, l: 4.8, t: 1.3, f: 1, p: -0.08 }, { w: 17, u: 6.7, l: 4.3, t: 3.2, f: 1, p: 0.12 }, { w: 15.8, u: 8.6, l: 5.6, t: 0.6, f: 1, p: -0.05 }, { w: 16.4, u: 6.1, l: 4.2, t: 2.2, f: 0, p: 0.02 },
];
const hump = (u, p, a, b) => { const v = u < p ? (u - p) / (1 + p) : (u - p) / (1 - p); return pow(max(0, 1 - pow(abs(v), a)), b); };
// f: a face ({ sex, eye, size, sad, smile }); returns the outline: line(u, top) in mm from the eye's middle
export function eyeOf(f) {
  const E = EYES[f.eye || 0], k = f.size || 1, W = f.sex, w = E.w * (0.55 + 0.45 * k) * (W ? 1 : 0.97), u = E.u * k * (W ? 1.04 : 0.88), l = E.l * k * (W ? 1.02 : 0.94), t = E.t * (W ? 1 : 0.7);
  const mid = (q) => lerp(-1.6, t, (q + 1) / 2) - 0.5 * (1 - q * q);
  return { w, u, l, t, fold: E.f, mid, line: (q, top) => mid(q) + (top ? u * hump(q, E.p, 2.2, 0.78) : -l * hump(q, 0.22, 2, 0.92)) };
}
// lips: half width, the line between them, the upper and the lower border, at u = -1 .. 1
export function lipsOf(f) {
  const W = f.sex, F = f.full || 1, w = (W ? 19.6 : 22.6) * (f.wide || 1), uh = 6.6 * F * (W ? 1 : 0.8), lh = 8.4 * F * (W ? 1 : 0.86), c = 1.5;
  const line = (u) => c * pow(abs(u), 2.6) - 0.7 * g(abs(u), 0.42, 0.24) + 0.5 * g(u, 0, 0.16);
  return { w, uh, lh, line, up: (u) => line(u) + uh * pow(max(0, 1 - pow(abs(u), 1.75)), 0.86) * (1 - 0.17 * g(u, 0, 0.12) + 0.05 * g(abs(u), 0.24, 0.12)), low: (u) => line(u) - lh * pow(max(0, 1 - pow(abs(u), 2.2)), 0.8) };
}

// ---------------------------------------------------------------- the sculpture
// how far the nose stands out along its ridge, from the root to the lip (mm from the tip, mm)
const RIDGE = [table([[46, 0], [38, 0], [31, 0.7], [25, 3.4], [17, 8], [9, 12.6], [3, 16.4], [0, 17.3], [-2.6, 16.6], [-5.4, 13.6], [-8.2, 8.6], [-11, 3.4], [-15, 0]]), table([[44, 0], [36, 0], [29, 0.5], [23, 2.4], [16, 5.7], [9, 9.7], [3, 14], [0, 15.2], [-2.4, 14.7], [-5, 12], [-7.6, 7.4], [-10.4, 2.6], [-14, 0]])];
const PLAIN = {};
let CUR = PLAIN;
// the numbers of one person: everything built until the next call uses them
export const useShape = (s) => { CUR = s || PLAIN; };
const rq = [], eq = [], hq = [];
const OPEN = [eyeOf({ sex: 0 }), eyeOf({ sex: 1 })], MOUTH = [lipsOf({ sex: 0 }), lipsOf({ sex: 1 })];
let eyeCur = null, lipCur = null;
export const useFace = (f) => { CUR = (f && f.shape) || PLAIN; eyeCur = f ? eyeOf(f) : null; lipCur = f ? lipsOf(f) : null; };
// the eyeball: radius, and where its middle lies (its front looks a little outwards, like the face)
export const BALL = 21.5;
const ballX = (sex) => FEAT[sex].ex * 1000 - 2.6;
const ballC = [null, null];
function egg(sex, a, y) {
  HEAD[sex](y, hq);
  const s = sin(a), c = cos(a), ef = 2 / ROUND(y, eq)[1];
  return [hq[2] * sign(s) * pow(abs(s), c > 0 ? lerp(2 / 2.1, ef, min(1, c * 3)) : 2 / 2.1), hq[1] + (c > 0 ? hq[3] * pow(c, ef) : -hq[4] * pow(-c, 2 / 2.1))];
}
export function ballAt(sex) {
  if (!ballC[sex]) { const e = 0.0312, F = FEAT[sex]; let lo = 0, hi = 1.4; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (egg(sex, m, F.eye)[0] < e) lo = m; else hi = m; } ballC[sex] = [ballX(sex), mm(F.eye) + 0.6, egg(sex, lo, F.eye)[1] * 1000 - 3.6 - BALL]; }
  return ballC[sex];
}
// what the features add in front of the egg, in mm; X, Y in mm; z0: the egg there; open: the outline of the eye
function face(sex, X0, Y, z0) {
  const X = abs(X0), F = FEAT[sex], W = sex, S = CUR, ey = mm(F.eye), ex = F.ex * 1000, ty = mm(F.tip), ny = mm(F.base), my = mm(F.mouth), cy = mm(F.chin);
  let d = 0;
  // forehead and brow, temples
  d += (W ? 0.6 : 3) * (1 + (S.brow || 0)) * g(Y, ey + 18, 7) * g(X, 25, 21); d += (W ? 0 : 1) * g(Y, ey + 16, 6) * g(X, 0, 12);
  d -= 2 * g(X, 58, 14) * g(Y, ey + 24, 18);
  // sockets: deepest at the root of the nose, then out over the cheek bone
  d -= (W ? 4.4 : 5.8) * g(X, ex - 4, 17) * g(Y, ey + 2.5, 11.5); d -= 2.4 * g(X, 15.5, 5.5) * g(Y, ey + 2, 9);
  // cheek bones, the hollow below, the fold from the nose, the muzzle
  d += (W ? 2.8 : 2.6) * (1 + (S.cheek || 0)) * g(X, 45, 16) * g(Y, -3, 12); d += (W ? 1.6 : 0.6) * g(X, 32, 13) * g(Y, -8, 11);
  d -= (W ? 2 : 3) * (1 + (S.hollow || 0)) * g(X, 46, 13) * g(Y, -33, 14);
  d -= 1 * g(X - (ny - Y) * 0.42, 17.5, 4.4) * sstep(ny + 8, ny, Y) * sstep(my - 4, my + 6, Y);
  d += 2.6 * g(X, 0, 20) * g(Y, my + 3, 13);
  // the nose: a ridge down to the tip, side walls, wings, the bar between the nostrils
  const n = Y - ty;
  if (n < 46 && n > -15 && X < 32) {
    const h = RIDGE[sex](n, rq)[1] * (1 + (S.nose || 0)), t = clamp01((34 - n) / 34), b = lerp(5.4, W ? 7.6 : 8.8, t * t * t) * (1 + (S.noseW || 0) * 0.7);
    d += h * (0.8 * exp(-pow(X / b, 2.3)) + 0.2 * exp(-pow(X / (b * 2.1), 2)));
    d += (S.hump || 0) * 2.4 * g(n, 19, 6) * exp(-pow(X / 5, 2));
    const wx = (W ? 9.7 : 11.7) * (1 + (S.noseW || 0));
    d += (W ? 6.4 : 7.6) * g(X, wx - 0.8, 4.6) * g(n, -4, 4.8); d -= 1.5 * g(X, wx + 5, 2.8) * g(n, -3, 6); d -= 1.3 * g(X, wx * 0.62, 2.2) * g(n, 1.5, 4.5);
    d -= 2.4 * g(X, wx * 0.52, 2.5) * g(n, -9, 2.2);
  }
  // lips: a fuller lower one, the line between them, the groove under the nose, the dip under the lip
  const L = lipCur || MOUTH[sex], u = X / L.w, M = Y - my, f = L.uh / (W ? 6.6 : 5.3);
  if (u < 1.5) {
    const lw = exp(-pow(u / 0.86, 3)), lu = L.up(min(1, u)), ll = L.low(min(1, u)), ln = L.line(min(1, u));
    d += lw * ((W ? 4 : 3) * f * g(M, lerp(ln, lu, 0.52), max(1.6, (lu - ln) * 0.62)) + (W ? 4.8 : 3.8) * f * g(M, lerp(ln, ll, 0.5), max(1.8, (ln - ll) * 0.58)) - 1.8 * g(M, ln, 1.5));
    d += 0.7 * lw * g(M, lu + 0.6, 1.1);
  }
  d -= 1.1 * g(X, 0, 2.8) * sstep(my + L.uh * 0.9, my + L.uh + 2, Y) * sstep(ny, ny - 4, Y); d -= 2.9 * g(X, 0, 15) * g(M, -L.lh - 4.6, 4); d -= 1.7 * g(X, L.w + 2, 4) * g(M, 0, 5);
  // chin
  d += (W ? 3.4 : 4.8) * (1 + (S.chin || 0)) * g(X, 0, W ? 12 : 16) * g(Y, cy, 9);
  // the lids lie on the eyeball; above them the fold, and the skin under the brow hangs over it
  const c = ballAt(sex), O = eyeCur || OPEN[sex], q = (X - ex) / O.w, yy = Y - ey, m1 = O.mid(max(-1, min(1, q)));
  const out = abs(q) <= 1 ? max(yy - O.line(q, 1), O.line(q, 0) - yy) : sqrt(((abs(q) - 1) * O.w) ** 2 + (yy - m1) ** 2), upper = yy > m1;
  const reach = upper ? 8 : 6.5;
  if (out < reach + 3 && X > ex - O.w - 9) {
    const rx = X - c[0], ry = Y - c[1], r2 = min(rx * rx + ry * ry, BALL * BALL * 0.86), zb = c[2] + sqrt(BALL * BALL - r2) + 1.15;
    let k = 1 - sstep(1.2, reach, out); if (abs(q) > 1) k *= 1 - sstep(0, 7, (abs(q) - 1) * O.w);
    const up = upper ? sstep(1.02, 0.7, abs(q)) : 0, fy = O.fold ? 3.1 : 2.1;
    d = lerp(d, zb - z0, k) + up * (O.fold ? -1.25 * g(out, fy, 0.95) + 0.9 * g(out, fy + 2.4, 1.7) : 0.9 * g(out, fy, 1.5)) - (upper ? 0 : 0.55 * sstep(1.1, 0.8, abs(q)) * g(out, 5.6, 1.6));
  }
  return d;
}
// a person's own proportions: moves a finished point (metres)
function warp(sex, p) {
  const S = CUR; if (S === PLAIN || p[2] < -0.03) return p;
  const F = FEAT[sex], X = p[0] * 1000, Y = mm(p[1]), ax = abs(X), sd = sign(X), fr = sstep(-0.03, 0.03, p[2]), ey = mm(F.eye), ex = F.ex * 1000, ty = mm(F.tip), my = mm(F.mouth), low = sstep(4, -48, Y);
  let x = X, y = Y, z = p[2] * 1000;
  if (S.jaw) x *= 1 + S.jaw * 0.16 * low * fr;                                                       // broad or narrow below
  if (S.long) y += S.long * 7 * sstep(8, -70, Y) * -1 * fr;                                               // long or short face
  if (S.eyeD) x += sd * S.eyeD * 2.4 * g(ax, ex, 22) * g(Y, ey, 22); if (S.eyeY) y += S.eyeY * 3 * g(ax, ex, 26) * g(Y, ey + 4, 22);
  if (S.tilt) y += S.tilt * (ax - ex) * 0.1 * g(ax, ex, 24) * g(Y, ey + 4, 18);
  if (S.noseL) y -= S.noseL * 4 * g(ax, 0, 15) * g(Y, ty - 4, 12); if (S.tip) y += S.tip * 2.6 * g(ax, 0, 9) * g(Y, ty, 7);
  if (S.mouthY) y += S.mouthY * 3 * g(ax, 0, 30) * g(Y, my, 13);
  if (S.point) x *= 1 - S.point * 0.2 * g(Y, mm(F.chin) - 4, 18) * fr;
  if (S.fat) { const k = S.fat * 5 * g(Y, -34, 28) * sstep(12, 40, ax) * fr; x += sd * k; z += k * 0.35; }
  return [x / 1000, y / 1000 + 1.6, z / 1000];
}
// a point of the head at angle a (0 front, PI/2 ear, PI back) and height y; out: that far off the
// skin, k: how much of the features
export function headPoint(sex, a, y, out = 0, k = 1) {
  HEAD[sex](y, hq);
  const s = sin(a), c = cos(a), ef = 2 / ROUND(y, eq)[1];
  const x = (hq[2] + out) * sign(s) * pow(abs(s), c > 0 ? lerp(2 / 2.1, ef, min(1, c * 3)) : 2 / 2.1), z = hq[1] + (c > 0 ? (hq[3] + out) * pow(c, ef) : -(hq[4] + out) * pow(-c, 2 / 2.1));
  // the jaw rises towards the ears
  const rise = sstep(1.6, 1.53, y) * (0.015 * sstep(0.72, 0.05, c) + 0.044 * sstep(-0.3, -0.9, c));
  const f = c > 0 && k ? (face(sex, x * 1000, mm(y), z * 1000) / 1000) * k * sstep(0.1, 0.42, c) : 0;
  return warp(sex, [x, y + rise, z + f]);
}
// the angle at which the head is x wide at height y
function angleAt(sex, x, y) { let lo = 0, hi = 1.5; const X = abs(x); for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (egg(sex, m, y)[0] < X) lo = m; else hi = m; } return sign(x) * lo; }
// a point of the face, given in mm on the plain face
export const facePoint = (sex, X, Y) => headPoint(sex, angleAt(sex, X / 1000, Y / 1000 + 1.6), Y / 1000 + 1.6);

// ---------------------------------------------------------------- the picture of the head
// the upper four fifths: the skin, the face gets most of the width; below: eyeball, lashes, teeth
const FU = table([[PI, 0.5], [2.2, 0.482], [1.5, 0.445], [1.15, 0.395], [0.8, 0.3], [0.4, 0.157], [0, 0], [-0.4, -0.157]]), T2 = [];
export const FACE_H = 0.8;
export const headU = (a) => 0.5 + sign(a) * FU(abs(a), T2)[1];
export const HEAD_V = [1.71, 1.511];
export const headV = (y) => clamp01((HEAD_V[0] - y) / (HEAD_V[0] - HEAD_V[1])) * FACE_H;
export const faceUV = (sex, x, y) => [headU(angleAt(sex, x, y)), ((HEAD_V[0] - y) / (HEAD_V[0] - HEAD_V[1])) * FACE_H];
// [left, top, width, height] of the small pictures; the eye's covers EYE_R mm round the pupil
export const TILE = { eye: [0, 0.8, 0.2, 0.2], lash: [0.2, 0.8, 0.3, 0.1], lash2: [0.2, 0.9, 0.3, 0.1], teeth: [0.5, 0.8, 0.25, 0.1], dark: [0.5, 0.9, 0.1, 0.1], rim: [0.62, 0.9, 0.08, 0.1], tongue: [0.72, 0.9, 0.12, 0.1] };
export const EYE_R = 21;
const tile = (t, u, v) => { const T = TILE[t], e = 0.006; return [T[0] + lerp(e, T[2] - e, u), T[1] + lerp(e, T[3] - e, v)]; };

// ---------------------------------------------------------------- expressions
export const MORPHS = ['blink', 'squint', 'wide', 'jaw', 'smile', 'sad', 'pucker', 'browUp', 'browIn', 'lookX', 'lookY'];
// how far a point of the skin moves (mm). t: 1 upper lip side, -1 lower side, 0 elsewhere; s: how far from the lip line (0 .. 1)
function express(sex, X, Y, Z, t, s, out) {
  const F = FEAT[sex], ax = abs(X), sd = sign(X) || 1, ey = mm(F.eye), ex = F.ex * 1000, my = mm(F.mouth), L = lipCur || MOUTH[sex], w = L.w, by = ey + 17, front = sstep(-10, 25, Z);
  const jaw = (k) => { const a = 0.2 * k, dy = Y + 6, dz = Z + 2, c = cos(a), n = sin(a); return [0, dy * c - dz * n - dy, dz * c + dy * n - dz]; };
  // the lower jaw turns; the cheeks follow a little
  const ramp = sstep(my + 12, my - 14, Y) * sstep(-6, 26, Z) * lerp(1, 0.75, sstep(20, 52, ax)), taper = sstep(1.02, 0.5, ax / w), wj = t ? lerp(t < 0 ? lerp(0.34, 1, taper) : lerp(0.34, 0, taper), ramp, pow(s, 1.4)) : lerp(0.34, ramp, s);
  const corner = g(ax, w, 9) * g(Y, my, 9), J = jaw(wj); J[0] = -sd * 1.6 * wj * corner; if (t > 0) J[1] += 0.9 * (1 - s) * taper;
  out.jaw = J;
  const c2 = g(ax, w - 1, 11) * g(Y, my, 12), ck = g(ax, 40, 15) * g(Y, my + 22, 13);
  out.smile = [sd * (3.6 * c2 + 1 * ck), 4.2 * c2 + 2.4 * ck - (t < 0 ? 0.5 : 0) * g(ax, 0, 12) * g(Y, my, 9), -2.6 * c2 + 2 * ck];
  out.sad = [-sd * 1 * c2, -3.6 * c2 + 3.8 * g(ax, 14, 9) * g(Y, by, 9) - 1 * g(ax, 44, 10) * g(Y, by, 9) + 1 * g(ax, 0, 14) * g(Y, my - 12, 9), 0];
  const pk = g(Y, my, 13) * sstep(34, 10, ax); out.pucker = [-X * 0.3 * pk, (t > 0 ? 0.8 : t < 0 ? -0.8 : 0) * pk, 4.2 * pk * g(ax, 0, 18)];
  const br = g(Y, by + 1, 11) * sstep(66, 50, ax) * front; out.browUp = [0, 5 * br, 0.4 * br];
  const bi = g(ax, 15, 11) * g(Y, by, 10); out.browIn = [-sd * 2.4 * bi, -3.4 * bi, 1 * bi];
  const lu = g(ax, ex, 17) * g(Y, ey - 9, 6); out.squint = [0, 1.7 * lu, 0.3 * lu]; out.blink = out.wide = out.lookX = out.lookY = null;
  return out;
}

// columns and rows: close together where the features are. d: 0 far away, 1 near by, 2 close up
const run = (...s) => { const R = [s[0]]; for (let i = 1; i < s.length; i += 2) { const a = R[R.length - 1], b = s[i], n = s[i + 1]; for (let k = 1; k <= n; k++) R.push(lerp(a, b, k / n)); } return R; };
const COLS = [[0, 0.075, 0.155, 0.27, 0.4, 0.55, 0.75, 1.02, 1.42, 1.95, 2.55, PI], run(0, 0.2, 4, 0.72, 7, 1.2, 4, PI, 6), run(0, 0.2, 7, 0.75, 14, 1.2, 7, PI, 10)];
const ROWS = [[1.7268, 1.716, 1.69, 1.662, 1.645, 1.6335, 1.6255, 1.6165, 1.6075, 1.598, 1.5905, 1.5855, 1.579, 1.573, 1.5675, 1.5622, 1.5565, 1.5495, 1.54, 1.5305, 1.5225], run(1.7268, 1.718, 2, 1.65, 4, 1.63, 3, 1.578, 17, 1.52, 13), run(1.7268, 1.7245, 2, 1.7165, 3, 1.652, 7, 1.632, 6, 1.578, 34, 1.519, 26)];

// d: detail; uv(u, v): place in the tile; morphs: keep the expressions
export function buildHead(M, sex, d, uv, part, morphs) {
  const cols = COLS[d], A = cols.slice(1).reverse().map((v) => -v).concat(cols), n = A.length - 1, dy = sex ? -0.004 : 0;
  let rw = ROWS[d]; if (sex) rw = rw.map((y) => (y > 1.68 ? y + dy : y < 1.585 ? 1.585 + (y - 1.585) * 0.918 : y));
  const HW = [['head', 1]], F = FEAT[sex], O = eyeCur || OPEN[sex], L = lipCur || MOUTH[sex], ex = F.ex * 1000, ey = mm(F.eye), my = mm(F.mouth), isl = ++M.nI;
  const loose = (a, y) => max(0.014 * sstep(1.675, 1.705, y), 0.012 * sstep(1.35, 1.9, abs(a)) * sstep(1.59, 1.615, y)), shade = (p) => lerp(0.72, 1, sstep(1.525, 1.555, p[1] - max(0, p[2]) * 0.1));
  const keep = morphs ? (i, m) => { (M.MO || (M.MO = new Map())).set(i, m); } : () => {};
  const moved = (i, X, Y, p, t = 0, s = 1, more) => { if (!morphs) return; const m = express(sex, X, Y, p[2] * 1000, t, s, {}); if (more) Object.assign(m, more); keep(i, m); };
  const V = (a, y, o = {}) => { const p = o.p || headPoint(sex, a, y), i = M.vert({ p, uv: o.uv || uv(headU(a), headV(y)), w: HW, part, lo: o.lo ?? loose(a, y), ao: (o.ao ?? 1) * shade(p) }, isl); moved(i, p[0] * 1000, mm(p[1]), p, o.t, o.s, o.m); return i; };
  const T = M.T, tri = (a, b, c) => { T.push(a, b, c); }, quad = (a, b, c, e) => { tri(a, b, c); tri(a, c, e); };
  // ---- the skin: a net of rows and columns with holes for the eyes and the mouth
  const colOf = (x, y) => { const a = angleAt(sex, x / 1000, y); let k = 0; for (let j = 0; j <= n; j++) if (abs(A[j] - a) < abs(A[k] - a)) k = j; return k; }, rowOf = (Y) => { let k = 0; for (let i = 0; i < rw.length; i++) if (abs(mm(rw[i]) - Y) < abs(mm(rw[k]) - Y)) k = i; return k; };
  const holes = [];
  if (d) {
    for (const s of [-1, 1]) { const a = colOf(s * (ex - O.w - 3.4), F.eye), b = colOf(s * (ex + O.w + 5.5), F.eye); holes.push({ s, j0: min(a, b), j1: max(a, b), i0: rowOf(ey + O.u + 7), i1: rowOf(ey - O.l - 6) }); }
    const a = colOf(L.w + 6, F.mouth); holes.push({ s: 0, j0: n - a, j1: a, i0: rowOf(my + L.uh + 5), i1: rowOf(my - L.lh - 6.5) });
  }
  const inHole = (i, j) => holes.some((h) => i >= h.i0 && i < h.i1 && j >= h.j0 && j < h.j1), isIn = (i, j) => holes.some((h) => i > h.i0 && i < h.i1 && j > h.j0 && j < h.j1);
  const id = rw.map((y, i) => A.map((a, j) => (isIn(i, j) ? -1 : V(a, y))));
  for (let i = 0; i < rw.length - 1; i++) for (let j = 0; j < n; j++) if (!inHole(i, j)) quad(id[i][j], id[i + 1][j], id[i + 1][j + 1], id[i][j + 1]);
  // the crown and the floor of the jaw
  for (const [i, v, up] of [[0, 0.004, 1], [rw.length - 1, FACE_H - 0.004, 0]]) { const c = [0, 0, 0]; for (let j = 0; j < n; j++) { const p = M.pos(id[i][j]); for (let k = 0; k < 3; k++) c[k] += p[k] / n; } const q = V(0, rw[i], { p: c, uv: uv(0.5, v) }); for (let j = 0; j < n; j++) up ? tri(q, id[i][j], id[i][j + 1]) : tri(q, id[i][j + 1], id[i][j]); }
  // the border of a hole, once round: from the left lower corner up, across the top, down, back
  const rim = (h) => { const R = []; for (let i = h.i1; i > h.i0; i--) R.push([i, h.j0]); for (let j = h.j0; j < h.j1; j++) R.push([h.i0, j]); for (let i = h.i0; i < h.i1; i++) R.push([i, h.j1]); for (let j = h.j1; j > h.j0; j--) R.push([h.i1, j]); return R; };
  const xy = (i, j) => [egg(sex, A[j], rw[i])[0] * 1000, mm(rw[i])];
  const ringUV = (X, Y) => { const a = angleAt(sex, X / 1000, Y / 1000 + 1.6); return [a, Y / 1000 + 1.6]; };
  // fills a hole with loops between its border and an outline: at(q, top) the outline, mid: where its two ends are
  const fill = (h, ends, at, steps, info) => {
    const R = rim(h), N = R.length, P = R.map(([i, j]) => xy(i, j)), near = (e, side) => { let k = 0, b = 1e9; P.forEach((p, i) => { const D = abs(p[1] - e[1]) + (sign(p[0] - ends.cx) === side ? 0 : 1e3); if (D < b) { b = D; k = i; } }); return k; };
    const kl = near(ends.l, -1), kr = near(ends.r, 1), nt = (kr - kl + N) % N, nb = N - nt, spoke = [];
    for (let k = 0; k < N; k++) { const t = (k - kl + N) % N, top = t <= nt, f = top ? t / nt : 1 - (t - nt) / nb, q = -cos(PI * f); spoke.push({ q, top, e: t === 0 || t === nt ? 1 : 0, o: at(q, top), b: P[k] }); }
    const loops = steps.map((s) => spoke.map((c, k) => { if (s === 1) return id[R[k][0]][R[k][1]]; const p = [lerp(c.o[0], c.b[0], s), lerp(c.o[1], c.b[1], s)], r = info(c, s, p) || {}, X = r.x ?? p[0], Y = r.y ?? p[1], [a, y] = ringUV(X, Y); return V(a, y, r); }));
    for (let l = 0; l < loops.length - 1; l++) for (let k = 0; k < N; k++) { const k2 = (k + 1) % N; quad(loops[l][k], loops[l][k2], loops[l + 1][k2], loops[l + 1][k]); }
    return { spoke, loops, N };
  };
  const fine = d === 2, strip = () => { const is = ++M.nI; return (q) => M.vert({ w: HW, part, ...q }, is); }, off = (p, x, y, z) => [p[0] + x / 1000, p[1] + y / 1000, p[2] + z / 1000];
  
  for (const h of holes) if (h.s) {
    // ---------------------------------------------------------------- an eye
    const s = h.s, B = ballAt(sex), left = s < 0, C = [s * ex, ey], P = (q, top) => [s * (ex + q * O.w), ey + O.line(q, top)];
    const flip = (q) => (left ? -q : q), zBall = (X, Y, th) => { const rx = abs(X) - B[0], ry = Y - B[1]; return B[2] + sqrt(max(20, BALL * BALL - rx * rx - ry * ry)) + th; };
    // the point of a closed lid: down on the lower line, and between it and the fold evenly
    const shut = (c, k, p) => { const q = flip(c.q), X = p[0] * 1000, Y = mm(p[1]), e0 = ey + O.line(q, 1), e1 = ey + O.line(q, 0) + 0.5, w = k * k * (3 - 2 * k), y1 = lerp(Y, e1 + (Y - e0) * 0.75, w); const dz = zBall(X, y1, 1.6) - p[2] * 1000, over = 0.5 * (dz + sqrt(dz * dz + 1.2)); return [0, y1 - Y, w < 0.002 ? 0 : lerp(over * sstep(0, 0.12, w), dz, w * w)]; };
    const steps = fine ? [0, 0.07, 0.16, 0.26, 0.36, 0.5, 0.72, 1] : [0, 0.14, 0.34, 0.64, 1];
    const lidK = (st) => 1 - sstep(0.02, 0.62, st), R = fill(h, { l: left ? P(1, 1) : P(-1, 1), r: left ? P(-1, 1) : P(1, 1), cx: C[0] }, (q, top) => P(flip(q), top), steps, (c, st, p) => {
      const o = {}; if (!c.top || c.e) { if (morphs && !c.e) { const k = lidK(st); o.m = {}; o.m.blink = [0, 1.1 * k, 0.2 * k]; o.m.wide = [0, -0.7 * k, 0]; } if (!morphs && !c.e) o.lo = 10 - 0.0011 * lidK(st); return o; }
      const a = ringUV(p[0], p[1]), pp = headPoint(sex, a[0], a[1]), k = lidK(st), D = shut(c, k, pp);
      if (morphs) o.m = { blink: D, wide: [0, 1.6 * k, -0.2 * k], sad: [0, -1.4 * k * sstep(-0.4, 0.9, flip(c.q)), 0] }; else if (k > 0.001) o.lo = 10 - D[1] / 1000;
      if (morphs && o.m.sad) { const base = express(sex, pp[0] * 1000, mm(pp[1]), pp[2] * 1000, 0, 1, {}).sad; o.m.sad = [base[0], base[1] + o.m.sad[1], base[2]]; }
      return o;
    });
    // the edge of the lids has some thickness: back towards the ball
    const E0 = R.loops[0], back = strip(), IN = E0.map((i, k) => { const p = M.pos(i), c = R.spoke[k], q = off(p, (C[0] - p[0] * 1000) * 0.02, c.e ? 0 : c.top ? -0.25 : 0.25, -2.6), j = back({ p: q, uv: uv(...tile('rim', 0.5, c.top ? 0.2 : 0.8)), ao: c.top ? 0.55 : 0.95, lo: M.LO[i] }); if (morphs) { keep(j, M.MO.get(i)); } return j; });
    const ED = E0.map((i) => { const j = back({ p: M.pos(i), uv: uv(...tile('rim', 0.5, 0.8)), ao: 0.95, lo: M.LO[i] }); if (morphs) keep(j, M.MO.get(i)); return j; });
    for (let k = 0; k < R.N; k++) { const k2 = (k + 1) % R.N; quad(ED[k], IN[k], IN[k2], ED[k2]); }
    // the ball: its front, looking straight ahead; its picture is centred on the pupil
    const BR = BALL - 0.35, nr = fine ? 9 : 4, na = fine ? 24 : 12, ball = strip(), px = ex + 0.3, py = ey + (O.u - O.l) * 0.5 - 0.35, gz = [(px - B[0]) / BALL, (py - B[1]) / BALL]; gz.push(sqrt(1 - gz[0] ** 2 - gz[1] ** 2));
    const ux = [gz[2], 0, -gz[0]], ul = sqrt(ux[0] ** 2 + ux[2] ** 2), U1 = [ux[0] / ul, 0, ux[2] / ul], V1 = [gz[1] * U1[2], gz[2] * U1[0] - gz[0] * U1[2], -gz[1] * U1[0]], rowsB = [];
    for (let i = 0; i <= nr; i++) { const row = [], th = (i / nr) * 1.28; for (let j = 0; j < (i ? na : 1); j++) {
      const a = (j / na) * TAU, x = sin(th) * cos(a), y = sin(th) * sin(a), z = cos(th), D = [0, 1, 2].map((k) => gz[k] * z + U1[k] * x + V1[k] * y), p = warp(sex, [s * (B[0] + D[0] * BR) / 1000, 1.6 + (B[1] + D[1] * BR) / 1000, (B[2] + D[2] * BR + (i === 0 ? 0.25 : i === 1 && fine ? 0.18 : 0)) / 1000]);
      const r = (th * BALL) / EYE_R * 0.5, k = ball({ p, n: [s * D[0], D[1], D[2]], uv: uv(...tile('eye', clamp01(0.5 + (i ? s * x / sin(th) : 0) * r), clamp01(0.5 - (i ? y / sin(th) : 0) * r))), ao: lerp(0.98, 0.62, sstep(O.l * 0.2, O.u * 1.05, B[1] + D[1] * BALL - ey)) });
      // to the side (its own left is +), and up: one step is 15 degrees
      if (morphs) keep(k, { lookX: [D[2] * BALL * 0.26, 0, -s * D[0] * BALL * 0.26], lookY: [0, D[2] * BALL * 0.24, -D[1] * BALL * 0.24] }); row.push(k);
    } rowsB.push(row); }
    for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const j2 = (j + 1) % na, a = rowsB[i], b = rowsB[i + 1]; const q = i ? [a[j], b[j], b[j2], a[j2]] : [a[0], b[j], b[j2]]; if (q.length === 3) left ? tri(q[0], q[2], q[1]) : tri(q[0], q[1], q[2]); else if (left) { tri(q[0], q[2], q[1]); tri(q[0], q[3], q[2]); } else { tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); } }
    // the lashes: a fringe on the edge of the upper lid, a finer one below
    if (fine) for (const top of [1, 0]) {
      const La = strip(), Lr = [], m = 14; for (let k = 0; k <= m; k++) {
        const q = lerp(-0.94, 1, k / m), e = P(q, top), p = facePoint(sex, e[0], e[1]), len = top ? lerp(2.6, 6.6, pow((q + 1) / 2, 0.8)) : 2.2, sp = s * (q * 0.5 + 0.12) * len, m0 = { blink: top ? shut({ q: flip(q) }, 1, p) : [0, 1.1, 0.2], wide: top ? [0, 1.6, -0.2] : [0, -0.7, 0] };
        const a = La({ p: off(p, 0, 0, 0.1), n: [s * 0.3, 0.2, 0.9], uv: uv(...tile(top ? 'lash' : 'lash2', k / m, 1)) }), b = La({ p: off(p, sp, top ? len * 0.62 : -len * 0.8, top ? len * 0.72 : len * 0.55), n: [s * 0.3, 0.2, 0.9], uv: uv(...tile(top ? 'lash' : 'lash2', k / m, 0)) });
        if (morphs) { keep(a, m0); keep(b, top ? { ...m0, blink: [m0.blink[0], m0.blink[1] - len * 0.95, m0.blink[2]] } : m0); } Lr.push([a, b]);
      }
      for (let k = 0; k < m; k++) { const [a, b] = Lr[k], [c, e] = Lr[k + 1]; quad(a, c, e, b); quad(a, b, e, c); }
    }
  } else {
    // ---------------------------------------------------------------- the mouth
    const P = (q) => [q * L.w, my + L.line(q)], steps = fine ? [0, 0.1, 0.24, 0.38, 0.5, 0.62, 0.8, 1] : [0, 0.25, 0.5, 0.75, 1], edge = 0.5;
    const R = fill(h, { l: P(-1), r: P(1), cx: 0 }, (q) => P(q), steps, (c, st, p) => {
      const e = c.o, b = [e[0], my + (c.top ? L.up(c.q) : L.low(c.q))], o = { t: c.e ? 0 : c.top ? 1 : -1, s: st };
      // the first half of the way is the lip itself, the second the skin round it
      if (st <= edge) { const k = st / edge; o.x = lerp(e[0], b[0] + (c.b[0] - b[0]) * 0.02, k); o.y = lerp(e[1], b[1], k) + (st === 0 ? (c.top ? 0.04 : -0.04) : 0); if (c.e) { o.x = lerp(e[0], c.b[0], st * 0.3); o.y = lerp(e[1], c.b[1], st * 0.3); } } else { const k = (st - edge) / (1 - edge), b2 = c.e ? [lerp(e[0], c.b[0], edge * 0.3), lerp(e[1], c.b[1], edge * 0.3)] : b; o.x = lerp(b2[0], c.b[0], k); o.y = lerp(b2[1], c.b[1], k); }
      void p; return o;
    });
    if (d) {
      // inwards: the wet inside of the lips, then the dark
      const mo = (i) => (morphs ? M.MO.get(i) : null), E0 = R.loops[0], In = strip(), ring = (z, dyy, u, ao, kx) => E0.map((i, k) => { const c = R.spoke[k], p = M.pos(i), j = In({ p: [p[0] * kx, p[1] + (c.e ? 0 : c.top ? dyy : -dyy) / 1000, p[2] - z / 1000], uv: uv(...(u ? tile('dark', 0.5, 0.5) : [headU(ringUV(p[0] * 1000, mm(p[1]))[0]), headV(p[1])])), ao }); if (morphs) keep(j, mo(i)); return j; });
      const a = ring(0, 0, 0, 0.8, 1), b = ring(3.4, 0.5, 1, 0.9, 0.985), c = ring(11, 6, 1, 0.6, 0.86), mid = In({ p: [0, F.mouth - 0.001, M.pos(E0[R.N >> 2])[2] - 0.03], uv: uv(...tile('dark', 0.5, 0.5)), ao: 0.3 }); if (morphs) keep(mid, { jaw: [0, -6, -2] });
      for (let k = 0; k < R.N; k++) { const k2 = (k + 1) % R.N; quad(a[k], b[k], b[k2], a[k2]); quad(b[k], c[k], c[k2], b[k2]); tri(c[k], mid, c[k2]); }
      // teeth: an arch above, one below that goes with the jaw
      const lipZ = facePoint(sex, 0, my)[2] * 1000; for (const top of fine ? [1, 0] : [1]) { const Te = strip(), Q = [], m = 10; for (let k = 0; k <= m; k++) { const x = lerp(-1, 1, k / m), X = x * 17, z = lipZ - 5.4 - (top ? 0 : 1.4) - x * x * 9, y0 = my + (top ? 4.2 : -9), y1 = my + (top ? -2.2 : -2.6), T2 = [y0, y1].map((y, r) => { const j = Te({ p: [X / 1000, 1.6 + y / 1000, z / 1000], n: [x * 0.5, 0.1, 0.86], uv: uv(...tile('teeth', k / m, top ? r : 1 - r)), ao: 0.86 }); if (morphs) keep(j, { jaw: top ? [0, 0, 0] : express(sex, 0, my - 8, z, -1, 0, {}).jaw }); return j; }); Q.push(T2); } for (let k = 0; k < m; k++) { const [p, q] = Q[k], [r, s] = Q[k + 1]; quad(p, r, s, q); quad(p, q, s, r); } }
    }
  }
  // ---- ears: the rim, the hollow, the lobe
  for (const sd of [-1, 1]) {
    const c = headPoint(sex, sd * 1.72, 1.606), n1 = d === 2 ? 7 : d ? 3 : 2, n2 = d === 2 ? 16 : d ? 9 : 6, k = sex ? 0.92 : 1;
    M.grid(n1, n2, (i, j) => {
      const r = i / n1, a = (j / n2) * TAU, up = sin(a), y = up * 0.0275 * k * r * (up < 0 ? 0.98 : 1.08), z = cos(a) * 0.0158 * k * r * (1 + 0.24 * up) - 0.003 * up * r;
      const out = 0.001 + 0.0075 * sqrt(max(0, 1 - r * r)) + (z < 0 ? -z * 0.42 : z * -0.1) - (d ? 0.0055 * g(r, 0.42, 0.24) * (up < -0.6 ? 0.3 : 1) : 0) + (d ? 0.0016 * g(r, 0.8, 0.12) : 0);
      return { p: [c[0] + sd * (r > 0.98 ? -0.002 : out), c[1] + y, c[2] - 0.004 + z * 1.05 - 0.003], uv: uv(headU(sd * (1.72 - z * 14)), headV(1.609 + y)), w: HW, part, ao: 0.94 - 0.22 * g(r, 0.42, 0.2) };
    }, { dir: [sd, 0, 0] });
  }
}
