// Terrain: the island's relief and the graded surface of the city.
//
// Natural height N(x, z): gentle hills in the residential districts and the suburbs, flatter
// ground in the commercial centres, the industrial zones, the harbour and the parks, scarps
// where old neighbourhoods climb steep streets, valleys along the rivers and the railway,
// raised sea walls and rocky shores, and mountains at the island's edges (the wild zone: no
// streets or buildings there, only forest and rock).
//
// Graded surface: every junction takes the natural height, limited so that no street is
// steeper than its kind allows (avenues 6 %, streets 9 %, lanes 13 %, alleys 18 %); streets
// run straight between junctions; a block's ground is a Coons patch spanned by its four
// streets (so pavements and yards meet the kerbs exactly); every lot is a flat pad, as high as
// the highest point of its street frontage: buildings never stand on a slope, and the pads
// meet lower and higher ground with retaining walls. Ground off the street grid (shore strips,
// the land below the mountains) blends from the nearest graded height into the natural relief.
import { valueNoise, fbm, clamp, smoothstep } from '../core/rng.js';
import { FIELD, LOOP, SHORE_BY_ID, wayCorridorSD } from './geo.js';

const X0 = FIELD.x0, Z0 = FIELD.z0, WX = FIELD.w, WZ = FIELD.h;
const CURB_T = 0.14;
const C8 = 8;   // natural relief raster
const C4 = 4;   // surface raster for ground off the street grid

// hill amplitude (m) by district type
export const HILL_AMP = {
  residential: 17, suburb: 19, alt: 12, oldtown: 10, shotengai: 8, mixed: 8, upscale: 5, seaside: 3,
  office: 3, entertainment: 2, neon: 1.5, towers: 1.5, industrial: 0.4, harbor: 0, port: 0, park: 0,
};
// steepest grade per street kind
export const MAX_GRADE = { arterial: 0.06, street: 0.09, lane: 0.13, alley: 0.18 };
// the top of the shore by shore type: raised sea walls and rocky banks
const COAST_H = { seawall: 1.6, rocks: 3.2, promenade: 0, beach: 0, quay: 0 };
const ROCKY = { rocks: 1, seawall: 0.7, promenade: 0.25, beach: 0, quay: 0 };
// Mountains along the edges: centre, radii, orientation (rad), peak height (m)
export const MASSIFS = [
  { id: 'hayama', x: -1010, z: 1350, rx: 390, rz: 225, ang: 0.12, peak: 150 },
  { id: 'hayamaW', x: -1255, z: 1215, rx: 235, rz: 185, ang: 0.7, peak: 105 },
  { id: 'kitayama', x: -1410, z: -1060, rx: 195, rz: 320, ang: -0.28, peak: 132 },
  { id: 'kitayamaN', x: -1260, z: -1330, rx: 170, rz: 120, ang: 0.4, peak: 70 },
  { id: 'misaki', x: -1545, z: -105, rx: 140, rz: 195, ang: 0.05, peak: 62 },
  { id: 'kitamisaki', x: 1110, z: -1400, rx: 145, rz: 110, ang: 0.45, peak: 56 },
  { id: 'takanawa', x: -15, z: 1480, rx: 140, rz: 85, ang: -0.2, peak: 38 },
];
// Scarps: a soft step `h` metres high across the segment a-b (higher on its left), `w` wide
const SCARPS = [
  { ax: -140, az: 560, bx: 90, bz: 770, h: 10, w: 32 },     // Azabu
  { ax: 290, az: -680, bx: 250, bz: -900, h: 10, w: 28 },    // Hongō plateau edge
  { ax: 40, az: -1100, bx: 210, bz: -950, h: 8, w: 26 },     // Yanaka
  { ax: 40, az: -730, bx: -210, bz: -720, h: 7, w: 30 },     // Kagurazaka
  { ax: -520, az: 880, bx: -770, bz: 860, h: 9, w: 30 },     // Naka-Meguro
  { ax: -520, az: 1010, bx: -710, bz: 990, h: 8, w: 30 },    // Gotanda
  { ax: -920, az: 320, bx: -1090, bz: 300, h: 7, w: 26 },    // Shimokitazawa
  { ax: -780, az: -1250, bx: -1010, bz: -1215, h: 12, w: 34 }, // Akabane plateau
];
export const WILD_H = 10;   // mountains higher than this keep no streets

// ------------------------------------------------------------------ rasters
class Grid {
  constructor(cs, fill = 0) {
    this.cs = cs;
    this.nx = Math.ceil(WX / cs) + 1;
    this.nz = Math.ceil(WZ / cs) + 1;
    this.a = new Float32Array(this.nx * this.nz).fill(fill);
  }
  // samples sit on the grid points X0 + i * cs
  x(i) { return X0 + i * this.cs; }
  z(j) { return Z0 + j * this.cs; }
  sample(x, z) {
    let u = (x - X0) / this.cs, v = (z - Z0) / this.cs;
    const nx = this.nx, nz = this.nz;
    u = u < 0 ? 0 : u > nx - 1.001 ? nx - 1.001 : u;
    v = v < 0 ? 0 : v > nz - 1.001 ? nz - 1.001 : v;
    const i = u | 0, j = v | 0, fu = u - i, fv = v - j, k = j * nx + i, a = this.a;
    return (a[k] * (1 - fu) + a[k + 1] * fu) * (1 - fv) + (a[k + nx] * (1 - fu) + a[k + nx + 1] * fu) * fv;
  }
}

// Chamfer distance transform: distance (m) from every sample to the nearest seed. With `val`,
// also carries the value of that nearest seed (out).
function distanceField(g, seed, val = null, out = null) {
  const { nx, nz, cs } = g;
  const INF = 1e9, D1 = cs, D2 = cs * Math.SQRT2;
  const d = new Float32Array(nx * nz);
  for (let k = 0; k < d.length; k++) { d[k] = seed[k] ? 0 : INF; if (out) out[k] = seed[k] ? val[k] : 0; }
  const relax = (k, q, c) => { if (d[q] + c < d[k]) { d[k] = d[q] + c; if (out) out[k] = out[q]; } };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i;
    if (i > 0) relax(k, k - 1, D1);
    if (j > 0) {
      relax(k, k - nx, D1);
      if (i > 0) relax(k, k - nx - 1, D2);
      if (i < nx - 1) relax(k, k - nx + 1, D2);
    }
  }
  for (let j = nz - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) {
    const k = j * nx + i;
    if (i < nx - 1) relax(k, k + 1, D1);
    if (j < nz - 1) {
      relax(k, k + nx, D1);
      if (i < nx - 1) relax(k, k + nx + 1, D2);
      if (i > 0) relax(k, k + nx - 1, D2);
    }
  }
  return d;
}

function boxBlur(g, r, passes = 2) {
  const { nx, nz } = g;
  let a = g.a, b = new Float32Array(a.length);
  for (let p = 0; p < passes; p++) {
    for (let j = 0; j < nz; j++) {
      let s = 0, n = 0;
      for (let i = -r; i <= r; i++) if (i >= 0 && i < nx) { s += a[j * nx + i]; n++; }
      for (let i = 0; i < nx; i++) {
        b[j * nx + i] = s / n;
        const o = i - r, q = i + r + 1;
        if (o >= 0) { s -= a[j * nx + o]; n--; }
        if (q < nx) { s += a[j * nx + q]; n++; }
      }
    }
    for (let i = 0; i < nx; i++) {
      let s = 0, n = 0;
      for (let j = -r; j <= r; j++) if (j >= 0 && j < nz) { s += b[j * nx + i]; n++; }
      for (let j = 0; j < nz; j++) {
        a[j * nx + i] = s / n;
        const o = j - r, q = j + r + 1;
        if (o >= 0) { s -= b[o * nx + i]; n--; }
        if (q < nz) { s += b[q * nx + i]; n++; }
      }
    }
  }
  g.a = a;
}

// distance to the loop line's rounded rectangle
function loopDist(x, z) {
  const cx = (LOOP.xw + LOOP.xe) / 2, cz = (LOOP.zn + LOOP.zs) / 2;
  const hx = (LOOP.xe - LOOP.xw) / 2, hz = (LOOP.zs - LOOP.zn) / 2, R = LOOP.R;
  const qx = Math.abs(x - cx) - hx + R, qz = Math.abs(z - cz) - hz + R;
  const d = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - R;
  return Math.abs(d);
}

// one massif: ridged, rugged dome
export function massifHeight(m, x, z) {
  const dx = x - m.x, dz = z - m.z, c = Math.cos(m.ang), s = Math.sin(m.ang);
  const u = (dx * c + dz * s) / m.rx, v = (-dx * s + dz * c) / m.rz;
  const t2 = u * u + v * v;
  if (t2 >= 1) return 0;
  const f = (1 - t2) * (1 - t2);
  const r1 = 1 - Math.abs(2 * valueNoise(x / 110 + 7.1, z / 110 - 3.3, 901) - 1);
  const r2 = 1 - Math.abs(2 * valueNoise(x / 47 - 1.7, z / 47 + 9.2, 907) - 1);
  const rough = fbm(x / 23, z / 23, 3, 911) - 0.5;
  return m.peak * f * (0.62 + 0.3 * r1 + 0.12 * r2) + rough * 6 * Math.min(1, f * 4);
}

function rawMountains(x, z) {
  let h = 0;
  for (const m of MASSIFS) h += massifHeight(m, x, z);
  return h;
}

function scarpHeight(x, z) {
  let h = 0;
  for (const s of SCARPS) {
    const dx = s.bx - s.ax, dz = s.bz - s.az, L = Math.hypot(dx, dz);
    const tx = dx / L, tz = dz / L;
    const px = x - s.ax, pz = z - s.az;
    const along = px * tx + pz * tz, across = px * -tz + pz * tx;
    const fade = smoothstep(-90, 10, along) * (1 - smoothstep(L - 10, L + 90, along));
    if (fade <= 0) continue;
    // wobble the scarp line a little
    const wob = (valueNoise(along / 60, s.h, 917) - 0.5) * 24;
    h += s.h * smoothstep(-s.w, s.w, across + wob) * fade;
  }
  return h;
}

// ------------------------------------------------------------------ natural relief
// Needs the geography and districts (before the street plan is fitted to the land).
export function buildNatural(city) {
  const geo = city.geo;
  const g = new Grid(C8);
  const { nx, nz } = g, n = nx * nz;
  const sea = new Uint8Array(n), water = new Uint8Array(n), elev = new Uint8Array(n), ground = new Uint8Array(n), coastT = new Uint8Array(n);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = g.x(i), z = g.z(j);
    const cs = city.coastSD(x, z);
    sea[k] = cs < 0 ? 1 : 0;
    water[k] = city.waterSD(x, z) < 0 ? 1 : 0;
    if (cs < 115) coastT[k] = city.shoreAt(x, z) ? Object.keys(COAST_H).indexOf(city.shoreAt(x, z).name) + 1 : 0;
  }
  // railway corridors
  const stamp = (arr, pts, r) => {
    for (let q = 0; q < pts.length - 1; q++) {
      const a = pts[q], b = pts[q + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let t = 0; t <= L; t += C8 / 2) {
        const x = a[0] + (b[0] - a[0]) * t / L, z = a[1] + (b[1] - a[1]) * t / L;
        const i0 = Math.max(0, Math.floor((x - r - X0) / C8)), i1 = Math.min(nx - 1, Math.ceil((x + r - X0) / C8));
        const j0 = Math.max(0, Math.floor((z - r - Z0) / C8)), j1 = Math.min(nz - 1, Math.ceil((z + r - Z0) / C8));
        for (let jj = j0; jj <= j1; jj++) for (let ii = i0; ii <= i1; ii++) if (Math.hypot(g.x(ii) - x, g.z(jj) - z) <= r) arr[jj * nx + ii] = 1;
      }
    }
  };
  for (const l of geo.rails) {
    if (l.kind === 'loop') continue;
    stamp(l.kind === 'elevated' ? elev : ground, l.pts, (l.half || 5) + 2);
  }
  const dSea = distanceField(g, sea), dWater = distanceField(g, water), dElev = distanceField(g, elev), dGround = distanceField(g, ground);
  // district amplitude, blurred so neighbouring districts blend over ~150 m
  const amp = new Grid(C8);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) amp.a[j * nx + i] = HILL_AMP[city.districtAt(g.x(i), g.z(j)).type] ?? 6;
  boxBlur(amp, 10, 2);
  // shore top height, spread along and a little inland
  const ch = new Grid(C8);
  const CK = Object.keys(COAST_H);
  for (let k = 0; k < n; k++) ch.a[k] = coastT[k] ? COAST_H[CK[coastT[k] - 1]] : 0;
  boxBlur(ch, 4, 2);
  const rk = new Grid(C8);
  for (let k = 0; k < n; k++) rk.a[k] = coastT[k] ? ROCKY[CK[coastT[k] - 1]] : 0;
  boxBlur(rk, 4, 1);
  const parks = SPECIAL_RECTS(city);
  const islets = Object.values(city.geo.islets || {});
  const N = g.a, M = new Float32Array(n);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = g.x(i), z = g.z(j);
    // urban hills
    const b = fbm(x / 390 + 3.7, z / 390 - 1.9, 3, 431);
    const t = clamp((b - 0.3) / 0.42, 0, 1);
    let hill = amp.a[k] * t * t * (3 - 2 * t) + scarpHeight(x, z) * Math.min(1, amp.a[k] / 6);
    let pd = 1e9;
    for (const r of parks) pd = Math.min(pd, Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1)));
    const mask = smoothstep(35, 170, loopDist(x, z)) * smoothstep(22, 130, dElev[k]) * smoothstep(18, 150, dGround[k])
      * smoothstep(12, 150, dWater[k]) * smoothstep(30, 190, pd);
    hill *= mask;
    // the shore: raised walls and rocky banks, blending inland into the hills
    const dc = dSea[k];
    const mc = smoothstep(14, 125, dc);
    let h = ch.a[k] * (1 - mc) + hill * mc;
    // mountains: down to the sea as cliffs on rocky shores, held back behind beaches
    let m = rawMountains(x, z);
    if (m > 0) {
      const km = Math.max(smoothstep(30, 140, dc), rk.a[k]);
      m *= km * smoothstep(10, 90, dWater[k]) * smoothstep(20, 120, Math.min(dElev[k], dGround[k], loopDist(x, z)));
      m *= smoothstep(14, 70, city.waySD(x, z) < 39 ? city.waySD(x, z) : 70);
      if (dc < 60) m = Math.min(m, 18 + dc * 1.1);
    }
    M[k] = m;
    h += m;
    // the artificial island and the islets stay at street level
    if (x > 1400 || islets.some((c) => Math.hypot(x - c.x, z - c.z) < c.r + 130)) h = 0;
    N[k] = h;
  }
  const mg = new Grid(C8);
  mg.a = M;
  // wild zone: mountain land too high for streets
  const wild = new Uint8Array(n), tame = new Uint8Array(n);
  for (let k = 0; k < n; k++) { wild[k] = !sea[k] && M[k] > WILD_H ? 1 : 0; tame[k] = wild[k] ? 0 : 1; }
  const dOut = distanceField(g, wild), dIn = distanceField(g, tame);
  const wsd = new Grid(C8);
  for (let k = 0; k < n; k++) wsd.a[k] = wild[k] ? -dIn[k] : Math.min(dOut[k], 999);
  const T = {
    nat: g, mount: mg, wildG: wsd,
    N: (x, z) => g.sample(x, z),
    M: (x, z) => mg.sample(x, z),
    wildSD: (x, z) => wsd.sample(x, z),
  };
  city.terrain = T;
  return T;
}

// the landmark parks and temple grounds stay flat (their rects, by the avenue centre lines)
function SPECIAL_RECTS(city) {
  return city.specialRects || [];
}

// ------------------------------------------------------------------ grading
// After the street graph exists: junction heights, street profiles, block patches, lot pads,
// the off-grid ground raster and the surface queries.
export function gradeCity(city) {
  const T = city.terrain;
  const nodes = city.nodes, edges = city.edges;
  // --- junctions
  const pinned = new Uint8Array(nodes.length);
  const rects = SPECIAL_RECTS(city);
  for (const nd of nodes) {
    nd.h = T.N(nd.x, nd.z);
    for (const r of rects) if (nd.x > r.x0 - 14 && nd.x < r.x1 + 14 && nd.z > r.z0 - 14 && nd.z < r.z1 + 14) { nd.h = 0; pinned[nd.id] = 1; }
    if (nd.roads.some((r) => r.seaBridge)) { nd.h = 0; pinned[nd.id] = 1; }
  }
  // Junctions by a river stay at the level of its banks: where a street is too steep the
  // hill behind gives way, not the bank (else the river runs between walls metres high).
  for (const nd of nodes) {
    const w = city.waterAt(nd.x, nd.z);
    nd.give = pinned[nd.id] ? 0 : w && w.walk ? 0.03 + 0.97 * smoothstep(12, 70, city.waterSD(nd.x, nd.z)) : 1;
  }
  const links = [];     // what limits the heights: { A, B, maxd }
  const bridged = new Set(city.bridges.map((b) => b.road));
  for (const e of edges) {
    const r = e.road;
    const ax = r.axis === 'x';
    const lo = (ax ? e.a.x < e.b.x : e.a.z < e.b.z) ? e.a : e.b, hi = lo === e.a ? e.b : e.a;
    e.lo = lo; e.hi = hi;
    e.s0 = ax ? lo.x + lo.wx / 2 : lo.z + lo.wz / 2;
    e.s1 = ax ? hi.x - hi.wx / 2 : hi.z - hi.wz / 2;
    let g = MAX_GRADE[r.kind] || 0.1;
    // hilly districts: steeper zaka, and alleys up a steep slope become stairways (kaidan).
    // Alleys carry no traffic, so a stair street only changes who can use it on foot.
    const L = Math.max(1, e.s1 - e.s0), nat = Math.abs(lo.h - hi.h) / L;
    const amp = HILL_AMP[city.districtAt((lo.x + hi.x) / 2, (lo.z + hi.z) / 2).type] ?? 6;
    if (r.kind === 'alley' && !pinned[lo.id] && !pinned[hi.id] && L >= 10 && L <= 90 && nat > 0.15 && !bridged.has(r)) {
      e.stair = true;
      g = Math.min(0.55, nat + 0.08);
    } else if (amp >= 8 && r.kind === 'lane') g = 0.17;
    else if (amp >= 8 && r.kind === 'street') g = 0.11;
    else if (amp >= 8 && r.kind === 'alley') g = 0.22;
    e.maxd = g * Math.max(1, e.s1 - e.s0);
    // over a river the street runs level from bank to bank, and climbs away on either side:
    // points of its profile at both ends of the bridge, graded with the junctions
    if (bridged.has(r) && !r.seaBridge) {
      const on = city.bridges.filter((b) => b.road === r && b.a1 > e.s0 && b.a0 < e.s1).sort((p, q) => p.a0 - q.a0);
      if (on.length) {
        const pts = [{ a: e.s0, n: lo }];
        const add = (a, max) => {
          const last = pts[pts.length - 1];
          if (a < e.s0 + 3 || a > e.s1 - 3 || a - last.a < 0.5) return;
          const [x, z] = ax ? [a, r.c] : [r.c, a], n = { h: T.N(x, z), give: 0.03 };
          links.push({ A: last.n, B: n, maxd: max * (a - last.a) });
          pts.push({ a, n });
        };
        for (const b of on) { add(b.a0, g); add(b.a1, 0.02); }
        const last = pts[pts.length - 1], over = on[on.length - 1].a1 > e.s1 - 3;
        links.push({ A: last.n, B: hi, maxd: (over ? 0.02 : g) * Math.max(1, e.s1 - last.a) });
        pts.push({ a: e.s1, n: hi });
        e.prof = pts;
        continue;
      }
    }
    links.push({ A: lo, B: hi, maxd: e.maxd });
  }
  // A street that ends at (or right beside) another one without a junction meets it at its
  // height: the end of the one is tied to the other's profile there.
  const ties = [];
  for (const nd of nodes) {
    let own = null, n = 0;
    for (const e of edges) if (e.a === nd || e.b === nd) { own = e; if (++n > 1) break; }
    if (n !== 1 || !nd.give) continue;
    const hw = own.road.w / 2, X = own.road.axis === 'x';
    const x0 = nd.x - (X ? 0.5 : hw), x1 = nd.x + (X ? 0.5 : hw), z0 = nd.z - (X ? hw : 0.5), z1 = nd.z + (X ? hw : 0.5);
    for (const f of edges) {
      if (f === own || f.prof || f.a === nd || f.b === nd) continue;
      const r = f.road, fx = r.axis === 'x', w = r.w / 2;
      const p0 = fx ? f.lo.x - f.lo.wx / 2 : r.c - w, p1 = fx ? f.hi.x + f.hi.wx / 2 : r.c + w, q0 = fx ? r.c - w : f.lo.z - f.lo.wz / 2, q1 = fx ? r.c + w : f.hi.z + f.hi.wz / 2;
      const gap = Math.hypot(Math.max(p0 - x1, x0 - p1, 0), Math.max(q0 - z1, z0 - q1, 0));
      if (gap > 2.5) continue;
      const t = clamp(((fx ? nd.x : nd.z) - f.s0) / Math.max(0.1, f.s1 - f.s0), 0, 1);
      ties.push({ nd, A: f.lo, B: f.hi, t, maxd: 0.05 + gap * 0.12 });
    }
  }
  const tie = (q) => {
    const wa = 1 - q.t, wb = q.t, d = q.nd.h - (q.A.h * wa + q.B.h * wb), ex = Math.abs(d) - q.maxd;
    if (ex <= 1e-4) return 0;
    const g0 = q.nd.give, ga = q.A.give * wa, gb = q.B.give * wb, k = g0 + ga * wa + gb * wb;
    if (k <= 0) return 0;
    const s = Math.sign(d) * ex / k;
    q.nd.h -= s * g0; q.A.h += s * ga; q.B.h += s * gb;
    return ex;
  };
  for (let it = 0; it < 400; it++) {
    let worst = 0;
    for (const q of ties) worst = Math.max(worst, tie(q));
    for (const e of links) {
      const A = e.A, B = e.B, d = A.h - B.h, ex = Math.abs(d) - e.maxd;
      if (ex <= 1e-4) continue;
      worst = Math.max(worst, ex);
      const ga = A.give, gb = B.give;
      if (ga + gb <= 0) continue;
      const s = Math.sign(d) * ex / (ga + gb);
      A.h -= s * ga; B.h += s * gb;
    }
    if (worst < 0.002) break;
  }
  for (const e of edges) {
    e.h0 = e.lo.h; e.h1 = e.hi.h;
    if (e.prof) e.prof = e.prof.map((p) => [p.a, p.n.h]);
  }

  // --- spatial hash of the graded pieces
  const HC = 16, hnx = Math.ceil(WX / HC), hnz = Math.ceil(WZ / HC);
  const cells = new Array(hnx * hnz);
  const put = (o, x0, z0, x1, z1) => {
    const i0 = clamp(Math.floor((x0 - X0) / HC), 0, hnx - 1), i1 = clamp(Math.floor((x1 - X0) / HC), 0, hnx - 1);
    const j0 = clamp(Math.floor((z0 - Z0) / HC), 0, hnz - 1), j1 = clamp(Math.floor((z1 - Z0) / HC), 0, hnz - 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) (cells[j * hnx + i] || (cells[j * hnx + i] = [])).push(o);
  };
  for (const nd of nodes) {
    nd.rx0 = nd.x - nd.wx / 2; nd.rx1 = nd.x + nd.wx / 2; nd.rz0 = nd.z - nd.wz / 2; nd.rz1 = nd.z + nd.wz / 2;
    nd.kindT = 0;
    put(nd, nd.rx0, nd.rz0, nd.rx1, nd.rz1);
  }
  for (const e of edges) {
    const r = e.road;
    if (r.axis === 'x') { e.rx0 = Math.min(e.s0, e.s1); e.rx1 = Math.max(e.s0, e.s1); e.rz0 = r.c - r.w / 2; e.rz1 = r.c + r.w / 2; }
    else { e.rz0 = Math.min(e.s0, e.s1); e.rz1 = Math.max(e.s0, e.s1); e.rx0 = r.c - r.w / 2; e.rx1 = r.c + r.w / 2; }
    e.kindT = 1;
    put(e, e.rx0, e.rz0, e.rx1, e.rz1);
  }
  const edgeH = (e, x, z) => {
    const a = e.road.axis === 'x' ? x : z;
    const L = e.s1 - e.s0;
    if (L <= 0.01) return (e.h0 + e.h1) / 2;
    if (e.prof) {
      const P = e.prof;
      let k = 0;
      while (k < P.length - 2 && a > P[k + 1][0]) k++;
      const [a0, h0] = P[k], [a1, h1] = P[k + 1];
      return h0 + (h1 - h0) * clamp((a - a0) / Math.max(0.01, a1 - a0), 0, 1);
    }
    const t = clamp((a - e.s0) / L, 0, 1);
    return e.h0 + (e.h1 - e.h0) * t;
  };
  // stair streets: n treads between the two junctions, n + 1 equal risers (the junctions
  // stay flat). The walkable surface is the treads; the grading (block patches, the
  // off-grid raster) keeps the straight ramp through them.
  for (const e of edges) {
    if (!e.stair) continue;
    const L = e.s1 - e.s0, d = Math.abs(e.h1 - e.h0);
    const n = Math.max(1, Math.round(d / 0.16) - 1);
    if (d < 0.6 || L / n < 0.26) { e.stair = false; continue; }
    e.stairN = n;
  }
  const stairH = (e, x, z) => {
    const a = e.road.axis === 'x' ? x : z;
    const n = e.stairN, L = e.s1 - e.s0;
    const k = clamp(Math.floor(((a - e.s0) / L) * n), 0, n - 1) + 1;
    return e.h0 + (e.h1 - e.h0) * k / (n + 1);
  };
  const edgeS = (e, x, z) => (e.stair ? stairH(e, x, z) : edgeH(e, x, z));
  T.stairH = stairH;
  const E = 0.02;
  const roadAt = (x, z) => {
    const i = Math.floor((x - X0) / HC), j = Math.floor((z - Z0) / HC);
    if (i < 0 || j < 0 || i >= hnx || j >= hnz) return NaN;
    const c = cells[j * hnx + i];
    if (!c) return NaN;
    for (const o of c) {
      if (o.kindT > 1) continue;
      if (x < o.rx0 - E || x > o.rx1 + E || z < o.rz0 - E || z > o.rz1 + E) continue;
      return o.kindT === 0 ? o.h : edgeH(o, x, z);
    }
    return NaN;
  };

  // --- blocks: Coons patches over the street heights around them
  // (sides without a street, at a river, the shore or a verge: the heights of the nearest
  // streets carried out and blended into the relief, so neighbouring patches meet)
  const carry = (heightAt, rim = false) => {
    const g = new Grid(C4), seed = new Uint8Array(g.a.length), val = new Float32Array(g.a.length), carried = new Float32Array(g.a.length);
    for (let j = 0; j < g.nz; j++) for (let i = 0; i < g.nx; i++) {
      const k = j * g.nx + i, h = heightAt(g.x(i), g.z(j));
      if (!Number.isNaN(h)) { seed[k] = 1; val[k] = h; }
    }
    // raster points just off a street take its height, so the ground beside a street (or
    // past its end) starts level with it
    if (rim) {
      const add = [];
      for (let j = 1; j < g.nz - 1; j++) for (let i = 1; i < g.nx - 1; i++) {
        const k = j * g.nx + i;
        if (seed[k]) continue;
        const near = seed[k - 1] || seed[k + 1] || seed[k - g.nx] || seed[k + g.nx] || seed[k - g.nx - 1] || seed[k - g.nx + 1] || seed[k + g.nx - 1] || seed[k + g.nx + 1] || rimAt(g.x(i), g.z(j));
        if (!near) continue;
        for (let r = 0.7; r < 3.6 && !Number.isNaN(r); r += 0.7) for (let q = 0; q < 8; q++) {
          const h = heightAt(g.x(i) + Math.cos(q * Math.PI / 4) * r, g.z(j) + Math.sin(q * Math.PI / 4) * r);
          if (!Number.isNaN(h)) { add.push([k, h]); r = NaN; break; }
        }
      }
      for (const [k, h] of add) { seed[k] = 1; val[k] = h; }
    }
    const dd = distanceField(g, seed, val, carried);
    for (let j = 0; j < g.nz; j++) for (let i = 0; i < g.nx; i++) {
      const k = j * g.nx + i;
      if (seed[k]) { g.a[k] = val[k]; continue; }
      const nat = T.N(g.x(i), g.z(j));
      g.a[k] = dd[k] > 1e8 ? nat : carried[k] + (nat - carried[k]) * smoothstep(2, 44, dd[k]);
    }
    return g;
  };
  // near a dead end narrower than the raster
  const ends = new Set();
  for (const e of edges) for (const nd of [e.a, e.b]) if (nd.edges.length === 1) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) ends.add((Math.round(nd.x / 4) + a) * 8192 + Math.round(nd.z / 4) + b);
  const rimAt = (x, z) => ends.has(Math.round(x / 4) * 8192 + Math.round(z / 4));
  const streets = carry(roadAt);
  const BS = 2;
  for (const blk of [...city.blocks, ...city.verges]) {
    const w = blk.x1 - blk.x0, d = blk.z1 - blk.z0;
    const nu = Math.max(1, Math.ceil(w / BS)), nv = Math.max(1, Math.ceil(d / BS));
    const side = (n, f) => { const a = new Float32Array(n + 1); for (let q = 0; q <= n; q++) a[q] = f(q / n); return a; };
    const at = (x, z, fx, fz) => { let h = roadAt(x, z); if (Number.isNaN(h)) h = roadAt(fx, fz); return Number.isNaN(h) ? streets.sample(x, z) : h; };
    const o = 0.3;
    const bN = side(nu, (t) => at(blk.x0 + w * t, blk.z0 - o, blk.x0 + w * t, blk.z0 - 2));
    const bS = side(nu, (t) => at(blk.x0 + w * t, blk.z1 + o, blk.x0 + w * t, blk.z1 + 2));
    const bW = side(nv, (t) => at(blk.x0 - o, blk.z0 + d * t, blk.x0 - 2, blk.z0 + d * t));
    const bE = side(nv, (t) => at(blk.x1 + o, blk.z0 + d * t, blk.x1 + 2, blk.z0 + d * t));
    if (blk.special) { bN.fill(0); bS.fill(0); bW.fill(0); bE.fill(0); }
    // consistent corners
    const c00 = (bN[0] + bW[0]) / 2, c10 = (bN[nu] + bE[0]) / 2, c01 = (bS[0] + bW[nv]) / 2, c11 = (bS[nu] + bE[nv]) / 2;
    bN[0] = bW[0] = c00; bN[nu] = bE[0] = c10; bS[0] = bW[nv] = c01; bS[nu] = bE[nv] = c11;
    blk.cp = { nu, nv, bN, bS, bW, bE, c00, c10, c01, c11 };
    blk.kindT = 2;
    put(blk, blk.x0, blk.z0, blk.x1, blk.z1);
  }
  const arr = (a, n, t) => { const f = t * n, q = Math.min(n - 1, f | 0), r = f - q; return a[q] + (a[q + 1] - a[q]) * r; };
  const blockS = (blk, x, z) => {
    // the big parks have a ground of their own: hills, stream beds, shores
    if (blk.park) return blk.park.map.has(x, z) ? blk.park.map.y(x, z) - CURB_T : 0;
    const p = blk.cp;
    const u = clamp((x - blk.x0) / (blk.x1 - blk.x0), 0, 1), v = clamp((z - blk.z0) / (blk.z1 - blk.z0), 0, 1);
    return (1 - v) * arr(p.bN, p.nu, u) + v * arr(p.bS, p.nu, u) + (1 - u) * arr(p.bW, p.nv, v) + u * arr(p.bE, p.nv, v)
      - ((1 - u) * (1 - v) * p.c00 + u * (1 - v) * p.c10 + (1 - u) * v * p.c01 + u * v * p.c11);
  };

  // --- lot pads: as high as the highest point of the street frontage
  for (const blk of city.blocks) {
    for (const lot of blk.lots) {
      const t = lot.touch || {};
      let P = -1e9;
      const run = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(L)); for (let q = 0; q <= n; q++) P = Math.max(P, blockS(blk, x0 + (x1 - x0) * q / n, z0 + (z1 - z0) * q / n)); };
      if (!lot.interior) {
        if (t.n) run(lot.x0, lot.z0, lot.x1, lot.z0);
        if (t.s) run(lot.x0, lot.z1, lot.x1, lot.z1);
        if (t.w) run(lot.x0, lot.z0, lot.x0, lot.z1);
        if (t.e) run(lot.x1, lot.z0, lot.x1, lot.z1);
      }
      if (P < -1e8) {
        // interior lots (and lots trimmed off their street): the front edge, else the centre
        const f = lot.front;
        if (f === 'n') run(lot.x0, lot.z0, lot.x1, lot.z0);
        else if (f === 's') run(lot.x0, lot.z1, lot.x1, lot.z1);
        else if (f === 'w') run(lot.x0, lot.z0, lot.x0, lot.z1);
        else if (f === 'e') run(lot.x1, lot.z0, lot.x1, lot.z1);
        else P = blockS(blk, (lot.x0 + lot.x1) / 2, (lot.z0 + lot.z1) / 2);
      }
      lot.pad = P;
      if (lot.b) lot.b.pad = P;
    }
  }

  // --- off-grid ground: nearest graded height blending into the natural relief
  const gradedAt = (x, z) => {
    const i = Math.floor((x - X0) / HC), j = Math.floor((z - Z0) / HC);
    if (i < 0 || j < 0 || i >= hnx || j >= hnz) return NaN;
    const c = cells[j * hnx + i];
    if (!c) return NaN;
    for (const o of c) {
      if (o.kindT === 2) { if (x >= o.x0 && x <= o.x1 && z >= o.z0 && z <= o.z1) return blockS(o, x, z); continue; }
      if (x < o.rx0 || x > o.rx1 || z < o.rz0 || z > o.rz1) continue;
      return o.kindT === 0 ? o.h : edgeH(o, x, z);
    }
    return NaN;
  };
  const og = carry(gradedAt, true);

  // --- queries
  const lotIn = (blk, x, z, m) => {
    for (const l of blk.lots) if (x > l.x0 + m && x < l.x1 - m && z > l.z0 + m && z < l.z1 - m) return l;
    return null;
  };
  const find = (x, z) => {
    const i = Math.floor((x - X0) / HC), j = Math.floor((z - Z0) / HC);
    if (i < 0 || j < 0 || i >= hnx || j >= hnz) return null;
    const c = cells[j * hnx + i];
    if (!c) return null;
    for (const o of c) {
      if (o.kindT === 2) { if (x >= o.x0 - E && x <= o.x1 + E && z >= o.z0 - E && z <= o.z1 + E) return o; continue; }
      if (x < o.rx0 - E || x > o.rx1 + E || z < o.rz0 - E || z > o.rz1 + E) continue;
      return o;
    }
    return null;
  };
  const surf = (x, z) => {
    const o = find(x, z);
    if (!o) return og.sample(x, z);
    return o.kindT === 0 ? o.h : o.kindT === 1 ? edgeS(o, x, z) : blockS(o, x, z);
  };
  // composite ground: lots are flat pads (a small margin decides points on a lot's edge)
  const ground = (x, z, m = 0.01) => {
    const o = find(x, z);
    if (!o) return og.sample(x, z);
    if (o.kindT === 0) return o.h;
    if (o.kindT === 1) return edgeS(o, x, z);
    const l = lotIn(o, x, z, m);
    return l ? l.pad : blockS(o, x, z);
  };
  T.off = og;
  T.s = surf;
  T.g = ground;
  T.find = find;
  T.blockS = blockS;
  T.roadAt = roadAt;
  T.lotAt = (x, z, m = 0.01) => { const o = find(x, z); return o && o.kindT === 2 ? lotIn(o, x, z, m) : null; };
  // grade of the surface (dh/dx, dh/dz)
  T.grad = (x, z, e = 0.6) => [(surf(x + e, z) - surf(x - e, z)) / (2 * e), (surf(x, z + e) - surf(x, z - e)) / (2 * e)];
  // absolute height of the walkable ground (kerbed blocks are CURB above the street)
  T.groundY = (x, z, slabCut = false) => {
    const o = find(x, z);
    if (!o) return T.meshY(x, z);
    if (o.kindT === 0) return o.h;
    if (o.kindT === 1) return edgeS(o, x, z);
    if (slabCut) return blockS(o, x, z);
    let l = lotIn(o, x, z, 0.01);
    // in the hairline seam between two lots, stand on the higher pad (the wall between them
    // is drawn right there), never on the hillside under them
    if (!l) for (const q of o.lots) if (x > q.x0 - 0.02 && x < q.x1 + 0.02 && z > q.z0 - 0.02 && z < q.z1 + 0.02 && (!l || q.pad > l.pad)) l = q;
    return (l ? l.pad : blockS(o, x, z)) + CURB_T;
  };

  // Off the street grid, the ground as it is drawn (shore.js buildLandBase): near and on
  // the mountains, 8 m cells of 4 m triangles between surface samples (the walker stands on
  // those triangles, not on the smoother surface between them); elsewhere the surface.
  T.wildish = (x, z) => T.M(x, z) > 0.4 || T.wildSD(x, z) < 24;
  // (a curved road through the hills cuts the triangles away and lies on the surface)
  T.meshY = (x, z) => {
    const ci = Math.floor((x - FIELD.x0) / 8), cj = Math.floor((z - FIELD.z0) / 8);
    if (!T.wildish(FIELD.x0 + ci * 8 + 4, FIELD.z0 + cj * 8 + 4) || wayCorridorSD(city.geo, x, z) < 0.5) return og.sample(x, z);
    const xa = FIELD.x0 + Math.floor((x - FIELD.x0) / 4) * 4, za = FIELD.z0 + Math.floor((z - FIELD.z0) / 4) * 4;
    const u = (x - xa) / 4, v = (z - za) / 4;
    // split along the (xa, za + 4) - (xa + 4, za) diagonal, as heightCell draws it
    const h01 = surf(xa, za + 4), h10 = surf(xa + 4, za);
    if (u + v >= 1) { const h11 = surf(xa + 4, za + 4); return h01 + u * (h11 - h01) + (1 - v) * (h10 - h11); }
    const h00 = surf(xa, za);
    return h00 + u * (h10 - h00) + v * (h01 - h00);
  };

  // --- lift functions for the mesh builders: (x, y, z) -> metres to add
  T.liftS = (x, y, z) => surf(x, z);        // ground surfaces: streets, pavements, yards
  T.liftG = (x, y, z) => ground(x, z);      // things standing on the ground
  // a building and its dressing: the pad inside its lot, and above head height around it
  // (awnings, signs, balconies over the pavement); low things outside stand on the ground
  const lotFns = new Map();
  T.liftLot = (lot) => {
    let f = lotFns.get(lot);
    if (f) return f;
    const P = lot.pad, x0 = lot.x0 - 0.3, x1 = lot.x1 + 0.3, z0 = lot.z0 - 0.3, z1 = lot.z1 + 0.3;
    f = (x, y, z) => (y > 1.1 || (x > x0 && x < x1 && z > z0 && z < z1) ? P : ground(x, z, 0.3));
    lotFns.set(lot, f);
    return f;
  };
  // the surface a plot's own things stand on: its pad, right up to the plot's edge
  T.walkLot = (lot, walk) => (x, y, z) => (x > lot.x0 - 0.03 && x < lot.x1 + 0.03 && z > lot.z0 - 0.03 && z < lot.z1 + 0.03 && lot.pad !== undefined ? lot.pad + CURB_T : walk(x, y, z));
  T.liftConst = (c) => () => c;
  // on a stair street (within r of one): nothing is put down there, the steps stay clear
  const anyStair = edges.some((e) => e.stair);
  const stairAt = (x, z) => { const o = find(x, z); return !!(o && o.kindT === 1 && o.stair); };
  city.onStair = (x, z, r = 0.3) => anyStair && (stairAt(x, z) || stairAt(x - r, z) || stairAt(x + r, z) || stairAt(x, z - r) || stairAt(x, z + r));
  return T;
}
