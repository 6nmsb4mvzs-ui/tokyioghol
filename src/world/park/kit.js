// The furniture of the parks: seats of several kinds, lamps, bins, boards and signs, tables, fire
// places, stones, beds. Every builder draws in the frame of the thing: x to its right, z out of its
// front, y = 0 the ground under it (the context lifts it there).
import { L } from '../../gfx/textures.js';
import { F_GLASS, F_GROUND, F_CUTOUT } from '../../gfx/builder.js';
import { SIGNS, SIGN_BY_KEY } from '../../gfx/signs.js';
import { lin } from '../kit.js';
import { RNG } from '../../core/rng.js';
import { perch } from '../wildlife/spots.js';
import { put, sowRows, BEDS } from '../flora/plant.js';
import { bicycle } from '../props.js';

export const WARM = lin('#ffd9a0'), WARM2 = lin('#ffc27a');
export const IRON = '#26302b', STONE = '#bdb6a6', STONE2 = '#a59d8d', TIMBER = '#8d6b48', TIMBER2 = '#6d5238', STEEL = '#8f979b';
const TAU = Math.PI * 2;
const rngOf = (it) => new RNG((it.seed | 0) % 2147483000 + 7);
export const at2 = (it, lx, lz) => { const c = Math.cos(it.yaw), s = Math.sin(it.yaw); return [it.x + lx * c + lz * s, it.z - lx * s + lz * c]; };
// a collider capsule in the frame of the thing
export function lseg(ctx, it, ax, az, bx, bz, r, y1, y0 = 0) { const [x0, z0] = at2(it, ax, az), [x1, z1] = at2(it, bx, bz); return ctx.seg(x0, z0, x1, z1, y0, y1, r); }
// a box collider in the frame of a thing that stands along the axes
export function lbox(ctx, it, ax, y0, az, bx, y1, bz) { const [x0, z0] = at2(it, ax, az), [x1, z1] = at2(it, bx, bz); ctx.box(Math.min(x0, x1), y0, Math.min(z0, z1), Math.max(x0, x1), y1, Math.max(z0, z1)); }

// ------------------------------------------------------------------------------------- seats
// `sit`: this one asks the player to sit down; the others are only there (people and birds use them)
export function bench(ctx, it) {
  const mb = ctx.mb, t = it.type || 'wood', hw = it.w ? it.w / 2 : t === 'stone' ? 0.95 : 0.88; let top = 0.45, depth = 0.24, H = 0.84;
  mb.at(it.x, 0, it.z, it.yaw);
  if (t === 'stone') {
    // a slab on two blocks, its edges worn round
    mb.mat(L.CONCRETE).hex(STONE2); for (const s of [-1, 1]) mb.rbox(s * 0.62 - 0.14, -0.06, -0.2, s * 0.62 + 0.14, 0.34, 0.2, 0.03, 1, 0.02);
    mb.hex(STONE).pad(-hw, 0.34, -0.26, hw, 0.47, 0.26, 0.035, { k: 1 }); top = 0.47; depth = 0.26; H = 0.47;
  } else if (t === 'log') {
    // half a trunk, flat side up, on two short pieces of another
    mb.mat(L.BARK).hex('#9a7f62'); for (const s of [-1, 1]) mb.xcyl(s * 0.55 - 0.11, s * 0.55 + 0.11, 0.1, 0, 0.17, 9);
    mb.half = false; const n = 7; for (let k = 0; k < n; k++) { const a = Math.PI + k / n * Math.PI, b = Math.PI + (k + 1) / n * Math.PI, R = 0.24, y = 0.44; mb.quad(-hw, y + Math.sin(a) * R * 0.85, Math.cos(a) * R, -hw, y + Math.sin(b) * R * 0.85, Math.cos(b) * R, hw, y + Math.sin(b) * R * 0.85, Math.cos(b) * R, hw, y + Math.sin(a) * R * 0.85, Math.cos(a) * R, 0, k / n, 1.8, (k + 1) / n); }
    mb.mat(L.I_GRAIN).hex('#c09a6a').quad(-hw, 0.44, 0.24, hw, 0.44, 0.24, hw, 0.44, -0.24, -hw, 0.44, -0.24, 0, 0, 1.2, 0.3);
    for (const s of [-1, 1]) { const x = s * hw; for (let k = 0; k < n; k++) { const a = Math.PI + k / n * Math.PI, b = Math.PI + (k + 1) / n * Math.PI, p = [Math.cos(a) * 0.24, 0.44 + Math.sin(a) * 0.204], q = [Math.cos(b) * 0.24, 0.44 + Math.sin(b) * 0.204]; if (s > 0) mb.triFace(x, 0.44, 0, x, p[1], p[0], x, q[1], q[0], 0.3, 0.3); else mb.triFace(x, 0.44, 0, x, q[1], q[0], x, p[1], p[0], 0.3, 0.3); } }
    top = 0.44; H = 0.44;
  } else {
    const iron = t === 'iron', slat = t === 'slat';
    // two (or three) sides: foot, arm and back in one sweep
    mb.mat(L.METAL).hex(iron ? '#22302a' : slat ? '#54585a' : IRON);
    for (const s of iron || !slat ? [-1, 1] : [-1, 1]) {
      const x = s * (hw - (slat ? 0.16 : 0.07));
      if (slat) { mb.box(x - 0.03, 0, -0.2, x + 0.03, 0.4, -0.14).box(x - 0.03, 0, 0.14, x + 0.03, 0.4, 0.2).box(x - 0.03, 0.36, -0.22, x + 0.03, 0.41, 0.22, { bottom: true }); mb.beam(x, 0.38, -0.2, x, 0.86, -0.34, 0.05, 0.035); }
      else {
        mb.tube([[x, 0, 0.23], [x, 0.16, 0.17], [x, 0.36, 0.2], [x, 0.41, 0.24]], 0.024, 5); mb.tube([[x, 0, -0.3], [x, 0.2, -0.2], [x, 0.41, -0.18], [x, 0.66, -0.26], [x, 0.88, -0.33]], 0.026, 5);
        mb.tube([[x, 0.41, 0.23], [x, 0.6, 0.27], [x, 0.655, 0.22], [x, 0.64, 0.02], [x, 0.64, -0.25]], 0.021, 5); mb.beam(x, 0.39, -0.19, x, 0.39, 0.23, 0.03, 0.03);
      }
    }
    if (iron) { mb.mat(L.METAL).hex('#2c3c34'); for (let k = 0; k < 7; k++) mb.box(-hw + 0.02, 0.415, -0.19 + k * 0.062, hw - 0.02, 0.437, -0.147 + k * 0.062, { bottom: true }); for (let k = 0; k < 5; k++) { const y = 0.49 + k * 0.08, z = -0.215 - k * 0.026; mb.box(-hw + 0.02, y, z - 0.012, hw - 0.02, y + 0.052, z + 0.012, { bottom: true }); } }
    else {
      const c = slat ? ['#a8845a', '#a07c54'] : ['#7a5c3e', '#80603f']; mb.mat(L.I_GRAIN);
      for (let k = 0; k < 5; k++) mb.hex(c[k % 2]).box(-hw, 0.41, -0.21 + k * 0.092, hw, 0.45, -0.132 + k * 0.092, { bottom: true });
      for (let k = 0; k < 3; k++) { const y = 0.5 + k * 0.125, z = -0.215 - k * 0.042; mb.hex(c[(k + 1) % 2]).box(-hw, y, z - 0.018, hw, y + 0.095, z + 0.018, { bottom: true }); }
    }
  }
  perch(mb, it.sit ? 'bench' : 'seat', it.x, top, it.z, it.yaw, hw - 0.02, depth + 0.04);
  mb.reset(); ctx.turned(it.x, it.z, it.yaw, hw, depth, 0, H);
}

// ------------------------------------------------------------------------------------- light
// the parks' lamp: a cast post with a glazed lantern under a little hat
export function lamp(ctx, it) {
  const mb = ctx.mb, h = 3.35; mb.at(it.x, 0, it.z, it.yaw).mat(L.METAL).hex(IRON);
  mb.lathe(0, 0, 0, [[0.2, -0.05], [0.2, 0.06], [0.15, 0.09], [0.13, 0.42], [0.085, 0.5], [0.07, 0.62], [0.055, 0.7], [0.045, h - 0.42], [0.075, h - 0.4], [0.075, h - 0.35], [0.045, h - 0.32], [0.05, h - 0.12], [0.13, h - 0.05], [0.13, h]], 10);
  mb.mat(L.WHITE, 2.6, 0, 0.06 + (it.seed % 100) / 900).hex('#ffe7bd').lathe(0, h, 0, [[0.115, 0], [0.155, 0.34], [0.15, 0.36]], 8, { caps: 0 });
  mb.mat(L.METAL).hex(IRON); for (let k = 0; k < 4; k++) { const a = (k + 0.5) / 4 * TAU; mb.beam(Math.cos(a) * 0.122, h, Math.sin(a) * 0.122, Math.cos(a) * 0.162, h + 0.36, Math.sin(a) * 0.162, 0.018, 0.018); }
  mb.lathe(0, h + 0.35, 0, [[0.21, 0], [0.2, 0.03], [0.09, 0.16], [0.03, 0.2], [0.03, 0.25], [0, 0.29]], 10, { caps: 0 }); mb.disc(0, h + 0.35, 0, 0.21, 10, true);
  ctx.light(it.x, h + 0.18, it.z, WARM, 5.2 * (ctx.lampMul || 1), 17, 0.06 + (it.seed % 100) / 900, { gain: 7, pool: 7, poolI: 0.5, halo: 0.75, haloI: 0.75 }); perch(mb, 'top', it.x, h + 0.6, it.z, it.yaw);
  mb.reset(); ctx.box(it.x - 0.16, 0, it.z - 0.16, it.x + 0.16, h + 0.5, it.z + 0.16);
}
// low lights beside beds and garden paths
export function glow(ctx, it) {
  const mb = ctx.mb, h = it.low ? 0.32 : 0.62, th = 0.07; mb.at(it.x, 0, it.z, it.yaw).mat(L.METAL).hex('#34372f').cyl(0, -0.03, 0, it.low ? 0.05 : 0.06, it.low ? 0.05 : 0.06, h, 8, 0);
  mb.mat(L.WHITE, 2.2, 0, th).hex('#ffdba6').cyl(0, h - 0.03, 0, it.low ? 0.048 : 0.056, it.low ? 0.048 : 0.056, 0.1, 8, 0); mb.mat(L.METAL).hex('#34372f').lathe(0, h + 0.07, 0, [[0.1, 0], [0.1, 0.015], [0.02, 0.05]], 10); mb.disc(0, h + 0.07, 0, 0.1, 10, true); mb.reset();
  ctx.light(it.x, h + 0.02, it.z, WARM2, 1.2, 5, th, { gain: 4, pool: it.low ? 2.2 : 3, poolI: 0.7, halo: 0.26, haloI: 0.55 });
  ctx.box(it.x - 0.06, 0, it.z - 0.06, it.x + 0.06, h + 0.1, it.z + 0.06);
}
// a stone lantern of the gardens: 0 tall, 1 on spread feet with a wide roof (by the water), 2 small
export function lantern(ctx, it) {
  const mb = ctx.mb, t = it.type || 0, C = ['#a49e92', '#9a968a', '#a8a294'][t % 3], th = 0.05; mb.at(it.x, 0, it.z, it.yaw).mat(L.CONCRETE).hex(C); let y;
  if (t === 1) {
    for (let k = 0; k < 4; k++) { const a = (k + 0.5) / 4 * TAU; mb.tube([[Math.cos(a) * 0.4, -0.05, Math.sin(a) * 0.4], [Math.cos(a) * 0.37, 0.2, Math.sin(a) * 0.37], [Math.cos(a) * 0.16, 0.42, Math.sin(a) * 0.16]], 0.065, 6); } y = 0.4;
    mb.lathe(0, y, 0, [[0.12, 0], [0.3, 0.05], [0.3, 0.11], [0.2, 0.13]], 6); y += 0.13;
  } else { const k = t === 2 ? 0.55 : 1; mb.lathe(0, -0.05, 0, [[0.3 * (0.6 + 0.4 * k), 0], [0.3 * (0.6 + 0.4 * k), 0.16], [0.17, 0.24], [0.115, 0.3], [0.1, 0.3 + 0.36 * k], [0.13, 0.32 + 0.38 * k], [0.1, 0.34 + 0.4 * k], [0.11, 0.3 + 0.72 * k], [0.26, 0.36 + 0.74 * k], [0.26, 0.42 + 0.74 * k], [0.18, 0.43 + 0.74 * k]], 8); y = 0.38 + 0.74 * k; }
  mb.mat(L.SHOJI, 1.7, 0, th).hex('#ffe2b0').cbox(0, y, 0, 0.23, 0.2, 0.23); mb.mat(L.CONCRETE).hex(C); for (const a of [-1, 1]) for (const b of [-1, 1]) mb.cbox(a * 0.125, y, b * 0.125, 0.06, 0.21, 0.06); mb.cbox(0, y - 0.005, 0, 0.3, 0.03, 0.3); y += 0.2;
  const R = t === 1 ? 0.52 : 0.38; mb.lathe(0, y, 0, [[R * 0.6, 0], [R, 0.03], [R, 0.075], [R * 0.55, 0.16], [0.09, 0.25], [0.06, 0.26], [0.1, 0.31], [0.085, 0.38], [0, 0.45]], t === 1 ? 12 : 6); mb.disc(0, y, 0, R * 0.98, 8, true);
  mb.reset(); ctx.light(it.x, y - 0.1, it.z, WARM2, 1.2, 5, th, { gain: 4, pool: 2.4, poolI: 0.7, halo: 0.34 }); ctx.box(it.x - 0.24, 0, it.z - 0.24, it.x + 0.24, y + 0.4, it.z + 0.24);
}

// ------------------------------------------------------------------------------- bins and racks
export function bin(ctx, it) {
  const mb = ctx.mb; mb.at(it.x, 0, it.z, it.yaw); const X = it.two ? [-0.33, 0.33] : [0];
  X.forEach((x, i) => {
    const rec = i === 1; mb.mat(L.METAL).hex('#34383a').cyl(x, -0.02, 0, 0.21, 0.21, 0.06, 12, 0); mb.mat(L.I_GRAIN).hex('#7e6142'); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; mb.beam(x + Math.cos(a) * 0.235, 0.05, Math.sin(a) * 0.235, x + Math.cos(a) * 0.25, 0.76, Math.sin(a) * 0.25, 0.085, 0.02); }
    mb.mat(L.METAL).hex('#1b1d1e').cyl(x, 0.05, 0, 0.215, 0.215, 0.6, 12, 1); mb.hex('#3a4043').lathe(x, 0.73, 0, [[0.262, 0], [0.27, 0.02], [0.27, 0.07], [0.2, 0.09]], 14, { caps: 0 }).lathe(x, 0.98, 0, [[0.27, 0], [0.27, 0.03], [0.15, 0.09], [0, 0.11]], 14, { caps: 0 }); mb.disc(x, 0.98, 0, 0.27, 14, true); for (const s of [-1, 1]) mb.box(x + s * 0.23 - 0.012, 0.8, -0.03, x + s * 0.23 + 0.012, 0.99, 0.03);
    mb.mat(L.PAINT).hex(rec ? '#2f6fb0' : '#4a7a4a').cyl(x, 0.6, 0, 0.268, 0.268, 0.09, 14, 0);
  });
  perch(mb, 'bins', it.x, 1.05, it.z, it.yaw, it.two ? 0.5 : 0.22, 0.2); mb.reset(); ctx.turned(it.x, it.z, it.yaw, it.two ? 0.6 : 0.27, 0.27, 0, 1.05);
}
export function bikes(ctx, it) {
  const mb = ctx.mb, n = it.n || 5, r = rngOf(it), W = (n - 1) * 0.62; mb.at(it.x, 0, it.z, it.yaw).mat(L.METAL).hex(STEEL);
  for (let k = 0; k < n; k++) { const x = -W / 2 + k * 0.62; mb.tube([[x, -0.05, 0.36], [x, 0.62, 0.36], [x, 0.76, 0.26], [x, 0.76, -0.26], [x, 0.62, -0.36], [x, -0.05, -0.36]], 0.024, 6); } mb.reset();
  for (let k = 0; k < n; k++) { const x = -W / 2 + k * 0.62, [X, Z] = at2(it, x + 0.16, 0.1); if (r.chance(0.6)) bicycle(mb, X, Z, it.yaw + (r.chance(0.5) ? Math.PI / 2 : -Math.PI / 2) + r.range(-0.05, 0.05), r.pick(['#c0392b', '#2f5d8a', '#e8e4da', '#2b2b2b', '#4a7a5a', '#d8a23a'])); else lseg(ctx, it, x, -0.36, x, 0.36, 0.05, 0.78); }
}
export function bollard(ctx, it) { const mb = ctx.mb; mb.at(it.x, 0, it.z, 0).mat(L.CONCRETE).hex(STONE2).lathe(0, -0.05, 0, [[0.15, 0], [0.15, 0.1], [0.125, 0.14], [0.115, 0.68], [0.14, 0.72], [0.14, 0.76], [0.1, 0.84], [0, 0.88]], 12, { caps: 0 }); mb.reset(); ctx.box(it.x - 0.13, 0, it.z - 0.13, it.x + 0.13, 0.82, it.z + 0.13); }
export function drink(ctx, it) {
  const mb = ctx.mb; mb.at(it.x, 0, it.z, it.yaw).mat(L.CONCRETE).hex(STONE).lathe(0, -0.05, 0, [[0.2, 0], [0.2, 0.1], [0.13, 0.15], [0.12, 0.62], [0.2, 0.74], [0.25, 0.86], [0.25, 0.9], [0.21, 0.9], [0.17, 0.83], [0.02, 0.8]], 14, { caps: 0 });
  mb.mat(L.METAL, 0, F_GLASS).hex('#c9ced1').tube([[0, 0.76, -0.12], [0, 0.95, -0.12], [0, 1.0, -0.08], [0, 0.99, -0.02]], 0.014, 5); mb.disc(0, 0.758, 0, 0.03, 8); mb.cyl(0.0, 0.5, 0.115, 0.03, 0.03, 0.02, 8, 1); mb.reset(); ctx.box(it.x - 0.22, 0, it.z - 0.22, it.x + 0.22, 0.9, it.z + 0.22);
}

// -------------------------------------------------------------------------------- boards and signs
const roof = (mb, w, y, d) => { mb.mat(L.ROOF_TILE_BROWN).hex('#8a7a68'); mb.quad(-w / 2, y, d, w / 2, y, d, w / 2, y + d * 0.62, 0, -w / 2, y + d * 0.62, 0, 0, 0, w, 0.5).quad(w / 2, y, -d, -w / 2, y, -d, -w / 2, y + d * 0.62, 0, w / 2, y + d * 0.62, 0, 0, 0, w, 0.5); mb.mat(L.I_GRAIN).hex(TIMBER2); mb.quad(-w / 2, y, -d, w / 2, y, -d, w / 2, y, d, -w / 2, y, d); for (const s of [-1, 1]) mb.triFace(s * w / 2, y, s * d, s * w / 2, y, -s * d, s * w / 2, y + d * 0.62, 0); };
export function mapboard(ctx, it) {
  const mb = ctx.mb, w = 1.9, y0 = 0.72, y1 = 2.02; mb.at(it.x, 0, it.z, it.yaw).mat(L.I_GRAIN).hex(TIMBER2); for (const s of [-1, 1]) mb.box(s * (w / 2 + 0.06) - 0.06, -0.08, -0.06, s * (w / 2 + 0.06) + 0.06, 2.2, 0.06);
  mb.hex(TIMBER).box(-w / 2, y0, -0.045, w / 2, y1, 0.02, { bottom: true }); mb.hex(TIMBER2).box(-w / 2, y0 - 0.06, -0.06, w / 2, y0, 0.05, { bottom: true }).box(-w / 2, y1, -0.06, w / 2, y1 + 0.06, 0.05, { bottom: true }); roof(mb, w + 0.5, 2.2, 0.34);
  for (const k of [0, 1]) { const e = SIGN_BY_KEY[`park_${it.park}_${k}`], h = (y1 - y0 - 0.08) / 2; if (e) ctx.sb.at(it.x, 0, it.z, it.yaw).mat(0, 0.28, 0, 0.4).white().sign(0, y0 + 0.04 + (1 - k) * h, 0.026, w - 0.08, h, 0, e); }
  mb.reset(); ctx.turned(it.x, it.z, it.yaw, w / 2 + 0.12, 0.07, 0, 2.5);
}
export function info(ctx, it) {
  const mb = ctx.mb; mb.at(it.x, 0, it.z, it.yaw).mat(L.CONCRETE).hex(STONE2).rbox(-0.5, -0.06, -0.2, 0.5, 0.74, 0.2, 0.05, 2, 0.03); mb.mat(L.METAL).hex('#5b4a34'); mb.quad(-0.46, 0.76, 0.2, 0.46, 0.76, 0.2, 0.46, 1.02, -0.2, -0.46, 1.02, -0.2); mb.mat(L.CONCRETE).hex(STONE2).quad(-0.5, 0.74, 0.205, 0.5, 0.74, 0.205, 0.46, 0.76, 0.2, -0.46, 0.76, 0.2).quad(0.5, 0.74, -0.2, -0.5, 0.74, -0.2, -0.46, 1.02, -0.2, 0.46, 1.02, -0.2);
  for (const s of [-1, 1]) mb.triFace(s * 0.46, 0.74, s * 0.2, s * 0.46, 0.74, -s * 0.2, s * 0.46, 1.02, -0.2); const L_ = SIGNS.parkplaque; if (L_) { const e = SIGN_BY_KEY.plaque_history || L_[0], h = Math.hypot(0.4, 0.26) * 0.86, c = 0.4 / Math.hypot(0.4, 0.26), s = 0.26 / Math.hypot(0.4, 0.26), y = 0.89, q = (u, v) => [u, y + v * s + 0.004 * c, -v * c + 0.004 * s]; ctx.sb.at(it.x, 0, it.z, it.yaw).mat(0, 0.25, 0, 0.4).white(); const a = q(-0.42, -h / 2), b = q(0.42, -h / 2), d = q(0.42, h / 2), f = q(-0.42, h / 2); ctx.sb.quad(...a, ...b, ...d, ...f, e.u0, e.v0, e.u1, e.v1); }
  mb.reset(); ctx.turned(it.x, it.z, it.yaw, 0.5, 0.2, 0, 1.0);
}
// fingerposts at the crossings: it.to = [[name, yaw]…]
export function signpost(ctx, it) {
  const mb = ctx.mb; mb.at(it.x, 0, it.z, 0).mat(L.I_GRAIN).hex(TIMBER2).cyl(0, -0.08, 0, 0.065, 0.055, 2.65, 8, 1); mb.mat(L.METAL).hex(IRON).lathe(0, 2.56, 0, [[0.09, 0], [0.09, 0.03], [0, 0.11]], 10, { caps: 0 });
  (it.to || []).forEach(([name, yaw], i) => {
    const y = 2.28 - i * 0.24, e = SIGN_BY_KEY['way_' + name]; if (!e) return; const a = yaw - Math.PI / 2, w = 0.94; mb.at(it.x, 0, it.z, a).mat(L.I_GRAIN).hex('#4c5a48').box(0.04, y, -0.018, w, y + 0.18, 0.018, { bottom: true }); mb.quad(w, y, 0.018, w + 0.1, y + 0.09, 0, w + 0.1, y + 0.09, 0, w, y + 0.18, 0.018).quad(w, y + 0.18, -0.018, w + 0.1, y + 0.09, 0, w + 0.1, y + 0.09, 0, w, y, -0.018);
    ctx.sb.at(it.x, 0, it.z, a).mat(0, 0.22, 0, 0.4).white(); ctx.sb.quad(0.1, y + 0.015, 0.0205, w - 0.03, y + 0.015, 0.0205, w - 0.03, y + 0.165, 0.0205, 0.1, y + 0.165, 0.0205, e.u0, e.v0, e.u1, e.v1).quad(w - 0.03, y + 0.015, -0.0205, 0.1, y + 0.015, -0.0205, 0.1, y + 0.165, -0.0205, w - 0.03, y + 0.165, -0.0205, e.u0, e.v0, e.u1, e.v1);
  });
  mb.reset(); ctx.sb.reset(); ctx.box(it.x - 0.08, 0, it.z - 0.08, it.x + 0.08, 2.6, it.z + 0.08);
}
export function notice(ctx, it) {
  const mb = ctx.mb; mb.at(it.x, 0, it.z, it.yaw).mat(L.METAL).hex('#4a5250'); for (const s of [-1, 1]) mb.cyl(s * 0.62, -0.06, 0, 0.03, 0.03, 2.0, 6, 1); mb.box(-0.6, 0.86, -0.03, 0.6, 1.86, 0.015, { bottom: true }); mb.mat(L.I_GRAIN).hex('#c8b48a').box(-0.55, 0.91, 0.015, 0.55, 1.81, 0.02, { top: false }); const r = rngOf(it), S = SIGNS.parknotice; if (S) { ctx.sb.at(it.x, 0, it.z, it.yaw).mat(0, 0.25, 0, 0.4).white(); for (const [x, y, w, h] of [[-0.29, 1.0, 0.42, 0.6], [0.24, 1.28, 0.4, 0.46], [0.2, 0.95, 0.44, 0.28]]) ctx.sb.sign(x, y, 0.024 + r.next() * 0.002, w, h, 0, r.pick(S)); ctx.sb.reset(); }
  mb.reset(); ctx.turned(it.x, it.z, it.yaw, 0.65, 0.05, 0, 1.95);
}

// ----------------------------------------------------------------------------- tables, fire places
export function table(ctx, it) {
  const mb = ctx.mb; mb.at(it.x, 0, it.z, it.yaw).mat(L.I_GRAIN);
  const c = ['#93704a', '#8a6843', '#9a764e'][it.seed % 3]; mb.hex(c); for (let k = 0; k < 5; k++) mb.box(-0.95, 0.7, -0.4 + k * 0.163, 0.95, 0.745, -0.25 + k * 0.163, { bottom: true });
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) mb.box(-0.95, 0.42, s * 0.74 - 0.135 + k * 0.14, 0.95, 0.46, s * 0.74 - 0.005 + k * 0.14, { bottom: true });
  mb.hex(TIMBER2); for (const x of [-0.68, 0.68]) { for (const s of [-1, 1]) mb.beam(x, 0, s * 0.66, x, 0.7, s * 0.24, 0.05, 0.09); mb.beam(x + 0.05, 0.39, -0.86, x + 0.05, 0.39, 0.86, 0.05, 0.09); mb.beam(x - 0.05, 0.665, -0.37, x - 0.05, 0.665, 0.37, 0.045, 0.07); }
  if (it.umbrella) umbrella(ctx, it.x, it.z, it.yaw, it.seed, 0.745);
  perch(mb, 'table', it.x, 0.745, it.z, it.yaw, 0.95, 0.88); mb.reset(); ctx.turned(it.x, it.z, it.yaw, 0.95, 0.42, 0, 0.745); lseg(ctx, it, -0.8, -0.74, 0.8, -0.74, 0.14, 0.46); lseg(ctx, it, -0.8, 0.74, 0.8, 0.74, 0.14, 0.46);
}
const CANVAS = ['#c65a43', '#e8dfc8', '#4f7a68', '#d9a845', '#5a7f9e', '#efe9da'];
export function umbrella(ctx, x, z, yaw, seed, from = 0, R = 1.35, y = 2.12) {
  const mb = ctx.mb, n = 8, a = CANVAS[seed % CANVAS.length], b = seed % 2 ? '#f1ead9' : a; mb.at(x, 0, z, yaw).mat(L.METAL).hex('#d8d8d2').cyl(0, from, 0, 0.022, 0.022, y + 0.42 - from, 7, 0);
  const wind = (lx, ly, lz) => Math.min(1, Math.hypot(lx, lz) / R) * 0.12; mb.flexFn = wind; const P = (k, q, r) => { const t = k / n * TAU; return [Math.cos(t) * R * q, y + 0.42 * (1 - q * q) - (r ? 0.13 : 0), Math.sin(t) * R * q]; };
  for (let k = 0; k < n; k++) { mb.mat(L.I_FABRIC).hex(k % 2 ? b : a); const c = [0, y + 0.42, 0], p0 = P(k, 0.55), p1 = P(k + 1, 0.55), q0 = P(k, 1), q1 = P(k + 1, 1), v0 = P(k, 1, 1), v1 = P(k + 1, 1, 1); mb.quad(...p1, ...p0, ...c, ...c).quad(...p0, ...p1, ...q1, ...q0).quad(...q0, ...q1, ...v1, ...v0); mb.hex(k % 2 ? '#d8cfbc' : shade(a, 0.72)).quad(...p0, ...p1, ...c, ...c).quad(...q0, ...q1, ...p1, ...p0).quad(...v0, ...v1, ...q1, ...q0); }
  mb.flexFn = null; mb.mat(L.I_GRAIN).hex(TIMBER).blob(0, y + 0.45, 0, 0.035, 0.05, 0.035, 6, 4, 0); mb.reset();
}
export function shade(h, k) { const n = parseInt(h.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0'); }
export function grill(ctx, it) {
  const mb = ctx.mb; mb.at(it.x, 0, it.z, it.yaw).mat(L.BRICK).hex('#b09a86').box(-0.5, -0.06, -0.32, -0.32, 0.78, 0.32).box(0.32, -0.06, -0.32, 0.5, 0.78, 0.32).box(-0.32, -0.06, -0.32, 0.32, 0.78, -0.16); mb.box(-0.32, 0.4, -0.16, 0.32, 0.5, 0.32, { bottom: true }); mb.mat(L.DIRT).hex('#2c2927').box(-0.3, 0.5, -0.15, 0.3, 0.535, 0.28);
  mb.mat(L.CONCRETE).hex(STONE2).box(-0.55, 0.78, -0.37, -0.3, 0.84, 0.36, { bottom: true }).box(0.3, 0.78, -0.37, 0.55, 0.84, 0.36, { bottom: true }).box(-0.3, 0.78, -0.37, 0.3, 0.84, -0.18, { bottom: true }); mb.mat(L.METAL).hex('#3a3a3a'); for (let k = 0; k < 9; k++) mb.box(-0.3 + k * 0.073, 0.765, -0.18, -0.288 + k * 0.073, 0.777, 0.33, { bottom: true }); mb.box(-0.32, 0.76, 0.31, 0.32, 0.785, 0.335, { bottom: true });
  mb.reset(); ctx.turned(it.x, it.z, it.yaw, 0.52, 0.34, 0, 0.84);
}

// ------------------------------------------------------------------------------------------ stones
// one stone: a rough lump, flatter below, some of it in the ground
export function rock(mb, x, y, z, rx, ry, rz, seed, col, moss) {
  mb.mat(L.CONCRETE).hex(col); const n = mb.n; mb.blob(x, y, z, rx, ry, rz, 9, 6, 0.26, 3 + (seed % 97)); if (!moss) return;
  // moss on what faces up: tint by the normal
  const N = mb.nrm, C = mb.col, h = moss === true ? 1 : moss; for (let i = n; i < mb.n; i++) { const u = N[i * 3 + 1] * 1.25 - 0.3 + ((i * 7919 + seed) % 13) / 40; const t = Math.max(0, Math.min(1, u)) * 0.85 * h; C[i * 4] = C[i * 4] * (1 - t) + 74 * t; C[i * 4 + 1] = C[i * 4 + 1] * (1 - t) + 96 * t; C[i * 4 + 2] = C[i * 4 + 2] * (1 - t) + 44 * t; }
}
const ROCKS = ['#a8a298', '#98938a', '#b2a999', '#8d8a84'];
export function stones(ctx, it) {
  const mb = ctx.mb, r = rngOf(it), n = it.one ? 1 : r.int(3, 5); mb.at(it.x, 0, it.z, it.yaw);
  for (let k = 0; k < n; k++) {
    const s = it.s * (k ? r.range(0.3, 0.62) : 1), a = r.next() * TAU, d = k ? it.s * r.range(0.75, 1.1) : 0, x = Math.cos(a) * d, z = Math.sin(a) * d, ry = s * r.range(0.5, 0.8) * (it.low ? 0.7 : 1), rx = s * r.range(0.75, 1), rz = s * r.range(0.6, 0.9);
    rock(mb, x, ry * 0.42, z, rx, ry, rz, it.seed + k * 31, ROCKS[(it.seed + k) % 4], it.moss); if (s > 0.22) { const [X, Z] = at2(it, x, z), q = Math.min(rx, rz) * 0.78; ctx.seg(X, Z, X, Z, 0, ry * 1.25, q); }
  }
  mb.reset();
}
// an outcrop: a group of big ones that belong together, with ferns in the gaps
export function rocks(ctx, it) {
  const mb = ctx.mb, r = rngOf(it), n = r.int(5, 8); mb.at(it.x, 0, it.z, r.next() * TAU); const yaw = mb.yaw;
  for (let k = 0; k < n; k++) { const s = it.s * (k ? r.range(0.25, 0.62) : 0.8), a = r.next() * TAU, d = k ? it.s * r.range(0.35, 0.95) : 0, x = Math.cos(a) * d, z = Math.sin(a) * d * 0.7, ry = s * r.range(0.45, 0.72); rock(mb, x, ry * 0.3, z, s * r.range(0.8, 1.05), ry, s * r.range(0.6, 0.85), it.seed + k * 17, ROCKS[(it.seed + k) % 4], 0.6 + r.next() * 0.4); const X = mb.ox + x * mb.c + z * mb.s, Z = mb.oz - x * mb.s + z * mb.c; ctx.seg(X, Z, X, Z, 0, ry * 1.12, s * 0.62); }
  void yaw; mb.reset(); for (let k = 0; k < 7; k++) { const a = r.next() * TAU, d = it.s * r.range(0.85, 1.35); put(ctx, r.pick(['fern', 'fern', 'sasa', 'grass']), it.x + Math.cos(a) * d, 0, it.z + Math.sin(a) * d, r.range(0.8, 1.3), r.range(0.8, 1.2), k % 2 ? 'fern' : 'fern', r); }
}

// ------------------------------------------------------------------------------------- flower beds
// a low stone kerb with earth in it and flowers in rows, higher ones behind
export function kerb(mb, x0, z0, x1, z1, h = 0.2, t = 0.13, col = STONE) { mb.mat(L.CONCRETE).hex(col).box(x0, -0.08, z0, x1, h, z0 + t).box(x0, -0.08, z1 - t, x1, h, z1).box(x0, -0.08, z0 + t, x0 + t, h, z1 - t).box(x1 - t, -0.08, z0 + t, x1, h, z1 - t); }
export function bed(ctx, it) {
  const mb = ctx.mb, w = it.w || 4, d = it.d || 2, r = rngOf(it); mb.at(it.x, 0, it.z, it.yaw); kerb(mb, -w / 2, -d / 2, w / 2, d / 2); mb.mat(L.DIRT).hex('#8a6a50').flat(-w / 2 + 0.1, -d / 2 + 0.1, w / 2 - 0.1, d / 2 - 0.1, 0.14, 2); mb.reset();
  sow(ctx, it, -w / 2 + 0.2, -d / 2 + 0.2, w / 2 - 0.2, d / 2 - 0.2, 0.14, r, BEDS[(it.set || 0) % BEDS.length]);
  ctx.turned(it.x, it.z, it.yaw, w / 2, d / 2, 0, 0.2);
}
// rows of flowers in the frame of a thing (which stands along the axes)
export function sow(ctx, it, ax, az, bx, bz, y, r, set, step) { const [x0, z0] = at2(it, ax, az), [x1, z1] = at2(it, bx, bz); sowRows(ctx, Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), y, r, set, step); }

// a wooden rail beside the water, along points two metres apart
export function rail(ctx, it) {
  const mb = ctx.mb, P = it.pts; for (let i = 0; i < P.length; i++) { const [x, z] = P[i], q = P[Math.min(P.length - 1, i + 1)], o = P[Math.max(0, i - 1)]; mb.at(x, 0, z, Math.atan2(q[0] - o[0], q[1] - o[1])).mat(L.I_GRAIN).hex('#7a5c40').box(-0.06, -0.25, -0.06, 0.06, 0.98, 0.06); mb.hex('#6d5238').box(-0.075, 0.98, -0.075, 0.075, 1.02, 0.075, { bottom: true }); }
  mb.reset().mat(L.I_GRAIN).hex('#86684a'); for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; for (const [h, r] of [[0.86, 0.04], [0.46, 0.032]]) mb.rod(a[0], h, a[1], b[0], h, b[1], r, r, 7, false); ctx.seg(a[0], a[1], b[0], b[1], 0, 1.0, 0.07); }
}

// a clipped hedge along points: straight faces, soft leafy skin
export function hedge(ctx, pts, h = 0.8, w = 0.62, pal = 'box') {
  const r = new RNG(Math.abs(Math.round(pts[0][0] * 77 + pts[0][1] * 131)) + 5);
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 0.95)), yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; put(ctx, 'hedge', a[0] + (b[0] - a[0]) * t, -0.03, a[1] + (b[1] - a[1]) * t, l / n / 0.95, h, pal, r, yaw, k % 2); } ctx.seg(a[0], a[1], b[0], b[1], 0, h * 0.95, w * 0.42); }
}

// ----------------------------------------------------------------------------------- small remains
// what is left lying about where many sit and eat
export function litter(mb, x, z, r, n, R = 1.6) {
  for (let k = 0; k < n; k++) {
    const a = r.next() * TAU, d = Math.sqrt(r.next()) * R, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, y = r.next() * TAU, t = r.next(); mb.at(X, 0, Z, y);
    if (t < 0.2) { mb.mat(L.PAINT).hex(r.pick(['#f1efe8', '#e9e2cf', '#d8493a'])); mb.zcyl(0, 0.036, -0.05, 0.05, 0.036, 8); mb.hex('#f8f6f0').zcyl(0, 0.036, 0.045, 0.058, 0.04, 8); }
    else if (t < 0.34) { mb.mat(L.METAL, 0, F_GLASS).hex(r.pick(['#c23b33', '#2f5fa8', '#d9d9d5', '#3a7a4a'])); mb.zcyl(0, 0.031, -0.058, 0.058, 0.031, 9); }
    else if (t < 0.48) { mb.mat(L.I_BOOKS).hex('#e6e2d6'); mb.quad(-0.17, 0.012, 0.13, 0.17, 0.022, 0.12, 0.16, 0.03, -0.12, -0.18, 0.012, -0.13, 0.1, 0.1, 0.3, 0.3); }
    else if (t < 0.66) { mb.mat(L.PAINT, 0, F_GLASS).hex(r.pick(['#d8b23a', '#c94f8a', '#4f8ac9', '#e8e6de'])); mb.quad(-0.07, 0.012, 0.05, 0.07, 0.02, 0.045, 0.06, 0.028, -0.05, -0.075, 0.01, -0.045); }
    else { mb.mat(L.PAINT); const m = r.int(1, 4); for (let i = 0; i < m; i++) { const u = r.range(-0.15, 0.15), v = r.range(-0.15, 0.15); mb.hex('#efe9dc').beam(u, 0.009, v, u + 0.02, 0.009, v + 0.008, 0.008, 0.008); mb.hex('#c98a4a').beam(u + 0.02, 0.009, v + 0.008, u + 0.03, 0.009, v + 0.012, 0.0085, 0.0085); } }
  }
  mb.reset();
}
// a branch that came down, bark still on it; roots of a big tree over the ground
export function branch(ctx, x, z, yaw, s, seed) {
  const mb = ctx.mb, r = new RNG(seed + 11), q = 0.05 + 0.035 * s; mb.at(x, 0, z, yaw).mat(L.BARK).hex('#8a7760'); const P = []; for (let k = 0; k <= 6; k++) P.push([(k / 6 - 0.4) * 2.1 * s, q * (0.75 - k * 0.05) + (k > 3 ? r.range(0, 0.1) : 0), Math.sin(k * 0.9 + seed) * 0.12 * s]); mb.tube(P, (t) => q * (1 - t * 0.72), 6); mb.disc(P[0][0], P[0][1], P[0][2], 0.001, 3);
  for (let k = 0; k < 3; k++) { const p = P[2 + k], a = (k % 2 ? 1 : -1) * r.range(0.5, 1.0), l = r.range(0.35, 0.75) * s; mb.tube([p, [p[0] + Math.cos(a) * l * 0.5, p[1] + r.range(0.02, 0.14), p[2] + Math.sin(a) * l * 0.5], [p[0] + Math.cos(a) * l, p[1] + r.range(-0.03, 0.22), p[2] + Math.sin(a) * l]], (t) => q * 0.42 * (1 - t * 0.7), 4); } mb.reset();
}
export function roots(ctx, x, z, r0, seed) {
  const mb = ctx.mb, r = new RNG(seed + 3), n = r.int(4, 7), f = ctx.liftFn, a0 = r.next() * TAU; mb.reset().mat(L.BARK).hex('#8f7c66');
  const lf = f; if (lf) mb.setLift(null); const g = (X, Z) => (lf ? lf(X, 0, Z) : 0);
  for (let k = 0; k < n; k++) { let a = a0 + k / n * TAU + r.range(-0.3, 0.3), X = x + Math.cos(a) * r0 * 0.75, Z = z + Math.sin(a) * r0 * 0.75; const P = [[X, g(X, Z) + r0 * 0.5, Z]], l = r0 * r.range(3.2, 6.5), m = 5; for (let i = 1; i <= m; i++) { a += r.range(-0.35, 0.35); X += Math.cos(a) * l / m; Z += Math.sin(a) * l / m; P.push([X, g(X, Z) + r0 * (i === m ? -0.16 : 0.07 * (m - i) - 0.03 + (i === 3 ? 0.06 : 0)), Z]); } mb.tube(P, (t) => r0 * 0.3 * (1 - t * 0.78), 6); }
  if (lf) mb.setLift(lf); mb.reset();
}
export { F_GLASS, F_GROUND, F_CUTOUT, L, rngOf };
