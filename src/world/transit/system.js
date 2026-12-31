// Transit runtime: every train and bus runs along its route all the time (a distance along a
// path, a speed, a timetable of stops: cheap enough for the whole network every frame); the
// ones near the camera get meshes from small pools (full detail close by, a plain body
// further out), door leaves that slide, colliders, an interior light and sounds.
//
// Riding: while the player stands in a car its motion is carried over to them each frame
// (position and heading). With the doors shut the player collides with that car alone (the
// city outside cannot reach in, wherever the car goes); with the doors open the platform or
// the kerb is right there to walk on to.
import * as THREE from 'three';
import { LAYER_SHADOW_FAR } from '../../gfx/shadows.js';
import { makeCityMaterial, makeInteriorMaterial } from '../../gfx/materials.js';
import { signalState, greenLeft } from '../phases.js';
import { tramSection, TRAM_LEN } from '../tram/model.js';
import { STOCK } from './network.js';
import { passengerCar, doorLeaves, busModel, busDoorLeaves, freightLoco, containerWagon, LIVERY, metroLivery } from './models.js';
import { lin } from '../kit.js';
import { MeshBuilder, F_ALWAYS } from '../../gfx/builder.js';
import { SIGN_BY_KEY, SIGNS } from '../../gfx/signs.js';
import { crossingSites } from '../lines.js';
import { L as TL } from '../../gfx/textures.js';

const FULL_R = 190;        // full detail within this distance of the camera
const LOD_R = 1300;        // plain bodies out to here
const COL_R = 34;          // colliders for cars this close to the player
const DOOR_T = 2.2;        // seconds to open / close
const _v = new THREE.Vector3(), _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
const _m = new THREE.Matrix4(), _mi = new THREE.Matrix4();
const PA = {}, PB = {};
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function vehicleMat(m) {
  const ob = m.onBeforeCompile, key = m.customProgramCacheKey();
  // no world-space weathering on things that move (it would slide over them)
  m.onBeforeCompile = (s, r) => { ob(s, r); s.uniforms.uWeathering = { value: 0 }; };
  m.customProgramCacheKey = () => key + 'veh';
  return m;
}

// door spacing for a body of length len with the saloon between a and b
const doorXs = (a, b, n) => Array.from({ length: n }, (_, i) => a + (i + 0.5) * (b - a) / n);

// ------------------------------------------------------------------ models
function buildModels(net) {
  const M = {};
  const car = (key, liv, o) => {
    for (const cab of ['F', 'R', null]) {
      const Lh = o.len / 2, cabLen = cab ? (o.style === 'agt' ? 1.6 : 2.2) : 0;
      const doors = doorXs(-Lh, Lh - cabLen, o.nd);
      const def = passengerCar({ ...o, liv, cab, doors });
      const k = key + ':' + (cab || 'M');
      M[k] = { def, ext: def.ext, int: def.int, glass: def.glass, lod: def.lod, door: doorLeaves(def, liv, { low: o.style === 'agt' }), pax: true };
    }
  };
  car('loop', LIVERY.loop, { len: 19.5, half: STOCK.loop.half, floor: STOCK.loop.floor, ceil: 2.18, dw: 1.3, dh: 1.86, nd: 4, panto: true });
  car('chuo', LIVERY.chuo, { len: 19.5, half: STOCK.chuo.half, floor: STOCK.chuo.floor, ceil: 2.18, dw: 1.3, dh: 1.86, nd: 4, panto: true });
  car('kaigan', LIVERY.kaigan, { len: 18.5, half: STOCK.kaigan.half, floor: STOCK.kaigan.floor, ceil: 2.15, dw: 1.3, dh: 1.84, nd: 3, panto: true });
  car('bayside', LIVERY.bayside, { len: 11.6, half: STOCK.bayside.half, floor: STOCK.bayside.floor, ceil: 2.1, dw: 1.2, dh: 1.9, nd: 2, style: 'agt' });
  for (const r of net.metros || []) car('metro' + r.code, metroLivery(r.color), { len: 17.5, half: STOCK.metro.half, floor: STOCK.metro.floor, ceil: 2.15, dw: 1.3, dh: 1.84, nd: 4 });
  // (their outside takes the lamplight like the walls of a room, a little less of it low down)
  const lamplit = (g) => { const a = g.attributes.aData, p = g.attributes.position; for (let i = 0; i < a.count; i++) if (a.getY(i) <= 0) a.setW(i, 0.55 + 0.45 * Math.min(1, Math.max(0, (p.getY(i) - 0.5) / 1.2))); };
  for (const k in M) if (k.startsWith('metro')) for (const g of new Set([M[k].ext, M[k].lod, M[k].door && M[k].door.g])) if (g && g.attributes.aData) lamplit(g);
  for (const r of net.trams) for (const f of [true, false]) {
    const def = tramSection(r.color, f);
    M['tram' + r.code + ':' + (f ? 'F' : 'R')] = { def, ext: def.ext, int: def.int, glass: def.glass, lod: def.lod, door: doorLeaves(def, { door: '#d9d3c5' }, { low: true, out: 0.028, clear: true }), pax: true };
  }
  for (const r of net.buses) {
    const def = busModel(r.color);
    M['bus:' + r.id] = { def, ext: def.ext, int: def.int, glass: def.glass, lod: def.lod, door: busDoorLeaves(def), pax: true, bus: true };
  }
  for (const f of [true, false]) { const d = freightLoco(f); M['loco:' + (f ? 'F' : 'R')] = { def: d, ext: d.ext, lod: d.lod }; }
  for (let i = 0; i < 4; i++) { const d = containerWagon(i + 1); M['wagon:' + i] = { def: d, ext: d.ext, lod: d.lod }; }
  return M;
}

const LINE_MODEL = { loop: 'loop', chuo: 'chuo', inokashira: 'kaigan', yurikamome: 'bayside' };

// ------------------------------------------------------------------ speed limits
// per path vertex: the speed the curve allows, eased backwards so vehicles brake for it
function speedLimits(path, vmax, alat, dec) {
  const n = path.n, V = new Float32Array(n);
  const k = 5;
  for (let i = 0; i < n; i++) {
    const a = path.closed ? (i - k + n) % n : Math.max(0, i - k), b = path.closed ? (i + k) % n : Math.min(n - 1, i + k);
    const ax = path.x[i] - path.x[a], az = path.z[i] - path.z[a], bx = path.x[b] - path.x[i], bz = path.z[b] - path.z[i];
    const la = Math.hypot(ax, az), lb = Math.hypot(bx, bz);
    let v = vmax;
    if (la > 0.5 && lb > 0.5) {
      const ang = Math.abs(Math.atan2(ax * bz - az * bx, ax * bx + az * bz));
      const R = ang > 1e-4 ? (la + lb) / 2 / ang : 1e9;
      v = Math.min(vmax, Math.sqrt(alat * R));
    }
    V[i] = v;
  }
  for (let pass = 0; pass < (path.closed ? 2 : 1); pass++) {
    for (let j = n - 2 + (path.closed ? 1 : 0); j >= 0; j--) {
      const i = j % n, nx = (j + 1) % n;
      const ds = Math.hypot(path.x[nx] - path.x[i], path.z[nx] - path.z[i]);
      V[i] = Math.min(V[i], Math.sqrt(V[nx] * V[nx] + 2 * dec * ds));
    }
  }
  return V;
}

// ------------------------------------------------------------------ the system
export class Transit {
  constructor(game) {
    this.g = game;
    this.city = game.city;
    this.col = game.collision;
    this.net = this.city.transit;
    this.mats = {
      ext: vehicleMat(makeCityMaterial(false)),
      int: vehicleMat(makeInteriorMaterial()),
      glass: new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: 0.05, metalness: 0, envMapIntensity: 1.5, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }),
    };
    this.models = buildModels(this.net);
    this.group = new THREE.Group();
    this.group.name = 'transit';
    game.scene.add(this.group);
    this.pools = {};          // model key -> { full: [], lod: [] }
    this.vehicles = [];
    this.sounds = [];         // one-shots for the audio system
    this.focus = null;
    this.ride = null;         // { v, car } the player is in
    this.indoorK = 0;
    this.clock = 0;
    this.lightL = { x: 0, y: -999, z: 0, r: 1, g: 1, b: 1, i: 0, range: 9, thr: 0, indoor: true, always: true, off: true, pri: 0.3 };
    this.stats = { full: 0, lod: 0, cols: 0 };
    for (const r of this.net.all) {
      const st = r.stock;
      for (const leg of r.legs) leg.vlim = speedLimits(leg.path, st.vmax, r.kind === 'bus' ? 1.3 : r.kind === 'tram' ? 1 : r.freight ? 0.5 : 0.75, st.dec * 0.8);
      this.spawn(r);
    }
    this.setupCrossings();
    // warm the shaders: one hidden mesh per material
    const wg = new THREE.BoxGeometry(0.01, 0.01, 0.01);
    const anyGeo = this.models['loop:M'].ext;
    this.warm = new THREE.Group(); this.warm.visible = false;
    for (const k of ['ext', 'int', 'glass']) { const m = new THREE.Mesh(k === 'glass' ? wg : anyGeo, this.mats[k]); m.frustumCulled = false; m.position.y = -900; this.warm.add(m); }
    this.group.add(this.warm);
  }

  // ---------------------------------------------------------------- vehicles
  spawn(r) {
    const n = r.count;
    // spread evenly round the circuit: by distance on a loop, by legs on a line
    const totals = r.legs.map((l) => l.path.total);
    const sum = totals.reduce((a, b) => a + b, 0);
    // buses of routes from the same terminus must not start on top of each other
    const frac = r.kind === 'bus' ? ((this.nBus = (this.nBus || 0) + 1) * 0.383) % 1 : 0;
    for (let i = 0; i < n; i++) {
      const v = { id: this.vehicles.length, route: r, stock: r.stock, leg: 0, s: 0, v: 0, state: 'run', t: 0, door: 0, doorWant: 0, doorSide: 1, next: 0, cars: [], hold: 0, blockT: Math.random(), blockS: Infinity, horn: 0 };
      // cars, front first
      if (r.kind === 'bus') v.cars.push({ key: 'bus:' + r.id, orient: 1, len: 10.5, gap: 0, axF: 3.0, axR: -2.65 });
      else if (r.freight) {
        v.cars.push({ key: 'loco:F', orient: 1, len: 14.8, gap: 0.4, axF: 5.6, axR: -5.6 });
        for (let k = 0; k < r.stock.cars - 2; k++) v.cars.push({ key: 'wagon:' + ((k * 7 + 3) % 4), orient: 1, len: 14.4, gap: 0.6, axF: 5.4, axR: -5.4 });
        v.cars.push({ key: 'loco:R', orient: -1, len: 14.8, gap: 0.4, axF: 5.6, axR: -5.6 });
      } else if (r.kind === 'tram') {
        for (const f of ['F', 'R']) v.cars.push({ key: 'tram' + r.code + ':' + f, orient: f === 'F' ? 1 : -1, len: TRAM_LEN, gap: r.stock.carLen - TRAM_LEN, axF: 2.6, axR: -2.6 });
      } else {
        const m = r.kind === 'metro' ? 'metro' + r.code : LINE_MODEL[r.lineId], cl = r.stock.carLen;
        const body = r.kind === 'metro' ? 17.5 : m === 'bayside' ? 11.6 : m === 'kaigan' ? 18.5 : 19.5;
        const ax = body / 2 - (m === 'bayside' ? 2.2 : r.kind === 'metro' ? 2.75 : 3.2);
        for (let k = 0; k < r.stock.cars; k++) {
          const cab = k === 0 ? 'F' : k === r.stock.cars - 1 ? 'R' : 'M';
          v.cars.push({ key: m + ':' + cab, orient: k === r.stock.cars - 1 ? -1 : 1, len: body, gap: cl - body, axF: ax, axR: -ax });
        }
      }
      let off = 0;
      for (const c of v.cars) { c.off = off + c.len / 2; off += c.len + c.gap; c.m = new THREE.Matrix4(); c.mPrev = new THREE.Matrix4(); c.yaw = 0; c.has = false; c.full = null; c.lodM = null; c.model = this.models[c.key]; c.openL = 0; c.openR = 0; c.cols = null; }
      v.len = off - v.cars[v.cars.length - 1].gap;
      // starting place
      let d = ((i + frac) / n) * sum;
      let leg = 0;
      while (leg < r.legs.length - 1 && d > totals[leg]) { d -= totals[leg]; leg++; }
      const L = r.legs[leg];
      v.leg = leg;
      v.s = r.closed ? d : Math.min(Math.max(d, v.len + 2), L.path.total - 2);
      // the next stop ahead
      v.next = this.nextStopIdx(L, v.s, r.closed);
      this.place(v);
      this.vehicles.push(v);
    }
  }
  nextStopIdx(L, s, closed) {
    const st = L.stops;
    for (let k = 0; k < st.length; k++) if (st[k].s > s + 0.5) return k;
    return closed ? 0 : st.length - 1;
  }
  legOf(v) { return v.route.legs[v.leg]; }

  // distance ahead along the path from s to t (wrapping on closed paths)
  ahead(P, s, t) { let d = t - s; if (P.closed) { if (d < -1) d += P.total; } return d; }

  // ---------------------------------------------------------------- simulation
  step(v, dt, near) {
    const r = v.route, L = this.legOf(v), P = L.path, st = v.stock;
    v.blockT -= dt;
    if (v.state === 'run') {
      const stop = L.stops[v.next];
      let lim = stop ? this.ahead(P, v.s, stop.s) : P.total - v.s - 1;
      if (!r.closed && !stop) lim = P.total - v.s - 1;
      // signals (buses and trams), other vehicles, the player on the way
      const road = r.kind === 'bus' || r.kind === 'tram';
      if (road) {
        for (const sg of L.signals) {
          const d = this.ahead(P, v.s, sg.s);
          if (d < -0.5 || d > 70) continue;
          for (const n of sg.ns) {
            const S = signalState(n, this.g.signalTime || 0)[sg.ax];
            // red (or a yellow that leaves room to stop) holds it at the stop line; from a stand it
            // sets off only when the green lasts until it is across
            if (S === 'r' || (S === 'y' && d > (v.v * v.v) / (2 * st.dec) + 1) || (r.kind === 'tram' && S === 'g' && v.v < 2 && d < 3 && greenLeft(n, sg.ax, this.g.signalTime || 0) < Math.sqrt(2 * (sg.len + v.len) / st.acc) - 3)) { lim = Math.min(lim, d); break; }
          }
        }
        // a level crossing ringing (or its barrier not yet up): wait short of it
        if (L.xstops) for (const xs of L.xstops) {
          const d = this.ahead(P, v.s, xs.s);
          if (d < -0.5 || d > 80) continue;
          if (xs.X.on || xs.X.k > 0.02) lim = Math.min(lim, d);
        }
      }
      if (v.blockT <= 0) {
        v.blockT = 0.4; v.blockS = this.blockAhead(v, P); v.termHold = stop && v.next === L.stops.length - 1 && this.termHeld(v);
        // cars in the road ahead (the ambient traffic and the player's car)
        v.carS = road && this.g.traffic ? this.g.traffic.aheadOnPath(P, v.s, st.half || 1.25, 45) : Infinity;
      }
      if (v.termHold) lim = Math.min(lim, this.ahead(P, v.s, stop.s) - (r.term.hold.length ? r.term.hold[v.leg] : r.term.hold));
      if (v.blockS < Infinity) lim = Math.min(lim, v.blockS - (v.s - v.blockAt));
      if (v.carS < Infinity) lim = Math.min(lim, v.carS - 2.5 - (v.s - v.blockAt));
      if (near) {
        const pd = this.playerAhead(v, P);
        if (pd < lim) { lim = pd; if (pd < 40 && v.v > 2 && v.horn <= 0) { v.horn = 6; this.sounds.push({ type: r.kind === 'bus' ? 'busHorn' : r.kind === 'tram' ? 'tramBell' : 'trainHorn', v }); } }
      }
      v.horn -= dt;
      // speed: what the curve allows, what stopping in time allows
      const k = P.seg(P.wrap(v.s));
      const vl = L.vlim ? L.vlim[Math.min(k, L.vlim.length - 1)] : st.vmax;
      const vStop = Math.sqrt(2 * st.dec * Math.max(0, lim - 0.15));
      const want = Math.min(st.vmax, vl, vStop);
      const was = v.v;
      if (v.v < want) v.v = Math.min(want, v.v + st.acc * dt);
      else v.v = Math.max(want, v.v - st.dec * 2.2 * dt);
      v.braking = v.v < was - 1e-4 && v.v > 0.3;
      v.s += v.v * dt;
      if (r.closed) v.s = P.wrap(v.s);
      // arrived at the stop
      if (stop && this.ahead(P, v.s, stop.s) < 0.25 && v.v < 0.9) {
        v.s = stop.s; v.v = 0;
        this.arrive(v, stop);
      } else if (!r.closed && v.s > P.total - 1.5) { v.s = P.total - 1.5; v.v = 0; }
      return;
    }
    v.braking = false;
    // at a stop: open, wait, chime, close, go
    v.t += dt;
    const stop = L.stops[v.next];
    if (v.state === 'hold') {
      if (v.t >= v.hold) this.depart(v);
      return;
    }
    if (v.state === 'dwell') {
      const T = v.hold;
      if (v.t >= 0.9 && v.t < T - 4 && v.doorWant === 0 && !v.closing) { v.doorWant = 1; this.sounds.push({ type: r.kind === 'bus' ? 'busDoor' : 'doorOpen', v }); }
      // the departure melody, then the door chime
      if (r.kind !== 'bus' && r.kind !== 'tram' && !v.melody && v.t >= T - 11) { v.melody = true; this.sounds.push({ type: 'melody', v, stop }); }
      // a tram keeps its doors open until the light in front of it is about to change
      if (r.kind === 'tram' && !v.closing && v.t >= T - 3.6 && (v.lag = v.lag || 0) < 55 && this.redAhead(v, L)) { v.lag += dt; v.t = T - 3.6; }
      if (v.t >= T - 3.5 && !v.closing) {
        // someone in the doorway: the doors wait
        if (this.playerInDoor(v)) { v.t = T - 4; }
        else { v.closing = true; v.doorWant = 0; this.sounds.push({ type: r.kind === 'bus' ? 'busDoorClose' : 'doorClose', v }); }
      }
      if (v.closing && v.door > 0.05 && this.playerInDoor(v)) { v.closing = false; v.doorWant = 1; v.t = T - 6; }
      if (v.t >= T && v.door <= 0.001) this.depart(v);
    }
  }

  // the light at the stop: still red by the time the doors are shut
  redAhead(v, L) {
    for (const sg of L.signals || []) { const d = this.ahead(L.path, v.s, sg.s), n = sg.ns && sg.ns[0]; if (d < -1.5 || d > 9 || !n || !n.sg) continue; const t = (this.g.signalTime || 0) + 3.6; return sg.ns.some((q) => q.sg && greenLeft(q, sg.ax, t) < Math.sqrt(2 * (sg.len + v.len) / v.stock.acc) + 1); }
    return false;
  }

  arrive(v, stop) {
    const r = v.route, L = this.legOf(v);
    // the end of a line: the train reverses where it stands, the front becomes the back
    if (!r.closed && v.next === L.stops.length - 1) {
      v.leg = (v.leg + 1) % r.legs.length;
      const NL = this.legOf(v);
      v.s = v.len + 2;
      v.cars.reverse();
      let off = 0;
      for (const c of v.cars) {
        c.orient = -c.orient;
        if (c.key.endsWith(':F')) c.key = c.key.slice(0, -1) + 'R'; else if (c.key.endsWith(':R')) c.key = c.key.slice(0, -1) + 'F';
        c.model = this.models[c.key];
        c.off = off + c.len / 2; off += c.len + c.gap;
        c.swap = true;
      }
      // (the gaps of the cars follow them: recompute the offsets from the new front)
      v.next = 0;
      if (!NL.stops[0] || !NL.stops[0].st) { v.state = 'hold'; v.t = 0; v.hold = NL.stops[0] ? NL.stops[0].layover || 60 : 60; v.next = NL.stops.length - 1; return; }
      stop = NL.stops[0];
    }
    v.state = 'dwell'; v.t = 0; v.closing = false; v.melody = false; v.lag = 0;
    v.doorSide = stop.side || 1;
    const term = !r.closed && (v.next === 0);
    v.hold = r.kind === 'bus' ? 11 : r.kind === 'tram' ? (term ? 30 : 16) : term ? 38 : 24;
    v.atStop = stop;
    this.sounds.push({ type: r.kind === 'bus' ? 'busStop' : 'arrive', v, stop });
  }
  depart(v) {
    const r = v.route, L = this.legOf(v);
    v.state = 'run'; v.t = 0; v.door = 0; v.doorWant = 0; v.atStop = null;
    v.next = r.closed ? (v.next + 1) % L.stops.length : Math.min(v.next + 1, L.stops.length - 1);
    if (r.freight) v.next = L.stops.length - 1;
    this.sounds.push({ type: r.kind === 'bus' ? 'busGo' : 'depart', v });
  }

  // the nearest train / bus ahead on the same way: distance along this path to its nearer end
  // (buses mind any bus going their way, trains the trains of their line)
  blockAhead(v, P) {
    v.blockAt = v.s;
    let best = Infinity;
    const r = v.route, bus = r.kind === 'bus';
    const tol = bus ? 1.5 : r.kind === 'tram' ? 1 : 1.6, gap = bus ? 4 : r.kind === 'tram' ? 5 : 28;
    for (const w of this.vehicles) {
      if (w === v || !w.head) continue;
      if (bus ? w.route.kind !== 'bus' : w.route.lineId !== r.lineId) continue;
      if (Math.abs(w.head.x - v.head.x) + Math.abs(w.head.z - v.head.z) > 240 + w.len) continue;
      // only what goes our way: trains meeting head-on are kept apart at the termini (termHeld)
      if (w.head.dx * v.head.dx + w.head.dz * v.head.dz < 0.3 && w.tail.dx * v.head.dx + w.tail.dz * v.head.dz < 0.3) continue;
      for (const end of [w.tail, w.head]) {
        for (let d = 0; d < 240; d += 3) {
          P.at(v.s + d, PA);
          const ex = end.x - PA.x, ez = end.z - PA.z;
          if (ex * ex + ez * ez > 9) continue;
          const along = d + ex * PA.dx + ez * PA.dz, lat = Math.abs(ex * PA.dz - ez * PA.dx);
          if (lat < tol && along > 0.3 && along - gap < best) best = along - gap;
          if (lat < tol) break;
        }
      }
    }
    return best;
  }
  // a terminus held by another train of the line (still in it, or on its way in ahead of
  // this one): wait short of its crossover until that train has turned and cleared it
  termHeld(v) {
    const r = v.route;
    if (r.closed || !r.term) return false;
    const nl = (v.leg + 1) % r.legs.length;
    for (const w of this.vehicles) {
      if (w === v || w.route !== r) continue;
      if (w.leg === nl && w.s < w.len + (r.term.clear.length ? r.term.clear[nl] : r.term.clear)) return true;
      if (w.leg === v.leg && w.s > v.s) return true;
    }
    return false;
  }
  // distance to the player standing in the way ahead (Infinity if clear)
  playerAhead(v, P) {
    const p = this.g.player.pos;
    if (this.ride && this.ride.v === v) return Infinity;
    const hx = v.head.x - p.x, hz = v.head.z - p.z;
    if (hx * hx + hz * hz > 90 * 90) return Infinity;
    const w = v.stock.half + 0.45;
    for (let d = 1; d < 80; d += 1.5) {
      P.at(v.s + d, PA);
      const ex = p.x - PA.x, ez = p.z - PA.z;
      if (ex * ex + ez * ez < w * w && Math.abs(p.y - PA.y) < 2.6) return Math.max(0, d - 5);
    }
    return Infinity;
  }
  // the player standing in an open doorway of this vehicle
  playerInDoor(v) {
    const p = this.g.player.pos;
    for (const c of v.cars) {
      if (!c.has || !c.model.pax) continue;
      _mi.copy(c.m).invert();
      _v.set(p.x, p.y, p.z).applyMatrix4(_mi);
      const D = c.model.def;
      if (Math.abs(_v.z) < D.half - 0.45 || Math.abs(_v.z) > D.half + 0.55) continue;
      if (_v.y < D.floor - 0.6 || _v.y > D.floor + 1.2) continue;
      for (const d of D.doors) if (_v.x > d.x0 - 0.1 && _v.x < d.x1 + 0.1) return true;
    }
    return false;
  }

  // ---------------------------------------------------------------- placement
  place(v) {
    const L = this.legOf(v), P = L.path;
    for (const c of v.cars) {
      const sc = v.s - c.off;
      P.at(sc + c.axF, PA); P.at(sc + c.axR, PB);
      if (L.stops.length && L.stops[0].pull !== undefined) { this.pullOut(v, L, sc + c.axF, PA); this.pullOut(v, L, sc + c.axR, PB); }
      // the body origin on the chord between the axles
      const t = -c.axR / (c.axF - c.axR);
      _v.set(PB.x + (PA.x - PB.x) * t, PB.y + (PA.y - PB.y) * t, PB.z + (PA.z - PB.z) * t);
      _f.set(PA.x - PB.x, PA.y - PB.y, PA.z - PB.z).normalize();
      if (c.orient < 0) _f.negate();
      _u.set(0, 1, 0);
      _r.crossVectors(_f, _u).normalize();
      _u.crossVectors(_r, _f).normalize();
      c.mPrev.copy(c.m);
      c.m.makeBasis(_f, _u, _r).setPosition(_v);
      c.yawPrev = c.yaw;
      c.yaw = Math.atan2(-_f.z, _f.x);
      if (!c.has || c.swap) { c.mPrev.copy(c.m); c.yawPrev = c.yaw; c.swap = false; }
      c.has = true;
      c.x = _v.x; c.y = _v.y; c.z = _v.z;
      // door leaves: the platform side of the train (left of travel = model -z when facing it)
      const left = v.doorSide * c.orient > 0;
      c.openL = left ? v.door : 0; c.openR = left ? 0 : v.door;
      if (v.route.kind === 'bus') { c.openL = v.door; c.openR = 0; }
    }
    P.at(v.s, PA); v.head = v.head || {}; v.head.x = PA.x; v.head.z = PA.z; v.head.y = PA.y; v.head.dx = PA.dx; v.head.dz = PA.dz;
    P.at(v.s - v.len, PB); v.tail = v.tail || {}; v.tail.x = PB.x; v.tail.z = PB.z; v.tail.dx = PB.dx; v.tail.dz = PB.dz;
  }

  // ---------------------------------------------------------------- level crossings
  setupCrossings() {
    this.xings = crossingSites(this.g.city).map((X) => ({ ...X, k: 0, on: false, t: 0, trains: [], vis: null, d: Infinity }));
    for (const X of this.xings) {
      for (const r of this.net.trains) r.legs.forEach((L, li) => {
        const q = L.path.nearest(X.x, X.z, 2);
        if (q.d < 3) X.trains.push({ r, li, s: q.s });
      });
      // bus routes across the line: the bus front waits short of the barrier
      const h = X.span / 2 + 12, ax = X.x - X.dx * h, az = X.z - X.dz * h, bx = X.x + X.dx * h, bz = X.z + X.dz * h;
      for (const r of [...this.net.buses, ...this.net.trams]) for (const L of r.legs) {
        const P = L.path, segs = P.closed ? P.n : P.n - 1;
        for (let i = 0; i < segs; i++) {
          const j = (i + 1) % P.n;
          const t = segX(P.x[i], P.z[i], P.x[j], P.z[j], ax, az, bx, bz);
          if (t < 0) continue;
          const sc = P.s[i] + (P.s[i + 1] - P.s[i]) * t;
          (L.xstops || (L.xstops = [])).push({ X, s: sc - (X.line.half + 4.2) });
        }
      }
    }
  }
  updateCrossings(dt) {
    for (const X of this.xings) {
      let on = false;
      for (const T of X.trains) for (const v of this.vehicles) {
        if (v.route !== T.r || v.leg !== T.li) continue;
        const a = T.r.closed ? this.ahead(this.legOf(v).path, v.s, T.s) : T.s - v.s;
        const reach = v.state === 'run' ? Math.max(50, v.v * 14) : v.state === 'dwell' && v.t > v.hold - 12 ? 40 : 0;
        if (a > -(v.len + 3) && a < reach) on = true;
      }
      if (on && !X.on) X.t = 0;
      X.on = on; X.t += dt;
      const want = on && X.t > 3 ? 1 : 0;
      X.k = want > X.k ? Math.min(1, X.k + dt / 5) : Math.max(0, X.k - dt / 4);
    }
  }
  presentCrossings(cam) {
    const cx = cam.position.x, cz = cam.position.z;
    for (const X of this.xings) {
      X.d = Math.hypot(X.x - cx, X.z - cz);
      const want = X.d < 260;
      if (want && !X.vis) X.vis = this.takeXing(X);
      else if (!want && X.vis) { for (const gv of X.vis) { gv.group.visible = false; this.xPool.push(gv); } X.vis = null; }
      if (!X.vis) continue;
      const blink = (this.clock * 1.25) % 1 < 0.5;
      X.vis.forEach((gv, i) => {
        const G = X.gears[i];
        gv.arm.rotation.z = -G.dir * ease(X.k) * Math.PI / 2;
        gv.arm.updateMatrix();
        gv.lampA.visible = X.on && blink; gv.lampB.visible = X.on && !blink;
      });
    }
  }
  takeXing(X) {
    this.xPool = this.xPool || [];
    return X.gears.map((G) => {
      let gv = this.xPool.pop();
      const geo = this.xingGeo(G);
      if (!gv) {
        gv = { group: new THREE.Group() };
        gv.arm = new THREE.Mesh(geo.arm, this.mats.ext); gv.arm.matrixAutoUpdate = false; gv.arm.castShadow = true;
        gv.lampA = new THREE.Mesh(geo.a, this.mats.ext); gv.lampB = new THREE.Mesh(geo.b, this.mats.ext);
        for (const m of [gv.lampA, gv.lampB]) { m.matrixAutoUpdate = false; m.castShadow = false; }
        gv.group.add(gv.arm, gv.lampA, gv.lampB);
        this.group.add(gv.group);
      }
      gv.arm.geometry = geo.arm; gv.lampA.geometry = geo.a; gv.lampB.geometry = geo.b;
      gv.group.position.set(G.px, G.y, G.pz); gv.group.rotation.set(0, G.yaw, 0); gv.group.visible = true;
      gv.group.updateMatrix(); gv.group.matrixAutoUpdate = false;
      gv.arm.position.set(0, 1.1, G.ob); gv.arm.rotation.set(0, 0, 0); gv.arm.updateMatrix();
      return gv;
    });
  }
  xingGeo(G) {
    const key = G.arm.toFixed(1) + '|' + G.o.toFixed(2);
    const C = this.xGeos || (this.xGeos = {});
    if (C[key]) return C[key];
    const arm = new MeshBuilder(1024), seg = 0.6, n = Math.ceil(G.arm / seg);
    arm.mat(TL.PAINT, 0, 0);
    for (let k = 0; k < n; k++) arm.hex(k % 2 ? '#e8c020' : '#1a1a1a').box(-0.05, k * seg, -0.05, 0.05, Math.min(G.arm, (k + 1) * seg), 0.05);
    // the two lamps of each face, lit in turn
    const lamp = (d) => {
      const b = new MeshBuilder(256);
      b.mat(TL.WHITE, 3.2, F_ALWAYS).hex('#ff2a10');
      for (const f of [-1, 1]) {
        const a = f * 0.09;
        b.box(f > 0 ? a + 0.075 : a - 0.09, 2.6, G.o + d - 0.13, f > 0 ? a + 0.09 : a - 0.075, 2.82, G.o + d + 0.13);
      }
      return b.toGeometry();
    };
    return (C[key] = { arm: arm.toGeometry(), a: lamp(-0.32), b: lamp(0.32) });
  }

  // a bus near a stop: the point at path distance sp moved toward the kerb (its left)
  pullOut(v, L, sp, A) {
    const st = L.stops, n = st.length, T = L.path.total, cl = L.path.closed;
    let k = 0;
    for (const i of [v.next, v.next - 1]) {
      const q = st[(i + n) % n];
      if (!q.pull) continue;
      let d = sp - q.p0;
      if (cl) d = ((d % T) + T) % T;
      const len = q.p3 - q.p0;
      if (d <= 0 || d >= len) continue;
      const e = d < q.p1 - q.p0 ? d / Math.max(1e-3, q.p1 - q.p0) : d > q.p2 - q.p0 ? (len - d) / Math.max(1e-3, q.p3 - q.p2) : 1;
      k = Math.max(k, q.pull * e * e * (3 - 2 * e));
    }
    if (k > 0) { A.x += A.dz * k; A.z -= A.dx * k; }
  }

  // ---------------------------------------------------------------- meshes
  pool(key) { return this.pools[key] || (this.pools[key] = { full: [], lod: [] }); }
  takeFull(c) {
    const pl = this.pool(c.key), M = c.model;
    let s = pl.full.pop();
    if (!s) {
      s = { key: c.key, group: new THREE.Group(), meshes: [] };
      s.group.matrixAutoUpdate = false;
      const add = (geo, mat, o = {}) => {
        if (!geo) return null;
        const m = new THREE.Mesh(geo, mat);
        m.matrixAutoUpdate = false;
        m.castShadow = !!o.cast; m.receiveShadow = !!o.recv; if (o.cast) m.layers.enable(LAYER_SHADOW_FAR);
        if (o.order) m.renderOrder = o.order;
        s.group.add(m); s.meshes.push(m);
        return m;
      };
      // (the underground's trains only ever stand in lamplight: the material of rooms outside too)
      const down = c.key.startsWith('metro'), out = down ? this.mats.int : this.mats.ext;
      s.ext = add(M.ext, out, { cast: !down, recv: !down });
      s.int = add(M.int, this.mats.int);
      s.glass = add(M.glass, this.mats.glass, { order: 3 });
      if (M.door) {
        const g = M.door.g.clone();
        s.doorBase = M.door.g.attributes.position.array;
        s.doors = add(g, out, { cast: false, recv: !down });
        s.openL = -1; s.openR = -1;
      }
      this.group.add(s.group);
    }
    s.group.visible = true;
    c.full = s;
    this.stats.full++;
  }
  // the destination display: atlas text for the way the vehicle is going
  destKey(v) {
    const r = v.route;
    if (r.kind === 'bus') return 'busdest_' + r.id + '_' + (this.busDest(v) === r.ends[1] ? 1 : 0);
    if (r.freight) return null;
    return 'traindest_' + r.id + '_' + v.leg;
  }
  setDest(v, c) {
    const s = c.full, key = this.destKey(v);
    if (s.destKey === key) return;
    s.destKey = key;
    const gk = c.key + '|' + key, cache = this.destGeos || (this.destGeos = {});
    let g = cache[gk];
    if (g === undefined) {
      const e = key && SIGN_BY_KEY[key];
      g = null;
      if (e) {
        const b = new MeshBuilder(64);
        b.mat(0, 1.5, F_ALWAYS, 0.1).white();
        for (const d of c.model.def.dest) b.sign(d.x, d.y, d.z, d.w, d.h, d.yaw, e, false);
        g = b.toGeometry();
      }
      cache[gk] = g;
    }
    if (!g) { if (s.dest) s.dest.visible = false; return; }
    if (!s.dest) {
      s.dest = new THREE.Mesh(g, this.g.world.signMat);
      s.dest.matrixAutoUpdate = false; s.dest.castShadow = false; s.dest.receiveShadow = false;
      s.group.add(s.dest); s.meshes.push(s.dest);
    } else s.dest.geometry = g;
    s.dest.visible = true;
  }
  // the adverts of a car, a bus or a tram: which ones, each has its own set of a few
  setAds(c) {
    const s = c.full, D = c.model.def; if (s.adFor === c || !D || !D.ads) return; s.adFor = c;
    const n = c.adSet ?? (c.adSet = (this.adN = (this.adN || 0) + 1) * 5) % 6, gk = c.key + '|ads' + n, cache = this.destGeos || (this.destGeos = {});
    if (!cache[gk]) {
      const b = new MeshBuilder(256), last = {}; b.white();
      D.ads.forEach((d, i) => { const l = SIGNS[d.k] || SIGNS.adw; if (!l || !l.length) return; const from = last[d.k] ?? (last[d.k] = n * 11 + d.k.length * 3), e = l[(from + i * 7) % l.length]; b.mat(0, (d.out ? 0.05 : 0.3) * (e.em ?? 1), d.out ? 0 : F_ALWAYS, d.out ? 0.1 : 1).sign(d.x, d.y, d.z, d.w, d.h, d.yaw, e, false); });
      cache[gk] = b.toGeometry();
    }
    if (!s.ads) { s.ads = new THREE.Mesh(cache[gk], this.g.world.signMat); s.ads.matrixAutoUpdate = false; s.ads.castShadow = s.ads.receiveShadow = false; s.group.add(s.ads); s.meshes.push(s.ads); } else s.ads.geometry = cache[gk];
  }
  dropFull(c) { const s = c.full; if (!s) return; s.group.visible = false; this.pool(s.key).full.push(s); c.full = null; }
  takeLod(c) {
    const pl = this.pool(c.key);
    let m = pl.lod.pop();
    if (!m) { m = new THREE.Mesh(c.model.lod, c.key.startsWith('metro') ? this.mats.int : this.mats.ext); m.matrixAutoUpdate = false; m.castShadow = false; m.receiveShadow = false; m.userData.key = c.key; this.group.add(m); }
    m.visible = true;
    c.lodM = m;
  }
  dropLod(c) { const m = c.lodM; if (!m) return; m.visible = false; this.pool(m.userData.key).lod.push(m); c.lodM = null; }
  setDoors(c) {
    const s = c.full;
    if (!s || !s.doors) return;
    if (Math.abs(s.openL - c.openL) < 1e-3 && Math.abs(s.openR - c.openR) < 1e-3) return;
    s.openL = c.openL; s.openR = c.openR;
    const D = c.model.door, a = s.doors.geometry.attributes.position, arr = a.array, base = s.doorBase;
    const eL = ease(c.openL), eR = ease(c.openR);
    for (let i = 0, n = D.slide.length; i < n; i++) arr[i * 3] = base[i * 3] + D.slide[i] * (D.side[i] < 0 ? eL : eR);
    a.needsUpdate = true;
  }

  present(cam) {
    this.stats.full = 0; this.stats.lod = 0;
    this.presentCrossings(cam);
    const cx = cam.position.x, cz = cam.position.z;
    for (const v of this.vehicles) {
      // (a train of the underground: only for somebody down there)
      const dv = v.route.kind === 'metro' && !(this.g.metro && this.g.metro.seen) ? Infinity : Math.hypot(v.head ? v.head.x - cx : 0, v.head ? v.head.z - cz : 0) - v.len;
      for (const c of v.cars) {
        if (c.swap && c.full && c.full.key !== c.key) this.dropFull(c);
        if (c.swap && c.lodM && c.lodM.userData.key !== c.key) this.dropLod(c);
        const d = dv > LOD_R ? dv : Math.hypot(c.x - cx, c.z - cz);
        const wantFull = d < FULL_R || (this.ride && this.ride.v === v);
        const wantLod = !wantFull && d < LOD_R;
        if (wantFull && !c.full) this.takeFull(c); else if (!wantFull && c.full) this.dropFull(c);
        if (wantLod && !c.lodM) this.takeLod(c); else if (!wantLod && c.lodM) this.dropLod(c);
        if (c.full) {
          c.full.group.matrix.copy(c.m); c.full.group.matrixWorldNeedsUpdate = true;
          this.setDoors(c);
          if (c.model.def && c.model.def.dest) this.setDest(v, c);
          this.setAds(c);
          this.stats.full++;
        }
        if (c.lodM) { c.lodM.matrix.copy(c.m); c.lodM.matrixWorldNeedsUpdate = true; this.stats.lod++; }
      }
    }
  }

  // ---------------------------------------------------------------- colliders
  // segments in car-local coordinates -> world colliders tagged with the car
  carCols(v, c) {
    const D = c.model.def;
    const out = c.cols || (c.cols = []);
    let n = 0;
    const seg = (ax, az, bx, bz, y0, y1, r, floor = false) => {
      let q = out[n];
      if (!q) { q = out[n] = { t: 2, m: 0, veh: c, ax: 0, az: 0, bx: 0, bz: 0, x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, y1: 0, r: 0, live: false, sl: false, ga: 0, gb: 0 }; }
      n++;
      _v.set(ax, y0, az).applyMatrix4(c.m); const wax = _v.x, way = _v.y, waz = _v.z;
      _v.set(bx, y0, bz).applyMatrix4(c.m); const wbx = _v.x, wby = _v.y, wbz = _v.z;
      const lo = Math.min(way, wby), hi = Math.max(way, wby);
      // (a floor's top runs from end to end on a slope, where the feet are: groundAt)
      q.sl = floor; q.ga = way + (y1 - y0); q.gb = wby + (y1 - y0);
      q.ax = wax; q.az = waz; q.bx = wbx; q.bz = wbz; q.r = r;
      q.y0 = lo + 0 * hi; q.y1 = lo + (y1 - y0);
      q.x0 = Math.min(wax, wbx) - r; q.x1 = Math.max(wax, wbx) + r; q.z0 = Math.min(waz, wbz) - r; q.z1 = Math.max(waz, wbz) + r;
    };
    if (!D.doors || !c.model.pax) {
      // freight: just the body
      seg(-c.len / 2 + 1.3, 0, c.len / 2 - 1.3, 0, 0.3, 3.6, 1.35);
      out.length = n;
      return out;
    }
    const F = D.floor, Wi = D.inner, x0 = D.x0, x1 = D.x1;
    // floor strips (the bus has a raised rear deck)
    const zs = [-Wi + 0.3, -Wi * 0.36, Wi * 0.36, Wi - 0.3];
    const fl = D.steps ? [[D.steps[0].x1, x1, F]] : [[x0, x1, F]];
    if (D.steps) fl.push([x0, D.steps[0].x1, D.steps[0].y]);
    for (const [a, b, y] of fl) for (const z of zs) seg(a + 0.3, z, b - 0.3, z, y - 0.3, y, 0.33, true);
    // the doorway sills: walkable across the wall line where the doors are
    for (const d of D.doors) for (const sd of [-1, 1]) { if (D.doors[0].left && sd > 0) continue; seg(d.x0 + 0.25, sd * (D.half - 0.05), d.x1 - 0.25, sd * (D.half - 0.05), F - 0.3, F, 0.25, true); }
    // side walls, open where the doors are open on that side
    const wallR = 0.12;
    for (const sd of [-1, 1]) {
      const open = (sd < 0 ? c.openL : c.openR) > 0.55;
      const zw = sd * (Wi + wallR - 0.02);
      let a = x0;
      const ds = D.doors.filter((d) => !(d.left && sd > 0)).slice().sort((p, q2) => p.x0 - q2.x0);
      for (const d of ds) {
        if (open) { if (d.x0 - a > 0.05) seg(a, zw, d.x0, zw, F - 0.4, F + 2.3, wallR); a = d.x1; }
      }
      if (x1 - a > 0.05) seg(a, zw, x1, zw, F - 0.4, F + 2.3, wallR);
    }
    // the ends
    for (const x of [x0 - wallR + 0.02, x1 + wallR - 0.02]) seg(x, -Wi, x, Wi, F - 0.4, F + 2.3, wallR);
    // seats (walls the player does not climb on to): the benches of a train, the bus seats
    if (D.segs) for (const [ax, az, bx, bz] of D.segs) seg(ax, az, bx, bz, F, F + 0.95, 0.22);
    else if (!c.model.bus) {
      const xs = [x0 + 0.1, ...D.doors.flatMap((d) => [d.x0 - 0.12, d.x1 + 0.12]), x1 - 0.1];
      for (let k = 0; k < xs.length; k += 2) for (const sd of [-1, 1]) if (xs[k + 1] - xs[k] > 0.8) seg(xs[k] + 0.25, sd * (Wi - 0.25), xs[k + 1] - 0.25, sd * (Wi - 0.25), F, F + 0.95, 0.25);
    } else {
      seg(1.0, 0.78, 2.7, 0.78, F, F + 1.0, 0.26);                       // front singles
      seg(-4.1, -0.62, -1.35, -0.62, F + 0.3, F + 1.3, 0.3);           // rear pairs
      seg(-4.1, 0.62, -1.35, 0.62, F + 0.3, F + 1.3, 0.3);
      seg(D.x1 - 0.3, 0.2, D.x1 + 0.6, 0.8, F, F + 1.0, 0.35);           // the driver's corner
    }
    out.length = n;
    return out;
  }
  updateColliders() {
    const p = this.g.player.pos, col = this.col;
    let nCols = 0;
    for (const v of this.vehicles) {
      const near = Math.abs(v.head.x - p.x) + Math.abs(v.head.z - p.z) < v.len + COL_R * 2;
      for (const c of v.cars) {
        const want = near && c.has && Math.hypot(c.x - p.x, c.z - p.z) < COL_R + c.len / 2;
        if (c.colsIn) { for (const q of c.cols) col._remove(q); c.colsIn = false; }
        if (!want) continue;
        for (const q of this.carCols(v, c)) { col._insert(q); nCols++; }
        c.colsIn = true;
      }
    }
    this.stats.cols = nCols;
  }

  // ---------------------------------------------------------------- riding
  // the car (and vehicle) the player stands in
  findRide() {
    const p = this.g.player.pos;
    for (const v of this.vehicles) {
      if (Math.abs(v.head.x - p.x) + Math.abs(v.head.z - p.z) > v.len + 40) continue;
      for (const c of v.cars) {
        if (!c.has || !c.model.pax) continue;
        _mi.copy(c.m).invert();
        _v.set(p.x, p.y, p.z).applyMatrix4(_mi);
        const D = c.model.def;
        if (_v.x < D.x0 - 0.05 || _v.x > D.x1 + 0.05 || Math.abs(_v.z) > D.inner + 0.02) continue;
        if (_v.y < D.floor - 0.5 || _v.y > D.floor + 1.3) continue;
        return { v, c };
      }
    }
    return null;
  }
  // move the player with the car they stand or sit in (last frame's transform to this one's)
  carry() {
    const R = this.ride;
    if (!R) return;
    const c = R.c, P = this.g.player;
    _mi.copy(c.mPrev).invert();
    _m.multiplyMatrices(c.m, _mi);
    const dy = wrapA(c.yaw - c.yawPrev);
    _v.copy(P.pos).applyMatrix4(_m);
    P.pos.copy(_v);
    P.yaw += dy; P.facing += dy;
    if (P.camPos) P.camPos.applyMatrix4(_m);
    const st = P.seat;
    if (st && st.transit) {
      const oy = st.y;
      _v.set(st.x, oy, st.z).applyMatrix4(_m); st.x = _v.x; st.y = _v.y; st.z = _v.z;
      for (const [a, b] of [['cx', 'cz'], ['sx', 'sz']]) { _v.set(st[a], oy, st[b]).applyMatrix4(_m); st[a] = _v.x; st[b] = _v.z; }
      st.yaw += dy;
    }
  }

  // world seat definition of a seat of a car
  seatWorld(c, s) {
    const D = c.model.def;
    const fx = Math.sin(s.a), fz = Math.cos(s.a);
    const y = s.y ?? D.floor;
    const loc = (x, z) => { _v.set(x, y, z).applyMatrix4(c.m); return [_v.x, _v.y, _v.z]; };
    const [px, py, pz] = loc(s.x + fx * 0.14, s.z + fz * 0.14);
    const [sx, , sz] = loc(s.x + fx * 0.65, s.z + fz * 0.65);
    const [cx, , cz] = loc(s.x, s.z);
    return { x: px, y: py, z: pz, h: s.h, yaw: c.yaw + s.a + (0), sx, sz, cx, cz, transit: true, label: 'Sit down' };
  }

  // ---------------------------------------------------------------- frame
  // before the player moves: run the network, place the vehicles, carry the rider
  update(dt) {
    this.clock += dt;
    const g = this.g, p = g.player.pos;
    for (const v of this.vehicles) {
      const near = v.head ? Math.abs(v.head.x - p.x) + Math.abs(v.head.z - p.z) < 400 : true;
      this.step(v, dt, near);
      // doors
      const want = v.doorWant;
      if (v.door !== want) v.door = want > v.door ? Math.min(1, v.door + dt / DOOR_T) : Math.max(0, v.door - dt / DOOR_T);
      this.place(v);
    }
    this.updateCrossings(dt);
    this.carry();
    this.updateColliders();
    // with the doors shut the player is in the car's own little world
    const R = this.ride;
    this.col.only = R && R.v.door < 0.35 ? R.c : null;
  }
  // after the player moved
  after(dt) {
    this.col.only = null;
    if (this.sounds.length > 48) this.sounds.splice(0, this.sounds.length - 48);   // nobody listening
    const prev = this.ride;
    this.ride = this.findRide();
    if (prev && !this.ride && this.g.player.seat && this.g.player.seat.transit) this.ride = prev;   // seated: stays aboard
    // (nobody leaves a moving car with its doors shut: back onto its floor, unless taken elsewhere)
    else if (prev && !this.ride && prev.v.door < 0.05 && prev.v.v > 0.5 && !this.g.player.noclip) {
      const D = prev.c.model.def, q = this.g.player.pos; _mi.copy(prev.c.m).invert(); _v.copy(q).applyMatrix4(_mi);
      if (Math.abs(_v.x) < D.x1 + 2 && Math.abs(_v.z) < D.inner + 2 && _v.y > D.floor - 3 && _v.y < D.floor + 3) { _v.set(Math.min(D.x1 - 0.5, Math.max(D.x0 + 0.5, _v.x)), D.floor, Math.min(D.inner - 0.35, Math.max(0.35 - D.inner, _v.z))).applyMatrix4(prev.c.m); q.copy(_v); this.g.player.vy = 0; this.g.player.grounded = true; this.ride = prev; }
    }
    const P = this.g.player;
    if (this.ride && !prev) this.sounds.push({ type: 'step-in', v: this.ride.v });
    // indoors: rain off, the street muffled, a short camera boom, a lit car
    const target = this.ride ? 1 : 0;
    this.indoorK += (target - this.indoorK) * (1 - Math.exp(-6 * dt));
    if (this.ride) {
      const c = this.ride.c, D = c.model.def;
      _v.set((D.x0 + D.x1) / 2, D.floor + D.top * 0 + 2.05, 0).applyMatrix4(c.m);
      const Lt = this.lightL;
      Lt.x = _v.x; Lt.y = _v.y; Lt.z = _v.z; Lt.off = false; Lt.i = 1.1; Lt.range = 6;
      const cl = lin('#f2f6ff'); Lt.r = cl.r; Lt.g = cl.g; Lt.b = cl.b;
      _v.set(0, D.top - 0.25, 0).applyMatrix4(c.m);
      P.camCeil = _v.y;
    } else { this.lightL.off = true; P.camCeil = Infinity; }
    this.pickFocus();
  }

  activeLights() { return this.lightL.off ? [] : [this.lightL]; }
  // the rain's dry box round the car the player rides (or none)
  dryBox(W) {
    if (!W || !W.rainMat || !W.rainMat.uniforms.uDryMin || !this.ride) return;
    const c = this.ride.c, D = c.model.def;
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    for (const [x, z] of [[D.x0 - 0.6, -D.half], [D.x0 - 0.6, D.half], [D.x1 + 0.6, -D.half], [D.x1 + 0.6, D.half]]) {
      _v.set(x, D.floor, z).applyMatrix4(c.m);
      x0 = Math.min(x0, _v.x); x1 = Math.max(x1, _v.x); z0 = Math.min(z0, _v.z); z1 = Math.max(z1, _v.z);
    }
    W.rainMat.uniforms.uDryMin.value.set(x0, c.y - 1, z0);
    W.rainMat.uniforms.uDryMax.value.set(x1, c.y + D.top + 2, z1);
  }
  // fast travel: off the train wherever it is
  leave() {
    const P = this.g.player;
    if (P.seat && P.seat.transit) { P.seat = null; P.anim.stopEmote(); }
    this.ride = null; this.col.only = null; P.camCeil = Infinity; this.lightL.off = true;
  }

  // ---------------------------------------------------------------- interaction
  pickFocus() {
    const P = this.g.player, p = P.pos;
    this.focus = null;
    if (P.seat && P.seat.transit) { this.focus = { label: 'Stand up', act: 'stand' }; return; }
    const R = this.ride;
    if (R) {
      // a free seat in reach
      const c = R.c, D = c.model.def;
      _mi.copy(c.m).invert();
      _v.set(p.x, p.y, p.z).applyMatrix4(_mi);
      let best = null, bd = 0.95;
      for (const s of D.seats) {
        if (s.y !== undefined && Math.abs((s.y ?? D.floor) - _v.y) > 0.5) continue;
        const d = Math.hypot(s.x - _v.x, s.z - _v.z);
        if (d < bd && !(this.g.people && this.g.people.riders.taken(c, s))) { bd = d; best = s; }
      }
      const v = R.v;
      if (v.state === 'dwell' && v.door > 0.7 && v.atStop) {
        const nm = this.stopName(v.atStop);
        this.focus = { label: 'Get off at ' + nm, act: 'alight' };
        if (best && bd < 0.6) this.focus = { label: 'Sit down', act: 'sit', seat: best };
        return;
      }
      if (best) this.focus = { label: 'Sit down', act: 'sit', seat: best };
      return;
    }
    // outside: an open door of a stopped vehicle in reach
    for (const v of this.vehicles) {
      if (v.state !== 'dwell' || v.door < 0.7 || !v.head) continue;
      if (Math.abs(v.head.x - p.x) + Math.abs(v.head.z - p.z) > v.len + 12) continue;
      for (const c of v.cars) {
        if (!c.model.pax || !c.has) continue;
        _mi.copy(c.m).invert();
        _v.set(p.x, p.y, p.z).applyMatrix4(_mi);
        const D = c.model.def;
        if (Math.abs(_v.y - D.floor) > 0.8 || Math.abs(_v.z) > D.half + 3.2) continue;
        for (const d of D.doors) {
          if (_v.x < d.x0 - 1.2 || _v.x > d.x1 + 1.2) continue;
          this.focus = { label: 'Get on, ' + this.routeLabel(v), act: 'board', v, c, d };
          return;
        }
      }
    }
  }
  routeLabel(v) {
    const r = v.route;
    if (r.kind === 'bus') return r.code + ' bus for ' + this.busDest(v).name;
    const L = this.legOf(v);
    if (r.closed) return r.name + ' (' + r.dirName.toLowerCase() + ')';
    return r.name + ' for ' + (L.dest ? L.dest.name : '');
  }
  busDest(v) {
    const r = v.route;
    // the far end of the route until the bus has turned there, then home
    return this.ahead(r.path, v.s, r.turnS) > 0 && v.s < r.turnS ? r.ends[1] : r.ends[0];
  }
  stopName(stop) { return stop.st ? (stop.st.name.name ? stop.st.name.name : stop.st.name) : ''; }

  use() {
    const f = this.focus, P = this.g.player;
    if (!f) return null;
    if (f.act === 'stand') { this.standUp(); return null; }
    if (f.act === 'sit') {
      const st = this.seatWorld(this.ride.c, f.seat);
      P.sitAt(st);
      return null;
    }
    if (f.act === 'board') {
      // step in through the door, just inside
      const c = f.c, D = c.model.def, d = f.d;
      const sd = d.left ? -1 : (c.openL > 0.5 ? -1 : 1);
      _v.set((d.x0 + d.x1) / 2, D.floor, sd * (D.inner - 0.55)).applyMatrix4(c.m);
      P.pos.copy(_v); P.vel.set(0, 0, 0); P.vy = 0;
      P.facing = c.yaw + (sd < 0 ? 0 : Math.PI);
      this.ride = { v: f.v, c };
      this.sounds.push({ type: 'step-in', v: f.v });
      return null;
    }
    if (f.act === 'alight') {
      const R = this.ride, c = R.c, D = c.model.def;
      const sd = c.openL > 0.5 ? -1 : 1;
      // the nearest open doorway, out on to the platform / pavement
      _mi.copy(c.m).invert();
      _v.set(P.pos.x, P.pos.y, P.pos.z).applyMatrix4(_mi);
      let bd = Infinity, bx = 0;
      for (const d of D.doors) { if (d.left === undefined || sd < 0) { const x = (d.x0 + d.x1) / 2, dd = Math.abs(x - _v.x); if (dd < bd) { bd = dd; bx = x; } } }
      _v.set(bx, D.floor + 0.5, sd * (D.half + 0.9)).applyMatrix4(c.m);
      const gy = this.col.groundAt(_v.x, _v.z, _v.y + 0.6);
      P.pos.set(_v.x, isFinite(gy) ? gy : _v.y, _v.z); P.vel.set(0, 0, 0); P.vy = 0;
      P.facing = c.yaw + (sd < 0 ? Math.PI : 0);
      this.ride = null;
      return null;
    }
    return null;
  }
  standUp() {
    const P = this.g.player, st = P.seat;
    if (!st) return;
    const R = this.ride;
    // stand in the car's own world when the doors are shut
    this.col.only = R && R.v.door < 0.35 ? R.c : null;
    P.standFrom(st);
    this.col.only = null;
  }

  // ---------------------------------------------------------------- timetable
  // seconds until a vehicle of route r reaches the stop (leg index li, stop index si)
  eta(r, li, si) {
    let best = Infinity;
    const avg = r.stock.vmax * 0.55;
    for (const v of this.vehicles) {
      if (v.route !== r) continue;
      let t = 0, leg = v.leg, s = v.s, k = v.next;
      if (v.state !== 'run') t += Math.max(0, v.hold - v.t);
      for (let guard = 0; guard < 40; guard++) {
        const L = r.legs[leg];
        const stop = L.stops[k];
        if (!stop) break;
        const d = Math.max(0, this.ahead(L.path, s, stop.s));
        t += d / avg;
        if (leg === li && k === si && (guard > 0 || v.state === 'run')) break;
        if (leg === li && k === si && v.state !== 'run') { t = Math.max(0, v.hold - v.t) * 0; break; }
        t += r.kind === 'bus' ? 12 : r.kind === 'tram' ? 17 : 26;
        s = stop.s;
        if (!r.closed && k === L.stops.length - 1) { leg = (leg + 1) % r.legs.length; s = v.len + 2; k = 1; continue; }
        k = r.closed ? (k + 1) % L.stops.length : k + 1;
      }
      if (t < best) best = t;
    }
    return best;
  }
}

// ------------------------------------------------------------------ passenger information
// Places to wait (every stop of every leg) and what the HUD shows: the departures from the
// stop or platform the player stands at, or the next stop of the vehicle they ride.
Transit.prototype.waitPoints = function () {
  if (this._wp) return this._wp;
  const out = [];
  for (const r of this.net.all) {
    if (r.freight) continue;
    const v0 = this.vehicles.find((v) => v.route === r);
    const len = v0 ? v0.len : 60;
    r.legs.forEach((L, li) => L.stops.forEach((stop, si) => {
      if (!stop.st) return;
      if (!r.closed && si === L.stops.length - 1) return;           // the terminus: nobody boards for it
      let x, y, z, dx = 0, dz = 0, reach;
      if (r.kind === 'bus') { x = stop.st.x; z = stop.st.z; y = null; reach = 9; }
      else { L.path.at(stop.s - len / 2, PA); x = PA.x; y = PA.y; z = PA.z; dx = PA.dx; dz = PA.dz; reach = len / 2 + 8; }
      out.push({ r, li, si, st: stop.st, x, y, z, dx, dz, reach, bus: r.kind === 'bus', key: (r.kind === 'bus' ? 'q' : 's') + stop.st.id, s: stop.s });
    }));
  }
  return (this._wp = out);
};
Transit.prototype.destOf = function (w) {
  const r = w.r;
  if (r.kind === 'bus') return (w.s < r.turnS ? r.ends[1] : r.ends[0]).name;
  if (r.closed) return r.dirName;
  const L = r.legs[w.li];
  return L.dest ? L.dest.name : '';
};
// the stop or platform the player is at: { name, jp, rows: [{ code, color, dest, eta, now }] }
Transit.prototype.stopInfo = function (p) {
  let best = null, bd = Infinity;
  const group = [];
  for (const w of this.waitPoints()) {
    const ex = p.x - w.x, ez = p.z - w.z;
    let d;
    if (w.bus) d = Math.hypot(ex, ez) < w.reach ? Math.hypot(ex, ez) : Infinity;
    else {
      if (Math.abs(p.y - w.y) > 3.5) continue;
      const a = Math.abs(ex * w.dx + ez * w.dz), l = Math.abs(ex * w.dz - ez * w.dx);
      d = a < w.reach && l < 9 ? l : Infinity;
    }
    if (d < bd) { bd = d; best = w; }
  }
  if (!best) return null;
  for (const w of this.waitPoints()) if (w.key === best.key) group.push(w);
  const st = best.st, nm = st.name && st.name.name !== undefined ? st.name : st;
  const rows = group.map((w) => {
    const dwell = this.vehicles.find((v) => v.route === w.r && v.leg === w.li && v.state === 'dwell' && v.atStop === w.r.legs[w.li].stops[w.si]);
    return { code: w.r.code, color: w.r.color, name: w.r.kind === 'bus' ? w.r.code + ' bus' : w.r.name, closed: w.r.closed && w.r.kind !== 'bus', dest: this.destOf(w), eta: dwell ? 0 : this.eta(w.r, w.li, w.si), now: !!dwell };
  });
  rows.sort((a, b) => a.eta - b.eta);
  return { name: nm.name || '', jp: nm.jp || '', bus: best.bus, tram: best.r.kind === 'tram', rows };
};
// the vehicle the player rides: { title, color, code, next, jp, eta, at }
Transit.prototype.rideInfo = function () {
  const R = this.ride;
  if (!R) return null;
  const v = R.v, r = v.route, L = this.legOf(v);
  const stop = L.stops[v.next];
  const at = v.state === 'dwell' && v.atStop ? v.atStop : null;
  const nst = (at || stop || {}).st;
  const nm = nst ? (nst.name && nst.name.name !== undefined ? nst.name : nst) : null;
  const d = stop ? Math.max(0, this.ahead(L.path, v.s, stop.s)) : 0;
  const eta = at ? 0 : d / Math.max(v.v, r.stock.vmax * 0.55) + (v.state === 'run' ? 0 : Math.max(0, v.hold - v.t));
  return { title: this.routeLabel(v), color: r.color, code: r.code, next: nm ? nm.name : '', jp: nm ? nm.jp || '' : '', eta, at: !!at, doors: v.door > 0.5, end: !r.closed && v.next === L.stops.length - 1 };
};

// where segment p0-p1 crosses segment q0-q1: the fraction along p (or -1)
function segX(p0x, p0z, p1x, p1z, q0x, q0z, q1x, q1z) {
  const rx = p1x - p0x, rz = p1z - p0z, sx = q1x - q0x, sz = q1z - q0z;
  const den = rx * sz - rz * sx;
  if (Math.abs(den) < 1e-9) return -1;
  const t = ((q0x - p0x) * sz - (q0z - p0z) * sx) / den, u = ((q0x - p0x) * rz - (q0z - p0z) * rx) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : -1;
}

function ease(t) { return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t); }
