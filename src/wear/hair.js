// Hair the way it grows: roots all over the scalp, a comb direction, a length, and gravity. Every
// lock is a thin card of fine strands (paintHair in face.js cuts out its edges and tips) that is
// grown step by step over the skull, the ears and the shoulders; later rows lie on earlier ones.
// Below it the scalp itself carries short hair that gets sparser towards the hairline, which is
// all there is where a cut is shaved. A style is a haircut: how long the hair is on top, at the
// sides and at the neck, where it is parted, how it is combed and where the scissors stopped.
import { Mesher, norm, sub, add, scl, cross, mix } from './mesh.js';
import { TAU, TORSO, clamp01, lerp, sstep, table } from './rig.js';
import { crownOf, headPoint, LINE } from './head.js';
import { ZONE } from './surf.js';
import { loose } from './loose.js';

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
  twoblock: S({ sex: 0, n: 250, w: 0.031, len: [0.11, 0.112, 0.03, 0.07, 0.03], cut: tips([0, 1.617], [0.35, 1.622], [0.6, 1.61], [0.95, 1.6], [1.25, 1.612], [1.6, 1.63], [2.2, 1.585], [3.2, 1.565]), lift: 0.4, soft: 48, vol: 0.017, sw: 0.45, mess: 0.4, jit: 0.24, fade: 0.8, shave: 1.65, fringe: 26 }),
  curtain: S({ sex: 0, n: 250, w: 0.031, len: [0.13, 0.13, 0.075, 0.1, 0.07], cut: tips([0, 1.606], [0.6, 1.588], [1.1, 1.58], [1.6, 1.582], [2.2, 1.55], [3.2, 1.53]), lift: 0.36, vol: 0.014, part: 0.012, pz: 0.62, mess: 0.3, wave: 0.004, jit: 0.2, fringe: 20 }),
  spiky: S({ sex: 0, n: 340, w: 0.019, kinds: [2, 3, 1, 3, 3, 2], fringe: 22, len: [0.06, 0.07, 0.03, 0.045, 0.035], cut: tips([0, 1.635], [0.8, 1.63], ...EAR, [3.2, 1.55]), lift: 0.5, soft: 30, vol: 0.012, sw: 0.45, mess: 0.42 }),
  wolf: S({ n: 260, w: 0.029, fringe: 24, len: [0.115, 0.108, 0.08, 0.105, 0.1], cut: tips([0, 1.616], [0.5, 1.605], [0.95, 1.588], [1.5, 1.578], [2.1, 1.52], [3.2, 1.47]), lift: 0.34, soft: 70, vol: 0.0115, sw: 0.7, mess: 0.3, jit: 0.24, out: 0.16, wave: 0.003 }),
  shag: S({ n: 260, w: 0.031, fringe: 24, len: [0.15, 0.125, 0.13, 0.15, 0.12], cut: tips([0, 1.618], [0.45, 1.602], [0.9, 1.555], [1.5, 1.53], [2.2, 1.49], [3.2, 1.46]), lift: 0.34, vol: 0.014, sw: -0.4, mess: 0.42, jit: 0.24, wave: 0.006, out: 0.2 }),
  mop: S({ sex: 0, n: 320, w: 0.027, fringe: 20, len: [0.1, 0.1, 0.055, 0.075, 0.05], cut: tips([0, 1.63], [0.7, 1.624], [1.1, 1.612], [1.6, 1.606], [2.2, 1.57], [3.2, 1.545]), lift: 0.42, soft: 46, vol: 0.017, sw: 0.3, mess: 0.5, curl: 0.0062, turns: 24, kinds: [3, 2, 1, 1, 2, 0] }),
  afro: S({ n: 520, w: 0.027, len: [0.045, 0.045, 0.04, 0.045, 0.035], cut: tips([0, 1.66], [0.9, 1.63], [1.5, 1.6], [2.2, 1.56], [3.2, 1.54]), lift: 0.22, soft: 10, vol: 0.006, mess: 2.4, curl: 0.006, turns: 75, puff: 0.024, kinds: [3, 2, 3, 2, 3, 3], hat: 0 }),
  recede: S({ sex: 0, n: 300, w: 0.0092, len: [0.03, 0.028, 0.014, 0.018, 0.01], cut: tips([0, 1.68], [0.7, 1.67], ...EAR, [3.2, 1.565]), lift: 0.12, vol: 0.003, part: 0.045, pz: -0.4, mess: 0.15, fade: 0.72, thin: 1, shave: 1.665, kinds: [3, 4, 3, 2, 4, 3] }),
  sidepart: S({ sex: 0, n: 260, w: 0.028, len: [0.085, 0.09, 0.02, 0.04, 0.014], cut: tips([0, 1.655], [0.7, 1.645], ...EAR, [2.2, 1.59], [3.2, 1.568]), lift: 0.6, soft: 60, vol: 0.013, part: 0.042, pz: -0.55, mess: 0.1, jit: 0.1, fade: 0.8, hold: 0.55, shave: 1.672 }),
  bob: S({ sex: 1, n: 250, w: 0.029, len: [0.24, 0.1, 0.2, 0.22, 0.12], cut: tips([0, 1.637], [0.38, 1.633], [0.6, 1.614], [0.8, 1.576], [0.98, 1.55], [1.3, 1.538], [2.0, 1.532], [3.2, 1.526]), lift: 0.26, vol: 0.013, part: 0.0, pz: 0.0, bang: 0.62, mess: 0.09, jit: 0.07, kinds: [0, 5, 0, 1, 5, 0], out: -0.4, wave: 0.0018 }),
  hime: S({ sex: 1, n: 280, w: 0.022, len: [0.55, 0.1, 0.5, 0.5, 0.4], cut: tips([0, 1.636], [0.6, 1.633], [0.78, 1.57], [1.1, 1.55], [1.3, 1.3], [2.0, 1.22], [3.2, 1.2]), lift: 0.2, vol: 0.011, part: 0, pz: 0, bang: 0.84, mess: 0.05, jit: 0.02, blunt: 1, kinds: [5, 5, 5, 5, 5, 5] }),
  long: S({ sex: 1, n: 270, w: 0.032, len: [0.5, 0.105, 0.44, 0.48, 0.36], cut: tips([0, 1.64], [0.3, 1.634], [0.55, 1.6], [0.8, 1.42], [1.2, 1.3], [2.0, 1.24], [3.2, 1.21]), lift: 0.24, vol: 0.012, part: 0, pz: 0.1, bang: 0.55, mess: 0.12, jit: 0.1, wave: 0.004 }),
  longpart: S({ n: 270, w: 0.032, len: [0.5, 0.45, 0.44, 0.46, 0.34], cut: tips([0, 1.45], [0.6, 1.4], [1.0, 1.33], [1.4, 1.27], [2.0, 1.23], [3.2, 1.2]), lift: 0.4, vol: 0.0115, part: 0.012, pz: -0.12, mess: 0.1, jit: 0.1, wave: 0.005 }),
  layers: S({ sex: 1, n: 280, w: 0.031, len: [0.3, 0.17, 0.27, 0.3, 0.25], cut: tips([0, 1.56], [0.45, 1.535], [0.9, 1.47], [1.4, 1.4], [2.0, 1.35], [3.2, 1.32]), lift: 0.5, vol: 0.0135, part: -0.018, pz: 0.12, mess: 0.22, jit: 0.3, wave: 0.008, out: 0.4 }),
  waves: S({ sex: 1, n: 290, w: 0.032, len: [0.42, 0.36, 0.38, 0.4, 0.32], cut: tips([0, 1.45], [0.6, 1.42], [1.0, 1.36], [1.5, 1.31], [2.2, 1.28], [3.2, 1.26]), lift: 0.17, soft: 82, vol: 0.0085, part: 0.026, pz: -0.035, mess: 0.09, jit: 0.13, wave: 0.0085, out: -0.4 }),
  pixie: S({ sex: 1, n: 260, w: 0.027, fringe: 22, len: [0.075, 0.088, 0.045, 0.05, 0.03], cut: tips([0, 1.622], [0.6, 1.612], [1.0, 1.606], [1.4, 1.606], [1.8, 1.6], [2.3, 1.57], [3.2, 1.55]), lift: 0.42, vol: 0.011, part: -0.035, pz: 0.5, mess: 0.22, jit: 0.2 }),
  pony: S({ len: [0.1, 0.085, 0.1, 0.1, 0.1], cut: tips([0, 1.641], [0.25, 1.638], [0.5, 1.622], [0.75, 1.595], [3.2, 1.55]), tie: [[0, 1.688, -0.106, 0.32]], bang: 0.5, thinBang: 1, frame: 1.55, part: 0, pz: 0.3, mess: 0.14, vol: 0.006, w: 0.024 }),
  twin: S({ sex: 1, len: [0.1, 0.09, 0.1, 0.1, 0.1], cut: tips([0, 1.638], [0.35, 1.634], [0.55, 1.615], [0.8, 1.58], [3.2, 1.55]), tie: [[-0.079, 1.664, -0.05, 0.33], [0.079, 1.664, -0.05, 0.33]], bang: 0.66, frame: 1.52, part: 0, pz: 0.3, mess: 0.14, vol: 0.006, w: 0.024, wave: 0.004 }),
  buns: S({ sex: 1, len: [0.1, 0.09, 0.1, 0.1, 0.1], cut: tips([0, 1.638], [0.35, 1.634], [0.55, 1.615], [0.8, 1.58], [3.2, 1.55]), bun: [[-0.06, 1.716, -0.04, 0.034], [0.06, 1.716, -0.04, 0.034]], bang: 0.66, frame: 1.54, part: 0, pz: 0.3, mess: 0.14, vol: 0.006, w: 0.024 }),
  bun: S({ sex: 1, bun: [[0, 1.69, -0.108, 0.038]], frame: 1.575, vol: 0.006, w: 0.024, part: 0, pz: 0, mess: 0.1 }),
};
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
  const T = new Float32Array((NA + 1) * (NE + 1)), q0 = headPoint(sex, PI / 2, crownOf(sex) - 0.0042, 0, 0), top = q0[1] + 0.0006, r1 = abs(q0[0]), dome = (d) => top + 0.004 * (1 - min(1, d / r1) ** 2);
  for (let i = 0; i <= NA; i++) {
    const az = (i / NA) * PI;
    for (let k = 0; k <= NE; k++) {
      const el = lerp(E0, E1, k / NE); let lo = 1.42, hi = top, r = 0;
      if (k === NE) { T[i * (NE + 1) + k] = dome(0) - C0[1]; continue; }
      for (let q = 0; q < 14; q++) {
        const m = (lo + hi) / 2; let a = az, p;
        if (el > 0.8) { let u = 0, v = PI; for (let z = 0; z < 11; z++) { a = (u + v) / 2; p = headPoint(sex, a, m, 0, 0); if (atan2(abs(p[0]), p[2] - C0[2]) < az) u = a; else v = a; } } else for (let z = 0; z < 4; z++) { p = headPoint(sex, a, m, 0, 0); a = min(PI, max(0, a + az - atan2(abs(p[0]), p[2] - C0[2]))); }
        const d = hypot(p[0], p[2] - C0[2]); r = hypot(d, p[1] - C0[1]);
        if (p[1] - C0[1] > Math.tan(el) * d) hi = m; else lo = m;
      }
      const dt = (top - C0[1]) / Math.tan(el); if (el > 0.8 && hypot(sin(az) * dt, C0[2] + cos(az) * dt - q0[2]) < r1 + 0.0006) r = (dome(dt) - C0[1]) / sin(el);
      const y = C0[1] + sin(el) * r;
      T[i * (NE + 1) + k] = r + ears * exp(-(((az - 1.72) / 0.3) ** 2) - ((y - 1.603) / 0.03) ** 2);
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
export function underHair(sex, pos, far = 1) {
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
const HB = (a, y, free, fringe) => {
  const A = abs(a), side = a < 0 ? 'hairL' : 'hairR';
  if (fringe) { const f = 0.75 * free * free; return [['head', 1 - f], ['hairF', f]]; }
  const hang = sstep(1.645, 1.45, y), f = clamp01(0.42 * free * free * sstep(1.7, 1.6, y) + 0.9 * hang * free), g = sstep(1.52, 1.36, y), b = sstep(1.75, 2.35, A), w = [['head', 1 - f]];
  if (b < 0.999) w.push([side, f * (1 - b) * (1 - g)], [side + '2', f * (1 - b) * g]);
  if (b > 0.001) w.push(['hairB', f * b * (1 - g)], ['hairB2', f * b * g]);
  return w.sort((p, q) => q[1] - p[1]).slice(0, 4);
};
// the picture (paintHair): a quarter of short hair on the skin, then six kinds of lock
export const HAIR_CARD = (k) => [0.25 + k * 0.125, 0.125];

// q: 1 close up, 0.5 near by, 0 far away; flat: pressed down by a hat
// dyed: { skull } every point also knows its lock and how far down it is (hx, locks), for salon.js; the
// short hair lies on the skin of this very head (skullOf)
export function buildHair(style, sex, q, flat, dyed) {
  const o = HAIR[style] || MORE[style], M = new Mesher(), dn = q === 1 ? 1.5 : q ? 0.46 : 0.17, wk = q === 1 ? 0.8 : q ? 1.45 : 2.35, t0 = [], tied = o.tie || o.bun, vol = o.vol * (flat ? 0.3 : 1), lift0 = o.lift * (flat ? 0.2 : 1), puff = flat ? 0 : o.puff || 0;
  const ears = tied || !o.cut || o.cut(1.6) > 1.6 ? 0 : 0.012, R0 = skullMap(sex, ears), rad = puff ? (o.shape && !flat ? (D) => o.shape(D, R0(D), puff) : (D) => R0(D) + puff * sstep(-0.35, 0.25, D[1])) : R0;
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
  // ---- a card along a line of points
  let nC = 0;
  const card = (P, W, w, { kind = 0, light = 1, root = 0.62, roll = 0, out, tip = 1, rise = 0.12, free = 1 } = {}) => {
    const r1 = h(++nC * 1.31 + style.length), ns = P.length - 1, cs = q === 1 ? 2 : 1, [u0, uw] = HAIR_CARD(kind), fl = r1 > 0.5, I = []; let len = 0; for (let i = 1; i <= ns; i++) len += hypot(...sub(P[i], P[i - 1])); const pf = h(nC * 2.17 + 0.6);
    const F = P.map((p, i) => { const T = norm(sub(P[min(ns, i + 1)], P[max(0, i - 1)])), n0 = out ? out(p, i / ns) : nrm(p), B = norm(cross(T, n0)), n1 = cross(B, T), c = cos(roll), g = sin(roll); return [add(scl(B, c), scl(n1, g)), add(scl(n1, c), scl(B, -g)), n0]; });
    M.grid(ns, cs, (i, j) => {
      const s = i / ns, u = (j / cs) * 2 - 1, wd = W * lerp(0.55, 1, sstep(0, 0.3, s)) * lerp(1, tip, sstep(0.6, 1, s)), p = add(P[i], add(scl(F[i][0], u * wd), scl(F[i][1], -rise * wd * u * u)));
      I.push(p);
      return { p, n: norm(add(scl(F[i][2], 0.8), add(scl(F[i][1], 0.35), scl(F[i][0], u * 0.35)))), uv: [u0 + uw * (0.03 + 0.94 * (fl ? 1 - j / cs : j / cs)), 0.004 + 0.992 * s], w: w(p, s), part: part(p[1]), ao: light * lerp(root, 1, sstep(0, 0.4, s)) * (0.93 + 0.12 * r1), lo: 1 + (free ? loose(len * s * free, pf) : 0), hx: hx(s, len) };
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
    const r1 = h(seed), r2 = h(seed + 0.37), r3 = h(seed + 0.71), r4 = h(seed + 0.93), D0 = dirOf(az, el), p0 = at(D0, 0.0008), y0 = p0[1], hi = clamp01((y0 - 1.59) / 0.135), f = sstep(1.15, 0.5, abs(az)) * sstep(1.66, 1.7, y0) * sstep(-0.02, 0.04, p0[2]);
    const g = { sd: p0[0] + (h(seed + 0.51) - 0.5) * 0.004 > (o.part ?? 0) ? 1 : -1, f, r: (r2 - 0.5) * 2 * mess, bang: fall, out: bang && !o.blunt ? 0.75 * az * abs(az) : 0 }, L = len * (1 - o.jit * r1); let pile = (lay ?? hi) * vol * (len > 0.2 ? 0.85 + 0.25 * r3 : 0.75 + 0.5 * r3) + 0.0018 + 0.0012 * r4;
    if (o.pomp && !flat) pile += o.pomp * sstep(1.68, 1.715, y0) * sstep(-0.07, 0.05, p0[2]) * (0.8 + 0.3 * r3);
    lock({ a: az, x: p0[0], y: y0, z: p0[2], r: r1, q: r3, lay: lay ?? hi, sd: g.sd, tail, bang: bang || fall });
    const ds = 0.007, N = max(3, round(L / ds)), c0 = comb(D0, g), P = [p0], rt = bang ? 0.35 * lift : lift * lerp(0.12, 1, sstep(-0.35, 0.2, el)) * lerp(0.35, 1, hi) * lerp(0.12, 1, sstep(0.15, 0.75, Math.acos(clamp01(dot(D0, W))))) * (o.back ? lerp(0.3, 1, sstep(-0.05, 0.05, p0[2])) : 1);
    let d = norm(add(scl(D0, rt), scl(c0, 1 - rt))), p = p0; const jy = (r1 - 0.3) * o.jit * 0.12 * min(1, len / 0.08) + cutBy;
    for (let i = 1; i <= N; i++) {
      const D = norm(sub(p, C0)), on = p[1] > 1.6, s = i / N, down = sstep(1.7, 1.655, p[1]) * (o.hold ? 1 - o.hold * sstep(1.64, 1.67, p[1]) : 1) * (o.slick && !fall ? 1 - o.slick * sstep(-0.085, -0.035, p[2]) * sstep(1.6, 1.63, p[1]) : 1) * (1 - up);
      let want = on ? comb(D, g) : [0, 0, 0];
      want = norm(add(scl(want, 1 - 0.85 * down), [0, -(0.12 * (1 - up) + 0.95 * down), 0])); if (up) want = norm(mix(want, [D0[0] * 0.3 + (r2 - 0.5) * 0.35 * mess, D0[1] + (o.lean ? 0.05 : 0), D0[2] + (o.lean || 0) + (r3 - 0.5) * 0.4 * mess], up));
      // long hair hangs towards the neck, not straight down like a curtain
      if (len > 0.16 && !puff && p[1] < 1.62) want = add(want, [-Math.sign(p[0]) * 0.34 * sstep(0.055, 0.085, abs(p[0])) * sstep(1.62, 1.56, p[1]) * sstep(1.46, 1.52, p[1]), 0, 0]);
      if (o.slick && p[1] < 1.655 && p[2] < 0) want = add(want, [-p[0] * 5, 0, 0.62 * sstep(1.655, 1.61, p[1]) * sstep(-0.02, -0.08, p[2])]);
      if (o.out && s > 0.62) want = add(want, scl(nrm(p), o.out * (s - 0.62) * 3.2 * (0.6 + 0.8 * r4)));
      d = norm(add(d, scl(want, min(1.5, o.soft * ds * (0.6 + s)))));
      let e = push(add(p, scl(d, ds)), 0.0014 + pile * sstep(0, 0.3, s), az); const l = hypot(...sub(e, p)); if (l > ds * 1.6) e = add(p, scl(sub(e, p), (ds * 1.6) / l));
      d = norm(sub(e, p)); p = e; P.push(p);
      if (cutAt && !tail && i > 2 && p[1] < cutAt(azOf(p)) + jy) break;
    }
    if (o.wave || o.curl) { // locks that swing to and fro, or wind
      const A = o.curl || o.wave, T = o.curl ? o.turns * TAU / 6.28 : 34, ph = o.curl ? r1 * TAU : az * 2.2 + r2 * 1.1; let l = 0;
      for (let i = 1; i < P.length; i++) { l += hypot(...sub(P[i], P[i - 1])); const n = nrm(P[i]), b = norm(cross(n, sub(P[i], P[i - 1]))), k = A * sstep(0.01, o.curl ? 0.035 : 0.14, l), w = l * T * (o.curl ? 1.9 : 1) + ph; P[i] = add(P[i], add(scl(b, k * cos(w)), scl(n, k * (o.curl ? 0.55 : 0.35) * (1 + sin(w))))); }
    }
    if (rope) { ropeOf(P, rope, (x, s) => HB(az, x[1], s, false), r1); return; }
    const fr = bang || (f > 0.5 && len < 0.14), n1 = ns || max(3, min(q === 1 ? (o.curl ? 14 : 12) : q ? 7 : 4, round(len / (q === 1 ? (o.curl ? 0.007 : 0.0125) : q ? 0.024 : 0.05))));
    card(resample(P, n1), (o.w / 2) * wk * wide * (0.8 + 0.4 * r2), (x, s) => HB(az, x[1], s, fr && x[1] > 1.59), { kind: kind ?? o.kinds[floor(r3 * 5.999)], light: (light ?? lerp(0.7, 1, sstep(0.05, 0.75, lay ?? hi))) * (o.curl ? 0.78 + 0.35 * r4 : 1), roll: (r4 - 0.5) * (o.blunt ? 0.16 : 0.55), tip, out: up ? () => norm([g.sd, 0.15, 0.25 * (r4 - 0.5)]) : undefined });
  };
  // ---- a rope of hair along a line: twisted (1), plaited (2) or matted (3); the pattern on it is the
  // shader's (figure.js), here it gets thinner towards its end and is a little uneven
  const ropeOf = (L, { t = 2, r = 0.0045, tip = 0.62, nc = 6, flat: fl = 1, seg = 0.016 }, w, ph) => {
    let len = 0; for (let i = 1; i < L.length; i++) len += hypot(...sub(L[i], L[i - 1])); const ns = max(3, min(26, round(len / seg))), P = resample(L, ns), pf = h(++nC * 2.17 + 0.6);
    M.tube(P.map((c, i) => { const s = i / ns, e = r * lerp(1, tip, s) * (t === 3 ? 0.86 + 0.28 * h(i * 1.7 + ph * 90) : 1) * (i === ns ? 0.55 : 1); return { c, rx: e, rz: e * fl, up: nrm(c), w: w(c, s), s }; }), nc, { up: [0, 0, 1], cap1: { uv: [0.88, 0.5] }, uv: () => [0.88, 0.5], hx: (j, s) => [lk, s * len, s, t * 2 + j], xo: (c, s) => ({ part: part(c[1]), lo: 1 + loose(len * s, pf), ao: lerp(0.66, 1, sstep(0, 0.12, s)) * (0.88 + 0.2 * ph) }) });
  };

  // ---- the scalp: short hair on the skin, sparser towards the hairline and where it is shaved
  const nc = q === 1 ? 44 : q ? 24 : 14, nr = q === 1 ? 18 : q ? 10 : 6, lowE = (az) => { let a = -0.6, b = 1.2; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (at(dirOf(az, m))[1] > LINE(az) - 0.004) b = m; else a = m; } return b; };
  const shave = o.shave || (o.fade && o.n ? 1.655 : 0), shaveAt = typeof shave === 'function' ? shave : () => shave, CW = norm([0, 0.09, -0.03]);
  const on = dyed && dyed.skull && !puff ? (D, off) => add(C0, scl(D, min(rad(D), dyed.skull(D)) + off)) : at;
  M.grid(nr, nc, (i, j) => {
    const s = i / nr, az = -PI + (j / nc) * TAU, e = lowE(az), Q = dirOf(az, e), wd = Math.acos(clamp01(dot(CW, Q))), D = i ? norm(add(scl(CW, sin((1 - s) * wd) / sin(wd)), scl(Q, sin(s * wd) / sin(wd)))) : CW, p = on(D, (tied ? 0.001 : o.n && !shave && !o.thin ? 0.0024 * (1 - s * s) + 0.0009 : 0.0019) + (q === 1 ? 0 : q ? 0.0016 : 0.0045) * (1 - s * s)), edge = (1 - s) * wd * 0.095, back = abs(az) > 2 ? 0.02 : 0.014;
    let den = sstep(0, o.top ? back * 1.7 : back, edge); if (o.fade) den *= lerp(o.fade, o.top ? o.fade : 1, sstep(shaveAt(az) - 0.012, shaveAt(az) + 0.006, p[1])) * lerp(0.62, 1, sstep(1.575, 1.63, p[1])); if (o.thin) den *= lerp(1, 0.42, sstep(1.675, 1.71, p[1]) * sstep(-0.09, 0.02, p[2]));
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
  if (o.n && !tied && !o.strip && !o.ropes) {
    const n = few(o.n), pickd = inside.map((r, i) => [h(i * 1.17 + 3), r]).sort((x, y) => x[0] - y[0]).slice(0, n).map((x) => x[1]).sort((x, y) => x[1] - y[1]);
    pickd.forEach(([a, e], i) => { if (o.len[2] > 0.16 && e < (HAIR[style] ? -0.12 : 0.02) && abs(a) > 0.9 && abs(a) < 1.95) return; if (o.bang && abs(a) < o.bang + 0.1 && e < 1.0) return grow(a, e, i * 1.73 + 11, { len: 0.17, bang: 1, lay: 0.15 + 0.5 * h(i), light: 0.86, wide: 0.7, kind: o.blunt ? 5 : 0, mess: 0.05, lift: 0.4 }); const l = lens(a, e); grow(a, e, i * 1.73 + 11, { len: l }); });
    // the front line, so that the forehead does not begin like the edge of a cap
    const nf = few(o.bang ? 0 : 46); const low = (a) => o.shave && LINE(a) < shaveAt(a) - 0.01; for (let i = 0; i < nf; i++) { const a = lerp(-1.0, 1.0, (i + 0.5) / nf) + 0.05 * (h(i + 3) - 0.5); if (low(a)) continue; grow(a, lowE(a) + 0.012 + 0.1 * h(i * 2.3), 500 + i * 1.9, { len: lens(a, 0.7) * lerp(0.8, 1, h(i + 0.3)), wide: 0.6, kind: 1 + (i % 3), lay: 0.8, light: 0.94 }); }
    // and the finest hairs along its edge
    const nb = q === 1 && !o.bang ? 90 : 0; for (let i = 0; i < nb; i++) { const a = lerp(-1.5, 1.5, (i + h(i * 1.3)) / nb); if (low(a)) continue; grow(a, lowE(a) - 0.012 + 0.05 * h(i * 2.9), 1500 + i * 1.7, { len: min(0.05, lens(a, 0.7)) * lerp(0.35, 1, h(i + 0.7)), wide: 0.5, kind: i % 3 ? 3 : 4, lay: 0.1, light: 0.95, mess: 0.5, lift: 0.12 }); }
    // a few heavy locks fall over the forehead to the eyes, each its own way
    if (o.fringe) { const nb = max(5, round(o.fringe * (q === 1 ? dn : q ? 0.75 : 0.36))); for (let i = 0; i < nb; i++) { const row = i % 2, a = lerp(-0.86, 0.86, (i + 0.5) / nb) + 0.09 * (h(i * 1.9 + 8) - 0.5), r = h(i * 2.7 + 4); if (low(a)) continue; grow(a, lowE(a) + (row ? 0.3 : 0.1) * (0.7 + 0.6 * r), 1200 + i * 2.3, { len: o.len[1] * (row ? 1.12 : 0.9), dn: 1, lay: row ? 1 : 0.55, light: row ? 1 : 0.86, wide: 0.62 + 0.5 * r, kind: [3, 2, 3, 1][i % 4], cutBy: -0.012 + 0.036 * h(i * 3.1), mess: 0.3, lift: 0.75 }); } }
    // the parting is covered by the hair that starts right beside it
    if (o.part !== undefined && !o.thin) { const np = few(34); for (let i = 0; i < np; i++) { const sd = i % 2 ? 1 : -1, z = lerp(0.066, -0.05, (i + 0.5) / np), D = norm([(o.part + sd * 0.0035), 0.088, z]), a = atan2(D[0], D[2]), e = Math.asin(D[1]); if (o.bang && z > 0.03) continue; grow(a, e, 700 + i * 2.3, { len: lens(a, e), lay: 1.05, light: 1, wide: 0.9 }); } }
    // single strands that go their own way
    const ny = q !== 1 || o.len[0] > 0.35 ? 0 : o.blunt ? 8 : 26; for (let i = 0; i < ny; i++) { const [a, e] = inside[floor(h(i * 3.3 + 1) * inside.length)]; if (o.len[2] > 0.16 && e < -0.05 && abs(a) > 0.9 && abs(a) < 1.95) continue; grow(a, e, 900 + i * 1.9, { len: min(0.2, lens(a, e)) * 1.04, wide: 0.7, kind: 4, lay: 1.2, light: 1.05, mess: o.mess * 1.4 + 0.08 }); }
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
      if (o.len[4]) { const e = L[34], a = atan2(e[0], e[2]), P = [L[33], e]; let p = e, d = norm(sub(e, L[33])); const l = o.len[4] * (0.9 + 0.2 * h(i * 2.1)); for (let k = 0; k < round(l / 0.007); k++) { d = norm(add(d, [0, -0.35, -0.03])); p = push(add(p, scl(d, 0.007)), K.r * 0.9, a); P.push(p); } ropeOf(P, { ...K, r: K.r * 0.9, tip: 0.6 }, (x, s) => HB(a, x[1], s, false), h(i * 1.3)); }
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
  // beside the fringe the hair falls straight down over the temples
  if (o.bang && !tied) { const nb = few(44); for (let i = 0; i < nb; i++) { const sd = i % 2 ? 1 : -1, row = (i >> 1) % 3, a = sd * lerp(o.bang - 0.12, 1.3, h(i * 1.7 + 2)); grow(a, lowE(a) + [0.03, 0.18, 0.36][row], 400 + i * 2.7, { len: lens(sd * 1.1, 0.2), dn: 1, lay: [0.3, 0.7, 1.05][row], light: [0.8, 0.92, 1][row], cutBy: o.blunt ? 0 : -0.01 * h(i), mess: 0.04, lift: 0.3 }); } }
  salonHair();
  // ---- hair that is tied: from the hairline to the band
  if (tied) {
    const E1a = (a) => (o.half ? max(lowE(a) + 0.02, Math.asin(clamp01((o.half - C0[1]) / 0.1)) * sstep(0.5, 0.95, abs(a))) : lowE(a) + 0.02);
    const K = (o.tie || o.bun).map((t) => t.slice(0, 3)), n = q === 1 ? 110 : q ? 34 : 18, tw = q === 1 ? 0.62 : 1;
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
    const wt = (p, s) => { const f = sstep(0.02, 0.4, s) * 0.96, g = sstep(0.35, 0.9, s); return [['head', 1 - f], [side, f * (1 - g)], [side + '2', f * g]]; };
    if (o.plait) { const P = []; for (let i = 0; i <= 20; i++) P.push(mid(i / 20, len)); lock({ a: atan2(x, z), x, y, z, r: 0.5, q: 0.5, lay: 1, sd: x > 0 ? 1 : -1, tail: 1 }); ropeOf(P, { t: 2, r: o.plait, tip: 0.5, nc: 9, seg: 0.012 }, wt, 0.6); const e = P[20]; for (let k = 0; k < 9; k++) { const an = (k / 9) * TAU, d = [cos(an), 0, sin(an)]; card([0, 1, 2, 3].map((i) => add(e, [d[0] * o.plait * (0.35 + 0.25 * i), 0.012 - 0.017 * i, d[2] * o.plait * (0.35 + 0.25 * i)])), 0.006, () => wt(e, 1), { kind: 2, out: () => d, root: 0.9 }); } }
    else for (const [n, rad2, light, sc] of q === 1 ? [[16, 0.5, 0.62, 1.1], [26, 1, 1, 1]] : [[q ? 12 : 6, 1, 0.95, q ? 1.2 : 1]]) for (let k = 0; k < n; k++) {
      const an = ((k + 0.3 * h(k + 3)) / n) * TAU, r1 = h(k * 1.7 + 3 + n), r2 = h(k * 2.3 + n), L = len * (0.74 + 0.3 * r1), tw = (r2 - 0.5) * 0.7 + 0.25, fat = (s) => (0.009 + (0.02 + 0.007 * r2) * sin(Math.pow(min(1, s * 1.02), 0.6) * PI * 0.8)) * rad2, wv = (o.wave || 0) * 1.6;
      const dirA = (s) => [cos(an + tw * s), 0.06, sin(an + tw * s)], P = []; for (let i = 0; i <= m; i++) { const s = i / m; P.push(add(mid(s, L), scl(dirA(s), fat(s) + wv * sin(s * 13 + an) * s))); }
      lock({ a: atan2(x, z) + (r1 - 0.5), x: x + cos(an) * 0.02, y, z, r: r1, q: r2, lay: rad2, sd: (x || cos(an)) > 0 ? 1 : -1, tail: 1, an }); card(P, 0.0098 * sc * wk * 0.9, wt, { kind: o.kinds[floor(r2 * 5.999)], light, root: 0.8, out: (p, s) => norm(dirA(s)), roll: (r1 - 0.5) * 0.5 });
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
  return { ...m, strands: 1, hide: 0, over: 0, lift: 0 };
}
