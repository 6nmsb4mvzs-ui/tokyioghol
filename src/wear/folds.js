// How cloth lies: every fold is a stroke with a beginning, an end, a width and a height, drawn where
// real cloth breaks: at the crook of the elbow, down from the chest and the shoulder blades, over
// the waistband, behind the knee, above the shoe. The surfaces are pushed out along them and the
// painter draws the same folds, finer, into the picture.
// And how a body lies under its skin: collar bones, chest, blades, spine, the muscles of the limbs.
import { TAU, clamp01, lerp, sstep, young } from './rig.js';

const { sin, cos, abs, exp, PI, hypot, floor, min, max } = Math;
const rn = (n) => { const s = sin(n * 73.13 + 5.1) * 43758.5453; return s - floor(s); };
// a stroke: from [angle, height] to [angle, height], how far it bends (m), half width, height (m)
const K = (a0, y0, a1, y1, bend, w, h) => ({ a0, y0, a1, y1, bend, w, h });
// R: radius that turns angles into metres; wide: leave out folds finer than this (geometry)
export function foldHeight(L, a, y, R, fine = 0) {
  let H = 0;
  for (const f of L) {
    if (fine && f.w < fine) continue;
    let da = a - f.a0; const am = (f.a1 - f.a0) / 2; da = am + (((da - am) % TAU) + TAU + PI) % TAU - PI;
    const dx = (f.a1 - f.a0) * R, dy = f.y1 - f.y0, l = hypot(dx, dy), X = da * R, Y = y - f.y0, t = (X * dx + Y * dy) / (l * l);
    if (t < -0.15 || t > 1.15) continue;
    const s = clamp01(t), d = ((X * dy - Y * dx) / l - f.bend * 4 * s * (1 - s)) / f.w; if (abs(d) > 3) continue;
    const over = max(0, -t, t - 1) * l / f.w, tp = Math.pow(sin(PI * lerp(0.08, 0.92, s)), 0.6) * exp(-over * over);
    H += f.h * tp * (exp(-d * d * 1.3) - 0.5 * exp(-(((d + 1.45) / 0.75) ** 2)));
  }
  return H / (1 + abs(H) * 70);
}
// ---- a sleeve. a: 0 front, sin(a) * side outwards; end: where it ends, cuff: height of the cuff
const CA = new Map();
const keep = (k, f) => { let v = CA.get(k); if (!v) CA.set(k, (v = f())); return v; };
export const sleeveFolds = (c) => keep('s' + c.id, () => {
  const l = clamp01((c.sf - 0.006) / 0.026), e = c.sl + (c.cuff || 0), L = [], st = c.thick ? 1.15 : 1;
  if (c.sl > 1.0) { for (let i = 0; i < 6; i++) { const a = -2.7 + i * 1.02 + 0.4 * rn(i); L.push(K(a * 0.75, 1.36 - 0.05 * rn(i + 4), a, c.sl - 0.01, 0.004, 0.012, 0.0036 * l)); } return L; }
  const E = 1.108; // the crook of the elbow, folds that run out of it to both sides
  for (const [a, y, b, z, w, h] of [[0.25, 0.014, 2.1, 0.05, 0.0085, 5], [-0.2, 0.018, -2.0, 0.062, 0.009, 5], [0.1, -0.012, 2.2, -0.052, 0.009, 4.4], [-0.15, -0.02, -2.2, -0.06, 0.0085, 4.8], [0.5, 0.04, 1.7, 0.105, 0.011, 3], [-0.6, 0.048, -1.6, 0.12, 0.011, 3], [0.7, -0.045, 1.9, -0.1, 0.01, 2.8], [-0.4, -0.004, 0.5, -0.001, 0.006, 3]]) L.push(K(a, E + y, b, E + z, 0.006, w * st, h * 0.001 * (0.35 + 0.65 * l)));
  // the cloth of a sleeve that is long enough gathers above the cuff
  const n = 6; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, y = e + 0.016 + i * 0.0205 + 0.006 * rn(i), a = -1.9 + 2.9 * rn(i * 3 + 1); L.push(K(a, y, a + s * (1.9 + 1.2 * rn(i + 7)), y + 0.012 * s + 0.01, 0.004 * s, (0.0088 + 0.003 * rn(i + 2)) * st, 0.0062 * l * (1 - i / (n + 2)))); }
  // long pulls from the armpit round the upper arm
  L.push(K(-1.5, 1.33, 0.3, 1.2, 0.008, 0.013, 0.0032 * l), K(1.7, 1.32, 2.9, 1.18, 0.006, 0.014, 0.0034 * l), K(-2.4, 1.3, -1.2, 1.17, -0.006, 0.013, 0.003 * l));
  return L;
});
// ---- round the trunk. a: 0 front, PI / 2 = +X
export const torsoFolds = (c) => keep('t' + c.id, () => {
  const l = clamp01((c.wa - 0.005) / 0.028), hem = c.kind === 'dress' ? 0.98 : c.hem, by = hem + (c.band || 0), L = [], st = c.thick ? 1.2 : 1, g = 0.45 + 0.55 * l;
  for (const s of [-1, 1]) {
    const r = (k) => rn(k * 3.7 + s);
    // pulls from the armpit to the chest and to the blades
    L.push(K(s * 1.3, 1.315, s * (0.62 + 0.2 * r(1)), 1.262, s * 0.008, 0.0105 * st, 0.0042 * g), K(s * 1.34, 1.292, s * 0.75, 1.2 + 0.02 * r(2), s * 0.01, 0.0115 * st, 0.0036 * g), K(s * 1.85, 1.31, s * 2.45, 1.25, -s * 0.008, 0.0115 * st, 0.004 * g), K(s * 1.8, 1.27, s * 2.35, 1.17, -s * 0.01, 0.012 * st, 0.0034 * g));
    // drapes that hang from the chest and from the shoulder blades
    const lo = max(by + 0.004, 0.84);
    L.push(K(s * 0.62, 1.225, s * (0.5 + 0.16 * r(3)), lo, s * 0.006, 0.018, 0.0052 * l), K(s * 1.02, 1.2, s * (1.12 + 0.1 * r(4)), lo + 0.02, -s * 0.006, 0.017, 0.0044 * l), K(s * 2.55, 1.24, s * (2.66 + 0.15 * r(5)), lo, 0, 0.02, 0.005 * l), K(s * 2.05, 1.18, s * 1.95, lo + 0.03, s * 0.006, 0.017, 0.004 * l));
    // at the side of the waist the cloth is pushed together
    L.push(K(s * 1.95, 1.115, s * (1.02 + 0.2 * r(6)), 1.082, s * 0.007, 0.0105 * st, 0.0034 * g), K(s * 2.2, 1.07, s * 1.3, 1.045, s * 0.006, 0.0105 * st, 0.003 * g));
  }
  if (hem < 0.86) for (let i = 0; i < 6; i++) { const a = -2.8 + i * 1.02 + 0.5 * rn(i + 20); L.push(K(a, 1.02, a * 1.03, hem + 0.004, 0.006 * (rn(i) - 0.5), 0.021, 0.0062 * l)); }
  // the roll over a band, and its gathers
  if (c.band) { for (let i = 0; i < 7; i++) { const a = -2.9 + i * 0.87 + 0.35 * rn(i + 3), d = i % 2 ? 1 : -1; L.push(K(a, by + 0.03 + 0.02 * rn(i), a + d * (0.55 + 0.4 * rn(i + 9)), by + 0.05 + 0.03 * rn(i + 5), -0.008, 0.0105 * st, 0.0058 * (0.4 + 0.6 * l))); } for (let i = 0; i < 16; i++) { const a = -PI + (i / 16) * TAU + 0.2 * rn(i + 40); L.push(K(a, by + 0.002, a + 0.03, by + 0.03 + 0.02 * rn(i), 0, 0.006, 0.0022)); } }
  return L;
});
// ---- a trouser leg. a: 0 inside, PI / 2 front, PI outside, 3 PI / 2 back; s: which leg
export const legFolds = (c, s) => keep('l' + c.id + s, () => {
  const l = clamp01((c.air - 0.004) / 0.018), S = c.stack, L = [], r = (k) => rn(k * 2.9 + s * 1.7), T = TAU, hem = c.hem + (c.cuff ? 0.05 : 0);
  // out of the crotch over the thigh, under the seat
  for (const [t, y, u, z, w, h] of [[0.035, 0.806, 0.3, 0.862, 0.0085, 3.4], [0.05, 0.786, 0.32, 0.812, 0.009, 3.6], [0.045, 0.762, 0.27, 0.752, 0.01, 3], [0.965, 0.79, 0.68, 0.772, 0.0095, 3.8], [0.955, 0.762, 0.7, 0.735, 0.0105, 3.6]]) L.push(K(t * T, y, u * T, z + 0.01 * (r(t * 9) - 0.5), 0.006, w, h * 0.001 * (0.6 + 0.4 * l)));
  if (c.hem < 0.42) {
    // behind the knee, and what hangs from it
    for (const [t, y, u, z, w, h] of [[0.585, 0.512, 0.9, 0.486, 0.009, 4.6], [0.62, 0.478, 0.93, 0.47, 0.0095, 5], [0.6, 0.443, 0.9, 0.452, 0.0095, 4.6], [0.05, 0.505, 0.2, 0.545, 0.01, 2.6], [0.42, 0.5, 0.55, 0.555, 0.0105, 2.6]]) L.push(K(t * T, y, u * T, z, 0.005, w, h * 0.001 * (0.45 + 0.55 * l)));
    L.push(K(0.31 * T, 0.455, (0.33 + 0.05 * r(1)) * T, hem + 0.12, 0.008, 0.017, 0.0055 * l), K(0.13 * T, 0.44, (0.1 + 0.05 * r(2)) * T, hem + 0.1, -0.008, 0.016, 0.005 * l), K(0.5 * T, 0.66, (0.53 + 0.05 * r(3)) * T, 0.3, 0.008, 0.019, 0.005 * l), K(0.38 * T, 0.74, 0.41 * T, 0.52, 0.006, 0.017, 0.004 * l), K(0.8 * T, 0.7, 0.77 * T, 0.53, 0.006, 0.017, 0.004 * l));
    // breaks above the shoe: long slanted folds that meet at the sides
    const n = S > 0.25 ? 7 : S > 0.1 ? 3 : 0; for (let i = 0; i < n; i++) { const y = hem + 0.03 + i * (0.02 + 0.01 * S) + 0.012 * r(i + 5), f = i % 2 ? -1 : 1, t = r(i * 1.9) + 0.5 * (i % 2); L.push(K(t * T, y - 0.016 * f, (t + 0.2 + 0.16 * r(i + 8)) * T, y + (0.022 + 0.014 * r(i + 2)) * f, 0.012 * f * (r(i + 4) - 0.2), 0.0095 + 0.004 * r(i + 3), 0.0078 * min(1.05, S) * (1 - i / (n + 2)))); }
  }
  return L;
});

// ---------------------------------------------------------------- under the skin
const G = (x, s) => exp(-((x / s) ** 2)), G2 = (x, lo, hi) => exp(-((x / (x < 0 ? lo : hi)) ** 2)), wrap = (a) => abs(((a + PI) % TAU + TAU) % TAU - PI);
// how far the skin of the trunk stands out at a height and an angle (metres)
export function reliefTorso(sex, y, a) {
  const A = abs(a), B = PI - A; let h = 0;
  // collar bones from the notch at the throat outwards, the hollow above them
  const cy = 1.402 + 0.016 * sin(min(1.3, A) * 1.2); h += 0.0042 * G(y - cy, 0.0075) * sstep(0.1, 0.24, A) * sstep(1.45, 1.1, A) - 0.0042 * G(y - cy - 0.018, 0.011) * sstep(0.2, 0.4, A) * sstep(1.25, 0.9, A) - 0.005 * G(y - 1.418, 0.012) * G(A, 0.15);
  if (sex) {
    if (!young()) h += 0.0165 * G2(y - 1.272, 0.034, 0.06) * G(A - 0.56, 0.36) - 0.006 * G2(y - 1.28, 0.04, 0.05) * G(A, 0.2) - 0.004 * G(y - 1.222, 0.02) * G(A - 0.55, 0.45);
    h += 0.0025 * G(y - 1.02, 0.05) * G(A, 0.5) - 0.0025 * G(A, 0.1) * sstep(1.2, 1.14, y) * sstep(1.04, 1.08, y);
  } else {
    h += 0.0085 * G2(y - 1.292, 0.03, 0.062) * G(A - 0.56, 0.42) - 0.0048 * G(A, 0.1) * sstep(1.2, 1.25, y) * sstep(1.4, 1.36, y) - 0.0034 * G(y - 1.244, 0.013) * G(A - 0.62, 0.42);
    // the edge of the ribs, the straight muscle of the belly with its line
    h += 0.0034 * G(y - (1.185 - 0.075 * A), 0.017) * G(A - 0.42, 0.3) - 0.0036 * G(A, 0.075) * sstep(1.23, 1.18, y) * sstep(0.96, 1.0, y) + 0.0022 * G(A - 0.2, 0.12) * sstep(1.2, 1.17, y) * sstep(0.95, 1.0, y) - 0.0022 * G(A - 0.44, 0.09) * sstep(1.17, 1.12, y) * sstep(0.95, 1.0, y);
    for (const k of [1.158, 1.108, 1.062]) h -= 0.0013 * G(y - k, 0.006) * G(A - 0.16, 0.14);
  }
  h += 0.0036 * G(y - 1.03, 0.028) * G(A - 1.15, 0.34) - 0.003 * G(y - 0.985, 0.014) * G(A - 0.85, 0.35);
  // the back: the groove of the spine between two ridges, the blades, the broad muscle below them
  const k = sex ? 0.72 : 1;
  h += k * (-0.0075 * G(B, 0.1) * sstep(0.96, 1.02, y) * sstep(1.46, 1.38, y) + 0.0045 * G(B - 0.27, 0.15) * sstep(0.96, 1.02, y) * sstep(1.24, 1.12, y) + 0.0085 * G2(y - 1.305, 0.055, 0.06) * G(B - 0.62, 0.27) - 0.0035 * G(y - 1.228, 0.02) * G(B - 0.6, 0.3) + 0.0042 * G(y - 1.22, 0.06) * G(B - 1.12, 0.26) + 0.005 * G(y - 1.43, 0.03) * G(B - 0.42, 0.3));
  if (sex) h -= 0.0028 * G(y - 1.005, 0.013) * G(B - 0.3, 0.1);
  return h;
}
// an arm. a: 0 front, out: sin of the angle outwards
export function reliefArm(sex, y, a, out) {
  const F = wrap(a), Bk = PI - F, k = sex ? 0.45 : 1;
  return k * (0.0046 * G(y - 1.235, 0.05) * G(F, 0.75) + 0.005 * G2(y - 1.235, 0.05, 0.07) * G(Bk - 0.15, 0.65) + 0.003 * G(y - 1.05, 0.036) * sstep(0.1, 0.9, out) * G(F - 0.7, 0.8) + 0.0026 * G(y - 1.03, 0.045) * sstep(0.1, 0.9, -out) - 0.002 * G(y - 1.105, 0.014) * G(F, 0.6)) + 0.0034 * G(y - 1.112, 0.016) * G(Bk, 0.42) - 0.0022 * G(y - 1.112, 0.02) * G(Bk - 0.75, 0.3) + 0.0022 * G(y - 0.878, 0.009) * G(Bk - 0.5 * Math.sign(out), 0.35);
}
// a leg. a: 0 inside, PI / 2 front, PI outside, 3 PI / 2 back
export function reliefLeg(sex, y, a) {
  const F = wrap(a - PI / 2), B = PI - F, I = wrap(a), O = PI - I, k = sex ? 0.6 : 1;
  return k * (0.0042 * G(y - 0.64, 0.085) * G(F, 0.8) + 0.0036 * G2(y - 0.535, 0.022, 0.04) * wIn(a) + 0.003 * G(y - 0.57, 0.05) * G(O - 0.5, 0.5) + 0.0035 * G(y - 0.63, 0.09) * G(B, 0.7) - 0.0025 * G(y - 0.62, 0.1) * G(O, 0.22)) + 0.0052 * G2(y - 0.478, 0.018, 0.022) * G(F, 0.42) - 0.0028 * G(y - 0.478, 0.022) * G(F - 0.72, 0.24) - 0.0026 * G(y - 0.515, 0.012) * G(F, 0.4) + 0.0022 * G(y - 0.435, 0.012) * G(F, 0.3)
    + k * (0.0048 * G2(y - 0.345, 0.045, 0.06) * G(B - 0.45, 0.4) + 0.002 * G(y - 0.36, 0.06) * G(F - 0.3, 0.2)) - 0.003 * G(y - 0.468, 0.02) * G(B, 0.4) + 0.0036 * G(y - 0.092, 0.013) * (G(I, 0.4) + G(O, 0.4)) - 0.003 * G(y - 0.13, 0.03) * (G(wrap(a - 3 * PI / 2 - 0.6), 0.3) + G(wrap(a - 3 * PI / 2 + 0.6), 0.3));
}
const wIn = (a) => G(wrap(a - 0.75), 0.45);
void cos;
