// Furniture and fixtures for interiors. Each part is drawn in its own frame (IB.at): x across
// it (centred), z from its back (0) toward its front (+z, the side people use), y up from the
// floor it stands on. Parts register their colliders, seats, lights, sounds and the things the
// player can look at or use.
import { L } from '../../gfx/textures.js';
import { SIGNS } from '../../gfx/signs.js';
import { DEC } from '../../gfx/decals.js';
import { F_ALWAYS, F_GLASS } from '../../gfx/builder.js';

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
  const n = o.n ?? Math.max(3, Math.round((h - 0.2) / 0.36)), sh = (h - 0.14) / n;
  const goods = o.goods ?? L.I_GOODS, nb = o.bands ?? 4;
  for (let k = 0; k < n; k++) {
    const y = 0.12 + k * sh;
    ib.m(L.PAINT).hex(o.col || '#ecebe6');
    mb.box(-hw + 0.025, y, 0.03, hw - 0.025, y + 0.022, d - 0.005, { sides: 4 });
    if (o.empty || (o.sparse && rng.chance(0.3))) continue;
    const gh = Math.min(sh - 0.05, 0.42), [v0, v1] = band(o.band ?? rng.int(0, nb - 1), nb);
    const u0 = rng.range(0, 4);
    ib.m(goods).hex(o.tint || '#ffffff');
    faceZ(mb, -hw + 0.03, y + 0.022, hw - 0.03, y + 0.022 + gh, d - 0.05, u0, v0, u0 + w, v1);
    ib.m(L.PAINT).hex(o.goodsTop || '#8a8478');
    mb.box(-hw + 0.03, y + 0.022, 0.05, hw - 0.03, y + 0.022 + gh * 0.82, d - 0.05, { sides: 0 });
    // price rail
    ib.m(L.PAINT).hex('#f4f4f0');
    mb.box(-hw + 0.025, y - 0.03, d - 0.012, hw - 0.025, y + 0.02, d, { sides: 4, top: false });
  }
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
  ib.m(L.WHITE, 1.4, F_ALWAYS).hex(o.header || '#dff0ff');
  mb.box(-hw, h - 0.26, d - 0.03, hw, h, d, { sides: 4, top: false });
  // the lit cabinet behind the glass
  ib.m(L.WHITE, 0.55, F_ALWAYS).hex('#e4eef4');
  faceZ(mb, -hw + 0.03, 0.32, hw - 0.03, h - 0.26, 0.04, 0, 0, 1, 1);
  ib.m(L.PAINT).hex('#c8ccd0');
  mb.wall(-hw + 0.03, d - 0.03, -hw + 0.03, 0.04, 0.32, h - 0.26, 0, 0, 1, 1);
  mb.wall(hw - 0.03, 0.04, hw - 0.03, d - 0.03, 0.32, h - 0.26, 0, 0, 1, 1);
  const n = 5, sh = (h - 0.58) / n;
  for (let k = 0; k < n; k++) {
    const y = 0.32 + k * sh;
    ib.m(L.METAL).hex('#b8bcc0');
    mb.box(-hw + 0.03, y, 0.06, hw - 0.03, y + 0.015, d - 0.06, { sides: 4 });
    const [v0, v1] = band(rng.int(0, 3));
    ib.m(o.goods ?? L.I_DRINKS, 0.25, F_ALWAYS).hex('#ffffff');
    const u0 = rng.range(0, 4);
    faceZ(mb, -hw + 0.04, y + 0.015, hw - 0.04, y + 0.015 + sh * 0.82, d - 0.1, u0, v0, u0 + w, v1);
  }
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
  ib.m(L.I_GOODS, 0.3, F_ALWAYS).hex('#ffffff');
  mb.quad(-hw + 0.04, h - 0.25, d - 0.04, hw - 0.04, h - 0.25, d - 0.04, hw - 0.04, h - 0.25, 0.04, -hw + 0.04, h - 0.25, 0.04, 0, 0.5, w, 0.75);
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
  const p = ib.at(x, z, a), mb = ib.mb, hw = w / 2, h = o.h ?? 0.95;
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
  ib.m(L.WHITE, 1.2, F_ALWAYS).hex(warm ? '#fff0d0' : '#f4f8ff');
  mb.box(-hw + 0.03, h - 0.045, 0.05, hw - 0.03, h - 0.025, d - 0.05, { sides: 0, bottom: true, top: false });
  // goods on one or two glass shelves
  for (let k = 0; k < (kind === 'hot' ? 1 : 2); k++) {
    const y = base + 0.02 + k * 0.22;
    for (let xx = -hw + 0.1; xx < hw - 0.1; xx += rng.range(0.12, 0.2)) {
      const c = rng.pick(kind === 'cake' ? ['#f4e4c8', '#e8a0a8', '#6a3a20', '#f0f0e8', '#e8c860', '#a8d090']
        : kind === 'hot' ? ['#c88a40', '#a86030', '#e8c070', '#d8a050', '#f0e0b0']
          : kind === 'beauty' ? ['#e8b0b8', '#2a2a2a', '#c8a060', '#f4f0ec', '#a83040', '#e8d0c0']
            : ['#d8c070', '#c8c8c8', '#202020', '#e8e0d0']);
      ib.m(L.WHITE_GLOSS, warm ? 0.15 : 0).hex(c);
      const s = kind === 'jewel' ? 0.04 : kind === 'beauty' ? 0.05 : 0.08;
      if (kind === 'beauty') mb.cyl(xx, y, d * 0.5 + rng.range(-0.1, 0.1), 0.02, 0.02, rng.range(0.06, 0.14), 6, 1);
      else mb.box(xx - s, y, d * 0.5 - s, xx + s, y + s * rng.range(0.7, 1.3), d * 0.5 + s);
    }
    if (k === 0) { ib.gl.mat(0).hex('#e8f0f4').alpha(0.25); ib.gl.quad(-hw + 0.03, y + 0.2, d - 0.03, hw - 0.03, y + 0.2, d - 0.03, hw - 0.03, y + 0.2, 0.03, -hw + 0.03, y + 0.2, 0.03); }
  }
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
// Chair at (x, z), its sitter facing local angle a. style: 'wood' | 'metal' | 'cafe' | 'plastic' | 'office'
export function chair(ib, x, z, a, style = 'wood', col = null) {
  const p = ib.at(x, z, a), mb = ib.mb;
  const c = col || { wood: '#7a5a3a', metal: '#3a3c40', cafe: '#2a2a2a', plastic: '#d8d4cc', office: '#2a2c34' }[style] || '#7a5a3a';
  const lay = style === 'wood' ? L.WOOD : style === 'plastic' ? L.PAINT : L.METAL;
  const sh = 0.45;
  ib.m(lay).hex(c);
  if (style === 'office') {
    ib.m(L.PAINT).hex(c);
    mb.box(-0.24, sh - 0.08, -0.22, 0.24, sh, 0.22, { sides: 15 });
    mb.box(-0.22, sh + 0.06, -0.27, 0.22, sh + 0.55, -0.22, { sides: 15, bottom: true });
    ib.m(L.METAL).hex('#202020');
    mb.cyl(0, 0.08, 0, 0.03, 0.03, sh - 0.16, 6, 0);
    for (let k = 0; k < 5; k++) { const t = (k / 5) * PI * 2; mb.beam(0, 0.06, 0, Math.cos(t) * 0.28, 0.04, Math.sin(t) * 0.28, 0.04, 0.04); }
  } else {
    mb.box(-0.21, sh - 0.04, -0.2, 0.21, sh, 0.2, { sides: 15, bottom: true });
    const t = 0.03;
    for (const [lx, lz] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) mb.box(lx - t / 2, 0, lz - t / 2, lx + t / 2, sh - 0.04, lz + t / 2, { sides: 15, top: false });
    mb.box(-0.19, sh, -0.205, -0.16, 0.88, -0.175, { sides: 15 }).box(0.16, sh, -0.205, 0.19, 0.88, -0.175, { sides: 15 });
    if (style === 'cafe') mb.box(-0.19, 0.7, -0.21, 0.19, 0.86, -0.18, { sides: 15, bottom: true });
    else mb.box(-0.19, 0.6, -0.21, 0.19, 0.88, -0.18, { sides: 15, bottom: true });
  }
  p.seat(0, 0, sh, 0);
  p.end();
}

// Bar stool (seat height h), its sitter facing a
export function stool(ib, x, z, a, h = 0.72, col = '#2a2a2a', top = '#8a2a22') {
  const p = ib.at(x, z, a), mb = ib.mb;
  ib.m(L.METAL).hex(col);
  mb.cyl(0, 0, 0, 0.2, 0.2, 0.025, 10, 1);
  mb.cyl(0, 0.025, 0, 0.025, 0.025, h - 0.1, 6, 0);
  if (h > 0.6) mb.cyl(0, 0.3, 0, 0.17, 0.17, 0.02, 10, 1);
  ib.m(L.PAINT).hex(top);
  mb.cyl(0, h - 0.075, 0, 0.18, 0.19, 0.075, 12, 1);
  p.seat(0, 0, h, 0, { fwd: 0.18 });
  p.end();
}

// Table centred at (x, z): w along local x, d along z. o: { round, h, top, col, pedestal }
export function table(ib, x, z, w, d, o = {}) {
  const p = ib.at(x, z, 0), mb = ib.mb, h = o.h ?? 0.72, hw = w / 2, hd = d / 2;
  ib.m(o.top ?? L.WOOD).hex(o.col || '#8a6440');
  if (o.round) mb.cyl(0, h - 0.035, 0, hw, hw, 0.035, 16, 3);
  else mb.box(-hw, h - 0.035, -hd, hw, h, hd, { sides: 15, bottom: true });
  ib.m(L.METAL).hex(o.leg || '#2a2a2a');
  if (o.round || o.pedestal) {
    mb.cyl(0, 0, 0, Math.min(0.24, hw * 0.7), Math.min(0.24, hw * 0.7), 0.025, 10, 1);
    mb.cyl(0, 0.025, 0, 0.035, 0.035, h - 0.06, 6, 0);
  } else {
    const t = 0.04;
    for (const [lx, lz] of [[-hw + 0.05, -hd + 0.05], [hw - 0.05, -hd + 0.05], [-hw + 0.05, hd - 0.05], [hw - 0.05, hd - 0.05]]) mb.box(lx - t / 2, 0, lz - t / 2, lx + t / 2, h - 0.035, lz + t / 2, { sides: 15, top: false });
  }
  p.solid(-hw, 0, -hd, hw, h, hd);
  p.take(-hw, -hd, hw, hd);
  p.end();
  return h;
}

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

// Sofa or bench seat along local x, sitters facing +z. o: { col, back, arms, depth }
export function sofa(ib, x, z, a, w, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, hw = w / 2, d = o.depth ?? 0.8, sh = o.h ?? 0.43;
  const back = o.back !== false;
  ib.m(o.layer ?? L.PAINT).hex(o.col || '#5a4a6a');
  mb.box(-hw, 0.08, 0, hw, sh, d, { sides: 15 });
  if (back) mb.box(-hw, sh, 0, hw, sh + (o.backH ?? 0.42), 0.2, { sides: 15 });
  if (o.arms !== false && back) { mb.box(-hw, sh, 0, -hw + 0.14, sh + 0.2, d, { sides: 15 }); mb.box(hw - 0.14, sh, 0, hw, sh + 0.2, d, { sides: 15 }); }
  ib.m(L.METAL).hex('#202020');
  mb.box(-hw + 0.04, 0, 0.04, hw - 0.04, 0.08, d - 0.04, { sides: 15, top: false });
  const n = Math.max(1, Math.floor((w - (back && o.arms !== false ? 0.28 : 0)) / 0.62));
  for (let k = 0; k < n; k++) p.seat(-hw + (w / n) * (k + 0.5), back ? d * 0.5 + 0.05 : d * 0.5, sh, 0, { out: d * 0.5 + 0.5 });
  p.solid(-hw, 0, 0, hw, back ? sh + 0.3 : sh, d);
  p.take(-hw, 0, hw, d);
  p.end();
}

// Floor cushion (zabuton) for a low table: sitter facing a
export function cushion(ib, x, z, a, col = '#6a2a2a', y) {
  const p = ib.at(x, z, a, y ?? ib.r.y0), mb = ib.mb;
  ib.m(L.PAINT).hex(col);
  mb.box(-0.27, 0, -0.27, 0.27, 0.07, 0.27, { sides: 15 });
  p.seat(0, 0, 0.07, 0, { out: 0.6 });
  p.end();
}

// ---------------------------------------------------------------- lighting
// Pendant lamp hanging at height y (bottom of the shade). o: { shade: 'cone' | 'globe' | 'drum' | 'paper', col, light, i, range, grp }
export function pendant(ib, x, z, y, o = {}) {
  const r = ib.r, p = ib.at(x, z, 0, r.y0), mb = ib.mb, top = r.y1 - r.y0;
  const shade = o.shade || 'cone';
  ib.m(L.METAL).hex('#202020');
  mb.box(-0.005, y + 0.2, -0.005, 0.005, top, 0.005, { sides: 15, top: false });
  mb.cyl(0, top - 0.02, 0, 0.05, 0.05, 0.02, 8, 2);
  ib.m(shade === 'paper' ? L.SHOJI : L.METAL).hex(o.col || '#2a2a2a');
  if (shade === 'cone') mb.cyl(0, y, 0, 0.2, 0.05, 0.22, 12, 1);
  else if (shade === 'drum') mb.cyl(0, y, 0, 0.24, 0.24, 0.22, 14, 1);
  else if (shade === 'paper') { ib.m(L.SHOJI, 0.9, F_ALWAYS).hex(o.col || '#fff0d8'); mb.blob(0, y + 0.15, 0, 0.22, 0.2, 0.22, 10, 6, 0.0, 1); }
  else { ib.m(L.WHITE, 1.4, F_ALWAYS).hex(o.col || '#fff4e0'); mb.blob(0, y + 0.12, 0, 0.13, 0.13, 0.13, 10, 6, 0, 1); }
  if (shade === 'cone' || shade === 'drum') {
    const t = ib.tb('lamps');
    t.mat(L.WHITE, 2.2, F_ALWAYS, 0).hex(o.glow || '#fff0d0');
    if (shade === 'cone') t.cyl(0, y - 0.005, 0, 0.19, 0.19, 0.005, 12, 2); else t.cyl(0, y - 0.005, 0, 0.23, 0.23, 0.005, 14, 2);
  }
  const L1 = o.light === false ? null : p.light(0, y - 0.08, 0, o.light || '#ffd8a8', o.i ?? 1.4, o.range ?? 5, { grp: o.grp });
  p.end();
  return L1;
}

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
export function plant(ib, x, z, s = 1, kind = 'leafy') {
  const rng = ib.rng, p = ib.at(x, z, 0), mb = ib.mb;
  ib.m(L.CONCRETE).hex(rng.pick(['#e8e4dc', '#3a3a3a', '#b0603a', '#c8c0b0']));
  mb.cyl(0, 0, 0, 0.17 * s, 0.21 * s, 0.34 * s, 10, 1);
  ib.m(L.FOLIAGE).hex(rng.pick(['#3f6b2e', '#4a7a34', '#2f5a28']));
  if (kind === 'tall') { mb.blob(0, 0.9 * s, 0, 0.3 * s, 0.6 * s, 0.3 * s, 7, 5, 0.35, Math.round(x * 13 + z * 7)); ib.m(L.BARK).hex('#5a4030').cyl(0, 0.3 * s, 0, 0.025, 0.02, 0.5 * s, 5, 0); }
  else mb.blob(0, 0.5 * s, 0, 0.32 * s, 0.3 * s, 0.32 * s, 7, 5, 0.35, Math.round(x * 13 + z * 7));
  p.solid(-0.2 * s, 0, -0.2 * s, 0.2 * s, 0.4 * s, 0.2 * s);
  p.take(-0.25 * s, -0.25 * s, 0.25 * s, 0.25 * s);
  p.end();
}

// A framed print / poster / menu on a wall plane facing +z of a part frame at (x, z, a)
export function wallPoster(ib, x, z, a, y, w, kind = 'poster', o = {}) {
  ib.at(x, z, a);
  let h;
  if (o.sign) { const e = signZ(ib, o.sign, -w / 2 + w / 2, y, 0.012, w, o.h, o.glow || 0); h = e ? (o.h ?? w / e.aspect) : 0; }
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
// Clothes rail along local x at height h: free-standing (stand) or hung on a wall (wall).
export function clothesRail(ib, x, z, a, w, h = 1.45, o = {}) {
  const rng = ib.rng, p = ib.at(x, z, a), mb = ib.mb, hw = w / 2;
  const pal = o.pal || ['#e8e4dc', '#2a2a30', '#3a5a8a', '#8a2a2a', '#c8b89a', '#4a5a3a', '#d87a5a', '#9aa0a8', '#6a4a8a', '#f0c84a'];
  const cz = o.wall ? 0.3 : 0.3;
  ib.m(L.METAL).hex(o.metal || '#c8c8c4');
  mb.box(-hw, h - 0.02, cz - 0.012, hw, h, cz + 0.012, { sides: 15, bottom: true });
  if (o.wall) { mb.box(-hw, h - 0.03, 0, -hw + 0.025, h, cz, { sides: 15 }).box(hw - 0.025, h - 0.03, 0, hw, h, cz, { sides: 15 }); }
  else {
    for (const xx of [-hw, hw]) { mb.box(xx - 0.015, 0, cz - 0.015, xx + 0.015, h, cz + 0.015, { sides: 15 }); mb.box(xx - 0.02, 0, cz - 0.28, xx + 0.02, 0.03, cz + 0.28, { sides: 15 }); }
  }
  const same = o.same ? rng.pick(pal) : null;
  for (let xx = -hw + 0.06; xx < hw - 0.05; xx += rng.range(0.045, 0.075)) {
    if (rng.chance(0.08)) { xx += 0.08; continue; }
    const len = (o.long ? rng.range(0.8, 1.15) : rng.range(0.55, 0.85)), c = same && rng.chance(0.6) ? same : rng.pick(pal);
    ib.m(o.layer ?? L.PAINT).hex(c);
    mb.box(xx - 0.012, h - 0.06 - len, cz - 0.21, xx + 0.012, h - 0.06, cz + 0.21, { sides: 15, bottom: true });
    ib.m(L.METAL).hex('#b8b8b4');
    mb.box(xx - 0.004, h - 0.07, cz - 0.17, xx + 0.004, h - 0.045, cz + 0.17, { sides: 15 });
  }
  p.solid(-hw, 0.2, cz - 0.24, hw, h, cz + 0.24);
  p.take(-hw - 0.05, 0, hw + 0.05, cz + 0.3);
  p.item(0, 1.1, cz + 0.55, { label: 'Browse the rail', text: o.text || ib.rng.pick(['Shirts, a few jackets, a coat in your size that you put back.', 'Soft cotton tees in every colour. The tags are hand-written.', 'Wool and corduroy. Someone has hung them by colour.']), r: Math.max(1.1, hw) });
  p.end();
}

// Table of folded clothes / goods (centre (x, z)), a stack of colourful slabs
export function foldTable(ib, x, z, w = 1.4, d = 0.8, kind = 'clothes') {
  const rng = ib.rng, h = table(ib, x, z, w, d, { col: '#c8b8a0', top: L.WOOD, h: 0.8 });
  const p = ib.at(x, z, 0, ib.r.y0 + h), mb = ib.mb;
  for (let xx = -w / 2 + 0.2; xx < w / 2 - 0.15; xx += 0.32) for (let zz = -d / 2 + 0.2; zz < d / 2 - 0.15; zz += 0.36) {
    let y = 0;
    const n = kind === 'clothes' ? rng.int(2, 6) : rng.int(1, 3);
    for (let k = 0; k < n; k++) {
      const t = kind === 'clothes' ? 0.035 : rng.range(0.06, 0.15);
      ib.m(L.PAINT).hex(rng.pick(kind === 'clothes' ? ['#e8e4dc', '#2a2a30', '#3a5a8a', '#8a2a2a', '#c8b89a', '#d8c8e8', '#4a6a4a'] : ['#8a6a4a', '#3a3a3a', '#c8b090', '#6a2a2a', '#2a4a6a', '#e8e0c8']));
      mb.box(xx - 0.13, y, zz - 0.15, xx + 0.13, y + t, zz + 0.15, { sides: 15 });
      y += t;
    }
  }
  p.item(0, 0.2, d / 2 + 0.3, { label: 'Look through the table', text: kind === 'clothes' ? 'Folded knitwear and tees. You refold one you picked up.' : 'Old things: a tin robot, a camera, records, a cast-iron kettle.', r: 1.1 });
  p.end();
}

// Mannequin standing at (x, z) facing a
export function mannequin(ib, x, z, a, col = '#2a2a30') {
  const p = ib.at(x, z, a), mb = ib.mb;
  ib.m(L.METAL).hex('#b8b8b4');
  mb.cyl(0, 0, 0, 0.2, 0.2, 0.02, 10, 1);
  mb.cyl(0, 0.02, 0, 0.012, 0.012, 0.9, 5, 0);
  ib.m(L.PAINT).hex(col);
  mb.blob(0, 1.25, 0, 0.2, 0.34, 0.12, 8, 6, 0.02, 3);
  mb.box(-0.15, 0.85, -0.08, 0.15, 1.0, 0.08);
  ib.m(L.WHITE_GLOSS).hex('#e8e0d8');
  mb.cyl(0, 1.56, 0, 0.035, 0.04, 0.09, 6, 0);
  mb.blob(0, 1.73, 0, 0.09, 0.115, 0.1, 8, 6, 0, 5);
  p.solid(-0.22, 0, -0.18, 0.22, 1.8, 0.18);
  p.take(-0.3, -0.3, 0.3, 0.3);
  p.end();
}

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
    const [v0, v1] = band(rng.int(0, 3));
    ib.m(o.goods ?? L.I_BOOKS).hex('#ffffff');
    const u0 = rng.range(0, 4);
    faceZ(mb, -hw + 0.03, y, hw - 0.03, y + Math.min(0.3, sh - 0.04), d - 0.04, u0, v0, u0 + w, v1);
  }
  p.solid(-hw, 0, 0, hw, h, d);
  p.take(-hw, 0, hw, d);
  if (o.text !== false) p.item(0, 1.2, d + 0.35, { label: 'Look at the shelf', text: o.text || rng.pick(['Paperbacks with sun-faded spines, a dictionary, old manga.', 'Novels, travel guides and a photo album with nothing written in it.', 'Records and books packed tight. A cat figurine guards the end.']) });
  p.end();
}

// Vending machine (indoor), back at z = 0
export function vendingIn(ib, x, z, a) {
  const rng = ib.rng, p = ib.at(x, z, a), mb = ib.mb;
  const body = rng.pick(['#d8262e', '#1d5fbf', '#efefef', '#18a050', '#2a2a2a']);
  ib.m(L.PAINT, 0, F_GLASS).hex(body);
  mb.rbox(-0.5, 0, 0, 0.5, 1.83, 0.8, 0.05, 1, 0.04);
  ib.m(L.WHITE, 2.0, F_ALWAYS).hex('#f4f8ff');
  mb.box(-0.42, 1.83, 0.2, 0.42, 1.9, 0.75);
  signZ(ib, 'vending', 0, 0.05, 0.804, 0.96, 1.76, 1.6);
  p.solid(-0.5, 0, 0, 0.5, 1.9, 0.8);
  p.take(-0.5, 0, 0.5, 0.8);
  p.emitter('vend', 0, 0.9, 0.8);
  p.item(0, 1.0, 1.1, { label: 'Buy a drink', act: 'vend', r: 0.9 });
  p.end();
}

// Front-loading washer (or a stacked dryer pair), back at z = 0
export function washer(ib, x, z, a, kind = 'washer') {
  const p = ib.at(x, z, a), mb = ib.mb;
  const stack = kind === 'dryer', w = stack ? 0.78 : 0.68, hw = w / 2, d = 0.7, h = stack ? 1.9 : 1.0;
  ib.m(L.PAINT, 0, F_GLASS).hex(stack ? '#e8e8e4' : '#f4f4f2');
  mb.box(-hw, 0, 0, hw, h, d, { sides: 15 });
  const doors = stack ? [0.5, 1.4] : [0.48];
  for (const cy of doors) {
    const r = stack ? 0.27 : 0.22;
    ib.m(L.METAL).hex('#c8c8c4');
    ringZ(mb, 0, cy, d + 0.005, r, r + 0.045, 16);
    ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#3a4248');
    discZ(mb, 0, cy, d + 0.002, r, 16);
  }
  ib.m(L.PAINT).hex('#3a3a3c');
  mb.box(-hw + 0.04, h - 0.16, d, hw - 0.04, h - 0.04, d + 0.012);
  ib.m(L.WHITE, 1.4, F_ALWAYS).hex('#ff5030');
  mb.box(hw - 0.16, h - 0.12, d + 0.012, hw - 0.08, h - 0.08, d + 0.016);
  p.solid(-hw, 0, 0, hw, h, d);
  p.take(-hw, 0, hw, d);
  p.item(0, 1.0, d + 0.4, { label: stack ? 'Start a dryer' : 'Start a washer', act: 'machine', r: 0.7, kind });
  p.emitter('washer', 0, 0.5, d);
  p.end();
}

// Arcade cabinet, back at z = 0 (screen toward +z). kind: 'video' | 'crane' | 'medal' | 'rhythm'
export function arcadeCab(ib, x, z, a, kind = 'video') {
  const rng = ib.rng, p = ib.at(x, z, a), mb = ib.mb;
  const body = rng.pick(['#1a1a2a', '#2a1a1a', '#f0f0f0', '#1a2a3a', '#e83a5a', '#2a2a2a']);
  if (kind === 'crane') {
    const w = 0.95, hw = w / 2, d = 0.95;
    ib.m(L.PAINT).hex(rng.pick(['#e85a9a', '#3a8ae8', '#f0c020', '#5ac85a']));
    mb.box(-hw, 0, 0, hw, 0.85, d, { sides: 15 });
    mb.box(-hw, 1.95, 0, hw, 2.2, d, { sides: 15 });
    ib.m(L.WHITE, 1.8, F_ALWAYS).hex(rng.pick(['#ffe0f0', '#e0f0ff', '#fff4c0']));
    mb.box(-hw + 0.04, 2.05, d, hw - 0.04, 2.17, d + 0.01);
    ib.m(L.METAL).hex('#d0d0d0');
    for (const [xx, zz] of [[-hw, 0], [hw - 0.04, 0], [-hw, d - 0.04], [hw - 0.04, d - 0.04]]) mb.box(xx, 0.85, zz, xx + 0.04, 1.95, zz + 0.04);
    // prizes: a heap of plush toys
    for (let k = 0; k < 26; k++) {
      ib.m(L.PAINT).hex(rng.pick(['#f4d0e0', '#a0d8f0', '#f8e080', '#c0e8a0', '#f4f0e8', '#e8a060', '#d0a0e8']));
      const s = rng.range(0.07, 0.12);
      mb.blob(rng.range(-hw + 0.12, hw - 0.12), 0.85 + s + rng.range(0, 0.15), rng.range(0.12, d - 0.15), s, s * 0.9, s, 6, 4, 0.1, k);
    }
    ib.m(L.METAL).hex('#e0c040');
    mb.box(-0.03, 1.55, d / 2 - 0.03, 0.03, 1.95, d / 2 + 0.03);
    mb.box(-0.08, 1.48, d / 2 - 0.08, 0.08, 1.55, d / 2 + 0.08);
    ib.gl.mat(0).hex('#e8f0f4').alpha(0.14);
    faceZ(ib.gl, -hw, 0.85, hw, 1.95, d, 0, 0, 1, 1);
    ib.gl.quad(hw, 0.85, d, hw, 0.85, 0, hw, 1.95, 0, hw, 1.95, d);
    ib.gl.quad(-hw, 0.85, 0, -hw, 0.85, d, -hw, 1.95, d, -hw, 1.95, 0);
    ib.m(L.PAINT).hex('#202020');
    mb.box(-0.25, 0.85, d, 0.25, 0.92, d + 0.12);
    p.solid(-hw, 0, 0, hw, 2.2, d);
    p.take(-hw, 0, hw, d + 0.5);
    p.item(0, 1.0, d + 0.45, { label: 'Play the crane game', act: 'crane', r: 0.8 });
    p.light(0, 1.8, d / 2, '#fff0f8', 0.5, 2.5);
    p.end();
    return;
  }
  const w = kind === 'medal' ? 1.2 : 0.75, hw = w / 2, d = 0.85;
  ib.m(L.PAINT, 0, F_GLASS).hex(body);
  mb.box(-hw, 0, 0, hw, 0.82, d, { sides: 15 });
  mb.box(-hw, 0.82, 0, hw, 1.85, 0.45, { sides: 15 });
  mb.box(-hw, 1.85, 0, hw, 2.05, 0.6, { sides: 15 });
  // the screen, tilted back a little, in bands of colour like a game in attract mode
  const scr = [['#1a2a6a', '#3a7ae8', '#f8d040'], ['#0a0a1a', '#e83a5a', '#40e8f0'], ['#2a1a4a', '#a050f0', '#f0f0f0'], ['#103a20', '#40d060', '#f8e060']][rng.int(0, 3)];
  const y0 = 0.98, y1 = 1.7, zb = 0.45, zt = 0.4;
  for (let k = 0; k < 3; k++) {
    ib.m(L.WHITE, 1.3, F_ALWAYS).hex(scr[k]);
    const ya = y0 + (y1 - y0) * (k / 3), yb = y0 + (y1 - y0) * ((k + 1) / 3);
    const za = zb + (zt - zb) * (k / 3), zc = zb + (zt - zb) * ((k + 1) / 3);
    mb.quad(-hw + 0.06, ya, za + 0.005, hw - 0.06, ya, za + 0.005, hw - 0.06, yb, zc + 0.005, -hw + 0.06, yb, zc + 0.005);
  }
  ib.m(L.WHITE, 2.0, F_ALWAYS).hex(rng.pick(['#ffd040', '#40e0ff', '#ff60a0', '#a0ff60']));
  mb.box(-hw + 0.04, 1.88, 0.6, hw - 0.04, 2.02, 0.61);
  // control panel with buttons and a stick
  ib.m(L.PAINT).hex('#202020');
  mb.box(-hw, 0.82, 0.45, hw, 0.92, d, { sides: 15 });
  for (let k = 0; k < (kind === 'rhythm' ? 4 : 3); k++) {
    ib.m(L.PAINT, 0.6, F_ALWAYS).hex(['#e83a3a', '#3a8ae8', '#f8d040', '#40d060'][k]);
    mb.cyl(0.05 + k * 0.08, 0.92, 0.68, 0.025, 0.025, 0.015, 8, 1);
  }
  ib.m(L.PAINT).hex('#c82020');
  mb.cyl(-0.16, 0.92, 0.66, 0.008, 0.008, 0.08, 5, 0);
  mb.blob(-0.16, 1.02, 0.66, 0.025, 0.025, 0.025, 6, 4, 0, 2);
  p.solid(-hw, 0, 0, hw, 2.05, d);
  p.take(-hw, 0, hw, d + 0.6);
  p.item(0, 1.1, d + 0.4, { label: 'Play a credit', act: 'arcade', r: 0.75 });
  p.end();
  stool(ib, ...[p.lx(0, d + 0.45), p.lz(0, d + 0.45)], a + PI, 0.6, '#2a2a2a', '#202020');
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
    const [v0, v1] = band(rng.int(0, 3));
    ib.m(L.I_BOTTLES, 0.35, F_ALWAYS).hex('#ffffff');
    const u0 = rng.range(0, 3);
    faceZ(mb, -hw + 0.02, y, hw - 0.02, y + sh * 0.92, 0.18, u0, v0, u0 + w, v1);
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

// Television on a stand or a wall bracket; its screen is a toggle
export function tv(ib, x, z, a, y, w = 0.9, key = 'tv') {
  const p = ib.at(x, z, a), mb = ib.mb, h = w * 0.58;
  ib.m(L.PAINT).hex('#151515');
  mb.box(-w / 2, y, 0, w / 2, y + h, 0.06, { sides: 15, bottom: true });
  ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#101418');
  faceZ(mb, -w / 2 + 0.02, y + 0.02, w / 2 - 0.02, y + h - 0.02, 0.061, 0, 0, 1, 1);
  const t = ib.tb(key);
  const cols = ['#4a7ac8', '#e8c070', '#5aa860', '#c85a4a'];
  for (let k = 0; k < 4; k++) {
    t.mat(L.WHITE, 1.1, F_ALWAYS, 0).hex(cols[(k + ib.rng.int(0, 3)) % 4]);
    const ya = y + 0.02 + (h - 0.04) * k / 4, yb = y + 0.02 + (h - 0.04) * (k + 1) / 4;
    faceZ(t, -w / 2 + 0.02, ya, w / 2 - 0.02, yb, 0.064, 0, 0, 1, 1);
  }
  p.item(0, y + h / 2, 0.6, { label: 'Television', act: 'toggle', key, r: 1.3, on: 'It mutters a late-night variety show.', off: 'The screen goes dark.' });
  p.end();
}

// Low table (chabudai / kotatsu), centre (x, z)
export function lowTable(ib, x, z, w = 0.9, d = 0.7, o = {}) {
  const p = ib.at(x, z, 0, o.y ?? ib.r.y0), mb = ib.mb, h = 0.35;
  ib.m(L.WOOD).hex(o.col || '#7a5434');
  mb.box(-w / 2, h - 0.03, -d / 2, w / 2, h, d / 2, { sides: 15, bottom: true });
  if (o.kotatsu) { ib.m(L.PAINT).hex(o.quilt || '#8a3a3a'); mb.box(-w / 2 - 0.1, 0.02, -d / 2 - 0.1, w / 2 + 0.1, h - 0.03, d / 2 + 0.1, { sides: 15 }); }
  else { for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mb.box(lx * (w / 2 - 0.06) - 0.025, 0, lz * (d / 2 - 0.06) - 0.025, lx * (w / 2 - 0.06) + 0.025, h - 0.03, lz * (d / 2 - 0.06) + 0.025); }
  p.solid(-w / 2, 0, -d / 2, w / 2, h, d / 2);
  p.take(-w / 2 - 0.1, -d / 2 - 0.1, w / 2 + 0.1, d / 2 + 0.1);
  p.end();
}

// Futon laid out / a bed, head at z = 0 (against a wall)
export function bed(ib, x, z, a, kind = 'futon', col = '#e8e0d0') {
  const p = ib.at(x, z, a), mb = ib.mb, w = kind === 'futon' ? 1.0 : 1.0, d = 2.0;
  if (kind === 'bed') {
    ib.m(L.WOOD).hex('#6a4a30');
    mb.box(-w / 2, 0, 0, w / 2, 0.3, d, { sides: 15 });
    mb.box(-w / 2, 0, 0, w / 2, 0.75, 0.05, { sides: 15 });
  }
  const y0 = kind === 'bed' ? 0.3 : 0;
  ib.m(L.PAINT).hex('#f4f2ee');
  mb.rbox(-w / 2 + 0.02, y0, 0.05, w / 2 - 0.02, y0 + 0.12, d - 0.02, 0.04, 2, 0.03, true);
  ib.m(L.PAINT).hex(col);
  mb.rbox(-w / 2 + 0.03, y0 + 0.12, 0.5, w / 2 - 0.03, y0 + 0.2, d - 0.04, 0.05, 2, 0.04, true);
  ib.m(L.PAINT).hex('#e8e8f0');
  mb.rbox(-0.28, y0 + 0.12, 0.08, 0.28, y0 + 0.22, 0.42, 0.05, 2, 0.04, true);
  if (kind === 'bed') p.solid(-w / 2, 0, 0, w / 2, 0.45, d);
  p.take(-w / 2, 0, w / 2, d);
  p.seat(0, d * 0.55, y0 + 0.2, PI / 2, { out: 0.75, label: kind === 'bed' ? 'Sit on the bed' : 'Sit on the futon' });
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
  ib.ramp(x0, Math.min(z0, z1), x1, Math.max(z0, z1), y0 - ib.r.y0 + ib.r.y0, y1, dir > 0 ? '+z' : '-z', 0.45);
}
