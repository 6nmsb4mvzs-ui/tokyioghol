// Homes: houses, flats and corridor units (kind 'home' and 'apartment' with a home_* theme).
// One plan for all of them: a genkan at the door and a step up to the floor of the flat, the
// kitchen and the bath by the entrance, the living room in the middle, the bed at the back
// (behind sliding doors in big homes). Each mode (themes.js HOMES) furnishes it differently.
// Same frame as layouts.js: x along the street face, z = 0 at the face and negative inward.
import { L } from '../../gfx/textures.js';
import { F_ALWAYS } from '../../gfx/builder.js';
import * as P from './parts.js';
import * as Q from './parts2.js';
import { geo, wallAt, wallRect, span, run, pt, bx, glow, wallDoor, windowOn, dressWalls, style } from './layouts.js';

const PI = Math.PI;

// per mode: floor of the flat, walls, bed, living room, sliding doors, extras
const HM = {
  family: { floor: 'I_WOODFLOOR', fcol: '#d8c0a0', wall: '#f0ece2', bed: 'double', living: 'sofa', dining: 4, part: 'fusuma', curtain: ['#c8d0d8', '#e8d8b8'], decals: ['frame', 'clock', 'poster'] },
  oldhouse: { floor: 'I_TATAMI', fcol: '#ffffff', wall: '#d8c8a8', wallL: 'I_PLASTER', bed: 'futon', living: 'kotatsu', part: 'fusuma', shoji: true, curtain: null, decals: ['frame', 'clock'], amb: 0.85 },
  elderly: { floor: 'I_TATAMI', fcol: '#f4f0e0', wall: '#e0d4bc', bed: 'futon', living: 'kotatsu', part: 'fusuma', shoji: true, curtain: null, decals: ['frame', 'clock', 'notice'], amb: 0.9 },
  sharehouse: { floor: 'I_WOODFLOOR', fcol: '#c8b090', wall: '#eeeae2', bed: 'bunk', living: 'sofa', dining: 6, part: 'plaster', curtain: ['#8a9a7a', '#c8d0d8'], decals: ['poster', 'notice', 'flyer', 'frame'] },
  student: { floor: 'I_VINYL', fcol: '#c8b898', wall: '#eeece6', bed: 'futon', living: 'desk', curtain: ['#3a5a8a', '#8a8a86'], decals: ['poster', 'poster', 'sticker', 'flyer'], amb: 0.95 },
  studio: { floor: 'I_WOODFLOOR', fcol: '#d8c4a8', wall: '#f2f0ea', bed: 'bed', living: 'small', curtain: ['#c8d0d8', '#e8e0c8'], decals: ['frame', 'poster'] },
  y2k: { floor: 'I_CARPET', fcol: '#f0c8e0', wall: '#e8c8f0', bed: 'bed', bedCol: '#ff8ac8', living: 'y2k', curtain: ['#c8a8f8', '#a8e8f8'], decals: ['sticker', 'poster', 'stickers'], amb: 1.0, light: '#ffd8f8' },
  rundown: { floor: 'I_VINYL', fcol: '#8a8070', wall: '#c8c0a8', bed: 'mattress', living: 'mess', curtain: ['#6a6a5a'], decals: ['stain', 'peel', 'crack', 'poster'], amb: 0.65, light: '#ffe0a0', dim: true },
  condo: { floor: 'I_WOODFLOOR', fcol: '#e0ccb0', wall: '#f6f6f2', bed: 'double', living: 'sofa', dining: 4, island: true, part: 'plaster', curtain: ['#d8d4cc'], decals: ['frame'], amb: 1.1 },
  penthouse: { floor: 'I_MARBLE', fcol: '#f0ece6', wall: '#f4f2ee', bed: 'double', living: 'lux', dining: 6, island: true, part: 'plaster', curtain: ['#e8e4dc'], decals: ['frame'], amb: 1.1, wide: true },
  rooftop: { floor: 'I_WOODFLOOR', fcol: '#c8a878', wall: '#f0eee6', bed: 'bed', living: 'plants', curtain: ['#e8e0c8'], decals: ['poster', 'frame'], wide: true, string: true },
  suite: { floor: 'I_CARPET', fcol: '#8a7a68', wall: '#e8e0d0', bed: 'hotel', living: 'suite', curtain: ['#c8b898'], decals: ['frame'], amb: 1.0 },
  artist: { floor: 'I_CONCRETE', fcol: '#b8b4ac', wall: '#f4f2ee', bed: 'mattress', living: 'easels', curtain: ['#e8e4dc'], decals: ['frame', 'poster', 'stain'], amb: 1.1 },
  gamer: { floor: 'I_CARPET', fcol: '#2a2a3a', wall: '#3a3a4a', bed: 'bed', bedCol: '#2a2a3a', living: 'gaming', curtain: ['#1a1a1a'], decals: ['poster', 'poster', 'sticker'], amb: 0.7, light: '#c8b8ff' },
  loft: { floor: 'I_CONCRETE', fcol: '#a8a49c', wall: '#d8d4cc', wallL: 'CONCRETE', bed: 'double', living: 'loft', dining: 4, island: true, flat: true, curtain: ['#5a5a58'], decals: ['frame', 'poster'], amb: 1.0 },
};

function mode(ib) { const t = ib.T || {}; return HM[t.mode] ? t.mode : 'studio'; }

export function homeStyle(ib) {
  const M = HM[mode(ib)];
  return style(ib,
    { floor: M.flat ? L[M.floor] : L.TILE_SMALL, floorCol: M.flat ? M.fcol : '#a8a098', floorTile: M.flat ? undefined : 1, wall: L[M.wallL || 'I_PLASTER'], wallCol: M.wall, ceil: L.I_PLASTER, ceilCol: M.dim ? '#d8d0c0' : '#f4f2ec', skirt: M.floor === 'I_TATAMI' ? '#6a4a30' : '#e8e4dc' },
    null,
    { steel: '#5a6068', swing: 'wood', wood: '#8a6a4a' }, M.amb ?? 0.95, 'wood');
}

// a ceiling lamp on the room's switch
function lamp(ib, x, z, col, i = 1.3, kind = 'disc') {
  const r = ib.r, cl = ib.at(x, z, 0, r.y1);
  if (kind === 'bulb') {
    ib.m(L.PAINT).hex('#2a2a2a'); ib.mb.box(-0.006, -0.45, -0.006, 0.006, 0, 0.006);
    ib.tb('lamps').mat(L.WHITE, 2.0, F_ALWAYS, 0).hex(col).blob(0, -0.5, 0, 0.05, 0.06, 0.05, 6, 4, 0, 1);
  } else if (kind === 'pendant') {
    ib.m(L.PAINT).hex('#2a2a2a'); ib.mb.box(-0.005, -0.6, -0.005, 0.005, 0, 0.005);
    ib.m(L.METAL).hex('#2a2a2a'); ib.mb.cyl(0, -0.78, 0, 0.2, 0.06, 0.18, 12, 0);
    ib.tb('lamps').mat(L.WHITE, 1.8, F_ALWAYS, 0).hex(col).cyl(0, -0.785, 0, 0.17, 0.17, 0.004, 12, 2);
  } else {
    ib.m(L.PAINT).hex('#f4f2ec'); ib.mb.cyl(0, -0.09, 0, 0.3, 0.32, 0.08, 16, 2);
    ib.tb('lamps').mat(L.WHITE, 1.8, F_ALWAYS, 0).hex(col).cyl(0, -0.095, 0, 0.29, 0.29, 0.006, 16, 2);
  }
  cl.light(0, kind === 'disc' ? -0.35 : -0.9, 0, col, i, 6);
  cl.end();
}
// a partition across the room at z, with an opening (sliding doors pushed aside) at ox
function partition(ib, z, ox, kind) {
  const r = ib.r, H = r.y1 - r.y0, ow = 1.2, x0 = ox - ow / 2, x1 = ox + ow / 2;
  const jp = kind === 'fusuma';
  const col = jp ? '#f0e8d4' : '#f2f0ea', lay = jp ? L.PAINT : L.I_PLASTER;
  ib.home();
  for (const [a, b] of [[r.x0, x0], [x1, r.x1]]) {
    if (b - a < 0.02) continue;
    ib.m(lay).hex(col); ib.mb.box(a, r.y0, z - 0.05, b, r.y1, z + 0.05, { sides: 15 });
    ib.solid(a, r.y0, z - 0.05, b, r.y1, z + 0.05);
    if (jp) {
      // fusuma panels: dark frames and small round pulls
      ib.m(L.WOOD).hex('#3a2a1a');
      for (let x = a; x < b - 0.05; x += 0.9) { ib.mb.box(x, r.y0, z + 0.05, x + 0.03, r.y0 + 1.8, z + 0.06); ib.mb.box(x, r.y0 + 1.77, z + 0.05, Math.min(b, x + 0.9), r.y0 + 1.8, z + 0.06); }
    }
  }
  // the lintel over the opening
  ib.m(jp ? L.WOOD : lay).hex(jp ? '#5a4030' : col); ib.mb.box(x0, r.y0 + Math.min(1.8, H - 0.3), z - 0.05, x1, r.y1, z + 0.05, { sides: 15 });
  ib.solid(x0, r.y0 + Math.min(1.8, H - 0.3), z - 0.05, x1, r.y1, z + 0.05);
  // keep the way through clear
  ib.take(x0, z - 0.5, x1, z + 0.5);
}

// a bed or futon w wide, head against the wall at z (local +z runs down the bed); its seat
// is on the open side (side = +1: +x, -1: -x)
function bedBox(ib, x, z, w, kind, col, side, o = {}) {
  const p = ib.at(x, z, 0), mb = ib.mb, hw = w / 2, d = 2.0, raised = kind !== 'futon';
  if (raised) {
    ib.m(L.WOOD).hex(o.frame || '#6a4a30');
    mb.box(-hw, 0, 0, hw, 0.3, d, { sides: 15 });
    if (!o.noHead) mb.box(-hw, 0, 0, hw, 0.75, 0.05, { sides: 15 });
  }
  const y0 = raised ? 0.3 : 0;
  ib.m(L.PAINT).hex('#f4f2ee');
  mb.rbox(-hw + 0.02, y0, 0.05, hw - 0.02, y0 + 0.12, d - 0.02, 0.04, 2, 0.03, true);
  ib.m(L.PAINT).hex(col);
  mb.rbox(-hw + 0.03, y0 + 0.12, 0.5, hw - 0.03, y0 + 0.2, d - 0.04, 0.05, 2, 0.04, true);
  ib.m(L.PAINT).hex('#e8e8f0');
  const np = w > 1.4 ? 2 : 1;
  for (let k = 0; k < np; k++) { const px = np === 1 ? 0 : (k - 0.5) * w * 0.48; mb.rbox(px - 0.27, y0 + 0.12, 0.08, px + 0.27, y0 + 0.22, 0.42, 0.05, 2, 0.04, true); }
  if (raised) p.solid(-hw, 0, 0, hw, 0.45, d);
  p.take(-hw, 0, hw, d);
  if (!o.noSeat) p.seat(side * (hw - 0.3), d * 0.55, y0 + 0.2, side * PI / 2, { out: 0.65, label: kind === 'futon' ? 'Sit on the futon' : 'Sit on the bed' });
  p.end();
}

function bedAt(ib, M, x, z, a, side = 1) {
  const rng = ib.rng, col = M.bedCol || rng.pick(['#e8d0b8', '#c8d8e8', '#e8e0c8', '#3a4a6a', '#8a8a86', '#c8a8a8']);
  const fits = (w) => { const q = ib.free(x - w / 2, z, x + w / 2, z + 2.05, 0.1); return q; };
  if ((M.bed === 'double' || M.bed === 'hotel') && fits(2.0)) {
    bedBox(ib, x, z, 1.8, 'bed', M.bed === 'hotel' ? '#f8f8f6' : col, side, { frame: M.bed === 'hotel' ? '#5a4030' : '#8a6a4a', noHead: true });
    const hp = ib.at(x, z, a);
    bx(ib, L.WOOD, M.bed === 'hotel' ? '#5a4030' : '#8a6a4a', -1.0, 0, 0, 1.0, 1.1, 0.06, { sides: 15 });
    if (M.bed === 'hotel') bx(ib, L.PAINT, '#8a2a2a', -1.0, 0.52, 1.3, 1.0, 0.535, 1.7);
    hp.end();
    for (const s of [-1, 1]) if (ib.free(x + s * 1.3 - 0.22, z, x + s * 1.3 + 0.22, z + 0.45)) {
      P.cabinet(ib, x + s * 1.3, z, a, 0.42, 0.5, 0.4, '#8a6a4a');
      const lp = ib.at(x + s * 1.3, z + 0.2, a, ib.r.y0 + 0.5); ib.m(L.PAINT).hex('#e8e0d0'); ib.mb.cyl(0, 0, 0, 0.06, 0.06, 0.25, 8, 1); ib.mb.cyl(0, 0.25, 0, 0.14, 0.1, 0.18, 10, 0); lp.light(0, 0.3, 0.1, '#ffe8c8', 0.35, 2, { grp: 'lamp' }); lp.end();
    }
    return 2.2;
  }
  if (M.bed === 'bunk' && fits(1.05)) {
    bedBox(ib, x, z, 1.0, 'futon', col, side, { noSeat: true });
    const p = ib.at(x, z, a);
    ib.m(L.METAL).hex('#3a3a3a');
    for (const [px, pz] of [[-0.5, 0.02], [0.5, 0.02], [-0.5, 1.98], [0.5, 1.98]]) ib.mb.box(px - 0.025, 0, pz - 0.025, px + 0.025, 1.75, pz + 0.025);
    ib.m(L.WOOD).hex('#8a6a4a'); ib.mb.box(-0.5, 1.15, 0, 0.5, 1.2, 2.0, { sides: 15, bottom: true });
    ib.m(L.PAINT).hex(rng.pick(['#3a5a8a', '#8a3a3a', '#5a6a4a'])); ib.mb.box(-0.47, 1.2, 0.5, 0.47, 1.32, 1.96);
    ib.m(L.METAL).hex('#3a3a3a'); ib.mb.box(-0.5, 1.2, 1.96, 0.5, 1.45, 2.0);
    p.solid(-0.55, 1.1, 0, 0.55, 1.75, 2.0);
    for (const px of [-0.5, 0.5]) for (const pz of [0.02, 1.98]) p.solid(px - 0.03, 0, pz - 0.03, px + 0.03, 1.75, pz + 0.03);
    p.end();
    return 1.1;
  }
  if (M.bed === 'mattress' && fits(1.05)) {
    const p = ib.at(x, z, a);
    ib.m(L.PAINT).hex('#d8d0c0'); ib.mb.rbox(-0.5, 0, 0.02, 0.5, 0.2, 2.0, 0.05, 2, 0.04, true);
    ib.m(L.PAINT).hex(rng.pick(['#6a6a5a', '#5a4a3a', '#3a4a5a'])); ib.mb.blob(0.1, 0.25, 1.2, 0.45, 0.08, 0.6, 8, 4, 0.3, 3);
    ib.m(L.PAINT).hex('#e8e4dc'); ib.mb.rbox(-0.3, 0.2, 0.08, 0.3, 0.3, 0.42, 0.05, 2, 0.04, true);
    p.take(-0.5, 0, 0.5, 2.0);
    p.seat(0, 1.1, 0.22, PI / 2, { out: 0.7, label: 'Sit on the mattress' });
    p.end();
    return 1.1;
  }
  if (fits(1.05)) { bedBox(ib, x, z, 1.0, M.bed === 'futon' ? 'futon' : 'bed', col, side); return 1.1; }
  return 0;
}

function tvSet(ib, w, t0, t1, o = {}) {
  return run(ib, w, t0, t1, o.w ?? 1.2, 0.45, (x, z, a) => {
    P.cabinet(ib, x, z, a, o.w ?? 1.2, 0.45, 0.42, o.col || '#6a4a30');
    if (o.crt) { const p = ib.at(...pt(x, z, a, 0, 0.05), a, ib.r.y0 + 0.45); bx(ib, L.PAINT, o.crtCol || '#c8c8c4', -0.3, 0, 0, 0.3, 0.48, 0.42, { sides: 15 }); ib.m(L.WHITE, 0.9, F_ALWAYS).hex('#8ac0e8'); P.faceZ(ib.mb, -0.24, 0.07, 0.24, 0.4, 0.421, 0, 0, 1, 1); p.item(0, 0.25, 0.9, { label: 'Watch TV', text: o.text || 'A variety show: comedians tasting curry and shouting. The picture rolls now and then.', r: 0.9 }); p.end(); }
    else P.tv(ib, ...pt(x, z, a, 0, 0.12), a, 0.45, o.tvw ?? 0.9, 'tv');
  }, { max: 1 });
}

export function homeFill(ib) {
  const r0 = ib.r, rng = ib.rng, m = mode(ib), M = HM[m], t = ib.T || {};
  const { d, W, D, left } = geo(ib);
  const ks = left ? 'r' : 'l', bs0 = left ? 'l' : 'r';
  const dc = (d.x0 + d.x1) / 2;
  // ---------------------------------------------------------------- genkan
  const gz = r0.z1 - (D > 5 ? 1.0 : 0.85);
  const fy = r0.y0 + (M.flat ? 0 : 0.12);
  if (!M.flat) {
    ib.home();
    ib.m(L[M.floor]).hex(M.fcol);
    ib.mb.flat(r0.x0, r0.z0, r0.x1, gz, fy, M.floor === 'I_TATAMI' ? 1.8 : 2);
    ib.m(L.WOOD).hex(M.floor === 'I_TATAMI' ? '#5a3a20' : '#6a4a30'); ib.mb.wall(r0.x1, gz, r0.x0, gz, r0.y0, fy, 0, 0, 1, 1);
    ib.mb.box(r0.x0, fy - 0.03, gz - 0.06, r0.x1, fy + 0.005, gz, { sides: 4 });
    ib.solid(r0.x0, r0.y0 - 0.02, r0.z0, r0.x1, fy, gz);
  } else {
    // a doormat and a coat stand instead
    const mp = ib.at(dc, r0.z1 - 0.5, 0); bx(ib, L.PAINT, '#3a3028', -0.45, 0, -0.3, 0.45, 0.01, 0.3); mp.end();
  }
  ib.take(d.x0 - 0.3, gz, d.x1 + 0.3, r0.z1);
  // shoes, a shoe cupboard, slippers on the step
  const scx = left ? Math.min(r0.x1 - 0.25, d.x1 + 0.3) : Math.max(r0.x0 + 0.25, d.x0 - 0.3);
  if (Math.abs(scx - dc) > 0.6) P.cabinet(ib, ...wallAt(ib, left ? 'r' : 'l', r0.z1 - 0.5), 0.8, M.bed === 'hotel' ? 0.5 : 0.9, 0.35, m === 'rundown' ? '#8a8070' : '#c8b898', { text: m === 'sharehouse' ? 'Eleven pairs of shoes for five people. A note: "Whose are the yellow boots?"' : m === 'family' ? 'School shoes, sandals, a football, an umbrella with a cartoon frog on it.' : 'Shoes, an umbrella, a toolbox and a bag of rock salt for winter.', label: 'Shoe cupboard' });
  const nShoes = m === 'sharehouse' ? 5 : m === 'family' ? 4 : m === 'rundown' ? 3 : 1;
  for (let k = 0; k < nShoes; k++) {
    const sx = dc + (k - (nShoes - 1) / 2) * 0.28 + rng.range(-0.05, 0.05);
    if (sx < r0.x0 + 0.15 || sx > r0.x1 - 0.15) continue;
    const sh = ib.at(sx, r0.z1 - 0.5 - rng.range(0, 0.25), PI + rng.range(-0.4, 0.4));
    const sc = rng.pick(['#2a2a2a', '#e8e4dc', '#6a4a30', '#c83028', '#2a4a8a']);
    for (const s of [-1, 1]) bx(ib, L.PAINT, sc, s * 0.06 - 0.04, 0, -0.12, s * 0.06 + 0.04, 0.08, 0.12);
    sh.end();
  }
  if (!M.flat && M.bed !== 'mattress') { const sp = ib.at(dc, gz - 0.25, 0, fy); for (const s of [-1, 1]) bx(ib, L.PAINT, rng.pick(['#c8b8a8', '#3a5a8a', '#e8c8c8']), s * 0.07 - 0.045, 0, -0.12, s * 0.07 + 0.045, 0.03, 0.12); sp.end(); }
  // the rest stands on the raised floor
  ib.r = Object.assign({}, r0, { y0: fy });
  const r = ib.r, H = r.y1 - r.y0;
  P.lightSwitch(ib, ...wallAt(ib, left ? 'l' : 'r', r0.z1 - 0.35), 'main');
  // ---------------------------------------------------------------- big homes: a bedroom behind sliding doors
  const big = M.part && D >= 7.6 && W >= 3.6;
  const pz = big ? r.z0 + Math.min(3.2, D * 0.38) : null;
  const pox = big ? (left ? r.x1 - 1.1 : r.x0 + 1.1) : 0;
  if (big) partition(ib, pz, pox, M.part);
  const bz1 = big ? pz - 0.06 : r.z0 + Math.min(D * 0.5, 3.2);
  // ---------------------------------------------------------------- kitchen and bath by the entrance
  const kz = gz - 0.1;
  const kw = Math.min(M.island || W > 5 ? 2.4 : 1.8, (gz - (bz1 + 0.6)) * 0.9);
  // (neither may stand in the way in: a lane straight on from the door)
  const lane = (x0, x1) => x1 > d.x0 - 0.3 && x0 < d.x1 + 0.3;
  if (kw >= 1.4 && W > 2.4 && !lane(ks === 'l' ? r.x0 : r.x1 - 0.7, ks === 'l' ? r.x0 + 0.7 : r.x1)) {
    P.kitchenette(ib, ...wallAt(ib, ks, kz - kw / 2), kw, { col: m === 'y2k' ? '#f8c8e8' : m === 'condo' || m === 'penthouse' ? '#f4f4f2' : m === 'gamer' ? '#2a2a2a' : m === 'rundown' ? '#c8c0a0' : rng.pick(['#e8e4dc', '#c8d0d4', '#e8dcc8']) });
    const fz = kz - kw - 0.32;
    if (fz - 0.3 > bz1 + 0.3) P.smallFridge(ib, ...wallAt(ib, ks, fz), m === 'family' || m === 'condo' || m === 'penthouse' || m === 'sharehouse' || m === 'loft' ? 1.8 : 1.2);
  }
  const bw = Math.min(1.4, W * 0.4), bd = 1.6;
  let bs = bs0;
  if (lane(bs === 'l' ? r.x0 : r.x1 - bw, bs === 'l' ? r.x0 + bw : r.x1)) bs = bs === 'l' ? 'r' : 'l';
  if (W > 3.0 && gz - bd > bz1 + 1.4 && !lane(bs === 'l' ? r.x0 : r.x1 - bw, bs === 'l' ? r.x0 + bw : r.x1)) {
    const bx0 = bs === 'l' ? r.x0 : r.x1 - bw, bx1 = bx0 + bw, bzz1 = gz, bz0 = bzz1 - bd;
    if (ib.free(bx0, bz0, bx1, bzz1)) {
      const p = ib.at(0, 0, 0);
      ib.m(L.I_PLASTER).hex(M.wall);
      ib.mb.box(bx0, fy, bz0, bx1, r.y1, bz0 + 0.06, { sides: bs === 'l' ? 1 | 2 : 1 | 8, bottom: false, top: false });
      ib.mb.box(bs === 'l' ? bx1 - 0.06 : bx0, fy, bz0, bs === 'l' ? bx1 : bx0 + 0.06, r.y1, bzz1, { sides: bs === 'l' ? 2 : 8, top: false });
      p.end();
      ib.solid(bx0, fy, bz0, bx1, r.y1, bzz1);
      ib.take(bx0, bz0, bx1, bzz1);
      const bt = { family: 'A bath full of toys, a step stool, four toothbrushes in a cup.', oldhouse: 'A deep wooden tub with a lid, a little stool and a bucket.', elderly: 'A deep tub with a hand rail, a bath chair, a pink towel folded just so.', sharehouse: 'A rota on the mirror: "Bathroom: week 3 = YOU". Five shampoos, all different.', rundown: 'Black mould in the grout, a dripping tap, a hair dryer with tape round the cord.', penthouse: 'A rain shower behind glass and a tub by a window. It smells of hinoki.', suite: 'Little bottles of shampoo in a row, a folded bath robe, two kinds of towels.', y2k: 'Glitter gel, a pink razor, a fluffy bathmat and a butterfly clip on the mirror.' };
      wallDoor(ib, ...(bs === 'l' ? [bx1, (bz0 + bzz1) / 2, PI / 2] : [bx0, (bz0 + bzz1) / 2, -PI / 2]), { w: 0.65, col: m === 'gamer' ? '#3a3a4a' : '#f0ece4', label: 'Bathroom', text: bt[m] || rng.pick(['A unit bath: tub, toilet and sink in one moulded plastic room. A rubber duck on the tub edge.', 'The bathroom fan is running. Shampoo, a razor, a towel on the door hook.']) });
    }
  }
  // ---------------------------------------------------------------- the window, the AC, the curtains
  const ww = Math.min(W - 0.8, M.wide ? W - 0.6 : 1.8);
  if (M.shoji) {
    const sp = ib.at((r.x0 + r.x1) / 2, r.z0, 0);
    ib.m(L.WOOD).hex('#8a6a4a'); ib.mb.box(-ww / 2, 0.6, 0, ww / 2, 0.64, 0.06); ib.mb.box(-ww / 2, 1.9, 0, ww / 2, 1.94, 0.06);
    ib.m(L.SHOJI ?? L.PAINT, 0.5, F_ALWAYS).hex('#fff4e0'); P.faceZ(ib.mb, -ww / 2, 0.64, ww / 2, 1.9, 0.03, 0, 0, Math.max(1, Math.round(ww / 0.9)), 1);
    sp.end();
  } else if (M.curtain) windowOn(ib, (r.x0 + r.x1) / 2, r.z0, 0, ww, M.wide ? Math.min(H - 0.5, 1.9) : 1.15, M.wide ? 0.3 : 0.85, { curtain: m === 'rundown' ? null : rng.pick(M.curtain), blind: m === 'rundown' || m === 'gamer', frame: m === 'penthouse' || m === 'condo' ? '#2a2a2a' : '#c8c8c4', pane: '#d8e2e8' });
  if (M.wide && D > 4.5) { const sd = left ? 'r' : 'l', [t0, t1] = span(ib, sd); if (t1 - t0 > 2.4) windowOn(ib, ...wallAt(ib, sd, r.z0 + Math.min(1.6, (bz1 - r.z0) / 2)), Math.min(1.8, bz1 - r.z0 - 0.4), Math.min(H - 0.5, 1.9), 0.3, { frame: '#2a2a2a', pane: '#d8e2e8' }); }
  if (m !== 'oldhouse') P.airCon(ib, ...wallAt(ib, left ? 'l' : 'r', Math.max(r.z0 + 0.5, bz1 - 1.0)));
  // ---------------------------------------------------------------- sleeping at the back
  const bedS = left ? 'l' : 'r';
  const bedX = bedS === 'l' ? r.x0 + (M.bed === 'double' || M.bed === 'hotel' ? 1.08 : 0.55) : r.x1 - (M.bed === 'double' || M.bed === 'hotel' ? 1.08 : 0.55);
  const open = bedS === 'l' ? 1 : -1;
  bedAt(ib, M, bedX, r.z0 + 0.06, 0, open);
  if (M.bed === 'bunk' && W > 3.4) bedAt(ib, M, bedX + open * 1.25, r.z0 + 0.06, 0, open);
  { const kx = bedS === 'l' ? r.x1 - 0.55 : r.x0 + 0.55; if (m === 'family' && big && W > 4.2 && ib.free(kx - 0.5, r.z0 + 0.06, kx + 0.5, r.z0 + 2.1, 0.1)) bedBox(ib, kx, r.z0 + 0.06, 1.0, 'futon', rng.pick(['#f8d848', '#8ad8f8']), -open); }
  // a wardrobe on the other side of the bedroom
  const wS = bedS === 'l' ? 'r' : 'l';
  run(ib, wS, r.z0 + 0.2, bz1 - 0.2, 0.9, 0.6, (x, z, a) => P.cabinet(ib, x, z, a, 0.9, M.floor === 'I_TATAMI' ? 1.6 : 1.9, 0.55, M.floor === 'I_TATAMI' ? '#5a3a20' : m === 'gamer' ? '#2a2a2a' : '#d8ccb8', { text: { family: 'School uniforms on hangers, a box of baby clothes kept "just in case".', oldhouse: 'A paulownia chest: kimono in paper, mothballs, a fan.', elderly: 'Kimono folded in paper, a box of photographs, a spare futon smelling of sun.', y2k: 'Low-rise jeans, a fluffy jacket, butterfly tops, a dozen tinted sunglasses.', gamer: 'Hoodies, all black. A box of controllers in the bottom.', suite: 'A safe, an iron, two padded hangers and a laundry bag.' }[m] || rng.pick(['Clothes on hangers, a suitcase on top, a box labelled "winter".', 'A futon for guests, folded. A bag of old letters.']), label: 'Wardrobe' }), { max: 1 });
  // ---------------------------------------------------------------- the living room
  const lz0 = big ? pz + 0.4 : bz1 + 0.3, lz1 = gz - 0.3;
  const lzc = (lz0 + lz1) / 2, cx = (r.x0 + r.x1) / 2;
  const mid = (w, dd) => { const x = cx; return W - w >= 1.5 && ib.free(x - w / 2, lzc - dd / 2, x + w / 2, lzc + dd / 2, 0.7) ? [x, lzc] : null; };
  const living = M.living;
  const say = t.say;
  if (living === 'kotatsu') {
    const q = mid(1.4, 1.4);
    if (q) {
      P.lowTable(ib, q[0], q[1], 0.85, 0.85, { kotatsu: true, quilt: rng.pick(['#8a3a3a', '#3a5a7a', '#6a5a3a', '#8a6a3a']) });
      for (const [sx, sz, a] of [[0, 0.75, PI], [0, -0.75, 0], [0.75, 0, -PI / 2]]) P.cushion(ib, q[0] + sx, q[1] + sz, a, rng.pick(['#6a2a2a', '#2a3a5a', '#5a4a2a']));
      const tp = ib.at(q[0], q[1], 0, fy + 0.35); ib.m(L.PAINT).hex('#e88a2a'); for (let k = 0; k < 4; k++) ib.mb.blob(-0.1 + (k % 2) * 0.09, 0.04, -0.05 + (k >> 1) * 0.09, 0.04, 0.035, 0.04, 6, 4, 0.05, k); ib.m(L.WHITE_GLOSS).hex('#5a6a4a'); ib.mb.cyl(0.2, 0, 0.1, 0.05, 0.04, 0.08, 8, 1); tp.end();
      ib.item(q[0], fy + 0.6, q[1] + 0.9, { label: 'The kotatsu', text: m === 'elderly' ? 'Warm underneath. A bowl of mikan, a teapot, the TV guide circled in red pen.' : 'You put your legs under the quilt. It is warm. You may never leave.', r: 1.1 });
    }
    tvSet(ib, ks, lz0, lz1 - 0.2, { crt: m === 'elderly', crtCol: '#8a6a4a', w: 1.0 });
    if (m === 'elderly') {
      // the family altar: a black lacquer cabinet with gold inside, candles and a photo
      run(ib, wS, lz0, lz1, 0.7, 0.45, (x, z, a) => {
        const p = ib.at(x, z, a);
        bx(ib, L.WOOD, '#1a1210', -0.35, 0, 0, 0.35, 1.3, 0.45, { sides: 15 });
        ib.m(L.METAL, 0.5, F_ALWAYS).hex('#d8b050'); P.faceZ(ib.mb, -0.28, 0.6, 0.28, 1.2, 0.451, 0, 0, 1, 1);
        bx(ib, L.PAINT, '#e8e0d0', -0.08, 0.65, 0.46, 0.08, 0.85, 0.47);
        for (const s of [-0.2, 0.2]) { bx(ib, L.PAINT, '#f4f0e8', s - 0.012, 0.55, 0.38, s + 0.012, 0.65, 0.41); glow(ib, '#ffb060', 2.2, s - 0.008, 0.65, 0.39, s + 0.008, 0.68, 0.4); }
        p.light(0, 0.8, 0.6, '#ffb060', 0.35, 1.6, { grp: 'deco' });
        p.solid(-0.35, 0, 0, 0.35, 1.3, 0.45); p.take(-0.35, 0, 0.35, 0.8);
        p.item(0, 0.9, 0.9, { label: 'Family altar', text: 'A photo of a man in a suit, smiling. Rice, a pear, a cup of tea, incense gone to ash.', r: 0.9 });
        p.end();
      }, { max: 1 });
      if (W > 3.2) run(ib, 'b', r.x0 + 0.2, r.x1 - 0.2, 0.7, 0.7, (x, z, a) => { const p = ib.at(x, z, a); bx(ib, L.PAINT, '#6a4a3a', -0.35, 0, 0.1, 0.35, 0.45, 0.75, { sides: 15 }); bx(ib, L.PAINT, '#6a4a3a', -0.35, 0.45, 0, 0.35, 1.15, 0.25, { sides: 15 }); p.seat(0, 0.45, 0.45, 0, { out: 0.6, label: 'Sit in the massage chair' }); p.solid(-0.35, 0, 0, 0.35, 1.15, 0.75); p.take(-0.35, 0, 0.35, 0.75); p.end(); }, { max: 1 });
    }
    if (m === 'oldhouse') run(ib, wS, lz0, lz1, 1.0, 0.45, (x, z, a) => { P.cabinet(ib, x, z, a, 1.0, 1.1, 0.45, '#5a3a20', { text: 'A tansu chest: iron handles, drawers that stick, sewing things and old letters inside.', label: 'Tansu' }); const vp = ib.at(...pt(x, z, a, 0.25, 0.2), a, fy + 1.1); ib.m(L.WHITE_GLOSS).hex('#3a5a6a'); ib.mb.cyl(0, 0, 0, 0.06, 0.08, 0.25, 10, 1); ib.m(L.PAINT).hex('#c83028'); ib.mb.blob(0, 0.32, 0, 0.06, 0.08, 0.06, 6, 4, 0.3, 2); vp.end(); }, { max: 1 });
  } else if (living === 'sofa' || living === 'lux' || living === 'loft') {
    const sw = Math.min(2.2, W - 1.6);
    const q = mid(sw, 2.2);
    if (q && sw >= 1.4) {
      P.sofa(ib, q[0], q[1] + 0.4, PI, sw, { col: living === 'lux' ? '#e8e0d0' : living === 'loft' ? '#5a3a28' : rng.pick(['#8a7a6a', '#4a5a6a', '#c8b89a', '#3a4a3a']), depth: 0.85 });
      P.lowTable(ib, q[0], q[1] - 0.6, Math.min(1.1, sw - 0.4), 0.55, { col: living === 'lux' ? '#2a2a2a' : '#8a6a4a' });
      // the TV across from the sofa, on the partition or the back side of the living room
      const tz = q[1] - 1.5;
      if (ib.free(q[0] - 0.7, tz - 0.45, q[0] + 0.7, tz)) { P.cabinet(ib, q[0], tz - 0.45, 0, 1.4, 0.45, 0.42, living === 'lux' ? '#1a1a1a' : '#6a4a30'); P.tv(ib, q[0], tz - 0.33, 0, 0.45, living === 'lux' ? 1.3 : 1.0, 'tv'); }
    } else tvSet(ib, ks, lz0, lz1);
    if (M.dining) {
      // a dining table by the kitchen
      const dw = M.dining > 4 ? 1.8 : 1.2, dz = lz1 - 0.6, dx = ks === 'l' ? r.x0 + 1.4 : r.x1 - 1.4;
      if (D > 6 && W > 4.4 && ib.free(dx - dw / 2 - 0.5, dz - 0.9, dx + dw / 2 + 0.5, dz + 0.9, 0.2)) {
        const h = P.table(ib, dx, dz, dw, 0.8, { col: living === 'lux' ? '#f4f4f2' : '#a8845a', top: living === 'lux' ? L.I_MARBLE : L.WOOD });
        const n = M.dining > 4 ? 3 : 2;
        for (let k = 0; k < n; k++) { const xx = dx - dw / 2 + dw * (k + 0.5) / n; P.chair(ib, xx, dz - 0.65, 0, living === 'loft' ? 'metal' : 'wood'); P.chair(ib, xx, dz + 0.65, PI, living === 'loft' ? 'metal' : 'wood'); }
        P.tableTop(ib, dx, dz, h, 'cafe');
      }
    }
    if (living === 'lux' && W > 5) run(ib, wS, lz0, lz1, 1.6, 1.6, (x, z, a) => Q.piano(ib, ...pt(x, z, a, 0, 0.9), a + PI), { max: 1 });
    if (living === 'lux') run(ib, wS, lz0, lz1, 1.4, 1.0, (x, z, a) => P.backBar(ib, x, z, a, 1.4, 1.2, 0.9), { max: 1 });
    if (living === 'loft') { run(ib, wS, lz0, lz1, 1.0, 1.6, (x, z, a) => Q.bikeRow(ib, x, z, a, 1.0), { max: 1 }); run(ib, 'b', r.x0 + 0.2, r.x1 - 0.2, 1.4, 0.45, (x, z, a) => { P.cabinet(ib, x, z, a, 1.4, 0.6, 0.42, '#3a2a20'); const tp = ib.at(...pt(x, z, a, -0.3, 0.2), a, fy + 0.6); bx(ib, L.WOOD, '#5a3a20', -0.22, 0, -0.17, 0.22, 0.08, 0.17); ib.m(L.PAINT).hex('#1a1a1a'); ib.mb.cyl(0, 0.08, 0, 0.15, 0.15, 0.005, 16, 1); tp.end(); ib.item(...pt(x, z, a, 0, 0.8), fy + 0.9, { label: 'Record player', text: 'A jazz record, side B, the needle near the end. A stack of sleeves leaning on the speaker.', r: 0.9 }); }, { max: 1 }); }
    if (m === 'family') {
      // the children's corner: a little desk with a school bag, a toy box
      run(ib, wS, lz0, lz1, 0.9, 0.55, (x, z, a) => { Q.desk(ib, x, z, a, { w: 0.9, d: 0.5, mon: 0, col: '#e8c8a0', top: L.PAINT, chair: true, chairStyle: 'plastic', chairCol: '#f0c020', text: 'A school desk with a pencil case, a hiragana workbook and a red leather school bag hung on the side.', label: 'Child\'s desk' }); }, { max: 1 });
      for (let k = 0; k < 6; k++) { const x = rng.range(r.x0 + 0.5, r.x1 - 0.5), z = rng.range(lz0 + 0.2, lz1 - 0.2); if (!ib.free(x - 0.12, z - 0.12, x + 0.12, z + 0.12, 0.1)) continue; const tp = ib.at(x, z, rng.range(0, 6)); ib.m(L.PAINT).hex(rng.pick(['#e83a3a', '#3a8ae8', '#f0c020', '#3ab84a'])); if (k % 2) ib.mb.box(-0.05, 0, -0.05, 0.05, 0.1, 0.05); else ib.mb.blob(0, 0.06, 0, 0.06, 0.06, 0.06, 6, 4, 0, k); tp.end(); }
    }
    if (m === 'sharehouse') {
      run(ib, wS, lz0, lz1, 1.4, 0.05, (x, z, a) => Q.board(ib, x, z, a, 1.2, 0.8, 1.1, 'white'), { max: 1 });
      ib.item(cx, fy + 1.0, lz1 - 0.2, { label: 'House rules', text: say || 'A sheet on the fridge: "Label your food. Quiet after 23:00. Recycling is Tuesday (PET) and Friday (cans)."', r: 1.0 });
      run(ib, 'b', r.x0 + 0.2, r.x1 - 0.2, 1.0, 0.6, (x, z, a) => { const p = ib.at(x, z, a); ib.m(L.METAL).hex('#c8c8c8'); for (let k = 0; k < 5; k++) ib.mb.box(-0.5, 0.6 + k * 0.18, 0.3, 0.5, 0.61 + k * 0.18, 0.31); for (const s of [-0.5, 0.5]) ib.mb.box(s - 0.01, 0, 0.0, s + 0.01, 1.4, 0.6); for (let k = 0; k < 6; k++) bx(ib, L.PAINT, rng.pick(['#e8e4dc', '#3a5a8a', '#e8c8c8', '#2a2a2a', '#c8d8a8']), -0.45 + k * 0.16, 0.9, 0.29, -0.33 + k * 0.16, 1.35, 0.31, { sides: 15 }); p.solid(-0.52, 0, 0, 0.52, 1.4, 0.6); p.take(-0.52, 0, 0.52, 0.6); p.end(); }, { max: 1 });
    }
  } else if (living === 'desk' || living === 'small') {
    run(ib, wS, lz0 - 0.2, lz1, 1.1, 0.6, (x, z, a) => Q.desk(ib, x, z, a, { w: 1.1, d: 0.55, mon: living === 'desk' ? 1 : 0, lamp: true, chair: true, clutter: true, text: living === 'desk' ? 'A laptop, a stack of textbooks with sticky tabs, a cup noodle with chopsticks still in it.' : 'A laptop, a mug, a plant that needs water.', label: 'Desk' }), { max: 1 });
    const q = mid(0.9, 1.4);
    if (q) { P.lowTable(ib, q[0], q[1], 0.75, 0.55, { col: rng.pick(['#e8e4dc', '#8a6a4a']) }); P.cushion(ib, q[0], q[1] + 0.55, PI, rng.pick(['#6a2a2a', '#2a3a5a', '#5a4a2a'])); }
    tvSet(ib, ks, lz0, lz1 - 0.2, { w: 0.9, tvw: 0.7 });
    if (living === 'desk') {
      run(ib, 'b', r.x0 + 0.2, r.x1 - 0.2, 0.8, 0.3, (x, z, a) => P.bookshelf(ib, x, z, a, 0.8, 1.2, 0.3, { text: 'Textbooks: macroeconomics, kanji drills, a library book three weeks overdue.' }), { max: 1 });
      const gp = wallAt(ib, wS, lz1 - 0.3, 0.15); if (ib.free(gp[0] - 0.2, gp[1] - 0.2, gp[0] + 0.2, gp[1] + 0.2)) { const p = ib.at(gp[0], gp[1], gp[2]); ib.m(L.WOOD).hex('#c8843a'); ib.mb.blob(0, 0.3, 0.06, 0.18, 0.22, 0.06, 8, 5, 0.05, 2); ib.m(L.WOOD).hex('#3a2a1a'); ib.mb.box(-0.025, 0.5, 0.04, 0.025, 1.05, 0.08); p.take(-0.2, -0.1, 0.2, 0.2); p.item(0, 0.6, 0.6, { label: 'Guitar', text: 'An acoustic guitar with one string missing and a capo on the third fret.', r: 0.8 }); p.end(); }
    } else run(ib, 'b', r.x0 + 0.2, r.x1 - 0.2, 1.2, 0.5, (x, z, a) => P.clothesRail(ib, x, z, a, 1.2, 1.5, { wall: true }), { max: 1 });
  } else if (living === 'y2k') {
    const q = mid(1.0, 1.2);
    if (q) {
      // an inflatable chair (see-through pink) and a heart rug
      const rp = ib.at(q[0], q[1], 0); bx(ib, L.PAINT, '#ff6ab8', -0.6, 0, -0.5, 0.6, 0.008, 0.5); rp.end();
      const cp = ib.at(q[0], q[1] - 0.2, 0);
      ib.gl.mat(0).hex('#ff8ad8').alpha(0.55); ib.gl.blob(0, 0.25, 0, 0.42, 0.25, 0.38, 10, 5, 0, 3); ib.gl.blob(0, 0.55, -0.3, 0.42, 0.28, 0.14, 10, 5, 0, 4);
      cp.seat(0, 0, 0.35, PI, { out: 0.6, label: 'Sink into the inflatable chair' });
      cp.solid(-0.42, 0, -0.45, 0.42, 0.6, 0.38); cp.take(-0.45, -0.45, 0.45, 0.45);
      cp.end();
    }
    tvSet(ib, ks, lz0, lz1 - 0.2, { crt: true, crtCol: '#d8d8e8', w: 1.0, text: 'A see-through games console hums under a silver CRT. A memory card says "DO NOT DELETE!!!".' });
    run(ib, wS, lz0, lz1, 0.5, 0.4, (x, z, a) => { const p = ib.at(x, z, a); bx(ib, L.PAINT, '#e8e8f0', -0.25, 0, 0, 0.25, 0.7, 0.4, { sides: 15 }); ib.m(L.METAL).hex('#c8c8d0'); ib.mb.cyl(0, 0.7, 0.2, 0.08, 0.05, 0.06, 10, 1); ib.m(L.WHITE, 1.6, F_ALWAYS).hex('#ff5ac8'); ib.mb.cyl(0, 0.76, 0.2, 0.05, 0.06, 0.28, 10, 1); ib.m(L.METAL).hex('#c8c8d0'); ib.mb.cyl(0, 1.04, 0.2, 0.06, 0.03, 0.06, 10, 1); p.light(0, 0.9, 0.3, '#ff6ad8', 0.4, 2.5, { grp: 'deco' }); p.solid(-0.25, 0, 0, 0.25, 1.1, 0.4); p.take(-0.25, 0, 0.25, 0.4); p.item(0, 0.9, 0.7, { label: 'Lava lamp', text: 'Pink wax rising and falling in purple water. A flip phone charges next to it, covered in rhinestones.', r: 0.8 }); p.end(); }, { max: 1 });
    // a bead curtain across the bedroom side
    const bc = ib.at(cx, bz1 + 0.1, 0); for (let x = -Math.min(0.9, W / 2 - 0.4); x < Math.min(0.9, W / 2 - 0.4); x += 0.06) { ib.m(L.PAINT).hex(['#ff8ad8', '#c8a8f8', '#a8e8f8', '#f8f8f8'][Math.round(x * 50) & 3]); ib.mb.box(x - 0.006, 0.2, -0.006, x + 0.006, H - 0.05, 0.006); } bc.end();
  } else if (living === 'mess') {
    tvSet(ib, ks, lz0, lz1 - 0.2, { crt: true, crtCol: '#3a3a3a', w: 0.8, text: 'The TV is on with the sound off: a horse race, a weather map, then static.' });
    for (let k = 0; k < 7; k++) { const x = rng.chance(0.5) ? r.x0 + 0.32 : r.x1 - 0.32, z = rng.range(lz0, lz1); if (!ib.free(x - 0.3, z - 0.3, x + 0.3, z + 0.3, 0.7)) continue; const p = ib.at(x, z, rng.range(0, 6)); if (k % 3 === 0) { ib.m(L.PAINT).hex('#1a1a1a'); ib.mb.blob(0, 0.22, 0, 0.25, 0.24, 0.22, 7, 5, 0.25, k); p.solid(-0.22, 0, -0.2, 0.22, 0.4, 0.2); p.take(-0.25, -0.25, 0.25, 0.25); } else if (k % 3 === 1) { ib.m(L.METAL).hex(rng.pick(['#c8c8c8', '#d8a840', '#3a6a3a'])); for (let q = 0; q < 4; q++) ib.mb.cyl(rng.range(-0.2, 0.2), 0, rng.range(-0.2, 0.2), 0.033, 0.033, 0.12, 7, 1); } else P.boxes(ib, x, z, rng.range(0, 6), rng.int(1, 2)); p.end(); }
    ib.item(cx, fy + 1.0, lzc, { label: 'Look around', text: say || 'Cigarette burns on the tatami-print vinyl, a calendar three years out of date, a stack of final notices.', r: 1.2 });
  } else if (living === 'plants' || living === 'suite') {
    if (living === 'suite') {
      run(ib, wS, lz0, lz1, 1.1, 0.55, (x, z, a) => Q.desk(ib, x, z, a, { w: 1.1, d: 0.5, mon: 0, col: '#5a4030', top: L.WOOD, chair: true, lamp: true, text: 'A leather folder: room service menu, a city map, a postcard of the hotel at night.', label: 'Writing desk' }), { max: 1 });
      const q = mid(0.9, 0.9); if (q) P.sofa(ib, q[0], q[1] - 0.4, 0, 0.9, { col: '#8a6a4a', depth: 0.8 });
      tvSet(ib, ks, lz0, lz1 - 0.2, { w: 1.2, col: '#5a4030' });
      run(ib, wS, lz0, lz1, 0.8, 0.5, (x, z, a) => { const p = ib.at(x, z, a); ib.m(L.METAL).hex('#c8a050'); for (const s of [-0.35, 0.35]) ib.mb.box(s - 0.015, 0, 0.05, s + 0.015, 0.5, 0.45); ib.m(L.PAINT).hex('#2a2a2a'); ib.mb.rbox(-0.32, 0.5, 0.05, 0.32, 0.75, 0.45, 0.04, 2, 0.03, true); p.solid(-0.38, 0, 0, 0.38, 0.75, 0.5); p.take(-0.38, 0, 0.38, 0.5); p.item(0, 0.8, 0.8, { label: 'Suitcase', text: 'A hard-shell suitcase, half unpacked. Airline tags from two countries.', r: 0.8 }); p.end(); }, { max: 1 });
      ib.item(cx, fy + 1.0, lzc, { label: 'Look around', text: say || 'Turndown service has been: the bed corner folded back, a chocolate on the pillow, slippers by the bed.', r: 1.2 });
    } else {
      const q = mid(0.9, 1.2);
      if (q) { P.lowTable(ib, q[0], q[1], 0.8, 0.55, { col: '#c8a878' }); for (const s of [-1, 1]) P.cushion(ib, q[0], q[1] + s * 0.55, s > 0 ? PI : 0, rng.pick(['#c8843a', '#5a7a4a'])); }
      tvSet(ib, ks, lz0, lz1 - 0.2, { w: 0.9, tvw: 0.7 });
    }
    // plants on every free bit of wall
    for (let k = 0; k < (living === 'plants' ? 8 : 2); k++) { const w = rng.pick(['l', 'r', 'b']), [t0, t1] = span(ib, w); if (t1 - t0 < 0.6) continue; const [x, z] = wallAt(ib, w, rng.range(t0 + 0.3, t1 - 0.3), 0.3); if (ib.free(x - 0.25, z - 0.25, x + 0.25, z + 0.25, 0.6)) P.plant(ib, x, z, rng.range(0.7, 1.2), rng.pick(['leafy', 'tall'])); }
  } else if (living === 'easels') {
    // easels on the half away from the door, a clear way past them on the door side
    const ne = W >= 4.2 ? 2 : 1, ex0 = left ? cx + 0.2 : r.x0 + 0.5, ex1 = left ? r.x1 - 0.5 : cx - 0.2;
    for (let k = 0; k < ne; k++) { const x = ex0 + (ex1 - ex0) * (k + 0.5) / ne, z = lzc + rng.range(-0.3, 0.3); if (W >= 3.0 && ib.free(x - 0.4, z - 0.4, x + 0.4, z + 0.4, 0.2)) Q.easel(ib, x, z, rng.range(-0.4, 0.4), { text: rng.pick(['A half-finished canvas: a woman on a train platform, her face still blank.', 'A big abstract in ochre and blue. The paint is still wet at the edges.']) }); }
    run(ib, ks, lz0, lz1, 1.0, 0.6, (x, z, a) => { const h = P.table(ib, ...pt(x, z, a, 0, 0.3), 0.9, 0.55, { col: '#c8c0b0' }); const tp = ib.at(...pt(x, z, a, 0, 0.3), a, fy + h); for (let q = 0; q < 8; q++) { ib.m(L.PAINT).hex(rng.pick(['#c83028', '#2a4a8a', '#e8c040', '#f4f2ea', '#2a6a3a', '#e87a3a'])); ib.mb.cyl(rng.range(-0.35, 0.35), 0, rng.range(-0.2, 0.2), 0.025, 0.025, rng.range(0.08, 0.15), 6, 1); } tp.end(); }, { max: 1 });
    for (let k = 0; k < 4; k++) { const w = rng.pick([wS, 'b']), [t0, t1] = span(ib, w); if (t1 - t0 < 1) continue; const [x, z, a] = wallAt(ib, w, rng.range(t0 + 0.4, t1 - 0.4), 0.05); const p = ib.at(x, z, a); for (let q = 0; q < 3; q++) bx(ib, L.PAINT, rng.pick(['#f4f2ea', '#e8e0d0', '#c8b89a']), -0.4 + q * 0.04, 0, q * 0.035, 0.4 - q * 0.04, 0.9 - q * 0.12, q * 0.035 + 0.025, { sides: 15 }); p.end(); }
  } else if (living === 'gaming') {
    run(ib, wS, lz0 - 0.2, lz1, 1.6, 0.75, (x, z, a) => {
      Q.desk(ib, x, z, a, { w: 1.6, d: 0.7, mon: 3, col: '#1a1a1a', top: L.PAINT, chair: true, chairStyle: 'office', chairCol: '#c82828', screen: '#4a8aff', glow: '#a04aff', text: say || 'Three monitors, a mechanical keyboard lit like a rainbow, a headset on a stand, four empty energy-drink cans.', label: 'Gaming desk' });
      const p = ib.at(x, z, a); glow(ib, '#a04aff', 2.0, -0.8, 0.72, 0.0, 0.8, 0.74, 0.02); p.light(0, 1.0, 0.4, '#8a4aff', 0.6, 3, { grp: 'deco' }); p.end();
    }, { max: 1 });
    run(ib, ks, lz0, lz1 - 0.2, 0.9, 0.45, (x, z, a) => Q.glassCabinet(ib, x, z, a, 0.9, 1.7, 'figures', { col: '#1a1a1a', back: '#e8e0ff' }), { max: 1 });
    // an LED strip all round the ceiling
    const ls = ib.at(0, 0, 0, r.y1 - 0.06); ib.m(L.WHITE, 2.2, F_ALWAYS).hex('#8a4aff'); ib.mb.box(r.x0 + 0.02, 0, r.z0 + 0.02, r.x1 - 0.02, 0.02, r.z0 + 0.04); ib.mb.box(r.x0 + 0.02, 0, r.z0 + 0.04, r.x0 + 0.04, 0.02, gz); ib.mb.box(r.x1 - 0.04, 0, r.z0 + 0.04, r.x1 - 0.02, 0.02, gz); ls.end();
  }
  if (M.string) { const sp = ib.at(cx, (lz0 + r.z0) / 2, 0, r.y1 - 0.25); for (let k = 0; k < 12; k++) { const x = -W / 2 + 0.3 + (W - 0.6) * k / 11; const y = -0.12 * Math.sin(PI * k / 11); ib.tb('lamps').mat(L.WHITE, 2.0, F_ALWAYS, 0).hex('#ffd890').blob(x, y, 0, 0.03, 0.04, 0.03, 5, 3, 0, k); } sp.light(0, -0.2, 0, '#ffd890', 0.4, 4, { grp: 'deco' }); sp.end(); }
  // ---------------------------------------------------------------- walls, lamps, details
  dressWalls(ib, m === 'rundown' || m === 'student' || m === 'y2k' || m === 'gamer' ? 5 : 2, M.decals, { walls: [wS, 'b'], free: false });
  const lcol = M.light || '#fff4e4';
  const lk = m === 'rundown' ? 'bulb' : m === 'loft' || m === 'condo' || m === 'penthouse' || m === 'artist' ? 'pendant' : 'disc';
  lamp(ib, cx, Math.min(bz1 - 0.5, (r.z0 + bz1) / 2 + 0.4), lcol, m === 'rundown' ? 0.8 : 1.3, lk);
  if (lz1 - lz0 > 1.4) lamp(ib, cx, lzc, lcol, m === 'rundown' ? 0.7 : 1.2, lk);
  const dl = ib.at(dc, r0.z1 - 0.9, 0, r.y1);
  ib.m(L.PAINT).hex('#f4f2ec'); ib.mb.cyl(0, -0.05, 0, 0.12, 0.12, 0.05, 10, 2);
  ib.tb('lamps').mat(L.WHITE, 1.6, F_ALWAYS, 0).hex('#fff0d8').cyl(0, -0.055, 0, 0.11, 0.11, 0.005, 10, 2);
  dl.light(0, -0.3, 0, '#ffe8cc', 0.6, 3.5);
  dl.end();
  P.smokeDetector(ib, cx + 0.4, lzc - 0.3);
  P.outlet(ib, ...wallAt(ib, 'b', r.x0 + 0.4), 0.3);
  if (say && living !== 'mess' && living !== 'suite' && m !== 'sharehouse' && living !== 'gaming') ib.item(dc, fy + 1.3, gz - 0.6, { label: 'Look around', text: say, r: 1.0 });
  void wallRect;
}
