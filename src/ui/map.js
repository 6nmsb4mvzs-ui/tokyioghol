// The city map (the phone draws its own maps from the same picture and places).
//
// The ground (land, water, streets, blocks, buildings, parks) is one quiet picture, painted once
// for the whole city and again, sharper, for the part one looks at close up. The lines of the
// trains, the underground, the trams and the buses go on top of it live (maplines.js), then the
// places, at a constant size on screen: how much is shown depends on the zoom, and marks that would
// overlap give way to the more important ones. The sidebar finds places, switches the layers (a
// line goes with its stops), and shows the picked place: what it is, where, how far, the next
// departures, and the buttons to travel there or set a waypoint (shown on the phone).
import { WORLD } from '../world/data.js';
import { SCRAMBLE } from '../world/layout.js';
import { FIELD } from '../world/geo.js';
import { shaped, outlineOf } from '../world/section.js';
import { KINDS } from '../world/interiors/plan.js';
import { iconPath } from './icons.js';
import { MapLines } from './maplines.js';

const MX0 = WORLD.x0, MZ0 = WORLD.z0, MW = WORLD.x1 - WORLD.x0, MH = WORLD.z1 - WORLD.z0, MS = 0.7; // map px per metre
const $ = (id) => document.getElementById(id);
const esc = (t) => String(t == null ? '' : t).replace(/[<>"]/g, '').replace(/&/g, '&amp;');
const LOOP = { name: 'Loop Line', jp: '環状線', color: '#6abf3a' };
// the ground: near one tone, so that what lies on it can be read
export const GROUND = { water: '#17262e', land: '#1c1b17', street: '#302e28', main: '#454239', block: '#23211d', temple: '#28241c', park: '#1d2b20', tree: '#26392a', path: '#3b4034', beach: '#3a3629', shore: '#292721', pier: '#38352c', house: [43, 41, 36] };

// the layers, in the order they give way to each other (first wins)
export const LAYERS = [
  { id: 'home', name: 'Home and cars', icon: 'home', col: '#ff4f9a', on: true, set: 1 },
  { id: 'station', name: 'Trains', icon: 'train', col: '#f1ede4', on: true, set: 0 },
  { id: 'metro', name: 'Underground', icon: 'metro', col: '#c9b2ea', on: true, set: 0 },
  { id: 'tram', name: 'Trams', icon: 'tram', col: '#e0876b', on: true, set: 0 },
  { id: 'landmark', name: 'Landmarks', icon: 'landmark', col: '#e6c388', on: true, set: 1 },
  { id: 'club', name: 'Clubs', icon: 'club', col: '#e566a8', on: true, set: 2 },
  { id: 'bar', name: 'Bars', icon: 'bar', col: '#ab8fdc', on: true, set: 2 },
  { id: 'arcade', name: 'Game centres', icon: 'arcade', col: '#62bcd6', on: true, set: 2 },
  { id: 'konbini', name: 'Convenience stores', icon: 'konbini', col: '#74c890', on: true, set: 2 },
  { id: 'cafe', name: 'Cafés', icon: 'cafe', col: '#cfa57b', on: false, set: 2 },
  { id: 'food', name: 'Restaurants', icon: 'restaurant', col: '#e0935f', on: false, set: 2 },
  { id: 'shop', name: 'Shops', icon: 'shop', col: '#dfbf62', on: false, set: 2 },
  { id: 'fun', name: 'Entertainment', icon: 'dance', col: '#de7f8b', on: false, set: 2 },
  { id: 'cars', name: 'Car dealers and workshops', icon: 'car', col: '#df9455', on: true, set: 2 },
  { id: 'service', name: 'Services', icon: 'pin', col: '#8fc3b4', on: false, set: 2 },
  { id: 'laundry', name: 'Coin laundries', icon: 'laundry', col: '#97a9c1', on: false, set: 2 },
  { id: 'bus', name: 'Buses', icon: 'bus', col: '#6f9fd0', on: false, set: 0 },
  { id: 'district', name: 'Area names', icon: 'map', col: '#b8b3a6', on: true, set: 1 },
];
const LAYER = Object.fromEntries(LAYERS.map((l, i) => [l.id, Object.assign(l, { rank: i })]));
const VENUE_LAYER = {
  bar: 'bar', club: 'club', konbini: 'konbini', restaurant: 'food', cafe: 'cafe', clothing: 'shop', vintage: 'shop', boutique: 'shop', arcade: 'arcade', laundry: 'laundry',
  store: 'shop', food: 'food', booths: 'fun', parlor: 'fun', stage: 'fun', lounge: 'fun', gallery: 'fun', salon: 'service', clinic: 'service', gym: 'service', service: 'service',
};
export class CityMap {
  constructor(hud) {
    this.hud = hud; this.g = hud.g;
    this.view = { x: 0, z: 0, zoom: 0.45 };
    this.big = $('mapcanvas'); this.bigCtx = this.big.getContext('2d');
    this.layerOn = {};
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem('tn-map-layers') || '{}'); } catch (e) { saved = {}; }
    for (const l of LAYERS) this.layerOn[l.id] = l.id in saved ? !!saved[l.id] : l.on;
    this.sel = null; this.hover = null; this.waypoint = null;
    this.drawn = [];
    this.badges = {};
  }

  // ------------------------------------------------------------------ the ground
  bake(city) {
    this.city = city;
    // land, shore and water from the fields (the water again on top, so blocks reaching into
    // the sea are masked)
    const F = city.geo.F, N = FIELD.nx * FIELD.nz, rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const base = new ImageData(FIELD.nx, FIELD.nz), top = new ImageData(FIELD.nx, FIELD.nz), C = { water: rgb(GROUND.water), land: rgb(GROUND.land), beach: rgb(GROUND.beach), shore: rgb(GROUND.shore) };
    const put = (img, k, q, a = 255) => { const o = k * 4; img.data[o] = q[0]; img.data[o + 1] = q[1]; img.data[o + 2] = q[2]; img.data[o + 3] = a; };
    for (let k = 0; k < N; k++) {
      const cs = F.coastSD[k] / 32, ws = F.waterSD[k] / 32, t = F.coastT[k];
      // (the edge of the water is where the picture of the water fades out: round, not in steps)
      put(top, k, C.water, 0);
      if (cs < 0 || ws < 0) { put(base, k, C.water); put(top, k, C.water); continue; }
      const W = t === 3 ? 46 : t === 2 ? 16 : t === 5 ? 11 : t === 4 ? 7 : 8;
      if (cs < W) { const q = t === 3 && cs < W - 5 ? C.beach : C.shore; put(base, k, q); put(top, k, q); continue; }
      put(base, k, C.land);
    }
    const mk = (img) => { const cv = document.createElement('canvas'); cv.width = FIELD.nx; cv.height = FIELD.nz; cv.getContext('2d').putImageData(img, 0, 0); return cv; };
    this.fields = [mk(base), mk(top)];
    const c = document.createElement('canvas'); c.width = Math.round(MW * MS); c.height = Math.round(MH * MS);
    this.paint(c.getContext('2d'), { x0: MX0, z0: MZ0, x1: MX0 + MW, z1: MZ0 + MH }, MS);
    this.img = c; this.lines = new MapLines(city); this.tile = null;
    this.buildPlaces(city);
  }
  // the ground of the region R into a canvas, s pixels per metre
  paint(x, R, s) {
    const city = this.city, geo = city.geo, G = GROUND, [base, top] = this.fields, px = 1 / s;
    const inR = (x0, z0, x1, z1) => x1 > R.x0 && x0 < R.x1 && z1 > R.z0 && z0 < R.z1, box = (b, col) => { if (!inR(b.x0, b.z0, b.x1, b.z1)) return; x.fillStyle = col; x.fillRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0); };
    const trace = (pts, off, nrm) => { x.beginPath(); pts.forEach((p, i) => { const a = p[0] + (off && nrm ? nrm[i].nx * off : 0), b = p[1] + (off && nrm ? nrm[i].nz * off : 0); if (i) x.lineTo(a, b); else x.moveTo(a, b); }); };
    x.save(); x.fillStyle = G.water; x.fillRect(0, 0, x.canvas.width, x.canvas.height);
    x.setTransform(s, 0, 0, s, -R.x0 * s, -R.z0 * s); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.lineJoin = x.lineCap = 'round';
    x.drawImage(base, FIELD.x0, FIELD.z0, FIELD.w, FIELD.h);
    // streets, then the blocks between them, then what stands and grows on them
    for (const r of city.roads) box(r, r.kind === 'arterial' ? G.main : G.street);
    for (const b of city.blocks) box(b, b.type === 'park' || b.type === 'pocketpark' ? G.park : b.type === 'temple' ? G.temple : G.block);
    for (const P of city.parks || []) {
      const M = P.map, way = (q, w) => { x.lineWidth = Math.max(px, w); trace(q.pts); if (q.closed) x.closePath(); x.stroke(); };
      x.fillStyle = G.tree; for (const t of P.trees) if (inR(t[0] - 3, t[1] - 3, t[0] + 3, t[1] + 3)) { x.beginPath(); x.arc(t[0], t[1], 2.6, 0, 7); x.fill(); }
      x.strokeStyle = G.water; for (const q of M.streams) way(q, q.w + 0.6);
      x.fillStyle = G.water; for (const q of M.ponds) { trace(q.poly); x.closePath(); x.fill(); }
      x.strokeStyle = G.path; for (const q of M.paths) way(q, q.w);
    }
    for (const v of city.verges) box(v, G.park);
    for (const b of city.buildings) for (const h of b.shells) {
      if (!inR(h.x0, h.z0, h.x1, h.z1)) continue; const l = Math.min(1, h.y1 / 140) * 26, [r, g, q] = G.house;
      x.fillStyle = `rgb(${r + l | 0},${g + l | 0},${q + l * 0.92 | 0})`; if (shaped(h) && h.x1 - h.x0 > 3 * px) { trace(outlineOf(h, 0, h.y0).map((p) => [p.x, p.z])); x.closePath(); x.fill(); } else x.fillRect(h.x0, h.z0, Math.max(px, h.x1 - h.x0), Math.max(px, h.z1 - h.z0));
    }
    x.drawImage(top, FIELD.x0, FIELD.z0, FIELD.w, FIELD.h);
    for (const b of city.bridges) box(b, G.street);
    x.lineCap = 'butt';
    for (const w of geo.ways) if (w.kind === 'road') { x.strokeStyle = G.main; x.lineWidth = w.w + 2 * w.sw; trace(w.pts, w.offset, w.nrm); x.stroke(); }
    x.strokeStyle = G.pier; x.lineWidth = 4.5; for (const p of city.piers || []) { x.beginPath(); x.moveTo(p.sx, p.sz); x.lineTo(p.ex, p.ez); x.stroke(); }
    // the goods line: two thin rails
    for (const l of city.lines) if (/Freight/.test(l.name)) { x.strokeStyle = G.main; x.lineWidth = Math.max(px, 3); trace(l.pts); x.stroke(); }
    x.restore();
  }
  // the ground under a view (the middle, pixels per metre, size in pixels): the picture of the whole
  // city from afar, a sharp one of the surroundings close up
  ground(x, vx, vz, k, W, H) {
    const w = W / k, h = H / k; let img = this.img, R = { x0: MX0, z0: MZ0, s: MS };
    if (k > MS * 1.25) {
      const T = this.tile, s = Math.min(k, 4.2);
      if (!T || T.s < s * 0.7 || T.s > s * 1.5 || vx - w / 2 < T.x0 || vx + w / 2 > T.x1 || vz - h / 2 < T.z0 || vz + h / 2 > T.z1) {
        const f = Math.min(1.7, 4096 / (w * s), 4096 / (h * s)), c = T ? T.c : document.createElement('canvas'), q = { c, s, x0: vx - (w * f) / 2, x1: vx + (w * f) / 2, z0: vz - (h * f) / 2, z1: vz + (h * f) / 2 };
        c.width = Math.ceil(w * f * s); c.height = Math.ceil(h * f * s); this.paint(c.getContext('2d'), q, s); this.tile = q;
      }
      img = this.tile.c; R = this.tile;
    }
    const q = k / R.s; x.fillStyle = GROUND.water; x.fillRect(0, 0, W, H); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(img, W / 2 + (R.x0 - vx) * k, H / 2 + (R.z0 - vz) * k, img.width * q, img.height * q);
  }

  // ------------------------------------------------------------------ the places
  buildPlaces(city) {
    const P = [];
    // stations: one place per interchange, with every line calling there
    for (const s of city.allStations) {
      const ln = s.line === 'loop' ? LOOP : { name: s.lineRef ? s.lineRef.name : 'Line', jp: s.lineRef ? s.lineRef.jp : '', color: (s.lineRef && s.lineRef.color) || '#e8803a' };
      const m = P.find((q) => q.short === s.name || Math.hypot(q.x - s.x, q.z - s.z) < 110);
      if (m) { if (!m.lines.some((l) => l.name === ln.name)) m.lines.push(ln); m.pts.push({ x: s.x, z: s.z }); continue; }
      P.push({ layer: 'station', icon: 'train', name: s.name + ' Station', short: s.name, jp: s.jp ? s.jp + '駅' : '', kind: 'Station', x: s.x, z: s.z, lines: [ln], pts: [{ x: s.x, z: s.z }] });
    }
    const T = city.transit;
    if (T) for (const q of T.busStops) {
      const nm = q.name || {};
      P.push({ layer: 'bus', icon: 'bus', name: (nm.name || 'Bus stop'), short: nm.name, jp: nm.jp || '', kind: 'Bus stop', x: q.x, z: q.z, bus: true });
    }
    // tram stops: one place where two lines cross
    for (const q of city.tram ? city.tram.stops : []) {
      const ln = { name: 'Tram ' + q.line.code, color: q.line.color }, m = P.find((o) => o.tram && o.short === q.name.name && Math.hypot(o.x - q.x, o.z - q.z) < 90);
      if (m) { m.lines.push(ln); m.pts.push(q); continue; }
      P.push({ layer: 'tram', icon: 'tram', name: q.name.name, short: q.name.name, jp: q.name.jp, kind: 'Tram stop', x: q.x, z: q.z, tram: true, lines: [ln], pts: [q] });
    }
    // the underground's stations, with the stairs down to them (where two lines meet: one place)
    for (const q of city.metro ? city.metro.stations : []) {
      const ln = { name: q.line.name, color: q.line.color, code: q.line.code }, ent = q.ent.map((e) => ({ x: e.F.wx(-1.6, 0), z: e.F.wz(-1.6, 0), n: e.n + 1, col: q.line.color })), m = P.find((o) => o.layer === 'metro' && o.short === q.name.name);
      if (m) { m.lines.push(ln); m.pts.push({ x: q.x, z: q.z }); m.ent.push(...ent); continue; }
      P.push({ layer: 'metro', icon: 'metro', name: q.name.name, short: q.name.name, jp: q.name.jp + '駅', kind: 'Underground station', x: q.x, z: q.z, lines: [ln], pts: [{ x: q.x, z: q.z }], ent, named: true });
    }
    // landmarks
    const lm = (wx, wz, name, jp) => P.push({ layer: 'landmark', icon: 'landmark', name, short: name, jp, kind: 'Landmark', x: wx, z: wz });
    for (const sp of city.specials) {
      const b = sp.block, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
      if (sp.kind === 'yoyogi') lm(cx, b.z0 + 80, 'Forest Shrine', '神宮');
      if (sp.kind === 'shiba') lm(b.x1 - 124, b.z0 + 144, 'Radio Tower', 'タワー');
      if (sp.kind === 'asakusa') lm(cx + 12, cz, 'Old Temple', '寺');
    }
    const I = city.geo.islets;
    if (I && I.lighthouse) lm(I.lighthouse.x, I.lighthouse.z, 'Lighthouse', '灯台');
    if (I && I.benten) lm(I.benten.x, I.benten.z, 'Benten Shrine', '弁天');
    const bay = city.roads.find((r) => r.seaBridge);
    if (bay) lm((bay.x0 + bay.x1) / 2, bay.c, 'Bay Bridge', 'ベイブリッジ');
    lm(SCRAMBLE.x, SCRAMBLE.z, 'Scramble Crossing', 'スクランブル交差点');
    // the venues that can be walked into
    for (const v of city.venues) {
      const wk = v.theme && v.theme.id === 'carworkshop', layer = wk ? 'cars' : VENUE_LAYER[v.kind];
      if (!layer || v.broken) continue;
      const a = v.approach || v.box, K = KINDS[v.kind] || {};
      const vx = a.x !== undefined ? a.x : (a.x0 + a.x1) / 2, vz = a.z !== undefined ? a.z : (a.z0 + a.z1) / 2;
      const T = v.theme || {}, kl = T.label || K.label || v.kind;
      P.push({ layer, icon: wk ? 'wrench' : LAYER[layer].icon, name: v.name || kl, short: v.name || '', jp: T.jp || K.jp || '', kind: kl, x: vx, z: vz, venue: v, named: !!v.name });
    }
    if (city.carLots) for (const q of city.carLots.dealers) P.push({ layer: 'cars', icon: 'car', name: q.name, short: q.name, jp: '自動車販売', kind: 'Car dealer', x: q.x, z: q.z, named: true });
    // where the player lives
    if (city.home) { const h = city.home, a = h.entrance.approach; this.home = { layer: 'home', icon: 'home', name: 'Home', short: 'Home', jp: '自宅', kind: `Your apartment, floor ${h.floor + 1}`, x: a.x, z: a.z, venue: h.entrance, named: true }; P.push(this.home); }
    for (const d of city.districts) P.push({ layer: 'district', name: d.name, short: d.name, jp: d.jp, kind: 'Area', x: d.x, z: d.z, district: d });
    // every stop sits on its lines as they are drawn
    const K = { station: 'rail', metro: 'metro', tram: 'tram', bus: 'bus' };
    for (const p of P) if (K[p.layer]) p.hooks = this.lines.hook(K[p.layer], p.lines ? p.lines.map((l) => l.name) : null, p.x, p.z);
    // an interchange whose other line calls round the corner has a second mark there
    for (const p of P) if (p.layer === 'station') for (const q of p.pts) { const h = Math.hypot(q.x - p.x, q.z - p.z) > 90 ? this.lines.hook('rail', p.lines.map((l) => l.name), q.x, q.z).filter(([l]) => !p.hooks.some((o) => o[0] === l)) : []; if (h.length) (p.more || (p.more = [])).push(h); }
    this.places = P;
    // a coarse grid for the lookups near a place
    this.grid = new Map();
    for (const p of P) {
      if (p.layer === 'district') continue;
      const k = Math.floor(p.x / 100) + ',' + Math.floor(p.z / 100);
      if (!this.grid.has(k)) this.grid.set(k, []);
      this.grid.get(k).push(p);
    }
    this.counts = {};
    for (const p of P) this.counts[p.layer] = (this.counts[p.layer] || 0) + 1;
    this.byRank = P.filter((p) => p.layer !== 'district').sort((a, b) => LAYER[a.layer].rank - LAYER[b.layer].rank || (b.named ? 1 : 0) - (a.named ? 1 : 0));
  }
  near(x, z, r, fn) {
    const c0 = Math.floor((x - r) / 100), c1 = Math.floor((x + r) / 100), r0 = Math.floor((z - r) / 100), r1 = Math.floor((z + r) / 100);
    for (let i = c0; i <= c1; i++) for (let j = r0; j <= r1; j++) {
      const L = this.grid.get(i + ',' + j);
      if (L) for (const p of L) if (Math.abs(p.x - x) < r && Math.abs(p.z - z) < r) fn(p);
    }
  }

  // a round badge for a layer, drawn once per size
  badge(layer, r, dpr) {
    const key = layer + r + ':' + dpr;
    if (this.badges[key]) return this.badges[key];
    const L = LAYER[layer], s = Math.ceil((r + 2) * 2 * dpr), cv = document.createElement('canvas');
    cv.width = cv.height = s;
    const x = cv.getContext('2d');
    x.translate(s / 2, s / 2); x.scale(dpr, dpr);
    x.beginPath(); x.arc(0, 0, r, 0, Math.PI * 2);
    x.fillStyle = L.col; x.fill();
    x.lineWidth = 1.5; x.strokeStyle = 'rgba(16,15,12,0.92)'; x.stroke();
    const k = (r * 1.25) / 24;
    x.save(); x.translate(-12 * k, -12 * k); x.scale(k, k);
    x.lineWidth = 2.3; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#10131c';
    x.stroke(iconPath(L.icon));
    x.restore();
    return (this.badges[key] = cv);
  }

  // ------------------------------------------------------------------ the big map
  draw() {
    const c = this.big, r = c.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (c.width !== Math.round(r.width * dpr) || c.height !== Math.round(r.height * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
    const x = this.bigCtx, v = this.view, W = c.width, H = c.height;
    x.setTransform(1, 0, 0, 1, 0, 0);
    const s = v.zoom * dpr, k = MS * s;
    this.ground(x, v.x, v.z, k, W, H);
    const toS = (wx, wz) => [W / 2 + (wx - v.x) * k, H / 2 + (wz - v.z) * k];
    const on = this.layerOn, z = v.zoom;
    const font = (w, px) => `${w} ${px * dpr}px -apple-system, "Helvetica Neue", "Hiragino Sans", sans-serif`;
    // two occupancy grids: marks and lines, and the names
    const cell = 10 * dpr, occ = new Map(), locc = new Set(), rails = new Set(), key = (i, j) => i * 9973 + j;
    const cells = (x0, y0, x1, y1, fn) => {
      for (let i = Math.floor(x0 / cell); i <= Math.floor(x1 / cell); i++) for (let j = Math.floor(y0 / cell); j <= Math.floor(y1 / cell); j++) if (fn(key(i, j))) return true;
      return false;
    };
    // (a name may sit on its own mark's cells; tidy: clear of the lines too)
    const free = (x0, y0, x1, y1, self, tidy) => !cells(x0, y0, x1, y1, (q) => locc.has(q) || (occ.has(q) && occ.get(q) !== self) || (tidy && rails.has(q)));
    const take = (x0, y0, x1, y1, p) => cells(x0, y0, x1, y1, (q) => { if (!occ.has(q)) occ.set(q, p); });
    const takeL = (x0, y0, x1, y1) => cells(x0, y0, x1, y1, (q) => { locc.add(q); });
    // the lines; the ones of a picked stop stand out
    const sp = this.sel, focus = sp && sp.hooks && sp.hooks.length ? new Set([...sp.hooks, ...(sp.more || []).flat()].map((h) => h[0])) : null, reach = Math.max(W, H) / 2 / k + 40, wide = dpr * (z < 0.3 ? 0.8 : 1);
    this.lines.draw(x, { at: toS, zoom: z, w: wide, x: v.x, z: v.z, r: reach, on: (l) => on[l], focus, cells: (px, py) => rails.add(key(Math.floor(px / cell), Math.floor(py / cell))) });
    // the trains, trams and buses where they are now, close up
    const TR = this.g.transit;
    if (TR && z >= 0.9) {
      x.lineCap = 'round';
      for (const q of TR.vehicles) {
        if (!q.head) continue;
        const [ax, ay] = toS(q.head.x, q.head.z), [bx, by] = toS(q.tail.x, q.tail.z);
        if (Math.max(ax, bx) < -20 || Math.min(ax, bx) > W + 20 || Math.max(ay, by) < -20 || Math.min(ay, by) > H + 20) continue;
        if (!on[{ bus: 'bus', tram: 'tram', metro: 'metro' }[q.route.kind] || 'station']) continue;
        const d = Math.hypot(bx - ax, by - ay) || 1, l = Math.min(d, 13 * dpr) / d, cx = ax + (bx - ax) * l, cy = ay + (by - ay) * l;
        for (const [col, w] of [['rgba(16,15,12,0.9)', 7], ['#f1ede4', 3.4]]) { x.strokeStyle = col; x.lineWidth = w * dpr; x.beginPath(); x.moveTo(ax, ay); x.lineTo(cx, cy); x.stroke(); }
      }
    }
    const spot = (p) => (p.hooks && p.hooks.length ? this.lines.mid(p.hooks, toS, z, wide) : toS(p.x, p.z));
    // the places, most important first; a badge needs room, else it becomes a dot
    const drawn = this.drawn; drawn.length = 0;
    const dots = new Map(), labels = [], stops = [];
    const tierB = z >= 1.15, tierL = z >= 1.7, far = z < 0.6;
    if (on.home && !far) for (const p of this.owned()) { const [sx, sy] = toS(p.x, p.z); take(sx - 12 * dpr, sy - 12 * dpr, sx + 12 * dpr, sy + 12 * dpr, p); drawn.push({ p, x: sx, y: sy, r: 13 * dpr }); if (z >= 1) labels.push({ p, x: sx, y: sy, r: 13 * dpr }); }
    for (const p of this.byRank) {
      if (!on[p.layer]) continue;
      const L = p.layer, stop = p.hooks && p.hooks.length;
      // zoomed out: the stations, the landmarks and one's home only
      if (far && L !== 'metro' && L !== 'station' && L !== 'landmark' && L !== 'home') continue;
      if ((L === 'tram' && z < 0.75) || (L === 'bus' && z < 1)) continue;
      const [sx, sy] = spot(p);
      if (sx < -30 || sx > W + 30 || sy < -30 || sy > H + 30) continue;
      if (L === 'home') { take(sx - 17 * dpr, sy - 40 * dpr, sx + 17 * dpr, sy + 4 * dpr, p); drawn.push({ p, x: sx, y: sy - 21 * dpr, r: 20 * dpr }); labels.unshift({ p, x: sx, y: sy, r: 1 * dpr, big: true, force: true }); continue; }
      if (stop) {
        const R = this.stopSize(p, z) * dpr, quiet = focus && !p.hooks.some((h) => focus.has(h[0]));
        // two kinds of stations in one spot: one mark
        if (stops.some((q) => Math.hypot(q.x - sx, q.y - sy) < q.R + R + 1 * dpr)) continue;
        if (L === 'metro' && z >= 1.5) this.stairs(x, p, toS, Math.min(5, 1.5 + z) * dpr);
        x.globalAlpha = quiet ? 0.35 : 1; this.link(x, p, sx, sy, R, toS, z, wide); this.stop(x, sx, sy, R, p, dpr); x.globalAlpha = 1;
        stops.push({ x: sx, y: sy, R }); take(sx - R, sy - R, sx + R, sy + R, p); drawn.push({ p, x: sx, y: sy, r: R + 4 * dpr });
        if (!quiet && (L === 'station' ? z >= 0.24 : L === 'metro' ? z >= 0.6 : z >= 1.4)) labels.push({ p, x: sx, y: sy, r: R, big: L === 'station', side: true });
        continue;
      }
      const R = (L === 'landmark' ? 8 : 7.5) * dpr, air = Math.max(0, 1.9 - z) * 12 * dpr;
      if ((tierB || L === 'landmark') && free(sx - R - air, sy - R - air, sx + R + air, sy + R + air)) {
        const b = this.badge(L, R / dpr, dpr);
        x.drawImage(b, sx - b.width / 2, sy - b.height / 2);
        take(sx - R, sy - R, sx + R, sy + R, p);
        drawn.push({ p, x: sx, y: sy, r: R + 2 * dpr });
        if ((L === 'landmark' && z >= 0.3) || (tierL && p.named)) labels.push({ p, x: sx, y: sy, r: R });
      } else if (!far) {
        // (never two dots on top of each other)
        const q = key(Math.floor(sx / (9 * dpr)), Math.floor(sy / (9 * dpr))); if (dots.has(q)) continue;
        dots.set(q, [sx, sy, LAYER[L].col]); drawn.push({ p, x: sx, y: sy, r: 4 * dpr, dot: true });
      }
    }
    x.globalAlpha = 0.8;
    for (const [dx, dy, col] of dots.values()) { if (occ.has(key(Math.floor(dx / cell), Math.floor(dy / cell)))) continue; x.fillStyle = col; x.beginPath(); x.arc(dx, dy, (tierB ? 1.9 : 2.3) * dpr, 0, 7); x.fill(); }
    x.globalAlpha = 1;
    // the picked place is always named
    if (sp && sp.layer && sp.layer !== 'district' && !sp.point) {
      const [sx, sy] = spot(sp);
      labels.unshift({ p: sp, x: sx, y: sy, r: 14 * dpr, big: sp.layer === 'station', force: true });
    }
    // names where there is room: under the mark, or beside it and clear of the lines
    x.textBaseline = 'middle'; x.lineJoin = 'round';
    const shown = new Set();
    for (const l of labels) {
      if (shown.has(l.p)) continue;
      const t = l.big ? l.p.short || l.p.name : l.p.name;
      x.font = font(l.big ? 600 : 500, l.big ? 12 : 11);
      const tw = x.measureText(t).width, th = (l.big ? 14 : 13) * dpr, g = 3 * dpr;
      const spots = [[l.x - tw / 2, l.y + l.r + g], [l.x + l.r + g * 1.5, l.y - th / 2], [l.x - l.r - g * 1.5 - tw, l.y - th / 2], [l.x - tw / 2, l.y - l.r - g - th]];
      let at = null;
      if (l.side) at = spots.find(([a, b]) => free(a, b, a + tw, b + th, l.p, true)) || (l.big ? spots.find(([a, b]) => free(a, b, a + tw, b + th, l.p)) : null); else if (l.force || free(spots[0][0], spots[0][1], spots[0][0] + tw, spots[0][1] + th, l.p)) at = spots[0];
      if (!at) continue;
      shown.add(l.p); takeL(at[0], at[1], at[0] + tw, at[1] + th);
      x.textAlign = 'left'; x.lineWidth = 3 * dpr; x.strokeStyle = 'rgba(16,15,12,0.92)'; x.strokeText(t, at[0], at[1] + th / 2);
      x.fillStyle = l.big || l.side ? '#f1ede4' : LAYER[l.p.layer] ? LAYER[l.p.layer].col : '#f1ede4'; x.fillText(t, at[0], at[1] + th / 2);
    }
    x.textAlign = 'center';
    // the area names where nothing else is: big and faint zoomed out, gone close up
    if (on.district && z < 1.6) {
      const a = 0.55 * (z < 0.9 ? 1 : (1.6 - z) / 0.7);
      for (const p of this.places) {
        if (p.layer !== 'district') continue;
        const [sx, sy] = toS(p.x, p.z);
        if (sx < -100 || sx > W + 100 || sy < -40 || sy > H + 40) continue;
        x.font = font(500, 11.5);
        const t = p.name, tw = x.measureText(t).width, th = 16 * dpr;
        if (!free(sx - tw / 2, sy - 8 * dpr, sx + tw / 2, sy - 8 * dpr + th, null, true)) continue;
        takeL(sx - tw / 2, sy - 8 * dpr, sx + tw / 2, sy - 8 * dpr + th);
        x.textBaseline = 'middle';
        x.lineWidth = 3 * dpr; x.strokeStyle = `rgba(16,15,12,${a})`;
        x.strokeText(t, sx, sy); x.fillStyle = `rgba(241,237,228,${a})`; x.fillText(t, sx, sy);
      }
    }
    if (on.home && this.home) { const [hx, hy] = toS(this.home.x, this.home.z); this.homeMark(x, hx, hy, dpr); }
    if (on.home && !far) for (const q of this.owned()) { const [cx, cy] = toS(q.x, q.z); this.carMark(x, cx, cy, 11 * dpr, q.own.col); }
    // the waypoint, with a line from the player where no way is drawn
    const pl = this.g.player.pos, [px, py] = toS(pl.x, pl.z);
    if (this.waypoint) {
      const [wx, wy] = toS(this.waypoint.x, this.waypoint.z);
      if (!this.way) { x.setLineDash([2 * dpr, 7 * dpr]); x.lineCap = 'round'; x.strokeStyle = 'rgba(255,214,90,0.8)'; x.lineWidth = 2.4 * dpr; x.beginPath(); x.moveTo(px, py); x.lineTo(wx, wy); x.stroke(); x.setLineDash([]); }
      this.pin(x, wx, wy, dpr, '#ffd65a');
    }
    if (this.way) this.path(x, this.way, toS, 4 * dpr);
    // where the story goes on
    for (const q of [...(this.goals || []), ...(this.goal ? [this.goal] : [])]) { const [gx, gy] = toS(q.x, q.z); this.pin(x, gx, gy, dpr * 1.25, '#ffb52e'); }
    // what is picked
    if (sp) {
      const [sx, sy] = spot(sp);
      x.strokeStyle = '#f1ede4'; x.lineWidth = 2 * dpr;
      x.beginPath(); x.arc(sx, sy, 14 * dpr, 0, Math.PI * 2); x.stroke();
      if (!sp.layer && !sp.own) this.pin(x, sx, sy, dpr, '#ffffff');
    }
    if (this.hover && this.hover !== sp) {
      const [hx, hy] = spot(this.hover);
      x.strokeStyle = 'rgba(241,237,228,0.7)'; x.lineWidth = 1.6 * dpr;
      x.beginPath(); x.arc(hx, hy, 12 * dpr, 0, Math.PI * 2); x.stroke();
    }
    // the player: an arrow the way they face
    x.save(); x.translate(px, py); x.rotate(Math.PI - this.g.player.facing); x.scale(1.25, 1.25);
    x.fillStyle = '#4aa8ff'; x.strokeStyle = '#fff'; x.lineWidth = 2 * dpr;
    x.beginPath(); x.moveTo(0, -11 * dpr); x.lineTo(8 * dpr, 9 * dpr); x.lineTo(0, 4 * dpr); x.lineTo(-8 * dpr, 9 * dpr); x.closePath(); x.fill(); x.stroke();
    x.restore();
  }
  // how big a stop is drawn (css pixels), by its kind and the zoom
  stopSize(p, z) {
    const u = Math.min(1, Math.max(0, (z - 0.25) / 1.1)), many = p.lines && p.lines.length > 1 ? 1 : 0;
    return p.layer === 'station' ? 4.2 + 2.8 * u + many : p.layer === 'metro' ? 3 + 2.8 * u + many : p.layer === 'tram' ? 2.6 + 1.6 * u : 2.4 + 1.2 * u;
  }
  // the way on foot to the other part of an interchange
  link(x, p, sx, sy, R, at, z, w, turn) {
    for (const h of p.more || []) {
      const [ax, ay] = this.lines.mid(h, at, z, w, turn), r = R * 0.72; x.lineCap = 'round';
      for (const [col, q] of [['rgba(16,15,12,0.92)', r * 0.7 + 2.4 * w], ['#f1ede4', r * 0.7]]) { x.strokeStyle = col; x.lineWidth = q; x.beginPath(); x.moveTo(sx, sy); x.lineTo(ax, ay); x.stroke(); }
      this.stop(x, ax, ay, r, { hooks: h }, w);
    }
  }
  // a stop: a light disc in the colour of its line, a dark ring where lines meet
  stop(x, sx, sy, R, p, dpr) {
    const one = p.lines ? (p.lines.length === 1 ? p.lines[0].color : null) : this.lines.list[p.hooks[0][0]].color, w = Math.max(1.4 * dpr, R * 0.34);
    x.beginPath(); x.arc(sx, sy, R + w * 0.5 + 1 * dpr, 0, 7); x.fillStyle = 'rgba(16,15,12,0.92)'; x.fill();
    x.beginPath(); x.arc(sx, sy, R, 0, 7); x.fillStyle = '#f1ede4'; x.fill(); x.lineWidth = w; x.strokeStyle = one || '#16150f'; x.stroke();
    if (!one) { x.beginPath(); x.arc(sx, sy, R + w * 0.75, 0, 7); x.lineWidth = w * 0.5; x.strokeStyle = '#f1ede4'; x.stroke(); }
  }
  // the stairs down to an underground station: small marks in the line's colour
  stairs(x, p, at, s) {
    for (const e of p.ent) { const [a, b] = at(e.x, e.z); x.fillStyle = e.col; x.strokeStyle = 'rgba(8,10,16,0.9)'; x.lineWidth = s * 0.22; x.beginPath(); x.rect(a - s, b - s, s * 2, s * 2); x.fill(); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = s * 0.3; x.beginPath(); x.moveTo(a - s * 0.6, b - s * 0.5); x.lineTo(a - s * 0.1, b - s * 0.5); x.lineTo(a - s * 0.1, b + 0.02 * s); x.lineTo(a + s * 0.4, b + 0.02 * s); x.lineTo(a + s * 0.4, b + s * 0.55); x.lineTo(a + s * 0.7, b + s * 0.55); x.stroke(); }
  }
  // the mark of the player's home: a big pin with a house in it
  homeMark(x, sx, sy, dpr) {
    x.save(); x.fillStyle = '#ff4f9a'; const cy = sy - 24 * dpr, r = 16 * dpr;
    x.beginPath(); x.arc(sx, cy, r, Math.PI * 0.82, Math.PI * 0.18); x.quadraticCurveTo(sx + 5 * dpr, sy - 7 * dpr, sx, sy); x.quadraticCurveTo(sx - 5 * dpr, sy - 7 * dpr, sx + Math.cos(Math.PI * 0.82) * r, cy + Math.sin(Math.PI * 0.82) * r); x.closePath(); x.fill(); x.shadowBlur = 0;
    x.strokeStyle = '#ffffff'; x.lineWidth = 2.2 * dpr; x.stroke(); this.house(x, sx, cy - 0.5 * dpr, 0.86 * dpr, '#ffffff'); x.restore();
  }
  // the player's own cars where they stand (not the one being driven)
  owned() {
    const T = this.g.traffic, G = T && T.garage; if (!G) return []; const L = [];
    for (const C of G.cars) { if (C.V && C.V === T.drive) continue; const A = G.at(C), q = C.mark || (C.mark = { own: C, kind: 'Your car' }); q.name = q.short = G.pick(C).S.full; q.x = A.x; q.z = A.z; L.push(q); }
    return L;
  }
  carMark(x, cx, cy, r, col) {
    x.save(); x.fillStyle = '#10141e'; x.strokeStyle = col || '#fff'; x.lineWidth = r * 0.24; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = r * 0.1; x.beginPath(); x.arc(cx, cy, r * 1.16, 0, Math.PI * 2); x.stroke();
    const k = r * 1.25 / 24; x.translate(cx - 12 * k, cy - 12.6 * k); x.scale(k, k); x.lineWidth = 2.4; x.lineCap = x.lineJoin = 'round'; x.stroke(iconPath('car')); x.restore();
  }
  house(x, cx, cy, k, col) { x.save(); x.translate(cx - 12 * k, cy - 12 * k); x.scale(k, k); x.strokeStyle = col; x.lineWidth = 2.4; x.lineCap = x.lineJoin = 'round'; x.stroke(iconPath('home')); x.restore(); }
// a way through the streets
  path(x, L, at, w) { x.lineJoin = x.lineCap = 'round'; for (const [col, k] of [['rgba(10,14,22,0.75)', 1.6], ['#ff6a3d', 1]]) { x.strokeStyle = col; x.lineWidth = w * k; x.beginPath(); L.forEach((p, i) => { const [a, b] = at(p[0], p[1]); if (i) x.lineTo(a, b); else x.moveTo(a, b); }); x.stroke(); } }
  pin(x, sx, sy, dpr, col) {
    const k = 1.15 * dpr;
    x.save(); x.translate(sx - 12 * k, sy - 22 * k); x.scale(k, k);
    x.fillStyle = col; x.strokeStyle = '#0a0d14'; x.lineWidth = 2;
    const P = iconPath('pin');
    x.fill(P); x.stroke(P);
    x.restore();
  }

  colOf(layer) { return (LAYER[layer] || {}).col || '#9fb6d6'; }

  // ------------------------------------------------------------------ interaction
  screenToWorld(px, py) {
    const r = this.big.getBoundingClientRect(), v = this.view;
    return { x: v.x + (px - r.width / 2) / (MS * v.zoom), z: v.z + (py - r.height / 2) / (MS * v.zoom) };
  }
  // the drawn place under a point on the canvas (css px)
  placeAt(px, py) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), X = px * dpr, Y = py * dpr;
    let best = null, bd = Infinity;
    for (const d of this.drawn) {
      const e = Math.hypot(d.x - X, d.y - Y);
      if (e < Math.max(d.r, 7 * dpr) && e < bd) { bd = e; best = d.p; }
    }
    return best;
  }
  zoomAt(f, px, py) {
    const v = this.view, before = px !== undefined ? this.screenToWorld(px, py) : null;
    v.zoom = Math.max(0.18, Math.min(4, v.zoom * f));
    if (before) { const after = this.screenToWorld(px, py); v.x += before.x - after.x; v.z += before.z - after.z; }
  }
  centre(x, z, zoom) { this.view.x = x; this.view.z = z; if (zoom) this.view.zoom = Math.max(this.view.zoom, zoom); }
  setLayer(id, on) {
    this.layerOn[id] = on;
    try { localStorage.setItem('tn-map-layers', JSON.stringify(this.layerOn)); } catch (e) { /* private mode */ }
  }
  // a point on the map that is not a place: the district it is in
  pointPlace(w) {
    const d = this.city.districtAt(w.x, w.z);
    return { name: d.name, jp: d.jp, kind: 'Somewhere in ' + d.name, x: w.x, z: w.z, point: true };
  }
  // the departures at a station (from each of an interchange's platforms) or a stop
  departures(p) {
    const T = this.g.transit;
    if (!T || !['station', 'bus', 'tram', 'metro'].includes(p.layer)) return null;
    const rows = [], seen = new Set();
    for (const q of p.pts || [p]) {
      let best = null, bd = p.layer === 'station' ? 150 : p.layer === 'metro' ? 60 : 30;
      for (const w of T.waitPoints()) {
        if (!!w.bus !== (p.layer === 'bus') || (w.r.kind === 'tram') !== (p.layer === 'tram') || (w.r.kind === 'metro') !== (p.layer === 'metro')) continue;
        const sx = w.bus ? w.x : w.st.x ?? w.x, sz = w.bus ? w.z : w.st.z ?? w.z;
        const d = Math.hypot(q.x - sx, q.z - sz);
        if (d < bd) { bd = d; best = w; }
      }
      const info = best && T.stopInfo({ x: best.x, y: best.y ?? 0, z: best.z });
      if (info) for (const r of info.rows) { const k = r.code + r.dest + r.name; if (!seen.has(k)) { seen.add(k); rows.push(r); } }
    }
    rows.sort((a, b) => a.eta - b.eta);
    return { rows };
  }
  search(q) {
    q = q.trim().toLowerCase();
    if (q.length < 2) return [];
    const me = this.g.player.pos, out = [];
    for (const p of [...this.owned(), ...this.places]) {
      const n = (p.name || '').toLowerCase(), k = (p.kind || '').toLowerCase();
      // a name starting with it, then a word in the name, then the kind of place, then anywhere
      let s = n.startsWith(q) ? 3 : n.includes(' ' + q) ? 2.5 : k.startsWith(q) || k.includes(' ' + q) ? 2.2 : n.includes(q) || (p.jp && p.jp.includes(q)) ? 1 : 0;
      if (!s) continue;
      if (p.layer === 'station' || p.layer === 'district') s += 0.6; if (p.layer === 'metro') s += 0.5;
      if (p.layer === 'landmark') s += 0.4; if (p.layer === 'home') s += 3;
      out.push([s - Math.hypot(p.x - me.x, p.z - me.z) / 4000, p]);
    }
    return out.sort((a, b) => b[0] - a[0]).slice(0, 8).map((e) => e[1]);
  }
  // the sidebar's card for the picked place
  card() {
    const p = this.sel, el = $('map-card');
    if (!p) { if (this.cardKey !== '') { this.cardKey = ''; el.innerHTML = ''; } return; }
    const me = this.g.player.pos, d = Math.hypot(p.x - me.x, p.z - me.z);
    const dist = d < 30 ? 'you are here' : d < 1000 ? Math.round(d / 10) * 10 + ' m' : (d / 1000).toFixed(1) + ' km';
    const area = p.layer === 'district' || p.point ? '' : this.city.districtAt(p.x, p.z).name;
    const dep = this.departures(p);
    const tm = (s) => !isFinite(s) ? '—' : s < 20 ? 'now' : s < 60 ? '<1 min' : Math.round(s / 60) + ' min';
    let html = `<b>${esc(p.name)}</b><span class="dim">${esc([p.kind, area, dist].filter(Boolean).join(', '))}</span>`;
    if (dep && dep.rows.length) {
      html += '<div class="rws">' + dep.rows.slice(0, 5).map((r) => `<div class="rw"><span class="code" style="background:${esc(r.color)}">${esc(r.code)}</span><span class="ds">${esc(r.closed ? r.name + ', ' + r.dest : r.dest)}</span><span class="tm">${r.now ? 'now' : tm(r.eta)}</span></div>`).join('') + '</div>';
    }
    const wp = this.waypoint && this.waypoint.p === p;
    html += `<div class="cb"><button class="btn pri" data-act="travel">Travel here</button><button class="btn" data-act="wp">${wp ? 'Remove mark' : 'Set mark'}</button></div>`;
    if (html === this.cardKey) return;
    this.cardKey = html;
    el.innerHTML = html;
  }
  setWaypoint(p) {
    if (!p || (this.waypoint && this.waypoint.p === p)) { this.waypoint = null; return; }
    this.waypoint = { x: p.x, z: p.z, name: p.name, p };
  }
}

export { LAYER, MS, MX0, MZ0 };
