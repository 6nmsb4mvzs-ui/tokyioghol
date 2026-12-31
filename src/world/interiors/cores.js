// The ways up through a building: the entrance hall at the street with its lift or its flight
// of stairs, and the lift hall of every storey above, with the doors of the rooms along it.
// Laid out like every other room (see layouts.js: ib, geo, part frames); which doors there are
// and where the lift stands comes from plan.js (b.core) and floors.js (v.ops, v.cab).
import { L } from '../../gfx/textures.js';
import { F_ALWAYS } from '../../gfx/builder.js';
import { writeText } from '../../gfx/glyphs.js';
import * as P from './parts.js';
import * as FN from './furn.js';
import { geo, wallAt, wallRect, freeR, run, pt, bx, glow, style, frontCols } from './layouts.js';
import { FRONT_T, CAB_D } from './plan.js';
import { storey, storeysOf, storeyY, useOf } from './floors.js';
import { RNG } from '../../core/rng.js';

const PI = Math.PI;
export const CAB_WALL = 0.2;       // the shaft's front wall, between the car and the hall
const DOOR_W = 0.94, DOOR_H = 2.06;

// text in the current part frame, on the sign mesh: glow > 0 for lit letters
export function text(ib, str, x, y, z, o = {}) {
  ib.sb.mat(0, o.glow || 0, o.glow ? F_ALWAYS : 0, 0).hex(o.col || '#2a2a2a');
  return writeText(ib.sb, str, x, y, z, o);
}

// ---------------------------------------------------------------- finishes
// How a building's halls are done, the same on every storey.
const LOOKS = {
  office: [
    { floor: 'I_MARBLE', floorCol: '#d8d4cc', wall: 'I_MARBLE', wallCol: '#e4e0d8', skirt: null, amb: 1.05, steel: '#a8acb0', light: '#fff6ea', board: '#2a2c30', ink: '#e8e4da', snd: 'stone' },
    { floor: 'I_LOOP', floorCol: '#868e98', wall: 'I_PLASTER', wallCol: '#eceae4', skirt: '#3a3c40', amb: 1.05, steel: '#b8bcc0', light: '#fff8f0', board: '#e8e6e0', ink: '#2a2c30', snd: 'carpet' },
    { floor: 'I_TERRAZZO', floorCol: '#b8b8b4', wall: 'I_CONCRETE', wallCol: '#c8c6c0', skirt: '#2a2a2a', amb: 0.95, steel: '#8a8e92', light: '#fff0dc', board: '#202224', ink: '#f0eee8', snd: 'stone' },
  ],
  hotel: [
    { floor: 'I_LOOP', floorCol: '#9a4a44', wall: 'I_WALLPAPER', wallCol: '#e8dcc4', wain: '#4a3020', skirt: '#4a3020', amb: 0.78, steel: '#b89a5a', light: '#ffd8a0', board: '#3a2418', ink: '#e8c880', snd: 'carpet' },
    { floor: 'I_LOOP', floorCol: '#5a7088', wall: 'I_PLASTER', wallCol: '#e4e0d8', skirt: '#8a7a64', amb: 0.8, steel: '#c8c4bc', light: '#ffe4c0', board: '#e8e4da', ink: '#3a3a3a', snd: 'carpet' },
  ],
  flats: [
    { floor: 'I_TERRAZZO', floorCol: '#d4ccbe', wall: 'I_PLASTER', wallCol: '#ece6da', skirt: '#8a8478', amb: 0.95, steel: '#b8bcc0', light: '#fff4e4', board: '#e8e4da', ink: '#3a3a36', snd: 'stone' },
    { floor: 'TILE_SMALL', floorCol: '#b8a894', wall: 'I_TILE_WHITE', wallCol: '#e4d8c4', skirt: null, amb: 0.95, steel: '#a8a49a', light: '#fff0dc', board: '#6a4a30', ink: '#f4f0e4', snd: 'tile' },
    { floor: 'I_VINYL', floorCol: '#a8b0a8', wall: 'I_PLASTER', wallCol: '#e0e4dc', skirt: '#5a6a5a', amb: 0.95, steel: '#8a9a8e', light: '#f4f8ee', board: '#f0f0ea', ink: '#2a3a2a', snd: 'vinyl' },
  ],
  mixed: [
    { floor: 'TILE_SMALL', floorCol: '#8a7a6a', wall: 'I_TILE_WHITE', wallCol: '#d8c8b0', skirt: null, amb: 0.95, steel: '#b8bcc0', light: '#fff0d8', board: '#1a1a1c', ink: '#f4f0e4', snd: 'tile' },
    { floor: 'I_CHECKER', floorCol: '#ffffff', wall: 'I_PLASTER', wallCol: '#e8e4d4', wain: '#3a5a4a', skirt: '#2a3a30', amb: 0.95, steel: '#a8acb0', light: '#fff4e0', board: '#f4f0e4', ink: '#2a2a2a', snd: 'tile' },
    { floor: 'I_VINYL', floorCol: '#5a5a5e', wall: 'I_PLASTER', wallCol: '#2a2a2e', skirt: '#101012', amb: 0.62, steel: '#6a6c72', light: '#ff9ac8', board: '#0a0a0c', ink: '#ffffff', snd: 'vinyl', neon: '#ff4a9a' },
    { floor: 'I_TERRAZZO', floorCol: '#c8a894', wall: 'I_TILE_WHITE', wallCol: '#8a3a30', skirt: null, num: '#f0d8a0', amb: 0.85, steel: '#c8a860', light: '#ffe0b0', board: '#2a1410', ink: '#f0d8a0', snd: 'stone' },
    { floor: 'I_CONCRETE', floorCol: '#b8b6b0', wall: 'I_CONCRETE', wallCol: '#d8d6d0', skirt: null, amb: 0.95, steel: '#8a8e92', light: '#f4f8ff', board: '#e8e8e4', ink: '#1a1a1a', snd: 'stone' },
    { floor: 'I_TERRAZZO', floorCol: '#e0dcd0', wall: 'I_PLASTER', wallCol: '#f0ece0', wain: '#8a5a34', skirt: '#6a4424', amb: 0.95, steel: '#a8a49a', light: '#fff0d8', board: '#6a4424', ink: '#f8f0dc', snd: 'stone' },
  ],
};
LOOKS.dept = [LOOKS.office[0]];
export function hallLook(b) {
  if (b._look) return b._look;
  const list = LOOKS[useOf(b)] || LOOKS.mixed, r = new RNG((b.seed ^ 0x10b7) >>> 0);
  let c = r.pick(list);
  // (dim neon halls belong to the night districts)
  if (c.neon && b.dt !== 'entertainment' && b.dt !== 'neon') c = list[0];
  return (b._look = c);
}
function surfaces(ib, K) {
  const S = {
    floor: L[K.floor], floorCol: K.floorCol, wall: L[K.wall], wallCol: K.wallCol, ceil: K.neon ? L.I_PLASTER : L.I_CEILING, ceilCol: K.neon ? '#1a1a1c' : '#f2f0ea', skirt: K.skirt,
    wain: K.wain ? { layer: L.WOOD, col: K.wain, h: 1.0, rail: K.wain } : null,
  };
  const fc = frontCols(ib);
  return style(ib, S, { ext: fc.ext, extLayer: L.PAINT, frame: fc.frame, glassA: 0.12, inLayer: L[K.wall], inCol: K.wallCol }, { frame: '#8a8e92', swing: 'glass', steel: '#6a7078', elev: K.steel }, K.amb, K.snd);
}
export const coreStyle = (ib) => surfaces(ib, hallLook(ib.v.b));
export const hallStyle = (ib) => surfaces(ib, hallLook(ib.v.b));

// ---------------------------------------------------------------- the lift
// A car at the end of the hall: cx its middle, z its back, cw x cd inside. The shaft wall
// before it, its doors, the call button and the panel inside (whose buttons run: manager.js).
export function liftCar(ib, cx, z, cw, cd, K, o = {}) {
  const r = ib.r, H = r.y1 - r.y0, hw = cw / 2, dw = DOOR_W, dh = Math.min(DOOR_H, H - 0.12), v = ib.v, ch = Math.min(2.3, H - 0.02);
  const zf = z + cd, mb = ib.mb;
  let p = ib.at(cx, z, 0);
  const soft = mb.soft; mb.soft = 0;
  // the car: brushed steel or laminate walls, a handrail, a mirror at the back, a lit ceiling
  const wall = o.wall || K.steel;
  ib.m(L.METAL).hex(wall);
  mb.wall(-hw, 0.02, hw, 0.02, 0, ch, 0, 0, 1.4, 1.4); mb.wall(-hw, cd, -hw, 0, 0, ch, 0, 0, 1.4, 1.4); mb.wall(hw, 0, hw, cd, 0, ch, 0, 0, 1.4, 1.4);
  // (the inside of the front, beside and over the doorway)
  mb.wall(hw, cd, dw / 2, cd, 0, ch, 0, 0, 0.3, 1.4); mb.wall(-dw / 2, cd, -hw, cd, 0, ch, 0, 0, 0.3, 1.4); mb.wall(dw / 2, cd, -dw / 2, cd, dh, ch, 0, 0, 1, 0.2);
  ib.m(L.I_RUBBER).hex('#4a4a4e'); mb.flat(-hw, 0, hw, cd, 0.012, 1);
  ib.m(L.PAINT).hex('#e8e6e0'); mb.flat(-hw, 0, hw, cd, ch, 1, true);
  mb.soft = 0.01;
  ib.m(L.METAL).hex('#c8c8c4');
  mb.box(-hw + 0.06, 0.86, 0.05, hw - 0.06, 0.9, 0.09, { sides: 15, bottom: true });
  for (const s of [-1, 1]) { const x = s * (hw - 0.07); mb.box(x - 0.02, 0.86, 0.09, x + 0.02, 0.9, cd - 0.45, { sides: 15, bottom: true }); }
  mb.soft = 0;
  ib.m(L.WHITE_GLOSS).hex('#c8d0d4'); P.faceZ(mb, -hw + 0.18, 1.0, hw - 0.18, 1.85, 0.03, 0, 0, 1, 1);
  glow(ib, K.light, 1.5, -hw + 0.12, ch - 0.02, 0.12, hw - 0.12, ch - 0.005, cd - 0.12, { sides: 0, top: false, bottom: true });
  // the panel with its buttons on the right of the doors, a floor display over them
  const n = o.stops || 2, px = dw / 2 + 0.02, pw = Math.max(0.1, hw - dw / 2 - 0.04);
  void px; void pw;
  const q = ib.at(cx + hw, z + cd - 0.32, -PI / 2);
  bx(ib, L.METAL, '#d8d8d4', -0.13, 0.85, 0, 0.13, 1.62, 0.02);
  const rows = Math.min(10, Math.ceil(n / 2));
  for (let k = 0; k < Math.min(n, 20); k++) {
    const bx0 = (k % 2 ? 0.055 : -0.055), by = 0.96 + (k >> 1) * (0.5 / Math.max(6, rows));
    if (k === (v.floor || 0)) glow(ib, '#ffb04a', 1.8, bx0 - 0.018, by - 0.018, 0.02, bx0 + 0.018, by + 0.018, 0.026);
    else bx(ib, L.PAINT, '#f4f2ec', bx0 - 0.018, by - 0.018, 0.02, bx0 + 0.018, by + 0.018, 0.026);
  }
  glow(ib, '#401008', 0.6, -0.07, 1.5, 0.02, 0.07, 1.58, 0.024);
  text(ib, floorName(v.floor || 0), 0, 1.515, 0.026, { face: 'mono', size: 0.07, col: '#ff7a30', glow: 2 });
  q.item(0, 1.25, 0.35, { label: 'Choose a floor', act: 'lift', r: 1.0 });
  q.end();
  p = ib.at(cx, z, 0);
  p.light(0, ch - 0.25, cd * 0.5, K.light, 0.8, 2.6, { grp: 'lift' });
  // solids: the walls round the car
  p.solid(-hw - 0.12, 0, -0.05, -hw, H, cd); p.solid(hw, 0, -0.05, hw + 0.12, H, cd);
  p.solid(-hw - 0.12, 0, -0.1, hw + 0.12, H, 0.0);
  p.solid(-hw, ch, 0, hw, H, cd);
  p.end();
  // the shaft wall: from the car to the hall
  p = ib.at(0, zf, 0);
  const x0 = o.x0 ?? r.x0, x1 = o.x1 ?? r.x1, a = cx - dw / 2, b = cx + dw / 2, w1 = CAB_WALL;
  ib.m(L[K.wall]).hex(K.wallCol);
  const tile = 2.4;
  if (a > x0 + 0.005) { mb.wallT(x0, w1, a, w1, 0, H, tile, tile, x0); p.solid(x0, 0, 0, a, H, w1); }
  if (x1 > b + 0.005) { mb.wallT(b, w1, x1, w1, 0, H, tile, tile, b); p.solid(b, 0, 0, x1, H, w1); }
  mb.wallT(a, w1, b, w1, dh, H, tile, tile, a); p.solid(a, dh, 0, b, H, w1);
  // the surround of the doors: steel jambs and head
  ib.m(L.METAL).hex(K.steel);
  mb.wall(a, w1, a, 0, 0, dh, 0, 0, 0.3, 2); mb.wall(b, 0, b, w1, 0, dh, 0, 0, 0.3, 2);
  mb.quad(a, dh, 0, b, dh, 0, b, dh, w1, a, dh, w1);
  mb.soft = 0.006;
  mb.box(a - 0.07, 0, w1, a, dh + 0.07, w1 + 0.02, { sides: 15 }); mb.box(b, 0, w1, b + 0.07, dh + 0.07, w1 + 0.02, { sides: 15 }); mb.box(a, dh, w1, b, dh + 0.07, w1 + 0.02, { sides: 15, bottom: true });
  // (a metal sill between car and hall)
  mb.soft = 0;
  ib.m(L.METAL).hex('#9a9a96'); mb.quad(a, 0.014, w1 + 0.02, b, 0.014, w1 + 0.02, b, 0.014, -0.02, a, 0.014, -0.02);
  mb.soft = soft;
  // the call button, on whichever side there is wall, and the display above the doors
  const side = x1 - b > a - x0 ? 1 : -1, room = side > 0 ? x1 - b : a - x0, bxx = side > 0 ? b + Math.min(0.2, room - 0.09) : a - Math.min(0.2, room - 0.09);
  bx(ib, L.METAL, '#d0d0cc', bxx - 0.045, 0.98, w1, bxx + 0.045, 1.2, w1 + 0.015);
  glow(ib, '#ffb04a', 1.6, bxx - 0.018, 1.07, w1 + 0.015, bxx + 0.018, 1.106, w1 + 0.022);
  if (H > dh + 0.24) {
    glow(ib, '#301008', 0.5, cx - 0.16, dh + 0.1, w1, cx + 0.16, dh + 0.2, w1 + 0.02);
    text(ib, floorName(v.floor || 0), cx, dh + 0.118, w1 + 0.022, { face: 'mono', size: 0.09, col: '#ff8a3a', glow: 2 });
  }
  p.item(bxx, 1.1, w1 + 0.45, { label: 'Call the lift', act: 'call', r: 1.1 });
  p.end();
  (ib.cabs || (ib.cabs = [])).push({ cx, cz: z + cd / 2, hw, hd: cd / 2 });
  if (!o.noDoor) ib.inner.push({ x0: a, x1: b, y0: r.y0, h: dh, z: zf + 0.12, kind: 'elev', inner: true, lift: true });
  ib.take(x0, z, x1, zf + w1);
  ib.take(a - 0.1, zf, b + 0.1, zf + w1 + 0.9);
}
export const floorName = (k) => (k === 0 ? '1' : String(k + 1));

// ---------------------------------------------------------------- fittings
// The list of who is on which floor, on the wall.
export function directory(ib, x, z, a, K, o = {}) {
  const b = ib.v.b, n = storeysOf(b), rows = [];
  if (useOf(b) === 'flats' || useOf(b) === 'hotel') return null;
  for (let k = n - 1; k >= 0; k--) {
    let names = [];
    if (k === 0) names = (b.venues || []).filter((v) => v.kind !== 'core').map((v) => v.name).filter(Boolean);
    else if (n <= 11) { const S = storey(b, k); if (S) names = S.units.map((u) => u.name).filter(Boolean); }
    rows.push([k, names]);
  }
  const p = ib.at(x, z, a), rh = Math.min(0.13, 1.25 / rows.length), w = o.w || 0.78, h = rows.length * rh + 0.2, y0 = Math.max(0.75, 1.55 - h / 2);
  bx(ib, L.METAL, '#8a8a86', -w / 2 - 0.02, y0 - 0.02, 0, w / 2 + 0.02, y0 + h + 0.02, 0.025);
  bx(ib, L.PAINT, K.board, -w / 2, y0, 0.0, w / 2, y0 + h, 0.032, { sides: 15 });
  text(ib, (ib.v.name || 'Building').toUpperCase(), 0, y0 + h - 0.12, 0.034, { face: 'medium', size: 0.075, col: K.ink, maxW: w - 0.1, track: 0.04 });
  rows.forEach(([k, names], i) => {
    const y = y0 + h - 0.19 - (i + 0.72) * rh + rh * 0.1, s = Math.min(0.07, rh * 0.62);
    bx(ib, L.PAINT, i & 1 ? K.board : K.board, -w / 2 + 0.02, y - rh * 0.22, 0.03, w / 2 - 0.02, y - rh * 0.2, 0.033, { sides: 0 });
    text(ib, floorName(k) + 'F', -w / 2 + 0.05, y, 0.034, { face: 'sans', size: s, col: K.ink, align: 'l' });
    if (names.length) text(ib, names.slice(0, 3).join('  /  '), -w / 2 + 0.2, y, 0.034, { face: 'medium', size: s, col: K.ink, align: 'l', maxW: w - 0.25 });
  });
  p.item(0, 1.4, 0.5, { label: 'Floor directory', text: rows.filter((q) => q[1].length).map((q) => floorName(q[0]) + 'F ' + q[1].join(', ')).slice(0, 8).join(' · ') || 'The boards for the upper floors are blank.', r: 1.1 });
  p.end();
  return true;
}
function noticeBoard(ib, x, z, a) {
  const rng = ib.rng, p = ib.at(x, z, a);
  bx(ib, L.WOOD, '#6a4a30', -0.45, 1.2, 0, 0.45, 1.85, 0.025);
  ib.m(L.PAINT).hex('#c8b898'); P.faceZ(ib.mb, -0.42, 1.23, 0.42, 1.82, 0.0262, 0, 0, 1, 1);
  p.end();
  for (let k = 0; k < 3; k++) P.wallPoster(ib, ...pt(x, z, a, -0.26 + k * 0.26, 0.029), a, 1.5 + (k % 2) * 0.08, 0.2, 'notice');
  ib.item(...pt(x, z, a, 0, 0.5).slice(0, 1), ib.r.y0 + 1.5, pt(x, z, a, 0, 0.5)[1], { label: 'Notice board', text: rng.pick(['"Burnables Tuesday and Friday, plastics on Wednesday. Please rinse your bottles." Somebody has drawn a cat.', '"The water will be off on the 14th from ten to noon." "Lost: a blue umbrella."', '"Please do not leave bicycles in the hall." It is underlined twice.']), r: 1.0 });
}
// wall lamps or ceiling panels along a hall
function hallLights(ib, K, z0, z1, y = null) {
  const r = ib.r, cx = (r.x0 + r.x1) / 2, len = z1 - z0, n = Math.max(1, Math.round(len / 2.6)), top = y ?? r.y1;
  for (let k = 0; k < n; k++) {
    const z = z0 + (len * (k + 0.5)) / n, p = ib.at(cx, z, 0, top);
    if (K.neon) {
      bx(ib, L.PAINT, '#1a1a1a', -0.03, -0.05, -len / n * 0.4, 0.03, -0.02, len / n * 0.4, { sides: 15, bottom: true });
      glow(ib, K.neon, 2.4, -0.014, -0.075, -len / n * 0.4, 0.014, -0.05, len / n * 0.4, { sides: 15, bottom: true });
    } else {
      ib.m(L.PAINT).hex('#e8e6e0'); ib.mb.box(-0.3, -0.03, -0.3, 0.3, 0, 0.3, { sides: 15, bottom: true });
      ib.tb('lamps').mat(L.WHITE, 1.6, F_ALWAYS, 0).hex(K.light).box(-0.27, -0.036, -0.27, 0.27, -0.03, 0.27, { sides: 0, top: false, bottom: true });
    }
    if (k % 2 === 0 || n < 3) p.light(0, -0.35, 0, K.light, 1.0, 5);
    p.end();
  }
}
// The number or the name beside each door of the units along the hall.
// Where along its wall the plate of a door hangs: on the far side from the lift, or over the door
// where two doors stand close.
function plateAt(r, w, d) {
  const mid = (r.x0 + r.x1) / 2, lo = (w === 'f' ? r.x0 : r.z0) + 0.14, hi = (w === 'f' ? r.x1 : r.z1) - 0.14, side = w === 'f' && (d.a0 + d.a1) / 2 < mid ? [d.a1 + 0.32, d.a0 - 0.32] : [d.a0 - 0.32, d.a1 + 0.32];
  return side.find((t) => t > lo && t < hi) ?? (d.a0 + d.a1) / 2;
}
export function doorPlates(ib, K) {
  const v = ib.v, r = ib.r, O = v.ops;
  if (!O) return;
  for (const w of ['l', 'r', 'f']) for (const d of O[w] || []) {
    const u = d.unit;
    const zc = plateAt(r, w, d), home = u.kind === 'apartment' || u.kind === 'hotelroom';
    const at = (t) => ib.at(...wallAt(ib, w, t), d.y0);
    if (u.home) {
      // the player's own door: a lit plate over it, the number beside it, a mat before it
      const t0 = (d.a0 + d.a1) / 2, av = r.y1 - d.y1 - 0.06, q = at(t0), y0 = d.y1 - d.y0 + 0.06; if (av > 0.16) { glow(ib, '#ff4f9a', 1.1, -0.3, y0, 0, 0.3, y0 + 0.15, 0.05, { sides: 15, bottom: true }); text(ib, 'HOME', 0, y0 + 0.045, 0.053, { face: 'heavy', size: 0.09, col: '#ffffff', glow: 1.6, maxW: 0.5 }); q.light(0, y0, 0.4, '#ff8ab8', 0.35, 1.8, { grp: 'deco' }); }
      ib.m(L.I_PLUSH ?? L.PAINT).hex('#3a3632'); ib.mb.pad(-0.36, 0.001, 0.06, 0.36, 0.014, 0.48, 0.01, { k: 1 }); q.end();
    }
    if (home) {
      const p = at(zc);
      bx(ib, L.PAINT, K.board, -0.09, 1.42, 0, 0.09, 1.6, 0.012);
      text(ib, String(u.unit.num), 0, 1.475, 0.014, { face: 'medium', size: 0.085, col: K.ink, maxW: 0.15 });
      if (u.kind === 'apartment') { bx(ib, L.PLASTIC ?? L.PAINT, '#d8d8d4', -0.05, 1.12, 0, 0.05, 1.28, 0.03); glow(ib, '#ff8a4a', 1.2, -0.012, 1.15, 0.03, 0.012, 1.174, 0.034); }
      p.end();
    } else if (u.name) {
      // a lit sign over the door
      const zz = (d.a0 + d.a1) / 2, top = d.y1 - d.y0, avail = r.y1 - d.y1 - 0.06;
      const p = at(zz);
      const T = u.theme && u.theme.look || {}, dark = (u.seed >> 5) & 1, bg = dark ? '#141416' : '#f4f2ea', ink = dark ? T.accent || '#ffd8a0' : '#1a1a1a';
      if (avail > 0.2) {
        const h = Math.min(0.26, avail - 0.03), y0 = top + 0.07;
        glow(ib, bg, dark ? 0.2 : 1.0, -0.5, y0, 0, 0.5, y0 + h, 0.06, { sides: 15, bottom: true });
        text(ib, u.name, 0, y0 + h * 0.34, 0.063, { face: signFace(u), size: h * 0.62, col: ink, glow: dark ? 1.6 : 0.4, maxW: 0.92 });
      }
      const q = at(zc);
      bx(ib, L.METAL, '#c8c8c4', -0.12, 1.4, 0, 0.12, 1.56, 0.01);
      text(ib, u.name, 0, 1.46, 0.012, { face: 'medium', size: 0.06, col: '#202020', maxW: 0.21 });
      q.end(); void p;
    }
  }
}
const FACES = { bar: ['script', 'serif', 'geo', 'cond', 'slab'], club: ['heavy', 'futoblique', 'cond'], lounge: ['script', 'serif'], cafe: ['serif', 'geo', 'hand', 'slab'], salon: ['light', 'serif', 'geo'], clinic: ['medium', 'round'], office: ['medium', 'sans', 'light'], restaurant: ['slab', 'hand', 'serifbold'], food: ['round', 'heavy', 'slab'] };
export function signFace(v) {
  if (v.face) return v.face;
  const l = FACES[v.kind] || ['sans', 'heavy', 'geobold', 'cond', 'slab', 'serif'];
  return l[(v.seed >> 7) % l.length];
}

// ---------------------------------------------------------------- the street hall
export function coreFill(ib) {
  const v = ib.v, b = v.b, C = b.core, K = hallLook(b), { r, d, W, left } = geo(ib), rng = ib.rng;
  // the doors of ground-floor rooms, or of the storey at the top of the stairs
  const S = C.type === 'stairs' ? storey(b, 1) : null, G = C.ground ? storey(b, 0) : null;
  v.ops = { l: [...(G ? G.doors.l : []), ...(S ? S.doors.l : [])], r: [...(G ? G.doors.r : []), ...(S ? S.doors.r : [])] };
  for (const w of ['l', 'r']) for (const o of v.ops[w]) if (o.y0 < r.y0 + 1) ib.take(w === 'l' ? r.x0 : r.x1 - 0.9, o.a0 - 0.2, w === 'l' ? r.x0 + 0.9 : r.x1, o.a1 + 0.2);
  ib.take(d.x0 - 0.2, r.z1 - 1.3, d.x1 + 0.2, r.z1);
  if (C.type === 'stairs') stairHall(ib, C, K);
  else {
    const n = W >= 3.35 ? 2 : 1, cw = Math.min(1.5, (W - 0.2) / n - (n > 1 ? 0.1 : 0)), z = r.z0;
    for (let i = 0; i < n; i++) {
      const cx = r.x0 + (W * (i + 0.5)) / n, h = W / n / 2;
      liftCar(ib, cx, z, cw, CAB_D, K, { stops: storeysOf(b), x0: cx - h, x1: cx + h });
    }
    ib.take(r.x0, r.z0, r.x1, r.z0 + CAB_D + CAB_WALL);
    const z0 = r.z0 + CAB_D + CAB_WALL, z1 = r.z1;
    hallLights(ib, K, z0, z1);
    // the tenant board and the mailboxes on the walls beside the door
    const wa = left ? 'r' : 'l', wb = left ? 'l' : 'r';
    const flats = useOf(b) === 'flats' || useOf(b) === 'hotel';
    const spot = (w, len, fn, dep = 0.32) => run(ib, w, z0 + 0.35, z1 - 0.35, len, dep, fn, { max: 1, low: true });
    if (!flats) { if (!spot(wa, 0.9, (x, zz, a) => directory(ib, x, zz, a, K), 0.1)) spot(wb, 0.9, (x, zz, a) => directory(ib, x, zz, a, K), 0.1); }
    if (z1 - z0 > 2.2 && W > 1.6) spot(wb, 1.3, (x, zz, a) => { P.mailboxes(ib, x, zz, a, 4, 3, 0.85); });
    if (flats && z1 - z0 > 2.6) spot(wa, 1.0, (x, zz, a) => noticeBoard(ib, x, zz, a), 0.08);
    // a plant or a bench in the wide halls, an umbrella stand by the door
    if (W > 2.6) {
      if (freeR(ib, wallRect(ib, wa, z1 - 0.5, 0.5, 0.5))) { const [x, zz] = wallAt(ib, wa, z1 - 0.5, 0.3); FN.plant(ib, x, zz, 1.0, 'leafy'); }
      if (b.type === 'hotel' || useOf(b) === 'office') run(ib, wa, z0 + 0.6, z1 - 1.4, 1.6, 0.8, (x, zz, a) => FN.sofa(ib, x, zz, a, 1.5, { col: b.type === 'hotel' ? '#6a4a3a' : '#5a6068' }), { max: 1, low: true });
    } else if (freeR(ib, wallRect(ib, wb, z1 - 0.35, 0.3, 0.3))) P.umbrellaStand(ib, ...wallAt(ib, wb, z1 - 0.35, 0.02));
    P.extinguisher(ib, ...wallAt(ib, wb, z0 + 0.22));
    P.smokeDetector(ib, (r.x0 + r.x1) / 2 + 0.45, (z0 + z1) / 2);
    P.lightSwitch(ib, ...wallAt(ib, wb, z1 - 0.12), 'main');
    P.exitSign(ib, (d.x0 + d.x1) / 2, r.z1, PI, Math.min(d.y0 - r.y0 + d.h + 0.06, r.y1 - r.y0 - 0.16));
  }
  doorPlates(ib, K);
  void rng;
}
// two storeys: a straight flight to the landing with the upper rooms' doors
function stairHall(ib, C, K) {
  const { r } = geo(ib), st = C.st, rng = ib.rng, b = ib.v.b, y1 = storeyY(b, 1), mb = ib.mb;
  ib.home();
  P.stairs(ib, r.x0, r.x1, st.z0, st.z1, r.y0, y1, { layer: L[K.floor], col: K.floorCol, nosing: '#8a8a86', under: '#d8d4cc' });
  // the landing
  ib.m(L[K.floor]).hex(K.floorCol); mb.flat(r.x0, r.z0, r.x1, st.z1, y1, 1.6);
  ib.solid(r.x0, y1 - 0.25, r.z0, r.x1, y1, st.z1);
  ib.take(r.x0, r.z0, r.x1, st.z0);
  // handrails on brackets along both walls
  for (const [x, s] of [[r.x0, 1], [r.x1, -1]]) {
    ib.m(L.METAL).hex(K.steel);
    mb.beam(x + s * 0.07, r.y0 + 0.88, st.z0, x + s * 0.07, y1 + 0.88, st.z1, 0.04, 0.04);
    for (const t of [0.08, 0.5, 0.92]) { const z = st.z0 + (st.z1 - st.z0) * t, y = r.y0 + (y1 - r.y0) * t + 0.86; mb.box(Math.min(x, x + s * 0.08), y - 0.02, z - 0.012, Math.max(x, x + s * 0.08), y + 0.01, z + 0.012, { sides: 15, bottom: true }); }
  }
  // flyers up the walls, a light at the foot, over the flight and on the landing
  for (let k = 0; k < 5; k++) {
    const t = rng.range(0.1, 0.9), z = st.z0 + (st.z1 - st.z0) * t, w = rng.chance(0.5) ? 'l' : 'r', [x, zz, a] = wallAt(ib, w, z, 0.004);
    P.wallPoster(ib, x, zz, a, (y1 - r.y0) * t + rng.range(1.45, 1.75), rng.range(0.24, 0.42), rng.pick(['poster', 'flyer', 'notice', 'flyer']));
  }
  const lamp = (z, y, i) => {
    const p = ib.at(r.x0, z, PI / 2, y);
    bx(ib, L.PAINT, '#d8d4cc', -0.14, 0, 0, 0.14, 0.09, 0.05);
    ib.tb('lamps').mat(L.WHITE, 1.8, F_ALWAYS, 0).hex(K.neon || K.light).box(-0.12, 0.012, 0.05, 0.12, 0.078, 0.075, { sides: 15, bottom: true });
    p.light(0, 0, 0.35, K.light, i, 4.5);
    p.end();
  };
  lamp(st.z0 + 0.35, r.y0 + 2.2, 0.9); lamp((st.z0 + st.z1) / 2, r.y0 + (y1 - r.y0) / 2 + 2.15, 0.9); lamp((r.z0 + st.z1) / 2, y1 + 2.15, 0.9);
  // where the landing has no room behind it: a locked door
  const S = storey(b, 1);
  if (!S) {
    const p = ib.at((r.x0 + r.x1) / 2, r.z0, 0, y1);
    bx(ib, L.DOOR_STEEL, '#6a7078', -0.4, 0, 0, 0.4, 2.0, 0.03);
    p.item(0, 1.1, 0.5, { label: 'Upper floor', text: 'Locked. A note says the tenant has moved out.', r: 0.9 });
    p.end();
  }
}

// ---------------------------------------------------------------- the lift hall of a storey
export function hallFill(ib) {
  const v = ib.v, b = v.b, K = hallLook(b), { r, W } = geo(ib), rng = ib.rng, C = v.cab, use = v.use;
  if (v.corr) ib.take(v.doors[0].x0 - 0.2, r.z1 - 1.1, v.doors[0].x1 + 0.2, r.z1);
  liftCar(ib, C.cx, C.z, C.cw, C.d, K, { stops: storeysOf(b), noDoor: !v.corr });
  for (const w of ['l', 'r']) for (const o of v.ops[w]) ib.take(w === 'l' ? r.x0 : r.x1 - 0.9, o.a0 - 0.1, w === 'l' ? r.x0 + 0.9 : r.x1, o.a1 + 0.1);
  for (const o of v.ops.f || []) ib.take(o.a0 - 0.1, r.z1 - 0.9, o.a1 + 0.1, r.z1);
  const z0 = C.z + C.d + CAB_WALL, z1 = r.z1;
  hallLights(ib, K, z0, z1);
  // the storey's number large on the wall by the lift
  const big = (w) => {
    const len = 0.62;
    return run(ib, w, z0 + 0.1, z1 - 0.1, len, 0.05, (x, z, a) => { const p = ib.at(x, z, a); text(ib, floorName(v.k) + 'F', 0, 1.42, 0.004, { face: 'sans', size: 0.34, col: K.neon || K.num || '#4a4c50', glow: K.neon ? 1.6 : 0, maxW: 0.6 }); p.take(-0.32, 0, 0.32, 0.04); p.end(); }, { max: 1 });
  };
  // (clear of the plates beside the doors)
  for (const w of ['l', 'r']) for (const o of v.ops[w]) ib.take(...wallRect(ib, w, plateAt(r, w, o), 0.3, 0.06));
  if (!v.corr) big('l') || big('r');
  // a window at the street end keeps the wall; beside it a plant, a vending machine, a bench
  if (z1 - z0 > 3 && W > 1.85) {
    if (use === 'hotel') run(ib, rng.chance(0.5) ? 'l' : 'r', z0 + 0.4, z1 - 0.2, 0.85, 0.75, (x, z, a) => P.vendingIn(ib, x, z, a), { max: 1 });
    else if (use === 'office' || use === 'flats') run(ib, rng.chance(0.5) ? 'l' : 'r', z0 + 0.4, z1 - 0.15, 0.5, 0.5, (x, z, a) => { const q = pt(x, z, a, 0, 0.26); FN.plant(ib, q[0], q[1], 0.95, 'leafy'); }, { max: 1, low: true });
  }
  if (use === 'mixed') for (let k = 0; k < 3; k++) {
    const w = rng.chance(0.5) ? 'l' : 'r', t = rng.range(z0 + 0.4, z1 - 0.4);
    if (!freeR(ib, wallRect(ib, w, t, 0.5, 0.05))) continue;
    P.wallPoster(ib, ...wallAt(ib, w, t, 0.004), rng.range(1.4, 1.7), rng.range(0.26, 0.42), rng.pick(['poster', 'flyer', 'notice']));
  }
  P.smokeDetector(ib, (r.x0 + r.x1) / 2 + 0.45, (z0 + z1) / 2);
  const ex = freeR(ib, wallRect(ib, 'l', z1 - 0.25, 0.25, 0.25)) ? 'l' : 'r';
  if (freeR(ib, wallRect(ib, ex, z1 - 0.25, 0.25, 0.25))) P.extinguisher(ib, ...wallAt(ib, ex, z1 - 0.25));
  doorPlates(ib, K);
}
void FRONT_T;
