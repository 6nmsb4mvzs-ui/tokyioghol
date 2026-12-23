// The small parks between the houses. Each has a way in from its widest street, a path to a place in
// the middle and one theme: a playground, a square with a statue, tables under trees, a garden with
// stones and shaped pines, bars to train on, a pergola or a pavilion. Round it all stand a hedge
// with gaps, trees that go together, bushes and flowers.
import { RNG, hashF } from '../../core/rng.js';
import * as K from './kit.js';
import * as B from './build.js';
import * as S from './courts.js';
import { put, tree, bush, BEDS } from '../flora/plant.js';

const { L, F_GROUND } = K, TAU = Math.PI * 2;
const RANK = { arterial: 4, street: 3, lane: 2, alley: 1 };
const WOODS = [['cherry', 'cherry', 'cherry', 'zelkova'], ['ginkgo', 'ginkgo', 'zelkova'], ['zelkova', 'camphor', 'birch', 'cherry'], ['maple', 'cherry', 'pine', 'camphor'], ['birch', 'birch', 'maple', 'zelkova'], ['camphor', 'zelkova', 'willow', 'cherry']];
const JAPAN = ['maple', 'maple', 'pine', 'cherry', 'niwaki'];
// what a piece of the playground needs: half its width and depth, and how far its middle lies off
const PIECES = { tower: [5.5, 3.6, 1.1], swings: [4.2, 2.9, 0], dome: [3.4, 3.2, 0], sand: [2.5, 2.0, 0], seesaw: [2.5, 1.1, 0], springs: [2.1, 0.9, 0] };

export function* pocketPark(ctx, r, blk, city, extra) {
  const mb = ctx.mb, R = new RNG(blk.seed ^ 0x9a7c), T = city.terrain;
  // the frame: u along the street of the gate, v away from it into the park
  let gate = 'n', best = -1; for (const k of ['n', 's', 'e', 'w']) { const e = blk.edges[k], v = (e ? RANK[e.kind] || 0 : 0) + hashF(blk.id, k.charCodeAt(0)) * 0.5; if (v > best) { best = v; gate = k; } }
  const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, ns = gate === 'n' || gate === 's', W = ns ? r.x1 - r.x0 : r.z1 - r.z0, D = ns ? r.z1 - r.z0 : r.x1 - r.x0;
  const iv = { n: [0, 1], s: [0, -1], w: [1, 0], e: [-1, 0] }[gate], ru = [iv[1], -iv[0]], out = Math.atan2(-iv[0], -iv[1]);
  // at(u, v) in the world; a thing with yaw `out` looks at the street of the gate
  const at = (u, v) => [cx + ru[0] * u + iv[0] * (v - D / 2), cz + ru[1] * u + iv[1] * (v - D / 2)];
  const flat = (u0, v0, u1, v1, y) => { const [a, b] = at(u0, v0), [c, d] = at(u1, v1); mb.flat(Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d), y, 3); };
  const ground = (f) => { const t = mb.liftTess; mb.liftTess = true; mb.reset().white(); f(); mb.liftTess = t; mb.reset(); };
  // what is taken: rectangles in the frame
  const busy = [], take = (u0, v0, u1, v1) => busy.push([Math.min(u0, u1), Math.min(v0, v1), Math.max(u0, u1), Math.max(v0, v1)]), free = (u, v, m) => !busy.some((q) => u > q[0] - m && u < q[2] + m && v > q[1] - m && v < q[3] + m);
  const it = (u, v, o = {}) => { const [x, z] = at(u, v); return { x, z, yaw: out, seed: Math.abs(Math.round(x * 13 + z * 7)) + 1, ...o }; };
  let lo = 1e9, hi = -1e9; for (const [a, b] of [[-1, 0], [1, 0], [-1, 1], [1, 1], [0, 0.5]]) { const [x, z] = at(a * (W / 2 - 3), 3 + b * (D - 6)), y = T.groundY(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  const level = hi - lo;

  // --- the theme: whatever fits
  const can = [['play', 3], ['square', 1.6], ['picnic', 1.6], ['japan', 1.6]]; if (W > 25 && D > 23) can.push(['pergola', 1.2], ['gazebo', 1.2]); if (W > 25 && D > 25 && level < 1.2) can.push(['fitness', 1.0]);
  let sum = 0, theme = 'play'; for (const c of can) sum += c[1]; let q = hashF(blk.id, 0x71e3) * sum; for (const [k, w] of can) if ((q -= w) < 0) { theme = k; break; }
  blk.theme = theme;
  const mid = D * 0.52, jp = theme === 'japan', stone = theme === 'square' || theme === 'pergola' || theme === 'gazebo' ? L.PLAZA : jp ? L.GRAVEL : hashF(blk.id, 5) < 0.45 ? L.PLAZA : L.GRAVEL, tint = stone === L.PLAZA ? '#d8d0c2' : '#e6dcc8';
  const PW = { play: Math.min(W - 7, 24), square: 10.5, picnic: 5, japan: 7, pergola: Math.min(W - 9, 17), gazebo: 9, fitness: 18.6 }[theme] / 2, PD = { play: Math.min(D - 11, 18), square: 10.5, picnic: 5, japan: 6, pergola: 6, gazebo: 9, fitness: 11.6 }[theme] / 2;
  const back = blk.edges[{ n: 's', s: 'n', e: 'w', w: 'e' }[gate]] ? 1 : 0, gw = 1.25;   // half the width of the way in

  // --- lawn, the place in the middle, the ways to it with stone edges
  ground(() => {
    mb.mat(L.GRASS, 0, F_GROUND).flat(r.x0 + 0.7, r.z0 + 0.7, r.x1 - 0.7, r.z1 - 0.7, 0.05, 4);
    mb.mat(stone, 0, F_GROUND).hex(tint); flat(-gw, 0.1, gw, mid - PD, 0.066); if (back) flat(-gw, mid + PD, gw, D - 0.1, 0.066);
    mb.mat(theme === 'play' ? (hashF(blk.id, 9) < 0.5 ? L.DIRT : L.GRAVEL) : stone, 0, F_GROUND).hex(theme === 'play' ? '#e2d2b4' : tint); flat(-PW, mid - PD, PW, mid + PD, 0.068);
  });
  const edge = (u0, v0, u1, v1) => { const [a, b] = at(u0, v0), [c, d] = at(u1, v1), n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / 3)); mb.reset().mat(L.CONCRETE).hex(jp ? '#8f8b80' : '#b9b2a4'); for (let k = 0; k < n; k++) mb.beam(a + (c - a) * k / n, 0.045, b + (d - b) * k / n, a + (c - a) * (k + 1) / n, 0.045, b + (d - b) * (k + 1) / n, 0.12, 0.1); };
  for (const s of [-1, 1]) { edge(s * gw, 0.7, s * gw, mid - PD); edge(s * gw, mid - PD, s * PW, mid - PD); edge(s * PW, mid - PD, s * PW, mid + PD); edge(s * PW, mid + PD, s * (back ? gw : 0), mid + PD); if (back) edge(s * gw, mid + PD, s * gw, D - 0.7); } mb.reset();
  take(-gw, 0, gw, mid); take(-PW, mid - PD, PW, mid + PD); if (back) take(-gw, mid, gw, D);
  yield;

  // --- the middle
  const seat = (u, v, yaw, type) => K.bench(ctx, it(u, v, { yaw, type })), face = (u, v) => { const [x, z] = at(u, v), [a, b] = at(0, mid); return Math.atan2(a - x, b - z); }, kind = R.pick(['wood', 'slat', 'iron', 'wood']);
  if (theme === 'play') {
    // the pieces in rows, as many as there is room for
    const order = ['tower', 'swings', 'sand', 'dome', 'seesaw', 'springs'], A = {}, g = 0.8; if (R.chance(0.4)) order.splice(1, 2, 'sand', 'swings'); let v = -PD + 0.7;
    while (order.length) { let u = -PW + 0.6, h = 0; const row = []; for (let i = 0; i < order.length;) { const [a, b] = PIECES[order[i]]; if (u + a * 2 <= PW - 0.6 && v + b * 2 <= PD - 0.5) { row.push([order[i], u + a, b]); u += a * 2 + g; h = Math.max(h, b); order.splice(i, 1); } else i++; } if (!row.length) break; const slack = (PW - 0.6 - (u - g)) / 2; for (const [k, m, b] of row) { void b; A[k] = [m + slack - PIECES[k][2], v + h]; } v += h * 2 + g; }
    S.playground(ctx, it(0, mid, { yaw: out + Math.PI, y: 0.06, at: A, w: PW * 2, d: PD * 2 })); yield;
    for (const s of [-1, 1]) { seat(s * (PW * 0.55), mid - PD - 0.75, face(0, mid) || out + Math.PI, kind); take(s * PW * 0.55 - 1, mid - PD - 1.2, s * PW * 0.55 + 1, mid - PD); }
  } else if (theme === 'square') {
    const arc = hashF(blk.id, 3); if (arc < 0.55) B.statue(ctx, it(0, mid, { type: ['poet', 'mother', 'arcs'][Math.floor(arc / 0.55 * 3)] || 'arcs' }));
    else { // an old tree in a round bed of stone one can sit on the edge of
      const [x, z] = at(0, mid); mb.at(x, 0, z, 0).mat(L.CONCRETE).hex('#b3ab9b').lathe(0, 0, 0, [[1.75, -0.05], [1.75, 0.4], [1.7, 0.45], [1.36, 0.45], [1.33, 0.4], [1.33, 0.3]], 24, { caps: 0 }); mb.mat(L.DIRT).hex('#7d6248').disc(0, 0.36, 0, 1.35, 20); mb.reset(); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, b = (k + 1) / 12 * TAU; ctx.seg(x + Math.cos(a) * 1.55, z + Math.sin(a) * 1.55, x + Math.cos(b) * 1.55, z + Math.sin(b) * 1.55, 0, 0.45, 0.22); }
      tree(ctx, x, z, R.pick(['zelkova', 'camphor', 'cherry']), 1.25, 0.3); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + R.next(), d = R.range(0.7, 1.15); put(ctx, R.pick(['fern', 'grass', 'sasa']), x + Math.cos(a) * d, 0.34, z + Math.sin(a) * d, 0.6, 0.6, 'fern', R); }
    }
    for (const [a, b] of [[-3.7, 0], [3.7, 0], [0, 3.9]]) if (!(back && b)) seat(a, mid + b, face(a, mid + b), kind); if (back) for (const s of [-1, 1]) seat(s * 3, mid + 4.3, out, kind);
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (W > 22) { K.bed(ctx, it(a * (PW + 1.6), mid + b * 3, { w: 1.9, d: 4, set: blk.id + (a > 0 ? 1 : 0) })); take(a * (PW + 0.5), mid + b * 3 - 2.2, a * (PW + 2.7), mid + b * 3 + 2.2); }
  } else if (theme === 'picnic') {
    let n = 0; for (let t = 0; t < 60 && n < 3 + (W * D > 1300 ? 2 : 0); t++) { const u = R.range(-W / 2 + 4, W / 2 - 4), v = R.range(4.5, D - 4); if (!free(u, v, 2.1)) continue; const yaw = out + R.range(-0.5, 0.5), o = it(u, v, { yaw, umbrella: R.chance(0.45) }); K.table(ctx, o); take(u - 1.6, v - 1.6, u + 1.6, v + 1.6); n++; }
    K.stones(ctx, it(0, mid, { s: 0.8, moss: true })); for (const s of [-1, 1]) seat(s * 1.9, mid, face(s * 1.9, mid), kind);
  } else if (jp) {
    // stones in the gravel, a lantern, shaped pines, ferns; the seat looks at them
    K.stones(ctx, it(1.1, mid + 0.8, { s: 1.0, moss: true, yaw: 1.2 })); K.stones(ctx, it(-1.7, mid + 1.5, { s: 0.65, moss: true, yaw: 2.4 })); K.lantern(ctx, it(-0.6, mid + 2.1, { type: Math.floor(R.next() * 3) }));
    if (!back) { const [x, z] = at(2.5, mid + 2.3); tree(ctx, x, z, 'niwaki', 0.95, 0); } for (let k = 0; k < 16; k++) { const u = R.range(-3.2, 3.2), v = mid + R.range(1.2, 2.8), [x, z] = at(u, v); if (Math.abs(u) > gw + 0.3 || !back) put(ctx, R.pick(['fern', 'sasa', 'grass', 'fern']), x, 0.03, z, R.range(0.6, 1), R.range(0.6, 1), 'fern', R); }
    seat(-2.1, mid - 1.9, out + Math.PI, 'stone'); seat(2.1, mid - 1.9, out + Math.PI, 'stone');
  } else if (theme === 'pergola') B.pergola(ctx, it(0, mid + 0.6, { w: PW * 2 - 1.2, d: 3.6 }));
  else if (theme === 'gazebo') B.gazebo(ctx, it(0, mid, { yaw: out, wood: hashF(blk.id, 8) < 0.6 }));
  else S.fitness(ctx, it(0, mid, { y: 0.05, w: 18, d: 11 }));
  if (theme === 'pergola' || theme === 'gazebo') for (const s of [-1, 1]) { const u = s * (theme === 'gazebo' ? 5.7 : PW * 0.6), v = mid - PD - (theme === 'gazebo' ? -2 : 1.4); K.bed(ctx, it(u, v, { w: 1.9 + (theme === 'pergola' ? 2.2 : 0), d: theme === 'pergola' ? 1.7 : 4.2, set: blk.id + s + 1 })); take(u - 2.2, v - 2.2, u + 2.2, v + 2.2); }
  yield;

  // --- by the gate: beds or bollards, board, bin, water; lamps at the corners of the middle
  const by = gw + 0.75; K.bollard(ctx, it(0, 0.55)); K.notice(ctx, it(gw + 1.7, 1.6)); take(gw + 0.8, 0.9, gw + 2.6, 2.2); K.bin(ctx, it(-by, 2.1, { two: W > 28 })); take(-by - 0.9, 1.2, -by + 0.5, 3);
  if (W > 21) for (const s of [-1, 1]) { const u = s * (gw + 4.9); if (Math.abs(u) + 2.2 < W / 2 - 1.4) { K.bed(ctx, it(u, 2.5, { w: 3.6, d: 1.4, set: Math.floor(hashF(blk.id, 4) * 97) })); take(u - 2, 1.5, u + 2, 3.5); } }
  if (hashF(blk.id, 12) < 0.6) { K.drink(ctx, it(by, mid - PD - 1.6)); take(by - 0.6, mid - PD - 2.2, by + 0.6, mid - PD - 1); }
  if (hashF(blk.id, 13) < 0.45 && W > 24) { const u = -(W / 2 - 4.2); if (free(u, 2.2, 1.6)) { K.bikes(ctx, it(u, 2.2, { n: 4 })); take(u - 1.8, 0.8, u + 1.8, 3.6); } }
  for (const [u, v] of [[-PW - 0.6, mid - PD - 0.5], [PW + 0.6, mid + PD + 0.4], ...(D > 34 ? [[gw + 0.6, 5.5]] : [])]) if (!busy.some((b, i) => i > 2 && u > b[0] - 0.2 && u < b[2] + 0.2 && v > b[1] - 0.2 && v < b[3] + 0.2)) { K.lamp(ctx, it(u, v)); take(u - 0.4, v - 0.4, u + 0.4, v + 0.4); }
  if (W > 36 && D > 34) { const u = W / 2 - 6.4, v = D - 6; if (free(u, v, 3.2)) { B.toilet(ctx, it(u, v)); take(u - 4.6, v - 3, u + 4.6, v + 4); ground(() => { mb.mat(stone, 0, F_GROUND).hex(tint); flat(u - 4.4, v - 2.6, u + 4.4, v - 1.2, 0.064); }); } }
  if (extra) extra(at, out, W, D, take, free);
  yield;

  // --- round the park: hedge, low wooden rail or loose bushes
  const rim = hashF(blk.id, 21), m = 1.0, uh = W / 2 - m, runs = [[[-uh, m], [-gw - 0.5, m]], [[gw + 0.5, m], [uh, m]], [[-uh, m], [-uh, D - m]], [[uh, m], [uh, D - m]], ...(back ? [[[-uh, D - m], [-gw - 0.5, D - m]], [[gw + 0.5, D - m], [uh, D - m]]] : [[[-uh, D - m], [uh, D - m]]])];
  for (const [a, b] of runs) {
    const p = at(...a), o = at(...b), l = Math.hypot(o[0] - p[0], o[1] - p[1]); if (l < 1.2) continue;
    if (rim < 0.5) K.hedge(ctx, [p, o], rim < 0.3 ? 0.72 : 0.95, 0.62, rim < 0.25 ? 'yew' : 'laurel');
    else if (rim < 0.78) { const n = Math.max(1, Math.round(l / 2)), pts = []; for (let k = 0; k <= n; k++) pts.push([p[0] + (o[0] - p[0]) * k / n, p[1] + (o[1] - p[1]) * k / n]); K.rail(ctx, { pts }); }
    else for (let d = 0.8; d < l; d += R.range(1.1, 2.3)) { const t = d / l; bush(ctx, p[0] + (o[0] - p[0]) * t, p[1] + (o[1] - p[1]) * t, R.range(0.7, 1.1), 0.02, R); }
  }
  yield;

  // --- islands of planting on the wide lawns: flowering bushes with grasses and ferns round them,
  // or a few stones, or a seat under its own tree
  for (let t = 0, n = 0, want = Math.round((W * D - PW * PD * 4) / 300); t < 90 && n < want; t++) {
    const u = R.range(-W / 2 + 3.6, W / 2 - 3.6), v = R.range(4.2, D - 3.6); if (!free(u, v, 2.4)) continue; const w = R.next(), [x, z] = at(u, v);
    if (w < 0.62) { const k = R.int(3, 5), a0 = R.next() * TAU; for (let i = 0; i < k; i++) { const a = a0 + i / k * TAU + R.range(-0.3, 0.3), d = i ? R.range(0.9, 1.5) : 0.2, [X, Z] = at(u + Math.cos(a) * d, v + Math.sin(a) * d); bush(ctx, X, Z, R.range(0.75, 1.15), 0.02, R); } for (let i = 0; i < 9; i++) { const a = R.next() * TAU, d = R.range(1.3, 2.2), [X, Z] = at(u + Math.cos(a) * d, v + Math.sin(a) * d); put(ctx, i < 2 && !jp ? 'plume' : R.pick(['grass', 'fern', 'grass', 'sasa']), X, 0.03, Z, R.range(0.6, 1), R.range(0.6, 1), i < 2 && !jp ? 'plume' : 'fern', R); } take(u - 1.7, v - 1.7, u + 1.7, v + 1.7); }
    else if (w < 0.78 || jp) { K.stones(ctx, it(u, v, { s: R.range(0.5, 0.9), moss: jp || R.chance(0.6) })); for (let i = 0; i < 6; i++) { const a = R.next() * TAU, d = R.range(0.9, 1.5), [X, Z] = at(u + Math.cos(a) * d, v + Math.sin(a) * d); put(ctx, R.pick(['fern', 'grass']), X, 0.03, Z, R.range(0.6, 1), R.range(0.6, 1), 'fern', R); } take(u - 1.3, v - 1.3, u + 1.3, v + 1.3); }
    else { seat(u, v, face(u, v), kind); const [a, b] = at(0, mid), l = Math.hypot(x - a, z - b) || 1; tree(ctx, x + (x - a) / l * 1.5, z + (z - b) / l * 1.5, R.pick(jp ? JAPAN : ['zelkova', 'cherry', 'maple']), R.range(0.9, 1.1), 0); take(u - 2.2, v - 2.2, u + 2.2, v + 2.2); }
    n++;
  }
  yield;

  // --- trees that go together, room between them; what grows at their feet
  const set = jp ? JAPAN : WOODS[Math.floor(hashF(blk.id, 31) * WOODS.length)], feet = [], want = Math.min(26, Math.round(W * D / (theme === 'picnic' ? 62 : 74)));
  for (let t = 0, n = 0; t < 260 && n < want; t++) {
    const rimward = t < 150, u = rimward && R.chance(0.6) ? (R.chance(0.5) ? -1 : 1) * R.range(W / 2 - 4.4, W / 2 - 2.5) : R.range(-W / 2 + 2.5, W / 2 - 2.5), v = R.range(2.6, D - 2.5); if (!free(u, v, 0.85) || feet.some((f) => Math.hypot(f[0] - u, f[1] - v) < 4.3)) continue;
    const [x, z] = at(u, v), k = R.pick(set); if (tree(ctx, x, z, k, R.range(0.78, 1.12) * (theme === 'play' ? 0.95 : 1), 0)) { feet.push([u, v, k]); n++; if (n % 6 === 0) yield; }
  }
  const small = jp ? ['fern', 'sasa', 'fern', 'grass'] : ['grass', 'weed', 'fern', 'daisy', 'clover'].filter((k) => SMALL[k]);
  for (const [u, v] of feet) { if (R.chance(0.4)) { const a = R.next() * TAU, du = u + Math.cos(a) * 1.3, dv = v + Math.sin(a) * 1.3; if (free(du, dv, 0.6) && Math.abs(du) < W / 2 - 1.6 && dv > 1.6 && dv < D - 1.6) { const [x, z] = at(du, dv); bush(ctx, x, z, R.range(0.6, 1), 0.03, R); } } for (let k = 0; k < 4; k++) { const a = R.next() * TAU, d = R.range(0.35, 1.1), [x, z] = at(u + Math.cos(a) * d, v + Math.sin(a) * d); put(ctx, R.pick(small), x, 0.04, z, R.range(0.6, 1), R.range(0.6, 1), 'fern', R); } }
  // wild flowers in the grass, a patch here and there
  for (let k = 0, n = Math.round(W * D / 260); k < n; k++) { const u = R.range(-W / 2 + 2.6, W / 2 - 2.6), v = R.range(2.6, D - 2.6), pal = R.pick(['daisyWhite', 'daisyWhite', 'daisyGold', 'cosmosPink']), m = R.int(4, 9); for (let i = 0; i < m; i++) { const a = R.next() * TAU, d = Math.sqrt(R.next()) * 1.5, U = u + Math.cos(a) * d, V = v + Math.sin(a) * d; if (!free(U, V, 0.3)) continue; const [x, z] = at(U, V), q = R.range(0.35, 0.62); put(ctx, pal === 'cosmosPink' ? 'cosmos' : 'daisy', x, 0.03, z, q, q * 0.8, pal, R); } }
  // cups and paper where people sit
  if (R.chance(0.5)) { const [x, z] = at(by + 0.4, 3.4); mb.reset(); K.litter(mb, x, z, R, R.int(1, 3), 0.8); }
  mb.reset();
}
const SMALL = { grass: 1, weed: 1, fern: 1, daisy: 0, clover: 1 };
