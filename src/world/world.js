// World builder: static far geometry, streamed near-detail chunks, colliders, lights.
import * as THREE from 'three';
import { WORK } from '../core/work.js';
import { RNG, hashF, hashInt, clamp } from '../core/rng.js';
import { L } from '../gfx/textures.js';
import { MeshBuilder, F_GROUND, F_RIVERCUT, F_ROADCUT, F_WALKCUT, F_ALWAYS, F_GLASS, rrOutline, rrOffset, splitGeometry, sortBySize } from '../gfx/builder.js';
import { SIGNS, SIGN_BY_KEY } from '../gfx/signs.js';
import { makeCityMaterial, makeSignMaterial, makeGlowMaterial, makeGrimeMaterial, makeDecalMaterial, U } from '../gfx/materials.js';
import { WORLD, DTYPES } from './data.js';
import { RAIL, SCRAMBLE } from './layout.js';
import { buildGeoStatic, buildGeoDetail, buildMainland } from './shore.js';
import { bridgeStatic, bridgeNear, vergeStatic } from './banks.js';
import { reach } from './fronts.js';
import { buildShell, buildFarSigns, buildDetail, footSign, torii, stoneLantern, occluderBoxes } from './buildings.js';
import { Visibility, LAYER_REFLECT } from './visibility.js';
import { BuildCtx, GlowBuilder, Frame, lin } from './kit.js';
import { streetLamp, wire, vending, tree, bollard, trafficMirror, roadSignPole, guardrail, chochin, bench, phoneBooth, mailbox, busStop, plantPot, trashBins, trafficCone, bicycle } from './props.js';
import { onCrossing } from './xings.js';
import { buildSpecialStatic, shrub, flowerBed } from './specials.js';
import { parkDetail } from './park/site.js';
import { pocketPark } from './park/pocket.js';
import { buildLinesStatic, placeSubwayEntrances } from './lines.js';
import { buildTransit } from './transit/network.js';
import { tramRoad, tramLines, tramStatic, tramDetail, bedOf } from './tram/build.js';
import { routeStop } from './transit/stops.js';
import { buildRailStatic, buildRailDetail } from './rail.js';
import { dressChunkJob } from './dress.js';
import { hydrant, utilityCabinet, garbagePoint, jizo, planter, noticeBoard, bikeRack, roadworks, signalController, delineator, parkingMeter } from './props2.js';
import { scooter, parking } from './vehicles.js';
import { parkedCar, meetCar } from './traffic/mix.js';

import { pole, span, drop, facadePoint, blockAt, catenary, hung } from './cables.js';
import { FB, footbridge, subwayEntrance, standSign, facadeUplights } from './modern.js';
import { slopeDetail, stepsZone } from './slopes.js';
import { stairStatic, stairNear } from './stairs.js';
import { skatepark } from './sites.js';
import { frontClutter, alleyLamps } from './clutter.js';
import { WILD, perch, perchWire } from './wildlife/spots.js';
import { openAir, wireHits } from './near.js';
import { Batch, Field } from './flora/flora.js';
import { groundMeshes } from './park/ground.js';
import { Batches, releaseAfterUpload } from './batches.js';

const MEET = new Set(['port', 'harbor', 'industrial', 'seaside', 'suburb']);

const CURB = 0.14;
// street lamps per district: [brightness, colour] (null keeps each lamp's own colour)
const LAMP_DT = {
  office: [1.15, lin('#eef4ff')], towers: [1.2, lin('#eaf2ff')], upscale: [1.0, lin('#fff2dc')],
  neon: [1.2, null], entertainment: [1.15, null], mixed: [1.0, null],
  residential: [0.8, lin('#ffe6c4')], oldtown: [0.72, lin('#ffd49a')], harbor: [0.9, lin('#ffb060')],
  industrial: [0.85, lin('#ffb060')], port: [0.95, lin('#ffb060')], seaside: [0.8, lin('#ffe2c0')], alt: [0.85, null],
  suburb: [0.7, lin('#ffe6c4')], shotengai: [0.8, lin('#ffd49a')],
};
const SUBWAY_DT = { office: 0.25, towers: 0.3, neon: 0.25, mixed: 0.12, upscale: 0.2, entertainment: 0.15, alt: 0.08, shotengai: 0.06 };
export { LAYER_REFLECT };

const DIRTY_DT = { alt: 1, shotengai: 1, oldtown: 1, entertainment: 1, residential: 1, mixed: 1 };
const POLE_DT = { residential: 1, mixed: 1, oldtown: 1, neon: 1, entertainment: 1, harbor: 1, industrial: 1, port: 1, seaside: 1, alt: 1, suburb: 1, shotengai: 1 };

// the largest rectangle inside r that keeps clear of rivers and their paths, the shore and
// curved roads (r itself where nothing is in the way)
function dryRect(city, r) {
  const g = 1, nx = Math.floor((r.x1 - r.x0) / g), nz = Math.floor((r.z1 - r.z0) / g);
  if (nx < 1 || nz < 1) return r;
  const H = new Int16Array(nx);
  let best = null, area = 0, all = true;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const x = r.x0 + (i + 0.5) * g, z = r.z0 + (j + 0.5) * g;
      const ok = !city.onRiverPath(x, z, 0.9) && city.waterSD(x, z) > 1 && city.landSD(x, z) > 1 && city.wayCorridorSD(x, z) > 0.9;
      if (!ok) all = false;
      H[i] = ok ? H[i] + 1 : 0;
    }
    for (let i = 0; i < nx; i++) for (let k = i, h = H[i]; k < nx && h > 0; k++) {
      h = Math.min(h, H[k]);
      if (h * (k - i + 1) > area) { area = h * (k - i + 1); best = { x0: r.x0 + i * g, x1: r.x0 + (k + 1) * g, z0: r.z0 + (j + 1 - h) * g, z1: r.z0 + (j + 1) * g }; }
    }
  }
  return all ? r : best || { x0: r.x0, x1: r.x0, z0: r.z0, z1: r.z0 };
}

// Closed outlines matched point by point, cut at the same places wherever one of them would
// leave the surface it follows: strips drawn between them share every point.
function bendOutlines(lists, lift) {
  const out = lists.map(() => []), n = lists[0].length;
  for (let i = 0; i < n; i++) {
    const A = lists.map((l) => l[i]), B = lists.map((l) => l[(i + 1) % n]);
    A.forEach((a, k) => out[k].push(a));
    const cut = (t0, t1, depth) => {
      let long = 0, bend = false;
      for (let k = 0; k < A.length; k++) {
        const a = A[k], b = B[k], P = (t) => [a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t];
        const p = P(t0), q = P(t1), m = P((t0 + t1) / 2), L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        long = Math.max(long, L);
        if (L > 0.6 && Math.abs(lift(m[0], 0, m[1]) - (lift(p[0], 0, p[1]) + lift(q[0], 0, q[1])) / 2) > 0.01) bend = true;
      }
      if (depth > 7 || (!bend && long <= 11.5)) return;
      const tm = (t0 + t1) / 2;
      cut(t0, tm, depth + 1);
      for (let k = 0; k < A.length; k++) out[k].push({ x: A[k].x + (B[k].x - A[k].x) * tm, z: A[k].z + (B[k].z - A[k].z) * tm });
      cut(tm, t1, depth + 1);
    };
    cut(0, 1, 0);
  }
  return out;
}

export class World {
  constructor(city, scene, collision, signTex, decalTex) {
    this.city = city;
    this.scene = scene;
    this.collision = collision;
    this.mat = makeCityMaterial(false);
    this.matD = makeCityMaterial(true);
    this.matD2 = makeCityMaterial(true, { doubleSide: true });
    this.signMat = makeSignMaterial(signTex, false);
    this.signMatD = makeSignMaterial(signTex, true);
    // cars parked at the kerb: recorded here as the streets are dressed, shown (and made
    // drivable) by the traffic system; a car the player has driven away stays gone
    this.parked = new Map();
    this.parkedNew = [];
    parking.hook = (x, z, yaw, kind, rng) => this.parkCar(x, z, yaw, kind, rng);
    this.glowMat = makeGlowMaterial(true);
    this.glowMatS = makeGlowMaterial(false);
    // close tier: fine dressing + decals
    this.matC = makeCityMaterial(true, { close: true });
    // road markings: same shader, pulled forward in depth so they never z-fight with the road
    this.matMarks = makeCityMaterial(false);
    this.matMarks.polygonOffset = true; this.matMarks.polygonOffsetFactor = -1; this.matMarks.polygonOffsetUnits = -4;
    this.vis = new Visibility();
    this.grimeMat = decalTex ? makeGrimeMaterial(decalTex) : null;
    this.decalMat = decalTex ? makeDecalMaterial(decalTex) : null;
    this.close = new Map();
    this.closeRadius = 120;
    this.near = new Map(); // chunk id -> {meshes, cols, lights}
    this.trash = [];       // geometry of unloaded chunks, freed a few pieces per frame
    this.queue = [];
    this.lights = [];       // active light candidates from near chunks
    this.signals = [];      // signal heads from near chunks
    this.crossings = [];
    this.nearRadius = 230;
    this.group = new THREE.Group();
    // (nothing in here ever moves: the renderer need not look through it for moved parts)
    this.group.matrixAutoUpdate = false; this.group.updateMatrixWorld = () => {};
    scene.add(this.group);
    this.batches = new Batches(this.group); this.vis.batches = this.batches.list;
    World.plan(city);
  }

  // Planning that only needs the city layout (done once, before the signs are written: the
  // bus stops and routes have name boards of their own): footbridges, subway stair halls,
  // and the trains and buses with their routes and stops
  static plan(city) {
    if (city.transit) return;
    if (!city.footbridges) World.prototype.planFootbridges.call({ city, onBridgeXZ: World.prototype.onBridgeXZ });
    if (!city.subwayEntrances) city.subwayEntrances = placeSubwayEntrances(city);
    buildTransit(city);
    const lbe = city.transit.lanesByEdge = new Map();
    for (const ln of city.transit.busLanes) { let a = lbe.get(ln.e.id); if (!a) lbe.set(ln.e.id, (a = [])); a.push(ln); }
    // no parking or roadworks against the kerbs the buses pull in to
    for (const r of city.transit.buses) for (const [e, from] of r.seq) {
      const to = e.a === from ? e.b : e.a, d = e.road.axis === 'x' ? Math.sign(to.x - from.x) : Math.sign(to.z - from.z);
      const side = e.road.axis === 'x' ? -d : d;
      (e.road.busKerb || (e.road.busKerb = {}))[side] = true;
    }
  }

  // Pedestrian footbridges over the arterials: mid-block, where both pavements are wide
  // enough for a flight of stairs, away from the river, bridges, the railway and stations.
  planFootbridges() {
    const city = this.city;
    const out = [];
    const P = { office: 0.45, towers: 0.5, neon: 0.4, mixed: 0.3, entertainment: 0.3, upscale: 0.3, residential: 0.15, harbor: 0.1, oldtown: 0.05, alt: 0.2, shotengai: 0.1, seaside: 0.1, industrial: 0.05, port: 0.04, suburb: 0.04 };
    const railNear = (x, z) => { for (const p of city.rail.pts) if (Math.abs(p[0] - x) < 30 && Math.abs(p[1] - z) < 30) return true; return false; };
    for (const r of city.roads) {
      if (r.kind !== 'arterial' || !r.stops) continue;
      for (let i = 0; i < r.stops.length - 1; i++) {
        const a0 = r.stops[i].t, a1 = r.stops[i + 1].t;
        if (a1 - a0 < 70) continue;
        const mid = (a0 + a1) / 2 + (hashF(Math.round(r.c), Math.round(a0), 17) - 0.5) * (a1 - a0 - 60) * 0.6;
        const x = r.axis === 'x' ? mid : r.c, z = r.axis === 'x' ? r.c : mid;
        if (hashF(Math.round(r.c), Math.round(a0), 991) > (P[city.districtAt(x, z).type] ?? 0.2)) continue;
        const off = r.w / 2 + 1.5;
        const A = blockAt(city, r.axis === 'x' ? x : x - off, r.axis === 'x' ? z - off : z);
        const B = blockAt(city, r.axis === 'x' ? x : x + off, r.axis === 'x' ? z + off : z);
        if (!A || !B || A.type !== 'urban' || B.type !== 'urban') continue;
        const swA = A.sw[r.axis === 'x' ? 's' : 'e'], swB = B.sw[r.axis === 'x' ? 'n' : 'w'];
        if (!(swA >= 3.4) || !(swB >= 3.4)) continue;
        if (city.waterSD(x, z) < 40 || city.landSD(x, z) < 20 || city.waySD(x, z) < 20 || this.onBridgeXZ(x, z) || railNear(x, z)) continue;
        if (city.stations.some((s) => Math.hypot(s.x - x, s.z - z) < 90)) continue;
        const o = r.w / 2 + 0.3 + FB.sw / 2;
        out.push({ x, z, axis: r.axis, a: mid, c: r.c, rw: r.w, oA: -o, oB: o, seed: hashInt(Math.round(x), Math.round(z), 7) });
      }
    }
    city.footbridges = out;
  }

  // ------------------------------------------------------------ static
  // Static geometry, organised for the visibility system: every 80 m chunk gets its own ground,
  // road-marking, building-shell, sign-framework and sign meshes (culled one by one), every
  // 2x2-chunk group a simplified copy for long distances, and the landmark parks, railway,
  // waterfront and outer city are cut into 160 m cells.
  async buildStatic(onProgress) {
    const city = this.city;
    const g = city.chunkGrid;
    const vis = this.vis;
    // static colliders for all buildings and blocks
    // (the kerbed blocks and the lot pads are part of the terrain: Collision.baseHeight)
    for (const b of city.buildings) for (const c of b.cols) { c.y0 += b.pad || 0; c.y1 += b.pad || 0; this.collision.addStatic(c); }
    const T = city.terrain;
    const GS = 2;
    const ngx = Math.ceil(g.nx / GS), ngz = Math.ceil(g.nz / GS);
    const B = { ground: new MeshBuilder(65536), marks: new MeshBuilder(16384), shell: new MeshBuilder(65536), fine: new MeshBuilder(65536), sign: new MeshBuilder(8192) };
    const lod = new MeshBuilder(65536);
    const P = this.group;
    const total = ngx * ngz;
    let done = 0;
    const bat = this.batches, PART = 4, RECV = { recv: true }, BOTH = { cast: true, recv: true }, NONE = {};
    const put = (b, mat, part, o) => (b.empty ? null : bat.add(b.toGeometry(true), mat, part, o));
    for (let gj = 0; gj < ngz; gj++) {
      for (let gi = 0; gi < ngx; gi++) {
        const chunks = [];
        for (let j = gj * GS; j < Math.min(g.nz, gj * GS + GS); j++) for (let i = gi * GS; i < Math.min(g.nx, gi * GS + GS); i++) chunks.push(city.chunks[j * g.nx + i]);
        const gbox = new THREE.Box3();
        for (const ch of chunks) {
          // the ground's height range under the group
          let lo = Infinity, hi = -Infinity;
          for (let x = ch.x0; x <= ch.x1; x += 20) for (let z = ch.z0; z <= ch.z1; z += 20) { const h = T.s(x, z); lo = Math.min(lo, h); hi = Math.max(hi, h); }
          gbox.expandByPoint(new THREE.Vector3(ch.x0, lo, ch.z0)); gbox.expandByPoint(new THREE.Vector3(ch.x1, hi, ch.z1));
        }
        const grp = vis.group(gbox), part = (gi / PART | 0) + ',' + (gj / PART | 0);
        lod.clear();
        for (const ch of chunks) {
          for (const k in B) B[k].clear();
          this.chunkStatic(ch, B);
          const cell = vis.cell(ch.id, grp);
          vis.add(cell, put(B.ground, this.mat, part, RECV), { flat: true });
          vis.add(cell, put(B.marks, this.matMarks, part, RECV), { flat: true, maxD: 'marks' });
          vis.add(cell, put(B.shell, this.mat, part, BOTH), { tier: 'hq', shadowD: 'shadow' });
          vis.add(cell, put(B.fine, this.mat, part, BOTH), { tier: 'hq', maxD: 'fine', shadowD: 'fineShadow' });
          vis.add(cell, put(B.sign, this.signMat, part, NONE), { reflect: true });
          const occ = [];
          for (const lot of ch.lots) {
            if (!lot.b) continue;
            const o0 = occ.length;
            occluderBoxes(lot.b, occ);
            for (let q = o0; q < occ.length; q += 6) { occ[q + 1] += lot.pad; occ[q + 4] += lot.pad; }
            lod.setLift(T.liftLot(lot));
            buildShell(lot.b, lod, true);
          }
          lod.setLift(null);
          if (occ.length) vis.setOccluders(ch.id, new Float32Array(occ));
        }
        if (!lod.empty) vis.add(vis.cell('lod' + gi + ',' + gj, grp), put(lod, this.mat, part, RECV), { tier: 'lod' });
        done++;
        onProgress && onProgress(done / total);
        if (done % 12 === 0) await new Promise((r) => setTimeout(r, 0));
      }
      // (a row of parts is complete: onto the graphics card with it, so that the working memory
      // never holds the whole city)
      if (gj % PART === PART - 1 || gj === ngz - 1) bat.close(this.renderer);
    }
    // specials, rail, river, outer city, bay
    {
      const mb = new MeshBuilder(65536), sb = new MeshBuilder(4096), gb = new GlowBuilder();
      const ctx = new BuildCtx(mb, sb, gb, new RNG(99));
      ctx.city = city;
      ctx.flora = this.flora ? new Field() : null;
      // (the places animals can use in these are noted too, by chunk: the wildlife reads a
      // chunk's notes when it comes near)
      const wild = [];
      WILD.rec = wild;
      // the landmark parks are flat (their streets are pinned to street level)
      for (const sp of city.specials) buildSpecialStatic(sp, ctx, city);
      // viaduct piers stand on the ground, the decks stay level
      this.poolGround(gb);
      ctx.setLift(T.liftS, { top: 8.5 });
      buildRailStatic(city, ctx);
      ctx.setLift(T.liftS, { tess: true });
      buildGeoStatic(city, ctx);
      ctx.setLift(T.liftS, { tess: true, top: 8.5 });
      buildLinesStatic(city, ctx);
      ctx.setLift(null);
      WILD.rec = null;
      this.staticWild = binWild(wild, city);
      const CS = 160;
      const cells = (b, fn, cs = CS) => { if (b.empty) return; const geo = b.toGeometry(true); for (const p of splitGeometry(geo, cs)) fn(p, (p.i * cs / 640 | 0) + ',' + (p.j * cs / 640 | 0)); geo.dispose(); };
      for (const K of city.parks || []) { const G = groundMeshes(K); K.map.release(); for (const [k, geo] of G.tiles) vis.add('pk' + K.kind + k, bat.add(geo, G.mat, 'park', RECV), {}); }
      cells(mb, (p, part) => vis.add('s' + p.key, bat.add(p.geometry, this.mat, part, BOTH), { shadowD: 'shadow' }));
      // the mainland across the water: big, simple and far away, in coarse cells
      const land = new MeshBuilder(65536);
      buildMainland(land);
      cells(land, (p) => vis.add('m' + p.key, bat.add(p.geometry, this.mat, 'land', BOTH), { shadowD: 'shadow' }), 640);
      cells(sb, (p, part) => vis.add('s' + p.key, bat.add(p.geometry, this.signMat, part, NONE), { reflect: true }));
      cells(gb, (p) => vis.add('s' + p.key, bat.add(p.geometry, this.glowMatS, 'glow', { order: 2 }), { pad: 3 }));
      bat.close(this.renderer);
      if (ctx.flora) this.flora.mount(ctx.flora);
      for (const c of ctx.cols) this.collision.addStatic(c);
      this.staticLights = ctx.lights;
    }
  }

  // Light pools on the ground drape over what is drawn there (GlowBuilder.groundPool): the
  // streets, kerbs, pads and shores the walker stands on, bridge decks over the water, and
  // nothing on open water or inside a building's ground floor.
  poolGround(gb) {
    const col = this.collision, city = this.city, T = city.terrain;
    // (collision.baseHeight, but nothing on open water, and telling the kerbs apart)
    gb.groundFn = (x, z, o) => {
      const cs = city.coastSD(x, z);
      if (cs < 0.6 || city.waterSD(x, z) < 0.3) return col.onBridge(x, z) ? col.bridgeDeck(x, z) : NaN;
      if (cs < city.shoreAt(x, z).W) return col.baseHeight(x, z);   // the shore's profile
      // blocks and pads stand a kerb over the streets, but not where their slab is cut away
      const cut = col.slabCut(x, z);
      if (o && !cut) { const q = T.find(x, z); if (q && q.kindT === 2) o.k = CURB; }
      return T.groundY(x, z, cut);
    };
    gb.blockFn = (x, z) => {
      const l = T.lotAt(x, z);
      if (!l || !l.b) return false;
      for (const s of l.b.shells) if (s.y0 < 1.5 && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1) return true;
      return false;
    };
    return gb;
  }

  // a static box collider on the graded street surface (long boxes on a slope span its range)
  addLifted(c) {
    const T = this.city.terrain;
    // long boxes are cut into 3 m pieces so each follows the slope closely
    const lx = c.x1 - c.x0, lz = c.z1 - c.z0;
    if (Math.max(lx, lz) > 4) {
      const n = Math.ceil(Math.max(lx, lz) / 3);
      for (let k = 0; k < n; k++) {
        const q = { ...c };
        if (lx >= lz) { q.x0 = c.x0 + lx * k / n; q.x1 = c.x0 + lx * (k + 1) / n; } else { q.z0 = c.z0 + lz * k / n; q.z1 = c.z0 + lz * (k + 1) / n; }
        this.addLifted(q);
      }
      return;
    }
    let lo = Infinity, hi = -Infinity;
    for (const [x, z] of [[c.x0, c.z0], [c.x1, c.z0], [c.x0, c.z1], [c.x1, c.z1], [(c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2]]) { const h = T.s(x, z); lo = Math.min(lo, h); hi = Math.max(hi, h); }
    c.y0 += lo; c.y1 += hi;
    this.collision.addStatic(c);
  }

  // mb: a MeshBuilder or a finished geometry
  addMesh(mb, mat, cast, recv, parent, reflect = false) {
    if (!mb || mb.empty) return null;
    const m = new THREE.Mesh(mb.isBufferGeometry ? mb : mb.toGeometry(true), mat);
    m.frustumCulled = false;       // (the visibility system decides)
    m.castShadow = cast;
    m.receiveShadow = recv;
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    if (reflect) m.layers.enable(LAYER_REFLECT);
    parent.add(m);
    return m;
  }

  chunkStatic(ch, B) {
    const T = this.city.terrain;
    // ground opens up over water, shore and curved roads (the cut texture decides where)
    const cut = F_RIVERCUT | F_ROADCUT;
    // roads, junctions and bridges follow the graded street profiles
    for (const k of ['ground', 'marks', 'sign', 'shell']) B[k].setLift(T.liftS, { tess: true });
    // (a street that crosses a river keeps its surface and markings over the bridge)
    const over = (x0, z0, x1, z1, road) => this.city.bridges.some((b) => !b.sea && (!road || b.road === road) && b.x1 > x0 && b.x0 < x1 && b.z1 > z0 && b.z0 < z1);
    for (const e of ch.edges) this.roadEdge(B.ground, B.sign, e, e.road.seaBridge ? 0 : over(e.rx0, e.rz0, e.rx1, e.rz1, e.road) ? F_ROADCUT : cut, B.marks);
    for (const n of ch.nodes) this.roadNode(B.ground, B.sign, n, over(n.rx0, n.rz0, n.rx1, n.rz1) ? F_ROADCUT : cut, B.marks);
    B.ground.setLift(null);
    for (const e of ch.edges) if (!e.road.seaBridge && e.s1 > e.s0) this.streetSkirt(B.ground, e, over(e.rx0, e.rz0, e.rx1, e.rz1, e.road) ? F_ROADCUT : cut);
    for (const n of ch.nodes) if (n.wx && n.wz && !n.roads.some((r) => r.seaBridge)) this.streetSkirt(B.ground, n, over(n.rx0, n.rz0, n.rx1, n.rz1) ? F_ROADCUT : cut);
    B.ground.setLift(T.liftS, { tess: true });
    for (const br of ch.bridges) if (br.sea) this.seaBridgeStatic(B.shell, br); else bridgeStatic(this.city, B.shell, br, (c) => this.addLifted(c));
    for (const v of ch.verges) vergeStatic(this.city, B.ground, v);
    B.fine.setLift(T.liftS, { tess: true });
    tramStatic(this.city, ch, B, (c) => this.addLifted(c));
    // blocks: pavements and yards over the block's patch, lots as flat pads
    for (const blk of ch.blocks) this.blockGround(B.ground, blk, F_RIVERCUT | F_WALKCUT);
    // buildings on their pads: shells, then the frames and lattices of their far-visible signs
    for (const lot of ch.lots) {
      if (!lot.b) continue;
      const f = T.liftLot(lot);
      B.shell.setLift(f); B.sign.setLift(f); B.fine.setLift(f);
      buildShell(lot.b, B.shell);
      buildFarSigns(lot.b, B.sign, B.fine);
    }
    for (const k in B) B[k].setLift(null);
  }

  // Where a street lies higher or lower than the ground beside it (a dead end, the edge of the
  // grid, a stair street along a slope), a low wall closes the step between the two. o: a
  // street edge or a junction, with its rect rx0..rz1.
  streetSkirt(mb, o, cut) {
    const T = this.city.terrain, city = this.city, x0 = o.rx0, x1 = o.rx1, z0 = o.rz0, z1 = o.rz1;
    if (x1 - x0 < 0.05 || z1 - z0 < 0.05) return;
    const X = o.road && o.road.axis === 'x';
    // (a stair street as its slope: the cheek walls cover its steps)
    const at = (x, z) => (o.stair ? o.h0 + (o.h1 - o.h0) * Math.max(0, Math.min(1, ((X ? x : z) - o.s0) / (o.s1 - o.s0))) : T.s(Math.max(x0 + 0.02, Math.min(x1 - 0.02, x)), Math.max(z0 + 0.02, Math.min(z1 - 0.02, z))));
    for (const [ax, az, bx, bz, nx, nz] of [[x1, z0, x0, z0, 0, -1], [x1, z1, x1, z0, 1, 0], [x0, z1, x1, z1, 0, 1], [x0, z0, x0, z1, -1, 0]]) {
      const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(len / 1.5));
      let p = null;
      for (let q = 0; q <= n; q++) {
        const t = q / n, t2 = Math.max(0.01 / len, Math.min(1 - 0.01 / len, t)), x = ax + (bx - ax) * t, z = az + (bz - az) * t;
        const px = ax + (bx - ax) * t2 + nx * 0.06, pz = az + (bz - az) * t2 + nz * 0.06, f = T.find(px, pz);
        // a block (its kerb goes down to the street), or water: nothing to do
        // (beside a stair street, behind the face of its cheek wall)
        const ix = o.stair && (X ? nz : nx) ? 0.03 : 0;
        const c = (f && f.kindT === 2) || city.waterSD(px, pz) < 0.5 || city.coastSD(px, pz) < 2 ? null : [x - nx * ix, z - nz * ix, at(x, z), f ? T.s(px, pz) : T.meshY(px, pz), !f];
        if (p && c) {
          const d0 = c[2] - c[3], d1 = p[2] - p[3], off = p[4] || c[4];
          if (Math.max(d0, d1) > 0.012 || (off && Math.max(d0, d1) > -0.012)) {
            const f0 = Math.min(p[2], p[3]) - 0.05, f1 = Math.min(c[2], c[3]) - 0.05;
            mb.mat(L.CONCRETE, 0, cut).hex('#a29e94').quad(p[0], f0, p[1], c[0], f1, c[1], c[0], c[2], c[1], p[0], p[2], p[1], (len * (q - 1)) / n / 2, f0 / 2, (len * q) / n / 2, c[2] / 2);
          }
          // (between two streets, the higher one draws the wall)
          if (off && Math.min(d0, d1) < -0.012) mb.mat(L.CONCRETE, 0, cut).hex('#a29e94').quad2(c[0], c[2] - 0.05, c[1], p[0], p[2] - 0.05, p[1], p[0], Math.max(p[2], p[3]), p[1], c[0], Math.max(c[2], c[3]), c[1], (len * q) / n / 2, c[2] / 2, (len * (q - 1)) / n / 2, Math.max(p[2], p[3]) / 2);
        }
        p = c;
      }
    }
    mb.white();
  }

  // road surface into mb, painted markings into mk (their own mesh: polygon-offset against
  // z-fighting and a shorter draw distance)
  roadEdge(mb, sb, e, cut, mk = mb) {
    const r = e.road;
    const a = e.a, b = e.b;
    const alley = r.kind === 'alley';
    // stair streets: steps instead of a paved slope (e.s0, e.s1 come from the grading)
    if (e.stair) { stairStatic(mb, e, F_GROUND | cut); return; }
    const layer = alley ? (((r.c % 7) + 7) % 7 > 1.6 ? L.STONE_PATH : L.ASPHALT_LIGHT) : L.ASPHALT;
    const fl = F_GROUND | cut;
    mb.reset().white().mat(layer, 0, fl); if (alley) mb.hex(['#a8a294', '#969084', '#b4ab98'][Math.abs(r.id) % 3]);
    let s0, s1;
    if (r.axis === 'x') {
      s0 = Math.min(a.x, b.x) + (Math.min(a.x, b.x) === a.x ? a.wx : b.wx) / 2;
      s1 = Math.max(a.x, b.x) - (Math.max(a.x, b.x) === a.x ? a.wx : b.wx) / 2;
      if (s1 <= s0) return;
      if (r.seaBridge) {
        // the bay bridge: plain road only on land, the decks are drawn by the bridges
        let a = s0;
        const spans = this.city.bridges.filter((b) => b.road === r).sort((p, q) => p.a0 - q.a0);
        for (const b of spans) { if (b.a0 > a) mb.flat(a, r.c - r.w / 2, Math.min(b.a0, s1), r.c + r.w / 2, 0, 8); a = Math.max(a, b.a1); }
        if (a < s1) mb.flat(a, r.c - r.w / 2, s1, r.c + r.w / 2, 0, 8);
      } else if (!r.tram) mb.flat(s0, r.c - r.w / 2, s1, r.c + r.w / 2, 0, 8);
    } else {
      s0 = Math.min(a.z, b.z) + (Math.min(a.z, b.z) === a.z ? a.wz : b.wz) / 2;
      s1 = Math.max(a.z, b.z) - (Math.max(a.z, b.z) === a.z ? a.wz : b.wz) / 2;
      if (s1 <= s0) return;
      if (!r.tram) mb.flat(r.c - r.w / 2, s0, r.c + r.w / 2, s1, 0, 8);
    }
    if (r.tram) tramRoad(this.city, mb, mk, r, s0, s1, fl, (c) => this.addLifted(c), !(cut & F_RIVERCUT));
    e.s0 = s0; e.s1 = s1;
    // markings
    const Y = 0.012;
    mk.reset().white();
    const stripe = (along0, along1, off0, off1, color) => {
      mk.hex(color);
      if (r.axis === 'x') mk.flat(along0, r.c + off0, along1, r.c + off1, Y, 4);
      else mk.flat(r.c + off0, along0, r.c + off1, along1, Y, 4);
    };
    const dashed = (off, w, color, dash = 5, gap = 5) => {
      for (let s = s0 + 2; s < s1 - 2; s += dash + gap) stripe(s, Math.min(s + dash, s1 - 2), off - w / 2, off + w / 2, color);
    };
    mk.mat(L.WHITE, 0, fl);
    if (r.tram) tramLines(this.city, r, s0, s1, stripe, dashed);
    else if (r.kind === 'arterial') {
      // median handled as raised strip
      mb.mat(L.CONCRETE, 0, fl).hex('#b8b4ac');
      const m0 = s0 + 6.5, m1 = s1 - 6.5;
      if (m1 > m0 && r.w >= 20) {
        if (r.axis === 'x') mb.box(m0, 0, r.c - 1, m1, 0.2, r.c + 1, { topLayer: L.GRASS });
        else mb.box(r.c - 1, 0, m0, r.c + 1, 0.2, m1, { topLayer: L.GRASS });
        if (r.axis === 'x') this.addLifted({ t: 0, x0: m0, y0: 0, z0: r.c - 1, x1: m1, y1: 0.2, z1: r.c + 1, m: 0 });
        else this.addLifted({ t: 0, x0: r.c - 1, y0: 0, z0: m0, x1: r.c + 1, y1: 0.2, z1: m1, m: 0 });
      }
      mk.mat(L.WHITE, 0, fl);
      const half = r.w / 2;
      if (r.w >= 20) {
        dashed(4.6, 0.15, '#cbcbc4');
        dashed(-4.6, 0.15, '#cbcbc4');
        dashed(8.1, 0.15, '#cbcbc4');
        dashed(-8.1, 0.15, '#cbcbc4');
      } else dashed(0, 0.15, '#cbcbc4');
      stripe(s0 + 1, s1 - 1, half - 0.5, half - 0.35, '#cbcbc4');
      stripe(s0 + 1, s1 - 1, -half + 0.35, -half + 0.5, '#cbcbc4');
    } else if (r.kind === 'street') {
      if (hashF(r.id, 3) < 0.3) stripe(s0 + 1, s1 - 1, -0.08, 0.08, '#e8c23a');
      else dashed(0, 0.15, '#cbcbc4');
      stripe(s0 + 1, s1 - 1, r.w / 2 - 0.45, r.w / 2 - 0.3, '#cbcbc4');
      stripe(s0 + 1, s1 - 1, -r.w / 2 + 0.3, -r.w / 2 + 0.45, '#cbcbc4');
    } else if (r.kind === 'lane') {
      const green = hashF(r.id, 9) < 0.25;
      if (green) {
        stripe(s0 + 1, s1 - 1, r.w / 2 - 1.0, r.w / 2 - 0.15, '#4a8a4a');
        stripe(s0 + 1, s1 - 1, -r.w / 2 + 0.15, -r.w / 2 + 1.0, '#4a8a4a');
      }
      stripe(s0 + 1, s1 - 1, r.w / 2 - 1.05, r.w / 2 - 0.92, '#cbcbc4');
      stripe(s0 + 1, s1 - 1, -r.w / 2 + 0.92, -r.w / 2 + 1.05, '#cbcbc4');
    }
    // bus lanes: the kerb lane of an arterial a bus route runs, a solid line and バス専用
    const T = this.city.transit;
    const lanes = T && T.lanesByEdge && T.lanesByEdge.get(e.id);
    if (lanes && !r.tram) {
      const txt = SIGN_BY_KEY['roadtext_バス専用'];
      for (const ln of lanes) {
        const d = r.axis === 'x' ? ln.A.dx : ln.A.dz;            // heading along the axis
        const off = (r.axis === 'x' ? -d : d) * ln.o;              // lane centre from the road's centre line
        const sg = Math.sign(off), inner = off - sg * 1.75;
        mk.mat(L.WHITE, 0, fl);
        stripe(s0 + 7, s1 - 7, Math.min(inner, inner + sg * 0.3), Math.max(inner, inner + sg * 0.3), '#d2d2cc');
        if (!txt) continue;
        sb.reset().white().mat(0, 0, F_GROUND);
        const len = 4.4, wid = 1.5, yy = Y + 0.002;
        for (let a = s0 + 16; a < s1 - 12; a += 46) {
          const a0 = a, a1 = a + len, o0 = off - wid / 2, o1 = off + wid / 2;
          // reads from the bottom of the text upward for a driver heading d
          if (r.axis === 'x') {
            if (d < 0) sb.quad(a1, yy, r.c + o1, a1, yy, r.c + o0, a0, yy, r.c + o0, a0, yy, r.c + o1, txt.u0, txt.v0, txt.u1, txt.v1);
            else sb.quad(a0, yy, r.c + o0, a0, yy, r.c + o1, a1, yy, r.c + o1, a1, yy, r.c + o0, txt.u0, txt.v0, txt.u1, txt.v1);
          } else {
            if (d < 0) sb.quad(r.c + o0, yy, a1, r.c + o1, yy, a1, r.c + o1, yy, a0, r.c + o0, yy, a0, txt.u0, txt.v0, txt.u1, txt.v1);
            else sb.quad(r.c + o1, yy, a0, r.c + o0, yy, a0, r.c + o0, yy, a1, r.c + o1, yy, a1, txt.u0, txt.v0, txt.u1, txt.v1);
          }
        }
      }
    }
    // crosswalks and stop lines at the ends
    for (const [n, dir, sEdge] of [[r.axis === 'x' ? (a.x < b.x ? a : b) : (a.z < b.z ? a : b), 1, s0], [r.axis === 'x' ? (a.x < b.x ? b : a) : (a.z < b.z ? b : a), -1, s1]]) {
      if (alley) continue;
      const big = n.signal || (n.major && r.kind !== 'lane');
      if (big) {
        // zebra stripes run along the road direction
        const c0 = sEdge + dir * 1.0, c1 = sEdge + dir * 5.0;
        mk.mat(L.WHITE, 0, fl);
        for (let o = -r.w / 2 + 0.5; o < r.w / 2 - 0.4; o += 0.9) stripe(Math.min(c0, c1), Math.max(c0, c1), o, o + 0.45, '#d2d2cc');
        // stop line on the approaching (left-hand traffic) half
        const sl = sEdge + dir * 6.5;
        // approaching vehicles drive toward the node (heading -dir along the axis), on the left
        const appr = r.axis === 'x' ? (dir === 1 ? 1 : -1) : (dir === 1 ? -1 : 1);
        const o0 = appr > 0 ? 0.2 : -r.w / 2 + 0.5, o1 = appr > 0 ? r.w / 2 - 0.5 : -0.2;   // (the tram stops at it too)
        stripe(Math.min(sl, sl + dir * 0.45), Math.max(sl, sl + dir * 0.45), o0, o1, '#d2d2cc');
        this.crossings.push({ n, road: r, s: (c0 + c1) / 2, axis: r.axis });
      } else if (r.kind === 'lane' && n.roads.some((q) => q !== r && (q.kind === 'street' || q.kind === 'arterial' || q.axis !== r.axis))) {
        // 止まれ marking + stop line on the approaching half
        const sl = sEdge + dir * 1.5;
        mk.mat(L.WHITE, 0, fl);
        stripe(Math.min(sl, sl + dir * 0.4), Math.max(sl, sl + dir * 0.4), -r.w / 2 + 0.3, r.w / 2 - 0.3, '#d2d2cc');
        const t = SIGN_BY_KEY['roadtext_止まれ'];
        // (a block too short for the lettering at both ends has it at one)
        if (t && hashF(n.id, r.id) < 0.8 && (dir === 1 || s1 - s0 > 13)) {
          sb.reset().white().mat(0, 0, F_GROUND);
          const cx = sEdge + dir * 4.2, len = 3.2, wid = Math.min(1.4, r.w * 0.3);
          // text reads toward an approaching driver
          if (r.axis === 'x') {
            const xa = cx - len / 2, xb = cx + len / 2;
            if (dir === 1) sb.quad(xb, Y + 0.002, r.c + wid / 2, xb, Y + 0.002, r.c - wid / 2, xa, Y + 0.002, r.c - wid / 2, xa, Y + 0.002, r.c + wid / 2, t.u0, t.v0, t.u1, t.v1);
            else sb.quad(xa, Y + 0.002, r.c - wid / 2, xa, Y + 0.002, r.c + wid / 2, xb, Y + 0.002, r.c + wid / 2, xb, Y + 0.002, r.c - wid / 2, t.u0, t.v0, t.u1, t.v1);
          } else {
            const za = cx - len / 2, zb = cx + len / 2;
            if (dir === 1) sb.quad(r.c - wid / 2, Y + 0.002, zb, r.c + wid / 2, Y + 0.002, zb, r.c + wid / 2, Y + 0.002, za, r.c - wid / 2, Y + 0.002, za, t.u0, t.v0, t.u1, t.v1);
            else sb.quad(r.c + wid / 2, Y + 0.002, za, r.c - wid / 2, Y + 0.002, za, r.c - wid / 2, Y + 0.002, zb, r.c + wid / 2, Y + 0.002, zb, t.u0, t.v0, t.u1, t.v1);
          }
        }
      }
    }
  }

  // the other junctions with signals that touch this one
  signalTwins(n) {
    if (!n._twins) n._twins = this.city.nodes.filter((m) => m !== n && m.signal && Math.abs(m.x - n.x) < (m.wx + n.wx) / 2 + 2.4 && Math.abs(m.z - n.z) < (m.wz + n.wz) / 2 + 2.4);
    return n._twins;
  }

  roadNode(mb, sb, n, cut, mk = mb) {
    if (n.wx <= 0 || n.wz <= 0) return;
    const fl = F_GROUND | cut;
    mb.reset().white().mat(n.roads.every((r) => r.kind === 'alley') ? L.ASPHALT_LIGHT : L.ASPHALT, 0, fl);
    // (a street without a light ends at the avenue's tram tracks: they go on past its mouth)
    const tr = !n.signal && n.roads.find((r) => r.tram);
    if (tr) {
      const X = tr.axis === 'x', t0 = X ? n.x - n.wx / 2 : n.z - n.wz / 2, t1 = X ? n.x + n.wx / 2 : n.z + n.wz / 2;
      tramRoad(this.city, mb, mk, tr, t0, t1, fl, (c) => this.addLifted(c), !(cut & F_RIVERCUT));
      mk.reset().mat(L.WHITE, 0, fl).hex('#cbcbc4');
      for (const o of [-4.8, 4.8]) for (const [a, b, k] of bedOf(this.city, tr, t0, t1)) if (k !== 'road') { if (X) mk.flat(a, tr.c + o - 0.075, b, tr.c + o + 0.075, 0.012, 4); else mk.flat(tr.c + o - 0.075, a, tr.c + o + 0.075, b, 0.012, 4); }
      return;
    }
    mb.flat(n.x - n.wx / 2, n.z - n.wz / 2, n.x + n.wx / 2, n.z + n.wz / 2, n.roads.every((r) => r.kind === 'alley') ? -0.004 : 0, 8);
    if (n.scramble) {
      // diagonal zebra crossings
      mk.reset().mat(L.WHITE, 0, fl).hex('#d2d2cc');
      const hw = n.wx / 2 - 1.5, hz = n.wz / 2 - 1.5;
      for (const sgn of [1, -1]) {
        const len = Math.hypot(hw * 2, hz * 2);
        const ang = Math.atan2(hz * 2 * sgn, hw * 2);
        const ca = Math.cos(ang), sa = Math.sin(ang);
        for (let o = -2; o <= 2; o += 0.9) {
          const ox = -sa * o, oz = ca * o;
          const x0 = n.x - ca * len / 2 + ox, z0 = n.z - sa * len / 2 + oz, x1 = n.x + ca * len / 2 + ox, z1 = n.z + sa * len / 2 + oz;
          const px = -sa * 0.22, pz = ca * 0.22;
          mk.quad(x0 - px, 0.013, z0 - pz, x1 - px, 0.013, z1 - pz, x1 + px, 0.013, z1 + pz, x0 + px, 0.013, z0 + pz);
        }
      }
    }
  }

  // the decks of the Odaiba bridge (its road is flat over the water)
  seaBridgeStatic(mb, br) {
    const r = br.road;
    mb.reset().white().mat(L.ASPHALT, 0, F_GROUND);
    mb.flat(br.a0, r.z0, br.a1, r.z1, 0.004, 8);
    mb.mat(L.CONCRETE).hex('#a8a49c').box(br.a0, -1.4, r.z0 - 0.6, br.a1, -0.01, r.z1 + 0.6, { top: false, bottom: true });
    for (const [z0, z1] of [[r.z0 - 0.6, r.z0], [r.z1, r.z1 + 0.6]]) {
      mb.box(br.a0, 0, z0, br.a1, 0.9, z1);
      this.addLifted({ t: 0, x0: br.a0, y0: 0, z0, x1: br.a1, y1: 0.9, z1, m: 0 });
    }
  }

  blockGround(mb, blk, cut) {
    const fl = F_GROUND | cut;
    const { x0, z0, x1, z1 } = blk;
    const sw = blk.sw;
    mb.reset().white();
    const dt = blk.dtype;
    const nearSt = this.city.stations.some((s) => Math.hypot(s.x - (x0 + x1) / 2, s.z - (z0 + z1) / 2) < 160);
    let innerL = L.CONCRETE_DARK;
    if (blk.type === 'park') innerL = blk.special === 'asakusa' ? L.STONE_PATH : L.GRASS;
    else if (blk.type === 'temple') innerL = L.GRAVEL;
    else if (blk.type === 'pocketpark') innerL = L.DIRT;
    else if (nearSt || dt === 'towers' || dt === 'upscale' || dt === 'office') innerL = L.PLAZA;
    else if (dt === 'residential' || dt === 'oldtown' || dt === 'suburb' || dt === 'shotengai') innerL = L.GRAVEL;
    else if (dt === 'industrial' || dt === 'port') innerL = L.CONCRETE;
    const swL = dt === 'upscale' || nearSt ? L.SIDEWALK_RED : L.SIDEWALK;
    // rounded corners where two sidewalks meet at a street corner
    const cr = (a, b) => (a > 0.5 && b > 0.5 ? clamp(Math.min(a, b) * 0.85, 1.0, 3.2) : 0);
    const R = [cr(sw.n, sw.w), cr(sw.w, sw.s), cr(sw.s, sw.e), cr(sw.e, sw.n)];
    blk.rc = R;
    const SEG = 5;
    const outer = rrOutline(x0, z0, x1, z1, R, SEG);
    const bev = rrOffset(x0, z0, x1, z1, R, SEG, -0.05);
    const stone = rrOffset(x0, z0, x1, z1, R, SEG, -0.2);
    // inner rectangle points matched one-to-one to the outline (arc points share their corner)
    const ix0 = x0 + Math.max(sw.w, 0.2), iz0 = z0 + Math.max(sw.n, 0.2), ix1 = x1 - Math.max(sw.e, 0.2), iz1 = z1 - Math.max(sw.s, 0.2);
    const IC = [[ix0, iz0], [ix0, iz1], [ix1, iz1], [ix1, iz0]];
    const inner = [];
    for (let k = 0; k < 4; k++) {
      const n = R[k] > 0.01 ? SEG + 1 : 1;
      for (let i = 0; i < n; i++) inner.push({ x: IC[k][0], z: IC[k][1] });
    }
    const T = this.city.terrain;
    mb.setLift(T.liftS, { tess: true });
    // sidewalk ring, curbstone band, bevel and curb face, all cut at the same points along
    // the kerb where the street bends (no cracks between them)
    const [o2, b2, s2, i2] = bendOutlines([outer, bev, stone, inner], T.liftS);
    mb.mat(swL, 0, fl).white().outlineRing(s2, i2, CURB, 3);
    mb.mat(L.CONCRETE, 0, fl).hex('#c4c0b8').outlineRing(b2, s2, CURB, 2);
    mb.hex('#b8b4ac').outlineSlope(o2, b2, CURB - 0.04, CURB);
    mb.mat(L.CONCRETE, 0, cut).hex('#a8a49c').outlineWalls(o2, -0.06, CURB - 0.04, 2);
    // yards, passages and open ground between the lots
    mb.mat(innerL, 0, innerL === L.GRASS || innerL === L.DIRT ? cut : fl).white();
    this.openGround(mb, blk, ix0, iz0, ix1, iz1);
    // asphalt fills the corner left outside the curve
    mb.mat(L.ASPHALT, 0, fl).white();
    const CC = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
    let p = 0;
    for (let k = 0; k < 4; k++) {
      if (!(R[k] > 0.01)) { p++; continue; }
      const arc = outer.slice(p, p + SEG + 1);
      p += SEG + 1;
      const [cx, cz] = CC[k];
      mb.grow(arc.length + 1, arc.length * 3);
      const c0 = mb.vert(cx, 0.002, cz, 0, 1, 0, cx / 8, -cz / 8);
      for (const q of arc) mb.vert(q.x, 0.002, q.z, 0, 1, 0, q.x / 8, -q.z / 8);
      for (let i = 0; i < arc.length - 1; i++) {
        // keep the fan facing up whichever way the arc runs
        const ax = arc[i].x - cx, az = arc[i].z - cz, bx = arc[i + 1].x - cx, bz = arc[i + 1].z - cz;
        if (az * bx - ax * bz > 0) mb.tri(c0, c0 + 1 + i, c0 + 2 + i); else mb.tri(c0, c0 + 2 + i, c0 + 1 + i);
      }
    }
    // the lots: flat pads with retaining walls
    this.lotPads(mb, blk, innerL, fl);
    mb.setLift(T.liftS, { tess: true });
    mb.white();
  }

  // Ground of the block's inner rect not covered by a lot, as merged rectangles
  openGround(mb, blk, ix0, iz0, ix1, iz1) {
    if (blk.park) return;       // (its ground is modelled: park/ground.js)
    if (ix1 - ix0 < 0.05 || iz1 - iz0 < 0.05) return;
    const lots = blk.lots;
    if (!lots.length) { mb.flat(ix0, iz0, ix1, iz1, CURB, 4); return; }
    const xs = [ix0, ix1], zs = [iz0, iz1];
    for (const l of lots) { xs.push(clamp(l.x0, ix0, ix1), clamp(l.x1, ix0, ix1)); zs.push(clamp(l.z0, iz0, iz1), clamp(l.z1, iz0, iz1)); }
    const uq = (a) => { a.sort((p, q) => p - q); const o = [a[0]]; for (const v of a) if (v - o[o.length - 1] > 0.02) o.push(v); return o; };
    const X = uq(xs), Z = uq(zs);
    for (let j = 0; j < Z.length - 1; j++) {
      const cz = (Z[j] + Z[j + 1]) / 2;
      let run = -1;
      for (let i = 0; i <= X.length - 1; i++) {
        let open = false;
        if (i < X.length - 1) {
          const cx = (X[i] + X[i + 1]) / 2;
          open = !lots.some((l) => cx > l.x0 && cx < l.x1 && cz > l.z0 && cz < l.z1);
        }
        if (open && run < 0) run = i;
        if (!open && run >= 0) { mb.flat(X[run], Z[j], X[i], Z[j + 1], CURB, 4); run = -1; }
      }
    }
  }

  // Every lot is a flat pad at its own height: top at pad + CURB, retaining walls down to
  // lower ground around it and holding back higher open ground (a higher neighbouring lot
  // draws the wall between the two).
  lotPads(mb, blk, innerL, fl) {
    const T = this.city.terrain;
    const dt = blk.dtype;
    const wallL = dt === 'oldtown' ? [L.STONE_PATH, '#a29c90'] : dt === 'residential' || dt === 'suburb' || dt === 'alt' || dt === 'mixed' || dt === 'shotengai' || dt === 'seaside' ? [L.BLOCKWALL, '#c4beb2'] : [L.CONCRETE, '#aaa69e'];
    mb.setLift(null);
    for (const lot of blk.lots) {
      const top = lot.pad + CURB;
      // edges: start, end, outward normal
      const E = [[lot.x1, lot.z0, lot.x0, lot.z0, 0, -1], [lot.x1, lot.z1, lot.x1, lot.z0, 1, 0], [lot.x0, lot.z1, lot.x1, lot.z1, 0, 1], [lot.x0, lot.z0, lot.x0, lot.z1, -1, 0]];
      const runs = E.map(([ax, az, bx, bz, nx, nz]) => {
        const len = Math.hypot(bx - ax, bz - az);
        let n = Math.max(1, Math.ceil(len / 1.5));
        const S = [], ts = [];
        for (let q = 0; q <= n; q++) ts.push(q / n);
        // where a neighbouring plot begins or ends along the edge, the wall changes right there
        for (const l of blk.lots) {
          if (l === lot) continue;
          const px = ax + nx * 0.06, pz = az + nz * 0.06, X = nx === 0;
          if (X ? pz < l.z0 || pz > l.z1 : px < l.x0 || px > l.x1) continue;
          for (const v of X ? [l.x0, l.x1] : [l.z0, l.z1]) {
            const t = (v - (X ? ax : az)) / (X ? bx - ax : bz - az);
            for (const d of [-0.03 / len, 0.03 / len]) if (t + d > 0.001 && t + d < 0.999) ts.push(t + d);
          }
        }
        ts.sort((p, q) => p - q); n = ts.length - 1;
        for (let q = 0; q <= n; q++) {
          const t = ts[q], x = ax + (bx - ax) * t + nx * 0.06, z = az + (bz - az) * t + nz * 0.06;
          const other = T.lotAt(x, z, -0.001);
          const o = other && other !== lot ? other.pad + CURB : T.groundY(x, z, this.city.slabCut(x, z));
          S.push([o, !!(other && other !== lot)]);
        }
        // an edge on the block's own outline (no pavement on that side): the kerb runs along its foot
        const curbed = nx < 0 ? ax - blk.x0 < 0.02 : nx > 0 ? blk.x1 - ax < 0.02 : nz < 0 ? az - blk.z0 < 0.02 : blk.z1 - az < 0.02;
        return { S, n, len, curbed, ts };
      });
      // (on level ground the curbstone band stays in sight in front of the pad: the two lie in one plane)
      const [en, ee, es, ew] = runs.map((r) => (r.curbed && r.S.every((q) => q[1] || Math.abs(q[0] + CURB - top) < 0.03) ? 0.2 : 0));
      mb.mat(innerL, 0, fl).white().flat(lot.x0 + ew, lot.z0 + en, lot.x1 - ee, lot.z1 - es, top, 4);
      mb.mat(wallL[0], 0, 0).hex(wallL[1]);
      for (let e = 0; e < 4; e++) {
        const [ax, az, bx, bz, nx, nz] = E[e], { S, n, len, curbed, ts } = runs[e];
        // merge runs where the ground along the edge is straight (within 4 cm)
        const keys = [0];
        for (let q = 1; q <= n; q++) {
          const a = keys[keys.length - 1];
          let straight = q < n && S[q + 1][1] === S[a][1];
          for (let r = a + 1; straight && r <= q; r++) {
            const t = (ts[r] - ts[a]) / (ts[q + 1] - ts[a]);
            if (Math.abs(S[r][0] - (S[a][0] + (S[q + 1][0] - S[a][0]) * t)) > 0.04) straight = false;
          }
          if (!straight) keys.push(q);
        }
        for (let k = 0; k < keys.length - 1; k++) {
          const qa = keys[k], qb = keys[k + 1], t0 = ts[qa], t1 = ts[qb];
          const x0 = ax + (bx - ax) * t0, z0 = az + (bz - az) * t0, x1 = ax + (bx - ax) * t1, z1 = az + (bz - az) * t1;
          const [o0, l0] = S[qa], [o1, l1] = S[qb];
          const u0 = (len * t0) / 2, u1 = (len * t1) / 2;
          const foot = curbed ? CURB - 0.09 : -0.1;   // (from the top of the kerb, or a little below the ground)
          // down to lower ground (facing out); damp rises from the ground at its foot
          if (top - Math.min(o0, o1) > (curbed ? CURB + 0.01 : 0.05)) {
            const b0 = Math.min(top, Math.min(top, o0) + foot), b1 = Math.min(top, Math.min(top, o1) + foot);
            const ex = x1 - x0, ez = z1 - z0, el = ex * ex + ez * ez || 1;
            mb.groundRef = (x, z) => { const t = Math.max(0, Math.min(1, ((x - x0) * ex + (z - z0) * ez) / el)); return b0 - foot + (b1 - b0) * t; };
            // (a little inside the plot's edge: the kerb, a neighbour's wall and the house's own
            // wall stand in the plane of the edge itself)
            const ix = nx * 0.025, iz = nz * 0.025;
            mb.quad(x0 - ix, b0, z0 - iz, x1 - ix, b1, z1 - iz, x1 - ix, top, z1 - iz, x0 - ix, top, z0 - iz, u0, b0 / 2, u1, top / 2);
          }
          // holding back higher open ground (facing in), from the pad up
          if (!l0 && !l1 && Math.max(o0, o1) - top > 0.05) {
            const h0 = Math.max(top, o0), h1 = Math.max(top, o1);
            mb.groundRef = () => top;
            mb.quad2(x1, top - 0.05, z1, x0, top - 0.05, z0, x0, h0, z0, x1, h1, z1, u1, top / 2, u0, Math.max(h0, h1) / 2);
          }
          mb.groundRef = null;
        }
      }
    }
  }

  // ------------------------------------------------------------ near detail streaming
  // Stream the near tier (detail + colliders) and the close tier (dressing) around the
  // camera. Chunk builds run as time-sliced jobs: each frame spends at most budgetMs on them,
  // so walking into new streets never stalls a frame. Chunks in front of the camera
  // (viewDir) are built before the ones behind it.
  update(px, pz, budgetMs = 4) {
    // Free the GPU buffers of unloaded chunks a few at a time, from the frame after the
    // unload on: deleting a whole chunk's buffers at once can stall that frame.
    for (let n = Math.max(8, this.trash.length >> 3); n > 0 && this.trash.length; n--) this.trash.pop().dispose();
    const city = this.city;
    const g = city.chunkGrid;
    const R = this.nearRadius;
    const want = this._want || (this._want = new Set());
    want.clear();
    const vd = this.viewDir;
    const i0 = clamp(Math.floor((px - R - g.x0) / g.C), 0, g.nx - 1), i1 = clamp(Math.floor((px + R - g.x0) / g.C), 0, g.nx - 1);
    const j0 = clamp(Math.floor((pz - R - g.z0) / g.C), 0, g.nz - 1), j1 = clamp(Math.floor((pz + R - g.z0) / g.C), 0, g.nz - 1);
    const cand = [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const ch = city.chunks[j * g.nx + i];
      const cx = Math.max(ch.x0, Math.min(px, ch.x1)), cz = Math.max(ch.z0, Math.min(pz, ch.z1));
      const d = Math.hypot(cx - px, cz - pz);
      if (d < R) {
        want.add(ch.id);
        if (!this.near.has(ch.id)) {
          // priority: distance, with chunks behind the camera pushed back
          let pr = d;
          if (vd && d > 40) { const mx = (ch.x0 + ch.x1) / 2 - px, mz = (ch.z0 + ch.z1) / 2 - pz; if (mx * vd.x + mz * vd.z < -0.3 * Math.hypot(mx, mz)) pr += 120; }
          cand.push([pr, ch]);
        }
      }
    }
    // unload far chunks (with hysteresis)
    for (const [id, nc] of this.near) {
      if (want.has(id)) continue;
      const ch = city.chunks[id];
      const cx = Math.max(ch.x0, Math.min(px, ch.x1)), cz = Math.max(ch.z0, Math.min(pz, ch.z1));
      if (Math.hypot(cx - px, cz - pz) > R + 40) this.unload(id, nc);
    }
    // drop a job whose chunk is no longer wanted
    if (this.job && !want.has(this.job.ch.id)) this.job = null;
    cand.sort((a, b) => a[0] - b[0]);
    // the player has caught up with the streamer: spend more time this frame
    if (cand.length && cand[0][0] < 50) budgetMs = Math.max(budgetMs, 10);
    // (behind a curtain there is time for more; gap: how far away the nearest hole is)
    else if (budgetMs < 100) budgetMs = WORK.left(budgetMs, 1.5);
    this.gap = cand.length ? cand[0][0] : 1e9; if (this.rush) budgetMs = Math.max(budgetMs, 40);
    const t0 = performance.now();
    let left = cand.length;
    let k = 0;
    for (;;) {
      if (!this.job) {
        while (k < cand.length && this.near.has(cand[k][1].id)) k++;
        if (k >= cand.length) break;
        const ch = cand[k++][1];
        const wild = [];
        this.job = { ch, wild, it: this.loadJob(ch, wild) };
      }
      let done = false;
      // (what the street dressing offers the animals is noted while the chunk is built)
      WILD.rec = this.job.wild;
      do { done = this.job.it.next().done; } while (!done && performance.now() - t0 < budgetMs);
      WILD.rec = null;
      if (!done) break;
      this.job = null;
      left--;
      if (performance.now() - t0 >= budgetMs) break;
    }
    // close tier (fine dressing) only once the collidable near tier has caught up
    if (left === 0 && this.grimeMat) left += this.updateClose(px, pz, Math.max(0.5, budgetMs - (performance.now() - t0)));
    WORK.add(performance.now() - t0);
    return left;
  }

  updateClose(px, pz, budgetMs) {
    const city = this.city;
    const g = city.chunkGrid;
    const R = this.closeRadius;
    const i0 = clamp(Math.floor((px - R - g.x0) / g.C), 0, g.nx - 1), i1 = clamp(Math.floor((px + R - g.x0) / g.C), 0, g.nx - 1);
    const j0 = clamp(Math.floor((pz - R - g.z0) / g.C), 0, g.nz - 1), j1 = clamp(Math.floor((pz + R - g.z0) / g.C), 0, g.nz - 1);
    const dist = (ch) => Math.hypot(Math.max(ch.x0, Math.min(px, ch.x1)) - px, Math.max(ch.z0, Math.min(pz, ch.z1)) - pz);
    for (const [id, cc] of this.close) if (dist(city.chunks[id]) > R + 30) this.unloadClose(id, cc);
    if (this.closeJob && dist(this.closeJob.ch) > R + 30) this.closeJob = null;
    const cand = [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const ch = city.chunks[j * g.nx + i];
      if (this.close.has(ch.id) || !this.near.has(ch.id)) continue;
      const dd = dist(ch);
      if (dd < R) cand.push([dd, ch]);
    }
    if (!cand.length) return 0;
    cand.sort((a, b) => a[0] - b[0]);
    const t0 = performance.now();
    let left = cand.length, k = 0;
    for (;;) {
      if (!this.closeJob) {
        while (k < cand.length && this.close.has(cand[k][1].id)) k++;
        if (k >= cand.length) break;
        const ch = cand[k++][1];
        this.closeJob = { ch, it: this.loadCloseJob(ch) };
      }
      let done = false;
      do { done = this.closeJob.it.next().done; } while (!done && performance.now() - t0 < budgetMs);
      if (!done) break;
      this.closeJob = null;
      left--;
      if (performance.now() - t0 >= budgetMs) break;
    }
    return left;
  }

  loadClose(ch) { const it = this.loadCloseJob(ch); while (!it.next().done); }

  *loadCloseJob(ch) {
    const d = { mb: new MeshBuilder(16384), gm: new MeshBuilder(4096), dm: new MeshBuilder(2048) };
    yield* dressChunkJob(ch, d, this.city);
    const g1 = d.mb.empty ? null : releaseAfterUpload(d.mb.toGeometry(true));
    yield;
    const cuts = g1 && sortBySize(g1);
    yield;
    const g2 = d.gm.empty ? null : releaseAfterUpload(d.gm.toGeometry(true)), g3 = d.dm.empty ? null : releaseAfterUpload(d.dm.toGeometry(true));
    yield;
    const group = new THREE.Group();
    const meshes = [], entries = [];
    const vis = this.vis, cell = vis.cell(ch.id);
    const m1 = this.addMesh(g1, this.matC, true, false, group); if (m1) { meshes.push(m1); entries.push(vis.add(cell, m1, { shadowD: 'closeShadow', base: false, cuts })); }
    const m2 = this.addMesh(g2, this.grimeMat, false, false, group); if (m2) { m2.renderOrder = 1; meshes.push(m2); entries.push(vis.add(cell, m2, { base: false })); }
    const m3 = this.addMesh(g3, this.decalMat, false, true, group); if (m3) { meshes.push(m3); entries.push(vis.add(cell, m3, { base: false })); }
    this.group.add(group);
    this.close.set(ch.id, { group, meshes, entries });
  }

  unloadClose(id, cc) {
    for (const e of cc.entries) this.vis.remove(e);
    this.group.remove(cc.group);
    for (const m of cc.meshes) this.trash.push(m.geometry);
    this.close.delete(id);
  }

  loadAround(px, pz) { while (this.update(px, pz, 1e9) > 0); }

  // Build one chunk's near tier. A generator so the streamer can spread the work over
  // several frames (a dense chunk takes tens of milliseconds); load() runs it to the end.
  load(ch) { const wild = []; WILD.rec = wild; const it = this.loadJob(ch, wild); while (!it.next().done); WILD.rec = null; }

  *loadJob(ch, wild = []) {
    const mb = new MeshBuilder(16384), sb = new MeshBuilder(2048), gb = new GlowBuilder();
    const rng = new RNG(ch.id * 7919 + 13);
    const ctx = new BuildCtx(mb, sb, gb, rng);
    ctx.signals = [];
    ctx.rides = [];
    ctx.chunk = ch; ch.vends = null;
    ctx.flora = this.flora ? new Batch() : null;
    const city = ctx.city = this.city, T = city.terrain;
    // the walkable surface: kerbed blocks and lot pads stand a kerb over the terrain lift
    // (liftG / liftLot give the base under the kerb). Street furniture, and the props a
    // building puts out in front, stand on it (ctx.stand)
    const liftW = this.liftW || (this.liftW = (x, y, z) => T.groundY(x, z, city.slabCut(x, z)));
    ctx.walkLift = liftW;
    ctx.walkY = (x, z) => liftW(x, 0, z);
    this.poolGround(gb);
    // steps, railings and weep holes where the pads stand above the street (first, so that what
    // is put out in an alley leaves a way past them)
    ctx.setLift(null);
    ctx.stoops = [];
    for (const lot of ch.lots) for (const v of (lot.b && lot.b.venues) || []) if (v.stoop) ctx.stoops.push(v.Fp.wbox(v.stoop.x0, 0, 0, v.stoop.x1, 1, v.stoop.land + (v.stoop.n - 1) * v.stoop.tread));
    // what must stay free: the way into the ground-floor doors, and (slopes.js) the entrance steps
    ctx.clear = [];
    const here = new Set(ch.lots), around = [];
    for (const nb of city.chunks) if (Math.abs(nb.i - ch.i) <= 1 && Math.abs(nb.j - ch.j) <= 1) for (const l of nb.lots) if (l.x1 > ch.x0 - 14 && l.x0 < ch.x1 + 14 && l.z1 > ch.z0 - 14 && l.z0 < ch.z1 + 14) around.push(l);
    for (const lot of around) if (!here.has(lot)) { const q = stepsZone(city, lot); if (q) ctx.keepFree(q); }
    for (const lot of around) for (const v of (lot.b && lot.b.venues) || []) {
      const d = v.doors[0], q = v.Fp.wbox(d.x0 - 0.1, 0, 0, d.x1 + 0.1, 1, v.stoop ? v.stoop.depth + 0.9 : 1.2);
      ctx.clear.push([q.x0, q.z0, q.x1, q.z1]);
    }
    for (const lot of ch.lots) slopeDetail(city, lot, ctx);
    // each building's detail sits on its pad
    // (on its own plot a building's things stand on that plot's pad, up to the very edge, where
    // a higher neighbour begins)
    for (const lot of ch.lots) if (lot.b) {
      ctx.setLift(T.liftLot(lot));
      ctx.walkLift = T.walkLot(lot, liftW);
      buildDetail(lot.b, ctx);
      yield;
    }
    ctx.walkLift = liftW;
    ctx.setLift(null);
    ctx.rng = rng;
    // street furniture stands on the ground (pavements, yards, pads)
    ctx.setLift(liftW);
    for (const blk of ch.blocks) { if (blk.type === 'pocketpark') yield* this.pocketPark(blk, ctx, ctx.rng = new RNG(blk.seed)); else this.blockDetail(blk, ctx); yield; }
    for (const n of ch.nodes) { this.nodeDetail(n, ctx); yield; }
    ctx.setLift(T.liftS); tramDetail(city, ch, ctx); yield;
    ctx.setLift(null);
    for (const e of ch.edges) if (e.stair) stairNear(ctx, e);
    ctx.setLift(T.liftS, { tess: true });
    for (const br of ch.bridges) { this.bridgeDetail(br, ctx); yield; }
    ctx.setLift(T.liftG);
    for (const fb of city.footbridges) if (fb.x >= ch.x0 && fb.x < ch.x1 && fb.z >= ch.z0 && fb.z < ch.z1) { footbridge(ctx, fb, new RNG(fb.seed)); yield; }
    for (const lot of ch.lots) if (lot.b) { ctx.setLift(T.liftLot(lot)); facadeUplights(lot.b, ctx, new RNG(lot.b.seed ^ 0x0b1e)); }
    yield;
    ctx.setLift(T.liftG);
    buildGeoDetail(city, ctx, ch);
    yield;
    ctx.setLift(null);
    for (const sp of city.specials) if (sp.park) yield* parkDetail(sp.park, ctx, ch, city);
    yield;
    ctx.setLift(T.liftG, { top: 8.5 });
    buildRailDetail(city, ctx, ch);
    ctx.setLift(null);
    yield;
    // (a bicycle somebody rides off on is taken out of the street's triangles: these stay at hand)
    const g1 = mb.empty ? null : releaseAfterUpload(mb.toGeometry(true), ctx.rides.length > 0);
    yield;
    const cuts = g1 && sortBySize(g1, ctx.rides);
    yield;
    const g2 = sb.empty ? null : releaseAfterUpload(sb.toGeometry(true));
    const g3 = gb.empty ? null : releaseAfterUpload(gb.toGeometry());
    yield;
    ch.spots = ctx.spots;
    const group = new THREE.Group();
    const meshes = [];
    const vis = this.vis, cell = vis.cell(ch.id);
    const entries = [];
    const m1 = this.addMesh(g1, this.matD, true, true, group); if (m1) { meshes.push(m1); entries.push(vis.add(cell, m1, { shadowD: 'detailShadow', base: false, cuts })); }
    const m2 = this.addMesh(g2, this.signMatD, false, false, group); if (m2) { meshes.push(m2); entries.push(vis.add(cell, m2, { reflect: true, base: false })); }
    if (g3) {
      const gm = new THREE.Mesh(g3, this.glowMat);
      gm.renderOrder = 2;
      gm.frustumCulled = false;
      gm.matrixAutoUpdate = false;
      group.add(gm);
      meshes.push(gm);
      entries.push(vis.add(cell, gm, { reflect: true, pad: 2, base: false }));
    }
    this.group.add(group);
    const handle = this.collision.addChunk(ch.id, ctx.cols);
    const nc = { group, meshes, entries, lights: ctx.lights, signals: ctx.signals, emitters: ctx.emitters, handle, wild, flora: ctx.flora, rides: ctx.rides, solid: m1 };
    if (ctx.flora) this.flora.mount(ctx.flora);
    this.near.set(ch.id, nc);
    if (this.onLoad) this.onLoad(ch, nc);
    this.dirtyLights = true;
  }

  unload(id, nc) {
    for (const e of nc.entries) this.vis.remove(e);
    this.group.remove(nc.group);
    for (const m of nc.meshes) this.trash.push(m.geometry);
    if (nc.flora) this.flora.drop(nc.flora);
    this.collision.removeChunk(id);
    this.near.delete(id);
    if (this.onUnload) this.onUnload(id);
    this.dirtyLights = true;
  }

  activeLights() {
    if (this.dirtyLights) {
      this.lights = [];
      this.signals = [];
      this.emitters = [];
      for (const nc of this.near.values()) {
        for (const l of nc.lights) this.lights.push(l);
        for (const s of nc.signals) this.signals.push(s);
        for (const e of nc.emitters) this.emitters.push(e);
      }
      if (this.staticLights) for (const l of this.staticLights) this.lights.push(l);
      this.dirtyLights = false;
      this.lightsVersion = (this.lightsVersion || 0) + 1;
    }
    return this.lights;
  }

  // ------------------------------------------------------------ block-level props
  blockDetail(blk, ctx) {
    const city = this.city;
    const rng = new RNG(blk.seed);
    ctx.rng = rng;
    const P = DTYPES[blk.dtype] || DTYPES.residential;
    if (blk.type !== 'urban') return;
    const sides = [
      { k: 'n', ax: 'x', a0: blk.x0, a1: blk.x1, edge: blk.z0, inward: 1 },
      { k: 's', ax: 'x', a0: blk.x0, a1: blk.x1, edge: blk.z1, inward: -1 },
      { k: 'w', ax: 'z', a0: blk.z0, a1: blk.z1, edge: blk.x0, inward: 1 },
      { k: 'e', ax: 'z', a0: blk.z0, a1: blk.z1, edge: blk.x1, inward: -1 },
    ];
    const lampStyle = P.lamps;
    // street lighting differs by neighbourhood: brightness and colour temperature
    const LK = LAMP_DT[blk.dtype] || LAMP_DT.mixed;
    ctx.lampMul = LK[0] * (0.85 + 0.3 * hashF(Math.round(blk.x0), Math.round(blk.z0), 5));
    ctx.lampTint = LK[1];
    // occupied spots on the pavement so new props don't land on lamps, trees or each other
    const occ = [];
    const take = (x, z, r = 0.6) => occ.push(x, z, r);
    const free = (x, z, r = 0.6) => { if (city.onCarLot && city.onCarLot(x, z, 4)) return false; for (let i = 0; i < occ.length; i += 3) if (Math.hypot(occ[i] - x, occ[i + 1] - z) < r + occ[i + 2]) return false; return ctx.room(x, z, Math.min(r, 0.85)); };
    // footbridge stairs claim their strip of pavement first
    for (const fb of city.footbridges) {
      if (fb.x < blk.x0 - 25 || fb.x > blk.x1 + 25 || fb.z < blk.z0 - 25 || fb.z > blk.z1 + 25) continue;
      for (const o of [fb.oA, fb.oB]) for (let t = -FB.len - FB.half - 0.5; t <= FB.len + FB.half + 0.5; t += 1) {
        const across = -o; // local +x is world -z (axis x) / +x (axis z)
        const x = fb.axis === 'x' ? fb.a + t : fb.c + o, z = fb.axis === 'x' ? fb.c + across : fb.a + t;
        take(x, z, 1.1);
      }
    }
    // and so do the subway stair halls
    for (const se of city.subwayEntrances) {
      if (se.blk !== blk) continue;
      for (let t = -4.2; t <= 4.2; t += 1) take(se.horiz ? se.x + t : se.x, se.horiz ? se.z : se.z + t, 1.6);
    }
    // and the way into the accessible buildings
    for (const lot of blk.lots) {
      for (const v of (lot.b && lot.b.venues) || []) {
      const d = v.doors[0], F = v.F;
      for (let k = 0.5; k <= 3.3; k += 0.7) for (let u = d.x0 + 0.2; u <= d.x1 - 0.2 + 1e-6; u += Math.max(0.3, (d.x1 - d.x0 - 0.4) / 2)) take(F.wx(u, k), F.wz(u, k), 0.6);
      // (and what a shop puts out along its front: fronts.js)
      const out = v.front ? reach(v) : 0;
      if (out) for (let u = v.front.x0 + 0.3; u < v.front.x1; u += 0.6) take(F.wx(u, out / 2), F.wz(u, out / 2), 0.4);
      }
    }
    if (blk.passages) for (const p of blk.passages) this.passageDetail(blk, p, ctx);
    for (const sd of sides) {
      const e = blk.edges[sd.k];
      const sw = blk.sw[sd.k];
      const len = sd.a1 - sd.a0;
      const pos = (a, o) => (sd.ax === 'x' ? [a, sd.edge + sd.inward * o] : [sd.edge + sd.inward * o, a]);
      // yaw facing the road (outward)
      const yawOut = sd.k === 'n' ? Math.PI : sd.k === 's' ? 0 : sd.k === 'w' ? -Math.PI / 2 : Math.PI / 2;
      // the bus stops of the routes along this kerb (before anything else claims the pavement)
      if (blk.busStops) for (const q of blk.busStops) if (q.k === sd.k) routeStop(ctx, q, sd, sw, pos, yawOut, take);
      const thr = () => rng.range(0.02, 0.35);
      if (e.kind === 'arterial' || (e.kind === 'street' && sw > 0)) {
        // lamps + trees along the curb
        const lampEvery = e.kind === 'arterial' ? 26 : 24;
        const off = 0.7;
        for (let a = sd.a0 + 8 + rng.range(0, 6); a < sd.a1 - 6; a += lampEvery) {
          const [x, z] = pos(a, off);
          const style = lampStyle === 'pole' || lampStyle === 'lantern' ? 'modern' : lampStyle;
          if (city.blockedAt(x, z, 2) || !free(x, z, 0.4) || !this.lampFits(x, z, sd.ax === 'x', style)) continue;
          streetLamp(ctx, x, z, yawOut, style, thr());
          take(x, z, 0.5);
        }
        if (P.trees > 0.1 && sw >= 3) {
          const kind = blk.dtype === 'upscale' ? 'zelkova' : rng.chance(0.25) ? 'ginkgo' : rng.chance(0.3) ? 'cherry' : 'zelkova';
          for (let a = sd.a0 + 14; a < sd.a1 - 8; a += rng.range(9, 13)) {
            if (!rng.chance(P.trees)) continue;
            const [x, z] = pos(a, Math.min(1.4, sw * 0.35));
            if (city.blockedAt(x, z, 2) || !free(x, z, 0.8)) continue;
            ctx.mb.reset().mat(L.CONCRETE).hex('#8a8680').box(x - 0.7, 0, z - 0.7, x + 0.7, 0.12, z + 0.7).mat(L.DIRT).hex('#6a543c').flat(x - 0.58, z - 0.58, x + 0.58, z + 0.58, 0.126, 2);
            tree(ctx, x, z, kind, rng.range(0.85, 1.1), 0.08, { slim: true });
            take(x, z, 0.9);
          }
        }
        if (e.kind === 'arterial' && sw >= 4) {
          // guardrail segments between crossings
          for (let a = sd.a0 + 12; a < sd.a1 - 12; a += 40) {
            const b2 = Math.min(a + rng.range(14, 26), sd.a1 - 12);
            if (rng.chance(0.5)) continue;
            const [x0, z0] = pos(a, 0.25), [x1, z1] = pos(b2, 0.25);
            if (city.blockedAt((x0 + x1) / 2, (z0 + z1) / 2, 4)) continue;
            // (every 0.4 m: a doorway's claim is only a metre or so across)
            let clear = true;
            const ns = Math.max(2, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.4));
            // (nor across the way onto a river path)
            for (let i = 0; i <= ns && clear; i++) { const gx = x0 + (x1 - x0) * i / ns, gz = z0 + (z1 - z0) * i / ns; clear = free(gx, gz, 0.15) && !city.blockedAt(gx, gz, 1) && !city.onRiverPath(gx, gz, 1); }
            if (!clear) continue;
            guardrail(ctx.mb, x0, z0, x1, z1);
            // its top beam can be ground on a skateboard (skate.js)
            const gc = ctx.seg(x0, z0, x1, z1, 0, 0.9, 0.08);
            if (gc) { gc.grind = 'rail'; gc.gtop = gc.y1 - 0.11; }
          }
          // occasional phone booth, mailbox (the bus stops are the routes' own, placed first)
          if (rng.chance(0.15)) { const [x, z] = pos(sd.a0 + len * rng.range(0.2, 0.8), sw - 0.8); if (free(x, z, 0.6) && !city.blockedAt(x, z, 1.2) && !city.onRiverPath(x, z, 0.8) && !this.onBridgeXZ(x, z)) { phoneBooth(ctx, x, z, yawOut); take(x, z, 0.6); } }
          if (rng.chance(0.2)) { const [x, z] = pos(sd.a0 + len * rng.range(0.2, 0.8), sw - 0.6); if (free(x, z, 0.4) && !city.blockedAt(x, z, 1) && !city.onRiverPath(x, z, 0.6) && !this.onBridgeXZ(x, z)) { mailbox(ctx.mb, x, z, yawOut); take(x, z, 0.4); } }
        }
        // bollards near corners
        for (const a of [sd.a0 + 3, sd.a1 - 3]) {
          if (rng.chance(0.5)) continue;
          for (let k = 0; k < 3; k++) { const [x, z] = pos(a + (a < sd.a0 + 5 ? k : -k) * 1.2, 0.35); if (!free(x, z, 0.2) || city.waySD(x, z) < 0.3 || city.onRiverPath(x, z, 0.4) || onCrossing(city, x, z, 0.5)) continue; bollard(ctx.mb, x, z); take(x, z, 0.3); }
        }
        // bicycles parked on wide sidewalks in dense areas
        if ((blk.dtype === 'neon' || blk.dtype === 'mixed') && sw >= 3 && rng.chance(0.4)) {
          const a0 = sd.a0 + len * rng.range(0.2, 0.6);
          for (let k = 0; k < rng.int(3, 9); k++) {
            const [x, z] = pos(a0 + k * 0.65, sw - 0.9);
            if (!free(x, z, 0.35) || city.blockedAt(x, z, 1.1) || this.onBridgeXZ(x, z)) continue;
            bicycle(ctx.mb, x, z, yawOut + Math.PI / 2 + rng.range(-0.15, 0.15), rng.pick(['#c0c4c8', '#2a2a2a', '#c83030', '#3050a0', '#cbcbc4', '#e8c020']));
            take(x, z, 0.5);
          }
        }
        // overhead lines also run along ordinary streets outside the tower / upscale districts
        if (e.kind === 'street' && POLE_DT[blk.dtype] && hashF(Math.round(sd.edge), 78) < 0.5 === (sd.k === 'n' || sd.k === 'w')) {
          const crng = new RNG(blk.seed ^ 0x5be1 ^ (sd.k.charCodeAt(0) * 131));
          const poles = [];
          const yawAlong = sd.ax === 'x' ? 0 : Math.PI / 2;
          for (let a = sd.a0 + 5 + crng.range(0, 6); a < sd.a1 - 4; a += crng.range(24, 32)) {
            let o = this.poleOffset(blk, sd, pos, a, 0.3);
            if (o === null) continue;
            let [x, z] = pos(a, o);
            if (!free(x, z, 0.7)) { a += 2.5; o = this.poleOffset(blk, sd, pos, a, 0.3); if (o === null) continue; [x, z] = pos(a, o); if (!free(x, z, 0.7)) continue; }
            if (city.blockedAt(x, z, 2) || this.onBridgeXZ(x, z)) continue;
            const P = pole(ctx, x, z, yawAlong, crng, { transformer: crng.chance(0.25), ...this.poleRoom(blk, sd, x, z) });
            P.a = a;
            poles.push(P);
            take(x, z, 0.5);
            ctx.box(x - 0.2, 0, z - 0.2, x + 0.2, 9, z + 0.2);
          }
          this.poleLine(blk, sd, e, poles, pos, ctx, crng);
        }
      } else if (e.kind === 'lane' || (e.kind === 'street' && sw === 0)) {
        // utility poles and wires along one side; lamps on poles
        const poleSide = hashF(Math.round(sd.edge), 77) < 0.5;
        if ((sd.k === 'n' || sd.k === 'w') === poleSide) {
          const crng = new RNG(blk.seed ^ 0xca81 ^ (sd.k.charCodeAt(0) * 131));
          const poles = [];
          for (let a = sd.a0 + 4 + rng.range(0, 4); a < sd.a1 - 3; a += rng.range(22, 30)) {
            let o = this.poleOffset(blk, sd, pos, a, 0.35);
            if (o === null) continue;
            let [x, z] = pos(a, o);
            // (not in front of a doorway: along a bit, or none)
            if (!free(x, z, 0.5)) { a += 2.5; o = this.poleOffset(blk, sd, pos, a, 0.35); if (o === null) continue; [x, z] = pos(a, o); if (!free(x, z, 0.5)) continue; }
            if (city.blockedAt(x, z, 1.5)) continue;
            const yawAlong = sd.ax === 'x' ? 0 : Math.PI / 2;
            const P = pole(ctx, x, z, yawAlong, crng, { transformer: rng.chance(0.3), ...this.poleRoom(blk, sd, x, z) });
            P.a = a;
            poles.push(P);
            take(x, z, 0.5);
            ctx.box(x - 0.2, 0, z - 0.2, x + 0.2, 9, z + 0.2);
            if (blk.dtype === 'oldtown' && rng.chance(0.5)) {
              const lo = o < 0.35 ? -0.3 : 0.3; // (on the lane side when the pole stands close to a wall)
              const lx = x + (sd.ax === 'z' ? sd.inward * lo : 0), lz = z + (sd.ax === 'x' ? sd.inward * lo : 0);
              if (openAir(ctx, lx - 0.24, 2.6, lz - 0.24, lx + 0.24, 3.3, lz + 0.24)) chochin(ctx, lx, 3.2, lz, thr(), 0.9, 'lantern', 0, [x - lx, z - lz]);
            } else streetLamp(ctx, x, z, yawOut, 'pole', thr());
          }
          this.poleLine(blk, sd, e, poles, pos, ctx, crng);
        }
        if ((sd.k === 'n' || sd.k === 'w') && blk.dtype !== 'towers' && blk.dtype !== 'upscale') this.acrossCables(blk, sd, e, pos, ctx, 1 + Math.floor(len / (DIRTY_DT[blk.dtype] ? 16 : 30)));
        if (blk.dtype === 'oldtown' && lampStyle === 'lantern' && rng.chance(0.6)) {
          for (let a = sd.a0 + 10; a < sd.a1 - 6; a += 18) { const [x, z] = pos(a, 0.4); if (!city.blockedAt(x, z, 1) && free(x, z, 0.3) && !this.onBridgeXZ(x, z) && this.lampFits(x, z, sd.ax === 'x', 'lantern')) streetLamp(ctx, x, z, yawOut, 'lantern', thr()); }
        }
      } else if (e.kind === 'alley') {
        alleyLamps(city, blk, sd, e, pos, ctx, thr);
        // lantern strings across alleys in nightlife districts
        if ((blk.dtype === 'entertainment' || blk.dtype === 'neon' || blk.dtype === 'oldtown') && (sd.k === 'n' || sd.k === 'w')) {
          // (each hangs from the line, which is tied to a cross wire at both ends)
          const w0 = sd.a0 + 2, w1 = sd.a1 - 2, wY = (a) => { const t = Math.floor(((a - w0) / (w1 - w0)) * 6) / 6, y = (q) => 4.1 - 1.2 * q * (1 - q); return y(t) + (y(t + 1 / 6) - y(t)) * (((a - w0) / (w1 - w0) - t) * 6); };
          for (let a = sd.a0 + 3; a < sd.a1 - 2; a += 2.2) {
            const [x, z] = pos(a, -e.w / 2), y = wY(a);
            chochin(ctx, x, y - 0.62 - Math.abs(Math.sin(a * 0.7)) * 0.2, z, thr() * 0.6, 0.75, 'lantern', y);
          }
          const [xa, za] = pos(w0, -e.w / 2), [xb, zb] = pos(w1, -e.w / 2);
          wire(ctx.mb, { x: xa, y: 4.1, z: za }, { x: xb, y: 4.1, z: zb }, 0.3, 0.02);
          for (const a of [w0, w1]) { const p = pos(a, 0.05), q = pos(a, -e.w - 0.05); this.crossWire(ctx, p[0], p[1], q[0], q[1], 4.1); }
        }
        if (sd.k === 'n' || sd.k === 'w') this.acrossCables(blk, sd, e, pos, ctx, blk.dtype === 'towers' || blk.dtype === 'upscale' ? 0 : 2 + Math.floor(len / (DIRTY_DT[blk.dtype] ? 9 : 14)));
        // lit standing signs outside the bars and snacks along nightlife alleys
        // (in a narrow alley along one side only, the side the other clutter keeps to)
        if ((blk.dtype === 'entertainment' || blk.dtype === 'neon' || blk.dtype === 'oldtown') && (e.w > 2.6 || sd.k === 'n' || sd.k === 'w')) {
          const srng = new RNG(blk.seed ^ 0x57a9 ^ sd.k.charCodeAt(0));
          const yawAlong = sd.ax === 'x' ? Math.PI / 2 : 0;
          for (let a = sd.a0 + srng.range(3, 7); a < sd.a1 - 3; a += srng.range(6, 12)) {
            if (!srng.chance(blk.dtype === 'oldtown' ? 0.35 : 0.6)) continue;
            const [x, z] = pos(a, -0.32);
            if (!free(x, z, 0.4) || city.blockedAt(x, z, 2)) continue;
            ctx.withLift(this.city.terrain.liftG, () => standSign(ctx, x, z, yawAlong + (srng.chance(0.5) ? 0 : Math.PI) + srng.range(-0.3, 0.3), srng, srng.range(0.02, 0.3)));
            take(x, z, 0.5);
          }
        }
      }
      // vending machines against lot fronts (everywhere, very Tokyo)
      if (rng.chance(blk.dtype === 'residential' || blk.dtype === 'alt' || blk.dtype === 'shotengai' || blk.dtype === 'oldtown' ? 0.6 : 0.35) && len > 14) {
        const a = sd.a0 + rng.range(5, len - 5);
        const o = sw + 0.85;
        const [x, z] = pos(a, o);
        const nv = rng.int(1, 3);
        // (the row's front is at o, its backs 0.8 further in)
        const [vx0, vz0] = pos(a - nv * 0.525 - 0.05, o - 0.05), [vx1, vz1] = pos(a + nv * 0.525 + 0.05, o + 0.85);
        const at = city.terrain.find(x, z);
        if (at && at.kindT === 2 && !(city.onCarLot && city.onCarLot(x, z, 1.5)) && !city.blockedAt(x, z, 3) && !city.onRiverPath(x, z, nv * 0.55 + 0.3) && !this.blockedByBuilding(x, z, blk) && !this.hitsBuilding(Math.min(vx0, vx1), Math.min(vz0, vz1), Math.max(vx0, vx1), Math.max(vz0, vz1), 0, 2)) {
          vending(ctx, x, z, yawOut, nv);
          take(x, z, 1.6);
          if (rng.chance(0.6)) { const [tx, tz] = pos(a + (rng.chance(0.5) ? 2 : -2), o - 0.3); if (openAir(ctx, tx - 0.45, 0, tz - 0.45, tx + 0.45, 0.9, tz + 0.45)) trashBins(ctx.mb, tx, tz, yawOut); }
        }
      }
      this.streetFurniture(blk, sd, e, sw, len, pos, yawOut, ctx, take, free);
      frontClutter(city, blk, sd, e, sw, pos, yawOut, ctx, take, free);
    }
  }

  // Walk-through passage between two buildings: a lit sign over the mouth, lanterns or
  // bare bulbs on a wire, crates, plants, a bicycle, cables overhead.
  passageDetail(blk, p, ctx) {
    const rng = new RNG(p.seed);
    const F = Frame.forRect(p, p.front);
    const mb = ctx.mb;
    const W = F.W, D = Math.min(F.D, 26);
    const night = blk.dtype === 'entertainment' || blk.dtype === 'neon' || blk.dtype === 'oldtown';
    // gate sign spanning the mouth
    if (night && rng.chance(0.75)) {
      const e = SIGNS.hsign[Math.floor(rng.next() * SIGNS.hsign.length)];
      const sw = Math.min(W + 0.6, 3.2), sh = sw / e.aspect;
      F.use(mb).mat(L.METAL).hex('#2a2a2e').box(-0.3, 3.4, -0.1, W + 0.3, 3.5, 0.05, { bottom: true });
      // (posts at its ends where the houses stand back from the mouth)
      for (const x of [-0.05, W + 0.05]) {
        const px = F.wx(x, -0.02), pz = F.wz(x, -0.02);
        if (this.hitsBuilding(px - 0.2, pz - 0.2, px + 0.2, pz + 0.2, 3.35, 3.5, 0)) continue;
        F.use(mb).mat(L.METAL).hex('#2a2a2e').box(x - 0.045, -0.4, -0.065, x + 0.045, 3.42, 0.025);
        F.box(ctx, x - 0.045, 0, -0.065, x + 0.045, 3.42, 0.025);
      }
      F.use(ctx.sb).mat(0, 2.2, 0, rng.range(0.02, 0.2)).white().sign(W / 2, 3.5, 0.06, sw, Math.min(0.9, sh), 0, e, false);
      ctx.sb.reset();
      F.light(ctx, W / 2, 3.4, 0.8, lin(rng.pick(['#ffb070', '#ff8ab0', '#fff0d0'])), 1.6, 7, 0.1, { pool: 2.6, halo: 0.3, poolI: 0.5 });
    }
    // light string down the passage
    const lanterns = night || rng.chance(0.4);
    const yW = rng.range(3.0, 3.6);
    const xs = rng.range(0.3, 0.7) * W;
    if (lanterns) {
      wire(mb, { x: F.wx(xs, -0.5), y: yW + 0.45, z: F.wz(xs, -0.5) }, { x: F.wx(xs, -D + 1), y: yW + 0.45, z: F.wz(xs, -D + 1) }, 0.2, 0.015);
      for (const z of [-0.5, -D + 1]) this.crossWire(ctx, F.wx(-0.05, z), F.wz(-0.05, z), F.wx(W + 0.05, z), F.wz(W + 0.05, z), yW + 0.45);
      const wY = (z) => { const q = Math.max(0, Math.min(1, (z + 0.5) / (1.5 - D))), t = Math.min(5, Math.floor(q * 6)) / 6, y = (r) => yW + 0.45 - 0.8 * r * (1 - r); return y(t) + (y(t + 1 / 6) - y(t)) * (q - t) * 6; };
      const red = blk.dtype === 'entertainment' || blk.dtype === 'oldtown';
      for (let z = -1.2; z > -D + 1; z -= rng.range(2.2, 3.4)) {
        if (red) chochin(ctx, F.wx(xs, z), wY(z) - 0.52, F.wz(xs, z), rng.range(0, 0.25), 0.7, 'lantern', wY(z));
        else {
          mb.at(F.wx(xs, z), 0, F.wz(xs, z), F.yaw).mat(L.WHITE, 3, 0, rng.range(0, 0.3)).hex('#ffe2b0').box(-0.06, wY(z) - 0.17, -0.06, 0.06, wY(z) - 0.05, 0.06, { bottom: true });
          mb.mat(L.METAL).hex('#1c1c1c').box(-0.02, wY(z) - 0.06, -0.02, 0.02, wY(z) + 0.01, 0.02);
          mb.reset();
        }
        if (Math.abs(z + 1.2) < 0.01 || rng.chance(0.35)) F.light(ctx, xs, yW - 0.3, z, lin(red ? '#ff9a5a' : '#ffd8a0'), 1.1, 5.5, 0.1, { pool: 2.2, halo: red ? 0 : 0.25, poolI: 0.45 });
      }
    }
    // clutter along the walls
    const n = rng.int(2, 6);
    for (let i = 0; i < n; i++) {
      const left = rng.chance(0.5);
      const x = left ? 0.35 : W - 0.35, z = -rng.range(1.5, D - 1);
      const k = rng.next();
      if (k < 0.3) plantPot(mb, F.wx(x, z), F.wz(x, z), rng.range(0.7, 1.1), rng);
      else if (k < 0.55) {
        F.use(mb).mat(L.PAINT).hex(rng.pick(['#d8262e', '#f2c21a', '#1d5fbf', '#2aa060']));
        const st = rng.int(1, 4);
        for (let j = 0; j < st; j++) mb.box(x - 0.22, j * 0.3, z - 0.18, x + 0.22, j * 0.3 + 0.28, z + 0.18);
        mb.reset();
        F.box(ctx, x - 0.22, 0, z - 0.18, x + 0.22, st * 0.3, z + 0.18);
      } else if (k < 0.7 && W > 2.2) bicycle(mb, F.wx(x, z), F.wz(x, z), F.yaw + Math.PI / 2 + rng.range(-0.1, 0.1), rng.pick(['#c0c4c8', '#2a2a2a', '#c83030']));
      else if (k < 0.85) {
        // blue plastic drum / bucket
        F.use(mb).mat(L.PAINT).hex(rng.pick(['#2a5ab8', '#3a7a3a', '#c8c8c0'])).cyl(x, 0, z, 0.25, 0.22, 0.7, 8, 1);
        mb.reset();
        F.box(ctx, x - 0.25, 0, z - 0.25, x + 0.25, 0.7, z + 0.25);
      } else {
        const h = rng.range(0.3, 0.6);
        F.use(mb).mat(L.PAINT).hex('#b08a5a').box(x - 0.3, 0, z - 0.25, x + 0.3, h, z + 0.25);
        mb.reset();
        F.box(ctx, x - 0.3, 0, z - 0.25, x + 0.3, h, z + 0.25);
      }
    }
    // a standing sign at the mouth
    if (night && rng.chance(0.6)) {
      const e = SIGNS.vsign[Math.floor(rng.next() * SIGNS.vsign.length)];
      footSign(ctx, F, W - 0.35, -0.4, 0.32, 1.2, e, 2.2, 0.1);
    }
  }

  // Wires between the poles of one side, plus service drops to the facades on both
  // sides of the street.
  poleLine(blk, sd, e, poles, pos, ctx, crng) {
    // (no wires where a house stands out between two poles, or a pole is missing and they are too far apart)
    const cut = (a, b, sag) => wireHits(ctx, a, b, sag);
    for (let i = 0; i < poles.length - 1; i++) {
      const A = poles[i], B = poles[i + 1], len = Math.hypot(B.x - A.x, B.z - A.z), k = Math.min(1.5, len / 26);
      if (len > 62) continue;
      if (![0, 1, 2].some((j) => cut(A.tel[j], B.tel[j], 1.05 * k) || cut(A.lv[j], B.lv[j], 0.5 * k)) && ![0, 1, 2, 3].some((j) => cut(A.hv[j], B.hv[j], 0.4 * k))) span(ctx, A, B, crng);
    }
    const opp = { n: 's', s: 'n', w: 'e', e: 'w' }[sd.k];
    const [ox, oz] = pos((sd.a0 + sd.a1) / 2, -e.w - 2);
    const oblk = blockAt(this.city, ox, oz);
    for (const P of poles) {
      const nd = crng.int(0, 3);
      for (let k = 0; k < nd; k++) {
        const across = oblk && oblk.type === 'urban' && crng.chance(0.45);
        const w = across ? facadePoint(oblk, opp, P.a, crng, 7) : facadePoint(blk, sd.k, P.a, crng, 7);
        if (!w) continue;
        const a = crng.chance(0.5) ? P.lv[crng.int(0, 2)] : P.tel[crng.int(0, 2)];
        const d = Math.hypot(w.x - a.x, w.z - a.z);
        if (d < 1.5 || d > 18 || w.y > a.y + 0.5 || cut(a, w, 0.5)) continue;
        drop(ctx, a, w, crng, crng.chance(0.6));
      }
    }
  }

  // Loose cables strung across a lane or alley from facade to facade.
  acrossCables(blk, sd, e, pos, ctx, n) {
    if (n <= 0) return;
    const crng = new RNG(blk.seed ^ 0xac05 ^ (sd.k.charCodeAt(0) * 7));
    const opp = { n: 's', s: 'n', w: 'e', e: 'w' }[sd.k];
    const [ox, oz] = pos((sd.a0 + sd.a1) / 2, -e.w - 2);
    const oblk = blockAt(this.city, ox, oz);
    if (!oblk || oblk.type !== 'urban') return;
    const mb = ctx.mb;
    for (let i = 0; i < n; i++) {
      if (!crng.chance(0.7)) continue;
      const a = sd.a0 + crng.range(3, sd.a1 - sd.a0 - 3);
      const p = facadePoint(blk, sd.k, a, crng, 2), q = facadePoint(oblk, opp, a + crng.range(-4, 4), crng, 2);
      if (!p || !q) continue;
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      if (d < 2 || d > 22) continue;
      if (wireHits(ctx, p, q, 0.4 + d * 0.02)) continue;
      const m = crng.int(1, 3);
      for (let j = 0; j < m; j++) {
        mb.reset().mat(L.WHITE).hex('#141517');
        const sag = crng.range(0.2, 0.55) + d * 0.02;
        hung(mb, p, q, () => { const pts = catenary(mb, { x: p.x + p.tx * j * 0.15, y: p.y - j * 0.12, z: p.z + p.tz * j * 0.15 }, { x: q.x + q.tx * j * 0.15, y: q.y - j * 0.1, z: q.z + q.tz * j * 0.15 }, sag, crng.range(0.01, 0.018));
        if (j === 0) perchWire(mb, pts, sag); });
      }
      mb.mat(L.METAL).hex('#4a4c4e').pipe(p.x - p.nx * 0.045, p.y, p.z - p.nz * 0.045, p.x + p.nx * 0.05, p.y, p.z + p.nz * 0.05, 0.02, 4).pipe(q.x - q.nx * 0.045, q.y, q.z - q.nz * 0.045, q.x + q.nx * 0.05, q.y, q.z + q.nz * 0.05, 0.02, 4);
    }
    mb.reset();
  }

  // Hydrants, cabinets, planters, bike racks, garbage points, notice boards, jizo,
  // parked vans and kei trucks, taxi ranks and the odd roadworks (own random stream).
  streetFurniture(blk, sd, e, sw, len, pos, yawOut, ctx, take, free) {
    const city = this.city;
    const prng = new RNG(blk.seed ^ (sd.k.charCodeAt(0) * 977 + 31));
    const okAt = (x, z, r) => free(x, z, r) && !city.blockedAt(x, z, 2.5) && !city.onRiverPath(x, z, Math.max(0.3, r)) && !this.onBridgeXZ(x, z);
    const yawAlong = sd.ax === 'x' ? 0 : Math.PI / 2;
    const drive = sd.ax === 'x' ? (sd.k === 'n' ? -Math.PI / 2 : Math.PI / 2) : (sd.k === 'w' ? 0 : Math.PI);
    const cx = (blk.x0 + blk.x1) / 2, cz = (blk.z0 + blk.z1) / 2;
    const nearSt = (city.allStations || city.stations).some((s) => Math.hypot(s.x - cx, s.z - cz) < (s.lineRef ? 150 : 220));
    const dt = blk.dtype;
    const quiet = dt === 'residential' || dt === 'oldtown' || dt === 'mixed' || dt === 'suburb' || dt === 'seaside' || dt === 'shotengai';
    const lane = e.kind === 'lane' || e.kind === 'alley';
    if (sw >= 2) {
      if (prng.chance(0.4)) {
        const a = prng.chance(0.5) ? sd.a0 + prng.range(6, 10) : sd.a1 - prng.range(6, 10);
        const [x, z] = pos(a, 0.55);
        if (okAt(x, z, 0.8)) { hydrant(ctx, x, z, yawOut); take(x, z, 0.8); }
      }
      if (sw >= 3 && len > 20 && prng.chance(0.3)) {
        const [x, z] = pos(sd.a0 + prng.range(8, len - 8), sw - 0.45);
        if (okAt(x, z, 1.0)) { utilityCabinet(ctx, x, z, yawOut, prng); take(x, z, 1.0); }
      }
      if ((dt === 'upscale' || dt === 'office' || dt === 'towers') && sw >= 4) {
        for (let a = sd.a0 + 10; a < sd.a1 - 10; a += prng.range(12, 20)) {
          const [x, z] = pos(a, sw - 0.9);
          if (okAt(x, z, 1.7)) { planter(ctx, x, z, yawAlong, prng.range(2, 3.2), prng); take(x, z, 1.7); }
        }
      }
      if (nearSt && sw >= 3 && prng.chance(0.5)) {
        const n = prng.int(5, 12);
        const a = sd.a0 + prng.range(6, Math.max(6.1, len - 6 - n * 0.6));
        const [x, z] = pos(a + n * 0.3, sw - 1.0);
        const [bx0, bz0] = pos(a, sw - 1.95), [bx1, bz1] = pos(a + n * 0.6, sw - 0.05);
        if (okAt(x, z, n * 0.32) && !this.hitsBuilding(Math.min(bx0, bx1), Math.min(bz0, bz1), Math.max(bx0, bx1), Math.max(bz0, bz1), 0, 1.2)) { bikeRack(ctx, x, z, yawAlong, n, prng); take(x, z, n * 0.32); }
      }
      // subway entrances on wide pavements of the busy districts
      if (e.kind === 'arterial' && sw >= 4.6 && len > 30 && SUBWAY_DT[dt] && prng.chance(nearSt ? 0.4 : SUBWAY_DT[dt])) {
        const a = prng.chance(0.5) ? sd.a0 + prng.range(6, 10) : sd.a1 - prng.range(6, 10);
        const o = sw - 1.6;
        const pts = [-2.6, 0, 2.6].map((t) => pos(a + t, o));
        if (pts.every(([x, z]) => okAt(x, z, 1.3))) {
          const [x, z] = pts[1];
          const flip = prng.chance(0.5) ? 0 : Math.PI;
          // local +x along the pavement; open end towards the nearer corner
          ctx.withLift(this.city.terrain.liftG, () => subwayEntrance(ctx, x, z, yawOut + flip, prng));
          for (const [px, pz] of pts) take(px, pz, 1.4);
        }
      }
      // lightbox signs at shop fronts in the nightlife districts
      if ((dt === 'entertainment' || dt === 'neon') && sw >= 2.4) {
        for (let a = sd.a0 + prng.range(4, 8); a < sd.a1 - 4; a += prng.range(8, 16)) {
          if (!prng.chance(0.45)) continue;
          const [x, z] = pos(a, sw - 0.35);
          if (!okAt(x, z, 0.4)) continue;
          ctx.withLift(this.city.terrain.liftG, () => standSign(ctx, x, z, yawOut + prng.range(-0.4, 0.4), prng, prng.range(0.02, 0.3)));
          take(x, z, 0.5);
        }
      }
      // coin parking meters with painted bays on quieter streets of busy districts
      if (e.kind === 'street' && e.w >= 7 && (dt === 'mixed' || dt === 'office' || dt === 'neon' || dt === 'upscale') && len > 40 && prng.chance(0.3)) {
        const n = prng.int(2, 5);
        const a0 = sd.a0 + prng.range(10, Math.max(10.1, len - 10 - n * 6));
        const mrng = new RNG(blk.seed ^ 0x9a4c ^ sd.k.charCodeAt(0));
        const bay = 6;
        let ok = true;
        for (let k = 0; k <= n && ok; k++) { const [x, z] = pos(a0 + k * bay, 0.35); ok = okAt(x, z, 0.4); }
        if (ok) {
          ctx.mb.reset().mat(L.PAINT, 0, F_GROUND).hex('#f0f0ea');
          for (let k = 0; k <= n; k++) {
            const [x, z] = pos(a0 + k * bay, 0.35);
            parkingMeter(ctx, x, z, yawOut, mrng);
            take(x, z, 0.4);
            // bay end lines and the outer line on the carriageway
            const [ax, az] = pos(a0 + k * bay - 0.06, -0.05), [bx, bz] = pos(a0 + k * bay + 0.06, -2.0);
            ctx.mb.reset().mat(L.PAINT, 0, F_GROUND).hex('#f0f0ea').flat(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), 0.018, 1);
          }
          const [ax, az] = pos(a0, -1.95), [bx, bz] = pos(a0 + n * bay, -2.07);
          ctx.mb.flat(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), 0.018, 1);
          ctx.mb.reset();
        }
      }
      if ((dt === 'neon' || dt === 'entertainment' || dt === 'mixed') && prng.chance(0.35)) {
        const a = sd.a0 + prng.range(4, len - 4);
        for (let k = 0; k < prng.int(1, 4); k++) {
          const [x, z] = pos(a + k * 0.9, sw - 0.88);
          if (okAt(x, z, 0.5)) { scooter(ctx, x, z, yawOut + Math.PI + prng.range(-0.2, 0.2), prng); take(x, z, 0.5); }
        }
      }
    }
    if (quiet && len > 12) {
      // garbage collection point at the lane edge
      if (prng.chance(lane ? 0.35 : 0.15)) {
        const a = sd.a0 + prng.range(5, len - 5);
        const [x, z] = sw > 1.8 ? pos(a, sw - 0.6) : pos(a, -0.75);
        if (okAt(x, z, 1.0)) { garbagePoint(ctx, x, z, yawOut + Math.PI, prng); perch(ctx.mb, 'bins', x, 0, z, yawOut + Math.PI, 0.85, 0.85); take(x, z, 1.0); }
      }
      if (prng.chance(dt === 'oldtown' ? 0.3 : 0.15)) {
        const a = sd.a0 + prng.range(5, len - 5);
        const [x, z] = sw > 1.5 ? pos(a, sw - 0.3) : pos(a, -0.35);
        if (okAt(x, z, 0.8)) { noticeBoard(ctx, x, z, yawOut, prng); take(x, z, 0.8); }
      }
      if (prng.chance(dt === 'oldtown' ? 0.14 : 0.05)) {
        const a = sd.a0 + prng.range(3, 6);
        const [x, z] = pos(a, sw + 0.7);
        if (okAt(x, z, 0.9) && !this.blockedByBuilding(x, z, blk)) { jizo(ctx, x, z, yawOut, prng); take(x, z, 0.9); }
      }
    }
    // vehicles parked against the kerb: delivery vans, kei trucks, a taxi rank by stations
    // (never where the buses run)
    const busKerb = e.busKerb && e.busKerb[sd.k === 'n' || sd.k === 'w' ? 1 : -1];
    if (e.kind !== 'alley' && e.w >= 6 && !busKerb) {
      if (nearSt && (e.kind === 'arterial' || e.kind === 'street') && prng.chance(0.45)) {
        const n = prng.int(2, 5);
        const a0 = sd.a0 + prng.range(10, Math.max(10.1, len - 10 - n * 5.4));
        for (let k = 0; k < n; k++) {
          const [x, z] = pos(a0 + k * 5.4, -1.15);
          if (!city.blockedAt(x, z, 3) && !this.onBridgeXZ(x, z)) this.parkCar(x, z, drive, 'taxi', prng);
        }
      } else if (prng.chance(e.kind === 'arterial' ? 0.06 : quiet ? 0.18 : 0.1)) {
        const [x, z] = pos(sd.a0 + prng.range(10, Math.max(10.1, len - 10)), lane ? -1.0 : -1.15);
        const kind = dt === 'oldtown' || dt === 'residential' ? prng.pick(['truck', 'truck', 'kei', 'van']) : prng.pick(['van', 'van', 'truck', 'sedan']);
        if (!city.blockedAt(x, z, 3) && !this.onBridgeXZ(x, z)) this.parkCar(x, z, drive, kind, prng);
      }
      if (e.kind === 'street' && e.w >= 7 && prng.chance(0.05)) {
        const [x, z] = pos(sd.a0 + len * prng.range(0.3, 0.7), -0.45);
        if (!city.blockedAt(x, z, 6) && !this.onBridgeXZ(x, z)) roadworks(ctx, x, z, yawOut, prng);
      }
    }
  }

  // a car parked at (x, z) facing yaw: which one, by the kind of space and the district
  // (traffic/mix.js; the random stream is used as the old static cars used it)
  parkCar(x, z, yaw, kind, prng) {
    const a = prng.int(0, 1000), b = prng.int(0, 1000);
    if (this.city.onCarLot && this.city.onCarLot(x, z, 7)) return;   // (the way in and out of a car park or a dealer's yard)
    if (this.city.tramAt(x, z)) return;                              // (nobody parks on the avenues with a tram: their kerb lane is driven)
    const key = Math.round(x * 2) + ',' + Math.round(z * 2);
    if (this.parked.has(key)) return;
    const d = this.city.districtAt(x, z);
    // here and there by the water and among the works the tuned cars gather
    const h = Math.sin(Math.floor(x / 130) * 12.9898 + Math.floor(z / 130) * 78.233) * 43758.5453, meet = d && MEET.has(d.type) && kind !== 'taxi' && h - Math.floor(h) < 0.32 && a % 10 < 8;
    const P = meet ? meetCar(a / 1001, b / 1001) : parkedCar(kind, d && d.type, a / 1001, b / 1001);
    const sp = { key, x, z, yaw, kind: P.kind, seed: P.seed, gone: false };
    this.parked.set(key, sp);
    this.parkedNew.push(sp);
  }

  onBridgeXZ(x, z) {
    for (const b of this.city.bridges) if (x > b.x0 - 2 && x < b.x1 + 2 && z > b.z0 - 2 && z < b.z1 + 2) return true;
    return false;
  }

  // Crossarms and the transformer of a utility pole at (x, z) on side sd of a block lean out
  // over the road where a building stands closer than they reach.
  // How far in from the street edge a pole stands: where a wall is built close to the
  // edge, the pole steps out into the lane in front of it (null: no room for a pole here).
  poleOffset(blk, sd, pos, a, o) {
    const [ex, ez] = pos(a, 0);
    const dx = sd.ax === 'z' ? sd.inward : 0, dz = sd.ax === 'x' ? sd.inward : 0;
    const wall = this.roomToward(blk, ex, ez, dx, dz, 0.45, 0, 10.4);
    const off = Math.min(o, wall - 0.32);
    return off < -0.8 ? null : off;
  }

  poleRoom(blk, sd, x, z) {
    const dx = sd.ax === 'z' ? sd.inward : 0, dz = sd.ax === 'x' ? sd.inward : 0;
    // local +x of the pole points to the road on the n and w sides
    const road = sd.k === 'n' || sd.k === 'w' ? 1 : -1;
    const arms = this.roomToward(blk, x, z, dx, dz, 0.15, 7.2, 10.4);
    const tf = this.roomToward(blk, x, z, dx, dz, 0.45, 5.5, 7.8);
    return { road, armShift: arms < 1.02 ? road * Math.min(1.0, 1.02 - arms) : 0, tSide: tf < 1.08 ? road : 0 };
  }

  // Does a box (world x/z, heights over the ground at its centre) run into a building?
  // a thin wire from wall to wall over an alley, with a post where there is no wall to tie it to
  crossWire(ctx, ax, az, bx, bz, y) {
    const l = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / l, uz = (bz - az) / l, e = [];
    for (const [x, z, s] of [[ax, az, -1], [bx, bz, 1]]) {
      let q = null;
      for (let d = 0; d < 1.3 && q === null; d += 0.1) if (this.hitsBuilding(x + ux * s * d - 0.02, z + uz * s * d - 0.02, x + ux * s * d + 0.02, z + uz * s * d + 0.02, y - 0.1, y + 0.1, 0)) q = d;
      const X = x + ux * s * (q === null ? 0 : q + 0.05), Z = z + uz * s * (q === null ? 0 : q + 0.05);
      if (q === null) {
        ctx.mb.reset().mat(L.METAL).hex('#4a4e52').cyl(X, 0, Z, 0.04, 0.035, y + 0.06, 6, 1).reset();
        ctx.seg(X, Z, X, Z, 0, y, 0.05);
      }
      e.push({ x: X, y, z: Z });
    }
    wire(ctx.mb, e[0], e[1], 0.04, 0.015);
  }

  hitsBuilding(x0, z0, x1, z1, y0 = 0, y1 = 1e4, tol = 0.03) {
    const city = this.city, g = city.chunkGrid;
    const gy = city.terrain.groundY((x0 + x1) / 2, (z0 + z1) / 2);
    const i0 = clamp(Math.floor((x0 - 60 - g.x0) / g.C), 0, g.nx - 1), i1 = clamp(Math.floor((x1 + 60 - g.x0) / g.C), 0, g.nx - 1);
    const j0 = clamp(Math.floor((z0 - 60 - g.z0) / g.C), 0, g.nz - 1), j1 = clamp(Math.floor((z1 + 60 - g.z0) / g.C), 0, g.nz - 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      for (const lot of city.chunks[j * g.nx + i].lots) {
        const b = lot.b;
        if (!b) continue;
        const P = b.pad ?? gy;
        for (const s of b.shells) {
          if (x1 > s.x0 + tol && x0 < s.x1 - tol && z1 > s.z0 + tol && z0 < s.z1 - tol && gy + y1 > P + s.y0 + tol && gy + y0 < P + s.y1 - tol) return true;
        }
      }
    }
    return false;
  }
  // a street lamp's reach (arms along the street, a head over the road) clear of the buildings
  lampFits(x, z, alongX, style) {
    const [ha, hc, top] = style === 'classic' ? [1.0, 0.3, 4.8] : style === 'shop' ? [1.1, 0.4, 6] : style === 'lantern' ? [0.32, 0.32, 3.3] : [0.45, 0.45, 7.9];
    return !this.hitsBuilding(x - (alongX ? ha : hc), z - (alongX ? hc : ha), x + (alongX ? ha : hc), z + (alongX ? hc : ha), 0, top);
  }
  // how far the nearest building wall stands from (x, z) in direction (dx, dz) (one of them 0),
  // between heights y0..y1 over the ground, within w either side of the line
  roomToward(blk, x, z, dx, dz, w, y0, y1) {
    const gy = this.city.terrain.groundY(x, z);
    let d = Infinity;
    for (const lot of blk.lots) {
      const b = lot.b;
      if (!b) continue;
      const P = b.pad ?? gy;
      for (const s of b.shells) {
        if (P + s.y1 < gy + y0 || P + s.y0 > gy + y1) continue;
        if (dx) { if (s.z1 < z - w || s.z0 > z + w) continue; const k = dx > 0 ? s.x0 - x : x - s.x1; if (k > -1) d = Math.min(d, k); }
        else { if (s.x1 < x - w || s.x0 > x + w) continue; const k = dz > 0 ? s.z0 - z : z - s.z1; if (k > -1) d = Math.min(d, k); }
      }
    }
    return d;
  }

  blockedByBuilding(x, z, blk) {
    for (const lot of blk.lots) {
      const b = lot.b;
      if (!b || !b.shells.length) continue;
      for (const s of b.shells) if (x > s.x0 - 0.9 && x < s.x1 + 0.9 && z > s.z0 - 0.9 && z < s.z1 + 0.9) return true;
    }
    return false;
  }

  skatePocket(blk, ctx, rng, r, sk) {
    const mb = ctx.mb;
    // grass round the run
    // (ground layers subdivided where the ground bends, or the open ground pokes through them)
    const tess = mb.liftTess;
    mb.liftTess = true;
    mb.reset().white().mat(L.GRASS, 0, F_GROUND);
    for (const q of [[r.x0 + 1, r.z0 + 1, r.x1 - 1, sk.z0 - 0.3], [r.x0 + 1, sk.z1 + 0.3, r.x1 - 1, r.z1 - 1], [r.x0 + 1, sk.z0 - 0.3, sk.x0 - 0.3, sk.z1 + 0.3], [sk.x1 + 0.3, sk.z0 - 0.3, r.x1 - 1, sk.z1 + 0.3]]) if (q[2] - q[0] > 0.5 && q[3] - q[1] > 0.5) mb.flat(q[0], q[1], q[2], q[3], 0.02, 4);
    mb.liftTess = tess;
    mb.reset();
    // the gate faces the widest street
    const rank = { arterial: 4, street: 3, lane: 2, alley: 1 };
    let gate = 'n', best = -1;
    for (const k of ['n', 's', 'e', 'w']) { const e = blk.edges[k]; const v = e ? rank[e.kind] || 0 : 0; if (v > best) { best = v; gate = k; } }
    skatepark(ctx, sk, rng, { gate });
    // trees in the ring, benches and a vending machine by the gate side
    const grng = new RNG(blk.seed ^ 0x5ca7);
    for (const [ax, az, bx, bz] of [[r.x0 + 1.6, r.z0 + 1.6, r.x1 - 1.6, r.z0 + 1.6], [r.x1 - 1.6, r.z0 + 1.6, r.x1 - 1.6, r.z1 - 1.6], [r.x1 - 1.6, r.z1 - 1.6, r.x0 + 1.6, r.z1 - 1.6], [r.x0 + 1.6, r.z1 - 1.6, r.x0 + 1.6, r.z0 + 1.6]]) {
      const l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.floor(l / 6));
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
        if (grng.chance(0.25)) continue;
        if (grng.chance(0.75)) tree(ctx, x, z, grng.pick(['zelkova', 'ginkgo', 'cherry']), grng.range(0.85, 1.15), 0);
        else shrub(ctx, x, z, grng, grng.range(0.9, 1.3), 0.02, 0.4);
      }
    }
    const cx = (sk.x0 + sk.x1) / 2, cz = (sk.z0 + sk.z1) / 2;
    const gz = gate === 'n' ? sk.z0 - 1.8 : gate === 's' ? sk.z1 + 1.8 : cz, gx = gate === 'w' ? sk.x0 - 1.8 : gate === 'e' ? sk.x1 + 1.8 : cx;
    const along = gate === 'n' || gate === 's';
    bench(mb, along ? gx - 4 : gx, along ? gz : gz - 4, along ? (gate === 'n' ? Math.PI : 0) : (gate === 'w' ? -Math.PI / 2 : Math.PI / 2));
    bench(mb, along ? gx + 4 : gx, along ? gz : gz + 4, along ? (gate === 'n' ? Math.PI : 0) : (gate === 'w' ? -Math.PI / 2 : Math.PI / 2));
    vending(ctx, along ? gx + 7 : gx, along ? gz : gz + 7, along ? (gate === 'n' ? Math.PI : 0) : (gate === 'w' ? -Math.PI / 2 : Math.PI / 2), 1);
  }

  pocketGreen(r, ctx, blk) {
    if (r.x1 - r.x0 < 4 || r.z1 - r.z0 < 4) return;
    const mb = ctx.mb, grng = new RNG(blk.seed ^ 0x9a7c), tess = mb.liftTess;
    mb.liftTess = true;
    mb.reset().white().mat(L.GRASS, 0, F_GROUND).flat(r.x0 + 0.8, r.z0 + 0.8, r.x1 - 0.8, r.z1 - 0.8, 0.02, 4);
    mb.liftTess = tess;
    for (let x = r.x0 + 2.4; x < r.x1 - 1.8; x += 4.8) for (let z = r.z0 + 2.4; z < r.z1 - 1.8; z += 4.8) {
      const px = x + grng.range(-0.5, 0.5), pz = z + grng.range(-0.5, 0.5);
      if (grng.chance(0.55)) tree(ctx, px, pz, grng.pick(['cherry', 'zelkova', 'ginkgo']), grng.range(0.8, 1.1), 0);
      else if (grng.chance(0.6)) shrub(ctx, px, pz, grng, grng.range(0.7, 1.2), 0.02, 0.35);
    }
  }

  *pocketPark(blk, ctx, rng) {
    const r = dryRect(this.city, { x0: blk.x0 + blk.sw.w + 0.3, z0: blk.z0 + blk.sw.n + 0.3, x1: blk.x1 - blk.sw.e - 0.3, z1: blk.z1 - blk.sw.s - 0.3 });
    // a corner left over beside a river or a curved road: grass and trees, no playground
    if (r.x1 - r.x0 < 17 || r.z1 - r.z0 < 15) return this.pocketGreen(r, ctx, blk);
    // some are skateparks: the run in the middle, the ring of trees round it
    const sk = { x0: r.x0 + 3.6, z0: r.z0 + 3.6, x1: r.x1 - 3.6, z1: r.z1 - 3.6 };
    if (hashF(blk.id, 0x5ca7) < 0.4 && sk.x1 - sk.x0 > 14 && sk.z1 - sk.z0 > 10) {
      const T = this.city.terrain, ys = [[sk.x0, sk.z0], [sk.x1, sk.z0], [sk.x0, sk.z1], [sk.x1, sk.z1]].map(([x, z]) => T.groundY(x, z));
      if (Math.max(...ys) - Math.min(...ys) < 0.6) return this.skatePocket(blk, ctx, rng, r, sk);
    }
    yield* pocketPark(ctx, r, blk, this.city, (at, out, W, D, take, free) => {
      // a drinks machine by the way in, where there is room for one
      const u = Math.min(W / 2 - 2.2, 8.4); if (hashF(blk.id, 0x7e4d) < 0.6 && free(u, 2.2, 1)) { const [x, z] = at(u, 2.2); vending(ctx, x, z, out, 1); take(u - 1.1, 1.2, u + 1.1, 3.2); }
    });
  }

  // ------------------------------------------------------------ intersections
  nodeDetail(n, ctx) {
    const rng = ctx.rng;
    if (n.signal) {
      // four corner poles; heads face the approaching traffic
      const hx = n.wx / 2 + 1.2, hz = n.wz / 2 + 1.2;
      const corners = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]];
      // (two junctions run into each other where the side streets do not quite line up: no pole
      // stands on the other one's roadway, and a corner the two share gets one pole)
      const twins = this.signalTwins(n);
      corners.forEach(([ox, oz], i) => {
        const x = n.x + ox, z = n.z + oz;
        if (twins.some((m) => { const ax = Math.abs(x - m.x), az = Math.abs(z - m.z); return (ax < m.wx / 2 + 0.3 && az < m.wz / 2 + 0.3) || (m.id < n.id && Math.abs(ax - m.wx / 2 - 1.2) < 2.6 && Math.abs(az - m.wz / 2 - 1.2) < 2.6); })) return;
        if (this.city.blockedAt(x, z, 1) || this.hitsBuilding(x - 0.4, z - 0.4, x + 0.4, z + 0.4, 0, 6)) return;
        const mb = ctx.mb;
        mb.reset().mat(L.METAL).hex('#b4b8b6').cyl(x, 0, z, 0.085, 0.07, 5.8, 8, 1).cyl(x, 0, z, 0.13, 0.13, 0.05, 8, 1);
        ctx.box(x - 0.12, 0, z - 0.12, x + 0.12, 5.8, z + 0.12);
        // vehicle head on a horizontal arm over the road (left-hand traffic: head over the approaching lanes)
        // corner i serves traffic approaching along one axis
        const alongX = i % 2 === 0;
        const dirSign = i === 0 || i === 3 ? 1 : -1;
        let armDx, armDz, yaw;
        const armL = Math.min(4.5, (alongX ? n.wz : n.wx) * 0.5 + 0.6);
        if (alongX) { armDx = 0; armDz = -Math.sign(oz) * armL; yaw = ox < 0 ? -Math.PI / 2 : Math.PI / 2; }
        else { armDx = -Math.sign(ox) * armL; armDz = 0; yaw = oz < 0 ? Math.PI : 0; }
        void dirSign;
        const hxw = x + armDx, hzw = z + armDz;
        // (the head is 2.4 m wide along the arm: no arm where it would reach into a building)
        const hw = alongX ? [0.3, 1.25] : [1.25, 0.3];
        if (!this.hitsBuilding(Math.min(x, hxw) - hw[0], Math.min(z, hzw) - hw[1], Math.max(x, hxw) + hw[0], Math.max(z, hzw) + hw[1], 5.0, 6.0)) {
          mb.beam(x, 5.6, z, hxw, 5.6, hzw, 0.075, 0.075);
          mb.at(hxw, 5.25, hzw, yaw).mat(L.METAL).hex('#3a3e44').box(-1.0, 0, -0.18, 1.0, 0.5, 0.0);
          mb.hex('#111').box(-1.2, 0.48, -0.25, 1.2, 0.52, 0.05);
          for (const lx of [-0.65, 0, 0.65]) mb.hex('#1a1a1a').zcyl(lx, 0.25, 0.0, 0.012, 0.17, 12, false);
          if (n.sg && n.sg['a' + (alongX ? 'x' : 'z')]) mb.hex('#3a3e44').box(0.42, -0.46, -0.16, 0.88, 0, 0.0).hex('#111').box(0.4, -0.02, -0.22, 0.9, 0.02, 0.06);
          mb.reset();
          ctx.signals.push({ kind: 'car', x: hxw, y: 5.5 + (ctx.liftFn ? ctx.liftFn(hxw, 5.5, hzw) : 0), z: hzw, yaw, node: n, axis: alongX ? 'x' : 'z' });
        }
        // pedestrian head on the pole facing across the crosswalk
        const pyaw = alongX ? (oz < 0 ? 0 : Math.PI) : (ox < 0 ? Math.PI / 2 : -Math.PI / 2);
        mb.at(x, 2.6, z, pyaw).mat(L.METAL).hex('#3a3e44').box(-0.2, 0, 0.1, 0.2, 0.8, 0.35);
        mb.reset();
        ctx.signals.push({ kind: 'ped', x, y: 2.6 + (ctx.liftFn ? ctx.liftFn(x, 2.6, z) : 0), z, yaw: pyaw, node: n, axis: alongX ? 'z' : 'x' });
        // one controller cabinet per junction, strapped to the pole on the pavement side
        if (i === (n.id % 4)) signalController(ctx, x, z, Math.atan2(Math.sign(ox), Math.sign(oz)));
        // street name plate
        if (rng.chance(0.5)) {
          const pl = SIGN_BY_KEY['plaque_' + (this.city.districtAt(n.x, n.z).id)];
          if (pl) { ctx.sb.at(x, 0, z, yaw + Math.PI).mat(0, 0.3, 0, 1).white().sign(0, 4.2, 0.105, 1.1, 0.42, 0, pl, true); ctx.sb.reset(); mb.at(x, 0, z, yaw + Math.PI).mat(L.METAL).hex('#6a6e72').box(-0.12, 4.38, -0.11, 0.12, 4.44, 0.1, { bottom: true }).reset(); }
        }
      });
      // tactile paving + extra lamps at big crossings
      if (n.major) {
        for (const [ox, oz] of corners) {
          const x = n.x + ox * 1.05, z = n.z + oz * 1.05, sx = Math.sign(ox), sz = Math.sign(oz);
          if (this.city.waySD(x, z) < 1.3) continue;
          // two rows of studded slabs, one before each crossing
          const X0 = n.x + sx * (n.wx / 2 + 0.45), Z0 = n.z + sz * (n.wz / 2 + 0.45), strip = (a, b, c, d) => ctx.mb.flat(Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d), 0.012, 0.6);
          ctx.mb.reset().mat(L.TACTILE).hex('#ffffff'); strip(X0, Z0, X0 + sx * 0.6, Z0 + sz * 2.4); strip(X0 + sx * 0.6, Z0, X0 + sx * 2.4, Z0 + sz * 0.6);
        }
      }
    } else if (n.roads.length >= 2 && n.roads.every((r) => r.kind === 'lane' || r.kind === 'alley' || r.kind === 'street')) {
      // convex traffic mirror on a corner of residential junctions
      if (rng.chance(0.55) && n.wx > 0 && n.wz > 0) {
        const sx = rng.sign(), sz = rng.sign();
        const x = n.x + sx * (n.wx / 2 + 0.4), z = n.z + sz * (n.wz / 2 + 0.4);
        if (!this.city.blockedAt(x, z, 1) && ctx.room(x, z, 0.3) && !this.hitsBuilding(x - 0.5, z - 0.5, x + 0.5, z + 0.5, 0, 3)) {
          trafficMirror(ctx, x, z, Math.atan2(-sx, -sz));
        }
      }
      // delineator posts guarding a corner of narrow junctions
      if (rng.chance(0.25) && n.wx > 0 && n.wz > 0) {
        const sx = rng.sign(), sz = rng.sign();
        const col = rng.chance(0.7) ? '#f06a1a' : '#f0f0ec';
        // only along a north-south arm that really continues on that side
        const zArm = n.roads.some((r) => r.axis === 'z' && Math.abs(r.c - n.x) < 0.6 && n.z + sz * 6 > r.a0 && n.z + sz * 6 < r.a1);
        for (let k = 0; zArm && k < 3; k++) {
          const x = n.x + sx * (n.wx / 2 - 0.2), z = n.z + sz * (n.wz / 2 + 0.6 + k * 0.8);
          if (!this.city.blockedAt(x, z, 1) && ctx.room(x, z, 0.3)) delineator(ctx.mb, x, z, col);
        }
      }
      if (rng.chance(0.3) && n.wx > 0) {
        // (on the first corner that no house stands on)
        const yaw = rng.pick([0, Math.PI / 2]), idx = rng.int(0, 5), a = yaw ? 0.08 : 0.34, c = yaw ? 0.34 : 0.08;
        for (const [ox, oz] of [[-1, 1], [1, -1], [1, 1], [-1, -1]]) {
          const x = n.x + ox * (n.wx / 2 + 0.5), z = n.z + oz * (n.wz / 2 + 0.5);
          if (this.city.blockedAt(x, z, 1) || this.hitsBuilding(x - a, z - c, x + a, z + c, 0, 2.9)) continue;
          roadSignPole(ctx, x, z, yaw, idx); break;
        }
      }
    }
    if (n.scramble) {
      // extra crowd-control fences and big lamps at the scramble crossing
      for (const [ox, oz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        streetLamp(ctx, n.x + ox * (n.wx / 2 + 2.5), n.z + oz * (n.wz / 2 + 2.5), Math.atan2(-ox, -oz), 'modern', 0.05);
      }
    }
  }

  bridgeDetail(br, ctx) {
    if (!br.sea) {
      bridgeNear(this.city, br, ctx, (x, z, alongX) => this.lampFits(x, z, alongX, 'classic'), (x0, z0, x1, z1, y0, y1) => this.hitsBuilding(x0, z0, x1, z1, y0, y1));
      return;
    }
    const r = br.road;
    const mb = ctx.mb;
    // lamps on the parapets and metal railings on top
    const len = br.a1 - br.a0;
    for (const side of [-1, 1]) {
      for (let a = br.a0 + 3; a < br.a1 - 2; a += Math.max(8, len / 3)) {
        const x = br.axis === 'x' ? a : r.c + side * (r.w / 2 + 0.3);
        const z = br.axis === 'x' ? r.c + side * (r.w / 2 + 0.3) : a;
        const yaw = br.axis === 'x' ? (side < 0 ? 0 : Math.PI) : side < 0 ? Math.PI / 2 : -Math.PI / 2;
        const thr = 0.1 + ctx.rng.next() * 0.1;
        if (this.lampFits(x, z, br.axis === 'x', 'classic')) streetLamp(ctx, x, z, yaw, 'classic', thr);
      }
    }
    // railings, stopping short of a building that stands right at a bridge end
    mb.reset().mat(L.METAL).hex('#4a5a6a');
    const ax = br.axis === 'x';
    for (const c of ax ? [r.z0 - 0.3, r.z1 + 0.3] : [r.x0 - 0.3, r.x1 + 0.3]) {
      const hits = (a0, a1) => (ax ? this.hitsBuilding(a0, c - 0.04, a1, c + 0.04, 0.9, 1.25) : this.hitsBuilding(c - 0.04, a0, c + 0.04, a1, 0.9, 1.25));
      let a0 = br.a0, a1 = br.a1;
      while (a1 - a0 > 1 && hits(a0, a0 + 0.25)) a0 += 0.25;
      while (a1 - a0 > 1 && hits(a1 - 0.25, a1)) a1 -= 0.25;
      if (a1 - a0 <= 1 || hits(a0, a1)) continue;
      if (ax) mb.box(a0, 0.9, c - 0.04, a1, 1.25, c + 0.04);
      else mb.box(c - 0.04, 0.9, a0, c + 0.04, 1.25, a1);
    }
  }

  nearRoad(x, z) {
    const ch = this.city.chunkAt(x, z);
    for (const r of ch.roads) if (x > r.x0 - 1.5 && x < r.x1 + 1.5 && z > r.z0 - 1.5 && z < r.z1 + 1.5) return true;
    return false;
  }
}

// notes of places for animals, by the chunk they are in
function binWild(list, city) {
  const out = new Map();
  for (const r of list) {
    const p = r.pts ? r.pts[r.pts.length >> 1] : null;
    const ch = city.chunkAt(p ? p[0] : r.x, p ? p[2] : r.z);
    if (!ch) continue;
    let a = out.get(ch.id);
    if (!a) out.set(ch.id, (a = []));
    a.push(r);
  }
  return out;
}
