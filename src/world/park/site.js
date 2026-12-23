// Puts the parks up: what is planned in plan.js is built here. What can be seen from afar (big
// things, trees, hedges, flower beds, the plants of the shores) goes into the still part of the
// world; the small things and the undergrowth come with the squares round the player.
import { RNG, hashF, hashInt, fbm } from '../../core/rng.js';
import * as K from './kit.js';
import * as B from './build.js';
import * as S from './courts.js';
import { put, growAt, bush } from '../flora/plant.js';
import { variants } from '../flora/flora.js';
import { SPECIES } from '../flora/grow.js';
import { railDist } from '../layout.js';
import { fallRocks } from './shorelife.js';

const TAU = Math.PI * 2;
const BUILD = {
  bench: K.bench, lamp: K.lamp, glow: K.glow, lantern: K.lantern, bin: K.bin, bikes: K.bikes, bollard: K.bollard, drink: K.drink, mapboard: K.mapboard, info: K.info, signpost: K.signpost, notice: K.notice, table: K.table, grill: K.grill, stones: K.stones, rocks: K.rocks, bed: K.bed, rail: K.rail,
  gate: B.gate, cafe: B.cafe, toilet: B.toilet, yard: B.yard, amphi: B.amphi, fountain: B.fountain, statue: B.statue, garden: B.garden, pergola: B.pergola, lattice: B.lattice, gazebo: B.gazebo, chess: B.chess, cart: B.cart,
  soccer: S.soccer, basket: S.basket, tennis: S.tennis, volley: S.volley, skate: S.skate, fitness: S.fitness, playground: S.playground, dogpark: S.dogpark, fall: fallRocks,
};
// these stand at heights of their own
const LEVEL = { bridge: B.bridge, archbridge: B.archbridge, zenbridge: B.zenbridge, deck: B.deck };

// [shape, colours, size] per kind of tree: full grown, wider than those of the streets
const TREES = {
  zelkova: [['zelkova', 'zelkova', 0.94], ['zelkova', 'zelkova2', 0.88]], oak: [['oak', 'oak', 0.94], ['oak', 'oak', 0.86]], camphor: [['camphor', 'camphor', 0.84]], ginkgo: [['ginkgo', 'ginkgo', 0.9]], maple: [['maple', 'maple', 1.1], ['maple', 'redmaple', 1.05]],
  cherry: [['cherry', 'cherry', 1.02], ['cherry', 'cherry2', 0.96]], pine: [['pine', 'pine', 1.0], ['pine', 'pine', 0.9]], cedar: [['cedar', 'cedar', 0.84]], birch: [['birch', 'birch', 1.0]], willow: [['willow', 'willow', 1.0]], niwaki: [['niwaki', 'pine', 1.1]],
};
const lit = (P) => (x, y, z) => P.map.y(x, z);

export function parkStatic(P, ctx, city) {
  ctx.setLift(lit(P)); ctx.mb.reset();
  for (const it of P.items) if (it.big) { const f = BUILD[it.k]; if (f) { f(ctx, it); ctx.mb.reset(); ctx.sb.reset(); } }
  for (const t of P.trees) {
    const [x, z, kind, s] = t, r = new RNG(hashInt(Math.round(x * 10), Math.round(z * 10), 77)), [n, pal, k0] = r.pick(TREES[kind] || TREES.oak); if (railDist(city.rail, x, z) < 9) continue;
    const w = k0 * s, g = growAt(ctx, n, x, -0.06, z, w, w * r.range(0.92, 1.1), pal, r, r.int(0, variants(n) - 1)); t.R = g.R; t.tr = SPECIES[n].r0 * w; t.hb = SPECIES[n].hb * w; t.habit = SPECIES[n].habit;
  }
  if (P.kind !== 'centralpark') edgeHedge(P, ctx);
  borders(P, ctx); shores(P, ctx);
  ctx.setLift(null); for (const it of P.items) { const f = LEVEL[it.k]; if (f) { f(ctx, it); ctx.mb.reset(); ctx.sb.reset(); } }
  P.index = null;
}

// a clipped hedge round the park, open where the ways go in
function edgeHedge(P, ctx) {
  const r = P.r, m = 0.85; for (const [ax, az, bx, bz] of [[r.x0 + m, r.z0 + m, r.x1 - m, r.z0 + m], [r.x1 - m, r.z0 + m, r.x1 - m, r.z1 - m], [r.x1 - m, r.z1 - m, r.x0 + m, r.z1 - m], [r.x0 + m, r.z1 - m, r.x0 + m, r.z0 + m]]) {
    const l = Math.hypot(bx - ax, bz - az), n = Math.floor(l / 2); let from = null; const flush = (k) => { if (from !== null && k - from > 1) for (let a = from; a < k; a += 5) { const b = Math.min(k, a + 5), q = (i) => [ax + (bx - ax) * i / n, az + (bz - az) * i / n]; K.hedge(ctx, [q(a), q(b)], 0.95, 0.62, 'laurel'); } from = null; };
    for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, open = P.map.onPath(x, z, 1.4) || P.gates.some((g) => Math.hypot(g.x - x, g.z - z) < g.hw + 5.6) || P.water(x, z, 1) || (P.S && P.S.hx && Math.abs(x - P.S.hx) < 12.5 && z > r.z1 - 5); if (open) flush(k); else if (from === null) from = k; }
    flush(n);
  }
}

// drifts of plants along the ways: each stretch has its own, some have none
const DRIFTS = [
  (x, z, q, r, ctx) => bush(ctx, x, z, r.range(0.6, 0.85), 0, r, [['azalea', 'azPink'], ['azalea', 'azPink'], ['azalea', 'azLilac']]),
  (x, z, q, r, ctx) => put(ctx, 'lavender', x, -0.02, z, r.range(0.9, 1.2), r.range(0.85, 1.1), 'lavender', r),
  (x, z, q, r, ctx) => (q % 3 ? put(ctx, 'grass', x, -0.02, z, r.range(1.0, 1.5), r.range(1.0, 1.5), 'grass', r) : put(ctx, 'plume', x, -0.03, z, r.range(0.75, 1), r.range(0.7, 0.95), 'plume', r)),
  (x, z, q, r, ctx) => bush(ctx, x, z, r.range(0.65, 0.95), 0, r, [['hydrangea', 'hyBlue'], ['hydrangea', 'hyPink'], ['hydrangea', 'hyBlue']]),
  (x, z, q, r, ctx) => put(ctx, 'daisy', x, -0.02, z, r.range(0.9, 1.3), r.range(0.9, 1.2), q % 2 ? 'daisyWhite' : 'daisyGold', r),
  (x, z, q, r, ctx) => bush(ctx, x, z, r.range(0.6, 0.95), 0, r, [['bush', 'box'], ['holly', 'laurel'], ['azalea', 'azWhite'], ['bush', 'laurel']]),
  (x, z, q, r, ctx) => put(ctx, 'iris', x, -0.02, z, r.range(0.9, 1.2), r.range(0.9, 1.15), 'iris', r),
  (x, z, q, r, ctx) => put(ctx, q % 2 ? 'cosmos' : 'grass', x, -0.02, z, r.range(0.9, 1.2), r.range(0.9, 1.2), q % 2 ? 'cosmosPink' : 'grass', r),
  (x, z, q, r, ctx) => bush(ctx, x, z, r.range(0.75, 1.0), 0, r, [['rose', 'rosePink'], ['rose', 'roseCream'], ['rose', 'roseRed']]),
];
function borders(P, ctx) {
  const r = new RNG(P.seed ^ 0x77);
  P.map.paths.forEach((p, pi) => {
    if (p.w > 9 || p.kind === 'trail' && p.w < 2) return;
    P.along(p, 7.5, (x, z, nx, nz, ty, i) => {
      for (const s of [-1, 1]) {
        const n = fbm(x * 0.02 + pi * 3, z * 0.02 + s * 5, 2, P.seed + 40); if (n < (p.kind === 'trail' ? 0.56 : 0.47)) continue;
        const D = DRIFTS[Math.floor(hashF(Math.floor(i / 3), pi, s + 9) * DRIFTS.length)], m = r.int(4, 9);
        for (let k = 0; k < m; k++) { const t = r.range(-2.6, 2.6), o = p.w / 2 + 0.85 + r.next() ** 1.5 * 2.1, X = x + nx * s * o + nz * t, Z = z + nz * s * o - nx * t; if (P.clear(X, Z, 0.62)) { D(X, Z, k, r, ctx); if (k % 2) P.take(X, Z, 0.45); } }
      }
    });
  });
}

// reeds, irises and cattails at the water's edge, lily pads and lotus on it, ferns by the brooks
function shores(P, ctx) {
  const r = new RNG(P.seed ^ 0x99), M = P.map;
  for (const p of M.ponds) {
    if (p.walled) continue; const Y = p.water, b = p.box, small = (b[2] - b[0]) < 45;
    // the waterline, found by walking out from the drawn shore
    for (let i = 0; i < p.poly.length; i++) {
      const a = p.poly[i], c = p.poly[(i + 1) % p.poly.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = (c[1] - a[1]) / (l || 1), nz = -(c[0] - a[0]) / (l || 1), out = p.sd(a[0] + nx, a[1] + nz) > p.sd(a[0] - nx, a[1] - nz) ? 1 : -1;
      for (let t = 0; t < l; t += 0.8) {
        const x = a[0] + (c[0] - a[0]) * t / l, z = a[1] + (c[1] - a[1]) * t / l, n = fbm(x * 0.05, z * 0.05, 2, P.seed + 12); if (P.over(x, z) || n < 0.46) continue;
        const o = r.range(-1.3, 0.9) * out, X = x + nx * o + r.range(-0.3, 0.3), Z = z + nz * o + r.range(-0.3, 0.3), y = M.y(X, Z), d = Y - y; if (P.over(X, Z) || M.onPath(X, Z, 0.5) || d > 0.55 || d < -0.5) continue;
        const v = fbm(x * 0.021, z * 0.021, 2, P.seed + 33); if (r.chance(0.32)) continue;
        if (d > 0.02) put(ctx, 'reed', X, -0.03, Z, r.range(0.7, 1.05), r.range(0.65, 1.05) * (small ? 0.75 : 1), 'reed', r, undefined, v > 0.52 ? 1 : 0); else if (v < 0.46) put(ctx, 'iris', X, -0.02, Z, r.range(0.9, 1.25), r.range(0.95, 1.25), 'iris', r); else put(ctx, 'grass', X, -0.02, Z, r.range(1, 1.7), r.range(1, 1.7), 'grass', r);
      }
    }
    // rafts of lily pads in quiet corners (they float: put at the water's own height)
    const f0 = ctx.liftFn; ctx.setLift(null); const n = small ? 5 : 16; for (let k = 0, t = 0; k < n && t < 400; t++) {
      const x = r.range(b[0], b[2]), z = r.range(b[1], b[3]), d = p.sd(x, z); if (d > -1.6 || d < (small ? -5 : -8) || Y - M.y(x, z) < 0.25 || P.over(x, z)) continue; k++; const R = small ? 1.6 : 3.2, m = small ? r.int(3, 6) : r.int(8, 18);
      for (let i = 0; i < m; i++) { const a = r.next() * TAU, q = Math.sqrt(r.next()) * R, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; if (p.sd(X, Z) > -0.9 || P.over(X, Z)) continue; put(ctx, 'pads', X, Y + 0.012 + (i % 5) * 0.0035, Z, r.range(0.5, 0.9), 1, 'pad', r); if (r.chance(0.28)) put(ctx, 'lotus', X, Y + 0.01, Z, r.range(0.8, 1.2), r.range(0.8, 1.15), 'lotus', r); }
    }
    ctx.setLift(f0);
  }
  for (const s of M.streams) for (let i = 1; i < s.pts.length - 1; i++) {
    const a = s.pts[i], b = s.pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; for (const e of [-1, 1]) {
      if (r.chance(0.42)) continue; const o = e * (s.w / 2 + r.range(0.1, 1.5)), X = a[0] - (b[1] - a[1]) / l * o, Z = a[1] + (b[0] - a[0]) / l * o; if (M.onPath(X, Z, 0.35) || P.over(X, Z)) continue; const t = r.next(), n = t < 0.4 ? 'fern' : t < 0.62 ? 'iris' : t < 0.84 ? 'grass' : 'sasa';
      put(ctx, n, X, -0.02, Z, r.range(0.7, 1.15), r.range(0.7, 1.15), n === 'sasa' ? 'bamboo' : n, r);
    }
  }
}

// ---------------------------------------------------------------------- with the squares near by
const key = (x, z) => Math.floor(x / 80) + ',' + Math.floor(z / 80);
function index(P) {
  const I = { items: new Map(), trees: new Map() }, add = (m, k, v) => { let a = m.get(k); if (!a) m.set(k, (a = [])); a.push(v); };
  for (const it of P.items) if (!it.big && BUILD[it.k]) add(I.items, key(it.x, it.z), it); for (const t of P.trees) add(I.trees, key(t[0], t[1]), t); return I;
}
const LITTER = { cherry: ['petals', 'litterRed'], maple: ['litterRed', 'litterRed'], ginkgo: ['litterGold', 'litterGold'], zelkova: ['litterGold', 'litterRed'], oak: ['litterRed', 'litterGold'], birch: ['litterGold', 'litterGold'], willow: ['litterGold', 'litterGold'] };
export function* parkDetail(P, ctx, ch, city) {
  const r = P.r, x0 = Math.max(ch.x0, r.x0), x1 = Math.min(ch.x1, r.x1), z0 = Math.max(ch.z0, r.z0), z1 = Math.min(ch.z1, r.z1); if (x1 - x0 < 1 || z1 - z0 < 1) return;
  const I = P.index || (P.index = index(P)), M = P.map, R = new RNG(hashInt(Math.floor(ch.x0), Math.floor(ch.z0), P.seed)), F = lit(P), mb = ctx.mb;
  // squares of the world and those of the index need not line up: look at all that touch
  const near = (m) => { const o = []; for (let i = Math.floor(x0 / 80); i <= Math.floor((x1 - 0.01) / 80); i++) for (let j = Math.floor(z0 / 80); j <= Math.floor((z1 - 0.01) / 80); j++) for (const v of m.get(i + ',' + j) || []) { const X = v.x ?? v[0], Z = v.z ?? v[1]; if (X >= x0 && X < x1 && Z >= z0 && Z < z1) o.push(v); } return o; };
  ctx.setLift(F); let n = 0;
  for (const it of near(I.items)) {
    BUILD[it.k](ctx, it); mb.reset(); ctx.sb.reset();
    if (it.k === 'bench' && R.chance(0.16)) K.litter(mb, ...K.at2(it, R.range(-0.8, 0.8), R.range(0.3, 0.9)), R, R.int(1, 3), 0.9); else if (it.k === 'table' && R.chance(0.35)) K.litter(mb, it.x, it.z, R, R.int(2, 4), 2.0); else if (it.k === 'bin' && R.chance(0.45)) K.litter(mb, ...K.at2(it, 0.2, 0.4), R, R.int(1, 4), 0.7);
    if (++n % 9 === 0) yield;
  }
  for (const g of P.gates) if (g.x >= x0 - 1 && g.x < x1 + 1 && g.z >= z0 - 1 && g.z < z1 + 1) { const [X, Z] = K.at2(g, 0, -5); if (M.has(X, Z)) K.litter(mb, X, Z, R, 5, g.hw); }
  yield;
  // under the trees: roots over the ground, leaves and petals on it, now and then a fallen branch
  for (const t of near(I.trees)) {
    const [x, z, kind, s] = t, q = hashF(Math.round(x * 7), Math.round(z * 7), 3), big = s > 0.95 && kind !== 'birch' && kind !== 'niwaki' && kind !== 'pine'; if (big && q < 0.42) K.roots(ctx, x, z, 0.3 * s, Math.floor(q * 9999));
    const L = LITTER[kind]; if (L) for (let k = 0; k < 10; k++) { const a = R.next() * TAU, d = Math.sqrt(R.next()) * 5.2 * s + 0.4, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (M.has(X, Z, 1) && M.water(X, Z) === null && !P.over(X, Z)) { put(ctx, L[0] === 'petals' ? 'fallen' : 'leaves', X, 0.004 + k * 0.002, Z, R.range(0.85, 1.3), 1, L[0], R); if (L[0] === 'petals' && k < 6) put(ctx, 'leaves', X + 0.4, 0.026 + k * 0.002, Z, R.range(0.85, 1.2), 1, L[1], R); } }
    if (++n % 30 === 0) yield;
  }
  yield;
  // the undergrowth: thick where the ground says wood, sparse in the meadows
  const st = 2.3; for (let i = Math.ceil(x0 / st); i * st < x1; i++) {
    for (let j = Math.ceil(z0 / st); j * st < z1; j++) {
      const h = hashF(i, j, P.seed), X = (i + (hashF(i, j, 5) - 0.5) * 0.9) * st, Z = (j + (hashF(i, j, 6) - 0.5) * 0.9) * st; if (!M.has(X, Z, 1.2)) continue; const c = M.coverAt(X, Z), d = fbm(X * 0.07, Z * 0.07, 2, P.seed + 21);
      if (c > 0.58) {
        if (h > 0.22 + d * 0.95 || !P.free(X, Z, 0.4)) continue; const t = fbm(X * 0.045, Z * 0.045, 2, P.seed + 27) + (hashF(i, j, 7) - 0.5) * 0.22;
        if (t < 0.34) put(ctx, 'sasa', X, -0.03, Z, R.range(0.8, 1.25), R.range(0.6, 1.05), 'bamboo', R); else if (t < 0.5) put(ctx, 'fern', X, -0.02, Z, R.range(0.8, 1.4), R.range(0.8, 1.3), 'fern', R); else if (t < 0.6) bush(ctx, X, Z, R.range(0.55, 1.05), 0, R, [['bush', 'box'], ['holly', 'laurel'], ['bush', 'laurel']]); else if (t < 0.7) put(ctx, 'shoots', X, -0.03, Z, R.range(0.6, 1.1), R.range(0.6, 1.1), 'oak', R); else put(ctx, R.chance(0.6) ? 'grass' : 'weed', X, -0.02, Z, R.range(0.9, 1.5), R.range(0.8, 1.4), 'grass', R);
        if (h < 0.012) K.branch(ctx, X + 1.1, Z, R.next() * TAU, R.range(0.7, 1.5), i * 31 + j); else if (h < 0.03) K.stones(ctx, { x: X - 1, z: Z + 0.6, yaw: h * 300, seed: i * 7 + j * 13, s: R.range(0.2, 0.5), one: true, moss: true, low: true });
      } else if (c > 0.33) {
        if (h > 0.06 + (c - 0.33) * 2.2 * d || !P.free(X, Z, 0.3)) continue; const t = hashF(i >> 2, j >> 2, 8);
        put(ctx, t < 0.36 ? 'daisy' : t < 0.6 ? 'clover' : t < 0.82 ? 'grass' : 'weed', X, -0.02, Z, R.range(0.8, 1.35), R.range(0.8, 1.2), t < 0.24 ? 'daisyWhite' : t < 0.36 ? 'daisyGold' : 'grass', R);
      } else if (h < 0.02 && P.free(X, Z, 0.3)) put(ctx, h < 0.012 ? 'clover' : 'weed', X, -0.015, Z, R.range(0.7, 1.2), R.range(0.7, 1), 'grass', R);
    }
    if (i % 5 === 0) yield;
  }
  ctx.setLift(null); void city;
}
