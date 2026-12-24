// Homes: houses, flats, corridor units and hotel rooms (kinds 'home', 'apartment' and
// 'hotelroom'). flat.js draws the floor plan; here every room gets its finish and its
// furniture. Each mode (themes.js HOMES) is a household: its palette, its things, its mess.
// Furniture finds its place by the walls, the windows and the doors of its room (spot(),
// lounge(), middle()): beds in corners, screens across from sofas, nothing tall before a
// window, nothing in front of a door.
import { L } from '../../gfx/textures.js';
import { F_ALWAYS, F_GLASS } from '../../gfx/builder.js';
import * as P from './parts.js';
import * as Q from './parts2.js';
import * as W from './wares.js';
import { around, solidPieces, wallOps } from './build.js';
import { glow, style } from './layouts.js';
import { planFlat, raiseWalls, spot, middle, lounge, onWall, isFree, isClear, offDoors, tall, rectAt, passes } from './flat.js';

const PI = Math.PI, FAB = L.I_FABRIC;

// per household: floor, walls, trim and doors, woods and cloths, what it lives with
const HM = {
  // the player's own flat (world/home.js)
  mine: { floor: 'I_WOODFLOOR', fcol: '#cdb08c', wall: '#ece8df', accent: '#4a5a58', trim: '#3a332e', door: '#d8cdb8', wood: '#8a6848', cloth: ['#5c6858', '#6a5a4e'], pop: ['#c8745a', '#d8a860'], curtain: ['#4a5260', '#6a6256'], beds: 1, bed: 'low', bedCol: '#66745c', dine: 2, posters: 4, art: 1, plants: 2, lamp: 'paper', mine: true },
  family: { floor: 'I_WOODFLOOR', fcol: '#dcc4a0', wall: '#f2eee4', accent: '#dfe6e0', wood: '#b8895a', cloth: ['#8a7f70', '#5f7484', '#a9977c'], pop: ['#e0a548', '#5a9ab0', '#c86a4a'], curtain: ['#c9d3d8', '#e2d6bc', '#cfd8c4'], beds: 3, bed: 'double', dine: 4, tatami: 0.5 },
  oldhouse: { floor: 'I_WOODFLOOR', fcol: '#9a7048', wall: '#dccfb2', trim: '#4a3424', door: '#efe6d0', fusuma: true, shoji: true, wood: '#5a3a22', cloth: ['#7a3a34', '#3a5068', '#6a5a3a'], pop: ['#8a3a3a', '#c89a4a'], beds: 3, bed: 'futon', living: 'kotatsu', tatami: 1, japanese: true, amb: 0.85, lamp: 'andon', light: '#ffe6c0' },
  elderly: { floor: 'I_WOODFLOOR', fcol: '#b08a5c', wall: '#e4dac4', trim: '#5a4230', door: '#efe6d0', fusuma: true, shoji: true, wood: '#6a4a2e', cloth: ['#8a6a5a', '#6a7a6a'], pop: ['#b85a4a', '#d8b050'], beds: 2, bed: 'futon', living: 'kotatsu', tatami: 1, japanese: true, altar: true, amb: 0.9, lamp: 'paper', light: '#fff0d4' },
  sharehouse: { floor: 'I_WOODFLOOR', fcol: '#c9ad84', wall: '#efece4', accent: '#c8d8d0', wood: '#a87a4a', cloth: ['#5a6a5a', '#8a5a4a'], pop: ['#e8a040', '#3a8a8a', '#c84a5a'], curtain: ['#8a9a7a', '#c4ccd0'], beds: 3, bed: 'bunk', dine: 6, busy: true },
  student: { floor: 'I_VINYL', fcol: '#d0bc98', wall: '#f0ede6', wood: '#c8a878', cloth: ['#3a5a7a', '#6a6a6e'], pop: ['#e86a4a', '#f0c040', '#3a8ac8'], curtain: ['#4a6488', '#9a9a94'], beds: 0, bed: 'single', posters: 4, busy: true },
  studio: { floor: 'I_WOODFLOOR', fcol: '#dac6a6', wall: '#f4f1ea', accent: '#d8d0c4', wood: '#c09a6a', cloth: ['#a89a88', '#7a8a8e', '#b8a894'], pop: ['#c8784a', '#6a8a6a', '#d8b0a0'], curtain: ['#dcdcd4', '#c8d0c8', '#e4d8c8'], beds: 1, bed: 'single', posters: 2 },
  y2k: { floor: 'I_LOOP', fcol: '#e8b8d8', wall: '#ecd4f2', accent: '#b8e4f4', wood: '#f4f0f8', cloth: ['#ff8ac8', '#a88af0'], pop: ['#ff5ab0', '#7af0f0', '#c8ff6a'], curtain: ['#c8a8f8', '#ffb8dc'], beds: 1, bed: 'iron', bedCol: '#ff9ad0', posters: 5, y2k: true, light: '#ffe0f6', glow: '#ff6ad0' },
  rundown: { floor: 'I_VINYL', fcol: '#948a76', wall: '#c9c0a6', wood: '#7a6448', cloth: ['#5a5a4a', '#6a4a3a'], pop: ['#8a3a2a'], curtain: ['#7a7a66'], beds: 1, bed: 'mattress', posters: 1, mess: true, amb: 0.68, lamp: 'bulb', light: '#ffdc9a', dim: true },
  condo: { floor: 'I_WOODFLOOR', fcol: '#cdb491', wall: '#f7f6f2', accent: '#8f8a80', trim: '#e4e0d8', wood: '#5f4b3c', cloth: ['#cfc8bc', '#77787a'], pop: ['#a8794a', '#3a4a4a'], curtain: ['#e2ded4'], beds: 2, bed: 'double', dine: 4, island: true, art: 3, lamp: 'pendant', amb: 1.05 },
  penthouse: { floor: 'I_MARBLE', fcol: '#f2eee6', wall: '#f5f3ee', accent: '#4a4642', trim: '#2a2826', wood: '#3e3029', cloth: ['#efe8da', '#8a7d6c'], pop: ['#c8a050', '#2a3a3a'], curtain: ['#ece6da'], beds: 2, bed: 'hotel', dine: 6, island: true, art: 4, lux: true, lamp: 'globe', amb: 1.05 },
  rooftop: { floor: 'I_WOODFLOOR', fcol: '#c39a68', wall: '#f2efe6', accent: '#c8d4b8', wood: '#b08050', cloth: ['#c88a5a', '#7a8a5a'], pop: ['#e0a040', '#5a8a5a'], curtain: ['#efe8d4'], beds: 1, bed: 'low', plants: 7, string: true, lamp: 'paper' },
  suite: { floor: 'I_LOOP', fcol: '#9a8a74', wall: '#ebe3d4', accent: '#6a5a4c', trim: '#4a3a2e', wood: '#4e3a2c', cloth: ['#a8937a', '#5a6a78'], pop: ['#c8a050'], curtain: ['#c4b498', '#8a96a2'], beds: 1, bed: 'hotel', art: 2, hotel: true, lamp: 'globe', amb: 0.95 },
  artist: { floor: 'I_CONCRETE', fcol: '#bcb7ae', wall: '#f5f3ee', wood: '#a8845a', cloth: ['#8a8478', '#b86a4a'], pop: ['#d84a3a', '#2a6aa8', '#f0c030'], curtain: ['#eae6dc'], beds: 1, bed: 'low', artist: true, art: 4, plants: 2, lamp: 'pendant', amb: 1.08 },
  gamer: { floor: 'I_LOOP', fcol: '#55556a', wall: '#4a4a5c', accent: '#2c2c3a', trim: '#22222c', wood: '#26262e', cloth: ['#33333f', '#5a2a3a'], pop: ['#8a4aff', '#29d8ff', '#ff3a6a'], blind: 0.8, beds: 1, bed: 'low', bedCol: '#2e2e40', posters: 4, gamer: true, amb: 0.7, light: '#d4c8ff', glow: '#8a4aff' },
  loft: { floor: 'I_CONCRETE', fcol: '#aba69d', wall: '#dcd7ce', wallL: 'CONCRETE', accent: '#8a4a38', trim: '#2a2a2a', wood: '#7a5636', cloth: ['#6a4430', '#4a4e50'], pop: ['#c8762e', '#3a4a4a'], curtain: ['#6a6a66'], beds: 1, bed: 'low', dine: 4, island: true, art: 3, loft: true, plants: 3, lamp: 'pendant' },
};
function mode(ib) { const t = ib.T || {}; return HM[t.mode] ? t.mode : 'studio'; }
const pick = (ib, a) => ib.rng.pick(a);

export function homeStyle(ib) {
  const M = HM[mode(ib)];
  // (the floors are laid room by room)
  return style(ib,
    { floor: null, wall: L[M.wallL || 'I_PLASTER'], wallCol: M.wall, ceil: L.I_PLASTER, ceilCol: M.dim ? '#dcd4c4' : '#f6f4ee', skirt: M.trim || (M.hotel ? '#4a3a2e' : '#e6e0d4') },
    null,
    { steel: '#5a6068', swing: 'wood', wood: '#8a6a4a' }, M.amb ?? 0.98, 'wood');
}

// ---------------------------------------------------------------- finishes
function lay(ib, R, layer, col, y, tile, e = 0.04) { ib.home(); ib.m(layer).hex(col); ib.mb.flat(R.x0 - e, R.z0 - e, R.x1 + e, R.z1 + e, y, tile); }
// another finish on the walls of a room (tiles, a feature wall), a few mm proud of them; drawn
// once it is known which windows stay
function clad(ib, R, w, layer, col, o = {}) { (ib.clads || (ib.clads = [])).push({ R, w, layer, col, o }); }
export function homeAfter(ib) {
  const r = ib.r0 || ib.r, mb = ib.mb, soft = mb.soft; mb.soft = 0;
  ib.home();
  for (const { R, w, layer, col, o } of ib.clads || []) {
    const e = 0.01, y0 = o.y0 ?? ib.fy, y1 = Math.min(o.y1 ?? 1e9, r.y1 - 0.002), t = o.tile || 3;
    const outer = { b: Math.abs(R.z0 - r.z0) < 0.02, f: Math.abs(R.z1 - r.z1) < 0.02, l: Math.abs(R.x0 - r.x0) < 0.02, r: Math.abs(R.x1 - r.x1) < 0.02 }[w];
    const [a0, a1] = R.span(w), ops = outer ? wallOps(ib, w).slice() : [];
    if (outer && w === 'f') for (const d of ib.v.doors) ops.push({ x0: d.x0 - 0.05, x1: d.x1 + 0.05, y0: d.y0 - 1, y1: d.y0 + d.h + 0.05 });
    for (const d of R.doors) if (d.w === w) ops.push({ x0: d.a0 - 0.045, x1: d.a1 + 0.045, y0: -1, y1: ib.fy + 2.05 > r.y1 - 0.1 ? r.y1 : ib.fy + (d.op.wide ? 9 : 2.05) });
    ib.m(layer).hex(col);
    for (const p of solidPieces({ x0: a0, x1: a1, y0, y1 }, ops)) {
      if (w === 'b') mb.wallT(p.x0, R.z0 + e, p.x1, R.z0 + e, p.y0, p.y1, t, t, p.x0); else if (w === 'f') mb.wallT(p.x1, R.z1 - e, p.x0, R.z1 - e, p.y0, p.y1, t, t, -p.x1);
      else if (w === 'l') mb.wallT(R.x0 + e, p.x1, R.x0 + e, p.x0, p.y0, p.y1, t, t, -p.x1); else mb.wallT(R.x1 - e, p.x0, R.x1 - e, p.x1, p.y0, p.y1, t, t, p.x0);
    }
    if (o.rail) { ib.m(L.WOOD).hex(o.rail); for (const p of solidPieces({ x0: a0, x1: a1, y0: y1, y1: y1 + 0.03 }, ops)) { const q = w === 'b' ? [p.x0, R.z0, p.x1, R.z0 + 0.02] : w === 'f' ? [p.x0, R.z1 - 0.02, p.x1, R.z1] : w === 'l' ? [R.x0, p.x0, R.x0 + 0.02, p.x1] : [R.x1 - 0.02, p.x0, R.x1, p.x1]; mb.box(q[0], p.y0, q[1], q[2], p.y1, q[3], { sides: 15 }); } }
  }
  mb.soft = soft;
}

// a room's ceiling lamp
function lamp(ib, x, z, col, i, kind, o = {}) {
  const r = ib.r, H = r.y1 - r.y0;
  if (kind === 'disc' || H < 2.2) {
    const cl = ib.at(x, z, 0, r.y1), s = o.s ?? 1;
    ib.m(L.PAINT).hex('#f4f2ec'); ib.mb.lathe(0, -0.03, 0, [[0.29 * s, 0], [0.3 * s, 0.015], [0.24 * s, 0.03]], 24, { caps: 0 });
    ib.tb('lamps').mat(L.WHITE, 1.7, F_ALWAYS, 0).hex(col).lathe(0, -0.085, 0, [[0, 0], [0.2 * s, 0.008], [0.265 * s, 0.035], [0.28 * s, 0.06]], 24, { caps: 0 });
    cl.light(0, -0.4, 0, col, i, 6); cl.end();
  } else P.pendant(ib, x, z, Math.min(H - 0.75, o.y ?? 1.78), { shade: kind === 'pendant' ? 'dome' : kind, light: col, i, range: 6, col: o.col, glow: col });
}
// curtains, blinds or paper screens for the windows of a room
function dressWindows(ib, R, M, o = {}) {
  const c = M.curtain && pick(ib, M.curtain);
  for (const w of ['b', 'l', 'r', 'f']) for (const q of R.wins[w]) q.look = o.wet ? { frost: true } : M.shoji ? { shoji: true, frame: '#6a4a30', open: ib.rng.range(0.3, 0.6) } : M.blind ? { blind: ib.rng.range(0.4, M.blind), blindCol: '#3a3a44', sash: '#2a2a30' } : { curtain: o.curtain || c, drawn: ib.rng.range(0.13, 0.22), rail: M.trim === '#2a2826' ? '#2a2826' : '#c8c0b0', sash: M.lux || M.loft ? '#2a2a2c' : '#6a6c70' };
}
// a picture on a free stretch of wall over the furniture, at eye height
function picture(ib, R, o = {}) {
  const uw = o.w ?? 0.5, s = spot(ib, R, uw + 0.1, 0.06, { above: 1.05, want: o.want || 'centre', walls: o.walls || shuffle(ib, ['l', 'r', 'b', 'f']), wp: 0.4 });
  if (!s) return null;
  for (const d of R.doors) if (d.w === s.w && s.t + uw / 2 + 0.1 > d.a0 && s.t - uw / 2 - 0.1 < d.a1 + (d.op.leaf ? 0 : 0)) return null;
  for (const d of R.doors) if (d.w === s.w && d.op.leaf && s.t + uw / 2 > d.op.leaf.a0 && s.t - uw / 2 < d.op.leaf.a1) return null;
  if (R.kind !== 'landing') for (const d of ib.v.doors) if (s.w === 'f' && Math.abs(R.z1 - ib.r.z1) < 0.02 && s.t + uw / 2 + 0.1 > d.x0 && s.t - uw / 2 - 0.1 < d.x1) return null;
  high(ib, R, s, uw, 0.08, 1.05, 2.1);
  const y = o.y ?? 1.52;
  if (o.canvas) canvas(ib, s.x, s.z, s.a, y, uw, o.h ?? uw * ib.rng.range(0.7, 1.25), o);
  else P.wallPoster(ib, s.x, s.z, s.a, y, uw, o.kind || 'poster', { frame: o.frame });
  return s;
}
// something hung on the wall at s, uw wide, from y0 to y1 over the floor
function high(ib, R, s, uw, d = 0.08, y0 = 0.9, y1 = 9) { tall(ib, rectAt(R, s.w, s.t - uw / 2, s.t + uw / 2, 0, d), y0, y1); }
const shuffle = (ib, a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ib.rng.int(0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// a painting: a stretched canvas in a thin frame, a few soft shapes
function canvas(ib, x, z, a, y, w, h, o = {}) {
  y = Math.max(y, 1.12 + h / 2);   // (over the head of a bed)
  const p = ib.at(x, z, a), mb = ib.mb, r = ib.rng, pal = o.pal || [['#e8ddc8', '#c8764a', '#3a4a4a', '#d8b060'], ['#eef0ea', '#7a9a8a', '#c8b48a', '#2f3f3a'], ['#f4eee2', '#1f2a3a', '#c83f2f', '#d8c8a0'], ['#dfe6ea', '#4a6a8a', '#e8b89a', '#8a5a5a']][r.int(0, 3)];
  ib.m(L.WOOD).hex(o.frame || r.pick(['#2a2622', '#b8945f', '#e8e4da'])); mb.softBox(-w / 2 - 0.02, y - h / 2 - 0.02, 0.001, w / 2 + 0.02, y + h / 2 + 0.02, 0.028, 0.004, 63, 1, 1);
  ib.m(L.PAINT).hex(pal[0]); P.faceZ(mb, -w / 2, y - h / 2, w / 2, y + h / 2, 0.03, 0, 0, 1, 1);
  const n = r.int(2, 4);
  for (let k = 0; k < n; k++) {
    ib.m(L.PAINT).hex(pal[1 + (k % 3)]); const cx = r.range(-w * 0.22, w * 0.22), cy = y + r.range(-h * 0.22, h * 0.22);
    if (r.chance(0.55)) { const q = Math.min(w, h) * r.range(0.12, 0.24); P.discZ(mb, cx, cy, 0.0305 + k * 0.0006, q, 22); }
    else { const u = w * r.range(0.12, 0.24), v = h * r.range(0.08, 0.22); P.faceZ(mb, cx - u, cy - v, cx + u, cy + v, 0.0305 + k * 0.0006, 0, 0, 1, 1); }
  }
  p.end();
}

// ---------------------------------------------------------------- the fill
// (a generator: a big home is furnished over a few frames, see compose.js)
export function* homeFill(ib) {
  const v = ib.v, r0 = ib.r, rng = ib.rng, m = mode(ib), M = HM[m], t = ib.T || {}, up = !!v.house2;
  ib.r0 = r0;
  const d = v.doors[0], st = v.st || null;
  const fy = up ? r0.y0 : r0.y0 + (M.loft || M.artist || M.hotel || M.lux ? 0 : 0.11);
  ib.fy = fy;
  const plan = planFlat({ x0: r0.x0, x1: r0.x1, z0: r0.z0, z1: r0.z1, door: d || null, stair: st, up, beds: M.beds, tatami: rng.chance(M.tatami || 0), bath: !(M.mess && rng.chance(0.4)), kitchen: !M.hotel });
  const K = { wall: L.I_PLASTER, wallCol: M.wall, trim: M.trim || '#d9cdb8', door: M.door || (M.trim ? M.trim : pick(ib, ['#e9dfcd', '#d8bf98', '#f1efe9'])), fusuma: M.fusuma, skirt: M.trim || '#e6e0d4' };
  for (const w of plan.walls) for (const o of w.ops) if (o.kind === 'swing') o.kind = 'slide';   // (sliding doors never swing into anything)
  ib.after = homeAfter; ib.lowOk = true; ib.planned = plan;
  ib.r = { ...r0, y0: fy };
  raiseWalls(ib, plan, { ...r0, y0: r0.y0 }, fy, K);
  // ---------------------------------------------------------------- the raised floor and its step
  const gen = plan.gen, raised = fy > r0.y0 + 0.01, Fl = L[M.floor], Ft = M.floor === 'I_TATAMI' ? 1.8 : 2;
  ib.home();
  if (gen) {
    ib.m(M.hotel || M.lux ? L.I_MARBLE : L.TILE_SMALL).hex(M.lux ? '#d8d0c4' : M.hotel ? '#c8bcaa' : pick(ib, ['#a8a298', '#8a8478', '#b8a894'])); ib.mb.flat(gen.x0 - 0.04, gen.z0, gen.x1 + 0.04, gen.z1, r0.y0 + (raised ? 0 : 0.003), 1);
    if (raised) {
      ib.m(L.WOOD).hex(M.japanese ? '#5a3a22' : M.wood); if (!plan.side) ib.mb.softBox(gen.x0 - 0.04, r0.y0, gen.z0 - 0.07, gen.x1 + 0.04, fy + 0.004, gen.z0, 0.008, 21, 1, 1);
      // (the floor as a solid, less the genkan)
      ib.solid(r0.x0, r0.y0 - 0.02, r0.z0, r0.x1, fy, gen.z0);
      if (gen.x0 - r0.x0 > 0.05) ib.solid(r0.x0, r0.y0 - 0.02, gen.z0, gen.x0 - 0.04, fy, r0.z1);
      if (r0.x1 - gen.x1 > 0.05) ib.solid(gen.x1 + 0.04, r0.y0 - 0.02, gen.z0, r0.x1, fy, r0.z1);
      // an open genkan (no hall): the step runs round it
      if (plan.open || plan.side) { ib.m(L.WOOD).hex(M.wood); for (const [x, s] of [[gen.x0, 1], [gen.x1, -1]]) if (x > r0.x0 + 0.05 && x < r0.x1 - 0.05) { if (s > 0) ib.mb.box(x - 0.045, r0.y0, gen.z0, x, fy + 0.002, r0.z1, { sides: 2 }); else ib.mb.box(x, r0.y0, gen.z0, x + 0.045, fy + 0.002, r0.z1, { sides: 8 }); } }
    }
    ib.take(d.x0 - 0.1, gen.z0 - 0.1, d.x1 + 0.1, r0.z1);
  }
  const all = up ? around(r0, { x0: st.x0, x1: st.x1, z0: st.ze, z1: st.zs }) : null;
  if (up) { ib.home(); ib.m(Fl).hex(M.fcol); for (const q of all) ib.mb.flat(q.x0, q.z0, q.x1, q.z1, fy, Ft); }
  if (st) (up ? stairWell : stairFlight)(ib, st, plan, M, r0, fy);
  // ---------------------------------------------------------------- room by room
  const wet = { floor: L.TILE_SMALL, col: pick(ib, ['#d8dcd8', '#c4ccd0', '#dcd4c8']) };
  const ctx = { M, m, t, plan, fy, up, wood: M.wood, cloth: pick(ib, M.cloth), pop: pick(ib, M.pop) };
  let slept = 0, done = 0;
  if (M.mine) myWardrobe(ib, plan, ctx);
  for (const R of plan.rooms) {
    if (R.kind === 'void') { ib.home(); continue; }
    if (done > 9) { ib.home(); yield; done = 0; }
    done += R.area;
    const small = /unitbath|bath|wash|toilet/.test(R.kind), tat = R.kind === 'tatami' || (M.japanese && (R.kind === 'bed' || R.kind === 'one'));
    if (R.kind !== 'genkan' && !(up && !small && !tat)) {
      if (plan.open && R === plan.main) { lay(ib, R, tat ? L.I_TATAMI : Fl, tat ? '#f4f0dc' : M.fcol, fy, tat ? 1.8 : Ft, 0); ib.m(tat ? L.I_TATAMI : Fl).hex(tat ? '#f4f0dc' : M.fcol); for (const [a, b] of [[r0.x0, gen.x0], [gen.x1, r0.x1]]) if (b - a > 0.02) ib.mb.flat(a, gen.z0, b, r0.z1, fy, Ft); }
      else lay(ib, R, small ? wet.floor : tat ? L.I_TATAMI : Fl, small ? wet.col : tat ? '#f4f0dc' : M.fcol, fy + (up ? 0.003 : 0), small ? 1 : tat ? 1.8 : Ft);
    }
    if (up && R.kind === 'landing') { /* laid above */ }
    dressWindows(ib, R, M, { wet: small });
    ib.cur = null;
    if (R.kind === 'genkan') genkan(ib, R, ctx, d, r0);
    else if (R.kind === 'hall') hall(ib, R, ctx);
    else if (R.kind === 'landing') landing(ib, R, ctx, st);
    else if (R.kind === 'unitbath') unitBath(ib, R, ctx);
    else if (R.kind === 'bath') bath(ib, R, ctx);
    else if (R.kind === 'wash') wash(ib, R, ctx);
    else if (R.kind === 'toilet') { tiles(ib, R); const s = spot(ib, R, 0.52, 0.95, { h: 0.85, clear: 0.2, want: 'centre', walls: R.w > R.d ? ['l', 'r', 'f', 'b'] : ['f', 'b', 'l', 'r'], ok: (w) => !R.doors.some((q) => q.w === w) }); if (s) P.toilet(ib, s.x, s.z, s.a); lamp(ib, R.cx, R.cz, '#fff0dc', 0.6, 'disc', { s: 0.6 }); }
    else if (R.kind === 'store') store(ib, R, ctx);
    else if (R.kind === 'ldk') living(ib, R, ctx);
    else if (R.kind === 'one') oneRoom(ib, R, ctx);
    else if (R.kind === 'tatami') tatamiRoom(ib, R, ctx);
    else if (R.kind === 'bed' && R === ctx.dressing) dressing(ib, R, ctx);
    else if (R.kind === 'bed') bedroom(ib, R, ctx, slept++);
  }
  ib.home();
  // the light switch by the door
  if (d) {
    const G = gen || r0, rt = G.x1 - d.x1, lt = d.x0 - G.x0;
    // (on the wall beside the door, not on a window next to it)
    const pane = (x) => (ib.v.wins || []).some((q) => q.w === 'f' && !q.wall && x > q.a0 - 0.1 && x < q.a1 + 0.1 && q.y0 < r0.y0 + 1.4 && q.y1 > r0.y0 + 1.1);
    if (rt > 0.3 && !pane(d.x1 + 0.2)) P.lightSwitch(ib, d.x1 + 0.2, r0.z1, PI, 'main');
    else if (lt > 0.3 && !pane(d.x0 - 0.2)) P.lightSwitch(ib, d.x0 - 0.2, r0.z1, PI, 'main');
    else { const s = gen && gen.wins.r.length && !gen.wins.l.length ? -1 : 1; P.lightSwitch(ib, s > 0 ? G.x1 : G.x0, r0.z1 - 0.24, s > 0 ? -PI / 2 : PI / 2, 'main'); }
  }
  if (t.say && plan.main && !up) { const R = plan.main, q = middle(ib, R, 0.1, 0.1, { pad: 0.2, wall: 0.3 }) || { x: R.cx, z: R.cz }; ib.item(q.x, fy + 1.2, q.z, { label: 'Look around', text: t.say, r: 1.1 }); }
  ib.r = r0;
}

// ---------------------------------------------------------------- the stairs of a house
function stairFlight(ib, st, plan, M, r0, fy) {
  const y1 = st.top, n = st.n, run = (st.zs - st.ze) / n, rise = (y1 - fy) / n, mb = ib.mb, wood = M.japanese ? '#7a5434' : M.wood, open = st.left ? st.x1 : st.x0, s = st.left ? 1 : -1;
  ib.home(); const soft = mb.soft; mb.soft = 0;
  for (let i = 0; i < n; i++) {
    const za = st.zs - run * i, y = fy + rise * (i + 1);
    ib.m(L.WOOD).hex(P.shade(wood, 1.04)); mb.softBox(st.x0, y - 0.035, za - run - 0.004, st.x1 + (st.left ? 0.02 : 0), y, za + 0.025, 0.006, 63, 1, 1);
    ib.m(L.I_PLASTER).hex(M.wall); mb.box(st.x0, y - rise, za - run, st.x1, y - 0.035, za, { sides: 4, top: false });
  }
  // closed underneath (a cupboard), with its stringer
  ib.m(L.I_PLASTER).hex(M.wall);
  for (let i = 0; i < n; i++) { const za = st.zs - run * i; mb.box(st.x0, fy, za - run, st.x1, fy + rise * (i + 1) - 0.03, za, { sides: s > 0 ? 2 : 8, top: false }); }
  mb.box(st.x0, fy, st.ze - 0.001, st.x1, r0.y1, st.ze + 0.01, { sides: 1, top: false });
  ib.m(L.WOOD).hex(P.shade(wood, 0.9)); const X = open + s * 0.012;
  mb.softBox(Math.min(X, X + s * 0.02), fy, st.ze + 0.35, Math.max(X, X + s * 0.02), fy + 1.5, st.ze + 1.05, 0.004, 63, 1, 1); ib.m(L.METAL).hex('#b8b4a8'); mb.rod(X + s * 0.04, fy + 0.8, st.ze + 0.98, X + s * 0.04, fy + 0.92, st.ze + 0.98, 0.008, 0.008, 6);
  // the banister on the open side: posts and a round rail, up into the well
  const at = (i) => [open - s * 0.05, fy + rise * i, st.zs - run * i];
  ib.m(L.WOOD).hex(P.shade(wood, 0.8));
  const a = at(1), b = at(n - 1), hr = 0.82; mb.softBox(a[0] - 0.035, fy, a[2] + 0.02, a[0] + 0.035, a[1] + hr + 0.08, a[2] + 0.09, 0.008, 63, 1, 1);
  mb.rod(a[0], a[1] + hr, a[2] + 0.05, b[0], b[1] + hr, b[2], 0.021, 0.021, 10);
  ib.m(M.lux || M.loft ? L.METAL : L.WOOD).hex(M.lux || M.loft ? '#2a2a2a' : P.shade(wood, 1.05));
  for (let i = 1.5; i < n - 0.4; i++) { const q = at(i); mb.rod(q[0], fy + rise * Math.ceil(i), q[2], q[0], q[1] + hr - 0.01, q[2], 0.0095, 0.0095, 6, false); }
  mb.soft = soft;
  ib.ramp(st.x0, st.ze, st.x1, st.zs, fy, y1, '-z', 0.3);
  // nobody walks in under the flight or falls off its side
  ib.solid(open - (s > 0 ? 0.03 : 0), fy + 0.0, st.ze, open + (s > 0 ? 0 : 0.03), r0.y1, st.zs - run * 3.5);
  ib.solid(st.x0, fy, st.ze, st.x1, fy + rise * (n - 3), st.ze + run * 1.2);
  ib.take(st.x0, st.ze, st.x1, st.zs); if (st.left) ib.take(st.x1, st.zs - 0.75, st.x1 + 0.35, st.zs); else ib.take(st.x0 - 0.35, st.zs - 0.75, st.x0, st.zs);
  for (const R of plan.rooms) if (R.kind === 'ldk') R.clears.push([st.x0, st.zs - 0.1, st.x1, st.zs + 0.7]);
  (ib.high || (ib.high = [])).push([st.x0 - 0.05, st.ze - 0.05, st.x1 + 0.05, st.zs + 0.05]);
  ib.ceilHole = { x0: st.x0, x1: st.x1, z0: st.ze, z1: st.zs };
  // the edge of the slab round the well, seen from below
  ib.m(L.I_PLASTER).hex('#f4f2ec'); const H = r0.y1;
  mb.wall(st.x1, st.zs, st.x0, st.zs, H, y1, 0, 0, 1, 0.1); mb.wall(st.x0, st.ze, st.x1, st.ze, H, y1, 0, 0, 1, 0.1);
  mb.wall(st.x1, st.ze, st.x1, st.zs, H, y1, 0, 0, 1, 0.1); mb.wall(st.x0, st.zs, st.x0, st.ze, H, y1, 0, 0, 1, 0.1);
  ib.item((st.x0 + st.x1) / 2 + s * 0.6, fy + 1.0, st.ze + 0.7, { label: 'Cupboard under the stairs', text: 'A vacuum cleaner, a fan, a box marked "New Year", four umbrellas.', r: 0.9 });
}
function stairWell(ib, st, plan, M, r0, fy) {
  const mb = ib.mb, wood = M.japanese ? '#7a5434' : M.wood, s = st.left ? 1 : -1, x = st.left ? st.x1 : st.x0;
  ib.home(); ib.m(L.WOOD).hex(P.shade(wood, 0.85));
  // a railing along the open side and over the foot of the flight
  mb.softBox(x - 0.03, fy, st.ze - 0.05, x + 0.03, fy + 0.98, st.ze + 0.01, 0.008, 63, 1, 1); mb.softBox(x - 0.03, fy, st.zs - 0.03, x + 0.03, fy + 0.98, st.zs + 0.03, 0.008, 63, 1, 1);
  mb.softBox(x - 0.025, fy + 0.9, st.ze, x + 0.025, fy + 0.95, st.zs, 0.008, 63, 1, 1); mb.softBox(st.x0, fy + 0.9, st.zs - 0.025, st.x1, fy + 0.95, st.zs + 0.025, 0.008, 63, 1, 1);
  ib.m(M.lux || M.loft ? L.METAL : L.WOOD).hex(M.lux || M.loft ? '#2a2a2a' : P.shade(wood, 1.05));
  for (let z = st.ze + 0.14; z < st.zs - 0.05; z += 0.125) mb.rod(x, fy, z, x, fy + 0.9, z, 0.0095, 0.0095, 6, false);
  for (let q = st.x0 + 0.1; q < st.x1 - 0.05; q += 0.125) mb.rod(q, fy, st.zs, q, fy + 0.9, st.zs, 0.0095, 0.0095, 6, false);
  ib.solid(x - 0.03, fy - 0.2, st.ze, x + 0.03, fy + 1.0, st.zs); ib.solid(st.x0, fy - 0.2, st.zs - 0.03, st.x1, fy + 1.0, st.zs + 0.03);
  ib.take(st.x0, st.ze, st.x1, st.zs); ib.take(st.x0, st.ze - 0.9, st.x1, st.ze);
  void s; void plan; void r0;
}

// ---------------------------------------------------------------- hall and washrooms
function genkan(ib, R, C, d, r0) {
  const { M, m } = C, rng = ib.rng, y = r0.y0, keep = ib.r;
  ib.r = r0;
  const busy = m === 'sharehouse' ? 5 : m === 'family' ? 4 : m === 'rundown' ? 3 : M.hotel ? 0 : m === 'elderly' ? 2 : 1;
  const dc = (d.x0 + d.x1) / 2, sd = R.x1 - dc > dc - R.x0 ? 1 : -1, KIND = ['sneaker', 'leather', 'boot', 'heel', 'sneaker'];
  // shoes along the step, toes to the door
  const room = sd > 0 ? R.x1 - d.x1 : d.x0 - R.x0, shoe = room > 0.36 && !M.hotel ? 0.36 : 0;
  const s0 = R.x0 + 0.14 + (sd < 0 ? shoe : 0), s1 = R.x1 - 0.14 - (sd > 0 ? shoe : 0), ns = Math.min(busy, Math.floor((s1 - s0) / 0.23 + 1e-6) + 1), sm = Math.max(s0 + (ns - 1) * 0.115, Math.min(s1 - (ns - 1) * 0.115, dc));
  for (let k = 0; k < ns; k++) { const x = sm + (k - (ns - 1) / 2) * 0.23; const p = ib.at(x, R.z0 + 0.2, 0, y); P.shoes(ib, 0, 0, rng.range(-0.02, 0.05), KIND[(k + rng.int(0, 2)) % 5], rng.pick(['#2a2a2e', '#e8e4dc', '#6a4a30', '#b83a2a', '#3a4a7a', '#d8c4a0']), { s: m === 'family' && k > 1 ? 0.7 : 1 }); p.end(); }
  // a shoe cupboard against the side wall when it does not narrow the way in
  if (room > 0.36 && !M.hotel) {
    const x = sd > 0 ? R.x1 : R.x0, w = Math.min(0.85, R.d - 0.1), h = 0.92;
    P.dresser(ib, x, R.z1 - w / 2 - 0.05, sd > 0 ? -PI / 2 : PI / 2, w, h, 0.32, { doors: true, legs: 0.06, col: M.wood, label: 'Shoe cupboard', text: { family: 'School shoes, sandals, a football, four umbrellas and one lost glove.', sharehouse: 'Eleven pairs of shoes for five people. A note: "Whose are the yellow boots?"', oldhouse: 'Wooden geta, garden clogs and a shoehorn as long as your arm.', gamer: 'One pair of trainers. A stack of delivery boxes.' }[m] || 'Shoes, a shoehorn, a spare key on a hook inside the door.' });
    if (!R.wins[sd > 0 ? 'r' : 'l'].length) { const q = ib.at(x - sd * 0.16, R.z1 - w / 2 - 0.05, 0, y + h);
    ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(rng.pick(['#5a7a8a', '#e8e0d0', '#8a3a3a'])); ib.mb.lathe(0, 0, -0.18, [[0.04, 0], [0.062, 0.06], [0.05, 0.13], [0.022, 0.17], [0.03, 0.19]], 14, { caps: 0 });
    ib.m(L.FOLIAGE).hex('#5a7a3a'); for (let k = 0; k < 3; k++) ib.mb.rod(0, 0.18, -0.18, (k - 1) * 0.07, 0.42 + k * 0.03, -0.18 + (k % 2) * 0.05, 0.004, 0.002, 5, false);
    ib.m(L.METAL).hex('#c8b080'); ib.mb.lathe(0, 0, 0.16, [[0.07, 0], [0.08, 0.02], [0.07, 0.02]], 14, { caps: 1 }); q.end(); }
  } else if (room > 0.24) P.umbrellaStand(ib, sd > 0 ? R.x1 - 0.01 : R.x0 + 0.01, R.z1 - 0.26, sd > 0 ? -PI / 2 : PI / 2);
  ib.r = keep;
  const rug = ib.at(dc, R.z1 - 0.32, 0, y); ib.m(L.I_PLUSH).hex(M.hotel ? '#3a3430' : pick(ib, ['#5a5048', '#4a5a5a', '#7a4a3a'])); ib.mb.pad(-0.38, 0.001, -0.22, 0.38, 0.012, 0.22, 0.02, { k: 1 }); rug.end();
}
function hall(ib, R, C) {
  const { M } = C;
  // slippers on the step
  if (!M.hotel && !M.mess && C.plan.gen) { const p = ib.at(R.cx, R.z1 - 0.2, PI); for (const s of [-1, 1]) { ib.m(L.I_PLUSH).hex(pick(ib, ['#c8b8a4', '#5a7288', '#d8b8b4'])); ib.mb.pad(s * 0.065 - 0.045, 0.002, -0.12, s * 0.065 + 0.045, 0.02, 0.13, 0.03, { k: 1 }); ib.mb.pad(s * 0.065 - 0.045, 0.018, 0.0, s * 0.065 + 0.045, 0.055, 0.125, 0.03); } p.end(); }
  lamp(ib, R.cx, (R.z0 + (C.plan.gen ? C.plan.gen.z1 : R.z1)) / 2, '#ffe8c8', 0.75, 'disc', { s: 0.55 });
  if (R.w > 1.15 && ib.rng.chance(0.7)) picture(ib, R, { w: 0.34, frame: M.trim || '#8a6a4a', kind: 'poster', walls: ['l', 'r'] });
}
function landing(ib, R, C, st) {
  const { M } = C;
  lamp(ib, st.left ? (st.x1 + R.x1) / 2 : (R.x0 + st.x0) / 2, (R.z0 + R.z1) / 2, '#ffe8c8', 0.9, 'disc', { s: 0.7 });
  picture(ib, R, { w: 0.4, canvas: true, walls: st.left ? ['l'] : ['r'] });
  if (R.z0 < st.ze - 1.6) { const s = spot(ib, R, 0.8, 0.34, { h: 0.9, want: 'centre', clear: 0.5 }); if (s) P.openShelf(ib, s.x, s.z, s.a, 0.8, 0.85, 0.3, { kind: 'books', col: M.wood }); }
}
function tiles(ib, R, h = 1e9, col = null) { for (const w of ['b', 'l', 'r', 'f']) clad(ib, R, w, L.I_TILE_WHITE, col || '#ffffff', { tile: 0.6, y1: h }); }
function unitBath(ib, R, C) {
  // tub, basin and toilet in one moulded room
  tiles(ib, R, 1e9, pick(ib, ['#f8f6f0', '#eef2f2', '#f6efe6']));
  const tl = Math.min(1.35, Math.max(R.w, R.d) - 0.02);
  const far = (w) => !R.doors.some((q) => q.w === w);
  const s = spot(ib, R, tl, 0.72, { h: 0.6, clear: 0.4, ok: far, want: 'corner', pt: R.doors[0] ? onWall(R, R.doors[0].w === 'l' ? 'r' : R.doors[0].w === 'r' ? 'l' : R.doors[0].w === 'b' ? 'f' : 'b', R.doors[0].a0, 0) : null, ptw: 0.4 }) || spot(ib, R, 1.05, 0.66, { h: 0.6, clear: 0.35, ok: far });
  if (s) { P.bathtub(ib, s.x, s.z, s.a, s.uw, s.dd, { text: 'A short deep tub, a shower on a hook, a bottle of green bath salts.' }); shower(ib, R, s); curtainRail(ib, s, C); }
  const b = spot(ib, R, 0.52, 0.48, { h: 0.8, clear: 0.42 }); if (b) P.vanity(ib, b.x, b.z, b.a, 0.5, { col: '#f0eee8' });
  const w = spot(ib, R, 0.5, 0.68, { h: 0.85, clear: 0.35 }); if (w) P.toilet(ib, w.x, w.z, w.a);
  lamp(ib, R.cx, R.cz, '#fff4e4', 0.8, 'disc', { s: 0.6 });
}
function shower(ib, R, s) {
  // a mixer, a hose and a head on the wall at one end of the tub
  const p = ib.at(s.x, s.z, s.a), mb = ib.mb, up = s.w === 'b' || s.w === 'r' ? 1 : -1, glass = (x) => R.wins[s.w].some((q) => s.t + up * x > q.a0 - 0.12 && s.t + up * x < q.a1 + 0.12);
  let x = -s.uw / 2 + 0.24; if (glass(x) && !glass(-x)) x = -x;
  ib.m(L.METAL, 0, F_GLASS).hex('#c8ccd0');
  mb.rod(x, 0.95, 0.03, x, 1.85, 0.03, 0.009, 0.009, 8); mb.tube([[x, 0.92, 0.05], [x + 0.13, 0.62, 0.09], [x + 0.08, 1.2, 0.08], [x, 1.76, 0.07]], 0.007, 6); mb.lathe(x, 1.78, 0.11, [[0.012, 0], [0.045, 0.02], [0.05, 0.03], [0.02, 0.06]], 12);
  mb.softBox(x - 0.09, 0.86, 0, x + 0.09, 0.92, 0.06, 0.012, 63, 1, 1); p.end(); void R;
}
function curtainRail(ib, s, C) {
  const p = ib.at(s.x, s.z, s.a), mb = ib.mb, hw = s.uw / 2, z = s.dd - 0.02; ib.m(L.METAL).hex('#d0d4d6'); mb.rod(-hw, 1.92, z, hw, 1.92, z, 0.009, 0.009, 7);
  const c = pick(ib, ['#e8eef0', '#f4ecd8', C.pop]); ib.m(FAB).hex(c); let px = null, pz = null;
  for (let i = 0; i <= 14; i++) { const x = hw - 0.02 - i * 0.026, zz = z + Math.sin(i * 1.6) * 0.028; if (px !== null) { mb.wall(px, pz, x, zz, 0.3, 1.9, 0, 0, 0.05, 1.3); mb.wall(x, zz, px, pz, 0.3, 1.9, 0, 0, 0.05, 1.3); } px = x; pz = zz; } p.end();
}
function bath(ib, R, C) {
  const jp = C.M.japanese;
  tiles(ib, R, 1e9, jp ? '#e8e4d8' : pick(ib, ['#f6f4ee', '#e4ecee', '#e9e2d8']));
  const far = (w) => !R.doors.some((q) => q.w === w), tl = Math.min(1.5, Math.max(R.w, R.d) - 0.02);
  const s = spot(ib, R, tl, 0.78, { h: 0.6, clear: 0.5, ok: far, want: 'corner' }) || spot(ib, R, Math.min(1.2, tl), 0.7, { h: 0.6, clear: 0.3, ok: far });
  if (s) P.bathtub(ib, s.x, s.z, s.a, s.uw, s.dd, { wood: jp, text: { family: 'A bath full of toys, a step stool, four toothbrushes in a cup.', oldhouse: 'A deep wooden tub with a lid, a little stool and a bucket.', elderly: 'A deep tub with a hand rail, a bath chair, a pink towel folded just so.', penthouse: 'A tub with a view of nothing but tiles and very good soap.' }[C.m] });
  // the washing place: shower, stool and bucket
  const q = spot(ib, R, 0.6, 0.12, { h: 2, clear: 0.55, ok: far }); if (q) { shower(ib, R, { ...q, uw: 0.6 }); const p = ib.at(q.x, q.z, q.a); const ok = (e) => isFree(ib, R, e) && offDoors(R, e), k1 = ok(p.rect(0.12, 0.17, 0.38, 0.43)) ? 1 : -1; ib.m(jp ? L.WOOD : L.WHITE_GLOSS).hex(jp ? '#d8b888' : '#c8dce0'); if (ok(p.rect(-0.14, 0.42, 0.14, 0.62))) { ib.mb.pad(-0.14, 0, 0.42, 0.14, 0.24, 0.62, 0.03, { k: 1 }); ib.take(...p.rect(-0.14, 0.42, 0.14, 0.62)); } if (ok(p.rect(k1 * 0.25 - 0.13, 0.17, k1 * 0.25 + 0.13, 0.43))) ib.mb.lathe(k1 * 0.25, 0, 0.3, [[0.1, 0], [0.12, 0.13], [0.112, 0.13], [0.095, 0.012]], 14, { caps: 1 }); p.end(); }
  lamp(ib, R.cx, R.cz, '#fff2de', 0.8, 'disc', { s: 0.6 });
}
function wash(ib, R, C) {
  tiles(ib, R, C.fy + 1.15, pick(ib, ['#f6f4ee', '#e6ecea', '#efe6dc']));
  const vw = R.w * R.d > 2.6 ? 0.75 : 0.6, a = spot(ib, R, vw, 0.48, { h: 1.9, clear: 0.5 }) || spot(ib, R, 0.55, 0.48, { h: 0.8, clear: 0.4 }); if (a) P.vanity(ib, a.x, a.z, a.a, a.uw, { col: C.M.lux ? '#3a322c' : C.M.japanese ? '#a8845a' : '#efece4' });
  const w = spot(ib, R, 0.52, 0.72, { h: 0.85, clear: 0.42 }); if (w) P.toilet(ib, w.x, w.z, w.a);
  const q = spot(ib, R, 0.64, 0.64, { h: 1.0, clear: 0.42 }); if (q) washer(ib, q.x, q.z, q.a);
  lamp(ib, R.cx, R.cz, '#fff4e4', 0.8, 'disc', { s: 0.6 });
}
// a top-loading washing machine with a shelf of powder and towels over it
function washer(ib, x, z, a) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng; ib.m(L.PAINT, 0, F_GLASS).hex('#f1f1ee'); mb.pad(-0.29, 0.04, 0.02, 0.29, 0.9, 0.58, 0.04, { k: 2 }); ib.m(L.PAINT).hex('#c4ccd2'); mb.pad(-0.25, 0.885, 0.14, 0.25, 0.925, 0.55, 0.03, { k: 1 });
  ib.m(L.PAINT).hex('#2a3a4a'); mb.softBox(-0.25, 0.9, 0.04, 0.25, 0.945, 0.12, 0.006, 63, 1, 1); ib.m(L.METAL).hex('#c8c8c4'); for (const s of [-1, 1]) mb.rod(s * 0.31, 0, 0.05, s * 0.31, 1.75, 0.05, 0.011, 0.011, 6);
  mb.softBox(-0.32, 1.32, 0.02, 0.32, 1.345, 0.28, 0.006, 63, 1, 1); for (let k = 0; k < 3; k++) { ib.m(L.I_PLUSH).hex(rng.pick(['#e8e4dc', '#8ab0b8', '#d8a898', '#c8c088'])); mb.pad(-0.28, 1.345 + k * 0.055, 0.04, 0.02, 1.4 + k * 0.055, 0.26, 0.022); }
  ib.m(L.PAINT).hex('#3a8ac8'); mb.pad(0.08, 1.345, 0.07, 0.19, 1.56, 0.2, 0.02, { k: 1 }); p.solid(-0.31, 0, 0, 0.31, 0.95, 0.6); p.take(-0.31, 0, 0.31, 0.6); p.item(0, 1.0, 0.9, { label: 'Washing machine', text: 'Forty minutes left. Something with a zip is going round.', r: 0.9 }); p.end();
}
function store(ib, R, C) {
  lamp(ib, R.cx, R.cz, '#fff0dc', 0.7, 'disc', { s: 0.6 });
  if (R.area > 5) { study(ib, R, C); return; }
  for (let k = 0; k < 2; k++) { const s = spot(ib, R, Math.min(1.1, Math.max(R.w, R.d) - 0.3), 0.36, { h: 1.75, clear: 0.55, want: 'centre' }); if (s) P.openShelf(ib, s.x, s.z, s.a, s.uw, 1.75, 0.34, { metal: k ? null : '#b8bcc0', label: 'Storage shelves', text: 'Paper towels, a fan in its box, camping chairs, twelve tins of tuna for emergencies.' }); }
  const b = spot(ib, R, 0.6, 0.5, { h: 0.6, clear: 0.3 }); if (b) P.boxes(ib, b.x, b.z, b.a, 2);
}

// ---------------------------------------------------------------- kitchen
// a fitted kitchen w long: soft-edged fronts, a worktop with its sink and hob, a tiled
// splashback, a hood and wall cupboards
function kitchen(ib, s, w, C, o = {}) {
  const { M } = C, rng = ib.rng, p = ib.at(s.x, s.z, s.a), mb = ib.mb, hw = w / 2, d = 0.62, h = 0.86;
  const front = C.kit || (C.kit = M.y2k ? '#f8c8e4' : M.gamer ? '#2c2c34' : M.lux ? '#3a322c' : M.loft ? '#33383a' : M.mess ? '#c4b896' : M.japanese ? '#c8a878' : pick(ib, ['#f1eee6', '#c9d2c8', '#d8c8ac', '#b8c4cc', '#8a9a8a'])), top = M.lux ? '#ece8e0' : M.loft || M.gamer ? '#3a3a3c' : pick(ib, ['#d8d4cc', '#c8b08a', '#b8bcbe']);
  ib.m(L.PAINT).hex('#3a3836'); mb.box(-hw + 0.02, 0, 0.04, hw - 0.02, 0.09, d - 0.07, { sides: 15, top: false });
  ib.m(L.PAINT).hex(front); mb.box(-hw, 0.09, 0, hw, h - 0.03, d - 0.04, { sides: 15, top: false });
  const n = Math.max(2, Math.round(w / 0.55)), cw = w / n;
  for (let k = 0; k < n; k++) {
    const a = -hw + k * cw + 0.006, b = a + cw - 0.012; ib.m(L.PAINT).hex(front);
    if (k === n - 2 && w > 1.5) for (let q = 0; q < 3; q++) { const y0 = 0.1 + q * 0.243; mb.pad(a, y0, d - 0.045, b, y0 + 0.234, d - 0.02, 0.006, { k: 1 }); ib.m(L.METAL).hex('#b8b4aa'); mb.rod((a + b) / 2 - 0.08, y0 + 0.19, d - 0.004, (a + b) / 2 + 0.08, y0 + 0.19, d - 0.004, 0.006, 0.006, 6); ib.m(L.PAINT).hex(front); }
    else { mb.pad(a, 0.1, d - 0.045, b, h - 0.04, d - 0.02, 0.006, { k: 1 }); ib.m(L.METAL).hex('#b8b4aa'); const kx = k % 2 ? a + 0.05 : b - 0.05; mb.rod(kx, h - 0.24, d - 0.004, kx, h - 0.1, d - 0.004, 0.006, 0.006, 6); }
  }
  ib.m(M.lux ? L.I_MARBLE : M.loft ? L.CONCRETE : top === '#c8b08a' ? L.WOOD : L.PAINT).hex(top); mb.softBox(-hw - 0.004, h - 0.03, 0, hw + 0.004, h + 0.008, d, 0.008, 63, 1, 1);
  const sx = -hw + Math.min(0.42, w * 0.28), gx = hw - 0.36, y = h + 0.008;
  ib.m(L.METAL, 0, F_GLASS).hex('#aab0b4'); mb.softBox(sx - 0.27, y - 0.004, 0.13, sx + 0.27, y + 0.005, 0.54, 0.004, 63, 1, 1); ib.m(L.METAL).hex('#6a7074'); mb.pad(sx - 0.235, y - 0.0, 0.165, sx + 0.235, y + 0.0065, 0.505, 0.04, { k: 1 });
  ib.m(L.METAL, 0, F_GLASS).hex('#c8ccd0'); mb.tube([[sx, y, 0.08], [sx, y + 0.24, 0.08], [sx, y + 0.31, 0.13], [sx, y + 0.3, 0.24], [sx, y + 0.25, 0.27]], 0.012, 8); mb.rod(sx + 0.09, y, 0.08, sx + 0.09, y + 0.07, 0.08, 0.012, 0.01, 7);
  ib.m(L.PAINT, 0, F_GLASS).hex('#1c1c1e'); mb.pad(gx - 0.29, y - 0.002, 0.09, gx + 0.29, y + 0.012, 0.56, 0.02, { k: 1 });
  for (const [cx, cz] of [[gx - 0.14, 0.38], [gx + 0.14, 0.38]]) { ib.m(L.METAL).hex('#3a3a3c'); mb.torus(cx, y + 0.028, cz, 0.075, 0.007, 14, 5); for (let k = 0; k < 4; k++) mb.rod(cx + Math.cos(k * PI / 2) * 0.035, y + 0.026, cz + Math.sin(k * PI / 2) * 0.035, cx + Math.cos(k * PI / 2) * 0.1, y + 0.026, cz + Math.sin(k * PI / 2) * 0.1, 0.005, 0.005, 5, false); }
  // on the hob and the worktop
  const pot = rng.pick(['#c8483a', '#e8e4da', '#3a5a6a', '#c8ccd0']); ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(pot); mb.lathe(gx - 0.14, y + 0.034, 0.38, [[0.08, 0], [0.095, 0.02], [0.098, 0.1], [0.1, 0.105], [0.06, 0.13], [0.012, 0.136], [0.016, 0.155], [0, 0.16]], 18); for (const q of [-1, 1]) mb.rod(gx - 0.14 + q * 0.095, y + 0.115, 0.38, gx - 0.14 + q * 0.135, y + 0.115, 0.38, 0.008, 0.008, 6);
  if (!o.island) {
    ib.m(L.I_TILE_WHITE).hex(M.japanese ? '#d8e0d4' : M.lux ? '#d8d2c8' : pick(ib, ['#ffffff', '#e4eeec', '#f4e8d8'])); P.faceZ(mb, -hw, y, hw, y + 0.6, 0.006, 0, 0, w / 0.6, 1);
    // hood over the hob, cupboards beside it
    ib.m(M.lux || M.loft ? L.METAL : L.PAINT).hex(M.lux || M.loft ? '#4a4a4c' : '#e4e2dc'); mb.softBox(gx - 0.3, 1.5, 0, gx + 0.3, 1.58, 0.52, 0.01, 63, 1, 1); mb.softBox(gx - 0.22, 1.58, 0, gx + 0.22, Math.min(2.15, ib.r.y1 - ib.r.y0 - 0.03), 0.34, 0.01, 63, 1, 1);
    const cu1 = gx - 0.32, m = Math.max(1, Math.round((cu1 + hw) / 0.5)), mw = (cu1 + hw) / m, ty = Math.min(2.12, ib.r.y1 - ib.r.y0 - 0.04);
    if (cu1 + hw > 0.4) {
      if (M.loft || M.artist || M.plants) { for (const yy of [1.45, 1.78]) { ib.m(L.WOOD).hex(M.wood); mb.softBox(-hw, yy, 0, cu1, yy + 0.028, 0.24, 0.006, 63, 1, 1); for (let xx = -hw + 0.09; xx < cu1 - 0.06; xx += rng.range(0.1, 0.17)) crock(ib, xx, yy + 0.028, 0.12); } }
      else for (let k = 0; k < m; k++) { const a = -hw + k * mw; ib.m(L.PAINT).hex(front); mb.softBox(a + 0.002, 1.48, 0, a + mw - 0.002, ty, 0.33, 0.006, 63, 1, 1); mb.pad(a + 0.008, 1.485, 0.325, a + mw - 0.008, ty - 0.006, 0.348, 0.006, { k: 1 }); }
    }
    ib.tb('lamps').mat(L.WHITE, 1.5, F_ALWAYS, 0).hex('#fff0d8').box(gx - 0.12, 1.494, 0.2, gx + 0.12, 1.4995, 0.28, { sides: 0, bottom: true, top: false }); p.light(gx, 1.4, 0.4, '#ffeed4', 0.5, 2.4);
  }
  const free0 = sx + 0.34, free1 = gx - 0.34;
  if (free1 - free0 > 0.2) {
    const cx = (free0 + free1) / 2; ib.m(L.WOOD).hex('#c8a070'); mb.softBox(cx - Math.min(0.17, (free1 - free0) / 2), y, 0.24, cx + Math.min(0.17, (free1 - free0) / 2), y + 0.018, 0.5, 0.008, 63, 1, 1);
    ib.m(L.PAINT).hex('#c83a2a'); mb.blob(cx - 0.05, y + 0.05, 0.36, 0.034, 0.03, 0.034, 9, 6, 0, 1); ib.m(L.PAINT).hex('#6a9a4a'); mb.blob(cx + 0.05, y + 0.045, 0.33, 0.028, 0.026, 0.05, 9, 6, 0, 2);
    for (let k = 0; k < 3; k++) crock(ib, free0 + 0.05 + k * 0.1, y, 0.1);
  }
  if (rng.chance(0.7) && w > 1.7) { const q = p; ib.m(L.PAINT).hex(rng.pick(['#f4f2ec', '#2a2a2e', '#c84a3a'])); mb.pad(free1 - 0.02 - 0.24, y, 0.06, free1 - 0.02, y + 0.21, 0.24, 0.045); void q; }
  p.solid(-hw, 0, 0, hw, h, d); if (!o.island) p.solid(gx - 0.3, 1.5, 0, gx + 0.3, 2.1, 0.5); p.take(-hw, 0, hw, d);
  p.item(0, 1.0, d + 0.35, { label: 'Kitchen', text: rng.pick(M.mess ? ['A tower of cup noodle bowls. The tap has been dripping for a long time.'] : ['A pot of curry, still warm. A rice cooker says 0:12.', 'Dishes drying in a rack, a recipe stuck to the hood with a magnet.', 'Miso, soy sauce, three kinds of vinegar, a bunch of spring onions in a glass.']) }); p.emitter('fridge', hw, 0.6, 0.3); p.end();
}
function crock(ib, x, y, z) {
  const r = ib.rng, mb = ib.mb, k = r.int(0, 3), c = r.pick(['#e8e2d4', '#5a7a88', '#c8764a', '#8a9a6a', '#3a3a3e', '#d8b060']); ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(c);
  if (k === 0) mb.lathe(x, y, z, [[0.03, 0], [0.038, 0.01], [0.038, 0.09]], 12, { caps: 0 }); else if (k === 1) mb.lathe(x, y, z, [[0.025, 0], [0.036, 0.02], [0.034, 0.1], [0.014, 0.13], [0.014, 0.17]], 12);
  else if (k === 2) { mb.lathe(x, y, z, [[0.04, 0], [0.042, 0.1], [0.036, 0.11]], 12); ib.m(L.WOOD).hex('#a87a4a'); mb.lathe(x, y + 0.11, z, [[0.038, 0], [0.038, 0.016], [0.01, 0.024]], 12); } else for (let q = 0; q < 3; q++) mb.lathe(x, y + q * 0.018, z, [[0.024, 0], [0.05, 0.03], [0.047, 0.03]], 12, { caps: 0 });
}
function fridge(ib, s, C, h = 1.75) {
  const p = ib.at(s.x, s.z, s.a), mb = ib.mb, c = C.M.lux || C.M.loft ? '#8a8e92' : C.M.gamer ? '#2a2a2e' : C.M.y2k ? '#ff9ad0' : pick(ib, ['#f1f1ee', '#e4e2dc', '#4a5054', '#b8d0c8']); ib.m(L.PAINT, 0, F_GLASS).hex(c);
  mb.pad(-0.3, 0.03, 0.02, 0.3, h * 0.6, 0.62, 0.03, { k: 2 }); mb.pad(-0.3, h * 0.6 + 0.008, 0.02, 0.3, h, 0.62, 0.03, { k: 2 }); ib.m(L.METAL).hex('#a8acb0'); mb.rod(0.25, h * 0.34, 0.645, 0.25, h * 0.56, 0.645, 0.01, 0.01, 7); mb.rod(0.25, h * 0.65, 0.645, 0.25, h * 0.85, 0.645, 0.01, 0.01, 7);
  if (!C.M.lux) { P.decalZ(ib, 'flyer', -0.08, h * 0.82, 0.624, 0.13); if (ib.rng.chance(0.6)) P.decalZ(ib, 'notice', -0.02, h * 0.42, 0.624, 0.17); }
  p.solid(-0.3, 0, 0, 0.3, h, 0.62); p.take(-0.3, 0, 0.3, 0.62); p.emitter('fridge', 0, h / 2, 0.6);
  p.item(0, 1.1, 0.95, { label: 'Fridge', text: C.M.mess ? 'Half a lemon. A beer. A smell.' : ib.rng.pick(['Barley tea, eggs, tofu, a cake somebody has written their name on.', 'Leftover nikujaga under cling film. Four yoghurts. Too much mayonnaise.', 'Natto, milk, two cans of highball, a cabbage.']), r: 1.0 }); p.end();
}
function cook(ib, R, C, o = {}) {
  const pref = o.walls || ['f', 'l', 'r', 'b'], fh = C.M.beds > 1 || C.M.lux ? 1.78 : 1.35, fw = 0.66;
  // kitchen and fridge in one line, the fridge toward the corner; else wherever each fits
  for (const w of o.sizes || [2.4, 2.1, 1.8, 1.5, 1.2]) {
    const s = spot(ib, R, w + fw, 0.64, { h: 2.1, walls: pref, want: 'corner', clear: 0.75, wp: 0.6 }); if (!s) continue;
    const [a0, a1] = R.span(s.w), low = s.t - a0 < a1 - s.t ? -1 : 1, k = onWall(R, s.w, s.t - (low * fw) / 2), f = onWall(R, s.w, s.t + (low * w) / 2);
    const K = { x: k[0], z: k[1], a: k[2], w: s.w, t: s.t }; kitchen(ib, K, w, C); fridge(ib, { x: f[0], z: f[1], a: f[2] }, C, fh); return K;
  }
  for (const w of o.sizes || [1.8, 1.5, 1.2]) {
    const s = spot(ib, R, w, 0.62, { h: 2.1, walls: pref, want: 'corner', clear: 0.7, wp: 0.6 }); if (!s) continue;
    kitchen(ib, s, w, C); const f = spot(ib, R, 0.64, 0.64, { h: 1.8, pt: [s.x, s.z], ptw: 1.4, clear: 0.5, wp: 0 }); if (f) fridge(ib, f, C, fh); return s;
  }
  return null;
}

// ---------------------------------------------------------------- living
function living(ib, R, C) {
  const { M, m } = C, rng = ib.rng;
  accentWall(ib, R, C);
  const k = M.hotel ? null : cook(ib, R, C);
  C.kitAt = k;
  if (C.plan.stairGap) R.clears.push(C.plan.stairGap);
  if (M.living === 'kotatsu') kotatsu(ib, R, C); else sofaGroup(ib, R, C);
  if (M.dine) dining(ib, R, C, k);
  const lz = R.d > R.w ? [R.z0 + R.d * 0.27, R.z0 + R.d * 0.74] : [R.cz], lx = R.d > R.w ? [R.cx] : [R.x0 + R.w * 0.28, R.x0 + R.w * 0.73];
  if (R.area > 13) { for (const x of lx) for (const z of lz) if (!C.overTable || Math.hypot(x - C.overTable[0], z - C.overTable[1]) > 0.85) lamp(ib, x, z, M.light || '#fff2de', 1.05, 'disc'); } else if (!C.overTable || Math.hypot(R.cx - C.overTable[0], R.cz - C.overTable[1]) > 0.85) lamp(ib, R.cx, R.cz, M.light || '#fff2de', 1.2, 'disc');
  extras(ib, R, C, R.area);
  void m; void rng;
}
function accentWall(ib, R, C) {
  if (!C.M.accent || C.M.japanese) return;
  const w = ['l', 'r', 'b'].find((q) => !R.wins[q].length && !R.doors.some((d) => d.w === q)) || null;
  if (w) clad(ib, R, w, C.M.loft ? L.BRICK ?? L.I_PLASTER : L.I_PLASTER, C.M.accent, { tile: C.M.loft ? 2 : 3 });
}
function sofaGroup(ib, R, C) {
  const { M } = C, rng = ib.rng, big = R.area > 16;
  const g = lounge(ib, R, { sws: M.lux ? [2.4, 2.1, 1.7] : big ? [2.1, 1.7, 1.4] : [1.7, 1.4, 1.2], tw: M.lux ? 1.8 : 1.3 });
  if (!g) { const s = spot(ib, R, 1.5, 0.84, { h: 0.85, want: 'centre', clear: 0.6 }) || spot(ib, R, 1.15, 0.8, { h: 0.85, clear: 0.5 }); if (s) P.sofa(ib, s.x, s.z, s.a, s.uw, { col: C.cloth, cushions: C.pop, depth: 0.82 }); return null; }
  const { tv, sofa, mid } = g, sideways = g.w === 'l' || g.w === 'r', rw = Math.min(2.2, sofa.w + 0.3), rd = Math.min(1.7, g.gap + 0.35);
  P.rug(ib, mid.x, mid.z, sideways ? rd : rw, sideways ? rw : rd, { col: M.lux ? '#e4dccb' : P.shade(C.cloth, 1.25), edge: P.shade(C.cloth, 0.85), stripe: rng.chance(0.4) ? C.pop : null });
  high(ib, R, g, M.lux ? 1.45 : 1.3, 0.3, 0.4, 1.55);
  P.dresser(ib, tv.x, tv.z, tv.a, M.lux ? 1.8 : 1.3, 0.44, 0.4, { drawers: 1, cols: 3, legs: 0.12, col: M.wood });
  { const n = [Math.sin(tv.a), Math.cos(tv.a)]; const w = M.lux ? 1.35 : big ? 1.1 : 0.92; if (M.lux || M.loft) P.tv(ib, tv.x + n[0] * 0.02, tv.z + n[1] * 0.02, tv.a, 0.72, w, 'tv'); else { P.tv(ib, tv.x + n[0] * 0.18, tv.z + n[1] * 0.18, tv.a, 0.5, w, 'tv', 0.06); } }
  if (M.lux && M.cloth) P.sofa(ib, sofa.x, sofa.z, sofa.a, sofa.w, { col: C.cloth, cushions: C.pop, depth: 0.86, kind: 'low' }); else P.sofa(ib, sofa.x, sofa.z, sofa.a, sofa.w, { col: C.cloth, cushions: C.pop, depth: 0.84, layer: M.loft ? L.I_LEATHER : undefined, kind: M.loft ? 'chester' : 'soft' });
  // (a table only where one can still walk round it)
  const tws = Math.min(1.0, sofa.w * 0.55), rnd = rng.chance(0.4);
  for (const [a, b, round] of g.gap < 1.1 ? [] : [rnd && g.gap > 1.3 ? [0.7, 0.7, true] : [tws, 0.5, false], [0.55, 0.4, false], [0.42, 0.42, true]]) {
    const w = sideways ? b : a, d = sideways ? a : b, q = [mid.x - w / 2, mid.z - d / 2, mid.x + w / 2, mid.z + d / 2];
    if (!isFree(ib, R, q) || !passes(ib, R, [q])) continue;
    P.lowTable(ib, mid.x, mid.z, w, d, { round, col: M.wood, glass: !round && !!(M.lux || M.y2k) });
    const k = Math.min(1, Math.max(a, b) / 0.7), p = ib.at(mid.x, mid.z, tv.a, ib.r.y0 + 0.35); ib.m(L.PAINT).hex(rng.pick(['#c84a3a', '#3a6a8a', '#e8d8a8'])); ib.mb.softBox(-0.22 * k, 0, -0.08, -0.04 * k, 0.02, 0.14, 0.003, 63, 1, 1); if (k > 0.8) crock(ib, 0.12, 0, 0.02); ib.m(L.PAINT).hex('#2a2a2c'); ib.mb.pad(0.2 * k - 0.04, 0, -0.1, 0.2 * k, 0.018, 0.06, 0.006, { k: 1 }); p.end();
    break;
  }
  // a lamp or a plant by the sofa
  const c = Math.cos(sofa.a), s = Math.sin(sofa.a);
  for (const q of [1, -1]) { const x = sofa.x + c * q * (sofa.w / 2 + 0.24) + s * 0.25, z = sofa.z - s * q * (sofa.w / 2 + 0.24) + c * 0.25; const b = [x - 0.18, z - 0.18, x + 0.18, z + 0.18]; if (!isFree(ib, R, b) || !isClear(R, b) || !passes(ib, R, [b])) continue; if (q > 0 || !C.lampOn) { P.floorLamp(ib, x, z, M.loft ? 'tripod' : rng.pick(['drum', 'tripod', 'paper']), { light: '#ffd8a0', i: 0.7 }); C.lampOn = true; break; } }
  return g;
}
function dining(ib, R, C, k) {
  const { M } = C, n = M.dine, w = n > 4 ? 1.7 : 1.2, d = 0.78, at = k ? [k.x + (R.cx - k.x) * 0.55, k.z + (R.cz - k.z) * 0.75] : [R.cx, R.cz];
  let q = null, turn = false;
  for (const [a, b, t] of [[w, d, false], [d, w, true]]) { const e = middle(ib, R, a + (t ? 1.0 : 0), b + (t ? 0 : 1.0), { pad: 0.12, wall: 0.06, x: at[0], z: at[1] }); if (e && (!q || Math.hypot(e.x - at[0], e.z - at[1]) < Math.hypot(q.x - at[0], q.z - at[1]))) { q = e; turn = t; } }
  if (!q) { const e = middle(ib, R, 0.75 + 0.9, 0.75, { pad: 0.1, wall: 0.06, x: at[0], z: at[1] }); if (!e) return; P.table(ib, e.x, e.z, 0.75, 0.75, { round: true, col: M.wood }); P.chair(ib, e.x - 0.56, e.z, PI / 2, 'wood', M.wood); P.chair(ib, e.x + 0.56, e.z, -PI / 2, 'wood', M.wood); lamp(ib, e.x, e.z, '#ffe6c0', 0.8, 'dome', { y: 1.55, col: C.pop }); return; }
  const h = P.table(ib, q.x, q.z, turn ? d : w, turn ? w : d, { col: M.wood, oval: M.lux }), c = n > 4 ? 3 : 2, st = M.loft ? 'metal' : M.lux ? 'upholstered' : 'wood';
  for (let i = 0; i < c; i++) for (const s of [-1, 1]) { const u = -w / 2 + (w * (i + 0.5)) / c, vv = s * (d / 2 + 0.2); if (turn) P.chair(ib, q.x + vv, q.z + u, s > 0 ? -PI / 2 : PI / 2, st, M.lux ? C.cloth : M.wood); else P.chair(ib, q.x + u, q.z + vv, s > 0 ? PI : 0, st, M.lux ? C.cloth : M.wood); }
  { const e = d / 2 + 0.42, l = w / 2 + 0.02; ib.take(q.x - (turn ? e : l), q.z - (turn ? l : e), q.x + (turn ? e : l), q.z + (turn ? l : e)); }
  P.tableTop(ib, q.x, q.z, h, 'cafe');
  C.overTable = [q.x, q.z];
  lamp(ib, q.x, q.z, '#ffe6c0', 0.9, M.lamp === 'globe' ? 'globe' : 'dome', { y: 1.5, col: M.lux ? '#fff4e0' : C.pop });
}
function kotatsu(ib, R, C) {
  const { M, m } = C, rng = ib.rng, big = middle(ib, R, 1.35, 1.35, { pad: 0.25, wall: 0.35 }), q = big || middle(ib, R, 1.1, 1.1, { pad: 0.15, wall: 0.25 });
  if (q) {
    P.rug(ib, q.x, q.z, 1.9, 1.9, { col: '#b8a080', edge: '#7a4a3a' });
    const kt = big ? 0.85 : 0.62, kc = kt / 2 + 0.24 + 0.29; P.lowTable(ib, q.x, q.z, kt, kt, { kotatsu: true, quilt: C.cloth });
    for (const [sx, sz, a] of [[0, kc, PI], [0, -kc, 0], [kc, 0, -PI / 2], [-kc, 0, PI / 2]]) { const x = q.x + sx, z = q.z + sz, cb = [x - 0.29, z - 0.29, x + 0.29, z + 0.29]; if (isFree(ib, R, cb) && offDoors(R, cb) && R.clears.push(cb)) P.cushion(ib, x, z, a, rng.pick(['#7a2f2c', '#34465e', '#6a5a36'])); }
    const tp = ib.at(q.x, q.z, 0, ib.r.y0 + 0.36); ib.m(L.WOOD).hex('#8a5a34'); ib.mb.lathe(-0.05, 0, 0, [[0.1, 0], [0.15, 0.05], [0.142, 0.05], [0.09, 0.012]], 16, { caps: 1 }); ib.m(L.PAINT).hex('#e88a2a'); for (let k = 0; k < 4; k++) ib.mb.blob(-0.05 + Math.cos(k * 1.7) * 0.06, 0.05, Math.sin(k * 1.7) * 0.06, 0.04, 0.034, 0.04, 16, 11, 0, k); ib.m(L.WHITE_GLOSS).hex('#5a6a4a'); ib.mb.lathe(0.2, 0, 0.12, [[0.025, 0], [0.034, 0.02], [0.034, 0.075], [0.03, 0.075]], 12, { caps: 1 }); tp.end();
    ib.item(q.x, ib.r.y0 + 0.6, q.z + 0.9, { label: 'The kotatsu', text: m === 'elderly' ? 'Warm underneath. A bowl of mikan, a teapot, the TV guide circled in red pen.' : 'You put your legs under the quilt. It is warm. You may never leave.', r: 1.1 });
  }
  const tv = spot(ib, R, 1.1, 0.42, { h: 1.05, want: 'corner', clear: 0.5, pt: q ? [q.x, q.z] : null, ptw: -0.05 }); if (tv) { P.dresser(ib, tv.x, tv.z, tv.a, 1.05, 0.46, 0.4, { drawers: 2, col: M.wood }); P.tv(ib, tv.x + Math.sin(tv.a) * 0.16, tv.z + Math.cos(tv.a) * 0.16, tv.a, 0.52, 0.86, 'tv', 0.06); }
  if (M.altar) altar(ib, R);
  const ts = spot(ib, R, 1.05, 0.46, { h: 1.15, clear: 0.55 }); if (ts) { P.dresser(ib, ts.x, ts.z, ts.a, 1.0, 1.08, 0.44, { drawers: 4, cols: 2, legs: 0.02, col: '#5a3820', knob: '#2a2420', label: 'Tansu', text: 'A tansu chest: iron handles, drawers that stick, sewing things and old letters inside.' }); const p = ib.at(ts.x, ts.z, ts.a, ib.r.y0 + 1.08); ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#3a5a6a'); ib.mb.lathe(0.26, 0, 0.2, [[0.05, 0], [0.09, 0.08], [0.07, 0.18], [0.03, 0.23], [0.045, 0.26]], 16, { caps: 0 }); ib.m(L.WOOD).hex('#c8a070'); ib.mb.lathe(-0.2, 0, 0.2, [[0.05, 0], [0.055, 0.015], [0.04, 0.05], [0.055, 0.08], [0.035, 0.13], [0.02, 0.16], [0, 0.17]], 14); p.end(); }
  if (rng.chance(0.6)) { const lp = spot(ib, R, 0.4, 0.4, { h: 0.85, clear: 0 }); if (lp) { const p = onWall(R, lp.w, lp.t, 0.22); P.floorLamp(ib, p[0], p[1], 'paper', {}); } }
}
function altar(ib, R) {
  const s = spot(ib, R, 1.24, 0.46, { h: 1.35, clear: 0.6 }); if (!s) return; const p = ib.at(s.x, s.z, s.a), mb = ib.mb;
  ib.m(L.WOOD).hex('#17100d'); mb.softBox(-0.32, 0, 0, 0.32, 0.56, 0.44, 0.006, 63, 1, 1); mb.box(-0.32, 0.56, 0, 0.32, 1.3, 0.12, { sides: 15 }); mb.softBox(-0.32, 0.56, 0, -0.28, 1.3, 0.42, 0.004, 63, 1, 1); mb.softBox(0.28, 0.56, 0, 0.32, 1.3, 0.42, 0.004, 63, 1, 1); mb.softBox(-0.35, 1.3, 0, 0.35, 1.36, 0.45, 0.01, 63, 1, 1);
  for (const q of [-1, 1]) mb.softBox(q > 0 ? 0.32 : -0.6, 0.58, 0.42, q > 0 ? 0.6 : -0.32, 1.28, 0.445, 0.004, 63, 1, 1);
  ib.m(L.METAL, 0.45, F_ALWAYS).hex('#d8b050'); P.faceZ(mb, -0.28, 0.56, 0.28, 1.3, 0.121, 0, 0, 1, 1); ib.m(L.WOOD).hex('#3a2418'); for (const [y, z] of [[0.68, 0.36], [0.8, 0.26]]) mb.softBox(-0.27, y - 0.015, 0.12, 0.27, y, z, 0.003, 63, 1, 1);
  ib.m(L.PAINT).hex('#e8e0d0'); mb.softBox(-0.07, 0.8, 0.18, 0.07, 0.99, 0.195, 0.003, 63, 1, 1); ib.m(L.PAINT).hex('#5a5048'); P.discZ(mb, 0, 0.91, 0.197, 0.035, 14);
  for (const q of [-0.2, 0.2]) { ib.m(L.METAL).hex('#c8a040'); mb.lathe(q, 0.68, 0.28, [[0.03, 0], [0.01, 0.02], [0.012, 0.07], [0.02, 0.08]], 10); ib.m(L.PAINT).hex('#f4f0e8'); mb.rod(q, 0.76, 0.28, q, 0.84, 0.28, 0.006, 0.006, 6); glow(ib, '#ffb060', 2.2, q - 0.004, 0.84, 0.276, q + 0.004, 0.866, 0.284); }
  p.light(0, 0.9, 0.5, '#ffb060', 0.35, 1.6, { grp: 'deco' }); p.solid(-0.34, 0, 0, 0.34, 1.35, 0.45); p.take(-0.61, 0, 0.61, 0.46); p.take(-0.34, 0, 0.34, 0.9);
  p.item(0, 0.9, 0.9, { label: 'Family altar', text: 'A photo of a man in a suit, smiling. Rice, a pear, a cup of tea, incense gone to ash.', r: 0.9 }); p.end();
}

// ---------------------------------------------------------------- one room to live in
function oneRoom(ib, R, C) {
  const { M } = C;
  accentWall(ib, R, C);
  if (!M.hotel) C.kitAt = cook(ib, R, C, { sizes: R.area > 16 ? [1.8, 1.5, 1.2] : [1.5, 1.2] });
  if (M.hotel) hotelRoom(ib, R, C);
  else {
    sleep(ib, R, C, 0);
    if (M.gamer) battle(ib, R, C); else if (R.area > 7.5 || M.busy) work(ib, R, C);
    if (R.area > 15) { if (M.living === 'kotatsu') kotatsu(ib, R, C); else sofaGroup(ib, R, C); } else if (R.area > 8) floorLiving(ib, R, C);
    if (R.area > 24 && M.dine) dining(ib, R, C, C.kitAt);
    wardrobeIn(ib, R, C);
  }
  if (!M.hotel) { const nl = R.area > 20 ? 2 : 1; for (let k = 0; k < nl; k++) lamp(ib, R.d > R.w ? R.cx : R.x0 + R.w * (k + 0.5) / nl, R.d > R.w ? R.z0 + R.d * (k + 0.5) / nl : R.cz, M.light || '#fff2de', nl > 1 ? 1.05 : 1.2, M.lamp === 'bulb' ? 'bulb' : 'disc'); }
  extras(ib, R, C, R.area);
}
// a low table with cushions and a small screen
function floorLiving(ib, R, C) {
  const { M } = C, rng = ib.rng, q = middle(ib, R, 1.0, 0.9, { pad: 0.14, wall: 0.3 }); if (!q) return;
  P.rug(ib, q.x, q.z, 1.35, 1.2, { round: rng.chance(0.4), col: P.shade(C.cloth, 1.2), edge: C.cloth }); P.lowTable(ib, q.x, q.z, 0.7, 0.5, { col: M.wood, glass: M.y2k }); P.cushion(ib, q.x, q.z + 0.5, PI, C.pop);
  const p = ib.at(q.x, q.z, 0, ib.r.y0 + 0.35); crock(ib, -0.2, 0, 0.05); if (M.busy) { ib.m(L.PAINT).hex('#e84a3a'); ib.mb.lathe(0.1, 0, 0.02, [[0.04, 0], [0.052, 0.09], [0.048, 0.09]], 14, { caps: 1 }); } else P.laptop(ib, q.x + 0.1, q.z, 0, ib.r.y0 + 0.35); p.end();
  const tv = spot(ib, R, 0.95, 0.4, { h: 1.0, clear: 0.4, pt: [q.x, q.z], ptw: 0.6 }); if (tv) { P.dresser(ib, tv.x, tv.z, tv.a, 0.9, 0.42, 0.38, { drawers: 1, cols: 2, col: M.wood }); P.tv(ib, tv.x + Math.sin(tv.a) * 0.14, tv.z + Math.cos(tv.a) * 0.14, tv.a, 0.48, 0.74, 'tv', 0.06); }
}

// ---------------------------------------------------------------- sleeping
const BED_W = { double: 1.56, hotel: 1.7, single: 1.08, iron: 1.08, low: 1.3, futon: 1.08, bunk: 1.12, mattress: 1.04 };
function bedCol(ib, M) { return M.bedCol || pick(ib, ['#dcc7ac', '#b9c9d6', '#e3ddcc', '#4a5c78', '#94988e', '#c9a7a2', '#a9b898']); }
function putBed(ib, s, kind, M, C) {
  const col = bedCol(ib, M);
  if (kind === 'mattress') { const p = ib.at(s.x, s.z, s.a), mb = ib.mb; p.solid(-0.5, 0, 0.03, 0.5, 0.17, 1.98); ib.m(FAB).hex('#cfc7b4'); mb.pad(-0.5, 0, 0.03, 0.5, 0.17, 1.98, 0.04, { crown: 0.01 }); ib.m(FAB).hex(pick(ib, ['#6a6a5a', '#5a4a3a', '#3f4f5f'])); mb.pad(-0.44, 0.13, 0.7, 0.5, 0.24, 1.9, 0.07, { crown: 0.035, side: 0.03 }); mb.pad(-0.5, 0.16, 1.2, 0.1, 0.32, 1.75, 0.08, { crown: 0.03, side: 0.05 }); ib.m(FAB).hex('#e4dfd2'); mb.pad(-0.29, 0.15, 0.1, 0.29, 0.26, 0.45, 0.05, { crown: 0.02 }); p.take(-0.5, 0, 0.5, 2.0); p.seat(0, 1.1, 0.24, PI / 2, { out: 0.75, label: 'Sit on the mattress' }); p.end(); return; }
  if (kind === 'bunk') { P.bunk(ib, s.x, s.z, s.a, [pick(ib, ['#8ab0c8', '#d88a6a', '#8aa87a']), pick(ib, ['#e8c070', '#a88ac0', '#c8c4b8'])], s.side || 1); return; }
  const k = kind === 'single' ? 'bed' : kind;
  P.bed(ib, s.x, s.z, s.a, k, col, { w: BED_W[kind] - 0.06, frame: M.wood, throw: kind === 'hotel' || (M.art && ib.rng.chance(0.6)) ? P.shade(C.cloth, 0.95) : undefined, headCol: M.lux ? '#b8a890' : undefined });
}
// the bed: its head on a wall without a window (or under a high one), in a corner for a single
function sleep(ib, R, C, i) {
  const { M } = C, rng = ib.rng;
  let kind = M.bed; if (i > 0 && (kind === 'double' || kind === 'hotel')) kind = M.beds > 2 && i === 1 ? 'single' : rng.pick(['single', 'low']);
  if ((kind === 'double' || kind === 'hotel') && Math.min(R.w, R.d) < 2.45) kind = 'single';
  const try1 = (k, o) => spot(ib, R, BED_W[k], 2.06, { h: k === 'futon' || k === 'mattress' ? 0.3 : k === 'bunk' ? 1.72 : 0.9, clear: 0.05, keep: false, ...o });
  const wide = kind === 'double' || kind === 'hotel';
  // (some floor beside it to get in and out)
  const side = (s) => { const c = Math.cos(s.a), q = Math.sin(s.a), w = BED_W[kind] / 2 + 0.28, m = [s.x + q * 1.1, s.z + c * 1.1]; const ok = (k) => { const x = m[0] + c * w * k, z = m[1] - q * w * k; return isFree(ib, R, [x - 0.24, z - 0.24, x + 0.24, z + 0.24]); }; return ok(1) ? 1 : ok(-1) ? -1 : 0; };
  let s = null;
  for (const k of [kind, 'single']) { for (const o of [{ want: wide ? 'centre' : 'corner' }, { want: 'corner' }]) { const q = try1(k, o); if (q && side(q)) { s = q; s.side = side(q); kind = k; break; } } if (s) break; }
  if (!s) { s = try1(kind === 'futon' ? 'futon' : 'single', { h: 0.3 }); if (!s) return null; s.side = side(s) || 1; if (kind !== 'futon') kind = 'single'; }
  putBed(ib, s, kind, M, C);
  const c = Math.cos(s.a), q = Math.sin(s.a), W = BED_W[kind];
  { const x = s.x + c * s.side * (W / 2 + 0.25) + q * 1.1, z = s.z - q * s.side * (W / 2 + 0.25) + c * 1.1; R.clears.push([x - 0.22, z - 0.3, x + 0.22, z + 0.3]); }
  // a night table with its lamp
  if (kind !== 'futon' && kind !== 'mattress' && kind !== 'bunk') for (const k of wide ? [1, -1] : [s.side]) {
    const x = s.x + c * k * (W / 2 + 0.24), z = s.z - q * k * (W / 2 + 0.24), b = [Math.min(x - c * 0.2, x + c * 0.2, x, x + q * 0.38) - 0.01, Math.min(z - q * 0.2, z + q * 0.2, z, z + c * 0.38) - 0.01, Math.max(x - c * 0.2, x + c * 0.2, x, x + q * 0.38) + 0.01, Math.max(z - q * 0.2, z + q * 0.2, z, z + c * 0.38) + 0.01];
    if (!isFree(ib, R, b) || !offDoors(R, b) || !passes(ib, R, [b])) continue;
    const h = P.dresser(ib, x, z, s.a, 0.4, 0.5, 0.36, { drawers: 2, cols: 1, col: M.wood, legs: 0.14 }); P.tableLamp(ib, x + q * 0.18, z + c * 0.18, ib.r.y0 + h, { i: 0.4, grp: 'lamp' });
  }
  else if (kind === 'futon') { const x = s.x + c * s.side * (W / 2 + 0.22) + q * 0.25, z = s.z - q * s.side * (W / 2 + 0.22) + c * 0.25, b = [x - 0.16, z - 0.16, x + 0.16, z + 0.16]; if (isFree(ib, R, b) && offDoors(R, b) && passes(ib, R, [b])) P.floorLamp(ib, x, z, 'paper', { i: 0.5 }); }
  return s;
}
// The wardrobe of the player's home: an open rail with what hangs there between a tall mirror
// and a chest of drawers, shoes under it, boxes on top. It gets its place before anything else.
function myWardrobe(ib, plan, C) {
  const R0 = plan.rooms, rooms = [...R0.filter((q) => q.kind === 'bed'), ...R0.filter((q) => q.kind === 'one' || q.kind === 'ldk')];
  for (const w of [2.1, 1.8, 1.5]) for (const R of rooms) {
    const s = spot(ib, R, w, 0.62, { h: 2.0, clear: 0.95, want: 'corner' }); if (!s) continue;
    const p = ib.at(s.x, s.z, s.a), mb = ib.mb, rng = ib.rng, hw = w / 2, D = 0.58, H = 1.98, wood = C.M.wood, m = 0.46, x1 = -hw + m, y = 1.72;
    ib.m(L.WOOD).hex(wood); for (const [a, b] of [[-hw, -hw + 0.025], [x1 - 0.0125, x1 + 0.0125], [hw - 0.025, hw]]) mb.softBox(a, 0, 0, b, H, D - 0.01, 0.004, 63, 1, 1);
    mb.softBox(-hw, H - 0.03, 0, hw, H, D, 0.004, 63, 1, 1); mb.softBox(-hw, 0.06, 0, hw, 0.09, D - 0.01, 0.004, 63, 1, 1); ib.m(L.WOOD).hex(P.shade(wood, 0.72)); mb.box(-hw + 0.02, 0.05, 0, hw - 0.02, H - 0.01, 0.012, { sides: 4 }); mb.box(-hw + 0.03, 0, 0.03, hw - 0.03, 0.06, D - 0.05);
    // the mirror door
    ib.m(L.WOOD).hex(P.shade(wood, 1.08)); mb.pad(-hw + 0.004, 0.09, D - 0.022, x1 - 0.004, H - 0.035, D, 0.006, { k: 1 }); ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#aebabe'); mb.softBox(-hw + 0.05, 0.16, D - 0.001, x1 - 0.05, H - 0.1, D + 0.005, 0.003, 63, 1, 1); ib.m(L.METAL, 0, F_GLASS).hex('#b8a880'); mb.rod(x1 - 0.026, 0.95, D + 0.024, x1 - 0.026, 1.12, D + 0.024, 0.007, 0.007, 6);
    // the rail
    ib.m(L.METAL, 0, F_GLASS).hex('#c8c8c4'); mb.rod(x1, y, 0.3, hw - 0.02, y, 0.3, 0.012, 0.012, 8); const kinds = ['jacket', 'hoodie', 'shirt', 'tee', 'jacket', 'trousers', 'coat', 'trousers', 'tee', 'hoodie'], pal = ['#5a6248', '#1e1e22', '#e8e4da', '#6a2a30', '#3a4a6a', '#4a6a9a', '#26262a', '#8a7a5a', '#c84a7a', '#7a7a80'];
    let i = rng.int(0, 9); for (let xx = x1 + 0.08; xx < hw - 0.1; xx += rng.range(0.075, 0.11), i++) { const k = kinds[i % 10]; P.garment(ib, xx, y - 0.075, 0.3, k, pal[(i * 3) % 10]); ib.m(L.METAL).hex('#c8c8c4'); mb.rod(xx, y - 0.08, 0.3, xx, y + 0.012, 0.3, 0.003, 0.003, 4, false); }
    // two drawers and the shoes under it, boxes and a cap on top
    const dx = x1 + (hw - x1) * 0.46; ib.m(L.WOOD).hex(P.shade(wood, 1.12)); for (const q of [0, 1]) mb.pad(x1 + 0.02, 0.1 + q * 0.19, D - 0.03, dx, 0.28 + q * 0.19, D - 0.008, 0.006, { k: 1 }); ib.m(L.WOOD).hex(wood); mb.softBox(x1 + 0.012, 0.09, 0.02, dx + 0.01, 0.48, D - 0.03, 0.004, 63, 1, 1); ib.m(L.METAL).hex('#b8a880'); for (const q of [0, 1]) mb.rod((x1 + dx) / 2 - 0.05, 0.2 + q * 0.19, D + 0.004, (x1 + dx) / 2 + 0.05, 0.2 + q * 0.19, D + 0.004, 0.006, 0.006, 5);
    for (let xx = dx + 0.13, q = 0; xx < hw - 0.09; xx += 0.24, q++) P.shoes(ib, xx, 0.09, 0.36, q % 2 ? 'boot' : 'sneaker', ['#e8e4da', '#1c1c1e', '#8a2a30'][q % 3], { stripe: q % 2 ? null : '#c83a3a' });
    ib.m(L.PAINT).hex('#c8a878'); mb.softBox(-hw + 0.08, H, 0.08, -hw + 0.44, H + 0.17, 0.46, 0.006, 63, 1, 1); ib.m(L.PAINT).hex('#e8e2d6'); mb.softBox(-hw + 0.5, H, 0.1, -hw + 0.84, H + 0.13, 0.42, 0.006, 63, 1, 1);
    p.light((x1 + hw) / 2, 1.9, 0.75, '#ffe2b8', 0.5, 2.2, { grp: 'deco' });
    p.solid(-hw, 0, 0, hw, H, D); p.take(-hw, 0, hw, D); p.item((x1 + hw) / 2 - 0.1, 1.2, D + 0.1, { label: 'Open your wardrobe', act: 'wardrobe', r: 1.35, a: s.a }); p.end(); ib.home();
    ib.wardrobe = { x: s.x, z: s.z, a: s.a, w }; if (R0.filter((q) => q.kind === 'bed').length > 1 && R.kind === 'bed') C.dressing = R; return;
  }
}
// the second room of the player's home: the wardrobe, a desk, shoes along the wall
function dressing(ib, R, C) {
  const { M } = C, rng = ib.rng;
  accentWall(ib, R, C);
  const s = spot(ib, R, 1.15, 0.36, { h: 0.7, clear: 0.55 }); if (s) { const p = ib.at(s.x, s.z, s.a), mb = ib.mb; ib.m(L.WOOD).hex(M.wood); for (const y of [0.1, 0.36, 0.62]) mb.softBox(-0.56, y, 0, 0.56, y + 0.022, 0.32, 0.004, 63, 1, 1); for (const x of [-0.56, 0.538]) mb.softBox(x, 0, 0, x + 0.022, 0.642, 0.32, 0.004, 63, 1, 1); for (const [j, y] of [0.122, 0.382].entries()) for (let i = 0; i < 4; i++) P.shoes(ib, -0.41 + i * 0.273, y, 0.15, (i + j) % 3 === 1 ? 'boot' : 'sneaker', rng.pick(['#e8e4da', '#1c1c1e', '#8a2a30', '#4a5a7a', '#c8a878']), { stripe: rng.chance(0.4) ? '#f4f4f0' : null, s: 0.92 }); ib.m(L.PAINT).hex('#c87838'); mb.softBox(-0.46, 0.643, 0.04, -0.14, 0.76, 0.26, 0.005, 63, 1, 1); p.solid(-0.56, 0, 0, 0.56, 0.7, 0.32); p.take(-0.56, 0, 0.56, 0.32); p.item(0, 0.7, 0.75, { label: 'Look at the shoes', text: 'Eight pairs, five of them muddy. The box on top still has its tissue paper.', r: 0.9 }); p.end(); }
  const q = middle(ib, R, 1.1, 0.8, { pad: 0.05, wall: 0.3 }) || { x: R.cx, z: R.cz }; P.rug(ib, q.x, q.z, 1.5, 1.1, { col: P.shade(C.pop, 0.8), edge: C.cloth }); const u = spot(ib, R, 0.62, 0.62, { h: 0.5, want: 'corner', clear: 0.2 }); if (u) { const e = onWall(R, u.w, u.t, 0.33); P.pouf(ib, e[0], e[1], 0.24, C.cloth); }
  lamp(ib, R.cx, R.cz, '#fff0dc', 1.1, 'disc'); extras(ib, R, C, R.area * 0.5);
}
// three old decks on the wall of the living room
function wallDecks(ib, R) {
  const s = spot(ib, R, 1.0, 0.06, { above: 1.0, top: 2.0, want: 'centre' }); if (!s) return; high(ib, R, s, 1.0, 0.08, 1.0, 2.0);
  const p = ib.at(s.x, s.z, s.a); for (const k of [-1, 0, 1]) { W.deck(ib, k * 0.31, 1.08 + (k ? 0 : 0.06), 0.03, ib.rng); ib.m(L.METAL).hex('#8a8a88'); ib.mb.rod(k * 0.31, 1.75, 0, k * 0.31, 1.75, 0.03, 0.006, 0.006, 5); } p.item(0, 1.4, 0.55, { label: 'Look at the decks', text: 'Three boards too worn to ride and too good to throw away.', r: 0.9 }); p.end();
}
function wardrobeIn(ib, R, C) {
  if (C.M.mine) return null;
  const { M } = C, col = M.japanese ? '#6a4428' : M.gamer ? '#26262e' : M.lux ? '#e4ddd0' : pick(ib, ['#e4dccb', M.wood, '#f1eee8']);
  for (const w of R.area > 11 ? [1.5, 1.1, 0.9] : [1.0, 0.8]) { const s = spot(ib, R, w, 0.6, { h: 1.95, clear: 0.6 }); if (s) { P.wardrobe(ib, s.x, s.z, s.a, w, M.japanese ? 1.7 : 1.98, 0.56, { col, mirror: ib.rng.chance(0.3), text: { family: 'School uniforms on hangers, a box of baby clothes kept "just in case".', oldhouse: 'A paulownia chest: kimono wrapped in paper, mothballs, a folded flag.', y2k: 'Mini skirts, platform boots, a see-through backpack.', gamer: 'Eight identical black hoodies.' }[C.m] }); return s; } }
  if (R.area > 7) { const s = spot(ib, R, 1.1, 0.5, { h: 1.5, clear: 0.5 }); if (s) { P.clothesRail(ib, s.x, s.z, s.a, 1.0, 1.45, { dense: 0.09 }); return s; } }
  return null;
}
function bedroom(ib, R, C, i) {
  const { M, m } = C, rng = ib.rng, kid = m === 'family' && (C.up ? R.order >= 1 : i > 0);
  if (M.japanese) { tatamiRoom(ib, R, C, true); return; }
  if (kid) { kidRoom(ib, R, C, i); return; }
  const w = ['b', 'l', 'r'].find((q) => !R.wins[q].length && !R.doors.some((d) => d.w === q)); if (w && (M.accent || rng.chance(0.4))) clad(ib, R, w, M.lux ? L.I_WALLPAPER : L.I_PLASTER, M.accent || pick(ib, ['#c8d0c8', '#d8c8b8', '#b8c4cc']));
  if (M.gamer) battle(ib, R, C);
  const s = sleep(ib, R, C, i);
  if (s) P.rug(ib, s.x + Math.sin(s.a) * 1.6 + Math.cos(s.a) * s.side * 0.55, s.z + Math.cos(s.a) * 1.6 - Math.sin(s.a) * s.side * 0.55, Math.abs(Math.cos(s.a)) > 0.5 ? 1.7 : 1.1, Math.abs(Math.cos(s.a)) > 0.5 ? 1.1 : 1.7, { col: P.shade(C.cloth, 1.3), edge: C.cloth });
  wardrobeIn(ib, R, C);
  if (m === 'sharehouse' && R.area > 9.5) sleep(ib, R, C, i + 1);
  if (R.area > 8.5 && !M.gamer) work(ib, R, C);
  if (R.area > 14) { const q = spot(ib, R, 0.84, 0.84, { h: 0.85, want: 'window', clear: 0.4 }); if (q) { const e = onWall(R, q.w, q.t, 0.07); P.armchair(ib, e[0], e[1], q.a, { col: C.pop, kind: rng.pick(['round', 'lounge', 'wing']) }); } }
  lamp(ib, R.cx, R.cz, M.light || '#fff0dc', 1.0, M.lamp === 'globe' ? 'disc' : 'disc');
  extras(ib, R, C, R.area * 0.6);
}
function kidRoom(ib, R, C, i) {
  const { M } = C, rng = ib.rng, col = pick(ib, ['#bfdde6', '#f3dcae', '#cfe3c1', '#e9c9d2']);
  for (const w of ['b', 'l', 'r', 'f']) clad(ib, R, w, L.I_PLASTER, col, { y1: C.fy + 1.0, rail: '#f4f0e6' });
  sleep(ib, R, { ...C, M: { ...M, bed: R.area > 9 && rng.chance(0.4) ? 'bunk' : 'single', wood: pick(ib, ['#f0ece2', '#d8b888']), bedCol: pick(ib, ['#f4c84a', '#7ac0e0', '#f09a8a', '#a0cc8a']) } }, 0);
  const s = spot(ib, R, 1.0, 0.55, { h: 0.75, want: 'window', clear: 0.85, chair: true }); if (s) Q.desk(ib, s.x, s.z, s.a, { w: 0.95, d: 0.5, mon: 0, col: '#d8b888', top: L.WOOD, chair: true, chairStyle: 'plastic', chairCol: '#f0c020', lamp: true, text: 'A school desk with a pencil case, a hiragana workbook and a red leather school bag hung on the side.', label: "Child's desk" });
  const b = spot(ib, R, 0.88, 0.34, { h: 0.95, clear: 0.4 }); if (b) P.openShelf(ib, b.x, b.z, b.a, 0.8, 0.95, 0.32, { n: 3, col: '#f0ece2', text: 'Picture books, a jar of marbles, a dinosaur missing a leg.' });
  const rg = middle(ib, R, 0.9, 0.9, { pad: 0, wall: 0.3 }); if (rg) { P.rug(ib, rg.x, rg.z, 1.3, 1.3, { round: true, col: pick(ib, ['#8ac8b8', '#f0b8a0', '#f4e0a0']) }); }
  wardrobeIn(ib, R, { ...C, M: { ...M, wood: '#e8dcc8' } }); if (rg) toys(ib, R, rg.x, rg.z, 9);
  lamp(ib, R.cx, R.cz, '#fff0dc', 1.0, 'disc'); picture(ib, R, { w: 0.42, kind: 'poster' }); picture(ib, R, { w: 0.36, canvas: true, pal: ['#fff8e8', '#f08a5a', '#5ab0d0', '#f4c84a'] }); void i;
}
function toys(ib, R, x, z, n) {
  const r = ib.rng, put = []; for (let k = 0; k < n; k++) { const tx = x + r.range(-0.6, 0.6), tz = z + r.range(-0.6, 0.6), ta = r.range(0, 6); if (put.some((e) => Math.hypot(e[0] - tx, e[1] - tz) < 0.17) || !isFree(ib, R, [tx - 0.07, tz - 0.07, tx + 0.07, tz + 0.07])) continue; put.push([tx, tz]); const p = ib.at(tx, tz, ta), c = r.pick(['#e84a3a', '#3a8ae0', '#f0c030', '#4ab06a', '#f08a3a']); ib.m(L.PAINT).hex(c); const q = k % 4; if (q === 0) ib.mb.softBox(-0.03, 0.012, -0.03, 0.03, 0.072, 0.03, 0.006, 63, 1, 1); else if (q === 1) ib.mb.blob(0, 0.06, 0, 0.048, 0.048, 0.048, 12, 8, 0, 1); else if (q === 2) { ib.mb.pad(-0.06, 0.03, -0.03, 0.06, 0.07, 0.03, 0.015); ib.mb.pad(-0.03, 0.065, -0.026, 0.035, 0.1, 0.026, 0.014); ib.m(L.PAINT).hex('#2a2a2a'); for (const [a, b] of [[-0.036, -0.03], [0.036, -0.03], [-0.036, 0.03], [0.036, 0.03]]) ib.mb.blob(a, 0.028, b, 0.016, 0.016, 0.008, 9, 5, 0, 1); } else ib.mb.lathe(0, 0.012, 0, [[0.045, 0], [0.045, 0.02], [0.012, 0.022], [0.012, 0.06], [0, 0.062]], 12); p.end(); }
}
// a built-in closet with paper sliding doors, the bedding behind one that stands ajar
function oshiire(ib, R, C) {
  const w = R.area > 12 ? 1.8 : 1.5, H = Math.min(2.2, ib.r.y1 - ib.r.y0 - 0.02), s = spot(ib, R, w, 0.78, { h: 2.2, clear: 0.6, want: 'corner' }); if (!s) return null;
  const p = ib.at(s.x, s.z, s.a), mb = ib.mb, hw = w / 2, D = 0.78, wall = C.M.wall, soft = mb.soft; mb.soft = 0;
  ib.m(L.I_PLASTER).hex(wall); mb.box(-hw, 0, 0, -hw + 0.03, H, D - 0.06, { sides: 15 }); mb.box(hw - 0.03, 0, 0, hw, H, D - 0.06, { sides: 15 }); mb.box(-hw, H - 0.02, 0, hw, ib.r.y1 - ib.r.y0, D, { sides: 15, bottom: true, top: false });
  ib.m(L.WOOD).hex('#c8a878'); mb.box(-hw + 0.03, 0, 0.005, hw - 0.03, 0.05, D - 0.07, { sides: 0 }); mb.box(-hw + 0.03, 0.86, 0.005, hw - 0.03, 0.9, D - 0.09, { sides: 4, bottom: true }); P.faceZ(mb, -hw + 0.03, 0.05, hw - 0.03, H - 0.02, 0.006, 0, 0, 1, 1);
  mb.soft = soft; for (let k = 0; k < 4; k++) { ib.m(FAB).hex(ib.rng.pick(['#e8e2d4', '#8a9ab0', '#c8a898', '#d8d0b8'])); mb.pad(-hw + 0.08, 0.9 + k * 0.14, 0.08, -hw + 0.8, 1.04 + k * 0.14, 0.62, 0.05, { crown: 0.015 }); } ib.m(L.PAINT).hex('#b89a70'); mb.softBox(-hw + 0.1, 0.05, 0.1, -hw + 0.6, 0.42, 0.6, 0.012, 63, 1, 1); mb.soft = 0;
  const open = 0.55; for (const [a, b, z] of [[-hw + open, 0.04 + open, D - 0.045], [0, hw - 0.03, D - 0.012]]) {
    ib.m(L.I_WALLPAPER).hex(C.M.door || '#efe6d0'); mb.box(a, 0.06, z - 0.014, b, H - 0.03, z, { sides: 15 }); ib.m(L.WOOD).hex('#2e2018'); for (const q of [[a, 0.05, a + 0.02, H - 0.03], [b - 0.02, 0.05, b, H - 0.03], [a, 0.05, b, 0.075], [a, H - 0.05, b, H - 0.03]]) mb.box(q[0], q[1], z - 0.017, q[2], q[3], z + 0.004, { sides: 15 }); ib.m(L.METAL).hex('#8a7a50'); mb.torus((a + b) / 2, H * 0.44, z + 0.003, 0.025, 0.005, 14, 5);
  }
  ib.m(L.WOOD).hex('#5a3a22'); mb.box(-hw, 0, D - 0.07, hw, 0.05, D, { sides: 15 }); mb.box(-hw, 0, D - 0.07, -hw + 0.03, H, D, { sides: 15 }); mb.box(hw - 0.03, 0, D - 0.07, hw, H, D, { sides: 15 }); mb.box(-hw, H - 0.03, D - 0.07, hw, H, D, { sides: 15, bottom: true });
  mb.soft = soft; p.solid(-hw, 0, 0, hw, H, D); p.take(-hw, 0, hw, D); p.item(0, 1.1, D + 0.3, { label: 'Closet', text: 'Futons folded in three, a box of dolls, the smell of mothballs and cedar.' }); p.end(); return s;
}
function tatamiRoom(ib, R, C, bed = false) {
  const { M } = C, rng = ib.rng;
  for (const w of ['b', 'l', 'r', 'f']) clad(ib, R, w, L.I_PLASTER, pick(ib, ['#d8c8a4', '#cdbf9c', '#dcd2b4']), { tile: 3 });
  // an alcove with a scroll and a vase on a wall without a window
  const s = spot(ib, R, 1.0, 0.42, { h: 2.0, clear: 0.6, want: 'corner' });
  if (s) { const p = ib.at(s.x, s.z, s.a), mb = ib.mb; ib.m(L.WOOD).hex('#4a2f1c'); mb.softBox(-0.5, 0, 0, 0.5, 0.1, 0.42, 0.008, 63, 1, 1); mb.rod(0.49, 0.1, 0.38, 0.49, ib.r.y1 - ib.r.y0, 0.38, 0.045, 0.04, 9); ib.m(L.PAINT).hex('#f0e8d4'); P.faceZ(mb, -0.3, 0.75, 0.1, 1.78, 0.012, 0, 0, 1, 1); ib.m(L.PAINT).hex('#2a2620'); for (let k = 0; k < 3; k++) mb.pad(-0.14 + (k % 2) * 0.02, 1.5 - k * 0.24, 0.012, -0.05, 1.62 - k * 0.24, 0.015, 0.012, { k: 1 }); ib.m(L.I_WALLPAPER).hex('#7a4a3a'); for (const [a, b] of [[0.69, 0.75], [1.78, 1.86]]) P.faceZ(mb, -0.32, a, 0.12, b, 0.013, 0, 0, 1, 1); ib.m(L.WOOD).hex('#2e2018'); for (const y of [0.68, 1.87]) mb.rod(-0.34, y, 0.016, 0.14, y, 0.016, 0.009, 0.009, 7); ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(rng.pick(['#5a7a6a', '#8a4a34', '#d8d0c0'])); mb.lathe(0.28, 0.1, 0.2, [[0.05, 0], [0.08, 0.07], [0.055, 0.17], [0.03, 0.2], [0.04, 0.22]], 16, { caps: 0 }); ib.m(L.FOLIAGE).hex('#6a7a3a'); mb.rod(0.28, 0.3, 0.2, 0.2, 0.62, 0.2, 0.005, 0.002, 5); mb.rod(0.28, 0.3, 0.2, 0.36, 0.5, 0.22, 0.004, 0.002, 5); ib.m(L.PAINT).hex('#e89aa8'); mb.blob(0.2, 0.62, 0.2, 0.03, 0.026, 0.03, 9, 6, 0, 1); p.solid(-0.5, 0, 0, 0.5, 0.1, 0.42); p.solid(0.44, 0, 0.33, 0.54, 2.2, 0.43); p.take(-0.5, 0, 0.55, 0.44); p.item(-0.1, 1.2, 0.8, { label: 'Hanging scroll', text: 'One line of brush writing: "Drink tea."', r: 1.0 }); p.end(); }
  oshiire(ib, R, C);
  if (bed) sleep(ib, R, C, 0);
  if (bed && R.area > 15) { const k = spot(ib, R, 0.95, 0.55, { h: 0.4, want: 'window', clear: 0.7 }); if (k) { const c = onWall(R, k.w, k.t, 0.32); P.lowTable(ib, c[0], c[1], k.w === 'l' || k.w === 'r' ? 0.5 : 0.9, k.w === 'l' || k.w === 'r' ? 0.9 : 0.5, { col: '#5a3820' }); const u = onWall(R, k.w, k.t, 0.86); P.cushion(ib, u[0], u[1], k.a + PI, C.cloth); P.tableLamp(ib, c[0] + Math.cos(k.a) * 0.28, c[1] - Math.sin(k.a) * 0.28, ib.r.y0 + 0.35, { i: 0.35, grp: 'lamp' }); } }
  if (!bed) { const q = middle(ib, R, 1.1, 0.8, { pad: 0.3, wall: 0.4 }); if (q) { P.lowTable(ib, q.x, q.z, 1.0, 0.7, { col: '#5a3820' }); for (const k of [-1, 1]) if (isFree(ib, R, [q.x - 0.29, q.z + k * 0.66 - 0.28, q.x + 0.29, q.z + k * 0.66 + 0.28])) P.cushion(ib, q.x, q.z + k * 0.66, k > 0 ? PI : 0, C.cloth); } }
  if (R.area > 13) { const k = spot(ib, R, 1.0, 0.34, { h: 0.9, clear: 0.5 }); if (k) P.openShelf(ib, k.x, k.z, k.a, 0.95, 0.88, 0.3, { kind: 'books', col: '#7a5230' }); }
  const t = spot(ib, R, 1.0, 0.46, { h: 1.2, clear: 0.55 }); if (t) P.dresser(ib, t.x, t.z, t.a, 0.95, 1.15, 0.44, { drawers: 5, cols: 1, legs: 0.02, col: '#7a5230', knob: '#2a2420', label: 'Kimono chest', text: 'Paulownia drawers. Something silk wrapped in paper.' });
  lamp(ib, R.cx, R.cz, '#ffe8c4', 1.0, 'andon', { y: 1.72 });
}

// ---------------------------------------------------------------- working and playing
function work(ib, R, C) {
  const { M, m } = C, s = spot(ib, R, 1.15, 0.58, { h: 0.75, want: 'window', clear: 0.82, chair: true }) || spot(ib, R, 0.9, 0.58, { h: 0.75, want: 'window', clear: 0.82, chair: true }); if (!s) return null;
  Q.desk(ib, s.x, s.z, s.a, { w: s.uw - 0.05, d: 0.55, mon: m === 'student' || m === 'condo' ? 1 : 0, lamp: true, chair: true, clutter: true, col: M.wood, top: L.WOOD, chairCol: M.gamer ? '#2a2a2e' : C.cloth, text: m === 'student' ? 'A laptop, a stack of textbooks with sticky tabs, a cup noodle with chopsticks still in it.' : 'A laptop, a mug, a plant that needs water. The to-do list has one thing on it, crossed out.' }); return s;
}
function study(ib, R, C) {
  work(ib, R, C); const s = spot(ib, R, 0.95, 0.32, { h: 1.8, clear: 0.5 }); if (s) P.openShelf(ib, s.x, s.z, s.a, 0.9, 1.8, 0.3, { kind: 'books', col: C.M.wood }); const q = spot(ib, R, 0.75, 0.8, { h: 0.85, clear: 0.35 }); if (q) P.armchair(ib, q.x, q.z, q.a, { col: C.pop, kind: 'round' }); picture(ib, R, { w: 0.4, canvas: true });
}
function battle(ib, R, C) {
  if (C.rig) return; C.rig = true; const s = spot(ib, R, 1.65, 0.76, { h: 0.95, want: 'centre', clear: 0.85, chair: true }) || spot(ib, R, 1.25, 0.7, { h: 0.95, clear: 0.85, chair: true }); if (!s) return;
  Q.desk(ib, s.x, s.z, s.a, { w: s.uw - 0.05, d: 0.7, mon: s.uw > 1.5 ? 3 : 2, col: '#1a1a1e', top: L.PAINT, chair: true, chairStyle: 'office', chairCol: '#c82838', screen: '#4a8aff', glow: '#a04aff', text: 'Three monitors, a mechanical keyboard lit like a rainbow, a headset on a stand, four empty energy-drink cans.', label: 'Gaming desk' });
  const p = ib.at(s.x, s.z, s.a); glow(ib, C.M.glow, 2.0, -s.uw / 2, 0.71, 0.0, s.uw / 2, 0.725, 0.015); p.light(0, 1.0, 0.4, C.M.glow, 0.6, 3, { grp: 'deco' }); p.end();
  const g = spot(ib, R, 0.92, 0.42, { h: 1.75, clear: 0.5 }); if (g) Q.glassCabinet(ib, g.x, g.z, g.a, 0.9, 1.7, 'figures', { col: '#1a1a1e', back: '#e8e0ff' });
}

// ---------------------------------------------------------------- hotel rooms and suites
function hotelRoom(ib, R, C) {
  const { M } = C, rng = ib.rng, W = R.w, twin = R.area > 15 && W > 3 && rng.chance(0.35);
  // the head wall: the longer free side wall
  const s = twin ? spot(ib, R, 2.5, 2.06, { h: 0.95, walls: ['l', 'r', 'b'], want: 'centre', clear: 0.3, keep: false }) : spot(ib, R, 1.7, 2.06, { h: 0.95, walls: ['l', 'r', 'b'], want: 'centre', clear: 0.35, keep: false }) || spot(ib, R, 1.35, 2.06, { h: 0.95, walls: ['b', 'l', 'r'], clear: 0.1, keep: false }) || spot(ib, R, 1.06, 2.04, { h: 0.95, clear: 0, keep: false });
  if (s) {
    const bw = twin ? 0.98 : s.uw - 0.08, p = ib.at(s.x, s.z, s.a), hw = s.uw / 2 + 0.3; ib.m(L.WOOD).hex(M.wood); ib.mb.softBox(-Math.min(hw, s.uw / 2 + 0.02), 0.2, 0.0, Math.min(hw, s.uw / 2 + 0.02), 1.15, 0.03, 0.006, 63, 1, 1); p.end();
    const c = Math.cos(s.a), q = Math.sin(s.a); for (const k of twin ? [-1, 1] : [0]) P.bed(ib, s.x + c * k * 0.7 + q * 0.03, s.z - q * k * 0.7 + c * 0.03, s.a, 'hotel', '#f6f4ee', { w: bw, throw: C.cloth, headCol: M.accent });
    for (const k of twin ? [0] : [1, -1]) { const x = s.x + c * k * (s.uw / 2 + 0.24), z = s.z - q * k * (s.uw / 2 + 0.24), b = [x - 0.2, z - 0.2, x + 0.2, z + 0.2]; if (twin || (isFree(ib, R, [Math.max(R.x0, b[0]), Math.max(R.z0, b[1]), Math.min(R.x1, b[2]), Math.min(R.z1, b[3])]) && offDoors(R, b) && b[0] > R.x0 - 0.21 && b[2] < R.x1 + 0.21 && b[1] > R.z0 - 0.21 && b[3] < R.z1 + 0.21 && (Math.abs(c) > 0.5 ? b[0] > R.x0 && b[2] < R.x1 : b[1] > R.z0 && b[3] < R.z1))) { const h = P.dresser(ib, x, z, s.a, 0.38, 0.52, 0.34, { drawers: 1, cols: 1, col: M.wood, legs: 0.3 }); P.tableLamp(ib, x + q * 0.17, z + c * 0.17, ib.r.y0 + h, { i: 0.5, grp: 'lamp' }); } }
    picture(ib, R, { w: 0.7, h: 0.45, canvas: true, y: 1.6, walls: [s.w] });
  }
  const d = spot(ib, R, 1.4, 0.48, { h: 1.2, walls: s ? [{ l: 'r', r: 'l', b: 'f', f: 'b' }[s.w], 'l', 'r', 'f', 'b'] : undefined, want: 'centre', clear: 0.8, chair: true }) || spot(ib, R, 1.0, 0.48, { h: 1.2, clear: 0.8, chair: true });
  if (d) { Q.desk(ib, d.x, d.z, d.a, { w: d.uw - 0.04, d: 0.46, mon: 0, col: M.wood, top: L.WOOD, chair: true, chairCol: C.cloth, lamp: true, text: 'A leather folder: breakfast 6:30 to 10:00, a city map, a postcard of the hotel at night.', label: 'Writing desk' }); P.tv(ib, d.x + Math.sin(d.a) * 0.02, d.z + Math.cos(d.a) * 0.02, d.a, 1.0, Math.min(1.0, d.uw - 0.2), 'tv'); }
  const a = spot(ib, R, 0.74, 0.8, { h: 0.85, want: 'window', clear: 0.35 }); if (a) P.armchair(ib, a.x, a.z, a.a, { col: C.cloth, kind: 'round' });
  const l = spot(ib, R, 0.8, 0.55, { h: 1.95, clear: 0.45, pt: [C.plan.gen ? C.plan.gen.x0 : R.cx, R.z1] }); if (l) P.wardrobe(ib, l.x, l.z, l.a, 0.75, 1.95, 0.52, { col: M.wood, label: 'Wardrobe', text: 'Two bathrobes, a safe with the door open, an ironing board, a spare blanket.' });
  const f = spot(ib, R, 0.46, 0.46, { h: 0.85, clear: 0.3 }); if (f) { P.dresser(ib, f.x, f.z, f.a, 0.45, 0.8, 0.42, { doors: true, col: M.wood, label: 'Minibar', text: 'Two waters, two beers, a price list that makes you close the door again.' }); const p = ib.at(f.x, f.z, f.a, ib.r.y0 + 0.8); ib.m(L.METAL, 0, F_GLASS).hex('#c8ccd0'); ib.mb.lathe(0, 0, 0.2, [[0.07, 0], [0.075, 0.02], [0.06, 0.15], [0.03, 0.19], [0.012, 0.2]], 14); p.end(); }
  const n = R.d > 4.2 ? 2 : 1; for (let k = 0; k < n; k++) P.downlight(ib, R.cx, R.z0 + (R.d * (k + 0.5)) / n, '#ffe8c4');
  lamp(ib, R.cx, R.cz, '#ffe6c4', 0.9, 'disc', { s: 0.7 });
}

// ---------------------------------------------------------------- the rest: shelves, plants, pictures, the odd thing
function extras(ib, R, C, area) {
  if (C.M.mine && !C.decks && R.kind !== 'bed') { C.decks = true; wallDecks(ib, R); }
  const { M, m } = C, rng = ib.rng;
  if (M.artist && !C.easel) { C.easel = true; for (let k = 0; k < 2; k++) { const q = middle(ib, R, 0.75, 0.75, { pad: 0.2, wall: 0.25, x: k ? R.x1 : R.x0, z: R.z0 }); if (q) Q.easel(ib, q.x, q.z, rng.range(-0.5, 0.5), { text: rng.pick(['A half-finished canvas: a woman on a train platform, her face still blank.', 'A big abstract in three blues. The paint is still wet.']) }); } const t = spot(ib, R, 1.1, 0.6, { h: 0.8, clear: 0.55 }); if (t) { const c = onWall(R, t.w, t.t, 0.3), h = P.table(ib, c[0], c[1], t.w === 'l' || t.w === 'r' ? 0.55 : 1.0, t.w === 'l' || t.w === 'r' ? 1.0 : 0.55, { col: '#c8b898' }), p = ib.at(c[0], c[1], t.a, ib.r.y0 + h); for (let k = 0; k < 9; k++) { ib.m(L.PAINT).hex(rng.pick(['#c83828', '#2a5a9a', '#e8c040', '#f4f2ea', '#2a7a4a', '#e87a3a'])); ib.mb.lathe(rng.range(-0.4, 0.4), 0, rng.range(-0.18, 0.18), [[0.026, 0], [0.028, 0.06], [0.02, 0.07]], 10); } p.end(); } }
  if (M.loft && !C.bike && area > 14) { C.bike = true; const s = spot(ib, R, 1.8, 0.4, { h: 1.2, clear: 0.4 }); if (s) P.openShelf(ib, s.x, s.z, s.a, 1.7, 1.15, 0.34, { metal: '#2a2a2c', n: 3, label: 'Records', text: 'Two metres of records, filed by mood.' }); }
  if (m === 'sharehouse' && !C.rules && R.kind !== 'bed') { C.rules = true; const s = spot(ib, R, 1.3, 0.05, { above: 1.0, top: 1.95, want: 'centre' }); if (s) { high(ib, R, s, 1.3, 0.08, 1.0, 1.95); Q.board(ib, s.x, s.z, s.a, 1.2, 0.8, 1.05, 'white'); const p = onWall(R, s.w, s.t, 0.5); ib.item(p[0], C.fy + 1.2, p[1], { label: 'House rules', text: 'A rota for the bins, the bath and the rice cooker. Somebody has drawn a cat on Thursday.', r: 1.0 }); } }
  if (M.y2k && !C.puff) { C.puff = true; const q = middle(ib, R, 0.9, 0.9, { pad: 0.1, wall: 0.2 }); if (q) { const p = ib.at(q.x, q.z, rng.range(-0.6, 0.6)); ib.gl.mat(0).hex('#ff8ad8').alpha(0.55); ib.gl.blob(0, 0.22, 0.02, 0.42, 0.22, 0.4, 16, 9, 0, 3); ib.gl.blob(0, 0.52, -0.28, 0.42, 0.28, 0.15, 16, 9, 0, 4); p.seat(0, 0, 0.35, 0, { out: 0.65, label: 'Sink into the inflatable chair' }); p.solid(-0.4, 0, -0.42, 0.4, 0.6, 0.38); p.take(-0.45, -0.45, 0.45, 0.45); p.end(); } const s = spot(ib, R, 0.5, 0.4, { h: 1.1, clear: 0.4 }); if (s) { P.dresser(ib, s.x, s.z, s.a, 0.5, 0.6, 0.38, { col: '#f4f0fa', drawers: 2 }); const p = ib.at(s.x, s.z, s.a, ib.r.y0 + 0.6); ib.m(L.METAL, 0, F_GLASS).hex('#d0d0da'); ib.mb.lathe(0, 0, 0.2, [[0.07, 0], [0.05, 0.06], [0.04, 0.07]], 14); ib.m(L.WHITE, 1.6, F_ALWAYS).hex('#ff5ac8'); ib.mb.lathe(0, 0.07, 0.2, [[0.045, 0], [0.06, 0.1], [0.035, 0.27]], 14); ib.m(L.METAL).hex('#d0d0da'); ib.mb.lathe(0, 0.34, 0.2, [[0.036, 0], [0.02, 0.05]], 12); p.light(0, 0.2, 0.35, '#ff5ac8', 0.45, 2.2, { grp: 'deco' }); p.item(0, 0.3, 0.6, { label: 'Lava lamp', text: 'It goes up. It comes down. It goes up.' }); p.end(); } }
  if (M.mess) mess(ib, R, C);
  if (M.lux && !C.piano && area > 26) { C.piano = true; const q = middle(ib, R, 1.7, 1.9, { pad: 0.3, wall: 0.3 }); if (q) Q.piano(ib, q.x, q.z + 0.3, PI); }
  if (M.string && !C.lights) { C.lights = true; const y = ib.r.y1 - 0.2, p = ib.at(0, 0, 0, y); for (let k = 0; k < 14; k++) { const u = k / 13, x = R.x0 + 0.15 + (R.w - 0.3) * u, z = R.z0 + 0.3 + (R.d - 0.6) * u; ib.tb('lamps').mat(L.WHITE, 2.0, F_ALWAYS, 0).hex('#ffd890').blob(x, -0.16 * Math.sin(PI * u) - 0.03, z, 0.02, 0.028, 0.02, 7, 5, 0, k); } p.end(); ib.light(R.cx, ib.r.y1 - 0.5, R.cz, '#ffd890', 0.4, 3.5, { grp: 'deco' }); }
  if (area > 7 && !M.hotel) { const s = spot(ib, R, 0.9, 0.34, { h: 1.7, clear: 0.5 }); if (s) P.openShelf(ib, s.x, s.z, s.a, 0.85, rng.pick([1.2, 1.7, 1.85]), 0.3, { col: M.wood, metal: M.loft || M.gamer ? '#2a2a2c' : null, kind: m === 'student' ? 'books' : undefined }); }
  const np = M.plants ? Math.min(M.plants, Math.round(area / 3)) : area > 10 && !M.mess && !M.gamer ? 1 : 0;
  for (let k = 0; k < np; k++) { const s = spot(ib, R, 0.64, 0.62, { h: 0.5, want: rng.chance(0.6) ? 'window' : 'corner', clear: 0, walls: shuffle(ib, ['b', 'l', 'r', 'f']), wp: 0.2 }); if (!s) break; const p = onWall(R, s.w, s.t, 0.3), ps = rng.range(0.7, 1.25), q = [p[0] - 0.3, p[1] - 0.3, p[0] + 0.3, p[1] + 0.3]; P.plant(ib, p[0], p[1], ps, rng.pick(['leafy', 'tall', 'monstera', 'sansevieria', 'fern']), 0.32); ib.take(...q); tall(ib, q, 0, 1.8 * ps); }
  const ac = !C.ac && (R.kind === 'one' || R.kind === 'ldk' || R.kind === 'bed') && !M.hotel; if (ac) { const s = spot(ib, R, 0.9, 0.26, { above: ib.r.y1 - ib.r.y0 - 0.46, want: 'corner' }); if (s) { P.airCon(ib, s.x, s.z, s.a); high(ib, R, s, 0.9, 0.3, ib.r.y1 - ib.r.y0 - 0.46); C.ac = R.kind !== 'bed'; } }
  for (let k = 0; k < (M.posters || 0) && k < area / 3; k++) picture(ib, R, { w: rng.range(0.32, 0.5), kind: rng.pick(['poster', 'poster', 'flyer']), y: rng.range(1.4, 1.65), want: 'corner' });
  for (let k = 0; k < Math.min(M.art || (M.posters ? 0 : 1), Math.ceil(area / 9)); k++) picture(ib, R, { w: rng.range(0.4, M.lux ? 1.0 : 0.65), canvas: true });
}
function mess(ib, R, C) {
  const rng = ib.rng; for (let k = 0; k < Math.min(9, R.area * 0.7); k++) {
    const x = rng.range(R.x0 + 0.3, R.x1 - 0.3), z = rng.range(R.z0 + 0.3, R.z1 - 0.3), b = [x - 0.24, z - 0.24, x + 0.24, z + 0.24]; if (!isFree(ib, R, b) || !isClear(R, b) || !passes(ib, R, [b])) continue; const p = ib.at(x, z, rng.range(0, 6)), q = k % 4; R.clears.push(b);
    if (q === 0) { ib.m(L.I_LEATHER).hex('#1c1c1e'); ib.mb.blob(0, 0.17, 0, 0.21, 0.18, 0.2, 14, 9, 0.12, k); ib.mb.blob(0, 0.37, 0, 0.05, 0.06, 0.05, 8, 5, 0.1, k); p.solid(-0.17, 0, -0.17, 0.17, 0.3, 0.17); p.take(-0.2, -0.2, 0.2, 0.2); }
    else if (q === 1) { ib.m(FAB).hex(rng.pick(['#5a5a4e', '#3f4f5f', '#7a4a3a'])); ib.mb.pad(-0.2, 0.002, -0.15, 0.2, 0.05, 0.15, 0.03, { crown: 0.03, side: 0.02 }); }
    else if (q === 2) for (let j = 0; j < 4; j++) { ib.m(L.METAL, 0, F_GLASS).hex(rng.pick(['#c8ccd0', '#c83a2a', '#2a6a4a', '#e8c040'])); const cx = rng.range(-0.16, 0.16), cz = rng.range(-0.16, 0.16); ib.mb.lathe(cx, 0, cz, [[0.027, 0], [0.032, 0.006], [0.032, 0.112], [0.026, 0.12]], 12); }
    else for (let j = 0; j < 5; j++) { ib.m(L.PAINT).hex(rng.pick(['#d8d0bc', '#e8e2d0', '#b8a888'])); ib.mb.softBox(-0.12 + rng.range(-0.02, 0.02), j * 0.012, -0.16, 0.12, (j + 1) * 0.012, 0.16, 0.002, 63, 1, 1); }
    p.end();
  }
  ib.item(R.cx, C.fy + 1.0, R.cz, { label: 'Look around', text: C.t.say || 'Cigarette burns on the vinyl, a calendar three years out of date, a stack of final notices.', r: 1.1 });
}
