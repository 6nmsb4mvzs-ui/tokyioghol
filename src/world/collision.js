// Collision world: axis-aligned boxes (t0), stair ramps (t1) and wall segments (t2)
// in a uniform grid. Static colliders stay forever, chunk colliders stream in/out.
// The terrain under the colliders comes from the graded city surface (terrain.js: streets,
// kerbed blocks, lot pads, the land off the grid and the mountains), the shore profile
// (sea walls, promenades, beaches, quays, rocks), river and canal beds, pond beds and the
// sea floor.
import { WORLD } from './data.js';
import { SEA, CURB } from './geo.js';
import { bridgeStep } from './banks.js';

const CELL = 8;
const GX0 = WORLD.x0 - 40, GZ0 = WORLD.z0 - 40;
const GNX = Math.ceil((WORLD.x1 - WORLD.x0 + 80) / CELL), GNZ = Math.ceil((WORLD.z1 - WORLD.z0 + 80) / CELL);
// sixteen ways round, the four along the axes first (most walls stand along them)
const DIRS = [0, 4, 8, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15].flatMap((k) => { const a = (k * Math.PI) / 8, q = (v) => Math.round(v * 1e6) / 1e6; return [q(Math.sin(a)), q(Math.cos(a))]; });
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export class Collision {
  constructor(city) {
    this.city = city;
    this.cells = new Array(GNX * GNZ);
    this.chunks = new Map();
    this.stamp = 1;
    this.tmp = [];
    this.decks = [];      // walkable structures over the water (piers, pontoons): { x0, z0, x1, z1 }
    // riding a train or bus with its doors shut: only that car's colliders exist (its floor,
    // walls and seats; no ground and no water below it), wherever it is going
    this.only = null;
    // (the driving camera looks past the cars round it)
    this.skipVeh = false;
    // (cars meet cars in traffic/crash.js, box against box)
    this.skipCars = false; this.hitCol = null;
    // Bodies: people and animals near the player, as upright cylinders (t2 capsules with both
    // ends at one point, a .body back to their owner). They move every frame, so they are not
    // in the grid: each system keeps its own list (registered once) and refreshes it in place.
    // Only the calls that opt in (withBodies: the player's feet, the driven car) collide with
    // them; navigation, the camera and the builders never see them.
    this.bodyLists = [];
    this.withBodies = false;
    this.hitBody = null;      // the last body a pushOut moved something out of
    // the ground itself as a wall for the body (the player's feet and board opt in): see bank()
    this.banks = false;
  }
  // Where the ground rises by more than a step within r of (x, z), it is a wall: the retaining
  // wall under a raised lot, a quay, a cutting. Returns how deep a body of that radius is in
  // it, with the way out in this.bx, this.bz (0: free, or the centre itself is inside).
  bank(x, z, feet, r, step) {
    const top = feet + Math.max(step, 0.5) + 0.02;
    let near = r;
    for (let k = 0; k < 16; k++) {
      const dx = DIRS[k * 2], dz = DIRS[k * 2 + 1];
      if (this.baseHeight(x + dx * near, z + dz * near, top) <= top) continue;
      let a = 0, b = near;
      for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (this.baseHeight(x + dx * m, z + dz * m, top) > top) b = m; else a = m; }
      if (b < near - 1e-3) { near = b; this.bx = -dx; this.bz = -dz; }
    }
    if (near >= r - 2e-3 || this.baseHeight(x, z, top) > top) return 0;
    return r - near;
  }
  addBodyList(list) { if (!this.bodyLists.includes(list)) this.bodyLists.push(list); }
  // the body overlapping a circle at (x, z), between heights y0 and y1 (null if none)
  bodyAt(x, z, r, y0, y1, skip = null) {
    for (const L of this.bodyLists) for (let i = 0; i < L.n; i++) {
      const c = L[i];
      if (c.body === skip || c.y1 <= y0 || c.y0 >= y1) continue;
      const R = c.r + r, dx = x - c.ax, dz = z - c.az;
      if (dx * dx + dz * dz < R * R) return c;
    }
    return null;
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
    if (this.cellar) { for (const c of this.cellar.cols) if (!(c.x1 < x0 || c.x0 > x1 || c.z1 < z0 || c.z0 > z1)) out.push(c); return out; }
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
        if (this.only !== null && c.veh !== this.only) continue;
        if (this.skipVeh && c.veh) continue;
        if (this.skipCars && c.car) continue;
        out.push(c);
      }
    }
    if (this.withBodies) for (const L of this.bodyLists) for (let i = 0; i < L.n; i++) {
      const c = L[i];
      if (c.x1 < x0 || c.x0 > x1 || c.z1 < z0 || c.z0 > z1) continue;
      out.push(c);
    }
    return out;
  }

  // street bridges over water, curved roads where they cross water, the Odaiba bridge
  onBridge(x, z) {
    for (const b of this.city.bridges) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return true;
    return this.city.wayCorridorSD(x, z) < 0;
  }
  // the block slabs open up over water, the shore band and curved roads
  slabCut(x, z) { return this.cellar ? false : this.city.slabCut(x, z); }

  // base terrain height (in deep water: where a swimmer's feet are); y: at which height one asks,
  // for there is no ground in the stairs and halls of the underground, only their own floors
  baseHeight(x, z, y) {
    if (this.only !== null) return -1e3;
    // (while the player is in a room of the story, there is nothing but that room: { y, cols })
    if (this.cellar) return this.cellar.y;
    const city = this.city;
    if (y !== undefined && city.metro && city.metro.open(x, z, y)) return -1e3;
    const pk = city.parks && city.parkAt(x, z); if (pk) return pk.map.y(x, z);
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
    if (cs < sh.W) {
      // the shore profile, raised with the terrain from its foot at the sea bed (as drawn)
      const y = shoreHeight(sh.name, cs, sh.W);
      // (its top gives way to a curved road that runs over it)
      if (y > CURB - 0.02 && city.wayCorridorSD(x, z) < 0 && city.wayAt(x, z)?.kind === 'road') {
        const o = city.waySD(x, z) < 0 ? null : city.terrain.find(x, z);
        return (city.waySD(x, z) < 0 || (o && o.kindT < 2) ? 0 : CURB) + city.terrain.s(x, z);
      }
      return y + city.terrain.s(x, z) * liftRamp(y);
    }
    // the footways of a street bridge, and the paved path along a river or canal where no
    // block or street carries it
    if (ws < 8 && city.onRiverPath(x, z, 0.15)) {
      const step = bridgeStep(city, x, z);
      if (step) return step + city.terrain.s(x, z);
      if (city.wayCorridorSD(x, z) >= 0 && !city.terrain.find(x, z)) return CURB + city.terrain.s(x, z);
    }
    // the pavements of a curved road over open ground (blocks carry them elsewhere)
    const wd = city.waySD(x, z);
    if (wd >= 0 && wd < 6 && city.wayCorridorSD(x, z) < 0) {
      const w = city.wayAt(x, z);
      if (w && w.kind === 'road' && !city.terrain.find(x, z)) return CURB + city.terrain.s(x, z);
    }
    // graded streets, kerbed blocks and lot pads (open over water, shore and curved roads)
    return city.terrain.groundY(x, z, this.slabCut(x, z));
  }
  bridgeDeck(x, z) {
    const w = this.city.wayAt(x, z);
    const h = this.city.terrain.s(x, z);
    if (w && w.kind === 'road' && this.city.waySD(x, z) > 0 && this.city.wayCorridorSD(x, z) < 0) return CURB + h;
    return h + bridgeStep(this.city, x, z);
  }
  // water surface at a point (null = dry land or a bridge / pier above it)
  waterLevel(x, z) {
    if (this.cellar || this.under) return null;
    if (this.only !== null) return null;
    const city = this.city;
    const pk = city.parks && city.parkAt(x, z); if (pk) return pk.over(x, z) ? null : pk.map.water(x, z);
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

  // underside of a ramp around (x,z) within r: stair flights are slabs th thick under the
  // slope (open underneath), other ramps are solid wedges down to their low end
  static bottom(c, x, z, r = 0) {
    const lo = Math.min(c.y0, c.y1);
    if (!c.th) return lo;
    const a = Collision.top(c, clampv(x - r, c.x0, c.x1), clampv(z - r, c.z0, c.z1));
    const b = Collision.top(c, clampv(x + r, c.x0, c.x1), clampv(z + r, c.z0, c.z1));
    return Math.max(lo, (a < b ? a : b) - c.th);
  }

  // highest walkable surface under the point at or below maxY
  groundAt(x, z, maxY, r = 0.18) {
    let g = this.baseHeight(x, z, maxY);
    this.gHit = null;   // the collider the ground is on (null: the terrain)
    const cols = this.query(x - r, z - r, x + r, z + r);
    const cut = this.slabCut(x, z);
    for (const c of cols) {
      if (c.t === 2) {
        if (c.y1 > maxY || c.body || c.soft) continue;
        const d = segDistSq(x, z, c.ax, c.az, c.bx, c.bz);
        if (d > (c.r + r) * (c.r + r)) continue;
        let top = c.y1;
        if (c.sl) { const ux = c.bx - c.ax, uz = c.bz - c.az; top = c.ga + (c.gb - c.ga) * clampv(((x - c.ax) * ux + (z - c.az) * uz) / (ux * ux + uz * uz || 1), 0, 1); if (top > maxY) continue; }
        if (top > g) { g = top; this.gHit = c; }
        continue;
      }
      if (x < c.x0 - r || x > c.x1 + r || z < c.z0 - r || z > c.z1 + r) continue;
      if (cut && c.m === 9) continue;
      let top;
      if (c.t === 1) top = Collision.top(c, clampv(x, c.x0, c.x1), clampv(z, c.z0, c.z1));
      else top = c.y1;
      if (top <= maxY && top > g) { g = top; this.gHit = c; }
    }
    return g;
  }

  // Resolve a vertical capsule (feet y, height h, radius r). Mutates p (x,z). Returns true if pushed.
  // this.depth is left at the deepest penetration that could not be resolved (0 when free): in a
  // gap narrower than the capsule two colliders push it back and forth, and the caller then
  // rejects the move instead of letting the player jitter or squeeze through.
  pushOut(p, feet, h, r, step) {
    let pushed = false;
    const cut = this.slabCut(p.x, p.z);
    for (let iter = 0; iter < 4; iter++) {
      const cols = this.query(p.x - r - 0.1, p.z - r - 0.1, p.x + r + 0.1, p.z + r + 0.1);
      let any = false;
      for (const c of cols) {
        if (c.t === 2) {
          if (c.y1 <= feet + (c.body ? 0.02 : step) || c.y0 >= feet + h) continue;
          const q = segClosest(p.x, p.z, c.ax, c.az, c.bx, c.bz);
          const dx = p.x - q[0], dz = p.z - q[1];
          const d = Math.hypot(dx, dz), R = r + c.r;
          if (d < R && d > 1e-6) { p.x = q[0] + (dx / d) * R; p.z = q[1] + (dz / d) * R; any = true; this.hitCol = c; if (c.body) this.hitBody = c.body; }
          continue;
        }
        if (cut && c.m === 9) continue;
        const cx = clampv(p.x, c.x0, c.x1), cz = clampv(p.z, c.z0, c.z1);
        // a ramp stops the player only where its slope is well above the feet (and, for a
        // stair flight overhead, where its underside comes down to head height)
        const top = c.t === 1 ? Collision.top(c, cx, cz) : c.y1;
        const bot = c.t === 1 ? Collision.bottom(c, p.x, p.z, r) : c.y0;
        if (top <= feet + step || bot >= feet + h) continue;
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
        any = true; this.hitCol = c;
      }
      if (this.banks) {
        const k = this.bank(p.x, p.z, feet, r, step);
        if (k > 0) { p.x += this.bx * k; p.z += this.bz * k; any = true; }
      }
      if (!any) break;
      pushed = true;
    }
    this.depth = pushed ? this.penetration(p, feet, h, r, step, cut) : 0;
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

  // deepest overlap of the capsule with any solid collider (0 when free)
  penetration(p, feet, h, r, step, cut = this.slabCut(p.x, p.z)) {
    let worst = 0;
    for (const c of this.query(p.x - r, p.z - r, p.x + r, p.z + r)) {
      if (c.t === 2) {
        if (c.y1 <= feet + (c.body ? 0.02 : step) || c.y0 >= feet + h) continue;
        const q = segClosest(p.x, p.z, c.ax, c.az, c.bx, c.bz);
        const k = r + c.r - Math.hypot(p.x - q[0], p.z - q[1]);
        if (k > worst) worst = k;
        continue;
      }
      if (cut && c.m === 9) continue;
      const cx = clampv(p.x, c.x0, c.x1), cz = clampv(p.z, c.z0, c.z1);
      const top = c.t === 1 ? Collision.top(c, cx, cz) : c.y1;
      const bot = c.t === 1 ? Collision.bottom(c, p.x, p.z, r) : c.y0;
      if (top <= feet + step || bot >= feet + h) continue;
      const k = r - Math.hypot(p.x - cx, p.z - cz);
      if (k > worst) worst = k;
    }
    if (this.banks) worst = Math.max(worst, this.bank(p.x, p.z, feet, r, step));
    return worst;
  }

  // lowest ceiling above y within the capsule footprint
  ceilingAt(x, z, y, r = 0.25) {
    let c0 = Infinity;
    const cols = this.query(x - r, z - r, x + r, z + r);
    for (const c of cols) {
      if (c.t === 2) continue;
      if (x < c.x0 - r * 0.5 || x > c.x1 + r * 0.5 || z < c.z0 - r * 0.5 || z > c.z1 + r * 0.5) continue;
      const b = c.t === 1 ? Collision.bottom(c, x, z, r * 0.5) : c.y0;
      if (b > y && b < c0) c0 = b;
    }
    return c0;
  }

  // ray cast (camera, tests): distance to the first solid along a unit direction, or maxD
  ray(ox, oy, oz, dx, dy, dz, maxD) { return this.cast(ox, oy, oz, dx, dy, dz, maxD, 0); }

  // Swept sphere of radius r from o along the unit direction d: how far it travels before
  // touching solid geometry (maxD if nothing). Anything already closer to o than r shrinks
  // the sphere for that shape (the camera is beside a wall, not behind it), shapes containing
  // o are ignored, and poles, thin rails and low clutter don't count, so the camera doesn't
  // pump in and out as it sweeps past them.
  cast(ox, oy, oz, dx, dy, dz, maxD, r = 0) {
    const ex = ox + dx * maxD, ez = oz + dz * maxD, m = r + 0.6;
    const cols = this.query(Math.min(ox, ex) - m, Math.min(oz, ez) - m, Math.max(ox, ex) + m, Math.max(oz, ez) + m);
    let best = maxD;
    const cut = this.slabCut(ox, oz);
    for (const c of cols) {
      if ((cut && c.m === 9) || camSkip(c) || (this.vehOff && c.veh)) continue;
      const d0 = shapeDist(c, ox, oy, oz);
      if (d0 <= 0) continue;
      const t = shapeHit(c, ox, oy, oz, dx, dy, dz, Math.min(r, d0 - 0.02));
      if (t >= 0 && t < best) best = t;
    }
    // ground under the start (the camera keeps its radius above it)
    const gy = this.baseHeight(ox, oz, oy) + Math.max(r, 0.05);
    if (dy < -1e-4 && oy > gy) { const t = (gy - oy) / dy; if (t < best) best = t; }
    // rising ground further along: a retaining wall, a bank, the lot above it (looked for a
    // radius ahead and to both sides, so the sphere stays clear of its face)
    const h = Math.hypot(dx, dz);
    if (this.only === null && h > 0.05 && oy > gy - r) {
      const ux = dx / h, uz = dz / h, q = Math.max(r, 0.05), lift = Math.min(q, 0.12);
      const hit = (t) => {
        const x = ox + dx * t, z = oz + dz * t, y = oy + dy * t - lift;
        return this.baseHeight(x + ux * q, z + uz * q, y) > y || (r > 0 && (this.baseHeight(x - uz * q, z + ux * q, y) > y || this.baseHeight(x + uz * q, z - ux * q, y) > y));
      };
      if (!hit(0)) for (let t = 0, u; t < best; t = u) {
        u = Math.min(best, t + 0.22);
        if (!hit(u)) continue;
        let a = t, b = u;
        for (let i = 0; i < 4; i++) { const m = (a + b) / 2; if (hit(m)) b = m; else a = m; }
        best = a;
        break;
      } else {
        // (already beside it: only what stands in the way of the centre counts)
        for (let t = 0; t <= best; t += 0.1) if (this.baseHeight(ox + dx * t, oz + dz * t, oy + dy * t) > oy + dy * t) { best = Math.max(0, t - 0.1 - q); break; }
      }
    }
    return best;
  }

  // free space around a point (up to maxR): distance to the nearest solid the camera minds
  // is a pole, a post or a trunk (what cast leaves out) in the way
  pole(ox, oy, oz, dx, dy, dz, L) {
    const ex = ox + dx * L, ez = oz + dz * L;
    for (const c of this.query(Math.min(ox, ex) - 0.5, Math.min(oz, ez) - 0.5, Math.max(ox, ex) + 0.5, Math.max(oz, ez) + 0.5)) {
      if (c.body || c.y1 - c.y0 < 0.9 || !camSkip(c)) continue; const t = shapeHit(c, ox, oy, oz, dx, dy, dz, 0.03); if (t >= 0 && t < L) return true;
    }
    return false;
  }
  clearance(x, y, z, maxR) {
    let best = Math.min(maxR, Math.max(0, y - this.baseHeight(x, z, y)));
    const cut = this.slabCut(x, z);
    for (const c of this.query(x - maxR, z - maxR, x + maxR, z + maxR)) {
      if ((cut && c.m === 9) || camSkip(c)) continue;
      const d = shapeDist(c, x, y, z);
      if (d < best) best = Math.max(0, d);
    }
    // (and to the ground where it stands higher than the point: a retaining wall)
    if (this.only === null) for (let k = 0; k < 8; k++) {
      const ax = DIRS[k * 2], az = DIRS[k * 2 + 1];
      if (this.baseHeight(x + ax * best, z + az * best, y) <= y) continue;
      let a = 0, b = best;
      for (let i = 0; i < 4; i++) { const m = (a + b) / 2; if (this.baseHeight(x + ax * m, z + az * m, y) > y) b = m; else a = m; }
      best = a;
    }
    return best;
  }
}

// a body list: entries reused in place, the first n in use
export function bodyList() { const L = []; L.n = 0; return L; }
// put the next body of list L at (x, z): an upright cylinder of radius r from y0 to y1
export function pushBody(L, owner, x, z, r, y0, y1) {
  const c = L[L.n] || (L[L.n] = { t: 2, m: 0, body: null, ax: 0, az: 0, bx: 0, bz: 0, r: 0, y0: 0, y1: 0, x0: 0, x1: 0, z0: 0, z1: 0 });
  L.n++;
  c.body = owner; c.ax = c.bx = x; c.az = c.bz = z; c.r = r; c.y0 = y0; c.y1 = y1;
  c.x0 = x - r; c.x1 = x + r; c.z0 = z - r; c.z1 = z + r;
  return c;
}

// the builders' terrain lift fades out below street level down to the sea bed
function liftRamp(y) { return y >= 0 ? 1 : y <= -3.6 ? 0 : 1 + y / 3.6; }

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
// closest point on a segment (shared result array: read it before the next call)
const _q = [0, 0];
function segClosest(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz || 1e-9;
  let t = ((px - ax) * dx + (pz - az) * dz) / l2;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  _q[0] = ax + dx * t; _q[1] = az + dz * t;
  return _q;
}
function segDistSq(px, pz, ax, az, bx, bz) {
  const q = segClosest(px, pz, ax, az, bx, bz);
  return (px - q[0]) ** 2 + (pz - q[1]) ** 2;
}
// what the camera ignores: thin rails, poles and trunks, curbs and low clutter, posts and
// bollards (they only flicker past; pulling the camera in for each would make it pump)
function camSkip(c) {
  if (c.body) return true;
  if (c.t === 2) return c.r < 0.1 || (c.r < 0.35 && Math.hypot(c.bx - c.ax, c.bz - c.az) < 0.3);
  if (c.t === 0) return c.y1 - c.y0 < 0.3 || (c.x1 - c.x0 < 0.45 && c.z1 - c.z0 < 0.45);
  return false;
}
// ramp top as a plane y = a + kx x + kz z (cached on the collider)
function rampPlane(c) {
  if (c._kx !== undefined) return c;
  const dy = c.y1 - c.y0;
  let kx = 0, kz = 0, a;
  switch (c.d) {
    case 0: kx = dy / (c.x1 - c.x0); a = c.y0 - kx * c.x0; break;
    case 1: kx = -dy / (c.x1 - c.x0); a = c.y0 - kx * c.x1; break;
    case 2: kz = dy / (c.z1 - c.z0); a = c.y0 - kz * c.z0; break;
    default: kz = -dy / (c.z1 - c.z0); a = c.y0 - kz * c.z1;
  }
  c._kx = kx; c._kz = kz; c._a = a; c._n = Math.sqrt(1 + kx * kx + kz * kz);
  return c;
}
// lower bound of the distance from a point to a collider (<= 0: inside)
function shapeDist(c, x, y, z) {
  if (c.t === 2) {
    const dxz = Math.sqrt(segDistSq(x, z, c.ax, c.az, c.bx, c.bz)) - c.r;
    const dyy = y < c.y0 ? c.y0 - y : y > c.y1 ? y - c.y1 : 0;
    if (dxz <= 0 && dyy <= 0) return 0;
    return Math.hypot(Math.max(0, dxz), dyy);
  }
  const ex = x < c.x0 ? c.x0 - x : x > c.x1 ? x - c.x1 : 0;
  const ez = z < c.z0 ? c.z0 - z : z > c.z1 ? z - c.z1 : 0;
  let y0 = c.y0, y1 = c.y1;
  if (c.t === 1) { y0 = Math.min(c.y0, c.y1); y1 = Math.max(c.y0, c.y1); }
  const ey = y < y0 ? y0 - y : y > y1 ? y - y1 : 0;
  let d = Math.sqrt(ex * ex + ey * ey + ez * ez);
  if (c.t === 1) {
    // above the slope or below a stair flight's underside
    rampPlane(c);
    const f = (y - (c._a + c._kx * x + c._kz * z)) / c._n;
    if (f > d) d = f;
    if (c.th && -f - c.th > d) d = -f - c.th;
  }
  return d;
}
// entry distance of a ray into a collider grown by r (-1: missed or started inside)
function shapeHit(c, ox, oy, oz, dx, dy, dz, r) {
  if (c.t === 2) {
    if (!capsuleHit2(ox, oz, dx, dz, c.ax, c.az, c.bx, c.bz, c.r + r)) return -1;
    let t0 = SPAN[0], t1 = SPAN[1];
    const y0 = c.y0 - r, y1 = c.y1 + r;
    if (Math.abs(dy) < 1e-9) { if (oy < y0 || oy > y1) return -1; }
    else {
      let a = (y0 - oy) / dy, b = (y1 - oy) / dy;
      if (a > b) { const t = a; a = b; b = t; }
      if (a > t0) t0 = a;
      if (b < t1) t1 = b;
    }
    return t0 <= t1 && t0 >= 0 ? t0 : -1;
  }
  if (c.t === 0) return rayBox(ox, oy, oz, dx, dy, dz, c.x0 - r, c.y0 - r, c.z0 - r, c.x1 + r, c.y1 + r, c.z1 + r, true);
  // ramp: the box clipped by the slope (and, for a flight, the parallel underside)
  const lo = Math.min(c.y0, c.y1), hi = Math.max(c.y0, c.y1);
  if (!rayBoxSpan(ox, oy, oz, dx, dy, dz, c.x0 - r, lo - r, c.z0 - r, c.x1 + r, hi + r, c.z1 + r)) return -1;
  let t0 = SPAN[0], t1 = SPAN[1];
  rampPlane(c);
  const g0 = oy - (c._a + c._kx * ox + c._kz * oz), gd = dy - c._kx * dx - c._kz * dz, rn = r * c._n;
  // y - top <= rn
  if (Math.abs(gd) < 1e-9) { if (g0 > rn) return -1; }
  else if (gd > 0) t1 = Math.min(t1, (rn - g0) / gd);
  else t0 = Math.max(t0, (rn - g0) / gd);
  // y - top >= -(th + rn)
  if (c.th) {
    const lim = -(c.th + rn);
    if (Math.abs(gd) < 1e-9) { if (g0 < lim) return -1; }
    else if (gd > 0) t0 = Math.max(t0, (lim - g0) / gd);
    else t1 = Math.min(t1, (lim - g0) / gd);
  }
  return t0 <= t1 && t0 >= 0 ? t0 : -1;
}
// Allocation-free span results: SPAN[0..1] = entry / exit distance along the ray.
const SPAN = [0, 0];
// 2D ray (xz part of the 3D direction) against a capsule of radius R: entry/exit into SPAN
function capsuleHit2(ox, oz, dx, dz, ax, az, bx, bz, R) {
  let tin = Infinity, tout = -Infinity;
  const A = dx * dx + dz * dz;
  for (let k = 0; k < 2; k++) {
    const px = ox - (k ? bx : ax), pz = oz - (k ? bz : az);
    const B = px * dx + pz * dz, C = px * px + pz * pz - R * R;
    if (A < 1e-12) { if (C <= 0) { tin = -Infinity; tout = Infinity; } continue; }
    const disc = B * B - A * C;
    if (disc < 0) continue;
    const q = Math.sqrt(disc);
    const u = (-B - q) / A, v = (-B + q) / A;
    if (u < tin) tin = u;
    if (v > tout) tout = v;
  }
  // the rectangle between the end circles
  const sx = bx - ax, sz = bz - az, L = Math.hypot(sx, sz);
  if (L > 1e-6) {
    const ux = sx / L, uz = sz / L;
    const pu = (ox - ax) * ux + (oz - az) * uz, pv = -(ox - ax) * uz + (oz - az) * ux;
    const du = dx * ux + dz * uz, dv = -dx * uz + dz * ux;
    let a0 = -Infinity, a1 = Infinity, ok = true;
    for (let k = 0; k < 2; k++) {
      const o = k ? pv : pu, d = k ? dv : du, lo = k ? -R : 0, hi = k ? R : L;
      if (Math.abs(d) < 1e-12) { if (o < lo || o > hi) ok = false; continue; }
      let u = (lo - o) / d, v = (hi - o) / d;
      if (u > v) { const t = u; u = v; v = t; }
      if (u > a0) a0 = u;
      if (v < a1) a1 = v;
    }
    if (ok && a0 <= a1) { if (a0 < tin) tin = a0; if (a1 > tout) tout = a1; }
  }
  if (tin > tout) return false;
  SPAN[0] = tin; SPAN[1] = tout;
  return true;
}
function axisSpan(o, d, a, b) {
  if (Math.abs(d) < 1e-9) return o >= a && o <= b;
  let t1 = (a - o) / d, t2 = (b - o) / d;
  if (t1 > t2) { const t = t1; t1 = t2; t2 = t; }
  if (t1 > SPAN[0]) SPAN[0] = t1;
  if (t2 < SPAN[1]) SPAN[1] = t2;
  return SPAN[0] <= SPAN[1];
}
function rayBoxSpan(ox, oy, oz, dx, dy, dz, x0, y0, z0, x1, y1, z1) {
  SPAN[0] = -Infinity; SPAN[1] = Infinity;
  return axisSpan(ox, dx, x0, x1) && axisSpan(oy, dy, y0, y1) && axisSpan(oz, dz, z0, z1);
}
function rayBox(ox, oy, oz, dx, dy, dz, x0, y0, z0, x1, y1, z1, strict = false) {
  if (!rayBoxSpan(ox, oy, oz, dx, dy, dz, x0, y0, z0, x1, y1, z1) || SPAN[1] < 0) return -1;
  if (SPAN[0] < 0) return strict ? -1 : 0;
  return SPAN[0];
}
