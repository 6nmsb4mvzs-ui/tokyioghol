// Overhead electrical infrastructure: concrete poles with crossarms, insulators,
// transformers and clamps; sagging power and telecom lines between them; service drops
// to the facades; cables strung across alleys from building to building.
import { L } from '../gfx/textures.js';
import { writeText, textWidth } from '../gfx/glyphs.js';
import { writeEmblem, emblemOf } from '../gfx/emblems.js';
import { signOf } from './shopsigns.js';
import { clamp } from '../core/rng.js';
import { perch, perchWire } from './wildlife/spots.js';

const CABLE = '#141517';
const BOLT = { sides: 15 };

// Sagging cable between two world points. sag is the mid-span drop in metres.
// Wires hang from their two ends, whatever the ground does below them: while cb draws, the terrain
// lift runs straight from a's to b's (px, pz: the pole an end is fixed to).
export function hung(mb, a, b, cb) {
  const f = mb.liftFn;
  if (!f || mb.anch) return cb();
  const ax = a.px ?? a.x, az = a.pz ?? a.z, bx = b.px ?? b.x, bz = b.pz ?? b.z, ga = f(ax, a.y || 0, az), gb = f(bx, b.y || 0, bz);
  const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1;
  mb.liftFn = (x, y, z) => ga + (gb - ga) * clamp(((x - a.x) * dx + (z - a.z) * dz) / l2, 0, 1);
  try { return cb(); } finally { mb.liftFn = f; }
}
export function catenary(mb, a, b, sag, r = 0.016, sides = 3) {
  const len = Math.hypot(b.x - a.x, b.z - a.z, b.y - a.y);
  const n = clamp(Math.ceil(len / 1.8), 3, 14);
  const pts = [], w = [];
  // longer, slacker spans swing further in the wind; the ends stay clamped
  const k = clamp(len / 22, 0.25, 1) * clamp(sag / 0.35, 0.6, 1.3);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - sag * 4 * t * (1 - t), a.z + (b.z - a.z) * t]);
    w.push(Math.min(1, 4 * t * (1 - t) * k));
  }
  mb.cable(pts, r, sides, w);
  return pts;
}

function lerpPt(pts, t) {
  const f = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i;
  const a = pts[i], b = pts[i + 1];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

// The advert on a utility pole: a plate at eye height on both sides one walks towards, and a
// sign on two arms over the road side. In the colours of the shop: its name, an arrow towards
// the nearest branch and how far it is. ad: poleAdFor() (adplaces.js).
function poleAd(ctx, x, z, yaw, ad, road) {
  const { mb, sb } = ctx, s = signOf(ad.v), bg = s.box || s.bg || '#f1eee6', ink = s.box ? '#ffffff' : s.bg ? s.ink : '#26282b', em = emblemOf(ad.v), name = ad.v.br.n, words = name.split(' ');
  // (short words share a line)
  const lines = []; for (const w of words) { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length <= 9) lines[lines.length - 1] = l + ' ' + w; else lines.push(w); }
  const face = s.face || 'sans', far = ad.d + ' m';
  const sheet = (cx, y0, w, h, d) => {
    for (const g of [1, -1]) {
      const a = yaw + (g < 0 ? Math.PI : 0), ca = Math.cos(a), sa = Math.sin(a), X = g * cx, foot = h * 0.26;
      mb.at(x, 0, z, a).mat(L.PAINT).hex(bg).box(X - w / 2, y0 + foot, d - 0.03, X + w / 2, y0 + h, d, { sides: 15, bottom: true }).hex(ink).box(X - w / 2, y0, d - 0.03, X + w / 2, y0 + foot, d, { sides: 15, bottom: true });
      // the arrow: which way it is for someone who walks up to this side
      const vx = ad.x - x, vz = ad.z - z, ahead = -(vx * sa + vz * ca), right = vx * ca - vz * sa, q = Math.abs(ahead) > Math.abs(right) ? (ahead > 0 ? 0 : 2) : right > 0 ? 1 : 3, c = [1, 0, -1, 0][q], n = [0, 1, 0, -1][q], r = foot * 0.3, ax = X - w / 2 + r + w * 0.08, ay = y0 + foot / 2, e = d + 0.004;
      const P = (u, v) => [ax + u * c + v * n, ay + v * c - u * n, e]; mb.mat(L.PAINT).hex(bg);
      const quad = (A, B, C, D) => mb.quad(...A, ...B, ...C, ...D, 0, 0, 1, 1);
      quad(P(-r * 0.24, -r), P(r * 0.24, -r), P(r * 0.24, r * 0.1), P(-r * 0.24, r * 0.1)); quad(P(-r * 0.85, 0), P(r * 0.85, 0), P(0, r), P(0, r));
      sb.at(x, 0, z, a).mat(0, 0.1, 0, 0.2).hex(bg); writeText(sb, far, X + r + w * 0.05, y0 + foot * 0.32, e, { face: 'sans', size: foot * 0.56, maxW: w - r * 2 - w * 0.2 });
      sb.hex(ink); const room = h - foot, top = em && room > w * 1.25 ? w * 0.62 : 0; if (top) writeEmblem(sb, em, X, y0 + h - w * 0.06 - top / 2, e, top);
      const R = room - top - w * 0.08, m = Math.max(...lines.map((l) => textWidth(l, face, 1))), size = Math.min((w * 0.88) / m, R / (lines.length * 1.02)), H = lines.length * size;
      lines.forEach((l, i) => writeText(sb, l, X, y0 + foot + (R + H) / 2 - size * (i + 0.86), e, { face, size }));
    }
  };
  sheet(0, 1.76, 0.3, 0.98, 0.2);
  const o = road * 0.52; sheet(o, 3.96, 0.56, 1.08, 0.035);
  mb.at(x, 0, z, yaw).mat(L.METAL).hex('#7c8084'); for (const y of [1.84, 2.66]) mb.cyl(0, y, 0, 0.182, 0.182, 0.03, 8, 0);
  for (const y of [4.14, 4.86]) mb.box(road > 0 ? 0.1 : -0.26, y, -0.018, road > 0 ? 0.26 : -0.1, y + 0.036, 0.018, { sides: 15, bottom: true });
  sb.reset(); mb.at(x, 0, z, yaw);
}

// Concrete utility pole. alongYaw: direction of the line (wires run along local z after
// rotation, crossarms point across it). Returns the anchor points of every wire tier.
export function pole(ctx, x, z, alongYaw, rng, o = {}) {
  const mb = ctx.mb;
  const yaw = alongYaw + Math.PI / 2; // local x = across the line, local z = along it
  const H = o.h || rng.range(9.0, 10.2);
  mb.at(x, 0, z, yaw).mat(L.CONCRETE).hex(rng.pick(['#bdbab2', '#b4b2ac', '#c4c0b6'])).cyl(0, 0, 0, 0.17, 0.12, H, 8, 1);
  perch(mb, 'top', x, H, z);
  // yellow/black hazard sleeve at the foot
  for (let i = 0; i < 4; i++) mb.mat(L.PAINT).hex(i % 2 ? '#1a1a1a' : '#f0c020').cyl(0, 0.3 + i * 0.35, 0, 0.176, 0.172, 0.35, 8, 0);
  // step bolts, alternating sides
  mb.mat(L.METAL).hex('#6a6c6e');
  for (let y = 2.4, k = 0; y < H - 1.2; y += 0.45, k++) { const sg = k % 2 ? -1 : 1; mb.box(sg < 0 ? -0.34 : 0.1, y, -0.02, sg < 0 ? -0.1 : 0.34, y + 0.03, 0.02, BOLT); }
  // pole number plate + blue address plate + a few stickers
  mb.mat(L.WHITE).hex('#e8e6dc').box(-0.12, 3.0, 0.09, 0.12, 3.35, 0.175, { sides: 14, bottom: true });
  if (rng.chance(0.55) && !o.ad) {
    mb.mat(L.PAINT).hex('#1d4f9f').box(-0.11, 2.15, -0.175, 0.11, 2.75, -0.09, { sides: 11, bottom: true });
    mb.hex('#f0f0f0').box(-0.08, 2.5, -0.177, 0.08, 2.56, -0.175, { sides: 1 }).box(-0.08, 2.3, -0.177, 0.08, 2.4, -0.175, { sides: 1 });
  }
  const stick = rng.int(0, 4);
  for (let i = 0; i < stick; i++) {
    const a = rng.range(0, Math.PI * 2), y = rng.range(1.2, 2.1), w = rng.range(0.05, 0.1), h = rng.range(0.05, 0.14);
    const ca = Math.cos(a), sa = Math.sin(a), r = 0.168;
    mb.mat(L.PAINT).hex(rng.pick(['#f2f2f2', '#e83a3a', '#2a2a2a', '#f2c21a', '#3a8ad8', '#ff7ab0', '#30b060']));
    mb.quad(ca * r - sa * w, y, sa * r + ca * w, ca * r + sa * w, y, sa * r - ca * w, ca * r + sa * w, y + h, sa * r - ca * w, ca * r - sa * w, y + h, sa * r + ca * w);
  }
  // both sides facing across the line take flyers / sticker clusters in the close dressing
  if (o.ad) poleAd(ctx, x, z, yaw, o.ad, o.road || 1); else { const c = Math.cos(yaw), s = Math.sin(yaw); for (const sg of [-1, 1]) ctx.spot(x + c * 0.165 * sg, 2.35, z - s * 0.165 * sg, c * sg, -s * sg, 0.24, 1.0, 'pole'); }
  // crossarms (across the line) with insulators; o.armShift slides them out over the road
  // where a wall stands closer than they reach
  const yT = H - 0.6, yL = H - 1.5, sh = o.armShift || 0;
  mb.mat(L.METAL).hex('#55585c');
  mb.cbox(sh, yT, 0, 1.8, 0.1, 0.1);
  mb.cbox(sh, yL, 0, 1.4, 0.1, 0.1);
  mb.beam(sh - 0.6, yT, 0, 0, yT - 0.6, 0, 0.05, 0.05).beam(sh + 0.6, yT, 0, 0, yT - 0.6, 0, 0.05, 0.05);
  const hvX = [-0.8, -0.3, 0.3, 0.8].map((v) => v + sh), lvX = [-0.55, 0, 0.55].map((v) => v + sh);
  mb.hex('#e8e8e0');
  for (const sx of hvX) mb.cyl(sx, yT + 0.1, 0, 0.045, 0.035, 0.14, 5, 1);
  for (const sx of lvX) mb.cyl(sx, yL + 0.1, 0, 0.04, 0.03, 0.12, 5, 1);
  // telecom clamps on the pole
  const yC = [rng.range(5.6, 6.0), rng.range(6.2, 6.6)];
  mb.hex('#3a3c3e');
  // (the clamps reach out on the road side, clear of any wall behind the pole)
  const rd = o.road || 1;
  for (const y of yC) mb.box(rd > 0 ? -0.1 : -0.3, y - 0.05, -0.05, rd > 0 ? 0.3 : 0.1, y + 0.05, 0.05);
  // pole transformer: two or three cans on a bracket with cut-out switches
  if (o.transformer) {
    let side = rng.chance(0.5) ? 1 : -1;
    if (o.tSide) side = o.tSide;
    const ty = rng.range(5.8, 6.6);
    mb.mat(L.METAL).hex('#5a5e62').box(side > 0 ? 0.1 : -0.95, ty - 0.08, -0.35, side > 0 ? 0.95 : -0.1, ty, 0.35);
    const nC = rng.chance(0.4) ? 3 : 2;
    for (let i = 0; i < nC; i++) {
      const cz = nC === 3 ? (i - 1) * 0.42 : (i - 0.5) * 0.48;
      const cx = side * 0.52, r = rng.range(0.17, 0.22), hh = rng.range(0.6, 0.85);
      mb.mat(L.PAINT).hex('#9aa0a6').cyl(cx, ty, cz, r, r, hh, 9, 1);
      mb.hex('#7f858a').cyl(cx, ty + hh, cz, r * 1.05, r * 0.6, 0.08, 9, 1);
      mb.hex('#e0e0d8').cyl(cx, ty + hh + 0.06, cz - 0.07, 0.03, 0.025, 0.14, 5, 1).cyl(cx, ty + hh + 0.06, cz + 0.07, 0.03, 0.025, 0.14, 5, 1);
    }
    // cut-out switches on the lower arm
    mb.mat(L.METAL).hex('#cfcfc8');
    for (const sx of [sh - 0.45, sh + 0.45]) mb.box(sx - 0.04, yL - 0.42, -0.06, sx + 0.04, yL, 0.06);
    // leads from the arm down to the cans
    mb.reset().mat(L.WHITE).hex(CABLE);
    const P = (lx, ly, lz) => ({ x: x + lx * Math.cos(yaw) + lz * Math.sin(yaw), y: ly, z: z - lx * Math.sin(yaw) + lz * Math.cos(yaw) });
    for (const sx of [sh - 0.45, sh + 0.45]) catenary(mb, P(sx, yL - 0.1, 0), P(side * 0.52, ty + 0.9, (sx - sh) * 0.3), 0.15, 0.012);
  }
  // occasional coil of spare telecom cable hanging off the clamp
  const coil = rng.chance(0.18);
  if (coil) {
    const cy = yC[0] - 0.45, cr = rng.range(0.28, 0.4);
    const pts = [];
    for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; pts.push([0.24 * rd, cy + 0.08 + Math.sin(a) * cr, Math.cos(a) * cr * 0.9]); }
    mb.mat(L.WHITE).hex(CABLE);
    const wp = pts.map(([lx, ly, lz]) => [x + lx * Math.cos(yaw) + lz * Math.sin(yaw), ly, z - lx * Math.sin(yaw) + lz * Math.cos(yaw)]);
    mb.reset().cable(wp, 0.022, 4);
  }
  mb.reset();
  const W = (lx, ly) => ({ x: x + lx * Math.cos(yaw), y: ly, z: z - lx * Math.sin(yaw), px: x, pz: z });
  return {
    x, z, H,
    hv: hvX.map((sx) => W(sx, yT + 0.24)),
    lv: lvX.map((sx) => W(sx, yL + 0.22)),
    tel: [W(0.2, yC[0]), W(-0.2, yC[1]), W(0.22, yC[1])],
  };
}

// All the wires between two neighbouring poles of a line.
export function span(ctx, A, B, rng) { const mb = ctx.mb.reset(); hung(mb, A, B, () => wires(mb, A, B, rng)); mb.reset(); }
function wires(mb, A, B, rng) {
  const len = Math.hypot(B.x - A.x, B.z - A.z);
  const k = Math.min(1.5, len / 26);
  mb.mat(L.WHITE).hex(CABLE);
  for (let i = 0; i < 4; i++) {
    if (i === 1 && rng.chance(0.5)) continue;
    catenary(mb, A.hv[i], B.hv[i], (0.32 + i * 0.03) * k + rng.range(0, 0.05), 0.011);
  }
  for (let i = 0; i < 3; i++) if (i !== 1 || rng.chance(0.6)) { const sag = (0.45 + rng.range(0, 0.1)) * k; perchWire(mb, catenary(mb, A.lv[i], B.lv[i], sag, 0.014), sag); }
  // telecom: thicker black cables that sag more, sometimes bundled in pairs
  const nT = rng.int(1, 3);
  for (let i = 0; i < nT; i++) {
    const a = A.tel[i], b = B.tel[i];
    const sag = rng.range(0.6, 1.05) * k;
    const pts = catenary(mb, a, b, sag, rng.range(0.022, 0.034), 4);
    if (i === 0) perchWire(mb, pts, sag);
    if (rng.chance(0.35)) catenary(mb, { x: a.x, y: a.y - 0.07, z: a.z }, { x: b.x, y: b.y - 0.07, z: b.z }, sag * 1.04, 0.016, 3);
    if (rng.chance(0.3)) {
      // cable closure (splice box) somewhere along the line
      const t = rng.range(0.15, 0.3);
      const p0 = lerpPt(pts, t), p1 = lerpPt(pts, t + 0.45 / Math.max(4, len));
      mb.pipe(p0[0], p0[1] - 0.02, p0[2], p1[0], p1[1] - 0.02, p1[2], 0.07, 6);
    }
  }
}

// Service drop from a pole anchor to a point on a facade, with a wall hook and a cable
// running a little down the wall to a box.
export function drop(ctx, a, w, rng, down = true) {
  const mb = ctx.mb.reset().mat(L.WHITE).hex(CABLE);
  const len = Math.hypot(w.x - a.x, w.z - a.z);
  hung(mb, a, w, () => catenary(mb, a, w, clamp(len * 0.035, 0.15, 0.6) + rng.range(0, 0.15), 0.012));
  if (rng.chance(0.4)) hung(mb, a, w, () => catenary(mb, { x: a.x, y: a.y - 0.05, z: a.z }, { x: w.x + w.tx * 0.12, y: w.y - 0.1, z: w.z + w.tz * 0.12 }, clamp(len * 0.04, 0.2, 0.7), 0.009));
  // hook bracket on the wall
  mb.mat(L.METAL).hex('#4a4c4e').pipe(w.x - w.nx * 0.045, w.y, w.z - w.nz * 0.045, w.x + w.nx * 0.05, w.y, w.z + w.nz * 0.05, 0.02, 4);
  if (down) {
    // (w is 5 cm before the wall; the box hangs high up, clear of shop windows and doors)
    const yb = w.y - rng.range(0.75, 0.95);
    const ox = w.x - w.nx * 0.03, oz = w.z - w.nz * 0.03;
    mb.mat(L.WHITE).hex(CABLE).cable([[w.x, w.y, w.z], [ox, w.y - 0.2, oz], [ox, yb + 0.26, oz]], 0.013, 3);
    // little meter box where it ends (no two of a depth: neighbouring ones may overlap)
    const dd = Math.abs((w.y * 97.3 + w.x * 13.7 + w.z * 7.1) % 1) * 0.04;
    const mx = w.x + w.nx * 0.02, mz = w.z + w.nz * 0.02;
    mb.at(mx, yb - 0.1, mz, Math.atan2(w.nx, w.nz)).mat(L.PAINT).hex('#d8d8d0').box(-0.13, 0, -0.06, 0.13, 0.38, 0.05 + dd);
    mb.mat(L.GLASS, 0, 0).hex('#7a8a90').box(-0.08, 0.16, 0.05 + dd, 0.08, 0.3, 0.06 + dd, { sides: 4 });
    mb.reset();
  }
}

// Point on a building facade facing a street: searches the shells of the lots of a block
// for the face on side k (n/s/e/w of the block) closest to `along`.
export function facadePoint(blk, k, along, rng, maxOff = 6) {
  let best = null, bd = Infinity;
  for (const lot of blk.lots) {
    const b = lot.b;
    if (!b || !b.shells.length) continue;
    for (const s of b.shells) {
      if (s.y1 - s.y0 < 3.5 || s.y0 > 1 || s.sec) continue;
      const lo = k === 'n' || k === 's' ? s.x0 : s.z0, hi = k === 'n' || k === 's' ? s.x1 : s.z1;
      if (hi - lo < 1.6) continue;
      // (not on a rounded corner: there is no wall there)
      const R = s.rc || [0, 0, 0, 0], ra = R[k === 's' ? 1 : k === 'e' ? 3 : 0], rb = R[k === 'n' ? 3 : k === 'w' ? 1 : 2];
      if (hi - lo < ra + rb + 1.6) continue;
      const a = clamp(along + rng.range(-maxOff, maxOff), lo + 0.6 + ra, hi - 0.6 - rb);
      const face = k === 'n' ? s.z0 : k === 's' ? s.z1 : k === 'w' ? s.x0 : s.x1;
      // distance of the face from the block edge (prefer faces near the street)
      const edge = k === 'n' ? blk.z0 : k === 's' ? blk.z1 : k === 'w' ? blk.x0 : blk.x1;
      const depth = Math.abs(face - edge);
      if (depth > 9) continue;
      const d = Math.abs(a - along) + depth * 0.5;
      if (d < bd) {
        bd = d;
        const n = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }[k];
        const y = clamp(rng.range(4.0, 6.4), 2.6, s.y1 - 0.6);
        const off = 0.05;
        const x = k === 'n' || k === 's' ? a : face + n[0] * off;
        const z = k === 'n' || k === 's' ? face + n[1] * off : a;
        best = { x, y, z, nx: n[0], nz: n[1], tx: n[1], tz: -n[0] };
      }
    }
  }
  return best;
}

// Find the block whose rectangle contains (x, z).
export function blockAt(city, x, z) {
  const C = city.chunkGrid.C;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    const ch = city.chunkAt(x + di * C, z + dj * C);
    if (!ch) continue;
    for (const b of ch.blocks) if (x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1) return b;
  }
  return null;
}
