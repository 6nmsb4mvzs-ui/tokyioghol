// Hands: one skin from the wrist to the finger tips. The palm is two sheets (the back and the
// inside) that meet at the edges; at the knuckles they split into four fingers with webs between
// them, the thumb grows out of a hole in the sheets at the root of the hand. Everything is laid out
// in millimetres of one grown hand: o towards the back of the hand, d down from the wrist, w towards
// the thumb. The same measures place the paint, the rings and the bones.
import { cross, sub, dot, norm, add, scl } from './mesh.js';
import { TAU, clamp01, lerp, sstep, ARM, HAND as H } from './rig.js';
import { ZONE } from './surf.js';

const { abs, pow, exp, sin, cos, min, max, sign, PI, round } = Math;
const g = (x, m, s) => exp(-(((x - m) / s) ** 2));
const { C, HW, MCP, PIP, DIP, TIP, LEN, WID, TH } = H;
const WEB = [103, 105, 101, 91], WMAX = C[0] + HW[0], WMIN = C[3] - HW[3];
const WT = [(C[0] - HW[0] + C[1] + HW[1]) / 2, (C[1] - HW[1] + C[2] + HW[2]) / 2, (C[2] - HW[2] + C[3] + HW[3]) / 2];
const lin = (T) => (x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; };
const MC = lin([[-33, 68], [C[3], MCP[3]], [C[2], MCP[2]], [C[1], MCP[1]], [C[0], MCP[0]], [36, 81]]);
// the outline of the palm by the share of its length (1 = the knuckles): edges, height, roundness
const EDGE = lin([[-0.07, 26.5], [0.06, 27], [0.2, 29], [0.35, 31.5], [0.5, 33.5], [0.65, 35], [0.8, 36.2], [1, 36.8], [1.1, 36.2], [1.25, WMAX]]), EDGE2 = lin([[-0.07, -26.5], [0.06, -27.5], [0.2, -30], [0.35, -33], [0.5, -35.5], [0.65, -36.5], [0.8, -36.3], [1, -34.5], [1.1, -33.2], [1.25, WMIN]]);
const TOP = lin([[0, 19.5], [0.2, 16], [0.35, 13.8], [0.5, 12.8], [0.65, 12.2], [0.8, 11.8], [1, 11], [1.1, 9.6], [1.25, 8.2]]), BOT = lin([[0, 20], [0.2, 18], [0.35, 17], [0.5, 16.2], [0.65, 15.4], [0.8, 14.4], [1, 11.8], [1.1, 10.2], [1.25, 8.2]]);
const EXP = lin([[0, 2.05], [0.2, 2.25], [0.5, 2.5], [1, 2.5], [1.25, 2.3]]);
// the hand is a shallow bowl: the outer fingers sit deeper than the middle one
const bowl = (w, d) => -0.0026 * (w - 6) * (w - 6) * sstep(30, 85, d) - 1.2 * sstep(70, 100, d);
// a finger along its length: how wide, how high over and under its middle, how far it bends in
const FP = (f) => { const a = PIP[f], b = DIP[f], c = TIP[f], w = WEB[f]; return [[w, 1, 0.98, 1], [(w + a) / 2, 0.94, 0.91, 0.98], [a - 6, 0.97, 0.96, 0.93], [a, 1.02, 1.04, 0.9], [a + 6, 0.96, 0.93, 0.92], [(a + b) / 2, 0.91, 0.87, 0.95], [b - 4.5, 0.92, 0.89, 0.86], [b, 0.94, 0.9, 0.84], [b + 5, 0.9, 0.82, 0.9], [c - 9, 0.87, 0.72, 0.93], [c - 4, 0.74, 0.52, 0.82], [c - 1.2, 0.44, 0.2, 0.5]]; };
const PICK = [null, [2, 4, 7, 10], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]], ROWS = [null, [-0.05, 0.2, 0.5, 0.8, 1.02], [-0.05, 0.06, 0.2, 0.35, 0.5, 0.65, 0.8, 0.92, 1, 1.1]];
const FA = [0, 0.25, 0.5, 0.75, 1].map((t) => PI * t);
const se = (c, e) => pow(max(0, 1 - pow(min(1, abs(c)), e)), 1 / e);
const bendIn = (f, d) => -1 * sstep(PIP[f], DIP[f], d) - 1.6 * sstep(DIP[f], TIP[f], d);
// the names of a finger's three bones; the crowd has them too, they are folded back there
const FB = ['i', 'm', 'r', 'p'];

// ---------------------------------------------------------------- the place in the picture
// (left half the back, right half the inside; the thumb and the nails in a strip beside each)
export const HU = {
  hand: (side, w, d) => [side * 0.5 + 0.012 + 0.345 * ((37 - w) / 74), 0.012 + 0.976 * clamp01((d + 6) / 196)],
  thumb: (side, t, s) => [side * 0.5 + 0.378 + 0.11 * t, 0.2 + 0.79 * s],
  nail: (a, s) => [0.378 + 0.11 * a, 0.01 + 0.15 * s],
  dark: [0.93, 0.08],
};
// a place on a finger for rings: its middle and radii in metres (pattern), and its bone
export function fingerAt(sex, sd, f, d, core = false) {
  const kw = WID[sex], r = HW[f] * kw / 1000, up = d < PIP[f], c = [sd * 0.165 + sd * (bowl(C[f], d) + bendIn(f, d)) / 1000 * kw, 0.862 - d * LEN / 1000, -0.01 + C[f] * kw / 1000];
  const b = core ? (f ? 'f' : 'i') + (up ? 1 : 2) : FB[f] + (up ? 1 : d < DIP[f] ? 2 : 3);
  return { c, r, w: [[b + (sd < 0 ? 'L' : 'R'), 1]], tip: 0.862 - TIP[f] * LEN / 1000 };
}

// lv 2: the main characters, 1: people close by, 0: the crowd. grow: a glove that thick (metres);
// less: without finger tips; nail: how far the nails stand over (mm)
export function hand(M, sex, sd, lv, uv, grow = 0, less = false, nail = sex ? 2.5 : 0.4) {
  if (!lv) return far(M, sex, sd, uv, grow, less);
  const s = sd < 0 ? 'L' : 'R', kw = WID[sex], G = grow * 1000 / kw, HB = 'hand' + s, isl = ++M.nI, T0 = M.T.length;
  const W = (o, d, w) => [sd * 0.165 + sd * o * kw / 1000, 0.862 - d * LEN / 1000, -0.01 + w * kw / 1000], V = (p, u, w, ao = 1) => M.vert({ p: W(...p), uv: uv(u[0], u[1]), w, ao, part: ZONE.hand }, isl);
  const tri = (a, b, c) => M.T.push(a, b, c), quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  // the two sheets of the palm: 17 columns, four to each finger
  const cw = []; for (let f = 0; f < 4; f++) { const l = f ? WT[f - 1] : WMAX, r = f < 3 ? WT[f] : WMIN; cw.push([l, f], [C[f] + HW[f] * 0.707, f], [C[f], f], [C[f] - HW[f] * 0.707, f]); if (f === 3) cw.push([r, f]); }
  const armT = ARM[sex](0.866, []), R = ROWS[lv], nR = R.length;
  const palmPt = (side, i, t) => {
    const [wn, f] = cw[t], web = t % 4 === 0 && t && t < 16;
    if (i === nR) { // the last row: where the fingers begin
      const d = web ? min(WEB[f - 1], WEB[f]) + 1.5 : WEB[f], q = web || t % 16 === 0 ? 0 : t % 4 === 2 ? 1 : 0.707, p = FP(f)[0];
      return { p: [(side ? -1 : 1) * q * (HW[f] * p[side ? 3 : 2] + G) + bowl(wn, d), d, wn + (t === 0 ? G : t === 16 ? -G : 0)], f, web };
    }
    const k = R[i], d = k * lerp(80, MC(wn), sstep(0.2, 0.9, k)), n = ((wn - WMIN) / (WMAX - WMIN)) * 2 - 1, a = EDGE(k) + G, b = EDGE2(k) - G, w = (a + b) / 2 + (n * (a - b)) / 2, e = EXP(k);
    let o = se(n, e) * ((side ? BOT(k) : TOP(k)) + G);
    if (k < 0.1) { const t0 = sstep(0.1, -0.05, k), r = armT[1] * 1000 / kw * 0.985, z = armT[2] * 1000 / kw * 0.985; o = lerp(o, Math.sqrt(max(0, 1 - n * n)) * r + G, t0); const w2 = n * (z + G); if (t0 > 0) return { p: [(side ? -1 : 1) * o, d, lerp(w, w2, t0)], f, k }; }
    const o0 = o, rim = 1 - pow(abs(n), 8);
    if (!side) { // the knuckles, the dips between them, the sinews
      for (let q = 0; q < 4; q++) { o += 2.4 * g(w, C[q], 5.2) * g(d, MCP[q], 8); o += 0.7 * g(w, C[q] * lerp(0.35, 1, k), 2.4) * sstep(0.25, 0.6, k) * sstep(1, 0.85, k); if (q < 3) o -= 1.7 * g(w, WT[q], 4) * g(d, MCP[q] + 6, 11); }
    } else o += 5.5 * g(w, 17, 12) * g(d, 40, 20) + 3.8 * g(w, -25, 10) * g(d, 46, 22) - 3 * g(w, -3, 11) * g(d, 54, 18) + 1.6 * g(d, 90, 8);
    return { p: [(side ? -1 : 1) * max(0, o0 + (o - o0) * rim) + bowl(w, d), d, w], f, k };
  };
  const knuck = (t) => sstep(0.86, 1.14, t), wP = (q, t) => {
    if (q.k !== undefined) {
      const l = sstep(0.16, -0.05, q.k), a = knuck(q.k), H2 = [[HB, (1 - l) * (1 - a)], ['lo' + s, l * 0.7]];
      if (l > 0) H2[0][1] += l * 0.3;
      if (a > 0) { const x = t % 4; if (x === 0 && t && t < 16) H2.push([FB[q.f - 1] + 1 + s, a / 2], [FB[q.f] + 1 + s, a / 2]); else H2.push([FB[q.f] + 1 + s, a]); }
      return H2;
    }
    return q.web ? [[FB[q.f - 1] + 1 + s, 0.45], [FB[q.f] + 1 + s, 0.45], [HB, 0.1]] : [[FB[q.f] + 1 + s, 1]];
  };
  const S = [0, 1].map((side) => { const L = []; for (let i = 0; i <= nR; i++) { const row = []; for (let t = 0; t <= 16; t++) { const q = palmPt(side, i, t); row.push(V(q.p, HU.hand(side, cw[t][0], q.p[1]), wP(q, t), q.web ? 0.62 : side ? 0.94 : 1)); } L.push(row); } return L; });
  // the hole for the thumb: rows ia .. ib, one column on the back, three on the inside
  const ia = lv === 2 ? 2 : 1, ib = lv === 2 ? 6 : 3;
  for (let i = 0; i < nR; i++) for (let t = 0; t < 16; t++) {
    const hole = i >= ia && i < ib;
    if (!(hole && t < 1)) quad(S[0][i][t], S[0][i + 1][t], S[0][i + 1][t + 1], S[0][i][t + 1]);
    if (!(hole && t < 3)) quad(S[1][i][t + 1], S[1][i + 1][t + 1], S[1][i + 1][t], S[1][i][t]);
  }
  // ---- the fingers
  const flat = [];
  for (let f = 0; f < 4; f++) {
    const P = FP(f), use = less ? [1] : PICK[lv], rows = [0, 1].map((side) => { const r = S[side][nR].slice(f * 4, f * 4 + 5); return [r]; });
    const at = (r, c, side) => { const [d, wd, tp, bt] = r, h = HW[f]; return [(side ? -1 : 1) * pow(sin(FA[c]), 2 / 2.3) * (h * (side ? bt : tp) + G) + bowl(C[f], d) + bendIn(f, d), d, C[f] + sign(round(cos(FA[c]) * 9)) * pow(abs(cos(FA[c])), 2 / 2.3) * (h * wd + G)]; };
    const wt = (d) => { const a = sstep(PIP[f] - 7, PIP[f] + 7, d), b = sstep(DIP[f] - 5.5, DIP[f] + 5.5, d); return [[FB[f] + 1 + s, 1 - a], [FB[f] + 2 + s, a * (1 - b)], [FB[f] + 3 + s, b]]; };
    for (const i of use) for (const side of [0, 1]) { const r = P[i]; rows[side].push(FA.map((_, c) => { const l = f ? WT[f - 1] : WMAX, q = f < 3 ? WT[f] : WMIN, u = c === 0 ? l : c === 4 ? q : C[f] + HW[f] * 0.707 * (2 - c); return V(at(r, c, side), HU.hand(side, u, r[0]), wt(r[0]), c % 4 ? 1 : lerp(0.8, 1, sstep(WEB[f], WEB[f] + 20, r[0]))); })); }
    for (const side of [0, 1]) for (let i = 0; i + 1 < rows[side].length; i++) for (let c = 0; c < 4; c++) { const a = rows[side][i], b = rows[side][i + 1]; side ? quad(a[c + 1], b[c + 1], b[c], a[c]) : quad(a[c], b[c], b[c + 1], a[c + 1]); }
    if (less) continue;
    for (const side of [0, 1]) { const d = TIP[f] + G, o = bowl(C[f], d) + bendIn(f, d) - HW[f] * 0.12, v = V([o, d, C[f]], HU.hand(side, C[f], d), wt(d)), L = rows[side][rows[side].length - 1]; for (let c = 0; c < 4; c++) side ? tri(L[c + 1], v, L[c]) : tri(L[c], v, L[c + 1]); }
    if (!grow) { // the nail: a bent plate that lies on the finger and stands over its end
      const d0 = TIP[f] - 13.5, d1 = TIP[f] + nail - 0.6, hw = HW[f] * 0.8, top = lin([[DIP[f], HW[f] * 0.9], [TIP[f] - 9, HW[f] * 0.72], [TIP[f] - 4, HW[f] * 0.56], [TIP[f] + 8, HW[f] * 0.4]]);
      flat.push({ w: wt(d1), at: (u, v) => { const d = lerp(d0, d1, v), a = u * 1.02, n = lerp(1, nail > 4 ? 0.62 : 0.86, v * v), base = bowl(C[f], d) + bendIn(f, d); return [base + top(d) * (0.36 + 0.64 * cos(a)) + 0.75 * sin(PI * min(1, v * 1.4 + 0.12)) * (1 - 0.7 * u * u) + 0.15, d - 1.6 * u * u * (1 - v) * -1 + 1.4 * u * u * (v > 0.5 ? -1 : 0), C[f] + sin(a) * hw * 1.1 * n]; }, out: [1, 0, 0] });
    }
  }
  // ---- the thumb: from the rim of the hole into a tube
  const loop = []; for (let i = ia; i <= ib; i++) loop.push(S[0][i][1]); loop.push(S[0][ib][0]); for (let t = 1; t <= 3; t++) loop.push(S[1][ib][t]); for (let i = ib - 1; i >= ia; i--) loop.push(S[1][i][3]); loop.push(S[1][ia][2], S[1][ia][1], S[0][ia][0]);
  const n = loop.length, back = (i) => { const p = M.pos(i); return [(p[0] - sd * 0.165) * sd * 1000 / kw, (0.862 - p[1]) * 1000 / LEN, (p[2] + 0.01) * 1000 / kw]; }, B = loop.map(back), mid = scl(B.reduce(add), 1 / n);
  const seg = (k) => norm(sub(TH[k + 1], TH[k])), ax1 = seg(1), ax2 = seg(2), nd0 = [0.5, -0.1, 0.8];
  const frame = (a) => { const N = norm(sub(nd0, scl(a, dot(nd0, a)))); return [N, cross(a, N)]; };
  // angles of the rim round the thumb, evened out from there on
  const [N1, S1] = frame(ax1), raw = B.map((p) => { const q = sub(p, mid); return Math.atan2(dot(q, S1), dot(q, N1)); }), step = TAU / n;
  let dir = 0; for (let k = 0; k < n; k++) { let e = raw[(k + 1) % n] - raw[k]; e -= TAU * round(e / TAU); dir += e; } dir = dir > 0 ? 1 : -1;
  let sx = 0, sy = 0; for (let k = 0; k < n; k++) { sx += cos(raw[k] - dir * k * step); sy += sin(raw[k] - dir * k * step); }
  const k0 = round(-Math.atan2(sy, sx) / step * dir), ang = (k) => dir * (k - k0) * step;      // k0: the column in the middle of the nail
  const ring = (c, a, hw, top, bot) => { const [N, Sd] = frame(a); return Array.from({ length: n }, (_, k) => { const t = ang(k), x = sign(cos(t)) * pow(abs(cos(t)), 2 / 2.3), y = sign(sin(t)) * pow(abs(sin(t)), 2 / 2.3); return add(c, add(scl(N, x * ((x > 0 ? top : bot) + G)), scl(Sd, y * (hw + G)))); }); };
  const on = (k, t) => { const a = TH[k], b = TH[k + 1]; return [0, 1, 2].map((q) => lerp(a[q], b[q], t)); }, TL = [];
  const m1 = ring(on(1, 0), norm(add(ax1, seg(0))), 11.4, 10.4, 10.8), hN = norm([-0.45, 0.15, 0.85]);
  const loft = (t) => B.map((p, k) => { const q = m1[k], L = Math.hypot(...sub(q, p)), T0v = scl(norm(add(scl(norm(sub(mid, p)), 0.55), scl(hN, 0.75))), L * 0.95), T1v = scl(ax1, L * 0.95), t2 = t * t, t3 = t2 * t; return add(add(scl(p, 2 * t3 - 3 * t2 + 1), scl(T0v, t3 - 2 * t2 + t)), add(scl(q, -2 * t3 + 3 * t2), scl(T1v, t3 - t2))); });
  const t1 = 't1' + s, t2 = 't2' + s, t3 = 't3' + s;
  for (const t of lv === 2 ? [0.28, 0.6] : [0.45]) TL.push([loft(t), t * 0.3, [[HB, 0.6 * (1 - t) * (1 - t)], [t1, 1 - 0.6 * (1 - t) * (1 - t)]]]);
  TL.push([m1, 0.32, [[t1, 0.5], [t2, 0.5]]]);
  const add2 = (k, t, hw, tp, bt, sV, w) => TL.push([ring(on(k, t), k === 1 && t > 0.8 ? norm(add(ax1, ax2)) : k === 2 && t < 0.2 ? norm(add(ax1, ax2)) : k === 1 ? ax1 : ax2, hw, tp, bt), sV, w]);
  if (less) add2(1, 0.45, 9.6, 8.6, 9.4, 0.48, [[t2, 1]]);
  else {
    if (lv === 2) add2(1, 0.45, 9.6, 8.6, 9.4, 0.48, [[t2, 1]]);
    add2(1, 0.84, 10, 9, 8.8, 0.6, [[t2, 0.85], [t3, 0.15]]); if (lv === 2) add2(2, 0, 10.4, 9.4, 8.6, 0.66, [[t2, 0.5], [t3, 0.5]]); add2(2, 0.2, 10, 8.4, 9.4, 0.72, [[t2, 0.12], [t3, 0.88]]);
    if (lv === 2) add2(2, 0.6, 10, 7.2, 9.4, 0.84, [[t3, 1]]); add2(2, 0.84, 8.6, 5, 8, 0.92, [[t3, 1]]); if (lv === 2) add2(2, 0.955, 5.2, 2.2, 4.6, 0.97, [[t3, 1]]);
  }
  // two strips of the picture: round the nail and round the pad
  const q4 = n / 4, half = [0, 1].map((side) => TL.map(([P, v, w]) => Array.from({ length: n / 2 + 1 }, (_, c) => { const k = (((k0 - q4 + c + side * (n / 2)) % n) + n) % n; return V(P[k], HU.thumb(side, c / (n / 2), v), w, v < 0.2 ? 0.92 : 1); })));
  const rim = [0, 1].map((side) => Array.from({ length: n / 2 + 1 }, (_, c) => { const k = (((k0 - q4 + c + side * (n / 2)) % n) + n) % n; return V(B[k], HU.thumb(side, c / (n / 2), 0), M.weights(loop[k]), 0.92); }));
  for (const side of [0, 1]) { const L = [rim[side], ...half[side]]; for (let i = 0; i + 1 < L.length; i++) for (let c = 0; c < n / 2; c++) quad(L[i][c], L[i + 1][c], L[i + 1][c + 1], L[i][c + 1]); if (!less) { const v = V(add(on(2, 1 + G / 30), scl(frame(ax2)[0], -1.4)), HU.thumb(side, 0.5, 1), [[t3, 1]]), e = L[L.length - 1]; for (let c = 0; c < n / 2; c++) tri(e[c], v, e[c + 1]); } }
  // the sheets were made for one side of the body: turn them for the other
  let vol = 0; const O = W(0, 90, 0); for (let t = T0; t < M.T.length; t += 3) { const a = sub(M.pos(M.T[t]), O), b = sub(M.pos(M.T[t + 1]), O), c = sub(M.pos(M.T[t + 2]), O); vol += dot(a, cross(b, c)); }
  if (vol < 0) for (let t = T0; t < M.T.length; t += 3) { const x = M.T[t + 1]; M.T[t + 1] = M.T[t + 2]; M.T[t + 2] = x; }
  if (grow || less) return;
  { const [N, Sd] = frame(ax2), L = Math.hypot(...sub(TH[3], TH[2])), top = lin([[0.2, 8.4], [0.6, 7.2], [0.84, 5.4], [1.2, 4]]); flat.push({ w: [[t3, 1]], out: N, at: (u, v) => { const t = lerp(0.46, 1 + (nail - 0.8) / L, v), a = u * 1.02, k = lerp(1, nail > 4 ? 0.66 : 0.88, v * v); return add(on(2, t), add(scl(N, top(t) * (0.34 + 0.66 * cos(a)) + 0.75 * sin(PI * min(1, v * 1.4 + 0.12)) * (1 - 0.7 * u * u) + 0.15), scl(Sd, sin(a) * 9.6 * k))); } }); }
  for (const F of flat) {
    const nr = lv === 2 ? 4 : 1, nc = lv === 2 ? 6 : 2, dirW = [sd * F.out[0], -F.out[1], F.out[2]], f = (i, j) => ({ p: W(...F.at((j / nc) * 2 - 1, i / nr)), uv: uv(...HU.nail(j / nc, i / nr)), w: F.w, part: ZONE.hand });
    M.grid(nr, nc, f, { dir: dirW }); if (nail > 1.5 && lv === 2) M.grid(1, nc, (i, j) => { const q = F.at((j / nc) * 2 - 1, 0.7 + 0.3 * i); return { p: W(...sub(q, scl(F.out, 0.35))), uv: uv(...HU.nail(j / nc, 0.9)), w: F.w, part: ZONE.hand, ao: 0.6 }; }, { dir: scl(dirW, -1) });
  }
}

// far away: the palm, the index, the other three fingers in one, the thumb
function far(M, sex, sd, uv, grow, less) {
  const s = sd < 0 ? 'L' : 'R', kw = WID[sex], HB = 'hand' + s, W = (o, d, w) => [sd * 0.165 + sd * o * kw / 1000, 0.862 - d * LEN / 1000, -0.01 + w * kw / 1000], G = grow * 1000 / kw, isl = ++M.nI;
  const U = (a, w, d) => { const q = HU.hand(sin(a) * 1 > 0 ? 0 : 1, w, d); return uv(q[0], q[1]); };
  const tube = (rows, nc, isl2 = isl, cap = true) => M.grid(rows.length - 1, nc, (i, j) => { const [d, o, w, ho, hw, wt] = rows[i], a = -PI + (j / nc) * TAU, c = cos(a), x = sin(a); return { p: W(o + sign(x) * pow(abs(x), 0.85) * (ho + G), d, w + sign(c) * pow(abs(c), 0.85) * (hw + G)), uv: U(a, w + c * hw, d), w: wt, part: ZONE.hand }; }, { refRow: (i) => W((rows[i][1] + rows[i + 1][1]) / 2, (rows[i][0] + rows[i + 1][0]) / 2, (rows[i][2] + rows[i + 1][2]) / 2), isl: isl2, cap1: cap ? { smooth: true, uv: U(1, rows[rows.length - 1][2], rows[rows.length - 1][0] + 4), p: W(rows[rows.length - 1][1] - 1, rows[rows.length - 1][0] + 4, rows[rows.length - 1][2]) } : null });
  const lo = 'lo' + s;
  tube([[-5, 0, 0, 19, 25.5, [[lo, 0.75], [HB, 0.25]]], [24, -1, -1, 15.5, 30, [[HB, 1]]], [66, -2, 0, 12.8, 36, [[HB, 1]]], [96, -2, 2, 9, 34.5, [[HB, 0.5], ['i1' + s, 0.15], ['f1' + s, 0.35]]]], 8);
  const e = less ? 1 : 3, q = (r) => r.slice(0, e + 1);
  tube(q([[88, -2, C[0], 8.6, 8.6, [['i1' + s, 1]]], [PIP[0], -2.6, C[0], 8.2, 8.4, [['i1' + s, 0.5], ['i2' + s, 0.5]]], [DIP[0], -4, C[0], 7.4, 7.6, [['i2' + s, 1]]], [TIP[0] - 4, -5, C[0], 5, 5.6, [['i2' + s, 1]]]]), 5, ++M.nI, !less);
  tube(q([[84, -2, -8, 8.6, 25, [['f1' + s, 1]]], [PIP[2], -2.6, -7.5, 8.2, 24.4, [['f1' + s, 0.5], ['f2' + s, 0.5]]], [DIP[2] - 4, -4, -4, 7.4, 19, [['f2' + s, 1]]], [TIP[2] + 1, -5, 1, 4.6, 12, [['f2' + s, 1]]]]), 6, ++M.nI, !less);
  tube(q([[20, -7, 22, 12, 13, [[HB, 1]]], [TH[1][1], TH[1][0], TH[1][2], 10.6, 11, [['t1' + s, 0.5], ['t2' + s, 0.5]]], [TH[2][1], TH[2][0], TH[2][2], 9, 9.8, [['t2' + s, 1]]], [TH[3][1] - 5, TH[3][0], TH[3][2], 6, 7, [['t2' + s, 1]]]]), 5, ++M.nI, !less);
  void clamp01;
}
