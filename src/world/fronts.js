// Street fronts of the shops: what the ground storey of a place is made of and what stands and
// hangs before it. Every trade has a few designs of its own, a shop takes one by its seed and
// colours it from its board (shopsigns.js), so a street reads at a glance: polished stone and
// box trees, tiles and lanterns, crates on the pavement, a wall of bulbs.
//
// A design: { m: [layer, colour] of piers and fascia, low: [layer, colour] under the windows,
// frame: window frames, x: what is added on the street side (EXTRA below) }. In place of a
// colour: 'bg' the board's, 'ink' its lettering, 'soft' the paler of the two, 'deep' the darker.
import { adOf } from './adplaces.js';
import { ADLIST } from '../gfx/adlist.js';
import { L } from '../gfx/textures.js';
import { F_GLASS } from '../gfx/builder.js';
import { PRINT, cell } from '../gfx/prints.js';
import { hashInt } from '../core/rng.js';
import { signOf } from './shopsigns.js';
import { writeText, writeWord, writeDown } from '../gfx/glyphs.js';
import { writeEmblem, emblemOf } from '../gfx/emblems.js';
import { Frame, isClear, claim } from './kit.js';
import { chochin } from './props.js';
import { bare as bareIB } from './vending.js';
import { gacha, GACHA_W, crateGoods, sampleDish } from './smalls.js';

const D = (m, low, frame, x = '') => ({ m, low, frame, x: x.split(' ').filter(Boolean) });
const GROUPS = {
  luxe: ['handbags jeweller watches', [D(['I_MARBLE', '#e9e4da'], ['I_MARBLE', '#cfc6b6'], '#b8964e', 'lamps trees'), D(['STONE_PATH', '#5a5650'], ['METAL', '#a88a52'], '#a88a52', 'lamps strip'), D(['PAINT', 'deep'], ['I_MARBLE', '#2c2a2a'], '#c0a060', 'trees strip')]],
  noir: ['gothsilver goth avantgarde brutalist', [D(['WOOD', '#1c1613'], ['WOOD', '#120e0c'], '#8e8e8a', 'lamps slats'), D(['CONCRETE', '#8f8d88'], ['CONCRETE', '#6f6d69'], '#1a1a1c', 'strip'), D(['CORRUGATED', '#2c2d30'], ['METAL', '#3c3e42'], '#6a6c70', 'lamps')]],
  wear: ['fastfashion minimalchain basics basics2 threestripe swoosh greymile', [D(['PAINT', '#f4f3f0'], ['PAINT', 'bg'], '#26272a', 'strip'), D(['PANEL_GRID', '#d9dadb'], ['METAL', '#8e9296'], '#3a3c40', 'blade'), D(['PAINT', 'bg'], ['CONCRETE', '#b8b5ae'], '#1c1c1e', 'strip blade'), D(['TILE_SMALL', '#eceae4'], ['TILE_SMALL', 'deep'], '#2c2e32', 'strip')]],
  street: ['jpstreet boxlogo apecamo surfscript triskate skateshop resale denim', [D(['CONCRETE', '#a6a39c'], ['WOOD', '#a07c54'], '#2a2a2c', 'lamps bench'), D(['BRICK_RED', '#b8846c'], ['BRICK_RED', '#8c5c48'], '#1e1e20', 'lamps'), D(['CORRUGATED', '#8d9296'], ['METAL', '#5c6064'], '#2c2e30', 'aboard'), D(['WOOD', '#b48c62'], ['CONCRETE', '#8e8b85'], '#3a2c20', 'bench trees')]],
  thrift: ['vintagecl vintage2 vintage3 y2kthrift zines', [D(['WOOD', '#7c5a3e'], ['WOOD', '#4c3626'], '#e4d8bc', 'bulbs rack'), D(['PAINT', '#2f5a4c'], ['BRICK', '#a88a70'], '#e8dcc0', 'rack aboard'), D(['BRICK_RED', '#a87460'], ['WOOD', '#5a4230'], '#d8c48c', 'bulbs aboard'), D(['PAINT', '#c8743a'], ['PAINT', '#3a4a5a'], '#f0e4c8', 'rack flags')]],
  records: ['records cds hardcore', [D(['PAINT', 'bg'], ['WOOD', '#4a3828'], '#1c1c1e', 'crates blade'), D(['BRICK', '#8c7264'], ['PAINT', '#1e1e20'], 'soft', 'crates aboard')]],
  books: ['bookstore stationery manga animegoods retrogames toyshop', [D(['WOOD', '#94714c'], ['WOOD', '#5e4630'], '#efe6d2', 'crates lamps'), D(['PAINT', 'bg'], ['PAINT', 'ink'], '#f2f2ee', 'blade posters'), D(['TILE_SMALL', '#e6e2d6'], ['PAINT', 'deep'], '#4a4c50', 'posters flags')]],
  tech: ['computers electronics cameras phonerepair camerarepair', [D(['PAINT', '#f2f3f4'], ['PAINT', 'bg'], '#9aa0a4', 'blade posters'), D(['PAINT', 'bg'], ['METAL', '#8a8e92'], '#d8dadc', 'posters flags strip'), D(['PANEL_GRID', '#c4c8cc'], ['METAL', '#6a6e72'], '#2a2c30', 'strip')]],
  bazaar: ['discount hundred pharmacy supermarket greengrocer kitchenware', [D(['PAINT', 'bg'], ['PAINT', 'ink'], '#d8dadc', 'crates posters flags'), D(['PAINT', '#f6f4ec'], ['PAINT', 'deep'], '#c8ccd0', 'crates posters blade'), D(['TILE_SMALL', 'soft'], ['CONCRETE', '#9a978f'], '#8a8e92', 'crates flags')]],
  care: ['cosmetics optician florist barber hairsalon nails', [D(['PAINT', '#f3efe8'], ['WOOD', '#c09a70'], '#c8b490', 'trees lamps'), D(['TILE_SMALL', '#dfe6e2'], ['TILE_SMALL', '#8aa49a'], '#f4f4f0', 'trees aboard'), D(['PAINT', 'bg'], ['I_MARBLE', '#e6e2dc'], '#2c2c2e', 'strip')]],
  home: ['furniture gallery pottery coworking startup', [D(['WOOD', '#a8845c'], ['CONCRETE', '#b4b0a8'], '#2e2620', 'trees bench'), D(['PAINT', '#e9e4d8'], ['WOOD', '#8a6a48'], '#3a3630', 'bench lamps')]],
  coffee: ['chaincafe thirdwave cafe matcha', [D(['WOOD', '#6e4e36'], ['WOOD', '#4a3424'], '#1e1a18', 'lamps bench'), D(['BRICK_RED', '#a87c66'], ['PAINT', 'deep'], '#201e1c', 'bench aboard'), D(['CONCRETE', '#b4b1aa'], ['WOOD', '#b48e62'], '#2c2c2e', 'bench trees'), D(['TILE_SMALL', 'deep'], ['WOOD', '#7c5a3c'], '#e4dccb', 'lamps aboard')]],
  kissa: ['kissaten', [D(['BRICK_RED', '#8c5a46'], ['BRICK_RED', '#6a4234'], '#c8a868', 'lamps case'), D(['WOOD', '#5c3e2a'], ['STONE_PATH', '#9a948a'], '#d0b47c', 'case bulbs'), D(['PAINT', '#e8dcc0'], ['WOOD', '#6a4630'], '#6a4630', 'case trees')]],
  sweet: ['bakery donuts dessert bubbletea', [D(['PAINT', '#f6e6dc'], ['TILE_SMALL', 'bg'], '#ffffff', 'bulbs aboard'), D(['TILE_SMALL', '#f2f0e8'], ['WOOD', '#c49c70'], '#8a6a4a', 'bench bulbs'), D(['PAINT', 'bg'], ['TILE_SMALL', '#f4f1ea'], '#f4f1ea', 'aboard flags')]],
  quick: ['burger1 burger2 chicken pizza', [D(['PAINT', 'bg'], ['TILE_SMALL', '#f0ece2'], '#e8e4da', 'strip posters'), D(['WOOD', '#a87c54'], ['TILE_SMALL', 'bg'], '#2a2a2c', 'lamps posters'), D(['TILE_SMALL', '#f4f2ec'], ['TILE_SMALL', 'bg'], '#c8ccd0', 'blade posters')]],
  bowl: ['teishoku curry udon ramen ramenbooth burger', [D(['PAINT', 'bg'], ['TILE_SMALL', '#e6dfcf'], '#5a4a3a', 'flags noren'), D(['WOOD', '#6a4a32'], ['WOOD', '#4a3222'], '#3a2a1e', 'noren lanterns'), D(['TILE_SMALL', '#2c2826'], ['TILE_SMALL', 'bg'], '#8a7a60', 'noren case'), D(['PAINT', '#efe6d0'], ['WOOD', '#7a5638'], '#4a3626', 'flags case lamps')]],
  fine: ['sushi kaiten teashop wagashi kimono', [D(['WOOD', '#c09468'], ['STONE_PATH', '#7c7870'], '#a87e54', 'noren trees'), D(['PAINT', '#e6dcc6'], ['WOOD', '#6e4e34'], '#6e4e34', 'noren slats'), D(['WOOD', '#4a3426'], ['STONE_PATH', '#8c877e'], '#3a281c', 'slats lamps')]],
  grill: ['yakiniku yakitori izakaya standbar okonomiyaki', [D(['WOOD', '#4e3626'], ['WOOD', '#33241a'], '#2a1e16', 'lanterns noren crates'), D(['CORRUGATED', '#8a5a44'], ['WOOD', '#6a4a32'], '#3a2c20', 'lanterns crates flags'), D(['PAINT', 'bg'], ['WOOD', '#4a3424'], '#2c2018', 'lanterns posters'), D(['TILE_SMALL', '#3a3634'], ['WOOD', '#5c4230'], '#1e1814', 'noren blade')]],
  night: ['bar cocktail hiddenbar jazzbar clublounge punkbar listening livehouse', [D(['WOOD', '#3a2a22'], ['WOOD', '#241a15'], '#a88a52', 'lamps'), D(['BRICK_RED', '#6c4a3e'], ['PAINT', '#1c1a1a'], '#2a2624', 'lamps blade'), D(['TILE_SMALL', '#24403a'], ['TILE_SMALL', '#1a2e2a'], '#b8965a', 'strip')]],
  play: ['arcade karaoke pachinko mangacafe netcafe esports bowling poolhall cinema', [D(['PAINT', 'bg'], ['PAINT', 'ink'], '#c8ccd0', 'bulbs blade posters'), D(['PANEL_GRID', 'deep'], ['METAL', '#6e7276'], '#d0d4d8', 'strip blade posters'), D(['WHITE_GLOSS', 'soft'], ['PAINT', 'deep'], '#2a2a2e', 'bulbs flags')]],
  office: ['bank realestate language hotelreception capsule drycleaner bikeshop gym boxing yoga', [D(['PANEL_GRID', '#d4d6d6'], ['CONCRETE', '#8e8c86'], '#6a6e72', 'strip'), D(['PAINT', '#f0efea'], ['PAINT', 'bg'], '#9a9ea2', 'flags blade'), D(['CONCRETE', '#bab7b0'], ['METAL', '#7c8084'], '#3a3c40', 'trees strip')]],
};
const OF = {};
for (const g in GROUPS) for (const t of GROUPS[g][0].split(' ')) OF[t] = GROUPS[g][1];

const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const lum = (hex) => { const [r, g, b] = rgb(hex); return r * 0.3 + g * 0.59 + b * 0.11; };
const mix = (a, b, t) => '#' + rgb(a).map((q, i) => Math.round(q + (rgb(b)[i] - q) * t).toString(16).padStart(2, '0')).join('');

// The front of a venue: { design, col (its colours), Fs (for the storefront of the room) } or
// null (wooden houses and places without a trade design keep the front of their building).
export function frontOf(v) {
  if (v._front !== undefined) return v._front;
  const l = v.theme && v.front && v.front.style !== 'wood' && OF[v.theme.id];
  if (!l) return (v._front = null);
  const s = signOf(v), h = hashInt(v.seed & 0xffffff, 0x2f7) >>> 0, d = l[h % l.length];
  const bg = s.box || s.bg || '#3a3c40', ink = s.ink || '#f2efe8', dark = lum(bg) < lum(ink);
  // (strong colours are taken back a little: paint on a wall is never as loud as a light box)
  const col = { bg: mix(bg, '#6a6660', 0.12), ink: mix(ink, '#6a6660', 0.12), soft: mix(dark ? ink : bg, '#d8d2c6', 0.35), deep: mix(dark ? bg : ink, '#1c1a1a', 0.25) };
  const c = (k) => col[k] || k, own = v.br && v.theme.look && v.theme.look.ext;
  const Fs = { ext: own || c(d.m[1]), extLayer: own ? L.PAINT : L[d.m[0]], bulk: c(d.low[1]), bulkLayer: L[d.low[0]], frame: (v.br && v.theme.look && v.theme.look.frame) || c(d.frame) };
  return (v._front = { design: d, col, Fs, h });
}

// ---------------------------------------------------------------- on the street side
// Each: (e) => put up or skip. e: { ctx, b, v, F, x0, x1 (the front), top (under the board),
// d0, d1 (the door), h, s (the sign), col, side (+1 / -1), at (a free width by the wall) }.
const tryBox = (e, x0, y0, x1, y1, z, solid, door) => {
  const box = e.F.wbox(x0, y0, 0.03, x1, y1, z);
  // (the strip a shop keeps free along its front is its own to use; its doorway is not)
  if (!isClear(e.b, box, { busy: (e.b.busy || []).filter((q) => (door ? !e.v.keep.includes(q) : q !== e.v.keep[0])) })) return false;
  const c = e.ctx;
  let k = null;
  if (solid && c.walkY) {
    // (each piece stands on the pavement where it is, not where the house's corner is; and not
    // half over the edge of a terrace)
    const Y = [0.05, z].flatMap((d) => [x0 + 0.05, (x0 + x1) / 2, x1 - 0.05].map((x) => c.walkY(e.F.wx(x, d), e.F.wz(x, d))));
    k = Math.min(...Y);
    if (Math.max(...Y) - k > 0.3) return false;
  }
  claim(e.b, box);
  if (solid) {
    if (k !== null) c.setLift(() => k);
    e.F.box(c, x0, y0, 0, x1, y1, z);
  }
  return true;
};
const EXTRA = {
  // wall lamps on both sides of the door
  lamps(e) {
    for (const x of [e.d0 - 0.42, e.d1 + 0.42]) {
      if (x < e.x0 + 0.1 || x > e.x1 - 0.1 || !tryBox(e, x - 0.09, 1.72, x + 0.09, 2.2, 0.26)) continue;
      const mb = e.ctx.mb; e.F.use(mb).mat(L.METAL).hex('#2c2a28').box(x - 0.04, 1.84, 0, x + 0.04, 2.04, 0.05, { bottom: true }).box(x - 0.075, 2.1, 0.05, x + 0.075, 2.13, 0.21, { bottom: true });
      mb.mat(L.WHITE, 2.2, 0, 0.1).hex('#ffdca8').box(x - 0.055, 1.8, 0.07, x + 0.055, 2.1, 0.19, { bottom: true }); mb.reset();
    }
  },
  // a line of light under the board
  strip(e) {
    const y = e.top - 0.07; if (!tryBox(e, e.x0, y - 0.03, e.x1, y + 0.03, 0.12)) return;
    const mb = e.ctx.mb; e.F.use(mb).mat(L.METAL).hex('#4a4c50').box(e.x0, y, 0, e.x1, y + 0.03, 0.1, { bottom: true });
    mb.mat(L.WHITE, 2.4, 0, 0.15).hex(e.v.kind === 'arcade' || e.v.kind === 'booths' ? mix(e.col.soft, '#ffffff', 0.3) : '#fff0d8').box(e.x0 + 0.04, y - 0.022, 0.03, e.x1 - 0.04, y, 0.08, { bottom: true }); mb.reset();
  },
  // bulbs along the edge of the board
  bulbs(e) {
    const y = e.top - 0.1; if (!tryBox(e, e.x0, y - 0.09, e.x1, y + 0.04, 0.16)) return;
    const mb = e.ctx.mb, n = Math.max(3, Math.min(30, Math.round((e.x1 - e.x0) / 0.32))); e.F.use(mb).mat(L.METAL).hex('#2a2826').box(e.x0, y, 0.02, e.x1, y + 0.03, 0.12, { bottom: true });
    for (let i = 0; i < n; i++) { const x = e.x0 + ((e.x1 - e.x0) * (i + 0.5)) / n; mb.mat(L.WHITE, 2.8, 0, 0.12).hex('#ffd890').box(x - 0.03, y - 0.075, 0.04, x + 0.03, y, 0.1, { bottom: true }); }
    mb.reset();
  },
  // clipped trees in square tubs beside the door
  trees(e) {
    for (const x of [e.d0 - 0.62, e.d1 + 0.62]) {
      if (x < e.x0 + 0.3 || x > e.x1 - 0.3 || !tryBox(e, x - 0.24, 0, x + 0.24, 1.5, 0.52, true)) continue;
      const mb = e.ctx.mb; e.F.use(mb).mat(L.CONCRETE).hex(e.h & 64 ? '#4a4846' : '#d0cbc0').box(x - 0.2, 0, 0.06, x + 0.2, 0.42, 0.46);
      mb.mat(L.BARK).hex('#5a4634').box(x - 0.02, 0.42, 0.24, x + 0.02, 0.8, 0.28); mb.mat(L.FOLIAGE).hex('#5c7a4a');
      if (e.h & 128) for (const [y, r] of [[0.72, 0.2], [0.98, 0.15], [1.2, 0.1]]) mb.box(x - r, y, 0.26 - r, x + r, y + 0.24, 0.26 + r, { bottom: true });
      else mb.box(x - 0.17, 0.78, 0.09, x + 0.17, 1.14, 0.43, { bottom: true }).box(x - 0.13, 1.14, 0.13, x + 0.13, 1.22, 0.39).box(x - 0.13, 0.72, 0.13, x + 0.13, 0.78, 0.39, { bottom: true });
      mb.reset();
    }
  },
  bench(e) {
    const a = e.at(1.3); if (a === null || !tryBox(e, a, 0, a + 1.3, 0.5, 0.52, true)) return;
    const mb = e.ctx.mb; e.F.use(mb).mat(L.WOOD).hex('#a8825a'); for (const z of [0.1, 0.24, 0.38]) mb.box(a, 0.4, z, a + 1.3, 0.44, z + 0.11, { bottom: true });
    mb.mat(L.METAL).hex('#2e2e30'); for (const x of [a + 0.1, a + 1.14]) mb.box(x, 0, 0.12, x + 0.06, 0.4, 0.46); mb.reset();
  },
  // a folding board: the emblem and the name in chalk
  aboard(e) {
    const a = e.at(0.6); if (a === null || !tryBox(e, a, 0, a + 0.6, 1, 0.62, true)) return;
    const mb = e.ctx.mb, sb = e.ctx.sb, F = e.F; F.use(mb).mat(L.WOOD).hex('#7a5a3c').box(a, 0.04, 0.4, a + 0.6, 0.98, 0.46, { bottom: true }).box(a + 0.02, 0.04, 0.12, a + 0.58, 0.94, 0.16, { bottom: true }); mb.mat(L.PAINT).hex('#262a28').box(a + 0.05, 0.1, 0.46, a + 0.55, 0.92, 0.468); mb.reset();
    F.use(sb).mat(0, 0.3, 0, 0.2).hex('#f2ecd8'); if (e.em) writeEmblem(sb, e.em, a + 0.3, 0.7, 0.474, 0.3); writeText(sb, e.v.name, a + 0.3, 0.42, 0.474, { face: 'hand', size: 0.11, maxW: 0.44 }); writeText(sb, e.h & 256 ? 'OPEN' : 'WELCOME', a + 0.3, 0.24, 0.474, { face: 'hand', size: 0.09, maxW: 0.4 }); sb.reset();
  },
  // boxes of goods under the window
  crates(e) {
    const w = Math.min(2.4, e.free()), a = w > 0.9 ? e.at(w) : null; if (a === null || !tryBox(e, a, 0, a + w, 1, 0.62, true)) return;
    const mb = e.ctx.mb, n = Math.floor(w / 0.58), beer = ['restaurant', 'bar'].includes(e.v.kind); e.F.use(mb);
    for (let i = 0; i < n; i++) {
      const x = a + (i + 0.5) * (w / n), up = beer ? 1 + ((e.h >>> i) & 1) : 1;
      if (beer) for (let k = 0; k < up; k++) { mb.mat(L.PAINT).hex(['#d8a01c', '#b8341e', '#2a5a9a'][(e.h >>> (i + k)) % 3]).box(x - 0.23, k * 0.31, 0.1, x + 0.23, k * 0.31 + 0.3, 0.46, { bottom: true }); mb.mat(L.PAINT).hex('#2c2018').box(x - 0.19, k * 0.31 + 0.3, 0.14, x + 0.19, k * 0.31 + 0.306, 0.42); }
      else {
        mb.mat(L.WOOD).hex('#a88458').box(x - 0.26, 0, 0.12, x + 0.26, 0.44, 0.5).box(x - 0.27, 0.44, 0.08, x + 0.27, 0.62, 0.56, { bottom: true });
        crateGoods(bareIB(mb), CRATE[e.v.theme && e.v.theme.id] || CRATE[e.v.kind] || ['bags', 'boxes'][(e.h >>> i) & 1], x - 0.235, x + 0.235, 0.115, 0.525, 0.62, (e.h >>> (i * 2)) & 0xffff);
      }
    }
    mb.reset();
  },
  // a rail with a few pieces before the shop
  rack(e) {
    const a = e.at(1.3); if (a === null || !tryBox(e, a, 0, a + 1.3, 1.5, 0.6, true)) return;
    const mb = e.ctx.mb; e.F.use(mb).mat(L.METAL).hex('#8a8e92'); for (const x of [a + 0.04, a + 1.23]) mb.box(x, 0, 0.3, x + 0.03, 1.42, 0.33).box(x, 0, 0.1, x + 0.03, 0.04, 0.54); mb.box(a + 0.04, 1.4, 0.3, a + 1.26, 1.43, 0.33, { bottom: true });
    const pal = ['#8a4a2a', '#4a5a3a', '#c8a05a', '#2a3a5a', '#7a2a30', '#d8c8a8', '#3a3a3c']; for (let i = 0; i < 13; i++) { const x = a + 0.12 + i * 0.086, len = 0.62 + ((e.h >>> i) & 3) * 0.09; mb.mat(L.I_FABRIC).hex(pal[(e.h >>> (i + 3)) % 7]).box(x, 1.36 - len, 0.13, x + 0.045, 1.34, 0.5, { bottom: true }); mb.mat(L.METAL).hex('#8a8e92').box(x + 0.015, 1.34, 0.305, x + 0.03, 1.405, 0.325); }
    mb.reset();
  },
  // capsule machines
  gacha(e) {
    const n = Math.min(4, Math.floor((e.free() - 0.05) / GACHA_W)), w = n * GACHA_W + 0.04, a = n > 1 ? e.at(w) : null; if (a === null || !tryBox(e, a, 0, a + w, 1.48, 0.46, true)) return;
    const mb = e.ctx.mb; e.F.use(mb); gacha(bareIB(mb), a + w / 2, 0.43, n, e.h); mb.reset();
  },
  // cloth banners on poles
  flags(e) {
    const a = e.at(0.55); if (a === null || !tryBox(e, a, 0, a + 0.55, 2.1, 0.36, true)) return;
    const mb = e.ctx.mb, sb = e.ctx.sb; e.F.use(mb).mat(L.METAL).hex('#e8e8e4').box(a, 0, 0.17, a + 0.025, 2.1, 0.195).box(a, 2.05, 0.17, a + 0.5, 2.07, 0.195, { bottom: true }); mb.mat(L.CONCRETE).hex('#6a6864').box(a - 0.0, 0, 0.04, a + 0.3, 0.1, 0.34);
    mb.mat(L.I_FABRIC, 0.05).hex(e.col.bg).box(a + 0.03, 0.42, 0.178, a + 0.5, 2.04, 0.186, { bottom: true }); mb.reset();
    e.F.use(sb).mat(0, 0.2, 0, 0.2).hex(e.col.ink); if (e.em) writeEmblem(sb, e.em, a + 0.265, 1.78, 0.192, 0.34); writeDown(sb, e.v.name, a + 0.265, 1.5, 0.192, { face: e.s.face, size: 0.22, maxH: 1.0 }); sb.reset();
  },
  // a tall lit sign standing out from the end of the front
  blade(e) {
    const x = e.side > 0 ? e.x1 - 0.12 : e.x0 + 0.12, y1 = e.top - 0.12, y0 = Math.max(2.2, y1 - 1.5); if (y1 - y0 < 0.45 || !tryBox(e, x - 0.09, y0, x + 0.09, y1, 0.66)) return;
    const mb = e.ctx.mb, sb = e.ctx.sb, F = e.F; F.use(mb).mat(L.METAL).hex('#3a3c40').box(x - 0.07, y0, 0.1, x + 0.07, y1, 0.62, { bottom: true }).box(x - 0.02, y1 - 0.2, 0, x + 0.02, y1 - 0.16, 0.1, { bottom: true });
    mb.mat(L.WHITE, 0.55, 0, 0.15).hex(e.s.box || e.s.bg || '#f2f0ea').box(x - 0.078, y0 + 0.03, 0.13, x + 0.078, y1 - 0.03, 0.59, { sides: 15 }); mb.reset();
    for (const g of [1, -1]) { const G = new Frame(F.wx(x + g * 0.084, 0.36), F.wz(x + g * 0.084, 0.36), F.yaw + (g * Math.PI) / 2, F.oy); G.use(sb).mat(0, 1.3, 0, 0.15).hex(e.s.box ? '#ffffff' : e.s.bg ? e.s.ink : '#2a2a2c'); const top = y1 - 0.08; if (e.em) writeEmblem(sb, e.em, 0, top - 0.17, 0, 0.34); writeDown(sb, e.v.name, 0, top - 0.42, 0, { face: e.s.face, size: 0.24, maxH: Math.max(0.2, y1 - y0 - 0.52) }); sb.reset(); }
  },
  // offers on the wall beside the window
  posters(e) {
    for (const x of [e.x0 + 0.02, e.x1 - 0.44]) {
      if (x + 0.42 > e.d0 - 0.1 && x < e.d1 + 0.1 || !tryBox(e, x, 1.05, x + 0.42, 1.68, 0.06)) continue;
      const mb = e.ctx.mb, sb = e.ctx.sb, k = x === e.x0 + 0.02 ? 0 : 1; const pr = POSTER[e.v.theme && e.v.theme.id];
      if (pr) { const C = PRINT[pr], u = cell(pr, (e.h >>> 5) + k * 5), h = Math.min(0.6, 0.4 / (C.ar || 1)), y = 1.67 - h; e.F.use(mb).mat(L.METAL).hex('#3a3c40').box(x, y - 0.012, 0, x + 0.42, 1.68, 0.022, { bottom: true }).mat(L[C.name], 0, F_GLASS).hex('#ffffff').quad(x + 0.012, y, 0.024, x + 0.408, y, 0.024, x + 0.408, 1.668, 0.024, x + 0.012, 1.668, 0.024, ...u); mb.reset(); continue; }
      e.F.use(mb).mat(L.PAINT).hex(k ? e.col.bg : '#f6f2e6').box(x, 1.05, 0, x + 0.42, 1.67, 0.03, { bottom: true }); mb.reset();
      e.F.use(sb).mat(0, 0.15, 0, 0.2).hex(k ? e.col.ink : e.col.deep); if (e.em) writeEmblem(sb, e.em, x + 0.21, 1.44, 0.037, 0.32); writeText(sb, ['NEW IN', 'TODAY', 'UPSTAIRS', 'SEASON', 'SET MENU', 'SALE'][['restaurant', 'cafe', 'food'].includes(e.v.kind) ? (k ? 4 : 1) : (k ? 5 : (e.h >>> 9) & 1 ? 0 : 3)], x + 0.21, 1.14, 0.037, { face: 'heavy', size: 0.12, maxW: 0.36 }); sb.reset();
    }
  },
  // the shop's own advert: in a frame on the wall at the end of its front, and on a board out on the pavement
  adcase(e) {
    let n = 0; const a = e.ad;
    for (const w of a.aspect > 1 ? [1.3, 0.8] : [0.6]) for (const x of e.side > 0 ? [e.x1 - w - 0.06, e.x0 + 0.02] : [e.x0 + 0.02, e.x1 - w - 0.06]) {
      const W = w + 0.04, h = Math.min(1.2, w / a.aspect), y = 1.95 - h; if (n || (x + W > e.d0 - 0.1 && x < e.d1 + 0.1) || x < e.x0 || x + W > e.x1 || !tryBox(e, x, y - 0.04, x + W, 2.0, 0.09)) continue; n++;
      const mb = e.ctx.mb; e.F.use(mb).mat(L.METAL).hex('#34373a').box(x, y - 0.04, 0, x + W, 1.99, 0.06, { bottom: true }); mb.reset();
      e.F.use(e.ctx.sb).mat(0, 0.6 * (a.em ?? 1), 0, 0.15).white().sign(x + W / 2, y, 0.064, h * a.aspect, h, 0, a, false); e.ctx.sb.reset();
    }
  },
  adboard(e) {
    // (a wide one on two legs)
    if (e.ad.aspect > 1) {
      const a = e.at(1.12); if (a === null || !tryBox(e, a, 0, a + 1.12, 1.08, 0.5, true)) return;
      const q = e.ad, w = 1, h = w / q.aspect, m = a + 0.56, y = 1 - h, mb = e.ctx.mb; e.F.use(mb).mat(L.METAL).hex('#d4d6d4').box(m - w / 2 - 0.03, y - 0.03, 0.28, m + w / 2 + 0.03, y + h + 0.03, 0.32, { bottom: true });
      for (const x of [m - w / 2 + 0.06, m + w / 2 - 0.1]) mb.hex('#8a8e90').box(x, 0.03, 0.285, x + 0.04, y - 0.03, 0.315).box(x - 0.01, 0, 0.1, x + 0.05, 0.03, 0.48);
      mb.reset(); e.F.use(e.ctx.sb).mat(0, 0.12, 0, 0.2).white().sign(m, y, 0.323, w, h, 0, q, false); e.ctx.sb.reset(); return;
    }
    const a = e.at(0.62); if (a === null || !tryBox(e, a, 0, a + 0.62, 1.05, 0.62, true)) return;
    const q = e.ad, h = Math.min(0.84, 0.56 / q.aspect), w = h * q.aspect, m = a + 0.31, mb = e.ctx.mb; e.F.use(mb).mat(L.METAL).hex('#d4d6d4').box(m - w / 2 - 0.025, 0.05, 0.42, m + w / 2 + 0.025, 0.16 + h, 0.46, { bottom: true }).hex('#8a8e90').box(m - w / 2, 0.02, 0.1, m - w / 2 + 0.03, 0.12 + h, 0.13).box(m + w / 2 - 0.03, 0.02, 0.1, m + w / 2, 0.12 + h, 0.13).box(m - w / 2, 0.1 + h, 0.12, m + w / 2, 0.13 + h, 0.44, { bottom: true }); mb.reset();
    e.F.use(e.ctx.sb).mat(0, 0.12, 0, 0.2).white().sign(m, 0.13, 0.463, w, h, 0, q, false); e.ctx.sb.reset();
  },
  lanterns(e) {
    const n = Math.min(3, Math.floor((e.x1 - e.x0) / 1.5)), y = e.top - 0.78; if (y < 2.05) return;
    for (let i = 0; i < n; i++) { const x = e.x0 + ((e.x1 - e.x0) * (i + 0.5)) / n; if (tryBox(e, x - 0.3, y - 0.1, x + 0.3, y + 0.75, 0.72)) chochin(e.ctx, e.F.wx(x, 0.4), y, e.F.wz(x, 0.4), 0.1, 0.85, 'lantern', 0, [e.F.wx(x, 0) - e.F.wx(x, 0.4), e.F.wz(x, 0) - e.F.wz(x, 0.4)]); }
  },
  // a split curtain over the door
  noren(e) {
    const y1 = e.dt + 0.02, y0 = y1 - 0.42, w = e.d1 - e.d0; if (!tryBox(e, e.d0 - 0.05, y0, e.d1 + 0.05, y1 + 0.05, 0.13, false, true)) return;
    const mb = e.ctx.mb, n = w > 1.3 ? 4 : 3; e.F.use(mb).mat(L.WOOD).hex('#6a4a30').box(e.d0 - 0.05, y1, 0.06, e.d1 + 0.05, y1 + 0.03, 0.09, { bottom: true }).box(e.d0 - 0.045, y1, 0, e.d0 - 0.015, y1 + 0.03, 0.06, { bottom: true }).box(e.d1 + 0.015, y1, 0, e.d1 + 0.045, y1 + 0.03, 0.06, { bottom: true });
    for (let i = 0; i < n; i++) mb.mat(L.I_FABRIC).hex(e.col.deep).box(e.d0 + (w * i) / n + 0.012, y0, 0.068, e.d0 + (w * (i + 1)) / n - 0.012, y1, 0.078, { bottom: true }); mb.reset();
    const sb = e.ctx.sb; e.F.use(sb).mat(0, 0.15, 0, 0.2).hex('#f2ead8'); if (e.em) writeEmblem(sb, e.em, (e.d0 + e.d1) / 2, (y0 + y1) / 2, 0.084, 0.3); sb.reset();
  },
  // upright battens over the piers
  slats(e) {
    for (const [a, z] of [[e.x0, e.x0 + 0.5], [e.x1 - 0.5, e.x1]]) {
      if (z > e.d0 - 0.1 && a < e.d1 + 0.1 || !tryBox(e, a, 0.1, z, e.top - 0.12, 0.07)) continue;
      const mb = e.ctx.mb; e.F.use(mb).mat(L.WOOD).hex(lum(e.Fs.ext) > 110 ? '#8a6444' : '#3a2a20'); for (let x = a; x < z - 0.02; x += 0.075) mb.box(x, 0.12, 0, x + 0.035, e.top - 0.14, 0.05, { bottom: true }); mb.reset();
    }
  },
  // a lit glass case with plates in it
  case(e) {
    const a = e.at(0.95); if (a === null || !tryBox(e, a, 0, a + 0.95, 1.6, 0.4, true)) return;
    const mb = e.ctx.mb; e.F.use(mb).mat(L.WOOD).hex('#5a4030').box(a, 0, 0, a + 0.95, 0.72, 0.36).box(a, 1.5, 0, a + 0.95, 1.56, 0.36, { bottom: true }).box(a, 0.72, 0, a + 0.03, 1.5, 0.36).box(a + 0.92, 0.72, 0, a + 0.95, 1.5, 0.36);
    mb.mat(L.WHITE, 0.5, 0, 0.15).hex('#f0dcb8').box(a + 0.03, 0.72, 0, a + 0.92, 1.5, 0.02); mb.mat(L.WOOD).hex('#c8a47a').box(a + 0.03, 1.1, 0.02, a + 0.92, 1.12, 0.3, { bottom: true });
    const ib = bareIB(mb); for (const [q, y] of [0.72, 1.12].entries()) for (let i = 0; i < 4; i++) sampleDish(ib, a + 0.15 + i * 0.215, y, 0.17, (e.h >>> (i + q * 4)) % 8);
    mb.reset();
  },
};

// (how often each found its place, and was tried: for the tests)
export const TALLY = {};

// How far what stands before the shop reaches out (dress.js keeps the pavement clear of its
// own things that far). 0: nothing stands there.
const STAND = new Set(['trees', 'bench', 'aboard', 'adboard', 'crates', 'rack', 'flags', 'case', 'gacha']);
// before these shops stand capsule machines, if there is room; and what lies in the crates of which shop
// whose posters are a printed sheet (gfx/prints.js) and not a word on a card
const POSTER = { bookstore: 'book', manga: 'book', zines: 'mag', animegoods: 'book', records: 'disc', cds: 'disc', hardcore: 'disc', cosmetics: 'mag', clothing: 'mag', boutique: 'mag', vintage: 'mag', hairsalon: 'mag', nailsalon: 'mag', retrogames: 'disc', toyshop: 'book', discount: 'mag' };
const GACHA = /^(animegoods|retrogames|toyshop|manga|discount|electronics|arcade|hundred|bookstore|dagashi|pachinko)$/;
const CRATE = { greengrocer: 'fruit', supermarket: 'fruit', records: 'discs', cds: 'discs', hardcore: 'discs', bookstore: 'books', manga: 'books', zines: 'books', stationery: 'boxes', animegoods: 'boxes', retrogames: 'boxes', toyshop: 'boxes', kitchenware: 'boxes', pharmacy: 'boxes', liquor: 'cans', discount: 'bags', dagashi: 'bags' };
export const reach = (v) => { const q = frontOf(v); return q && (hasAd(v) || q.design.x.some((k) => STAND.has(k))) ? 0.64 : 0; };
// (the shops with an advert of their own on the page)
const ADS = new Set(ADLIST.map((a) => a[1])), hasAd = (v) => !!(v.real && v.br && ADS.has(v.br.n));

// Dress the front of venue v, whose board hangs from height `top` upward.
export function dressFront(ctx, b, v, top) {
  const q = frontOf(v); if (!q || !v.doors[0]) return;
  const F = v.Fp, f = v.front, d = v.doors[0], x0 = f.x0 + 0.08, x1 = f.x1 - 0.08;
  const e = { ctx, b, v, F, x0, x1, top, d0: d.x0, d1: d.x1, dt: d.y0 + d.h, h: q.h, s: signOf(v), col: q.col, Fs: q.Fs, em: emblemOf(v), side: q.h & 32 ? 1 : -1 };
  // free stretches of wall left and right of the door, used up from the outer ends
  const gaps = [[x0 + 0.1, d.x0 - 0.45], [d.x1 + 0.45, x1 - 0.1]];
  e.free = () => Math.max(gaps[0][1] - gaps[0][0], gaps[1][1] - gaps[1][0]);
  e.at = (w) => { const g = gaps[0][1] - gaps[0][0] >= gaps[1][1] - gaps[1][0] ? 0 : 1, r = gaps[g]; if (r[1] - r[0] < w) return null; const a = g ? r[1] - w : r[0]; if (g) r[1] -= w + 0.15; else r[0] += w + 0.15; return a; };
  if (hasAd(v)) e.ad = adOf(v.br.n, ['adv', 'adt', 'billboard']);
  for (const k of e.ad ? [...q.design.x.filter((k) => k !== 'aboard' && k !== 'posters'), 'adcase', 'adboard'] : q.design.x) { const n = (b.busy || []).length, t = TALLY[k] || (TALLY[k] = [0, 0]); if (STAND.has(k)) ctx.stand(() => EXTRA[k](e)); else EXTRA[k](e); t[1]++; if ((b.busy || []).length > n) t[0]++; }
  if (GACHA.test((v.theme && v.theme.id) || v.kind) && q.h % 3) ctx.stand(() => EXTRA.gacha(e));
}
