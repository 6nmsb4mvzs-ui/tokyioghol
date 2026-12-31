// Accessible buildings: which buildings of the city can be entered, what is inside them, where
// the rooms and doors are, and the solid parts of their shells once the rooms are hollowed out.
//
// Planning runs once at city generation, after the pads are graded and before any geometry is
// built. It only decides; world/interiors/build.js builds an interior's geometry the first time
// the player comes near it (manager.js).
//
// A venue is a room box inside one shell of its building, in the shell's local frame (x along
// the street face, z into the building from the face at 0, y up from the pad). Its opening is
// either the whole ground-floor front (shops, bars, lobbies: the painted storefront is replaced
// by a real one when the venue is active) or a single door (apartment units on the corridor).
// The static shell geometry of the opening carries F_PLUG and is discarded inside v.plug while
// the venue is open (see materials.js).
import { NO_ENTRY } from './noentry.js';
import { Frame, isClear } from '../kit.js';
import { L } from '../../gfx/textures.js';
import { RNG, hashInt } from '../../core/rng.js';
import { COMPANIES } from '../data.js';
import { doorSpot } from '../facade.js';
import { pickTheme, themeName } from './themes.js';
import { fitsIn, upperRoom } from './space.js';
import { givePlaces } from './place.js';

export const CURB_T = 0.14;           // pad surface over the pad base
export const FRONT_T = 0.16;   // storefront / front wall thickness
const DOOR_H = 2.2;

// per kind: room size limits, door, storefront style, ceiling cap, footstep surface
export const KINDS = {
  konbini: { label: 'Convenience store', jp: 'コンビニ', maxW: 20, maxD: 15, minW: 6, minD: 6, ceil: 3.1, floor: 'vinyl' },
  clothing: { label: 'Clothing store', jp: '洋服店', maxW: 12, maxD: 13, minW: 4, minD: 5.5, ceil: 3.4, floor: 'wood' },
  vintage: { label: 'Secondhand shop', jp: '古着・古道具', maxW: 10, maxD: 12, minW: 3.6, minD: 5, ceil: 3.2, floor: 'wood' },
  boutique: { label: 'Boutique', jp: 'ブティック', maxW: 9, maxD: 11, minW: 4, minD: 5, ceil: 3.6, floor: 'stone' },
  cafe: { label: 'Café', jp: 'カフェ', maxW: 10, maxD: 12, minW: 3.8, minD: 5.5, ceil: 3.3, floor: 'wood' },
  restaurant: { label: 'Restaurant', jp: '食堂', maxW: 10, maxD: 13, minW: 3.6, minD: 6, ceil: 3.1, floor: 'tile' },
  bar: { label: 'Bar', jp: 'バー', maxW: 7.5, maxD: 11, minW: 3.4, minD: 5, ceil: 3.0, floor: 'wood' },
  club: { label: 'Nightclub', jp: 'クラブ', maxW: 14, maxD: 18, minW: 7, minD: 10, ceil: 4.2, floor: 'carpet' },
  laundry: { label: 'Coin laundry', jp: 'コインランドリー', maxW: 8, maxD: 10, minW: 3.6, minD: 5, ceil: 3.0, floor: 'vinyl' },
  arcade: { label: 'Game center', jp: 'ゲームセンター', maxW: 14, maxD: 16, minW: 5, minD: 8, ceil: 3.6, floor: 'carpet' },
  lobby: { label: 'Office lobby', jp: 'ロビー', maxW: 22, maxD: 14, minW: 8, minD: 8, ceil: 5.2, floor: 'stone' },
  atrium: { label: 'Department store hall', jp: '百貨店', maxW: 24, maxD: 20, minW: 12, minD: 12, ceil: 5.4, floor: 'stone' },
  walkup: { label: 'Apartment building', jp: 'マンション', maxW: 9, maxD: 12, minW: 4.6, minD: 8, ceil: 99, floor: 'tile' },
  apartment: { label: 'Apartment', jp: 'アパート', floor: 'wood' },
  // themed archetypes (themes.js): shops, eateries, services, offices, entertainment, homes
  store: { label: 'Shop', jp: '店', maxW: 14, maxD: 14, minW: 3.4, minD: 4.5, ceil: 3.3, floor: 'vinyl' },
  food: { label: 'Restaurant', jp: '飲食店', maxW: 12, maxD: 13, minW: 3.0, minD: 4, ceil: 3.2, floor: 'tile' },
  salon: { label: 'Salon', jp: 'サロン', maxW: 9, maxD: 11, minW: 3.4, minD: 5, ceil: 3.0, floor: 'vinyl' },
  clinic: { label: 'Clinic', jp: 'クリニック', maxW: 10, maxD: 12, minW: 4, minD: 6, ceil: 2.9, floor: 'vinyl' },
  gym: { label: 'Gym', jp: 'ジム', maxW: 14, maxD: 16, minW: 5, minD: 6, ceil: 3.4, floor: 'vinyl' },
  booths: { label: 'Booths', jp: 'ブース', maxW: 12, maxD: 14, minW: 5, minD: 7, ceil: 3.0, floor: 'carpet' },
  parlor: { label: 'Parlour', jp: 'ホール', maxW: 16, maxD: 22, minW: 5, minD: 6, ceil: 3.4, floor: 'carpet' },
  office: { label: 'Office', jp: 'オフィス', maxW: 14, maxD: 14, minW: 4.2, minD: 5.5, ceil: 2.9, floor: 'carpet' },
  studio: { label: 'Studio', jp: 'スタジオ', maxW: 12, maxD: 13, minW: 4.2, minD: 5.5, ceil: 3.3, floor: 'wood' },
  classroom: { label: 'Classroom', jp: '教室', maxW: 12, maxD: 12, minW: 4.5, minD: 5.5, ceil: 3.0, floor: 'vinyl' },
  service: { label: 'Office counter', jp: '窓口', maxW: 14, maxD: 12, minW: 3.6, minD: 4.5, ceil: 3.0, floor: 'stone' },
  stage: { label: 'Venue', jp: 'ホール', maxW: 14, maxD: 18, minW: 6, minD: 8, ceil: 4.2, floor: 'wood' },
  lounge: { label: 'Lounge', jp: 'ラウンジ', maxW: 12, maxD: 14, minW: 5, minD: 6, ceil: 3.2, floor: 'carpet' },
  workshop: { label: 'Workshop', jp: '工場', maxW: 18, maxD: 20, minW: 3.6, minD: 5, ceil: 5.0, floor: 'stone' },
  gallery: { label: 'Gallery', jp: 'ギャラリー', maxW: 12, maxD: 14, minW: 4, minD: 5, ceil: 3.4, floor: 'stone' },
  home: { label: 'Home', jp: '住宅', maxW: 11, maxD: 12, minW: 3.6, minD: 5, ceil: 2.65, floor: 'wood' },
  vending: { label: 'Vending corner', jp: '自販機', maxW: 5, maxD: 6, minW: 2.4, minD: 3, ceil: 3.0, floor: 'tile' },
  // the way up (cores.js): the street-level hall with the lift or the stairs, the lift hall of
  // an upper storey, and the rooms a hotel lets
  core: { label: 'Building entrance', jp: '入口', ceil: 2.9, floor: 'tile' },
  hall: { label: 'Lift hall', jp: 'エレベーターホール', ceil: 2.7, floor: 'tile' },
  hotelroom: { label: 'Hotel room', jp: '客室', maxW: 7, maxD: 9, minW: 2.6, minD: 4, ceil: 2.7, floor: 'carpet' },
};

// made-up names (never real brands)
const NAMES = {
  clothing: ['NORTH LOOP', 'Kumo Wear', 'Thread & Fog', 'ripple supply', 'Hikari Garments', 'BLUE HOUR', 'Nami Clothing', 'Common Ground'],
  vintage: ['Furugi Kaisō', 'Second Tide', 'Time-worn', 'Furugi Nagisa', 'Old Lantern Goods', 'Kurumi Vintage', 'Dust & Denim'],
  boutique: ['Maison Hōki', 'Studio Shiro', 'Atelier Nami', 'Kōbō Ren', 'Galerie Sora', 'Atelier Fuji-iro'],
  cafe: ['Café Komorebi', 'Kissa Hoshizora', 'Coffee Mado', 'Café Shizuku', 'Kissa Tsuki', 'Roastery Kaze', 'Café Ame'],
  ramen: ['Ramen Kaede', 'Menya Tsumugi', 'Ramen Hinata', 'Menya Kōsui', 'Chūka Soba Hayate'],
  izakaya: ['Izakaya Tanuki-tei', 'Izakaya Momiji', 'Sakaba Yūzuki', 'Izakaya Kogarashi'],
  teishoku: ['Shokudō Hanabi', 'Teishoku Yamabuki', 'Kitchen Kanade', 'Shokudō Tsubame'],
  bar: ['Bar Akari', 'Bar Hotaru', 'Bar Kumo', 'Bar Sango', 'Bar Midnight Ferry', 'Standing Bar Kōmori', 'Bar Nocturne'],
  club: ['Club SUBDUCT', 'Club Zero Hour', 'Club Kairo', 'Club Low Tide', 'Club Static', 'Club Undertow'],
  laundry: ['Coin Laundry Sora', 'Wash House Mizu', 'Laundry Awa', 'Coin Laundry Hinode'],
  arcade: ['Game Center PIXELIA', 'Game Spot Comet', 'Amusement Hoshi', 'Game Plaza NEO'],
  atrium: ['Hanamichi Department Store', 'Kōyō Department Store', 'Department Store Tsubaki'],
  walkup: ['Maison Kaede', 'Heights Sakura', 'Corpo Hinode', 'Residence Kasumi', 'Villa Tsutsuji'],
  minimart: ['Yamada Shōten', 'Morita Shōten', 'Kobayashi Store', 'Ueno Shōten', 'Ishii Mart'],
};

// ------------------------------------------------------------------------------------------
// (a door's name in noentry.js: its plot's corner, in decimetres, and its number there)
export const doorKey = (v) => `${Math.round(v.b.lot.sx * 10)},${Math.round(v.b.lot.sz * 10)},${v.nth}`;
export function planVenues(city, opt = {}) {
  city.venues = [];
  city.buildings.forEach((b, i) => {
    b.idx = i;
    let list = [];
    try { list = planBuilding(b, city); } catch (e) { list = []; }
    list.forEach((v, k) => (v.nth = k));
    // no rooms behind doors nobody can get to (tools/doors.mjs)
    if (!opt.allDoors) list = list.filter((v) => { if (!NO_ENTRY.has(doorKey(v))) return true; if (b.core && b.core.v === v) b.core = null; if (b.house1 === v) b.house1 = null; return false; });
    b.venues = list;
    // (the building's own shop, else its entrance hall)
    b.venue = list.find((v) => v.kind !== 'core') || list[0] || null;
    b.keeps = b.keeps || [];
    b.holes = [];
    for (const v of list) {
      v.id = city.venues.length;
      city.venues.push(v);
      b.keeps.push(...v.keep);
      b.holes.push(...v.holes);
    }
  });
  // the real shops and chains, and a name for everybody else
  givePlaces(city);
  // per chunk, for the streamer
  const g = city.chunkGrid;
  for (const ch of city.chunks) ch.venues = [];
  for (const v of city.venues) {
    const cx = (v.box.x0 + v.box.x1) / 2, cz = (v.box.z0 + v.box.z1) / 2;
    const i = Math.max(0, Math.min(g.nx - 1, Math.floor((cx - g.x0) / g.C))), j = Math.max(0, Math.min(g.nz - 1, Math.floor((cz - g.z0) / g.C)));
    city.chunks[j * g.nx + i].venues.push(v);
  }
  // street-level doors onto a stair street: its handrail down the middle breaks there
  // (stairs.js stairNear), so one can step out of the door (or off its stoop) and cross
  const stairs = city.edges.filter((e) => e.stair && e.road);
  if (stairs.length) for (const v of city.venues) {
    if (v.floor) continue;
    const d = v.doors[0], dc = (d.x0 + d.x1) / 2, px = v.F.wx(dc, 0.5), pz = v.F.wz(dc, 0.5);
    for (const e of stairs) {
      const r = e.road, al = r.axis === 'x' ? px : pz, ac = r.axis === 'x' ? pz : px;
      if (Math.abs(ac - r.c) > r.w / 2 + 0.2 || al < e.s0 - 0.5 || al > e.s1 + 0.5) continue;
      (e.doorAs || (e.doorAs = [])).push(al);
      (e.doorSide || (e.doorSide = [])).push(ac > r.c ? 1 : -1);
    }
  }
  return city.venues;
}

// buildings that are not one: yards, car parks, sites, tank farms
const SKIP = { garden: 1, parking: 1, field: 1, shrine: 1, site: 1, skatepark: 1, tanks: 1, boxyard: 1 };

// The venues of a building at street level: its shop or shops, and beside them the hall with
// the lift or the stairs to the storeys above (whose rooms are planned when somebody goes
// there: floors.js).
function planBuilding(b, city) {
  if (!b.shells.length || !b.lot || b.pad === undefined || SKIP[b.type] || b.towerPark) return [];
  if (perched(b, city)) return [];
  const rng = new RNG(b.seed ^ 0x1e7e5);
  const one = (v) => (v ? [v] : []);
  if (b.type === 'apartment' || b.type === 'apaato') {
    // flats behind the doors of the open corridors
    const c = corridorsOf(b);
    if (c) { b.corr = c; b.keeps = c.keeps; return []; }
  }
  if (b.type === 'house') return one(planDoor(b, city, rng, 'house') || withFlight(() => planDoor(b, city, rng, 'house')));
  if (b.type === 'warehouse' || b.type === 'factory') return one(planDoor(b, city, rng, 'garage'));
  // (a front with no way to it: the building's entrance is on another side)
  const main = planSide(b, city, rng);
  if (main.length || b.front === undefined) return main;
  const front = b.front;
  for (const side of ['n', 'e', 's', 'w']) {
    if (side === front) continue;
    b.front = side; b._flight = null;
    let r;
    try { r = planSide(b, city, rng, true); } finally { b.front = front; }
    if (r.length) return r;
  }
  return [];
}
// a plot on a wall too high for steps up to it (slopes.js): nobody gets to its door
function perched(b, city) {
  const lot = b.lot;
  if (!lot.touch || !lot.touch[lot.front]) return false;
  const E = Frame.forRect(lot, lot.front);
  return [0.1, 0.5, 0.9].every((t) => { const x = E.wx(E.W * t, 0.35), z = E.wz(E.W * t, 0.35); return lot.pad + CURB_T - city.terrain.groundY(x, z, city.slabCut(x, z)) > 3.95; });
}
// the height of the ground storey (from the street face: the others may not be marked)
export function groundH(b) {
  const f = b.shells[0].f;
  for (const k of [b.front, 's', 'n', 'e', 'w']) if (f && f[k] && f[k].g >= 0 && f[k].gh > 0) return f[k].gh;
  return b.fh || 3;
}
// how often such a front is the building's own lobby
const LET = { upscale: 0.12, neon: 0.3, entertainment: 0.3, mixed: 0.45, towers: 0.5, office: 0.55 };
function planSide(b, city, rng, side = false) {
  const s = b.shells[0], f = s && s.f && s.f[b.front];
  if (!f || s.y0 > 0.01) return [];
  const shut = f.g === L.G_SHUTTER || f.g === L.G_SHUTTER_OLD || f.g === L.G_GRILLE;
  const slot = b.type === 'apartment' ? 'hall' : shut ? 'shutter' : 'door';
  const F = Frame.forRect(s, b.front);
  const rcMax = s.rc ? Math.max(s.rc[0], s.rc[1], s.rc[2], s.rc[3]) : 0;
  const si = Math.max(0.22, rcMax + 0.12);
  // an office tower's or a department store's own lobby has the lifts
  // (in the shopping districts the ground floors behind the big glass fronts are let to shops)
  if (f.g === L.G_LOBBY && (b.type === 'dept' || rng.chance(LET[b.dt] ?? 0.62))) {
    const v = planFront(b, city, rng, [si, F.W - si], (th) => th.k === 'lobby' || th.k === 'atrium');
    if (v) { b.core = { type: 'lobby', front: b.front, v }; v.core = b.core; return [v]; }
  }
  const out = [];
  let spans = [[si, F.W - si]];
  const core = planCore(b, city, rng, F, si, slot) || withFlight(() => planCore(b, city, rng, F, si, slot));
  if (core) {
    out.push(core);
    const c = b.core;
    spans = [];
    if (c.x0 - PART - si >= 2.9) spans.push([si, c.x0 - PART, 0, 1]);
    if (F.W - si - c.x1 - PART >= 2.9) spans.push([c.x1 + PART, F.W - si, 1, 0]);
  }
  // wide fronts hold several shops side by side
  const shopFront = f.g === L.G_SHOP || f.g === L.G_RESTAURANT || (f.g === L.G_LOBBY && (b.dt === 'upscale' || b.dt === 'neon'));
  if (shopFront && !b.hotel) spans = spans.flatMap((q) => {
    const w = q[1] - q[0], n = w >= 9.6 && rng.chance(w > 14 ? 0.85 : 0.6) ? Math.min(4, Math.max(2, Math.round(w / rng.range(5, 7.5)))) : 1;
    if (n === 1) return [q];
    const uw = (w - PART * (n - 1)) / n;
    return Array.from({ length: n }, (_, k) => [q[0] + k * (uw + PART), q[0] + k * (uw + PART) + uw, k ? 1 : q[2] || 0, k < n - 1 ? 1 : q[3] || 0]);
  });
  let shops = 0;
  for (const q of spans) {
    const shop = () => planFront(b, city, rng, q) || planDoor(b, city, rng, slot, q);
    const v = shop() || (core ? null : withFlight(shop));
    if (v) { out.push(v); shops++; }
  }
  // no door of its own for the ground floor: its rooms open off the hall
  if (core && !shops) b.core.ground = true;
  void side;
  return out;
}

export const PART = 0.16;      // partition walls

// ---------------------------------------------------------------- the way up
// The hall with its own street door at one side of the front: a lift where the building has
// three storeys or more, a straight flight of stairs where it has two. Sets b.core.
function planCore(b, city, rng, F, si, slot) {
  const nf = b.floors || 1;
  if (nf < 2) return null;
  const s = b.shells[0], f = s.f[b.front], W = F.W, D = F.D;
  const avail = W - 2 * si, stairs = nf === 2;
  const gh = groundH(b), fh = b.fh || 3;
  const fy = CURB_T + 0.02;
  const front = f.g === L.G_SHOP || f.g === L.G_RESTAURANT || f.g === L.G_WOODSHOP || f.g === L.G_LOBBY || f.g === L.G_APT_ENTRANCE;
  const lodge = f.g === L.G_APT_ENTRANCE || slot === 'hall' || b.type === 'hotel';
  const wide = !stairs && (avail >= 13.5 || f.g === L.G_LOBBY || (lodge && avail >= 6));
  const iw = stairs ? Math.max(1.06, Math.min(1.25, avail * 0.13)) : wide ? Math.max(1.72, Math.min(3.4, avail * 0.45)) : Math.max(1.72, Math.min(2.3, avail * 0.21));
  if (avail < iw) return null;
  let len, st = null;
  if (stairs) {
    // risers of about 0.2 m, a landing at the foot and one at the top
    const rise = gh + 0.02 - fy, n = Math.ceil(rise / 0.212), run = D > 6.4 ? 0.25 : 0.215;
    const foot = D > 6 ? 1.1 : 0.9, top = 1.05;
    len = foot + (n - 1) * run + top;
    if (len + FRONT_T > D - 0.3) return null;
    st = { n, run, foot, top, rise, z0: -FRONT_T - foot, z1: -FRONT_T - foot - (n - 1) * run };
  } else {
    if (D < 4.6) return null;
    len = Math.min(D - 0.45, Math.max(4.1, Math.min(9.5, D * 0.5 + rng.range(-0.5, 0.6)) + CAB_D + 0.2));
  }
  const dw = Math.min(wide ? 1.7 : 0.95, iw - (stairs ? 0.24 : 0.5));
  const cyMax = stairs ? gh + fh - 0.25 : Math.min(gh - 0.3, 2.95);
  if (cyMax - fy < 2.35) return null;
  const dh = Math.min(2.15, gh - 0.4 - fy);
  // at either end of the front (a wide building: also in the middle), on the side away from
  // the street corner first
  const sides = rng.chance(0.5) ? ['l', 'r'] : ['r', 'l'];
  if (wide && avail > 17) sides.unshift('m');
  // (or wherever the steps up to a raised lot arrive)
  const fl = FL ? flightOf(city, b, F) : null;
  if (fl) sides.push('f');
  for (const pass of front ? [0] : [0, 1]) for (const side of sides) {
    const x0 = side === 'l' ? si : side === 'r' ? W - si - iw : side === 'f' ? Math.max(si, Math.min(W - si - iw, fl.x - iw / 2)) : (W - iw) / 2, x1 = x0 + iw;
    const dc = (x0 + x1) / 2, dx0 = dc - dw / 2;
    let drop = 0;
    if (front) { if (!levelAt(city, b, F, dc, fy)) continue; }
    else {
      const dr = dropAt(city, b, F, dc, fy);
      if (dr === null || (pass === 0) !== (dr === 0)) continue;
      drop = dr;
    }
    const sd = drop ? stoopFor(drop).depth : 0;
    if (intoLot(b, F, dc, 0.3, sd + 1.6)) continue;
    const pad = Math.min(0.3, (iw - dw) / 2), box = (dz) => F.wbox(dx0 - pad, 0.2, 0.02, dx0 + dw + pad, 2.2, dz);
    if (!isClear(b, box(Math.max(1.2, sd + 0.4))) && (drop || !isClear(b, box(0.8)))) continue;
    const dTop = fy + dh;
    // (the parts above may stand back from the front: no room for the stairs there)
    if (b.form && !fitsIn(b, F, { x0, x1, z0: -FRONT_T - len, z1: -FRONT_T, y0: fy, y1: cyMax })) continue;
    const v = makeVenue(b, s, F, 'core', rng, {
      room: { x0, x1, z0: -FRONT_T - len, z1: -FRONT_T, y0: fy, y1: cyMax },
      front: front ? { x0: x0 - PART / 2, x1: x1 + PART / 2, top: gh, style: wide ? 'curtain' : 'entrance' } : null,
      doors: [{ x0: dx0, x1: dx0 + dw, y0: fy, h: dh, z: -FRONT_T / 2, kind: wide ? 'auto2' : 'swing', main: true, out: false, hinge: rng.chance(0.5) ? 'l' : 'r' }],
      plug: front ? { x0: x0 - PART / 2, x1: x1 + PART / 2, y0: -1.5, y1: gh - 0.01 } : { x0: dx0 - 0.005, x1: dx0 + dw + 0.005, y0: fy - 0.02, y1: dTop + 0.005 },
    });
    if (!v) return null;
    b.core = { type: stairs ? 'stairs' : 'lift', front: b.front, side: x0 - si < 0.05 ? 'l' : W - si - x1 < 0.05 ? 'r' : 'm', x0, x1, len, st, v, wide, lodge };
    v.core = b.core;
    if (onFlight(city, b, F, dc)) b.flight = true;
    v.name = buildingName(b, rng);
    if (!front) { v.sdoor = { look: 'steel' }; v.slot = slot; if (drop) addStoop(v, drop); }
    return v;
  }
  return null;
}
export const CAB_D = 1.35;     // depth of a lift car

// what the board over the entrance calls the building
const BNAMES = ['Sakura', 'Yamato', 'Taiyo', 'Asahi', 'Fuji', 'Sunrise', 'Kikuya', 'Marufuku', 'Izumi', 'Midori', 'Sankei', 'Hinode', 'Royal', 'Grand', 'Kowa', 'Daikan', 'Matsuba', 'Ginrei', 'Nakano', 'Shinsei', 'Musashi', 'Toyo', 'Kagaya', 'Miyako', 'Hokuto', 'Crest', 'Plaza K', 'Diamond', 'Fujimi', 'Takara'];
function buildingName(b, rng) {
  const n = rng.pick(BNAMES);
  if (b.type === 'hotel') return `Hotel ${n}`;
  if (b.type === 'apartment') return `${n} ${rng.pick(['Heights', 'Mansion', 'Residence', 'Court', 'Terrace'])}`;
  return rng.chance(0.3) ? `${n} No. ${rng.int(2, 7)} Building` : `${n} ${rng.pick(['Building', 'Building', 'Plaza', 'Square', 'Annex'])}`;
}

// the stoop up to a door above the pavement (drawn with the building's near detail)
function addStoop(v, drop) {
  v.b.stooped = true;
  const st = stoopFor(drop), d = v.doors[0], fy = d.y0, dc = (d.x0 + d.x1) / 2;
  v.stoop = { ...st, x0: d.x0 - 0.2, x1: d.x1 + 0.2, top: fy, drop };
  v.approach.x = v.F.wx(dc, st.depth + 0.6); v.approach.z = v.F.wz(dc, st.depth + 0.6); v.approach.y -= drop;
  v.keep.push(v.Fp.wbox(d.x0 - 0.5, fy - drop, -0.05, d.x1 + 0.5, fy + 1.9, st.depth + 0.5));
}

// the theme's room limits: [minW, minD, maxW, maxD]
export function limits(th) {
  const K = KINDS[th.k];
  return [th.min ? th.min[0] : K.minW, th.min ? th.min[1] : K.minD, Math.max(K.maxW, th.min ? th.min[0] : 0), Math.max(K.maxD, th.min ? th.min[1] : 0)];
}

// how often what is let behind a lobby's glass is a shop or a café, not an office
const SHOPS = { upscale: 0.92, neon: 0.8, entertainment: 0.7, mixed: 0.6, towers: 0.45, office: 0.4 };
// A storefront venue: the whole painted ground-floor front becomes a real one.
function planFront(b, city, rng, span, only = null) {
  const s = b.shells[0];
  if (s.y0 > 0.01) return null;
  const f = s.f && s.f[b.front];
  if (!f) return null;
  let slot = null, top = 0;
  if (b.type === 'konbini') { slot = 'konbini'; top = 3.3; }
  else {
    if (!(f.g >= 0) || !(f.gh > 2.9)) return null;
    top = f.gh;
    const g = f.g;
    if (g === L.G_SHOP) slot = b.hotel ? 'hotel' : 'shop';
    else if (g === L.G_RESTAURANT) slot = b.hotel ? 'hotel' : 'food';
    else if (g === L.G_WOODSHOP) slot = 'wood';
    else if (g === L.G_LOBBY) slot = b.type === 'dept' ? 'dept' : !only && !b.hotel && rng.chance(SHOPS[b.dt] ?? 0.2) ? (rng.chance(0.78) ? 'shop' : 'food') : 'lobby';
    else if (g === L.G_APT_ENTRANCE) slot = 'walkup';
    else return null;
  }
  const F = Frame.forRect(s, b.front);
  const W = F.W, D = F.D;
  const rcMax = s.rc ? Math.max(s.rc[0], s.rc[1], s.rc[2], s.rc[3]) : 0;
  const si = span[0], avail = span[1] - span[0], availD = Math.min(D - 0.3 - rcMax, 30);
  void W;
  const fit = (th) => { const [mw, md] = limits(th); return avail >= mw && availD >= md && th.k !== 'walkup' && (th.k !== 'konbini' || b.type === 'konbini') && (!only || only(th)) && (only || (th.k !== 'lobby' && th.k !== 'atrium')); };
  if (slot === 'walkup') slot = 'shop';
  const th = pickTheme(slot, b.dt, rng, fit);
  if (!th) return null;
  const kind = th.k, K = KINDS[kind];
  const [, , maxW, maxD] = limits(th);
  const rw = Math.min(avail, maxW);
  let rx0 = si;
  if (avail > rw + 0.5) rx0 = si + (kind === 'lobby' || kind === 'atrium' ? (avail - rw) / 2 : rng.pick([0, (avail - rw) / 2, avail - rw]));
  const rx1 = rx0 + rw;
  const rd = Math.min(availD, maxD);
  const fy = CURB_T + 0.02;
  const cy = kind === 'walkup' ? top + (b.fh || 3) - 0.3 : Math.min(top - 0.3, K.ceil);
  if (cy - fy < 2.6) return null;
  // the door: auto doors for konbini and lobbies, otherwise sliding or hinged
  const doorKind = th.door || (kind === 'konbini' || kind === 'lobby' || kind === 'atrium' || kind === 'service' ? 'auto2'
    : kind === 'restaurant' || (kind === 'bar' && f.g === L.G_WOODSHOP) || (kind === 'vintage' && f.g === L.G_WOODSHOP) || (f.g === L.G_WOODSHOP && kind !== 'store') ? (rng.chance(0.5) ? 'slide2' : 'slide')
      : kind === 'cafe' || kind === 'clothing' || kind === 'boutique' || kind === 'vintage' || kind === 'gallery' ? (rng.chance(0.75) ? 'swing' : 'slide')
        : kind === 'laundry' || kind === 'arcade' || kind === 'parlor' || kind === 'food' || kind === 'clinic' || (kind === 'store' && rw > 6) ? 'auto2' : 'swing');
  const big = kind === 'lobby' || kind === 'atrium';
  const dw = doorKind === 'auto2' ? (kind === 'konbini' ? 1.8 : big ? 2.4 : 1.7)
    : doorKind === 'slide2' ? Math.min(1.8, rw - 1) : doorKind === 'slide' ? 0.95 : kind === 'club' || kind === 'stage' ? 1.05 : 0.92;
  if (dw < 0.85) return null;
  const dh = Math.min(DOOR_H + (big ? 0.4 : 0), cy - fy - 0.35, top - 0.5);
  // where the door goes along the front: konbini and lobbies in the middle, shops to one side
  const free = (x0) => isClear(b, F.wbox(x0 - 0.35, 0.2, 0.02, x0 + dw + 0.35, 2.3, 1.6));
  const opts = [];
  const mid = (rx0 + rx1 - dw) / 2;
  if (kind === 'konbini' || big || kind === 'walkup' || kind === 'service' || rw < 4.6) opts.push(mid);
  else opts.push(rng.chance(0.5) ? rx0 + 0.45 : rx1 - 0.45 - dw, mid);
  opts.push(rx0 + 0.45, rx1 - 0.45 - dw);
  const fl = flightOf(city, b, F);
  if (fl && dw < 1.3) opts.push(fl.x - dw / 2);
  let dx0 = null;
  for (const x of opts) if (x >= rx0 + 0.3 && x + dw <= rx1 - 0.3 && free(x) && levelAt(city, b, F, x + dw / 2, fy)) { dx0 = x; break; }
  if (dx0 === null) return null;
  const dx1 = dx0 + dw;
  // (the opening meets the next shop's in the middle of the wall between them)
  const ex0 = span[2] && rx0 - span[0] < 0.01 ? rx0 - PART / 2 : rx0 - 0.14, ex1 = span[3] && span[1] - rx1 < 0.01 ? rx1 + PART / 2 : rx1 + 0.14;
  const v = makeVenue(b, s, F, kind, rng, {
    room: { x0: rx0, x1: rx1, z0: -rd, z1: -FRONT_T, y0: fy, y1: cy },
    front: { x0: ex0, x1: ex1, top, style: th.front || frontStyle(kind, f.g, rng) },
    doors: [{ x0: dx0, x1: dx1, y0: fy, h: dh, z: -FRONT_T / 2, kind: doorKind, main: true }],
    plug: { x0: ex0, x1: ex1, y0: -1.5, y1: top - 0.01 },
  });
  if (!v) return null;
  if (kind === 'konbini') v.brand = b.konbini;
  v.slot = slot; v.g = f.g;
  if (onFlight(city, b, F, (dx0 + dx1) / 2)) b.flight = true;
  setTheme(v, th, rng);
  return v;
}

// The steps every raised lot has at the middle of its front (slopes.js): the local x of their
// landing, where a door can stand though the pavement lies well below it; null without them.
function flightOf(city, b, F) {
  if (b._flight !== undefined) return b._flight;
  b._flight = null;
  const lot = b.lot, T = city.terrain;
  if (!lot.touch || !lot.touch[lot.front] || lot.front !== b.front || (b.venues || []).some((v) => v.stoop)) return null;
  const E = Frame.forRect(lot, lot.front), m = E.W / 2;
  if (E.W <= 4) return null;
  const mx = E.wx(m, 0.35), mz = E.wz(m, 0.35), h = lot.pad + CURB_T - T.groundY(mx, mz, city.slabCut(mx, mz));
  if (!(h > 0.3 && h < 3.8)) return null;
  return (b._flight = { x: F.local(E.wx(m, 0), E.wz(m, 0))[0], h });
}
// (a last resort: only while FL is set)
let FL = false;
const withFlight = (fn) => { FL = true; try { return fn(); } finally { FL = false; } };
const onFlight = (city, b, F, x) => { const f = b.stooped || !(FL || b.flight) ? null : flightOf(city, b, F); return !!f && Math.abs(f.x - x) < 0.12; };

// the ground in front of a door at local x must be level with the floor inside
function levelAt(city, b, F, x, fy) {
  if (onFlight(city, b, F, x)) return true;
  const T = city.terrain, gIn = b.pad + fy;
  for (const k of [0.3, 0.8, 1.4]) {
    const gy = T.groundY(F.wx(x, k), F.wz(x, k));
    if (Math.abs(gy - gIn) > 0.42) return false;
  }
  return true;
}

// How far the ground outside a doorway at x lies below its sill: 0 when level, the drop when a
// short stoop (2 to 4 risers of at most 0.3 m) can make it up: its foot meets the ground, no
// ground stands above its treads, and the pavement goes on from its foot. Null otherwise.
function dropAt(city, b, F, x, fy) {
  const T = city.terrain, gIn = b.pad + fy;
  const G = (k) => T.groundY(F.wx(x, k), F.wz(x, k));
  if ([0.3, 0.8, 1.4].every((k) => Math.abs(G(k) - gIn) <= 0.42)) return 0;
  if (onFlight(city, b, F, x)) return 0;
  // (a lot has either its own steps or the doors' stoops)
  if (b.flight) return null;
  for (let n = 2; n <= 4; n++) {
    const depth = 0.5 + (n - 1) * 0.3, gf = G(depth + 0.25), drop = gIn - gf;
    if (drop < 0.42 || Math.ceil(drop / 0.3 - 1e-6) !== n) continue;
    const rise = drop / n;
    let ok = Math.abs(G(depth + 0.9) - gf) <= 0.35;
    for (let k = 0.1; ok && k < depth; k += 0.2) {
      const top = k < 0.5 ? gIn : gIn - Math.ceil((k - 0.5) / 0.3 + 1e-6) * rise;
      if (G(k) > top + 0.05) ok = false;
    }
    if (ok) return drop;
  }
  return null;
}
// Whether the way out of a doorway at x runs into a walled or fenced lot next door (a house's
// garden wall, a fenced garden or yard where this building's front faces): from dz0 to dz1
// in front of it. (Neighbours' shells are isClear's.)
const FENCED = new Set(['house', 'garden', 'field', 'tanks', 'boxyard', 'site', 'skatepark', 'shrine']);
function intoLot(b, F, x, dz0, dz1) {
  const L = b.lot && b.lot.block && b.lot.block.lots;
  if (!L) return false;
  for (let k = dz0; k <= dz1 + 1e-6; k += 0.4) {
    const px = F.wx(x, k), pz = F.wz(x, k);
    for (const q of L) if (q !== b.lot && q.b && FENCED.has(q.b.type) && px > q.x0 + 0.05 && px < q.x1 - 0.05 && pz > q.z0 + 0.05 && pz < q.z1 - 0.05) return true;
  }
  return false;
}
// a stoop for a drop: a landing at the sill and risers of at most 0.3 m down to the ground
export function stoopFor(drop) {
  const n = Math.ceil(drop / 0.3 - 1e-6), rise = drop / n, tread = 0.3, land = 0.5;
  return { n, rise, tread, land, depth: land + (n - 1) * tread };
}

// A single door in the front wall at street level (houses, sheds, shuttered shops, the
// ground floors of flats, any front a storefront did not fit): the room behind it fills the
// ground storey as far as the theme wants.
function planDoor(b, city, rng, slot, span = null) {
  let s = b.shells[0];
  if (!s || s.y0 > 0.01) return null;
  const f = s.f && s.f[b.front];
  if (!f) return null;
  // (a house in two halves side by side is one home)
  const o = b.form === 'houseSplit' && b.shells[1];
  if (o) s = { ...s, x0: Math.min(s.x0, o.x0), z0: Math.min(s.z0, o.z0), x1: Math.max(s.x1, o.x1), z1: Math.max(s.z1, o.z1), y1: Math.min(s.y1, o.y1) };
  const F = Frame.forRect(s, b.front);
  const W = F.W, D = F.D;
  const rcMax = s.rc ? Math.max(s.rc[0], s.rc[1], s.rc[2], s.rc[3]) : 0;
  const edge = Math.max(0.22, rcMax + 0.12);
  const lo = span ? span[0] : edge, hi = span ? span[1] : W - edge;
  const fy = CURB_T + 0.02;
  // the ground storey: under the first floor (sheds and halls: under the roof)
  const tall = slot === 'garage';
  const gh = tall ? s.y1 - 0.4 : groundH(b);
  // the door
  const dw = slot === 'house' ? 1.0 : slot === 'shutter' ? 0.8 : 0.92;
  const dTop = slot === 'house' ? 2.2 : slot === 'shutter' ? fy + 1.85 : Math.min(fy + 2.1, gh - 0.35);
  const cands = [];
  // (then anywhere else along the front clear of the windows, nearest the middle first)
  const along = [0.5, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9];
  if (o) for (const t of [b.shells[0], o]) { const T = Frame.forRect(t, b.front), e = F.local(T.wx(0, 0), T.wz(0, 0))[0]; for (const q of [0.5, 0.3, 0.7]) cands.push(e + doorSpot(b, t, T, T.W * q - 0.8, 1.6) + 0.3); }
  else if (slot === 'house') { cands.push(doorSpot(b, s, F, F.W * 0.3, 1.6) + 0.3); for (const q of along) cands.push(doorSpot(b, s, F, F.W * q - 0.8, 1.6) + 0.3); }
  else if (slot === 'shutter' || slot === 'garage') {
    // a wicket door in one of the painted shutter bays (about 4 m each), off its centre
    const nb = Math.max(1, Math.round(W / 4)), bw = W / nb;
    const ks = [...Array(nb).keys()].sort(() => rng.next() - 0.5);
    for (const k of ks) cands.push(k * bw + bw * (slot === 'garage' ? 0.12 : 0.18), k * bw + bw * 0.82 - dw);
  } else {
    cands.push(doorSpot(b, s, F, W * rng.range(0.25, 0.6), dw + 0.3) + 0.15);
    cands.push(lo + 0.4, hi - 0.4 - dw, (lo + hi - dw) / 2);
    for (const q of along) cands.push(doorSpot(b, s, F, W * q - (dw + 0.3) / 2, dw + 0.3) + 0.15);
  }
  const fl = flightOf(city, b, F);
  if (fl) cands.push(fl.x - dw / 2);
  // level with the street first; then (not for houses behind their garden walls) one a short
  // stoop climbs to
  let dx0 = null, drop = 0;
  for (const pass of slot === 'house' ? [0] : [0, 1]) {
    for (const x of cands) {
      if (x < lo + 0.25 || x + dw > hi - 0.25) continue;
      const dr = dropAt(city, b, F, x + dw / 2, fy);
      if (dr === null || (pass === 0) !== (dr === 0)) continue;
      if (intoLot(b, F, x + dw / 2, 0.3, (dr ? stoopFor(dr).depth : 0) + 1.6)) continue;
      // (room to walk up to it: 1.2 m, or 0.8 m in a narrow gap)
      const depth = dr ? stoopFor(dr).depth : 0, box = (dz) => F.wbox(x - 0.3, 0.2, 0.02, x + dw + 0.3, 2.2, dz);
      if (!isClear(b, box(Math.max(1.2, depth + 0.4))) && (dr || !isClear(b, box(0.8)))) continue;
      dx0 = x; drop = dr; break;
    }
    if (dx0 !== null) break;
  }
  if (dx0 === null) return null;
  const dx1 = dx0 + dw, dc = (dx0 + dx1) / 2;
  // the theme, among those the room can hold
  const avail = hi - lo, availD = Math.min(D - 0.3 - rcMax, 30);
  const fit = (th) => { const [mw, md] = limits(th); return avail >= mw && availD >= md && th.k !== 'walkup' && th.k !== 'konbini' && th.k !== 'atrium' && th.k !== 'lobby' && (KINDS[th.k].minH || 0) <= gh - fy; };
  const th = pickTheme(slot, b.dt, rng, fit) || pickTheme('door', b.dt, rng, fit);
  if (!th) return null;
  const kind = th.k, K = KINDS[kind];
  const [, , maxW, maxD] = limits(th);
  const rw = Math.min(avail, maxW);
  const rx0 = Math.max(lo, Math.min(hi - rw, dc - rw / 2)), rx1 = rx0 + rw;
  if (dx0 < rx0 + 0.25 || dx1 > rx1 - 0.25) return null;
  const rd = Math.min(availD, maxD);
  const cy = Math.min(gh - 0.25, tall ? Math.max(K.ceil, 4.2) : K.ceil);
  if (cy - fy < 2.3) return null;
  const dh = dTop - fy;
  const out = slot === 'house' || slot === 'hall';
  const v = makeVenue(b, s, F, kind, rng, {
    room: { x0: rx0, x1: rx1, z0: -rd, z1: -FRONT_T, y0: fy, y1: cy },
    front: null,
    doors: [{ x0: dx0, x1: dx1, y0: fy, h: dh, z: -FRONT_T / 2, kind: 'swing', main: true, out, hinge: rng.chance(0.5) ? 'l' : 'r' }],
    plug: { x0: dx0 - 0.005, x1: dx1 + 0.005, y0: fy - 0.02, y1: dTop + 0.005 },
  });
  if (!v) return null;
  // a door drawn with the building (shown while the venue is shut, cut away while it is open)
  v.sdoor = { look: slot === 'house' ? 'house' : slot === 'shutter' || slot === 'garage' ? 'shutter' : slot === 'hall' ? 'steel' : 'shop' };
  v.slot = slot;
  if (onFlight(city, b, F, dc)) b.flight = true;
  if (drop) addStoop(v, drop);
  setTheme(v, th, rng);
  // a house of two floors has its stairs inside (floors.js plans the upper one)
  if (b.type === 'house' && v.kind === 'home' && (b.floors || 1) > 1) {
    const st = houseStair(v.room, v.doors[0], b.form && ((q) => upperRoom(b, F, v.room, q, groundH(b) + 0.02, groundH(b) + (b.fh || 2.8) - 0.29)));
    if (st) { st.top = groundH(b) + 0.02; v.st = st; b.house1 = v; }
  }
  return v;
}

// ---------------------------------------------------------------- the stairs of a house
// How deep the strip of hall and washrooms at the front of a home is.
export function stripDepth(W, D) { return D < 5 ? 1.5 : D < 7 ? 1.75 : 1.95; }
// Where the flight to the upper floor stands: along the side wall of the living room, rising
// toward the back. Decided from the ground room and its door alone, so that both floors agree.
// { left (against the wall on the door's side), x0, x1, zs (its foot), ze (its head), n, top }
// (ok: a test for houses whose upper floor stands back or to a side: the flight goes to where
// it comes up inside)
function houseStair(room, door, ok = null) {
  const W = room.x1 - room.x0, D = room.z1 - room.z0;
  if (W < 5.0 || D < 5.7) return null;
  const dc = (door.x0 + door.x1) / 2, left = dc - room.x0 < room.x1 - dc, w = 0.86, strip = stripDepth(W, D);
  // (floor before its foot and behind its head)
  const spare = D - strip - 0.85;
  const run = spare >= 3.45 ? 2.75 : 2.5, gap = Math.min(0.9, spare - run);
  if (gap < 0.55) return null;
  const at = (l, g, len) => { const zs = room.z1 - strip - g, x0 = l ? room.x0 : room.x1 - w; return { left: l, x0, x1: x0 + w, zs, ze: zs - len, n: 13 }; };
  if (!ok) return at(left, gap, run);
  for (const l of [left, !left]) for (const len of [run, 2.5]) for (let g = gap; g <= Math.min(2.2, spare - len) + 0.01; g += 0.25) { const st = at(l, g, len); if (ok(st)) return st; }
  return null;
}

export function setTheme(v, th, rng) {
  v.theme = th;
  const nm = themeName(th, rng);
  if (nm) v.name = nm;
  if (th.v !== undefined) {
    v.variant = th.v; v.variantSet = true;
    if (!nm) v.name = variantName(v.kind, th.v, rng) || v.name;
  }
  if (v.kind === 'home' || v.kind === 'apartment') v.name = null;
  if (v.kind === 'service' && th.mode === 'post') v.name = 'Post Office';
  if (v.kind === 'service' && th.mode === 'police') v.name = 'Kōban';
}

export function frontStyle(kind, g, rng) {
  if (kind === 'lobby' || kind === 'atrium' || kind === 'service') return 'curtain';
  if (kind === 'walkup') return 'entrance';
  if (g === L.G_WOODSHOP) return 'wood';
  if (kind === 'bar') return rng.chance(0.6) ? 'solid' : 'wood';
  if (kind === 'club' || kind === 'stage' || kind === 'lounge' || kind === 'parlor' || kind === 'booths') return 'solid';
  if (kind === 'restaurant') return rng.chance(0.5) ? 'wood' : 'glass';
  return 'glass';
}

// The open corridors of an apartment block or a walk-up (two-storey wooden 'apaato'): a flat
// behind every painted steel door, one per bay and storey (floors.js plans them as somebody
// comes along the corridor).
function corridorsOf(b) {
  const s = b.shells[0];
  if (!b.local || !s) return null;
  const isApt = b.type === 'apartment';
  if (isApt && !b.corrFront) return null;
  const F = Frame.forRect(s, b.front), len = F.W, face = s.f[b.front];
  if (!face || face.L !== L.F_APT_CORRIDOR) return null;
  const nb = Math.max(1, Math.round(len / face.bay)), bw = len / nb;
  if (bw < 2.4 || F.D < 4.5) return null;
  // storeys the stairs reach
  const reach = isApt ? (b.stairW > 0 && b.floors > 1 ? b.floors - 1 : 0) : 1;
  const c = { F, s, nb, bw, isApt, reach, keeps: [] };
  // the doorways and the corridor before them stay clear
  for (let k = 0; k <= reach; k++) for (let i = 0; i < nb; i++) {
    const y = k * b.fh, a = i * bw + 0.1 * bw, e = i * bw + 0.38 * bw;
    c.keeps.push(F.wbox(a - 0.12, y, -0.05, e + 0.12, y + 1.9, 0.9));
  }
  return c;
}

export function makeVenue(b, s, F0, kind, rng, o) {
  const K = KINDS[kind];
  const r = o.room;
  // the venue's frame stands on the pad (planning used the pad-relative one)
  const F = Object.assign(new Frame(F0.ox, F0.oz, F0.yaw, b.pad), { W: F0.W, D: F0.D });
  const v = {
    // (every room of a building its own seed)
    b, s, F, kind, K, seed: hashInt(b.seed & 0xffffff, Math.round(r.x0 * 50) + Math.round(r.z0 * 50) * 977, Math.round(r.y0 * 50)) >>> 0, rng,
    variant: 0,
    room: r, front: o.front, doors: o.doors,
    P: b.pad,
  };
  v.name = nameFor(b, kind, rng);
  // world boxes: the room, the hole in the static shell, the door approach
  const wb = (x0, y0, z0, x1, y1, z1) => F.wbox(x0, y0, z0, x1, y1, z1);
  v.box = wb(r.x0, r.y0, r.z0, r.x1, r.y1, 0);
  const p = o.plug;
  v.plugL = p;
  v.plug = p ? wb(p.x0, p.y0, -0.07, p.x1, p.y1, 0.07) : null;
  // (the upper floor of a house has no door: o.entry is the head of its stairs)
  const d0 = o.doors[0], dc = d0 ? (d0.x0 + d0.x1) / 2 : o.entry.x, dz0 = d0 ? 1.3 : o.entry.z, di = d0 ? -1.4 : o.entry.z;
  if (o.entry) v.entry = o.entry;
  v.approach = { x: F.wx(dc, dz0), z: F.wz(dc, dz0), yaw: F.yaw + Math.PI, y: F.oy + (d0 ? d0.y0 : r.y0) };
  v.inside = { x: F.wx(dc, di), z: F.wz(dc, di) };
  // carve the room and the doorways out of the shell's collider (colliders are in pad space)
  const holes = [F.rect(r.x0, r.z0, r.x1, r.z1)].map((q) => ({ x0: q.x0, z0: q.z0, x1: q.x1, z1: q.z1, y0: r.y0, y1: r.y1 }));
  for (const d of o.doors) {
    if (d.lift) continue;     // (a lift's doors stand inside the room)
    const q = F.rect(d.x0, -FRONT_T - 0.05, d.x1, 0.06);
    holes.push({ x0: q.x0, z0: q.z0, x1: q.x1, z1: q.z1, y0: d.y0, y1: d.y0 + d.h });
  }
  if (!o.dynamic) {
    // (the shell's collider, or the pieces an earlier room of the building left of it)
    let hit = false;
    b.cols = b.cols.flatMap((c) => {
      if (c.t !== 0 || c.x0 < s.x0 - 1e-6 || c.z0 < s.z0 - 1e-6 || c.x1 > s.x1 + 1e-6 || c.z1 > s.z1 + 1e-6 || c.y0 < s.y0 - 1e-6 || c.y0 > s.y1 - 0.5) return [c];
      hit = true;
      return carve(c, holes);
    });
    if (!hit) return null;
  }
  v.holes = holes;          // pad space, for the near detail's own colliders
  v.Fp = F0;                // the same frame over the pad base (pad-space heights)
  // what the near detail and the dressing must keep clear (pad space): the opening and the
  // space in front of the door
  const dz = kind === 'apartment' ? 0.9 : 1.7;
  // (low parts only: awnings and signs above head height stay)
  v.keep = !p ? [] : [F0.wbox(p.x0, Math.max(0, p.y0), -0.05, p.x1, Math.min(p.y1, Math.max(0, p.y0) + 2), 0.35)];
  if (p) for (const d of o.doors) v.keep.push(F0.wbox(d.x0 - 0.3, d.y0, -0.05, d.x1 + 0.3, d.y0 + 1.9, dz));
  return v;
}

function nameFor(b, kind, rng) {
  if (kind === 'konbini') return b.konbini ? b.konbini.name : 'Convenience store';
  if (kind === 'lobby') return rng.pick(COMPANIES) + ' Building';
  if (kind === 'apartment') return null;
  if (kind === 'restaurant') return null; // named by its variant (ramen / izakaya / set meals)
  const list = NAMES[kind];
  return list ? rng.pick(list) : KINDS[kind].label;
}
export function variantName(kind, variant, rng) {
  if (kind === 'restaurant') return rng.pick(NAMES[['ramen', 'izakaya', 'teishoku'][variant] || 'teishoku']);
  if (kind === 'konbini' && variant === 1) return rng.pick(NAMES.minimart);
  return null;
}

// Box minus boxes (all axis aligned): the pieces of `box` outside every hole.
export function carve(box, holes) {
  let parts = [box];
  for (const h of holes) {
    const next = [];
    for (const p of parts) {
      if (!(h.x0 < p.x1 && h.x1 > p.x0 && h.y0 < p.y1 && h.y1 > p.y0 && h.z0 < p.z1 && h.z1 > p.z0)) { next.push(p); continue; }
      const q = { ...p };
      if (h.x0 > q.x0) { next.push({ ...q, x1: h.x0 }); q.x0 = h.x0; }
      if (h.x1 < q.x1) { next.push({ ...q, x0: h.x1 }); q.x1 = h.x1; }
      if (h.z0 > q.z0) { next.push({ ...q, z1: h.z0 }); q.z0 = h.z0; }
      if (h.z1 < q.z1) { next.push({ ...q, z0: h.z1 }); q.z1 = h.z1; }
      if (h.y0 > q.y0) { next.push({ ...q, y1: h.y0 }); q.y0 = h.y0; }
      if (h.y1 < q.y1) { next.push({ ...q, y0: h.y1 }); q.y1 = h.y1; }
    }
    parts = next;
  }
  return parts.filter((p) => p.x1 - p.x0 > 1e-3 && p.y1 - p.y0 > 1e-3 && p.z1 - p.z0 > 1e-3);
}
