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
import * as THREE from 'three';
import { IB, roomShell, storefront, doorReveal, doorLeaves, makeMeshes, reachPass } from './build.js';
import { layout, VARIANT_LABELS } from './layouts.js';
import { KINDS } from './plan.js';
import { DRINKS, FOODS } from '../../player/itemprops.js';
import { U, HOLES, makeInteriorMaterial, makeSignMaterial, makeDecalMaterial } from '../../gfx/materials.js';
import { MeshBuilder } from '../../gfx/builder.js';

const BUILD_R = 85;      // build venues this close (in the background, nearest first)
const OPEN_R = 60;       // open (draw, cut the facade, collide) the nearest venues this close
const OPEN_HYST = 12;
const CACHE = 28;        // built venues kept (the farthest are dropped first)
const KEEP = 20;         // only the nearest this many venues are built (no build-evict churn)
const PR = 0.32;         // player radius (see player.js)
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
    const glass = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: 0.06, metalness: 0, envMapIntensity: 1.4, depthWrite: false, side: THREE.DoubleSide });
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
    if (this.scanT <= 0) { this.scanT = 0.3; this.scan(p.x, p.y, p.z); }
    // build the nearest unbuilt venue, one phase of it per frame
    if (this.job) this.stepJob();
    else for (let k = 0; k < this.near.length && k < KEEP; k++) {
      const [d, v] = this.near[k];
      if (d > BUILD_R) break;
      if (this.built.has(v.id)) continue;
      this.job = { v, it: this.makeSteps(v), ms: 0, max: 0 };
      this.stepJob();
      break;
    }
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
      inV = v; depth = Math.max(0, Math.min(1, (-lz - 0.15) / 1.2));
      break;
    }
    if (inV !== this.inside) {
      const was = this.inside;
      this.inside = inV;
      if (inV) { inV.rt.used = performance.now(); if (!was) this.g.hud && this.g.hud.toast(this.label(inV)); }
    }
    const want = inV ? depth : 0;
    this.indoorK += (want - this.indoorK) * (1 - Math.exp(-6 * (this._dt || 0.016)));
    if (Math.abs(this.indoorK - want) < 0.002) this.indoorK = want;
    // rain stays out of the room
    const W = this.g.weather;
    if (W && W.rainMat && W.rainMat.uniforms.uDryMin) {
      const b = inV ? inV.box : null;
      W.rainMat.uniforms.uDryMin.value.set(b ? b.x0 - 0.2 : 1e9, b ? b.y0 - 1 : 1e9, b ? b.z0 - 0.2 : 1e9);
      W.rainMat.uniforms.uDryMax.value.set(b ? b.x1 + 0.2 : -1e9, b ? b.y1 + 2 : -1e9, b ? b.z1 + 0.02 : -1e9);
    }
  }
  label(v) {
    // themed venues say what they are (the theme's label); the old kinds name their variant
    const th = v.theme, vl = VARIANT_LABELS[v.kind];
    const k = th && th.label ? th.label : vl ? vl[v.variant || 0] || vl[0] : KINDS[v.kind].label;
    if (v.kind === 'apartment' || v.kind === 'home') return k + (v.floor ? ` · ${v.floor + 1}F` : '');
    return v.name ? `${v.name} — ${k}` : k;
  }

  // open the nearest built venues (keeping the one the player is in, and those still in range)
  updateOpen(p) {
    const want = new Set();
    if (this.inside) want.add(this.inside);
    for (const [d, v] of this.near) {
      if (want.size >= HOLES) break;
      if (!this.built.has(v.id)) continue;
      if (d < OPEN_R || (this.open.has(v) && d < OPEN_R + OPEN_HYST)) want.add(v);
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
    const k = this.slots.indexOf(null);
    if (k < 0) return;
    this.slots[k] = v; B.slot = k;
    const P = v.plug;
    U.uHoleMin.value[k].set(P.x0, P.y0, P.z0);
    U.uHoleMax.value[k].set(P.x1, P.y1, P.z1);
    B.group.visible = true;
    if (B.cols.length) this.col.addChunk('vi:' + v.id, B.cols);
    for (const s of B.inner) if (!s.k) this.shut(s);
    this.open.add(v);
    v.rt.used = performance.now();
  }
  close(v, p) {
    const B = this.built.get(v.id);
    // a closed venue has every door shut (its inner doors lose their colliders with the room)
    for (const s of [...v.rt.doors, ...B.inner]) {
      if (s.k > 0 || s.target) { s.k = 0; s.target = 0; s.idle = 0; s.callT = -1; this.poseDoor(s); }
      if (s.inner) { this.col.removeChunk(s.id); this.col.removeChunk(s.id + 'o'); s.closedIn = s.openIn = false; }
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
      B = { failed: true, group: new THREE.Group(), meshes: [], togs: {}, cols: [], lights: [], seats: [], items: [], emit: [], inner: [], slot: -1 };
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
    const ib = new IB(v);
    const { Lk, S, Fs, look } = layout(ib);
    roomShell(ib, S);
    if (v.front) storefront(ib, Fs || {});
    else for (const d of v.doors) doorReveal(ib, d, look.frame || '#6a6e72');
    Lk.fill(ib);
    ib.home();
    yield;
    // things out of reach get a longer reach (across a counter) or are dropped
    reachPass(ib);
    yield;
    const doors = doorLeaves(ib, look);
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
    for (const L of ib.lights) L.v = v;
    for (const e of ib.emit) e.vid = v.id;
    for (const it of ib.items) it.v = v;
    for (const st of ib.seats) st.v = v;
    return {
      group: mm.group, meshes: mm.meshes, togs: mm.togs, cols: ib.cols, lights: ib.lights, seats: ib.seats, items: ib.items, emit: ib.emit,
      inner, slot: -1, floor: ib.floor || KINDS[v.kind].floor,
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
    const list = [...this.built.entries()].filter(([id]) => !this.open.has(this.venues[id]) && this.venues[id] !== this.inside && this.venues[id] !== keep)
      .sort((a, b) => far(b[0]) - far(a[0]) || this.venues[a[0]].rt.used - this.venues[b[0]].rt.used);
    while (this.built.size > CACHE && list.length) {
      const [id, B] = list.shift();
      if (far(id) < KEEP) break;
      this.dispose(this.venues[id], B);
    }
  }
  dispose(v, B) {
    this.group.remove(B.group);
    B.group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
    for (const s of v.rt.doors) { s.leaves = null; s.k = 0; s.target = 0; this.shut(s); }
    this.built.delete(v.id);
  }
  // build and open a venue at once (restoring a saved game inside it)
  ensure(v) {
    if (!this.built.has(v.id)) this.build(v);
    if (!this.open.has(v)) {
      if (this.open.size >= HOLES) { const far = [...this.open].find((q) => q !== v); if (far) this.close(far); }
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
    const busy = s.npcT > 0 || (level && q.along < PR + 0.05 && Math.abs(q.across) < (d.kind === 'swing' ? w + PR + 0.1 : d.kind === 'elev' ? 2.0 : PR + 0.35));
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
    // a lift answering its call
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
        // slowly cycling colours (club spots, arcade glow)
        const h = (t * (L.anim === 'club' ? 0.11 : 0.05) + (L.phase || 0) * 0.17) % 1;
        const c = (this._c || (this._c = new THREE.Color())).setHSL(h, 0.9, 0.55).convertSRGBToLinear();
        L.r = c.r; L.g = c.g; L.b = c.b;
      }
      if (B.togs.club) B.togs.club.visible = Math.sin(t * 2.2) > -0.6;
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
      for (const st of B.seats) offer({ act: 'sit', st, label: st.label }, st.cx, st.y + 0.5, st.cz, 1.1);
    }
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
        // the nearest lift door to the button
        let best = null, bd = Infinity;
        for (const s of B.inner) { const q = this.rel(s, { x: f.it.x, y: f.it.y, z: f.it.z }); const dd = q.along + Math.abs(q.across); if (dd < bd) { bd = dd; best = s; } }
        if (!best) return null;
        if (best.target) return null;
        this.sounds.push({ type: 'button', x: f.it.x, y: f.it.y, z: f.it.z });
        best.callT = 1.6 + rng() * 2;
        return 'You press the call button. The light comes on.';
      }
      case 'lift': {
        this.sounds.push({ type: 'button', x: f.it.x, y: f.it.y, z: f.it.z });
        return f.it.text;
      }
      default:
        if (f.it && f.it.buy === 'sub') {
          // the drugs sold here (subs/system.js): into the stash
          const t = this.g.subs ? this.g.subs.buy(f.it.shop, player.anim.items) : null;
          if (t && t.startsWith('You buy')) player.anim.items.say('rustle');
          return t;
        }
        if (f.it && f.it.buy) {
          // into the bag: a rice ball or a bun from the warmer, a drink from the fridge
          const its = player.anim.items, n = its.bag.food.length + its.bag.drinks.length;
          if (n >= 6) return 'Your bag is full.';
          const pick = (a) => a[Math.floor(rng() * a.length)];
          const name = f.it.buy === 'food' ? pick(FOODS).name : pick(DRINKS).name;
          its.give(f.it.buy, name);
          this.sounds.push({ type: 'button', x: f.it.x, y: f.it.y, z: f.it.z });
          return 'You buy a ' + name + ' (¥' + (f.it.buy === 'food' ? 160 : 140) + '). It goes in your bag (' + (f.it.buy === 'food' ? '0' : '9') + ' to have it).';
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
    add(r.x0 - 0.3, r.y0, r.z0 - 0.35, r.x1 + 0.3, r.y1 + 0.3, r.z0 - 0.05);   // back
    add(r.x0 - 0.35, r.y0, r.z0 - 0.3, r.x0 - 0.05, r.y1 + 0.3, r.z1);       // left
    add(r.x1 + 0.05, r.y0, r.z0 - 0.3, r.x1 + 0.35, r.y1 + 0.3, r.z1);       // right
    add(r.x0 - 0.3, r.y1 + 0.05, r.z0 - 0.3, r.x1 + 0.3, r.y1 + 0.35, r.z1); // ceiling
    this._occV = v; this._occ = new Float32Array(out);
    return this._occ;
  }
  // venues on the map (for the minimap markers)
  mapMarks() { return this.venues; }
}
