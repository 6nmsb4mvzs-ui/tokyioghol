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
import { Frame, isClear } from '../kit.js';
import { L } from '../../gfx/textures.js';
import { RNG } from '../../core/rng.js';
import { COMPANIES } from '../data.js';
import { doorSpot } from '../facade.js';
import { pickTheme, themeName } from './themes.js';

const CURB_T = 0.14;           // pad surface over the pad base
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
export function planVenues(city) {
  city.venues = [];
  for (const b of city.buildings) {
    let v = null;
    try { v = planVenue(b, city); } catch (e) { v = null; }
    if (!v) continue;
    v.id = city.venues.length;
    city.venues.push(v);
    b.venue = v;
  }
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
    }
  }
  return city.venues;
}

// buildings that are not one: yards, car parks, sites, tank farms
const SKIP = { garden: 1, parking: 1, field: 1, shrine: 1, site: 1, skatepark: 1, tanks: 1, boxyard: 1 };

function planVenue(b, city) {
  if (!b.shells.length || !b.lot || b.pad === undefined || SKIP[b.type] || b.towerPark) return null;
  const rng = new RNG(b.seed ^ 0x1e7e5);
  if (b.type === 'apartment' || b.type === 'apaato') return planUnit(b, city, rng) || planDoor(b, city, rng, 'hall');
  if (b.type === 'house') return planDoor(b, city, rng, 'house');
  if (b.type === 'warehouse' || b.type === 'factory') return planDoor(b, city, rng, 'garage');
  const s = b.shells[0], f = s && s.f && s.f[b.front];
  const shut = f && (f.g === L.G_SHUTTER || f.g === L.G_SHUTTER_OLD || f.g === L.G_GRILLE);
  return planFront(b, city, rng) || planDoor(b, city, rng, shut ? 'shutter' : 'door');
}

// the theme's room limits: [minW, minD, maxW, maxD]
function limits(th) {
  const K = KINDS[th.k];
  return [th.min ? th.min[0] : K.minW, th.min ? th.min[1] : K.minD, Math.max(K.maxW, th.min ? th.min[0] : 0), Math.max(K.maxD, th.min ? th.min[1] : 0)];
}

// A storefront venue: the whole painted ground-floor front becomes a real one.
function planFront(b, city, rng) {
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
    else if (g === L.G_LOBBY) slot = b.type === 'dept' ? 'dept' : 'lobby';
    else if (g === L.G_APT_ENTRANCE) slot = 'walkup';
    else return null;
  }
  const F = Frame.forRect(s, b.front);
  const W = F.W, D = F.D;
  const rcMax = s.rc ? Math.max(s.rc[0], s.rc[1], s.rc[2], s.rc[3]) : 0;
  const si = Math.max(0.22, rcMax + 0.12);
  const avail = W - 2 * si, availD = Math.min(D - 0.3 - rcMax, 30);
  const walkOk = (b.floors || 0) >= 3 && !b.fireStair;
  const fit = (th) => { const [mw, md] = limits(th); return avail >= mw && availD >= md && (th.k !== 'walkup' || walkOk) && (th.k !== 'konbini' || b.type === 'konbini'); };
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
  let dx0 = null;
  for (const x of opts) if (x >= rx0 + 0.3 && x + dw <= rx1 - 0.3 && free(x)) { dx0 = x; break; }
  if (dx0 === null) return null;
  const dx1 = dx0 + dw;
  // the ground in front of the door must be at floor level (no climbing into shops)
  if (!levelAt(city, b, F, (dx0 + dx1) / 2, fy)) return null;
  const v = makeVenue(b, s, F, kind, rng, {
    room: { x0: rx0, x1: rx1, z0: -rd, z1: -FRONT_T, y0: fy, y1: cy },
    front: { x0: rx0 - 0.12, x1: rx1 + 0.12, top, style: th.front || frontStyle(kind, f.g, rng) },
    doors: [{ x0: dx0, x1: dx1, y0: fy, h: dh, z: -FRONT_T / 2, kind: doorKind, main: true }],
    plug: { x0: rx0 - 0.14, x1: rx1 + 0.14, y0: -1.5, y1: top - 0.01 },
  });
  if (!v) return null;
  if (kind === 'konbini') v.brand = b.konbini;
  setTheme(v, th, rng);
  return v;
}

// the ground in front of a door at local x must be level with the floor inside
function levelAt(city, b, F, x, fy) {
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
function planDoor(b, city, rng, slot) {
  const s = b.shells[0];
  if (!s || s.y0 > 0.01) return null;
  const f = s.f && s.f[b.front];
  if (!f) return null;
  const F = Frame.forRect(s, b.front);
  const W = F.W, D = F.D;
  const rcMax = s.rc ? Math.max(s.rc[0], s.rc[1], s.rc[2], s.rc[3]) : 0;
  const si = Math.max(0.22, rcMax + 0.12);
  const fy = CURB_T + 0.02;
  // the ground storey: under the first floor (sheds and halls: under the roof)
  const tall = slot === 'garage';
  const gh = tall ? s.y1 - 0.4 : f.g >= 0 && f.gh > 0 ? f.gh : (b.fh || 3);
  // the door
  const dw = slot === 'house' ? 1.0 : slot === 'shutter' ? 0.8 : 0.92;
  const dTop = slot === 'house' ? 2.2 : slot === 'shutter' ? fy + 1.85 : Math.min(fy + 2.1, gh - 0.35);
  const cands = [];
  // (then anywhere else along the front clear of the windows, nearest the middle first)
  const along = [0.5, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9];
  if (slot === 'house') { cands.push(doorSpot(b, s, F, F.W * 0.3, 1.6) + 0.3); for (const q of along) cands.push(doorSpot(b, s, F, F.W * q - 0.8, 1.6) + 0.3); }
  else if (slot === 'shutter' || slot === 'garage') {
    // a wicket door in one of the painted shutter bays (about 4 m each), off its centre
    const nb = Math.max(1, Math.round(W / 4)), bw = W / nb;
    const ks = [...Array(nb).keys()].sort(() => rng.next() - 0.5);
    for (const k of ks) cands.push(k * bw + bw * (slot === 'garage' ? 0.12 : 0.18), k * bw + bw * 0.82 - dw);
  } else {
    cands.push(doorSpot(b, s, F, W * rng.range(0.25, 0.6), dw + 0.3) + 0.15);
    cands.push(si + 0.4, W - si - 0.4 - dw, (W - dw) / 2);
    for (const q of along) cands.push(doorSpot(b, s, F, W * q - (dw + 0.3) / 2, dw + 0.3) + 0.15);
  }
  // level with the street first; then (not for houses behind their garden walls) one a short
  // stoop climbs to
  let dx0 = null, drop = 0;
  for (const pass of slot === 'house' ? [0] : [0, 1]) {
    for (const x of cands) {
      if (x < si + 0.25 || x + dw > W - si - 0.25) continue;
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
  const avail = W - 2 * si, availD = Math.min(D - 0.3 - rcMax, 30);
  const fit = (th) => { const [mw, md] = limits(th); return avail >= mw && availD >= md && th.k !== 'walkup' && th.k !== 'konbini' && th.k !== 'atrium' && (KINDS[th.k].minH || 0) <= gh - fy; };
  const th = pickTheme(slot, b.dt, rng, fit) || pickTheme('door', b.dt, rng, fit);
  if (!th) return null;
  const kind = th.k, K = KINDS[kind];
  const [, , maxW, maxD] = limits(th);
  const rw = Math.min(avail, maxW);
  const rx0 = Math.max(si, Math.min(W - si - rw, dc - rw / 2)), rx1 = rx0 + rw;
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
  if (drop) {
    // the stoop up to the door (drawn with the building's near detail; pad-space heights)
    const st = stoopFor(drop);
    v.stoop = { ...st, x0: dx0 - 0.2, x1: dx1 + 0.2, top: fy, drop };
    v.approach.x = v.F.wx(dc, st.depth + 0.6); v.approach.z = v.F.wz(dc, st.depth + 0.6); v.approach.y -= drop;
    v.keep.push(v.Fp.wbox(dx0 - 0.5, fy - drop, -0.05, dx1 + 0.5, fy + 1.9, st.depth + 0.5));
  }
  setTheme(v, th, rng);
  return v;
}

function setTheme(v, th, rng) {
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

function frontStyle(kind, g, rng) {
  if (kind === 'lobby' || kind === 'atrium' || kind === 'service') return 'curtain';
  if (kind === 'walkup') return 'entrance';
  if (g === L.G_WOODSHOP) return 'wood';
  if (kind === 'bar') return rng.chance(0.6) ? 'solid' : 'wood';
  if (kind === 'club' || kind === 'stage' || kind === 'lounge' || kind === 'parlor' || kind === 'booths') return 'solid';
  if (kind === 'restaurant') return rng.chance(0.5) ? 'wood' : 'glass';
  return 'glass';
}

// An apartment unit behind a door on the open corridor of an apartment block or a walk-up
// (two-storey wooden 'apaato'). The painted steel door of one bay is replaced by a real one.
function planUnit(b, city, rng) {
  const s = b.shells[0];
  if (!b.local || !s) return null;
  const isApt = b.type === 'apartment';
  if (isApt && !b.corrFront) return null;
  const F = Frame.forRect(s, b.front);
  const fh = b.fh;
  const len = F.W;
  const face = s.f[b.front];
  if (!face || face.L !== L.F_APT_CORRIDOR) return null;
  const nb = Math.max(1, Math.round(len / face.bay));
  const bw = len / nb;
  if (bw < 2.4 || F.D < 4.5) return null;
  const th = pickTheme('unit', b.dt, rng);
  if (!th) return null;
  // upper floors only where a stair reaches the corridors; penthouses and roof flats on top
  const reach = isApt ? (b.stairW > 0 && b.floors > 1 ? b.floors - 1 : 0) : 1;
  const topOnly = th.mode === 'penthouse' || th.mode === 'rooftop';
  if (topOnly && (reach < (th.mode === 'penthouse' ? 3 : 1))) return planUnitPlain(b, city, rng, F, s, nb, bw, isApt, reach);
  const floor = topOnly ? reach : isApt ? (reach ? rng.int(1, Math.min(3, reach)) : 0) : (rng.chance(0.6) ? 1 : 0);
  return unitAt(b, s, F, rng, th, floor, nb, bw, isApt);
}
function planUnitPlain(b, city, rng, F, s, nb, bw, isApt, reach) {
  const th = pickTheme('unit', b.dt, rng, (x) => x.mode !== 'penthouse' && x.mode !== 'rooftop');
  if (!th) return null;
  const floor = isApt ? (reach ? rng.int(1, Math.min(3, reach)) : 0) : (rng.chance(0.6) ? 1 : 0);
  return unitAt(b, s, F, rng, th, floor, nb, bw, isApt);
}
function unitAt(b, s, F, rng, th, floor, nb, bw, isApt) {
  const fh = b.fh;
  // a bay away from the stair end
  const k = rng.int(0, Math.max(0, nb - (isApt ? 1 : 2)));
  const x0 = k * bw, x1 = x0 + bw;
  const yb = floor * fh;
  const fy = yb + (floor ? 0.02 : CURB_T + 0.02);
  const cy = yb + fh - 0.25;
  const dx0 = x0 + 0.10 * bw, dx1 = x0 + 0.38 * bw;
  const dh = Math.min(0.828 * fh, cy - fy) - 0.01;
  const rd = Math.min(F.D - 0.3, 9.5);
  const v = makeVenue(b, s, F, 'apartment', rng, {
    room: { x0: x0 + 0.1, x1: x1 - 0.1, z0: -rd, z1: -FRONT_T, y0: fy, y1: cy },
    front: null,
    doors: [{ x0: dx0, x1: dx1, y0: yb, h: dh, z: -FRONT_T / 2, kind: 'swing', main: true, steel: true }],
    plug: { x0: dx0 - 0.005, x1: dx1 + 0.005, y0: yb - 0.02, y1: yb + 0.832 * fh },
  });
  if (!v) return null;
  v.floor = floor;
  v.unit = { bay: k, bw, nb, top: floor === (b.floors || 1) - 1 };
  // (the approach is on the corridor, short of its railing)
  { const d = v.doors[0], dc = (d.x0 + d.x1) / 2; v.approach.x = v.F.wx(dc, 0.65); v.approach.z = v.F.wz(dc, 0.65); }
  setTheme(v, th, rng);
  return v;
}

function makeVenue(b, s, F0, kind, rng, o) {
  const K = KINDS[kind];
  const r = o.room;
  // the venue's frame stands on the pad (planning used the pad-relative one)
  const F = Object.assign(new Frame(F0.ox, F0.oz, F0.yaw, b.pad), { W: F0.W, D: F0.D });
  const v = {
    b, s, F, kind, K, seed: (b.seed ^ 0x5a17) >>> 0, rng,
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
  v.plug = wb(p.x0, p.y0, -0.07, p.x1, p.y1, 0.07);
  const d0 = o.doors[0], dc = (d0.x0 + d0.x1) / 2;
  v.approach = { x: F.wx(dc, 1.3), z: F.wz(dc, 1.3), yaw: F.yaw + Math.PI, y: F.oy + d0.y0 };
  v.inside = { x: F.wx(dc, -1.4), z: F.wz(dc, -1.4) };
  // carve the room and the doorways out of the shell's collider (colliders are in pad space)
  const holes = [F.rect(r.x0, r.z0, r.x1, r.z1)].map((q) => ({ x0: q.x0, z0: q.z0, x1: q.x1, z1: q.z1, y0: r.y0, y1: r.y1 }));
  for (const d of o.doors) {
    const q = F.rect(d.x0, -FRONT_T - 0.05, d.x1, 0.06);
    holes.push({ x0: q.x0, z0: q.z0, x1: q.x1, z1: q.z1, y0: d.y0, y1: d.y0 + d.h });
  }
  const idx = b.cols.findIndex((c) => c.t === 0 && Math.abs(c.x0 - s.x0) < 1e-6 && Math.abs(c.z0 - s.z0) < 1e-6 && Math.abs(c.x1 - s.x1) < 1e-6 && Math.abs(c.z1 - s.z1) < 1e-6 && Math.abs(c.y0 - s.y0) < 1e-6);
  if (idx < 0) return null;
  const parts = carve(b.cols[idx], holes);
  b.cols.splice(idx, 1, ...parts);
  v.holes = holes;          // pad space, for the near detail's own colliders
  v.Fp = F0;                // the same frame over the pad base (pad-space heights)
  // what the near detail and the dressing must keep clear (pad space): the opening and the
  // space in front of the door
  const dz = kind === 'apartment' ? 0.9 : 1.7;
  // (low parts only: awnings and signs above head height stay)
  v.keep = [F0.wbox(p.x0, Math.max(0, p.y0), -0.05, p.x1, Math.min(p.y1, Math.max(0, p.y0) + 2), 0.35)];
  for (const d of o.doors) v.keep.push(F0.wbox(d.x0 - 0.3, d.y0, -0.05, d.x1 + 0.3, d.y0 + 1.9, dz));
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
