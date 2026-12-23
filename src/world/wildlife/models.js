// Low-poly animals: stray cats, dogs and four kinds of city bird, built from a few rigid parts
// each (body, head, tail, legs, wings) that the wildlife system poses every frame and draws
// instanced, one mesh per part for all the animals of a species.
//
// Coats: every face of a part belongs to a coat region, carried in the vertex uv.x (the parts
// use the plain white texture layer, so the uv does not show). The instance's colours for the
// regions come in two vec4 attributes, each colour packed as an sRGB 0xRRGGBB number:
//   aCoatA = (0 main, 1 stripes / tail tip / wing tips, 2 patch A / neck, 3 patch B / head)
//   aCoatB = (4 underside, chest, paws, muzzle, belly, 6 beak and feet, -, -)
// Region 5 keeps the vertex colour (eyes, nose, inner ears).
//
// Frames: +z forward, +y up, +x the animal's left. Every part's origin is its pivot.
import * as THREE from 'three';
import { MeshBuilder } from '../../gfx/builder.js';
import { L } from '../../gfx/textures.js';

const TAU = Math.PI * 2;
export const R_MAIN = 0, R_STRIPE = 1, R_PA = 2, R_PB = 3, R_UNDER = 4, R_FIXED = 5, R_BEAK = 6;

// ---------------------------------------------------------------- geometry helpers
// One face (3 or 4 points) facing away from `c` (a point inside the part), coat region reg.
export function face(mb, pts, c, reg) {
  const [a, b, d] = [pts[0], pts[1], pts[pts.length - 1]];
  let nx = (b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]);
  let ny = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]);
  let nz = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
  const l = Math.hypot(nx, ny, nz);
  if (l < 1e-9) return;
  nx /= l; ny /= l; nz /= l;
  let mx = 0, my = 0, mz = 0;
  for (const p of pts) { mx += p[0]; my += p[1]; mz += p[2]; }
  mx /= pts.length; my /= pts.length; mz /= pts.length;
  if (c && (mx - c[0]) * nx + (my - c[1]) * ny + (mz - c[2]) * nz < 0) { pts = pts.slice().reverse(); nx = -nx; ny = -ny; nz = -nz; }
  const i0 = mb.n;
  mb.grow(pts.length, (pts.length - 2) * 3);
  for (const p of pts) mb.vert(p[0], p[1], p[2], nx, ny, nz, reg, 0);
  for (let k = 1; k < pts.length - 1; k++) mb.tri(i0, i0 + k, i0 + k + 1);
}
// both sides of a thin flat face
export function face2(mb, pts, reg) {
  face(mb, pts, null, reg);
  face(mb, pts.slice().reverse(), null, reg);
}

// A faceted tube along +z through rings [z, cy, rx, ry] with `seg` sides and a flat top; the
// ends are capped. reg(i, j) is the region of the face between ring i and i + 1 on side j
// (0 the top, counting round over the left side; seg / 2 the bottom). map(p) moves the result
// into the part's frame (legs hang down -y).
export function loft(mb, rings, seg, reg, map = (p) => p, capA = R_MAIN, capB = R_MAIN) {
  const P = rings.map(([z, cy, rx, ry]) => {
    const out = [];
    for (let j = 0; j < seg; j++) { const a = (j - 0.5) * TAU / seg; out.push(map([rx * Math.sin(a), cy + ry * Math.cos(a), z])); }
    return out;
  });
  const C = rings.map(([z, cy]) => map([0, cy, z]));
  for (let i = 0; i < rings.length - 1; i++) {
    const c = [(C[i][0] + C[i + 1][0]) / 2, (C[i][1] + C[i + 1][1]) / 2, (C[i][2] + C[i + 1][2]) / 2];
    for (let j = 0; j < seg; j++) {
      const j1 = (j + 1) % seg;
      face(mb, [P[i][j], P[i][j1], P[i + 1][j1], P[i + 1][j]], c, reg(i, j));
    }
  }
  const n = rings.length - 1;
  const inA = map([0, rings[0][1], rings[0][0] + 1]), inB = map([0, rings[n][1], rings[n][0] - 1]);
  if (rings[0][2] > 1e-4) face(mb, P[0], inA, capA);
  if (rings[n][2] > 1e-4) face(mb, P[n], inB, capB);
}
const legMap = (p) => [p[0], -p[2], p[1]];   // a tube along +z hung down -y (its cy leans forward)
const mirrorX = (pts) => pts.map((p) => [-p[0], p[1], p[2]]);

export function part(build) {
  const mb = new MeshBuilder(1024);
  mb.reset().mat(L.WHITE).white();
  build(mb);
  return mb.toGeometry();
}
const fixed = (mb, hex) => mb.hex(hex);

// ---------------------------------------------------------------- cat
// Rig (unit cat; the instances are scaled 0.85-1.1): body centre 0.2 m up when standing,
// hips 0.13 behind it, legs 0.172 long.
export const CAT = {
  hd: 0.13, standH: 0.2, legL: 0.172,
  hips: [[0.048, -0.035, -0.135], [-0.048, -0.035, -0.135]],
  shoulders: [[0.045, -0.03, 0.12], [-0.045, -0.03, 0.12]],
  neck: [0, 0.05, 0.175], tail: [0, 0.03, -0.205], tailL: [0.17, 0.17],
  bodyR: 0.088, headR: 0.06,
  // the body's rings [z, cy, rx, ry] (also what it rests on when it lies down)
  rings: [[-0.225, 0.005, 0.03, 0.035], [-0.2, 0.005, 0.07, 0.075], [-0.15, 0.01, 0.087, 0.088], [-0.08, 0.008, 0.088, 0.086],
    [-0.01, 0, 0.082, 0.08], [0.06, 0.004, 0.08, 0.084], [0.13, 0.016, 0.072, 0.085], [0.19, 0.028, 0.055, 0.07], [0.215, 0.035, 0.03, 0.04]],
};
function catBody(mb) {
  loft(mb, CAT.rings, 6, (i, j) => {
    if (j === 3 || ((j === 2 || j === 4) && i >= 5)) return R_UNDER;           // belly, chest bib
    if (i % 2 === 1 && (j === 0 || j === 1 || j === 5)) return R_STRIPE;          // tabby bands
    if ((i === 2 && (j === 0 || j === 1)) || (i === 6 && (j === 0 || j === 5))) return R_PA;
    if ((i === 4 && (j === 4 || j === 5)) || (i === 2 && j === 5)) return R_PB;
    return R_MAIN;
  }, (p) => p, R_MAIN, R_UNDER);
}
function catHead(mb) {
  const rings = [[-0.01, 0.04, 0.035, 0.035], [0.02, 0.048, 0.058, 0.054], [0.06, 0.05, 0.062, 0.056], [0.095, 0.04, 0.048, 0.042], [0.118, 0.03, 0.03, 0.026], [0.128, 0.028, 0.012, 0.012]];
  loft(mb, rings, 6, (i, j) => {
    if (j === 3 || (i >= 3 && (j === 2 || j === 4))) return R_UNDER;            // chin, muzzle
    if (i === 1 && j === 0) return R_STRIPE;                                      // the tabby 'M'
    if (i === 2 && (j === 0 || j === 1)) return R_PA;
    if (i === 2 && j === 5) return R_PB;
    return R_MAIN;
  }, (p) => p, R_MAIN, R_UNDER);
  for (const s of [1, -1]) {
    const base = [[0.054 * s, 0.084, 0.052], [0.016 * s, 0.093, 0.05], [0.036 * s, 0.088, 0.018]], apex = [0.044 * s, 0.142, 0.03];
    const c = [0.035 * s, 0.1, 0.035];
    face(mb, [base[0], base[2], apex], c, R_MAIN);
    face(mb, [base[2], base[1], apex], c, R_MAIN);
    fixed(mb, '#c98f8f'); face(mb, [base[0], apex, base[1]], c, R_FIXED); mb.white();
    // eye: a small dark-gold quad on the face
    fixed(mb, '#8a8226');
    const ex = 0.033 * s, ey = 0.058, ez = 0.091;
    face(mb, [[ex - 0.009 * s, ey - 0.006, ez + 0.002], [ex + 0.008 * s, ey - 0.006, ez - 0.004], [ex + 0.008 * s, ey + 0.007, ez - 0.004], [ex - 0.009 * s, ey + 0.007, ez + 0.002]], [0, 0.05, 0.04], R_FIXED);
    mb.white();
  }
  fixed(mb, '#b87070');
  face(mb, [[-0.009, 0.04, 0.127], [0.009, 0.04, 0.127], [0, 0.03, 0.131]], [0, 0.03, 0.1], R_FIXED);
  mb.white();
}
function tail(mb, r0, r1, len, tip) {
  const rings = tip ? [[0, 0, r0, r0], [len * 0.5, 0, (r0 + r1) / 2, (r0 + r1) / 2], [len * 0.88, 0, r1, r1], [len, 0, r1 * 0.3, r1 * 0.3]]
    : [[0, 0, r0, r0], [len * 0.5, 0, (r0 + r1) / 2, (r0 + r1) / 2], [len, 0, r1, r1]];
  loft(mb, rings, 5, (i) => (tip ? (i === 0 ? R_MAIN : R_STRIPE) : (i === 0 ? R_MAIN : R_STRIPE)), (p) => p, R_MAIN, tip ? R_STRIPE : R_MAIN);
}
function leg(mb, L0, r) {
  const rings = [[0, 0, r * 1.2, r * 1.35], [L0 * 0.46, 0, r, r * 1.08], [L0 * 0.86, 0, r * 0.82, r * 0.9], [L0 * 0.95, r * 0.4, r * 0.95, r * 1.2], [L0, r * 0.5, r * 0.85, r]];
  loft(mb, rings, 5, (i) => (i >= 2 ? R_UNDER : R_MAIN), legMap, R_MAIN, R_UNDER);
}

// ---------------------------------------------------------------- dog (a shiba-like mongrel)
export const DOG = {
  hd: 0.19, standH: 0.31, legL: 0.255,
  hips: [[0.07, -0.05, -0.19], [-0.07, -0.05, -0.19]],
  shoulders: [[0.065, -0.05, 0.17], [-0.065, -0.05, 0.17]],
  neck: [0, 0.09, 0.255], tail: [0, 0.07, -0.285], tailL: [0.13, 0.12],
  bodyR: 0.13, headR: 0.08,
  rings: [[-0.3, 0.012, 0.045, 0.05], [-0.27, 0.012, 0.1, 0.11], [-0.19, 0.016, 0.115, 0.122], [-0.08, 0.01, 0.108, 0.125],
    [0.04, 0.004, 0.114, 0.138], [0.15, 0.02, 0.11, 0.134], [0.235, 0.05, 0.086, 0.105], [0.285, 0.075, 0.052, 0.062]],
};
function dogBody(mb) {
  loft(mb, DOG.rings, 6, (i, j) => {
    if (j === 3 || ((j === 2 || j === 4) && i >= 4)) return R_UNDER;
    if ((i === 2 || i === 3) && j === 0) return R_PA;                             // saddle (sesame, black and tan)
    if (i === 5 && j === 0) return R_PB;
    return R_MAIN;
  }, (p) => p, R_MAIN, R_UNDER);
}
function dogHead(mb) {
  const rings = [[-0.02, 0.05, 0.055, 0.062], [0.03, 0.066, 0.086, 0.08], [0.08, 0.066, 0.083, 0.075], [0.12, 0.046, 0.052, 0.05], [0.18, 0.032, 0.036, 0.033], [0.206, 0.03, 0.02, 0.018]];
  loft(mb, rings, 6, (i, j) => {
    if (j === 3 || (i >= 2 && (j === 2 || j === 4))) return R_UNDER;            // pale cheeks and throat
    if (i === 1 && j === 0) return R_PA;
    return R_MAIN;
  }, (p) => p, R_MAIN, R_UNDER);
  for (const s of [1, -1]) {
    const base = [[0.078 * s, 0.112, 0.07], [0.03 * s, 0.128, 0.07], [0.055 * s, 0.118, 0.03]], apex = [0.07 * s, 0.2, 0.045];
    const c = [0.055 * s, 0.14, 0.05];
    face(mb, [base[0], base[2], apex], c, R_MAIN);
    face(mb, [base[2], base[1], apex], c, R_MAIN);
    fixed(mb, '#6a4a3a'); face(mb, [base[0], apex, base[1]], c, R_FIXED);
    fixed(mb, '#1a1410');
    const ex = 0.045 * s, ey = 0.083, ez = 0.112;
    face(mb, [[ex - 0.011 * s, ey - 0.008, ez + 0.003], [ex + 0.011 * s, ey - 0.008, ez - 0.006], [ex + 0.011 * s, ey + 0.008, ez - 0.006], [ex - 0.011 * s, ey + 0.008, ez + 0.003]], [0, 0.07, 0.06], R_FIXED);
    mb.white();
  }
  fixed(mb, '#141414');
  face(mb, [[-0.016, 0.044, 0.203], [0.016, 0.044, 0.203], [0.012, 0.026, 0.21], [-0.012, 0.026, 0.21]], [0, 0.03, 0.17], R_FIXED);
  mb.white();
}

// ---------------------------------------------------------------- birds
// Unit bird (pigeon sized): the root is at its feet, the body centre 0.07 m above them.
export const BIRD = { legH: 0.07, wing: [[0.045, 0.03, 0.035], [-0.045, 0.03, 0.035]], span: 0.24 };
function birdBody(mb) {
  const rings = [[-0.17, 0.02, 0.034, 0.006], [-0.1, 0.014, 0.04, 0.018], [-0.06, 0, 0.05, 0.045], [0, 0, 0.058, 0.055], [0.05, 0.01, 0.05, 0.05],
    [0.085, 0.045, 0.032, 0.032], [0.1, 0.07, 0.03, 0.03], [0.13, 0.075, 0.03, 0.028], [0.148, 0.072, 0.018, 0.016], [0.15, 0.068, 0.009, 0.007], [0.176, 0.066, 0.002, 0.002]];
  loft(mb, rings, 6, (i, j) => {
    if (i === 0) return R_STRIPE;                                                   // tail band
    if (i >= 8) return R_BEAK;
    if (i >= 6) return j === 3 ? R_UNDER : R_PB;                                     // head
    if (i >= 4) return j === 0 || j === 1 || j === 5 ? R_PA : R_UNDER;              // neck, throat
    return j >= 2 && j <= 4 ? R_UNDER : R_MAIN;                                      // back / belly
  }, (p) => [p[0], p[1] + BIRD.legH, p[2]], R_STRIPE, R_BEAK);
  for (const s of [1, -1]) {
    fixed(mb, '#0c0c0c');
    const ex = 0.026 * s, ey = 0.082 + BIRD.legH, ez = 0.122;
    face(mb, [[ex, ey - 0.006, ez - 0.006], [ex, ey - 0.006, ez + 0.006], [ex, ey + 0.006, ez + 0.006], [ex, ey + 0.006, ez - 0.006]], [0, ey, ez], R_FIXED);
    mb.white();
    // legs
    const lx = 0.016 * s;
    loft(mb, [[0, 0, 0.005, 0.005], [BIRD.legH - 0.02, 0, 0.004, 0.004]], 3, () => R_BEAK, (p) => [lx + p[0], BIRD.legH - 0.02 - p[2], p[1] + 0.005]);
    face2(mb, [[lx - 0.012, 0.002, 0.03], [lx + 0.012, 0.002, 0.03], [lx, 0.002, -0.012]], R_BEAK);
  }
}
// a wing spread along +x (the bird's left); side -1 gives the right one, mirrored (built as
// its own part, so no instance needs a mirroring matrix)
function birdWing(mb, side = 1) {
  const m = side > 0 ? (pts) => pts : mirrorX;
  const rf = [0, 0, 0.045], rb = [0, 0, -0.085], mid = [0.12, 0.004, 0.025], tip = [0.24, 0.01, -0.07], tr = [0.13, 0, -0.105];
  face2(mb, m([rf, mid, tr, rb]), R_MAIN);
  face2(mb, m([mid, tip, tr]), R_STRIPE);
  // a little thickness at the leading edge
  face2(mb, m([[0, 0.008, 0.045], [0.12, 0.01, 0.025], mid, rf]), R_MAIN);
}

// ---------------------------------------------------------------- geometries
let GEOMS = null;
export function animalGeoms() {
  if (GEOMS) return GEOMS;
  GEOMS = {
    cat: { body: part(catBody), head: part(catHead), tail0: part((mb) => tail(mb, 0.022, 0.018, CAT.tailL[0], false)), tail1: part((mb) => tail(mb, 0.018, 0.015, CAT.tailL[1], true)), leg: part((mb) => leg(mb, CAT.legL, 0.021)) },
    dog: { body: part(dogBody), head: part(dogHead), tail0: part((mb) => tail(mb, 0.04, 0.032, DOG.tailL[0], false)), tail1: part((mb) => tail(mb, 0.032, 0.022, DOG.tailL[1], true)), leg: part((mb) => leg(mb, DOG.legL, 0.032)) },
    bird: { body: part(birdBody), wing: part((mb) => birdWing(mb, 1)), wing2: part((mb) => birdWing(mb, -1)) },
  };
  return GEOMS;
}

// ---------------------------------------------------------------- coats
const pk = (h) => parseInt(h.slice(1), 16);
// [main, stripes, patch A, patch B, underside, beak/feet]
const coat = (a, b = a, c = a, d = a, e = a, f = '#303030') => [pk(a), pk(b), pk(c), pk(d), pk(e), pk(f)];
export const CAT_COATS = [
  { name: 'black', w: 1.4, c: coat('#1d1c1e') },
  { name: 'tuxedo', w: 1.3, c: coat('#1f1e20', '#1f1e20', '#1f1e20', '#1f1e20', '#ecebe5') },
  { name: 'white', w: 0.8, c: coat('#e9e7e0', '#e2ded4', '#e9e7e0', '#e9e7e0', '#eeece6') },
  { name: 'ginger tabby', w: 1.2, c: coat('#c98443', '#9c5a28', '#c98443', '#c98443', '#ecd6b8') },
  { name: 'brown tabby', w: 1.5, c: coat('#857560', '#463a2c', '#857560', '#857560', '#d4cab8') },
  { name: 'grey tabby', w: 1.2, c: coat('#8a8a86', '#454545', '#8a8a86', '#8a8a86', '#d6d4ce') },
  { name: 'calico', w: 1.0, c: coat('#ebe9e2', '#ebe9e2', '#c9813f', '#262426', '#efede7') },
  { name: 'tortoiseshell', w: 0.6, c: coat('#2a2422', '#6a3a1e', '#9a5a2a', '#2a2422', '#3a2e28') },
  { name: 'grey', w: 0.7, c: coat('#767c84', '#6c7178', '#767c84', '#767c84', '#8a9098') },
  { name: 'cream', w: 0.5, c: coat('#e0c8a2', '#c8a87e', '#e0c8a2', '#e0c8a2', '#f0e2cc') },
  { name: 'white and grey', w: 0.8, c: coat('#e8e6df', '#e8e6df', '#7a7e84', '#7a7e84', '#eeece6') },
  { name: 'white and ginger', w: 0.8, c: coat('#ebe8e0', '#ebe8e0', '#c98443', '#c98443', '#efede7') },
];
export const DOG_COATS = [
  { name: 'red', w: 2.2, c: coat('#c27a3e', '#c27a3e', '#b06a32', '#c27a3e', '#f0e4d2') },
  { name: 'sesame', w: 0.8, c: coat('#b07a4a', '#b07a4a', '#4a3424', '#6a4a32', '#efe2cc') },
  { name: 'black and tan', w: 0.8, c: coat('#262222', '#262222', '#262222', '#262222', '#d8b088') },
  { name: 'cream', w: 0.8, c: coat('#e6d6bc', '#e6d6bc', '#dccaa8', '#e6d6bc', '#f2ecdf') },
  { name: 'brown', w: 0.8, c: coat('#7a5a3e', '#7a5a3e', '#5a3e2a', '#7a5a3e', '#cdbba2') },
  { name: 'white', w: 0.5, c: coat('#ecebe4', '#ecebe4', '#e2ded2', '#ecebe4', '#f2f1ec') },
];
// size: scale of the unit bird; flap: wing beats a second; glide: share of the flight spent gliding
export const BIRDS = {
  pigeon: { size: 1, flap: 7, glide: 0.25, speed: 8, coats: [
    { w: 3, c: coat('#8b909a', '#3b3e47', '#5d7b6e', '#6f7583', '#979da8', '#3a3434') },
    { w: 1.2, c: coat('#6c707a', '#2e3038', '#4f6e62', '#5b606c', '#7c818c', '#3a3434') },
    { w: 0.6, c: coat('#9a8f86', '#5a4e46', '#6e7c70', '#8a8078', '#a8a098', '#3a3434') },
    { w: 0.25, c: coat('#e8e6e2', '#c8c6c2', '#dcdcd6', '#ecebe6', '#ecebe6', '#c87a6a') },
  ] },
  crow: { size: 1.42, flap: 4.2, glide: 0.35, speed: 9, coats: [{ w: 1, c: coat('#141518', '#0e0f12', '#17181c', '#121316', '#1a1b20', '#0e0e10') }] },
  sparrow: { size: 0.47, flap: 13, glide: 0.08, speed: 7, coats: [
    { w: 1, c: coat('#86664a', '#3a2a1e', '#e6dfd2', '#6c3a22', '#d6cdbd', '#3a3028') },
    { w: 0.6, c: coat('#7a5e46', '#32261c', '#e2dbcd', '#62361f', '#cfc5b4', '#3a3028') },
  ] },
  gull: { size: 1.55, flap: 3.2, glide: 0.6, speed: 9.5, coats: [{ w: 1, c: coat('#9aa1a9', '#1c1c1e', '#f2f2ef', '#f4f4f1', '#f4f4f1', '#e0c040') }] },
};
export function pickCoat(list, h) {
  let s = 0; for (const e of list) s += e.w;
  let t = h * s;
  for (const e of list) { t -= e.w; if (t <= 0) return e; }
  return list[list.length - 1];
}

// ---------------------------------------------------------------- material
// The city material (lit by the street lamps, the sky and the fog like everything else) on
// instanced parts: world position and normal through the instance matrix, the coat colours
// per instance. No world-space weathering (it would slide over things that move).
let MAT = null;
export function animalMaterial(makeCityMaterial) {
  if (MAT) return MAT;
  const m = makeCityMaterial(false);
  const ob = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    ob(s, r);
    s.uniforms.uWeathering = { value: 0 };
    s.vertexShader = '#ifdef USE_INSTANCING\n#define INSTM instanceMatrix\n#else\n#define INSTM mat4(1.0)\n#endif\n' + s.vertexShader
      .replace(/modelMatrix \* vec4\(transformed, 1\.0\)/g, 'modelMatrix * INSTM * vec4(transformed, 1.0)')
      .replace(/mat3\(modelMatrix\) \* objectNormal/g, 'mat3(modelMatrix) * mat3(INSTM) * objectNormal')
      .replace('#include <common>', `#include <common>
        attribute vec4 aCoatA; attribute vec4 aCoatB;
        vec3 coatCol(float f) { vec3 c = vec3(floor(f / 65536.0), mod(floor(f / 256.0), 256.0), mod(f, 256.0)) / 255.0; return pow(c, vec3(2.2)); }`)
      .replace('#include <color_vertex>', `#include <color_vertex>
        {
          int reg = int(uv.x + 0.5);
          vec3 cc = vec3(1.0);
          if (reg == 0) cc = coatCol(aCoatA.x); else if (reg == 1) cc = coatCol(aCoatA.y); else if (reg == 2) cc = coatCol(aCoatA.z);
          else if (reg == 3) cc = coatCol(aCoatA.w); else if (reg == 4) cc = coatCol(aCoatB.x); else if (reg == 6) cc = coatCol(aCoatB.y);
          vColor.rgb *= cc;
        }`);
  };
  m.customProgramCacheKey = () => key + 'animal';
  MAT = m;
  return m;
}

// An instanced mesh for one part, with room for n instances and the coat attributes.
export function partMesh(geom, mat, n) {
  const g = geom.clone();
  g.setAttribute('aCoatA', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4));
  g.setAttribute('aCoatB', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4));
  g.attributes.aCoatA.setUsage(THREE.DynamicDrawUsage);
  g.attributes.aCoatB.setUsage(THREE.DynamicDrawUsage);
  const m = new THREE.InstancedMesh(g, mat, n);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.count = 0;
  m.frustumCulled = false;
  m.matrixAutoUpdate = false;
  return m;
}
