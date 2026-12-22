// The surfaces that bodies and clothes are made of. A garment is described by numbers (hem,
// air round the body, cuffs ...); the skin uses the same surfaces without any air.
// Zones: which stretch of the body a point covers. A layer that covers a zone completely hides
// that zone of the layers under it, so nothing can poke through.
import { TORSO, TORSO_E, ARM, LEG, SHOULDER, TAU, clamp01, lerp, sstep, ringPt, torsoW, armW, legW, table } from './rig.js';
import { add, sub, scl, norm, mix, cross } from './mesh.js';

export const ZONE = { head: 0, neck: 1, yoke: 2, chest: 3, belly: 4, pelvis: 5, arm1: 6, arm2: 7, arm3: 8, arm4: 9, hand: 10, leg1: 11, leg2: 12, leg3: 13, leg4: 14, leg5: 15, foot: 16, extra: 17, trim: 18 };
export const ARM_CUT = [1.3, 1.1, 0.98, 0.845], LEG_CUT = [0.785, 0.62, 0.46, 0.27, 0.09], TOR_CUT = [1.365, 1.2, 1.02, 0.785];
const zoneOf = (cuts, z0) => (y) => { let k = 0; while (k < cuts.length - 1 && y < cuts[k] - 1e-6) k++; return z0 + k; };
export const armZone = zoneOf(ARM_CUT, ZONE.arm1), legZone = zoneOf(LEG_CUT, ZONE.leg1), torZone = zoneOf(TOR_CUT, ZONE.yoke);

// evenly spaced heights between two ends plus given extra rows, high to low, without near doubles
export function rows(y1, y0, n, extra = []) {
  const step = (y1 - y0) / n, R = [];
  for (let i = 0; i <= n; i++) R.push(y1 - step * i);
  for (const e of extra) if (e < y1 - 1e-4 && e > y0 + 1e-4) {
    let k = 0; for (let i = 1; i < R.length; i++) if (Math.abs(R[i] - e) < Math.abs(R[k] - e)) k = i;
    if (k > 0 && k < R.length - 1 && Math.abs(R[k] - e) < step * 0.5) R[k] = e; else R.push(e);
  }
  return [...new Set(R.map((y) => Math.round(y * 1e5) / 1e5))].sort((a, b) => b - a);
}

// smooth noise for folds
const h1 = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
// creases: ridges that wander, fork and fade instead of running round like hoops
export function crease(y, a, f, s) {
  const p = y * f + 2.6 * Math.sin(a + s) + 1.7 * Math.sin(2 * a + 1.3 * s + y * 11) + 1.1 * Math.sin(3 * a - y * 23 + s * 2);
  const k = 0.5 + 0.5 * Math.sin(1.7 * a + s * 3 + y * 17 + Math.sin(y * 31 + s));
  return (Math.pow(1 - Math.abs(Math.sin(p * 0.5)), 1.4) * 1.5 - 0.55) * (0.25 + 0.75 * k);
}
export function wob(x, y, s) { return Math.sin(x * 1.7 + s * 3.1 + 2.1 * Math.sin(y * 1.3 + s)) * 0.6 + Math.sin(x * 3.9 - y * 2.3 + s * 5.7) * 0.4; }

// ---------------------------------------------------------------- torso
// o: top (y at the back of the neck), drop (how much lower the front is), hem, hemDrop(a),
//    ease(y): air, min: least air, open: half angle left open at the front (a function of s 0..1),
//    uv(t, y): texture place, n / nc: rows and columns, fold(y, a): displacement, zone: fixed zone
export function torso(M, sex, o) {
  const T = TORSO[sex], q = [], nc = o.nc, R = rows(o.top, o.hem, o.n, o.keep || TOR_CUT);
  const lowest = o.hem, neck = 1.478;
  const rad = (y) => {
    T(Math.max(y, 0.86), q);
    let rx = q[1], rf = q[2], rb = q[3], cz = q[4];
    const e = o.ease(y);
    if (typeof e === 'number') { rx += e; rf += e; rb += e; } else { rx = Math.max(rx + e[1], e[0]); rf = Math.max(rf + e[1], e[2]); rb = Math.max(rb + e[1], e[3]); }
    return [rx, rf, rb, cz];
  };
  const nr = R.length - 1;
  return M.grid(nr, nc, (i, j) => {
    const s = i / nr, y0 = R[i], op = o.open ? o.open(y0) : 0;
    const a = op ? openA(j, nc, op) : -Math.PI + (j / nc) * TAU;
    // the neck opening dips at the front; the rows below it follow, less and less
    const cf = Math.max(0, Math.cos(a)), dip = (o.drop || 0) * cf * cf * sstep(o.top - 0.16, o.top, y0);
    let y = y0 - dip;
    if (o.hemDrop) y += o.hemDrop(a) * sstep(o.hem + 0.14, o.hem, y0);
    const [rx, rf, rb, cz] = rad(y0 > neck ? neck : y0 - dip * 0.7);
    const p = ringPt(0, y, cz, rx, rx, rf, rb, a, y0 > 1.44 ? lerp(TORSO_E, 2, sstep(1.44, 1.47, y0)) : TORSO_E);
    if (o.fold) { const f = o.fold(y, a); const l = Math.hypot(p[0], p[2] - cz) || 1; p[0] += (p[0] / l) * f; p[2] += ((p[2] - cz) / l) * f; }
    return { p, n: o.topN && !i ? norm([Math.sin(a) * 0.75, o.topN, Math.cos(a) * 0.75]) : null, uv: o.uv(a / TAU + 0.5, y, s), w: (o.w || skirtW)(p), part: o.zone ?? torZone(Math.min(y0, (R[i + 1] ?? y0) + 1e-5)), ao: 1 - 0.18 * sstep(0.09, 0.15, Math.abs(p[0])) * sstep(1.4, 1.32, y) * sstep(1.15, 1.28, y), lo: o.lo ? o.lo(y, p) : 0 };
  }, { refRow: (i) => [0, (R[i] + R[i + 1]) / 2, 0], skip: o.open ? (nc - 1) / 2 : -1 });
}
// columns of a ring that is open in front (an odd number of them): the middle one is the gap
export const openA = (j, nc, g) => (j <= (nc - 1) / 2 ? lerp(-Math.PI, -g, j / ((nc - 1) / 2)) : lerp(g, Math.PI, (j - (nc + 1) / 2) / ((nc - 1) / 2)));
// below the hips a coat, a long shirt or a skirt goes with both thighs
export function skirtW(p) {
  if (p[1] > 0.9) return torsoW(p);
  const t = sstep(0.93, 0.74, p[1]) * 0.92, r = clamp01(0.5 + p[0] / 0.26), k = r * r * (3 - 2 * r), sh = sstep(0.52, 0.25, p[1]) * 0.35 * t;
  return [['hips', 1 - t], ['thL', (t - sh) * (1 - k)], ['thR', (t - sh) * k], ['shL', sh * (1 - k)], ['shR', sh * k]];
}

// ---------------------------------------------------------------- arms
// o: top, end, ease(y), n, nc, uv(t, y), fold(y, a), cuff: { y, r }
export function arm(M, sex, sd, o) {
  const s = sd < 0 ? 'L' : 'R', T = ARM[sex], H = SHOULDER[sex], q = [], h = [], W = o.w ? o.w(s) : armW(s), nc = o.nc, full = o.top === undefined, top = full ? 1.262 : o.top;
  const R = (full ? [1.432, 1.416, 1.39, 1.355, 1.31] : []).concat(rows(top, o.end, o.n, (o.keep || []).concat(ARM_CUT))), nr = R.length - 1;
  const at = (y, a, e) => {
    const c = Math.cos(a), sn = Math.sin(a) * sd;       // sn: outwards
    T(y, q);
    const sq = 1 - 0.45 * sstep(1.12, 1.24, y), cx = 0.165 + q[3];
    const lo = [cx + (sn > 0 ? q[1] + e : q[1] + e * sq) * sn, y, -0.01 + q[4] + (q[2] + e) * c];
    if (!full || y < 1.2) return lo;
    H(y, h);
    // between the outer and the inner point of the shoulder ring, pushed out by the air
    const k = (sn + 1) / 2, ox = h[1], oy = h[2], ix = h[3], iy = h[4], dx = ox - ix, dy = oy - iy, l = Math.hypot(dx, dy), ei = lerp(Math.min(e, o.yoke ?? e) * 0.55, e, sstep(1.41, 1.3, y)) * sstep(1.438, 1.42, y);
    const ux = dx / l, uy = dy / l, r = l / 2 + ei * (sn > 0 ? 1 : 0.35);
    const up = [(ox + ix) / 2 + ux * r * sn, (oy + iy) / 2 + uy * r * sn, -0.01 + (h[5] + ei) * c];
    return mix(lo, up, sstep(1.2, 1.262, y));
  };
  return M.grid(nr, nc, (i, j) => {
    const y = R[i], a = -Math.PI + (j / nc) * TAU, f = o.fold ? o.fold(y, a) : 0, p = at(y, a, o.ease(y) + f);
    let w = W(p[1] > 1.3 && full ? Math.min(1.375, p[1]) : y);
    if (full && y > 1.3) {
      // the armhole stays with the body, the cap of the shoulder goes with girdle and arm
      const t = sstep(1.44, 1.33, y), up = clamp01((p[1] - 1.3) / 0.13);
      w = [['up' + s, t * 0.95 + 0.05], ['cl' + s, (1 - t) * 0.95 * (0.35 + 0.65 * up)], ['chest', (1 - t) * 0.95 * 0.65 * (1 - up)]];
    }
    return { p: [p[0] * sd, p[1], p[2]], uv: o.uv(j / nc, y), w, part: o.zone ?? armZone(Math.min(y, (R[i + 1] ?? y) + 1e-5)), ao: 1 - 0.35 * sstep(0.02, -0.03, p[0] - 0.165) * sstep(1.05, 1.27, y), lo: o.lo ? o.lo(y) : 0 };
  }, { refRow: (i) => (R[i] > 1.3 ? [sd * 0.15, (H(R[i], h), (h[2] + h[4]) / 2), -0.01] : [sd * 0.165, (R[i] + R[i + 1]) / 2, -0.01]) });
}

// ---------------------------------------------------------------- hips and legs in one piece
// Each half runs from the middle of the front round the outside to the middle of the back; below
// the crotch the same rows close round the leg. t = 0 front middle / inside of the leg, 0.25 front,
// 0.5 outside, 0.75 back.
// o: waist, crotch, hem, leg(y) -> { o, i, f, b, x } radii (x: shift outwards), hip(y): air, n, nc,
//    uv(sd, t, y), fold(sd, y, t), zone
export function legs(M, sex, o) {
  const T = TORSO[sex], L = LEG[sex], q = [], l = [], cr = o.crotch ?? 0.785, nc = o.nc;
  const up = rows(o.waist, cr, o.nUp ?? 5, [0.9]);
  const R = o.hem < cr - 0.01 ? up.concat(rows(cr, o.hem, o.n, (o.keep || []).concat(LEG_CUT)).slice(1)) : up, nr = R.length - 1;
  for (const sd of [-1, 1]) {
    const s = sd < 0 ? 'L' : 'R', W = legW(s);
    M.grid(nr, nc, (i, j) => {
      const y = R[i], t = j / nc;
      // the leg's own ring, starting inside
      const a = t * TAU, hp = o.hip ? o.hip(y) : 0;
      L(y, l);
      const g = o.leg ? o.leg(y, l) : { o: l[1], i: l[2], f: l[3], b: l[4], x: 0 };
      const c = -Math.cos(a), sn = Math.sin(a);       // c: outwards, sn: forwards
      const cx = 0.1 + (g.x || 0) + (y < 0.47 ? 0 : 0);
      let px = cx + (c > 0 ? g.o : g.i) * c, pz = l[5] + (sn > 0 ? g.f : g.b) * sn;
      if (y > cr - 1e-6) {
        T(Math.max(y, 0.86), q);
        const b = t * Math.PI, cb = Math.cos(b), sb = Math.sin(b), e = 2 / TORSO_E;
        const k = sstep(cr, 0.93, y), rf = lerp(0.0, q[2] + hp, Math.pow(sstep(cr - 0.004, 0.875, y), 0.55)), rb = lerp(0.0, q[3] + hp, Math.pow(sstep(cr - 0.004, 0.885, y), 0.5));
        const rx = lerp(cx + g.o, q[1] + hp, sstep(cr + 0.03, 0.96, y));
        const hx = rx * Math.pow(sb, e), hz = q[4] + (cb > 0 ? rf : rb) * Math.sign(cb) * Math.pow(Math.abs(cb), e);
        // near the crotch the front and back still have the fullness of the leg
        px = lerp(px, hx, k); pz = lerp(pz, hz, k);
        const edge = Math.min(t, 1 - t), w = Math.exp(-((edge / 0.13) ** 2));
        const ez = (t < 0.5 ? rf : -rb) + q[4];
        px = lerp(px, 0, edge < 1e-6 ? 1 : w * (1 - k)); pz = lerp(pz, ez, w * (1 - k));
      } else {
        const near = sstep(cr - 0.09, cr, y), edge = Math.min(t, 1 - t), w = Math.exp(-((edge / 0.13) ** 2)) * near;
        px = lerp(px, 0.0, w); pz = lerp(pz, l[5], w * 0.6);
        px = Math.max(px, 0.0015);
      }
      let p = [sd * px, y, pz];
      if (o.fold) { const f = o.fold(sd, y, t); const ux = px - cx, uz = pz - l[5], d = Math.hypot(ux, uz) || 1; if (y < cr) { p[0] += sd * (ux / d) * f; p[2] += (uz / d) * f; } else { const D = Math.hypot(px, pz) || 1; p[0] += sd * (px / D) * f; p[2] += (pz / D) * f; } }
      if (o.hemDrop && y < 0.35) p[1] += o.hemDrop(sd, t) * sstep(o.hem + 0.09, o.hem, y);
      // weights: towards the middle both legs pull alike
      let w = W(y);
      const m = clamp01(px / 0.075);
      if (m < 1 && y > cr - 0.09) {
        const oth = sd < 0 ? 'thR' : 'thL', me = 'th' + s, f = 0.5 * (1 - m) * sstep(cr - 0.09, cr - 0.02, y);
        w = w.flatMap(([n, v]) => (n === me ? [[me, v * (1 - f)], [oth, v * f]] : [[n, v]]));
      }
      return { p, uv: o.uv(sd, t, y), w, part: o.zone ?? (y > cr + 1e-6 ? ZONE.pelvis : legZone(Math.min(y, (R[i + 1] ?? y) + 1e-5))), ao: 1 - 0.32 * Math.exp(-((Math.min(t, 1 - t) / 0.12) ** 2)) * sstep(0.35, 0.75, y) * sstep(0.92, 0.82, y), lo: o.lo ? o.lo(y) : 0 };
    }, { refRow: (i) => [sd * 0.095, (R[i] + R[i + 1]) / 2, 0] });
  }
}

// ---------------------------------------------------------------- hands
export const FZ = [0.0225, 0.0045, -0.0135, -0.0305], FL = [0.067, 0.074, 0.069, 0.055], FR = [0.0088, 0.009, 0.0086, 0.0076];
// q 0: the three outer fingers in one piece; 1: every finger. uv(u, v): place inside the hand's tile.
export function hand(M, sex, sd, q, uv, grow = 0, less = false) {
  const s = sd < 0 ? 'L' : 'R', k = sex ? 0.9 : 1, X = sd * 0.165, H = 'hand' + s;
  const palm = [[0.868, 0.0205, 0.0265, 0], [0.852, 0.0185, 0.0275, 0], [0.836, 0.0172, 0.033, -0.001], [0.815, 0.0165, 0.0385, -0.003], [0.796, 0.0148, 0.0395, -0.004], [0.783, 0.0118, 0.0385, -0.004]];
  const PW = (y) => { const t = sstep(0.862, 0.846, y); return [['lo' + s, 1 - t], [H, t]]; };
  const cols = q ? 16 : 8, P = q ? palm : palm.filter((_, i) => i !== 1 && i !== 4);
  M.grid(P.length - 1, cols, (i, j) => {
    const [y, rx, rz, cz] = P[i], a = -Math.PI + (j / cols) * TAU;
    // the back of the hand is flatter than the palm side
    const out = Math.sin(a) * sd > 0 ? 0.88 : 1.08;
    return { p: ringPt(X, y, -0.01 + cz, rx * k * out + grow, rx * k * out + grow, rz * k + grow, rz * k + grow, a, 2.7), uv: uv(0.02 + 0.5 * (j / cols), 0.02 + ((0.868 - y) / 0.085) * 0.46), w: PW(y), part: ZONE.hand };
  }, { refRow: () => [X, 0.82, -0.012], cap1: { uv: uv(0.27, 0.5), smooth: !!q } });
  const fing = (z, rz, len, r, a1, a2, col) => {
    const y0 = 0.79, y1 = 0.786 - 0.033, y2 = 0.786 - len, hx = X - sd * 0.0055;
    const prof = less ? [[y0 + 0.004, 0.95, 0], [y0 - 0.012, 0.99, 0], [y1 + 0.007, 0.97, 0.002]] : q
      ? [[y0 + 0.004, 0.86, 0], [y0 - 0.012, 0.98, 0], [y1 + 0.006, 0.93, 0.0022], [y1, 1.0, 0.003], [y1 - 0.007, 0.92, 0.0036], [lerp(y1, y2, 0.6), 0.84, 0.0055], [y2 + 0.007, 0.7, 0.007], [y2 + 0.002, 0.42, 0.0078]]
      : [[y0 + 0.004, 0.95, 0], [y1, 0.97, 0.003], [y2 + 0.008, 0.72, 0.007]];
    const n = q ? 8 : 5;
    M.grid(prof.length - 1, n, (i, j) => {
      const [y, f, cv] = prof[i], a = -Math.PI + (j / n) * TAU;
      const t = sstep(y1 + 0.007, y1 - 0.007, y), t0 = sstep(0.793, 0.78, y);
      return { p: ringPt(hx - sd * cv, y, z, r * f * k + grow, r * f * k + grow, rz * f * k + grow, rz * f * k + grow, a, 2.2), uv: uv(0.02 + 0.115 * col + 0.1 * (j / n), 0.54 + 0.44 * clamp01((0.794 - y) / 0.085)), w: [[H, 1 - t0], [a1 + s, t0 * (1 - t)], [a2 + s, t0 * t]], part: ZONE.hand };
    }, { refRow: (i) => [hx, (prof[i][0] + prof[i + 1][0]) / 2, z], cap1: less ? null : { uv: uv(0.07 + 0.115 * col, 0.98), smooth: true, p: [hx - sd * 0.0078, y2, z] } });
  };
  const zk = (z) => -0.01 + (z + 0.004) * k;
  if (q) for (let f = 0; f < 4; f++) fing(zk(FZ[f]), FR[f] * 1.02, FL[f] * (sex ? 0.95 : 1), FR[f] * 0.95, f ? 'f1' : 'i1', f ? 'f2' : 'i2', f);
  else { fing(zk(FZ[0]), 0.0092, 0.066, 0.0088, 'i1', 'i2', 0); fing(zk(-0.0135), 0.0268, 0.07, 0.0088, 'f1', 'f2', 2); }
  // the thumb: from the root of the hand forwards and down
  const A = [X - sd * 0.003, 0.846, 0.008], B = [X - sd * 0.0085, 0.807, 0.031 * k], C = [X - sd * 0.015, 0.773, 0.0395 * k];
  const path = less ? [[A, 0.0135, 0], [mix(A, B, 0.5), 0.0125, 0.3], [mix(A, B, 0.92), 0.0112, 0.85]] : q ? [[A, 0.0135, 0], [mix(A, B, 0.5), 0.0125, 0.3], [B, 0.0108, 1], [mix(B, C, 0.5), 0.0098, 2], [mix(B, C, 0.9), 0.0078, 2]] : [[A, 0.013, 0], [B, 0.0108, 1], [mix(B, C, 0.85), 0.0085, 2]];
  const n = q ? 8 : 5;
  M.tube(path.map(([c, r, w]) => ({ c, rx: r * k + grow, rz: r * 0.92 * k + grow, w: w < 1 ? [[H, 1 - w], ['t1' + s, w]] : w === 1 ? [['t1' + s, 0.5], ['t2' + s, 0.5]] : [['t2' + s, 1]] })), n,
    { up: [0, 0, 1], uv: (u, v) => uv(0.56 + 0.12 * u, 0.54 + 0.44 * v), cap1: less ? null : { p: C, uv: uv(0.62, 0.98), smooth: true }, isl: 0 });
}

// ---------------------------------------------------------------- feet and shoes
// a shoe or a bare foot, pointing a little outwards. Half width and top line along the foot
// (z from the heel to the toe). o: W, TOP: [[z, value]], z0, z1, y0 (bottom of the upper),
// k: size, e: roundness, lift, uv(u, v)
export const footX = (sd, k = 1) => { const a = sd * 0.075, ca = Math.cos(a), sa = Math.sin(a); return (lx, y, lz) => [sd * 0.1 + (lx * ca + lz * sa) * k, y, (-lx * sa + lz * ca) * k]; };
export const footW = (s) => (z, y = 0) => { const t = sstep(0.095, 0.135, z), u = sstep(0.1, 0.17, y); return t > 0 ? [['ft' + s, 1 - t], ['to' + s, t]] : u > 0 ? [['ft' + s, 1 - u], ['sh' + s, u]] : [['ft' + s, 1]]; };
export function interp(K, x) {
  if (x <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (x <= K[i][0]) { const t = (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return lerp(K[i - 1][1], K[i][1], t); }
  return K[K.length - 1][1];
}
export function upper(M, sd, o) {
  const s = sd < 0 ? 'L' : 'R', X = footX(sd, o.k || 1), W = footW(s), n = o.n, nc = o.nc, e = o.e || 2.5;
  const Z = (i) => { const t = i / n; return lerp(o.z0, o.z1, 0.5 - 0.5 * Math.cos(Math.PI * lerp(0.06, 0.94, t))); };
  const z0 = Z(0), z1 = Z(n);
  return M.grid(n, nc, (i, j) => {
    const z = lerp(o.z0, o.z1, (Z(i) - z0) / (z1 - z0)), end = Math.min(1, Math.max(0.12, Math.sqrt(clamp01(Math.min((z - o.z0) / 0.02, (o.z1 - z) / 0.03)))));
    const w = Math.max(0.004, interp(o.W, z) * (i === 0 || i === n ? 0.55 : 1)), top = interp(o.TOP, z), bot = o.BOT ? interp(o.BOT, z) : o.y0;
    const yc = (bot + top) / 2, ry = Math.max(0.004, (top - bot) / 2) * (i === 0 || i === n ? 0.7 : 1);
    const th = (j / nc - 0.5) * TAU, sn = Math.sin(th), cs = Math.cos(th);
    const low = cs < 0 ? 5 : e;       // flat below
    const p = X(w * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / e), yc + ry * Math.sign(cs) * Math.pow(Math.abs(cs), 2 / low), z);
    return { p, uv: o.uv((z - o.z0) / (o.z1 - o.z0), sd > 0 ? j / nc : 1 - j / nc), w: W(z, p[1]), part: ZONE.foot, ao: lerp(0.8, 1, sstep(0, 0.05, p[1])) };
  }, { cap0: { uv: o.uv(0.01, 0.5), smooth: true, p: X(0, (interp(o.TOP, o.z0) + (o.BOT ? interp(o.BOT, o.z0) : o.y0)) / 2, o.z0 - 0.003) }, cap1: { uv: o.uv(0.99, 0.5), smooth: true, p: X(0, (interp(o.TOP, o.z1) + (o.BOT ? interp(o.BOT, o.z1) : o.y0)) / 2, o.z1 + 0.003) } });
}
// a sole: the outline (grown by g) from yb to yt; heel: { z, h } cuts an arch behind the ball
export function sole(M, sd, o) {
  const s = sd < 0 ? 'L' : 'R', X = footX(sd, o.k || 1), W = footW(s), N = o.n, pts = [];
  const zz = []; for (let k = 0; k <= N; k++) zz.push(lerp(o.z0, o.z1, 0.5 - 0.5 * Math.cos((Math.PI * k) / N)));
  pts.push([0, zz[0] - 0.002]);
  for (let k = 1; k < N; k++) pts.push([interp(o.W, zz[k]) + (o.g || 0.004), zz[k]]);
  pts.push([0, zz[N] + 0.004]);
  for (let k = N - 1; k >= 1; k--) pts.push([-interp(o.W, zz[k]) - (o.g || 0.004), zz[k]]);
  const np = pts.length, yt = typeof o.yt === 'function' ? o.yt : () => o.yt, yb = typeof o.yb === 'function' ? o.yb : () => o.yb || 0;
  const prof = o.prof || [[1, -0.004], [0.94, 0], [0.12, 0.001], [0, -0.003]];
  let len = 0; const U = [0]; for (let j = 1; j <= np; j++) { const a = pts[j - 1], b = pts[j % np]; len += Math.hypot(a[0] - b[0], a[1] - b[1]); U.push(len); }
  M.grid(prof.length - 1, np, (i, j) => {
    const [f, g] = prof[i], p = pts[j % np], l = Math.hypot(p[0], (p[1] - 0.06) * 0.35) || 1, z = p[1];
    const q = X(p[0] + (p[0] / l) * g, lerp(yb(z), yt(z), f), z + (((p[1] - 0.06) * 0.35) / l) * g);
    return { p: q, uv: o.uv(U[j] / len, 1 - f), w: W(z), part: ZONE.foot, ao: lerp(0.7, 1, f) };
  }, { cap1: { uv: o.uv(0.5, 0.97) }, cap0: o.top ? { uv: o.uv(0.5, 0.03) } : null });
}
export { add, sub, scl, norm, mix, cross, table };
