// The small animals of the parks, their shapes: squirrels, ducks and geese, turtles on their
// logs, butterflies. Rigid parts like the cats and birds of the streets (wildlife/models.js),
// with the same coats: 0 main, 1 rump / stripes / tips, 2 breast / second wing, 3 head and
// neck, 4 underside, 6 bill and feet, 5 the vertex colour. +z forward, +y up; metres.
import { loft, face, face2, part, R_MAIN, R_STRIPE, R_PA, R_PB, R_UNDER, R_FIXED, R_BEAK } from '../wildlife/models.js';

const fixed = (mb, hex) => mb.hex(hex);
// a tube bent along a curve in the y-z plane: c(s) = [y, z, a], a the angle from +z upwards
const bent = (c) => (p) => { const [y, z, a] = c(p[2]); return [p[0], y + p[1] * Math.cos(a), z - p[1] * Math.sin(a)]; };
const eye = (mb, x, y, z, r, hex = '#0b0b0b') => { fixed(mb, hex); for (const s of [1, -1]) face(mb, [[x * s, y - r, z - r], [x * s, y - r, z + r], [x * s, y + r, z + r], [x * s, y + r, z - r]], [0, y, z], R_FIXED); mb.white(); };

// ---------------------------------------------------------------- squirrel
// body pivot at the hips, tail in three links, four small legs
export const SQ = { hipH: 0.052, neck: [0, 0.018, 0.135], tail: [0, 0.012, -0.045], link: 0.075, legs: [[0.026, -0.012, 0.105], [-0.026, -0.012, 0.105], [0.034, -0.008, 0.0], [-0.034, -0.008, 0.0]], legL: 0.05 };
const sqBody = (mb) => loft(mb, [[-0.055, 0.002, 0.018, 0.02], [-0.03, 0.002, 0.04, 0.043], [0.01, 0.004, 0.045, 0.05], [0.055, 0.006, 0.038, 0.042], [0.1, 0.012, 0.03, 0.033], [0.135, 0.018, 0.02, 0.022]], 8, (i, j) => (j >= 3 && j <= 5 ? R_UNDER : R_MAIN));
const sqHead = (mb) => {
  loft(mb, [[-0.014, 0.004, 0.017, 0.018], [0.008, 0.008, 0.027, 0.026], [0.03, 0.006, 0.023, 0.021], [0.05, -0.002, 0.012, 0.011], [0.058, -0.004, 0.005, 0.005]], 7, (i, j) => (j === 3 || j === 4 ? R_UNDER : R_MAIN), (p) => p, R_MAIN, R_FIXED);
  for (const s of [1, -1]) { const c = [0.015 * s, 0.035, 0.004], a = [0.024 * s, 0.024, 0.008], b = [0.006 * s, 0.03, 0.01], d = [0.016 * s, 0.026, -0.006], t = [0.02 * s, 0.056, 0]; face(mb, [a, b, t], c, R_MAIN); face(mb, [b, d, t], c, R_MAIN); face(mb, [d, a, t], c, R_MAIN); }
  eye(mb, 0.0235, 0.011, 0.028, 0.0042);
};
const sqTail = (mb) => loft(mb, [[0, 0, 0.014, 0.012], [0.02, 0, 0.03, 0.024], [0.055, 0, 0.034, 0.027], [0.085, 0, 0.022, 0.018]], 6, (i, j) => (j === 0 || j === 3 ? R_STRIPE : R_MAIN), (p) => p, R_MAIN, R_STRIPE);
const sqLeg = (mb) => { const m = (p) => [p[0], -p[2], p[1]]; loft(mb, [[-0.006, 0, 0.012, 0.014], [0.02, 0.002, 0.0085, 0.01], [0.044, 0.0, 0.006, 0.006]], 5, () => R_MAIN, m); loft(mb, [[-0.006, -0.046, 0.007, 0.004], [0.02, -0.047, 0.006, 0.003]], 5, () => R_MAIN); };

// ---------------------------------------------------------------- duck, goose
// the hull (water line at y = 0 when it floats), neck and head as one bent part, a wing (left,
// right), a leg with its web
export const FOWL = { neck: [0, 0.052, 0.135], wing: [[0.075, 0.075, 0.075], [-0.075, 0.075, 0.075]], hip: [[0.04, -0.035, -0.01], [-0.04, -0.035, -0.01]], legL: 0.085, draft: 0.012 };
const hull = (mb) => {
  loft(mb, [[-0.3, 0.088, 0.018, 0.005], [-0.24, 0.068, 0.05, 0.02], [-0.17, 0.04, 0.082, 0.052], [-0.07, 0.02, 0.1, 0.078], [0.03, 0.02, 0.1, 0.082], [0.105, 0.03, 0.08, 0.07], [0.15, 0.045, 0.05, 0.048], [0.168, 0.052, 0.022, 0.022]], 10,
    (i, j) => (i <= 1 ? (j >= 4 && j <= 6 ? R_UNDER : R_STRIPE) : i >= 4 ? (j >= 4 && j <= 6 ? R_UNDER : R_PA) : j >= 3 && j <= 7 ? R_UNDER : R_MAIN));
  // folded wings: a flat shell on each side, the flight feathers crossed over the tail
  for (const s of [1, -1]) {
    const Y = (z) => 0.02 + 0.06 * Math.min(1, (z + 0.32) / 0.2), top = [[0.045, 0.107, 0.085], [0.075, 0.105, 0.0], [0.07, 0.1, -0.09], [0.035, 0.1, -0.2], [0.01, 0.105, -0.285]], low = [[0.078, 0.06, 0.09], [0.107, 0.035, 0.0], [0.1, 0.035, -0.09], [0.066, 0.06, -0.18], [0.012, 0.098, -0.288]];
    void Y; for (let i = 0; i < 4; i++) face(mb, [top[i], top[i + 1], low[i + 1], low[i]].map((p) => [p[0] * s, p[1], p[2]]), [0, 0.03, (top[i][2] + top[i + 1][2]) / 2], i === 3 ? R_STRIPE : R_MAIN);
  }
};
function neck(mb, L, r, ring, chin) {
  // up from the breast, over to the front at the top
  const up = L, c = (s) => { if (s <= up) { const t = s / up; return [s * 0.98, 0.03 * Math.sin(t * Math.PI) - 0.012 * t, Math.PI / 2 - 0.1]; } const q = Math.min(1, (s - up) / 0.045), a = Math.PI / 2 * (1 - q), R = 0.03; return [up + R * Math.sin(Math.PI / 2 - a) + 0.0, -0.012 + R * (1 - Math.cos(Math.PI / 2 - a)) + Math.max(0, s - up - 0.045), a]; };
  const H = up + 0.02, rings = [[-0.02, 0, r * 1.7, r * 1.6], [up * 0.35, 0, r * 1.15, r * 1.12], [up * 0.8, 0, r, r], [H, 0, r * 1.12, r * 1.15], [up + 0.05, 0.004, 0.029, 0.031], [up + 0.078, 0.004, 0.029, 0.03], [up + 0.102, 0.0, 0.02, 0.021], [up + 0.112, -0.003, 0.014, 0.012]];
  loft(mb, rings, 8, (i, j) => (ring && i === 0 ? R_FIXED : chin && i >= 3 && i <= 5 && (j === 2 || j === 6 || j === 3 || j === 5) ? R_FIXED : i === 0 ? R_PA : R_PB), bent(c), R_PB, R_BEAK);
  loft(mb, [[up + 0.108, -0.004, 0.0135, 0.011], [up + 0.135, -0.009, 0.014, 0.0065], [up + 0.158, -0.011, 0.013, 0.004]], 6, () => R_BEAK, bent(c), R_BEAK, R_BEAK);
  const [y, z] = c(up + 0.086); eye(mb, 0.0275, y + 0.009, z, 0.0045);
}
const fowlLeg = (mb) => { loft(mb, [[-0.01, 0, 0.012, 0.013], [0.03, 0, 0.007, 0.008], [0.078, 0.002, 0.005, 0.005]], 5, () => R_BEAK, (p) => [p[0], -p[2], p[1]]); face2(mb, [[-0.004, -0.083, -0.01], [0.004, -0.083, -0.01], [0.028, -0.083, 0.05], [0, -0.083, 0.06], [-0.028, -0.083, 0.05]], R_BEAK); };
// wing spread along +x
const fowlWing = (side) => (mb) => {
  const m = (pts) => (side > 0 ? pts : pts.map((p) => [-p[0], p[1], p[2]])), a = [0, 0, 0.06], b = [0.17, 0.012, 0.055], t = [0.4, 0.016, -0.055], u = [0.33, 0.006, -0.1], v = [0.17, 0, -0.115], w = [0, 0, -0.12];
  face2(mb, m([a, b, v, w]), R_MAIN); face2(mb, m([b, [0.3, 0.016, 0.02], t, u, v]), R_STRIPE); face2(mb, m([[0, 0.012, 0.055], [0.17, 0.022, 0.05], b, a]), R_MAIN);
};

// ---------------------------------------------------------------- turtle and its log
export const TT = { neck: [0, 0.038, 0.095] };
const shell = (mb) => {
  // the dome with its keel, the rim, legs and tail stretched out
  const R = [[0, 0.088], [0.35, 0.08], [0.68, 0.058], [0.9, 0.03], [1, 0.02]], n = 10, P = (i, k) => { const a = k / n * Math.PI * 2; return [Math.sin(a) * R[i][0] * 0.088, R[i][1], Math.cos(a) * R[i][0] * 0.115]; };
  for (let i = 0; i < 4; i++) for (let k = 0; k < n; k++) face(mb, i ? [P(i, k), P(i, k + 1), P(i + 1, k + 1), P(i + 1, k)] : [P(0, 0), P(1, k), P(1, k + 1)], [0, 0.02, 0], (k + i) % 3 === 0 ? R_STRIPE : R_MAIN);
  face(mb, Array.from({ length: n }, (_, k) => P(4, k)), [0, 0.06, 0], R_UNDER);
  for (const [x, z, a] of [[0.075, 0.07, 0.7], [-0.075, 0.07, -0.7], [0.07, -0.075, 2.3], [-0.07, -0.075, -2.3]]) { const s = Math.sin(a), c = Math.cos(a); loft(mb, [[-0.01, 0.018, 0.018, 0.012], [0.035, 0.012, 0.016, 0.009], [0.055, 0.007, 0.012, 0.005]], 5, () => R_PB, (p) => [x + p[0] * c + p[2] * s, p[1], z - p[0] * s + p[2] * c]); }
  loft(mb, [[0.1, 0.018, 0.008, 0.007], [0.14, 0.01, 0.002, 0.002]], 4, () => R_PB, (p) => [p[0], p[1], -p[2]]);
};
const ttHead = (mb) => { loft(mb, [[-0.02, -0.006, 0.014, 0.012], [0.03, 0.006, 0.013, 0.012], [0.045, 0.01, 0.017, 0.015], [0.068, 0.009, 0.014, 0.012], [0.08, 0.006, 0.006, 0.006]], 6, (i, j) => (j === 1 || j === 5 ? R_STRIPE : R_PB), (p) => p, R_PB, R_PB); eye(mb, 0.0158, 0.014, 0.06, 0.0028); };
const log = (mb) => {
  const g = (a, b) => (i, j) => (j === 0 ? R_PA : (i + j) % 2 ? R_MAIN : R_STRIPE);
  loft(mb, [[-0.95, -0.03, 0.1, 0.095], [-0.6, 0.0, 0.135, 0.13], [-0.1, 0.012, 0.13, 0.128], [0.4, 0.0, 0.118, 0.115], [0.8, 0.02, 0.1, 0.1], [0.98, 0.03, 0.075, 0.07]], 9, g(), (p) => [p[0] + 0.05 * Math.sin(p[2] * 2.3), p[1], p[2]], R_UNDER, R_UNDER);
  loft(mb, [[0, 0, 0.045, 0.045], [0.18, 0.02, 0.032, 0.032], [0.3, 0.06, 0.018, 0.018]], 6, g(), (p) => [0.06 + p[2] * 0.62 + p[0] * 0.4, 0.05 + p[2] * 0.72 + p[1], 0.32 + p[0]], R_MAIN, R_UNDER);
};

// ---------------------------------------------------------------- butterfly: a wing (two lobes), its mirror, the body
const flyWing = (side) => (mb) => { const m = (pts) => pts.map((p) => [p[0] * side, p[1], p[2]]); face2(mb, m([[0.001, 0, 0.004], [0.012, 0, 0.026], [0.03, 0, 0.033], [0.033, 0, 0.018], [0.024, 0, 0.002], [0.001, 0, -0.002]]), R_MAIN); face2(mb, m([[0.012, 0.0004, 0.026], [0.03, 0.0004, 0.033], [0.033, 0.0004, 0.018], [0.027, 0.0004, 0.023]]), R_STRIPE); face2(mb, m([[0.001, -0.0004, 0], [0.024, -0.0004, 0.002], [0.027, -0.0004, -0.012], [0.017, -0.0004, -0.026], [0.006, -0.0004, -0.02]]), R_PA); };
const flyBody = (mb) => loft(mb, [[-0.018, 0, 0.0014, 0.0014], [0, 0, 0.0026, 0.0026], [0.014, 0, 0.002, 0.002]], 4, () => R_UNDER);

let G = null;
export function faunaGeoms() {
  if (G) return G;
  return (G = {
    sqBody: part(sqBody), sqHead: part(sqHead), sqTail: part(sqTail), sqLeg: part(sqLeg),
    hull: part(hull), neckDrake: part((mb) => { mb.hex('#f1f0ea'); neck(mb, 0.075, 0.026, true, false); }), neckDuck: part((mb) => neck(mb, 0.075, 0.026, false, false)), neckGoose: part((mb) => { neck(mb, 0.17, 0.021, false, true); }),
    wingL: part(fowlWing(1)), wingR: part(fowlWing(-1)), fowlLeg: part(fowlLeg),
    shell: part(shell), ttHead: part(ttHead), log: part(log),
    flyL: part(flyWing(1)), flyR: part(flyWing(-1)), flyBody: part(flyBody),
  });
}

// ---------------------------------------------------------------- coats
const pk = (h) => parseInt(h.slice(1), 16);
const coat = (a, b, c, d, e, f = '#303030') => [pk(a), pk(b), pk(c), pk(d), pk(e), pk(f)];
export const COATS = {
  squirrel: [coat('#9a6a42', '#6a482c', '#9a6a42', '#9a6a42', '#f4eee2'), coat('#8c7860', '#5c4e40', '#8c7860', '#8c7860', '#f0eade'), coat('#b06c38', '#7a4826', '#b06c38', '#b06c38', '#f6ecdc')],
  drake: coat('#8f8a80', '#1f2421', '#6a3f2a', '#1f5a3c', '#b9b5aa', '#d9b52c'), hen: coat('#8a6a48', '#5b4530', '#96754f', '#8f7452', '#b59a74', '#c98a3a'), spot: coat('#6f5b46', '#3a3028', '#8a755a', '#cbb894', '#9a8466', '#3a3a34'), duckling: coat('#8a7434', '#5c4c26', '#dcc05a', '#d8ba52', '#e8d47c', '#6a5a4a'),
  goose: coat('#8b7a66', '#2a2622', '#b8a68e', '#24221f', '#d9d0c0', '#26241f'), greylag: coat('#8d8272', '#d9d4c8', '#a89c88', '#97897a', '#cfc7b8', '#d98a4a'),
  turtle: [coat('#4a4a2c', '#2f3420', '#4a4a2c', '#5a6236', '#a8954a'), coat('#56492e', '#352d1e', '#56492e', '#667040', '#b09a50')],
  log: coat('#5f4c3a', '#4b3b2d', '#55663a', '#5f4c3a', '#a08562'),
  fly: [coat('#f3f1e6', '#4a4a48', '#eceadb', '#222222', '#3a3630'), coat('#f3dc4e', '#5a4a1c', '#f0cf3e', '#222222', '#3a3020'), coat('#6f93d8', '#26324e', '#86a4de', '#222222', '#2c2c34'), coat('#1d1f2a', '#e8d27a', '#2a4a74', '#222222', '#16161a'), coat('#e88a32', '#2a201a', '#dd7a2a', '#222222', '#2a221c')],
};
