// The scene director: sets up a stage (places.js) with its things and its people, and films it.
// Every picture is looked for when it is needed, from where the people really are at that
// moment: several places for the camera are tried, and the one from which the faces can be seen,
// clear of walls, furniture and other people, on the side the scene is played to, is taken.
import { Drape } from './drape.js';
import * as THREE from 'three';
import { PLACES, STAGE_OF } from './places.js';
import { CAST, DRESS } from './cast.js';
import { Actor } from './actor.js';
import { POSES } from './poses.js';
import { Fiddle } from './fiddle.js';
import { HELP } from '../world/npc/moves.js';
import { makeSet, makeHeld, lay, makeBlanket, inkMesh } from './props.js';
import { ROOMS, makeRoom } from './rooms.js';
import './sets2.js';
import { Ride, RIDE_SHOTS } from './ride.js';
import { Pass, Palm, Push, Put, Show, Touch, Lace, Grab, POCKET } from './pass.js';
import { View } from './view.js';
import { Cord } from './handset.js';
import { U } from '../gfx/materials.js';

const { sin, cos, PI, max, min, abs, hypot, atan2, exp } = Math, RAD = PI / 180;
// (the ways to stand in which the feet are free)
const UPRIGHT = new Set(['stand', 'hip', 'arms', 'pockets', 'give', 'reach', 'smoke', 'cup', 'call', 'number']);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), wrapA = (a) => atan2(sin(a), cos(a)), smooth = (t) => t * t * (3 - 2 * t), damp = (k, dt) => 1 - exp(-k * dt);
const V3 = THREE.Vector3, UP = new V3(0, 1, 0), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _r = new THREE.Raycaster(), _col = new THREE.Color();
const v3 = (x, y, z) => new V3(x, y, z);

// where everybody stands: [x, z, yaw] in the frame of the stage. 0, 1, 2 ..: the others in the
// order the scene names them.
const H = PI / 2;
const FORMS = {
  solo: { kai: [0, 0, 0], 0: [0, 0, 0] },
  face: { kai: [-0.52, 0, H - 0.3], 0: [0.52, 0, -H + 0.3] },
  side: { kai: [-0.36, 0, 0.28], 0: [0.36, 0, -0.28] },
  lie: { kai: [0, 0, 1.1] }, lie2: { 0: [0, 0, 1.57], 1: [1.5, 0.3, -1.5], kai: [-1.4, 0.7, 2] },
  trio: { 0: [0.08, -0.12, 0.5], 1: [0.95, 0.12, -0.9], kai: [-0.75, 0.28, 1.2] },
  three: { 0: [0.62, 0.1, -0.9], 1: [0, -0.4, 0], kai: [-0.6, 0.25, 1.0] },
  curb: { kai: [-0.31, 0, 0.12, 0.16], 0: [0.31, 0, -0.12, 0.16] },
  bench: { kai: [-0.36, 0, 0.2, 0.45], 0: [0.36, 0, -0.2, 0.45] },
  benchside: { 0: [0.36, 0, -0.15, 0.45], kai: [-0.36, 0, 0.2, 0.45] },
  rail: { kai: [-0.4, 0, 0], 0: [0.4, 0, 0] },
  ledge: { 0: [0.27, 0, 0], kai: [-0.27, 0, 0] }, ledgelean: { 0: [0.2, 0, 0], kai: [-0.19, 0, 0] },
  tablechairs: { kai: [-1.02, 0, H - 0.1, 0.42], 0: [1.02, 0, -H + 0.1, 0.42] }, tablechairs3: { kai: [-1.02, 0, H, 0.42], 0: [0.9, 0.3, -H, 0.42], 1: [0.9, -0.35, -H, 0.42] },
  table: { 0: [-0.85, 0, H], 1: [0, -0.7, 0], kai: [0.85, 0.1, -H] },
  counter: { 0: [0, -0.62, 0], kai: [0.1, 0.62, PI] },
  car: { 0: [-0.36, 0.02, 0, 0.34], kai: [0.36, 0.02, 0, 0.34] },
  booth: { 0: [0, 0, 0], kai: [0.6, 1.1, 2.9] }, dance: { kai: [0, 0.6, 2.9], 0: [-1.15, -0.2, 0.7], 1: [1.2, -0.25, -0.65], 2: [0.05, -1.35, 0.05] },
  hold: { kai: [0, 0, 0], 0: [0.18, 0.3, H] }, bed: { kai: [-0.2, 0, H, 0.4], 0: [-0.3, 0.8, PI, 0.46], 1: [0.5, 0.85, PI, 0.46] }, bedward: { 0: [-0.2, 0, H, 0.4], 1: [0.6, 0.8, 3.5], kai: [-0.35, 0.82, PI, 0.46] },
  van: { 0: [0, -0.7, 0], kai: [0.1, 0.8, PI], 1: [1.35, 0.7, -2], 2: [-1.2, 0.8, 2] }, row: { kai: [0, 0.5, PI], 0: [0.7, 0.55, PI], 1: [1.4, 0.6, PI], 2: [-0.8, 0.6, PI], 3: [0, -0.8, 0] },
  nest: { kai: [0, 0, 0], 0: [0, 0.3, 0] },
  window: { kai: [-0.25, 0, PI], 0: [0.3, 0, PI] }, fall: { kai: [0, 0, H], 0: [0.45, -0.35, 0.2], 1: [-0.3, 0.6, 2.7] }, standsit: { 0: [0, 0, 0], 1: [0.35, 0.8, 3], kai: [-1, 0.7, 2.3], mio: [1.2, 1, -2.3] },
};
// at somebody's door: they in it, the player before it
const DOORFACE = { 0: [0, -0.3, 0], kai: [0.08, 0.85, PI - 0.05] };
const ring = (n) => { const o = { kai: [0, 0.8, PI] }; for (let i = 0; i < n; i++) { const a = n === 1 ? 0 : -1.25 + 2.5 * i / (n - 1), r = 0.9; o[i] = [r * sin(a), -r * cos(a) * 0.85 + 0.1, 0]; o[i][2] = atan2(-o[i][0], 0.55 - o[i][1]); } return o; };
const LIES = new Set(['lying', 'curled', 'collapsed']);
const FLAT = new Set(['collapsed', 'lying', 'curled', 'held', 'heldgone', 'slump2']);

// the block somebody would walk into: boxes along the axes, in small pieces when it stands askew
const BIG = { coach: [-5.2, 5.2, -4.35, -1.85, 3.2], lorry: [-1.2, 1.2, -3.4, -1.0, 3.05], guest: [-2.7, 2.7, -2.85, -1.06, 3], lockers: 1, vending: 1, photobooth: 1, bench: 1, postbox: 1, washer: 1 };
function bigOf(k) {
  let b = BIG[k.kind]; if (!b) return []; const M = k.g.matrixWorld; if (b === 1) { const I = M.clone().invert(), B = new THREE.Box3(), q = new THREE.Box3(); k.g.traverse((m) => { if (!m.isMesh || (m.material && m.material.transparent)) return; m.geometry.computeBoundingBox(); B.union(q.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).applyMatrix4(I)); }); if (B.isEmpty()) return []; b = [B.min.x, B.max.x, B.min.z, B.max.z, B.max.y]; }
  const [x0, x1, z0, z1, h] = b, e = M.elements, w = x1 - x0, d = z1 - z0, straight = min(abs(e[0]), abs(e[8])) < 0.02, y = e[13], s = straight ? 99 : max(0.3, min(w, d, 0.7)), nx = max(1, Math.ceil(w / s)), nz = max(1, Math.ceil(d / s)), L = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (nx > 2 && nz > 2 && i && j && i < nx - 1 && j < nz - 1) continue; const c = v3(x0 + (i + 0.5) * w / nx, 0, z0 + (j + 0.5) * d / nz).applyMatrix4(M), a = w / nx / 2, o = d / nz / 2, X = straight ? abs(e[0]) * a + abs(e[8]) * o : (a + o) / 2, Z = straight ? abs(e[8]) * a + abs(e[0]) * o : (a + o) / 2; L.push({ t: 0, x0: c.x - X, x1: c.x + X, z0: c.z - Z, z1: c.z + Z, y0: y - 0.1, y1: y + h, m: 0 }); }
  return L;
}

export class Director {
  constructor(game) { this.tune = { POSES, HELP };
    this.g = game; this.actors = new Map(); this.stages = new Map(); this.on = false; this.stage = null; this.S = null; this.tw = []; this.lights = []; this.seat = {}; this.items = new Map(); this.cords = []; this.inkN = undefined;
    this.pos = v3(0, 0, 0); this.q = new THREE.Quaternion(); this.fov = 40; this.t = 0; this.clearT = 0; this.walkers = []; this.dress = {}; this.bares = new Set();
    this.fill = { x: 0, y: 0, z: 0, r: 1, g: 0.86, b: 0.72, i: 0.001, range: 4.2, pri: 0.004 };
  }
  // ---------------------------------------------------------------- people
  get(id) {
    let a = this.actors.get(id); if (a) return a; const g = this.g;
    if (id === 'kai') a = new Actor(g, { id: 'kai', char: g.player.char, gait: [0.4, 0.5, 0.4, 0.5, 0.3, 0.4, 0.4] });
    else {
      const c = CAST[id]; if (!c || !c.outfit) { console.warn('nobody called', id); return null; }
      const o = this.looks(id); a = new Actor(g, o); a.dr = this.dress[id] || ''; g.scene.add(a.root); a.show(false); a.warm(['', 'sad', 'smile', 'cry']);
      a.root.traverse((m) => { if (m.isMesh) m.frustumCulled = false; });
    }
    this.actors.set(id, a); return a;
  }
  // what somebody looks like today: their own things, and what is different (cast.js, DRESS)
  looks(id) { const c = CAST[id], n = this.dress[id], D = n && DRESS[n] && DRESS[n][id], o = { id, ...c }; if (D) { o.outfit = D.all ? D.outfit : { ...c.outfit, ...(D.outfit || {}) }; for (const s of D.off || []) delete o.outfit[s]; if (D.hair) o.hair = D.hair; if (D.face) o.face = { ...c.face, ...D.face }; } if (this.bares.has(id)) { o.outfit = { ...o.outfit }; delete o.outfit.shoes; } return o; }
  // nobody keeps their shoes on in a flat: T: the place (null: out of it again), who: those who are there
  shoes(T, who) {
    const at = !!(T && T.p.home1); if (!at && this.shod) this.shod.clear(); for (const id of who || [...this.actors.keys()]) { const b = at && !(this.shod && this.shod.has(id)); if (this.bares.has(id) === b) continue; const a = this.get(id); if (!a) continue; if (b) this.bares.add(id); else this.bares.delete(id); if (id === 'kai') { const E = this.g.story; E.kaiWears(E.kaiW || 'day'); a.ready = this.g.player.dressing; } else a.ready = a.fig.set(this.looks(id).outfit); }
  }
  // other clothes for certain chapters: { mio: 'coat' }. Whoever is not there is made anew.
  setDress(d) {
    this.dress = { ...(d || {}) };
    for (const [id, a] of [...this.actors]) {
      if (id === 'kai' || (a.dr || '') === (this.dress[id] || '')) continue; const o = this.looks(id), of = (n) => (n && DRESS[n] && DRESS[n][id]) || {}, A = of(a.dr), B = of(this.dress[id]);
      if (!a.gone && !(A.hair || A.face || B.hair || B.face)) { a.ready = a.fig.set(o.outfit); a.dr = this.dress[id] || ''; continue; }
      const was = !a.gone, m = [a.x, a.y, a.z, a.yaw], T = a.T, by = a.baseY; this.hold2(a, null); a.dispose(); this.actors.delete(id); if (was) { const b = this.get(id); b.place(...m); b.baseY = by; b.T = T; b.show(true); }
    }
  }
  ready() { return Promise.all([...this.actors.values()].map((a) => a.ready)); }
  hideAll(keep = []) { for (const [id, a] of this.actors) if (id !== 'kai' && !keep.includes(id)) a.show(false); }
  // ---------------------------------------------------------------- places
  // the plain facts of a place: where it is in the world
  at(id) {
    const p = STAGE_OF(id); if (!p) throw new Error('no place ' + id); if (p.W) return p.W; const I = this.g.interiors, col = this.g.collision; let W;
    if (p.home) { const h = this.g.city.home, v = I.resolve(h.v.id), e = h.entrance.approach; W = { v, x: (v.box.x0 + v.box.x1) / 2, y: v.box.y0, z: (v.box.z0 + v.box.z1) / 2, yaw: 0, gx: e.x, gz: e.z, gy: e.y, auto: 1 }; }
    else if (p.ride) { const q = p.park ? this.at(p.park) : { x: p.drive.from[0], z: p.drive.from[1], y: 0 }; W = { ride: 1, studio: 'ride', x: 0, y: 0, z: 0, yaw: 0, gx: q.x, gz: q.z, gy: q.y, out: 0 }; }
    else if (p.studio) { const v = this.venue(p.by), e = v.approach; W = { studio: p.studio, x: e.x, y: min(e.y - 14, -9) - (p.deep || 0), /* (well below the level of the sea) */ z: e.z, yaw: 0, gx: e.x, gz: e.z, gy: e.y || 0, out: e.yaw + PI }; }
    else if (p.room) { const v = this.venue(p.room), e = v.approach; W = { v, x: p.x, y: v.box.y0, z: p.z, yaw: p.yaw, gx: e.x, gz: e.z, gy: e.y }; }
    else if (p.door) { const v = this.venue(p.door), e = v.approach, o = p.out || 0.15, y = e.yaw + PI, sd = p.side || 0; W = { x: e.x + sin(y) * o + cos(y) * sd, z: e.z + cos(y) * o - sin(y) * sd, y: e.y || 0, yaw: y, dv: v, door: 1 }; const gy = col.groundAt(W.x, W.z, W.y + 0.6); if (isFinite(gy) && abs(gy - W.y) < 0.7) W.y = gy; }
    else { W = { x: p.x, y: p.y, z: p.z, yaw: p.yaw }; if (p.ground) W.y = col.groundAt(p.x, p.z, 200); }
    W.gx = W.gx ?? (p.at ? p.at[0] : W.x); W.gz = W.gz ?? (p.at ? p.at[1] : W.z); W.gy = W.gy ?? W.y; W.id = id; W.p = p; p.W = W; return W;
  }
  venue([x, z]) { let b = null, bd = 1e9; for (const v of this.g.interiors.venues || []) { const a = v.approach; if (!a) continue; const d = hypot(a.x - x, a.z - z); if (d < bd) { bd = d; b = v; } } if (!b || bd > 6) console.warn('no door near', x, z, bd); return b; }
  // the free middle of a room nobody measured: the spot with the most room round it
  autospot(W) {
    const b = W.v.box, col = this.g.collision; let best = null, bs = -1; const fy = col.groundAt(W.x, W.z, W.y + 1.2);
    for (let x = b.x0 + 0.7; x < b.x1 - 0.6; x += 0.35) for (let z = b.z0 + 0.7; z < b.z1 - 0.6; z += 0.35) { const c = min(col.clearance(x, W.y + 1.0, z, 1.6), col.clearance(x, W.y + 0.45, z, 1.6)); if (c > bs) { bs = c; best = [x, z]; } }
    if (best) { W.x = best[0]; W.z = best[1]; } if (isFinite(fy) && abs(fy - W.y) < 0.6) W.y = fy;
    let yb = 0, yd = 0; for (let i = 0; i < 8; i++) { const y = i * PI / 4, d = this.free(W.x, W.y + 1.1, W.z, y, 6); if (d > yd) { yd = d; yb = y; } } W.yaw = yb; W.auto = 0;
  }
  free(x, y, z, yaw, L, r = 0.1) { const d = this.g.collision.cast(x, y, z, sin(yaw), 0, cos(yaw), L, r); return isFinite(d) ? min(d, L) : L; }
  // a point of the stage in the world
  w(W, x, z, y = 0, o = v3(0, 0, 0)) { const c = cos(W.yaw), s = sin(W.yaw); return o.set(W.x + x * c + z * s, W.y + y, W.z - x * s + z * c); }
  loc(W, p) { const c = cos(W.yaw), s = sin(W.yaw), dx = p.x - W.x, dz = p.z - W.z; return [dx * c - dz * s, dx * s + dz * c]; }

  // ---------------------------------------------------------------- the stage
  // the things and people of a scene, in the world before it begins (one walks up to them)
  // opt: how the room is today (rooms.js); another one of the same place is built anew
  open(id, form, who, key = id, opt = null) {
    const h = this.g.tod.hours, sig = STAGE_OF(id).ride ? 'ride' : STAGE_OF(id).studio ? JSON.stringify(opt || {}) + (h > 6 && h < 17.4 ? 'd' : h > 4.4 && h < 19 ? 'e' : 'n') : ''; let T = this.stages.get(key); if (T && sig !== T.sig) { this.close(key); T = null; } if (T) { T.t0 = this.g.storyT || 0; return T; } const W = this.at(id), p = W.p, g = this.g;
    if (W.v) { g.interiors.ensure(W.v); if (W.auto) this.autospot(W); else { let y = 1e9; const y0 = W.v.box.y0; for (const [x, z] of [[0, 0], [0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]]) { const gy = g.collision.groundAt(W.x + x, W.z + z, y0 + 1.0); if (isFinite(gy) && abs(gy - y0) < 0.8) y = min(y, gy); } if (y < 1e8) W.y = y; } }
    T = { key, id, W, p, form, sig, solid: [], t0: g.storyT || 0, who: who.slice(), kits: [], foc: {}, lights: [], meshes: [], spots: [] };
    // nobody has parked where the scene is
    if (!W.v && !W.studio) for (const q of g.traffic.spotsNear(W.x, W.z, 9, [])) { const [x, z] = this.loc(W, q); if (abs(x) < 5 && z > -3 && z < 6.5 && !String(q.key).startsWith('story:')) { if (q.own) g.traffic.garage.aside(q.own, this.room4car(W.x, W.z, W.y)); else g.traffic.removeSpot(q); } }
    const add = (kind, o, x = 0, z = 0, yaw = 0, y = 0) => {
      const k = ROOMS[kind] ? makeRoom(kind, { h, ...(o || {}) }) : makeSet(kind, { ...(o || {}), ...(kind === 'room' ? { h } : {}) }); this.w(W, x, z, y, k.g.position); k.g.rotation.y = W.yaw + yaw; g.scene.add(k.g); k.g.updateMatrixWorld(true); T.kits.push(k); if (!W.studio && !W.v && !W.ride) k.lay = { x, z, y, d: 0, f: Object.keys(k.foc) };
      for (const n in k.foc) if (n !== 'lamps') T.foc[n] = v3(...k.foc[n]).applyMatrix4(k.g.matrixWorld); else T.foc.lamps = k.foc.lamps; T.last = k;
      for (const L of k.lights) { _a.set(L.x, L.y, L.z).applyMatrix4(k.g.matrixWorld); L.q = light(_a.x, _a.y, _a.z, L.c, L.i, L.range); T.lights.push(L.q); } if (k.solid) T.solid = T.solid.concat(k.solid.map((b) => [b[0] + x, b[1] + x, b[2] + z, b[3] + z, b[4]])); if (k.size) { T.size = k.size; T.high = k.high; } if (k.door) T.door = k.door;
      k.g.traverse((m) => { if (m.isMesh && !m.isSkinnedMesh && !(m.material && m.material.transparent)) T.meshes.push(m); }); return k;
    };
    if (W.ride) { T.ride = new Ride(this, T, opt || {}); T.ride.home(); } else if (W.studio) add(W.studio, { ...(p.o || {}), ...(opt || {}) }); for (const s of p.set || []) add(...s);
    // somewhere to sit where the scene sits and the place has nothing
    const has = (k) => (p.set || []).some((s) => s[0] === k); if ((form === 'bench' || form === 'benchside') && !has('bench')) add('bench', {}); if (form === 'curb' && !has('slab')) add('slab', {}, 0, -0.08);
    if (p.view === undefined && !W.studio && !W.v) { const K = p.lamp || ['#ffd0a0', 2.2], a = this.w(W, -1.5, 2.1, 2.9, _a); T.key1 = light(a.x, a.y, a.z, K[0], K[1], 8); T.key1.k = K[1]; const b = this.w(W, 1.9, -1.2, 3.0, _a); T.key2 = light(b.x, b.y, b.z, '#8fb0ff', 1.3, 7); T.key2.k = 1.3; T.lights.push(T.key1, T.key2); }
    for (const c of p.cars || []) { const a = this.w(W, c[2], c[3], 0, _a), s = { key: 'story:' + key + T.spots.length, x: a.x, z: a.z, yaw: W.yaw + c[4], kind: c[0], seed: c[1] }; if (g.traffic.addSpot(s) !== false) T.spots.push(s); }
    // its windows look out of the house it belongs to
    if (W.studio && T.kits.some((k) => k.wins)) { const o = W.out ?? 0, q = p.win; T.view = new View(T, q ? { x: q[0], y: q[1], z: q[2], out: q[3] } : { x: W.gx + sin(o) * 0.45, y: (W.gy || 0) + 1.45 + 2.9 * (p.up ?? 1), z: W.gz + cos(o) * 0.45, out: o }); const leg = (q) => this.g.transit.net.trains.find((t) => t.id === q.line).legs[q.leg || 0].path; if (p.four) T.view.four(g.scene, p.four); if (p.tree) T.view.tree(this.g.flora, p.tree.map(([n, x, , z, yaw, k]) => [n, x, this.g.collision.groundAt(x, z, 60) - 0.05, z, yaw, k]), (opt || {}).tree); if (p.rail) T.view.rail(leg(p.rail), p.rail); if (p.track) T.view.track(leg(p.track), p.track.s, -3.4, -0.95); }
    this.stages.set(key, T); this.people(T, form, who); if (!W.studio && !W.v) { T.big = T.kits.flatMap((k) => bigOf(k)); if (!this.on) this.solid(T, true); } return T;
  }
  // what is big stands in the way, as long as nobody films it
  solid(T, on) { const C = this.g.collision, id = 'story:' + T.key; if (on === !!T.hard || !T.big || !T.big.length) return; T.hard = on; if (on) C.addChunk(id, T.big); else C.removeChunk(id); }
  // marks of a form, those of the place first
  mark(T, form, who, i, id) {
    const pm = (T.p.marks || {})[form] || {}, F = form === 'ring' ? ring(max(1, who.length)) : T.W.door && form === 'face' ? DOORFACE : FORMS[form] || FORMS.solo;
    return pm[id] || pm[i] || F[id] || F[i] || [1.1 + 0.6 * i, 0.4, -1.4];
  }
  people(T, form, who) {
    // whoever was here in the scene before and is not in this one has gone
    for (const id of T.who) { const a = this.actors.get(id); if (a && a.T === T && !who.includes(id)) this.off(a); }
    T.form = form; T.who = who.slice(); T.marks = {};
    who.forEach((id, i) => { const m = T.marks[id] = this.mark(T, form, who, i, id), a = this.get(id); if (!a) return; this.put(a, T, m); a.clear(); a.path = null; a.take('stand', { snap: true }); a.show(true); a.lookAt = null; });
    T.marks.kai = this.mark(T, form, who, -1, 'kai');
  }
  put(a, T, m) {
    const W = T.W, p = this.w(W, m[0], m[1], 0, _a); let y = W.y; if (!W.studio) { const gy = this.g.collision.groundAt(p.x, p.z, W.y + 0.5); if (isFinite(gy) && abs(gy - W.y) < 0.42) y = gy; } if (m[4] !== undefined) y = W.y + m[4];
    a.place(p.x, y, p.z, W.yaw + m[2]); a.baseY = y; a.seatH = m[3]; a.T = T; a.v = 0; a.path = null;
  }
  close(key) {
    const T = this.stages.get(key); if (!T) return; if (T.ride) T.ride.close(); if (T.view) T.view.close(); this.solid(T, false); this.stages.delete(key); for (const k of T.kits) { k.g.removeFromParent(); k.g.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); }
    for (const id of T.who) { const a = this.actors.get(id); if (a && a.T === T) this.off(a); } for (const s of T.spots) this.g.traffic.removeSpot(s); if (this.stage === T) this.stage = null;
  }
  off(a) { a.show(false); a.shift = 0; a.clear(); this.fiddle(a, false); this.hold2(a, null); }
  // what changes in a room: @prop lid 1
  prop(n, v, in_) { const T = this.stage || in_; if (T && T.ride) T.ride.prop(n, v); if (T && T.view) T.view.prop(n, v); if (T) for (const k of T.kits) if (k.prop) k.prop(n, v); }
  closeAll() { for (const k of [...this.stages.keys()]) this.close(k); }

  // ---------------------------------------------------------------- a scene begins and ends
  // back on the street, in front of the house that a room belongs to, looking along it
  street(W) {
    const P = this.g.player, y = W.out || 0, C = this.g.collision; let d = 1.7; for (; d > 0.3; d -= 0.35) { const x = W.gx + sin(y) * d, z = W.gz + cos(y) * d, gy = C.groundAt(x, z, W.gy + 0.8); if (abs(gy - W.gy) < 0.6 && C.penetration({ x, z }, gy, 1.64, 0.34, 0.5) < 0.01) break; }
    P.teleport(W.gx + sin(y) * d, W.gz + cos(y) * d, W.gy); P.facing = y + H; P.yaw = y + H + PI;
  }
  // free ground for a car, a little way off a place
  room4car(px, pz, py) {
    const col = this.g.collision;
    // (clearance also counts the ground: measured at the height of the need)
    const fits = (x, z, y, w, need) => { const s = sin(w), c = cos(w); for (const q of [0, -2, 2, -1, 1]) { const X = x + s * q, Z = z + c * q; if (abs(col.groundAt(X, Z, y + 1) - y) > 0.35 || col.inRiver(X, Z) || col.clearance(X, y + need + 0.12, Z, need + 0.05) < need) return false; } return true; };
    for (const need of [1.35, 1.0]) for (let r = 12; r < 66; r += 3) for (let a = 0; a < 6.28; a += 0.3) {
      const x = px + sin(a) * r, z = pz + cos(a) * r, dy = 1 + max(0, r - 10) * 0.16, y = col.groundAt(x, z, py + 1 + dy); if (!(abs(y - py) < dy) || col.inRiver(x, z)) continue;
      for (let k = 0; k < 8; k++) { const w = k * PI / 8; if (fits(x, z, y, w, need)) return { x, z, yaw: w }; }
    }
    return null;
  }
  // the player's own car, stopped right where the scene is: to the next free space by the kerb
  carAside(W) {
    const T = this.g.traffic, M = T.mine, col = this.g.collision; const own = this.g.story && this.g.story.cars; if (own) for (const [id, s] of [...own]) { if (s.gone || hypot(s.x - W.x, s.z - W.z) > 8.5) continue; const q = this.room4car(W.x, W.z, W.y); if (!q) continue; T.removeSpot(s); const n = { key: s.key, x: q.x, z: q.z, yaw: q.yaw, kind: s.kind, seed: s.seed }; T.addSpot(n); own.set(id, n); T.spotGen++; }
    if (!M || hypot(M.x - W.x, M.z - W.z) > 8.5) return; let q = null, bd = 1e9;
    for (const s of T.spotsNear(W.x, W.z, 80, [])) { const d = hypot(s.x - W.x, s.z - W.z); if (s.meet || s.own || s.sale || String(s.key).startsWith('story:') || d < 10.5 || d > bd) continue; bd = d; q = s; }
    if (q) { T.spotPose(q); q = { x: q.x, z: q.z, yaw: q.yaw, s: q }; T.removeSpot(q.s); }
    else q = this.room4car(W.x, W.z, W.y);
    if (!q) return; M.x = q.x; M.z = q.z; M.yaw = q.yaw; M.u = M.w = M.r = 0; M.lights = false; const A = M.S.wheel, b = col.baseHeight(q.x, q.z) + 1.5, yf = col.groundAt(q.x + sin(q.yaw) * A.zf, q.z + cos(q.yaw) * A.zf, b), yr = col.groundAt(q.x + sin(q.yaw) * A.zr, q.z + cos(q.yaw) * A.zr, b); M.y = yr - (yf - yr) * A.zr / (A.zf - A.zr); M.pitch = M.pitchG = -atan2(yf - yr, A.zf - A.zr); M.roll = M.rollG = 0; M.place(); T.spotGen++;
  }
  begin(T, form, who) {
    const g = this.g, P = g.player; this.stage = T; if (g.rnd && g.rnd.calm) { g.rnd.calm.value = 1.1; g.rnd.bloom.strength = 0.15; } if (T.ride) T.ride.home(); if (form) { const keep = T.form === form && T.who.join() === who.join() && who.every((id) => { const a = this.get(id), m = T.marks[id]; if (!a || !m || a.T !== T) return !a; const q = this.w(T.W, m[0], m[1], 0, _a); return !a.path && hypot(a.x - q.x, a.z - q.z) < 0.9; }); if (!keep) this.people(T, form, who); }
    if (g.interiors.seated) g.interiors.standUp(P); if (g.street.standUp && P.seat && P.seat.street) g.street.standUp(); if (P.seat) P.seat = null; if (g.traffic.drive) g.traffic.leave(); if (g.cycles && g.cycles.on) g.cycles.leave();
    const W = T.W, m = T.marks.kai, p = this.w(W, m[0], m[1], 0, _a); if (!W.studio && !W.v) this.carAside(W);
    // the player's own place in the world: on the mark (a stage under the ground: by its door)
    if (P.sk && P.sk.on && P.anim.board) P.req.board = false;
    if (W.studio) this.street(W); else { P.pos.set(p.x, W.y, p.z); P.vel.set(0, 0, 0); P.vy = 0; } P.facing = W.yaw + m[2];
    const far = hypot(p.x - (this.seen ? this.seen.x : 1e9), p.z - (this.seen ? this.seen.z : 1e9)); if (far > 60) { g.world.loadAround(p.x, p.z); this.seen = { x: p.x, z: p.z }; }
    // (a room one was far away from has been put away again in the meantime)
    this.room(W);
    const K = this.kai(); this.put(K, T, m); K.clear(); K.take('stand', { snap: true }); K.show(true); K.lookAt = null; K.mood = ''; K.eyes = null;
    if (!this.on) { this.keepFov = g.camera.fov; this.vw = P.view = P.view || { yaw: P.yaw, pitch: P.pitch, dist: P.dist }; }
    P.aboard = g.traffic.aboard = T.ride || null;
    this.on = true; for (const q of this.stages.values()) this.solid(q, false); this.S = null; this.side = 0; P.script = { dx: 0, dz: 0, len: 0 }; P.shot = this; document.body.classList.add('cut'); this.snapNext = true; g.rnd.fadeLights(1); this.clearT = 0;
    if (!W.studio && !W.v && !W.ride) this.settle(T); if (form === 'ledgelean') { const o = this.get(who[0]); K.take('ledge', { snap: true }); o.take('ledge', { snap: true }); K.also('hug', o); o.also('lean', K); K.snap(); o.snap(); }
    if (form === 'side' || form === 'rail' || form === 'ledge' || form === 'ledgelean' || form === 'window') for (const a of this.cast()) a.away = true; else for (const a of this.cast()) a.away = false;
  }
  room(W) { const I = this.g.interiors; if (!W.v) return; if (W.v.k !== undefined) W.v = I.resolve(W.v.id) || W.v; if (!I.open.has(W.v)) I.ensure(W.v); }
  end() {
    const g = this.g, P = g.player; if (!this.on) return; if (this.passing) this.passing.finish(); this.on = false; if (g.rnd && g.rnd.calm) { g.rnd.calm.value = 0; g.rnd.bloom.strength = 0.22; } P.aboard = g.traffic.aboard = null; for (const q of this.stages.values()) if (q.ride) { q.ride.leave(this.actors.get('kai')); q.ride.go = 1; q.ride.eng = 1; } for (const q of this.stages.values()) this.solid(q, true); this.S = null; P.script = null; if (P.shot === this) P.shot = null; if (P.view === this.vw) P.view = null; this.vw = null; document.body.classList.remove('cut'); g.camera.up.set(0, 1, 0); g.camera.fov = this.keepFov || g.settings.fov; g.camera.updateProjectionMatrix(); this.tw.length = 0; this.fill.i = 0.001;
    this.pack(false); const K = this.actors.get('kai'); if (K) { K.clear(); this.hold2(K, null); K.fig.mats.head.map = K.fig.mats.head.emissiveMap = K.fig.open; K.mood = ''; K.eyes = null; K.mouth = 0; K.fig.life.calm(); } for (const w of this.walkers) w.show(false); this.walkers.length = 0; g.player.char.root.visible = true;
  }
  back() { return false; }
  // in a scene the pack is off the back: it would stand between the camera and every hug
  pack(off) { const c = this.g.player.char; for (const m of c.fig.near) if (m.userData.pack) m.visible = !off; for (const m of c.fig.meshes) if (m.userData.kind === 'bag') m.visible = !off; if (off) { if (c.board) c.board.visible = false; if (c.umb && !this.g.player.anim.gear.umbBusy) c.umb.visible = false; } }
  kai() { const K = this.get('kai'), F = K.fig; if (F.o.hood && F.hoodUp && !F.noHood) { F.noHood = true; F.o.hood = false; F.set(F.wear); } return K; }
  // (he may not be there himself: then he is neither seen nor filmed)
  get alone() { const K = this.actors.get('kai'); return !!(this.on && K && K.gone); }
  cast() { const K = this.kai(), L = this.on && K.gone ? [] : [K]; if (this.stage) for (const id of this.stage.who) { const a = this.actors.get(id); if (a && !a.gone) L.push(a); } return L.length ? L : [K]; }

  // ---------------------------------------------------------------- directions for the people
  act(s) {
    const T = this.stage; if (!T) return; const id = s.who; let a = this.actors.get(id); const fresh = !a || (id !== 'kai' && (a.gone || a.T !== T)); a = this.get(id); if (!a) return;
    if (!T.who.includes(id) && id !== 'kai') { T.who.push(id); T.marks[id] = this.mark(T, T.form, T.who, T.who.length - 1, id); } let m = T.marks[id];
    if (fresh && !s.exit) { this.put(a, T, m); a.show(true); a.clear(); a.take('stand', { snap: true }); }
    if (s.at) { const [x, z, y, h, o] = String(s.at).split(',').map(Number), M = T.marks[id] = m = [x, z, isFinite(y) ? y : m[2], isFinite(h) ? h : undefined, isFinite(o) ? o : undefined], q = this.w(T.W, x, z, 0, _a); this.slide(a, q.x, q.z, T.W.yaw + M[2], 0.8); if (isFinite(o)) a.baseY = a.y = T.W.y + o; }
    if (s.enter) { const from = this.way(a, 4.2); this.put(a, T, m); const y = a.yaw; a.x += sin(from.yaw) * from.d; a.z += cos(from.yaw) * from.d; const q = this.w(T.W, m[0], m[1], 0, _a); a.yaw = a.yawT = from.yaw + PI; a.go([[q.x, q.z]], 1.35, y); }
    if (s.exit && this.passing && (this.passing.a === a || this.passing.b === a)) this.passing.finish();
    if (s.exit && s.now) { a.clear(); a.show(false); return; }
    if (s.exit) { const to = this.way(a, 8); a.clear(); a.take('stand'); this.hold2(a, null); a.lookAt = null; a.leaving = true; a.go([[a.x + sin(to.yaw) * to.d, a.z + cos(to.yaw) * to.d]], 1.35, undefined, () => { a.show(false); a.leaving = false; }); return; }
    if (s.pose) {
      if (a.touching) a.touching.stop(); a.letgo(); if (s.pose !== 'ledge' && s.pose !== 'hold') this.part(a);
      const P = POSES[s.pose], y = m[3]; a.take(s.pose, { seat: P && P.kt && P.kt.sit ? (y !== undefined && y > 0.2 ? y : 0.45) : undefined }); const P1 = POSES[a.pose]; a.y = a.baseY + (y !== undefined && a.seated && !(P1.kt && P1.kt.sit) ? y : 0); a.fresh = true; if (s.pose === 'tie' && this.bares.has(a.id)) { this.shod = this.shod || new Set(); this.shod.add(a.id); this.shoes(T, [a.id]); }
      // whoever stands stands in front of the seat, not on it
      if (y > 0.2 && !a.path) { const q = this.w(T.W, m[0], m[1], 0, _a), Y = T.W.yaw + m[2], f = a.seated ? 0 : 0.52, X = q.x + sin(Y) * f, Z = q.z + cos(Y) * f; if (hypot(a.x - X, a.z - Z) > 0.1) { if (this.snapNext || !this.on) { a.x = X; a.z = Z; } else this.slide(a, X, Z, Y, 0.7); } }
      if (s.pose === 'hold') { const o = this.get(T.who[0]); if (o) { a.cradle = o; o.also('lean', null); a.also('hug', null); } }
    }
    const O = (k) => (typeof s[k] === 'string' ? this.get(s[k]) : null);
    for (const i of [0, 1]) { const g = s['grab' + i]; if (g === 'none') { if (a.grabs && a.grabs[i]) a.grabs[i].stop(); } else if (g) { const [q, how] = String(g).split(':'), c = q.split(',').map(Number); new Grab(this, a, i, this.w(T.W, c[0], c[2], c[1], v3(0, 0, 0)), how); } }
    if (s.push) new Push(this, a, +s.push); if (s.put) { const q = String(s.put).split(',').map(Number); new Put(this, a, this.w(T.W, q[0], q[2], q[1], v3(0, 0, 0))); } if (s.hug === 'none') this.part(a); else if (s.touch) { const [nm, wh, tt] = String(s.touch).split(':'); this.touch(a, this.get(nm) || this.cast().find((b) => b !== a), wh || 'shoulder', tt === undefined ? 0 : +tt); } for (const k of ['hug', 'lean', 'hands', 'kiss']) if (s[k] && s[k] !== 'none') this.together(k, a, O(k) || this.cast().find((b) => b !== a));
    for (const k of ['read', 'eat', 'shake', 'hurt', 'wrap']) if (s[k] !== undefined) a.also(k, s[k] ? true : null);
    if (s.violin !== undefined) this.fiddle(a, s.violin);
    // (on the train: moves off with it)
    if (s.ride !== undefined) for (const k of T.kits) if (k.riders) { k.riders = k.riders.filter((q) => q !== a); if (s.ride) k.riders.push(a); else a.shift = 0; }
    if (s.carry !== undefined) a.also('carry', s.carry ? true : null); if (s.hands0 !== undefined || (s.pose && a.palms)) { if (a.palms) a.eyesOn = null; a.palms = +s.hands0 ? true : null; } if (s.turn !== undefined) a.yawT = T.W.yaw + s.turn; if (s.mood !== undefined) a.mood = a.hisMood = s.mood === 'off' ? '' : s.mood || ''; if (s.eyes !== undefined) a.eyes = s.eyes || '';
    if (s.wrap !== undefined) { if (!s.wrap || !a.blanket) a.cover(s.wrap ? makeBlanket(+s.wrap === 2 ? '#2b2c33' : undefined) : null); if (+s.wrap === 2 || a.pose === 'doze') a.also('wrap', null); }
    if (s.cry !== undefined) { a.mood = s.cry ? 'cry' : ''; a.also('cry', s.cry ? true : null); a.crying = !!s.cry; }
    if (s.laugh) { a.n.kt.laugh = 1; a.mood = 'smile'; a.laughT = 2.6; }
    if (s.stub) this.stub(a, T);
    if (s.lace) new Lace(this, a, this.get(s.lace));
    if (s.nod) a.nodT = 1.5;
    if (s.look) a.keepLook = this.target(s.look); if (s.item && !s.pass) this.hold2(a, s.item === 'none' ? null : s.item, s.item === 'ladle' ? this.potSide(a, T) : 1); else if (s.pose && s.pose !== 'give' && this.items.get(a) && this.items.get(a).give) this.hold2(a, null);
    if (s.pass) this.pass(a, this.get(s.pass), s.item || (this.items.get(a) || {}).kind, s);
    if (s.pose === 'give' && this.items.get(a)) this.items.get(a).give = true; if (s.read && !s.item) this.hold2(a, 'notebook');
    if (s.eat) this.hold2(a, T.p.id === 'fumi' ? 'cup' : 'soupcan');
  }
  // how people are found when one walks up to them: what the scene says before its first picture
  // somebody who is still on the way with the player takes the place only when the scene begins
  walksAlong(id) { const S = this.g.story; return !!S && S.comp.some((c) => c.id === id); }
  before(T, steps) { const st = this.stage; this.stage = T; for (const s of steps) { if (s.t === 'shot' || s.t === 'say') break; if (s.t === 'act' && !s.pass && s.who !== 'kai' && !s.enter && !s.exit && !this.walksAlong(s.who)) { this.act({ ...s, hug: undefined, lean: undefined }); const a = this.get(s.who); if (a) { a.snap(); a.fresh = false; } } } this.stage = st; }
  target(n) { if (CAST[n]) return this.get(n); const f = this.stage && this.stage.foc[n]; return f && f.isVector3 ? f : null; }
  // a hand on somebody (pass.js): two who stand come within an arm's length for it
  touch(a, b, where, T) { if (!b) return; if (a.ext.hug || a.ext.kiss || b.ext.hug) this.part(a); const low = (q) => q.seated || POSES[q.pose] && FLAT.has(q.pose) || ['kneel', 'kneelover', 'lace', 'knees', 'crouch', 'slump', 'ledge', 'bedside', 'lean', 'leanwall'].includes(q.pose); if (!low(a)) { const d = hypot(a.x - b.x, a.z - b.z), w = where === 'cheek' || where === 'collar' ? 0.46 : 0.54; if (!low(b)) this.pair(a, b, w, 1); else if (d > 0.62) { const k = (d - 0.56) / d; this.slide(a, a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k, atan2(b.x - a.x, b.z - a.z), 0.7); } } new Touch(this, a, b, where, T || (low(b) || low(a) ? 0 : 3.4)); }
  // two of them touch: where they have to be for it
  together(k, a, b) {
    if (!b) return; const beside = a.seated || b.seated || a.pose === 'ledge' || this.stage.form === 'side' && (k === 'lean' || k === 'hands');
    if (k === 'hands') { a.also('hands', b); b.also('hands', a); if (beside && !a.seated) this.pair(a, b, 0.46, 0); return; }
    if (k === 'lean') { a.also('lean', b); if (!a.seated) this.pair(a, b, 0.4, 0); return; }
    if (beside) { a.also(k === 'kiss' ? 'kiss' : 'hug', b); b.also(k === 'kiss' ? 'kiss' : 'lean', a); return; }
    a.also(k, b); b.also(k, a); a.keepLook = b.keepLook = null; if (k === 'kiss') { a.also('hands', b); b.also('hands', a); } this.pair(a, b, k === 'hug' ? 0.27 : 0.36, 1, k === 'hug' ? 0.1 : 0);
  }
  pair(a, b, d, facing, lat = 0) { const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, y = atan2(b.x - a.x, b.z - a.z); for (const [q, s] of [[a, -1], [b, 1]]) this.slide(q, mx + sin(y) * s * d / 2 + cos(y) * s * lat / 2, mz + cos(y) * s * d / 2 - sin(y) * s * lat / 2, facing ? (s < 0 ? y : y + PI) : q.yaw, 0.7); }
  slide(a, x, z, yaw, T) { this.tw = this.tw.filter((w) => w.a !== a); this.tw.push({ a, x0: a.x, z0: a.z, x, z, t: 0, T }); a.yawT = yaw; }
  // a free way off the stage (or onto it)
  way(a, L) { const T = this.stage, W = T.W; let b = null, bs = -1e9; for (let i = 0; i < 12; i++) { const y = W.yaw + PI / 2 + i * PI / 6, d = W.studio ? 1.6 : min(this.free(a.x, a.baseY + 1, a.z, y, L, 0.25), this.free(a.x, a.baseY + 0.4, a.z, y, L, 0.2)) - 0.3; let s = d + 1.1 * abs(sin(y - W.yaw)) - (cos(y - W.yaw) > 0.7 ? 1.2 : 0); for (const o of this.cast()) if (o !== a) { const dx = o.x - a.x, dz = o.z - a.z, t = dx * sin(y) + dz * cos(y); if (t > 0 && t < d && abs(dx * cos(y) - dz * sin(y)) < 0.55) s -= 9; } const c = this.g.camera.position; if (this.S) { const dx = c.x - a.x, dz = c.z - a.z, t = dx * sin(y) + dz * cos(y); if (t > 0 && abs(dx * cos(y) - dz * sin(y)) < 0.6) s -= 2.5; } if (s > bs) { bs = s; b = { yaw: y, d: max(0.8, d) }; } } return b; }
  // something in the right hand
  // the hand on whose side the pot stands
  potSide(a, T) { const p = T.foc.pot; return p && (p.x - a.x) * cos(a.yaw) - (p.z - a.z) * sin(a.yaw) < 0.03 ? 0 : 1; }
  hold2(a, kind, hand = 1) {
    const e = this.items.get(a); if (e) { if (e.kind === kind) return e; e.k.g.removeFromParent(); this.items.delete(a); a.holds = null; a.holdI = undefined; } if (!kind) return null; let k; try { k = makeHeld(kind); } catch (er) { console.warn('nothing to hold called', kind); return null; }
    a.byName[hand ? 'handR' : 'handL'].add(k.g); const r = { kind, k, i: hand }; this.items.set(a, r); a.holds = kind; a.holdI = hand; if (kind === 'receiver') { const T = a.T || this.stage, q = T && T.kits.find((x) => x.cordAt); if (q) this.cords.push(Object.assign(new Cord(q, r), { a })); } a.stir = (this.stage && this.stage.foc.pot) || null; return r;
  }
  // from hand to hand (pass.js); on: the word it is held out with
  // two who hold each other let go, and each steps back to where they stood
  part(a) {
    const T = this.stage, h = a.ext.hug || a.ext.kiss; if (!h) return; for (const b of [a, h === true ? null : h]) if (b) { delete b.ext.hug; delete b.ext.kiss; delete b.ext.hands; const m = T.marks[b.id]; if (m) { const q = this.w(T.W, m[0], m[1], 0, _a); this.slide(b, q.x, q.z, T.W.yaw + m[2], 0.8); } }
  }
  // what stands out of doors stands on the ground that is there (its stones, its kerb), not on the height the place was written down with
  settle(T) {
    for (const k of T.kits) { const L = k.lay; if (!L || L.y > 0.3) continue; const p = this.w(T.W, L.x, L.z, 0, _a), gy = this.g.collision.groundAt(p.x, p.z, T.W.y + 0.45); if (!isFinite(gy) || abs(gy - T.W.y) > 0.4) continue; const d = gy - T.W.y - L.d; if (abs(d) < 0.004) continue; L.d += d; k.g.position.y += d; k.g.updateMatrixWorld(true); for (const n of L.f) if (T.foc[n] && T.foc[n].isVector3) T.foc[n].y += d; for (const l of k.lights) if (l.q) l.q.y += d; }
  }
  pass(a, b, kind, o = {}) { if (!b || !kind) return; if (this.passing) this.passing.finish(); this.part(a); this.part(b); if (kind === 'palm') { new Palm(this, a, b, !!+(o.shut || 0)); return; } const p = new Pass(this, a, b, kind, { keep: o.keep === undefined ? undefined : !!+o.keep, open: o.open }); if (o.on) { p.word = String(o.on); p.wait = 1e9; } else p.wait = +(o.in || 0); }
  // the number on the back of the left hand: it reads from the wrist to the fingers, thumb up
  ink(id, n) { const a = this.get(id); if (a.inkM) { a.inkM.removeFromParent(); a.inkM = null; } if (n === undefined) return; const m = a.inkM = inkMesh(n), b = a.byName.handL; m.matrix.makeBasis(_a.set(0, -1, 0), _b.set(0, 0, 1), _c.set(-1, 0, 0)).setPosition(...INK); m.matrix.decompose(m.position, m.quaternion, m.scale); b.add(m); }
  // the violin under the chin, the bow in the hand
  fiddle(a, on) { if (a.fid2) { a.fid2.stop(); a.fid2 = null; } if (!on) return; this.hold2(a, null); a.fid2 = new Fiddle(a, () => this.t || 0); }
  // people who only pass
  walker(o = {}) {
    const T = this.stage; if (!T) return; const id = o.who || 'salary', a = this.get(id); if (!a) return; const L = o.L || 4.5, z = o.z ?? 0.35; const p = this.w(T.W, -L, z, 0, _a); a.place(p.x, T.W.y, p.z, T.W.yaw + H); a.baseY = T.W.y; a.T = null; a.clear(); a.take('stand', { snap: true }); a.show(true); a.lookAt = null; const q = this.w(T.W, L, z, 0, _b); a.go([[q.x, q.z]], o.v || 1.4, undefined, () => { a.show(false); this.walkers = this.walkers.filter((w) => w !== a); }); a.wShot = this.nShot; this.walkers.push(a);
  }

  // ---------------------------------------------------------------- who looks at whom
  speak(id, on, o = {}) {
    const a = this.actors.get(id); if (!a) return; a.talking = on; a.quiet = !!o.quiet; if (!on) { a.mouth = 0; a.act.hush(); return; } if (o.text) { const m = o.mood !== undefined ? o.mood : a.mood; a.act.say(o.text, o.dur || 2, { quiet: a.quiet, sad: m === 'sad' || m === 'cry' || m === 'numb' }); for (const b of this.cast()) if (b !== a) b.act.hear(o.text, o.dur || 2); const p = this.passing; if (p && p.word && p.wait > 1e8) { const i = p.word === 'end' ? o.text.length : o.text.indexOf(p.word); if (i >= 0) p.wait = p.word === 'end' ? max(0, (o.dur || 2) - p.T.out + 0.1) : max(0, i / o.text.length * (o.dur || 2) - p.T.meet + 0.25); } } if (o.mood !== undefined && !a.crying) a.mood = o.mood;
    const L = this.cast(), last = this.lastSp && this.lastSp !== a && !this.lastSp.gone ? this.lastSp : null, to = last && L.includes(last) ? last : L.find((b) => b !== a && b.id === 'kai') || L.find((b) => b !== a); if (this.on) { a.lookAt = a.keepLook || to || null; for (const b of L) if (b !== a) b.lookAt = b.keepLook || a; } this.lastSp = a; this.quietT = 0;
  }

  // ---------------------------------------------------------------- pictures
  A(id) { return this.actors.get(id) || this.get(id); }
  // what is asked of the camera at one picture: { k, who, d, look }
  shoot(s) { this.nShot = (this.nShot || 0) + 1; if (this.g.perc) this.g.perc.histFresh = true; // (what lingers in the eye does not cross a cut)
    const T = this.stage; if (!T) return; const m = /^([a-z]+)(\d*)$/.exec(s.k), k = m[1], n = m[2] ? +m[2] : 1;
    // nothing of the last picture lingers in the next one; somebody who only walks through is gone after two
    if (this.g.perc) this.g.perc.histFresh = true; for (const w of [...this.walkers]) if (this.nShot - (w.wShot || 0) >= 2) { w.show(false); w.path = null; this.walkers = this.walkers.filter((q) => q !== w); }
    // the cut hides that everybody has already taken up their new place
    const L = this.cast(); for (const w of this.tw) { w.a.x = w.x; w.a.z = w.z; w.a.yaw = w.a.yawT; } this.tw.length = 0; for (const a of L) { if (a.fresh || this.snapNext) { this.toward(a, 0, true); a.yaw = a.path ? a.yaw : a.yawT; a.snap(); a.fresh = false; } }
    // who fills the picture keeps the big gestures for later: no arm before the face
    const on = k === 'close' || k === 'push' ? this.A(s.who[0] || 'kai') : k === 'over' ? this.A(s.who[1] || (L[1] && L[1].id)) : null; for (const a of L) { a.n.close = on ? 1 : 0; if (on && a.n.gs && a.n.gs.on) a.n.gs.t = a.n.gs.T; }
    this.snapNext = false; for (let i = 0; i < 4; i++) for (const a of L) if (!a.gone && !a.path) a.update(0.12, this.t);
    // a car that waits beside the scene would stand before the lens: between two pictures it drives on
    if (!T.W.studio) { const V = this.g.traffic; for (let i = V.cars.length - 1; i >= 0; i--) { const c = V.cars[i]; if (c !== V.mine && c.v < 1.6 && hypot(c.x - T.W.x, c.z - T.W.z) < 11) V.removeCar(i); } }
    if (T.ride) T.ride.dim = 1; const f = (T.ride && (RIDE_SHOTS[k] || RIDE_SHOTS.two)) || SHOTS[k] || SHOTS.wide; let S = null; try { S = f(this, T, s, n, L); } catch (e) { console.error('shot', s.k, e); } if (!S) S = (T.ride ? RIDE_SHOTS.two : SHOTS.wide)(this, T, s, n, L) || this.last(T, L);
    S.t = 0; S.k = s.k; S.d = s.d || 4; S.lamp = s.lamp; if (this.S && this.S.hide) this.S.hide.root.visible = true; if (S.hide) S.hide.root.visible = false; this.S = S; this.aim = null; this.film(0.0001);
    S.spec = s; S.on = on;
  }
  // when nothing is free: from the front, wherever that is
  last(T, L) { const c = this.mid(L); const a = this.w(T.W, 1.2, T.W.studio ? 1.6 : 2.4, 0, v3(0, 0, 0)); a.y = c.y + 0.1; return { pos: () => a, aim: () => c, fov: 48 }; }
  mid(L) { const o = v3(0, 0, 0); for (const a of L) o.add(a.head(_c)); return o.multiplyScalar(1 / max(1, L.length)); }
  // is the way from a face to the camera free
  sees(c, p, skip, T) {
    const dx = p.x - c.x, dy = p.y - c.y, dz = p.z - c.z, d = hypot(dx, dy, dz) || 1; let bad = 0;
    if (!T.W.studio && this.g.collision.cast(c.x, c.y, c.z, dx / d, dy / d, dz / d, max(0.01, d - 0.17), 0.03) < d - 0.2) bad += 3; else if (!T.W.studio && this.g.collision.pole(c.x, c.y, c.z, dx / d, dy / d, dz / d, d - 0.15)) bad += 1.8;
    if (!T.W.studio && !T.ride && this.car(c, dx / d, dy / d, dz / d, d)) bad += 3;
    for (const a of this.cast()) { if (skip.includes(a) || a.gone) continue; for (const [q, r] of [[a.head(_c), 0.16], [a.chest(_d), 0.23]]) { const t = clamp(((q.x - c.x) * dx + (q.y - c.y) * dy + (q.z - c.z) * dz) / (d * d), 0, 1), e = hypot(c.x + dx * t - q.x, c.y + dy * t - q.y, c.z + dz * t - q.z); if (e < r && t < 0.97) bad += 1.6; if (t < 0.02 && hypot(q.x - c.x, q.y - c.y, q.z - c.z) < 0.34) bad += 2; } }
    return bad;
  }
  // a car of the traffic between the camera and them (or the camera in one)
  car(c, dx, dy, dz, d) {
    const X = this.g.traffic; if (!X) return false;
    for (const L of [X.cars, this.kerb || []]) for (const q of L) { const ox = c.x - q.x, oz = c.z - q.z; if (!q.S || q.gone || q.y === undefined || abs(ox) + abs(oz) > d + 14 || (c.y > q.y + 2.6 && c.y + dy * d > q.y + 2.6)) continue; let t0 = 0, t1 = d; const fx = q.fx ?? sin(q.yaw), fz = q.fz ?? cos(q.yaw), A = [ox * fz - oz * fx, dx * fz - dz * fx, -q.S.hw - 0.25, q.S.hw + 0.25], B = [ox * fx + oz * fz, dx * fx + dz * fz, q.S.zMin - 0.25, q.S.zMax + 0.25], C = [c.y - q.y, dy, -0.3, (q.S.h || 1.5) + 0.1]; for (const [o, v, a, b] of [A, B, C]) { if (abs(v) < 1e-5) { if (o < a || o > b) { t0 = 1; t1 = 0; break; } } else { const u = (a - o) / v, w = (b - o) / v; t0 = max(t0, min(u, w)); t1 = min(t1, max(u, w)); } } if (t0 < t1) return true; }
    return false;
  }
  // the stage's own things in the way
  props(c, p, T) { if (!T.meshes.length) return false; _a.subVectors(p, c); const d = _a.length(); _r.set(c, _a.multiplyScalar(1 / d)); _r.near = 0; _r.far = d - 0.14; return _r.intersectObjects(T.meshes, false).length > 0; }
  inside(c, T) { if (!T.meshes.length) return false; for (const y of [0, 1.57, 3.14, 4.71]) { _r.set(c, _a.set(sin(y + 0.1), 0.02, cos(y + 0.1))); _r.near = 0; _r.far = 0.13; if (_r.intersectObjects(T.meshes, false).length) return true; } return false; }
  // 1 for a camera that stands behind a wall of the room
  outside(T, c) { if (!T.W.studio || !T.size) return 0; const q = this.loc(T.W, c); return abs(q[0]) > T.size[0] / 2 - 0.05 || abs(q[1]) > T.size[1] / 2 - 0.05 ? 1 : 0; }
  // the best of many: C = [{ c: camera, s: how much it is wanted }], P: [[point, skip actors]] to be seen
  // a pole or a post across somebody's shoulders
  posts(c, p, col) {
    const x = p.x - c.x, z = p.z - c.z, r = hypot(x, z); if (r < 0.8) return 0; let n = 0; for (const e of [-0.26, 0.26]) { const X = x - z / r * e, Y = p.y - 0.4 - c.y, Z = z + x / r * e, d = hypot(X, Y, Z); if (col.pole(c.x, c.y, c.z, X / d, Y / d, Z / d, d - 0.1)) n++; } return n * 0.9;
  }
  best(T, C, P, o = {}) {
    const col = this.g.collision, need = o.r || 0.2, L = [], tod = this.g.tod, sun = tod.sunDir, glare = !T.W.studio && !T.W.v && tod.elev > -1 && tod.elev < 26;
    // (the cars at the kerb, standing where they stand)
    this.kerb = null; if (!T.W.studio && !T.ride) { const X = this.g.traffic; this.kerb = X.spotsNear(T.W.x, T.W.z, 18, []); for (const q of this.kerb) if (q.S && !q.gone) X.spotPose(q); }
    // (arms, shoulders and what somebody holds do not cover the face)
    const V = o.limbs === false ? [] : P.map(([, skip]) => this.rods(skip || []));
    for (const e of C) {
      const cl = T.W.studio ? 0.3 : col.clearance(e.c.x, e.c.y, e.c.z, 0.4); if (cl < need) continue; let s = e.s + min(cl, 0.35) * 1.2; let hid = 0; for (let i = 0; i < P.length; i++) { const [p, skip] = P[i], b = this.sees(e.c, p, skip || [], T); s -= b; if (V[i] && V[i].length) s -= 1.3 * min(2, veiled(e.c, p, V[i])) + (P.length === 1 ? 0.5 * min(2.4, beside(e.c, p, V[i])) : 0); if (b > 1.5) hid++; else if (!T.W.studio) s -= this.posts(e.c, p, col); } if (o.clear && hid) continue; if (o.axis !== false) s += 0.35 * clamp(this.loc(T.W, e.c)[1] - (o.z0 || 0), -1, 1); if (this.side && o.keep !== false) s += 0.25 * this.side * Math.sign(this.loc(T.W, e.c)[0] - (o.x0 || 0));
      // not straight into a low sun
      if (glare && P.length) { _a.subVectors(P[0][0], e.c).normalize(); const k = _a.dot(sun); if (k > 0.8) s -= 7 * (k - 0.8); } e.S = s; L.push(e);
    }
    L.sort((a, b) => b.S - a.S); for (const all of o.body ? [1, 0] : [0]) for (const e of L.slice(0, all ? 40 : 14)) { // (all: nobody stands behind a rack up to the chin, if there is a place without that)
      if (e.S < (o.min ?? -2)) break; let ok = true; for (const [p] of P) if (this.props(e.c, p, T) || (all && this.props(e.c, _b.copy(p).setY(p.y - 0.42), T))) { ok = false; break; } if (ok && !this.inside(e.c, T)) return e; } return null;
  }
  // the limbs of everybody but these, and the things in all hands
  rods(skip) { const B = []; for (const a of this.cast()) { if (a.gone) continue; if (!skip.includes(a)) B.push(...a.limbs()); const e = this.items.get(a); if (e && e.k && e.k.g && a.holds) { e.k.g.getWorldPosition(_a); B.push([_a.x, _a.y, _a.z, _a.x, _a.y, _a.z, 0.1]); } } return B; }
  // somebody moves into the picture, or the one it shows turns away from it: another picture
  watch(dt) {
    const S = this.S, T = this.stage; if (!S.on || S.t < 0.7 || T.ride || this.passing || this.tw.length || S.on.gone || (S.wt = (S.wt || 0) - dt) > 0) return; S.wt = 0.15; const a = S.on, h = a.head(v3(0, 0, 0)), skip = S.k === 'over' ? [a, this.A(S.spec.who[0] || 'kai')] : [a];
    S.hidT = veiled(this.pos, h, this.rods(skip)) ? (S.hidT || 0) + 0.15 : 0; const f = this.faceDir(a, _a); _b.subVectors(this.pos, h).normalize(); S.offT = S.k !== 'over' && !FLAT.has(a.pose) && f.dot(_b) < -0.22 ? (S.offT || 0) + 0.15 : 0;
    if ((S.hidT > 0.4 || S.offT > 0.9) && (S.cuts || 0) < 2) { const n = (S.cuts || 0) + 1; this.shoot(S.spec); this.S.cuts = n; }
  }
  faceDir(a, o) { a.byName.head.getWorldQuaternion(_q); return o.set(0, 0, 1).applyQuaternion(_q); }
  // who stands and talks turns to the other one with the whole body, a step now and then, not only
  // with the head; now: at once (the scene begins)
  toward(a, dt, now) {
    if (a.gone || a.seated || a.path || a.away || !UPRIGHT.has(a.pose)) return; for (const k in a.ext) if (a.ext[k] && a.ext[k] !== true) return; if (!now && (this.passing || a.touching)) return;
    if (a.yawT !== a.yawS) { a.yawB = a.yawT; a.tb = 0; a.tbT = 0.4; } const o = a.keepLook || a.lookAt || (now ? this.cast().find((q) => q !== a && !q.gone && q.T === a.T) : null); let w = 0; if (o && o.head && o.x !== undefined) { const dx = o.x - a.x, dz = o.z - a.z, rel = wrapA(atan2(dx, dz) - a.yawB); if (hypot(dx, dz) < 3.2 && abs(rel) > 0.4 && abs(rel) < 2.5) w = clamp(rel - Math.sign(rel) * 0.28, -0.75, 0.75); } else if (!now) w = a.tb;
    a.tbT -= dt; if (now ? w !== a.tb : abs(w - a.tb) > 0.26 && a.tbT <= 0) { a.tb = w * (now ? 0.9 : 0.8 + 0.2 * Math.random()); a.tbT = 2.6 + 4 * Math.random(); } a.yawT = a.yawS = wrapA(a.yawB + a.tb);
  }
  // blankets over those who lie: a cloth that takes their shape; round somebody's shoulders it is a piece of its own
  blankets(dt) {
    const W = new Map(), lies = (a) => !a.gone && a.T && !a.leaving && LIES.has(a.pose), D = (this.drapes = this.drapes || new Map());
    for (const a of this.actors.values()) if (a.blanket) { const l = lies(a); a.blanket.visible = !l; if (l) W.set(a, [[a], a.blanket.material, 2, null]); }
    for (const T of this.stages.values()) for (const k of T.kits) if (k.cover) { const L = k.coverOn ? [...this.actors.values()].filter((a) => a.T === T && lies(a) && !a.blanket) : []; k.cover.visible = !!k.coverOn && !L.length; if (L.length) W.set(k, [L, k.coverM, 0.69, k.bed]); }
    for (const [k, d] of D) if (!W.has(k) || d.mesh.material !== W.get(k)[1]) { d.dispose(); D.delete(k); }
    for (const [k, [L, m, uv, bed]] of W) { let d = D.get(k); if (!d) D.set(k, d = new Drape(L[0].root.parent, m, uv, bed)); d.step(L, dt); }
  }
  // ---------------------------------------------------------------- every frame
  update(dt, t) {
    this.t = t; const g = this.g; this.home(); if (this.on) { this.pack(true); this.quietT = (this.quietT || 0) + dt; if (this.quietT > 2.6) { for (const a of this.cast()) if (!a.talking) a.lookAt = a.keepLook || (a.away ? null : a.lookAt); } }
    for (let i = this.tw.length - 1; i >= 0; i--) { const w = this.tw[i]; w.t += dt; const k = smooth(min(1, w.t / w.T)); w.a.x = w.x0 + (w.x - w.x0) * k; w.a.z = w.z0 + (w.z - w.z0) * k; if (k >= 1) this.tw.splice(i, 1); }
    for (const T of this.stages.values()) for (const k of T.kits) { k.tick(t); if (k.live) for (const L of k.live) L.q.i = max(0.001, L.i * (L.k ?? 1) * (L.near ?? 1)); if (k.glowP) k.glowP.q.i = max(0.001, k.glowP.i); }
    // (the player's own figure has been put where the player is: back to its place in the scene)
    const me = this.actors.get('kai'); if (this.on && me && !me.gone && !me.kept) { me.root.position.set(me.x, me.y + me.up, me.z); me.root.rotation.set(0, me.yaw, 0); }
    for (const T of this.stages.values()) if (T.view) T.view.step(dt);
    if (this.on) for (const a of this.cast()) this.toward(a, dt);
    if (this.passing) this.passing.update(dt); for (const a of this.cast()) { if (a.showing) a.showing.step(dt); if (a.touching) a.touching.step(dt); if (a.grabs) for (const g of a.grabs) if (g) g.step(dt); }
    for (const [id, a] of this.actors) { if (a.gone || (id === 'kai' && !this.on)) continue; if (a.T && a.T.ride) a.T.ride.seat(a, a.T.who.indexOf(id)); if (a.laughT > 0 && (a.laughT -= dt) <= 0) { a.n.kt.laugh = 0; if (a.mood === 'smile') a.mood = 'soft'; } a.update(dt, t); if (a.stubT > 0) { a.stubT -= dt; const k = smooth(clamp(min(a.stubT, 3 - a.stubT) * 2, 0, 1)); a.byName.ftR.rotateY(0.3 * k * sin(t * 6.5)); a.byName.ftR.rotateX(-0.1 * k); } if (a.shift) a.root.position.x += a.shift; if (a.stepped && a.onStep) a.onStep(a); }
    this.blankets(dt);
    for (const a of this.actors.values()) if (a.fid2) a.fid2.step(); for (const e of this.items.values()) if (!e.still) lay(e, e.i ?? 1); for (const c of [...this.cords]) if (this.items.get(c.a) !== c.held || c.a.gone) { c.stop(); this.cords.splice(this.cords.indexOf(c), 1); } else c.step();
    // a lamp of the set that hangs close to somebody's head gives less, so that no face is burnt out
    if (this.on && this.stage) { const T = this.stage, N = []; for (const a of this.actors.values()) if (!a.gone && a.T === T) N.push(a.headP || a.head(a.headP = v3(0, 0, 0))); for (const k of T.kits) for (const L of k.lights) if (L.q) { let n = 1; for (const h of N) n = min(n, 3.6 * ((h.x - L.q.x) ** 2 + (h.y - L.q.y) ** 2 + (h.z - L.q.z) ** 2) / max(0.01, L.i)); n = max(0.12, n); L.near = L.near === undefined ? n : L.near + (n - L.near) * min(1, dt * 3); if (!k.live || !k.live.includes(L)) if (!(k.glowP === L)) L.q.i = max(0.001, L.i * L.near); } }
    for (const T of this.stages.values()) { const nk = U.uNight.value; if (T.key1) {
      // (nobody gets burnt who is close to one of the two lamps)
      let k1 = 1, k2 = 1; if (this.on) for (const a of this.actors.values()) if (!a.gone && a.T === T) { const h = a.head(_a), q = (L) => { const d2 = ((h.x - L.x) ** 2 + (h.y - L.y) ** 2 + (h.z - L.z) ** 2) / 4.4; return max(0.18, min(1, d2)); }; k1 = min(k1, q(T.key1)); k2 = min(k2, q(T.key2)); }
      T.kk = T.kk || [k1, k2]; T.kk[0] += (k1 - T.kk[0]) * min(1, dt * 3); T.kk[1] += (k2 - T.kk[1]) * min(1, dt * 3); T.key1.i = max(0.001, T.key1.k * nk * T.kk[0]); T.key2.i = max(0.001, T.key2.k * nk * T.kk[1]); } }
    if (this.on) {
      const c = g.player.char; if (c.umb) c.umb.visible = false; if (c.board && this.stage) c.board.visible = false; g.player.speed = 0;
      // nobody walks through the picture
      if ((this.clearT -= dt) <= 0) { this.clearT = 0.3; this.room(this.stage.W); const W = this.stage.W, R = this.stage.ride ? 0 : this.stage.p.crowd || 4.6; for (const p of [...g.people.people]) if (!p.gone && abs(p.y - W.y) < 2.4 && hypot(p.x - W.x, p.z - W.z) < R) g.people.remove(p); }
      if (this.S) { this.film(dt); this.watch(dt); }
    }
    for (const T of this.stages.values()) if (T.ride) T.ride.sync(dt);
    if (this.on && this.S) { const R = this.stage.ride; if (R) { const P = g.player, c = R.car; P.pos.set(c.x, c.y + 0.02, c.z); P.vel.set(0, 0, 0); P.vy = 0; } this.lens(g.camera); }
  }
  // (a scene in a car is played in the frame of the car: ride.js)
  home() { for (const T of this.stages.values()) if (T.ride) T.ride.home(); if (this.on) { const me = this.actors.get('kai'); if (me && !me.gone) me.again(); } }
  // 1 when what a picture shows by day lies in the shade of a house (or under clouds)
  shade(S) {
    if (S.sh === undefined) { const R = this.stage && this.stage.ride, d = this.g.tod.sunDir, a = R ? R.out(this.aim, v3(0, 0, 0)) : this.aim, c = this.g.collision; _b.subVectors(this.pos, this.aim).normalize(); /* (or has the low sun behind it) */ const back = clamp(-(_b.x * d.x + _b.z * d.z) * 1.6, 0, 1) * clamp((0.6 - d.y) * 3, 0, 1); S.bk = back; S.sh = d.y < 0.05 ? 0.5 + 0.3 * back : c.cast(a.x, a.y + 0.1, a.z, d.x, d.y, d.z, 60, 0) < 60 ? 1 : max(this.g.weather.overcast * 0.6, back * 0.9); } return S.sh;
  }
  // a cigarette is put out under the shoe
  stub(a, T) {
    a.stubT = 3; const K = T.last; if (!K) return; const G = new THREE.Group(), c = (r, l, z, m) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 8), new THREE.MeshStandardMaterial({ color: m, roughness: 0.9 })); o.rotation.x = H; o.position.z = z; G.add(o); };
    c(0.0042, 0.022, 0, '#e9e5dc'); c(0.0043, 0.02, -0.021, '#c78a4c'); c(0.004, 0.006, 0.014, '#4a4643'); a.byName.ftR.getWorldPosition(_a); G.position.set(_a.x + sin(a.yaw) * 0.2 * a.sc + cos(a.yaw) * 0.035, a.baseY + 0.006, _a.z + cos(a.yaw) * 0.2 * a.sc - sin(a.yaw) * 0.035); G.rotation.y = a.yaw + 1.1; K.g.attach(G);
  }
  // the lamps of the open stages, for the renderer (in a car: only its own)
  activeLights() { const L = [], R = this.on && this.stage && this.stage.ride; for (const T of this.stages.values()) { if (R && T !== this.stage) continue; for (const l of T.lights) if (l.i > 0.01) L.push(l); if (T.ride) T.ride.lights(L, U.uNight.value); } if (this.on && this.fill.i > 0.01) { if (R) { R.out(_a.copy(this.fill)); L.push(Object.assign(this.fill2 || (this.fill2 = {}), this.fill, { x: _a.x, y: _a.y, z: _a.z })); } else L.push(this.fill); } return L; }
  // from player.updateCamera: true while the scene has the camera (it is moved in update(), once
  // everybody stands as they will be drawn)
  hold(dt, cam) { if (!this.on) return false; if (this.S) this.lens(cam); return true; }
  lens(cam) { cam.up.copy(this.S.up || UP); cam.position.copy(this.pos); cam.quaternion.copy(this.q); if (abs(cam.fov - this.fov) > 0.01) { cam.fov = this.fov; cam.updateProjectionMatrix(); } const R = this.stage && this.stage.ride; if (R) R.lens(cam); }
  film(dt) {
    const S = this.S; S.t += dt; const t = S.t, p = S.pos(t), a = S.aim(t); if (!this.aim) this.aim = a.clone(); else this.aim.lerp(a, damp(S.follow || 3, dt)); this.pos.copy(p);
    // breath of the hand that holds it
    const h = S.still ? 0 : (S.hand || 1), T = this.t; this.pos.x += 0.0035 * h * sin(T * 0.83 + 1); this.pos.y += 0.004 * h * sin(T * 0.61); this.pos.z += 0.0035 * h * sin(T * 0.72 + 2);
    _b.copy(this.aim); _b.x += 0.004 * h * sin(T * 0.47); _b.y += 0.005 * h * sin(T * 0.93 + 0.7); _m.lookAt(this.pos, _b, S.up || UP); this.q.setFromRotationMatrix(_m); this.fov = S.fovAt ? S.fovAt(t) : S.fov;
    // a little light from where the camera is, so that a face at night can be read
    const nk = U.uNight.value, F = this.fill, W = this.stage && this.stage.W, room = W && (W.v || W.studio), D = max(0.3, this.pos.distanceTo(this.aim)), q = min(D * 0.8, 1.7) / D; /* (by day too: a soft light on the face, more of it in the shade) */ F.day = W && W.ride ? 0 : 0.42; F.i = S.lamp !== undefined ? +S.lamp : S.dark ? 0.2 * nk + 0.001 : (W && W.p && W.p.fill) || (room ? 1.25 : 1.6 + 0.7 * nk + (1 - nk) * 2.8 * this.shade(S) * (1 + 1.1 * S.bk)) + 0.001; F.range = 5; _a.set(1, 0, 0).applyQuaternion(this.q); F.x = this.aim.x + (this.pos.x - this.aim.x) * q + _a.x * 0.6; F.z = this.aim.z + (this.pos.z - this.aim.z) * q + _a.z * 0.6; F.y = this.aim.y + (this.pos.y - this.aim.y) * q + 0.42; if (W && W.ride && !S.out) { const R = this.stage.ride.S, m = min(D * 0.8, 0.62) / D; F.x = this.aim.x + (this.pos.x - this.aim.x) * m; F.z = min(this.aim.z + (this.pos.z - this.aim.z) * m, R.steerAt.z - 0.12); /* (by night: what comes in from the street through one's own side window) */ const sx = Math.sign(this.aim.x || 1), out = nk > 0.4 && abs(this.aim.x) > 0.15 && D < 2.2 ? 1 : 0; if (out) { F.x = this.aim.x + sx * 0.62; F.z = this.aim.z + 0.42; } else F.x += Math.sign(this.pos.x - this.aim.x || 1) * 0.22; F.y = min(this.aim.y + (out ? 0.12 : 0.3), R.gh.yr - 0.13); F.range = 2.4; F.i *= out ? 0.3 : 0.2; F.r = out ? 0.86 : 1; F.g = 0.93; F.b = 0.98; } else { F.r = 1; F.g = 0.9 + 0.05 * (1 - nk); F.b = 0.8 + 0.1 * (1 - nk); }
  }
}
const INK = [-0.0158, -0.045, -0.002];
const light = (x, y, z, c, i, range) => { _col.set(c); return { x, y, z, r: _col.r, g: _col.g, b: _col.b, i, range, pri: 0.02 }; };

// ---------------------------------------------------------------- the kinds of pictures
// from p towards the subject by k over about s seconds
const creep = (p, to, k, s) => { const o = v3(0, 0, 0); return (t) => o.lerpVectors(p, to, k * (1 - exp(-t / s))); };
const lies = (a) => a.pose === 'lying' || a.pose === 'curled';
const SHOTS = {
  // a face
  close(D, T, s, n, L) {
    const a = D.A(s.who[0] || 'kai'), h = a.head(v3(0, 0, 0)), f = D.faceDir(a, v3(0, 0, 0)), flat = FLAT.has(a.pose) || a.pose === 'lying', C = []; let y0 = atan2(f.x, f.z), gy = null, e0 = 2;
    // (the face goes to whoever is talked to, not to where it happens to be in this moment; and the
    // camera stays out of the line of the eyes: nobody looks into it)
    if (!flat && !a.away && a.eyes !== 'shut') { const b = a.keepLook || a.lookAt || L.find((q) => q !== a), q = b && (b.head ? b.head(v3(0, 0, 0)) : b); if (q && hypot(q.x - h.x, q.z - h.z) > 0.25) { gy = atan2(q.x - h.x, q.z - h.z); /* (who looks down at somebody is seen from below, under the hair) */ e0 = clamp(2 + (atan2(q.y - h.y, hypot(q.x - h.x, q.z - h.z)) / RAD) * 0.6, -25, 6); y0 = a.yaw + clamp(wrapA(gy - a.yaw), -1.15, 1.15); } }
    // (whoever plays the violin is seen from the side of the bow, or the neck of it hides the face)
    const R0 = a.fid2 ? 1.2 : 0.98; if (a.fid2) { gy = null; e0 = 9; y0 = a.yaw - 0.5; }
    if (flat) { /* (into the face, not over the crown of the head) */ const u = new THREE.Vector3(0, 1, 0).applyQuaternion(a.byName.head.getWorldQuaternion(_q)); for (let i = 0; i < 16; i++) for (const el of [12, 28, 48, 66]) for (const r of [0.95, 0.75, 1.2]) { const y = i * PI / 8, d = v3(sin(y) * cos(el * RAD), sin(el * RAD), cos(y) * cos(el * RAD)), k = d.dot(f); if (k < 0.1) continue; C.push({ c: h.clone().addScaledVector(d, r), s: 1.4 * min(k, 0.85) - 2.2 * max(0, d.dot(u) - 0.05) - abs(r - 0.95) * 0.5 - abs(el - 28) * 0.006 }); } } else
      for (const az of [22, -22, 34, -34, 10, -10, 50, -50, 68, -68]) for (const r of [0.98, 0.8, 1.2, 0.66]) for (const el of [2, 10, -7, 20, -16, -25]) { const y = y0 + az * RAD; C.push({ c: v3(h.x + sin(y) * r * cos(el * RAD), h.y - 0.02 + sin(el * RAD) * r, h.z + cos(y) * r * cos(el * RAD)), s: -abs(abs(az) - 27) * 0.013 - abs(r - R0) * 0.9 - abs(el - e0) * (a.fid2 ? 0.05 : 0.013) - (gy === null ? 0 : max(0, 20 - abs(wrapA(y - gy)) / RAD) * 0.07) }); }
    // (in somebody's arms: over the other one's shoulder, or from the side)
    const hg = (a.ext.hug && a.ext.hug.head && a.ext.hug) || L.find((q) => q.ext.hug === a); if (hg && !flat) { C.length = 0; const Y = atan2(hg.x - a.x, hg.z - a.z); for (const az of [28, -28, 42, -42, 60, -60, 80, -80, 100, -100, 125, -125]) for (const r of [1, 1.2, 0.85]) for (const el of [14, 26, 4]) { const y = Y + az * RAD, c = el * RAD; C.push({ c: v3(h.x + sin(y) * r * cos(c), h.y + sin(c) * r, h.z + cos(y) * r * cos(c)), s: 1.6 * min(0.75, sin(y) * f.x + cos(y) * f.z) - abs(r - 1) * 0.6 - abs(el - 14) * 0.008 }); } }
    const l = D.loc(T.W, h), e = D.best(T, C, [[h, [a]]], { z0: l[1], x0: l[0] }); if (!e) return null; D.side = Math.sign(D.loc(T.W, e.c)[0] - l[0]) || D.side;
    const o = v3(0, 0, 0), g = v3(0, 0, 0), lead = v3(sin(y0), 0, cos(y0)).multiplyScalar(flat ? 0 : 0.055), pos = e.c, off = pos.clone().sub(h);
    return { pos: (t) => { a.head(g); g.y = h.y + (g.y - h.y) * 0.5; return o.copy(g).addScaledVector(off, 1 - 0.07 * (1 - exp(-t / 5))); }, aim: () => { a.head(g); g.add(lead); g.y -= flat ? 0.02 : 0.055; return g; }, fov: 31, follow: 5 };
  },
  // the same, the camera comes nearer
  push(D, T, s, n, L) { const S = SHOTS.close(D, T, s, n, L); if (!S) return null; const a = D.A(s.who[0] || 'kai'), p0 = S.pos(0).clone(), h = a.head(v3(0, 0, 0)), off = p0.clone().sub(h); let k = 1.75; while (k > 1.05) { const c = h.clone().addScaledVector(off, k); if ((T.W.studio || D.g.collision.clearance(c.x, c.y, c.z, 0.3) > 0.18) && !D.props(c, h, T) && !D.sees(c, h, [a], T)) break; k -= 0.12; } const o = v3(0, 0, 0), g = v3(0, 0, 0), d = max(3.5, (s.d || 5)); return { ...S, pos: (t) => { a.head(g); return o.copy(g).addScaledVector(off, k + (0.72 - k) * smooth(min(1, t / (d * 1.4)))); }, fov: 33 }; },
  two(D, T, s, n, L) {
    let W = s.who.length > 1 ? s.who.map((i) => D.A(i)) : L.slice(0, 2); if (W.length < 2) return SHOTS.wide(D, T, s, n, L); const [a, b] = W, p = a.head(v3(0, 0, 0)), q = b.head(v3(0, 0, 0)), m = p.clone().add(q).multiplyScalar(0.5), sep = hypot(p.x - q.x, p.z - q.z), y = atan2(q.x - p.x, q.z - p.z), dy = abs(p.y - q.y), C = [], fr = max(1.15, (sep + 0.75) * 0.95, dy + 0.75);
    for (const sd of [1, -1]) for (const th of [90, 72, 108, 55, 125, 40, 140]) for (const k of [1, 0.85, 1.18, 0.72, 0.6]) for (const el of [0.02, 0.22, -0.18, 0.5]) { const Y = y + sd * th * RAD, r = fr / (2 * Math.tan(17 * RAD)) * 0.78 * k; C.push({ c: v3(m.x + sin(Y) * r, m.y + el, m.z + cos(Y) * r), k, s: -abs(th - 82) * 0.012 - abs(k - 1) * 1.1 - abs(el) * 0.7 + 0.35 * (cos(Y - a.yaw) + cos(Y - b.yaw)) }); }
    // two who lie next to each other are seen from above, never past their feet
    const low = lies(a) && lies(b); if (low) { C.length = 0; for (let i = 0; i < 16; i++) for (const el of [50, 36, 64]) for (const k of [1, 0.85, 1.2]) { const Y = i * PI / 8, r = 1.75 * k; C.push({ c: v3(m.x + sin(Y) * cos(el * RAD) * r, m.y + sin(el * RAD) * r, m.z + cos(Y) * cos(el * RAD) * r), k, s: -abs(el - 50) * 0.008 - abs(k - 1) - 0.6 * max(0, cos(Y - a.yaw)) + 0.15 * abs(sin(Y - a.yaw)) }); } }
    const l = D.loc(T.W, m), e = D.best(T, C, [[p, [a]], [q, [b]]], { z0: l[1], x0: l[0], keep: false, body: !low && !a.seated && !b.seated }); if (!e) return null; const c = e.c, aim = v3(0, 0, 0), g = v3(0, 0, 0), tan = v3(c.z - m.z, 0, m.x - c.x).normalize().multiplyScalar(0.12), o = v3(0, 0, 0), fov = max(clamp(34 / Math.sqrt(e.k), 32, 48), min(62, 2 * Math.atan((dy * 0.6 + 0.34) * (1 + 0.27 * min(1, dy / 0.5)) / max(0.5, c.distanceTo(m) - 0.12)) / RAD));
    return { pos: (t) => o.copy(c).addScaledVector(tan, smooth(min(1, t / 9)) - 0.5), aim: () => { a.head(aim); b.head(g); aim.add(g).multiplyScalar(0.5); aim.y -= 0.16 + dy * 0.1; return aim; }, fov };
  },
  // over one's shoulder at the other
  over(D, T, s, n, L) {
    const a = D.A(s.who[0] || 'kai'), b = D.A(s.who[1] || (L[1] && L[1].id)); if (!a || !b || a === b) return SHOTS.close(D, T, { who: [s.who[1] || 'kai'] }, n, L); const p = a.head(v3(0, 0, 0)), q = b.head(v3(0, 0, 0)), y = atan2(q.x - p.x, q.z - p.z), dist = hypot(q.x - p.x, q.z - p.z), C = [];
    if (FLAT.has(a.pose) || FLAT.has(b.pose)) return SHOTS.two(D, T, s, n, L);
    for (const sd of [1, -1]) for (const bk of [0.5, 0.62, 0.4, 0.78]) for (const of of [0.3, 0.37, 0.24, 0.45]) for (const h of [0.04, 0.12, 0.22]) C.push({ c: v3(p.x - sin(y) * bk + cos(y) * of * sd, max(p.y, q.y - 0.25) + h, p.z - cos(y) * bk - sin(y) * of * sd), s: -abs(bk - 0.52) * 0.8 - abs(of - 0.31) - abs(h - 0.05) * 1.2, of });
    // (the shoulder may stand in the picture, not in front of the face it looks at)
    const nk = a.chest(v3(0, 0, 0)); nk.lerp(p, 0.55); for (const e of C) e.s -= 3.5 * (inWay(e.c, q, p, 0.27) + inWay(e.c, q, nk, 0.27));
    const l = D.loc(T.W, p), e = D.best(T, C, [[q, [a, b]]], { z0: l[1], x0: l[0], r: 0.15, min: -5 }); if (!e) return SHOTS.close(D, T, { who: [b.id] }, n, L); const g = v3(0, 0, 0), sh = v3(e.c.x - p.x + sin(y) * 0.5, 0, e.c.z - p.z + cos(y) * 0.5).multiplyScalar(-0.28 * min(1, dist)), o = creep(e.c, q, 0.05, 5);
    return { pos: o, aim: () => { b.head(g); g.add(sh); g.y -= 0.09; return g; }, fov: clamp(38 - dist * 3, 29, 38), follow: 5 };
  },
  wide(D, T, s, n, L) { return group(D, T, L, [3.9, 3.2, 4.8, 2.6, 2.0], [1.35, 1.65, 1.0, 2.1], 42, 0, s); },
  far(D, T, s, n, L) { return group(D, T, L, [8.2, 7, 9.5, 5.8, 4.6, 3.6, 2.8], [1.5, 2.2, 3.2, 1.0], 38, 1, s) || SHOTS.wide(D, T, s, n, L); },
  // from behind them, looking where they look
  behind(D, T, s, n, L) {
    const form = T.form, W = T.W, K = L[0], y = ['face', 'solo', 'counter', 'ring', 'van', 'booth', 'row'].includes(form) || s.who.length === 1 || !L.some((a) => cos(a.yaw - W.yaw) > 0.2) ? D.A(s.who[0] || 'kai').yaw : W.yaw, G = ['face', 'counter', 'booth'].includes(form) ? [K] : L.filter((a) => cos(a.yaw - y) > 0.2), m = D.mid(G.length ? G : L), C = [];
    for (const r of [2.5, 2.1, 1.7, 3.0, 1.3, 1.0]) for (const az of [0, 12, -12, 25, -25, 38, -38]) for (const h of [0.12, 0.35, -0.12, 0.6, -0.4]) { const Y = y + PI + az * RAD; C.push({ c: v3(m.x + sin(Y) * r, m.y + h, m.z + cos(Y) * r), s: -abs(r - 2.4) * 0.45 - abs(az) * 0.012 - abs(h - 0.12) * 0.9, h, r }); }
    for (const c of C) c.s -= 1.2 * D.outside(T, c.c);
    const e = D.best(T, C, G.map((a) => [a.head(v3(0, 0, 0)), [a]]), { axis: false, keep: false }) || D.best(T, C, [[m, L]], { axis: false, keep: false }); if (!e) return SHOTS.wide(D, T, s, n, L); if (!T.W.studio && form !== 'window') { const w = D.g.collision.cast(m.x, m.y - 0.1, m.z, sin(y), 0, cos(y), 2, 0.05); if (isFinite(w) && w < 1.8) return SHOTS.wide(D, T, s, n, L); } const ah = form === 'hold' ? 1.5 : 5, a = v3(m.x + sin(y) * ah, m.y - 0.1 - e.h * 1.4 * ah / 5, m.z + cos(y) * ah), to = v3(m.x, e.c.y, m.z);
    return { pos: creep(e.c, to, 0.14, 7), aim: () => a, fov: e.r < 1.5 ? 50 : 40, still: 0 };
  },
  // from above, turning slowly
  top(D, T, s, n, L) {
    const m = D.mid(L), W = T.W; let up = W.studio ? 1.5 : 4.2; if (!W.studio) { const d = D.g.collision.cast(m.x, m.y + 0.1, m.z, 0, 1, 0, 4.6, 0.1); if (isFinite(d)) up = min(up, d - 0.25); } up = max(0.7, up); const lo = L.some((a) => FLAT.has(a.pose)), p = v3(0, 0, 0), a = v3(m.x, m.y - (lo ? 0 : 0.5), m.z), u = v3(0, 0, 1), y0 = W.yaw;
    return { pos: (t) => p.set(m.x + 0.02, m.y + up * (1 - 0.05 * smooth(min(1, t / 8))), m.z + 0.02), aim: () => a, fov: up < 2.4 ? 58 : 42, get up() { const y = y0 + PI + 0.05 * this.t; return u.set(sin(y), 0, cos(y)); }, still: 1 };
  },
  // low on the ground, level with somebody lying there
  ground(D, T, s, n, L) { const a = D.A(s.who[0] || 'kai'), h = a.head(v3(0, 0, 0)), C = [], f = D.faceDir(a, v3(0, 0, 0)); for (let i = 0; i < 16; i++) for (const r of [1.15, 0.85, 1.5]) { const y = i * PI / 8; C.push({ c: v3(h.x + sin(y) * r, a.baseY + 0.13, h.z + cos(y) * r), s: 1.2 * (sin(y) * f.x + cos(y) * f.z) - abs(r - 1.15) }); } const e = D.best(T, C, [[h, [a]]], { r: 0.1, min: -9, axis: false }); if (!e) return null; const g = v3(0, 0, 0); return { pos: creep(e.c, h, 0.1, 6), aim: () => { a.head(g); g.y += 0.07; return g; }, fov: 40 }; },
  // on a pair of hands (or what is in them)
  hands(D, T, s, n, L) {
    const H2 = D.passing, a = H2 ? H2.a : D.A(s.who[0] || (n === 4 || n === 6 ? 'mio' : 'kai')), b = H2 ? H2.b : s.who[1] ? D.A(s.who[1]) : null, p = a.hand(a.holdI ?? 1, v3(0, 0, 0)), q = v3(0, 0, 0); let gap = 0; if (H2) { p.copy(H2.place()); const p0 = p.clone(); /* (a little after it, not down into a lap) */ const apart = hypot(a.x - b.x, a.z - b.z), sn = H2.seen(v3(0, 0, 0)); /* (two who stand apart: not from above, where there is only the ground between them) */ sn.flat = apart > 1 && !a.seated && !b.seated; return near(D, T, p, sn.flat ? clamp(apart * 0.9, 0.95, 1.4) : 0.95, [a, b], 32, () => { H2.look(q); const d = q.distanceTo(p0); return d > 0.16 ? q.lerpVectors(p0, _a.copy(q), 0.16 / d) : q; }, undefined, sn) || SHOTS.two(D, T, { who: [a.id, b.id] }, n, L); } if (n === 6 || n === 4) a.hand(0, p); if (b) { let bd = 9; for (const i of [0, 1]) for (const j of [0, 1]) { a.hand(i, _c); b.hand(j, _d); const d = _c.distanceTo(_d); if (d < bd) { bd = d; p.copy(_c).add(_d).multiplyScalar(0.5); } } gap = min(1.2, bd);
      // the arm is still on its way out when something is being handed over
      if (D.items.get(a) && D.items.get(a).give) { a.head(p); p.y -= 0.42; p.x += sin(a.yaw) * 0.38 + cos(a.yaw) * 0.14; p.z += cos(a.yaw) * 0.38 - sin(a.yaw) * 0.14; } }
    if (!b && shows(D, a)) { const w = (a.showing || new Show(D, a)).place(p); const S = near(D, T, p, 0.6, [a], 34, () => { const e = D.items.get(a); return e ? e.k.g.getWorldPosition(q) : p; }, undefined, w); if (S) return S; }
    // a bag, flowers: from the side of the hand that carries it, and not so close
    const E = !b && D.items.get(a); if (E && WIDE.has(E.kind)) { const o = () => { E.k.g.getWorldPosition(q); q.y -= 0.06; return q; }, S = near(D, T, o().clone(), 1.15, [a], 34, o, a.yaw + ((E.i ?? 1) ? 1 : -1) * 0.95); if (S) return S; }
    // (hands nobody can see make no picture: then the face, or the two of them)
    const S = near(D, T, p, b ? max(0.72, gap * 1.5) : 0.5, b ? [a, b] : [a], b ? 30 : 34, () => { if (b) return p; return a.hand(n === 6 || n === 4 ? 0 : 1, q); }); return S && !S.hidden ? S : b ? SHOTS.two(D, T, { who: [a.id, b.id] }, n, L) : SHOTS.close(D, T, { who: [a.id] }, n, L);
  },
  // the thing it is about
  detail(D, T, s, n, L) {
    const f = T.foc.detail; if (f && !s.who.length) return near(D, T, f, 0.8, [], 32, () => f, L);
    let a = s.who[0] ? D.A(s.who[0]) : null; if (!a) { for (const c of L) if (D.items.get(c)) { a = c; if (D.items.get(c).give) break; } } if (!a) { const K = L[0], h = K.byName.hips.getWorldPosition(v3(0, 0, 0)); h.x += cos(K.yaw) * -0.16; h.z += sin(K.yaw) * 0.16; h.y -= 0.05; return near(D, T, h, 0.62, [K], 34, () => h); }
    if (shows(D, a)) return SHOTS.hands(D, T, { ...s, who: [a.id] }, n, L); const e = D.items.get(a), o = v3(0, 0, 0), at = () => { if (e) { e.k.g.getWorldPosition(o); return o; } return a.hand(1, o); }; const p = at().clone(), big = e && (WIDE.has(e.kind) || e.kind === 'box') ? 0.95 : 0.55; return near(D, T, p, big, [a], 34, at);
  },
  low(D, T, s, n, L) { const G = s.who.length ? [D.A(s.who[0])] : L, m = D.mid(G), C = []; for (const r of [1.5, 1.2, 1.9, 2.4]) for (const az of [15, -15, 35, -35, 55, -55, 0]) { const y = (s.who.length ? G[0].yaw : T.W.yaw) + az * RAD; C.push({ c: v3(m.x + sin(y) * r, T.W.y + 0.4, m.z + cos(y) * r), s: -abs(r - 1.5) * 0.5 - abs(az) * 0.006 }); } const e = D.best(T, C, G.map((a) => [a.head(v3(0, 0, 0)), [a]]), {}); if (!e) return null; const g = v3(0, 0, 0); return { pos: creep(e.c, m, 0.08, 6), aim: () => { if (G.length === 1) G[0].head(g); else g.copy(m); g.y -= 0.1; return g; }, fov: 42 }; },
  // among them, turning from face to face
  ring(D, T, s, n, L) { const O = L.slice(1); if (O.length < 2) return SHOTS.orbit(D, T, s, n, L); const m = D.mid(L), back = v3(m.x + sin(T.W.yaw) * 0.55, 0, m.z + cos(T.W.yaw) * 0.55), key = (y) => wrapA(y - T.W.yaw - PI), F = O.map((a) => { const p = a.head(v3(0, 0, 0)), r = max(0.4, hypot(p.x - back.x, p.z - back.z)); return { y: key(atan2(p.x - back.x, p.z - back.z)), h: p.y, r }; }).sort((a, b) => a.y - b.y), a = v3(0, 0, 0), d = max(5, s.d || 6); back.y = max(m.y - 0.02, max(...F.map((f) => f.h)) - 0.12); return { pos: () => back, aim: (t) => { const k = min(1, t / d) * (F.length - 1), i = min(F.length - 2, Math.floor(k)), q = smooth(k - i), A = F[i], B = F[i + 1], y = T.W.yaw + PI + A.y + (B.y - A.y) * q; return a.set(back.x + sin(y), back.y + (A.h - 0.07 - back.y) / A.r * (1 - q) + (B.h - 0.07 - back.y) / B.r * q, back.z + cos(y)); }, fov: 44, follow: 8 }; },
  // round them
  orbit(D, T, s, n, L) { const m = D.mid(L), p = v3(0, 0, 0), a = m.clone(); a.y -= 0.2; let r = 2.3, y = T.W.yaw - 0.7; const col = D.g.collision; return { pos: (t) => { const Y = y + t * 0.2; let R = 2.6; if (!T.W.studio) { const d = col.cast(m.x, m.y, m.z, sin(Y), 0, cos(Y), 2.9, 0.16); if (isFinite(d)) R = min(R, max(0.9, d - 0.25)); } r += (R - r) * 0.04; return p.set(m.x + sin(Y) * r, m.y + 0.12, m.z + cos(Y) * r); }, aim: () => a, fov: 42 }; },
  // through somebody's eyes
  pov(D, T, s, n, L) { const a = D.A(s.who[0] || 'kai'), h = a.head(v3(0, 0, 0)), b = s.look === 'house' ? (T.foc.window || D.w(T.W, 0, -6, 1.6)) : D.A(s.look || (L[1] && L[1].id) || 'kai'), g = v3(0, 0, 0), t0 = b.head ? b.head(v3(0, 0, 0)) : b; const d = _a.subVectors(t0, h).setY(0).length() || 1; const p = v3(h.x + (t0.x - h.x) / d * 0.12, h.y + 0.03, h.z + (t0.z - h.z) / d * 0.12); if (b.head) { _c.subVectors(p, t0); const l = _c.length(); if (l < 0.62) p.copy(t0).addScaledVector(_c, 0.62 / max(0.05, l)); } return { pos: () => p, aim: () => (b.head ? b.head(g) : b), fov: s.look === 'house' ? 34 : 46, hand: 3, hide: a }; },
  // from high up down to them
  crane(D, T, s, n, L) { const W = SHOTS.wide(D, T, s, n, L); if (!W) return null; const p = W.pos(0).clone(), m = D.mid(L); let up = 4.2; const d = D.g.collision.cast(p.x, p.y, p.z, 0, 1, 0, 4.6, 0.2); if (isFinite(d)) up = min(up, max(0, d - 0.3)); const o = v3(0, 0, 0), a = v3(0, 0, 0), dur = (s.d || 5) + 1.5; return { pos: (t) => { const k = smooth(min(1, t / dur)); return o.set(p.x + (p.x - m.x) * 0.35 * (1 - k), p.y + up * (1 - k), p.z + (p.z - m.z) * 0.35 * (1 - k)); }, aim: () => a.copy(m).setY(m.y - 0.35), fov: 44, follow: 9 }; },
  // both squeezed into one picture, at arm's length
  selfie(D, T, s, n, L) { const W = L.slice(0, 2), m = D.mid(W), y = T.W.yaw, C = []; for (const r of [0.85, 0.7, 1.0, 1.15]) for (const az of [0, 14, -14, 28, -28]) C.push({ c: v3(m.x + sin(y + az * RAD) * r, m.y + 0.14, m.z + cos(y + az * RAD) * r), s: -abs(r - 0.85) - abs(az) * 0.01 }); const e = D.best(T, C, W.map((a) => [a.head(v3(0, 0, 0)), [a]]), { r: 0.12, min: -6 }); if (!e) return null; m.y -= 0.05; for (const a of W) a.keepLook = null; const c = e.c; return { pos: () => { for (const a of W) a.lookAt = c; return c; }, aim: () => m, fov: 52, hand: 2.5 }; },
  screen: (D, T, s, n, L) => (T.foc.from ? { pos: creep(T.foc.from, T.foc.screen, 0.12, 6), aim: () => T.foc.screen, fov: 34, still: 1 } : foc(D, T, T.foc.screen, 0.75, 34, L)), machine: (D, T, s, n, L) => foc(D, T, T.foc.machine, 0.95, 38, L), clock: (D, T, s, n, L) => foc(D, T, T.foc.clock, 0.62, 32, L),
  // a thing of the room by its name: %on tap r=0.7; %still .. does not breathe
  on(D, T, s, n, L) { const f = T.foc[s.who[0]], w = s.az === undefined && T.view && f && T.view.wins.find((q) => q.m.getWorldPosition(_a).distanceTo(f) < 0.4); if (w) s = { ...s, az: w.ry / RAD }; const S = f && near(D, T, f, s.r || 0.8, [], s.fov || 34, () => f, s.az === undefined ? undefined : T.W.yaw + s.az * RAD, undefined, s.el); return S || SHOTS.wide(D, T, { who: [] }, 1, L); },
  still(D, T, s, n, L) { const S = SHOTS.on(D, T, s, n, L); const p = S.pos(0).clone(); return { ...S, pos: () => p, still: 1 }; },
  // from a point of the stage to another: %from x,y,z to=x,y,z
  from(D, T, s, n, L) { const q = (t) => { const [x, y, z] = String(t).split(',').map(Number); return D.w(T.W, x, z, y, v3(0, 0, 0)); }, p = q(s.who[0]), a = q(s.to || '0,1.2,0'), e = s.end ? q(s.end) : null, o = v3(0, 0, 0), d = s.d || 6; return { pos: e ? (t) => o.lerpVectors(p, e, smooth(min(1, t / d))) : creep(p, a, s.creep ?? 0.05, 7), aim: () => a, fov: s.fov || 38, still: s.still }; },
  shoes(D, T, s, n, L) {
    if (T.foc.shoes && !s.who.length) return foc(D, T, T.foc.shoes, 0.9, 36, L); const a = s.who[0] ? D.A(s.who[0]) : L[1] || L[0], F = ['ftL', 'ftR'].map((n) => a.byName[n].getWorldPosition(v3(0, 0, 0))), p = F[0].add(F[1]).multiplyScalar(0.5), lace = D.cast().some((q) => q.touching instanceof Lace), stub = a.stubT > 0; p.x += sin(a.yaw) * 0.08; p.z += cos(a.yaw) * 0.08; p.y = min(p.y, a.baseY + (stub ? 0.05 : lace ? 0.1 : 0.12));
    // (tied for somebody: from beside the two, not over the arm of the one who does it)
    if (lace) { const q = D.cast().find((o) => o.touching instanceof Lace).touching.C[0], P = v3(q.x, a.baseY + 0.1, q.z), X = [-1.25, 1.25].map((w) => near(D, T, P, 0.8, [], 34, () => P, a.yaw + w)).filter(Boolean), e = X.find((o) => !o.hidden) || X[0]; if (e) return e; }
    return near(D, T, p, stub ? 0.62 : lace ? 0.85 : 1.0, [a], 36, () => p, undefined) || SHOTS.low(D, T, { who: [a.id] }, n, L);
  },
  // the harbour lamps, far out
  lamps(D, T, s, n, L) { const m = D.mid(L), y = T.W.yaw, p = v3(m.x + sin(y) * 0.5 - cos(y) * 0.7 * (n - 2), m.y + 0.25, m.z + cos(y) * 0.5 + sin(y) * 0.7 * (n - 2)), a = v3(m.x + sin(y) * 40, T.W.y - 5 + 1.5 * n, m.z + cos(y) * 40); if (n > 1) { const b = SHOTS.behind(D, T, { who: [], d: s.d }, 1, L); if (b) return { ...b, fov: n === 3 ? 34 : 40 }; } const o = v3(0, 0, 0); return { pos: (t) => o.copy(p).addScaledVector(_a.set(sin(y), 0, cos(y)), 0.1 * t), aim: () => a, fov: 30, still: 1 }; },
  // along the faces of a row
  row(D, T, s, n, L) { const R = [...L].sort((a, b) => D.loc(T.W, a)[0] - D.loc(T.W, b)[0]).filter((a) => cos(a.yaw - T.W.yaw) < -0.2); if (R.length < 2) return SHOTS.wide(D, T, s, n, L); const P = R.map((a) => a.head(v3(0, 0, 0))), p = v3(0, 0, 0), a = v3(0, 0, 0), y = T.W.yaw + PI, d = max(5, (s.d || 5) * 1.3), A = P[0], B = P[P.length - 1]; return { pos: (t) => { const k = smooth(min(1, t / d)); return p.lerpVectors(A, B, k).add(_a.set(sin(y) * 0.95, 0.02, cos(y) * 0.95)); }, aim: (t) => { const k = smooth(min(1, t / d)); return a.lerpVectors(A, B, k).setY(A.y + (B.y - A.y) * k - 0.06); }, fov: 36, follow: 12 }; },
  // down the corridor, after them
  // through the window of the house, from the garden
  window(D, T) { const F = T.foc.window; if (!F) return null; const o = v3(0, 0, 0), a = D.w(T.W, 0.3, 4.3, 1.5), b = D.w(T.W, 0.02, 3.2, 1.46); return { pos: (t) => o.lerpVectors(a, b, smooth(min(1, t / 9))), aim: () => F, fov: 35, hand: 1.4 }; },
  jacket(D, T) { const F = T.foc.jacket; if (!F) return null; const o = v3(0, 0, 0), a = D.w(T.W, 0.42, 2.15, 1.34), b = D.w(T.W, 0.34, 1.86, 1.28); return { pos: (t) => o.lerpVectors(a, b, smooth(min(1, t / 8))), aim: () => F, fov: 40, hand: 1.2 }; },
  corridor(D, T, s, n, L) { const K = L[0], h = K.head(v3(0, 0, 0)), y = K.yaw, o = v3(0, 0, 0), a = v3(h.x + sin(y) * 6, h.y - 0.1, h.z + cos(y) * 6); return { pos: (t) => o.set(h.x - sin(y) * (1.35 - 0.1 * t), h.y + 0.05, h.z - cos(y) * (1.35 - 0.1 * t)), aim: () => a, fovAt: (t) => 46 + 3.2 * t, fov: 46, hand: 2 }; },
  crowd(D, T, s, n, L) { return group(D, T, L, [4.6, 3.8, 3, 2.3], [1.9, 2.3, 1.5], 50, 0, s); },
};
// everybody and where they are
function group(D, T, L, R, Hs, fov, far, s) {
  if (s.who && s.who.length) L = s.who.map((i) => D.A(i)); const m = D.mid(L), W = T.W, C = [], solo = L.length < 2, y0 = solo && !far ? L[0].yaw : W.yaw, sp = max(...L.map((a) => hypot(a.x - m.x, a.z - m.z)));
  for (const r of R) for (const az of [18, -18, 35, -35, 0, 55, -55, 78, -78, 105, -105, 135, -135, 180]) for (const h of Hs) { const Y = y0 + az * RAD, q = r + sp * 0.6; C.push({ c: v3(m.x + sin(Y) * q, W.y + h, m.z + cos(Y) * q), r: q, s: -abs(r - R[0]) * (far ? 0.3 : 0.5) - abs(abs(az) - 24) * (far ? 0.006 : 0.011) - abs(h - Hs[0]) * 0.35 }); }
  // a small room: from its corners and from the middle of its walls
  const see = (T.kits.find((k) => k.see) || {}).see; if (W.studio && see) { C.length = 0; const n0 = T.seeN = (T.seeN || 0) + 1; see.forEach(([x, h, z], i) => { const c = D.w(W, x, z, h, v3(0, 0, 0)); C.push({ c, r: hypot(c.x - m.x, c.z - m.z), s: -0.4 * ((i + n0) % see.length) }); }); } else if (W.studio && T.size) { C.length = 0; const [w, d] = T.size, x = w / 2 - 0.16, z = d / 2 - 0.16; for (const h of [1.5, 1.15, 1.85]) for (const [u, v] of [[1, 1], [-1, 1], [1, -1], [-1, -1], [0, 1], [1, 0], [-1, 0], [0.5, 1], [-0.5, 1], [0.5, 0.5], [-0.5, 0.5]]) { const c = D.w(W, clamp(u * x, m.x - W.x - 3.4, m.x - W.x + 3.4), clamp(v * z, m.z - W.z - 3.4, m.z - W.z + 3.4), h, v3(0, 0, 0)), q = hypot(c.x - m.x, c.z - m.z), fr = L.reduce((t, a) => t + max(-0.4, ((c.x - a.x) * sin(a.yaw) + (c.z - a.z) * cos(a.yaw)) / max(0.3, hypot(c.x - a.x, c.z - a.z))), 0) / L.length; C.push({ c, r: q, s: q < 0.95 ? -3 : -abs(q - (far ? 3.2 : 2.5)) * 0.4 + fr * 0.6 - abs(h - 1.5) * 0.3 }); } } else if (W.studio === 'room') { C.length = 0; for (const h of [1.5, 1.1, 1.9]) for (const [x, z] of [[1.85, 1.55], [-1.85, 1.55], [1.85, -1.45], [-1.85, -0.6], [0, 1.6], [1.9, 0], [-1.9, 0.4], [0.9, 1.6], [-0.9, 1.6]]) { const c = D.w(W, x, z, h, v3(0, 0, 0)), q = hypot(c.x - m.x, c.z - m.z), fr = L.reduce((t, a) => t + max(-0.4, ((c.x - a.x) * sin(a.yaw) + (c.z - a.z) * cos(a.yaw)) / max(0.3, hypot(c.x - a.x, c.z - a.z))), 0) / L.length; C.push({ c, r: q, s: q < 1.1 ? -3 : -abs(q - (far ? 3.2 : 2.6)) * 0.4 + fr * 0.6 - abs(h - 1.5) * 0.3 }); } }
  // (everybody is to be seen; only when there is no such place, whoever can be)
  const HP = [...L.map((a) => [a.head(v3(0, 0, 0)), [a]]), ...(L.length < 3 ? L.map((a) => [a.chest(v3(0, 0, 0)), [a]]) : [])], OP = { axis: false, keep: false, min: far ? -3 : -3.5 }; const e = D.best(T, C, HP, { ...OP, clear: 1 }) || (far ? null : D.best(T, C, HP, OP)); if (!e) return null;
  const lo = m.y - W.y < 1, a = v3(m.x, m.y - (far ? 0.25 : lo ? 0.12 : 0.36), m.z), f = clamp(2 * atan2((sp + (far ? 2.0 : 1.0)) * 0.72, e.r) / RAD, far ? 28 : 34, 58); return { pos: creep(e.c, m, 0.07, 8), aim: () => a, fov: far ? f : max(f, fov * 0.85) };
}
// how much of a picture of p, taken from c, is filled by others who stand close to the lens
function beside(c, p, B) {
  const ax = p.x - c.x, ay = p.y - c.y, az = p.z - c.z, l = hypot(ax, ay, az) || 1; let n = 0;
  for (const r of B) { if (r[6] < 0.06) continue; for (const k of [0.15, 0.5, 0.85]) { const x = r[0] + (r[3] - r[0]) * k - c.x, y = r[1] + (r[4] - r[1]) * k - c.y, z = r[2] + (r[5] - r[2]) * k - c.z, d = hypot(x, y, z) || 1e-3; if (d > l * 0.95) continue; const q = (x * ax + y * ay + z * az) / (d * l), a = Math.acos(clamp(q, -1, 1)) - Math.asin(min(1, r[6] / d)); if (a < 0.42) n += (r[6] / d) * (a < 0.25 ? 1 : (0.42 - a) / 0.17); } }
  return n;
}
// how many limbs lie between the camera and a point
const veiled = (c, p, B) => {
  const dx = p.x - c.x, dy = p.y - c.y, dz = p.z - c.z, d = hypot(dx, dy, dz) || 1, m = Math.ceil(d / 0.05); let n = 0;
  for (const [x, y, z, X, Y, Z, r] of B) {
    const ex = X - x, ey = Y - y, ez = Z - z, l = ex * ex + ey * ey + ez * ez + 1e-6;
    for (let i = 0; i <= m; i++) { const t = i / m, qx = c.x + dx * t, qy = c.y + dy * t, qz = c.z + dz * t; if (d * (1 - t) < 0.1) break; const u = clamp(((qx - x) * ex + (qy - y) * ey + (qz - z) * ez) / l, 0, 1), k = hypot(x + ex * u - qx, y + ey * u - qy, z + ez * u - qz); if (k < r + 0.12 * (1 - t) * (1 - t)) { n++; break; } }
  }
  return n;
};
// something small from near by: from the side its people do not stand on
// front: the side it is to be seen from (a picture on a wall)
// is what this one has in the hand something to be held up (and are the hands free for it)?
const WIDE = new Set(['bouquet', 'rosemary', 'tinyjacket', 'roses', 'paperbag']);
const BUSY = new Set(['desk', 'table', 'work', 'till', 'smoke', 'call', 'cup', 'eat', 'lying', 'curled', 'bedside', 'hold', 'ledge', 'paint', 'tie', 'tiesit']), shows = (D, a) => { const e = D.items.get(a); return !!e && (POCKET.has(e.kind) || (e.kind === 'notebook' && a.id !== 'kai') || e.kind === 'mandarin') && !BUSY.has(a.pose) && !e.give && !D.passing && !(a.ext.hug || a.ext.lean || a.ext.kiss); };
// how much a ball of radius r at o covers of what one sees from c looking at p (0 .. 1)
function inWay(c, p, o, r) { const dx = p.x - c.x, dy = p.y - c.y, dz = p.z - c.z, l2 = dx * dx + dy * dy + dz * dz || 1, k = clamp(((o.x - c.x) * dx + (o.y - c.y) * dy + (o.z - c.z) * dz) / l2, 0, 1), d = hypot(c.x + dx * k - o.x, hypot(c.y + dy * k - o.y, c.z + dz * k - o.z)); return d < r ? 1 - d / r : 0; }
function near(D, T, p, r, own, fov, at, front, then, up) {
  if (typeof front !== 'number') front = undefined;
  const C = [], W = T.W, a = own[0]; for (let i = 0; i < 16; i++) for (const el of [38, 22, 58, 8, 75]) for (const k of [1, 1.25, 0.8, 1.6]) { const y = i * PI / 8, R = r * k; C.push({ c: v3(p.x + sin(y) * cos(el * RAD) * R, p.y + sin(el * RAD) * R, p.z + cos(y) * cos(el * RAD) * R), s: (front !== undefined ? 2.4 * cos(y - front) : a ? 0.7 * cos(y - a.yaw) : 0.5 * cos(y - W.yaw)) - abs(el - (up ?? (front === undefined ? 34 : 8))) * (up === undefined ? 0.012 : 0.03) - abs(k - 1) * 0.8 }); }
  // knees, arms and heads in front of it
  const B = D.cast().filter((q) => !q.gone).flatMap((q) => q.limbs()); if (B.length) for (const c of C) { c.v = veiled(c.c, p, B); c.s -= 1.7 * min(3, c.v); }
  // (what is handed over is looked at afterwards: the new owner's arm must not hide it)
  if (then) for (const c of C) { _a.subVectors(c.c, then.p).normalize(); c.s += 1.3 * _a.dot(then.d) - 1.1 * min(2, veiled(c.c, then.p, B)); if (then.flat) { const e = Math.asin(clamp((c.c.y - p.y) / max(0.1, c.c.distanceTo(p)), -1, 1)) / RAD; c.s -= max(0, e - 30) * 0.055; } }
  // (in a room: from inside it, not through the back of the wall that a picture hangs on)
  for (const c of C) c.s -= 2.2 * D.outside(T, c.c);
  const e = D.best(T, C, [[p, []]], { r: 0.13, min: -4, keep: false, limbs: false }); if (!e) return null; const g = v3(0, 0, 0); return { hidden: e.v > 0, pos: creep(e.c, p, 0.1, 6), aim: () => g.copy(at()), fov, follow: 4 };
}
function foc(D, T, f, r, fov, L) { if (!f) return SHOTS.wide(D, T, { who: [] }, 1, L); return near(D, T, f, r, [], fov, () => f, L); }
export { FORMS, SHOTS, PLACES };
