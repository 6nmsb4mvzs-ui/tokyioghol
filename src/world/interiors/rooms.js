// Layouts of the themed kinds of place (themes.js): shops, food, salons, clinics, gyms, booths,
// game parlours, offices, studios, classrooms, counters, stages, lounges, workshops, galleries
// and vending corners. Each kind is an archetype drawn by its theme's mode and look (ib.T).
// Same frame and helpers as layouts.js: x along the street face, z = 0 at the face and negative
// inward, the front wall's inside at r.z1, the back wall at r.z0, the floor at r.y0.
import { L } from '../../gfx/textures.js';
import { F_ALWAYS } from '../../gfx/builder.js';
import * as P from './parts.js';
import * as Q from './parts2.js';
import { geo, entry, wallRect, wallAt, span, run, pt, bx, glow, services, wallDoor, windowOn, dressWalls, shopLights, style, frontCols, track, neonSign, espresso, ticketMachine, waterJug, plinth, kitchen, tables } from './layouts.js';

const PI = Math.PI;

// ---------------------------------------------------------------- shared
function th(ib) { const t = ib.T || {}; return { t, lk: t.look || {}, m: t.mode || '', acc: (t.look && t.look.accent) || '#c82820' }; }
// the room's surfaces from kind defaults (d) under the theme's look
function tstyle(ib, d) {
  const fc = frontCols(ib), rng = ib.rng;
  const S = {
    floor: L[d.floor || 'I_VINYL'], floorCol: d.floorCol || '#e8e6e0', floorTile: d.floorTile,
    wall: L[d.wall || 'I_PLASTER'], wallCol: d.wallCol || '#eeece6', wallTile: d.wallTile,
    ceil: L[d.ceil || 'I_CEILING'], ceilCol: d.ceilCol || '#f4f4f2', skirt: d.skirt === undefined ? '#d8d6d0' : d.skirt, cornice: d.cornice,
  };
  const Fs = { ext: d.ext || fc.ext, extLayer: L.PAINT, frame: d.frame || fc.frame, glassA: d.glassA ?? 0.1, frost: d.frost, window: d.window };
  const look = { frame: d.frame || fc.frame, swing: d.swing || (rng.chance(0.5) ? 'glass' : 'wood'), wood: d.wood || '#5a4030', solid: d.solid, steel: d.steel };
  return style(ib, S, Fs, look, d.amb ?? 1.1, d.snd || 'vinyl');
}
// the far side from the door (for the till, the back office)
const far = (ib) => (geo(ib).left ? 'r' : 'l');
const near = (ib) => (geo(ib).left ? 'l' : 'r');
// a till counter at the back on the far side: returns its counter top height
function till(ib, o = {}) {
  const { r, W, left } = geo(ib), rng = ib.rng, { t, acc } = th(ib);
  const tw = Math.min(o.w ?? 1.8, W * 0.35), tl = left ? r.x1 - tw / 2 - 0.35 : r.x0 + tw / 2 + 0.35;
  const z = o.z ?? r.z0 + 0.9;
  const ch = P.counter(ib, tl, z, 0, tw, 0.55, { top: o.top ?? L.WOOD, topCol: o.topCol || '#c8a878', front: o.front ?? L.PAINT, frontCol: o.frontCol || '#f0ece4' });
  P.register(ib, tl - tw * 0.2, z + 0.45, PI, ch);
  ib.take(tl - tw / 2, r.z0, tl + tw / 2, z);
  if (o.sign !== false) { const p = ib.at(tl, r.z0, 0); bx(ib, L.PAINT, acc, -tw / 2, 2.0, 0, tw / 2, Math.min(2.3, r.y1 - r.y0 - 0.25), 0.03, { sides: 15 }); p.end(); }
  ib.item(tl, r.y0 + 1.0, z + 0.9, { label: o.label || 'Counter', text: o.text || t.say || rng.pick(['A bowl of shop cards and a little bell. Paper bags folded under the till.', 'The clerk looks up and says irasshaimase without stopping what they are doing.']), r: 1.1, buy: o.buy });
  return { x: tl, z, w: tw, h: ch };
}
// the theme's words, on a look-around point just inside the door
function sayItem(ib, z = 1.4) {
  const { t } = th(ib), { r, dc } = geo(ib);
  if (t.say) ib.item(dc, r.y0 + 1.4, r.z1 - z, { label: 'Look around', text: t.say, r: 1.0 });
}
// posters and stickers the theme asks for
function themeWalls(ib, n = 4) {
  const { lk } = th(ib);
  if (lk.decals) dressWalls(ib, n, lk.decals, { free: false });
}
// units of w x d over a band of the room, wherever the floor is still free (with aisles)
// (gap: the walkway between units, at least minGap so the player fits through)
function islands(ib, x0, z0, x1, z1, uw, ud, gap, fn, minGap = 0.85) {
  gap = Math.max(gap, minGap);
  if (x1 - x0 < uw || z1 - z0 < ud) return 0;
  const nx = Math.max(1, Math.floor((x1 - x0 + gap) / (uw + gap))), nz = Math.max(1, Math.floor((z1 - z0 + gap) / (ud + gap)));
  const sx = (x1 - x0 - nx * uw - (nx - 1) * gap) / 2, sz = (z1 - z0 - nz * ud - (nz - 1) * gap) / 2;
  let c = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + sx + i * (uw + gap) + uw / 2, z = z0 + sz + j * (ud + gap) + ud / 2;
    if (!ib.free(x - uw / 2, z - ud / 2, x + uw / 2, z + ud / 2, 0.45)) continue;
    fn(x, z, c++, i, j);
  }
  return c;
}
// along the side and back walls, keeping clear of the front: fn(x, z, a, k, wall)
function walls(ib, ws, uw, dd, fn, o = {}) {
  const r = ib.r;
  let c = 0;
  for (const w of ws) {
    const [t0, t1] = w === 'b' ? [r.x0 + (o.inset ?? 0.15), r.x1 - (o.inset ?? 0.15)] : [r.z0 + (o.back ?? 0.15), r.z1 - (o.front ?? 1.2)];
    c += run(ib, w, t0, t1, uw, dd, (x, z, a, k) => fn(x, z, a, k, w), { gap: o.gap ?? 0.1, max: o.max });
  }
  return c;
}
// two shelf units back to back along x at (x, z)
function gondola(ib, x, z, w, h, o = {}) {
  P.shelfUnit(ib, x, z, 0, w, 0.42, h, o);
  P.shelfUnit(ib, x, z, PI, w, 0.42, h, o);
}
function ceilingLights(ib, kind, o = {}) {
  const { lk } = th(ib), col = o.col || lk.light || '#f8f8ff';
  if (kind === 'down') shopLights(ib, { kind: 'down', sx: o.sx ?? 1.7, sz: o.sz ?? 1.8, col, pts: o.pts ?? 4, i: o.i ?? 1.3, range: o.range ?? 5.5 });
  else if (kind === 'track') { track(ib); shopLights(ib, { kind: 'down', sx: 2.2, sz: 2.2, col, pts: o.pts ?? 3, i: o.i ?? 1.2, range: 5 }); }
  else if (kind === 'pendant') { const { r, W, cz, H } = geo(ib); const n = Math.max(1, Math.round(W / 1.8)); for (let k = 0; k < n; k++) P.pendant(ib, r.x0 + W * (k + 0.5) / n, cz, Math.min(2.2, H - 0.6), { shade: o.shade || 'drum', col: o.shadeCol || '#2a2a2a', light: k % 2 === 0 ? col : false, i: o.i ?? 1.2, range: 4.5 }); }
  else shopLights(ib, { sx: o.sx ?? 2.4, sz: o.sz ?? 2.4, w: o.w ?? 1.2, d: o.d ?? 0.3, col, glow: o.glow ?? 1.8, pts: o.pts ?? 4, i: o.i ?? 1.4 });
}

// ================================================================ store (special shops)
function storeStyle(ib) {
  const { m } = th(ib);
  const dark = m === 'records' || m === 'cameras' || m === 'watches';
  return tstyle(ib, { floor: m === 'books' || m === 'furniture' ? 'I_WOODFLOOR' : 'I_VINYL', wallCol: '#f2f0ea', amb: dark ? 1.0 : 1.2, snd: 'vinyl', frame: dark ? '#2a2a2a' : undefined });
}
// what each shop keeps on its walls and on its floor
const STORE = {
  stack: { wall: 'cubby', mid: 'fold', light: 'panel' },
  sneaker: { wall: 'shoes', mid: 'plinth', light: 'down' },
  resale: { wall: 'shoesCase', mid: 'case', light: 'down' },
  deck: { wall: 'decks', mid: 'case', light: 'track' },
  cases: { wall: 'niche', mid: 'jewel', light: 'down' },
  watches: { wall: 'watchCab', mid: 'jewel', light: 'down', seat: true },
  pharmacy: { wall: 'goods', mid: 'gondola', light: 'panel', tillFront: true, fridge: true },
  computers: { wall: 'boxes', mid: 'desks', light: 'panel' },
  flowers: { wall: 'flowers', mid: 'flowersMid', light: 'down', cooler: true },
  pets: { wall: 'tanks', mid: 'gondola', light: 'panel' },
  books: { wall: 'books', mid: 'bookTable', light: 'panel' },
  stationery: { wall: 'goods', mid: 'goodsTable', light: 'panel' },
  furniture: { wall: null, mid: 'sofaSet', light: 'pendant' },
  electronics: { wall: 'tvs', mid: 'goodsTable', light: 'panel' },
  super: { wall: 'goods', mid: 'gondola', light: 'panel', tillFront: true, fridge: true },
  discount: { wall: 'goodsTall', mid: 'gondolaTall', light: 'panel', tillFront: true },
  hundred: { wall: 'goods', mid: 'gondola', light: 'panel', tillFront: true },
  records: { wall: 'books', mid: 'bins', light: 'down' },
  spray: { wall: 'cans', mid: 'goodsTable', light: 'panel' },
  cameras: { wall: 'cameraCab', mid: 'jewel', light: 'down' },
  games: { wall: 'boxes', mid: 'bins', light: 'panel', crt: true },
  manga: { wall: 'booksTall', mid: 'bookShelfMid', light: 'panel' },
  figures: { wall: 'figureCab', mid: 'gacha', light: 'panel' },
  zines: { wall: 'books', mid: 'bookTable', light: 'down' },
  cds: { wall: 'books', mid: 'binsCd', light: 'panel' },
};
function storeFill(ib) {
  const { r, d, W, D, H, cx, left } = geo(ib), rng = ib.rng, { t, lk, m, acc } = th(ib);
  const S = STORE[m] || STORE.hundred;
  const pal = lk.pal || ['#e8e4dc', '#2a2a30', '#3a5a8a', '#8a2a2a', '#c8b89a', '#4a6a4a', '#d8c8e8'];
  entry(ib, 2.0);
  // the till: at the back, or by the door for the shops people pass through quickly
  if (S.tillFront && W > 4.5) {
    const s = far(ib), tz = r.z1 - 1.6;
    const ch = P.counter(ib, ...wallAt(ib, s, tz, 0.0).slice(0, 2), s === 'l' ? PI / 2 : -PI / 2, 1.8, 0.6, { top: L.PAINT, topCol: '#e8e8e4', frontCol: acc });
    const [x, z] = wallAt(ib, s, tz, 0.35);
    P.register(ib, x, z, s === 'l' ? -PI / 2 : PI / 2, ch);
    ib.take(...wallRect(ib, s, tz, 2.0, 1.0));
    ib.item(...pt(x, z, s === 'l' ? PI / 2 : -PI / 2, 0, 0.9), r.y0 + 1.0, { label: 'Counter', text: t.say || 'A clerk scans, bags and bows in one movement.', r: 1.2 });
  } else till(ib, { topCol: m === 'cases' || m === 'watches' ? '#e8e4dc' : '#c8a878', top: m === 'cases' ? L.I_MARBLE : L.WOOD });
  // walls
  const wallUnit = (x, z, a, k, w) => {
    const h = Math.min(2.1, H - 0.4);
    switch (S.wall) {
      case 'cubby': P.bookshelf(ib, x, z, a, 1.4, h, 0.42, { goods: L.I_CLOTHES, col: '#f4f4f2', text: t.say || 'Folded basics in every colour, in cubbies by size.' }); break;
      case 'shoes': P.shelfUnit(ib, x, z, a, 1.4, 0.36, h, { goods: L.I_SHOES, col: m === 'sneaker' && lk.wallCol === '#2a2a2c' ? '#2a2a2c' : '#f4f4f2', bands: 4, header: { col: acc, glow: 1.4 } }); break;
      case 'shoesCase': Q.glassCabinet(ib, x, z, a, 1.2, h, 'bags', { col: '#1a1a1a', back: '#f4f8ff', text: 'Sneakers in individual cubes, each with a price card in six figures.' }); break;
      case 'decks': Q.deckWall(ib, x, z, a, 1.4, H > 2.9 ? 2 : 1); break;
      case 'niche': for (let q = 0; q < 2; q++) Q.niche(ib, ...pt(x, z, a, (q - 0.5) * 0.7, 0), a, 1.2, rng.pick(['bag', 'object']), '#f4ece0'); ib.take(...wallRect(ib, w, w === 'b' ? x : z, 1.4, 0.4)); break;
      case 'watchCab': Q.glassCabinet(ib, x, z, a, 1.2, h, 'watches', { col: '#3a2a20', back: '#fff4e4' }); break;
      case 'cameraCab': Q.glassCabinet(ib, x, z, a, 1.2, h, 'cameras', { col: '#3a3a3a', back: '#f4f0e8' }); break;
      case 'figureCab': Q.glassCabinet(ib, x, z, a, 1.2, h, 'figures', { col: '#f4f0f8', back: '#f8f4ff' }); break;
      case 'goods': P.shelfUnit(ib, x, z, a, 1.4, 0.45, Math.min(1.8, h), { goods: L.I_GOODS, header: { col: acc, glow: 0 } }); break;
      case 'goodsTall': P.shelfUnit(ib, x, z, a, 1.4, 0.45, Math.min(2.4, H - 0.25), { goods: L.I_GOODS, header: { col: rng.pick(['#f0c020', '#e8382e', '#1d4fbf']), glow: 0.6 } }); break;
      case 'cans': P.shelfUnit(ib, x, z, a, 1.4, 0.3, h, { goods: L.I_DRINKS, col: '#2a2a2a', n: 7 }); break;
      case 'boxes': P.shelfUnit(ib, x, z, a, 1.4, 0.45, h, { goods: L.I_GOODS, band: rng.pick([1, 3]), col: '#e8e8e4' }); break;
      case 'books': P.bookshelf(ib, x, z, a, 1.4, h, 0.32, { col: m === 'records' ? '#3a2a20' : '#8a6a4a', text: m === 'records' ? 'Record sleeves spine-out: jazz, soul, city pop.' : m === 'cds' ? 'CD spines in tight rows, Japanese pressings with obi.' : undefined }); break;
      case 'booksTall': P.bookshelf(ib, x, z, a, 1.4, Math.min(2.4, H - 0.25), 0.32, { col: '#f4f2ec', text: 'Manga volumes in shrink-wrap, series by series, a recommendation card every metre.' }); break;
      case 'tvs': Q.tvWall(ib, x, z, a, 1.8, H > 3.0 ? 3 : 2); ib.take(...wallRect(ib, w, w === 'b' ? x : z, 1.8, 0.3)); break;
      case 'tanks': Q.aquarium(ib, x, z, a, 1.3, 0.55, 0.7); break;
      case 'flowers': Q.flowerStand(ib, x, z, a, 1.4); break;
    }
  };
  if (S.wall) walls(ib, ['l', 'r', 'b'], S.wall === 'tvs' ? 1.8 : S.wall === 'niche' ? 1.4 : 1.4, S.wall === 'flowers' ? 0.75 : 0.5, wallUnit, { gap: S.wall === 'niche' ? 0.5 : 0.08 });
  // a cooler of drinks or flowers on one wall
  if (S.fridge || S.cooler) run(ib, near(ib), r.z0 + 0.3, r.z1 - 1.5, 1.9, 0.75, (x, z, a) => P.fridgeWall(ib, x, z, a, 1.9, Math.min(2.1, H - 0.3), 0.72, S.cooler ? { goods: L.I_GOODS, header: '#e8f4e8', text: 'Roses, lilies and orchids behind glass, kept at five degrees.' } : {}), { max: 1 });
  // the floor
  const mx0 = r.x0 + 1.4, mx1 = r.x1 - 1.4, mz0 = r.z0 + 1.9, mz1 = r.z1 - 2.1;
  const mid = (x, z, k) => {
    switch (S.mid) {
      case 'fold': P.foldTable(ib, x, z, 1.3, 0.75, 'clothes'); break;
      case 'plinth': plinth(ib, x, z); break;
      case 'case': P.displayCase(ib, x, z - 0.3, 0, 1.2, 0.6, 'jewel'); break;
      case 'jewel': P.displayCase(ib, x, z - 0.3, 0, 1.4, 0.6, 'jewel'); break;
      case 'gondola': gondola(ib, x, z, 1.8, 1.5, {}); break;
      case 'gondolaTall': gondola(ib, x, z, 1.8, Math.min(2.0, H - 0.4), { header: { col: rng.pick(['#f0c020', '#e8382e']), glow: 0.5 } }); break;
      case 'desks': { const h = P.table(ib, x, z, 1.4, 0.7, { col: '#e8e8e4', top: L.PAINT }); for (let q = -1; q <= 1; q += 2) { const lp = ib.at(x + q * 0.35, z - 0.15, 0, r.y0 + h); bx(ib, L.PAINT, '#2a2a2c', -0.18, 0, -0.12, 0.18, 0.02, 0.12); bx(ib, L.PAINT, '#2a2a2c', -0.18, 0.02, -0.13, 0.18, 0.24, -0.11); ib.m(L.WHITE, 1, F_ALWAYS).hex('#9ac0e8'); P.faceZ(ib.mb, -0.16, 0.04, 0.16, 0.22, -0.109, 0, 0, 1, 1); lp.end(); } ib.item(x, r.y0 + 1.0, z + 0.7, { label: 'Used laptops', text: 'Second-hand laptops with hand-written spec cards. "Battery: 70%. No scratches (a few)."', r: 1.0 }); break; }
      case 'flowersMid': Q.flowerStand(ib, x, z - 0.35, 0, 1.2); break;
      case 'bookTable': P.foldTable(ib, x, z, 1.3, 0.8, 'goods'); break;
      case 'goodsTable': P.foldTable(ib, x, z, 1.3, 0.8, 'goods'); break;
      case 'sofaSet': { P.sofa(ib, x, z - 0.7, 0, 1.9, { col: rng.pick(['#8a7a6a', '#4a5a6a', '#c8b89a', '#2a3a2a']), depth: 0.85 }); P.lowTable(ib, x, z + 0.55, 1.0, 0.55, { col: '#8a6a4a' }); break; }
      case 'bins': Q.recordBin(ib, x, z - 0.2, 0, 1.3, 'lp'); break;
      case 'binsCd': Q.recordBin(ib, x, z - 0.1, 0, 1.2, 'cd'); break;
      case 'bookShelfMid': gondola(ib, x, z, 1.8, Math.min(1.7, H - 0.6), { goods: L.I_BOOKS, col: '#f4f2ec' }); break;
      case 'gacha': Q.gacha(ib, x, z - 0.2, 0, 3); break;
    }
  };
  const big = S.mid === 'gondola' || S.mid === 'gondolaTall' || S.mid === 'bookShelfMid';
  if (S.mid === 'sofaSet') islands(ib, mx0 - 0.4, mz0, mx1 + 0.4, mz1, 2.0, 2.0, 1.0, mid);
  else islands(ib, mx0, mz0, mx1, mz1, big ? 1.8 : 1.4, big ? 0.85 : 0.8, big ? 1.1 : 1.0, mid);
  // the furniture shop has a dining set, a bed and lamps too
  if (m === 'furniture') {
    run(ib, 'b', r.x0 + 0.3, r.x1 - 0.3, 2.2, 2.2, (x, z) => { const h = P.table(ib, x, z + 1.1, 1.4, 0.8, { col: '#a8845a' }); P.chair(ib, x - 0.35, z + 0.4, 0, 'wood'); P.chair(ib, x + 0.35, z + 0.4, 0, 'wood'); P.chair(ib, x - 0.35, z + 1.8, PI, 'wood'); P.chair(ib, x + 0.35, z + 1.8, PI, 'wood'); P.tableTop(ib, x, z + 1.1, h, 'cafe'); }, { max: 1 });
    walls(ib, ['l', 'r'], 1.2, 2.1, (x, z, a) => P.bed(ib, x, z, a, 'bed', rng.pick(['#e8e4dc', '#c8d0d8', '#d8c8b8'])), { max: 1 });
  }
  if (m === 'sneaker' && rng.chance(0.6)) run(ib, near(ib), r.z0 + 1, r.z1 - 1.6, 0.8, 1.9, (x, z, a) => Q.treadmill(ib, x, z, a), { max: 1 });
  if (S.seat) run(ib, near(ib), r.z1 - 3.2, r.z1 - 1.3, 1.6, 0.8, (x, z, a) => P.sofa(ib, x, z, a, 1.5, { col: '#5a3a28', depth: 0.75 }), { max: 1 });
  if (S.crt) run(ib, 'b', r.x0 + 0.3, r.x1 - 2.6, 1.0, 0.5, (x, z, a) => { P.cabinet(ib, x, z, a, 1.0, 0.7, 0.45, '#3a3a3a'); P.tv(ib, ...pt(x, z, a, 0, 0.1), a, 0.7, 0.6, 'tv'); }, { max: 1 });
  if (m === 'pets') run(ib, 'b', r.x0 + 0.3, r.x1 - 0.3, 2.2, 1.1, (x, z, a) => {
    const p = ib.at(x, z, a);
    for (let k = 0; k < 3; k++) { bx(ib, L.PAINT, '#e8e4dc', -1.05 + k * 0.72, 0, 0, -0.39 + k * 0.72, 0.8, 0.6, { sides: 15 }); ib.gl.mat(0).hex('#e8f0f4').alpha(0.2); P.faceZ(ib.gl, -1.03 + k * 0.72, 0.82, -0.41 + k * 0.72, 1.5, 0.58, 0, 0, 1, 1); ib.m(L.PAINT).hex(rng.pick(['#e8c898', '#f4f0e8', '#8a6a4a', '#2a2a2a'])); ib.mb.blob(-0.72 + k * 0.72, 0.92, 0.3, 0.12, 0.08, 0.16, 7, 4, 0.1, k); }
    glow(ib, '#fff8ec', 1.2, -1.05, 1.5, 0.0, 1.05, 1.55, 0.6);
    p.solid(-1.1, 0, 0, 1.1, 1.55, 0.6); p.take(-1.1, 0, 1.1, 0.6);
    p.item(0, 1.1, 0.9, { label: 'Puppies', text: rng.pick(['A shiba puppy asleep on its back, paws in the air. A card gives its birthday.', 'A toy poodle presses its nose to the glass and wags at you.']), r: 1.2 });
    p.end();
  }, { max: 1 });
  // lights, services, the window display
  ceilingLights(ib, S.light, { i: S.light === 'panel' ? 1.4 : 1.2 });
  services(ib, { cassette: S.light === 'panel' && W > 6 });
  for (const [x0, x1] of [[r.x0 + 0.6, d.x0 - 0.5], [d.x1 + 0.5, r.x1 - 0.6]]) {
    if (x1 - x0 < 0.7) continue;
    const x = (x0 + x1) / 2;
    if (!ib.free(x - 0.35, r.z1 - 1.0, x + 0.35, r.z1 - 0.3)) continue;
    if (m === 'stack' || m === 'sneaker') P.mannequin(ib, x, r.z1 - 0.65, PI, rng.pick(pal));
    else if (m === 'flowers') P.plant(ib, x, r.z1 - 0.6, 1.0, 'leafy');
    else if (m === 'books' || m === 'manga' || m === 'zines') P.foldTable(ib, x, r.z1 - 0.65, Math.min(1.0, x1 - x0), 0.6, 'goods');
  }
  dressWalls(ib, 3, m === 'zines' || m === 'records' ? ['flyer', 'poster', 'sticker'] : ['poster', 'sign', 'frame'], { walls: ['b'], free: false });
  themeWalls(ib, 4);
  sayItem(ib);
  void D; void cx; void left; void t;
}

// ================================================================ food (counter service and themed restaurants)
function foodStyle(ib) {
  const { m } = th(ib);
  return tstyle(ib, { floor: 'I_TILE_WHITE', floorCol: '#d8d4cc', wallCol: '#f2ece0', amb: m === 'bbq' ? 0.9 : 1.15, snd: 'tile', frost: m === 'sushi' || m === 'udon' ? 0.9 : undefined, swing: m === 'sushi' || m === 'udon' ? 'wood' : 'glass' });
}
function foodFill(ib) {
  const { r, d, W, D, H, cx, cz, left } = geo(ib), rng = ib.rng, { t, lk, m, acc } = th(ib);
  entry(ib, 1.8);
  const a2 = lk.accent2 || '#f0c020';
  const say = t.say;
  // the service counter across the back (most of them), with its menu and the kitchen behind
  const back = () => {
    const kd = Math.min(1.5, D * 0.25), cz0 = r.z0 + kd;
    if (W > 3.6 && D > 5) kitchen(ib, r.x0 + 0.1, r.x1 - 0.1, r.z0, cz0, 1);
    const cw = Math.min(W - 0.6, 4.2), ch = P.counter(ib, cx, cz0, 0, cw, 0.6, { top: L.PAINT, topCol: '#e8e8e4', frontCol: acc });
    P.register(ib, cx - cw * 0.3, cz0 + 0.45, PI, ch);
    if (cw > 2.4) P.register(ib, cx + cw * 0.2, cz0 + 0.45, PI, ch);
    ib.take(r.x0, r.z0, r.x1, cz0);
    const mp = ib.at(cx, r.z0, 0);
    ib.m(L.WHITE, 0.9, F_ALWAYS).hex('#ffffff'); P.faceZ(ib.mb, -cw / 2 + 0.2, Math.min(2.05, H - 0.9), cw / 2 - 0.2, Math.min(2.65, H - 0.25), 0.04, 0, 0, 1, 1);
    mp.end();
    P.menuWall(ib, cx, r.z0 + 0.05, 0, Math.min(2.0, H - 0.85), Math.min(cw - 0.4, 2.4), 'board');
    ib.item(cx, r.y0 + 1.0, cz0 + 1.0, { label: 'Order', text: say, r: 1.2, buy: 'food' });
    return cz0 + 0.6;
  };
  let zFront = r.z0 + 0.5;
  switch (m) {
    case 'burger': case 'chicken': case 'dessert': case 'donuts': case 'boba': {
      zFront = back();
      if (m === 'donuts' || m === 'dessert') run(ib, near(ib), zFront + 0.3, r.z1 - 1.8, 1.4, 0.6, (x, z, a) => P.displayCase(ib, x, z, a, 1.4, 0.6, 'cake'), { max: 1 });
      if (m === 'chicken') run(ib, near(ib), zFront + 0.3, r.z1 - 1.8, 1.4, 0.6, (x, z, a) => P.displayCase(ib, x, z, a, 1.4, 0.6, 'hot'), { max: 1 });
      if (m === 'boba') { run(ib, 'l', zFront + 0.4, r.z1 - 1.2, 0.5, 0.5, (x, z, a) => P.stool(ib, ...pt(x, z, a, 0, 0.3), a, 0.75, '#c8c8c8', acc), { max: 2 }); }
      // seating: plastic chairs or booths
      const style = m === 'dessert' ? 'cafe' : 'plastic';
      tables(ib, zFront + 0.6, r.z1 - 1.6, style, 'cafe', W > 5 ? 4 : 2);
      // a counter along the window with stools
      const wz = r.z1 - 0.3;
      for (const [x0, x1] of [[r.x0 + 0.2, d.x0 - 0.6], [d.x1 + 0.6, r.x1 - 0.2]]) {
        if (x1 - x0 < 1.0 || !ib.free(x0, wz - 0.9, x1, wz)) continue;
        const p = ib.at((x0 + x1) / 2, wz, PI);
        bx(ib, L.WOOD, '#c8a878', -(x1 - x0) / 2, 1.0, 0, (x1 - x0) / 2, 1.04, 0.35, { sides: 15, bottom: true });
        p.solid(-(x1 - x0) / 2, 0.98, 0, (x1 - x0) / 2, 1.04, 0.35);
        p.end();
        for (let x = x0 + 0.3; x < x1 - 0.2; x += 0.55) P.stool(ib, x, wz - 0.6, PI, 0.75, '#c8c8c8', a2);
        ib.take(x0, wz - 0.9, x1, wz);
      }
      break;
    }
    case 'sushi': case 'counter': case 'kebab': case 'udon': {
      // one long counter down the room with stools, the kitchen behind it along the side wall
      const s = far(ib), kw = 0.75;
      const cxs = s === 'l' ? r.x0 + kw : r.x1 - kw, a = s === 'l' ? PI / 2 : -PI / 2;
      const len = D - 1.4, czm = r.z0 + 0.2 + len / 2;
      // back counter / kitchen line against the wall
      const kp = ib.at(s === 'l' ? r.x0 : r.x1, czm, a);
      bx(ib, L.METAL, '#b8bcc0', -len / 2, 0, 0, len / 2, 0.9, 0.55, { sides: 15 });
      for (let k = 0; k < Math.floor(len / 0.6); k++) { ib.m(L.METAL).hex(rng.pick(['#c8c8c8', '#3a3a3a'])); ib.mb.cyl(-len / 2 + 0.3 + k * 0.6, 0.9, 0.28, 0.14, 0.14, rng.range(0.05, 0.3), 10, 1); }
      kp.solid(-len / 2, 0, 0, len / 2, 0.9, 0.55);
      kp.emitter('fryer', 0, 1.0, 0.3);
      kp.end();
      if (m === 'kebab') Q.kebabSpit(ib, ...pt(s === 'l' ? r.x0 : r.x1, czm, a, -len / 2 + 0.6, 0), a);
      // the customer counter, its stools facing the cook
      const ch = P.counter(ib, cxs + (s === 'l' ? 0.6 : -0.6), czm, a + PI, len, 0.5, { top: m === 'sushi' ? L.WOOD : L.PAINT, topCol: m === 'sushi' ? '#e8d4b0' : '#e8e4dc', frontCol: m === 'sushi' ? '#d8c4a0' : acc, h: 1.0 });
      if (m === 'sushi') { const sp = ib.at(cxs + (s === 'l' ? 0.6 : -0.6), czm, a + PI, r.y0 + ch); bx(ib, L.METAL, '#c8c8c8', -len / 2 + 0.3, 0, 0.0, len / 2 - 0.3, 0.02, 0.25); ib.m(L.WHITE, 0.5, F_ALWAYS).hex('#e8f4f8'); ib.mb.box(-len / 2 + 0.3, 0.02, 0.02, len / 2 - 0.3, 0.06, 0.23); for (let x = -len / 2 + 0.5; x < len / 2 - 0.4; x += 0.35) { ib.m(L.PAINT).hex(rng.pick(['#f06a4a', '#c82828', '#f4c840', '#e8e0d8', '#e88a6a'])); ib.mb.box(x - 0.1, 0.06, 0.06, x + 0.1, 0.1, 0.19); } ib.gl.mat(0).hex('#e8f0f4').alpha(0.18); P.faceZ(ib.gl, -len / 2 + 0.3, 0.0, len / 2 - 0.3, 0.25, 0.26, 0, 0, 1, 1); sp.end(); }
      if (m === 'udon') { const sp = ib.at(cxs + (s === 'l' ? 0.6 : -0.6), czm, a + PI, r.y0 + ch); bx(ib, L.METAL, '#c8c8c8', -len / 2 + 0.2, -0.05, 0.5, len / 2 - 0.2, -0.02, 0.7); for (let x = -len / 2 + 0.6; x < len / 2 - 0.6; x += 0.4) { ib.m(L.PAINT).hex(rng.pick(['#e8b860', '#c8843a', '#f0d090'])); ib.mb.blob(x, 0.04, 0.2, 0.07, 0.04, 0.07, 6, 4, 0.1, Math.round(x * 10)); } sp.end(); }
      const sx = cxs + (s === 'l' ? 1.15 : -1.15);
      for (let z = r.z0 + 0.6; z < r.z0 + 0.2 + len - 0.3; z += 0.6) P.stool(ib, sx, z, a, 0.75, '#3a3a3a', m === 'sushi' ? '#6a4a30' : acc);
      ib.take(Math.min(sx, cxs) - 0.3, r.z0, Math.max(sx, cxs) + 0.3, r.z0 + 0.2 + len);
      ib.item(sx, r.y0 + 1.1, czm, { label: 'Order', text: say, r: 1.4, buy: 'food' });
      if (m === 'curry' || m === 'counter') ticketMachine(ib, ...wallAt(ib, near(ib), r.z1 - 1.0), );
      waterJug(ib, sx + (s === 'l' ? 0.3 : -0.3), r.z1 - 1.5, a);
      // tables on the other side if the room is wide enough
      if (W > 4.6) tables(ib, r.z0 + 0.4, r.z1 - 1.6, m === 'sushi' || m === 'udon' ? 'wood' : 'plastic', m === 'sushi' ? 'izakaya' : 'diner', 2);
      break;
    }
    case 'kaiten': {
      const len = Math.max(2, Math.min(D - 3.4, 8)), cz1 = r.z0 + 1.0 + len / 2 + 0.6;
      if (W >= 5.5) Q.conveyor(ib, cx, cz1, PI / 2, len, { stool: acc });
      else Q.conveyor(ib, cx, r.z0 + 1.8, 0, Math.max(1.6, W - 3.2), { stool: acc });
      run(ib, 'l', r.z0 + 0.3, r.z1 - 1.4, 1.6, 1.4, (x, z, a) => { const h = P.table(ib, ...pt(x, z, a, 0, 0.55), 0.7, 0.7, { col: '#c8a878' }); void h; }, { max: 0 });
      break;
    }
    case 'bbq': {
      zFront = r.z0 + 0.3;
      islands(ib, r.x0 + 0.3, r.z0 + 0.3, r.x1 - 0.3, r.z1 - 1.7, 1.3, 2.4, 0.6, (x, z) => Q.grillTable(ib, x, z, 0, { seat: rng.pick(['#5a2a2a', '#2a2a2a']) }));
      const s = far(ib);
      run(ib, s, r.z1 - 3.0, r.z1 - 1.0, 1.4, 0.6, (x, z, a) => { const h = P.counter(ib, x, z, a, 1.4, 0.55, { frontCol: '#3a2a20' }); P.register(ib, ...pt(x, z, a, 0.2, 0.4), a + PI, h); }, { max: 1 });
      break;
    }
    case 'pizza': {
      run(ib, 'b', r.x0 + 0.3, r.x1 - 0.3, 1.7, 1.5, (x, z, a) => Q.pizzaOven(ib, x, z, a), { max: 1 });
      const s = far(ib);
      run(ib, s, r.z0 + 0.2, r.z1 - 2.5, 2.0, 0.65, (x, z, a) => { const h = P.counter(ib, x, z, a, 2.0, 0.6, { top: L.I_MARBLE, topCol: '#f0ece6', frontCol: '#2a4a2a' }); const pp = ib.at(...pt(x, z, a, 0, 0.3), a, r.y0 + h); bx(ib, L.PAINT, '#f4e8c8', -0.3, 0, -0.2, 0.3, 0.02, 0.2); pp.end(); }, { max: 1 });
      tables(ib, r.z0 + 2.0, r.z1 - 1.6, 'wood', 'cafe', W > 5 ? 4 : 2);
      ib.item(cx, r.y0 + 1.1, r.z0 + 2.2, { label: 'Order a pizza', text: say, r: 1.4, buy: 'food' });
      break;
    }
    case 'bakery': {
      zFront = back();
      walls(ib, ['l', 'r'], 1.4, 0.55, (x, z, a) => Q.breadShelf(ib, x, z, a, 1.4), { back: zFront - r.z0 + 0.3, front: 1.0 });
      islands(ib, r.x0 + 1.5, zFront + 0.6, r.x1 - 1.5, r.z1 - 2.0, 1.4, 0.8, 1.0, (x, z) => { const h = P.table(ib, x, z, 1.2, 0.7, { col: '#a8845a', h: 0.8 }); const bp = ib.at(x, z, 0, r.y0 + h); for (let k = 0; k < 6; k++) { ib.m(L.PAINT).hex(rng.pick(['#c8843a', '#d89a4a', '#e8b860'])); ib.mb.blob(-0.45 + k * 0.18, 0.05, rng.range(-0.15, 0.15), 0.07, 0.05, 0.07, 6, 4, 0.1, k); } bp.end(); });
      run(ib, near(ib), zFront + 0.2, r.z1 - 1.0, 0.8, 0.4, (x, z, a) => { const p = ib.at(x, z, a); bx(ib, L.METAL, '#c8c8c8', -0.3, 0.85, 0.05, 0.3, 0.88, 0.35); for (let k = 0; k < 4; k++) bx(ib, L.METAL, '#d8d8d8', -0.28, 0.88 + k * 0.012, 0.07, 0.28, 0.885 + k * 0.012, 0.33); ib.m(L.METAL).hex('#c8c8c8'); ib.mb.box(-0.15, 0.88, 0.2, 0.15, 0.9, 0.24); p.end(); }, { max: 1 });
      break;
    }
    default: zFront = back(); tables(ib, zFront + 0.6, r.z1 - 1.6, 'plastic', 'diner', 4);
  }
  // lights and services
  if (m === 'bbq' || m === 'sushi' || m === 'udon') ceilingLights(ib, 'pendant', { shade: m === 'sushi' ? 'paper' : 'drum', shadeCol: m === 'sushi' ? '#fff0d8' : '#2a2a2a', i: 1.2 });
  else if (m === 'pizza' || m === 'dessert') ceilingLights(ib, 'down', { i: 1.2 });
  else ceilingLights(ib, 'panel', { i: 1.4 });
  services(ib, { cassette: W > 6 });
  dressWalls(ib, 3, m === 'kebab' || m === 'burger' ? ['poster', 'sign', 'flyer'] : ['poster', 'frame', 'clock'], { walls: [near(ib)], free: false });
  themeWalls(ib);
  sayItem(ib, 1.3);
  void cz; void left;
}

// ================================================================ salon (hair, barber, nails, tattoo, piercing)
function salonStyle(ib) {
  const { m } = th(ib);
  return tstyle(ib, { floor: m === 'hair' ? 'I_WOODFLOOR' : 'I_VINYL', wallCol: '#f4f2ee', amb: 1.1, snd: 'vinyl', skirt: null });
}
function salonFill(ib) {
  const { r, d, W, D, H, cx, left } = geo(ib), rng = ib.rng, { t, lk, m, acc } = th(ib);
  entry(ib, 1.8);
  // the reception desk by the door and a waiting bench by the window
  const s = far(ib), ns = near(ib);
  run(ib, s, r.z1 - 2.6, r.z1 - 1.0, 1.2, 0.6, (x, z, a) => { const h = P.counter(ib, x, z, a, 1.2, 0.5, { top: L.PAINT, topCol: '#f4f2ee', frontCol: acc }); P.register(ib, ...pt(x, z, a, -0.2, 0.35), a + PI, h); ib.item(...pt(x, z, a, 0, 1.0), r.y0 + 1.0, { label: 'Reception', text: t.say || 'A booking book, a bowl of sweets, a card machine.', r: 1.1, work: { hair: 'hair', barber: 'hair', tattoo: 'ink' }[m] }); }, { max: 1 });
  run(ib, ns, r.z1 - 2.8, r.z1 - 0.9, 1.4, 0.6, (x, z, a) => P.sofa(ib, x, z, a, 1.3, { col: m === 'tattoo' || m === 'piercing' ? '#1a1a1a' : '#c8b8a8', depth: 0.6, arms: false }), { max: 1 });
  // the work places along the side walls
  const zb = r.z0 + 0.2, zf = r.z1 - 3.0;
  if (m === 'hair' || m === 'barber') {
    for (const w of [ns, s]) run(ib, w, zb + (m === 'hair' ? 1.6 : 0.2), zf, 1.0, 1.5, (x, z, a) => Q.salonStation(ib, x, z, a, { bulbs: m === 'hair', chair: m === 'barber' ? '#5a2a20' : '#2a2a2a', shelf: m === 'barber' ? '#c8a878' : '#f4f2ee' }), { gap: 0.25 });
    run(ib, 'b', r.x0 + 0.3, r.x1 - 0.3, 0.8, 1.5, (x, z, a) => Q.washBasin(ib, x, z, a), { max: m === 'hair' ? 3 : 1, gap: 0.2 });
    if (m === 'barber') { const pp = ib.at(...wallAt(ib, ns, r.z1 - 0.6, 0)); for (let k = 0; k < 8; k++) bx(ib, L.PAINT, ['#c82820', '#f4f4f0', '#1d4fbf', '#f4f4f0'][k % 4], -0.06, 1.2 + k * 0.08, 0, 0.06, 1.28 + k * 0.08, 0.12, { sides: 15 }); glow(ib, '#f4f4f0', 1.2, -0.07, 1.12, 0, 0.07, 1.2, 0.13); pp.end(); }
  } else if (m === 'nails') {
    islands(ib, r.x0 + 0.5, zb + 0.4, r.x1 - 0.5, zf, 1.0, 1.9, 0.6, (x, z) => Q.treatment(ib, x, z - 0.35, 0, 'nail'));
    run(ib, 'b', r.x0 + 0.3, r.x1 - 0.3, 1.4, 0.3, (x, z, a) => P.shelfUnit(ib, x, z, a, 1.4, 0.18, 1.8, { goods: L.I_DRINKS, col: '#f8f0f4', n: 8 }), { max: 2 });
  } else {
    // tattoo, piercing: work beds behind curtains at the back, flash and jewellery at the front
    const bz1 = Math.min(r.z0 + 2.6, r.z1 - 3.2);
    run(ib, 'b', r.x0 + 0.3, r.x1 - 0.3, 1.8, 2.1, (x, z, a) => Q.treatment(ib, x, z, a, m === 'tattoo' ? 'tattoo' : 'bed', { col: m === 'tattoo' ? '#1a1a1a' : '#e8e4dc' }), { max: 2, gap: 0.5 });
    if (W > 3) Q.curtain(ib, cx, bz1 + 0.15, 0, Math.min(W - 1.4, 3.5), m === 'tattoo' ? '#1a1a1a' : '#e8e4f0');
    if (m === 'piercing') run(ib, s, bz1 + 0.5, r.z1 - 2.8, 1.4, 0.6, (x, z, a) => P.displayCase(ib, x, z, a, 1.4, 0.6, 'jewel'), { max: 1 });
    for (let k = 0; k < (m === 'tattoo' ? 14 : 6); k++) {
      const w = rng.pick([ns, s]), [t0, t1] = span(ib, w);
      const tt = rng.range(Math.max(t0 + 0.4, bz1 + 0.5), t1 - 1.2), [x, z, a] = wallAt(ib, w, tt, 0.004);
      if (Number.isFinite(tt)) P.wallPoster(ib, x, z, a, rng.range(1.3, 2.1), rng.range(0.3, 0.45), rng.pick(['poster', 'mural']), { frame: '#1a1a1a' });
    }
  }
  if (H > 2.6) neonSign(ib, cx, r.z0, 0, Math.min(2.3, H - 0.5));
  ceilingLights(ib, m === 'tattoo' || m === 'piercing' ? 'down' : 'panel', { i: 1.3 });
  services(ib, {});
  P.plant(ib, ...(left ? [r.x1 - 0.4, r.z1 - 0.5] : [r.x0 + 0.4, r.z1 - 0.5]), 0.9, 'tall');
  themeWalls(ib);
  sayItem(ib);
  void d; void D; void lk;
}

// ================================================================ clinic
function clinicStyle(ib) {
  return tstyle(ib, { floor: 'I_VINYL', floorCol: '#e8eeee', wallCol: '#f4f8f8', amb: 1.2, snd: 'vinyl', ceil: 'I_CEILING', frost: 1.1, swing: 'glass' });
}
function clinicFill(ib) {
  const { r, d, W, D, H, cx, left } = geo(ib), rng = ib.rng, { t, m, acc } = th(ib);
  entry(ib, 1.8);
  const s = far(ib), ns = near(ib);
  // a partition across the back with the doors to the treatment rooms
  const pz = D > 7.5 ? r.z0 + Math.min(3.2, D * 0.4) : null;
  if (pz !== null) {
    const p = ib.at(cx, pz, 0);
    bx(ib, m === 'private' ? L.WOOD : L.I_PLASTER, m === 'private' ? '#a8845a' : '#e8eeee', -W / 2, 0, -0.06, W / 2, H, 0.0, { sides: 15, bottom: false });
    p.solid(-W / 2, 0, -0.06, W / 2, H, 0.0);
    p.end();
    ib.take(r.x0, r.z0, r.x1, pz);
    const nd = Math.max(1, Math.floor(W / 2.2));
    for (let k = 0; k < nd; k++) wallDoor(ib, r.x0 + W * (k + 0.5) / nd, pz, 0, { w: 0.9, col: m === 'private' ? '#c8a878' : '#e8f0f0', window: m !== 'private', sign: 'plaque', label: ['Consultation room', 'Treatment room', 'X-ray', 'Staff only'][k % 4], text: rng.pick(['"In session." Someone coughs behind the door.', 'A nurse slips out and back in with a clipboard.', 'Quiet. A faint beep, then the hum of a machine.']) });
    // a glimpse: the dental chair (or a bed) beside the reception if there is room
  } else if (m === 'dental' || m === 'laser') {
    run(ib, 'b', r.x0 + 0.3, r.x1 - 0.3, 1.6, 2.1, (x, z, a) => Q.treatment(ib, x, z, a, m === 'dental' ? 'dental' : 'bed'), { max: 1 });
  }
  // the reception window and the waiting room
  const rz = (pz ?? r.z0) + 0.15;
  run(ib, s, rz, r.z1 - 1.3, 1.8, 0.75, (x, z, a) => Q.serviceCounter(ib, x, z, a, 1.8, { glass: true, numbers: m !== 'private', text: t.say, label: 'Reception', topCol: m === 'private' ? '#e8e0d4' : '#f4f4f2', numCol: acc }), { max: 1 });
  if (m !== 'private') run(ib, ns, r.z1 - 2.6, r.z1 - 1.0, 0.5, 0.5, (x, z, a) => Q.numberMachine(ib, x, z, a), { max: 1 });
  for (const w of [ns, 'b']) run(ib, w, w === 'b' ? r.x0 + 0.3 : rz + 0.1, w === 'b' ? r.x1 - 0.3 : r.z1 - 2.8, 1.7, 0.65, (x, z, a) => P.sofa(ib, x, z, a, 1.6, { col: m === 'private' ? '#e8dcc8' : rng.pick(['#4ab8c8', '#8ab878', '#c8d0d8']), depth: 0.6, arms: m === 'private' }), { max: 2, gap: 0.4 });
  if (m === 'gp' || m === 'dental') run(ib, 'b', r.x0 + 0.3, r.x1 - 0.3, 1.2, 0.45, (x, z, a) => Q.aquarium(ib, x, z, a, 1.1, 0.5, 0.7), { max: 1 });
  run(ib, ns, rz, r.z1 - 1.0, 0.6, 0.3, (x, z, a) => P.bookshelf(ib, x, z, a, 0.6, 1.2, 0.3, { goods: L.I_BOOKS, text: 'Magazines in plastic covers, a children\'s picture book about teeth.' }), { max: 1 });
  // slippers by the door (take your shoes off) and an umbrella stand
  const sp = ib.at(left ? Math.min(r.x1 - 0.5, d.x1 + 0.7) : Math.max(r.x0 + 0.5, d.x0 - 0.7), r.z1 - 0.35, PI);
  bx(ib, L.WOOD, '#c8b898', -0.4, 0, -0.15, 0.4, 0.5, 0.15, { sides: 15 });
  for (let k = 0; k < 4; k++) bx(ib, L.PAINT, acc, -0.36 + k * 0.19, 0.5, -0.1, -0.2 + k * 0.19, 0.53, 0.1);
  sp.solid(-0.4, 0, -0.15, 0.4, 0.5, 0.15);
  sp.item(0, 0.6, -0.5, { label: 'Slippers', text: 'A rack of guest slippers. A sign: "Please change into slippers."', r: 0.8 });
  sp.end();
  if (m === 'private') { P.plant(ib, cx, rz + 1.0, 1.0, 'tall'); P.pendant(ib, cx, (rz + r.z1) / 2, Math.min(2.2, H - 0.6), { shade: 'globe', light: '#fff4e4', i: 1.0 }); }
  if (m === 'laser') for (let k = 0; k < 6; k++) { const w = rng.pick([ns, 'b']), [t0, t1] = span(ib, w); P.wallPoster(ib, ...wallAt(ib, w, rng.range(t0 + 0.4, t1 - 0.4), 0.004), 1.6, 0.4, 'poster', { frame: '#f4f4f4' }); }
  ceilingLights(ib, m === 'private' ? 'down' : 'panel', { i: 1.4 });
  services(ib, { cassette: true });
  dressWalls(ib, 3, ['notice', 'poster', 'clock'], { walls: [ns], free: false });
  sayItem(ib);
}

// ================================================================ gym
function gymStyle(ib) {
  const { m } = th(ib);
  return tstyle(ib, { floor: m === 'yoga' ? 'I_WOODFLOOR' : 'I_RUBBER', floorCol: '#3a3a3c', wallCol: '#e8e8e4', amb: 1.05, snd: m === 'yoga' ? 'wood' : 'carpet', ceil: 'CONCRETE', ceilCol: '#3a3a3a', skirt: null });
}
function gymFill(ib) {
  const { r, d, W, D, H, cx, cz, left } = geo(ib), rng = ib.rng, { t, m, acc } = th(ib);
  entry(ib, 1.8);
  const s = far(ib), ns = near(ib);
  // lockers and a front desk by the door
  run(ib, ns, r.z1 - 2.6, r.z1 - 0.9, 1.4, 0.45, (x, z, a) => Q.lockers(ib, x, z, a, 1.4, Math.min(1.85, H - 0.3), m === 'boxing' ? '#8a8e92' : '#3a3a3c'), { max: 1 });
  run(ib, s, r.z1 - 2.6, r.z1 - 1.0, 1.2, 0.6, (x, z, a) => { P.counter(ib, x, z, a, 1.2, 0.5, { top: L.PAINT, topCol: '#2a2a2a', frontCol: acc }); ib.item(...pt(x, z, a, 0, 1.0), r.y0 + 1.0, { label: 'Front desk', text: t.say, r: 1.1 }); }, { max: 1 });
  if (m === 'yoga') {
    islands(ib, r.x0 + 0.4, r.z0 + 0.4, r.x1 - 0.4, r.z1 - 2.8, 0.75, 1.9, 0.35, (x, z) => Q.mat(ib, x, z - 0.9, 0, rng.pick(['#8aa878', '#a888c8', '#e8a088', '#6a8ab8', '#d8c8a8'])), 0.3);
    run(ib, 'b', r.x0 + 0.3, r.x1 - 0.3, 1.2, 0.35, (x, z, a) => P.bookshelf(ib, x, z, a, 1.2, 1.0, 0.35, { goods: L.I_GOODS, col: '#c8a878', text: 'Rolled mats, cork blocks, straps and a singing bowl on a cushion.' }), { max: 1 });
    for (const [x, z] of [[r.x0 + 0.4, r.z0 + 0.4], [r.x1 - 0.4, r.z0 + 0.4]]) if (ib.free(x - 0.25, z - 0.25, x + 0.25, z + 0.25)) P.plant(ib, x, z, 1.1, 'tall');
    ceilingLights(ib, 'down', { col: '#ffe8c8', i: 0.9 });
  } else if (m === 'boxing') {
    const rs = Math.min(4.6, W - 1.8, D - 4.6);
    if (rs >= 3.0) Q.ring(ib, cx, r.z0 + 0.5 + rs / 2, rs);
    for (let k = 0; k < 4; k++) { const x = r.x0 + 0.8 + rng.next() * (W - 1.6), z = r.z0 + 0.8 + rng.next() * (D - 3.6); if (ib.free(x - 0.5, z - 0.5, x + 0.5, z + 0.5, 0.2)) Q.heavyBag(ib, x, z, rng.pick(['#8a1a1a', '#1a1a1a', '#2a3a6a'])); }
    walls(ib, [ns], 0.9, 0.1, (x, z, a) => P.mirror(ib, x, z, a, 0.8, 1.8, 0.2), { max: 3, front: 3.0 });
    const cp = ib.at(...wallAt(ib, 'b', cx, 0.004)); bx(ib, L.PAINT, '#1a1a1a', -0.35, 2.1, 0, 0.35, 2.4, 0.06, { sides: 15 }); glow(ib, '#ff3030', 1.8, -0.3, 2.14, 0.06, 0.3, 2.36, 0.065); cp.end();
    ceilingLights(ib, 'panel', { i: 1.3 });
  } else {
    walls(ib, ['b'], 2.4, 1.3, (x, z, a) => Q.squatRack(ib, x, z, a), { max: 2, gap: 0.4 });
    walls(ib, [s], 1.6, 0.6, (x, z, a) => Q.dumbbellRack(ib, x, z, a, 1.6), { max: 2, front: 3.0 });
    walls(ib, [ns], 0.9, 0.1, (x, z, a) => P.mirror(ib, x, z, a, 0.8, 1.9, 0.15), { max: 4, front: 3.0 });
    islands(ib, r.x0 + 1.3, r.z0 + 1.9, r.x1 - 1.3, r.z1 - 3.0, 1.0, 1.4, 0.9, (x, z, k) => (k % 3 === 2 ? Q.treadmill(ib, x, z - 0.6, 0, 'bike') : Q.benchPress(ib, x, z - 0.6, 0)));
    run(ib, 'f', r.x0 + 0.5, d.x0 - 0.6, 0.9, 1.9, (x, z, a) => Q.treadmill(ib, x, z, a), { max: 2 });
    run(ib, 'f', d.x1 + 0.6, r.x1 - 0.5, 0.9, 1.9, (x, z, a) => Q.treadmill(ib, x, z, a), { max: 2 });
    ceilingLights(ib, 'panel', { i: 1.4 });
  }
  services(ib, { cassette: W > 6 });
  dressWalls(ib, 3, m === 'boxing' ? ['poster', 'notice', 'poster'] : ['poster', 'clock'], { walls: [s, 'b'], free: false });
  themeWalls(ib);
  sayItem(ib);
  void cz; void left;
}

// ================================================================ booths (karaoke, net café, manga café, capsule hotel)
function boothsStyle(ib) {
  const { m } = th(ib);
  return tstyle(ib, { floor: m === 'capsule' ? 'I_VINYL' : 'I_LOOP', floorCol: '#5a5a70', wallCol: '#e8e4e0', amb: 0.9, snd: m === 'capsule' ? 'vinyl' : 'carpet', ceil: 'I_CEILING', window: false });
}
function boothsFill(ib) {
  const { r, d, W, D, H, cx, left } = geo(ib), rng = ib.rng, { t, lk, m, acc } = th(ib);
  entry(ib, 1.8);
  const s = far(ib), ns = near(ib);
  // reception by the door
  run(ib, s, r.z1 - 2.8, r.z1 - 0.9, 1.6, 0.6, (x, z, a) => { const h = P.counter(ib, x, z, a, 1.6, 0.55, { top: L.PAINT, topCol: '#2a2a2a', frontCol: acc }); P.register(ib, ...pt(x, z, a, -0.3, 0.4), a + PI, h); ib.item(...pt(x, z, a, 0, 1.0), r.y0 + 1.0, { label: 'Reception', text: t.say, r: 1.1 }); }, { max: 1 });
  const zb = r.z1 - 3.0;
  if (m === 'capsule') {
    walls(ib, ['l', 'r', 'b'], 2.2, 2.0, (x, z, a) => Q.capsules(ib, x, z, a, 2), { front: 3.0, gap: 0.0 });
    run(ib, ns, r.z1 - 2.8, r.z1 - 0.9, 1.4, 0.45, (x, z, a) => Q.lockers(ib, x, z, a, 1.4, Math.min(1.85, H - 0.3)), { max: 1 });
  } else if (m === 'karaoke') {
    // rooms along the walls: partitioned booths with a sofa, a table and a screen
    walls(ib, ['l', 'r', 'b'], 2.4, 2.0, (x, z, a) => {
      const p = ib.at(x, z, a);
      bx(ib, L.PAINT, '#2a1a3a', -1.2, 0, 0, -1.16, Math.min(2.3, H - 0.1), 2.0, { sides: 15 }); bx(ib, L.PAINT, '#2a1a3a', 1.16, 0, 0, 1.2, Math.min(2.3, H - 0.1), 2.0, { sides: 15 });
      p.solid(-1.2, 0, 0, -1.16, 2.3, 2.0); p.solid(1.16, 0, 0, 1.2, 2.3, 2.0);
      ib.m(L.WHITE, 1.3, F_ALWAYS).hex(rng.pick(['#4ad8ff', '#ff6ad8', '#ffd84a', '#8a6aff'])); P.faceZ(ib.mb, -0.7, 1.0, 0.7, 1.8, 0.02, 0, 0, 1, 1);
      bx(ib, L.PAINT, '#151515', -0.75, 0.95, 0.0, 0.75, 1.85, 0.02);
      p.light(0, 1.6, 1.0, rng.pick(['#c88aff', '#ff8ad8', '#8ad8ff']), 0.8, 3, { grp: 'lamp' });
      p.item(0, 1.2, 1.6, { label: 'Sing', text: rng.pick(['You punch in a number. The backing track starts in a key slightly too high for you. You commit anyway.', 'A ballad, then a power anthem. The score at the end says 76. The tambourine did its best.']), r: 1.2 });
      p.end();
      P.sofa(ib, ...pt(x, z, a, 0, 2.0 - 0.0), a + PI, 1.9, { col: rng.pick(['#5a2a6a', '#2a2a5a', '#6a2a3a']), depth: 0.6 });
      P.lowTable(ib, ...pt(x, z, a, 0, 1.0), 1.0, 0.5, { col: '#2a2a2a' });
    }, { front: 3.0, gap: 0.0 });
  } else {
    // net / manga café: booths along the walls, shelves of manga in the middle, a drink bar
    walls(ib, ['l', 'r', 'b'], 1.2, 1.5, (x, z, a, k) => Q.booth(ib, x, z, a, 1.2, 1.5, m === 'mangacafe' && k % 2 ? 'flat' : 'pc', { part: m === 'mangacafe' ? '#6a5a4a' : '#5a6068', chair: m === 'mangacafe' ? '#5a3a28' : '#2a2a3a' }), { front: 3.0, gap: 0.0 });
    if (m === 'mangacafe') islands(ib, r.x0 + 2.2, r.z0 + 2.2, r.x1 - 2.2, zb, 1.8, 0.85, 1.0, (x, z) => gondola(ib, x, z, 1.8, Math.min(1.9, H - 0.6), { goods: L.I_BOOKS, col: '#c8a878' }));
    else islands(ib, r.x0 + 2.2, r.z0 + 2.2, r.x1 - 2.2, zb, 2.4, 1.5, 1.0, (x, z) => { Q.booth(ib, x - 0.6, z - 0.75, 0, 1.2, 1.5, 'pc', {}); Q.booth(ib, x + 0.6, z - 0.75, 0, 1.2, 1.5, 'pc', {}); });
    run(ib, ns, r.z1 - 3.0, r.z1 - 0.9, 1.0, 0.8, (x, z, a) => P.vendingIn(ib, x, z, a), { max: 1 });
    run(ib, ns, r.z1 - 3.2, r.z1 - 1.0, 1.5, 0.6, (x, z, a) => { const h = P.counter(ib, x, z, a, 1.4, 0.55, { top: L.PAINT, topCol: '#e8e8e4' }); espresso(ib, ...pt(x, z, a, -0.3, 0.15), a, h); const sp = ib.at(...pt(x, z, a, 0.35, 0.25), a, r.y0 + h); ib.m(L.METAL).hex('#c8c8c8'); ib.mb.box(-0.15, 0, -0.15, 0.15, 0.45, 0.15); glow(ib, '#f4f8ff', 1.2, -0.12, 0.3, 0.151, 0.12, 0.4, 0.155); sp.end(); ib.item(...pt(x, z, a, 0, 0.9), r.y0 + 1.0, { label: 'Drink bar', text: 'Free refills: melon soda, cola, oolong, a coffee machine, a soft-serve lever.', r: 1.0, buy: 'drink' }); }, { max: 1 });
  }
  // dim corridor light and a few lit downlights
  const col = lk.light || (m === 'karaoke' ? '#d8b8ff' : '#f4f0e8');
  ceilingLights(ib, 'down', { col, i: 1.0, sx: 2.2, sz: 2.2, pts: 3 });
  services(ib, { cassette: W > 6 });
  dressWalls(ib, 3, ['poster', 'notice', 'sign'], { walls: [s], free: false });
  themeWalls(ib);
  sayItem(ib);
  void d; void D; void cx; void left;
}

// ================================================================ parlor (pachinko, bowling, pool, mahjong)
function parlorStyle(ib) {
  const { m } = th(ib);
  return tstyle(ib, { floor: 'I_CARPET', floorCol: '#4a2a3a', wallCol: '#e8e0c8', amb: m === 'pool' ? 0.6 : 1.1, snd: 'carpet', window: false, swing: 'glass' });
}
function parlorFill(ib) {
  const { r, d, W, D, H, cx, left } = geo(ib), rng = ib.rng, { t, m, acc } = th(ib);
  entry(ib, 1.8);
  const s = far(ib), ns = near(ib);
  const counter = (label, text, buy) => run(ib, s, r.z1 - 3.0, r.z1 - 0.9, 1.6, 0.6, (x, z, a) => { const h = P.counter(ib, x, z, a, 1.6, 0.55, { top: L.PAINT, topCol: '#2a2a2a', frontCol: acc }); P.register(ib, ...pt(x, z, a, -0.3, 0.4), a + PI, h); ib.item(...pt(x, z, a, 0, 1.0), r.y0 + 1.0, { label, text, r: 1.1, buy }); }, { max: 1 });
  if (m === 'pachinko') {
    counter('Prize counter', 'Balls are swapped for prizes: lighters, snacks, and little gold-coloured tokens in plastic cases.');
    walls(ib, ['l', 'r', 'b'], 0.55, 1.0, (x, z, a) => Q.pachinko(ib, x, z, a, rng.chance(0.25) ? 'slot' : 'pachinko'), { front: 3.0, gap: 0.0 });
    // back-to-back islands of machines
    const iz0 = r.z0 + 1.6, iz1 = r.z1 - 3.0;
    for (let z = iz0 + 1.0; z < iz1 - 0.9; z += 3.2) {
      const x0 = r.x0 + 1.6, x1 = r.x1 - 1.6, n = Math.floor((x1 - x0) / 0.55);
      if (n < 2 || !ib.free(x0, z - 1.0, x0 + n * 0.55, z + 1.0, 0.3)) continue;
      for (let k = 0; k < n; k++) { const x = x0 + 0.275 + k * 0.55, sl = rng.chance(0.2) ? 'slot' : 'pachinko'; Q.pachinko(ib, x, z, 0, sl); Q.pachinko(ib, x, z, PI, sl); }
    }
    ceilingLights(ib, 'panel', { col: '#fff4e0', i: 1.6, glow: 2.2 });
  } else if (m === 'bowling') {
    counter('Shoe rental', 'Rental shoes in cubbies, sizes 22 to 30. Spray them after, please.');
    const lw = 1.05 + 0.3, n = Math.max(1, Math.min(4, Math.floor((W - 1.6) / lw)));
    const x0 = cx - n * lw / 2 + lw / 2, z0 = r.z1 - 3.4;
    for (let k = 0; k < n; k++) Q.bowlingLane(ib, x0 + k * lw, z0, r.z0 + 0.1);
    // ball returns and the seats at the foot of the lanes
    for (let k = 0; k < n; k++) { const sx = x0 + k * lw; if (ib.free(sx - 0.5, z0 + 0.2, sx + 0.5, z0 + 1.2)) P.sofa(ib, sx, z0 + 1.2, PI, 1.0, { col: acc, depth: 0.6, arms: false }); }
    ib.item(cx, r.y0 + 1.0, z0 + 0.3, { label: 'Bowl', text: rng.pick(['A strike! Three pins wobble, then all of them fall. The screen plays a firework.', 'Gutter. Then a seven-ten split. Then another gutter.', 'Spare. The scoreboard flashes and nobody else notices.']), r: 1.6 });
    ceilingLights(ib, 'down', { col: '#e8e8ff', i: 1.0 });
  } else if (m === 'pool') {
    counter('Counter', 'Table charge by the half hour. Cues, chalk, a fridge of beer.', 'drink');
    islands(ib, r.x0 + 0.3, r.z0 + 0.3, r.x1 - 0.3, r.z1 - 2.6, 3.0, 4.4, 0.2, (x, z) => Q.poolTable(ib, x, z, 0));
    run(ib, ns, r.z0 + 0.3, r.z1 - 2.6, 1.2, 0.15, (x, z, a) => { const p = ib.at(x, z, a); bx(ib, L.WOOD, '#3a2418', -0.6, 0.1, 0, 0.6, 1.6, 0.06, { sides: 15 }); for (let k = 0; k < 8; k++) { ib.m(L.WOOD).hex(rng.pick(['#c8a070', '#8a6a4a', '#2a1a10'])); ib.mb.box(-0.5 + k * 0.13, 0.15, 0.06, -0.48 + k * 0.13, 1.5, 0.09); } p.end(); }, { max: 1 });
  } else {
    counter('Counter', 'Table fees by the hour, a pot of tea, an ashtray. The manager knows everyone\'s name.', 'drink');
    islands(ib, r.x0 + 0.4, r.z0 + 0.4, r.x1 - 0.4, r.z1 - 2.6, 2.3, 2.3, 0.2, (x, z) => Q.mahjongTable(ib, x, z, { felt: rng.pick(['#2a6a3a', '#2a4a8a']) }));
    ceilingLights(ib, 'panel', { col: '#fff0d0', i: 1.2 });
  }
  services(ib, { cassette: true, ext: true });
  dressWalls(ib, 3, ['poster', 'sign', 'notice'], { walls: [ns], free: false });
  sayItem(ib);
  void d; void H; void left; void t;
}

// ================================================================ office
function officeStyle(ib) {
  const { m } = th(ib);
  return tstyle(ib, { floor: m === 'startup' || m === 'architect' ? 'I_CONCRETE' : 'I_LOOP', floorCol: '#7a828c', wallCol: '#eceae4', amb: 1.15, snd: 'carpet', ceil: 'I_CEILING', frost: 1.0, swing: 'glass' });
}
function officeFill(ib) {
  const { r, d, W, D, H, cx, left } = geo(ib), rng = ib.rng, { t, m, acc } = th(ib);
  entry(ib, 1.8);
  const s = far(ib), ns = near(ib);
  // a small reception or a shoe-off mat, a coat rack, a plant
  run(ib, ns, r.z1 - 2.4, r.z1 - 0.9, 1.4, 0.6, (x, z, a) => { P.counter(ib, x, z, a, 1.3, 0.5, { top: L.PAINT, topCol: '#f4f4f2', frontCol: acc }); ib.item(...pt(x, z, a, 0, 1.0), r.y0 + 1.0, { label: 'Reception', text: t.say || 'An extension phone with a list of departments. "Please call for the person you are visiting."', r: 1.1 }); }, { max: 1 });
  const screenCol = m === 'startup' ? '#2a2a3a' : '#e8eef4';
  if (m === 'cowork') {
    islands(ib, r.x0 + 0.6, r.z0 + 0.4, r.x1 - 0.6, r.z1 - 2.6, 2.6, 1.9, 0.9, (x, z) => { const h = P.table(ib, x, z, 2.4, 0.9, { col: '#c8a878' }); for (const sd of [-1, 1]) for (const q of [-0.7, 0, 0.7]) P.chair(ib, x + q, z + sd * 0.75, sd > 0 ? PI : 0, rng.pick(['cafe', 'wood'])); for (let k = 0; k < 3; k++) P.tableTop(ib, x + rng.range(-0.9, 0.9), z + rng.range(-0.2, 0.2), h, 'cafe'); });
    run(ib, s, r.z0 + 0.3, r.z1 - 2.6, 1.1, 1.1, (x, z, a) => { const p = ib.at(x, z, a); bx(ib, L.PAINT, '#2a2a2a', -0.55, 0, 0, 0.55, 2.2, 0.05, { sides: 15 }); bx(ib, L.PAINT, '#2a2a2a', -0.55, 0, 0, -0.5, 2.2, 1.1, { sides: 15 }); bx(ib, L.PAINT, '#2a2a2a', 0.5, 0, 0, 0.55, 2.2, 1.1, { sides: 15 }); ib.gl.mat(0).hex('#e8f0f4').alpha(0.2); P.faceZ(ib.gl, -0.5, 0.0, 0.5, 2.15, 1.08, 0, 0, 1, 1); p.solid(-0.55, 0, 0, 0.55, 2.2, 1.1); p.take(-0.55, 0, 0.55, 1.5); p.item(0, 1.2, 1.4, { label: 'Phone booth', text: 'A soundproof booth with a stool and a sign: "15 minutes max."', r: 1.0 }); p.end(); }, { max: 1 });
    run(ib, 'b', r.x0 + 0.3, r.x1 - 0.3, 1.6, 0.6, (x, z, a) => { const h = P.counter(ib, x, z, a, 1.6, 0.55, { top: L.WOOD, topCol: '#c8a878' }); espresso(ib, ...pt(x, z, a, 0, 0.2), a, h); }, { max: 1 });
  } else if (m === 'architect') {
    islands(ib, r.x0 + 1.0, r.z0 + 1.0, r.x1 - 1.0, r.z1 - 2.8, 2.0, 1.2, 1.0, (x, z) => { const h = P.table(ib, x, z, 1.8, 1.0, { col: '#f4f4f2', top: L.PAINT }); const mp = ib.at(x, z, rng.range(0, 1), r.y0 + h); ib.m(L.PAINT).hex('#f8f8f6'); for (let k = 0; k < 7; k++) { const bw = rng.range(0.08, 0.25); ib.mb.box(-0.6 + k * 0.17, 0, -0.2 + (k % 3) * 0.12, -0.6 + k * 0.17 + bw, rng.range(0.05, 0.4), -0.2 + (k % 3) * 0.12 + bw * 0.8); } mp.end(); ib.item(x, r.y0 + h + 0.2, z + 0.9, { label: 'Model', text: rng.pick(['A white card model of a house with a courtyard, trees made of sponge.', 'A massing model of a tower, three options side by side, one crossed out in pencil.']), r: 1.0 }); });
    walls(ib, [s, 'b'], 1.3, 0.7, (x, z, a) => Q.desk(ib, x, z, a, { w: 1.3, mon: rng.chance(0.5) ? 2 : 1, lamp: true, screen: '#e8eef4' }), { front: 2.8 });
    walls(ib, [ns], 1.6, 0.05, (x, z, a) => Q.board(ib, x, z, a, 1.5, 1.0, 1.0, 'pin'), { max: 2, front: 2.8 });
  } else {
    // desk islands facing each other (corporate), loose desks (startup, agency)
    if (m === 'corporate') {
      islands(ib, r.x0 + 0.5, r.z0 + 1.6, r.x1 - 0.5, r.z1 - 2.6, 2.6, 2.9, 0.8, (x, z) => { for (const q of [-0.65, 0.65]) { Q.desk(ib, x + q, z - 0.05, PI, { w: 1.25, mon: 1, chair: true }); Q.desk(ib, x + q, z + 0.05, 0, { w: 1.25, mon: 1, chair: true }); } });
      run(ib, 'b', r.x0 + 0.5, r.x1 - 0.5, 1.6, 1.4, (x, z, a) => Q.desk(ib, x, z + 0.05, a, { w: 1.6, mon: 1, col: '#8a6a4a', top: L.WOOD, text: 'The section chief\'s desk: a name plate, a stack of stamped forms, a cup of green tea gone cold.' }), { max: 1 });
      walls(ib, [s], 1.0, 0.5, (x, z, a) => P.cabinet(ib, x, z, a, 0.9, 1.2, 0.45, '#c8ccd0', { layer: L.METAL, line: '#8a8e92' }), { max: 3, front: 2.6 });
    } else {
      islands(ib, r.x0 + 0.5, r.z0 + 0.6, r.x1 - 0.5, r.z1 - 2.6, 1.4, 1.5, 0.8, (x, z) => Q.desk(ib, x, z - 0.65, 0, { w: 1.3, mon: rng.chance(0.4) ? 2 : 1, screen: screenCol, glow: m === 'startup' && rng.chance(0.3) ? acc : null }));
      if (m === 'startup') {
        run(ib, s, r.z0 + 0.5, r.z1 - 2.6, 1.0, 1.0, (x, z, a) => { for (let k = 0; k < 3; k++) { const p = ib.at(...pt(x, z, a, (k - 1) * 0.6, 0.5)); ib.m(L.PAINT).hex(rng.pick(['#f08a1f', '#29d8a0', '#2a2a2a', '#c83030'])); ib.mb.blob(0, 0.25, 0, 0.32, 0.25, 0.32, 8, 5, 0.1, k); p.seat(0, 0, 0.35, 0, { out: 0.6, label: 'Sink into a beanbag' }); p.take(-0.3, -0.3, 0.3, 0.3); p.end(); } }, { max: 1 });
        if (D > 7 && W > 5) { const z = r.z0 + 1.4; if (ib.free(cx - 1.4, z - 0.8, cx + 1.4, z + 0.8, 0.3)) { const h = P.table(ib, cx, z, 2.74, 1.52, { col: '#1d6fd8', top: L.PAINT, h: 0.76 }); const np = ib.at(cx, z, 0, r.y0 + h); bx(ib, L.PAINT, '#f4f4f4', -0.005, 0, -0.76, 0.005, 0.15, 0.76); np.end(); ib.item(cx, r.y0 + 1.0, z + 1.0, { label: 'Ping-pong table', text: 'Two paddles and a dented ball. The net sags in the middle.', r: 1.4 }); } }
      }
    }
    walls(ib, [ns], 1.6, 0.05, (x, z, a) => Q.board(ib, x, z, a, 1.5, 1.0, 0.95, m === 'agency' ? 'pin' : 'white'), { max: 2, front: 2.8 });
    if (m === 'agency') run(ib, s, r.z0 + 0.3, r.z1 - 2.6, 1.0, 0.35, (x, z, a) => { P.bookshelf(ib, x, z, a, 1.0, 1.6, 0.35, { sparse: true, text: 'Award trophies, glass and gold, for commercials about soft drinks and insurance.' }); const tp = ib.at(...pt(x, z, a, 0, 0.15), a, r.y0 + 1.6); ib.m(L.METAL).hex('#d8b040'); ib.mb.cyl(-0.3, 0, 0, 0.04, 0.06, 0.25, 8, 1); ib.mb.cyl(0.2, 0, 0, 0.05, 0.04, 0.3, 8, 1); tp.end(); }, { max: 1 });
  }
  // a printer, plants, a water cooler
  run(ib, 'b', r.x0 + 0.3, r.x1 - 0.3, 0.8, 0.6, (x, z, a) => { const p = ib.at(x, z, a); bx(ib, L.PAINT, '#e8e8e4', -0.38, 0, 0, 0.38, 1.0, 0.6, { sides: 15 }); bx(ib, L.PAINT, '#3a3a3c', -0.3, 1.0, 0.1, 0.3, 1.05, 0.5); glow(ib, '#40e060', 1.2, 0.25, 0.95, 0.6, 0.3, 0.98, 0.605); p.solid(-0.38, 0, 0, 0.38, 1.05, 0.6); p.take(-0.38, 0, 0.38, 0.6); p.item(0, 1.0, 0.9, { label: 'Copier', text: 'Paper jam in tray 2. Someone has left a copy of their passport on the glass.', r: 0.9 }); p.end(); }, { max: 1 });
  for (const [x, z] of [[r.x0 + 0.4, r.z0 + 0.4], [r.x1 - 0.4, r.z0 + 0.4]]) if (ib.free(x - 0.25, z - 0.25, x + 0.25, z + 0.25)) P.plant(ib, x, z, 1.1, 'tall');
  ceilingLights(ib, m === 'startup' || m === 'cowork' ? 'pendant' : 'panel', { shade: 'drum', shadeCol: '#2a2a2a', i: 1.4 });
  services(ib, { cassette: true });
  if (W > 4) windowOn(ib, cx, r.z0, 0, Math.min(W - 1.6, 2.4), 1.3, 0.9, { blind: true, frame: '#c8c8c4' });
  dressWalls(ib, 2, ['clock', 'notice', 'frame'], { walls: [s], free: false });
  sayItem(ib);
  void d; void H; void left;
}

// ================================================================ studio (fashion, recording, photo)
function studioStyle(ib) {
  const { m } = th(ib);
  return tstyle(ib, { floor: m === 'recording' ? 'I_CARPET' : 'I_CONCRETE', floorCol: m === 'photo' ? '#d8d8d4' : '#b8b4ac', wallCol: m === 'recording' ? '#3a3a3c' : '#f4f4f2', amb: m === 'recording' ? 0.75 : 1.15, snd: m === 'recording' ? 'carpet' : 'stone', ceil: 'CONCRETE', ceilCol: '#3a3a3a', skirt: null, window: false });
}
function studioFill(ib) {
  const { r, d, W, D, H, cx, left } = geo(ib), rng = ib.rng, { t, m } = th(ib);
  entry(ib, 1.8);
  const s = far(ib), ns = near(ib);
  if (m === 'recording') {
    // the live room behind a glass wall at the back, the control room in front
    const gz = D > 6 ? r.z0 + Math.min(3.0, D * 0.45) : null;
    if (gz !== null) {
      const p = ib.at(cx, gz, 0);
      bx(ib, L.PAINT, '#3a3a3c', -W / 2, 0, -0.12, W / 2, 0.9, 0.0, { sides: 15 });
      bx(ib, L.PAINT, '#3a3a3c', -W / 2, 2.1, -0.12, W / 2, H, 0.0, { sides: 15, bottom: true });
      bx(ib, L.PAINT, '#3a3a3c', -W / 2, 0.9, -0.12, -W / 2 + 0.5, 2.1, 0.0); bx(ib, L.PAINT, '#3a3a3c', W / 2 - 0.5, 0.9, -0.12, W / 2, 2.1, 0.0);
      ib.gl.mat(0).hex('#c8d8e0').alpha(0.16); P.faceZ(ib.gl, -W / 2 + 0.5, 0.9, W / 2 - 0.5, 2.1, -0.06, 0, 0, 1, 1);
      p.solid(-W / 2, 0, -0.12, W / 2, H, 0.0);
      p.end();
      ib.take(r.x0, r.z0, r.x1, gz);
      // the live room: drums under a blanket, an amp, a mic
      const lp = ib.at(cx, r.z0 + 0.8, 0);
      ib.m(L.PAINT).hex('#5a4a6a'); ib.mb.blob(0, 0.5, 0.2, 0.7, 0.5, 0.5, 8, 5, 0.15, 3);
      lp.end();
      ib.light(cx, r.y0 + 1.8, r.z0 + 1.2, '#ffd8a0', 0.8, 3.5);
      Q.mixingDesk(ib, cx, gz + 0.05, 0, Math.min(2.4, W - 1.4));
    } else Q.mixingDesk(ib, cx, r.z0 + 0.1, 0, Math.min(2.4, W - 1.4));
    walls(ib, [s, ns], 0.7, 0.5, (x, z, a) => P.speaker(ib, x, z, a, 1.1), { max: 1, front: 2.4 });
    run(ib, ns, r.z1 - 3.2, r.z1 - 1.0, 1.8, 0.85, (x, z, a) => P.sofa(ib, x, z, a, 1.7, { col: '#2a2a2a', depth: 0.8 }), { max: 1 });
    for (let k = 0; k < 6; k++) { const w = rng.pick([s, ns]), [t0, t1] = span(ib, w); const [x, z, a] = wallAt(ib, w, rng.range(t0 + 0.4, t1 - 0.4), 0.004); const p = ib.at(x, z, a); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) bx(ib, L.PAINT, '#2a2a3a', -0.45 + i * 0.3, 1.0 + j * 0.3, 0, -0.17 + i * 0.3, 1.28 + j * 0.3, 0.05 + ((i + j) % 2) * 0.03); p.end(); }
    ceilingLights(ib, 'down', { col: '#ffd8a0', i: 0.9 });
  } else if (m === 'photo') {
    run(ib, 'b', cx - 0.5, cx + 0.5, Math.min(W - 2.2, 3.4), 2.0, (x, z, a) => Q.backdrop(ib, x, z, a, Math.min(W - 2.4, 3.2), rng.pick(['#f4f4f2', '#e8e4dc', '#2a2a2a', '#c8d8e8'])), { max: 1 });
    run(ib, s, r.z1 - 3.4, r.z1 - 1.0, 1.4, 0.7, (x, z, a) => { const h = P.table(ib, ...pt(x, z, a, 0, 0.4), 1.3, 0.65, { col: '#e8e8e4', top: L.PAINT }); const lp = ib.at(...pt(x, z, a, 0, 0.4), a, r.y0 + h); bx(ib, L.PAINT, '#c8c8c8', -0.18, 0, -0.12, 0.18, 0.02, 0.12); bx(ib, L.PAINT, '#c8c8c8', -0.18, 0.02, -0.13, 0.18, 0.24, -0.11); ib.m(L.WHITE, 1, F_ALWAYS).hex('#e8eef4'); P.faceZ(ib.mb, -0.16, 0.04, 0.16, 0.22, -0.109, 0, 0, 1, 1); lp.end(); ib.item(...pt(x, z, a, 0, 1.1), r.y0 + 1.0, { label: 'Tethered laptop', text: 'The last shot on screen: a model mid-laugh, slightly out of focus.', r: 1.0 }); }, { max: 1 });
    run(ib, ns, r.z0 + 0.3, r.z1 - 2.6, 1.4, 0.55, (x, z, a) => P.clothesRail(ib, x, z, a, 1.4, 1.5, { wall: true }), { max: 1 });
    run(ib, ns, r.z1 - 3.0, r.z1 - 1.0, 0.9, 1.5, (x, z, a) => Q.salonStation(ib, x, z, a, { bulbs: true }), { max: 1 });
    ceilingLights(ib, 'panel', { i: 1.2 });
  } else {
    islands(ib, r.x0 + 0.8, r.z0 + 0.8, r.x1 - 0.8, r.z1 - 2.6, 2.2, 1.2, 1.0, (x, z) => { const h = P.table(ib, x, z, 2.0, 1.0, { col: '#e8e4dc', top: L.PAINT, h: 0.9 }); const tp = ib.at(x, z, 0, r.y0 + h); bx(ib, L.PAINT, '#f4ecd8', -0.8, 0, -0.35, 0.6, 0.003, 0.3); bx(ib, L.PAINT, rng.pick(['#2a3a5a', '#c8b89a', '#8a2a2a']), -0.5, 0.003, -0.2, 0.2, 0.01, 0.2); bx(ib, L.METAL, '#c8c8c8', 0.4, 0.003, 0.1, 0.65, 0.01, 0.13); tp.end(); });
    walls(ib, [s], 0.9, 0.6, (x, z, a) => Q.dressForm(ib, ...pt(x, z, a, 0, 0.3), a, rng.pick(['#e8dcc0', '#f4f2ea', '#2a2a2a'])), { max: 3, front: 2.6, gap: 0.3 });
    run(ib, 'b', r.x0 + 0.3, r.x1 - 0.3, 1.6, 0.5, (x, z, a) => { const p = ib.at(x, z, a); bx(ib, L.WOOD, '#8a6a4a', -0.8, 0, 0, 0.8, 1.9, 0.05, { sides: 15 }); for (let k = 0; k < 4; k++) bx(ib, L.WOOD, '#8a6a4a', -0.8, 0.3 + k * 0.45, 0, 0.8, 0.33 + k * 0.45, 0.5); for (let k = 0; k < 12; k++) { ib.m(L.PAINT).hex(rng.pick(['#2a3a5a', '#c8b89a', '#8a2a2a', '#e8e4dc', '#4a5a3a', '#d8a0b0'])); ib.mb.xcyl(-0.75 + (k % 4) * 0.38, -0.42 + (k % 4) * 0.38, 0.42 + Math.floor(k / 4) * 0.45, 0.25, 0.09, 8, true); } p.solid(-0.8, 0, 0, 0.8, 1.9, 0.5); p.take(-0.8, 0, 0.8, 0.5); p.item(0, 1.2, 0.8, { label: 'Fabric', text: 'Rolls of wool, denim and silk, each with a swatch card pinned to the end.', r: 1.0 }); p.end(); }, { max: 1 });
    run(ib, ns, r.z0 + 0.3, r.z1 - 2.6, 1.2, 0.7, (x, z, a) => { const h = P.table(ib, ...pt(x, z, a, 0, 0.35), 1.1, 0.6, { col: '#e8e8e4', top: L.PAINT }); const sp = ib.at(...pt(x, z, a, 0, 0.35), a, r.y0 + h); bx(ib, L.PAINT, '#f4f2ec', -0.25, 0, -0.1, 0.2, 0.12, 0.1); bx(ib, L.PAINT, '#f4f2ec', -0.25, 0.12, -0.1, -0.15, 0.3, 0.1); bx(ib, L.PAINT, '#f4f2ec', -0.25, 0.3, -0.1, 0.15, 0.36, 0.1); sp.end(); P.chair(ib, ...pt(x, z, a, 0, 1.0), a + PI, 'wood'); ib.item(...pt(x, z, a, 0, 1.2), r.y0 + 1.0, { label: 'Sewing machine', text: 'An industrial machine with a half-finished sleeve under the foot.', r: 1.0 }); }, { max: 2 });
    ceilingLights(ib, 'panel', { i: 1.4 });
  }
  services(ib, {});
  dressWalls(ib, 3, ['poster', 'frame', 'notice'], { walls: [s], free: false });
  sayItem(ib);
  void d; void left; void t;
}

// ================================================================ classroom (lecture, language, art)
function classroomStyle(ib) {
  const { m } = th(ib);
  return tstyle(ib, { floor: m === 'art' ? 'I_CONCRETE' : 'I_VINYL', floorCol: '#c8c0b0', wallCol: '#f0ece4', amb: 1.15, snd: 'vinyl', ceil: 'I_CEILING', frost: 1.1 });
}
function classroomFill(ib) {
  const { r, d, W, D, H, cx, cz, left } = geo(ib), rng = ib.rng, { t, m } = th(ib);
  entry(ib, 1.8);
  const s = far(ib), ns = near(ib);
  if (m === 'art') {
    const pc = (r.z0 + r.z1 - 1.5) / 2;
    if (ib.free(cx - 0.3, pc - 0.3, cx + 0.3, pc + 0.3)) { const p = ib.at(cx, pc, 0); bx(ib, L.WOOD, '#8a6a4a', -0.25, 0, -0.25, 0.25, 0.9, 0.25, { sides: 15 }); ib.m(L.WHITE_GLOSS).hex('#f4f2ea'); ib.mb.blob(0, 1.15, 0, 0.14, 0.2, 0.14, 8, 6, 0.04, 3); ib.mb.blob(0, 0.98, 0, 0.18, 0.08, 0.12, 8, 4, 0.02, 4); p.solid(-0.25, 0, -0.25, 0.25, 1.35, 0.25); p.take(-0.3, -0.3, 0.3, 0.3); p.item(0, 1.1, 0.6, { label: 'Plaster bust', text: 'A plaster bust with a chipped nose and charcoal fingerprints on its cheek.', r: 1.0 }); p.end(); }
    const rad = Math.min(1.9, W / 2 - 0.8, (D - 2) / 2 - 0.6);
    for (let k = 0; k < 7; k++) { const a = PI * 0.15 + k * PI * 1.7 / 6, x = cx + Math.sin(a) * rad, z = pc + Math.cos(a) * rad; if (ib.free(x - 0.35, z - 0.35, x + 0.35, z + 0.35)) Q.easel(ib, x, z, a + PI); }
    run(ib, s, r.z0 + 0.3, r.z1 - 2.6, 1.0, 0.6, (x, z, a) => { const p = ib.at(x, z, a); bx(ib, L.PAINT, '#e8e4dc', -0.5, 0, 0, 0.5, 0.85, 0.6, { sides: 15 }); bx(ib, L.METAL, '#c8c8c8', -0.4, 0.75, 0.1, 0.0, 0.86, 0.5); for (let k = 0; k < 5; k++) { ib.m(L.PAINT).hex(rng.pick(['#c83028', '#2a4a8a', '#e8c040', '#2a6a3a'])); ib.mb.cyl(0.15 + (k % 3) * 0.1, 0.85, 0.2 + Math.floor(k / 3) * 0.15, 0.03, 0.03, 0.18, 6, 1); } p.solid(-0.5, 0, 0, 0.5, 0.86, 0.6); p.take(-0.5, 0, 0.5, 0.6); p.item(0, 1.0, 0.9, { label: 'Sink', text: 'Brushes soaking in jars of grey water, a bar of soap gone rainbow.', r: 0.9 }); p.end(); }, { max: 1 });
    walls(ib, [ns], 1.4, 0.35, (x, z, a) => P.bookshelf(ib, x, z, a, 1.4, 1.6, 0.35, { goods: L.I_GOODS, col: '#c8a878', text: 'Sketchbooks, tubs of charcoal, cans of fixative.' }), { max: 1, front: 2.8 });
    ceilingLights(ib, 'panel', { i: 1.4 });
  } else if (m === 'language') {
    const tz = (r.z0 + r.z1 - 1.8) / 2;
    if (ib.free(cx - 1.4, tz - 1.4, cx + 1.4, tz + 1.4)) { const h = P.table(ib, cx, tz, 1.4, 1.4, { round: true, col: '#e8e4dc', top: L.PAINT }); for (let k = 0; k < 5; k++) { const a = k * PI * 2 / 5; P.chair(ib, cx + Math.sin(a) * 1.05, tz + Math.cos(a) * 1.05, a + PI, 'cafe', rng.pick(['#3a6ab8', '#e8c020', '#c83030'])); } const fp = ib.at(cx, tz, 0, r.y0 + h); for (let k = 0; k < 6; k++) { const xx = rng.range(-0.45, 0.35), zz = rng.range(-0.45, 0.35); bx(ib, L.PAINT, '#f4f2ec', xx, 0, zz, xx + 0.1, 0.005, zz + 0.07); } fp.end(); ib.item(cx, r.y0 + 1.0, tz + 1.2, { label: 'Flash cards', text: rng.pick(['"Excuse me, where is the station?" "It\'s just around the corner."', 'Irregular verbs. Someone has drawn a little face next to "went".']), r: 1.4 }); }
    run(ib, 'b', r.x0 + 0.3, r.x1 - 0.3, Math.min(2.2, W - 0.8), 0.1, (x, z, a) => Q.board(ib, x, z, a, Math.min(2.0, W - 1.0), 1.0, 0.95, 'white'), { max: 1 });
    ceilingLights(ib, 'panel', { i: 1.4 });
  } else {
    run(ib, 'b', r.x0 + 0.3, r.x1 - 0.3, Math.min(3.2, W - 0.8), 0.1, (x, z, a) => Q.board(ib, x, z, a, Math.min(3.0, W - 1.0), 1.1, 0.9, 'black'), { max: 1 });
    Q.desk(ib, cx, r.z0 + 0.9, PI, { w: 1.4, mon: 0, col: '#8a6a4a', top: L.WOOD, chair: false, text: 'The lecturer\'s desk: an attendance sheet, a laptop cable, a box of chalk.' });
    const rows = Math.max(1, Math.floor((r.z1 - 2.6 - (r.z0 + 2.4)) / 1.65) + 1);
    Q.seatRows(ib, r.x0 + 0.4, r.x1 - 0.4 - (W > 6 ? 0.9 : 0), r.z0 + 2.4, rows, 1.65, { col: '#5a6a8a', desk: '#c8a878', w: 0.6 });
    ceilingLights(ib, 'panel', { i: 1.4 });
  }
  services(ib, { cassette: true });
  if (W > 4) windowOn(ib, s === 'l' ? r.x0 : r.x1, cz, s === 'l' ? PI / 2 : -PI / 2, Math.min(D - 3, 2.0), 1.2, 0.95, { blind: true, frame: '#c8c8c4' });
  dressWalls(ib, 3, ['poster', 'notice', 'clock'], { walls: [ns], free: false });
  sayItem(ib);
  void d; void H; void left; void t;
}

// ================================================================ service counters (cleaner, phone, camera, estate, police, post, bank, embassy)
function serviceStyle(ib) {
  const { m } = th(ib);
  return tstyle(ib, { floor: m === 'embassy' || m === 'bank' ? 'I_MARBLE' : 'I_VINYL', floorCol: '#e4e4e0', wallCol: '#f2f2ee', amb: 1.2, snd: m === 'embassy' || m === 'bank' ? 'stone' : 'vinyl', swing: 'glass' });
}
function serviceFill(ib) {
  const { r, d, W, D, H, cx, left } = geo(ib), rng = ib.rng, { t, m, acc } = th(ib);
  entry(ib, 1.8);
  const s = far(ib), ns = near(ib);
  // the counter across the room, staff behind it
  const cz0 = r.z0 + Math.min(1.6, D * 0.32), cw = Math.min(W - 0.8, m === 'post' || m === 'bank' ? 5.5 : 3.6);
  const glass = m === 'post' || m === 'bank' || m === 'police' || m === 'embassy';
  Q.serviceCounter(ib, cx, cz0, 0, cw, { glass, numbers: m === 'post' || m === 'bank', text: t.say, numCol: acc, topCol: m === 'embassy' ? '#d8d0c0' : '#e8e4dc', front: m === 'cleaner' ? L.PAINT : L.PAINT, frontCol: m === 'police' ? '#e8eef4' : '#f0ece4' });
  ib.take(r.x0, r.z0, r.x1, cz0);
  // behind the counter
  if (m === 'cleaner') { const p = ib.at(cx, r.z0 + 0.35, 0); bx(ib, L.METAL, '#c8c8c8', -cw / 2, 1.85, -0.02, cw / 2, 1.88, 0.02); for (let x = -cw / 2 + 0.1; x < cw / 2 - 0.1; x += 0.07) { ib.gl.mat(0).hex('#f4f8f8').alpha(0.45); ib.gl.quad(x, 0.9, 0.0, x + 0.06, 0.9, 0.0, x + 0.06, 1.85, 0.0, x, 1.85, 0.0); bx(ib, L.PAINT, rng.pick(['#f4f4f0', '#c8d8e8', '#e8e4dc', '#2a2a30', '#8a9ab0']), x, 1.0, -0.2, x + 0.012, 1.82, 0.2); } p.end(); }
  else if (m === 'phone' || m === 'camera') Q.workbench(ib, cx, r.z0, 0, Math.min(2.0, W - 1.0), { text: m === 'phone' ? 'A phone face-down on a heat mat, screws in a magnetic tray, a microscope.' : 'A camera opened like a watch, its shutter on a rag, tiny screwdrivers lined up.' });
  else if (m === 'post' || m === 'bank') run(ib, 'b', r.x0 + 0.3, r.x1 - 0.3, 1.0, 0.45, (x, z, a) => P.cabinet(ib, x, z, a, 0.9, 1.6, 0.45, '#c8ccd0', { layer: L.METAL, line: '#8a8e92' }), { max: 4, gap: 0.3 });
  else if (m === 'police') { Q.board(ib, cx, r.z0 + 0.01, 0, Math.min(2.2, W - 1.0), 1.1, 0.95, 'pin'); }
  else if (m === 'embassy') { for (const q of [-1, 1]) Q.flag(ib, cx + q * Math.min(1.4, cw / 2 - 0.2), r.z0 + 0.5, 0, q > 0 ? ['#1d4fbf', '#f4f4f0', '#c82820'] : ['#2a8a48', '#f4f4f0', '#e8c020']); P.wallPoster(ib, cx, r.z0 + 0.004, 0, 1.9, 0.6, 'poster', { frame: '#c8a050' }); }
  else Q.desk(ib, cx, r.z0 + 0.1, 0, { w: 1.3, mon: 1, chair: true });
  // the customers' side
  if (m === 'bank') run(ib, ns, cz0 + 0.8, r.z1 - 1.0, 0.8, 0.7, (x, z, a) => Q.cashMachine(ib, x, z, a), { max: 2, gap: 0.1 });
  if (m === 'post' || m === 'bank') run(ib, s, r.z1 - 2.6, r.z1 - 1.0, 0.5, 0.5, (x, z, a) => Q.numberMachine(ib, x, z, a), { max: 1 });
  if (m === 'realestate') islands(ib, r.x0 + 0.5, cz0 + 0.8, r.x1 - 0.5, r.z1 - 2.2, 1.4, 1.9, 0.9, (x, z) => { const h = P.table(ib, x, z, 1.2, 0.7, { col: '#f4f4f2', top: L.PAINT }); P.chair(ib, x - 0.3, z + 0.65, PI, 'cafe'); P.chair(ib, x + 0.3, z + 0.65, PI, 'cafe'); P.chair(ib, x, z - 0.65, 0, 'office'); const fp = ib.at(x, z, 0, r.y0 + h); bx(ib, L.PAINT, '#f4f2ec', -0.25, 0, -0.15, 0.1, 0.005, 0.12); fp.end(); ib.item(x, r.y0 + 1.0, z + 0.9, { label: 'Floor plans', text: rng.pick(['"1LDK, 38 m², 9 minutes on foot, built 1998, no pets." The agent circles the rent in red.', '"1R, 18 m², south-facing, loft bed. Key money: none!" A sticker says "Popular!"']), r: 1.0 }); });
  if (m === 'phone') run(ib, ns, cz0 + 0.5, r.z1 - 1.2, 1.4, 0.3, (x, z, a) => P.shelfUnit(ib, x, z, a, 1.4, 0.25, 1.8, { goods: L.I_GOODS, col: '#f4f4f4', n: 6 }), { max: 2 });
  if (m === 'camera') run(ib, ns, cz0 + 0.5, r.z1 - 1.2, 1.1, 0.45, (x, z, a) => Q.glassCabinet(ib, x, z, a, 1.0, 1.7, 'cameras', { col: '#3a3a3a' }), { max: 2 });
  if (m === 'post') run(ib, ns, cz0 + 0.5, r.z1 - 1.2, 1.4, 0.45, (x, z, a) => P.shelfUnit(ib, x, z, a, 1.4, 0.4, 1.4, { goods: L.I_GOODS, band: 1, col: '#e8e8e4' }), { max: 1 });
  if (m === 'embassy') { const gp = ib.at(cx, r.z1 - 2.2, 0); for (const q of [-0.55, 0.55]) { bx(ib, L.PAINT, '#c8c8c4', q - 0.1, 0, -0.3, q + 0.1, 2.1, 0.3, { sides: 15 }); gp.solid(q - 0.1, 0, -0.3, q + 0.1, 2.1, 0.3); } bx(ib, L.PAINT, '#c8c8c4', -0.65, 2.1, -0.3, 0.65, 2.25, 0.3, { sides: 15 }); glow(ib, '#40e060', 1.4, -0.08, 2.12, 0.3, 0.08, 2.2, 0.305); gp.item(0, 1.2, 0.8, { label: 'Security gate', text: 'A metal detector frame. A guard nods you through and watches you all the way to the counter.', r: 1.0 }); gp.end(); }
  if (m === 'police') { run(ib, ns, cz0 + 0.5, r.z1 - 1.2, 1.4, 0.05, (x, z, a) => Q.board(ib, x, z, a, 1.3, 0.9, 1.0, 'pin'), { max: 1 }); ib.item(cx, r.y0 + 1.0, cz0 + 1.0, { label: 'Lost property ledger', text: 'Entries in careful handwriting: "Umbrella, clear vinyl. Wallet, brown, 3,000 yen inside. Glove, left."', r: 1.2 }); }
  // seats to wait on
  run(ib, ns, cz0 + 0.8, r.z1 - 1.0, 1.5, 0.6, (x, z, a) => P.sofa(ib, x, z, a, 1.4, { col: m === 'bank' || m === 'embassy' ? '#3a4a6a' : '#8a9098', depth: 0.6, arms: false }), { max: 1 });
  if (m === 'cleaner' || m === 'phone') run(ib, s, r.z1 - 2.8, r.z1 - 1.0, 0.5, 0.5, (x, z, a) => P.chair(ib, ...pt(x, z, a, 0, 0.3), a, 'plastic', acc), { max: 2 });
  ceilingLights(ib, m === 'embassy' ? 'down' : 'panel', { i: 1.4 });
  services(ib, { cassette: W > 6 });
  dressWalls(ib, 3, m === 'realestate' ? ['notice', 'notice', 'notice', 'poster'] : ['poster', 'notice', 'clock'], { walls: [s, ns], free: false });
  sayItem(ib, 1.2);
  void d; void H; void left;
}

// ================================================================ stage (live venues, cinemas)
function stageStyle(ib) {
  const { m } = th(ib);
  return tstyle(ib, { floor: m === 'cinema' ? 'I_CARPET' : 'I_CONCRETE', floorCol: '#2a2a2a', wallCol: '#1a1a1a', amb: 0.45, snd: m === 'cinema' ? 'carpet' : 'stone', ceil: 'CONCRETE', ceilCol: '#151515', skirt: null, window: false, swing: 'wood', solid: '#1a1a1a' });
}
function stageFill(ib) {
  const { r, d, W, D, H, cx, left } = geo(ib), rng = ib.rng, { t, lk, m, acc } = th(ib);
  entry(ib, 1.8);
  const s = far(ib), ns = near(ib);
  if (m === 'cinema') {
    // the screen on the back wall, rows of seats facing it, a concession stand by the door
    const sw = Math.min(W - 1.0, 7), sh = Math.min(H - 0.8, sw * 0.42);
    const sp = ib.at(cx, r.z0, 0);
    bx(ib, L.PAINT, '#0a0a0a', -sw / 2 - 0.15, 0.6, 0.0, sw / 2 + 0.15, 0.75 + sh + 0.15, 0.03);
    ib.m(L.WHITE, 0.9, F_ALWAYS).hex('#c8ccd8'); P.faceZ(ib.mb, -sw / 2, 0.75, sw / 2, 0.75 + sh, 0.031, 0, 0, 1, 1);
    sp.light(0, 0.75 + sh / 2, 1.5, '#a8b8d8', 0.9, 6);
    sp.end();
    ib.take(r.x0, r.z0, r.x1, r.z0 + 1.8);
    const rows = Math.max(1, Math.floor((r.z1 - 3.4 - (r.z0 + 2.4)) / 1.4) + 1);
    Q.seatRows(ib, r.x0 + 0.9, r.x1 - 0.9, r.z0 + 2.4, rows, 1.4, { col: lk.accent || '#8a1a2a' });
    run(ib, s, r.z1 - 3.0, r.z1 - 0.9, 1.8, 0.6, (x, z, a) => { const h = P.counter(ib, x, z, a, 1.8, 0.55, { top: L.PAINT, topCol: '#2a2a2a', frontCol: '#8a1a2a' }); const pp = ib.at(...pt(x, z, a, -0.5, 0.2), a, r.y0 + h); bx(ib, L.METAL, '#c8c8c8', -0.25, 0, -0.2, 0.25, 0.6, 0.2, { sides: 15 }); ib.gl.mat(0).hex('#f4f0e0').alpha(0.3); P.faceZ(ib.gl, -0.23, 0.05, 0.23, 0.55, 0.205, 0, 0, 1, 1); ib.m(L.PAINT).hex('#f4e8b0'); ib.mb.blob(0, 0.15, 0, 0.2, 0.12, 0.17, 7, 4, 0.3, 2); pp.end(); ib.item(...pt(x, z, a, 0, 1.0), r.y0 + 1.0, { label: 'Concessions', text: 'Caramel popcorn, a melon soda the size of a vase, a pamphlet for the film.', r: 1.1, buy: 'food' }); }, { max: 1 });
    ib.item(cx, r.y0 + 1.2, r.z0 + 2.8, { label: 'The screen', text: rng.pick(['A trailer for a film about a lighthouse keeper. Then a reminder to switch off phones, acted by a cartoon owl.', 'The lights dim halfway. An advert for a bank, then the film\'s distributor logo, then darkness.']), r: 2.0 });
    for (let k = 0; k < 4; k++) { const w = k % 2 ? 'l' : 'r', [t0, t1] = span(ib, w); const [x, z, a] = wallAt(ib, w, t0 + (t1 - t0) * (0.25 + 0.2 * (k >> 1)), 0.004); const p = ib.at(x, z, a); glow(ib, '#ffb890', 1.2, -0.08, 2.0, 0, 0.08, 2.2, 0.08); p.end(); }
  } else {
    // a stage across the back, a bar along one side, a merch table by the door
    const sd = Math.min(2.8, D * 0.32), sh = 0.6;
    Q.stage(ib, r.x0 + 0.1, r.x1 - 0.1, r.z0, r.z0 + sd, sh, 'band', { cols: [lk.light || '#ff4fd8', acc, '#f0c020', '#29d8ff'] });
    ib.item(cx, r.y0 + 1.4, r.z0 + sd + 1.0, { label: 'The stage', text: t.say, r: 2.0 });
    run(ib, s, r.z0 + sd + 1.0, r.z1 - 1.5, 2.4, 1.6, (x, z, a) => { const h = P.counter(ib, ...pt(x, z, a, 0, 0.8), a, 2.2, 0.55, { top: L.WOOD, topCol: '#2a2420', frontCol: '#1a1a1a' }); P.backBar(ib, x, z, a, 2.2, 1.3, 0.9); P.register(ib, ...pt(x, z, a, 0.6, 1.2), a + PI, h); ib.item(...pt(x, z, a, 0, 1.9), r.y0 + 1.0, { label: 'Bar', text: 'One drink with the ticket: a plastic cup of beer or a lemon sour.', r: 1.2, buy: 'drink' }); }, { max: 1 });
    run(ib, ns, r.z1 - 3.0, r.z1 - 1.0, 1.6, 0.8, (x, z, a) => { const h = P.table(ib, ...pt(x, z, a, 0, 0.4), 1.5, 0.7, { col: '#2a2a2a', top: L.PAINT }); const tp = ib.at(...pt(x, z, a, 0, 0.4), a, r.y0 + h); for (let k = 0; k < 5; k++) bx(ib, L.PAINT, rng.pick(['#1a1a1a', '#f4f4f0', '#c82828', '#2a4a8a']), -0.6 + k * 0.26, 0, -0.2, -0.4 + k * 0.26, 0.03, 0.15); tp.end(); ib.item(...pt(x, z, a, 0, 1.1), r.y0 + 1.0, { label: 'Merch table', text: 'Tour shirts 3,000 yen, a CD-R in a hand-stamped sleeve, badges, a sticker sheet.', r: 1.0 }); }, { max: 1 });
    // haze and a mirror ball
    const mb = ib.at(cx, r.z0 + sd + 2.0, 0, r.y1); ib.m(L.METAL).hex('#202020'); ib.mb.box(-0.005, -0.4, -0.005, 0.005, 0, 0.005); ib.m(L.METAL, 0.6, F_ALWAYS).hex('#e8e8f0'); ib.mb.blob(0, -0.55, 0, 0.15, 0.15, 0.15, 10, 6, 0, 1); mb.end();
    dressWalls(ib, 8, lk.decals || ['flyer', 'sticker', 'poster'], { free: false });
  }
  services(ib, { ac: false });
  void d; void left;
}

// ================================================================ lounge (love hotel, host and hostess clubs, VIP room)
function loungeStyle(ib) {
  return tstyle(ib, { floor: 'I_CARPET', floorCol: '#3a1a2a', wall: 'I_WALLPAPER', wallCol: '#3a2a3a', amb: 0.7, snd: 'carpet', ceilCol: '#1a1a1a', ceil: 'I_PLASTER', skirt: '#c8a050', window: false, swing: 'wood', solid: '#1a1214' });
}
function loungeFill(ib) {
  const { r, d, W, D, H, cx, cz, left } = geo(ib), rng = ib.rng, { t, lk, m, acc } = th(ib);
  entry(ib, 1.8);
  const s = far(ib), ns = near(ib);
  if (m === 'lovehotel') {
    // the panel of room photos (lit ones are free), a key hatch, a corridor of room doors
    run(ib, s, r.z1 - 3.4, r.z1 - 1.0, 2.0, 0.15, (x, z, a) => {
      const p = ib.at(x, z, a);
      bx(ib, L.PAINT, '#2a1a1a', -1.0, 0.9, 0, 1.0, 2.1, 0.04, { sides: 15 });
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const lit = rng.chance(0.55); ib.m(L.WHITE, lit ? 1.1 : 0.15, F_ALWAYS).hex(rng.pick(['#e8b8c8', '#c8b8e8', '#e8d8b8', '#b8d8e8'])); P.faceZ(ib.mb, -0.92 + i * 0.47, 0.98 + j * 0.38, -0.52 + i * 0.47, 1.3 + j * 0.38, 0.041, 0, 0, 1, 1); }
      p.item(0, 1.4, 0.6, { label: 'Room panel', text: t.say, r: 1.2 });
      p.take(-1.0, 0, 1.0, 0.3);
      p.end();
    }, { max: 1 });
    run(ib, ns, r.z1 - 3.0, r.z1 - 1.0, 0.8, 0.25, (x, z, a) => { const p = ib.at(x, z, a); bx(ib, L.WOOD, '#3a2418', -0.4, 0.9, 0, 0.4, 1.4, 0.2, { sides: 15 }); bx(ib, L.PAINT, '#1a1a1a', -0.25, 1.0, 0.2, 0.25, 1.15, 0.21); glow(ib, '#fff0d0', 0.6, -0.2, 1.17, 0.2, 0.2, 1.25, 0.205); p.item(0, 1.1, 0.6, { label: 'Key hatch', text: 'A hand slides a key on a big plastic fob through the slot. You never see a face.', r: 0.8 }); p.end(); }, { max: 1 });
    const nd = Math.max(1, Math.floor((W - 0.6) / 1.5));
    for (let k = 0; k < nd; k++) { const x = r.x0 + (W) * (k + 0.5) / nd; wallDoor(ib, x, r.z0, 0, { col: rng.pick(['#8a2a4a', '#2a2a4a', '#4a2a2a']), plate: true, label: `Room ${300 + k * 2 + 1}`, text: rng.pick(['A little lamp above the door is lit: occupied.', 'Locked. The lamp above the door is dark.']) }); const lp = ib.at(x, r.z0, 0); glow(ib, rng.chance(0.5) ? '#ff4f8a' : '#4a2a2a', 1.6, -0.06, 2.2, 0, 0.06, 2.3, 0.06); lp.end(); }
    P.plant(ib, cx, cz, 1.0, 'tall');
    ceilingLights(ib, 'down', { col: lk.light || '#ffc8e8', i: 0.9 });
  } else {
    // sofas around low tables, a small bar, a portrait wall or a champagne tower
    const sofaCol = m === 'hostess' ? '#f4f0ea' : m === 'host' ? '#1a1a1a' : '#5a1a2a';
    islands(ib, r.x0 + 0.3, r.z0 + 0.3, r.x1 - 0.3, r.z1 - 2.6, 2.4, 2.2, 0.4, (x, z) => {
      P.sofa(ib, x, z - 1.05, 0, 2.2, { col: sofaCol, depth: 0.75, backH: 0.55 });
      P.lowTable(ib, x, z + 0.2, 1.1, 0.6, { col: '#1a1a1a' });
      if (rng.chance(0.6)) P.sofa(ib, x, z + 1.05, PI, 1.4, { col: sofaCol, depth: 0.65, arms: false });
      const bp = ib.at(x, z + 0.2, 0, r.y0 + 0.35); ib.m(L.WHITE_GLOSS).hex(rng.pick(['#2a4a2a', '#1a1a1a', '#c8a050'])); ib.mb.cyl(-0.2, 0, 0, 0.045, 0.04, 0.32, 8, 1); ib.m(L.METAL).hex('#c8c8c8'); ib.mb.cyl(0.15, 0, 0, 0.12, 0.1, 0.18, 10, 1); bp.end();
    });
    run(ib, s, r.z0 + 0.3, r.z1 - 2.6, 1.8, 1.2, (x, z, a) => { P.backBar(ib, x, z, a, 1.8, 1.3, 0.9); P.counter(ib, ...pt(x, z, a, 0, 0.7), a, 1.8, 0.45, { top: L.I_MARBLE, topCol: '#2a2a2a', frontCol: '#1a1a1a', h: 1.05 }); ib.item(...pt(x, z, a, 0, 1.6), r.y0 + 1.0, { label: 'Order a bottle', text: t.say || 'The menu has no prices, only a little crown next to the expensive ones.', r: 1.1, buy: 'drink' }); }, { max: 1 });
    if (m === 'host' || m === 'hostess') {
      walls(ib, [ns], 1.3, 0.05, (x, z, a) => { for (let q = -1; q <= 1; q += 2) { const p = ib.at(...pt(x, z, a, q * 0.32, 0)); bx(ib, L.METAL, '#c8a050', -0.28, 1.15, 0, 0.28, 1.95, 0.03, { sides: 15 }); ib.m(L.WHITE, 0.5, F_ALWAYS).hex('#e8d8d0'); P.faceZ(ib.mb, -0.25, 1.18, 0.25, 1.92, 0.031, 0, 0, 1, 1); p.end(); } ib.item(...pt(x, z, a, 0, 0.6), r.y0 + 1.4, { label: 'Portraits', text: m === 'host' ? 'Hosts with sculpted hair and their monthly sales rank in gold numbers.' : 'Photos of the hostesses, soft-focus, with first names in looping script.', r: 1.0 }); }, { max: 2, front: 2.6 });
      const cp = ib.at(cx, cz, 0, r.y1); ib.m(L.METAL, 0.8, F_ALWAYS).hex('#fff0c8'); for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2; ib.mb.blob(Math.cos(a) * 0.4, -0.5 - (k % 2) * 0.12, Math.sin(a) * 0.4, 0.04, 0.07, 0.04, 6, 4, 0, k); } ib.m(L.METAL).hex('#c8a050'); ib.mb.cyl(0, -0.45, 0, 0.42, 0.42, 0.03, 16, 1); ib.mb.box(-0.01, -0.45, -0.01, 0.01, 0, 0.01); cp.light(0, -0.7, 0, '#fff0c8', 1.1, 5); cp.end();
    }
    if (m === 'vip') { const rp = ib.at(...(left ? [d.x1 + 0.6, r.z1 - 1.3] : [d.x0 - 0.6, r.z1 - 1.3]), 0); ib.m(L.METAL).hex('#c8a050'); for (const q of [-0.5, 0.5]) { ib.mb.cyl(q, 0, 0, 0.15, 0.15, 0.03, 10, 1); ib.mb.cyl(q, 0.03, 0, 0.025, 0.025, 0.9, 6, 0); } ib.m(L.PAINT).hex('#8a1a1a'); ib.mb.beam(-0.5, 0.88, 0, 0, 0.72, 0, 0.04, 0.04); ib.mb.beam(0, 0.72, 0, 0.5, 0.88, 0, 0.04, 0.04); rp.solid(-0.55, 0, -0.05, 0.55, 0.9, 0.05); rp.end(); }
    ceilingLights(ib, 'down', { col: lk.light || '#ffd8a0', i: 0.8 });
    for (let k = 0; k < 3; k++) { const w = k % 2 ? 'l' : 'r', [t0, t1] = span(ib, w); const [x, z, a] = wallAt(ib, w, t0 + (t1 - t0) * (0.2 + k * 0.25), 0.004); const p = ib.at(x, z, a); glow(ib, acc, 1.6, -0.06, 1.7, 0, 0.06, 1.95, 0.06); p.light(0, 1.8, 0.3, acc, 0.4, 2.5, { grp: 'lamp' }); p.end(); }
  }
  services(ib, { cassette: true });
  themeWalls(ib, 2);
  sayItem(ib);
  void D; void H;
}

// ================================================================ workshop (warehouse, garage, bikes, machines, storage)
function workshopStyle(ib) {
  return tstyle(ib, { floor: 'I_CONCRETE', floorCol: '#9a968e', wall: 'CONCRETE', wallCol: '#c8c4bc', amb: 0.95, snd: 'stone', ceil: 'CONCRETE', ceilCol: '#5a5a58', skirt: null, window: false, swing: 'wood' });
}
function workshopFill(ib) {
  const { r, d, W, D, H, cx, cz, left } = geo(ib), rng = ib.rng, { t, m } = th(ib);
  entry(ib, 2.2);
  const s = far(ib), ns = near(ib);
  if (m === 'warehouse' || m === 'storage') {
    const rh = Math.min(H - 0.3, m === 'warehouse' ? 4.6 : 2.2);
    if (m === 'warehouse') walls(ib, ['l', 'r', 'b'], 2.7, 1.1, (x, z, a) => Q.palletRack(ib, x, z, a, 2.7, rh), { front: 2.6, gap: 0.0 });
    else walls(ib, ['l', 'r', 'b'], 1.4, 0.5, (x, z, a) => P.shelfUnit(ib, x, z, a, 1.4, 0.5, rh, { goods: L.I_GOODS, band: 1, col: '#8a8e92', base: '#5a5e62' }), { front: 2.0, gap: 0.1 });
    islands(ib, r.x0 + 1.6, r.z0 + 1.6, r.x1 - 1.6, r.z1 - 2.6, 1.2, 1.2, 1.2, (x, z) => { bx(ib, L.WOOD, '#b8946a', x - 0.55, r.y0, z - 0.55, x + 0.55, r.y0 + 0.14, z + 0.55); P.boxes(ib, x, z - 0.3, rng.range(0, 3), rng.int(2, 4)); ib.take(x - 0.6, z - 0.6, x + 0.6, z + 0.6); });
    if (m === 'warehouse' && W > 4 && D > 7) { const fx = left ? r.x1 - 1.0 : r.x0 + 1.0, fz = r.z1 - 3.6; if (ib.free(fx - 0.6, fz - 1.2, fx + 0.6, fz + 1.2)) { const p = ib.at(fx, fz, 0); bx(ib, L.PAINT, '#f0c020', -0.55, 0.25, -0.9, 0.55, 1.2, 0.6, { sides: 15 }); bx(ib, L.METAL, '#2a2a2a', -0.5, 1.2, -0.6, 0.5, 2.1, 0.5); bx(ib, L.METAL, '#3a3a3a', -0.35, 0.05, 0.6, 0.35, 2.0, 0.7); for (const q of [-0.25, 0.25]) bx(ib, L.METAL, '#5a5a5a', q - 0.05, 0.02, 0.7, q + 0.05, 0.07, 1.6); ib.m(L.PAINT).hex('#1a1a1a'); for (const [wx, wz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.4], [0.5, 0.4]]) ib.mb.xcyl(wx - 0.1, wx + 0.1, 0.25, wz, 0.25, 10, true); p.solid(-0.6, 0, -0.9, 0.6, 2.1, 1.6); p.take(-0.6, -0.9, 0.6, 1.6); p.item(0, 1.2, 1.9, { label: 'Forklift', text: 'Forks down, key out, a hi-vis vest thrown over the seat.', r: 1.2 }); p.end(); } }
    ceilingLights(ib, 'panel', { col: '#f4f8ff', i: 1.3, w: 1.4, d: 0.2 });
  } else if (m === 'garage') {
    const lift = W > 4.4 && D > 6.4 && H > 3.6;
    if (D > 5.4 && W > 3.2) Q.car(ib, cx, (r.z0 + r.z1 - 1.0) / 2, 0, rng.pick(['#c8c8c8', '#2a2a2a', '#8a1a1a', '#e8e4dc', '#2a4a8a', '#3a6a4a']), { lift });
    walls(ib, ['b'], 1.8, 0.7, (x, z, a) => Q.workbench(ib, x, z, a, 1.8), { max: 1 });
    walls(ib, [s], 0.8, 0.5, (x, z, a) => P.cabinet(ib, x, z, a, 0.75, 1.0, 0.5, '#c82820', { layer: L.METAL, line: '#8a1a1a', text: 'A red tool chest, every drawer labelled: 8 mm, 10 mm, "misc", "Don\'t".', label: 'Tool chest' }), { max: 2, front: 2.0 });
    for (let k = 0; k < 2; k++) { const p0 = wallAt(ib, ns, r.z0 + 0.6 + k * 0.7, 0.4); if (ib.free(p0[0] - 0.35, p0[1] - 0.35, p0[0] + 0.35, p0[1] + 0.35)) { const p = ib.at(p0[0], p0[1], 0); ib.m(L.PAINT).hex('#1a1a1a'); for (let j = 0; j < 4; j++) ib.mb.cyl(0, j * 0.2, 0, 0.32, 0.32, 0.19, 14, 3); p.solid(-0.32, 0, -0.32, 0.32, 0.8, 0.32); p.take(-0.35, -0.35, 0.35, 0.35); p.end(); } }
    ceilingLights(ib, 'panel', { col: '#f4f8ff', i: 1.3, w: 1.4, d: 0.2 });
    const rp = ib.at(...wallAt(ib, s, r.z1 - 0.6, 0)); bx(ib, L.PAINT, '#3a3a3a', -0.15, 1.6, 0, 0.15, 1.8, 0.12); rp.emitter('radio', 0, 1.7, 0.1); rp.end();
  } else if (m === 'bikes') {
    walls(ib, [s, ns], 2.0, 1.6, (x, z, a) => Q.bikeRow(ib, x, z, a, 2.0), { front: 2.4, gap: 0.2 });
    walls(ib, ['b'], 1.6, 0.7, (x, z, a) => Q.workbench(ib, x, z, a, 1.6, { text: 'A tub of water for finding punctures, tyre levers, a pump with a cracked gauge.' }), { max: 1 });
    const hp = ib.at(cx, cz, 0, r.y1); ib.m(L.PAINT).hex('#1a1a1a'); for (let k = 0; k < 5; k++) { ib.mb.box(-1 + k * 0.45, -0.9, -0.01, -0.97 + k * 0.45, 0, 0.01); } hp.end();
    ceilingLights(ib, 'panel', { i: 1.3 });
  } else {
    islands(ib, r.x0 + 0.8, r.z0 + 0.6, r.x1 - 0.8, r.z1 - 2.6, 2.0, 1.6, 0.8, (x, z, k) => Q.machineTool(ib, x, z - 0.7, 0, k % 2 ? 'mill' : 'lathe'));
    walls(ib, ['b', s], 1.8, 0.7, (x, z, a) => Q.workbench(ib, x, z, a, 1.8), { max: 2, front: 2.4 });
    walls(ib, [ns], 1.4, 0.5, (x, z, a) => P.shelfUnit(ib, x, z, a, 1.4, 0.5, Math.min(2.0, H - 0.4), { goods: L.I_GOODS, band: 3, col: '#5a7a6a', base: '#3a3a3a' }), { max: 2, front: 2.4 });
    ceilingLights(ib, 'panel', { col: '#f4f8ff', i: 1.3, w: 1.4, d: 0.2 });
  }
  services(ib, { ac: false, outlets: 2 });
  dressWalls(ib, 3, ['notice', 'poster', 'clock'], { walls: [s], free: false });
  sayItem(ib, 1.6);
  void d; void t;
}

// ================================================================ gallery
function galleryStyle(ib) {
  return tstyle(ib, { floor: 'I_CONCRETE', floorCol: '#d8d8d4', wallCol: '#f8f8f6', amb: 1.15, snd: 'stone', ceil: 'I_PLASTER', ceilCol: '#f8f8f6', skirt: null, swing: 'glass' });
}
function galleryFill(ib) {
  const { r, d, W, D, H, cx, cz, left } = geo(ib), rng = ib.rng, { t } = th(ib);
  entry(ib, 1.8);
  const s = far(ib);
  // large works on the walls, evenly hung, each lit
  for (const w of ['l', 'r', 'b']) {
    const [t0, t1] = w === 'b' ? [r.x0, r.x1] : [r.z0, r.z1 - 1.4];
    const n = Math.max(1, Math.floor((t1 - t0) / 2.4));
    for (let k = 0; k < n; k++) {
      const tt = t0 + (t1 - t0) * (k + 0.5) / n, [x, z, a] = wallAt(ib, w, tt, 0.004);
      const pw = rng.range(0.8, 1.6), ph = pw * rng.range(0.6, 1.25), y = 1.55;
      const p = ib.at(x, z, a);
      bx(ib, L.WOOD, rng.pick(['#f4f4f2', '#1a1a1a', '#c8a878']), -pw / 2 - 0.03, y - ph / 2 - 0.03, 0, pw / 2 + 0.03, y + ph / 2 + 0.03, 0.04, { sides: 15 });
      const base = rng.pick(['#e8e0d0', '#2a3a5a', '#c84a3a', '#f4f2ea', '#1a1a1a', '#5a7a6a']);
      ib.m(L.PAINT).hex(base); P.faceZ(ib.mb, -pw / 2, y - ph / 2, pw / 2, y + ph / 2, 0.041, 0, 0, 1, 1);
      for (let q = 0; q < 6; q++) { const xx = rng.range(-pw / 2 + 0.05, pw / 2 - 0.25), yy = rng.range(y - ph / 2 + 0.05, y + ph / 2 - 0.25); bx(ib, L.PAINT, rng.pick(['#c83028', '#2a4a8a', '#e8c040', '#f4f2ea', '#1a1a1a', '#e87a3a']), xx, yy, 0.041, xx + rng.range(0.05, 0.3), yy + rng.range(0.05, 0.3), 0.043); }
      if (rng.chance(0.35)) { ib.m(L.PAINT).hex('#d8262e'); P.discZ(ib.mb, pw / 2 + 0.12, y - ph / 2 + 0.05, 0.005, 0.025, 8); }
      p.light(0, Math.min(H - 0.3, y + ph / 2 + 0.6), 0.8, '#fff8f0', 0.45, 2.5, { grp: 'lamp' });
      p.item(0, y, 0.6, { label: 'Look at the work', text: rng.pick(['Untitled (Blue Hour), acrylic on canvas. The label says 380,000 yen.', 'A grid of tiny drawings of the same street corner at different hours.', 'Thick paint, scraped back to show the layers under it. A red dot: sold.', 'A photograph of an empty swimming pool, printed very large.']), r: 1.0 });
      p.end();
    }
  }
  // a plinth or two in the middle, a bench, the desk with the price list
  islands(ib, r.x0 + 1.6, r.z0 + 1.6, r.x1 - 1.6, r.z1 - 2.6, 0.6, 0.6, 2.0, (x, z, k) => { if (k > 1) return; const p = ib.at(x, z, 0); bx(ib, L.PAINT, '#f8f8f6', -0.3, 0, -0.3, 0.3, 0.95, 0.3, { sides: 15 }); ib.m(L.METAL, 0, 0).hex(rng.pick(['#c8a050', '#3a3a3a', '#c8c8c8', '#8a4a2a'])); ib.mb.blob(0, 1.25, 0, 0.18, 0.3, 0.14, 8, 6, 0.25, k + 3); p.solid(-0.3, 0, -0.3, 0.3, 1.5, 0.3); p.take(-0.4, -0.4, 0.4, 0.4); p.item(0, 1.2, 0.7, { label: 'Sculpture', text: 'Cast bronze, a shape somewhere between a stone and a sleeping animal.', r: 0.9 }); p.end(); });
  if (D > 5 && ib.free(cx - 0.8, cz - 0.3, cx + 0.8, cz + 0.3)) P.sofa(ib, cx, cz - 0.25, 0, 1.4, { col: '#2a2a2a', back: false, depth: 0.45, h: 0.42 });
  run(ib, s, r.z1 - 2.6, r.z1 - 1.0, 1.2, 0.6, (x, z, a) => { Q.desk(ib, x, z, a, { w: 1.1, mon: 0, col: '#f8f8f6', chair: true, text: t.say || 'A typed list of works with prices, a visitors\' book, a stack of postcards.', label: 'Price list' }); }, { max: 1 });
  ceilingLights(ib, 'track', { col: '#fff8f0', i: 1.0 });
  services(ib, { cassette: true, exit: true });
  void d; void left;
}

// ================================================================ vending corner, smoking room
function vendingStyle(ib) {
  const { m } = th(ib);
  return tstyle(ib, { floor: 'TILE_SMALL', floorCol: '#a8a49c', floorTile: 1, wallCol: m === 'smoke' ? '#d8d0b8' : '#e8e8e4', amb: 1.0, snd: 'tile', ceil: 'I_PLASTER', ceilCol: '#e8e8e4', window: false });
}
function vendingFill(ib) {
  const { r, d, W, D, H, cx, left } = geo(ib), rng = ib.rng, { t, m } = th(ib);
  entry(ib, 1.4, 0.2);
  if (m === 'smoke') {
    for (let k = 0; k < Math.max(1, Math.floor(W / 1.6)); k++) { const x = r.x0 + W * (k + 0.5) / Math.max(1, Math.floor(W / 1.6)), z = (r.z0 + r.z1 - 1.0) / 2; if (!ib.free(x - 0.25, z - 0.25, x + 0.25, z + 0.25)) continue; const p = ib.at(x, z, 0); ib.m(L.METAL).hex('#8a8a88'); ib.mb.cyl(0, 0, 0, 0.18, 0.18, 0.03, 10, 1); ib.mb.cyl(0, 0.03, 0, 0.05, 0.05, 0.85, 8, 0); ib.mb.cyl(0, 0.88, 0, 0.2, 0.18, 0.08, 12, 1); p.solid(-0.2, 0, -0.2, 0.2, 0.96, 0.2); p.take(-0.25, -0.25, 0.25, 0.25); p.item(0, 1.0, 0.4, { label: 'Ashtray', text: 'A steel ashtray full of sand and butts. The air is blue-grey.', r: 0.8 }); p.emitter('aircon', 0, 2.0, 0); p.end(); }
    run(ib, 'b', r.x0 + 0.2, r.x1 - 0.2, Math.min(2.0, W - 0.4), 0.5, (x, z, a) => P.sofa(ib, x, z, a, Math.min(1.8, W - 0.6), { col: '#5a5a58', back: false, depth: 0.4, h: 0.42 }), { max: 1 });
    const fp = ib.at(cx, r.z0, 0, r.y1 - 0.5); bx(ib, L.METAL, '#c8c8c4', -0.25, -0.25, 0, 0.25, 0.25, 0.08); ib.m(L.METAL).hex('#3a3a3a'); P.ringZ(ib.mb, 0, 0, 0.081, 0.05, 0.2, 12); fp.end();
    for (let k = 0; k < 2; k++) { const w = k ? 'l' : 'r', [t0, t1] = span(ib, w); if (t1 - t0 > 1) P.wallPoster(ib, ...wallAt(ib, w, (t0 + t1) / 2, 0.004), 1.6, 0.4, 'notice'); }
  } else {
    walls(ib, ['b', 'l', 'r'], 1.05, 0.8, (x, z, a) => P.vendingIn(ib, x, z, a), { max: 4, front: 1.6, gap: 0.05 });
    if (W > 2.6) run(ib, 'b', r.x0 + 0.2, r.x1 - 0.2, 1.0, 0.4, (x, z, a) => P.sofa(ib, x, z, a, 0.9, { col: '#3a5a8a', back: false, depth: 0.4, h: 0.42 }), { max: 1 });
    P.trashBin(ib, left ? r.x1 - 0.3 : r.x0 + 0.3, r.z1 - 0.4, '#3a6a3a');
  }
  P.panel(ib, cx, (r.z0 + r.z1) / 2, 0.6, 0.6, { col: '#f4f8ff', i: 1.1, range: 4 });
  P.smokeDetector(ib, cx + 0.4, (r.z0 + r.z1) / 2);
  P.lightSwitch(ib, ...wallAt(ib, left ? 'r' : 'l', r.z1 - 0.35), 'main');
  sayItem(ib, 1.0);
  void d; void D; void H; void t; void rng;
}

// ---------------------------------------------------------------- registry (merged into layouts.js)
export const ROOMS = {
  store: { n: 1, style: storeStyle, fill: storeFill },
  food: { n: 1, style: foodStyle, fill: foodFill },
  salon: { n: 1, style: salonStyle, fill: salonFill },
  clinic: { n: 1, style: clinicStyle, fill: clinicFill },
  gym: { n: 1, style: gymStyle, fill: gymFill },
  booths: { n: 1, style: boothsStyle, fill: boothsFill },
  parlor: { n: 1, style: parlorStyle, fill: parlorFill },
  office: { n: 1, style: officeStyle, fill: officeFill },
  studio: { n: 1, style: studioStyle, fill: studioFill },
  classroom: { n: 1, style: classroomStyle, fill: classroomFill },
  service: { n: 1, style: serviceStyle, fill: serviceFill },
  stage: { n: 1, style: stageStyle, fill: stageFill },
  lounge: { n: 1, style: loungeStyle, fill: loungeFill },
  workshop: { n: 1, style: workshopStyle, fill: workshopFill },
  gallery: { n: 1, style: galleryStyle, fill: galleryFill },
  vending: { n: 1, style: vendingStyle, fill: vendingFill },
};
export { th, tstyle, far, near, till, sayItem, themeWalls, islands, walls, gondola, ceilingLights };

// ================================================================ theme finish (the older kinds)
// Bars, cafés, clothing shops and the rest keep their own layouts; their theme adds its
// look (style()), its wall decals and a few things of its own, wherever there is still room.
export function themeFinish(ib) {
  const T = ib.T;
  if (!T) return;
  const { r, d, W, D, H, cx } = geo(ib), rng = ib.rng, lk = T.look || {}, m = T.mode, acc = lk.accent || '#c82820';
  const k = ib.kind, sides = ['l', 'r'];
  const onWall = (ws, uw, dd, fn, o = {}) => { for (const w of ws) if (run(ib, w, w === 'b' ? r.x0 + 0.3 : r.z0 + 0.3, w === 'b' ? r.x1 - 0.3 : r.z1 - 1.6, uw, dd, fn, { max: 1, ...o })) return true; return false; };
  if (k === 'bar') {
    if (m === 'punk') { dressWalls(ib, 14, ['sticker', 'stickers', 'flyer', 'tag', 'graffiti', 'poster'], { free: false }); onWall(['b', ...sides], 0.7, 0.5, (x, z, a) => { P.speaker(ib, x, z, a, 1.3); }); }
    if (m === 'listening') { let n = 0; for (const w of ['b']) run(ib, w, r.x0 + 0.3, r.x1 - 0.3, 0.8, 0.6, (x, z, a) => { if (n++ < 2) { P.speaker(ib, x, z, a, 1.4); const p = ib.at(x, z, a); ib.m(L.METAL).hex('#c8a050'); ib.mb.cyl(0, 1.4, 0.3, 0.05, 0.28, 0.45, 14, 0); p.end(); } }, { max: 2, gap: Math.max(0.2, W - 2.4) }); onWall(sides, 1.4, 0.32, (x, z, a) => P.bookshelf(ib, x, z, a, 1.4, Math.min(2.1, H - 0.3), 0.32, { col: '#2a1a10', text: 'Thousands of LPs, spine out, floor to ceiling. The owner pulls one without looking.' })); }
    if (m === 'jazz') onWall(['b', ...sides], 1.6, 1.6, (x, z, a) => Q.piano(ib, ...pt(x, z, a, 0, 0.9), a + PI));
    if (m === 'hidden') onWall(sides, 1.2, 0.35, (x, z, a) => P.bookshelf(ib, x, z, a, 1.2, Math.min(2.1, H - 0.3), 0.35, { col: '#3a2418', text: 'One of the books is a lever. The bartender pretends not to have seen you look.' }));
  } else if (k === 'club' && m === 'techno') {
    for (let q = 0; q < 3; q++) ib.light(r.x0 + W * (q + 0.5) / 3, r.y1 - 0.3, (r.z0 + r.z1) / 2, rng.pick(['#ff2a2a', '#ffffff', '#2a4aff']), 0.7, 6, { grp: 'deco' });
    dressWalls(ib, 6, ['flyer', 'sticker', 'tag'], { free: false });
  } else if (k === 'clothing' || k === 'vintage' || k === 'boutique') {
    if (m === 'skatewear') onWall(['b', ...sides], 1.4, 0.15, (x, z, a) => Q.deckWall(ib, x, z, a, 1.4, H > 2.9 ? 2 : 1));
    if (m === 'surf') onWall(sides, 1.2, 0.15, (x, z, a) => { const p = ib.at(x, z, a); for (let q = 0; q < 3; q++) { ib.m(L.WHITE_GLOSS).hex(rng.pick(['#f4f0e0', '#8ad8e8', '#f8c848', '#e86a4a'])); ib.mb.rbox(-0.5 + q * 0.38, 0.3, 0.02 + q * 0.035, -0.22 + q * 0.38, Math.min(2.4, H - 0.2), 0.05 + q * 0.035, 0.12, 2, 0.01, true); } p.take(-0.6, 0, 0.6, 0.15); p.item(0, 1.2, 0.6, { label: 'Surfboards', text: 'Longboards and a single fin, wax still on the decks. Not for sale, says a card.', r: 0.9 }); p.end(); });
    if (m === 'goth') { P.pendant(ib, cx, (r.z0 + r.z1) / 2, Math.min(2.3, H - 0.4), { shade: 'globe', col: '#1a1a1a', light: '#ff9a6a', i: 0.8, range: 5 }); onWall(sides, 0.7, 0.1, (x, z, a) => P.mirror(ib, x, z, a, 0.6, 1.8, 0.15)); }
    if (m === 'boxlogo' && H > 2.6) neonSign(ib, cx, r.z0, 0, Math.min(2.3, H - 0.5));
    if (m === 'y2k') { dressWalls(ib, 8, ['sticker', 'stickers', 'poster'], { free: false }); onWall(sides, 1.0, 0.5, (x, z, a) => Q.gacha(ib, x, z, a, 2)); }
  } else if (k === 'arcade' && m === 'esports') {
    onWall(['b'], Math.min(3.0, W - 1.0), 0.3, (x, z, a) => Q.tvWall(ib, x, z, a, Math.min(2.8, W - 1.2), 2, 1.1));
  } else if (k === 'lobby' && m === 'hotel') {
    onWall(sides, 1.1, 0.6, (x, z, a) => { const p = ib.at(...pt(x, z, a, 0, 0.3), a + PI / 2); ib.m(L.METAL).hex('#c8a050'); ib.mb.box(-0.45, 0.15, -0.25, 0.45, 0.18, 0.25); for (const s of [-0.43, 0.43]) ib.mb.box(s - 0.015, 0.15, -0.015, s + 0.015, 1.7, 0.015); ib.mb.box(-0.45, 1.68, -0.02, 0.45, 1.72, 0.02); ib.m(L.PAINT).hex('#2a2a2a'); ib.mb.rbox(-0.35, 0.18, -0.2, 0.1, 0.75, 0.2, 0.04, 2, 0.02, true); ib.m(L.PAINT).hex('#8a4a2a'); ib.mb.rbox(0.12, 0.18, -0.18, 0.4, 0.55, 0.18, 0.04, 2, 0.02, true); p.solid(-0.47, 0, -0.27, 0.47, 1.72, 0.27); p.take(-0.5, -0.3, 0.5, 0.3); p.item(0, 1.0, 0.7, { label: 'Luggage cart', text: 'A brass luggage cart with two suitcases and a garment bag, waiting for the lift.', r: 0.9 }); p.end(); });
  } else if (k === 'laundry' && m === 'shared') {
    onWall(sides, 1.2, 0.05, (x, z, a) => Q.board(ib, x, z, a, 1.0, 0.8, 1.1, 'pin'));
  } else if (k === 'cafe' && (m === 'third' || m === 'matcha')) {
    for (let q = 0; q < 2; q++) { const [x, z] = wallAt(ib, rng.pick(sides), rng.range(r.z0 + 0.6, r.z1 - 1.8), 0.35); if (ib.free(x - 0.25, z - 0.25, x + 0.25, z + 0.25, 0.5)) P.plant(ib, x, z, rng.range(0.8, 1.2), m === 'matcha' ? 'tall' : 'leafy'); }
  }
  // the theme's own posters, its neon, and what it is like
  if (lk.decals && k !== 'bar') dressWalls(ib, 3, lk.decals, { free: false });
  if (lk.neon && H > 2.6) { const w = rng.pick(sides), [t0, t1] = span(ib, w); if (t1 - t0 > 2) neonSign(ib, ...wallAt(ib, w, rng.range(t0 + 0.8, t1 - 0.8), 0.004), Math.min(2.2, H - 0.5)); }
  sayItem(ib, 1.3);
  void d; void D; void acc;
}
