// City plan: roads, blocks, lots, river, railway, special sites, road graph.
// Everything is deterministic from the seed so the city is the same each launch.
import { RNG, hashF, valueNoise, clamp } from '../core/rng.js';
import { WORLD, DTYPES, DISTRICTS, STATIONS } from './data.js';
import { planBuilding } from './buildings.js';

export const AX = [-1190, -890, -600, -320, -40, 250, 560, 830, 975];
export const AZ = [-1190, -905, -620, -340, -60, 220, 500, 790, 1000, 1190];
const AXW = [14, 24, 24, 24, 24, 24, 24, 24, 16];
const AZW = [14, 24, 24, 24, 24, 24, 24, 24, 24, 14];

export const ROAD_W = { arterial: 24, street: 9, lane: 5.5, alley: 3.6 };

export const RAIL = { xw: -627, xe: 587, zn: -932, zs: 527, R: 95, y: 9, half: 7 };
export const RIVER = { half: 9, water: -2.3, bed: -3.6, promenade: 6 };
export const SCRAMBLE = { x: -600, z: 220 };

function rectsOverlap(a, b, m = 0) {
  return a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.z0 < b.z1 + m && a.z1 > b.z0 - m;
}

export function generateLayout(seed = 1337) {
  const rng = new RNG(seed);
  const city = {
    seed,
    roads: [], blocks: [], lots: [], buildings: [], specials: [], bridges: [],
    nodes: [], edges: [], stations: [], plazas: [],
    rail: null, river: null,
  };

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

  // ------------------------------------------------------------ specials (whole superblocks)
  const SPECIAL_SB = [
    { kind: 'yoyogi', x0: AX[0], x1: AX[1], z0: AZ[3], z1: AZ[5] },
    { kind: 'shiba', x0: AX[5], x1: AX[6], z0: AZ[6], z1: AZ[7] },
    { kind: 'asakusa', x0: AX[6], x1: AX[7], z0: AZ[0], z1: AZ[1] },
  ];

  // ------------------------------------------------------------ arterials
  let roadId = 0;
  const addRoad = (axis, c, a0, a1, w, kind, extra = {}) => {
    const r = { id: roadId++, axis, c, a0, a1, w, kind, ...extra };
    if (axis === 'x') { r.x0 = a0; r.x1 = a1; r.z0 = c - w / 2; r.z1 = c + w / 2; }
    else { r.z0 = a0; r.z1 = a1; r.x0 = c - w / 2; r.x1 = c + w / 2; }
    city.roads.push(r);
    return r;
  };
  // east-west arterials (axis x) — skip through Yoyogi park
  AZ.forEach((z, j) => {
    const w = AZW[j];
    if (z === AZ[4]) { addRoad('x', z, AX[1], AX[AX.length - 1], w, 'arterial', { art: true }); }
    else addRoad('x', z, AX[0], AX[AX.length - 1], w, 'arterial', { art: true });
  });
  AX.forEach((x, i) => {
    addRoad('z', x, AZ[0], AZ[AZ.length - 1], AXW[i], 'arterial', { art: true });
  });
  const roadAt = (axis, c) => city.roads.find((r) => r.axis === axis && Math.abs(r.c - c) < 0.1);

  // ------------------------------------------------------------ river (curving, Meguro-style)
  const ctrl = [[-1215, 650], [-1050, 640], [-900, 680], [-760, 700], [-620, 690], [-480, 722], [-360, 702], [-250, 738], [-170, 760], [-118, 820], [-60, 858], [80, 878], [240, 902], [420, 890], [600, 922], [760, 952], [900, 942], [1030, 960]];
  const rpts = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    const segLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const steps = Math.max(2, Math.ceil(segLen / 6));
    for (let k = 0; k < steps; k++) {
      const t = k / steps, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      rpts.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  rpts.push(ctrl[ctrl.length - 1]);
  city.river = { pts: rpts, ...RIVER };
  buildRiverField(city);

  // ------------------------------------------------------------ railway loop
  city.rail = buildRailPath();
  for (const st of STATIONS) {
    const s = stationS(city.rail, st);
    const p = railPointAt(city.rail, s);
    city.stations.push({ ...st, s, x: p.x, z: p.z, dirx: p.dx, dirz: p.dz, len: 150 });
  }

  // ------------------------------------------------------------ superblock subdivision
  const sbs = [];
  for (let i = 0; i < AX.length - 1; i++) {
    for (let j = 0; j < AZ.length - 1; j++) {
      const x0 = AX[i] + AXW[i] / 2, x1 = AX[i + 1] - AXW[i + 1] / 2;
      const z0 = AZ[j] + AZW[j] / 2, z1 = AZ[j + 1] - AZW[j + 1] / 2;
      sbs.push({ x0, x1, z0, z1, i, j });
    }
  }
  const edgeArt = (w) => ({ kind: 'arterial', w });
  for (const sb of sbs) {
    const cx = (sb.x0 + sb.x1) / 2, cz = (sb.z0 + sb.z1) / 2;
    const sp = SPECIAL_SB.find((s) => cx > s.x0 && cx < s.x1 && cz > s.z0 && cz < s.z1);
    const edges = { n: edgeArt(AZW[sb.j]), s: edgeArt(AZW[sb.j + 1]), w: edgeArt(AXW[sb.i]), e: edgeArt(AXW[sb.i + 1]) };
    if (sp && sp.kind === 'yoyogi') {
      // merge the two park superblocks into one block, created once
      if (sb.j === 3) {
        const blk = makeBlock(city, { x0: sb.x0, x1: sb.x1, z0: sb.z0, z1: AZ[5] - AZW[5] / 2 }, districtAt(cx, cz + 140), edges, rng);
        blk.type = 'park'; blk.special = 'yoyogi';
        blk.sw = { n: 4, s: 4, e: 4, w: 4 };
        city.specials.push({ kind: 'yoyogi', block: blk });
      }
      continue;
    }
    if (sp) {
      const blk = makeBlock(city, sb, districtAt(cx, cz), edges, rng);
      blk.type = sp.kind === 'asakusa' ? 'temple' : 'park';
      blk.special = sp.kind;
      blk.sw = { n: 4, s: 4, e: 4, w: 4 };
      city.specials.push({ kind: sp.kind, block: blk });
      continue;
    }
    subdivide(city, sb, edges, 0, rng, districtAt, addRoad);
  }

  // ------------------------------------------------------------ lots
  for (const blk of city.blocks) {
    if (blk.type !== 'urban') continue;
    makeLots(city, blk, rng);
  }

  // carve rail corridor, river promenade, station plazas
  carveLots(city);
  // narrow walk-through passages between shop buildings (yokocho style)
  for (const lot of city.lots) { lot.sx = lot.x0; lot.sz = lot.z0; }
  carvePassages(city, new RNG(seed ^ 0x9a55));

  // ------------------------------------------------------------ buildings
  for (const lot of city.lots) {
    const b = planBuilding(lot, city, new RNG(hashInt3(lot.sx, lot.sz, seed)));
    if (b) { lot.b = b; b.lot = lot; city.buildings.push(b); }
  }

  // ------------------------------------------------------------ bridges & graph
  findBridges(city);
  buildGraph(city);
  indexChunks(city);
  return city;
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
    if ((dtype === 'residential' || dtype === 'mixed') && w * h < 4200 && rng.chance(0.07)) blk.type = 'pocketpark';
    return;
  }
  const splitX = w / maxB > h / maxB ? true : w > h * 1.1 ? true : h > w * 1.1 ? false : rng.chance(0.5);
  const span = splitX ? w : h;
  // choose street kind
  let kind;
  if (span > 220 && depth < 2) kind = 'street';
  else if (dtype === 'entertainment' || dtype === 'oldtown') kind = rng.chance(0.3) ? 'alley' : 'lane';
  else if (dtype === 'residential') kind = rng.chance(0.15) ? 'alley' : 'lane';
  else if (dtype === 'neon') kind = rng.chance(0.55) ? 'street' : rng.chance(0.5) ? 'lane' : 'alley';
  else kind = P.street;
  if (kind === 'alley' && span < minB * 2) kind = 'lane';
  const sw = ROAD_W[kind];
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
  const maxDepth = blk.dtype === 'towers' || blk.dtype === 'harbor' ? 70 : blk.dtype === 'office' || blk.dtype === 'upscale' ? 32 : 22;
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
  for (const lot of city.lots) {
    let ok = true;
    // --- rail corridor
    const h = RAIL.half + 1.5;
    // straight runs: trim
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
    // corners: sample distance to rail path
    if (ok) {
      const pts = samplePts(lot);
      for (const [x, z] of pts) { if (railDist(R, x, z) < h) { ok = false; break; } }
    }
    // --- river promenade
    if (ok) {
      const lim = RIVER.half + RIVER.promenade;
      for (const [x, z] of samplePts(lot)) { if (riverDist(city, x, z) < lim) { ok = false; break; } }
    }
    // --- station plazas & scramble square
    if (ok) {
      for (const s of city.stations) {
        // plaza on the street side of the station
        const px = s.side === 'w' ? s.x + 30 : s.side === 'e' ? s.x - 30 : s.x;
        const pz = s.side === 'n' ? s.z + 30 : s.side === 's' ? s.z - 30 : s.z;
        const cx = (lot.x0 + lot.x1) / 2, cz = (lot.z0 + lot.z1) / 2;
        if (Math.abs(cx - px) < 34 && Math.abs(cz - pz) < 40) { ok = false; break; }
      }
    }
    if (ok) keep.push(lot);
    else lot.block.lots = lot.block.lots.filter((l) => l !== lot);
  }
  city.lots = keep;
  keep.forEach((l, i) => (l.id = i));
}

// Pull two neighbouring street-front lots apart to open a 2-3 m pedestrian passage
// between their buildings. Recorded on the block for dressing (lanterns, signs, clutter).
const PASSAGE_DT = { neon: 0.35, entertainment: 0.5, oldtown: 0.4, mixed: 0.22, residential: 0.08 };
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

// ---------------------------------------------------------------- river field
function buildRiverField(city) {
  const pts = city.river.pts;
  const x0 = -1210, z0 = 560, w = 2250, h = 480;
  const TW = 2048, TH = 448;
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) segs.push([pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]]);
  // bucket segments by x
  const BW = 20, nb = Math.ceil(w / BW) + 1;
  const buckets = Array.from({ length: nb }, () => []);
  for (const s of segs) {
    const a = Math.floor((Math.min(s[0], s[2]) - 40 - x0) / BW), b = Math.floor((Math.max(s[0], s[2]) + 40 - x0) / BW);
    for (let k = Math.max(0, a); k <= Math.min(nb - 1, b); k++) buckets[k].push(s);
  }
  const field = new Float32Array(TW * TH);
  const tex = new Uint8Array(TW * TH);
  for (let j = 0; j < TH; j++) {
    const z = z0 + ((j + 0.5) / TH) * h;
    for (let i = 0; i < TW; i++) {
      const x = x0 + ((i + 0.5) / TW) * w;
      const bk = buckets[Math.floor((x - x0) / BW)];
      let best = 1e9;
      for (const s of bk) {
        const d = segDist(x, z, s[0], s[1], s[2], s[3]);
        if (d < best) best = d;
      }
      const sd = Math.min(best, 60) - RIVER.half;
      field[j * TW + i] = sd;
      tex[j * TW + i] = clamp(Math.round(128 + sd * 8), 0, 255);
    }
  }
  city.river.field = { x0, z0, w, h, TW, TH, data: field, tex };
  city.river.segs = segs;
  city.river.buckets = { BW, list: buckets, x0 };
}

export function segDist(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz || 1e-9;
  let t = ((px - ax) * dx + (pz - az) * dz) / l2;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(px - ax - dx * t, pz - az - dz * t);
}

// signed distance from river channel edge (negative = inside channel). Bilinear from the field.
export function riverSD(city, x, z) {
  const f = city.river.field;
  const u = ((x - f.x0) / f.w) * f.TW - 0.5, v = ((z - f.z0) / f.h) * f.TH - 0.5;
  if (u < 0 || v < 0 || u >= f.TW - 1 || v >= f.TH - 1) return 50;
  const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
  const d = f.data, k = j * f.TW + i;
  return (d[k] * (1 - fu) + d[k + 1] * fu) * (1 - fv) + (d[k + f.TW] * (1 - fu) + d[k + f.TW + 1] * fu) * fv;
}
// distance from river centreline (exact)
export function riverDist(city, x, z) {
  const b = city.river.buckets;
  const k = Math.floor((x - b.x0) / b.BW);
  if (k < 0 || k >= b.list.length) return 999;
  let best = 999;
  for (const s of b.list[k]) { const d = segDist(x, z, s[0], s[1], s[2], s[3]); if (d < best) best = d; }
  return best;
}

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

// ---------------------------------------------------------------- bridges
function findBridges(city) {
  for (const r of city.roads) {
    const len = r.a1 - r.a0;
    let inR = false, start = 0;
    for (let s = 0; s <= len; s += 1) {
      const a = r.a0 + s;
      const x = r.axis === 'x' ? a : r.c, z = r.axis === 'x' ? r.c : a;
      // test across road width
      const sd = Math.min(riverSD(city, x, z), riverSD(city, r.axis === 'x' ? x : x - r.w / 2, r.axis === 'x' ? z - r.w / 2 : z), riverSD(city, r.axis === 'x' ? x : x + r.w / 2, r.axis === 'x' ? z + r.w / 2 : z));
      const inside = sd < 1.5;
      if (inside && !inR) { inR = true; start = a; }
      if ((!inside || s >= len) && inR) {
        inR = false;
        const a0 = start - 2.5, a1 = a + 2.5;
        const b = r.axis === 'x' ? { x0: a0, x1: a1, z0: r.z0 - 0.6, z1: r.z1 + 0.6 } : { x0: r.x0 - 0.6, x1: r.x1 + 0.6, z0: a0, z1: a1 };
        city.bridges.push({ ...b, road: r, axis: r.axis, a0, a1 });
      }
    }
  }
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
    n.phase = hashF(Math.round(n.x), Math.round(n.z), 5) * 60;
    n.scramble = Math.abs(n.x - SCRAMBLE.x) < 1 && Math.abs(n.z - SCRAMBLE.z) < 1;
  }
}

// ---------------------------------------------------------------- chunk index
function indexChunks(city) {
  const C = WORLD.chunk;
  const nx = Math.ceil((WORLD.x1 - WORLD.x0 + 80) / C), nz = Math.ceil((WORLD.z1 - WORLD.z0) / C);
  city.chunkGrid = { C, nx, nz, x0: WORLD.x0, z0: WORLD.z0 };
  const chunks = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    chunks.push({ i, j, id: j * nx + i, x0: WORLD.x0 + i * C, z0: WORLD.z0 + j * C, x1: WORLD.x0 + (i + 1) * C, z1: WORLD.z0 + (j + 1) * C, blocks: [], lots: [], roads: [], nodes: [], edges: [], bridges: [] });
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
  for (const l of city.lots) owner((l.x0 + l.x1) / 2, (l.z0 + l.z1) / 2).lots.push(l);
  for (const r of city.roads) each(r, (c) => c.roads.push(r));
  for (const n of city.nodes) owner(n.x, n.z).nodes.push(n);
  for (const e of city.edges) owner((e.a.x + e.b.x) / 2, (e.a.z + e.b.z) / 2).edges.push(e);
  for (const b of city.bridges) owner((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2).bridges.push(b);
}

export { rectsOverlap };
