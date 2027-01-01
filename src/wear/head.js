// The head. Its surface is a real human head: the MakeHuman base mesh with its shapes and facial
// movements (CC0), cut down to what is needed here by tools/head/make.py (headdata.js). Everybody's
// head has the same points in the same order, so one picture layout and one list of triangles fit
// all: what makes somebody look like themselves is a list of numbers ("shape") that mixes the
// shapes. Only the half at +X is stored, the other one is its mirror image.
//
// Places on the picture are measured on one plain head ("ref"): X sideways from the middle and Y up
// from the height 1.6 m, in millimetres. The painter (face.js) uses the same places.
import DATA from './headdata.js';
import { bones } from './looks.js';
import { clamp01, lerp, sstep, table, ringPt } from './rig.js';

const { abs, sin, cos, exp, max, min, pow, sign, PI, atan2, hypot } = Math;
const g = (v, c, s) => exp(-(((v - c) / s) ** 2));
const bytes = (s) => { const b = atob(s), n = b.length, o = new Uint8Array(n); for (let i = 0; i < n; i++) o[i] = b.charCodeAt(i); return o; };
const bits = (s, n) => { const b = bytes(s), o = new Uint8Array(n); for (let i = 0; i < n; i++) o[i] = (b[i >> 3] >> (7 - (i & 7))) & 1; return o; };
const u16 = (s) => new Uint16Array(bytes(s).buffer);
let D = null;
// everything unpacked, once
function data() {
  if (D) return D;
  const N = DATA.nv + 2, blob = bytes(DATA.blob), i16 = new Int16Array(blob.buffer), i8 = new Int8Array(blob.buffer), ref = new Int16Array(bytes(DATA.ref).buffer), R = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i++) R[i] = ref[i] / 200;
  D = { N, nb: DATA.nb, nv: DATA.nv, i16, i8, ref: R, mid: bits(DATA.mid, DATA.nv), ear: bits(DATA.ear, DATA.nv), ao: bytes(DATA.ao), hw: bytes(DATA.hw), nw: bytes(DATA.nw), tri: DATA.tri.map(u16), kind: DATA.kind.map(bytes), lash: u16(DATA.lash), teethU: u16(DATA.teethU), teethL: u16(DATA.teethL), tongue: u16(DATA.tongue), lr: [16.6, 22.6] };
  // marks: the points that show where a feature is
  const find = (ok, v) => { let k = -1, b = -1e9; for (let i = 0; i < D.nb; i++) { const x = R[i * 3], y = R[i * 3 + 1], z = R[i * 3 + 2]; if (!ok(x, y, z)) continue; const s = v(x, y, z); if (s > b) { b = s; k = i; } } return k; };
  const m = (x) => x < 0.1; D.lips = [find((x, y, z) => m(x) && z > 81.4 && y > -48.8 && y < -47, (x, y) => -y) * 3 + 1, find((x, y, z) => m(x) && z > 81.4 && y > -51 && y < -49, (x, y) => y) * 3 + 1]; D.mark = { brow: find((x, y) => m(x) && y > 34 && y < 46, (x, y) => -abs(y - 40)), tip: find((x, y) => m(x) && y < 0 && y > -30, (x, y, z) => z), base: find((x, y, z) => m(x) && y < -22 && y > -34 && z > 70, (x, y, z) => -z - abs(y + 27) * 0.4), mouth: find((x, y, z) => m(x) && z > 80, (x, y) => -abs(y + 48.6)), chin: find((x, y) => m(x) && y < -66 && y > -84, (x, y, z) => z), wing: find((x, y, z) => y < -12 && y > -27 && z > 66 && x < 24, (x, y, z) => x + (z > 72 ? 2 : 0)), crown: find(m, (x, y) => y) };
  // the edges along which the lips meet, from the middle to the corner: [upper, lower]
  { const E = new Map(), nb = new Map(), T = D.tri[2], K = D.kind[2]; for (let t = 0; t < K.length; t++) for (let k = 0; k < 3; k++) { const a = T[t * 3 + k], b = T[t * 3 + (k + 1) % 3], id = min(a, b) * 65536 + max(a, b); E.set(id, (E.get(id) || 0) + (K[t] === 2 ? 16 : K[t] ? 256 : 1)); }
    for (const [id, k] of E) if (k === 17) { const a = Math.floor(id / 65536), b = id % 65536; for (const [p, q] of [[a, b], [b, a]]) { if (!nb.has(p)) nb.set(p, []); nb.get(p).push(q); } }
    const W = [(D.lips[0] - 1) / 3], end = (D.lips[1] - 1) / 3; for (let n = 0; n < 60 && W[W.length - 1] !== end; n++) { const q = (nb.get(W[W.length - 1]) || []).find((v) => !W.includes(v)); if (q === undefined) break; W.push(q); }
    let c = 0; W.forEach((v, i) => { if (R[v * 3] > R[W[c] * 3]) c = i; }); const by = (L) => L.sort((a, b) => R[a * 3] - R[b * 3]); D.seam = [by(W.slice(0, c + 1)), by(W.slice(c))]; const J = new Float32Array(N * 3); mixIn(J, 'xas:jaw', 1); D.jy = Float32Array.from({ length: N }, (_, i) => -J[i * 3 + 1]);
    // the tongue goes down with the lower teeth, less towards the throat
    D.tng = [...new Set(D.tongue)]; D.tup = [...new Set(D.teethU)];
    // what lies inside the cheeks: only the bag of the mouth, and the lower teeth
    { const out = new Set(), bag = new Set(D.teethL); for (let t = 0; t < K.length; t++) for (let k = 0; k < 3; k++) (K[t] === 2 ? bag : out).add(T[t * 3 + k]); D.bag = [...bag].filter((i) => !out.has(i) && R[i * 3] > 14); const tl = new Set(D.teethL); D.lining = [...bag].filter((i) => !out.has(i) && !tl.has(i)); }
    D.lipV = []; for (let i = 0; i < D.nb; i++) if (R[i * 3] < 27 && abs(R[i * 3 + 1] + 49) < 12 && R[i * 3 + 2] > 52) D.lipV.push(i); }
  return D;
}
// lips that touch along their whole length: what is open between them closes from both sides
function zip(P, Q = P, over = 0.12) {
  const R = D.ref, at = (L, A, m, x) => { let i = 0; while (i < L.length - 2 && R[L[i + 1] * 3] < x) i++; const a = L[i], b = L[i + 1], t = clamp01((x - R[a * 3]) / max(0.01, R[b * 3] - R[a * 3])); return lerp(A[a * m + (m > 1 ? 1 : 0)], A[b * m + (m > 1 ? 1 : 0)], t); }, [U, L] = D.seam;
  const M = D.lipV.map((i) => { const x = R[i * 3], gap = max(-1.5, min(6, at(U, P, 3, x) - at(L, P, 3, x) + over)); const ju = at(U, D.jy, 1, x), jl = at(L, D.jy, 1, x), w = clamp01((D.jy[i] - ju) / max(3, jl - ju)); return gap * (w - 0.5) * exp(-(((R[i * 3 + 1] + 49) / 5.5) ** 2)) * sstep(23, 20.5, x); });
  D.lipV.forEach((i, n) => { Q[i * 3 + 1] += M[n]; });
}
// adds k times a stored shape to a list of points (mm); flip: only the way outwards turned round
function mixIn(P, name, k) {
  const e = DATA.info[name]; if (!e || !k) return;
  const { i8, i16 } = D, wide = e[1] === 5e-6, A = wide ? i16 : i8, q = e[1] * 1000 * k, L = e[2]; let o = wide ? e[0] >> 1 : e[0];
  for (let r = 0; r < L.length; r += 2) for (let i = L[r] * 3, n = i + L[r + 1] * 3; i < n; i++) P[i] += A[o++] * q;
}

// ---------------------------------------------------------------- one person's head
// The shapes come from looks.js: how much Asian, European, African (as, ca, af), old, child, fem
// (0 .. 1, else the sex); everything else is the name of a stored shape, about -1 .. 1
const MIX = { rest: 1, calm: 1, as: 1, ca: 1, af: 1, old: 1, child: 1, fem: 1 };
const PLAIN = [{ sex: 0 }, { sex: 1 }], MADE = new WeakMap();
// nobody is the same on both sides
const LOPSIDED = ['browY', 'eyeH2', 'mouthA', 'eyeOut', 'cheekVol', 'foldY', 'browA', 'earS', 'cheekBone', 'eyeH1'];
const rnd = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const NECK = [1, 0.85];
// the rings the neck ends in, down into the top of the trunk (TORSO in rig.js), for a man:
// y, half width, front, back, middle
const RINGS = table([[1.565, 0.051, 0.05, 0.056, -0.004], [1.54, 0.0505, 0.05, 0.056, -0.004], [1.51, 0.051, 0.051, 0.056, -0.006], [1.49, 0.052, 0.052, 0.0575, -0.0085], [1.478, 0.0528, 0.0535, 0.0588, -0.009], [1.467, 0.0545, 0.0594, 0.06, -0.0105], [1.455, 0.055, 0.0632, 0.06, -0.0125], [1.44, 0.055, 0.0632, 0.06, -0.0125]]), rq = [];
// how much of the ring there is at a height (z: at the back it begins higher up)
const low = (y, z) => { const b = sstep(5, -45, z); return sstep(lerp(-88, -30, b), lerp(-124, -112, b), y); };
// Seen from the side the middle of a face stands before the line from the brow to the chin, most of all
// where the nose meets the upper lip. The stored heads fall back there. How much of what is missing goes
// to a height (y, part of it, how far it reaches to the side):
const MIDZ = table([[-82, 0, 24], [-72, 0.1, 24], [-62, 0.26, 23], [-54, 0.4, 22], [-46, 0.54, 21.5], [-38, 0.76, 21.5], [-30, 1, 22], [-24, 0.78, 24], [-15, 0.38, 26], [-6, 0.36, 21], [2, 0.42, 17], [10, 0.4, 12.5], [20, 0.29, 10], [30, 0.1, 10], [42, 0, 10]].reverse()), mz = [];
function midface(P, want) {
  const R = D.ref, at = (i) => [P[i * 3 + 1], P[i * 3 + 2]], a = at(D.mark.brow), b = at(D.mark.chin), c = at(D.mark.base), k = max(0, min(13, want - (c[1] - lerp(a[1], b[1], (a[0] - c[0]) / (a[0] - b[0])))));
  for (let i = 0; i < D.nv * 3; i += 3) { const y = R[i + 1], z = R[i + 2]; if (z < 30 || y > 42 || y < -82) continue; MIDZ(y, mz); P[i + 2] += k * mz[1] * g(R[i], 0, mz[2]) * sstep(30, 58, z); }
  // the inside of the cheeks keeps off the skin
  for (const i of D.lining) if (R[i * 3 + 2] > 55) { P[i * 3 + 2] -= 0.35 + k * 0.1; P[i * 3] -= 0.4 * sstep(8, 20, R[i * 3]); }
}
// The stored faces have a groove round the lower half of the eye, which gets deeper with large eyes: the
// skin between the lid and the cheek is drawn smooth. Tired and old faces keep some of it
// The skin between the brows steps back to the bridge of the nose where the brows sit low: a slope there, no edge
let UNDER = null, ROOT = null;
function under(P, S) {
  if (!UNDER) {
    const R = D.ref, T = D.tri[2], K = D.kind[2], no = new Set(), N = new Map(), W = [], G = [];
    for (let t = 0; t < K.length; t++) { const v = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]]; if (K[t]) { v.forEach((i) => no.add(i)); continue; } for (let k = 0; k < 3; k++) { const i = v[k], y = R[i * 3 + 1], x = R[i * 3]; if (R[i * 3 + 2] < 20 || x > 66 || y > 58 || y < -14) continue; if (!N.has(i)) N.set(i, new Set()); N.get(i).add(v[(k + 1) % 3]).add(v[(k + 2) % 3]); } }
    for (const [i, L] of N) { if (no.has(i)) continue; const x = R[i * 3] - 30.3, y = R[i * 3 + 1] - 19, e = hypot(x / 13.5, y / 6.5), w = sstep(1.02, 1.5, e) * sstep(3.6, 2, hypot(x / 13.5, y / 11)) * sstep(9, 1, y) * sstep(-19, -12, x); if (w > 0.01 && R[i * 3] >= 8 && R[i * 3 + 1] <= 32) W.push([i, w, [...L]]);
      const g = sstep(1, 0.45, hypot(R[i * 3] / 19, (R[i * 3 + 1] - 35) / 17)); if (g > 0.01) G.push([i, g, [...L], R[i * 3] < 0.1]); }
    UNDER = W; ROOT = G;
  }
  const ease = (Z, q, times) => {
    const o = new Float32Array(Z.length * 3);
    for (let n = 0; n < times; n++) { Z.forEach(([i, w, L, mid], j) => { for (let k = 0; k < 3; k++) { let m = 0; for (const l of L) m += P[l * 3 + k]; o[j * 3 + k] = P[i * 3 + k] + (mid && !k ? 0 : (m / L.length - P[i * 3 + k]) * w * q); } }); Z.forEach(([i], j) => { for (let k = 0; k < 3; k++) P[i * 3 + k] = o[j * 3 + k]; }); }
  };
  ease(UNDER, 0.6 * (1 - 0.6 * min(1, S.old || 0)), 7); ease(ROOT, 0.6 * (1 - 0.3 * min(1, S.old || 0)), 12);
}
export function headOf(f) {
  let H = MADE.get(f); if (H) return H;
  data();
  const S = bones(f), sum = (S.as || 0) + (S.ca || 0) + (S.af || 0), as = sum ? (S.as || 0) / sum : 0.6, ca = sum ? (S.ca || 0) / sum : 0.4, af = sum ? (S.af || 0) / sum : 0, W = f.sex ? 1 : 0, fem = S.fem ?? W, old = S.old || 0, seed = (f.seed || 0) + 1;
  const side = (s) => {
    const P = new Float32Array(D.N * 3); mixIn(P, 'm0', 1); mixIn(P, 'm1', fem);
    for (const [q, k] of [[0, 1 - fem], [1, fem]]) if (k) { for (const [r, v] of [['as', as], ['ca', ca], ['af', af]]) mixIn(P, r + q, v * k); mixIn(P, 'oldas' + q, old * k * as); mixIn(P, 'oldca' + q, old * k * (ca + af)); mixIn(P, 'child' + q, (S.child || 0) * k); }
    for (const n in S) if (!MIX[n]) mixIn(P, n, S[n]);
    if (f.seed && s) LOPSIDED.forEach((n, i) => mixIn(P, n, (rnd(seed * 3.7 + i * 11) - 0.5) * 0.2 * s));
    midface(P, (W ? 4.2 : 4.6) * (f.child ? 0.8 : 1));
    return P;
  };
  const A = side(1), B = side(-1), R = D.ref, J = new Float32Array(D.N * 3); mixIn(J, 'xas:jaw', 1);
  // the lips meet: the lower jaw goes up by what is open in the middle, the lids rest a little
  { const [u, l] = D.lips, k = max(-0.02, min(0.12, (A[u] - A[l] + 0.35) / max(1, -J[l]))); for (const P of [A, B]) { for (let i = 0; i < P.length; i++) P[i] -= J[i] * k; mixIn(P, 'xas:closure', S.rest ?? 0.1); mixIn(P, 'xas:slit', 0.06); mixIn(P, 'xas:puller', S.calm ?? 0.03); zip(P); } }
  const sx = f.seed ? (rnd(seed * 5.1) - 0.5) * 1.5 : 0, mx = f.seed ? (rnd(seed * 8.3) - 0.5) * 1.6 : 0;
  for (let i = 0; i < D.nb; i++) {
    const a = i * 3, y = R[a + 1];
    // the middle belongs to both halves
    if (D.mid[i]) { A[a] = B[a] = 0; for (let k = 1; k < 3; k++) A[a + k] = B[a + k] = (A[a + k] + B[a + k]) / 2; }
    // a nose and a mouth that sit a little to one side
    if (R[a + 2] > 50) { const d = sx * g(R[a], 0, 13) * g(y, -14, 16) + mx * g(R[a], 0, 24) * g(y, -52, 14); A[a] += d; B[a] -= d; }
    // the neck runs into the ring on the trunk
    const w = low(y, R[a + 2]);
    if (w > 0) { const Y = y / 1000 + 1.6, an = atan2(R[a], R[a + 2] + 6); RINGS(Y, rq); const k = NECK[W], p = ringPt(0, Y, rq[4], rq[1] * k, rq[1] * k, rq[2] * k, rq[3] * k, an); for (const P of [A, B]) { P[a] = lerp(P[a], p[0] * 1000, w); P[a + 1] = lerp(P[a + 1], y, w); P[a + 2] = lerp(P[a + 2], p[2] * 1000, w); } }
  }
  // the edge of the upper teeth shows as soon as the lips part, the tongue lies low behind the lower ones
  for (const P of [A, B]) { for (const i of D.tup) P[i * 3 + 1] -= 3; for (const i of D.tng) { P[i * 3 + 1] -= 2 + (D.ref[i * 3 + 1] + 63) * 0.36; P[i * 3 + 2] -= 2; } }
  const ball = [A, B].map((P) => { const c = D.nv * 3, C = [P[c], P[c + 1], P[c + 2]], d = [P[c + 3] - C[0], P[c + 4] - C[1], P[c + 5] - C[2]], r = hypot(...d); return { C, r, d: d.map((v) => v / r) }; });
  H = { f, A, B, ball, W, as, tab: null, soft: null, C: cranium(A, B, f, W, seed) };
  under(A, S); under(B, S);
  // the gaze rests on the lower lid: it touches the coloured part and shows no white under it
  { const l = lidRims()[1] * 3 + 1; [A, B].forEach((P, i) => { const b = ball[i], at0 = Math.asin(b.d[1]), low = Math.asin(max(-0.9, min(0.9, (P[l] - b.C[1]) / b.r))), a = min(at0, low + 5.5 / b.r), q = Math.cos(a) / Math.cos(at0); if (a < at0) b.d = [b.d[0] * q, Math.sin(a), b.d[2] * q]; }); }
  H.tab = radii(A); MADE.set(f, H); return H;
}

// ---------------------------------------------------------------- the skull
// Above the brows and the ears the stored heads have few corners, a flat crown and a straight slope
// behind it. There the head becomes a dome: the outline it has at the height of the forehead (YD) gets
// narrower upwards the way a skull does, steep in front, full over the ears, round behind, with its
// highest place behind the ears. f.skull: { long, wide, high, back, apex }, each about -1 .. 1; without
// it everybody gets a little of each
const YD = 50, NP = 48;
function cranium(A, B, f, W, seed) {
  const o = f.skull || {}, v = (k, i) => o[k] ?? (f.seed ? (rnd(seed * 2.9 + i * 17) - 0.5) * 1.5 : 0), kid = f.child ? 1 : 0, len = (W ? 0.985 : 0.955) + 0.03 * v('long', 1), wide = (W ? 0.012 : 0.008) + 0.022 * v('wide', 2), high = 1.6 * v('high', 3), full = v('back', 4), zA = -27 - 7 * v('apex', 5) + 3 * kid;
  let top = 0; for (const P of [A, B]) for (let i = 0; i < D.nb; i++) { const a = i * 3, y = P[a + 1], z = P[a + 2]; top = max(top, y); if (y < -70) continue;
    // the length behind, the back of the head above the neck, the width over the ears
    if (z < ZC) P[a + 2] = ZC + (z - ZC) * (1 - (1 - len) * sstep(-62, -18, y)) - (1.5 + 2.2 * full) * g(y, 24, 26) * sstep(ZC - 30, ZC - 80, z) + 1.6 * g(y, -32, 15) * sstep(ZC - 30, ZC - 70, z);
    if (y > 43) P[a] *= 1 + wide * sstep(43, 74, y) * sstep(45, 5, z); }
  // (the eyes sit half way between chin and crown; the stored crown is a good deal higher)
  top += high - (f.child ? 3 : 7.5); const T = radii(A), r0 = Float32Array.from({ length: NP + 1 }, (_, i) => { let n = 0; for (const y of [YD - 2, YD + 3, YD + 8]) n += radius(T, (i / NP) * PI, y) / 3; return n; }); for (let n = 0; n < 2; n++) { const q = r0.slice(); for (let i = 0; i <= NP; i++) r0[i] = (q[abs(i - 1)] + 2 * q[i] + q[i < NP ? i + 1 : NP - 1]) / 4; }
  const C = { r0, h: top - YD, zA, nF: 2, nS: 2.12, nB: 2.02 + 0.12 * full }; for (const P of [A, B]) for (let i = 0; i < D.nb; i++) if (P[i * 3 + 1] > YD) dome(C, P, i * 3, P); return C;
}
// draws a point of the head (at o in P) onto the dome, from its height on more and more
function dome(C, P, o, Q) {
  const x = P[o], y = P[o + 1], z = P[o + 2], w = sstep(YD, YD + 22, y); if (!w) { Q[o] = x; Q[o + 1] = y; Q[o + 2] = z; return; }
  const cy = YD - 4, dx = x, dy = y - cy, dz = z - ZC; let lo = 0.5, hi = 1.6;
  for (let n = 0; n < 16; n++) { const k = (lo + hi) / 2, u = (cy + dy * k - YD) / C.h; let out = u >= 1; if (!out) { const t = max(0, u), zc = lerp(ZC, C.zA, t * t), X = dx * k, Z = ZC + dz * k - zc, a = abs(atan2(X, Z)), c = cos(a), e = C.nS + ((c > 0 ? C.nF : C.nB) - C.nS) * c * c, p = (a / PI) * NP, i = min(NP - 1, p | 0), R = lerp(C.r0[i], C.r0[i + 1], p - i) * pow(1 - pow(t, e), 1 / e); out = hypot(X, Z) > R; } if (out) hi = k; else lo = k; }
  const k = 1 + ((lo + hi) / 2 - 1) * w; Q[o] = dx * k; Q[o + 1] = cy + dy * k; Q[o + 2] = ZC + dz * k;
}
// The same skull with four times as many corners, for a head close up: every edge above YD and at the back
// gets a point in its middle, which lies as round as the corners beside it ask for
function finer() {
  if (D.fine) return D.fine; const n0 = D.N, M = new Map(), E = [], T = [], K = [], T0 = D.tri[2], K0 = D.kind[2], R = D.ref, m = (a, b) => { const k = min(a, b) * 65536 + max(a, b); let i = M.get(k); if (i === undefined) { i = n0 + E.length; E.push([a, b, 0]); M.set(k, i); } E[i - n0][2]++; return i; };
  for (let t = 0; t < K0.length; t++) { const [a, b, c] = [T0[t * 3], T0[t * 3 + 1], T0[t * 3 + 2]]; if (!K0[t] && (max(R[a * 3 + 1], R[b * 3 + 1], R[c * 3 + 1]) > YD - 4 || (max(R[a * 3 + 2], R[b * 3 + 2], R[c * 3 + 2]) < -22 && min(R[a * 3 + 1], R[b * 3 + 1], R[c * 3 + 1]) > -62 && !(D.ear[a] || D.ear[b] || D.ear[c])))) { const x = m(a, b), y = m(b, c), z = m(c, a); T.push(a, x, z, x, b, y, z, y, c, x, y, z); K.push(0, 0, 0, 0); } else { T.push(a, b, c); K.push(K0[t]); } }
  const ext = (A, f) => { const o = new A.constructor(n0 + E.length); o.set(A.subarray ? A.subarray(0, min(A.length, n0)) : A); E.forEach(([a, b], i) => { o[n0 + i] = f(A[a], A[b]); }); return o; }, mid = ext(D.mid, (a, b) => a && b), R2 = new Float32Array((n0 + E.length) * 3); R2.set(R); E.forEach(([a, b], i) => { for (let k = 0; k < 3; k++) R2[(n0 + i) * 3 + k] = (R[a * 3 + k] + R[b * 3 + k]) / 2; });
  for (const e of E) e[2] = e[2] > 1 || (D.mid[e[0]] && D.mid[e[1]]) ? 1 : 0;
  return (D.fine = { E, n0, ref: R2, tri: Uint16Array.from(T), kind: Uint8Array.from(K), mid, ear: ext(D.ear, () => 0), ao: ext(D.ao, (a, b) => (a + b) / 2), hw: ext(D.hw, (a, b) => (a + b) / 2), nw: ext(D.nw, (a, b) => (a + b) / 2) });
}
function fineOf(H, P) {
  const { E, n0, ref } = finer(), o = new Float32Array(ref.length), N = new Float32Array(n0 * 3), T = D.tri[2], K = D.kind[2]; o.set(P);
  for (let t = 0; t < K.length; t++) { if (K[t]) continue; const a = T[t * 3] * 3, b = T[t * 3 + 1] * 3, c = T[t * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const i of [a, b, c]) { N[i] += x; N[i + 1] += y; N[i + 2] += z; } }
  for (let i = 0; i < n0; i++) { const a = i * 3; if (i < D.nb && D.mid[i]) N[a] = 0; const l = hypot(N[a], N[a + 1], N[a + 2]) || 1; N[a] /= l; N[a + 1] /= l; N[a + 2] /= l; }
  E.forEach(([i, j, on], e) => { const a = i * 3, b = j * 3, q = (n0 + e) * 3; let u = 0, v = 0; if (on) for (let k = 0; k < 3; k++) { const d = P[b + k] - P[a + k]; u += d * N[a + k]; v -= d * N[b + k]; } for (let k = 0; k < 3; k++) o[q + k] = (P[a + k] + P[b + k]) / 2 - (u * N[a + k] + v * N[b + k]) / 8; if (D.mid[i] && D.mid[j]) o[q] = 0; dome(H.C, o, q, o); }); return o;
}

// ---------------------------------------------------------------- the skull as a map
// how far the skin (without the ears) is from the upright line through the middle of the skull, by
// angle and height: what hair, hats and glasses sit on
const ZC = -12, NA = 72, NY = 100, Y0 = -142, Y1 = 146;
const FU = table([[PI, 0.5], [2.5, 0.478], [1.9, 0.445], [1.5, 0.405], [1.15, 0.35], [0.8, 0.268], [0.4, 0.142], [0, 0], [-0.4, -0.142]]), T2 = [], fu = (a) => FU(abs(a), T2)[1];
const angle = (u) => { let lo = 0, hi = PI; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (fu(m) < u) lo = m; else hi = m; } return (lo + hi) / 2; };
const ANG = Array.from({ length: NA + 1 }, (_, i) => angle((i / NA) * 0.5));
// (cheeks: with the skin in front of the ears, which counts as part of them in the data)
// (hug: under the ears the skull is as wide as it really is, SIDE: half of that by height)
const SIDE = table([[-70, 66], [-60, 69.5], [-40, 71.5], [-20, 73.5], [0, 73], [20, 69], [44, 60]]);
function radii(P, cheeks, hug) {
  const CHEEK = fu(1.42) * 2 * NA;
  const T = new Float32Array((NA + 1) * (NY + 1)), I = D.tri[2], K = D.kind[2], step = (Y1 - Y0) / NY, col = new Float32Array(D.nb), row = new Float32Array(D.nb), rad = new Float32Array(D.nb); let top = 0;
  for (let i = 0; i < D.nb; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2] - ZC; rad[i] = hypot(x, z); col[i] = D.mid[i] ? (z > 0 ? 0 : NA) : fu(atan2(x, z)) * 2 * NA; row[i] = (y - Y0) / step; top = max(top, y); }
  for (let t = 0; t < K.length; t++) {
    if (K[t]) continue; const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2]; if ((D.ear[a] || D.ear[b] || D.ear[c]) && min(D.ref[a * 3 + 1], D.ref[b * 3 + 1], D.ref[c * 3 + 1]) < 43 && !(cheeks && max(col[a], col[b], col[c]) < CHEEK)) continue;
    let ca = col[a], cb = col[b], cc = col[c]; const y0 = row[a], y1 = row[b], y2 = row[c], hi = max(ca, cb, cc), lo = min(ca, cb, cc); if (hi - lo > NA * 0.5) { const f = rad[a] < 12 ? 0 : rad[b] < 12 ? 1 : 2; if (f === 0) ca = (cb + cc) / 2; else if (f === 1) cb = (ca + cc) / 2; else cc = (ca + cb) / 2; }
    const det = (cb - ca) * (y2 - y0) - (cc - ca) * (y1 - y0); if (abs(det) < 1e-9) continue;
    for (let j = max(0, Math.ceil(min(y0, y1, y2) - 1e-3)); j <= min(NY, Math.floor(max(y0, y1, y2) + 1e-3)); j++) for (let i = max(0, Math.ceil(min(ca, cb, cc) - 1e-3)); i <= min(NA, Math.floor(max(ca, cb, cc) + 1e-3)); i++) {
      const u = ((i - ca) * (y2 - y0) - (cc - ca) * (j - y0)) / det, v = ((cb - ca) * (j - y0) - (i - ca) * (y1 - y0)) / det; if (u < -2e-3 || v < -2e-3 || u + v > 1.002) continue;
      const r = rad[a] * (1 - u - v) + rad[b] * u + rad[c] * v, k = j * (NA + 1) + i; if (r > T[k]) T[k] = r;
    }
  }
  // gaps: where the ears were (along the row), above the crown nothing
  for (let j = 0; j <= NY; j++) {
    const o = j * (NA + 1), y = Y0 + j * step; if (y > top - 1) { const r = y > top ? 2 : T[o] || 6; for (let i = 0; i <= NA; i++) T[o + i] = T[o + i] || r; continue; }
    let l = -1; for (let i = 0; i <= NA; i++) if (T[o + i]) { if (l < 0) for (let q = 0; q < i; q++) T[o + q] = T[o + i]; else if (hug && i - l > 6) { const W = SIDE(-y, T3)[1] * hug; for (let q = l + 1; q < i; q++) { const c = max(0.2, sin(ANG[q])), v = lerp(T[o + l], T[o + i], (q - l) / (i - l)), w = W / c, d = clamp01(0.5 + (w - v) / 10); T[o + q] = lerp(w, v, d) - 2.5 * d * (1 - d); } } else for (let q = l + 1; q < i; q++) T[o + q] = lerp(T[o + l], T[o + i], (q - l) / (i - l)); l = i; } if (l >= 0) for (let q = l + 1; q <= NA; q++) T[o + q] = T[o + l]; else if (j) for (let q = 0; q <= NA; q++) T[o + q] = T[o + q - NA - 1];
  }
  T.top = top; return T;
}
// the same without nose, eyes and lips: for things that go round the head
function smooth(T) {
  let A = Float32Array.from(T); const w = NA + 1;
  for (let n = 0; n < 14; n++) { const B = Float32Array.from(A); for (let j = 1; j < NY; j++) for (let i = 0; i <= NA; i++) { const l = A[j * w + abs(i - 1)], r = A[j * w + (i < NA ? i + 1 : NA - 1)]; B[j * w + i] = (l + r + A[(j - 1) * w + i] + A[(j + 1) * w + i] + 2 * A[j * w + i]) / 6; } A = B; }
  for (let i = 0; i < A.length; i++) A[i] = lerp(A[i], T[i], 0.3); return A;
}
const radius = (T, a, y) => {
  const c = min(NA - 1e-4, fu(a) * 2 * NA), r = min(NY - 1e-4, max(0, ((y - Y0) / (Y1 - Y0)) * NY)), i = c | 0, j = r | 0, u = c - i, v = r - j, w = NA + 1;
  return (T[j * w + i] * (1 - u) + T[j * w + i + 1] * u) * (1 - v) + (T[(j + 1) * w + i] * (1 - u) + T[(j + 1) * w + i + 1] * u) * v;
};
let CUR = null;
export const useFace = (f) => { CUR = f ? headOf(f) : null; };
const cur = (sex) => (CUR && CUR.W === (sex ? 1 : 0) ? CUR : headOf(PLAIN[sex ? 1 : 0]));
// Angles count from the front (0) over the ear (about PI / 2) to the back (PI). They are the ones of
// an oval head, not of a circle: everything that is worn is laid out in them.
const polar = (a) => { const s = sin(a), c = cos(a); return sign(s || 1) * atan2(0.0694 * pow(abs(s), c > 0 ? 0.8 : 0.95), c > 0 ? 0.0868 * pow(c, 0.8) : -0.0935 * pow(-c, 0.95)); };
// a point of the head at angle a and height y; out: that far off the skin, k: how much of the
// features (0: the plain skull)
export function headPoint(sex, a, y, out = 0, k = 1) {
  const H = cur(sex), th = polar(a), t = abs(th), Y = (y - 1.6) * 1000; let r = radius(H.tab, t, Y);
  if (k < 1) { if (!H.soft) H.soft = smooth(H.tab); r = lerp(radius(H.soft, t, Y), r, k); }
  return [sin(th) * (r / 1000 + out), y, ZC / 1000 + cos(th) * (r / 1000 + out)];
}
// the same with the real width of the skull at the ears: what hair, hats and glasses lie on
export function skullPoint(sex, a, y, out = 0) { const H = cur(sex), th = polar(a), r = max(0.062 * sstep(1.0, 1.25, abs(th)) * sstep(2.4, 2.15, abs(th)) * (y > 1.55 && y < 1.62 ? 1 : 0) * 1000, radius(H.hug || (H.hug = radii(H.A, 0, sex ? 0.965 : 1)), abs(th), (y - 1.6) * 1000)) / 1000 + out; return [sin(th) * r, y, ZC / 1000 + cos(th) * r]; }
export const crownOf = (sex) => cur(sex).tab.top / 1000 + 1.6;
// where a person's features are (metres): eyes, nose, mouth, chin
const markY = (sex, n, k = 1) => { const H = cur(sex), i = D.mark[n] * 3; return k === 1 ? H.A[i + 1] / 1000 + 1.6 : H.A[i + k] / 1000; };
export const FEAT = [0, 1].map((sex) => ({
  get eye() { return cur(sex).ball[0].C[1] / 1000 + 1.6; }, get ex() { return cur(sex).ball[0].C[0] / 1000; }, get tip() { return markY(sex, 'tip'); }, get base() { return markY(sex, 'base'); }, get mouth() { return markY(sex, 'mouth'); }, get chin() { return markY(sex, 'chin'); },
  get wing() { const H = cur(sex), i = D.mark.wing * 3; return [H.A[i] / 1000, H.A[i + 1] / 1000 + 1.6, H.A[i + 2] / 1000]; },
  // the middle of an ear and its lobe
  get ear() { return earOf(cur(sex)).c; }, get lobe() { return earOf(cur(sex)).lobe; },
}));
function earOf(H) {
  if (H.ear) return H.ear;
  let n = 0, lo = 1e9, k = 0; const c = [0, 0, 0]; for (let i = 0; i < D.nb; i++) if (D.ear[i] && D.ref[i * 3] > 62) { n++; for (let q = 0; q < 3; q++) c[q] += H.A[i * 3 + q]; if (H.A[i * 3 + 1] < lo) { lo = H.A[i * 3 + 1]; k = i * 3; } }
  return (H.ear = { c: [c[0] / n / 1000, c[1] / n / 1000 + 1.6, c[2] / n / 1000], lobe: [H.A[k] / 1000, lo / 1000 + 1.6, H.A[k + 2] / 1000] });
}

// ---------------------------------------------------------------- the picture of the head
// the upper four fifths: the skin, the face gets most of the space; below: eyeball, lashes, teeth
// REF: for every height and every millimetre from the middle of the face the angle round the skull, out to
// where the head is widest there
let REF = null; const RX = 90;
const refTab = () => {
  if (REF) return REF; data(); const T = radii(D.ref, 1), A = new Float32Array((NY + 1) * (RX + 1)), wide = new Float32Array(NY + 1), n = 170;
  for (let j = 0; j <= NY; j++) { const y = Y0 + j * (Y1 - Y0) / NY; let x0 = 0, a0 = 0, k = 1; for (let i = 1; i <= n && k <= RX; i++) { const a = (i / n) * 1.5, x = radius(T, a, y) * sin(a); while (k <= RX && k <= x) { A[j * (RX + 1) + k] = lerp(a0, a, (k - x0) / max(1e-6, x - x0)); k++; } if (x > x0) { x0 = x; a0 = a; } } wide[j] = x0; for (; k <= RX; k++) A[j * (RX + 1) + k] = min(1.75, a0 + (k - x0) * 0.03); }
  return (REF = { A, wide });
};
const row = (Y) => { const r = min(NY - 1e-4, max(0, ((Y - Y0) / (Y1 - Y0)) * NY)); return [r | 0, r - (r | 0)]; };
const refAngle = (X, Y) => { const { A } = refTab(), x = min(RX - 1e-4, abs(X)), i = x | 0, u = x - i, [j, v] = row(Y), o = j * (RX + 1) + i, q = o + RX + 1; return sign(X) * ((A[o] * (1 - u) + A[o + 1] * u) * (1 - v) + (A[q] * (1 - u) + A[q + 1] * u) * v); };
export const FACE_H = 0.8;
export const HEAD_V = [1.735, 1.488];
// where the picture of a face goes on down the neck of somebody close by (from 85 mm below the plain height)
export const NECK_V = [0.7256, 0.79];
const FV = table([[1.75, 0], [1.735, 0.004], [1.68, 0.06], [1.66, 0.1], [1.648, 0.1444], [1.522, 0.7], [1.51, 0.742], [1.488, 0.8], [1.47, 0.8]]), T3 = [];
export const headU = (a) => 0.5 + sign(a) * fu(polar(a));
export const headV = (y) => (y < 1.648 && y > 1.522 ? 0.1444 + (1.648 - y) * (0.5556 / 0.126) : FV(y, T3)[1]);
// is there face at a place (else it lies beyond the side of the head)
export const onFace = (X, Y) => { const { wide } = refTab(), [j, v] = row(Y); return abs(X) < lerp(wide[j], wide[j + 1], v) * 0.97; };
export const FACE_PPM = [0, 0.5556 / 126];     // of the picture's height per mm of face
export const faceUV = (X, Y) => [0.5 + sign(X) * fu(refAngle(X, Y)), headV(Y / 1000 + 1.6)];
// the same by the true angle round the skull
export const skullUV = (a, y) => [0.5 + sign(a) * fu(a), headV(y)];
// where hair begins to grow: [true angle, height]
const HL = table([[0, 1.692], [0.42, 1.692], [0.7, 1.682], [0.9, 1.662], [1.08, 1.642], [1.22, 1.616], [1.42, 1.607], [1.52, 1.622], [1.66, 1.63], [1.85, 1.612], [2.2, 1.584], [3.2, 1.566]].map(([a, y]) => [-a, y]));
export const LINE = (a) => HL(-min(PI, abs(a)), T3)[1];
// [left, top, width, height] of the small pictures; the eye's covers EYE_R mm round the pupil
export const TILE = { eye: [0, 0.8, 0.2, 0.2], lash: [0.2, 0.8, 0.3, 0.1], lash2: [0.2, 0.9, 0.3, 0.1], teeth: [0.5, 0.8, 0.25, 0.1], dark: [0.5, 0.9, 0.1, 0.1], rim: [0.62, 0.9, 0.08, 0.1], tongue: [0.72, 0.9, 0.12, 0.1] };
export const EYE_R = 21;
const tile = (t, u, v) => { const T = TILE[t], e = 0.006; return [T[0] + lerp(e, T[2] - e, clamp01(u)), T[1] + lerp(e, T[3] - e, clamp01(v))]; };
// outlines on the plain head, mm: the edges of the lids from the nose (t 0) to the temple (1), the lips
const LU = table([[18.4, 17.4], [20, 19.2], [22.8, 21], [26.3, 22.3], [30, 22.9], [33.8, 22.8], [36.6, 22.3], [39.4, 21.2], [40.9, 20.3], [42.2, 19]].map(([x, y]) => [-x, y])), LL = table([[18.4, 17.4], [19.5, 16.6], [20.5, 16], [22.4, 15.4], [26.9, 15], [30, 14.8], [34, 14.7], [37, 15.2], [39, 16.2], [40.5, 17.4], [42.2, 19]].map(([x, y]) => [-x, y]));
export const LID = { x0: 18.4, x1: 42.2, at: (t, top) => { const x = lerp(18.4, 42.2, t); return [x, (top ? LU : LL)(-x, T3)[1]]; }, pupil: [28.7, 20.3] };
const LP = [table([[0, -39.8], [2, -39.2], [5, -38.3], [8, -38.6], [12, -39.8], [17, -42], [21, -45.4], [24.4, -49.9]].map(([x, y]) => [-x, y])), table([[0, -58.8], [7, -58.6], [12, -57.4], [17, -55.2], [21, -52.6], [24.4, -49.9]].map(([x, y]) => [-x, y])), table([[0, -48.7], [6, -48.4], [12, -48.7], [18, -49], [22, -49.6], [24.4, -49.9]].map(([x, y]) => [-x, y]))];
export const LIP = { w: 24.4, up: (x) => LP[0](-abs(x), T3)[1], low: (x) => LP[1](-abs(x), T3)[1], line: (x) => LP[2](-abs(x), T3)[1] };

// where the edges of a person's lids are on the round of the eye, mm above the pupil: [upper, lower]
// the middle of the edge of the upper and of the lower lid
let RIMS = null;
function lidRims() {
  if (RIMS) return RIMS; const R = D.ref, T = D.tri[2], K = D.kind[2], skin = new Set(), rim = new Set();
  for (let t = 0; t < K.length; t++) for (let k = 0; k < 3; k++) (K[t] === 1 ? rim : skin).add(T[t * 3 + k]);
  const edge = [...rim].filter((i) => skin.has(i)), far = (i, y) => hypot(R[i * 3] - 30, R[i * 3 + 1] - y);
  return (RIMS = [22.9, 14.8].map((y) => edge.reduce((a, b) => (far(b, y) < far(a, y) ? b : a))));
}
export function lidsOf(f) {
  const H = headOf(f); if (H.lids) return H.lids; const { C, r, d } = H.ball[0], P = H.A;
  return (H.lids = lidRims().map((b) => (Math.asin(max(-0.9, min(0.9, (P[b * 3 + 1] - C[1]) / r))) - Math.asin(d[1])) * r));
}

// ---------------------------------------------------------------- movements of the face
// each is a mix of stored ones; "arc" keeps a lid that is half way down on the round of the eye
export const MORPHS = ['blink', 'squint', 'wide', 'jaw', 'smile', 'sad', 'pucker', 'browUp', 'browIn', 'arc', 'press', 'lipUp'];
const MOVES = {
  blink: { closure: 1 }, squint: { slit: 0.7, $cheekY: 0.5, browDn: 0.15 }, wide: { open: 1 }, jaw: { jaw: 0.72 }, smile: { puller: 0.85, $cheekY: 0.4, $cheekVol: 0.25, slit: 0.12, noseWide: 0.25 },
  sad: { depress: 0.45, browInUp: 0.9, press: 0.15, platysma: 0.1 }, pucker: { purse: 0.7, protrude: 0.35 }, browUp: { browUp: 0.9, browOut: 0.35 }, browIn: { browDn: 0.95, noseUp: 0.2 },
  press: { press: 0.5 }, lipUp: { part: 0.55, elev: 0.18 },
};
function moves(H) {
  if (H.mv) return H.mv;
  const o = {}, n = D.nv * 3;
  for (const m in MOVES) { const P = new Float32Array(D.N * 3); for (const k in MOVES[m]) { const v = MOVES[m][k]; if (k[0] === '$') mixIn(P, k.slice(1), v); else { mixIn(P, 'xas:' + k, v * H.as); mixIn(P, 'xca:' + k, v * (1 - H.as)); } } for (let i = 0; i < D.nv; i++) if (D.mid[i]) P[i * 3] = 0; o[m] = P; }
  for (const i of D.tng) { const z = D.ref[i * 3 + 2], k = MOVES.jaw.jaw, b = sstep(-4, 24, z), t = (z - 24) / 42; o.jaw[i * 3 + 1] = (-7 - 21 * max(0, t)) * b * k; o.jaw[i * 3 + 2] = (-6 - 17 * max(0, t)) * b * k; }
  for (const i of D.bag) { const x = D.ref[i * 3] - 14; o.jaw[i * 3] -= x * 0.5; if (D.ref[i * 3 + 1] < -55) { o.jaw[i * 3] -= x * 0.12; o.jaw[i * 3 + 1] *= 0.8; } }
  // under the chin the skin gives way, but where the neck begins it stays
  for (const m of ['jaw', 'sad', 'pucker', 'press', 'lipUp', 'smile']) { const P = o[m]; for (let i = 0; i < D.nb; i++) { const y = D.ref[i * 3 + 1]; if (y > -84) continue; const f = lerp(1, sstep(21, 54, D.ref[i * 3 + 2]), sstep(-84, -90, y)); for (let q = 0; q < 3; q++) P[i * 3 + q] *= f; } }
  // whatever the face does with a closed mouth, the lips stay on each other
  for (const m of ['smile', 'sad', 'pucker', 'press']) { const P = o[m], F = H.A.slice(); for (let i = 0; i < F.length; i++) F[i] += P[i]; const G = F.slice(); zip(F, G); for (let i = 0; i < F.length; i++) P[i] += G[i] - F[i]; }
  const E = o.blink, arc = (o.arc = new Float32Array(D.N * 3)), { C, r } = H.ball[0], P = H.A, at = (i, k) => { const x = P[i] + E[i] * k - C[0], y = P[i + 1] + E[i + 1] * k - C[1], z = P[i + 2] + E[i + 2] * k - C[2]; return [x, y, z, hypot(x, y, z)]; };
  // the upper lid comes down as far as the lower one and no further, however narrow the eye is
  { const [u, l] = lidRims().map((i) => i * 3 + 1), gap = P[u] - P[l], way = E[l] - E[u], k = way > 0.5 ? max(0.4, min(1.25, (gap + 0.5) / way)) : 1; for (let i = 0; i < n; i++) E[i] *= k; }
  for (let i = 0; i < n; i += 3) {
    if (!E[i] && !E[i + 1] && !E[i + 2]) continue;
    let b = at(i, 1); const a = at(i, 0); if (i < D.nb * 3 && b[3] < r + 0.5 && b[2] > 0) { const k = (r + 0.5) / b[3] - 1; for (let q = 0; q < 3; q++) E[i + q] += b[q] * k; b = at(i, 1); }
    const m = at(i, 0.5), d = max(0, (a[3] + b[3]) / 2 - m[3]) / (m[3] || 1); if (m[2] > 0) for (let q = 0; q < 3; q++) arc[i + q] = m[q] * d;
  }
  return (H.mv = o);
}

const add3 = (p, z) => [p[0], p[1], p[2] + z * (1 + Math.max(0, Math.abs(p[0]) - 0.012) * 260)];
// d: detail, 0 far away (eyes and mouth are painted), 1 near by, 2 close up; uv(u, v): place in the
// tile; neckUV(t, y): the neck's own place, 1 (and always for the plain head of somebody far away): it takes the lower edge of the face's picture; Z: zones { head, neck }; morphs: keep the movements
export function buildHead(M, sex, d, uv, Z, morphs, neckUV) {
  const H = cur(sex), F = d === 2 ? finer() : D, R = F.ref, T = d === 2 ? F.tri : D.tri[d], K = d === 2 ? F.kind : D.kind[d], [PA, PB] = d === 2 ? [fineOf(H, H.A), fineOf(H, H.B)] : [H.A, H.B], MV = morphs ? moves(H) : null, LD = MV && MV.blink, isl = ++M.nI, HW = [['head', 1]], down = neckUV === 1 || (!d && !!neckUV);
  // the skull under hair can be drawn in a little, so that thin hair and hats lie close
  const loose = (y, z) => max(14 * sstep(78, 108, y), 11 * sstep(10, -30, z) * sstep(-6, 18, y)) / 1000;
  const keep = MV ? (i, k, s) => { const e = {}; for (const m of MORPHS) { const A = MV[m], x = A[k * 3], y = A[k * 3 + 1], z = A[k * 3 + 2]; if (x || y || z) e[m] = [x * s, y, z]; } (M.MO || (M.MO = new Map())).set(i, e); } : () => {};
  for (const s of [1, -1]) {
    const P = s > 0 ? PA : PB, seen = new Map(), at = (k) => [s * P[k * 3] / 1000, P[k * 3 + 1] / 1000 + 1.6, P[k * 3 + 2] / 1000];
    const vert = (k, kind) => {
      const id = k * 8 + kind; let i = seen.get(id); if (i !== undefined) return i;
      const x = R[k * 3], y = R[k * 3 + 1], z = R[k * 3 + 2], w = low(y, z), a = F.mid[k] ? (z > ZC ? 0 : PI) : atan2(x, z - ZC), u = 0.5 + s * fu(a), neck = kind === 3;
      let W3 = HW; if (y < -20) { const h0 = F.hw[k] / 255, n0 = F.nw[k] / 255, Y = y / 1000 + 1.6, t = sstep(1.42, 1.5, Y) * 0.75, h = lerp(h0, sstep(1.5, 1.56, Y) * 0.7, w), n = lerp(n0, t, w); W3 = [['head', h], ['neck', n], ['chest', max(0, 1 - h - n)]]; }
      let q = uv(u, down && y < -85 ? lerp(NECK_V[0], NECK_V[1], 1 - pow(1 - clamp01((-85 - y) / 62), 1.6)) : headV(y / 1000 + 1.6)); if (kind === 1) { const e = LID.at(clamp01((x - 18.4) / 23.8), y > 19), t = hypot(y - e[1], z - 72); q = uv(...tile('rim', y > 19 ? 0.25 : 0.75, 0.95 - 0.5 * clamp01(t / 6))); } else if (kind === 2) q = uv(...tile('dark', 0.5, 0.5)); else if (neck) q = down ? q : neckUV((s * atan2(x, z + 6)) / (2 * PI) + 0.5, y / 1000 + 1.6);
      let ao = F.ao[k] / 255; ao = kind === 2 ? 0.25 + ao * 0.5 : kind === 1 ? 0.5 + 0.5 * ao : lerp(0.42, 1, pow(ao, 0.8)); if (w > 0) ao = lerp(ao, 0.95, sstep(-105, -135, y));
      // the skin of the lids is as bright as the rest: closed it lies open to the light
      if (kind === 0 && z > 20) { const e = hypot((abs(x) - 30.3) / 17, (y - 22) / 9.5); ao = max(ao, lerp(0.9, 0.42, sstep(0.75, 1.15, e))); }
      // it is dark in the nose
      if (kind === 0 && z > 58 && abs(x) < 15 && y > -27 && y < -12) ao = min(ao, max(0.05, pow(F.ao[k] / 255, 2.1) * 1.25));
      if (kind === 0 && z > 58 && abs(x) < 6 && y > -36 && y < -25) ao = max(ao, 0.92);
      // a lid is as round as the eye under it, also while it is folded away
      let n; if (LD && kind === 0 && k < D.N) { const m = hypot(LD[k * 3], LD[k * 3 + 1], LD[k * 3 + 2]), B = H.ball[s > 0 ? 0 : 1].C, f = 0.9 * sstep(1, 4, m); if (f > 0) { const a = P[k * 3] - B[0], b = P[k * 3 + 1] - B[1], c = P[k * 3 + 2] - B[2], l = hypot(a, b, c) || 1; n = [(s * a) / l, b / l, c / l, f]; } }
      i = M.vert({ p: at(k), uv: q, w: W3, part: neck && (d || !down) ? Z.neck : Z.head, ao, n, lo: neck || F.ear[k] ? 0 : loose(y, z) }, isl); if (k < D.N) keep(i, k, s); else if (MV) (M.MO || (M.MO = new Map())).set(i, {}); seen.set(id, i); return i;
    };
    for (let t = 0; t < K.length; t++) {
      const a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2], kind = K[t] || ((R[a * 3 + 1] + R[b * 3 + 1] + R[c * 3 + 1]) / 3 < -103 ? 3 : 0); if (kind === 3 && !neckUV) continue; const A = vert(a, kind), B = vert(b, kind), C = vert(c, kind);
      if (s > 0) M.T.push(A, B, C); else M.T.push(A, C, B);
    }
    if (!d) continue;
    // ---- the eyeball: its front, looking straight ahead; the picture is centred on the pupil. It has
    // a bone of its own, and the clear dome over the iris
    const { C, r, d: G } = H.ball[s > 0 ? 0 : 1], eb = [[s < 0 ? 'eyeL' : 'eyeR', 1]], bi = ++M.nI, br = r - 0.25, nr = d === 2 ? 11 : 5, na = d === 2 ? 28 : 12, U = [G[2], 0, -G[0]], ul = hypot(...U), u1 = U.map((v) => v / ul), v1 = [G[1] * u1[2], G[2] * u1[0] - G[0] * u1[2], -G[1] * u1[0]], rows = [];
    const O = LID.at(0.5, 1)[1] - 20;
    for (let i = 0; i <= nr; i++) {
      const row = [], th = 1.5 * pow(i / nr, 1.2);
      for (let j = 0; j < (i ? na : 1); j++) {
        const a = (j / na) * PI * 2, x = sin(th) * cos(a), y = sin(th) * sin(a), z = cos(th), n = [0, 1, 2].map((k) => G[k] * z + u1[k] * x + v1[k] * y), dome = 0.9 * sstep(7.2, 2, th * r), q = n.map((v, k) => C[k] + v * (br + dome)), t = (th * r) / EYE_R * 0.5;
        const k = M.vert({ p: [s * q[0] / 1000, q[1] / 1000 + 1.6, q[2] / 1000], n: [s * n[0], n[1], n[2]], uv: uv(...tile('eye', 0.5 + (i ? s * x / sin(th) : 0) * t, 0.5 - (i ? y / sin(th) : 0) * t)), w: eb, part: Z.head, ao: lerp(1, 0.6, sstep(O * 0.1, O * 1.7, n[1] * r)) * lerp(1, 0.7, sstep(6, 13, abs(n[0] - G[0]) * r)) }, bi);
        if (MV) (M.MO || (M.MO = new Map())).set(k, {}); row.push(k);
      }
      rows.push(row);
    }
    for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const j2 = (j + 1) % na, a = rows[i], b = rows[i + 1], q = i ? [[a[j], b[j], b[j2]], [a[j], b[j2], a[j2]]] : [[a[0], b[j], b[j2]]]; for (const [e, f, h] of q) s > 0 ? M.T.push(e, f, h) : M.T.push(e, h, f); }
    // ---- the dark of the throat behind the teeth; its lower edge goes along with the jaw
    { const ti = ++M.nI, V = [], nx = 3, ny = 4; let ty = 0; for (const k of D.tup) ty += P[k * 3 + 1] / D.tup.length; const z0 = P[D.tup.reduce((a, k) => (R[k * 3 + 2] > R[a * 3 + 2] ? k : a), D.tup[0]) * 3 + 2] - 34;
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const v = j / ny, x = (i / nx) * (34 - 19 * v * v), k = M.vert({ p: [s * x / 1000, (ty + 14 - 40 * v) / 1000 + 1.6, (z0 + 9 * (i / nx) ** 2) / 1000], n: [0, 0, 1], uv: uv(...tile('dark', 0.5, 0.5)), w: HW, part: Z.head, ao: 0.1 + 0.1 * (i / nx) }, ti); if (MV) (M.MO || (M.MO = new Map())).set(k, { jaw: [0, -8 * sstep(0.25, 1, v), -5 * v] }); V.push(k); }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = V[j * (nx + 1) + i], b = V[j * (nx + 1) + i + 1], e = V[(j + 1) * (nx + 1) + i], f = V[(j + 1) * (nx + 1) + i + 1]; if (s > 0) M.T.push(a, e, b, b, e, f); else M.T.push(a, b, e, b, f, e); } }
    // ---- teeth, tongue, lashes
    const sheet = (L, both, f, back = 0) => { const is = ++M.nI, S2 = new Map(), v = (k) => { let i = S2.get(k); if (i === undefined) { i = M.vert({ p: add3(at(k), back), w: HW, part: Z.head, ...f(k, R[k * 3], R[k * 3 + 1], R[k * 3 + 2]) }, is); keep(i, k, s); S2.set(k, i); } return i; }; for (let t = 0; t < L.length; t += 3) { const a = v(L[t]), b = v(L[t + 1]), c = v(L[t + 2]); if (s > 0 || both) M.T.push(a, b, c); if (s < 0 || both) M.T.push(a, c, b); } };
    sheet(D.teethU, 0, (k, x, y) => ({ n: [s * x * 0.022, 0.05, 0.9], uv: uv(...tile('teeth', 0.5 + s * x / 74, clamp01((-37 - y) / 11))), ao: lerp(0.8, 0.22, sstep(5, 22, x)) }), -0.0008);
    if (d === 2) {
      sheet(D.teethL, 0, (k, x, y) => ({ n: [s * x * 0.022, 0.1, 0.9], uv: uv(...tile('teeth', 0.5 + s * x / 74, clamp01((y + 62) / 11))), ao: lerp(0.6, 0.12, sstep(5, 18, x)) }), 0.0014);
      sheet(D.tongue, 0, (k, x, y, z) => ({ uv: uv(...tile('tongue', 0.5 + s * x / 40, 0.5)), ao: lerp(0.16, 0.5, sstep(34, 70, z)) }));
      sheet(D.lash, 1, (k, x, y, z) => { const c = D.nv * 3, dx = x - R[c], dy = y - R[c + 1], dz = z - R[c + 2], up = y > 19.2 + (x > 40 ? (x - 40) * -0.4 : 0), l = clamp01((hypot(dx, dy, dz) - D.lr[0]) / (D.lr[1] - D.lr[0])), L = (H.f && H.f.lash) ?? 0.45, o = clamp01((x - 24) / 18), q = at(k); q[1] += (up ? l * l * (1.4 + 1.7 * L) + l * 0.8 * L : -l * 1.1 * L) / 1000; q[0] += (s * l * (up ? o * 2.2 - 0.7 : o * 1.6 - 0.5) * (0.5 + L)) / 1000; return { p: q, n: [s * dx * 0.03, 0.3, 0.9], uv: uv(...tile(up ? 'lash' : 'lash2', clamp01((x - 17) / 28), 1 - l)), ao: 1 }; });
    }
  }
  // the plain head of somebody far away stops short of the trunk in front: a neck of its own goes under it
  if (!d && neckUV) {
    const k = NECK[sex ? 1 : 0], Y = [1.548, 1.52, 1.497, 1.474, 1.444];
    M.grid(4, 14, (i, j) => {
      const y = Y[i], a = -PI + (j / 14) * 2 * PI; RINGS(y, rq); const e = [0.013, 0.008, 0.004, 0.0012, 0.0008][i], h = sstep(1.5, 1.56, y) * 0.7, n = sstep(1.42, 1.5, y) * 0.75;
      return { p: ringPt(0, y, rq[4], rq[1] * k - e, rq[1] * k - e, rq[2] * k - e, rq[3] * k - e, a), uv: neckUV(j / 14, y), w: [['head', h], ['neck', n], ['chest', max(0, 1 - h - n)]], part: Z.neck, ao: 0.93 };
    }, { ref: [0, 1.5, -0.004] });
  }
}
