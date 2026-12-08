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

const CURB_T = 0.14;           // pad surface over the pad base
export const FRONT_T = 0.16;   // storefront / front wall thickness
const DOOR_H = 2.2;

// what a district's ground-floor shops, eateries and wooden shopfronts turn out to be
const SHOP = {
  neon: [['clothing', 3], ['arcade', 3], ['konbini', 1.2], ['boutique', 1], ['vintage', 1.2]],
  entertainment: [['arcade', 3], ['clothing', 2], ['konbini', 1.2], ['vintage', 1], ['club', 1.5]],
  upscale: [['boutique', 5], ['clothing', 3], ['cafe', 1]],
  alt: [['vintage', 4], ['boutique', 2.5], ['clothing', 1.5], ['club', 1]],
  shotengai: [['vintage', 2], ['konbini', 2], ['clothing', 1.5], ['laundry', 2]],
  oldtown: [['vintage', 3], ['laundry', 1.5], ['konbini', 1.5]],
  mixed: [['konbini', 2], ['clothing', 1.5], ['vintage', 1.5], ['laundry', 1.5], ['boutique', 1]],
  residential: [['laundry', 3], ['konbini', 2.5], ['vintage', 1]],
  suburb: [['laundry', 3], ['konbini', 2.5], ['vintage', 1]],
  seaside: [['laundry', 2], ['konbini', 2], ['vintage', 1], ['cafe', 1]],
  office: [['konbini', 3], ['clothing', 1.5], ['boutique', 1]],
  towers: [['konbini', 3], ['clothing', 1.5], ['boutique', 1]],
  _: [['konbini', 1], ['clothing', 1], ['vintage', 1]],
};
const FOOD = {
  neon: [['bar', 3], ['restaurant', 3], ['club', 1.5], ['cafe', 1.5]],
  entertainment: [['bar', 3.5], ['restaurant', 2], ['club', 2], ['cafe', 1]],
  alt: [['bar', 3], ['cafe', 2.5], ['club', 1.5], ['restaurant', 1.5]],
  upscale: [['cafe', 3], ['restaurant', 2.5], ['bar', 1.5]],
  office: [['cafe', 2.5], ['restaurant', 3]],
  towers: [['cafe', 2.5], ['restaurant', 3]],
  _: [['restaurant', 3], ['cafe', 2], ['bar', 1.5]],
};
const WOOD = [['restaurant', 4], ['bar', 2.5], ['cafe', 1.5], ['vintage', 1]];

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
  return city.venues;
}

function planVenue(b, city) {
  if (!b.shells.length || !b.lot || b.lot.interior || b.pad === undefined) return null;
  const rng = new RNG(b.seed ^ 0x1e7e5);
  const dt = b.dt;
  if (b.type === 'apartment' || b.type === 'apaato') return planUnit(b, city, rng);
  const s = b.shells[0];
  if (s.y0 > 0.01) return null;
  const f = s.f && s.f[b.front];
  if (!f) return null;
  let kind = null, p = 0, top = 0;
  if (b.type === 'konbini') { kind = 'konbini'; p = 0.9; top = 3.3; }
  else {
    if (!(f.g >= 0) || !(f.gh > 2.9)) return null;
    top = f.gh;
    const g = f.g;
    if (g === L.G_SHOP) { kind = rng.weighted(SHOP[dt] || SHOP._); p = 0.5; }
    else if (g === L.G_RESTAURANT) { kind = rng.weighted(FOOD[dt] || FOOD._); p = 0.55; }
    else if (g === L.G_WOODSHOP) { kind = rng.weighted(WOOD); p = 0.5; }
    else if (g === L.G_LOBBY) { kind = b.type === 'dept' ? 'atrium' : 'lobby'; p = b.type === 'dept' ? 0.6 : 0.45; }
    else if (g === L.G_APT_ENTRANCE) { kind = 'walkup'; p = 0.5; }
    else return null;
  }
  if (!rng.chance(p)) return null;
  const F = Frame.forRect(s, b.front);
  const W = F.W, D = F.D;
  // downgrade kinds the shell is too small for
  if (kind === 'club' && (W < 7.4 || D < 10.4)) kind = 'bar';
  if (kind === 'arcade' && (W < 5.4 || D < 8.4)) kind = 'clothing';
  if (kind === 'walkup' && ((b.floors || 0) < 3 || b.fireStair)) return null;
  const K = KINDS[kind];
  const rcMax = s.rc ? Math.max(s.rc[0], s.rc[1], s.rc[2], s.rc[3]) : 0;
  const si = Math.max(0.22, rcMax + 0.12);
  const avail = W - 2 * si;
  if (avail < K.minW) return null;
  const rw = Math.min(avail, K.maxW);
  let rx0 = si;
  if (avail > rw + 0.5) rx0 = si + (kind === 'lobby' || kind === 'atrium' ? (avail - rw) / 2 : rng.pick([0, (avail - rw) / 2, avail - rw]));
  const rx1 = rx0 + rw;
  const rd = Math.min(D - 0.3 - rcMax, K.maxD);
  if (rd < K.minD) return null;
  const fy = CURB_T + 0.02;
  const cy = kind === 'walkup' ? top + (b.fh || 3) - 0.3 : Math.min(top - 0.3, K.ceil);
  if (cy - fy < 2.6) return null;
  // the door: auto doors for konbini and lobbies, otherwise sliding or hinged
  const doorKind = kind === 'konbini' || kind === 'lobby' || kind === 'atrium' ? 'auto2'
    : kind === 'restaurant' || (kind === 'bar' && f.g === L.G_WOODSHOP) || (kind === 'vintage' && f.g === L.G_WOODSHOP) ? (rng.chance(0.5) ? 'slide2' : 'slide')
      : kind === 'cafe' || kind === 'clothing' || kind === 'boutique' || kind === 'vintage' ? (rng.chance(0.75) ? 'swing' : 'slide')
        : kind === 'laundry' || kind === 'arcade' ? 'auto2' : 'swing';
  const dw = doorKind === 'auto2' ? (kind === 'konbini' ? 1.8 : kind === 'lobby' || kind === 'atrium' ? 2.4 : 1.7)
    : doorKind === 'slide2' ? Math.min(1.8, rw - 1) : doorKind === 'slide' ? 0.95 : kind === 'club' ? 1.05 : 0.92;
  if (dw < 0.85) return null;
  const dh = Math.min(DOOR_H + (kind === 'lobby' || kind === 'atrium' ? 0.4 : 0), cy - fy - 0.35, top - 0.5);
  // where the door goes along the front: konbini and lobbies in the middle, shops to one side
  const free = (x0) => isClear(b, F.wbox(x0 - 0.35, 0.2, 0.02, x0 + dw + 0.35, 2.3, 1.6));
  const opts = [];
  const mid = (rx0 + rx1 - dw) / 2;
  if (kind === 'konbini' || kind === 'lobby' || kind === 'atrium' || kind === 'walkup' || rw < 4.6) opts.push(mid);
  else opts.push(rng.chance(0.5) ? rx0 + 0.45 : rx1 - 0.45 - dw, mid);
  opts.push(rx0 + 0.45, rx1 - 0.45 - dw);
  let dx0 = null;
  for (const x of opts) if (x >= rx0 + 0.3 && x + dw <= rx1 - 0.3 && free(x)) { dx0 = x; break; }
  if (dx0 === null) return null;
  const dx1 = dx0 + dw;
  // the ground in front of the door must be at floor level (no climbing into shops)
  const T = city.terrain;
  const gIn = b.pad + fy;
  for (const k of [0.3, 0.8, 1.4]) {
    const gy = T.groundY(F.wx((dx0 + dx1) / 2, k), F.wz((dx0 + dx1) / 2, k));
    if (Math.abs(gy - gIn) > 0.42) return null;
  }
  const v = makeVenue(b, s, F, kind, rng, {
    room: { x0: rx0, x1: rx1, z0: -rd, z1: -FRONT_T, y0: fy, y1: cy },
    front: { x0: rx0 - 0.12, x1: rx1 + 0.12, top, style: frontStyle(kind, f.g, rng) },
    doors: [{ x0: dx0, x1: dx1, y0: fy, h: dh, z: -FRONT_T / 2, kind: doorKind, main: true }],
    plug: { x0: rx0 - 0.14, x1: rx1 + 0.14, y0: -1.5, y1: top - 0.01 },
  });
  if (kind === 'konbini') v.brand = b.konbini;
  return v;
}

function frontStyle(kind, g, rng) {
  if (kind === 'lobby' || kind === 'atrium') return 'curtain';
  if (kind === 'walkup') return 'entrance';
  if (g === L.G_WOODSHOP) return 'wood';
  if (kind === 'bar') return rng.chance(0.6) ? 'solid' : 'wood';
  if (kind === 'club') return 'solid';
  if (kind === 'restaurant') return rng.chance(0.5) ? 'wood' : 'glass';
  return 'glass';
}

// An apartment unit behind a door on the open corridor of an apartment block or a walk-up
// (two-storey wooden 'apaato'). The painted steel door of one bay is replaced by a real one.
function planUnit(b, city, rng) {
  const s = b.shells[0];
  if (!b.local || !s || !rng.chance(0.35)) return null;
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
  // upper floors only where a stair reaches the corridors
  const floor = isApt ? (b.stairW > 0 && b.floors > 1 ? rng.int(1, Math.min(3, b.floors - 1)) : 0) : (rng.chance(0.6) ? 1 : 0);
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
  v.floor = floor;
  v.unit = { bay: k, bw, nb };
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
