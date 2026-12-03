// Greenery that grows on and out of the city: climbing ivy patches, vines spilling over
// balconies and roof edges, weeds in the joints, plants on sills, railings and roofs.
// Leaves are alpha-tested cards from the decal atlas (cut-out material, lit and shadowed),
// layered with small offsets and tilts so a patch reads as a volume, not a sticker.
import { L } from '../gfx/textures.js';
import { DEC } from '../gfx/decals.js';
import { F_SWAY } from '../gfx/builder.js';

export function pickDec(rng, kind) { const a = DEC[kind]; return a && a.length ? a[Math.floor(rng.next() * a.length)] : null; }

const LEAF_TINT = ['#ffffff', '#f0f6e8', '#e2eed6', '#f6f2e0', '#d8e6c8', '#fff8ec'];

// One card on a wall: centre (cx, cy, cz), wall normal (nx, nz), rotated in the wall plane
// by rot, with its top edge leaning out by tilt (metres) and sitting off the wall by off.
// swayTop / swayBottom set the wind flag on the top / bottom vertices.
export function card(dm, e, cx, cy, cz, nx, nz, w, h, rot = 0, tilt = 0, off = 0.02, swayTop = false, swayBottom = false) {
  if (!e) return;
  const rX = nz, rZ = -nx;
  const c = Math.cos(rot), s = Math.sin(rot);
  // in-plane axes after the rotation: a = right, b = up
  const ax = rX * c, ay = s, az = rZ * c;
  const bx = -rX * s, by = c, bz = -rZ * s;
  const hw = w / 2, hh = h / 2;
  const P = (u, v) => {
    const t = (v + 1) / 2; // 0 bottom .. 1 top
    const o = off + tilt * t;
    return [cx + ax * u * hw + bx * v * hh + nx * o, cy + ay * u * hw + by * v * hh, cz + az * u * hw + bz * v * hh + nz * o];
  };
  const A = P(-1, -1), B = P(1, -1), C = P(1, 1), D = P(-1, 1);
  // normal of the (possibly tilted) card
  const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2];
  const vx = D[0] - A[0], vy = D[1] - A[1], vz = D[2] - A[2];
  let qx = uy * vz - uz * vy, qy = uz * vx - ux * vz, qz = ux * vy - uy * vx;
  const ql = Math.hypot(qx, qy, qz) || 1; qx /= ql; qy /= ql; qz /= ql;
  dm.grow(4, 6);
  const f0 = dm.flags;
  dm.flags = swayBottom ? F_SWAY : 0;
  const i = dm.vert(A[0], A[1], A[2], qx, qy, qz, e.u0, e.v0);
  dm.vert(B[0], B[1], B[2], qx, qy, qz, e.u1, e.v0);
  dm.flags = swayTop ? F_SWAY : 0;
  dm.vert(C[0], C[1], C[2], qx, qy, qz, e.u1, e.v1);
  dm.vert(D[0], D[1], D[2], qx, qy, qz, e.u0, e.v1);
  dm.tri(i, i + 1, i + 2); dm.tri(i, i + 2, i + 3);
  dm.flags = f0;
}

// Wall descriptor: origin (ax, az), direction along the wall (dx, dz), outward normal (nx, nz)
// Climbing ivy patch from the foot of a wall: wide at the bottom, ragged and thinning upward.
export function ivyPatch(d, rng, W, xa, xb, y0, yTop, density = 1.6) {
  const dm = d.dm, mb = d.mb;
  const width = xb - xa, height = yTop - y0;
  if (width < 0.3 || height < 0.5) return;
  const n = Math.min(160, Math.round(width * height * density));
  const mid = (xa + xb) / 2;
  dm.reset();
  for (let i = 0; i < n; i++) {
    const t = Math.pow(rng.next(), 1.35);           // more leaves low down
    const y = y0 + t * height;
    const hw = width / 2 * (1 - 0.55 * t) * (0.75 + rng.next() * 0.5);
    const x = mid + (rng.next() * 2 - 1) * hw;
    if (x < xa - 0.2 || x > xb + 0.2) continue;
    const s = rng.range(0.5, 0.95) * (1 - 0.3 * t);
    const px = W.ax + W.dx * x, pz = W.az + W.dz * x;
    dm.hex(rng.pick(LEAF_TINT));
    card(dm, pickDec(rng, 'ivy'), px, y, pz, W.nx, W.nz, s, s, rng.range(-0.6, 0.6), rng.range(0.04, 0.3), rng.range(0.02, 0.09));
  }
  // woody stems climbing under the leaves
  mb.reset().mat(L.WOOD).hex('#4a3a28');
  const ns = Math.max(1, Math.round(width / 1.2));
  for (let k = 0; k < ns; k++) {
    let x = xa + (k + 0.5) / ns * width;
    const pts = [];
    for (let y = y0; y < y0 + height * rng.range(0.5, 0.9); y += 0.6) {
      x += rng.range(-0.25, 0.25);
      pts.push([W.ax + W.dx * x + W.nx * 0.03, y, W.az + W.dz * x + W.nz * 0.03]);
    }
    if (pts.length > 1) mb.cable(pts, 0.018, 3);
  }
}

// Vines hanging from an edge at height y, over a span xa..xb, dropping up to len metres.
export function vines(d, rng, W, xa, xb, y, len, off = 0.06) {
  const dm = d.dm;
  dm.reset();
  const n = Math.max(1, Math.round((xb - xa) / 0.32));
  for (let i = 0; i < n; i++) {
    if (rng.chance(0.25)) continue;
    const x = xa + (i + rng.range(0.1, 0.9)) / n * (xb - xa);
    const h = len * rng.range(0.45, 1);
    const w = rng.range(0.32, 0.5);
    const px = W.ax + W.dx * x, pz = W.az + W.dz * x;
    dm.hex(rng.pick(LEAF_TINT));
    card(dm, pickDec(rng, 'vine'), px, y - h / 2 + 0.08, pz, W.nx, W.nz, w, h, rng.range(-0.06, 0.06), -0.04, off + rng.range(0, 0.06), false, true);
  }
}

// Weed tuft: two crossed double-sided cards standing on the ground (or a ledge).
export function weed(d, rng, x, y, z, s = 1) {
  const dm = d.dm;
  const e = pickDec(rng, 'weed');
  if (!e) return;
  dm.reset().hex(rng.pick(LEAF_TINT));
  const w = rng.range(0.3, 0.5) * s, h = w * 0.75;
  const a0 = rng.next() * Math.PI;
  for (let k = 0; k < 2; k++) {
    const a = a0 + k * Math.PI / 2;
    const nx = Math.sin(a), nz = Math.cos(a);
    card(dm, e, x, y + h / 2, z, nx, nz, w, h, 0, 0, 0, true, false);
    card(dm, e, x, y + h / 2, z, -nx, -nz, w, h, 0, 0, 0, true, false);
  }
}

// Small pot with a plant (window sills, parapets, railings). Geometry in mb (world space).
export function potPlant(mb, rng, x, y, z, s = 1) {
  mb.reset().mat(L.CONCRETE).hex(rng.pick(['#9a5a3a', '#b86a42', '#7a7a76', '#d8d4cc', '#5a6a8a', '#3a3a3a'])).cyl(x, y, z, 0.09 * s, 0.12 * s, 0.17 * s, 6, 1);
  const k = rng.next();
  mb.mat(L.FOLIAGE, 0, F_SWAY).hex(rng.pick(['#4a7a34', '#3f6b2e', '#5a8a3a', '#2f5a28', '#6a9a44']));
  if (k < 0.6) mb.blob(x, y + 0.24 * s, z, 0.15 * s, 0.13 * s, 0.15 * s, 5, 3, 0.35, Math.round(x * 31 + z * 17));
  else {
    // upright leaves / small cactus
    mb.cyl(x, y + 0.15 * s, z, 0.05 * s, 0.03 * s, 0.3 * s, 5, 1);
    mb.blob(x, y + 0.42 * s, z, 0.09 * s, 0.07 * s, 0.09 * s, 5, 3, 0.3, Math.round(x * 13));
  }
  if (rng.chance(0.3)) mb.hex(rng.pick(['#e8506a', '#f0d040', '#f4f0f0', '#d070c0', '#ff8a3a'])).blob(x + 0.04 * s, y + 0.34 * s, z, 0.05 * s, 0.05 * s, 0.05 * s, 4, 2, 0.2, 3);
}

// Planter box with shrubs (roof gardens, terraces)
export function planterBox(mb, rng, x0, z0, x1, z1, y) {
  mb.reset().mat(L.CONCRETE).hex(rng.pick(['#a8a49c', '#8a8680', '#6a5a4a', '#b8b0a0'])).box(x0, y, z0, x1, y + 0.45, z1);
  mb.mat(L.DIRT ?? L.CONCRETE).hex('#4a3a2a').box(x0 + 0.06, y + 0.4, z0 + 0.06, x1 - 0.06, y + 0.43, z1 - 0.06);
  const n = Math.max(1, Math.round(Math.max(x1 - x0, z1 - z0) / 0.5));
  const lx = x1 - x0 > z1 - z0;
  mb.mat(L.FOLIAGE, 0, F_SWAY);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const cx = lx ? x0 + (x1 - x0) * t : (x0 + x1) / 2, cz = lx ? (z0 + z1) / 2 : z0 + (z1 - z0) * t;
    const r = rng.range(0.3, 0.48);
    const ry = r * rng.range(0.8, 1.5);
    mb.hex(rng.pick(['#3f6b2e', '#4a7a34', '#5a8a3a', '#2f5a28', '#6a8a3a'])).blob(cx + rng.range(-0.1, 0.1), y + 0.42 + ry * 0.75, cz + rng.range(-0.1, 0.1), r, ry, r, 7, 4, 0.22, i + Math.round(x0 * 7));
  }
}
