// Collision world: axis-aligned boxes (t0), stair ramps (t1) and wall segments (t2)
// in a uniform grid. Static colliders stay forever, chunk colliders stream in/out.
// The terrain under the colliders comes from the geography fields: streets at 0, the
// shore profile (sea walls, promenades, beaches, quays, rocks), river and canal beds,
// pond beds and the sea floor.
import { WORLD } from './data.js';
import { SEA, CURB } from './geo.js';

const CELL = 8;
const GX0 = WORLD.x0 - 40, GZ0 = WORLD.z0 - 40;
const GNX = Math.ceil((WORLD.x1 - WORLD.x0 + 80) / CELL), GNZ = Math.ceil((WORLD.z1 - WORLD.z0 + 80) / CELL);
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export class Collision {
  constructor(city) {
    this.city = city;
    this.cells = new Array(GNX * GNZ);
    this.chunks = new Map();
    this.stamp = 1;
    this.tmp = [];
    this.decks = [];      // walkable structures over the water (piers, pontoons): { x0, z0, x1, z1 }
  }
  _cellRange(c) {
    const i0 = Math.max(0, Math.floor((c.x0 - GX0) / CELL)), i1 = Math.min(GNX - 1, Math.floor((c.x1 - GX0) / CELL));
    const j0 = Math.max(0, Math.floor((c.z0 - GZ0) / CELL)), j1 = Math.min(GNZ - 1, Math.floor((c.z1 - GZ0) / CELL));
    return [i0, i1, j0, j1];
  }
  _insert(c) {
    c._s = 0;
    const [i0, i1, j0, j1] = this._cellRange(c);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * GNX + i;
      (this.cells[k] || (this.cells[k] = [])).push(c);
    }
  }
  _remove(c) {
    const [i0, i1, j0, j1] = this._cellRange(c);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const a = this.cells[j * GNX + i];
      if (!a) continue;
      const p = a.indexOf(c);
      if (p >= 0) { a[p] = a[a.length - 1]; a.pop(); }
    }
  }
  addStatic(c) { this._insert(c); }
  addChunk(id, cols) {
    for (const c of cols) this._insert(c);
    this.chunks.set(id, cols);
    return id;
  }
  removeChunk(id) {
    const cols = this.chunks.get(id);
    if (!cols) return;
    for (const c of cols) this._remove(c);
    this.chunks.delete(id);
  }
  // gather colliders overlapping a rect (deduplicated)
  query(x0, z0, x1, z1) {
    const out = this.tmp; out.length = 0;
    const s = ++this.stamp;
    const i0 = Math.max(0, Math.floor((x0 - GX0) / CELL)), i1 = Math.min(GNX - 1, Math.floor((x1 - GX0) / CELL));
    const j0 = Math.max(0, Math.floor((z0 - GZ0) / CELL)), j1 = Math.min(GNZ - 1, Math.floor((z1 - GZ0) / CELL));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const a = this.cells[j * GNX + i];
      if (!a) continue;
      for (let k = 0; k < a.length; k++) {
        const c = a[k];
        if (c._s === s) continue;
        c._s = s;
        if (c.x1 < x0 || c.x0 > x1 || c.z1 < z0 || c.z0 > z1) continue;
        out.push(c);
      }
    }
    return out;
  }

  // street bridges over water, curved roads where they cross water, the Odaiba bridge
  onBridge(x, z) {
    for (const b of this.city.bridges) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return true;
    return this.city.wayCorridorSD(x, z) < 0;
  }
  // the block slabs open up over water, the shore band and curved roads
  slabCut(x, z) { return this.city.slabCut(x, z); }

  // base terrain height (in deep water: where a swimmer's feet are)
  baseHeight(x, z) {
    const city = this.city;
    const ws = city.waterSD(x, z);
    const cs = city.coastSD(x, z);
    if (ws < 0 || cs < 0) {
      if (this.onBridge(x, z)) return this.bridgeDeck(x, z);
      if (ws < 0) {
        const w = city.waterAt(x, z);
        if (w && w.kind === 'pond') return w.water - 0.4 - smooth(-ws / 5) * 0.8;
        return Math.max(SEA.bed, SEA.water - SWIM);
      }
      // sea floor: shelves gently off the beaches, drops off everywhere else
      let floor = SEA.deep;
      if (city.shoreAt(x, z).name === 'beach') {
        floor = -cs < SEA.wade ? SEA.water + smooth(-cs / SEA.wade) * (SEA.bed - SEA.water)
          : SEA.bed + smooth((-cs - SEA.wade) / 30) * (SEA.deep - SEA.bed);
      }
      return Math.max(floor, SEA.water - SWIM);
    }
    const sh = city.shoreAt(x, z);
    if (cs < sh.W) return shoreHeight(sh.name, cs, sh.W);
    return 0;
  }
  bridgeDeck(x, z) {
    const w = this.city.wayAt(x, z);
    if (w && w.kind === 'road' && this.city.waySD(x, z) > 0) return CURB;
    return 0;
  }
  // water surface at a point (null = dry land or a bridge / pier above it)
  waterLevel(x, z) {
    const city = this.city;
    const ws = city.waterSD(x, z);
    if (ws < 0) {
      if (this.onBridge(x, z)) return null;
      const w = city.waterAt(x, z);
      return w && w.kind === 'pond' ? w.water : SEA.water;
    }
    if (city.coastSD(x, z) < 0.6) return this.onBridge(x, z) ? null : SEA.water;
    return null;
  }
  inRiver(x, z) { return this.waterLevel(x, z) !== null; }
  // surface height of a collider at (x,z) (top for boxes, slope for ramps)
  static top(c, x, z) {
    if (c.t === 1) {
      let t;
      switch (c.d) {
        case 0: t = (x - c.x0) / (c.x1 - c.x0); break;
        case 1: t = (c.x1 - x) / (c.x1 - c.x0); break;
        case 2: t = (z - c.z0) / (c.z1 - c.z0); break;
        default: t = (c.z1 - z) / (c.z1 - c.z0);
      }
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return c.y0 + (c.y1 - c.y0) * t;
    }
    return c.y1;
  }

  // highest walkable surface under the point at or below maxY
  groundAt(x, z, maxY, r = 0.18) {
    let g = this.baseHeight(x, z);
    const cols = this.query(x - r, z - r, x + r, z + r);
    const cut = this.slabCut(x, z);
    for (const c of cols) {
      if (c.t === 2) {
        if (c.y1 > maxY) continue;
        const d = segDistSq(x, z, c.ax, c.az, c.bx, c.bz);
        if (d > (c.r + r) * (c.r + r)) continue;
        if (c.y1 > g) g = c.y1;
        continue;
      }
      if (x < c.x0 - r || x > c.x1 + r || z < c.z0 - r || z > c.z1 + r) continue;
      if (cut && c.m === 9) continue;
      let top;
      if (c.t === 1) top = Collision.top(c, clampv(x, c.x0, c.x1), clampv(z, c.z0, c.z1));
      else top = c.y1;
      if (top <= maxY && top > g) g = top;
    }
    return g;
  }

  // Resolve a vertical capsule (feet y, height h, radius r). Mutates p (x,z). Returns true if pushed.
  pushOut(p, feet, h, r, step) {
    let pushed = false;
    const cut = this.slabCut(p.x, p.z);
    for (let iter = 0; iter < 3; iter++) {
      const cols = this.query(p.x - r - 0.1, p.z - r - 0.1, p.x + r + 0.1, p.z + r + 0.1);
      let any = false;
      for (const c of cols) {
        if (c.t === 2) {
          if (c.y1 <= feet + step || c.y0 >= feet + h) continue;
          const q = segClosest(p.x, p.z, c.ax, c.az, c.bx, c.bz);
          const dx = p.x - q[0], dz = p.z - q[1];
          const d = Math.hypot(dx, dz), R = r + c.r;
          if (d < R && d > 1e-6) { p.x = q[0] + (dx / d) * R; p.z = q[1] + (dz / d) * R; any = true; }
          continue;
        }
        if (cut && c.m === 9) continue;
        let top = c.y1;
        if (c.t === 1) {
          top = Collision.top(c, clampv(p.x, c.x0, c.x1), clampv(p.z, c.z0, c.z1));
          // the ramp's side faces stop the player only where the slope is far above the feet
        }
        if (top <= feet + step || c.y0 >= feet + h) continue;
        const cx = clampv(p.x, c.x0, c.x1), cz = clampv(p.z, c.z0, c.z1);
        let dx = p.x - cx, dz = p.z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r * r) continue;
        if (d2 > 1e-10) {
          const d = Math.sqrt(d2);
          p.x = cx + (dx / d) * r; p.z = cz + (dz / d) * r;
        } else {
          // centre inside: push along the shallowest axis
          const l = p.x - c.x0, rr = c.x1 - p.x, n = p.z - c.z0, s = c.z1 - p.z;
          const m = Math.min(l, rr, n, s);
          if (m === l) p.x = c.x0 - r; else if (m === rr) p.x = c.x1 + r; else if (m === n) p.z = c.z0 - r; else p.z = c.z1 + r;
        }
        any = true;
      }
      if (!any) break;
      pushed = true;
    }
    // world limits: the open sea ends a little way out from the coast
    const lim = WORLD;
    if (p.x < lim.x0 + 2) { p.x = lim.x0 + 2; pushed = true; }
    if (p.x > lim.x1 - 2) { p.x = lim.x1 - 2; pushed = true; }
    if (p.z < lim.z0 + 2) { p.z = lim.z0 + 2; pushed = true; }
    if (p.z > lim.z1 - 2) { p.z = lim.z1 - 2; pushed = true; }
    const cs = this.city.coastSD(p.x, p.z);
    if (cs < -SEA_LIMIT) {
      // swim back: step along the coast distance gradient
      const e = 2, gx = this.city.coastSD(p.x + e, p.z) - this.city.coastSD(p.x - e, p.z), gz = this.city.coastSD(p.x, p.z + e) - this.city.coastSD(p.x, p.z - e);
      const gl = Math.hypot(gx, gz) || 1;
      const k = -SEA_LIMIT - cs;
      p.x += (gx / gl) * k; p.z += (gz / gl) * k; pushed = true;
    }
    return pushed;
  }

  // lowest ceiling above y within the capsule footprint
  ceilingAt(x, z, y, r = 0.25) {
    let c0 = Infinity;
    const cols = this.query(x - r, z - r, x + r, z + r);
    for (const c of cols) {
      if (c.t === 2) continue;
      if (x < c.x0 - r * 0.5 || x > c.x1 + r * 0.5 || z < c.z0 - r * 0.5 || z > c.z1 + r * 0.5) continue;
      if (c.y0 > y && c.y0 < c0) c0 = c.y0;
    }
    return c0;
  }

  // ray cast for the camera; returns hit distance or maxD
  ray(ox, oy, oz, dx, dy, dz, maxD) {
    const ex = ox + dx * maxD, ez = oz + dz * maxD;
    const cols = this.query(Math.min(ox, ex) - 0.5, Math.min(oz, ez) - 0.5, Math.max(ox, ex) + 0.5, Math.max(oz, ez) + 0.5);
    let best = maxD;
    const cut = this.slabCut(ox, oz);
    for (const c of cols) {
      if (cut && c.m === 9) continue;
      if (c.t === 2 && c.r < 0.1) continue; // thin railings don't block the camera
      if (c.y1 - c.y0 < 0.3 && c.t !== 1) continue;
      const t = rayBox(ox, oy, oz, dx, dy, dz, c.x0, c.y0, c.z0, c.x1, c.t === 1 ? Math.max(c.y0, c.y1) : c.y1, c.z1);
      if (t >= 0 && t < best) best = t;
    }
    // ground plane
    const g = this.baseHeight(ox, oz);
    if (dy < -1e-4) { const t = (g + 0.05 - oy) / dy; if (t >= 0 && t < best) best = t; }
    return best;
  }
}

const SEA_LIMIT = 160; // how far out to sea one can swim
const SWIM = 1.25;     // feet below the surface when out of one's depth

// height of the shore band at coast distance cs (0 = waterline, W = inner edge)
export function shoreHeight(type, cs, W) {
  switch (type) {
    case 'beach':
      // promenade along the top, a low wall, then sand sloping into the water
      if (cs > W - 5) return CURB;
      return SEA.water + 0.05 + (cs / (W - 5)) * (-0.45 - SEA.water - 0.05);
    case 'rocks': return cs > W - 2 ? CURB : SEA.water + 0.3 + smooth(cs / (W - 2)) * (CURB - SEA.water - 0.3);
    case 'promenade': {
      // broad steps down to the water
      if (cs > PROM_STEPS.d0) return CURB;
      const k = Math.min(PROM_STEPS.n, Math.ceil((PROM_STEPS.d0 - cs) / PROM_STEPS.run));
      return CURB - k * PROM_STEPS.rise;
    }
    default: return CURB; // sea walls and quays: flat to the edge
  }
}
export const PROM_STEPS = { d0: 4.5, run: 0.65, rise: 0.4, n: 6 };

function clampv(v, a, b) { return v < a ? a : v > b ? b : v; }
function segClosest(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz || 1e-9;
  let t = ((px - ax) * dx + (pz - az) * dz) / l2;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return [ax + dx * t, az + dz * t];
}
function segDistSq(px, pz, ax, az, bx, bz) {
  const q = segClosest(px, pz, ax, az, bx, bz);
  return (px - q[0]) ** 2 + (pz - q[1]) ** 2;
}
function rayBox(ox, oy, oz, dx, dy, dz, x0, y0, z0, x1, y1, z1) {
  let tmin = -Infinity, tmax = Infinity;
  const ax = [[ox, dx, x0, x1], [oy, dy, y0, y1], [oz, dz, z0, z1]];
  for (const [o, d, a, b] of ax) {
    if (Math.abs(d) < 1e-9) { if (o < a || o > b) return -1; continue; }
    let t1 = (a - o) / d, t2 = (b - o) / d;
    if (t1 > t2) { const t = t1; t1 = t2; t2 = t; }
    if (t1 > tmin) tmin = t1;
    if (t2 < tmax) tmax = t2;
    if (tmin > tmax) return -1;
  }
  if (tmax < 0) return -1;
  return tmin < 0 ? 0 : tmin;
}
