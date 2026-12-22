// Hair: a close shell over the skull and loose locks over it, all combed from the crown. A style
// says how far the hair reaches at every angle round the head (0 front, 1.5 ears, PI back), how
// far it stands off, how it is parted and how the ends behave.
// Texture (hairTex in face.js): left half a closed sheet of strands, right half locks that end in
// loose tips; across = strand by strand, down = from the root to the tip.
import { Mesher, norm, sub, add, scl, cross, mix } from './mesh.js';
import { TAU, TORSO, clamp01, lerp, sstep, table } from './rig.js';
import { headPoint } from './body.js';
import { ZONE } from './surf.js';

const h = (n) => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); };
// how low the hair comes at an angle: rows [angle, height]
const tips = (...r) => { const f = table(r.map(([a, y]) => [-a, y])), o = []; return (a) => f(-Math.min(Math.PI, Math.abs(a)), o)[1]; };
const S = (o) => ({ part: 0, vol: 0.012, top: 0.012, flick: 0.004, n: 16, jit: 0.012, wid: 1, sweep: 0, sex: 2, curl: 0, ...o });
export const HAIR = {
  buzz: S({ sex: 0, tip: tips([0, 1.688], [0.7, 1.688], [1.05, 1.655], [1.45, 1.63], [1.8, 1.6], [3.2, 1.575]), vol: 0.0035, top: 0.0035, n: 0, buzz: 1, hat: 1 }),
  crop: S({ sex: 0, tip: tips([0, 1.668], [0.6, 1.668], [1.05, 1.648], [1.4, 1.612], [1.8, 1.592], [3.2, 1.562]), vol: 0.0086, top: 0.0144, side: 0.35, up: 0.034, flick: 0.008, n: 22, hat: 1 }),
  twoblock: S({ sex: 0, tip: tips([0, 1.643], [0.5, 1.64], [1.0, 1.622], [1.4, 1.602], [1.9, 1.585], [3.2, 1.558]), vol: 0.0108, top: 0.0151, side: 0.4, part: 0.5, sweep: 0.3, n: 22, hat: 1 }),
  curtain: S({ sex: 0, tip: tips([0, 1.668], [0.2, 1.65], [0.6, 1.612], [1.1, 1.596], [1.6, 1.576], [3.2, 1.535]), vol: 0.013, top: 0.0144, open: 0.22, sweep: 0.28, n: 24, flick: 0.01, hat: 1 }),
  spiky: S({ sex: 0, tip: tips([0, 1.648], [0.5, 1.642], [1.1, 1.61], [1.6, 1.585], [3.2, 1.528]), vol: 0.0144, top: 0.0245, flick: 0.02, n: 30, jit: 0.022, sweep: 0.35, up: 0.02, spike: 1 }),
  wolf: S({ tip: tips([0, 1.638], [0.5, 1.632], [1.0, 1.59], [1.45, 1.555], [1.9, 1.5], [2.6, 1.42], [3.2, 1.41]), vol: 0.0122, top: 0.0158, flick: 0.016, n: 30, jit: 0.024, sweep: 0.2, hat: 1 }),
  shag: S({ tip: tips([0, 1.634], [0.5, 1.622], [1.0, 1.57], [1.5, 1.52], [2.2, 1.47], [3.2, 1.45]), vol: 0.0144, top: 0.0144, flick: 0.014, n: 30, jit: 0.026, sweep: 0.12, hat: 1 }),
  mop: S({ sex: 0, tip: tips([0, 1.628], [0.6, 1.624], [1.1, 1.6], [1.6, 1.578], [3.2, 1.54]), vol: 0.0173, top: 0.0187, curl: 0.012, flick: 0.008, n: 34, jit: 0.016 }),
  afro: S({ tip: tips([0, 1.668], [0.8, 1.655], [1.3, 1.6], [1.8, 1.565], [3.2, 1.54]), vol: 0.05, top: 0.06, curl: 0.02, n: 44, wid: 0.8, jit: 0.02, puff: 1 }),
  recede: S({ sex: 0, tip: tips([0, 1.72], [0.5, 1.712], [0.95, 1.668], [1.4, 1.62], [1.9, 1.59], [3.2, 1.562]), vol: 0.005, top: 0.0043, n: 10, hat: 1 }),
  sidepart: S({ sex: 0, tip: tips([0, 1.67], [0.5, 1.662], [1.0, 1.642], [1.4, 1.606], [1.9, 1.585], [3.2, 1.56]), vol: 0.0079, top: 0.0151, side: 0.4, up: 0.018, part: 0.8, sweep: 0.6, n: 20, hat: 1 }),
  bob: S({ sex: 1, tip: tips([0, 1.64], [0.62, 1.639], [0.78, 1.555], [1.2, 1.535], [2.0, 1.53], [3.2, 1.524]), vol: 0.0151, top: 0.0137, flick: -0.008, n: 22, jit: 0.004, wid: 1.25, hat: 1 }),
  hime: S({ sex: 1, tip: tips([0, 1.639], [0.6, 1.638], [0.75, 1.562], [1.05, 1.56], [1.25, 1.34], [2.0, 1.24], [3.2, 1.22]), vol: 0.0108, top: 0.0115, flick: 0, n: 24, jit: 0.004, wid: 1.2, hat: 1 }),
  long: S({ sex: 1, tip: tips([0, 1.636], [0.55, 1.632], [0.8, 1.5], [1.2, 1.32], [2.0, 1.24], [3.2, 1.22]), vol: 0.0122, top: 0.013, flick: 0.006, n: 26, jit: 0.022, hat: 1 }),
  longpart: S({ tip: tips([0, 1.655], [0.3, 1.57], [0.6, 1.42], [1.2, 1.3], [2.0, 1.23], [3.2, 1.21]), vol: 0.0115, top: 0.0122, open: 0.3, sweep: 0.12, flick: 0.004, n: 26, jit: 0.02, hat: 1 }),
  layers: S({ sex: 1, tip: tips([0, 1.645], [0.4, 1.612], [0.8, 1.54], [1.3, 1.44], [2.0, 1.36], [3.2, 1.33]), vol: 0.0158, top: 0.0158, open: 0.12, sweep: 0.2, flick: 0.024, n: 32, jit: 0.036, hat: 1 }),
  waves: S({ sex: 1, tip: tips([0, 1.66], [0.3, 1.58], [0.6, 1.46], [1.2, 1.35], [2.0, 1.3], [3.2, 1.28]), vol: 0.0187, top: 0.0158, open: 0.26, curl: 0.016, flick: 0.01, n: 30, jit: 0.02 }),
  pixie: S({ sex: 1, tip: tips([0, 1.644], [0.5, 1.632], [0.95, 1.605], [1.35, 1.59], [1.9, 1.575], [3.2, 1.545]), vol: 0.0094, top: 0.013, side: 0.55, flick: 0.007, sweep: 0.45, part: 0.4, n: 24, hat: 1 }),
  pony: S({ tip: tips([0, 1.655], [0.35, 1.646], [0.6, 1.64], [1.0, 1.632], [1.45, 1.612], [2.0, 1.6], [3.2, 1.6]), vol: 0.0065, top: 0.0086, n: 8, tie: [[0, 1.672, -0.115, 0.36]], locks: 1 }),
  twin: S({ sex: 1, tip: tips([0, 1.641], [0.6, 1.638], [0.9, 1.62], [1.45, 1.605], [2.0, 1.59], [3.2, 1.572]), vol: 0.0079, top: 0.0094, n: 8, tie: [[-0.085, 1.655, -0.05, 0.34], [0.085, 1.655, -0.05, 0.34]], locks: 1 }),
  buns: S({ sex: 1, tip: tips([0, 1.641], [0.6, 1.638], [0.75, 1.55], [0.95, 1.6], [1.45, 1.605], [2.0, 1.59], [3.2, 1.572]), vol: 0.0079, top: 0.0094, n: 6, bun: [[-0.062, 1.722, -0.035, 0.036], [0.062, 1.722, -0.035, 0.036]] }),
  bun: S({ sex: 1, tip: tips([0, 1.662], [0.5, 1.655], [1.0, 1.638], [1.45, 1.61], [2.0, 1.595], [3.2, 1.578]), vol: 0.0058, top: 0.0079, n: 6, open: 0.1, bun: [[0, 1.69, -0.118, 0.041]] }),
};
// the surface that hair lies on: the skull, and below the ears straight down onto the shoulders
const t0 = [];
function hull(sex, a, y, out) {
  const yy = Math.max(y, 1.618), p = headPoint(sex, a, yy, out), k = y < yy ? 1 - 0.1 * sstep(1.618, 1.5, y) : 1;
  let x = p[0] * k, z = (p[2] + 0.012) * k - 0.012;
  if (Math.cos(a) > 0 && z > 0.088 + out) z = 0.088 + out * 0.8;     // (in front of the face, not round the nose)
  if (y < 1.485) {
    // on the back, or down the front of the shoulders
    TORSO[sex](y, t0);
    const s = sstep(1.485, 1.42, y), back = Math.cos(a) < 0.35;
    if (back) { const zb = t0[4] - (t0[3] + 0.03) * Math.sqrt(Math.max(0.1, 1 - (x / (t0[1] + 0.05)) ** 2)); z = lerp(z, Math.min(z, zb), s); } else { const zf = t0[4] + (t0[2] + 0.03) * Math.sqrt(Math.max(0.1, 1 - (x / (t0[1] + 0.05)) ** 2)); z = lerp(z, Math.max(z, zf), s); }
  }
  return [x, y < yy ? y + (p[1] - yy) : p[1], z];
}
const HW = (y) => { const t = sstep(1.59, 1.36, y); return t > 0.001 ? [['head', 1 - t], ['hair', t]] : [['head', 1]]; };

export function buildHair(style, sex, q) {
  const o = HAIR[style], M = new Mesher(), side = 1;
  const partA = o.part * side;
  // a strand from the crown: angle a, progress s (0 crown .. 1 tip), height of the tip, stand off
  const DOME = 0.3, EDGE = 1.674, topY = (sex ? 1.731 : 1.736), dq = [0.009 * Math.sin(partA) * 3, -0.014];
  const at = (a, s, tip, off, sw) => {
    const aa = a + sw * Math.sin(Math.min(1, s * 1.1) * Math.PI) * 0.5 + (o.curl ? o.curl * 9 * Math.sin(s * 15 + a * 7) * s : 0), wv = o.curl ? o.curl * 0.5 * Math.sin(s * 19 + a * 11) : 0;
    if (s >= DOME) return hull(sex, aa, lerp(EDGE, Math.min(EDGE - 0.002, tip), (s - DOME) / (1 - DOME)), off + wv);
    // over the top: a dome that closes at the crown
    const f = (s / DOME) * Math.PI / 2, p = hull(sex, aa, EDGE, off + wv), k = Math.pow(Math.sin(f), 0.86), y = EDGE + (topY + off - EDGE) * Math.pow(Math.cos(f), 0.9);
    return [lerp(dq[0], p[0], k), y, lerp(dq[1], p[2], k)];
  };
  // rows: as many over the dome as below it
  const rowS = (t) => (t < 0.5 ? DOME * t * 2 : DOME + (1 - DOME) * (t * 2 - 1));
  const nrm = (p, u = 0, a = 0) => norm(add(norm(sub(p, [0, Math.min(p[1], 1.62), -0.012])), [u * Math.cos(a), lerp(0.1, 0.55, sstep(1.6, 1.74, p[1])), -u * Math.sin(a)]));
  const offs = (s, a, k = 1) => (lerp(o.top, o.vol, sstep(0.16, 0.5, s)) * (o.side ? lerp(1, o.side, sstep(0.7, 1.15, Math.abs(a)) * sstep(0.22, 0.45, s)) : 1) + 0.0015) * k;
  const gap = (a) => (o.open ? Math.exp(-((a / 0.16) ** 2)) * o.open : 0);
  const partOf = (y) => (y > 1.672 ? ZONE.trim : ZONE.extra);
  // the shell
  const nc = q ? 44 : 14, nr = q ? 18 : 6, blunt = o.jit < 0.006 || o.buzz;
  M.grid(nr, nc, (i, j) => {
    const s = rowS(i / nr), a = -Math.PI + (j / nc) * TAU, tip = o.tip(a) + 0.35 * gap(a) * 0.1, tuck = s > 0.85 ? (s - 0.85) / 0.15 : 0;
    const p = at(a, s, tip, offs(s, a) * (1 - 0.55 * tuck), o.sweep * (a > -partA ? 1 : -1) * 0.5);
    return { p, uv: [0.01 + 0.48 * ((j / nc) * (nc > 20 ? 3 : 2) % 1.0001), 0.02 + (blunt ? 0.8 : 0.96) * s], w: HW(p[1]), part: partOf(p[1]), ao: lerp(1, 0.62, tuck) * lerp(0.9, 1, s), n: nrm(p) };
  }, { ref: [0, 1.6, 0] });
  // the locks
  const N = q ? o.n * 2 : Math.round(o.n * 0.6), rs = q ? 10 : 4, cs = q ? 3 : 1;
  const lock = (a, seed, k = 1, sc = 1) => {
    const r1 = h(seed), r2 = h(seed + 0.37), r3 = h(seed + 0.71), tip0 = o.tip(a) - o.jit * (r1 * 1.3 - 0.35) * (q ? 1 : 0.8);
    const w = (TAU / N) * (q ? 1.25 : 1.15) * o.wid * sc * (0.75 + 0.5 * r2) * 0.5, sw = o.sweep * (a > -partA ? 1 : -1) * (0.6 + 0.6 * r3) + (r2 - 0.5) * (o.jit > 0.006 ? 0.34 : 0.06);
    const col = Math.floor(r3 * 4) * 0.12;
    M.grid(rs, cs, (i, j) => {
      const s = lerp(0.05, 1, rowS(i / rs)), s0 = s, u = j / cs - 0.5, sp = 1 - Math.pow(s0, 3) * (o.jit > 0.006 ? 0.55 : 0.12);
      const lift = offs(s, a) + 0.0015 + 0.004 * r1 + (0.25 - u * u) * (q ? 0.013 : 0.008) + o.flick * Math.pow(s0, 2.4) * (0.6 + 0.8 * r2) * k + (o.spike ? 0.026 * r3 * Math.sin(s0 * Math.PI * 0.8) : 0);
      const p = at(a + u * 2 * w * sp * (s < 0.3 ? 1.5 : 1), s, tip0, lift, sw);
      if (o.up) { const f = Math.exp(-((a / 0.9) ** 2)) * Math.pow(s0, 1.6) * o.up * (0.6 + 0.7 * r1); p[1] += f; p[2] += f * 0.35; } if (o.spike) { const f = Math.pow(s0, 1.8) * 0.045 * r1 * sstep(1.62, 1.68, p[1]); p[1] += f; }
      return { p, uv: [0.505 + col + 0.115 * (j / cs), 0.02 + 0.96 * s0], w: HW(p[1]), part: partOf(p[1]), ao: 0.7 + 0.3 * r2, n: nrm(p, u * 0.9, a) };
    }, { ref: [0, 1.6, 0] });
  };
  for (let i = 0; i < N; i++) lock(-Math.PI + ((i + 0.5 * h(i + 9)) / N) * TAU, i * 1.73 + style.length);
  // extra locks for the fringe
  if (o.n && !o.tie) for (let i = 0; i < (q ? 12 : 4); i++) lock(lerp(-0.62, 0.62, (i + 0.5) / (q ? 12 : 4)), 50 + i * 2.1, 0.5, 1.1);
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
  const m = M.finish();
  return { ...m, hide: 0, over: 0, lift: 0 };
}
void cross; void mix;
