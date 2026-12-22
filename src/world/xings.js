// Where the ground railways cross streets and curved roads: the shapes the road, its
// pavements and the ballast are cut to there, and how high the rails lie (let into the road
// at a crossing, on their ballast bed elsewhere, with an even ramp between the two).
import { boxOf, meets } from './clip.js';

const RAIL_FLUSH = 0.05, RAIL_BED = 0.37, RAMP = 4;
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// the bands of a way as quads, one per segment, from offset d0 to d1
function bands(w, d0, d1) {
  const at = (k, d) => [w.pts[k][0] + w.nrm[k].nx * ((w.offset || 0) + d), w.pts[k][1] + w.nrm[k].nz * ((w.offset || 0) + d)];
  const out = [];
  for (let i = 0; i < w.pts.length - 1; i++) out.push([at(i, d0), at(i + 1, d0), at(i + 1, d1), at(i, d1)]);
  return out;
}

// The crossings of a railway and a curved road: { rail, road, box, railQ, roadQ } with the
// corridors of both as quads (their outer edges, pavements and verges included).
export function wayCrossings(city) {
  if (city._wayX) return city._wayX;
  const out = [], W = city.geo.ways;
  for (const rail of W) {
    if (rail.kind === 'road') continue;
    const R = bands(rail, -rail.w / 2 - rail.sw, rail.w / 2 + rail.sw).map((q) => [q, boxOf(q)]);
    for (const road of W) {
      if (road.kind !== 'road') continue;
      const D = bands(road, -road.w / 2 - road.sw, road.w / 2 + road.sw).map((q) => [q, boxOf(q)]);
      let cur = null;
      R.forEach(([q, b], i) => {
        const hit = [];
        D.forEach(([, e], j) => { if (meets(b, e)) hit.push(j); });
        if (!hit.length) { cur = null; return; }
        if (!cur) out.push(cur = { rail, road, i0: i, i1: i, j0: hit[0], j1: hit[0] });
        cur.i1 = i; cur.j0 = Math.min(cur.j0, ...hit); cur.j1 = Math.max(cur.j1, ...hit);
      });
      for (const X of out) if (X.rail === rail && X.road === road && !X.box) {
        X.railQ = R.slice(Math.max(0, X.i0 - 1), X.i1 + 2).map((q) => q[0]);
        X.roadQ = D.slice(Math.max(0, X.j0 - 1), X.j1 + 2).map((q) => q[0]);
        X.box = boxOf(X.railQ.flat());
      }
    }
  }
  return (city._wayX = out);
}

function lineSD(P, j0, j1, x, z) {
  let best = Infinity;
  for (let j = Math.max(0, j0); j < Math.min(P.length - 1, j1); j++) {
    const ax = P[j][0], az = P[j][1], dx = P[j + 1][0] - ax, dz = P[j + 1][1] - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}
// true on the flush crossing of a railway and a curved road (its dipped pavements too), and
// within m of it: no lamps, trees or furniture there
export function onCrossing(city, x, z, m = 0) {
  for (const X of wayCrossings(city)) {
    const b = X.box;
    if (x < b.x0 - m || x > b.x1 + m || z < b.z0 - m || z > b.z1 + m) continue;
    if (lineSD(X.rail.pts, X.i0 - 3, X.i1 + 4, x, z) < X.rail.w / 2 + X.rail.sw + m && lineSD(X.road.pts, X.j0 - 3, X.j1 + 4, x, z) < X.road.w / 2 + X.road.sw + m) return true;
  }
  return false;
}

// distance from a point to the middle line of a curved road where a railway crosses it, less
// its half width: negative on the carriageway (Infinity away from every crossing)
export function crossRoadSD(city, x, z, m = 8, pavement = false) {
  let best = Infinity;
  for (const X of wayCrossings(city)) {
    const b = X.box;
    if (x < b.x0 - m || x > b.x1 + m || z < b.z0 - m || z > b.z1 + m) continue;
    best = Math.min(best, lineSD(X.road.pts, X.j0 - 3, X.j1 + 4, x, z) - X.road.w / 2 - (pavement ? X.road.sw : 0));
  }
  return best;
}

const onStreet = (city, x, z) => {
  const ch = city.chunkAt(x, z);
  if (ch) for (const r of ch.roads) if (x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) return true;
  return crossRoadSD(city, x, z, 2, true) < 0;
};
// Height of the rail heads over the ground at a point of a track that runs along (tx, tz) (a
// unit vector): by the distance along the track to the next street, so a street the track
// only runs beside does not count.
export function railLift(city, x, z, tx, tz) {
  if (onStreet(city, x, z)) return RAIL_FLUSH;
  let best = RAMP;
  for (const s of [1, -1]) for (let a = 0.5; a < best + 0.5; a += 0.5) {
    if (!onStreet(city, x + tx * s * a, z + tz * s * a)) continue;
    let lo = a - 0.5, hi = a;
    for (let k = 0; k < 5; k++) { const m = (lo + hi) / 2; if (onStreet(city, x + tx * s * m, z + tz * s * m)) hi = m; else lo = m; }
    best = Math.min(best, hi);
    break;
  }
  return RAIL_FLUSH + (RAIL_BED - RAIL_FLUSH) * smooth(best / RAMP);
}
