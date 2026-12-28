// More street furniture: hydrants, utility cabinets, garbage points, jizo shrines,
// planters, notice boards, bike racks, roadworks and construction sites.
import { put } from './flora/plant.js';
import { L } from '../gfx/textures.js';
import { F_GLASS, F_SWAY, F_ALWAYS, F_CUTOUT } from '../gfx/builder.js';
import { lin, isClear } from './kit.js';
import { openAir } from './near.js';
import { bicycle, trafficCone, chochin } from './props.js';
import { vehicle } from './vehicles.js';

const RED_LAMP = lin('#ff3a20');
const WORK = lin('#fff0d8');

export function hydrant(ctx, x, z, yaw) {
  const mb = ctx.mb;
  mb.at(x, 0, z, yaw).mat(L.PAINT, 0, F_GLASS).hex('#d42020');
  mb.cyl(0, 0, 0, 0.16, 0.16, 0.08, 8, 1);
  mb.cyl(0, 0.08, 0, 0.12, 0.12, 0.5, 8, 0);
  mb.blob(0, 0.58, 0, 0.13, 0.1, 0.13, 8, 3, 0, 1);
  mb.cyl(0, 0.66, 0, 0.035, 0.035, 0.06, 5, 1);
  mb.xcyl(-0.24, -0.1, 0.42, 0, 0.055, 6).xcyl(0.1, 0.24, 0.42, 0, 0.055, 6);
  mb.mat(L.METAL).hex('#c8c8c0').xcyl(-0.27, -0.24, 0.42, 0, 0.065, 6).xcyl(0.24, 0.27, 0.42, 0, 0.065, 6);
  // 消火栓 sign on its own pole
  mb.mat(L.METAL).hex('#c8ccce').cyl(0.55, 0, -0.1, 0.03, 0.03, 2.4, 5, 1);
  mb.mat(L.PAINT).hex('#d82020').rbox(0.33, 1.95, -0.08, 0.77, 2.4, -0.04, 0.05, 1, 0.01);
  mb.mat(L.WHITE).hex('#f4f4f0').box(0.37, 2.12, -0.04, 0.73, 2.2, -0.035, { sides: 4, top: false });
  mb.reset();
  ctx.box(x - 0.2, 0, z - 0.2, x + 0.2, 0.7, z + 0.2);
  { const c = Math.cos(yaw), s = Math.sin(yaw), px = x + 0.55 * c - 0.1 * s, pz = z - 0.55 * s - 0.1 * c; ctx.box(px - 0.05, 0, pz - 0.05, px + 0.05, 2.4, pz + 0.05); }
}

export function utilityCabinet(ctx, x, z, yaw, rng) {
  const mb = ctx.mb;
  const w = rng.range(0.7, 1.1), h = rng.range(1.0, 1.4), d = rng.range(0.35, 0.5);
  mb.at(x, 0, z, yaw).mat(L.CONCRETE).hex('#a8a49c').box(-w / 2 - 0.05, 0, -d / 2 - 0.05, w / 2 + 0.05, 0.12, d / 2 + 0.05);
  mb.mat(L.PAINT).hex(rng.pick(['#9aa49a', '#b8bab4', '#8a9a8a', '#c4c0b0']));
  mb.rbox(-w / 2, 0.12, -d / 2, w / 2, 0.12 + h, d / 2, 0.06, 2, 0.04);
  mb.mat(L.GRATING).hex('#7a7c78').box(-w / 2 + 0.08, 0.25, d / 2, w / 2 - 0.08, 0.4, d / 2 + 0.005, { sides: 4, top: false });
  mb.mat(L.METAL).hex('#5a5c5a').box(w / 2 - 0.12, 0.6, d / 2, w / 2 - 0.08, 0.8, d / 2 + 0.02);
  mb.mat(L.WHITE).hex('#f0f0e8').box(-w / 2 + 0.1, h - 0.1, d / 2, -w / 2 + 0.4, h - 0.02, d / 2 + 0.004, { sides: 4, top: false });
  mb.reset();
  const s = Math.sin(yaw), c = Math.cos(yaw);
  ctx.spot(x + s * (d / 2 + 0.01), 0.12 + h * 0.55, z + c * (d / 2 + 0.01), s, c, w * 0.9, h * 0.75, 'box');
  ctx.spot(x + c * (w / 2 + 0.01), 0.12 + h * 0.55, z - s * (w / 2 + 0.01), c, -s, d * 0.9, h * 0.75, 'box');
  ctx.spot(x - c * (w / 2 + 0.01), 0.12 + h * 0.55, z + s * (w / 2 + 0.01), -c, s, d * 0.9, h * 0.75, 'box');
  ctx.turned(x, z, yaw, w / 2, d / 2, 0, h + 0.12);
  if (rng.chance(0.6)) ctx.emit('hum', x, 0.8, z);
}

// Garbage collection point: bags piled under a green crow net, or a folding mesh cage
// A net thrown over a heap: it lies on the bags (B: x, z, radius, height of each), hangs in folds
// between them and ends in an uneven hem on the ground
export function drape(mb, B, col, seed = 1) {
  let X0 = 9, X1 = -9, Z0 = 9, Z1 = -9; for (const [x, z, r] of B) { X0 = Math.min(X0, x - r); X1 = Math.max(X1, x + r); Z0 = Math.min(Z0, z - r); Z1 = Math.max(Z1, z + r); }
  const m = 0.13, nx = 12, nz = 9, w = X1 - X0 + 2 * m, d = Z1 - Z0 + 2 * m, wob = (i, j) => { const v = Math.sin(i * 12.99 + j * 78.23 + seed * 3.7) * 43758.5; return v - Math.floor(v) - 0.5; };
  const at = (i, j) => { const e = i === 0 || j === 0 || i === nx || j === nz, x = X0 - m + w * i / nx + wob(i, j) * (e ? 0.1 : 0.05), z = Z0 - m + d * j / nz + wob(j, i + 40) * (e ? 0.1 : 0.05); let h = 0.012; for (const [bx, bz, r, H] of B) { const q = Math.hypot(x - bx, z - bz) / (r * 1.18); if (q < 1) h = Math.max(h, H * Math.sqrt(1 - q * q * q) + 0.012); else if (q < 1.7) h = Math.max(h, H * 0.3 * (1.7 - q) * (1.7 - q)); } return [x, e ? 0.012 : h + wob(i, j + 9) * 0.022, z]; };
  const P = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) P.push(at(i, j)); const g = (i, j) => P[Math.max(0, Math.min(nz, j)) * (nx + 1) + Math.max(0, Math.min(nx, i))];
  mb.mat(L.NETTING).hex(col); mb.grow(P.length, nx * nz * 6); const b = mb.n;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const p = g(i, j), a = g(i + 1, j), c = g(i - 1, j), u = g(i, j + 1), v = g(i, j - 1), dx = (a[1] - c[1]) / Math.max(0.02, a[0] - c[0]), dz = (u[1] - v[1]) / Math.max(0.02, u[2] - v[2]), l = Math.hypot(dx, 1, dz); mb.vert(p[0], p[1], p[2], -dx / l, 1 / l, -dz / l, p[0] * 0.8, (p[2] + p[1]) * 0.8); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = b + j * (nx + 1) + i, c = a + nx + 1; mb.tri(a, c, a + 1); mb.tri(a + 1, c, c + 1); }
}

export function garbagePoint(ctx, x, z, yaw, rng) {
  const mb = ctx.mb;
  mb.at(x, 0, z, yaw);
  if (rng.chance(0.5)) {
    const n = rng.int(4, 7), B = [];
    for (let i = 0; i < n; i++) {
      const bx = -0.5 + 1.0 * (i % 4) / 3 + rng.range(-0.08, 0.08), bz = i < 4 ? rng.range(-0.22, 0) : rng.range(0.1, 0.26); B.push([bx, bz, 0.25, 0.42 + rng.range(-0.05, 0.08)]);
      mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex(rng.pick(['#e8ecee', '#dfe6ea', '#f0f0e8', '#c8d8e8']));
      mb.blob(bx, 0.19, bz, 0.24, 0.2, 0.23, 8, 5, 0.18, i + 3);
    }
    drape(mb, B, rng.chance(0.6) ? '#5c7a62' : rng.chance(0.6) ? '#4d6a8a' : '#b8a550', n + Math.round(x));
  } else {
    mb.mat(L.CHAINLINK, 0, F_CUTOUT).hex('#c8d0c8').box(-0.8, 0.02, -0.45, 0.8, 0.95, 0.45);
    mb.mat(L.METAL).hex('#3a7a4a').box(-0.82, 0.95, -0.47, 0.82, 1.0, 0.47);
    mb.box(-0.82, 0, -0.47, -0.78, 0.95, -0.43).box(0.78, 0, -0.47, 0.82, 0.95, -0.43);
    mb.box(-0.82, 0, 0.43, -0.78, 0.95, 0.47).box(0.78, 0, 0.43, 0.82, 0.95, 0.47);
  }
  // collection day board
  mb.mat(L.METAL).hex('#c8ccce').cyl(0.95, 0, 0, 0.025, 0.025, 1.3, 4, 1);
  mb.mat(L.WHITE).hex('#f2f0e8').box(0.7, 1.0, -0.01, 1.2, 1.28, 0.01);
  mb.mat(L.PAINT).hex('#2a8a4a').box(0.7, 1.28, -0.012, 1.2, 1.35, 0.012);
  mb.reset();
  ctx.turned(x, z, yaw, 0.85, 0.5, 0, 0.9);
}

// Small roadside shrine (hokora) with a jizo statue in a red bib
export function jizo(ctx, x, z, yaw, rng) {
  const mb = ctx.mb;
  mb.at(x, 0, z, yaw).mat(L.STONE_PATH).hex('#8a8680').box(-0.55, 0, -0.45, 0.55, 0.35, 0.45);
  mb.mat(L.WOOD).hex('#6a4a2e');
  mb.box(-0.45, 0.35, -0.38, -0.4, 1.35, -0.33).box(0.4, 0.35, -0.38, 0.45, 1.35, -0.33);
  mb.box(-0.45, 0.35, 0.33, -0.4, 1.35, 0.38).box(0.4, 0.35, 0.33, 0.45, 1.35, 0.38);
  mb.box(-0.45, 0.35, -0.38, 0.45, 1.25, -0.33);
  mb.mat(L.ROOF_TILE_GREY).hex('#ffffff').gableRoof(-0.6, -0.55, 0.6, 0.55, 1.35, 0.35, false, 0.12, 1);
  // statues
  const n = rng.int(1, 3);
  for (let i = 0; i < n; i++) {
    const sx = (i - (n - 1) / 2) * 0.24;
    mb.mat(L.CONCRETE).hex('#9a968c').cyl(sx, 0.35, 0, 0.08, 0.07, 0.32, 6, 1);
    mb.blob(sx, 0.75, 0, 0.065, 0.075, 0.065, 6, 3, 0, i + 1);
    mb.mat(L.PAINT).hex('#c82020').cyl(sx, 0.52, 0.0, 0.095, 0.08, 0.14, 6, 0);
  }
  // offerings: cup, flowers
  mb.mat(L.WHITE).hex('#f0f0e8').cyl(-0.3, 0.35, 0.25, 0.04, 0.04, 0.06, 6, 1);
  mb.mat(L.FOLIAGE, 0, F_SWAY).hex('#e8c040').blob(0.32, 0.5, 0.25, 0.08, 0.1, 0.08, 4, 3, 0.3, 4);
  mb.reset();
  chochin(ctx, x + Math.cos(yaw) * 0.32 + Math.sin(yaw) * 0.25, 1.05, z - Math.sin(yaw) * 0.32 + Math.cos(yaw) * 0.25, 0.1, 0.35);
  ctx.box(x - 0.55, 0, z - 0.55, x + 0.55, 1.5, z + 0.55);
}

export function planter(ctx, x, z, yaw, len, rng) {
  const mb = ctx.mb;
  mb.at(x, 0, z, yaw).mat(L.CONCRETE).hex(rng.pick(['#b8b4ac', '#a09c94', '#c8c0b0']));
  mb.rbox(-len / 2, 0, -0.45, len / 2, 0.55, 0.45, 0.18, 3, 0.05);
  mb.mat(L.DIRT).hex('#5a4a3a').box(-len / 2 + 0.1, 0.5, -0.35, len / 2 - 0.1, 0.53, 0.35, { sides: 0 });
  const sp = rng.pick([['bush', 'box'], ['azalea', 'azPink'], ['holly', 'laurel'], ['azalea', 'azWhite'], ['lavender', 'lavender'], ['bush', 'laurel']]);
  for (let a = -len / 2 + 0.4; a < len / 2 - 0.3; a += 0.55) {
    put(ctx, sp[0], x + a * Math.cos(yaw), 0.46, z - a * Math.sin(yaw), rng.range(0.4, 0.5), rng.range(0.45, 0.65), sp[1], rng);
  }
  mb.reset();
  const c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw));
  ctx.box(x - (len / 2) * c - 0.45 * s, 0, z - (len / 2) * s - 0.45 * c, x + (len / 2) * c + 0.45 * s, 0.6, z + (len / 2) * s + 0.45 * c);
}

// Neighbourhood notice board (keijiban) with a little roof and posters
export function noticeBoard(ctx, x, z, yaw, rng) {
  const mb = ctx.mb;
  mb.at(x, 0, z, yaw).mat(L.METAL).hex('#4a5a4a');
  mb.box(-0.95, 0, -0.04, -0.89, 1.9, 0.04).box(0.89, 0, -0.04, 0.95, 1.9, 0.04);
  mb.mat(L.WOOD).hex('#8a7050').box(-0.9, 0.8, -0.03, 0.9, 1.85, 0.03);
  mb.mat(L.METAL).hex('#3a4a3a').box(-1.05, 1.88, -0.22, 1.05, 1.95, 0.22);
  // posters
  for (let i = 0; i < rng.int(3, 6); i++) {
    const px = rng.range(-0.75, 0.6), py = rng.range(0.9, 1.5);
    mb.mat(L.WHITE).hex(rng.pick(['#f4f2ea', '#fff8c8', '#e8f0f8', '#ffe0e0', '#e0f4e0'])).box(px, py, 0.03, px + rng.range(0.2, 0.32), py + rng.range(0.25, 0.32), 0.035 + i * 0.004, { sides: 4, top: false });
  }
  mb.reset();
  ctx.turned(x, z, yaw, 1.0, 0.12, 0, 1.95);
}

export function bikeRack(ctx, x, z, yaw, n, rng) {
  const mb = ctx.mb;
  mb.at(x, 0, z, yaw).mat(L.METAL).hex('#8a9096');
  const len = n * 0.6;
  mb.box(-len / 2, 0, -0.05, len / 2, 0.08, 0.05);
  for (let i = 0; i < n; i++) mb.box(-len / 2 + 0.3 + i * 0.6 - 0.02, 0.08, -0.25, -len / 2 + 0.3 + i * 0.6 + 0.02, 0.3, 0.25);
  mb.reset();
  const c = Math.cos(yaw), s = Math.sin(yaw);
  for (let i = 0; i < n; i++) {
    if (!rng.chance(0.75)) continue;
    // every other bike stands a little further in, so neighbouring handlebars miss each other
    const a = -len / 2 + 0.3 + i * 0.6, f = i % 2 ? 0.16 : -0.06;
    bicycle(mb, x + c * a + s * f, z - s * a + c * f, yaw + Math.PI / 2 + rng.range(-0.05, 0.05), rng.pick(['#c0c4c8', '#2a2a2a', '#c83030', '#3050a0', '#e8e8e0', '#e8c020']));
  }
}

// Yellow/black striped barrier with blinking lamp
export function barrier(ctx, x, z, yaw, thr = 0) {
  const mb = ctx.mb;
  mb.at(x, 0, z, yaw).mat(L.PAINT).hex('#f0f0ea');
  mb.box(-0.62, 0, -0.18, -0.55, 0.85, 0.18).box(0.55, 0, -0.18, 0.62, 0.85, 0.18);
  for (let i = 0; i < 6; i++) mb.hex(i % 2 ? '#1a1a1a' : '#f0c020').box(-0.6 + i * 0.2, 0.62, -0.02, -0.4 + i * 0.2, 0.8, 0.02);
  mb.mat(L.WHITE, 2.6, F_ALWAYS).hex('#ff4020').blob(0.58, 0.9, 0, 0.06, 0.07, 0.06, 6, 4, 0, 1);
  mb.reset();
  ctx.gb.halo(x + Math.cos(yaw) * 0.58, 0.95, z - Math.sin(yaw) * 0.58, 0.35, RED_LAMP, 0.8, thr, true);
  ctx.turned(x, z, yaw, 0.62, 0.18, 0, 0.9);
}

// Short roadworks zone at the edge of a carriageway: cones, barriers, a lamp, a kei truck
export function roadworks(ctx, x, z, alongYaw, rng) {
  const c = Math.cos(alongYaw), s = Math.sin(alongYaw);
  const P = (a, o) => [x + c * a + s * o, z - s * a + c * o];
  for (let a = -4; a <= 4; a += 1.6) { const [px, pz] = P(a, 0); trafficCone(ctx.mb, px, pz); }
  for (const a of [-4.8, 4.8]) { const [px, pz] = P(a, 0.9); barrier(ctx, px, pz, alongYaw + Math.PI / 2, 0.02); }
  ctx.mb.reset().mat(L.ASPHALT).hex('#3a3a3c');
  const [ax, az] = P(0, 1.0);
  ctx.mb.at(ax, 0, az, alongYaw).box(-3, 0.005, -0.7, 3, 0.02, 0.7, { sides: 0 });
  ctx.mb.reset();
  const [tx, tz] = P(rng.range(-1.5, 1.5), 1.2);
  vehicle(ctx, tx, tz, alongYaw + Math.PI / 2, 'truck', rng);
  // work lamp on a tripod
  const [lx, lz] = P(3.2, 1.9);
  ctx.mb.at(lx, 0, lz, 0).mat(L.METAL).hex('#e8c020');
  ctx.mb.beam(0, 0, -0.3, 0, 2.2, 0, 0.04, 0.04).beam(0.26, 0, 0.15, 0, 2.2, 0, 0.04, 0.04).beam(-0.26, 0, 0.15, 0, 2.2, 0, 0.04, 0.04);
  ctx.mb.mat(L.WHITE, 3, 0, 0.0).hex('#fff4e0').box(-0.25, 2.2, -0.1, 0.25, 2.45, 0.1);
  ctx.mb.reset();
  ctx.light(lx, 2.3, lz, WORK, 2.2, 10, 0.0, { pool: 4, halo: 0.6 });
  ctx.box(lx - 0.3, 0, lz - 0.3, lx + 0.3, 2.4, lz + 0.3);
}

// Construction site on a lot: hoarding with a gate, scaffold tower in netting, site cabin
export function constructionSite(ctx, r, F, rng) {
  const mb = ctx.mb;
  const W = F.W, D = F.D;
  // ground
  mb.reset().mat(L.DIRT, 0, 1).hex('#ffffff').flat(r.x0, r.z0, r.x1, r.z1, 0.012, 4);
  // hoarding panels all round (white with a green band), gate on the street side
  const gate0 = W / 2 - 2.2, gate1 = W / 2 + 2.2;
  const panel = (x0, z0, x1, z1) => {
    F.use(mb).mat(L.PAINT).hex('#ecece6').box(Math.min(x0, x1), 0, Math.min(z0, z1), Math.max(x0, x1), 2.8, Math.max(z0, z1));
    mb.hex('#2a8a4a').box(Math.min(x0, x1) - 0.005, 2.3, Math.min(z0, z1) - 0.005, Math.max(x0, x1) + 0.005, 2.5, Math.max(z0, z1) + 0.005, { top: false });
    F.box(ctx, Math.min(x0, x1), 0, Math.min(z0, z1), Math.max(x0, x1), 2.8, Math.max(z0, z1));
  };
  panel(0.1, -0.15, gate0, -0.05);
  panel(gate1, -0.15, W - 0.1, -0.05);
  panel(0.1, -D + 0.1, W - 0.1, -D + 0.2);
  panel(0.1, -D + 0.1, 0.2, -0.05);
  panel(W - 0.2, -D + 0.1, W - 0.1, -0.05);
  // sliding mesh gate, half open
  F.use(mb).mat(L.CHAINLINK, 0, F_CUTOUT).hex('#d8dcd8').box(gate0, 0.05, -0.12, gate0 + 2.2, 2.4, -0.08);
  F.box(ctx, gate0, 0, -0.12, gate0 + 2.2, 2.4, -0.08);
  // scaffold tower wrapped in netting
  const sx0 = 1.2, sx1 = Math.min(W - 1.2, sx0 + rng.range(5, 9)), sz0 = -D + 1.2, sz1 = Math.min(-2.5, sz0 + rng.range(4, 7));
  const sh = rng.range(9, 16);
  if (sx1 - sx0 > 2 && sz1 - sz0 > 2) {
    F.use(mb).mat(L.CONCRETE).hex('#9a968e').box(sx0 + 0.6, 0, sz0 + 0.6, sx1 - 0.6, sh * rng.range(0.4, 0.8), sz1 - 0.6);
    mb.mat(L.NETTING).hex(rng.chance(0.5) ? '#ffffff' : '#a8c8a0');
    mb.box(sx0, 0.3, sz0, sx1, sh, sz1, { top: false });
    mb.mat(L.METAL).hex('#8a8e92');
    for (const px of [sx0 - 0.04, sx1]) for (const pz of [sz0 - 0.04, sz1]) mb.box(px, 0, pz, px + 0.05, sh + 1, pz + 0.05);
    for (let y = 1.8; y < sh; y += 1.8) mb.box(sx0 - 0.05, y, sz1, sx1 + 0.05, y + 0.05, sz1 + 0.05).box(sx0 - 0.05, y, sz0 - 0.05, sx1 + 0.05, y + 0.05, sz0);
    F.box(ctx, sx0, 0, sz0, sx1, sh, sz1);
    // red warning lamp on top
    F.use(mb).mat(L.WHITE, 2.6, F_ALWAYS).hex('#ff3020').box(sx1 - 0.15, sh + 1, sz1 - 0.1, sx1 + 0.05, sh + 1.15, sz1 + 0.1);
    F.light(ctx, sx1, sh + 1.1, sz1, RED_LAMP, 0.6, 4, 0, { always: true, pool: 0, halo: 0.5, haloI: 0.8 });
  }
  // site cabin + portable toilet
  if (W > 9) {
    F.use(mb).mat(L.CORRUGATED).hex('#e8e8e0').box(W - 4.4, 0, -4.2, W - 0.6, 2.5, -2.0);
    mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#506070').box(W - 3.8, 1.2, -2.0, W - 2.6, 1.9, -1.99, { sides: 4 });
    F.box(ctx, W - 4.4, 0, -4.2, W - 0.6, 2.5, -2.0);
    F.use(mb).mat(L.PAINT).hex('#3a7ad8').box(0.7, 0, -2.4, 1.6, 2.3, -1.5);
    F.box(ctx, 0.7, 0, -2.4, 1.6, 2.3, -1.5);
  }
  mb.reset();
  // cones and a barrier at the gate, sign board
  for (let i = 0; i < 3; i++) { const x = F.wx(gate0 + 0.6 + i * 1.4, 0.6), z = F.wz(gate0 + 0.6 + i * 1.4, 0.6); if (openAir(ctx, x - 0.2, 0, z - 0.2, x + 0.2, 0.7, z + 0.2)) trafficCone(mb, x, z); }
  // (the barrier stands out on the pavement: not where a neighbour is built further forward)
  if (!ctx.curB || isClear(ctx.curB, F.wbox(gate1 + 0.1, 0, 0.3, gate1 + 1.5, 1.0, 0.7), { own: false })) barrier(ctx, F.wx(gate1 + 0.8, 0.5), F.wz(gate1 + 0.8, 0.5), F.yaw, 0.02);
  F.use(mb).mat(L.WHITE).hex('#f4f4f0').box(1.0, 1.0, -0.04, 2.2, 2.2, 0.0);
  mb.mat(L.PAINT).hex('#2a8a4a').box(1.0, 2.0, -0.002, 2.2, 2.2, 0.004, { sides: 4 });
  mb.reset();
}

// Traffic signal controller: grey cabinet strapped to a signal pole (local +z = away from the pole)
export function signalController(ctx, x, z, yaw) {
  const cx = x + Math.sin(yaw) * 0.3, cz = z + Math.cos(yaw) * 0.3;
  if (!openAir(ctx, cx - 0.3, 1.6, cz - 0.3, cx + 0.3, 2.5, cz + 0.3)) return;
  const mb = ctx.mb;
  mb.at(x, 0, z, yaw).mat(L.PAINT).hex('#b8bcb8').rbox(-0.28, 1.6, 0.12, 0.28, 2.5, 0.48, 0.03, 1, 0.02);
  mb.mat(L.METAL).hex('#7a7e7a').box(-0.2, 1.75, 0.1, 0.2, 1.8, 0.14).box(-0.2, 2.3, 0.1, 0.2, 2.35, 0.14);
  mb.box(0.22, 1.9, 0.48, 0.25, 2.1, 0.5);
  mb.mat(L.WHITE).hex('#f0f0e8').box(-0.2, 2.32, 0.48, 0.05, 2.42, 0.485, { sides: 4, top: false });
  mb.reset();
  const s = Math.sin(yaw), c = Math.cos(yaw);
  ctx.spot(x + s * 0.49, 2.05, z + c * 0.49, s, c, 0.5, 0.8, 'box');
}

// Flexible delineator post (orange or white with reflective bands)
export function delineator(mb, x, z, col = '#f06a1a') {
  mb.at(x, 0, z, 0).mat(L.PAINT).hex('#2a2a2a').cyl(0, 0, 0, 0.13, 0.13, 0.05, 6, 1);
  mb.hex(col).cyl(0, 0.05, 0, 0.04, 0.035, 0.75, 6, 1);
  mb.mat(L.WHITE, 0, F_GLASS).hex('#f4f4f4').cyl(0, 0.55, 0, 0.042, 0.042, 0.05, 6, 0).cyl(0, 0.66, 0, 0.04, 0.04, 0.05, 6, 0);
  mb.reset();
  if (mb.ctx) mb.ctx.box(x - 0.06, 0, z - 0.06, x + 0.06, 0.8, z + 0.06);
}

// Coin-parking meter on the kerb: post, head with a small screen and a numbered bay plate
export function parkingMeter(ctx, x, z, yaw, rng) {
  const mb = ctx.mb;
  mb.at(x, 0, z, yaw).mat(L.METAL).hex('#8a9096').cyl(0, 0, 0, 0.05, 0.05, 1.0, 6, 1);
  mb.mat(L.PAINT, 0, F_GLASS).hex(rng.pick(['#e8e8e4', '#d8d4c8', '#3a6ab0'])).rbox(-0.14, 1.0, -0.1, 0.14, 1.42, 0.1, 0.03, 1, 0.02);
  mb.mat(L.WHITE, 1.2, 0, 0.3).hex('#9ad8ff').box(-0.08, 1.26, 0.1, 0.08, 1.35, 0.105, { sides: 4, top: false });
  mb.mat(L.PAINT).hex('#2a2a2a').box(-0.06, 1.1, 0.1, 0.06, 1.16, 0.11);
  mb.mat(L.PAINT).hex('#d82020').box(-0.1, 1.42, -0.04, 0.1, 1.5, 0.04);
  mb.reset();
  ctx.box(x - 0.15, 0, z - 0.15, x + 0.15, 1.45, z + 0.15);
}
