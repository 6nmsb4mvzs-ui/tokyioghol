// The cuts: how each kind of garment is built round a body, what it covers, where it hangs in a
// shop and which slot it takes. The same numbers tell the painter where hems, cuffs and seams are.
//
// Tiles (a garment has one square picture; fractions of it, x to the right, y down):
//   TOP   torso all round x 0-1 y 0-.5 (middle of the back at the edges), sleeve x 0-.5 y .5-1,
//         hood and collar x .5-1 y .5-1 (its lowest strip: ribs, lining, straps)
//   LEGS  one trouser leg x 0-.5, the other x .5-1; they meet at the middle of the front / inseam
//   SKIRT all round, waist at the top; DRESS torso y 0-.36, skirt .36-.72, sleeve and collar below
//   FULL  shoes and accessories: their own little layouts
import { hand } from './hands.js';
import { Mesher, cross, norm, add, scl, sub, mix } from './mesh.js';
import { TAU, TORSO, ARM, LEG, clamp01, lerp, sstep, ringPt, torsoW, byHeight } from './rig.js';
import { ZONE, ARM_CUT, LEG_CUT, torso, arm, legs, upper, sole, rows, skirtW, wob, crease, openA, footX, footW, interp } from './surf.js';
import { headPoint, skullPoint, buildBody, FEAT } from './body.js';
import { crownOf } from './head.js';
import { foldHeight, sleeveFolds, torsoFolds, legFolds, reliefTorso } from './folds.js';
import { JEWELS, buildJewel, buildHardware, jewelFlags, setMaker, wrapOf } from './jewel.js';
import { JT, tileAt, setTile } from './metal.js';

const bits = (...z) => z.reduce((m, k) => m | (1 << ZONE[k]), 0);
export const has = (f, w) => (' ' + f + ' ').includes(' ' + w + ' ');

// ---------------------------------------------------------------- tops
// hem, air at chest / waist / hem, sleeve end (0: none), air of the sleeve above / below,
// cuff and hem band, collar, front, blouse (bulge above the band), len: front opening
const near = (v, k) => 0.006 + Math.max(0, v - 0.006) * k;
const T = (o) => { const c = { slot: 'top', tier: 0, hem: 0.88, ch: 0.02, wa: 0.026, he: 0.028, sl: 0, su: 0.018, sf: 0.018, band: 0, cuff: 0, col: '', blouse: 0, front: '', sex: 2, ...o }; if (c.ch > 0.012) { c.ch = near(c.ch, 0.76); c.wa = near(c.wa, 0.66); c.he = near(c.he, 0.72); } if (c.sl) { c.su = near(c.su, c.sl > 1.05 ? 0.8 : 0.66); c.sf = near(c.sf, c.sl > 1.05 ? 0.8 : 0.56); } c.blouse *= 0.7; return c; };
export const TOPS = {
  tee: T({ rail: 'tee', sl: 1.135, su: 0.02, sf: 0.034, hem: 0.875 }),
  baby: T({ rail: 'tee', sl: 1.21, su: 0.008, sf: 0.011, hem: 1.015, ch: 0.006, wa: 0.008, he: 0.008, sex: 1 }),
  boxy: T({ rail: 'tee', sl: 1.085, su: 0.032, sf: 0.046, hem: 0.93, ch: 0.036, wa: 0.05, he: 0.054 }),
  tank: T({ rail: 'tee', cut: 'tank', hem: 0.915, ch: 0.007, wa: 0.011, he: 0.0155 }),
  corset: T({ rail: 'tee', cut: 'corset', hem: 0.985, ch: 0.007, wa: 0.003, he: 0.008, sex: 1 }),
  ls: T({ rail: 'long', sl: 0.858, su: 0.02, sf: 0.02, hem: 0.875, cuff: 0.03 }),
  lsfit: T({ rail: 'long', sl: 0.852, su: 0.007, sf: 0.007, hem: 0.965, ch: 0.006, wa: 0.009, he: 0.017, sex: 1 }),
  shirt: T({ rail: 'long', sl: 0.858, su: 0.02, sf: 0.017, hem: 0.835, ch: 0.026, wa: 0.034, he: 0.034, cuff: 0.055, col: 'shirt', front: 'buttons', tail: 0.04 }),
  shirtc: T({ rail: 'long', sl: 0.858, su: 0.016, sf: 0.014, hem: 1.0, ch: 0.016, wa: 0.02, he: 0.02, cuff: 0.05, col: 'shirt', front: 'buttons', sex: 1 }),
  shirtss: T({ rail: 'long', sl: 1.125, su: 0.026, sf: 0.04, hem: 0.88, ch: 0.028, wa: 0.038, he: 0.04, col: 'camp', front: 'buttons' }),
  knit: T({ rail: 'long', sl: 0.848, su: 0.024, sf: 0.026, hem: 0.895, ch: 0.028, wa: 0.034, he: 0.03, cuff: 0.055, band: 0.055, blouse: 0.012, thick: 1 }),
  knitc: T({ rail: 'long', sl: 0.848, su: 0.022, sf: 0.026, hem: 1.02, ch: 0.022, wa: 0.026, he: 0.02, cuff: 0.055, band: 0.05, blouse: 0.01, thick: 1, sex: 1 }),
  cardi: T({ rail: 'long', slot: 'outer', tier: 1, sl: 0.848, su: 0.024, sf: 0.026, hem: 0.88, ch: 0.03, wa: 0.036, he: 0.034, cuff: 0.05, band: 0.05, blouse: 0.008, front: 'open', gap: 0.2, thick: 1 }),
  cardic: T({ rail: 'long', slot: 'outer', tier: 1, sl: 0.848, su: 0.018, sf: 0.02, hem: 1.0, ch: 0.018, wa: 0.022, he: 0.018, cuff: 0.045, band: 0.045, front: 'open', gap: 0.22, thick: 1, sex: 1 }),
  vestk: T({ rail: 'long', cut: 'vest', hem: 0.92, ch: 0.02, wa: 0.026, he: 0.022, band: 0.05, thick: 1 }),
  crew: T({ rail: 'hoodie', sl: 0.85, su: 0.03, sf: 0.032, hem: 0.905, ch: 0.034, wa: 0.044, he: 0.03, cuff: 0.055, band: 0.055, blouse: 0.018, thick: 1 }),
  hoodie: T({ rail: 'hoodie', sl: 0.85, su: 0.032, sf: 0.034, hem: 0.9, ch: 0.036, wa: 0.046, he: 0.03, cuff: 0.055, band: 0.06, blouse: 0.02, col: 'hood', thick: 1 }),
  hoodc: T({ rail: 'hoodie', sl: 0.85, su: 0.026, sf: 0.032, hem: 1.02, ch: 0.028, wa: 0.034, he: 0.022, cuff: 0.055, band: 0.05, blouse: 0.012, col: 'hood', thick: 1, sex: 1 }),
  zip: T({ rail: 'hoodie', slot: 'outer', tier: 1, sl: 0.85, su: 0.032, sf: 0.034, hem: 0.9, ch: 0.038, wa: 0.048, he: 0.032, cuff: 0.055, band: 0.06, blouse: 0.02, col: 'hood', front: 'open', gap: 0.13, thick: 1 }),
  zipc: T({ rail: 'hoodie', slot: 'outer', tier: 1, sl: 0.85, su: 0.026, sf: 0.03, hem: 1.02, ch: 0.028, wa: 0.034, he: 0.022, cuff: 0.055, band: 0.05, blouse: 0.012, col: 'hood', front: 'open', gap: 0.12, thick: 1 }),
  vesthood: T({ rail: 'hoodie', slot: 'outer', tier: 1, cut: 'vest', hem: 0.96, ch: 0.03, wa: 0.036, he: 0.03, band: 0.05, col: 'hood', front: 'open', gap: 0.14, thick: 1 }),
  track: T({ rail: 'hoodie', slot: 'outer', tier: 1, sl: 0.85, su: 0.026, sf: 0.026, hem: 0.915, ch: 0.032, wa: 0.038, he: 0.026, cuff: 0.045, band: 0.05, blouse: 0.012, col: 'stand', front: 'open', gap: 0.1 }),
  bomber: T({ rail: 'jacket', slot: 'outer', tier: 2, sl: 0.85, su: 0.042, sf: 0.046, hem: 0.935, ch: 0.05, wa: 0.064, he: 0.034, cuff: 0.055, band: 0.065, blouse: 0.03, col: 'rib', front: 'open', gap: 0.15, thick: 1 }),
  varsity: T({ rail: 'jacket', slot: 'outer', tier: 2, sl: 0.85, su: 0.036, sf: 0.04, hem: 0.915, ch: 0.044, wa: 0.054, he: 0.032, cuff: 0.055, band: 0.06, blouse: 0.022, col: 'rib', front: 'open', gap: 0.15, thick: 1 }),
  leather: T({ rail: 'jacket', slot: 'outer', tier: 2, sl: 0.852, su: 0.026, sf: 0.024, hem: 0.93, ch: 0.04, wa: 0.044, he: 0.038, cuff: 0.03, col: 'lapel', front: 'open', gap: 0.2, thick: 1 }),
  jacket: T({ rail: 'jacket', slot: 'outer', tier: 2, sl: 0.852, su: 0.028, sf: 0.027, hem: 0.915, ch: 0.04, wa: 0.044, he: 0.038, cuff: 0.05, band: 0.05, col: 'shirt', front: 'open', gap: 0.16, thick: 1 }),
  puffer: T({ rail: 'jacket', slot: 'outer', tier: 2, sl: 0.85, su: 0.054, sf: 0.05, hem: 0.93, ch: 0.066, wa: 0.072, he: 0.056, cuff: 0.03, band: 0.03, col: 'stand', front: 'open', gap: 0.12, puff: 0.014, thick: 1 }),
  parka: T({ rail: 'jacket', slot: 'outer', tier: 2, sl: 0.85, su: 0.042, sf: 0.042, hem: 0.72, ch: 0.05, wa: 0.056, he: 0.066, cuff: 0.04, col: 'hoodfur', front: 'open', gap: 0.14, thick: 1 }),
  coat: T({ rail: 'jacket', slot: 'outer', tier: 2, sl: 0.85, su: 0.034, sf: 0.036, hem: 0.42, ch: 0.044, wa: 0.044, he: 0.075, cuff: 0.03, col: 'lapel', front: 'open', gap: 0.18, thick: 1, tile: 'LONG' }),
  blazer: T({ rail: 'jacket', slot: 'outer', tier: 2, sl: 0.855, su: 0.028, sf: 0.026, hem: 0.835, ch: 0.043, wa: 0.046, he: 0.046, cuff: 0.03, col: 'lapel', front: 'open', gap: 0.17, thick: 1 }),
  vest: T({ rail: 'jacket', cut: 'vest', hem: 0.97, ch: 0.014, wa: 0.014, he: 0.016, front: 'buttons' }),
  pvest: T({ rail: 'jacket', slot: 'outer', tier: 2, cut: 'vest', hem: 0.94, ch: 0.056, wa: 0.062, he: 0.05, band: 0.03, col: 'stand', front: 'open', gap: 0.14, puff: 0.014, thick: 1 }),
};
export const TOP_Y = 1.482;

// ---------------------------------------------------------------- trousers, shorts
// waist, hem; radius of the leg at thigh / knee / hem (0: as tight as the leg plus air), hip air
const L = (o) => { const c = { slot: 'bottom', rail: 'jeans', waist: 1.005, hem: 0.045, hip: 0.012, th: 0, kn: 0.08, he: 0.085, air: 0.006, stack: 0.3, sex: 2, ...o }; if (c.hem < 0.4) { if (c.kn > 0.07) c.kn = 0.07 + (c.kn - 0.07) * 0.72; if (c.he > 0.066) c.he = 0.066 + (c.he - 0.066) * 0.72; c.hip = near(c.hip, 0.7); c.air = near(c.air, 0.75); } return c; };
export const LEGS = {
  jeans: L({ kn: 0.082, he: 0.086, stack: 0.5, hip: 0.012, air: 0.012 }),
  baggy: L({ waist: 0.985, kn: 0.1, he: 0.1, hip: 0.02, air: 0.021, stack: 1, hem: 0.032 }),
  huge: L({ waist: 0.98, kn: 0.124, he: 0.136, hip: 0.028, air: 0.03, stack: 0.6, hem: 0.03 }),
  flare: L({ waist: 0.985, kn: 0.068, he: 0.126, hip: 0.005, air: 0.005, stack: 0.15, hem: 0.018 }),
  slim: L({ waist: 0.99, kn: 0.0, he: 0.054, hip: 0.006, air: 0.007, stack: 0.55, hem: 0.075 }),
  slacks: L({ kn: 0.09, he: 0.096, hip: 0.016, air: 0.016, stack: 0.2, hem: 0.035 }),
  cargo: L({ waist: 0.99, kn: 0.1, he: 0.098, hip: 0.022, air: 0.022, stack: 0.9, hem: 0.03, pock: 1 }),
  sweat: L({ kn: 0.09, he: 0.06, hip: 0.02, air: 0.02, stack: 0.8, hem: 0.075, cuff: 1 }),
  wsweat: L({ waist: 0.99, kn: 0.108, he: 0.122, hip: 0.022, air: 0.022, stack: 0.7, hem: 0.02 }),
  capri: L({ waist: 0.985, kn: 0.076, he: 0.078, hip: 0.01, air: 0.011, stack: 0, hem: 0.29 }),
  jorts: L({ rail: 'skirt', waist: 0.985, kn: 0.118, he: 0.126, hip: 0.024, air: 0.026, stack: 0, hem: 0.44 }),
  shorts: L({ rail: 'skirt', waist: 0.99, kn: 0.105, he: 0.108, hip: 0.018, air: 0.02, stack: 0, hem: 0.56 }),
  hot: L({ rail: 'skirt', waist: 0.99, kn: 0.1, he: 0.098, hip: 0.008, air: 0.012, stack: 0, hem: 0.715, sex: 1 }),
};
const K = (o) => ({ slot: 'bottom', rail: 'skirt', tile: 'SKIRT', waist: 0.995, hem: 0.7, hip: 0.008, flare: 0.05, sex: 1, wave: 0, ...o });
export const SKIRTS = {
  mini: K({ hem: 0.695, flare: 0.028 }), pleat: K({ hem: 0.68, flare: 0.075, wave: 0.012, folds: 22 }),
  midi: K({ hem: 0.36, flare: 0.075, wave: 0.012, folds: 9 }), maxi: K({ hem: 0.09, flare: 0.12, wave: 0.02, folds: 9 }),
};
const D = (o) => ({ slot: 'top', dress: 1, rail: 'dress', tile: 'DRESS', cut: 'tank', hem: 0.62, ch: 0.007, wa: 0.01, flare: 0.06, wave: 0.014, folds: 8, tier: 0, sl: 0, su: 0.008, sf: 0.01, he: 0.03, sex: 1, ...o });
export const DRESSES = { slip: D({ hem: 0.5, flare: 0.05 }), mdress: D({ hem: 0.665, flare: 0.07 }), maxid: D({ hem: 0.12, flare: 0.12, wave: 0.022 }) };

// ---------------------------------------------------------------- shoes
// W / TOP: outline and top line; so: thickness of the sole, heel: of its back part, shaft: height
const W1 = [[-0.08, 0], [-0.076, 0.021], [-0.064, 0.034], [-0.04, 0.041], [0, 0.043], [0.06, 0.047], [0.12, 0.05], [0.16, 0.047], [0.185, 0.038], [0.2, 0.022], [0.206, 0]];
const wide = (k, z = 1) => W1.map(([a, b]) => [a < 0 ? a : a * z, b * k]);
const LOWT = [[-0.08, 0.072], [-0.066, 0.088], [-0.04, 0.094], [-0.012, 0.097], [0.02, 0.101], [0.05, 0.093], [0.09, 0.076], [0.13, 0.062], [0.165, 0.053], [0.19, 0.045], [0.206, 0.036]];
const S = (o) => ({ slot: 'shoes', rail: 'shoes', tile: 'SHOE', W: W1, TOP: LOWT, so: 0.028, heel: 0, shaft: 0, ankle: 0.05, e: 2.5, sex: 2, ...o });
export const SHOES = {
  skate: S({ W: wide(1.14), so: 0.034, puff: 1, TOP: LOWT.map(([z, y]) => [z, y + (z < 0.06 ? 0.012 : 0.009)]), e: 2.9 }),
  low: S({}), high: S({ shaft: 0.165, ankle: 0.053, so: 0.03 }), sock: S({ W: wide(0.96), shaft: 0.15, ankle: 0.043, so: 0.03 }),
  clog: S({ W: wide(1.08), so: 0.034, TOP: LOWT.map(([z, y]) => [z, z < -0.03 ? 0.05 : y]) }),
  flat: S({ W: wide(0.86), so: 0.014, open: 1, TOP: [[-0.08, 0.058], [-0.06, 0.066], [0, 0.045], [0.07, 0.036], [0.1, 0.05], [0.15, 0.046], [0.19, 0.036], [0.206, 0.03]], sex: 1 }),
  loafer: S({ W: wide(0.94, 1.02), so: 0.022, heel: 0.012, TOP: [[-0.08, 0.062], [-0.066, 0.078], [-0.03, 0.074], [0.02, 0.076], [0.045, 0.085], [0.09, 0.07], [0.14, 0.056], [0.18, 0.047], [0.21, 0.036]] }),
  mary: S({ W: wide(0.96), so: 0.034, heel: 0.022, open: 1, TOP: [[-0.08, 0.07], [-0.066, 0.086], [-0.03, 0.075], [0.03, 0.06], [0.08, 0.062], [0.13, 0.06], [0.17, 0.052], [0.206, 0.04]], sex: 1 }),
  boot: S({ so: 0.036, heel: 0.012, shaft: 0.225, ankle: 0.052, W: wide(1.02) }),
  boots: S({ so: 0.018, heel: 0.03, shaft: 0.33, ankle: 0.054, W: wide(0.92, 1.05), TOP: LOWT.map(([z, y]) => [z * 1.05, y - (z > 0.1 ? 0.008 : 0)]) }),
  plat: S({ so: 0.062, heel: 0.022, shaft: 0.25, ankle: 0.054, W: wide(1.04), lift: 0.034 }),
  plats: S({ so: 0.06, heel: 0.016, W: wide(1.06), lift: 0.03, TOP: LOWT }),
  furb: S({ so: 0.034, shaft: 0.3, ankle: 0.075, W: wide(1.08), fur: 1, sex: 1 }),
  knee: S({ so: 0.05, heel: 0.022, shaft: 0.425, ankle: 0.052, W: wide(1.0), lift: 0.024, sex: 1 }),
};

// ---------------------------------------------------------------- accessories
const A = (slot, o) => ({ slot, rail: 'acc', tile: 'ACC', sex: 2, ...o });
export const ACCS = {
  cap: A('hat'), beanie: A('hat'), skull: A('hat'), beret: A('hat'), bucket: A('hat'),
  glasses: A('glasses'), goggle: A('glasses'),
  scarf: A('neck'), tie: A('neck'), banda: A('neck'), webcol: A('neck'), bandana: A('hat'),
  bag: A('bag'), tote: A('bag'), sling: A('bag'), backpack: A('bag'),
  belt: A('belt', { tile: 'JEW' }), gloves: A('arms'), armw: A('arms'), fless: A('arms'),
  socks: A('legs'), sockk: A('legs'), legw: A('legs'),
};
export const CUTS = {};
for (const [k, v] of [...Object.entries(TOPS), ...Object.entries(LEGS), ...Object.entries(SKIRTS), ...Object.entries(DRESSES), ...Object.entries(SHOES), ...Object.entries(ACCS), ...Object.entries(JEWELS)]) CUTS[k] = { cut2: v.cut, ...v, id: k, kind: TOPS[k] ? 'top' : LEGS[k] ? 'legs' : SKIRTS[k] ? 'skirt' : DRESSES[k] ? 'dress' : SHOES[k] ? 'shoe' : JEWELS[k] ? 'jewel' : 'acc' };

export const RAILS = [
  ['tee', 'T-shirts & tops'], ['long', 'Shirts & knitwear'], ['hoodie', 'Hoodies & sweats'], ['jacket', 'Jackets & coats'],
  ['jeans', 'Jeans & trousers'], ['skirt', 'Skirts & shorts'], ['dress', 'Dresses'], ['shoes', 'Shoes'], ['acc', 'Accessories'], ['jewel', 'Chains & jewellery'],
];
export const SLOTS = ['top', 'outer', 'bottom', 'shoes', 'belt', 'hip', 'hat', 'glasses', 'ear', 'face', 'neck', 'pend', 'bag', 'arms', 'wrist', 'ring', 'legs'];

// details that change the build and not only the picture (G: the prints, q as in buildCut)
export function geoFlags(cut, flags, G, q = 1) {
  const c = CUTS[cut];
  if (!c) throw new Error('no cut ' + cut);
  if (c.kind === 'jewel') return jewelFlags(cut, flags, G, q);
  const o = [];
  if (cut === 'belt') { if (q) return flags; for (const w of ['wide', 'drape']) if (has(flags, w)) o.push(w); }
  if (cut === 'armw' && q) return flags;
  if (c.kind === 'dress' && has(flags, 'sleeves')) o.push('sleeves');
  if (c.kind === 'top' && c.slot === 'top' && has(flags, 'crop')) o.push('crop');
  if (cut === 'cap' && has(flags, 'back')) o.push('back');
  if (c.kind === 'legs' && has(flags, 'rip') && c.kn > 0.075) o.push('rip');
  return o.join(' ');
}

// ---------------------------------------------------------------- tiles
export const TILE = {
  TOP: { t: [0, 0, 1, 0.5], s: [0, 0.5, 0.5, 0.5], c: [0.5, 0.5, 0.5, 0.5], yT: [TOP_Y, 0.78] },
  LONG: { t: [0, 0, 1, 0.5], s: [0, 0.5, 0.5, 0.5], c: [0.5, 0.5, 0.5, 0.5], yT: [TOP_Y, 0.4] },
  DRESS: { t: [0, 0, 1, 0.36], s: [0, 0.72, 0.5, 0.28], c: [0.5, 0.72, 0.5, 0.28], k: [0, 0.36, 1, 0.36], yT: [TOP_Y, 0.95] },
  LEGS: { l: [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]], yL: [1.02, 0.0] }, SKIRT: { k: [0, 0, 1, 1] },
};
export const S_Y = [1.436, 0.836];     // sleeve: heights at the top and the bottom of its region
const at = (R, u, v) => [R[0] + R[2] * u, R[1] + R[3] * v];

// folds (folds.js); the people further away get a few broad ones
const stackFold = (o, q) => { const F = [legFolds(o, -1), legFolds(o, 1)]; return q ? (sd, y, t) => (y > 0.94 ? 0 : foldHeight(F[sd < 0 ? 0 : 1], t * TAU, y, 0.085, 0.0084)) : (sd, y, t) => (y > 0.8 ? 0 : 0.8 * foldHeight(F[sd < 0 ? 0 : 1], t * TAU, y, 0.085, 0.0125)); };
const sleeveFold = (c, q) => { const F = sleeveFolds(c); return (y, a) => foldHeight(F, a, y, 0.055, q ? 0.0078 : 0.0105); };
const torsoFold = (c, q) => { const F = torsoFolds(c); return (y, a) => {
  if (c.puff) return q ? c.puff * (Math.pow(Math.abs(Math.sin((y - c.hem) * 41)), 0.6) - 0.5) + 0.002 * wob(a * 6, y * 30, 2) : c.puff * (Math.abs(Math.sin((y - c.hem) * 41)) - 0.4);
  return foldHeight(F, a, y, 0.15, q ? 0.0095 : 0.0165);
}; };

// ---------------------------------------------------------------- building
// cut, sex, quality (0: people, 1: the player), details -> { mesh, hide: zones of the skin it
// covers, over: zones of the clothes under it, lift }
// env: what else is worn (jewel.js: chains lie on it)
export function buildCut(id, sex, q, flags = '', env = null) {
  const c0 = CUTS[id], M = new Mesher();
  if (c0.kind === 'jewel' || RAW[id]) { if (RAW[id]) RAW[id](M, sex, q, flags, env); else buildJewel(M, sex, q, id, flags, env); return { ...M.finish(), hide: 0, over: 0, lift: 0 }; }
  let c = c0;
  if (has(flags, 'crop') && c.kind === 'top') c = { ...c, hem: Math.max(c.hem, 1.0) };
  if (has(flags, 'sleeves') && c.kind === 'dress') c = { ...c, sl: 0.855 };
  // below a jacket the leaves of a collar stay close to the neck, and their points go under its lapels
  if (has(flags, 'under') && (c.col === 'shirt' || c.col === 'camp')) c = { ...c, under: 1 };
  const r = { hide: 0, over: 0, lift: c.lift || 0 };
  ({ top: buildTop, dress: buildTop, legs: buildLegs, skirt: buildSkirt, shoe: buildShoe, acc: buildAcc })[c.kind](M, sex, q, c, r, flags);
  let m = M.finish(sex);
  if (id === 'belt' || (id === 'armw' && q)) { const H = new Mesher(); if (id === 'armw') setTile((u, v) => [u * 0.48, 0.42 + v * 0.56]); buildHardware(H, id, sex, q, flags, m); setTile(null); if (H.P.length) m = join(m, H.finish()); }
  // through the holes of ripped wide trousers the knees show
  if (has(flags, 'rip') && c.kind === 'legs') r.hide &= ~bits('leg2', 'leg3', 'leg4');
  return { ...m, ...r };
}

// two finished pieces as one
function join(a, b) {
  const o = { n: a.n + b.n, idx: a.idx.concat(b.idx.map((i) => i + a.n)) };
  for (const k of ['pos', 'nor', 'uv', 'si', 'sw', 'ao', 'part', 'lo']) { const x = new a[k].constructor(a[k].length + b[k].length); x.set(a[k]); x.set(b[k], a[k].length); o[k] = x; }
  return o;
}
setMaker((id, sex, q) => (id === 'body' ? buildBody(sex, q, (u, v) => [u, v]) : buildCut(id, sex, q)));

function buildTop(M, sex, q, c, r) {
  const Q = TILE[c.tile || 'TOP'], uvT = (t, y) => at(Q.t, t, clamp01((Q.yT[0] - y) / (Q.yT[0] - Q.yT[1]))), dress = c.kind === 'dress';
  const uvS = (t, y) => at(Q.s, t, clamp01((S_Y[0] - y) / (S_Y[0] - S_Y[1]))), uvC = (u, v) => at(Q.c, clamp01(u), clamp01(v));
  const hem = dress ? 0.98 : c.hem, by = c.band ? hem + c.band : hem;
  const ease = (y) => {
    let e = y > 1.32 ? lerp(c.ch, 0.004 + c.ch * 0.42, sstep(1.32, 1.46, y)) : y > 1.1 ? lerp(c.wa, c.ch, sstep(1.1, 1.32, y)) : lerp(dress ? c.wa : c.he, c.wa, sstep(by, 1.1, y));
    if (c.blouse) e += c.blouse * Math.exp(-(((y - by - 0.055) / 0.05) ** 2));
    if (c.band && y < by) e = Math.min(e, 0.012 + c.tier * 0.006);
    // loose cloth hangs straight down from the chest and the shoulder blades
    const hang = clamp01((c.wa - 0.01) / 0.03);
    return [lerp(0, (sex ? 0.146 : 0.163) + c.ch, hang * (c.band && y < by ? 0 : 1)) * (y < 1.32 ? 1 : 0), e, y < 1.27 ? hang * ((sex ? 0.117 : 0.112) + c.ch * 0.85) * (c.band && y < by ? 0 : 1) : 0, y < 1.27 ? hang * (0.101 + c.ch * 0.8) * (c.band && y < by ? 0 : 1) : 0];
  };
  const open = c.front === 'open';
  const gap = open ? (y) => lerp(c.gap * 0.75, c.gap * (c.band ? 0.8 : 1.35), sstep(1.36, hem, y)) + (c.col === 'lapel' ? 0.2 * sstep(1.12, 1.42, y) : 0.14 * sstep(1.32, 1.46, y)) : 0;
  const touch = lerp(1, 0.45, clamp01(c.ch / 0.04)), f = torsoFold(c, q), n = Math.round((1.48 - hem) / (q ? 0.016 : c.puff ? 0.04 : 0.075));
  const keep = [1.365, 1.2, 1.02, 0.785].concat(c.band ? [by, by + 0.012, by + 0.05] : [], [1.46, 1.446, 1.428, 1.402]);
  const lo = (y) => (c.tier ? 0 : Math.max(0, (y > 1.32 ? lerp(c.ch, 0.004 + c.ch * 0.42, sstep(1.32, 1.46, y))  : Math.min(Math.min(c.ch, c.wa) - 0.006, lerp(Math.max(0, Math.min(c.he, c.wa) - 0.0185), 1, sstep(1.0, 1.12, y))) + 0.006) - 0.006));
  const top = c.col === 'turtle' ? 1.478 : 1.472, drop = c.col === 'shirt' || c.col === 'camp' ? 0.03 : c.cut2 === 'vest' ? 0.02 : 0.02;
  const nc = open ? (q ? 65 : 15) : q ? 64 : 14;
  torso(M, sex, { top, hem, drop, ease, n, nc, open: gap, keep, uv: uvT, fold: (y, a) => (c.band && y < by ? (q ? 0.0008 * Math.sin(a * 60) : 0) : f(y, a) * (open ? sstep(0, 0.4, Math.abs(a) - gap(y)) : 1) + touch * Math.max(0, reliefTorso(sex, y, a))), up: 0.003 + c.ch * 0.26, lo, w: hem < 0.9 ? (p) => skirtW(p) : null, hemDrop: c.tail ? (a) => -c.tail * (0.5 + 0.5 * Math.cos(2 * a)) + c.tail * 0.3 : null });
  // cloth turned in at the hem (seen from below and through an open front)
  if (q) torso(M, sex, { top: hem + 0.03, hem: hem + 0.0005, drop: 0, ease: (y) => { const e = ease(hem + 0.001); return [Math.max(0, e[0] - 0.006), e[1] - 0.005 - 0.004 * ((y - hem) / 0.03), Math.max(0, e[2] - 0.006), Math.max(0, e[3] - 0.006)]; }, n: 1, nc, open: gap, keep: [], uv: (t) => uvT(t, hem + 0.012), fold: (y, a) => (c.band ? 0 : f(hem, a)) - 0.001, zone: ZONE.trim, lo, hemDrop: c.tail ? (a) => -c.tail * (0.5 + 0.5 * Math.cos(2 * a)) + c.tail * 0.3 : null, w: hem < 0.9 ? skirtW : null });
  const Y = ['yoke', 'chest', 'belly', 'pelvis'], cutY = [1.365, 1.2, 1.02, 0.785];
  const bare = c.cut2 === 'tank' || c.cut2 === 'corset';
  Y.forEach((z, i) => { if (hem <= cutY[i] + 0.002 && !(i === 0) && !(bare && i <= 1)) { if (!open) { r.hide |= 1 << ZONE[z]; if (c.tier) r.over |= 1 << ZONE[z]; } } });
  if (c.sl) {
    const e = (y) => { let k = y > 1.15 ? c.su : lerp(c.sf, c.su, sstep(1.0, 1.16, y)); if (c.sl > 1.05) k = lerp(c.sf, c.su, sstep(c.sl, 1.36, y)); if (c.cuff && y < c.sl + c.cuff) k = Math.min(k, 0.008 + c.tier * 0.005 + (c.thick ? 0.003 : 0)); else if (c.blouse) k += c.blouse * 0.5 * Math.exp(-(((y - c.sl - c.cuff - 0.035) / 0.035) ** 2)); return k; };
    const sf = sleeveFold(c, q);
    for (const sd of [-1, 1]) {
      const n1 = c.sl > 1.05 ? (q ? 12 : 2) : (q ? 38 : c.puff ? 9 : 6);
      const ko = c.cuff ? [c.sl + c.cuff, c.sl + c.cuff + 0.012] : [];
      const F = (y, a) => (c.cuff && y < c.sl + c.cuff ? 0 : sf(y, a) + (c.puff ? c.puff * 0.8 * (Math.abs(Math.sin((y - c.sl) * 44)) - 0.5) : 0));
      arm(M, sex, sd, { end: c.sl, ease: e, yoke: 0.003 + c.ch * 0.34, n: n1, nc: q ? 28 : 8, uv: uvS, fold: F, keep: ko, lo: (y) => (c.tier ? 0 : Math.max(0, lerp(Math.min(e(y), 0.004 + c.ch * 0.42) * 0.55, e(y), sstep(1.41, 1.3, y)) - 0.005)) });
      if (q) arm(M, sex, sd, { top: c.sl + 0.022, end: c.sl + 0.0003, ease: (y) => e(c.sl + 0.001) - 0.0045, n: 1, nc: 28, uv: (t) => uvS(t, c.sl + 0.01), zone: ZONE.trim });
    }
    ['arm1', 'arm2', 'arm3', 'arm4'].forEach((z, i) => { if (c.sl <= ARM_CUT[i] + 0.012) { r.hide |= 1 << ZONE[z]; if (c.tier) r.over |= 1 << ZONE[z]; } });
    if (c.tier && c.sl < 1.05) r.over |= bits('trim');
  }
  if (c.tier === 0 && c.hem < 0.93) r.tuck = 1;
  collar(M, sex, q, c, uvC, r);
  if (dress) {
    const uvK = (t, y) => at(Q.k, t, clamp01((1.0 - y) / (1.0 - c.hem)));
    skirt(M, sex, q, { ...c, waist: 0.995, hip: 0.012 }, uvK);
    r.hide |= bits('pelvis');
  }
}

// ---------------------------------------------------------------- collars and hoods
function collar(M, sex, q, c, uv, r) {
  const k = sex ? 0.92 : 1, N1 = q ? 36 : 12, e = 0.004 + c.ch * 0.42;
  const cw = byHeight([[1.43, 'chest'], [1.5, 'neck']]);
  const W = (p) => { const b = Math.abs(p[0]) > 0.075 ? torsoW([p[0], Math.min(p[1], 1.44), p[2]]) : cw(Math.min(p[1], 1.47)); return b; };
  // a band round the neck: rows [y, radius out, lean of the front], v from 0 (outside top)
  const ring = (R, o = {}) => {
    const g = o.gap || 0, n = R.length - 1, nc = g ? N1 + 1 : N1;
    M.grid(n, nc, (i, j) => {
      const a = g ? openA(j, nc, g) : -Math.PI + (j / nc) * TAU;
      const [y, rr, fz = 0, dy = 0] = R[i], cf = Math.max(0, Math.cos(a));
      const p = ringPt(0, y - dy * cf * cf - (o.drop || 0) * cf * cf, -0.011, (0.062 + rr) * k, (0.062 + rr) * k, (0.056 + rr + fz * cf) * k, (0.062 + rr) * k, a, 2.1);
      return { p, uv: uv((j / nc) * (o.u1 ?? 1), lerp(o.v0 ?? 0, o.v1 ?? 1, i / n)), w: W(p), part: ZONE.extra, ao: o.ao ?? 1 };
    }, { ref: [0, 1.45, 0], skip: g ? (nc - 1) / 2 : -1 });
  };
  const col = c.col;
  if (!col) return;            // (a plain neckline is cut and bound in the picture)
  if (col === 'rib' || col === 'turtle') { const h = col === 'turtle' ? 0.05 : 0.026; ring([[1.452, 0.024 + e, 0.004, 0.02], [1.462 + h * 0.5, 0.013 + e * 0.6, 0.002, 0.012], [1.466 + h, 0.008 + e * 0.4, 0, 0.012], [1.462 + h, 0.003, 0, 0.012], [1.452, 0.008, 0, 0.02]], { gap: c.front === 'open' ? 0.45 : 0, v0: 0.8, v1: 1 }); return; }
  if (col === 'stand') { const e2 = e * 0.8; ring([[1.446, 0.032 + e2, 0.006, 0.02], [1.475, 0.021 + e2, 0.008, 0.012], [1.512, 0.018 + e2, 0.012, 0.01], [1.517, 0.013 + e2, 0.01, 0.01], [1.47, 0.012 + e2, 0.004, 0.014]], { gap: 0.4, v0: 0, v1: 0.5 }); return; }
  if (col === 'shirt' || col === 'camp') {
    const open = c.front === 'open' || col === 'camp', g = open ? 0.6 : 0.2, nc = N1 + 1, nr = q ? 6 : 3;
    // stand, fold, then the leaf that lies flat on the shoulders. In front it is cut away to both sides
    // and runs out into two points
    M.grid(nr, nc, (i, j) => {
      const R = q ? [[1.462, 0.004], [1.487, 0.0045], [1.4965, 0.0085], [1.4925, 0.0155], [1.477, 0.0275], [1.461, 0.0385], [1.4475, 0.0475]] : [[1.462, 0.004], [1.495, 0.0075], [1.477, 0.0265], [1.447, 0.0475]];
      let [y0, r0] = R[i]; const a0 = openA(j, nc, g), leaf = i >= (q ? 3 : 2) ? (i - (q ? 2 : 1)) / (q ? 4 : 2) : 0, far = Math.abs(a0) - g, tipK = Math.exp(-Math.pow(far / 0.34, 1.6)); if (c.under) { r0 = lerp(r0, 0.0085 + 0.0125 * leaf, leaf ? 1 : 0); y0 = lerp(y0, 1.4965 - 0.026 * leaf, leaf ? 1 : 0); }
      const a = a0 + Math.sign(a0) * (open ? 0.3 : 0.34) * leaf * tipK, cf = Math.max(0, Math.cos(a)), pt = leaf * leaf * tipK * (c.under ? 0.03 : open ? 0.05 : 0.044), eL = c.under ? e * 0.5 : e;
      const p = ringPt(0, y0 - cf * cf * (open ? 0.036 : 0.024) * (1 - 0.35 * leaf * tipK) - pt, -0.011, (0.062 + r0 + eL * leaf + pt * 0.24) * k, (0.062 + r0 + eL * leaf) * k, (0.057 + r0 + eL * leaf + pt * 0.46) * k, (0.062 + r0 + eL * leaf) * k, a, 2.1);
      return { p, uv: uv(j / nc, lerp(0.02, 0.5, i / nr)), w: W(p), part: ZONE.extra, ao: i < 2 ? 0.72 : 1 };
    }, { ref: [0, 1.4, 0], skip: (nc - 1) / 2 });
    return;
  }
  if (col === 'lapel') {
    // collar behind the neck running into two lapels that lie flat on the chest
    const T0 = TORSO[sex], t = [], n = q ? 4 : 2, m = q ? 24 : 10, len = c.id === 'coat' ? 1.13 : c.id === 'leather' ? 1.17 : 1.14;
    for (const sd of [-1, 1]) M.grid(m, n, (i, j) => {
      const s = i / m, w = j / n;
      // the fold line: from the middle of the back over the shoulder down to the closing point
      const back = clamp01(s / 0.42), a = lerp(Math.PI, 0.62, back), y = s < 0.42 ? 1.494 - 0.024 * Math.pow(back, 2) : lerp(1.47, len, (s - 0.42) / 0.58);
      let p, o;
      const wid = s < 0.42 ? 0.042 : 0.02 + 0.055 * Math.pow(clamp01(1 - (s - 0.42) / 0.58), 0.8) + (Math.abs(s - 0.52) < 0.05 ? -0.018 : 0);
      if (s < 0.42) { const b = ringPt(0, y, -0.011, 0.07 * k + e, 0.07 * k + e, 0.066 * k + e, 0.07 * k + e, a * sd, 2.1); o = [b[0] * 0.42, 0, (b[2] + 0.011) * 0.42]; const l = Math.hypot(o[0], o[2]) || 1; p = [b[0] + (o[0] / l) * wid * w * 0.8, y - w * w * 0.04 * lerp(1, 0.7, back), b[2] + (o[2] / l) * wid * w * 0.8]; }
      else {
        T0(Math.max(1.0, y), t);
        const gp = lerp(0.052, 0.018, (s - 0.42) / 0.58) + 0.004, x = gp + wid * w, zz = t[4] + (t[2] + c.ch * 0.9 + 0.009) * Math.pow(Math.max(0, 1 - Math.pow(x / (t[1] + c.ch), 2.35)), 1 / 2.35);
        const yy = y - (s < 0.55 ? 0.02 * w : 0.012 * w);
        p = [x * sd, yy, zz + 0.004 * Math.sin(Math.PI * w)];
      }
      return { p, uv: uv(sd > 0 ? 0.5 + 0.5 * w : 0.5 - 0.5 * w, 0.02 + 0.76 * s), w: W(p), part: ZONE.extra };
    }, { ref: [0, 1.3, -0.05] });
    return;
  }
  if (col === 'hood' || col === 'hoodfur') {
    // the hood lying on the back, and a hood that is up (zones "extra" and "trim": one is drawn)
    const fur = col === 'hoodfur';
    const n = q ? 12 : 5, m = q ? 30 : 12, e2 = e * 0.8;
    M.grid(n, m, (i, j) => {
      const s = i / n, a = lerp(-Math.PI + 0.42, Math.PI - 0.42, j / m), bk = (1 - Math.cos(a)) / 2, ph = s * Math.PI;   // a = +-PI at the front
      const A = Math.PI - 0 + a, cf = Math.max(0, Math.cos(A));
      // a soft roll round the neck, deep at the back
      const fat = lerp(0.014, 0.05, Math.pow(1 - cf, 1.4)) * (0.5 + 0.5 * (1 - cf)) + 0.006, rr = 0.074 * k + e2 + fat * 0.85;
      const bx = Math.sin(A), bz = Math.cos(A), up = Math.cos(ph) * fat, out = -Math.sin(ph) * fat * -1;
      const y0 = 1.468 - 0.034 * cf * cf - 0.012 * (1 - cf);
      const rad = rr + (s < 0.5 ? out * 0.7 : out) - 0.4 * fat;
      const p = [bx * rad * 1.04, y0 + up * 0.8 - (bz < 0 ? 0.045 * bz * bz * s : 0), -0.012 + bz * rad * (bz > 0 ? 0.93 : 1.12)];
      return { p, uv: uv(0.04 + 0.92 * (j / m), 0.02 + 0.74 * s), w: W(p), part: ZONE.extra, ao: lerp(0.75, 1, Math.sin(ph)) };
    }, { ref: [0, 1.45, -0.01] });
    // strings
    if (!fur) for (const sd of [-1, 1]) {
      const T0 = TORSO[sex], t = [], P = [];
      for (let i = 0; i <= (q ? 8 : 2); i++) { const y = lerp(1.425, 1.27, i / (q ? 8 : 2)); T0(y, t); P.push({ c: [sd * (0.038 + 0.006 * Math.sin(i)), y, t[4] + t[2] + c.ch * (y > 1.36 ? 0.75 : 1) + 0.005], rx: 0.0028, rz: 0.0028, w: torsoW([0, y, 0]) }); }
      M.tube(P, q ? 5 : 3, { up: [0, 0, 1], uv: (u, v) => uv(0.1 + 0.05 * u, 0.955 + 0.03 * v), isl: 0 });
      M.part = 0;
    }
    return;
  }
}
// a hood worn up, for the player and some people: its own mesh with the garment's picture
export function buildHoodUp(sex, q) {
  const M = new Mesher(), n = q ? 26 : 9, m = q ? 24 : 9, Q = TILE.TOP.c, uv = (u, v) => [Q[0] + Q[2] * clamp01(u), Q[1] + Q[3] * clamp01(v)];
  // u: from the left edge of the face over the head to the right edge; v: from the face backwards
  for (const inner of q ? [0, 1] : [0]) M.grid(m, n, (i, j) => {
    const v = i / m, u = j / n, a = lerp(-1.0, 1.0, u) * 2.05, k = inner ? 0.9 : 1;
    // the rim: an upright oval in front of the ears; the back: closing behind the head
    const rim = [Math.sin(a) * 0.108, 1.625 + Math.cos(a) * 0.134 - 0.012 * Math.cos(a * 2), 0.062 - 0.035 * (1 - Math.cos(a)) * 0.5 + 0.012 * Math.cos(a)];
    const low = sstep(1.55, 2.05, Math.abs(a));
    const mid = [Math.sin(a) * 0.122 * (1 - 0.1 * low), 1.62 + Math.cos(a) * 0.152, -0.03];
    const bck = [Math.sin(a) * 0.075, 1.6 + Math.cos(a) * 0.1 - 0.06 * low, -0.145 - 0.012 * Math.cos(a)];
    const end = [0, lerp(1.585, 1.5, low), -0.16];
    let p = v < 0.4 ? mix(rim, mid, Math.sin((v / 0.4) * Math.PI / 2)) : v < 0.8 ? mix(mid, bck, 1 - Math.cos(((v - 0.4) / 0.4) * Math.PI / 2)) : mix(bck, end, (v - 0.8) / 0.2);
    // the lowest points run down to the collar
    const nk = [Math.sign(a) * lerp(0.05, 0.075, v) * (1 - sstep(0.75, 1, v)), 1.45 + 0.012 * v, lerp(0.05, -0.085, v)];
    p = mix(p, nk, Math.pow(low, 1.3));
    if (inner) { const c = [0, 1.6, -0.03]; p = add(c, scl(sub(p, c), k)); if (v < 0.05) p = mix(p, rim, 0.8); }
    else if (q) { const f = 0.003 * wob(a * 5, v * 9, 4); p = add(p, scl(norm(sub(p, [0, 1.6, -0.03])), f)); }
    return { p, uv: inner ? uv(0.3 + 0.1 * u, 0.9) : uv(0.04 + 0.92 * u, 0.02 + 0.74 * v), w: p[1] < 1.5 ? [['neck', 0.5], ['chest', 0.5]] : p[1] < 1.56 ? [['head', 0.6], ['neck', 0.4]] : [['head', 1]], part: ZONE.extra, ao: inner ? 0.55 : 1 };
  }, inner ? { dir: null, refRow: () => [0, 1.6, -0.03] } : { ref: [0, 1.6, -0.03] });
  const m2 = M.finish(sex);
  return { ...m2, hide: 0, over: 0, lift: 0 };
}

// ---------------------------------------------------------------- bottoms
function buildLegs(M, sex, q, c, r) {
  const Q = TILE.LEGS, uv = (sd, t, y) => at(Q.l[sd < 0 ? 0 : 1], sd < 0 ? 1 - t : t, clamp01((Q.yL[0] - y) / (Q.yL[0] - Q.yL[1])));
  const cr = 0.785 - (c.hip > 0.02 ? 0.045 : c.hip > 0.01 ? 0.015 : 0);
  const leg = (y, l) => {
    // designed half width at this height, never tighter than the leg itself plus some air
    const kn = c.kn || 0, R = y > 0.47 ? lerp(kn, Math.max(kn, 0.086 + c.air), sstep(0.47, 0.76, y)) : lerp(c.he, kn || c.he, sstep(Math.min(0.12, c.hem + 0.05), 0.47, y));
    const cuff = c.cuff && y < c.hem + 0.05 ? 1 : 0, R2 = cuff ? 0.047 : R;
    const o = Math.max(l[1] + (cuff ? 0.004 : c.air), R2), i = Math.max(l[2] + (cuff ? 0.004 : c.air * 0.55), Math.min(R2, 0.099)), f = Math.max(l[3] + (cuff ? 0.004 : c.air), R2 * 1.03), b = Math.max(l[4] + (cuff ? 0.004 : c.air), R2 * 1.05);
    return { o, i, f, b, x: 0 };
  };
  const nl = c.hem > 0.6 ? (q ? 4 : 1) : Math.round((cr - c.hem) / (q ? 0.0155 : 0.082));
  // long wide hems break over the shoe and touch the ground behind
  const hemDrop = c.hem < 0.1 && !c.cuff && c.kn > 0.09 || c.id === 'flare' ? (sd, t) => 0.028 * Math.max(0, Math.sin(t * TAU)) - 0.006 : null;
  legs(M, sex, { waist: c.waist, crotch: cr, hem: c.hem, leg, hip: (y) => Math.max(0.005, c.hip * sstep(1.02, 0.9, y) + 0.006), n: nl, nUp: q ? 14 : 4, nc: q ? 40 : 10, uv, fold: stackFold(c, q), hemDrop, lo: (y) => (c.hip + 0.004) * sstep(0.8, 0.88, y), keep: c.cuff ? [c.hem + 0.05, c.hem + 0.062] : [] });
  if (q) for (const sd of [-1, 1]) {
    // the hem's inside
    const l = [], y0 = c.hem + 0.0005; LEG[sex](y0, l); const g = leg(y0, l), fo = stackFold(c, q);
    M.grid(1, 40, (i, j) => {
      const t = j / 40, a = t * TAU, cc = -Math.cos(a), sn = Math.sin(a), y = y0 + i * 0.03, k = 1 - 0.05 * i, f = fo(sd, y0, t);
      let px = 0.1 + ((cc > 0 ? g.o : g.i) + f) * cc * k; px = Math.max(px, 0.0015);
      return { p: [sd * px, y + (hemDrop ? hemDrop(sd, t) : 0), l[5] + ((sn > 0 ? g.f : g.b) + f) * sn * k], uv: uv(sd, t, c.hem + 0.012), w: [['sh' + (sd < 0 ? 'L' : 'R'), 1]], part: ZONE.trim, ao: 0.6 };
    }, { refRow: () => [sd * 0.1, y0, 0] });
  }
  // the waistband stands a little proud
  waistband(M, sex, q, c, (t, v) => { const sd = t < 0.5 ? -1 : 1, tt = t < 0.5 ? 1 - t * 2 : t * 2 - 1; return uv(sd, tt, c.waist - v * 0.035); });
  if (c.pock) for (const sd of [-1, 1]) {
    // cargo pockets on the outside of the thighs
    const y0 = 0.66, y1 = 0.5, l = []; LEG[sex](0.58, l);
    const g = leg(0.58, l), n = q ? 4 : 2;
    M.grid(n + 1, q ? 6 : 3, (i, j) => {
      const m = q ? 6 : 3, v = clamp01(i / n), u = j / m, rim = i === 0 || i > n || j === 0 || j === m, y = lerp(y0, y1, v), aa = lerp(0.3, 0.7, u) * TAU, cc = -Math.cos(aa), sn = Math.sin(aa), out = rim ? 0.002 : 0.017;
      return { p: [sd * (0.1 + (g.o + out + stackFold(c, q)(sd, y, u)) * cc), y - (i > n ? 0.004 : 0), l[5] + (sn > 0 ? g.f + out : g.b + out) * sn], uv: uv(sd, lerp(0.3, 0.7, u), y), w: [['th' + (sd < 0 ? 'L' : 'R'), 1]], part: ZONE.leg2 };
    }, { ref: [sd * 0.1, 0.58, 0] });
  }
  r.hide |= bits('pelvis');
  ['leg1', 'leg2', 'leg3', 'leg4', 'leg5'].forEach((z, i) => { if (c.hem <= LEG_CUT[i] + 0.004) r.hide |= 1 << ZONE[z]; });
}
function waistband(M, sex, q, c, uv) {
  const T0 = TORSO[sex], t = [], nc = q ? 44 : 14, H = q ? [[0.001, 0.0045], [0.003, 0.008], [-0.032, 0.008], [-0.036, 0.004]] : [[0.002, 0.006], [-0.034, 0.007]];
  M.grid(H.length - 1, nc, (i, j) => {
    const [dy, o] = H[i], y = c.waist + dy, a = -Math.PI + (j / nc) * TAU; T0(y, t);
    const e = Math.max(0.005, (c.hip || 0) * sstep(1.02, 0.9, y) + 0.006) + o - 0.004;
    return { p: ringPt(0, y - 0.006 * Math.cos(a), t[4], t[1] + e, t[1] + e, t[2] + e, t[3] + e, a, 2.35), uv: uv(j / nc, i / (H.length - 1)), w: torsoW([0, y, 0]), part: ZONE.trim, lo: Math.max(0, e - 0.002) };
  }, { ref: [0, c.waist - 0.02, 0] });
}
function skirt(M, sex, q, c, uv) {
  const T0 = TORSO[sex], t = [], nc = q ? 72 : 20, n = Math.max(q ? 10 : 3, Math.round((c.waist - c.hem) / (q ? 0.03 : 0.09)));
  const R = rows(c.waist, c.hem, n, [0.95, 0.9]), nr = R.length - 1;
  const at2 = (y, a, inn) => {
    T0(Math.max(y, 0.885), t);
    const s = clamp01((0.95 - y) / 0.6), fl = c.flare * Math.pow(clamp01((0.96 - y) / (0.96 - Math.min(c.hem, 0.6))), 1.15) * (c.hem < 0.5 ? 1 : 1);
    const fo = c.wave ? c.wave * sstep(0.95, c.hem, y) * (c.folds > 14 ? (((a / TAU) * c.folds * 0.5 + 100) % 1) * 1.6 - 0.8 : Math.sin(a * c.folds + 0.6 * Math.sin(a * 2 + y * 6))) : q ? 0.0025 * wob(a * 3, y * 12, 6) * s : 0;
    const e = (c.hip || 0.008) + fl + fo - inn, rx = t[1] + e, rf = Math.max(t[2], 0.1) + e, rb = Math.max(t[3] - 0.01 * s, 0.108) + e;
    return ringPt(0, y - (c.hem < 0.5 ? 0 : 0.012 * Math.cos(a) * -s), t[4], rx, rx, rf, rb, a, lerp(2.35, 2, s));
  };
  M.grid(nr, nc, (i, j) => { const a = -Math.PI + (j / nc) * TAU, y = R[i], p = at2(y, a, 0); return { p, uv: uv(j / nc, y), w: skirtW(p), part: y > 0.79 ? ZONE.pelvis : ZONE.extra }; }, { refRow: (i) => [0, (R[i] + R[i + 1]) / 2, 0] });
  if (q) M.grid(1, nc, (i, j) => { const a = -Math.PI + (j / nc) * TAU, p = at2(c.hem, a, 0.004 + 0.004 * i); p[1] += i * 0.02 + 0.0004; return { p, uv: uv(j / nc, c.hem + 0.01), w: skirtW(p), part: ZONE.trim, ao: 0.6 }; }, { refRow: () => [0, c.hem, 0] });
}
function buildSkirt(M, sex, q, c, r) {
  const Q = TILE.SKIRT.k, uv = (t, y) => at(Q, t, clamp01((c.waist + 0.005 - y) / (c.waist + 0.005 - c.hem)));
  skirt(M, sex, q, c, uv);
  waistband(M, sex, q, { ...c, hip: 0.008 }, (t, v) => uv(t, c.waist - v * 0.035));
  r.hide |= bits('pelvis');
  if (c.hem < 0.2) r.hide |= bits('leg1', 'leg2', 'leg3', 'leg4'); else if (c.hem < 0.5) r.hide |= bits('leg1', 'leg2');
}

// ---------------------------------------------------------------- shoes
// tile: the upper x 0-1 y 0-.5 (x along the foot, y from the bottom of one side over the top to
// the other), the shaft x 0-.5 y .5-1, the sole x .5-1 y .5-.75, tongue, straps, laces .5-1 .75-1
const SHU = { up: [0, 0, 1, 0.5], sh: [0, 0.5, 0.5, 0.5], so: [0.5, 0.5, 0.5, 0.25], x: [0.5, 0.75, 0.5, 0.25] };
export { SHU };
function buildShoe(M, sex, q, c, r) {
  const k = sex ? 0.91 : 1, U = (R) => (u, v) => at(R, clamp01(u), clamp01(v)), lift = c.lift || 0;
  const y0 = 0.02, T0 = LEG[sex], l = [];
  for (const sd of [-1, 1]) {
    const s = sd < 0 ? 'L' : 'R', X = footX(sd, k), z1 = c.W[c.W.length - 1][0], z0 = c.W[0][0];
    const TOP = c.shaft ? c.TOP.map(([z, y]) => [z, z < 0.05 ? Math.max(y, 0.1) : y]) : c.TOP;
    upper(M, sd, { k, z0: z0 + 0.003, z1: z1 - 0.003, y0, W: c.W.map(([z, w]) => [z, Math.max(0.004, w - 0.002)]), TOP, n: q ? 28 : 8, nc: q ? 24 : 9, e: c.e, uv: U(SHU.up) });
    // the sole: rubber for trainers, thick and lugged for boots; stands lift below the ground of
    // a bare foot (whoever wears them is drawn that much higher)
    const thick = c.so - 0.008, yb = (z) => -lift + (c.heel ? 0 : 0) + 0.012 * sstep(0.13, 0.21, z), yt = () => y0 + 0.008 + (c.puff ? 0.004 : 0);
    const prof = q ? (c.so > 0.045 ? [[1, -0.003], [0.96, 0.001], [0.66, 0.001], [0.62, -0.001], [0.58, 0.001], [0.3, 0.002], [0.05, 0.002], [0, -0.004]] : [[1, -0.003], [0.9, 0.0005], [0.5, 0.0015], [0.1, 0.001], [0, -0.004]]) : [[1, -0.001], [0.06, 0.001], [0, -0.003]];
    void thick;
    sole(M, sd, { k, z0, z1, W: c.W, g: 0.003, yb: c.heel ? (z) => -lift + c.heel * 0.75 * sstep(-0.02, 0.0, z) * sstep(0.075, 0.035, z) + 0.012 * sstep(0.13, 0.21, z) : yb, yt, n: q ? 22 : 8, uv: U(SHU.so), prof });
    if (c.open) {
      // a strap over the instep
      const n = q ? 12 : 5, zc = 0.03;
      M.grid(1, n, (i, j) => { const a = lerp(-1.75, 1.75, j / n), w = interp(c.W, zc) + 0.0025, h = 0.092; const p = X(Math.sin(a) * w, lerp(0.045, h, clamp01(Math.cos(a) * 1.25 + 0.32)), zc + (i ? 0.011 : -0.011)); return { p, uv: at(SHU.x, 0.02 + 0.4 * (j / n), 0.1 + i * 0.25), w: [['ft' + s, 1]], part: ZONE.foot }; }, { ref: X(0, 0.03, zc) });
    } else if (q && !c.fur && c.id !== 'loafer' && c.id !== 'clog') {
      // the tongue behind the laces, the laces themselves
      M.grid(4, 4, (i, j) => { const v = i / 4, u = j / 4 - 0.5, z = lerp(0.085, -0.004, v), y = interp(TOP, z) + 0.004 + 0.018 * v * v + (c.puff ? 0.006 : 0); return { p: X(u * 0.05 * (1 + 0.25 * v), y - u * u * 0.03, z), uv: at(SHU.x, 0.5 + 0.24 * (u + 0.5), 0.02 + 0.6 * (1 - v)), w: footW(s)(z, y), part: ZONE.foot }; }, { dir: [0, 1, 0.6] });
      if (!c.shaft || c.id === 'high' || c.id === 'sock') for (let i = 0; i < 5; i++) for (const cr of [-1, 1]) {
        const za = 0.09 - i * 0.0165, zb = za - 0.0165, w = 0.0165, ya = interp(TOP, za) + (c.puff ? 0.0095 : 0.0065), yb2 = interp(TOP, zb) + (c.puff ? 0.0115 : 0.0085);
        M.tube([{ c: X(-w * cr, ya - 0.003, za) }, { c: X(0, (ya + yb2) / 2 + 0.003 + 0.0012 * cr, (za + zb) / 2) }, { c: X(w * cr, yb2 - 0.003, zb) }].map((o) => ({ ...o, rx: 0.0034, rz: 0.0016, w: footW(s)(za, 0.05) })), 5, { up: [0, 1, 0.2], uv: (u, v) => at(SHU.x, 0.8 + 0.05 * u, 0.1 + 0.3 * v), isl: 0 });
      }
    }
    if (c.shaft) {
      const top = c.shaft, n = q ? Math.round((top - 0.05) / 0.014) : top > 0.28 ? 5 : 3, nc = q ? 26 : 9, W = byHeight([[0.075, 'ft' + s], [0.15, 'sh' + s]]);
      M.grid(n + (q ? 1 : 0), nc, (i, j) => {
        const inn = i > n, v = Math.min(1, i / n), y = lerp(top, 0.05, v) + (inn ? 0 : 0), a = -Math.PI + (j / nc) * TAU;
        T0(Math.max(0.1, y), l);
        const air = c.fur ? 0.03 : top > 0.28 ? 0.008 : 0.009, w = sstep(0.17, 0.075, y), low = Math.max(c.ankle * (c.fur ? 1 : 0.86), 0);
        const rx = Math.max(l[1] + air, low) + 0.002 * w, rf = Math.max(l[3] + air, low) + w * 0.012, rb = Math.max(l[4] + air, low) + 0.008 * w;
        const fo = c.fur ? (q ? 0.005 * wob(a * 5, y * 60, 4) + 0.007 * Math.sin(y * 70) : 0.006 * Math.sin(y * 60)) : q && c.id !== 'high' ? 0.0022 * Math.sin(y * 90 + Math.sin(a) * 2) * sstep(0.2, 0.1, y) : 0;
        const p = ringPt(sd * 0.1, y + (c.id === 'boots' ? 0.018 * Math.cos(2 * a) * sstep(top - 0.06, top, y) : 0), l[5], rx + fo, rx + fo, rf + fo, rb + fo, a, 2);
        if (inn) { p[0] = lerp(p[0], sd * 0.1, 0.1); }
        return { p, uv: at(SHU.sh, j / nc, clamp01((top - y) / Math.max(0.12, top - 0.05))), w: W(y), part: ZONE.foot };
      }, { refRow: (i) => [sd * 0.1, lerp(top, 0.05, i / n), 0] });
      if (q) M.grid(1, nc, (i, j) => { const a = -Math.PI + (j / nc) * TAU; T0(top, l); const e = (c.fur ? 0.03 : 0.008) - 0.004; return { p: ringPt(sd * 0.1, top + (c.id === 'boots' ? 0.018 * Math.cos(2 * a) : 0) - i * 0.03, l[5], l[1] + e, l[1] + e, l[3] + e, l[4] + e, a), uv: at(SHU.x, 0.9, 0.9), w: [['sh' + s, 1]], part: ZONE.trim, ao: 0.5 }; }, { refRow: () => [sd * 0.1, top, 0] });
      if (top > 0.265) r.hide |= bits('leg5');
    }
  }
  if (!c.open) r.hide |= bits('foot');
}

// ---------------------------------------------------------------- accessories
const HW = [['head', 1]];
function dome(M, q, sex, o) {
  // a cap over the head: rows from the rim to the crown
  const n = o.n || (q ? 12 : 4), nc = q ? 36 : 12;
  M.grid(n, nc, (i, j) => {
    const s = i / n, a = -Math.PI + (j / nc) * TAU, c = Math.cos(a), rim = lerp(o.back, o.front, (1 + c) / 2), y = lerp(rim, o.top, Math.sin(s * Math.PI / 2));
    let p = skullPoint(sex, a, rim + (y - rim) * (crownOf(sex) - 0.0008 - rim) / (o.top - rim), 0);
    if (c > 0 && p[1] < 1.66) p = [p[0], p[1], Math.min(p[2], 0.09)];
    const out = o.out(s, a), k = s > 0.97 ? 0 : 1, cx = 0, cz = -0.014, l = Math.hypot(p[0] - cx, p[2] - cz) || 1;
    p = [p[0] + (p[0] / l) * out * k, y + (o.up ? o.up(s, a) : 0), p[2] + ((p[2] - cz) / l) * out * k];
    if (s >= 1) p = [0, y + (o.up ? o.up(1, 0) : 0), cz];
    return { p, uv: o.uv(j / nc, s), w: HW, part: ZONE.extra };
  }, { ref: [0, 1.6, -0.01] });
}
function buildAcc(M, sex, q, c, r, flags = '') {
  const uv = (u, v) => [clamp01(u), clamp01(v)], T0 = TORSO[sex], t = [], id = c.id, dy = sex ? -0.004 : 0;
  if (id === 'cap') {
    // crown on the upper half of the tile, peak below
    dome(M, q, sex, { back: 1.632 + dy, front: 1.678 + dy, top: 1.758 + dy, out: (s) => 0.0165 * (1 - s * 0.45) + 0.0035 * Math.sin(s * 3), uv: (u, s) => uv(u, 0.62 * (1 - s) + 0.0) });
    const n = q ? 6 : 2, m = q ? 18 : 8;
    for (const f of q ? [0, 1] : [0]) M.grid(n, m, (i, j) => { const v = i / n, a = lerp(-1.05, 1.05, j / m), b = headPoint(sex, a, 1.672 + dy, i ? 0.0165 : 0.0145), L2 = 0.08 * Math.pow(Math.max(0, 1 - (a / 1.05) ** 2), 0.62); return { p: [b[0] * (1 + 0.06 * v), 1.676 + dy + (i ? 0 : 0.009) /* (it begins inside the crown) */ - 0.014 * v - 0.026 * Math.pow(Math.abs(a) / 1.05, 2) * (0.35 + 0.65 * v) - f * 0.004, b[2] + L2 * v], uv: uv(j / m, f ? 0.93 + 0.05 * v : 0.68 + 0.22 * v), w: HW, part: ZONE.extra }; }, { dir: [0, f ? -1 : 1, 0] });
    if (q) M.grid(2, 6, (i, j) => { const a = (j / 6) * TAU, rr = i === 0 ? 0 : 0.006; return { p: [Math.cos(a) * rr, 1.7625 + dy - i * 0.0022, -0.014 + Math.sin(a) * rr], uv: uv(0.5, 0.01), w: HW, part: ZONE.extra }; }, { dir: [0, 1, 0] });
  } else if (id === 'beanie' || id === 'skull') {
    const b = id === 'beanie';
    dome(M, q, sex, { n: q ? 16 : 5, back: (b ? 1.598 : 1.606) + dy, front: (b ? 1.662 : 1.672) + dy, top: (b ? 1.768 : 1.744) + dy, out: (s, a) => (b ? 0.0135 + (s < 0.42 ? 0.0055 : 0) + 0.008 * Math.sin(s * Math.PI) : 0.0105), uv: (u, s) => uv(u, 1 - s), up: b ? (s) => 0 : null });
  } else if (id === 'bandana') {
    // folded over the forehead, knotted at the back, two ends hanging
    dome(M, q, sex, { n: q ? 14 : 5, back: 1.606 + dy, front: 1.682 + dy, top: 1.7455 + dy, out: (s, a) => 0.0128 + (q ? 0.0016 * Math.sin(a * 7 + s * 5) * sstep(0.5, -1, Math.cos(a)) : 0), uv: (u, s) => uv(u, 0.62 * (1 - s)) });
    const K = [0, 1.613 + dy, headPoint(sex, Math.PI, 1.613, 0.012)[2]]; if (q) M.grid(4, 7, (i, j) => { const ph = (i / 4) * Math.PI, a = (j / 7) * TAU; return { p: add(K, [Math.sin(ph) * Math.cos(a) * 0.016, Math.cos(ph) * 0.011, Math.sin(ph) * Math.sin(a) * 0.011]), uv: uv(0.4 + 0.02 * j, 0.7 + 0.03 * i), w: HW, part: ZONE.extra }; }, { ref: K });
    for (const sd of [-1, 1]) { const n = q ? 7 : 2, L2 = sd > 0 ? 0.13 : 0.105; M.grid(n, q ? 3 : 1, (i, j) => { const t = i / n, u = j / (q ? 3 : 1) - 0.5, wd = 0.012 + 0.03 * Math.sin(Math.min(1, t * 1.15) * 2.2); return { p: [K[0] + sd * (0.006 + 0.034 * t) + u * wd, K[1] - 0.004 - L2 * t, K[2] - 0.004 - 0.016 * Math.sin(t * 2.6) + (q ? 0.004 * Math.sin(u * 6 + t * 5) : 0)], uv: uv(0.5 + 0.4 * u * sd, 0.66 + 0.32 * t), w: [['head', 1 - 0.8 * t], ['hair', 0.8 * t]], part: ZONE.extra }; }, { dir: [0, 0, -1] }); }
  } else if (id === 'beret') {
    dome(M, q, sex, { back: 1.648 + dy, front: 1.674 + dy, top: 1.756 + dy, out: (s, a) => 0.01 + 0.058 * Math.sin(clamp01(s * 1.15) * Math.PI) * (1 + 0.5 * Math.sin(a + 0.4)), uv: (u, s) => uv(u, 1 - s), up: (s, a) => -0.02 * Math.sin(s * Math.PI) * Math.max(0, Math.sin(a + 0.4)) });
  } else if (id === 'bucket') {
    dome(M, q, sex, { back: 1.648 + dy, front: 1.672 + dy, top: 1.758 + dy, out: (s) => (s < 0.75 ? 0.016 : 0.01), uv: (u, s) => uv(u, 0.6 * (1 - s)) });
    const n = q ? 5 : 2, nc = q ? 36 : 12;
    for (const f of q ? [0, 1] : [0]) M.grid(n, nc, (i, j) => { const v = i / n, a = -Math.PI + (j / nc) * TAU, y = lerp(1.648, 1.672, (1 + Math.cos(a)) / 2) + dy, b = skullPoint(sex, a, Math.max(y, 1.64), 0.016 + 0.05 * v), w = q ? 0.004 * Math.sin(a * 5 + 1) * v : 0; return { p: [b[0], y + 0.004 - 0.042 * v + w - f * 0.0025, Math.min(b[2], 0.15)], uv: uv(j / nc, 0.62 + 0.36 * v), w: HW, part: ZONE.extra }; }, { dir: [0, f ? -1 : 1, 0] });
  } else if (id === 'glasses' || id === 'goggle') {
    const g = id === 'goggle', n = q ? 14 : 6, F = FEAT[sex], y = F.eye - (g ? 0.0015 : 0.0015), H = g ? 0.021 : 0.024, A1 = 0.98;
    // just clear of the lashes, the brows and the cheeks, a little round; it sits on the nose
    const front = Math.max(...[0.3, 0.42, 0.55, 0.68].map((a) => Math.max(...[-0.8, -0.3, 0.3, 0.8].map((e) => headPoint(sex, a, y + H * e, 0)[2] + 0.055 * a * a)))) + (g ? 0.013 : 0.0115), xw = Math.min(headPoint(sex, A1, y, 0.002, 0)[0], skullPoint(sex, 1.35, y)[0] + 0.0015), zAt = (x) => front - 0.0115 * (x / xw) ** 2;
    // one wrapped shield; the shape of the lenses is painted (cut out of it)
    M.grid(q ? 4 : 2, n, (i, j) => { const u = j / n, v = i / (q ? 4 : 2), x = lerp(-xw, xw, u); return { p: [x, y + H * (1 - 2 * v), zAt(x) - 0.004 * v], uv: uv(u, 0.7 * v), w: HW, part: ZONE.extra }; }, { dir: [0, 0, 1] });
    // the arms: straight back to the ears and over them
    const er = F.ear, ax = Math.max(er[0] - 0.004, skullPoint(sex, 1.35, y + 0.006, 0.002)[0]);
    for (const sd of [-1, 1]) M.grid(1, q ? 8 : 2, (i, j) => { const u = j / (q ? 8 : 2), z = lerp(zAt(xw), er[2] - 0.016, u), k = skullPoint(sex, 1.2, y + 0.005, 0.0025)[0], x = Math.max(lerp(xw, ax, Math.min(1, u * 1.3)), u > 0.15 && u < 0.9 ? Math.min(k, ax + 0.004) : 0), h = g ? 0.0095 : lerp(0.0032, 0.0021, u); return { p: [sd * x, y + 0.0085 + h * (1 - 2 * i) + (er[1] + 0.014 - y - 0.0085) * sstep(0.2, 0.8, u) - 0.016 * sstep(0.86, 1, u), z], uv: uv(0.05 + 0.9 * u, 0.76 + 0.2 * i), w: HW, part: ZONE.extra }; }, { dir: [sd, 0, 0.2] });
    if (g) { const nc = q ? 24 : 8; M.grid(1, nc, (i, j) => { const a = lerp(A1, TAU - A1, j / nc), b = skullPoint(sex, a > Math.PI ? a - TAU : a, y + 0.01, 0.0135); return { p: [b[0], y + 0.004 + (i ? -0.011 : 0.011) + 0.012 * (1 - Math.cos(a)) * 0.5, b[2]], uv: uv(j / nc, 0.76 + 0.2 * i), w: HW, part: ZONE.extra }; }, { ref: [0, y, 0] }); }
  } else if (id === 'scarf') {
    const n = q ? 10 : 4, nc = q ? 30 : 10;
    for (const [y0, rr, f] of [[1.492, 0.082, 0.032], [1.462, 0.09, 0.03]]) M.grid(n, nc, (i, j) => { const a = -Math.PI + (j / nc) * TAU, ph = (i / n) * TAU, rad = rr + f * Math.cos(ph) * 0.75 + (q ? 0.004 * wob(a * 4, ph * 2, 3) : 0); return { p: [Math.sin(a) * rad * 0.98, y0 + Math.sin(ph) * f + 0.01 * Math.cos(a) * -1, -0.008 + Math.cos(a) * rad], uv: uv(j / nc, 0.45 * (i / n)), w: [['neck', 0.6], ['chest', 0.4]], part: ZONE.extra }; }, { ref: null, refRow: null, dir: null });
    for (const [x, y1, len] of [[0.035, 1.45, 0.36], [-0.03, 1.45, 0.29]]) { const m = q ? 12 : 4; M.grid(m, 4, (i, j) => { const y = y1 - (i / m) * len; T0(Math.max(0.95, y), t); const u = j / 4 - 0.5; return { p: [x + u * 0.095, y, t[4] + t[2] + 0.048 - u * u * 0.05 + (q ? 0.004 * Math.sin(u * 14 + y * 9) : 0)], uv: uv(0.25 + u * 0.4, 0.5 + 0.5 * (i / m)), w: torsoW([0, y, 0]), part: ZONE.extra }; }, { dir: [0, 0, 1] }); }
  } else if (id === 'belt') {
    const nc = q ? 48 : 14, y0 = 0.982, wd = has(flags, 'wide') ? 1.42 : 1, H = (q ? [[0.019, 0.02], [0.0185, 0.0245], [-0.0185, 0.0245], [-0.019, 0.02]] : [[0.019, 0.0225], [-0.019, 0.0225]]).map(([h, o]) => [h * wd, o]);
    M.grid(H.length - 1, nc, (i, j) => { const a = -Math.PI + (j / nc) * TAU, [dy2, o] = H[i], y = y0 + dy2; T0(y, t); return { p: ringPt(0, y - 0.012 * Math.cos(a), t[4], t[1] + o, t[1] + o, t[2] + o, t[3] + o, a, 2.35), uv: tileAt(JT.b, j / nc, i / (H.length - 1)), w: torsoW([0, y, 0]), part: ZONE.extra }; }, { ref: [0, y0, 0] });
    T0(y0, t); const z = t[4] + t[2] + 0.031, n = q ? 4 : 1;
    for (const f of [0, 1]) M.grid(n, n, (i, j) => { const u = j / n - 0.5, v = i / n - 0.5; return { p: [u * 0.066, y0 - 0.012 - v * 0.052 * wd, z - (f ? 0.007 : 0.012 * u * u * 4 * 0.4)], uv: [JT.c(3)[0] + (0.02 + 0.96 * (u + 0.5)) * JT.c(3)[2], JT.c(3)[1] + (0.02 + 0.96 * (v + 0.5)) * JT.c(3)[3]], w: torsoW([0, y0, 0]), part: ZONE.extra }; }, { dir: [0, 0, f ? -1 : 1] });
  } else if (id === 'gloves' || id === 'armw' || id === 'fless') {
    for (const sd of [-1, 1]) {
      const gl = id !== 'armw'; if (gl) hand(M, sex, sd, q ? 2 : 0, (u, v) => uv(u * 0.5, v), 0.0022, id === 'fless');
      const top = gl ? 0.9 : 1.09, end = gl ? 0.846 : 0.842, W = byHeight([[0.835, 'hand' + (sd < 0 ? 'L' : 'R')], [0.885, 'lo' + (sd < 0 ? 'L' : 'R')], [1.05, 'lo' + (sd < 0 ? 'L' : 'R')], [1.16, 'up' + (sd < 0 ? 'L' : 'R')]]);
      arm(M, sex, sd, { top, end, ease: () => (gl ? 0.005 : 0.0042), n: gl ? 2 : q ? 16 : 4, nc: q ? 22 : 8, keep: [], uv: (a, y) => uv(0.5 + 0.5 * a, (top - y) / (top - end)), zone: ZONE.arm4, fold: q && id === 'armw' ? (y, a) => 0.0016 * Math.sin(y * 110 + 1.4 * Math.sin(a)) : null, w: () => (y) => W(y) });
      if (id === 'armw') {
        // over the back of the hand, the thumb free
        const n = q ? 6 : 2, nc = q ? 20 : 8, X = sd * 0.165, k = sex ? 0.9 : 1;
        M.grid(n, nc, (i, j) => { const y = lerp(0.85, 0.797, i / n), a = -Math.PI + (j / nc) * TAU, z = sstep(0.862, 0.815, y); return { p: ringPt(X, y, -0.011 - 0.002 * z, 0.0195 * k + 0.003, 0.0195 * k + 0.003, lerp(0.028, 0.0395, z) * k + 0.003, lerp(0.028, 0.0375, z) * k + 0.003, a, 2.5), uv: uv(0.25 * (j / nc), 0.02 + 0.3 * (i / n)), w: [['hand' + (sd < 0 ? 'L' : 'R'), 1]], part: ZONE.arm4 }; }, { refRow: () => [X, 0.82, -0.011] });
      }
    }
    if (id === 'gloves') r.hide |= bits('hand'); else if (id === 'armw') r.hide |= bits('arm4');
  } else if (id === 'socks' || id === 'sockk' || id === 'legw') {
    const top = id === 'socks' ? 0.235 : id === 'sockk' ? 0.6 : 0.4, end = id === 'legw' ? 0.045 : 0.08, lw = id === 'legw';
    for (const sd of [-1, 1]) { const s = sd < 0 ? 'L' : 'R', W = byHeight([[0.05, 'ft' + s], [0.13, 'sh' + s], [0.4, 'sh' + s], [0.535, 'th' + s]]), l = [], n = Math.round((top - end) / (q ? 0.018 : 0.07)), nc = q ? 26 : 9, R = rows(top, end, n, q ? [top - 0.006] : []);
      M.grid(R.length - 1, nc, (i, j) => { const y = R[i], a = -Math.PI + (j / nc) * TAU; LEG[sex](y, l); const fl = lw ? 0.016 + 0.024 * sstep(0.2, 0.05, y) : 0.0032, f = lw ? (q ? 0.0065 : 0.004) * Math.sin(y * (q ? 88 : 60) + 1.3 * Math.sin(a + sd)) : q && id === 'socks' ? 0.002 * Math.sin(y * 150 + Math.sin(a) * 2) : 0; return { p: ringPt(sd * 0.1, y, l[5], (sd > 0 ? l[1] : l[2]) + fl + f, (sd > 0 ? l[2] : l[1]) + fl + f, l[3] + fl + f, l[4] + fl + f, a), uv: uv(j / nc, (top - y) / (top - end)), w: W(y), part: y > 0.27 ? ZONE.leg4 : ZONE.leg5 }; }, { refRow: (i) => [sd * 0.1, R[i], 0] });
    }
    r.hide |= id === 'sockk' ? bits('leg3', 'leg4', 'leg5') : id === 'legw' ? bits('leg4', 'leg5') : bits('leg5');
  } else buildBag(M, sex, q, c, r, uv);
}

// neckties, bandanas and collars lie on the shirt: built on the slim figure (see jewel.js)
const NW = byHeight([[1.45, 'chest'], [1.54, 'neck']]), TX = (u, v) => [clamp01(u), clamp01(v)];
const RAW = {
  tie(M, sex, q, f, env) {
    const W = wrapOf(sex, f, env), wide = has(f, 'wide'), yK = 1.462, y1 = wide ? 1.1 : 1.07, n = q ? 18 : 6, m = q ? 6 : 2, w0 = wide ? 0.0165 : 0.013, w1 = wide ? 0.05 : 0.034, up = q ? 0 : 0.007;
    // round the neck, under a collar if there is one
    const nc = q ? 30 : 10; M.grid(1, nc, (i, j) => { const a = -Math.PI + (j / nc) * TAU, y = 1.476 + (i ? -0.0095 : 0.0095) - 0.012 * Math.max(0, Math.cos(a)), r = W.neck.at(a, 1.49) + 0.0045 + 0.006 * i; return { p: [Math.sin(a) * r, y, -0.006 + Math.cos(a) * r], uv: TX(j / nc, 0.93 + 0.06 * i), w: NW(y), part: ZONE.extra }; }, { ref: [0, 1.47, -0.006] });
    let zp = 0; const Z = []; for (let i = 0; i <= n; i++) { const y = lerp(yK - 0.012, y1, i / n); zp = Math.max(W.chest.pt(0, y, 0.0065 + up)[2], zp - 0.0035 - (y < 1.24 ? 0.002 : 0)); Z.push(zp); }
    M.grid(n + 1, m, (i, j) => { const u = j / m - 0.5, tip = i > n, t = Math.min(1, i / n), y = lerp(yK - 0.012, y1, t) - (tip ? w1 * 0.5 * (1 - 2 * Math.abs(u)) : 0), wd = lerp(w0, w1, Math.pow(t, 0.8)); return { p: [u * wd, y, Z[Math.min(n, i)] + 0.002 * (1 - 4 * u * u) + (tip ? 0 : 0)], uv: TX(0.5 + u * (wd / 0.05) * 0.46, 0.03 + 0.86 * (tip ? 1 - 0.0 : t * 0.96) - (tip ? 0.0 : 0)), w: torsoW([0, y, 0]), part: ZONE.extra }; }, { dir: [0, 0, 1] });
    // the knot
    const K = W.chest.pt(0, yK, 0.009 + up), kw = wide ? 0.018 : 0.0145; M.grid(q ? 5 : 2, q ? 6 : 3, (i, j) => { const v = i / (q ? 5 : 2), u = (j / (q ? 6 : 3)) * 2 - 1, wd = kw * lerp(1, 0.62, v); return { p: [u * wd, yK + 0.0125 - 0.028 * v, K[2] + 0.0055 * Math.sqrt(Math.max(0, 1 - u * u)) * Math.sin(0.35 + v * 2.4) - 0.002], uv: TX(0.5 + u * 0.2, 0.9 + 0.03 * v), w: NW(yK), part: ZONE.extra }; }, { dir: [0, 0, 1] });
    if (q) M.grid(n, 1, (i, j) => { const t = i / n, wd = lerp(w0, w1, Math.pow(t, 0.8)); return { p: [(j - 0.5) * wd * 0.96, lerp(yK - 0.012, y1, t), Z[i] - 0.0016], uv: TX(0.5 + (j - 0.5) * 0.3, 0.03 + 0.8 * t), w: torsoW([0, lerp(yK - 0.012, y1, t), 0]), part: ZONE.extra, ao: 0.6 }; }, { dir: [0, 0, -1] });
  },
  // a square of cloth folded to a triangle: rolled round the neck, the point on the chest
  banda(M, sex, q, f, env) {
    const W = wrapOf(sex, f, env), nc = q ? 34 : 10, n = q ? 6 : 3;
    const roll = (a) => { const y = 1.474 - 0.018 * Math.max(0, Math.cos(a)); return [y, Math.max(W.neck.at(a, 1.49) + 0.013, W.chest.at(a, y) * 0.94 + 0.002)]; }, ang = (i) => -Math.PI + (i / nc) * TAU;
    M.grid(nc, n, (i, j) => { const a = ang(i), ph = (j / n) * TAU, [y, r0] = roll(a), r = r0 + 0.0105 * Math.cos(ph); return { p: [Math.sin(a) * r, y + 0.0135 * Math.sin(ph) + (q ? 0.002 * Math.sin(a * 6 + ph) : 0), -0.006 + Math.cos(a) * r], uv: TX(i / nc, 0.02 + 0.18 * (j / n)), w: NW(y), part: ZONE.extra }; }, { refRow: (i) => { const a = ang(i + 0.5), [y, r] = roll(a); return [Math.sin(a) * r, y, -0.006 + Math.cos(a) * r]; } });
    const m = q ? 14 : 4, k = q ? 14 : 4; let Zp = []; M.grid(m, k, (i, j) => { const v = i / m, u = (j / k) * 2 - 1, y = 1.468 - 0.135 * v - 0.012 * (1 - Math.abs(u)) * v, hw = 0.074 * (1 - v) + 0.0015, x = u * hw; let a = 0.4; for (let e = 0; e < 5; e++) a = Math.asin(clamp01(Math.abs(x) / W.chest.at(a, y))); const z = Math.max(W.chest.pt(a, y, 0.006)[2], (Zp[j] ?? 0) - 0.004) + (q ? 0.0035 * Math.sin(u * 7 + v * 3) * (1 - v) : 0); Zp[j] = z; return { p: [x, y, z], uv: TX(0.5 + 0.46 * u * (1 - v), 0.24 + 0.74 * v), w: torsoW([x * 0.7, y, 0]), part: ZONE.extra }; }, { dir: [0, 0, 1] });
  },
  // a wide collar cut like a spider's web, lying on the shoulders
  webcol(M, sex, q, f, env) {
    const W = wrapOf(sex, f, env), n = q ? 9 : 3, nc = q ? 48 : 16;
    M.grid(n, nc, (i, j) => { const v = i / n, a = -Math.PI + (j / nc) * TAU, e = lerp(0.98, 0.1, Math.pow(v, 0.9)) - 0.1 * Math.max(0, Math.cos(a)) * v, r = W.dome.at(a, e) + 0.0045; return { p: [W.dome.cx + Math.sin(a) * Math.cos(e) * r, W.dome.oy + Math.sin(e) * r, W.dome.cz + Math.cos(a) * Math.cos(e) * r], uv: TX(j / nc, 0.02 + 0.96 * v), w: v < 0.12 ? NW(1.49) : (() => { const x = Math.sin(a) * Math.cos(e) * r, y = W.dome.oy + Math.sin(e) * r; return torsoW([x * 1.1, Math.min(y, 1.44), 0]); })(), part: ZONE.extra }; }, { ref: [0, 1.3, 0] });
  },
};

// bags: hung over a shoulder, across the body, or on the back
function boxy(M, q, c, h, uv, w, o = {}) {
  // a cushion: half sizes h, rounded corners; the front picture on the tile's upper left half
  const n = q ? 8 : 3, m = q ? 24 : 10, p2 = o.e || 3.2;
  const R = o.rot || ((v) => v);
  M.grid(n, m, (i, j) => {
    const ph = lerp(-Math.PI / 2, Math.PI / 2, i / n), a = -Math.PI + (j / m) * TAU, cz = Math.sign(Math.sin(ph)) * Math.pow(Math.abs(Math.sin(ph)), 0.5), rr = Math.pow(Math.max(0, Math.cos(ph)), 0.42);
    const cx = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 2 / p2), sy = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 2 / p2);
    const P = R([cx * h[0] * rr, sy * h[1] * rr, cz * h[2]]);
    const f = i >= n / 2 ? 0 : 0.5;
    return { p: add(c, P), uv: uv(f + 0.25 + cx * rr * 0.245, 0.3 - sy * rr * 0.295), w: typeof w === 'function' ? w(add(c, P)) : w, part: ZONE.extra };
  }, { ref: c });
}
function strap(M, q, pts, hw, uv, w, dirRef) {
  const P = []; const n = q ? 4 : 1;
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n, p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; P.push([0, 1, 2].map((x) => 0.5 * (2 * p1[x] + (p2[x] - p0[x]) * t + (2 * p0[x] - 5 * p1[x] + 4 * p2[x] - p3[x]) * t * t + (3 * p1[x] - p0[x] - 3 * p2[x] + p3[x]) * t * t * t))); }
  P.push(pts[pts.length - 1]);
  M.grid(P.length - 1, 1, (i, j) => { const d = norm(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])), o = norm(sub(P[i], dirRef)), s = norm(cross(d, o)); const p = add(P[i], scl(s, (j - 0.5) * 2 * hw)); return { p, uv: uv(0.02 + 0.96 * (i / (P.length - 1)), 0.68 + 0.2 * j), w: w(p), part: ZONE.extra }; }, { ref: dirRef });
}
function buildBag(M, sex, q, c, r, uv) {
  const T0 = TORSO[sex], t = [], tw = (p) => torsoW([p[0], Math.max(1.0, p[1]), p[2]]);
  // the line of a strap across the body at height y, on the front or the back, from x
  const on = (x, y, f, o = 0.052) => { T0(Math.max(0.95, y), t); const rx = t[1] + o, z = t[4] + (f > 0 ? t[2] + o : -(t[3] + o)) * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / rx), 2.35)), 1 / 2.35); return [x, y, z]; };
  if (c.id === 'backpack') {
    T0(1.2, t);
    boxy(M, q, [0, 1.19, -0.165 - 0.045], [0.145, 0.2, 0.075], uv, tw, { e: 3.6 });
    boxy(M, q, [0, 1.115, -0.292], [0.108, 0.095, 0.026], (u, v) => uv(0.5 + u * 0.5, v), tw, { e: 3.6 });
    for (const sd of [-1, 1]) strap(M, q, [[0.075 * sd, 1.37, -0.14], [0.088 * sd, 1.445, -0.07], [0.092 * sd, 1.455, 0.0], [0.1 * sd, 1.41, 0.075], on(0.112 * sd, 1.31, 1, 0.05), on(0.13 * sd, 1.2, 1, 0.05), [0.185 * sd, 1.12, 0.03], [0.17 * sd, 1.06, -0.09], [0.12 * sd, 1.04, -0.15]], 0.02, uv, tw, [0, 1.25, -0.03]);
    return;
  }
  const cross2 = c.id === 'sling' || c.id === 'bag' && false;
  if (cross2) {
    // worn across: strap from one shoulder to the other hip
    const F = [on(0.1, 1.405, 1), on(0.055, 1.33, 1), on(-0.01, 1.22, 1), on(-0.085, 1.09, 1), on(-0.15, 0.99, 1)], B = [on(-0.15, 0.99, -1), on(-0.085, 1.09, -1), on(-0.01, 1.2, -1), on(0.05, 1.31, -1), on(0.09, 1.4, -1)];
    strap(M, q, [[0.1, 1.452, -0.01], ...F, [-0.215, 0.95, 0.02], [-0.215, 0.95, -0.02], ...B, [0.1, 1.452, -0.01]], 0.015, uv, tw, [0, 1.2, 0]);
    boxy(M, q, [-0.225, 0.9, 0.035], [0.034, 0.075, 0.095], uv, [['hips', 0.7], ['thL', 0.3]], { rot: (v) => [v[2] * 0.4, v[1], v[0] * 2.8] });
    return;
  }
  // over one shoulder, the bag at the side under the arm
  const tote = c.id === 'tote', y0 = tote ? 0.86 : 1.0, h = tote ? [0.165, 0.165, 0.035] : [0.12, 0.07, 0.036], x = tote ? 0.262 : 0.225;
  const rot = (v) => [v[2] * 1.0, v[1], -v[0]];
  boxy(M, q, [x, y0, -0.02], h, uv, tote ? [['hips', 0.8], ['thR', 0.2]] : [['spine', 0.6], ['hips', 0.4]], { rot, e: 3 });
  for (const f of tote ? [-1, 1] : [0]) strap(M, q, [[x - 0.01, y0 + h[1] * 0.9, 0.07], [0.215, 1.2, 0.085], [0.17, 1.38, 0.06], [0.125 + f * 0.012, 1.462, -0.012], [0.165, 1.38, -0.09], [0.21, 1.2, -0.115], [x - 0.01, y0 + h[1] * 0.9, -0.105]], 0.011, uv, tw, [0.1, 1.2, -0.01]);
}
