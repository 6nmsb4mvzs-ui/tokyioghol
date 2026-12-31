// Building planning (layout time), shells (always visible), and near detail.
import { RNG, clamp, hashF } from '../core/rng.js';
import { L, LAYER_META } from '../gfx/textures.js';
import { F_ALWAYS, F_GLASS, F_SWAY, F_CUTOUT, F_PLUG } from '../gfx/builder.js';
import { carve } from './interiors/plan.js';
import { SIGNS, SIGN_BY_KEY } from '../gfx/signs.js';
import { adFor } from './adplaces.js';
import { KONBINI, KONBINI_SHARE } from './data.js';
import { Frame, lin, isClear, claim } from './kit.js';
import { openAir } from './near.js';
import { nameBoards, board, signOf } from './shopsigns.js';
import { acUnit, tree, chochin, bicycle, vending, plantPot, nobori, wire, trashBins, bench, WARM, COOLW } from './props.js';
import { vehicle, randomCarKind, scooter } from './vehicles.js';
import { constructionSite } from './props2.js';
import { dealerOf, officeOf, carLotDetail } from './carlots.js';
import { planSite, siteStatic, siteDetail, skatepark } from './sites.js';
import { assignCorners, drawRoundedShell, drawShellLod, drawWalls, drawLoft, coversOf, faceSegments, forEachWindow, doorSpot, groundRow, shopData, shopSeed } from './facade.js';
import { solidRects, rectAt, roofLow } from './section.js';
import { shapeBuilding } from './forms.js';
import { formStatic, formRoofs, formRoof, pitchedRoof, refitSigns, partCols, wallAt } from './formdetail.js';
import { dressPalette } from './palette.js';
import { put } from './flora/plant.js';
import { planRoofKit, roofStatic, parapetR, rooftopNear, acUnit2 } from './roof.js';

const PI = Math.PI;
const FACADE_TILE = ['F_TILE_WHITE', 'F_TILE_BEIGE', 'F_TILE_GREY', 'F_TILE_BROWN', 'F_TILE_PINK', 'F_PANEL_GREEN', 'F_CONCRETE_RAW'];
const FACADE_COMM = ['F_COMMERCIAL', 'F_COMMERCIAL', 'F_KARAOKE', 'F_TILE_WHITE', 'F_TILE_GREY', 'F_GLASS_DARK', 'F_TILE_BEIGE'];
const FACADE_OFFICE = ['F_OFFICE_PUNCH', 'F_OFFICE_RIBBON', 'F_OFFICE_GRID', 'F_TILE_BEIGE', 'F_PANEL_GREEN', 'F_GLASS_SILVER'];
const FACADE_TOWER = ['F_GLASS_BLUE', 'F_GLASS_TEAL', 'F_GLASS_DARK', 'F_GLASS_SILVER', 'F_OFFICE_GRID', 'F_OFFICE_RIBBON'];
const NEON = ['#ff3b6b', '#ff8a1f', '#ffd21f', '#3bff9a', '#29d8ff', '#4f7bff', '#c44fff', '#ff4fd8', '#ffffff'];

function pick(rng, arr) { return L[rng.pick(arr)]; }

// Age swaps: without touching the planning random streams (the layout must stay the
// same), some buildings get the rougher walls of an older block. The share depends on
// the district.
const OLD_SHARE = {
  oldtown: 0.5, residential: 0.36, mixed: 0.34, harbor: 0.35, neon: 0.22, entertainment: 0.26, office: 0.06, upscale: 0.02, towers: 0,
  industrial: 0.45, port: 0.3, seaside: 0.3, alt: 0.55, suburb: 0.22, shotengai: 0.5,
};
const lotHash = (b, salt) => hashF(Math.round(b.lot.x0 * 10), Math.round(b.lot.z0 * 10), salt);
function aged(b, layer, pool, k = 1) {
  if (lotHash(b, 0x01d) >= (OLD_SHARE[b.dt] ?? 0.2) * k) return layer;
  return L[pool[Math.floor(lotHash(b, 0x02d) * pool.length)]];
}
const OLD_FACADES = ['F_MORTAR_OLD', 'F_STUCCO_PEEL', 'F_MORTAR_OLD', 'F_MOSAIC'];
const OLD_GROUND = ['G_SHUTTER_OLD', 'G_GRILLE', 'G_SHUTTER_OLD'];
// blank side walls: ALC panels, painted ALC, old mortar
function blankFor(b) {
  const h = lotHash(b, 0x0b1);
  const old = OLD_SHARE[b.dt] ?? 0.2;
  return h < old * 0.9 ? L.F_BLANK_MORTAR : h < 0.55 ? L.F_BLANK : L.F_BLANK_ALC;
}
function inset(r, a, b = a, c = a, d = a) { return { x0: r.x0 + a, z0: r.z0 + b, x1: r.x1 - c, z1: r.z1 - d }; }
function frontInset(lot, front, f, s, back) {
  // inset front by f, sides by s, back by back
  const r = { x0: lot.x0, z0: lot.z0, x1: lot.x1, z1: lot.z1 };
  if (front === 's') { r.z1 -= f; r.z0 += back; r.x0 += s; r.x1 -= s; }
  else if (front === 'n') { r.z0 += f; r.z1 -= back; r.x0 += s; r.x1 -= s; }
  else if (front === 'e') { r.x1 -= f; r.x0 += back; r.z0 += s; r.z1 -= s; }
  else { r.x0 += f; r.x1 -= back; r.z0 += s; r.z1 -= s; }
  return r;
}
const CURB = 0.14;
const opp = { n: 's', s: 'n', e: 'w', w: 'e' };

// ============================================================== planning
export function planBuilding(lot, city, rng) {
  const dt = lot.dtype;
  const w = lot.x1 - lot.x0, d = lot.z1 - lot.z0;
  const W = lot.front === 'n' || lot.front === 's' ? w : d;
  const D = lot.front === 'n' || lot.front === 's' ? d : w;
  const area = w * d;
  const nearStation = (city.allStations || city.stations).some((s) => Math.hypot(s.x - (lot.x0 + lot.x1) / 2, s.z - (lot.z0 + lot.z1) / 2) < (s.lineRef ? 160 : 220));
  const fronting = lot.block.edges[lot.front].kind;
  let type;
  const r = rng.next();
  // back lots: a little house, a walk-up or a shed squeezed in behind the street front
  const sparse = dt === 'suburb' || dt === 'harbor' || dt === 'industrial' || dt === 'port';
  if (lot.interior && area < 140) type = sparse ? (r < 0.5 ? 'parking' : 'garden') : r < 0.46 ? 'house' : r < 0.66 ? 'apaato' : r < 0.84 ? 'pencil' : r < 0.94 ? 'garden' : 'parking';
  else if (dt === 'towers') type = area > 1000 ? (r < 0.85 ? 'tower' : 'office') : area > 300 ? 'office' : 'pencil';
  else if (dt === 'office') type = area > 900 && r < 0.6 ? 'tower' : area > 280 ? 'office' : r < 0.7 ? 'pencil' : 'apartment';
  else if (dt === 'neon' || dt === 'entertainment') {
    // the tourist hubs: commercial high-rises wrapped in signs, a few real towers
    if (lot.corner && r < 0.08 && area > 120) type = 'konbini';
    else if (dt === 'neon' && area > 560 && W >= 22 && D >= 22 && r < 0.55) type = 'tower';
    else if (area > 800 && r < 0.45) type = 'dept';
    else if (dt === 'entertainment' && r < 0.16) type = 'hotel';
    else if (W < 7 && D < 14) type = 'izakaya';
    else if (r < 0.015) type = 'parking';
    else type = W > 12 ? 'commercial' : 'pencil';
  } else if (dt === 'upscale') {
    if (area > 700 && r < 0.45) type = 'dept';
    else if (r < 0.15) type = 'office';
    else type = 'commercial';
  } else if (dt === 'mixed') {
    if (lot.corner && r < 0.15 && area > 120) type = 'konbini';
    else if (r < 0.3) type = 'pencil';
    else if (r < 0.55) type = 'apartment';
    else if (r < 0.66) type = area > 250 ? 'office' : 'pencil';
    else if (r < 0.74) type = 'apaato';
    else if (r < 0.84) type = 'izakaya';
    else if (r < 0.865) type = 'parking';
    else type = 'house';
  } else if (dt === 'residential') {
    if (lot.corner && r < 0.08 && area > 140 && fronting !== 'alley') type = 'konbini';
    else if (r < 0.48) type = 'house';
    else if (r < 0.66) type = 'apaato';
    else if (r < 0.86) type = 'apartment';
    else if (r < 0.885) type = 'parking';
    else if (r < 0.915) type = 'shrine';
    else if (r < 0.98) type = 'izakaya';
    else type = 'garden';
  } else if (dt === 'oldtown') {
    if (r < 0.5) type = 'machiya';
    else if (r < 0.68) type = 'izakaya';
    else if (r < 0.84) type = 'house';
    else if (r < 0.9) type = 'apaato';
    else if (r < 0.94) type = 'shrine';
    else type = 'apartment';
  } else if (dt === 'harbor') {
    type = r < 0.65 ? 'warehouse' : r < 0.85 ? 'office' : 'parking';
  } else if (dt === 'industrial') {
    // works, sheds and tank farms on big lots, small workshops and housing at the edges
    if (area > 1400 && r < 0.16) type = 'tanks';
    else if (area > 600 && r < 0.6) type = 'factory';
    else if (r < 0.78) type = 'warehouse';
    else if (r < 0.86) type = 'parking';
    else if (r < 0.93) type = area > 300 ? 'office' : 'apaato';
    else type = 'house';
  } else if (dt === 'port') {
    if (area > 2400 && r < 0.42) type = 'boxyard';
    else if (area > 1600 && r < 0.56) type = 'tanks';
    else if (r < 0.84) type = 'warehouse';
    else if (r < 0.92) type = area > 400 ? 'factory' : 'parking';
    else type = 'office';
  } else if (dt === 'seaside') {
    // low beach town: houses, small flats, shops and eateries facing the sea
    if (lot.corner && r < 0.1 && area > 140) type = 'konbini';
    else if (r < 0.42) type = 'house';
    else if (r < 0.58) type = 'apartment';
    else if (r < 0.7) type = 'izakaya';
    else if (r < 0.8) type = 'commercial';
    else if (r < 0.92) type = 'apaato';
    else if (r < 0.95) type = 'parking';
    else type = 'garden';
  } else if (dt === 'alt') {
    // the underground scene: cramped walk-ups, bars, venues and old flats
    if (r < 0.3) type = 'pencil';
    else if (r < 0.5) type = 'izakaya';
    else if (r < 0.64) type = 'apaato';
    else if (r < 0.74) type = W > 11 ? 'commercial' : 'pencil';
    else if (r < 0.84) type = 'house';
    else if (r < 0.9) type = 'warehouse';
    else if (r < 0.92) type = 'parking';
    else type = 'apartment';
  } else if (dt === 'suburb') {
    if (r < 0.7) type = 'house';
    else if (r < 0.8) type = 'apaato';
    else if (r < 0.86) type = 'garden';
    else if (r < 0.9) type = 'field';
    else if (r < 0.94) type = 'apartment';
    else if (r < 0.97) type = 'shrine';
    else type = 'parking';
  } else if (dt === 'shotengai') {
    // shopping street: narrow two- and three-storey shop houses side by side
    if (r < 0.34) type = 'machiya';
    else if (r < 0.62) type = 'izakaya';
    else if (r < 0.82) type = 'pencil';
    else if (r < 0.9) type = 'house';
    else if (r < 0.95) type = 'apaato';
    else type = 'shrine';
  } else type = 'house';

  // size sanity
  if ((type === 'apartment' || type === 'apaato') && (W < 9 || D < 9)) type = W < 8 ? 'izakaya' : 'pencil';
  if (type === 'house' && (W < 6 || D < 7)) type = 'izakaya';
  if (type === 'konbini' && (W < 10 || D < 9)) type = 'pencil';
  if (type === 'tower' && (W < (dt === 'neon' ? 22 : 26) || D < (dt === 'neon' ? 22 : 26))) type = dt === 'neon' ? 'commercial' : 'office';
  if (type === 'factory' && (W < 20 || D < 24)) type = 'warehouse';
  if (type === 'tanks' && (W < 22 || D < 22)) type = 'warehouse';
  if (type === 'boxyard' && (W < 24 || D < 24)) type = 'warehouse';
  if (type === 'warehouse' && (W < 10 || D < 12)) type = dt === 'port' || dt === 'industrial' ? 'parking' : 'pencil';
  if (type === 'field' && (W < 10 || D < 10)) type = 'garden';
  if ((type === 'pencil' || type === 'izakaya' || type === 'machiya') && (W < 4 || D < 5)) type = 'garden';
  // open lots (layout's openSpaces) and building sites; own hash so the rest stays as it was
  if (lot.open === 'skate' && W >= 10 && D >= 8) type = 'skatepark';
  else if (lot.open === 'garden') type = 'garden';
  else if (!lot.interior && W >= 9 && D >= 11 && area <= 2600 && type !== 'shrine' && type !== 'tower' && type !== 'tanks' && type !== 'boxyard') {
    const ps = { office: 0.03, towers: 0.03, neon: 0.022, entertainment: 0.02, upscale: 0.025, mixed: 0.02, residential: 0.011, alt: 0.018, shotengai: 0.012, oldtown: 0.009, seaside: 0.012, suburb: 0.012, industrial: 0.012, harbor: 0.012 }[dt] || 0;
    // (kept 130 m apart: the lots are planned in order, so this is deterministic)
    if (hashF(Math.round(lot.x0 * 10), Math.round(lot.z0 * 10), 0x517e) < ps * 1.3) {
      const cx = (lot.x0 + lot.x1) / 2, cz = (lot.z0 + lot.z1) / 2, S = city.sitesAt || (city.sitesAt = []);
      if (!S.some((p) => Math.hypot(p[0] - cx, p[1] - cz) < 130)) { S.push([cx, cz]); type = 'site'; }
    }
  }

  const b = {
    type, lot, front: lot.front, d: lot.d, dt, seed: Math.floor(rng.next() * 1e9),
    shells: [], cols: [], occ: rng.range(0.35, 1.0), screens: [], farSigns: [],
    nearStation,
  };
  PLAN[type](b, lot, rng, city);
  // small buildings in the back yard (own random stream)
  if (INFILL[type]) planAnnex(b, lot, new RNG(b.seed ^ 0xa11e));
  // wall materials, colours and upkeep (from the lot's position)
  dressPalette(b);
  // the shape such a building has in a big city (forms.js), with its own random stream too
  shapeBuilding(b);
  if (b.form) refitSigns(b);
  // rounded corners + roof kit use their own random streams so the city layout stays stable
  assignCorners(b, new RNG(b.seed ^ 0x51ab));
  planRoofKit(b);
  // shell colliders
  for (const s of b.shells) if (!s.noCol) for (const r of solidRects(s)) b.cols.push({ t: 0, x0: r.x0, y0: r.y0, z0: r.z0, x1: r.x1, y1: r.y1 + (s.roofH || 0) * 0.6, z1: r.z1, m: 0 });
  for (const r of partCols(b)) b.cols.push({ t: 0, ...r, m: 0 });
  b.h = b.shells.reduce((m, s) => Math.max(m, s.y1 + (s.roofH || 0)), b.hx || 0);
  b.fp = b.fp || { x0: lot.x0, z0: lot.z0, x1: lot.x1, z1: lot.z1 };
  return b;
}

// (a round thing's collider: strips that follow the curve)
function roundCols(b, x, z, r, h) {
  for (const q of solidRects({ x0: x - r, z0: z - r, x1: x + r, z1: z + r, y0: 0, y1: h, rc: [r, r, r, r] })) b.cols.push({ t: 0, x0: q.x0, y0: 0, z0: q.z0, x1: q.x1, y1: h, z1: q.z1, m: 0 });
}

// ------------------------------------------------------------ back-yard infill
// Tokyo lots rarely stay empty behind the main building: a second little house, a
// storage shed, a workshop or a tiny apartment block fills the yard, leaving a narrow
// gap to walk through.
const INFILL = { house: 0.85, apaato: 0.55, apartment: 0.45, pencil: 0.5, izakaya: 0.55, machiya: 0.6, commercial: 0.35, hotel: 0.3 };
function planAnnex(b, lot, rng) {
  if (b.dt === 'upscale' || b.dt === 'towers' || b.dt === 'office' && b.type !== 'pencil') return;
  if (!rng.chance(INFILL[b.type])) return;
  const Fl = Frame.forRect(lot, lot.front);
  const toLocal = (X, Z) => { const dx = X - Fl.ox, dz = Z - Fl.oz; return [dx * Fl.c - dz * Fl.s, dx * Fl.s + dz * Fl.c]; };
  let back = 0, xl = Infinity, xr = -Infinity;
  const rects = [b.fp, ...b.shells];
  for (const r of rects) for (const [X, Z] of [[r.x0, r.z0], [r.x1, r.z0], [r.x0, r.z1], [r.x1, r.z1]]) {
    const [x, z] = toLocal(X, Z);
    back = Math.min(back, z); xl = Math.min(xl, x); xr = Math.max(xr, x);
  }
  const W = Fl.W, D = Fl.D;
  const free = D + back;            // depth left behind the building
  const gap = rng.range(0.9, 1.5);
  const margin = b.type === 'house' ? 0.55 : 0.35;
  // houses: a single-storey extension or a shed in a wide side yard
  if (b.type === 'house') planSideAnnex(b, lot, rng, Fl, toLocal, margin);
  const depth = Math.min(12, free - gap - margin);
  if (depth < 2.6) return;
  const quiet = b.dt === 'residential' || b.dt === 'oldtown' || b.dt === 'suburb' || b.dt === 'seaside';
  // houses keep their garden tree in the back-left corner
  const minX = b.type === 'house' ? Math.max(2.4, W * 0.3) : margin;
  const maxW = W - minX - margin;
  if (maxW < 3) return;
  const w = Math.min(maxW, Math.max(3, maxW * rng.range(0.55, 1)), 11);
  const x0 = b.type === 'house' ? W - margin - w : rng.chance(0.5) ? minX : W - margin - w;
  const z0 = -D + margin, z1 = z0 + depth;
  const r = Fl.rect(x0, z0, x0 + w, z1);
  const roll = rng.next();
  let kind;
  if (depth >= 5 && w >= 6 && roll < (quiet ? 0.2 : 0.4)) kind = 'mini';
  else if (roll < (quiet ? 0.7 : 0.55)) kind = 'back';
  else kind = 'shed';
  const blank = (Lr) => ({ L: Lr, g: -1, gh: 0, bay: 3, fh: 2.8 });
  const street = (k) => (lot.touch && lot.touch[k]) || lot.pside === k;
  const wf = (front, other) => {
    const f = worldFaces(lot.front, front, other, other, other);
    for (const k of ['n', 'e', 's', 'w']) if (street(k) && f[k] === other) f[k] = front;
    return f;
  };
  if (kind === 'back') {
    const fac = L[rng.pick(['F_HOUSE_WHITE', 'F_HOUSE_BEIGE', 'F_HOUSE_DARK', 'F_HOUSE_BEIGE'])];
    const floors = depth > 4 && rng.chance(0.65) ? 2 : 1;
    const roof = L[rng.pick(['ROOF_TILE_GREY', 'ROOF_TILE_BROWN', 'ROOF_METAL', 'ROOF_TILE_BLUE'])];
    addShell(b, r, 0, 2.8 * floors, wf(blank(fac), blank(fac)), roof, { pitched: rng.chance(0.7) ? 'gable' : 'hip', roofH: rng.range(1.2, 2.0), tint: rng.pick(['#ffffff', '#f4ece0', '#e8e4dc', '#eef0f2']), annex: true });
  } else if (kind === 'mini') {
    const floors = quiet ? rng.int(2, 3) : rng.int(2, 4);
    const fac = L[rng.pick(['F_APT_PLAIN', 'F_TILE_GREY', 'F_TILE_BROWN', 'F_APT_PLAIN'])];
    addShell(b, r, 0, 3 * floors, wf({ L: fac, g: -1, gh: 0, bay: 3, fh: 3 }, { L: L.F_BLANK, g: -1, gh: 0, bay: 3, fh: 3 }), L.ROOF_CONCRETE, { tint: rng.pick(['#ffffff', '#ece6dc', '#e2e2e6']), annex: true });
  } else {
    const h = rng.range(2.3, 2.9);
    const fac = rng.chance(0.5) ? L.CORRUGATED : L.F_BLANK;
    addShell(b, r, 0, h, { n: blank(fac), e: blank(fac), s: blank(fac), w: blank(fac) }, L.ROOF_METAL, { tint: rng.pick(['#c8d0d4', '#d8d0c0', '#b8c4b8', '#d0c8c0', '#e0e0dc']), annex: true, shed: true });
  }
}

function planSideAnnex(b, lot, rng, Fl, toLocal, margin) {
  const s0 = b.shells[0];
  let xl = Infinity, xr = -Infinity, zf = -Infinity, zb = Infinity;
  for (const [X, Z] of [[s0.x0, s0.z0], [s0.x1, s0.z0], [s0.x0, s0.z1], [s0.x1, s0.z1]]) {
    const [x, z] = toLocal(X, Z);
    xl = Math.min(xl, x); xr = Math.max(xr, x); zf = Math.max(zf, z); zb = Math.min(zb, z);
  }
  const gapL = xl - margin, gapR = Fl.W - margin - xr;
  const right = gapR >= gapL;
  const room = (right ? gapR : gapL) - 0.8;
  if (room < 2.4 || !rng.chance(0.75)) return;
  const w = Math.min(room, rng.range(2.4, 5));
  const x0 = right ? xr + 0.8 : xl - 0.8 - w;
  // stay out of the garden tree in the back-left corner
  const z0 = Math.max(zb + rng.range(0, 1.5), right ? -Fl.D + margin : -Fl.D + 2.8), z1 = zf - rng.range(0.6, 2);
  if (z1 - z0 < 2.4) return;
  const r = Fl.rect(x0, z0, x0 + w, z1);
  const two = z1 - z0 > 4 && rng.chance(0.35);
  const fac = two ? s0.f.n.L : (rng.chance(0.5) ? L.CORRUGATED : L.F_BLANK);
  const f = { L: fac, g: -1, gh: 0, bay: 3, fh: 2.8 };
  addShell(b, r, 0, two ? 5.4 : rng.range(2.3, 2.8), { n: f, e: f, s: f, w: f }, L.ROOF_METAL, { tint: two ? s0.tint : rng.pick(['#c8d0d4', '#d8d0c0', '#b8c4b8', '#e0e0dc']), annex: true, shed: !two });
}

// faces helper: front gets main facade + ground, sides blank unless street-facing
function faces(b, front, L1, opt = {}) {
  const lot = b.lot;
  const f = {};
  for (const k of ['n', 'e', 's', 'w']) {
    const street = (lot.touch && lot.touch[k]) || lot.pside === k;
    const isFront = k === front;
    const blank = blankFor(b);
    let layer = isFront ? L1 : street ? (opt.side ?? L1) : opt.blank ?? (opt.allSides ? L1 : blank);
    if (k === opp[front] && !street) layer = opt.back ?? (opt.allSides ? L1 : blank);
    f[k] = {
      L: layer,
      g: (isFront || (street && opt.groundSides)) && opt.g !== undefined ? opt.g : (opt.gAll !== undefined ? opt.gAll : -1),
      gh: opt.gh || 4,
      bay: opt.bay || 3.4,
      fh: opt.fh || 3.3,
    };
  }
  return f;
}

// Low walls round a yard with a gate gap on the street side (world rects + colliders).
function bundWalls(b, lot, h, gate = 8, fence = false) {
  const F = Frame.forRect(lot, lot.front);
  const t = fence ? 0.12 : 0.3, i = 0.25, g0 = (F.W - gate) / 2, g1 = (F.W + gate) / 2;
  const parts = [[i, -F.D + i, i + t, -i], [F.W - i - t, -F.D + i, F.W - i, -i], [i, -F.D + i, F.W - i, -F.D + i + t], [i, -i - t, g0, -i], [g1, -i - t, F.W - i, -i]];
  const out = [];
  for (const [x0, z0, x1, z1] of parts) {
    if (x1 - x0 < 0.1 || z1 - z0 < 0.1) continue;
    const r = F.rect(x0, z0, x1, z1);
    out.push(r);
    b.cols.push({ t: 0, x0: r.x0, y0: 0, z0: r.z0, x1: r.x1, y1: h, z1: r.z1, m: 0 });
  }
  return { rects: out, h, fence };
}

function addShell(b, r, y0, y1, f, roof = L.ROOF_CONCRETE, extra = {}) {
  const s = { x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1, y0, y1, f, roof, ...extra };
  b.shells.push(s);
  return s;
}

// Corner buildings sometimes get an outdoor steel fire stair in a notch cut out of the
// back corner on the street side (walkable, with a door at every floor).
function addShellsWithStair(b, lot, r, h, gh, fh, floors, f) {
  const srng = new RNG(b.seed ^ 0xf1e5);
  const F = Frame.forRect(r, lot.front);
  const t = lot.touch || {};
  const LR = { s: ['w', 'e'], n: ['e', 'w'], e: ['s', 'n'], w: ['n', 's'] }[lot.front];
  const side = t[LR[1]] ? 'r' : t[LR[0]] ? 'l' : null;
  const sw = 2.5, sd = 4.8;
  if (!side || !lot.corner || F.W < 7 || F.D < 11 || floors < 3 || !srng.chance(0.4)) {
    addShell(b, r, 0, h, f);
    return;
  }
  addShell(b, F.rect(0, -(F.D - sd), F.W, 0), 0, h, f);
  const bx0 = side === 'r' ? 0 : sw, bx1 = side === 'r' ? F.W - sw : F.W;
  addShell(b, F.rect(bx0, -F.D, bx1, -(F.D - sd)), 0, h, f);
  b.fireStair = { side, sw, sd, gh, fh, floors, xa: side === 'r' ? F.W - sw : 0, xb: side === 'r' ? F.W : sw, col: srng.pick(['#4a5048', '#5a4a3a', '#6a6e72', '#3a4a5a', '#7a3a2a']) };
}

const PLAN = {
  pencil(b, lot, rng) {
    const ent = b.dt === 'entertainment' || b.dt === 'neon';
    const floors = b.dt === 'mixed' ? rng.int(3, 8) : b.dt === 'office' || b.dt === 'towers' ? rng.int(6, 13) : b.dt === 'neon' ? rng.int(6, 14) + (b.nearStation ? rng.int(0, 4) : 0) : rng.int(4, ent ? 11 : 8) + (b.nearStation ? rng.int(0, 3) : 0);
    const fh = 3.3, gh = 4.0;
    const r = frontInset(lot, lot.front, rng.range(0, 0.6), 0.25, 0.3);
    b.fp = r; b.floors = floors; b.fh = fh;
    const fac = aged(b, ent ? pick(rng, FACADE_COMM) : pick(rng, FACADE_TILE.concat(FACADE_COMM)), OLD_FACADES);
    let g = ent ? L[rng.pick(['G_SHOP', 'G_RESTAURANT', 'G_RESTAURANT', 'G_SHOP', 'G_SHUTTER'])] : L[rng.pick(['G_SHOP', 'G_RESTAURANT', 'G_SHUTTER', 'G_APT_ENTRANCE'])];
    if (g === L.G_SHUTTER || g === L.G_SHOP) g = aged(b, g, OLD_GROUND, 0.6);
    const h = gh + (floors - 1) * fh;
    addShellsWithStair(b, lot, r, h, gh, fh, floors, faces(b, lot.front, fac, { g, gh, fh, bay: 3.2, groundSides: true }));
    b.signage = ent ? 1 : b.d.P.signs;
    planSigns(b, rng, h);
  },
  hotel(b, lot, rng) {
    PLAN.pencil(b, lot, rng);
    b.hotel = true;
    b.shells[0].f[lot.front].L = L.F_KARAOKE;
  },
  commercial(b, lot, rng) {
    const up = b.dt === 'upscale';
    const floors = up ? rng.int(7, 14) : b.dt === 'neon' ? rng.int(8, 17) + (b.nearStation ? rng.int(0, 5) : 0) : b.dt === 'entertainment' ? rng.int(6, 12) : rng.int(5, 9) + (b.nearStation ? rng.int(0, 3) : 0);
    const fh = up ? 3.8 : 3.4, gh = up ? 5 : 4.2;
    const r = frontInset(lot, lot.front, up ? 0 : rng.range(0, 0.5), 0.3, 0.3);
    b.fp = r; b.floors = floors; b.fh = fh;
    const fac = up ? pick(rng, ['F_GLASS_SILVER', 'F_GLASS_DARK', 'F_PANEL_GREEN', 'F_TILE_WHITE', 'F_OFFICE_RIBBON', 'F_GLASS_TEAL', 'F_CONCRETE_RAW']) : aged(b, pick(rng, FACADE_COMM), ['F_STUCCO_PEEL', 'F_MORTAR_OLD', 'F_MOSAIC'], 0.6);
    const g = up ? L.G_LOBBY : L[rng.pick(['G_SHOP', 'G_RESTAURANT', 'G_SHOP'])];
    const h = gh + (floors - 1) * fh;
    if (up) addShell(b, r, 0, h, faces(b, lot.front, fac, { g, gh, fh, bay: 4, groundSides: true }), L.ROOF_CONCRETE, { shops: true });
    else addShellsWithStair(b, lot, r, h, gh, fh, floors, faces(b, lot.front, fac, { g, gh, fh, bay: 3.4, groundSides: true }));
    b.signage = up ? 0.5 : 1;
    planSigns(b, rng, h);
  },
  dept(b, lot, rng) {
    const floors = rng.int(7, 10);
    const fh = 4.2, gh = 5.5;
    const r = frontInset(lot, lot.front, 0.5, 0.5, 0.5);
    b.fp = r; b.floors = floors; b.fh = fh;
    const fac = pick(rng, ['F_BLANK', 'F_PANEL_GREEN', 'F_TILE_WHITE', 'F_GLASS_SILVER', 'F_TILE_BEIGE']);
    const h = gh + (floors - 1) * fh;
    addShell(b, r, 0, h, faces(b, lot.front, fac, { g: L.G_LOBBY, gh, fh, bay: 4.2, groundSides: true, side: fac }), L.ROOF_CONCRETE, { shops: true });
    b.signage = 1;
    planSigns(b, rng, h, true);
  },
  office(b, lot, rng) {
    const floors = b.dt === 'towers' ? rng.int(10, 22) : b.dt === 'harbor' ? rng.int(4, 9) : rng.int(7, 16) + (b.nearStation ? rng.int(0, 5) : 0);
    const fh = 3.8, gh = 5;
    const r = frontInset(lot, lot.front, rng.range(1, 3), 0.8, 0.8);
    b.fp = r; b.floors = floors; b.fh = fh;
    const fac = pick(rng, FACADE_OFFICE);
    const h = gh + (floors - 1) * fh;
    const f = faces(b, lot.front, fac, { g: L.G_LOBBY, gh, fh, bay: 3.2, allSides: true });
    if (rng.chance(0.35) && floors > 9) {
      // setback crown
      const cut = gh + (floors - rng.int(2, 4)) * fh;
      addShell(b, r, 0, cut, f);
      const r2 = inset(r, Math.min(3, (r.x1 - r.x0) * 0.12), Math.min(3, (r.z1 - r.z0) * 0.12));
      addShell(b, r2, cut, h, faces(b, lot.front, fac, { gh: 0, fh, bay: 3.2, allSides: true }));
    } else addShell(b, r, 0, h, f);
    b.signage = 0.3;
    b.company = rng.chance(0.55);
    b.plaza = true;
  },
  tower(b, lot, rng) {
    const floors = b.dt === 'towers' ? rng.int(30, 62) : b.dt === 'neon' ? rng.int(20, 40) : rng.int(24, 44);
    const fh = 4.0;
    const hub = b.dt === 'neon';
    const r = hub ? frontInset(lot, lot.front, 0.4, 0.3, 0.3) : frontInset(lot, lot.front, 3, 2, 2);
    b.fp = r; b.floors = floors; b.fh = fh;
    const fac = pick(rng, FACADE_TOWER);
    const podF = rng.int(3, 5);
    const podH = 5.5 + (podF - 1) * fh;
    addShell(b, r, 0, podH, faces(b, lot.front, pick(rng, ['F_GLASS_DARK', 'F_OFFICE_GRID', 'F_TILE_BEIGE', 'F_GLASS_SILVER']), { g: L.G_LOBBY, gh: 5.5, fh, bay: 3.6, allSides: true, groundSides: true }));
    const w = r.x1 - r.x0, d = r.z1 - r.z0;
    const tw = Math.min(w - (hub ? 3 : 6), rng.range(24, 42)), td = Math.min(d - (hub ? 3 : 6), rng.range(24, 42));
    const cx = (r.x0 + r.x1) / 2 + rng.range(-1, 1) * (w - tw) * 0.25, cz = (r.z0 + r.z1) / 2 + rng.range(-1, 1) * (d - td) * 0.25;
    const t = { x0: cx - tw / 2, x1: cx + tw / 2, z0: cz - td / 2, z1: cz + td / 2 };
    const top = podH + (floors - podF) * fh;
    const tf = faces(b, lot.front, fac, { gh: 0, fh, bay: 3.2, allSides: true });
    if (rng.chance(0.4)) {
      const mid = podH + Math.floor((floors - podF) * rng.range(0.55, 0.75)) * fh;
      addShell(b, t, podH, mid, tf);
      const s2 = inset(t, tw * 0.12, td * 0.12);
      addShell(b, s2, mid, top, faces(b, lot.front, fac, { gh: 0, fh, bay: 3.2, allSides: true }));
      b.crown = s2;
    } else {
      addShell(b, t, podH, top, tf);
      b.crown = t;
    }
    b.top = top;
    if (hub) {
      // shop podium wrapped in signs, a giant LED wall and LED bands up the tower face
      b.signage = 1;
      planSigns(b, rng, podH, true);
      const lr = new RNG(b.seed ^ 0x70e1);
      const Ft = Frame.forRect(t, lot.front);
      const sw = Math.min(Ft.W - 2, lr.range(12, 20));
      b.screens.push({ F: Ft, x: Ft.W / 2 + lr.range(-1, 1) * (Ft.W - sw) * 0.4, z: 0.2, y0: podH + lr.range(3, 14), w: sw, h: sw * lr.range(0.56, 1.0) });
      for (const x of [0.9, Ft.W - 0.9]) if (lr.chance(0.6)) b.screens.push({ F: Ft, kind: 'vled', x, z: 0.2, y0: podH + 1, w: 1.4, h: Math.min(top - podH - 4, lr.range(18, 40)) });
    }
    b.helipad = rng.chance(0.4);
    b.company = rng.chance(0.4);
    b.plaza = true;
    // aviation lights on corners
    b.avLights = true;
  },
  apartment(b, lot, rng) {
    const floors = b.dt === 'residential' || b.dt === 'suburb' || b.dt === 'seaside' ? rng.int(3, 6) : b.dt === 'oldtown' || b.dt === 'shotengai' ? rng.int(3, 5) : rng.int(4, 10);
    const fh = 3.0;
    const r = frontInset(lot, lot.front, rng.range(0.8, 2), 0.6, 0.4);
    b.fp = r; b.floors = floors; b.fh = fh;
    const F = Frame.forRect(r, lot.front);
    b.frame = { W: F.W, D: F.D };
    b.corrFront = rng.chance(0.75);
    const corr = 1.5, bal = 1.1;
    const h = floors * fh;
    // body in local coords: x 0..W, z -D..0 ; corridor zone z -corr..0 if corridors front
    const W = F.W, D = F.D;
    const stair = W > 12 ? 2.6 : 0;
    b.stairW = stair;
    const cf = b.corrFront;
    const zf = cf ? -corr : -0.0;
    const zb = cf ? -D + bal : -D + corr;
    const zfB = cf ? zf : -bal;
    const bodyFront = cf ? zf : zfB;
    const bodyBack = cf ? zb : zb;
    const facF = cf ? L.F_APT_CORRIDOR : L.F_APT_BALCONY;
    const facB = cf ? L.F_APT_BALCONY : L.F_APT_CORRIDOR;
    const tint = rng.pick(['#ffffff', '#f4ece0', '#e8e8ee', '#efe4dc', '#e0e4e0']);
    b.tint = tint;
    const mk = (x0, z0, x1, z1) => F.rect(x0, z0, x1, z1);
    const sideF = { L: aged(b, L.F_APT_PLAIN, ['F_MORTAR_OLD', 'F_MOSAIC', 'F_STUCCO_PEEL'], 0.8), g: -1, gh: 0, bay: 3, fh };
    const fFront = { L: facF, g: -1, gh: 0, bay: 3, fh };
    const fBack = { L: facB, g: -1, gh: 0, bay: 3, fh };
    const fz = (frontFace) => worldFaces(lot.front, frontFace, fBack, sideF, sideF);
    if (stair > 0 && cf) {
      addShell(b, mk(0, bodyBack, W - stair, bodyFront), 0, h, fz(fFront), L.ROOF_CONCRETE, { tint });
      addShell(b, mk(W - stair, bodyBack, W, -corr - 3.6), 0, h, fz(sideF), L.ROOF_CONCRETE, { tint });
    } else {
      addShell(b, mk(0, bodyBack, W, bodyFront), 0, h, fz(fFront), L.ROOF_CONCRETE, { tint });
    }
    b.local = { corr, bal, zf: bodyFront, zb: bodyBack };
  },
  apaato(b, lot, rng) {
    const fh = 2.8;
    const r = frontInset(lot, lot.front, rng.range(1.4, 2.2), 0.5, 0.6);
    b.fp = r; b.floors = 2; b.fh = fh;
    const F = Frame.forRect(r, lot.front);
    const W = F.W, D = F.D;
    b.frame = { W, D };
    const tint = rng.pick(['#e8dcc8', '#f0ece4', '#d8cfc0', '#e6e0d0', '#c8b8a0', '#dfe4e8']);
    b.tint = tint;
    const fac = { L: L.F_APT_CORRIDOR, g: -1, gh: 0, bay: 3, fh };
    const side = { L: aged(b, L.F_HOUSE_BEIGE, ['F_TIN', 'F_MORTAR_OLD']), g: -1, gh: 0, bay: 3, fh };
    const back = { L: aged(b, L.F_HOUSE_WHITE, ['F_TIN', 'F_STUCCO_PEEL']), g: -1, gh: 0, bay: 3, fh };
    addShell(b, F.rect(0, -D, W, -1.3), 0, fh * 2, worldFaces(lot.front, fac, back, side, side), L.ROOF_METAL, { tint, roofH: 0 });
    b.local = { corr: 1.3 };
  },
  house(b, lot, rng) {
    const fh = 2.8;
    const w = lot.x1 - lot.x0, d = lot.z1 - lot.z0;
    const r = frontInset(lot, lot.front, rng.range(0.7, 1.6), Math.min(0.6, w * 0.06), Math.min(0.8, d * 0.08));
    // limit house size
    const F0 = Frame.forRect(r, lot.front);
    const W = Math.min(F0.W, rng.range(8, 12)), D = Math.min(F0.D, rng.range(8, 13));
    const ox = rng.range(0, F0.W - W);
    const fr = F0.rect(ox, -D, ox + W, 0);
    b.fp = fr; b.floors = 2; b.fh = fh;
    const fac = aged(b, L[rng.pick(['F_HOUSE_WHITE', 'F_HOUSE_BEIGE', 'F_HOUSE_WHITE', 'F_HOUSE_DARK', 'F_HOUSE_BEIGE'])], ['F_TIN', 'F_TIN', 'F_STUCCO_PEEL'], 0.7);
    const ff = { L: fac, g: -1, gh: 0, bay: 3.5, fh };
    const roofL = L[rng.pick(['ROOF_TILE_GREY', 'ROOF_TILE_BLUE', 'ROOF_TILE_BROWN', 'ROOF_TILE_GREY', 'ROOF_METAL'])];
    const tint = rng.pick(['#ffffff', '#f8f0e4', '#eef0f2', '#f4e8d8', '#e8eef0']);
    const roofH = rng.range(1.6, 2.6);
    addShell(b, fr, 0, fh * 2, { n: ff, e: ff, s: ff, w: ff }, roofL, { pitched: rng.chance(0.55) ? 'hip' : 'gable', roofH, tint });
    b.wallRect = { x0: lot.x0 + 0.2, z0: lot.z0 + 0.2, x1: lot.x1 - 0.2, z1: lot.z1 - 0.2 };
    b.yard = true;
  },
  machiya(b, lot, rng) {
    const fh = 3.0;
    const r = frontInset(lot, lot.front, rng.range(0.2, 0.8), 0.15, 0.5);
    b.fp = r; b.floors = 2; b.fh = fh;
    const ff = { L: L.F_WOOD_MACHIYA, g: L.G_WOODSHOP, gh: 3.2, bay: 3, fh };
    const side = { L: L.F_HOUSE_BEIGE, g: -1, gh: 0, bay: 3, fh };
    addShell(b, r, 0, 3.2 + fh, worldFaces(lot.front, ff, side, side, side), L.ROOF_TILE_GREY, { pitched: 'gableFront', roofH: rng.range(1.6, 2.2), tint: '#ffffff' });
    b.lanterns = true;
  },
  izakaya(b, lot, rng) {
    const fh = 3.0;
    const r = frontInset(lot, lot.front, rng.range(0, 0.4), 0.15, 0.3);
    b.fp = r; b.floors = rng.int(2, 3); b.fh = fh;
    const fac = aged(b, pick(rng, ['F_TILE_BROWN', 'F_TILE_GREY', 'F_HOUSE_DARK', 'F_WOOD_MACHIYA', 'F_TILE_WHITE', 'F_COMMERCIAL']), ['F_MORTAR_OLD', 'F_STUCCO_PEEL', 'F_TIN'], 1.3);
    const g = L[rng.pick(['G_RESTAURANT', 'G_WOODSHOP', 'G_RESTAURANT'])];
    const h = 3.4 + (b.floors - 1) * fh;
    addShell(b, r, 0, h, faces(b, lot.front, fac, { g, gh: 3.4, fh, bay: 3, groundSides: true }));
    b.lanterns = true;
    b.signage = 0.8;
    planSigns(b, rng, h, false, true);
  },
  konbini(b, lot, rng) {
    const F0 = Frame.forRect(lot, lot.front);
    const W = Math.min(F0.W - 0.6, 20), D = Math.min(F0.D - 0.6, 15);
    const park = F0.D - D > 7;
    const fr = F0.rect((F0.W - W) / 2, -F0.D + 0.3, (F0.W + W) / 2, -F0.D + 0.3 + D);
    b.fp = fr; b.floors = 1; b.fh = 4.5;
    const k = KONBINI[rng.pick(KONBINI_SHARE)];
    b.konbini = k;
    const fac = { L: L.G_KONBINI, g: -1, gh: 0, bay: 4, fh: 4.5 };
    const side = { L: L.PAINT, g: -1, gh: 0, bay: 4, fh: 4.5 };
    addShell(b, fr, 0, 4.5, worldFaces(lot.front, fac, side, side, side), L.ROOF_CONCRETE, { tint: '#f4f4f4' });
    b.park = park;
  },
  warehouse(b, lot, rng) {
    const r = frontInset(lot, lot.front, rng.range(4, 10), 2, 2);
    b.fp = r; b.floors = 1; b.fh = 10;
    const h = rng.range(9, 15);
    const ff = { L: L.CORRUGATED, g: L.G_GARAGE, gh: 5, bay: 6, fh: 5 };
    const sf = { L: L.CORRUGATED, g: -1, gh: 0, bay: 6, fh: 5 };
    const tint = rng.pick(['#d0d8dc', '#c8b8a0', '#a8b8c8', '#d8d0c0', '#b0c0b8']);
    addShell(b, r, 0, h, worldFaces(lot.front, ff, sf, sf, sf), L.ROOF_METAL, { tint });
    b.containers = rng.chance(0.6);
  },
  factory(b, lot, rng) {
    // a works hall with a sawtooth roof behind a small office wing and a loading apron
    const F0 = Frame.forRect(lot, lot.front);
    const W = F0.W, D = F0.D;
    const tint = rng.pick(['#d0d8dc', '#c8c0b0', '#b8c4cc', '#dcd8cc', '#a8b4ac', '#c4ccd4']);
    const offW = clamp(W * 0.3, 7, 16), offD = clamp(D * 0.2, 6, 10);
    const ox = rng.chance(0.5) ? 1.2 : W - 1.2 - offW;
    const floors = rng.int(2, 4), fh = 3.4, gh = 4;
    const offL = pick(rng, ['F_OFFICE_PUNCH', 'F_TILE_WHITE', 'F_TILE_BEIGE', 'F_CONCRETE_RAW', 'F_PANEL_GREEN']);
    const of = { L: offL, g: L.G_LOBBY, gh, bay: 3.2, fh };
    const os = { L: offL, g: -1, gh: 0, bay: 3.2, fh };
    const apron = clamp(rng.range(7, 14), 3, D - offD - 3 - 14);
    const hz1 = -1.5 - offD - apron;
    const hall = F0.rect(1.5, -D + 1.5, W - 1.5, hz1);
    const hallH = rng.range(8, 12.5);
    const ff = { L: L.CORRUGATED, g: L.G_GARAGE, gh: 5, bay: 7, fh: 5 };
    const sf = { L: L.CORRUGATED, g: -1, gh: 0, bay: 6, fh: 5 };
    addShell(b, hall, 0, hallH, worldFaces(lot.front, ff, sf, sf, sf), L.ROOF_METAL, { tint });
    addShell(b, F0.rect(ox, -1.5 - offD, ox + offW, -1.5), 0, gh + (floors - 1) * fh, worldFaces(lot.front, of, os, os, os));
    b.fp = hall; b.floors = 1; b.fh = 10;
    const Fh = Frame.forRect(hall, lot.front);
    const t = rng.range(5.5, 7.5);
    b.saw = { r: hall, y: hallH, th: rng.range(1.8, 2.6), n: Math.max(2, Math.floor(Fh.D / t)) };
    if (rng.chance(0.55)) {
      const cr = rng.range(0.9, 1.5), ch = hallH + rng.range(10, 22);
      const cx = Fh.wx(Fh.W - 3, -Fh.D + 3), cz = Fh.wz(Fh.W - 3, -Fh.D + 3);
      b.chimney = { x: cx, z: cz, r: cr, h: ch };
      roundCols(b, cx, cz, cr, ch);
      b.hx = ch;
    }
    b.containers = false;
  },
  tanks(b, lot, rng) {
    // tank farm: round storage tanks in a low bund wall
    b.fp = { x0: lot.x0, z0: lot.z0, x1: lot.x1, z1: lot.z1 };
    b.floors = 0;
    const w = lot.x1 - lot.x0, d = lot.z1 - lot.z0;
    const R = rng.range(6, 11);
    const nx = Math.max(1, Math.floor((w - 6) / (2 * R + 5))), nz = Math.max(1, Math.floor((d - 6) / (2 * R + 5)));
    const sx = (w - 6) / nx, sz = (d - 6) / nz;
    const tint = rng.pick(['#e8e8e4', '#dcdcd4', '#e4e0d4', '#d0d8dc', '#c8d0c0']);
    b.tanks = [];
    let hx = 0;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      if (nx * nz > 2 && rng.chance(0.15)) continue;
      const r = Math.min(R, sx / 2 - 2.5, sz / 2 - 2.5);
      if (r < 4) continue;
      const h = r * rng.range(0.8, 1.5) + 3;
      const cx = lot.x0 + 3 + sx * (i + 0.5), cz = lot.z0 + 3 + sz * (j + 0.5);
      b.tanks.push({ x: cx, z: cz, r, h, tint, dome: rng.chance(0.5) });
      roundCols(b, cx, cz, r, h + r * 0.06);
      hx = Math.max(hx, h);
    }
    b.hx = hx;
    b.bund = bundWalls(b, lot, 0.9);
  },
  boxyard(b, lot, rng) {
    // container stacking yard: rows two boxes wide with driving aisles, a gantry over one row
    b.fp = { x0: lot.x0, z0: lot.z0, x1: lot.x1, z1: lot.z1 };
    b.floors = 0;
    const F0 = Frame.forRect(lot, lot.front);
    const cols = ['#b83a2a', '#2a5a9a', '#3a8a4a', '#d8a020', '#7a3a7a', '#5a6a7a', '#c86a2a', '#e8e4dc', '#3a4a5a'];
    b.boxes = [];
    const rowW = 2 * 2.5, aisle = rng.range(6.5, 8.5);
    let hx = 0;
    const rows = [];
    for (let x = 4; x + rowW < F0.W - 3; x += rowW + aisle) rows.push(x);
    for (const x of rows) {
      for (let z = -6; z - 12.2 > -F0.D + 3; z -= 13) {
        for (let lane = 0; lane < 2; lane++) {
          if (rng.chance(0.12)) continue;
          const long = rng.chance(0.7);
          const n = rng.int(1, 4);
          const x0 = x + lane * 2.5;
          const deep = long ? 12.2 : 6.1;   // (one length to a stack: none sticks out over a shorter one)
          for (let k = 0; k < n; k++) {
            const len = deep;
            b.boxes.push({ x0, x1: x0 + 2.44, z0: z - len, z1: z, y0: k * 2.6, y1: k * 2.6 + 2.59, col: rng.pick(cols) });
          }
          const r = F0.rect(x0, z - deep, x0 + 2.44, z);
          b.cols.push({ t: 0, x0: r.x0, y0: 0, z0: r.z0, x1: r.x1, y1: n * 2.6, z1: r.z1, m: 0 });
          hx = Math.max(hx, n * 2.6);
        }
      }
    }
    b.boxF = F0;
    if (rows.length && rng.chance(0.7)) {
      const x = rows[rng.int(0, rows.length - 1)];
      const z = -rng.range(8, Math.max(9, F0.D - 10));
      b.gantry = { x0: x - 2.2, x1: x + rowW + 2.2, z, h: 17 };
      for (const lx of [x - 2.2, x + rowW + 2.2]) {
        const r = F0.rect(lx - 0.5, z - 4, lx + 0.5, z + 4);
        b.cols.push({ t: 0, x0: r.x0, y0: 0, z0: r.z0, x1: r.x1, y1: 17, z1: r.z1, m: 0 });
      }
      hx = Math.max(hx, 18);
    }
    b.hx = hx;
    b.bund = bundWalls(b, lot, 2.2, 10, true);
  },
  field(b, lot, rng) {
    // a vegetable plot of the outer suburbs, with a tool shed
    b.fp = { x0: lot.x0, z0: lot.z0, x1: lot.x1, z1: lot.z1 };
    b.floors = 0;
    b.field = { crop: rng.pick(['#4a7a2a', '#5a8a3a', '#6a8a2a', '#3a6a2a']), alongX: rng.chance(0.5) };
    const F0 = Frame.forRect(lot, lot.front);
    const sx = rng.chance(0.5) ? 1 : F0.W - 4;
    const r = F0.rect(sx, -F0.D + 1, sx + 3, -F0.D + 4.5);
    addShell(b, r, 0, 2.4, worldFaces(lot.front, { L: L.F_TIN, g: -1, gh: 0, bay: 3, fh: 2.4 }, { L: L.F_TIN, g: -1, gh: 0, bay: 3, fh: 2.4 }, { L: L.F_TIN, g: -1, gh: 0, bay: 3, fh: 2.4 }, { L: L.F_TIN, g: -1, gh: 0, bay: 3, fh: 2.4 }), L.ROOF_METAL, { tint: rng.pick(['#c8c0b0', '#a8b4ac', '#b8a890']) });
    b.fp = { x0: lot.x0, z0: lot.z0, x1: lot.x1, z1: lot.z1 };
  },
  parking(b, lot, rng) {
    b.fp = { x0: lot.x0, z0: lot.z0, x1: lot.x1, z1: lot.z1 };
    b.floors = 0;
    b.parking = true;
    // a car dealer's yard: the office is all that is built on it
    const dl = dealerOf(lot);
    if (dl) {
      b.dealer = dl; b.carLot = dl.id;
      const o = officeOf({ lot }, dl), sf = { L: L.F_BLANK_ALC, g: -1, gh: 0, bay: 3, fh: o.h };
      addShell(b, o.rect, 0, o.h, worldFaces(lot.front, { L: L.F_BLANK_ALC, g: L.G_LOBBY, gh: o.h, bay: 3.2, fh: o.h }, sf, sf, sf), L.ROOF_METAL, { tint: dl.id === 'akasaka' ? '#4a4642' : dl.id === 'redline' ? '#5a5d62' : '#e6e2d8' });
      return;
    }
    // narrow lots in the dense districts get an automated tower car park instead (own random stream)
    const trng = new RNG(b.seed ^ 0x7a9c);
    const ns = lot.front === 'n' || lot.front === 's';
    const W = ns ? lot.x1 - lot.x0 : lot.z1 - lot.z0, D = ns ? lot.z1 - lot.z0 : lot.x1 - lot.x0;
    const p = { neon: 0.45, mixed: 0.3, office: 0.4, entertainment: 0.4, upscale: 0.3, towers: 0.3, alt: 0.2 }[b.dt];
    if (p && W >= 6 && W <= 12 && D >= 7 && trng.chance(p)) {
      const r = frontInset(lot, lot.front, 1.6, 0.4, 0.4);
      b.fp = r; b.parking = false; b.towerPark = true;
      b.fh = 2.4; b.floors = Math.round(trng.range(16, 26) / 2.4);
      const h = b.floors * 2.4 + 1.2;
      const ff = { L: L.LOUVER, g: L.G_GARAGE, gh: 3.2, bay: Math.max(3, W - 0.8), fh: 2.4 };
      const sf = { L: L.LOUVER, g: -1, gh: 0, bay: 3, fh: 2.4 };
      addShell(b, r, 0, h, worldFaces(lot.front, ff, sf, sf, sf), L.ROOF_METAL, { tint: trng.pick(['#b8bcc0', '#c8c4b8', '#9aa4ac', '#d0d0cc']) });
    }
  },
  garden(b, lot, rng) {
    b.fp = { x0: lot.x0, z0: lot.z0, x1: lot.x1, z1: lot.z1 };
    b.floors = 0;
    b.garden = true;
  },
  skatepark(b, lot) {
    b.fp = { x0: lot.x0, z0: lot.z0, x1: lot.x1, z1: lot.z1 };
    b.floors = 0;
    b.skate = true;
  },
  site(b, lot, rng) { planSite(b, lot, rng, Frame); },
  shrine(b, lot, rng) {
    b.fp = { x0: lot.x0, z0: lot.z0, x1: lot.x1, z1: lot.z1 };
    b.floors = 0;
    b.shrine = true;
  },
};

// map local faces (front/back/left/right) to world n/e/s/w
function worldFaces(front, f, back, left, right) {
  // left/right as seen from the street
  switch (front) {
    case 's': return { s: f, n: back, w: left, e: right };
    case 'n': return { n: f, s: back, e: left, w: right };
    case 'e': return { e: f, w: back, s: left, n: right };
    default: return { w: f, e: back, n: left, s: right };
  }
}

function planSigns(b, rng, h, big = false, small = false) {
  const s = b.signage || 0;
  const F = Frame.forRect(b.fp, b.front);
  b.F = F;
  // digital signage uses its own random stream so the rest of the plan stays as it was
  const lrng = new RNG(b.seed ^ 0x1ed5);
  const modern = b.dt === 'neon' || b.dt === 'entertainment' || b.dt === 'upscale' || b.dt === 'office' || b.dt === 'towers';
  const hub = b.dt === 'neon' || b.dt === 'entertainment';
  // vertical blade sign projecting from the front corner
  let bladeSide = -1;
  if (!small && rng.chance((hub ? 0.95 : 0.75) * s) && h > 9) {
    const top = Math.min(h - 0.5, 4.5 + rng.range(6, hub ? 34 : 18));
    const side = rng.chance(0.5) ? 0.6 : F.W - 0.6;
    const vs = { kind: 'vsign', x: side, z: 0, y0: 4.4, y1: top, w: big ? 2.2 : rng.range(1.1, 1.6), out: big ? 1.8 : 1.3, e: rng.next(), col: rng.pick(NEON) };
    b.farSigns.push(vs);
    bladeSide = side;
    // some blades are LED panels cycling through messages
    if (modern && lrng.chance(0.32)) {
      vs.led = true;
      b.screens.push({ F, kind: 'vled', blade: true, x: side, z0: 0.15, z1: 0.15 + vs.out, y0: vs.y0, h: top - vs.y0 });
    }
    // nightlife buildings carry a second blade on the other corner
    if (hub && F.W > 5 && lrng.chance(0.55)) {
      const top2 = Math.min(h - 0.5, 4.5 + lrng.range(5, 26));
      b.farSigns.push({ kind: 'vsign', x: F.W - side, z: 0, y0: 4.4 + lrng.range(0, 3), y1: top2, w: lrng.range(1.0, 1.5), out: 1.2, e: lrng.next(), col: lrng.pick(NEON) });
    }
  }
  // rooftop billboard
  if (!small && rng.chance((big ? 0.7 : hub ? 0.55 : 0.35) * s) && F.W > 6) {
    const bw = Math.min(F.W - 1, big ? 16 : rng.range(6, 11));
    const rs = { kind: 'roof', x: F.W / 2, z: -1.5, y0: h + 1.2, w: bw, hgt: bw * 0.5, e: rng.next() };
    // how the printed face is lit: lamps on arms above, lamps on the catwalk below, or an internally lit box
    const ls = hashF(b.seed | 0, 0xb1b, 7);
    rs.lamps = ls < 0.45 ? 'top' : ls < 0.75 ? 'bottom' : 'box';
    b.farSigns.push(rs);
    if (lrng.chance(modern ? 0.45 : 0.2)) {
      rs.led = true;
      b.screens.push({ F, kind: 'video', x: rs.x, z: rs.z + 0.02, y0: rs.y0, w: rs.w, h: rs.hgt });
    }
  }
  // flush vertical LED strip on the facade (the other corner from the blade)
  if (!small && modern && h > 12 && lrng.chance(0.3 * s)) {
    const sw = lrng.range(1.0, 1.8);
    const x = bladeSide > F.W / 2 || bladeSide < 0 && lrng.chance(0.5) ? sw / 2 + 0.4 : F.W - sw / 2 - 0.4;
    if (F.W > 5) b.screens.push({ F, kind: 'vled', x, z: 0.18, y0: 5, w: sw, h: Math.min(h - 6, lrng.range(6, 15)) });
  }
  // scrolling ticker band above the ground floor
  if (!small && (modern || b.dt === 'mixed') && F.W > 6 && h > 8 && lrng.chance(0.22 * Math.max(0.4, s))) {
    b.screens.push({ F, kind: 'ticker', x: F.W / 2, z: 0.2, y0: (b.type === 'dept' ? 5.5 : 4.2) + 0.25, w: Math.min(F.W - 1, lrng.range(4, 12)), h: 0.55 });
  }
  // portrait digital poster by the shop entrance
  if ((modern || b.dt === 'mixed') && lrng.chance(0.3 * Math.max(0.5, s))) {
    b.screens.push({ F, kind: 'small', x: 0.75, z: 0.22, y0: 0.75, w: 0.62, h: 1.1 });
  }
  // stacked horizontal signs on the front of each floor
  if (rng.chance(0.85 * s)) {
    const n = Math.min(b.floors - 1, rng.int(hub ? 3 : 1, hub ? 12 : 6));
    for (let i = 0; i < n; i++) {
      if (rng.chance(hub ? 0.12 : 0.3)) continue;
      const y = 4.4 + i * (b.fh || 3.3) + 0.5;
      if (y + 1 > h) break;
      b.farSigns.push({ kind: 'hsign', x: F.W / 2, z: 0.12, y0: y, w: Math.min(F.W - 1, rng.range(3, 7)), hgt: rng.range(0.8, 1.2), e: rng.next() });
    }
  }
  // the other street-facing sides (lanes and alleys beside and behind) get signs too
  if (!small && h > 7 && b.lot && b.lot.touch && (hub || s > 0.4)) {
    for (const k of ['n', 's', 'e', 'w']) {
      if (k === b.front || !b.lot.touch[k] || !lrng.chance(hub ? 0.85 : 0.45 * s)) continue;
      const Fk = Frame.forRect(b.fp, k);
      if (Fk.W < 4) continue;
      const top = Math.min(h - 0.5, 4.2 + lrng.range(4, hub ? 24 : 10));
      if (top > 7) b.farSigns.push({ F: Fk, kind: 'vsign', x: lrng.chance(0.5) ? 0.6 : Fk.W - 0.6, z: 0, y0: 3.6, y1: top, w: 1.2, out: 1.0, e: lrng.next(), col: lrng.pick(NEON) });
      const n = Math.min(b.floors - 1, lrng.int(1, hub ? 7 : 3));
      for (let i = 0; i < n; i++) {
        const y = 3.8 + i * (b.fh || 3.3) + 0.5;
        if (y + 1.2 > h) break;
        if (lrng.chance(0.3)) continue;
        b.farSigns.push({ F: Fk, kind: 'hsign', x: Fk.W * lrng.range(0.35, 0.65), z: 0.12, y0: y, w: Math.min(Fk.W - 1.6, lrng.range(2.5, 5.5)), hgt: lrng.range(0.7, 1.1), e: lrng.next() });
      }
    }
  }
  if (big && rng.chance(0.6)) {
    // big LED screen on the facade
    const sw = Math.min(F.W - 2, rng.range(10, 18));
    b.screens.push({ F, x: F.W / 2, y0: Math.max(6, h * 0.45), w: sw, h: sw * 0.56 });
  } else if (!small && modern && b.nearStation && F.W > 11 && h > 18 && lrng.chance(0.3)) {
    const sw = Math.min(F.W - 2, lrng.range(7, 12));
    b.screens.push({ F, x: F.W / 2, y0: Math.max(7, h * lrng.range(0.4, 0.6)), w: sw, h: sw * 0.56 });
  }
}

// ============================================================== shells
// lod: the distant copy used by the visibility system's LOD groups. Rounded shells become
// plain boxes with identical window mapping (except big sweeping corners), roof clutter is
// reduced to blocks.
export function buildShell(b, mb, lod = false) {
  // whole-tile uv offsets make every window cell of the city unique (for the light schedule)
  const ou = 1 + (b.seed % 389), ov = 1 + ((b.seed >>> 9) % 47);
  const plug = lod ? null : new Set([...(b.venues || []).map((v) => v.s), ...(b.corr ? [b.corr.s] : [])]);
  b.shells.forEach((s, si) => {
    // colour per face (f.t) and how weathered the walls are (vertex alpha, see materials.js)
    mb.reset().alpha(1 - 0.9 * (s.clean ?? 0));
    // the walls of an accessible building open up where its interior is shown (see F_PLUG)
    mb.orFlags = plug && plug.has(s) ? F_PLUG : 0;
    const occ = b.occ;
    const fo = [0, 1, 2, 3].map((k) => [ou + k * 97 + si * 13, ov + si * 7]);
    if (s.sec) return drawLoft(mb, s, occ, fo, lod);
    // (a building of several parts: no wall where one stands against another)
    const cov = b.form && !s.annex ? coversOf(b, s) : null;
    if ((s.rc || cov) && !s.pitched) {
      if (lod && (!s.rc || Math.max(s.rc[0], s.rc[1], s.rc[2], s.rc[3]) < 1.5)) drawShellLod(mb, s, occ, fo, cov);
      else drawRoundedShell(mb, s, occ, fo, cov);
      return;
    }
    if (b.form && !s.annex && formRoof(s)) { drawWalls(mb, s, occ, fo, cov); pitchedRoof(b, mb, s, lod); return; }
    if (cov) drawWalls(mb, s, occ, fo, cov);
    else {
      drawFace(mb, s.x1, s.z0, s.x0, s.z0, s, s.f.n, occ, fo[0]);
      drawFace(mb, s.x1, s.z1, s.x1, s.z0, s, s.f.e, occ, fo[3]);
      drawFace(mb, s.x0, s.z1, s.x1, s.z1, s, s.f.s, occ, fo[2]);
      drawFace(mb, s.x0, s.z0, s.x0, s.z1, s, s.f.w, occ, fo[1]);
    }
    // roof
    if (s.pitched) {
      mb.mat(s.roof).hex(s.roofT || '#ffffff');
      const w = s.x1 - s.x0, d = s.z1 - s.z0, gL = s.gable ?? s.f.n.L, gC = s.gableC || s.tint || '#ffffff', gt = s.gable === undefined ? 0 : 3;
      if (s.pitched === 'hip') mb.hipRoof(s.x0, s.z0, s.x1, s.z1, s.y1, s.roofH, 0.5, 2.5);
      else if (s.pitched === 'gableFront') mb.gableRoof(s.x0, s.z0, s.x1, s.z1, s.y1, s.roofH, b.front === 'n' || b.front === 's', 0.6, 2.5, s.gable ?? L.F_BLANK_DARK, gC, gt);
      else mb.gableRoof(s.x0, s.z0, s.x1, s.z1, s.y1, s.roofH, w > d, 0.5, 2.5, gL, gC, gt);
    } else {
      mb.mat(s.roof).hex(s.roofT || '#ffffff').flat(s.x0, s.z0, s.x1, s.z1, s.y1, 6);
    }
  });
  mb.orFlags = 0;
  if (b.form) formStatic(b, mb, lod);
  mb.alpha(1);
  roofStatic(b, mb, lod);
  if (b.saw || b.chimney || b.tanks || b.boxes || b.bund || b.field) worksStatic(b, mb);
  if (b.site) siteStatic(b, mb);
}

// Boxes standing in for the building's shells in the occlusion buffer: shrunk past rounded
// corners and a safety margin, only the parts that are certainly solid and big enough to matter.
export function occluderBoxes(b, out) {
  for (const s of b.shells) {
    const h = s.y1 - s.y0;
    if (h < 3) continue;
    const top = roofLow(s), r = rectAt(s, s.y0, top), m = 0.3;
    if (!r || top - s.y0 < 3) continue;
    const x0 = r.x0 + m, x1 = r.x1 - m, z0 = r.z0 + m, z1 = r.z1 - m;
    if (x1 - x0 < 2 || z1 - z0 < 2) continue;
    out.push(x0, s.y0 + 0.2, z0, x1, top - 0.2, z1);
  }
}

// Far geometry of the works districts: sawtooth roofs, chimneys, tanks, container stacks,
// gantries, yard walls and field soil. All of it stays visible at any distance.
function worksStatic(b, mb) {
  if (b.saw) {
    const { r, y, th, n } = b.saw;
    const F = Frame.forRect(r, b.front);
    const t = F.D / n;
    F.use(mb);
    for (let i = 0; i < n; i++) {
      const z0 = -F.D + i * t, z1 = z0 + t;
      mb.mat(L.ROOF_METAL).hex('#c8ccd0');
      mb.quad(F.W, y, z0, 0, y, z0, 0, y + th, z1, F.W, y + th, z1, 0, 0, F.W / 4, t / 4);
      mb.mat(L.F_GLASS_SILVER).hex('#9aa4ac');
      mb.wall(0, z1, F.W, z1, y, y + th, 0, 0, F.W / 3.2, 0.6);
      mb.mat(L.CORRUGATED).hex('#d0d4d8');
      mb.triFace(0, y, z0, 0, y, z1, 0, y + th, z1, t / 4, th / 4);
      mb.triFace(F.W, y, z0, F.W, y + th, z1, F.W, y, z1, t / 4, th / 4);
    }
    mb.reset();
  }
  if (b.chimney) {
    const c = b.chimney;
    mb.reset().mat(L.CONCRETE).hex('#b8b4ac').cyl(c.x, 0, c.z, c.r * 1.25, c.r, c.h - 4, 10, 0, 2);
    mb.mat(L.PAINT).hex('#c83a2a').cyl(c.x, c.h - 4, c.z, c.r, c.r, 2, 10, 0, 2);
    mb.hex('#ececea').cyl(c.x, c.h - 2, c.z, c.r, c.r * 0.96, 2, 10, 1, 2);
  }
  if (b.tanks) {
    for (const k of b.tanks) {
      mb.reset().mat(L.PAINT).hex(k.tint).cyl(k.x, 0, k.z, k.r, k.r, k.h, 18, 0, 6);
      if (k.dome) mb.hex(k.tint).cyl(k.x, k.h, k.z, k.r, k.r * 0.35, k.r * 0.18, 18, 1, 6);
      else mb.mat(L.METAL).hex('#9aa0a4').disc(k.x, k.h, k.z, k.r, 18);
      // a band and a stair rail winding up one side
      mb.mat(L.PAINT).hex('#3a6a9a').cyl(k.x, k.h * 0.62, k.z, k.r + 0.02, k.r + 0.02, k.h * 0.06, 18, 0, 6);
      mb.mat(L.METAL).hex('#6a6e72');
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const a0 = 0.4 + (i / steps) * 1.6, a1 = 0.4 + ((i + 1) / steps) * 1.6;
        const y0 = (i / steps) * k.h, y1 = ((i + 1) / steps) * k.h;
        mb.beam(k.x + Math.cos(a0) * (k.r + 0.5), y0, k.z + Math.sin(a0) * (k.r + 0.5), k.x + Math.cos(a1) * (k.r + 0.5), y1, k.z + Math.sin(a1) * (k.r + 0.5), 0.7, 0.08);
      }
    }
  }
  if (b.boxes) {
    const F = b.boxF;
    F.use(mb).mat(L.CORRUGATED);
    for (const q of b.boxes) mb.hex(q.col).box(q.x0, q.y0, q.z0, q.x1, q.y1, q.z1, { tile: 2.6 });
    if (b.gantry) {
      const g = b.gantry;
      mb.mat(L.PAINT).hex('#d8b020');
      for (const x of [g.x0, g.x1]) {
        mb.box(x - 0.45, 0, g.z - 4, x + 0.45, 1.0, g.z + 4);
        mb.box(x - 0.4, 1.0, g.z - 3.6, x + 0.4, g.h, g.z - 2.8);
        mb.box(x - 0.4, 1.0, g.z + 2.8, x + 0.4, g.h, g.z + 3.6);
      }
      mb.box(g.x0 - 0.5, g.h, g.z - 3.8, g.x1 + 0.5, g.h + 1.4, g.z - 2.6);
      mb.box(g.x0 - 0.5, g.h, g.z + 2.6, g.x1 + 0.5, g.h + 1.4, g.z + 3.8);
      mb.mat(L.METAL).hex('#4a4e52').box((g.x0 + g.x1) / 2 - 1.6, g.h - 1.6, g.z - 2.4, (g.x0 + g.x1) / 2 + 1.6, g.h + 0.2, g.z + 2.4);
    }
    mb.reset();
  }
  if (b.bund) {
    const { rects, h, fence } = b.bund;
    mb.reset();
    for (const r of rects) {
      if (fence) {
        mb.mat(L.CONCRETE).hex('#a8a49c').box(r.x0, 0, r.z0, r.x1, 0.35, r.z1);
        mb.mat(L.CHAINLINK, 0, F_CUTOUT).hex('#9aa0a4').box(r.x0, 0.35, r.z0, r.x1, h, r.z1, { tile: 2, top: false });
      } else mb.mat(L.CONCRETE).hex('#b0aca4').box(r.x0, 0, r.z0, r.x1, h, r.z1);
    }
  }
  if (b.field) {
    const r = b.lot;
    mb.reset().mat(L.DIRT, 0, 0).hex('#8a6a4a').flat(r.x0 + 0.6, r.z0 + 0.6, r.x1 - 0.6, r.z1 - 0.6, CURB + 0.03, 4);
    // crop rows (low ridges)
    mb.mat(L.FOLIAGE).hex(b.field.crop);
    // (rows stop short of the tool shed)
    const sh = b.shells[0];
    const row = (a0, a1, c, alongX) => {
      const [s0, s1, t0, t1] = alongX ? [sh.x0, sh.x1, sh.z0, sh.z1] : [sh.z0, sh.z1, sh.x0, sh.x1];
      const spans = c + 0.3 > t0 - 0.4 && c - 0.3 < t1 + 0.4 ? [[a0, s0 - 0.5], [s1 + 0.5, a1]] : [[a0, a1]];
      for (const [p, q] of spans) {
        if (q - p < 0.6) continue;
        if (alongX) mb.box(p, CURB, c - 0.3, q, CURB + 0.45, c + 0.3, { tile: 2 });
        else mb.box(c - 0.3, CURB, p, c + 0.3, CURB + 0.45, q, { tile: 2 });
      }
    };
    if (b.field.alongX) for (let z = r.z0 + 1.6; z < r.z1 - 1.2; z += 1.3) row(r.x0 + 1.2, r.x1 - 1.2, z, true);
    else for (let x = r.x0 + 1.6; x < r.x1 - 1.2; x += 1.3) row(r.z0 + 1.2, r.z1 - 1.2, x, false);
  }
}

function drawFace(mb, x0, z0, x1, z1, s, f, occ, fo = [0, 0]) {
  if (!f) return;
  const len = Math.hypot(x1 - x0, z1 - z0);
  if (len < 0.05) return;
  let y0 = s.y0;
  const y1 = s.y1;
  if (f.g >= 0 && f.gh > 0) {
    const mg = LAYER_META[f.g];
    const nb = Math.max(1, Math.round(len / 4));
    const v = shopSeed(fo);
    mb.mat(f.g, 0, 0, shopData(f.g, nb, len, s)).hex(f.gt || '#ffffff');
    mb.wall(x0, z0, x1, z1, y0, Math.min(y1, y0 + f.gh), 0, v, nb / (mg.bays || 1), v + 1);
    y0 += f.gh;
    if (y0 >= y1 - 0.01) return;
  }
  const m = LAYER_META[f.L];
  mb.mat(f.L, 0, 0, occ).hex(f.t || s.tint || '#ffffff');
  const [fu, fv] = fo;
  if (m.bays) {
    const nb = Math.max(1, Math.round(len / f.bay));
    // (a wall beside a shop front: its lowest storey is as tall as the shop)
    const t = f.g >= 0 && f.gh > 0 ? 0 : groundRow(s);
    let v = fv;
    if (t && Math.abs(t - f.fh) > 0.05) {
      const yt = Math.min(y1, y0 + t), dv = (yt - y0) / t / m.floors;
      mb.wall(x0, z0, x1, z1, y0, yt, fu, v, fu + nb / m.bays, v + dv);
      v += dv; y0 = yt;
      if (y0 >= y1 - 0.01) return;
    }
    mb.wall(x0, z0, x1, z1, y0, y1, fu, v, fu + nb / m.bays, v + (y1 - y0) / (f.fh * m.floors));
  } else {
    const t = m.tile || 4;
    mb.wall(x0, z0, x1, z1, y0, y1, fu, fv + y0 / t, fu + len / t, fv + y1 / t);
  }
}

// Far-visible signage (vertical blades, rooftop billboards, floor signs)
export function buildFarSigns(b, sb, mb) {
  const rng = new RNG(b.seed + 77);
  for (const s of b.farSigns) {
    const thr = rng.range(0.05, 0.6);
    const F = s.F || b.F;
    if (s.kind === 'vsign') {
      const list = SIGNS.vsign;
      const e = list[Math.floor(s.e * list.length)];
      const hgt = s.y1 - s.y0;
      const w = Math.min(s.w, hgt / 4.2);
      F.use(sb).mat(0, 3.0, 0, thr).white();
      // blade perpendicular to the facade, double sided (LED blades are drawn by the screens)
      if (!s.led) sb.sign(s.x, s.y0, s.out / 2 + 0.15, s.out, hgt, PI / 2, e, true);
      else { F.use(mb).mat(L.METAL).hex('#151518'); mb.box(s.x - 0.025, s.y0, 0.15, s.x + 0.025, s.y1, 0.15 + s.out); }
      F.use(mb).mat(L.METAL).hex('#2a2a2e');
      mb.box(s.x - 0.08, s.y0 - 0.1, 0, s.x + 0.08, s.y1 + 0.1, 0.2);
      mb.box(s.x - 0.12, s.y0 - 0.25, 0.1, s.x + 0.12, s.y0, s.out + 0.25);
      mb.box(s.x - 0.12, s.y1, 0.1, s.x + 0.12, s.y1 + 0.25, s.out + 0.25);
      void w;
    } else if (s.kind === 'roof') {
      roofBillboard(F, mb, sb, s, thr);
    } else if (s.kind === 'hsign') {
      const e = SIGNS.hsign[Math.floor(s.e * SIGNS.hsign.length)];
      const w = Math.min(s.w, s.hgt * e.aspect);
      F.use(sb).mat(0, 2.2, 0, thr).white();
      sb.sign(s.x, s.y0, s.z, w, w / e.aspect, 0, e, false);
      F.use(mb).mat(L.METAL).hex('#202024');
      mb.box(s.x - w / 2 - 0.08, s.y0 - 0.08, 0, s.x + w / 2 + 0.08, s.y0 + w / e.aspect + 0.08, s.z - 0.01);
    }
  }
  mb.reset(); sb.reset();
  drawWallAds(b, sb, mb);
}

// Rooftop billboard: printed face (floodlit from lamps above or below) or an internally lit box,
// on a steel lattice with a maintenance catwalk. LED versions keep the frame; the screen draws itself.
const lampCount = (s) => Math.max(2, Math.round(s.w / 2.4));
function roofBillboard(F, mb, sb, s, thr) {
  const e = s.led ? null : s.ad || (s.ad = adFor('billboard', F.wx(s.x, s.z), F.wz(s.x, s.z), 0, { size: 160 }));
  const x0 = s.x - s.w / 2, x1 = s.x + s.w / 2, y0 = s.y0, y1 = s.y0 + s.hgt, z = s.z;
  const lamps = s.led ? null : s.lamps;
  const box = lamps === 'box';
  if (!s.led) {
    F.use(sb).mat(0, (box ? 1.1 : 1.0) * (e.em ?? 1), 0, thr).white();
    sb.sign(s.x, y0, z, s.w, s.hgt, 0, e, false);
    if (lamps === 'top') sb.shadeLast(0.7, 1);
    else if (lamps === 'bottom') sb.shadeLast(1, 0.7);
  }
  // casing: a deep light box or a flat steel back, and a rim around the face
  const back = box ? 0.6 : 0.25;
  F.use(mb).mat(L.METAL).hex(box ? '#c8cacc' : '#3a3c40');
  mb.box(x0 - 0.12, y0 - 0.15, z - back, x1 + 0.12, y1 + 0.15, z - 0.02);
  mb.hex(box ? '#e4e6e8' : '#24262a');
  mb.box(x0 - 0.15, y1, z - 0.05, x1 + 0.15, y1 + 0.16, z + 0.1);
  mb.box(x0 - 0.15, y0 - 0.16, z - 0.05, x1 + 0.15, y0, z + 0.1);
  mb.box(x0 - 0.15, y0, z - 0.05, x0, y1, z + 0.1);
  mb.box(x1, y0, z - 0.05, x1 + 0.15, y1, z + 0.1);
  // steel lattice behind: rear posts, diagonal braces, front legs, two long rails
  mb.hex('#4a4c50');
  const n = Math.max(2, Math.round(s.w / 3.5)), zr = z - back - 1.1;
  for (let k = 0; k <= n; k++) {
    const px = x0 + (s.w * k) / n;
    mb.box(px - 0.1, y0 - 1.3, zr - 0.1, px + 0.1, y1 - 0.2, zr + 0.1);
    mb.beam(px, y0 - 1.2, zr, px, y0 + s.hgt * 0.8, z - back - 0.05, 0.08, 0.08);
    mb.box(px - 0.08, y0 - 1.3, z - back - 0.14, px + 0.08, y0 - 0.15, z - back);
  }
  mb.beam(x0, y0 - 0.4, zr, x1, y0 - 0.4, zr, 0.12, 0.12);
  mb.beam(x0, y1 - 0.7, zr, x1, y1 - 0.7, zr, 0.1, 0.1);
  // maintenance catwalk with a railing along the bottom edge
  const cy = y0 - 0.3;
  mb.hex('#5a5c60').box(x0 - 0.2, cy - 0.06, z - 0.05, x1 + 0.2, cy, z + 0.75);
  mb.hex('#34363a');
  const np = Math.max(2, Math.round(s.w / 1.8));
  for (let k = 0; k <= np; k++) {
    const px = x0 - 0.15 + ((s.w + 0.3) * k) / np;
    mb.box(px - 0.03, cy, z + 0.68, px + 0.03, cy + 0.9, z + 0.74);
  }
  mb.box(x0 - 0.2, cy + 0.86, z + 0.67, x1 + 0.2, cy + 0.92, z + 0.75);
  mb.box(x0 - 0.2, cy + 0.45, z + 0.69, x1 + 0.2, cy + 0.49, z + 0.74);
  for (let k = 0; k <= n; k++) {
    const px = x0 + (s.w * k) / n;
    mb.beam(px, cy - 0.06, z + 0.68, px, cy - 0.85, z - back - 0.08, 0.05, 0.05);
  }
  // lamp arms: gooseneck lamps leaning over the top, or flood lamps on the catwalk edge
  if (lamps === 'top' || lamps === 'bottom') {
    const nl = lampCount(s);
    for (let k = 0; k < nl; k++) {
      const px = x0 + (s.w * (k + 0.5)) / nl;
      F.use(mb).mat(L.METAL).hex('#2a2c30');
      if (lamps === 'top') {
        mb.beam(px, y1 + 0.12, z - 0.05, px, y1 + 0.52, z + 1.15, 0.05, 0.05);
        mb.box(px - 0.22, y1 + 0.4, z + 1.0, px + 0.22, y1 + 0.62, z + 1.42);
        mb.mat(L.WHITE, 2.6, 0, thr).hex('#fff4d8').box(px - 0.18, y1 + 0.37, z + 1.04, px + 0.18, y1 + 0.4, z + 1.38, { sides: 0, top: false, bottom: true });
      } else {
        mb.beam(px, cy, z + 0.72, px, cy + 0.22, z + 1.0, 0.05, 0.05);
        mb.box(px - 0.22, cy + 0.18, z + 0.88, px + 0.22, cy + 0.4, z + 1.28);
        mb.mat(L.WHITE, 2.6, 0, thr).hex('#fff4d8').box(px - 0.18, cy + 0.4, z + 0.92, px + 0.18, cy + 0.41, z + 1.24, { sides: 15, top: true, bottom: false });
        mb.box(px - 0.18, cy + 0.2, z + 0.86, px + 0.18, cy + 0.38, z + 0.88, { sides: 1, top: false });
      }
    }
  }
}

// ------------------------------------------------ ads on blank side walls
// A windowless wall that rises above its neighbours carries a big framed ad: an internally lit
// box in the nightlife districts, a printed panel under gooseneck lamps elsewhere.
const WALL_AD = { neon: 0.9, entertainment: 0.9, mixed: 0.55, office: 0.45, upscale: 0.4, towers: 0.35, harbor: 0.25, oldtown: 0.15, residential: 0.07, alt: 0.6, shotengai: 0.42, seaside: 0.18, industrial: 0.08, port: 0.06, suburb: 0.03 };
function planWallAds(b) {
  if (b.wallAds) return b.wallAds;
  b.wallAds = [];
  const share = WALL_AD[b.dt] ?? 0.1;
  if (!b.lot || !b.lot.block || b.h < 10 || hashF(b.seed | 0, 0xad5, 1) >= share) return b.wallAds;
  const nbr = [];
  for (const lot of b.lot.block.lots) if (lot.b && lot.b !== b) for (const t of lot.b.shells) nbr.push(t);
  const lots = b.dt === 'neon' || b.dt === 'entertainment', maxAds = lots ? 4 : b.dt === 'mixed' || b.dt === 'alt' || b.dt === 'towers' ? 3 : 2;
  let used = 0;
  b.shells.forEach((s, si) => {
    if (s.pitched || s.sec || s.y1 < 10) return;
    const others = nbr.concat(b.shells.filter((t) => t !== s));
    for (const q of faceSegments(s)) {
      if (used >= (lots ? 3 : 2) || b.wallAds.length >= maxAds) return;
      if (!q.M || q.len < 5 || q.k === b.front) continue;
      // (nor over the open corridors and balconies along an apartment block's back)
      if (b.local && q.k === { n: 's', s: 'n', e: 'w', w: 'e' }[b.front]) continue;
      const mt = q.M.meta;
      if (mt.wins || mt.curtain || mt.ribbons) continue;
      const h0 = hashF(b.seed | 0, si * 4 + 'nwse'.indexOf(q.k), 0xad6);
      if (h0 < 0.25) continue;
      // tallest neighbour right in front of the wall
      const dx = q.nz, dz = -q.nx;
      let yb = s.y0;
      for (let i = 0; i < 7; i++) {
        const a = (0.1 + (0.8 * i) / 6) * q.len;
        for (const o of [0.8, 3.5]) {
          const px = q.ax + dx * a + q.nx * o, pz = q.az + dz * a + q.nz * o;
          for (const t of others) if (px > t.x0 && px < t.x1 && pz > t.z0 && pz < t.z1) yb = Math.max(yb, t.y1 + (t.roofH || 0));
        }
      }
      const bottom = Math.max(yb + 1.2, s.y0 + 4.5), top = s.y1 - 0.9;
      const avail = top - bottom, maxW = q.len - 1.4;
      if (avail < 3.5 || maxW < 3) continue;
      const h1 = hashF(b.seed | 0, si * 4 + 'nwse'.indexOf(q.k), 0xad7);
      let kind, w, hh;
      if (avail > maxW * 1.1 || (h1 < 0.3 && avail > 7)) { kind = 'adv'; hh = Math.min(avail, maxW * 2, 12 + 8 * h1); w = hh / 2; }
      else if (maxW > 14 && h1 > 0.65) { kind = 'adw'; w = Math.min(maxW, avail * 4, 24); hh = w / 4; }
      else { kind = 'billboard'; w = Math.min(maxW, avail * 2, 22); hh = w / 2; }
      if (w < 2.5 || hh < 2.2) continue;
      const y0 = bottom + (avail - hh) * (0.5 + 0.5 * h1);
      // (tall ones on a wide wall hang two or three beside each other)
      const row = kind === 'adv' ? Math.max(1, Math.min(3, maxAds - b.wallAds.length, Math.floor((maxW + 0.9) / (w + 0.9)))) : 1, n = row > 1 && hashF(b.seed | 0, si, 0xad9) < 0.7 ? row : 1; used++;
      for (let i = 0; i < n; i++) {
        const a = q.len / 2 + (i - (n - 1) / 2) * (w + 0.9), x = q.ax + dx * a, z = q.az + dz * a;
        b.wallAds.push({
          x, z, yaw: Math.atan2(q.nx, q.nz), y0, w, h: hh, e: adFor(kind, x, z, 1, { size: 110 }),
          box: lots ? h1 < 0.7 : h1 < 0.25, thr: 0.1 + 0.4 * hashF(b.seed | 0, si, 0xad8),
        });
      }
    }
  });
  return b.wallAds;
}

function drawWallAds(b, sb, mb) {
  for (const A of planWallAds(b)) {
    const hw = A.w / 2, y1 = A.y0 + A.h;
    const d = A.box ? 0.4 : 0.14;
    sb.at(A.x, 0, A.z, A.yaw).mat(0, (A.box ? 1.1 : 1.0) * (A.e.em ?? 1), 0, A.thr).white();
    sb.sign(0, A.y0, d + 0.01, A.w, A.h, 0, A.e, false);
    if (!A.box) sb.shadeLast(0.72, 1);
    sb.reset();
    mb.at(A.x, 0, A.z, A.yaw).mat(L.METAL);
    if (A.box) {
      mb.hex('#d0d2d4').box(-hw - 0.12, A.y0 - 0.12, 0, hw + 0.12, y1 + 0.12, d, { sides: 14 });
      mb.hex('#e8eaec');
      mb.box(-hw - 0.16, y1, 0, hw + 0.16, y1 + 0.18, d + 0.08).box(-hw - 0.16, A.y0 - 0.18, 0, hw + 0.16, A.y0, d + 0.08);
      mb.box(-hw - 0.16, A.y0, 0, -hw, y1, d + 0.08).box(hw, A.y0, 0, hw + 0.16, y1, d + 0.08);
    } else {
      mb.hex('#2c2e32').box(-hw - 0.1, A.y0 - 0.1, 0, hw + 0.1, y1 + 0.1, d, { sides: 14 });
      mb.hex('#1e2024');
      mb.box(-hw - 0.12, y1, 0, hw + 0.12, y1 + 0.12, d + 0.06).box(-hw - 0.12, A.y0 - 0.12, 0, hw + 0.12, A.y0, d + 0.06);
      // gooseneck lamps leaning out over the top edge
      const nl = Math.max(2, Math.round(A.w / 2.6));
      for (let k = 0; k < nl; k++) {
        const px = -hw + (A.w * (k + 0.5)) / nl;
        mb.mat(L.METAL).hex('#2a2c30');
        mb.beam(px, y1 + 0.05, 0.05, px, y1 + 0.45, 1.1, 0.05, 0.05);
        mb.box(px - 0.2, y1 + 0.32, 0.95, px + 0.2, y1 + 0.52, 1.3);
        mb.mat(L.WHITE, 2.6, 0, A.thr).hex('#fff4d8').box(px - 0.16, y1 + 0.29, 0.98, px + 0.16, y1 + 0.32, 1.27, { sides: 0, top: false, bottom: true });
      }
    }
    mb.reset();
  }
}

function wallAdGlow(b, ctx) {
  const warm = lin('#ffe6b8'), cool = lin('#f0f4ff');
  for (const A of planWallAds(b)) {
    const nx = Math.sin(A.yaw), nz = Math.cos(A.yaw), rx = nz, rz = -nx;
    const y1 = A.y0 + A.h;
    if (A.box) {
      // the light box spills onto the wall around it
      ctx.gb.wallPool(A.x, A.y0 + A.h / 2, A.z, nx, nz, A.w * 1.5, A.h * 1.6, cool, 0.05, A.thr);
      continue;
    }
    const nl = Math.max(2, Math.round(A.w / 2.6));
    for (let k = 0; k < nl; k++) {
      const px = -A.w / 2 + (A.w * (k + 0.5)) / nl;
      ctx.gb.halo(A.x + rx * px + nx * 1.12, y1 + 0.3, A.z + rz * px + nz * 1.12, 0.7, warm, 0.4, A.thr);
      ctx.gb.wallPool(A.x + rx * px + nx * 0.16, y1 - A.h * 0.38, A.z + rz * px + nz * 0.16, nx, nz, (A.w / nl) * 1.5, A.h * 1.0, warm, 0.06, A.thr);
    }
  }
}

// Near-range light of a rooftop billboard: halos on the lamp heads and light cones on the face.
function roofBillboardGlow(F, ctx, s) {
  if (s.led || s.lamps === 'box') {
    // light boxes and screens wash the catwalk and roof in front of them
    ctx.gb.pool(F.wx(s.x, s.z + 0.4), F.oy + s.y0 - 0.34, F.wz(s.x, s.z + 0.4), s.w * 0.4, lin('#f0f4ff'), 0.25, 0.3, false, 1, 0.3);
    return;
  }
  const nl = lampCount(s), warm = lin('#ffe6b8');
  const x0 = s.x - s.w / 2, y1 = s.y0 + s.hgt, cy = s.y0 - 0.3;
  const nx = Math.sin(F.yaw), nz = Math.cos(F.yaw);
  const top = s.lamps === 'top';
  const ch = s.hgt * 0.8;
  for (let k = 0; k < nl; k++) {
    const px = x0 + (s.w * (k + 0.5)) / nl;
    const ly = top ? y1 + 0.38 : cy + 0.42, lz = top ? s.z + 1.2 : s.z + 1.08;
    ctx.gb.halo(F.wx(px, lz), F.oy + ly, F.wz(px, lz), 0.8, warm, 0.4, 0.3);
    const fy = top ? y1 - ch * 0.45 : s.y0 + ch * 0.45;
    ctx.gb.wallPool(F.wx(px, s.z + 0.01), F.oy + fy, F.wz(px, s.z + 0.01), nx, nz, (s.w / nl) * 1.5, ch * 1.2, warm, 0.06, 0.3);
  }
}

// ============================================================== near detail
export function buildDetail(b, ctx) {
  const rng = new RNG(b.seed);
  ctx.rng = rng;
  ctx.curB = b;
  claimStatic(b);
  const fn = DETAIL[b.type];
  if (fn) fn(b, ctx, rng);
  // (the stoop is measured from the pad all the way down, not from the ground it stands on)
  for (const v of b.venues || []) if (v.stoop) ctx.withLift(() => b.pad, () => stoop(v, ctx));
  // lights of far signs
  if (b.farSigns.length && b.F) {
    for (const s of b.farSigns) {
      const F = s.F || b.F;
      const c = lin(s.col || rng.pick(NEON));
      if (s.kind === 'vsign') {
        F.light(ctx, s.x, (s.y0 + s.y1) / 2, s.out / 2 + 0.2, c, 2.6, 12, 0.3, { pool: 3.5, halo: 0, poolI: 0.35, groundY: 0.18 });
        ctx.gb.wallPool(F.wx(s.x, 0.02), (s.y0 + s.y1) / 2, F.wz(s.x, 0.02), Math.sin(F.yaw), Math.cos(F.yaw), 3.2, s.y1 - s.y0 + 2, c, 0.18, 0.3);
      } else if (s.kind === 'roof') {
        roofBillboardGlow(F, ctx, s);
      }
    }
  }
  wallAdGlow(b, ctx);
  // collect screen positions are handled globally
}

// The concrete stoop up to a venue door that stands above the pavement (see plan.js dropAt):
// a landing at the sill, then steps down to the ground, each a solid block to below it.
function stoop(v, ctx) {
  const st = v.stoop, F = v.Fp, mb = ctx.mb;
  const bot = st.top - st.drop - 0.3;
  const step = (z0, z1, top) => {
    F.use(mb).mat(L.CONCRETE).hex('#a6a29a').box(st.x0, bot, z0, st.x1, top - 0.03, z1);
    mb.mat(L.CONCRETE).hex('#8e8a84').box(st.x0, top - 0.03, z0, st.x1, top, z1 + 0.02);
    F.box(ctx, st.x0, bot, z0, st.x1, top, z1);
  };
  step(0, st.land, st.top);
  for (let j = 1; j < st.n; j++) step(st.land + (j - 1) * st.tread, st.land + j * st.tread, st.top - j * st.rise);
  // a pipe rail down one side
  const rx = st.x1 - 0.06, z1 = st.land + (st.n - 1) * st.tread;
  F.use(mb).mat(L.METAL).hex('#6a6e72');
  mb.box(rx - 0.02, st.top, 0.1, rx + 0.02, st.top + 0.9, 0.14);
  mb.box(rx - 0.02, st.top - st.drop, z1 - 0.14, rx + 0.02, st.top - st.drop + 0.9, z1 - 0.1);
  mb.beam(rx, st.top + 0.9, 0.12, rx, st.top - st.drop + 0.9, z1 - 0.12, 0.04, 0.04);
  mb.reset();
  // (as high as the rail over each step)
  for (let j = 0, za = 0.1; j < st.n; j++) { const zb = j ? st.land + j * st.tread : st.land; F.box(ctx, rx - 0.03, st.top - j * st.rise, za, rx + 0.03, st.top - j * st.rise + 0.85, Math.min(zb, z1 - 0.1)); za = zb; }
}

// Once every building stands on its pad: a blade sign that would run into the building next
// door (or a taller part of its own) moves to the other corner of its facade, or comes down.
export function settleSigns(b) {
  if (!b.farSigns.length) return;
  const keep = [];
  for (const s of b.farSigns) {
    const F = s.F || b.F;
    // a rooftop billboard's lattice reaches 1.8 m behind its face: not into a taller part of
    // the building (or a neighbour) standing there
    if (s.kind === 'roof' && F) {
      const back = s.led || s.lamps !== 'box' ? 0.25 : 0.6;
      if (!isClear(b, F.wbox(s.x - s.w / 2 - 0.2, s.y0 - 1.3, s.z - back - 1.25, s.x + s.w / 2 + 0.2, s.y0 + s.hgt + 0.3, s.z + 0.8), { tol: 0.15 })) {
        const scr = s.led ? b.screens.find((c) => c.kind === 'video' && c.F === F && c.x === s.x) : null;
        if (scr) b.screens.splice(b.screens.indexOf(scr), 1);
        continue;
      }
    }
    if (s.kind !== 'vsign' || !F) { keep.push(s); continue; }
    const fits = (x) => isClear(b, F.wbox(x - 0.15, s.y0 - 0.3, 0.03, x + 0.15, s.y1 + 0.3, s.out + 0.3), { tol: 0.03 })
      && !keep.some((o) => o.kind === 'vsign' && (o.F || b.F) === F && Math.abs(o.x - x) < 0.6);
    let x = s.x;
    if (!fits(x)) x = fits(F.W - s.x) ? F.W - s.x : null;
    const scr = s.led ? b.screens.find((c) => c.blade && c.F === F && c.x === s.x) : null;
    if (x === null) { if (scr) b.screens.splice(b.screens.indexOf(scr), 1); continue; }
    if (scr) scr.x = x;
    s.x = x;
    keep.push(s);
  }
  b.farSigns = keep;
}

// The parts on the walls that are always drawn (blade signs, floor signs, wall ads) claim their
// space before the near detail and the close dressing are placed around them.
function claimStatic(b) {
  b.busy = [];
  // an accessible building's storefront and the way to its door
  if (b.keeps) for (const r of b.keeps) claim(b, r);
  for (const s of b.farSigns) {
    const F = s.F || b.F;
    if (!F) continue;
    if (s.kind === 'vsign') claim(b, F.wbox(s.x - 0.15, s.y0 - 0.3, 0, s.x + 0.15, s.y1 + 0.3, s.out + 0.3));
    else if (s.kind === 'hsign') claim(b, F.wbox(s.x - s.w / 2 - 0.1, s.y0 - 0.1, 0, s.x + s.w / 2 + 0.1, s.y0 + s.hgt + 0.1, s.z + 0.05));
  }
  // the steel fire stair in its notch at the back
  const fs = b.fireStair;
  if (fs) {
    const F = Frame.forRect(b.fp, b.front), top = fs.floors > 1 ? fs.gh + (fs.floors - 2) * fs.fh : 0;
    claim(b, F.wbox(fs.xa - 0.05, 0, -F.D - 0.05, fs.xb + 0.05, top + 1.2, -F.D + fs.sd));
  }
  for (const A of planWallAds(b)) {
    const hw = A.w / 2;
    claim(b, new Frame(A.x, A.z, A.yaw).wbox(-hw - 0.2, A.y0 - 0.2, 0, hw + 0.2, A.y0 + A.h + 0.55, A.box ? 0.5 : 1.35));
  }
}

// How deep (local +z, from 0.03 out to at most max) a box in front of a facade can reach
// before it runs into a wall or a claimed part; 0 when not even `min` fits.
function fitDepth(b, F, x0, x1, y0, y1, max, min = 0.4) {
  for (let d = max; d >= min - 1e-6; d -= 0.1) if (isClear(b, F.wbox(x0, y0, 0.03, x1, y1, d))) return d;
  return 0;
}

// The widest span of [x0, x1] (trimmed at one end, the other or both, never under half of
// it) in front of which a box from y0 to y1 reaches at least `min` deep: { x0, x1, d } or null.
function fitSpan(b, F, x0, x1, y0, y1, max, min) {
  let d = fitDepth(b, F, x0, x1, y0, y1, max, min);
  if (d) return { x0, x1, d };
  for (let cut = 0.4; cut <= (x1 - x0) / 2; cut += 0.4) {
    for (const [a0, a1] of [[x0 + cut, x1], [x0, x1 - cut], [x0 + cut / 2, x1 - cut / 2]]) {
      d = fitDepth(b, F, a0, a1, y0, y1, max, min);
      if (d) return { x0: a0, x1: a1, d };
    }
  }
  return null;
}

// --------------------------------------------------- shared detail helpers
function parapet(ctx, s, h = 1.0, color = '#c8c4bc') {
  parapetR(ctx, s, h, color);
  s.hasParapet = true;
}

function rooftop(ctx, s, rng, dense = 1) {
  rooftopNear(ctx, ctx.curB, s, rng, dense);
}

function wallACs(ctx, b, s, rng, count) {
  // outdoor AC units on brackets against the side walls, with their pipe duct running down
  // (of a building of several parts: the tallest plain one)
  if (b.form) { s = null; for (const t of b.shells) if (!t.annex && !t.sec && !t.role && !(t.rc && Math.max(...t.rc) > 1) && t.y1 > 5.5 && (!s || t.y1 - t.y0 > s.y1 - s.y0)) s = t; if (!s) return; }
  const F = Frame.forRect(s, b.front);
  const mb = ctx.mb;
  for (let i = 0; i < count; i++) {
    const side = rng.chance(0.5);
    const z = -rng.range(1.2, Math.max(1.3, F.D - 1.2));
    const y = rng.range(Math.max(3.5, s.y0 + 0.8), Math.max(4, s.y0 + 1.3, s.y1 - 2));
    const x = side ? 0 : F.W;
    const yaw = F.yaw + (side ? -PI / 2 : PI / 2);
    const wx = F.wx(x, z), wz = F.wz(x, z);
    // the unit, its brackets and the duct down the wall
    const r = F.wbox(side ? -0.4 : F.W, 0, z - 0.65, side ? 0 : F.W + 0.4, y + 0.68, z + 0.65);
    if (!isClear(b, r, { skip: s })) continue;
    claim(b, r);
    acUnit2(mb, wx, y, wz, yaw, 1, '#e6e6e0', true);
    if (i === 0 || rng.chance(0.4)) ctx.emit('ac', wx, y + 0.3, wz);
    // bracket arms
    mb.at(wx, y, wz, yaw).mat(L.METAL).hex('#6a6e72');
    mb.box(-0.36, -0.06, 0, -0.3, 0, 0.34).box(0.3, -0.06, 0, 0.36, 0, 0.34);
    mb.beam(-0.33, -0.45, 0.01, -0.33, -0.04, 0.32, 0.04, 0.04).beam(0.33, -0.45, 0.01, 0.33, -0.04, 0.32, 0.04, 0.04);
    // insulated pipe duct down to the ground
    mb.mat(L.PAINT).hex('#ddd6c4');
    mb.box(0.46, 0.1, 0, 0.58, 0.3, 0.086).box(0.48, 0.3 - y, 0, 0.578, 0.298, 0.076);
    mb.reset();
  }
}

function awning(ctx, F, x0, x1, y, depth, color) {
  const mb = ctx.mb;
  F.use(mb).mat(L.PAINT).hex(color);
  mb.quad(x0, y, 0, x1, y, 0, x1, y - 0.5, depth, x0, y - 0.5, depth, 0, 0, 1, 1);
  mb.quad(x1, y, 0, x0, y, 0, x0, y - 0.5, depth, x1, y - 0.5, depth, 0, 0, 1, 1);
  mb.box(x0, y - 0.8, depth - 0.02, x1, y - 0.5, depth, { top: false });
  mb.reset();
  // rain runs off its front edge
  ctx.emit('drip', F.wx(x0 + 0.1, depth), F.oy + y - 0.8, F.wz(x0 + 0.1, depth), F.wx(x1 - 0.1, depth), F.wz(x1 - 0.1, depth));
}

// is the ground floor let to shops (and not the building's own lobby)?
const letOut = (b) => (b.venues || []).some((v) => v.front && v.kind !== 'lobby' && v.kind !== 'atrium' && v.kind !== 'core');
// does frame F lie along the front the venues open on?
const onFront = (b, F) => Math.abs(Math.cos(F.yaw - Frame.forRect(b.fp, b.front).yaw) - 1) < 1e-3;
function cornerBoard(ctx, b, F, gh) {
  const L0 = (b.venues || []).filter((v) => v.front && v.name && v.kind !== 'core' && v.kind !== 'home' && v.kind !== 'lobby' && v.kind !== 'walkup');
  if (!L0.length) return [];
  // the shop at that end of the front
  const mx = F.wx(F.W / 2, 0), mz = F.wz(F.W / 2, 0);
  const v = L0.sort((p, q) => Math.hypot(p.approach.x - mx, p.approach.z - mz) - Math.hypot(q.approach.x - mx, q.approach.z - mz))[0];
  const w = Math.min(F.W - 0.5, signOf(v).style === 'lit' ? 6.5 : 4.5), y1 = gh - 0.14, h = Math.min(0.8, gh - 3.1);
  board(ctx, F, v, F.W / 2 - w / 2, F.W / 2 + w / 2, y1 - h, y1, 0.1);
  claim(b, F.wbox(F.W / 2 - w / 2, y1 - h, 0, F.W / 2 + w / 2, y1, 0.14));
  return [v];
}
function shopfront(ctx, b, F, rng, gh = 4, stepX1 = Infinity) {
  // sign band above the entrance + awning + lights
  const W = F.W;
  if (W < 3) return;
  const e = SIGNS.hsign[Math.floor(rng.next() * SIGNS.hsign.length)];
  const sw = Math.min(W - 0.4, (gh - 3.2) * e.aspect * 1.4, 8);
  const sh = sw / e.aspect, th = rng.range(0, 0.4);
  // (the front: the names of its shops; the side round the corner: the corner shop's again)
  const signed = onFront(b, F) ? nameBoards(ctx, b, rng, { fitSpan, awning }) : cornerBoard(ctx, b, F, gh);
  if (!signed.length) {
    F.use(ctx.sb).mat(0, 2.0, 0, th).white().sign(W / 2, gh - sh - 0.15, 0.066, sw, sh, 0, e, false);
    ctx.sb.reset();
    F.use(ctx.mb).mat(L.METAL).hex('#2e3034').box(W / 2 - sw / 2 - 0.03, gh - sh - 0.18, 0, W / 2 + sw / 2 + 0.03, gh - 0.12, 0.06, { bottom: true });
    ctx.mb.reset();
    claim(b, F.wbox(W / 2 - sw / 2, gh - sh - 0.15, 0, W / 2 + sw / 2, gh - 0.15, 0.08));
  }
  if (rng.chance(0.55) && !signed.length) {
    const col = rng.pick(['#c8282a', '#1f5aa8', '#2a7a3a', '#e8e0d0', '#d8a020', '#3a3a3a', '#a0522d']);
    // as deep as the street front allows (a neighbour standing further forward cuts it short)
    // and where something stands in the way at one end, the awning gets shorter instead
    const y = gh - sh - 0.25, f = fitSpan(b, F, 0.2, W - 0.2, y - 0.85, y + 0.05, 1.2, 0.6);
    if (f) { awning(ctx, F, f.x0, f.x1, y, f.d, col); claim(b, F.wbox(f.x0, y - 0.85, 0, f.x1, y + 0.05, f.d)); }
  }
  // light spill
  const c = lin(rng.pick(['#fff0dc', '#ffe8c0', '#ffffff']));
  F.light(ctx, W / 2, 2.4, 0.8, c, 2.2, 8, 0.0, { pool: Math.min(5, W * 0.45), halo: 0, poolI: 0.55, pz: 0, sx: 1.3, sz: 0.8 });
  // floor mat / doorstep
  const x1 = Math.min(W - 0.3, stepX1);
  // (not where the plot stands above the street: its steps are there)
  if (x1 - 0.3 > 0.8 && isClear(b, F.wbox(0.3, 0, 0.02, x1, 0.12, 0.6)) && ctx.level(F.wbox(0.3, 0, -0.05, x1, 0.12, 0.62))) {
    F.use(ctx.mb).mat(L.CONCRETE).hex('#9a9890').box(0.3, 0, 0, x1, 0.12, 0.6);
    ctx.mb.reset();
    F.box(ctx, 0.3, 0, 0, x1, 0.12, 0.6);
    claim(b, F.wbox(0.3, 0, 0, x1, 0.12, 0.6));
  }
}

function lanternRow(ctx, F, x0, x1, y, rng, thr) {
  const b = ctx.curB;
  if (b) {
    const r = F.wbox(x0, y - 0.1, 0.03, x1, y + 0.8, 0.75);
    if (!isClear(b, r)) return;
    claim(b, r);
  }
  ctx.onWall(F, () => {
  const n = Math.max(1, Math.floor((x1 - x0) / 1.6));
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n;
    chochin(ctx, F.wx(x, 0.45), y, F.wz(x, 0.45), thr, rng.range(0.8, 1.05), 'lantern', y + 0.72);
  }
  // (the pole they hang from, on brackets off the wall)
  F.use(ctx.mb).mat(L.WOOD).hex('#3a2818').box(x0, y + 0.7, 0.4, x1, y + 0.78, 0.5, { bottom: true });
  const nb = Math.max(2, Math.round((x1 - x0) / 2.4) + 1);
  for (let i = 0; i < nb; i++) { const x = x0 + 0.1 + ((x1 - x0 - 0.2) * i) / (nb - 1); ctx.mb.box(x - 0.025, y + 0.715, 0, x + 0.025, y + 0.765, 0.41, { bottom: true }); }
  });
  ctx.mb.reset();
}

// a lit sign on a foot before a door: a thin box, lettered on both sides
export function footSign(ctx, F, x, z, w, h, e, em, thr) {
  if (!ctx.room(F.wx(x, z), F.wz(x, z), 0.35)) return;
  ctx.standAt(F.wx(x, z), F.wz(x, z), 0.15, () => {
    F.use(ctx.mb).mat(L.METAL).hex('#2a2a2c').box(x - w / 2 - 0.05, 0, z - 0.14, x + w / 2 + 0.05, 0.07, z + 0.14).box(x - w / 2 - 0.025, 0.07, z - 0.05, x + w / 2 + 0.025, 0.13 + h, z + 0.05);
    F.use(ctx.sb).mat(0, em, 0, thr).white().sign(x, 0.1, z + 0.054, w, h, 0, e, false).sign(x, 0.1, z - 0.054, w, h, PI, e, false);
    ctx.mb.reset(); ctx.sb.reset();
    F.box(ctx, x - w / 2 - 0.05, 0, z - 0.14, x + w / 2 + 0.05, 0.13 + h, z + 0.14);
  });
}

// --------------------------------------------------- per-type detail
// tall floodlight masts along the street side of tank farms and container yards
function yardMasts(b, ctx, rng) {
  const F = Frame.forRect(b.lot, b.front), mb = ctx.mb;
  const n = Math.max(1, Math.floor(F.W / 45));
  for (let i = 0; i < n; i++) {
    const x = (F.W / n) * (i + 0.5) + (n === 1 ? F.W * 0.3 : 0), z = -1.2;
    const h = 18;
    F.use(mb).mat(L.METAL).hex('#8a8e92').box(x - 0.18, 0, z - 0.18, x + 0.18, h, z + 0.18);
    mb.box(x - 1.2, h, z - 0.6, x + 1.2, h + 0.5, z - 0.1);
    mb.mat(L.WHITE, 3, 0, 0.1).hex('#ffe0b0').box(x - 1.1, h - 0.1, z - 0.55, x + 1.1, h, z - 0.15);
    mb.reset();
    ctx.box(F.wx(x, z) - 0.2, 0, F.wz(x, z) - 0.2, F.wx(x, z) + 0.2, h, F.wz(x, z) + 0.2);
    F.light(ctx, x, h - 0.3, z - 1.5, lin('#ffd8a0'), 2.4, 40, 0.1, { pool: 16, halo: 1.2, poolI: 0.5, pz: 0 });
  }
  void rng;
}

const DETAIL = {
  pencil(b, ctx, rng) {
    const s = b.shells[0];
    const F = Frame.forRect(b.fp, b.front);
    if (b.form) formRoofs(ctx, b, rng);
    else { if (s.y1 > 9) parapet(ctx, s); rooftop(ctx, s, rng); }
    wallACs(ctx, b, s, rng, rng.int(1, 4));
    // vending machines against the facade at its right end (the doorstep stops short of them)
    const vrng = new RNG(b.seed ^ 0x7e2d);
    let nv = vrng.chance(0.25) ? vrng.int(1, 2) : 0;
    const vx = () => F.W - 0.12 - nv * 0.525;
    while (nv > 0 && !isClear(b, F.wbox(vx() - nv * 0.525, 0, 0.03, vx() + nv * 0.525, 1.95, 0.88))) nv--;
    if (nv) claim(b, F.wbox(vx() - nv * 0.525, 0, 0, vx() + nv * 0.525, 1.95, 0.88));
    shopfront(ctx, b, F, rng, 4, nv ? vx() - nv * 0.525 - 0.15 : Infinity);
    if (b.lot.corner) shopfront(ctx, b, Frame.forRect(b.fireStair ? s : b.fp, sideFront(b)), rng, 4);
    if (b.fireStair) fireStair(ctx, b);
    if (rng.chance(0.4)) ctx.stand(() => nobori(ctx, F.wx(0.4, 1.2), F.wz(0.4, 1.2), F.yaw));
    if (rng.chance(0.25)) rng.int(1, 2);
    if (nv) ctx.stand(() => vending(ctx, F.wx(vx(), 0.85), F.wz(vx(), 0.85), F.yaw, nv));
    // standing A-frame sign board lit
    if (rng.chance(0.5)) {
      const e = SIGNS.vsign[Math.floor(rng.next() * SIGNS.vsign.length)];
      const q = F.rect(F.W * 0.75 - 0.22, 0.94, F.W * 0.75 + 0.22, 1.06);
      if (openAir(ctx, q.x0, 0.1, q.z0, q.x1, 2, q.z1)) footSign(ctx, F, F.W * 0.75, 1.0, 0.4, 1.3, e, 2.2, 0.2);
    }
    if (b.hotel) {
      F.use(ctx.mb).mat(L.WHITE, 3, 0, 0.1).hex(rng.pick(['#ff4fd8', '#a04fff', '#ff6a8a']));
      // (broken where a blade sign's bracket comes off the wall)
      const cuts = [];
      for (const v of b.farSigns) {
        const G = v.F || b.F;
        if (v.kind !== 'vsign' || !G || Math.abs(Math.cos(G.yaw - F.yaw) - 1) > 1e-4) continue;
        const [lx, lz] = F.local(G.wx(v.x, 0), G.wz(v.x, 0));
        if (Math.abs(lz) < 0.1) cuts.push({ x: lx, y0: v.y0, y1: v.y1 });
      }
      cuts.sort((p, q) => p.x - q.x);
      for (let y = 6; y < s.y1 - 1; y += 3.3) {
        if (b.form && wallAt(b, F, 0.02, F.W - 0.02, y - 0.05, y + 0.2) !== 0) continue;
        let x = 0;
        for (const v of cuts) {
          if (v.y0 - 0.35 > y + 0.12 || v.y1 + 0.35 < y) continue;
          if (v.x - 0.14 > x + 0.05) ctx.mb.box(x, y, 0.02, v.x - 0.14, y + 0.12, 0.12);
          x = Math.max(x, v.x + 0.14);
        }
        if (F.W > x + 0.05) ctx.mb.box(x, y, 0.02, F.W, y + 0.12, 0.12);
      }
      ctx.mb.reset();
    }
    // stacked lanterns at izakaya-type ground floors in entertainment areas
    if (b.dt === 'entertainment' && rng.chance(0.4)) lanternRow(ctx, F, 0.4, Math.min(F.W - 0.4, 4), 2.6, rng, 0.15);
  },
  hotel(b, ctx, rng) { DETAIL.pencil(b, ctx, rng); },
  commercial(b, ctx, rng) {
    const s = b.shells[0];
    const F = Frame.forRect(b.fp, b.front);
    if (b.form) formRoofs(ctx, b, rng); else { parapet(ctx, s); rooftop(ctx, s, rng); }
    shopfront(ctx, b, F, rng, s.f[b.front].gh || 4.2);
    if (b.lot.corner) shopfront(ctx, b, Frame.forRect(b.fireStair ? s : b.fp, sideFront(b)), rng, 4.2);
    if (b.fireStair) fireStair(ctx, b);
    if (b.dt === 'upscale') {
      // illuminated facade fins
      // (on the wall itself: it stands back behind a fire stair)
      const Fs = Frame.forRect(s, b.front);
      Fs.use(ctx.mb).mat(L.WHITE, 1.4, 0, 0.1).hex(rng.pick(['#fff4e0', '#e0f0ff', '#ffe0c0']));
      const rc = Math.max(0.3, ...(s.rc || [])) + 0.2;   // (not on a rounded corner)
      for (let x = Math.max(1, rc); x < Fs.W - rc; x += rng.range(2.5, 4)) if (!b.form || wallAt(b, Fs, x - 0.1, x + 0.1, 5, s.y1 - 0.4) === 0) ctx.mb.box(x - 0.08, 5, 0, x + 0.08, s.y1 - 0.5, 0.25);
      ctx.mb.reset();
    }
    wallACs(ctx, b, s, rng, rng.int(0, 3));
  },
  dept(b, ctx, rng) {
    const s = b.shells[0];
    const F = Frame.forRect(b.fp, b.front);
    if (b.form) formRoofs(ctx, b, rng, 0.5); else { parapet(ctx, s, 1.2); rooftop(ctx, s, rng, 0.5); }
    // vertical banners on the facade
    const n = Math.floor(F.W / 7);
    for (let i = 0; i < n; i++) {
      rng.next();
      const x = ((i + 0.5) / n) * F.W, e = adFor('adv', F.wx(x, 0), F.wz(x, 0), 2, { size: 50 });
      F.use(ctx.sb).mat(0, 0.95 * (e.em ?? 1), 0, 0.2).white();
      const bh = Math.min(12, s.y1 - 9);
      if (bh > 4 && !(b.form && wallAt(b, F, x - bh / 4 - 0.15, x + bh / 4 + 0.15, 6.8, 7.2 + bh) !== 0)) {
        ctx.sb.sign(x, 7, 0.15, bh / 2, bh, 0, e, false);
        F.use(ctx.mb).mat(L.METAL).hex('#2a2c30').box(x - bh / 4 - 0.1, 6.9, 0.02, x + bh / 4 + 0.1, 7.0, 0.2).box(x - bh / 4 - 0.1, 7 + bh, 0.02, x + bh / 4 + 0.1, 7.1 + bh, 0.2);
        ctx.gb.wallPool(F.wx(x, 0.2), F.oy + 7 + bh / 2, F.wz(x, 0.2), Math.sin(F.yaw), Math.cos(F.yaw), bh * 0.9, bh * 1.3, lin('#fff0dc'), 0.04, 0.2);
      }
    }
    ctx.sb.reset();
    shopfront(ctx, b, F, rng, 5.5);
    // entrance canopy
    F.use(ctx.mb).mat(L.METAL).hex('#30343a').box(F.W * 0.3, 4.2, 0, F.W * 0.7, 4.5, 3);
    ctx.mb.mat(L.WHITE, 2.5, 0, 0).hex('#fff4e0').box(F.W * 0.32, 4.18, 0.2, F.W * 0.68, 4.2, 2.8, { top: false, bottom: true });
    ctx.mb.reset();
    F.light(ctx, F.W / 2, 4, 1.8, WARM, 3, 12, 0, { pool: 5, halo: 0, poolI: 0.6 });
  },
  office(b, ctx, rng) {
    const s = b.shells[b.shells.length - 1];
    const F = Frame.forRect(b.fp, b.front);
    if (b.form) formRoofs(ctx, b, rng, 0.6, '#b8bcc0'); else { parapet(ctx, s, 1.2, '#b8bcc0'); rooftop(ctx, s, rng, 0.6); }
    if (b.company && s.x1 - s.x0 > 12 && !b.form) {
      const e = SIGNS.company[Math.floor(rng.next() * SIGNS.company.length)];
      const Fs = Frame.forRect(s, b.front);
      const w = Math.min(Fs.W - 2, 14);
      Fs.use(ctx.sb).mat(0, 2.0, 0, 0.2).white().sign(Fs.W / 2, s.y1 + 1.4, 0, w, w / e.aspect, 0, e, false);
      ctx.sb.reset();
      // (the steel back of the sign, on legs braced to the roof)
      const hs = w / e.aspect;
      Fs.use(ctx.mb).mat(L.METAL).hex('#3a3c40').box(Fs.W / 2 - w / 2 - 0.06, s.y1 + 1.34, -0.16, Fs.W / 2 + w / 2 + 0.06, s.y1 + 1.46 + hs, -0.02, { bottom: true });
      const nl = Math.max(2, Math.round(w / 2.2));
      for (let i = 0; i < nl; i++) { const x = Fs.W / 2 - w / 2 + 0.3 + ((w - 0.6) * i) / (nl - 1); ctx.mb.box(x - 0.05, s.y1, -0.28, x + 0.05, s.y1 + 1.4 + hs * 0.9, -0.16).beam(x, s.y1, -1.1 - hs * 0.4, x, s.y1 + 1.4 + hs * 0.7, -0.24, 0.06, 0.06); }
      ctx.mb.reset();
    }
    nameBoards(ctx, b, rng, { fitSpan, awning });
    // entrance canopy + planters
    // (as deep as the street front allows; none over the windows of shops)
    const cd = letOut(b) ? 0 : fitDepth(b, F, F.W * 0.35, F.W * 0.65, 4.3, 4.55, 2.5, 1.0);
    if (cd) {
      F.use(ctx.mb).mat(L.METAL).hex('#4a5058').box(F.W * 0.35, 4.3, 0, F.W * 0.65, 4.55, cd);
      ctx.mb.mat(L.WHITE, 2.2, 0, 0).hex('#fff8ec').box(F.W * 0.37, 4.28, 0.2, F.W * 0.63, 4.3, cd - 0.2, { top: false, bottom: true });
      claim(b, F.wbox(F.W * 0.35, 4.3, 0, F.W * 0.65, 4.55, cd));
    }
    ctx.mb.reset();
    F.light(ctx, F.W / 2, 4.2, 1.5, WARM, 2.6, 10, 0, { pool: 4, halo: 0 });
    const lot = b.lot;
    const Fl = Frame.forRect(lot, b.front);
    const off = Fl.D - F.D;
    void off;
    for (const x of [1.5, F.W - 1.5]) ctx.stand(() => tree(ctx, F.wx(x, 1.6), F.wz(x, 1.6), 'zelkova', 0.8));
  },
  tower(b, ctx, rng) {
    const pod = b.shells[0], top = b.shells[b.shells.length - 1];
    if (b.form) formRoofs(ctx, b, rng, 0.3, '#b8bcc0'); else { parapet(ctx, pod, 1.1, '#b8bcc0'); parapet(ctx, top, 1.5, '#9aa0a8'); }
    const c = b.crown;
    const cx = (c.x0 + c.x1) / 2, cz = (c.z0 + c.z1) / 2;
    const mb = ctx.mb;
    if (b.form) { /* (its crown is part of the shape: formdetail.js) */ } else if (b.helipad) {
      mb.reset().mat(L.CONCRETE).hex('#5a5e62').cyl(cx, top.y1, cz, Math.min(c.x1 - c.x0, c.z1 - c.z0) * 0.38, Math.min(c.x1 - c.x0, c.z1 - c.z0) * 0.38, 0.15, 16, 1);
      mb.mat(L.WHITE).hex('#e8e8e8').box(cx - 2.5, top.y1 + 0.16, cz - 0.4, cx + 2.5, top.y1 + 0.17, cz + 0.4);
      mb.box(cx - 2.5, top.y1 + 0.16, cz - 3, cx - 1.7, top.y1 + 0.17, cz + 3);
      mb.box(cx + 1.7, top.y1 + 0.16, cz - 3, cx + 2.5, top.y1 + 0.17, cz + 3);
    } else {
      mb.reset().mat(L.F_BLANK_DARK).hex('#9aa0a8').box(cx - 6, top.y1, cz - 5, cx + 6, top.y1 + 6, cz + 5, { tile: 4, topLayer: L.ROOF_CONCRETE });
      mb.mat(L.METAL).hex('#b0b4b8').cyl(cx, top.y1 + 6, cz, 0.3, 0.08, 18, 6, 1);
    }
    mb.reset();
    // podium plaza: planters, benches, trees
    const F = Frame.forRect(pod, b.front);
    ctx.stand(() => {
      for (let x = 2; x < F.W - 2; x += rng.range(6, 10)) tree(ctx, F.wx(x, 2), F.wz(x, 2), rng.chance(0.3) ? 'cherry' : 'zelkova', 0.9);
      ctx.stand(() => { for (const o of [-4, 4]) bench(mb, F.wx(F.W / 2 + o, 1.5), F.wz(F.W / 2 + o, 1.5), F.yaw); });
    });
    nameBoards(ctx, b, rng, { fitSpan, awning });
    const cd = letOut(b) ? 0 : fitDepth(b, F, F.W * 0.4, F.W * 0.6, 5.0, 5.3, 3, 1.2);
    if (cd) {
      F.use(mb).mat(L.METAL).hex('#4a5058').box(F.W * 0.4, 5.0, 0, F.W * 0.6, 5.3, cd);
      mb.mat(L.WHITE, 2.4, 0, 0).hex('#fff8ec').box(F.W * 0.42, 4.98, 0.2, F.W * 0.58, 5.0, cd - 0.2, { top: false, bottom: true });
      claim(b, F.wbox(F.W * 0.4, 5.0, 0, F.W * 0.6, 5.3, cd));
    }
    mb.reset();
    F.light(ctx, F.W / 2, 4.8, 1.5, WARM, 3, 12, 0, { pool: 5, halo: 0 });
    if (!b.form) rooftop(ctx, pod, rng, 0.3);
  },
  apartment(b, ctx, rng) { if (b.block) blockDetail(b, ctx, rng); else apartmentDetail(b, ctx, rng); },
  apaato(b, ctx, rng) { apaatoDetail(b, ctx, rng); },
  house(b, ctx, rng) { houseDetail(b, ctx, rng); },
  machiya(b, ctx, rng) {
    const s = b.shells[0];
    const F = Frame.forRect(b.fp, b.front);
    const mb = ctx.mb;
    // small eave between floors (hisashi)
    // (shortened where a neighbour stands further forward)
    const ev = fitSpan(b, F, -0.1, F.W + 0.1, 3.0, 3.5, 1.05, 0.65);
    if (ev) {
      const k = ev.d / 1.05, e0 = ev.x0, e1 = ev.x1;
      F.use(mb).mat(L.ROOF_TILE_GREY).hex('#ffffff');
      mb.quad2(e0, 3.5, 0, e1, 3.5, 0, e1, 3.5 - 0.4 * k, k, e0, 3.5 - 0.4 * k, k, 0, 0, (e1 - e0) / 2.5, 0.4);
      mb.mat(L.WOOD).hex('#3a2818').box(e0, 3.5 - 0.5 * k, 0.9 * k, e1, 3.5 - 0.38 * k, ev.d);
      mb.reset();
      claim(b, F.wbox(e0, 3.0, 0, e1, 3.5, ev.d));
    }
    // kanban above the eave
    const e = SIGNS.kanban[Math.floor(rng.next() * SIGNS.kanban.length)];
    const kw = Math.min(F.W - 0.6, 3.2);
    const kv = (b.venues || []).find((v) => v.name && v.kind !== 'core' && v.kind !== 'home');
    if (kv) board(ctx, F, kv, F.W / 2 - kw / 2, F.W / 2 + kw / 2, 3.66, 4.2, 0.09);
    else F.use(ctx.sb).mat(0, 0.9, 0, 0.3).white().sign(F.W / 2, 3.65, 0.08, kw, kw / e.aspect, 0, e, false);
    ctx.sb.reset();
    // lanterns
    const n = rng.int(1, 2);
    for (let i = 0; i < n; i++) {
      const x = n === 1 ? (rng.chance(0.5) ? 0.6 : F.W - 0.6) : i ? F.W - 0.6 : 0.6;
      ctx.onWall(F, () => chochin(ctx, F.wx(x, 0.6), 2.05, F.wz(x, 0.6), rng.range(0, 0.3), rng.range(0.9, 1.3), 'lantern', 0, [F.wx(x, 0) - F.wx(x, 0.6), F.wz(x, 0) - F.wz(x, 0.6)]));
    }
    ctx.stand(() => {
      if (rng.chance(0.4)) plantPot(mb, F.wx(F.W * 0.3, 0.5), F.wz(F.W * 0.3, 0.5), 1.1, rng);
      if (rng.chance(0.3)) bench(mb, F.wx(F.W / 2, 0.6), F.wz(F.W / 2, 0.6), F.yaw);
      if (rng.chance(0.35)) nobori(ctx, F.wx(F.W - 0.3, 1.1), F.wz(F.W - 0.3, 1.1), F.yaw);
    });
    F.light(ctx, F.W / 2, 2.2, 0.8, WARM, 1.6, 7, 0.1, { pool: 2.6, halo: 0, poolI: 0.5 });
  },
  izakaya(b, ctx, rng) {
    const s = b.shells[0];
    const F = Frame.forRect(b.fp, b.front);
    if (b.form) formRoofs(ctx, b, rng, 0.5); else { if (s.y1 > 7) parapet(ctx, s, 0.8); rooftop(ctx, s, rng, 0.5); }
    lanternRow(ctx, F, 0.3, F.W - 0.3, 2.55, rng, rng.range(0, 0.3));
    const e = SIGNS.hsign[Math.floor(rng.next() * SIGNS.hsign.length)];
    const sw = Math.min(F.W - 0.4, 4, 1.25 * e.aspect);
    const iv = (b.venues || []).find((v) => v.front && v.name && v.kind !== 'core');
    if (iv) board(ctx, F, iv, F.W / 2 - sw / 2, F.W / 2 + sw / 2, 3.5, 4.1, 0.1);
    else {
      F.use(ctx.sb).mat(0, 2.0, 0, 0.15).white().sign(F.W / 2, 3.45, 0.066, sw, sw / e.aspect, 0, e, false);
      F.use(ctx.mb).mat(L.METAL).hex('#2e3034').box(F.W / 2 - sw / 2 - 0.03, 3.42, 0, F.W / 2 + sw / 2 + 0.03, 3.48 + sw / e.aspect, 0.06, { bottom: true });
      ctx.mb.reset();
    }
    ctx.sb.reset();
    if (rng.chance(0.5)) {
      // standing lit sign
      const v = SIGNS.vsign[Math.floor(rng.next() * SIGNS.vsign.length)];
      const q = F.rect(F.W - 0.7, 0.84, F.W - 0.3, 0.96);
      if (openAir(ctx, q.x0, 0.1, q.z0, q.x1, 2, q.z1)) {
        footSign(ctx, F, F.W - 0.5, 0.9, 0.35, 1.4, v, 2.4, 0.1);
      }
    }
    if (rng.chance(0.4)) {
      // beer crates stacked
      F.use(ctx.mb).mat(L.PAINT).hex(rng.pick(['#d8262e', '#f2c21a', '#1d5fbf']));
      const nk = rng.int(1, 4);
      if (isClear(b, F.wbox(0.3, 0, 0.3, 0.75, nk * 0.32, 0.65))) ctx.standAt(F.wx(0.5, 0.48), F.wz(0.5, 0.48), 0.2, () => { for (let k = 0; k < nk; k++) ctx.mb.box(0.3, k * 0.3, 0.3, 0.75, k * 0.3 + 0.29, 0.65); F.box(ctx, 0.3, 0, 0.3, 0.75, nk * 0.3, 0.65); });
      ctx.mb.reset();
    }
    F.light(ctx, F.W / 2, 2.4, 0.8, lin('#ffb070'), 1.8, 7, 0.1, { pool: 2.8, halo: 0, poolI: 0.55 });
  },
  konbini(b, ctx, rng) { konbiniDetail(b, ctx, rng); },
  warehouse(b, ctx, rng) {
    const s = b.shells[0];
    const F = Frame.forRect(b.fp, b.front);
    const mb = ctx.mb;
    // sodium wall lamps
    for (let x = 4; x < F.W - 2; x += 12) {
      F.use(mb).mat(L.WHITE, 3, 0, 0.1).hex('#ffcf80').box(x - 0.3, 6.2, 0, x + 0.3, 6.5, 0.5);
      mb.reset();
      F.light(ctx, x, 6.0, 1.0, lin('#ffb060'), 2.4, 14, 0.1, { pool: 5, halo: 0.5 });
    }
    if (b.containers) {
      const lot = b.lot;
      const Fl = Frame.forRect(lot, b.front);
      const cols = ['#b83a2a', '#2a5a9a', '#3a8a4a', '#d8a020', '#7a3a7a', '#5a6a7a', '#c86a2a'];
      const depth = Fl.D - F.D;
      if (depth > 6) {
        for (let i = 0; i < Math.floor((Fl.W - 4) / 3); i++) {
          if (rng.chance(0.3)) continue;
          const stack = rng.int(1, 3);
          if (!isClear(b, Fl.wbox(2 + i * 3, 0, -8.1, 2 + i * 3 + 2.45, stack * 2.6, -2), { tol: 0.05 })) { for (let k = 0; k < stack; k++) rng.pick(cols); continue; }
          for (let k = 0; k < stack; k++) {
            Fl.use(mb).mat(L.CORRUGATED).hex(rng.pick(cols));
            const x0 = 2 + i * 3, z0 = -2;
            mb.box(x0, k * 2.6, z0 - 6.1, x0 + 2.45, k * 2.6 + 2.6, z0, { tile: 3 });
            Fl.box(ctx, x0, k * 2.6, z0 - 6.1, x0 + 2.45, k * 2.6 + 2.6, z0, 2);
          }
        }
      }
      mb.reset();
    }
  },
  factory(b, ctx, rng) {
    DETAIL.warehouse(b, ctx, rng);
    // pipe rack from the hall to the office wing, a forklift and pallets on the apron
    const F = Frame.forRect(b.fp, b.front), mb = ctx.mb;
    F.use(mb).mat(L.METAL).hex('#7a7e82');
    const y = 5.2;
    for (const x of [2, Math.min(F.W - 2, 10)]) { mb.box(x - 0.12, 0, 0.5, x + 0.12, y - 0.15, 0.75).box(x - 0.1, y - 0.15, 0.35, x + 0.1, y, 1.15, { bottom: true }); F.box(ctx, x - 0.12, 0, 0.5, x + 0.12, y, 0.75); }
    mb.hex('#a8a090').xcyl(1.5, Math.min(F.W - 1.5, 10.5), y + 0.15, 0.55, 0.18, 8);
    mb.hex('#6a8aa8').xcyl(1.5, Math.min(F.W - 1.5, 10.5), y + 0.115, 0.95, 0.14, 8);
    for (let i = 0; i < rng.int(2, 6); i++) {
      const x = rng.range(1, F.W - 2), z = rng.range(1.5, 4);
      mb.mat(L.WOOD).hex('#a88a5a').box(x, 0.14, z, x + 1.1, 0.3, z + 1.1);
      let top = 0.3;
      if (rng.chance(0.6)) { mb.mat(L.PAINT).hex(rng.pick(['#3a6a9a', '#c8c4bc', '#6a7a4a'])); top += rng.range(0.4, 1.2); mb.box(x + 0.1, 0.3, z + 0.1, x + 1.0, top, z + 1.0); }
      F.box(ctx, x, 0, z, x + 1.1, top, z + 1.1);
    }
    mb.reset();
  },
  tanks(b, ctx, rng) {
    const mb = ctx.mb;
    for (const k of b.tanks) {
      // pipes from each tank to the gate side and a floodlight on the top
      mb.reset().mat(L.PAINT).hex('#c8a040').pipe(k.x + k.r, 0.6, k.z, k.x + k.r + 3, 0.6, k.z, 0.22, 6);
      ctx.box(k.x + k.r, 0, k.z - 0.2, k.x + k.r + 3, 0.82, k.z + 0.2);
      mb.mat(L.METAL).hex('#6a6e72').box(k.x + k.r * 0.4 - 0.1, k.h, k.z - 0.1, k.x + k.r * 0.4 + 0.1, k.h + 1.1, k.z + 0.1);
      ctx.light(k.x + k.r * 0.4, k.h + 1.2, k.z, lin('#ffc070'), 1.4, 18, 0.15, { pool: 0, halo: 0.6 });
    }
    yardMasts(b, ctx, rng);
  },
  boxyard(b, ctx, rng) { yardMasts(b, ctx, rng); },
  // open lots: what stands on them stands on the pad's top (ctx.stand), a kerb over its base
  field(b, ctx, rng) { ctx.stand(() => fieldDetail(b, ctx, rng)); },
  parking(b, ctx, rng) { if (b.carLot) ctx.stand(() => carLotDetail(b, ctx, rng)); else if (b.towerPark) towerParkDetail(b, ctx, rng); else ctx.stand(() => parkingDetail(b, ctx, rng)); },
  garden(b, ctx, rng) { ctx.stand(() => gardenDetail(b, ctx, rng)); },
  shrine(b, ctx, rng) { ctx.stand(() => smallShrine(b, ctx, rng)); },
  skatepark(b, ctx, rng) { ctx.stand(() => skatepark(ctx, inset(b.fp, 0.25), rng, { gate: b.front })); },
  site(b, ctx, rng) { ctx.stand(() => siteDetail(b, ctx, rng)); },
};

function fieldDetail(b, ctx, rng) {
  {
    const r = b.lot, mb = ctx.mb;
    // stakes, nets and a scarecrow-free plain plot; low fence on the street side
    fence(ctx, inset(r, 0.25), '#7a7e72');
    for (let i = 0; i < rng.int(2, 5); i++) {
      const x = rng.range(r.x0 + 2, r.x1 - 2), z = rng.range(r.z0 + 2, r.z1 - 2);
      mb.reset().mat(L.WOOD).hex('#8a7050').box(x - 0.03, 0, z - 0.03, x + 0.03, 1.4, z + 0.03);
      const nw = rng.range(1, 2.5);
      mb.mat(L.NETTING).hex('#d8dcd0').box(x - 0.02, 0.3, z - 0.02, x + 0.02 + nw, 1.3, z + 0.02);
      // (a stake at the far end holds the net up)
      mb.mat(L.WOOD).hex('#8a7050').box(x + nw - 0.03, 0, z - 0.035, x + nw + 0.03, 1.4, z + 0.035);
      ctx.box(x - 0.04, 0, z - 0.04, x + nw + 0.04, 1.35, z + 0.04);
    }
    mb.reset();
  }
}
function gardenDetail(b, ctx, rng) {
  {
    const r = b.fp;
    const mb = ctx.mb;
    mb.reset().mat(L.GRASS, 0, 1).hex('#ffffff').flat(r.x0, r.z0, r.x1, r.z1, 0.012, 4);
    const n = Math.max(1, Math.floor(((r.x1 - r.x0) * (r.z1 - r.z0)) / 40));
    for (let i = 0; i < n; i++) {
      const x = rng.range(r.x0 + 1, r.x1 - 1), z = rng.range(r.z0 + 1, r.z1 - 1);
      if (rng.chance(0.5)) tree(ctx, x, z, rng.pick(['zelkova', 'cherry', 'maple', 'pine']), rng.range(0.6, 0.9));
      else tree(ctx, x, z, 'bush', rng.range(0.8, 1.4));
    }
    fence(ctx, r, '#6a6e72');
  }
}

function sideFront(b) {
  const t = b.lot.touch;
  for (const k of ['e', 'w', 'n', 's']) if (t[k] && k !== b.front && k !== opp[b.front]) return k;
  return b.front;
}

function fence(ctx, r, color) {
  const mb = ctx.mb;
  mb.reset().mat(L.METAL).hex(color);
  const h = 1.1;
  mb.box(r.x0, h - 0.06, r.z0, r.x1, h, r.z0 + 0.05).box(r.x0, h - 0.06, r.z1 - 0.05, r.x1, h, r.z1);
  mb.box(r.x0, h - 0.06, r.z0, r.x0 + 0.05, h, r.z1).box(r.x1 - 0.05, h - 0.06, r.z0, r.x1, h, r.z1);
  for (let x = r.x0; x <= r.x1; x += 2) { mb.box(x - 0.03, 0, r.z0, x + 0.03, h, r.z0 + 0.05); mb.box(x - 0.03, 0, r.z1 - 0.05, x + 0.03, h, r.z1); }
  for (let z = r.z0; z <= r.z1; z += 2) { mb.box(r.x0, 0, z - 0.03, r.x0 + 0.05, h, z + 0.03); mb.box(r.x1 - 0.05, 0, z - 0.03, r.x1, h, z + 0.03); }
  mb.mat(L.GRATING).hex('#8a8e92');
  mb.box(r.x0 + 0.05, 0.1, r.z0 + 0.015, r.x1 - 0.05, h - 0.06, r.z0 + 0.035, { top: false });
  mb.reset();
  // (the whole run: a garden or a field is fenced off)
  ctx.box(r.x0, 0, r.z0, r.x1, h, r.z0 + 0.05); ctx.box(r.x0, 0, r.z1 - 0.05, r.x1, h, r.z1);
  ctx.box(r.x0, 0, r.z0, r.x0 + 0.05, h, r.z1); ctx.box(r.x1 - 0.05, 0, r.z0, r.x1, h, r.z1);
}

// ------------------------------------------------ apartment (walkable corridors + switchback stairs)
function apartmentDetail(b, ctx, rng) {
  const F = Frame.forRect(b.fp, b.front);
  const W = F.W, D = F.D;
  const mb = ctx.mb;
  const fh = b.fh, floors = b.floors, H = floors * fh;
  const { corr, bal } = b.local;
  const stair = b.stairW;
  const cf = b.corrFront;
  const concrete = b.tint, CONC = b.painted ? L.PAINT : L.CONCRETE;
  // ---- corridor side
  const corrZ0 = cf ? -corr : -D, corrZ1 = cf ? 0 : -D + corr; // local z range of corridor zone
  const outerZ = cf ? 0 : -D; // outside edge where parapet sits
  const pz0 = cf ? -0.18 : -D, pz1 = cf ? 0 : -D + 0.18;
  for (let f = 1; f <= floors; f++) {
    const y = f * fh;
    const top = f === floors;
    // slab
    F.use(mb).mat(CONC).hex(concrete);
    const xEnd = top && stair ? W - stair : W;
    // (on the top floor of a front-corridor block the roof slab below is the same slab: drawing
    // both made their faces fight)
    if (!(top && cf)) mb.box(0, y - 0.22, corrZ0, W, y, corrZ1, { tile: 3 });
    F.box(ctx, 0, y - 0.22, corrZ0, W, y, corrZ1);
    // (on the top the roof's own parapet runs all the way round, below)
    if (!top) {
      // parapet wall along the outside edge (concrete, 1.1m)
      mb.mat(CONC).hex(concrete).box(0, y, pz0, W, y + 1.1, pz1, { tile: 3 });
      F.box(ctx, 0, y, pz0, W, y + 1.1, pz1);
      // end walls, from the parapet back to the body
      const ez0 = cf ? corrZ0 : pz1, ez1 = cf ? pz0 : corrZ1;
      mb.box(0, y, ez0, 0.18, y + 1.1, ez1);
      F.box(ctx, 0, y, ez0, 0.18, y + 1.1, ez1);
      if (!stair) { mb.box(W - 0.18, y, ez0, W, y + 1.1, ez1); F.box(ctx, W - 0.18, y, ez0, W, y + 1.1, ez1); }
    }
    // corridor ceiling lights (one per unit)
    if (!top) {
      for (let x = 3; x < xEnd - 1; x += 6) {
        F.use(mb).mat(L.WHITE, 2.2, 0, 0.05 + rng.next() * 0.1).hex('#fff6e0').box(x - 0.2, y + fh - 0.3, (corrZ0 + corrZ1) / 2 - 0.1, x + 0.2, y + fh - 0.22, (corrZ0 + corrZ1) / 2 + 0.1);
        F.light(ctx, x, y + fh - 0.4, (corrZ0 + corrZ1) / 2, lin('#fff0d0'), 0.9, 5, 0.08, { pool: 1.6, groundY: y + 0.02, halo: 0.3, haloI: 0.4 });
      }
    }
    void xEnd;
    // ground-floor corridor light
  }
  // ground floor lights along corridor side
  for (let x = 3; x < W - 1; x += 6) {
    F.use(mb).mat(L.WHITE, 2.2, 0, 0.1).hex('#fff6e0').box(x - 0.2, fh - 0.3, (corrZ0 + corrZ1) / 2 - 0.1, x + 0.2, fh - 0.22, (corrZ0 + corrZ1) / 2 + 0.1);
    F.light(ctx, x, fh - 0.6, (corrZ0 + corrZ1) / 2, lin('#fff0d0'), 1, 5, 0.1, { pool: 1.8, halo: 0.3, haloI: 0.4 });
  }
  // ---- switchback stairs at the right end (only for corridor-front buildings)
  if (stair && cf) {
    const x0 = W - stair, xm = W - stair / 2, x1 = W;
    const zA = -corr, zB = -corr - 2.4, zC = zB - 1.2; // flight from zA to zB, landing zB..zC
    for (let f = 0; f < floors; f++) {
      const y = f * fh, ym = y + fh / 2, y2 = y + fh;
      F.use(mb).mat(L.CONCRETE).hex('#bdb9b0');
      // flight 1 (left lane) going inward (-z), rising
      stairsMesh(mb, x0, xm - 0.06, zA, zB, y, ym);
      F.ramp(ctx, x0, zB, xm, zA, y, ym, '-z', 1);
      // mid landing
      mb.box(x0, ym - 0.2, zC, x1 - 0.15, ym, zB, { tile: 3 });   // (up to the outer wall)
      F.box(ctx, x0, ym - 0.2, zC, x1, ym, zB);
      // flight 2 (right lane) coming back outward (+z), rising
      stairsMesh(mb, xm + 0.06, x1 - 0.15, zB, zA, ym, y2);
      F.ramp(ctx, xm, zB, x1, zA, ym, y2, '+z', 1);
      // centre wall between flights
      mb.mat(CONC).hex(concrete).box(xm - 0.06, y, zB, xm + 0.06, y2, zA);
      F.box(ctx, xm - 0.06, Math.max(y, ym - 1.6), zB, xm + 0.06, y2, zA);
      // stair hall light
      F.use(mb).mat(L.WHITE, 2, 0, 0.05).hex('#fff8e8').box(x1 - 0.25, ym + 2, zC + 0.3, x1 - 0.1, ym + 2.15, zC + 0.6);
      F.light(ctx, x1 - 0.6, ym + 1.9, zC + 0.6, lin('#fff4e0'), 0.8, 4, 0.06, { pool: 1.3, groundY: ym + 0.02, halo: 0.25 });
    }
    // outer wall of the stair tower (with openings every half-floor)
    F.use(mb).mat(CONC).hex(concrete);
    mb.box(x1 - 0.15, 0, zC, x1, H, zA, { tile: 3 });   // (the roof's parapet stands on it)
    F.box(ctx, x1 - 0.15, 0, zC, x1, H + 1.1, zA);
    // roof: railing around the stairwell opening
    F.use(mb).mat(L.METAL).hex('#8a9096');
    railing(mb, ctx, F, x0, zC, x0, zA, H, 1.1);
    railing(mb, ctx, F, x0, zC, x1, zC, H, 1.1);
    railing(mb, ctx, F, x0, zA, xm, zA, H, 1.1);
  }
  // ---- roof
  const roofS = b.shells[0];
  const Rw = { x0: b.fp.x0, z0: b.fp.z0, x1: b.fp.x1, z1: b.fp.z1, y1: H };
  // roof slab over corridor zone (body shells already have a roof top)
  F.use(mb).mat(L.ROOF_CONCRETE).hex('#ffffff');
  if (cf) {
    mb.box(0, H - 0.22, -corr, stair ? W - stair : W, H, 0, { tile: 6 });
    F.box(ctx, 0, H - 0.22, -corr, stair ? W - stair : W, H, 0);
    if (stair) { mb.box(W - stair, H - 0.22, -corr, W, H, 0, { tile: 6 }); F.box(ctx, W - stair, H - 0.22, -corr, W, H, 0); }
  }
  void roofS;
  // perimeter parapet on roof
  F.use(mb).mat(CONC).hex(concrete);
  mb.box(0, H, -0.2, W, H + 1.1, 0).box(0, H, -D, W, H + 1.1, -D + 0.2);
  mb.box(0, H, -D + 0.2, 0.2, H + 1.1, -0.2).box(W - 0.2, H, -D + 0.2, W, H + 1.1, -0.2);
  F.box(ctx, 0, H, -0.2, W, H + 1.1, 0); F.box(ctx, 0, H, -D, W, H + 1.1, -D + 0.2);
  F.box(ctx, 0, H, -D, 0.2, H + 1.1, 0); F.box(ctx, W - 0.2, H, -D, W, H + 1.1, 0);
  // rooftop clutter
  rooftop(ctx, { x0: b.fp.x0 + 1, z0: b.fp.z0 + 1, x1: b.fp.x1 - 1, z1: b.fp.z1 - 1, y1: H }, rng, 0.5);
  void Rw;
  // ---- balconies on the other side
  const bz0 = cf ? -D : -bal, bz1 = cf ? -D + bal : 0; // local z range of balcony zone
  claim(b, F.wbox(0, 0, corrZ0, W, H + 1.1, corrZ1));
  claim(b, F.wbox(0, fh - 0.25, bz0, W, H, bz1));
  if (stair && cf) claim(b, F.wbox(W - stair, 0, -corr - 3.6, W, H + 1.1, -corr));
  const units = Math.max(1, Math.round((stair && cf ? W - stair : W) / 5.5));
  const uw = (stair && cf ? W - stair : W) / units;
  const outer = cf ? -D : 0;
  for (let f = 1; f < floors; f++) {
    const y = f * fh;
    F.use(mb).mat(CONC).hex(concrete);
    mb.box(0, y - 0.2, bz0, W, y, bz1, { tile: 3 });
    F.box(ctx, 0, y - 0.2, bz0, W, y, bz1);
    // front parapet: alternating solid / glass panels
    const solid = rng.chance(0.6);
    const zz0 = cf ? -D : -0.12, zz1 = cf ? -D + 0.12 : 0;
    if (solid) mb.mat(CONC).hex(concrete).box(0, y, zz0, W, y + 1.05, zz1, { tile: 3 });
    else {
      mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#8aa0b0').box(0, y + 0.1, zz0, W, y + 1.0, zz1);
      mb.mat(L.METAL).hex('#d8dcdf').box(0, y + 1.0, zz0 - 0.02, W, y + 1.08, zz1 + 0.02);
    }
    F.box(ctx, 0, y, zz0, W, y + 1.05, zz1);
    for (let u = 0; u <= units; u++) {
      const x = u * uw;
      // (partitions stand behind the parapet and end with the slab)
      const pi = solid ? 0 : 0.02;
      mb.mat(L.CONCRETE).hex('#d8d4cc').box(Math.max(0, x - 0.05), y, cf ? zz1 + pi : bz0, Math.min(W, x + 0.05), y + fh - 0.2, cf ? bz1 : zz0 - pi);
    }
    // per-unit stuff: AC unit, laundry, plants
    for (let u = 0; u < units; u++) {
      const ux = u * uw;
      if (rng.chance(0.7)) acUnit(mb, F.wx(ux + 0.6, cf ? -D + 0.85 : -0.4), y, F.wz(ux + 0.6, cf ? -D + 0.85 : -0.4), F.yaw + (cf ? PI : 0));
      if (rng.chance(0.45)) laundry(mb, F, ux + 1.4, ux + uw - 0.6, y + 1.9, cf ? -D + 0.6 : -0.55, rng, y);
      if (rng.chance(0.3)) plantPot(mb, F.wx(ux + uw - 0.6, cf ? -D + 0.5 : -0.45), F.wz(ux + uw - 0.6, cf ? -D + 0.5 : -0.45), 0.8, rng, y);
    }
    void outer;
  }
  mb.reset();
  // entrance light + mailboxes + bicycles at ground
  const nb = rng.int(2, 6);
  const zBike = cf ? 0.9 : 0.9;
  // (a bicycle stands across the front: its wheels reach from 0.77 behind to 0.88 ahead of its spot)
  for (let i = 0; i < nb; i++) {
    const x = 1 + i * 0.7, yw = rng.range(-0.1, 0.1), col = rng.pick(['#c0c4c8', '#2a2a2a', '#c83030', '#3050a0', '#e8e8e0']);
    if (isClear(b, F.wbox(x - 0.3, 0, zBike - 0.8, x + 0.3, 1.1, zBike + 0.9))) ctx.stand(() => bicycle(mb, F.wx(x, zBike), F.wz(x, zBike), F.yaw + PI / 2 + yw, col));
  }
  { const srng = new RNG(b.seed ^ 0x5c0); const ns = srng.int(0, 2); ctx.stand(() => { for (let i = 0; i < ns; i++) scooter(ctx, F.wx(1.3 + (nb + i) * 0.85, zBike), F.wz(1.3 + (nb + i) * 0.85, zBike), F.yaw + PI / 2 + srng.range(-0.15, 0.15), srng); }); }
  if (rng.chance(0.4) && isClear(b, F.wbox(W - 1.35, 0, 0.03, W - 0.25, 1.95, 0.88))) ctx.stand(() => vending(ctx, F.wx(W - 0.8, 0.85), F.wz(W - 0.8, 0.85), F.yaw, 1));
}

// ------------------------------------------------ apartment blocks round a lift hall (forms.js)
function blockDetail(b, ctx, rng) {
  formRoofs(ctx, b, rng, 0.5);
  const mb = ctx.mb, F = Frame.forRect(b.shells[0], b.front), W = F.W, v = b.core && b.core.v, d = v && v.doors[0], dc = d ? F.local(v.F.wx((d.x0 + d.x1) / 2, 0), v.F.wz((d.x0 + d.x1) / 2, 0))[0] : W / 2;
  const out = Frame.forRect(b.fp, b.front).local(F.ox, F.oz)[1], reach = -out;   // (how far the balconies stand out over the front)
  // a slab over the entrance with a lamp under it
  if (reach < 0.9) { const c = fitDepth(b, F, dc - 1.3, dc + 1.3, 2.75, 2.95, 1.3, 0.5); if (c) { F.use(mb).mat(L.CONCRETE).hex('#cfcbc2').box(dc - 1.3, 2.78, 0, dc + 1.3, 2.92, c, { bottom: true }); claim(b, F.wbox(dc - 1.3, 2.75, 0, dc + 1.3, 2.95, c)); } }
  F.use(mb).mat(L.WHITE, 2.2, 0, 0.08).hex('#fff2d6').box(dc + 1.0, 2.3, 0, dc + 1.12, 2.5, 0.09); mb.reset();
  F.light(ctx, dc, 2.6, 0.7, lin('#fff0d0'), 1.4, 7, 0.06, { pool: 2.6, halo: 0.3, haloI: 0.4 });
  // low planting along the front beside it, bicycles, a drinks machine
  const n = Math.floor((W - 1) / 1.1), prng = new RNG(b.seed ^ 0x91a), sp = prng.pick([['bush', 'box'], ['azalea', 'azPink'], ['holly', 'laurel']]);
  if (reach > 0.9) for (let i = 0; i < n; i++) { const x = 0.7 + i * 1.1; if (Math.abs(x - dc) < 2 || !isClear(b, F.wbox(x - 0.5, 0, 0.1, x + 0.5, 0.9, 0.62))) continue; F.use(mb).mat(L.CONCRETE).hex('#b4afa5').box(x - 0.55, 0, 0.12, x + 0.55, 0.32, 0.62); mb.reset(); put(ctx, sp[0], F.wx(x, 0.37), 0.28, F.wz(x, 0.37), 0.42, prng.range(0.5, 0.75), sp[1], prng); F.box(ctx, x - 0.55, 0, 0.12, x + 0.55, 0.7, 0.62); claim(b, F.wbox(x - 0.55, 0, 0.1, x + 0.55, 0.9, 0.64)); }
  const nb = rng.int(2, 6), zB = reach > 0.9 ? reach + 0.9 : 0.9;
  for (let i = 0; i < nb; i++) { const x = (dc > W / 2 ? 0.8 : W - 0.8 - nb * 0.7) + i * 0.7, yw = rng.range(-0.1, 0.1), col = rng.pick(['#c0c4c8', '#2a2a2a', '#c83030', '#3050a0', '#e8e8e0']); if (isClear(b, F.wbox(x - 0.3, 0, zB - 0.8, x + 0.3, 1.1, zB + 0.9))) ctx.stand(() => bicycle(mb, F.wx(x, zB), F.wz(x, zB), F.yaw + PI / 2 + yw, col)); }
  const vx = dc > W / 2 ? W - 0.8 : 0.8; if (Math.abs(vx - dc) > 2 && rng.chance(0.35) && isClear(b, F.wbox(vx - 0.55, 0, 0.03, vx + 0.55, 1.95, 0.88))) ctx.stand(() => vending(ctx, F.wx(vx, 0.85), F.wz(vx, 0.85), F.yaw, 1));
}

// stair treads as a sequence of boxes from z0 to z1 rising y0->y1 (local frame already applied)
// Outdoor steel switchback stair in the notch planned by addShellsWithStair
function fireStair(ctx, b) {
  const fs = b.fireStair;
  const F = Frame.forRect(b.fp, b.front);
  const mb = ctx.mb;
  const rng = new RNG(b.seed ^ 0xf1e6);
  const D = F.D, Ld = 1.1;
  const zF = -D + fs.sd, zB = -D;
  const inner = fs.side === 'r' ? [fs.xa, fs.xa + fs.sw / 2] : [fs.xa + fs.sw / 2, fs.xb];
  // (the outer lane leaves room for the corner columns)
  const outer = fs.side === 'r' ? [fs.xa + fs.sw / 2, fs.xb - 0.13] : [fs.xa + 0.13, fs.xa + fs.sw / 2];
  const xo = fs.side === 'r' ? fs.xb - 0.04 : fs.xa + 0.04; // street-side railing line
  const xm = fs.xa + fs.sw / 2;
  const level = (k) => (k === 0 ? 0 : fs.gh + (k - 1) * fs.fh);
  const top = fs.floors - 1;
  for (let k = 0; k < top; k++) {
    const y = level(k), y2 = level(k + 1), ym = (y + y2) / 2;
    F.use(mb).mat(L.METAL).hex(fs.col);
    // flight 1 (inner lane) toward the back, landing, flight 2 (outer lane) back to the front
    stairsMesh(mb, inner[0], inner[1], zF - Ld, zB + Ld, y, ym);
    F.ramp(ctx, inner[0], zB + Ld, inner[1], zF - Ld, y, ym, '-z', 1);
    mb.mat(L.GRATING).hex(fs.col).box(fs.xa, ym - 0.12, zB, fs.xb, ym, zB + Ld, { tile: 1, bottom: true });
    F.box(ctx, fs.xa, ym - 0.12, zB, fs.xb, ym, zB + Ld);
    F.use(mb).mat(L.METAL).hex(fs.col);
    stairsMesh(mb, outer[0], outer[1], zB + Ld, zF - Ld, ym, y2);
    F.ramp(ctx, outer[0], zB + Ld, outer[1], zF - Ld, ym, y2, '+z', 1);
    mb.mat(L.GRATING).hex(fs.col).box(fs.xa, y2 - 0.12, zF - Ld, fs.xb, y2, zF, { tile: 1, bottom: true });
    F.box(ctx, fs.xa, y2 - 0.12, zF - Ld, fs.xb, y2, zF);
    // sloped stringers and handrails between the lanes (collider keeps the lanes apart)
    F.use(mb).mat(L.METAL).hex(fs.col);
    mb.beam(xm, y - 0.12, zF - Ld, xm, ym - 0.12, zB + Ld, 0.06, 0.28);
    mb.beam(xm, ym - 0.12, zB + Ld, xm, y2 - 0.12, zF - Ld, 0.05, 0.27);
    mb.pipe(xm, y + 0.95, zF - Ld, xm, ym + 0.95, zB + Ld, 0.022, 4);
    mb.pipe(xm, ym + 0.95, zB + Ld, xm, y2 + 0.95, zF - Ld, 0.022, 4);
    mb.pipe(xm, y, zF - Ld, xm, y + 0.95, zF - Ld, 0.02, 4).pipe(xm, ym, zB + Ld, xm, ym + 0.95, zB + Ld, 0.02, 4);
    F.box(ctx, xm - 0.05, Math.max(y + 0.3, ym - 1.6), zB + Ld, xm + 0.05, y2 + 1.0, zF - Ld);
    // railings: sloped along the outer flight, level along the landings
    const rh = 1.0;
    mb.pipe(xo, ym + rh, zB + Ld, xo, y2 + rh, zF - Ld, 0.025, 5);
    mb.pipe(xo, ym + rh * 0.5, zB + Ld, xo, y2 + rh * 0.5, zF - Ld, 0.018, 4);
    mb.pipe(fs.xa, ym + rh, zB + 0.03, fs.xb, ym + rh, zB + 0.03, 0.025, 5);
    mb.pipe(xo, ym + rh, zB, xo, ym + rh, zB + Ld, 0.025, 5);
    mb.pipe(xo, y2 + rh, zF - Ld, xo, y2 + rh, zF, 0.025, 5);
    for (const [pz, py] of [[zB + 0.03, ym], [zB + Ld, ym], [zF - Ld, y2], [zF - 0.05, y2]]) mb.pipe(xo, py, pz, xo, py + rh, pz, 0.022, 4);
    // door into the building at the landing, with a bulkhead lamp
    const dx0 = fs.side === 'r' ? fs.xa + 0.2 : fs.xb - 1.1;
    mb.mat(L.DOOR_STEEL).hex('#c8ccd0').box(dx0, y2, zF - 0.04, dx0 + 0.9, y2 + 2.05, zF, { sides: 1, top: false });
    mb.mat(L.WHITE, 2.2, 0, 0.05 + rng.next() * 0.15).hex('#fff4e0').box(dx0 + 0.35, y2 + 2.25, zF - 0.12, dx0 + 0.55, y2 + 2.4, zF);
    mb.reset();
    F.light(ctx, dx0 + 0.45, y2 + 2.2, zF - 0.4, lin('#fff0d8'), 0.7, 4, 0.05, { pool: 1.2, groundY: y2 + 0.02, halo: 0.25 });
    // emergency exit sign (green, always on)
    F.use(mb).mat(L.WHITE, 2, F_ALWAYS).hex('#30c060').box(dx0 + 0.95, y2 + 1.9, zF - 0.06, dx0 + 1.25, y2 + 2.05, zF);
    mb.reset();
  }
  // steel columns at the outer corners
  F.use(mb).mat(L.METAL).hex(fs.col);
  for (const pz of [zB + 0.06, zF - Ld]) { mb.box(xo - 0.06, 0, pz - 0.06, xo + 0.06, level(top) + 1.0, pz + 0.06); F.box(ctx, xo - 0.06, 0, pz - 0.06, xo + 0.06, level(top) + 1.0, pz + 0.06, 1); }
  mb.reset();
  // railing collider on the street side above head height of the ground passage
  const cx = fs.side === 'r' ? fs.xb - 0.05 : fs.xa;
  F.box(ctx, cx, level(1) * 0.5, zB, cx + 0.05, level(top) + 1.1, zF);
  F.box(ctx, fs.xa, level(1) * 0.5, zB - 0.02, fs.xb, level(top) + 1.1, zB + 0.05);
}

function stairsMesh(mb, x0, x1, z0, z1, y0, y1) {
  const n = Math.max(3, Math.round(Math.abs(y1 - y0) / 0.18));
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n;
    const za = z0 + (z1 - z0) * t0, zb = z0 + (z1 - z0) * t1;
    const y = y0 + (y1 - y0) * t1;
    mb.box(x0, y - 0.2, Math.min(za, zb), x1, y, Math.max(za, zb), { tile: 2 });
  }
}

function railing(mb, ctx, F, x0, z0, x1, z1, y, h) {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(1, Math.round(len / 1.2));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
    mb.box(x - 0.03, y, z - 0.03, x + 0.03, y + h, z + 0.03);
  }
  mb.beam(x0, y + h, z0, x1, y + h, z1, 0.06, 0.06);
  mb.beam(x0, y + h * 0.5, z0, x1, y + h * 0.5, z1, 0.04, 0.04);
  F.box(ctx, Math.min(x0, x1) - 0.05, y, Math.min(z0, z1) - 0.05, Math.max(x0, x1) + 0.05, y + h, Math.max(z0, z1) + 0.05);
}

// (floor: the two posts of the line stand on it)
function laundry(mb, F, x0, x1, y, z, rng, floor) {
  F.use(mb).mat(L.METAL).hex('#b0b4b6');
  for (const x of [x0, x1]) mb.box(x - 0.014, floor, z - 0.014, x + 0.014, y + 0.015, z + 0.014);
  F.use(mb).mat(L.METAL).hex('#c8ccce').beam(x0, y, z, x1, y, z, 0.03, 0.03);
  const cols = ['#ffffff', '#e8e0d0', '#7a9ac8', '#d86a6a', '#f0d070', '#5a5a5a', '#9ac89a', '#f4b8c8'];
  let k = 0;
  for (let x = x0 + 0.2; x < x1 - 0.2; x += rng.range(0.35, 0.7)) {
    const w = rng.range(0.25, 0.5), h = rng.range(0.4, 0.8), zz = k++ % 2 ? z + 0.025 : z;   // (neighbours overlap: one hangs before the other)
    mb.mat(L.WHITE, 0, F_SWAY).hex(rng.pick(cols)).box(x, y - h, zz - 0.01, x + w, y - 0.02 - (k % 2) * 0.006, zz + 0.01);
  }
}

// ------------------------------------------------ apaato (2 floors, front corridor + straight stair)
function apaatoDetail(b, ctx, rng) {
  const F = Frame.forRect(b.fp, b.front);
  const W = F.W, mb = ctx.mb, fh = b.fh;
  const corr = 1.3;
  const steel0 = rng.pick(['#7a5a40', '#5a6a7a', '#8a8f94', '#6a4a3a', '#4a5a4a']), steel = b.look ? b.look.steel : steel0;
  // corridor slab at fh across width
  F.use(mb).mat(L.METAL).hex(steel);
  mb.box(0, fh - 0.18, -corr, W, fh, 0, { tile: 2 });
  F.box(ctx, 0, fh - 0.18, -corr, W, fh, 0, 1);
  // posts
  for (let x = 0.1; x <= W; x += Math.max(2.5, W / 4)) { mb.box(x - 0.06, 0, -0.12, x + 0.06, fh, 0); F.box(ctx, x - 0.06, 0, -0.12, x + 0.06, fh, 0, 1); }
  // railing along corridor front except the stair landing
  const landX = W - 1.1;
  mb.mat(L.METAL).hex(steel);
  for (let x = 0; x < landX; x += 0.15) mb.box(x, fh, -0.06, x + 0.03, fh + 1.0, -0.02);
  mb.box(0, fh + 0.95, -0.1, landX, fh + 1.05, 0);
  F.box(ctx, 0, fh, -0.12, landX, fh + 1.05, 0, 1);
  mb.box(0, fh, -corr, 0.08, fh + 1.05, 0);
  F.box(ctx, 0, fh, -corr, 0.08, fh + 1.05, 0, 1);
  // straight stair running along the facade in front, rising toward +x
  const sx0 = W - 1.1 - 4.6, sx1 = W - 1.1;
  const sz0 = 0.05, sz1 = 1.05;
  const n = 15;
  for (let i = 0; i < n; i++) {
    const xa = sx0 + ((sx1 - sx0) * i) / n, xb = sx0 + ((sx1 - sx0) * (i + 1)) / n;
    const y = (fh * (i + 1)) / n;
    mb.box(xa, y - 0.06, sz0, xb, y, sz1, { tile: 2 });
  }
  F.ramp(ctx, sx0, sz0, sx1, sz1, 0, fh, '+x', 1);
  // stringers + handrail
  mb.beam(sx0, 0.05, sz1, sx1, fh, sz1, 0.06, 0.25);
  mb.beam(sx0, 0.95, sz1, sx1, fh + 0.95, sz1, 0.05, 0.05);
  F.box(ctx, sx0, 0, sz1 - 0.05, sx1, fh + 1.0, sz1 + 0.08, 1);
  // landing in front of the corridor end
  mb.box(W - 1.1, fh - 0.18, 0, W, fh, sz1, { tile: 2 });
  F.box(ctx, W - 1.1, fh - 0.18, 0, W, fh, sz1, 1);
  mb.box(W - 0.06, fh, -corr, W, fh + 1.05, sz1);
  F.box(ctx, W - 0.06, fh, -corr, W, fh + 1.05, sz1, 1);
  mb.box(W - 1.1, fh, sz1 - 0.05, W, fh + 1.05, sz1);
  F.box(ctx, W - 1.1, fh, sz1 - 0.05, W, fh + 1.05, sz1, 1);
  // roof eave over corridor
  mb.mat(L.ROOF_METAL).hex(b.shells[0].roofT || '#ffffff').box(-0.3, fh * 2, -corr - 0.2, W + 0.3, fh * 2 + 0.12, 0.4, { tile: 3 });
  // corridor lights
  for (let x = 1.5; x < W - 1; x += 3.5) {
    F.use(mb).mat(L.WHITE, 2, 0, 0.05 + rng.next() * 0.15).hex('#fff2d0').box(x - 0.12, fh * 2 - 0.14, -0.8, x + 0.12, fh * 2, -0.6);
    F.light(ctx, x, fh * 2 - 0.4, -0.7, lin('#ffe8c0'), 0.8, 5, 0.1, { pool: 1.5, groundY: fh + 0.02, halo: 0.3 });
    F.use(mb).mat(L.WHITE, 2, 0, 0.05 + rng.next() * 0.15).hex('#fff2d0').box(x - 0.12, fh - 0.32, -0.8, x + 0.12, fh - 0.18, -0.6);
    F.light(ctx, x, fh - 0.5, -0.7, lin('#ffe8c0'), 0.8, 5, 0.1, { pool: 1.5, halo: 0.3 });
  }
  // mailboxes, bikes
  mb.reset();
  F.use(mb).mat(L.METAL).hex('#b8b8b0').box(0.3, 0.8, -0.3, 1.5, 1.4, 0, { bottom: true });
  ctx.stand(() => { F.use(mb).mat(L.METAL).hex('#6a6c68'); for (const x of [0.36, 1.38]) mb.box(x, 0, -0.18, x + 0.06, 0.82, -0.12); });
  mb.reset();
  F.box(ctx, 0.3, 0, -0.3, 1.5, 1.4, 0);
  for (let i = 0; i < rng.int(1, 3); i++) {
    const col = rng.pick(['#c0c4c8', '#2a2a2a', '#c83030', '#e8e8e0']);
    const x = 2 + i * 0.7;
    if (x + 0.4 < sx0 && isClear(b, F.wbox(x - 0.3, 0, 0.03, x + 0.3, 1.1, 1.7))) ctx.stand(() => bicycle(mb, F.wx(x, 0.8), F.wz(x, 0.8), F.yaw + PI / 2, col));
  }
  // AC units on the back wall (the upper ones on a bracket)
  for (let i = 0; i < 3; i++) {
    const x = 1 + i * 3, y = i % 2 ? fh : 0;
    if (b.form && wallAt(b, Frame.forRect(b.fp, opp[b.front]), W - x - 0.45, W - x + 0.45, y + 0.02, y + 0.65) !== 0) continue;
    if (x + 0.45 > W || !isClear(b, F.wbox(x - 0.45, y - 0.1, -F.D - 0.34, x + 0.45, y + 0.65, -F.D - 0.02))) continue;
    acUnit(mb, F.wx(x, -F.D - 0.3), y, F.wz(x, -F.D - 0.3), F.yaw + PI);
    if (y > 0) F.use(mb).mat(L.METAL).hex('#6a6e72').box(x - 0.36, y - 0.06, -F.D - 0.34, x - 0.3, y, -F.D).box(x + 0.3, y - 0.06, -F.D - 0.34, x + 0.36, y, -F.D);
    mb.reset();
    claim(b, F.wbox(x - 0.45, y - 0.1, -F.D - 0.34, x + 0.45, y + 0.65, -F.D));
  }
}

// ------------------------------------------------ detached house
function houseDetail(b, ctx, rng) {
  const s = b.shells[0];
  const F = Frame.forRect(b.fp, b.front);
  const mb = ctx.mb;
  // block wall around the lot with a gate gap at the front
  const wr = b.wallRect;
  const wallH = rng.range(0.9, 1.5);
  const gate = { a: rng.range(0.25, 0.55), w: 1.6 };
  // garden wall: bare blocks, a render in the colour of the house, brick or boards
  const look = b.look || {}, gw = look.wall ?? 0;
  const [gwL, gwC, gwT] = gw < 0.36 ? [L.BLOCKWALL, '#ffffff', 1.6] : gw < 0.68 ? [L.PAINT, look.trim || '#f4f0e6', 3] : gw < 0.8 ? [L.BRICK, '#ffffff', 2] : gw < 0.9 ? [L.WOOD, '#ffffff', 2] : [L.BLOCKWALL, '#ffe2c0', 1.6];
  const Fw = Frame.forRect(wr, b.front);
  let gx0 = Fw.W * gate.a, gx1 = gx0 + gate.w;
  // (none where the plot stands above the street)
  const carport = rng.chance(0.4) && !(b.lot.rise > 0.5 && b.lot.front === b.front);
  // car port: a kei car or small sedan nosed in behind an opening in the front wall, in a
  // side yard deep enough for it (clear of the house and its annexes)
  const crng = new RNG(b.seed ^ 0xca7);
  let car = null;
  if (carport) {
    const want = crng.chance(0.4) ? 'sedan' : 'kei';
    const pref = Fw.W * crng.range(0.25, 0.75);
    const xs = [];
    for (let x = 1.4; x <= Fw.W - 1.4; x += 0.2) xs.push(x);
    xs.sort((a, c) => Math.abs(a - pref) - Math.abs(c - pref));
    for (const kind of want === 'sedan' ? ['sedan', 'kei'] : ['kei']) {
      const hw = kind === 'kei' ? 0.78 : 1.0, hl = kind === 'kei' ? 1.75 : 2.3;
      const cz = -0.35 - hl;
      if (cz - hl < -Fw.D + 0.3) continue;
      const x = xs.find((x) => isClear(b, Fw.wbox(x - hw - 0.25, 0, cz - hl - 0.2, x + hw + 0.25, 1.9, cz + hl + 0.2)));
      if (x !== undefined) { car = { x, z: cz, kind, open: [Math.max(0.1, x - 1.3), Math.min(Fw.W - 0.1, x + 1.3)] }; break; }
    }
  }
  // a house with a venue: the gate opens in front of its door (and the car port gives way)
  if (b.venue && b.venue.F && b.venue.doors && b.venue.doors[0]) {
    const v = b.venue, d = v.doors[0], dc = (d.x0 + d.x1) / 2;
    const xw = Fw.local(v.F.wx(dc, 0), v.F.wz(dc, 0))[0];
    gx0 = Math.max(0.4, Math.min(Fw.W - 0.4 - gate.w, xw - gate.w / 2)); gx1 = gx0 + gate.w;
    if (car && gx1 > car.open[0] - 0.5 && gx0 < car.open[1] + 0.5) car = null;
  }
  // and where the plot stands above the street, at the head of its steps (slopes.js)
  if (b.lot.gateAt && b.lot.front === b.front) {
    const xw = Fw.local(b.lot.gateAt[0], b.lot.gateAt[1])[0];
    gx0 = Math.max(0.4, Math.min(Fw.W - 0.4 - gate.w, xw - gate.w / 2)); gx1 = gx0 + gate.w;
    if (car && gx1 > car.open[0] - 0.5 && gx0 < car.open[1] + 0.5) car = null;
  }
  // the gate stays out of the car port opening (or becomes part of it)
  let merged = false;
  if (car) {
    const [o0, o1] = car.open;
    if (gx1 > o0 - 0.5 && gx0 < o1 + 0.5) {
      if (o0 - 0.9 - gate.w >= 0.4) { gx1 = o0 - 0.9; gx0 = gx1 - gate.w; }
      else if (o1 + 0.9 + gate.w <= Fw.W - 0.4) { gx0 = o1 + 0.9; gx1 = gx0 + gate.w; }
      else { gx0 = o0; gx1 = o1; merged = true; }
    }
  }
  const gaps = [[gx0, gx1]];
  if (car && !merged) gaps.push(car.open);
  gaps.sort((a, c) => a[0] - c[0]);
  const segs = [];
  let fx = 0;
  // (the wall runs into the gate posts, and the front and back runs carry the corners)
  fx = -0.08;
  for (const [a, c] of gaps) { segs.push([fx, 0, a === gx0 ? a - 0.1 : a, 0]); fx = c === gx1 ? c + 0.1 : c; }
  segs.push([fx, 0, Fw.W + 0.08, 0], [0, -0.08, 0, -Fw.D + 0.08], [Fw.W, -0.08, Fw.W, -Fw.D + 0.08], [-0.08, -Fw.D, Fw.W + 0.08, -Fw.D]);
  for (const [ax, az, bx, bz] of segs) {
    if (Math.abs(bx - ax) + Math.abs(bz - az) < 0.2) continue;
    const x0 = Math.min(ax, bx) - (ax === bx ? 0.08 : 0), x1 = Math.max(ax, bx) + (ax === bx ? 0.08 : 0);
    const z0 = Math.min(az, bz) - (az === bz ? 0.08 : 0), z1 = Math.max(az, bz) + (az === bz ? 0.08 : 0);
    Fw.use(mb).mat(gwL).hex(gwC).box(x0, 0, z0, x1, wallH, z1, { tile: gwT });
    // a coping on a rendered or brick wall
    if (gwL === L.PAINT || gwL === L.BRICK) mb.mat(L.CONCRETE).hex('#d8d2c6').box(x0 - 0.03, wallH, z0 - 0.03, x1 + 0.03, wallH + 0.05, z1 + 0.03);
    Fw.box(ctx, x0, 0, z0, x1, wallH, z1);
    claim(b, Fw.wbox(x0, 0, z0, x1, wallH, z1));
  }
  // gate posts + nameplate light
  Fw.use(mb).mat(L.CONCRETE).hex('#9a968e').box(gx0 - 0.3, 0, -0.15, gx0, wallH + 0.2, 0.15);
  mb.box(gx1, 0, -0.15, gx1 + 0.3, wallH + 0.2, 0.15);
  mb.mat(L.WHITE, 1.6, 0, 0.02 + rng.next() * 0.1).hex('#fff0d0').box(gx0 - 0.25, wallH + 0.2, -0.1, gx0 - 0.05, wallH + 0.4, 0.1);
  mb.reset();
  Fw.light(ctx, gx0 - 0.15, wallH + 0.3, 0.3, lin('#ffe0b0'), 0.7, 4, 0.05, { pool: 1.4, halo: 0.25 });
  claim(b, Fw.wbox(gx0 - 0.3, 0, -0.15, gx1 + 0.3, wallH + 0.45, 0.15));
  // front door with its canopy and lamp, between the ground-floor windows (where the house's
  // venue has its door)
  let dx = doorSpot(b, s, F, F.W * 0.3, 1.6);
  if (b.venue && b.venue.slot === 'house') { const v = b.venue, d = v.doors[0]; dx = F.local(v.F.wx(d.x0, 0), v.F.wz(d.x0, 0))[0] - 0.3; }
  F.use(mb).mat(L.PAINT).hex('#5a5048').box(dx, 2.3, 0, dx + 1.6, 2.4, 0.8);
  // (the door of a house with a venue is cut away with the wall while the venue is open)
  if (b.venue) mb.orFlags = F_PLUG;
  const oldDoor = rng.pick(['#6a4a32', '#3a3a3a', '#8a6a4a', '#5a3a2a']);
  mb.mat(look.door ? L.PAINT : L.WOOD).hex(look.door || oldDoor).box(dx + 0.3, 0, -0.02, dx + 1.3, 2.1, 0.02);
  mb.orFlags = 0;
  mb.mat(L.WHITE, 1.8, 0, 0.05 + rng.next() * 0.2).hex('#fff0d0').box(dx + 1.4, 1.8, 0, dx + 1.55, 2.0, 0.12);
  mb.reset();
  F.light(ctx, dx + 1.0, 2.0, 0.6, lin('#ffd8a0'), 0.8, 4.5, 0.1, { pool: 1.6, halo: 0.3 });
  claim(b, F.wbox(dx - 0.05, 0, 0, dx + 1.65, 2.45, 0.8));
  // 2nd floor balcony with laundry (only where it stays clear of the wall and the eaves)
  if (rng.chance(0.6)) {
    const bx0 = rng.range(0, F.W * 0.3), bx1 = Math.min(F.W, bx0 + rng.range(2.5, 4.5));
    const lrng = rng.chance(0.6);
    if (isClear(b, F.wbox(bx0, 2.8, 0.02, bx1, 3.9, 0.9), { skip: s })) {
      F.use(mb).mat(L.METAL).hex(look.frame || '#b8bcc0').box(bx0, 2.8, 0, bx1, 2.9, 0.9);
      for (let x = bx0; x <= bx1; x += 0.12) mb.box(x, 2.9, 0.85, x + 0.02, 3.8, 0.88);
      mb.box(bx0, 3.75, 0.82, bx1, 3.82, 0.9);
      mb.reset();
      claim(b, F.wbox(bx0, 2.75, 0, bx1, 5.0, 0.9));
      if (lrng) laundry(mb, F, bx0 + 0.2, bx1 - 0.2, 4.5, 0.55, rng, 2.9);
      mb.reset();
    }
  }
  // garden: tree, bushes, pots, AC, bicycle, car
  if (rng.chance(0.6)) {
    const kind = rng.pick(['pine', 'maple', 'zelkova', 'cherry']);
    if (isClear(b, Fw.wbox(0.3, 0, -Fw.D + 0.4, 1.5, 3, -Fw.D + 1.6))) tree(ctx, Fw.wx(0.9, -Fw.D + 1), Fw.wz(0.9, -Fw.D + 1), kind, 0.6);
  }
  for (let i = 0; i < rng.int(1, 4); i++) {
    const px = gx1 + 0.4 + i * 0.5, pz = -0.4;
    const prng = new RNG(b.seed ^ (0x907 + i));
    if (px < Fw.W - 0.3 && isClear(b, Fw.wbox(px - 0.3, 0, pz - 0.3, px + 0.3, 1.0, pz + 0.3))) { ctx.stand(() => plantPot(mb, Fw.wx(px, pz), Fw.wz(px, pz), prng.range(0.6, 1), rng)); claim(b, Fw.wbox(px - 0.3, 0, pz - 0.3, px + 0.3, 1.0, pz + 0.3)); }
  }
  // outdoor AC unit against the side wall
  if (isClear(b, F.wbox(F.W + 0.02, 0, -1.95, F.W + 0.34, 0.62, -1.05))) {
    acUnit(mb, F.wx(F.W + 0.3, -1.5), 0, F.wz(F.W + 0.3, -1.5), F.yaw + PI / 2);
    claim(b, F.wbox(F.W, 0, -1.95, F.W + 0.34, 0.62, -1.05));
  }
  if (rng.chance(0.35)) {
    const col = rng.pick(['#c0c4c8', '#2a2a2a', '#c83030', '#3a6ab0']);
    const bx = gx0 + 0.8, bz = -1.0;
    if (Math.abs(Fw.yaw - F.yaw) < 1e-3 && isClear(b, Fw.wbox(bx - 0.3, 0, bz - 0.8, bx + 0.3, 1.1, bz + 0.9))) bicycle(mb, Fw.wx(bx, bz), Fw.wz(bx, bz), F.yaw + PI / 2, col);
  }
  if (car) vehicle(ctx, Fw.wx(car.x, car.z), Fw.wz(car.x, car.z), F.yaw + PI, car.kind, crng);
}

// ------------------------------------------------ konbini
function konbiniDetail(b, ctx, rng) {
  const F = Frame.forRect(b.fp, b.front);
  const mb = ctx.mb;
  const k = b.konbini;
  const e = SIGN_BY_KEY['konbini_' + k.name];
  // sign band across the top of the front + sides
  F.use(ctx.sb).mat(0, 1.6, F_ALWAYS, 0).white();
  ctx.sb.sign(F.W / 2, 3.6, 0.06, F.W, 0.9, 0, e, false);
  ctx.sb.reset();
  F.use(mb).mat(L.PAINT).hex('#f4f4f4').box(-0.1, 4.5, -0.3, F.W + 0.1, 4.8, 0.3);
  mb.box(0.02, 3.6, -0.3, F.W - 0.02, 4.48, 0.055, { bottom: true, top: false });   // the light box behind the sign
  // canopy + downlights
  mb.box(0, 3.3, 0, F.W, 3.5, 1.4);
  mb.mat(L.WHITE, 2.6, F_ALWAYS).hex('#ffffff').box(0.3, 3.28, 0.3, F.W - 0.3, 3.3, 1.2, { top: false, bottom: true });
  mb.reset();
  F.light(ctx, F.W / 2, 3.0, 1.0, lin('#f4f8ff'), 4, 14, 0, { always: true, pool: Math.min(9, F.W * 0.6), halo: 0, poolI: 0.9, sx: 1.4, sz: 0.9, pz: 0 });
  // trash bins, bike rack, standing pole sign
  ctx.stand(() => trashBins(mb, F.wx(F.W - 1.6, 0.6), F.wz(F.W - 1.6, 0.6), F.yaw));
  // (where the street begins right before the shop: a few along the wall, not a row out on the road)
  const out = (z) => { const o = ctx.city.terrain.find(F.wx(2, z), F.wz(2, z)); return !!o && o.kindT !== 2; };
  const flush = out(2.95), nb = rng.int(2, 6);
  for (let i = 0; i < (flush ? Math.min(nb, 2) : nb); i++) ctx.stand(() => bicycle(mb, flush ? F.wx(1.0 + i * 1.7, 0.42) : F.wx(0.8 + i * 0.7, 2.2), flush ? F.wz(1.0 + i * 1.7, 0.42) : F.wz(0.8 + i * 0.7, 2.2), F.yaw + (flush ? 0 : PI / 2), rng.pick(['#c0c4c8', '#2a2a2a', '#c83030', '#3050a0', '#e8e8e0'])));
  const Fl = Frame.forRect(b.lot, b.front);
  const free = Fl.D - F.D - 0.3;
  if (free > 5) {
    // parking lines in front
    Fl.use(mb).mat(L.WHITE).hex('#e8e8e8');
    for (let x = 1; x < Fl.W - 1; x += 2.6) mb.box(x, 0.02, -free + 0.5, x + 0.12, 0.03, -0.5);
    mb.reset();
    // a couple of customers' cars and a scooter
    const crng = new RNG(b.seed ^ 0xc0b);
    for (let x = 1; x + 2.6 < Fl.W - 1; x += 2.6) {
      if (!crng.chance(0.35) || free < 5.2) continue;
      vehicle(ctx, Fl.wx(x + 1.36, -free / 2), Fl.wz(x + 1.36, -free / 2), Fl.yaw + PI + crng.range(-0.03, 0.03), crng.chance(0.5) ? 'kei' : randomCarKind(crng, b.dt), crng);
    }
    if (crng.chance(0.5)) ctx.stand(() => scooter(ctx, F.wx(F.W - 0.6, 1.4), F.wz(F.W - 0.6, 1.4), F.yaw + PI / 2 + crng.range(-0.2, 0.2), crng));
  }
  // tall pole sign
  let px = rng.chance(0.5) ? 0.4 : Fl.W - 0.4;
  // the sign board must stand clear of the buildings next door
  const signAt = (x) => isClear(b, Fl.wbox(x - 0.95, 0, -0.6, x + 0.95, 7.7, -0.2), { own: false });
  if (!signAt(px)) px = px < Fl.W / 2 ? Fl.W - 0.4 : 0.4;
  if (!signAt(px)) { konbiniBox(b, ctx); return; }
  Fl.use(mb).mat(L.METAL).hex('#d8d8d8').cyl(px, 0, -0.4, 0.12, 0.12, 6.5, 6, 1);
  Fl.box(ctx, px - 0.11, 0, -0.51, px + 0.11, 6.5, -0.29);
  mb.mat(L.PAINT).hex(k.stripes[0]).box(px - 0.9, 6.0, -0.55, px + 0.9, 7.6, -0.25);
  mb.reset();
  Fl.use(ctx.sb).mat(0, 1.8, F_ALWAYS, 0).white();
  ctx.sb.sign(px, 6.1, -0.24, 1.7, 1.4, 0, { u0: e.u0, v0: e.v0 + (e.v1 - e.v0) * 0.45, u1: e.u0 + (e.u1 - e.u0) * 0.34, v1: e.v1 }, false);
  ctx.sb.sign(px, 6.1, -0.56, 1.7, 1.4, PI, { u0: e.u0, v0: e.v0 + (e.v1 - e.v0) * 0.45, u1: e.u0 + (e.u1 - e.u0) * 0.34, v1: e.v1 }, false);
  ctx.sb.reset();
  konbiniBox(b, ctx);
}
// the shop's solid volume (hollowed out where it can be walked into)
function konbiniBox(b, ctx) {
  const box = { x0: b.fp.x0, y0: 0, z0: b.fp.z0, x1: b.fp.x1, y1: 4.8, z1: b.fp.z1 };
  for (const c of b.venue ? carve(box, b.holes) : [box]) ctx.box(c.x0, c.y0, c.z0, c.x1, c.y1, c.z1);
}

// ------------------------------------------------ automated tower car park
function towerParkDetail(b, ctx, rng) {
  const s = b.shells[0];
  if (!s) return;
  const F = Frame.forRect(b.fp, b.front);
  const W = F.W, D = F.D, H = s.y1;
  const mb = ctx.mb, sb = ctx.sb;
  // floor bands and corner posts give the stacked steel frame
  F.use(mb).mat(L.METAL).hex('#6a7076');
  for (let y = 3.2; y < H - 0.5; y += 2.4) {
    mb.box(-0.06, y, -0.06, W + 0.06, y + 0.14, 0.06).box(-0.06, y, -D - 0.06, W + 0.06, y + 0.14, -D + 0.06);
    mb.box(-0.06, y, -D, 0.06, y + 0.14, 0).box(W - 0.06, y, -D, W + 0.06, y + 0.14, 0);
  }
  for (const x of [0, W]) for (const z of [0, -D]) mb.box(x - 0.12, 0, z - 0.12, x + 0.12, H, z + 0.12);
  // apron with the turntable in front of the car door, a yellow warning lamp and a gate
  mb.mat(L.CONCRETE, 0, 1).hex('#9a968e').box(0.2, 0, 0, W - 0.2, CURB + 0.02, 1.5);
  const cx = W / 2;
  mb.mat(L.METAL, 0, 1).hex('#5a5e62').cyl(cx, CURB + 0.02, 0.75, 0.7, 0.7, 0.02, 14, 1);
  mb.mat(L.PAINT).hex('#f0c020').cyl(cx + 1.2, 3.25, 0.06, 0.1, 0.1, 0.18, 8, 1);
  mb.mat(L.WHITE, 2.2, F_ALWAYS, 0).hex('#ffb020').blob(cx + 1.2, 3.5, 0.06, 0.1, 0.1, 0.1, 6, 3, 0, 2);
  mb.mat(L.METAL).hex('#8a8e92').box(0.34, 0, 1.36, 0.46, 1.08, 1.49).box(W - 0.46, 0, 1.36, W - 0.34, 1.08, 1.49);
  F.box(ctx, 0.34, 0, 1.36, 0.46, 1.08, 1.49); F.box(ctx, W - 0.46, 0, 1.36, W - 0.34, 1.08, 1.49);
  mb.mat(L.PAINT).hex('#e8e8e0').box(0.4, 0.95, 1.4, W - 0.4, 1.0, 1.45, { bottom: true });
  mb.mat(L.PAINT).hex('#d82020');
  for (let x = 0.6; x < W - 0.5; x += 0.8) mb.box(x, 0.945, 1.395, x + 0.4, 1.005, 1.455);
  // tall lit "P" blade at the front corner with a vacancy panel underneath
  const pe = SIGNS.parking && SIGNS.parking[0], ve = SIGNS.coinparking && SIGNS.coinparking[0];
  const bx = rng.chance(0.5) ? 0.35 : W - 0.35;
  F.use(mb).mat(L.METAL).hex('#2a2e34').box(bx - 0.06, 4.4, 0, bx + 0.06, 10.6, 1.05, { bottom: true });
  if (pe) {
    sb.reset().mat(0, 1.6, F_ALWAYS, 0).white();
    for (let k = 0; k < 3; k++) {
      const y = 4.6 + k * 2.0;
      const [px, pz] = [F.wx(bx + 0.07, 0.58), F.wz(bx + 0.07, 0.58)];
      const [qx, qz] = [F.wx(bx - 0.07, 0.58), F.wz(bx - 0.07, 0.58)];
      sb.sign(px, y, pz, 0.9, 0.9, F.yaw + Math.PI / 2, pe, false);
      sb.sign(qx, y, qz, 0.9, 0.9, F.yaw - Math.PI / 2, pe, false);
    }
    if (ve) sb.sign(F.wx(cx, 0.02), 3.45, F.wz(cx, 0.02), 1.6, 0.8, F.yaw, ve, false);
    sb.reset();
  }
  F.light(ctx, cx, 3.0, 0.8, lin('#fff4e0'), 1.0, 5, 0.1, { pool: 2.2, halo: 0 });
  F.box(ctx, 0.4, 0, 1.38, W - 0.4, 1.0, 1.46);
  mb.reset();
}

// ------------------------------------------------ coin parking
function parkingDetail(b, ctx, rng) {
  const r = b.fp, mb = ctx.mb;
  const F = Frame.forRect(r, b.front);
  // some lots in busy districts are building sites instead
  if (F.W > 7 && F.D > 8 && b.dt !== 'residential' && new RNG(b.seed ^ 0x51e).chance(0.3)) return constructionSite(ctx, r, F, rng);
  mb.reset().mat(L.ASPHALT_LIGHT, 0, 1).hex('#ffffff').flat(r.x0, r.z0, r.x1, r.z1, 0.012, 8);
  mb.mat(L.WHITE).hex('#e8e8e8');
  const slots = Math.max(1, Math.floor((F.W - 1) / 2.6));
  for (let i = 0; i <= slots; i++) {
    const x = 0.5 + i * 2.6;
    F.use(mb).box(x - 0.06, 0.012, -F.D + 0.5, x + 0.06, 0.018, -F.D + 5.5, { sides: 0 });
  }
  // parked cars (simple)
  for (let i = 0; i < slots; i++) {
    if (rng.chance(0.4)) continue;
    const x = 0.5 + i * 2.6 + 1.3;
    parkedCar(ctx, F, x, -F.D + 3, rng);
    // lock plate
    F.use(mb).mat(L.METAL).hex('#606468').box(x - 0.4, 0.012, -F.D + 2.6, x + 0.4, 0.09, -F.D + 3.2);
  }
  mb.reset();
  // sign + pay machine
  const e = SIGNS.coinparking[0];
  F.use(mb).mat(L.METAL).hex('#cfd2d4').cyl(0.4, 0, -0.3, 0.06, 0.06, 3.2, 6, 1);
  mb.reset();
  F.box(ctx, 0.33, 0, -0.37, 0.47, 3.2, -0.23);
  F.use(ctx.sb).mat(0, 2.2, F_ALWAYS, 0).white().sign(0.4, 2.6, -0.24, 1.6, 0.8, 0, e, true);
  ctx.sb.reset();
  // pay machine: a grey steel cabinet on a plinth, yellow head under a small roof, screen, keys, slots
  { const a = F.W - 1.18, c = F.W - 0.66, m = (a + c) / 2; F.use(mb).mat(L.CONCRETE).hex('#c8c6c0').box(a - 0.08, 0, -0.62, c + 0.08, 0.1, -0.14);
    mb.mat(L.PAINT).hex('#c9ccca').rbox(a, 0.1, -0.56, c, 1.16, -0.2, 0.03, 1, 0.02); mb.hex('#d3ab26').rbox(a, 1.16, -0.56, c, 1.44, -0.19, 0.03, 1, 0.02); mb.mat(L.METAL).hex('#8c9092').box(a - 0.05, 1.46, -0.62, c + 0.05, 1.5, -0.06);
    mb.mat(L.WHITE, 0.55, F_ALWAYS).hex('#bcd4e6').box(m - 0.17, 0.95, -0.2, m + 0.06, 1.1, -0.192, { sides: 4, top: false }); mb.mat(L.WHITE).hex('#26292c').box(m - 0.2, 0.62, -0.2, m + 0.2, 0.9, -0.194, { sides: 4, top: false }); mb.hex('#e9e9e4').box(m + 0.1, 0.95, -0.2, m + 0.2, 1.1, -0.192, { sides: 4, top: false }).box(m - 0.17, 1.24, -0.19, m + 0.17, 1.36, -0.184, { sides: 4, top: false });
    mb.mat(L.METAL).hex('#d8dadb').box(m - 0.15, 0.8, -0.194, m - 0.02, 0.815, -0.188).box(m + 0.05, 0.68, -0.194, m + 0.16, 0.84, -0.186).box(m - 0.15, 0.66, -0.194, m - 0.02, 0.74, -0.184); mb.reset(); F.box(ctx, a, 0, -0.6, c, 1.5, -0.2); }
  mb.reset();
  F.light(ctx, F.W / 2, 4, -F.D / 2, lin('#e8f0ff'), 1.4, 12, 0.1, { pool: Math.min(F.W, F.D) * 0.45, halo: 0 });
}

export function parkedCar(ctx, F, x, z, rng, kind) {
  // nose-in or reversed in, slightly off-centre like real parking
  const yaw = F.yaw + (rng.chance(0.6) ? PI : 0) + rng.range(-0.04, 0.04);
  vehicle(ctx, F.wx(x + rng.range(-0.1, 0.1), z), F.wz(x, z), yaw, kind || randomCarKind(rng, ctx.curB ? ctx.curB.dt : ''), rng);
}

// ------------------------------------------------ small neighbourhood shrine
function smallShrine(b, ctx, rng) {
  const r = b.fp, mb = ctx.mb;
  const F = Frame.forRect(r, b.front);
  mb.reset().mat(L.GRAVEL, 0, 1).hex('#ffffff').flat(r.x0, r.z0, r.x1, r.z1, 0.012, 3);
  // stone path
  F.use(mb).mat(L.STONE_PATH).hex('#ffffff').box(F.W / 2 - 0.7, 0, -F.D + 2, F.W / 2 + 0.7, 0.08, -0.02);
  // torii
  torii(ctx, F.wx(F.W / 2, -1), F.wz(F.W / 2, -1), F.yaw, Math.min(3.2, F.W * 0.5), 3.4);
  // small hall
  const hw = Math.min(3.6, F.W - 1.5), hd = Math.min(3.2, F.D - 4);
  if (hd > 1.5) {
    F.use(mb).mat(L.WOOD).hex('#8a5a3a').box(F.W / 2 - hw / 2, 0.6, -F.D + 0.8, F.W / 2 + hw / 2, 2.4, -F.D + 0.8 + hd);
    mb.mat(L.STONE_PATH).hex('#c8c0b0').box(F.W / 2 - hw / 2 - 0.2, 0, -F.D + 0.6, F.W / 2 + hw / 2 + 0.2, 0.6, -F.D + 1.0 + hd);
    mb.mat(L.ROOF_TILE_GREEN).hex('#ffffff').gableRoof(F.W / 2 - hw / 2, -F.D + 0.8, F.W / 2 + hw / 2, -F.D + 0.8 + hd, 2.4, 1.3, true, 0.5, 2);
    mb.reset();
    F.box(ctx, F.W / 2 - hw / 2 - 0.2, 0, -F.D + 0.6, F.W / 2 + hw / 2 + 0.2, 3.5, -F.D + 1.0 + hd);
    // offering lantern pair
    for (const sx of [-1, 1]) stoneLantern(ctx, F.wx(F.W / 2 + sx * (hw / 2 + 0.6), -F.D + hd + 1.6), F.wz(F.W / 2 + sx * (hw / 2 + 0.6), -F.D + hd + 1.6), 0.7);
  }
  tree(ctx, F.wx(0.8, -F.D + 1), F.wz(0.8, -F.D + 1), 'pine', 0.8);
  if (F.W > 6) tree(ctx, F.wx(F.W - 0.8, -F.D + 1.2), F.wz(F.W - 0.8, -F.D + 1.2), 'cherry', 0.8);
}

export function torii(ctx, x, z, yaw, w = 4, h = 4.2, color = '#d8401e') {
  const mb = ctx.mb;
  mb.at(x, 0, z, yaw).mat(L.PAINT).hex(color);
  const t = w * 0.06 + 0.12;
  mb.cyl(-w / 2, 0, 0, t, t * 0.9, h, 8, 0);
  mb.cyl(w / 2, 0, 0, t, t * 0.9, h, 8, 0);
  mb.box(-w / 2 - 0.3, h * 0.78, -t * 0.6, w / 2 + 0.3, h * 0.78 + 0.25, t * 0.6);
  mb.hex('#1a1a1a').box(-w / 2 - 0.7, h, -t, w / 2 + 0.7, h + 0.32, t);
  mb.quad(-w / 2 - 0.9, h + 0.32, -t, w / 2 + 0.9, h + 0.32, -t, w / 2 + 0.9, h + 0.32, t, -w / 2 - 0.9, h + 0.32, t);
  mb.hex('#111').cyl(-w / 2, 0, 0, t * 1.1, t * 1.1, 0.4, 8, 1);
  mb.cyl(w / 2, 0, 0, t * 1.1, t * 1.1, 0.4, 8, 1);
  mb.reset();
  const c = Math.cos(yaw), s = Math.sin(yaw);
  for (const sx of [-w / 2, w / 2]) {
    const px = x + sx * c, pz = z - sx * s;
    ctx.box(px - t, 0, pz - t, px + t, h, pz + t);
  }
}

export function stoneLantern(ctx, x, z, s = 1, thr = 0.2) {
  const mb = ctx.mb;
  mb.at(x, 0, z, 0).mat(L.CONCRETE).hex('#9a968c');
  mb.box(-0.35 * s, 0, -0.35 * s, 0.35 * s, 0.25 * s, 0.35 * s);
  mb.cyl(0, 0.25 * s, 0, 0.14 * s, 0.12 * s, 0.9 * s, 6, 0);
  mb.box(-0.32 * s, 1.15 * s, -0.32 * s, 0.32 * s, 1.25 * s, 0.32 * s);
  mb.mat(L.SHOJI, 2.0, 0, thr).hex('#fff0d0').box(-0.22 * s, 1.25 * s, -0.22 * s, 0.22 * s, 1.6 * s, 0.22 * s);
  mb.mat(L.CONCRETE).hex('#8a867c');
  mb.hipRoof(-0.32 * s, -0.32 * s, 0.32 * s, 0.32 * s, 1.6 * s, 0.35 * s, 0.12 * s, 1);
  mb.reset();
  ctx.light(x, 1.4 * s, z, lin('#ffc880'), 0.7 * s, 4, thr, { pool: 1.4 * s, halo: 0.35 });
  ctx.box(x - 0.36 * s, 0, z - 0.36 * s, x + 0.36 * s, 1.9 * s, z + 0.36 * s);
}

export { NEON, stairsMesh };
