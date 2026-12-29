// Road traffic, and the cars the player can drive.
//
// The traffic drives the street graph by itself (lanes.js): every car keeps to its lane on the
// left, follows a coherent route (A* to somewhere a few hundred metres on, then another), stops
// at red lights, stop signs and level crossings (where it always halts first), gives way in
// the junctions, keeps its distance to the car ahead (the intelligent driver model), slows for
// the bends, waits for the player, the buses and any pedestrian in its way, and steers round
// cars parked at the kerb (waiting for a gap in the oncoming traffic when that means crossing
// the centre line).
//
// Junctions: a car may only drive into a junction once nothing in it, or coming at it with the
// right of way, crosses its path (the connectors through the box are compared once, where they
// come within a car's width of each other). Turning right at a green light it pulls into the
// box and waits there for the oncoming traffic to pass.
//
// How many cars there are follows the districts around the player and the hour (business
// streets by day, the entertainment districts at night, quiet homes, delivery trucks in the
// works) and the rain (fewer, slower, further apart); what they are follows the district too.
// The narrow lanes take only the small ones, and alleys none.
//
// Cars parked at the kerb (placed with the street furniture, world.js) can be driven: E at the
// driver's door. The player's car stays where it was left (and is saved).
//
// Drivers in a hurry (meets.js: racers, the ones who run from the police and the police
// themselves, car.rush) drive the same lanes much faster, go through lights and stop signs
// when the junction is free, slide through the bends if the car can, and pull out round
// slower cars; the others keep to the kerb to let them by.
//
// Pedestrians: `peds` takes walkers ({ x, z, r, vx, vz }) the traffic yields to in its path and
// on the crossings it turns over; the player on foot is one already.
//
// Performance: cars live only within SIM_R of the player (pooled, spawned out of sight, taken
// away beyond DESPAWN_R), the far ones think every third frame, each lane piece knows the cars
// on it (finding the car ahead is a short list), bodies come in three levels of detail and
// cast shadows only close up, wheels and lamps are instanced, all headlight glow is one
// dynamic buffer, and models are built a few milliseconds a frame as they are needed (and
// given up again when they have not been seen for a while).
import * as THREE from 'three';
import { WORK } from '../../core/work.js';
import { LAYER_SHADOW_FAR } from '../../gfx/shadows.js';
import { LIGHT } from '../../gfx/citylight.js';
import { makeCityMaterial, makeInteriorMaterial, makeSignMaterial, makeGlowMaterial, U } from '../../gfx/materials.js';
import { vehicleMat } from '../transit/system.js';
import { carPaint, carCabin, cabinLight } from './paint.js';
import { Tyres } from './tyres.js';
import { neonOf, neonNow } from './neon.js';
import { Meets } from './meets.js';
import { Crash } from './crash.js';
import { Repair } from './repair.js';
import { Garage } from './garage.js';
import { Yards } from './yards.js';
import { lampAt, packDamage, unpackDamage } from './damage.js';
import { signalState } from '../signals.js';
import { LaneNet, laneOffsets, drivable, other, turnOf, mayTurn, RANK } from './lanes.js';
import { carPick, buildCar, buildStep, dropLevel, wheelGeo, wheelFar, caliperGeo, wheelMatrix, linear, RIM_NAMES } from './models.js';
import { roadCar, parkedCar, known } from './mix.js';
import { Vehicle } from './drive.js';
import { RNG } from '../../core/rng.js';
import { LAYER_REFLECT } from '../visibility.js';

const SIM_R = 200;          // cars live within this distance of the player
const DESPAWN_R = 245;
const SPAWN_MIN = 75;       // new cars appear no closer than this...
const VIEW_SAFE = 165;      // ...and out of view when closer than this
const FAR_R = 140;          // beyond this a car thinks every third frame
const NEAR_R = 34;          // every detail (lettering, rims) within this of the camera
const FULL_R = 95;          // wheels, lamps and the main shapes out to here
const LOD_R = 300;          // a simple body out to here
const SHADOW_R = 48;
const COL_R = 40;           // colliders for cars this close to the player
const PARK_R = 240;         // parked cars shown within this of the camera
const RIG_R = 14;           // parked cars this close to the player get their cabin
const GLOW_R = 230;
const STEER_RATIO = 2.4;    // steering wheel turns per road wheel turn (visually)
const MAXN = { low: 22, medium: 36, high: 50, ultra: 64 };
const DCLASS = {
  office: 'business', towers: 'upscale', upscale: 'upscale',
  neon: 'nightlife', entertainment: 'nightlife',
  residential: 'homes', suburb: 'homes', oldtown: 'homes', seaside: 'homes',
  industrial: 'works', harbor: 'works', port: 'works',
  shotengai: 'mixed', mixed: 'mixed', alt: 'mixed', park: 'mixed',
};
// cars per metre of lane (at the busiest hour)
const KDENS = { arterial: 0.016, street: 0.0065, lane: 0.0025 };
// how hard a driver pulls away and how fast they like to go, by what is under the bonnet
// (kilowatts per tonne: a small van 40, a taxi 60, a Silvia 115, a supercar 330)
const accOf = (S) => Math.min(4.2, (S.D.box || S.D.bed ? 0.7 : 1.05) + S.pw / 72) * (S.taxi ? 0.95 : 1);
const hasteOf = (S) => (S.D.box ? 0.86 : S.D.bed || S.kei ? 0.92 : 0.95) + clamp((S.pw - 80) / 420, 0, 0.42);

const _v = new THREE.Vector3(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4();
const _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();
const PA = {}, PB = {}, PC = {}, _f = { x: 0, z: 0 }, _r = { x: 0, z: 0 };
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const gkey = (x, z, c) => (Math.floor(x / c) + 2048) * 4096 + (Math.floor(z / c) + 2048);
const occ = (P) => P.cars || (P.cars = []);

// how busy the roads of a district class are at hour h (1 = the rush hour on a busy street)
export function busy(cls, h) {
  const base = h < 5 ? 0.22 : h < 7 ? 0.22 + (h - 5) * 0.39 : h < 9.5 ? 1.0 : h < 16.5 ? 0.8 : h < 19.5 ? 1.0 : h < 23 ? 0.75 - (h - 19.5) * 0.12 : 0.33 - (h - 23) * 0.11;
  const night = h >= 20 || h < 4;
  switch (cls) {
    case 'business': case 'upscale': return base * (night ? 0.75 : 1.15);
    case 'nightlife': return night ? Math.max(base, 0.55) * 1.45 : base * 0.85;
    case 'homes': return base * 0.4;
    case 'works': return h >= 6 && h < 19 ? base * 0.85 : base * 0.3;
    default: return base * 0.7;
  }
}

// the city material on instanced meshes (the wheels): world position and normal through the
// instance's matrix too
function instancedMat() {
  const m = carPaint(vehicleMat(makeCityMaterial(false)));
  const ob = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    ob(s, r);
    s.vertexShader = '#ifdef USE_INSTANCING\n#define INSTM instanceMatrix\n#else\n#define INSTM mat4(1.0)\n#endif\n' + s.vertexShader
      .replace('#include <color_vertex>', 'vColor = color; if (color.a < 0.995) vColor.rgb *= instanceColor.rgb; vColor.a = 1.0;')
      .replace(/modelMatrix \* vec4\(transformed, 1\.0\)/g, 'modelMatrix * INSTM * vec4(transformed, 1.0)')
      .replace(/mat3\(modelMatrix\) \* objectNormal/g, 'mat3(modelMatrix) * mat3(INSTM) * objectNormal');
  };
  m.customProgramCacheKey = () => key + 'inst';
  return m;
}

export class Traffic {
  constructor(game) {
    this.g = game;
    this.city = game.city;
    this.col = game.collision;
    this.T = this.city.terrain;
    this.net = new LaneNet(this.city, game.transit ? game.transit.xings : []);
    this.mats = {
      ext: carPaint(vehicleMat(makeCityMaterial(false))),
      int: carCabin(vehicleMat(makeInteriorMaterial())),
      glass: new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: 0.05, metalness: 0, envMapIntensity: 1.5, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }),
      wheel: instancedMat(),
      tx: makeSignMaterial(game.atlas),
      lamp: new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, side: THREE.DoubleSide }),
      glow: makeGlowMaterial(false),
    };
    this.mats.glow.side = THREE.DoubleSide;
    this.group = new THREE.Group();
    this.group.name = 'traffic';
    game.scene.add(this.group);
    this.models = new Map();      // 'mode:kind:seed' -> model (its levels made as needed)
    this.want = []; this.keepT = 5;
    this.pool = []; this.txPool = []; this.rigPool = [];
    this.cars = []; this.spare = []; this.nextId = 1;
    this.spotGrid = new Map(); this.spotGen = 1; this.nearSpots = []; this.nearT = 0; this.shownSpots = new Set();
    this.spotCols = new Set();
    this.mine = null;             // the player's car, parked
    this.drive = null;            // the car the player is in
    this.seq = null;              // getting in or out
    this.focus = null;
    this.sounds = [];             // one-shots for the audio system
    this.hornOn = false;
    this.indoorK = 0;
    this.peds = [];               // pedestrians the traffic yields to (none yet: the hook)
    this.movers = []; this.mvPool = [];
    this.rng = new RNG(90210);
    this.clock = 0; this.frame = 0; this.spawnT = 0; this.candT = 0; this.cands = []; this.cap = 0; this.target = 0;
    this.fillT = 3;
    this.hour = 12; this.rain = 0; this.fog = 0; this.wet = false;
    this.frustum = new THREE.Frustum(); this._pm = new THREE.Matrix4();
    this.camX = 0; this.camZ = 0;
    this.stats = { cars: 0, full: 0, lod: 0, parked: 0, rigs: 0, cols: 0, ms: 0, msP: 0, builds: 0 };
    this.cabL = { x: 0, y: -999, z: 0, r: 1, g: 0.85, b: 0.6, i: 0.5, range: 2.6, thr: 0, indoor: true, always: true, off: true, pri: 0.3 };
    this.prepEdges();
    this.setupInstances();
    this.setupGlow();
    this.tyres = new Tyres(this.group);
    this.meets = new Meets(this);
    this.crash = new Crash(this); this.repair = new Repair(this); this.dm = null; this.yards = new Yards(this); this.garage = new Garage(this);
    this.setupWarm();
  }

  // ---------------------------------------------------------------- models
  // mode: 'lit' (traffic: the lamps come on at dusk), 'up' (the same with its pop-up lamps
  // raised), 'park' (dark), 'open' (see-through, with a cabin and a door that opens)
  model(kind, seed, mode = 'lit') {
    const key = mode + ':' + kind + ':' + seed;
    let M = this.models.get(key);
    if (!M) this.models.set(key, (M = buildCar(kind, seed, mode)));
    return M;
  }
  // the car's body at level q (0 near, 1, 2 far), or the nearest there is while that is made
  level(M, q, d) {
    M.used[q] = this.clock;
    if (M.lv[q]) return M.lv[q];
    const w = this.want;
    if (!M.asked) { M.asked = true; M.askQ = q; M.askD = d; w.push(M); }
    else if (q < M.askQ || d < M.askD) { M.askQ = Math.min(q, M.askQ); M.askD = d; }
    return M.lv[1] && q !== 1 ? M.lv[1] : M.lv[2] || M.lv[0];
  }
  // the drivable build, when it is ready (made in small steps); now: made at once
  openModel(kind, seed, now = false) {
    const M = this.model(kind, seed, 'open');
    M.used[0] = this.clock;
    if (now) { this.endBuild(); while (!buildStep(M)); }
    else if (!M.lv[0]) { if (!M.asked) { M.asked = true; M.askQ = 0; M.askD = 5; this.want.push(M); } return null; }
    return M;
  }
  runBuilds(ms) {
    const t0 = performance.now(), w = this.want;
    while (w.length && performance.now() - t0 < ms) {
      // what has been begun, then the simple bodies (something to see), then the nearest
      let bi = this.begun ? w.indexOf(this.begun[0]) : 0, bs = this.begun ? -1 : Infinity;
      if (!this.begun) for (let i = 0; i < w.length; i++) { const M = w[i], s = M.askD + (M.lv[2] || M.mode === 'open' ? 1000 : 0); if (s < bs) { bs = s; bi = i; } }
      const M = w[bi], q = this.begun ? this.begun[1] : M.mode === 'open' ? 0 : !M.lv[2] ? (M.askQ ? 2 : 0) : M.askQ;
      if (!buildStep(M, q)) { this.begun = [M, q]; continue; }
      this.begun = null; this.stats.builds++;
      if (q === 2) M.used[2] = this.clock;
      if (M.mode === 'open' || M.lv[M.askQ]) { M.asked = false; w[bi] = w[w.length - 1]; w.pop(); }
    }
    WORK.add(performance.now() - t0);
  }
  // the build that is under way, finished at once
  endBuild() { if (this.begun) { while (!buildStep(...this.begun)); this.begun = null; } }
  // what has not been seen for a while is given up (the oldest first, beyond a fair stock)
  tidy() {
    const T = this.clock, KEEP = [26, 44, 90, 7], N = [0, 0, 0, 0], L = [[], [], [], []];
    for (const [key, M] of this.models) {
      if (M.pin || M.asked || M.gen) continue;
      let any = false;
      for (let q = 0; q < 3; q++) if (M.lv[q]) { any = true; const c = M.mode === 'open' ? 3 : q; N[c]++; if (T - M.used[q] > 12 && !M.rigs) L[c].push([M.used[q], M, q]); }
      if (!any && T - Math.max(...M.used) > 30 && !M.rigs) this.models.delete(key);
    }
    for (let c = 0; c < 4; c++) {
      let over = N[c] - KEEP[c];
      if (over <= 0) continue;
      L[c].sort((a, b) => a[0] - b[0]);
      for (const [, M, q] of L[c]) { if (over-- <= 0) break; dropLevel(M, q); this.stats.dropped = (this.stats.dropped || 0) + 1; }
    }
  }

  // ---------------------------------------------------------------- set-up
  prepEdges() {
    this.edgeInfo = [];
    this.edgeGrid = new Map();
    for (const e of this.city.edges) {
      const r = e.road;
      if (!RANK[r.kind]) continue;
      const x = (e.a.x + e.b.x) / 2, z = (e.a.z + e.b.z) / 2;
      const d = this.city.districtAt(x, z);
      const E = { e, x, z, cls: DCLASS[d && d.type] || 'mixed', dt: d && d.type, nl: laneOffsets(r).length, dirs: r.kind === 'lane' ? 1 : 2, kd: KDENS[r.kind], narrow: r.kind === 'lane', art: r.kind === 'arterial', w: 0 };
      this.edgeInfo.push(E);
      const k = gkey(x, z, 64);
      let a = this.edgeGrid.get(k);
      if (!a) this.edgeGrid.set(k, (a = []));
      a.push(E);
    }
  }
  setupInstances() {
    // one instanced mesh per rim design (near), one of simple wheels (further off), one of
    // brake calipers, and the lamps that go on and off (square and round)
    const inst = (geo, mat, n, shadow) => {
      const I = new THREE.InstancedMesh(geo, mat, n);
      I.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      I.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
      I.instanceColor.setUsage(THREE.DynamicDrawUsage);
      I.frustumCulled = false; I.count = 0; I.max = n; I.visible = false;
      I.castShadow = !!shadow; I.receiveShadow = !!shadow;
      I.layers.enable(LAYER_REFLECT);
      this.group.add(I);
      return I;
    };
    this.rims = new Map();
    for (const r of RIM_NAMES) this.rims.set(r, inst(wheelGeo(r), this.mats.wheel, 160, true));
    this.farWheels = inst(wheelFar(), this.mats.wheel, 700, false);
    this.calipers = inst(caliperGeo(), this.mats.wheel, 160, false);
    this.lampsI = inst(new THREE.PlaneGeometry(1, 1), this.mats.lamp, 420, false);
    this.lampsC = inst(new THREE.CircleGeometry(0.5, 14), this.mats.lamp, 260, false);
    this.insts = [...this.rims.values(), this.farWheels, this.calipers, this.lampsI, this.lampsC];
  }
  setupGlow() {
    const N = this.GN = 1600;
    const g = new THREE.BufferGeometry();
    this.gPos = new Float32Array(N * 12); this.gCol = new Float32Array(N * 12); this.gGlow = new Float32Array(N * 16);
    const uv = new Float32Array(N * 8), idx = new Uint16Array(N * 6);
    for (let i = 0; i < N; i++) {
      uv.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8);
      const b = i * 4;
      idx.set([b, b + 1, b + 2, b, b + 2, b + 3], i * 6);
    }
    g.setAttribute('position', new THREE.BufferAttribute(this.gPos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.BufferAttribute(this.gCol, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aGlow', new THREE.BufferAttribute(this.gGlow, 4).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.setDrawRange(0, 0);
    this.glow = new THREE.Mesh(g, this.mats.glow);
    this.glow.frustumCulled = false;
    this.glow.renderOrder = 5;
    this.glow.layers.enable(LAYER_REFLECT);
    this.group.add(this.glow);
    this.gn = 0;
  }
  // a hidden mesh of every material, for the shader warm-up
  setupWarm() {
    const M = this.openModel('ae86', 1, true); M.pin = true;
    this.warm = new THREE.Group(); this.warm.visible = false;
    const add = (geo, mat, cast) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.position.y = -900; m.castShadow = !!cast; this.warm.add(m); };
    add(M.lv[0], this.mats.ext, true); add(M.int, this.mats.int); add(M.glass, this.mats.glass);
    if (M.tx) add(M.tx, this.mats.tx);
    this.group.add(this.warm);
  }

  // ---------------------------------------------------------------- parked cars
  // new kerbside cars from the world's street furniture
  takeSpots() {
    const W = this.g.world, q = W.parkedNew;
    if (!q || !q.length) return;
    for (const sp of q.splice(0)) if (!sp.gone) this.addSpot(sp);
  }
  addSpot(sp) {
    sp.cell = gkey(sp.x, sp.z, 32);
    let a = this.spotGrid.get(sp.cell);
    if (!a) this.spotGrid.set(sp.cell, (a = []));
    a.push(sp);
    sp.pick = carPick(sp.kind, sp.seed); sp.S = sp.pick.S;
    sp.m = null; sp.body = null; sp.tx = null; sp.q = 2; sp.rig = null; sp.colsIn = false;
    this.spotGen++;
    this.nearT = 0;
  }
  removeSpot(sp) {
    sp.gone = true;
    const a = this.spotGrid.get(sp.cell);
    if (a) { const i = a.indexOf(sp); if (i >= 0) { a[i] = a[a.length - 1]; a.pop(); } }
    this.dropBody(sp); this.crash.forget(sp);
    if (sp.rig) { this.putRig(sp.rig); sp.rig = null; }
    if (sp.colsIn) { this.col._remove(sp.col); sp.colsIn = false; this.spotCols.delete(sp); }
    this.shownSpots.delete(sp);
    this.spotGen++;
    this.nearT = 0;
  }
  spotsNear(x, z, r, out = []) {
    out.length = 0;
    const C = 32, i0 = Math.floor((x - r) / C), i1 = Math.floor((x + r) / C), j0 = Math.floor((z - r) / C), j1 = Math.floor((z + r) / C);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const a = this.spotGrid.get((i + 2048) * 4096 + (j + 2048));
      if (!a) continue;
      for (const sp of a) if (Math.abs(sp.x - x) < r && Math.abs(sp.z - z) < r) out.push(sp);
    }
    return out;
  }
  // the parked car's place on the ground (once, when first needed)
  spotPose(sp) {
    if (sp.m) return;
    const S = sp.S, W = S.wheel, col = this.col;
    const fx = Math.sin(sp.yaw), fz = Math.cos(sp.yaw);
    const b = col.baseHeight(sp.x, sp.z) + 1.0;
    const yf = col.groundAt(sp.x + fx * W.zf, sp.z + fz * W.zf, b), yr = col.groundAt(sp.x + fx * W.zr, sp.z + fz * W.zr, b);
    const t = -W.zr / (W.zf - W.zr);
    sp.y = isFinite(yf) && isFinite(yr) ? yr + (yf - yr) * t : col.baseHeight(sp.x, sp.z);
    const pitch = isFinite(yf) && isFinite(yr) ? -Math.atan2(yf - yr, W.zf - W.zr) : 0;
    sp.m = new THREE.Matrix4().makeRotationFromEuler(_e.set(pitch, sp.yaw, 0, 'YXZ')).setPosition(sp.x, sp.y, sp.z);
    sp.spin = (sp.seed * 1.7) % 6.28;
    const R = S.hw, za = S.zMin + R, zb = S.zMax - R;
    const ax = sp.x + fx * za, az = sp.z + fz * za, bx = sp.x + fx * zb, bz = sp.z + fz * zb;
    sp.col = { t: 2, m: 0, veh: sp, car: 1, ax, az, bx, bz, r: R, y0: sp.y + 0.2, y1: sp.y + Math.min(S.h, 2.2) - 0.1, x0: Math.min(ax, bx) - R, x1: Math.max(ax, bx) + R, z0: Math.min(az, bz) - R, z1: Math.max(az, bz) + R };
  }
  // somebody has taken it
  loseMine() { const V = this.mine; if (!V || this.drive) return; if (V.rig) { this.putRig(V.rig); V.rig = null; } if (V.colsIn) { this.col._remove(V.cols[0]); V.colsIn = false; } this.mine = null; }
  // the player's car, left somewhere: back to an ordinary parked car
  parkMine() {
    const V = this.mine;
    if (!V) return;
    if (V.rig) { this.putRig(V.rig); V.rig = null; }
    if (V.colsIn) { this.col._remove(V.cols[0]); V.colsIn = false; }
    this.mine = null; if (V.loose) this.crash.end(V.loose);
    if (V.own) { this.garage.put(V.own); return; }
    const sp = { key: 'mine' + this.nextId++, x: V.x, z: V.z, yaw: V.yaw, kind: V.kind, seed: V.seed };
    this.addSpot(sp); if (V.dmg) { sp.dmg = V.dmg; this.crash.hurt.delete(V); this.crash.hurt.add(sp); }
  }

  // ---------------------------------------------------------------- bodies
  mesh(geo, mat, parent, o = {}) {
    const m = new THREE.Mesh(geo, mat);
    m.matrixAutoUpdate = !!o.auto;
    m.castShadow = !!o.cast; m.receiveShadow = !!o.recv;
    if (o.order) m.renderOrder = o.order;
    if (o.reflect) m.layers.enable(LAYER_REFLECT);
    parent.add(m);
    return m;
  }
  // show a body (an AI car or a parked one: b.m its matrix) at distance d with model M; the
  // level it is seen at (with a little slack, so it does not flicker between two)
  showBody(b, d, M) {
    if (d > LOD_R) { this.dropBody(b); return; }
    const s = b.body ? 1.08 : 1;
    b.q = d < NEAR_R * (b.q === 0 ? s : 1) ? 0 : d < FULL_R * (b.q === 1 ? s : 1) ? 1 : 2;
    const geo = this.level(M, b.q, d);
    if (!geo) { this.dropBody(b); return; }
    let m = b.body;
    if (!m) { m = b.body = this.pool.pop() || this.mesh(geo, this.mats.ext, this.group, { recv: true, reflect: true }); m.visible = true; m.layers.enable(LAYER_SHADOW_FAR); }
    const skin = this.crash.body(b, geo, b.q); if (m.geometry !== skin) m.geometry = skin;
    m.matrix.copy(b.m); m.matrixWorldNeedsUpdate = true;
    m.castShadow = d < SHADOW_R; m.receiveShadow = b.q < 2;
    let tx = b.q === 0 && geo === M.lv[0] ? M.tx : null; if (tx) tx = this.crash.body(b, tx, 0);
    if (tx) {
      let w = b.tx;
      if (!w) { w = b.tx = this.txPool.pop() || this.mesh(tx, this.mats.tx, this.group, { recv: true }); w.visible = true; }
      if (w.geometry !== tx) w.geometry = tx;
      w.matrix.copy(b.m); w.matrixWorldNeedsUpdate = true;
    } else if (b.tx) { b.tx.visible = false; this.txPool.push(b.tx); b.tx = null; }
  }
  dropBody(b) {
    if (b.body) { b.body.visible = false; this.pool.push(b.body); b.body = null; }
    if (b.tx) { b.tx.visible = false; this.txPool.push(b.tx); b.tx = null; }
  }
  // a drivable car's rig: body, cabin, glass, lettering, the driver's door on its hinge, the
  // steering wheel, the switched lamps and the instruments (the meshes are used over again)
  takeRig(M) {
    let R = this.rigPool.pop();
    if (!R) {
      const g = new THREE.Group(), E = this.mats.ext;
      g.matrixAutoUpdate = false;
      R = { g };
      const add = (geo, mat, parent, o = {}) => this.mesh(geo, mat, parent, { auto: true, ...o });
      R.ext = add(M.lv[0], E, g, { cast: true, recv: true, reflect: true });
      R.int = add(M.int, this.mats.int, g);
      R.glass = add(M.glass, this.mats.glass, g, { order: 3 });
      R.tx = add(M.lv[0], this.mats.tx, g, { recv: true });
      R.doorP = new THREE.Group();
      g.add(R.doorP);
      R.door = add(M.door, E, R.doorP, { cast: true, recv: true });
      R.doorTx = add(M.door, this.mats.tx, R.doorP, { recv: true });
      R.doorGl = add(M.doorGlass, this.mats.glass, R.doorP, { order: 3 });
      R.steer = add(M.steer, this.mats.int, g);
      R.steer.rotation.order = 'XYZ';
      R.lamps = add(M.lamps, E, g, { reflect: true });
      R.dash = add(M.dash, E, g);
      this.group.add(g);
    }
    R.M = M; M.rigs = (M.rigs || 0) + 1; this.dressRig(R, M); R.bent = null;
    R.g.visible = true;
    return R;
  }
  dressRig(R, M) {
    const S = M.S; R.doorGl.visible = true;
    R.ext.geometry = M.lv[0]; R.int.geometry = M.int; R.glass.geometry = M.glass; R.door.geometry = M.door; R.doorGl.geometry = M.doorGlass; R.steer.geometry = M.steer; R.lamps.geometry = M.lamps; R.dash.geometry = M.dash;
    R.tx.visible = !!M.tx; if (M.tx) R.tx.geometry = M.tx;
    R.doorTx.visible = !!M.doorTx; if (M.doorTx) R.doorTx.geometry = M.doorTx;
    R.doorP.position.set(-S.hw, 0, S.door[1]);
    for (const m of [R.door, R.doorTx, R.doorGl]) m.position.set(S.hw, 0, -S.door[1]);
    R.steer.position.set(M.steerAt.x, M.steerAt.y, M.steerAt.z);
  }
  putRig(R) {
    R.g.visible = false;
    R.M.rigs--; R.M.used[0] = this.clock; R.M = null;
    this.rigPool.push(R);
  }
  // pose a rig: matrix, door angle, steering wheel, lamps, instruments
  poseRig(R, m, door, steer, lamps, dash) {
    R.g.matrix.copy(m); R.g.matrixWorldNeedsUpdate = true;
    R.doorP.rotation.y = smooth(door) * 1.12;
    R.steer.rotation.set(-R.M.steerAt.tilt, 0, -steer * STEER_RATIO);
    R.lamps.visible = lamps;
    R.dash.visible = dash;
  }

  // ---------------------------------------------------------------- instances
  // the four wheels of a car (P: its pick), m where they stand (the body leans on its springs,
  // the wheels do not); near: with its own rims
  addWheels(m, P, steer, spin, near, spinR = spin, D = null) {
    const S = P.S, W = S.wheel, I = near ? this.rims.get(P.rim) || this.farWheels : this.farWheels, c = P.rimC;
    _c.setRGB(c[0], c[1], c[2]);
    for (let a = 0; a < 2; a++) for (let sd = -1; sd <= 1; sd += 2) {
      for (let k = a && W.dual ? 1 : 0; k >= 0; k--) {
        if (I.count >= I.max) return;
        wheelMatrix(_m, S, a, sd, steer, a ? spinR : spin, k * W.wr * 1.1, D ? D.toe[a * 2 + (sd < 0 ? 1 : 0)] : 0);
        I.setMatrixAt(I.count, _m2.multiplyMatrices(m, _m));
        I.setColorAt(I.count++, _c);
      }
      const K = this.calipers;
      if (near && S.cal && K.count < K.max) {
        wheelMatrix(_m, S, a, sd, steer, 0, 0, D ? D.toe[a * 2 + (sd < 0 ? 1 : 0)] : 0);
        K.setMatrixAt(K.count, _m2.multiplyMatrices(m, _m));
        const q = P.calC || (P.calC = linear(S.cal));
        K.setColorAt(K.count++, _c.setRGB(q[0], q[1], q[2]));
        _c.setRGB(c[0], c[1], c[2]);
      }
    }
  }
  // a lamp switched on: L its place on the left side ({ x, y, z, w, h, yaw, pitch, c round })
  addLamp(m, L, sd, r, g, b) {
    const I = L.c ? this.lampsC : this.lampsI;
    if (I.count >= I.max) return;
    _e.set(-L.pitch, sd * L.yaw, 0, 'YXZ');
    _q.setFromEuler(_e);
    _p.set(sd * L.x, L.y, L.z); _s.set(L.w, L.h, 1);
    _v.set(0, 0, 0.012).applyQuaternion(_q); _p.add(_v);
    if (this.dm) { const D = lampAt(this.dm, this.dmS, L, sd); if (D.out) return; _p.x += D.x; _p.y += D.y; _p.z += D.z; }
    _m.compose(_p, _q, _s);
    I.setMatrixAt(I.count, _m2.multiplyMatrices(m, _m));
    I.setColorAt(I.count++, _c.setRGB(r, g, b));
  }
  // brake lights, indicators, reversing lights of a car (S its measures, m its matrix)
  carLamps(m, S, brake, ind, rev, blink) {
    if (brake) for (const L of S.brk) for (let sd = -1; sd <= 1; sd += 2) this.addLamp(m, L, sd, 4.0, 0.22, 0.1);
    if (rev) for (let sd = -1; sd <= 1; sd += 2) this.addLamp(m, S.rev, sd, 2.6, 2.6, 2.5);
    if (ind && blink) for (let sd = -1; sd <= 1; sd += 2) if (ind === 2 || ind === sd) { this.addLamp(m, S.indF, sd, 3.4, 1.7, 0.15); this.addLamp(m, S.indR, sd, 3.4, 1.7, 0.15); }   // (2: both, the hazard lights)
  }
  // glow: halo sprites and light pools on the road
  glowQuad(x, y, z, ax, az, bx, bz, r, g, b, inten, kind, size) {
    if (this.gn >= this.GN) return;
    const i = this.gn++, P = this.gPos, C = this.gCol, G = this.gGlow;
    for (let k = 0; k < 4; k++) {
      const o = (i * 4 + k) * 3, sa = k === 0 || k === 3 ? -1 : 1, sb = k < 2 ? -1 : 1;
      P[o] = x + ax * sa + bx * sb; P[o + 1] = y; P[o + 2] = z + az * sa + bz * sb;
      C[o] = r; C[o + 1] = g; C[o + 2] = b;
      const q = (i * 4 + k) * 4;
      G[q] = inten; G[q + 1] = 0; G[q + 2] = kind; G[q + 3] = size;
    }
  }
  // the headlights (halos and a pool ahead on the road) and the tail lights of a car
  carGlow(m, S, d, brake, k, pool, cabin) {
    const F = S.lampF, B = S.lampT, zf = S.zMax, nk = smooth((d - 5) / 30);   // (close up the lamp itself is what one sees)
    const e = m.elements, fx = e[8], fz = e[10];
    // (from the driver's seat the lamps themselves are out of sight: only the light they throw)
    const D = this.dm, lit = (L, sd) => !D || !lampAt(D, S, L, sd).out;
    for (let sd = -1; sd <= 1 && !cabin; sd += 2) {
      if (lit(F, sd)) {
      _v.set(sd * F.x, F.y, F.z + 0.05).applyMatrix4(m);
      this.glowQuad(_v.x, _v.y, _v.z, 0, 0, 0, 0, 1.0, 0.9, 0.72, (0.4 + 0.45 * nk) * k, 3, 0.2 + 0.25 * nk);
      }
      if (!lit(B, sd)) continue;
      _v.set(sd * B.x, B.y, B.z - 0.05).applyMatrix4(m);
      this.glowQuad(_v.x, _v.y, _v.z, 0, 0, 0, 0, 1.0, 0.1, 0.05, (brake ? 0.5 + 0.7 * nk : 0.2 + 0.25 * nk) * k, 3, (brake ? 0.2 : 0.14) + 0.2 * nk);
    }
    const nl = D ? (lit(F, 1) ? 1 : 0) + (lit(F, -1) ? 1 : 0) : 2;
    if (pool && d < 130 && nl) {
      const len = pool > 1 ? 9 : 6, hw = pool > 1 ? 3.4 : 2.6;
      _v.set(0, 0, zf + len).applyMatrix4(m);
      const gy = this.T.s(_v.x, _v.z);
      const H = this.addHead(d, (pool > 1 ? 5.8 : 4.4) * nl * k, Math.abs(gy - _v.y) < 1.5 ? 0.24 * nl * k : 0); H.gx = _v.x; H.gy = gy + 0.06; H.gz = _v.z; H.ax = -fz * hw; H.az = fx * hw; H.bx = fx * len; H.bz = fz * len;
      _v.set(nl === 1 ? (lit(F, 1) ? F.x : -F.x) : 0, F.y, zf - 0.05).applyMatrix4(m); H.x = _v.x; H.y = _v.y; H.z = _v.z; H.dx = fx; H.dy = e[9]; H.dz = fz; H.w = nl === 1 ? 0.05 : F.x;
    }
  }
  // what the headlights throw on the street: the nearest ones are real light on all there is in front
  // of them (gfx/citylight.js), farther away it is a painted pool, one passes softly into the other
  addHead(d, s, q) { const L = this.heads || (this.heads = []), H = L[this.hn] || (L[this.hn] = {}); this.hn++; H.d = d; H.s = s; H.q = q; return H; }
  addBeam([x, y, z, ax, az, bx, bz, , , , i]) {
    const l = Math.hypot(bx, bz) || 1, H = this.addHead(Math.hypot(x - this.camX, z - this.camZ), i * 15, i); H.gx = x; H.gy = y; H.gz = z; H.ax = ax; H.az = az; H.bx = bx; H.bz = bz;
    H.x = x - bx * 1.03; H.y = y + 0.75; H.z = z - bz * 1.03; H.dx = bx / l; H.dy = 0; H.dz = bz / l; H.w = 0.05;
  }
  beams() {
    const V = LIGHT.uHead.value, n = this.hn, M = Math.min(6, (this.g.rnd ? this.g.rnd.quality.lights : 12) >> 1), L = (this.heads || []).slice(0, n).sort((a, b) => a.d - b.d), R = L.length > M ? Math.min(46, L[M].d) : 46, k = U.uNight.value; let c = 0;
    for (const H of L) {
      const w = smooth((R - H.d) / Math.max(4, R * 0.3));
      if (w > 0.003 && c < M) { V[c * 2].set(H.x, H.y, H.z, H.s * w * k); V[c * 2 + 1].set(H.dx, H.dy, H.dz, H.w); c++; }
      if (w < 0.99 && H.q > 0) this.glowQuad(H.gx, H.gy, H.gz, H.ax, H.az, H.bx, H.bz, 1.0, 0.92, 0.75, H.q * (1 - w), 2, 0);
    }
    LIGHT.uHeadN.value = c;
  }

  // the floor lighting of a tuned car: tubes under its sills, their light on the ground
  // (m where its wheels stand, d how far off, k how bright)
  carNeon(m, P, d, k = 1) {
    const N = neonOf(P);
    if (!N || d > 170) return;
    const c = neonNow(N, this.clock), S = P.S, z0 = S.zMin, z1 = S.zMax, zc = (z0 + z1) / 2, hl = (z1 - z0) / 2, W = S.wheel;
    this.floorQuad(m, 0, zc, S.hw + 1.05, hl + 0.8, c.side, 0.95 * k);
    this.floorQuad(m, 0, zc, S.hw + 0.35, hl + 0.25, c.side, 0.8 * k);
    if (N.mode !== 'one' && N.mode !== 'breathe') for (const z of [z0, z1]) this.floorQuad(m, 0, z, S.hw + 0.5, 0.95, c.end, 1.0 * k);
    // the tubes themselves, seen from close by
    if (d < 42) {
      const L = this._nt || (this._nt = { x: 0, y: 0, z: 0, w: 1, h: 0.022, yaw: Math.PI / 2, pitch: 0, c: 0 }), q = 2.6 * k, len = W.zf - W.zr - W.r * 2 - 0.24, e = c.end;
      L.x = S.hw - 0.1; L.y = Math.max(0.075, 0.15 - S.low * 0.7); L.z = 0; L.w = len;
      for (let sd = -1; sd <= 1; sd += 2) this.addLamp(m, L, sd, c.side[0] * q + 0.12, c.side[1] * q + 0.12, c.side[2] * q + 0.12);
      void e;
    }
  }
  // the colour it throws into the smoke of its tyres
  tintOf(c) { const N = c.neon !== false && neonOf(c.pick); return N ? N.a : null; }
  // a soft-edged oblong of light on the ground under a car (its own plane, so it follows a slope)
  floorQuad(m, x, z, hx, hz, c, inten) {
    if (this.gn >= this.GN) return;
    const i = this.gn++, P = this.gPos, C = this.gCol, G = this.gGlow;
    for (let k = 0; k < 4; k++) {
      _v.set(x + (k === 0 || k === 3 ? -hx : hx), 0.035, z + (k < 2 ? -hz : hz)).applyMatrix4(m);
      const o = (i * 4 + k) * 3, q = (i * 4 + k) * 4;
      P[o] = _v.x; P[o + 1] = _v.y; P[o + 2] = _v.z;
      C[o] = c[0]; C[o + 1] = c[1]; C[o + 2] = c[2];
      G[q] = inten; G[q + 1] = 0; G[q + 2] = 4; G[q + 3] = 0;
    }
  }
  // the light bar of a patrol car: two lamps turning, and their red light sweeping the street
  carBeacon(m, S, d, id, night) {
    const B = S.bar;
    if (!B || d > GLOW_R) return;
    const t = this.clock * 7.5 + id, L = this._bl || (this._bl = { x: 0, y: 0, z: 0, w: 0.34, h: 0.11, yaw: 0, pitch: 0, c: 0 });
    for (let sd = -1; sd <= 1; sd += 2) {
      const a = t + sd * 1.3, k = Math.pow(Math.max(0, Math.cos(a)), 3), kb = Math.pow(Math.max(0, -Math.cos(a)), 3);
      L.x = B.x; L.y = B.y; L.z = B.z + 0.12; L.yaw = 0; if (k > 0.03) this.addLamp(m, L, sd, 5 * k, 0.18 * k, 0.12 * k);
      L.z = B.z - 0.12; L.yaw = Math.PI; if (kb > 0.03) this.addLamp(m, L, sd, 5 * kb, 0.18 * kb, 0.12 * kb);
      if (!night) continue;
      _v.set(sd * B.x, B.y, B.z).applyMatrix4(m);
      const nk = smooth((d - 4) / 30);
      this.glowQuad(_v.x, _v.y, _v.z, 0, 0, 0, 0, 1, 0.06, 0.03, (0.35 + 0.9 * (k + kb)) * (0.6 + 0.4 * nk), 3, 0.35 + 0.5 * nk);
      _v.set(Math.sin(a) * 3.4, 0.05, B.z + Math.cos(a) * 3.4).applyMatrix4(m);
      this.glowQuad(_v.x, _v.y, _v.z, 3, 0, 0, 3, 1, 0.04, 0.02, 0.55, 2, 0);
    }
  }

  // ---------------------------------------------------------------- spawning
  refreshCands(px, pz) {
    const out = this.cands; out.length = 0;
    let cap = 0;
    const h = this.hour, C = 64, R = SIM_R - 15;
    const i0 = Math.floor((px - R) / C), i1 = Math.floor((px + R) / C), j0 = Math.floor((pz - R) / C), j1 = Math.floor((pz + R) / C);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const a = this.edgeGrid.get((i + 2048) * 4096 + (j + 2048));
      if (!a) continue;
      for (const E of a) {
        if (Math.hypot(E.x - px, E.z - pz) > R) continue;
        // (the arterials carry traffic through every district, quiet ones too)
        E.w = E.e.len * E.kd * E.nl * E.dirs * (E.art ? Math.max(busy(E.cls, h), busy('mixed', h) * 0.6) : busy(E.cls, h));
        if (E.w <= 0) continue;
        out.push(E); cap += E.w;
      }
    }
    this.cap = cap;
    const q = this.g.settings ? this.g.settings.preset : 'high';
    this.target = Math.round(Math.min(MAXN[q] || 46, cap * (1 - 0.15 * this.rain)));
  }
  inView(x, y, z, r) {
    const s = this._sph || (this._sph = new THREE.Sphere());
    s.center.set(x, y + 1, z); s.radius = r;
    return this.frustum.intersectsSphere(s);
  }
  spawnOne(px, pz, fill) {
    if (!this.cands.length || this.cap <= 0) return false;
    let r = this.rng.next() * this.cap, E = null;
    for (const c of this.cands) { r -= c.w; if (r <= 0) { E = c; break; } }
    if (!E) E = this.cands[this.cands.length - 1];
    const e = E.e;
    let from = this.rng.next() < 0.5 ? e.a : e.b;
    const no = (f) => !drivable(e, f) || this.net.traps.has(e, other(e, f));
    if (no(from)) from = other(e, from);
    if (no(from)) return false;
    const R = this.net.run(e, from, Math.floor(this.rng.next() * E.nl));
    if (R.total < 8) return false;
    const s = 3 + this.rng.next() * (R.total - 6);
    R.at(s, PA);
    const d = Math.hypot(PA.x - px, PA.z - pz);
    if (d < (fill ? 30 : SPAWN_MIN) || d > SIM_R) return false;
    if (!fill && d < VIEW_SAFE && this.inView(PA.x, PA.y, PA.z, 4)) return false;
    for (const o of occ(R)) if (Math.abs(o.s - s) < 15) return false;
    for (const o of this.obstacles(R)) if (s > o.s0 - 12 && s < o.s1 + 7) return false;
    if (R.stopS - s < 8 && R.rule !== 'free') return false;
    const P = roadCar(E.cls, E.narrow, this.hour, () => this.rng.next());
    // (not the same model twice in a row in a street: another try)
    for (const o of this.cars) if (o.kind === P.kind && o.kind !== 'comfort' && o.kind !== 'jpntaxi' && Math.abs(o.x - PA.x) + Math.abs(o.z - PA.z) < 60) { Object.assign(P, roadCar(E.cls, E.narrow, this.hour, () => this.rng.next())); break; }
    const car = this.spare.pop() || { m: new THREE.Matrix4(), mw: new THREE.Matrix4(), plan: [], route: [], cols: null, colsIn: false, body: null, tx: null, q: 2 };
    this.initCar(car, carPick(P.kind, P.seed), R, s);
    return true;
  }
  initCar(car, P, R, s) {
    const rng = this.rng;
    car.id = this.nextId++; car.out = false;
    const S = P.S;
    car.pick = P; car.S = S; car.kind = P.kind; car.seed = P.seed;
    car.plan.length = 0; car.plan.push(R); car.pi = 0; car.s = s;
    occ(R).push(car);
    car.route.length = 0; car.route.push(R.e); car.ri = 0; car.routeEnd = R.to;
    // (the tuned ones are driven the way they look, more so at night)
    const hot = clamp((S.pw - 90) / 160, 0, 1) * (S.kit.tuned ? 1 : 0.6) * (this.hour >= 20 || this.hour < 5 ? 1.25 : 0.85);
    car.acc = accOf(S) * (0.82 + rng.next() * 0.26);
    car.vf = hasteOf(S) * (0.95 + rng.next() * 0.12) * (1 + hot * 0.16);
    car.T = 1.05 + rng.next() * 0.5 - hot * 0.35;
    car.v = Math.min(R.vmax * 0.65, 7);
    car.lanePref = rng.next() < 0.5 - hot * 0.4 + (S.D.box || S.D.bed ? 0.35 : 0) ? 0 : 1;
    car.granted = null; car.upTo = 1; car.chain = car.chain || []; car.chain.length = 0; car.resL = car.resL || []; car.resL.length = 0; car.decT = 0; car.stopT = 0; car.waitT = 0;
    car.xok = null; car.xT = 0; car.passing = null; car.dead = false; car.stuckT = 0;
    car.horn = 3 + rng.next() * 5; car.hitT = 0; car.thr = 0.05 + (car.id * 7 % 11) * 0.011; car.lag = 0; car.far = false;
    car.spin = rng.next() * 6; car.steer = 0; car.ind = 0; car.braking = false; car.accNow = 0;
    car.yaw = 0; car.yawRate = 0; car.roll = 0; car.dive = 0; car.lat = 0; car.blocker = null; car.waitBy = 0;
    car.lightsOn = false; car.loose = null; car.off = null; car.dmg = null; car.daze = 0;
    car.rush = null; car.side = 0; car.sideT = 0; car.sideV = 0; car.sideK = 0; car.lead = null; car.yieldT = 0; car.yieldV = 0; car.beta = 0; car.beacon = false; car.keep = null; car.mark = null; car.hold = false; car.rev = 0; car.tr = null;
    // (a few of the tuned ones cruise with their floor lighting on)
    const N = S.kit.tuned ? neonOf(P) : null;
    car.neon = !!N && N.on < 0.22;
    this.extend(car);
    this.place(car, 0);
    this.cars.push(car);
  }
  removeCar(i) {
    const car = this.cars[i];
    car.out = true; this.crash.forget(car);
    this.cars[i] = this.cars[this.cars.length - 1]; this.cars.pop();
    for (const P of car.plan) { const a = P.cars; if (a) { const k = a.indexOf(car); if (k >= 0) { a[k] = a[a.length - 1]; a.pop(); } } }
    this.release(car);
    this.dropBody(car); if (car.rigR) { this.putRig(car.rigR); car.rigR = null; } car.ride = null;
    if (car.colsIn) { this.col._remove(car.cols[0]); car.colsIn = false; }
    car.plan.length = 0; car.route.length = 0;
    this.spare.push(car);
  }
  // cars too far away, stuck for good out of sight, or at the end of the road
  cull(px, pz) {
    for (let i = this.cars.length - 1; i >= 0; i--) {
      const c = this.cars[i], d = Math.hypot(c.x - px, c.z - pz);
      if (c.loose) { if (d > DESPAWN_R + 40) this.removeCar(i); continue; }
      if (c.keep && !(c.dead && d > DESPAWN_R)) continue;
      const hidden = d > VIEW_SAFE || !this.inView(c.x, c.y, c.z, 3.5);
      if (c.rush) { if (d > DESPAWN_R + 60 || (c.stuckT > 25 && d > 90 || c.dead && c.v < 0.5) && hidden) this.removeCar(i); continue; }
      if (d > DESPAWN_R || ((c.dead || c.stuckT > 40) && hidden) || this.cars.length > this.target + 6 && d > SIM_R * 0.8 && hidden) this.removeCar(i);
    }
  }

  // ---------------------------------------------------------------- routes and the plan
  // a destination a few hundred metres on (near the player, so the traffic stays round them)
  growRoute(car) {
    const n = car.routeEnd, inE = car.route[car.route.length - 1];
    let seg = null;
    for (let t = 0; t < 4 && !seg; t++) {
      const E = this.cands.length ? this.cands[Math.floor(this.rng.next() * this.cands.length)] : null;
      if (!E) break;
      const dest = this.rng.next() < 0.5 ? E.e.a : E.e.b;
      if (Math.hypot(dest.x - n.x, dest.z - n.z) < 160) continue;
      seg = this.net.route(n, inE, dest, 2500);
      if (seg && (!seg.length || this.net.traps.has(seg[seg.length - 1], dest))) seg = null;
    }
    if (!seg) seg = this.wander(n, inE, 5);
    if (!seg.length) return false;
    let m = n;
    for (const e of seg) { car.route.push(e); m = other(e, m); }
    car.routeEnd = m;
    if (car.ri > 6) { car.route.splice(0, car.ri); car.ri = 0; }
    return true;
  }
  // somewhere to go: from the end of what is planned already to junction n
  aim(car, n) {
    const last = car.plan[car.plan.length - 1];
    if (!last || !last.run) return false;
    const seg = last.to === n ? [] : this.net.route(last.to, last.e, n, 3500);
    if (!seg) return false;
    car.route.length = car.ri + 1; car.routeEnd = last.to; car.dead = false;
    let m = last.to;
    for (const e of seg) { car.route.push(e); m = other(e, m); }
    car.routeEnd = m;
    return true;
  }
  // a car from elsewhere (a meet) joins the traffic: at s on run R
  joinLane(P, R, s, v) {
    const car = this.spare.pop() || { m: new THREE.Matrix4(), mw: new THREE.Matrix4(), plan: [], route: [], cols: null, colsIn: false, body: null, tx: null, q: 2 };
    this.initCar(car, P, R, s);
    car.v = v;
    return car;
  }
  // a few edges at random (mostly straight on, never back)
  wander(n, inE, k) {
    const out = [];
    for (let i = 0; i < k; i++) {
      let tot = 0;
      const opts = [];
      for (const e of n.edges) {
        if (e === inE || !drivable(e, n)) continue;
        const t = inE ? turnOf(inE, n, e) : 'S';
        if (t === 'U' || (inE && !mayTurn(inE, n, e)) || this.net.traps.has(e, other(e, n))) continue;
        const w = (t === 'S' ? 3 : t === 'L' ? 1.4 : 1.1) * (RANK[e.road.kind] === 1 ? 0.35 : 1);
        opts.push([e, w]); tot += w;
      }
      if (!opts.length) break;
      let r = this.rng.next() * tot, pick = opts[0][0];
      for (const [e, w] of opts) { r -= w; if (r <= 0) { pick = e; break; } }
      out.push(pick);
      inE = pick; n = other(pick, n);
    }
    return out;
  }
  laneFor(e, from, next, car) {
    const nl = laneOffsets(e.road).length;
    if (nl < 2) return 0;
    if (!next) return car.lanePref;
    const t = turnOf(e, other(e, from), next);
    return t === 'L' ? 1 : t === 'R' ? 0 : car.lanePref;
  }
  // keep about 90 m of lane pieces ahead
  extend(car) {
    const plan = car.plan;
    let ahead = plan[car.pi].total - car.s;
    for (let k = car.pi + 1; k < plan.length; k++) ahead += plan[k].total;
    while (ahead < 90 && !car.dead) {
      if (car.ri + 2 >= car.route.length && !this.growRoute(car) && car.ri + 1 >= car.route.length) { car.dead = true; break; }
      car.ri++;
      const e = car.route[car.ri], last = plan[plan.length - 1], from = last.to;
      const R = this.net.run(e, from, this.laneFor(e, from, car.route[car.ri + 1], car));
      const C = this.net.conn(last, R);
      plan.push(C, R);
      this.obstacles(R);
      ahead += C.total + R.total;
    }
  }
  // position on the plan at ds from the car's origin
  planAt(car, ds, o) {
    const plan = car.plan;
    let k = car.pi, s = car.s + ds;
    while (s < 0 && k > 0) { k--; s += plan[k].total; }
    while (s > plan[k].total && k < plan.length - 1) { s -= plan[k].total; k++; }
    plan[k].at(s, o);
    o.k = k; o.ps = s;
    return o;
  }
  // how far along the plan piece k starts (from the car's origin)
  distTo(car, k, s) {
    let d = -car.s;
    if (k >= car.pi) for (let i = car.pi; i < k; i++) d += car.plan[i].total;
    else for (let i = k; i < car.pi; i++) d -= car.plan[i].total;
    return d + s;
  }

  // ---------------------------------------------------------------- obstacles in the lane
  // Cars parked at the kerb, the player's parked car, roadworks and anything else standing in
  // a run's lane: where the traffic must steer round them (shift: + toward the centre line)
  // and whether that takes it over the centre line.
  obstacles(R) {
    if (R.obsGen === this.spotGen && this.clock - R.obsT < 6) return R.obs;
    R.obsGen = this.spotGen; R.obsT = this.clock;
    const out = R.obs || (R.obs = []);
    out.length = 0;
    const r = R.road, half = r.w / 2, o = R.o;
    const x0 = R.x[0], z0 = R.z[0], dx = R.dx, dz = R.dz, len = R.total;
    const items = [];
    const add = (pts) => {
      let s0 = Infinity, s1 = -Infinity, l0 = Infinity, l1 = -Infinity;
      for (let i = 0; i < pts.length; i += 2) {
        const ex = pts[i] - x0, ez = pts[i + 1] - z0;
        const s = ex * dx + ez * dz, l = -ex * dz + ez * dx;
        s0 = Math.min(s0, s); s1 = Math.max(s1, s); l0 = Math.min(l0, l); l1 = Math.max(l1, l);
      }
      if (s1 < -3 || s0 > len + 3 || l1 < -1.15 || l0 > 1.15) return;
      items.push({ s0, s1, l0, l1 });
    };
    const bx0 = Math.min(R.x[0], R.x[R.n - 1]) - 5, bx1 = Math.max(R.x[0], R.x[R.n - 1]) + 5;
    const bz0 = Math.min(R.z[0], R.z[R.n - 1]) - 5, bz1 = Math.max(R.z[0], R.z[R.n - 1]) + 5;
    const carPts = (x, z, yaw, S) => {
      const fx = Math.sin(yaw), fz = Math.cos(yaw), lx = Math.cos(yaw), lz = -Math.sin(yaw), w = S.hw + 0.05;
      return [x + fx * S.zMax + lx * w, z + fz * S.zMax + lz * w, x + fx * S.zMax - lx * w, z + fz * S.zMax - lz * w,
        x + fx * S.zMin + lx * w, z + fz * S.zMin + lz * w, x + fx * S.zMin - lx * w, z + fz * S.zMin - lz * w];
    };
    for (const sp of this.spotsNear((bx0 + bx1) / 2, (bz0 + bz1) / 2, Math.max(bx1 - bx0, bz1 - bz0) / 2 + 4)) add(carPts(sp.x, sp.z, sp.yaw, sp.S));
    if (this.mine) add(carPts(this.mine.x, this.mine.z, this.mine.yaw, this.mine.S));
    for (const B of this.crash.wrecks) add(carPts(B.x, B.z, B.yaw, B.S));
    const ry = R.y[0];
    for (const c of this.col.query(bx0, bz0, bx1, bz1)) {
      if (c.veh || c.t === 1) continue;
      if (c.y1 < ry + 0.25 || c.y0 > ry + 1.8) continue;
      if (c.t === 2) add([c.x0, c.z0, c.x1, c.z0, c.x1, c.z1, c.x0, c.z1]);
      else add([c.x0, c.z0, c.x1, c.z0, c.x1, c.z1, c.x0, c.z1]);
    }
    if (!items.length) return out;
    items.sort((a, b) => a.s0 - b.s0);
    const lo = -(half - o) + 1.0, hi = o + half - 1.0;
    const twoWay = r.kind !== 'lane';
    let cur = null;
    for (const it of items) {
      // pass on the side away from it
      const shift = clamp((it.l0 + it.l1) / 2 < 0 ? it.l1 + 1.12 : it.l0 - 1.12, lo, hi);
      if (cur && it.s0 < cur.s1 + 5) {
        cur.s1 = Math.max(cur.s1, it.s1);
        if (Math.abs(shift) > Math.abs(cur.shift)) cur.shift = shift;
      } else {
        cur = { s0: it.s0, s1: it.s1, shift };
        out.push(cur);
      }
    }
    for (const q of out) q.cross = twoWay && R.nl === 1 && q.shift + 0.9 > o + 0.15;
    return out;
  }
  // the sideways offset at ps on piece k of a plan: through a junction too, easing into the
  // offset round something just past the mouth of the next run (or out of one just before the
  // end of the last), so the body does not jump sideways where the pieces meet
  latOn(plan, k, ps) {
    const P = plan[k];
    if (P.run) return this.latAt(P, ps);
    let v = 0;
    const N = plan[k + 1], B = plan[k - 1];
    if (N && N.run && N.obs && N.obs.length) v = this.latAt(N, ps - P.total);
    if (B && B.run && B.obs && B.obs.length) { const w = this.latAt(B, B.total + ps); if (Math.abs(w) > Math.abs(v)) v = w; }
    return v;
  }
  // the sideways offset of a car's axle at s on run R
  latAt(R, s) {
    const obs = R.obs;
    if (!obs || !obs.length) return 0;
    let best = 0;
    for (const q of obs) {
      const k = s < q.s0 ? 1 - (q.s0 - s) / 9 : s > q.s1 ? 1 - (s - q.s1) / 6 : 1;
      if (k <= 0) continue;
      const v = q.shift * smooth(k);
      if (Math.abs(v) > Math.abs(best)) best = v;
    }
    return best;
  }
  // a car coming the other way through the stretch where we would be on its side
  oncoming(R, q) {
    const Q = this.net.peek(R.e, R.to, 0);
    if (!Q || !Q.cars) return false;
    const a = R.total - q.s1 - 6, b = R.total - q.s0 + 8;
    for (const c of Q.cars) if (c.s + c.S.zMin < b && c.s + c.S.zMax > a - 45) return true;
    return false;
  }

  // ---------------------------------------------------------------- junctions
  // where two connectors through a junction come within a car's width of each other: the
  // distance along each to that point (null: they never meet)
  conflictPt(C1, C2) {
    const cache = this._cp || (this._cp = new Map());
    const key = C1.key + ':' + C2.key;
    let r = cache.get(key);
    if (r !== undefined) return r;
    r = null;
    // (the first place the two paths come within a car's width; for two ways into the same
    // lane, the merge at the latest)
    if (C1.A !== C2.A) {
      const lim = 2.3 * 2.3;
      for (let i = 0; i < C1.n && !r; i++) {
        let bj = -1, bd = lim;
        for (let j = 0; j < C2.n; j++) {
          const d = (C1.x[i] - C2.x[j]) ** 2 + (C1.z[i] - C2.z[j]) ** 2;
          if (d < bd) { bd = d; bj = j; }
        }
        if (bj >= 0) r = { a: C1.s[i], b: C2.s[bj] };
      }
      if (!r && C1.B === C2.B) r = { a: Math.max(0, C1.total - 2), b: Math.max(0, C2.total - 2) };
    }
    cache.set(key, r);
    return r;
  }
  // how far two ways out of the same lane run side by side (closer than a car's width)
  diverge(P, Q) {
    const m = P.divs || (P.divs = new Map());
    let d = m.get(Q);
    if (d !== undefined) return d;
    const T = Math.min(P.total, Q.total);
    d = T;
    for (let s = 0.5; s < T; s += 0.5) {
      P.at(s, PA); Q.at(s, PB);
      if ((PA.x - PB.x) ** 2 + (PA.z - PB.z) ** 2 > 2.4 * 2.4) { d = s; break; }
    }
    m.set(Q, d);
    return d;
  }
  // how far a car has got along connector C (its origin; negative before it)
  progress(car, C) {
    const plan = car.plan, k = plan.indexOf(C);
    if (k < 0) return Infinity;
    return this.distTo(car, k, 0) * -1;
  }
  // a car's claims on the junctions ahead (one, or a few close together taken as one)
  resFor(car, C) {
    for (const q of car.resL) if (q.C === C) return q;
    return null;
  }
  reserve(car, C, upTo) {
    let q = this.resFor(car, C);
    if (!q) { q = { car, C, upTo }; car.resL.push(q); (C.node.res || (C.node.res = [])).push(q); }
    q.upTo = upTo;
  }
  // give up one claim, or all of them
  release(car, q) {
    if (!q) { while (car.resL.length) this.release(car, car.resL[car.resL.length - 1]); return; }
    const res = q.C.node.res;
    if (res) { const i = res.indexOf(q); if (i >= 0) { res[i] = res[res.length - 1]; res.pop(); } }
    const i = car.resL.indexOf(q);
    if (i >= 0) car.resL.splice(i, 1);
  }
  // does reservation q (another car in or entering the junction) cross connector C?
  crosses(C, q) {
    const cp = this.conflictPt(C, q.C);
    if (!cp) return false;
    const pr = this.progress(q.car, q.C);
    if (pr + q.car.S.zMin > cp.b + 1.2) return false;               // its tail is past the spot
    if (q.upTo < 1 && q.upTo * q.C.total + q.car.S.zMax < cp.b - 1.5) return false;   // it waits short of it
    return true;
  }
  // May this car drive from run R into the junction along C? 0: no; 1: yes; between: only as
  // far as that fraction of C (turning right: into the box to wait for the oncoming traffic).
  mayEnter(car, R, C, dStop, inBox) {
    // (why not: the light, a stop sign, no room, someone in the box, someone coming; a long
    // wait for anything but the light makes a driver bolder, never careless of the box)
    const node = C.node, v = car.v;
    this.why = 'light';
    if (!inBox) {
      if (R.inner) { /* a few metres after the last junction: that one's light governs */ }
      else if (R.rule === 'signal' && !car.rush) {
        const S = signalState(node, this.g.signalTime || 0), st = S[R.axis];
        // (a green arrow: right turns go, the oncoming traffic stands)
        if (!(C.turn === 'R' && (R.axis === 'x' ? S.arrX : S.arrZ))) {
          if (st === 'r') return 0;
          if (st === 'y' && dStop > v * v / (2 * 4.5) + 0.3) return 0;
        }
      } else if (R.rule === 'stop' && car.stopT < 0.7 && !car.rush) { this.why = 'stop'; return 0; }
      // (a siren, or somebody racing up to it: they hold back)
      if (!car.rush && node.callT > this.clock - 0.5 && !R.inner) { this.why = 'light'; return 0; }
      // no stopping in the box: room on the far side first
      this.why = 'room';
      const B = C.B;
      for (const o of occ(B)) if (o.s + o.S.zMin < car.S.zMax - car.S.zMin + 1.5 && o.v < 2.5) return 0;
      if (this.peds.length && this.pedsOn(C)) return 0;
    }
    this.why = 'box';
    if (node.res) for (const q of node.res) if (q.car !== car && this.crosses(C, q)) return 0;
    this.why = 'priority';
    if (car.waitT > 15 || car.rush) return 1;
    // cars coming at the junction with the right of way
    const turnR = C.turn === 'R', minor = R.rule === 'stop' || R.rule === 'yield' || R.inner;
    const sig = node.signal ? signalState(node, this.g.signalTime || 0) : null;
    if (!turnR && !minor) return 1;
    let upTo = 1;
    for (const e of node.edges) {
      if (e === R.e || !RANK[e.road.kind]) continue;
      const from = other(e, node);
      if (!drivable(e, from)) continue;
      const nl = laneOffsets(e.road).length;
      for (let li = 0; li < nl; li++) {
        const A = this.net.peek(e, from, li);
        if (!A || !A.cars) continue;
        for (const o of A.cars) {
          const oc = o.plan[o.pi + 1];
          if (!oc || oc.node !== node || o.plan[o.pi] !== A) continue;
          if (this.resFor(o, oc)) continue;               // in the box: checked above
          if (sig && !A.inner && A.rule === 'signal' && sig[A.axis] === 'r' && o.granted !== oc) continue;   // it stops for its light
          const d = A.total - o.s - o.S.zMax;
          if (d > 45 || o.v < 1) continue;                // stopped there: it waits for us
          const cp = this.conflictPt(C, oc);
          if (!cp) continue;
          const tta = d / Math.max(o.v, 1);
          if (minor && tta < 4.5) return 0;
          if (turnR && tta < 5.5) {
            if (R.rule !== 'signal' || R.inner || inBox) return inBox ? car.upTo : 0;
            upTo = Math.min(upTo, clamp((cp.a - 2.5 - car.S.zMax) / C.total, 0.1, 1));
          }
        }
      }
    }
    return upTo;
  }
  // a pedestrian (the hook) on the path through the junction
  pedsOn(C) {
    for (const p of this.peds) {
      if (Math.abs(p.x - C.node.x) > 25 || Math.abs(p.z - C.node.z) > 25) continue;
      for (let i = 0; i < C.n; i += 2) if ((C.x[i] - p.x) ** 2 + (C.z[i] - p.z) ** 2 < (1.8 + (p.r || 0.4)) ** 2) return true;
    }
    return false;
  }

  // ---------------------------------------------------------------- driving
  // the acceleration a car wants now (intelligent driver model against everything ahead)
  think(car, dt) {
    const S = car.S, plan = car.plan, pi = car.pi, v = car.v, wet = this.wet;
    const hot = car.rush, b = (wet ? 2.2 : 2.8) * (hot ? hot.brk || 1.9 : 1), a = car.acc * (wet ? 0.8 : 1) * (hot ? hot.a : 1);
    const T = hot ? 0.4 : car.T + (wet ? 0.5 : 0), s0 = hot ? 1.5 : wet ? 2.6 : 2.0;
    const look = Math.max(32, v * v / (2 * b) + v * 2 + 14);
    // the speed the road allows, now and ahead (bends, junctions)
    const U = car.rush, vf = car.vf * (U ? U.f : 1);
    // (a car in a hurry slides round even a tight corner)
    const vm = (P) => (U && P.conn ? (U.race ? (P.turn === 'S' ? P.vmax * vf * 1.15 : Math.max(P.vmax * U.bend, 7)) * (wet ? 0.85 : 1) : Math.max(P.vmax * vf, wet ? 4 : 5.2)) : P.vmax * vf);
    let v0 = vm(plan[pi]), d = plan[pi].total - car.s;
    for (let k = pi + 1; k < plan.length && d < look + 30; k++) {
      const vk = vm(plan[k]);
      v0 = Math.min(v0, Math.sqrt(vk * vk + 2 * b * 0.7 * Math.max(0, d - S.zMax)));
      d += plan[k].total;
    }
    v0 = Math.max(1, v0 * (wet ? 0.86 : 1));
    if (car.yieldT > 0 && !U) v0 = Math.min(v0, car.yieldV);
    if (car.hitT > 0) v0 = 0.01;
    const free = 1 - Math.pow(v / v0, 4);
    let acc = a * free;
    const sq = Math.sqrt(a * b);
    car.blocker = null;
    const ob = (gap, vl, s0x, Tx, who) => {
      const ss = s0x + Math.max(0, v * Tx + v * (v - vl) / (2 * sq));
      const g = Math.max(0.05, gap);
      const ai = a * (free - (ss / g) * (ss / g));
      if (ai < acc) { acc = ai; car.blocker = who; }
    };
    // the car ahead in our lane
    let L = null, Ld = Infinity, off = -car.s;
    for (let k = pi; k < plan.length && off < look; k++) {
      const P = plan[k];
      if (P.cars) for (const o of P.cars) {
        if (o === car) continue;
        const ds = off + o.s;
        if (ds > 0 && ds < Ld) { Ld = ds; L = o; }
      }
      // a car just ahead that turns the other way out of our lane: still in our way at first
      if (P.conn && P.A.outs) for (const Cx of P.A.outs) {
        if (Cx === P || !Cx.cars || !Cx.cars.length) continue;
        const dv = this.diverge(P, Cx);
        for (const o of Cx.cars) {
          if (o === car || o.s + o.S.zMin > dv) continue;
          const ds = off + o.s;
          if (ds > 0 && ds < Ld) { Ld = ds; L = o; }
        }
      }
      if (L) break;
      off += P.total;
    }
    car.lead = L; car.leadD = Ld;
    // (pulled out beside it there is room to go by)
    if (L && !(U && !L.rush && Math.abs(car.lat - L.lat) > S.hw + L.S.hw + 0.12)) ob(Ld - S.zMax + L.S.zMin, L.v, s0, T, L);
    // the line a racer pulls up at
    if (car.mark) { const k = plan.indexOf(car.mark.R); if (k >= pi) { const dm = this.distTo(car, k, car.mark.s) - S.zMax; if (dm > -1.5) ob(dm + 0.8, 0, 0.8, 0.3, 'mark'); } }
    // the next junction: at the end of this run, or of the one after the connector we are in
    const kR = plan[pi].run ? pi : pi + 1;
    const R = plan[kR] && plan[kR].run ? plan[kR] : null, C = R && plan[kR + 1] && plan[kR + 1].conn ? plan[kR + 1] : null;
    const dStop = C ? this.distTo(car, kR, R.stopS) - S.zMax : Infinity;
    // (the light changed while we were still short of the line, and there is room to stop)
    if (C && !U && car.granted === C && R.rule === 'signal' && !R.inner && car.upTo >= 1 && dStop > 0.5) {
      const S1 = signalState(C.node, this.g.signalTime || 0), st = C.turn === 'R' && (R.axis === 'x' ? S1.arrX : S1.arrZ) ? 'g' : S1[R.axis];
      if ((st === 'r' && dStop > v * v / (2 * 5.5) + 0.5) || (st === 'y' && dStop > v * v / (2 * 4.5) + 0.3)) {
        car.granted = null; car.chain.length = 0; this.release(car);
      }
    }
    const has = C && (car.granted === C || car.chain.includes(C));
    if (U && !has && dStop < 18 + v * 1.6 && !car.hold) C.node.callT = this.clock;
    if (C && !has && dStop < Math.max(v * v / (2 * b) + 9, 16)) {
      if (dStop < 1.6 && v < 0.25) car.stopT += dt; else if (dStop > 3) car.stopT = 0;
      if ((car.decT -= dt) <= 0) {
        car.decT = 0.15 + this.rng.next() * 0.1;
        let g = this.mayEnter(car, R, C, dStop, false), why = this.why;
        // junctions a few metres apart are one junction: in only if we can get through them all
        const ch = this._ch || (this._ch = []);
        ch.length = 0;
        if (g > 0 && C.B.inner) {
          if (g < 1) { g = 0; why = 'priority'; }
          let Ck = C, k = kR + 1;
          while (g > 0 && Ck.B.inner && ch.length < 3) {
            const Bn = plan[k + 1], Cn = plan[k + 2];
            if (Bn !== Ck.B || !Cn || !Cn.conn) break;
            const gn = this.mayEnter(car, Bn, Cn, 0, false);
            if (gn < 1) { g = 0; why = this.why; break; }
            ch.push(Cn); Ck = Cn; k += 2;
          }
        }
        car.why = g > 0 ? '' : why;
        if (g > 0) {
          car.granted = C; car.upTo = g; car.waitT = 0; this.reserve(car, C, g);
          car.chain.length = 0;
          for (const Cn of ch) { car.chain.push(Cn); this.reserve(car, Cn, 1); }
        }
      }
      if (car.granted !== C) {
        ob(dStop + 0.8, 0, 0.8, 0.3, 'junction');
        if (v < 0.3 && dStop < 4 && car.why !== 'light') car.waitT += dt;
      }
    }
    // waiting in the box to turn right
    if (car.granted && car.upTo < 1) {
      const Cg = car.granted, k = plan.indexOf(Cg);
      if (k >= 0) {
        if ((car.decT -= dt) <= 0) {
          car.decT = 0.2;
          if (k === pi) {
            const g = this.mayEnter(car, Cg.A, Cg, 0, true);
            if (g >= 1) { car.upTo = 1; const q = this.resFor(car, Cg); if (q) q.upTo = 1; }
          }
        }
        if (car.upTo < 1) {
          const dh = this.distTo(car, k, car.upTo * Cg.total) - S.zMax;
          ob(dh + 0.8, 0, 0.8, 0.3, 'turn');
          if (v < 0.3) car.waitT += dt;
        }
      }
    }
    // level crossings: barriers, and a halt before every one
    for (let k = pi; k < Math.min(plan.length, pi + 3); k++) {
      const P = plan[k];
      if (!P.run || !P.xstops.length) continue;
      for (const xs of P.xstops) {
        if (car.xok === xs) continue;
        const dx = this.distTo(car, k, xs.s) - S.zMax;
        if (dx < -0.5 || dx > look) continue;
        if (xs.X.on || xs.X.k > 0.02) { ob(dx + 0.8, 0, 0.8, 0.3, 'crossing'); car.xT = 0; continue; }
        if (U) continue;
        if (dx < 1.6 && v < 0.3) { car.xT += dt; if (car.xT > 1.0) { car.xok = xs; car.xT = 0; continue; } }
        ob(dx + 0.8, 0, 0.8, 0.3, 'crossing');
      }
    }
    // parked cars and works ahead: wait for the oncoming lane to clear before going round
    for (let k = pi; k < Math.min(plan.length, pi + 3); k++) {
      const P = plan[k];
      if (!P.run || !P.obs || !P.obs.length) continue;
      for (const q of P.obs) {
        if (!q.cross || car.passing === q) continue;
        const dq = this.distTo(car, k, q.s0 - 9.5) - S.zMax;
        if (dq > look || this.distTo(car, k, q.s1) < 0) continue;
        if (dq < 0.5) { car.passing = q; continue; }       // already round it
        if (this.oncoming(P, q)) ob(dq + 0.8, 0, 0.8, 0.4, 'parked');
        else if (dq < 25) car.passing = q;
      }
    }
    // the player, the player's car, buses, pedestrians, cars round an obstacle: anything in
    // our path ahead
    if (this.movers.length) {
      let pts = null;
      const lim0 = S.hw + (U ? 0.08 : 0.3);
      for (const m of this.movers) {
        if (m.owner === car) continue;
        const ex = m.x - car.x, ez = m.z - car.z;
        if (ex * ex + ez * ez > (look + 6) ** 2 || ex * car.fx + ez * car.fz < 0) continue;
        if (!pts) {
          // where our body will be as it goes by (between its axles, as place() puts it: the
          // rear one still coming over when the front has moved out)
          pts = this._pts || (this._pts = []); pts.length = 0;
          const W = S.wheel, tw = -W.zr / (W.zf - W.zr);
          for (let ds = S.zMax; ds < look; ds += 1.6) {
            this.planAt(car, ds + W.zr, PC); const lr = this.latOn(plan, PC.k, PC.ps) + car.side;
            this.planAt(car, ds + W.zf, PC); const lf = this.latOn(plan, PC.k, PC.ps) + car.side;
            const lt = lr + (lf - lr) * tw;
            this.planAt(car, ds, PC);
            pts.push(PC.x - PC.dz * lt, PC.z + PC.dx * lt, ds);
          }
        }
        const lim = lim0 + m.r;
        for (let i = 0; i < pts.length; i += 3) {
          const qx = m.x - pts[i], qz = m.z - pts[i + 1];
          if (qx * qx + qz * qz < lim * lim) {
            const vl = Math.max(0, m.vx * car.fx + m.vz * car.fz);
            ob(pts[i + 2] - S.zMax - 0.6, vl, 1.6, 0.9, m.kind);
            break;
          }
        }
      }
    }
    if (car.hold) return -5;
    return Math.max(-9, Math.min(a, acc));
  }
  // where in the road to drive: over to the kerb to let a car in a hurry by, out round a slower
  // one for the car in a hurry (0: in the middle of its lane)
  sideways(car) {
    const P = car.plan[car.pi], S = car.S, U = car.rush;
    if (!P.run) { car.sideT = 0; return; }
    const half = P.road.w / 2, clear = (a, b) => { for (const q of P.obs || []) if (q.s1 > car.s + a && q.s0 < car.s + b) return false; return true; };
    if (!U) {
      const room = P.nl > 1 ? (P.li ? 0.5 : 0) : Math.min(1.5, half - P.o - S.hw - 0.3);
      car.sideT = car.yieldT > 0 && room > 0.15 && P.road.kind !== 'lane' && P.total - car.s > 9 && clear(-6, 24) ? -room : 0;
      return;
    }
    // the slower car: just ahead, or beside us still
    let L = car.lead && !car.lead.rush && car.leadD < 16 + car.v * 1.6 ? car.lead : null;
    if (P.cars) for (const o of P.cars) if (o !== car && !o.rush && o.s < car.s + 1 && o.s + o.S.zMax > car.s + S.zMin - 1.5) L = o;
    if (!L || !clear(-4, 30)) { car.sideT = 0; return; }
    const want = (L.lat || 0) + S.hw + L.S.hw + 0.3, own = P.o - S.hw - 0.1, over = P.o + half - S.hw - 0.5;
    let ok = false;
    if (want <= own || P.nl > 1 && P.li > 0) {
      ok = true;
      if (P.li > 0) { const Q = this.net.peek(P.e, P.from, 0); if (Q && Q.cars) for (const o of Q.cars) if (o.s > car.s - 9 && o.s < car.s + 16) ok = false; }
    } else if (want <= over && P.total - car.s > 26 + car.v) {
      ok = true;
      for (let li = 0; li < P.nl && ok; li++) { const Q = this.net.peek(P.e, P.to, li); if (Q && Q.cars) for (const o of Q.cars) { const g = P.total - o.s - car.s; if (g > -8 && g < 70 + o.v * 2) ok = false; } }
    }
    car.sideT = ok ? want : Math.min(car.side, Math.max(0, own));
  }
  // who has to make room for whom
  makeRoom(dt) {
    for (const c of this.cars) if (c.yieldT > 0) c.yieldT -= dt;
    if ((this.roomT = (this.roomT || 0) - dt) > 0) return;
    this.roomT = 0.2;
    for (const r of this.cars) {
      if (!r.rush || r.rush.quiet) continue;
      const far = r.beacon ? 75 : 45;
      for (const c of this.cars) {
        if (c.rush || c === r) continue;
        const dx = c.x - r.x, dz = c.z - r.z, a = dx * r.fx + dz * r.fz, f = c.fx * r.fx + c.fz * r.fz;
        if (a < -6 || a > far || Math.abs(dx * r.fz - dz * r.fx) > 9 || (f < 0.5 && !(r.beacon && f < -0.5))) continue;
        c.yieldT = 1.3; c.yieldV = r.beacon ? 2.8 : 6;
      }
    }
  }

  stepCar(car, dt) {
    if (dt <= 0) return;
    this.extend(car);
    // (somebody who is not looking where they are going)
    if (car.daze > 0) { this.crash.dazed(car, dt); if (car.loose) return; }
    let acc = car.daze > 0 ? 0.2 : this.think(car, dt);
    if (car.off && car.v > 3.4) acc = Math.min(acc, -0.5);
    const was = car.v;
    car.v = Math.max(0, car.v + acc * dt);
    car.accNow = (car.v - was) / dt;
    car.braking = acc < -0.7 || (car.v < 0.15 && car.blocker !== null);
    car.hitT = Math.max(0, car.hitT - dt);
    // stuck, and losing patience
    if (car.v < 0.1) car.stuckT += dt; else if (car.v > 0.5) car.stuckT = 0;
    if (car.v < 0.2 && (car.blocker === 'player' || car.blocker === 'car') && car.stuckT > 2.5) {
      if ((car.horn -= dt) <= 0) { car.horn = 5 + this.rng.next() * 6; this.sounds.push({ type: 'horn', x: car.x, z: car.z, S: car.S }); }
    }
    if ((car.sideK -= dt) <= 0) { car.sideK = 0.15 + (car.id % 5) * 0.02; this.sideways(car); }
    if (car.side !== car.sideT) { const m = Math.min(car.rush ? 3 : 1.6, car.v * 0.3), want = clamp((car.sideT - car.side) * 2.2, -m, m); car.sideV += (want - car.sideV) * Math.min(1, dt * 6); const n = car.side + car.sideV * dt; if ((car.sideT - n) * (car.sideT - car.side) <= 0 || Math.abs(car.sideT - n) < 0.004) { car.side = car.sideT; car.sideV = 0; } else car.side = n; }
    this.advance(car, car.v * dt);
    // indicators: the turn at the next junction, from 35 m out
    const k = car.plan[car.pi].conn ? car.pi : car.pi + 1, C = car.plan[k];
    car.ind = C && C.conn && C.turn !== 'S' && this.distTo(car, k, 0) < 35 ? (C.turn === 'L' ? 1 : -1) : 0;
    car.lightsOn = U.uLamps.value > car.thr || this.rain > 0.35 || this.fog > 0.3;
    this.place(car, dt);
  }
  advance(car, ds) {
    const plan = car.plan;
    car.s += ds;
    while (car.s > plan[car.pi].total) {
      if (car.pi >= plan.length - 1) { car.s = plan[car.pi].total; car.v = 0; break; }
      const P = plan[car.pi];
      car.s -= P.total;
      const a = P.cars; if (a) { const i = a.indexOf(car); if (i >= 0) { a[i] = a[a.length - 1]; a.pop(); } }
      car.pi++;
      occ(plan[car.pi]).push(car);
      if (P.conn && car.granted === P) { car.granted = car.chain.length ? car.chain.shift() : null; car.upTo = 1; }
      if (P.run) { car.stopT = 0; car.waitT = 0; car.passing = null; }
    }
    // the junction behind is free once the tail is out of it
    for (let i = car.resL.length - 1; i >= 0; i--) {
      const q = car.resL[i], k = plan.indexOf(q.C);
      if (k < 0 || (k < car.pi && this.distTo(car, k, q.C.total) < car.S.zMin - 0.3)) this.release(car, q);
    }
    // forget the pieces behind (one is kept for the rear axle)
    while (car.pi > 1) {
      const P = plan.shift();
      car.pi--;
      const q = this.resFor(car, P);
      if (q) this.release(car, q);
    }
  }
  // the body on its axles: front and rear axle points on the plan (with the offset round
  // obstacles), the slope between them, a little dive and roll
  place(car, dt) {
    const S = car.S, W = S.wheel, plan = car.plan;
    this.planAt(car, W.zf, PA); this.planAt(car, W.zr, PB);
    // (moving over to the side the nose goes first)
    const yv = car.side || car.sideV ? clamp(car.sideV * (W.zf - W.zr) / Math.max(car.v, 3), -0.6, 0.6) / 2 : 0;
    const lf = this.latOn(plan, PA.k, PA.ps) + car.side + yv, lr = this.latOn(plan, PB.k, PB.ps) + car.side - yv;
    let fx = PA.x - PA.dz * lf, fz = PA.z + PA.dx * lf, rx = PB.x - PB.dz * lr, rz = PB.z + PB.dx * lr;
    if (car.off) { _f.x = fx; _f.z = fz; _r.x = rx; _r.z = rz; if (!Crash.ease(car.off, dt, car.v, _f, _r)) car.off = null; fx = _f.x; fz = _f.z; rx = _r.x; rz = _r.z; }
    const t = -W.zr / (W.zf - W.zr);
    const x = rx + (fx - rx) * t, z = rz + (fz - rz) * t, y = PB.y + (PA.y - PB.y) * t;
    let yaw = Math.atan2(fx - rx, fz - rz);
    const way = yaw;
    if (dt > 0 && (car.rush || car.beta)) {
      // through a bend in a hurry: the tail out, the front wheels turned against it
      const P = plan[car.pi], turn = car.rush && P.conn && P.turn !== 'S' && car.v > 4.5 ? (P.turn === 'L' ? 1 : -1) * Math.min(0.62, 0.1 + car.v * 0.055) * S.drift : 0;
      car.beta += (turn - car.beta) * (1 - Math.exp(-dt * (turn ? 5 : 2.8)));
      if (!turn && Math.abs(car.beta) < 0.004) car.beta = 0;
    }
    yaw += car.beta;
    if (dt > 0) {
      const yr = wrapA(yaw - car.yaw) / dt;
      car.yawRate += (yr - car.yawRate) * Math.min(1, dt * 8);
      car.spin = (car.spin + car.v * dt / W.r) % (Math.PI * 2);
      car.roll += (clamp(car.v * car.yawRate * 0.012 * S.soft, -0.05, 0.05) - car.roll) * Math.min(1, dt * 5);
      car.dive += (clamp(-car.accNow * 0.008 * S.soft, -0.03, 0.035) - car.dive) * Math.min(1, dt * 6);
    }
    car.x = x; car.y = y; car.z = z; car.yaw = yaw;
    car.fx = Math.sin(yaw); car.fz = Math.cos(yaw);
    car.lat = (lf + lr) / 2;
    car.steer = clamp(wrapA(Math.atan2(PA.dx, PA.dz) - way) + (lf - lr) * 0.3 - car.beta * 1.1, -0.65, 0.65);
    const pitch = -Math.atan2(PA.y - PB.y, W.zf - W.zr);
    car.mw.makeRotationFromEuler(_e.set(pitch, yaw, 0, 'YXZ')).setPosition(x, y, z);
    car.m.makeRotationFromEuler(_e.set(pitch + car.dive, yaw, car.roll, 'YXZ')).setPosition(x, y, z);
  }

  // ---------------------------------------------------------------- the road users
  mover(x, z, r, vx, vz, kind, owner) {
    const m = this.mvPool[this.movers.length] || (this.mvPool[this.movers.length] = {});
    m.x = x; m.z = z; m.r = r; m.vx = vx; m.vz = vz; m.kind = kind; m.owner = owner;
    this.movers.push(m);
  }
  gatherMovers() {
    this.movers.length = 0;
    const g = this.g, P = g.player;
    if (!P.car && !P.aboard && !(g.transit && g.transit.ride) && !(g.interiors && g.interiors.indoorK > 0.5)) {
      if (Math.abs(P.pos.y - this.T.s(P.pos.x, P.pos.z)) < 1.6) this.mover(P.pos.x, P.pos.z, 0.45, P.vel.x, P.vel.z, 'player', null);
    }
    // (on a bicycle or a scooter: the traffic goes round it and waits for it)
    const Cy = g.cycles; if (Cy) { if (Cy.on) { const b = Cy.on, s = Math.sin(b.yaw), q = Math.cos(b.yaw); for (const z of [-0.5, 0.5]) this.mover(b.x + s * z, b.z + q * z, 0.5, s * b.u, q * b.u, 'player', null); } for (const b of Cy.left) if (Math.abs(b.x - P.pos.x) + Math.abs(b.z - P.pos.z) < 90) { const s = Math.sin(b.yaw), q = Math.cos(b.yaw); for (const z of [-0.5, 0.5]) this.mover(b.x + s * z, b.z + q * z, 0.32, 0, 0, 'player', null); } }
    const V = this.drive;
    if (V) {
      const f = V.fwd(), l = V.left(), S = V.S, vx = f[0] * V.u + l[0] * V.w, vz = f[1] * V.u + l[1] * V.w;
      for (const z of [S.zMin + S.hw, (S.zMin + S.zMax) / 2, S.zMax - S.hw]) this.mover(V.x + f[0] * z, V.z + f[1] * z, S.hw + 0.05, vx, vz, 'player', null);
    }
    // the player's car, parked wherever it was left: across a lane, in a junction, on a bend.
    // A little narrower than the body, so the traffic steering round it at the kerb (the lane
    // obstacles) still fits past; anything that would touch it stops (and honks).
    const M = this.mine;
    if (M && Math.abs(M.x - P.pos.x) < SIM_R + 30 && Math.abs(M.z - P.pos.z) < SIM_R + 30) {
      const S = M.S, fx = Math.sin(M.yaw), fz = Math.cos(M.yaw), r = S.hw - 0.1;
      const n = Math.max(3, Math.ceil((S.zMax - S.zMin) / (r * 1.6)));
      for (let k = 0; k < n; k++) {
        const z = S.zMin + r + (S.zMax - S.zMin - 2 * r) * k / (n - 1);
        this.mover(M.x + fx * z, M.z + fz * z, r, 0, 0, 'player', null);
      }
    }
    if (g.transit) for (const b of g.transit.vehicles) {
      const tram = b.route.kind === 'tram';
      if ((b.route.kind !== 'bus' && !tram) || !b.head || !b.tail) continue;
      if (Math.abs(b.head.x - P.pos.x) > SIM_R + 30 || Math.abs(b.head.z - P.pos.z) > SIM_R + 30) continue;
      const vx = b.head.dx * b.v, vz = b.head.dz * b.v;
      for (let k = 0, n = tram ? 8 : 4; k < n; k++) { const t = (k + 0.5) / n; this.mover(b.tail.x + (b.head.x - b.tail.x) * t, b.tail.z + (b.head.z - b.tail.z) * t, 1.35, vx, vz, 'bus', null); }
    }
    // cars knocked out of their lane, or on their way back into it
    for (const B of this.crash.B) if (B.kind !== 'mine' && !B.gone) { const S = B.S, f0 = Math.sin(B.yaw), f1 = Math.cos(B.yaw), r = B.wreck ? S.hw - 0.1 : S.hw + 0.05; for (let k = 0; k < 4; k++) { const z = S.zMin + r + (S.zMax - S.zMin - 2 * r) * k / 3; this.mover(B.x + f0 * z, B.z + f1 * z, r, B.vx, B.vz, 'car', B.o); } }
    // cars round an obstacle, over on the other side of the road
    for (const c of this.cars) if (!c.loose && (Math.abs(c.lat) > 0.8 || c.off)) for (const z of [c.S.zMin + c.S.hw, c.S.zMax - c.S.hw]) this.mover(c.x + c.fx * z, c.z + c.fz * z, c.S.hw, c.fx * c.v, c.fz * c.v, 'car', c);
    // cars on their way out of a meet, on to the road
    for (const c of this.meets.actors) if (c.role === 'leave') for (const z of [c.S.zMin + c.S.hw, c.S.zMax - c.S.hw]) this.mover(c.x + c.fx * z, c.z + c.fz * z, c.S.hw, c.fx * c.v, c.fz * c.v, 'car', c);
    for (const p of this.peds) this.mover(p.x, p.z, p.r || 0.4, p.vx || 0, p.vz || 0, 'ped', null);
  }
  // the nearest car on path P ahead of s (for the buses): distance to its rear, or Infinity
  // (cars going our way; one across our path only close ahead, and not if it waits for us)
  aheadOnPath(P, s, half, maxD) {
    P.at(s, PA);
    const hx = PA.x, hz = PA.z;
    let best = Infinity;
    const test = (x, z, fx, fz, hw, zr, waits) => {
      if (Math.abs(x - hx) > maxD + 8 || Math.abs(z - hz) > maxD + 8) return;
      const lim = half + hw + 0.2;
      for (let d = 1; d < maxD && d < best; d += 2) {
        P.at(s + d, PB);
        if ((PB.x - x) ** 2 + (PB.z - z) ** 2 < lim * lim) {
          const along = fx * PB.dx + fz * PB.dz > 0.5;
          if (along || (d < 12 && !waits)) best = Math.min(best, d + (along ? zr : -hw));
          return;
        }
      }
    };
    for (const c of this.cars) test(c.x, c.z, c.fx, c.fz, c.S.hw, c.S.zMin, c.blocker === 'bus' && c.v < 0.5);
    const V = this.drive;
    if (V) { const f = V.fwd(); test(V.x, V.z, f[0], f[1], V.S.hw, V.S.zMin, false); }
    return best;
  }

  // ---------------------------------------------------------------- colliders
  updateColliders() {
    const p = this.g.player.pos, col = this.col;
    let n = 0;
    for (const list of [this.cars, this.meets.actors]) for (const c of list) {
      if (c.colsIn) { col._remove(c.cols[0]); c.colsIn = false; }
      if (Math.abs(c.x - p.x) + Math.abs(c.z - p.z) > COL_R * 1.4) continue;
      const q = this.capsule(c, c.cols || (c.cols = [{ t: 2, m: 0, veh: c, car: 1 }]));
      col._insert(q); c.colsIn = true; n++;
    }
    // the parked cars round the player (every few frames: they do not move)
    if ((this.frame & 3) === 0) {
      const near = this.spotsNear(p.x, p.z, COL_R, this._sn || (this._sn = []));
      const keep = this._keep || (this._keep = new Set()); keep.clear();
      for (const sp of near) { this.spotPose(sp); keep.add(sp); if (!sp.colsIn) { col._insert(sp.col); sp.colsIn = true; this.spotCols.add(sp); } }
      for (const sp of this.spotCols) if (!keep.has(sp)) { col._remove(sp.col); sp.colsIn = false; this.spotCols.delete(sp); }
    }
    n += this.spotCols.size;
    // the player's car, parked
    const M = this.mine;
    if (M) {
      if (M.colsIn) { col._remove(M.cols[0]); M.colsIn = false; }
      if (Math.abs(M.x - p.x) + Math.abs(M.z - p.z) < COL_R * 1.4) { col._insert(M.colliders()[0]); M.colsIn = true; n++; }
    }
    this.stats.cols = n;
  }
  capsule(c, out) {
    const S = c.S, q = out[0], R = S.hw;
    const za = S.zMin + R, zb = S.zMax - R;
    q.ax = c.x + c.fx * za; q.az = c.z + c.fz * za; q.bx = c.x + c.fx * zb; q.bz = c.z + c.fz * zb;
    q.r = R; q.y0 = c.y + 0.2; q.y1 = c.y + Math.min(S.h, 2.2) - 0.1;
    q.x0 = Math.min(q.ax, q.bx) - R; q.x1 = Math.max(q.ax, q.bx) + R; q.z0 = Math.min(q.az, q.bz) - R; q.z1 = Math.max(q.az, q.bz) + R;
    return q;
  }

  // ---------------------------------------------------------------- events from the car
  event(type, veh, v, body = null) {
    if (type === 'crash') {
      this.sounds.push({ type: 'crash', x: veh.x, z: veh.z, v }); if (veh === this.drive) { this.crash.jolt = Math.max(this.crash.jolt, Math.min(1, v / 13)); this.crash.jt = 0; }
    } else if (type === 'shift') this.sounds.push({ type: 'shift', x: veh.x, z: veh.z });
    else if (type === 'blow') this.sounds.push({ type: 'blow', x: veh.x, z: veh.z, v, loud: !!veh.S.kit.tuned });
    else if (type === 'bump') {
      // into a person or an animal: a soft knock (now and then), and they get out of the way
      if (v > 0.4 && this.clock - (this.bumpAt || -9) > 0.6) { this.bumpAt = this.clock; this.sounds.push({ type: 'bump', x: veh.x, z: veh.z, v }); }
      const g = this.g;
      if (body && typeof body.sp === 'string') { if (g.wildlife && g.wildlife.bumped) g.wildlife.bumped(body, veh); }
      else if (body && body.kt && g.people && g.people.bumped) g.people.bumped(body, veh, v);
    }
  }

  // ---------------------------------------------------------------- the player's car
  updateDrive(dt) {
    const g = this.g, P = g.player, inp = g.input, V = this.drive;
    for (const W of [this.drive, this.mine]) if (W && W.door !== W.doorWant) W.door = W.doorWant > W.door ? Math.min(1, W.door + dt / 0.35) : Math.max(0, W.door - dt / 0.35);
    if (this.seq) this.runSeq(dt);
    if (!V) return;
    const live = !this.seq && !g.hud.open && g.started !== false;
    const k = (c) => live && inp.down(c);
    let thr = k('KeyW') || k('ArrowUp') ? 1 : 0, brk = k('KeyS') || k('ArrowDown') ? 1 : 0;
    let steer = (k('KeyA') || k('ArrowLeft') ? 1 : 0) - (k('KeyD') || k('ArrowRight') ? 1 : 0);
    let analog = false;
    const gp = inp.gp;
    if (live && gp) {
      thr = Math.max(thr, gp.rt); brk = Math.max(brk, gp.lt);
      if (Math.abs(gp.lx) > 0.12) { steer = -gp.lx; analog = true; }
    }
    const hand = k('Space') || !!(live && gp && gp.hand) || !V.engine;
    this.hornOn = (k('KeyQ') && !inp.frozen) || !!(live && gp && gp.horn);
    if (live) {
      if (inp.pressed('KeyL')) {
        V.lightMode = V.lightMode === 'auto' ? 'on' : V.lightMode === 'on' ? 'off' : 'auto';
        g.hud.note('Headlights: ' + V.lightMode);
      }
      if (inp.pressed('KeyC')) {
        if (V.cruise > 0) { V.cruise = 0; g.hud.note('Cruise control off'); }
        else if (V.u > 3 && !V.reverse) { V.cruise = V.u; g.hud.note('Cruise control: ' + Math.round(V.u * 3.6) + ' km/h'); }
      }
    }
    V.control({ thr, brk, steer, hand, analog }, dt, this.wet);
    V.update(dt, this.col);
    // (waiting on a line: the engine may turn, the car may not)
    if (this.pin && this.pin.V === V) { const q = this.pin; V.x = q.x; V.y = q.y; V.z = q.z; V.yaw = q.yaw; V.u = V.w = V.r = 0; V.beta = 0; V.place(); }
    const lm = V.lightMode || 'auto';
    V.lightsOn = lm === 'on' || (lm === 'auto' && (U.uLamps.value > 0.08 || this.rain > 0.3 || this.fog > 0.3));
    // the camera turns with the car
    // (in a slide it looks more where the car is going than where it points)
    const cy = V.yaw + V.camB;
    V.camB += ((Math.abs(V.beta) > 0.06 ? V.beta * (P.fp ? 0.3 : 0.55) : 0) - V.camB) * (1 - Math.exp(-3.5 * dt));
    const dy = wrapA(V.yaw + V.camB - (V.yawPrev ?? cy));
    V.yawPrev = V.yaw + V.camB;
    P.yaw += dy;
    if (!this.seq) this.seatPlayer(V);
  }
  // the driver in the seat, hands on the wheel
  seatPlayer(V) {
    const P = this.g.player, S = V.S, sl = V.seatLocal();
    V.local(sl.x, sl.y, sl.z, _v);
    P.pos.copy(_v);
    P.facing = V.yaw;
    P.vel.set(0, 0, 0);
    const A = P.anim, D = A.driveAt || (A.driveAt = {});
    D.h = S.seatH; D.wy = S.steerAt.y - S.floor; D.wz = S.steerAt.z - sl.z; D.tilt = S.steerAt.tilt; D.R = S.steerAt.R;
    D.steer = V.steerVis * STEER_RATIO;
  }
  // E: get in (the car in focus) or out
  use() {
    const f = this.focus;
    if (!f || this.seq) return null;
    if (f.exit) return this.exit();
    if (f.repair !== undefined) return this.repair.ask(f.repair);
    if (f.shop) return this.g.carMenu.shop(this.drive.own, f.shop);
    if (f.sale) return this.g.carMenu.yard(f.sale);
    if (f.park) return this.g.carMenu.park();
    return this.enter(f);
  }
  enter(f) {
    const g = this.g, P = g.player, Bd = P.anim.board;
    if (Bd && (Bd.riding || Bd.locked)) return 'Get off the board first';
    let V;
    if (f.veh) V = f.veh;
    else {
      const sp = f.spot;
      V = new Vehicle(this, sp.kind, sp.seed, sp.x, sp.z, sp.yaw);
      V.spotKey = sp.meet || sp.own ? null : sp.key; if (sp.own) { V.own = sp.own; V.own.sp = null; V.own.V = V; }
      if (sp.dmg) { V.dmg = sp.dmg; sp.dmg = null; this.crash.hurt.delete(sp); this.crash.hurt.add(V); }
      this.removeSpot(sp);
      if (this.mine) this.parkMine();
    }
    if (V.colsIn) { this.col._remove(V.cols[0]); V.colsIn = false; }
    this.mine = null; if (V.loose) this.crash.end(V.loose);
    this.drive = V;
    V.lightMode = V.lightMode || 'auto';
    V.engine = false; V.camB = 0; V.yawPrev = V.yaw;
    if (!V.rig) V.rig = this.takeRig(V.model);
    if (P.anim.emote) P.anim.stopEmote();
    const dp = V.doorPoint();
    this.seq = { k: 'in', t: 0, x0: P.pos.x, y0: P.pos.y, z0: P.pos.z, f0: P.facing, dx: dp.x, dy: dp.y, dz: dp.z, s1: false, s2: false, s3: false };
    P.car = V; P.seat = null;
    P.baseFov = g.settings.fov;
    V.doorWant = 1;
    this.sounds.push({ type: 'doorOpen', x: dp.x, z: dp.z });
    this.spotGen++;
    return null;
  }
  exit() {
    const V = this.drive;
    if (!V) return null;
    if (Math.abs(V.u) > 1.5) return 'Slow down first';
    const ep = this.exitPoint(V);
    if (!ep) return 'No room to get out here';
    const P = this.g.player;
    this.seq = { k: 'out', t: 0, ex: ep.x, ey: ep.y, ez: ep.z, side: ep.side, s1: false, s2: false, s3: false };
    V.engine = false; V.cruise = 0;
    this.sounds.push({ type: 'engineOff', x: V.x, z: V.z, S: V.S });
    V.doorWant = 1;
    this.sounds.push({ type: 'doorOpen', x: V.x, z: V.z });
    void P;
    return null;
  }
  // where the driver can stand on getting out: the driver's side, else the other, else
  // behind or in front
  exitPoint(V) {
    const S = V.S, zc = (S.door[0] + S.door[1]) / 2 - 0.1, col = this.col;
    const tries = [[-(S.hw + 0.55), zc, -1], [S.hw + 0.55, zc, 1], [-(S.hw + 0.6), zc - 0.9, -1], [S.hw + 0.6, zc - 0.9, 1], [0, S.zMin - 0.75, 0], [0, S.zMax + 0.75, 0]];
    for (const [x, z, side] of tries) {
      V.local(x, 0, z, _v);
      const px = _v.x, pz = _v.z;
      const gy = col.groundAt(px, pz, V.y + 0.8);
      if (!isFinite(gy) || Math.abs(gy - V.y) > 0.6) continue;
      const wl = col.waterLevel(px, pz);
      if (wl !== null && gy < wl) continue;
      if (col.penetration({ x: px, z: pz }, gy, 1.75, 0.32, 0.5) > 0.02) continue;
      return { x: px, y: gy, z: pz, side };
    }
    // wedged in somewhere: anywhere free round the car, then the nearest safe ground
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2, d = Math.max(S.hw, S.zMax) + 0.8 + (k & 1) * 1.2;
      const px = V.x + Math.sin(a) * d, pz = V.z + Math.cos(a) * d;
      const gy = col.groundAt(px, pz, V.y + 1.5);
      if (!isFinite(gy) || Math.abs(gy - V.y) > 1.5) continue;
      const wl = col.waterLevel(px, pz);
      if (wl !== null && gy < wl) continue;
      if (col.penetration({ x: px, z: pz }, gy, 1.75, 0.32, 0.5) > 0.02) continue;
      return { x: px, y: gy, z: pz, side: 0 };
    }
    if (this.g.safeSpot) for (const [ox, oz] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) {
      const q = this.g.safeSpot(V.x + ox, V.z + oz);
      if (q && Math.hypot(q.x - V.x, q.z - V.z) > S.hw + 1.5) return { x: q.x, y: col.groundAt(q.x, q.z, col.baseHeight(q.x, q.z) + 1.2), z: q.z, side: 0 };
    }
    return null;
  }
  // getting in and out: the door, the walk to the seat, the engine
  runSeq(dt) {
    const q = this.seq, P = this.g.player, V = this.drive;
    q.t += dt;
    const t = q.t;
    if (q.k === 'in') {
      const sl = V.seatLocal();
      V.local(sl.x, sl.y, sl.z, _v);
      const sx = _v.x, sy = _v.y, sz = _v.z;
      if (t < 0.35) {
        // a step to the door
        const k = smooth(t / 0.35);
        P.pos.set(q.x0 + (q.dx - q.x0) * k, q.y0 + (q.dy - q.y0) * k, q.z0 + (q.dz - q.z0) * k);
        P.facing = q.f0 + wrapA(V.yaw - q.f0) * k;
      } else {
        if (!q.s1) { q.s1 = true; this.seatPlayer(V); P.pos.set(q.dx, q.dy, q.dz); P.anim.playEmote('drive'); }
        const k = smooth((t - 0.35) / 0.45);
        P.pos.set(q.dx + (sx - q.dx) * k, q.dy + (sy - q.dy) * k, q.dz + (sz - q.dz) * k);
        P.facing = V.yaw;
        const D = P.anim.driveAt; D.steer = V.steerVis * STEER_RATIO;
        // the view settles facing down the road (behind the car, or out of the windscreen)
        const e = 1 - Math.exp(-6 * dt);
        P.yaw += wrapA(V.yaw + Math.PI - P.yaw) * e;
        P.pitch += (-0.12 - P.pitch) * e;
      }
      if (t > 0.8 && V.doorWant) V.doorWant = 0;
      if (t > 1.1 && !q.s2) { q.s2 = true; this.sounds.push({ type: 'doorClose', x: V.x, z: V.z }); }
      if (t > 1.25 && !q.s3) { q.s3 = true; V.engine = !(V.dmg && V.dmg.e >= 1); this.sounds.push({ type: 'engineStart', x: V.x, z: V.z, S: V.S, dead: !V.engine }); }
      if (t > 1.5) { this.seq = null; const S = V.S; this.g.hud.note(!V.engine ? 'It won\'t start' : S.full + ' · ' + S.ps + ' PS · ' + { f: 'front', r: 'rear', a: 'all', m: 'rear', R: 'rear' }[S.drv] + '-wheel drive'); }
      return;
    }
    // out
    const W = V || this.mine;
    if (t > 0.3 && V) {
      if (!q.s1) { q.s1 = true; P.anim.stopEmote(); q.x0 = P.pos.x; q.y0 = P.pos.y; q.z0 = P.pos.z; }
      const k = smooth((t - 0.3) / 0.45);
      P.pos.set(q.x0 + (q.ex - q.x0) * k, q.y0 + (q.ey - q.y0) * k, q.z0 + (q.ez - q.z0) * k);
      const out = Math.atan2(q.ex - V.x, q.ez - V.z);
      P.facing = V.yaw + wrapA(out - V.yaw) * k;
      if (t >= 0.75) {
        // standing: the car is parked
        P.pos.set(q.ex, q.ey, q.ez);
        P.car = null; P.vy = 0; P.grounded = true; P.vel.set(0, 0, 0);
        const cam = this.g.camera;
        if (cam.fov !== this.g.settings.fov) { cam.fov = this.g.settings.fov; cam.updateProjectionMatrix(); }
        V.reverse = false; V.throttle = 0; V.brake = 0; V.hand = 1; V.u = 0; V.w = 0; V.r = 0;
        this.mine = V; this.drive = null;
        this.spotGen++;
      }
    }
    if (t > 0.85 && W && W.doorWant) W.doorWant = 0;
    if (t > 1.15 && !q.s2) { q.s2 = true; if (W) this.sounds.push({ type: 'doorClose', x: W.x, z: W.z }); }
    if (t > 1.3) this.seq = null;
  }
  // fast travel: out of the car where it stands
  leave() {
    const V = this.drive, P = this.g.player;
    if (!V) return;
    P.anim.stopEmote();
    P.car = null;
    V.engine = false; V.u = V.w = V.r = 0; V.door = 0; V.doorWant = 0;
    this.mine = V; this.drive = null; this.seq = null;
    const cam = this.g.camera;
    if (cam.fov !== this.g.settings.fov) { cam.fov = this.g.settings.fov; cam.updateProjectionMatrix(); }
    this.spotGen++;
  }
  // what E would do: the car door in reach (or getting out)
  pickFocus() {
    const g = this.g, P = g.player;
    this.focus = null;
    if (this.drive) {
      if (!this.seq && !this.pin) this.focus = this.repair.focus() || { exit: true, label: Math.abs(this.drive.u) < 1.5 ? 'Get out' : '' };
      return;
    }
    if (this.seq || P.seat || P.car || (g.transit && g.transit.ride) || (g.interiors && g.interiors.indoorK > 0.5)) return;
    if (P.anim.board && P.anim.board.riding) return;
    let best = null, bd = 1.7;
    const look = (o, x, z, yaw, S) => {
      const fx = Math.sin(yaw), fz = Math.cos(yaw), lx = Math.cos(yaw), lz = -Math.sin(yaw);
      const ex = P.pos.x - x, ez = P.pos.z - z;
      const lz0 = ex * fx + ez * fz, lx0 = ex * lx + ez * lz;
      if (Math.abs(P.pos.y - (o.y ?? P.pos.y)) > 1.2) return;
      // the driver's door, or anywhere along the car's side
      const zc = (S.door[0] + S.door[1]) / 2;
      let d = Math.hypot(lx0 + S.hw + 0.5, lz0 - zc);
      if (Math.abs(lx0) < S.hw + 1.0 && lz0 > S.zMin - 0.3 && lz0 < S.zMax + 0.3) d = Math.min(d, Math.abs(lx0) - S.hw + 0.6);
      if (d < bd) { bd = d; best = o; }
    };
    for (const sp of this.spotsNear(P.pos.x, P.pos.z, 7, this._fs || (this._fs = []))) { this.spotPose(sp); look(sp, sp.x, sp.z, sp.yaw, sp.S); }
    if (this.mine) look(this.mine, this.mine.x, this.mine.z, this.mine.yaw, this.mine.S);
    if (!best) { const H = this.garage.home; if (H && Math.hypot(H.post.x - P.pos.x, H.post.z - P.pos.z) < 1.7) this.focus = { park: true, label: 'Your cars' }; return; }
    if (best.sale) { this.focus = { sale: best.sale, label: 'Look at the ' + best.S.full }; return; }
    const o = best.own; if (best === this.mine) this.focus = { veh: best, label: (o ? 'Drive your ' : 'Drive the ') + best.S.full };
    else this.focus = { spot: best, label: (o ? 'Drive your ' : 'Drive the ') + best.S.full };
  }

  // ---------------------------------------------------------------- frame
  // before the player moves: the player's car, then the traffic
  update(dt) {
    const t0 = performance.now();
    const g = this.g, P = g.player, px = P.pos.x, pz = P.pos.z;
    this.clock += dt; this.frame++;
    this.hour = g.tod ? g.tod.hours : 12;
    this.rain = g.weather ? g.weather.rain || 0 : 0; this.fog = g.weather ? g.weather.fog || 0 : 0;
    this.wet = U.uWet.value > 0.3 || this.rain > 0.2 || U.uSnow.value > 0.3;
    this.takeSpots();
    this.runBuilds(this.fillT > 0 ? 10 : 2.5);
    if ((this.keepT -= dt) <= 0) { this.keepT = 2.5; this.tidy(); }
    this.crash.update(dt); this.repair.update(dt); this.garage.update(dt); this.yards.update(dt); this.yards.cards();
    this.updateDrive(dt);
    this.gatherMovers();
    // a jump (fast travel, a restored game): fill the streets at once
    if (this.lastP && Math.hypot(px - this.lastP.x, pz - this.lastP.z) > 80) { this.fillT = 3; this.candT = 0; }
    this.lastP = this.lastP || { x: 0, z: 0 }; this.lastP.x = px; this.lastP.z = pz;
    if ((this.candT -= dt) <= 0) { this.candT = 2; this.refreshCands(px, pz); }
    this.makeRoom(dt);
    this.meets.update(dt, px, pz);
    for (const c of this.cars) {
      if (c.loose) { c.lag = 0; continue; }
      const d = Math.abs(c.x - px) + Math.abs(c.z - pz);
      c.far = d > FAR_R * 1.3;
      if (c.far && (this.frame + c.id) % 3 !== 0) { c.lag += dt; continue; }
      this.stepCar(c, dt + c.lag);
      if (c.rush) this.rubber(c, dt + c.lag, d);
      c.lag = 0;
    }
    if (this.fillT > 0) this.fillT -= dt;
    if ((this.spawnT -= dt) <= 0) {
      this.spawnT = 0.25;
      this.cull(px, pz);
      let n = this.fillT > 0 ? 24 : 2;
      for (let tries = 0; n > 0 && tries < n * 4 && this.cars.length < this.target; tries++) if (this.spawnOne(px, pz, this.fillT > 0)) n--;
    }
    this.updateColliders();
    this.stats.cars = this.cars.length;
    this.stats.ms = performance.now() - t0;
  }
  // the tyres of a car in a hurry: sliding out of the bends, spinning as it pulls away
  rubber(c, dt, d) {
    if (d > 150) return;
    const S = c.S, sR = Math.max(Math.min(1, Math.max(0, Math.abs(c.beta) - 0.07) * 3), S.kit.tuned && c.accNow > 2.6 && c.v < 8 && c.v > 0.2 ? 0.75 : 0), fr = S.drv === 'f';
    c.skid = Math.max(sR, c.accNow < -6.5 && c.v > 6 ? 0.5 : 0);
    if (sR < 0.18 && !c.tr) return;
    if (!c.tr) c.tr = { last: [null, null, null, null], emit: 0 };
    this.tyres.trail(c.tr, S, c.mw, fr ? sR : 0, fr ? 0 : sR, c.fx * c.v, c.fz * c.v, dt, U.uWet.value, 0.8, this.tintOf(c));
  }
  // after the player moved
  after(dt) {
    const target = this.drive && (!this.seq || this.seq.k === 'in' && this.seq.t > 0.6) && this.drive.door < 0.3 || this.aboard ? 1 : 0;
    this.indoorK += (target - this.indoorK) * (1 - Math.exp(-6 * dt));
    if (this.sounds.length > 48) this.sounds.splice(0, this.sounds.length - 48);
    this.pickFocus();
    cabinLight(U.uNight.value, this.g.weather ? this.g.weather.overcast : 0);
    this.tyres.update(dt, this.drive, 1 - U.uNight.value, U.uWet.value, this.g.rnd ? this.g.rnd.r.domElement.height : 800, this.drive && this.drive.lightsOn ? this.tintOf(this.drive) : null);
  }
  // the rain's dry box round the car the player is in
  dryBox(W) {
    const V = this.drive || (this.aboard && { S: this.aboard.S, y: this.aboard.car.y, local: (x, y, z, o) => o.set(x, y, z).applyMatrix4(this.aboard.car.m) });
    if (!W || !W.rainMat || !W.rainMat.uniforms.uDryMin || !V || this.indoorK < 0.5) return;
    const S = V.S;
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    for (const [x, z] of [[-S.hw - 0.3, S.zMin - 0.3], [-S.hw - 0.3, S.zMax + 0.3], [S.hw + 0.3, S.zMin - 0.3], [S.hw + 0.3, S.zMax + 0.3]]) {
      V.local(x, 0, z, _v);
      x0 = Math.min(x0, _v.x); x1 = Math.max(x1, _v.x); z0 = Math.min(z0, _v.z); z1 = Math.max(z1, _v.z);
    }
    W.rainMat.uniforms.uDryMin.value.set(x0, V.y - 1, z0);
    W.rainMat.uniforms.uDryMax.value.set(x1, V.y + S.h + 0.05, z1);
  }
  // the cabin light, the lights of a meet
  activeLights() {
    const out = this._al || (this._al = []);
    out.length = 0;
    this.meets.lights(out);
    const W = this.drive || this.mine;
    if (W && (W.door > 0.05 || (this.drive && U.uNight.value > 0.3))) {
      W.local(0, W.S.gh.yr - 0.2, (W.S.gh.za + W.S.gh.zc) / 2 + 0.2, _v);
      const L = this.cabL; L.x = _v.x; L.y = _v.y; L.z = _v.z; L.off = false;
      L.i = W.door > 0.05 ? 0.9 : 0.22;
      out.push(L);
    }
    return out;
  }
  save() {
    const V = this.drive || this.mine;
    this.garage.save(); if (!V) return null; if (V.own) return { own: V.own.id, x: +V.x.toFixed(2), z: +V.z.toFixed(2), yaw: +V.yaw.toFixed(3), in: !!this.drive };
    return { kind: V.kind, seed: V.seed, x: +V.x.toFixed(2), z: +V.z.toFixed(2), yaw: +V.yaw.toFixed(3), in: !!this.drive, spot: V.spotKey || null, dmg: packDamage(V.dmg) };
  }
  restore(st) {
    const C = st && st.own ? this.garage.byId(st.own) : null, kind = C ? C.kind : st && known(st.kind);
    if (!kind || !isFinite(st.x) || !isFinite(st.z)) return;
    const V = new Vehicle(this, kind, C ? this.garage.pick(C).seed : (st.seed | 0) & 15, st.x, st.z, st.yaw || 0);
    V.lightMode = 'auto'; V.dmg = C ? C.dmg0 : unpackDamage(st.dmg); if (C) { V.own = C; C.V = V; C.dmg0 = null; } if (V.dmg) this.crash.hurt.add(V);
    // the kerb it was taken from stays empty (not a second copy of it parked there)
    const W = this.g.world;
    if (typeof st.spot === 'string' && W && W.parked) {
      V.spotKey = st.spot;
      const sp = W.parked.get(st.spot);
      if (!sp) W.parked.set(st.spot, { key: st.spot, gone: true });
      else if (!sp.gone) { if (sp.cell !== undefined) this.removeSpot(sp); else sp.gone = true; }
    }
    V.rig = this.takeRig(V.model);
    this.mine = V;
    this.spotGen++;
    if (st.in) {
      const P = this.g.player;
      this.mine = null; this.drive = V;
      P.car = V; P.seat = null; P.baseFov = this.g.settings.fov;
      V.engine = !(V.dmg && V.dmg.e >= 1); V.camB = 0; V.yawPrev = V.yaw;
      P.yaw = V.yaw + Math.PI; P.pitch = -0.18;
      this.seatPlayer(V);
      P.anim.playEmote('drive');
    }
  }
  // everything round a new place at once (the start, fast travel)
  prewarm() {
    this.fillT = 3;
    this.takeSpots();
    const p = this.g.player.pos;
    for (const sp of this.spotsNear(p.x, p.z, 120)) this.level(this.model(sp.kind, sp.seed, 'park'), 2, Math.hypot(sp.x - p.x, sp.z - p.z));
    this.refreshCands(p.x, p.z);
    this.runBuilds(400);
  }

  // ---------------------------------------------------------------- drawing
  present(cam) {
    const t0 = performance.now();
    this._pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this._pm);
    const cx = cam.position.x, cz = cam.position.z;
    this.camX = cx; this.camZ = cz;
    const night = U.uNight.value > 0.01;
    const blink = (this.clock * 1.5) % 1 < 0.55;
    for (const I of this.insts) I.count = 0;
    this.gn = 0;
    this.hn = 0; if (night && this.g.cycles) this.g.cycles.glow((...a) => (a[11] === 2 ? this.addBeam(a) : this.glowQuad(...a)));
    let nFull = 0, nLod = 0;
    for (const list of [this.cars, this.meets.actors]) for (const c of list) {
      const d = Math.hypot(c.x - cx, c.z - cz), pop = c.S.D.pop && c.lightsOn;
      if (c.ride) { if (!c.rigR) { this.dropBody(c); c.rigR = this.takeRig(c.ride.M); } this.presentRide(c.ride, c.rigR, d, night, blink); continue; }
      this.showBody(c, d, this.model(c.kind, c.seed, pop ? 'up' : 'lit'));
      if (c.body && d < FULL_R * 1.1 && c.body.geometry.userData.q !== 2) { nFull++; this.addWheels(c.mw, c.pick, c.steer, c.spin, d < NEAR_R * 1.1, c.spinR === undefined ? c.spin : c.spinR, c.dmg); this.dm = c.dmg; this.dmS = c.S; this.carLamps(c.m, c.S, c.braking && (c.v < 12 || c.rush), c.loose && c.loose.st === 'stand' ? 2 : c.ind, false, blink); this.dm = null; }
      else if (c.body) nLod++;
      if (night && c.lightsOn && d < GLOW_R) { this.dm = c.dmg; this.dmS = c.S; this.carGlow(c.m, c.S, d, c.braking, 1, 1); this.dm = null; }
      if (night && c.neon && c.body) this.carNeon(c.mw, c.pick, d);
      if (c.beacon) this.carBeacon(c.m, c.S, d, c.id, night);
    }
    this.presentParked(cx, cz);
    // the player's car (driven or parked)
    for (const V of [this.drive, this.mine]) {
      if (!V) continue;
      const d = Math.hypot(V.x - cx, V.z - cz);
      if (!V.rig) V.rig = this.takeRig(V.model);
      V.rig.g.visible = d < LOD_R;
      const lit = V === this.drive && (V.lightsOn || (this.g.carMenu && this.g.carMenu.isOpen));
      this.crash.rig(V, V.rig); this.poseRig(V.rig, V.m, V.door, V.steerVis, lit, V.engine);
      if (d < FULL_R * 1.5) this.addWheels(V.mw, V.pick, V.steerVis, V.spin, d < NEAR_R * 1.5, V.spinR, V.dmg);
      this.dm = V.dmg || null; this.dmS = V.S;
      if (V === this.drive && V.engine) this.carLamps(V.m, V.S, V.brake > 0.05 || (V.hand && Math.abs(V.u) < 0.3), 0, V.reverse, blink);
      if (night && lit) this.carGlow(V.m, V.S, d, V.brake > 0.05, 1.15, 2, V === this.drive && this.g.player.fp && this.indoorK > 0.5);
      this.dm = null;
      if (night && lit) this.carNeon(V.mw, V.pick, d);
    }
    this.crash.present(cx, cz);
    for (const I of this.insts) {
      I.visible = I.count > 0;
      if (!I.count) continue;
      for (const a of [I.instanceMatrix, I.instanceColor]) { a.clearUpdateRanges(); a.addUpdateRange(0, I.count * a.itemSize); a.needsUpdate = true; }
    }
    this.beams();
    const G = this.glow.geometry;
    G.setDrawRange(0, this.gn * 6);
    if (this.gn) {
      for (const k of ['position', 'color', 'aGlow']) { const a = G.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, this.gn * 4 * a.itemSize); a.needsUpdate = true; }
    }
    this.stats.full = nFull; this.stats.lod = nLod;
    this.stats.msP = performance.now() - t0;
  }
  // the car a scene of the story is played in (story/ride.js): the real thing, whoever is near
  presentRide(Q, R, d, night, blink) {
    const c = Q.car, on = Q.engK > 0.3; Q.lit = on && (night || this.rain > 0.3 || this.fog > 0.3 || U.uLamps.value > 0.08);
    R.M.used[0] = this.clock; R.g.visible = d < LOD_R; this.poseRig(R, Q.m || c.m, 0, c.steer, Q.lit, Q.eng > 0 || night);
    this.addWheels(c.mw, Q.pick, c.steer, c.spin, true); this.carLamps(c.m, Q.S, on && c.braking, c.ind, false, blink);
    if (night && Q.lit) this.carGlow(c.m, Q.S, d, on && c.braking, 1.15, 2, d < 2.2);
  }
  presentParked(cx, cz) {
    // which parked cars are near (refreshed now and then)
    const P = this.g.player.pos;
    if ((this.nearT -= 1) <= 0 || Math.abs(cx - (this.nearX || 0)) + Math.abs(cz - (this.nearZ || 0)) > 12) {
      this.nearT = 15; this.nearX = cx; this.nearZ = cz;
      const near = this.spotsNear(cx, cz, PARK_R, this.nearSpots);
      const keep = this._kp || (this._kp = new Set()); keep.clear();
      for (const sp of near) keep.add(sp);
      for (const sp of this.shownSpots) if (!keep.has(sp)) { this.dropBody(sp); if (sp.rig) { this.putRig(sp.rig); sp.rig = null; } this.shownSpots.delete(sp); }
    }
    let n = 0, nr = 0;
    const night = U.uNight.value > 0.01;
    for (const sp of this.nearSpots) {
      if (sp.gone) continue;
      const d = Math.hypot(sp.x - cx, sp.z - cz);
      // (at a meet: the floor lighting on, with some the headlights too)
      if (night && sp.meet && sp.m && (sp.body || sp.rig)) { this.carNeon(sp.m, sp.pick, d); if (sp.on && d < GLOW_R) this.carGlow(sp.m, sp.S, d, false, 0.8, 1); }
      if (d > PARK_R) { if (sp.body) this.dropBody(sp); continue; }
      this.spotPose(sp);
      this.shownSpots.add(sp);
      if (sp.ride) { if (!sp.rig) { this.dropBody(sp); sp.rig = this.takeRig(sp.ride.M); } this.presentRide(sp.ride, sp.rig, d, night, false); continue; }
      // close to the player on foot: the real thing, cabin and all
      const dp = Math.hypot(sp.x - P.x, sp.z - P.z);
      if (dp < RIG_R && !this.drive) {
        const DM = sp.rig ? sp.rig.M : this.openModel(sp.kind, sp.seed);
        if (DM && !sp.rig) { sp.rig = this.takeRig(DM); this.dropBody(sp); }
      } else if (sp.rig && dp > RIG_R + 5) { this.putRig(sp.rig); sp.rig = null; }
      if (sp.alarm > 0 && this.clock % 0.8 < 0.4) this.carLamps(sp.m, sp.S, false, 2, false, true);
      if (sp.rig) { sp.rig.M.used[0] = this.clock; this.crash.rig(sp, sp.rig); this.poseRig(sp.rig, sp.m, 0, 0, !!sp.on, false); this.addWheels(sp.m, sp.pick, 0, sp.spin, true, sp.spin, sp.dmg); nr++; continue; }
      this.showBody(sp, d, this.model(sp.kind, sp.seed, sp.on ? (sp.S.D.pop ? 'up' : 'lit') : 'park'));
      if (sp.body && d < FULL_R * 1.1 && sp.body.geometry.userData.q !== 2) { this.addWheels(sp.m, sp.pick, 0, sp.spin, d < NEAR_R * 1.1, sp.spin, sp.dmg); n++; }
    }
    this.stats.parked = n; this.stats.rigs = nr;
  }
}
