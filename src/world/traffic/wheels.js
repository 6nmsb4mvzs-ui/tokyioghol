// Wheels: a tyre and a rim of one of a dozen designs, as unit shapes (radius 1, 1 wide, the
// outer face at +x) scaled for every car. The rim's own parts are marked in the vertex alpha:
// only they take the car's rim colour (the tyre and the brake disc keep theirs).
import { MeshBuilder, F_GLASS } from '../../gfx/builder.js';
import { L } from '../../gfx/textures.js';
import { SLOT, sheet, poly, lerp } from './body.js';

const TAU = Math.PI * 2;
// n spokes, w0/w1 half width at the hub and the rim, x0/x1 how far out their face lies there,
// tw: twin spokes this far apart, rr: rim radius, lip: width of the polished lip, hub radius
export const RIMS = {
  five: { n: 5, w0: 0.105, w1: 0.075, x0: 0.36, x1: 0.42, rr: 0.7, lip: 0.02, hub: 0.15 },
  twin: { n: 5, w0: 0.05, w1: 0.036, x0: 0.34, x1: 0.42, tw: 0.13, rr: 0.71, lip: 0.02, hub: 0.15 },
  ten: { n: 10, w0: 0.036, w1: 0.03, x0: 0.36, x1: 0.42, rr: 0.72, lip: 0.02, hub: 0.14 },
  six: { n: 6, w0: 0.085, w1: 0.058, x0: 0.2, x1: 0.4, rr: 0.72, lip: 0.025, hub: 0.15 },
  mesh: { n: 10, w0: 0.022, w1: 0.018, x0: 0.24, x1: 0.32, cross: 0.32, rr: 0.7, lip: 0.075, hub: 0.13 },
  dish: { n: 5, w0: 0.12, w1: 0.085, x0: 0.02, x1: 0.06, rr: 0.72, lip: 0.14, hub: 0.16, bolts: 1 },
  wat: { n: 8, w0: 0.045, w1: 0.056, x0: 0.16, x1: 0.24, rr: 0.66, lip: 0.06, hub: 0.17 },
  multi: { n: 20, w0: 0.014, w1: 0.016, x0: 0.34, x1: 0.43, rr: 0.73, lip: 0.018, hub: 0.13 },
  star: { n: 7, w0: 0.05, w1: 0.05, x0: 0.33, x1: 0.42, rr: 0.7, lip: 0.02, hub: 0.15 },
  cap: { cap: 10, rr: 0.66, x0: 0.44, x1: 0.4 },
  disc: { cap: 7, rr: 0.7, x0: 0.44, x1: 0.42, slot: 0.05 },
  steel: { steel: 8, rr: 0.63, x0: 0.12, x1: 0.26 },
  moon: { moon: 1, rr: 0.62, white: 1 },
};
export const RIM_NAMES = Object.keys(RIMS);

function lathe(b, P, k, hint) { // P: [x, r] outline turned round the x axis
  const G = [];
  for (let i = 0; i <= k; i++) { const a = (i / k) * TAU, c = Math.cos(a), s = Math.sin(a); G.push(P.map(([x, r]) => [x, r * s, r * c])); }
  sheet(b, G, hint || ((p) => [0, p[1], p[2]]));
}
const rim = (b, c = '#ffffff') => { b.mat(L.WHITE_GLOSS, 0, F_GLASS).hex(c); b.ca = SLOT.rim; };
const dark = (b, c = '#0c0c0d') => { b.mat(L.WHITE, 0, 0).hex(c); b.ca = 255; };

function build(D, far) {
  const b = new MeshBuilder(far ? 512 : 4096), k = far ? 12 : 28, R = D.rr;
  dark(b, '#121213');
  if (far) {
    lathe(b, [[-0.46, 0.7], [-0.5, 0.86], [-0.4, 1], [0.4, 1], [0.5, 0.86], [0.46, R]], k);
    rim(b, '#c4c4c4'); lathe(b, [[0.42, R], [0.3, 0.4], [0.32, 0.0]], k, () => [1, 0, 0]);
    return b.toGeometry();
  }
  // the tyre: tread, shoulders, sidewalls with a fine ridge
  lathe(b, [[-0.42, R], [-0.485, R + 0.06], [-0.5, (R + 1) / 2], [-0.475, 0.95], [-0.41, 0.988], [-0.3, 1], [0.3, 1], [0.41, 0.988], [0.475, 0.95], [0.5, (R + 1) / 2]], k);
  if (D.white) { b.mat(L.WHITE, 0, 0).hex('#e4e0d4'); lathe(b, [[0.5, (R + 1) / 2], [0.503, R + 0.1], [0.485, R + 0.045]], k, () => [1, 0, 0]); dark(b, '#121213'); lathe(b, [[0.485, R + 0.045], [0.45, R]], k, () => [1, 0, 0]); }
  else lathe(b, [[0.5, (R + 1) / 2], [0.488, R + 0.05], [0.45, R - 0.002]], k, () => [1, 0.1, 0]);
  dark(b, '#17181a');
  lathe(b, [[-0.42, R], [-0.40, 0]], k, () => [-1, 0, 0]);                       // the back
  if (D.cap || D.moon) {
    rim(b);
    if (D.moon) {
      lathe(b, [[0.45, R], [0.47, R - 0.03], [0.42, R - 0.07]], k, () => [1, 0, 0]);
      b.hex('#8a8c90'); lathe(b, [[0.42, R - 0.07], [0.36, R - 0.2]], k, () => [1, 0, 0]);
      b.hex('#ffffff'); lathe(b, [[0.36, R - 0.2], [0.44, R - 0.24], [0.5, 0.2], [0.53, 0]], k, (p) => [1, 0, 0]);
      return b.toGeometry();
    }
    lathe(b, [[0.45, R], [0.47, R - 0.03], [0.455, R - 0.08], [D.x0, 0.32], [0.46, 0.16], [0.47, 0]], k, () => [1, 0, 0]);
    dark(b, '#1a1b1d');
    for (let i = 0; i < D.cap; i++) { // the slots
      const a = (i / D.cap) * TAU, w = D.slot || 0.16, P = [];
      for (const [r, h] of [[0.36, 0.45], [0.36, -0.45], [R - 0.1, -1], [R - 0.1, 1]]) { const q = a + h * w * (r < 0.4 ? 1.3 : 0.9); P.push([lerp(D.x0, 0.455, (r - 0.32) / (R - 0.4)) + 0.006, r * Math.sin(q), r * Math.cos(q)]); }
      poly(b, P, [1, 0, 0]);
    }
    return b.toGeometry();
  }
  // the barrel inside, the brake disc
  dark(b, '#26282b');
  lathe(b, [[0.4, R - 0.035], [-0.4, R - 0.06]], k, (p) => [0, -p[1], -p[2]]);
  if (D.steel) {
    rim(b);
    lathe(b, [[0.45, R], [0.465, R - 0.025], [0.42, R - 0.04], [0.3, R - 0.06], [D.x1, R - 0.09], [D.x0 + 0.06, 0.44], [D.x0, 0.36], [D.x0 + 0.16, 0.24], [D.x0 + 0.18, 0]], k, () => [1, 0, 0]);
    dark(b, '#141516');
    for (let i = 0; i < D.steel; i++) { const a = (i / D.steel) * TAU, P = []; for (let j = 0; j < 8; j++) { const q = (j / 8) * TAU, y = 0.475 * Math.sin(a) + 0.045 * Math.cos(q), z = 0.475 * Math.cos(a) + 0.045 * Math.sin(q); P.push([D.x0 + 0.115, y, z]); } poly(b, P, [1, 0, 0]); }
    return b.toGeometry();
  }
  b.mat(L.METAL, 0, F_GLASS).hex('#8a8d91'); b.ca = 255;
  lathe(b, [[-0.02, 0.54], [-0.02, 0.24]], 24, () => [1, 0, 0]);
  dark(b, '#2c2e31'); lathe(b, [[0.04, 0.24], [0.04, 0]], 12, () => [1, 0, 0]);
  // lip and face of the rim
  rim(b);
  const xl = D.lip > 0.05 ? D.x1 : 0.4;
  if (D.lip > 0.05) { b.hex('#ffffff'); b.ca = 255; b.hex('#d4d7db'); }          // a polished step lip stays silver
  lathe(b, [[0.45, R], [0.47, R - 0.012], [0.455, R - 0.028], [xl + 0.02, R - 0.03 - D.lip * 0.35]], k, (p) => [1, -p[1], -p[2]]);
  rim(b);
  const ro = R - 0.03 - D.lip * 0.35, ri = ro - 0.05;
  lathe(b, [[xl + 0.02, ro], [xl + 0.02, ri], [xl - 0.1, ri - 0.01]], k, () => [1, 0, 0]);
  if (D.bolts || D.cross) { b.mat(L.METAL, 0, F_GLASS).hex('#aeb2b6'); b.ca = 255; const n = 20; for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU, r = (ro + ri) / 2, c = 0.013, y = r * Math.sin(a), z = r * Math.cos(a); poly(b, [[xl + 0.032, y - c, z - c], [xl + 0.032, y + c, z - c], [xl + 0.032, y + c, z + c], [xl + 0.032, y - c, z + c]], [1, 0, 0]); } rim(b); }
  // the spokes: a face bent toward the hub and two flanks
  const spoke = (a0, a1, w0, w1) => {
    const st = [[D.hub * 0.8, 0], [lerp(D.hub, ri, 0.35), 0.35], [lerp(D.hub, ri, 0.7), 0.72], [ri + 0.012, 1]], F = [], G0 = [], G1 = [];
    for (const [r, t] of st) {
      const a = lerp(a0, a1, t), w = lerp(w0, w1, t), x = lerp(D.x0, D.x1, t * t) + 0.012 - 0.045 * Math.sin(Math.PI * t) * (D.x1 > 0.3 ? 1 : 0), c = Math.cos(a), s = Math.sin(a), d = 0.13;
      const p = (o, xx) => [xx, r * s + o * c, r * c - o * s];
      F.push([p(-w, x - 0.012), p(-w * 0.72, x), p(w * 0.72, x), p(w, x - 0.012)]);
      G0.push([p(-w, x - 0.012), p(-w * 0.8, x - d)]); G1.push([p(w, x - 0.012), p(w * 0.8, x - d)]);
    }
    sheet(b, F, [1, 0, 0]);
    b.hex('#9a9ca0'); const m = lerp(a0, a1, 0.5);
    sheet(b, G0, [0, -Math.cos(m), Math.sin(m)]); sheet(b, G1, [0, Math.cos(m), -Math.sin(m)]);
    b.hex('#ffffff');
  };
  for (let i = 0; i < D.n; i++) {
    const a = (i / D.n) * TAU;
    if (D.cross) { spoke(a, a + D.cross, D.w0, D.w1); spoke(a, a - D.cross, D.w0, D.w1); }
    else if (D.tw) { spoke(a - D.tw * 0.7, a - D.tw, D.w0, D.w1); spoke(a + D.tw * 0.7, a + D.tw, D.w0, D.w1); }
    else spoke(a, a, D.w0, D.w1);
  }
  // the hub, its cap and nuts
  lathe(b, [[D.x0 - 0.1, D.hub + 0.03], [D.x0 + 0.004, D.hub], [D.x0 + 0.014, D.hub * 0.6]], 16, () => [1, 0, 0]);
  b.hex('#8a8c90'); lathe(b, [[D.x0 + 0.02, D.hub * 0.6], [D.x0 + 0.045, D.hub * 0.45], [D.x0 + 0.05, 0]], 12, () => [1, 0, 0]);
  dark(b, '#1c1d1f');
  for (let i = 0; i < 5; i++) { const a = ((i + 0.5) / 5) * TAU, r = D.hub * 0.78, c = 0.014, y = r * Math.sin(a), z = r * Math.cos(a), x = D.x0 + 0.018; poly(b, [[x, y - c, z - c], [x, y + c, z - c], [x, y + c, z + c], [x, y - c, z + c]], [1, 0, 0]); }
  return b.toGeometry();
}
const MADE = {};
export const wheelGeo = (name) => MADE[name] || (MADE[name] = build(RIMS[name] || RIMS.five, false));
export const wheelFar = () => MADE.$far || (MADE.$far = build({ rr: 0.7 }, true));
// the brake caliper: it turns with the steering but does not roll (its colour from the car)
export function caliperGeo() {
  if (MADE.$cal) return MADE.$cal;
  const b = new MeshBuilder(256);
  b.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#ffffff'); b.ca = SLOT.rim;
  const A = [], k = 5, a0 = -0.42, a1 = 0.42;
  for (let i = 0; i <= k; i++) { const a = lerp(a0, a1, i / k), c = Math.cos(a), s = Math.sin(a); A.push([[-0.12, 0.6 * s, 0.6 * c], [0.1, 0.6 * s, 0.6 * c], [0.13, 0.57 * s, 0.57 * c], [0.13, 0.41 * s, 0.41 * c], [0.1, 0.37 * s, 0.37 * c], [-0.12, 0.37 * s, 0.37 * c]]); }
  sheet(b, A, (p) => [p[0] + 0.02, 0, 0].map((v, i) => (i ? p[i] * 0.4 : v)));
  for (const i of [0, k]) poly(b, A[i], [0, i ? 1 : -1, 0]);
  return (MADE.$cal = b.toGeometry());
}
