// Furniture and fixtures for interiors. Each part is drawn in its own frame (IB.at): x across
// it (centred), z from its back (0) toward its front (+z, the side people use), y up from the
// floor it stands on. Parts register their colliders, seats, lights, sounds and the things the
// player can look at or use.
import { L } from '../../gfx/textures.js';
import { SIGNS } from '../../gfx/signs.js';
import { DEC } from '../../gfx/decals.js';
import { F_ALWAYS, F_GLASS } from '../../gfx/builder.js';
import { writeText } from '../../gfx/glyphs.js';
import { adOf } from '../adplaces.js';
import * as FN from './furn.js';
import { chair, stool, table, sofa, cushion, pendant, plant, clothesRail, foldTable, mannequin, tv, lowTable, bed, garment, foldStacks, shoes, handbag } from './furn.js';
export { chair, stool, table, sofa, cushion, pendant, plant, clothesRail, foldTable, mannequin, tv, lowTable, bed, garment, foldStacks, shoes, handbag };
export { armchair, pouf, rug, bunk, dresser, wardrobe, openShelf, floorLamp, tableLamp, laptop, toilet, vanity, bathtub, shade } from './furn.js';
import * as W from './wares.js';
import { indoor as machineIn } from '../vending.js';
import { FILL, tag } from './dishes.js';
import { spines, tags, backing } from './packs.js';
const { shade, latheZ } = FN;
const text = (ib, str, x, y, z, o = {}) => { ib.sb.mat(0, o.glow || 0, o.glow ? F_ALWAYS : 0, 0).hex(o.col || '#2a2a2a'); return writeText(ib.sb, str, x, y, z, o); };

export const PI = Math.PI;
// v range of band k (0 = top) of a texture painted in n horizontal bands
const band = (k, n = 4) => [1 - (((k % n) + n) % n + 1) / n, 1 - (((k % n) + n) % n) / n];
export const pickE = (rng, list) => (list && list.length ? list[Math.floor(rng.next() * list.length)] : null);

// textured quad facing +z
export function faceZ(b, x0, y0, x1, y1, z, u0, v0, u1, v1) { b.quad(x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z, u0, v0, u1, v1); }
// a filled circle facing +z (or -z with back)
export function discZ(b, cx, cy, z, r, seg = 14, back = false) {
  b.grow(seg + 1, seg * 3);
  const n = back ? -1 : 1;
  const c = b.vert(cx, cy, z, 0, 0, n, 0.5, 0.5);
  for (let i = 0; i < seg; i++) { const t = (i / seg) * PI * 2; b.vert(cx + Math.cos(t) * r, cy + Math.sin(t) * r, z, 0, 0, n, 0.5 + Math.cos(t) * 0.5, 0.5 + Math.sin(t) * 0.5); }
  for (let i = 0; i < seg; i++) { const a = c + 1 + i, d = c + 1 + ((i + 1) % seg); if (back) b.tri(c, d, a); else b.tri(c, a, d); }
}
// a ring facing +z
export function ringZ(b, cx, cy, z, r0, r1, seg = 14) {
  for (let i = 0; i < seg; i++) {
    const t0 = (i / seg) * PI * 2, t1 = ((i + 1) / seg) * PI * 2;
    const c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
    b.quad(cx + c0 * r1, cy + s0 * r1, z, cx + c1 * r1, cy + s1 * r1, z, cx + c1 * r0, cy + s1 * r0, z, cx + c0 * r0, cy + s0 * r0, z);
  }
}

// a printed sheet from the decal atlas on a wall plane facing +z (part frame)
export function decalZ(ib, kind, x, y, z, w, h) {
  const e = pickE(ib.rng, DEC[kind]);
  if (!e) return;
  if (h === undefined) h = w / e.aspect;
  ib.dm.mat(0, 0, 0, 1).white();
  faceZ(ib.dm, x - w / 2, y - h / 2, x + w / 2, y + h / 2, z, e.u0, e.v0, e.u1, e.v1);
}
// a sign atlas entry facing +z (glow: emissive strength)
export function signZ(ib, kind, x, y, z, w, h, glow = 0, both = false, e = null) {
  e = e || pickE(ib.rng, SIGNS[kind]);
  if (!e) return null;
  if (h === undefined) h = w / e.aspect;
  ib.sb.mat(0, glow, glow ? F_ALWAYS : 0, 0).white().sign(x, y, z, w, h, 0, e, both);
  return e;
}

// what stands on a shelf that was asked for by its old painted layer
const KIND = (layer, band) => (layer === L.I_DRINKS ? 'drinks' : layer === L.I_BOTTLES ? 'liquor' : layer === L.I_BOOKS ? 'spines' : layer === L.I_SHOES ? 'bagshoe' : layer === L.I_CLOTHES ? 'fold' : band === 0 ? 'snack' : band === 1 ? 'behind' : band === 2 ? 'drinks' : 'food');

// ---------------------------------------------------------------- shop fittings
// Gondola shelving, back against z = 0. o: { goods (layer), col, n, band }
export function shelfUnit(ib, x, z, a, w, d, h, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, hw = w / 2;
  ib.m(L.METAL).hex(o.base || '#45474b');
  mb.box(-hw, 0, 0.03, hw, 0.12, d, { sides: 14 });
  ib.m(L.PAINT).hex(o.col || '#ecebe6');
  mb.box(-hw, 0.12, 0, hw, h, 0.03, { sides: 15 });
  mb.box(-hw, 0, 0, -hw + 0.025, h, d, { sides: 15 });
  mb.box(hw - 0.025, 0, 0, hw, h, d, { sides: 15 });
  const n = o.n ?? Math.max(3, Math.round((h - 0.2) / 0.36)), sh = (h - 0.14) / n, col = o.col || '#ecebe6', kind = o.kind || KIND(o.goods, o.band);
  mb.half = true;
  for (let k = 0; k < n; k++) {
    const y = 0.12 + k * sh, tilt = 0;
    backing(ib, -hw + 0.025, hw - 0.025, y + 0.02, y + sh, 0.031, shade(col, 0.96));
    ib.m(L.PAINT).hex(col); mb.box(-hw + 0.025, y, 0.03, hw - 0.025, y + 0.02, d - 0.004, { sides: 4, bottom: true });
    if (!o.empty) tags(ib, -hw + 0.025, hw - 0.025, y + 0.019, d - 0.001 + tilt, o.tag ?? (rng.chance(0.22) ? 1 : 0), 0.037, rng.next());
    if (o.empty || (o.sparse && rng.chance(0.2))) continue;
    if (kind === 'spines') spines(ib, -hw + 0.035, hw - 0.035, y + 0.02, d - 0.04, Math.min(0.25, sh - 0.05), rng, rng.chance(0.4) ? { run: 7 } : {});
    else W.stock(ib, kind, -hw + 0.03, hw - 0.03, y + 0.02, d - 0.022, sh - 0.022, { sparse: o.sparse, pal: o.pal, deep: d - 0.05 });
  }
  mb.half = false;
  if (o.header) {
    ib.m(L.PAINT, o.header.glow || 0, o.header.glow ? F_ALWAYS : 0).hex(o.header.col);
    mb.box(-hw, h, 0, hw, h + 0.18, 0.05, { sides: 15 });
  }
  p.solid(-hw, 0, 0, hw, h, d);
  p.take(-hw, 0, hw, d);
  p.end();
}

// Reach-in drinks coolers with glass doors, back against z = 0.
export function fridgeWall(ib, x, z, a, w, h = 2.1, d = 0.72, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, hw = w / 2;
  const body = o.col || '#f2f2f0';
  ib.m(L.PAINT).hex(body);
  mb.box(-hw, 0, 0, hw, h, d, { sides: 10 });
  mb.box(-hw, 0, d - 0.03, hw, 0.32, d, { sides: 4, top: false });
  // lit header
  ib.m(L.WHITE, 0.7, F_ALWAYS).hex(o.header || '#dff0ff');
  mb.box(-hw, h - 0.26, d - 0.03, hw, h, d, { sides: 4, top: false });
  // the lit cabinet behind the glass
  ib.m(L.WHITE, 0.55, F_ALWAYS).hex('#e4eef4');
  faceZ(mb, -hw + 0.03, 0.32, hw - 0.03, h - 0.26, 0.04, 0, 0, 1, 1);
  ib.m(L.PAINT).hex('#c8ccd0');
  mb.wall(-hw + 0.03, d - 0.03, -hw + 0.03, 0.04, 0.32, h - 0.26, 0, 0, 1, 1);
  mb.wall(hw - 0.03, 0.04, hw - 0.03, d - 0.03, 0.32, h - 0.26, 0, 0, 1, 1);
  const n = Math.max(3, Math.round((h - 0.58) / 0.3)), sh = (h - 0.58) / n, kind = o.kind || (o.goods === undefined ? 'drinks' : KIND(o.goods));
  mb.half = true; ib.lod = 1;
  for (let k = 0; k < n; k++) {
    const y = 0.32 + k * sh, low = k === 0 && kind === 'drinks';
    ib.m(L.METAL).hex('#c8ccd0'); mb.box(-hw + 0.03, y, 0.06, hw - 0.03, y + 0.014, d - 0.085, { sides: 4, bottom: true });
    tags(ib, -hw + 0.03, hw - 0.03, y + 0.016, d - 0.08, 0, 0.032, rng.next());
    ib.lit = 0.17 + 0.05 * k / n; W.stock(ib, low ? ['bottle', 'bottle', 'milk'] : kind === 'drinks' && k === n - 1 ? ['can', 'can', 'can', 'bottle'] : kind, -hw + 0.035, hw - 0.035, y + 0.014, d - 0.1, sh - 0.016, { pal: o.pal, deep: d - 0.12 }); ib.lit = 0;
  }
  mb.half = false; ib.lod = 0;
  // light tubes down both sides of every door
  ib.m(L.WHITE, 1.5, F_ALWAYS).hex('#eef6ff'); for (let i = 0, m = Math.max(1, Math.round(w / 0.64)); i <= m; i++) { const xx = Math.min(hw - 0.05, Math.max(-hw + 0.05, -hw + i * w / m)); mb.box(xx - 0.011, 0.34, d - 0.052, xx + 0.011, h - 0.28, d - 0.036, { sides: 15, top: false }); }
  // door frames and handles
  const nd = Math.max(1, Math.round(w / 0.64)), dw = w / nd;
  ib.m(L.METAL).hex(o.frame || '#2a2c30');
  for (let i = 0; i <= nd; i++) {
    const xx = -hw + i * dw;
    mb.box(Math.max(-hw, xx - 0.025), 0.32, d - 0.035, Math.min(hw, xx + 0.025), h - 0.26, d, { sides: 15, top: false });
  }
  ib.m(L.METAL).hex('#d0d0cc');
  for (let i = 0; i < nd; i++) { const xx = -hw + i * dw + dw - 0.07; mb.box(xx - 0.012, 0.9, d, xx + 0.012, 1.6, d + 0.04, { sides: 15, bottom: true }); }
  ib.gl.mat(0).hex('#dce8ee').alpha(0.16);
  faceZ(ib.gl, -hw + 0.03, 0.32, hw - 0.03, h - 0.26, d - 0.018, 0, 0, 1, 1);
  p.solid(-hw, 0, 0, hw, h, d);
  p.take(-hw, 0, hw, d);
  p.emitter('fridge', 0, 1.2, d);
  p.item(0, 1.2, d + 0.3, { label: 'Look in the cooler', text: o.text || 'Rows of cold tea, coffee cans, sodas and water. The compressor hums.', r: Math.max(1.2, hw) });
  if (o.light !== false) p.light(0, h - 0.45, d + 0.35, '#e6f2ff', 0.9, 3.5);
  p.end();
}

// Chest freezer with a sliding glass lid (ice cream)
export function freezerChest(ib, x, z, a, w = 1.5, d = 0.75) {
  const p = ib.at(x, z, a), mb = ib.mb, hw = w / 2, h = 0.85;
  ib.m(L.PAINT).hex('#f0f0ee');
  mb.box(-hw, 0, 0, hw, h, d, { sides: 15, top: false });
  ib.m(L.METAL).hex('#b8bcc0');
  mb.box(-hw, h - 0.04, 0, hw, h, 0.04).box(-hw, h - 0.04, d - 0.04, hw, h, d).box(-hw, h - 0.04, 0, -hw + 0.04, h, d).box(hw - 0.04, h - 0.04, 0, hw, h, d);
  // wire baskets of ice cream, lying as they fell
  ib.m(L.WHITE, 0.3, F_ALWAYS).hex('#dfe9f0'); mb.quad(-hw + 0.04, h - 0.3, d - 0.04, hw - 0.04, h - 0.3, d - 0.04, hw - 0.04, h - 0.3, 0.04, -hw + 0.04, h - 0.3, 0.04);
  ib.lit = 0.14; for (let i = 0, m = Math.max(2, Math.round((w - 0.1) / 0.32)); i < m; i++) { const cx = -hw + 0.05 + (w - 0.1) * (i + 0.5) / m, cw = (w - 0.1) / m, k = ib.rng.pick([5, 6, 15, 7, 3]), t = ib.rng.int(0, 2); for (let j = 0; j < 4; j++) for (let q = 0; q < 2; q++) W.flatPack(ib, cx + (q - 0.5) * cw * 0.48, h - 0.27 + ((j + q) % 2) * 0.025, 0.12 + j * (d - 0.2) / 3.4, cw * 0.44, 0.13, t === 2 ? k + q : k, ib.rng.range(-0.3, 0.3)); ib.m(L.METAL, 0, F_GLASS).hex('#c8ccd0'); if (i) for (const yy of [h - 0.08, h - 0.17]) mb.rod(cx - cw / 2, yy, 0.05, cx - cw / 2, yy, d - 0.05, 0.004, 0.004, 5, false); } ib.lit = 0;
  ib.gl.mat(0).hex('#dce8ee').alpha(0.2);
  ib.gl.quad(-hw + 0.04, h - 0.01, d - 0.04, hw - 0.04, h - 0.01, d - 0.04, hw - 0.04, h - 0.01, 0.04, -hw + 0.04, h - 0.01, 0.04);
  p.solid(-hw, 0, 0, hw, h, d);
  p.take(-hw, 0, hw, d);
  p.emitter('fridge', 0, 0.6, d / 2);
  p.item(0, 0.9, d / 2, { label: 'Look in the freezer', text: 'Ice lollies, cups of vanilla and matcha, a bag of ice.' });
  p.end();
}

// A counter, back at z = 0, the customer side at z = d. o: { top, topCol, front, frontCol, h, kick }
export function counter(ib, x, z, a, w, d = 0.6, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, hw = w / 2, h = o.h ?? 0.95; p.counter(w, d);
  ib.m(o.front ?? L.PAINT).hex(o.frontCol || '#e8e4dc');
  mb.box(-hw, 0.08, 0.02, hw, h - 0.04, d - 0.04, { sides: 15, top: false });
  ib.m(L.PAINT).hex(o.kick || '#3a3a3a');
  mb.box(-hw + 0.02, 0, 0.06, hw - 0.02, 0.08, d - 0.08, { sides: 15, top: false });
  ib.m(o.top ?? L.WOOD).hex(o.topCol || '#8a6a4a');
  mb.box(-hw - 0.02, h - 0.04, 0, hw + 0.02, h, d + 0.03, { sides: 15, bottom: true });
  p.solid(-hw - 0.02, 0, 0, hw + 0.02, h, d + 0.03);
  p.take(-hw - 0.02, 0, hw + 0.02, d + 0.03);
  p.end();
  return h;
}

// A lit glass display counter (cakes, cosmetics, hot snacks, watches). kind: 'cake' | 'beauty' | 'hot' | 'jewel'
export function displayCase(ib, x, z, a, w, d = 0.6, kind = 'cake') {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, hw = w / 2, h = 1.05, base = kind === 'hot' ? 0.9 : 0.55;
  ib.m(L.PAINT).hex(kind === 'beauty' || kind === 'jewel' ? '#f4f2ee' : '#3a3632');
  mb.box(-hw, 0, 0, hw, base, d, { sides: 15 });
  ib.m(L.METAL).hex('#c8c8c4');
  mb.box(-hw, base, 0, -hw + 0.03, h, d).box(hw - 0.03, base, 0, hw, h, d);
  mb.box(-hw, h - 0.025, 0, hw, h, d, { sides: 15, bottom: true });
  const warm = kind === 'hot' || kind === 'cake';
  ib.m(L.WHITE, 0.95, F_ALWAYS).hex(warm ? '#fff0d0' : '#f4f8ff');
  mb.box(-hw + 0.03, h - 0.045, 0.05, hw - 0.03, h - 0.025, d - 0.05, { sides: 0, bottom: true, top: false });
  // what lies in it, on one or two shelves of glass, each with its little sign
  const C = { key: '', name: kind, c: {} }, x0 = -hw + 0.05, x1 = hw - 0.05; ib.m(L.PAINT).hex(kind === 'jewel' ? '#3a2c34' : '#f1ece2'); mb.box(-hw + 0.03, base, 0.02, hw - 0.03, base + 0.018, d - 0.02, { sides: 4 });
  if (kind === 'hot') FILL.hot(ib, C, x0, x1, base + 0.02, d); else if (kind === 'cake') { FILL.cake(ib, C, x0, x1, base + 0.02, d); FILL[rng.pick(['choc', 'donut', 'cake'])](ib, C, x0, x1, base + 0.262, d - 0.12, 1); }
  else for (let k = 0; k < 2; k++) { const y = base + (k ? 0.262 : 0.02), dd = d - k * 0.12; if (kind === 'beauty') W.stock(ib, 'care', x0, x1, y, dd - 0.06, 0.2); else for (let xx = x0 + 0.07; xx < x1 - 0.05; xx += 0.15) { if (rng.chance(0.55)) W.watch(ib, xx, y, dd - 0.16, rng); else W.jewel(ib, xx, y, dd - 0.17, rng, undefined, '#e8e0d2'); tag(ib, xx, y, dd - 0.06); } }
  if (kind !== 'hot') { ib.gl.mat(0).hex('#dcecf0').alpha(0.3); ib.gl.box(-hw + 0.03, base + 0.25, 0.03, hw - 0.03, base + 0.258, d - 0.12); } else for (let k = 0; k < 3; k++) tag(ib, x0 + (k + 0.5) * (x1 - x0) / 3, base + 0.02, d - 0.03);
  ib.gl.mat(0).hex('#e8f0f4').alpha(0.14);
  faceZ(ib.gl, -hw + 0.03, base, hw - 0.03, h - 0.025, d - 0.01, 0, 0, 1, 1);
  ib.gl.quad(hw - 0.03, base, d - 0.01, hw - 0.03, base, 0.01, hw - 0.03, h - 0.025, 0.01, hw - 0.03, h - 0.025, d - 0.01);
  ib.gl.quad(-hw + 0.03, base, 0.01, -hw + 0.03, base, d - 0.01, -hw + 0.03, h - 0.025, d - 0.01, -hw + 0.03, h - 0.025, 0.01);
  p.solid(-hw, 0, 0, hw, h, d);
  p.take(-hw, 0, hw, d);
  const T = { cake: 'Cakes in neat rows: shortcake, chestnut, a lemon tart.', hot: 'Fried chicken, croquettes and steamed buns under a warm lamp.', beauty: 'Lipsticks and little glass bottles, arranged by colour.', jewel: 'Watches and rings on velvet. Nothing has a price tag.' };
  p.item(0, 1.0, d + 0.3, { label: 'Look in the case', text: T[kind] });
  p.end();
}

// Till on a counter top at height y (part frame on the floor)
export function register(ib, x, z, a, y) {
  const p = ib.at(x, z, a, ib.r.y0 + y), mb = ib.mb;
  ib.m(L.PAINT).hex('#2a2c30');
  mb.box(-0.18, 0, 0.05, 0.18, 0.12, 0.4);
  mb.box(-0.13, 0.12, 0.1, 0.13, 0.36, 0.14);
  ib.m(L.WHITE, 1.1, F_ALWAYS).hex('#a8d0f0');
  faceZ(mb, -0.11, 0.15, 0.11, 0.33, 0.141, 0, 0, 1, 1);
  ib.m(L.PAINT).hex('#e8e8e4');
  mb.box(0.2, 0, 0.1, 0.34, 0.14, 0.32);
  p.end();
}

// ---------------------------------------------------------------- seating and tables
// small clutter on a table top at height h: cups, a menu stand, condiments, a napkin box
export function tableTop(ib, x, z, h, kind = 'cafe') {
  const rng = ib.rng, p = ib.at(x, z, rng.int(0, 3) * PI / 2, ib.r.y0 + h), mb = ib.mb;
  if (kind === 'cafe') {
    ib.m(L.WHITE_GLOSS).hex('#f4f2ee');
    if (rng.chance(0.6)) { mb.cyl(-0.12, 0, 0.05, 0.075, 0.075, 0.008, 10, 1); mb.cyl(-0.12, 0.008, 0.05, 0.04, 0.035, 0.07, 8, 1); }
    ib.m(L.PAINT).hex('#3a2a20');
    mb.box(0.08, 0, -0.05, 0.14, 0.12, -0.03);
  } else if (kind === 'ramen' || kind === 'diner') {
    ib.m(L.PAINT).hex('#c83028'); mb.cyl(0.1, 0, -0.06, 0.025, 0.025, 0.11, 6, 1);
    ib.m(L.PAINT).hex('#e8e0c8'); mb.cyl(0.16, 0, -0.06, 0.022, 0.022, 0.09, 6, 1);
    ib.m(L.WOOD).hex('#a87a4a'); mb.box(-0.2, 0, -0.1, -0.05, 0.12, -0.03);
    ib.m(L.METAL).hex('#c8c8c8'); mb.cyl(-0.02, 0, 0.08, 0.05, 0.05, 0.18, 8, 1);
  } else if (kind === 'bar') {
    ib.m(L.WHITE_GLOSS).hex('#c8b070'); mb.cyl(0, 0, 0, 0.035, 0.035, 0.1, 8, 1);
    ib.m(L.METAL).hex('#3a3a3a'); mb.cyl(0.15, 0, 0.05, 0.06, 0.06, 0.02, 10, 1);
  } else if (kind === 'izakaya') {
    ib.m(L.WHITE_GLOSS).hex('#e8d8a0'); mb.cyl(-0.1, 0, 0.02, 0.04, 0.035, 0.14, 8, 1);
    ib.m(L.WHITE_GLOSS).hex('#f4f2ee'); mb.cyl(0.1, 0, 0, 0.09, 0.07, 0.02, 10, 1);
    ib.m(L.WOOD).hex('#c8a070'); mb.box(0.18, 0.025, -0.1, 0.2, 0.03, 0.12);
  }
  p.end();
}

// ---------------------------------------------------------------- lighting
// Ceiling panel light (fluorescent / LED) w x d centred at (x, z)
export function panel(ib, x, z, w, d, o = {}) {
  const r = ib.r, p = ib.at(x, z, 0, r.y1), mb = ib.mb, hw = w / 2, hd = d / 2;
  ib.m(L.METAL).hex('#d8d8d4');
  mb.box(-hw - 0.03, -0.03, -hd - 0.03, hw + 0.03, 0, hd + 0.03, { sides: 15, top: false, bottom: true });
  const t = ib.tb('lamps');
  t.mat(L.WHITE, o.glow ?? 2.0, F_ALWAYS, 0).hex(o.col || '#f4f8ff');
  t.flat(-hw, -hd, hw, hd, -0.032, 1, true);
  const L1 = o.light === false ? null : p.light(0, -0.25, 0, o.col || '#f4f8ff', o.i ?? 1.6, o.range ?? 6, { grp: o.grp });
  p.end();
  return L1;
}
export function downlight(ib, x, z, col = '#fff4e0') {
  const r = ib.r, p = ib.at(x, z, 0, r.y1), mb = ib.mb;
  ib.m(L.METAL).hex('#e8e8e4');
  mb.cyl(0, -0.012, 0, 0.09, 0.09, 0.012, 10, 2);
  const t = ib.tb('lamps');
  t.mat(L.WHITE, 2.4, F_ALWAYS, 0).hex(col).cyl(0, -0.016, 0, 0.065, 0.065, 0.004, 10, 2);
  p.end();
}
// a strip of tube light under a shelf / along a cornice (always on)
export function tube(ib, x0, x1, y, z, col = '#f4f8ff', glow = 1.8) {
  const mb = ib.mb;
  ib.m(L.WHITE, glow, F_ALWAYS).hex(col);
  mb.box(Math.min(x0, x1), y, z - 0.015, Math.max(x0, x1), y + 0.03, z + 0.015);
}

// ---------------------------------------------------------------- decoration
// A framed print / poster / menu on a wall plane facing +z of a part frame at (x, z, a)
export function wallPoster(ib, x, z, a, y, w, kind = 'poster', o = {}) {
  ib.at(x, z, a);
  let h;
  const n = ib.v && ib.v.real && ib.v.br && ib.v.br.n, own = n && (kind === 'poster' || o.sign === 'poster') && adOf(n, o.h ? ['billboard', 'adt'] : ['adt', 'adv', 'billboard']);
  if (own) { h = Math.min(w / own.aspect, 1.05); if (w > h * own.aspect) w = h * own.aspect; const g = (o.sign ? o.glow || 0 : 0) || 0.06; signZ(ib, 'adt', 0, o.sign ? y : y - h / 2, 0.012, w, h, g, false, own); }
  else if (o.sign) { const e = signZ(ib, o.sign, -w / 2 + w / 2, y, 0.012, w, o.h, o.glow || 0); h = e ? (o.h ?? w / e.aspect) : 0; }
  else { const e = pickE(ib.rng, DEC[kind]); h = o.h ?? (e ? w / e.aspect : w * 1.4); if (e) { ib.dm.mat(0, 0, 0, 1).white(); faceZ(ib.dm, -w / 2, y - h / 2, w / 2, y + h / 2, 0.012, e.u0, e.v0, e.u1, e.v1); } }
  if (o.frame) {
    ib.m(L.PAINT).hex(o.frame);
    const yy0 = o.sign ? y : y - h / 2, yy1 = yy0 + h, f = 0.025;
    ib.mb.box(-w / 2 - f, yy0 - f, 0, w / 2 + f, yy0, 0.02).box(-w / 2 - f, yy1, 0, w / 2 + f, yy1 + f, 0.02);
    ib.mb.box(-w / 2 - f, yy0, 0, -w / 2, yy1, 0.02).box(w / 2, yy0, 0, w / 2 + f, yy1, 0.02);
  }
  ib.home();
}

// Menu: wooden strips (izakaya, ramen) or a printed board (diner), facing +z at height y
export function menuWall(ib, x, z, a, y, w, kind = 'strips') {
  ib.at(x, z, a);
  const mb = ib.mb;
  if (kind === 'strips') { ib.m(L.I_MENU).hex('#ffffff'); const u0 = ib.rng.range(0, 3); faceZ(mb, -w / 2, y, w / 2, y + 0.55, 0.012, u0, 0.5, u0 + w * 0.9, 1); }
  else { ib.m(L.I_MENU).hex('#ffffff'); faceZ(mb, -w / 2, y, w / 2, y + w * 0.5, 0.012, 0, 0, 1, 0.5); ib.m(L.WOOD).hex('#3a2a1a'); mb.box(-w / 2 - 0.03, y - 0.03, 0, w / 2 + 0.03, y, 0.03).box(-w / 2 - 0.03, y + w * 0.5, 0, w / 2 + 0.03, y + w * 0.5 + 0.03, 0.03); }
  ib.home();
}

// Wall clock
export function clock(ib, x, z, a, y) {
  ib.at(x, z, a);
  ib.m(L.PAINT).hex('#f4f2ee');
  discZ(ib.mb, 0, y, 0.03, 0.15, 16);
  ib.m(L.PAINT).hex('#202020');
  ringZ(ib.mb, 0, y, 0.031, 0.14, 0.155, 16);
  ib.mb.box(-0.004, y, 0.032, 0.004, y + 0.1, 0.036).box(0, y - 0.004, 0.032, 0.07, y + 0.004, 0.036);
  ib.home();
}

// Electrical fixtures on a wall plane facing +z of a part frame: switch plate (and the item
// that switches the room's lights), outlets, a thermostat
export function lightSwitch(ib, x, z, a, grp = 'main') {
  const p = ib.at(x, z, a), mb = ib.mb;
  ib.m(L.PAINT).hex('#f4f2ec');
  mb.box(-0.045, 1.15, 0, 0.045, 1.27, 0.012);
  ib.m(L.PAINT).hex('#e4e2dc');
  mb.box(-0.02, 1.19, 0.012, 0.02, 1.23, 0.02);
  p.item(0, 1.2, 0.2, { label: 'Light switch', act: 'switch', grp, r: 0.9 });
  p.end();
}
export function outlet(ib, x, z, a, y = 0.3) {
  ib.at(x, z, a);
  ib.m(L.PAINT).hex('#f0eee8');
  ib.mb.box(-0.035, y - 0.05, 0, 0.035, y + 0.05, 0.01);
  ib.m(L.PAINT).hex('#3a3a3a');
  ib.mb.box(-0.012, y + 0.01, 0.01, 0.012, y + 0.025, 0.012).box(-0.012, y - 0.025, 0.01, 0.012, y - 0.01, 0.012);
  ib.home();
}
// wall-mounted air conditioner near the ceiling
export function airCon(ib, x, z, a) {
  const r = ib.r, p = ib.at(x, z, a), mb = ib.mb, y = r.y1 - r.y0 - 0.45;
  ib.m(L.PAINT).hex('#f2f2ee');
  mb.rbox(-0.42, y, 0, 0.42, y + 0.28, 0.22, 0.04, 2, 0.02, true);
  ib.m(L.PAINT).hex('#c8c8c4');
  mb.box(-0.38, y + 0.02, 0.2, 0.38, y + 0.05, 0.225);
  ib.m(L.WHITE, 1.5, F_ALWAYS).hex('#60d0ff');
  mb.box(0.3, y + 0.12, 0.222, 0.32, y + 0.135, 0.226);
  p.emitter('aircon', 0, y, 0.2);
  p.end();
}
// green running-man exit sign over a door (inside), at local (x, z) facing a
export function exitSign(ib, x, z, a, y) {
  ib.at(x, z, a);
  ib.m(L.PAINT).hex('#e8e8e4');
  ib.mb.box(-0.2, y, 0, 0.2, y + 0.14, 0.05);
  ib.m(L.WHITE, 2.2, F_ALWAYS).hex('#30c060');
  faceZ(ib.mb, -0.18, y + 0.015, 0.18, y + 0.125, 0.051, 0, 0, 1, 1);
  ib.home();
}
export function smokeDetector(ib, x, z) {
  const r = ib.r, p = ib.at(x, z, 0, r.y1);
  ib.m(L.PAINT).hex('#f4f4f0');
  ib.mb.cyl(0, -0.035, 0, 0.065, 0.07, 0.035, 10, 2);
  p.end();
}
export function extinguisher(ib, x, z, a) {
  const p = ib.at(x, z, a), mb = ib.mb;
  ib.m(L.PAINT).hex('#c82820');
  mb.cyl(0, 0.05, 0.1, 0.08, 0.08, 0.5, 10, 1);
  ib.m(L.PAINT).hex('#202020');
  mb.box(-0.03, 0.55, 0.07, 0.03, 0.62, 0.13);
  p.end();
}
// a stack of cardboard boxes (storage, back rooms)
export function boxes(ib, x, z, a, n = 3) {
  const rng = ib.rng, p = ib.at(x, z, a), mb = ib.mb;
  let y = 0;
  for (let k = 0; k < n; k++) {
    const w = rng.range(0.35, 0.6), d = rng.range(0.3, 0.5), h = rng.range(0.25, 0.4), ox = rng.range(-0.05, 0.05);
    ib.m(L.PAINT).hex(rng.pick(['#b8925a', '#a8844e', '#c4a070', '#9a7a48']));
    mb.box(ox - w / 2, y, 0, ox + w / 2, y + h, d, { sides: 15 });
    ib.m(L.PAINT).hex('#d8c8a0');
    mb.box(ox - 0.03, y + h, 0, ox + 0.03, y + h + 0.002, d, { sides: 0 });
    y += h;
  }
  p.solid(-0.3, 0, 0, 0.3, y, 0.5);
  p.take(-0.3, 0, 0.3, 0.5);
  p.end();
}
export function trashBin(ib, x, z, col = '#3a3a3a') {
  const p = ib.at(x, z, 0), mb = ib.mb;
  ib.m(L.PAINT).hex(col);
  mb.cyl(0, 0, 0, 0.15, 0.17, 0.5, 10, 1);
  ib.m(L.PAINT).hex('#202020');
  mb.cyl(0, 0.5, 0, 0.17, 0.17, 0.03, 10, 1);
  p.take(-0.2, -0.2, 0.2, 0.2);
  p.end();
}
export function umbrellaStand(ib, x, z, a) {
  const rng = ib.rng, p = ib.at(x, z, a), mb = ib.mb;
  ib.m(L.METAL).hex('#8a8a86');
  mb.box(-0.2, 0, 0, 0.2, 0.45, 0.2, { sides: 15, top: false });
  for (let k = 0; k < rng.int(1, 4); k++) {
    ib.m(L.PAINT).hex(rng.pick(['#f4f4f0', '#202020', '#2a4a8a', '#8a2a2a']));
    mb.cyl(-0.12 + k * 0.08, 0.1, 0.1, 0.025, 0.04, 0.75, 6, 1);
  }
  p.end();
}

// ---------------------------------------------------------------- shop goods
// Tall mirror on a wall, facing +z
export function mirror(ib, x, z, a, w = 0.6, h = 1.7, y = 0.15) {
  const p = ib.at(x, z, a), mb = ib.mb;
  ib.m(L.WOOD).hex('#3a2a20');
  mb.box(-w / 2 - 0.04, y - 0.04, 0, w / 2 + 0.04, y + h + 0.04, 0.025);
  ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#a8b4b8');
  faceZ(mb, -w / 2, y, w / 2, y + h, 0.027, 0, 0, 1, 1);
  p.item(0, 1.4, 0.5, { label: 'Mirror', text: 'You check your hair. Good enough.', r: 0.9 });
  p.end();
}

// Fitting room: a curtained booth, back at z = 0
export function fittingRoom(ib, x, z, a, w = 1.0, d = 1.1, col = '#6a5a4a') {
  const p = ib.at(x, z, a), mb = ib.mb, hw = w / 2, h = 2.1;
  ib.m(L.PAINT).hex('#e8e4dc');
  mb.box(-hw - 0.04, 0, 0, -hw, h, d, { sides: 15 }).box(hw, 0, 0, hw + 0.04, h, d, { sides: 15 });
  ib.m(L.METAL).hex('#c8c8c4');
  mb.box(-hw, h - 0.03, d - 0.02, hw, h, d, { sides: 15, bottom: true });
  ib.m(L.PAINT).hex(col);
  for (let xx = -hw; xx < hw - 0.02; xx += 0.08) mb.box(xx, 0.08, d - 0.05 + ((xx * 37) % 2 > 0.5 ? 0.02 : 0), xx + 0.085, h - 0.05, d - 0.01, { sides: 15 });
  p.solid(-hw - 0.04, 0, 0, hw + 0.04, h, d);
  p.take(-hw - 0.04, 0, hw + 0.04, d + 0.4);
  p.item(0, 1.2, d + 0.3, { label: 'Fitting room', text: 'A small stool, a hook, a mirror. The curtain sticks a little.', r: 0.9 });
  p.end();
}

// Bookshelf, back at z = 0
export function bookshelf(ib, x, z, a, w, h = 1.8, d = 0.32, o = {}) {
  const rng = ib.rng, p = ib.at(x, z, a), mb = ib.mb, hw = w / 2;
  ib.m(L.WOOD).hex(o.col || '#6a4a30');
  mb.box(-hw, 0, 0, hw, h, 0.02, { sides: 15 });
  mb.box(-hw, 0, 0, -hw + 0.025, h, d, { sides: 15 }).box(hw - 0.025, 0, 0, hw, h, d, { sides: 15 });
  mb.box(-hw, h - 0.025, 0, hw, h, d, { sides: 15 });
  const n = Math.max(2, Math.round(h / 0.36)), sh = (h - 0.05) / n;
  for (let k = 0; k < n; k++) {
    const y = 0.03 + k * sh;
    ib.m(L.WOOD).hex(o.col || '#6a4a30');
    mb.box(-hw + 0.025, y - 0.025, 0.02, hw - 0.025, y, d, { sides: 4 });
    if (o.sparse && rng.chance(0.35)) continue;
    const kind = o.kind || KIND(o.goods ?? L.I_BOOKS, o.goods === L.I_GOODS ? 3 : undefined), gap = sh - 0.03; mb.half = true;
    if (kind !== 'spines') W.stock(ib, kind, -hw + 0.03, hw - 0.03, y, d - 0.03, gap, { sparse: o.sparse, deep: d - 0.05 });
    else { const cut = rng.chance(0.3) && w > 0.7 ? rng.range(0.3, 0.7) * w : w; spines(ib, -hw + 0.03, -hw + cut - 0.03, y, d - 0.04, Math.min(0.26, gap), rng, { ...(rng.chance(0.35) ? { run: 8 } : {}), row: o.row }); if (cut < w) for (let q = -hw + cut + 0.08; q < hw - 0.1; q += 0.2) W.cover(ib, q, y, d - 0.08, 0.15, Math.min(0.21, gap), rng, 0.05, 0.014); }
    mb.half = false;
  }
  p.solid(-hw, 0, 0, hw, h, d);
  p.take(-hw, 0, hw, d);
  if (o.text !== false) p.item(0, 1.2, d + 0.35, { label: 'Look at the shelf', text: o.text || rng.pick(['Paperbacks with sun-faded spines, a dictionary, old manga.', 'Novels, travel guides and a photo album with nothing written in it.', 'Records and books packed tight. A cat figurine guards the end.']) });
  p.end();
}

// Vending machine (indoor), back at z = 0
export function vendingIn(ib, x, z, a) { machineIn(ib, x, z, a, ib.rng.int(0, 99999)); }

// Front-loading washer (or a stacked dryer pair), back at z = 0
export function washer(ib, x, z, a, kind = 'washer', o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, stack = kind === 'dryer', w = stack ? 0.78 : 0.68, hw = w / 2 - 0.005, d = 0.68, h = stack ? 1.9 : 1.02, acc = o.acc || '#2a7ad8';
  ib.m(L.PAINT).hex('#26262a'); mb.box(-hw + 0.03, 0, 0.02, hw - 0.03, 0.06, d - 0.05, { sides: 15, top: false });
  ib.m(L.PAINT, 0, F_GLASS).hex(o.col || '#f0f0ee'); mb.softBox(-hw, 0.05, 0, hw, h, d, 0.026, 63, 1, 1);
  const cells = stack ? [[0.08, 0.48, 0.27], [0.99, 1.39, 0.27]] : [[0.08, 0.46, 0.225]];
  for (const [y0, cy, r] of cells) {
    const top = stack ? y0 + 0.88 : h - 0.03; ib.m(L.PAINT).hex('#1c2024'); discZ(mb, 0, cy, d + 0.002, r, 20);
    // what is going round: a few soft lumps against the glass
    for (let k = 0; k < 6; k++) { const t = rng.range(-2.7, -0.4), q = r * rng.range(0.25, 0.68); ib.m(L.I_FABRIC).hex(rng.pick(['#e8e4dc', '#8aa8c8', '#c85a5a', '#f0d890', '#5a6a8a', '#a8c8a0', '#e8b0b8'])); mb.blob(Math.cos(t) * q, cy + Math.sin(t) * q * 0.9, d + 0.004, r * 0.34, r * 0.26, 0.012, 9, 5, 0.12, k); }
    latheZ(ib.gl.mat(0).hex('#c8dce4').alpha(0.2), 0, cy, [[r, d + 0.012], [r * 0.75, d + 0.04], [0.001, d + 0.052]], 20);
    ib.m(L.METAL, 0, F_GLASS).hex('#c8ccd0'); latheZ(mb, 0, cy, [[r + 0.052, d], [r + 0.05, d + 0.022], [r + 0.02, d + 0.034], [r, d + 0.026], [r - 0.012, d + 0.004]], 26); ib.m(L.PAINT).hex('#3a3e44'); mb.softBox(r + 0.012, cy - 0.05, d + 0.01, r + 0.05, cy + 0.05, d + 0.05, 0.012, 63, 1, 1);
    ib.m(L.PAINT).hex(acc); mb.softBox(-hw + 0.02, top - 0.14, d - 0.01, hw - 0.02, top - 0.02, d + 0.012, 0.012, 31, 1, 1); const on = rng.chance(0.5); ib.m(L.WHITE, on ? 1.5 : 0.3, F_ALWAYS).hex(on ? '#ff6a3a' : '#3a3230'); mb.quad(hw - 0.2, top - 0.105, d + 0.013, hw - 0.07, top - 0.105, d + 0.013, hw - 0.07, top - 0.055, d + 0.013, hw - 0.2, top - 0.055, d + 0.013);
    for (let k = 0; k < 3; k++) { ib.m(L.PAINT).hex(['#f4f4f0', '#f4f4f0', '#ffd24a'][k]); discZ(mb, -hw + 0.09 + k * 0.07, top - 0.08, d + 0.0135, 0.02, 12); } ib.m(L.METAL).hex('#1c1c1e'); mb.box(0.03, top - 0.1, d + 0.012, 0.036, top - 0.06, d + 0.014, { sides: 4 });
  }
  p.solid(-hw, 0, 0, hw, h, d); p.take(-hw, 0, hw, d); if (o.item !== false) p.item(0, 1.0, d + 0.4, { label: stack ? 'Start a dryer' : 'Start a washer', act: 'machine', r: 0.7, kind }); if (o.item !== false) p.emitter('washer', 0, 0.5, d); p.end();
}

// Arcade cabinet, back at z = 0 (screen toward +z). kind: 'video' | 'crane' | 'medal' | 'rhythm'
export function arcadeCab(ib, x, z, a, kind = 'video') {
  const rng = ib.rng, p = ib.at(x, z, a), mb = ib.mb;
  if (kind === 'crane') {
    const w = 0.95, hw = w / 2, d = 0.95, col = rng.pick(['#f078b0', '#4aa0f0', '#f4c838', '#6ad08a', '#f4f4f2', '#a878e8']), c2 = rng.pick(['#ffffff', '#ffe45a', '#ff8ac0']), lit = rng.pick(['#ffe0f0', '#e0f0ff', '#fff4c0']);
    ib.m(L.PAINT).hex('#26262a'); mb.rbox(-hw + 0.04, 0, 0.04, hw - 0.04, 0.06, d - 0.04, 0.08, 4, 0.004); ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(col); mb.rbox(-hw, 0.06, 0, hw, 0.84, d, 0.1, 5, 0.02, true); mb.rbox(-hw, 1.95, 0, hw, 2.2, d, 0.1, 5, 0.03, true);
    ib.m(L.WHITE, 1.7, F_ALWAYS).hex(lit); mb.softBox(-hw + 0.13, 2.0, d - 0.01, hw - 0.13, 2.15, d + 0.008, 0.02, 31, 1, 1); text(ib, rng.pick(['CATCH!', 'LUCKY CLAW', 'FLUFFY', 'PRIZE', 'GET IT!', 'POM POM']), 0, 2.035, d + 0.012, { glow: 0.2, col: shade(col, 0.55), face: 'round', size: 0.1, maxW: 0.6 });
    for (const [s, e] of [[-1, 0.06], [1, 0.06], [-1, d - 0.06], [1, d - 0.06]]) { ib.m(L.METAL, 0, F_GLASS).hex('#d8dadc'); mb.rod(s * (hw - 0.06), 0.84, e, s * (hw - 0.06), 1.96, e, 0.02, 0.02, 9, false); } ib.m(L.WHITE, 2.2, F_ALWAYS).hex(lit); for (const s of [-1, 1]) mb.rod(s * (hw - 0.095), 0.86, d - 0.1, s * (hw - 0.095), 1.94, d - 0.1, 0.008, 0.008, 6, false);
    ib.m(L.PAINT).hex('#e8f0f4'); mb.flat(-hw + 0.06, 0.06, hw - 0.06, d - 0.06, 0.845, 1); ib.m(L.PAINT).hex(shade(col, 1.1)); mb.quad(-hw + 0.07, 0.85, 0.065, hw - 0.07, 0.85, 0.065, hw - 0.07, 1.94, 0.065, -hw + 0.07, 1.94, 0.065);
    // a heap of soft toys with ears, one kind to a machine as often as not
    const one = rng.chance(0.5) ? rng.pick(['#f4d0e0', '#a0d8f0', '#f8e080', '#f4f0e8', '#d8a070']) : null; for (let k = 0; k < 20; k++) { const c = one || rng.pick(['#f4d0e0', '#a0d8f0', '#f8e080', '#c0e8a0', '#f4f0e8', '#e8a060', '#d0a0e8']), s = rng.range(0.075, 0.11), q = rng.range(-hw + 0.17, hw - 0.17), e = rng.range(0.17, d - 0.3), y = 0.84 + s * 0.85 + (k > 11 ? rng.range(0.08, 0.17) : 0); if (q < -0.12 && e > d - 0.42) continue; ib.m(L.I_PLUSH).hex(c); mb.blob(q, y, e, s, s * 0.9, s * 0.9, 9, 6, 0.04, k); for (const u of [-1, 1]) mb.blob(q + u * s * 0.55, y + s * 0.82, e, s * 0.3, s * 0.34, s * 0.16, 6, 4, 0, 1); ib.m(L.PAINT).hex('#2a2220'); for (const u of [-1, 1]) mb.blob(q + u * s * 0.32, y + s * 0.15, e + s * 0.86, 0.007, 0.009, 0.004, 5, 3, 0, 1); }
    ib.gl.mat(0).hex(col).alpha(0.3); ib.gl.box(-hw + 0.08, 0.85, d - 0.34, -0.14, 1.02, d - 0.09, { sides: 15 });
    // the gantry and its claw
    ib.m(L.METAL, 0, F_GLASS).hex('#c8ccd0'); mb.rod(-hw + 0.08, 1.9, 0.5, hw - 0.08, 1.9, 0.5, 0.012, 0.012, 7, false); ib.m(L.PAINT).hex(c2); mb.softBox(-0.03, 1.8, 0.42, 0.15, 1.93, 0.58, 0.03, 63, 1, 1); ib.m(L.METAL, 0, F_GLASS).hex('#e0e2e4'); mb.rod(0.06, 1.52, 0.5, 0.06, 1.8, 0.5, 0.01, 0.01, 7, false); mb.blob(0.06, 1.5, 0.5, 0.05, 0.035, 0.05, 11, 7, 0, 1); for (let k = 0; k < 3; k++) { const t = k * 2.094 + 0.5, c = Math.cos(t), s = Math.sin(t); mb.tube([[0.06 + c * 0.03, 1.49, 0.5 + s * 0.03], [0.06 + c * 0.1, 1.43, 0.5 + s * 0.1], [0.06 + c * 0.09, 1.34, 0.5 + s * 0.09], [0.06 + c * 0.035, 1.31, 0.5 + s * 0.035]], 0.008, 5); }
    ib.gl.mat(0).hex('#e8f0f4').alpha(0.13); faceZ(ib.gl, -hw + 0.06, 0.85, hw - 0.06, 1.95, d - 0.02, 0, 0, 1, 1); for (const s of [-1, 1]) { const q = s * (hw - 0.012); if (s > 0) ib.gl.quad(q, 0.85, d - 0.06, q, 0.85, 0.06, q, 1.95, 0.06, q, 1.95, d - 0.06); else ib.gl.quad(q, 0.85, 0.06, q, 0.85, d - 0.06, q, 1.95, d - 0.06, q, 1.95, 0.06); }
    // the panel: a stick, two lit buttons, the coin slot, the chute
    ib.m(L.PAINT).hex('#f4f4f2'); mb.softBox(-0.28, 0.78, d - 0.03, 0.34, 0.87, d + 0.15, 0.03, 63, 1, 1); ib.m(L.METAL).hex('#3a3c40'); mb.rod(-0.17, 0.86, d + 0.07, -0.17, 0.94, d + 0.07, 0.006, 0.006, 6, false); ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#d8202a'); mb.blob(-0.17, 0.955, d + 0.07, 0.022, 0.022, 0.022, 10, 7, 0, 1); for (const [q, c] of [[0.02, '#ff5a5a'], [0.14, '#4ab0ff']]) { ib.m(L.WHITE, 1.4, F_ALWAYS).hex(c); mb.lathe(q, 0.868, d + 0.07, [[0.034, 0], [0.032, 0.014], [0.001, 0.018]], 14, { caps: 0 }); }
    ib.m(L.PAINT).hex('#1c1c20'); mb.softBox(-0.36, 0.22, d - 0.02, -0.06, 0.5, d + 0.006, 0.02, 31, 1, 1); ib.m(L.METAL, 0, F_GLASS).hex('#b8bcc0'); mb.softBox(0.16, 0.4, d - 0.01, 0.32, 0.66, d + 0.012, 0.01, 31, 1, 1); ib.m(L.WHITE, 1.2, F_ALWAYS).hex('#ffd24a'); mb.quad(0.2, 0.55, d + 0.013, 0.28, 0.55, d + 0.013, 0.28, 0.6, d + 0.013, 0.2, 0.6, d + 0.013);
    p.solid(-hw, 0, 0, hw, 2.2, d); p.take(-hw, 0, hw, d + 0.5); p.item(0, 1.0, d + 0.45, { label: 'Play the crane game', act: 'crane', r: 0.8 }); p.light(0, 1.8, d / 2, '#fff0f8', 0.5, 2.5); p.end(); return;
  }
  const wide = kind === 'medal', w = wide ? 1.2 : 0.75, hw = w / 2 - 0.01, d = 0.86, body = rng.pick(['#f0f0ee', '#26282e', '#f0f0ee', '#e8e4d8', '#d8303a', '#2a4a9a']), trim = rng.pick(['#e85a9a', '#3a9ae8', '#f4c020', '#5ac88a', '#8a5ae0']);
  ib.m(L.PAINT).hex('#1c1c20'); mb.box(-hw + 0.04, 0, 0.04, hw - 0.04, 0.05, 0.56, { sides: 15, top: false }); ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(body); mb.rbox(-hw + 0.02, 0.05, 0.02, hw - 0.02, 0.76, 0.6, 0.06, 4, 0.01); mb.softBox(-hw, 0.8, 0.0, hw, 1.68, 0.5, 0.07, 63, 1, 1); ib.m(L.PAINT).hex(trim); mb.softBox(-hw - 0.004, 0.72, 0.28, hw + 0.004, 0.84, d, 0.04, 63, 1, 1); for (const s of [-1, 1]) mb.softBox(s * hw - 0.012, 0.9, 0.06, s * hw + 0.012, 1.58, 0.44, 0.01, 63, 1, 1);
  ib.m(L.PAINT).hex('#141418'); mb.softBox(-hw + 0.045, 0.92, 0.47, hw - 0.045, 1.62, 0.508, 0.03, 31, 1, 1); const X0 = -hw + 0.09, X1 = hw - 0.09, Y0 = 0.97, Y1 = 1.57, Z = 0.51, g = rng.int(0, 3), px = (c, e, x0, y0, x1, y1, k = 1) => { ib.m(L.WHITE, e, F_ALWAYS).hex(c); const u = (t) => X0 + (X1 - X0) * t, v = (t) => Y0 + (Y1 - Y0) * t; mb.quad(u(x0), v(y0), Z + k * 0.0006, u(x1), v(y0), Z + k * 0.0006, u(x1), v(y1), Z + k * 0.0006, u(x0), v(y1), Z + k * 0.0006); };
  if (g === 0) { px('#0c1230', 1, 0, 0, 1, 1, 0); for (let i = 0; i < 12; i++) px('#8ac8ff', 1.4, rng.next() * 0.97, rng.next() * 0.97, 0, 0, 1); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { px(['#ff5a8a', '#5affb0', '#ffd24a'][j], 1.5, 0.12 + i * 0.16, 0.6 + j * 0.12, 0.21 + i * 0.16, 0.67 + j * 0.12); px(['#ff5a8a', '#5affb0', '#ffd24a'][j], 1.5, 0.145 + i * 0.16, 0.575 + j * 0.12, 0.185 + i * 0.16, 0.6 + j * 0.12); } px('#f4f8ff', 1.6, 0.44, 0.08, 0.56, 0.12); px('#f4f8ff', 1.6, 0.48, 0.12, 0.52, 0.18); px('#ff5a3a', 1.8, 0.495, 0.24, 0.505, 0.36); }
  else if (g === 1) { px('#4a78c8', 1, 0, 0.35, 1, 1, 0); px('#e8a05a', 1, 0, 0, 1, 0.35, 0); px('#f4d8a8', 1.2, 0.62, 0.62, 0.82, 0.86); px('#ffd83a', 1.5, 0.04, 0.9, 0.44, 0.95, 2); px('#ffd83a', 1.5, 0.66, 0.9, 0.96, 0.95, 2); for (const [q, c] of [[0.24, '#d8303a'], [0.68, '#2a4ad8']]) { px(c, 1.2, q, 0.3, q + 0.11, 0.55, 2); px('#f4c8a0', 1.2, q + 0.02, 0.55, q + 0.09, 0.64, 2); px('#2a2a30', 1, q, 0.14, q + 0.04, 0.3, 2); px('#2a2a30', 1, q + 0.07, 0.14, q + 0.11, 0.3, 2); px(c, 1.2, q + (q < 0.5 ? 0.1 : -0.12), 0.46, q + (q < 0.5 ? 0.23 : 0.01), 0.51, 2); } }
  else if (g === 2) { px('#201034', 1, 0, 0, 1, 1, 0); for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) if (j < 3 + ((i * 5) % 4)) px(['#ff4a6a', '#ffd23a', '#4ae08a', '#4ab0ff', '#c86aff'][rng.int(0, 4)], 1.3, 0.09 + i * 0.1, 0.05 + j * 0.095, 0.18 + i * 0.1, 0.135 + j * 0.095); px('#f4f4ff', 1.3, 0.76, 0.6, 0.94, 0.85); }
  else { px('#58b0f0', 1, 0, 0.5, 1, 1, 0); px('#5ab04a', 1, 0, 0, 1, 0.5, 0); ib.m(L.WHITE, 0.9, F_ALWAYS).hex('#5a5c64'); mb.quad(X0 + 0.02, Y0, Z + 0.001, X1 - 0.02, Y0, Z + 0.001, 0.03, (Y0 + Y1) / 2, Z + 0.001, -0.03, (Y0 + Y1) / 2, Z + 0.001); px('#d8202a', 1.4, 0.4, 0.08, 0.6, 0.2, 3); px('#1c1c20', 1, 0.38, 0.06, 0.45, 0.12, 4); px('#1c1c20', 1, 0.55, 0.06, 0.62, 0.12, 4); px('#ffffff', 1.4, 0.06, 0.88, 0.36, 0.94, 2); }
  ib.gl.mat(0).hex('#dfe8f0').alpha(0.1); ib.gl.quad(X0, Y0, 0.516, X1, Y0, 0.516, X1, Y1, 0.516, X0, Y1, 0.516);
  ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(body); mb.softBox(-hw, 1.7, 0.02, hw, 1.95, 0.46, 0.05, 63, 1, 1); ib.m(L.WHITE, 1.6, F_ALWAYS).hex(trim); mb.softBox(-hw + 0.05, 1.745, 0.45, hw - 0.05, 1.905, 0.467, 0.02, 31, 1, 1); text(ib, rng.pick(['STAR KITE', 'GEM DROP', 'IRON PALM', 'NIGHT LAP', 'TURBO OTTER', 'MOON RAID', 'PUZZLE PUDDING', 'DRAGON GATE']), 0, 1.79, 0.47, { glow: 1.2, col: '#ffffff', face: 'heavy', size: 0.095, maxW: w - 0.16 });
  for (const q of wide ? [-0.28, 0.28] : [0]) { ib.m(L.METAL).hex('#2a2c30'); mb.lathe(q - 0.2, 0.838, 0.68, [[0.045, 0], [0.04, 0.006]], 12); mb.rod(q - 0.2, 0.84, 0.68, q - 0.2, 0.92, 0.68, 0.006, 0.006, 6, false); ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#d8202a'); mb.blob(q - 0.2, 0.935, 0.68, 0.021, 0.021, 0.021, 10, 7, 0, 1); for (let k = 0; k < 6; k++) { ib.m(L.WHITE_GLOSS, 0.25, F_ALWAYS).hex(['#e83a3a', '#3a8ae8', '#f8d040', '#40d060', '#f4f4f0', '#e87ab8'][k]); mb.lathe(q - 0.05 + (k % 3) * 0.085, 0.838, 0.64 + Math.floor(k / 3) * 0.085 - (k % 3) * 0.012, [[0.026, 0], [0.025, 0.012], [0.001, 0.015]], 11, { caps: 0 }); } }
  ib.m(L.METAL, 0, F_GLASS).hex('#a8acb0'); mb.softBox(-0.09, 0.36, 0.59, 0.09, 0.6, 0.61, 0.008, 31, 1, 1); ib.m(L.WHITE, 1.2, F_ALWAYS).hex('#ff5a3a'); for (const s of [-1, 1]) mb.quad(s * 0.04 - 0.012, 0.5, 0.6115, s * 0.04 + 0.012, 0.5, 0.6115, s * 0.04 + 0.012, 0.54, 0.6115, s * 0.04 - 0.012, 0.54, 0.6115);
  p.solid(-hw, 0, 0, hw, 1.95, d); p.take(-hw, 0, hw, d + 0.6); p.item(0, 1.1, d + 0.4, { label: 'Play a credit', act: 'arcade', r: 0.75 }); const q = [p.lx(0, d + 0.4), p.lz(0, d + 0.4)]; p.end(); FN.stool(ib, q[0], q[1], a + PI, 0.48, '#c8ccd0', trim, 'round');
}

// Back bar: shelves of bottles lit from behind, a mirror strip, at height y0, back at z = 0
export function backBar(ib, x, z, a, w, h = 1.6, y0 = 0.9) {
  const rng = ib.rng, p = ib.at(x, z, a), mb = ib.mb, hw = w / 2;
  // lower cabinet
  ib.m(L.WOOD).hex('#3a2418');
  mb.box(-hw, 0, 0, hw, y0, 0.5, { sides: 15 });
  ib.m(L.METAL).hex('#a8a8a4');
  mb.box(-hw, y0 - 0.02, 0, hw, y0, 0.52, { sides: 15 });
  // shelves of bottles in front of a warm glowing panel
  ib.m(L.WHITE, 0.6, F_ALWAYS).hex('#ffcc88');
  faceZ(mb, -hw, y0 + 0.05, hw, y0 + h, 0.01, 0, 0, 1, 1);
  const n = 3, sh = (h - 0.1) / n;
  for (let k = 0; k < n; k++) {
    const y = y0 + 0.08 + k * sh;
    ib.m(L.METAL).hex('#c8d0d0');
    mb.box(-hw, y - 0.015, 0.02, hw, y, 0.26, { sides: 4 });
    mb.half = true; ib.lit = 0.07; W.stock(ib, 'liquor', -hw + 0.03, hw - 0.03, y, 0.2, sh, {}); ib.lit = 0; mb.half = false;
  }
  ib.m(L.WOOD).hex('#3a2418');
  mb.box(-hw - 0.04, y0 + h, 0, hw + 0.04, y0 + h + 0.08, 0.3, { sides: 15, bottom: true });
  p.solid(-hw, 0, 0, hw, y0 + h, 0.5);
  p.take(-hw, 0, hw, 0.5);
  p.item(0, 1.3, 0.9, { label: 'Look at the bottles', text: rng.pick(['Whisky, shochu, a dusty bottle of something green. Names you can\'t read in this light.', 'Rows of bottles glowing amber. A label hand-written: "do not touch — Master".']), r: Math.max(1.2, hw) });
  p.end();
}

// Speaker cabinet
export function speaker(ib, x, z, a, h = 1.2) {
  const p = ib.at(x, z, a), mb = ib.mb;
  ib.m(L.PAINT).hex('#151515');
  mb.box(-0.32, 0, 0, 0.32, h, 0.5, { sides: 15 });
  ib.m(L.PAINT).hex('#2a2a2a');
  for (let k = 0; k < Math.floor(h / 0.5); k++) { ringZ(mb, 0, 0.3 + k * 0.5, 0.505, 0.06, 0.2, 14); discZ(mb, 0, 0.3 + k * 0.5, 0.5, 0.06, 10); }
  p.solid(-0.32, 0, 0, 0.32, h, 0.5);
  p.take(-0.32, 0, 0.32, 0.5);
  p.emitter('bass', 0, h / 2, 0.5);
  p.end();
}

// Kitchenette along a wall, back at z = 0: sink, two-ring stove, cupboards, a kettle
export function kitchenette(ib, x, z, a, w = 1.8, o = {}) {
  const rng = ib.rng, p = ib.at(x, z, a), mb = ib.mb, hw = w / 2, d = 0.6, h = 0.85;
  ib.m(L.PAINT).hex(o.col || '#e8e4dc');
  mb.box(-hw, 0.1, 0, hw, h - 0.03, d - 0.02, { sides: 15 });
  ib.m(L.PAINT).hex('#3a3a3a');
  mb.box(-hw + 0.02, 0, 0.05, hw - 0.02, 0.1, d - 0.06, { sides: 15, top: false });
  ib.m(L.METAL, 0, F_GLASS).hex('#c8ccd0');
  mb.box(-hw, h - 0.03, 0, hw, h, d, { sides: 15, bottom: true });
  // sink
  ib.m(L.METAL, 0, F_GLASS).hex('#9aa0a4');
  mb.box(-hw + 0.15, h - 0.18, 0.12, -hw + 0.6, h - 0.002, d - 0.08, { sides: 0, top: true });
  ib.m(L.METAL).hex('#d8d8d8');
  mb.cyl(-hw + 0.38, h, 0.06, 0.015, 0.015, 0.3, 6, 1);
  mb.box(-hw + 0.37, h + 0.28, 0.06, -hw + 0.39, h + 0.3, 0.22);
  // stove
  ib.m(L.PAINT).hex('#202020');
  mb.box(hw - 0.6, h, 0.1, hw - 0.1, h + 0.06, d - 0.06, { sides: 15 });
  ib.m(L.METAL).hex('#4a4a4a');
  for (const xx of [hw - 0.47, hw - 0.23]) mb.cyl(xx, h + 0.06, 0.3, 0.08, 0.08, 0.01, 10, 1);
  // kettle or pot
  ib.m(L.METAL, 0, F_GLASS).hex(rng.pick(['#c8c8c8', '#d84a3a', '#2a2a2a']));
  mb.cyl(hw - 0.47, h + 0.07, 0.3, 0.09, 0.07, 0.17, 10, 1);
  // wall cupboards and a tiled splashback
  ib.m(L.I_TILE_WHITE).hex('#ffffff');
  faceZ(mb, -hw, h, hw, h + 0.6, 0.005, 0, 0, w / 0.6, 1);
  ib.m(L.PAINT).hex(o.col || '#e8e4dc');
  mb.box(-hw, h + 0.6, 0, hw, h + 1.3, 0.35, { sides: 15, bottom: true });
  ib.m(L.PAINT).hex('#b8b4ac');
  for (let xx = -hw + 0.3; xx < hw; xx += 0.6) mb.box(xx - 0.005, h + 0.62, 0.35, xx + 0.005, h + 1.28, 0.355);
  p.solid(-hw, 0, 0, hw, h, d);
  p.take(-hw, 0, hw, d);
  p.item(0, 1.0, d + 0.35, { label: 'Kitchen', text: rng.pick(['A kettle, two mugs upside down on a towel, a rice cooker with the light still on.', 'Dishes drying in a rack. A takeaway menu stuck on the fridge.']), r: 1.0 });
  p.end();
}

// Small fridge (apartments, back rooms)
export function smallFridge(ib, x, z, a, h = 1.4) {
  const p = ib.at(x, z, a), mb = ib.mb;
  ib.m(L.PAINT, 0, F_GLASS).hex(ib.rng.pick(['#f4f4f0', '#e8e8e0', '#3a3a3a', '#c8ccd0']));
  mb.rbox(-0.28, 0, 0, 0.28, h, 0.6, 0.03, 1, 0.02, true);
  ib.m(L.PAINT).hex('#b8b8b4');
  mb.box(-0.27, h * 0.62, 0.6, 0.27, h * 0.62 + 0.012, 0.61);
  mb.box(0.18, h * 0.3, 0.6, 0.21, h * 0.55, 0.64).box(0.18, h * 0.7, 0.6, 0.21, h * 0.9, 0.64);
  decalZ(ib, 'flyer', -0.05, h * 0.8, 0.611, 0.16);
  p.solid(-0.28, 0, 0, 0.28, h, 0.6);
  p.take(-0.28, 0, 0.28, 0.6);
  p.emitter('fridge', 0, h / 2, 0.6);
  p.end();
}

// A closed cupboard / wardrobe / shoe cabinet, back at z = 0
export function cabinet(ib, x, z, a, w, h, d, col = '#d8ccb8', o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, hw = w / 2;
  ib.m(o.layer ?? L.WOOD).hex(col);
  mb.box(-hw, 0, 0, hw, h, d, { sides: 15 });
  ib.m(L.PAINT).hex(o.line || '#8a7a68');
  const n = Math.max(1, Math.round(w / 0.45));
  for (let k = 1; k < n; k++) mb.box(-hw + (w / n) * k - 0.004, 0.04, d, -hw + (w / n) * k + 0.004, h - 0.04, d + 0.004);
  ib.m(L.METAL).hex('#b8b0a0');
  for (let k = 0; k < n; k++) { const xx = -hw + (w / n) * (k + 0.5) + (k % 2 ? -1 : 1) * (w / n) * 0.3; mb.box(xx - 0.01, h * 0.45, d, xx + 0.01, h * 0.55, d + 0.02); }
  p.solid(-hw, 0, 0, hw, h, d);
  p.take(-hw, 0, hw, d);
  if (o.text) p.item(0, Math.min(1.2, h), d + 0.35, { label: o.label || 'Open the cupboard', text: o.text });
  p.end();
}

// Mailboxes: a grid of small steel doors on a wall, back at z = 0
export function mailboxes(ib, x, z, a, cols = 4, rows = 3, y = 0.9) {
  const p = ib.at(x, z, a), mb = ib.mb, cw = 0.3, rh = 0.24, w = cols * cw;
  ib.m(L.METAL).hex('#8a8e92');
  mb.box(-w / 2, y, 0, w / 2, y + rows * rh, 0.3, { sides: 15, bottom: true });
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x0 = -w / 2 + i * cw + 0.015, y0 = y + j * rh + 0.015;
    ib.m(L.METAL).hex('#b8bcc0');
    mb.box(x0, y0, 0.3, x0 + cw - 0.03, y0 + rh - 0.03, 0.31);
    ib.m(L.PAINT).hex('#202020');
    mb.box(x0 + 0.03, y0 + rh - 0.08, 0.31, x0 + cw - 0.06, y0 + rh - 0.06, 0.313);
    ib.m(L.PAINT).hex('#f4f2ec');
    mb.box(x0 + 0.03, y0 + 0.03, 0.31, x0 + 0.12, y0 + 0.07, 0.313);
  }
  p.solid(-w / 2, y, 0, w / 2, y + rows * rh, 0.3);
  p.item(0, y + rows * rh / 2, 0.7, { label: 'Mailboxes', text: ib.rng.pick(['Flyers stick out of half of them. One is taped shut.', 'Name cards in small boxes. Pizza menus on the floor below.']), r: 0.9 });
  p.end();
}

// Steps between two floor heights along local +z (from z0 at y0 to z1 at y1), width x0..x1.
export function stairs(ib, x0, x1, z0, z1, y0, y1, o = {}) {
  const mb = ib.mb, n = Math.max(2, Math.round(Math.abs(y1 - y0) / 0.18)), dir = z1 > z0 ? 1 : -1, run = Math.abs(z1 - z0) / n;
  ib.m(o.layer ?? L.CONCRETE).hex(o.col || '#b8b4ac');
  for (let i = 0; i < n; i++) {
    const za = z0 + dir * run * i, zb = za + dir * run;
    const y = y0 + (y1 - y0) * (i + 1) / n;
    mb.box(x0, y - 0.18, Math.min(za, zb), x1, y, Math.max(za, zb), { sides: 15 });
    if (o.nosing) { ib.m(L.METAL).hex(o.nosing); mb.box(x0, y - 0.01, dir > 0 ? za : zb - 0.03, x1, y + 0.002, dir > 0 ? za + 0.03 : zb); ib.m(o.layer ?? L.CONCRETE).hex(o.col || '#b8b4ac'); }
  }
  // the underside: a sloped slab
  ib.m(L.PAINT).hex(o.under || '#d8d4cc');
  const ya = y0 - 0.2, yb = y1 - 0.2;
  if (dir > 0) mb.quad(x0, ya, z0, x1, ya, z0, x1, yb, z1, x0, yb, z1);
  else mb.quad(x1, ya, z0, x0, ya, z0, x0, yb, z1, x1, yb, z1);
  ib.ramp(x0, Math.min(z0, z1), x1, Math.max(z0, z1), y0, y1, dir > 0 ? '+z' : '-z', 0.45);
}
