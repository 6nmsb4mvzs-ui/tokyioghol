// The catalogue as objects: { id, b label, n name, sh cut, c colours, p pattern, g prints,
// f details, eu price, shop, slot, rail }
import { POOL, SHOPS } from './catalog.js';
import { CUTS } from './shapes.js';
export const ITEMS = POOL.map(([id, b, n, sh, c, p, g, f, eu, s]) => ({ id, b, n, sh, c, p: p || null, g: g || null, f, eu, shop: SHOPS[s], slot: CUTS[sh].slot, rail: CUTS[sh].rail }));
export const BYID = new Map(ITEMS.map((i) => [i.id, i]));
