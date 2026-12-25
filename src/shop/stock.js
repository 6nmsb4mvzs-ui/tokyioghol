// What a clothes shop has on its rails. Every shop draws its own assortment from the catalogue
// (wear/catalog.js): the pieces of its own label where it has one, else what suits the kind of
// shop, seeded by the shop, so it is the same on every visit.
import { ITEMS } from '../wear/pool.js';
import { RAILS } from '../wear/shapes.js';
import { fitScore } from '../world/npc/look.js';

export const RAIL_NAME = Object.fromEntries(RAILS);
// the lettering on the plate over a rail
export const RAIL_SIGN = { tee: 'T-SHIRTS', long: 'SHIRTS & KNITS', hoodie: 'HOODIES', jacket: 'JACKETS', jeans: 'JEANS & PANTS', skirt: 'SKIRTS & SHORTS', dress: 'DRESSES', shoes: 'SHOES', acc: 'ACCESSORIES', jewel: 'CHAINS & JEWELLERY' };
const FILL = 8;      // the fewest pieces on a rail of a shop with its own label
const HANG = new Set(['tee', 'long', 'hoodie', 'jacket', 'jeans', 'skirt', 'dress']);

// styles by the kind of shop (weights), dear: how the price counts (1 cheap things first, -1 dear)
const P = {
  street: [{ street: 1, skate: 0.6, oversized: 0.5 }], skate: [{ skate: 1, street: 0.5 }], dark: [{ dark: 1, alt: 0.6 }], arch: [{ dark: 0.8, oversized: 0.7 }, -1],
  basic: [{ casual: 1, student: 0.6 }, 1], fast: [{ y2k: 0.7, casual: 0.6, street: 0.4 }, 1], minimal: [{ casual: 0.8, business: 0.5, oversized: 0.4 }],
  vintage: [{ vintage: 1, skate: 0.3, y2k: 0.3 }], y2k: [{ y2k: 1, alt: 0.5 }], denim: [{ vintage: 0.8, street: 0.6, casual: 0.5 }], sport: [{ sporty: 1, skate: 0.6, street: 0.4 }], lux: [{ business: 0.4, dark: 0.4, vintage: 0.4, casual: 0.4 }, -1],
};
const BY_THEME = {
  gothsilver: 'dark', goth: 'dark', boxlogo: 'street', apecamo: 'street', surfscript: 'skate', triskate: 'skate', skateshop: 'skate', avantgarde: 'arch', brutalist: 'arch', basics: 'basic', basics2: 'basic', fastfashion: 'fast', minimalchain: 'minimal',
  swoosh: 'sport', threestripe: 'sport', greymile: 'sport', resale: 'sport', vintagecl: 'vintage', vintage3: 'vintage', y2kthrift: 'y2k', denim: 'denim', jpstreet: 'street', handbags: 'lux', jeweller: 'lux', watches: 'lux',
};
// shops that keep no chains and rings
const PLAIN = new Set(['sport', 'basic', 'minimal']);
const LUX = new Set(['Prada', 'Gucci', 'Versace', 'Gianni Versace', 'Balenciaga', 'Christian Dior', 'Jean Paul Gaultier', 'Maison Margiela', 'Roberto Cavalli', 'Helmut Lang', 'Vivienne Westwood', 'Raf Simons', 'Stuart Weitzman']);
const key = (s) => String(s).normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
const LABEL = new Map();
for (const it of ITEMS) { const k = key(it.b); if (k) LABEL.set(k, (LABEL.get(k) || 0) + 1); }
const SAME = { dior: 'christiandior', demoniacult: 'demonia', edhardyoriginals: 'edhardy', alphaindustriesinc: 'alphaindustries' };
// the label of the pool a shop's name stands for ('' for a shop that sells many)
export const labelOf = (name) => { const k = key(name || ''); return LABEL.has(k) ? k : SAME[k] && LABEL.has(SAME[k]) ? SAME[k] : ''; };

const rngOf = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// a shop for second-hand clothes: what hangs there changes every few days (now: which of these days)
const USED = new Set(['vintagecl', 'vintage3', 'y2kthrift']); let now = 0;
export const second = (v) => v.kind === 'vintage' || USED.has((v.theme || {}).id);
export const period = () => now;
export const setDay = (d) => { now = Math.max(0, Math.floor(d / 3)); };

// → { rails: [ids of the rails, the fullest first], items: { rail: [piece, ...] } }
export function assort(v) {
  const used = second(v); if (v._stock && (!used || v._stock.now === now)) return v._stock;
  const T = v.theme || {}, id = T.id || '', own = labelOf(v.name), sort = BY_THEME[id] || (v.kind === 'vintage' ? 'vintage' : v.kind === 'boutique' ? 'lux' : 'street'), [W, dear = 0] = P[sort];
  const r = rngOf(((v.seed || 0) ^ 0x51ab ^ (used ? Math.imul(now, 0x9e3779b1) : 0)) >>> 0), alone = own && LABEL.get(own) >= 11, lux = sort === 'lux' || (v.kind === 'boutique' && sort !== 'dark'), styles = Object.entries(W);
  const box = v.room ? (v.room.x1 - v.room.x0) * (v.room.z1 - v.room.z0) : 50, most = Math.round(9 + Math.min(9, box / 11));
  const by = {}; for (const [q] of RAILS) by[q] = [];
  for (const it of ITEMS) {
    if (it.sh === 'backpack' || (it.rail === 'jewel' && PLAIN.has(sort) && !(own && key(it.b) === own))) continue;
    const mine = key(it.b) === own && !!own; let w = 0;
    {
      for (const [s, k] of styles) w += k * fitScore(it, s);
      if (lux) w = LUX.has(it.b) ? 0.6 + w : 0; else if (LUX.has(it.b) || it.eu > 900) w *= used ? 0.4 : 0.12;
      if (dear > 0) w *= it.eu < 60 ? 1.4 : it.eu < 130 ? 1 : it.eu < 260 ? 0.25 : 0.03; else if (dear < 0 && it.eu < 90) w *= 0.4;
      if (mine) w = 4 + w * 6;
    }
    if (w > 1e-3) by[it.rail].push([Math.pow(r(), 1 / w), it, mine]);
  }
  const items = {}, rails = [];
  for (const [q] of RAILS) {
    // a label with a line of its own hangs that, and fills a short rail up with what goes with it
    const L = by[q].sort((a, b) => (b[2] - a[2]) || b[0] - a[0]), mine = alone ? L.filter((e) => e[2]).length : 0; if (alone && !mine) continue;
    // small things take little room: a goth shop has a wall full of silver
    const top = q === 'jewel' ? (sort === 'dark' ? 24 : most) : most;
    const l = L.slice(0, alone ? Math.min(top, Math.max(mine, FILL)) : top).map((e) => e[1]);
    if (l.length < 3) continue;
    // the same labels and cuts next to each other, as somebody tidying up would hang them
    l.sort((a, b) => ((key(b.b) === own) - (key(a.b) === own)) * !!own || (a.b < b.b ? -1 : a.b > b.b ? 1 : a.sh < b.sh ? -1 : a.sh > b.sh ? 1 : a.eu - b.eu));
    items[q] = l; rails.push(q);
  }
  rails.sort((a, b) => items[b].length - items[a].length);
  return (v._stock = { now, rails, items, hang: rails.filter((q) => HANG.has(q)), own });
}
// the simple shape a piece shows on a hanger (the models on the rails only stand for what is there)
const SHAPE = {
  shirt: 'shirt', shirtc: 'shirt', shirtss: 'shirt', ls: 'tee', lsfit: 'tee', knit: 'hoodie', knitc: 'hoodie', cardi: 'jacket', cardic: 'jacket', vestk: 'tee', coat: 'coat',
};
export const shapeOf = (it) => SHAPE[it.sh] || { tee: 'tee', long: 'shirt', hoodie: 'hoodie', jacket: 'jacket', jeans: 'trousers', skirt: 'skirt', dress: 'dress' }[it.rail] || 'tee';
export const hexOf = (c) => (c && c[0] === '#' ? c : '#' + c);
