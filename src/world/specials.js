// Landmark sites occupying whole superblocks: a forest shrine park, a park with a
// red lattice tower and a temple district with a five-storey pagoda.
import { RNG, hashF } from '../core/rng.js';
import { L } from '../gfx/textures.js';
import { F_ALWAYS, F_SWAY, F_GROUND, F_GLASS } from '../gfx/builder.js';
import { SIGNS, SIGN_BY_KEY } from '../gfx/signs.js';
import { railDist, segDist } from './layout.js';
import { Frame, lin } from './kit.js';
import { tree, streetLamp, chochin, bench, vending, wire } from './props.js';
import { torii, stoneLantern } from './buildings.js';
import { centralPark } from './centralpark.js';
import { perchAt } from './wildlife/spots.js';

const CURB = 0.14;
const VERM = '#c8402a';

export function buildSpecialStatic(sp, ctx, city) {
  if (sp.kind === 'centralpark') { centralPark(sp.block, ctx, city); return; }
  const fn = { yoyogi, shiba, asakusa }[sp.kind];
  if (fn) fn(sp.block, ctx, city, new RNG(sp.block.seed));
}
export function buildSpecialDetail() { /* landmarks are fully static */ }

// ------------------------------------------------------------------ helpers
function inner(b) { return { x0: b.x0 + b.sw.w, z0: b.z0 + b.sw.n, x1: b.x1 - b.sw.e, z1: b.z1 - b.sw.s }; }

function pathStrip(mb, pts, w, layer, y = CURB + 0.02, color = '#ffffff') {
  mb.reset().mat(layer, 0, F_GROUND).hex(color);
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1;
    const px = (-dz / l) * w / 2, pz = (dx / l) * w / 2;
    const ex = (dx / l) * w / 2, ez = (dz / l) * w / 2; // extend to cover joints
    mb.quad(ax - px - ex, y, az - pz - ez, ax + px - ex, y, az + pz - ez, bx + px + ex, y, bz + pz + ez, bx - px + ex, y, bz - pz + ez, ax / 3, az / 3, bx / 3, bz / 3);
  }
}
function nearPath(paths, x, z, m) {
  for (const p of paths) for (let i = 0; i < p.pts.length - 1; i++) {
    if (segDist(x, z, p.pts[i][0], p.pts[i][1], p.pts[i + 1][0], p.pts[i + 1][1]) < p.w / 2 + m) return true;
  }
  return false;
}
// cheap forest tree for large static woods
export function forestTree(ctx, x, z, rng, kind, y = CURB) {
  const mb = ctx.mb;
  const s = rng.range(0.9, 1.5);
  const h = (kind === 'pine' ? 6 : 5) * s;
  mb.at(x, y, z, rng.next() * 6.28).mat(L.BARK).hex('#4a3a2c').cyl(0, 0, 0, 0.3 * s, 0.18 * s, h, 5, 0);
  // (a pine's trunk goes on up through its pads, and a bough carries each of them)
  if (kind === 'pine') mb.cyl(0, h, 0, 0.18 * s, 0.07 * s, 2.2 * s - 0.6, 5, 0);
  const cols = kind === 'pine' ? ['#2c4628', '#35502e', '#28402a'] : kind === 'cherry' ? ['#f6c6d3', '#f2b6c8', '#f9d6e0'] : ['#3e6a2c', '#4a7834', '#36602a', '#527f3a', '#2f5426'];
  mb.mat(kind === 'cherry' ? L.BLOSSOM : L.FOLIAGE, 0, F_SWAY);
  const n = kind === 'pine' ? 3 : 2;
  // (the highest top of the crown's blobs: where a bird can sit on the tree)
  let top = null;
  for (let i = 0; i < n; i++) {
    const a = rng.next() * 6.28, r = i === 0 ? 0 : rng.range(0.8, 1.6) * s;
    let cy, rx, ry;
    if (kind === 'pine') { cy = h - 0.6 + i * 1.1 * s; rx = 2.0 * s; ry = 0.8 * s; if (i) mb.mat(L.BARK).hex('#4a3a2c').beam(0, cy - 0.75 * s, 0, Math.cos(a) * r, cy - 0.25 * s, Math.sin(a) * r, 0.1 * s, 0.1 * s).mat(L.FOLIAGE, 0, F_SWAY); mb.hex(rng.pick(cols)).blob(Math.cos(a) * r, cy, Math.sin(a) * r, 2.2 * s, 0.8 * s, 2.0 * s, 6, 3, 0.25, (x * 7 + z * 3 + i) | 0); }
    else {
      const col = rng.pick(cols);
      cy = h + rng.range(0, 1.2) * s; rx = rng.range(2.4, 3.2) * s; ry = rng.range(2.0, 2.8) * s;
      const rz = rng.range(2.4, 3.2) * s;
      mb.hex(col).blob(Math.cos(a) * r, cy, Math.sin(a) * r, rx, ry, rz, 6, 4, 0.28, (x * 7 + z * 3 + i) | 0);
      rx = Math.min(rx, rz);
    }
    if (!top || cy + ry > top[1]) top = [Math.cos(a) * r, cy + ry, Math.sin(a) * r, rx, ry];
  }
  perchAt(mb, 'tree', top[0], top[1], top[2], top[3], top[4]);
  mb.reset();
  ctx.box(x - 0.3 * s, y, z - 0.3 * s, x + 0.3 * s, y + h, z + 0.3 * s);
}

// low shrub clump (two or three overlapping blobs, azalea / boxwood colours)
export function shrub(ctx, x, z, rng, s = 1, y = CURB, flowering = 0) {
  const mb = ctx.mb;
  const seed = Math.abs(Math.round(x * 17 + z * 5)) + 3;
  const n = rng.chance(0.5) ? 2 : 1;
  const yaw = rng.next() * 6.28, yc = Math.cos(yaw), ys = Math.sin(yaw);
  mb.at(x, y, z, yaw).mat(L.FOLIAGE, 0, F_SWAY);
  for (let i = 0; i < n; i++) {
    const ox = i ? rng.range(-0.9, 0.9) * s : 0, oz = i ? rng.range(-0.9, 0.9) * s : 0;
    const rr = rng.range(0.7, 1.15) * s;
    mb.hex(rng.pick(['#3f6b2e', '#4a7a34', '#365f28', '#55843a', '#2f5426'])).blob(ox, rr * 0.55, oz, rr, rr * 0.7, rr, 6, 3, 0.3, seed + i);
    if (flowering && rng.chance(flowering)) {
      mb.mat(L.BLOSSOM, 0, F_SWAY).hex(rng.pick(['#e8508a', '#f07aa8', '#ffffff', '#d83a5a', '#c070d8'])).blob(ox, rr * 0.85, oz, rr * 0.8, rr * 0.35, rr * 0.8, 6, 2, 0.35, seed + 9 + i);
      mb.mat(L.FOLIAGE, 0, F_SWAY);
    }
    // (a little inside the leaves; nothing to stand on)
    const X = x + ox * yc + oz * ys, Z = z - ox * ys + oz * yc;
    ctx.seg(X, Z, X, Z, y, y + rr * 0.9, rr * 0.72).soft = true;
  }
  mb.reset();
}
// flower bed with a stone kerb: rows of low colourful blooms
export function flowerBed(ctx, x0, z0, x1, z1, rng, y = CURB) {
  const mb = ctx.mb;
  mb.reset().mat(L.STONE_PATH).hex('#b8b2a6');
  mb.box(x0, y, z0, x1, y + 0.22, z0 + 0.18).box(x0, y, z1 - 0.18, x1, y + 0.22, z1).box(x0, y, z0 + 0.18, x0 + 0.18, y + 0.22, z1 - 0.18).box(x1 - 0.18, y, z0 + 0.18, x1, y + 0.22, z1 - 0.18);
  mb.mat(L.DIRT, 0, F_GROUND).hex('#6a5038').flat(x0 + 0.18, z0 + 0.18, x1 - 0.18, z1 - 0.18, y + 0.16, 2);
  const cols = rng.pick([['#e83a4a', '#f0c020'], ['#f07aa8', '#ffffff'], ['#8a5ad8', '#f0e0f0'], ['#f08a20', '#e8d020'], ['#e83a4a', '#ffffff']]);
  const w = x1 - x0, d = z1 - z0, along = w > d;
  const nr = Math.max(1, Math.floor((along ? d : w) / 0.7));
  for (let i = 0; i < nr; i++) {
    const c = (i + 0.5) / nr;
    const n = Math.max(1, Math.floor((along ? w : d) / 0.9));
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n;
      const fx = along ? x0 + w * t : x0 + w * c, fz = along ? z0 + d * c : z0 + d * t;
      const col = cols[(i + (j % 2)) % 2];
      mb.at(fx, y + 0.16, fz, 0).mat(L.FOLIAGE, 0, F_SWAY).hex('#3f6b2e').blob(0, 0.14, 0, 0.36, 0.16, 0.36, 5, 2, 0.3, i * 31 + j);
      mb.mat(L.BLOSSOM, 0, F_SWAY).hex(col).blob(0, 0.26, 0, 0.3, 0.1, 0.3, 5, 2, 0.4, i * 17 + j);
    }
  }
  mb.reset();
  ctx.box(x0, 0, z0, x1, y + 0.3, z1);
}

// Temple / shrine hall: raised base, columns, walls, hip roof with upturned skirt.
function hall(ctx, x, z, yaw, w, d, h, o = {}) {
  const mb = ctx.mb;
  const F = new Frame(x, z, yaw);
  const base = o.base || 1.2;
  const col = o.col || VERM, wallC = o.wall || '#efe8dc', roofL = o.roof || L.ROOF_TILE_GREY, roofC = o.roofC || '#ffffff';
  mb.at(x, 0, z, yaw).white();
  // stone podium (local box centred at origin, front toward +z)
  mb.mat(L.STONE_PATH).hex('#a8a296').box(-w / 2 - 1, 0, -d / 2 - 1, w / 2 + 1, base, d / 2 + 1, { tile: 2 });
  F.box(ctx, -w / 2 - 1, 0, -d / 2 - 1, w / 2 + 1, base, d / 2 + 1);
  // front steps (walkable ramp)
  mb.box(-w / 4, 0, d / 2 + 1, w / 4, base * 0.5, d / 2 + 1 + base);
  F.ramp(ctx, -w / 4, d / 2 + 1, w / 4, d / 2 + 1 + base * 1.6, base, 0, '+z');
  // walls (recessed) and columns
  mb.mat(L.F_BLANK).hex(wallC).box(-w / 2 + 0.6, base, -d / 2 + 0.6, w / 2 - 0.6, base + h, d / 2 - 0.6);
  F.box(ctx, -w / 2 + 0.6, base, -d / 2 + 0.6, w / 2 - 0.6, base + h, d / 2 - 0.6);
  // lit shoji doors on the front
  const nd = Math.max(2, Math.round(w / 4));
  for (let i = 0; i < nd; i++) {
    const cx = -w / 2 + 0.6 + ((w - 1.2) * (i + 0.5)) / nd;
    mb.mat(L.SHOJI, o.lit ? 1.2 : 0, 0, 0.1).hex('#fff2dc').box(cx - (w - 1.2) / nd / 2 + 0.25, base, d / 2 - 0.62, cx + (w - 1.2) / nd / 2 - 0.25, base + h * 0.8, d / 2 - 0.58, { sides: 4, top: false });
  }
  mb.mat(L.PAINT).hex(col);
  const nc = Math.max(2, Math.round(w / 3.2));
  for (let i = 0; i <= nc; i++) {
    const cx = -w / 2 + (w * i) / nc;
    for (const cz of [-d / 2, d / 2]) mb.cyl(cx, base, cz, 0.32, 0.3, h, 8, 0);
  }
  const ncz = Math.max(1, Math.round(d / 3.2));
  for (let i = 1; i < ncz; i++) for (const cx of [-w / 2, w / 2]) mb.cyl(cx, base, -d / 2 + (d * i) / ncz, 0.32, 0.3, h, 8, 0);
  // beams
  mb.box(-w / 2 - 0.4, base + h - 0.6, -d / 2 - 0.4, w / 2 + 0.4, base + h, d / 2 + 0.4);
  // bracket layer
  mb.hex('#2e7a5a').box(-w / 2 - 0.8, base + h, -d / 2 - 0.8, w / 2 + 0.8, base + h + 0.5, d / 2 + 0.8);
  // roof: big hip roof with a flared skirt
  const rh = o.roofH || Math.min(w, d) * 0.45;
  const ov = o.over || 2.6;
  mb.mat(roofL).hex(roofC);
  // skirt (flatter, wider)
  skirt(mb, -w / 2 - ov, -d / 2 - ov, w / 2 + ov, d / 2 + ov, base + h + 0.5, 1.4, 1.6, ov - 0.7);
  mb.hipRoof(-w / 2 - ov + 1.6, -d / 2 - ov + 1.6, w / 2 + ov - 1.6, d / 2 + ov - 1.6, base + h + 1.9, rh, 0, 3);
  // ridge
  mb.mat(L.ROOF_TILE_GREY).hex('#404448');
  if (w >= d) mb.box(-w / 2 - ov + 1.6 + (d + 2 * ov - 3.2) / 2, base + h + 1.9 + rh - 0.1, -0.35, w / 2 + ov - 1.6 - (d + 2 * ov - 3.2) / 2, base + h + 1.9 + rh + 0.6, 0.35);
  mb.reset();
  return base + h + 1.9 + rh;
}
// shallow flared roof band around a rectangle (eaves)
// (under: how far in its underside runs, up to the wall below it: else one looks up into the roof)
function skirt(mb, x0, z0, x1, z1, y, h, inset, under = inset) {
  const a = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const b = [[x0 + inset, z0 + inset], [x1 - inset, z0 + inset], [x1 - inset, z1 - inset], [x0 + inset, z1 - inset]];
  const u = [[x0 + under, z0 + under], [x1 - under, z0 + under], [x1 - under, z1 - under], [x0 + under, z1 - under]];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    // outer edge slightly raised at corners for the upturned look
    mb.quad(a[j][0], y + 0.25, a[j][1], a[i][0], y + 0.25, a[i][1], b[i][0], y + h, b[i][1], b[j][0], y + h, b[j][1], 0, 0, Math.hypot(a[j][0] - a[i][0], a[j][1] - a[i][1]) / 3, h / 2);
    // underside
    mb.quad(a[i][0], y + 0.25, a[i][1], a[j][0], y + 0.25, a[j][1], u[j][0], y, u[j][1], u[i][0], y, u[i][1]);
  }
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    mb.quad(a[i][0], y, a[i][1], a[j][0], y, a[j][1], a[j][0], y + 0.25, a[j][1], a[i][0], y + 0.25, a[i][1]);
  }
}
// multi-level pagoda
function pagoda(ctx, x, z, levels = 5, base = 9) {
  const mb = ctx.mb;
  let y = 1.0, w = base;
  mb.at(x, 0, z, 0).mat(L.STONE_PATH).hex('#a8a296').box(-w / 2 - 1.5, 0, -w / 2 - 1.5, w / 2 + 1.5, y, w / 2 + 1.5, { tile: 2 });
  ctx.box(x - w / 2 - 1.5, 0, z - w / 2 - 1.5, x + w / 2 + 1.5, y, z + w / 2 + 1.5);
  ctx.box(x - w / 2, y, z - w / 2, x + w / 2, y + 40, z + w / 2);
  for (let i = 0; i < levels; i++) {
    const lh = i === 0 ? 4.4 : 3.2;
    mb.mat(L.PAINT).hex(VERM).box(-w / 2, y, -w / 2, w / 2, y + lh, w / 2);
    mb.mat(L.SHOJI, 1.0, 0, 0.15).hex('#ffe8c8');
    for (const [sx, sz, yaw] of [[0, w / 2 + 0.01, 0], [0, -w / 2 - 0.01, Math.PI], [w / 2 + 0.01, 0, Math.PI / 2], [-w / 2 - 0.01, 0, -Math.PI / 2]]) {
      mb.at(x + sx, 0, z + sz, yaw).box(-w * 0.18, y + 0.4, 0, w * 0.18, y + lh * 0.75, 0.02, { sides: 4, top: false });
    }
    mb.at(x, 0, z, 0);
    const ov = 2.4 - i * 0.12;
    mb.mat(L.PAINT).hex('#e8e0c8').box(-w / 2 - 0.3, y + lh - 0.4, -w / 2 - 0.3, w / 2 + 0.3, y + lh, w / 2 + 0.3);
    mb.mat(L.ROOF_TILE_GREY).hex('#ffffff');
    skirt(mb, -w / 2 - ov, -w / 2 - ov, w / 2 + ov, w / 2 + ov, y + lh, 1.3, ov + 0.1 + w * 0.06, ov + 0.1);   // (up to the narrower storey above)
    y += lh + 1.1;
    w *= 0.88;
  }
  mb.mat(L.ROOF_TILE_GREY).hex('#ffffff').hipRoof(-w / 2 - 1, -w / 2 - 1, w / 2 + 1, w / 2 + 1, y - 1.1, 2.2, 0, 2);
  // sorin spire with rings
  mb.mat(L.METAL).hex('#8a7a40').cyl(0, y + 1, 0, 0.25, 0.15, 9, 6, 1);
  for (let k = 0; k < 9; k++) mb.cyl(0, y + 2 + k * 0.8, 0, 0.6, 0.6, 0.12, 8, 3);
  mb.reset();
  // night: soft uplight
  ctx.light(x, 6, z + base, lin('#ffd6a0'), 2.0, 16, 0.05, { pool: 6, halo: 0 });
  ctx.gb.wallPool(x, y / 2, z + base / 2 + 0.1, 0, 1, base, y, lin('#ffb070'), 0.25, 0.05);
}
// two-storey gate (sanmon / niomon), front toward +z in local
function gate(ctx, x, z, yaw, w, d, h, o = {}) {
  const mb = ctx.mb;
  const F = new Frame(x, z, yaw);
  mb.at(x, 0, z, yaw).mat(L.STONE_PATH).hex('#a8a296').box(-w / 2, 0, -d / 2, w / 2, 0.4, d / 2, { tile: 2 });
  mb.mat(L.PAINT).hex(o.col || VERM);
  const cols = [-w / 2 + 0.5, -w / 6, w / 6, w / 2 - 0.5];
  for (const cx of cols) for (const cz of [-d / 2 + 0.5, 0, d / 2 - 0.5]) {
    mb.cyl(cx, 0.4, cz, 0.4, 0.36, h * 0.48, 8, 0);
    F.box(ctx, cx - 0.4, 0, cz - 0.4, cx + 0.4, h * 0.48, cz + 0.4);
  }
  // side bays closed (guardian statue niches)
  mb.mat(L.F_BLANK).hex('#3a2a22');
  for (const sx of [-1, 1]) {
    mb.box(sx > 0 ? w / 6 + 0.4 : -w / 2 + 0.5, 0.4, -d / 2 + 0.6, sx > 0 ? w / 2 - 0.5 : -w / 6 - 0.4, h * 0.45, -d / 2 + 1.2);
    F.box(ctx, sx > 0 ? w / 6 + 0.4 : -w / 2 + 0.5, 0.4, -d / 2 + 0.6, sx > 0 ? w / 2 - 0.5 : -w / 6 - 0.4, h * 0.45, d / 2 - 0.6);
  }
  mb.mat(L.PAINT).hex(o.col || VERM).box(-w / 2 - 0.4, h * 0.48, -d / 2 - 0.4, w / 2 + 0.4, h * 0.48 + 0.8, d / 2 + 0.4);
  mb.mat(L.ROOF_TILE_GREY).hex('#ffffff');
  skirt(mb, -w / 2 - 2, -d / 2 - 2, w / 2 + 2, d / 2 + 2, h * 0.48 + 0.8, 1.2, o.upper !== false ? 3.1 : 2, 2);
  if (o.upper !== false) {
    mb.mat(L.PAINT).hex(o.col || VERM).box(-w / 2 + 1, h * 0.48 + 1.6, -d / 2 + 1, w / 2 - 1, h * 0.8, d / 2 - 1);
    mb.mat(L.SHOJI, 0.9, 0, 0.12).hex('#ffe6c0').box(-w / 2 + 2, h * 0.52 + 1.6, d / 2 - 0.99, w / 2 - 2, h * 0.76, d / 2 - 0.98, { sides: 4, top: false });
    mb.mat(L.ROOF_TILE_GREY).hex('#ffffff');
    skirt(mb, -w / 2 - 1.5, -d / 2 - 1.5, w / 2 + 1.5, d / 2 + 1.5, h * 0.8, 1.3, 2.2, 2.7);
    mb.hipRoof(-w / 2 + 0.7, -d / 2 + 0.7, w / 2 - 0.7, d / 2 - 0.7, h * 0.8 + 1.3, h * 0.2, 0, 3);
  } else {
    mb.hipRoof(-w / 2 + 0, -d / 2 + 0, w / 2, d / 2, h * 0.48 + 2.0, h * 0.25, 0, 3);
  }
  mb.reset();
}

// ------------------------------------------------------------------ Yoyogi: forest + grand shrine
function yoyogi(blk, ctx, city, rng) {
  const mb = ctx.mb;
  const r = inner(blk);
  const cx = (r.x0 + r.x1) / 2;
  const P = {
    precinct: { x0: cx - 48, x1: cx + 48, z0: r.z0 + 22, z1: r.z0 + 118 },
    pond: { x: r.x0 + 70, z: r.z1 - 110, rx: 28, rz: 18 },
    lawn: { x0: cx + 30, x1: r.x1 - 10, z0: r.z1 - 170, z1: r.z1 - 20 },
  };
  const paths = [
    { pts: [[cx, r.z1 + 4], [cx, P.precinct.z1]], w: 11, layer: L.GRAVEL },
    { pts: [[r.x1 + 4, (r.z0 + r.z1) / 2 - 40], [cx + 30, (r.z0 + r.z1) / 2 - 40], [cx, (r.z0 + r.z1) / 2 - 20]], w: 7, layer: L.GRAVEL },
    { pts: [[cx, r.z1 - 70], [P.pond.x + 30, P.pond.z + 4], [P.pond.x - 32, P.pond.z + 26], [r.x0 - 4, P.pond.z + 40]], w: 5, layer: L.STONE_PATH },
    { pts: [[cx, r.z1 - 60], [cx + 50, r.z1 - 100], [cx + 60, r.z1 - 150], [cx + 30, r.z1 - 190], [cx, r.z1 - 200]], w: 4.5, layer: L.STONE_PATH },
    { pts: [[r.x0 - 4, (r.z0 + r.z1) / 2 - 60], [cx - 50, (r.z0 + r.z1) / 2 - 50], [cx, (r.z0 + r.z1) / 2 - 30]], w: 5, layer: L.GRAVEL },
  ];
  for (const p of paths) pathStrip(mb, p.pts, p.w, p.layer, CURB + 0.02 + (p.layer === L.STONE_PATH ? 0.01 : 0), p.layer === L.GRAVEL ? '#f0ece4' : '#ffffff');
  // open lawn (lighter grass) and the pond
  mb.reset().mat(L.GRASS, 0, F_GROUND).hex('#c8e0a8').flat(P.lawn.x0, P.lawn.z0, P.lawn.x1, P.lawn.z1, CURB + 0.01, 4);
  {
    const { x, z, rx, rz } = P.pond;
    const n = 20;
    mb.reset().mat(L.WATER_DARK, 0, F_GROUND | F_GLASS).hex('#40525c');
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      mb.quad(x, CURB + 0.03, z, x + Math.cos(a1) * rx, CURB + 0.03, z + Math.sin(a1) * rz, x + Math.cos(a1) * rx, CURB + 0.03, z + Math.sin(a1) * rz, x + Math.cos(a0) * rx, CURB + 0.03, z + Math.sin(a0) * rz);
    }
    mb.mat(L.STONE_PATH).hex('#8a867c');
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      const o0 = [x + Math.cos(a0) * (rx + 1.2), z + Math.sin(a0) * (rz + 1.2)], o1 = [x + Math.cos(a1) * (rx + 1.2), z + Math.sin(a1) * (rz + 1.2)];
      const i0 = [x + Math.cos(a0) * rx, z + Math.sin(a0) * rz], i1 = [x + Math.cos(a1) * rx, z + Math.sin(a1) * rz];
      mb.quad(i0[0], CURB + 0.25, i0[1], i1[0], CURB + 0.25, i1[1], o1[0], CURB + 0.25, o1[1], o0[0], CURB + 0.25, o0[1]);
      mb.wall(i1[0], i1[1], i0[0], i0[1], CURB, CURB + 0.25, 0, 0, 1, 0.1);
    }
    // little arched bridge over the pond
    mb.mat(L.PAINT).hex(VERM);
    const bx = x - 4, bz0 = z - rz - 2, bz1 = z + rz + 2;
    for (let k = 0; k < 10; k++) {
      const t0 = k / 10, t1 = (k + 1) / 10;
      const y0 = CURB + 0.3 + Math.sin(t0 * Math.PI) * 1.4, y1 = CURB + 0.3 + Math.sin(t1 * Math.PI) * 1.4;
      const za = bz0 + (bz1 - bz0) * t0, zb = bz0 + (bz1 - bz0) * t1;
      mb.mat(L.WOOD).hex('#8a6440').quad(bx - 1.2, y0, za, bx - 1.2, y1, zb, bx + 1.2, y1, zb, bx + 1.2, y0, za);
      mb.mat(L.PAINT).hex(VERM).beam(bx - 1.2, y0 + 0.9, za, bx - 1.2, y1 + 0.9, zb, 0.1, 0.1).beam(bx + 1.2, y0 + 0.9, za, bx + 1.2, y1 + 0.9, zb, 0.1, 0.1);
      for (const sx of [-1.2, 1.2]) mb.box(bx + sx - 0.05, y0 - 0.1, za - 0.05, bx + sx + 0.05, y0 + 1.0, za + 0.05);
      ctx.ramp(bx - 1.2, CURB, Math.min(za, zb), bx + 1.2, Math.max(y0, y1), Math.max(za, zb), y1 > y0 ? 2 : 3);
      for (const sx of [-1.2, 1.2]) ctx.seg(bx + sx, za, bx + sx, zb, CURB, Math.max(y0, y1) + 0.95, 0.06);
    }
    // pond edge stops walking in
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      const ax = x + Math.cos(a0) * (rx + 0.3), az = z + Math.sin(a0) * (rz + 0.3), bx2 = x + Math.cos(a1) * (rx + 0.3), bz2 = z + Math.sin(a1) * (rz + 0.3);
      if (Math.abs(((ax + bx2) / 2) - bx) < 2) continue;
      ctx.seg(ax, az, bx2, bz2, 0, 1.0, 0.3);
    }
    paths.push({ pts: [[x - rx - 4, z], [x + rx + 4, z]], w: rz * 2 + 6 });
  }
  // shrine precinct: stone courtyard, roofed corridor walls, gate, halls
  const pr = P.precinct;
  mb.reset().mat(L.GRAVEL, 0, F_GROUND).hex('#f4f0e8').flat(pr.x0, pr.z0, pr.x1, pr.z1, CURB + 0.02, 3);
  const wallSeg = (x0, z0, x1, z1) => {
    mb.reset().mat(L.F_BLANK).hex('#7a5a3e').box(x0, CURB, z0, x1, CURB + 3.6, z1);
    mb.mat(L.ROOF_TILE_GREEN).hex('#ffffff').gableRoof(x0, z0, x1, z1, CURB + 3.6, 1.2, x1 - x0 > z1 - z0, 0.9, 3);
    ctx.box(x0, 0, z0, x1, CURB + 4.8, z1);
  };
  const gw = 7;
  wallSeg(pr.x0, pr.z0, pr.x1, pr.z0 + 1.6);
  wallSeg(pr.x0, pr.z0, pr.x0 + 1.6, pr.z1);
  wallSeg(pr.x1 - 1.6, pr.z0, pr.x1, pr.z1);
  wallSeg(pr.x0, pr.z1 - 1.6, cx - gw, pr.z1);
  wallSeg(cx + gw, pr.z1 - 1.6, pr.x1, pr.z1);
  gate(ctx, cx, pr.z1 - 0.8, 0, gw * 2 + 2, 7, 11, { col: '#7a5a3e', upper: false });
  // main hall (honden) and worship hall (haiden), natural wood with copper roofs
  hall(ctx, cx, pr.z0 + 22, 0, 30, 18, 6.5, { col: '#6e4e34', wall: '#e8dcc4', roof: L.ROOF_TILE_GREEN, roofH: 7, over: 3.4, lit: true });
  hall(ctx, cx, pr.z0 + 50, 0, 22, 10, 5, { col: '#6e4e34', wall: '#e8dcc4', roof: L.ROOF_TILE_GREEN, roofH: 4.5, over: 2.8, lit: true, base: 0.8 });
  // sacred camphor trees with rope in the courtyard
  for (const sx of [-1, 1]) {
    const tx = cx + sx * 26, tz = pr.z0 + 72;
    tree(ctx, tx, tz, 'zelkova', 1.9, CURB);
    mb.reset().mat(L.WHITE).hex('#e8dcc0').cyl(tx, CURB + 1.6, tz, 0.55, 0.55, 0.12, 8, 0);
    stoneLantern(ctx, cx + sx * 10, pr.z0 + 66, 1.4, 0.05);
    stoneLantern(ctx, cx + sx * 10, pr.z1 - 10, 1.4, 0.05);
  }
  // offering box + rope + hanging lanterns at the haiden
  for (const sx of [-6, -2, 2, 6]) chochin(ctx, cx + sx, CURB + 5.2, pr.z0 + 56.2, 0.05, 1.3, 'lantern', CURB + 6.2);
  // grand torii on the approach + more torii
  torii(ctx, cx, r.z1 - 12, 0, 12, 12, '#6a5444');
  torii(ctx, cx, pr.z1 + 60, 0, 13, 13.5, '#6a5444');
  torii(ctx, cx, pr.z1 + 14, 0, 10, 10, '#6a5444');
  // stacked sake barrels along the approach
  {
    const z0 = pr.z1 + 70, z1 = z0 + 26;
    const cols = ['#e8e0d0', '#c8402a', '#2a4a8a', '#e8c040', '#f0f0f0', '#3a7a4a'];
    for (const sx of [-1, 1]) {
      const bx = cx + sx * 8.6;
      mb.reset().mat(L.WOOD).hex('#5a4030').box(bx - 0.9, CURB, z0, bx + 0.9, CURB + 0.6, z1);
      for (let row = 0; row < 3; row++) for (let k = 0; k < 15; k++) {
        const z = z0 + 1 + k * 1.65 + (row % 2) * 0.8;
        if (z > z1 - 0.8) continue;
        mb.mat(L.PAINT).hex(cols[(k * 3 + row * 5 + (sx > 0 ? 1 : 0)) % cols.length]);
        mb.at(bx, CURB + 0.6 + row * 1.15 + 0.55, z, 0);
        // (a straw-wrapped barrel, its rope, standing on the row below)
        mb.cyl(0, -0.575, 0, 0.56, 0.6, 1.15, 10, 1).hex('#e8dcb8').cyl(0, 0.3, 0, 0.625, 0.625, 0.07, 10, 0).cyl(0, -0.35, 0, 0.615, 0.615, 0.07, 10, 0);
        mb.reset();
      }
      ctx.box(bx - 0.9, 0, z0, bx + 0.9, CURB + 4.2, z1);
    }
  }
  // stone lanterns + low lamps along the main approach
  for (let z = pr.z1 + 4; z < r.z1 - 6; z += 18) {
    for (const sx of [-1, 1]) {
      if (z > pr.z1 + 68 && z < pr.z1 + 98) continue;
      stoneLantern(ctx, cx + sx * 7.2, z, 1.2, 0.05 + rng.next() * 0.1);
    }
  }
  // lamps along the other paths
  for (const p of paths.slice(1, 5)) {
    for (let i = 0; i < p.pts.length - 1; i++) {
      const [ax, az] = p.pts[i], [bx, bz] = p.pts[i + 1];
      const l = Math.hypot(bx - ax, bz - az);
      for (let t = 8; t < l - 4; t += 26) {
        const x = ax + ((bx - ax) * t) / l, z = az + ((bz - az) * t) / l;
        const nx = -(bz - az) / l, nz = (bx - ax) / l;
        const side = ((t / 26) | 0) % 2 ? 1 : -1;
        streetLamp(ctx, x + nx * side * (p.w / 2 + 0.6), z + nz * side * (p.w / 2 + 0.6), Math.atan2(-nx * side, -nz * side), 'classic', 0.05 + rng.next() * 0.15);
      }
    }
  }
  // benches around the lawn
  for (let k = 0; k < 8; k++) bench(mb, P.lawn.x0 + 8 + k * 9, P.lawn.z1 + 2, Math.PI);
  vending(ctx, r.x1 - 2, (r.z0 + r.z1) / 2 - 46, -Math.PI / 2, 2);
  // the forest
  const ex = (x, z) => {
    if (x > pr.x0 - 6 && x < pr.x1 + 6 && z > pr.z0 - 6 && z < pr.z1 + 6) return true;
    if (x > P.lawn.x0 && x < P.lawn.x1 && z > P.lawn.z0 && z < P.lawn.z1) return true;
    if (((x - P.pond.x) / (P.pond.rx + 6)) ** 2 + ((z - P.pond.z) / (P.pond.rz + 6)) ** 2 < 1) return true;
    return nearPath(paths, x, z, 3.5);
  };
  const step = 8.5;
  for (let x = r.x0 + 4; x < r.x1 - 3; x += step) {
    for (let z = r.z0 + 4; z < r.z1 - 3; z += step) {
      const px = x + rng.range(-3, 3), pz = z + rng.range(-3, 3);
      if (ex(px, pz)) continue;
      if (rng.chance(0.12)) continue;
      if (rng.chance(0.45)) shrub(ctx, px + rng.range(-3, 3), pz + rng.range(-3, 3), rng, rng.range(0.8, 1.4));
      const k = rng.next();
      forestTree(ctx, px, pz, rng, k < 0.25 ? 'pine' : 'broad');
    }
  }
  // cherry trees around the lawn
  for (let x = P.lawn.x0 + 6; x < P.lawn.x1; x += 14) {
    for (const z of [P.lawn.z0 + 4, P.lawn.z1 - 4]) tree(ctx, x + rng.range(-2, 2), z, 'cherry', rng.range(1.1, 1.4), CURB);
  }
}

// ------------------------------------------------------------------ Shiba: red lattice tower + temple
function shiba(blk, ctx, city, rng) {
  const mb = ctx.mb;
  const r = inner(blk);
  const tx = r.x1 - 120, tz = r.z0 + 140;
  latticeTower(ctx, tx, tz, 200);
  // plaza around the tower
  mb.reset().mat(L.PLAZA, 0, F_GROUND).hex('#ffffff').flat(tx - 34, tz - 30, tx + 34, tz + 42, CURB + 0.02, 4);
  // temple west
  const hx = r.x0 + 70, hz = r.z0 + 130;
  hall(ctx, hx, hz, 0, 30, 24, 8, { roof: L.ROOF_TILE_GREY, roofH: 9, over: 3.6, lit: true, base: 2 });
  gate(ctx, hx, r.z1 - 8, 0, 20, 10, 18);
  const paths = [
    { pts: [[hx, r.z1 + 4], [hx, hz + 16]], w: 9, layer: L.STONE_PATH },
    { pts: [[tx, r.z1 + 4], [tx, tz + 42]], w: 9, layer: L.PLAZA },
    { pts: [[hx, (hz + r.z1) / 2 + 20], [tx - 34, tz + 20]], w: 6, layer: L.STONE_PATH },
    { pts: [[r.x1 + 4, tz], [tx + 34, tz]], w: 7, layer: L.PLAZA },
  ];
  for (const p of paths) pathStrip(mb, p.pts, p.w, p.layer, CURB + 0.025);
  for (let z = hz + 20; z < r.z1 - 14; z += 12) for (const sx of [-1, 1]) stoneLantern(ctx, hx + sx * 6, z, 1.0, 0.05 + rng.next() * 0.1);
  // small Jizo statues with red bibs in a garden row
  for (let k = 0; k < 24; k++) {
    const x = hx - 30 + (k % 12) * 1.4, z = hz + 30 + Math.floor(k / 12) * 1.6;
    mb.reset().mat(L.CONCRETE).hex('#9a968e').cyl(x, CURB, z, 0.22, 0.18, 0.7, 6, 0);
    mb.blob(x, CURB + 0.85, z, 0.17, 0.2, 0.17, 6, 4, 0, k);
    mb.mat(L.PAINT).hex('#d02a20').cyl(x, CURB + 0.45, z, 0.25, 0.2, 0.22, 6, 0);
    mb.mat(L.PAINT).hex('#f0e8d8');
    mb.beam(x + 0.27, CURB, z + 0.1, x + 0.28, CURB + 1.5, z + 0.1, 0.02, 0.02);
    ctx.seg(x, z, x, z, 0, CURB + 1.05, 0.2);
  }
  for (const p of paths) {
    for (let i = 0; i < p.pts.length - 1; i++) {
      const [ax, az] = p.pts[i], [bx, bz] = p.pts[i + 1];
      const l = Math.hypot(bx - ax, bz - az);
      for (let t = 6; t < l - 3; t += 22) {
        const x = ax + ((bx - ax) * t) / l, z = az + ((bz - az) * t) / l;
        const nx = -(bz - az) / l, nz = (bx - ax) / l;
        for (const side of [-1, 1]) streetLamp(ctx, x + nx * side * (p.w / 2 + 0.6), z + nz * side * (p.w / 2 + 0.6), Math.atan2(-nx * side, -nz * side), 'classic', 0.05 + rng.next() * 0.15);
      }
    }
  }
  const ex = (x, z) => {
    if (Math.abs(x - tx) < 38 && z > tz - 34 && z < tz + 46) return true;
    if (Math.abs(x - hx) < 26 && Math.abs(z - hz) < 22) return true;
    if (Math.abs(x - hx) < 18 && z > r.z1 - 18) return true;
    if (x > hx - 32 && x < hx - 12 && z > hz + 28 && z < hz + 34) return true;
    if (railDist(city.rail, x, z) < 12) return true;
    return nearPath(paths, x, z, 3);
  };
  for (let x = r.x0 + 4; x < r.x1 - 3; x += 9) {
    for (let z = r.z0 + 4; z < r.z1 - 3; z += 9) {
      const px = x + rng.range(-3, 3), pz = z + rng.range(-3, 3);
      if (ex(px, pz) || rng.chance(0.18)) continue;
      if (rng.chance(0.4)) shrub(ctx, px + rng.range(-3, 3), pz + rng.range(-3, 3), rng, rng.range(0.8, 1.3), CURB, 0.25);
      const k = rng.next();
      forestTree(ctx, px, pz, rng, k < 0.25 ? 'cherry' : k < 0.4 ? 'pine' : 'broad');
    }
  }
}

function latticeTower(ctx, x, z, H) {
  const mb = ctx.mb;
  const half = (y) => (y < 150 ? 3.6 + 18 * Math.pow(1 - y / 150, 2.0) : 3.6 - (y - 150) * 0.045);
  const lv = [];
  for (let y = 0; y <= 170; y += y < 30 ? 5 : 6) lv.push(y);
  const band = (y) => Math.floor(y / 25) % 2 === 0 ? '#e8501e' : '#f2f0ea';
  // lit like the real thing at night: emissive orange
  mb.reset();
  const B = (ax, ay, az, bx, by, bz, w) => mb.beam(x + ax, ay, z + az, x + bx, by, z + bz, w, w);
  for (let i = 0; i < lv.length - 1; i++) {
    const y0 = lv[i], y1 = lv[i + 1];
    const h0 = half(y0), h1 = half(y1);
    const c = band((y0 + y1) / 2);
    mb.mat(L.PAINT, 0.55, 0, 0.0).hex(c);
    const legW = y0 < 60 ? 1.4 : 0.9;
    const corners = (h) => [[-h, -h], [h, -h], [h, h], [-h, h]];
    const A = corners(h0), Bc = corners(h1);
    // (the legs lean in: a stack of boxes up to where nobody gets)
    if (y0 < 30) for (let k = 0; k < 4; k++) for (let q = 0; q < 5; q++) {
      const t = (q + 0.5) / 5, lx = x + A[k][0] + (Bc[k][0] - A[k][0]) * t, lz = z + A[k][1] + (Bc[k][1] - A[k][1]) * t;
      ctx.box(lx - 0.95, y0 + (q / 5) * (y1 - y0), lz - 0.95, lx + 0.95, y0 + ((q + 1) / 5) * (y1 - y0), lz + 0.95);
    }
    for (let k = 0; k < 4; k++) B(A[k][0], y0, A[k][1], Bc[k][0], y1, Bc[k][1], legW);
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4;
      B(A[k][0], y0, A[k][1], Bc[j][0], y1, Bc[j][1], 0.35);
      B(A[j][0], y0, A[j][1], Bc[k][0], y1, Bc[k][1], 0.35);
      B(Bc[k][0], y1, Bc[k][1], Bc[j][0], y1, Bc[j][1], 0.45);
    }
  }
  // base arches between the legs
  mb.mat(L.PAINT, 0.55, 0, 0).hex('#e8501e');
  for (let k = 0; k < 4; k++) {
    const h = half(0), pts = [[-h, -h], [h, -h], [h, h], [-h, h]];
    const a = pts[k], b = pts[(k + 1) % 4];
    for (let s = 0; s < 8; s++) {
      const t0 = s / 8, t1 = (s + 1) / 8;
      const y0 = 18 + Math.sin(t0 * Math.PI) * 9, y1 = 18 + Math.sin(t1 * Math.PI) * 9;
      const hh0 = half(y0), hh1 = half(y1);
      const sc0 = hh0 / h, sc1 = hh1 / h;
      B((a[0] + (b[0] - a[0]) * t0) * sc0, y0 - 9, (a[1] + (b[1] - a[1]) * t0) * sc0, (a[0] + (b[0] - a[0]) * t1) * sc1, y1 - 9, (a[1] + (b[1] - a[1]) * t1) * sc1, 0.8);
    }
  }
  // decks
  const deck = (y, hw, hgt) => {
    mb.mat(L.F_GLASS_DARK, 0, F_GLASS, 1).hex('#ffffff');
    const bays = (hw * 2) / 3.4, fl = hgt / 3.4;
    mb.wall(x + hw, z - hw, x - hw, z - hw, y, y + hgt, 0, 0, bays / 4, fl / 4);
    mb.wall(x + hw, z + hw, x + hw, z - hw, y, y + hgt, 0, 0, bays / 4, fl / 4);
    mb.wall(x - hw, z + hw, x + hw, z + hw, y, y + hgt, 0, 0, bays / 4, fl / 4);
    mb.wall(x - hw, z - hw, x - hw, z + hw, y, y + hgt, 0, 0, bays / 4, fl / 4);
    mb.mat(L.WHITE, 2.4, 0, 0.0).hex('#fff2dc');
    mb.box(x - hw - 0.05, y + 0.4, z - hw - 0.05, x + hw + 0.05, y + 1.0, z + hw + 0.05, { top: false });
    mb.mat(L.PAINT).hex('#f2f0ea').box(x - hw - 0.4, y - 1, z - hw - 0.4, x + hw + 0.4, y, z + hw + 0.4, { bottom: true });
    mb.box(x - hw - 0.4, y + hgt, z - hw - 0.4, x + hw + 0.4, y + hgt + 0.8, z + hw + 0.4);
  };
  deck(90, half(90) + 2.5, 8);
  deck(150, half(150) + 1.6, 5);
  // antenna
  mb.mat(L.PAINT, 0.55, 0, 0).hex('#f2f0ea').cyl(x, 164, z, 1.3, 0.8, 20, 6, 1).box(x - 3.2, 167.8, z - 3.2, x + 3.2, 168.3, z + 3.2, { bottom: true });
  mb.hex('#e8501e').cyl(x, 184, z, 0.7, 0.3, H - 184, 6, 1);
  mb.reset();
  // aviation lights
  const red = lin('#ff2a1a');
  for (const y of [H, 170, 152, 96]) ctx.light(x, y + 0.5, z, red, 1.0, 1, 0, { always: true, pool: 0, halo: 1.6, haloI: 1.2 });
  // floodlights glow on the legs
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    ctx.light(x + sx * 22, 2, z + sz * 22, lin('#ffb060'), 3.0, 30, 0.0, { pool: 8, halo: 1.2, haloI: 0.6 });
  }
  // foot building under the legs
  mb.mat(L.F_GLASS_TEAL, 0, 0, 0.9).hex('#ffffff');
  const fx0 = x - 16, fx1 = x + 16, fz0 = z - 12, fz1 = z + 12, fh = 15;
  mb.wall(fx1, fz0, fx0, fz0, 0, fh, 0, 0, 32 / 3.4 / 4, fh / 3.4 / 4);
  mb.wall(fx1, fz1, fx1, fz0, 0, fh, 0, 0, 24 / 3.4 / 4, fh / 3.4 / 4);
  mb.wall(fx0, fz1, fx1, fz1, 0, fh, 0, 0, 32 / 3.4 / 4, fh / 3.4 / 4);
  mb.wall(fx0, fz0, fx0, fz1, 0, fh, 0, 0, 24 / 3.4 / 4, fh / 3.4 / 4);
  mb.mat(L.ROOF_CONCRETE).white().flat(fx0, fz0, fx1, fz1, fh, 6);
  ctx.box(fx0, 0, fz0, fx1, fh, fz1);
  const e = SIGNS.company && SIGNS.company[3];
  if (e) { ctx.sb.reset().mat(0, 1.6, 0, 0.1).white().sign(x, fh - 3.2, fz1 + 0.05, 14, 14 / e.aspect, 0, e); }
}

// ------------------------------------------------------------------ Asakusa: temple, pagoda, shopping street
function asakusa(blk, ctx, city, rng) {
  const mb = ctx.mb, sb = ctx.sb;
  const r = inner(blk);
  const cx = Math.round((r.x0 + r.x1) / 2 + 12);
  // stone approach from the south gate to the main hall
  const zGate = r.z1 - 6, zHozo = r.z1 - 120, zHall = r.z0 + 50;
  pathStrip(mb, [[cx, r.z1 + 4], [cx, zHall + 18]], 9, L.STONE_PATH, CURB + 0.02);
  mb.reset().mat(L.STONE_PATH, 0, F_GROUND).hex('#e8e4dc').flat(cx - 40, zHall + 16, cx + 40, zHozo - 6, CURB + 0.015, 3);
  // Kaminarimon-style gate with the giant red lantern
  gate(ctx, cx, zGate, 0, 13, 8, 12, { upper: false });
  {
    const y = 2.0;
    const e = SIGNS.lantern[1];
    sb.reset().at(cx, y, zGate, 0).mat(0, 1.0, 0, 0.0).white();
    sb.cylUV(0, 0, 0, 0.9, 1.75, 0.9, 3.6, 12, e.u0, e.v0, e.u1, e.v1);
    sb.reset();
    mb.reset().mat(L.METAL).hex('#1a1a1a').cyl(cx, y - 0.15, zGate, 1.0, 1.0, 0.25, 12, 3).cyl(cx, y + 3.55, zGate, 1.0, 1.0, 0.25, 12, 3);
    mb.reset();
    ctx.light(cx, y + 1.8, zGate + 2.5, lin('#ff6a3a'), 2.2, 10, 0.0, { pool: 4.5, halo: 2.2, haloI: 0.5 });
  }
  // Nakamise: two rows of little shops facing the approach
  const shopRow = (side) => {
    const x0 = cx + side * 5.5, depth = 5.5;
    for (let z = zGate - 12; z > zHozo + 12; z -= 4.2) {
      const xa = side > 0 ? x0 : x0 - depth, xb = side > 0 ? x0 + depth : x0;
      const yaw = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      const F = Frame.forRect({ x0: xa, z0: z - 4, x1: xb, z1: z }, side > 0 ? 'w' : 'e');
      F.use(mb).mat(L.F_BLANK).hex('#f0e8dc').box(0, CURB, -depth, 4, CURB + 3.6, 0, { top: false });
      // lit shop opening
      { const g = rng.chance(0.5) ? L.G_SHOP : L.G_WOODSHOP, v = Math.floor(rng.range(0.5, 1) * 240); mb.mat(g, 0, 0, 4 + 1.8 / 16).white().wall(0.2, 0.01, 3.8, 0.01, CURB, CURB + 2.6, 0, v, 1, v + 1); }
      mb.mat(L.ROOF_TILE_GREY).white().gableRoof(-0.1, -depth - 0.2, 4.1, 0.4, CURB + 3.6, 1.0, true, 0.2, 3);
      mb.mat(L.PAINT).hex(VERM).box(-0.05, CURB + 2.6, -0.1, 4.05, CURB + 3.0, 0.05);
      mb.reset();
      ctx.box(Math.min(xa, xb), 0, z - 4, Math.max(xa, xb), CURB + 4.6, z);
      // signboard + lantern
      const kb = SIGNS.kanban[Math.floor(rng.next() * SIGNS.kanban.length)];
      sb.reset();
      F.use(sb).mat(0, 0.9, 0, 0.1).white().sign(2, CURB + 2.62, 0.08, 3.4, 3.4 / kb.aspect > 0.4 ? 0.4 : 3.4 / kb.aspect, 0, kb);
      sb.reset();
      chochin(ctx, F.wx(0.3, 0.4), CURB + 2.0, F.wz(0.3, 0.4), 0.05 + rng.next() * 0.1, 0.8, 'lantern', 0, [F.wx(0.3, 0) - F.wx(0.3, 0.4), F.wz(0.3, 0) - F.wz(0.3, 0.4)]);
      F.light(ctx, 2, CURB + 2.2, 1.0, lin('#ffd8a8'), 1.2, 6, 0.05, { pool: 2.4, halo: 0 });
      void yaw;
    }
  };
  shopRow(1); shopRow(-1);
  // decorative lamp arches over the approach every ~20 m
  for (let z = zGate - 16; z > zHozo + 14; z -= 20) {
    mb.reset().mat(L.METAL).hex('#3a3a3a');
    mb.beam(cx - 5.3, CURB + 5.4, z, cx + 5.3, CURB + 5.4, z, 0.15, 0.15);
    for (const s of [-5.28, 5.28]) { mb.box(cx + s - 0.075, CURB, z - 0.075, cx + s + 0.075, CURB + 5.48, z + 0.075); ctx.box(cx + s - 0.075, CURB, z - 0.075, cx + s + 0.075, CURB + 5.48, z + 0.075); }
    for (let k = -2; k <= 2; k++) chochin(ctx, cx + k * 1.8, CURB + 4.3, z, 0.05, 0.9, 'lantern', CURB + 5.4);
  }
  // Hozomon two-storey gate
  gate(ctx, cx, zHozo, 0, 22, 11, 20);
  // main hall
  hall(ctx, cx, zHall, 0, 34, 28, 9, { roof: L.ROOF_TILE_GREY, roofH: 12, over: 4.5, lit: true, base: 2.2 });
  // incense burner
  mb.reset().mat(L.METAL).hex('#4a4038').cyl(cx, CURB, zHall + 34, 1.4, 1.6, 1.2, 8, 1);
  mb.cyl(cx, CURB + 1.2, zHall + 34, 0.4, 0.4, 0.8, 6, 0);
  mb.hipRoof(cx - 1.2, zHall + 32.8, cx + 1.2, zHall + 35.2, CURB + 2.0, 0.9, 0.3, 1);
  ctx.box(cx - 1.6, 0, zHall + 32.4, cx + 1.6, 2.6, zHall + 35.6);
  // five-storey pagoda to the west of the courtyard
  pagoda(ctx, cx - 30, zHozo - 30, 5, 9);
  // giant lanterns in the hall front
  for (const sx of [-1, 1]) stoneLantern(ctx, cx + sx * 12, zHall + 30, 1.8, 0.05);
  // trees: ginkgo + pine around the precinct, cherry along the edges
  const ex = (x, z) => {
    if (Math.abs(x - cx) < 16 && z > zHozo - 10) return true;
    if (Math.abs(x - cx) < 44 && z > zHall - 26 && z < zHozo + 8) return true;
    if (Math.abs(x - (cx - 30)) < 10 && Math.abs(z - (zHozo - 30)) < 10) return true;
    if (railDist(city.rail, x, z) < 12) return true;
    return false;
  };
  for (let x = r.x0 + 4; x < r.x1 - 3; x += 9) {
    for (let z = r.z0 + 4; z < r.z1 - 3; z += 9) {
      const px = x + rng.range(-3, 3), pz = z + rng.range(-3, 3);
      if (ex(px, pz) || rng.chance(0.35)) continue;
      const k = rng.next();
      if (k < 0.3) tree(ctx, px, pz, 'ginkgo', rng.range(1.2, 1.6), CURB);
      else forestTree(ctx, px, pz, rng, k < 0.55 ? 'pine' : k < 0.75 ? 'cherry' : 'broad');
    }
  }
  // lamps on the courtyard edges
  for (let z = zHall + 18; z < zHozo - 8; z += 16) for (const sx of [-1, 1]) streetLamp(ctx, cx + sx * 40, z, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 'lantern', 0.05 + rng.next() * 0.1);
  void hashF; void F_ALWAYS; void wire; void SIGN_BY_KEY;
}
