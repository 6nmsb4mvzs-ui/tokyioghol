// Pedestrian navigation.
//
// People walk along the sides of the blocks: on the pavement where there is one, else along
// the edge of the lane or alley (as in Tokyo's back streets). Each side of a block is sampled
// once, a little at a time, the first time people are wanted near it: every metre along it and
// at a few lateral positions ("slots") the ground is found and a person-sized body is checked
// against the colliders (shop fronts, poles, vending machines, bins, parked cars ...). A walker
// keeps to the samples that are clear, so nobody walks through a building or a parked car.
//
// Sides join round the corners of their block. Crossings join a side to the side of the block
// across the road: zebras where there are some (../zebras.js; held by the pedestrian signals, or
// by the gaps in the traffic where there is no signal), informal crossings over the lanes and
// alleys. The places people stop at are kept with each side: shop fronts, venue doors.
//
// A side's frame: corner A, direction t along it, n into the block; a point is A + t s + n l.
// Side k: 0 north (z0), 1 east (x1), 2 south (z1), 3 west (x0), going round the block, so the
// end of side k is the start of side k + 1 (and t of side k + 1 is n of side k).
import { signalState } from '../signals.js';
import { blockAt } from '../cables.js';
import { zebraAt } from '../zebras.js';
import { L } from '../../gfx/textures.js';

export const KEYS = ['n', 'e', 's', 'w'];
const TV = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const NV = [[0, 1], [-1, 0], [0, -1], [1, 0]];
export const STEP = 0.5;               // sample spacing along a side (m): closer than a body's width
const PAD = 2;                         // sampled beyond each corner (the turns, road-edge walking)
export const BODY = { r: 0.24, h: 1.7, step: 0.22 };
const SHOP_G = new Set([L.G_SHOP, L.G_RESTAURANT, L.G_WOODSHOP, L.G_KONBINI].filter((x) => x !== undefined));
const WIDE_EDGE = { entertainment: 1, shotengai: 1, oldtown: 1, alt: 1, neon: 1 };
const SLICE = 0.5;                     // ms of sampling before yielding

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export class Nav {
  constructor(game) {
    this.g = game;
    this.city = game.city;
    this.col = game.collision;
    this.sides = new Map();            // block id * 4 + k -> side
    this.queue = [];                   // sides waiting to be sampled
    this.job = null; this.jobSide = null;
    this.byChunk = new Map();          // chunk id -> sides touching it (dropped with it)
    this.nodeCells = new Map();
    for (const n of this.city.nodes) {
      const k = Math.floor(n.x / 8) + ',' + Math.floor(n.z / 8);
      let a = this.nodeCells.get(k);
      if (!a) this.nodeCells.set(k, (a = []));
      a.push(n);
    }
    this._p = { x: 0, z: 0 };
    this.stats = { sides: 0, ready: 0, ms: 0, xings: 0, stops: 0, maxSlice: 0, slicePhase: '' };
  }

  // ------------------------------------------------------------------ sides
  key(blk, k) { return blk.id * 4 + k; }
  // the side (made, and queued for sampling, when first asked for)
  side(blk, k) {
    const key = blk.id * 4 + k;
    let sd = this.sides.get(key);
    if (!sd) {
      sd = this.make(blk, k);
      this.sides.set(key, sd);
      for (const id of sd.chunks) {
        let a = this.byChunk.get(id);
        if (!a) this.byChunk.set(id, (a = []));
        a.push(sd);
      }
      this.queue.push(sd);
    }
    return sd;
  }
  ready(blk, k) { const sd = this.side(blk, k); return sd.ready ? sd : null; }
  next(sd) { return this.side(sd.blk, (sd.k + 1) & 3); }
  prev(sd) { return this.side(sd.blk, (sd.k + 3) & 3); }

  make(blk, k) {
    const [tx, tz] = TV[k], [nx, nz] = NV[k];
    const ax = k === 0 || k === 3 ? blk.x0 : blk.x1;
    const az = k === 0 || k === 1 ? blk.z0 : blk.z1;
    const len = k === 0 || k === 2 ? blk.x1 - blk.x0 : blk.z1 - blk.z0;
    const key = KEYS[k];
    const sw = (blk.sw && blk.sw[key]) || 0;
    const edge = (blk.edges && blk.edges[key]) || { kind: 'lane', w: 4 };
    const dt = blk.dtype;
    // lateral slots: across the pavement, or along the edge of the road
    let lat;
    if (sw >= 1.4) {
      const lo = 0.45, hi = sw - 0.4;
      const m = hi <= lo ? 1 : clamp(Math.round((hi - lo) / 0.55) + 1, 2, 5);
      lat = [];
      for (let j = 0; j < m; j++) lat.push(m === 1 ? sw / 2 : lo + (hi - lo) * j / (m - 1));
    } else if (edge.kind === 'alley') {
      lat = [-0.4, -0.75, -1.1].filter((l) => -l < edge.w / 2 - 0.15);
    } else {
      lat = WIDE_EDGE[dt] && edge.kind === 'lane' ? [-0.4, -0.8, -1.2] : [-0.4, -0.8];
    }
    const ns = Math.ceil((len + 2 * PAD) / STEP) + 1;
    const sd = {
      key: blk.id * 4 + k, blk, k, ax, az, tx, tz, nx, nz, len, sw, edge, dt,
      lat, nl: lat.length, ns, s0: -PAD,
      ok: null, y: null,                // per sample and slot
      xs: [],                           // crossings
      stops: [],                        // shop fronts, doors
      ready: false, dead: false,
      walk: lat.length ? (sw >= 1.4 ? 'pave' : 'edge') : 'none',
      chunks: [],
      use: 0,                           // people on it (for density)
    };
    // the chunks it touches
    const g = this.city.chunkGrid, set = new Set();
    for (let s = -PAD; s <= len + PAD; s += 8) {
      for (const l of [-2, Math.max(sw, 1)]) {
        const x = ax + tx * s + nx * l, z = az + tz * s + nz * l;
        const i = Math.floor((x - g.x0) / g.C), j = Math.floor((z - g.z0) / g.C);
        if (i >= 0 && j >= 0 && i < g.nx && j < g.nz) set.add(j * g.nx + i);
      }
    }
    sd.chunks = [...set];
    return sd;
  }
  // every chunk the side touches is loaded (its colliders are in)
  loaded(sd) {
    const near = this.g.world && this.g.world.near;
    if (!near) return true;
    for (const id of sd.chunks) if (!near.has(id)) return false;
    return true;
  }
  // a chunk went away: its sides go too (people on them are told by `dead`)
  dropChunk(id) {
    const list = this.byChunk.get(id);
    if (!list) return;
    this.byChunk.delete(id);
    for (const sd of list) {
      if (sd.dead) continue;
      sd.dead = true; sd.ready = false;
      this.sides.delete(sd.key);
      const i = this.queue.indexOf(sd);
      if (i >= 0) this.queue.splice(i, 1);
      if (this.jobSide === sd) { this.job = null; this.jobSide = null; }
      for (const c of sd.chunks) {
        const a = this.byChunk.get(c);
        if (a) { const j = a.indexOf(sd); if (j >= 0) a.splice(j, 1); }
      }
    }
  }

  // sample the waiting sides, nearest the camera first, for up to `ms`
  pump(ms, cx, cz) {
    const t0 = performance.now(), end = t0 + ms;
    const col = this.col, skip = col.skipVeh;
    while (performance.now() < end) {
      if (!this.job) {
        let best = -1, bd = 1e18;
        for (let i = 0; i < this.queue.length; i++) {
          const sd = this.queue[i];
          const d = (sd.ax + sd.tx * sd.len / 2 - cx) ** 2 + (sd.az + sd.tz * sd.len / 2 - cz) ** 2;
          if (d < bd && this.loaded(sd)) { bd = d; best = i; }
        }
        if (best < 0) break;
        const sd = this.queue[best];
        this.queue.splice(best, 1);
        this.jobSide = sd; this.job = this.build(sd);
      }
      col.skipVeh = true;
      this.sliceEnd = Math.min(end, performance.now() + SLICE);
      let r;
      const ts = performance.now();
      try { r = this.job.next(); } finally { col.skipVeh = skip; }
      const d = performance.now() - ts;
      if (d > this.stats.maxSlice) { this.stats.maxSlice = d; this.stats.slicePhase = this.phase; }
      if (r.done) { this.job = null; this.jobSide = null; }
    }
    this.stats.ms = performance.now() - t0;
    return this.stats.ms;
  }
  buildAll(sd) { const it = this.build(sd), skip = this.col.skipVeh; this.col.skipVeh = true; this.sliceEnd = Infinity; try { while (!it.next().done); } finally { this.col.skipVeh = skip; } }

  // ------------------------------------------------------------------ sampling
  // standing room for a person at (x, z) near height y0: the ground height, or null
  stand(x, z, y0, up = 0.45, down = 0.45, r = BODY.r, way = false) {
    const col = this.col, city = this.city;
    if (!way && city.waySD(x, z) < 0.25) return null;    // curved carriageways, railways
    const g = col.groundAt(x, z, y0 + up);
    if (!(g > y0 - down)) return null;
    const w = col.waterLevel(x, z);
    if (w !== null && g < w + 0.05) return null;
    const p = this._p; p.x = x; p.z = z;
    if (col.penetration(p, g, BODY.h, r, BODY.step) > 0.02) return null;
    return g;
  }
  *build(sd) {
    const col = this.col, nl = sd.nl, ns = sd.ns;
    this.phase = 'samples';
    sd.ok = new Uint8Array(ns * nl);
    sd.y = new Float32Array(ns * nl);
    const late = () => performance.now() > this.sliceEnd;
    for (let i = 0; i < ns; i++) {
      const s = sd.s0 + i * STEP;
      for (let j = 0; j < nl; j++) {
        const l = sd.lat[j];
        const x = sd.ax + sd.tx * s + sd.nx * l, z = sd.az + sd.tz * s + sd.nz * l;
        const base = col.baseHeight(x, z);
        let g = this.stand(x, z, base, 0.5, 0.4), code = 1;
        // a curved road running through: walked over (a crossing, with a look for cars)
        if (g === null && this.city.waySD(x, z) < 0.25) {
          const w = this.city.wayAt(x, z);
          if (w && w.kind === 'road') { g = this.stand(x, z, base, 0.5, 0.4, BODY.r, true); code = 2; }
        }
        if (g !== null && g - base < 0.5) { sd.ok[i * nl + j] = code; sd.y[i * nl + j] = g; }
        else sd.y[i * nl + j] = base;
      }
      if (late()) yield;
    }
    // a sample with no clear neighbour along the side is no use (a gap between two posts)
    for (let j = 0; j < nl; j++) for (let i = 0; i < ns; i++) {
      const o = i * nl + j;
      if (!sd.ok[o]) continue;
      const a = i > 0 && sd.ok[o - nl], b = i < ns - 1 && sd.ok[o + nl];
      if (!a && !b) sd.ok[o] = 0;
    }
    // parked cars (their colliders only exist near the player): keep clear of their bodies
    const T = this.g.traffic;
    if (T && T.spotsNear) {
      const mx = sd.ax + sd.tx * sd.len / 2, mz = sd.az + sd.tz * sd.len / 2;
      for (const sp of T.spotsNear(mx, mz, sd.len / 2 + 8, [])) this.blockCar(sd, sp.x, sp.z, sp.yaw, sp.S, 0.3);
    }
    if (late()) yield;
    this.phase = 'crossings';
    yield* this.crossings(sd, late);
    this.phase = 'stops';
    yield* this.findStops(sd, late);
    sd.ready = true;
    this.stats.ready++;
  }
  // mark the samples a car's body (grown by m) covers as blocked
  blockCar(sd, x, z, yaw, S, m) {
    if (!S) return;
    const fx = Math.sin(yaw), fz = Math.cos(yaw), hw = (S.hw || 0.85) + m, z0 = (S.zMin ?? -2.2) - m, z1 = (S.zMax ?? 2.2) + m;
    const R = Math.max(hw, -z0, z1) + 0.5;
    const rx = x - sd.ax, rz = z - sd.az;
    const sc = rx * sd.tx + rz * sd.tz, lc = rx * sd.nx + rz * sd.nz;
    if (lc < sd.lat[sd.nl - 1] - R && lc < sd.lat[0] - R) return;
    if (lc > Math.max(sd.lat[0], sd.lat[sd.nl - 1]) + R) return;
    const i0 = Math.max(0, Math.floor((sc - R - sd.s0) / STEP)), i1 = Math.min(sd.ns - 1, Math.ceil((sc + R - sd.s0) / STEP));
    for (let i = i0; i <= i1; i++) {
      const s = sd.s0 + i * STEP;
      for (let j = 0; j < sd.nl; j++) {
        const px = sd.ax + sd.tx * s + sd.nx * sd.lat[j] - x, pz = sd.az + sd.tz * s + sd.nz * sd.lat[j] - z;
        const u = px * fx + pz * fz, v = px * fz - pz * fx;
        if (u > z0 && u < z1 && Math.abs(v) < hw) sd.ok[i * sd.nl + j] = 0;
      }
    }
  }

  // ------------------------------------------------------------------ queries
  // world point of (s, l)
  px(sd, s, l) { return sd.ax + sd.tx * s + sd.nx * l; }
  pz(sd, s, l) { return sd.az + sd.tz * s + sd.nz * l; }
  // nearest slot to lateral l
  slot(sd, l) {
    let best = 0, bd = 1e9;
    for (let j = 0; j < sd.nl; j++) { const d = Math.abs(sd.lat[j] - l); if (d < bd) { bd = d; best = j; } }
    return best;
  }
  idx(sd, s) { return clamp(Math.round((s - sd.s0) / STEP), 0, sd.ns - 1); }
  inRange(sd, s) { return s >= sd.s0 && s <= sd.s0 + (sd.ns - 1) * STEP; }
  okAt(sd, s, j) { return this.inRange(sd, s) && sd.ok[this.idx(sd, s) * sd.nl + j] === 1; }
  // clear from s0 to s1 in slot j?
  clearRun(sd, s0, s1, j) {
    if (!this.inRange(sd, s0) || !this.inRange(sd, s1)) return false;
    const a = this.idx(sd, Math.min(s0, s1)), b = this.idx(sd, Math.max(s0, s1));
    for (let i = a; i <= b; i++) if (!sd.ok[i * sd.nl + j]) return false;
    return true;
  }
  // ground height at (s, lateral l): along the side between samples, across between slots
  yAt(sd, s, l) {
    const f = clamp((s - sd.s0) / STEP, 0, sd.ns - 1), i = Math.min(sd.ns - 2, Math.floor(f)), u = f - i;
    let j = 0;
    while (j < sd.nl - 2 && (sd.lat[0] < sd.lat[sd.nl - 1] ? l > sd.lat[j + 1] : l < sd.lat[j + 1])) j++;
    const y0 = sd.y[i * sd.nl + j] * (1 - u) + sd.y[(i + 1) * sd.nl + j] * u;
    if (sd.nl === 1) return y0;
    const y1 = sd.y[i * sd.nl + j + 1] * (1 - u) + sd.y[(i + 1) * sd.nl + j + 1] * u;
    const v = clamp((l - sd.lat[j]) / (sd.lat[j + 1] - sd.lat[j]), 0, 1);
    return y0 + (y1 - y0) * v;
  }
  // the side and position (s, l) of a world point near a block's edge (null: none near)
  locate(x, z, maxOut = 2.5) {
    const blk = blockAt(this.city, x, z) || this.blockNear(x, z, maxOut);
    if (!blk) return null;
    let best = null, bd = 1e9;
    for (let k = 0; k < 4; k++) {
      const [tx, tz] = TV[k], [nx, nz] = NV[k];
      const ax = k === 0 || k === 3 ? blk.x0 : blk.x1, az = k === 0 || k === 1 ? blk.z0 : blk.z1;
      const l = (x - ax) * nx + (z - az) * nz;
      if (l < -maxOut) continue;
      if (l < bd) { bd = l; best = { blk, k, s: (x - ax) * tx + (z - az) * tz, l }; }
    }
    return best;
  }
  blockNear(x, z, r) {
    for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const b = blockAt(this.city, x + dx, z + dz); if (b) return b; }
    return null;
  }
  nodeNear(x, z, r) {
    let best = null, bd = r * r;
    const i0 = Math.floor((x - r) / 8), i1 = Math.floor((x + r) / 8), j0 = Math.floor((z - r) / 8), j1 = Math.floor((z + r) / 8);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const a = this.nodeCells.get(i + ',' + j);
      if (a) for (const n of a) { const d = (n.x - x) ** 2 + (n.z - z) ** 2; if (d < bd) { bd = d; best = n; } }
    }
    return best;
  }

  // ------------------------------------------------------------------ crossings
  *crossings(sd, late) {
    const blk = sd.blk, k = sd.k, e = sd.edge;
    if (!e || !sd.nl || e.w < 1.5) return;
    const cands = [];
    // at each corner: a zebra where the junction has one, else an informal crossing (not over
    // the big roads)
    for (const end of [0, 1]) {
      const cs = end ? sd.len : 0;
      const side = end ? (k + 1) & 3 : (k + 3) & 3;
      const wPerp = (blk.edges[KEYS[side]] || { w: 0 }).w;
      const cx = sd.ax + sd.tx * cs - sd.nx * e.w / 2 + sd.tx * (end ? 1 : -1) * wPerp / 2;
      const cz = sd.az + sd.tz * cs - sd.nz * e.w / 2 + sd.tz * (end ? 1 : -1) * wPerp / 2;
      const node = this.nodeNear(cx, cz, 2.5);
      if (node && e.kind !== 'alley' && zebraAt(this.city, node, end ? -sd.tx : sd.tx, end ? -sd.tz : sd.tz)) {
        const sN = (node.x - sd.ax) * sd.tx + (node.z - sd.az) * sd.tz;
        const along = sd.tx !== 0 ? node.wx : node.wz;
        const s = end ? sN - along / 2 - 3 : sN + along / 2 + 3;
        if (s > 0.5 && s < sd.len - 0.5) cands.push({ s, end, kind: 'zebra', node });
      } else if (e.kind !== 'arterial') {
        const s = end ? sd.len - 1.8 : 1.8;
        if (sd.len > 6) cands.push({ s, end, kind: 'free', node });
      }
    }
    // lanes and alleys are crossed anywhere: one more in the middle of a long side
    if ((e.kind === 'lane' || e.kind === 'alley') && sd.len > 26) cands.push({ s: sd.len * (0.35 + 0.3 * ((blk.id * 7 + k) % 5) / 4), end: -1, kind: 'free', node: null });
    for (const c of cands) {
      if (late()) yield;
      const x = yield* this.link(sd, c, late);
      if (x) { sd.xs.push(x); this.stats.xings++; }
    }
    sd.xs.sort((a, b) => a.s - b.s);
  }
  // check a crossing's way over the road and find the side it lands on
  *link(sd, c, late) {
    const e = sd.edge, w = e.w;
    const x0 = this.px(sd, c.s, 0), z0 = this.pz(sd, c.s, 0);
    const B = blockAt(this.city, x0 - sd.nx * (w + 0.8), z0 - sd.nz * (w + 0.8));
    if (!B || B === sd.blk) return null;
    const k2 = (sd.k + 2) & 3;
    const ax2 = k2 === 0 || k2 === 3 ? B.x0 : B.x1, az2 = k2 === 0 || k2 === 1 ? B.z0 : B.z1;
    const gap = (sd.ax - ax2) * sd.nx + (sd.az - az2) * sd.nz;
    if (Math.abs(gap - w) > 1.2) return null;
    const len2 = k2 === 0 || k2 === 2 ? B.x1 - B.x0 : B.z1 - B.z0;
    const [tx2, tz2] = TV[k2];
    const s2 = (x0 - ax2) * tx2 + (z0 - az2) * tz2;
    if (s2 < 0.3 || s2 > len2 - 0.3) return null;
    const sw2 = (B.sw && B.sw[KEYS[k2]]) || 0;
    const fromL = sd.sw >= 1.4 ? 0.45 : -0.4, toL = sw2 >= 1.4 ? 0.45 : -0.4;
    // walk it: ground all the way (kerbs are fine), nothing in the way; a zebra is walked
    // along several lines across its width (people spread over it), each checked
    const D = gap + fromL + toL;
    if (D < 0.8) return null;
    const n = Math.max(2, Math.ceil(D / 0.5));
    const us = c.kind === 'zebra' ? [0, -0.6, 0.6, -1.2, 1.2, -1.7, 1.7] : [0, -0.35, 0.35];
    const lanes = [];
    for (const u of us) {
      if (late()) yield;
      const ys = new Float32Array(n + 1);
      let y = this.col.baseHeight(this.px(sd, c.s + u, fromL), this.pz(sd, c.s + u, fromL)), ok = true;
      for (let i = 0; i <= n && ok; i++) {
        const l = fromL - D * i / n;
        const x = this.px(sd, c.s + u, l), z = this.pz(sd, c.s + u, l);
        const g = this.stand(x, z, y, 0.32, 0.32, 0.2);
        if (g === null) ok = false; else ys[i] = y = g;
      }
      if (ok) lanes.push({ u, ys });
      else if (u === 0 && c.kind !== 'zebra') return null;
    }
    if (!lanes.length) return null;
    lanes.sort((a, b) => a.u - b.u);
    return {
      s: c.s, end: c.end, kind: c.kind, node: c.node, D, fromL, toL, lanes,
      axis: sd.k === 0 || sd.k === 2 ? 'x' : 'z',   // the road crossed runs along this axis
      road: e.kind, to: B, toK: k2, toS: s2, users: 0,
    };
  }
  // do lights say when one may cross here? (beside a junction with lights too, where no zebra is)
  lights(x) { return !!(x.node && x.node.signal) && (x.kind === 'zebra' || (x.end >= 0 && x.road === 'street')); }
  // may a person start over this crossing now? (signal or gap in the traffic)
  // returns 1 go, 0 wait
  crossOK(sd, x, timeNeeded) {
    if (this.lights(x)) {
      const st = signalState(x.node, this.g.signalTime ?? 0);
      const go = x.axis === 'x' ? st.pedX : st.pedZ;
      if (!go || st.flash) return 0;
      // the signal is green: still look (a car finishing its turn)
      return this.gapOK(sd, x, 2.2) ? 1 : 0;
    }
    return this.gapOK(sd, x, timeNeeded) ? 1 : 0;
  }
  // no car on the crossing, nor one coming that would get there before we are over
  gapOK(sd, x, timeNeeded) {
    const T = this.g.traffic;
    if (!T) return true;
    const mx = this.px(sd, x.s, x.fromL - x.D / 2), mz = this.pz(sd, x.s, x.fromL - x.D / 2);
    const half = x.D / 2 + 0.5;
    const test = (cx, cz, vx, vz, hw) => {
      const rx = cx - mx, rz = cz - mz;
      const a = rx * sd.tx + rz * sd.tz;          // along the road
      const b = rx * sd.nx + rz * sd.nz;          // across it
      if (Math.abs(b) > half + 2) return true;
      if (Math.abs(a) < 2.6 + hw) return false;   // on (or at) the crossing
      const va = vx * sd.tx + vz * sd.tz;
      if (a * va >= 0) return true;               // going away
      const t = (Math.abs(a) - 2.6 - hw) / Math.max(0.5, Math.abs(va));
      return t > timeNeeded + 1.2;
    };
    for (const c of T.cars) {
      const dx = c.x - mx, dz = c.z - mz;
      if (dx * dx + dz * dz > 60 * 60) continue;
      if (!test(c.x, c.z, c.fx * c.v, c.fz * c.v, c.S ? c.S.hw || 0.9 : 0.9)) return false;
    }
    const d = T.drive || (T.g && T.g.cycles && T.g.cycles.on);
    if (d) {
      const dx = d.x - mx, dz = d.z - mz;
      if (dx * dx + dz * dz < 60 * 60) {
        const s = Math.sin(d.yaw), cc = Math.cos(d.yaw);
        if (!test(d.x, d.z, s * d.u, cc * d.u, 1)) return false;
      }
    }
    return true;
  }

  // ------------------------------------------------------------------ stops
  *findStops(sd, late) {
    const blk = sd.blk, key = KEYS[sd.k];
    const add = (s, l, kind, o) => {
      if (s < 0.6 || s > sd.len - 0.6) return;
      const j = this.slot(sd, l);
      // the standing place itself must be clear (it may be off the slots: in front of a shop
      // on a lane with no pavement)
      const x = this.px(sd, s, l), z = this.pz(sd, s, l);
      const y0 = sd.y[this.idx(sd, s) * sd.nl + j];
      const g = this.stand(x, z, y0, 0.45, 0.45, 0.22);
      if (g === null) return;
      for (const q of sd.stops) if (Math.abs(q.s - s) < 0.9) return;
      sd.stops.push({ s, l, y: g, j, kind, yaw: Math.atan2(sd.nx, sd.nz), occ: 0, ...o });
      this.stats.stops++;
    };
    // venue doors on this side
    const g = this.city.chunkGrid;
    for (const id of sd.chunks) {
      const ch = this.city.chunks[id];
      for (const v of (ch && ch.venues) || []) {
        if (!v.approach) continue;
        const rx = v.approach.x - sd.ax, rz = v.approach.z - sd.az;
        const s = rx * sd.tx + rz * sd.tz, l = rx * sd.nx + rz * sd.nz;
        if (s < 0 || s > sd.len || l < -2.6 || l > Math.max(sd.sw, 0) + 2.5) continue;
        // facing the side's street (the door's normal points out of the block)
        const F = v.F;
        if (F && F.s * sd.nx + F.c * sd.nz > -0.7) continue;
        add(s, clamp(l, sd.lat[0] < 0 ? -0.5 : 0.4, Math.max(0.4, sd.sw - 0.4)), 'door', { v, vkind: v.kind });
      }
    }
    if (late()) yield;
    // shop fronts: ground floors with shops facing this side
    for (const lot of blk.lots || []) {
      const b = lot.b;
      if (!b || !b.shells) continue;
      for (const sh of b.shells) {
        if (sh.y0 > 0.6 || !sh.f || !sh.f[key] || !SHOP_G.has(sh.f[key].g)) continue;
        // the face's position across and its extent along the side
        const fl = sd.k === 0 ? sh.z0 - blk.z0 : sd.k === 1 ? blk.x1 - sh.x1 : sd.k === 2 ? blk.z1 - sh.z1 : sh.x0 - blk.x0;
        if (fl > sd.sw + 3.5 || fl < -0.5) continue;
        const a0 = sd.k === 0 ? sh.x0 - blk.x0 : sd.k === 1 ? sh.z0 - blk.z0 : sd.k === 2 ? blk.x1 - sh.x1 : blk.z1 - sh.z1;
        const a1 = a0 + (sd.k === 0 || sd.k === 2 ? sh.x1 - sh.x0 : sh.z1 - sh.z0);
        const l = fl - 0.6;
        const kind = sh.f[key].g === L.G_KONBINI ? 'konbini' : sh.f[key].g === L.G_RESTAURANT ? 'food' : 'shop';
        for (let s = a0 + 1.2; s <= a1 - 1.2; s += 2.6) add(s, l, kind, null);
        if (late()) yield;
      }
    }
    sd.stops.sort((a, b) => a.s - b.s);
  }
}
