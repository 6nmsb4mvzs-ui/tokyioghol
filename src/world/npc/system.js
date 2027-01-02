// People in the streets.
//
// The population is kept round the camera: how many people a block side holds comes from its
// district, the hour and the weather (shopping streets fill up through the day, the
// entertainment districts at night, residential lanes empty late at night, industrial roads
// see the odd worker). People are taken from a pool and put back: they appear out of sight,
// far off, or out of a door, and are put back when far behind.
//
// Each person walks the pedestrian network (nav.js): along the pavements and the edges of
// lanes, round the corners, over the crossings (waiting for the green man at the signals, for
// a gap in the traffic elsewhere), toward a goal of their own. On the way they look in shop
// windows, stop for their phone, sit on benches, go into shops, bars and apartment buildings
// and come out of them; in parks and on the quays they stroll, sit on the grass and stand at
// the railings. Some walk as small groups of friends (each keeping their own place and pace),
// some stand talking outside the bars, the convenience stores, in the parks. Nobody walks
// through a wall, a parked car or another person: the network's samples keep them clear of
// the colliders, and each looks ahead for people and steps round them.
//
// Drawing: instanced GPU skinning (render.js). Poses (pose.js) are worked out every frame
// close to the camera, every 2nd or 4th frame further off, and the small things (glasses,
// chains, phones) are left off far away.
import { monthOf } from '../climate.js';
import * as THREE from 'three';
import { Nav, BODY, STEP } from './nav.js';
import { signalState } from '../phases.js';
import { NPCRender } from './render.js';
import { NB, posePerson, fk, compose } from './pose.js';
import { pickKnock, FALL_T, KNOCK_T, along as knockAlong } from './falls.js';
import { Closet } from './closet.js';
import { makeLook, styleWeights, alike } from './look.js';
import { blockAt } from '../cables.js';
import { bodyList, pushBody } from '../collision.js';
import { Rooms } from './indoors.js';
import { Riders } from './riders.js';

const TAU = Math.PI * 2;
const SIM_R = 74;            // people are kept within this of the camera
const KEEP_R = 92;           // and put back beyond this
const DRAW_R = 95;
const FAR_PARTS = 48;        // the small things are left off beyond this
const CAPS = { ultra: 230, high: 180, medium: 130, low: 80 };
const DRAW_CAP = 200;
const NEAR_R = 9, NEAR_N = 10;  // so many of those so close get faces that move and finer clothes
const CELL = 2;              // the people grid (avoidance)
const BODY_R = 70;           // people this close to the player are solid bodies

// people per 100 m of block side, by district
const DENS = { neon: 10, entertainment: 9, shotengai: 9, towers: 6, office: 6.5, upscale: 6.5, mixed: 4.5, alt: 6.5, oldtown: 4.5, seaside: 4.5, harbor: 1.6, residential: 2.2, suburb: 1.3, industrial: 0.9, port: 0.55, park: 3 };
const PROFILE = { neon: 'neon', shotengai: 'com', mixed: 'com', upscale: 'com', seaside: 'com', oldtown: 'com', alt: 'night', entertainment: 'night', towers: 'office', office: 'office', residential: 'home', suburb: 'home', harbor: 'work', industrial: 'work', port: 'work', park: 'park' };
const CURVE = {
  com:    [0.25, 0.15, 0.08, 0.05, 0.04, 0.06, 0.12, 0.3, 0.55, 0.7, 0.85, 0.95, 1, 1, 0.95, 0.95, 1, 1.05, 1.05, 1, 0.9, 0.75, 0.55, 0.4],
  neon:   [0.75, 0.6, 0.45, 0.3, 0.15, 0.08, 0.1, 0.25, 0.5, 0.6, 0.75, 0.85, 0.95, 0.95, 0.95, 0.95, 1, 1.05, 1.1, 1.15, 1.15, 1.1, 1.0, 0.9],
  night:  [0.95, 0.85, 0.65, 0.4, 0.18, 0.07, 0.05, 0.08, 0.15, 0.2, 0.3, 0.35, 0.45, 0.45, 0.45, 0.5, 0.55, 0.65, 0.8, 0.95, 1.05, 1.15, 1.2, 1.1],
  office: [0.06, 0.04, 0.03, 0.03, 0.04, 0.08, 0.25, 0.8, 1.2, 0.7, 0.55, 0.7, 1.1, 0.9, 0.6, 0.6, 0.7, 1.05, 1.2, 0.85, 0.5, 0.35, 0.22, 0.12],
  home:   [0.12, 0.06, 0.03, 0.02, 0.03, 0.1, 0.35, 0.8, 0.85, 0.55, 0.5, 0.55, 0.6, 0.55, 0.55, 0.6, 0.75, 0.9, 0.85, 0.7, 0.5, 0.35, 0.25, 0.18],
  work:   [0.08, 0.06, 0.05, 0.05, 0.08, 0.2, 0.6, 1, 1, 0.9, 0.9, 0.9, 1, 0.9, 0.9, 0.9, 0.9, 0.8, 0.5, 0.3, 0.2, 0.15, 0.12, 0.1],
  park:   [0.08, 0.05, 0.03, 0.02, 0.03, 0.15, 0.45, 0.7, 0.8, 0.9, 1, 1, 1.1, 1.1, 1.1, 1.05, 1, 0.9, 0.7, 0.5, 0.35, 0.25, 0.15, 0.1],
};
// how often people stop at a shop front (shopping streets most)
const BROWSE = { shotengai: 2.6, oldtown: 2.2, neon: 1.5, mixed: 1.4, upscale: 1.6, alt: 1.8, seaside: 1.3, entertainment: 0.9 };
// groups: share of the people that come in groups, by profile; at night in the
// entertainment districts most do
const GROUPS = { neon: 0.28, com: 0.22, night: 0.32, office: 0.12, home: 0.06, work: 0.08, park: 0.3 };
// venues people go into (and come out of), by the hour
const HOURS = {
  bar: [17, 28], club: [20, 29], izakaya: [16, 27], restaurant: [11, 23], ramen: [11, 26], teishoku: [11, 21], cafe: [7, 21],
  konbini: [0, 24], laundry: [0, 24], minimart: [8, 21], clothing: [10, 21], vintage: [11, 21], boutique: [11, 20], arcade: [10, 24],
  lobby: [7, 21], atrium: [10, 20], walkup: [0, 24],
  store: [10, 21], food: [11, 23], salon: [10, 20], clinic: [9, 18], gym: [7, 23], booths: [11, 29], parlor: [10, 23], office: [8, 20],
  studio: [10, 22], classroom: [9, 19], service: [9, 18], stage: [18, 27], lounge: [19, 29], workshop: [8, 19], gallery: [11, 19], vending: [0, 24], home: [6, 24],
};
const DOOR_P = {
  bar: 0.16, club: 0.2, izakaya: 0.14, restaurant: 0.1, ramen: 0.14, teishoku: 0.1, cafe: 0.1, konbini: 0.14, laundry: 0.04, minimart: 0.08, clothing: 0.07, vintage: 0.07, boutique: 0.05, arcade: 0.1, lobby: 0.12, atrium: 0.12, walkup: 0.22,
  store: 0.07, food: 0.12, salon: 0.04, clinic: 0.05, gym: 0.05, booths: 0.1, parlor: 0.1, office: 0.08, studio: 0.03, classroom: 0.06, service: 0.06, stage: 0.12, lounge: 0.08, workshop: 0.03, gallery: 0.04, vending: 0.06, home: 0.02,
};
const NIGHT_SPOT = { bar: 1, club: 1, izakaya: 1, konbini: 1, arcade: 1, ramen: 1, booths: 1, stage: 1, lounge: 1, parlor: 1, food: 1 };
const PARKISH = { park: 1, pocketpark: 1, temple: 1 };
// where the friends of a group walk, by their place in it: [behind the first, beside]
const GROUP_AT = [[0, 0], [0.1, 0.55], [0.95, -0.35], [1.05, 0.5]];
const ROAM_KINDS = { lawn: 1, plaza: 1, court: 1, quay: 1 };
const PARK_DENS = 1.1;       // people per 1000 m2 of park (at its busiest)

let rs = (Date.now() ^ 0x5bd1e995) >>> 0;
function rnd() { rs ^= rs << 13; rs >>>= 0; rs ^= rs >>> 17; rs ^= rs << 5; rs >>>= 0; return rs / 4294967296; }
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrapA = (a) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
const pickW = (list) => { let t = 0; for (const [, w] of list) t += w; let r = rnd() * t; for (const [v, w] of list) { r -= w; if (r <= 0) return v; } return list[list.length - 1][0]; };
const isOpenAt = (kind, h) => { const H = HOURS[kind]; if (!H) return false; const hh = h < H[0] ? h + 24 : h; return hh >= H[0] && hh < H[1]; };

// who does not give way when somebody runs into them (on a seat, at their work)
const FIRM = { sit: 1, gsit: 1, shift: 1, enter: 1, work: 1, wait: 1, duty: 1, dodge: 1 };

const COLD = [1, 1, 0.6, 0.15, 0, 0, 0, 0, 0, 0.15, 0.55, 0.9];      // by month: how warmly people dress
export class People {
  constructor(game) {
    this.g = game;
    this.city = game.city;
    this.col = game.collision;
    this.nav = new Nav(game);
    this.render = game.scene ? new NPCRender(game.scene, DRAW_CAP, game.closet) : null;
    this.closet = this.render ? this.render.closet : new Closet(null, { cap: DRAW_CAP, share: 1 });
    this.closet.start();
    this.people = [];
    this.pool = [];
    this.groups = [];
    this.ids = 0;
    this.frame = 0;
    this.time = 0;
    this.scanT = 0;
    this.near = [];               // the block sides round the camera: [{ sd, w }]
    this.target = 0;
    this.fill = true;             // filling up (the start, after a jump): spawn anywhere unseen
    this.lastCam = null;
    this.grid = new Map();
    this.peds = [];               // people on a carriageway (for the traffic)
    this.pedPool = [];
    // the people near the player as solid bodies (the player and the driven car run into them)
    this.bodies = bodyList();
    if (this.col && this.col.addBodyList) this.col.addBodyList(this.bodies);
    // what people step round besides each other: animals on the ground, the player's car
    // (parked, or standing): [{ x, y, z, r, vx, vz, obj }], the first nObst in use
    this.obst = []; this.nObst = 0; this.fast = [];
    this.sounds = [];             // events for the audio: { type, x, y, z, ... }
    this.talkers = [];            // people talking near the camera (for the audio)
    this.benches = new Map();     // chunk id -> benches
    this.M = new Float32Array(NB * 12);
    this.frustum = new THREE.Frustum(); this._pm = new THREE.Matrix4(); this._sph = new THREE.Sphere();
    this.stats = { people: 0, target: 0, drawn: 0, groups: 0, sides: 0, ms: 0, navMs: 0, posed: 0 };
    this.enabled = true;
    this.rooms = new Rooms(this, rnd, isOpenAt);     // the people inside
    this.riders = new Riders(this);                  // .. on the platforms, in the trams and trains
    // chunks coming and going: the benches, and the network on them
    const W = game.world;
    if (W) {
      const pl = W.onLoad, pu = W.onUnload;
      W.onLoad = (ch, nc) => { if (pl) pl(ch, nc); this.loadChunk(ch.id, nc); };
      W.onUnload = (id) => { if (pu) pu(id); this.dropChunk(id); };
      for (const [id, nc] of W.near) this.loadChunk(id, nc);
    }
  }
  get cap() { const S = this.g.settings; return CAPS[(S && S.preset) || 'high'] || CAPS.high; }

  // ------------------------------------------------------------------ chunks
  loadChunk(id, nc) {
    const W = this.g.world, list = [];
    const notes = W && W.staticWild && W.staticWild.get(id) ? ((nc && nc.wild) || []).concat(W.staticWild.get(id)) : (nc && nc.wild) || [];
    for (const r of notes) {
      if (r.k !== 'bench' && r.k !== 'seat') continue;
      const fx = Math.sin(r.yaw), fz = Math.cos(r.yaw);
      // somewhere to stand in front of it
      const gy = this.nav.stand(r.x + fx * 0.62, r.z + fz * 0.62, r.y - 0.48, 0.3, 0.4, 0.2);
      if (gy === null) continue;
      if (this.col.ceilingAt(r.x, r.z, r.y + 0.05, 0.2) < r.y + 1.0) continue;
      list.push({ x: r.x, y: r.y, z: r.z, yaw: r.yaw, gy, seats: [null, null], chunk: id, quiet: r.k === 'seat' });
    }
    this.benches.set(id, list);
  }
  dropChunk(id) {
    this.nav.dropChunk(id);
    this.benches.delete(id);
  }
  benchesNear(x, z, r, out) {
    out.length = 0;
    const g = this.city.chunkGrid;
    // (padded by a cell: a chunk's props can stand a few metres over its edge)
    const i0 = Math.floor((x - r - g.x0) / g.C) - 1, i1 = Math.floor((x + r - g.x0) / g.C) + 1, j0 = Math.floor((z - r - g.z0) / g.C) - 1, j1 = Math.floor((z + r - g.z0) / g.C) + 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const a = this.benches.get(j * g.nx + i);
      if (a) for (const b of a) if (Math.abs(b.x - x) < r && Math.abs(b.z - z) < r) out.push(b);
    }
    return out;
  }

  // ------------------------------------------------------------------ the world round us
  env() {
    const g = this.g, tod = g.tod || { hours: 12, night: 0 }, w = g.weather || { rain: 0 };
    const E = this._E || (this._E = { hour: 12, night: 0, rain: 0 });
    E.hour = tod.hours ?? 12; E.night = tod.night || 0; E.rain = w.rain || 0;
    const m = monthOf(tod.day || 0); E.cold = Math.min(1, COLD[m] + (w.snow > 0.3 ? 0.4 : 0)); E.warm = m >= 5 && m <= 8;
    return E;
  }
  camPos() { return this.g.camera ? this.g.camera.position : this.g.player.pos; }
  profileOf(sd) {
    const blk = sd.blk;
    if (PARKISH[blk.type] || (blk.d && blk.d.type === 'park')) return 'park';
    return PROFILE[sd.dt] || 'com';
  }
  densOf(sd, E) {
    const pr = this.profileOf(sd);
    const h = E.hour, i = Math.floor(h) % 24, f = h - Math.floor(h);
    const C = CURVE[pr];
    const curve = C[i] * (1 - f) + C[(i + 1) % 24] * f;
    const base = pr === 'park' ? DENS.park : DENS[sd.dt] ?? 3;
    const edge = sd.edge.kind === 'arterial' ? 1.25 : sd.edge.kind === 'alley' ? 0.55 : 1;
    const rain = 1 - Math.min(0.55, E.rain * 0.6);
    return base * curve * edge * rain;
  }
  // every half second: the sides round the camera, how many people they want
  scan(P, E) {
    const city = this.city, g = city.chunkGrid, nav = this.nav, R = SIM_R;
    const M = 130;
    const i0 = Math.max(0, Math.floor((P.x - R - M - g.x0) / g.C)), i1 = Math.min(g.nx - 1, Math.floor((P.x + R + M - g.x0) / g.C));
    const j0 = Math.max(0, Math.floor((P.z - R - M - g.z0) / g.C)), j1 = Math.min(g.nz - 1, Math.floor((P.z + R + M - g.z0) / g.C));
    const near = this.near; near.length = 0;
    let want = 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const ch = city.chunks[j * g.nx + i];
      for (const blk of ch.blocks) {
        const dx = Math.max(blk.x0 - P.x, 0, P.x - blk.x1), dz = Math.max(blk.z0 - P.z, 0, P.z - blk.z1);
        if (dx * dx + dz * dz > (R + 6) * (R + 6)) continue;
        // inside a park: people strolling, sitting, picnicking (by the area in range)
        if (PARKISH[blk.type]) {
          const ox = Math.min(blk.x1, P.x + R) - Math.max(blk.x0, P.x - R), oz = Math.min(blk.z1, P.z + R) - Math.max(blk.z0, P.z - R);
          if (ox > 4 && oz > 4) {
            const h = E.hour, i = Math.floor(h) % 24, f = h - Math.floor(h), C = CURVE.park;
            const w = ox * oz * 0.785 / 1000 * PARK_DENS * (C[i] * (1 - f) + C[(i + 1) % 24] * f) * (1 - Math.min(0.85, E.rain * 1.1));
            if (w > 0.05) { near.push({ park: blk, w, use: blk.npcUse || 0 }); want += w; }
          }
        }
        for (let k = 0; k < 4; k++) {
          const sd = nav.side(blk, k);
          if (!sd.ready || !sd.nl) continue;
          // the part of it in range
          let inR = 0;
          for (let q = 0; q <= 4; q++) { const s = sd.len * q / 4; if ((nav.px(sd, s, 1) - P.x) ** 2 + (nav.pz(sd, s, 1) - P.z) ** 2 < R * R) inR++; }
          if (!inR) continue;
          const w = sd.len * inR / 5 / 100 * this.densOf(sd, E);
          near.push({ sd, w, use: 0 });
          want += w;
        }
      }
    }
    this.target = Math.min(this.cap, Math.round(want));
    this.stats.sides = near.length;
  }

  // ------------------------------------------------------------------ per frame
  update(dt) {
    if (!this.enabled) return;
    const t0 = performance.now();
    const g = this.g;
    this.frame++;
    this.time += dt;
    this.dt = dt;
    const P = this.camPos(), E = this.E = this.env();
    // a jump (the map, a train): fill the new place up from scratch
    if (this.lastCam && Math.hypot(P.x - this.lastCam.x, P.z - this.lastCam.z) > 60) { this.clearAll(); this.fill = true; }
    if (!this.lastCam) this.lastCam = { x: 0, z: 0 };
    this.lastCam.x = P.x; this.lastCam.z = P.z;
    const tn = performance.now();
    this.nav.pump(this.near.length ? 0.7 : 3, P.x, P.z);
    this.stats.navMs = performance.now() - tn;
    this.scanT -= dt;
    if (this.scanT <= 0) {
      this.scanT = 0.5; this.scan(P, E);
      const sd = this.near.length ? this.near[0].sd : null;
      this.styles = styleWeights(sd ? (this.profileOf(sd) === 'park' ? 'park' : sd.dt) : 'mixed', E.hour);
    }
    this.closet.tick(dt, this.people, this.styles);
    // (below the street nobody sees the people up there: they wait until one comes up again)
    const deep = !!(g.metro && g.metro.deep);
    if (deep) this.wasDeep = true; else if (this.wasDeep) { this.wasDeep = false; this.fill = true; }
    if (!deep) { this.rooms.sync(dt); this.populate(P); }
    // the people grid (for looking ahead)
    this.buildGrid();
    this.peds.length = 0;
    this.sounds.length = 0;
    this.talkers.length = 0;
    this.threats();
    this.gatherObst();
    for (let i = this.people.length - 1; i >= 0; i--) {
      const p = this.people[i];
      p.dist = Math.hypot(p.x - P.x, p.z - P.z);
      if ((p.dist > KEEP_R && !p.room && !p.ev) || p.gone) { this.remove(p); continue; }
      if (deep && !p.ug) continue;
      p.acc += dt;
      const every = p.dist > 60 ? 3 : p.dist > 40 ? 2 : 1;
      if ((this.frame + p.id) % every) continue;
      const d = Math.min(p.acc, 0.25);
      p.acc = 0;
      this.step(p, d);
      if (p.gone) { this.remove(p); continue; }
      if (p.onRoad) {
        const o = this.pedPool[this.peds.length] || (this.pedPool[this.peds.length] = { x: 0, z: 0, r: 0.38, vx: 0, vz: 0 });
        o.x = p.x; o.z = p.z; o.vx = p.vx; o.vz = p.vz;
        this.peds.push(o);
      }
    }
    if (!deep) for (const G of this.groups) this.groupStep(G, dt);
    this.groups = this.groups.filter((G) => G.members.length > 0);
    this.riders.update(dt);
    this.pushPlayer();
    this.updateBodies();
    this.stats.people = this.people.length;
    this.stats.target = this.target;
    this.stats.groups = this.groups.length;
    this.stats.ms = this.stats.ms * 0.95 + (performance.now() - t0) * 0.05;
  }
  clearAll() {
    this.rooms.clear(); this.riders.clear();
    for (let i = this.people.length - 1; i >= 0; i--) this.remove(this.people[i]);
    this.groups.length = 0;
    this.bodies.n = 0;
  }
  // the bodies round the player, where everyone is now (people on a bench are the bench's)
  updateBodies() {
    const B = this.bodies, pl = this.g.player;
    B.n = 0;
    if (!pl || !pl.pos) return;
    const X = pl.pos.x, Z = pl.pos.z;
    for (const p of this.people) {
      if (p.gone || p.st === 'sit' || p.st === 'shift') continue;
      if (Math.abs(p.x - X) > BODY_R || Math.abs(p.z - Z) > BODY_R) continue;
      pushBody(B, p, p.x, p.z, 0.25, p.y + 0.05, p.y + (p.st === 'gsit' || p.low ? 1.0 : 1.7));
    }
  }
  // animals on the ground and the player's car: in the way of people walking
  gatherObst() {
    let n = 0;
    const O = this.obst, pl = this.g.player;
    const add = (x, y, z, r, vx, vz, kind) => {
      const o = O[n] || (O[n] = { x: 0, y: 0, z: 0, r: 0, vx: 0, vz: 0, obj: true, kind: '' });
      o.x = x; o.y = y; o.z = z; o.r = r; o.vx = vx; o.vz = vz; o.kind = kind; n++;
    };
    const W = this.g.wildlife;
    if (W && W.bodies) for (let i = 0; i < W.bodies.n; i++) { const c = W.bodies[i]; add(c.ax, c.y0, c.az, c.r, c.body.vx || 0, c.body.vz || 0, 'animal'); }
    const T = this.g.traffic;
    if (T && pl) for (const V of [T.mine, T.drive]) {
      if (!V || Math.abs(V.x - pl.pos.x) > 80 || Math.abs(V.z - pl.pos.z) > 80) continue;
      const S = V.S, fx = Math.sin(V.yaw), fz = Math.cos(V.yaw), r = S.hw + 0.05;
      const sp = V === T.drive ? (V.u || 0) : 0;
      for (let k = 0; k < 4; k++) { const z = S.zMin + r + (S.zMax - S.zMin - 2 * r) * k / 3; add(V.x + fx * z, V.y || 0, V.z + fz * z, r, fx * sp, fz * sp, 'car'); }
    }
    const Cy = this.g.cycles; if (Cy && pl) for (const V of Cy.on ? [...Cy.left, Cy.on] : Cy.left) { if (Math.abs(V.x - pl.pos.x) > 80 || Math.abs(V.z - pl.pos.z) > 80) continue; const fx = Math.sin(V.yaw), fz = Math.cos(V.yaw); for (const z of [-0.45, 0.45]) add(V.x + fx * z, V.y || 0, V.z + fz * z, 0.36, fx * V.u, fz * V.u, 'car'); }
    if (T && T.crash && pl) for (const B of T.crash.B) { const S = B.S, fx = Math.sin(B.yaw), fz = Math.cos(B.yaw), r = S.hw + 0.05; if (Math.abs(B.x - pl.pos.x) < 80 && Math.abs(B.z - pl.pos.z) < 80) for (let k = 0; k < 4; k++) { const z = S.zMin + r + (S.zMax - S.zMin - 2 * r) * k / 3; add(B.x + fx * z, B.y, B.z + fz * z, r, B.vx, B.vz, 'car'); } }
    this.nObst = n;
  }

  // ------------------------------------------------------------------ population
  populate(P) {
    // (the crowd at a car meet comes on top of the people of the street)
    let fans = 0; for (const p of this.people) if (p.fan || p.ev === this.riders) fans++;
    const n = this.people.length - this.rooms.n - fans, T = this.target, all = T + this.rooms.n + fans;
    if (!this.near.length) return;
    if (n < T) {
      const fill = this.fill || n < T * 0.5;
      const tries = fill ? 8 : 2, end = performance.now() + (fill ? 2 : 0.8);
      for (let k = 0; k < tries && this.people.length < all && performance.now() < end; k++) this.spawnSomewhere(P, fill);
      if (this.people.length - this.rooms.n - fans >= T * 0.9) this.fill = false;
    } else if (n > T * 1.15 + 3 && this.frame % 20 === 0) {
      // too many (the hour moved on): put back one nobody is looking at
      for (const p of this.people) if (!p.grp && !p.room && !p.fan && p.dist > 30 && !this.inView(p.x, p.y + 1, p.z, 2)) { this.remove(p); break; }
    }
  }
  inView(x, y, z, r) {
    const cam = this.g.camera;
    if (!cam) return false;
    this._sph.center.set(x, y, z); this._sph.radius = r;
    return this.viewFrustum().intersectsSphere(this._sph);
  }
  viewFrustum() {
    if (this._ff !== this.frame) {
      this._ff = this.frame;
      const cam = this.g.camera;
      cam.updateMatrixWorld();
      this._pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      this.frustum.setFromProjectionMatrix(this._pm);
    }
    return this.frustum;
  }
  // where a new person may appear: unseen, or far, or out of a door
  hidden(x, y, z, P, fill) {
    const d = Math.hypot(x - P.x, z - P.z);
    if (d < (fill ? 9 : 14)) return false;
    if (d > 58) return true;
    if (!this.inView(x, y + 0.9, z, 1.2)) return true;
    // in view: only far enough off while filling
    return fill && d > 32;
  }
  pickSide() {
    let t = 0;
    const used = (e) => (e.park ? e.park.npcUse || 0 : e.sd.use);
    for (const e of this.near) t += Math.max(0.02, e.w - used(e) * 0.6);
    let r = rnd() * t;
    for (const e of this.near) { r -= Math.max(0.02, e.w - used(e) * 0.6); if (r <= 0) return e; }
    return this.near[this.near.length - 1];
  }
  spawnSomewhere(P, fill) {
    const e = this.pickSide();
    if (!e) return;
    if (e.park) { this.spawnParkInterior(e.park, P, fill); return; }
    const sd = e.sd;
    if (!sd || sd.dead) return;
    const nav = this.nav, E = this.E;
    const pr = this.profileOf(sd);
    const night = E.hour >= 19 || E.hour < 4;
    // some come out of a door (in view too)
    if (!fill && sd.stops.length && rnd() < 0.3) {
      const st = sd.stops[Math.floor(rnd() * sd.stops.length)];
      if (st.kind === 'door' && isOpenAt(st.vkind, E.hour) && this.canUseDoor(st.v, P)) { this.spawnFromDoor(sd, st); return; }
    }
    // a group?
    const gp = GROUPS[pr] * (pr === 'night' && night ? 1.6 : 1) * (E.rain > 0.3 ? 0.6 : 1);
    if (rnd() < gp) {
      if (pr === 'park' && rnd() < 0.5 && this.spawnParkGroup(sd, P, fill)) return;
      if (rnd() < 0.5 && this.spawnGathering(sd, P, fill, night)) return;
      if (this.spawnWalkGroup(sd, P, fill)) return;
    }
    // in a park: strolling inside it, on the grass, on a bench
    if (pr === 'park' && rnd() < 0.45 && this.spawnInPark(sd, P, fill)) return;
    // a single person: walking, or standing at a shop front / waiting about
    for (let k = 0; k < 6; k++) {
      const s = sd.s0 + nav.idx(sd, rnd() * sd.len) * STEP, j = Math.floor(rnd() * sd.nl);
      if (sd.ok[nav.idx(sd, s) * sd.nl + j] !== 1 || !nav.okAt(sd, s - 0.5, j) || !nav.okAt(sd, s + 0.5, j)) continue;
      const l = sd.lat[j];
      const x = nav.px(sd, s, l), z = nav.pz(sd, s, l), y = nav.yAt(sd, s, l);
      if (!this.hidden(x, y, z, P, fill) || this.crowded(x, z, 0.7)) continue;
      const p = this.make(sd, x, z);
      this.place(p, sd, s, l);
      if (sd.stops.length && rnd() < 0.18 * (BROWSE[sd.dt] || 1)) {
        const st = sd.stops[Math.floor(rnd() * sd.stops.length)];
        if (st.kind !== 'door' && st.occ < 2 && Math.abs(st.s - s) < 30) { p.goStop = st; }
      }
      if (rnd() < 0.08) this.idle(p, 4 + rnd() * 10);
      return;
    }
  }
  // a new person: their look (unlike the people round them), their walk
  make(sd, x, z, dt, style, o) {
    const E = this.E;
    const dtype = dt || (sd ? (this.profileOf(sd) === 'park' ? 'park' : sd.dt) : 'mixed');
    const W = styleWeights(dtype, E.hour);
    const near = [];
    for (const q of this.people) if (Math.abs(q.x - x) < 30 && Math.abs(q.z - z) < 30) near.push(q.L);
    let best = null, bs = 1e9;
    for (let k = 0; k < 3; k++) {
      const L = makeLook(this.closet, rnd, style || pickW(W), { rain: E.rain, night: E.night, cold: E.cold, warm: E.warm, ...o });
      let worst = 0;
      for (const o of near) worst = Math.max(worst, alike(L, o));
      if (worst < bs) { bs = worst; best = L; }
      if (worst <= 3) break;
    }
    const p = this.pool.pop() || { local: new Float32Array(NB * 12), k: {}, kt: {}, look: [0, 0], posed: false };
    for (const key in p.k) p.k[key] = 0;
    for (const key in p.kt) p.kt[key] = 0;
    p.id = ++this.ids; p.extra = null; p.inside = p.ug = false; p.noIdle = false; p.met = p.blind = null; p.blindT = 0; p.room = null; p.spot = null; p.seatOf = null; p.chat = 0; p.giveT = 0; p.next = null; p.idleK = -1; p.back = false; p.hold = null; p.duty = false; p.pushT = 0; p.hit = null; p.knockAt = -99; p.sh = null; p.mate = null; p.dish = null; p.glass = null; p.held = 0; p.wants = 0; p.late = 0; p.toStop = null;
    this.wear(p, best);
    p.seed2 = rnd() * 10; p.ph = rnd(); p.v = 0; p.vx = 0; p.vz = 0;
    p.vp = 1.28 * best.pace * (0.92 + rnd() * 0.16) * (E.rain > 0.3 ? 1.08 : 1);
    p.lp = rnd();                 // where across the pavement they like to walk
    p.x = x; p.z = z; p.y = 0; p.yaw = 0; p.yawT = 0;
    p.st = 'walk'; p.t = 0; p.acc = 0; p.dist = 0; p.gone = p.away = false; p.onRoad = false;
    p.sd = null; p.s = 0; p.l = 0; p.lt = 0; p.dir = 1; p.think = 0; p.stuck = 0;
    p.xg = null; p.xu = 0; p.xp = 0; p.wait = 0;
    p.stop = null; p.goStop = null; p.bench = null; p.seat = 0; p.gv = 0; p.path = null; p.pi = 0; p.door = null;
    p.grp = null; p.gi = 0; p.noX = 0; p.fromBlk = null; p.park = null; p.roamN = 0; p.after = null;
    p.goal = this.newGoal(x, z);
    p.goalT = 60 + rnd() * 90;
    p.lookT = rnd() * 3; p.look[0] = p.look[1] = 0; p.lookTo = [0, 0];
    p.phoneT = 20 + rnd() * 120; p.phoneWalk = rnd() < 0.1;
    p.idleT = 30 + rnd() * 120;
    p.kt.umb = best.umbrella ? 1 : 0; p.k.umb = p.kt.umb;
    p.kt.carry = best.carry; p.k.carry = best.carry;
    p.kt.pockets = rnd() < 0.3 ? 1 : 0;
    p.posed = false; p.poseAcc = 0;
    p.stepPh = 0; p.talk = 0; p.laughT = 0;
    p.lean = best.style === 'business' ? 0.03 : 0; p.phoneOn = false;
    p.avoidT = 0; p.dodge = 0; p.fan = null; p.ev = null; p.A = null; p.mv = null; p.mw = null; p.mb = 0; p.mvE = 6; p.firm = false; p.prop = null; p.low = false; p.pet = false; p.play = 0; p.cr = p.air = p.psh = 0; p.side = 1; p.into = null; p.watch = null;
    this.people.push(p);
    return p;
  }
  wear(p, L) { p.L = L; p.G = L.G; p.sc = L.sc; p.S = L.S; p.legK = L.legK; p.longHair = L.longHair; p.bagR = L.bagR; p.strideM = 1.36; }
  remove(p) {
    if (p.away) return;                       // (already put back)
    this.leave(p);
    if (p.room) this.rooms.out(p);
    if (p.grp) this.ungroup(p);
    if (p.sd) p.sd.use = Math.max(0, p.sd.use - 1);
    if (p.park) { p.park.npcUse = Math.max(0, (p.park.npcUse || 0) - 1); p.park = null; }
    if (p.xg) p.xg.users = Math.max(0, p.xg.users - 1);
    p.sd = null; p.xg = null;
    const i = this.people.indexOf(p);
    if (i >= 0) { this.people[i] = this.people[this.people.length - 1]; this.people.pop(); }
    p.gone = p.away = true; p.ev = null;
    this.pool.push(p);
  }
  // put p on side sd at (s, l), facing along it (toward its goal)
  place(p, sd, s, l) {
    if (p.sd) p.sd.use = Math.max(0, p.sd.use - 1);
    p.sd = sd; sd.use++;
    p.s = s; p.l = l; p.lt = l;
    const nav = this.nav;
    p.x = nav.px(sd, s, l); p.z = nav.pz(sd, s, l);
    p.y = nav.yAt(sd, s, l);
    const gx = p.goal.x - p.x, gz = p.goal.z - p.z;
    p.dir = gx * sd.tx + gz * sd.tz >= 0 ? 1 : -1;
    if (rnd() < 0.15) p.dir = -p.dir;
    p.yaw = p.yawT = Math.atan2(sd.tx * p.dir, sd.tz * p.dir);
    p.st = 'walk';
    p.v = p.vp * 0.8;
  }
  newGoal(x, z) {
    const a = rnd() * TAU, d = 40 + rnd() * 90;
    return { x: x + Math.cos(a) * d, z: z + Math.sin(a) * d };
  }
  crowded(x, z, r, skip = null) {
    for (const q of this.people) if (q !== skip && Math.abs(q.x - x) < r && Math.abs(q.z - z) < r) return true;
    return !!this.obstNear(x, z, BODY.r + 0.12);
  }
  // an animal or a car (this.obst) touching a person standing at (x, z)
  obstNear(x, z, r) {
    for (let i = 0; i < this.nObst; i++) {
      const o = this.obst[i], R = r + o.r, dx = o.x - x, dz = o.z - z;
      if (dx * dx + dz * dz < R * R) return o;
    }
    return null;
  }
  canUseDoor(v, P) {
    const I = this.g.interiors;
    if (I && I.inside === v) return false;
    if (this.g.story && this.g.story.jobs.door === v) return false;   // (somebody rings there)
    // doors are only seen to open on venues that are open; elsewhere only well away
    const open = I && I.open && I.open.has(v);
    return open || Math.hypot(v.approach.x - P.x, v.approach.z - P.z) > 50;
  }

  // ------------------------------------------------------------------ groups
  spawnWalkGroup(sd, P, fill) {
    const nav = this.nav;
    for (let k = 0; k < 5; k++) {
      const s = sd.s0 + nav.idx(sd, 3 + rnd() * Math.max(0, sd.len - 6)) * STEP, j = Math.floor(rnd() * sd.nl);
      if (!nav.clearRun(sd, s - 2, s + 2, j)) continue;
      const l = sd.lat[j], x = nav.px(sd, s, l), z = nav.pz(sd, s, l), y = nav.yAt(sd, s, l);
      if (!this.hidden(x, y, z, P, fill) || this.crowded(x, z, 2)) continue;
      const n = rnd() < 0.6 ? 2 : rnd() < 0.7 ? 3 : 4;
      const G = { kind: 'walk', members: [], t: 0, speaker: 0, talkT: 2, laughT: 10 + rnd() * 20 };
      const lead = this.make(sd, x, z);
      this.place(lead, sd, s, l);
      this.join(G, lead);
      const pace = lead.vp * 0.92;
      lead.vp = pace;
      for (let i = 1; i < n; i++) {
        // beside the first or behind, as they walk (GROUP_AT), on clear samples
        const sgn = sd.lat[0] < sd.lat[sd.nl - 1] ? 1 : -1;
        const lj = nav.slot(sd, l + GROUP_AT[Math.min(i, 3)][1] * sgn);
        let back = GROUP_AT[Math.min(i, 3)][0] + (i > 3 ? 0.9 : 0);
        if (lj === j) back = Math.max(back, 0.85 * i);
        const si = sd.s0 + nav.idx(sd, s - lead.dir * back) * STEP;
        if (!nav.okAt(sd, si, lj) || this.crowded(nav.px(sd, si, sd.lat[lj]), nav.pz(sd, si, sd.lat[lj]), 0.5)) continue;
        const q = this.make(sd, nav.px(sd, si, sd.lat[lj]), nav.pz(sd, si, sd.lat[lj]));
        q.goal = lead.goal;
        this.place(q, sd, si, sd.lat[lj]);
        q.dir = lead.dir; q.yaw = q.yawT = lead.yaw;
        q.vp = pace;
        this.join(G, q);
      }
      this.groups.push(G);
      return true;
    }
    return false;
  }
  join(G, p) { p.grp = G; p.gi = G.members.length; G.members.push(p); }
  ungroup(p) {
    const G = p.grp;
    if (!G) return;
    const i = G.members.indexOf(p);
    if (i >= 0) G.members.splice(i, 1);
    G.members.forEach((q, k) => (q.gi = k));
    if (G.speaker >= G.members.length) G.speaker = 0;
    p.grp = null;
    if (G.members.length === 1) this.ungroup(G.members[0]);
  }
  // a few people standing together talking: outside a bar or a konbini, at a shop, anywhere
  // on a wide pavement
  spawnGathering(sd, P, fill, night) {
    const nav = this.nav;
    let spots = sd.stops.filter((st) => st.occ === 0 && (st.kind === 'konbini' || (st.kind === 'door' && (night ? NIGHT_SPOT[st.vkind] : st.vkind === 'cafe' || st.vkind === 'konbini' || st.vkind === 'arcade'))));
    let s, l;
    if (spots.length) { const st = spots[Math.floor(rnd() * spots.length)]; s = st.s + (rnd() < 0.5 ? -1 : 1) * (st.kind === 'door' ? 1.9 + rnd() * 0.8 : rnd() * 1.2); st.occ += 3; }
    else if (sd.walk === 'pave' && sd.sw >= 3) s = 2 + rnd() * (sd.len - 4);
    else if (sd.walk === 'edge' && sd.nl >= 3 && rnd() < 0.4) s = 2 + rnd() * (sd.len - 4);
    else return false;
    if (s < 1.5 || s > sd.len - 1.5) return false;
    l = sd.walk === 'pave' ? sd.lat[Math.max(0, sd.nl - 2)] : sd.lat[1];
    const cx = nav.px(sd, s, l), cz = nav.pz(sd, s, l), cy = nav.yAt(sd, s, l);
    if (!this.hidden(cx, cy, cz, P, fill) || this.crowded(cx, cz, 2.2)) return false;
    const n = 2 + Math.floor(rnd() * (night ? 4 : 3));
    const R = 0.42 + n * 0.1;
    const G = { kind: 'gather', members: [], t: 40 + rnd() * 200, cx, cz, speaker: 0, talkT: 2, laughT: 8 + rnd() * 20, sd, s };
    const a0 = rnd() * TAU;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * TAU + (rnd() - 0.5) * 0.5;
      const x = cx + Math.cos(a) * R * (0.85 + rnd() * 0.3), z = cz + Math.sin(a) * R * (0.85 + rnd() * 0.3);
      const y = nav.stand(x, z, cy, 0.35, 0.35, 0.2);
      if (y === null) continue;
      const p = this.make(sd, x, z);
      p.sd = sd; sd.use++; p.s = s; p.l = l;
      p.x = x; p.z = z; p.y = y;
      p.yaw = p.yawT = Math.atan2(cx - x, cz - z) + (rnd() - 0.5) * 0.4;
      p.st = 'chat'; p.t = G.t;
      p.kt.walk = 0; p.k.walk = 0;
      if (rnd() < 0.25) p.kt.pockets = 1;
      this.join(G, p);
    }
    if (G.members.length < 2) { for (const p of [...G.members]) this.remove(p); return false; }
    this.groups.push(G);
    return true;
  }
  groupStep(G, dt) {
    const M = G.members;
    if (!M.length) return;
    // who is talking: it moves round the group; now and then they all laugh
    G.talkT -= dt;
    if (G.talkT <= 0) { G.talkT = 1.5 + rnd() * 4.5; G.speaker = Math.floor(rnd() * M.length); }
    G.laughT -= dt;
    if (G.laughT <= 0) {
      G.laughT = 12 + rnd() * 35;
      const P = this.camPos();
      for (const p of M) if (rnd() < 0.7) { p.laughT = 1 + rnd() * 1.2; if (p.dist < 30) this.sounds.push({ type: 'laugh', x: p.x, y: p.y + 1.5, z: p.z, voice: p.L.voice, pres: p.L.pres }); }
      void P;
    }
    if (G.kind === 'gather' || G.kind === 'park') {
      G.t -= dt;
      if (G.t <= 0) this.disperse(G);
    }
  }
  // the gathering breaks up: they walk off, some together
  disperse(G) {
    const M = [...G.members];
    G.members.length = 0;
    for (const p of M) { p.grp = null; }
    let pair = null;
    for (const p of M) {
      if (p.st === 'gsit') { p.kt.gnd = 0; }
      if (p.park) { this.roam(p, 1e9); continue; }
      const ok = this.backToSide(p);
      if (!ok) { this.exitTo(p); continue; }
      if (pair && rnd() < 0.5) {
        if (!pair.grp) { const W = { kind: 'walk', members: [], t: 0, speaker: 0, talkT: 2, laughT: 15 + rnd() * 20 }; this.join(W, pair); this.groups.push(W); }
        this.join(pair.grp, p);
        p.goal = pair.goal; p.vp = pair.vp;
      } else pair = p;
    }
  }

  // ------------------------------------------------------------------ at a car meet
  // a few people standing together at (x, z), looking at each other or towards face [x, z]
  // (traffic/meets.js; key: what they belong to): who they are, or null if they can't appear now
  fans(key, x, z, n, face, fill) {
    const P = this.camPos(), y0 = this.col.baseHeight(x, z);
    if (!this.hidden(x, y0, z, P, fill) || this.people.length > this.cap + 40) return null;
    const a0 = face ? Math.atan2(face[0] - x, face[1] - z) : rnd() * TAU, out = [];
    const G = { kind: 'gather', members: [], t: 1e9, cx: x, cz: z, speaker: 0, talkT: 2, laughT: 8 + rnd() * 20 };
    for (let i = 0; i < n; i++) {
      // side by side when there is something to see, else in a round
      const R = 0.42 + n * 0.1, a = a0 + (i / n) * TAU + (rnd() - 0.5) * 0.5, o = (i - (n - 1) / 2) * (0.72 + rnd() * 0.12), b = (rnd() - 0.5) * 0.4;
      const px = face ? x + Math.cos(a0) * o + Math.sin(a0) * b : x + Math.sin(a) * R, pz = face ? z - Math.sin(a0) * o + Math.cos(a0) * b : z + Math.cos(a) * R;
      const y = this.nav.stand(px, pz, y0, 0.5, 0.5, 0.2);
      if (y === null) continue;
      const p = this.make(null, px, pz, 'entertainment');
      p.x = px; p.z = pz; p.y = y; p.fan = key;
      p.yaw = p.yawT = face ? a0 + (rnd() - 0.5) * 0.5 : Math.atan2(x - px, z - pz) + (rnd() - 0.5) * 0.4;
      p.watch = face ? { x: face[0], z: face[1] } : null;
      p.st = 'chat'; p.t = 1e9; p.kt.walk = 0; p.k.walk = 0; p.kt.carry = p.k.carry = 0;
      if (rnd() < 0.3) p.kt.pockets = 1; else if (rnd() < 0.3) { p.kt.phone = 1; this.syncPhone(p); }
      this.join(G, p); out.push(p);
    }
    if (!out.length) return null;
    this.groups.push(G);
    return out;
  }
  // run for it: away from (cx, cz), or to a car door (to: { x, z, into })
  flee(p, cx, cz, to) {
    if (p.gone || p.hit) return;
    p.mv = null; p.firm = p.low = false; p.kt.sit = p.kt.gnd = 0;
    this.leave(p);
    if (p.grp) this.ungroup(p);
    p.st = 'flee'; p.t = 0; p.path = null; p.watch = null; p.wayA = Math.atan2(p.x - cx, p.z - cz) + (rnd() - 0.5) * 1.2; p.runTo = to; p.into = to ? to.into : null;
    p.vRun = 3.3 + rnd() * 1.1; p.kt.phone = 0; p.kt.pockets = 0; p.kt.talk = 0; p.phoneOn = false; p.turnT = 0; p.wait = rnd() * 0.7;
    if (p.dist < 30 && rnd() < 0.4) this.sounds.push({ type: 'gasp', x: p.x, y: p.y + 1.5, z: p.z, voice: p.L.voice, pres: p.L.pres });
  }
  fleeStep(p, dt) {
    p.t += 2 * dt;                                       // (step() counts it down)
    if (p.t < p.wait) { p.v = 0; return; }
    const q = p.runTo;
    let a = p.wayA, d = 99;
    if (q) {
      d = Math.hypot(q.x - p.x, q.z - p.z); a = Math.atan2(q.x - p.x, q.z - p.z);
      if (d < 0.5) { p.gone = true; const T = this.g.traffic; if (T) T.sounds.push({ type: 'doorClose', x: p.x, z: p.z }); return; }
      if (p.t > 10) { p.runTo = null; p.into = null; }
    } else if (p.dist > 62 || (p.t > 5 && p.dist > 18 && !this.inView(p.x, p.y + 1, p.z, 1.2))) { p.gone = true; return; }
    else if (p.t > 16) { p.v = 0; p.vp *= 1.15; p.fan = null; this.exitTo(p); return; }
    // the way ahead: straight on, or past what stands there
    if ((p.turnT -= dt) <= 0 || !p.runA) {
      p.turnT = 0.18; p.runA = null;
      for (const o of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4]) {
        const b = a + o * (p.id & 1 ? 1 : -1), r = q && d < 2.2 ? Math.min(d, 0.4) : 1.3;
        if (this.nav.stand(p.x + Math.sin(b) * r, p.z + Math.cos(b) * r, p.y, 0.45, 0.6, 0.2) === null && !(q && d < 1.6)) continue;
        p.runA = [Math.sin(b), Math.cos(b)]; if (o && !q) p.wayA = b; break;
      }
    }
    const go = p.runA ? p.vRun * (q && d < 1.2 ? 0.5 : 1) : 0;
    p.v += clamp(go - p.v, -8 * dt, 6 * dt);
    if (!p.runA) return;
    const k = Math.min(p.v * dt, q ? d : 9);
    p.x += p.runA[0] * k; p.z += p.runA[1] * k; p.vx = p.runA[0] * p.v; p.vz = p.runA[1] * p.v;
    p.yawT = Math.atan2(p.runA[0], p.runA[1]);
    const g = this.col.groundAt(p.x, p.z, p.y + 0.45);
    if (g > p.y - 0.8) p.y += (g - p.y) * Math.min(1, dt * 12);
    p.onRoad = true;
  }

  // ------------------------------------------------------------------ parks
  parkSpots(x, z, r) {
    const W = this.g.wildlife;
    if (!W) return [];
    const out = W.near(x, z, r, 0xff, this._ps || (this._ps = []));
    return out.filter((s) => ROAM_KINDS[s.k] && !s.roof);
  }
  // straight line clear for a person?
  lineClear(x0, y0, z0, x1, z1) {
    const d = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(d / 0.5));
    let y = y0;
    for (let k = 1; k <= n; k++) {
      const t = k / n, g = this.nav.stand(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, y, 0.36, 0.36, 0.22);
      if (g === null) return null;
      y = g;
    }
    return y;
  }
  spawnInPark(sd, P, fill) {
    const blk = sd.blk;
    const cx = (blk.x0 + blk.x1) / 2, cz = (blk.z0 + blk.z1) / 2;
    const r = Math.min(SIM_R, Math.max(blk.x1 - blk.x0, blk.z1 - blk.z0) / 2 + 10);
    const spots = this.parkSpots(P.x, P.z, r).filter((s) => s.x > blk.x0 - 6 && s.x < blk.x1 + 6 && s.z > blk.z0 - 6 && s.z < blk.z1 + 6);
    void cx; void cz;
    // a bench?
    if (rnd() < 0.35) {
      const bs = this.benchesNear(P.x, P.z, SIM_R, this._bn || (this._bn = []));
      for (let k = 0; k < 4 && bs.length; k++) {
        const b = bs[Math.floor(rnd() * bs.length)];
        const seat = b.seats[0] ? b.seats[1] ? -1 : 1 : 0;
        if (seat < 0) continue;
        const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
        if (!this.hidden(b.x, b.gy, b.z, P, fill)) continue;
        const p = this.make(sd, b.x, b.z);
        p.sd = sd; sd.use++;
        this.sitOn(p, b, seat, true);
        void fx; void fz;
        return true;
      }
    }
    for (let k = 0; k < 4 && spots.length; k++) {
      const s = spots[Math.floor(rnd() * spots.length)];
      if (!this.hidden(s.x, s.y, s.z, P, fill) || this.crowded(s.x, s.z, 1.5)) continue;
      const y = this.nav.stand(s.x, s.z, s.y, 0.3, 0.3, 0.22);
      if (y === null) continue;
      const p = this.make(sd, s.x, s.z);
      p.sd = sd; sd.use++;
      p.x = s.x; p.z = s.z; p.y = y; p.yaw = p.yawT = rnd() * TAU;
      if (s.k === 'lawn' && rnd() < 0.5) this.groundSit(p, 30 + rnd() * 120);
      else if (s.k === 'quay') { this.idle(p, 10 + rnd() * 40); p.yaw = p.yawT = this.waterYaw(s.x, s.z, p.yaw); }
      else this.roam(p, 3);
      return true;
    }
    return false;
  }
  // somebody in a park (away from its edges): strolling, on the grass, on a bench, at the
  // water; or a few friends together
  spawnParkInterior(blk, P, fill) {
    const inBlk = (x, z) => x > blk.x0 + 1 && x < blk.x1 - 1 && z > blk.z0 + 1 && z < blk.z1 - 1;
    const setup = (p) => { p.park = blk; blk.npcUse = (blk.npcUse || 0) + 1; p.roamN = 1e9; };
    if (rnd() < 0.3) {
      const G = this.parkGroup(P, fill, inBlk, 'park');
      if (G) { for (const p of G.members) setup(p); return true; }
    }
    if (rnd() < 0.3) {
      const bs = this.benchesNear(P.x, P.z, SIM_R, this._bn || (this._bn = []));
      for (let k = 0; k < 4 && bs.length; k++) {
        const b = bs[Math.floor(rnd() * bs.length)];
        const seat = !b.seats[0] ? 0 : !b.seats[1] ? 1 : -1;
        if (seat < 0 || !inBlk(b.x, b.z) || !this.hidden(b.x, b.gy, b.z, P, fill)) continue;
        const p = this.make(null, b.x, b.z, 'park');
        setup(p);
        this.sitOn(p, b, seat, true);
        return true;
      }
    }
    const spots = this.parkSpots(P.x, P.z, SIM_R).filter((s) => inBlk(s.x, s.z));
    for (let k = 0; k < 5 && spots.length; k++) {
      const s = spots[Math.floor(rnd() * spots.length)];
      if (!this.hidden(s.x, s.y, s.z, P, fill) || this.crowded(s.x, s.z, 1.5)) continue;
      const y = this.nav.stand(s.x, s.z, s.y, 0.3, 0.3, 0.22);
      if (y === null) continue;
      const p = this.make(null, s.x, s.z, 'park');
      setup(p);
      p.x = s.x; p.z = s.z; p.y = y; p.yaw = p.yawT = rnd() * TAU;
      if (s.k === 'lawn' && rnd() < 0.35) this.groundSit(p, 30 + rnd() * 150);
      else if (s.k === 'quay') { this.idle(p, 10 + rnd() * 40); p.yaw = p.yawT = this.waterYaw(s.x, s.z, p.yaw); }
      else { this.roam(p, 1e9); }
      return true;
    }
    return false;
  }
  // a few friends sitting on the grass
  spawnParkGroup(sd, P, fill) {
    const blk = sd.blk;
    const G = this.parkGroup(P, fill, (x, z) => x > blk.x0 - 4 && x < blk.x1 + 4 && z > blk.z0 - 4 && z < blk.z1 + 4, null, sd);
    return !!G;
  }
  parkGroup(P, fill, inside, dt, sd = null) {
    const spots = this.parkSpots(P.x, P.z, SIM_R).filter((s) => (s.k === 'lawn' || s.k === 'plaza') && inside(s.x, s.z));
    for (let k = 0; k < 3 && spots.length; k++) {
      const s = spots[Math.floor(rnd() * spots.length)];
      if (!this.hidden(s.x, s.y, s.z, P, fill) || this.crowded(s.x, s.z, 3)) continue;
      const n = 2 + Math.floor(rnd() * 3), R = 0.55 + n * 0.12;
      const sit = s.k === 'lawn' && rnd() < 0.75;
      const G = { kind: 'park', members: [], t: 60 + rnd() * 240, cx: s.x, cz: s.z, speaker: 0, talkT: 2, laughT: 6 + rnd() * 20 };
      const a0 = rnd() * TAU;
      for (let i = 0; i < n; i++) {
        const a = a0 + (i / n) * TAU + (rnd() - 0.5) * 0.4;
        const x = s.x + Math.cos(a) * R, z = s.z + Math.sin(a) * R;
        const y = this.nav.stand(x, z, s.y, 0.3, 0.3, 0.25);
        if (y === null) continue;
        const p = this.make(sd, x, z, dt);
        if (sd) { p.sd = sd; sd.use++; }
        p.x = x; p.z = z; p.y = y;
        p.yaw = p.yawT = Math.atan2(s.x - x, s.z - z);
        if (sit) this.groundSit(p, G.t + 5); else { p.st = 'chat'; p.t = G.t; }
        this.join(G, p);
      }
      if (G.members.length < 2) { for (const p of [...G.members]) this.remove(p); continue; }
      this.groups.push(G);
      return G;
    }
    return null;
  }
  // off somewhere: back to the pavement, or on round the park; if neither, they wait a while
  // (and go once nobody sees them)
  exitTo(p) {
    if (!p.park && this.backToSide(p)) return;
    if (this.parkSpots(p.x, p.z, 28).length) { this.roam(p, p.park ? 1e9 : 2); return; }
    if (p.park && this.backToSide(p)) return;
    if (p.dist > 40 || !this.inView(p.x, p.y + 1, p.z, 1.2)) { p.gone = true; return; }
    this.idle(p, 8 + rnd() * 10);
  }
  waterYaw(x, z, yaw) {
    const city = this.city;
    let best = yaw, bd = 1e9;
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * TAU, d = Math.min(city.waterSD(x + Math.sin(a) * 6, z + Math.cos(a) * 6), city.coastSD(x + Math.sin(a) * 6, z + Math.cos(a) * 6));
      if (d < bd) { bd = d; best = a; }
    }
    return best;
  }
  groundSit(p, t) {
    p.st = 'gsit'; p.t = t; p.gv = rnd() < 0.5 ? 0 : 1;
    p.kt.walk = 0; p.kt.gnd = 1; p.k.gnd = 1; p.k.walk = 0; p.v = 0;
  }
  // stroll in the park: from spot to spot
  roam(p, n) {
    p.st = 'roam'; p.roamN = n; p.path = null; p.t = 0;
    p.kt.gnd = 0; p.kt.sit = 0;
  }
  roamNext(p) {
    if (p.roamN-- <= 0) { p.roamN = 0; if (!this.backToSide(p)) this.exitTo(p); return; }
    const spots = this.parkSpots(p.x, p.z, 28);
    for (let k = 0; k < 4 && spots.length; k++) {
      const s = spots[Math.floor(rnd() * spots.length)];
      const d = Math.hypot(s.x - p.x, s.z - p.z);
      if (d < 4) continue;
      const y = this.lineClear(p.x, p.y, p.z, s.x, s.z);
      if (y === null) continue;
      p.path = [{ x: s.x, y, z: s.z, k: s.k }]; p.pi = 0;
      return;
    }
    // nowhere to go from here: look about, then back to the streets
    this.idle(p, 4 + rnd() * 8);
    if (!p.park) p.roamN = 0;
  }
  // from wherever p is (a park, a gathering, a door) back onto the nearest side
  backToSide(p) {
    const nav = this.nav;
    const at = nav.locate(p.x, p.z, 3);
    if (!at) return false;
    const sd = nav.ready(at.blk, at.k);
    if (!sd || !sd.nl) return false;
    // the nearest clear sample, reachable in a straight line
    const s0 = clamp(at.s, 0, sd.len);
    for (const ds of [0, 1, -1, 2, -2, 3, -3, 5, -5]) {
      const s = s0 + ds;
      if (s < 0 || s > sd.len) continue;
      const j = nav.slot(sd, at.l);
      for (const jj of [j, 0, sd.nl - 1]) {
        if (!nav.okAt(sd, s, jj)) continue;
        const x = nav.px(sd, s, sd.lat[jj]), z = nav.pz(sd, s, sd.lat[jj]);
        if (Math.hypot(x - p.x, z - p.z) > 0.3 && this.lineClear(p.x, p.y, p.z, x, z) === null) continue;
        p.path = [{ x, y: nav.yAt(sd, s, sd.lat[jj]), z }]; p.pi = 0;
        p.st = 'join'; p.join = { sd, s, l: sd.lat[jj] };
        p.kt.sit = 0; p.kt.gnd = 0; p.kt.talk = 0;
        if (p.sd !== sd) { if (p.sd) p.sd.use = Math.max(0, p.sd.use - 1); p.sd = sd; sd.use++; }
        return true;
      }
    }
    return false;
  }

  // ------------------------------------------------------------------ benches
  sitOn(p, b, seat, now) {
    b.seats[seat] = p;
    p.bench = b; p.benchSeat = seat;
    const off = (seat ? 0.42 : -0.42) + (rnd() - 0.5) * 0.08;
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw);
    p.sitX = b.x + c * off + s * 0.03; p.sitZ = b.z - s * off + c * 0.03;
    p.seat = b.y - b.gy;
    if (now) {
      p.x = p.sitX; p.z = p.sitZ; p.y = b.gy; p.yaw = p.yawT = b.yaw;
      p.st = 'sit'; p.t = 30 + rnd() * 150;
      p.kt.sit = 1; p.k.sit = 1; p.kt.walk = 0; p.k.walk = 0;
      if (rnd() < 0.35) p.kt.phone = 1;
    } else {
      // walk to the front of it first
      p.st = 'tobench';
      p.path = [{ x: p.sitX + s * 0.6, y: b.gy, z: p.sitZ + c * 0.6 }]; p.pi = 0;
    }
  }
  leave(p) {
    if (p.bench) { p.bench.seats[p.benchSeat] = null; p.bench = null; }
    if (p.stop) { p.stop.occ = Math.max(0, p.stop.occ - 1); p.stop = null; }
  }

  // ------------------------------------------------------------------ doors
  spawnFromDoor(sd, st) {
    const v = st.v, I = this.g.interiors;
    const F = v.F, d0 = v.doors[0];
    const dc = (d0.x0 + d0.x1) / 2;
    const p = this.make(sd, v.inside.x, v.inside.z);
    p.sd = sd; sd.use++;
    const open = I && I.open && I.open.has(v);
    const sx = open ? v.inside.x : F.wx(dc, -0.2), sz = open ? v.inside.z : F.wz(dc, -0.2);
    p.x = sx; p.z = sz; p.y = v.approach.y;
    p.yaw = p.yawT = Math.atan2(F.s, F.c);
    const l = st.l, sp = { x: this.nav.px(sd, st.s, l), y: st.y, z: this.nav.pz(sd, st.s, l) };
    p.path = [{ x: F.wx(dc, 0.3), y: v.approach.y, z: F.wz(dc, 0.3), door: v }, { x: v.approach.x, y: v.approach.y, z: v.approach.z }, sp];
    p.pi = 0; p.st = 'join'; p.join = { sd, s: st.s, l: sd.lat[this.nav.slot(sd, l)] };
    p.door = v;
    if (open) I.npcDoor(v, 0);
  }
  goInto(p, st) {
    const v = st.v, F = v.F, d0 = v.doors[0], dc = (d0.x0 + d0.x1) / 2;
    const I = this.g.interiors, open = I && I.open && I.open.has(v);
    p.st = 'enter';
    p.path = [{ x: v.approach.x, y: v.approach.y, z: v.approach.z }, { x: F.wx(dc, 0.25), y: v.approach.y, z: F.wz(dc, 0.25), door: v }, { x: open ? v.inside.x : F.wx(dc, -0.5), y: v.approach.y, z: open ? v.inside.z : F.wz(dc, -0.5), end: true }];
    p.pi = 0; p.door = v; p.waitT = p.sqT = 0;
    if (p.grp && p.grp.kind === 'walk' && p.gi === 0) p.grp.enter = st;
  }

  // ------------------------------------------------------------------ dangers
  // the player's car coming at people, fast
  threats() {
    const T = this.g.traffic, d = (T && T.drive) || (this.g.cycles && this.g.cycles.on);
    this.car = null; this.fast.length = 0;
    // (the ones making off from a meet)
    if (T && T.meets) { const P = this.camPos(); for (const L of [T.meets.actors, T.cars]) for (const c of L) if ((c.rush || c.role === 'leave') && c.v > 2 && Math.abs(c.x - P.x) + Math.abs(c.z - P.z) < 80) this.fast.push({ x: c.x, z: c.z, fx: c.fx, fz: c.fz, v: c.v, hw: c.S.hw, len: 2.4 }); }
    // (.. and the ones knocked about by a crash)
    if (T && T.crash) for (const B of T.crash.B) { const v = Math.hypot(B.vx, B.vz); if (v > 1.5) this.fast.push({ x: B.x, z: B.z, fx: B.vx / v, fz: B.vz / v, v, hw: B.S.hw + 0.8, len: 2.4 }); }
    if (!d) { if (this.fast.length) this.car = this.fast[0]; return; }
    const sp = Math.abs(d.u || 0);
    if (sp < 0.6) { if (this.fast.length) this.car = this.fast[0]; return; }
    this.car = { x: d.x, z: d.z, fx: Math.sin(d.yaw) * Math.sign(d.u), fz: Math.cos(d.yaw) * Math.sign(d.u), v: sp, hw: d.cycle ? -0.2 : (d.S && d.S.hw) || 0.9, len: 2.4 };
    this.fast.push(this.car);
  }
  danger(p) {
    for (const c of this.fast) {
      const rx = p.x - c.x, rz = p.z - c.z;
      const a = rx * c.fx + rz * c.fz, b = Math.abs(rx * c.fz - rz * c.fx);
      if (a > -1 && a < c.v * 1.6 + 3 && b < c.hw + 1.2) { this.car = c; return true; }
    }
    return false;
  }

  // ------------------------------------------------------------------ the grid
  buildGrid() {
    const G = this.grid;
    for (const a of G.values()) a.length = 0;
    for (const p of this.people) {
      const k = Math.floor(p.x / CELL) * 65536 + Math.floor(p.z / CELL);
      let a = G.get(k);
      if (!a) G.set(k, (a = []));
      a.push(p);
    }
    if (this.frame % 300 === 0) for (const [k, a] of G) if (!a.length) G.delete(k);
  }
  // the nearest person (or the player) ahead of p within r along (fx, fz), within half-width w
  ahead(p, fx, fz, r, w) {
    let best = r, who = null;
    const i0 = Math.floor((p.x - r) / CELL), i1 = Math.floor((p.x + r) / CELL), j0 = Math.floor((p.z - r) / CELL), j1 = Math.floor((p.z + r) / CELL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const a = this.grid.get(i * 65536 + j);
      if (!a) continue;
      for (const q of a) {
        if (q === p || q.gone || Math.abs(q.y - p.y) > 1.8) continue;
        const rx = q.x - p.x, rz = q.z - p.z;
        const along = rx * fx + rz * fz;
        if (along <= 0.05 || along >= best) continue;
        if (Math.abs(rx * fz - rz * fx) > w) continue;
        best = along; who = q;
      }
    }
    const pl = this.g.player;
    if (pl && !this.playerAway()) {
      const rx = pl.pos.x - p.x, rz = pl.pos.z - p.z;
      const along = rx * fx + rz * fz;
      if (along > 0.05 && along < best && Math.abs(rx * fz - rz * fx) < w + 0.1 && Math.abs(pl.pos.y - p.y) < 1.5) { best = along; who = 'player'; }
    }
    // an animal, a car: as far as its near edge (as if a person stood there)
    for (let i = 0; i < this.nObst; i++) {
      const o = this.obst[i];
      const rx = o.x - p.x, rz = o.z - p.z, e = o.r - BODY.r;
      if (Math.abs(rx) > r + o.r + 1 || Math.abs(rz) > r + o.r + 1 || Math.abs(o.y - p.y) > 1.2) continue;
      const along = rx * fx + rz * fz - e;
      if (along <= 0.05 || along >= best) continue;
      if (Math.abs(rx * fz - rz * fx) > w + e) continue;
      best = along; who = o;
    }
    this._who = who;
    return best;
  }
  playerAway() {
    const g = this.g;
    return (g.traffic && g.traffic.drive) || (g.cycles && g.cycles.on) || (g.transit && g.transit.ride) || (g.collision && g.collision.only !== null);
  }
  // people standing on (x, z)?
  occupied(x, z, r, p) {
    const i0 = Math.floor((x - r) / CELL), i1 = Math.floor((x + r) / CELL), j0 = Math.floor((z - r) / CELL), j1 = Math.floor((z + r) / CELL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const a = this.grid.get(i * 65536 + j);
      if (a) for (const q of a) if (q !== p && Math.abs(q.x - x) < r && Math.abs(q.z - z) < r) return true;
    }
    return !!this.obstNear(x, z, BODY.r + 0.04);
  }
  // the player is solid: pushed out of anyone they walk into (and they step back a little)
  pushPlayer() {
    const pl = this.g.player;
    if (!pl || this.playerAway()) return;
    const P = pl.pos, R = 0.32 + BODY.r;
    const i0 = Math.floor((P.x - 1) / CELL), i1 = Math.floor((P.x + 1) / CELL), j0 = Math.floor((P.z - 1) / CELL), j1 = Math.floor((P.z + 1) / CELL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const a = this.grid.get(i * 65536 + j);
      if (!a) continue;
      for (const q of a) {
        if (q.gone || Math.abs(q.y - P.y) > 1.4) continue;
        const dx = P.x - q.x, dz = P.z - q.z, d = Math.hypot(dx, dz);
        if (d < 1e-4) continue;
        // how hard they meet: walked into, it is a step aside, at a run somebody ends up on the
        // ground (the player has been stopped at their side already: a little wider than that)
        if (d < (pl.rad || 0.3) + 0.25 + 0.06 && !q.hit) {
          const mv = q.v > 0.05 ? 1 : 0, hard = -((pl.vel.x - mv * (q.vx || 0)) * dx + (pl.vel.z - mv * (q.vz || 0)) * dz) / d;
          if (hard > 1.45 && this.time - (q.knockAt || -9) > (hard > 3 ? 0.4 : 2.5)) {
            const a = Math.atan2(-dx, -dz), m = a + wrapA(Math.atan2(pl.vel.x, pl.vel.z) - a) * 0.5;
            if (this.knock(q, Math.sin(m), Math.cos(m), hard, pl)) { if (pl.ranInto) pl.ranInto(q, hard); this.says(q, hard > 3 ? 'knock' : 'bump'); }
          }
        }
        if (d >= R) continue;
        const push = (R - d);
        // the player gives way most; someone sitting not at all
        const k = q.st === 'sit' || q.st === 'gsit' || q.firm ? 1 : 0.75;
        const nx = dx / d, nz = dz / d;
        const nxp = P.x + nx * push * k, nzp = P.z + nz * push * k;
        if (this.col.penetration({ x: nxp, z: nzp }, P.y, 1.7, 0.3, 0.4) < 0.02) { P.x = nxp; P.z = nzp; }
        const vn = pl.vel.x * nx + pl.vel.z * nz;
        if (vn < 0) { pl.vel.x -= nx * vn * 0.8; pl.vel.z -= nz * vn * 0.8; }
        if (q.st === 'walk' || q.st === 'stop' || q.st === 'idle') { if (!(q.bumpT > 0) && this.time - (q.gripe || -99) > 15) { q.gripe = this.time; this.says(q, 'bump'); } q.bumpT = 0.8; q.look[0] = 0; }
      }
    }
  }

  // ------------------------------------------------------------------ bumping into each other
  // what they have to say about it (story/street.js)
  says(p, kind) { const T = this.g && this.g.talk; if (T) T.hit(p, kind); }
  // p is hit from (-dx, -dz) at v m/s; true when it does something to them
  knock(p, dx, dz, v, by) {
    if (p.hit || p.gone || FIRM[p.st] || p.firm || v < 1) return false;
    const a = wrapA(Math.atan2(dx, dz) - p.yaw), kind = pickKnock(v, a, rnd(), rnd()), fall = FALL_T[kind], lt = kind === 'step' || kind === 'turn';
    p.knockAt = this.time; p.kt.phone = 0; p.kt.rail = 0;
    const H = (p.hit = { kind, t: 0, T: (fall || KNOCK_T[kind]) * (fall ? 0.94 + rnd() * 0.2 : 0.9 + rnd() * 0.2), a, dx, dz, sd: Math.sin(a) * (rnd() < 0.8 ? 1 : -1) >= 0 ? 1 : -1, D: lt ? 0.1 + Math.min(0.12, v * 0.05) : fall ? Math.min(0.8, 0.09 * v) : 0.3 + Math.min(0.75, v * 0.11), s: 0, by, rest: fall ? 0.5 + rnd() * 0.8 : 0.1, yaw: null, thud: fall ? (kind === 'front' ? 0.5 : 0.57) : 0 });
    // in a fall the body comes round to the way it goes
    if (fall) H.yaw = Math.atan2(dx, dz) + (kind === 'front' ? 0 : Math.PI);
    if (!lt && !p.room) { this.leave(p); if (p.grp) this.ungroup(p); if (p.xg) { p.xg.users = Math.max(0, p.xg.users - 1); p.xg = null; } p.sh = null; p.path = null; H.back = true; }
    if (p.dist < 30) this.sounds.push({ type: 'bump', x: p.x, y: p.y + 1.1, z: p.z, k: Math.min(1, v / 6) });
    return true;
  }
  hitStep(p, dt) {
    const H = p.hit, lt = H.kind === 'step' || H.kind === 'turn', t0 = H.t; H.t += dt; p.v = 0; p.vx = p.vz = 0; H.a = wrapA(Math.atan2(H.dx, H.dz) - p.yaw);
    if (H.yaw !== null) { const d = wrapA(H.yaw - p.yaw), k = clamp(d, -8 * dt, 8 * dt); if (H.t < 0.6) p.yaw = wrapA(p.yaw + k); p.yawT = p.yaw; if (t0 < H.thud && H.t >= H.thud && p.dist < 30) this.sounds.push({ type: 'thud', x: p.x, y: p.y + 0.1, z: p.z, k: H.kind === 'flat' ? 1 : 0.75 }); } else p.yawT = p.yaw;
    if (!lt && !H.stop) {
      // moved along by it, as far as there is room; into somebody else, who feels it too
      const s = knockAlong(H.t, H.T) * H.D, m = s - H.s, x = p.x + H.dx * m, z = p.z + H.dz * m, v = m / Math.max(dt, 1e-3), g = this.col.groundAt(x, z, p.y + 0.3);
      if (this.col.penetration({ x, z }, p.y, 1.7, 0.25, 0.4) > 0.03 || Math.abs(g - p.y) > 0.3) H.stop = true;
      else { p.x = x; p.z = z; p.y = g; H.s = s; const R = 2 * BODY.r - 0.04; for (const q of this.close(x, z)) { if (q === p || q === H.by || q.hit || q.gone) continue; const rx = q.x - x, rz = q.z - z, d = Math.hypot(rx, rz); if (d < R && rx * H.dx + rz * H.dz > 0.3 * d && v > 0.35) { H.stop = true; if (this.time - (q.knockAt || -9) > 1.5) this.knock(q, rx / (d || 1), rz / (d || 1), 1.2 + v * 0.9, p); } } }
    }
    if (H.t < H.T) return;
    // on the feet again: a look at who it was, then on
    const b = H.by, bx = b && (b.pos ? b.pos.x : b.x), bz = b && (b.pos ? b.pos.z : b.z);
    if (b && H.t < H.T + H.rest) { const a = wrapA(Math.atan2(bx - p.x, bz - p.z) - p.yaw); p.lookTo = [clamp(a, -1, 1), 0]; p.lookT = 1; if (Math.abs(a) > 0.9 && H.rest > 0.3) p.yawT = p.yaw + a * 0.7; return; }
    p.hit = null; p.idleK = -1;
    if (p.room) { this.rooms.onward(p); return; } if (H.back) this.exitTo(p);
  }
  // the people in the cells round (x, z)
  close(x, z) {
    const L = this._close || (this._close = []); L.length = 0; for (let i = Math.floor((x - 0.7) / CELL); i <= Math.floor((x + 0.7) / CELL); i++) for (let j = Math.floor((z - 0.7) / CELL); j <= Math.floor((z + 0.7) / CELL); j++) { const a = this.grid.get(i * 65536 + j); if (a) L.push(...a); } return L;
  }
  // two who walk into each other: a shoulder each
  brush(p) {
    if (p.v < 0.6 || p.hit || this.time - (p.knockAt || -99) < 8) return; const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
    for (const q of this.close(p.x, p.z)) {
      if (q === p || q.gone || q.hit || (p.grp && p.grp === q.grp) || Math.abs(q.y - p.y) > 0.8 || this.time - (q.knockAt || -99) < 8) continue; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); if (d > 2 * BODY.r + 0.02 || d < 1e-3 || dx * fx + dz * fz < 0.2 * d) continue;
      let v = (fx * p.v - (q.vx || 0)) * dx / d + (fz * p.v - (q.vz || 0)) * dz / d; if (v < 1.05) continue; if (rnd() < 0.25) v *= 1.7; if (this.knock(q, dx / d, dz / d, Math.max(1.3, v), p)) this.knock(p, -dx / d, -dz / d, 1.2, q); return;
    }
  }

  // ------------------------------------------------------------------ behaviour
  step(p, dt) {
    if (p.hit) { this.hitStep(p, dt); if (p.gone) return; p.kt.walk = 0; p.kt.talk = 0; p.kt.laugh = 0; if (p.hit) { this.lookAbout(p, dt); const dy = wrapA(p.yawT - p.yaw); if (Math.abs(dy) > 0.02) p.yaw = wrapA(p.yaw + clamp(dy, -3 * dt, 3 * dt)); return; } }
    // somebody is talking to them: they stop and turn to them
    if (p.heed > 0) {
      p.heed -= dt; const P = this.g.player.pos, a = Math.atan2(P.x - p.x, P.z - p.z), st = p.st === 'sit' || p.st === 'gsit'; p.v = 0; p.vx = p.vz = 0; p.kt.walk = 0; p.kt.laugh = 0; p.kt.phone = 0; p.kt.talk = p.sayT > 0 ? 1 : 0; if (p.sayT > 0) p.sayT -= dt;
      if (!st) p.yawT = a; p.lookTo = [clamp(wrapA(a - p.yaw), -1, 1), 0]; p.lookT = 1; this.lookAbout(p, dt); const dy = wrapA(p.yawT - p.yaw); p.yaw = wrapA(p.yaw + clamp(dy, -3.4 * dt, 3.4 * dt)); return;
    }
    p.t -= dt;
    p.onRoad = false;
    // a car coming at them: out of the way
    if (this.car && !p.room && p.st !== 'sit' && p.st !== 'gsit' && p.st !== 'enter' && p.st !== 'flee' && this.danger(p)) this.dodge(p);
    switch (p.st) {
      case 'walk': this.walk(p, dt); break;
      case 'goto': this.gotoStop(p, dt); break;
      case 'stop': this.atStop(p, dt); break;
      case 'idle': this.idleStep(p, dt); break;
      case 'xwait': this.xwait(p, dt); break;
      case 'xing': this.xing(p, dt); break;
      case 'chat': this.chat(p, dt); break;
      case 'gsit': this.sitStep(p, dt); break;
      case 'sit': this.sitStep(p, dt); break;
      case 'roam': case 'tobench': case 'enter': case 'join': this.follow(p, dt); break;
      case 'dodge': this.dodgeStep(p, dt); break;
      case 'flee': this.fleeStep(p, dt); break;
      case 'shift': this.shift(p, dt); break;
      case 'act': this.syncPhone(p); break;                // (park/events.js moves them)
      case 'work': case 'shop': case 'aisle': case 'wait': case 'duty': case 'dance': this.rooms.step(p, dt); break;
    }
    if (p.gone) return;
    if (p.dist < 46 && !p.duty && !p.ev) this.brush(p);
    // weights for the pose
    const K = p.kt;
    const moving = p.st === 'walk' || p.st === 'xing' || p.st === 'goto' || p.st === 'roam' || p.st === 'tobench' || p.st === 'enter' || p.st === 'join' || p.st === 'dodge' || p.st === 'flee' || p.st === 'aisle' || p.st === 'act';
    K.walk = moving && p.v > 0.08 ? 1 : 0;
    p.laughT = Math.max(0, p.laughT - dt);
    K.laugh = p.laughT > 0 ? 1 : 0;
    if (p.grp && (p.grp.kind !== 'walk' || p.dist < 25)) {
      const G = p.grp;
      K.talk = G.members[G.speaker] === p ? 1 : 0.15;
    } else K.talk = p.chat ? (Math.sin(this.time * 0.31 * p.chat + p.seed2 * 3) > 0.25 ? 1 : 0.1) : 0;
    if (p.sayT > 0) { p.sayT -= dt; K.talk = 1; }
    // the gait: the phase follows the distance walked
    p.strideM = 1.38 * p.G.stride * p.legK * (0.62 + 0.38 * Math.min(p.v, 1.5) / 1.3 + 0.16 * Math.max(0, Math.min(p.v, 4) - 1.5));
    const stride = p.strideM * p.sc;
    const ph0 = p.ph;
    p.ph = (p.ph + p.v * dt / stride) % 1;
    // footsteps near the camera
    if (p.dist < 14 && K.walk && (Math.floor(ph0 * 2) !== Math.floor(p.ph * 2))) this.sounds.push({ type: 'step', x: p.x, y: p.y, z: p.z, hard: p.L.hard, heavy: p.L.heavy, v: p.v, wet: this.E.rain });
    // the head: glances about
    this.lookAbout(p, dt);
    // turn toward the way they face
    const dy = wrapA(p.yawT - p.yaw);
    p.yaw = wrapA(p.yaw + clamp(dy, -4 * dt, 4 * dt) * (Math.abs(dy) > 0.02 ? 1 : 0) + (Math.abs(dy) <= 0.02 ? dy : 0));
    if (p.grp && p.grp.kind !== 'walk' && K.talk > 0.5 && p.dist < 22) this.talkers.push(p);
    else if (p.grp && p.grp.kind === 'walk' && K.talk > 0.5 && p.dist < 16) this.talkers.push(p);
  }
  lookAbout(p, dt) {
    p.lookT -= dt;
    if (p.lookT <= 0) {
      p.lookT = 1.5 + rnd() * 4;
      const st = p.st;
      if (st === 'xwait') p.lookTo = [(rnd() < 0.5 ? -1 : 1) * (0.5 + rnd() * 0.4), 0];
      else if (p.kt.phone > 0.5) p.lookTo = [0, 0];
      else if (p.watch && rnd() < 0.8) { const a = wrapA(Math.atan2(p.watch.x - p.x, p.watch.z - p.z) - p.yaw); p.lookTo = [clamp(a, -0.9, 0.9), 0]; p.lookT *= 0.5; }
      else if (p.grp && p.grp.members.length > 1) {
        const G = p.grp, sp = G.speaker % G.members.length, q = G.members[sp] === p ? G.members[(sp + 1) % G.members.length] : G.members[sp];
        const a = wrapA(Math.atan2(q.x - p.x, q.z - p.z) - p.yaw);
        p.lookTo = [clamp(a, -0.9, 0.9), -0.05];
      } else if (p.mate && !p.mate.gone && rnd() < 0.7) { const a = wrapA(Math.atan2(p.mate.x - p.x, p.mate.z - p.z) - p.yaw); p.lookTo = [clamp(a, -0.95, 0.95), -0.03];
      } else if (st === 'walk' && p.sd && rnd() < 0.3) p.lookTo = [p.dir > 0 ? 0.7 : -0.7, 0.05];   // a shop window
      else if (st === 'stop') p.lookTo = [(rnd() - 0.5) * 0.6, 0.1 - rnd() * 0.25];
      else p.lookTo = rnd() < 0.55 ? [0, 0] : [(rnd() - 0.5) * 1.2, (rnd() - 0.5) * 0.2];
    }
    // the player close by and in front: a glance
    const pl = this.g.player;
    if (pl && p.dist < 6 && !this.playerAway() && p.kt.phone < 0.5) {
      const a = wrapA(Math.atan2(pl.pos.x - p.x, pl.pos.z - p.z) - p.yaw);
      if (Math.abs(a) < 1.2 && ((p.id + Math.floor(this.time / 3)) % 3 === 0)) p.lookTo = [a * 0.8, 0];
    }
    const e = 1 - Math.exp(-dt * 4);
    p.look[0] += (p.lookTo[0] - p.look[0]) * e;
    p.look[1] += (p.lookTo[1] - p.look[1]) * e;
  }

  // ---- walking along a side
  walk(p, dt) {
    const nav = this.nav, sd = p.sd;
    if (!sd || sd.dead || !sd.ready) { p.gone = true; return; }
    // goal: a new one now and then
    p.goalT -= dt;
    if (p.goalT <= 0 || Math.hypot(p.goal.x - p.x, p.goal.z - p.z) < 12) { p.goal = this.newGoal(p.x, p.z); p.goalT = 60 + rnd() * 90; }
    const G = p.grp, lead = G && G.kind === 'walk' ? G.members[0] : null;
    const follower = lead && lead !== p;
    // a follower keeps by its leader: same side, a little behind or beside
    if (follower && Math.hypot(lead.x - p.x, lead.z - p.z) > 18) this.ungroup(p);
    // lateral lane: chosen now and then, looking ahead
    p.think -= dt;
    const fx = sd.tx * p.dir, fz = sd.tz * p.dir;
    if (p.think <= 0) { p.think = 0.25 + rnd() * 0.3; this.chooseLane(p, follower ? lead : null); }
    // speed: their own, slowed behind someone slower, kept with the group
    let vT = p.vp;
    if (follower && lead.sd === sd) {
      let want = GROUP_AT[Math.min(p.gi, 3)][0] + (p.gi > 3 ? 0.9 : 0);
      const dl = Math.abs(lead.l - p.l);
      if (dl < 0.5) want = Math.max(want, Math.sqrt(0.75 * 0.75 - dl * dl) + 0.05);
      const gap = (lead.s - p.s) * p.dir;
      vT = clamp(lead.v + (gap - want) * 0.8, 0, p.vp * 1.35);
      if (lead.v < 0.05 && Math.abs(gap - want) < 0.5) vT = 0;
    }
    if (G && G.kind === 'walk' && !follower) {
      // the leader waits for stragglers
      for (const q of G.members) if (q !== p && q.sd === sd && (p.s - q.s) * p.dir > 4) vT = Math.min(vT, 0.5);
    }
    let da = this.ahead(p, fx, fz, 2.2, 0.42);
    // (now and then two who come towards each other don't see it in time; those with their phone more often)
    const w = this._who;
    if (da < 2.2 && w && w.st && w !== p.met && p.dist < 45) { p.met = w; if (!w.hit && w.st === 'walk' && w.v > 0.6 && Math.cos(w.yaw - p.yaw) < 0.3 && (!G || G !== w.grp) && this.time - (p.knockAt || -99) > 20 && this.time - (w.knockAt || -99) > 20 && rnd() < (p.kt.phone > 0.5 || w.kt.phone > 0.5 ? 0.4 : 0.13)) { p.blind = w; w.blind = p; w.met = p; p.blindT = w.blindT = this.time + 2.2; } }
    const blind = p.blind && this.time < p.blindT && !p.blind.hit; if (blind) { p.lt = p.l; p.think = Math.max(p.think, 0.2); if (w === p.blind) da = 9; }
    if (da < 2.2) {
      const q = this._who;
      const qv = q && q !== 'player' && q.st === 'walk' && q.dir === p.dir ? q.v : 0;
      vT = Math.min(vT, qv * clamp((da - 0.5) / 0.35, 0, 1) + Math.max(0, da - 0.75) * 1.5);
      if (da < 1.4) p.think = Math.min(p.think, 0.08);
    }
    if (p.bumpT > 0) { p.bumpT -= dt; vT = Math.min(vT, 0.3); }
    // the way ahead in the lane they are in
    const j = nav.slot(sd, p.l);
    const s1 = p.s + p.dir * (0.45 + p.v * 0.2);
    let blocked = false;
    if (nav.inRange(sd, s1)) {
      const code = sd.ok[nav.idx(sd, s1) * sd.nl + j];
      if (!code) blocked = true;
      // a curved road ahead: look for cars before stepping on it
      else if (code === 2 && sd.ok[nav.idx(sd, p.s) * sd.nl + j] !== 2 && !this.wayGap(p)) vT = 0;
    }
    if (blocked) { vT = 0; p.think = Math.min(p.think, 0.05); }
    p.stuck = vT < 0.05 ? p.stuck + dt : 0;
    if (p.stuck > (follower ? 4 : 2.5)) {
      // can't get by: turn round (a group's leader turns the group)
      p.stuck = 0;
      p.dir = -p.dir; p.goal = this.newGoal(p.x, p.z);
      if (G && !follower) for (const q of G.members) if (q !== p && q.sd === sd) q.dir = p.dir;
      return;
    }
    const acc = vT > p.v ? 1.6 : 3.5;
    p.v += clamp(vT - p.v, -acc * dt, acc * dt);
    // lateral: toward the chosen lane if the way across is clear
    const l0 = p.l, s0 = p.s;
    if (Math.abs(p.lt - p.l) > 0.01) {
      const jt = nav.slot(sd, p.lt);
      const nl = p.l + clamp(p.lt - p.l, -0.75 * dt, 0.75 * dt);
      if ((nav.okAt(sd, p.s, jt) || nav.okAt(sd, p.s + p.dir * 0.5, jt)) && !this.sideBlocked(p, sd, nl)) p.l = nl;
      else p.lt = p.l;
    }
    const sPrev = p.s;
    p.s += p.dir * p.v * dt;
    // between the lanes the samples say nothing: look for real
    if (Math.abs(p.l - sd.lat[nav.slot(sd, p.l)]) > 0.06 && p.dist < 70 && !this.free(p, sd, p.s + p.dir * 0.1, p.l)) {
      p.l = l0; p.s = s0; p.lt = sd.lat[nav.slot(sd, l0)];
      if (!this.free(p, sd, p.s, p.l)) { p.l = p.lt; }
      p.v *= 0.5;
    }
    // corners
    if (p.dir > 0) {
      const nx = nav.next(sd);
      const ln = nx.ready && nx.nl ? this.laneFor(p, nx) : null;
      if (ln !== null && p.s >= sd.len - ln) { if (this.turnCorner(p, nx, ln, 1)) return; }
      else if (p.s > sd.len + 1.2 || (ln === null && p.s > sd.len - 0.3)) { p.s = Math.min(p.s, sd.len + 1.2); if (!nx.ready || !nx.nl) { p.dir = -1; p.v *= 0.3; } }
    } else {
      const pv = nav.prev(sd);
      const ln = pv.ready && pv.nl ? this.laneFor(p, pv) : null;
      if (ln !== null && p.s <= ln) { if (this.turnCorner(p, pv, ln, -1)) return; }
      else if (p.s < -1.2 || (ln === null && p.s < 0.3)) { p.s = Math.max(p.s, -1.2); if (!pv.ready || !pv.nl) { p.dir = 1; p.v *= 0.3; } }
    }
    this.setPos(p);
    if (sd.ok[nav.idx(sd, p.s) * sd.nl + nav.slot(sd, p.l)] === 2) p.onRoad = true;
    if (sd.lat[0] < 0 && p.l < -0.65) p.onRoad = true;
    // passing a crossing or a stop: maybe take it
    if (!follower) this.decide(p, sPrev, p.s);
    else this.followDecide(p, lead, sPrev, p.s);
    // now and then: a look at the phone, a stop to look about
    p.idleT -= dt;
    if (p.idleT <= 0 && !p.grp) { p.idleT = 40 + rnd() * 150; if (rnd() < 0.5) this.idle(p, 3 + rnd() * 9); }
    p.phoneT -= dt;
    if (p.phoneT <= 0) { p.phoneT = 30 + rnd() * 120; p.kt.phone = p.phoneWalk && !p.L.umbrella && !p.L.carry ? (p.kt.phone ? 0 : 1) : 0; }
    this.syncPhone(p);
  }
  // the lane this person would walk on side sd: their place across the pavement (keeping to
  // the left), or along the road's edge
  laneFor(p, sd) {
    if (sd.walk === 'pave') {
      const lo = sd.lat[0], hi = sd.lat[sd.nl - 1];
      const u = p.dir > 0 ? p.lp * 0.6 : 0.4 + p.lp * 0.6;
      return lo + (hi - lo) * u;
    }
    return sd.lat[Math.min(sd.nl - 1, Math.floor(p.lp * 1.6))];
  }
  turnCorner(p, nx, ln, dir) {
    const nav = this.nav, sd = p.sd;
    const s2 = dir > 0 ? p.l : nx.len - p.l;
    const j = nav.slot(nx, ln);
    if (!nav.okAt(nx, s2, j) || !nav.okAt(nx, s2 + dir * 0.5, j)) {
      // the turn is blocked: try another lane there, else turn back
      let found = -1;
      for (let jj = 0; jj < nx.nl; jj++) if (nav.okAt(nx, s2, jj) && nav.okAt(nx, s2 + dir * 0.5, jj) && this.free(p, nx, s2, nx.lat[jj])) { found = jj; break; }
      if (found < 0) { p.dir = -dir; p.v *= 0.3; return false; }
      ln = nx.lat[found];
    }
    sd.use = Math.max(0, sd.use - 1);
    p.sd = nx; nx.use++;
    p.s = s2; p.l = ln; p.lt = ln;
    p.dir = dir;
    p.yawT = Math.atan2(nx.tx * dir, nx.tz * dir);
    this.setPos(p);
    if (p.grp && p.grp.kind === 'walk' && p.gi === 0) for (const q of p.grp.members) if (q !== p) q.leadTurn = nx;
    return true;
  }
  chooseLane(p, lead) {
    const nav = this.nav, sd = p.sd;
    if (sd.nl === 1) { p.lt = sd.lat[0]; return; }
    const pref = lead ? lead.l + GROUP_AT[Math.min(p.gi, 3)][1] * (sd.lat[0] < sd.lat[sd.nl - 1] ? 1 : -1) : this.laneFor(p, sd);
    let best = -1, bc = 1e9;
    const fx = sd.tx * p.dir, fz = sd.tz * p.dir;
    const jc = nav.slot(sd, p.l);
    for (let j = 0; j < sd.nl; j++) {
      let c = Math.abs(sd.lat[j] - pref) * 1.2 + Math.abs(j - jc) * 0.25;
      if (!nav.clearRun(sd, p.s, p.s + p.dir * 2.6, j)) c += 50;
      if (sd.ok[nav.idx(sd, p.s + p.dir * 1.2) * sd.nl + j] === 2) c += 2;
      // people in that lane ahead (coming the other way: worse)
      const lx = nav.px(sd, p.s, sd.lat[j]) - p.x, lz = nav.pz(sd, p.s, sd.lat[j]) - p.z;
      const save = [p.x, p.z];
      p.x += lx; p.z += lz;
      const d = this.ahead(p, fx, fz, 3, 0.38);
      const q = this._who;
      p.x = save[0]; p.z = save[1];
      if (d < 3) c += (3 - d) * (q && q !== 'player' && q.dir === p.dir && q.v > p.vp * 0.8 ? 0.4 : 2.2);
      if (j !== jc && this.occupied(nav.px(sd, p.s, sd.lat[j]), nav.pz(sd, p.s, sd.lat[j]), 0.5, p)) c += 4;
      if (this.car && j !== jc) c -= 0;
      if (c < bc) { bc = c; best = j; }
    }
    if (best >= 0) p.lt = sd.lat[best];
    // on the road's edge with a car coming: to the very edge, and wait
    if (sd.lat[0] < 0 && this.carNear(p, 7)) { p.lt = sd.lat[0]; }
  }
  // any traffic car near p (within d), passing close?
  carNear(p, d) {
    const T = this.g.traffic;
    if (!T) return false;
    for (const c of T.cars) {
      const dx = p.x - c.x, dz = p.z - c.z;
      if (dx * dx + dz * dz > d * d) continue;
      if (Math.abs(dx * c.fz - dz * c.fx) < (c.S ? c.S.hw : 0.9) + 0.9) return true;
    }
    return false;
  }
  // stepping onto a curved road: nothing coming
  wayGap(p) {
    const T = this.g.traffic;
    if (!T) return true;
    for (const c of T.cars) {
      const dx = p.x - c.x, dz = p.z - c.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > 35 * 35) continue;
      const a = dx * c.fx + dz * c.fz;
      if (d2 < 36 || (a > 0 && a / Math.max(1, c.v) < 4)) return false;
    }
    return true;
  }
  // somebody right beside, on the side p is stepping toward?
  sideBlocked(p, sd, nl) {
    const x = this.nav.px(sd, p.s, nl), z = this.nav.pz(sd, p.s, nl), dl = nl - p.l;
    const i0 = Math.floor((x - 0.6) / CELL), i1 = Math.floor((x + 0.6) / CELL), j0 = Math.floor((z - 0.6) / CELL), j1 = Math.floor((z + 0.6) / CELL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const a = this.grid.get(i * 65536 + j);
      if (!a) continue;
      for (const q of a) {
        if (q === p) continue;
        const rx = q.x - p.x, rz = q.z - p.z;
        const along = rx * sd.tx + rz * sd.tz, across = rx * sd.nx + rz * sd.nz;
        if (Math.abs(along) < 0.55 && Math.abs(across) < 0.62 && across * dl > 0) return true;
      }
    }
    return false;
  }
  // room for a body at (s, l) of side sd?
  free(p, sd, s, l) {
    const nav = this.nav;
    return nav.stand(nav.px(sd, s, l), nav.pz(sd, s, l), p.y, 0.4, 0.4, 0.2) !== null;
  }
  setPos(p) {
    const nav = this.nav, sd = p.sd;
    const x = nav.px(sd, p.s, p.l), z = nav.pz(sd, p.s, p.l);
    const dt = this.dt || 0.016;
    p.vx = (x - p.x) / Math.max(dt, 1e-3); p.vz = (z - p.z) / Math.max(dt, 1e-3);
    p.x = x; p.z = z;
    let y = nav.yAt(sd, p.s, p.l);
    if (p.dist < 30) { const g = this.col.groundAt(x, z, y + 0.35); if (g > y - 0.45) y = g; }
    p.y += (y - p.y) * Math.min(1, dt * 14);
    if (Math.abs(y - p.y) > 0.6) p.y = y;
    if (p.st === 'walk' && p.v > 0.05) p.yawT = Math.atan2(sd.tx * p.dir + sd.nx * (p.lt - p.l) * 0.5, sd.tz * p.dir + sd.nz * (p.lt - p.l) * 0.5);
  }
  syncPhone(p) {
    const want = p.kt.phone > 0.5 || p.kt.call > 0.5;
    if (want) p.phoneOn = true;
    else if (p.phoneOn && (p.k.phone || 0) < 0.25 && (p.k.call || 0) < 0.25) p.phoneOn = false;
  }
  // a crossing or a stop between s0 and s1: take it?
  decide(p, s0, s1) {
    const sd = p.sd, E = this.E;
    const lo = Math.min(s0, s1), hi = Math.max(s0, s1);
    for (const x of sd.xs) {
      if (x.s < lo || x.s >= hi || this.time < p.noX || x.to === p.fromBlk) continue;
      const across = -((p.goal.x - p.x) * sd.nx + (p.goal.z - p.z) * sd.nz) / (Math.hypot(p.goal.x - p.x, p.goal.z - p.z) || 1);
      // (zebras are far apart: who has to get over takes the one that comes)
      const z = x.kind === 'zebra'; let pr = across > 0.45 ? (z ? 0.9 : 0.8) : across > 0 ? (z ? 0.5 : 0.3) : z ? 0.07 : 0.04;
      if (x.kind === 'free') pr *= x.road === 'alley' ? 0.9 : 0.6;
      if (x.end === -1) pr *= 0.5;
      if (p.grp && p.grp.kind === 'walk' && p.grp.members.length > 3) pr *= 0.7;
      if (rnd() < pr && this.startCross(p, x)) return;
    }
    for (const st of sd.stops) {
      if (st.s < lo || st.s >= hi) continue;
      if (p.goStop === st) { if (st.kind === 'door') { p.goStop = null; this.goInto(p, st); } else this.goStop(p, st); return; }
      if (st.kind === 'door') {
        if (!isOpenAt(st.vkind, E.hour) || !this.canUseDoor(st.v, this.camPos())) continue;
        let pr = DOOR_P[st.vkind] || 0.05;
        if (NIGHT_SPOT[st.vkind] && (E.hour >= 19 || E.hour < 4)) pr *= 1.6;
        if (p.grp && p.grp.members.length > 2 && st.vkind === 'walkup') pr *= 0.2;
        if (rnd() < pr) { this.goInto(p, st); return; }
        continue;
      }
      if (st.occ >= 2 || p.grp) continue;
      const pr = 0.045 * (BROWSE[sd.dt] || 1) * (st.kind === 'konbini' ? 1.2 : 1) * (E.rain > 0.3 ? 0.6 : 1);
      if (rnd() < pr) { this.goStop(p, st); return; }
    }
    // a bench along here?
    if (Math.floor(s0 / 4) !== Math.floor(s1 / 4) && !p.grp && rnd() < (p.L.age === 'older' ? 0.3 : 0.1)) {
      const bs = this.benchesNear(p.x, p.z, 4, this._bn || (this._bn = []));
      for (const b of bs) {
        const seat = !b.seats[0] ? 0 : !b.seats[1] ? 1 : -1;
        if (seat < 0) continue;
        const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
        const ax = b.x + fx * 0.62, az = b.z + fz * 0.62;
        if (this.lineClear(p.x, p.y, p.z, ax, az) === null) continue;
        this.sitOn(p, b, seat, false);
        p.back = { sd, s: p.s, l: p.l };
        return;
      }
    }
    // the park: a stroll in it
    if (PARKISH[sd.blk.type] && Math.floor(s0 / 6) !== Math.floor(s1 / 6) && !p.grp && rnd() < 0.18) {
      const spots = this.parkSpots(p.x, p.z, 22);
      for (let k = 0; k < 3 && spots.length; k++) {
        const s = spots[Math.floor(rnd() * spots.length)];
        if ((s.x - p.x) * sd.nx + (s.z - p.z) * sd.nz < 2) continue;   // inside the block
        const y = this.lineClear(p.x, p.y, p.z, s.x, s.z);
        if (y === null) continue;
        p.st = 'roam'; p.roamN = 2 + Math.floor(rnd() * 3); p.path = [{ x: s.x, y, z: s.z, k: s.k }]; p.pi = 0;
        return;
      }
    }
  }
  // a follower does what its leader did where it did it
  followDecide(p, lead, s0, s1) {
    const sd = p.sd;
    const lo = Math.min(s0, s1), hi = Math.max(s0, s1);
    if (lead.xg && (lead.st === 'xwait' || lead.st === 'xing') && sd.xs.includes(lead.xg) && lead.xg.s >= lo - 1.5 && lead.xg.s < hi + 1.5) { this.startCross(p, lead.xg); return; }
    const E = p.grp && p.grp.enter;
    if (E && sd.stops.includes(E) && E.s >= lo - 1 && E.s < hi + 1) this.goInto(p, E);
  }

  // ---- shop fronts
  goStop(p, st) {
    p.goStop = null;
    // the stop itself, or beside it for a second or third: where there is room to stand
    const nav = this.nav, sd = p.sd;
    let ss = null;
    for (const o of st.occ === 0 ? [0] : st.occ === 1 ? [0.65, -0.65] : [-0.65, 0.65]) {
      const s = st.s + o;
      if (s < 0.3 || s > sd.len - 0.3) continue;
      if (nav.stand(nav.px(sd, s, st.l), nav.pz(sd, s, st.l), st.y, 0.35, 0.35, BODY.r) === null) continue;
      if (this.crowded(nav.px(sd, s, st.l), nav.pz(sd, s, st.l), 0.5, p)) continue;
      // and a clear way there from where they are (steps, planters, a raised entrance)
      const D = Math.hypot(s - p.s, st.l - p.l), n = Math.ceil(D / 0.3);
      let ok = true;
      for (let i = 1; i < n && ok; i++) {
        const u = i / n, ps = p.s + (s - p.s) * u, pl = p.l + (st.l - p.l) * u;
        ok = nav.stand(nav.px(sd, ps, pl), nav.pz(sd, ps, pl), p.y + (st.y - p.y) * u, 0.35, 0.35, 0.21) !== null;
      }
      if (!ok) continue;
      ss = s; break;
    }
    if (ss === null) return;
    p.stopS = ss;
    p.stop = st; st.occ++;
    p.st = 'goto'; p.stuck = 0;
  }
  gotoStop(p, dt) {
    const nav = this.nav, sd = p.sd, st = p.stop;
    if (!st || sd.dead) { p.st = 'walk'; return; }
    const ds = p.stopS - p.s, dl = st.l - p.l;
    const d = Math.hypot(ds, dl);
    if (d < 0.08) {
      p.st = 'stop'; p.t = 4 + rnd() * 16; p.v = 0;
      const g = this.col.groundAt(p.x, p.z, p.y + 0.45);
      if (g > p.y - 0.6) p.y = g;
      p.yawT = st.yaw + (rnd() - 0.5) * 0.3;
      if (rnd() < 0.2) p.kt.phone = 1;
      return;
    }
    p.v = Math.min(p.vp * 0.8, d * 2 + 0.2);
    const k = Math.min(1, p.v * dt / d);
    const ns = p.s + ds * k, nl = p.l + dl * k;
    if (p.dist < 70 && !this.free(p, sd, ns + ds / d * 0.1, nl)) {
      // something in the way: give it up
      this.leave(p); p.st = 'walk'; p.lt = sd.lat[nav.slot(sd, p.l)]; return;
    }
    if (this.occupied(nav.px(sd, ns, nl), nav.pz(sd, ns, nl), 0.4, p)) { p.v = 0; p.t = Math.min(p.t, 0); p.stuck += dt; if (p.stuck > 3) { p.stuck = 0; this.leave(p); p.st = 'walk'; } return; }
    p.s = ns; p.l = nl;
    p.yawT = Math.atan2(sd.tx * ds + sd.nx * dl, sd.tz * ds + sd.nz * dl);
    this.setPos(p);
    // (off the lanes: the ground itself)
    const g = this.col.groundAt(p.x, p.z, p.y + 0.45);
    if (g > p.y - 0.6) p.y += (g - p.y) * Math.min(1, dt * 14);
  }
  atStop(p, dt) {
    p.v = 0;
    if (p.t > 0) return;
    // back onto the pavement, on their way
    this.leave(p);
    p.kt.phone = 0;
    p.st = 'walk';
    const sd = p.sd, j = this.nav.slot(sd, p.l);
    p.lt = sd.lat[j];
    if (rnd() < 0.5) p.dir = -p.dir;
    p.yawT = Math.atan2(sd.tx * p.dir, sd.tz * p.dir);
  }
  // stand about a while: the phone, a look round
  idle(p, t) {
    p.st = 'idle'; p.t = t; p.v = 0;
    if (!p.L.umbrella && rnd() < 0.55) p.kt.phone = 1;
    if (p.sd && p.sd.walk === 'pave' && rnd() < 0.5) {
      // step to the inside edge first
      p.lt = p.sd.lat[p.sd.nl - 1];
    }
  }
  idleStep(p, dt) {
    p.v = 0;
    const sd = p.sd;
    if (sd && Math.abs(p.lt - p.l) > 0.02 && this.nav.okAt(sd, p.s, this.nav.slot(sd, p.lt))) { p.l += clamp(p.lt - p.l, -0.6 * dt, 0.6 * dt); this.setPos(p); }
    this.syncPhone(p);
    if (p.t > 0) return;
    p.kt.phone = 0;
    if (p.path || !sd) { p.st = 'roam'; if (!p.path) this.roamNext(p); return; }
    if (p.roamN > 0 || PARKISH[sd.blk.type] && p.inPark) { p.st = 'roam'; this.roamNext(p); return; }
    p.st = 'walk';
    p.yawT = Math.atan2(sd.tx * p.dir, sd.tz * p.dir);
  }

  // ---- crossings
  startCross(p, x) {
    const nav = this.nav, sd = p.sd;
    const to = nav.ready(x.to, x.toK);
    if (!to || !to.nl) return false;
    // a place on the kerb: on one of the crossing's lines, not where somebody already
    // stands (a second row behind the first when it is busy)
    let pick = null;
    const lanes = x.lanes;
    for (let row = 0; row < 3 && !pick; row++) {
      const l = x.fromL + row * 0.62;
      const order = lanes.map((ln) => ln).sort(() => rnd() - 0.5);
      if (p.grp && p.grp.kind === 'walk') order.sort((a, b) => Math.abs(a.u - (p.gi - 1) * 0.6) - Math.abs(b.u - (p.gi - 1) * 0.6));
      for (const ln of order) {
        const s = x.s + ln.u + (rnd() - 0.5) * 0.2;
        const wx = nav.px(sd, s, l), wz = nav.pz(sd, s, l);
        if (this.kerbTaken(x, wx, wz, p)) continue;
        if (row > 0 && !this.free(p, sd, s, l)) continue;
        pick = { ln, s, l, wx, wz };
        break;
      }
    }
    if (!pick) return false;
    p.xg = x; p.xl = pick.ln; p.xp = 0; x.users++;
    x.blkFrom = sd.blk;
    p.xs0 = pick.s; p.xl0 = pick.l; p.xwx = pick.wx; p.xwz = pick.wz;
    p.st = 'xwait'; p.wait = 0; p.xgo = 0; p.stuck = 0;
    p.xTo = to;
    p.kt.phone = p.kt.phone && rnd() < 0.5 ? 1 : 0;
    if (p.grp && p.grp.kind === 'walk' && p.gi === 0) for (const q of p.grp.members) if (q !== p && q.sd === sd && q.st === 'walk') this.startCross(q, x);
    return true;
  }
  kerbTaken(x, wx, wz, p) {
    for (const q of this.people) if (q !== p && q.xg === x && q.st === 'xwait' && Math.abs(q.xwx - wx) < 0.55 && Math.abs(q.xwz - wz) < 0.55) return true;
    return false;
  }
  xwait(p, dt) {
    const nav = this.nav, sd = p.sd, x = p.xg;
    if (!x || sd.dead) { p.st = 'walk'; return; }
    // to the kerb
    const ds = p.xs0 - p.s, dl = p.xl0 - p.l, d = Math.hypot(ds, dl);
    if (d > 0.05) {
      p.v = Math.min(p.vp, d * 2.5 + 0.15);
      const k = Math.min(1, p.v * dt / d);
      const ns = p.s + ds * k, nl = p.l + dl * k;
      if (p.dist < 70 && !this.free(p, sd, ns, nl)) {
        p.stuck += dt;
        if (p.stuck > 1.5) { this.endCross(p, false); }
        p.v = 0;
        return;
      }
      p.s = ns; p.l = nl;
      p.yawT = Math.atan2(sd.tx * ds + sd.nx * dl, sd.tz * ds + sd.nz * dl);
      this.setPos(p);
      return;
    }
    p.v = 0;
    p.yawT = Math.atan2(-sd.nx, -sd.nz);
    p.wait += dt;
    // a group goes together: the leader waits for the rest
    if (p.grp && p.grp.kind === 'walk' && p.gi === 0) for (const q of p.grp.members) if (q !== p && q.xg === x && q.st === 'xwait' && q.wait <= 0) return;
    const need = x.D / (p.vp * 1.1) + 0.5;
    if (p.xgo > 0) { p.xgo -= dt; if (p.xgo <= 0) { p.st = 'xing'; p.xp = 0; } return; }
    // the ones behind go when the row in front has gone
    if (p.xl0 - x.fromL > 0.3) {
      for (const q of this.people) if (q !== p && q.xg === x && q.st === 'xwait' && q.xl0 < p.xl0 - 0.3 && Math.abs(q.xs0 - p.xs0) < 0.6) return;
    }
    if (nav.crossOK(sd, x, need)) {
      // a moment to react (everyone a little differently)
      p.xgo = 0.15 + rnd() * (x.kind === 'zebra' && x.node && x.node.signal ? 1.1 : 0.4);
      if (p.grp && p.grp.kind === 'walk' && p.gi === 0) for (const q of p.grp.members) if (q !== p && q.xg === x && q.st === 'xwait') q.xgo = p.xgo + 0.1 + rnd() * 0.4;
    } else if (p.wait > (x.kind === 'free' && !nav.lights(x) ? 25 : 120)) {
      // given up: on along the pavement
      this.endCross(p, false);
    }
  }
  xing(p, dt) {
    const nav = this.nav, sd = p.sd, x = p.xg;
    if (!x || sd.dead || !p.xTo || p.xTo.dead) { p.gone = true; return; }
    p.onRoad = p.l < x.fromL + 0.1;
    // hurry when the green man is flashing, or a car is close
    let vT = p.vp * 1.08;
    if (nav.lights(x)) {
      const st = this.signalOf(x);
      if (st.flash || !(x.axis === 'x' ? st.pedX : st.pedZ)) vT = p.vp * 1.45;
    }
    const da = this.ahead(p, -sd.nx, -sd.nz, 1.5, 0.4), w = this._who;
    if (da < 1.5 && w && w !== 'player') {
      const vin = (w.vx || 0) * -sd.nx + (w.vz || 0) * -sd.nz;
      if (vin < -0.2 && x.lanes.length > 1) {
        // someone coming the other way on this line: step over to the next line
        const i = x.lanes.indexOf(p.xl);
        const side = ((w.x - p.x) * sd.tx + (w.z - p.z) * sd.tz) > 0 ? -1 : 1;
        const nx = x.lanes[clamp(i + side, 0, x.lanes.length - 1)] !== p.xl ? x.lanes[clamp(i + side, 0, x.lanes.length - 1)] : x.lanes[clamp(i - side, 0, x.lanes.length - 1)];
        if (nx && nx !== p.xl) p.xl = nx;
      } else if (vin > 0.1) vT = Math.min(vT, Math.max(0, vin) * clamp((da - 0.5) / 0.4, 0, 1) + 0.05);
      else if (w.obj && da < 0.7) {
        vT = 0;
        // a car standing on the crossing: round it by another line
        p.xWait = (p.xWait || 0) + (this.dt || 0.016);
        if (p.xWait > 1.2 && x.lanes.length > 1) {
          p.xWait = 0;
          const i = x.lanes.indexOf(p.xl), side = ((w.x - p.x) * sd.tx + (w.z - p.z) * sd.tz) > 0 ? -1 : 1;
          const nl = x.lanes[clamp(i + side, 0, x.lanes.length - 1)];
          p.xl = nl !== p.xl ? nl : x.lanes[clamp(i - side, 0, x.lanes.length - 1)];
        }
      } else if (da < 0.8) vT = Math.max(0.2, vT * 0.4);
    }
    p.v += clamp(vT - p.v, -3 * dt, 2 * dt);
    p.xp += p.v * dt;
    // toward the line being walked (sideways at a walk)
    const sT = x.s + p.xl.u;
    p.xs0 += clamp(sT - p.xs0, -0.9 * dt, 0.9 * dt);
    p.s = p.xs0; p.l = p.xl0 - p.xp;
    const x0 = nav.px(sd, p.s, p.l), z0 = nav.pz(sd, p.s, p.l);
    const ddt = this.dt || 0.016;
    p.vx = (x0 - p.x) / ddt; p.vz = (z0 - p.z) / ddt;
    p.x = x0; p.z = z0;
    let y;
    if (p.l > x.fromL) y = nav.yAt(sd, p.s, p.l);
    else {
      const ys = p.xl.ys;
      const f = clamp((x.fromL - p.l) / x.D, 0, 1) * (ys.length - 1), i = Math.min(ys.length - 2, Math.floor(f));
      y = ys[i] + (ys[i + 1] - ys[i]) * (f - i);
    }
    p.y += (y - p.y) * Math.min(1, ddt * 14);
    p.yawT = Math.atan2(-sd.nx + sd.tx * (sT - p.xs0) * 0.6, -sd.nz + sd.tz * (sT - p.xs0) * 0.6);
    if (p.l <= x.fromL - x.D) this.endCross(p, true);
  }
  signalOf(x) { return signalState(x.node, this.g.signalTime ?? 0); }
  endCross(p, over) {
    const nav = this.nav, x = p.xg;
    if (x) x.users = Math.max(0, x.users - 1);
    p.xg = null;
    if (!over) { p.st = 'walk'; p.lt = p.sd.lat[nav.slot(p.sd, p.l)]; p.noX = this.time + 6 + rnd() * 6; return; }
    const to = p.xTo;
    const rx = p.x - to.ax, rz = p.z - to.az;
    const s2 = rx * to.tx + rz * to.tz, l2 = rx * to.nx + rz * to.nz;
    p.sd.use = Math.max(0, p.sd.use - 1);
    p.sd = to; to.use++;
    p.s = s2; p.l = l2; p.lt = to.lat[nav.slot(to, l2)];
    const gx = p.goal.x - p.x, gz = p.goal.z - p.z;
    p.dir = gx * to.tx + gz * to.tz >= 0 ? 1 : -1;
    if (p.grp && p.grp.kind === 'walk' && p.gi > 0) p.dir = p.grp.members[0].sd === to ? p.grp.members[0].dir : p.dir;
    p.st = 'walk';
    p.yawT = Math.atan2(to.tx * p.dir, to.tz * p.dir);
    // not straight back over
    p.fromBlk = x ? x.blkFrom : null; p.noX = this.time + 8 + rnd() * 10;
    // nobody lingers on the kerb: on along it
    if (!nav.okAt(to, p.s, nav.slot(to, p.l))) {
      // landed on something (a post): the nearest clear sample
      for (const ds of [0.5, -0.5, 1, -1, 1.5, -1.5]) for (let j = 0; j < to.nl; j++) if (nav.okAt(to, p.s + ds, j)) { p.s += ds; p.l = to.lat[j]; p.lt = p.l; this.setPos(p); return; }
    }
    this.setPos(p);
  }

  // ---- standing together
  chat(p, dt) {
    p.v = 0;
    if (!p.grp) { this.exitTo(p); return; }
    // they shift about a little now and then
    if (rnd() < dt * 0.05) p.yawT = p.yaw + (rnd() - 0.5) * 0.6;
    if (p.grp.kind !== 'walk') {
      const G = p.grp;
      const a = p.watch ? Math.atan2(p.watch.x - p.x, p.watch.z - p.z) : Math.atan2(G.cx - p.x, G.cz - p.z);
      if (Math.abs(wrapA(a - p.yawT)) > 0.6) p.yawT = a + (rnd() - 0.5) * 0.3;
    }
    if (rnd() < dt * 0.02 && !p.L.umbrella) p.kt.phone = p.kt.phone ? 0 : 1;
    this.syncPhone(p);
  }
  sitStep(p, dt) {
    p.v = 0;
    if (p.st === 'sit') { p.x = p.sitX; p.z = p.sitZ; p.y = p.bench ? p.bench.gy : p.y; }
    this.syncPhone(p);
    if (p.grp && p.grp.kind === 'park') return;      // the group decides when
    if (p.t > 0) return;
    // up and off
    p.kt.sit = 0; p.kt.gnd = 0; p.kt.phone = 0;
    if (p.st === 'sit' && p.bench) {
      const b = p.bench, fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
      this.leave(p);
      p.st = 'shift'; p.sh = { x0: p.x, z0: p.z, x1: p.x + fx * 0.62, z1: p.z + fz * 0.62, T: 0.8, t: 0, next: 'up' };
      return;
    }
    if (rnd() < 0.5) this.roam(p, 1 + Math.floor(rnd() * 3));
    else this.exitTo(p);
  }

  // ---- straight-line walks: in a park, to a bench, into a door, back to the pavement
  follow(p, dt) {
    const path = p.path;
    if (!path || p.pi >= path.length) {
      if (p.st === 'roam') { if (p.after === 'side') { p.after = null; this.exitTo(p); return; } this.roamNext(p); return; }
      if (p.st === 'join') { this.joinSide(p); return; }
      if (p.st === 'tobench') {
        if (!p.bench) { p.st = 'walk'; return; }
        // turn round and sit down (backing onto the seat)
        p.st = 'shift'; p.sh = { x0: p.x, z0: p.z, x1: p.sitX, z1: p.sitZ, T: 0.9, t: 0, next: 'sit' };
        p.yawT = p.bench.yaw; p.kt.sit = 1; p.v = 0;
        return;
      }
      if (p.st === 'enter') { if (!this.rooms.admit(p)) p.gone = true; return; }
      p.st = 'walk'; return;
    }
    const q = path[p.pi];
    const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
    const vT = (p.st === 'roam' ? 0.85 : 1) * p.vp * (p.dodge > 0 ? 2 : 1);
    // somebody right in front: wait a moment
    const da = d > 0.05 ? this.ahead(p, dx / d, dz / d, 1.1, 0.35) : 9;
    let v = da < 0.9 ? 0 : vT;
    // at a door: whoever comes out goes first; in the doorway they squeeze past each other
    if (p.door && p.st === 'enter' && p.pi === 0 && d < 1.3 && (p.waitT || 0) < 6 && this.rooms.leaving(p.door, p)) { v = 0; p.waitT = (p.waitT || 0) + dt; p.stuck = 0; }
    else if (p.door && v === 0 && (p.st !== 'enter' || p.pi > 0) && (p.sqT = (p.sqT || 0) + dt) > 0.5) { v = 0.6; if (p.sqT > 2.5) p.sqT = 0; }
    p.stuck = v === 0 ? (p.stuck || 0) + dt : 0;
    if (p.stuck > 3) {
      p.stuck = 0;
      if (p.st === 'join') v = 0.35;     // squeeze past
      else if (p.st === 'enter' || p.st === 'tobench' || p.st === 'roam') { this.leave(p); this.exitTo(p); return; }
    }
    p.v += clamp(v - p.v, -3 * dt, 1.6 * dt);
    if (q.door && d < 2.2) { const I = this.g.interiors; if (I && I.npcDoor) I.npcDoor(q.door, 0); }
    const stepL = p.v * dt;
    if (d <= stepL + 1e-3) {
      p.x = q.x; p.z = q.z;
      if (q.y !== undefined) p.y += (q.y - p.y) * 0.5;
      p.pi++;
      if (q.end && p.st !== 'enter') p.gone = true;
      return;
    }
    p.x += dx / d * stepL; p.z += dz / d * stepL;
    p.vx = dx / d * p.v; p.vz = dz / d * p.v;
    if (d > 0.15) p.yawT = Math.atan2(dx, dz);
    // the ground under them (the start and the end of the leg were checked)
    if ((this.frame + p.id) % 3 === 0 || p.dist < 25) {
      const g = this.col.groundAt(p.x, p.z, p.y + 0.45);
      if (g > p.y - 0.6) p.y += (g - p.y) * Math.min(1, dt * 12);
    }
    if (p.st === 'enter' && p.door && !p.doorChecked) {
      // the venue closed in the meantime (from far away it does not matter)
      p.doorChecked = true;
    }
  }
  joinSide(p) {
    const j = p.join;
    if (!j || j.sd.dead || !j.sd.ready) { p.gone = true; return; }
    if (p.sd !== j.sd) { if (p.sd) p.sd.use = Math.max(0, p.sd.use - 1); p.sd = j.sd; j.sd.use++; }
    p.s = j.s; p.l = j.l; p.lt = j.l;
    p.path = null; p.door = null; p.join = null; p.roamN = 0;
    p.st = 'walk';
    const gx = p.goal.x - p.x, gz = p.goal.z - p.z;
    p.dir = gx * j.sd.tx + gz * j.sd.tz >= 0 ? 1 : -1;
    p.yawT = Math.atan2(j.sd.tx * p.dir, j.sd.tz * p.dir);
    this.setPos(p);
  }

  // sitting down onto a bench seat, getting up from it
  shift(p, dt) {
    const h = p.sh;
    h.t += dt;
    const k = clamp(h.t / h.T, 0, 1), e = k * k * (3 - 2 * k);
    p.x = h.x0 + (h.x1 - h.x0) * e; p.z = h.z0 + (h.z1 - h.z0) * e; p.v = 0;
    if (k < 1) return;
    p.sh = null;
    if (h.next === 'seat') { this.rooms.seated(p); return; } if (h.next === 'risen') { this.rooms.risen(p); return; }
    if (h.next === 'sit') {
      p.st = 'sit'; p.t = 20 + rnd() * 120;
      if (rnd() < 0.35) p.kt.phone = 1;
    } else {
      // up: back to where they came from, or on into the park
      p.st = 'roam'; p.roamN = 0; p.path = null; p.after = 'side';
      if (PARKISH[p.sd && p.sd.blk.type] && rnd() < 0.5) this.roam(p, 1 + Math.floor(rnd() * 2));
    }
  }

  // ---- out of the way of a car
  dodge(p) {
    if (p.st === 'dodge') return;
    const c = this.car;
    const rx = p.x - c.x, rz = p.z - c.z;
    const side = rx * c.fz - rz * c.fx >= 0 ? 1 : -1;
    // the way across the car's path, away from it, as far as is clear (2.5 m)
    const ax = c.fz * side, az = -c.fx * side;
    let best = null;
    for (const k of [1, -1]) {
      const ux = ax * k, uz = az * k;
      for (const d of [2.6, 2.0, 1.4]) {
        const x = p.x + ux * d, z = p.z + uz * d;
        const y = this.nav.stand(x, z, p.y, 0.4, 0.5, 0.22);
        if (y !== null) { best = { x, y, z }; break; }
      }
      if (best) break;
    }
    if (!best) return;
    this.leave(p);
    if (p.grp) this.ungroup(p);
    p.kt.sit = 0; p.kt.gnd = 0; p.sh = null; p.mv = null; p.firm = p.low = false;
    if (p.xg) { p.xg.users = Math.max(0, p.xg.users - 1); p.xg = null; }
    p.prevSt = p.st === 'xwait' || p.st === 'xing' || p.st === 'goto' || p.st === 'stop' || p.st === 'tobench' ? 'walk' : p.st;
    p.st = 'dodge'; p.t = 1.4; p.dodge = 1;
    p.path = [best]; p.pi = 0;
    p.v = Math.max(p.v, 2);
    p.kt.phone = 0;
    if (p.dist < 30) this.sounds.push({ type: 'gasp', x: p.x, y: p.y + 1.5, z: p.z, voice: p.L.voice, pres: p.L.pres });
    if (p.dist < 25) this.says(p, 'car');
  }
  // the player's car ran into p (they had nowhere to go, or it crept up on them): a start,
  // and out of its way
  bumped(p, V, v = 0) {
    if (!p || p.gone || p.hit || this.people.indexOf(p) < 0) return;
    // hit at more than a walk: thrown to the side, clear of the car
    if (v > 2.2 && !p.room && (p.st === 'dodge' || !FIRM[p.st])) {
      const s = Math.sin(V.yaw), c = Math.cos(V.yaw), l = (p.x - V.x) * c - (p.z - V.z) * s, sd = l >= 0 ? 1 : -1, f = (V.u || 0) < 0 ? -0.45 : 0.45, k = Math.hypot(1, f), was = p.st; if (was === 'dodge') { p.st = 'walk'; p.path = null; }
      if (this.knock(p, (c * sd + s * f) / k, (c * f - s * sd) / k, Math.min(4.6, 1.6 + v * 0.5), V)) { if (p.hit.kind !== 'step' && p.hit.kind !== 'turn') p.hit.D = Math.max(p.hit.D, Math.min(2, (V.S.hw + 0.5 - Math.abs(l)) * k)); this.says(p, v > 4 ? 'knock' : 'car'); return; }
      p.st = was;
    }
    if (p.st === 'dodge') return;
    if (p.st === 'sit' || p.st === 'gsit' || p.st === 'enter' || p.st === 'shift') {
      if (this.time - (p.gaspAt || -9) > 3 && p.dist < 30) { p.gaspAt = this.time; this.sounds.push({ type: 'gasp', x: p.x, y: p.y + 1.5, z: p.z, voice: p.L.voice, pres: p.L.pres }); }
      return;
    }
    const sg = (V.u || 0) < 0 ? -1 : 1, keep = this.car;
    this.car = { x: V.x, z: V.z, fx: Math.sin(V.yaw) * sg, fz: Math.cos(V.yaw) * sg, v: Math.max(1, Math.abs(V.u || 0)), hw: V.S.hw, len: 2.4 };
    p.gaspAt = this.time;
    this.dodge(p);
    this.car = keep;
  }
  dodgeStep(p, dt) {
    const q = p.path && p.path[p.pi];
    if (q) {
      const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
      const st = Math.min(d, 3.2 * dt);
      if (d > 1e-3) { p.x += dx / d * st; p.z += dz / d * st; }
      p.v = 3.2;
      if (d < 0.05) p.pi++;
      const g = this.col.groundAt(p.x, p.z, p.y + 0.45);
      if (g > p.y - 0.6) p.y += (g - p.y) * Math.min(1, dt * 12);
      if (this.car) { const a = Math.atan2(this.car.x - p.x, this.car.z - p.z); p.yawT = a; }
      return;
    }
    p.v = 0;
    if (p.t > 0) return;
    p.dodge = 0;
    p.path = null;
    this.exitTo(p);
  }

  // ------------------------------------------------------------------ drawing
  present(cam) {
    if (!this.render || !this.enabled) return;
    const t0 = performance.now();
    const R = this.render, F = this.viewFrustum(), P = cam.position, M = this.M;
    R.begin();
    const list = this._dl || (this._dl = []);
    list.length = 0;
    const U = this.g.metro, deep = U && U.deep, low = U && U.seen;
    for (const p of this.people) {
      if (p.gone || (p.ug ? !low : deep)) continue;
      const d = Math.hypot(p.x - P.x, p.y - P.y, p.z - P.z);
      p.dCam = d;
      if (d > DRAW_R) continue;
      this._sph.center.set(p.x, p.y + 0.9, p.z); this._sph.radius = 1.3;
      if (d > 7 && !F.intersectsSphere(this._sph)) { p.poseAcc += this.dt || 0.016; continue; }
      list.push(p);
    }
    list.sort((a, b) => a.dCam - b.dCam);
    let posed = 0, nn = 0;
    const n = Math.min(list.length, DRAW_CAP);
    for (let i = 0; i < n; i++) {
      const p = list[i];
      p.poseAcc += this.dt || 0.016;
      const every = p.dCam < 20 ? 1 : p.dCam < 42 ? 2 : 4;
      if (!p.posed || (this.frame + p.id) % every === 0) {
        posePerson(p, this.time, Math.min(p.poseAcc, 0.3));
        fk(p.S, p.local);
        p.poseAcc = 0; p.posed = true; posed++;
      }
      compose(p.local, p.x, p.y + p.L.lift * p.sc, p.z, p.yaw, p.sc, M);
      // close by they blink every few seconds and move their mouth when they speak
      const near = p.dCam < (p.near ? NEAR_R + 1.2 : NEAR_R) && nn < NEAR_N; p.near = near; if (near) nn++;
      const c = (this.time + p.seed2 * 9) % (2.7 + (p.id % 5) * 0.75), bl = near ? Math.max(p.shutE || 0, p.shutI || 0, c < 0.16 ? Math.sin(c / 0.16 * Math.PI) : 0) : 0;
      let jaw = 0; if (near && p.kt.talk > 0.05) { const T = this.time * 6.3 + p.id * 1.7, w = Math.sin(T) + Math.sin(T * 1.73 + 1.3) + 0.7 * Math.sin(T * 0.37); jaw = Math.min(1, Math.max(0, 0.2 + 0.24 * w)) * Math.min(1, p.kt.talk) * 0.6; } if (near && p.jawI) jaw = Math.max(jaw, p.jawI);
      p.jaw = (p.jaw || 0) + (jaw - (p.jaw || 0)) * Math.min(1, (this.dt || 0.016) * 18);
      R.add(M, p.L, p.dCam > FAR_PARTS, bl, p.inside, p.phoneOn, near, p.jaw, this.dt || 0.016, p.dCam);
    }
    R.end();
    this.stats.drawn = n;
    this.stats.posed = posed;
    this.stats.drawMs = performance.now() - t0;
  }
  // every mesh drawn once for the shader warm-up
  warm() { if (this.render) this.render.warm(); }

  // ------------------------------------------------------------------ testing
  // a row of people standing at (x, z) facing yaw (screenshots of the outfits)
  lineup(x, z, yaw, n, style) {
    const out = [];
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * 0.85;
      const px = x + c * off, pz = z - s * off;
      const p = this.make(null, px, pz);
      if (style) { this.wear(p, makeLook(this.closet, rnd, style, { rain: this.E ? this.E.rain : 0 })); p.kt.umb = p.L.umbrella ? 1 : 0; p.kt.carry = p.L.carry; }
      p.x = px; p.z = pz; p.y = this.col.groundAt(px, pz, this.col.baseHeight(px, pz) + 0.6);
      p.yaw = p.yawT = yaw; p.st = 'pose'; p.t = 1e9;
      out.push(p);
    }
    return out;
  }
}
