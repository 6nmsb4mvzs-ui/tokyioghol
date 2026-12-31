// Interiors at run time: which venues are built, which are open (their room drawn and the
// painted facade cut away), their doors, colliders, lights, sounds and the things the player
// can use inside.
//
// Venues are planned for the whole city (plan.js) but only built when the player comes near
// (lazily, one per frame at most, the nearest first), kept in a small cache, and opened for
// the few nearest ones: an open venue has its meshes visible, its furniture colliders in the
// collision grid and one of the shader's hole slots cutting its storefront or door out of the
// static shell. Every door of every venue starts closed, with a collider in the doorway, so a
// venue that is not built is simply a building with its door shut.
//
// The storeys above the street and the flats along open corridors (floors.js) do not even exist
// as plans until the player is about to get there: a storey when its lift sets off for it or
// its stairs are near, a flat when its door is a few steps away. They live in this.dyn, are
// built and opened by the distance to their own door, and go again when the player has left.
import * as THREE from 'three';
import { WORK } from '../../core/work.js';
import { makeMeshes } from './build.js';
import { composeSteps } from './compose.js';
import { VARIANT_LABELS } from './layouts.js';
import { KINDS, carve } from './plan.js';
import { storey, corridorUnit, liftStop, liftStops, liftBay, useOf } from './floors.js';
import { U, HOLES, makeInteriorMaterial, makeSignMaterial, makeDecalMaterial } from '../../gfx/materials.js';
import { MeshBuilder } from '../../gfx/builder.js';

const BUILD_R = 85;      // build venues this close (in the background, nearest first)
const OPEN_R = 60;       // open (draw, cut the facade, collide) the nearest venues this close
const OPEN_HYST = 12;
const CACHE = 36;        // built venues kept (the farthest are dropped first)
const KEEP = 26;         // only the nearest this many venues are built (no build-evict churn)
const DYN_BUILD = 7;     // rooms upstairs are built this close to their door
const DYN_OPEN = 5;      // and opened this close to it
const CORR_R = 15;       // flats on a corridor are planned this close
const PR = 0.3;          // the player's radius at a door (see player.js)
const AMB = U.uInAmb.value.clone();
const _m = new THREE.Matrix4(), _r = new THREE.Matrix4();

// how fast doors move (open fraction per second) and how long they stay open unattended
const DOOR = {
  auto2: { speed: 1.6, hold: 1.4, sound: 'auto' },
  slide: { speed: 1.9, hold: 5, sound: 'slide' },
  slide2: { speed: 1.7, hold: 5, sound: 'slide' },
  swing: { speed: 1.8, hold: 5, sound: 'swing' },
  elev: { speed: 0.9, hold: 4.5, sound: 'lift' },
};

export class Interiors {
  constructor(game) {
    this.g = game;
    this.city = game.city;
    this.col = game.collision;
    this.venues = this.city.venues || [];
    this.byId = new Map(this.venues.map((v) => [v.id, v]));
    const glass = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: 0.06, metalness: 0, envMapIntensity: 1.4, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true });
    this.mats = {
      int: makeInteriorMaterial(),
      ext: game.world.matD,
      sign: makeSignMaterial(game.atlas, false, true),
      decal: game.decals ? makeDecalMaterial(game.decals, true) : null,
      glass,
      // window panes inside: lit by the daylight (tinted every frame)
      win: new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }),
    };
    this.group = new THREE.Group();
    this.group.name = 'interiors';
    game.scene.add(this.group);
    // one tiny hidden mesh per material, so their shaders are compiled with the rest of the
    // scene before play (the first venue opened must not stall a frame)
    const wb = new MeshBuilder(64); wb.mat(0).box(0, -900, 0, 0.01, -899.99, 0.01);
    const wg = wb.toGeometry();
    this.warm = new THREE.Group(); this.warm.visible = false;
    for (const k in this.mats) if (this.mats[k]) { const m = new THREE.Mesh(wg, this.mats[k]); m.frustumCulled = false; this.warm.add(m); }
    const wr = new THREE.Mesh(wg, this.mats.ext); wr.receiveShadow = true; wr.frustumCulled = false; this.warm.add(wr);
    this.group.add(this.warm);
    this.dyn = new Map();     // rooms above the street that exist now: id -> venue
    this.storeys = new Map(); // storeys awake: id -> storey (floors.js)
    this.ride = null;         // the lift ride under way
    this.built = new Map();   // venue id -> runtime build
    this.open = new Set();    // venues open now
    this.slots = new Array(HOLES).fill(null);
    this.near = [];           // [distance, venue] within BUILD_R, nearest first
    this.job = null;          // the venue being built (a generator run a phase per frame)
    this.scanT = 0;
    this.inside = null;       // the venue the player is in
    this.indoorK = 0;         // 0 outside .. 1 well inside (eases)
    this.lights = [];
    this.emitList = [];
    this.focus = null;        // what E would use now: { label, act, ... }
    this.seated = null;
    this.sounds = [];         // one-shots for the audio system: { type, x, y, z, kind }
    this.stats = { built: 0, open: 0, buildMs: 0, maxBuildMs: 0 };
    // doors start shut, each with a collider in its doorway
    for (const v of this.venues) {
      v.rt = { doors: v.doors.map((d, k) => this.doorState(v, d, 'vd:' + v.id + ':' + k)), dark: false, used: 0 };
      for (const s of v.rt.doors) this.shut(s);
    }
  }

  // ---------------------------------------------------------------- rooms above the street
  addDyn(v) {
    if (this.dyn.has(v.id)) return;
    if (!v.rt) {
      v.rt = { doors: v.doors.map((d, k) => this.doorState(v, d, 'vd:' + v.id + ':' + k)), dark: false, used: 0 };
      // its space comes out of the building's solid for good; the shut door keeps it closed
      this.hollow(v.b, v.holes);
      for (const s of v.rt.doors) if (!s.d.lift) this.shut(s);
    }
    this.dyn.set(v.id, v);
  }
  dropDyn(v) {
    if (this.inside === v) return;
    if (this.open.has(v)) this.close(v);
    const B = this.built.get(v.id);
    if (B) this.dispose(v, B);
    if (this.job && this.job.v === v) { this.job.it.return(); this.job = null; }
    this.dyn.delete(v.id);
  }
  // cut boxes (pad heights) out of the live colliders of a building
  hollow(b, holes) {
    const P = b.pad || 0, H = holes.map((h) => ({ ...h, y0: h.y0 + P, y1: h.y1 + P }));
    const hit = (c) => c.t === 0 && H.some((h) => h.x0 < c.x1 && h.x1 > c.x0 && h.y0 < c.y1 && h.y1 > c.y0 && h.z0 < c.z1 && h.z1 > c.z0);
    const out = [];
    for (const c of b.cols) {
      if (!hit(c)) { out.push(c); continue; }
      this.col._remove(c);
      for (const q of carve(c, H)) { const n = { ...q }; this.col._insert(n); out.push(n); }
    }
    b.cols = out;
  }
  wake(b, k) {
    const S = storey(b, k);
    if (!S) return null;
    if (!this.storeys.has(S.id)) {
      this.storeys.set(S.id, S);
      if (S.hall) this.addDyn(S.hall);
      for (const v of S.units) this.addDyn(v);
    }
    return S;
  }
  // which storeys and corridor flats exist: near the player only
  scanDyn(x, y, z) {
    const keep = this.ride && this.ride.dest;
    for (const S of [...this.storeys.values()]) {
      const b = S.box, d = Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.z0 - z, 0, z - b.z1), Math.max(b.y0 - y - 1.5, 0, y - b.y1) * 2);
      if (d < 14 || (keep && S.hall === keep) || (this.inside && (this.inside === S.hall || S.units.includes(this.inside)))) continue;
      if (S.hall) this.dropDyn(S.hall);
      for (const v of S.units) this.dropDyn(v);
      this.storeys.delete(S.id);
    }
    // the top of the stairs, and rooms off a street-level hall
    for (const v of this.open) if (v.core && v.kind === 'core') {
      const b = v.box, d = Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.z0 - z, 0, z - b.z1));
      if (d > 7) continue;
      if (v.core.type === 'stairs') this.wake(v.b, 1);
      if (v.core.ground) this.wake(v.b, 0);
    }
    // the upper floor of the house the player is in
    { const v = this.inside; if (v && v.st && !v.house2) this.wake(v.b, 1); }
    // the flats along open corridors
    for (const v of [...this.dyn.values()]) if (v.corr && v !== keep) {
      const a = v.approach;
      if (Math.hypot(a.x - x, a.z - z, (a.y - y) * 2) > CORR_R + 7) this.dropDyn(v);
    }
    const c = this.city, g = c.chunkGrid;
    const i0 = Math.max(0, Math.floor((x - CORR_R - 30 - g.x0) / g.C)), i1 = Math.min(g.nx - 1, Math.floor((x + CORR_R + 30 - g.x0) / g.C));
    const j0 = Math.max(0, Math.floor((z - CORR_R - 30 - g.z0) / g.C)), j1 = Math.min(g.nz - 1, Math.floor((z + CORR_R + 30 - g.z0) / g.C));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (const lot of c.chunks[j * g.nx + i].lots) {
      const b = lot.b, C = b && b.corr;
      if (!C) continue;
      const [lx, lz] = C.F.local(x, z);
      if (lz > CORR_R || lz < -12 || lx < -CORR_R || lx > C.F.W + CORR_R) continue;
      const k = Math.round((y - (b.pad || 0)) / b.fh), top = Math.max(C.reach, liftBay(b) ? b.floors - 1 : 0);
      if (k < 0 || k > top || Math.abs(y - (b.pad || 0) - k * b.fh) > 1.6) continue;
      const q0 = Math.max(0, Math.floor((lx - CORR_R * 0.7) / C.bw)), q1 = Math.min(C.nb - 1, Math.floor((lx + CORR_R * 0.7) / C.bw));
      for (let q = q0; q <= q1; q++) { const v = corridorUnit(b, k, q); if (v) this.addDyn(v); }
    }
  }
  // the distance that decides about a room upstairs: to its door (0 inside it)
  dynDist(v, x, y, z) {
    const b = v.box, in0 = x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && y > b.y0 - 0.6 && y < b.y1;
    if (in0) return 0;
    if (v.kind === 'hall' && !v.corr) return Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.z0 - z, 0, z - b.z1), Math.max(b.y0 - y - 1.2, 0, y - b.y1) * 3);
    if (v.house2) return this.inside === v.lower ? 1 : 9;
    const a = v.approach;
    return Math.hypot(a.x - x, a.z - z, (a.y - y) * 2);
  }
  // the venue with an id, planned if need be (a saved game upstairs)
  resolve(id) {
    if (Number.isInteger(id)) return this.byId.get(id) || null;
    const m = /^([uhc])(\d+)\.(\d+)(?:\.(\d+))?$/.exec(String(id || ''));
    if (!m) return null;
    const b = this.city.buildings[+m[2]], k = +m[3];
    if (!b) return null;
    if (m[1] === 'c') return b.corr && k < b.floors && +m[4] < b.corr.nb ? corridorUnit(b, k, +m[4]) : null;
    const S = (b.core || b.house1) && storey(b, k);
    return S ? (m[1] === 'h' ? S.hall : S.units.find((v) => v.id === id)) || null : null;
  }

  // ---------------------------------------------------------------- the lifts
  // the panel in the car of venue v: { v, b, cur, stops: [{ k, label, names }] }
  liftMenu(v) {
    const b = v.b, n = liftStops(b), stops = [], use = b.corr ? 'flats' : useOf(b);
    for (let k = 0; k < n; k++) {
      let names = [];
      if (k === 0) names = (b.venues || []).filter((q) => q.kind !== 'core' && q.name).map((q) => q.name);
      else if (use === 'flats' || use === 'hotel') names = [use === 'hotel' ? 'Rooms' : 'Flats'];
      else { const S = storey(b, k); if (!S || !S.hall) continue; names = S.units.map((q) => q.name || this.label(q)); }
      if (k && b.homeFloor === k) names = ['Your apartment'];
      if (k && !b.corr && use !== 'mixed' && !(storey(b, k) || {}).hall) continue;
      stops.push({ k, label: k + 1 + 'F', names: names.length ? names : ['Entrance'] });
    }
    return { v, b, cur: v.floor || 0, name: (b.core && b.core.v.name) || 'Lift', stops };
  }
  cabAt(v, p) {
    const B = this.built.get(v.id), [lx, lz] = v.F.local(p.x, p.z);
    let best = -1, bd = Infinity;
    (B && B.cabs || []).forEach((c, i) => { const d = Math.hypot(lx - c.cx, lz - c.cz); if (d < bd) { bd = d; best = i; } });
    if (best < 0) return null;
    const c = B.cabs[best];
    // (half in the doorway counts as well: the ride pulls one in, see stepRide)
    return { i: best, c, lx, lz, in: Math.abs(lx - c.cx) < c.hw + 0.05 && lz - c.cz < c.hd + 0.16 && lz - c.cz > -c.hd - 0.1 };
  }
  // the open venue in whose lift car somebody stands (its room box may touch another room's)
  cabHere(p) {
    for (const v of this.open) {
      const B = this.built.get(v.id), b = v.box;
      if (!B || !B.cabs || p.y < b.y0 - 0.5 || p.y > b.y0 + 2.2) continue;
      const c = this.cabAt(v, p);
      if (c && c.in) return v;
    }
    return null;
  }
  cabDoor(v, c) {
    const B = this.built.get(v.id);
    let best = null, bd = Infinity;
    for (const s of [...v.rt.doors, ...B.inner]) if (s.d.kind === 'elev') { const d = Math.abs((s.d.x0 + s.d.x1) / 2 - c.cx); if (d < bd) { bd = d; best = s; } }
    return best;
  }
  // a floor button pressed: the doors close and off it goes
  rideTo(v, k, player) {
    if (this.ride) return null;
    const cab = this.cabAt(v, player.pos);
    if (!cab || !cab.in) return 'Step into the lift first.';
    const s = this.cabDoor(v, cab.c), cur = v.floor || 0;
    if (k === cur) { s.force = false; this.setDoor(s, 1); return null; }
    // (down again to the hall one came from: a hotel's reception and the hall beside it both have lifts)
    if (!cur) this.hall0 = v;
    const dest = k === 0 && this.hall0 && this.hall0.b === v.b ? this.hall0 : liftStop(v.b, k);
    if (!dest) return 'That button does nothing.';
    if (k && !v.b.corr) this.wake(v.b, k); else if (v.b.corr) this.addDyn(dest);
    s.force = true; s.callT = -1; this.setDoor(s, 0);
    this.ride = { b: v.b, from: v, dest, s, i: cab.i, cab: cab.c, k0: cur, k, t: 0, phase: 'close' };
    this.sounds.push({ type: 'button', x: player.pos.x, y: player.pos.y + 1.2, z: player.pos.z });
    return null;
  }
  // the ride: { k, dir } for the display over the door
  stepRide(dt, player) {
    const R = this.ride, p = player.pos;
    R.t += dt;
    if (R.phase === 'close') {
      const c = this.cabAt(R.from, p);
      // out of the way of the doors, and off the walls
      if (c && c.in) {
        const h = c.c, m = 0.33, wx = Math.max(-h.hw + m, Math.min(h.hw - m, c.lx - h.cx)) + h.cx, wz = Math.max(-h.hd + m, Math.min(h.hd - m, c.lz - h.cz)) + h.cz;
        const ex = wx - c.lx, ez = wz - c.lz, d = Math.hypot(ex, ez);
        if (d > 0.002) { const q = Math.min(1, dt * 1.4 / d), F = R.from.F, y = player.pos.y; p.x += F.wx(c.lx + ex * q, c.lz + ez * q) - F.wx(c.lx, c.lz); p.z += F.wz(c.lx + ex * q, c.lz + ez * q) - F.wz(c.lx, c.lz); p.y = y; }
      }
      if (!c || !c.in || R.t > 6) { R.s.force = false; this.setDoor(R.s, 1); this.ride = null; return; }
      if (R.s.k === 0 && R.s.closedIn) { R.phase = 'move'; R.t = 0; R.T = Math.min(8, 1.4 + 0.55 * Math.abs(R.k - R.k0)); this.sounds.push({ type: 'lift-run', x: p.x, y: p.y + 2, z: p.z, dur: R.T }); }
      return;
    }
    const f = Math.min(1, R.t / R.T), e = f * f * (3 - 2 * f);
    R.at = Math.round(R.k0 + (R.k - R.k0) * e);
    if (R.t < R.T || !this.built.has(R.dest.id)) return;
    // there: the car's floor in the other storey, the player where they stood in it
    const v = R.dest, B = this.built.get(v.id);
    this.ensure(v);
    const c1 = B.cabs && B.cabs[Math.min(R.i, B.cabs.length - 1)];
    R.s.force = false;
    if (!c1) { this.setDoor(R.s, 1); this.ride = null; return; }
    const [lx, lz] = R.from.F.local(p.x, p.z), m = 0.34, cl = (q, h) => Math.max(-h + m, Math.min(h - m, q));
    const nx = c1.cx + cl(lx - R.cab.cx, c1.hw), nz = c1.cz + cl(lz - R.cab.cz, c1.hd);
    const dy = v.F.oy + v.room.y0 + 0.012 - p.y;
    player.shift(v.F.wx(nx, nz) - p.x, dy, v.F.wz(nx, nz) - p.z, v.F.yaw - R.from.F.yaw);
    this.inside = v; this._occV = null;
    const s1 = this.cabDoor(v, c1);
    s1.callT = 0.35;
    this.ride = null;
    this.scanT = 0;
    this.arrived = { k: R.k, v };
  }

  doorState(v, d, id) {
    return { v, d, id, k: 0, target: 0, idle: 0, closedIn: false, openIn: false, leaves: null, callT: -1, spec: DOOR[d.kind] || DOOR.swing };
  }
  // the collider of a closed door (local box through the doorway)
  closedBox(s) {
    const d = s.d, F = s.v.F, out = [];
    F.box({ box: (x0, y0, z0, x1, y1, z1) => out.push({ t: 0, x0, y0, z0, x1, y1, z1, m: 0, door: true }) }, d.x0, d.y0, d.z - 0.06, d.x1, d.y0 + d.h, d.z + 0.06);
    return out;
  }
  shut(s) {
    if (s.openIn) { this.col.removeChunk(s.id + 'o'); s.openIn = false; }
    if (!s.closedIn) { this.col.addChunk(s.id, this.closedBox(s)); s.closedIn = true; }
  }
  unshut(s) {
    if (s.closedIn) { this.col.removeChunk(s.id); s.closedIn = false; }
  }
  // a swing door standing open: its leaf is in the way too
  openLeafBox(s) {
    const d = s.d, F = s.v.F, lf = s.leaves && s.leaves.find((q) => q.type === 'swing');
    if (!lf) return null;
    const uz = -lf.hinge * lf.dir, z0 = lf.pz, z1 = lf.pz + uz * lf.w;
    const out = [];
    F.box({ box: (x0, y0, z0b, x1, y1, z1b) => out.push({ t: 0, x0, y0, z0: z0b, x1, y1, z1: z1b, m: 0, door: true }) }, lf.px - 0.04, d.y0, Math.min(z0, z1), lf.px + 0.04, d.y0 + d.h, Math.max(z0, z1));
    return out;
  }

  // ---------------------------------------------------------------- per frame
  update(dt, player) {
    const p = player.pos;
    this._dt = dt;
    this.scanT -= dt;
    if (this.scanT <= 0) { this.scanT = 0.25; const A = this.g.story && this.g.story.ahead, q = A && A.y !== undefined ? A : p; this.scanDyn(q.x, q.y, q.z); this.scan(q.x, q.y, q.z); }
    // build the nearest unbuilt venue, one phase of it per frame
    // (behind a curtain there is time for more)
    // (it waits a frame or two when others have much to do, unless one stands in front of it)
    if (this.job) {
      if (WORK.used < 1.5 && !(this.job.busy && this.g.world.job) || this.g.world.rush || this.job.late > 1 || (this.job.d || 0) < 9) { const t0 = performance.now(); do this.stepJob(); while (this.job && this.g.world.rush && performance.now() - t0 < 25); WORK.add(performance.now() - t0); if (this.job) { this.job.late = 0; this.job.busy = performance.now() - t0 > 3; } } else { this.job.late = (this.job.late || 0) + 1; this.job.busy = false; }
    }
    else if (this.ride && !this.built.has(this.ride.dest.id)) { const v = this.ride.dest; this.job = { v, it: this.makeSteps(v), ms: 0, max: 0 }; this.stepJob(); }
    else for (let k = 0; k < this.near.length && k < KEEP; k++) {
      const [d, v] = this.near[k];
      if (d > BUILD_R) break;
      if (this.built.has(v.id) || (v.dyn && d > DYN_BUILD)) continue;
      this.job = { v, d, it: this.makeSteps(v), ms: 0, max: 0 };
      this.stepJob();
      break;
    }
    if (this.ride) this.stepRide(dt, player);
    this.where(p);
    this.updateOpen(p);
    this.runDoors(dt, player);
    this.animate(dt);
    this.pickFocus(player);
    // the daylight through the windows
    const L = this.g.lighting, night = U.uNight.value;
    const sky = L && L.fogColor ? L.fogColor : null;
    if (sky) this.mats.win.color.copy(sky).multiplyScalar(1.6 - night * 0.9).lerp(new THREE.Color(0.32, 0.36, 0.48), night * 0.35);
    // the light switch of the room the player is in
    const v = this.inside, dark = v && v.rt.dark;
    U.uInAmb.value.copy(AMB).multiplyScalar(dark ? 0.16 : 1);
    this.stats.open = this.open.size; this.stats.built = this.built.size;
  }

  // is a room this close still to be built
  due(r) { for (let k = 0; k < this.near.length && k < KEEP; k++) { const [d, v] = this.near[k]; if (d > r) return false; if (!this.built.has(v.id) && !(v.dyn && d > DYN_BUILD)) return true; } return false; }
  // venues around the player, nearest first
  scan(x, y, z) {
    const c = this.city, g = c.chunkGrid, out = [];
    const i0 = Math.max(0, Math.floor((x - BUILD_R - g.x0) / g.C)), i1 = Math.min(g.nx - 1, Math.floor((x + BUILD_R - g.x0) / g.C));
    const j0 = Math.max(0, Math.floor((z - BUILD_R - g.z0) / g.C)), j1 = Math.min(g.nz - 1, Math.floor((z + BUILD_R - g.z0) / g.C));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      for (const v of c.chunks[j * g.nx + i].venues || []) {
        const b = v.box;
        const dx = Math.max(b.x0 - x, 0, x - b.x1), dz = Math.max(b.z0 - z, 0, z - b.z1), dy = Math.max(b.y0 - y - 1.5, 0, y - b.y1);
        const d = Math.hypot(dx, dy, dz);
        if (d < BUILD_R + OPEN_HYST) out.push([d, v]);
      }
    }
    for (const v of this.dyn.values()) { v.dyn = true; const d = this.dynDist(v, x, y, z); if (d < DYN_BUILD + 3) out.push([d, v]); }
    out.sort((a, b) => a[0] - b[0]);
    this.near = out;
  }

  // which venue the player is in, and how deep
  where(p) {
    let inV = null, depth = 0;
    for (const v of this.open) {
      const b = v.box;
      if (p.x < b.x0 - 0.05 || p.x > b.x1 + 0.05 || p.z < b.z0 - 0.05 || p.z > b.z1 + 0.05 || p.y < b.y0 - 0.5 || p.y > b.y1) continue;
      const [, lz] = v.F.local(p.x, p.z);
      inV = v; depth = v.indoor ? 1 : Math.max(0, Math.min(1, (-lz - 0.15) / 1.2));
      if (v.kind !== 'hall' && v.kind !== 'core') break;
    }
    // a lift car belongs to its own hall, whatever room lies behind its wall
    { const v = this.cabHere(p); if (v && v !== inV) { inV = v; depth = 1; } this.inCab = v; }
    if (inV !== this.inside) {
      const was = this.inside;
      this.inside = inV;
      if (inV) {
        inV.rt.used = performance.now();
        const hall = inV.kind === 'hall' || inV.kind === 'core';
        if (this.g.hud && (this.arrived || !was || (!hall && (was.kind === 'hall' || was.kind === 'core')))) this.g.hud.toast(this.arrived ? `${this.arrived.k + 1}F` + (inV.name ? `, ${inV.name}` : '') : this.label(inV));
        this.arrived = null;
      }
    }
    // (down in the underground: as far in as somebody there is, world/metro/system.js)
    const M = this.g.metro, want = inV ? depth : M ? M.k : 0;
    if (this.g.player) this.g.player.indoors = !!inV;
    this.indoorK += (want - this.indoorK) * (1 - Math.exp(-6 * (this._dt || 0.016)));
    if (Math.abs(this.indoorK - want) < 0.002) this.indoorK = want;
    // rain stays out of the room
    const W = this.g.weather;
    if (W && W.rainMat && W.rainMat.uniforms.uDryMin) {
      const b = inV ? inV.dry || inV.box : null;
      W.rainMat.uniforms.uDryMin.value.set(b ? b.x0 - 0.2 : 1e9, b ? b.y0 - 1 : 1e9, b ? b.z0 - 0.2 : 1e9);
      W.rainMat.uniforms.uDryMax.value.set(b ? b.x1 + 0.2 : -1e9, b ? b.y1 + 2 : -1e9, b ? b.z1 + 0.02 : -1e9);
    }
  }
  label(v) {
    // themed venues say what they are (the theme's label); the old kinds name their variant
    const th = v.theme, vl = VARIANT_LABELS[v.kind];
    if (v.home) return `Your apartment, ${v.floor + 1}F`;
    const k = th && th.label ? th.label : vl ? vl[v.variant || 0] || vl[0] : KINDS[v.kind].label;
    if (v.kind === 'apartment' || v.kind === 'home' || v.kind === 'hotelroom') return k + (v.unit && v.unit.num ? ` ${v.kind === 'hotelroom' ? 'room' : 'flat'} ${v.unit.num}` : v.floor ? `, ${v.floor + 1}F` : '');
    if (v.kind === 'hall' && v.corr) return `Lift, ${(v.floor || 0) + 1}F`;
    return v.name ? `${v.name} — ${k}` : k;
  }

  // open the nearest built venues (keeping the one the player is in, and those still in range)
  updateOpen(p) {
    const want = new Set();
    let slots = 0;
    // (a room that could not be built keeps its closed front)
    const take = (v) => { if (want.has(v) || this.built.get(v.id).failed) return; if (v.plug) { if (slots >= HOLES) return; slots++; } want.add(v); };
    if (this.inside && this.built.has(this.inside.id)) take(this.inside);
    if (this.ride) { take(this.ride.from); if (this.built.has(this.ride.dest.id)) take(this.ride.dest); }
    // (from upstairs the shops across the street are only their fronts)
    const far = this.inside && this.inside.indoor ? 26 : OPEN_R;
    for (const [d, v] of this.near) {
      if (want.size >= HOLES + 8) break;
      if (!this.built.has(v.id)) continue;
      const r = v.dyn ? DYN_OPEN : far, h = v.dyn ? 2 : OPEN_HYST;
      if (d < r || (this.open.has(v) && d < r + h)) take(v);
    }
    for (const v of [...this.open]) if (!want.has(v)) this.close(v, p);
    for (const v of want) if (!this.open.has(v)) this.openV(v);
    // lights and sound sources of the open venues
    this.lights.length = 0; this.emitList.length = 0;
    for (const v of this.open) {
      const B = this.built.get(v.id), cur = v === this.inside;
      for (const L of B.lights) {
        L.pri = cur ? 0.04 : 2.5;
        L.off = v.rt.dark && (L.grp === 'main' || L.grp === undefined);
        this.lights.push(L);
      }
      for (const e of B.emit) this.emitList.push(e);
    }
  }
  openV(v) {
    const B = this.built.get(v.id);
    const P = v.plug;
    if (P) {
      const k = this.slots.indexOf(null);
      if (k < 0) return;
      this.slots[k] = v; B.slot = k;
      U.uHoleMin.value[k].set(P.x0, P.y0, P.z0);
      U.uHoleMax.value[k].set(P.x1, P.y1, P.z1);
    }
    B.group.visible = true;
    this.standIn(v, false);
    if (B.cols.length) this.col.addChunk('vi:' + v.id, B.cols);
    for (const s of B.inner) if (!s.k) this.shut(s);
    for (const s of v.rt.doors) if (!s.k) this.shut(s);
    this.open.add(v);
    v.rt.used = performance.now();
  }
  // Open rooms on a street are only seen through their front: from behind it, or outside the
  // picture, they need not be drawn. (Rooms with windows to other sides, and those off a hall
  // or on another floor, are left alone.)
  cull(cam, frustum) {
    const p = cam.position;
    for (const v of this.open) {
      const B = this.built.get(v.id); if (!B) continue;
      let on = true;
      if (v !== this.inside && !(this.ride && (v === this.ride.from || v === this.ride.dest))) {
        const b = v.box, R = B.bounds || (B.bounds = new THREE.Box3(new THREE.Vector3(b.x0 - 1.5, b.y0 - 1, b.z0 - 1.5), new THREE.Vector3(b.x1 + 1.5, b.y1 + 1, b.z1 + 1.5)));
        on = frustum.intersectsBox(R);
        if (on && v.plug && !v.indoor && !v.floor) {
          if (B.front === undefined) B.front = !(v.wins || []).some((w) => !w.shut && w.w !== 'f');
          if (B.front && v.F.local(p.x, p.z)[1] < -0.6 && !(p.x > R.min.x && p.x < R.max.x && p.z > R.min.z && p.z < R.max.z)) on = false;
        }
      }
      B.group.visible = on;
    }
  }
  // the hall's copy of a room's door, shown while the room itself is not there
  standIn(v, on) {
    const h = v.hallV && this.built.get(v.hallV.id), G = h && h.stand && h.stand.get(v.id);
    if (G) G.visible = on;
  }
  close(v, p) {
    const B = this.built.get(v.id);
    this.standIn(v, true);
    // a closed venue has every door shut (its inner doors lose their colliders with the room)
    for (const s of [...v.rt.doors, ...B.inner]) {
      if (s.k > 0 || s.target) { s.k = 0; s.target = 0; s.idle = 0; s.callT = -1; this.poseDoor(s); }
      s.force = false;
      if (s.inner || s.d.lift) { this.col.removeChunk(s.id); this.col.removeChunk(s.id + 'o'); s.closedIn = s.openIn = false; }
      else this.shut(s);
    }
    if (B.cols.length) this.col.removeChunk('vi:' + v.id);
    B.group.visible = false;
    if (B.slot >= 0) {
      U.uHoleMin.value[B.slot].set(1e9, 1e9, 1e9);
      U.uHoleMax.value[B.slot].set(-1e9, -1e9, -1e9);
      this.slots[B.slot] = null; B.slot = -1;
    }
    this.open.delete(v);
    void p;
  }

  // ---------------------------------------------------------------- building
  // A build runs in phases (layout and furniture, reach, meshes), one per frame in the
  // background, so no single frame pays for a whole venue; ensure() runs them all at once.
  stepJob() {
    const J = this.job, t0 = performance.now();
    let r;
    try { r = J.it.next(); } catch (e) { r = { done: true, value: null, err: e }; }
    const ms = performance.now() - t0;
    J.ms += ms; J.max = Math.max(J.max, ms);
    if (r.done) { this.job = null; this.finish(J.v, r.value, J, r.err); }
  }
  build(v) {
    if (!this.job || this.job.v !== v) {
      if (this.job) { const J = this.job; this.job = null; J.it.return(); }
      this.job = { v, it: this.makeSteps(v), ms: 0, max: 0 };
    }
    while (this.job && this.job.v === v) this.stepJob();
    return this.built.get(v.id);
  }
  finish(v, B, J, err) {
    if (!B) {
      console.warn('interior build failed', v.kind, v.id, err);
      // a venue that cannot be built stays a closed building
      B = { v, failed: true, group: new THREE.Group(), meshes: [], int: null, glass: null, plates: [], card: {}, togs: {}, cols: [], lights: [], seats: [], items: [], emit: [], folk: [], nav: null, till: null, inner: [], slot: -1 };
      v.broken = true;
    }
    B.group.visible = false;
    this.group.add(B.group);
    this.built.set(v.id, B);
    v.rt.used = performance.now();
    this.stats.buildMs = J.ms; this.stats.maxBuildMs = Math.max(this.stats.maxBuildMs, J.max);
    const lg = this.stats.log || (this.stats.log = []);
    lg.push([v.kind, Math.round(J.ms * 10) / 10, Math.round(J.max * 10) / 10]); if (lg.length > 64) lg.shift();
    this.evict(v);
    return B;
  }
  *makeSteps(v) {
    const it = composeSteps(v);
    let r;
    while (!(r = it.next()).done) yield;
    const { ib, doors } = r.value;
    yield;
    const mm = makeMeshes(ib, doors, this.mats);
    // the door states get their leaves (main doors keep their state across rebuilds)
    const inner = [];
    doors.forEach((dr, k) => {
      let s;
      if (k < v.doors.length) s = v.rt.doors[k];
      else { s = this.doorState(v, dr.d, 'vd:' + v.id + ':i' + k); s.inner = true; inner.push(s); }
      s.leaves = dr.leaves;
      this.poseDoor(s);
    });
    // (stand-ins of rooms that are open already stay hidden)
    for (const [id, G] of mm.stand) { const u = this.dyn.get(id); if (u && this.open.has(u)) G.visible = false; }
    for (const L of ib.lights) L.v = v;
    for (const e of ib.emit) e.vid = v.id;
    for (const it of ib.items) it.v = v;
    for (const st of ib.seats) st.v = v;
    return {
      v, group: mm.group, meshes: mm.meshes, togs: mm.togs, stand: mm.stand, cabs: ib.cabs || null, cols: ib.cols, lights: ib.lights, lamps: ib.lamps || null, seats: ib.seats, items: ib.items, emit: ib.emit,
      folk: ib.folk, nav: ib.nav, till: ib.till, inner, slot: -1, floor: ib.floor || KINDS[v.kind].floor,
      // what is served here, and the dishes standing about (shop/order.js, shop/table.js)
      int: mm.int, glass: mm.glass, plates: ib.plates, card: { fare: (ib.C && ib.C.c && ib.C.c.fare) || (ib.T && ib.T.fare) || null, key: (ib.C && ib.C.key) || (ib.T && ib.T.id) || null, say: ib.menuSay || '' },
    };
  }
  // drop builds beyond the cache size, farthest first (never an open one, nor one of the
  // nearest KEEP, which would only be built again)
  // (keep: the venue just built, which may not be among the near ones yet: ensure() builds
  // venues for a restored save or a hall the player stands in)
  evict(keep = null) {
    if (this.built.size <= CACHE) return;
    const rank = new Map();
    this.near.forEach(([, v], i) => rank.set(v.id, i));
    const far = (id) => rank.get(id) ?? 1e9;
    const rd = this.ride && this.ride.dest;
    const list = [...this.built.entries()].filter(([, B]) => !this.open.has(B.v) && B.v !== this.inside && B.v !== keep && B.v !== rd)
      .sort((a, b) => far(b[0]) - far(a[0]) || a[1].v.rt.used - b[1].v.rt.used);
    while (this.built.size > CACHE && list.length) {
      const [id, B] = list.shift();
      if (far(id) < KEEP) break;
      this.dispose(B.v, B);
    }
  }
  dispose(v, B) {
    this.group.remove(B.group);
    B.group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
    for (const s of v.rt.doors) { s.leaves = null; s.k = 0; s.target = 0; if (!s.d.lift) this.shut(s); }
    this.built.delete(v.id);
  }
  // build and open a venue at once (restoring a saved game inside it)
  ensure(v) {
    // (upstairs: its storey, and the hall its door opens onto)
    if (v.k !== undefined) {
      if (v.corr) this.addDyn(v); else { this.wake(v.b, v.k); if (v.hallV && v.hallV !== v) this.ensure(v.hallV); }
    }
    if (!this.built.has(v.id)) this.build(v);
    if (!this.open.has(v)) {
      if (v.plug && this.slots.indexOf(null) < 0) { const far = [...this.open].find((q) => q !== v && q !== this.inside && q.plug); if (far) this.close(far); }
      this.openV(v);
    }
  }
  venueAt(x, y, z) {
    for (const v of this.venues) {
      const b = v.box;
      if (x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && y >= b.y0 - 0.5 && y <= b.y1) return v;
    }
    return null;
  }

  // ---------------------------------------------------------------- doors
  runDoors(dt, player) {
    this._dt = dt;
    const p = player.pos, vel = player.vel;
    for (const v of this.open) {
      const B = this.built.get(v.id);
      for (const s of v.rt.doors) this.runDoor(s, dt, p, vel, v);
      for (const s of B.inner) this.runDoor(s, dt, p, vel, v);
    }
  }
  // player relative to a door: along (outside the span), across (signed, + toward the street
  // for front doors), height over its sill
  rel(s, p) {
    const d = s.d, [lx, lz] = s.v.F.local(p.x, p.z);
    const along = lx < d.x0 ? d.x0 - lx : lx > d.x1 ? lx - d.x1 : 0;
    return { along, across: lz - d.z, up: p.y - (s.v.F.oy + d.y0), lx, lz };
  }
  runDoor(s, dt, p, vel, v) {
    const d = s.d, spec = s.spec, q = this.rel(s, p);
    const level = q.up > -1.2 && q.up < 2.2;
    const w = d.x1 - d.x0;
    // somebody in the doorway (or in the sweep of a hinged leaf): it must not close
    // (or a passer-by from the street going in or out a moment ago)
    if (s.npcT > 0) s.npcT -= dt;
    const busy = !s.force && (s.npcT > 0 || (level && q.along < PR + 0.05 && Math.abs(q.across) < (d.kind === 'swing' ? w + PR + 0.1 : d.kind === 'elev' ? 2.0 : PR + 0.35)));
    // automatic doors see people coming
    const sees = d.kind === 'auto2' && level && q.along < 0.7 && Math.abs(q.across) < 1.8;
    // walking into a manual door pushes it open
    if (d.kind !== 'elev' && d.kind !== 'auto2' && s.target === 0 && level && q.along < 0.02 && Math.abs(q.across) < PR + 0.16) {
      const [nx, nz] = this.normal(s);
      const into = -(vel.x * nx + vel.z * nz) * Math.sign(q.across || 1);
      s.push = into > 0.4 ? (s.push || 0) + dt : 0;
      if (s.push > 0.12) this.setDoor(s, 1);
    } else s.push = 0;
    if (sees && s.target === 0) this.setDoor(s, 1);
    // a lift answering its call (somebody waiting in front of the doors has pressed the button)
    if (d.kind === 'elev' && s.target === 0 && !s.force && !(s.callT >= 0) && level && q.along < 0.1 && q.across > 0.2 && q.across < 1.25) {
      s.wait = (s.wait || 0) + dt;
      if (s.wait > 0.5) { s.wait = -6; s.callT = 0.9; this.sound('button', s); }
    } else if (s.wait) s.wait = s.wait < 0 ? Math.min(0, s.wait + dt) : 0;
    if (s.callT >= 0) { s.callT -= dt; if (s.callT < 0) { this.sound('ding', s); this.setDoor(s, 1); } }
    if (s.target === 1) {
      s.idle = busy || sees ? 0 : s.idle + dt;
      if (s.idle > spec.hold) this.setDoor(s, 0);
    } else if (s.k > 0 && busy) this.setDoor(s, 1);   // never close on anyone
    // move
    const k0 = s.k;
    s.k = Math.max(0, Math.min(1, s.k + (s.target ? 1 : -1) * spec.speed * dt));
    if (s.k !== k0) this.poseDoor(s);
    // colliders: shut once fully closed (if the doorway is clear), the leaf when fully open
    if (s.target === 0 && s.k === 0 && !s.closedIn) {
      if (this.overlapsDoorway(s, p)) this.setDoor(s, 1); else this.shut(s);
    }
    if (s.target === 1 && s.k === 1 && !s.openIn && d.kind === 'swing') {
      const box = this.openLeafBox(s);
      if (box && !this.overlapsBoxes(box, p)) { this.col.addChunk(s.id + 'o', box); s.openIn = true; }
    }
    if (s.openIn && s.target === 0) { this.col.removeChunk(s.id + 'o'); s.openIn = false; }
  }
  // a passer-by (the street population) going in or coming out: an open venue's door opens for
  // them and stays open while they are in its way
  npcDoor(v, k = 0) {
    if (!this.open.has(v) || !v.rt) return false;
    const s = v.rt.doors[k];
    if (!s || s.d.kind === 'elev') return false;
    s.npcT = 1.6;
    this.setDoor(s, 1);
    return true;
  }
  // the door's outward normal (toward +local z) in world space
  normal(s) { const F = s.v.F; return [F.s, F.c]; }
  overlapsDoorway(s, p) { return this.overlapsBoxes(this.closedBox(s), p); }
  overlapsBoxes(boxes, p) {
    for (const c of boxes) {
      if (p.y + 1.7 < c.y0 || p.y > c.y1) continue;
      const cx = Math.max(c.x0, Math.min(p.x, c.x1)), cz = Math.max(c.z0, Math.min(p.z, c.z1));
      if ((p.x - cx) ** 2 + (p.z - cz) ** 2 < (PR + 0.02) ** 2) return true;
    }
    return false;
  }
  setDoor(s, t) {
    if (s.target === t) return;
    s.target = t; s.idle = 0;
    if (t === 1) this.unshut(s);
    this.sound((s.spec.sound) + (t ? '-open' : '-close'), s);
  }
  poseDoor(s) {
    if (!s.leaves) return;
    const k = s.k, e = k * k * (3 - 2 * k);
    for (const lf of s.leaves) {
      const g = lf.group, b = lf.base;
      _m.makeRotationY(b.yaw).setPosition(b.x, b.y, b.z);
      if (lf.type === 'slide') _r.makeTranslation(lf.dir * lf.travel * e, 0, 0);
      else _r.makeRotationY(lf.dir * e * Math.PI * 0.5);
      g.matrix.multiplyMatrices(_m, _r);
      g.matrixWorldNeedsUpdate = true;
    }
  }
  sound(type, s) {
    const d = s.d, F = s.v.F, x = F.wx((d.x0 + d.x1) / 2, d.z), z = F.wz((d.x0 + d.x1) / 2, d.z);
    this.sounds.push({ type, x, y: F.oy + d.y0 + 1.6, z, kind: s.v.kind, steel: !!d.steel });
    if (this.sounds.length > 16) this.sounds.shift();
  }

  // ---------------------------------------------------------------- lights and toggles
  animate(dt) {
    const t = U.uTime.value;
    for (const v of this.open) {
      const B = this.built.get(v.id);
      for (const L of B.lights) {
        if (!L.anim) continue;
        if (L.anim === 'pulse') {
          // its own colour, breathing with the kick
          if (!L.base) L.base = [L.r, L.g, L.b];
          const k = 0.45 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * 4.4 + (L.phase || 0)), 2);
          L.r = L.base[0] * k; L.g = L.base[1] * k; L.b = L.base[2] * k;
          continue;
        }
        // slowly cycling colours (club spots, arcade glow)
        const h = (t * (L.anim === 'club' ? 0.11 : 0.05) + (L.phase || 0) * 0.17) % 1;
        const c = (this._c || (this._c = new THREE.Color())).setHSL(h, 0.9, 0.55).convertSRGBToLinear();
        L.r = c.r; L.g = c.g; L.b = c.b;
      }
      if (B.togs.club) B.togs.club.visible = Math.sin(t * 2.2) > -0.6;
      if (B.togs.club2) B.togs.club2.visible = Math.sin(t * 4.4) > -0.35;
      if (B.togs.lamps) B.togs.lamps.visible = !v.rt.dark;
    }
    void dt;
  }

  // ---------------------------------------------------------------- interaction
  // what E would do now: the nearest door, seat or item in reach and roughly in front
  pickFocus(player) {
    this.focus = null;
    if (this.seated) { this.focus = { label: 'Stand up', act: 'stand' }; return; }
    const p = player.pos, fx = Math.sin(player.facing), fz = Math.cos(player.facing);
    let best = null, bs = Infinity;
    const offer = (o, x, y, z, r) => {
      const dx = x - p.x, dz = z - p.z, dist = Math.hypot(dx, dz);
      if (dist > r || Math.abs(y - (p.y + 1.0)) > 1.6) return;
      const dot = dist > 1e-3 ? (dx * fx + dz * fz) / dist : 1;
      if (dot < -0.2 && dist > 0.7) return;
      const sc = dist - dot * 0.6;
      if (sc < bs) { bs = sc; best = o; }
    };
    for (const v of this.open) {
      const B = this.built.get(v.id);
      for (const s of [...v.rt.doors, ...B.inner]) {
        if (s.d.kind === 'auto2' || s.d.kind === 'elev') continue;
        const d = s.d, F = v.F, q = this.rel(s, p);
        const side = q.across >= 0 ? 0.25 : -0.25;
        offer({ act: 'door', s, label: s.target ? 'Close the door' : 'Open the door' }, F.wx((d.x0 + d.x1) / 2, d.z + side), F.oy + d.y0 + 1.0, F.wz((d.x0 + d.x1) / 2, d.z + side), 1.5);
      }
      if (v !== this.inside) continue;
      for (const it of B.items) offer({ act: it.act, it, label: it.label }, it.x, it.y, it.z, it.r || 1.1);
      // in a lift the buttons are at hand wherever one looks
      if (this.inCab === v && !this.ride) {
        let near = null, nd = Infinity;
        for (const it of B.items) if (it.act === 'lift') { const d = Math.hypot(it.x - p.x, it.z - p.z); if (d < nd) { nd = d; near = it; } }
        if (near) { this.focus = { act: 'lift', it: near, label: near.label }; return; }
      }
      for (const st of B.seats) if (!st.npc) offer({ act: 'sit', st, label: st.label }, st.cx, st.y + 0.5, st.cz, 1.1);
    }
    // the machines, maps and benches of an underground station
    const T = !best && this.g.metro ? this.g.metro.things() : null;
    if (T) { for (const it of T.items) offer({ act: it.act, it, label: it.label }, it.x, it.y, it.z, it.r || 1.1); for (const st of T.seats) if (!st.npc) offer({ act: 'sit', st, label: st.label }, st.cx, st.y + 0.5, st.cz, 1.1); }
    this.focus = best;
  }
  // E pressed: returns a short text to show (or null)
  use(player) {
    const f = this.focus;
    if (!f) return null;
    const rng = Math.random;
    switch (f.act) {
      case 'stand': this.standUp(player); return null;
      case 'door': {
        const s = f.s;
        if (s.target) {
          const sweep = s.d.kind === 'swing' && this.rel(s, player.pos).along < PR && Math.abs(this.rel(s, player.pos).across) < (s.d.x1 - s.d.x0) + PR;
          if (this.overlapsDoorway(s, player.pos) || sweep) return 'Step out of the doorway first.';
          this.setDoor(s, 0);
        } else this.setDoor(s, 1);
        return null;
      }
      case 'sit': this.sitDown(player, f.st); return null;
      case 'switch': {
        const v = f.it.v;
        v.rt.dark = !v.rt.dark;
        this.sounds.push({ type: 'switch', x: f.it.x, y: f.it.y, z: f.it.z });
        return null;
      }
      case 'toggle': {
        const B = this.built.get(f.it.v.id), m = B && B.togs[f.it.key];
        if (!m) return null;
        m.visible = !m.visible;
        this.sounds.push({ type: 'switch', x: f.it.x, y: f.it.y, z: f.it.z });
        return m.visible ? f.it.on : f.it.off;
      }
      case 'vend': {
        this.sounds.push({ type: 'vend', x: f.it.x, y: f.it.y, z: f.it.z });
        const d = ['a can of cold barley tea', 'a bottle of lemon soda', 'a can of hot corn soup', 'a can of milk coffee, warm', 'a bottle of peach water', 'a can of royal milk tea'][Math.floor(rng() * 6)];
        return `Clunk. ${d[0].toUpperCase() + d.slice(1)} rolls into the tray.`;
      }
      case 'machine': {
        this.sounds.push({ type: 'machine', x: f.it.x, y: f.it.y, z: f.it.z });
        return f.it.kind === 'dryer' ? 'You feed in a 100-yen coin. The drum starts to turn, warm air humming.' : 'Coins in, lid shut. Water rushes in and the drum starts to rock.';
      }
      case 'arcade': {
        this.sounds.push({ type: 'arcade', x: f.it.x, y: f.it.y, z: f.it.z });
        return ['You play a credit. Stage 3, then a boss you have never seen before. Game over.', 'A quick round: new high score, third place. You enter your initials.', 'You lose the first life in seconds and the rest in a minute. Worth it.'][Math.floor(rng() * 3)];
      }
      case 'crane': {
        this.sounds.push({ type: 'crane', x: f.it.x, y: f.it.y, z: f.it.z });
        return rng() < 0.18 ? 'The claw closes on a plush seal... and it drops into the chute. You won!' : ['The claw grips, lifts, and lets go at the very top.', 'So close. The plush rolls right to the edge of the chute and stops.', 'The claw brushes the prize and comes back empty.'][Math.floor(rng() * 3)];
      }
      case 'call': {
        const v = f.it.v, B = this.built.get(v.id);
        if (this.ride) return null;
        // the nearest lift door to the button
        let best = null, bd = Infinity;
        for (const s of [...v.rt.doors, ...B.inner]) { if (s.d.kind !== 'elev') continue; const q = this.rel(s, { x: f.it.x, y: f.it.y, z: f.it.z }); const dd = q.along + Math.abs(q.across); if (dd < bd) { bd = dd; best = s; } }
        if (!best) return null;
        if (best.target) return null;
        this.sounds.push({ type: 'button', x: f.it.x, y: f.it.y, z: f.it.z });
        best.callT = 1.6 + rng() * 2;
        return 'You press the call button. The light comes on.';
      }
      // the clothes on a rail, and the wardrobe at home (ui/rail.js)
      case 'rail': return this.g.rail ? this.g.rail.openRail(f.it.v, f.it.rail) : null;
      // the card of a café, a restaurant, a bar
      case 'menu': return this.g.rail ? this.g.rail.openMenu(f.it.v, null) : null;
      case 'hair': return this.g.checkout.salon.start(f.it.v);
      case 'ink': return this.g.checkout.studio.start(f.it.v);
      case 'wardrobe': return this.g.rail ? this.g.rail.openWardrobe(f.it.v, f.it) : null;
      case 'lift':
        if (this.ride) return null;
        if (this.g.lift) this.g.lift.show(this.liftMenu(f.it.v));
        return null;
      default:
        if (f.it && f.it.buy === 'sub') {
          // the drugs sold here (subs/system.js): into the stash
          const t = this.g.subs ? this.g.subs.buy(f.it.shop, player.anim.items) : null;
          if (t && t.startsWith('You buy')) player.anim.items.say('rustle');
          return t;
        }
        if (f.it && f.it.buy) {
          // (what lies on a konbini's shelves is on its card too: ui/rail.js)
          return this.g.rail ? this.g.rail.openMenu(f.it.v, f.it.buy) : null;
        }
        return f.it && f.it.text ? f.it.text : null;
    }
  }
  sitDown(player, st) {
    if (player.anim.board.active) return;
    this.seated = st;
    player.sitAt(st);
    this.sounds.push({ type: 'sit', x: st.x, y: st.y + 0.5, z: st.z });
  }
  standUp(player) {
    const st = this.seated;
    if (!st) return;
    this.seated = null;
    player.standFrom(st);
  }

  // ---------------------------------------------------------------- queries for other systems
  activeLights() { return this.lights; }
  emitters() { return this.emitList; }
  surface() { const v = this.inside; if (!v || this.indoorK < 0.2) return null; const B = this.built.get(v.id); return B ? B.floor : null; }
  // room walls as occluders for the city's occlusion culling while the camera is inside a room
  occluders(cam) {
    const v = this.inside;
    if (!v || this.indoorK < 0.5) return null;
    const b = v.box;
    if (cam.x < b.x0 || cam.x > b.x1 || cam.z < b.z0 || cam.z > b.z1 || cam.y < b.y0 || cam.y > b.y1) return null;
    if (this._occV === v) return this._occ;
    const r = v.room, F = v.F, out = [];
    const add = (x0, y0, z0, x1, y1, z1) => { const q = F.wbox(x0, y0, z0, x1, y1, z1); out.push(q.x0, q.y0, q.z0, q.x1, q.y1, q.z1); };
    // (not the walls with windows)
    const see = new Set((v.wins || []).filter((q) => !q.shut).map((q) => q.w));
    if (!see.has('b')) add(r.x0 - 0.3, r.y0, r.z0 - 0.35, r.x1 + 0.3, r.y1 + 0.3, r.z0 - 0.05);   // back
    if (!see.has('l')) add(r.x0 - 0.35, r.y0, r.z0 - 0.3, r.x0 - 0.05, r.y1 + 0.3, r.z1);       // left
    if (!see.has('r')) add(r.x1 + 0.05, r.y0, r.z0 - 0.3, r.x1 + 0.35, r.y1 + 0.3, r.z1);       // right
    add(r.x0 - 0.3, r.y1 + 0.05, r.z0 - 0.3, r.x1 + 0.3, r.y1 + 0.35, r.z1); // ceiling
    if (v.indoor) add(r.x0 - 0.1, r.y0 - 0.3, r.z0, r.x1 + 0.1, r.y0 - 0.05, r.z1);   // floor
    this._occV = v; this._occ = new Float32Array(out);
    return this._occ;
  }
  // venues on the map (for the minimap markers)
  mapMarks() { return this.venues; }
}
