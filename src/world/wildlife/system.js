// Ambient wildlife: stray cats (most of them), dogs and city birds (pigeons, crows, sparrows,
// gulls by the water). Purely environmental: nothing to pick up, command or fight.
//
// Population: fixed and reproducible. At start every block of the city (and every 60 m cell
// of the big parks) is given its animals from its seed and its district: cats mostly in the
// residential, old town and suburban streets, dogs in the residential streets, yards and
// parks, pigeons where people are (shopping streets, stations, shrines, plazas), crows round
// the houses, parks and garbage points, sparrows on the wires of the low-rise streets, gulls
// along the coast and the rivers. Nothing is spawned or removed later: an animal far from the
// player is only not simulated and not drawn; it keeps its place and state, and is picked up
// again when the player comes back (the first time at a place its routine gives for the hour).
//
// Places: when a near chunk is built the street dressing notes what it offers (wires, lamp and
// pole tops, garbage points, bins, vending machines, benches; see spots.js), and the chunk's
// colliders are scanned for low wall tops (cats, sparrows), high ledges and parapets (birds)
// and waterfront railings (gulls). Open ground is sampled in the parks, shrines and gardens,
// on wide pavements, house yards and quays, and the foot of the facades gives the nooks cats
// sit in. Every spot is checked against the colliders: on the ground or on a real top (no
// floating), clear of walls and props (no clipping), and whether it is under a roof (where
// cats and dogs go when it rains).
//
// Behaviour: a few calm states per animal (standing and looking round, walking to another
// place nearby, sitting, lying, sleeping, grooming; for birds perching, foraging, flying),
// with long random durations shaped by the hour and the weather (cats are out at dusk and at
// night, dogs and birds sleep at night, everything shelters in the rain). Postures blend into
// each other. Walks follow the pavements and lane edges round the block (checked before they
// start), cats jump onto walls and benches, birds fly arcs high enough to clear the roofs and
// land on their perches; a running player or a passing car startles them. Cats and dogs on a
// carriageway are on the traffic's pedestrian list, so the cars wait.
//
// Performance: only animals within ~100-150 m are simulated (the far ones every few frames),
// only those in view are posed and drawn, every part of a species is one instanced mesh, the
// spots are checked once per chunk (a little each frame) and kept in a grid, and the sounds go
// through a rate limiter.
import * as THREE from 'three';
import { hashF, hashInt, clamp } from '../../core/rng.js';
import { makeCityMaterial, U } from '../../gfx/materials.js';
import { LAYER_REFLECT } from '../visibility.js';
import { blockAt } from '../cables.js';
import { bodyList, pushBody } from '../collision.js';
import { animalGeoms, animalMaterial, partMesh, CAT, DOG, BIRD, CAT_COATS, DOG_COATS, BIRDS, pickCoat } from './models.js';

const C_CAT = 1, C_DOG = 2, C_PERCH = 4, C_GROUND = 8;
const CELL = 16;
const ACT_R = { cat: 100, dog: 110, flock: 150 };   // simulated within this of the camera
const DRAW_R = { cat: 90, dog: 100, bird: 140 };   // drawn within this
const FAR_R = 55;                                   // beyond: thinks every third frame
const CAP = { cat: 56, dog: 18, bird: 160 };        // instances per part mesh
const SP = { cat: CAT, dog: DOG };
const TAU = Math.PI * 2;

// expected animals per block (an ordinary 2200 m2 block; bigger blocks get more)
const CAT_E = { residential: 0.75, oldtown: 0.75, suburb: 0.8, alt: 0.55, shotengai: 0.45, seaside: 0.55, mixed: 0.3, neon: 0.1, entertainment: 0.22,
  industrial: 0.45, harbor: 0.3, port: 0.25, office: 0.04, towers: 0, upscale: 0.1, park: 0.3 };
const DOG_E = { residential: 0.1, suburb: 0.22, oldtown: 0.05, seaside: 0.1, alt: 0.03, mixed: 0.03, shotengai: 0.02, upscale: 0.04, park: 0.3 };
// bird flocks per block: [pigeons, crows, sparrows, gulls]
const FLOCK_E = {
  residential: [0.06, 0.16, 0.22, 0], suburb: [0.03, 0.16, 0.26, 0], oldtown: [0.18, 0.12, 0.18, 0], alt: [0.08, 0.13, 0.1, 0],
  shotengai: [0.24, 0.1, 0.08, 0], seaside: [0.05, 0.08, 0.12, 0.12], mixed: [0.18, 0.09, 0.08, 0], neon: [0.22, 0.12, 0.02, 0],
  entertainment: [0.06, 0.15, 0, 0], industrial: [0.1, 0.15, 0.05, 0], harbor: [0.08, 0.1, 0.02, 0.12], port: [0.05, 0.1, 0, 0.18],
  office: [0.15, 0.06, 0.02, 0], towers: [0.12, 0.05, 0, 0], upscale: [0.12, 0.08, 0.08, 0], park: [0.35, 0.3, 0.4, 0],
};
const FLOCK_KINDS = ['pigeon', 'crow', 'sparrow', 'gull'];
const FLOCK_N = { pigeon: [3, 8], crow: [1, 3], sparrow: [3, 6], gull: [2, 4] };
// what each bird likes to sit on / forage at (weights by spot kind), by day and at night
const BIRD_LIKES = {
  pigeon: { day: { ledge: 3, top: 1, wire: 1, plaza: 4, lawn: 3, court: 4, quay: 1, bins: 0.5, tree: 0.6 }, night: { ledge: 4, top: 0.5, tree: 1 } },
  crow: { day: { top: 3, wire: 2, ledge: 1, bins: 3, lawn: 2, quay: 1, wall: 0.5, tree: 2.5 }, night: { top: 2, ledge: 2, tree: 3 } },
  sparrow: { day: { wire: 4, wall: 2, lawn: 3, yard: 2, court: 2, tree: 2.5 }, night: { ledge: 3, wire: 1, tree: 4 } },
  gull: { day: { rail: 3, top: 2, ledge: 2, quay: 4 }, night: { rail: 3, ledge: 2 } },
};
const GROUND_KINDS = { plaza: 1, lawn: 1, court: 1, quay: 1, bins: 1, yard: 1 };
const LINEAR_KINDS = { wire: 1, ledge: 1, wall: 1, rail: 1 };
// how close a bird lets things come before it flies (m), and its spacing on a perch
const SHY = { pigeon: 2.4, crow: 6, sparrow: 4, gull: 5 };
const GAP = { pigeon: 0.32, crow: 0.5, sparrow: 0.17, gull: 0.55 };
const ROOM = { cat: { r: 0.13, h: 0.3 }, dog: { r: 0.2, h: 0.45 } };
const BIRD_ROOM = { r: 0.08, h: 0.2 };
// (tables read every frame, made once)
const CAT_LIKE = { nook: 3, wall: 2.6, bins: 1.6, vend: 1.5, bench: 1.5, yard: 1, lawn: 1.4, court: 2.2, quay: 1, plaza: 0.3 };
const DOG_LIKE = { nook: 2.5, yard: 3, lawn: 3, court: 1, quay: 0.5 };
const STAY = { sleep: [90, 420], loaf: [25, 140], sit: [10, 45], groom: [5, 12], lie: [30, 160] };
const S_RANGE = { meow: 40, purr: 3, bark: 110, coo: 28, caw: 140, chirp: 35, gull: 140, flap: 30 };
const S_GAP = { meow: 7, bark: 6, coo: 3, caw: 9, chirp: 1.6, gull: 8, flap: 0.5, purr: 12 };
const CALL = { pigeon: 'coo', crow: 'caw', sparrow: 'chirp', gull: 'gull' };
const CALL_RATE = { pigeon: 1 / 28, crow: 1 / 50, sparrow: 1 / 14, gull: 1 / 40 };
const BIRD_DRAW = { sparrow: 50, pigeon: 85, crow: 120, gull: 130 };
const GAITS = { walk: [0.25, 0.75, 0, 0.5], trot: [0, 0.5, 0.5, 0], bound: [0, 0.1, 0.5, 0.6] };
// a whole body: points along it (m from the centre, forward) and their radius and height
const BODY = { cat: { pts: [0.18, 0, -0.2], r: 0.085, h: 0.3 }, dog: { pts: [0.28, 0, -0.27], r: 0.12, h: 0.45 } };

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const wrapA = (a) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
const ease = (v, t, k) => v + (t - v) * k;
let _seq = 1;
function rnd(o) { o.rs = (Math.imul(o.rs ^ (o.rs >>> 15), 0x2c1b3c6d) + 0x297a2d39 + (_seq++)) | 0; return ((o.rs >>> 0) % 1000003) / 1000003; }

export class Wildlife {
  constructor(game) {
    this.g = game;
    this.city = game.city;
    this.col = game.collision;
    this.cells = new Map();       // spot grid: cell key -> spots
    this.byChunk = new Map();     // chunk id -> its spots
    this.queue = [];              // chunks waiting for their spots
    this.ready = new Set();       // chunks whose spots are in
    this.animals = [];            // cats and dogs
    this.flocks = [];
    this.active = [];             // animals and flocks being simulated
    this.sounds = [];             // events for the audio (type, x, y, z, ...)
    this.peds = [];               // cats and dogs on a carriageway (for the traffic)
    // the cats and dogs near the player as solid bodies (the player and the driven car run
    // into them; people step round them)
    this.bodies = bodyList();
    if (this.col && this.col.addBodyList) this.col.addBodyList(this.bodies);
    this.loops = new Map();       // block id -> walking loop round it
    this.frame = 0;
    this.actT = 0;
    this.stats = { cats: 0, dogs: 0, birds: 0, drawn: 0, spots: 0, ms: 0 };
    this.soundT = { meow: 0, bark: 0, coo: 0, caw: 0, chirp: 0, gull: 0, flap: 0, purr: 0, any: 0 };
    this.populate();
    this.initMeshes();
    // the world tells us about chunks coming and going
    const W = game.world;
    if (W) {
      W.onLoad = (ch, nc) => this.queue.push(ch.id);
      W.onUnload = (id) => this.dropChunk(id);
      for (const id of W.near.keys()) this.queue.push(id);
    }
  }

  // ------------------------------------------------------------------ population
  populate() {
    const city = this.city;
    const add = (sp, seed, home) => {
      const a = { sp, id: this.animals.length, seed, home, rs: seed | 1, inited: false, active: false, x: home.cx, y: 0, z: home.cz, yaw: 0, scale: 1, coat: null, st: 'stand', t: 0 };
      const h = hashF(seed, 3, 0x51);
      if (sp === 'cat') { a.coat = pickCoat(CAT_COATS, h).c; a.scale = 0.84 + hashF(seed, 5) * 0.26; }
      else { a.coat = pickCoat(DOG_COATS, h).c; a.scale = 0.72 + hashF(seed, 5) * 0.42; a.curl = hashF(seed, 9) < 0.75; a.barky = hashF(seed, 21) < 0.35; }
      this.animals.push(a);
    };
    const flock = (kind, seed, home) => {
      const [n0, n1] = FLOCK_N[kind];
      this.flocks.push({ kind, id: this.flocks.length, seed, home, rs: seed | 1, n: n0 + Math.floor(hashF(seed, 7) * (n1 - n0 + 1)), birds: null, active: false, decideT: 0, sound: 0 });
    };
    const homeOf = (x0, z0, x1, z1, blk, pad) => ({ x0: x0 - pad, z0: z0 - pad, x1: x1 + pad, z1: z1 + pad, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, blk, r: Math.hypot(x1 - x0, z1 - z0) / 2 + pad });
    const nearWater = (x, z) => this.city.coastSD(x, z) < 70 || this.city.waterSD(x, z) < 28;
    for (const b of city.blocks) {
      if (b.type === 'park' || b.type === 'temple') continue;   // (the big parks by cells below)
      const area = (b.x1 - b.x0) * (b.z1 - b.z0);
      const f = clamp(area / 2200, 0.5, 2.4);
      const dt = b.type === 'pocketpark' ? 'park' : b.dtype;
      const home = homeOf(b.x0, b.z0, b.x1, b.z1, b, 6);
      const s0 = (b.seed | 0) ^ 0x7a11;
      // shrines and gardens on the block: a few more cats and pigeons
      let shrine = 0, garden = 0;
      for (const lot of b.lots) { if (lot.b && lot.b.type === 'shrine') shrine++; else if (lot.b && lot.b.type === 'garden') garden++; }
      const nc = Math.floor((CAT_E[dt] || 0) * f + 0.3 * shrine + 0.25 * garden + hashF(s0, 1));
      for (let i = 0; i < nc; i++) add('cat', hashInt(s0, 11, i), home);
      const nd = Math.floor((DOG_E[dt] || 0) * f + hashF(s0, 2));
      for (let i = 0; i < nd; i++) add('dog', hashInt(s0, 13, i), home);
      const FE = FLOCK_E[dt] || FLOCK_E.mixed;
      const wet = nearWater(home.cx, home.cz);
      FLOCK_KINDS.forEach((k, ki) => {
        let e = FE[ki] * Math.sqrt(f);
        if (k === 'pigeon') e += 0.4 * shrine + (b.lots.some((l) => l.b && l.b.nearStation) ? 0.25 : 0);
        if (k === 'sparrow') e += 0.25 * garden;
        if (k === 'gull') e = wet ? Math.max(e, 0.15) : 0;
        const n = Math.floor(e + hashF(s0, 20 + ki));
        for (let i = 0; i < n; i++) flock(k, hashInt(s0, 31 + ki, i), home);
      });
    }
    // the big parks and the temple grounds, in 60 m cells
    for (const R of city.specialRects || []) {
      const temple = R.kind === 'asakusa';
      for (let x = R.x0; x < R.x1 - 20; x += 60) for (let z = R.z0; z < R.z1 - 20; z += 60) {
        const cx = x + 30, cz = z + 30;
        if (city.waterSD(cx, cz) < 4 || city.coastSD(cx, cz) < 4) continue;
        const home = homeOf(x, z, Math.min(x + 60, R.x1), Math.min(z + 60, R.z1), blockAt(city, cx, cz), 10);
        const s0 = hashInt(Math.round(cx), Math.round(cz), 0x9a7c);
        const nc = Math.floor((temple ? 0.7 : 0.3) + hashF(s0, 1));
        for (let i = 0; i < nc; i++) add('cat', hashInt(s0, 11, i), home);
        const nd = Math.floor((temple ? 0.05 : 0.4) + hashF(s0, 2));
        for (let i = 0; i < nd; i++) add('dog', hashInt(s0, 13, i), home);
        const FE = temple ? [1.2, 0.3, 0.3, 0] : FLOCK_E.park;
        FLOCK_KINDS.forEach((k, ki) => {
          let e = FE[ki];
          if (k === 'gull') e = nearWater(cx, cz) ? 0.2 : 0;
          const n = Math.floor(e + hashF(s0, 20 + ki));
          for (let i = 0; i < n; i++) flock(k, hashInt(s0, 31 + ki, i), home);
        });
      }
    }
    // a grid of homes for the activation sweep
    this.homeGrid = new Map();
    const put = (o) => { const k = Math.floor(o.home.cx / 128) + ',' + Math.floor(o.home.cz / 128); let a = this.homeGrid.get(k); if (!a) this.homeGrid.set(k, (a = [])); a.push(o); };
    for (const a of this.animals) put(a);
    for (const f of this.flocks) put(f);
    let birds = 0; for (const f of this.flocks) birds += f.n;
    this.totals = { cats: this.animals.filter((a) => a.sp === 'cat').length, dogs: this.animals.filter((a) => a.sp === 'dog').length, flocks: this.flocks.length, birds };
  }

  // ------------------------------------------------------------------ spots
  key(x, z) { return Math.floor(x / CELL) + ',' + Math.floor(z / CELL); }
  addSpot(s, list) {
    const k = this.key(s.x, s.z);
    let a = this.cells.get(k);
    if (!a) this.cells.set(k, (a = []));
    a.push(s);
    list.push(s);
  }
  dropChunk(id) {
    const i = this.queue.indexOf(id);
    if (i >= 0) this.queue.splice(i, 1);
    const list = this.byChunk.get(id);
    this.ready.delete(id);
    if (!list) return;
    for (const s of list) {
      const a = this.cells.get(this.key(s.x, s.z));
      if (a) { const j = a.indexOf(s); if (j >= 0) a.splice(j, 1); }
      s.gone = true;
    }
    this.byChunk.delete(id);
  }
  // spots within r of (x, z) with any of the `who` bits
  near(x, z, r, who, out) {
    out.length = 0;
    const i0 = Math.floor((x - r) / CELL), i1 = Math.floor((x + r) / CELL), j0 = Math.floor((z - r) / CELL), j1 = Math.floor((z + r) / CELL);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const a = this.cells.get(i + ',' + j);
      if (!a) continue;
      for (const s of a) if ((s.who & who) && Math.abs(s.x - x) <= r && Math.abs(s.z - z) <= r) out.push(s);
    }
    return out;
  }
  find(key) {
    if (!key) return null;
    const a = this.cells.get(key.cell);
    if (a) for (const s of a) if (s.id === key.id) return s;
    return null;
  }

  // free of colliders for a body of radius r and height h standing at (x, y, z)?
  roomAt(x, y, z, r, h) {
    const p = this._p || (this._p = { x: 0, z: 0 });
    p.x = x; p.z = z;
    return this.col.penetration(p, y, h, r, 0.06) < 0.02;
  }
  // ground under (x, z) near height y (null: water or nothing to stand on near y)
  groundNear(x, z, y, up = 0.45, down = 0.6) {
    const col = this.col;
    const g = col.groundAt(x, z, y + up);
    if (g < y - down) return null;
    const w = col.waterLevel(x, z);
    if (w !== null && g < w + 0.05) return null;
    return g;
  }
  roofed(x, y, z) { return this.col.ceilingAt(x, z, y + 0.3, 0.2) < y + 4.5; }
  // does a whole cat / dog (of the largest size) fit at (x, y, z) facing yaw? its front, middle
  // and back are each checked, so the back end of an animal facing out of a corner is too
  fits(sp, x, y, z, yaw) {
    const B = BODY[sp], s = Math.sin(yaw), c = Math.cos(yaw);
    for (const d of B.pts) if (!this.roomAt(x + s * d, y, z + c * d, B.r, B.h)) return false;
    return true;
  }
  // the facing (of a few) a cat or dog fits a spot with: the spot's own if it can
  fitYaw(sp, x, y, z, yaw) {
    for (const d of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) if (this.fits(sp, x, y, z, yaw + d)) return yaw + d;
    return null;
  }

  // turn a loaded chunk's notes and colliders into checked spots (a generator: the frame
  // loop runs it a little at a time)
  processChunk(id) { const it = this.processJob(id); while (!it.next().done); }
  *processJob(id) {
    const W = this.g.world, nc = W.near.get(id);
    const ch = this.city.chunks[id];
    if (!nc || !ch) return;
    const out = [];
    this.byChunk.set(id, out);
    const col = this.col, city = this.city;
    let n = 0;
    // time-sliced: it stops (yields) after ~0.4 ms of work, wherever it is
    const T = this.slice || (this.slice = { due: 0 });
    T.due = performance.now() + 0.4;
    const late = () => performance.now() > T.due;
    const mk = (k, x, y, z, yaw, who, o = {}) => {
      const s = { id: id * 4096 + (n++), cell: this.key(x, z), k, x, y, z, yaw, who, occ: [], chunk: id, ...o };
      s.roof = this.roofed(x, y, z);
      this.addSpot(s, out);
      return s;
    };
    // --- the dressing's notes
    let trees = 0;
    const notes = W.staticWild && W.staticWild.get(id) ? (nc.wild || []).concat(W.staticWild.get(id)) : nc.wild || [];
    for (const r of notes) {
      if (late()) { yield; T.due = performance.now() + 0.4; }
      if (r.k === 'top') {
        if (col.ceilingAt(r.x, r.z, r.y + 0.05, 0.15) > r.y + 0.7) mk('top', r.x, r.y, r.z, r.yaw, C_PERCH, { cap: 1 });
      } else if (r.k === 'wire') {
        const P = r.pts, a = P[0], b = P[P.length - 1];
        const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
        if (len < 3) continue;
        const m = P[P.length >> 1];
        const fk = clamp(len / 22, 0.25, 1) * clamp((r.sag || 0.35) / 0.35, 0.6, 1.3);
        mk('wire', m[0], m[1], m[2], Math.atan2(b[0] - a[0], b[2] - a[2]), C_PERCH, { pts: P, len, fk });
      } else if (r.k === 'tree') {
        // the top of a tree's crown (some of them)
        if (trees >= 40 || hashF(Math.round(r.x * 3), Math.round(r.z * 3), 0x7e) > 0.6) continue;
        if (col.ceilingAt(r.x, r.z, r.y + 0.05, 0.15) < r.y + 1 || !this.roomAt(r.x, r.y - 0.05, r.z, 0.1, 0.25)) continue;
        mk('tree', r.x, r.y, r.z, 0, C_PERCH, { rx: r.a, ry: r.b });
        trees++;
      } else if (r.k === 'bins' || r.k === 'vend') {
        // the ground round the box (cats rest against it, crows pick at the bags)
        const s = Math.sin(r.yaw), c = Math.cos(r.yaw);
        const cand = r.k === 'vend' ? [[r.a + 0.24, -0.1, 0], [-r.a - 0.24, -0.1, 0], [r.a - 0.3, 0.42, 1]] : [[r.a + 0.24, 0, 0], [-r.a - 0.24, 0, 0], [0, r.b + 0.26, 1], [0, -r.b - 0.26, 1]];
        for (const [lx, lz, front] of cand) {
          const x = r.x + c * lx + s * lz, z = r.z - s * lx + c * lz;
          const g = this.groundNear(x, z, r.y - (r.k === 'vend' ? 1.9 : r.k === 'bins' && r.y > 0.5 ? 0.89 : 0), 0.4, 0.5);
          if (g === null || !this.roomAt(x, g, z, 0.13, 0.3)) continue;
          // sitting beside it, along it; or in front of it, facing out
          let yaw = front ? Math.atan2(x - r.x, z - r.z) : r.yaw + (hashF(Math.round(x * 10), Math.round(z * 10)) < 0.5 ? 0 : Math.PI);
          yaw = this.fitYaw('cat', x, g, z, yaw);
          if (yaw === null) { if (r.k === 'bins') mk(r.k, x, g, z, 0, C_GROUND); continue; }
          mk(r.k, x, g, z, yaw, r.k === 'bins' ? C_CAT | C_GROUND : C_CAT);
        }
      } else if (r.k === 'bench' || r.k === 'seat') {
        const s = Math.sin(r.yaw), c = Math.cos(r.yaw);
        if (col.ceilingAt(r.x, r.z, r.y + 0.05, 0.2) < r.y + 0.5) continue;
        const ax = r.x + s * 0.6, az = r.z + c * 0.6;
        const g = this.groundNear(ax, az, r.y - 0.48, 0.3, 0.4);
        const acc = g !== null && this.roomAt(ax, g, az, 0.13, 0.3) ? [{ x: ax, y: g, z: az }] : null;
        if (acc) mk('bench', r.x + c * (hashF(Math.round(r.x * 9), Math.round(r.z * 9)) - 0.5) * 0.9, r.y, r.z - s * (hashF(Math.round(r.x * 9), Math.round(r.z * 9)) - 0.5) * 0.9, r.yaw + Math.PI / 2, C_CAT, { acc, cap: 1 });
      }
    }
    // --- the colliders: low wall tops, high ledges, waterfront railings
    const cols = col.chunks.get(id) || [];
    let ledges = 0;
    for (const c of cols) {
      if (late()) { yield; T.due = performance.now() + 0.4; }
      if (c.t === 0) {
        const dx = c.x1 - c.x0, dz = c.z1 - c.z0, th = Math.min(dx, dz), ln = Math.max(dx, dz);
        if (th < 0.08 || th > 0.45 || ln < 1.3) continue;
        const cx = (c.x0 + c.x1) / 2, cz = (c.z0 + c.z1) / 2, along = dx > dz;
        const base = col.baseHeight(cx, cz), hh = c.y1 - base;
        if (hh >= 0.7 && hh <= 2.2 && c.y0 - base < 0.35) {
          // a garden wall, a fence base: a perch every 2.5 m along its top, reached from the
          // ground on either side
          for (let u = 0.6; u <= ln - 0.6 + 1e-6; u += 2.5) {
            if (late()) { yield; T.due = performance.now() + 0.4; }
            const x = along ? c.x0 + u : cx, z = along ? cz : c.z0 + u;
            if (!this.roomAt(x, c.y1, z, 0.1, 0.3) || col.ceilingAt(x, z, c.y1 + 0.02, 0.12) < c.y1 + 0.55) continue;
            const acc = [];
            for (const sg of [1, -1]) {
              const ax = along ? x : x + sg * (th / 2 + 0.24), az = along ? z + sg * (th / 2 + 0.24) : z;
              const g = this.groundNear(ax, az, c.y1 - 0.3, 0.1, 2.4);
              if (g === null || c.y1 - g < 0.3 || c.y1 - g > 2.1 || !this.roomAt(ax, g, az, 0.12, 0.3)) continue;
              acc.push({ x: ax, y: g, z: az });
            }
            if (!acc.length) continue;
            const yw = along ? Math.PI / 2 : 0;
            if (!this.fits('cat', x, c.y1, z, yw)) continue;
            mk('wall', x, c.y1, z, yw, C_CAT | C_PERCH, { acc, ax: along ? 1 : 0, az: along ? 0 : 1, half: 1.0, across: this.fits('cat', x, c.y1, z, yw + Math.PI / 2) });
          }
        } else if (hh > 3 && ledges < 48) {
          // parapets, balcony fronts: pigeons and crows
          for (let u = 1; u <= ln - 1 + 1e-6 && ledges < 48; u += 3.2) {
            if (hashF(Math.round(cx * 3), Math.round(cz * 3), Math.round(u * 10)) < 0.35) continue;
            const x = along ? c.x0 + u : cx, z = along ? cz : c.z0 + u;
            if (!this.roomAt(x, c.y1, z, 0.1, 0.3) || col.ceilingAt(x, z, c.y1 + 0.02, 0.12) < c.y1 + 0.7) continue;
            mk('ledge', x, c.y1, z, along ? Math.PI / 2 : 0, C_PERCH, { ax: along ? 1 : 0, az: along ? 0 : 1, half: 1.2 });
            ledges++;
          }
        }
      } else if (c.t === 2) {
        const cx = (c.ax + c.bx) / 2, cz = (c.az + c.bz) / 2;
        const ln = Math.hypot(c.bx - c.ax, c.bz - c.az);
        if (ln < 2 || c.r > 0.2) continue;
        const base = col.baseHeight(cx, cz), hh = c.y1 - base;
        if (hh < 0.6 || hh > 1.5 || (city.coastSD(cx, cz) > 30 && city.waterSD(cx, cz) > 12)) continue;
        const ux = (c.bx - c.ax) / ln, uz = (c.bz - c.az) / ln;
        for (let u = 1; u <= ln - 1; u += 3) {
          const x = c.ax + ux * u, z = c.az + uz * u, y = c.y1;
          if (col.ceilingAt(x, z, y + 0.02, 0.12) < y + 0.7) continue;
          mk('rail', x, y, z, Math.atan2(ux, uz), C_PERCH, { ax: ux, az: uz, half: 1.3 });
        }
      }
    }
    // --- open ground: parks, shrines and gardens, wide pavements, yards, quays
    const step = 5;
    for (let gx = ch.x0 + 2; gx < ch.x1; gx += step) for (let gz = ch.z0 + 2; gz < ch.z1; gz += step) {
      if (late()) { yield; T.due = performance.now() + 0.4; }
      const x = gx + (hashF(Math.round(gx), Math.round(gz), 0x31) - 0.5) * 2.6, z = gz + (hashF(Math.round(gx), Math.round(gz), 0x32) - 0.5) * 2.6;
      const cls = this.groundClass(x, z);
      if (!cls) continue;
      const base = col.baseHeight(x, z);
      const g = this.groundNear(x, z, base, 0.6, 0.6);
      if (g === null || g - base > 0.45) continue;
      const r = cls === 'lawn' || cls === 'yard' ? 0.22 : 0.14;
      if (!this.roomAt(x, g, z, r, 0.45)) continue;
      let who = cls === 'lawn' ? C_CAT | C_DOG | C_GROUND : cls === 'yard' ? C_DOG | C_CAT | C_GROUND : cls === 'plaza' ? C_GROUND : C_CAT | C_GROUND;
      let yaw = hashF(Math.round(x), Math.round(z), 0x33) * TAU;
      if (who & C_DOG) { const y2 = this.fitYaw('dog', x, g, z, yaw); if (y2 === null) who &= ~C_DOG; else yaw = y2; }
      if ((who & C_CAT) && !(who & C_DOG)) { const y2 = this.fitYaw('cat', x, g, z, yaw); if (y2 === null) who &= ~C_CAT; else yaw = y2; }
      mk(cls, x, g, z, yaw, who);
    }
    // --- nooks at the foot of the facades and walls along each block's streets
    for (const blk of ch.blocks) if (blk.type === 'urban') yield* this.nooks(blk, mk, late, T);
    this.ready.add(id);
  }

  // open-ground class of a point (null: none of interest)
  groundClass(x, z) {
    const city = this.city;
    const cs = city.coastSD(x, z), ws = city.waterSD(x, z);
    if (cs < 0 || ws < 0) return null;
    const b = blockAt(city, x, z);
    if (!b) return cs < 22 || ws < 8 ? 'quay' : null;
    if (b.type === 'park' || b.type === 'temple' || b.type === 'pocketpark') return b.type === 'temple' ? 'court' : 'lawn';
    if (b.type !== 'urban') return null;
    if (cs < 22 || ws < 8) return 'quay';
    // on the pavement?
    const dn = z - b.z0, ds = b.z1 - z, dw = x - b.x0, de = b.x1 - x;
    const m = Math.min(dn, ds, dw, de);
    const k = m === dn ? 'n' : m === ds ? 's' : m === dw ? 'w' : 'e';
    const sw = b.sw[k] || 0;
    if (m < sw) return sw >= 3.4 && (b.dtype === 'neon' || b.dtype === 'office' || b.dtype === 'towers' || b.dtype === 'mixed' || b.dtype === 'shotengai' || b.dtype === 'upscale') ? 'plaza' : null;
    // in a lot: a shrine's or garden's grounds, a house yard
    for (const lot of b.lots) {
      if (x < lot.x0 || x > lot.x1 || z < lot.z0 || z > lot.z1) continue;
      const bd = lot.b;
      if (!bd) return null;
      for (const s of bd.shells) if (x > s.x0 - 0.3 && x < s.x1 + 0.3 && z > s.z0 - 0.3 && z < s.z1 + 0.3) return null;
      if (bd.type === 'shrine' || bd.type === 'garden') return 'court';
      if (bd.type === 'house' && bd.wallRect) { const w = bd.wallRect; return x > w.x0 + 0.3 && x < w.x1 - 0.3 && z > w.z0 + 0.3 && z < w.z1 - 0.3 ? 'yard' : null; }
      return null;
    }
    return null;
  }

  // Cats sit at the foot of the buildings: walk in from the street every few metres until
  // something is in the way, and sit just short of it, facing out.
  *nooks(blk, mk, late, T) {
    const sides = [
      { k: 'n', ax: 'x', a0: blk.x0, a1: blk.x1, edge: blk.z0, inward: 1, yaw: Math.PI },
      { k: 's', ax: 'x', a0: blk.x0, a1: blk.x1, edge: blk.z1, inward: -1, yaw: 0 },
      { k: 'w', ax: 'z', a0: blk.z0, a1: blk.z1, edge: blk.x0, inward: 1, yaw: -Math.PI / 2 },
      { k: 'e', ax: 'z', a0: blk.z0, a1: blk.z1, edge: blk.x1, inward: -1, yaw: Math.PI / 2 },
    ];
    const dogs = blk.dtype === 'residential' || blk.dtype === 'suburb' || blk.dtype === 'oldtown' || blk.dtype === 'seaside';
    for (const sd of sides) {
      const sw = blk.sw[sd.k] || 0;
      for (let a = sd.a0 + 3 + hashF(blk.seed | 0, sd.k.charCodeAt(0)) * 3; a < sd.a1 - 3; a += 5.5) {
        if (late()) { yield; T.due = performance.now() + 0.4; }
        const at = (o) => (sd.ax === 'x' ? [a, sd.edge + sd.inward * o] : [sd.edge + sd.inward * o, a]);
        let [x, z] = at(sw > 0 ? sw * 0.5 : -0.4);
        let g = this.groundNear(x, z, this.col.baseHeight(x, z), 0.4, 0.5);
        if (g === null || !this.roomAt(x, g, z, 0.13, 0.3)) continue;
        let hit = false;
        for (let o = (sw > 0 ? sw * 0.5 : -0.4) + 0.25; o < sw + 4; o += 0.25) {
          const [x2, z2] = at(o);
          const g2 = this.groundNear(x2, z2, g, 0.35, 0.4);
          if (g2 === null || !this.roomAt(x2, g2, z2, 0.13, 0.3)) { hit = true; break; }
          x = x2; z = z2; g = g2;
        }
        if (!hit) continue;
        // (it faces out: its back end must clear whatever stopped the walk)
        const yaw = sd.yaw + (hashF(Math.round(x * 5), Math.round(z * 5)) - 0.5) * 0.8;
        for (const [sp, back, bit] of [['cat', 0.2, C_CAT], ['dog', 0.32, C_DOG]]) {
          if (bit === C_DOG && !dogs) continue;
          const [nx, nz] = sd.ax === 'x' ? [x, z - sd.inward * back] : [x - sd.inward * back, z];
          const ng = this.groundNear(nx, nz, g, 0.3, 0.3);
          if (ng === null || !this.fits(sp, nx, ng, nz, yaw)) continue;
          mk('nook', nx, ng, nz, yaw, bit, { blk });
        }
      }
    }
  }

  // ------------------------------------------------------------------ the frame
  // spots for the chunks that came in (a little each frame)
  pump(budgetMs) {
    const W = this.g.world, t0 = performance.now();
    while (performance.now() - t0 < budgetMs) {
      if (!this.job) {
        let id;
        do { id = this.queue.shift(); } while (id !== undefined && (this.ready.has(id) || !W.near.has(id)));
        if (id === undefined) return;
        this.job = { id, it: this.processJob(id) };
      }
      if (!W.near.has(this.job.id)) { this.dropChunk(this.job.id); this.job = null; continue; }
      if (this.job.it.next().done) this.job = null;
    }
  }

  canThink() { return performance.now() < this.thinkEnd; }
  camPos() { return this.g.camera ? this.g.camera.position : this.g.player.pos; }

  update(dt) {
    const t0 = performance.now();
    const g = this.g;
    this.frame++;
    // decisions (where to go next, a way there, a flight) are spread over the frames: each
    // frame makes them until its budget is spent, the rest wait a frame
    this.thinkEnd = t0 + 1.5;
    this.dtP = dt;
    const tp = performance.now();
    this.pump(this.ready.size ? 1.2 : 6);
    this._pumpMs = performance.now() - tp;
    const tod = g.tod || { hours: 12, night: 0 }, w = g.weather || { rain: 0 };
    const h = tod.hours;
    this.env = {
      hour: h, night: tod.night || 0, rain: w.rain || 0,
      // cats are out at dusk, dawn and at night; the rest of the day they doze
      catAwake: (h >= 17 || h < 7) ? 1 : (h >= 11 && h < 15 ? 0.35 : 0.6),
      dogAwake: h >= 6 && h < 21.5 ? 1 : 0.25,
      birdAwake: h >= 5.2 && h < 18.8 ? 1 : 0,
    };
    this.threatsUpdate();
    this.actT -= dt;
    if (this.actT <= 0) { this.actT = 0.5; const ta = performance.now(); this.activate(); this._actMs = performance.now() - ta; } else this._actMs = 0;
    const P = this.camPos();
    this.peds.length = 0;
    for (const o of this.active) {
      const x = o.birds ? o.home.cx : o.x, z = o.birds ? o.home.cz : o.z;
      o.dist = Math.hypot(x - P.x, z - P.z);
      o.acc = (o.acc || 0) + dt;
      if (o.dist > FAR_R && !o.flying && (this.frame + o.id) % 3) continue;
      const d = Math.min(o.acc, 0.2);
      o.acc = 0;
      if (o.birds) this.stepFlock(o, d); else this.stepQuad(o, d);
    }
    this.updateBodies();
    this.soundsUpdate(dt);
    this.stats.ms = this.stats.ms * 0.95 + (performance.now() - t0) * 0.05;
  }

  // the cats and dogs round the player, where they are now
  updateBodies() {
    const B = this.bodies, pl = this.g.player;
    B.n = 0;
    if (!pl || !pl.pos) return;
    for (const a of this.active) {
      if (a.birds || Math.abs(a.x - pl.pos.x) > 70 || Math.abs(a.z - pl.pos.z) > 70) continue;
      const k = a.scale || 1;
      pushBody(B, a, a.x, a.z, (a.sp === 'cat' ? 0.17 : 0.24) * k, a.y, a.y + ROOM[a.sp].h * k + 0.05);
    }
  }
  // in the way of a cat or dog stepping to (x, z): the player, a person, another animal
  blockedBy(a, x, z, r) {
    const P = this.g.player, h = ROOM[a.sp].h * (a.scale || 1);
    if (P && P.pos && !P.car && !(this.g.transit && this.g.transit.ride)) {
      const dx = x - P.pos.x, dz = z - P.pos.z, R = r + 0.34;
      if (dx * dx + dz * dz < R * R && P.pos.y < a.y + h && P.pos.y + 1.75 > a.y) return P.pos;
    }
    const c = this.col.bodyAt ? this.col.bodyAt(x, z, r + 0.04, a.y + 0.02, a.y + h, a) : null;
    return c ? (this._bp || (this._bp = { x: 0, z: 0 }), this._bp.x = c.ax, this._bp.z = c.az, this._bp) : null;
  }
  // the player's car ran into it: off, quickly
  bumped(a, V) {
    if (!a || a.birds || !a.active || a.st === 'jump') return;
    this.flee(a, { x: V.x, y: V.y || a.y, z: V.z, v: 3, r: 2, car: true });
    if (a.sp === 'cat') this.emit('meow', a, { pitch: 1.25 }); else this.emit('bark', a, { small: a.scale < 0.9 });
  }
  // the player (on foot or in a car) and the cars nearby: what animals keep away from
  threatsUpdate() {
    const g = this.g, T = this.threats || (this.threats = []);
    T.length = 0;
    const P = g.player;
    if (P && P.pos) {
      const car = (g.traffic && g.traffic.drive) || (g.cycles && g.cycles.on);
      if (car) T.push({ x: car.x, y: car.y || P.pos.y, z: car.z, v: Math.abs(car.u || 0), r: 2.2, car: true });
      else if (!(g.transit && g.transit.ride)) T.push({ x: P.pos.x, y: P.pos.y, z: P.pos.z, v: P.vel ? Math.hypot(P.vel.x, P.vel.z) : 0, r: 0.4, me: true });
    }
    const TF = g.traffic;
    if (TF && TF.cars) for (const c of TF.cars) if (c.v > 1.5 && Math.abs(c.x - P.pos.x) < 90 && Math.abs(c.z - P.pos.z) < 90) T.push({ x: c.x, y: c.y || 0, z: c.z, v: c.v, r: 2, car: true });
    // people walking by (a cat watches them, and gets out from under their feet)
    const N = g.people;
    if (N && N.people && P && P.pos) {
      const tp = this._tp || (this._tp = []);
      let k = 0;
      for (const p of N.people) {
        if (p.gone || p.v < 0.3 || Math.abs(p.x - P.pos.x) > 35 || Math.abs(p.z - P.pos.z) > 35) continue;
        const t = tp[k] || (tp[k] = { x: 0, y: 0, z: 0, v: 0, r: 0.25, person: true });
        t.x = p.x; t.y = p.y; t.z = p.z; t.v = p.v; k++;
        T.push(t);
      }
    }
  }
  // the nearest threat to (x, z) within r: { t, d } or null
  threat(x, y, z, r) {
    let best = null, bd = r;
    for (const t of this.threats) {
      if (Math.abs(t.y - y) > 4) continue;
      const d = Math.hypot(t.x - x, t.z - z) - t.r;
      if (d < bd) { bd = d; best = t; }
    }
    return best ? (this._th || (this._th = {}), this._th.t = best, this._th.d = bd, this._th) : null;
  }

  activate() {
    const P = this.camPos();
    const keep = [];
    for (const o of this.active) {
      const R = (o.birds ? ACT_R.flock : ACT_R[o.sp]) + 20;
      if (Math.hypot(o.home.cx - P.x, o.home.cz - P.z) - o.home.r > R || !this.homeReady(o)) { this.rest(o); continue; }
      keep.push(o);
    }
    const R = ACT_R.flock + 130;
    const i0 = Math.floor((P.x - R) / 128), i1 = Math.floor((P.x + R) / 128), j0 = Math.floor((P.z - R) / 128), j1 = Math.floor((P.z + R) / 128);
    const wake = this._wake || (this._wake = []);
    wake.length = 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const a = this.homeGrid.get(i + ',' + j);
      if (!a) continue;
      for (const o of a) {
        if (o.active) continue;
        const r = o.birds !== undefined ? ACT_R.flock : ACT_R[o.sp];
        const d = Math.hypot(o.home.cx - P.x, o.home.cz - P.z) - o.home.r;
        if (d > r || !this.homeReady(o)) continue;
        o.wd = d;
        wake.push(o);
      }
    }
    // the nearest first; what the budget leaves is woken in the next frames
    wake.sort((p, q) => p.wd - q.wd);
    const end = performance.now() + 2;
    let k = 0;
    for (; k < wake.length && performance.now() < end; k++) { const o = wake[k]; if (o.birds !== undefined ? this.wakeFlock(o) : this.wakeQuad(o)) keep.push(o); }
    if (k < wake.length) this.actT = 0.05;
    this.active = keep;
    let c = 0, d = 0, b = 0;
    for (const o of keep) { if (o.birds) b += o.birds.length; else if (o.sp === 'cat') c++; else d++; }
    this.stats.cats = c; this.stats.dogs = d; this.stats.birds = b;
    let n = 0; for (const l of this.byChunk.values()) n += l.length;
    this.stats.spots = n;
  }
  homeReady(o) { const ch = this.city.chunkAt(o.home.cx, o.home.cz); return !!ch && this.ready.has(ch.id); }
  // too far: no longer simulated (it keeps its place)
  rest(o) {
    o.active = false;
    if (o.birds) {
      for (const b of o.birds) { if (b.fl) this.land(b); this.dropGoal(b); this.unseat(b); b.walk = null; }
    } else {
      if (o.path) { const s = o.goal; o.path = null; if (s && !s.gone) { this.place(o, s, s.top ? s : null); } else o.st = 'stand'; }
      this.leave(o);
    }
  }
  // give up a spot (the key stays, to take it back later)
  leave(o) { if (o.spot) { const i = o.spot.occ.indexOf(o); if (i >= 0) o.spot.occ.splice(i, 1); } }
  claim(o, s) { this.leave(o); o.spot = s; o.spotKey = s ? { cell: s.cell, id: s.id } : null; if (s && !s.occ.includes(o)) s.occ.push(o); }

  // ------------------------------------------------------------------ cats and dogs
  // how much a cat / dog likes a spot now (0: not at all)
  like(a, s) {
    const E = this.env, rain = E.rain > 0.25;
    if (rain && !s.roof && s.k !== 'vend') return 0.05;
    if (a.sp === 'cat') {
      const w = s.k === 'vend' && E.night > 0.5 ? 3 : CAT_LIKE[s.k] || 0;
      return w * (rain && s.roof ? 2.5 : 1);
    }
    return (DOG_LIKE[s.k] || 0) * (rain && s.roof ? 2.5 : 1);
  }
  inHome(a, x, z, pad = 0) { const H = a.home; return x > H.x0 - pad && x < H.x1 + pad && z > H.z0 - pad && z < H.z1 + pad; }
  free(s, a) { return s.occ.length < (s.cap || (s.k === 'lawn' ? 2 : 1)) || s.occ.includes(a); }

  wakeQuad(a) {
    if (a.inited) {
      const s = this.find(a.spotKey);
      if (s && this.free(s, a)) this.claim(a, s); else { a.spot = null; }
      a.active = true;
      a.path = null;
      if (!a.spot && a.st !== 'stand') a.st = 'stand';
      return true;
    }
    // the first time: where its routine has it at this hour
    const list = this.near(a.home.cx, a.home.cz, a.home.r, a.sp === 'cat' ? C_CAT : C_DOG, this._l || (this._l = []));
    let best = null, bw = 0;
    const slot = Math.floor(this.env.hour / 3);
    for (const s of list) {
      if (!this.inHome(a, s.x, s.z) || !this.free(s, a)) continue;
      const w = this.like(a, s) * (0.2 + hashF(a.seed, s.id, slot));
      if (w > bw) { bw = w; best = s; }
    }
    if (!best) return false;
    a.inited = true; a.active = true;
    this.place(a, best);
    a.pose = null;
    this.settle(a, true);
    return true;
  }
  // put it on a spot (on the top of a wall or bench, or on the ground)
  place(a, s) {
    this.claim(a, s);
    a.x = s.x; a.y = s.y; a.z = s.z;
    a.yaw = s.yaw;
    if (s.k === 'wall') a.yaw = (s.ax ? Math.PI / 2 : 0) + (hashF(a.seed, s.id) < 0.5 ? 0 : Math.PI) + (s.across && hashF(a.seed, s.id, 2) < 0.4 ? Math.PI / 2 : 0);
  }
  // choose what to do on the spot: sit, lie, sleep, groom; or stand and look round first
  settle(a, now = false) {
    const E = this.env, cat = a.sp === 'cat', s = a.spot;
    const awake = cat ? E.catAwake : E.dogAwake;
    const r = rnd(a);
    const roofed = s && s.roof;
    let st;
    if (cat) {
      const sleep = (1 - awake) * 0.7 + (roofed ? 0.15 : 0) + (s && (s.k === 'bench' || s.k === 'nook') ? 0.1 : 0);
      st = r < sleep ? 'sleep' : r < sleep + 0.3 ? 'loaf' : r < sleep + 0.55 ? 'sit' : r < sleep + 0.65 ? 'groom' : 'sit';
      if (s && s.k === 'wall' && st === 'groom') st = 'sit';
    } else {
      const sleep = (1 - awake) * 0.8;
      st = r < sleep ? 'sleep' : r < sleep + 0.45 ? 'lie' : 'sit';
    }
    a.st = st;
    const D = STAY[st];
    a.t = D[0] + rnd(a) * (D[1] - D[0]);
    if (now) a.t *= rnd(a);
    a.lookT = 1 + rnd(a) * 4;
  }

  stepQuad(a, dt) {
    if (a.guide) { a.guide(a, dt); return; }   // (told where to go: jobs/stray.js)
    const cat = a.sp === 'cat';
    // something coming? (a running player close by, anything very close, a car)
    const awake = a.st !== 'sleep';
    const th = this.threat(a.x, a.y, a.z, 6);
    if (th) {
      const t = th.t;
      if (th.d < 7) a.look = t;
      const scare = t.person ? cat && th.d < 0.55 && a.y < t.y + 0.4
        : cat ? (th.d < 1.1 || (th.d < 3.2 && t.v > 3) || (t.car && th.d < 4 && t.v > 1.5)) : (t.car && th.d < 2.5 && t.v > 1.5);
      if (scare && a.st !== 'jump' && !(a.path && a.fast)) { if (this.canThink()) this.flee(a, t); }
      else if (!awake && th.d < (t.person ? 0.9 : 2.2) && t.v > 0.3) { a.st = cat ? 'loaf' : 'lie'; a.t = 6 + rnd(a) * 8; }
      if (!cat && a.barky && th.d < 6 && t.me && (a.barkT || 0) <= 0 && a.st !== 'sleep' && rnd(a) < dt * 0.3) { a.barkT = 25 + rnd(a) * 30; this.emit('bark', a, { small: a.scale < 0.9 }); }
      if (cat && t.me && th.d < 1.4 && t.v < 0.6 && (a.st === 'sit' || a.st === 'loaf') && (a.purrT || 0) <= 0) { a.purrT = 30; this.emit('purr', a); }
    } else a.look = null;
    if (a.barkT > 0) a.barkT -= dt;
    if (a.purrT > 0) a.purrT -= dt;
    if (a.path) this.walk(a, dt);
    else if ((this.turn(a, dt), a.st === 'stand')) {
      a.t -= dt;
      if (a.t <= 0 && this.canThink()) this.next(a);
    } else {
      a.t -= dt;
      if (a.t <= 0) {
        // stay a while longer (another posture), or get up and go somewhere else nearby
        const E = this.env, awake2 = cat ? E.catAwake : E.dogAwake;
        const go = rnd(a) < (cat ? 0.35 + 0.35 * awake2 : 0.25 + 0.3 * awake2) * (E.rain > 0.25 && a.spot && a.spot.roof ? 0.3 : 1);
        if (go) { a.st = 'stand'; a.t = 1.5 + rnd(a) * 3; a.want = true; }
        else this.settle(a);
      }
    }
    // occasional sounds while awake
    if (cat && a.st !== 'sleep' && a.dist < 35 && rnd(a) < dt / 140) this.emit('meow', a, { pitch: 0.85 + hashF(a.seed, 77) * 0.35 });
    if (!cat && a.st !== 'sleep' && a.dist < 90 && rnd(a) < dt / 260) this.emit('bark', a, { small: a.scale < 0.9 });
    // on a carriageway: the traffic waits
    if (a.path && a.dist < 120 && !blockAt(this.city, a.x, a.z)) this.peds.push({ x: a.x, z: a.z, r: 0.35, vx: a.vx || 0, vz: a.vz || 0 });
  }

  // after standing a moment: off to another spot nearby, or back down on this one
  next(a) {
    if (!a.want) { this.settle(a); return; }
    a.want = false;
    const cat = a.sp === 'cat';
    const R = a.home.blk && a.home.blk.type === 'urban' ? 26 : 30;
    const list = this.near(a.x, a.z, R, cat ? C_CAT : C_DOG, this._l || (this._l = []));
    const cand = [];
    for (const s of list) {
      if (s === a.spot || !this.free(s, a) || !this.inHome(a, s.x, s.z, 4)) continue;
      const d = Math.hypot(s.x - a.x, s.z - a.z);
      if (d < 1.5) continue;
      const w = this.like(a, s) * (1.2 - d / (R * 1.1)) * (0.3 + rnd(a));
      if (w > 0) cand.push([w, s]);
    }
    cand.sort((p, q) => q[0] - p[0]);
    for (let k = 0; k < Math.min(4, cand.length); k++) if (this.goTo(a, cand[k][1])) return;
    this.settle(a);
  }
  // run off from a threat: to a spot away from it (or onto a wall), quickly
  flee(a, t) {
    const list = this.near(a.x, a.z, 18, a.sp === 'cat' ? C_CAT : C_DOG, this._l || (this._l = []));
    const cand = [];
    for (const s of list) {
      if (s === a.spot || !this.free(s, a)) continue;
      const dx = s.x - a.x, dz = s.z - a.z, d = Math.hypot(dx, dz);
      if (d < 3) continue;
      const away = (dx * (a.x - t.x) + dz * (a.z - t.z)) / (d * (Math.hypot(a.x - t.x, a.z - t.z) || 1));
      if (away < 0.2) continue;
      cand.push([away + (s.k === 'wall' ? 0.6 : 0) - d / 40, s]);
    }
    cand.sort((p, q) => q[0] - p[0]);
    for (let k = 0; k < Math.min(4, cand.length); k++) if (this.goTo(a, cand[k][1], true)) return;
    // nowhere to go: at least stand up and watch
    if (a.st !== 'stand') { a.st = 'stand'; a.t = 3 + rnd(a) * 3; }
  }

  // plan a walk (and jumps) to spot s; false if there is no clear way
  goTo(a, s, fast = false) {
    const pts = [];
    // off a wall or bench first
    let fx = a.x, fy = a.y, fz = a.z;
    const top = a.spot && a.spot.acc;
    if (top) {
      let bestA = null, bd = 1e9;
      for (const q of a.spot.acc) { const d = Math.hypot(q.x - s.x, q.z - s.z); if (d < bd) { bd = d; bestA = q; } }
      if (!bestA) return false;
      pts.push({ x: bestA.x, y: bestA.y, z: bestA.z, jump: true });
      fx = bestA.x; fy = bestA.y; fz = bestA.z;
    }
    // onto a wall or bench at the end: walk to the ground beside it, then jump
    let tx = s.x, ty = s.y, tz = s.z, endJump = null;
    if (s.acc) {
      let bestA = null, bd = 1e9;
      for (const q of s.acc) { const d = Math.hypot(q.x - fx, q.z - fz); if (d < bd) { bd = d; bestA = q; } }
      if (!bestA) return false;
      endJump = { x: s.x, y: s.y, z: s.z, jump: true };
      tx = bestA.x; ty = bestA.y; tz = bestA.z;
    }
    const R = ROOM[a.sp];
    // onto a ground spot with a facing (by a bin, a machine, a doorway): the last steps along
    // that facing, so it arrives the way it will sit and need not turn round by the obstacle
    let way = null;
    if (!s.acc && s.k !== 'wall' && s.yaw !== undefined) {
      const bx = s.x - Math.sin(s.yaw) * 0.45, bz = s.z - Math.cos(s.yaw) * 0.45;
      const by = this.groundNear(bx, bz, s.y, 0.3, 0.3);
      if (by !== null && Math.hypot(bx - fx, bz - fz) > 0.3 && this.clear(bx, by, bz, s.x, s.z, R)) {
        way = this.route(fx, fy, fz, bx, by, bz, R, a);
        if (way) way.push({ x: s.x, y: s.y, z: s.z });
      }
    }
    if (!way) way = this.route(fx, fy, fz, tx, ty, tz, R, a);
    if (!way) return false;
    for (const p of way) pts.push(p);
    if (endJump) pts.push(endJump);
    if (!pts.length) return false;
    this.leave(a);
    a.spot = null;
    a.goal = s;
    s.occ.push(a);       // (held for it while it is on its way)
    this.spook(s);
    a.path = pts; a.pi = 0; a.fast = fast; a.stuck = 0;
    a.st = 'walk';
    return true;
  }
  // a clear way on foot from (x0, z0) to (x1, z1): straight, or round the block's loop
  route(x0, y0, z0, x1, y1, z1, R, a) {
    if (this.clear(x0, y0, z0, x1, z1, R)) return [{ x: x1, y: y1, z: z1 }];
    const blk = a.home.blk;
    if (!blk || blk.type !== 'urban') return null;
    const L = this.loop(blk);
    const e0 = this.onLoop(L, x0, z0), e1 = this.onLoop(L, x1, z1);
    if (!this.clear(x0, y0, z0, e0.x, e0.z, R)) return null;
    const yEnd = this.groundNear(e1.x, e1.z, y1, 0.4, 0.6);
    if (yEnd === null || !this.clear(e1.x, yEnd, e1.z, x1, z1, R)) return null;
    // both ways round; the shorter one that is clear
    const n = L.length, tries = [];
    const fwd = [{ x: e0.x, z: e0.z }], bwd = [{ x: e0.x, z: e0.z }];
    if (!(e0.i === e1.i && e1.t >= e0.t)) { let i = e0.i; do { i = (i + 1) % n; fwd.push(L[i]); } while (i !== e1.i); }
    if (!(e0.i === e1.i && e1.t <= e0.t)) { let i = e0.i; bwd.push(L[i]); while (i !== (e1.i + 1) % n) { i = (i - 1 + n) % n; bwd.push(L[i]); } }
    for (const pts of [fwd, bwd]) {
      pts.push({ x: e1.x, z: e1.z });
      let len = 0; for (let k = 1; k < pts.length; k++) len += Math.hypot(pts[k].x - pts[k - 1].x, pts[k].z - pts[k - 1].z);
      tries.push([len, pts]);
    }
    tries.sort((p, q) => p[0] - q[0]);
    for (const [len, pts] of tries) {
      if (len > 70) continue;
      let ok = true, y = this.groundNear(e0.x, e0.z, y0, 0.4, 0.6) ?? y0;
      for (let k = 1; k < pts.length && ok; k++) {
        ok = this.clear(pts[k - 1].x, y, pts[k - 1].z, pts[k].x, pts[k].z, R);
        if (ok) { const g = this.groundNear(pts[k].x, pts[k].z, y, 0.4, 0.6); if (g === null) ok = false; else y = g; }
      }
      // (from where it is to the loop, along it, off it to the spot: every leg was checked)
      if (ok) { pts.push({ x: x1, y: y1, z: z1 }); return pts; }
    }
    return null;
  }
  // the walking loop round a block: along the pavement where there is one, else along the
  // lane's edge (4 corners)
  loop(blk) {
    let L = this.loops.get(blk.id);
    if (L) return L;
    const o = (k) => { const sw = blk.sw[k] || 0; return sw >= 1.4 ? sw * 0.55 : -0.5; };
    const n = o('n'), s = o('s'), w = o('w'), e = o('e');
    L = [{ x: blk.x0 + w, z: blk.z0 + n }, { x: blk.x1 - e, z: blk.z0 + n }, { x: blk.x1 - e, z: blk.z1 - s }, { x: blk.x0 + w, z: blk.z1 - s }];
    this.loops.set(blk.id, L);
    return L;
  }
  // the nearest point on the loop: { x, z, i } (on the side from corner i to i + 1)
  onLoop(L, x, z) {
    let best = null, bd = 1e9;
    for (let i = 0; i < L.length; i++) {
      const A = L[i], B = L[(i + 1) % L.length];
      const dx = B.x - A.x, dz = B.z - A.z, l2 = dx * dx + dz * dz || 1;
      const t = clamp(((x - A.x) * dx + (z - A.z) * dz) / l2, 0, 1);
      const px = A.x + dx * t, pz = A.z + dz * t, d = Math.hypot(px - x, pz - z);
      if (d < bd) { bd = d; best = { x: px, z: pz, i, t }; }
    }
    return best;
  }
  // can a body of radius R walk straight from (x0, z0) to (x1, z1)? (ground all the way, no
  // steps over 0.35 m, no water, nothing in the way)
  clear(x0, y0, z0, x1, z1, R) {
    // (samples closer than the body's width: a thin pole cannot slip between two of them)
    const d = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.max(1, Math.ceil(d / Math.min(0.45, R.r * 1.5)));
    let y = y0;
    for (let k = 1; k <= n; k++) {
      const t = k / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      const g = this.groundNear(x, z, y, 0.36, 0.36);
      if (g === null || !this.roomAt(x, g, z, R.r, R.h)) return false;
      y = g;
    }
    return true;
  }

  walk(a, dt) {
    const p = a.path[a.pi];
    const cat = a.sp === 'cat';
    if (p.jump) {
      // crouch, leap in an arc, land
      if (!a.jump) a.jump = { t: 0, x0: a.x, y0: a.y, z0: a.z, d: 0.22 + Math.min(0.35, Math.hypot(p.x - a.x, p.z - a.z) * 0.3 + Math.abs(p.y - a.y) * 0.18) };
      const J = a.jump;
      J.t += dt;
      const want = Math.atan2(p.x - J.x0, p.z - J.z0);
      a.yaw += wrapA(want - a.yaw) * Math.min(1, dt * 10);
      a.st = J.t < 0.22 ? 'crouch' : 'jump';
      a.jumpUp = p.y > J.y0 + 0.05; a.jumpDown = p.y < J.y0 - 0.05;
      if (J.t >= 0.22) {
        const u = Math.min(1, (J.t - 0.22) / J.d);
        a.x = J.x0 + (p.x - J.x0) * u; a.z = J.z0 + (p.z - J.z0) * u;
        a.y = J.y0 + (p.y - J.y0) * u + Math.sin(u * Math.PI) * (0.18 + Math.max(0, p.y - J.y0) * 0.25);
        if (u >= 1) { a.y = p.y; a.jump = null; a.pi++; }
      }
    } else {
      const dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz);
      const want = Math.atan2(dx, dz), turn = wrapA(want - a.yaw);
      a.yaw += clamp(turn, -dt * 4, dt * 4);
      const base = cat ? (a.fast ? 1.9 : 0.5) : (a.fast ? 2.2 : 0.95);
      const v = base * clamp(1 - Math.abs(turn) / 1.6, 0.15, 1) * (this.env.rain > 0.25 ? 1.35 : 1);
      a.speed = v;
      // someone in the way (the player, a person, another animal): round them where there is
      // room, else wait for them to go by
      const bodyR = (cat ? 0.17 : 0.24) * a.scale;
      let yawStep = a.yaw;
      const by = this.blockedBy(a, a.x + Math.sin(a.yaw) * Math.max(0.12, v * dt), a.z + Math.cos(a.yaw) * Math.max(0.12, v * dt), bodyR);
      if (by) {
        const sd = (by.x - a.x) * Math.cos(a.yaw) - (by.z - a.z) * Math.sin(a.yaw) > 0 ? -1 : 1;
        let found = false;
        for (const da of [0.75 * sd, 1.35 * sd, -0.75 * sd, -1.35 * sd]) {
          const yy = a.yaw + da, mx = a.x + Math.sin(yy) * Math.max(0.12, v * dt), mz = a.z + Math.cos(yy) * Math.max(0.12, v * dt);
          if (this.blockedBy(a, mx, mz, bodyR)) continue;
          const g2 = this.groundNear(mx, mz, a.y, 0.36, 0.4);
          if (g2 === null || !this.roomAt(mx, g2, mz, ROOM[a.sp].r * 0.9, ROOM[a.sp].h)) continue;
          yawStep = yy; found = true; break;
        }
        if (!found) {
          a.speed = 0; a.vx = a.vz = 0; a.st = 'stand';
          a.waitB = (a.waitB || 0) + dt;
          if (a.waitB > 3.5) { a.waitB = 0; this.abort(a); }
          return;
        }
        a.yaw += wrapA(yawStep - a.yaw) * Math.min(1, dt * 6);
      }
      a.waitB = 0;
      if (d < 0.08 + v * dt) { a.x = p.x; a.z = p.z; if (p.y !== undefined) a.y = this.groundNear(a.x, a.z, a.y, 0.4, 0.6) ?? a.y; a.pi++; }
      else {
        const nx = a.x + Math.sin(yawStep) * v * dt, nz = a.z + Math.cos(yawStep) * v * dt;
        const g = this.groundNear(nx, nz, a.y, 0.36, 0.4);
        const R = ROOM[a.sp], nose = BODY[a.sp].pts[0] * a.scale;
        const hx = nx + Math.sin(a.yaw) * nose, hz = nz + Math.cos(a.yaw) * nose;
        const gh = g === null ? null : this.groundNear(hx, hz, g, 0.36, 0.4);
        if (g === null || !this.roomAt(nx, g, nz, R.r * 0.9, R.h) || (gh !== null && !this.roomAt(hx, gh, hz, BODY[a.sp].r, R.h * 0.8))) {
          a.stuck += dt;
          if (a.stuck > 1.2) { this.abort(a); return; }
        } else {
          a.vx = (nx - a.x) / dt; a.vz = (nz - a.z) / dt;
          a.x = nx; a.z = nz; a.y = ease(a.y, g, Math.min(1, dt * 14));
          a.stuck = Math.max(0, a.stuck - dt);
          a.phase = (a.phase || 0) + v * dt / (cat ? 0.34 : 0.5) * TAU;
        }
        a.st = 'walk';
      }
    }
    if (a.pi >= a.path.length) {
      const s = a.goal;
      a.path = null; a.goal = null; a.speed = 0; a.vx = a.vz = 0;
      if (s && !s.gone) {
        const i = s.occ.indexOf(a); if (i >= 0) s.occ.splice(i, 1);
        this.claim(a, s);
        a.turnTo = s.k === 'wall' ? null : s.yaw;
        if (s.k === 'wall') { const al = s.ax ? Math.PI / 2 : 0; a.turnTo = al + (Math.abs(wrapA(a.yaw - al)) > Math.PI / 2 ? Math.PI : 0) + (s.across && rnd(a) < 0.4 ? Math.PI / 2 : 0); }
        a.st = 'stand'; a.t = 0.6 + rnd(a) * 1.5;
        if (a.fast) { a.t += 2; a.fast = false; }
      } else { a.st = 'stand'; a.t = 1; a.spot = null; }
    }
  }
  abort(a) {
    if (a.goal) { const i = a.goal.occ.indexOf(a); if (i >= 0) a.goal.occ.splice(i, 1); }
    a.path = null; a.goal = null; a.jump = null; a.fast = false;
    a.st = 'stand'; a.t = 1 + rnd(a) * 2; a.want = true; a.speed = 0;
    if (!this.fits(a.sp, a.x, a.y + 0.02, a.z, a.yaw)) { const y = this.fitYaw(a.sp, a.x, a.y + 0.02, a.z, a.yaw + Math.PI); if (y !== null) a.turnTo = wrapA(y); }
  }
  // turn on the spot (to a spot's facing, or to watch something)
  turn(a, dt) {
    if (a.turnTo === null || a.turnTo === undefined) return;
    const d = wrapA(a.turnTo - a.yaw), sg = d >= 0 ? 1 : -1;
    if (Math.abs(d) < 0.04) { a.yaw = a.turnTo; a.turnTo = null; a.turning = 0; a.turnDir = 0; return; }
    if (!a.turnDir) {
      // the way round with room for the whole body all the way (by a wall, in a corner); if
      // neither has, it stays as it is
      // (already in something: the way round that passes through least, to get out of it)
      const stuck = !this.fits(a.sp, a.x, a.y + 0.02, a.z, a.yaw);
      let bestBad = 1e9;
      for (const dir of [sg, -sg]) {
        const total = dir === sg ? Math.abs(d) : TAU - Math.abs(d);
        let bad = 0;
        for (let t = 0.3; t < total && (stuck || !bad); t += 0.3) if (!this.fits(a.sp, a.x, a.y + 0.02, a.z, a.yaw + dir * t)) bad++;
        if (!bad) { a.turnDir = dir; break; }
        if (stuck && bad < bestBad) { bestBad = bad; a.turnDir = dir; }
      }
      if (!a.turnDir) { a.turnTo = null; a.turning = 0; return; }
    }
    const rem = a.turnDir === sg ? Math.abs(d) : TAU - Math.abs(d);
    const step = Math.min(rem, dt * 1.8);
    a.yaw = wrapA(a.yaw + a.turnDir * step);
    a.turning = a.turnDir * step / dt;
    a.phase = (a.phase || 0) + step * 0.9;
    if (rem - step < 0.04) { a.yaw = a.turnTo; a.turnTo = null; a.turning = 0; a.turnDir = 0; }
  }

  // ------------------------------------------------------------------ birds
  // a free place for bird b on spot s: { s, u } along a wire / ledge / wall / rail, { s } on a
  // top, { s, gx, gz } on open ground round the spot; null if there is none
  seatOn(b, s, det = false) {
    if (!s || s.gone) return null;
    if (s.occ.length) return null;                          // a cat or a dog is there
    const B = s.birds || (s.birds = []);
    const r = (k) => (det ? hashF(b.seed, s.id, k) : rnd(b));
    if (s.k === 'top') return B.length && !B.includes(b) ? null : { s, u: 0 };
    if (s.k === 'tree') {
      if (B.length >= 4) return null;
      for (let k = 0; k < 6; k++) {
        const ang = r(k) * TAU, d = r(k + 9) * 0.3 * s.rx, gx = Math.sin(ang) * d, gz = Math.cos(ang) * d;
        let ok = this.roomAt(s.x + gx, s.y - 0.35 * (d / s.rx) * s.ry - 0.05, s.z + gz, 0.08, 0.25);
        for (const o of B) { const q = o.goal && o.goal.s === s ? o.goal : o.seat; if (o !== b && q && Math.hypot((q.gx || 0) - gx, (q.gz || 0) - gz) < GAP[o.f.kind] * 1.5) { ok = false; break; } }
        if (ok) return { s, u: 0, gx, gz };
      }
      return null;
    }
    if (LINEAR_KINDS[s.k]) {
      const wire = s.k === 'wire', kind = b.f.kind;
      const lo = wire ? 0.15 : -s.half, hi = wire ? 0.85 : s.half;
      const gap = wire ? GAP[kind] / s.len : GAP[kind];
      if (wire && B.length >= Math.floor(s.len * 0.7 / GAP[kind])) return null;
      for (let k = 0; k < 6; k++) {
        const u = lo + r(k) * (hi - lo);
        let ok = true;
        for (const o of B) if (o !== b && Math.abs(this.uOn(o, s) - u) < Math.max(gap, wire ? GAP[o.f.kind] / s.len : GAP[o.f.kind])) { ok = false; break; }
        if (!ok) continue;
        if (!wire) {
          const x = s.x + s.ax * u, z = s.z + s.az * u;
          if (this.col.ceilingAt(x, z, s.y + 0.02, 0.08) < s.y + 0.4 || this.col.groundAt(x, z, s.y + 0.1) < s.y - 0.05) continue;
        } else {
          // (where a wire runs into a facade, a sign or an awning there is no room to sit)
          const P = s.pts, f = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), t = f - i;
          const x = P[i][0] + (P[i + 1][0] - P[i][0]) * t, y = P[i][1] + (P[i + 1][1] - P[i][1]) * t, z = P[i][2] + (P[i + 1][2] - P[i][2]) * t;
          if (!this.roomAt(x, y - 0.02, z, 0.07, 0.2)) continue;
        }
        return { s, u };
      }
      return null;
    }
    if (GROUND_KINDS[s.k]) {
      if (B.length >= 10) return null;
      for (let k = 0; k < 6; k++) {
        const ang = r(k) * TAU, rr = 0.25 + r(k + 9) * 2.2;
        const x = s.x + Math.sin(ang) * rr, z = s.z + Math.cos(ang) * rr;
        const g = this.groundNear(x, z, s.y, 0.25, 0.3);
        if (g === null || !this.roomAt(x, g, z, 0.09, 0.22)) continue;
        let ok = true;
        for (const o of B) { const q = o.goal && o.goal.s === s ? o.goal : o.seat; if (o !== b && q && Math.hypot((q.gx || 0) - (x - s.x), (q.gz || 0) - (z - s.z)) < 0.35) { ok = false; break; } }
        if (ok) return { s, u: 0, gx: x - s.x, gz: z - s.z };
      }
    }
    return null;
  }
  uOn(o, s) { return o.goal && o.goal.s === s ? o.goal.u : o.seat && o.seat.s === s ? o.seat.u : -99; }
  // where a seat puts the bird: x, y, z and the way it faces
  seatPos(b, q, out) {
    const s = q.s;
    out.yaw = s.yaw;
    if (s.k === 'wire') {
      const P = s.pts, f = q.u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), k = f - i;
      out.x = P[i][0] + (P[i + 1][0] - P[i][0]) * k; out.y = P[i][1] + (P[i + 1][1] - P[i][1]) * k + 0.012; out.z = P[i][2] + (P[i + 1][2] - P[i][2]) * k;
      out.yaw = s.yaw + (hashF(b.seed, s.id, 5) < 0.5 ? Math.PI / 2 : -Math.PI / 2);
    } else if (LINEAR_KINDS[s.k]) {
      out.x = s.x + s.ax * q.u; out.z = s.z + s.az * q.u; out.y = s.y;
      out.yaw = this.outward(s) + (hashF(b.seed, s.id, 6) - 0.5) * 0.8;
    } else if (s.k === 'tree') {
      // a little down from the crown's top, in the leaves
      const d = Math.hypot(q.gx, q.gz);
      out.x = s.x + q.gx; out.z = s.z + q.gz; out.y = s.y - 0.35 * (d / s.rx) * s.ry - 0.03;
      out.yaw = hashF(b.seed, s.id, 7) * TAU;
    } else if (GROUND_KINDS[s.k]) {
      out.x = s.x + q.gx; out.z = s.z + q.gz;
      out.y = this.groundNear(out.x, out.z, s.y, 0.25, 0.3) ?? s.y;
      out.yaw = hashF(b.seed, s.id, 7) * TAU;
    } else { out.x = s.x; out.y = s.y; out.z = s.z; out.yaw = hashF(b.seed, s.id, 8) * TAU; }
    return out;
  }
  // which way off a ledge is out over the drop (birds sit facing it)
  outward(s) {
    if (s.out !== undefined) return s.out;
    const px = s.az, pz = -s.ax, col = this.col;
    const g1 = col.groundAt(s.x + px * 0.7, s.z + pz * 0.7, s.y - 0.05), g2 = col.groundAt(s.x - px * 0.7, s.z - pz * 0.7, s.y - 0.05);
    s.out = g1 <= g2 ? Math.atan2(px, pz) : Math.atan2(-px, -pz);
    return s.out;
  }
  sit(b, q) {
    this.unseat(b);
    b.seat = q;
    b.seatKey = { cell: q.s.cell, id: q.s.id };
    b.lastU = q.u; b.lastGx = q.gx; b.lastGz = q.gz;
    const B = q.s.birds || (q.s.birds = []);
    if (!B.includes(b)) B.push(b);
    const p = this.seatPos(b, q, this._sp || (this._sp = {}));
    b.x = p.x; b.y = p.y; b.z = p.z; b.yaw = b.yawT = p.yaw;
    b.st = GROUND_KINDS[q.s.k] ? 'ground' : 'perch';
    b.t = 0;
  }
  // off its seat (its key is kept, to come back to)
  unseat(b) {
    const q = b.seat;
    if (q && q.s.birds && !(b.goal && b.goal.s === q.s)) { const i = q.s.birds.indexOf(b); if (i >= 0) q.s.birds.splice(i, 1); }
    b.seat = null;
  }


  // a place for the flock to go: what its kind likes at this hour, near its home
  pickSite(f, night, away = null, det = false, ground = true) {
    const L = BIRD_LIKES[f.kind][night ? 'night' : 'day'], rain = this.env.rain > 0.25;
    const list = this.near(f.home.cx, f.home.cz, f.home.r + 30, C_PERCH | C_GROUND, this._l2 || (this._l2 = []));
    const slot = Math.floor(this.env.hour / 3);
    let best = null, bw = 0;
    for (const s of list) {
      let w = L[s.k];
      if (!w || s.occ.length || (!ground && GROUND_KINDS[s.k])) continue;
      if (rain) w *= GROUND_KINDS[s.k] ? 0.15 : s.roof ? 2 : 1;
      if (away) {
        const dx = s.x - away.x, dz = s.z - away.z, d = Math.hypot(dx, dz);
        if (d < 12) continue;
        const ox = f.cx - away.x, oz = f.cz - away.z;
        if ((dx * ox + dz * oz) < 0) w *= 0.2;
      }
      w *= 0.15 + (det ? hashF(f.seed, s.id, slot) : rnd(f));
      if (w > bw) { bw = w; best = s; }
    }
    return best;
  }
  // seats for some of the flock's birds at a site (or the spots of its kind next to it)
  seatsAt(birds, site, det) {
    const out = [];
    let near = null;
    for (const b of birds) {
      let q = this.seatOn(b, site, det);
      if (!q) {
        if (!near) {
          // the places round the site its kind likes now, the same sort of place first
          const L = BIRD_LIKES[b.f.kind][this.env.birdAwake ? 'day' : 'night'];
          const same = (s) => s.k === site.k || (LINEAR_KINDS[s.k] && LINEAR_KINDS[site.k]) || (GROUND_KINDS[s.k] && GROUND_KINDS[site.k]);
          const cost = (s) => Math.hypot(s.x - site.x, s.z - site.z) + (same(s) ? 0 : 8);
          near = this.near(site.x, site.z, 16, C_PERCH | C_GROUND, []).filter((s) => s !== site && L[s.k]);
          near.sort((p, q2) => cost(p) - cost(q2));
        }
        for (const s of near) { q = this.seatOn(b, s, det); if (q) break; }
      }
      out.push(q);
      // (held for it at once, so the next bird gets another place)
      if (q) { b.goal = q; const B = q.s.birds || (q.s.birds = []); if (!B.includes(b)) B.push(b); }
    }
    return out;
  }

  wakeFlock(f) {
    const B = BIRDS[f.kind];
    if (!f.birds) {
      f.birds = [];
      for (let i = 0; i < f.n; i++) {
        const sd = hashInt(f.seed, 101, i);
        f.birds.push({ f, i, seed: sd, rs: sd | 1, coat: pickCoat(B.coats, hashF(sd, 1)).c, sc: B.size * (0.9 + hashF(sd, 2) * 0.2), x: f.home.cx, y: 0, z: f.home.cz, yaw: 0, yawT: 0, st: 'gone', t: 0, seat: null, seatKey: null, goal: null, fl: null, ph: hashF(sd, 3) * TAU, amp: 1, P: null });
      }
    }
    const night = !this.env.birdAwake;
    const need = [];
    for (const b of f.birds) {
      const s = b.seatKey ? this.find(b.seatKey) : null;
      const q = s ? { s, u: b.lastU || 0, gx: b.lastGx || 0, gz: b.lastGz || 0 } : null;
      if (q && !s.occ.length && (s.k !== 'top' || !(s.birds && s.birds.length))) { this.sit(b, q); b.st = night && b.st === 'perch' ? 'sleep' : b.st; }
      else need.push(b);
    }
    if (need.length) {
      // the first time (or its places are gone): where its routine has it at this hour
      const site = this.pickSite(f, night, null, true, !night);
      if (!site) { for (const b of need) { this.unseat(b); b.st = 'gone'; } if (need.length === f.birds.length) return false; }
      else {
        const seats = this.seatsAt(need, site, true);
        need.forEach((b, i) => { const q = seats[i]; b.goal = null; if (q) { this.sit(b, q); if (night && b.st === 'perch') b.st = 'sleep'; } else { this.unseat(b); b.st = 'gone'; } });
        if (need.length === f.birds.length && !seats.some((q) => q)) return false;
      }
    }
    f.active = true;
    f.decideT = 8 + rnd(f) * 30;
    this.flockCentre(f);
    return true;
  }
  flockCentre(f) {
    let x = 0, z = 0, n = 0;
    for (const b of f.birds) if (b.st !== 'gone') { x += b.x; z += b.z; n++; }
    f.cx = n ? x / n : f.home.cx; f.cz = n ? z / n : f.home.cz;
  }

  stepFlock(f, dt) {
    const E = this.env, kind = f.kind, night = !E.birdAwake;
    f.decideT -= dt;
    let flying = 0, ground = 0;
    for (const b of f.birds) {
      if (b.st === 'gone') continue;
      if (b.st === 'fly') { this.fly(b, dt); flying++; continue; }
      if (b.wait !== undefined) {
        b.wait -= dt;
        if (b.wait <= 0 && this.canThink()) { b.wait = undefined; const q = b.goal; if (q && !q.s.gone && this.flyTo(b, q)) { flying++; continue; } this.dropGoal(b); if (!b.seat) { b.st = 'gone'; continue; } }
      }
      if (b.st === 'ground') ground++;
      // too close: off it goes, and the birds round it with it
      const th = this.threat(b.x, b.y, b.z, SHY[kind] * 2.4);
      if (th && b.wait === undefined) {
        const t = th.t, lim = SHY[kind] * (t.v > 3 || t.car ? 1.6 : 1);
        if (th.d < lim && this.canThink()) { this.scatter(f, b, t); break; }
        if (b.st === 'ground' && th.d < lim * 1.5 && !b.walk) this.stepAway(b, t);
      }
      this.idleBird(b, dt, night);
    }
    f.flying = flying;
    this.flockCentre(f);
    if (f.decideT > 0 || flying || !this.canThink()) return;
    f.decideT = night ? 150 + rnd(f) * 200 : (25 + rnd(f) * 50) * (E.rain > 0.25 ? 1.6 : 1);
    // (the ones without a place come back with the flock, flying in from further off)
    const seated = f.birds.filter((b) => b.wait === undefined);
    if (!seated.length) return;
    // dusk: off the ground and up to a roost; by day: sometimes all of them somewhere else,
    // sometimes one of them to another place nearby
    const r = rnd(f);
    if ((night && ground) || (!night && r < 0.4)) this.move(f, seated, this.pickSite(f, night, null, false, !night), 1.4);
    else if (!night && r < 0.7) {
      const b = seated[Math.floor(rnd(f) * seated.length)];
      const list = this.near(b.x, b.z, 16, C_PERCH | C_GROUND, this._l2 || (this._l2 = []));
      const L = BIRD_LIKES[kind].day, c = [];
      for (const s of list) if (L[s.k] && s !== (b.seat && b.seat.s)) c.push(s);
      if (c.length) this.move(f, [b], c[Math.floor(rnd(f) * c.length)], 0);
    }
  }
  // birds off to a site, one after another
  move(f, birds, site, spread) {
    if (!site) return;
    for (const b of birds) this.dropGoal(b);
    const seats = this.seatsAt(birds, site, false);
    birds.forEach((b, i) => {
      if (!seats[i]) return;
      if (b.st === 'gone') {
        const a = rnd(b) * TAU, d = 25 + rnd(b) * 15;
        b.x = site.x + Math.sin(a) * d; b.z = site.z + Math.cos(a) * d;
        b.y = Math.max(site.y, this.col.groundAt(b.x, b.z, 400)) + 10 + rnd(b) * 6;
        b.st = 'perch';
      }
      b.wait = rnd(b) * spread;
    });
  }
  dropGoal(b) {
    const q = b.goal;
    if (q && q.s.birds && !(b.seat && b.seat.s === q.s)) { const i = q.s.birds.indexOf(b); if (i >= 0) q.s.birds.splice(i, 1); }
    b.goal = null;
    b.wait = undefined;
  }
  // startled: the birds near b take off for somewhere away from the threat
  scatter(f, b0, t) {
    const group = f.birds.filter((b) => b.st !== 'gone' && b.st !== 'fly' && Math.hypot(b.x - b0.x, b.z - b0.z) < 7 && Math.abs(b.y - b0.y) < 3);
    const site = this.pickSite(f, !this.env.birdAwake, t, false, false) || this.pickSite(f, true, t, false, false);
    if (!site) return;
    for (const b of group) this.dropGoal(b);
    const seats = this.seatsAt(group, site, false);
    let first = true;
    group.forEach((b, i) => {
      if (!seats[i]) return;
      if (first) { first = false; if (!this.flyTo(b, b.goal)) this.dropGoal(b); } else b.wait = 0.05 + rnd(b) * 0.5;
    });
    this.emit('flap', b0, { n: group.length, kind: f.kind });
    if (rnd(f) < 0.4) this.emit(f.kind === 'pigeon' ? 'flap' : f.kind === 'crow' ? 'caw' : f.kind === 'gull' ? 'gull' : 'chirp', b0, { n: 2 });
  }
  // a pigeon walks off from someone coming closer, before it would fly
  stepAway(b, t) {
    const q = b.seat;
    if (!q || !GROUND_KINDS[q.s.k]) return;
    const dx = b.x - t.x, dz = b.z - t.z, d = Math.hypot(dx, dz) || 1;
    const x = b.x + dx / d * 1.2, z = b.z + dz / d * 1.2;
    if (Math.hypot(x - q.s.x, z - q.s.z) > 3.2) return;
    if (!this.clear(b.x, b.y, b.z, x, z, BIRD_ROOM)) return;
    b.walk = { x, z, fast: true };
  }

  // fly from where it is to its reserved seat: a curve high enough to clear the roofs on the
  // way, checked against the colliders (false: no way found)
  flyTo(b, q) {
    const to = this.seatPos(b, q, {});
    const col = this.col, kind = b.f.kind;
    const x0 = b.x, y0 = b.y, z0 = b.z, dx = to.x - x0, dz = to.z - z0, d = Math.hypot(dx, dz);
    if (d < 0.2 && Math.abs(to.y - y0) < 0.2) { this.unseat(b); this.sit(b, q); b.goal = null; return true; }
    let top = Math.max(y0, to.y);
    const n = Math.max(2, Math.ceil(d / 3));
    for (let k = 1; k < n; k++) top = Math.max(top, col.groundAt(x0 + dx * k / n, z0 + dz * k / n, 400));
    let H = d < 5 ? Math.max(top + 0.6, Math.max(y0, to.y) + 0.4 + d * 0.15) : top + 1.5 + d * 0.06;
    for (let tries = 0; tries < 3; tries++, H += 6) {
      const F = { x0, y0, z0, x1: x0 + dx * 0.2, y1: H + (H - y0) * 0.2, z1: z0 + dz * 0.2, x2: to.x - dx * 0.2, y2: H + (H - to.y) * 0.2, z2: to.z - dz * 0.2, x3: to.x, y3: to.y, z3: to.z, t: 0, T: 1, yaw: to.yaw };
      // the way, sampled; the first and last bits are next to the perches themselves
      let len = 0, px = x0, py = y0, pz = z0, ok = true;
      // (samples every ~0.35 m with a box taller than that: no slab or sign slips between two)
      const m = Math.max(6, Math.ceil((d + 2 * (H - Math.min(y0, to.y))) / 0.35));
      const p = this._bp || (this._bp = {});
      for (let k = 1; k <= m; k++) {
        this.bez(F, k / m, p);
        len += Math.hypot(p.x - px, p.y - py, p.z - pz);
        px = p.x; py = p.y; pz = p.z;
        if (k < m - 1 && Math.hypot(p.x - x0, p.y - y0, p.z - z0) > 0.5 && Math.hypot(p.x - to.x, p.y - to.y, p.z - to.z) > 0.5 && !this.roomAt(p.x, p.y - 0.25, p.z, 0.15, 0.5)) { ok = false; break; }
      }
      if (!ok) continue;
      const B = BIRDS[kind];
      F.T = len / (d < 5 ? Math.min(B.speed, 2.2 + d * 0.6) : B.speed) + 0.25;
      // off its old seat (the new one is held for it)
      const old = b.seat;
      if (old) { if (old.s.birds && old.s !== q.s) { const i = old.s.birds.indexOf(b); if (i >= 0) old.s.birds.splice(i, 1); } }
      b.seat = null;
      b.goal = q;
      b.fl = F; b.st = 'fly'; b.walk = null; b.vx = b.vy = b.vz = 0; b.roll = 0;
      if (b.y - (this.groundNear(b.x, b.z, b.y, 0.2, 0.3) ?? -99) < 0.2 && rnd(b) < 0.35) this.emit('flap', b, { n: 1, kind });
      return true;
    }
    return false;
  }
  bez(F, u, o) {
    const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
    o.x = a * F.x0 + b * F.x1 + c * F.x2 + d * F.x3;
    o.y = a * F.y0 + b * F.y1 + c * F.y2 + d * F.y3;
    o.z = a * F.z0 + b * F.z1 + c * F.z2 + d * F.z3;
    return o;
  }
  fly(b, dt) {
    const F = b.fl;
    F.t += dt;
    const s = clamp(F.t / F.T, 0, 1), u = s * 0.35 + smooth(s) * 0.65;
    const p = this.bez(F, u, this._fp || (this._fp = {}));
    const ddt = Math.max(dt, 1e-3);
    b.vx = (p.x - b.x) / ddt; b.vy = (p.y - b.y) / ddt; b.vz = (p.z - b.z) / ddt;
    b.x = p.x; b.y = p.y; b.z = p.z;
    b.fs = s;
    const vh = Math.hypot(b.vx, b.vz);
    if (vh > 0.4 && s < 0.9) {
      const want = Math.atan2(b.vx, b.vz), turn = wrapA(want - b.yaw);
      b.yaw += turn * Math.min(1, dt * 6);
      b.roll = ease(b.roll || 0, clamp(-turn * 1.5, -0.6, 0.6), Math.min(1, dt * 4));
    } else { b.yaw += wrapA(F.yaw - b.yaw) * Math.min(1, dt * 5); b.roll = ease(b.roll || 0, 0, Math.min(1, dt * 4)); }
    if (s >= 1) this.land(b);
  }
  // down on its seat (at once, if it was still in the air when the flock was left)
  land(b) {
    const q = b.goal;
    b.fl = null; b.goal = null; b.vx = b.vy = b.vz = 0; b.roll = 0;
    if (!q || q.s.gone) { b.st = 'gone'; b.seat = null; return; }
    this.sit(b, q);
    b.flare = 0.35;
    if (!this.env.birdAwake && b.st === 'perch') b.st = 'sleep';
  }
  // a bird on its seat: looks round, preens, shuffles along, pecks and potters about on the
  // ground; asleep at night
  idleBird(b, dt, night) {
    if (b.flare > 0) b.flare -= dt;
    if (b.st === 'perch' && night) { b.st = 'sleep'; }
    else if (b.st === 'sleep' && !night) b.st = 'perch';
    b.turnT = (b.turnT === undefined ? rnd(b) * 3 : b.turnT) - dt;
    const q = b.seat;
    if (!q) return;
    if (b.turnT <= 0) {
      b.turnT = b.st === 'sleep' ? 30 + rnd(b) * 60 : 1 + rnd(b) * 4;
      const base = this.seatPos(b, q, this._sp || (this._sp = {})).yaw;
      if (b.st !== 'ground') {
        if ((q.s.k === 'wire' && rnd(b) < 0.1) || (q.s.k === 'top' && rnd(b) < 0.3)) b.flip = !b.flip;
        b.yawT = base + (b.flip ? Math.PI : 0) + (rnd(b) - 0.5) * (q.s.k === 'wire' ? 0.3 : 0.9);
      } else if (!b.walk) b.yawT += (rnd(b) - 0.5) * 1.2;
      if (b.st === 'perch' && !b.preen && rnd(b) < 0.08) b.preen = 1.5 + rnd(b) * 2.5;
    }
    if (b.preen > 0) { b.preen -= dt; if (b.preen <= 0) b.preen = 0; }
    if (b.st === 'ground') {
      // forage: a few steps, then pecking
      if (b.walk) {
        const W = b.walk, dx = W.x - b.x, dz = W.z - b.z, d = Math.hypot(dx, dz);
        const kind = b.f.kind, v = (kind === 'sparrow' ? 0.8 : kind === 'crow' ? 0.65 : 0.45) * (W.fast ? 2 : 1);
        b.yawT = Math.atan2(dx, dz);
        if (d < v * dt + 0.02) { b.walk = null; b.peckT = 0.4 + rnd(b) * 1.5; if (b.seat) { b.seat.gx = b.x - b.seat.s.x; b.seat.gz = b.z - b.seat.s.z; b.lastGx = b.seat.gx; b.lastGz = b.seat.gz; } }
        else {
          const hop = kind === 'sparrow';
          b.wph = (b.wph || 0) + dt * (hop ? 9 : 8) * (W.fast ? 1.5 : 1);
          const go = hop ? (Math.sin(b.wph) > 0 ? 1.8 : 0.1) : 1;
          b.x += dx / d * v * dt * go; b.z += dz / d * v * dt * go;
          const g = this.groundNear(b.x, b.z, b.y, 0.25, 0.3);
          if (g !== null) b.y = g;
        }
      } else {
        b.peckT = (b.peckT || 0) - dt;
        if (b.peckT <= 0 && rnd(b) < dt * 0.6) {
          // somewhere else on the patch (checked: ground, nothing in the way)
          const s = q.s, ang = rnd(b) * TAU, rr = 0.3 + rnd(b) * 2.4;
          const x = s.x + Math.sin(ang) * rr, z = s.z + Math.cos(ang) * rr;
          const g = this.groundNear(x, z, s.y, 0.25, 0.3);
          if (g !== null && Math.abs(g - b.y) < 0.25 && this.clear(b.x, b.y, b.z, x, z, BIRD_ROOM)) b.walk = { x, z, fast: false };
        }
      }
    }
    b.yaw += wrapA(b.yawT - b.yaw) * Math.min(1, dt * (b.st === 'ground' ? 8 : 3));
  }
  // a cat or dog coming to a spot sends the birds on it off
  spook(s) {
    if (!s.birds || !s.birds.length) return;
    const b0 = s.birds.find((b) => b.seat && b.seat.s === s);
    if (b0) this.scatter(b0.f, b0, { x: s.x, y: s.y, z: s.z, v: 1 });
  }

  // ------------------------------------------------------------------ sounds
  // queue a sound for the audio (rate limited, and only near the camera)
  emit(type, o, extra) {
    const P = this.camPos();
    if (Math.hypot(o.x - P.x, o.z - P.z) > S_RANGE[type]) return;
    const T = this.soundT;
    if (T[type] > 0 || (type !== 'flap' && T.any > 0)) return;
    T[type] = S_GAP[type] * (0.7 + Math.random() * 0.6);
    if (type !== 'flap') T.any = 0.7;
    const e = { type, x: o.x, y: o.y + 0.2, z: o.z };
    if (extra) Object.assign(e, extra);
    this.sounds.push(e);
  }
  soundsUpdate(dt) {
    const T = this.soundT;
    for (const k in T) if (T[k] > 0) T[k] -= dt;
    if (this.sounds.length > 12) this.sounds.splice(0, this.sounds.length - 12);
    const E = this.env;
    if (!E.birdAwake) return;
    const wet = E.rain > 0.25 ? 0.3 : 1;
    // calls from the flocks round the camera: now and then, not in a loop
    for (const f of this.active) {
      if (!f.birds || f.dist > 140) continue;
      const rate = CALL_RATE[f.kind] * wet;
      if (rnd(f) >= dt * rate) continue;
      const b = f.birds[Math.floor(rnd(f) * f.birds.length)];
      if (b.st === 'gone' || b.st === 'sleep') continue;
      if (f.kind === 'pigeon' && b.st === 'fly') continue;
      this.emit(CALL[f.kind], b, { n: f.kind === 'crow' ? 2 + Math.floor(rnd(f) * 3) : f.kind === 'gull' ? 2 + Math.floor(rnd(f) * 2) : 3 + Math.floor(rnd(f) * 4) });
    }
  }

  // ------------------------------------------------------------------ drawing
  initMeshes() {
    this.frustum = new THREE.Frustum(); this._pm = new THREE.Matrix4();
    const scene = this.g.scene;
    if (!scene) { this.M = null; return; }
    const G = animalGeoms(), mat = animalMaterial(makeCityMaterial);
    this.group = new THREE.Group();
    this.group.name = 'wildlife';
    this.group.matrixAutoUpdate = false;
    const mk = (geom, n, cast) => {
      const m = partMesh(geom, mat, n);
      m.castShadow = cast; m.receiveShadow = true;
      m.layers.enable(LAYER_REFLECT);
      this.group.add(m);
      return m;
    };
    const quad = (G2, n) => ({ body: mk(G2.body, n, true), head: mk(G2.head, n, true), tail0: mk(G2.tail0, n, false), tail1: mk(G2.tail1, n, false), leg: mk(G2.leg, n * 4, true) });
    this.M = { cat: quad(G.cat, CAP.cat), dog: quad(G.dog, CAP.dog), bird: { body: mk(G.bird.body, CAP.bird, false), wing: mk(G.bird.wing, CAP.bird, false), wing2: mk(G.bird.wing2, CAP.bird, false) } };
    scene.add(this.group);
    this.n = { cat: 0, dog: 0, bird: 0 };
  }

  present(cam) {
    if (!this.M) return;
    const t0 = performance.now();
    const dt = Math.min(0.1, this.dtP || 0.016);
    this._pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this._pm);
    const P = cam.position, F = this.frustum, sph = this._sph || (this._sph = new THREE.Sphere());
    const n = this.n;
    n.cat = n.dog = n.bird = 0;
    const birds = this._vb || (this._vb = []);
    birds.length = 0;
    for (const o of this.active) {
      if (o.birds) {
        if (o.dist > 170) continue;
        const R = BIRD_DRAW[o.kind];
        for (const b of o.birds) {
          if (b.st === 'gone') continue;
          const d = Math.hypot(b.x - P.x, b.y - P.y, b.z - P.z);
          if (d > R * (b.st === 'fly' ? 1.3 : 1)) continue;
          sph.center.set(b.x, b.y + 0.08, b.z); sph.radius = 0.35 * b.sc;
          if (!F.intersectsSphere(sph)) continue;
          b.dCam = d;
          birds.push(b);
        }
        continue;
      }
      const sp = o.sp;
      if (n[sp] >= CAP[sp]) continue;
      const d = Math.hypot(o.x - P.x, o.y - P.y, o.z - P.z);
      if (d > DRAW_R[sp]) continue;
      sph.center.set(o.x, o.y + 0.2 * o.scale, o.z); sph.radius = 0.5 * o.scale * (sp === 'dog' ? 1.5 : 1);
      if (!F.intersectsSphere(sph)) continue;
      // (posed afresh after a while out of sight)
      this.poseQuad(o, this.frame - (o.seenF || -99) > 20 ? 1 : dt, n[sp]++);
      o.seenF = this.frame;
    }
    // (dogs with their owners in the parks: park/games.js moves them)
    if (this.extra) for (const o of this.extra) {
      if (n.dog >= CAP.dog) break;
      const d = Math.hypot(o.x - P.x, o.y - P.y, o.z - P.z);
      if (d > DRAW_R.dog) continue;
      sph.center.set(o.x, o.y + 0.2 * o.scale, o.z); sph.radius = 0.75 * o.scale;
      if (!F.intersectsSphere(sph)) continue;
      this.poseQuad(o, this.frame - (o.seenF || -99) > 20 ? 1 : dt, n.dog++);
      o.seenF = this.frame;
    }
    if (birds.length > CAP.bird) birds.sort((p, q) => p.dCam - q.dCam);
    for (let i = 0; i < Math.min(CAP.bird, birds.length); i++) {
      const b = birds[i];
      this.poseBird(b, this.frame - (b.seenF || -99) > 20 ? 1 : dt, n.bird++);
      b.seenF = this.frame;
    }
    const done = (m, c) => {
      m.count = c;
      if (!c) return;
      m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, c * 16); m.instanceMatrix.needsUpdate = true;
      for (const k of ['aCoatA', 'aCoatB']) { const a = m.geometry.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, c * 4); a.needsUpdate = true; }
    };
    for (const sp of ['cat', 'dog']) { const M = this.M[sp]; for (const k of ['body', 'head', 'tail0', 'tail1']) done(M[k], n[sp]); done(M.leg, n[sp] * 4); }
    for (const k of ['body', 'wing', 'wing2']) done(this.M.bird[k], n.bird);
    this.stats.drawn = n.cat + n.dog + n.bird;
    this.stats.msP = performance.now() - t0;
  }
  // one instance: its matrix and its coat
  put(m, i, M4, coat) {
    M4.toArray(m.instanceMatrix.array, i * 16);
    const A = m.geometry.attributes.aCoatA.array, B = m.geometry.attributes.aCoatB.array, j = i * 4;
    A[j] = coat[0]; A[j + 1] = coat[1]; A[j + 2] = coat[2]; A[j + 3] = coat[3]; B[j] = coat[4]; B[j + 1] = coat[5];
  }

  // ------------------------------------------------------------------ posing
  // the posture a cat or dog is easing towards
  quadTarget(a) {
    const cat = a.sp === 'cat', T = this._qt || (this._qt = {});
    const st = a.st;
    T.rest = 0; T.pitch = 0; T.roll = 0; T.fF = 0; T.fH = 0; T.fFa = cat ? -1.3 : 1.35; T.crouch = 0; T.jump = 0;
    T.headY = 0; T.headP = 0.05;
    if (cat) { T.tE = -1.0; T.tA = 0; T.tE2 = -0.3; T.tA2 = 0.25; }
    else if (a.curl) { T.tE = 1.25; T.tA = 0; T.tE2 = 2.5; T.tA2 = 0.5; }
    else { T.tE = -0.7; T.tA = 0; T.tE2 = -1.0; T.tA2 = 0; }
    switch (st) {
      case 'walk':
        T.headP = -0.08;
        if (cat) { T.tE = a.fast ? 0.15 : 0.95; T.tE2 = a.fast ? 0.05 : 1.6; T.tA2 = 0; } else if (!a.curl) { T.tE = 0.15; T.tE2 = 0.35; }
        break;
      case 'sit': case 'groom':
        T.rest = 1; T.pitch = cat ? 0.45 : 0.55; T.fH = 1; T.headP = 0.12;
        if (cat) { T.tE = -1.3; T.tA = 0.7; T.tE2 = 0; T.tA2 = 2.2; } else if (!a.curl) { T.tE = -1.2; T.tA = 0.6; T.tE2 = 0; T.tA2 = 1.6; }
        if (st === 'groom') { T.headP = -0.55; T.headY = 0.85; }
        break;
      case 'loaf': case 'lie':
        T.rest = 1; T.fF = 1; T.fH = 1; T.headP = 0.02;
        if (cat) { T.tE = -0.4; T.tA = 0.6; T.tE2 = 0; T.tA2 = 1.9; } else if (!a.curl) { T.tE = -0.3; T.tA = 0.4; T.tE2 = 0; T.tA2 = 0.9; }
        break;
      case 'sleep':
        T.rest = 1; T.fF = 1; T.fH = 1; T.roll = cat ? 0.35 : 0.25; T.headP = -0.45; T.headY = 0.75;
        if (cat || !a.curl) { T.tE = -0.3; T.tA = 0.9; T.tE2 = 0; T.tA2 = 2.4; }
        break;
      case 'crouch':
        T.crouch = 1; T.fF = 0.15; T.fH = 0.25; T.headP = 0.15;
        if (cat) { T.tE = -0.5; T.tE2 = -0.1; }
        break;
      case 'jump':
        T.jump = 1; T.headP = 0; T.pitch = a.jumpUp ? 0.4 : a.jumpDown ? -0.3 : 0;
        if (cat) { T.tE = 0.2; T.tE2 = 0.2; }
        break;
    }
    // on a wall or a bench the tail hangs down its side
    if (a.spot && (a.spot.k === 'wall' || a.spot.k === 'bench') && T.rest) { T.tE = -1.35; T.tA = 0.15; T.tE2 = -1.45; T.tA2 = 0.3; }
    // watching something, or just looking round
    if (st !== 'sleep' && st !== 'jump' && st !== 'crouch') {
      const t = a.look;
      if (t) { T.headY = clamp(wrapA(Math.atan2(t.x - a.x, t.z - a.z) - a.yaw), -1.15, 1.15); T.headP += t.me && Math.hypot(t.x - a.x, t.z - a.z) < 4 ? 0.3 : 0.08; }
      else if (st !== 'walk' && st !== 'groom') { T.headY = a.lookY || 0; T.headP += a.lookP || 0; }
    }
    return T;
  }

  poseQuad(a, dt, i) {
    const cat = a.sp === 'cat', S = SP[a.sp], M = this.M[a.sp];
    // look round now and then (awake)
    a.lookT = (a.lookT || 0) - (dt >= 1 ? 0 : dt);
    if (a.lookT <= 0) { a.lookT = 1.5 + rnd(a) * 5; const r = rnd(a); a.lookY = r < 0.3 ? 0 : (rnd(a) - 0.5) * 1.7; a.lookP = (rnd(a) - 0.3) * 0.3; }
    const T = this.quadTarget(a);
    let P = a.P;
    if (!P) P = a.P = Object.assign({}, T);
    else {
      const k = dt >= 1 ? 1 : 1 - Math.exp(-dt * (a.st === 'jump' || a.st === 'crouch' ? 14 : a.st === 'walk' ? 6 : 3.2));
      const kh = dt >= 1 ? 1 : 1 - Math.exp(-dt * 5);
      for (const key in T) P[key] = ease(P[key], T[key], key === 'headY' || key === 'headP' ? kh : k);
    }
    const time = U.uTime.value, sd = (a.seed % 1000) * 0.01;
    const moving = a.st === 'walk' || Math.abs(a.turning || 0) > 0.05;
    a.gw = ease(a.gw || 0, moving ? clamp((a.st === 'walk' ? a.speed || 0.5 : 0.35) / 0.4, 0.4, 1) : 0, dt >= 1 ? 1 : 1 - Math.exp(-dt * 8));
    if (!moving && a.turning) a.turning = 0;
    const gw = a.gw, ph = (a.phase || 0) / TAU;
    const pc = Math.cos(P.pitch), ps = Math.sin(P.pitch), rc = Math.cos(P.roll), rs = Math.sin(P.roll);
    // the body rests on the ground at its lowest point (sitting, lying); standing it is held up
    // by the legs
    let lo = 0;
    for (const h of HULL[a.sp]) { const y = (h[0] * rs + h[1] * rc) * pc + h[2] * ps; if (y < lo) lo = y; }
    const fastGait = a.fast && a.st === 'walk';
    let hip = (S.standH - 0.06 * P.crouch) * (1 - P.rest) + (0.004 - lo) * P.rest;
    hip += gw * (fastGait ? 0.012 : 0.004) * Math.sin(ph * TAU * 2);
    if (a.st === 'sleep') hip += 0.002 * Math.sin(time * 1.7 + sd);
    const pitchG = P.pitch + (fastGait && cat ? 0.1 * Math.sin(ph * TAU) * gw : 0);
    const qB = this._qB || (this._qB = new THREE.Quaternion()), q = this._q || (this._q = new THREE.Quaternion());
    const E = this._e || (this._e = new THREE.Euler()), p = this._p3 || (this._p3 = new THREE.Vector3()), sc = this._s3 || (this._s3 = new THREE.Vector3()), m = this._m4 || (this._m4 = new THREE.Matrix4());
    const s = a.scale, cy = Math.cos(a.yaw), sy = Math.sin(a.yaw);
    const rot = (v, o) => {
      const x1 = v[0] * rc - v[1] * rs, y1 = v[0] * rs + v[1] * rc, z1 = v[2];
      const c2 = Math.cos(pitchG), s2 = Math.sin(pitchG);
      o.x = x1; o.y = y1 * c2 + z1 * s2 + hip; o.z = -y1 * s2 + z1 * c2;
      return o;
    };
    const world = (v) => p.set(a.x + (v.x * cy + v.z * sy) * s, a.y + v.y * s, a.z + (-v.x * sy + v.z * cy) * s);
    const coat = a.coat;
    // body
    E.set(-pitchG, a.yaw, P.roll, 'YXZ'); qB.setFromEuler(E);
    sc.set(s, s, s);
    m.compose(p.set(a.x, a.y + hip * s, a.z), qB, sc); this.put(M.body, i, m, coat);
    // head: it keeps level (mostly) whatever the body does
    const v = this._v || (this._v = { x: 0, y: 0, z: 0 });
    world(rot(S.neck, v));
    q.copy(qB);
    q.multiply(this._qa || (this._qa = new THREE.Quaternion()).setFromAxisAngle(AX, pitchG * 0.85));
    q.multiply(this._qa.setFromAxisAngle(AY, P.headY));
    q.multiply(this._qa.setFromAxisAngle(AX, -(P.headP + (a.st === 'groom' ? 0.15 * Math.sin(time * 9) : 0))));
    m.compose(p, q, sc); this.put(M.head, i, m, coat);
    // tail: two pieces, aimed in the yaw frame and kept off the ground
    const hang = a.spot && (a.spot.k === 'wall' || a.spot.k === 'bench') && P.rest > 0.5;
    const floor = hang ? -0.6 : 0.012;
    let tA = P.tA, tA2 = P.tA2, tE = P.tE, tE2 = P.tE2;
    const awake = a.st !== 'sleep';
    if (cat && awake) { tA2 += 0.3 * Math.sin(time * 1.1 + sd); if (a.st === 'walk') tA += 0.12 * Math.sin(ph * TAU); }
    if (!cat && awake && a.look && a.look.me && Math.hypot(a.look.x - a.x, a.look.z - a.z) < 9) { const w = Math.sin(time * 11 + sd) * (a.curl ? 0.25 : 0.5); tA += w; tA2 += w; }
    const b0 = rot(S.tail, this._tb || (this._tb = { x: 0, y: 0, z: 0 }));
    const L0 = S.tailL[0], L1 = S.tailL[1];
    tE = Math.max(tE, Math.asin(clamp((floor - b0.y) / L0, -1, 1)));
    E.set(-tE, a.yaw + Math.PI + tA, 0, 'YXZ'); q.setFromEuler(E);
    world(b0); m.compose(p, q, sc); this.put(M.tail0, i, m, coat);
    const ce = Math.cos(tE);
    const b1 = this._tb1 || (this._tb1 = { x: 0, y: 0, z: 0 });
    b1.x = b0.x - ce * Math.sin(tA) * L0; b1.y = b0.y + Math.sin(tE) * L0; b1.z = b0.z - ce * Math.cos(tA) * L0;
    tE2 = Math.max(tE2, Math.asin(clamp((floor - b1.y) / L1, -1, 1)));
    E.set(-tE2, a.yaw + Math.PI + tA2, 0, 'YXZ'); q.setFromEuler(E);
    world(b1); m.compose(p, q, sc); this.put(M.tail1, i, m, coat);
    // legs: front left, front right, hind left, hind right; straight down to the ground when
    // standing (stretched or bent to reach it), swinging in the gait, folded when lying
    const offs = fastGait ? (cat ? GAITS.bound : GAITS.trot) : GAITS.walk;
    const amp = (fastGait ? 0.62 : a.st === 'walk' ? 0.36 : 0.18) * gw;
    for (let li = 0; li < 4; li++) {
      const front = li < 2, pv = rot(front ? S.shoulders[li] : S.hips[li - 2], v);
      const cyc = TAU * (ph + offs[li]);
      let phi = Math.sin(cyc) * amp;
      const lift = Math.max(0, Math.cos(cyc)) * gw;
      const fold = front ? P.fF : P.fH;
      phi = phi * (1 - fold) + (front ? P.fFa : 1.3) * fold + (front ? 0.7 : -0.7) * P.jump;
      const c = Math.cos(phi);
      const bend = Math.max(fold, P.jump);
      let k = c > 0.35 ? clamp(pv.y / (S.legL * c), 0.6, 1.3) : 1;
      k = (k * (1 - bend) + bend) * (1 - lift * 0.2);
      E.set(-phi, a.yaw, 0, 'YXZ'); q.setFromEuler(E);
      sc.set(s, s * k, s);
      world(pv); m.compose(p, q, sc); this.put(M.leg, i * 4 + li, m, coat);
    }
  }

  poseBird(b, dt, i) {
    const B = BIRDS[b.f.kind], M = this.M.bird, kind = b.f.kind;
    const P = b.P || (b.P = { pitch: 0, fold: 1, flap: 0, fluff: 0, roll: 0 });
    const k = dt >= 1 ? 1 : 1 - Math.exp(-dt * 10);
    const time = U.uTime.value, sd = b.seed % 997;
    let pitch = 0, fold = 1, flap = 0, fluff = 0, roll = 0;
    if (b.st === 'fly') {
      const vh = Math.hypot(b.vx || 0, b.vz || 0), s = b.fs || 0;
      pitch = clamp(Math.atan2(b.vy || 0, vh + 0.5) * 0.7, -0.45, 0.7);
      roll = b.roll || 0; fold = 0;
      const climb = (b.vy || 0) > -0.4 || s < 0.18 || s > 0.8;
      const glide = !climb && Math.sin(time * 0.8 + sd) > 1 - 2 * B.glide;
      b.amp = ease(b.amp, glide ? 0.06 : 1, Math.min(1, dt * 5));
      b.ph += Math.min(dt, 0.1) * B.flap * TAU * (s > 0.8 ? 1.3 : 1);
      flap = 0.2 + b.amp * 0.8 * Math.sin(b.ph);
      if (s > 0.82) pitch += (0.7 - pitch) * (s - 0.82) / 0.18;      // flaring to land
    } else {
      if (b.flare > 0) { fold = 0.2; b.ph += Math.min(dt, 0.1) * B.flap * TAU * 1.4; flap = 0.3 + 0.6 * Math.sin(b.ph); }
      if (b.st === 'sleep') { fluff = 1; pitch = 0.06; }
      else if (b.st === 'ground') {
        if (b.walk) pitch = kind === 'pigeon' ? 0.1 * Math.sin((b.wph || 0) * 2) : 0;
        else {
          const pecking = (b.peckT || 0) > 0 || Math.sin(time * 0.7 + sd) > 0.2;
          const pk = Math.max(0, Math.sin(time * (kind === 'sparrow' ? 9 : 5) + sd));
          pitch = pecking ? -0.75 * pk * pk : 0;
        }
      } else if (b.preen > 0) { pitch = -0.25; roll = 0.25 * Math.sin(time * 3 + sd); }
    }
    const kp = b.st === 'ground' ? Math.min(1, k * 2.5) : k;
    P.pitch = ease(P.pitch, pitch, kp);
    P.fold = ease(P.fold, fold, Math.min(1, k * 1.5));
    P.flap = b.st === 'fly' || b.flare > 0 ? flap : ease(P.flap, flap, k);
    P.fluff = ease(P.fluff, fluff, k * 0.3);
    P.roll = ease(P.roll, roll, k);
    // on a wire: swinging with it in the wind (as the wire's shader does)
    let ox = 0, oy = 0, oz = 0;
    const q0 = b.seat;
    if (b.st !== 'fly' && q0 && q0.s.k === 'wire') {
      const u = q0.u, fw = Math.min(1, 4 * u * (1 - u) * q0.s.fk), x = b.x, z = b.z, y = b.y;
      const phw = x * 0.07 + z * 0.05, gust = 0.65 + 0.35 * Math.sin(time * 0.31 + x * 0.004 + z * 0.003), am = fw * U.uWind.value * gust;
      ox = (Math.sin(time * 1.9 + phw) * 0.2 + Math.sin(time * 5.3 + phw * 3 + y * 2) * 0.03) * am;
      oy = Math.sin(time * 2.3 + phw) * 0.04 * am;
      oz = (Math.cos(time * 1.5 + phw * 1.3) * 0.15 + Math.cos(time * 4.7 + phw * 2) * 0.025) * am;
    }
    const qB = this._qB || (this._qB = new THREE.Quaternion()), q = this._q || (this._q = new THREE.Quaternion()), qa = this._qa || (this._qa = new THREE.Quaternion());
    const E = this._e || (this._e = new THREE.Euler()), p = this._p3 || (this._p3 = new THREE.Vector3()), sc = this._s3 || (this._s3 = new THREE.Vector3()), m = this._m4 || (this._m4 = new THREE.Matrix4());
    const s = b.sc * (1 + 0.1 * P.fluff);
    E.set(-P.pitch, b.yaw, P.roll, 'YXZ'); qB.setFromEuler(E);
    sc.set(s, s, s);
    const rx = b.x + ox, ry = b.y + oy, rz = b.z + oz;
    m.compose(p.set(rx, ry, rz), qB, sc); this.put(M.body, i, m, b.coat);
    // the wings: folded back along the body, or spread and beating
    const fa = P.flap * (1 - P.fold) - 0.15 * P.fold;
    for (let w = 0; w < 2; w++) {
      const sg = w ? -1 : 1, pv = BIRD.wing[w];
      p.set(pv[0], pv[1] + BIRD.legH, pv[2]).multiplyScalar(s).applyQuaternion(qB);
      p.x += rx; p.y += ry; p.z += rz;
      q.copy(qB).multiply(qa.setFromAxisAngle(AY, sg * 1.45 * P.fold)).multiply(qa.setFromAxisAngle(AZ, sg * fa));
      m.compose(p, q, sc); this.put(w ? M.wing2 : M.wing, i, m, b.coat);
    }
  }
}

const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1);
// the body's outline (points of its faceted rings), for resting it on the ground
const HULL = {};
for (const [sp, R] of [['cat', CAT.rings], ['dog', DOG.rings]]) {
  HULL[sp] = [];
  for (const [z, cy, rx, ry] of R) for (let j = 0; j < 6; j++) { const ang = (j - 0.5) * TAU / 6; HULL[sp].push([rx * Math.sin(ang), cy + ry * Math.cos(ang), z]); }
}
