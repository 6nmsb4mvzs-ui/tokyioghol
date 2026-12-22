// Parked vehicles (static props): rounded low-poly cars, kei cars, vans, kei trucks,
// taxis and scooters. Local frame: x = width, z = length (front at +z), y up.
import { L } from '../gfx/textures.js';
import { F_GLASS, F_ALWAYS } from '../gfx/builder.js';
import { lin } from './kit.js';

const GLASS = '#1c242c';
const TYRE = '#161616';
const CAR_COLS = ['#f2f2f0', '#f2f2f0', '#1a1a1c', '#9aa0a6', '#c8c8cc', '#2a3a5a', '#7a1a1a', '#e8e0d0', '#3a4a3a', '#5a5e64', '#b8a888'];
const KEI_COLS = ['#f2f2f0', '#e8d8b0', '#c8dce0', '#f0c0c8', '#9aa0a6', '#1a1a1c', '#d8e4c0', '#f2f2f0'];
const TAXI = [
  ['#1a1a1c', '#e8c020'], ['#f0c020', '#1a1a1c'], ['#2a7a4a', '#f0f0e8'], ['#e86a1a', '#f0f0e8'], ['#1a2a5a', '#e8e8e0'],
];

function wheels(mb, hw, zf, zr, r = 0.31, w = 0.2) {
  mb.mat(L.WHITE).hex(TYRE);
  for (const z of [zf, zr]) {
    mb.xcyl(-hw - 0.005, -hw + w, r, z, r, 8);
    mb.xcyl(hw - w, hw + 0.005, r, z, r, 8);
  }
  mb.mat(L.METAL, 0, F_GLASS).hex('#a8acb0');
  for (const z of [zf, zr]) {
    mb.xcyl(-hw - 0.012, -hw - 0.004, r, z, r * 0.55, 6);
    mb.xcyl(hw + 0.004, hw + 0.012, r, z, r * 0.55, 6);
  }
}

function lamps(mb, hw, zf, zr, yH, yT) {
  mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#e8ecf0');
  mb.box(-hw + 0.08, yH, zf - 0.04, -hw + 0.38, yH + 0.1, zf + 0.005, { sides: 4 | 2 | 8 });
  mb.box(hw - 0.38, yH, zf - 0.04, hw - 0.08, yH + 0.1, zf + 0.005, { sides: 4 | 2 | 8 });
  mb.hex('#b01818');
  mb.box(-hw + 0.06, yT, zr - 0.005, -hw + 0.3, yT + 0.16, zr + 0.04, { sides: 1 | 2 | 8 });
  mb.box(hw - 0.3, yT, zr - 0.005, hw - 0.06, yT + 0.16, zr + 0.04, { sides: 1 | 2 | 8 });
}

function plates(mb, zf, zr, y, kei) {
  mb.mat(L.WHITE).hex(kei ? '#f0d020' : '#f4f4ee');
  mb.box(-0.17, y, zf - 0.01, 0.17, y + 0.17, zf + 0.012, { sides: 4 });
  mb.box(-0.17, y + 0.1, zr - 0.012, 0.17, y + 0.27, zr + 0.01, { sides: 1 });
}

// kind: sedan | kei | van | truck | taxi | wagon
// Where the world records its parked cars instead of building them (the traffic system shows
// them and lets the player drive them): set by the world, hook(x, z, yaw, kind, rng)
export const parking = { hook: null };

export function vehicle(ctx, x, z, yaw, kind, rng, collide = true) {
  if (parking.hook) { parking.hook(x, z, yaw, kind, rng); return; }
  const mb = ctx.mb;
  // on a lot pad the lift is the pad's base: stand on its top (the walkable surface)
  let y0 = 0;
  if (ctx.walkY && mb.liftFn) { const d = ctx.walkY(x, z) - mb.liftFn(x, 0, z); if (d > 0.04 && d < 0.3) y0 = d; }
  mb.at(x, y0, z, yaw);
  let hw, hl, h;
  if (kind === 'kei') {
    hw = 0.74; hl = 1.7; h = 1.75;
    const col = rng.pick(KEI_COLS);
    mb.mat(L.PAINT, 0, F_GLASS).hex(col);
    mb.rbox(-hw, 0.28, -hl, hw, 0.98, hl, 0.22, 2, 0.08);
    // (cabins and roofs stacked on the body need no underside of their own)
    mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex(GLASS).rbox(-hw + 0.02, 0.98, -hl + 0.06, hw - 0.02, 1.5, hl - 0.25, 0.18, 2, 0.04, false);
    mb.mat(L.PAINT, 0, F_GLASS).hex(col).rbox(-hw + 0.03, 1.5, -hl + 0.08, hw - 0.03, h, hl - 0.4, 0.17, 2, 0.08, false);
    mb.hex('#2a2a2a').rbox(-hw + 0.02, 0.24, hl - 0.18, hw - 0.02, 0.5, hl + 0.03, 0.12, 1, 0.04);
    wheels(mb, hw, hl - 0.5, -hl + 0.45, 0.28, 0.17);
    lamps(mb, hw, hl - 0.05, -hl, 0.75, 0.75);
    plates(mb, hl + 0.03, -hl, 0.3, true);
  } else if (kind === 'van') {
    hw = 0.85; hl = 2.35; h = 1.98;
    const col = rng.chance(0.75) ? '#f2f2f0' : rng.pick(['#9aa0a6', '#1a1a1c', '#c8c0a8']);
    mb.mat(L.PAINT, 0, F_GLASS).hex(col);
    mb.rbox(-hw, 0.32, -hl, hw, h, hl, 0.2, 2, 0.12);
    mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex(GLASS);
    mb.box(-hw - 0.012, 1.2, 0.3, hw + 0.012, 1.78, 2.05, { sides: 2 | 8, top: false });
    mb.box(-hw + 0.12, 1.12, hl - 0.02, hw - 0.12, 1.82, hl + 0.012, { sides: 4, top: false });
    mb.box(-hw - 0.012, 1.25, -1.9, hw + 0.012, 1.7, -0.2, { sides: 2 | 8, top: false });
    mb.mat(L.PAINT).hex('#2a2a2a').rbox(-hw + 0.02, 0.26, hl - 0.15, hw - 0.02, 0.55, hl + 0.06, 0.12, 1, 0.04);
    wheels(mb, hw, hl - 0.65, -hl + 0.7, 0.32, 0.2);
    lamps(mb, hw, hl, -hl, 0.75, 0.8);
    plates(mb, hl + 0.06, -hl, 0.32, false);
    // roof rack on some
    if (rng.chance(0.3)) { mb.mat(L.METAL).hex('#3a3c3e'); for (const zz of [-1.5, 0, 1.5]) mb.box(-hw + 0.1, h, zz - 0.03, hw - 0.1, h + 0.08, zz + 0.03); }
  } else if (kind === 'truck') {
    // kei truck: cab + flatbed
    hw = 0.74; hl = 1.7; h = 1.8;
    const col = rng.chance(0.85) ? '#f2f2f0' : '#c8c8cc';
    mb.mat(L.PAINT, 0, F_GLASS).hex(col);
    mb.rbox(-hw, 0.3, 0.55, hw, 1.05, hl, 0.16, 2, 0.06);
    mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex(GLASS).rbox(-hw + 0.02, 1.05, 0.6, hw - 0.02, 1.52, hl - 0.12, 0.14, 2, 0.04, false);
    mb.mat(L.PAINT, 0, F_GLASS).hex(col).rbox(-hw + 0.03, 1.52, 0.62, hw - 0.03, h, hl - 0.25, 0.14, 2, 0.06, false);
    mb.mat(L.METAL).hex('#3a3c3e').box(-hw + 0.05, 0.4, -hl, hw - 0.05, 0.6, 0.55);
    mb.mat(L.PAINT).hex(col).box(-hw, 0.6, -hl, hw, 0.68, 0.5);
    mb.box(-hw, 0.68, -hl, -hw + 0.04, 0.98, 0.5).box(hw - 0.04, 0.68, -hl, hw, 0.98, 0.5);
    mb.box(-hw, 0.68, -hl, hw, 0.98, -hl + 0.04).box(-hw, 0.68, 0.46, hw, 1.3, 0.5);
    // load: crates or a tarp
    if (rng.chance(0.6)) {
      mb.mat(L.PAINT).hex(rng.pick(['#2a6ad8', '#e8c020', '#3a8a4a', '#c83030']));
      for (let i = 0; i < rng.int(1, 4); i++) mb.box(-0.6 + (i % 2) * 0.62, 0.68, -1.5 + Math.floor(i / 2) * 0.7, -0.05 + (i % 2) * 0.62, 1.0, -0.9 + Math.floor(i / 2) * 0.7);
    } else if (rng.chance(0.5)) mb.mat(L.PAINT).hex('#3a5a8a').blob(0, 0.85, -0.6, 0.7, 0.3, 1.0, 6, 3, 0.2, 7);
    wheels(mb, hw, hl - 0.45, -hl + 0.5, 0.27, 0.17);
    lamps(mb, hw, hl, -hl, 0.72, 0.62);
    plates(mb, hl, -hl, 0.32, true);
  } else {
    // sedan / taxi / wagon
    hw = 0.86; hl = kind === 'wagon' ? 2.3 : 2.25; h = 1.45;
    const taxi = kind === 'taxi';
    const scheme = taxi ? rng.pick(TAXI) : null;
    const col = taxi ? scheme[0] : rng.pick(CAR_COLS);
    mb.mat(L.PAINT, 0, F_GLASS).hex(col);
    mb.rbox(-hw, 0.3, -hl, hw, 0.92, hl, 0.3, 2, 0.14);
    if (taxi) mb.hex(scheme[1]).box(-hw - 0.006, 0.7, -hl + 0.5, hw + 0.006, 0.78, hl - 0.6, { sides: 2 | 8, top: false });
    const back = kind === 'wagon' ? -hl + 0.15 : -1.25;
    mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex(GLASS).rbox(-hw + 0.06, 0.92, back, hw - 0.06, 1.3, 0.95, 0.24, 2, 0.06, false);
    mb.mat(L.PAINT, 0, F_GLASS).hex(col).rbox(-hw + 0.1, 1.3, back + 0.12, hw - 0.1, h, 0.75, 0.22, 2, 0.08, false);
    mb.hex('#2a2a2a').rbox(-hw + 0.02, 0.26, hl - 0.12, hw - 0.02, 0.5, hl + 0.04, 0.14, 1, 0.04);
    mb.rbox(-hw + 0.02, 0.26, -hl - 0.04, hw - 0.02, 0.5, -hl + 0.12, 0.14, 1, 0.04);
    // side mirrors
    mb.hex(col).box(-hw - 0.12, 0.95, 0.75, -hw, 1.08, 0.85).box(hw, 0.95, 0.75, hw + 0.12, 1.08, 0.85).box(-hw, 0.97, 0.78, -hw + 0.16, 1.0, 0.82, { bottom: true }).box(hw - 0.16, 0.97, 0.78, hw, 1.0, 0.82, { bottom: true });
    wheels(mb, hw, hl - 0.75, -hl + 0.75, 0.31, 0.2);
    lamps(mb, hw, hl, -hl, 0.66, 0.7);
    plates(mb, hl + 0.04, -hl - 0.04, 0.3, false);
    if (taxi) {
      // roof lamp (andon) glows at night, vacancy sign behind the windscreen
      mb.mat(L.WHITE, 1.6, 0, 0.05 + rng.next() * 0.2).hex('#fff0c8').rbox(-0.22, h, -0.15, 0.22, h + 0.16, 0.1, 0.05, 1, 0.03, false);
      mb.mat(L.WHITE, 2.2, F_ALWAYS).hex(rng.chance(0.6) ? '#ff3020' : '#30d040').box(0.25, 0.98, 0.86, 0.5, 1.06, 0.88);
    }
  }
  mb.reset();
  if (collide) {
    const c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw));
    const ex = hw * c + hl * s, ez = hw * s + hl * c;
    ctx.box(x - ex, y0, z - ez, x + ex, y0 + Math.min(h, 1.6), z + ez);
  }
}

export function randomCarKind(rng, dt) {
  const r = rng.next();
  if (dt === 'residential' || dt === 'oldtown' || dt === 'suburb' || dt === 'shotengai' || dt === 'seaside') return r < 0.4 ? 'kei' : r < 0.6 ? 'sedan' : r < 0.75 ? 'wagon' : r < 0.88 ? 'van' : 'truck';
  if (dt === 'harbor') return r < 0.35 ? 'truck' : r < 0.7 ? 'van' : 'sedan';
  return r < 0.3 ? 'kei' : r < 0.65 ? 'sedan' : r < 0.78 ? 'wagon' : r < 0.92 ? 'van' : 'truck';
}

// Scooter / small motorbike on its stand
export function scooter(ctx, x, z, yaw, rng) {
  if (!ctx.room(x, z, 0.45)) return;
  const mb = ctx.mb;
  const col = rng.pick(['#f2f2f0', '#1a1a1c', '#c83030', '#2a5ab8', '#e8c8a0', '#8ab8c8', '#3a6a3a']);
  mb.at(x, 0, z, yaw);
  mb.mat(L.WHITE).hex(TYRE).xcyl(-0.05, 0.05, 0.22, 0.6, 0.22, 7).xcyl(-0.05, 0.05, 0.22, -0.55, 0.22, 7);
  mb.mat(L.PAINT, 0, F_GLASS).hex(col);
  mb.rbox(-0.18, 0.28, -0.75, 0.18, 0.62, -0.05, 0.1, 2, 0.06);       // rear body
  mb.rbox(-0.15, 0.22, -0.1, 0.15, 0.32, 0.45, 0.06, 1, 0.02);          // floorboard
  mb.rbox(-0.2, 0.3, 0.42, 0.2, 0.95, 0.62, 0.08, 2, 0.04);             // leg shield
  mb.hex('#2a2a2a').rbox(-0.16, 0.62, -0.7, 0.16, 0.72, -0.1, 0.07, 2, 0.03); // seat
  mb.mat(L.METAL).hex('#3a3c3e').pipe(0, 0.95, 0.55, 0, 1.08, 0.5, 0.025, 4);
  mb.pipe(-0.32, 1.08, 0.5, 0.32, 1.08, 0.5, 0.018, 4);
  mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#e8ecf0').box(-0.07, 0.9, 0.56, 0.07, 1.04, 0.66);
  if (rng.chance(0.5)) mb.mat(L.PAINT).hex('#2a2a2a').box(-0.2, 0.72, -0.78, 0.2, 1.0, -0.42); // top box
  mb.reset();
  // nose to tail (its length runs along local z)
  const s = Math.sin(yaw), c = Math.cos(yaw);
  ctx.seg(x - s * 0.55, z - c * 0.55, x + s * 0.42, z + c * 0.42, 0, 1.05, 0.25);
}

export const VEH_LIGHT = lin('#fff0c8');
