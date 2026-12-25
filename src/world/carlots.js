// The plots that belong to cars: the little car park beside the player's flat, where the cars
// they own stand, and the yards of three dealers (a cheap one, one for sports cars, one for
// dear ones) with an office, a sign and painted places. Which car stands where is the
// business of traffic/garage.js and traffic/dealers.js; here is only the ground.
import { L } from '../gfx/textures.js';
import { F_ALWAYS, F_GLASS } from '../gfx/builder.js';
import { SIGNS } from '../gfx/signs.js';
import { writeText } from '../gfx/glyphs.js';
import { Frame, lin } from './kit.js';

// bays: [x, z, turn], the middle of the car in the plot's frame (x along the street from the
// left, z back from it), turn: how far its nose is swung from straight out to the street
const rowOf = (z, xs, a = 0) => xs.map((x) => [x, z, a]);
export const DEALERS = [
  { id: 'nakano', name: 'Nakano Car Centre', line: 'USED CARS', at: [-1133, -421], board: '#e8421e', ink: '#fff6d8', deck: 'ASPHALT_LIGHT', office: [0.6, 7.4, 17.3, 12.9, 3.0], flags: ['#e8421e', '#f2c21a', '#2a6ad0', '#f4f4f0'],
    bays: [...rowOf(-3.1, [1.8, 4.5, 7.2, 13.7, 16.4, 19.1]), ...rowOf(-14.6, [9.4, 12.0, 14.6, 17.2, 19.6])] },
  { id: 'redline', name: 'Redline Ikebukuro', line: 'SPORTS CARS', at: [-227, -1066], board: '#17181b', ink: '#ff4a2e', deck: 'ASPHALT', office: [0.6, 9.4, 24.8, 20.2, 3.4],
    bays: [...rowOf(-3.1, [1.9, 4.7, 11.9, 14.7]), ...[-9.2, -12.8, -16.4].flatMap((z) => [[3.1, z, 0.82], [13.5, z, -0.82]]), [13.5, -20.6, -0.82]] },
  { id: 'akasaka', name: 'Akasaka Motorcars', line: '', at: [210, -115], board: '#1d1b1a', ink: '#e8d9b8', deck: 'STONE_PATH', office: [0.5, 21.4, 17.7, 15.4, 4.2], hall: [0.5, 21.4, 15.4, 8.4, 4.2],
    bays: [...rowOf(-11.7, [3.9, 8.9, 14.0, 18.6], 0.5), ...rowOf(-3.2, [2.4, 5.6, 16.4, 19.6])] },
];
const HOME_AT = [[-1186, -1034], [-1173, -1033]], BAY = 2.9;

const holds = (lot, [x, z]) => x > lot.x0 && x < lot.x1 && z > lot.z0 && z < lot.z1;
// (while the building is planned: a dealer's office is a building like any other)
export function dealerOf(lot) { return DEALERS.find((d) => holds(lot, d.at)) || null; }
export function officeOf(b, d) {
  const F = Frame.forRect(b.lot, b.lot.front), [x0, x1, za, zb, h] = d.office;
  return { rect: F.rect(x0, -za, x1, -zb), h };
}

// after the city has been planned and named: the two plots by the flat become the car park, and
// every place on the dealers' yards is worked out
export function planCarLots(city) {
  const out = (city.carLots = { home: null, dealers: [] });
  if (city.home) {
    const plots = HOME_AT.map((p) => city.buildings.find((b) => b.lot && holds(b.lot, p))).filter(Boolean), a = city.home.entrance.approach;
    if (plots.length === 2 && plots.every((b) => b !== city.home.b && Math.hypot((b.lot.x0 + b.lot.x1) / 2 - a.x, b.lot.z1 - a.z) < 60)) {
      const dead = new Set(plots.flatMap((b) => b.venues || []));
      // (the ids of the others stay: a hole in the numbers)
      city.venues = city.venues.filter((v) => !dead.has(v));
      for (const ch of city.chunks) if (ch.venues) ch.venues = ch.venues.filter((v) => !dead.has(v));
      const H = (out.home = { bays: [], plots, name: 'Your car park' });
      for (const b of plots) {
        const l = b.lot; Object.assign(b, { type: 'parking', parking: true, carLot: 'home', shells: [], cols: [], screens: [], farSigns: [], venues: [], venue: null, keeps: [], holes: [], core: null, house1: null, corr: null, annex: null, floors: 0, h: 0, konbini: null });
        b.fp = { x0: l.x0, z0: l.z0, x1: l.x1, z1: l.z1 };
        const F = Frame.forRect(b.fp, b.front), n = Math.floor((F.W - 0.8) / BAY), m = (F.W - n * BAY) / 2;
        b.stalls = Array.from({ length: n }, (_, i) => m + BAY * (i + 0.5));
        for (const x of b.stalls) H.bays.push({ x: F.wx(x, -F.D + 2.75), z: F.wz(x, -F.D + 2.75), yaw: F.yaw, back: [F.wx(x, -F.D + 0.55), F.wz(x, -F.D + 0.55)] });
      }
      // the nearest places first
      H.bays.sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z));
      const F = Frame.forRect(plots[1].fp, plots[1].front); H.post = { x: F.wx(F.W - 0.55, -0.7), z: F.wz(F.W - 0.55, -0.7), yaw: F.yaw }; H.x = F.wx(F.W - 1.2, 0.5); H.z = F.wz(F.W - 1.2, 0.5); H.street = { x: F.wx(F.W / 2, 1.5), z: F.wz(F.W / 2, 1.5) };
    }
  }
  for (const d of DEALERS) {
    const b = city.buildings.find((q) => q.dealer === d); if (!b) continue;
    const F = Frame.forRect(b.lot, b.lot.front);
    out.dealers.push({ id: d.id, d, b, name: d.name, F, x: F.wx(F.W / 2, 0.5), z: F.wz(F.W / 2, 0.5), box: F.rect(0, -F.D, F.W, 0), bays: d.bays.map(([x, z, a]) => ({ x: F.wx(x, z), z: F.wz(x, z), yaw: F.yaw + a })) });
  }
  // (nothing of the street's furniture stands on them or in the way in)
  const R = [...(out.home ? out.home.plots.map((b) => b.fp) : []), ...out.dealers.map((q) => q.b.lot)];
  city.onCarLot = (x, z, r = 0) => R.some((q) => x > q.x0 - r && x < q.x1 + r && z > q.z0 - r && z < q.z1 + r);
  return out;
}

// ------------------------------------------------------------------ what one sees
const wall = (F, ctx, x0, z0, x1, z1, h, layer, col) => { F.use(ctx.mb).mat(L[layer]).hex(col).box(x0, 0, z0, x1, h, z1); F.box(ctx, x0, 0, z0, x1, h, z1); };
const lampPost = (F, ctx, x, z, h, reach = 0) => {
  const mb = ctx.mb; F.use(mb).mat(L.METAL).hex('#7c8287').cyl(x, 0, z, 0.06, 0.045, h, 6, 1); mb.box(x - 0.16, h - 0.06, z + reach - 0.09, x + 0.16, h + 0.02, z + reach + 0.17); if (reach) mb.box(x - 0.025, h - 0.03, Math.min(z, z + reach), x + 0.025, h + 0.01, Math.max(z, z + reach));
  mb.mat(L.WHITE, 2.6, 0, 0.1).hex('#f2f6ff').box(x - 0.13, h - 0.08, z + reach - 0.06, x + 0.13, h - 0.055, z + reach + 0.14, { bottom: true });
  F.box(ctx, x - 0.06, 0, z - 0.06, x + 0.06, h, z + 0.06); F.light(ctx, x, h - 0.2, z + reach, lin('#e9f0ff'), h > 4.5 ? 2.1 : 1.5, h > 4.5 ? 15 : 11, 0.12, { pool: h > 4.5 ? 7 : 4.6, poolI: h > 4.5 ? 0.5 : 0.6, halo: 0.35, haloI: 0.4 });
};

export function carLotDetail(b, ctx, rng) {
  if (b.carLot === 'home') homeLot(b, ctx, rng); else dealerLot(b, ctx, rng);
  ctx.mb.reset(); ctx.sb.reset();
}

function homeLot(b, ctx, rng) {
  const mb = ctx.mb, sb = ctx.sb, r = b.fp, F = Frame.forRect(r, b.front), W = F.W, D = F.D;
  mb.reset().mat(L.ASPHALT_LIGHT, 0, 1).hex('#e2e0dc').flat(r.x0, r.z0, r.x1, r.z1, 0.012, 8);
  // the painted places, a number before each and a stop behind the wheels
  const S = b.stalls, z0 = -D + 0.35, z1 = -D + 5.3, first = ctx.city && ctx.city.carLots && ctx.city.carLots.home.plots[1] === b ? 0 : 4;
  F.use(mb).mat(L.PAINT).hex('#e4e4de');
  for (let i = 0; i <= S.length; i++) { const x = i < S.length ? S[i] - BAY / 2 : S[i - 1] + BAY / 2; mb.box(x - 0.05, 0.012, z0, x + 0.05, 0.018, z1, { sides: 0 }); }
  S.forEach((x, i) => {
    F.use(mb).mat(L.CONCRETE).hex('#c9c6bd'); for (const s of [-1, 1]) mb.box(x + s * 0.62 - 0.28, 0.012, -D + 0.98, x + s * 0.62 + 0.28, 0.105, -D + 1.1);
    writeFloor(F, ctx, String(first + S.length - i), x, z1 - 0.45, 0.34);
  });
  // block walls towards the houses, a rail on them
  wall(F, ctx, 0, -D, W, -D + 0.12, 1.25, 'BLOCKWALL', '#d2cec6');
  const solo = first === 0 ? W - 0.12 : 0; if (solo) wall(F, ctx, solo, -D + 0.12, W, -2.0, 1.05, 'BLOCKWALL', '#d2cec6');
  lampPost(F, ctx, first === 0 ? W * 0.5 : W * 0.5, -D + 0.3, 3.9, 0.45);
  // weeds along the wall
  mb.reset();
  if (first) return;
  // the board of the landlord, and the letting sheet
  const x = W - 0.55, z = -0.7;
  F.use(mb).mat(L.METAL).hex('#b9bec2').cyl(x - 0.5, 0, z - 0.05, 0.03, 0.03, 2.35, 6, 1).cyl(x + 0.3, 0, z - 0.05, 0.03, 0.03, 2.35, 6, 1);
  mb.mat(L.PAINT).hex('#f2f0e8').box(x - 0.62, 1.15, z - 0.02, x + 0.42, 2.3, z + 0.02);
  F.box(ctx, x - 0.62, 0, z - 0.05, x + 0.42, 2.35, z + 0.05);
  F.use(sb).mat(0, 0.35, 0, 0.5).white().sign(x - 0.1, 1.72, z + 0.03, 0.5, 0.5, 0, SIGNS.parking[0], false);
  F.use(sb).mat(0, 0.25, 0, 0.5).hex('#1c2b52'); writeText(sb, 'MONTHLY PARKING', x - 0.1, 1.52, z + 0.032, { face: 'heavy', size: 0.1, maxW: 0.84 }); writeText(sb, 'TENANTS ONLY', x - 0.1, 1.33, z + 0.032, { face: 'sans', size: 0.085, maxW: 0.7 });
  // a tin box with the keys and the papers
  F.use(mb).mat(L.METAL).hex('#8d979c').box(x + 0.32, 0.9, z - 0.13, x + 0.54, 1.3, z + 0.05); F.use(mb).hex('#5f676b').box(x + 0.41, 0, z - 0.07, x + 0.45, 0.9, z - 0.03);
}

// a number painted on the ground, read from the street
function writeFloor(F, ctx, str, x, z, size) {
  const sb = ctx.sb, seg = { 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', 0: 'abcdef' }, w = size * 0.5, h = size, t = 0.055, mb = ctx.mb; void sb;
  const n = str.length; [...str].forEach((c, i) => {
    const cx = x + (i - (n - 1) / 2) * (w + 0.1), R = { a: [-w / 2, h / 2 - t, w / 2, h / 2], g: [-w / 2, -t / 2, w / 2, t / 2], d: [-w / 2, -h / 2, w / 2, -h / 2 + t], b: [w / 2 - t, 0, w / 2, h / 2], c: [w / 2 - t, -h / 2, w / 2, 0], f: [-w / 2, 0, -w / 2 + t, h / 2], e: [-w / 2, -h / 2, -w / 2 + t, 0] };
    F.use(mb).mat(L.PAINT).hex('#e4e4de'); for (const s of seg[c]) { const q = R[s]; mb.box(cx + q[0], 0.012, z - q[3], cx + q[2], 0.018, z - q[1], { sides: 0 }); }
  });
}

function dealerLot(b, ctx, rng) {
  const d = b.dealer, mb = ctx.mb, sb = ctx.sb, r = b.lot, F = Frame.forRect(r, b.lot.front), W = F.W, D = F.D, lux = d.id === 'akasaka', [ox0, ox1, oza, ozb, oh] = d.office;
  mb.reset().mat(L[d.deck], 0, 1).hex(lux ? '#d8d2c8' : '#ffffff').flat(r.x0, r.z0, r.x1, r.z1, 0.012, lux ? 3 : 8);
  // the places on the ground
  if (!lux) {
    F.use(mb).mat(L.PAINT).hex('#dcdcd6'); const straight = d.bays.filter((q) => !q[2]);
    for (const [x, z] of straight) for (const s of [-1, 1]) mb.box(x + s * 1.33 - 0.04, 0.012, z - 2.45, x + s * 1.33 + 0.04, 0.018, z + 2.45, { sides: 0 });
    for (const [x, z, a] of d.bays) if (a) { const yaw = F.yaw + a; for (const s of [-1.24, 1.24]) { mb.at(F.wx(x, z), F.oy, F.wz(x, z), yaw).mat(L.PAINT).hex('#dcdcd6').box(s - 0.04, 0.012, -2.35, s + 0.04, 0.018, 2.35, { sides: 0 }); } }
  }
  mb.reset();
  // the name over the office front, lit from above
  const oc = (ox0 + ox1) / 2, bw = Math.min(ox1 - ox0, lux ? 9.5 : 99) - 0.2, by = oh - (lux ? 0.86 : 0.1), bh = lux ? 0.72 : 0.95, zb = -ozb;
  if (!lux) {
    F.use(mb).mat(L.PAINT).hex(d.board).box(oc - bw / 2, by, zb - 0.1, oc + bw / 2, by + bh, zb + 0.14); mb.mat(L.METAL).hex('#8a9095').box(oc - bw / 2, by + bh, zb - 0.1, oc + bw / 2, by + bh + 0.05, zb + 0.3);
    F.use(sb).mat(0, 1.7, F_ALWAYS, 0.2).hex(d.ink); writeText(sb, d.name, oc, by + 0.34, zb + 0.155, { face: d.id === 'redline' ? 'futoblique' : 'heavy', size: 0.44, maxW: bw - 0.5 }); writeText(sb, d.line, oc, by + 0.11, zb + 0.155, { face: 'sans', size: 0.16, track: 0.12, maxW: bw - 0.6 });
    F.light(ctx, oc, by + 0.2, zb + 0.9, lin('#fff2dc'), 1.5, 9, 0.1, { pool: 3.4, halo: 0 });
  }
  // the tall sign at the street
  const px = lux ? W - 0.9 : d.id === 'nakano' ? 9.4 : W - 1.0, pz = lux ? -6.4 : -0.75, ph = lux ? 1.15 : 4.6;
  if (lux) {
    // a low stone with the name on it, by the way in
    const sx = W / 2; F.use(mb).mat(L.I_MARBLE).hex('#3a3734').box(sx - 1.5, 0, -1.05, sx + 1.5, 0.95, -0.75); F.box(ctx, sx - 1.5, 0, -1.05, sx + 1.5, 0.95, -0.75);
    F.use(sb).mat(0, 1.1, F_ALWAYS, 0.2).hex(d.ink); writeText(sb, 'AKASAKA', sx, 0.5, -0.74, { face: 'serif', size: 0.27, track: 0.16, maxW: 2.6 }); writeText(sb, 'MOTORCARS', sx, 0.27, -0.74, { face: 'geo', size: 0.12, track: 0.32, maxW: 2.4 });
  } else {
    F.use(mb).mat(L.METAL).hex('#9aa0a5').cyl(px, 0, pz, 0.09, 0.08, ph, 8, 1); F.box(ctx, px - 0.09, 0, pz - 0.09, px + 0.09, ph, pz + 0.09);
    F.use(mb).mat(L.PAINT).hex(d.board).box(px - 0.62, ph - 1.9, pz - 0.09, px + 0.62, ph, pz + 0.09);
    for (const s of [1, -1]) {
      const G = s > 0 ? F : new Frame(F.wx(2 * px, 2 * pz), F.wz(2 * px, 2 * pz), F.yaw + Math.PI, F.oy), X = px, Z = pz + 0.1; const g = s > 0 ? [X, Z] : [px, pz + 0.1];
      G.use(sb).mat(0, 1.6, F_ALWAYS, 0.2).hex(d.ink); const w = d.name.split(' '); w.forEach((t, i) => writeText(sb, t, g[0], ph - 0.55 - i * 0.38, g[1], { face: d.id === 'redline' ? 'futoblique' : 'heavy', size: 0.34, maxW: 1.06 })); writeText(sb, d.line, g[0], ph - 1.72, g[1], { face: 'sans', size: 0.13, maxW: 1.02, track: 0.06 });
    }
    F.light(ctx, px, ph - 1, pz + 0.7, lin(d.id === 'redline' ? '#ff9a80' : '#ffe9c0'), 0.9, 7, 0.1, { pool: 2.2, halo: 0 });
  }
  if (lux) showroom(F, ctx, d); else {
    // lamps over the yard, and strings of pennants between them
    const posts = d.id === 'nakano' ? [[8.5, -9.4], [W - 0.35, -8.9], [0.35, -8.9]] : [[0.3, -7.2], [W - 0.3, -7.2], [W - 0.3, -18.4], [0.3, -18.4]];
    for (const [x, z] of posts) lampPost(F, ctx, x, z, 5.0, 0);
    const col = d.flags || ['#ff4a2e', '#e9e9e4', '#1c1d20'], run = (a, c) => { const n = Math.round(Math.hypot(c[0] - a[0], c[1] - a[1]) / 0.55); for (let i = 0; i < n; i++) { const p = (t) => { const k = t; return [a[0] + (c[0] - a[0]) * k, 4.72 - Math.sin(k * Math.PI) * 0.42, a[1] + (c[1] - a[1]) * k]; }, u = p(i / n), v = p((i + 0.62) / n), m = [(u[0] + v[0]) / 2, u[1] - 0.34, (u[2] + v[2]) / 2], w = p((i + 1) / n); F.use(mb).mat(L.PAINT).hex('#e8e8e4').beam(u[0], u[1], u[2], w[0], w[1], w[2], 0.012, 0.012); mb.hex(col[i % col.length]); mb.quad(m[0], m[1], m[2], v[0], v[1], v[2], u[0], u[1], u[2], m[0], m[1], m[2]); mb.quad(m[0], m[1], m[2], u[0], u[1], u[2], v[0], v[1], v[2], m[0], m[1], m[2]); } };
    if (d.id === 'nakano') { run([0.35, -8.9], [8.5, -9.4]); run([8.5, -9.4], [W - 0.35, -8.9]); } else { run([0.3, -7.2], [W - 0.3, -7.2]); run([W - 0.3, -18.4], [0.3, -18.4]); }
    // low walls at the sides, a chain rail at the street between the places and the way in
    wall(F, ctx, 0, -D, W, -D + 0.12, 1.5, 'BLOCKWALL', '#cfcbc2'); wall(F, ctx, 0, -D + 0.12, 0.12, -0.3, 0.9, 'BLOCKWALL', '#cfcbc2'); wall(F, ctx, W - 0.12, -D + 0.12, W, -0.3, 0.9, 'BLOCKWALL', '#cfcbc2');
  }
  mb.reset();
}

// the dear one: a deep roof on thin columns before the offices, open to the street
function showroom(F, ctx, d) {
  const mb = ctx.mb, sb = ctx.sb, [x0, x1, za, zb, h] = d.hall;
  F.use(mb).mat(L.I_MARBLE, 0, 1).hex('#efece6'); { const q = F.rect(x0, -za, x1, -zb); mb.reset(); mb.mat(L.I_MARBLE, 0, 1).hex('#efece6').flat(q.x0, q.z0, q.x1, q.z1, 0.02, 3); }
  // roof, its bright underside, the fascia with the name
  F.use(mb).mat(L.PAINT).hex('#2a2826').box(x0 - 0.2, h, -za, x1 + 0.2, h + 0.5, -zb + 0.5); mb.mat(L.WHITE).hex('#f4f1ea').box(x0, h - 0.03, -za, x1, h, -zb + 0.3, { bottom: true, sides: 0 });
  F.box(ctx, x0 - 0.2, h, -za, x1 + 0.2, h + 0.5, -zb + 0.5);
  F.use(sb).mat(0, 1.5, F_ALWAYS, 0.2).hex(d.ink); writeText(sb, 'AKASAKA MOTORCARS', (x0 + x1) / 2, h + 0.14, -zb + 0.515, { face: 'serif', size: 0.3, track: 0.14 });
  // the side walls: glass between dark posts
  for (const x of [x0, x1]) {
    F.use(mb).mat(L.METAL).hex('#24221f'); for (const z of [-za + 0.05, -(za + zb) / 2, -zb]) mb.box(x - 0.06, 0, z - 0.06, x + 0.06, h, z + 0.06); mb.box(x - 0.05, 0, -za, x + 0.05, 0.1, -zb); mb.box(x - 0.05, 2.9, -za, x + 0.05, 2.98, -zb);
    F.box(ctx, x - 0.06, 0, -za, x + 0.06, h, -zb + 0.06);
  }
  for (const x of [x0 + 6.6, x1 - 7.6]) { F.use(mb).mat(L.METAL, 0, F_GLASS).hex('#2a2826').cyl(x, 0, -zb + 0.15, 0.09, 0.09, h, 10, 0); F.box(ctx, x - 0.09, 0, -zb + 0.06, x + 0.09, h, -zb + 0.24); }
  // light lines in the ceiling over the cars
  for (const [x, z] of d.bays) if (z < -8) {
    F.use(mb).mat(L.WHITE, 3.4, F_ALWAYS).hex('#fff6e6'); for (const s of [-0.9, 0.9]) mb.box(x + s - 0.05, h - 0.06, z - 1.9, x + s + 0.05, h - 0.035, z + 1.9, { bottom: true });
    F.light(ctx, x, h - 0.4, z, lin('#fff3e2'), 1.6, 7.5, 0, { pool: 2.6, halo: 0, always: true });
  }
  // box trees at the way in
  for (const x of [F.W / 2 - 2.4, F.W / 2 + 2.4]) { F.use(mb).mat(L.CONCRETE).hex('#4a4743').cbox(x, 0, -1.0, 0.55, 0.55, 0.55); F.box(ctx, x - 0.28, 0, -1.28, x + 0.28, 0.9, -0.72); F.use(mb).mat(L.GRASS).hex('#6a8a58').blob(x, 0.86, -1.0, 0.36, 0.36, 0.36, 10, 7, 0, 7); }
}
