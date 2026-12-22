// Hair: a close shell over the skull and loose locks over it, all combed from the crown. A style
// says how far the hair reaches at every angle round the head (0 front, 1.5 ears, PI back), how
// far it stands off, how it is parted and how the ends behave.
// Texture (hairTex in face.js): left half a closed sheet of strands, right half locks that end in
// loose tips; across = strand by strand, down = from the root to the tip.
import { Mesher, norm, sub, add, scl, cross, mix } from './mesh.js';
import { TAU, TORSO, clamp01, lerp, sstep, table } from './rig.js';
import { headPoint, HEAD } from './body.js';
import { ZONE } from './surf.js';

const h = (n) => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); };
// how low the hair comes at an angle: rows [angle, height]
const tips = (...r) => { const f = table(r.map(([a, y]) => [-a, y])), o = []; return (a) => f(-Math.min(Math.PI, Math.abs(a)), o)[1]; };
const S = (o) => ({ part: 0, vol: 0.012, top: 0.012, flick: 0.004, n: 16, jit: 0.012, wid: 1, sweep: 0, sex: 2, curl: 0, tap: o.sex === 0 ? 0.5 : 1, ...o });
export const HAIR = {
  buzz: S({ sex: 0, tip: tips([0, 1.688], [0.7, 1.688], [1.05, 1.655], [1.45, 1.63], [1.8, 1.6], [3.2, 1.575]), vol: 0.0035, top: 0.0035, n: 0, buzz: 1, hat: 1 }),
  crop: S({ sex: 0, tip: tips([0, 1.659], [0.5, 1.66], [0.95, 1.65], [1.4, 1.612], [1.8, 1.592], [3.2, 1.562]), vol: 0.0062, top: 0.0125, side: 0.45, up: 0.007, flick: 0.006, n: 28, jit: 0.02, sweep: 0.25, hat: 1 }),
  twoblock: S({ sex: 0, tip: tips([0, 1.643], [0.5, 1.64], [1.0, 1.622], [1.4, 1.602], [1.9, 1.585], [3.2, 1.558]), vol: 0.0073, top: 0.0103, side: 0.4, part: 0.5, sweep: 0.3, n: 22, hat: 1 }),
  curtain: S({ sex: 0, tip: tips([0, 1.668], [0.2, 1.65], [0.6, 1.612], [1.1, 1.596], [1.6, 1.576], [3.2, 1.535]), vol: 0.0088, top: 0.0098, open: 0.22, sweep: 0.28, n: 24, flick: 0.01, hat: 1 }),
  spiky: S({ sex: 0, tip: tips([0, 1.645], [0.5, 1.64], [1.1, 1.612], [1.6, 1.588], [3.2, 1.528]), vol: 0.0095, top: 0.017, flick: 0.012, n: 32, jit: 0.026, sweep: 0.35, up: 0.012, spike: 0.7, tap: 0.8 }),
  wolf: S({ tip: tips([0, 1.638], [0.5, 1.632], [1.0, 1.59], [1.45, 1.555], [1.9, 1.5], [2.6, 1.42], [3.2, 1.41]), vol: 0.0083, top: 0.0107, flick: 0.016, n: 30, jit: 0.024, sweep: 0.2, hat: 1 }),
  shag: S({ tip: tips([0, 1.634], [0.5, 1.622], [1.0, 1.57], [1.5, 1.52], [2.2, 1.47], [3.2, 1.45]), vol: 0.0098, top: 0.0098, flick: 0.014, n: 30, jit: 0.026, sweep: 0.12, hat: 1 }),
  mop: S({ sex: 0, tip: tips([0, 1.628], [0.6, 1.624], [1.1, 1.6], [1.6, 1.578], [3.2, 1.54]), vol: 0.0118, top: 0.0127, curl: 0.012, flick: 0.008, n: 34, jit: 0.016 }),
  afro: S({ tip: tips([0, 1.668], [0.8, 1.655], [1.3, 1.6], [1.8, 1.565], [3.2, 1.54]), vol: 0.05, top: 0.06, curl: 0.02, n: 44, wid: 0.8, jit: 0.02, puff: 1 }),
  recede: S({ sex: 0, tip: tips([0, 1.72], [0.5, 1.712], [0.95, 1.668], [1.4, 1.62], [1.9, 1.59], [3.2, 1.562]), vol: 0.005, top: 0.0043, n: 10, hat: 1 }),
  sidepart: S({ sex: 0, tip: tips([0, 1.668], [0.5, 1.66], [1.0, 1.642], [1.4, 1.606], [1.9, 1.585], [3.2, 1.56]), vol: 0.0062, top: 0.0125, side: 0.5, up: 0.006, part: 0.95, sweep: 0.75, n: 26, jit: 0.012, hat: 1 }),
  bob: S({ sex: 1, tip: tips([0, 1.64], [0.62, 1.639], [0.78, 1.555], [1.2, 1.535], [2.0, 1.53], [3.2, 1.524]), vol: 0.0103, top: 0.0093, flick: -0.008, n: 22, jit: 0.004, wid: 1.25, hat: 1 }),
  hime: S({ sex: 1, tip: tips([0, 1.639], [0.6, 1.638], [0.75, 1.562], [1.05, 1.56], [1.25, 1.34], [2.0, 1.24], [3.2, 1.22]), vol: 0.0073, top: 0.0078, flick: 0, n: 24, jit: 0.004, wid: 1.2, hat: 1 }),
  long: S({ sex: 1, tip: tips([0, 1.636], [0.55, 1.632], [0.8, 1.5], [1.2, 1.32], [2.0, 1.24], [3.2, 1.22]), vol: 0.0083, top: 0.0088, flick: 0.006, n: 26, jit: 0.022, hat: 1 }),
  longpart: S({ tip: tips([0, 1.667], [0.46, 1.655], [0.68, 1.59], [0.84, 1.42], [1.2, 1.3], [2.0, 1.23], [3.2, 1.21]), vol: 0.0078, top: 0.0083, open: 0.3, sweep: 0.12, flick: 0.004, n: 26, jit: 0.02, hat: 1 }),
  layers: S({ sex: 1, tip: tips([0, 1.645], [0.4, 1.612], [0.8, 1.54], [1.3, 1.44], [2.0, 1.36], [3.2, 1.33]), vol: 0.0107, top: 0.0107, open: 0.12, sweep: 0.2, flick: 0.024, n: 32, jit: 0.036, hat: 1 }),
  waves: S({ sex: 1, tip: tips([0, 1.667], [0.42, 1.655], [0.65, 1.59], [0.82, 1.46], [1.2, 1.35], [2.0, 1.3], [3.2, 1.28]), vol: 0.0127, top: 0.0107, open: 0.26, curl: 0.016, flick: 0.01, n: 30, jit: 0.02 }),
  pixie: S({ sex: 1, tip: tips([0, 1.644], [0.5, 1.632], [0.95, 1.605], [1.35, 1.59], [1.9, 1.575], [3.2, 1.545]), vol: 0.0064, top: 0.0088, side: 0.55, flick: 0.007, sweep: 0.45, part: 0.4, n: 24, hat: 1 }),
  pony: S({ tip: tips([0, 1.655], [0.35, 1.646], [0.6, 1.64], [1.0, 1.632], [1.45, 1.612], [2.0, 1.6], [3.2, 1.6]), vol: 0.0044, top: 0.0058, n: 8, tie: [[0, 1.672, -0.115, 0.36]], locks: 1 }),
  twin: S({ sex: 1, tip: tips([0, 1.641], [0.6, 1.638], [0.9, 1.62], [1.45, 1.605], [2.0, 1.59], [3.2, 1.572]), vol: 0.0054, top: 0.0064, n: 8, tie: [[-0.085, 1.655, -0.05, 0.34], [0.085, 1.655, -0.05, 0.34]], locks: 1 }),
  buns: S({ sex: 1, tip: tips([0, 1.641], [0.6, 1.638], [0.75, 1.55], [0.95, 1.6], [1.45, 1.605], [2.0, 1.59], [3.2, 1.572]), vol: 0.0054, top: 0.0064, n: 6, bun: [[-0.062, 1.722, -0.035, 0.036], [0.062, 1.722, -0.035, 0.036]] }),
  bun: S({ sex: 1, tip: tips([0, 1.662], [0.5, 1.655], [1.0, 1.638], [1.45, 1.61], [2.0, 1.595], [3.2, 1.578]), vol: 0.0039, top: 0.0054, n: 6, open: 0.1, bun: [[0, 1.69, -0.118, 0.041]] }),
};
// the surface that hair lies on: the skull, and below the ears straight down onto the shoulders
const t0 = [];
function hull(sex, a, y, out) {
  const yy = Math.max(y, 1.618), p = headPoint(sex, a, yy, out, 0), k = y < yy ? 1 - 0.1 * sstep(1.618, 1.5, y) : 1;
  let x = p[0] * k, z = (p[2] + 0.012) * k - 0.012;
    if (y < 1.485) {
    // on the back, or down the front of the shoulders
    TORSO[sex](y, t0);
    const s = sstep(1.485, 1.42, y), back = Math.cos(a) < 0.35;
    if (back) { const zb = t0[4] - (t0[3] + 0.03) * Math.sqrt(Math.max(0.1, 1 - (x / (t0[1] + 0.05)) ** 2)); z = lerp(z, Math.min(z, zb), s); } else { const zf = t0[4] + (t0[2] + 0.03) * Math.sqrt(Math.max(0.1, 1 - (x / (t0[1] + 0.05)) ** 2)); z = lerp(z, Math.max(z, zf), s); }
  }
  return [x, y < yy ? y + (p[1] - yy) : p[1], z];
}
const partA = (o) => -o.part;
const HW = (y) => { const t = sstep(1.59, 1.36, y); return t > 0.001 ? [['head', 1 - t], ['hair', t]] : [['head', 1]]; };

const MID = 0.45, EDGE = 1.672;
export function buildHair(style, sex, q) {
  const o = HAIR[style], M = new Mesher(), topY = sex ? 1.732 : 1.737, sq = [], partX = o.part * 0.034, loose = o.jit >= 0.006 && !o.buzz;
  HEAD[sex](EDGE, sq);
  // how high the hair lies over the skull at a place
  const over = (x, z, off) => { const r = Math.pow(Math.abs(x) / (sq[2] + off), 2.12) + Math.pow(Math.abs(z - sq[1]) / ((z > sq[1] ? sq[3] : sq[4]) + off), 2.12); return EDGE + (topY + off - EDGE) * Math.pow(clamp01(1 - r), 0.47); };
  // strands start on a line from above the forehead to the crown (the parting), are combed over
  // the top and then fall. a: direction, t 0..1 along the strand (the first MID of it over the
  // top), tip: height of the end; returns the point, and in at.v how far along it is by length
  const at = (a, t, tip, off, sw) => {
    const below = EDGE - tip, long = below > 0.004, F = long ? 1 : clamp01(1 + below * 9), f = long ? Math.min(1, t / MID) : t * F, d = long ? Math.max(0, (t - MID) / (1 - MID)) : 0, len = 0.1 * F + (long ? below : 0), v = (0.1 * f + d * below) / len;
    at.v = v;
    const aa = a + sw * Math.sin(Math.min(1, v * 1.1) * Math.PI) * 0.5 + (o.curl ? o.curl * 9 * Math.sin(v * 15 + a * 7) * v : 0), O = off + (o.curl ? o.curl * 0.5 * Math.sin(v * 19 + a * 11) : 0);
    if (d > 0) return hull(sex, aa, lerp(EDGE, tip, d), O);
    const e = hull(sex, aa, EDGE, O), k = Math.pow(Math.sin(f * Math.PI / 2), 0.8), rz = lerp(0.03, -0.062, sstep(0.1, 2.7, Math.abs(a))), x = lerp(partX + Math.sin(a) * 0.0006, e[0], k), z = lerp(rz, e[2], k);
    return [x, Math.max(EDGE, over(x, z, O)), z];
  };
  const nrm = (p, u = 0, a = 0) => norm(add(norm(sub(p, [0, Math.min(p[1], 1.63), -0.012])), [u * Math.cos(a), lerp(0.1, 0.4, sstep(1.62, 1.74, p[1])), -u * Math.sin(a)]));
  const offs = (s, a, k = 1) => (lerp(o.top, o.vol, sstep(0.2, 0.55, s)) * lerp(1, o.tap, sstep(0.45, 1, s)) * (o.side ? lerp(1, o.side, sstep(0.7, 1.15, Math.abs(a)) * sstep(0.22, 0.45, s)) : 1) + 0.0015) * k;
  const gap = (a) => (o.open ? Math.exp(-((a / 0.16) ** 2)) * o.open : 0);
  const partOf = (y) => (y > 1.672 ? ZONE.trim : ZONE.extra);
  // the shell
  const nc = q ? 44 : 14, nr = q ? 20 : 6;
  M.grid(nr, nc, (i, j) => {
    const s = i / nr, a = -Math.PI + (j / nc) * TAU, tip = o.tip(a) + 0.35 * gap(a) * 0.1 + (loose ? 0.008 : 0), tuck = s > 0.85 ? (s - 0.85) / 0.15 : 0;
    const p = at(a, s, tip, offs(s, a) * (1 - 0.55 * tuck) * (loose ? lerp(1, 0.72, sstep(0, 0.4, s)) : 1), o.sweep * (a > partA(o) ? 1 : -1) * 0.5);
    return { p, uv: [0.01 + 0.48 * ((j / nc) * (nc > 20 ? 3 : 2) % 1.0001), 0.02 + (loose ? 0.96 : 0.78) * at.v], w: HW(p[1]), part: partOf(p[1]), ao: lerp(1, 0.55, tuck) * (loose ? 0.72 : 0.96), n: nrm(p) };
  }, { ref: [0, 1.6, 0] });
  // the locks: strands that belong together, each with its own length, bend and stand-off
  const N = q ? o.n * 2 : Math.round(o.n * 0.6), rs = q ? 12 : 4, cs = q ? 3 : 1;
  const lock = (a, seed, k = 1, sc = 1) => {
    const r1 = h(seed), r2 = h(seed + 0.37), r3 = h(seed + 0.71), r4 = h(seed + 0.93), tip0 = o.tip(a) - o.jit * (r1 * 1.3 - 0.35) * (q ? 1 : 0.8);
    const w = (TAU / N) * (q ? 1.3 : 1.15) * o.wid * sc * (0.6 + 0.8 * r2) * 0.5, sw = o.sweep * (a > partA(o) ? 1 : -1) * (0.6 + 0.6 * r3) + (r2 - 0.5) * (loose ? 0.4 : 0.05), bend = loose ? (r4 - 0.5) * 0.17 : 0;
    const col = Math.floor(r3 * 4) * 0.12;
    M.grid(rs, cs, (i, j) => {
      const s = lerp(0.03, 1, i / rs), u = j / cs - 0.5, sp = 1 - Math.pow(s, 2.6) * (loose ? 0.62 : 0.1), low = sstep(MID * 0.8, 1, s), on = sstep(0.02, 0.4, s);
      const lift = offs(s, a) * (1 + (0.4 * r4 - 0.2) * on) + 0.001 + (0.0035 * r1 + (0.25 - u * u) * (q ? 0.011 : 0.007)) * on + o.flick * low * low * (0.6 + 0.8 * r2) * k + (o.spike ? 0.022 * o.spike * r3 * Math.sin(s * Math.PI * 0.8) : 0);
      const p = at(a + u * 2 * w * sp * (s < 0.3 ? 1.25 : 1) + bend * Math.sin(low * 3.4 + r1 * 2) * low, s, tip0, lift, sw), v = at.v;
      if (o.up) { const f = Math.exp(-((a / 0.9) ** 2)) * Math.pow(s, 1.6) * o.up * (0.6 + 0.7 * r1); p[1] += f; p[2] += f * 0.35; } if (o.spike) { const f = Math.pow(s, 1.8) * 0.04 * r1 * sstep(1.62, 1.68, p[1]); p[1] += f; }
      return { p, uv: [0.505 + col + 0.115 * (j / cs), 0.02 + 0.96 * v], w: HW(p[1]), part: partOf(p[1]), ao: 0.78 + 0.22 * r2, n: nrm(p, u * 0.8, a) };
    }, { ref: [0, 1.6, 0] });
  };
  for (let i = 0; i < N; i++) lock(-Math.PI + ((i + 0.6 * h(i + 9)) / N) * TAU, i * 1.73 + style.length);
  // extra locks for the fringe
  if (o.n && !o.tie) for (let i = 0; i < (q ? 14 : 4); i++) lock(lerp(-0.66, 0.66, (i + 0.5) / (q ? 14 : 4)), 50 + i * 2.1, 0.5, 0.9);
  // tails and buns
  for (const [x, y, z, len] of o.tie || []) {
    const n = q ? 10 : 3, m = q ? 9 : 4, dir = norm([x * 1.2, 0.25, z * 1.3 - 0.02]);
    for (let k = 0; k < n; k++) { const an = (k / n) * TAU, r1 = h(k + 3), L = len * (0.82 + 0.25 * r1), P = []; for (let i = 0; i <= m; i++) { const s = i / m, e = 1 - Math.pow(1 - s, 2.2), fat = 0.012 + 0.03 * Math.sin(Math.min(1, s * 1.25) * Math.PI * 0.8); const c = add([x, y, z], add(scl(dir, 0.055 * e), [0, -L * Math.pow(s, 1.35), 0])); if (z < -0.08) c[2] = Math.min(c[2], y - L * s < 1.45 ? -0.15 : c[2]); P.push(add(c, [Math.cos(an) * fat, 0, Math.sin(an) * fat])); }
      const wd = q ? 0.018 : 0.032, ax = norm([-Math.sin(an), 0, Math.cos(an)]), out = [Math.cos(an), 0.1, Math.sin(an)];
      M.grid(m, 2, (i, j) => { const s = i / m, u = j / 2 - 0.5; return { p: add(P[i], add(scl(ax, u * 2 * wd * (1 - 0.4 * s * s)), scl(out, (0.25 - u * u) * 0.02))), uv: [0.505 + (k % 4) * 0.12 + 0.115 * (j / 2), 0.02 + 0.96 * s], w: [['head', 1 - sstep(0, 0.6, s) * 0.9], ['hair', sstep(0, 0.6, s) * 0.9]], part: ZONE.extra, ao: 0.9, n: norm(add(out, scl(ax, u))) }; }, { dir: out }); }
    // the band
    M.tube([0, 1].map((i) => ({ c: add([x, y, z], scl(dir, 0.004 + 0.018 * i)), rx: 0.0165, rz: 0.0165, w: [['head', 1]] })), q ? 12 : 6, { up: [0, 1, 0], uv: () => [0.495, 0.985] });
  }
  for (const [x, y, z, r] of o.bun || []) { const n = q ? 10 : 4, m = q ? 18 : 8; M.grid(n, m, (i, j) => { const ph = (i / n) * Math.PI, a = (j / m) * TAU, k = r * (1 + (q ? 0.05 * Math.sin(a * 5 + ph * 7) : 0)); const d = [Math.sin(ph) * Math.cos(a), Math.cos(ph), Math.sin(ph) * Math.sin(a)]; return { p: add([x, y, z], scl(d, k)), uv: [0.01 + 0.48 * (j / m), 0.1 + 0.6 * (i / n)], w: [['head', 1]], part: ZONE.trim }; }, { ref: [x, y, z] }); }
  const m = M.finish(sex);
  return { ...m, hide: 0, over: 0, lift: 0 };
}
void cross; void mix;
