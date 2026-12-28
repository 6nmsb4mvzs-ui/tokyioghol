// Shops, put together from a recipe: what stands along the walls, what stands on the floor,
// the one thing people remember the shop for, the till, and who is in the window. The recipe
// comes from the brand (brands.js: fx) or, for a shop without one, from its trade (RECIPES
// below). The pieces are made of the goods in wares.js and the furniture in furn.js.
//
// Order on the floor: the way in stays free, the till goes to the back (or by the door where
// people only pass through), the remembered thing gets its place, then the fitting rooms, the
// walls, the window, and islands with walkways between them in what is left.
import { PRINT, cell } from '../../gfx/prints.js';
import { L } from '../../gfx/textures.js';
import { F_ALWAYS, F_GLASS } from '../../gfx/builder.js';
import { writeWord } from '../../gfx/glyphs.js';
import { signOf } from '../shopsigns.js';
import * as P from './parts.js';
import * as FN from './furn.js';
import * as Q from './parts2.js';
import * as W from './wares.js';
import { text } from './cores.js';
import { assort, shapeOf, hexOf, RAIL_NAME, RAIL_SIGN } from '../../shop/stock.js';
import { geo, entry, wallRect, wallAt, freeR, pt, bx, glow, services, style, frontCols, track, shopLights, overWindow, wallDoor } from './layouts.js';

const PI = Math.PI, FAB = L.I_FABRIC, { shade } = FN, { plate, rr, archShape, disc2, glowQ } = W;
const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11; };

// ================================================================ recipes by trade
// (several of a kind: a shop takes one by its seed)
const R = (wall, mid, feat, desk, mann = '') => ({ wall, mid, feat, desk, mann });
const RECIPES = {
  gothsilver: [R('ebony niche ebony railwide', 'vitrine sofa', 'name crosses', 'ebony', 'coat')],
  boxlogo: [R('railwide panel rail', 'open plinth table', 'boxname', 'white', 'street'), R('rail shoes panel', 'plinth rail', 'boxname screen', 'steel', 'street')],
  apecamo: [R('rail tees rail', 'plinth rail', 'name camofloor', 'steel', 'street street')],
  surfscript: [R('rail oakshelf rail', 'oaktable rail', 'name surfboard', 'wood', 'street tee')],
  triskate: [R('rail decks rail', 'plinth rail', 'name screen', 'white', 'street')],
  avantgarde: [R('railwide panel niche', 'blob plinth open', 'name curvewall', 'white', 'dress coat'), R('railwide mirror', 'plinth blob', 'name lightline', 'steel', 'coat dress')],
  brutalist: [R('railwide panel bags', 'plinth open', 'name pipes', 'black', 'coat suit')],
  basics: [R('cubby cubby rail', 'table rail table', 'name panels', 'white', 'tee tee')],
  basics2: [R('rail2 cubby', 'table rail', 'name', 'white', 'tee street')],
  fastfashion: [R('rail2 rail mirror', 'rail table podium', 'name track', 'white', 'dress tee')],
  minimalchain: [R('rail panel mirror', 'table rail', 'name lightline', 'black', 'suit coat')],
  swoosh: [R('shoes rail shoes', 'bench plinth', 'name track', 'black', 'street')], threestripe: [R('shoes rail', 'bench table', 'name', 'white', 'street')], greymile: [R('shoes oakshelf', 'bench gondola', 'name', 'wood', 'tee')],
  vintagecl: [R('rail2 rail bags', 'rail rail table', 'name bulbs', 'wood', 'street coat'), R('rail2 oakshelf rail', 'rail bench rail', 'name neon', 'wood', 'coat'), R('rail boots rail2', 'rail table', 'name', 'wood', 'street')],
  y2kthrift: [R('rail2 peg rail', 'rail table', 'name neon', 'pink', 'dress street')],
  denim: [R('cubby rail cubby', 'oaktable rail', 'name beams', 'wood', 'tee coat')],
  resale: [R('shoescase shoes', 'plinth bench', 'name neon', 'steel', 'street')], skateshop: [R('decks shoes decks rail', 'bench table', 'name', 'wood', 'street')],
  jeweller: [R('niche mirror niche', 'vitrine vitrine', 'name chandelier', 'marble')], handbags: [R('bags niche bags', 'vitrine sofa plinth', 'name chandelier', 'marble', 'coat')], watches: [R('watchcab niche', 'vitrine sofa', 'name', 'wood')],
  jpstreet: [R('rail oakshelf rail', 'table plinth', 'name', 'wood', 'street coat'), R('rail cubby panel', 'rail table', 'name track', 'steel', 'coat street'), R('rail shoes rail', 'oaktable rail', 'name neon', 'wood', 'street')],
  goth: [R('rail ebony rail mirror', 'vitrine rail', 'name chandelier curtain', 'ebony', 'dress coat')],
  pharmacy: [R('goods cosm goods fridge', 'gondola', 'name banners', 'front')], computers: [R('peg cases', 'device gondola', 'name', 'white')],
  bookstore: [R('books', 'booktable gondolabook', 'name', 'wood'), R('books booksfront', 'booktable sofa', 'name', 'wood')], stationery: [R('peg goods oakshelf', 'goodstable gondola', 'name', 'wood')],
  furniture: [R('oakshelf bedset oakshelf', 'sofa oaktable', 'name', 'wood')], electronics: [R('tvs cases peg', 'gondola device', 'name banners', 'white')],
  supermarket: [R('fridge fridge vegtiers goods', 'vegtable gondola gondola', 'name banners', 'front')], discount: [R('goodstall peg goodstall', 'gondolatall', 'name banners', 'front')], hundred: [R('goods peg', 'gondola', 'name', 'front')],
  records: [R('sleeves', 'bins bins', 'name listening', 'wood'), R('sleeves books', 'bins', 'name neon', 'wood')], graffiti: [R('goods goodstall', 'goodstable', 'name neon', 'steel')], cameras: [R('cameracab', 'vitrine', 'name', 'wood')],
  retrogames: [R('figurecab goods peg', 'bins gacha crt', 'name neon', 'wood')], manga: [R('booksfront books', 'gondolabook', 'name', 'white')], animegoods: [R('figurecab peg figurecab', 'vitrine gacha', 'name banners', 'white')],
  zines: [R('booksfront oakshelf', 'booktable', 'name', 'wood')], cds: [R('sleeves books', 'binscd', 'name listening', 'white')], hardcore: [R('sleeves tees', 'bins', 'name neon', 'black')],
  vintage2: [R('oakshelf pots oakshelf', 'goodstable sofa', 'bulbs', 'wood'), R('pots oakshelf mirror', 'oaktable vitrine', 'bulbs', 'wood')], vintage3: [R('sleeves books', 'bins booktable', 'bulbs', 'wood'), R('books oakshelf', 'booktable sofa', 'bulbs', 'wood')],
  toyshop: [R('plush peg goods', 'plushisland gondola', 'name', 'white')], cosmetics: [R('cosm mirror', 'cosmisland', 'name lightbox', 'white')],
};
// what a shop's shelves hold, by its mode or trade
const STOCK = {
  pharmacy: 'drug', computers: 'tech', electronics: 'tech', stationery: 'paper', super: 'food', discount: 'mix', hundred: 'home', spray: 'spray', games: 'game', figures: 'fig', toys: 'toy', cosm: 'cosm', tea: 'tea', sake: 'sake', pottery: 'pot',
  incense: 'incense', sweets: 'sweets', dagashi: 'dagashi', tackle: 'tackle', knives: 'kitchen', furniture: 'home2', sneaker: 'shoebox', resale: 'shoebox', deck: 'street', books: 'paper', zines: 'paper', cameras: 'tech', records: 'audio', cds: 'audio', fish: 'food', meat: 'food', veg: 'food',
};
const WEAR = new Set(['clothing', 'boutique', 'vintage']);
// garments by the shop's manner
const KINDS = {
  street: ['tee', 'hoodie', 'jacket', 'tee', 'trousers'], suit: ['jacket', 'shirt', 'coat', 'trousers', 'shirt'], dress: ['dress', 'coat', 'skirt', 'shirt', 'dress'], tee: ['tee', 'shirt', 'tee', 'trousers', 'hoodie'],
  avant: ['coat', 'dress', 'coat', 'trousers', 'skirt'], denim: ['trousers', 'trousers', 'jacket', 'shirt'], vint: ['jacket', 'coat', 'shirt', 'dress', 'hoodie', 'tee', 'skirt'],
};
const PALS = {
  neutral: ['#e8e4dc', '#2a2a30', '#8a8478', '#c8b89a', '#3a4654', '#f4f2ec', '#6a5a4a'], black: ['#1a1a1c', '#26262a', '#1a1a1c', '#3a3a3e', '#e8e6e0'], street: ['#1c1c20', '#e8e4dc', '#d8262e', '#2a4a8a', '#c8b89a', '#4a5a3a', '#e8a020', '#8a8a92'],
  indigo: ['#1c2a48', '#2a3f68', '#3a5480', '#6a84a8', '#16203a', '#c8b89a', '#e8e4dc'], vint: ['#8a4a2a', '#4a5a3a', '#c8a05a', '#6a2a2a', '#2a3a5a', '#d8c8a8', '#7a6a8a', '#c86a4a'], candy: ['#f2a0c0', '#a0d8e8', '#f4f2f6', '#c8a0e8', '#f2e070', '#26262a', '#e84a8a'],
  camo: ['#5a6238', '#8a7a4a', '#3a4028', '#c8b890', '#26262a', '#e8e4dc', '#d86a2a'], lux: ['#2a2622', '#c8b090', '#f0e8dc', '#7a2a30', '#8a6a48', '#3a3a44'],
};

// ================================================================ small helpers
const hw2 = (w) => w / 2;
// garments on a rail from x0 to x1 (part frame), the rail at height h and depth cz
function hang(ib, x0, x1, h, cz, C, o = {}) {
  const rng = ib.rng, mb = ib.mb, kinds = o.kinds || C.kinds, step = o.step ?? 0.07, max = o.max ?? h - 0.15;
  ib.m(L.METAL, 0, F_GLASS).hex(C.metal); mb.rod(x0, h, cz, x1, h, cz, 0.012, 0.012, 8);
  if (o.of) {
    // what this rail has: each piece two or three times, in its own shape and colour
    const l = o.of; let q = rng.int(0, l.length - 1), left = 0, kind = 'tee', c = '#888888', gap = 0;
    for (let x = x0 + 0.06; x < x1 - 0.05; x += Math.max(0.055, step) * rng.range(0.9, 1.12)) {
      if (left-- <= 0) { const it = l[q++ % l.length]; kind = shapeOf(it); c = hexOf(it.c[0]); left = rng.int(1, 3); x += gap; gap = 0.014; if (x > x1 - 0.05) break; }
      const len = { coat: 1.05, dress: 0.98, trousers: 0.98 }[kind];
      FN.garment(ib, x, h - 0.045, cz, kind, c, { layer: C.camo && rng.chance(0.4) ? L.I_CAMO : undefined, len: len ? Math.min(max, len) : undefined });
    }
    return;
  }
  let kind = rng.pick(kinds), c = rng.pick(C.pal), left = rng.int(3, 7);
  for (let x = x0 + 0.06; x < x1 - 0.05; x += step * rng.range(0.9, 1.15)) {
    if (left-- <= 0) { kind = rng.pick(kinds); c = rng.pick(C.pal); left = rng.int(3, 7); x += 0.03; if (x > x1 - 0.05) break; }
    const len = { coat: 1.05, dress: 0.98, trousers: 0.98 }[kind];
    FN.garment(ib, x, h - 0.045, cz, kind, rng.chance(0.88) ? c : rng.pick(C.pal), { layer: C.camo && rng.chance(0.4) ? L.I_CAMO : undefined, len: len ? Math.min(max, len) : undefined });
  }
}
// Clothes shops keep one kind of thing to a rail: the kind this rail gets (among `of`), the
// kinds not hung yet first, then again from the fullest
const HANGS = ['tee', 'long', 'hoodie', 'jacket', 'jeans', 'skirt', 'dress'], SHORT = ['tee', 'long', 'hoodie', 'jacket', 'skirt'];
function railFor(C, of = HANGS) {
  const S = C.stk; let best = null; if (!S) return null;
  for (const q of S.rails) if (of.includes(q) && (best === null || (C.got[q] || 0) < (C.got[best] || 0))) best = q;
  if (best) C.got[best] = (C.got[best] || 0) + 1;
  return best;
}
// the plate over it, facing +z (and the back, too: two), its lettering in the shop's colours
function railSign(ib, C, cat, x, y, z, two = false) {
  const mb = ib.mb, t = RAIL_SIGN[cat], w = 0.1 + t.length * 0.036, dk = C.dark; if (y + 0.1 > C.H - 0.04) return;
  ib.m(L.PAINT).hex(dk ? '#17161a' : '#fbfaf6'); mb.softBox(x - w / 2, y, z - 0.006, x + w / 2, y + 0.092, z + 0.006, 0.003, 63, 1, 1);
  const o = { size: 0.052, col: dk ? '#f2ead8' : '#1a1a1c', maxW: w - 0.04 };
  text(ib, t, x, y + 0.046, z + 0.0075, o);
  if (two) { const q = ib.cur, p = ib.at(q.lx(x, z), q.lz(x, z), q.a + PI, q.y); text(ib, t, 0, y + 0.046, 0.0075, o); p.end(); ib.at(q.x, q.z, q.a, q.y); }
}
// something to press E at: opens the rail's pieces (ui/rail.js)
const railItem = (p, cat, z, y = 1.15, r = 1.15) => p.item(0, y, z, { label: 'Browse ' + RAIL_NAME[cat].toLowerCase(), act: 'rail', rail: cat, r });
// what the case, the board and the stand of a shop with jewellery open
const jewelOf = (C) => { const cat = railFor(C, ['jewel']); return cat ? { label: 'Browse ' + RAIL_NAME.jewel.toLowerCase(), act: 'rail', rail: cat } : null; };
// a chain along points of a part: thick and thin by turns, so that it reads as links
function linksOn(ib, P, r = 0.0042, step = 0.0135) {
  const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]));
  const T = D[D.length - 1], n = Math.max(2, Math.round(T / step)); let j = 1;
  const at = (s) => { while (j < P.length - 1 && D[j] < s) j++; const t = Math.min(1, (s - D[j - 1]) / (D[j] - D[j - 1] || 1)), a = P[j - 1], b = P[j]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  for (let i = 0, a = at(0); i < n; i++) { const b = at(((i + 1) / n) * T), q = i % 2 ? r * 0.45 : r; ib.mb.rod(a[0], a[1], a[2], b[0], b[1], b[2], q, q, 4, false); a = b; }
}
const SILVER = ['#d2d2d8', '#b4b4ba', '#d2d2d8', '#5c5c64', '#d0a850'], metalOf = (ib, i) => { ib.m(L.METAL, 0, F_GLASS).hex(SILVER[i % SILVER.length]); return SILVER[i % SILVER.length]; };
// a small thing on a chain, its upper edge at y
function pendantOn(ib, x, y, z, i) {
  const mb = ib.mb, c = metalOf(ib, i >> 1);
  switch (i % 7) {
    case 0: W.cross(ib, x, y - 0.062, z - 0.002, 0.062, c); break;
    case 1: mb.softBox(x - 0.011, y - 0.04, z - 0.002, x + 0.011, y, z + 0.002, 0.002, 63, 1, 1); mb.softBox(x - 0.006, y - 0.052, z - 0.005, x + 0.016, y - 0.012, z - 0.002, 0.002, 63, 1, 1); break;
    case 2: mb.blob(x, y - 0.018, z, 0.016, 0.018, 0.013, 7, 5, 0, 1); mb.softBox(x - 0.009, y - 0.043, z - 0.006, x + 0.009, y - 0.028, z + 0.009, 0.003, 63, 1, 1); ib.m(L.PAINT).hex('#141416'); for (const s of [-1, 1]) mb.blob(x + s * 0.0062, y - 0.019, z + 0.0115, 0.0042, 0.0046, 0.002, 5, 3, 0, 1); break;
    case 3: plate(mb, Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * PI * 2 + PI / 2, r = k % 2 ? 0.0095 : 0.024; return [x + Math.cos(a) * r, y - 0.024 + Math.sin(a) * r]; }), z - 0.0015, z + 0.0015); break;
    case 4: mb.softBox(x - 0.015, y - 0.044, z - 0.005, x + 0.015, y - 0.017, z + 0.005, 0.003, 63, 1, 1); mb.torus(x, y - 0.018, z, 0.0095, 0.0024, 8, 4, { up: true, a0: 0, a1: PI, k: 1.4 }); break;
    case 5: plate(mb, disc2(x, y - 0.017, 0.017, 14), z - 0.0015, z + 0.0015); break;
    default: mb.lathe(x, y - 0.075, z, [[0.0005, 0], [0.0045, 0.022], [0.005, 0.05], [0.003, 0.054], [0.003, 0.075]], 6, { caps: 0, sz: 0.6 }); mb.rod(x - 0.013, y - 0.022, z, x + 0.013, y - 0.022, z, 0.0028, 0.0028, 5);
  }
}
// a necklace over a peg at (x, y): l long, w wide
function necklaceOn(ib, x, y, z, l, w, i, r) {
  metalOf(ib, i >> 1); const P = []; for (let k = 0; k <= 16; k++) { const s = k / 8 - 1, u = 1 - Math.abs(s); P.push([x + Math.sign(s) * w * 0.5 * Math.sin(PI * Math.pow(u, 0.7)), y - l * u, z]); }
  linksOn(ib, P, r); pendantOn(ib, x, y - l, z + 0.004, i);
}
// a chain hung between two hooks
const swag = (ib, x0, x1, y, z, sag, i, r) => { metalOf(ib, i); const P = []; for (let k = 0; k <= 12; k++) { const t = k / 12, e = 2 * t - 1; P.push([x0 + (x1 - x0) * t, y - sag * (1 - e * e), z]); } linksOn(ib, P, r); };
// a collar: a band of leather with studs round a small stand
function collarOn(ib, x, y, z, i) { const mb = ib.mb; ib.m(L.I_PLUSH).hex('#2a2a2e'); mb.lathe(x, y, z, [[0.045, 0], [0.05, 0.012], [0.03, 0.03], [0.034, 0.1], [0.03, 0.115]], 10); ib.m(L.I_LEATHER).hex(['#1a1a1c', '#1a1a1c', '#7a1c24'][i % 3]); mb.lathe(x, y + 0.045, z, [[0.0365, 0], [0.0385, 0.004], [0.0385, 0.022], [0.0365, 0.026]], 14, { caps: 0 }); metalOf(ib, 0); for (let k = 0; k < 7; k++) { const a = (k / 6 - 0.5) * 2.6; mb.rod(x + Math.sin(a) * 0.038, y + 0.058, z + Math.cos(a) * 0.038, x + Math.sin(a) * (i % 2 ? 0.054 : 0.044), y + 0.058, z + Math.cos(a) * (i % 2 ? 0.054 : 0.044), 0.0048, i % 2 ? 0.0008 : 0.003, 5); } }
const arm = (ib, C, x, y, z) => { ib.m(L.METAL, 0, F_GLASS).hex(C.metal); ib.mb.rod(x, y, 0, x, y, z, 0.01, 0.01, 6); ib.mb.lathe(x, y - 0.022, 0.006, [[0.024, 0], [0.026, 0.022], [0.024, 0.044]], 8); };
// a garment seen from the front, hung on the wall plane of a part at (x, z, a)
function faceOut(ib, x, z, a, px, y, kind, col, layer) { const [qx, qz] = pt(x, z, a, px, 0.09); const p = ib.at(qx, qz, a + PI / 2); FN.garment(ib, 0, y, 0, kind, col, { layer }); p.end(); }
// a thin rounded board on the wall with its lit edge
function shelfBoard(ib, C, x0, x1, y, d, lit) { ib.m(C.woodL).hex(C.shelf); ib.mb.softBox(x0, y, 0.0, x1, y + 0.028, d, 0.008, 63, 1, 1); if (lit) { ib.m(L.WHITE, 1.4, F_ALWAYS).hex(C.light); ib.mb.box(x0 + 0.03, y - 0.008, d - 0.05, x1 - 0.03, y, d - 0.03, { sides: 0, top: false, bottom: true }); } }
const say = (C, alt) => (C.said++ % 2 === 0 && C.t.say ? C.t.say : alt);
const pick = (ib, l) => ib.rng.pick(l);
const shoeCol = (ib, C) => pick(ib, C.shoes);

// ================================================================ one thing on show
// (on a plinth, in a niche, in the window), at the foot of the current part frame
function hero(ib, C, x, y, z, s = 1) {
  const rng = ib.rng, mb = ib.mb;
  switch (C.hero) {
    case 'bag': W.bag(ib, x, y, z, rng.pick(C.leather), W.bagKind(rng), { s: 1.15 * s, metal: C.gold }); break;
    case 'shoe': W.shoe(ib, x, y, z, shoeCol(ib, C), { side: true, s: 1.25 * s, col2: rng.pick(C.shoes), sole: rng.pick(['#f4f4f0', '#e8e0cc', '#2a2a2c']) }); break;
    case 'watch': W.watch(ib, x, y, z, rng); break;
    case 'jewel': W.jewel(ib, x, y, z, rng, C.mode === 'silver' ? '#b8b8bc' : '#dcdce0', C.velvet); break;
    case 'cross': W.cross(ib, x, y, z, 0.3 * s, '#b8b8bc'); break;
    case 'fig': W.figure(ib, x, y, z, 0.42 * s, rng); break;
    case 'plush': W.plush(ib, x, y, z, 0.42 * s, rng); break;
    case 'camera': W.camera(ib, x, y, z, rng); break;
    case 'pot': W.vase(ib, x, y, z, 0.32 * s, rng.pick(W.EARTH), rng.int(0, 3)); break;
    case 'bottle': for (const k of [-1, 0, 1]) W.bottle(ib, x + k * 0.075, y, z + (k ? 0.02 : -0.03), 0.032, 0.17 + (k ? 0 : 0.06), rng.pick(C.cosm), { cap: C.gold, neck: 0.45 }); break;
    case 'deck': ib.m(L.WOOD).hex('#d8b888'); mb.pad(x - 0.4 * s, y + 0.07, z - 0.1 * s, x + 0.4 * s, y + 0.085, z + 0.1 * s, 0.007, { k: 1 }); for (const e of [-0.24, 0.24]) for (const g of [-0.07, 0.07]) { ib.m(L.PAINT).hex('#f0e8d8'); mb.tube([[x + e * s, y + 0.028, z + g - 0.018], [x + e * s, y + 0.028, z + g + 0.018]], 0.028, 9); } break;
    case 'book': for (const k of [-1, 0, 1]) W.cover(ib, x + k * 0.17 * s, y, z + (k ? 0.02 : -0.02), 0.15 * s, 0.21 * s, rng, 0.04); break;
    case 'cap': W.cap(ib, x, y, z, rng.pick(C.pal)); break;
    case 'folded': FN.foldStacks(ib, 0.34, 0.34, y, C.pal, { min: 2, max: 4 }); break;
    case 'device': device(ib, x, y, z, rng.int(0, 2)); break;
    case 'sake': W.stock(ib, 'sake', x - 0.18, x + 0.18, y, z + 0.05, 0.6); break;
    default: W.stock(ib, C.stock, x - 0.2 * s, x + 0.2 * s, y, z + 0.08, 0.4);
  }
}
// a phone on a stand, a tablet or an open laptop
function device(ib, x, y, z, k) {
  const mb = ib.mb;
  const lean = (w, h, yy, zz, dz) => { ib.m(L.METAL, 0, F_GLASS).hex('#c8c8cc'); mb.softBox(x - w / 2, yy, zz - 0.008, x + w / 2, yy + 0.008, zz + 0.0, 0.003, 63, 1, 1); ib.m(L.PAINT).hex('#141416'); mb.quad(x - w / 2, yy, zz + 0.002, x + w / 2, yy, zz + 0.002, x + w / 2, yy + h, zz - dz, x - w / 2, yy + h, zz - dz); ib.m(L.METAL).hex('#b8b8bc'); mb.quad(x + w / 2, yy, zz - 0.004, x - w / 2, yy, zz - 0.004, x - w / 2, yy + h, zz - dz - 0.006, x + w / 2, yy + h, zz - dz - 0.006); const tall = h > w, [u0, v0, u1, v1] = cell('scr', tall ? 6 : ib.rng.pick([0, 2, 3, 7, 7])), um = (u0 + u1) / 2, uh = tall ? (u1 - u0) * 0.24 : (u1 - u0) / 2; ib.m(L[PRINT.scr.name], 0.8, F_ALWAYS).hex('#ffffff'); const e = 0.006, f = (q) => zz + 0.003 - dz * q; mb.quad(x - w / 2 + e, yy + e, f(e / h), x + w / 2 - e, yy + e, f(e / h), x + w / 2 - e, yy + h - e, f(1 - e / h), x - w / 2 + e, yy + h - e, f(1 - e / h), um - uh, v0, um + uh, v1); };
  if (k === 0) { ib.m(L.METAL, 0, F_GLASS).hex('#d8d8dc'); mb.softBox(x - 0.155, y, z - 0.02, x + 0.155, y + 0.012, z + 0.2, 0.004, 31, 1, 1); ib.m(L.PAINT).hex('#26262a'); mb.quad(x - 0.13, y + 0.0125, z + 0.1, x + 0.13, y + 0.0125, z + 0.1, x + 0.13, y + 0.0125, z + 0.01, x - 0.13, y + 0.0125, z + 0.01); lean(0.31, 0.2, y + 0.012, z - 0.016, 0.06); }
  else { ib.m(L.METAL, 0, F_GLASS).hex('#e0e0e2'); mb.lathe(x, y, z, [[0.045, 0], [0.045, 0.006], [0.01, 0.012], [0.008, 0.06]], 12); if (k === 1) lean(0.074, 0.15, y + 0.03, z + 0.03, 0.05); else lean(0.2, 0.26, y + 0.02, z + 0.04, 0.09); }
}

// which printed sheets the packets on the hooks come from, by what the shop sells
const HOOKS = { tech: ['tech', 'tech', 'box'], audio: ['tech', 'disc'], toy: ['tech', 'bag', 'tech'], fig: ['tech', 'mag'], game: ['tech', 'disc'], sweets: ['bag'], snack: ['bag'], food: ['bag'], drug: ['box', 'care'], cosm: ['care'], pet: ['bag'], paper: ['book', 'box'], home: ['box', 'care'], home2: ['box'], kitchen: ['box'], tackle: ['box', 'tech'], street: ['disc', 'tech'], mix: ['tech', 'bag', 'box', 'care'], mixed: ['tech', 'bag', 'box', 'care'] };
// ================================================================ along the walls
// name: { w, d, h (0: hangs on the wall), f(ib, x, z, a, C, w, k) }, back at z = 0
const hh = (C, m = 2.1) => Math.min(m, C.H - 0.35);
const wallCase = (goods, o) => (ib, x, z, a, C, w) => W.showcase(ib, x, z, a, w, hh(C, 2.05), { col: C.case, layer: C.caseL, frame: C.metal, lightCol: C.light, ...o(C, ib), goods: goods(ib, C) });
const WALL = {
  rail: { w: 1.5, d: 0.62, f(ib, x, z, a, C, w, k) {
    const p = ib.at(x, z, a), h = 1.62, e = w / 2 - 0.03, cat = railFor(C);
    for (const s of [-1, 1]) arm(ib, C, s * (e - 0.04), h, 0.32);
    hang(ib, -e, e, h, 0.32, C, { of: cat && C.stk.items[cat] });
    if (cat) { railSign(ib, C, cat, 0, 1.755, 0.5); ib.m(L.METAL, 0, F_GLASS).hex(C.metal); for (const s of [-0.1, 0.1]) ib.mb.rod(s, 1.8, 0.32, s, 1.8, 0.494, 0.004, 0.004, 5); ib.mb.rod(0, h, 0.32, 0, 1.8, 0.32, 0.006, 0.006, 6); ib.mb.rod(-0.1, 1.8, 0.32, 0.1, 1.8, 0.32, 0.004, 0.004, 5); railItem(p, cat, 0.95); p.person(k % 4 < 2 ? 0.46 : -0.46, 0.98, PI, 'browse', { rail: cat }); }
    if (C.H > 2.45) { shelfBoard(ib, C, -e, e, 1.9, 0.34, C.lit); W.stock(ib, k % 3 === 1 ? 'fold' : C.wear, -e + 0.04, e - 0.04, 1.928, 0.32, Math.min(0.42, C.H - 2.0), { pal: k % 3 === 1 ? C.pal : undefined, sparse: C.sparse }); }
    p.solid(-w / 2, 0.2, 0.05, w / 2, h, 0.56); p.take(-w / 2, 0, w / 2, 0.62);
    if (!cat && k % 2 === 0) p.item(0, 1.15, 0.95, { label: 'Browse the rail', text: say(C, pick(ib, ['You slide the hangers along one by one. Your size is the last one, as always.', 'Good cloth, straight seams. You look at the price and hang it back carefully.', 'You hold a jacket up against yourself in the light.'])), r: 1.1 });
    p.end();
  } },
  rail2: { w: 1.5, d: 0.62, f(ib, x, z, a, C, w, k) {
    const p = ib.at(x, z, a), e = w / 2 - 0.03, short = C.kinds.filter((q) => q !== 'coat' && q !== 'dress' && q !== 'trousers'), S = short.length ? short : ['shirt', 'jacket'], hi = Math.min(2.02, C.H - 0.3), up = railFor(C, SHORT);
    for (const h of [0.98, hi]) { for (const s of [-1, 1]) arm(ib, C, s * (e - 0.04), h, 0.32); hang(ib, -e, e, h, 0.32, C, { kinds: S, step: 0.062, of: up && C.stk.items[up] }); }
    if (up) { railSign(ib, C, up, 0, hi + 0.09, 0.34); ib.m(L.METAL, 0, F_GLASS).hex(C.metal); for (const s of [-0.12, 0.12]) ib.mb.rod(s, hi, 0.33, s, hi + 0.1, 0.33, 0.005, 0.005, 5); railItem(p, up, 0.95); p.person(k % 4 < 2 ? 0.46 : -0.46, 0.98, PI, 'browse', { rail: up }); }
    p.solid(-w / 2, 0.15, 0.05, w / 2, hi, 0.56); p.take(-w / 2, 0, w / 2, 0.62);
    if (!up && k % 2 === 0) p.item(0, 1.15, 0.95, { label: 'Dig through the rail', text: say(C, pick(ib, ['Two rows, packed tight. Somewhere in here is the best jacket in Tokyo.', 'You push the hangers apart with both hands. They close up again behind you.'])), r: 1.1 });
    p.end();
  } },
  railwide: { w: 2.2, min: 1.5, d: 0.62, f(ib, x, z, a, C, w, k) {
    const p = ib.at(x, z, a), h = 1.66, e = w / 2 - 0.05, top = C.H;
    ib.m(L.METAL, 0, F_GLASS).hex(C.metal); for (const s of [-1, 1]) ib.mb.rod(s * e, h, 0.33, s * e, Math.min(top, h + 2.6), 0.33, 0.006, 0.006, 5, false);
    const cat = railFor(C); hang(ib, -e, e, h, 0.33, C, { step: 0.12, of: cat && C.stk.items[cat] });
    if (cat) { railSign(ib, C, cat, 0, h + 0.07, 0.36); ib.m(L.METAL, 0, F_GLASS).hex(C.metal); for (const s of [-0.12, 0.12]) ib.mb.rod(s, h, 0.33, s, h + 0.08, 0.35, 0.005, 0.005, 5); railItem(p, cat, 0.95, 1.15, 1.25); p.person(k % 4 < 2 ? 0.6 : -0.6, 0.98, PI, 'browse', { rail: cat }); }
    p.solid(-w / 2, 0.2, 0.08, w / 2, h, 0.56); p.take(-w / 2, 0, w / 2, 0.6);
    if (!cat && k % 2 === 0) p.item(0, 1.15, 0.95, { label: 'Look at the pieces', text: say(C, pick(ib, ['Ten pieces on two metres of rail, a hand\'s width between each.', 'No price tags in sight. The hangers alone weigh more than your jacket.'])), r: 1.2 });
    p.end();
  } },
  // chains on a black board, rings and collars on the cabinet below it
  chains: { w: 1.15, min: 0.95, d: 0.34, once: 1, f(ib, x, z, a, C, w, k) {
    const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, h2 = w / 2, top = Math.min(2.14, C.H - 0.42), it = jewelOf(C), fr = C.dark ? '#2a1c14' : C.woodL === L.WOOD ? C.oak : '#26262a', cb = C.dark ? '#1c1618' : C.case;
    ib.m(C.dark ? L.WOOD : C.caseL).hex(cb); mb.softBox(-h2, 0.05, 0, h2, 0.86, 0.33, 0.01, 63, 1, 1); ib.m(L.PAINT).hex('#17161a'); mb.box(-h2 + 0.03, 0, 0, h2 - 0.03, 0.05, 0.29, { sides: 4, top: false });
    // drawers with ring pulls
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const x0 = s < 0 ? -h2 + 0.025 : 0.008, y0 = 0.09 + j * 0.25; ib.m(C.dark ? L.WOOD : C.caseL).hex(shade(cb, C.dark ? 1.35 : 0.95)); mb.softBox(x0, y0, 0.32, x0 + h2 - 0.033, y0 + 0.235, 0.342, 0.006, 31, 1, 1); ib.m(L.METAL, 0, F_GLASS).hex(C.gold); mb.torus(x0 + (h2 - 0.033) / 2, y0 + 0.11, 0.35, 0.016, 0.0028, 12, 4, { up: true }); }
    // the board
    ib.m(L.I_PLUSH).hex(C.dark ? '#451019' : '#1c1c20'); mb.quad(-h2 + 0.03, 0.9, 0.022, h2 - 0.03, 0.9, 0.022, h2 - 0.03, top - 0.03, 0.022, -h2 + 0.03, top - 0.03, 0.022);
    ib.m(C.dark || C.woodL === L.WOOD ? L.WOOD : L.PAINT).hex(fr); mb.softBox(-h2, 0.86, 0, h2, 0.905, 0.04, 0.006, 63, 1, 1); mb.softBox(-h2, top - 0.035, 0, h2, top, 0.06, 0.006, 63, 1, 1); for (const s of [-1, 1]) mb.softBox(s > 0 ? h2 - 0.035 : -h2, 0.86, 0, s > 0 ? h2 : -h2 + 0.035, top, 0.04, 0.006, 63, 1, 1);
    ib.m(L.WHITE, 1.6, F_ALWAYS).hex(C.light); mb.box(-h2 + 0.05, top - 0.043, 0.036, h2 - 0.05, top - 0.036, 0.056, { sides: 0, top: false, bottom: true });
    const n = Math.floor((w - 0.14) / 0.135), y1 = top - 0.12, peg = (px, py) => { ib.m(L.METAL, 0, F_GLASS).hex('#c8c8cc'); mb.rod(px, py, 0.02, px, py + 0.006, 0.058, 0.0035, 0.0035, 5); };
    for (let i = 0; i < n; i++) { const px = -h2 + 0.07 + (i + 0.5) * (w - 0.14) / n; peg(px, y1); necklaceOn(ib, px, y1, 0.046, Math.min(0.46, (top - 1.45) * [0.6, 0.86, 0.5, 0.74][(i + k) % 4]), 0.085, i + k * 3, i % 3 ? 0.0034 : 0.005); }
    // long ones for the belt loop, in bows from hook to hook
    const y2 = Math.max(1.24, top - 0.8), m = Math.max(2, Math.floor((w - 0.14) / 0.26)); for (let i = 0; i <= m; i++) peg(-h2 + 0.09 + i * (w - 0.18) / m, y2); for (let i = 0; i < m; i++) { const x0 = -h2 + 0.09 + i * (w - 0.18) / m, x1 = x0 + (w - 0.18) / m; swag(ib, x0, x1, y2, 0.05, 0.13 + (i % 2) * 0.03, i + k, 0.0052); if ((i + k) % 2) swag(ib, x0 + 0.01, x1 - 0.01, y2, 0.047, 0.075, i + k, 0.0036); }
    // on the cabinet: a roll of rings, collars, bracelets
    ib.m(L.I_PLUSH).hex(C.velvet); mb.softBox(-h2 + 0.06, 0.86, 0.09, h2 - 0.06, 0.868, 0.31, 0.003, 63, 1, 1); const g = Math.floor((w - 0.16) / 0.2);
    for (let i = 0; i < g; i++) { const gx = -h2 + 0.08 + (i + 0.5) * (w - 0.16) / g, t = (i + k) % 3; if (t === 0) collarOn(ib, gx, 0.868, 0.17, i + k); else if (t === 1) { ib.m(L.I_PLUSH).hex('#2a2a2e'); for (const e of [0, 0.045, 0.09]) mb.lathe(gx, 0.868, 0.13 + e, [[0.001, 0], [0.012, 0.004], [0.012, 0.02], [0.001, 0.024]], 8, { sx: 5.5 }); for (let j = 0; j < 9; j++) { metalOf(ib, j + i); mb.torus(gx - 0.042 + (j % 3) * 0.042, 0.889, 0.13 + Math.floor(j / 3) * 0.045, 0.0105, 0.0026, 9, 4, { up: true }); if (j % 2) mb.blob(gx - 0.042 + (j % 3) * 0.042, 0.901, 0.13 + Math.floor(j / 3) * 0.045, 0.0058, 0.005, 0.005, 5, 4, 0, 1); } } else W.jewel(ib, gx, 0.868, 0.19, rng, '#d2d2d8', '#2a2a2e'); }
    if (it) railSign(ib, C, 'jewel', 0, top + 0.012, 0.03);
    p.solid(-h2, 0, 0, h2, 0.9, 0.34); p.solid(-h2, 0.9, 0, h2, top, 0.07); p.take(-h2, 0, h2, 0.35); p.light(0, 1.75, 0.6, C.light, C.dark ? 0.8 : 0.35, 2.2, { grp: 'lamp' });
    if (it) { p.item(0, 1.2, 0.7, { ...it, r: 1.15 }); p.person(k % 4 < 2 ? 0.34 : -0.34, 0.8, PI, 'browse', { rail: 'jewel' }); } else p.item(0, 1.2, 0.7, { label: 'Look at the chains', text: 'Chains, crosses and rings on black felt.', r: 1.1 }); p.end();
  } },
  // hats on a shelf, belts on a bar, bags on hooks
  hooks: { w: 1.3, min: 1.1, d: 0.36, once: 1, f(ib, x, z, a, C, w, k) {
    const p = ib.at(x, z, a), mb = ib.mb, h2 = w / 2, top = Math.min(2.1, C.H - 0.42), cat = railFor(C, ['acc']), l = cat ? C.stk.items[cat] : [], of = (s, d) => { const q = l.filter((e) => s.includes(e.sh)).map((e) => hexOf(e.c[0])); return q.length ? q : d; };
    const hats = of(['cap', 'beanie', 'skull', 'bucket', 'beret', 'bandana'], C.pal), belts = of(['belt'], ['#1a1a1c', '#1a1a1c', '#6a4028']), bags = of(['bag', 'tote', 'sling'], C.leather), ys = Math.min(1.66, top - 0.3), yb = ys - 0.1;
    ib.m(C.panelL).hex(C.panel); mb.softBox(-h2 + 0.02, 0.46, 0, h2 - 0.02, top, 0.022, 0.008, 31, 1, 1);
    for (const [y, d] of [[ys, 0.3], [0.44, 0.34]]) { ib.m(C.woodL).hex(C.shelf); mb.softBox(-h2, y, 0, h2, y + 0.028, d, 0.008, 63, 1, 1); } ib.m(C.woodL).hex(C.shelf); for (const s of [-1, 1]) mb.softBox(s > 0 ? h2 - 0.03 : -h2, 0, 0, s > 0 ? h2 : -h2 + 0.03, 0.44, 0.33, 0.006, 63, 1, 1);
    const nh = Math.floor(w / 0.27); for (let i = 0; i < nh; i++) { const hx = -h2 + (i + 0.5) * w / nh; ib.m(C.woodL).hex(C.shelf); mb.lathe(hx, ys + 0.028, 0.16, [[0.05, 0], [0.012, 0.012], [0.012, 0.06], [0.06, 0.075]], 10); W.cap(ib, hx, ys + 0.09, 0.15, hats[i % hats.length]); }
    // the bar and the belts over it
    ib.m(L.METAL, 0, F_GLASS).hex(C.metal); mb.rod(-h2 + 0.05, yb, 0.17, 0.02, yb, 0.17, 0.008, 0.008, 7); for (const s of [-h2 + 0.06, 0.01]) mb.rod(s, yb, 0.02, s, yb, 0.17, 0.007, 0.007, 6);
    const nb = Math.floor((h2 - 0.1) / 0.068); for (let i = 0; i < nb; i++) { const bx2 = -h2 + 0.09 + i * 0.068, ln = 0.82 + (i % 3) * 0.06; ib.m(L.I_LEATHER).hex(belts[i % belts.length]); mb.softBox(bx2 - 0.019, yb - ln, 0.166, bx2 + 0.019, yb - 0.035, 0.1705, 0.0015, 63, 1, 1); ib.m(L.METAL, 0, F_GLASS).hex(i % 4 === 3 ? '#c8a050' : '#d2d2d8'); mb.torus(bx2, yb - 0.018, 0.17, 0.02, 0.003, 10, 4, { up: true, k: 0.95 }); for (let j = 0; j < 9 && i % 2 === 0; j++) for (const s of [-1, 1]) mb.rod(bx2 + s * 0.008, yb - 0.1 - j * 0.075, 0.17, bx2 + s * 0.008, yb - 0.1 - j * 0.075, 0.175, 0.0052, 0.0014, 4); }
    // bags on hooks beside them and on the shelf below
    for (let i = 0; i < 4; i++) { const gx = 0.18 + (i % 2) * (h2 - 0.3), gy = yb - (i < 2 ? 0.3 : 0.72); ib.m(L.METAL, 0, F_GLASS).hex(C.metal); mb.rod(gx, gy + 0.255, 0.02, gx, gy + 0.262, 0.13, 0.005, 0.005, 5); W.bag(ib, gx, gy, 0.1, bags[(i + k) % bags.length], i % 2 ? 'top' : 'flap', { s: 0.95, metal: '#d2d2d8' }); }
    for (let i = 0; i < 4; i++) W.bag(ib, -h2 + (i + 0.5) * w / 4, 0.468, 0.18, bags[(i * 2 + k + 1) % bags.length], i % 2 ? 'tote' : 'flap', { s: 0.85, metal: C.gold });
    if (cat) { railSign(ib, C, cat, 0, top + 0.012, 0.03); railItem(p, cat, 0.72, 1.2); p.person(k % 4 < 2 ? 0.4 : -0.4, 0.82, PI, 'browse', { rail: cat }); }
    p.solid(-h2, 0, 0, h2, top, 0.34); p.take(-h2, 0, h2, 0.36); p.end();
  } },
  mirror: { w: 0.95, d: 0.12, once: 2, f(ib, x, z, a, C) {
    const p = ib.at(x, z, a), arch = C.soft, h = Math.min(2.0, C.H - 0.5), g = archShape(0.7, h, 0.12), f = archShape(0.8, h + 0.1, 0.07);
    ib.m(C.woodL === L.PAINT ? L.METAL : C.woodL).hex(C.frame); plate(ib.mb, arch ? f : rr(-0.4, 0.07, 0.4, h + 0.17, 0.02, 2), 0, 0.03);
    ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#aab6ba'); plate(ib.mb, arch ? g : rr(-0.36, 0.11, 0.36, h + 0.13, 0.015, 2), 0, 0.034);
    p.item(0, 1.4, 0.6, { label: 'Mirror', text: pick(ib, ['You check your hair. Good enough.', 'You turn to see the back. It fits better than you expected.']), r: 0.9 }); p.end();
  } },
  panel: { w: 1.4, d: 0.24, f(ib, x, z, a, C, w) {
    const p = ib.at(x, z, a), top = Math.min(C.H - 0.3, 2.5), s = C.sign, dark = lum(s.bg || '#f4f2ec') < 128;
    ib.m(L.PAINT).hex(shade(C.look.wallCol || '#f0eee8', dark ? 0.6 : 0.92)); ib.mb.softBox(-w / 2 + 0.03, 0.12, 0, w / 2 - 0.03, top, 0.03, 0.01, 31, 1, 1);
    glowQ(ib, C.wear2 ? (C.look.accent && !C.dark ? shade(C.look.accent, 1) : '#f4f0e8') : s.bg || '#f4f2ec', 0.5, -w / 2 + 0.06, 0.15, w / 2 - 0.06, top - 0.03, 0.032);
    if (!C.wear2) text(ib, C.name, 0, top * 0.55, 0.036, { glow: 0.7, col: s.ink, face: s.face, size: 0.22, maxW: w - 0.3 });
    p.take(-w / 2, 0, w / 2, 0.1); p.end();
    if (C.wear2) faceOut(ib, x, z, a, 0, 1.75, pick(ib, C.kinds.filter((q) => q !== 'trousers' && q !== 'skirt')) || 'tee', pick(ib, C.pal), C.camo ? L.I_CAMO : undefined);
  } },
  cubby: { w: 1.5, d: 0.42, f(ib, x, z, a, C, w, k) {
    const cat = railFor(C, ['jeans', 'tee', 'hoodie', 'long']); let i = 0; const run = cat ? C.stk.items[cat].map((q) => hexOf(q.c[0])) : C.grad ? C.pal : null;
    W.shelves(ib, x, z, a, w, hh(C, C.H > 2.8 ? 2.4 : 2.1), 0.42, { col: C.shelf, layer: C.woodL, rows: C.H > 2.8 ? 6 : 5, item: cat ? { label: 'Browse ' + RAIL_NAME[cat].toLowerCase(), act: 'rail', rail: cat } : null, label: 'Look at the folded stacks', text: k % 2 ? 'Every size of the same thing, folded over a board so the edges line up.' : say(C, 'Folded basics by colour, a size strip on each one. You leave the stack a little worse than you found it.'),
      fill: (y, gap, row, x0, x1, d) => { const n = 4, s = (x1 - x0) / n; for (let j = 0; j < n; j++) { const c = run ? run[(k * n + j) % run.length] : pick(ib, C.pal), m = 3 + ((i++ * 7 + row) % 2), t = Math.min(0.055, (gap - 0.09) / m); for (let q = 0; q < m; q++) { ib.m(FAB).hex(shade(c, 1 + ((q * 5 + j) % 3) * 0.05 - 0.04)); ib.mb.pad(x0 + j * s + 0.022, y + q * t, 0.06, x0 + (j + 1) * s - 0.022, y + (q + 1) * t, d - 0.03, t * 0.48, { k: 1 }); } } } }).end();
    if (cat) { const p = ib.at(x, z, a), t = hh(C, C.H > 2.8 ? 2.4 : 2.1); railSign(ib, C, cat, 0, t + 0.02, 0.4); p.person(k % 4 < 2 ? 0.45 : -0.45, 0.86, PI, 'browse', { rail: cat }); p.end(); }
  } },
  oakshelf: { w: 1.3, d: 0.36, f(ib, x, z, a, C, w, k) {
    W.shelves(ib, x, z, a, w, hh(C, 1.95), 0.36, { col: C.oak, layer: L.WOOD, rows: 4, base: 0.12, kind: C.wearShop ? 'wear' : C.stock, pal: undefined, sparse: C.wearShop || C.sparse, back: shade(C.oak, 0.92), label: 'Look at the shelves', text: k % 2 ? pick(ib, ['Small things you did not know you needed, spaced so each one looks important.', 'Oak shelves, everything lined up with the front edge.']) : say(C, 'You pick something up, turn it over, read the little card and put it back.') }).end();
  } },
  shoes: { w: 1.6, d: 0.3, f: (ib, x, z, a, C, w, k) => shoeWall(ib, x, z, a, C, w, k, false) },
  boots: { w: 1.6, d: 0.3, f: (ib, x, z, a, C, w, k) => shoeWall(ib, x, z, a, C, w, k, true) },
  shoescase: { w: 1.36, d: 0.36, f(ib, x, z, a, C, w) {
    const p = ib.at(x, z, a), n = 4, m = Math.min(5, Math.floor((C.H - 0.3) / 0.36)), s = w / n;
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const cx = -w / 2 + (i + 0.5) * s, y = 0.12 + j * 0.36; ib.m(L.PAINT).hex('#f4f4f4'); ib.mb.softBox(cx - s / 2 + 0.01, y - 0.012, 0, cx + s / 2 - 0.01, y, 0.34, 0.004, 63, 1, 1); glowQ(ib, '#f4f8ff', 0.7, cx - s / 2 + 0.012, y, cx + s / 2 - 0.012, y + 0.33, 0.01); W.shoe(ib, cx, y, 0.17, shoeCol(ib, C), { side: true, col2: shoeCol(ib, C), s: 0.95 }); ib.gl.mat(0).hex('#dfeef4').alpha(0.16); ib.gl.softBox(cx - s / 2 + 0.01, y, 0.012, cx + s / 2 - 0.01, y + 0.335, 0.335, 0.01, 63, 1, 1); ib.m(L.PAINT).hex('#26262a'); plate(ib.mb, rr(cx - 0.05, y + 0.012, cx + 0.05, y + 0.045, 0.004, 1), 0, 0.337); }
    p.solid(-w / 2, 0, 0, w / 2, 0.12 + m * 0.36, 0.35); p.take(-w / 2, 0, w / 2, 0.36); p.item(0, 1.2, 0.7, { label: 'Look at the sneakers', text: say(C, 'Every pair in its own clear box with a certificate and a price in six figures.'), r: 1.1 }); p.end();
  } },
  peg: { w: 1.5, d: 0.3, f(ib, x, z, a, C, w, k) {
    const PEG = C.mode === 'manga' || C.mode === 'figures' ? HOOKS.fig : HOOKS[C.stock] || HOOKS.mixed; const p = ib.at(x, z, a), rng = ib.rng, top = hh(C, 2.25), mb = ib.mb;
    ib.m(L.PAINT).hex(C.dark ? '#3a3a3e' : '#ece8de'); mb.softBox(-w / 2 + 0.02, 0.5, 0, w / 2 - 0.02, top, 0.02, 0.008, 31, 1, 1);
    // a low shelf under it, then hooks in rows with packs on them
    ib.m(C.woodL).hex(C.shelf); mb.softBox(-w / 2 + 0.02, 0.44, 0, w / 2 - 0.02, 0.47, 0.3, 0.008, 63, 1, 1); mb.box(-w / 2 + 0.03, 0, 0, w / 2 - 0.03, 0.07, 0.26, { sides: 15 }); W.stock(ib, C.wearShop ? 'street' : C.stock, -w / 2 + 0.05, w / 2 - 0.05, 0.07, 0.27, 0.36);
    for (let y = 0.62; y < top - 0.2; y += 0.34) {
      let xx = -w / 2 + 0.12;
      while (xx < w / 2 - 0.1) {
        const c = rng.pick(W.BRIGHT), c2 = rng.pick(['#f4f2ea', '#26282c', ...W.BRIGHT]), n = rng.int(1, 3), ph = rng.range(0.16, 0.26), pw = rng.range(0.09, 0.14), kd = C.wearShop ? rng.int(0, 1) : 2, sh = rng.int(0, PEG.length - 1), pk = rng.int(0, 15);
        for (let i = 0; i < n && xx < w / 2 - 0.1; i++, xx += pw + 0.035) {
          ib.m(L.METAL).hex('#c8c8c4'); mb.rod(xx, y + ph + 0.02, 0.02, xx, y + ph + 0.028, 0.16, 0.004, 0.004, 4);
          if (kd === 0) W.cap(ib, xx + 0.03, y + ph - 0.09, 0.1, c);
          else if (kd === 1) { ib.m(L.I_LEATHER).hex(c); mb.pad(xx - 0.045, y + 0.02, 0.06, xx + 0.045, y + ph, 0.13, 0.03, { k: 1 }); }
          else if (PEG[sh] === 'bag') { mb.half = true; W.pouch(ib, xx, y, 0.105, pw, ph, c, c2, { k: pk, fat: 0.13 }); mb.half = false; } else { ib.m(L.PAINT).hex(c2); mb.box(xx - pw / 2, y, 0.098, xx + pw / 2, y + ph, 0.103, { sides: 10, bottom: true }); ib.m(L[PRINT[PEG[sh]].name]).hex('#ffffff'); mb.quad(xx - pw / 2, y, 0.1035, xx + pw / 2, y, 0.1035, xx + pw / 2, y + ph, 0.1035, xx - pw / 2, y + ph, 0.1035, ...cell(PEG[sh], pk)); if (PEG[sh] === 'tech') { ib.gl.mat(0).hex('#f0f6f8').alpha(0.16); ib.gl.pad(xx - pw * 0.36, y + ph * 0.1, 0.104, xx + pw * 0.36, y + ph * 0.6, 0.135, 0.014, { k: 1, bottom: false }); } }
        }
        xx += 0.03; if (kd === 0) xx += 0.08;
      }
    }
    p.solid(-w / 2, 0, 0, w / 2, top, 0.24); p.take(-w / 2, 0, w / 2, 0.3); const acc = C.wearShop && railFor(C, ['acc']); if (acc) { railItem(p, acc, 0.65, 1.2); railSign(ib, C, acc, 0, top + 0.012, 0.03); } else if (k % 2 === 0) p.item(0, 1.2, 0.65, { label: 'Look along the hooks', text: say(C, pick(ib, ['Hundreds of little packets on hooks. One of them swings when you let go.', 'You read three labels and understand none of them, which makes you want all three.'])), r: 1.1 }); p.end();
  } },
  decks: { w: 1.4, d: 0.16, f(ib, x, z, a, C, w) {
    const p = ib.at(x, z, a), rows = C.H > 2.95 ? 2 : 1, n = Math.floor(w / 0.24);
    for (let j = 0; j < rows; j++) { ib.m(L.METAL).hex('#8a8a88'); ib.mb.rod(-w / 2 + 0.02, 1.62 + j * 0.95, 0.03, w / 2 - 0.02, 1.62 + j * 0.95, 0.03, 0.008, 0.008, 6); for (let i = 0; i < n; i++) W.deck(ib, -w / 2 + (i + 0.5) * w / n, 0.85 + j * 0.95, 0.04, ib.rng); }
    // wheels and trucks in a low case under them
    ib.m(C.woodL).hex(C.shelf); ib.mb.softBox(-w / 2 + 0.02, 0.02, 0, w / 2 - 0.02, 0.5, 0.3, 0.012, 63, 1, 1); for (let i = 0; i < 9; i++) { const xx = -w / 2 + 0.12 + i * (w - 0.24) / 8; ib.m(L.PAINT).hex(pick(ib, W.BRIGHT)); for (let q = 0; q < 2; q++) ib.mb.tube([[xx, 0.531 + q * 0.0, 0.08 + q * 0.12], [xx, 0.531, 0.115 + q * 0.12]], 0.029, 10); }
    p.solid(-w / 2, 0, 0, w / 2, 0.52, 0.3); p.take(-w / 2, 0, w / 2, 0.32); p.item(0, 1.4, 0.65, { label: 'Look at the decks', text: say(C, pick(ib, ['8.0, 8.25, 8.5 inch. A shop deck with free grip for 6,800 yen.', 'Pro decks with wild graphics, and a blank one nobody has picked.'])), r: 1.1 }); p.end();
  } },
  tees: { w: 1.6, d: 0.24, f(ib, x, z, a, C, w) {
    const p = ib.at(x, z, a), y1 = Math.min(C.H - 0.35, 2.35); ib.m(L.PAINT).hex('#26262a'); ib.mb.softBox(-w / 2 + 0.02, 0.55, 0, w / 2 - 0.02, y1, 0.025, 0.01, 31, 1, 1); ib.m(C.woodL).hex(C.shelf); ib.mb.softBox(-w / 2 + 0.02, 0.02, 0, w / 2 - 0.02, 0.5, 0.34, 0.012, 63, 1, 1);
    const cat = railFor(C, ['tee', 'long', 'hoodie']); p.solid(-w / 2, 0, 0, w / 2, 0.52, 0.34); p.take(-w / 2, 0, w / 2, 0.34); if (cat) railItem(p, cat, 0.7, 1.3); else p.item(0, 1.3, 0.7, { label: 'Look at the shirts', text: say(C, 'This season\'s shirts, pinned flat like butterflies. The drawers underneath hold them by size.'), r: 1.1 }); p.end();
    for (let i = 0; i < 3; i++) for (let j = 0; j < (y1 > 2.1 ? 2 : 1); j++) { const px = -w / 2 + (i + 0.5) * w / 3, y = y1 - 0.1 - j * 0.8; faceOut(ib, x, z, a, px, y, 'tee', cat ? hexOf(pick(ib, C.stk.items[cat]).c[0]) : pick(ib, C.pal), C.camo && (i + j) % 2 === 0 ? L.I_CAMO : undefined); const q = ib.at(x, z, a); ib.m(L.PAINT).hex(pick(ib, W.BRIGHT)); plate(ib.mb, disc2(px, y - 0.26, 0.075, 12), 0, 0.165); ib.m(L.PAINT).hex('#f4f2ea'); plate(ib.mb, disc2(px, y - 0.26, 0.04, 10), 0, 0.167); q.end(); }
  } },
  niche: { w: 1.4, d: 0.34, f(ib, x, z, a, C, w) {
    const p = ib.at(x, z, a), top = hh(C, 2.25), t = 0.08, cols = 2, rows = C.hero === 'jewel' || C.hero === 'watch' ? 3 : 2, y0 = 0.62, s = (w - t) / cols, v = (top - y0 - t) / rows, col = C.panel, ly = C.panelL;
    ib.m(ly).hex(col); ib.mb.softBox(-w / 2, 0, 0, w / 2, y0, 0.3, 0.012, 63, 1, 1); for (let i = 0; i <= cols; i++) ib.mb.softBox(-w / 2 + i * s, y0, 0, -w / 2 + i * s + t, top, 0.3, 0.01, 63, 1, 1); for (let j = 0; j <= rows; j++) ib.mb.softBox(-w / 2, y0 + j * v, 0, w / 2, y0 + j * v + t, 0.302, 0.01, 63, 1, 1);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x0 = -w / 2 + i * s + t, x1 = x0 + s - t, yy = y0 + j * v + t; glowQ(ib, C.nicheGlow, 0.22, x0, yy, x1, yy + v - t, 0.01); ib.m(L.WHITE, 2, F_ALWAYS).hex(C.light); ib.mb.box(x0 + 0.03, yy + v - t - 0.006, 0.12, x1 - 0.03, yy + v - t, 0.15, { sides: 0, top: false, bottom: true }); if (C.hero === 'jewel' || C.hero === 'watch') { for (const e of [-0.13, 0.13]) hero(ib, C, (x0 + x1) / 2 + e, yy, 0.15); } else hero(ib, C, (x0 + x1) / 2, yy, 0.16); }
    p.solid(-w / 2, 0, 0, w / 2, top, 0.3); p.take(-w / 2, 0, w / 2, 0.32); p.light(0, 1.5, 0.55, C.light, 0.35, 2.2, { grp: 'lamp' }); p.item(0, 1.3, 0.65, { label: 'Look closer', text: say(C, pick(ib, ['One object to a niche, lit from above like something in a museum.', 'There is no price on it, which tells you the price.'])), r: 1.0 }); p.end();
  } },
  ebony: { w: 1.4, d: 0.46, f(ib, x, z, a, C, w, k) {
    const p = ib.at(x, z, a), mb = ib.mb, top = hh(C, 2.2), e = '#1c120c', g = '#b8b8bc', h2 = w / 2;
    const put = (gx, y, gz, row, i) => { const r = ib.rng; if (row === 0 && i % 2 === 0) W.cross(ib, gx, y, gz - 0.06, 0.2, g); else if (r.chance(0.3)) W.bag(ib, gx, y, gz, '#141212', 'top', { s: 0.62, metal: g }); else W.jewel(ib, gx, y, gz, r, g, '#2a0c10'); };
    W.showcase(ib, x, z, a, w - 0.06, top - 0.14, { col: e, layer: L.WOOD, frame: g, back: '#5a1a1c', backGlow: 0.35, base: 0.75, step: 0.24, d: 0.42, lightCol: '#ffd8a0', light: k % 2 === 0, goods: put, label: 'Look at the silver', item: jewelOf(C), text: say(C, 'Heavy sterling rings, daggers and crosses on dark velvet. Every hinge on the cabinet is silver too.') });
    ib.at(x, z, a); ib.m(L.WOOD).hex(e); mb.softBox(-h2, top - 0.1, 0, h2, top - 0.02, 0.5, 0.02, 63, 1, 1); mb.softBox(-h2 + 0.05, top - 0.02, 0, h2 - 0.05, top + 0.05, 0.45, 0.02, 63, 1, 1);
    for (const s of [-1, 1]) { ib.m(L.WOOD).hex(e); mb.lathe(s * (h2 - 0.045), 0.76, 0.43, [[0.045, 0], [0.045, 0.05], [0.026, 0.09], [0.032, 0.5], [0.024, top - 1.02], [0.045, top - 0.93], [0.045, top - 0.86]], 10); W.cross(ib, s * 0.32, 0.26, 0.425, 0.22, g); }
    p.end();
  } },
  bags: { w: 1.5, d: 0.34, f(ib, x, z, a, C, w, k) {
    const p = ib.at(x, z, a), top = hh(C, 2.3), n = Math.max(3, Math.floor((top - 0.5) / 0.44)), big = C.duffel && k % 2 === 1;
    ib.m(C.panelL).hex(C.panel); ib.mb.softBox(-w / 2, 0.05, 0, w / 2, top, 0.035, 0.01, 31, 1, 1); ib.mb.softBox(-w / 2, 0, 0, w / 2, 0.42, 0.33, 0.014, 63, 1, 1);
    for (let j = 0; j < n; j++) {
      const y = 0.42 + j * 0.45; if (j) { ib.gl.mat(0); ib.m(L.METAL, 0, F_GLASS).hex(C.metal); ib.mb.softBox(-w / 2 + 0.04, y - 0.018, 0.03, w / 2 - 0.04, y, 0.3, 0.006, 63, 1, 1); ib.m(L.WHITE, 1.4, F_ALWAYS).hex(C.light); ib.mb.box(-w / 2 + 0.06, y - 0.024, 0.05, w / 2 - 0.06, y - 0.018, 0.07, { sides: 0, top: false, bottom: true }); }
      const m = big && j === 0 ? 2 : 3; for (let i = 0; i < m; i++) { const xx = -w / 2 + (i + 0.5) * w / m; W.bag(ib, xx, y, 0.17, pick(ib, C.leather), big && j === 0 ? 'duffel' : W.bagKind(ib.rng), { s: big && j === 0 ? 1 : 1.05, metal: C.gold }); }
    }
    p.solid(-w / 2, 0, 0, w / 2, top, 0.32); p.take(-w / 2, 0, w / 2, 0.34); const acc = railFor(C, ['acc']); if (acc) { railItem(p, acc, 0.7, 1.25); p.person(k % 4 < 2 ? 0.4 : -0.4, 0.78, PI, 'browse', { rail: acc }); } else p.item(0, 1.25, 0.7, { label: 'Look at the bags', text: say(C, pick(ib, ['You may touch, the smile says, but only with the gloves on.', 'Each bag stands a hand apart from the next. The leather smells like a new car, only better.'])), r: 1.1 }); p.end();
  } },
  trunks: { w: 1.4, d: 0.56, once: 2, f(ib, x, z, a, C, w) {
    const p = ib.at(x, z, a), mb = ib.mb; let y = 0.03, k = 0;
    for (const [tw, th, td] of [[1.2, 0.5, 0.52], [1.0, 0.4, 0.48], [0.72, 0.28, 0.4]]) {
      const c = ['#6a4a2c', '#8a6236', '#5a3c24'][k], ox = [0, -0.06, 0.08][k], x0 = ox - tw / 2, x1 = ox + tw / 2;
      ib.m(L.I_LEATHER).hex(c); mb.softBox(x0, y, 0.02, x1, y + th, 0.02 + td, 0.02, 63, 1, 1); ib.m(L.WOOD).hex('#b88a50'); for (const e of [0.2, 0.5, 0.8]) mb.softBox(x0 + tw * e - 0.018, y + 0.005, 0.02 + td, x0 + tw * e + 0.018, y + th - 0.005, 0.03 + td, 0.004, 63, 1, 1);
      ib.m(L.METAL, 0, F_GLASS).hex('#c8a050'); for (const ex of [x0, x1]) for (const ey of [y, y + th]) mb.blob(ex, ey, 0.02 + td, 0.035, 0.035, 0.035, 7, 5, 0, 1); mb.softBox(ox - 0.04, y + th * 0.52, 0.03 + td, ox + 0.04, y + th * 0.72, 0.045 + td, 0.006, 63, 1, 1); y += th + 0.004; k++;
    }
    W.bag(ib, 0.05, y, 0.22, '#8a5a34', 'duffel', { s: 0.9 }); p.solid(-w / 2, 0, 0, w / 2, y + 0.2, 0.56); p.take(-w / 2, 0, w / 2, 0.58); p.item(0, 1.0, 0.95, { label: 'Look at the trunks', text: 'Steamer trunks with brass corners and a stranger\'s initials. They have crossed more oceans than you.', r: 1.1 }); p.end();
  } },
  scarves: { w: 1.5, d: 0.36, f(ib, x, z, a, C, w) {
    const p = ib.at(x, z, a), rng = ib.rng, top = Math.min(C.H - 0.3, 2.35);
    for (const s of [-1, 1]) { const cx = s * w / 4, q = Math.min(0.31, (top - 1.05) / 2 - 0.05), cy = 1.05 + q + 0.08, cs = [rng.pick(C.scarf), rng.pick(['#f4ece0', '#f0dcb8']), rng.pick(C.scarf)]; ib.m(L.WOOD).hex(C.frame); plate(ib.mb, rr(cx - q - 0.03, cy - q - 0.03, cx + q + 0.03, cy + q + 0.03, 0.01, 1), 0, 0.02); const z1 = [0.021, 0.022, 0.023, 0.024, 0.025]; [q, q * 0.86, q * 0.74].forEach((e, i) => { ib.m(FAB).hex(cs[i]); plate(ib.mb, rr(cx - e, cy - e, cx + e, cy + e, 0.01, 1), 0, z1[i]); }); ib.m(FAB).hex(cs[1]); plate(ib.mb, disc2(cx, cy, q * 0.46, 18), 0, z1[3]); ib.m(FAB).hex(cs[0]); for (let i = 0; i < 8; i++) { const t = (i / 8) * PI * 2; plate(ib.mb, disc2(cx + Math.cos(t) * q * 0.3, cy + Math.sin(t) * q * 0.3, q * 0.09, 8), 0, z1[4]); } }
    // a chest of flat drawers, a few silks draped over a stand
    ib.m(L.WOOD).hex(C.oak); ib.mb.softBox(-w / 2 + 0.02, 0.04, 0, w / 2 - 0.02, 0.88, 0.36, 0.014, 63, 1, 1); for (let j = 0; j < 5; j++) for (const s of [-1, 1]) { ib.m(L.WOOD).hex(shade(C.oak, 1.08)); ib.mb.softBox(s * w / 4 - w / 4 + 0.04, 0.09 + j * 0.155, 0.36, s * w / 4 + w / 4 - 0.04, 0.23 + j * 0.155, 0.372, 0.004, 31, 1, 1); ib.m(L.METAL, 0, F_GLASS).hex(C.gold); ib.mb.blob(s * w / 4, 0.16 + j * 0.155, 0.378, 0.01, 0.01, 0.01, 6, 4, 0, 1); }
    p.solid(-w / 2, 0, 0, w / 2, 0.88, 0.37); p.take(-w / 2, 0, w / 2, 0.38); p.item(0, 1.2, 0.75, { label: 'Look at the silks', text: say(C, 'Ninety centimetres of printed silk, framed like a painting. The drawers hold the rest.'), r: 1.1 }); p.end();
  } },
  watchcab: { w: 1.3, d: 0.42, f: wallCase((ib, C) => (x, y, z) => W.watch(ib, x, y, z + 0.02, ib.rng), (C) => ({ base: 0.8, step: 0.15, d: 0.4, back: '#fff4e4', label: 'Look at the watches', text: say(C, 'Each one set to ten past ten. None of them agree on the second.') })) },
  cameracab: { w: 1.4, d: 0.42, f: wallCase((ib) => (x, y, z) => W.camera(ib, x, y, z, ib.rng), (C) => ({ base: 0.45, step: 0.17, back: '#f4f0e8', label: 'Look at the cameras', text: say(C, 'Rangefinders and SLRs, each tagged with condition and price in neat handwriting.') })) },
  figurecab: { w: 1.3, d: 0.42, f: wallCase((ib) => (x, y, z, k, i, h) => W.figure(ib, x, y, z, Math.min(h - 0.05, 0.2 + ((i * 7 + k * 3) % 5) * 0.03), ib.rng), (C) => ({ base: 0.35, step: 0.15, back: '#f8f4ff', backGlow: 0.8, label: 'Look at the figures', text: say(C, 'Scale figures of heroines and robots, each with a price sticker on the base.') })) },
  cases: { w: 1.4, d: 0.42, f: wallCase((ib, C) => (x, y, z, k, i, h) => { if ((i + k) % 3 === 0) W.carton(ib, x, y, z, 0.13, Math.min(0.2, h - 0.05), 0.1, pick(ib, ['#26262a', '#f4f4f2', '#2a4a8a']), pick(ib, W.BRIGHT)); else if ((i + k) % 3 === 1) W.camera(ib, x, y, z, ib.rng); else device(ib, x, y, z, 1); }, (C) => ({ base: 0.45, step: 0.19, back: '#f0f4ff', label: 'Look in the case', text: say(C, 'Lenses, headphones, last year\'s phones at this year\'s prices.') })) },
  knives: { w: 1.4, d: 0.36, f(ib, x, z, a, C, w) {
    const p = ib.at(x, z, a), rng = ib.rng; ib.m(L.WOOD).hex('#d8b888'); ib.mb.softBox(-w / 2 + 0.02, 1.0, 0, w / 2 - 0.02, 2.05, 0.025, 0.01, 31, 1, 1);
    for (let j = 0; j < 3; j++) { const y = 1.86 - j * 0.33; ib.m(L.METAL).hex('#3a3a3c'); ib.mb.softBox(-w / 2 + 0.08, y - 0.03, 0.025, w / 2 - 0.08, y, 0.04, 0.004, 63, 1, 1); for (let xx = -w / 2 + 0.14; xx < w / 2 - 0.08; xx += rng.range(0.085, 0.12)) W.knife(ib, xx, y, 0.042, rng.range(0.15, 0.24), rng, true); }
    ib.m(L.WOOD).hex(C.oak); ib.mb.softBox(-w / 2 + 0.02, 0.03, 0, w / 2 - 0.02, 0.86, 0.36, 0.014, 63, 1, 1); W.stock(ib, 'kitchen', -w / 2 + 0.06, w / 2 - 0.06, 0.86, 0.32, 0.16, { sparse: true });
    p.solid(-w / 2, 0, 0, w / 2, 0.88, 0.36); p.take(-w / 2, 0, w / 2, 0.38); p.item(0, 1.4, 0.75, { label: 'Look at the knives', text: say(C, 'Hand-forged, each blade with its maker\'s name cut in. They will engrave yours while you wait.'), r: 1.1 }); p.end();
  } },
  screen: { w: 1.9, min: 1.3, d: 0.1, once: 1, f: (ib, x, z, a, C, w) => ledWall(ib, x, z, a, C, w) },
  device: { w: 2.0, min: 1.4, d: 0.72, f(ib, x, z, a, C, w) {
    const p = ib.at(x, z, a), mb = ib.mb, h = 0.88; ib.m(L.WOOD).hex(C.oak); mb.softBox(-w / 2, h - 0.07, 0.02, w / 2, h, 0.7, 0.012, 63, 1, 1); for (const s of [-1, 1]) for (const zz of [0.08, 0.64]) mb.softBox(s * (w / 2 - 0.06) - 0.05, 0, zz - 0.05, s * (w / 2 - 0.06) + 0.05, h - 0.07, zz + 0.05, 0.012, 15, 1, 1);
    for (let i = 0; i < 5; i++) device(ib, -w / 2 + (i + 0.5) * w / 5, h, 0.36, i % 3); ib.m(L.WOOD).hex(shade(C.oak, 0.95)); mb.softBox(-w / 2, 1.25, 0, w / 2, Math.min(2.2, C.H - 0.4), 0.05, 0.012, 63, 1, 1); for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { ib.m(L.PAINT).hex(pick(ib, W.BRIGHT)); plate(mb, rr(-w / 2 + (i + 0.5) * w / 6 - 0.08, 1.38 + j * 0.34, -w / 2 + (i + 0.5) * w / 6 + 0.08, 1.6 + j * 0.34, 0.03, 3), 0.05, 0.062); }
    p.solid(-w / 2, 0, 0, w / 2, h, 0.7); p.take(-w / 2, 0, w / 2, 0.72); p.item(0, 1.0, 1.05, { label: 'Try one out', text: say(C, pick(ib, ['Somebody before you has set the wallpaper to a photo of their own chin.', 'You type your name, delete it, and feel you have left a trace.'])), r: 1.2 }); p.end();
  } },
  tvs: { w: 1.8, d: 0.3, f(ib, x, z, a, C, w) { Q.tvWall(ib, x, z, a, w, C.H > 3.0 ? 3 : 2); const p = ib.at(x, z, a); ib.m(L.PAINT).hex('#2a2a2e'); ib.mb.softBox(-w / 2 + 0.03, 0.02, 0, w / 2 - 0.03, 0.72, 0.3, 0.012, 63, 1, 1); W.stock(ib, 'tech', -w / 2 + 0.08, w / 2 - 0.08, 0.72, 0.28, 0.16); p.solid(-w / 2, 0, 0, w / 2, 0.75, 0.3); p.take(-w / 2, 0, w / 2, 0.32); p.end(); } },
  booksfront: { w: 1.4, d: 0.3, f(ib, x, z, a, C, w, k) {
    const p = ib.at(x, z, a), top = hh(C, 2.2), n = Math.floor((top - 0.5) / 0.3); ib.m(C.woodL).hex(C.shelf); ib.mb.softBox(-w / 2, 0, 0, w / 2, top, 0.03, 0.01, 31, 1, 1); ib.mb.softBox(-w / 2, 0, 0, w / 2, 0.42, 0.28, 0.012, 63, 1, 1); W.spines(ib, -w / 2 + 0.04, w / 2 - 0.04, 0.42, 0.24, 0.2, ib.rng);
    for (let j = 1; j < n; j++) { const y = 0.46 + j * 0.29; ib.m(C.woodL).hex(shade(C.shelf, 0.94)); ib.mb.softBox(-w / 2 + 0.02, y - 0.02, 0.0, w / 2 - 0.02, y, 0.12, 0.005, 63, 1, 1); ib.mb.softBox(-w / 2 + 0.02, y, 0.112, w / 2 - 0.02, y + 0.022, 0.12, 0.003, 63, 1, 1); for (let xx = -w / 2 + 0.1; xx < w / 2 - 0.06; xx += 0.165) W.cover(ib, xx, y, 0.095, 0.145, 0.215, ib.rng, 0.05); }
    p.solid(-w / 2, 0, 0, w / 2, top, 0.26); p.take(-w / 2, 0, w / 2, 0.3); if (k % 2 === 0) p.item(0, 1.3, 0.65, { label: 'Look at the covers', text: say(C, pick(ib, ['New this week, each with a handwritten card from whoever stayed up reading it.', 'Volume 1 is sold out. Volumes 2 to 47 are not.'])), r: 1.1 }); p.end();
  } },
  books: { w: 1.4, d: 0.34, f(ib, x, z, a, C, w, k) {
    // (every other row real spines, the rest from the painted ones a little deeper in)
    const h = hh(C, C.H > 2.9 ? 2.5 : 2.15), rng = ib.rng, u = rng.range(0, 4);
    W.shelves(ib, x, z, a, w, h, 0.32, { col: C.oak, layer: L.WOOD, rows: Math.round(h / 0.33), base: 0.08, text: k % 2 ? pick(ib, ['Spines in alphabetical order, more or less. Somebody has hidden their favourite behind the dictionaries.', 'You tilt your head to read the titles until your neck hurts.']) : say(C, 'You take one down and read the first page standing up. Nobody minds.'), label: 'Browse the books',
      fill: (y, gap, row, x0, x1, d) => {
        if ((row + k) % 3 === 0) { W.spines(ib, x0 + 0.005, x1 - 0.15, y, d - 0.05, gap - 0.05, rng); W.cover(ib, x1 - 0.08, y, d - 0.05, 0.13, Math.min(0.2, gap - 0.03), rng, 0.04); }
        else W.spines(ib, x0 + 0.005, x1 - 0.004, y, d - 0.05, Math.min(0.26, gap - 0.04), rng, (row + k) % 3 === 1 ? { run: rng.int(9, 17) } : {});
      } }).end();
  } },
  plush: { w: 1.4, d: 0.42, f(ib, x, z, a, C, w, k) { W.shelves(ib, x, z, a, w, hh(C, 2.1), 0.42, { col: C.shelf, layer: C.woodL, rows: 5, base: 0.12, lit: C.light, label: 'Squeeze one', text: say(C, pick(ib, ['It squeaks. The one next to it looks jealous.', 'Forty identical faces and still you find the one that looks at you.'])), fill: (y, gap, row, x0, x1, d) => { const s = Math.min(0.25, gap / 1.3), n = Math.floor((x1 - x0) / (s * 0.74)); const c = pick(ib, ['#f2d48a', '#e8b0b8', '#a8c8e8', '#f4f0e6', '#b08a62', '#b8d8a8']); for (let i = 0; i < n; i++) W.plush(ib, x0 + (i + 0.5) * (x1 - x0) / n, y, d * 0.55, s, ib.rng, i % 5 < 3 ? c : null); } }).end(); } },
  bricks: { w: 1.6, d: 0.34, f(ib, x, z, a, C, w) {
    const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, top = hh(C, 2.05); ib.m(L.PAINT).hex(C.look.accent || '#ffd500'); mb.softBox(-w / 2, 0, 0, w / 2, top, 0.24, 0.02, 63, 1, 1);
    const cs = ['#d8262e', '#2a6ad8', '#f4f4f0', '#3aa655', '#f2b21c', '#26282c', '#f07a28', '#8ac8e8', '#b08a62', '#c84a9a'], n = 4, m = Math.floor((top - 0.4) / 0.38);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const cx = -w / 2 + (i + 0.5) * w / n, cy = 0.42 + j * 0.38, c = rng.pick(cs); ib.m(L.PAINT).hex('#fff8dc'); mb.torus(cx, cy, 0.245, 0.15, 0.016, 18, 5, { up: true }); ib.m(L.PAINT).hex(shade(c, 0.7)); plate(mb, disc2(cx, cy, 0.145, 18), 0, 0.243); ib.m(L.PAINT, 0, F_GLASS).hex(c); for (let q = 0; q < 9; q++) { const t = rng.range(0, 6.28), e = Math.sqrt(rng.next()) * 0.1, bw = rng.pick([0.016, 0.032]); mb.softBox(cx + Math.cos(t) * e - bw, cy + Math.sin(t) * e - 0.016, 0.24, cx + Math.cos(t) * e + bw, cy + Math.sin(t) * e + 0.016, 0.262 + (q % 3) * 0.008, 0.003, 31, 1, 1); } }
    p.solid(-w / 2, 0, 0, w / 2, top, 0.25); p.take(-w / 2, 0, w / 2, 0.3); p.item(0, 1.2, 0.65, { label: 'Pick a brick', text: say(C, 'A wall of round tubs, one colour each. A cup costs the same however cleverly you stack it.'), r: 1.1 }); p.end();
  } },
  sleeves: { w: 1.4, d: 0.44, f(ib, x, z, a, C, w, k) {
    const p = ib.at(x, z, a), n = Math.floor(w / 0.335), top = hh(C, 2.4), rows = Math.floor((top - 0.98) / 0.36);
    for (let j = 0; j < rows; j++) { const y = 1.0 + j * 0.36; ib.m(L.WOOD).hex(C.oak); ib.mb.softBox(-w / 2 + 0.02, y - 0.018, 0, w / 2 - 0.02, y, 0.075, 0.005, 63, 1, 1); ib.mb.softBox(-w / 2 + 0.02, y, 0.068, w / 2 - 0.02, y + 0.018, 0.075, 0.003, 63, 1, 1); for (let i = 0; i < n; i++) W.cover(ib, -w / 2 + (i + 0.5) * w / n, y, 0.055, 0.31, 0.31, ib.rng, 0.03); }
    p.end(); Q.recordBin(ib, x, z, a, w - 0.04, C.mode === 'cds' ? 'cd' : 'lp');
  } },
  goodstall: { w: 1.4, d: 0.45, f(ib, x, z, a, C, w, k) { W.shelves(ib, x, z, a, w, hh(C, 2.5), 0.45, { col: '#f0ece0', rows: 6, base: 0.06, kind: C.stock === 'spray' ? 'spray' : 'mix', rail: '#ffe000', label: 'Look at the shelf', text: k % 2 ? 'Socks, face masks, a frying pan, a watch. All on the same shelf, all "today only".' : say(C, 'Stacked to the ceiling. You came for one thing and have forgotten what it was.') }).end(); pops(ib, x, z, a, w, 0.46, hh(C, 2.5), 5); } },
  goods: { w: 1.4, d: 0.42, f(ib, x, z, a, C, w, k) { W.shelves(ib, x, z, a, w, hh(C, 1.95), 0.42, { col: C.shelf, layer: C.woodL, rows: 5, base: 0.1, kind: C.stock, rail: C.look.accent && !C.sparse ? C.look.accent : undefined, text: k % 2 ? pick(ib, ['All facing the front, all exactly in line. You feel bad taking one.', 'You compare two that are the same in every way except the picture on the label.']) : say(C, 'Rows and rows of it, each label shouting a little louder than the next.') }).end(); } },
  bedset: { w: 1.7, d: 2.1, once: 1, wide: 6, f(ib, x, z, a, C) { FN.bed(ib, x, z, a, 'bed', pick(ib, ['#e8e4dc', '#b8c8d0', '#d8c8b8', '#8a9a8a'])); } },
  soaps: { w: 1.4, d: 0.6, f(ib, x, z, a, C, w, k) {
    const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, cs = ['#e86aa0', '#6ab8e0', '#f2c84a', '#8ad0a0', '#a080d8', '#f4f0e4', '#e8804a', '#5a3a2a', '#d84a5a'];
    for (let t = 0; t < 3; t++) { const y = 0.45 + t * 0.27, z1 = 0.58 - t * 0.18, z0 = z1 - 0.26; ib.m(L.WOOD).hex(shade('#b08a5a', 1 - t * 0.04)); mb.softBox(-w / 2 + 0.02, t ? y - 0.27 : 0, 0, w / 2 - 0.02, y, z1, 0.012, 63, 1, 1); mb.softBox(-w / 2 + 0.02, y, z1 - 0.02, w / 2 - 0.02, y + 0.06, z1, 0.005, 63, 1, 1); for (let i = 0; i < 4; i++) { const c = rng.pick(cs), cx = -w / 2 + (i + 0.5) * w / 4, ball = rng.chance(0.55); for (let u = 0; u < (ball ? 5 : 3); u++) { ib.m(L.PAINT).hex(shade(c, rng.range(0.88, 1.1))); if (ball) mb.blob(cx + [-0.09, 0, 0.09, -0.045, 0.05][u], y + (u > 2 ? 0.1 : 0.04), z0 + 0.12 + (u % 2) * 0.03, 0.046, 0.044, 0.046, 8, 5, 0.03, u); else mb.softBox(cx - 0.12, y + u * 0.05, z0 + 0.05, cx + 0.12 - u * 0.03, y + u * 0.05 + 0.048, z0 + 0.2, 0.01, 63, 1, 1); } ib.m(L.PAINT).hex('#1a1a1a'); plate(mb, rr(cx - 0.07, y - 0.01, cx + 0.07, y + 0.075, 0.006, 1), z1, z1 + 0.006); ib.m(L.PAINT).hex('#f4f2ea'); for (const e of [0.05, 0.025]) plate(mb, rr(cx - 0.05, y + e, cx + 0.04, y + e + 0.008, 0.002, 1), 0, z1 + 0.007); } }
    W.stock(ib, 'cosm', -w / 2 + 0.05, w / 2 - 0.05, 0.99, 0.2, 0.3); p.solid(-w / 2, 0, 0, w / 2, 1.05, 0.58); p.take(-w / 2, 0, w / 2, 0.62); if (k % 2 === 0) p.item(0, 1.0, 0.95, { label: 'Smell the soap', text: say(C, 'You can smell the shop from the corner. Up close it is lemon, clay and something purple.'), r: 1.1 }); p.end();
  } },
  bottles: { w: 1.5, d: 0.26, f(ib, x, z, a, C, w, k) {
    const p = ib.at(x, z, a), top = hh(C, 2.3), n = Math.floor((top - 0.5) / 0.34);
    for (let j = 0; j < n; j++) { const y = 0.62 + j * 0.34; ib.m(L.WOOD).hex(C.oak); ib.mb.softBox(-w / 2 + 0.01, y - 0.026, 0, w / 2 - 0.01, y, 0.24, 0.007, 63, 1, 1); const r = [0.034, 0.03, 0.038, 0.026][(j + k) % 4], h = [0.2, 0.17, 0.23, 0.14][(j + k) % 4], m = Math.floor((w - 0.06) / (r * 2 + 0.022)); for (let i = 0; i < m; i++) W.bottle(ib, -w / 2 + 0.03 + (i + 0.5) * (w - 0.06) / m, y, 0.15, r, h, C.mode === 'cosm' && C.pale ? pick(ib, ['#d8e8d0', '#f4f0e4', '#a8c898']) : '#4a2a16', { label: '#efe6d2', cap: '#1a1614', neck: 0.42 }); }
    ib.m(L.WOOD).hex(C.oak); ib.mb.softBox(-w / 2 + 0.01, 0.0, 0, w / 2 - 0.01, 0.42, 0.26, 0.012, 63, 1, 1); p.solid(-w / 2, 0, 0, w / 2, top, 0.25); p.take(-w / 2, 0, w / 2, 0.28); if (k % 2 === 0) p.item(0, 1.25, 0.65, { label: 'Look at the bottles', text: say(C, 'Brown glass, cream labels, four hundred times over. The shop smells of vetiver and wet stone.'), r: 1.1 }); p.end();
  } },
  cosm: { w: 1.4, d: 0.42, f(ib, x, z, a, C, w, k) {
    const acc = C.look.accent || '#c83a5a', top = hh(C, 2.0);
    W.shelves(ib, x, z, a, w, Math.min(1.72, top), 0.4, { col: '#ffffff', rows: 5, base: 0.35, kind: 'cosm', lit: '#fff8f4', back: '#fdf6f4', backGlow: 0.5, label: 'Try a tester', text: k % 2 ? pick(ib, ['The back of your hand now has five shades of pink on it.', 'It says "glass skin". You look at your reflection in the glass.']) : say(C, 'Testers in a row, each with its little mirror.') }).end();
    const p = ib.at(x, z, a); if (C.H > 2.25) { ib.m(L.PAINT).hex('#ffffff'); ib.mb.softBox(-w / 2, 1.72, 0, w / 2, Math.min(2.25, C.H - 0.15), 0.4, 0.02, 63, 1, 1); glowQ(ib, k % 2 ? acc : shade(acc, 1.5), 0.5, -w / 2 + 0.03, 1.76, w / 2 - 0.03, Math.min(2.21, C.H - 0.19), 0.402); ib.m(L.WHITE, 0.9, F_ALWAYS).hex('#fff4ee'); const cy = (1.76 + Math.min(2.21, C.H - 0.19)) / 2; text(ib, k % 2 ? ['Skincare', 'Make-up', 'Hair care', 'Fragrance'][(k >> 1) & 3] : C.name, 0, cy - 0.05, 0.405, { glow: 0.9, col: lum(acc) > 150 ? '#26262a' : '#ffffff', face: C.sign.face, size: 0.13, maxW: w - 0.2 }); } p.end();
  } },
  glasses: { w: 1.4, d: 0.22, f(ib, x, z, a, C, w, k) {
    const p = ib.at(x, z, a), top = hh(C, 2.1), n = Math.floor((top - 0.85) / 0.19); ib.m(L.PAINT).hex('#ffffff'); ib.mb.softBox(-w / 2, 0.0, 0, w / 2, 0.78, 0.3, 0.014, 63, 1, 1); ib.m(C.woodL).hex(C.shelf); ib.mb.softBox(-w / 2, 0.78, 0, w / 2, top, 0.03, 0.01, 31, 1, 1);
    for (let j = 0; j < n; j++) { const y = 0.9 + j * 0.19; ib.m(L.PAINT).hex('#ffffff'); ib.mb.softBox(-w / 2 + 0.03, y - 0.014, 0.02, w / 2 - 0.03, y, 0.15, 0.005, 63, 1, 1); ib.m(L.WHITE, 1.2, F_ALWAYS).hex('#fffaf2'); ib.mb.box(-w / 2 + 0.05, y - 0.019, 0.1, w / 2 - 0.05, y - 0.014, 0.12, { sides: 0, top: false, bottom: true }); for (let i = 0; i < 7; i++) W.specs(ib, -w / 2 + (i + 0.5) * w / 7, y + 0.028, 0.13, pick(ib, ['#1c1c1e', '#5a3420', '#c8a050', '#c8c8cc', '#2a4a7a', '#8a2a2a', '#d8c8b0']), i + j, (i + j) % 4 === 0 ? '#3a3a40' : null); }
    p.solid(-w / 2, 0, 0, w / 2, top, 0.2); p.take(-w / 2, 0, w / 2, 0.3); if (k % 2 === 0) p.item(0, 1.4, 0.65, { label: 'Try on glasses', text: say(C, pick(ib, ['Round ones: a poet. Square ones: an architect. You put them back.', 'You look cleverer. You look at the price and feel it, too.'])), r: 1.1 }); p.end();
  } },
  bolts: { w: 1.4, d: 0.42, f(ib, x, z, a, C, w, k) {
    const cs = ['#2a3a6a', '#8a2a3a', '#c8a86a', '#5a7a5a', '#e8dcc4', '#7a4a7a', '#d88a8a', '#3a3a3e', '#a8b8c8', '#c86a3a'];
    W.shelves(ib, x, z, a, w, hh(C, 1.95), 0.42, { col: C.oak, layer: L.WOOD, rows: 5, base: 0.14, label: 'Look at the cloth', text: say(C, 'Thirteen metres to a roll, enough for one kimono. The indigo ones smell faintly of earth.'), fill: (y, gap, row, x0, x1) => { const r = 0.046, n = Math.floor((x1 - x0) / (r * 2 + 0.006)); for (let q = 0; q < 2; q++) for (let i = 0; i < n - q; i++) { ib.m(FAB).hex(cs[(i * 3 + row * 5 + q + k) % cs.length]); ib.mb.rod(x0 + r + (i + q * 0.5) * (x1 - x0) / n, y + r + q * r * 1.75, 0.03, x0 + r + (i + q * 0.5) * (x1 - x0) / n, y + r + q * r * 1.75, 0.38, r, r, 9); } } }).end();
  } },
  tins: { w: 1.4, d: 0.36, f(ib, x, z, a, C, w, k) { W.shelves(ib, x, z, a, w, hh(C, 2.05), 0.36, { col: C.oak, layer: L.WOOD, rows: 6, base: 0.14, kind: C.stock === 'incense' ? 'incense' : 'tea', label: 'Look at the tins', text: k % 2 ? 'Uji, Yame, Shizuoka, Sayama. The best one is in the smallest tin.' : say(C, 'Tea by the hundred grams, weighed on brass scales.') }).end(); } },
  sake: { w: 1.4, d: 0.36, f(ib, x, z, a, C, w, k) { W.shelves(ib, x, z, a, w, hh(C, 2.05), 0.36, { col: C.oak, layer: L.WOOD, rows: 4, base: 0.14, kind: 'sake', label: 'Look at the bottles', text: k % 2 ? 'Junmai, ginjō, daiginjō. The labels get plainer as the prices go up.' : say(C, 'Sake from every prefecture, brushed names on thick paper.') }).end(); } },
  fridge: { w: 1.9, min: 1.3, d: 0.78, f: (ib, x, z, a, C, w) => { const fh = hh(C, 2.05), cool = C.mode === 'meat' || C.mode === 'fish', hd = cool ? '#e4eef2' : pick(ib, ['#2a6aa8', '#2a7a5a', '#dfe8ec', '#b8342e']); P.fridgeWall(ib, x, z, a, w, fh, 0.72, { header: hd }); ib.at(x, z, a); text(ib, cool ? 'KEPT COLD' : pick(ib, ['COLD DRINKS', 'TEA  WATER  JUICE', 'ICE COLD', 'COLD DRINKS']), 0, fh - 0.17, 0.724, { glow: lum(hd) < 130 ? 0.8 : 0, col: lum(hd) < 130 ? '#ffffff' : '#24405a', face: 'heavy', size: 0.11, maxW: w - 0.3 }); } },
  vegtiers: { w: 1.5, d: 0.78, f(ib, x, z, a, C, w) { produce(ib, x, z, a, w, 0.76, 3, C); } },
  pots: { w: 1.4, d: 0.38, f(ib, x, z, a, C, w, k) { W.shelves(ib, x, z, a, w, hh(C, 1.9), 0.38, { col: C.oak, layer: L.WOOD, rows: 5, base: 0.14, kind: 'pot', label: 'Look at the pottery', text: k % 2 ? 'Bowls with a thumbprint left in the glaze on purpose.' : say(C, 'Ash glaze, iron glaze, a crackle like ice. You hold one in both hands without meaning to.') }).end(); } },
};
function shoeWall(ib, x, z, a, C, w, k, boot) {
  const p = ib.at(x, z, a), mb = ib.mb, st = boot ? 0.42 : 0.29, y0 = 0.5, top = hh(C, 2.35), n = Math.max(3, Math.floor((top - y0) / st)), m = Math.floor(w / 0.31);
  ib.m(C.panelL).hex(C.panel); mb.softBox(-w / 2 + 0.01, 0.02, 0, w / 2 - 0.01, y0 + n * st, 0.03, 0.01, 31, 1, 1);
  // stock in its boxes underneath, singles on lit ledges above
  W.stock(ib, 'shoebox', -w / 2 + 0.03, w / 2 - 0.03, 0.02, 0.29, 0.3);
  for (let j = 0; j < n; j++) { const y = y0 + j * st; shelfBoard(ib, C, -w / 2 + 0.02, w / 2 - 0.02, y - 0.028, 0.24, true); const c = shoeCol(ib, C); for (let i = 0; i < m; i++) { if (C.sparse && (i + j) % 3 === 2) continue; W.shoe(ib, -w / 2 + (i + 0.5) * w / m, y, 0.13, ib.rng.chance(0.4) ? c : shoeCol(ib, C), { side: true, boot, col2: ib.rng.chance(0.55) ? shoeCol(ib, C) : null, sole: boot ? pick(ib, ['#2a1e16', '#c8a050', '#1c1a1a']) : pick(ib, ['#f4f4f0', '#f4f4f0', '#e8dcc0', '#26262a']), layer: boot ? L.I_LEATHER : undefined }); } }
  p.solid(-w / 2, 0, 0, w / 2, y0 + n * st, 0.26); p.take(-w / 2, 0, w / 2, 0.32);
  const cat = railFor(C, ['shoes']); if (cat) { railItem(p, cat, 0.7, 1.25); railSign(ib, C, cat, 0, Math.min(C.H - 0.16, 2.32), 0.02); p.person(k % 4 < 2 ? 0.45 : -0.45, 0.75, PI, 'browse', { rail: cat }); }
  else if (k % 2 === 0) p.item(0, 1.25, 0.7, { label: boot ? 'Look at the boots' : 'Look at the shoes', text: say(C, pick(ib, boot ? ['Stiff as boards for a month, then yours for ten years.'] : ['Singles on the wall, the other foot is in the back. You ask for a 27.', 'You press the toe of one with your thumb like you know what that tells you.'])), r: 1.1 });
  p.end();
}
// a screen with a slow picture on it, in a slim frame
export function ledWall(ib, x, z, a, C, w) {
  const p = ib.at(x, z, a), h = Math.min(w * 0.58, C.H - 1.4), y = Math.max(1.0, Math.min(1.25, C.H - h - 0.3)), rng = ib.rng, cs = [C.look.accent || '#e8502a', rng.pick(['#1c2a4a', '#26262a', '#3a1c2a']), rng.pick(['#f2c84a', '#8ac8e8', '#f4a0b8'])];
  ib.m(L.PAINT).hex('#101012'); ib.mb.softBox(-w / 2, y, 0, w / 2, y + h, 0.05, 0.012, 63, 1, 1); glowQ(ib, cs[1], 0.9, -w / 2 + 0.02, y + 0.02, w / 2 - 0.02, y + h - 0.02, 0.051);
  // (shapes in motion blur: a figure's arc across the picture)
  ib.m(L.WHITE, 1.2, F_ALWAYS).hex(cs[0]); plate(ib.mb, [[-w * 0.4, y + 0.02], [w * 0.05, y + 0.02], [w * 0.3, y + h - 0.02], [w * 0.02, y + h - 0.02]], 0, 0.052); ib.m(L.WHITE, 1.3, F_ALWAYS).hex(cs[2]); plate(ib.mb, disc2(w * 0.16, y + h * 0.56, h * 0.2, 18), 0, 0.053); ib.m(L.WHITE, 1.1, F_ALWAYS).hex('#f8f4ec'); for (const e of [0, 0.09, 0.18]) plate(ib.mb, rr(-w * 0.42, y + h * (0.16 + e), -w * (0.2 - e), y + h * (0.2 + e), 0.008, 1), 0, 0.054);
  p.take(-w / 2, 0, w / 2, 0.1); p.light(0, y + h / 2, 0.6, cs[0], 0.5, 3.2, { grp: 'deco' }); p.item(0, 1.4, 0.8, { label: 'Watch the screen', text: pick(ib, ['The campaign film on a loop. Somebody very beautiful walks through rain.', 'Slow motion, no sound. The same eleven seconds, forever.']), r: 1.3 }); p.end();
}
// starburst price cards
function pops(ib, x, z, a, w, zf, top, n) {
  const p = ib.at(x, z, a), rng = ib.rng;
  for (let i = 0; i < n; i++) { const cx = rng.range(-w / 2 + 0.16, w / 2 - 0.16), cy = rng.range(0.5, top - 0.1), r = rng.range(0.08, 0.13), S = Array.from({ length: 20 }, (_, k) => { const t = (k / 20) * PI * 2, q = k % 2 ? r * 0.8 : r; return [cx + Math.cos(t) * q, cy + Math.sin(t) * q * 0.8]; }); ib.m(L.PAINT).hex(rng.pick(['#ffe000', '#e60012', '#ffffff', '#ffe000'])); const bg = i; plate(ib.mb, S, 0, zf + 0.006 + bg * 0.001); text(ib, rng.pick(['¥98', '¥298', '¥1,980', 'SALE', '-30%', '¥500', 'NEW']), cx, cy - 0.03, zf + 0.0075 + bg * 0.001, { col: '#1a1a1a', face: 'heavy', size: 0.075, maxW: r * 1.4 }); }
  p.end();
}
// tiers of crates of fruit and vegetables, back at z = 0
function produce(ib, x, z, a, w, d, tiers, C) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng;
  const V = [['#d8342a', 0.036, 1], ['#f08a1f', 0.038, 1], ['#e8c83a', 0.04, 0.9], ['#5a9a3a', 0.05, 0.85], ['#8ab84a', 0.065, 0.8], ['#5a2a5a', 0.032, 1.5], ['#f0e8d8', 0.045, 0.9], ['#a86a3a', 0.034, 0.9], ['#e8607a', 0.04, 1], ['#3a7a34', 0.03, 2]];
  for (let t = 0; t < tiers; t++) {
    const y = 0.4 + t * 0.24, z1 = d - 0.02 - t * 0.24, z0 = Math.max(0.03, z1 - 0.34);
    ib.m(L.WOOD).hex('#8a6a48'); mb.softBox(-w / 2, y - 0.05, Math.max(0, z0), w / 2, y, z1, 0.01, 63, 1, 1); if (t === 0) for (const s of [-1, 1]) for (const zz of [0.05, d - 0.06]) mb.rod(s * (w / 2 - 0.05), 0, zz, s * (w / 2 - 0.05), y - 0.03 + (zz < 0.1 ? 0.4 : 0), zz, 0.02, 0.02, 6);
    const n = 3, s = w / n;
    for (let i = 0; i < n; i++) {
      const cx = -w / 2 + (i + 0.5) * s, [c, r, k] = rng.pick(V); ib.m(L.WOOD).hex('#c8a878'); for (const e of [z1 - 0.012, Math.max(0.012, z0 + 0.03)]) mb.softBox(cx - s / 2 + 0.01, y, e - 0.012, cx + s / 2 - 0.01, y + 0.09, e, 0.004, 63, 1, 1);
      const nx = Math.max(3, Math.floor((s - 0.05) / (r * 2.05))), nz = Math.max(2, Math.floor(0.28 / (r * 2.05 * Math.min(1.4, k)))); ib.m(L.PAINT).hex(c); for (let u = 0; u < nx; u++) for (let v = 0; v < nz; v++) { if (rng.chance(0.4)) ib.m(L.PAINT).hex(shade(c, rng.range(0.9, 1.12))); mb.blob(cx - s / 2 + 0.03 + (u + 0.5) * (s - 0.06) / nx, y + 0.055 + rng.range(0, 0.03), z1 - 0.03 - (v + 0.5) * 0.27 / nz, r, r * 0.95, r * k, 6, 4, 0.04, u + v); }
      ib.m(L.PAINT).hex('#fff8e0'); plate(mb, rr(cx - 0.07, y + 0.03, cx + 0.07, y + 0.12, 0.006, 1), z1, z1 + 0.003); text(ib, rng.pick(['¥100', '¥198', '¥280', '¥150', '3 for ¥300']), cx, y + 0.058, z1 + 0.004, { col: '#c81a1a', face: 'hand', size: 0.05, maxW: 0.12 });
    }
  }
  p.solid(-w / 2, 0, 0, w / 2, 0.4 + (tiers - 1) * 0.24, d); p.take(-w / 2, 0, w / 2, d); p.item(0, 0.9, d + 0.35, { label: 'Look at the vegetables', text: say(C, pick(ib, ['Tomatoes still warm from the field. The melon has its own cushion.', 'Leeks as long as your arm and a hand-drawn sign with a smiling radish.'])), r: 1.1 }); p.end();
}

// ================================================================ out on the floor
// name: { w, d, f(ib, x, z, a, C, k) }, centred on (x, z)
const top4 = (ib, w, d, h, col, ly, th = 0.045) => { ib.m(ly).hex(col); ib.mb.softBox(-w / 2, h - th, -d / 2, w / 2, h, d / 2, 0.014, 63, 1, 1); for (const s of [-1, 1]) for (const e of [-1, 1]) ib.mb.rod(s * (w / 2 - 0.07), h - th, e * (d / 2 - 0.07), s * (w / 2 - 0.05), 0, e * (d / 2 - 0.05), 0.03, 0.02, 8); };
const round = (ib, r, h, col, ly, y = 0) => { ib.m(ly).hex(col); ib.mb.lathe(0, y, 0, [[r - 0.02, 0], [r, 0.02], [r, h - 0.02], [r - 0.015, h - 0.004], [r - 0.03, h]], 28); };
const tableItem = (p, C, d, txt, label = 'Look at the table') => { p.item(0, 0.95, d / 2 + 0.4, { label, text: say(C, txt), r: 1.1 }); };
const MID = {
  // a stand one can turn, chains on every side
  spinner: { w: 0.66, d: 0.66, f(ib, x, z, a, C, k) {
    let p = ib.at(x, z, a); const mb = ib.mb, it = jewelOf(C), c = C.dark ? '#1a1a1c' : C.metal; ib.m(L.PAINT).hex('#1c1c20'); mb.lathe(0, 0, 0, [[0.25, 0], [0.255, 0.012], [0.24, 0.026], [0.03, 0.036], [0.022, 0.05]], 24); ib.m(L.METAL, 0, F_GLASS).hex(c); mb.rod(0, 0.04, 0, 0, 1.62, 0, 0.013, 0.013, 10); mb.blob(0, 1.63, 0, 0.022, 0.022, 0.022, 8, 6, 0, 1); p.end();
    for (const [y, R, n, l] of [[1.54, 0.17, 9, 0.36], [1.04, 0.2, 8, 0.44]]) {
      p = ib.at(x, z, a); ib.m(L.METAL, 0, F_GLASS).hex(c); mb.torus(0, y, 0, R, 0.006, 26, 5); for (let i = 0; i < 4; i++) { const t = i * PI / 2 + 0.3; mb.rod(0, y, 0, Math.sin(t) * R, y, Math.cos(t) * R, 0.005, 0.005, 5, false); } p.end();
      for (let i = 0; i < n; i++) { const t = (i / n) * PI * 2 + 0.2 + a, q = ib.at(x, z, t); ib.m(L.METAL, 0, F_GLASS).hex(c); mb.rod(0, y, R, 0, y + 0.012, R + 0.035, 0.0035, 0.003, 5); necklaceOn(ib, 0, y + 0.006, R + 0.022, l * [1, 0.72, 0.88][(i + k) % 3], 0.075, i * 2 + k, i % 2 ? 0.0034 : 0.0048); q.end(); }
    }
    const q = ib.at(x, z, a); if (it) { railSign(ib, C, 'jewel', 0, 1.655, 0, true); q.item(0, 1.15, 0.6, { ...it, r: 1.05 }); q.item(0, 1.15, -0.6, { ...it, r: 1.0 }); q.person(0, 0.66, PI, 'browse', { rail: 'jewel' }); }
    q.solid(-0.22, 0, -0.22, 0.22, 1.62, 0.22); q.take(-0.33, -0.33, 0.33, 0.33); q.end();
  } },
  rail: { w: 1.5, d: 0.62, f(ib, x, z, a, C, k) {
    const p = ib.at(x, z, a), mb = ib.mb, h = 1.42; ib.m(L.METAL, 0, F_GLASS).hex(C.metal);
    if (k % 2) for (const s of [-1, 1]) { mb.torus(s * 0.7, 0.012, 0, 0.18, 0.011, 16, 5); mb.rod(s * 0.7, h, 0, s * 0.7, 0.01, 0, 0.012, 0.012, 7, false); }
    else for (const s of [-1, 1]) { mb.tube([[s * 0.74, 0.04, -0.27], [s * 0.72, 0.06, -0.24], [s * 0.7, h - 0.05, -0.02], [s * 0.7, h, 0], [s * 0.7, h - 0.05, 0.02], [s * 0.72, 0.06, 0.24], [s * 0.74, 0.04, 0.27]], 0.012, 6); ib.m(L.PAINT).hex('#26262a'); for (const e of [-0.27, 0.27]) mb.blob(s * 0.74, 0.03, e, 0.022, 0.03, 0.03, 6, 4, 0, 1); ib.m(L.METAL, 0, F_GLASS).hex(C.metal); }
    const cat = railFor(C); hang(ib, -0.7, 0.7, h, 0, C, { step: C.sparse ? 0.12 : 0.07, of: cat && C.stk.items[cat] }); p.solid(-0.76, 0.1, -0.24, 0.76, h, 0.24); p.take(-0.78, -0.31, 0.78, 0.31);
    if (cat) { railSign(ib, C, cat, 0, h + 0.09, 0, true); ib.m(L.METAL, 0, F_GLASS).hex(C.metal); for (const s of [-0.12, 0.12]) ib.mb.rod(s, h, 0, s, h + 0.1, 0, 0.005, 0.005, 5); railItem(p, cat, 0.55, 1.1); p.item(0, 1.1, -0.55, { label: 'Browse ' + RAIL_NAME[cat].toLowerCase(), act: 'rail', rail: cat, r: 1.0 }); p.person(k % 4 < 2 ? 0.45 : -0.45, 0.62, PI, 'browse', { rail: cat }); }
    else if (k % 2 === 0) p.item(0, 1.1, 0.7, { label: 'Browse the rail', text: say(C, 'You start at one end and come out at the other holding something you did not mean to like.'), r: 1.1 }); p.end();
  } },
  table: { w: 1.5, d: 0.86, f(ib, x, z, a, C, k) {
    const p = ib.at(x, z, a), h = 0.82; top4(ib, 1.5, 0.86, h, C.tableCol, C.tableL); if (C.wearShop || C.mode === 'stack' || C.shoeShop) { const m = k % 3; FN.foldStacks(ib, m === 1 ? 0.95 : 1.4, 0.76, h, C.pal, { min: 2, max: 4, sw: 0.31 }); void m; } else W.stock(ib, C.stock, -0.7, 0.7, h, 0.32, 0.4);
    ib.m(C.tableL).hex(C.tableCol); ib.mb.softBox(-0.66, 0.22, -0.36, 0.66, 0.245, 0.36, 0.008, 63, 1, 1); if (C.wearShop) FN.foldStacks(ib, 1.2, 0.6, 0.245, C.pal, { min: 2, max: 3, sw: 0.34 }); p.solid(-0.75, 0, -0.43, 0.75, h, 0.43); p.take(-0.75, -0.43, 0.75, 0.43); tableItem(p, C, 0.86, pick(ib, ['Knitwear and tees in soft stacks. You refold one badly.', 'You run a hand over the top one. Somebody behind you immediately straightens it.'])); p.end();
  } },
  oaktable: { w: 1.7, d: 0.86, f(ib, x, z, a, C, k) {
    const p = ib.at(x, z, a), h = 0.8, mb = ib.mb; ib.m(L.WOOD).hex(C.oak); mb.softBox(-0.85, h - 0.06, -0.43, 0.85, h, 0.43, 0.018, 63, 1, 1); for (const s of [-1, 1]) { mb.softBox(s * 0.68 - 0.05, 0, -0.36, s * 0.68 + 0.05, h - 0.06, -0.27, 0.014, 15, 1, 1); mb.softBox(s * 0.68 - 0.05, 0, 0.27, s * 0.68 + 0.05, h - 0.06, 0.36, 0.014, 15, 1, 1); mb.softBox(s * 0.68 - 0.03, 0.16, -0.28, s * 0.68 + 0.03, 0.22, 0.28, 0.01, 63, 1, 1); } mb.softBox(-0.66, 0.17, -0.03, 0.66, 0.21, 0.03, 0.01, 63, 1, 1);
    onTable(ib, C, 1.7, 0.86, h, k); p.solid(-0.85, 0, -0.43, 0.85, h, 0.43); p.take(-0.85, -0.43, 0.85, 0.43); tableItem(p, C, 0.86, 'A table made from one old tree, with things on it chosen by somebody who sleeps well.'); p.end();
  } },
  podium: { w: 1.8, d: 1.8, f(ib, x, z, a, C, k) {
    const p = ib.at(x, z, a); round(ib, 0.88, 0.2, C.dark ? '#3a3634' : '#f4f2ec', L.PAINT); ib.m(L.WHITE, 1.2, F_ALWAYS).hex(C.light); ib.mb.torus(0, 0.02, 0, 0.87, 0.008, 28, 4); p.solid(-0.62, 0, -0.62, 0.62, 0.2, 0.62); p.solid(-0.86, 0, -0.35, 0.86, 0.2, 0.35); p.solid(-0.35, 0, -0.86, 0.35, 0.2, 0.86); p.take(-0.9, -0.9, 0.9, 0.9); tableItem(p, C, 1.8, 'The whole outfit is on the mannequin. The card at its feet has six prices on it.', 'Look at the outfit'); p.end();
    const n = C.mann.length ? 3 : 0; for (let i = 0; i < n; i++) { const t = (i / n) * PI * 2 + 0.5; FN.mannequin(ib, x + Math.sin(t) * 0.45, z + Math.cos(t) * 0.45, t, pick(ib, C.pal), { outfit: C.mann[i % C.mann.length], col2: pick(ib, C.pal), headless: C.headless, y: ib.r.y0 + 0.2, layer: C.camo ? L.I_CAMO : undefined }); }
    if (!n) { const q = ib.at(x, z, a); hero(ib, C, 0, 0.2, 0, 1.4); for (const e of [-0.45, 0.45]) hero(ib, C, e, 0.2, 0.2); q.end(); }
  } },
  gondola: { w: 1.7, d: 0.86, big: 1, f(ib, x, z, a, C, k) { gondola(ib, x, z, a, C, 1.7, 1.42, C.shoeShop ? 'shoebox' : C.wearShop ? 'wear' : C.stock, { rail: C.look.accent, k }); } },
  gondolaoak: { w: 1.6, d: 0.8, big: 1, f(ib, x, z, a, C, k) { gondola(ib, x, z, a, C, 1.6, 1.15, C.wearShop || C.mode === 'stack' ? 'wear' : 'home2', { oak: 1, k }); } },
  gondolatall: { w: 1.7, d: 0.88, big: 1, f(ib, x, z, a, C, k) { gondola(ib, x, z, a, C, 1.7, Math.min(1.95, C.H - 0.5), C.stock, { rail: '#ffe000', k, pops: 1 }); } },
  gondolabook: { w: 1.6, d: 0.72, big: 1, f(ib, x, z, a, C, k) {
    for (const s of [0, PI]) W.shelves(ib, x, z, a + s, 1.6, 1.38, 0.34, { col: C.oak, layer: L.WOOD, rows: 4, base: 0.1, text: s ? false : say(C, 'Paperbacks two deep. The ones people actually want are on the bottom shelf.'), label: 'Browse the books', fill: (y, gap, row, x0, x1, d) => { if (row === 3) for (let xx = x0 + 0.1; xx < x1 - 0.05; xx += 0.17) W.cover(ib, xx, y, d - 0.05, 0.145, Math.min(0.21, gap - 0.02), ib.rng, 0.04); else W.spines(ib, x0 + 0.005, x1 - 0.004, y, d - 0.05, Math.min(0.26, gap - 0.04), ib.rng, (row + k) % 2 ? { run: ib.rng.int(8, 16) } : {}); } }).end();
  } },
  plinth: { w: 0.7, d: 0.7, f(ib, x, z, a, C, k) {
    const p = ib.at(x, z, a), h = [0.92, 0.72, 1.05][k % 3], s = 0.27; ib.m(C.panelL).hex(C.plinth); if (C.soft || k % 2) round(ib, s + 0.03, h, C.plinth, C.panelL); else ib.mb.softBox(-s, 0, -s, s, h, s, 0.02, 63, 1, 1);
    hero(ib, C, 0, h, 0, 1.1); if (C.mode === 'watches' || C.hero === 'jewel' || C.hero === 'camera') { ib.gl.mat(0).hex('#e4eef2').alpha(0.16); ib.gl.softBox(-0.2, h, -0.2, 0.2, h + 0.34, 0.2, 0.01, 31, 1, 1); } p.solid(-0.3, 0, -0.3, 0.3, h + 0.15, 0.3); p.take(-0.33, -0.33, 0.33, 0.33); p.item(0, 1.0, 0.65, { label: 'Look closer', text: say(C, pick(ib, ['On its own on a plinth, which is how you know what it costs.', 'You walk once round it. So does everybody.'])), r: 0.95 }); p.end();
  } },
  sofa: { w: 1.9, d: 1.5, f(ib, x, z, a, C, k) {
    if (k % 2 && !C.home) { const p = ib.at(x, z, a), c = pick(ib, C.velvetSeat); ib.m(L.I_PLUSH).hex(c); ib.mb.lathe(0, 0.08, 0, [[0.5, 0], [0.55, 0.05], [0.56, 0.28], [0.5, 0.35], [0.25, 0.37], [0.001, 0.36]], 24, { caps: 0 }); ib.m(L.METAL, 0, F_GLASS).hex(C.gold); ib.mb.torus(0, 0.07, 0, 0.5, 0.012, 24, 5); p.solid(-0.5, 0, -0.5, 0.5, 0.44, 0.5); p.take(-0.6, -0.6, 0.6, 0.6); p.seat(0, 0.3, 0.44, 0, {}); p.end(); return; }
    const dx = Math.sin(a) * -0.32, dz = Math.cos(a) * -0.32; if (!C.home) FN.rug(ib, x, z, 2.1, 1.7, { col: C.rug }); FN.sofa(ib, x + dx - Math.sin(a) * 0.42, z + dz - Math.cos(a) * 0.42, a, 1.7, { col: pick(ib, C.velvetSeat), depth: 0.8 }); FN.lowTable(ib, x + Math.sin(a) * 0.5, z + Math.cos(a) * 0.5, 0.75, 0.42, { col: C.oak });
  } },
  open: { w: 1.6, d: 0.9, f() {} },
  bench: { w: 1.6, d: 0.5, f(ib, x, z, a, C, k) {
    const p = ib.at(x, z, a), c = pick(ib, C.velvetSeat); ib.m(L.I_LEATHER).hex(c); ib.mb.pad(-0.8, 0.33, -0.24, 0.8, 0.46, 0.24, 0.05, { crown: 0.012 }); ib.m(L.METAL, 0, F_GLASS).hex(C.metal); for (const s of [-1, 1]) for (const e of [-1, 1]) ib.mb.rod(s * 0.68, 0.34, e * 0.17, s * 0.74, 0, e * 0.2, 0.016, 0.011, 6); for (const s of [-0.45, 0.45]) p.seat(s, 0.1, 0.46, 0, {}); p.solid(-0.8, 0, -0.24, 0.8, 0.44, 0.24); p.take(-0.8, -0.27, 0.8, 0.27);
    // a box open on the floor beside it, one shoe out
    if (k % 2 === 0) { W.carton(ib, 0.62, 0, 0.42, 0.32, 0.12, 0.2, '#e8642a'); W.shoe(ib, 0.2, 0, 0.42, shoeCol(ib, C), { side: true, col2: shoeCol(ib, C) }); } p.item(0, 0.6, 0.6, { label: 'Try a pair on', text: say(C, 'Half a size down, says the clerk, they give. You bounce on your toes and look serious.'), r: 1.0 }); p.end();
  } },
  vitrine: { w: 1.5, d: 0.62, f(ib, x, z, a, C, k) {
    const p = ib.at(x, z, a), mb = ib.mb, b = 0.76, h = 1.04, fr = C.metal; ib.m(C.vitL).hex(C.vit); mb.softBox(-0.75, b - 0.12, -0.31, 0.75, b, 0.31, 0.012, 63, 1, 1); ib.m(L.METAL, 0, F_GLASS).hex(fr); for (const s of [-1, 1]) for (const e of [-1, 1]) { mb.rod(s * 0.7, b - 0.12, e * 0.26, s * 0.7, 0, e * 0.26, 0.016, 0.01, 7); mb.rod(s * 0.742, b, e * 0.302, s * 0.742, h, e * 0.302, 0.007, 0.007, 5, false); } for (const e of [-1, 1]) mb.rod(-0.742, h, e * 0.302, 0.742, h, e * 0.302, 0.008, 0.008, 5); for (const s of [-1, 1]) mb.rod(s * 0.742, h, -0.302, s * 0.742, h, 0.302, 0.008, 0.008, 5);
    ib.m(L.I_PLUSH).hex(C.velvet); mb.quad(-0.73, b + 0.003, 0.29, 0.73, b + 0.003, 0.29, 0.73, b + 0.003, -0.29, -0.73, b + 0.003, -0.29); ib.m(L.WHITE, 1.6, F_ALWAYS).hex(C.light); mb.rod(-0.72, h - 0.012, -0.28, 0.72, h - 0.012, -0.28, 0.006, 0.006, 5, false);
    for (let i = 0; i < 5; i++) { const xx = -0.6 + i * 0.3; caseGood(ib, C, xx, b + 0.004, i % 2 ? 0.1 : -0.06, i); if (i % 2 === 0) caseGood(ib, C, xx + 0.12, b + 0.004, 0.15, i + 5); }
    ib.gl.mat(0).hex('#e4eef2').alpha(0.13); ib.gl.softBox(-0.742, b, -0.302, 0.742, h, 0.302, 0.006, 31, 1, 1); p.solid(-0.75, 0, -0.31, 0.75, h, 0.31); p.take(-0.75, -0.31, 0.75, 0.31); p.item(0, 1.0, 0.7, { label: 'Look in the case', ...jewelOf(C), text: say(C, pick(ib, ['Small things on velvet under a warm light. You keep your hands behind your back.', 'You breathe on the glass by accident and wipe it with your sleeve.'])), r: 1.05 }); p.end();
  } },
  blob: { w: 1.7, d: 1.3, f(ib, x, z, a, C, k) {
    const p = ib.at(x, z, a), mb = ib.mb, c = C.dark ? '#3a3a3a' : '#f8f8f5'; ib.m(L.WHITE_GLOSS).hex(c); mb.lathe(-0.25, 0, 0.05, [[0.5, 0], [0.56, 0.06], [0.52, 0.3], [0.34, 0.62], [0.3, 0.78], [0.34, 0.86], [0.3, 0.9], [0.001, 0.9]], 26, { caps: 0, sz: 0.82 }); mb.lathe(0.42, 0, -0.06, [[0.36, 0], [0.4, 0.05], [0.36, 0.24], [0.27, 0.42], [0.28, 0.5], [0.25, 0.54], [0.001, 0.54]], 24, { caps: 0, sz: 1.1 }); hero(ib, C, -0.25, 0.9, 0.05, 1.15); hero(ib, C, 0.42, 0.54, -0.04, 1);
    p.solid(-0.7, 0, -0.35, 0.2, 0.9, 0.42); p.solid(0.1, 0, -0.4, 0.76, 0.54, 0.3); p.take(-0.82, -0.5, 0.82, 0.5); p.item(0, 0.9, 0.85, { label: 'Look closer', text: say(C, 'It could be a table or a sculpture. The clerk says it is a question.'), r: 1.1 }); p.end();
  } },
  conveyor: { w: 2.5, d: 1.0, f(ib, x, z, a, C) {
    const p = ib.at(x, z, a), mb = ib.mb, O = (rx, rz, n = 30) => Array.from({ length: n }, (_, i) => { const t = -(i / n) * PI * 2, c = Math.cos(t), s = Math.sin(t); return [Math.sign(c) * Math.pow(Math.abs(c), 0.55) * rx, Math.sign(s) * Math.pow(Math.abs(s), 0.8) * rz]; }), ring = (rx, rz, y0, y1) => { const P2 = O(rx, rz); for (let i = 0; i < P2.length; i++) { const q = P2[i], e = P2[(i + 1) % P2.length]; mb.quad(q[0], y0, q[1], e[0], y0, e[1], e[0], y1, e[1], q[0], y1, q[1]); } }, cap = (rx, rz, y) => { const P2 = O(rx, rz), b = (mb.grow(P2.length, P2.length * 3), mb.n); for (const q of P2) mb.vert(q[0], y, q[1], 0, 1, 0, q[0], q[1]); for (let i = 1; i < P2.length - 1; i++) mb.tri(b, b + i, b + i + 1); };
    ib.m(L.METAL, 0, F_GLASS).hex('#c8ccd0'); ring(1.2, 0.46, 0, 0.62); cap(1.2, 0.46, 0.62); ib.m(L.I_RUBBER).hex('#2a2a2c'); cap(1.12, 0.39, 0.625); ib.m(L.METAL, 0, F_GLASS).hex('#e4e6e8'); ring(0.72, 0.13, 0.62, 0.68); cap(0.72, 0.13, 0.68);
    const n = 14; for (let i = 0; i < n; i++) { const t = (i / n) * PI * 2, xx = Math.sign(Math.cos(t)) * Math.pow(Math.abs(Math.cos(t)), 0.55) * 0.94, zz = Math.sign(Math.sin(t)) * Math.pow(Math.abs(Math.sin(t)), 0.8) * 0.27; W.shoe(ib, xx, 0.627, zz, shoeCol(ib, C), { side: i % 2 === 0, col2: shoeCol(ib, C), s: 0.92 }); }
    ib.gl.mat(0).hex('#dfeef4').alpha(0.13); { const P2 = O(1.17, 0.44); for (let i = 0; i < P2.length; i++) { const q = P2[i], e = P2[(i + 1) % P2.length]; ib.gl.quad(q[0], 0.62, q[1], e[0], 0.62, e[1], e[0], 1.0, e[1], q[0], 1.0, q[1]); } } p.solid(-1.2, 0, -0.44, 1.2, 1.0, 0.44); p.take(-1.22, -0.48, 1.22, 0.48); p.emitter('fridge', 0, 0.4, 0); p.item(0, 0.95, 0.85, { label: 'Watch the belt', text: say(C, 'Patent leather sneakers go round under glass like sushi. You wait for the green ones to come back.'), r: 1.2 }); p.end();
  } },
  device: { w: 2.1, d: 0.95, f(ib, x, z, a, C, k) {
    const p = ib.at(x, z, a), h = 0.9, mb = ib.mb; ib.m(L.WOOD).hex(C.oak); mb.softBox(-1.05, h - 0.075, -0.47, 1.05, h, 0.47, 0.012, 63, 1, 1); for (const s of [-1, 1]) for (const e of [-1, 1]) mb.softBox(s * 0.98 - 0.06, 0, e * 0.4 - 0.06, s * 0.98 + 0.06, h - 0.075, e * 0.4 + 0.06, 0.014, 15, 1, 1); p.end();
    for (const s of [0, PI]) { const q = ib.at(x, z, a + s); for (let i = 0; i < 4; i++) device(ib, -0.78 + i * 0.52, h, 0.2, (k + i) % 4 === 0 ? 0 : (k % 2) + 1); if (!s) q.item(0, 1.0, 0.85, { label: 'Try one out', text: say(C, 'Every screen shows the same photo of a mountain. You take a picture of the ceiling and leave it for the next person.'), r: 1.2 }); q.end(); } const q = ib.at(x, z, a); q.solid(-1.05, 0, -0.47, 1.05, h, 0.47); q.take(-1.05, -0.47, 1.05, 0.47); q.end();
  } },
  gacha: { w: 1.75, d: 0.9, f(ib, x, z, a) { for (const s of [0, PI]) Q.gacha(ib, x, z, a + s, 4); } },
  bins: { w: 1.6, d: 0.88, f(ib, x, z, a) { for (const s of [0, PI]) Q.recordBin(ib, x, z, a + s, 1.6, 'lp'); } },
  binscd: { w: 1.6, d: 0.56, f(ib, x, z, a) { for (const s of [0, PI]) Q.recordBin(ib, x, z, a + s, 1.6, 'cd'); } },
  crt: { w: 1.3, d: 1.6, f(ib, x, z, a, C) {
    const p = ib.at(x, z, a), mb = ib.mb; ib.m(L.WOOD).hex('#6a4a30'); mb.softBox(-0.5, 0.05, -0.72, 0.5, 0.42, -0.28, 0.014, 63, 1, 1); ib.m(L.PAINT).hex('#3a3a40'); mb.pad(-0.32, 0.42, -0.7, 0.32, 0.94, -0.28, 0.05, { k: 1 }); ib.m(L.WHITE, 1.2, F_ALWAYS).hex('#3a6ae8'); plate(mb, rr(-0.24, 0.52, 0.24, 0.88, 0.04, 3), 0, -0.274); ib.m(L.WHITE, 1.4, F_ALWAYS).hex('#5ad04a'); plate(mb, rr(-0.24, 0.52, 0.24, 0.6, 0.02, 2), 0, -0.272); ib.m(L.WHITE, 1.6, F_ALWAYS).hex('#f2c84a'); for (const e of [-0.1, 0.02, 0.14]) plate(mb, rr(e - 0.03, 0.68, e + 0.03, 0.72, 0.004, 1), 0, -0.272);
    ib.m(L.PAINT).hex('#d8d4cc'); mb.pad(-0.16, 0.05, -0.2, 0.16, 0.12, 0.02, 0.02, { k: 1 }); for (const s of [-1, 1]) { ib.m(L.PAINT).hex('#b8b4ac'); mb.pad(s * 0.26 - 0.07, 0.01, 0.14, s * 0.26 + 0.07, 0.04, 0.2, 0.012, { k: 1 }); ib.m(L.PAINT).hex('#2a2a2e'); mb.tube([[s * 0.1, 0.06, 0.02], [s * 0.16, 0.012, 0.08], [s * 0.26, 0.02, 0.14]], 0.005, 4); } p.solid(-0.5, 0, -0.72, 0.5, 0.94, -0.2); p.take(-0.55, -0.75, 0.55, 0.3); p.end();
    for (const s of [-1, 1]) FN.cushion(ib, x + Math.cos(a) * s * 0.3 + Math.sin(a) * 0.55, z - Math.sin(a) * s * 0.3 + Math.cos(a) * 0.55, a + PI, s > 0 ? '#c83a3a' : '#2a5aa8'); const q = ib.at(x, z, a); q.item(0, 0.7, 0.7, { label: 'Play a round', text: say(C, 'Player two has been waiting since 1994. You lose, narrowly, to nobody.'), r: 1.2 }); q.end();
  } },
  plushisland: { w: 1.7, d: 1.7, f(ib, x, z, a, C, k) {
    const p = ib.at(x, z, a); let y = 0; for (const [r, h, n, s] of [[0.82, 0.3, 11, 0.27], [0.54, 0.3, 7, 0.27], [0.28, 0.32, 1, 0.52]]) { round(ib, r, h, n === 7 ? shade(C.look.accent || '#e8382e', 1.1) : '#ffffff', L.PAINT, y); y += h; for (let i = 0; i < n; i++) { const t = (i / n) * PI * 2, R = n === 1 ? 0 : r - 0.13; const q = ib.at(x + Math.sin(t) * R, z + Math.cos(t) * R, n === 1 ? a : t); W.plush(ib, 0, y, 0, s, ib.rng, i % 4 ? null : '#f2d48a'); q.end(); } }
    const q = ib.at(x, z, a); void p; q.solid(-0.6, 0, -0.6, 0.6, 0.6, 0.6); q.solid(-0.8, 0, -0.3, 0.8, 0.5, 0.3); q.solid(-0.3, 0, -0.8, 0.3, 0.5, 0.8); q.take(-0.85, -0.85, 0.85, 0.85); q.item(0, 0.9, 1.1, { label: 'Pick one up', text: say(C, pick(ib, ['It is exactly as soft as it looks. You are holding it now. This is a problem.', 'The big one on top is not for sale. A sign says so, in the voice of the big one on top.'])), r: 1.2 }); q.end();
  } },
  bricktable: { w: 1.7, d: 1.7, f(ib, x, z, a, C) {
    const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, cs = ['#d8262e', '#2a6ad8', '#f4f4f0', '#3aa655', '#f2b21c', '#26282c']; round(ib, 0.52, 0.06, '#f4f4f0', L.PAINT, 0.46); ib.m(L.PAINT).hex('#ffd500'); mb.lathe(0, 0, 0, [[0.3, 0], [0.16, 0.05], [0.14, 0.46]], 18, { caps: 0 });
    for (let i = 0; i < 26; i++) { const t = rng.range(0, 6.28), e = Math.sqrt(rng.next()) * 0.42, s = rng.pick([0.016, 0.032]); ib.m(L.PAINT, 0, F_GLASS).hex(rng.pick(cs)); mb.softBox(Math.cos(t) * e - s, 0.52, Math.sin(t) * e - 0.016, Math.cos(t) * e + s, 0.545, Math.sin(t) * e + 0.016, 0.002, 31, 1, 1); } for (let i = 0; i < 9; i++) { ib.m(L.PAINT, 0, F_GLASS).hex(cs[i % 5]); mb.softBox(-0.05 + (i % 2) * 0.012, 0.52 + i * 0.026, -0.05, 0.05 + (i % 2) * 0.012, 0.546 + i * 0.026, 0.05, 0.002, 63, 1, 1); }
    p.solid(-0.4, 0, -0.4, 0.4, 0.52, 0.4); p.take(-0.55, -0.55, 0.55, 0.55); p.item(0, 0.7, 0.85, { label: 'Build something', text: say(C, 'You mean to make a house. It becomes a dog. The child opposite says it is a good dog.'), r: 1.1 }); p.end(); for (let i = 0; i < 3; i++) { const t = i * 2.1 + 0.4; FN.pouf(ib, x + Math.sin(t) * 0.78, z + Math.cos(t) * 0.78, pick(ib, cs), { r: 0.16, h: 0.3 }); }
  } },
  booktable: { w: 1.6, d: 0.9, f(ib, x, z, a, C, k) {
    const p = ib.at(x, z, a), h = 0.78, rng = ib.rng, mb = ib.mb; top4(ib, 1.6, 0.9, h, C.oak, L.WOOD); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const cx = -0.65 + i * 0.26, cz = -0.28 + j * 0.28, n = rng.int(1, 5), c = rng.pick([...W.EARTH, ...W.BRIGHT]); for (let q = 0; q < n; q++) { ib.m(L.PAINT).hex('#f0e8d4'); mb.softBox(cx - 0.074, h + q * 0.022, cz - 0.104, cx + 0.074, h + q * 0.022 + 0.019, cz + 0.104, 0.002, 15, 1, 1); ib.m(L.PAINT).hex(c); mb.softBox(cx - 0.077, h + q * 0.022 + 0.018, cz - 0.107, cx + 0.077, h + (q + 1) * 0.022, cz + 0.107, 0.001, 63, 1, 1); } ib.m(L.PAINT).hex(rng.pick(['#f4f2ea', '#26282c', ...W.BRIGHT])); const y = h + n * 0.022 + 0.0006; mb.quad(cx - 0.05, y, cz - 0.02, cx + 0.05, y, cz - 0.02, cx + 0.05, y, cz - 0.075, cx - 0.05, y, cz - 0.075); }
    if (k % 2 === 0) for (const e of [-0.4, 0.4]) W.cover(ib, e, h + 0.11, -0.3, 0.15, 0.21, rng, 0.05); p.solid(-0.8, 0, -0.45, 0.8, h + 0.05, 0.45); p.take(-0.8, -0.45, 0.8, 0.45); tableItem(p, C, 0.9, pick(ib, ['The staff\'s favourites, with reasons in tiny handwriting.', 'You open one in the middle and are lost by the second line, in a good way.']), 'Leaf through a book'); p.end();
  } },
  goodstable: { w: 1.6, d: 0.86, f(ib, x, z, a, C, k) { const p = ib.at(x, z, a), h = 0.8; top4(ib, 1.6, 0.86, h, C.tableCol, C.tableL); for (const s of [0, 1]) { ib.m(C.tableL).hex(shade(C.tableCol, 0.94)); if (s) ib.mb.softBox(-0.72, h, -0.38, 0.72, h + 0.12, -0.05, 0.01, 31, 1, 1); W.stock(ib, C.stock === 'home2' ? 'home2' : C.stock, -0.7, 0.7, h + (s ? 0.12 : 0), s ? -0.08 : 0.38, 0.32, { sparse: k % 2 === 0 }); } p.solid(-0.8, 0, -0.43, 0.8, h + 0.1, 0.43); p.take(-0.8, -0.43, 0.8, 0.43); tableItem(p, C, 0.86, pick(ib, ['Everything on this table has a use. You are not sure what it is.', 'You try the bell, the magnifying glass and the bell again.'])); p.end(); } },
  soapisland: { w: 1.7, d: 1.0, f(ib, x, z, a, C) { for (const s of [0, PI]) { const p = ib.at(x, z, a + s), mb = ib.mb, rng = ib.rng, cs = ['#e86aa0', '#6ab8e0', '#f2c84a', '#8ad0a0', '#a080d8', '#f4f0e4', '#e8804a']; ib.m(L.WOOD).hex('#a88050'); mb.softBox(-0.85, 0, 0, 0.85, 0.5, 0.5, 0.012, 63, 1, 1); mb.softBox(-0.85, 0.5, 0, 0.85, 0.72, 0.24, 0.012, 63, 1, 1); for (let t = 0; t < 2; t++) for (let i = 0; i < 5; i++) { const cx = -0.68 + i * 0.34, c = rng.pick(cs), cz = t ? 0.12 : 0.36, y = t ? 0.72 : 0.5; for (let u = 0; u < 6; u++) { ib.m(L.PAINT).hex(shade(c, rng.range(0.9, 1.1))); mb.blob(cx + [-0.09, 0, 0.09, -0.045, 0.045, 0][u], y + [0.04, 0.04, 0.04, 0.105, 0.105, 0.165][u], cz, 0.045, 0.043, 0.045, 7, 4, 0.03, u); } } if (!s) { p.solid(-0.85, 0, -0.5, 0.85, 0.75, 0.5); p.take(-0.85, -0.5, 0.85, 0.5); tableItem(p, C, 1.0, 'Bath bombs in pyramids like fruit. One has glitter in it. All of them, soon, have glitter in them.', 'Pick one up'); } p.end(); } } },
  sink: { w: 1.6, d: 0.8, f(ib, x, z, a, C) {
    const p = ib.at(x, z, a), mb = ib.mb; ib.m(L.I_CONCRETE).hex('#c8baa4'); mb.softBox(-0.8, 0.62, -0.4, 0.8, 0.86, 0.4, 0.03, 63, 1, 1); mb.softBox(-0.55, 0, -0.25, 0.55, 0.62, 0.25, 0.03, 15, 1, 1); ib.m(L.I_CONCRETE).hex('#8a7e6c'); for (const s of [-1, 1]) mb.quad(s * 0.36 - 0.28, 0.862, 0.22, s * 0.36 + 0.28, 0.862, 0.22, s * 0.36 + 0.28, 0.862, -0.16, s * 0.36 - 0.28, 0.862, -0.16); ib.m(L.METAL, 0, F_GLASS).hex('#b88a4a'); for (const s of [-1, 1]) { mb.tube([[s * 0.36, 0.86, -0.28], [s * 0.36, 1.08, -0.28], [s * 0.36, 1.13, -0.22], [s * 0.36, 1.13, -0.1], [s * 0.36, 1.08, -0.05]], 0.011, 8); mb.rod(s * 0.36 + 0.1, 0.86, -0.28, s * 0.36 + 0.1, 0.92, -0.28, 0.018, 0.022, 9); } for (let i = 0; i < 4; i++) W.bottle(ib, -0.09 + i * 0.06, 0.86, -0.3 + (i % 2) * 0.05, 0.026, 0.17, '#4a2a16', { label: '#efe6d2', cap: '#1a1614' });
    p.solid(-0.8, 0, -0.4, 0.8, 0.88, 0.4); p.take(-0.8, -0.4, 0.8, 0.4); p.item(0, 1.0, 0.8, { label: 'Wash your hands', text: say(C, 'Warm water, a scrub with real grit in it, a linen towel. You smell expensive for the rest of the day.'), r: 1.1 }); p.end();
  } },
  cosmisland: { w: 1.6, d: 1.1, f(ib, x, z, a, C, k) {
    const p = ib.at(x, z, a), mb = ib.mb, acc = C.look.accent || '#c83a5a'; ib.m(L.WHITE_GLOSS).hex('#ffffff'); mb.lathe(0, 0, 0, [[0.62, 0], [0.62, 0.06], [0.7, 0.1], [0.72, 0.78], [0.7, 0.82], [0.001, 0.82]], 30, { caps: 0, sx: 1.1, sz: 0.76 }); ib.m(L.PAINT).hex(acc); mb.lathe(0, 0, 0, [[0.725, 0.68], [0.725, 0.72]], 30, { caps: 0, sx: 1.1, sz: 0.76 }); ib.m(L.WHITE_GLOSS).hex('#ffffff'); mb.lathe(0, 0.82, 0, [[0.3, 0], [0.31, 0.16], [0.001, 0.17]], 22, { caps: 0, sx: 1.4, sz: 0.7 }); p.end();
    for (const s of [0, PI]) { const q = ib.at(x, z, a + s); W.stock(ib, C.stock === 'tea' ? 'tea' : 'cosm', -0.52, 0.52, 0.82, 0.4, 0.3, { sparse: true }); W.stock(ib, C.stock === 'tea' ? 'tea' : 'cosm', -0.3, 0.3, 0.985, 0.14, 0.3); q.end(); } const q = ib.at(x, z, a); for (const s of [-1, 1]) { ib.m(L.METAL, 0, F_GLASS).hex(C.gold); mb.rod(s * 0.55, 0.82, 0, s * 0.55, 1.0, 0, 0.007, 0.007, 6); mb.torus(s * 0.55, 1.1, 0, 0.1, 0.008, 18, 5, { up: true }); ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#b4c0c4'); plate(mb, disc2(s * 0.55, 1.1, 0.096, 18), -0.002, 0.002); }
    q.solid(-0.76, 0, -0.42, 0.76, 0.9, 0.42); q.take(-0.8, -0.55, 0.8, 0.55); tableItem(q, C, 1.1, 'You spray a little on a paper strip and wave it like you know how. Pear, rain, a clean shirt.', C.stock === 'tea' ? 'Smell the tea' : 'Try a tester'); q.end();
  } },
  glassestable: { w: 1.6, d: 0.7, f(ib, x, z, a, C) { const p = ib.at(x, z, a), h = 0.84; top4(ib, 1.6, 0.7, h, '#ffffff', L.PAINT, 0.05); p.end(); for (const s of [0, PI]) { const q = ib.at(x, z, a + s); ib.m(L.PAINT).hex('#f0eee8'); ib.mb.softBox(-0.74, h, 0.0, 0.74, h + 0.07, 0.12, 0.012, 63, 1, 1); for (let i = 0; i < 7; i++) { W.specs(ib, -0.66 + i * 0.22, h + 0.03, 0.29, pick(ib, ['#1c1c1e', '#5a3420', '#c8a050', '#c8c8cc', '#8a2a2a']), i); W.specs(ib, -0.66 + i * 0.22, h + 0.1, 0.11, pick(ib, ['#1c1c1e', '#d8c8b0', '#2a4a7a', '#c8c8cc']), i + 1, i % 3 ? null : '#3a3a40'); } if (!s) { q.solid(-0.8, 0, -0.35, 0.8, h, 0.35); q.take(-0.8, -0.35, 0.8, 0.35); tableItem(q, C, 0.7, 'Ready in thirty minutes, says the card. You did not know you needed them until everything had edges.', 'Try on glasses'); } q.end(); } } },
  kimonostand: { w: 1.7, d: 0.7, f(ib, x, z, a, C) {
    const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, c = rng.pick(['#8a2a3a', '#2a3a6a', '#d8a0a8', '#4a6a5a', '#e8dcc4']), c2 = rng.pick(['#e8c86a', '#f4f0e4', '#d86a5a']); ib.m(L.WOOD).hex('#1c1412'); for (const s of [-1, 1]) { mb.rod(s * 0.8, 0, 0, s * 0.8, 1.62, 0, 0.018, 0.018, 8); mb.softBox(s * 0.8 - 0.03, 0, -0.25, s * 0.8 + 0.03, 0.05, 0.25, 0.012, 63, 1, 1); } mb.rod(-0.86, 1.56, 0, 0.86, 1.56, 0, 0.016, 0.016, 8);
    // the kimono spread on its bar: body, sleeves, collar, a pattern rising from the hem
    ib.m(FAB).hex(c); plate(mb, [[-0.34, 0.14], [0.34, 0.14], [0.3, 1.56], [-0.3, 1.56]], -0.03, 0.035); for (const s of [-1, 1]) { const P2 = [[s * 0.3, 0.82], [s * 0.7, 0.82], [s * 0.7, 1.56], [s * 0.3, 1.56]]; plate(mb, s > 0 ? P2 : P2.reverse(), -0.025, 0.03); } ib.m(FAB).hex(c2); for (const s of [-1, 1]) { const P2 = [[0, 1.0], [s * 0.05, 1.0], [s * 0.1, 1.56], [s * 0.04, 1.56]]; plate(mb, s > 0 ? P2 : P2.reverse(), 0.035, 0.042); } plate(mb, [[-0.33, 0.9], [0.33, 0.9], [0.32, 1.1], [-0.32, 1.1]], 0.035, 0.05); for (let i = 0; i < 11; i++) { const y = 0.24 + rng.range(0, 0.55), r = 0.05 * (1.2 - y); ib.m(FAB).hex(i % 3 ? c2 : '#f4f0e4'); plate(mb, disc2(rng.range(-0.26, 0.26), y, Math.max(0.02, r), 8), 0, 0.036 + i * 0.0004); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { ib.m(FAB).hex(i % 2 ? c2 : '#f4f0e4'); plate(mb, disc2(s * rng.range(0.38, 0.62), 0.88 + i * 0.07, 0.034 - i * 0.004, 8), 0, 0.031 + i * 0.0004); }
    // its back
    ib.m(FAB).hex(c); mb.quad(0.34, 0.14, -0.03, -0.34, 0.14, -0.03, -0.3, 1.56, -0.03, 0.3, 1.56, -0.03); for (const s of [-1, 1]) mb.quad(s > 0 ? 0.7 : -0.3, 0.82, -0.025, s > 0 ? 0.3 : -0.7, 0.82, -0.025, s > 0 ? 0.3 : -0.7, 1.56, -0.025, s > 0 ? 0.7 : -0.3, 1.56, -0.025); ib.m(FAB).hex(c2); mb.softBox(-0.33, 0.9, -0.05, 0.33, 1.1, -0.03, 0.006, 63, 1, 1); mb.softBox(-0.14, 0.82, -0.09, 0.14, 1.14, -0.05, 0.02, 63, 1, 1); for (let i = 0; i < 5; i++) mb.quad(-0.2 + i * 0.1 + 0.03, 0.2 + (i % 2) * 0.1, -0.0315, -0.2 + i * 0.1 - 0.03, 0.2 + (i % 2) * 0.1, -0.0315, -0.2 + i * 0.1 - 0.03, 0.26 + (i % 2) * 0.1, -0.0315, -0.2 + i * 0.1 + 0.03, 0.26 + (i % 2) * 0.1, -0.0315);
    p.solid(-0.86, 0, -0.1, 0.86, 1.6, 0.1); p.take(-0.86, -0.27, 0.86, 0.27); p.item(0, 1.2, 0.7, { label: 'Look at the kimono', text: say(C, 'Cranes in gold thread along the hem. It took somebody most of a winter.'), r: 1.1 }); p.end();
  } },
  sweetcase: { w: 1.7, d: 0.6, f(ib, x, z, a, C) { chilled(ib, x, z, a, C, 1.7, '#8a6240', L.WOOD, (gx, y, gz, i) => { const cs = ['#f2b8c0', '#c8dca0', '#f4ecd8', '#8a4a2a', '#e8c86a', '#d8a0c0', '#a8c0a0'], c = cs[i % cs.length]; ib.m(L.PAINT).hex('#1a1210'); ib.mb.softBox(gx - 0.1, y, gz - 0.1, gx + 0.1, y + 0.012, gz + 0.1, 0.004, 63, 1, 1); for (const [u, v] of [[-0.05, -0.05], [0.05, -0.05], [-0.05, 0.05], [0.05, 0.05]]) { ib.m(L.PAINT).hex(c); if (i % 3 === 1) ib.mb.pad(gx + u - 0.03, y + 0.012, gz + v - 0.022, gx + u + 0.03, y + 0.045, gz + v + 0.022, 0.01, { k: 1 }); else { ib.mb.blob(gx + u, y + 0.03, gz + v, 0.032, 0.024, 0.032, 8, 5, i % 3 === 2 ? 0.1 : 0, i); ib.m(L.PAINT).hex('#f4e0a0'); ib.mb.blob(gx + u, y + 0.053, gz + v, 0.008, 0.005, 0.008, 5, 3, 0, 1); } } }, 'Look at the sweets', 'Sweets shaped like the month: maple leaves, a persimmon, one with a gold fleck for luck.'); } },
  meatcase: { w: 1.8, d: 0.7, f(ib, x, z, a, C) { chilled(ib, x, z, a, C, 1.8, '#e8e8e6', L.PAINT, (gx, y, gz, i) => { ib.m(L.METAL).hex('#d4d8da'); ib.mb.softBox(gx - 0.11, y, gz - 0.13, gx + 0.11, y + 0.015, gz + 0.13, 0.005, 63, 1, 1); if (i % 4 === 3) { ib.m(L.PAINT).hex('#c88a3a'); for (const [u, v] of [[-0.05, -0.06], [0.05, -0.06], [-0.05, 0.05], [0.05, 0.05]]) ib.mb.blob(gx + u, y + 0.035, gz + v, 0.045, 0.022, 0.034, 8, 5, 0.06, i); } else for (let u = 0; u < 5; u++) { ib.m(L.PAINT).hex(['#b82a34', '#d86a6a', '#c84048'][i % 3]); ib.mb.pad(gx - 0.09, y + 0.013 + u * 0.004, gz - 0.11 + u * 0.044, gx + 0.09, y + 0.034 + u * 0.004, gz - 0.05 + u * 0.044, 0.01, { k: 1 }); ib.m(L.PAINT).hex('#f4dcd4'); ib.mb.quad(gx - 0.06, y + 0.0348 + u * 0.004, gz - 0.07 + u * 0.044, gx + 0.05, y + 0.0348 + u * 0.004, gz - 0.066 + u * 0.044, gx + 0.05, y + 0.0348 + u * 0.004, gz - 0.074 + u * 0.044, gx - 0.06, y + 0.0348 + u * 0.004, gz - 0.078 + u * 0.044); } }, 'Look in the case', 'Marbled beef cut paper thin, and croquettes for 90 yen that people cross the ward for.'); } },
  icetable: { w: 1.8, d: 0.95, f(ib, x, z, a, C) {
    const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng; ib.m(L.METAL).hex('#b8bec2'); mb.softBox(-0.9, 0.55, -0.47, 0.9, 0.8, 0.47, 0.02, 63, 1, 1); for (const s of [-1, 1]) for (const e of [-1, 1]) mb.rod(s * 0.8, 0.55, e * 0.38, s * 0.8, 0, e * 0.38, 0.022, 0.022, 6); ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#eaf4f8'); for (let i = 0; i < 26; i++) mb.blob(rng.range(-0.8, 0.8), 0.795, rng.range(-0.38, 0.38), rng.range(0.07, 0.13), 0.035, rng.range(0.06, 0.1), 6, 4, 0.35, i + 1);
    for (let i = 0; i < 9; i++) { const cx = -0.74 + (i % 5) * 0.37 + (i > 4 ? 0.18 : 0), cz = i > 4 ? 0.2 : -0.18, k = i % 4, len = [0.15, 0.11, 0.13, 0.09][k], c = ['#8a9aa8', '#d8685a', '#5a6a7a', '#e8b0a0'][k]; ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(c); const t = 0.35, X = (u, v) => [cx + u * Math.cos(t) + v * Math.sin(t), cz - u * Math.sin(t) + v * Math.cos(t)]; const pts = [-1, -0.7, -0.2, 0.4, 0.8, 1].map((u) => { const [a1, b1] = X(0, u * len * 1.25); return [a1, 0.845, b1]; }); mb.tube(pts, (q) => 0.006 + 0.036 * Math.sin(Math.min(1, q * 1.12) * PI * 0.92), 8); const [tx, tz] = X(0, len * 1.3); ib.m(L.PAINT).hex(shade(c, 0.8)); mb.lathe(tx, 0.838, tz, [[0.03, 0], [0.034, 0.012]], 7, { sx: 1.2, sz: 0.6 }); if (k === 1) { ib.m(L.PAINT).hex('#2a5a2a'); mb.lathe(cx, 0.822, cz, [[0.15, 0], [0.15, 0.004]], 8, { sz: 0.6 }); } }
    ib.m(L.PAINT).hex('#fff8e0'); for (const e of [-0.6, 0, 0.6]) { plate(mb, rr(e - 0.08, 0.72, e + 0.08, 0.84, 0.006, 1), 0.47, 0.476); text(ib, pick(ib, ['Mackerel ¥380', 'Sea bream ¥980', 'Squid ¥290', 'Sardines ¥250', 'Tuna ¥1,200']), e, 0.765, 0.478, { col: '#1a3a8a', face: 'hand', size: 0.045, maxW: 0.15 }); ib.m(L.PAINT).hex('#fff8e0'); } p.solid(-0.9, 0, -0.47, 0.9, 0.85, 0.47); p.take(-0.9, -0.47, 0.9, 0.47); p.item(0, 0.95, 0.85, { label: 'Look at the fish', text: say(C, 'Clear eyes, red gills, caught this morning off Hayama. The fishmonger shouts the price at nobody in particular.'), r: 1.2 }); p.end();
  } },
  vegtable: { w: 1.7, d: 1.0, f(ib, x, z, a, C) { for (const s of [0, PI]) produce(ib, x, z, a + s, 1.7, 0.5, 2, C); } },
  crates: { w: 1.5, d: 0.8, f(ib, x, z, a, C, k) {
    const p = ib.at(x, z, a), mb = ib.mb; if (k % 2) { for (const [cx, y] of [[-0.42, 0], [0.42, 0], [0, 0.56]]) { ib.m(L.I_SLATS).hex('#e8dcc0'); mb.lathe(cx, y, 0, [[0.3, 0], [0.34, 0.12], [0.35, 0.28], [0.34, 0.44], [0.3, 0.56]], 16); ib.m(L.PAINT).hex('#f4f0e4'); plate(mb, disc2(cx, y + 0.28, 0.17, 16), 0, 0.352); ib.m(L.PAINT).hex(k % 4 === 1 ? '#c82a20' : '#1c1c1e'); if (y) plate(mb, disc2(cx, y + 0.28, 0.12, 14), 0, 0.354); else plate(mb, rr(cx - 0.09, y + 0.2, cx + 0.09, y + 0.36, 0.02, 2), 0, 0.354); ib.m(L.WOOD).hex('#a88a5a'); for (const e of [0.1, 0.46]) mb.torus(cx, y + e, 0, 0.345, 0.012, 18, 5); } p.solid(-0.76, 0, -0.35, 0.76, 1.1, 0.35); p.take(-0.78, -0.38, 0.78, 0.38); }
    else { for (const [cx, y] of [[-0.38, 0], [0.38, 0], [-0.38, 0.34]]) { ib.m(L.PAINT).hex(['#e8b81a', '#c83020', '#2a5a9a'][(k + (y ? 1 : 0)) % 3]); mb.softBox(cx - 0.33, y, -0.26, cx + 0.33, y + 0.32, 0.26, 0.02, 15, 1, 1); for (let i = 0; i < 6; i++) { ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#4a2c14'); if (cx > 0 || y) W.bottle(ib, cx - 0.24 + (i % 3) * 0.24, y + 0.12, -0.12 + (i > 2 ? 0.24 : 0), 0.045, 0.36, i % 2 ? '#3a5a34' : '#4a2c14', { label: '#f0e8d4', cap: '#c8a050' }); } } p.solid(-0.72, 0, -0.27, 0.72, 0.7, 0.27); p.take(-0.74, -0.3, 0.74, 0.3); }
    p.item(0, 0.95, 0.7, { label: k % 2 ? 'Look at the barrels' : 'Look in the crates', text: say(C, 'A tasting cup hangs from a nail. "One each," says the sign, "we can count."'), r: 1.1 }); p.end();
  } },
  candytable: { w: 1.6, d: 0.9, f(ib, x, z, a, C) { for (const s of [0, PI]) { const p = ib.at(x, z, a + s), mb = ib.mb; ib.m(L.WOOD).hex('#a87c4c'); mb.softBox(-0.8, 0, 0, 0.8, 0.46, 0.45, 0.012, 63, 1, 1); mb.softBox(-0.8, 0.46, 0, 0.8, 0.62, 0.22, 0.01, 63, 1, 1); W.stock(ib, 'dagashi', -0.76, 0.76, 0.46, 0.42, 0.3); W.stock(ib, 'dagashi', -0.76, 0.76, 0.62, 0.2, 0.3); if (!s) { p.solid(-0.8, 0, -0.45, 0.8, 0.75, 0.45); p.take(-0.8, -0.45, 0.8, 0.45); tableItem(p, C, 0.9, 'Ten yen, twenty yen, thirty for the one with a prize ticket. You feel rich.', 'Pick some sweets'); } p.end(); } } },
  pottable: { w: 1.6, d: 0.86, f(ib, x, z, a, C, k) { const p = ib.at(x, z, a), h = 0.76; top4(ib, 1.6, 0.86, h, C.oak, L.WOOD); W.stock(ib, 'pot', -0.74, 0.74, h, 0.38, 0.4); W.stock(ib, 'pot', -0.74, 0.74, h, 0.02, 0.4, { sparse: true }); p.solid(-0.8, 0, -0.43, 0.8, h + 0.08, 0.43); p.take(-0.8, -0.43, 0.8, 0.43); tableItem(p, C, 0.86, 'Plates in fives, never fours. A chipped one at half price, which is somehow the nicest.'); p.end(); } },
};
// what lies in a glass counter
function caseGood(ib, C, x, y, z, i) {
  const rng = ib.rng, m = C.mode;
  if (m === 'watches') W.watch(ib, x, y, z, rng); else if (m === 'silver') { if (i % 3 === 0) { ib.m(L.METAL, 0, F_GLASS).hex('#b8b8bc'); ib.mb.torus(x, y + 0.008, z, 0.05, 0.007, 14, 5); } else W.jewel(ib, x, y, z, rng, '#b8b8bc', C.velvet); }
  else if (m === 'cameras' || m === 'electronics') W.camera(ib, x, y, z, rng); else if (m === 'knives') { ib.m(L.METAL, 0, F_GLASS).hex('#d4d8dc'); W.knife(ib, x - 0.06, y + 0.004, z - 0.002, 0.16, rng); } else if (m === 'figures' || m === 'games' || m === 'toys') W.figure(ib, x, y, z, 0.15 + (i % 3) * 0.02, rng);
  else if (m === 'bags' && i % 3 === 0) W.bag(ib, x, y, z, pick(ib, C.leather), 'flap', { s: 0.62, metal: C.gold }); else if (C.hero === 'pot' || C.stock === 'incense') W.vase(ib, x, y, z, 0.14, pick(ib, W.EARTH), i); else if (C.stock === 'paper') { ib.m(L.PAINT, 0, F_GLASS).hex(pick(ib, ['#1c1c1e', '#8a1a22', '#1c3a6a', '#c8a050'])); ib.mb.rod(x - 0.06, y + 0.012, z, x + 0.06, y + 0.012, z, 0.007, 0.006, 8); } else if (m === 'sweets') { ib.m(L.PAINT).hex(pick(ib, ['#f2b8c0', '#c8dca0', '#f4ecd8'])); ib.mb.blob(x, y + 0.02, z, 0.03, 0.022, 0.03, 8, 5, 0, 1); }
  else W.jewel(ib, x, y, z, rng, C.gold, C.velvet);
}
// a chilled glass counter: goods(x, y, z, i) on two levels
function chilled(ib, x, z, a, C, w, col, ly, goods, label, txt) {
  const p = ib.at(x, z, a), mb = ib.mb; ib.m(ly).hex(col); mb.softBox(-w / 2, 0.04, -0.3, w / 2, 0.62, 0.3, 0.014, 63, 1, 1); ib.m(L.METAL).hex('#c8c8c4'); mb.softBox(-w / 2, 0.62, -0.3, w / 2, 0.65, 0.3, 0.006, 63, 1, 1); mb.softBox(-w / 2, 1.12, -0.3, w / 2, 1.15, 0.16, 0.008, 63, 1, 1); for (const s of [-1, 1]) mb.softBox(s * (w / 2) - (s > 0 ? 0.02 : 0), 0.65, -0.3, s * (w / 2) + (s > 0 ? 0 : 0.02), 1.13, -0.27, 0.005, 63, 1, 1); ib.m(L.WHITE, 1.8, F_ALWAYS).hex('#fff4e8'); mb.box(-w / 2 + 0.03, 1.108, -0.05, w / 2 - 0.03, 1.118, 0.0, { sides: 0, top: false, bottom: true });
  const n = Math.floor((w - 0.1) / 0.24); for (let i = 0; i < n; i++) { goods(-w / 2 + 0.05 + (i + 0.5) * (w - 0.1) / n, 0.652, 0.1, i); goods(-w / 2 + 0.05 + (i + 0.5) * (w - 0.1) / n, 0.88, -0.12, i + 3); } ib.gl.mat(0).hex('#dcecf0').alpha(0.22); ib.gl.softBox(-w / 2 + 0.02, 0.872, -0.26, w / 2 - 0.02, 0.88, 0.04, 0.002, 63, 1, 1);
  ib.gl.mat(0).hex('#e4eef2').alpha(0.13); ib.gl.quad(-w / 2, 0.65, 0.3, w / 2, 0.65, 0.3, w / 2, 1.13, 0.16, -w / 2, 1.13, 0.16); p.solid(-w / 2, 0, -0.3, w / 2, 1.15, 0.3); p.take(-w / 2, -0.32, w / 2, 0.32); p.emitter('fridge', 0, 0.4, 0); p.item(0, 1.0, 0.7, { label, text: say(C, txt), r: 1.2 }); p.end();
}
function gondola(ib, x, z, a, C, w, h, kind, o) {
  const oak = o.oak; for (const s of [0, PI]) W.shelves(ib, x, z, a + s, w, h, 0.42, { col: oak ? C.oak : '#f2f0ec', layer: oak ? L.WOOD : L.PAINT, rows: Math.max(3, Math.round(h / 0.36)), base: 0.1, kind, pal: kind === 'fold' ? C.pal : undefined, rail: oak ? undefined : o.rail, sparse: oak, text: s ? false : say(C, pick(ib, ['You go down the aisle for one thing and come back with four.', 'A hand-drawn card says the staff buy this one themselves.'])), label: 'Look at the shelves' }).end();
  if (o.pops) for (const s of [0, PI]) pops(ib, x, z, a + s, w, 0.43, h, 3);
}
// what is set out on a wooden table
function onTable(ib, C, w, d, h, k) {
  const rng = ib.rng, m = C.mode;
  if (C.wearShop) { FN.foldStacks(ib, w * 0.62, d - 0.12, h, C.pal, { min: 2, max: 5, sw: 0.32 }); hero(ib, C, w * 0.4, h, 0, 1); }
  else if (m === 'knives') { for (let i = 0; i < 6; i++) W.knife(ib, -w / 2 + 0.22 + (i % 3) * 0.52, h + 0.002, i > 2 ? 0.2 : -0.16, rng.range(0.18, 0.26), rng); W.stock(ib, 'kitchen', -w / 2 + 0.05, w / 2 - 0.05, h, -0.22, 0.3, { sparse: true }); }
  else if (m === 'kimono') { const cs = ['#2a3a6a', '#8a2a3a', '#c8a86a', '#5a7a5a', '#e8dcc4', '#7a4a7a']; for (let i = 0; i < 7; i++) { ib.m(FAB).hex(cs[(i + k) % 6]); ib.mb.rod(-w / 2 + 0.2 + i * 0.21, h + 0.045, -0.3, -w / 2 + 0.2 + i * 0.21, h + 0.045, 0.06, 0.045, 0.045, 9); if (i % 2 === 0) ib.mb.softBox(-w / 2 + 0.12 + i * 0.21, h, 0.04, -w / 2 + 0.28 + i * 0.21, h + 0.006, 0.36, 0.002, 63, 1, 1); } }
  else { W.stock(ib, C.stock, -w / 2 + 0.06, w / 2 - 0.06, h, d / 2 - 0.05, 0.36, { sparse: k % 2 === 0 }); W.stock(ib, C.stock, -w / 2 + 0.06, w / 2 - 0.06, h, -d / 2 + 0.3, 0.36, { sparse: true }); }
}

// ================================================================ what people remember
// Each feature: f(ib, C). They run after the till is placed; those with a footprint claim it.
export const mid = (ib) => { const { r, W: w, D } = geo(ib); return { r, w, D, cx: (r.x0 + r.x1) / 2, cz: (r.z0 + r.z1) / 2 }; };
// where a wall is still free for a unit of width w (0: nowhere): prefers the walls given
// (d under 0.25: it hangs, from o.low up, where nothing standing reaches that high; deeper things
// stand there and keep the floor they take, o.take deep)
export function onWall(ib, ws, w, d, fn, o = {}) {
  const r = ib.r, hang = d < 0.25, low = o.low ?? 1.55, ok = (q) => !hang || !ib.tallAt(q[0], q[1], q[2], q[3], low, low + 0.6);
  for (const s of ws) {
    const [t0, t1] = s === 'b' ? [r.x0 + 0.1, r.x1 - 0.1] : [r.z0 + (o.back ?? 0.2), r.z1 - (o.front ?? 1.3)];
    for (let t = t0 + w / 2; t <= t1 - w / 2 + 1e-6; t += 0.25) if (freeR(ib, wallRect(ib, s, t, w, d)) && !overWindow(ib, s, t - w / 2, t + w / 2) && ok(wallRect(ib, s, t, w, 0.22))) { fn(...wallAt(ib, s, t), s); if (!hang) ib.take(...wallRect(ib, s, t, w, o.take ?? d)); return true; }
  }
  return false;
}
export function chandelier(ib, x, z, C, s = 1) {
  (ib.hung || (ib.hung = [])).push([x, z, 0.44 * s]);
  const r = ib.r, H = r.y1 - r.y0, y = Math.max(2.05, H - 0.85 * s), p = ib.at(x, z, 0), mb = ib.mb, iron = C.dark || C.mode === 'goth', fr = iron ? '#26231f' : C.gold, R0 = 0.42 * s;
  ib.m(L.METAL, 0, F_GLASS).hex(fr); mb.lathe(0, H - 0.04, 0, [[0.03, 0], [0.08, 0.02], [0.08, 0.04]], 14, { caps: 0 }); mb.rod(0, y + 0.1, 0, 0, H - 0.03, 0, 0.008, 0.008, 6, false); mb.lathe(0, y, 0, [[0.001, -0.08], [0.03, -0.05], [0.05, 0], [0.025, 0.06], [0.04, 0.14], [0.014, 0.22]], 12, { caps: 0 });
  mb.torus(0, y + 0.02, 0, R0, 0.012, 26, 6); mb.torus(0, y + 0.2, 0, R0 * 0.55, 0.009, 20, 5); const n = 8, t = ib.tb('lamps');
  for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, c = Math.cos(a), q = Math.sin(a); ib.m(L.METAL, 0, F_GLASS).hex(fr); mb.tube([[c * 0.03, y + 0.02, q * 0.03], [c * R0 * 0.55, y - 0.05, q * R0 * 0.55], [c * R0, y + 0.02, q * R0], [c * R0, y + 0.06, q * R0]], 0.007, 5); mb.lathe(c * R0, y + 0.05, q * R0, [[0.008, 0], [0.028, 0.012], [0.03, 0.018]], 9); ib.m(L.PAINT).hex('#f4ecdc'); mb.rod(c * R0, y + 0.065, q * R0, c * R0, y + 0.135, q * R0, 0.009, 0.009, 6); t.mat(L.WHITE, 2.6, F_ALWAYS, 0).hex('#ffe4b4').blob(c * R0, y + 0.165, q * R0, 0.014, 0.032, 0.014, 7, 5, 0, 1); if (!iron) { ib.m(L.WHITE_GLOSS, 0.5, F_GLASS | F_ALWAYS).hex('#f0f4f8'); for (let k = 0; k < 3; k++) mb.blob(c * R0, y - 0.03 - k * 0.045, q * R0, 0.012 - k * 0.001, 0.018, 0.012 - k * 0.001, 6, 4, 0, 1); const e = a + PI / n; for (let k = 1; k < 4; k++) mb.blob(Math.cos(e) * R0 * (0.55 + 0.45 * k / 4), y + 0.2 - 0.18 * k / 4 - 0.06 * Math.sin(k / 4 * PI), Math.sin(e) * R0 * (0.55 + 0.45 * k / 4), 0.01, 0.013, 0.01, 5, 4, 0, 1); } }
  p.light(0, y - 0.15, 0, iron ? '#ffc890' : '#ffe8c4', 1.3, 6); p.end();
}
const frames = (ib, C, col, th) => { for (const s of ['b', 'l', 'r']) { const r = ib.r, [t0, t1] = s === 'b' ? [r.x0, r.x1] : [r.z0, r.z1], n = Math.max(1, Math.round((t1 - t0) / 1.5)), w = (t1 - t0) / n, top = C.H - 0.25; for (let i = 0; i < n; i++) { const [x, z, a] = wallAt(ib, s, t0 + (i + 0.5) * w); ib.at(x, z, a); ib.m(L.PAINT).hex(col); const hw = w / 2 - 0.12; for (const [x0, y0, x1, y1] of [[-hw, 0.25, hw, 0.25 + th], [-hw, top - th, hw, top], [-hw, 0.25, -hw + th, top], [hw - th, 0.25, hw, top]]) ib.mb.softBox(x0, y0, 0, x1, y1, 0.018, 0.005, 31, 1, 1); ib.home(); } } };
export const FEAT = {
  track(ib) { track(ib); },
  lightbox(ib, C) { onWall(ib, ['b', C.far, C.near], 1.3, 0.12, (x, z, a) => { const p = ib.at(x, z, a), top = Math.min(2.4, C.H - 0.35), acc = C.look.accent || '#e8d8c8'; ib.m(L.METAL, 0, F_GLASS).hex(C.metal); ib.mb.softBox(-0.6, 0.35, 0, 0.6, top, 0.06, 0.015, 63, 1, 1); glowQ(ib, C.dark ? '#e8dcc8' : '#fdf4ea', 0.95, -0.57, 0.38, 0.57, top - 0.03, 0.061); const cy = 0.38 + (top - 0.4) * 0.6; ib.m(L.WHITE, 0.95, F_ALWAYS).hex(shade(acc, 1.1)); plate(ib.mb, disc2(0.05, cy, 0.42, 26), 0, 0.063); if (C.wear2) { ib.m(L.WHITE, 0.5, F_ALWAYS).hex('#2a2a2e'); plate(ib.mb, [[-0.36, 0.38], [0.3, 0.38], [0.2, cy - 0.16], [0.14, cy + 0.06], [-0.2, cy + 0.06], [-0.28, cy - 0.16]], 0, 0.065); plate(ib.mb, disc2(-0.03, cy + 0.22, 0.12, 18), 0, 0.066); } else { ib.m(L.WHITE, 0.7, F_ALWAYS).hex('#ffffff'); plate(ib.mb, rr(-0.16, 0.6, 0.12, cy + 0.12, 0.08, 4), 0, 0.065); } p.take(-0.62, 0, 0.62, 0.12); p.light(0, 1.4, 0.5, '#fff4e8', 0.5, 3, { grp: 'deco' }); p.end(); }); },
  screen(ib, C) { if (!C.hasScreen) onWall(ib, [C.far, 'b', C.near], 1.8, 0.14, (x, z, a) => ledWall(ib, x, z, a, C, 1.7)); },
  videowall(ib, C) { onWall(ib, ['b', C.far], 2.6, 0.14, (x, z, a) => ledWall(ib, x, z, a, C, 2.5)) || FEAT.screen(ib, C); },
  panels(ib, C) { const { r, w } = mid(ib), n = Math.max(2, Math.round(w / 2.2)); for (let i = 0; i < n; i++) { const x = r.x0 + w * (i + 0.5) / n; ib.at(x, 0, 0, r.y1); ib.m(L.PAINT).hex('#ffffff'); ib.mb.softBox(-0.09, -0.05, r.z0 + 0.3, 0.09, 0, r.z1 - 0.3, 0.012, 63, 1, 1); ib.tb('lamps').mat(L.WHITE, 2, F_ALWAYS, 0).hex(C.light).box(-0.06, -0.054, r.z0 + 0.34, 0.06, -0.05, r.z1 - 0.34, { sides: 0, top: false, bottom: true }); ib.home(); } },
  lightline(ib, C) { const { r } = mid(ib); ib.at(0, 0, 0, r.y1); const t = ib.tb('lamps'); t.mat(L.WHITE, 2, F_ALWAYS, 0).hex(C.light); const e = 0.14, y = -0.02; for (const [x0, z0, x1, z1] of [[r.x0 + e, r.z0 + e, r.x1 - e, r.z0 + e + 0.04], [r.x0 + e, r.z0 + e, r.x0 + e + 0.04, r.z1 - e], [r.x1 - e - 0.04, r.z0 + e, r.x1 - e, r.z1 - e]]) t.box(x0, y - 0.012, z0, x1, y, z1, { sides: 15, top: false, bottom: true }); ib.home(); },
  beams(ib, C) { const { r, w, D } = mid(ib), n = Math.max(2, Math.round(D / 1.7)); for (let i = 0; i < n; i++) { ib.at((r.x0 + r.x1) / 2, r.z0 + D * (i + 0.5) / n, 0, r.y1); ib.m(L.WOOD).hex(C.oak); ib.mb.softBox(-w / 2, -0.17, -0.07, w / 2, 0, 0.07, 0.012, 63, 1, 1); ib.home(); } },
  bike(ib) { onWall(ib, ['l', 'r'], 0.6, 1.75, (x, z, a) => Q.bikeRow(ib, x, z, a, 0.5)); },
  neon(ib, C) { const word = pick(ib, ['TOKYO', 'OPEN LATE', 'hello', 'NEW IN', 'BE NICE', 'good things']), col = pick(ib, ['#ff4a8a', '#4ae0ff', '#ffd04a', '#a06aff', '#ff6a3a', '#7affb0']); onWall(ib, [C.near, C.far, 'b'], 1.5, 0.0, (x, z, a) => { const p = ib.at(x, z, a), y = Math.min(C.H - 0.45, 2.55), f = pick(ib, ['script', 'round', 'hand']); if (y < 2.3) { p.end(); return; } ib.sb.mat(0, 0.8, F_ALWAYS, 0).hex(col); text(ib, word, 0, y - 0.1, 0.03, { glow: 0.7, col, face: f, size: 0.3, maxW: 1.35 }); text(ib, word, 0, y - 0.1, 0.05, { glow: 3.2, col, face: f, size: 0.3, maxW: 1.35 }); p.light(0, y, 0.4, col, 0.7, 3.4, { grp: 'deco' }); p.end(); }, { front: 1.0 }); },
  bulbs(ib, C) { const { r, w, D } = mid(ib), n = Math.max(4, Math.min(12, Math.round(w * D / 5))); for (let i = 0; i < n; i++) FN.pendant(ib, r.x0 + w * (0.14 + 0.72 * ((i * 0.618) % 1)), r.z0 + D * (0.12 + 0.76 * (i + 0.5) / n), Math.min(C.H - 0.35, 2.15 + 0.35 * ((i * 0.37) % 1)), { shade: 'bulb', glow: '#ffd9a0', light: i % Math.ceil(n / 3) === 0 ? '#ffc890' : false, i: 0.9, range: 4.5 }); },
  bubbles(ib, C) { const { r, w, D } = mid(ib), n = Math.min(22, Math.round(w * D / 2.5)); ib.at(0, 0, 0); for (let i = 0; i < n; i++) { const x = r.x0 + w * (0.12 + 0.76 * ((i * 0.618) % 1)), z = r.z0 + D * (0.1 + 0.8 * ((i * 0.38 + 0.1) % 1)), R0 = 0.07 + 0.09 * ((i * 0.77) % 1), y = Math.min(C.H - 0.2 - R0, 2.3 + (C.H - 2.6) * ((i * 0.29) % 1)); ib.m(L.METAL).hex('#c8c8cc'); ib.mb.rod(x, y + R0, z, x, C.H, z, 0.003, 0.003, 4, false); ib.gl.mat(0).hex('#f4f8fc').alpha(0.28); ib.gl.blob(x, y, z, R0, R0, R0, 12, 8, 0, 1); ib.tb('lamps').mat(L.WHITE, 1.6, F_ALWAYS, 0).hex('#fff8ee').blob(x, y, z, R0 * 0.32, R0 * 0.32, R0 * 0.32, 8, 6, 0, 1); } ib.home(); },
  chandelier(ib, C) { const { r, w, D, cx } = mid(ib); const n = D > 9 ? 2 : 1; for (let i = 0; i < n; i++) chandelier(ib, cx, r.z0 + D * (n === 1 ? 0.52 : 0.33 + i * 0.38), C, Math.min(1.3, Math.max(0.75, w / 6))); },
  pipes(ib, C) { const { r, w } = mid(ib); ib.at(0, 0, 0, r.y1); ib.m(L.METAL).hex('#9a9a98'); for (const [e, R0] of [[0.5, 0.13], [0.78, 0.05], [0.88, 0.035]]) ib.mb.tube([[r.x0 + w * e, -R0 - 0.06, r.z0 + 0.02], [r.x0 + w * e, -R0 - 0.06, r.z1 - 0.02]], R0, 12); ib.m(L.METAL).hex('#5a5a58'); for (let z = r.z0 + 0.8; z < r.z1; z += 1.6) { ib.mb.torus(r.x0 + w * 0.5, -0.19, z, 0.135, 0.01, 14, 4, { up: true }); } ib.home(); void C; },
  banners(ib, C) { const { r, w, D } = mid(ib), n = Math.max(2, Math.min(6, Math.round(w * D / 16))), acc = C.look.accent || '#e60012'; if (C.H < 2.75) return; for (let i = 0; i < n; i++) { const x = r.x0 + w * (0.22 + 0.56 * (i % 2)), z = r.z0 + D * (i + 0.6) / (n + 0.2), h = Math.min(0.55, C.H - 2.35); for (const s of [0, PI]) { ib.at(x, z, s, r.y1); ib.m(L.PAINT).hex(i % 3 ? acc : '#ffffff'); ib.mb.quad(-0.42, -0.08 - h, 0.004, 0.42, -0.08 - h, 0.004, 0.42, -0.08, 0.004, -0.42, -0.08, 0.004); const l = i % 3 ? (lum(acc) > 150 ? '#1a1a1a' : '#ffffff') : acc; text(ib, ['SALE', 'NEW', 'POINT x5', 'TAX FREE', 'BEST BUY', 'UP TO -50%'][i % 6], 0, -0.08 - h * 0.66, 0.007, { col: l, face: 'heavy', size: h * 0.42, maxW: 0.74 }); if (!s) { ib.m(L.METAL).hex('#c8c8c4'); for (const e of [-0.36, 0.36]) ib.mb.rod(e, -0.08, 0, e, 0, 0, 0.003, 0.003, 4, false); } ib.home(); } } },
  surfboard(ib, C) { onWall(ib, [C.near, C.far, 'b'], 0.7, 0.3, (x, z, a) => { const p = ib.at(x, z, a), mb = ib.mb, h = Math.min(2.35, C.H - 0.3), P2 = [], n = 11; for (let i = 0; i <= n; i++) { const t = i / n; P2.push([0.27 * Math.pow(Math.sin(PI * Math.min(0.995, 0.05 + t * 0.95)), 0.62) * (t > 0.6 ? 1 - (t - 0.6) * 0.35 : 1), 0.06 + t * h * 0.98]); } const P3 = [...P2, ...P2.slice().reverse().map(([u, v]) => [-u, v])]; ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#f6f0e0'); plate(mb, P3, 0.1, 0.155); const c = pick(ib, ['#e8623a', '#2a8ab8', '#f2b21c', '#2a5a4a']); ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(c); plate(mb, P3.map(([u, v]) => [u * 0.62, 0.3 + (v - 0.06) * 0.72]), 0, 0.156); ib.m(L.PAINT).hex('#f6f0e0'); plate(mb, P3.map(([u, v]) => [u * 0.36, 0.5 + (v - 0.06) * 0.5]), 0, 0.157); ib.m(L.WOOD).hex('#8a5a34'); mb.softBox(-0.006, 0.08, 0.157, 0.006, h * 0.97, 0.159, 0.001, 31, 1, 1); p.solid(-0.28, 0, 0.05, 0.28, h, 0.2); p.take(-0.3, 0, 0.3, 0.25); p.item(0, 1.3, 0.6, { label: 'Look at the surfboard', text: 'A longboard with wax still on it. Somebody drives it down to Hayama every Sunday.', r: 0.9 }); p.end(); }, { front: 1.0 }); },
  rock(ib, C) { onWall(ib, [C.near, C.far, 'b'], 1.8, 0.7, (x, z, a) => { const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng; for (let i = 0; i < 6; i++) { ib.m(L.CONCRETE).hex(pick(ib, ['#8a867e', '#7a766e', '#96918a'])); mb.blob(-0.62 + (i % 3) * 0.6, 0.35 + Math.floor(i / 3) * 0.85, 0.12, 0.5, 0.58, 0.4, 9, 6, 0.24, i + 3); } for (let i = 0; i < 14; i++) { ib.m(L.PAINT).hex(pick(ib, W.BRIGHT)); mb.blob(rng.range(-0.7, 0.7), rng.range(0.3, 1.7), 0.5, 0.045, 0.035, 0.05, 6, 4, 0.3, i); } p.solid(-0.9, 0, 0, 0.9, 1.7, 0.5); p.take(-0.95, 0, 0.95, 0.7); p.item(0, 1.1, 0.95, { label: 'Touch the rock', text: 'A boulder with climbing holds bolted on. The sign says "staff only", the chalk says otherwise.', r: 1.2 }); p.end(); }); },
  tent(ib, C) { const { r, w, D } = mid(ib); if (w < 5.4 || D < 7) return; const x = C.far === 'r' ? r.x1 - 1.35 : r.x0 + 1.35, z = r.z0 + D * 0.5; if (!ib.free(x - 1.2, z - 1.1, x + 1.2, z + 1.1, 0.1)) return; const p = ib.at(x, z, C.far === 'r' ? -PI / 2 : PI / 2), mb = ib.mb; ib.m(FAB).hex('#c8b078'); const S2 = 1.0, T = 1.45; const q = (A, B, Cc) => { mb.triFace2(...A, ...B, ...Cc); }; const top = [0, T, 0], c = [[-S2, 0, S2], [S2, 0, S2], [S2, 0, -S2], [-S2, 0, -S2]]; q(c[1], c[2], top); q(c[2], c[3], top); q(c[3], c[0], top); q(c[0], [-0.35, 0, S2], [0, T, 0]); q([0.35, 0, S2], c[1], [0, T, 0]); ib.m(L.WOOD).hex('#a87c4c'); for (const e of c) mb.rod(e[0] * 1.03, 0, e[2] * 1.03, 0, T + 0.12, 0, 0.014, 0.012, 6, false); ib.m(L.I_PLUSH).hex('#8a4a2a'); mb.pad(-0.6, 0, -0.6, 0.6, 0.1, 0.5, 0.04, { k: 1 }); p.solid(-1, 0, -1, 1, 1.2, 0.9); p.take(-1.1, -1.05, 1.1, 1.2); p.light(0, 0.7, 0.3, '#ffc070', 0.6, 2.5, { grp: 'deco' }); p.item(0, 0.9, 1.4, { label: 'Look into the tent', text: 'Two people, one night, 4.2 kilos. There is a lantern in it and a paperback nobody has bought.', r: 1.2 }); p.end(); },
  crosses(ib, C) { const { r } = mid(ib); for (const s of ['l', 'r']) for (const t of [r.z0 + 1.4, r.z1 - 1.0]) { const [x, z, a] = wallAt(ib, s, t); ib.at(x, z, a); W.cross(ib, 0, Math.min(2.35, C.H - 0.75), 0.005, 0.5, '#b8b8bc'); ib.home(); } },
  noren(ib, C) { const { r } = mid(ib), jp = C.t.jp; onWall(ib, ['b'], 1.0, 0.5, (x, z, a) => { const p = ib.at(x, z, a), mb = ib.mb, c = C.look.accent && lum(C.look.accent) < 140 ? C.look.accent : '#1c2a4a'; ib.m(L.WOOD).hex('#2a1c14'); mb.quad(-0.45, 0.005, 0.004, 0.45, 0.005, 0.004, 0.45, 1.98, 0.004, -0.45, 1.98, 0.004); ib.m(L.WOOD).hex(C.oak); mb.softBox(-0.52, 0, 0, -0.45, 2.05, 0.05, 0.006, 31, 1, 1); mb.softBox(0.45, 0, 0, 0.52, 2.05, 0.05, 0.006, 31, 1, 1); mb.softBox(-0.52, 1.98, 0, 0.52, 2.06, 0.05, 0.006, 63, 1, 1); ib.m(L.I_GRAIN).hex('#a88a5a'); mb.rod(-0.54, 1.93, 0.07, 0.54, 1.93, 0.07, 0.012, 0.012, 7); for (let i = 0; i < 3; i++) { ib.m(FAB).hex(c); mb.pad(-0.45 + i * 0.3 + 0.006, 1.2, 0.062, -0.45 + (i + 1) * 0.3 - 0.006, 1.93, 0.078, 0.007, { k: 1, side: 0.012 }); } if (jp) { ib.sb.mat(0, 0.1, F_ALWAYS, 0).hex('#f4f0e4'); writeWord(ib.sb, jp, 0, 1.6, 0.098, { size: 0.24, maxW: 0.8, bold: false }); } p.take(-0.55, 0, 0.55, 0.5); p.solid(-0.45, 0, -0.05, 0.45, 1.95, 0.02); p.item(0, 1.3, 0.6, { label: 'Look behind the curtain', text: 'Steam, a radio, somebody humming. "Just a moment!"', r: 0.9 }); p.end(); }); void r; },
  curtain(ib, C) { const { r, w } = mid(ib); ib.at((r.x0 + r.x1) / 2, r.z0, 0); const col = C.look.accent && lum(C.look.accent) < 130 ? C.look.accent : '#5a1820', n = Math.round(w / 0.14), H = C.H - 0.06; ib.m(L.I_PLUSH).hex(col); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) ib.mb.lathe(s * (w / 2 - 0.1 - i * 0.12), 0.02, 0.075, [[0.075, 0], [0.06, H * 0.5], [0.05, H * 0.72], [0.066, H]], 8, { caps: 0 }); for (let i = 0; i < n; i++) ib.mb.blob(-w / 2 + (i + 0.5) * w / n, H - 0.12, 0.05, w / n * 0.62, 0.2 + 0.06 * Math.sin(i * 0.9), 0.06, 7, 5, 0, 1); ib.home(); },
  lattice(ib, C) { const { r } = mid(ib), H = Math.min(C.H - 0.1, 3.0); for (const s of ['l', 'r']) { const [x, z, a] = wallAt(ib, s, r.z1 - 0.62); const p = ib.at(x, z, a), mb = ib.mb; ib.m(L.METAL, 0, F_GLASS).hex(C.gold); for (let i = 0; i < 4; i++) for (let j = 0; j < Math.floor(H / 0.28); j++) { const cx = -0.42 + i * 0.28, cy = 0.14 + j * 0.28; if ((i + j) % 2) mb.torus(cx, cy, 0.05, 0.085, 0.009, 12, 4, { up: true }); else for (let k = 0; k < 4; k++) { const t = k * PI / 2 + PI / 4; mb.blob(cx + Math.cos(t) * 0.06, cy + Math.sin(t) * 0.06, 0.05, 0.045, 0.045, 0.01, 7, 4, 0, 1); } mb.rod(cx - 0.14, cy - 0.14, 0.05, cx + 0.14, cy + 0.14, 0.05, 0.005, 0.005, 4, false); } p.take(-0.56, 0, 0.56, 0.1); p.end(); } },
  blacktrim(ib, C) { frames(ib, C, '#111111', 0.03); }, wainscot(ib, C) { frames(ib, C, '#ffffff', 0.05); },
  glassblocks(ib, C) { onWall(ib, ['b', C.far], 2.2, 0.12, (x, z, a) => { const p = ib.at(x, z, a), H = Math.min(C.H - 0.1, 2.9), n = 9, m = Math.floor(H / 0.24); glowQ(ib, '#ffd8a0', 0.7, -1.1, 0, 1.1, m * 0.244, 0.01); ib.m(L.WHITE_GLOSS, 0.35, F_GLASS | F_ALWAYS).hex('#fff0d4'); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) ib.mb.pad(-1.1 + i * 0.2444 + 0.008, j * 0.244 + 0.008, 0.01, -1.1 + (i + 1) * 0.2444 - 0.008, (j + 1) * 0.244 - 0.008, 0.075, 0.03, { k: 1, bottom: false }); p.solid(-1.1, 0, 0, 1.1, m * 0.244, 0.08); p.take(-1.1, 0, 1.1, 0.14); p.light(0, 1.4, 0.5, '#ffdca8', 0.6, 3.4, { grp: 'deco' }); p.end(); }); },
  diagrid(ib, C) { const { r } = mid(ib), H = C.H; for (const s of ['l', 'r']) { const [x, z, a] = wallAt(ib, s, r.z1 - 1.0); ib.at(x, z, a); ib.m(L.METAL).hex('#f0f2ee'); for (let i = -1; i < 3; i++) for (const e of [-1, 1]) { const x0 = -0.9 + i * 0.6, run = H * 0.42, P2 = [[Math.max(-0.95, Math.min(0.95, x0)), 0], [Math.max(-0.95, Math.min(0.95, x0 + e * run)), H]]; ib.mb.rod(P2[0][0], 0, 0.05, P2[1][0], H, 0.05, 0.03, 0.03, 6, false); } ib.home(); } },
  tiles(ib, C) { ib.wainTiles = 1; void C; },
  arch(ib, C) { const { r, w, cx } = mid(ib), R0 = Math.min(1.5, w * 0.27), H = Math.min(C.H - 0.08, R0 + 1.6), z = r.z0 + 0.02; ib.at(cx, z, 0); ib.m(L.I_MARBLE).hex('#e8e4dc'); const n = 18; for (let i = 0; i < n; i++) { const t0 = (i / n) * PI, t1 = ((i + 1) / n) * PI, y = H - R0 - 0.16, q = (t, e) => [Math.cos(t) * (R0 + e), y + Math.sin(t) * (R0 + e)]; plate(ib.mb, [q(t0, 0), q(t0, 0.22), q(t1, 0.22), q(t1, 0)], 0, 0.14); } for (const s of [-1, 1]) ib.mb.softBox(s > 0 ? R0 : -R0 - 0.22, 0, 0, s > 0 ? R0 + 0.22 : -R0, H - R0 - 0.16, 0.14, 0.01, 15, 1, 1); ib.home(); },
  camofloor(ib, C) { const { r, w, D } = mid(ib), rng = ib.rng; const p = ib.at(0, 0, 0); void p; const cs = ['#4a5230', '#8a7a4a', '#2f3422']; for (let i = 0; i < 34; i++) { const R0 = rng.range(0.35, 0.85), x = r.x0 + R0 + rng.next() * Math.max(0, w - R0 * 2), z = r.z0 + R0 + rng.next() * Math.max(0, D - R0 * 2), n = 15, ph = rng.range(0, 6), k = rng.range(0.4, 0.8), y = 0.014 + i * 0.0004; ib.m(L.PAINT, 0, F_GLASS).hex(cs[i % 3]); ib.mb.grow(n, (n - 2) * 3); const b = ib.mb.n; for (let j = 0; j < n; j++) { const t = -(j / n) * PI * 2, q = R0 * (0.72 + 0.28 * Math.sin(t * 3 + ph)); ib.mb.vert(x + Math.cos(t) * q, y, z + Math.sin(t) * q * k, 0, 1, 0, 0, 0); } for (let j = 1; j < n - 1; j++) ib.mb.tri(b, b + j, b + j + 1); } ib.home(); void C; },
  shoeceiling(ib, C) { const { r, w, D } = mid(ib), nx = Math.min(12, Math.floor((w - 0.6) / 0.34)), nz = Math.min(12, Math.floor((D - 2) / 0.5)); if (C.H < 2.7) return; ib.at(0, 0, 0); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) W.shoe(ib, r.x0 + w / 2 + (i - (nx - 1) / 2) * 0.34, C.H - 0.18 - 0.1 * ((i * 5 + j * 3) % 3), r.z0 + 1.2 + j * 0.5, '#fbfbf8', { sole: '#fbfbf8' }); ib.home(); },
  ramp(ib, C) { onWall(ib, ['b', C.far, C.near], 2.4, 1.35, (x, z, a) => {
    // a quarter pipe: ply on ribs, a steel coping along the deck
    const p = ib.at(x, z, a), mb = ib.mb, R0 = 1.15, hw = 1.15, n = 10, Y = 0.95, P2 = [], t1 = Math.acos(1 - Y / R0); for (let i = 0; i <= n; i++) { const t = (i / n) * t1; P2.push([1.3 - Math.sin(t) * R0, R0 - Math.cos(t) * R0 + 0.012]); }
    ib.m(L.I_GRAIN).hex('#d8b07a'); for (let i = 0; i < n; i++) { const [z0, y0] = P2[i], [z1, y1] = P2[i + 1]; mb.quad(-hw, y0, z0, hw, y0, z0, hw, y1, z1, -hw, y1, z1, 0, i / n, 2, (i + 1) / n); } const zt = P2[n][0], yt = P2[n][1]; mb.quad(-hw, yt, zt, hw, yt, zt, hw, yt, 0, -hw, yt, 0, 0, 0, 2, 0.3);
    ib.m(L.WOOD).hex('#c89a62'); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const [z0, y0] = P2[i], [z1, y1] = P2[i + 1]; if (s > 0) mb.quad(hw, 0, z0, hw, 0, z1, hw, y1, z1, hw, y0, z0); else mb.quad(-hw, 0, z1, -hw, 0, z0, -hw, y0, z0, -hw, y1, z1); } mb.quad(hw, 0, zt, hw, 0, 0, hw, yt, 0, hw, yt, zt); mb.quad(-hw, 0, 0, -hw, 0, zt, -hw, yt, zt, -hw, yt, 0);
    ib.m(L.METAL, 0, F_GLASS).hex('#c8c8cc'); mb.rod(-hw, yt, zt, hw, yt, zt, 0.028, 0.028, 8); for (const [q, c] of [[-0.6, 0], [0.1, 1], [0.7, 2]]) { ib.m(L.WOOD).hex(['#d8202a', '#f2b21c', '#2f7fd6'][c]); mb.pad(q - 0.1, yt + 0.03, 0.08, q + 0.1, yt + 0.045, 0.75, 0.007, { k: 1 }); }
    p.solid(-hw, 0, 0, hw, yt, zt); p.solid(-hw, 0, zt, hw, 0.45, 0.62); p.solid(-hw, 0, 0.62, hw, 0.12, 1.1); p.take(-hw, 0, hw, 1.35); p.item(0, 1.1, 1.75, { label: 'Look at the ramp', text: 'Black wheel marks all the way up the ply. The sign says NO SKATING IN STORE, in marker, crossed out in marker.', r: 1.3 }); p.end();
  }); },
  skatebowl(ib, C) {
    // a wooden bowl on legs at the back, its lip over the players' heads if the room is high enough
    const { r, w, D } = mid(ib); if (w < 5.5 || D < 8) return; if (C.H < 3.7) return FEAT.ramp(ib, C); const R0 = Math.min(1.35, w * 0.2), x = C.far === 'r' ? r.x1 - R0 - 0.35 : r.x0 + R0 + 0.35, z = r.z0 + D * 0.42; if (!ib.free(x - R0, z - R0, x + R0, z + R0, 0.05)) return;
    const p = ib.at(x, z, 0), mb = ib.mb, y0 = C.H > 3.5 ? C.H - 1.45 : 0.25, h = 0.85; ib.m(L.I_GRAIN).hex('#d8b07a'); const S2 = [[0.35, 0], [0.7, 0.08], [0.9, 0.28], [0.98, 0.55], [1.0, 1]].map(([a, b]) => [a * R0, b * h]); mb.lathe(0, y0, 0, [[0.001, 0], ...S2], 30, { caps: 0 }); ib.m(L.WOOD).hex('#c89a62'); mb.lathe(0, y0, 0, [...S2, [0.001, 0]].slice(0, -1).reverse().map(([a, b]) => [a - 0.03, b + 0.02]).concat([[0.001, 0.02]]), 30, { caps: 0 }); ib.m(L.METAL, 0, F_GLASS).hex('#c8c8cc'); mb.torus(0, y0 + h, 0, R0, 0.028, 30, 7); ib.m(L.METAL).hex('#3a3a3c'); if (y0 > 1) { for (let i = 0; i < 6; i++) { const t = i / 6 * PI * 2; mb.rod(Math.cos(t) * R0 * 0.86, 0, Math.sin(t) * R0 * 0.86, Math.cos(t) * R0 * 0.86, y0 + 0.3, Math.sin(t) * R0 * 0.86, 0.03, 0.03, 7, false); p.solid(Math.cos(t) * R0 * 0.86 - 0.04, 0, Math.sin(t) * R0 * 0.86 - 0.04, Math.cos(t) * R0 * 0.86 + 0.04, y0, Math.sin(t) * R0 * 0.86 + 0.04); } p.take(-R0 * 0.95, -R0 * 0.95, R0 * 0.95, R0 * 0.95); } else { p.solid(-R0 * 0.72, 0, -R0 * 0.72, R0 * 0.72, y0 + h, R0 * 0.72); p.take(-R0, -R0, R0, R0); } p.item(0, 1.2, R0 + 0.3, { label: 'Look at the bowl', text: 'A real wooden bowl, inside a shop. Wheels roar overhead and stop. Somebody says "sorry".', r: 1.3 }); p.end();
  },
  curvewall(ib, C) { const { r, w, D, cx } = mid(ib); if (w < 5 || D < 7) return; const R0 = 1.1, z = r.z0 + D * 0.5, s = C.far === 'r' ? 1 : -1, x = cx + s * w * 0.12; if (!ib.free(x - 1.2, z - 1.2, x + 1.2, z + 1.2)) return; const p = ib.at(x, z, 0), H = Math.min(2.25, C.H - 0.3), a0 = s > 0 ? -PI * 0.95 : PI * 0.95, a1 = s > 0 ? -0.1 : 0.1; ib.m(L.WHITE_GLOSS).hex('#fbfbf8'); ib.mb.arcPanel(0, 0, R0, 0.09, Math.min(a0, a1), Math.max(a0, a1), 0, H, { n: 18, m: 1 }); for (let i = 0; i <= 8; i++) { const t = a0 + (a1 - a0) * i / 8; p.solid(Math.sin(t) * (R0 + 0.045) - 0.12, 0, Math.cos(t) * (R0 + 0.045) - 0.12, Math.sin(t) * (R0 + 0.045) + 0.12, H, Math.cos(t) * (R0 + 0.045) + 0.12); } p.take(s > 0 ? -1.25 : -0.3, -1.25, s > 0 ? 0.3 : 1.25, 1.25); p.end(); const q = ib.at(x, z, 0); hang(ib, -0.45, 0.45, 1.6, 0, C, { step: 0.12 }); ib.m(L.METAL, 0, F_GLASS).hex(C.metal); for (const e of [-0.45, 0.45]) ib.mb.rod(e, 1.6, 0, e, C.H, 0, 0.005, 0.005, 4, false); q.item(0, 1.1, 0.7, { label: 'Look behind the wall', text: 'A curved white wall with one rail hidden behind it. You feel you have found something.', r: 1.2 }); q.end(); },
  treadmill(ib, C) { onWall(ib, [C.near, C.far], 0.9, 1.95, (x, z, a) => Q.treadmill(ib, x, z, a)); },
  trees(ib, C) { const { r, w, D } = mid(ib); for (const s of [-1, 1]) { const x = (r.x0 + r.x1) / 2 + s * (w / 2 - 1.3), z = r.z0 + D * 0.62; if (w > 6 && ib.free(x - 0.6, z - 0.6, x + 0.6, z + 0.6, 0.2)) { const p = ib.at(x, z, 0); ib.m(L.I_LEATHER).hex('#b08a5a'); ib.mb.lathe(0, 0, 0, [[0.5, 0], [0.55, 0.05], [0.56, 0.38], [0.5, 0.44], [0.34, 0.44], [0.3, 0.38]], 24, { caps: 0 }); ib.m(L.PAINT).hex('#3a2a1c'); ib.mb.disc(0, 0.4, 0, 0.32, 16); for (const e of [-0.44, 0.44]) p.seat(e, 0.1, 0.44, e > 0 ? PI / 2 : -PI / 2, {}); p.solid(-0.52, 0, -0.52, 0.52, 0.42, 0.52); p.take(-0.6, -0.6, 0.6, 0.6); p.end(); const q = ib.at(x, z, 0, r.y0 + 0.12); void q; FN.plant(ib, x, z, Math.min(1.5, (C.H - 0.3) / 1.8), 'tall'); } } },
  listening(ib, C) { onWall(ib, [C.near, 'b', C.far], 1.2, 0.5, (x, z, a) => { const p = ib.at(x, z, a), mb = ib.mb; ib.m(L.WOOD).hex(C.oak); mb.softBox(-0.55, 0.04, 0, 0.55, 0.9, 0.45, 0.014, 63, 1, 1); for (const s of [-1, 1]) { ib.m(L.PAINT).hex('#26262a'); mb.softBox(s * 0.27 - 0.2, 0.9, 0.05, s * 0.27 + 0.2, 0.98, 0.4, 0.012, 63, 1, 1); ib.m(L.PAINT, 0, F_GLASS).hex('#101012'); mb.lathe(s * 0.27 - 0.04, 0.98, 0.225, [[0.145, 0], [0.15, 0.006], [0.145, 0.012]], 22); ib.m(L.PAINT).hex(s > 0 ? '#e8502a' : '#e8c86a'); mb.disc(s * 0.27 - 0.04, 0.9925, 0.225, 0.048, 14); ib.m(L.METAL, 0, F_GLASS).hex('#c8c8cc'); mb.tube([[s * 0.27 + 0.15, 0.98, 0.12], [s * 0.27 + 0.15, 1.02, 0.12], [s * 0.27 + 0.14, 1.02, 0.26], [s * 0.27 + 0.05, 1.0, 0.31]], 0.005, 5); ib.m(L.PAINT).hex('#26262a'); mb.torus(s * 0.3, 1.42, 0.07, 0.085, 0.01, 14, 5, { up: true, a0: 0, a1: PI }); for (const e of [-1, 1]) { ib.m(L.I_LEATHER).hex('#1c1c1e'); mb.pad(s * 0.3 + e * 0.085 - 0.02, 1.34, 0.035, s * 0.3 + e * 0.085 + 0.02, 1.43, 0.105, 0.018, { k: 1 }); } } p.solid(-0.55, 0, 0, 0.55, 1.0, 0.45); p.take(-0.6, 0, 0.6, 0.5); p.emitter('radio', 0, 1.1, 0.3); p.item(0, 1.1, 0.85, { label: 'Put the headphones on', text: pick(ib, ['Side B, track three. The bass comes in and you miss the next ten minutes.', 'City pop from 1982. For a moment the whole shop is a car on an empty expressway.']), r: 1.1 }); p.end(); }); },
};
// features that hang things in the way of others go first / last
const FLOOR_FEAT = new Set(['skatebowl', 'curvewall', 'tent', 'trees', 'treadmill', 'bike']);

// ================================================================ the till
const DESK = {
  white: ['#f6f5f2', L.PAINT, '#ffffff', L.WHITE_GLOSS], black: ['#1c1c1e', L.PAINT, '#26262a', L.I_MARBLE], wood: ['#a87c50', L.WOOD, '#8a6240', L.WOOD], pink: ['#f2b8cc', L.PAINT, '#ffffff', L.WHITE_GLOSS], steel: ['#b4b8bc', L.I_METAL, '#c8ccd0', L.I_METAL], marble: ['#f0ece6', L.I_MARBLE, '#f8f4ee', L.I_MARBLE],
  ebony: ['#1c120c', L.WOOD, '#140d08', L.WOOD], red: ['#d8202a', L.PAINT, '#ffffff', L.WHITE_GLOSS], yellow: ['#ffd800', L.PAINT, '#ffffff', L.WHITE_GLOSS],
};
function deskAt(ib, x, z, a, w, C, kind) {
  // staff stand on the back side (z < 0 of the part), customers in front
  const [fc, fl, tc, tl] = DESK[kind] || DESK.white, p = ib.at(x, z, a), mb = ib.mb, h = 0.98, d = 0.58;
  ib.m(fl).hex(fc); mb.rbox(-w / 2, 0.06, -d / 2, w / 2, h - 0.04, d / 2, C.soft || C.lux ? 0.2 : 0.06, 4, 0.004); ib.m(L.PAINT).hex('#26262a'); mb.rbox(-w / 2 + 0.05, 0, -d / 2 + 0.05, w / 2 - 0.05, 0.06, d / 2 - 0.05, 0.1, 3, 0);
  ib.m(tl).hex(tc); mb.rbox(-w / 2 - 0.025, h - 0.04, -d / 2 - 0.02, w / 2 + 0.025, h, d / 2 + 0.03, C.soft || C.lux ? 0.21 : 0.07, 4, 0.01, true);
  if (kind === 'wood' || kind === 'ebony') { ib.m(fl).hex(shade(fc, 0.86)); const n = Math.round((w - 0.3) / 0.12); for (let i = 0; i < n; i++) mb.softBox(-w / 2 + 0.17 + i * (w - 0.34) / n, 0.1, d / 2 - 0.002, -w / 2 + 0.17 + (i + 0.72) * (w - 0.34) / n, h - 0.09, d / 2 + 0.012, 0.004, 31, 1, 1); }
  if (kind === 'ebony') for (const s of [-1, 0, 1]) W.cross(ib, s * w * 0.3, 0.3, d / 2 + 0.012, 0.36, '#b8b8bc');
  // the screen of the till, a card reader, a tray for the change, bags
  const s = C.said % 2 ? 1 : -1; ib.m(L.PAINT).hex('#26262a'); mb.lathe(s * w * 0.22, h, -0.05, [[0.075, 0], [0.075, 0.012], [0.016, 0.02], [0.014, 0.12]], 14); ib.m(L.PAINT).hex('#1c1c20'); mb.softBox(s * w * 0.22 - 0.14, h + 0.1, -0.06, s * w * 0.22 + 0.14, h + 0.3, -0.04, 0.008, 63, 1, 1); ib.m(L.WHITE, 0.9, F_ALWAYS).hex('#c8dcf0'); mb.quad(s * w * 0.22 + 0.13, h + 0.11, -0.061, s * w * 0.22 - 0.13, h + 0.11, -0.061, s * w * 0.22 - 0.13, h + 0.29, -0.061, s * w * 0.22 + 0.13, h + 0.29, -0.061);
  ib.m(L.PAINT).hex('#3a3a3e'); mb.pad(s * w * 0.22 + 0.2, h, 0.06, s * w * 0.22 + 0.28, h + 0.035, 0.2, 0.012, { k: 1 }); ib.m(L.I_LEATHER).hex(shade(C.look.accent || '#6a4a3a', 0.7)); mb.pad(-s * w * 0.06 - 0.11, h, 0.04, -s * w * 0.06 + 0.11, h + 0.016, 0.2, 0.007, { k: 1 });
  const bg = C.sign.bg || C.look.accent || '#f4f2ec', bx = -s * (w / 2 - 0.17); for (const e of [0, 0.13]) { ib.m(L.PAINT).hex(e ? shade(bg, 0.92) : bg); mb.softBox(bx - 0.1 + e * s * -0.1, h, -0.06 + e, bx + 0.1 + e * s * -0.1, h + 0.26, 0.02 + e, 0.004, 31, 1, 1); ib.m(FAB).hex(C.sign.ink); mb.torus(bx + e * s * -0.1, h + 0.255, 0.02 + e, 0.045, 0.0035, 9, 4, { up: true, a0: 0, a1: PI, k: 1.4 }); if (e) text(ib, C.name, bx + e * s * -0.1, h + 0.11, 0.0215 + e, { col: C.sign.ink, face: C.sign.face, size: 0.05, maxW: 0.17 }); }
  if (C.lux || C.soft) { W.vase(ib, 0, h, -0.12, 0.2, '#f4f2ec', 3); ib.m(L.FOLIAGE).hex('#5a7a4a'); for (let i = 0; i < 5; i++) { const t = i * 1.25; mb.rod(0, h + 0.18, -0.12, Math.cos(t) * 0.07, h + 0.36, -0.12 + Math.sin(t) * 0.07, 0.003, 0.003, 4, false); } ib.m(L.I_PLUSH).hex(pick(ib, ['#f8f4f0', '#e8b0b8', '#f4e0c0'])); for (let i = 0; i < 5; i++) { const t = i * 1.25; mb.blob(Math.cos(t) * 0.075, h + 0.38 + (i % 2) * 0.03, -0.12 + Math.sin(t) * 0.075, 0.036, 0.03, 0.036, 7, 5, 0.15, i); } }
  p.solid(-w / 2, 0, -d / 2, w / 2, h, d / 2); p.take(-w / 2, -d / 2, w / 2, d / 2 + 0.05);
  ib.counters.push({ x: p.lx(0, -d / 2), z: p.lz(0, -d / 2), a, w, d }); p.person(0, -d / 2 - 0.34, 0, 'clerk', { h }); ib.till = { x: p.lx(0, d / 2 + 0.36), z: p.lz(0, d / 2 + 0.36), a: a + PI, h };
  p.item(0, 1.05, d / 2 + 0.42, { label: 'Counter', text: C.t.say || pick(ib, ['A bowl of shop cards and a little bell. Paper bags folded under the till.', 'The clerk looks up and says irasshaimase without stopping what they are doing.']), r: 1.1 });
  p.end(); return h;
}
// the shop's name on the wall over the till: standing letters, lit from behind
export function nameOn(ib, C, x, z, a, w, box) {
  const p = ib.at(x, z, a), s = C.sign, wall = C.look.wallCol || '#f0eee8', col = s.box && box ? s.ink : Math.abs(lum(s.ink) - lum(wall)) > 60 ? s.ink : C.look.accent && Math.abs(lum(C.look.accent) - lum(wall)) > 60 ? C.look.accent : lum(wall) > 128 ? '#26262a' : '#f4f0e6';
  const y = Math.min(C.H - 0.5, 2.45); if (y < 1.95) { p.end(); return; }
  const size = Math.min(0.36, (C.H - y) * 0.75, 0.42) * (s.size || 1), y0 = y - size * 0.36;
  if (box) { const tw = Math.min(w, C.name.length * size * 0.62 + 0.3); ib.m(L.WHITE, 0.5, F_ALWAYS).hex(s.box || s.bg || C.look.accent || '#d8202a'); ib.mb.softBox(-tw / 2, y0 - size * 0.3, 0, tw / 2, y0 + size * 1.05, 0.05, 0.01, 63, 1, 1); text(ib, C.name, 0, y0, 0.056, { glow: 1.1, col: s.ink, face: s.face, size, maxW: tw - 0.2 }); }
  else { for (const dz of [0.012, 0.024]) text(ib, C.name, 0, y0, dz, { glow: 0.02, col: shade(col, 0.6), face: s.face, size, maxW: w }); text(ib, C.name, 0, y0, 0.036, { glow: C.dark ? 1.4 : 0.45, col, face: s.face, size, maxW: w }); }
  p.light(0, y - 0.1, 0.5, C.light, 0.4, 2.8, { grp: 'deco' }); p.end();
}

// ================================================================ the shop
function lookOf(ib) {
  const t = ib.T, lk = t.look || {}, mode = t.mode || (t.id === 'denim' ? 'denim' : ''), q = t.brand, rng = ib.rng;
  const list = t.fx ? null : RECIPES[t.id];
  const fx = t.fx || (list ? list[(ib.v.seed >>> 5) % list.length] : null);
  const amb = Math.max(0.62, lk.amb ?? 1.1), wall = lk.wallCol || '#f0eee8', dark = lum(wall) < 90 || amb < 0.8, lux = t.k === 'boutique' || ['cases', 'watches', 'bags', 'silver', 'avant', 'brutal'].includes(mode), wearShop = WEAR.has(t.k) || WEAR.has(ib.kind);
  const mann = (fx && fx.mann ? fx.mann.split(' ') : []), first = mann[0] || (wearShop ? 'street' : '');
  const kinds = t.id === 'denim' ? KINDS.denim : mode === 'avant' || mode === 'brutal' ? KINDS.avant : ib.kind === 'vintage' || t.k === 'vintage' ? KINDS.vint : lux ? KINDS.dress : first === 'coat' ? KINDS.suit : KINDS[first] || KINDS.street;
  const pal = lk.pal || (mode === 'camo' ? PALS.camo : mode === 'goth' || mode === 'silver' || mode === 'brutal' || mode === 'avant' ? PALS.black : t.id === 'denim' ? PALS.indigo : t.k === 'vintage' ? (mode === 'y2k' ? PALS.candy : PALS.vint) : lux ? PALS.lux : ['boxlogo', 'skatewear', 'surf', ''].includes(mode) && wearShop ? PALS.street : PALS.neutral);
  const woody = (fx && (fx.desk === 'wood' || fx.desk === 'ebony')), oak = lk.oak || (dark ? '#5a3c28' : woody && lum(lk.floorCol || '#ffffff') < 110 ? '#8a6240' : '#c89c68');
  const hero = { silver: 'cross', bags: 'bag', cases: 'jewel', watches: 'watch', sneaker: 'shoe', resale: 'shoe', deck: 'deck', skatewear: 'deck', cameras: 'camera', figures: 'fig', games: 'fig', toys: 'plush', cosm: 'bottle', books: 'book', zines: 'book', manga: 'book', stationery: 'stock', pottery: 'pot', tea: 'stock', sake: 'sake', computers: 'device', electronics: 'device', boxlogo: 'cap', camo: 'shoe', surf: 'cap', stack: 'folded', kimono: 'pot', knives: 'pot', furniture: 'pot', incense: 'pot' }[mode] || (t.k === 'boutique' ? 'bag' : wearShop ? rng.pick(['cap', 'shoe', 'bag', 'folded']) : 'stock');
  // (every shop with something to wear on its rails or shelves)
  const wears = wearShop || ['stack', 'sneaker', 'resale', 'deck'].includes(mode) || (fx && /\brail|cubby|tees/.test(fx.wall + ' ' + fx.mid)), stk = wears ? assort(ib.v) : null;
  return {
    stk: stk && stk.rails.length ? stk : null, got: {},
    t, fx, look: lk, mode, q, name: ib.v.name || t.label, sign: signOf(ib.v), H: ib.r.y1 - ib.r.y0, said: 0, dark, lux, wearShop, wear2: wearShop || mode === 'stack', shoeShop: mode === 'sneaker' || mode === 'resale' || mode === 'deck', soft: mode === 'cosm' || mode === 'cases' || (lux && mode !== 'brutal' && mode !== 'silver'), home: mode === 'furniture', camo: mode === 'camo',
    pal, kinds, mann, headless: lux || rng.chance(0.4), hero, stock: STOCK[mode] || (wearShop ? 'wear' : 'home'), wear: lux ? 'bagshoe' : 'wear', sparse: lux || mode === 'brutal', lit: lux || mode === 'fast', duffel: true, pale: lum(wall) > 200, grad: mode === 'stack',
    light: lk.light || (dark ? '#ffdcae' : '#fff6ea'), metal: lk.metal || (dark ? '#2a2826' : lux ? '#c8b88a' : woody ? '#2a2a2c' : '#c8c8c4'), gold: mode === 'silver' || mode === 'brutal' || mode === 'goth' ? '#c0c0c4' : '#c8a050', oak, frame: dark ? '#1c1410' : lux ? '#b8945a' : woody ? oak : '#26262a',
    shelf: woody ? oak : dark ? '#2e2a28' : '#f4f2ee', woodL: woody ? L.WOOD : L.PAINT, tableCol: woody ? oak : lux ? '#f4f0ea' : '#f0eee9', tableL: woody ? L.WOOD : lux ? L.I_MARBLE : L.PAINT, case: dark || woody ? shade(oak, 0.8) : '#ecebe7', caseL: dark || woody ? L.WOOD : L.PAINT,
    panel: dark ? shade(wall, 1.25) : lux ? shade(wall, 0.96) : mode === 'sneaker' || mode === 'resale' ? '#f4f4f2' : shade(wall, 0.97), panelL: L.PAINT, nicheGlow: dark ? '#ffd8a0' : '#fff4e2', plinth: mode === 'brutal' ? '#8a8a88' : dark ? '#3a322c' : '#f6f4f0', vit: dark || woody ? shade(oak, 0.7) : '#f2f0ec', vitL: dark || woody ? L.WOOD : L.PAINT,
    velvet: dark ? '#2a0c10' : lk.accent && lum(lk.accent) < 110 ? lk.accent : '#e8e2d6', velvetSeat: dark ? ['#3a1218', '#26201c', '#4a3226'] : lux ? ['#c8b49a', '#e8e0d0', shade(lk.accent || '#8a7a6a', 1.1)] : ['#6a4a36', '#3a3a3e', '#8a8478', '#4a5a6a'], rug: dark ? '#4a1a1e' : lux ? '#e4d8c4' : '#a89a84',
    leather: mode === 'silver' || mode === 'goth' ? ['#141212', '#1c1a1a', '#2a1c18'] : lk.leather || ['#1c1a1a', '#8a5a34', '#c8a888', '#e8dcc8', '#7a2a2e', lk.accent && lum(lk.accent) < 170 ? lk.accent : '#5a3a28', '#3a4a5a'], scarf: ['#e8702a', '#8a1c2a', '#1c3a6a', '#2a6a5a', '#d8a040', '#c85a7a'], shoes: lk.shoes || (mode === 'camo' ? ['#8ac84a', '#4ab0e8', '#e8508a', '#f2b21c', '#f4f4f0', '#1c1c1e'] : ['#f4f4f0', '#1c1c1e', '#8a8a8c', '#c82a2a', '#2a4a8a', '#e8dcc0', '#3a6a4a', '#e8842a', '#c8b8d8']), cosm: ['#e8c8c0', '#f4ece4', '#c8a8a0', '#a83a4a', '#d8d0e0'],
  };
}
export const mixHex = (a, b, k) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), f = (s) => Math.round(((p >> s) & 255) * (1 - k) + ((q >> s) & 255) * k); return '#' + ((f(16) << 16) | (f(8) << 8) | f(0)).toString(16).padStart(6, '0'); };
export function retailStyle(ib) {
  const C = (ib.C = lookOf(ib)), lk = C.look, fc = frontCols(ib), rng = ib.rng;
  const woody = C.fx.desk === 'wood' && !C.lux;
  const S = {
    floor: woody ? L.I_WOODFLOOR : C.lux ? L.I_MARBLE : C.wearShop ? L.I_CONCRETE : L.I_VINYL, floorCol: woody ? '#c8a078' : C.lux ? '#ece6dc' : C.wearShop ? '#bdbab4' : '#eceae4',
    wall: L.I_PLASTER, wallCol: '#f0eee8', ceil: C.wearShop && !C.lux && rng.chance(0.4) ? L.I_CONCRETE : L.I_PLASTER, ceilCol: C.dark ? '#2a2624' : '#f8f7f4', skirt: C.dark ? '#1a1614' : '#e4e1da', cornice: C.lux && !C.dark && C.mode !== 'brutal' && C.mode !== 'avant' ? '#ffffff' : null,
  };
  if ((C.fx.feat || '').includes('tiles')) S.wain = { layer: L.I_TILE_WHITE, col: '#dcebee', h: 1.35, rail: '#5a8a94' };
  const out = style(ib, S, { ext: fc.ext, extLayer: L.PAINT, frame: fc.frame, glassA: 0.08 }, { frame: lk.frame || fc.frame, wood: '#5a4030', swing: C.lux || C.q || rng.chance(0.5) ? 'glass' : 'wood' }, C.dark ? 0.85 : 1.08, woody ? 'wood' : 'stone');
  ib.amb = Math.max(C.dark ? 1.8 : 0.9, ib.amb); // the darkest shops are still lit well enough to buy something in
  if (S.floor === L.I_WOODFLOOR) S.floorCol = mixHex(S.floorCol, '#f0e8dc', 0.45); // (the boards bring their own colour)
  return out;
}
export const hasRecipe = (T) => !!(T && (T.fx || RECIPES[T.id]) && (T.k === 'store' || WEAR.has(T.k)));

export function* retailFill(ib) {
  const C = ib.C || (ib.C = lookOf(ib)), { r, d, W: w, D, left, cx } = geo(ib), rng = ib.rng, fx = C.fx, feats = (fx.feat || '').split(' ').filter(Boolean);
  C.far = left ? 'r' : 'l'; C.near = left ? 'l' : 'r';
  const wl = (fx.wall || '').split(' ').filter((q) => WALL[q] && !(WALL[q].wide && Math.min(w, D) < WALL[q].wide)), ml = (fx.mid || '').split(' ').filter((q) => MID[q]);
  C.hasScreen = wl.includes('screen');
  // chains and belts have a place of their own in every clothes shop that sells some
  const has = (q) => C.stk && C.stk.items[q];
  if (has('jewel') && wl.length) wl.splice(1, 0, 'chains');
  if (has('acc') && C.wearShop && wl.length && !wl.includes('bags') && !wl.includes('peg') && w * D > 44) wl.splice(3, 0, 'hooks');
  const sg = left ? 1 : -1, inDepth = D > 7 ? 2.0 : 1.6;
  entry(ib, inDepth, 0.3);
  // the till
  const front = fx.desk === 'front', none = !fx.desk; let deskX = null;
  if (front) {
    // by the way out: one counter, or two in a big shop, across from the door
    const n = w > 8.5 ? 2 : 1; for (let i = 0; i < n; i++) { const z = r.z1 - 1.75 - i * 1.7, x = left ? r.x1 - 1.55 : r.x0 + 1.55; if (ib.free(x - 0.7, z - 0.95, x + 0.7, z + 0.7) && D > 6) { deskAt(ib, x - sg * 0.35, z, -sg * PI / 2, 1.3, C, 'white'); ib.take(left ? x - 0.05 : r.x0, z - 0.65, left ? r.x1 : x + 0.05, z + 0.65); } else if (!i) { const dw = Math.min(1.5, w * 0.36); deskX = left ? r.x1 - dw / 2 - 0.3 : r.x0 + dw / 2 + 0.3; deskAt(ib, deskX, r.z0 + 1.15, 0, dw, C, 'white'); ib.take(deskX - dw / 2, r.z0, deskX + dw / 2, r.z0 + 0.9); } }
  } else if (!none) {
    const mid2 = (C.lux || (C.q && C.q.tier === 3)) && w > 5.2, dw = Math.min(mid2 ? 2.4 : 1.8, w * 0.36); deskX = mid2 ? cx : left ? r.x1 - dw / 2 - 0.3 : r.x0 + dw / 2 + 0.3;
    deskAt(ib, deskX, r.z0 + 1.15, 0, dw, C, fx.desk); ib.take(deskX - dw / 2 - 0.05, r.z0, deskX + dw / 2 + 0.05, r.z0 + 0.9);
  }
  const deskW = Math.min(w * 0.55, 3);
  if (feats.includes('name') || feats.includes('boxname')) nameOn(ib, C, deskX === null ? cx : Math.max(r.x0 + deskW / 2 + 0.1, Math.min(r.x1 - deskW / 2 - 0.1, deskX)), r.z0, 0, deskW, feats.includes('boxname'));
  // tin under the counter: only places that do not carry somebody's real name
  if (C.t.k === 'vintage' && !ib.v.real && deskX !== null) ib.item(deskX + 0.55, r.y0 + 1.0, r.z0 + 1.75, { label: 'Ask about the tin under the counter', buy: 'sub', shop: 'vintage', r: 0.8 });
  yield;
  // fitting rooms at the back, on the side away from the till
  if (C.wear2 && D > 6.4 && w > 4) {
    const n = w > 9 && D > 9 ? 3 : w > 6.2 ? 2 : 1, col = C.dark ? '#5a1820' : C.lux ? shade(C.look.wallCol || '#e8e0d4', 0.8) : pick(ib, [C.look.accent || '#5a5a60', '#5a4a3a', '#8a8478', '#3a4a5a']);
    for (let i = 0; i < n; i++) { const x = left ? r.x0 + 0.6 + i * 1.09 : r.x1 - 0.6 - i * 1.09; if (ib.free(x - 0.55, r.z0, x + 0.55, r.z0 + 1.6)) booth(ib, x, r.z0, col, C); }
  }
  // the thing people remember
  const F1 = feats.filter((q) => FEAT[q]); for (const q of F1) if (FLOOR_FEAT.has(q)) FEAT[q](ib, C);
  for (const q of ['noren', 'lightbox', 'videowall', 'screen', 'surfboard', 'rock', 'glassblocks', 'listening', 'lattice']) if (F1.includes(q)) FEAT[q](ib, C);
  yield;
  // the window: people of wax, or the best of the shop on stands
  const spans = [[r.x0 + 0.15, d.x0 - 0.35], [d.x1 + 0.35, r.x1 - 0.15]];
  if (ib.v.front) for (const [x0, x1] of spans) {
    const s = x1 - x0; if (s < 0.75) continue; const zz = r.z1 - 0.62; if (!ib.free(x0, zz - 0.45, x1, r.z1 - 0.12)) continue;
    if (C.mann.length) {
      const n = Math.max(1, Math.min(C.sparse ? 3 : 4, Math.floor(s / (C.sparse ? 1.05 : 0.82)))), pw = Math.min(s, n * 0.95), x = (x0 + x1) / 2, p = ib.at(x, zz, 0); ib.m(C.panelL).hex(C.dark ? '#2a2422' : '#f4f2ec'); ib.mb.rbox(-pw / 2, 0, -0.42, pw / 2, 0.1, 0.42, 0.1, 4, 0.012); p.solid(-pw / 2, 0, -0.42, pw / 2, 0.1, 0.42); p.take(-pw / 2, -0.45, pw / 2, 0.45); p.end();
      for (let i = 0; i < n; i++) FN.mannequin(ib, x - pw / 2 + (i + 0.5) * pw / n, zz + (i % 2 ? 0.08 : -0.06), rng.range(-0.3, 0.3), pick(ib, C.pal), { outfit: C.mann[i % C.mann.length], col2: pick(ib, C.pal), headless: C.headless, y: r.y0 + 0.1, layer: C.camo && i % 2 === 0 ? L.I_CAMO : undefined });
    } else {
      const n = Math.max(1, Math.min(4, Math.floor(s / 0.7))); for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * s / n, p = ib.at(x, zz + (i % 2 ? 0.1 : -0.05), 0), h = [0.5, 0.75, 0.36, 0.62][(i + (x0 > cx ? 1 : 0)) % 4]; round(ib, 0.25, h, C.plinth, C.panelL); hero(ib, C, 0, h, 0, 1.2); p.solid(-0.25, 0, -0.25, 0.25, h, 0.25); p.take(-0.3, -0.35, 0.3, 0.4); p.end(); }
    }
  }
  yield;
  // along the walls, one after another in the order of the recipe
  const deep = { l: 0, r: 0 }; let n = 0, ui = rng.int(0, Math.max(0, wl.length - 1)); const once = {};
  if (wl.length) for (const s of ['l', 'r', 'b']) {
    const a0 = s === 'b' ? r.x0 + 0.12 : r.z0 + (s === C.near ? 0.1 : 0.12), a1 = s === 'b' ? r.x1 - 0.12 : r.z1 - (ib.v.front ? 1.15 : 0.6);
    let t = a0, miss = 0;
    while (t < a1 - 0.8) {
      let key = null, ww = 0;
      for (let q = 0; q < wl.length; q++) { const k = wl[(ui + q) % wl.length], U = WALL[k]; if (U.once && (once[k] || 0) >= U.once) continue; for (const e of [U.w, U.min || 0]) { if (!e || t + e > a1 + 1e-6) continue; if (freeR(ib, wallRect(ib, s, t + e / 2, e, U.d)) && roomFor(ib, s, U.d)) { key = k; ww = e; ui += q + 1; break; } } if (key) break; }
      if (!key) { t += 0.2; if (++miss > 90) break; continue; }
      const U = WALL[key]; once[key] = (once[key] || 0) + 1; if (s !== 'b') deep[s] = Math.max(deep[s], U.d);
      U.f(ib, ...wallAt(ib, s, t + ww / 2), C, ww, n++); t += ww + (C.sparse ? 0.3 : 0.06); if (n % 3 === 0) yield;
    }
  }
  yield;
  // islands: rows across the room, each as deep as its deepest piece, a walkway between them
  if (has('jewel') && ml.length && (!C.got.jewel || w * D > 80)) ml.splice(C.got.jewel ? 1 : 0, 0, 'spinner'); let spun = 0;
  if (ml.length) {
    const x0 = r.x0 + deep.l + 0.75, x1 = r.x1 - deep.r - 0.75, z0 = r.z0 + 2.25, z1 = r.z1 - (ib.v.front ? Math.max(inDepth, 1.75) : 1.4), g = C.sparse ? 1.35 : 0.98, X = x1 - x0, turn = X < Math.max(...ml.map((q) => MID[q].w)), dim = (q) => (turn ? [MID[q].d, MID[q].w] : [MID[q].w, MID[q].d]), rows = [];
    let k = 0, z = z0, tries = 0;
    while (z < z1 - 0.4 && tries++ < 40 && X > 0.4) {
      const row = []; let sum = 0, deepest = 0, miss = 0;
      while (miss < ml.length) { const q = ml[k % ml.length], [qw, qd] = dim(q); if (q === 'spinner' && spun) { miss++; k++; continue; } if (sum + (row.length ? g : 0) + qw <= X + 1e-6 && z + qd <= z1) { row.push([q, k]); if (q === 'spinner') spun++; sum += (row.length > 1 ? g : 0) + qw; deepest = Math.max(deepest, qd); miss = 0; if (C.lux && row.length > 1) { k++; break; } } else miss++; k++; }
      if (!row.length) break; rows.push([row, sum, deepest]); z += deepest + g;
    }
    const used = rows.reduce((q, e) => q + e[2] + g, -g), slack = Math.max(0, (z1 - z0 - used) / Math.max(1, rows.length)); z = z0 + slack / 2; let c = 0;
    for (const [row, sum, deepest] of rows) {
      const gap = (X - sum) / row.length; let x = x0 + gap / 2;
      for (const [q0, i] of row) {
        const [qw0] = dim(q0); if (q0 !== 'open') { let done = false; for (const q of [q0, ...ml]) { if (q === 'open' || done || (q === 'spinner' && q0 !== q)) continue; const U = MID[q], [qw, qd] = dim(q); if (q !== q0 && (qw > qw0 + 0.01 || qd > deepest + 0.01)) continue; for (const [dx, dz] of [[0, 0], [0.4 * sg, 0], [-0.4 * sg, 0], [0, 0.35], [0, -0.35]]) { const cx2 = x + qw0 / 2 + dx, cz2 = z + deepest / 2 + dz; if (cx2 - qw / 2 >= x0 - 0.12 && cx2 + qw / 2 <= x1 + 0.12 && ib.free(cx2 - qw / 2, cz2 - qd / 2, cx2 + qw / 2, cz2 + qd / 2, 0.62)) { U.f(ib, cx2, cz2, turn ? PI / 2 : 0, C, i); done = true; break; } } } }
        x += qw0 + g + gap; if (++c % 2 === 0) yield;
      }
      z += deepest + g + slack;
    }
  }
  // what hangs and what lies flat
  for (const q of F1) if (!FLOOR_FEAT.has(q) && !['noren', 'lightbox', 'videowall', 'screen', 'surfboard', 'rock', 'glassblocks', 'listening', 'lattice', 'name', 'boxname'].includes(q)) FEAT[q](ib, C);
  yield;
  // light: spots where things are looked at one by one, panels where they are bought by the basket
  const lamps = F1.some((q) => ['bulbs'].includes(q));
  if (!lamps) { if (['fast', 'stack', 'pharmacy', 'super', 'discount', 'hundred', 'electronics', 'computers', 'toys', 'books', 'manga', 'figures', 'games', 'cosm', 'glasses', 'stationery', 'cds'].includes(C.mode) && !C.dark) shopLights(ib, { sx: 2.5, sz: 2.5, w: 1.1, d: C.mode === 'cosm' || C.mode === 'stack' ? 0.6 : 0.22, col: C.light, glow: 1.5, pts: 4, i: 1.25 }); else shopLights(ib, { kind: 'down', sx: C.dark ? 2.0 : 1.5, sz: C.dark ? 2.0 : 1.7, col: C.light, pts: 4, i: C.dark ? 1.15 : 1.35, range: 5.5 }); }
  // the door to the back, a plant, something to lean an umbrella in
  if (!C.lux || C.H < 4) onWall(ib, ['b', C.far, C.near], 1.05, 0.95, (x, z, a) => wallDoor(ib, x, z, a, { col: shade(C.look.wallCol || '#e8e6e0', 0.94), label: 'Staff door', text: 'Staff only. Behind it: boxes to the ceiling and somebody\'s lunch.', plate: true, frameCol: shade(C.look.wallCol || '#e8e6e0', 0.88) }));
  if (!C.dark && !C.fx.feat.includes('trees') && (C.lux || fx.desk === 'wood')) for (const x of [r.x0 + 0.42, r.x1 - 0.42]) if (ib.free(x - 0.28, r.z1 - 1.5, x + 0.28, r.z1 - 0.95, 0.05)) { FN.plant(ib, x, r.z1 - 1.22, 0.95, pick(ib, ['tall', 'monstera', 'leafy', 'fern'])); break; }
  services(ib, { cassette: w > 5.5, outlets: 2 });
}
// walls stand no deeper than leaves a walkway down a narrow room
const roomFor = (ib, s, d) => { const { W: w, D } = geo(ib); return s === 'b' ? D > d + 3 : w - d > (w < 4.4 ? 1.9 : 2.2); };
// a fitting room: a frame with a curtain that falls in folds, a glimpse of the stool inside
function booth(ib, x, z, col, C) {
  const p = ib.at(x, z, 0), mb = ib.mb, h = Math.min(2.15, C.H - 0.1), w = 1.05, dd = 1.15, wc = shade(C.look.wallCol || '#eeeae2', C.dark ? 1.15 : 0.97);
  ib.m(L.PAINT).hex(wc); for (const s of [-1, 1]) mb.softBox(s * w / 2 - 0.025, 0, 0, s * w / 2 + 0.025, h, dd, 0.012, 31, 1, 1); ib.m(L.METAL, 0, F_GLASS).hex(C.metal); mb.rod(-w / 2, h - 0.1, dd - 0.04, w / 2, h - 0.1, dd - 0.04, 0.012, 0.012, 7); const open = ib.rng.chance(0.4), n = open ? 5 : 9, cw = open ? 0.42 : w - 0.08;
  for (let i = 0; i < n; i++) { const xx = -w / 2 + 0.06 + (i + 0.5) * cw / n; ib.m(L.I_PLUSH).hex(shade(col, i % 2 ? 1.06 : 0.96)); mb.lathe(xx, 0.1, dd - 0.04, [[cw / n * 0.66, 0], [cw / n * 0.58, h * 0.4], [cw / n * 0.52, h - 0.22]], 7, { caps: 0, sz: open ? 1.3 : 0.75 }); ib.m(L.METAL, 0, F_GLASS).hex(C.metal); mb.torus(xx, h - 0.1, dd - 0.04, 0.018, 0.003, 8, 3, { up: true }); }
  if (open) { ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#aab6ba'); plate(mb, rr(-0.3, 0.3, 0.3, 1.9, 0.03, 3), 0, 0.012); ib.m(L.WOOD).hex(C.oak); mb.lathe(0.25, 0, 0.35, [[0.15, 0], [0.16, 0.02], [0.16, 0.42], [0.15, 0.45]], 14); }
  p.solid(-w / 2 - 0.03, 0, 0, w / 2 + 0.03, h, dd); p.take(-w / 2 - 0.03, 0, w / 2 + 0.03, dd + 0.45); p.item(0, 1.2, dd + 0.32, { label: 'Fitting room', text: pick(ib, ['A small stool, a hook, a mirror kinder than the one at home.', 'Somebody\'s shoes are under the curtain. You wait. They are your size.']), r: 0.9 }); p.end();
}
