// The city map (the phone draws its own maps from the same picture and places).
//
// A picture of the ground is drawn once (land, water, roads, blocks, buildings, rail and subway
// lines) and the places go on top of it live, at a constant size on screen: stations (one
// marker per interchange, in its lines' colours), bus stops, bars, clubs, convenience stores,
// restaurants, cafés, shops, game centres, laundries, landmarks and the district names. How
// much is shown depends on the zoom, and markers that would overlap give way to the more
// important ones (a dot instead of a badge, no label). The sidebar finds places, switches the
// layers, and shows the picked place: what it is, where, how far, the departures at a station
// or stop, and the buttons to travel there or set a waypoint (shown on the phone).
import { WORLD } from '../world/data.js';
import { SCRAMBLE } from '../world/layout.js';
import { FIELD } from '../world/geo.js';
import { KINDS } from '../world/interiors/plan.js';
import { iconPath, svgIcon } from './icons.js';

const MX0 = WORLD.x0, MZ0 = WORLD.z0, MW = WORLD.x1 - WORLD.x0, MH = WORLD.z1 - WORLD.z0, MS = 0.7; // map px per metre
const $ = (id) => document.getElementById(id);
const esc = (t) => String(t == null ? '' : t).replace(/[<>"]/g, '').replace(/&/g, '&amp;');
const LOOP = { name: 'Loop Line', jp: '環状線', color: '#6abf3a' };

// the layers, in the order they give way to each other (first wins)
export const LAYERS = [
  { id: 'home', name: 'Your home', icon: 'home', col: '#ff4f9a', on: true },
  { id: 'station', name: 'Stations', icon: 'train', col: '#f4f6fa', on: true },
  { id: 'metro', name: 'Underground', icon: 'metro', col: '#d9c2ff', on: true },
  { id: 'tram', name: 'Tram stops', icon: 'tram', col: '#ff8f6b', on: true },
  { id: 'landmark', name: 'Landmarks', icon: 'landmark', col: '#ffcf8a', on: true },
  { id: 'club', name: 'Clubs', icon: 'club', col: '#ff5cb8', on: true },
  { id: 'bar', name: 'Bars', icon: 'bar', col: '#b98cff', on: true },
  { id: 'arcade', name: 'Game centres', icon: 'arcade', col: '#4fd8ff', on: true },
  { id: 'konbini', name: 'Convenience stores', icon: 'konbini', col: '#5fe39a', on: true },
  { id: 'cafe', name: 'Cafés', icon: 'cafe', col: '#e8b47e', on: false },
  { id: 'food', name: 'Restaurants', icon: 'restaurant', col: '#ff9a5c', on: false },
  { id: 'shop', name: 'Shops', icon: 'shop', col: '#ffd65a', on: false },
  { id: 'fun', name: 'Entertainment', icon: 'dance', col: '#ff7a8a', on: false },
  { id: 'cars', name: 'Cars', icon: 'car', col: '#ff8a3c', on: true },
  { id: 'service', name: 'Services', icon: 'pin', col: '#8fd6c4', on: false },
  { id: 'laundry', name: 'Coin laundries', icon: 'laundry', col: '#9fb6d6', on: false },
  { id: 'bus', name: 'Bus stops', icon: 'bus', col: '#4a9dff', on: false },
  { id: 'district', name: 'Area names', icon: 'map', col: '#c9cfdb', on: true },
];
const LAYER = Object.fromEntries(LAYERS.map((l, i) => [l.id, Object.assign(l, { rank: i })]));
const VENUE_LAYER = {
  bar: 'bar', club: 'club', konbini: 'konbini', restaurant: 'food', cafe: 'cafe', clothing: 'shop', vintage: 'shop', boutique: 'shop', arcade: 'arcade', laundry: 'laundry',
  store: 'shop', food: 'food', booths: 'fun', parlor: 'fun', stage: 'fun', lounge: 'fun', gallery: 'fun', salon: 'service', clinic: 'service', gym: 'service', service: 'service',
};
const DCOL = {
  towers: '#232c40', office: '#232a3a', neon: '#2c2336', entertainment: '#33222f', upscale: '#2c2a38',
  mixed: '#242734', residential: '#20242c', oldtown: '#2b261f', harbor: '#1f282f', park: '#183323',
  industrial: '#26261f', port: '#21272c', seaside: '#282b2e', alt: '#2c242c', suburb: '#212826', shotengai: '#2d261f',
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

  // ------------------------------------------------------------------ the ground, drawn once
  bake(city) {
    this.city = city;
    const c = document.createElement('canvas');
    c.width = Math.round(MW * MS); c.height = Math.round(MH * MS);
    const x = c.getContext('2d');
    const X = (wx) => (wx - MX0) * MS, Z = (wz) => (wz - MZ0) * MS;
    const geo = city.geo;
    // land, shore and water from the fields (the water again on top, so blocks reaching into
    // the sea are masked)
    const F = geo.F, N = FIELD.nx * FIELD.nz;
    const base = new ImageData(FIELD.nx, FIELD.nz), top = new ImageData(FIELD.nx, FIELD.nz);
    const put = (img, k, r, g, b, a = 255) => { const o = k * 4; img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = a; };
    for (let k = 0; k < N; k++) {
      const cs = F.coastSD[k] / 32, ws = F.waterSD[k] / 32;
      if (cs < 0) { put(base, k, 12, 24, 38); put(top, k, 12, 24, 38); continue; }
      if (ws < 0) { put(base, k, 24, 52, 78); put(top, k, 24, 52, 78); continue; }
      const t = F.coastT[k];
      const W = t === 3 ? 46 : t === 2 ? 16 : t === 5 ? 11 : t === 4 ? 7 : 8;
      if (cs < W) {
        const [r, g, b] = t === 3 && cs < W - 5 ? [74, 68, 52] : t === 5 ? [44, 46, 50] : [40, 45, 54];
        put(base, k, r, g, b); put(top, k, r, g, b);
        continue;
      }
      put(base, k, 23, 27, 35);
    }
    const mk = (img) => { const cv = document.createElement('canvas'); cv.width = FIELD.nx; cv.height = FIELD.nz; cv.getContext('2d').putImageData(img, 0, 0); return cv; };
    x.fillStyle = '#0c1826'; x.fillRect(0, 0, c.width, c.height);
    x.imageSmoothingEnabled = true;
    x.drawImage(mk(base), X(FIELD.x0), Z(FIELD.z0), FIELD.w * MS, FIELD.h * MS);
    // streets, then the blocks between them, then the buildings
    x.fillStyle = '#2b313d';
    for (const r of city.roads) x.fillRect(X(r.x0), Z(r.z0), (r.x1 - r.x0) * MS, (r.z1 - r.z0) * MS);
    for (const b of city.blocks) {
      x.fillStyle = b.type === 'park' || b.type === 'pocketpark' ? '#173323' : b.type === 'temple' ? '#2b261d' : DCOL[b.dtype] || '#20242c';
      x.fillRect(X(b.x0), Z(b.z0), (b.x1 - b.x0) * MS, (b.z1 - b.z0) * MS);
    }
    // the big parks: their trees, paths and water
    x.lineJoin = 'round'; x.lineCap = 'round';
    for (const P of city.parks || []) {
      const M = P.map, way = (q, w) => { x.lineWidth = Math.max(1, w * MS); x.beginPath(); q.pts.forEach((o, i) => (i ? x.lineTo(X(o[0]), Z(o[1])) : x.moveTo(X(o[0]), Z(o[1])))); if (q.closed) x.closePath(); x.stroke(); };
      x.fillStyle = '#1f432d'; for (const t of P.trees) { x.beginPath(); x.arc(X(t[0]), Z(t[1]), 2.6 * MS, 0, 7); x.fill(); }
      x.strokeStyle = '#18344e'; for (const q of M.streams) way(q, q.w + 0.6);
      x.fillStyle = '#18344e'; for (const q of M.ponds) { x.beginPath(); q.poly.forEach((o, i) => (i ? x.lineTo(X(o[0]), Z(o[1])) : x.moveTo(X(o[0]), Z(o[1])))); x.closePath(); x.fill(); }
      for (const q of M.paths) { x.strokeStyle = q.kind === 'trail' ? '#4a4c3a' : '#4d5a5c'; way(q, q.w); }
    }
    x.fillStyle = '#1b3324';
    for (const v of city.verges) x.fillRect(X(v.x0), Z(v.z0), (v.x1 - v.x0) * MS, (v.z1 - v.z0) * MS);
    for (const b of city.buildings) {
      for (const s of b.shells) {
        const l = Math.min(1, s.y1 / 120);
        x.fillStyle = `rgb(${46 + l * 34},${52 + l * 36},${66 + l * 42})`;
        x.fillRect(X(s.x0), Z(s.z0), Math.max(1, (s.x1 - s.x0) * MS), Math.max(1, (s.z1 - s.z0) * MS));
      }
    }
    // the main roads a little brighter
    x.fillStyle = '#4a5368';
    for (const r of city.roads) if (r.kind === 'arterial') {
      if (r.axis === 'x') x.fillRect(X(r.x0), Z(r.c) - 1.2, (r.x1 - r.x0) * MS, 2.4); else x.fillRect(X(r.c) - 1.2, Z(r.z0), 2.4, (r.z1 - r.z0) * MS);
    }
    x.drawImage(mk(top), X(FIELD.x0), Z(FIELD.z0), FIELD.w * MS, FIELD.h * MS);
    x.fillStyle = '#343b4a';
    for (const b of city.bridges) x.fillRect(X(b.x0), Z(b.z0), (b.x1 - b.x0) * MS, (b.z1 - b.z0) * MS);
    x.lineJoin = 'round'; x.lineCap = 'round';
    const line = (pts, off, nrm) => {
      x.beginPath();
      pts.forEach((p, i) => {
        const px = p[0] + (off && nrm ? nrm[i].nx * off : 0), pz = p[1] + (off && nrm ? nrm[i].nz * off : 0);
        i ? x.lineTo(X(px), Z(pz)) : x.moveTo(X(px), Z(pz));
      });
      x.stroke();
    };
    for (const w of geo.ways) {
      if (w.kind !== 'road') continue;
      x.strokeStyle = '#2b313d'; x.lineWidth = (w.w + 2 * w.sw) * MS; line(w.pts, w.offset, w.nrm);
      x.strokeStyle = '#4a5368'; x.lineWidth = 2.4; line(w.pts, w.offset, w.nrm);
    }
    x.strokeStyle = '#4a4438'; x.lineWidth = 4.5 * MS;
    for (const p of city.piers || []) { x.beginPath(); x.moveTo(X(p.sx), Z(p.sz)); x.lineTo(X(p.ex), Z(p.ez)); x.stroke(); }
    // the underground lines: dashed, below everything else that runs
    x.setLineDash([9, 7]); x.globalAlpha = 0.8; x.lineWidth = 3;
    for (const l of city.metro ? city.metro.lines : []) { const Q = l.way, pts = []; for (let i = 0; i < Q.pts.length; i += 3) pts.push(Q.pts[i]); pts.push(Q.pts[Q.pts.length - 1]); x.strokeStyle = l.color; line(pts); }
    x.setLineDash([]); x.globalAlpha = 1;
    // the railways in their lines' colours, on a dark casing
    const rail = (pts, col, w, closed) => {
      for (const [cs, lw] of [['#0a0d14', w + 3], [col, w]]) {
        x.strokeStyle = cs; x.lineWidth = lw; x.beginPath();
        pts.forEach((p, i) => (i ? x.lineTo(X(p[0]), Z(p[1])) : x.moveTo(X(p[0]), Z(p[1]))));
        if (closed) x.closePath();
        x.stroke();
      }
    };
    // the tram lines in the streets: thinner than the railways
    if (city.tram) for (const t of city.tram.tracks) if (t.from === undefined) { const P = t.path, pts = []; for (let i = 0; i < P.n; i += 4) pts.push([P.x[i], P.z[i]]); rail(pts, t.line.color, 2.2); }
    for (const l of city.lines) rail(l.pts, l.color || '#e8803a', 3.2);
    for (const t of city._tunnels || []) {
      const l = t.line, pts = l.pts.filter((p, i) => l.s[i] >= t.s0 && l.s[i] <= t.s1);
      x.strokeStyle = '#1c2029'; x.lineWidth = 7; line(pts);
      x.setLineDash([5, 5]); x.strokeStyle = l.color || '#9aa0a8'; x.lineWidth = 2.4; line(pts); x.setLineDash([]);
    }
    rail(city.rail.pts, LOOP.color, 4, true);
    this.img = c;
    this.buildPlaces(city);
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
    x.lineWidth = 1.5; x.strokeStyle = 'rgba(8,10,16,0.9)'; x.stroke();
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
    x.fillStyle = '#0c1826'; x.fillRect(0, 0, W, H);
    const s = v.zoom * dpr;
    x.imageSmoothingEnabled = v.zoom < 1.5;
    x.setTransform(s, 0, 0, s, W / 2 - (v.x - MX0) * MS * s, H / 2 - (v.z - MZ0) * MS * s);
    x.drawImage(this.img, 0, 0);
    x.setTransform(1, 0, 0, 1, 0, 0);
    const k = MS * s;
    const toS = (wx, wz) => [W / 2 + (wx - v.x) * k, H / 2 + (wz - v.z) * k];
    const on = this.layerOn, z = v.zoom;
    const font = (w, px) => `${w} ${px * dpr}px -apple-system, "Helvetica Neue", "Hiragino Sans", sans-serif`;
    // the trains and buses where they are now
    const TR = this.g.transit;
    if (TR) {
      x.lineCap = 'round';
      for (const q of TR.vehicles) {
        if (!q.head) continue;
        const [ax, az] = toS(q.head.x, q.head.z), [bx, bz] = toS(q.tail.x, q.tail.z);
        if (Math.max(ax, bx) < -20 || Math.min(ax, bx) > W + 20 || Math.max(az, bz) < -20 || Math.min(az, bz) > H + 20) continue;
        if ((q.route.kind === 'bus' && !on.bus) || (q.route.kind === 'tram' && !on.tram) || (q.route.kind === 'metro' && !on.metro)) continue;
        const w = Math.max(4 * dpr, (q.route.kind === 'bus' ? 2.6 : 3.2) * k);
        x.strokeStyle = 'rgba(0,0,0,0.8)'; x.lineWidth = w + 3 * dpr;
        x.beginPath(); x.moveTo(ax, az); x.lineTo(bx, bz); x.stroke();
        x.strokeStyle = q.route.color || '#ccc'; x.lineWidth = w;
        x.beginPath(); x.moveTo(ax, az); x.lineTo(bx, bz); x.stroke();
      }
    }
    // the places, most important first; a badge needs room, else it becomes a dot
    // two occupancy grids: markers, and the labels (a station's name only has to stay clear
    // of other names; everything else of both)
    const cell = 12 * dpr, occ = new Map(), locc = new Set();
    const cells = (x0, y0, x1, y1, fn) => {
      for (let i = Math.floor(x0 / cell); i <= Math.floor(x1 / cell); i++) for (let j = Math.floor(y0 / cell); j <= Math.floor(y1 / cell); j++) if (fn(i * 9973 + j)) return true;
      return false;
    };
    // (a label may sit on its own marker's cells)
    const free = (x0, y0, x1, y1, labelsOnly, self) => !cells(x0, y0, x1, y1, (k) => locc.has(k) || (!labelsOnly && occ.has(k) && occ.get(k) !== self));
    const take = (x0, y0, x1, y1, p) => cells(x0, y0, x1, y1, (k) => { if (!occ.has(k)) occ.set(k, p); });
    const takeL = (x0, y0, x1, y1) => cells(x0, y0, x1, y1, (k) => { locc.add(k); });
    const drawn = this.drawn; drawn.length = 0;
    const dots = [], labels = [];
    const tierB = z >= 0.42, tierL = z >= 1.05, far = z < 0.3;
    if (on.home) for (const p of this.owned()) { const [sx, sy] = toS(p.x, p.z); take(sx - 12 * dpr, sy - 12 * dpr, sx + 12 * dpr, sy + 12 * dpr, p); drawn.push({ p, x: sx, y: sy, r: 13 * dpr }); if (z >= 0.6) labels.push({ p, x: sx, y: sy + 13 * dpr, big: true }); }
    for (const p of this.byRank) {
      if (!on[p.layer]) continue;
      // zoomed far out: the stations, landmarks and clubs only
      if (far && p.layer !== 'metro' && p.layer !== 'station' && p.layer !== 'landmark' && p.layer !== 'club' && p.layer !== 'home') continue;
      const [sx, sy] = toS(p.x, p.z);
      if (sx < -30 || sx > W + 30 || sy < -30 || sy > H + 30) continue;
      const L = p.layer;
      if (L === 'home') { take(sx - 17 * dpr, sy - 40 * dpr, sx + 17 * dpr, sy + 4 * dpr, p); drawn.push({ p, x: sx, y: sy - 21 * dpr, r: 20 * dpr }); labels.unshift({ p, x: sx, y: sy + 5 * dpr, big: true, force: true }); continue; }
      if (L === 'metro' && z >= 0.9) this.stairs(x, p, toS, Math.min(7, 3 + z * 1.6) * dpr);
      if (L === 'station' || L === 'metro') {
        const R = (L === 'metro' ? z < 0.3 ? 5.5 : 7.5 : z < 0.3 ? 7 : 9) * dpr;
        this.station(x, sx, sy, R, p, dpr);
        take(sx - R, sy - R, sx + R, sy + R, p);
        drawn.push({ p, x: sx, y: sy, r: R + 3 * dpr });
        if (L === 'station' || z >= 0.7) labels.push({ p, x: sx, y: sy + R + 4 * dpr, big: L === 'station' });
        continue;
      }
      if (L === 'bus' && z < 0.75) continue;
      const R = (L === 'landmark' ? 9 : L === 'bus' ? 6 : L === 'tram' ? 7 : 8) * dpr;
      const badge = (tierB || L === 'landmark') && free(sx - R, sy - R, sx + R, sy + R);
      if (badge) {
        const b = this.badge(L, R / dpr, dpr);
        x.drawImage(b, sx - b.width / 2, sy - b.height / 2);
        take(sx - R, sy - R, sx + R, sy + R, p);
        drawn.push({ p, x: sx, y: sy, r: R + 2 * dpr });
        if (L === 'landmark' || (tierL && (p.named || L === 'bus' || L === 'tram'))) labels.push({ p, x: sx, y: sy + R + 3 * dpr });
      } else {
        dots.push(sx, sy, LAYER[L].col);
        drawn.push({ p, x: sx, y: sy, r: 4 * dpr, dot: true });
      }
    }
    // the dots under the badges' labels
    for (let i = 0; i < dots.length; i += 3) {
      x.fillStyle = dots[i + 2]; x.beginPath(); x.arc(dots[i], dots[i + 1], 2.2 * dpr, 0, Math.PI * 2); x.fill();
    }
    // the picked place is always named
    const sp = this.sel;
    if (sp && sp.layer && sp.layer !== 'district' && !sp.point) {
      const [sx, sy] = toS(sp.x, sp.z);
      labels.unshift({ p: sp, x: sx, y: sy + 16 * dpr, big: sp.layer === 'station', force: true });
    }
    // labels where there is room
    x.textAlign = 'center'; x.textBaseline = 'top';
    const shown = new Set();
    for (const l of labels) {
      if (shown.has(l.p)) continue;
      const t = l.big ? l.p.short || l.p.name : l.p.name;
      x.font = font(l.big ? 700 : 600, l.big ? 12 : 11);
      const tw = x.measureText(t).width, th = (l.big ? 15 : 13) * dpr + (l.big && z >= 0.6 ? 12 * dpr : 0);
      const x0 = l.x - tw / 2, y0 = l.y;
      if (!l.force && !free(x0, y0, x0 + tw, y0 + th, l.big, l.p)) continue;
      shown.add(l.p);
      takeL(x0, y0, x0 + tw, y0 + th);
      x.lineWidth = 3 * dpr; x.strokeStyle = 'rgba(8,11,18,0.9)'; x.lineJoin = 'round';
      x.strokeText(t, l.x, y0);
      x.fillStyle = l.big ? '#ffffff' : LAYER[l.p.layer].col;
      x.fillText(t, l.x, y0);
      if (l.big && l.p.jp && z >= 0.6) {
        x.font = font(500, 10);
        x.strokeText(l.p.jp, l.x, y0 + 15 * dpr); x.fillStyle = 'rgba(230,235,245,0.75)'; x.fillText(l.p.jp, l.x, y0 + 15 * dpr);
      }
    }
    // the area names where nothing else is: big and faint zoomed out, gone close up
    if (on.district && z < 1.6) {
      const a = z < 0.9 ? 0.8 : 0.8 * (1.6 - z) / 0.7;
      for (const p of this.places) {
        if (p.layer !== 'district') continue;
        const [sx, sy] = toS(p.x, p.z);
        if (sx < -100 || sx > W + 100 || sy < -40 || sy > H + 40) continue;
        x.font = font(700, 12);
        const t = p.name.toUpperCase(), tw = x.measureText(t).width, th = 26 * dpr;
        if (!free(sx - tw / 2, sy - 8 * dpr, sx + tw / 2, sy - 8 * dpr + th)) continue;
        takeL(sx - tw / 2, sy - 8 * dpr, sx + tw / 2, sy - 8 * dpr + th);
        x.textBaseline = 'middle';
        x.lineWidth = 3 * dpr; x.strokeStyle = `rgba(8,11,18,${a * 0.6})`;
        x.strokeText(t, sx, sy); x.fillStyle = `rgba(214,220,232,${a})`; x.fillText(t, sx, sy);
        x.font = font(500, 10);
        x.fillStyle = `rgba(214,220,232,${a * 0.7})`; x.fillText(p.jp, sx, sy + 13 * dpr);
      }
    }
    if (on.home && this.home) { const [hx, hy] = toS(this.home.x, this.home.z); this.homeMark(x, hx, hy, dpr); }
    if (on.home) for (const q of this.owned()) { const [cx, cy] = toS(q.x, q.z); this.carMark(x, cx, cy, 11 * dpr, q.own.col); }
    // the waypoint, with a line from the player
    const pl = this.g.player.pos, [px, py] = toS(pl.x, pl.z);
    if (this.waypoint) {
      const [wx, wy] = toS(this.waypoint.x, this.waypoint.z);
      x.setLineDash([6 * dpr, 6 * dpr]); x.strokeStyle = 'rgba(255,214,90,0.8)'; x.lineWidth = 2 * dpr;
      x.beginPath(); x.moveTo(px, py); x.lineTo(wx, wy); x.stroke(); x.setLineDash([]);
      this.pin(x, wx, wy, dpr, '#ffd65a');
    }
    if (this.way) this.path(x, this.way, toS, 4 * dpr);
    // where the story goes on
    for (const q of [...(this.goals || []), ...(this.goal ? [this.goal] : [])]) { const [gx, gy] = toS(q.x, q.z); this.pin(x, gx, gy, dpr * 1.25, '#ffb52e'); }
    // what is picked
    if (sp) {
      const [sx, sy] = toS(sp.x, sp.z);
      x.strokeStyle = '#fff'; x.lineWidth = 2.5 * dpr;
      x.beginPath(); x.arc(sx, sy, 14 * dpr, 0, Math.PI * 2); x.stroke();
      if (!sp.layer && !sp.own) this.pin(x, sx, sy, dpr, '#ffffff');
    }
    if (this.hover && this.hover !== sp) {
      const [hx, hy] = toS(this.hover.x, this.hover.z);
      x.strokeStyle = 'rgba(255,255,255,0.7)'; x.lineWidth = 2 * dpr;
      x.beginPath(); x.arc(hx, hy, 12 * dpr, 0, Math.PI * 2); x.stroke();
    }
    // the player: an arrow the way she faces
    x.save(); x.translate(px, py); x.rotate(Math.PI - this.g.player.facing);
    x.fillStyle = '#ff4f9a'; x.strokeStyle = '#fff'; x.lineWidth = 2 * dpr;
    x.beginPath(); x.moveTo(0, -11 * dpr); x.lineTo(8 * dpr, 9 * dpr); x.lineTo(0, 4 * dpr); x.lineTo(-8 * dpr, 9 * dpr); x.closePath(); x.fill(); x.stroke();
    x.restore();
    // scale bar
    const m = [20, 50, 100, 200, 500, 1000, 2000].find((d) => d * k / dpr > 70) || 2000;
    const bl = m * k;
    x.fillStyle = 'rgba(230,235,245,0.85)'; x.font = font(600, 10.5); x.textAlign = 'left'; x.textBaseline = 'bottom';
    x.fillRect(16 * dpr, H - 16 * dpr, bl, 2 * dpr);
    x.fillText(m >= 1000 ? m / 1000 + ' km' : m + ' m', 16 * dpr, H - 21 * dpr);
  }
  // a station: white disc, its lines as coloured arcs around it
  station(x, sx, sy, R, p, dpr) {
    const n = p.lines.length;
    x.lineWidth = 3.4 * dpr;
    p.lines.forEach((l, i) => {
      x.strokeStyle = l.color; x.beginPath();
      x.arc(sx, sy, R, -Math.PI / 2 + (i / n) * Math.PI * 2, -Math.PI / 2 + ((i + 1) / n) * Math.PI * 2);
      x.stroke();
    });
    x.fillStyle = '#f4f6fa'; x.beginPath(); x.arc(sx, sy, R - 1.6 * dpr, 0, Math.PI * 2); x.fill();
    const k = (R * 1.2) / 24 / 1;
    x.save(); x.translate(sx - 12 * k, sy - 12 * k); x.scale(k, k);
    x.lineWidth = 2.2; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#10131c'; x.stroke(iconPath(p.layer === 'metro' ? 'metro' : 'train'));
    x.restore();
  }
  // the stairs down to an underground station: small marks in the line's colour
  stairs(x, p, at, s) {
    for (const e of p.ent) { const [a, b] = at(e.x, e.z); x.fillStyle = e.col; x.strokeStyle = 'rgba(8,10,16,0.9)'; x.lineWidth = s * 0.22; x.beginPath(); x.rect(a - s, b - s, s * 2, s * 2); x.fill(); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = s * 0.3; x.beginPath(); x.moveTo(a - s * 0.6, b - s * 0.5); x.lineTo(a - s * 0.1, b - s * 0.5); x.lineTo(a - s * 0.1, b + 0.02 * s); x.lineTo(a + s * 0.4, b + 0.02 * s); x.lineTo(a + s * 0.4, b + s * 0.55); x.lineTo(a + s * 0.7, b + s * 0.55); x.stroke(); }
  }
  // the mark of the player's home: a big pin with a house in it and a ring going out from its foot
  homeMark(x, sx, sy, dpr) {
    const t = (performance.now() / 1800) % 1; x.save();
    x.strokeStyle = `rgba(255,79,154,${(0.9 * (1 - t)).toFixed(2)})`; x.lineWidth = 2.5 * dpr; x.beginPath(); x.ellipse(sx, sy, (4 + 24 * t) * dpr, (2.4 + 14 * t) * dpr, 0, 0, Math.PI * 2); x.stroke();
    x.shadowColor = 'rgba(255,79,154,0.9)'; x.shadowBlur = 14 * dpr; x.fillStyle = '#ff4f9a'; const cy = sy - 24 * dpr, r = 16 * dpr;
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
  icon(p, size = 18) {
    const L = LAYER[p.layer];
    if (!L) return `<span class="pi pt">${svgIcon(p.own ? 'car' : 'pin', size)}</span>`;
    return `<span class="pi" style="--c:${L.col}">${svgIcon(L.icon, size)}</span>`;
  }
  // the sidebar's card for the picked place
  card() {
    const p = this.sel, el = $('map-card');
    if (!p) { if (this.cardKey !== '') { this.cardKey = ''; el.innerHTML = '<div class="empty">Click a place on the map, or search for one.</div>' + (this.home ? '<button class="btn" data-act="home" style="margin-top:10px;width:100%">Show my home</button>' : ''); } return; }
    const me = this.g.player.pos, d = Math.hypot(p.x - me.x, p.z - me.z);
    const dist = d < 30 ? 'You are here' : d < 1000 ? Math.round(d / 10) * 10 + ' m away' : (d / 1000).toFixed(1) + ' km away';
    const area = p.layer === 'district' || p.point ? '' : this.city.districtAt(p.x, p.z).name;
    const dep = this.departures(p);
    const tm = (s) => !isFinite(s) ? '—' : s < 20 ? 'now' : s < 60 ? '<1 min' : Math.round(s / 60) + ' min';
    let html = `<div class="ch">${this.icon(p, 20)}<div><div class="cn">${esc(p.name)}</div><div class="ck">${esc(p.kind)}${area ? ' · ' + esc(area) : ''}${p.jp ? ' · <span class="jp">' + esc(p.jp) + '</span>' : ''}</div></div></div>`;
    if (p.lines) html += `<div class="cl">${p.lines.map((l) => `<span class="chip" style="--c:${l.color}">${esc(l.name)}</span>`).join('')}</div>`;
    if (dep && dep.rows.length) {
      html += '<div class="cdep">' + dep.rows.slice(0, 5).map((r) => `<div class="rw"><span class="code" style="background:${esc(r.color)}">${esc(r.code)}</span><span class="ds">${r.closed ? esc(r.name) + ' · ' + esc(r.dest) : 'for ' + esc(r.dest)}</span><span class="tm${r.now ? ' now' : ''}">${r.now ? 'boarding' : tm(r.eta)}</span></div>`).join('') + '</div>';
    }
    html += `<div class="cd">${dist}</div>`;
    const wp = this.waypoint && this.waypoint.p === p;
    html += `<div class="cb"><button class="btn pri" data-act="travel">Travel here</button><button class="btn" data-act="wp">${wp ? 'Remove waypoint' : 'Set waypoint'}</button></div>`;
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
