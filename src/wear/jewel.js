// The pieces of jewellery: what each one is made of and how it lies on whoever wears it (links,
// spikes and pendants themselves are in metal.js). Details of a piece come as flags:
//   links   curb cable square figaro ball beads rope box bike barbed spikel fang bone rings nug braid
//   size    fine heavy; length short long; l2 .. l5 strands; +name: a pendant (cell 0, 1, 2 of the picture)
//   for people in the streets also lo / hi: lying on bare skin or a thin top / on a thick one
import { add, sub, scl, dot, cross, norm, mix } from './mesh.js';
import { TAU, SHX, clamp01, lerp, sstep, byHeight } from './rig.js';
import { ZONE } from './surf.js';
import { Wrap, JT, tileAt, lay, strand, link, torus, ball, cone, rod, pyr, dome, charm, wire, MET, SEC, LEA, OUT, sizeOf, kindOf, fingerAt, headPoint, FEAT } from './metal.js';

const has = (f, w) => (' ' + f + ' ').includes(' ' + w + ' '), X = ZONE.extra, bits = (...z) => z.reduce((m, k) => m | (1 << ZONE[k]), 0);
const ARMS = bits('arm1', 'arm2', 'arm3', 'arm4', 'hand'), ALL = (1 << 20) - 1;
const J = (slot, o = {}) => ({ slot, rail: 'jewel', tile: 'JEW', sex: 2, jew: 1, ...o });
export const JEWELS = {
  choker: J('neck'), chch: J('neck'), bolo: J('neck'), neck: J('pend'), chain: J('hip'), keys: J('hip'), cuff: J('wrist'), brace: J('wrist'), bangle: J('wrist'), ring: J('ring'), ear: J('ear'), pierce: J('face'), chbelt: J('belt'),
};
export const charmsOf = (f) => (f || '').split(' ').filter((w) => w[0] === '+').map((w) => w.slice(1));

// ---------------------------------------------------------------- what it lies on
let make = null;               // (id, sex, q, flags) -> a finished piece of clothing; 'body' for the skin
export const setMaker = (f) => { make = f; };
// a piece as it is worn under another one: pulled in (figure.js, materials.js)
export const drawn = (m) => { const pos = Float32Array.from(m.pos); for (let k = 0; k < m.n; k++) if (m.lo[k]) for (let x = 0; x < 3; x++) pos[k * 3 + x] -= m.nor[k * 3 + x] * m.lo[k]; return { ...m, pos }; };
const PLAIN = { lo: ['tank', 'slim'], '': ['tee', 'jeans'], hi: ['hoodie', 'huge'], sh: ['shirt', 'slacks'], sk: ['tee', 'pleat'] }, DEF = new Map();
// env: { body, top, outer, bottom, legs, arms, tie: finished meshes, sl: where the sleeves end,
// loose: sleeves a bracelet slips out of, glove: fingers in wool }
function plain(sex, f) {
  const v = ['lo', 'hi', 'sh', 'sk'].find((x) => has(f, x)) || '', long = has(f, 'in'), k = sex + v + long; let e = DEF.get(k);
  if (!e) { e = { body: make('body', sex, 0), top: make(PLAIN[v][0], sex, 0), bottom: make(PLAIN[v][1], sex, 0), sl: 9, long }; if (long) e.bottom = drawn(e.bottom); DEF.set(k, e); }
  return e;
}
const once = (e, k, f) => e['_' + k] || (e['_' + k] = f());
const chestW = (e) => once(e, 'chest', () => { const W = new Wrap(0, -0.008, 1.0, 1.54); W.add(e.body, ARMS, 0.24); if (e.top) W.add(e.top, ARMS | (1 << X), 0.24); if (e.tie) W.add(e.tie, 0, 0.24); return W; });
const neckW = (e) => once(e, 'neck', () => new Wrap(0, -0.006, 1.42, 1.54).add(e.body, ARMS | bits('head', 'yoke'), 0.12));
const hipW = (e) => once(e, 'hip', () => { const W = new Wrap(0, -0.004, 0.5, 1.06); W.add(e.body, ARMS, 0.3); for (const k of ['bottom', 'legs']) if (e[k]) W.add(e[k], 0, 0.3); if (e.top && e.dress) W.add(e.top, ARMS, 0.3); return W; });
const waistW = (e) => once(e, 'waist', () => { const W = new Wrap(0, -0.004, 0.84, 1.06); W.add(e.body, ARMS, 0.3); for (const k of ['bottom', 'top']) if (e[k]) W.add(e[k], ARMS, 0.3); return W; });
const wristW = (e, sd) => once(e, 'wr' + sd, () => { const W = new Wrap(sd * SHX, -0.01, 0.78, 1.0, 48), one = (m, s) => m && W.add({ ...m, idx: m.idx.filter((_, i) => m.pos[m.idx[i - (i % 3)] * 3] * sd > 0) }, s, 0.09); one(e.body, ALL & ~(bits('arm3', 'arm4', 'hand'))); if (e.sl < 0.95 && !e.loose) for (const m of [e.top, e.outer]) one(m, ALL & ~ARMS); one(e.arms, 0); return W; });

// ---------------------------------------------------------------- lines on the body
// round the neck and down onto the chest: yB the lowest point in front
function loop(W, yB, off, q, w0 = 0.053, k = 1.7) {
  const yS = 1.477, yN = 1.483, L = [], F = [], ch = Math.cosh(k) - 1, y = (x) => yB + (yS - yB) * ((Math.cosh((k * x) / w0) - 1) / ch);
  // evenly along the curve
  const D = [[w0, yS]]; for (let i = 1; i <= 120; i++) { const x = w0 * (1 - i / 120); D.push([x, y(x)]); }
  const S = [0]; for (let i = 1; i < D.length; i++) S.push(S[i - 1] + Math.hypot(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1]));
  const nf = q ? 32 : 10, nb = q ? 14 : 3;
  for (let i = 0; i <= nf; i++) { const s = (i / nf) * S[120]; let j = 1; while (j < 120 && S[j] < s) j++; const t = (s - S[j - 1]) / (S[j] - S[j - 1]), x = lerp(D[j - 1][0], D[j][0], t), yy = lerp(D[j - 1][1], D[j][1], t); let a = Math.atan2(x, 0.09); for (let n = 0; n < 8; n++) a = Math.asin(clamp01(x / (W.at(a, yy) + off))); F.push([a, yy]); }
  const aS = F[0][0];
  for (let i = nb; i > 0; i--) { const t = i / nb; L.push([lerp(aS, Math.PI, t), lerp(yS, yN, sstep(0, 0.7, t))]); }
  for (const [a, yy] of F) L.push([a, yy]);
  const H = L.slice(0, -1).reverse().map(([a, yy]) => [-a, yy]);
  // settling: every point drawn towards its neighbours, never into the cloth
  const Q = L.concat(H), n = Q.length, P = Q.map(([a, yy]) => { const d = W.at(a, yy) + off; return [Math.sin(a) * d, yy, Math.cos(a) * d]; });
  for (let t = 0; t < 24; t++) for (let i = 1; i < n - 1; i++) { const p = P[i], u = P[i - 1], v = P[i + 1]; let x0 = p[0] * 0.4 + (u[0] + v[0]) * 0.3, z = p[2] * 0.4 + (u[2] + v[2]) * 0.3; const m = W.at(Math.atan2(x0, z), p[1]) + off, d = Math.hypot(x0, z); if (d < m) { x0 *= m / d; z *= m / d; } p[0] = x0; p[2] = z; }
  return P.map((p) => { const a = Math.atan2(p[0], p[2]); return { p: [W.cx + p[0], p[1], W.cz + p[2]], n: W.nor(a, p[1]), a, y: p[1] }; });
}
const NK = byHeight([[1.45, 'chest'], [1.54, 'neck']]);
const pendW = (p) => { const t = p[2] > -0.01 ? sstep(1.455, 1.4, p[1]) * sstep(-0.01, 0.03, p[2]) : 0; return t > 0.999 ? [['pend', 1]] : NK(p[1]).map(([b, w]) => [b, w * (1 - t)]).concat([['pend', t]]); };
const frontOf = (P) => P[(P.length - 1) / 2];
// a pendant below a point of the chest, facing forwards
function hangOn(M, q, W, e, name, s, cell, w, o = {}) {
  const top = o.gap ?? 0.004, a = Math.atan2(e.p[0] - W.cx, e.p[2] - W.cz), cy = e.p[1] - top - s, th = q ? 0.004 : 0.003, z = Math.max(W.pt(a, cy, th)[2], W.pt(a, cy - s * 0.7, th)[2], W.pt(a, cy + s * 0.7, th)[2] - 0.004, e.p[2] - 0.006), c = [e.p[0], cy, z], v = norm(sub(e.p, [c[0], cy, z])), n = norm(cross([1, 0, 0], v)), u = cross(v, n);
  charm(M, q, name, c, u, v, n[2] < 0 ? scl(n, -1) : n, s, w, cell, o.uv);
  if (q) torus(M, add(e.p, scl(v, -top * 0.4)), n, v, 0.0034, 0.0009, w, 8, 4);
  return c;
}
const BIG = { kunai: 0.034, sword: 0.032, dagger: 0.03, spear: 0.026, tag: 0.026, cross: 0.022, fleur: 0.024, wings: 0.026, heart: 0.017, lock: 0.0155, star: 0.017, spark: 0.017, coin: 0.014, skull: 0.018, bat: 0.026, spider: 0.024, stone: 0.014, web: 0.022, ankh: 0.02, venus: 0.018, bones: 0.022, snake: 0.022, coffin: 0.02, key: 0.022, razor: 0.018, bow: 0.02, cherry: 0.019, pin: 0.024, cuffs: 0.026, ballp: 0.012, rose: 0.018 };
const sizeP = (n, q) => (BIG[n] || 0.02) * (q ? 1 : 1.15);
// strands hanging straight down from a point: s long
const drop = (M, q, W, e, s, f, w, o = {}) => { const n = q ? 6 : 1, P = []; for (let i = 0; i <= n; i++) { const y = e.p[1] - (s * i) / n, a = Math.atan2(e.p[0] - W.cx, e.p[2] - W.cz), g = W.pt(a, y, 0.0035), d = Math.hypot(e.p[0] - W.cx, e.p[2] - W.cz), dg = Math.hypot(g[0] - W.cx, g[2] - W.cz), k = Math.max(1, dg / d); P.push({ p: [W.cx + (e.p[0] - W.cx) * k, y, W.cz + (e.p[2] - W.cz) * k], n: [Math.sin(a), 0, Math.cos(a)] }); } strand(M, q, P, f, () => w, { seg: 1, ...o }); return P[n]; };

function buildNeck(M, sex, q, f, G, env) {
  const W = chestW(env), z = sizeOf(f), n = has(f, 'l5') ? 5 : has(f, 'l4') ? 4 : has(f, 'l3') ? 3 : has(f, 'l2') ? 2 : 1, low = has(f, 'long') ? 1.225 : has(f, 'short') ? 1.402 : 1.33, off = 0.0025 + 0.0016 * z;
  const LW = (p) => pendW(p), nn = q ? n : Math.min(3, n);
  for (let i = 0; i < nn; i++) {
    const yB = nn === 1 ? low : lerp(low, 1.425, i / (nn - 1)) + (i % 2 ? 0.006 : 0), P = loop(W, yB, off + 0.0012 * i, q, 0.053 + 0.0015 * i, yB > 1.39 ? 1.2 : yB > 1.29 ? 1.6 : 2.1), kinds = f.split(' ');
    let ff = f; if (nn > 1 && i) ff = has(f, 'mixed') || n > 2 ? ['curb', 'box fine', 'cable', 'ball fine', 'curb fine'][(i + kinds.length) % 5] : f;
    if (has(f, 'mixed') && !i && q) { const h = Math.floor(P.length / 2); strand(M, q, P.slice(0, h + 1), 'curb heavy', LW); strand(M, q, P.slice(h), 'rings', LW); } else strand(M, q, P, ff, LW, { seg: 11, size: nn > 1 && q ? sizeOf(ff) * (i ? 0.85 : 1) : undefined });
    const e = frontOf(P), g = G[i] || (has(f, 'webheart') ? G[0] : null), w1 = [['pend', 1]];
    if (i < G.length || (i === 0 && g)) { if (G[i]) hangOn(M, q, W, e, G[i], sizeP(G[i], q) * (z > 1.2 ? 1.2 : 1) * (i ? 0.8 : 1), i, w1); }
    if (!i && q) {
      const v = [0, 1, 0], u = [1, 0, 0], fr = e.n;
      if (has(f, 'skulls')) for (const x of [-2, -1, 0, 1, 2]) { const j = (P.length - 1) / 2 + x * 3, s = P[j]; charm(M, q, 'skull', add(s.p, scl(s.n, 0.006)), norm(cross(v, s.n)), v, s.n, 0.0125, w1, 0); }
      if (has(f, 'plate')) { const s = P[(P.length - 1) / 2 + 2]; for (const k of [0, 5]) { const t = P[(P.length - 1) / 2 + 2 + k], d = norm(sub(P[(P.length - 1) / 2 + 3 + k].p, P[(P.length - 1) / 2 + 1 + k].p)), b = cross(t.n, d); M.box(add(t.p, scl(t.n, 0.001)), [0.0115, 0.0085, 0.0036], MET(0.4, 0.2), LW(t.p), d, b); } void s; }
      if (has(f, 'clip')) { const s = P[(P.length - 1) / 2 + 5], d = norm(sub(P[(P.length - 1) / 2 + 6].p, P[(P.length - 1) / 2 + 4].p)), b = cross(s.n, d); link(M, add(s.p, scl(s.n, 0.002)), d, b, 0.03, 0.013, 0.0019, LW(s.p), { n: 12, nc: 5, e: 1.6 }); if (!G.length) torus(M, add(e.p, [0, -0.008, 0.002]), u, norm(cross(fr, u)), 0.008, 0.0016, w1, 12, 5); }
      if (has(f, 'ring')) torus(M, add(e.p, [0, -0.009, 0.001]), u, norm(cross(fr, u)), 0.0105, 0.0019, w1, 14, 5);
      if (has(f, 'toggle') && !G.length) { torus(M, add(e.p, [0, -0.004, 0.001]), u, norm(cross(fr, u)), 0.0068, 0.0014, w1, 12, 5); rod(M, add(e.p, [-0.011, -0.004, 0.004]), add(e.p, [0.011, -0.004, 0.004]), 0.0014, 0.0014, w1, 6); }
    }
  }
}
// round the neck itself: chain chokers
function buildChain0(M, sex, q, f, G, env) {
  const N = neckW(env), W = chestW(env), z = sizeOf(f), y = (a) => 1.493 - 0.007 * Math.cos(a), m = q ? 40 : 10, L = []; for (let i = 0; i <= m; i++) { const a = Math.PI - (i / m) * TAU; L.push([a, y(a)]); }
  const P = lay(N, L, 0.0016 + 0.0024 * z, false, 6); P[m] = P[0]; const w = () => [['neck', 1]], wd = [['neck', 0.55], ['pend', 0.45]], e = P[m / 2], n = has(f, 'l4') ? 4 : has(f, 'l3') ? 3 : has(f, 'l2') ? 2 : 1;
  strand(M, q, P, f, w, { seg: 10, out: kindOf(f) === 'spikel' ? (s) => norm(add(s.n, [0, -0.25, 0])) : null });
  for (let i = 1; i < (q ? n : Math.min(2, n)); i++) strand(M, q, loop(W, 1.462 - 0.03 * i, 0.0035, q, 0.052 + 0.002 * i, 1.1), has(f, 'rope') ? 'rope' : ['cable', 'curb fine', 'box fine'][i % 3], pendW, { seg: 10 });
  if (q) {
    const pt = (a, dy = 0) => { const p = N.pt(a, y(a) + dy, 0.004 + 0.0024 * z); return { p, n: norm([Math.sin(a), 0, Math.cos(a)]) }; };
    if (has(f, 'fringe')) for (let i = -5; i <= 5; i++) { const s = pt(i * 0.21), l = 0.018 + 0.022 * (1 - Math.abs(i) / 5.5), b = drop(M, q, W, s, l, 'cable fine', wd, { size: 0.55 }); if (has(f, 'spikes')) cone(M, b.p, [0, -1, 0], 0.013, 0.0022, wd, 6); else if (i % 2 === 0) ball(M, b.p, 0.0026, wd, MET, 4, 6); }
    if (has(f, 'drop')) { const b = drop(M, q, W, e, 0.062, 'cable fine', wd, { size: 0.6 }); if (!G.length) cone(M, b.p, [0, -1, 0], 0.016, 0.0024, wd, 6); else { hangOn(M, q, W, b, G[0], sizeP(G[0], 1) * 0.85, 0, wd); G = []; } }
    if (has(f, 'ring')) torus(M, add(e.p, [0, -0.009, 0.002]), [1, 0, 0], [0, 1, 0], 0.0095, 0.0018, wd, 14, 5);
    if (has(f, 'rings')) for (const s of [-1, 1]) { const c = pt(s * 0.62, -0.002); torus(M, add(c.p, scl(c.n, 0.002)), norm(cross([0, 1, 0], c.n)), [0, 1, 0], 0.0145, 0.0021, [['neck', 1]], 16, 5); }
    if (has(f, 'drape')) { const R = [], a0 = 0.6; for (let i = 0; i <= 12; i++) { const a = lerp(-a0, a0, i / 12), yy = 1.482 - 0.03 * (1 - (a / a0) ** 2); R.push({ p: W.pt(a, yy, 0.004), n: W.nor(a, yy) }); } strand(M, q, R, 'cable', () => wd); }
    if (has(f, 'charms')) for (let i = -3; i <= 3; i++) if (i) { const s = pt(i * 0.26, -0.004); if (i % 2) ball(M, add(s.p, [0, -0.008, 0]), 0.0042, wd, MET, 5, 8); else hangOn(M, q, W, s, 'star', 0.009, 0, wd); }
    if (has(f, 'clip')) { const s = pt(-0.7); link(M, add(s.p, scl(s.n, 0.003)), norm(cross([0, 1, 0], s.n)), [0, 1, 0], 0.026, 0.012, 0.0018, [['neck', 1]], { n: 12, nc: 5, e: 1.6 }); }
  }
  G.slice(0, 1).forEach((g) => hangOn(M, q, W, e, g, sizeP(g, q) * 0.9, 0, wd));
}

// ---------------------------------------------------------------- leather bands with metal on them
// S(a, y): { p, n } on the band; h: half its height, y0 its middle
function studs(M, q, f, S, y0, h, w, len, k = 1) {
  const T = (a, y) => { const e = S(a, y), t = norm(sub(S(a + 0.03, y).p, S(a - 0.03, y).p)); return { ...e, t, b: norm(cross(e.n, t)) }; };
  const round = (d, fn, y, a0 = 0, gap = 0) => { const n = Math.max(3, Math.floor(len / d)); for (let i = 0; i < n; i++) { const a = -Math.PI + ((i + 0.5) / n) * TAU + a0; if (gap && Math.abs(a) < gap) continue; fn(T(a, y), i); } };
  const rows = (n) => Array.from({ length: n }, (_, i) => y0 + (n === 1 ? 0 : lerp(h * (1 - 0.92 / n), -h * (1 - 0.92 / n), i / (n - 1))));
  const N = has(f, 'pyr3') || has(f, 'round3') || has(f, 'spike3') ? 3 : has(f, 'pyr2') ? 2 : 1, gap = has(f, 'ring') || has(f, 'strap') ? 0.3 : 0;
  if (!q) { if (/\b(spike|cone|spike3)\b/.test(f)) for (let i = 0; i < 9; i++) { const e = T(-2.4 + i * 0.6, y0); cone(M, e.p, e.n, (has(f, 'cone') && !has(f, 'spike') ? 0.009 : 0.016) * k, 0.0042 * k, w, 4); } return; }
  if (/\bpyr\d?\b/.test(f)) { const s = Math.min(h * 0.86 / N, 0.0062 * k); for (const y of rows(N)) round(s * 2.25, (e) => pyr(M, e.p, e.t, e.b, e.n, s, s * 0.85, w), y, 0, gap); }
  if (/\bround3?\b/.test(f)) { const s = Math.min(h * 0.8 / N, 0.0058 * k); for (const y of rows(N)) round(s * 2.5, (e) => dome(M, e.p, e.t, e.b, e.n, s, s * 0.7, w), y, 0, gap); }
  if (has(f, 'spike')) { round(0.021 * k, (e) => { dome(M, e.p, e.t, e.b, e.n, 0.0052 * k, 0.002, w); cone(M, e.p, e.n, 0.021 * k, 0.0044 * k, w, 8); }, y0, 0, gap); if (has(f, 'cone')) for (const y of [y0 + h * 0.62, y0 - h * 0.62]) round(0.021 * k, (e) => dome(M, e.p, e.t, e.b, e.n, 0.0034 * k, 0.003 * k, w), y, Math.PI / Math.max(3, Math.floor(len / (0.021 * k))), gap); }
  else if (has(f, 'spike3')) rows(3).forEach((y, r) => round(0.0175 * k, (e) => cone(M, e.p, e.n, 0.0125 * k, 0.0039 * k, w, 7), y, r % 2 ? 0.2 : 0, gap));
  else if (has(f, 'cone')) round(0.0135 * k, (e) => cone(M, e.p, e.n, 0.0095 * k, 0.0052 * k, w, 8), y0, 0, gap);
  if (has(f, 'star')) round(0.028 * k, (e) => charm(M, 1, 'star', add(e.p, scl(e.n, 0.0012)), e.t, e.b, e.n, Math.min(0.0095 * k, h * 0.85), w, 3), y0);
  if (has(f, 'razor')) round(0.027 * k, (e) => charm(M, 1, 'razor', add(e.p, scl(e.n, 0.0012)), e.t, e.b, e.n, Math.min(0.0112 * k, h * 1.3), w, 3), y0);
  if (has(f, 'grommet')) for (const y of has(f, 'pyr3') ? [y0] : [y0 + h * 0.45, y0 - h * 0.45]) round(0.02 * k, (e) => torus(M, add(e.p, scl(e.n, has(f, 'pyr3') ? 0.004 : 0.0008)), e.t, e.b, 0.0045 * k, 0.0014 * k, w, 8, 4), y);
  if (has(f, 'chain')) for (const y of h > 0.02 ? [y0 + h * 0.6, y0 + h * 0.2, y0 - h * 0.2, y0 - h * 0.6] : [y0]) { const P = []; for (let i = 0; i <= 28; i++) { const a = -Math.PI + (i / 28) * TAU, e = S(a, y); P.push({ p: add(e.p, scl(e.n, 0.0024)), n: e.n }); } strand(M, 1, P, 'curb', () => w, { size: 0.85 }); }
}
// the band itself round a wrap: heights y0 +- h
function band(M, q, W, y0, h, off, w, o = {}) {
  const nc = o.nc || (q ? 32 : 10), th = q ? 0.0022 : 0, H = q ? [[h * 0.98, 0], [h, th], [0, th * 1.15], [-h, th], [-h * 0.98, 0]] : [[h, 0.001], [-h, 0.001]];
  // the leather keeps its own round shape: the widest part under it, pulled over the dips
  const R = []; for (let j = 0; j < nc; j++) { const a = -Math.PI + (j / nc) * TAU; R.push(Math.max(W.at(a, y0 + h * 0.7), W.at(a, y0), W.at(a, y0 - h * 0.7)) + off); }
  for (let k = 0; k < 4; k++) for (let j = 0; j < nc; j++) R[j] = Math.max(R[j], (R[(j + 1) % nc] + R[(j + nc - 1) % nc]) / 2);
  const rad = (a) => { const u = ((a + Math.PI) / TAU) * nc, i = Math.floor(u), t = u - i, g = (k) => R[((k % nc) + nc) % nc]; return lerp(g(i), g(i + 1), t); }, dip = o.dip || (() => 0);
  M.grid(H.length - 1, nc, (i, j) => { const a = -Math.PI + (j / nc) * TAU, r = rad(a) + H[i][1]; return { p: [W.cx + Math.sin(a) * r, y0 + H[i][0] + dip(a), W.cz + Math.cos(a) * r], uv: tileAt(JT.b, j / nc, 0.5 - 0.5 * (H[i][0] / h)), w, part: X }; }, { ref: [W.cx, y0, W.cz] });
  const S = (a, y) => { const r = rad(a) + th * 1.1; return { p: [W.cx + Math.sin(a) * r, y + dip(a), W.cz + Math.cos(a) * r], n: norm(cross(sub([Math.sin(a + 0.1) * rad(a + 0.1), 0, Math.cos(a + 0.1) * rad(a + 0.1)], [Math.sin(a - 0.1) * rad(a - 0.1), 0, Math.cos(a - 0.1) * rad(a - 0.1)]), [0, 1, 0])) }; };
  let len = 0; for (let j = 0; j < nc; j++) len += Math.hypot(...sub(S(-Math.PI + ((j + 1) / nc) * TAU, y0).p, S(-Math.PI + (j / nc) * TAU, y0).p));
  return { S, len };
}
const buckle = (M, S, a, y, h, w) => { const e = S(a, y), t = norm(cross([0, 1, 0], e.n)), c = add(e.p, scl(e.n, 0.0022)); wire(M, (s) => { const q = s * TAU + 0.4, x = Math.cos(q), z = Math.sin(q); return add(c, add(scl(t, Math.sign(x) * Math.pow(Math.abs(x), 0.45) * h * 0.95), [0, Math.sign(z) * Math.pow(Math.abs(z), 0.45) * h * 1.22, 0])); }, 0.0013, 12, 4, w); rod(M, add(c, scl(t, -h * 0.9)), add(add(c, scl(t, h * 0.95)), scl(e.n, 0.001)), 0.001, 0.001, w, 4); };

function buildChoker(M, sex, q, f, G, env) {
  const N = neckW(env), W = chestW(env), wide = has(f, 'wide'), h = wide ? 0.0135 : has(f, 'velvet') ? 0.007 : 0.0095, w = [['neck', 1]], wd = [['neck', 0.6], ['pend', 0.4]], y0 = wide ? 1.4985 : 1.503;
  const { S, len } = band(M, q, N, y0, h, 0.0012, w, { dip: (a) => -0.005 * Math.cos(a) });
  studs(M, q, f, S, y0, h, w, len);
  const e = S(0, y0 - h * 0.8);
  if (q) {
    if (has(f, 'ring')) { const c = S(0, y0 - h * 0.35), k = has(f, 'fringe') ? 0.009 : 0.0125; M.box(add(c.p, [0, h * 0.35, 0.0012]), [0.0036, h * 0.7, 0.0018], LEA(0.3, 0.4), w); torus(M, add(c.p, [0, -k * 0.9, 0.004]), [1, 0, 0], norm([0, 1, 0.12]), k, 0.0019, wd, 16, 6); }
    if (wide && has(f, 'leather')) for (const s of [-1, 1]) buckle(M, S, s * 1.15, y0, 0.008, w);
    if (has(f, 'fringe')) for (let i = -4; i <= 4; i++) { const s = S(i * 0.24, y0 - h * 0.9); drop(M, q, W, { p: add(s.p, scl(s.n, 0.002)) }, 0.05 - 0.004 * Math.abs(i), 'cable', wd, { size: 0.8 }); }
    if (has(f, 'drape')) for (const [k, d] of [[0.95, 0.055], [0.55, 0.1]]) { const R = []; for (let i = 0; i <= 14; i++) { const a = lerp(-k, k, i / 14), yy = y0 - h - d * (1 - (a / k) ** 2); R.push({ p: W.pt(a, yy, 0.004), n: W.nor(a, yy) }); } strand(M, q, lay(W, R.map((r, i) => [lerp(-k, k, i / 14), r.p[1]]), 0.004, false, 8), 'cable', () => wd); }
  } else if (has(f, 'fringe') || has(f, 'drape')) { const c = S(0, y0 - h); M.grid(1, 1, (i, j) => ({ p: add(W.pt((j - 0.5) * 1.6, y0 - h - i * 0.04, 0.004), [0, 0, 0]), uv: tileAt(JT.l, j, i), w: wd, part: X }), { dir: [0, 0, 1] }); void c; }
  if (G[0]) { const s = sizeP(G[0], q); if (G[0] === 'stone') charm(M, q, 'stone', add(S(0, y0 - h * (wide ? 0.1 : 0.9)).p, [0, 0, 0.002]), [1, 0, 0], [0, 1, 0], [0, 0, 1], s, wd, 0); else hangOn(M, q, W, e, G[0], s * 1.15, 0, wd, { gap: 0.002 }); }
}
function buildBolo(M, sex, q, f, G, env) {
  const W = chestW(env), yS = 1.33, w = pendW, f1 = q ? 'braid' : 'braid';
  for (const s of [-1, 1]) {
    const L = []; for (let i = 0; i <= 5; i++) L.push([s * lerp(Math.PI, 1.35, i / 5), 1.47]);
    for (let i = 1; i <= 10; i++) { const t = i / 10, y = lerp(1.465, yS, t), x = 0.052 * (1 - t) * (1 - 0.2 * t) + 0.004; let a = 0.5; for (let n = 0; n < 6; n++) a = Math.asin(clamp01(x / W.at(a, y))); L.push([s * a, y]); }
    for (let i = 1; i <= 5; i++) { const y = yS - 0.028 * i, x = 0.004 + 0.0035 * i; L.push([s * Math.asin(clamp01(x / W.at(0, y))), y]); }
    const P = lay(W, L, 0.004, false, 8); strand(M, q, P, f1, w, { size: 0.8, seg: 8 }); if (q) { const e = P[P.length - 1].p; cone(M, add(e, [0, 0.006, 0]), [0, -1, 0], 0.036, 0.0042, [['pend', 1]], 8); }
  }
  const s = 0.021 * (q ? 1 : 1.1); charm(M, q, G[0] || 'coin', add(W.pt(0, yS, 0.0095), [0, 0, 0]), [1, 0, 0], [0, 1, 0], [0, 0, 1], s, [['pend', 1]], 0);
}

// ---------------------------------------------------------------- at the hip
const HP = [['hips', 0.5], ['hang', 0.5]];
const hipLine = (W, a0, a1, y0, y1, sag, off, n, top) => { const L = []; for (let i = 0; i <= n; i++) { const u = i / n; L.push([lerp(a0, a1, u), lerp(y0, y1, u) - sag * (1 - Math.pow(Math.abs(2 * u - 1), 2.2))]); } const P = lay(W, L, off, false, 12); if (top) for (const e of P) if (e.y > top.y) { const m = top.W.at(e.a, e.y) - 0.0075, d = Math.hypot(e.p[0] - W.cx, e.p[2] - W.cz); if (d > m) { e.p[0] = W.cx + (e.p[0] - W.cx) * m / d; e.p[2] = W.cz + (e.p[2] - W.cz) * m / d; } } return P; };
// a long top hanging over it: how far off the body, and where it ends
const over = (e) => (e.long && e.top ? once(e, 'over', () => { let y = 9; for (let i = 0; i < e.top.n; i++) if (Math.abs(e.top.pos[i * 3]) < 0.16) y = Math.min(y, e.top.pos[i * 3 + 1]); return { W: new Wrap(0, -0.004, 0.7, 1.06).add(e.top, ARMS, 0.3), y: y + 0.006 }; }) : null);
function buildHip(M, sex, q, f, G, env) {
  const W = hipW(env), z = sizeOf(f), two = has(f, 'two'), n = q ? 22 : 6;
  const w = (p, u) => { const s = Math.sin(clamp01(u) * Math.PI); return [['hips', 1 - 0.85 * s], ['hang', 0.55 * s], ['thR', 0.3 * s]]; };
  const A = [[0.72, 2.45, has(f, 'cuffs') ? 0.12 : 0.15]]; if (two) A.push([0.8, 2.36, 0.085]);
  A.forEach(([a0, a1, sg], k) => {
    const sag = sg + (env.long ? 0.045 : 0);
    const P = hipLine(W, a0, a1, 0.962, 0.955, sag, 0.0042 + 0.002 * z, n, over(env));
    // seen from afar it lies on trousers it was not measured for: a little clear of them
    if (!q) P.forEach((e, i) => { e.p = add(e.p, scl(e.n, 0.004 + 0.015 * Math.sin((i / n) * Math.PI))); });
    if (has(f, 'cuffs') && q) { strand(M, q, P.slice(0, 9), f, (p, u) => w(p, u * 0.36)); strand(M, q, P.slice(14), f, (p, u) => w(p, 0.64 + u * 0.36)); for (const j of [9, 13]) { const e = P[j], t = norm(sub(P[j + 1].p, P[j - 1].p)); torus(M, add(e.p, scl(e.n, 0.003)), t, norm(cross(e.n, t)), 0.0195, 0.0026, w(e.p, j / n), 18, 5); M.box(add(P[j].p, add(scl(t, j === 9 ? 0.02 : -0.02), scl(e.n, 0.003))), [0.0095, 0.007, 0.0034], MET(0.4, 0.2), w(e.p, j / n), t, norm(cross(e.n, t))); } strand(M, q, P.slice(10, 13), 'cable', (p, u) => w(p, 0.45 + 0.12 * u)); }
    else strand(M, q, P, f, w, { seg: 6 });
    if (q) {
      // a hook at the belt loop, a ring at the other end
      const e = P[0], t = norm(sub(P[1].p, P[0].p)); link(M, add(e.p, scl(e.n, 0.003)), t, norm(cross(e.n, t)), 0.031, 0.0125, 0.002, w(e.p, 0), { n: 12, nc: 5, e: 1.6 });
      const g = P[n], b = norm(sub(P[n].p, P[n - 1].p)); torus(M, add(g.p, scl(g.n, 0.003)), b, norm(cross(g.n, b)), 0.0088, 0.0016, w(g.p, 1), 12, 5);
      if (!k && has(f, 'strap')) M.box(add(P[1].p, scl(P[1].n, 0.004)), [0.024, 0.0085, 0.002], LEA(0.4, 0.4), w(P[1].p, 0.1), t, norm(cross(e.n, t)));
      if (!k && has(f, 'plate')) { const m = P[11], d = norm(sub(P[12].p, P[10].p)); M.box(add(m.p, scl(m.n, 0.004)), [0.036, 0.0105, 0.0016], MET(0.5, 0.22), w(m.p, 0.5), d, norm(cross(m.n, d))); }
      const C = has(f, 'crosses') || has(f, 'charms') ? [4, 8, 11, 14, 18] : G.length ? [11] : [];
      if (!k && G.length) for (const j of C) { const s = P[j], d = w(s.p, j / n), h = sizeP(G[0], 1) * (C.length > 1 ? 0.75 : 1.1), r = norm(cross([0, 1, 0], s.n)), y = s.p[1] - 0.005 - h, a = Math.atan2(s.p[0] - W.cx, s.p[2] - W.cz), c = W.pt(a, y, 0.006), o = add(s.p, [0, -0.005 - h, 0]); charm(M, q, G[0], Math.hypot(c[0], c[2]) > Math.hypot(o[0], o[2]) ? c : o, r, [0, 1, 0], s.n, h, d, 0); torus(M, add(s.p, [0, -0.004, 0]), r, [0, 1, 0], 0.0036, 0.0009, d, 8, 4); }
    } else if (!k && G.length) { const s = P[3], r = norm(cross([0, 1, 0], s.n)); charm(M, 0, G[0], add(s.p, [0, -0.026, 0]), r, [0, 1, 0], s.n, 0.022, w(s.p, 0.5), 0); }
  });
}
function buildKeys(M, sex, q, f, G, env) {
  const W = hipW(env), a = 1.02, dy = env.long ? 0.05 : 0, w = [['hang', 0.8], ['thR', 0.2]], P = (y, r = 0.006) => W.pt(a, y, r), out = norm([Math.sin(a), 0, Math.cos(a)]), r = norm(cross([0, 1, 0], out)), far = (y1, d) => { const y = y1 - dy; let k = 0; for (let v = 0.955; v >= y - 0.01; v -= 0.012) k = Math.max(k, W.at(a, v)); const t = over(env); let R = k + d; if (t && y > t.y) R = Math.min(R, t.W.at(a, y) - 0.008); return [W.cx + Math.sin(a) * R, y, W.cz + Math.cos(a) * R]; };
  void P;
  if (q) { link(M, far(0.944, 0.006), [0, 1, 0], out, 0.034, 0.0145, 0.0021, [['hips', 0.4], ['hang', 0.6]], { n: 12, nc: 5, e: 1.6 }); torus(M, far(0.916, 0.007), r, [0, 1, 0], 0.0125, 0.0015, w, 14, 5); } else { const c = far(0.925, 0.006); M.grid(1, 1, (i, j) => ({ p: add(c, add(scl(r, (j - 0.5) * 0.011), [0, 0.03 - 0.06 * i, 0])), uv: tileAt(JT.l, i, j), w, part: X }), { dir: out }); }
  if (has(f, 'strap') && q) { const c = far(0.876, 0.007); M.box(c, [0.0095, 0.03, 0.002], LEA(0.4, 0.4), w, r, [0, 1, 0]); torus(M, add(c, [0, -0.036, 0]), r, [0, 1, 0], 0.0095, 0.0016, w, 12, 5); }
  if (has(f, 'rings') && q) { const L = []; for (let i = 0; i <= 5; i++) L.push({ p: far(0.904 - i * 0.02, 0.007), n: out }); strand(M, q, L, 'rings', () => w, { size: 0.75 }); link(M, far(0.788, 0.007), [0, 1, 0], out, 0.028, 0.012, 0.0018, w, { n: 12, nc: 5 }); }
  const base = has(f, 'strap') ? 0.838 : 0.904;
  G.forEach((g, i) => { const m = G.length, s = sizeP(g, q) * 1.05, x = (i - (m - 1) / 2) * 0.023, l = [0.03, 0.016, 0.044][i % 3], y = base - l - s, c = add(far(y, 0.009 + 0.003 * (i % 2)), scl(r, x)), t = add(far(base, 0.008), scl(r, x * 0.3)), b = add(c, [0, s, 0]); if (q) strand(M, q, [{ p: t, n: out }, { p: mix(t, b, 0.5), n: out }, { p: b, n: out }], 'cable fine', () => w, { size: 0.6 }); charm(M, q, g, c, r, [0, 1, 0], out, s, w, i); });
}
function buildChbelt(M, sex, q, f, G, env) {
  const W = waistW(env), y = (a) => 0.956 - 0.012 * Math.cos(a), n = q ? 56 : 12, L = []; for (let i = 0; i <= n; i++) { const a = Math.PI - (i / n) * TAU; L.push([a, y(a)]); }
  const P = lay(W, L, 0.006, false, 6); P[n] = P[0]; const w = () => [['hips', 1]], g = G[0], wd = [['hips', 0.7], ['hang', 0.3]];
  if (has(f, 'links') && q) {
    // plates joined by rings
    const m = 15; for (let i = 0; i < m; i++) { const a = -Math.PI + ((i + 0.5) / m) * TAU, e = { p: W.pt(a, y(a), 0.008), n: norm([Math.sin(a), 0, Math.cos(a)]) }, r = norm(cross([0, 1, 0], e.n)); charm(M, q, g, e.p, r, [0, 1, 0], e.n, g === 'bat' ? 0.019 : 0.0175, [['hips', 1]], 0); const b = a + Math.PI / m, c = W.pt(b, y(b), 0.007), o = norm([Math.sin(b), 0, Math.cos(b)]); torus(M, c, norm(cross([0, 1, 0], o)), [0, 1, 0], 0.0085, 0.0015, [['hips', 1]], 12, 5); }
  } else strand(M, q, P, f, w, { seg: 12 });
  const swag = (k, d) => { const R = []; for (let i = 0; i <= (q ? 16 : 4); i++) { const a = lerp(-k, k, i / (q ? 16 : 4)); R.push([a, y(a) - d * (1 - (a / k) ** 2)]); } const Z = lay(W, R, 0.007, false, 8); strand(M, q, Z, 'curb', () => wd, { size: 0.85, seg: 4 }); return Z; };
  const Z = []; if (has(f, 'l3')) { Z.push(swag(1.3, 0.05)); if (q) Z.push(swag(1.5, 0.1)); }
  if (q && has(f, 'charms') && g) { const B = Z.length ? Z[0] : P.slice(18, 39); for (let i = 1; i < 8; i++) { const e = B[Math.round((i / 8) * (B.length - 1))], s = 0.016, r = norm(cross([0, 1, 0], e.n)); charm(M, q, g, add(e.p, add([0, -0.006 - s, 0], scl(e.n, 0.004))), r, [0, 1, 0], norm([e.n[0], 0, e.n[2]]), s, wd, 0); } }
  if (has(f, 'drop')) { const a = 0.55, e = { p: W.pt(a, y(a), 0.008) }, H = hipW(env), b = drop(M, q, H, e, 0.13, has(f, 'l3') ? 'curb' : 'cable', [['hang', 0.8], ['thR', 0.2]]); if (g) charm(M, q, g, add(b.p, [0, -0.018, 0.002]), norm([Math.cos(a), 0, -Math.sin(a)]), [0, 1, 0], [Math.sin(a), 0, Math.cos(a)], 0.018, [['hang', 0.8], ['thR', 0.2]], 0); }
}

// ---------------------------------------------------------------- at the wrist
const sideOf = (sd) => (sd < 0 ? 'L' : 'R');
function wristAt(env) { const long = env.sl < 0.95; return { long, y: long ? (env.loose ? 0.846 : 0.888) : 0.888, yc: long ? 0.845 : 0.866 }; }
function chainRound(M, q, W, sd, y, f, G, k = 0) {
  const n = q ? 24 : 6, z = sizeOf(f), s = sideOf(sd), L = []; for (let i = 0; i <= n; i++) { const a = Math.PI - (i / n) * TAU; L.push([a, y - 0.004 * Math.sin(a) * sd + k * 0.002 * Math.cos(a)]); }
  const P = lay(W, L, 0.0022 + 0.0024 * z, false, 10); P[n] = P[0]; const w = [['lo' + s, sstep(0.84, 0.875, y)], ['hand' + s, 1 - sstep(0.84, 0.875, y)]];
  strand(M, q, P, f, () => w, { seg: 6, out: (e) => norm(add(e.n, [0, -0.3, 0])) });
  const e = P[Math.round(n * (sd > 0 ? 0.25 : 0.75))];     // the outside of the wrist
  const t = norm(cross([0, 1, 0], e.n));
  if (q && has(f, 'plate')) M.box(add(e.p, scl(e.n, 0.0016)), [0.016 * Math.min(1.1, z), 0.0052 * z, 0.0018 * z], MET(0.5, 0.2), w, t, [0, 1, 0]);
  if (q && has(f, 'clip')) link(M, add(e.p, scl(e.n, 0.002)), t, [0, 1, 0], 0.024, 0.0115, 0.0017, w, { n: 12, nc: 5, e: 1.6 });
  if (q && has(f, 'toggle')) torus(M, add(e.p, [0, -0.005, 0]), t, [0, 1, 0], 0.0062, 0.0013, w, 12, 5);
  if (G[0]) { const h = 0.0135, g = P[Math.round(n * (sd > 0 ? 0.36 : 0.64))], c = [g.p[0], g.p[1] - h - 0.004, g.p[2]], o = norm([g.n[0], 0, g.n[2]]), rr = W.at(Math.atan2(c[0] - W.cx, c[2] - W.cz), c[1]) + 0.004, rc = Math.hypot(c[0] - W.cx, c[2] - W.cz), kk = Math.max(1, rr / rc); charm(M, q, G[0], [W.cx + (c[0] - W.cx) * kk, c[1], W.cz + (c[2] - W.cz) * kk], norm(cross([0, 1, 0], o)), [0, 1, 0], o, h, w, 0); }
}
function buildCuff(M, sex, q, f, G, env) {
  const T = wristAt(env), stack = has(f, 'stack'), both = has(f, 'both');
  for (const sd of both ? [-1, 1] : [-1]) {
    const W = wristW(env, sd), s = sideOf(sd), y = T.y, h = has(f, 'wide') || has(f, 'pyr3') || has(f, 'spike3') ? 0.0225 : has(f, 'cone') && !has(f, 'spike') ? 0.0105 : 0.0165, low = y < 0.87, w = low ? [['hand' + s, 0.75], ['lo' + s, 0.25]] : [['lo' + s, 1]];
    if (stack && sd > 0) { for (const [i, k] of ['cable', 'curb', 'ball fine'].entries()) if (q || i < 1) chainRound(M, q, W, sd, T.yc + (T.long ? 0 : i * 0.0085), k, i ? [] : G, i); continue; }
    const y0 = T.long && low ? 0.85 : y + (stack ? 0.012 : 0), hh = low ? Math.min(h, 0.0125) : h, { S, len } = band(M, q, W, y0, hh, 0.0014, w, { nc: q ? 28 : 8 });
    studs(M, q, f, S, y0, hh, w, len, 0.9);
    if (q && has(f, 'strap')) { buckle(M, S, sd * 0.9, y0 + hh * 0.5, 0.0055, w); buckle(M, S, sd * 0.9, y0 - hh * 0.5, 0.0055, w); }
    if (q && G[0] && stack) { const e = S(sd * 1.5, y0); charm(M, q, G[0], add(e.p, scl(e.n, 0.002)), norm(cross([0, 1, 0], e.n)), [0, 1, 0], e.n, 0.013, w, 0); }
    if (stack && !T.long && q) chainRound(M, q, W, sd, 0.864, 'curb', [], 0);
  }
}
function buildBangle(M, sex, q, f, G, env) {
  const T = wristAt(env), sd = -1, W = wristW(env, sd), s = sideOf(sd), y = T.long ? 0.846 : 0.872, w = [['lo' + s, sstep(0.84, 0.875, y)], ['hand' + s, 1 - sstep(0.84, 0.875, y)]], n = q ? 40 : 10;
  const thick = has(f, 'thick'), hh = thick ? 0.0062 : has(f, 'band') ? 0.0042 : has(f, 'flame') ? 0.007 : 0.0032, nc = q ? 7 : 3, R = []; for (let j = 0; j <= n; j++) { const a = -Math.PI + (j / n) * TAU; R.push(Math.max(W.at(a, y + 0.008), W.at(a, y), W.at(a, y - 0.008)) + (thick ? 0.0075 : 0.0045)); }
  for (let k = 0; k < 8; k++) for (let j = 0; j <= n; j++) R[j] = Math.max(R[j], (R[(j + 1) % n] + R[(j + n - 1) % n]) / 2);
  M.grid(n, nc, (i, j) => { const a = -Math.PI + (i / n) * TAU, b = (j / nc) * TAU, wv = has(f, 'flame') ? 0.004 * Math.sin(a * 5) : 0, ht = has(f, 'flame') ? hh * (0.65 + 0.35 * Math.sin(a * 5 + 1)) : hh, r = R[i % n] + Math.cos(b) * (thick ? 0.0052 : 0.0019); return { p: [W.cx + Math.sin(a) * r, y + Math.sin(b) * ht + wv + 0.004 * Math.cos(a), W.cz + Math.cos(a) * r], uv: MET(i / n, j / nc), w, part: X }; }, { refRow: (i) => { const a = -Math.PI + ((i + 0.5) / n) * TAU; return [W.cx + Math.sin(a) * R[i % n], y, W.cz + Math.cos(a) * R[i % n]]; } });
  if (q && has(f, 'crosses')) for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.36, r = W.at(a, y) + 0.0075, o = [Math.sin(a), 0, Math.cos(a)]; charm(M, q, 'cross', [W.cx + o[0] * r, y + 0.004 * Math.cos(a), W.cz + o[2] * r], norm(cross([0, 1, 0], o)), [0, 1, 0], o, 0.0068, w, 0); }
}

// ---------------------------------------------------------------- rings on the fingers
function buildRing(M, sex, q, f, G, env) {
  const F = sex ? 0.955 : 0.948, slim = (p, sd) => [sd * SHX + (p[0] - sd * 0.165) * F, p[1], -0.01 + (p[2] + 0.01) * F];
  // finger f (0 the index), d mm down from the wrist: middle, radius; the back of the finger looks away from the body
  const at0 = (sd, i, d) => { const e = fingerAt(sex, sd, i, d); return { c: slim(e.c, sd), r: e.r * F * 0.96 + (env.glove && env.arms ? 0.0022 : 0), w: e.w, tip: e.tip, o: [sd, 0, 0], t: [0, 0, 1] }; };
  const set = has(f, 'set5') ? 5 : has(f, 'set4') ? 4 : has(f, 'set3') ? 3 : has(f, 'set2') ? 2 : 1, SP = [[-1, 2], [1, 1], [-1, 0], [1, 3], [-1, 3]], big = has(f, 'big') ? 1.25 : 1;
  if (has(f, 'nail')) { // claws over the finger tips of the left hand
    for (let i = 0; i < 4; i++) { const e = at0(-1, i, 175), tip = e.tip, n = q ? 6 : 2, nc = q ? 10 : 4; M.grid(n, nc, (r, j) => { const t = r / n, a = (j / nc) * TAU, y = lerp(tip + 0.022, tip - 0.016, t), rr = (e.r * 0.92 + 0.0008) * Math.pow(1 - t, 0.45), cx = e.c[0] + (0.0004 + 0.0075 * t * t); return { p: [cx + Math.cos(a) * rr, y, e.c[2] + Math.sin(a) * rr * 1.05], uv: MET(t, j / nc), w: e.w, part: X }; }, { refRow: (r) => [e.c[0] + 0.0004 + 0.0075 * ((r + 0.5) / n) ** 2, lerp(tip + 0.022, tip - 0.016, (r + 0.5) / n), e.c[2]] }); }
    return;
  }
  for (let m = 0; m < set; m++) {
    const [sd, i] = SP[m], e = at0(sd, i, [115, 119, 113, 99][i]), top = add(e.c, scl(e.o, e.r + 0.0012)), v = [0, 1, 0], w = e.w, kind = m === 0 || !(set > 1) ? f : has(f, 'spike') ? (m % 2 ? 'claw' : 'spike') : has(f, 'cathedral') ? ['cathedral', 'cross', 'band', 'spine', 'claw'][m] : ['skull', 'band', 'cross', 'claw', 'band'][(m + (has(f, 'stone') ? 1 : 0)) % 5];
    if (!q) { M.grid(1, 5, (r, j) => { const a = (j / 5) * TAU, R = e.r + 0.0012; return { p: add(e.c, [Math.cos(a) * R, 0.0032 - r * 0.0064, Math.sin(a) * R * 1.04]), uv: MET(j / 5, 0.1 + 0.5 * r), w, part: X }; }, { ref: e.c }); continue; }
    const hb = has(kind, 'band') || has(kind, 'razor') || has(kind, 'skulls') ? 0.0033 * big : has(kind, 'ball') ? 0.0009 : 0.0017 * big, n = 16, sn = has(kind, 'snake'), tn = sn ? 2 : 1.7, sp = sn || has(kind, 'ball') ? 0.0065 : 0;
    // the hoop: a flat wire, open and wound for snakes
    M.grid(sp ? 26 : n, 6, (r, j) => { const u = r / (sp ? 26 : n), a = u * TAU * (sp ? tn : 1), b = (j / 6) * TAU, R = e.r + 0.0009 + Math.cos(b) * 0.0011, y = Math.sin(b) * hb * (sp ? 1.3 : 1) + (sp ? (u - 0.5) * sp * 2 : 0); return { p: add(e.c, [Math.cos(a) * sd * R, y, Math.sin(a) * R * 1.04]), uv: MET(u, j / 6), w, part: X }; }, { refRow: (r) => { const u = (r + 0.5) / (sp ? 26 : n), a = u * TAU * (sp ? tn : 1); return add(e.c, [Math.cos(a) * sd * (e.r + 0.0009), sp ? (u - 0.5) * sp * 2 : 0, Math.sin(a) * (e.r + 0.0009) * 1.04]); } });
    const c = (name, s, uv, cell = 0) => charm(M, 1, name, add(top, scl(e.o, 0.0012)), scl(e.t, sd), v, e.o, s * big, w, cell, uv);
    if (has(kind, 'skull') || has(kind, 'signet')) { if (has(kind, 'signet')) c('coin', 0.0085); M.grid(5, 8, (r, j) => { const p = (r / 5) * Math.PI, a = (j / 8) * TAU, s = 0.0072 * big, y = Math.cos(p) * s * 1.2, rr = Math.sin(p) * s * (y < -0.002 ? 0.72 : 1); return { p: add(top, [sd * (0.001 + Math.cos(a) * rr * 0.72), y, Math.sin(a) * rr]), uv: [JT.c(0)[0] + 0.125 + Math.sin(a) * Math.sin(p) * 0.11 * (Math.cos(a) < -0.2 ? 1.05 : 1), JT.c(0)[1] + 0.15 - Math.cos(p) * 0.135], w, part: X }; }, { ref: top }); }
    if (has(kind, 'skulls')) for (let j = 0; j < 9; j++) { const a = (j / 9) * TAU, o = [Math.cos(a) * sd, 0, Math.sin(a)]; charm(M, 1, 'skull', add(e.c, scl(o, e.r + 0.0026)), norm(cross(v, o)), v, o, 0.0033, w, 0); }
    if (has(kind, 'cross') || has(kind, 'crosses')) c(has(f, 'fleur') ? 'fleur' : 'cross', has(kind, 'band') ? 0.0055 : 0.0115, MET, 3);
    if (has(kind, 'fleur')) c('fleur', 0.0125, MET, 3);
    if (has(kind, 'cathedral')) { c('fleur', 0.0145, MET, 3); if (has(f, 'stone')) ball(M, add(top, scl(e.o, 0.003)), 0.0036, w, SEC, 5, 8); }
    else if (has(kind, 'stone')) { const R = 0.0062 * big; ball(M, add(top, scl(e.o, 0.0006)), R, w, SEC, 7, 10, 1.15); torus(M, add(top, scl(e.o, 0.0008)), e.t, v, R * 1.04, 0.0011, w, 14, 4); }
    if (has(kind, 'coffin')) c('coffin', 0.0105, MET, 3);
    if (has(kind, 'razor')) for (let j = 0; j < 4; j++) { const a = (j / 4) * TAU, o = [Math.cos(a) * sd, 0, Math.sin(a)]; charm(M, 1, 'razor', add(e.c, scl(o, e.r + 0.0018)), v, norm(cross(v, o)), o, 0.0058, w, 3); }
    if (has(kind, 'claw')) for (const s of has(f, 'stone') ? [1, 0.2, -0.6] : [1]) cone(M, add(top, scl(e.t, (s - 0.2) * 0.003 * (has(f, 'stone') ? 1 : 0))), norm([sd * 0.35, -1, (s - 1) * 0.25]), 0.0185 * big, 0.0042 * big, w, 7, MET, [-sd * 0.12, 0, 0]);
    if (has(kind, 'spike')) for (const s of [-1, 1]) cone(M, add(top, [0, s * 0.0008, 0]), norm([sd * 0.55, s, 0]), 0.0125, 0.0022, w, 6);
    if (has(kind, 'spine')) for (let j = -4; j <= 4; j++) { const y = j * 0.0033; M.box(add(top, [sd * 0.0008, y, 0]), [0.0016, 0.0011, 0.0062 * (1 - 0.09 * Math.abs(j))], MET(0.4, 0.3), w); ball(M, add(top, [sd * 0.002, y, 0]), 0.0019, w, MET, 3, 6); }
    if (sn) { const h = add(top, [sd * 0.0004, 0.0078, 0]); M.grid(4, 6, (r, j) => { const t = r / 4, a = (j / 6) * TAU, k = Math.sin(Math.PI * (0.08 + 0.9 * Math.pow(t, 0.8))); return { p: add(h, [Math.sin(a) * 0.0014 * k + sd * 0.0008 * k, -0.003 + 0.0105 * t, Math.cos(a) * 0.0031 * k]), uv: MET(j / 6, 0.2 + 0.25 * (j % 3) / 2), w, part: X }; }, { refRow: (r) => add(h, [0, -0.003 + 0.0105 * (r + 0.5) / 4, 0]) }); cone(M, add(top, [0, -0.0062, 0]), norm([0, -1, sd * 0.25]), 0.012, 0.0018, w, 5); }
    if (has(kind, 'ball')) for (const s of [-1, 1]) ball(M, add(top, [0, s * 0.0075, s * 0.0015]), 0.0024, w, MET, 5, 8);
    if (has(kind, 'spider')) { charm(M, 1, 'spider', add(top, scl(e.o, 0.0022)), scl(e.t, sd), v, e.o, 0.0145, w, 0); ball(M, add(top, scl(e.o, 0.0014)), 0.0036, w, MET, 5, 8); }
    if (has(kind, 'link')) for (let j = 0; j < 8; j++) { const a = (j / 8) * TAU, o = [Math.cos(a) * sd, 0, Math.sin(a)]; link(M, add(e.c, scl(o, e.r + 0.0022)), norm(cross(v, o)), norm(add(v, scl(o, 0.5))), 0.0082, 0.0062, 0.0012, w, { n: 7 }); }
  }
}

// ---------------------------------------------------------------- ears and face
function buildEar(M, sex, q, f, G) {
  const F0 = FEAT[sex], L0 = F0.lobe, c0 = [L0[0] - 0.0046 + 0.0012, L0[1] + 0.0215 + 0.0052, L0[2] + 0.0055];
  for (const sd of has(f, 'one') ? [-1] : [-1, 1]) {
    const E = [sd * (c0[0] + 0.0046), c0[1] - 0.0215, c0[2] - 0.0055], wh = [['head', 1]], w = [['head', 0.6], ['hair', 0.4]], out = norm([sd * 0.8, 0, 0.6]), r = norm(cross([0, 1, 0], out)), g = G[sd > 0 && G.length > 1 ? 1 : 0], cell = sd > 0 && G.length > 1 ? 1 : 0;
    let y = E[1];
    if (has(f, 'hoop')) { const big = has(f, 'big'), R = has(f, 'drop') ? 0.0058 : big ? 0.0165 : 0.0092, t = has(f, 'thick') ? 0.0024 : 0.0012, c = [E[0] + sd * (0.0012 + t), E[1] - R + 0.0015, E[2]], ax = norm([sd * 0.3, 0, 1]); if (q) torus(M, c, ax, [0, 1, 0], R, t, w, has(f, 'drop') ? 12 : 20, 6); else M.grid(1, 1, (i, j) => ({ p: add(c, add(scl(ax, (j - 0.5) * 2.2 * R), [0, (0.5 - i) * 2.2 * R, 0])), uv: tileAt(JT.c(3), j, i), w, part: X }), { dir: [sd, 0, 0] }); y = c[1] - R; if (q && has(f, 'barbed')) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, d = add(scl(ax, Math.cos(a)), [0, Math.sin(a), 0]); for (const s of [-1, 1]) cone(M, add(c, scl(d, R)), norm(add(d, [sd * 0.5 * s, 0, 0])), 0.0052, 0.0009, w, 4); } if (q && has(f, 'spikes')) for (let i = -2; i <= 2; i++) { const a = -Math.PI / 2 + i * 0.36, d = add(scl(ax, Math.cos(a)), [0, Math.sin(a), 0]); if (!has(f, 'drop')) cone(M, add(c, scl(d, R)), norm([d[0] * 0.4, -1, d[2] * 0.4]), 0.0135, 0.0017, w, 6); } }
    if (has(f, 'stud')) { if (g) charm(M, q, g, [E[0] + sd * 0.003, E[1], E[2] + 0.001], r, [0, 1, 0], out, g === 'heart' ? 0.0085 : 0.0115, wh, cell); else if (q) { ball(M, E, 0.0026, wh, MET, 4, 6); if (has(f, 'barbed')) for (let i = 0; i < 4; i++) { const a = 0.5 + i * TAU / 4; cone(M, E, norm(add(scl(r, Math.cos(a)), [0, Math.sin(a), 0])), 0.0105, 0.0013, wh, 5); } } }
    else if (g) { const s = Math.min(0.021, sizeP(g, q) * 0.62) * (has(f, 'big') ? 1.2 : 1), c = [E[0] + sd * 0.0032, y - s - 0.0035, E[2] + 0.0015]; charm(M, q, g, c, r, [0, 1, 0], out, s, w, cell); if (q && has(f, 'spikes')) for (const k of [-1, 0, 1]) cone(M, add(c, add(scl(r, k * 0.0065), [0, -s, 0])), [0, -1, 0], 0.012, 0.0016, w, 6); if (q && has(f, 'pearl')) ball(M, add(c, [0, -s - 0.0062, 0]), 0.0056, w, SEC, 7, 10, 1.15); if (q && has(f, 'chain')) { const L = []; for (let i = 0; i <= 6; i++) { const u = i / 6; L.push({ p: add(c, add(scl(r, (u - 0.5) * 0.015), [0, -s * 0.8 - 0.02 * Math.sin(u * Math.PI), 0])), n: out }); } strand(M, q, L, 'cable fine', () => w, { size: 0.45 }); } }
    if (has(f, 'cuff') && (sd < 0 || !has(f, 'one')) && q) { const c = [sd * (F0.ear[0] + 0.006), F0.ear[1] + 0.012, F0.ear[2] - 0.013]; for (const k of has(f, 'spikes') ? [0, 1, 2] : [0, 1]) torus(M, add(c, [0, -k * 0.0052, -0.0008 * k]), norm([sd, 0, 0.5]), norm([0.1, 0.35, -sd * 0]), 0.0054, 0.0011, wh, 12, 5, MET, 0.5, TAU - 0.5); if (has(f, 'ball')) for (const k of [-1, 1]) ball(M, add(c, [sd * 0.004, k * 0.003, 0.004]), 0.002, wh, MET, 4, 6); if (has(f, 'chain')) { const L = []; for (let i = 0; i <= 8; i++) { const u = i / 8; L.push({ p: mix(add(c, [sd * 0.005, -0.004, 0]), add(E, [sd * 0.003, 0, 0]), u).map((v, j) => (j === 1 ? v - 0.012 * Math.sin(u * Math.PI) : j === 0 ? v + sd * 0.002 * Math.sin(u * Math.PI) : v)), n: [sd, 0, 0] }); } strand(M, q, L, 'cable fine', () => wh, { size: 0.45 }); } if (has(f, 'spikes') || has(f, 'snake')) cone(M, add(c, [sd * 0.004, 0.002, -0.003]), norm([sd * 0.4, 1, -0.6]), 0.019, 0.0022, wh, 6, MET, [0, 0, 0.4]); if (has(f, 'snake')) cone(M, add(c, [sd * 0.004, -0.006, 0]), norm([sd * 0.3, -1, 0.1]), 0.026, 0.0024, wh, 6, MET, [0, 0, 0.3]); }
  }
}
function buildPierce(M, sex, q, f) {
  const F = FEAT[sex], w = [['head', 1]], t = has(f, 'thick') ? 0.0011 : 0.0007, find = (x, y) => { let lo = 0, hi = 1; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (headPoint(sex, m, y)[0] < x) lo = m; else hi = m; } return headPoint(sex, lo, y); }, n = q ? 14 : 6, nc = q ? 5 : 3;
  // the piercings somebody always has (figure.js): real pins in the skin. at(x, y): the place on this very
  // face and which way is out of it; brows and bridge count from the eyes, the lips from the mouth (metres)
  if (has(f, 'pins')) {
    const on = (x, y) => { const g = x < 0 ? -1 : 1, P = (a, b) => { const e = find(Math.abs(a), b); return [e[0] * g, e[1], e[2]]; }, p = P(x, y), e = 0.0022; let n = norm(cross(sub(P(x + e * g, y), p), sub(P(x, y + e), p))); if (n[2] < 0) n = scl(n, -1); return { p, n }; };
    const stud = (x, y, r = 0.00125) => { const { p, n: o } = on(x, y); ball(M, add(p, scl(o, r * 0.55)), r, w, MET, 6, 9); }, E = F.eye, L = F.mouth;
    // a bent pin that goes in and comes out again: a ball or a point on each end
    const pin = (x0, y0, x1, y1, sharp) => { const a = on(x0, y0), b = on(x1, y1); for (const [e, o] of [[a, b], [b, a]]) { const d = norm(sub(e.p, o.p)), c = add(e.p, scl(e.n, 0.0009)), t = norm(add(scl(d, 0.85), scl(e.n, 0.55))); rod(M, add(c, scl(d, -0.0012)), add(c, scl(t, 0.0012)), 0.0006, 0.0006, w); if (sharp) cone(M, add(c, scl(t, 0.0009)), t, 0.0046, 0.0011, w, 7); else ball(M, add(c, scl(t, 0.0016)), 0.0014, w, MET, 6, 9); } };
    if (has(f, 'p-nose')) stud(sex ? 0.0118 : 0.0131, F.tip - 0.0012, 0.0011);
    if (has(f, 'p-brow')) pin(0.0405, E + 0.0158, 0.0425, E + 0.0096);
    if (has(f, 'p-spikes')) for (const g of [-1, 1]) for (const k of [0, 1]) pin(g * (0.0395 - 0.005 * k), E + 0.0166, g * (0.0425 - 0.005 * k), E + 0.0106, 1);
    if (has(f, 'p-bridge')) for (const g of [-1, 1]) stud(g * 0.0078, E + 0.0015, 0.0014);
    if (has(f, 'p-lip')) for (const g of [-1, 1]) stud(g * 0.0102, L - 0.0125, 0.0013);
    if (has(f, 'p-side')) stud(-0.0112, L - 0.012, 0.0013);
    if (has(f, 'p-lip1')) stud(0, L - 0.0142, 0.0014);
    if (has(f, 'p-ring')) { const { p } = on(0.0105, L - 0.0075); torus(M, add(p, [0.0004, -0.0006, 0.0006]), norm([1, 0, 0.35]), [0, 1, 0], 0.0044, 0.00075, w, n, nc); }
    if (has(f, 'p-septum')) { const b = headPoint(sex, 0, F.base + 0.0015), R = 0.0043; torus(M, [0, F.base + 0.0004, Math.max(b[2], headPoint(sex, 0, F.base - 0.0035)[2]) + 0.0034], norm([0, 0.3, 1]), [0, 1, 0], R, 0.0009, w, n, nc, MET, Math.PI * 0.42, Math.PI * 1.58); }
    return;
  }
  if (has(f, 'septum')) { const b = headPoint(sex, 0, F.base + 0.0015), R = 0.0046, c = [0, F.base - 0.0022, Math.max(b[2], headPoint(sex, 0, F.base - 0.0045)[2]) + 0.0018]; const open = has(f, 'ball') ? 0.55 : 0; torus(M, c, [1, 0, 0], norm([0, 1, -0.25]), R, 0.0009, w, n, nc, MET, open ? -Math.PI / 2 + open : 0, open ? 1.5 * Math.PI - open : TAU); if (open && q) for (const s of [-1, 1]) ball(M, add(c, [s * R * Math.sin(open), -R * Math.cos(open), 0.0011]), 0.0016, w, MET, 5, 7); return; }
  if (has(f, 'lip')) { const p = find(0.0085, F.mouth - 0.0095); torus(M, add(p, [0.0006, 0.0012, 0.0006]), norm([0.35, 0, 1]), [0, 1, 0], 0.0042, 0.0009, w, n, nc); return; }
  const p = find(sex ? 0.0118 : 0.0132, F.tip - 0.0025); torus(M, add(p, [0.0002, -0.0022, 0.0004]), norm([0.75, 0, 0.7]), [0, 1, 0], 0.0037, t, w, n, nc);
}
void OUT;

const BUILD = { neck: buildNeck, chch: buildChain0, choker: buildChoker, bolo: buildBolo, chain: buildHip, keys: buildKeys, chbelt: buildChbelt, cuff: buildCuff, bangle: buildBangle, ring: buildRing, ear: buildEar, pierce: buildPierce };
export function buildJewel(M, sex, q, id, f, env) {
  const G = charmsOf(f), e = env || plain(sex, f);
  if (id === 'brace') { const T = wristAt(e), W = wristW(e, -1); chainRound(M, q, W, -1, T.yc, f, G); if (has(f, 'l2') && q) chainRound(M, q, W, -1, T.yc + 0.009, 'curb fine', []); } else BUILD[id](M, sex, q, f, G, e);
}
// the details that change the build, for the player (all of them) or for people in the streets
export function jewelFlags(id, f, G, q) {
  const g = (G || []).map(([m]) => '+' + m);
  if (q) return [f || '', ...g].join(' ').trim();
  const o = [], K = { neck: ['long', 'short', 'l2', 'l3'], chch: ['l2'], choker: ['wide', 'spike', 'cone', 'spike3', 'fringe', 'drape'], cuff: ['wide', 'pyr3', 'spike', 'spike3', 'cone', 'both', 'stack'], chain: ['two'], chbelt: ['l3', 'drop'], ear: ['hoop', 'drop', 'big', 'stud', 'one'], pierce: ['septum', 'lip'], ring: ['set2', 'set3', 'set4', 'set5', 'nail'], bangle: ['thick', 'band', 'flame'] }[id] || [];
  for (const k of K) if (has(f, k)) o.push(k);
  if (id === 'neck' && (has(f, 'l4') || has(f, 'l5'))) o.push('l3'); if (id === 'chch' && (has(f, 'l3') || has(f, 'l4'))) o.push('l2');
  if (has(f, 'heavy') && (id === 'neck' || id === 'chch' || id === 'chain' || id === 'brace')) o.push('heavy');
  // which pendant only matters by its size here: the shape is in the picture
  const n = id === 'neck' ? 2 : id === 'keys' ? 3 : ['ring', 'cuff', 'bangle', 'pierce'].includes(id) ? 0 : 1;
  return o.concat(g.slice(0, n)).join(' ');
}
void dot; void LEA; void TAU;

// ---------------------------------------------------------------- hardware on other pieces
// what a piece lies on, for ties, bandanas and collars
export function wrapOf(sex, f, env) {
  const e = env || plain(sex, f);
  return { chest: chestW(e), neck: neckW(e), get dome() { return once(e, 'dome', () => new Dome(0, 1.36, -0.01).add(e.body, ARMS & ~bits('arm1')).add(e.top, 0)); } };
}
// like Wrap, but measured from a point inside the chest, by angle and rise
class Dome {
  constructor(cx, oy, cz) { this.cx = cx; this.oy = oy; this.cz = cz; this.W = new Wrap(0, 0, -0.2, 1.3, 72, 0.03); }
  add(m, skip) {
    if (!m) return this;
    const P = new Float32Array(m.pos.length); for (let i = 0; i < m.n; i++) { const x = m.pos[i * 3] - this.cx, y = m.pos[i * 3 + 1] - this.oy, z = m.pos[i * 3 + 2] - this.cz, h = Math.hypot(x, z), r = Math.hypot(h, y), k = h > 1e-6 ? r / h : 0; P[i * 3] = x * k; P[i * 3 + 1] = Math.atan2(y, h); P[i * 3 + 2] = z * k; }
    this.W.add({ ...m, pos: P }, skip, 0.3); return this;
  }
  at(a, e) { return this.W.at(a, e); }
}
// studs, spikes, rings and chains on a belt, straps and chains round arm warmers (m: the piece)
export function buildHardware(M, id, sex, q, f, m) {
  if (id === 'belt') {
    const h = 0.018 * (has(f, 'wide') ? 1.42 : 1), y0 = 0.982, dip = (a) => -0.012 * Math.cos(a), W = new Wrap(0, -0.003, 0.9, 1.06, 96).add(m), w = [['hips', 0.8], ['spine', 0.2]], S = (a, y) => ({ p: W.pt(a, y + dip(a), 0.0002), n: norm([Math.sin(a) * 0.85, 0, Math.cos(a)]) });
    let len = 0; for (let i = 0; i < 48; i++) len += Math.hypot(...sub(S((i / 48) * TAU, y0).p, S(((i + 1) / 48) * TAU, y0).p));
    if (has(f, 'drape')) { const k = 5; for (let i = 0; i < k; i++) { const a0 = 0.5 + ((i) / k) * (TAU - 1.0), a1 = 0.5 + ((i + 1) / k) * (TAU - 1.0), P = []; for (let j = 0; j <= (q ? 12 : 3); j++) { const u = j / (q ? 12 : 3), a = lerp(a0, a1, u), y = y0 - h * 0.8 + dip(a) - 0.055 * (1 - (2 * u - 1) ** 2), o = Math.max(W.at(a, y0 + dip(a)), 0); P.push({ p: [Math.sin(a) * (o + 0.005), y, -0.003 + Math.cos(a) * (o + 0.005)], n: [Math.sin(a), 0, Math.cos(a)] }); } strand(M, q, P, 'curb', () => [['hips', 1]], { size: 0.8, seg: 3, nom: 0.2 }); } }
    if (!q) return;
    if (has(f, 'bullet')) { const n = 46; for (let i = 0; i < n; i++) { const a = -Math.PI + ((i + 0.5) / n) * TAU; if (Math.abs(a) < 0.24) continue; const e = S(a, y0), c = add(e.p, scl(e.n, 0.004)); rod(M, add(c, [0, -0.021, 0]), add(c, [0, 0.0085, 0]), 0.0046, 0.0044, w, 7); cone(M, add(c, [0, 0.0085, 0]), [0, 1, 0], 0.0145, 0.0038, w, 7, SEC, [0, 0, 0.0001]); } }
    if (has(f, 'rings')) { const n = 9; for (let i = 0; i < n; i++) { const a = -Math.PI + ((i + 0.5) / n) * TAU; if (Math.abs(a) < 0.3) continue; const e = S(a, y0), t = norm(cross([0, 1, 0], e.n)); torus(M, add(e.p, scl(e.n, 0.0025)), t, [0, 1, 0], 0.0165, 0.0022, w, 18, 5); if (has(f, 'chain')) strand(M, q, [{ p: S(a - 0.18, y0 - h * 0.4).p, n: e.n }, { p: add(S(a, y0 - h * 2).p, scl(e.n, 0.004)), n: e.n }, { p: S(a + 0.18, y0 - h * 0.4).p, n: e.n }], 'curb', () => w, { size: 0.7 }); } }
    const g = f.replace(/\bstud2\b/, 'pyr3').replace(/\bstud\b/, 'pyr').replace(/\b(rings|chain|ring|strap)\b/g, '') + (has(f, 'rings') || has(f, 'bullet') ? '' : ' ring'); studs(M, 1, g.replace(/\bstar\b/, 'star'), S, y0, h, w, len, 1.12);
    if (has(f, 'chain') && !has(f, 'rings')) { const P = []; for (let i = 0; i <= 40; i++) { const a = lerp(0.3, TAU - 0.3, i / 40), e = S(a, y0); P.push({ p: add(e.p, scl(e.n, 0.0025)), n: e.n }); } strand(M, 1, P, 'curb', () => w, { nom: 0.86 }); }
    return;
  }
  // arm warmers
  for (const sd of [-1, 1]) {
    const s = sideOf(sd), W = new Wrap(sd * SHX, -0.01, 0.8, 1.12, 48); W.add({ ...m, idx: m.idx.filter((_, i) => m.pos[m.idx[i - (i % 3)] * 3] * sd > 0) }, 0, 0.09); const w = [['lo' + s, 1]];
    if (has(f, 'strap')) for (const y of [0.9, 0.94, 0.985, 1.03]) { const { S } = band(M, 1, W, y, 0.0068, 0.0008, w, { nc: 24 }); if (has(f, 'clip')) { const e = S(sd * 1.5, y); link(M, add(e.p, scl(e.n, 0.002)), norm(cross([0, 1, 0], e.n)), [0, 1, 0], 0.024, 0.0125, 0.0016, w, { n: 12, nc: 4, e: 1.6 }); } else { const e = S(sd * 1.5, y); torus(M, add(e.p, scl(e.n, 0.002)), norm(cross([0, 1, 0], e.n)), [0, 1, 0], 0.0095, 0.0015, w, 14, 4); } }
    if (has(f, 'chain')) for (const [y, k] of [[0.905, 0.012], [1.0, -0.012]]) { const L = []; for (let i = 0; i <= 24; i++) { const a = Math.PI - (i / 24) * TAU; L.push([a, y + k * Math.sin(a)]); } const P = lay(W, L, 0.0045, false, 6); P[24] = P[0]; strand(M, 1, P, 'curb', () => w, { nom: 0.86 }); }
  }
}
