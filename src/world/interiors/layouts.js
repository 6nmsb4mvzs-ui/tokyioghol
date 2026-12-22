// What is inside each kind of venue. A layout has a style (room surfaces, storefront, doors,
// ambient level) and a fill (furniture, fixtures, lights, decoration), with several variants
// per kind picked from the venue's seed and its district. Every layout works in the room's
// local frame (see build.js): x along the street face, z = 0 at the face and negative inward,
// the front wall's inside at r.z1, the back wall at r.z0, the floor at r.y0.
//
// Parts claim floor space as they go (IB.take); optional pieces only go where the floor is
// still free, so the same layout fits rooms of every size its kind allows.
import { L, LAYER_META } from '../../gfx/textures.js';
import { F_ALWAYS } from '../../gfx/builder.js';
import * as P from './parts.js';
import { coreStyle, coreFill, hallStyle, hallFill } from './cores.js';
import { variantName, FRONT_T } from './plan.js';
import { RNG } from '../../core/rng.js';
import { ROOMS, themeFinish } from './rooms.js';
import { homeStyle, homeFill } from './homes.js';
import { hasRecipe, retailStyle, retailFill } from './retail.js';
import { hasNight, nightStyle, nightFill } from './nightlife.js';
import { hasDining, diningStyle, diningFill } from './dining.js';
import { hasTrade, tradeStyle, tradeFill } from './trades.js';

const PI = Math.PI;

// ---------------------------------------------------------------- placement helpers
function geo(ib) {
  const r = ib.r, d = ib.v.doors[0];
  const dc = (d.x0 + d.x1) / 2, cx = (r.x0 + r.x1) / 2;
  return { r, d, W: r.x1 - r.x0, D: r.z1 - r.z0, H: r.y1 - r.y0, dc, cx, cz: (r.z0 + r.z1) / 2, left: dc < cx };
}
// keep the way in from the door clear
function entry(ib, depth = 1.8, pad = 0.4) {
  const { r, d } = geo(ib);
  ib.take(d.x0 - pad, r.z1 - depth, d.x1 + pad, r.z1 + 0.01);
}
// footprint and frame of a unit of width uw and depth dd standing against wall w at t
// (t: x along the back / front wall, z along the side walls)
function wallRect(ib, w, t, uw, dd) {
  const r = ib.r;
  if (w === 'b') return [t - uw / 2, r.z0, t + uw / 2, r.z0 + dd];
  if (w === 'f') return [t - uw / 2, r.z1 - dd, t + uw / 2, r.z1];
  if (w === 'l') return [r.x0, t - uw / 2, r.x0 + dd, t + uw / 2];
  return [r.x1 - dd, t - uw / 2, r.x1, t + uw / 2];
}
function wallAt(ib, w, t, off = 0) {
  const r = ib.r;
  if (w === 'b') return [t, r.z0 + off, 0];
  if (w === 'f') return [t, r.z1 - off, PI];
  if (w === 'l') return [r.x0 + off, t, PI / 2];
  return [r.x1 - off, t, -PI / 2];
}
const span = (ib, w) => (w === 'b' || w === 'f' ? [ib.r.x0, ib.r.x1] : [ib.r.z0, ib.r.z1]);
const freeR = (ib, q, pad = 0) => ib.free(q[0], q[1], q[2], q[3], pad);
// Would something standing against wall w from t0 to t1 cover a window? (Only the kinds that keep
// their windows: shops, bars and clubs upstairs have theirs covered.)
const COVERS = new Set(['store', 'bar', 'club', 'stage', 'booths', 'parlor', 'arcade', 'lounge', 'clothing', 'vintage', 'boutique', 'konbini', 'vending', 'workshop']);
function overWindow(ib, w, t0, t1) {
  const W = ib.v.wins;
  if (!W || !W.length || COVERS.has(ib.kind)) return false;
  for (const q of W) if (q.w === w && t1 > q.a0 + 0.02 && t0 < q.a1 - 0.02) return true;
  return false;
}
// units of width uw along wall w between t0 and t1, where the floor is free: fn(x, z, a, k, t)
function run(ib, w, t0, t1, uw, dd, fn, o = {}) {
  const len = t1 - t0;
  if (len < uw - 1e-6) return 0;
  const n = Math.max(1, Math.floor((len + (o.gap || 0)) / (uw + (o.gap || 0)) + 1e-6));
  const step = uw + (o.gap || 0), first = t0 + (len - (n * uw + (n - 1) * (o.gap || 0))) / 2 + uw / 2;
  let c = 0;
  for (let k = 0; k < n && (o.max === undefined || c < o.max); k++) {
    const t = first + k * step;
    if (!freeR(ib, wallRect(ib, w, t, uw, dd)) || (!o.low && overWindow(ib, w, t - uw / 2, t + uw / 2))) continue;
    fn(...wallAt(ib, w, t, o.off || 0), c, t);
    c++;
  }
  return c;
}
// local point of a part-frame point
function pt(x, z, a, px, pz) {
  const c = Math.round(Math.cos(a) * 1e6) / 1e6, s = Math.round(Math.sin(a) * 1e6) / 1e6;
  return [x + px * c + pz * s, z - px * s + pz * c];
}
// a box in the current part frame (y over the floor)
function bx(ib, lay, col, x0, y0, z0, x1, y1, z1, o) { ib.m(lay).hex(col); ib.mb.box(x0, y0, z0, x1, y1, z1, o); }
function glow(ib, col, e, x0, y0, z0, x1, y1, z1, o) { ib.m(L.WHITE, e, F_ALWAYS).hex(col); ib.mb.box(x0, y0, z0, x1, y1, z1, o); }

// ceiling lights on a grid (nx by nz), the point lights spread over at most `pts` of them
function grid(ib, x0, z0, x1, z1, nx, nz, pts, make) {
  const out = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) out.push([x0 + (x1 - x0) * (i + 0.5) / nx, z0 + (z1 - z0) * (j + 0.5) / nz, i, j]);
  const lit = new Set();
  if (pts >= out.length) out.forEach((_, k) => lit.add(k));
  else for (let k = 0; k < pts; k++) lit.add(Math.min(out.length - 1, Math.round((k + 0.5) * out.length / pts - 0.5)));
  out.forEach((q, k) => make(q[0], q[1], lit.has(k), q[2], q[3]));
}

// the room's services: smoke detectors, air conditioning, outlets, exit sign, extinguisher
function services(ib, o = {}) {
  const { r, d, W, D, H, cx, cz, left } = geo(ib), rng = ib.rng;
  P.smokeDetector(ib, cx + 0.4, cz + 0.3);
  if (D > 7 || W > 8) P.smokeDetector(ib, cx - W * 0.25, r.z0 + D * 0.25);
  if (o.ac !== false && H > 2.6) {
    if (o.cassette) cassette(ib, cx + (left ? 0.8 : -0.8), r.z0 + D * 0.4);
    else {
      // (on a stretch of side wall with nothing tall before it; the first choice if all are taken)
      let at = null; const y = H - 0.4;
      for (const s of left ? ['r', 'l'] : ['l', 'r']) for (const k of [0.55, 0.42, 0.68, 0.3, 0.8, 0.18]) if (!at) {
        const z = r.z0 + D * k, x = s === 'r' ? r.x1 : r.x0; if (z - 0.45 < r.z0 || z + 0.45 > r.z1 - 0.4) continue;
        if (!ib.tallAt(s === 'r' ? x - 0.26 : x, z - 0.45, s === 'r' ? x : x + 0.26, z + 0.45, y)) at = [x, z, s === 'r' ? -PI / 2 : PI / 2];
      }
      if (at) P.airCon(ib, ...at);
    }
  }
  if (o.exit !== false) {
    const y = Math.min(d.y0 - r.y0 + d.h + 0.1, H - 0.2);
    P.exitSign(ib, (d.x0 + d.x1) / 2, r.z1, PI, y);
  }
  for (let k = 0; k < (o.outlets ?? 3); k++) {
    const w = rng.pick(['l', 'r', 'b']), [t0, t1] = span(ib, w);
    P.outlet(ib, ...wallAt(ib, w, rng.range(t0 + 0.4, t1 - 0.4), 0), rng.chance(0.7) ? 0.3 : 1.1);
  }
  if (o.ext !== false) {
    const q = wallRect(ib, left ? 'r' : 'l', r.z1 - 0.55, 0.3, 0.3);
    if (freeR(ib, q)) P.extinguisher(ib, ...wallAt(ib, left ? 'r' : 'l', r.z1 - 0.55));
  }
}
// ceiling cassette air conditioner
function cassette(ib, x, z) {
  const p = ib.at(x, z, 0, ib.r.y1);
  bx(ib, L.PAINT, '#f2f2ee', -0.42, -0.06, -0.42, 0.42, 0, 0.42, { sides: 15, top: false, bottom: true });
  bx(ib, L.PAINT, '#c8c8c4', -0.3, -0.065, -0.3, 0.3, -0.06, 0.3, { sides: 0, top: false, bottom: true });
  for (const [a0, b0, a1, b1] of [[-0.4, -0.4, 0.4, -0.33], [-0.4, 0.33, 0.4, 0.4], [-0.4, -0.33, -0.33, 0.33], [0.33, -0.33, 0.4, 0.33]]) bx(ib, L.PAINT, '#8a8a88', a0, -0.064, b0, a1, -0.061, b1, { sides: 0, top: false, bottom: true });
  p.emitter('aircon', 0, -0.2, 0);
  p.end();
}

// A door in a wall that does not open (staff rooms, neighbours' flats, the bathroom), facing +z
// of a part frame at (x, z, a). o: { col, label, text, layer, sign, plate, steel, w, h, y }
function wallDoor(ib, x, z, a, o = {}) {
  const p = ib.at(x, z, a, o.y ?? ib.r.y0), w = o.w ?? 0.85, h = o.h ?? Math.min(2.05, ib.r.y1 - (o.y ?? ib.r.y0) - 0.1), hw = w / 2;
  bx(ib, L.PAINT, o.frameCol || '#d8d4cc', -hw - 0.06, 0, 0, hw + 0.06, h + 0.06, 0.02, { sides: 15 });
  bx(ib, o.layer ?? (o.steel ? L.DOOR_STEEL : L.PAINT), o.col || '#c8c0b0', -hw, 0.005, 0.02, hw, h, 0.045, { sides: 15 });
  const hx = (o.hinge || 1) > 0 ? hw - 0.09 : -hw + 0.09;
  bx(ib, L.METAL, '#c8c8c4', hx - 0.02, 0.95, 0.045, hx + 0.02, 1.05, 0.06);
  bx(ib, L.METAL, '#c8c8c4', hx - (o.hinge || 1) * 0.11, 0.99, 0.06, hx, 1.015, 0.08);
  if (o.plate) bx(ib, L.PAINT, '#f4f2ec', -0.12, 1.5, 0.045, 0.12, 1.58, 0.05);
  if (o.sign) { P.signZ(ib, o.sign, 0, 1.55, 0.05, 0.28); }
  if (o.window) { ib.gl.mat(0).hex('#c8d4d8').alpha(0.5); P.faceZ(ib.gl, -0.12, 1.3, 0.12, 1.75, 0.047, 0, 0, 1, 1); }
  p.solid(-hw - 0.06, 0, 0, hw + 0.06, h, 0.06);
  p.take(-hw - 0.1, 0, hw + 0.1, 0.9);
  if (o.label) p.item(0, 1.1, 0.5, { label: o.label, text: o.text || 'Locked.', r: 0.9 });
  p.end();
}

// A window in a wall: frame, a pane lit by the daylight outside, blinds or curtains.
// Part frame on the wall (facing +z); y = sill height over the floor.
function windowOn(ib, x, z, a, w, h, y, o = {}) {
  if (ib.v.wins) return;       // (upstairs the real ones are there: build.js windowsIn)
  const p = ib.at(x, z, a), hw = w / 2, rng = ib.rng;
  const fc = o.frame || '#d8d8d4';
  bx(ib, L.METAL, fc, -hw - 0.05, y - 0.05, 0, hw + 0.05, y, 0.08, { sides: 15 });
  bx(ib, L.METAL, fc, -hw - 0.05, y + h, 0, hw + 0.05, y + h + 0.05, 0.05, { sides: 15, bottom: true });
  bx(ib, L.METAL, fc, -hw - 0.05, y, 0, -hw, y + h, 0.05, { sides: 15 });
  bx(ib, L.METAL, fc, hw, y, 0, hw + 0.05, y + h, 0.05, { sides: 15 });
  bx(ib, L.METAL, fc, -0.02, y, 0.005, 0.02, y + h, 0.04, { sides: 15 });
  ib.wb.mat(0).hex(o.pane || '#dfe8ee');
  P.faceZ(ib.wb, -hw, y, hw, y + h, 0.008, 0, 0, 1, 1);
  if (o.blind) {
    const bc = o.blindCol || '#e8e4dc', down = o.down ?? rng.range(0.25, 0.8);
    for (let yy = y + h - 0.03; yy > y + h - h * down; yy -= 0.05) bx(ib, L.PAINT, bc, -hw, yy - 0.012, 0.05, hw, yy, 0.075, { sides: 15, bottom: true });
    bx(ib, L.PAINT, bc, -hw - 0.02, y + h - 0.06, 0.04, hw + 0.02, y + h + 0.02, 0.09, { sides: 15, bottom: true });
  } else if (o.curtain) {
    const cc = o.curtain, k = o.open ?? rng.range(0.15, 0.4);
    bx(ib, L.METAL, '#c8c8c4', -hw - 0.15, y + h + 0.1, 0.1, hw + 0.15, y + h + 0.13, 0.13);
    for (const s of [-1, 1]) {
      const a0 = s < 0 ? -hw - 0.15 : hw * (1 - 2 * k) + 0.05, a1 = s < 0 ? -hw + hw * 2 * k - 0.05 : hw + 0.15;
      for (let xx = a0; xx < a1 - 0.01; xx += 0.08) bx(ib, L.PAINT, cc, xx, Math.max(0.02, y - 0.25), 0.1 + ((Math.round(xx * 50) & 1) ? 0.025 : 0), Math.min(a1, xx + 0.085), y + h + 0.1, 0.13, { sides: 15 });
    }
  }
  p.end();
}

// posters, flyers and notices on the free stretches of the walls
function dressWalls(ib, n, kinds, o = {}) {
  const rng = ib.rng, { r, H } = geo(ib);
  for (let k = 0; k < n; k++) {
    const w = rng.pick(o.walls || ['l', 'r', 'b']), [t0, t1] = span(ib, w);
    if (t1 - t0 < 1.2) continue;
    const t = rng.range(t0 + 0.5, t1 - 0.5), y = o.y ?? rng.range(1.45, Math.min(1.9, H - 0.6));
    const q = wallRect(ib, w, t, 0.6, 0.5);
    if (o.free !== false && !freeR(ib, q) && y < 2.2) continue;
    const kind = rng.pick(kinds);
    const [x, z, a] = wallAt(ib, w, t, 0.004);
    if (kind === 'clock') P.clock(ib, x, z, a, Math.min(H - 0.35, 2.2));
    else if (kind === 'frame') P.wallPoster(ib, x, z, a, y, rng.range(0.35, 0.6), rng.pick(['poster', 'mural']), { frame: rng.pick(['#2a2a2a', '#8a6a4a', '#e8e4dc']) });
    else if (kind === 'sign') P.wallPoster(ib, x, z, a, y - 0.3, 0.5, 'poster', { sign: 'poster', glow: o.glow || 0 });
    else P.wallPoster(ib, x, z, a, y, kind === 'flyer' || kind === 'notice' ? rng.range(0.2, 0.32) : rng.range(0.4, 0.62), kind);
  }
  void r;
}

// a run of tube or panel lights across the room for shops
function shopLights(ib, o = {}) {
  const { r, W, D } = geo(ib);
  const nx = Math.max(1, Math.round(W / (o.sx || 2.6))), nz = Math.max(1, Math.round(D / (o.sz || 2.6)));
  grid(ib, r.x0, r.z0, r.x1, r.z1, nx, nz, o.pts ?? 4, (x, z, lit) => {
    if (o.kind === 'down') { P.downlight(ib, x, z, o.col); if (lit) ib.light(x, r.y1 - 0.3, z, o.col || '#fff0dc', o.i ?? 1.3, o.range ?? 5.5); }
    else P.panel(ib, x, z, o.w ?? 1.2, o.d ?? 0.3, { col: o.col, glow: o.glow, light: lit ? undefined : false, i: o.i, range: o.range });
  });
}

// ---------------------------------------------------------------- shared materials palette
const WALLS = ['#ecebe6', '#e8e2d6', '#f0ece4', '#e4e8e6', '#ece6dc'];
// footstep sound of each floor layer
const FLOOR_SND = { I_LOOP: 'carpet', I_CONCRETE: 'stone', I_CHECKER: 'tile', I_RUBBER: 'carpet', I_TERRAZZO: 'stone', I_MARBLE: 'stone', I_WOODFLOOR: 'wood', WOOD: 'wood', I_VINYL: 'vinyl', I_CARPET: 'carpet', I_TATAMI: 'tatami', I_TILE_WHITE: 'tile', TILE_SMALL: 'tile', CONCRETE: 'stone' };
// The room's surfaces, storefront and doors; the venue's theme (ib.T, themes.js) has the last
// word on wall and floor finishes, colours, ambient level and the outside of the front.
function style(ib, S, Fs, look, amb = 1, floor = 'wood') {
  const T = ib.T && ib.T.look;
  if (T && S) {
    if (T.wall && L[T.wall] !== undefined) { S.wall = L[T.wall]; S.wallTile = LAYER_META[S.wall].tile; }
    if (T.wallCol) S.wallCol = T.wallCol;
    if (T.floor && L[T.floor] !== undefined) { S.floor = L[T.floor]; S.floorTile = LAYER_META[S.floor].tile; floor = FLOOR_SND[T.floor] || floor; }
    if (T.floorCol) S.floorCol = T.floorCol;
    if (T.ceilCol) S.ceilCol = T.ceilCol;
    if (T.amb) amb = T.amb;
    if (Fs) { if (T.ext) Fs.ext = T.ext; if (T.frame) Fs.frame = T.frame; }
    if (look && T.frame) look.frame = T.frame;
  }
  ib.amb = amb;
  ib.floor = floor;
  return { S, Fs, look };
}
// the storefront's outside: colours that sit with the shell's painted facade
function frontCols(ib) {
  const rng = ib.rng;
  return {
    ext: rng.pick(['#3a3c40', '#2a2a2c', '#e8e4dc', '#5a4a3a', '#7a7a76']),
    frame: rng.pick(['#2a2c30', '#3a3c40', '#8a8a86', '#c8c8c4']),
  };
}

// ================================================================ konbini
function konbiniStyle(ib) {
  const v = ib.v, mini = ib.variant === 1, br = v.brand;
  return style(ib,
    { floor: L.I_VINYL, floorCol: mini ? '#e8e0d0' : '#ffffff', floorTile: 2.4, wall: L.I_PLASTER, wallCol: mini ? '#e8e0cc' : '#f2f2ee', ceil: L.I_CEILING, ceilCol: '#ffffff', skirt: mini ? '#6a5a4a' : '#d8d8d4' },
    { ext: mini ? '#6a5a48' : '#e8e8e4', extLayer: L.PAINT, frame: mini ? '#5a4a3a' : '#c8ccd0', kick: v.room.y0 + 0.35, glassA: 0.1, bulk: br ? br.stripes[0] : '#8a8a86' },
    { frame: mini ? '#5a4a3a' : '#c8ccd0' },
    mini ? 1.0 : 1.18, 'vinyl');
}
function konbiniFill(ib) {
  const { r, d, W, D, left } = geo(ib), rng = ib.rng, v = ib.v, mini = ib.variant === 1;
  const br = v.brand || { stripes: ['#e8412c', '#f7b52c', '#e8412c'] };
  const head = mini ? null : { col: br.stripes[0], glow: 0.6 };
  entry(ib, 2.0, 0.5);
  // the counter on the side away from the door ... or beside it in a narrow shop
  const cs = left ? 'r' : 'l', sx = cs === 'r' ? r.x1 : r.x0, sgn = cs === 'r' ? -1 : 1, ca = cs === 'r' ? -PI / 2 : PI / 2;
  const cLen = Math.min(3.4, D - 2.6), cz = r.z1 - 1.0 - cLen / 2;
  const cBack = sx + sgn * 0.95;
  // staff side: cigarettes and goods on the wall behind
  P.shelfUnit(ib, sx, cz, ca, cLen, 0.3, 1.9, { goods: L.I_GOODS, band: 1, col: mini ? '#8a6a4a' : '#f4f4f0', header: head });
  const ch = P.counter(ib, cBack, cz, ca, cLen, 0.6, { top: mini ? L.WOOD : L.PAINT, topCol: mini ? '#8a6a4a' : '#f4f4f2', front: L.PAINT, frontCol: mini ? '#a8885a' : br.stripes[0] === '#ffffff' ? '#3156c8' : '#e8e8e4' });
  ib.take(Math.min(sx, cBack), cz - cLen / 2, Math.max(sx, cBack), cz + cLen / 2);
  // the till(s) and, at chains, a hot-snack case and a coffee machine on the counter
  const cp = (pz, px) => pt(cBack, cz, ca, px, pz);
  P.register(ib, ...cp(0.42, -cLen * 0.18), ca + PI, ch);
  if (!mini) {
    if (cLen > 2.6) P.register(ib, ...cp(0.42, cLen * 0.12), ca + PI, ch);
    const hp = ib.at(...cp(0.05, -cLen / 2 + 0.35), ca, r.y0 + ch);
    bx(ib, L.METAL, '#c8c8c4', -0.3, 0, 0.0, 0.3, 0.42, 0.5, { sides: 15 });
    glow(ib, '#fff0c8', 1.0, -0.27, 0.04, 0.5, 0.27, 0.38, 0.505, { sides: 4 });
    for (let k = 0; k < 6; k++) { ib.m(L.PAINT, 0.2).hex(rng.pick(['#c88a40', '#a86030', '#e8c070'])); ib.mb.box(-0.22 + k * 0.08, 0.06, 0.2, -0.16 + k * 0.08, 0.12, 0.4); }
    hp.item(0, 0.3, 0.9, { label: 'Buy a snack', buy: 'food', text: rng.pick(['Fried chicken, croquettes and a corn dog under the lamp.', 'Steamed buns in a little glass steamer. The pork ones are gone.']), r: 1.0 });
    hp.end();
    // coffee machine on its own small counter by the window
    const xq = left ? r.x1 - 0.6 : r.x0 + 0.6;
    if (ib.free(xq - 0.4, r.z1 - 0.65, xq + 0.4, r.z1)) {
      // (its back to the window, facing into the shop)
      const p = ib.at(xq, r.z1 - 0.05, PI);
      bx(ib, L.PAINT, '#3a3a3c', -0.35, 0, 0, 0.35, 0.9, 0.55, { sides: 15 });
      bx(ib, L.PAINT, '#202022', -0.22, 0.9, 0.05, 0.22, 1.55, 0.45, { sides: 15 });
      glow(ib, '#80c0ff', 1.2, -0.12, 1.3, 0.45, 0.12, 1.45, 0.452, { sides: 4 });
      bx(ib, L.METAL, '#9a9a96', -0.08, 1.0, 0.3, 0.08, 1.02, 0.45);
      p.solid(-0.35, 0, 0, 0.35, 1.55, 0.55);
      p.take(-0.4, 0, 0.4, 0.6);
      p.item(0, 1.2, 0.9, { label: 'Coffee machine', text: 'Self-serve coffee: put a cup in, press the button. It grinds loudly.', r: 0.9 });
      p.end();
    }
  } else {
    // a stool behind the counter, a calendar and a radio
    P.stool(ib, ...pt(cBack, cz, ca, 0, -0.45), ca + PI, 0.62, '#4a4a4a', '#6a4a3a');
    const rp = ib.at(...cp(0.2, cLen * 0.3), ca + PI, r.y0 + ch);
    bx(ib, L.PAINT, '#8a3a2a', -0.12, 0, 0.0, 0.12, 0.14, 0.08, { sides: 15 });
    rp.item(0, 0.1, 0.3, { label: 'Radio', text: 'An old radio, tuned to a baseball game. The volume knob is missing.', r: 0.8 });
    rp.end();
  }
  // behind the till, with the cigarettes: what this kind of shop sells (subs/defs.js SOLD)
  // (subs/defs.js SOLD; the manager hands them over through game.subs.buy)
  ib.item(...cp(0.9, cLen * 0.3), r.y0 + 1.0, { label: 'Ask for something from behind the till', buy: 'sub', shop: 'konbini', r: 0.9 });
  ib.item(...cp(0.9, 0), r.y0 + 1.0, { label: 'Counter', text: mini ? 'A bell on the counter and a hand-written card: "Ring for service". It is very quiet.' : 'The self-checkout screen loops an advert for seasonal oden. Nobody is behind the counter.', r: 1.2 });
  // drinks coolers along the back wall (and a door to the stock room)
  const fz = r.z0;
  const sdx = left ? r.x1 - 0.65 : r.x0 + 0.65;
  wallDoor(ib, sdx, fz, 0, { label: 'Stock room', text: 'STAFF ONLY. Cardboard boxes are stacked behind the little window.', window: true, col: '#d8d8d4' });
  const fx0 = left ? r.x0 + 0.05 : r.x0 + 1.3, fx1 = left ? r.x1 - 1.3 : r.x1 - 0.05;
  const fw = Math.min(fx1 - fx0, mini ? 2.6 : 9);
  if (fw > 1.2) P.fridgeWall(ib, left ? fx0 + fw / 2 : fx1 - fw / 2, fz, 0, fw, 2.1, 0.72, { header: mini ? '#f4f0e0' : '#e8f4ff', light: true });
  if (mini && fx1 - fx0 - fw > 1.2) run(ib, 'b', left ? fx0 + fw : fx0, left ? fx1 : fx1 - fw, 1.2, 0.45, (x, z, a) => P.shelfUnit(ib, x, z, a, 1.2, 0.45, 1.8, { col: '#8a6a4a', sparse: true }));
  // the other side wall: shelves of goods; the window: magazines
  const os = cs === 'r' ? 'l' : 'r';
  run(ib, os, r.z0 + 1.2, r.z1 - 0.9, 1.2, 0.45, (x, z, a) => P.shelfUnit(ib, x, z, a, 1.2, 0.45, mini ? 1.8 : 1.9, { col: mini ? '#8a6a4a' : '#f4f4f0', sparse: mini, header: head && rng.chance(0.5) ? head : null }));
  const mw = left ? [d.x1 + 0.6, r.x1 - 1.3] : [r.x0 + 1.3, d.x0 - 0.6];
  if (!mini) run(ib, 'f', mw[0], mw[1], 1.0, 0.4, (x, z, a) => P.bookshelf(ib, x, z, a, 1.0, 0.95, 0.38, { goods: L.I_BOOKS, col: '#d8d8d4', text: 'Magazines and manga, bound with tape so nobody reads them standing up.' }));
  // gondolas: two shelf units back to back, running front to back
  const gx0 = Math.min(cBack, sx) === sx ? cBack + 0.6 + 1.15 : r.x0 + 0.45 + 1.1;
  const gx1 = Math.max(cBack, sx) === sx ? cBack - 0.6 - 1.15 : r.x1 - 0.45 - 1.1;
  const gz0 = r.z0 + 0.72 + 1.15, gz1 = r.z1 - 2.2;
  if (gz1 - gz0 > 1.0) {
    const n = Math.max(0, Math.floor((gx1 - gx0 + 1.1) / (0.84 + 1.1)));
    for (let k = 0; k < n; k++) {
      const gx = gx0 + 0.42 + k * 1.94 + ((gx1 - gx0) - (n * 1.94 - 1.1)) / 2;
      const len = gz1 - gz0, zc = (gz0 + gz1) / 2, h = mini ? 1.55 : 1.45;
      if (!ib.free(gx - 0.42, gz0, gx + 0.42, gz1)) continue;
      P.shelfUnit(ib, gx, zc, PI / 2, len, 0.4, h, { col: mini ? '#9a7a5a' : '#f4f4f0' });
      P.shelfUnit(ib, gx, zc, -PI / 2, len, 0.4, h, { col: mini ? '#9a7a5a' : '#f4f4f0' });
      // an end cap facing the front
      if (!mini) { const p = ib.at(gx, gz1 + 0.02, 0); bx(ib, L.PAINT, br.stripes[0], -0.42, 0, 0, 0.42, 1.0, 0.3, { sides: 15 }); p.solid(-0.42, 0, 0, 0.42, 1.0, 0.3); p.take(-0.42, 0, 0.42, 0.3); p.end(); }
    }
  }
  // a chest freezer, an ATM, a copier, bins
  const fzx = left ? r.x0 + 1.4 : r.x1 - 1.4;
  if (!mini && ib.free(fzx - 0.8, r.z0 + 0.8, fzx + 0.8, r.z0 + 1.6)) P.freezerChest(ib, fzx, r.z0 + 0.85, 0, 1.4, 0.7);
  if (!mini) {
    const ax = left ? d.x1 + 0.55 : d.x0 - 0.55;
    if (ib.free(ax - 0.4, r.z1 - 0.75, ax + 0.4, r.z1)) atm(ib, ax, r.z1, PI);
  }
  for (const xx of [left ? d.x0 - 0.35 : d.x1 + 0.35]) if (ib.free(xx - 0.2, r.z1 - 0.45, xx + 0.2, r.z1)) P.trashBin(ib, xx, r.z1 - 0.25, '#4a5a4a');
  // lights: rows of panels; posters
  shopLights(ib, { sx: 2.2, sz: 2.0, w: 1.2, d: 0.25, col: mini ? '#fff2dc' : '#f4faff', glow: mini ? 1.6 : 2.2, pts: mini ? 3 : 4, i: mini ? 1.1 : 1.4 });
  services(ib, { cassette: !mini });
  dressWalls(ib, mini ? 5 : 3, mini ? ['poster', 'notice', 'clock', 'flyer'] : ['poster', 'notice'], { walls: [os, 'b'] });
  if (mini) { P.umbrellaStand(ib, d.x0 - 0.35 > r.x0 + 0.3 ? d.x0 - 0.35 : d.x1 + 0.35, r.z1 - 0.25, PI); }
  void W;
}
// cash machine against the window (back to the glass)
function atm(ib, x, z, a) {
  const p = ib.at(x, z, a);
  bx(ib, L.PAINT, '#d8dce0', -0.35, 0, 0, 0.35, 1.6, 0.6, { sides: 15 });
  bx(ib, L.PAINT, '#2a2c30', -0.3, 0.9, 0.6, 0.3, 1.45, 0.62);
  glow(ib, '#80b8f0', 1.2, -0.2, 1.05, 0.62, 0.2, 1.35, 0.625, { sides: 4 });
  bx(ib, L.PAINT, '#202020', -0.3, 0.85, 0.6, 0.3, 0.9, 0.75, { sides: 15 });
  p.solid(-0.35, 0, 0, 0.35, 1.6, 0.6);
  p.take(-0.35, 0, 0.35, 0.7);
  p.item(0, 1.1, 0.95, { label: 'Cash machine', text: 'The screen offers six languages and a cartoon bird that bows.', r: 0.8 });
  p.end();
}

// ================================================================ clothing
function clothingStyle(ib) {
  const rng = ib.rng, vr = ib.variant, fc = frontCols(ib);
  const S = [
    { floor: L.CONCRETE, floorCol: '#b8b4ac', floorTile: 3, wall: L.I_PLASTER, wallCol: '#dcdad4', ceil: L.CONCRETE, ceilCol: '#3a3a3a', ceilTile: 3 },
    { floor: L.I_WOODFLOOR, floorCol: '#f4ece0', wall: L.I_PLASTER, wallCol: '#f4f4f2', ceil: L.I_PLASTER, ceilCol: '#ffffff', skirt: '#e8e8e4' },
    { floor: L.I_WOODFLOOR, floorCol: '#a08060', wall: L.BRICK, wallCol: '#d8c8b8', wallTile: 3, ceil: L.I_PLASTER, ceilCol: '#2a2a2a' },
  ][vr];
  return style(ib, S, { ext: fc.ext, extLayer: L.PAINT, frame: fc.frame, glassA: 0.08 }, { frame: fc.frame, wood: '#4a3a2a', swing: rng.chance(0.5) ? 'glass' : 'wood' }, vr === 1 ? 0.9 : 0.95, vr === 0 ? 'stone' : 'wood');
}
function clothingFill(ib) {
  const { r, d, W, D, left, cx } = geo(ib), rng = ib.rng, vr = ib.variant;
  const pal = vr === 2 ? ['#2a3a5a', '#3a4a6a', '#1a2a4a', '#5a6a8a', '#8a9ab0', '#2a2a30', '#c8b89a'] : null;
  entry(ib, 2.0);
  // till at the back on the far side, fitting rooms beside it
  const tl = left ? r.x1 - 1.3 : r.x0 + 1.3;
  const tw = Math.min(1.8, W * 0.3);
  const ch = P.counter(ib, tl, r.z0 + 0.9, 0, tw, 0.55, { top: L.WOOD, topCol: vr === 0 ? '#2a2a2a' : '#c8a878', front: vr === 0 ? L.METAL : L.PAINT, frontCol: vr === 0 ? '#5a5a5a' : '#f0ece4' });
  P.register(ib, tl - tw * 0.2, r.z0 + 1.35, PI, ch);
  ib.take(tl - tw / 2, r.z0, tl + tw / 2, r.z0 + 0.9);
  ib.item(tl, r.y0 + 1.0, r.z0 + 1.8, { label: 'Counter', text: rng.pick(['A bowl of shop cards and a little bell. Paper bags folded under the till.', 'A sign says "Back in 5 minutes". The radio is still on.']), r: 1.1 });
  const fx = left ? r.x0 + 0.6 : r.x1 - 0.6;
  if (D > 6.2 && ib.free(fx - 0.6, r.z0, fx + 0.6, r.z0 + 1.5)) P.fittingRoom(ib, fx, r.z0, 0, 1.0, 1.1, rng.pick(['#5a4a3a', '#2a2a30', '#8a7a6a', '#3a4a3a']));
  if (W > 6 && ib.free(fx + (left ? 1.1 : -1.1) - 0.55, r.z0, fx + (left ? 1.1 : -1.1) + 0.55, r.z0 + 1.5)) P.fittingRoom(ib, fx + (left ? 1.1 : -1.1), r.z0, 0, 1.0, 1.1, '#5a4a3a');
  // rails along the side walls, double-hung in the denim shop
  for (const w of ['l', 'r']) {
    run(ib, w, r.z0 + 0.3, r.z1 - 1.0, 1.4, 0.55, (x, z, a) => {
      if (vr === 2 && rng.chance(0.5)) { P.bookshelf(ib, x, z, a, 1.4, 2.0, 0.42, { goods: L.I_CLOTHES, col: '#6a4a30', text: 'Jeans folded in cubbies by waist size. Raw, rinsed, faded.' }); return; }
      P.clothesRail(ib, x, z, a, 1.4, vr === 1 ? 1.5 : 1.55, { wall: true, pal, long: rng.chance(0.4) });
      if (vr !== 1 && r.y1 - r.y0 > 2.9) { const p = ib.at(x, z, a); bx(ib, L.WOOD, '#8a6a4a', -0.7, 2.05, 0, 0.7, 2.08, 0.32, { sides: 15, bottom: true }); for (let k = 0; k < 4; k++) bx(ib, L.PAINT, rng.pick(['#2a2a30', '#c8b89a', '#8a2a2a', '#e8e4dc']), -0.6 + k * 0.32, 2.08, 0.04, -0.4 + k * 0.32, 2.2, 0.28, { sides: 15 }); p.end(); }
    }, { gap: 0.15 });
  }
  // the middle: tables of folded clothes and free-standing rails
  const mz0 = r.z0 + 2.2, mz1 = r.z1 - 2.2;
  const mx0 = r.x0 + 1.5, mx1 = r.x1 - 1.5;
  if (mx1 - mx0 > 1.2 && mz1 - mz0 > 0.8) {
    const nx = Math.max(1, Math.floor((mx1 - mx0) / 2.2)), nz = Math.max(1, Math.floor((mz1 - mz0) / 2.0));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x = mx0 + (mx1 - mx0) * (i + 0.5) / nx, z = mz0 + (mz1 - mz0) * (j + 0.5) / nz;
      if (!ib.free(x - 0.8, z - 0.5, x + 0.8, z + 0.5, 0.35)) continue;
      if ((i + j + vr) % 2 === 0) P.foldTable(ib, x, z, 1.3, 0.75, 'clothes');
      else P.clothesRail(ib, x, z - 0.3, 0, 1.2, 1.4, { pal, same: rng.chance(0.4) });
    }
  }
  // mannequins in the window, a mirror, a plant, a bench
  for (const [x0, x1] of [[r.x0 + 0.6, d.x0 - 0.5], [d.x1 + 0.5, r.x1 - 0.6]]) {
    if (x1 - x0 < 0.6) continue;
    const x = (x0 + x1) / 2;
    if (ib.free(x - 0.3, r.z1 - 1.1, x + 0.3, r.z1 - 0.3)) P.mannequin(ib, x, r.z1 - 0.7, PI, rng.pick(['#2a2a30', '#c8b89a', '#3a5a8a', '#e8e4dc']));
  }
  const mw = left ? 'l' : 'r';
  run(ib, mw, r.z1 - 1.9, r.z1 - 0.9, 0.7, 0.1, (x, z, a) => P.mirror(ib, x, z, a, 0.55, 1.7, 0.15), { max: 1 });
  if (ib.free(cx - 0.3, r.z0 + 1.3, cx + 0.3, r.z0 + 1.8)) P.plant(ib, cx, r.z0 + 1.5, 1.1, 'tall');
  // lights: track spots (warm), or bright panels in the basics shop
  if (vr === 1) shopLights(ib, { sx: 2.4, sz: 2.4, w: 1.0, d: 1.0, col: '#fffaf2', glow: 1.15, pts: 4, i: 1.0 });
  else { track(ib); shopLights(ib, { kind: 'down', sx: 1.6, sz: 1.8, col: '#ffe8c8', pts: 4, i: 1.4, range: 5 }); }
  services(ib, { cassette: vr === 1 });
  dressWalls(ib, 3, vr === 0 ? ['sign', 'poster', 'frame'] : ['frame', 'poster'], { walls: ['b'] });
  if (vr === 0) neonSign(ib, cx, r.z0, 0, Math.min(2.4, r.y1 - r.y0 - 0.5));
}
// lighting track rails on the ceiling with spot heads
function track(ib) {
  const { r, W, D } = geo(ib), rng = ib.rng;
  for (let k = 0; k < 2; k++) {
    const z = r.z0 + D * (k + 1) / 3, p = ib.at(r.x0 + 0.4, z, 0, r.y1);
    bx(ib, L.METAL, '#1a1a1a', 0, -0.03, -0.02, W - 0.8, 0, 0.02, { sides: 15, bottom: true, top: false });
    for (let x = 0.4; x < W - 1; x += rng.range(0.8, 1.3)) {
      bx(ib, L.METAL, '#202020', x - 0.04, -0.2, -0.04, x + 0.04, -0.03, 0.04, { sides: 15, bottom: false });
      ib.tb('lamps').mat(L.WHITE, 2.4, F_ALWAYS, 0).hex('#fff4e0').box(x - 0.035, -0.205, -0.035, x + 0.035, -0.2, 0.035, { sides: 0, top: false, bottom: true });
    }
    p.end();
  }
}
// a neon word on a wall (glowing tubes on a dark plate)
function neonSign(ib, x, z, a, y) {
  const rng = ib.rng, p = ib.at(x, z, a), col = rng.pick(['#ff4a8a', '#4ae0ff', '#ffd04a', '#a06aff', '#ff6a3a']);
  bx(ib, L.PAINT, '#151515', -0.7, y - 0.25, 0, 0.7, y + 0.25, 0.02, { sides: 15 });
  ib.m(L.WHITE, 2.6, F_ALWAYS).hex(col);
  let xx = -0.6;
  while (xx < 0.55) {
    const w = rng.range(0.08, 0.2);
    if (rng.chance(0.5)) ib.mb.box(xx, y - 0.15, 0.025, xx + 0.025, y + 0.15, 0.045);
    else { ib.mb.box(xx, y + 0.12, 0.025, xx + w, y + 0.145, 0.045); ib.mb.box(xx, y - 0.145, 0.025, xx + w, y - 0.12, 0.045); }
    if (rng.chance(0.5)) ib.mb.box(xx, y - 0.01, 0.025, xx + w, y + 0.015, 0.045);
    xx += w + 0.07;
  }
  p.light(0, y, 0.4, col, 0.5, 3, { grp: 'deco' });
  p.end();
}

// ================================================================ vintage / secondhand
function vintageStyle(ib) {
  const vr = ib.variant, fc = frontCols(ib), wood = ib.v.front && ib.v.front.style === 'wood';
  const S = [
    { floor: L.I_WOODFLOOR, floorCol: '#8a6a50', wall: L.I_PLASTER, wallCol: '#d8ccb4', ceil: L.WOOD, ceilCol: '#6a5040', ceilTile: 2, skirt: '#4a3a2a' },
    { floor: L.I_WOODFLOOR, floorCol: '#6a5038', wall: L.WOOD, wallCol: '#8a6a4a', wallTile: 2, ceil: L.I_PLASTER, ceilCol: '#c8bca8', cornice: '#5a4030' },
    { floor: L.CONCRETE, floorCol: '#8a8478', wall: L.BRICK, wallCol: '#b8a898', ceil: L.I_PLASTER, ceilCol: '#3a3632' },
  ][vr];
  return style(ib, S, { ext: wood ? '#5a4030' : fc.ext, extLayer: wood ? L.WOOD : L.PAINT, frame: wood ? '#4a3220' : fc.frame, glassA: 0.14, frost: wood ? 0.6 : 0, lattice: wood && vr === 1 ? '#4a3220' : null }, { frame: fc.frame, wood: '#5a4030', slide: 'lattice', swing: 'wood' }, vr === 1 ? 1.0 : 0.9, 'wood');
}
function vintageFill(ib) {
  const { r, d, W, D, left, cx } = geo(ib), rng = ib.rng, vr = ib.variant;
  entry(ib, 1.6, 0.3);
  // counter near the back with an old till, a lamp and a cat figure
  const tx = left ? r.x1 - 1.1 : r.x0 + 1.1;
  const ch = P.counter(ib, tx, r.z0 + 1.0, 0, 1.3, 0.55, { top: L.WOOD, topCol: '#5a3a24', front: L.WOOD, frontCol: '#6a4a30' });
  P.register(ib, tx + 0.2, r.z0 + 1.4, PI, ch);
  ib.take(tx - 0.7, r.z0, tx + 0.7, r.z0 + 1.0);
  const lp = ib.at(tx - 0.4, r.z0 + 1.2, 0, r.y0 + ch);
  bx(ib, L.METAL, '#3a3a2a', -0.07, 0, -0.07, 0.07, 0.03, 0.07);
  bx(ib, L.METAL, '#3a3a2a', -0.01, 0.03, -0.01, 0.01, 0.35, 0.01);
  ib.m(L.SHOJI, 1.2, F_ALWAYS).hex('#ffd8a0'); ib.mb.cyl(0, 0.3, 0, 0.13, 0.08, 0.16, 10, 1);
  lp.light(0, 0.4, 0.2, '#ffc890', 0.7, 3.5);
  lp.end();
  ib.item(tx + 0.55, r.y0 + 1.0, r.z0 + 1.7, { label: 'Ask about the tin under the counter', buy: 'sub', shop: 'vintage', r: 0.8 });
  ib.item(tx, r.y0 + 1.0, r.z0 + 1.9, { label: 'Counter', text: rng.pick(['A sign: "Prices are negotiable. The owner is not." The chair behind the counter is still warm.', 'Price tags written on masking tape. A cat figurine sits by the till, waving one paw.']), r: 1.0 });
  // walls: dense rails (clothes), shelves of things (antiques), records and books
  for (const w of ['l', 'r', 'b']) {
    const [t0, t1] = span(ib, w);
    run(ib, w, t0 + 0.05, t1 - (w === 'b' ? 0.05 : 0.7), vr === 0 ? 1.2 : 1.0, 0.5, (x, z, a, k) => {
      if (vr === 0 && (k % 3 !== 2)) P.clothesRail(ib, x, z, a, 1.2, 1.6, { wall: true, long: rng.chance(0.5), text: rng.pick(['Old work jackets, a souvenir jacket with a tiger, faded band shirts.', 'Kimono jackets and denim from decades ago, smelling of cedar.', 'Sweaters with someone else\'s initials sewn in.']) });
      else if (vr === 1 || k % 2) P.bookshelf(ib, x, z, a, vr === 0 ? 1.2 : 1.0, Math.min(2.1, r.y1 - r.y0 - 0.3), 0.4, { goods: vr === 1 ? L.I_GOODS : L.I_BOOKS, sparse: true, col: rng.pick(['#5a3a24', '#6a4a30', '#4a3a2a']), text: vr === 1 ? rng.pick(['Tea cups, a brass bell, a stack of old postcards from Kobe.', 'Lacquer boxes, a broken film camera, a doll in a glass case.']) : undefined });
      else P.cabinet(ib, x, z, a, 1.0, 1.1, 0.45, '#6a4a30', { text: 'Drawers full of buttons, keys and old coins.', label: 'Open a drawer' });
    }, { gap: 0.05 });
  }
  // middle: tables of goods, crates of records, a rail
  // (in centred columns with aisles a person fits through, between the wall shelves)
  const z0 = r.z0 + 2.2, z1 = r.z1 - 1.9;
  const inner = W - 1.0, nc = Math.max(0, Math.floor((inner - 0.95) / 2.35)), x0c = cx - (nc * 1.4 + (nc - 1) * 0.95) / 2 + 0.7;
  for (let z = z0 + 0.5; z < z1; z += 1.9) for (let c = 0; c < nc; c++) {
    const x = x0c + c * 2.35;
    if (!ib.free(x - 0.7, z - 0.45, x + 0.7, z + 0.45, 0.5)) continue;
    if (vr === 2 || rng.chance(0.4)) crates(ib, x, z);
    else if (vr === 0 && rng.chance(0.5)) P.clothesRail(ib, x, z - 0.3, 0, 1.2, 1.4, { long: true });
    else P.foldTable(ib, x, z, 1.2, 0.7, vr === 0 ? 'clothes' : 'goods');
  }
  for (const x of [r.x0 + 0.5, r.x1 - 0.5]) if (ib.free(x - 0.3, r.z1 - 0.8, x + 0.3, r.z1 - 0.2)) { if (vr === 0) P.mannequin(ib, x, r.z1 - 0.5, PI, '#8a6a4a'); else P.boxes(ib, x, r.z1 - 0.7, PI, 2); }
  if (ib.free(cx - 0.25, r.z0 + 1.5, cx + 0.25, r.z0 + 2.0)) P.umbrellaStand(ib, cx, r.z0 + 1.55, 0);
  // bare bulbs and lamps
  const n = Math.max(2, Math.round(W * D / 9));
  for (let k = 0; k < n; k++) {
    const x = r.x0 + W * (0.2 + 0.6 * ((k * 0.618) % 1)), z = r.z0 + D * (k + 0.5) / n;
    P.pendant(ib, x, z, Math.min(2.3, r.y1 - r.y0 - 0.5), { shade: rng.pick(['globe', 'cone', 'globe']), col: '#3a3a2a', light: k < 3 ? '#ffc890' : false, i: 1.1, range: 4.5 });
  }
  services(ib, { exit: false, outlets: 2 });
  dressWalls(ib, 6, ['poster', 'frame', 'clock', 'flyer', 'sign'], { free: false });
  void d;
}
// crates of records / goods on a low stand
function crates(ib, x, z) {
  const rng = ib.rng, p = ib.at(x, z, rng.pick([0, PI]));
  bx(ib, L.WOOD, '#5a4030', -0.65, 0, -0.35, 0.65, 0.55, 0.35, { sides: 15 });
  for (const s of [-1, 1]) {
    bx(ib, L.WOOD, '#8a6a40', s * 0.32 - 0.3, 0.55, -0.3, s * 0.32 + 0.3, 0.85, 0.3, { sides: 15, top: false });
    for (let k = 0; k < 14; k++) bx(ib, L.PAINT, rng.pick(['#202020', '#e8e0d0', '#c83a2a', '#3a6aa8', '#f0c040', '#2a2a2a', '#6a3a6a']), s * 0.32 - 0.27, 0.56, -0.27 + k * 0.038, s * 0.32 + 0.27, 0.56 + rng.range(0.3, 0.34), -0.245 + k * 0.038, { sides: 15 });
  }
  p.solid(-0.65, 0, -0.35, 0.65, 0.9, 0.35);
  p.take(-0.65, -0.35, 0.65, 0.35);
  p.item(0, 0.9, 0.7, { label: 'Flip through the crate', text: rng.pick(['City pop, enka, a jazz record with a coffee ring on the sleeve.', 'Old film magazines and a box of postcards from places that no longer exist.', 'Records sorted by mood, according to a hand-written divider.']), r: 1.0 });
  p.end();
}

// ================================================================ boutique
function boutiqueStyle(ib) {
  const vr = ib.variant, rng = ib.rng;
  const S = [
    { floor: L.I_MARBLE, floorCol: '#f4f0ea', wall: L.I_PLASTER, wallCol: '#f6f4f0', ceil: L.I_PLASTER, ceilCol: '#ffffff', skirt: '#e8e4dc', cornice: '#f4f2ee' },
    { floor: L.I_MARBLE, floorCol: '#f0e4e4', wall: L.I_PLASTER, wallCol: '#f4e8e6', ceil: L.I_PLASTER, ceilCol: '#ffffff', skirt: '#d8c0c0' },
    { floor: L.CONCRETE, floorCol: '#c8c4bc', wall: L.CONCRETE, wallCol: '#c8c4bc', wallTile: 2, ceil: L.CONCRETE, ceilCol: '#b8b4ac' },
  ][vr];
  const ext = rng.pick(['#e8e4dc', '#1a1a1a', '#d8d0c4']);
  return style(ib, S, { ext, extLayer: L.PAINT, frame: '#1a1a1a', glassA: 0.06 }, { frame: '#1a1a1a', swing: 'glass' }, 1.08, 'stone');
}
function boutiqueFill(ib) {
  const { r, d, W, D, left, cx, cz } = geo(ib), rng = ib.rng, vr = ib.variant;
  entry(ib, 1.8);
  // a sales desk at the back
  const ch = P.counter(ib, cx, r.z0 + 1.0, 0, Math.min(2.0, W * 0.35), 0.6, { top: vr === 2 ? L.CONCRETE : L.I_MARBLE, topCol: '#f4f0ea', front: L.PAINT, frontCol: vr === 1 ? '#e8c8c8' : '#2a2a2a' });
  ib.take(cx - 1.1, r.z0, cx + 1.1, r.z0 + 1.0);
  const fp = ib.at(cx + 0.4, r.z0 + 1.2, 0, r.y0 + ch);
  ib.m(L.WHITE_GLOSS).hex('#f4f4f4'); ib.mb.cyl(0, 0, 0, 0.07, 0.05, 0.2, 10, 1);
  ib.m(L.FOLIAGE).hex('#5a7a4a'); ib.mb.blob(0, 0.3, 0, 0.12, 0.14, 0.12, 6, 4, 0.3, 4);
  fp.end();
  ib.item(cx, r.y0 + 1.0, r.z0 + 1.9, { label: 'Sales desk', text: rng.pick(['A card with the shop\'s name pressed into thick paper, a vase of white flowers.', 'Tissue paper, ribbon, a pair of scissors laid exactly square.']), r: 1.1 });
  if (vr === 1) {
    // beauty: cosmetics cases and mirrors along the walls, a vanity
    for (const w of ['l', 'r']) run(ib, w, r.z0 + 0.3, r.z1 - 1.2, 1.4, 0.6, (x, z, a) => P.displayCase(ib, x, z, a, 1.4, 0.55, 'beauty'), { gap: 0.2 });
    const mx = left ? r.x1 - 0.05 : r.x0 + 0.05;
    run(ib, left ? 'r' : 'l', r.z1 - 1.2, r.z1 - 0.4, 0.6, 0.1, (x, z, a) => P.mirror(ib, x, z, a, 0.5, 0.7, 1.0), { max: 1 });
    void mx;
    if (ib.free(cx - 0.6, cz - 0.4, cx + 0.6, cz + 0.4, 0.3)) { const h = P.table(ib, cx, cz, 1.0, 0.6, { col: '#f4f0ec', top: L.WHITE_GLOSS, h: 0.75 }); P.tableTop(ib, cx, cz, h, 'cafe'); P.chair(ib, cx, cz + 0.6, PI, 'cafe', '#e8c8c8'); }
  } else {
    // clothes on few rails, jewellery cases, a plinth with a bag, a sofa
    for (const w of ['l', 'r']) {
      let k = 0;
      run(ib, w, r.z0 + 0.4, r.z1 - 1.0, 1.5, 0.55, (x, z, a) => {
        if (k++ % 2 === 0) P.clothesRail(ib, x, z, a, 1.5, 1.6, { wall: true, same: true, pal: vr === 2 ? ['#2a2a2a', '#e8e4dc', '#8a8478'] : ['#f4f0ea', '#2a2a2a', '#c8b8a0', '#8a2a2a'] });
        else P.shelfUnit(ib, x, z, a, 1.5, 0.4, 1.8, { empty: true, col: vr === 2 ? '#8a8478' : '#f4f2ee' });
      }, { gap: 0.4 });
    }
    if (ib.free(cx - 0.8, cz - 0.4, cx + 0.8, cz + 0.4, 0.4)) P.displayCase(ib, cx, cz - 0.3, 0, 1.2, 0.6, 'jewel');
    for (const [x, z] of [[cx - W * 0.25, cz + D * 0.15], [cx + W * 0.25, cz - D * 0.1]]) if (ib.free(x - 0.35, z - 0.35, x + 0.35, z + 0.35, 0.3)) plinth(ib, x, z);
    const sw = left ? 'r' : 'l';
    run(ib, sw, r.z1 - 2.4, r.z1 - 0.7, 1.6, 0.8, (x, z, a) => P.sofa(ib, x, z, a, 1.5, { col: vr === 2 ? '#3a3a3a' : '#c8b8a0', depth: 0.75 }), { max: 1 });
  }
  for (const x of [r.x0 + 0.6, r.x1 - 0.6]) if (ib.free(x - 0.3, r.z1 - 1.0, x + 0.3, r.z1 - 0.3)) { if (vr === 1) P.plant(ib, x, r.z1 - 0.6, 1.0, 'leafy'); else P.mannequin(ib, x, r.z1 - 0.65, PI, rng.pick(['#f4f0ea', '#1a1a1a'])); }
  if (vr === 2) { const n = Math.max(2, Math.round(W / 2.2)); for (let k = 0; k < n; k++) P.pendant(ib, r.x0 + W * (k + 0.5) / n, cz, Math.min(2.4, r.y1 - r.y0 - 0.6), { shade: 'drum', col: '#1a1a1a', light: k < 3 ? '#fff0dc' : false, i: 1.4 }); }
  else shopLights(ib, { kind: 'down', sx: 1.4, sz: 1.6, col: '#fff6ec', pts: 4, i: 1.3 });
  services(ib, { cassette: true, outlets: 2 });
  dressWalls(ib, 2, ['frame'], { walls: ['b'], free: false });
  void d;
}
// a white plinth with a bag or a vase on it
function plinth(ib, x, z) {
  const rng = ib.rng, p = ib.at(x, z, 0);
  bx(ib, L.PAINT, '#f4f2ee', -0.25, 0, -0.25, 0.25, 0.95, 0.25, { sides: 15 });
  ib.m(L.PAINT).hex(rng.pick(['#2a2a2a', '#8a4a2a', '#e8d0b0', '#6a2a3a']));
  if (rng.chance(0.5)) ib.mb.rbox(-0.15, 0.95, -0.07, 0.15, 1.18, 0.07, 0.03, 2, 0.02);
  else ib.mb.cyl(0, 0.95, 0, 0.08, 0.05, 0.3, 10, 1);
  p.solid(-0.25, 0, -0.25, 0.25, 0.95, 0.25);
  p.take(-0.3, -0.3, 0.3, 0.3);
  p.item(0, 1.0, 0.6, { label: 'Look closer', text: rng.pick(['A leather bag on a white plinth. There is no price, which tells you the price.', 'A single ceramic vase, signed underneath.']), r: 0.9 });
  p.end();
}

// ================================================================ cafe
function cafeStyle(ib) {
  const vr = ib.variant, fc = frontCols(ib), wood = ib.v.front && ib.v.front.style === 'wood';
  const S = [
    { floor: L.I_WOODFLOOR, floorCol: '#7a5a40', wall: L.I_PLASTER, wallCol: '#e8dcc4', ceil: L.WOOD, ceilCol: '#5a3a28', ceilTile: 2, wain: { layer: L.WOOD, col: '#6a4a30', h: 1.05, tile: 1, rail: '#4a3020' } },
    { floor: L.I_WOODFLOOR, floorCol: '#e8dcc8', wall: L.CONCRETE, wallCol: '#d8d4cc', wallTile: 2, ceil: L.I_PLASTER, ceilCol: '#f4f2ee', skirt: '#b8b4ac' },
    { floor: L.TILE_SMALL, floorCol: '#e8e4dc', floorTile: 1, wall: L.I_TILE_WHITE, wallCol: '#f4f4f0', ceil: L.I_PLASTER, ceilCol: '#2a2a2a' },
  ][vr];
  return style(ib, S, { ext: wood ? '#4a3020' : vr === 0 ? '#5a3a28' : fc.ext, extLayer: wood || vr === 0 ? L.WOOD : L.PAINT, frame: vr === 0 ? '#4a3020' : fc.frame, glassA: 0.1, frost: vr === 0 ? 0.0 : 0 }, { frame: fc.frame, wood: '#5a3a28', swing: vr === 1 ? 'glass' : 'wood' }, vr === 0 ? 0.78 : 1.0, vr === 2 ? 'tile' : 'wood');
}
function cafeFill(ib) {
  const { r, d, W, D, left, cx } = geo(ib), rng = ib.rng, vr = ib.variant;
  entry(ib, 1.7, 0.35);
  // the counter: along the back (kissa, modern) or along one side (stand)
  let cw;
  if (vr === 2) {
    // a coffee stand: the bar along one wall, stools facing it, the machine behind
    const s = left ? 'r' : 'l', sx = s === 'r' ? r.x1 : r.x0, a = s === 'r' ? -PI / 2 : PI / 2, sg = s === 'r' ? -1 : 1;
    const len = Math.min(D - 2.2, 4.5), zc = r.z0 + 0.3 + len / 2;
    P.shelfUnit(ib, sx, zc, a, len, 0.35, 1.6, { goods: L.I_GOODS, band: 2, col: '#2a2a2a', sparse: true });
    const ch = P.counter(ib, sx + sg * 1.0, zc, a, len, 0.55, { top: L.WOOD, topCol: '#c8a878', front: L.I_TILE_WHITE, frontCol: '#ffffff' });
    ib.take(Math.min(sx, sx + sg * 1.0), zc - len / 2, Math.max(sx, sx + sg * 1.0), zc + len / 2);
    espresso(ib, ...pt(sx + sg * 1.0, zc, a, -len / 2 + 0.6, 0.1), a + PI, ch);
    for (let z = zc - len / 2 + 0.4; z < zc + len / 2 - 0.2; z += 0.62) P.stool(ib, sx + sg * (1.0 + 0.6 + 0.35), z, a + PI, 0.72, '#2a2a2a', '#c8a878');
    ib.take(Math.min(sx + sg * 1.6, sx + sg * 2.3), zc - len / 2, Math.max(sx + sg * 1.6, sx + sg * 2.3), zc + len / 2);
    ib.item(...pt(sx + sg * 1.0, zc, a, 0, 0.9), r.y0 + 1.0, { label: 'Counter', text: 'A chalkboard lists today\'s beans: one from Ethiopia, one from somewhere nobody can spell.', r: 1.2 });
    menuBoard(ib, sx, zc, a, Math.min(2.0, r.y1 - r.y0 - 0.9));
    cw = 0;
  } else {
    cw = Math.min(W - 1.6, vr === 0 ? 3.6 : 3.2);
    const ccx = left ? r.x1 - 0.2 - cw / 2 : r.x0 + 0.2 + cw / 2;
    if (vr === 0) P.backBar(ib, ccx, r.z0, 0, cw, 1.3, 0.9);
    else P.shelfUnit(ib, ccx, r.z0, 0, cw, 0.35, 1.9, { goods: L.I_GOODS, band: 0, col: '#d8d4cc', sparse: true });
    const ch = P.counter(ib, ccx, r.z0 + 1.05, 0, cw, 0.6, { top: L.WOOD, topCol: vr === 0 ? '#5a3a24' : '#d8c4a4', front: L.WOOD, frontCol: vr === 0 ? '#4a3020' : '#e8dcc8' });
    ib.take(ccx - cw / 2, r.z0, ccx + cw / 2, r.z0 + 1.05);
    espresso(ib, ccx - cw / 2 + 0.6, r.z0 + 1.2, PI, ch);
    if (cw > 2) P.displayCase(ib, ccx + cw / 2 - 0.7, r.z0 + 1.68, PI, 1.1, 0.5, 'cake');
    P.register(ib, ccx + 0.1, r.z0 + 1.45, PI, ch);
    if (vr === 0) for (let x = ccx - cw / 2 + 0.4; x < ccx + cw / 2 - 0.3 && cw < 3.0; x += 0.65) P.stool(ib, x, r.z0 + 2.05, PI, 0.7, '#3a2a1a', '#7a2a22');
    ib.item(ccx, r.y0 + 1.0, r.z0 + 2.0, { label: 'Counter', text: vr === 0 ? rng.pick(['Siphon coffee bubbling over little flames. A sign: "Blend ¥550 / Toast set ¥750".', 'A row of cups on hooks, each one different. The owner chose one for you, once.']) : 'The menu is three coffees and a cheesecake. A note: "Back soon, help yourself to water."', r: 1.3 });
  }
  // seating: sofas along a wall (kissa), tables with chairs, a long table (modern), a window bar
  const col = vr === 0 ? rng.pick(['#7a2a2a', '#2a4a3a', '#6a4a2a']) : '#c8b090';
  if (vr === 0) run(ib, left ? 'l' : 'r', r.z0 + 2.2, r.z1 - 1.8, 1.4, 0.75, (x, z, a) => {
    P.sofa(ib, x, z, a, 1.3, { col, depth: 0.65, h: 0.42, backH: 0.5 });
    const [tx, tz] = pt(x, z, a, 0, 1.05);
    const h = P.table(ib, tx, tz, 0.7, 0.6, { col: '#5a3a24', h: 0.62 });
    P.tableTop(ib, tx, tz, h, 'cafe');
    const [qx, qz] = pt(x, z, a, 0, 1.75);
    if (ib.free(qx - 0.25, qz - 0.25, qx + 0.25, qz + 0.25)) P.chair(ib, qx, qz, a + PI, 'wood', '#5a3a24');
  }, { gap: 0.3 });
  const tz0 = r.z0 + (vr === 2 ? 1.0 : 2.4), tz1 = r.z1 - 1.6;
  if (vr === 1 && W > 5 && tz1 - tz0 > 2.6) {
    // long communal table
    const len = Math.min(3.6, tz1 - tz0 - 0.4), x = left ? r.x0 + W * 0.38 : r.x1 - W * 0.38, z = (tz0 + tz1) / 2;
    if (ib.free(x - 0.9, z - len / 2 - 0.4, x + 0.9, z + len / 2 + 0.4)) {
      const h = P.table(ib, x, z, 0.9, len, { col: '#c8a878', h: 0.74 });
      for (let k = 0; k < Math.floor(len / 0.65); k++) {
        const zz = z - len / 2 + 0.33 + k * 0.65;
        P.chair(ib, x - 0.72, zz, PI / 2, 'cafe', '#2a2a2a'); P.chair(ib, x + 0.72, zz, -PI / 2, 'cafe', '#2a2a2a');
        if (k % 2 === 0) P.tableTop(ib, x + (k % 4 ? 0.2 : -0.2), zz, h, 'cafe');
      }
      ib.take(x - 1.0, z - len / 2, x + 1.0, z + len / 2);
    }
  }
  // small tables for two wherever there is room
  for (let z = tz0 + 0.5; z < tz1 - 0.3; z += 1.7) for (let x = r.x0 + 0.9; x < r.x1 - 0.8; x += 1.8) {
    if (!ib.free(x - 0.75, z - 0.55, x + 0.75, z + 0.55, 0.15)) continue;
    const round = vr !== 0 && rng.chance(0.5);
    const h = P.table(ib, x, z, 0.65, 0.6, { round, col: vr === 0 ? '#5a3a24' : '#d8c4a4', h: 0.72, pedestal: true });
    P.chair(ib, x - 0.55, z, PI / 2, vr === 0 ? 'wood' : 'cafe', vr === 0 ? '#5a3a24' : null);
    P.chair(ib, x + 0.55, z, -PI / 2, vr === 0 ? 'wood' : 'cafe', vr === 0 ? '#5a3a24' : null);
    ib.take(x - 0.8, z - 0.3, x + 0.8, z + 0.3);
    P.tableTop(ib, x, z, h, 'cafe');
  }
  // a bar along the window with stools
  for (const [x0, x1] of [[r.x0 + 0.1, d.x0 - 0.4], [d.x1 + 0.4, r.x1 - 0.1]]) {
    if (x1 - x0 < 1.3 || !ib.free(x0, r.z1 - 1.0, x1, r.z1)) continue;
    const p = ib.at((x0 + x1) / 2, r.z1, PI);
    bx(ib, L.WOOD, vr === 0 ? '#5a3a24' : '#c8a878', -(x1 - x0) / 2, 1.0, 0, (x1 - x0) / 2, 1.04, 0.4, { sides: 15, bottom: true });
    for (const s of [-1, 1]) bx(ib, L.METAL, '#2a2a2a', s * ((x1 - x0) / 2 - 0.1) - 0.02, 0, 0.18, s * ((x1 - x0) / 2 - 0.1) + 0.02, 1.0, 0.22);
    p.solid(-(x1 - x0) / 2, 0.96, 0, (x1 - x0) / 2, 1.04, 0.4);
    p.end();
    for (let x = x0 + 0.35; x < x1 - 0.2; x += 0.6) P.stool(ib, x, r.z1 - 0.75, PI, 0.74, '#2a2a2a', vr === 0 ? '#7a2a2a' : '#c8a878');
    ib.take(x0, r.z1 - 1.0, x1, r.z1);
  }
  // lights, plants, books, a clock
  const n = Math.max(2, Math.round(W * D / 8));
  for (let k = 0; k < n; k++) {
    const x = r.x0 + W * ((k * 0.618 + 0.3) % 1 * 0.8 + 0.1), z = r.z0 + D * (k + 0.5) / n;
    P.pendant(ib, x, z, Math.min(2.2, r.y1 - r.y0 - 0.5), { shade: vr === 0 ? 'globe' : vr === 1 ? 'cone' : 'drum', col: vr === 1 ? '#e8e4dc' : '#2a2a2a', light: k < 4 ? (vr === 0 ? '#ffc888' : '#ffe0b8') : false, i: vr === 0 ? 1.1 : 1.3, range: 4.5 });
  }
  for (const [x, z] of [[r.x0 + 0.35, r.z1 - 0.35], [r.x1 - 0.35, r.z1 - 0.35], [cx, r.z0 + 2.2]]) if (ib.free(x - 0.25, z - 0.25, x + 0.25, z + 0.25)) P.plant(ib, x, z, 0.9, rng.chance(0.5) ? 'tall' : 'leafy');
  if (vr === 0) run(ib, left ? 'r' : 'l', r.z0 + 1.6, r.z1 - 1.5, 1.0, 0.35, (x, z, a) => P.bookshelf(ib, x, z, a, 1.0, 1.7, 0.32, { text: 'Old manga volumes with soft, swollen pages, and a newspaper from this morning.' }), { max: 1 });
  services(ib, { exit: vr !== 0, outlets: 3 });
  dressWalls(ib, vr === 0 ? 4 : 2, vr === 0 ? ['frame', 'clock', 'poster'] : ['frame', 'poster'], { free: false });
  void cw;
}
// espresso machine (or a siphon set) on a counter top of height h, facing a
function espresso(ib, x, z, a, h) {
  const p = ib.at(x, z, a, ib.r.y0 + h);
  bx(ib, L.METAL, '#c8c8c4', -0.32, 0, -0.22, 0.32, 0.38, 0.2, { sides: 15 });
  bx(ib, L.PAINT, '#8a2a22', -0.3, 0.38, -0.2, 0.3, 0.42, 0.18, { sides: 15 });
  for (const s of [-1, 1]) { bx(ib, L.METAL, '#2a2a2a', s * 0.15 - 0.04, 0.12, 0.2, s * 0.15 + 0.04, 0.17, 0.3); }
  ib.m(L.WHITE_GLOSS).hex('#f4f2ee');
  for (let k = 0; k < 4; k++) ib.mb.cyl(-0.24 + k * 0.08, 0.42, 0, 0.035, 0.03, 0.06, 8, 1);
  p.item(0, 0.3, 0.6, { label: 'Espresso machine', text: 'Still warm. The steam wand ticks as it cools.', r: 0.8 });
  p.end();
}
// a chalk menu board on a wall at height y
function menuBoard(ib, x, z, a, y) {
  const p = ib.at(x, z, a);
  bx(ib, L.WOOD, '#5a3a24', -0.55, y - 0.03, 0, 0.55, y + 0.83, 0.03, { sides: 15 });
  ib.m(L.PAINT).hex('#202422'); P.faceZ(ib.mb, -0.5, y, 0.5, y + 0.8, 0.031, 0, 0, 1, 1);
  P.decalZ(ib, 'chalk', 0, y + 0.4, 0.033, 0.9, 0.7);
  p.end();
}

// ================================================================ restaurant (ramen / izakaya / set meals)
function restaurantStyle(ib) {
  const vr = ib.variant, wood = ib.v.front && ib.v.front.style === 'wood', fc = frontCols(ib);
  const S = [
    { floor: L.TILE_SMALL, floorCol: '#a8a098', floorTile: 1, wall: L.I_TILE_WHITE, wallCol: '#f4f2ec', ceil: L.I_PLASTER, ceilCol: '#e8e4dc', wain: { layer: L.WOOD, col: '#7a5a3a', h: 0.95, tile: 1, rail: '#5a3a24' } },
    { floor: L.STONE_PATH, floorCol: '#8a847c', floorTile: 2, wall: L.I_PLASTER, wallCol: '#c8b89a', ceil: L.WOOD, ceilCol: '#4a3424', ceilTile: 1.5, wain: { layer: L.WOOD, col: '#5a3a24', h: 1.0, tile: 1, rail: '#3a2416' } },
    { floor: L.I_VINYL, floorCol: '#d8d0c0', wall: L.I_PLASTER, wallCol: '#efe8d8', ceil: L.I_CEILING, ceilCol: '#ffffff', skirt: '#8a7a68' },
  ][vr];
  return style(ib, S, { ext: wood ? '#4a3020' : fc.ext, extLayer: wood ? L.WOOD : L.PAINT, frame: wood ? '#3a2818' : fc.frame, glassA: 0.12, frost: wood || vr === 1 ? 0.75 : 0, lattice: wood && vr === 1 ? '#3a2818' : null }, { frame: fc.frame, wood: '#5a3a24', slide: 'lattice' }, vr === 2 ? 1.08 : 0.9, vr === 2 ? 'vinyl' : 'tile');
}
function restaurantFill(ib) {
  const { r, d, W, D, left, cx } = geo(ib), rng = ib.rng, vr = ib.variant;
  entry(ib, 1.6, 0.3);
  // the kitchen behind a counter across the back (all three), with stools in the ramen shop and izakaya
  const kd = Math.min(1.7, D * 0.28);
  const cz = r.z0 + kd;
  kitchen(ib, r.x0, r.x1, r.z0, cz - 0.05, vr);
  const cw = W - (vr === 2 ? 1.4 : 0.3), ccx = left ? r.x1 - 0.15 - cw / 2 : r.x0 + 0.15 + cw / 2;
  const ch = P.counter(ib, ccx, cz, 0, cw, 0.5, { top: L.WOOD, topCol: vr === 2 ? '#e8e0d0' : '#c8a070', front: L.WOOD, frontCol: vr === 2 ? '#d8d0c0' : '#6a4a30', h: vr === 2 ? 1.05 : 0.98 });
  ib.take(r.x0, r.z0, r.x1, cz);
  // a raised shelf on the counter (ramen and izakaya), stools
  if (vr !== 2) {
    const p = ib.at(ccx, cz, 0, r.y0 + ch);
    bx(ib, L.WOOD, '#5a3a24', -cw / 2, 0.2, 0, cw / 2, 0.24, 0.22, { sides: 15, bottom: true });
    for (let x = -cw / 2 + 0.1; x < cw / 2; x += 1.2) bx(ib, L.WOOD, '#5a3a24', x, 0, 0.0, x + 0.04, 0.2, 0.04);
    p.solid(-cw / 2, 0, 0, cw / 2, 0.24, 0.22);
    p.end();
    for (let x = ccx - cw / 2 + 0.35; x < ccx + cw / 2 - 0.2; x += 0.6) {
      P.stool(ib, x, cz + 0.85, PI, 0.68, '#2a2a2a', vr === 0 ? '#c83028' : '#5a3a24');
      if (rng.chance(0.5)) P.tableTop(ib, x, cz + 0.32, ch, vr === 0 ? 'ramen' : 'izakaya');
    }
    ib.take(ccx - cw / 2, cz, ccx + cw / 2, cz + 1.15);
  }
  ib.item(ccx, r.y0 + 1.1, cz + 0.9, { label: 'Counter', text: [
    rng.pick(['Steam drifts from a stock pot the size of a barrel. Pork bones, the smell says.', 'A jar of pickled ginger, chopsticks in a box, a pitcher of cold water sweating on the counter.']),
    rng.pick(['Grilled skewers on a rack over the charcoal, gone cold. Somebody left half a highball.', 'A cat-shaped chopstick rest. The specials are written on paper strips above the counter.']),
    rng.pick(['The kitchen hatch is open. Rice cookers the size of drums, a stack of trays.', 'A tea urn and a pile of stacked cups. The set meal of the day is mackerel.']),
  ][vr], r: 1.6 });
  P.menuWall(ib, ccx, cz - 0.05, 0, r.y1 - r.y0 - 0.75, Math.min(W - 0.6, 4), vr === 2 ? 'board' : 'strips');
  if (vr === 0) {
    // ticket machine by the door; a few tables at the front in a wider shop
    const tx = left ? d.x1 + 0.6 : d.x0 - 0.6;
    if (ib.free(tx - 0.45, r.z1 - 0.8, tx + 0.45, r.z1)) ticketMachine(ib, tx, r.z1, PI);
    else { const q = wallRect(ib, left ? 'l' : 'r', r.z1 - 1.0, 0.9, 0.8); if (freeR(ib, q)) ticketMachine(ib, ...wallAt(ib, left ? 'l' : 'r', r.z1 - 1.0)); }
    tables(ib, cz + 1.4, r.z1 - 1.3, 'plastic', 'ramen', 2);
    run(ib, left ? 'r' : 'l', cz + 1.3, r.z1 - 1.5, 0.7, 0.4, (x, z, a) => waterJug(ib, x, z, a), { max: 1 });
  } else if (vr === 1) {
    // a raised tatami area (koagari) along one side with low tables, the rest tables
    const s = left ? 'r' : 'l';
    const kw = Math.min(2.2, W * 0.45), z0 = cz + 1.3, z1 = r.z1 - 1.2;
    if (z1 - z0 > 1.6 && W > 4.4) koagari(ib, s, kw, z0, z1);
    tables(ib, cz + 1.4, r.z1 - 1.3, 'wood', 'izakaya', 3);
    // lanterns, sake barrels, beer crates
    const lx = left ? r.x0 + 0.5 : r.x1 - 0.5;
    if (ib.free(lx - 0.35, r.z1 - 1.4, lx + 0.35, r.z1 - 0.6)) { P.boxes(ib, lx, r.z1 - 1.3, PI, 2); }
    for (let k = 0; k < 3; k++) P.pendant(ib, r.x0 + W * (k + 0.5) / 3, cz + 1.3, Math.min(2.1, r.y1 - r.y0 - 0.55), { shade: 'paper', col: '#ffe0b0', light: k === 1 ? '#ffb070' : false, i: 1.0 });
  } else {
    // set-meal diner: tables for four, a tea urn, a television high on a bracket
    tables(ib, cz + 1.0, r.z1 - 1.2, 'plastic', 'diner', 4);
    const tw = left ? 'l' : 'r';
    run(ib, tw, cz + 0.8, r.z1 - 1.6, 0.7, 0.45, (x, z, a) => teaUrn(ib, x, z, a), { max: 1 });
    const [x, z, a] = wallAt(ib, left ? 'r' : 'l', cz + 1.6);
    const p = ib.at(x, z, a);
    bx(ib, L.METAL, '#3a3a3a', -0.1, r.y1 - r.y0 - 0.9, 0, 0.1, r.y1 - r.y0 - 0.7, 0.35);
    p.end();
    P.tv(ib, ...pt(x, z, a, 0, 0.3), a, r.y1 - r.y0 - 1.25, 0.8, 'tv');
  }
  // lights
  if (vr === 2) shopLights(ib, { sx: 2.2, sz: 2.4, w: 1.2, d: 0.25, col: '#f8f8ff', glow: 2.0, pts: 3, i: 1.3 });
  else {
    const n = Math.max(2, Math.round(W / 1.6));
    for (let k = 0; k < n; k++) P.pendant(ib, r.x0 + W * (k + 0.5) / n, cz + 0.4, Math.min(2.15, r.y1 - r.y0 - 0.6), { shade: vr === 0 ? 'cone' : 'paper', col: vr === 0 ? '#c83028' : '#ffe8c0', light: k % 2 === 0 && k < 5 ? '#ffd0a0' : false, i: 1.2, range: 4 });
  }
  services(ib, { exit: true, outlets: 2 });
  dressWalls(ib, vr === 2 ? 3 : 4, vr === 1 ? ['poster', 'notice', 'sign', 'flyer'] : ['poster', 'notice', 'clock'], { free: false, walls: [left ? 'l' : 'r'] });
}
// open kitchen across the back: stoves, pots, a hood, shelves of bowls
function kitchen(ib, x0, x1, z0, z1, vr) {
  const rng = ib.rng, w = x1 - x0, d = z1 - z0;
  const p = ib.at((x0 + x1) / 2, z0, 0);
  bx(ib, L.METAL, '#b8bcc0', -w / 2 + 0.05, 0, 0, w / 2 - 0.05, 0.9, 0.62, { sides: 15 });
  bx(ib, L.METAL, '#9a9ea2', -w / 2 + 0.05, 0.9, 0, w / 2 - 0.05, 0.93, 0.64, { sides: 15, bottom: true });
  // pots and burners
  for (let x = -w / 2 + 0.4; x < w / 2 - 0.4; x += rng.range(0.5, 0.8)) {
    if (rng.chance(0.65)) {
      const pr = rng.range(0.12, vr === 0 ? 0.26 : 0.18);
      ib.m(L.METAL).hex(rng.pick(['#c8c8c8', '#a8a8a8', '#3a3a3a']));
      ib.mb.cyl(x, 0.93, 0.32, pr, pr, rng.range(0.15, vr === 0 ? 0.45 : 0.25), 12, 1);
    } else { ib.m(L.METAL).hex('#2a2a2a'); ib.mb.cyl(x, 0.93, 0.32, 0.14, 0.14, 0.02, 10, 1); }
  }
  // hood and a shelf of bowls
  const H = ib.r.y1 - ib.r.y0;
  bx(ib, L.METAL, '#c8ccd0', -w / 2 + 0.05, H - 0.6, 0, w / 2 - 0.05, H - 0.05, Math.min(0.75, d), { sides: 15, bottom: true });
  bx(ib, L.WOOD, '#8a6a4a', -w / 2 + 0.05, 1.45, 0, w / 2 - 0.05, 1.48, 0.3, { sides: 15, bottom: true });
  for (let x = -w / 2 + 0.2; x < w / 2 - 0.2; x += 0.22) { ib.m(L.WHITE_GLOSS).hex(rng.pick(['#f4f2ee', '#c83028', '#2a2a2a', '#e8d8b0'])); ib.mb.cyl(x, 1.48, 0.15, 0.09, 0.06, 0.08, 10, 1); }
  p.solid(-w / 2, 0, 0, w / 2, 0.93, 0.64);
  p.emitter('fridge', 0, 1.2, 0.3);
  p.light(0, H - 0.7, 0.4, '#fff4e0', 1.0, 3.5);
  p.end();
}
// tables with chairs over a band of the room (z0..z1); seats per table: 2 / 3 / 4
function tables(ib, z0, z1, style, top, seats) {
  const { r } = geo(ib), rng = ib.rng;
  for (let z = z0 + 0.45; z < z1; z += seats >= 4 ? 1.9 : 1.6) for (let x = r.x0 + 0.9; x < r.x1 - 0.6; x += seats >= 4 ? 2.1 : 1.7) {
    const tw = seats >= 4 ? 1.1 : 0.75, td = 0.7;
    if (!ib.free(x - tw / 2 - 0.55, z - td / 2 - (seats >= 4 ? 0.5 : 0), x + tw / 2 + 0.55, z + td / 2 + (seats >= 4 ? 0.5 : 0), 0.1)) continue;
    const h = P.table(ib, x, z, tw, td, { col: style === 'wood' ? '#6a4a30' : '#d8d0c0', top: style === 'wood' ? L.WOOD : L.PAINT });
    if (seats >= 4) {
      for (const s of [-1, 1]) { P.chair(ib, x - 0.27, z + s * 0.6, s > 0 ? PI : 0, style, style === 'plastic' ? '#c84a3a' : null); P.chair(ib, x + 0.27, z + s * 0.6, s > 0 ? PI : 0, style, style === 'plastic' ? '#c84a3a' : null); }
      ib.take(x - tw / 2, z - 0.85, x + tw / 2, z + 0.85);
    } else {
      P.chair(ib, x - tw / 2 - 0.25, z, PI / 2, style); P.chair(ib, x + tw / 2 + 0.25, z, -PI / 2, style);
      ib.take(x - tw / 2 - 0.5, z - 0.3, x + tw / 2 + 0.5, z + 0.3);
    }
    if (rng.chance(0.7)) P.tableTop(ib, x, z, h, top);
  }
}
// a raised tatami platform along side wall s, kw wide, z0..z1, with low tables and cushions
function koagari(ib, s, kw, z0, z1) {
  const r = ib.r, rng = ib.rng, xa = s === 'r' ? r.x1 - kw : r.x0, xb = s === 'r' ? r.x1 : r.x0 + kw;
  const H = 0.38, edge = s === 'r' ? xa : xb;
  const p = ib.at(0, 0, 0);
  ib.m(L.I_TATAMI).hex('#ffffff'); ib.mb.flat(xa, z0, xb, z1, H, 1.8);
  bx(ib, L.WOOD, '#4a3020', Math.min(edge, edge + (s === 'r' ? 0.06 : -0.06)), 0, z0, Math.max(edge, edge + (s === 'r' ? 0.06 : -0.06)), H + 0.01, z1, { sides: 15 });
  ib.m(L.WOOD).hex('#3a2416'); ib.mb.box(xa, 0, z0 - 0.06, xb, H + 0.01, z0, { sides: 15 }); ib.mb.box(xa, 0, z1, xb, H + 0.01, z1 + 0.06, { sides: 15 });
  p.end();
  ib.solid(xa, r.y0 - 0.05, z0 - 0.06, xb, r.y0 + H, z1 + 0.06);
  ib.take(xa - 0.5, z0 - 0.06, xb, z1 + 0.06);
  // a step stone in front
  const sp = ib.at(s === 'r' ? xa - 0.25 : xb + 0.25, (z0 + z1) / 2, 0);
  bx(ib, L.CONCRETE, '#8a8680', -0.22, 0, -0.3, 0.22, 0.18, 0.3, { sides: 15 });
  sp.solid(-0.22, 0, -0.3, 0.22, 0.18, 0.3);
  sp.end();
  const ry = r.y0 + H;
  for (let z = z0 + 0.8; z < z1 - 0.5; z += 1.5) {
    const tx = (xa + xb) / 2;
    P.lowTable(ib, tx, z, Math.min(1.0, kw - 0.9), 0.7, { y: ry, col: '#5a3a24' });
    P.cushion(ib, tx, z - 0.6, 0, rng.pick(['#7a2a2a', '#2a3a5a', '#5a4a2a']), ry);
    P.cushion(ib, tx, z + 0.6, PI, rng.pick(['#7a2a2a', '#2a3a5a', '#5a4a2a']), ry);
    const tp = ib.at(tx, z, 0, ry + 0.35);
    ib.m(L.WHITE_GLOSS).hex('#e8d8a0'); ib.mb.cyl(0.1, 0, 0.05, 0.04, 0.035, 0.14, 8, 1);
    ib.m(L.WHITE_GLOSS).hex('#f4f2ee'); ib.mb.cyl(-0.12, 0, -0.05, 0.1, 0.08, 0.025, 10, 1);
    tp.end();
  }
  ib.item(s === 'r' ? xa - 0.4 : xb + 0.4, r.y0 + 0.6, (z0 + z1) / 2, { label: 'Tatami room', text: 'Take your shoes off before you step up. A row of slippers waits by the step stone.', r: 1.0 });
  // shoji screen on the wall behind
  const wp = ib.at(...wallAt(ib, s, (z0 + z1) / 2));
  ib.m(L.SHOJI).hex('#fff8e8'); P.faceZ(ib.mb, -(z1 - z0) / 2 + 0.2, H + 0.3, (z1 - z0) / 2 - 0.2, H + 1.6, 0.01, 0, 0, (z1 - z0) / 1.0, 1.3);
  wp.end();
}
// meal ticket machine, back at z = 0
function ticketMachine(ib, x, z, a) {
  const p = ib.at(x, z, a);
  bx(ib, L.PAINT, '#e8e8e4', -0.38, 0, 0, 0.38, 1.7, 0.55, { sides: 15 });
  ib.m(L.I_MENU, 0.5, F_ALWAYS).hex('#ffffff'); P.faceZ(ib.mb, -0.33, 0.95, 0.33, 1.6, 0.553, 0, 0.5, 1, 1);
  bx(ib, L.PAINT, '#2a2a2a', -0.3, 0.75, 0.55, 0.3, 0.88, 0.6);
  glow(ib, '#40e080', 1.2, 0.18, 0.79, 0.6, 0.26, 0.84, 0.603, { sides: 4 });
  p.solid(-0.38, 0, 0, 0.38, 1.7, 0.55);
  p.take(-0.38, 0, 0.38, 0.6);
  p.item(0, 1.2, 0.9, { label: 'Ticket machine', text: 'Buttons with photos of ramen: shoyu, miso, a spicy one in red. Hand the ticket over at the counter.', r: 0.9 });
  p.end();
}
function waterJug(ib, x, z, a) {
  const p = ib.at(x, z, a);
  bx(ib, L.WOOD, '#6a4a30', -0.3, 0, 0, 0.3, 0.9, 0.38, { sides: 15 });
  ib.m(L.METAL).hex('#c8c8c8'); ib.mb.cyl(-0.1, 0.9, 0.18, 0.09, 0.08, 0.25, 10, 1);
  ib.m(L.WHITE_GLOSS).hex('#e8f0f4'); for (let k = 0; k < 4; k++) ib.mb.cyl(0.06 + (k % 2) * 0.1, 0.9 + Math.floor(k / 2) * 0.1, 0.12 + (k % 2) * 0.06, 0.035, 0.03, 0.09, 8, 1);
  p.solid(-0.3, 0, 0, 0.3, 0.9, 0.38);
  p.take(-0.3, 0, 0.3, 0.4);
  p.item(0, 1.0, 0.6, { label: 'Water', text: 'Self-service cold water. You pour a cup. It tastes of the metal jug.', r: 0.8 });
  p.end();
}
function teaUrn(ib, x, z, a) {
  const p = ib.at(x, z, a);
  bx(ib, L.PAINT, '#e8e4dc', -0.35, 0, 0, 0.35, 0.85, 0.42, { sides: 15 });
  ib.m(L.METAL).hex('#c8c8c4'); ib.mb.cyl(0, 0.85, 0.2, 0.15, 0.15, 0.45, 12, 1);
  bx(ib, L.PAINT, '#2a2a2a', -0.04, 1.0, 0.35, 0.04, 1.06, 0.42);
  p.solid(-0.35, 0, 0, 0.35, 1.3, 0.42);
  p.take(-0.35, 0, 0.35, 0.45);
  p.item(0, 1.0, 0.65, { label: 'Tea urn', text: 'Free roasted green tea. The cups are stacked upside down in a basket.', r: 0.8 });
  p.end();
}

// ================================================================ bar
function barStyle(ib) {
  const vr = ib.variant, wood = ib.v.front && ib.v.front.style === 'wood';
  const S = [
    { floor: L.I_WOODFLOOR, floorCol: '#4a3424', wall: L.I_PLASTER, wallCol: '#5a4434', ceil: L.I_PLASTER, ceilCol: '#1a1614', wain: { layer: L.WOOD, col: '#3a2418', h: 1.1, tile: 1, rail: '#2a1810' } },
    { floor: L.TILE_SMALL, floorCol: '#8a8278', floorTile: 1, wall: L.I_TILE_WHITE, wallCol: '#e8e4dc', ceil: L.I_PLASTER, ceilCol: '#c8c0b0', skirt: '#4a3a2a' },
    { floor: L.I_CARPET, floorCol: '#a89888', wall: L.WOOD, wallCol: '#4a3020', wallTile: 2, ceil: L.I_PLASTER, ceilCol: '#1a1410' },
  ][vr];
  return style(ib, S, { ext: wood ? '#3a2418' : '#1a1614', extLayer: wood ? L.WOOD : L.PAINT, frame: '#2a1a10', glassA: 0.3, frost: 0.9, window: true }, { frame: '#2a1a10', wood: '#3a2418', solid: '#2a1a12', swing: 'solid', slide: 'lattice' }, vr === 1 ? 0.95 : 0.55, vr === 1 ? 'tile' : 'wood');
}
function barFill(ib) {
  const { r, W, D, left, cx } = geo(ib), rng = ib.rng, vr = ib.variant;
  entry(ib, 1.5, 0.3);
  // the bar runs along one side wall, front to back
  const s = left ? 'r' : 'l', sx = s === 'r' ? r.x1 : r.x0, a = s === 'r' ? -PI / 2 : PI / 2, sg = s === 'r' ? -1 : 1;
  const len = Math.min(D - 1.9, 6.5), zc = r.z0 + 0.25 + len / 2;
  if (vr !== 1) P.backBar(ib, sx, zc, a, len, Math.min(1.5, r.y1 - r.y0 - 1.2), 0.9);
  else P.fridgeWall(ib, sx, zc, a, Math.min(len, 2.6), 2.0, 0.65, { goods: L.I_BOTTLES, header: '#ffe8c0', text: 'Beer, chu-hi and sake in a humming fridge with a sticky door.' });
  const cb = sx + sg * 1.05;
  const ch = P.counter(ib, cb, zc, a, len, 0.55, { top: L.WOOD, topCol: vr === 2 ? '#2a1a10' : '#6a4228', front: L.WOOD, frontCol: '#3a2418', h: 1.05 });
  ib.take(Math.min(sx, cb), zc - len / 2, Math.max(sx, cb), zc + len / 2);
  // a foot rail and stools (not in the standing bar)
  const fp = ib.at(cb, zc, a);
  bx(ib, L.METAL, '#b89a5a', -len / 2, 0.2, 0.62, len / 2, 0.23, 0.65, { sides: 15, bottom: true });
  fp.end();
  if (vr !== 1) for (let z = zc - len / 2 + 0.35; z < zc + len / 2 - 0.2; z += 0.6) P.stool(ib, cb + sg * 0.95, z, a + PI, 0.76, '#2a2a2a', vr === 2 ? '#6a1a2a' : '#3a2a20');
  for (let k = 0; k < Math.floor(len / 0.9); k++) if (rng.chance(0.55)) P.tableTop(ib, ...pt(cb, zc, a, -len / 2 + 0.4 + k * 0.9, 0.35), ch, 'bar');
  ib.take(Math.min(cb, cb + sg * 1.25), zc - len / 2, Math.max(cb, cb + sg * 1.25), zc + len / 2);
  ib.item(...pt(cb, zc, a, len / 2 - 0.5, 0.9), r.y0 + 1.1, { label: 'Ask the bartender about something extra', buy: 'sub', shop: 'bar', r: 1.0 });
  ib.item(...pt(cb, zc, a, 0, 0.9), r.y0 + 1.1, { label: 'Bar', text: [
    rng.pick(['A coaster with a phone number on it. A highball with the ice still clinking.', 'Jazz from a turntable behind the bar. Nobody is pouring tonight, but the music plays on.']),
    rng.pick(['Paper menus taped to the tiles: beer ¥400, skewers ¥150. A plate of edamame shells.', 'A row of empty mugs, still cold. Someone\'s umbrella hangs on the counter edge.']),
    rng.pick(['A record sleeve leans on the bar. The candle on the counter has burnt low.', 'A long list of whiskies in a leather folder, most of them crossed out.']),
  ][vr], r: 1.5 });
  // the other side: standing tables (vr 1), sofas (vr 2), a narrow shelf (vr 0)
  const os = s === 'r' ? 'l' : 'r';
  if (vr === 1) {
    for (let z = r.z0 + 0.8; z < r.z1 - 1.4; z += 1.4) {
      const x = os === 'l' ? r.x0 + 0.7 : r.x1 - 0.7;
      if (!ib.free(x - 0.45, z - 0.45, x + 0.45, z + 0.45)) continue;
      const h = P.table(ib, x, z, 0.6, 0.6, { round: true, h: 1.05, col: '#3a2a20' });
      P.tableTop(ib, x, z, h, 'izakaya');
    }
    for (let k = 0; k < 3; k++) P.pendant(ib, r.x0 + W * (k + 0.5) / 3, r.z0 + D * 0.4, Math.min(2.1, r.y1 - r.y0 - 0.5), { shade: 'paper', col: '#fff0d0', light: k === 1 ? '#ffd0a0' : false });
    shopLights(ib, { sx: 3, sz: 3, w: 1.0, d: 0.2, col: '#fff8f0', glow: 1.6, pts: 2, i: 1.0 });
  } else if (vr === 2) {
    run(ib, os, r.z0 + 0.3, r.z1 - 1.4, 1.6, 1.6, (x, z, a2) => {
      P.sofa(ib, x, z, a2, 1.5, { col: rng.pick(['#4a1a22', '#2a2a3a', '#3a2a1a']), depth: 0.75 });
      P.lowTable(ib, ...pt(x, z, a2, 0, 1.2), 0.8, 0.5, { col: '#2a1a10' });
    }, { gap: 0.2 });
    run(ib, 'b', r.x0 + 0.2, r.x1 - 0.2, 1.0, 0.35, (x, z, a2) => P.bookshelf(ib, x, z, a2, 1.0, 1.6, 0.32, { goods: L.I_BOOKS, col: '#2a1a10', text: 'Records, hundreds of them. A turntable on the shelf turns with no record on it.' }), { max: 1 });
  } else {
    const p0 = wallAt(ib, os, zc);
    const p = ib.at(...p0);
    bx(ib, L.WOOD, '#3a2418', -len / 2 + 0.5, 1.05, 0, len / 2 - 0.5, 1.09, 0.25, { sides: 15, bottom: true });
    p.solid(-len / 2 + 0.5, 1.0, 0, len / 2 - 0.5, 1.09, 0.25);
    p.end();
  }
  // low warm light: pendants over the bar, a glow under the counter top
  if (vr !== 1) {
    for (let k = 0; k < Math.max(2, Math.round(len / 1.6)); k++) {
      const [x, z] = pt(cb, zc, a, -len / 2 + 0.7 + k * 1.6, 0.15);
      if (k * 1.6 > len - 0.8) break;
      P.pendant(ib, x, z, Math.min(2.0, r.y1 - r.y0 - 0.6), { shade: vr === 2 ? 'globe' : 'cone', col: '#b89a5a', light: k < 3 ? '#ffb070' : false, i: 0.9, range: 3.5 });
    }
    neonSign(ib, ...wallAt(ib, 'b', left ? r.x0 + 1.0 : r.x1 - 1.0), Math.min(2.0, r.y1 - r.y0 - 0.5));
  }
  if (ib.free(cx - 0.2, r.z1 - 0.5, cx + 0.2, r.z1 - 0.1)) P.umbrellaStand(ib, cx, r.z1 - 0.3, PI);
  services(ib, { ac: true, outlets: 2 });
  dressWalls(ib, vr === 1 ? 6 : 3, vr === 1 ? ['poster', 'notice', 'sign', 'flyer'] : ['frame', 'poster'], { walls: [os, 'b'], free: false });
  P.speaker(ib, ...wallAt(ib, 'b', left ? r.x1 - 0.6 : r.x0 + 0.6), 0.6);
}

// ================================================================ nightclub
function clubStyle(ib) {
  const vr = ib.variant;
  return style(ib,
    { floor: L.I_CARPET, floorCol: vr ? '#8a7a9a' : '#ffffff', wall: L.CONCRETE_DARK, wallCol: '#6a6278', wallTile: 3, ceil: L.CONCRETE_DARK, ceilCol: '#34343e' },
    { ext: '#151515', extLayer: L.PAINT, frame: '#151515', window: false },
    { solid: '#151515', frame: '#151515', swing: 'solid' }, 1.1, 'carpet');
}
function clubFill(ib) {
  const { r, W, D, left, cx } = geo(ib), rng = ib.rng, vr = ib.variant;
  entry(ib, 2.0, 0.4);
  // a raised DJ booth on the back wall, speakers either side
  const bw = Math.min(3.2, W * 0.4);
  const bp = ib.at(cx, r.z0, 0);
  bx(ib, L.CONCRETE_DARK, '#2a2a30', -bw / 2 - 0.6, 0, 0, bw / 2 + 0.6, 0.45, 1.8, { sides: 15 });
  bx(ib, L.PAINT, '#151515', -bw / 2, 0.45, 0.6, bw / 2, 1.5, 1.1, { sides: 15 });
  glow(ib, '#ff2a8a', 2.0, -bw / 2, 1.0, 1.1, bw / 2, 1.04, 1.102, { sides: 4 });
  bx(ib, L.METAL, '#2a2a2a', -0.6, 1.5, 0.7, -0.15, 1.56, 1.0); bx(ib, L.METAL, '#2a2a2a', 0.15, 1.5, 0.7, 0.6, 1.56, 1.0);
  ib.m(L.PAINT).hex('#101010'); ib.mb.cyl(-0.38, 1.56, 0.85, 0.13, 0.13, 0.01, 14, 1); ib.mb.cyl(0.38, 1.56, 0.85, 0.13, 0.13, 0.01, 14, 1);
  bp.solid(-bw / 2 - 0.6, 0, 0, bw / 2 + 0.6, 0.45, 1.8);
  bp.solid(-bw / 2, 0.45, 0.6, bw / 2, 1.5, 1.1);
  bp.take(-bw / 2 - 0.6, 0, bw / 2 + 0.6, 1.8);
  bp.item(0, 1.4, 2.2, { label: 'DJ booth', text: rng.pick(['Two turntables and a mixer, a record still spinning with the needle up.', 'A laptop sticker-bombed beyond recognition. The booth smells of dry ice.']), r: 1.4 });
  bp.end();
  for (const s of [-1, 1]) P.speaker(ib, cx + s * (bw / 2 + 1.05), r.z0, 0, Math.min(2.4, r.y1 - r.y0 - 0.4));
  // the bar along one side
  const sd = left ? 'r' : 'l', sx = sd === 'r' ? r.x1 : r.x0, a = sd === 'r' ? -PI / 2 : PI / 2, sg = sd === 'r' ? -1 : 1;
  const len = Math.min(D * 0.5, 5), zc = r.z1 - 1.6 - len / 2;
  P.backBar(ib, sx, zc, a, len, 1.3, 0.9);
  P.counter(ib, sx + sg * 1.0, zc, a, len, 0.55, { top: L.METAL, topCol: '#2a2a2e', front: L.PAINT, frontCol: '#151518', h: 1.05 });
  const gp = ib.at(sx + sg * 1.0, zc, a);
  glow(ib, '#3ac8ff', 1.8, -len / 2, 0.08, 0.56, len / 2, 0.1, 0.58, { sides: 4 });
  gp.end();
  ib.take(Math.min(sx, sx + sg * 1.6), zc - len / 2, Math.max(sx, sx + sg * 1.6), zc + len / 2);
  ib.item(...pt(sx + sg * 1.0, zc, a, len / 2 - 0.5, 0.9), r.y0 + 1.1, { label: 'Party favours (end of the bar)', buy: 'sub', shop: 'club', r: 1.0 });
  ib.item(...pt(sx + sg * 1.0, zc, a, 0, 0.9), r.y0 + 1.1, { label: 'Bar', text: 'Plastic cups, a bucket of melting ice, drink tickets taped to the counter.', r: 1.3 });
  // a dance floor of lit tiles in the middle, sofas along the other wall
  const dz0 = r.z0 + 2.4, dz1 = r.z1 - 2.6, dx0 = r.x0 + (sd === 'l' ? 2.2 : 1.2), dx1 = r.x1 - (sd === 'r' ? 2.2 : 1.2);
  if (dz1 - dz0 > 1.5 && dx1 - dx0 > 1.5) {
    ib.home();
    const fl = ib.tb('club');
    const cols = ['#ff2a8a', '#2a8aff', '#ffd02a', '#8a2aff', '#2affc8'];
    for (let x = dx0; x < dx1 - 0.5; x += 0.8) for (let z = dz0; z < dz1 - 0.5; z += 0.8) {
      fl.mat(L.WHITE, 1.2, F_ALWAYS, 0).hex(cols[rng.int(0, cols.length - 1)]).flat(x + 0.02, z + 0.02, x + 0.78, z + 0.78, r.y0 + 0.006, 1);
    }
    ib.take(dx0, dz0, dx1, dz1);
  }
  const os = sd === 'r' ? 'l' : 'r';
  run(ib, os, r.z0 + 2.4, r.z1 - 1.4, 1.8, 0.8, (x, z, a2) => P.sofa(ib, x, z, a2, 1.7, { col: vr ? '#3a1a4a' : '#1a1a1a', depth: 0.75 }), { gap: 0.4 });
  // coloured lights that cycle (the manager animates lights marked anim)
  for (let k = 0; k < 3; k++) {
    const L1 = ib.light(cx + (k - 1) * W * 0.25, r.y1 - 0.4, r.z0 + D * 0.45, '#ff2a8a', 2.6, 10, { grp: 'club' });
    L1.anim = 'club'; L1.phase = k * 2.1;
    const lp = ib.at(cx + (k - 1) * W * 0.25, r.z0 + D * 0.45, 0, r.y1);
    bx(ib, L.METAL, '#151515', -0.12, -0.3, -0.12, 0.12, 0, 0.12, { sides: 15, bottom: true });
    lp.end();
  }
  // a mirror ball
  const mp = ib.at(cx, r.z0 + D * 0.5, 0, r.y1);
  ib.m(L.METAL, 0.4, F_ALWAYS).hex('#d8d8e0'); ib.mb.blob(0, -0.55, 0, 0.2, 0.2, 0.2, 10, 7, 0, 3);
  bx(ib, L.METAL, '#202020', -0.005, -0.35, -0.005, 0.005, 0, 0.005);
  mp.end();
  ib.light(cx, r.y1 - 0.5, r.z1 - 1.0, '#6a4aff', 1.1, 7, { grp: 'work' });
  services(ib, { ac: false, outlets: 2 });
  dressWalls(ib, 6, ['poster', 'sticker', 'flyer', 'graffiti'], { walls: ['l', 'r'], free: false });
}

// ================================================================ coin laundry
function laundryStyle(ib) {
  const fc = frontCols(ib);
  return style(ib,
    { floor: L.I_VINYL, floorCol: '#e8ecee', wall: L.I_PLASTER, wallCol: '#eef2f2', ceil: L.I_CEILING, ceilCol: '#ffffff', skirt: '#8a9aa0' },
    { ext: fc.ext, extLayer: L.PAINT, frame: '#c8ccd0', glassA: 0.08 },
    { frame: '#c8ccd0' }, 1.2, 'vinyl');
}
function laundryFill(ib) {
  const { r, W, D, left, cx } = geo(ib), rng = ib.rng, vr = ib.variant;
  entry(ib, 1.8, 0.4);
  // dryers stacked along one side, washers along the other (or an island of washers)
  const ds = left ? 'r' : 'l', ws = ds === 'r' ? 'l' : 'r';
  run(ib, ds, r.z0 + 0.1, r.z1 - 1.0, 0.82, 0.72, (x, z, a) => P.washer(ib, x, z, a, 'dryer'));
  if (vr === 1 && W > 5.2) {
    const len = Math.min(D - 3.4, 4.2), zc = r.z0 + 0.9 + len / 2;
    const ix = left ? r.x0 + W * 0.42 : r.x1 - W * 0.42;
    for (let z = zc - len / 2 + 0.36; z < zc + len / 2 - 0.3; z += 0.72) { P.washer(ib, ix, z, PI / 2, 'washer'); P.washer(ib, ix, z, -PI / 2, 'washer'); }
    ib.take(ix - 0.72, zc - len / 2, ix + 0.72, zc + len / 2);
    run(ib, ws, r.z0 + 0.3, r.z1 - 1.0, 1.4, 0.7, (x, z, a) => P.sofa(ib, x, z, a, 1.3, { back: false, col: '#3a5a7a', depth: 0.5, h: 0.45 }), { max: 2, gap: 0.3 });
  } else run(ib, ws, r.z0 + 0.1, r.z1 - 2.2, 0.72, 0.72, (x, z, a) => P.washer(ib, x, z, a, 'washer'));
  // the back: a folding table, detergent machine, a change machine, a bench
  const bt = run(ib, 'b', r.x0 + 0.9, r.x1 - 0.9, 1.5, 0.7, (x, z, a) => {
    const p = ib.at(x, z, a);
    bx(ib, L.PAINT, '#e8e8e4', -0.7, 0.85, 0, 0.7, 0.9, 0.6, { sides: 15, bottom: true });
    for (const sx of [-0.65, 0.65]) bx(ib, L.METAL, '#8a8a86', sx - 0.02, 0, 0.05, sx + 0.02, 0.85, 0.55);
    bx(ib, L.PAINT, rng.pick(['#3a6aa8', '#e8e4dc', '#c84a3a']), -0.3, 0.9, 0.15, 0.1, 0.94, 0.45);
    p.solid(-0.7, 0.8, 0, 0.7, 0.9, 0.6);
    p.item(0, 1.0, 0.9, { label: 'Folding table', text: 'Someone left a single sock and a paperback with a bus ticket as a bookmark.', r: 0.9 });
    p.end();
  }, { max: 1 });
  void bt;
  const vx = left ? r.x0 + 0.65 : r.x1 - 0.65;
  if (ib.free(vx - 0.5, r.z1 - 1.0, vx + 0.5, r.z1 - 0.1)) changeMachine(ib, ...wallAt(ib, left ? 'l' : 'r', r.z1 - 0.6));
  run(ib, 'b', r.x0 + 0.5, r.x1 - 0.5, 1.0, 0.8, (x, z, a) => P.vendingIn(ib, x, z, a), { max: 1 });
  if (ib.free(cx - 0.7, r.z1 - 1.9, cx + 0.7, r.z1 - 1.3) && vr !== 1) P.sofa(ib, cx, r.z1 - 1.9, 0, 1.3, { back: false, col: '#3a5a7a', depth: 0.5, h: 0.45 });
  run(ib, 'b', r.x0 + 0.3, r.x1 - 0.3, 0.7, 0.35, (x, z, a) => P.bookshelf(ib, x, z, a, 0.7, 1.2, 0.3, { goods: L.I_BOOKS, sparse: true, text: 'Manga magazines from last month and a guide to stain removal.' }), { max: 1 });
  P.trashBin(ib, left ? r.x1 - 1.1 : r.x0 + 1.1, r.z1 - 0.3, '#5a6a7a');
  shopLights(ib, { sx: 2.0, sz: 2.2, w: 1.2, d: 0.2, col: '#f0faff', glow: 2.3, pts: 3, i: 1.3 });
  services(ib, { cassette: false, outlets: 4 });
  dressWalls(ib, 5, ['notice', 'flyer', 'clock', 'poster'], { free: false, y: 1.7 });
}
function changeMachine(ib, x, z, a) {
  const p = ib.at(x, z, a);
  bx(ib, L.PAINT, '#e8e4dc', -0.3, 0.6, 0, 0.3, 1.6, 0.35, { sides: 15, bottom: true });
  glow(ib, '#f8d040', 1.0, -0.2, 1.35, 0.35, 0.2, 1.5, 0.352, { sides: 4 });
  bx(ib, L.PAINT, '#2a2a2a', -0.08, 1.0, 0.35, 0.08, 1.2, 0.37);
  p.solid(-0.3, 0.6, 0, 0.3, 1.6, 0.35);
  p.item(0, 1.2, 0.7, { label: 'Change machine', text: 'Notes to 100-yen coins. It clatters out ten coins into a steel cup.', r: 0.8 });
  p.end();
}

// ================================================================ game centre
function arcadeStyle(ib) {
  return style(ib,
    { floor: L.I_CARPET, floorCol: '#ffffff', wall: L.I_PLASTER, wallCol: '#5a5a78', ceil: L.I_CEILING, ceilCol: '#62627a' },
    { ext: '#1a1a2a', extLayer: L.PAINT, frame: '#c8c8c4', glassA: 0.08 },
    { frame: '#c8c8c4' }, 1.2, 'carpet');
}
function arcadeFill(ib) {
  const { r, d, W, D, left } = geo(ib), rng = ib.rng, vr = ib.variant;
  entry(ib, 2.2, 0.5);
  // crane games along the window, cabinets in back-to-back rows, rhythm / medal games at the back
  for (const [x0, x1] of [[r.x0 + 0.1, d.x0 - 0.5], [d.x1 + 0.5, r.x1 - 0.1]]) {
    for (let x = x0 + 0.5; x < x1 - 0.45; x += 1.0) if (ib.free(x - 0.48, r.z1 - 1.5, x + 0.48, r.z1)) P.arcadeCab(ib, x, r.z1, PI, 'crane');
  }
  for (const w of ['l', 'r']) run(ib, w, r.z0 + 1.6, r.z1 - 1.6, 0.8, 1.5, (x, z, a) => P.arcadeCab(ib, x, z, a, vr === 1 && rng.chance(0.4) ? 'rhythm' : 'video'), { gap: 0.05 });
  run(ib, 'b', r.x0 + 0.2, r.x1 - 0.2, 1.3, 1.5, (x, z, a, k) => P.arcadeCab(ib, x, z, a, k % 2 ? 'medal' : vr === 1 ? 'rhythm' : 'video'), { gap: 0.2 });
  // an island of cabinets back to back down the middle
  const ix0 = r.x0 + 2.4, ix1 = r.x1 - 2.4;
  for (let x = ix0 + 0.4; x < ix1 - 0.3; x += 0.8) {
    const z = (r.z0 + r.z1) / 2;
    if (!ib.free(x - 0.4, z - 1.5, x + 0.4, z + 1.5)) continue;
    P.arcadeCab(ib, x, z + 0.02, 0, 'video');
    P.arcadeCab(ib, x, z - 0.02, PI, 'video');
  }
  // a change machine, a prize counter
  const cx = left ? r.x1 - 0.6 : r.x0 + 0.6;
  if (ib.free(cx - 0.4, r.z1 - 2.6, cx + 0.4, r.z1 - 1.6)) changeMachine(ib, ...wallAt(ib, left ? 'r' : 'l', r.z1 - 2.1));
  // flashing marquee strips along the walls and dim light
  for (const w of ['l', 'r', 'b']) {
    const [t0, t1] = span(ib, w), p = ib.at(...wallAt(ib, w, (t0 + t1) / 2));
    glow(ib, rng.pick(['#ff3a8a', '#3ac8ff', '#ffd03a']), 2.2, -(t1 - t0) / 2, r.y1 - r.y0 - 0.25, 0.0, (t1 - t0) / 2, r.y1 - r.y0 - 0.2, 0.03, { sides: 4, bottom: true });
    p.end();
  }
  shopLights(ib, { kind: 'down', sx: 2.2, sz: 2.2, col: '#e8e0ff', pts: 4, i: 1.6, range: 6.5 });
  for (let k = 0; k < 2; k++) { const L1 = ib.light(r.x0 + W * (k + 0.5) / 2, r.y1 - 0.5, r.z0 + D * 0.5, '#ff4aa0', 1.0, 6, { grp: 'deco' }); L1.anim = 'arcade'; L1.phase = k * 3; }
  services(ib, { cassette: true, outlets: 2 });
  dressWalls(ib, 4, ['poster', 'sign'], { free: false, y: 2.0, glow: 0.8 });
  ib.emitter('arcade', (r.x0 + r.x1) / 2, r.y0 + 1.2, (r.z0 + r.z1) / 2);
  ib.emitter('arcade', d.x0, r.y0 + 1.2, r.z1 - 1.2);
}

// ================================================================ office lobby
function lobbyStyle(ib) {
  const vr = ib.variant;
  return style(ib,
    { floor: L.I_MARBLE, floorCol: vr ? '#d8d0c4' : '#f0ece6', floorTile: 3, wall: vr ? L.I_MARBLE : L.I_PLASTER, wallCol: vr ? '#c8c0b4' : '#e8e6e2', wallTile: 3, ceil: L.I_PLASTER, ceilCol: '#f4f4f2', skirt: '#3a3a3a', cornice: '#e8e8e4' },
    { ext: '#3a3c40', extLayer: L.METAL, frame: '#2a2c30', glassA: 0.1 },
    { frame: '#2a2c30' }, 1.0, 'stone');
}
function lobbyFill(ib) {
  const { r, W, D, H, left, cx } = geo(ib), rng = ib.rng, v = ib.v;
  entry(ib, 3.0, 0.8);
  // an elevator core against the back wall: two cars (one in a narrow lobby)
  const n = W > 11 ? 2 : 1;
  const coreW = n * 1.9 + 0.4, cd = 1.85;
  const ccx = cx + (W > coreW + 5 ? (left ? 1.5 : -1.5) : 0);
  elevatorCore(ib, ccx, coreW, cd, n);
  // reception desk to one side, a directory board, sofas, plants
  const rx = left ? r.x1 - 2.2 : r.x0 + 2.2;
  const rw = Math.min(2.8, W * 0.28);
  if (ib.free(rx - rw / 2, r.z0 + D * 0.45 - 0.6, rx + rw / 2, r.z0 + D * 0.45 + 1.2)) {
    const ch = P.counter(ib, rx, r.z0 + D * 0.45, 0, rw, 0.7, { top: L.I_MARBLE, topCol: '#f4f0ea', front: L.WOOD, frontCol: '#5a3a24', h: 1.05 });
    P.register(ib, rx - 0.3, r.z0 + D * 0.45 + 0.15, 0, ch - 0.25);
    ib.take(rx - rw / 2, r.z0 + D * 0.45 - 0.9, rx + rw / 2, r.z0 + D * 0.45);
    P.chair(ib, rx + 0.3, r.z0 + D * 0.45 - 0.5, 0, 'office');
    ib.item(rx, r.y0 + 1.1, r.z0 + D * 0.45 + 1.2, { label: 'Reception', text: 'A sign: "Visitors please register". The desk lamp is on; the chair is empty.', r: 1.4 });
  }
  const dw = left ? 'l' : 'r';
  run(ib, dw, r.z0 + 0.6, r.z1 - 1.6, 1.4, 0.15, (x, z, a) => {
    const p = ib.at(x, z, a);
    bx(ib, L.METAL, '#2a2c30', -0.6, 0.9, 0, 0.6, 2.2, 0.06, { sides: 15 });
    ib.m(L.WHITE, 1.1, F_ALWAYS).hex('#f4f4f0'); P.faceZ(ib.mb, -0.55, 0.95, 0.55, 2.15, 0.062, 0, 0, 1, 1);
    for (let k = 0; k < 9; k++) bx(ib, L.PAINT, '#2a2a2a', -0.5, 1.02 + k * 0.125, 0.063, -0.5 + rng.range(0.4, 0.95), 1.06 + k * 0.125, 0.066);
    p.item(0, 1.5, 0.6, { label: 'Directory', text: `${v.name}: ${['insurance', 'a design studio', 'dental clinic', 'English school', 'accountants', 'a travel agency', 'trading company'].sort(() => rng.next() - 0.5).slice(0, 4).join(', ')}, and three floors of something called "Solutions".`, r: 1.0 });
    p.end();
  }, { max: 1 });
  for (let z = r.z1 - 2.2; z > r.z0 + 2.4; z -= 2.4) {
    run(ib, left ? 'r' : 'l', z - 0.9, z + 0.9, 1.8, 0.85, (x2, z2, a) => P.sofa(ib, x2, z2, a, 1.7, { col: '#2a2a2e', depth: 0.8, arms: true }), { max: 1 });
  }
  for (const [x, z] of [[r.x0 + 0.5, r.z1 - 0.6], [r.x1 - 0.5, r.z1 - 0.6], [ccx - coreW / 2 - 0.5, r.z0 + 0.5], [ccx + coreW / 2 + 0.5, r.z0 + 0.5]]) if (ib.free(x - 0.3, z - 0.3, x + 0.3, z + 0.3)) P.plant(ib, x, z, 1.4, 'tall');
  // turnstile gates between the door and the lifts in a wide lobby
  if (W > 10 && D > 9) gates(ib, ccx, r.z0 + cd + 2.0, Math.min(4.4, W - 4));
  // lights: a grid of square panels, a tall ceiling
  shopLights(ib, { sx: 2.6, sz: 2.6, w: 0.6, d: 0.6, col: '#fffaf0', glow: 2.0, pts: 4, i: 1.4, range: 7 });
  services(ib, { cassette: true, outlets: 3 });
  dressWalls(ib, 2, ['frame'], { walls: [left ? 'r' : 'l'], y: 1.8, free: false });
  // a door to the fire stairs
  run(ib, 'b', r.x0 + 0.6, r.x1 - 0.6, 1.1, 0.9, (x, z, a) => wallDoor(ib, x, z, a, { steel: true, col: '#8a8e92', sign: 'plaque', label: 'Fire stairs', text: 'The door is alarmed: "Emergency use only".' }), { max: 1 });
  void H;
}
// a lift core against the back wall at cx (width cw, depth cd) with n cars
export function elevatorCore(ib, cx, cw, cd, n, o = {}) {
  const r = ib.r, rng = ib.rng;
  const z0 = r.z0, z1 = r.z0 + cd, H = r.y1 - r.y0;
  const p = ib.at(cx, z0, 0);
  // the core walls (stone), the cars inside
  bx(ib, L.I_MARBLE, o.wall || '#d8d4cc', -cw / 2, 0, cd - 0.15, cw / 2, H, cd, { sides: 15, bottom: false });
  p.end();
  const carW = 1.6;
  for (let k = 0; k < n; k++) {
    const ex = cx - cw / 2 + 0.2 + 1.9 * k + 0.95;
    const dw = 1.0, dh = 2.15;
    // the car: a box room behind the doors
    const cp = ib.at(ex, z0 + 0.05, 0);
    ib.m(L.METAL).hex('#b8bcc0');
    const cz0 = 0, cz1 = cd - 0.2;
    ib.mb.wall(-carW / 2, cz0, carW / 2, cz0, 0, dh + 0.25, 0, 0, 1, 1);
    ib.mb.wall(-carW / 2, cz1, -carW / 2, cz0, 0, dh + 0.25, 0, 0, 1, 1);
    ib.mb.wall(carW / 2, cz0, carW / 2, cz1, 0, dh + 0.25, 0, 0, 1, 1);
    ib.m(L.I_LOOP).hex('#8a8a90'); ib.mb.flat(-carW / 2, cz0, carW / 2, cz1, 0.01, 2);
    ib.m(L.WHITE, 1.4, F_ALWAYS).hex('#fff8ec'); ib.mb.flat(-carW / 2, cz0, carW / 2, cz1, dh + 0.25, 1, true);
    bx(ib, L.METAL, '#d8d8d4', carW / 2 - 0.25, 0.9, cz1 * 0.5, carW / 2 - 0.02, 1.4, cz1 * 0.5 + 0.2, { sides: 8 });
    // front wall of the car beside and above the doorway (inside the core)
    cp.solid(-carW / 2 - 0.15, 0, -0.05, -carW / 2, dh + 0.3, cz1);
    cp.solid(carW / 2, 0, -0.05, carW / 2 + 0.15, dh + 0.3, cz1);
    cp.solid(-carW / 2, 0, -0.05, carW / 2, dh + 0.3, 0.0);
    cp.solid(-carW / 2 - 0.15, dh + 0.25, -0.05, carW / 2 + 0.15, H, cz1 + 0.2);
    cp.item(carW / 2 - 0.4, 1.2, cz1 * 0.5 + 0.2, { label: 'Floor buttons', act: 'lift', text: rng.pick(['The buttons for the upper floors need a key card. You press "1" and the doors open again.', 'Floors 2 to 12 light up and go dark again. A key card reader blinks red.']), r: 0.7 });
    cp.light(0, dh, cz1 * 0.5, '#fff8ec', 0.8, 2.5, { grp: 'lift' });
    cp.end();
    // the wall of the core around this car's doorway
    const fp = ib.at(ex, z1, 0);
    const wl = 0.95;
    bx(ib, L.METAL, '#9aa0a4', -dw / 2 - 0.08, 0, -0.02, -dw / 2, dh + 0.08, 0.02, { sides: 15 });
    bx(ib, L.METAL, '#9aa0a4', dw / 2, 0, -0.02, dw / 2 + 0.08, dh + 0.08, 0.02, { sides: 15 });
    bx(ib, L.METAL, '#9aa0a4', -dw / 2 - 0.08, dh, -0.02, dw / 2 + 0.08, dh + 0.08, 0.02, { sides: 15 });
    // call button and a floor indicator
    bx(ib, L.METAL, '#c8c8c4', dw / 2 + 0.2, 1.05, 0, dw / 2 + 0.3, 1.25, 0.015);
    glow(ib, '#ff9a3a', 1.6, dw / 2 + 0.23, 1.15, 0.015, dw / 2 + 0.27, 1.19, 0.02);
    glow(ib, '#ff6a2a', 1.8, -0.12, dh + 0.15, 0.0, 0.12, dh + 0.25, 0.02, { sides: 4 });
    fp.item(dw / 2 + 0.25, 1.15, 0.5, { label: 'Call the lift', act: 'call', r: 1.0 });
    fp.end();
    void wl;
    // its doors (run by the manager)
    ib.inner.push({ x0: ex - dw / 2, x1: ex + dw / 2, y0: r.y0, h: dh, z: z1 + 0.03, kind: 'elev', inner: true, lift: true });
  }
  // the core's front face between and beside the doorways (marble), as a wall with openings
  const ops = ib.inner.filter((d) => d.lift).map((d) => ({ x0: d.x0, x1: d.x1, y0: 0, y1: d.h }));
  const fpW = ib.at(0, z1, 0);
  ib.m(L.I_MARBLE).hex(o.wall || '#d8d4cc');
  for (const q of solidPieceList(cx - cw / 2, cx + cw / 2, 0, H, ops.map((o) => ({ ...o, x0: o.x0, x1: o.x1 })))) {
    ib.mb.box(q.x0, q.y0, -0.15, q.x1, q.y1, 0, { sides: 4 | (q.x0 <= cx - cw / 2 + 1e-3 ? 8 : 0) | (q.x1 >= cx + cw / 2 - 1e-3 ? 2 : 0), bottom: q.y0 > 0.01 });
    ib.solid(q.x0, r.y0 + q.y0, z1 - 0.15, q.x1, r.y0 + q.y1, z1);
  }
  fpW.end();
  // the core's sides and back are solid (the car interiors were carved out above)
  ib.solid(cx - cw / 2, r.y0, z0, cx - cw / 2 + 0.2, r.y1, z1);
  ib.solid(cx + cw / 2 - 0.2, r.y0, z0, cx + cw / 2, r.y1, z1);
  ib.take(cx - cw / 2, z0, cx + cw / 2, z1 + 1.4);
}
function solidPieceList(x0, x1, y0, y1, ops) {
  const xs = [x0, x1];
  for (const o of ops) xs.push(o.x0, o.x1);
  xs.sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < xs.length - 1; i++) {
    const a = xs[i], b = xs[i + 1];
    if (b - a < 1e-4) continue;
    const m = (a + b) / 2, o = ops.find((q) => q.x0 < m && q.x1 > m);
    if (o) { if (y1 > o.y1) out.push({ x0: a, x1: b, y0: o.y1, y1 }); }
    else out.push({ x0: a, x1: b, y0, y1 });
  }
  return out;
}
// ticket gates in a row across the room at z
function gates(ib, cx, z, w) {
  const n = Math.max(2, Math.floor(w / 0.9));
  for (let k = 0; k <= n; k++) {
    const x = cx - w / 2 + (w / n) * k;
    if (!ib.free(x - 0.12, z - 0.6, x + 0.12, z + 0.6)) continue;
    const p = ib.at(x, z, 0);
    bx(ib, L.METAL, '#c8ccd0', -0.1, 0, -0.6, 0.1, 1.0, 0.6, { sides: 15 });
    glow(ib, k % 2 ? '#40e080' : '#40a0ff', 1.4, -0.11, 0.9, 0.3, 0.11, 0.95, 0.5);
    p.solid(-0.1, 0, -0.6, 0.1, 1.0, 0.6);
    p.end();
  }
  ib.item(cx, ib.r.y0 + 1.0, z + 0.9, { label: 'Security gates', text: 'The gates read a card you do not have. They are open tonight anyway.', r: 1.2 });
}

// ================================================================ department store hall
function atriumStyle(ib) {
  return style(ib,
    { floor: L.I_MARBLE, floorCol: '#f4f0ea', floorTile: 2.5, wall: L.I_MARBLE, wallCol: '#ece6dc', wallTile: 3, ceil: L.I_PLASTER, ceilCol: '#f8f6f2', cornice: '#d8c8a8', skirt: '#c8b898' },
    { ext: '#d8d0c0', extLayer: L.PAINT, frame: '#b8a070', glassA: 0.08 },
    { frame: '#b8a070' }, 1.15, 'stone');
}
function atriumFill(ib) {
  const { r, W, D, H, cx, cz } = geo(ib), rng = ib.rng;
  entry(ib, 3.2, 1.0);
  // an escalator up (stopped, roped off) at the back
  escalator(ib, cx + (rng.chance(0.5) ? -1 : 1) * Math.min(3, W * 0.2), r.z0, Math.min(D * 0.55, 7.5));
  // pillars
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = cx + sx * W * 0.28, z = cz + sz * D * 0.22;
    if (!ib.free(x - 0.4, z - 0.4, x + 0.4, z + 0.4)) continue;
    const p = ib.at(x, z, 0);
    bx(ib, L.I_MARBLE, '#e8e0d4', -0.35, 0, -0.35, 0.35, H, 0.35, { sides: 15 });
    bx(ib, L.METAL, '#c8a860', -0.37, 0, -0.37, 0.37, 0.12, 0.37, { sides: 15 });
    p.solid(-0.35, 0, -0.35, 0.35, H, 0.35);
    p.take(-0.5, -0.5, 0.5, 0.5);
    p.end();
  }
  // cosmetics and jewellery islands, perfume along the walls
  for (let z = r.z0 + D * 0.35; z < r.z1 - 3.0; z += 2.6) for (let x = r.x0 + 2.2; x < r.x1 - 2.0; x += 3.0) {
    if (!ib.free(x - 1.1, z - 1.1, x + 1.1, z + 1.1, 0.3)) continue;
    const kind = rng.pick(['beauty', 'jewel', 'beauty']);
    P.displayCase(ib, x, z - 0.6, 0, 1.4, 0.55, kind);
    P.displayCase(ib, x, z + 0.6, PI, 1.4, 0.55, kind);
    const sp = ib.at(x, z, 0);
    bx(ib, L.PAINT, '#f4f2ee', -0.7, 0, -0.05, 0.7, 2.0, 0.05, { sides: 15 });
    glow(ib, '#fff4ec', 1.4, -0.7, 2.0, -0.05, 0.7, 2.06, 0.05, { sides: 15 });
    sp.solid(-0.7, 0, -0.05, 0.7, 2.0, 0.05);
    sp.end();
  }
  for (const w of ['l', 'r']) run(ib, w, r.z0 + 0.6, r.z1 - 1.8, 1.6, 0.6, (x, z, a, k) => { if (k % 3 === 2) P.mannequin(ib, ...pt(x, z, a, 0, 0.4), a, rng.pick(['#f4f0ea', '#8a2a3a', '#1a1a1a'])); else P.shelfUnit(ib, x, z, a, 1.5, 0.4, 1.9, { goods: L.I_GOODS, band: 3, col: '#f4f2ee', sparse: true }); }, { gap: 0.6 });
  // information desk near the door
  const ix = cx + (W > 14 ? 3.4 : 2.4), iz = r.z1 - 2.6;
  if (ib.free(ix - 0.9, iz - 0.5, ix + 0.9, iz + 0.8)) {
    const ch = P.counter(ib, ix, iz - 0.3, 0, 1.6, 0.6, { top: L.I_MARBLE, topCol: '#f4f0ea', front: L.PAINT, frontCol: '#8a2a3a', h: 1.0 });
    void ch;
    ib.item(ix, r.y0 + 1.0, iz + 0.8, { label: 'Information', text: 'Floor guide: 1F cosmetics, 2F ladies, 3F gentlemen, 7F restaurants, roof garden closed for the season.', r: 1.2 });
  }
  // chandeliers: big glowing drums
  for (const sx of [-1, 1]) {
    const x = cx + sx * W * 0.22;
    const p = ib.at(x, cz, 0, r.y1);
    bx(ib, L.METAL, '#c8a860', -0.02, -0.8, -0.02, 0.02, 0, 0.02);
    ib.m(L.WHITE, 1.6, F_ALWAYS).hex('#fff4dc'); ib.mb.cyl(0, -1.3, 0, 0.6, 0.6, 0.5, 18, 3);
    ib.m(L.METAL).hex('#c8a860'); ib.mb.cyl(0, -0.82, 0, 0.64, 0.64, 0.03, 18, 3); ib.mb.cyl(0, -1.32, 0, 0.64, 0.64, 0.03, 18, 3);
    p.light(0, -1.5, 0, '#fff0d8', 1.8, 9);
    p.end();
  }
  shopLights(ib, { kind: 'down', sx: 2.4, sz: 2.4, col: '#fff6ec', pts: 2, i: 1.3, range: 6 });
  for (const [x, z] of [[r.x0 + 0.6, r.z1 - 0.7], [r.x1 - 0.6, r.z1 - 0.7]]) if (ib.free(x - 0.3, z - 0.3, x + 0.3, z + 0.3)) P.plant(ib, x, z, 1.5, 'tall');
  services(ib, { cassette: true, outlets: 2 });
}
function escalator(ib, x, z0, len) {
  const r = ib.r, H = r.y1 - r.y0, w = 1.2;
  const rise = Math.min(H - 0.2, len * 0.55);
  const p = ib.at(x, z0, 0);
  // a solid truss rising from the front end toward the back wall
  const za = len, zb = 0.0;
  bx(ib, L.METAL, '#b8bcc0', -w / 2 - 0.12, 0, za - 1.0, w / 2 + 0.12, 0.95, za, { sides: 15 });
  ib.m(L.METAL).hex('#8a8e92');
  for (let k = 0; k < 24; k++) {
    const t0 = k / 24, t1 = (k + 1) / 24;
    const zA = za - 1.0 - (za - 1.0 - zb) * t0, zB = za - 1.0 - (za - 1.0 - zb) * t1, y = 0.95 + rise * t1;
    ib.mb.box(-w / 2, y - 0.2, zB, w / 2, y, zA, { sides: 15 });
  }
  for (const s of [-1, 1]) {
    ib.m(L.WHITE_GLOSS, 0, 0).hex('#c8d4d8');
    ib.mb.quad(s * (w / 2 + 0.06), 0.95, za, s * (w / 2 + 0.06), 0.95, za - 1.0, s * (w / 2 + 0.06), 0.95 + rise + 0.9, zb, s * (w / 2 + 0.06), 1.9, za);
    ib.m(L.PAINT).hex('#202020');
    ib.mb.box(s * (w / 2 + 0.06) - 0.05, 1.9, za - 1.0, s * (w / 2 + 0.06) + 0.05, 1.97, za);
  }
  // a rope across the bottom: closed
  bx(ib, L.METAL, '#c8a860', -w / 2 - 0.2, 0, za + 0.3, -w / 2 - 0.12, 0.95, za + 0.38);
  bx(ib, L.METAL, '#c8a860', w / 2 + 0.12, 0, za + 0.3, w / 2 + 0.2, 0.95, za + 0.38);
  bx(ib, L.PAINT, '#8a1a2a', -w / 2 - 0.12, 0.8, za + 0.32, w / 2 + 0.12, 0.84, za + 0.36);
  p.solid(-w / 2 - 0.14, 0, zb, w / 2 + 0.14, Math.max(1.0, rise + 0.95), za);
  p.solid(-w / 2 - 0.2, 0, za, w / 2 + 0.2, 0.95, za + 0.4);
  p.take(-w / 2 - 0.4, zb, w / 2 + 0.4, za + 1.2);
  p.item(0, 1.0, za + 0.8, { label: 'Escalator', text: 'Stopped for the night. A stand reads: "Upper floors are closed. Thank you for shopping with us."', r: 1.2 });
  p.end();
}

// ================================================================ walk-up apartment hall and stairs
function walkupStyle(ib) {
  return style(ib,
    { floor: L.TILE_SMALL, floorCol: '#c8c0b4', floorTile: 1, wall: L.I_PLASTER, wallCol: '#e4e0d6', ceil: L.I_PLASTER, ceilCol: '#f0eee8', skirt: '#8a8478' },
    { ext: '#8a8478', extLayer: L.PAINT, frame: '#8a8e92', glassA: 0.15 },
    { frame: '#8a8e92' }, 0.95, 'tile');
}
function walkupFill(ib) {
  const { r, d, W, D, left } = geo(ib), rng = ib.rng, v = ib.v, b = v.b;
  entry(ib, 1.8, 0.3);
  // the first floor's level and a landing slab across the back
  const top = v.front.top, y2 = top + 0.02, ld = 1.6;
  const lz1 = r.z0 + ld;
  ib.home();
  ib.m(L.TILE_SMALL).hex('#c8c0b4'); ib.mb.flat(r.x0, r.z0, r.x1, lz1, y2, 1);
  ib.m(L.I_PLASTER).hex('#f0eee8'); ib.mb.flat(r.x0, r.z0, r.x1, lz1, y2 - 0.22, 2.4, true);
  ib.m(L.CONCRETE).hex('#c8c4bc'); ib.mb.wall(r.x0, lz1, r.x1, lz1, y2 - 0.22, y2, 0, 0, 1, 1);
  ib.solid(r.x0, y2 - 0.22, r.z0, r.x1, y2, lz1);
  // the stair flight along the far side wall, rising toward the back
  const sw = 1.0, sx0 = left ? r.x1 - sw : r.x0, sx1 = sx0 + sw;
  const rise = y2 - r.y0, run0 = Math.min(rise / 0.18 * 0.25, D - ld - 1.6);
  const z1s = lz1 + run0;
  P.stairs(ib, sx0, sx1, z1s, lz1, r.y0, y2, { layer: L.TILE_SMALL, col: '#b8b0a4', nosing: '#8a8a86', under: '#d8d4cc' });
  ib.take(sx0 - 0.1, lz1, sx1, z1s + 0.8);
  // railing along the open side of the flight and the landing edge
  const rx = left ? sx0 : sx1;
  ib.home();
  ib.m(L.METAL).hex('#5a5e62');
  for (let k = 0; k <= 8; k++) {
    const t = k / 8, z = z1s + (lz1 - z1s) * t, y = r.y0 + rise * t;
    ib.mb.box(rx - 0.02, y, z - 0.02, rx + 0.02, y + 0.95, z + 0.02);
  }
  ib.mb.beam(rx, r.y0 + 0.95, z1s, rx, y2 + 0.95, lz1, 0.05, 0.05);
  const ex0 = left ? r.x0 : sx1, ex1 = left ? sx0 : r.x1;
  ib.mb.box(ex0, y2 + 0.9, lz1 - 0.05, ex1, y2 + 0.95, lz1);
  for (let x = ex0 + 0.1; x < ex1; x += 0.12) ib.mb.box(x - 0.01, y2, lz1 - 0.04, x + 0.01, y2 + 0.9, lz1 - 0.02);
  ib.solid(ex0, y2, lz1 - 0.06, ex1, y2 + 0.95, lz1);
  // the landing's flats: doors on the back wall
  const nd = Math.max(2, Math.floor((W - 0.4) / 1.7));
  for (let k = 0; k < nd; k++) {
    const x = r.x0 + (W) * (k + 0.5) / nd;
    const num = `${2}0${k + 1}`;
    // the door nearest the top of the flight goes on up to the other floors
    if ((left && k === nd - 1) || (!left && k === 0)) {
      wallDoor(ib, x, r.z0, 0, { y: y2, w: 0.8, col: '#8a8e92', steel: true, label: 'Stairwell', text: 'The stairs carry on up behind a fire door. The residents\' floors are quiet.', sign: 'plaque' });
      continue;
    }
    wallDoor(ib, x, r.z0, 0, { y: y2, steel: true, col: rng.pick(['#5a6068', '#6a5a4a', '#4a5a6a', '#8a7a6a']), plate: true, label: `Flat ${num}`, text: rng.pick([`A name card in the slot reads "${rng.pick(['Tanaka', 'Suzuki', 'Kimura', 'Ono', 'Hayashi', 'Mori', 'Ishida'])}". Behind the door a television murmurs.`, 'Locked. A child\'s umbrella hangs from the door handle.', 'Locked. Newspapers have piled up in the mail slot.', 'Locked. You hear somebody washing dishes inside.']) });
    // a little lamp over each door
    const lp = ib.at(x, r.z0, 0, y2);
    glow(ib, '#fff0d8', 1.4, -0.08, 2.25, 0.0, 0.08, 2.35, 0.08);
    lp.end();
  }
  // the ground floor: mailboxes, a notice board, a bicycle-parking sign, a stair up beyond the landing
  const mx = left ? r.x0 : r.x1;
  run(ib, left ? 'l' : 'r', lz1 + 0.5, r.z1 - 1.0, 1.3, 0.35, (x, z, a) => P.mailboxes(ib, x, z, a, 4, 3, 0.9), { max: 1 });
  void mx;
  const nb = wallAt(ib, left ? 'l' : 'r', Math.max(lz1 + 0.6, r.z1 - 2.5));
  const np = ib.at(...nb);
  bx(ib, L.WOOD, '#6a4a30', -0.45, 1.2, 0, 0.45, 1.85, 0.03, { sides: 15 });
  ib.m(L.PAINT).hex('#c8b898'); P.faceZ(ib.mb, -0.42, 1.23, 0.42, 1.82, 0.031, 0, 0, 1, 1);
  np.end();
  for (let k = 0; k < 3; k++) P.wallPoster(ib, ...pt(nb[0], nb[1], nb[2], -0.25 + k * 0.25, 0.034), nb[2], 1.5 + (k % 2) * 0.1, 0.2, 'notice');
  ib.item(...pt(nb[0], nb[1], nb[2], 0, 0.5), r.y0 + 1.5, { label: 'Notice board', text: rng.pick(['"Garbage: burnables Tue/Fri, plastics Wed. Please separate bottles." Someone has drawn a cat.', '"Water inspection on the 14th." "Please don\'t leave bicycles in the hall." "Lost: a blue umbrella."']), r: 1.0 });
  // ceiling lights on both levels, a window over the landing
  ib.light((r.x0 + r.x1) / 2, r.y0 + Math.min(2.6, top - 0.3), (lz1 + r.z1) / 2, '#f4f0e8', 1.0, 5);
  P.panel(ib, (r.x0 + r.x1) / 2, (lz1 + r.z1) / 2, 0.5, 0.5, { col: '#f4f0e8', light: false, glow: 1.6 });
  const lp = ib.at((r.x0 + r.x1) / 2, (r.z0 + lz1) / 2, 0, r.y1);
  ib.tb('lamps').mat(L.WHITE, 1.6, F_ALWAYS, 0).hex('#fff4e0').cyl(0, -0.05, 0, 0.16, 0.16, 0.05, 12, 2);
  lp.light(0, -0.3, 0, '#fff0dc', 1.0, 5);
  lp.end();
  P.smokeDetector(ib, (r.x0 + r.x1) / 2 + 0.6, (r.z0 + lz1) / 2);
  const wy = y2 - r.y0 + 1.0;
  if (r.y1 - r.y0 - wy > 1.2) windowOn(ib, left ? r.x0 + 1.2 : r.x1 - 1.2, r.z1, PI, 1.0, 0.9, wy, { frame: '#8a8e92', pane: '#d8e4ea' });
  P.lightSwitch(ib, ...wallAt(ib, left ? 'r' : 'l', r.z1 - 0.4), 'main');
  void d; void b;
}

// ================================================================ apartment (one room flat)
function apartmentStyle(ib) {
  const vr = ib.variant;
  return style(ib,
    { floor: L.TILE_SMALL, floorCol: '#a8a098', floorTile: 1, wall: L.I_PLASTER, wallCol: ['#ece6da', '#f0f0ec', '#e8e2d4'][vr], ceil: L.I_PLASTER, ceilCol: '#f4f2ec', skirt: vr === 0 ? '#8a6a4a' : '#e8e4dc' },
    null,
    { steel: '#5a6068' }, 0.9, 'wood');
}
function apartmentFill(ib) {
  const { r, d, W, D, left } = geo(ib), rng = ib.rng, vr = ib.variant;
  // the genkan by the door, then a step up to the flat's floor
  const gz = r.z1 - 1.0;
  const fy = r.y0 + 0.12;
  const hx = left ? [d.x0 - 0.15, Math.min(r.x1, d.x1 + 0.9)] : [Math.max(r.x0, d.x0 - 0.9), d.x1 + 0.15];
  void hx;
  ib.home();
  ib.m(vr === 0 ? L.I_TATAMI : L.I_WOODFLOOR).hex(vr === 0 ? '#ffffff' : '#d8c4a8');
  ib.mb.flat(r.x0, r.z0, r.x1, gz, fy, vr === 0 ? 1.8 : 2);
  ib.m(L.WOOD).hex('#6a4a30'); ib.mb.wall(r.x1, gz, r.x0, gz, r.y0, fy, 0, 0, 1, 1);
  ib.mb.box(r.x0, fy - 0.03, gz - 0.06, r.x1, fy + 0.005, gz, { sides: 4 });
  ib.solid(r.x0, r.y0 - 0.02, r.z0, r.x1, fy, gz);
  ib.take(d.x0 - 0.3, gz, d.x1 + 0.3, r.z1);
  // shoe cabinet in the genkan, a pair of shoes
  const scx = left ? Math.min(r.x1 - 0.25, d.x1 + 0.3) : Math.max(r.x0 + 0.25, d.x0 - 0.3);
  if (Math.abs(scx - (d.x0 + d.x1) / 2) > 0.6) P.cabinet(ib, ...wallAt(ib, left ? 'r' : 'l', r.z1 - 0.5), 0.8, 0.9, 0.35, '#c8b898', { text: 'Shoes, an umbrella, a toolbox and a bag of rock salt for winter.', label: 'Shoe cupboard' });
  const sh = ib.at((d.x0 + d.x1) / 2 + 0.15, r.z1 - 0.55, PI);
  for (const s of [-1, 1]) bx(ib, L.PAINT, rng.pick(['#2a2a2a', '#e8e4dc', '#6a4a30']), s * 0.07 - 0.045, 0, -0.13, s * 0.07 + 0.045, 0.08, 0.13);
  sh.end();
  // the floor of the rest is raised: parts stand on it
  ib.r = Object.assign({}, ib.r, { y0: fy });
  const rr = ib.r;
  // a light switch by the door, the kitchen along one side, the unit bath on the other
  P.lightSwitch(ib, ...wallAt(ib, left ? 'l' : 'r', r.z1 - 0.35), 'main');
  const ks = left ? 'r' : 'l', bs = left ? 'l' : 'r';
  const kz = gz - 0.95;
  if (W > 2.6) P.kitchenette(ib, ...wallAt(ib, ks, kz), Math.min(1.8, D * 0.3), { col: rng.pick(['#e8e4dc', '#c8d0d4', '#e8dcc8']) });
  P.smallFridge(ib, ...wallAt(ib, ks, kz - Math.min(1.8, D * 0.3) / 2 - 0.4), 1.2);
  // the unit bath: a box with a door
  const bw = Math.min(1.3, W * 0.42), bd = 1.6;
  if (W > 2.8) {
    const bx0 = bs === 'l' ? r.x0 : r.x1 - bw, bx1 = bx0 + bw, bz1 = gz - 0.0, bz0 = bz1 - bd;
    if (ib.free(bx0, bz0, bx1, bz1)) {
      const p = ib.at(0, 0, 0);
      ib.m(L.I_PLASTER).hex('#e8e4dc');
      const H = rr.y1 - fy;
      ib.mb.box(bx0, fy, bz0, bx1, fy + H, bz0 + 0.06, { sides: bs === 'l' ? 1 | 2 : 1 | 8, bottom: false, top: false });
      ib.mb.box(bs === 'l' ? bx1 - 0.06 : bx0, fy, bz0, bs === 'l' ? bx1 : bx0 + 0.06, fy + H, bz1, { sides: bs === 'l' ? 2 : 8, top: false });
      p.end();
      ib.solid(bx0, fy, bz0, bx1, rr.y1, bz1);
      ib.take(bx0, bz0, bx1, bz1);
      wallDoor(ib, ...(bs === 'l' ? [bx1, (bz0 + bz1) / 2, PI / 2] : [bx0, (bz0 + bz1) / 2, -PI / 2]), { w: 0.65, col: '#f0ece4', label: 'Bathroom', text: rng.pick(['A unit bath: tub, toilet and sink in one moulded plastic room. A rubber duck on the tub edge.', 'The bathroom fan is running. Shampoo, a razor, a towel on the door hook.']) });
    }
  }
  // the main room at the back: bed or futon, a low table, the TV, a wardrobe, a window
  const mz0 = r.z0, mz1 = Math.min(gz - 1.7, r.z0 + D * 0.62);
  const ww = Math.min(W - 0.8, 1.7);
  windowOn(ib, (r.x0 + r.x1) / 2, r.z0, 0, ww, 1.15, 0.85, { curtain: rng.pick(['#c8d0d8', '#e8d8b8', '#8a9a7a', '#d8b8b8']), frame: '#c8c8c4', pane: '#d8e2e8' });
  P.airCon(ib, ...wallAt(ib, left ? 'l' : 'r', (mz0 + mz1) / 2 + 0.3));
  const bedS = left ? 'l' : 'r';
  const bedX = bedS === 'l' ? r.x0 + 0.55 : r.x1 - 0.55;
  if (vr === 0) P.bed(ib, bedX, r.z0 + 0.06, 0, 'futon', rng.pick(['#e8d0b8', '#c8d8e8', '#e8e0c8']));
  else P.bed(ib, bedX, r.z0 + 0.06, 0, 'bed', rng.pick(['#3a4a6a', '#8a8a86', '#c8a8a8']));
  const tx = bedS === 'l' ? Math.min(r.x1 - 0.7, r.x0 + 1.75) : Math.max(r.x0 + 0.7, r.x1 - 1.75), tz = (mz0 + mz1) / 2 + 0.4;
  if (ib.free(tx - 0.5, tz - 0.45, tx + 0.5, tz + 0.45)) {
    P.lowTable(ib, tx, tz, 0.8, 0.6, { kotatsu: vr === 0, quilt: rng.pick(['#8a3a3a', '#3a5a7a', '#6a5a3a']) });
    P.cushion(ib, tx, tz + 0.6, PI, rng.pick(['#6a2a2a', '#2a3a5a', '#5a4a2a']));
    const tp = ib.at(tx, tz, rng.range(0, 1), fy + 0.35);
    ib.m(L.WHITE_GLOSS).hex(rng.pick(['#f4f2ee', '#c83028'])); ib.mb.cyl(0.15, 0, 0.05, 0.05, 0.04, 0.09, 8, 1);
    if (vr === 2) { ib.m(L.PAINT).hex('#e8c040'); ib.mb.cyl(-0.12, 0, -0.05, 0.07, 0.06, 0.1, 10, 1); ib.m(L.PAINT).hex('#c83028'); ib.mb.cyl(-0.12, 0.1, -0.05, 0.075, 0.075, 0.005, 10, 1); }
    ib.m(L.PAINT).hex('#2a2a2a'); ib.mb.box(-0.05, 0, 0.1, 0.12, 0.01, 0.2);
    tp.end();
  }
  const tvS = bedS === 'l' ? 'r' : 'l';
  run(ib, tvS, mz0 + 0.3, mz1, 1.0, 0.45, (x, z, a) => {
    P.cabinet(ib, x, z, a, 1.0, 0.45, 0.4, '#6a4a30');
    P.tv(ib, ...pt(x, z, a, 0, 0.12), a, 0.45, 0.75, 'tv');
  }, { max: 1 });
  run(ib, tvS, mz0, mz1 + 0.6, 0.9, 0.6, (x, z, a) => P.cabinet(ib, x, z, a, 0.9, 1.8, 0.55, '#d8ccb8', { text: rng.pick(['Clothes on hangers, a suitcase on top, a box labelled "winter".', 'A futon for guests, folded. A bag of old letters.']), label: 'Closet' }), { max: 1 });
  if (vr === 1) run(ib, 'b', r.x0 + 0.2, r.x1 - 0.2, 1.0, 0.55, (x, z, a) => {
    const h = P.table(ib, x, z + 0.28, 1.0, 0.55, { col: '#e8e4dc', h: 0.72, top: L.PAINT });
    const mp = ib.at(x, z + 0.15, 0, fy + h);
    bx(ib, L.PAINT, '#151515', -0.25, 0.08, -0.02, 0.25, 0.38, 0.02, { sides: 15 });
    bx(ib, L.PAINT, '#2a2a2a', -0.03, 0, -0.03, 0.03, 0.08, 0.03);
    mp.end();
    P.chair(ib, x, z + 0.85, PI, 'office');
  }, { max: 1 });
  run(ib, 'b', r.x0 + 0.2, r.x1 - 0.2, 0.8, 0.3, (x, z, a) => P.bookshelf(ib, x, z, a, 0.8, 1.2, 0.3, { sparse: vr !== 2 }), { max: 1 });
  // moving boxes against the side walls, each leaving a clear way past it
  if (vr === 2 && W > 2.2) {
    for (let k = 0; k < 3; k++) {
      const sd = rng.chance(0.5), z = rng.range(mz0 + 0.6, mz1 - 0.3);
      const fx0 = sd ? r.x0 : r.x1 - 1.35, fx1 = sd ? r.x0 + 1.35 : r.x1;
      if (ib.free(fx0, z - 0.35, fx1, z + 0.35)) P.boxes(ib, sd ? r.x0 + 0.02 : r.x1 - 0.02, z, sd ? PI / 2 : -PI / 2, rng.int(1, 3));
    }
  }
  // laundry drying on a rail by the window, a plant, posters
  if (rng.chance(0.6)) { const lp = ib.at((r.x0 + r.x1) / 2, r.z0 + 0.25, 0); bx(ib, L.METAL, '#c8c8c4', -ww / 2, 2.0, 0, ww / 2, 2.02, 0.02); for (let x = -ww / 2 + 0.15; x < ww / 2 - 0.1; x += rng.range(0.15, 0.3)) bx(ib, L.PAINT, rng.pick(['#e8e4dc', '#3a5a8a', '#e8c8c8', '#2a2a2a']), x - 0.1, 1.45, -0.01, x + 0.1, 2.0, 0.01, { sides: 15 }); lp.end(); }
  const pq = [left ? r.x1 - 0.35 : r.x0 + 0.35, r.z0 + 0.35];
  if (ib.free(pq[0] - 0.25, pq[1] - 0.25, pq[0] + 0.25, pq[1] + 0.25)) P.plant(ib, pq[0], pq[1], 0.8, 'leafy');
  dressWalls(ib, vr === 2 ? 4 : 2, vr === 2 ? ['poster', 'sticker', 'frame'] : ['frame', 'clock'], { walls: [tvS, 'b'], free: false });
  // the ceiling lamp (on the switch) and a corridor light by the door
  const cl = ib.at((r.x0 + r.x1) / 2, (mz0 + mz1) / 2, 0, rr.y1);
  ib.m(L.PAINT).hex('#f4f2ec'); ib.mb.cyl(0, -0.09, 0, 0.3, 0.32, 0.08, 16, 2);
  ib.tb('lamps').mat(L.WHITE, 1.8, F_ALWAYS, 0).hex('#fff8ec').cyl(0, -0.095, 0, 0.29, 0.29, 0.006, 16, 2);
  cl.light(0, -0.35, 0, '#fff4e4', 1.3, 6);
  cl.end();
  const dl = ib.at((d.x0 + d.x1) / 2, r.z1 - 0.9, 0, rr.y1);
  ib.m(L.PAINT).hex('#f4f2ec'); ib.mb.cyl(0, -0.05, 0, 0.12, 0.12, 0.05, 10, 2);
  ib.tb('lamps').mat(L.WHITE, 1.6, F_ALWAYS, 0).hex('#fff0d8').cyl(0, -0.055, 0, 0.11, 0.11, 0.005, 10, 2);
  dl.light(0, -0.3, 0, '#ffe8cc', 0.6, 3.5);
  dl.end();
  P.smokeDetector(ib, (r.x0 + r.x1) / 2 + 0.4, (mz0 + mz1) / 2 - 0.5);
  P.outlet(ib, ...wallAt(ib, 'b', r.x0 + 0.4), 0.3);
  void rr;
}

// ---------------------------------------------------------------- registry
const DISTRICT_VARIANT = {
  restaurant: (dt, rng) => rng.weighted(dt === 'oldtown' || dt === 'shotengai' ? [[0, 2], [1, 4], [2, 2]] : dt === 'office' || dt === 'towers' ? [[0, 2], [1, 1], [2, 4]] : dt === 'neon' || dt === 'entertainment' ? [[0, 4], [1, 3], [2, 1]] : [[0, 3], [1, 2], [2, 2]]),
  konbini: (dt, rng) => (dt === 'oldtown' || dt === 'shotengai' || dt === 'suburb' ? (rng.chance(0.5) ? 1 : 0) : rng.chance(0.15) ? 1 : 0),
  bar: (dt, rng) => rng.weighted(dt === 'oldtown' || dt === 'shotengai' ? [[0, 2], [1, 4], [2, 1]] : dt === 'upscale' ? [[0, 3], [1, 0.5], [2, 3]] : [[0, 3], [1, 2], [2, 2]]),
  cafe: (dt, rng) => rng.weighted(dt === 'oldtown' || dt === 'shotengai' ? [[0, 4], [1, 1], [2, 1]] : dt === 'office' || dt === 'towers' ? [[0, 1], [1, 2], [2, 3]] : [[0, 2], [1, 3], [2, 1.5]]),
  clothing: (dt, rng) => rng.weighted(dt === 'alt' || dt === 'neon' ? [[0, 3], [1, 1], [2, 2]] : [[0, 1], [1, 3], [2, 2]]),
  vintage: (dt, rng) => rng.weighted(dt === 'oldtown' ? [[0, 1], [1, 3], [2, 1]] : dt === 'alt' ? [[0, 3], [1, 1], [2, 2]] : [[0, 2], [1, 2], [2, 1]]),
  boutique: (dt, rng) => rng.weighted(dt === 'upscale' ? [[0, 3], [1, 2], [2, 1]] : [[0, 1], [1, 2], [2, 2]]),
};
const LAYOUTS = {
  konbini: { n: 2, style: konbiniStyle, fill: konbiniFill },
  clothing: { n: 3, style: clothingStyle, fill: clothingFill },
  vintage: { n: 3, style: vintageStyle, fill: vintageFill },
  boutique: { n: 3, style: boutiqueStyle, fill: boutiqueFill },
  cafe: { n: 3, style: cafeStyle, fill: cafeFill },
  restaurant: { n: 3, style: restaurantStyle, fill: restaurantFill },
  bar: { n: 3, style: barStyle, fill: barFill },
  club: { n: 2, style: clubStyle, fill: clubFill },
  laundry: { n: 2, style: laundryStyle, fill: laundryFill },
  arcade: { n: 2, style: arcadeStyle, fill: arcadeFill },
  lobby: { n: 2, style: lobbyStyle, fill: lobbyFill },
  atrium: { n: 1, style: atriumStyle, fill: atriumFill },
  walkup: { n: 1, style: walkupStyle, fill: walkupFill },
  core: { n: 1, style: coreStyle, fill: coreFill },
  hall: { n: 1, style: hallStyle, fill: hallFill },
  // corridor units: furnished by their home theme (homes.js); untyped ones keep the three old flats
  apartment: { n: 3, style: (ib) => (ib.T ? homeStyle(ib) : apartmentStyle(ib)), fill: (ib) => (ib.T ? homeFill(ib) : apartmentFill(ib)) },
  home: { n: 1, style: homeStyle, fill: homeFill },
  hotelroom: { n: 1, style: homeStyle, fill: homeFill },
  ...ROOMS,
};

// Pick the venue's variant (once, from its seed and district) and name it.
export function chooseVariant(v) {
  if (v.variantSet) return v.variant;
  const Lk = LAYOUTS[v.kind] || { n: 1 };
  const rng = new RNG((v.seed ^ 0x2b1d) >>> 0);
  const pick = DISTRICT_VARIANT[v.kind];
  v.variant = pick ? pick(v.b.dt, rng) : rng.int(0, Lk.n - 1);
  if (v.kind === 'konbini' && v.variant === 0 && !v.brand) v.variant = 1;
  // (places named from the catalogue, place.js, keep their names)
  const nm = v.theme && v.name ? null : variantName(v.kind, v.variant, rng);
  if (nm) v.name = nm;
  if (v.kind === 'restaurant' && !v.name) v.name = 'Restaurant';
  v.variantSet = true;
  return v.variant;
}
export const VARIANT_LABELS = {
  restaurant: ['Ramen shop', 'Izakaya', 'Set-meal diner'],
  konbini: ['Convenience store', 'Corner shop'],
  bar: ['Bar', 'Standing bar', 'Record bar'],
  cafe: ['Kissaten', 'Café', 'Coffee stand'],
  clothing: ['Streetwear store', 'Clothing store', 'Denim store'],
  vintage: ['Vintage clothing', 'Antique shop', 'Records and books'],
  boutique: ['Boutique', 'Cosmetics boutique', 'Atelier'],
  club: ['Nightclub', 'Club lounge'],
  laundry: ['Coin laundry', 'Coin laundry'],
  arcade: ['Game centre', 'Game centre'],
  lobby: ['Office lobby', 'Office lobby'],
  atrium: ['Department store'],
  walkup: ['Apartment building'],
  apartment: ['Tatami flat', 'Studio flat', 'Student flat'],
};

// Style and fill of a venue into its build context
export function layout(ib) {
  const v = ib.v;
  ib.variant = chooseVariant(v);
  let Lk = LAYOUTS[v.kind];
  // shops with a recipe (a brand's or their trade's) are put together by retail.js
  const shop = hasRecipe(ib.T);
  if (shop) Lk = { style: retailStyle, fill: retailFill };
  // bars and clubs: nightlife.js
  const night = !shop && hasNight(ib);
  if (night) Lk = { style: nightStyle, fill: nightFill };
  // cafés, restaurants, everything that serves food: dining.js
  const eats = !shop && !night && hasDining(ib);
  if (eats) Lk = { style: diningStyle, fill: diningFill };
  // salons, clinics, laundries, services, game halls, lounges, konbini ...: trades.js
  const trade = !shop && !night && !eats && hasTrade(ib);
  if (trade) Lk = { style: tradeStyle, fill: tradeFill };
  const st = Lk.style(ib) || {};
  // the older kinds get their theme's extras after their own fill
  if (ib.T && !shop && !night && !eats && !trade && !ROOMS[v.kind] && v.kind !== 'home' && v.kind !== 'apartment' && v.kind !== 'hotelroom') { const f = Lk.fill; Lk = { ...Lk, fill: (ib) => { f(ib); themeFinish(ib); } }; }
  return { Lk, S: st.S, Fs: st.Fs, look: st.look || {} };
}
export { FRONT_T };
// shared with the themed rooms (rooms.js, homes.js)
export { geo, entry, wallRect, wallAt, span, freeR, run, pt, bx, glow, grid, services, cassette, wallDoor, windowOn, overWindow, dressWalls, shopLights, style, frontCols, track, neonSign, espresso, menuBoard, ticketMachine, waterJug, teaUrn, atm, crates, plinth, kitchen, tables, changeMachine };
