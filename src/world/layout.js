// City plan: roads, blocks, lots, river, railway, special sites, road graph.
// Everything is deterministic from the seed so the city is the same each launch.
import { planParks } from './park/plan.js';
import { planCarLots } from './carlots.js';
import { pickHome } from './home.js';
import { RNG, hashF, valueNoise, clamp } from '../core/rng.js';
import { WORLD, DTYPES, DISTRICTS, STATIONS } from './data.js';
import { buildNatural, gradeCity } from './terrain.js';
import { buildGeo, stampCoverage, stampUnder, RIVER_WAY_GAP, SEA, PARK, LOOP, landSD, coastSD, waterSD, waySD, wayAt, waterAt, shoreAt, wayCorridorSD } from './geo.js';
import { planBuilding, settleSigns } from './buildings.js';
import { planVenues } from './interiors/plan.js';
import { findBridges } from './banks.js';
import { onCrossing } from './xings.js';
import { planSignals } from './phases.js';
import { planTram } from './tram/plan.js';

export const ROAD_W = { arterial: 24, street: 8, lane: 4.4, alley: 2.7 };

export const RAIL = LOOP;
export const RIVER = { half: 9, water: SEA.water, bed: SEA.bed, promenade: 6 };
export const PORT_APRON = 46; // open quay apron along the container berths (crane rails, stacks)
export const SCRAMBLE = { x: -600, z: 220 };

// Arterial lines the plan needs (so landmarks, stations and the loop line sit on real
// avenues). r: the stretch of the line where it exists, ends meet other lines (T-junctions).
const FORCED = [
  { axis: 'x', c: 220, w: 24 },                       // Shibuya - Roppongi - Ginza boulevard (runs the width of the island)
  { axis: 'z', c: -600, w: 24 },                      // Shibuya - Shinjuku avenue (north-south through the island)
  { axis: 'z', c: 560, w: 24 },                    // along the east side of the loop line
  { axis: 'x', c: -905, w: 24 },                   // along the north side of the loop line
  { axis: 'x', c: 500, w: 24 },                    // along the south side of the loop line
  { axis: 'z', c: -342, w: 22, r: [-905, 220] },      // central park west
  { axis: 'z', c: 382, w: 22, r: [-905, 220] },       // central park east
  { axis: 'x', c: -592, w: 16, r: [-600, 560] },      // central park north (along the straight river)
  { axis: 'x', c: -240, w: 22, r: [-600, 560] },      // central park south
  { axis: 'z', c: -1190, w: 20, r: [-905, 500] },     // Yoyogi west
  { axis: 'z', c: -890, w: 22, r: [-905, 500] },      // Yoyogi east
  { axis: 'x', c: -340, w: 20, r: [-1190, -890] },    // Yoyogi north
  { axis: 'z', c: 250, w: 20, r: [220, 790] },        // Shiba park west
  { axis: 'x', c: 790, w: 22, r: [-600, 1240] },      // Shiba park south
  { axis: 'z', c: 830, w: 20, r: [-1500, -905] },     // Asakusa east
  { axis: 'x', c: -1190, w: 20, r: [560, 830] },      // Asakusa north
  { axis: 'x', c: 300, w: 20, r: [1440, 2040], island: true }, // Odaiba main street (continues the bridge)
];
// landmark superblocks (centre lines of the avenues around them)
const SPECIALS = [
  { kind: 'yoyogi', x0: -1190, x1: -890, z0: -340, z1: 220 },
  { kind: 'centralpark', x0: PARK.x0, x1: PARK.x1, z0: PARK.z0, z1: PARK.z1 },
  { kind: 'shiba', x0: 250, x1: 560, z0: 500, z1: 790 },
  { kind: 'asakusa', x0: 560, x1: 830, z0: -1190, z1: -905 },
];
// regions split into superblocks: the main island and the artificial island
const REGIONS = [
  { x0: -1640, x1: 1360, z0: -1500, z1: 1570, w: { n: 14, s: 14, w: 14, e: 14 } },
  { x0: 1440, x1: 2040, z0: 120, z1: 650, w: { n: 12, s: 12, w: 12, e: 12 }, island: true },
];
// target superblock size by district type (metres between avenues)
const SB_SIZE = { towers: 300, office: 300, neon: 280, entertainment: 260, upscale: 300, mixed: 320, residential: 340, oldtown: 300,
  harbor: 380, park: 400, industrial: 420, port: 460, seaside: 340, alt: 300, suburb: 420, shotengai: 300 };

function rectsOverlap(a, b, m = 0) {
  return a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.z0 < b.z1 + m && a.z1 > b.z0 - m;
}

export function generateLayout(seed = 1337, opt = {}) {
  const rng = new RNG(seed);
  const geo = buildGeo();
  const city = {
    seed, geo,
    roads: [], blocks: [], lots: [], buildings: [], specials: [], bridges: [],
    nodes: [], edges: [], stations: [], plazas: [],
    rail: null, river: null,
  };
  installQueries(city);

  // ------------------------------------------------------------ districts
  const dlist = DISTRICTS.map((d) => ({ ...d, P: DTYPES[d.type] }));
  city.districts = dlist;
  const districtAt = (x, z) => {
    let best = null, bd = Infinity;
    const wx = x + (valueNoise(x * 0.004, z * 0.004, 11) - 0.5) * 160;
    const wz = z + (valueNoise(x * 0.004, z * 0.004, 23) - 0.5) * 160;
    for (const d of dlist) {
      const dd = (wx - d.x) ** 2 + (wz - d.z) ** 2;
      if (dd < bd) { bd = dd; best = d; }
    }
    return best;
  };
  city.districtAt = districtAt;

  // ------------------------------------------------------------ natural relief and the wild zone
  city.specialRects = SPECIALS;
  const terrain = buildNatural(city);
  city.wildSD = (x, z) => terrain.wildSD(x, z);

  // ------------------------------------------------------------ avenues: guillotine split of the land
  let roadId = 0;
  const addRoad = (axis, c, a0, a1, w, kind, extra = {}) => {
    const r = { id: roadId++, axis, c, a0, a1, w, kind, ...extra };
    if (axis === 'x') { r.x0 = a0; r.x1 = a1; r.z0 = c - w / 2; r.z1 = c + w / 2; }
    else { r.z0 = a0; r.z1 = a1; r.x0 = c - w / 2; r.x1 = c + w / 2; }
    city.roads.push(r);
    return r;
  };
  const sbs = [];
  const arng = new RNG(seed ^ 0xa7e2);
  const landFrac = (r) => {
    let n = 0, k = 0;
    for (let x = r.x0 + 10; x < r.x1; x += 40) for (let z = r.z0 + 10; z < r.z1; z += 40) { k++; if (city.landSD(x, z) > 0 && city.wildSD(x, z) > 0) n++; }
    return k ? n / k : 0;
  };
  const split = (r, depth) => {
    // r: centre lines of the bounding avenues + their widths (r.w = {n,s,w,e})
    const W = r.x1 - r.x0, H = r.z1 - r.z0;
    if (depth > 0 && landFrac(r) === 0) return;
    // forced lines crossing this rect whose stretch covers it entirely
    let best = null, bd = Infinity;
    for (const f of FORCED) {
      if (!!f.island !== !!r.island) continue;
      const inside = f.axis === 'x' ? f.c > r.z0 + 30 && f.c < r.z1 - 30 : f.c > r.x0 + 30 && f.c < r.x1 - 30;
      if (!inside) continue;
      const [a0, a1] = f.r || [-1e9, 1e9];
      const s0 = f.axis === 'x' ? r.x0 : r.z0, s1 = f.axis === 'x' ? r.x1 : r.z1;
      if (s0 < a0 - 1 || s1 > a1 + 1) continue;
      const mid = f.axis === 'x' ? (r.z0 + r.z1) / 2 : (r.x0 + r.x1) / 2;
      const d = Math.abs(f.c - mid) - (f.r ? 0 : 1e5); // whole-island lines first
      if (d < bd) { bd = d; best = f; }
    }
    // a special site exactly filling this rect stays whole
    const sp = SPECIALS.find((q) => Math.abs(q.x0 - r.x0) < 1 && Math.abs(q.x1 - r.x1) < 1 && Math.abs(q.z0 - r.z0) < 1 && Math.abs(q.z1 - r.z1) < 1);
    let axis, c, w;
    if (best) { axis = best.axis; c = best.c; w = best.w; }
    else {
      if (sp) { sbs.push({ ...r, special: sp }); return; }
      const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
      const S = SB_SIZE[districtAt(cx, cz).type] || 320;
      // keep forced lines that only partly cross this rect possible later: split at their ends first
      let pend = null;
      for (const f of FORCED) {
        if (!!f.island !== !!r.island || !f.r) continue;
        const inside = f.axis === 'x' ? f.c > r.z0 + 30 && f.c < r.z1 - 30 : f.c > r.x0 + 30 && f.c < r.x1 - 30;
        if (!inside) continue;
        const s0 = f.axis === 'x' ? r.x0 : r.z0, s1 = f.axis === 'x' ? r.x1 : r.z1;
        for (const e of f.r) if (e > s0 + 30 && e < s1 - 30) { pend = { axis: f.axis === 'x' ? 'z' : 'x', c: e }; break; }
        if (pend) break;
      }
      if (pend) { axis = pend.axis; c = pend.c; w = 22; }
      else {
        if (W <= S * 1.25 && H <= S * 1.25) { sbs.push({ ...r, special: null }); return; }
        axis = W > H ? 'z' : 'x';
        if (Math.abs(W - H) < 0.2 * Math.max(W, H)) axis = arng.chance(0.5) ? 'z' : 'x';
        const span = axis === 'z' ? W : H;
        const t = arng.range(0.36, 0.64);
        c = Math.round((axis === 'z' ? r.x0 : r.z0) + span * t);
        // narrower avenues further from the centre
        w = arng.pick([16, 18, 20, 20, 22]);
      }
    }
    if (axis === 'x') {
      addRoad('x', c, r.x0, r.x1, w, 'arterial', { art: true, island: r.island });
      split({ ...r, z1: c, w: { ...r.w, s: w } }, depth + 1);
      split({ ...r, z0: c, w: { ...r.w, n: w } }, depth + 1);
    } else {
      addRoad('z', c, r.z0, r.z1, w, 'arterial', { art: true, island: r.island });
      split({ ...r, x1: c, w: { ...r.w, e: w } }, depth + 1);
      split({ ...r, x0: c, w: { ...r.w, w: w } }, depth + 1);
    }
  };
  for (const R of REGIONS) {
    // perimeter avenues (clipped to the land below)
    addRoad('x', R.z0, R.x0, R.x1, R.w.n, 'arterial', { art: true, island: R.island });
    addRoad('x', R.z1, R.x0, R.x1, R.w.s, 'arterial', { art: true, island: R.island });
    addRoad('z', R.x0, R.z0, R.z1, R.w.w, 'arterial', { art: true, island: R.island });
    addRoad('z', R.x1, R.z0, R.z1, R.w.e, 'arterial', { art: true, island: R.island });
    split({ ...R }, 0);
  }

  // ------------------------------------------------------------ river data (kept for the old interfaces)
  city.river = { pts: geo.main.pts, ...RIVER };
  city.waters = geo.waters;

  // ------------------------------------------------------------ railway: loop + lines
  city.rail = buildRailPath();
  for (const st of STATIONS) {
    const s = stationS(city.rail, st);
    const p = railPointAt(city.rail, s);
    city.stations.push({ ...st, s, x: p.x, z: p.z, dirx: p.dx, dirz: p.dz, len: 150, line: 'loop' });
  }
  city.lines = geo.rails.filter((l) => !l.loop);
  city.lineStations = [];
  for (const l of city.lines) for (const st of l.stations) city.lineStations.push({ ...st, lineRef: l, len: l.kind === 'ground' ? 90 : 110 });
  city.allStations = city.stations.concat(city.lineStations);

  // ------------------------------------------------------------ superblock subdivision
  for (const sb of sbs) {
    const r = { x0: sb.x0 + sb.w.w / 2, x1: sb.x1 - sb.w.e / 2, z0: sb.z0 + sb.w.n / 2, z1: sb.z1 - sb.w.s / 2 };
    const edges = { n: { kind: 'arterial', w: sb.w.n }, s: { kind: 'arterial', w: sb.w.s }, w: { kind: 'arterial', w: sb.w.w }, e: { kind: 'arterial', w: sb.w.e } };
    const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    if (sb.special) {
      const blk = makeBlock(city, r, districtAt(cx, cz), edges, rng);
      blk.type = sb.special.kind === 'asakusa' ? 'temple' : 'park';
      blk.special = sb.special.kind;
      blk.sw = { n: 4, s: 4, e: 4, w: 4 };
      city.specials.push({ kind: sb.special.kind, block: blk });
      continue;
    }
    if (landFrac(r) === 0 && city.landSD(cx, cz) < 0) continue;
    subdivide(city, r, edges, 0, rng, districtAt, addRoad);
  }
  // the bridge to the artificial island
  const ob = addRoad('x', 300, 1236, 1516, 16, 'arterial', { art: true, seaBridge: true });
  void ob;

  // ------------------------------------------------------------ fit the plan to the land
  clipRoads(city);
  clipBlocks(city);
  planVerges(city);
  markDeadEnds(city, new RNG(seed ^ 0xdead));

  // ------------------------------------------------------------ lots
  for (const blk of city.blocks) {
    if (blk.type !== 'urban') continue;
    makeLots(city, blk, rng);
  }
  // carve rail corridors, water promenades, shore, curved roads, station plazas
  carveLots(city);
  for (const lot of city.lots) { lot.sx = lot.x0; lot.sz = lot.z0; }
  carvePassages(city, new RNG(seed ^ 0x9a55));
  openSpaces(city, new RNG(seed ^ 0x0be5));
  clearRails(city);

  // ------------------------------------------------------------ buildings
  for (const lot of city.lots) {
    const b = planBuilding(lot, city, new RNG(hashInt3(lot.sx, lot.sz, seed)));
    if (b) { lot.b = b; b.lot = lot; city.buildings.push(b); }
  }

  // ------------------------------------------------------------ bridges & graph
  findBridges(city);
  buildGraph(city);
  indexChunks(city);
  gradeCity(city);
  planParks(city);
  // with every building on its pad: blade signs clear of the buildings next door
  for (const b of city.buildings) settleSigns(b);
  // the buildings one can walk into (their rooms are carved out of the shells' colliders)
  planVenues(city, opt);
  pickHome(city);
  planCarLots(city);
  const laid = [
    ...city.blocks,
    ...city.verges,
    ...city.roads,
    ...city.nodes.filter((n) => n.wx > 0 && n.wz > 0).map((n) => ({ x0: n.x - n.wx / 2, z0: n.z - n.wz / 2, x1: n.x + n.wx / 2, z1: n.z + n.wz / 2 })),
  ];
  stampCoverage(city.geo, laid);
  stampUnder(city.geo, laid, city.buildings.flatMap((b) => b.shells || []));
  return city;
}

// ---------------------------------------------------------------- geography queries on the city
function installQueries(city) {
  const geo = city.geo;
  city.landSD = (x, z) => landSD(geo, x, z);
  city.coastSD = (x, z) => coastSD(geo, x, z);
  city.waterSD = (x, z) => waterSD(geo, x, z);
  city.waySD = (x, z) => waySD(geo, x, z);
  city.wayAt = (x, z) => wayAt(geo, x, z);
  // signed distance to a curved road including its pavements (negative inside): the collision
  // world uses it for road decks crossing water
  city.wayCorridorSD = (x, z) => wayCorridorSD(geo, x, z);
  city.waterAt = (x, z) => waterAt(geo, x, z);
  city.shoreAt = (x, z) => shoreAt(geo, x, z);
  // true on the paved path along a river or canal (banks.js furnishes it)
  city.onRiverPath = (x, z, m = 0) => { const sd = waterSD(geo, x, z); if (sd > 8) return false; const w = waterAt(geo, x, z); return !!(w && w.walk) && sd < w.walk + m; };
  // true where props and furniture must not stand: water, a river path (unless path is
  // false), the shore band, a curved road
  city.blockedAt = (x, z, m = 0, path = true) => waterSD(geo, x, z) < m || (path && city.onRiverPath(x, z, Math.min(m, 0.3))) || landSD(geo, x, z) < m || waySD(geo, x, z) < m || (city.wildSD ? city.wildSD(x, z) < m : false) || onCrossing(city, x, z, Math.min(m, 1));
  // block slabs (raised pavement) are open here: the ground cut in the shader matches
  city.slabCut = (x, z) => waterSD(geo, x, z) < 0 || landSD(geo, x, z) < 0 || waySD(geo, x, z) < 0;
}

// Split roads where they leave the land (dead ends at the shore) and where minor streets
// would have to cross a wide river (only avenues and streets get bridges there).
function clipRoads(city) {
  const out = [];
  for (const r of city.roads) {
    if (r.seaBridge) { out.push(r); continue; }
    const len = r.a1 - r.a0;
    const okAt = (a) => {
      const x = r.axis === 'x' ? a : r.c, z = r.axis === 'x' ? r.c : a;
      if (city.landSD(x, z) < r.w / 2 + 1) return false;
      if (city.wildSD(x, z) < r.w / 2 + 3) return false;
      if (city.waterSD(x, z) < 2) {
        const body = city.waterAt(x, z);
        if (body && body.kind === 'pond') return false;
      }
      return true;
    };
    const STEP = 2;
    const n = Math.floor(len / STEP) + 1;
    const okArr = new Uint8Array(n + 1);
    for (let k = 0; k <= n; k++) okArr[k] = okAt(Math.min(r.a0 + k * STEP, r.a1)) ? 1 : 0;
    let start = null;
    for (let s = 0; s <= len + 0.01; s += STEP) {
      const a = Math.min(r.a0 + s, r.a1);
      const ok = okArr[Math.min(n, Math.round(s / STEP))] === 1;
      if (ok && start === null) start = a;
      if ((!ok || s + STEP > len + 0.01) && start !== null) {
        const end = ok ? r.a1 : a - STEP;
        if (end - start >= 14) {
          const nr = { ...r, a0: start, a1: end };
          if (r.axis === 'x') { nr.x0 = start; nr.x1 = end; } else { nr.z0 = start; nr.z1 = end; }
          nr.clipped = start > r.a0 + 0.5 || end < r.a1 - 0.5;
          out.push(nr);
        }
        start = null;
      }
    }
  }
  city.roads = fitRivers(city, out);
  city.roads.forEach((r, i) => { r.id = i; });
}

// ---------------------------------------------------------------- roads and rivers
const setSpan = (r, a0, a1) => { r.a0 = a0; r.a1 = a1; if (r.axis === 'x') { r.x0 = a0; r.x1 = a1; } else { r.z0 = a0; r.z1 = a1; } };
const onAxis = (r, a, o = 0) => (r.axis === 'x' ? [a, r.c + o] : [r.c + o, a]);

// The street plan was drawn without the rivers and canals. Where a street meets one it
// either crosses it cleanly, near enough at right angles, on a bridge from bank to bank, or it
// gives way: a street along the water, or one that would end on a bridge or run into the river
// path, is cut back. The riverside roads take over from the avenues they replace, and the
// streets that led there end on them (T-junctions), or at the path along the water.
// The ground of the pieces cut away is kept in city.cuts: planVerges lays green strips there.
function fitRivers(city, roads) {
  const geo = city.geo, cuts = city.cuts = [];
  const inland = (x, z) => { const w = city.waterAt(x, z); return w && w.walk ? w : null; };
  // direction of the river nearest to a point, and its half width there
  const course = (w, x, z) => {
    let bi = 0, bd = 1e9;
    for (let i = 0; i < w.pts.length; i++) { const d = (w.pts[i][0] - x) ** 2 + (w.pts[i][1] - z) ** 2; if (d < bd) { bd = d; bi = i; } }
    return { tx: w.nrm[bi].tx, tz: w.nrm[bi].tz, hw: w.pts[bi][2] };
  };
  const riverWay = (x, z) => { const w = city.wayAt(x, z); return w && w.derive === 'river' ? w : null; };
  const wayDir = (w, x, z) => { let b = 0, bd = 1e9; w.pts.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < bd) { bd = d; b = i; } }); return w.nrm[b]; };
  // what is under a road at a: 0 open ground, 1 beside the water, 2 over it, 3 along a riverside road
  const MID = RIVER_WAY_GAP + 4.5;       // the centre line of the riverside road, from the water
  const under = (r, a) => {
    const [x, z] = onAxis(r, a), sd = city.waterSD(x, z);
    if (sd > 48) return 0;
    const w = inland(x, z);
    if (!w) return 0;
    let m = sd;
    for (const o of [-1, -0.5, 0.5, 1]) { const [px, pz] = onAxis(r, a, o * (r.w / 2 + 0.6)); m = Math.min(m, city.waterSD(px, pz)); }
    if (m < 0.4) return 2;
    const way = riverWay(x, z), ws = way ? city.waySD(x, z) : 99;
    if (way && ws < 12 && sd < MID) return 1;
    if (way && ws < r.w / 2 + way.sw + 1) { const f = wayDir(way, x, z); if (Math.abs(r.axis === 'x' ? f.tx : f.tz) > 0.76) return 3; }
    return m < w.walk + 0.4 ? 1 : 0;
  };
  const STEP = 0.5, out = [];
  for (const r of roads) {
    if (r.seaBridge) { out.push(r); continue; }
    const n = Math.max(1, Math.round((r.a1 - r.a0) / STEP)), at = (k) => r.a0 + (r.a1 - r.a0) * k / n;
    const U = new Uint8Array(n + 1);
    let any = false;
    for (let k = 0; k <= n; k++) { U[k] = under(r, at(k)); if (U[k]) any = true; }
    if (!any) { out.push(r); continue; }
    // runs beside, over or along: a clean crossing stays, the rest goes
    for (let k = 0; k <= n; k++) {
      if (!U[k]) continue;
      let e = k;
      while (e < n && U[e + 1]) e++;
      let w0 = -1, w1 = -1, parts = 0, along = false;
      for (let q = k; q <= e; q++) { if (U[q] === 2) { if (w0 < 0) w0 = q; if (w1 !== q - 1) parts++; w1 = q; } if (U[q] === 3) along = true; }
      let ok = false;
      if (w0 >= 0 && parts === 1 && k > 0 && e < n && !along) {
        const [x, z] = onAxis(r, (at(w0) + at(w1)) / 2), w = inland(x, z), c = course(w, x, z);
        const s = Math.abs(r.axis === 'x' ? c.tz : c.tx), t = Math.sqrt(1 - s * s) / Math.max(0.05, s);
        // the angle to the river, and no longer over the water than a crossing at that angle is
        // (nor does a lane cross right beside a curved road's own bridge)
        let beside = false;
        if (r.kind === 'lane' || r.kind === 'alley') for (let q = w0; q <= w1 && !beside; q++) beside = city.wayCorridorSD(...onAxis(r, at(q))) < r.w / 2 + 1.5;
        ok = !beside && s > 0.74 && (w1 - w0) * STEP < (2 * c.hw) / s + (r.w + 1.2) * t + 7;
      }
      if (!ok) for (let q = k; q <= e; q++) U[q] = 9;
      k = e;
    }
    let s = -1;
    for (let k = 0; k <= n + 1; k++) {
      const keep = k <= n && U[k] !== 9;
      if (keep && s < 0) s = k;
      if (!keep && s >= 0) {
        if (at(k - 1) - at(s) > 1) { const nr = { ...r }; setSpan(nr, at(s), at(k - 1)); if (s > 0) nr.cut0 = true; if (k <= n) nr.cut1 = true; nr.clipped = r.clipped || nr.cut0 || nr.cut1; out.push(nr); }
        s = -1;
      }
      if (!keep && k <= n) { let e = k; while (e < n && U[e + 1] === 9) e++; cuts.push({ axis: r.axis, c: r.c, w: r.w, a0: at(Math.max(0, k - 1)), a1: at(Math.min(n, e + 1)) }); k = e; }
    }
  }
  // --- loose ends: on to the riverside road or the river path just ahead, else back to the last junction
  const joined = (r, a) => {
    const [x, z] = onAxis(r, a);
    for (const o of out) if (o !== r && !o.gone && x > o.x0 - 0.5 && x < o.x1 + 0.5 && z > o.z0 - 0.5 && z < o.z1 + 0.5) return true;
    return false;
  };
  const nearRiver = (x, z) => city.waterSD(x, z) < 46 && !!inland(x, z);
  const end = (r, k, a) => { const c = { axis: r.axis, c: r.c, w: r.w, a0: Math.min(a, r[k]), a1: Math.max(a, r[k]) }; if (k === 'a0') setSpan(r, a, r.a1); else setSpan(r, r.a0, a); r.clipped = true; return c; };
  for (let pass = 0; pass < 4; pass++) {
    let moved = false;
    for (const r of out) {
      if (r.seaBridge || r.gone) continue;
      for (const [k, d] of [['a0', -1], ['a1', 1]]) {
        const [x, z] = onAxis(r, r[k]);
        if (!nearRiver(x, z) || joined(r, r[k]) || r['done_' + k]) continue;
        // ahead: the centre line of a riverside road, or the edge of the path
        let hit = null;
        for (let q = 0; q <= 34; q += 0.25) {
          const a = r[k] + d * q, [px, pz] = onAxis(r, a), way = riverWay(px, pz);
          if (q > 0 && joined(r, a)) { hit = { a, road: true }; break; }
          if (city.wildSD(px, pz) < r.w / 2 + 3 || city.landSD(px, pz) < r.w / 2 + 1) break;
          if (way && city.waySD(px, pz) < -way.w / 2 + 1.7) { hit = { a, way: true }; break; }
          const w = inland(px, pz);
          let m = city.waterSD(px, pz);
          for (const o of [-1, 1]) { const [ex, ez] = onAxis(r, a, o * r.w / 2); m = Math.min(m, city.waterSD(ex, ez)); }
          if (w && m < w.walk + 0.6) { hit = { a }; break; }
        }
        const major = r.kind === 'arterial' || r.kind === 'street';
        const J = out.filter((o) => o !== r && !o.gone && o.axis !== r.axis && o.c > r.a0 - 0.5 && o.c < r.a1 + 0.5 && r.c > o.a0 - 0.5 && r.c < o.a1 + 0.5).map((o) => o.c);
        const last = J.length ? (d > 0 ? Math.max(...J) : Math.min(...J)) : null;
        const stub = last === null ? r.a1 - r.a0 : Math.abs(r[k] - last);
        if (hit && (hit.way || hit.road)) { if (hit.a !== r[k]) { end(r, k, hit.a); moved = true; } r['done_' + k] = true; continue; }
        // nothing to join: a short stub of a wide street goes, a lane may lead to the river path
        if (last === null || stub < (major ? 60 : 12)) {
          moved = true;
          if (last === null) { r.gone = true; cuts.push({ axis: r.axis, c: r.c, w: r.w, a0: r.a0, a1: r.a1 }); break; }
          cuts.push(end(r, k, last)); r['done_' + k] = true;
          continue;
        }
        if (hit && hit.a !== r[k]) { end(r, k, hit.a); moved = true; }
        r['done_' + k] = true; r['lead_' + k] = !major;
      }
    }
    if (!moved) break;
    // an end that sat on a road since removed or cut back is loose again
    for (const r of out) for (const k of ['a0', 'a1']) if (r['done_' + k] && !r['lead_' + k] && !joined(r, r[k])) { const [x, z] = onAxis(r, r[k]); if (!(riverWay(x, z) && city.waySD(x, z) < 0)) r['done_' + k] = false; }
  }
  return out.filter((r) => !r.gone && (r.seaBridge || r.a1 - r.a0 >= 6));
}

// The strips where a street was cut back from a river: green verges, level with the blocks
// either side. Rectangles, clear of the streets that stayed, the blocks and each other.
function planVerges(city) {
  // (the square of a junction reaches past the end of a street that ends on another)
  const squares = [];
  for (const r of city.roads) for (const k of ['a0', 'a1']) for (const o of city.roads) {
    if (o.axis === r.axis || Math.abs(o.c - r[k]) > o.w / 2 || r.c < o.a0 - 0.5 || r.c > o.a1 + 0.5) continue;
    const u = { a0: o.c - o.w / 2, a1: o.c + o.w / 2, c0: r.c - r.w / 2, c1: r.c + r.w / 2 };
    squares.push(r.axis === 'x' ? { x0: u.a0, x1: u.a1, z0: u.c0, z1: u.c1 } : { x0: u.c0, x1: u.c1, z0: u.a0, z1: u.a1 });
  }
  const solid = [...city.roads, ...city.blocks, ...squares];
  const sub = (list, q) => {
    const o = [];
    for (const r of list) {
      if (q.x0 >= r.x1 - 0.01 || q.x1 <= r.x0 + 0.01 || q.z0 >= r.z1 - 0.01 || q.z1 <= r.z0 + 0.01) { o.push(r); continue; }
      const z0 = Math.max(r.z0, q.z0), z1 = Math.min(r.z1, q.z1);
      if (q.z0 > r.z0) o.push({ x0: r.x0, x1: r.x1, z0: r.z0, z1: q.z0 });
      if (q.z1 < r.z1) o.push({ x0: r.x0, x1: r.x1, z0: q.z1, z1: r.z1 });
      if (q.x0 > r.x0) o.push({ x0: r.x0, x1: q.x0, z0, z1 });
      if (q.x1 < r.x1) o.push({ x0: q.x1, x1: r.x1, z0, z1 });
    }
    return o;
  };
  const V = [];
  // blocks the river took most of, too: what is left of them is bank
  const src = city.cuts.map((c) => (c.axis === 'x' ? { x0: c.a0, x1: c.a1, z0: c.c - c.w / 2, z1: c.c + c.w / 2 } : { x0: c.c - c.w / 2, x1: c.c + c.w / 2, z0: c.a0, z1: c.a1 }));
  for (const b of city.lostBlocks || []) src.push({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1 });
  for (const c of src) {
    let list = [c];
    for (const q of solid) if (rectsOverlap(c, q)) { list = sub(list, q); if (!list.length) break; }
    for (const q of V) if (list.length && rectsOverlap(c, q)) list = sub(list, q);
    for (const r of list) {
      if (r.x1 - r.x0 < 0.3 || r.z1 - r.z0 < 0.3) continue;
      // only where ground shows: not all under water, the river path or a riverside road
      let show = false;
      const nx = Math.max(2, Math.ceil((r.x1 - r.x0) / 3)), nz = Math.max(2, Math.ceil((r.z1 - r.z0) / 3));
      for (let i = 0; i <= nx && !show; i++) for (let j = 0; j <= nz && !show; j++) {
        const x = r.x0 + (r.x1 - r.x0) * i / nx, z = r.z0 + (r.z1 - r.z0) * j / nz;
        if (city.waterSD(x, z) > 2 && city.wayCorridorSD(x, z) > 0 && city.landSD(x, z) > 0) show = true;
      }
      if (!show) continue;
      const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, d = city.districtAt(cx, cz);
      V.push({ ...r, type: 'verge', lots: [], sw: { n: 0, s: 0, e: 0, w: 0 }, d, dtype: d.type, id: V.length, seed: hashInt3(r.x0, r.z0, 77) });
    }
  }
  // at the sea a street was cut off well short of the shore: its verge runs on to the quay
  const all = [...solid, ...V], dry = (x, z) => city.landSD(x, z) > 1 && city.waterSD(x, z) > 5 && city.wayCorridorSD(x, z) > 0;
  for (const v of V) for (const [k, s] of [['x0', -1], ['x1', 1], ['z0', -1], ['z1', 1]]) {
    const ax = k[0] === 'x', w = ax ? v.z1 - v.z0 : v.x1 - v.x0;
    let far = 0, n = 0;
    for (let d = 0.5; d < 60; d++) {
      let any = false, hit = null;
      for (let q = 0.25; q < w && !hit; q += 0.5) {
        const x = ax ? v[k] + s * d : v.x0 + q, z = ax ? v.z0 + q : v[k] + s * d;
        hit = all.find((r) => r !== v && x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);
        if (!hit && dry(x, z)) { any = true; n++; }
      }
      if (hit) {
        const gap = ax ? (s > 0 ? hit.x0 - v.x1 : v.x0 - hit.x1) : s > 0 ? hit.z0 - v.z1 : v.z0 - hit.z1;
        if (far && gap - far < 2) far = gap;
        break;
      }
      if (any) far = d + 0.5;
    }
    if (n > 4) v[k] += s * far;
  }
  city.verges = V;
}

// Drop blocks that are mostly sea or water; blocks cut by the shore keep their land part.
function clipBlocks(city) {
  const keep = [];
  city.lostBlocks = [];
  for (const b of city.blocks) {
    if (b.type !== 'urban' && b.type !== 'pocketpark') { keep.push(b); continue; }
    let n = 0, k = 0, wild = false;
    for (let x = b.x0 + 3; x < b.x1; x += 6) for (let z = b.z0 + 3; z < b.z1; z += 6) {
      k++;
      if (city.landSD(x, z) > 0 && city.waterSD(x, z) > 0) n++;
    }
    // no block reaches into the mountains
    for (let x = b.x0; x <= b.x1 + 0.01; x += Math.max(2, (b.x1 - b.x0) / Math.ceil((b.x1 - b.x0) / 6))) for (let z = b.z0; z <= b.z1 + 0.01; z += Math.max(2, (b.z1 - b.z0) / Math.ceil((b.z1 - b.z0) / 6))) if (city.wildSD(x, z) < 2) wild = true;
    const f = k ? n / k : 0;
    if (f < 0.25 || wild) {
      const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
      if (!wild && city.waterSD(cx, cz) < 30 && city.landSD(cx, cz) > 0) city.lostBlocks.push(b);
      continue;
    }
    b.shoreCut = f < 0.98;
    // a side whose street was cut away at the shore has no street any more
    keep.push(b);
  }
  keep.forEach((b, i) => { b.id = i; });
  city.blocks = keep;
}

// Some lanes are closed to traffic at one end (bollards and planters): pedestrian
// shortcuts and dead ends for cars.
function markDeadEnds(city, rng) {
  const P = { residential: 0.18, alt: 0.25, suburb: 0.22, oldtown: 0.2, shotengai: 0.3, mixed: 0.08, seaside: 0.12 };
  for (const r of city.roads) {
    if (r.kind !== 'lane' && r.kind !== 'alley') continue;
    const mx = r.axis === 'x' ? (r.a0 + r.a1) / 2 : r.c, mz = r.axis === 'x' ? r.c : (r.a0 + r.a1) / 2;
    const dt = city.districtAt(mx, mz).type;
    if (!rng.chance(P[dt] || 0)) continue;
    r.closed = rng.chance(0.5) ? 'a0' : 'a1';
  }
}

// A few lots in dense districts stay open: small plazas, playgrounds, community gardens.
function openSpaces(city, rng) {
  const P = { neon: 0.006, mixed: 0.01, residential: 0.014, alt: 0.02, shotengai: 0.005, oldtown: 0.008, office: 0.015, upscale: 0.01, seaside: 0.012 };
  for (const lot of city.lots) {
    if (lot.interior || lot.open) continue;
    const a = (lot.x1 - lot.x0) * (lot.z1 - lot.z0);
    if (a < 120 || a > 900) continue;
    if (!rng.chance(P[lot.dtype] || 0)) continue;
    lot.open = lot.dtype === 'alt' ? 'skate' : lot.dtype === 'residential' || lot.dtype === 'suburb' ? rng.pick(['playground', 'garden']) : 'plaza';
  }
}

function hashInt3(a, b, c) { return Math.floor(hashF(Math.round(a * 10), Math.round(b * 10), c) * 2147483647); }

// ---------------------------------------------------------------- blocks
function makeBlock(city, r, d, edges, rng) {
  const P = d.type === 'park' ? DTYPES.residential : d.P;
  const swFor = (e) => (e.kind === 'arterial' ? Math.max(4, P.sidewalk + 1) : e.kind === 'street' ? P.sidewalk : 0);
  const blk = {
    id: city.blocks.length, x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1,
    d, dtype: d.type === 'park' ? 'residential' : d.type, edges,
    sw: { n: swFor(edges.n), s: swFor(edges.s), e: swFor(edges.e), w: swFor(edges.w) },
    type: 'urban', lots: [], seed: Math.floor(rng.next() * 1e9),
  };
  city.blocks.push(blk);
  return blk;
}

function subdivide(city, r, edges, depth, rng, districtAt, addRoad) {
  const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
  const d = districtAt(cx, cz);
  const dtype = d.type === 'park' ? 'residential' : d.type;
  const P = DTYPES[dtype];
  const w = r.x1 - r.x0, h = r.z1 - r.z0;
  const maxB = P.block[1], minB = P.block[0];
  if ((w <= maxB && h <= maxB) || depth > 9 || (w < minB * 2 + 6 && h < minB * 2 + 6)) {
    const blk = makeBlock(city, r, d, edges, rng);
    // occasional pocket park / parking block in quiet districts
    if ((dtype === 'residential' || dtype === 'mixed' || dtype === 'suburb' || dtype === 'alt') && w * h < 4200 && rng.chance(dtype === 'alt' ? 0.1 : 0.07)) blk.type = 'pocketpark';
    return;
  }
  const splitX = w / maxB > h / maxB ? true : w > h * 1.1 ? true : h > w * 1.1 ? false : rng.chance(0.5);
  const span = splitX ? w : h;
  // choose street kind
  let kind;
  if (span > 220 && depth < 2) kind = 'street';
  else if (dtype === 'entertainment' || dtype === 'oldtown' || dtype === 'shotengai' || dtype === 'alt') kind = rng.chance(0.55) ? 'alley' : 'lane';
  else if (dtype === 'residential' || dtype === 'suburb') kind = rng.chance(dtype === 'suburb' ? 0.08 : 0.35) ? 'alley' : 'lane';
  else if (dtype === 'mixed') kind = rng.chance(0.35) ? 'street' : rng.chance(0.6) ? 'lane' : 'alley';
  else if (dtype === 'seaside') kind = rng.chance(0.5) ? 'street' : 'lane';
  else if (dtype === 'neon') kind = rng.chance(0.55) ? 'street' : rng.chance(0.5) ? 'lane' : 'alley';
  else kind = P.street;
  if (kind === 'alley' && span < minB * 2) kind = 'lane';
  // street widths vary from road to road
  const sw = ROAD_W[kind] * rng.pick(kind === 'street' ? [0.88, 1, 1, 1.12, 1.24] : kind === 'lane' ? [0.84, 1, 1, 1.16] : [0.85, 1, 1.15]);
  const lo = Math.max(minB, span * 0.32), hi = Math.min(span - minB - sw, span * 0.68 - sw);
  if (hi <= lo) {
    makeBlock(city, r, d, edges, rng);
    return;
  }
  const t = rng.range(lo, hi);
  if (splitX) {
    const xa = r.x0 + t, xb = xa + sw;
    const c = (xa + xb) / 2;
    // centreline extents reach the centrelines of the bounding roads
    addRoad('z', c, r.z0 - edges.n.w / 2, r.z1 + edges.s.w / 2, sw, kind);
    const e = { kind, w: sw };
    subdivide(city, { x0: r.x0, x1: xa, z0: r.z0, z1: r.z1 }, { ...edges, e }, depth + 1, rng, districtAt, addRoad);
    subdivide(city, { x0: xb, x1: r.x1, z0: r.z0, z1: r.z1 }, { ...edges, w: e }, depth + 1, rng, districtAt, addRoad);
  } else {
    const za = r.z0 + t, zb = za + sw;
    const c = (za + zb) / 2;
    addRoad('x', c, r.x0 - edges.w.w / 2, r.x1 + edges.e.w / 2, sw, kind);
    const e = { kind, w: sw };
    subdivide(city, { x0: r.x0, x1: r.x1, z0: r.z0, z1: za }, { ...edges, s: e }, depth + 1, rng, districtAt, addRoad);
    subdivide(city, { x0: r.x0, x1: r.x1, z0: zb, z1: r.z1 }, { ...edges, n: e }, depth + 1, rng, districtAt, addRoad);
  }
}

// ---------------------------------------------------------------- lots
function makeLots(city, blk, rng) {
  const P = DTYPES[blk.dtype];
  const inner = { x0: blk.x0 + blk.sw.w, x1: blk.x1 - blk.sw.e, z0: blk.z0 + blk.sw.n, z1: blk.z1 - blk.sw.s };
  blk.inner = inner;
  if (blk.type === 'pocketpark') return;
  const maxL = P.lot[1], minL = P.lot[0];
  const maxDepth = blk.dtype === 'port' ? 110 : blk.dtype === 'industrial' ? 70 : blk.dtype === 'towers' || blk.dtype === 'harbor' ? 70 : blk.dtype === 'office' || blk.dtype === 'upscale' ? 32 : blk.dtype === 'neon' ? 30 : blk.dtype === 'suburb' ? 26 : 20;
  const stack = [inner];
  const out = [];
  let guard = 0;
  while (stack.length && guard++ < 4000) {
    const r = stack.pop();
    const w = r.x1 - r.x0, h = r.z1 - r.z0;
    // decide if this rect is a lot: frontage <= maxL and depth <= maxDepth (relative to its long side touching the boundary)
    const small = Math.min(w, h), big = Math.max(w, h);
    if ((small <= maxDepth && big <= maxL * 1.3) || (w <= maxL && h <= maxL) || small < minL * 1.6) {
      out.push(r);
      continue;
    }
    // split: prefer creating street-facing strips of maxDepth
    let splitX;
    if (w > maxL * 1.3 && h <= maxDepth * 2.2) splitX = true;
    else if (h > maxL * 1.3 && w <= maxDepth * 2.2) splitX = false;
    else splitX = w > h;
    const span = splitX ? w : h;
    let t;
    const other = splitX ? h : w;
    if (other > maxDepth * 2.2 && rng.chance(0.0)) t = span / 2;
    if (span > maxDepth * 2.4 && !(splitX ? w <= maxL * 1.3 : h <= maxL * 1.3) && Math.min(w, h) > maxDepth * 2) {
      // cut a strip of maxDepth off one side
      t = rng.chance(0.5) ? rng.range(maxDepth * 0.7, maxDepth) : span - rng.range(maxDepth * 0.7, maxDepth);
    } else {
      t = span * rng.range(0.38, 0.62);
    }
    t = clamp(t, minL * 0.8, span - minL * 0.8);
    if (splitX) { stack.push({ x0: r.x0, x1: r.x0 + t, z0: r.z0, z1: r.z1 }, { x0: r.x0 + t, x1: r.x1, z0: r.z0, z1: r.z1 }); }
    else { stack.push({ x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z0 + t }, { x0: r.x0, x1: r.x1, z0: r.z0 + t, z1: r.z1 }); }
  }
  const rank = { arterial: 4, street: 3, lane: 2, alley: 1 };
  for (const r of out) {
    const touch = {
      n: Math.abs(r.z0 - inner.z0) < 0.01, s: Math.abs(r.z1 - inner.z1) < 0.01,
      w: Math.abs(r.x0 - inner.x0) < 0.01, e: Math.abs(r.x1 - inner.x1) < 0.01,
    };
    let front = null, best = -1;
    for (const k of ['n', 's', 'e', 'w']) {
      if (!touch[k]) continue;
      const sc = rank[blk.edges[k].kind] + rng.next() * 0.5;
      if (sc > best) { best = sc; front = k; }
    }
    const interior = !front;
    if (!front) {
      const dn = r.z0 - inner.z0, ds = inner.z1 - r.z1, dw = r.x0 - inner.x0, de = inner.x1 - r.x1;
      const m = Math.min(dn, ds, dw, de);
      front = m === dn ? 'n' : m === ds ? 's' : m === dw ? 'w' : 'e';
    }
    const corner = (touch.n || touch.s) && (touch.e || touch.w);
    const lot = { ...r, block: blk, front, touch, corner, interior, d: blk.d, dtype: blk.dtype, id: city.lots.length };
    city.lots.push(lot);
    blk.lots.push(lot);
  }
}

function carveLots(city) {
  const R = city.rail;
  const keep = [];
  // elevated lines: what lies right under the track (clearRails sees to their full width)
  const elev = city.lines.filter((l) => l.kind === 'elevated');
  const elevNear = (x, z, m) => {
    for (const l of elev) {
      if (x < l.bx0 - m || x > l.bx1 + m || z < l.bz0 - m || z > l.bz1 + m) continue;
      for (let i = 0; i < l.pts.length - 1; i += 1) {
        const a = l.pts[i], b = l.pts[i + 1];
        if (segDist(x, z, a[0], a[1], b[0], b[1]) < l.half + m) return true;
      }
    }
    return false;
  };
  for (const l of elev) {
    l.bx0 = Math.min(...l.pts.map((p) => p[0])); l.bx1 = Math.max(...l.pts.map((p) => p[0]));
    l.bz0 = Math.min(...l.pts.map((p) => p[1])); l.bz1 = Math.max(...l.pts.map((p) => p[1]));
  }
  const bad = (x, z) => {
    if (city.landSD(x, z) < 1.5) return true;                 // shore band and sea
    if (city.wildSD(x, z) < 3) return true;                   // mountains
    if (city.coastSD(x, z) < PORT_APRON && city.shoreAt(x, z).name === 'quay' && city.districtAt(x, z).type === 'port') return true; // crane apron
    if (city.waterSD(x, z) < RIVER.promenade) return true;    // river and canal promenades
    const w = city.wayAt(x, z);
    if (w && city.waySD(x, z) < w.sw + 1.2) return true;      // curved roads and ground railways (with pavement)
    if (railDist(R, x, z) < RAIL.half + 1.5) return true;     // loop viaduct
    if (elevNear(x, z, 1.5)) return true;                     // other viaducts
    return false;
  };
  for (const lot of city.lots) {
    let ok = true;
    // --- loop corridor: trim along the straight runs (as before)
    const h = RAIL.half + 1.5;
    const trims = [
      { axis: 'x', c: RAIL.xw, a0: RAIL.zn + RAIL.R, a1: RAIL.zs - RAIL.R },
      { axis: 'x', c: RAIL.xe, a0: RAIL.zn + RAIL.R, a1: RAIL.zs - RAIL.R },
      { axis: 'z', c: RAIL.zn, a0: RAIL.xw + RAIL.R, a1: RAIL.xe - RAIL.R },
      { axis: 'z', c: RAIL.zs, a0: RAIL.xw + RAIL.R, a1: RAIL.xe - RAIL.R },
    ];
    for (const t of trims) {
      const stHalf = city.stations.some((s) => (t.axis === 'x' ? Math.abs(s.x - t.c) < 2 && lot.z1 > s.z - 95 && lot.z0 < s.z + 95 : Math.abs(s.z - t.c) < 2 && lot.x1 > s.x - 95 && lot.x0 < s.x + 95)) ? 13 : h;
      if (t.axis === 'x') {
        if (lot.x1 > t.c - stHalf && lot.x0 < t.c + stHalf && lot.z1 > t.a0 && lot.z0 < t.a1) {
          if ((lot.x0 + lot.x1) / 2 < t.c) lot.x1 = t.c - stHalf; else lot.x0 = t.c + stHalf;
        }
      } else if (lot.z1 > t.c - stHalf && lot.z0 < t.c + stHalf && lot.x1 > t.a0 && lot.x0 < t.a1) {
        if ((lot.z0 + lot.z1) / 2 < t.c) lot.z1 = t.c - stHalf; else lot.z0 = t.c + stHalf;
      }
    }
    if (lot.x1 - lot.x0 < 5 || lot.z1 - lot.z0 < 5) ok = false;
    // --- everything else: shrink the lot away from the obstacle along its depth, else drop it
    if (ok) {
      const test = (r) => samplePts(r).some(([x, z]) => bad(x, z));
      if (test(lot)) ok = trimLot(lot, test);
    }
    // --- station plazas & entrance squares
    if (ok) {
      const cx = (lot.x0 + lot.x1) / 2, cz = (lot.z0 + lot.z1) / 2;
      for (const s of city.stations) {
        const px = s.side === 'w' ? s.x + 30 : s.side === 'e' ? s.x - 30 : s.x;
        const pz = s.side === 'n' ? s.z + 30 : s.side === 's' ? s.z - 30 : s.z;
        if (Math.abs(cx - px) < 34 && Math.abs(cz - pz) < 40) { ok = false; break; }
      }
      if (ok) for (const s of city.lineStations) {
        // station building + forecourt beside the line, platforms along it
        const ax = s.dirx, az = s.dirz, nx = -az, nz = ax;
        const dx = cx - s.x, dz = cz - s.z;
        const along = dx * ax + dz * az, across = dx * nx + dz * nz;
        if (Math.abs(along) < s.len / 2 + 8 && Math.abs(across) < (s.lineRef.half || 6) + 14) { ok = false; break; }
      }
    }
    if (ok) keep.push(lot);
    else lot.block.lots = lot.block.lots.filter((l) => l !== lot);
  }
  city.lots = keep;
  keep.forEach((l, i) => (l.id = i));
}

// Shorten a lot until the test no longer finds something in it: from the back (away from the
// street front) first, then from the sides. False when nothing useful is left of it.
function trimLot(lot, test) {
  const tries = lot.front === 'n' || lot.front === 's' ? ['z', 'x'] : ['x', 'z'];
  for (const ax of tries) for (const fromLow of [true, false]) {
    const r = { x0: lot.x0, x1: lot.x1, z0: lot.z0, z1: lot.z1 };
    for (let k = 0; k < 12; k++) {
      if (ax === 'x') { if (fromLow) r.x0 += 1.5; else r.x1 -= 1.5; } else if (fromLow) r.z0 += 1.5; else r.z1 -= 1.5;
      if (r.x1 - r.x0 < 6 || r.z1 - r.z0 < 6) break;
      if (!test(r)) { Object.assign(lot, r); lot.trimmed = true; return true; }
    }
  }
  return false;
}

// What the railways really take up: the whole width of the viaducts, the stations with their
// stairs, platforms and buildings, and the freight yard with its masts. No house stands in it.
// (A step of its own after the lots are dealt out, so the rest of the city stays as it is.)
function clearRails(city) {
  const lines = [], rects = [];
  const path = (pts, m) => lines.push({ pts, m, x0: Math.min(...pts.map((p) => p[0])) - m, x1: Math.max(...pts.map((p) => p[0])) + m, z0: Math.min(...pts.map((p) => p[1])) - m, z1: Math.max(...pts.map((p) => p[1])) + m });
  // a: half length along the track, o: half width across it
  const rect = (s, a, o) => rects.push({ x: s.x, z: s.z, dx: s.dirx, dz: s.dirz, a, o });
  for (const l of city.lines) if (l.kind === 'elevated') path(l.pts, l.half + 1.5);
  for (const w of city.geo.ways) if (w.kind === 'yard') path(w.pts, w.w / 2 + 4.2);
  for (const s of city.lineStations) {
    if (s.lineRef.kind === 'elevated') rect(s, 52, s.lineRef.half + 9.8);
    else { rect(s, 49, 8.6); rect(s, 10, 18.8); }
  }
  for (const s of city.stations) rect(s, 41, 13.8);
  const bad = (x, z) => {
    for (const q of rects) {
      const dx = x - q.x, dz = z - q.z;
      if (Math.abs(dx * q.dx + dz * q.dz) < q.a && Math.abs(dz * q.dx - dx * q.dz) < q.o) return true;
    }
    for (const l of lines) {
      if (x < l.x0 || x > l.x1 || z < l.z0 || z > l.z1) continue;
      for (let i = 0; i < l.pts.length - 1; i++) { const a = l.pts[i], b = l.pts[i + 1]; if (segDist(x, z, a[0], a[1], b[0], b[1]) < l.m) return true; }
    }
    return false;
  };
  const test = (r) => samplePts(r).some(([x, z]) => bad(x, z));
  city.lots = city.lots.filter((lot) => {
    if (!test(lot) || trimLot(lot, test)) return true;
    lot.block.lots = lot.block.lots.filter((l) => l !== lot);
    return false;
  });
  city.lots.forEach((l, i) => (l.id = i));
}

// Pull two neighbouring street-front lots apart to open a 2-3 m pedestrian passage
// between their buildings. Recorded on the block for dressing (lanterns, signs, clutter).
const PASSAGE_DT = { neon: 0.35, entertainment: 0.5, oldtown: 0.4, mixed: 0.22, residential: 0.08, alt: 0.45, shotengai: 0.4, seaside: 0.15, suburb: 0.05 };
function carvePassages(city, rng) {
  for (const blk of city.blocks) {
    const pch = PASSAGE_DT[blk.dtype];
    if (!pch || blk.type !== 'urban' || blk.lots.length < 3) continue;
    let made = 0;
    const lots = blk.lots.slice().sort((a, b) => a.x0 - b.x0 || a.z0 - b.z0);
    for (const A of lots) {
      if (made >= 2 || !rng.chance(pch * 0.5)) continue;
      for (const B of blk.lots) {
        if (A === B || A.front !== B.front || A.interior || B.interior) continue;
        const alongX = A.front === 'n' || A.front === 's';
        const touching = alongX ? Math.abs(A.x1 - B.x0) < 0.01 && Math.min(A.z1, B.z1) - Math.max(A.z0, B.z0) > 6
          : Math.abs(A.z1 - B.z0) < 0.01 && Math.min(A.x1, B.x1) - Math.max(A.x0, B.x0) > 6;
        if (!touching) continue;
        const wA = alongX ? A.x1 - A.x0 : A.z1 - A.z0, wB = alongX ? B.x1 - B.x0 : B.z1 - B.z0;
        const half = rng.range(1.0, 1.4);
        if (wA < 7 + half || wB < 7 + half) continue;
        if (A.passage || B.passage) continue;
        const p = alongX
          ? { x0: A.x1 - half, x1: B.x0 + half, z0: Math.max(A.z0, B.z0), z1: Math.min(A.z1, B.z1) }
          : { z0: A.z1 - half, z1: B.z0 + half, x0: Math.max(A.x0, B.x0), x1: Math.min(A.x1, B.x1) };
        if (alongX) { A.x1 -= half; B.x0 += half; } else { A.z1 -= half; B.z0 += half; }
        A.passage = B.passage = true;
        A.pside = alongX ? 'e' : 's'; B.pside = alongX ? 'w' : 'n';
        A.touch = { ...A.touch }; B.touch = { ...B.touch };
        p.front = A.front; p.alongX = alongX; p.seed = Math.floor(rng.next() * 1e9);
        (blk.passages = blk.passages || []).push(p);
        made++;
        break;
      }
    }
  }
}

function samplePts(r) {
  const pts = [];
  const nx = Math.max(2, Math.ceil((r.x1 - r.x0) / 4)), nz = Math.max(2, Math.ceil((r.z1 - r.z0) / 4));
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
    if (i !== 0 && i !== nx && j !== 0 && j !== nz) continue;
    pts.push([r.x0 + ((r.x1 - r.x0) * i) / nx, r.z0 + ((r.z1 - r.z0) * j) / nz]);
  }
  pts.push([(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2]);
  return pts;
}

export function segDist(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz || 1e-9;
  let t = ((px - ax) * dx + (pz - az) * dz) / l2;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(px - ax - dx * t, pz - az - dz * t);
}

// signed distance from the edge of any river, canal or pond (negative = in the water)
export function riverSD(city, x, z) { return city.waterSD(x, z); }
// old interface: "distance from the river centre line" (compare against RIVER.half + margin)
export function riverDist(city, x, z) { return city.waterSD(x, z) + RIVER.half; }

// ---------------------------------------------------------------- railway path
function buildRailPath() {
  const { xw, xe, zn, zs, R } = RAIL;
  const pts = [];
  const push = (x, z) => pts.push([x, z]);
  const arc = (cx, cz, a0, a1) => {
    const n = 24;
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; push(cx + Math.cos(a) * R, cz + Math.sin(a) * R); }
  };
  // clockwise (x right, z down): north edge eastwards
  push(xw + R, zn);
  push(xe - R, zn);
  arc(xe - R, zn + R, -Math.PI / 2, 0);
  push(xe, zs - R);
  arc(xe - R, zs - R, 0, Math.PI / 2);
  push(xw + R, zs);
  arc(xw + R, zs - R, Math.PI / 2, Math.PI);
  push(xw, zn + R);
  arc(xw + R, zn + R, Math.PI, Math.PI * 1.5);
  // resample uniformly every 2m
  const out = [];
  const cum = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const step = 2;
  const n = Math.round(total / step);
  let seg = 0, segStart = 0;
  const segLen = (i) => Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  for (let k = 0; k < n; k++) {
    const s = (k / n) * total;
    while (seg < pts.length - 2 && s > segStart + segLen(seg)) { segStart += segLen(seg); seg++; }
    const L = segLen(seg) || 1;
    const t = (s - segStart) / L;
    out.push([pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * t, pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * t]);
    if (k > 0) cum.push(s);
  }
  return { pts: out, total, step: total / n, ...RAIL };
}
export function railPointAt(rail, s) {
  const n = rail.pts.length;
  s = ((s % rail.total) + rail.total) % rail.total;
  const f = s / rail.step;
  const i = Math.floor(f) % n, j = (i + 1) % n, t = f - Math.floor(f);
  const a = rail.pts[i], b = rail.pts[j];
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
  return { x: a[0] + dx * t, z: a[1] + dz * t, dx: dx / l, dz: dz / l };
}
function stationS(rail, st) {
  // find nearest point on path to the station's nominal position
  const { xw, xe, zn, zs } = RAIL;
  const target = st.side === 'w' ? [xw, st.at] : st.side === 'e' ? [xe, st.at] : st.side === 'n' ? [st.at, zn] : [st.at, zs];
  let best = 0, bd = Infinity;
  rail.pts.forEach((p, i) => { const d = (p[0] - target[0]) ** 2 + (p[1] - target[1]) ** 2; if (d < bd) { bd = d; best = i; } });
  return best * rail.step;
}
export function railDist(rail, x, z) {
  const { xw, xe, zn, zs, R } = RAIL;
  // fast reject
  if (x > xw + 40 && x < xe - 40 && z > zn + 40 && z < zs - 40) return 99;
  if (x < xw - 40 || x > xe + 40 || z < zn - 40 || z > zs + 40) return 99;
  // rounded rectangle distance
  const cx = Math.min(Math.max(x, xw + R), xe - R), cz = Math.min(Math.max(z, zn + R), zs - R);
  const inCornerX = x < xw + R || x > xe - R, inCornerZ = z < zn + R || z > zs - R;
  if (inCornerX && inCornerZ) return Math.abs(Math.hypot(x - cx, z - cz) - R);
  return Math.min(Math.abs(x - xw), Math.abs(x - xe), Math.abs(z - zn), Math.abs(z - zs));
}

// ---------------------------------------------------------------- road graph
function buildGraph(city) {
  const nodes = city.nodes;
  const key = (x, z) => Math.round(x * 2) + ',' + Math.round(z * 2);
  const nodeMap = new Map();
  const getNode = (x, z) => {
    const k = key(x, z);
    let n = nodeMap.get(k);
    if (!n) { n = { id: nodes.length, x, z, edges: [], roads: [], wx: 0, wz: 0, signal: false }; nodes.push(n); nodeMap.set(k, n); }
    return n;
  };
  const xs = city.roads.filter((r) => r.axis === 'x');
  const zs = city.roads.filter((r) => r.axis === 'z');
  for (const r of city.roads) r.stops = [];
  for (const a of xs) {
    for (const b of zs) {
      if (b.c >= a.a0 - 0.5 && b.c <= a.a1 + 0.5 && a.c >= b.a0 - 0.5 && a.c <= b.a1 + 0.5) {
        const n = getNode(b.c, a.c);
        n.wx = Math.max(n.wx, b.w); // extent along x = width of the north-south road
        n.wz = Math.max(n.wz, a.w);
        if (!n.roads.includes(a)) n.roads.push(a);
        if (!n.roads.includes(b)) n.roads.push(b);
        a.stops.push({ t: b.c, n });
        b.stops.push({ t: a.c, n });
      }
    }
  }
  for (const r of city.roads) {
    // ends
    const e0 = r.axis === 'x' ? getNode(r.a0, r.c) : getNode(r.c, r.a0);
    const e1 = r.axis === 'x' ? getNode(r.a1, r.c) : getNode(r.c, r.a1);
    if (!r.stops.find((s) => s.n === e0)) r.stops.push({ t: r.a0, n: e0 });
    if (!r.stops.find((s) => s.n === e1)) r.stops.push({ t: r.a1, n: e1 });
    for (const s of [e0, e1]) {
      if (!s.roads.includes(r)) s.roads.push(r);
      if (r.axis === 'x') s.wz = Math.max(s.wz, r.w); else s.wx = Math.max(s.wx, r.w);
    }
    r.stops.sort((p, q) => p.t - q.t);
    // dedupe
    r.stops = r.stops.filter((s, i, arr) => i === 0 || s.n !== arr[i - 1].n);
    for (let i = 0; i < r.stops.length - 1; i++) {
      const A = r.stops[i].n, B = r.stops[i + 1].n;
      if (A === B) continue;
      const e = { id: city.edges.length, a: A, b: B, road: r, len: Math.abs(r.stops[i + 1].t - r.stops[i].t) };
      city.edges.push(e);
      A.edges.push(e);
      B.edges.push(e);
    }
  }
  // signals where two significant roads meet
  for (const n of nodes) {
    const sig = n.roads.filter((r) => r.kind === 'arterial' || r.kind === 'street');
    const hasX = sig.some((r) => r.axis === 'x'), hasZ = sig.some((r) => r.axis === 'z');
    n.signal = hasX && hasZ && n.edges.length >= 3;
    n.major = n.roads.some((r) => r.kind === 'arterial');
    n.scramble = Math.abs(n.x - SCRAMBLE.x) < 1 && Math.abs(n.z - SCRAMBLE.z) < 1;
  }
  planTram(city);
  city.signals = planSignals(city);
}

// ---------------------------------------------------------------- chunk index
function indexChunks(city) {
  const C = WORLD.chunk;
  const nx = Math.ceil((WORLD.x1 - WORLD.x0 + 80) / C), nz = Math.ceil((WORLD.z1 - WORLD.z0) / C);
  city.chunkGrid = { C, nx, nz, x0: WORLD.x0, z0: WORLD.z0 };
  const chunks = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    chunks.push({ i, j, id: j * nx + i, x0: WORLD.x0 + i * C, z0: WORLD.z0 + j * C, x1: WORLD.x0 + (i + 1) * C, z1: WORLD.z0 + (j + 1) * C, blocks: [], lots: [], roads: [], nodes: [], edges: [], bridges: [], verges: [] });
  }
  city.chunks = chunks;
  const each = (r, fn) => {
    const i0 = clamp(Math.floor((r.x0 - WORLD.x0) / C), 0, nx - 1), i1 = clamp(Math.floor((r.x1 - WORLD.x0) / C), 0, nx - 1);
    const j0 = clamp(Math.floor((r.z0 - WORLD.z0) / C), 0, nz - 1), j1 = clamp(Math.floor((r.z1 - WORLD.z0) / C), 0, nz - 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(chunks[j * nx + i]);
  };
  const owner = (x, z) => {
    const i = clamp(Math.floor((x - WORLD.x0) / C), 0, nx - 1), j = clamp(Math.floor((z - WORLD.z0) / C), 0, nz - 1);
    return chunks[j * nx + i];
  };
  city.chunkAt = owner;
  for (const b of city.blocks) owner((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2).blocks.push(b);
  for (const b of city.verges) owner((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2).verges.push(b);
  for (const l of city.lots) owner((l.x0 + l.x1) / 2, (l.z0 + l.z1) / 2).lots.push(l);
  for (const r of city.roads) each(r, (c) => c.roads.push(r));
  for (const n of city.nodes) owner(n.x, n.z).nodes.push(n);
  for (const e of city.edges) owner((e.a.x + e.b.x) / 2, (e.a.z + e.b.z) / 2).edges.push(e);
  for (const b of city.bridges) owner((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2).bridges.push(b);
}

export { rectsOverlap };
