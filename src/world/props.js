// Street furniture and small objects. All functions draw in world space via ctx.
import { L } from '../gfx/textures.js';
import { F_ALWAYS, F_SWAY, F_GLASS } from '../gfx/builder.js';
import { SIGNS } from '../gfx/signs.js';
import { lin } from './kit.js';
import { perch, perchAt } from './wildlife/spots.js';
import { bicycle as drawBicycle } from './bike.js';
import { openAir, shellsIn, squeeze } from './near.js';

const WARM = lin('#ffcf8f');
const WARM2 = lin('#ffb870');
const COOLW = lin('#e8f0ff');
const LED = lin('#f4f8ff');
const SODIUM = lin('#ffb060');
const PINK = lin('#ffb0c8');
const LANTERN_RED = lin('#ff7a3c');
const BOLT = { sides: 15 };

// Colliders of a prop drawn into a chunk's builder (mb.ctx is its BuildCtx; a prop drawn
// anywhere else has none): a post standing at (x, z), or a capsule between two points of the
// prop's own frame (x, z, yaw as given to mb.at)
function post(mb, x, z, r, y1, y0 = 0) { const C = mb.ctx; if (C) C.box(x - r, y0, z - r, x + r, y1, z + r); }
function segL(mb, x, z, yaw, ax, az, bx, bz, r, y1, y0 = 0) {
  const C = mb.ctx;
  if (!C) return;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  C.seg(x + ax * c + az * s, z - ax * s + az * c, x + bx * c + bz * s, z - bx * s + bz * c, y0, y1, r);
}

export function streetLamp(ctx, x, z, yaw, style, thr) {
  const mb = ctx.mb;
  // per-neighbourhood brightness / colour plus a little lamp-to-lamp variation
  const km = (ctx.lampMul || 1) * (0.85 + 0.3 * (((Math.round(x * 7) * 73856093) ^ (Math.round(z * 7) * 19349663)) >>> 0) / 4294967296);
  const tint = ctx.lampTint;
  const light = (lx, ly, lz, c, i, r, t, o) => ctx.light(lx, ly, lz, tint || c, i * km, r, t, o);
  mb.at(x, 0, z, yaw).mat(L.METAL);
  if (style === 'modern') {
    mb.hex('#8a9096').cyl(0, 0, 0, 0.12, 0.08, 7.6, 6, 1);
    mb.beam(0, 7.5, 0, 0, 7.75, 1.5, 0.1, 0.1);
    mb.mat(L.WHITE, 3.5, 0, thr).hex('#f4f8ff').cbox(0, 7.55, 1.6, 0.35, 0.08, 0.7);
    mb.mat(L.METAL).hex('#5a6066').cbox(0, 7.63, 1.6, 0.42, 0.1, 0.8);
    const wx = x + Math.sin(yaw) * 1.6, wz = z + Math.cos(yaw) * 1.6;
    light(wx, 7.4, wz, LED, 4, 16, thr, { pool: 6.5, halo: 0.9, haloI: 0.5 });
    perch(mb, 'top', wx, 7.73, wz, yaw);
    post(mb, x, z, 0.14, 6);
  } else if (style === 'classic') {
    mb.hex('#2c2f33').cyl(0, 0, 0, 0.14, 0.09, 4.6, 8, 1);
    mb.cbox(0, 0, 0, 0.4, 0.5, 0.4);
    post(mb, x, z, 0.2, 4.4);
    mb.beam(-0.7, 4.5, 0, 0.7, 4.5, 0, 0.06, 0.06);
    perch(mb, 'top', x, 4.6, z, yaw);
    for (const sx of [-0.7, 0.7]) {
      mb.mat(L.WHITE, 3, 0, thr).hex('#fff1d0').cyl(sx, 4.05, 0, 0.18, 0.22, 0.45, 6, 3);
      mb.mat(L.METAL).hex('#2c2f33').cyl(sx, 4.5, 0, 0.26, 0.04, 0.18, 6, 2);
      const wx = x + Math.cos(yaw) * sx, wz = z - Math.sin(yaw) * sx;
      light(wx, 4.3, wz, WARM, 2.2, 10, thr, { pool: 4.2, halo: 0.7 });
    }
  } else if (style === 'shop') {
    // shopping street lamp with banner flags
    mb.hex('#9aa0a6').cyl(0, 0, 0, 0.1, 0.08, 5.5, 6, 1);
    mb.mat(L.WHITE, 3.2, 0, thr).hex('#ffffff').blob(0, 5.7, 0, 0.32, 0.32, 0.32, 6, 4, 0, 3);
    const e = SIGNS.nobori[(Math.abs(Math.round(x * 3 + z * 7))) % SIGNS.nobori.length];
    ctx.sb.at(x, 0, z, yaw).mat(0, 1.2, 0, thr);
    ctx.sb.white().sign(0, 3.2, 0.42, 0.6, 1.9, Math.PI / 2, e, true);
    mb.mat(L.METAL).hex('#9aa0a6').box(-0.015, 3.18, 0.05, 0.015, 3.21, 0.74, { bottom: true }).box(-0.015, 5.09, 0.05, 0.015, 5.12, 0.74, { bottom: true });
    light(x, 5.6, z, COOLW, 2.6, 12, thr, { pool: 4.5, halo: 0.8 });
    perch(mb, 'top', x, 6.02, z, yaw);
    post(mb, x, z, 0.12, 5.4);
  } else if (style === 'pole') {
    // small lamp arm on a concrete utility pole (pole drawn separately)
    mb.hex('#b9b6ae').beam(0, 5.2, 0, 0, 5.4, 1.0, 0.06, 0.06);
    mb.mat(L.WHITE, 2.6, 0, thr).hex('#e8f0ff').cbox(0, 5.25, 1.05, 0.18, 0.08, 0.4);
    const wx = x + Math.sin(yaw) * 1.05, wz = z + Math.cos(yaw) * 1.05;
    light(wx, 5.2, wz, COOLW, 2.2, 10, thr, { pool: 4.5, halo: 0.55 });
  } else if (style === 'lantern') {
    // old town: wooden post with square paper lantern (andon)
    mb.mat(L.WOOD).hex('#6a4a2e').cbox(0, 0, 0, 0.16, 2.6, 0.16);
    mb.mat(L.SHOJI, 2.4, 0, thr).hex('#fff2d8').cbox(0, 2.6, 0, 0.42, 0.55, 0.42);
    mb.mat(L.WOOD).hex('#3a2818').cbox(0, 3.15, 0, 0.55, 0.08, 0.55);
    light(x, 2.85, z, WARM2, 1.6, 8, thr, { pool: 3.2, halo: 0.6 });
    perch(mb, 'top', x, 3.23, z, yaw);
    post(mb, x, z, 0.12, 2.6);
  }
  mb.reset();
}

export function utilityPole(ctx, x, z, yaw, transformer = false) {
  const mb = ctx.mb;
  mb.at(x, 0, z, yaw).mat(L.CONCRETE).hex('#bdbab2').cyl(0, 0, 0, 0.17, 0.12, 9.2, 7, 1);
  // yellow/black hazard sleeve at the foot, step bolts, number tag
  for (let i = 0; i < 4; i++) mb.mat(L.PAINT).hex(i % 2 ? '#1a1a1a' : '#f0c020').cyl(0, 0.3 + i * 0.35, 0, 0.176, 0.172, 0.35, 7, 0);
  mb.mat(L.METAL).hex('#6a6c6e');
  for (let y = 2.4, k = 0; y < 8.2; y += 0.45, k++) { const sg = k % 2 ? -1 : 1; mb.box(-0.02, y, sg < 0 ? -0.34 : 0.1, 0.02, y + 0.03, sg < 0 ? -0.1 : 0.34, BOLT); }
  mb.mat(L.WHITE).hex('#e8e6dc').box(-0.12, 3.0, 0.16, 0.12, 3.35, 0.175, { sides: 4 });
  // guy wire with its yellow guard down to an anchor in the pavement
  if (ctx.rng.chance(0.35)) {
    // runs along the street line so the anchor stays at the roadside
    const gd = ctx.rng.chance(0.5) ? 2.4 : -2.4;
    mb.mat(L.WHITE).hex('#2a2a2a').pipe(0, 7.2, 0, gd, 0.02, 0, 0.012, 3);
    mb.mat(L.PAINT).hex('#f0c020').pipe(gd * (1 - 0.02 / 7.2), 0.02, 0, gd * (1 - 1.9 / 7.2), 1.9, 0, 0.05, 6);
  }
  mb.mat(L.METAL).hex('#55585c');
  mb.cbox(0, 8.4, 0, 1.8, 0.1, 0.1);
  mb.cbox(0, 7.5, 0, 1.4, 0.1, 0.1);
  for (const sx of [-0.8, -0.3, 0.3, 0.8]) mb.hex('#e8e8e0').cyl(sx, 8.5, 0, 0.04, 0.04, 0.12, 4, 1);
  if (transformer) {
    mb.hex('#8f9499').cyl(0.32, 6.0, 0, 0.26, 0.26, 0.9, 8, 3);
    mb.hex('#8f9499').cyl(-0.32, 6.0, 0, 0.22, 0.22, 0.75, 8, 3);
    ctx.emit('hum', x, 6.4, z);
  }
  // pole plate ad
  if (ctx.rng.chance(0.5)) {
    const e = SIGNS.hsign[Math.floor(ctx.rng.next() * SIGNS.hsign.length)];
    ctx.sb.at(x, 0, z, yaw).mat(0, 0.6, 0, 0.5).white();
    ctx.sb.sign(0, 2.2, 0.19, 0.38, 1.2, 0, { u0: e.u0, v0: e.v0, u1: e.u0 + (e.u1 - e.u0) * 0.3, v1: e.v1 }, false);
  }
  mb.reset();
  // wire anchor points (world)
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [-0.8, -0.3, 0.3, 0.8].map((sx, i) => ({ x: x + sx * c, y: i % 3 === 0 ? 8.5 : 8.55, z: z - sx * s }));
}

// Sagging cable between two points, drawn as thin dark beams
export function wire(mb, a, b, sag = 0.5, thick = 0.035) {
  mb.reset().mat(L.WHITE).hex('#1b1c1e');
  const n = 6;
  const dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz || 1, k = Math.min(1, Math.sqrt(d2) / 20);
  mb.flexFn = (x, y, z) => { const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / d2)); return 4 * t * (1 - t) * k; };
  let px = a.x, py = a.y, pz = a.z;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t;
    const y = a.y + (b.y - a.y) * t - sag * 4 * t * (1 - t);
    mb.beam(px, py, pz, x, y, z, thick, thick);
    px = x; py = y; pz = z;
  }
  mb.flexFn = null;
}

export function vending(ctx, x, z, yaw, count = 1) {
  const mx = x - 0.4 * Math.sin(yaw), mz = z - 0.4 * Math.cos(yaw);
  if (!ctx.room(mx, mz, 0.45)) return;
  // (all of the row on the same level, not half on a raised plot)
  { const c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw)), hw = count * 0.5, rx = hw * c + 0.34 * s, rz = hw * s + 0.34 * c; if (!ctx.level({ x0: mx - rx, z0: mz - rz, x1: mx + rx, z1: mz + rz }, 0.3)) return; }
  // (one machine to a place: a wall and the pavement in front of it may both have asked for one)
  const spots = [], had = ctx.vends || (ctx.vends = []);
  for (let k = 0; k < count; k++) { const o = (k - (count - 1) / 2) * 1.05; spots.push([mx + o * Math.cos(yaw), mz - o * Math.sin(yaw)]); }
  if (spots.some((p) => had.some((q) => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 < 0.81))) return;
  had.push(...spots);
  const mb = ctx.mb, sb = ctx.sb, rng = ctx.rng;
  for (let k = 0; k < count; k++) {
    const ox = (k - (count - 1) / 2) * 1.05;
    const e = SIGNS.vending[Math.floor(rng.next() * SIGNS.vending.length)];
    const body = rng.pick(['#d8262e', '#1d5fbf', '#efefef', '#18a050', '#2a2a2a', '#f2a01a']);
    mb.at(x, 0, z, yaw).mat(L.PAINT, 0, F_GLASS).hex(body).rbox(ox - 0.5, 0, -0.8, ox + 0.5, 1.83, 0.0, 0.05, 1, 0.04);
    mb.mat(L.METAL).hex('#2a2a2a').box(ox - 0.47, 0, -0.78, ox + 0.47, 0.08, 0.02, { sides: 4 });
    mb.mat(L.WHITE, 2.4, F_ALWAYS).hex('#f4f8ff').box(ox - 0.42, 1.83, -0.6, ox + 0.42, 1.9, -0.05);
    sb.at(x, 0, z, yaw).mat(0, 1.6, F_ALWAYS, 0).white().sign(ox, 0.05, 0.004, 0.91, 1.73, 0, e, false);
  }
  mb.reset();
  // the outer sides of the row take stickers and tags
  {
    const s = Math.sin(yaw), c = Math.cos(yaw), hw = count * 0.525 + 0.005;
    ctx.spot(x + c * hw - s * 0.4, 1.0, z - s * hw - c * 0.4, c, -s, 0.7, 1.5, 'box');
    ctx.spot(x - c * hw - s * 0.4, 1.0, z + s * hw - c * 0.4, -c, s, 0.7, 1.5, 'box');
    perch(mb, 'vend', x - s * 0.4, 1.9, z - c * 0.4, yaw, hw, 0.4);
  }
  ctx.light(x + Math.sin(yaw) * 0.6, 1.2, z + Math.cos(yaw) * 0.6, COOLW, 1.6 * Math.sqrt(count), 6, 0, { always: true, pool: 1.6 + count * 0.5, halo: 0, poolI: 0.8, px: Math.sin(yaw) * 0.5, pz: Math.cos(yaw) * 0.5 });
  // the row's footprint (front face at local z 0, 0.8 deep), as an axis-aligned box
  {
    const s = Math.sin(yaw), c = Math.cos(yaw), hw = count * 0.525;
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const lx of [-hw, hw]) for (const lz of [-0.82, 0.02]) {
      const wx = x + lx * c + lz * s, wz = z - lx * s + lz * c;
      x0 = Math.min(x0, wx); x1 = Math.max(x1, wx); z0 = Math.min(z0, wz); z1 = Math.max(z1, wz);
    }
    ctx.box(x0, 0, z0, x1, 1.9, z1);
  }
  ctx.emit('vend', x, 0.9, z);
}

export function acUnit(mb, x, y, z, yaw) {
  mb.at(x, y, z, yaw).mat(L.PAINT).hex('#e4e4de').box(-0.4, 0, -0.28, 0.4, 0.6, 0);
  mb.mat(L.GRATING).hex('#9a9a96').zcyl(-0.04, 0.3, 0, 0.018, 0.2, 10, false);
  mb.mat(L.METAL).hex('#4a4c4e').box(-0.36, 0.06, 0, 0.28, 0.54, 0.01, { sides: 4, top: false });
  mb.reset();
  if (y < 1.2) segL(mb, x, z, yaw, -0.26, -0.14, 0.26, -0.14, 0.15, y + 0.6, y);
}

// Trees. kind: cherry | zelkova | ginkgo | pine | bush | maple
// A crown keeps out of the houses around it: its clouds of leaves move aside or stay smaller, and a
// tree whose trunk would stand in a wall is left out.
export function tree(ctx, x, z, kind, s = 1, y = 0) {
  const mb = ctx.mb, rng = ctx.rng;
  const seed = Math.abs(Math.round(x * 13 + z * 7)) + 1;
  const yaw = rng.next() * 6.28, C = Math.cos(yaw), S = Math.sin(yaw), base = y + (ctx.liftFn ? ctx.liftFn(x, y, z) : 0);
  if (ctx.city && shellsIn(ctx.city, x - 0.24 * s, z - 0.24 * s, x + 0.24 * s, z + 0.24 * s, base, base + 3).length) return;
  // where a cloud at local (cx, cy, cz) fits: [cx, cz, share of its size], or null
  const fit = (cx, cy, cz, R, ry, least) => {
    if (!ctx.city) return [cx, cz, 1];
    const q = squeeze(ctx.city, x + cx * C + cz * S, z - cx * S + cz * C, R, base + cy - ry, base + cy + ry, least);
    if (!q) return null;
    const dx = q[0] - x, dz = q[1] - z;
    return q[2] === 1 && Math.abs(dx - cx * C - cz * S) + Math.abs(dz + cx * S - cz * C) < 1e-6 ? [cx, cz, 1] : [dx * C - dz * S, dx * S + dz * C, q[2]];
  };
  const cloud = (cx, cy, cz, rx, ry, rz, seg, rings, jit, sd) => {
    const q = fit(cx, cy, cz, Math.max(rx, rz) * (1 + jit) * (1 + jit / 2), ry * (1 + jit)); if (!q) return;
    const k = q[2], ky = Math.max(k, 0.7);
    mb.blob(q[0], cy, q[1], rx * k, ry * ky, rz * k, seg, rings, jit, sd);
    if (kind !== 'bush') crown(q[0], cy, q[1], Math.min(rx, rz) * k, ry * ky);
    return q;
  };
  mb.at(x, y, z, yaw);
  if (kind === 'bush') {
    mb.mat(L.FOLIAGE, 0, F_SWAY).hex(rng.pick(['#3f6b2e', '#4a7a34', '#365f28']));
    const q = cloud(0, 0.45 * s, 0, 0.8 * s, 0.55 * s, 0.8 * s, 6, 4, 0.2, seed);
    mb.reset();
    if (!q) return;
    // (a little inside the leaves: one brushes into a bush before stopping)
    const X = x + q[0] * C + q[1] * S, Z = z - q[0] * S + q[1] * C;
    ctx.seg(X, Z, X, Z, y, y + 0.9 * s, 0.6 * s * q[2]).soft = true;
    return;
  }
  const h = (kind === 'pine' ? 5 : kind === 'cherry' ? 3.2 : 5.5) * s;
  mb.mat(L.BARK).hex(kind === 'cherry' ? '#4a3430' : '#5a4636').cyl(0, 0, 0, 0.22 * s, 0.13 * s, h, 6, 0);
  // (the highest top of the crown's blobs: where a bird can sit on the tree)
  let top = null;
  const crown = (cx, cy, cz, rx, ry) => { if (!top || cy + ry > top[1]) top = [cx, cy + ry, cz, rx, ry]; };
  if (kind === 'cherry') {
    // spreading branches with clouds of blossom
    const n = 5;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rng.next();
      const bx = Math.cos(a) * 1.8 * s, bz = Math.sin(a) * 1.8 * s;
      const q = fit(bx, h + 0.4 * s, bz, 0.2 * s, 0.6 * s, 0.6); if (q) mb.mat(L.BARK).hex('#4a3430').beam(0, h - 0.4, 0, q[0], h + 0.9 * s, q[1], 0.12 * s, 0.12 * s);
    }
    const pinks = ['#f6c6d3', '#f2b6c8', '#f9d6e0', '#eeaabf'];
    mb.mat(L.BLOSSOM, 0, F_SWAY);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + rng.next() * 0.5;
      const r = (i === 0 ? 0 : rng.range(1.3, 2.4)) * s;
      const col = rng.pick(pinks), cy = h + rng.range(0.6, 1.6) * s, rx = rng.range(1.3, 1.9) * s, ry = rng.range(0.9, 1.3) * s, rz = rng.range(1.3, 1.9) * s;
      mb.hex(col); cloud(Math.cos(a) * r, cy, Math.sin(a) * r, rx, ry, rz, 7, 5, 0.25, seed + i);
    }
  } else if (kind === 'pine') {
    mb.mat(L.FOLIAGE, 0, F_SWAY);
    for (let i = 0; i < 4; i++) {
      const a = rng.next() * 6.28, r = rng.range(0.5, 1.6) * s;
      mb.hex(rng.pick(['#2f4a2a', '#3a5530', '#29402a'])); const q = cloud(Math.cos(a) * r, h - 0.5 + i * 0.7 * s, Math.sin(a) * r, 1.4 * s, 0.45 * s, 1.2 * s, 7, 3, 0.2, seed + i);
      if (q) { mb.mat(L.BARK).hex('#5a4636').beam(0, Math.min(h - 0.05, h - 1.2 + i * 0.5 * s), 0, q[0] * 0.8, h - 0.5 + i * 0.7 * s, q[1] * 0.8, 0.09 * s, 0.09 * s).mat(L.FOLIAGE, 0, F_SWAY); }
    }
  } else {
    const cols = kind === 'ginkgo' ? ['#9cb43c', '#a9be48', '#8aa634'] : kind === 'maple' ? ['#b8462a', '#c85a2a', '#a33a22'] : ['#4c7a34', '#58873c', '#41692c', '#5f8f42'];
    mb.mat(L.FOLIAGE, 0, F_SWAY);
    const tall = kind === 'ginkgo';
    for (let i = 0; i < 4; i++) {
      const a = rng.next() * 6.28, r = (i === 0 ? 0 : rng.range(0.7, 1.3)) * s;
      const col = rng.pick(cols), cy = h + (tall ? i * 0.9 : rng.range(-0.3, 0.8)) * s;
      mb.hex(col); cloud(Math.cos(a) * r, cy, Math.sin(a) * r, (tall ? 1.3 : 1.9) * s, (tall ? 1.6 : 1.5) * s, (tall ? 1.3 : 1.9) * s, 7, 5, 0.22, seed + i);
    }
  }
  if (top) perchAt(mb, 'tree', top[0], top[1], top[2], top[3], top[4]);
  mb.reset();
  ctx.box(x - 0.25 * s, y, z - 0.25 * s, x + 0.25 * s, y + h, z + 0.25 * s);
}

// Paper lantern (chochin) hanging at x,y,z
// to: the height its string is tied to; arm: [dx, dz] to the wall or post that holds it there
export function chochin(ctx, x, y, z, thr, big = 1, kind = 'lantern', to = 0, arm = null) {
  const list = SIGNS[kind] || SIGNS.lantern;
  const e = list[Math.abs(Math.round(x * 7 + z * 3)) % list.length];
  // a lantern swings a little from its top in the wind
  const hang = (lx, ly) => Math.max(0, Math.min(1, (0.66 * big - ly) / (0.7 * big))) * 0.3;
  ctx.sb.flexFn = hang; ctx.mb.flexFn = hang;
  ctx.sb.at(x, y, z, 0).mat(0, 2.6, 0, thr).white();
  ctx.sb.cylUV(0, 0, 0, 0.12 * big, 0.24 * big, 0.12 * big, 0.62 * big, 8, e.u0, e.v0, e.u1, e.v1);
  ctx.sb.reset();
  ctx.mb.at(x, y, z, 0).mat(L.WHITE).hex('#151515').cyl(0, -0.05 * big, 0, 0.13 * big, 0.13 * big, 0.06 * big, 6, 3);
  ctx.mb.cyl(0, 0.6 * big, 0, 0.13 * big, 0.13 * big, 0.06 * big, 6, 3);
  ctx.mb.reset();
  ctx.sb.flexFn = null; ctx.mb.flexFn = null;
  if (arm && !to) to = y + 0.74 * big;
  if (to > y + 0.65 * big) {
    ctx.mb.at(x, y, z, 0).mat(L.METAL).hex('#1c1c1c').pipe(0, 0.64 * big, 0, 0, to - y, 0, 0.008, 3);
    if (arm) ctx.mb.beam(0, to - y, 0, arm[0], to - y, arm[1], 0.025, 0.025);
    ctx.mb.reset();
  }
  const c = kind === 'bonbori' ? PINK : LANTERN_RED;
  ctx.light(x, y + 0.3 * big, z, c, 1.2 * big, 5 * big, thr, { pool: 1.8 * big, halo: 0.55 * big, haloI: 0.9 });
}

// parked bicycles (bike.js); a parked bicycle is in the way along its whole length
export function bicycle(mb, x, z, yaw, color) {
  if (mb.ctx && !mb.ctx.room(x, z, 0.4)) return false;
  if (!drawBicycle(mb, x, z, yaw, color)) return false;
  segL(mb, x, z, yaw, -0.72, 0, 0.72, 0, 0.21, 1.2);
  return true;
}

export function bollard(mb, x, z) {
  mb.at(x, 0, z, 0).mat(L.METAL, 0, F_GLASS).hex('#c4c8cc').cyl(0, 0, 0, 0.11, 0.11, 0.85, 8, 0);
  mb.blob(0, 0.85, 0, 0.11, 0.08, 0.11, 8, 3, 0, 1);
  mb.hex('#2a2a2a').cyl(0, 0.55, 0, 0.115, 0.115, 0.05, 8, 0);
  mb.reset();
  post(mb, x, z, 0.12, 0.93);
}

export function trafficMirror(ctx, x, z, yaw) {
  const mb = ctx.mb;
  mb.at(x, 0, z, yaw).mat(L.PAINT).hex('#e86a1a').cyl(0, 0, 0, 0.05, 0.05, 2.9, 6, 1);
  mb.cbox(0, 2.75, 0.05, 0.1, 0.1, 0.12);
  // (the mirror stands upright and looks out over the corner, under a little hood)
  mb.hex('#e86a1a').zcyl(0, 2.55, 0.1, 0.16, 0.42, 14);
  mb.mat(L.METAL, 0, F_GLASS).hex('#d8e0e8').zcyl(0, 2.55, 0.16, 0.175, 0.36, 14, false);
  mb.mat(L.PAINT).hex('#e86a1a').box(-0.3, 2.86, 0.1, 0.3, 2.89, 0.3, { bottom: true });
  mb.reset();
  post(mb, x, z, 0.07, 2.9);
}

// (a flag on a pole; none where its cloth would hang in the house next door)
export function nobori(ctx, x, z, yaw) {
  if (!ctx.room(x, z, 0.2)) return;
  const e = SIGNS.nobori[Math.floor(ctx.rng.next() * SIGNS.nobori.length)], tx = x + 0.58 * Math.cos(yaw), tz = z - 0.58 * Math.sin(yaw);
  if (!openAir(ctx, Math.min(x, tx) - 0.06, 0.3, Math.min(z, tz) - 0.06, Math.max(x, tx) + 0.06, 2.6, Math.max(z, tz) + 0.06)) return;
  ctx.mb.at(x, 0, z, yaw).mat(L.METAL).hex('#cfd2d4').cyl(0, 0, 0, 0.025, 0.025, 2.6, 4, 1);
  ctx.mb.beam(0, 2.55, 0, 0.5, 2.55, 0, 0.02, 0.02);
  // the banner's free edge and foot flutter, its pole side stays on the pole
  ctx.sb.flexFn = (lx, ly) => Math.max(0, Math.min(1, lx / 0.5)) * 0.45 + Math.max(0, Math.min(1, (2.5 - ly) / 1.9)) * 0.2;
  ctx.sb.at(x, 0, z, yaw).mat(0, 0.25, 0, 0.5).white().sign(0.26, 0.6, 0, 0.5, 1.9, 0, e, true);
  ctx.sb.flexFn = null;
  ctx.mb.reset();
  post(ctx.mb, x, z, 0.05, 2.6);
}

export function bench(mb, x, z, yaw) {
  if (mb.ctx && !mb.ctx.room(x, z, 0.45)) return;
  mb.at(x, 0, z, yaw).mat(L.WOOD).hex('#8a6a4a').box(-0.9, 0.42, -0.22, 0.9, 0.48, 0.22);
  mb.box(-0.9, 0.5, -0.3, 0.9, 0.85, -0.24);
  mb.mat(L.METAL).hex('#3a3c3e').box(-0.8, 0, -0.2, -0.72, 0.42, 0.2).box(0.72, 0, -0.2, 0.8, 0.42, 0.2);
  perch(mb, 'bench', x, 0.48, z, yaw, 0.9, 0.3);
  mb.reset();
  segL(mb, x, z, yaw, -0.68, -0.03, 0.68, -0.03, 0.27, 0.85);
}

export function trashBins(mb, x, z, yaw) {
  if (mb.ctx && !mb.ctx.room(x, z, 0.4)) return;
  mb.at(x, 0, z, yaw).mat(L.PAINT);
  const cols = ['#2a6bd8', '#e0e0e0', '#2aa060'];
  cols.forEach((c, i) => {
    mb.hex(c).cyl((i - 1) * 0.42, 0, 0, 0.18, 0.2, 0.85, 8, 1);
    mb.hex('#222').cyl((i - 1) * 0.42, 0.85, 0, 0.21, 0.21, 0.04, 8, 1);
  });
  perch(mb, 'bins', x, 0.89, z, yaw, 0.63, 0.21);
  mb.reset();
  segL(mb, x, z, yaw, -0.42, 0, 0.42, 0, 0.21, 0.89);
}

export function plantPot(mb, x, z, s = 1, rng, y = 0) {
  const cx = mb.ctx;
  if (cx && !y && !cx.room(x, z, 0.3)) return;
  if (cx && cx.city) { const b = y + (cx.liftFn ? cx.liftFn(x, y, z) : 0), q = squeeze(cx.city, x, z, 0.38 * s, b + 0.05, b + 0.95 * s, 0.6); if (!q) return; [x, z] = q; }
  mb.at(x, y, z, 0).mat(L.CONCRETE).hex(rng.pick(['#8a5a3a', '#6a6a6a', '#b8b0a0', '#a04a2a'])).cyl(0, 0, 0, 0.2 * s, 0.26 * s, 0.38 * s, 7, 1);
  mb.mat(L.FOLIAGE, 0, F_SWAY).hex(rng.pick(['#4a7a34', '#3f6b2e', '#5a8a3a'])).blob(0, 0.6 * s, 0, 0.32 * s, 0.32 * s, 0.32 * s, 6, 4, 0.3, Math.round(x * 10));
  mb.reset();
  post(mb, x, z, 0.26 * s, y + Math.max(0.6, 0.9 * s), y);
}

export function roadSignPole(ctx, x, z, yaw, idx) {
  const e = SIGNS.roadsign[idx % SIGNS.roadsign.length];
  ctx.mb.at(x, 0, z, yaw).mat(L.METAL).hex('#c8cccf').cyl(0, 0, 0, 0.04, 0.04, 2.9, 5, 1);
  ctx.sb.at(x, 0, z, yaw).mat(0, 0.15, 0, 1).white().sign(0, 2.25, 0.05, 0.62, 0.62, 0, e, true);
  ctx.mb.reset();
  post(ctx.mb, x, z, 0.06, 2.9);
}

export function guardrail(mb, x0, z0, x1, z1) {
  mb.reset().mat(L.PAINT).hex('#e8e8e2');
  const len = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(1, Math.round(len / 2));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    mb.at(x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t, 0).cyl(0, 0, 0, 0.04, 0.04, 0.8, 5, 1);
  }
  mb.reset();
  mb.beam(x0, 0.75, z0, x1, 0.75, z1, 0.05, 0.08);
  mb.beam(x0, 0.45, z0, x1, 0.45, z1, 0.05, 0.08);
  // amber reflectors on every second post
  mb.mat(L.WHITE, 0.6, F_GLASS, 0.6).hex('#ffb020');
  for (let i = 0; i <= n; i += 2) {
    const t = i / n;
    mb.at(x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t, Math.atan2(x1 - x0, z1 - z0)).box(-0.06, 0.82, -0.03, 0.06, 0.9, 0.03);
  }
  mb.reset();
}

export function phoneBooth(ctx, x, z, yaw) {
  const mb = ctx.mb;
  mb.at(x, 0, z, yaw).mat(L.PAINT).hex('#e0e0dc').box(-0.5, 0, -0.5, 0.5, 0.15, 0.5);
  mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#a8c8c0').box(-0.48, 0.15, -0.48, 0.48, 2.2, 0.48, { top: false });
  mb.mat(L.PAINT).hex('#2a8a5a').box(-0.52, 2.2, -0.52, 0.52, 2.4, 0.52);
  mb.mat(L.WHITE, 2, 0, 0.3).hex('#ffffff').box(-0.3, 2.18, -0.3, 0.3, 2.2, 0.3, { top: false, bottom: true });
  mb.mat(L.PAINT).hex('#3aa86a').box(-0.2, 1.0, -0.46, 0.2, 1.5, -0.3);
  mb.reset();
  { const s = Math.sin(yaw), c = Math.cos(yaw); ctx.spot(x - s * 0.53, 2.3, z - c * 0.53, -s, -c, 0.9, 0.16, 'box'); }
  ctx.box(x - 0.52, 0, z - 0.52, x + 0.52, 2.4, z + 0.52);
}

export function mailbox(mb, x, z, yaw) {
  mb.at(x, 0, z, yaw).mat(L.PAINT).hex('#d0201e').cyl(0, 0, 0, 0.08, 0.08, 0.7, 6, 1);
  mb.box(-0.25, 0.7, -0.22, 0.25, 1.35, 0.22);
  mb.hex('#111').box(-0.15, 1.15, 0.22, 0.15, 1.2, 0.23, { sides: 4 });
  mb.reset();
  post(mb, x, z, 0.25, 1.35);
}

export function busStop(ctx, x, z, yaw, o = {}) {
  // modern glass shelter: local +z points at the buildings (back panel), people face the road
  const mb = ctx.mb, sb = ctx.sb;
  const s = Math.sin(yaw), c = Math.cos(yaw);
  mb.at(x, 0, z, yaw).mat(L.METAL).hex('#4a5056');
  for (const px of [-2.1, 2.1]) for (const pz of [-0.75, 0.72]) mb.box(px - 0.04, 0, pz - 0.04, px + 0.04, 2.45, pz + 0.04);
  mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#a8c4d0').box(-2.06, 0.12, 0.7, 2.06, 2.35, 0.74);
  mb.box(2.08, 0.12, -0.4, 2.12, 2.35, 0.7);
  // glass roof on a steel edge frame, lit soffit strip
  // (people stand under it: everything overhead needs its underside)
  const UP = { bottom: true };
  mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#c0d4dc').box(-2.3, 2.45, -1.05, 2.3, 2.5, 0.92, UP);
  mb.mat(L.METAL).hex('#3a3e44').box(-2.3, 2.42, -1.08, 2.3, 2.52, -1.0, UP).box(-2.3, 2.42, 0.86, 2.3, 2.52, 0.94, UP);
  mb.mat(L.WHITE, 2.2, 0, 0.15).hex('#f4f8ff').box(-1.6, 2.4, -0.25, 1.6, 2.45, -0.1, { sides: 15, top: false, bottom: true });
  // advertising lightbox closing the left end, timetable display under the roof
  mb.mat(L.METAL).hex('#2a2e34').box(-2.22, 0.05, -0.35, -2.02, 2.3, 0.74);
  mb.mat(L.WHITE, 1.4, F_ALWAYS, 0).hex('#ffb030').box(1.2, 2.06, -0.82, 1.9, 2.34, -0.78, UP);
  mb.mat(L.METAL).hex('#1a1a1a').box(1.18, 2.04, -0.78, 1.92, 2.36, -0.74, UP).box(1.28, 2.36, -0.775, 1.31, 2.46, -0.745).box(1.79, 2.36, -0.775, 1.82, 2.46, -0.745);
  mb.reset();
  const ads = SIGNS.adv || SIGNS.poster;
  const e = ads[Math.floor(Math.abs(x * 3 + z * 7)) % ads.length];
  sb.reset().mat(0, 0.85 * (e.em ?? 1), F_ALWAYS, 0).white();
  const L0 = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  { const [px, pz] = L0(-2.23, 0.2); sb.sign(px, 0.25, pz, 0.95, 1.9, yaw - Math.PI / 2, e, false); }
  { const [px, pz] = L0(-2.01, 0.2); sb.sign(px, 0.25, pz, 0.95, 1.9, yaw + Math.PI / 2, e, false); }
  sb.reset();
  bench(mb, x + s * 0.35, z + c * 0.35, yaw + Math.PI);
  // bus stop sign on its own pole (route stops have theirs by the front door instead)
  if (o.pole !== false) {
    mb.at(x, 0, z, yaw).mat(L.METAL).hex('#c8ccce').cyl(2.7, 0, -0.6, 0.05, 0.05, 2.7, 6, 1);
    mb.mat(L.PAINT).hex('#2a6ad8').zcyl(2.7, 2.55, -0.64, -0.56, 0.3, 14);
    mb.mat(L.WHITE, 1.2, 0, 0.2).hex('#f0f4f8').box(2.6, 1.3, -0.66, 2.8, 2.0, -0.54);
    mb.reset();
  }
  ctx.light(x - s * 0.2, 2.35, z - c * 0.2, COOLW, 1.3, 6, 0.15, { pool: 2.8, halo: 0 });
  ctx.light(x + (-2.4) * c, 1.2, z - (-2.4) * s, COOLW, 0.8, 4, 0, { always: true, pool: 1.4, halo: 0, poolI: 0.5 });
  const [ax, az] = L0(-2.1, 0.72), [bx, bz] = L0(2.1, 0.72);
  ctx.seg(ax, az, bx, bz, 0, 2.4, 0.06);
  for (const px of [-2.1, 2.1]) { const [fx, fz] = L0(px, -0.75); post(mb, fx, fz, 0.06, 2.45); }
  { const [gx0, gz0] = L0(2.1, -0.4), [gx1, gz1] = L0(2.1, 0.7); ctx.seg(gx0, gz0, gx1, gz1, 0, 2.4, 0.04); }
  if (o.pole !== false) { const [qx, qz] = L0(2.7, -0.6); post(mb, qx, qz, 0.07, 2.7); }
  const [cx0, cz0] = L0(-2.12, -0.35), [cx1, cz1] = L0(-2.12, 0.74);
  ctx.seg(cx0, cz0, cx1, cz1, 0, 2.4, 0.12);
}

export function trafficCone(mb, x, z) {
  mb.at(x, 0, z, 0).mat(L.PAINT).hex('#ff5a1a').cyl(0, 0, 0, 0.18, 0.03, 0.7, 6, 0);
  mb.hex('#f0f0f0').cyl(0, 0.3, 0, 0.115, 0.09, 0.12, 6, 0);
  mb.hex('#222').box(-0.22, 0, -0.22, 0.22, 0.04, 0.22);
  mb.reset();
  post(mb, x, z, 0.18, 0.7);
}

export { WARM, WARM2, COOLW, LED, SODIUM, PINK };
