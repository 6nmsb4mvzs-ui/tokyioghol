// The transit network: train services on the existing railway (the elevated Loop Line both
// ways round, the Chūō Line, the Kaigan Line, Bayside Transit and a freight shuttle) and bus
// routes along the street grid, with their stops. Built once with the city (no meshes here).
//
// Trains run on the left (Japan). A loop service is one closed path along one track. A line
// service is two legs, out on one track and back on the other: both termini use the platform
// on the outbound track, reached over a crossover just outside the station, and a train
// reverses there (its cars keep their place; the front becomes the back).
//
// Buses follow the lane nearest the kerb on the left, turn through the junction boxes on
// curves, stop at shelters on the kerb, and turn round at the ends of their routes by
// going round a block (no U-turns).
import { Path } from './path.js';
import { RAIL } from '../layout.js';

const TO_LOOP = 2.4;            // track offsets from the viaduct / corridor axis
const DECK = RAIL.y;            // top of the elevated decks (absolute)
const STEP = 2;                 // path sampling (m)

// rolling stock per service: car count and length, the floor above the rail top, the body
// half width (keeps a hand's breadth off the platform edges) and running figures
export const STOCK = {
  loop:    { cars: 6, carLen: 20, floor: 0.94, half: 1.45, h: 2.42, vmax: 21, acc: 0.85, dec: 0.95, doors: 4, style: 'commuter' },
  chuo:    { cars: 4, carLen: 20, floor: 0.94, half: 1.45, h: 2.42, vmax: 23, acc: 0.85, dec: 0.95, doors: 4, style: 'commuter' },
  kaigan:  { cars: 4, carLen: 19, floor: 0.58, half: 1.42, h: 2.38, vmax: 17, acc: 0.8, dec: 0.9, doors: 3, style: 'private' },
  bayside: { cars: 4, carLen: 12, floor: 0.85, half: 1.42, h: 2.3, vmax: 15, acc: 0.9, dec: 1.0, doors: 2, style: 'agt' },
  freight: { cars: 9, carLen: 15, floor: 1.1, half: 1.45, h: 2.6, vmax: 13, acc: 0.35, dec: 0.6, doors: 0, style: 'freight' },
  bus:     { cars: 1, carLen: 10.6, floor: 0.38, half: 1.24, h: 2.15, vmax: 11, acc: 1.1, dec: 1.6, doors: 2, style: 'bus' },
};

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// ------------------------------------------------------------------ line geometry
// centre-line frame of a line at track position u (straight on past the ends)
function frameOf(pts, S, u) {
  const n = pts.length;
  let k;
  if (u <= 0) k = 0;
  else if (u >= S[n - 1]) k = n - 2;
  else { let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= u) lo = m; else hi = m; } k = lo; }
  const a = pts[k], b = pts[k + 1], l = S[k + 1] - S[k] || 1e-6, t = (u - S[k]) / l;
  const tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l;
  return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, tx, tz };
}
function inGrid(city, x, z) {
  const ch = city.chunkAt(x, z);
  if (!ch) return false;
  for (const r of ch.roads) if (x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) return true;
  return false;
}
// rail top height along a line
function railTop(city, line) {
  const T = city.terrain;
  if (line.kind === 'elevated') { const y = line.y + (line.id === 'chuo' ? 0.16 : 0.1); return () => y; }
  // ground: ballast track 0.37 over the graded surface, rails let into the street at crossings
  return (x, z) => T.s(x, z) + (inGrid(city, x, z) ? 0.05 : 0.37);
}
// moving average of the heights over +-w metres (smooths the dips at level crossings)
function smoothY(pts, w) {
  const n = pts.length / 3, k = Math.max(1, Math.round(w / STEP));
  const y = new Float64Array(n);
  for (let i = 0; i < n; i++) y[i] = pts[3 * i + 1];
  for (let i = 0; i < n; i++) {
    let s = 0, c = 0;
    for (let j = Math.max(0, i - k); j <= Math.min(n - 1, i + k); j++) { s += y[j]; c++; }
    pts[3 * i + 1] = Math.max(y[i] - 0.05, s / c);
  }
}

// A path along a line from u0 to u1 (either way) at the lateral offset o(u) on the left
// normal of the +u direction. Returns a Path with u[] recorded.
function linePath(city, line, u0, u1, o, yAt, smoothW = 0) {
  const pts = [], us = [];
  const dir = u1 >= u0 ? 1 : -1, n = Math.max(2, Math.ceil(Math.abs(u1 - u0) / STEP) + 1);
  for (let i = 0; i < n; i++) {
    const u = u0 + (u1 - u0) * (i / (n - 1));
    const f = frameOf(line.pts, line.s, u);
    const off = o(u);
    const x = f.x + f.tz * off, z = f.z - f.tx * off;
    pts.push(x, yAt(x, z), z); us.push(u);
  }
  if (smoothW) smoothY(pts, smoothW);
  void dir;
  return new Path(pts, false, us);
}

// ------------------------------------------------------------------ train services
function loopServices(city) {
  const R = city.rail, P = R.pts, n = P.length;
  const y = DECK + 0.16;
  const out = [];
  for (const dir of [1, -1]) {
    // +s runs on the track to its left (rail.js track -1: offset -TO on the right normal)
    const pts = [], us = [];
    for (let k = 0; k < n; k++) {
      const i = dir > 0 ? k : (n - k) % n;
      const a = P[(i - 1 + n) % n], b = P[(i + 1) % n];
      const tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1;
      // left normal of the +s direction is (tz, -tx): +s keeps left, -s keeps to the other side
      const off = dir * TO_LOOP;
      pts.push(P[i][0] + (tz / l) * off, y, P[i][1] - (tx / l) * off);
      us.push(i * R.step);
    }
    const path = new Path(pts, true, us);
    const stock = STOCK.loop;
    const L = stock.cars * stock.carLen;
    // stations in running order
    const st = city.stations.map((s) => ({ st: s, sc: path.sOfU(s.s) })).filter((q) => q.sc >= 0).sort((a, b) => a.sc - b.sc);
    const stops = st.map((q) => ({ s: path.wrap(q.sc + L / 2), st: q.st, side: 1 }));
    out.push({
      id: 'loop' + (dir > 0 ? 'A' : 'B'), lineId: 'loop', name: 'Loop Line', jp: '環状線', color: '#6abf3a', code: 'LP',
      dirName: dir > 0 ? 'Outer loop' : 'Inner loop', dirJp: dir > 0 ? '外回り' : '内回り',
      kind: 'loop', stock, closed: true, legs: [{ path, stops, dest: null }], count: 3,
    });
  }
  return out;
}

const LINE_META = {
  chuo: { code: 'CH', stock: 'chuo', count: 2, xLen: 50 },
  inokashira: { code: 'KG', stock: 'kaigan', count: 2, xLen: 46 },
  yurikamome: { code: 'BY', stock: 'bayside', count: 2, xLen: 44 },
};

function lineService(city, line) {
  const meta = LINE_META[line.id];
  if (!meta) return null;
  const stock = STOCK[meta.stock];
  const TO = line.id === 'chuo' ? 2.4 : line.kind === 'elevated' ? 2.2 : 2.25;
  const yAt = railTop(city, line);
  const sw = line.kind === 'ground' ? 9 : 0;
  const L = stock.cars * stock.carLen, m = 2;
  const st = line.stations.slice().sort((a, b) => a.s - b.s);
  const first = st[0], last = st[st.length - 1];
  const us = first.s, ue = last.s;
  const halfP = line.kind === 'elevated' ? 46 : 42;   // half platform length
  const X = meta.xLen;
  // outbound (+u) on +TO, inbound (-u) on -TO; both termini use the +TO platform
  const xs0 = us + halfP + 5, xe0 = ue - halfP - 5;   // crossovers just outside the termini
  const oOut = () => TO;
  const oIn = (u) => {
    if (u >= xe0) return TO;
    if (u >= xe0 - X) return TO - 2 * TO * smooth((xe0 - u) / X);
    if (u > xs0 + X) return -TO;
    if (u > xs0) return -TO + 2 * TO * smooth((xs0 + X - u) / X);
    return TO;
  };
  const outPath = linePath(city, line, us - L / 2 - m, ue + L / 2 + m, oOut, yAt, sw);
  const inPath = linePath(city, line, ue + L / 2 + m, us - L / 2 - m, oIn, yAt, sw);
  // platform side (left of the direction of travel = +1): outbound on +TO has the platforms on
  // its left; inbound on -TO too, except at the termini, where it stands on +TO (right)
  const legStops = (path, inb) => st.map((q) => ({ s: path.sOfU(q.s) + L / 2, st: q, side: inb && (q === first || q === last) ? -1 : 1 }));
  const outStops = legStops(outPath, false);
  const inStops = legStops(inPath, true);
  outStops.sort((a, b) => a.s - b.s); inStops.sort((a, b) => a.s - b.s);
  return {
    id: line.id, lineId: line.id, name: line.name, jp: line.jp, color: line.color, code: meta.code,
    kind: line.kind, stock, closed: false, count: meta.count,
    // a train for a terminus waits this far short of its stop while the other train is still
    // in the terminus (until its tail has cleared the crossover by `clear` metres of its leg)
    term: { hold: L / 2 + halfP + X + 16, clear: L / 2 + halfP + X + 14 },
    legs: [
      { path: outPath, stops: outStops, dest: last, from: first },
      { path: inPath, stops: inStops, dest: first, from: last },
    ],
  };
}

// freight: one long train shuttling the whole line on its two tracks (no stops but the ends)
function freightService(city, line) {
  const stock = STOCK.freight;
  const yAt = railTop(city, line);
  const L = stock.cars * stock.carLen, m = 2, TO = 2.25;
  const u0 = 40, u1 = line.total - 40;
  const X = 60;
  const oIn = (u) => {
    if (u >= u1 - L - 30) return TO;
    if (u >= u1 - L - 30 - X) return TO - 2 * TO * smooth((u1 - L - 30 - u) / X);
    if (u > u0 + L + 30 + X) return -TO;
    if (u > u0 + L + 30) return -TO + 2 * TO * smooth((u0 + L + 30 + X - u) / X);
    return TO;
  };
  const outPath = linePath(city, line, u0 - m, u1 + m, () => TO, yAt, 9);
  const inPath = linePath(city, line, u1 + m, u0 - m, oIn, yAt, 9);
  return {
    id: 'freight', lineId: 'freight', name: line.name, jp: line.jp, color: line.color, code: 'FR',
    kind: 'ground', stock, closed: false, count: 1, freight: true,
    legs: [
      { path: outPath, stops: [{ s: outPath.total - m, st: null, side: 0, layover: 70 }], dest: null },
      // (the north end has level crossings close by: a short turn there, the long wait at the yard)
      { path: inPath, stops: [{ s: inPath.total - m, st: null, side: 0, layover: 12 }], dest: null },
    ],
  };
}

// ------------------------------------------------------------------ bus routes
// Route waypoints (x, z) near district centres and stations; the route is the shortest
// drive through them by arterials and streets, then back to the start.
const BUS_ROUTES = [
  { id: 'B01', code: '渋01', name: 'Shibuya – Roppongi – Hamamatsuchō', color: '#e0503a', via: [[-560, 170], [-250, 250], [60, 300], [330, 560]], count: 3 },
  { id: 'B02', code: '宿02', name: 'Shinjuku – Kabukichō – Ikebukuro', color: '#2f9e5a', via: [[-560, -470], [-430, -760], [-330, -1000]], count: 2 },
  { id: 'B03', code: '東03', name: 'Tokyo Sta. – Akihabara – Asakusa', color: '#3a6ad8', via: [[520, -170], [470, -520], [430, -760], [760, -960]], count: 2 },
  { id: 'B04', code: '渋04', name: 'Shibuya – Harajuku – Nakano', color: '#d88a1a', via: [[-560, 170], [-760, -150], [-1000, -560]], count: 2 },
  { id: 'B05', code: '銀05', name: 'Ginza – Tsukiji – Fukagawa', color: '#9a4ad8', via: [[420, 110], [900, 60], [1000, -280]], count: 2 },
  { id: 'B06', code: '恵06', name: 'Ebisu – Meguro – Shinagawa', color: '#1aa0b8', via: [[-300, 560], [-360, 1000], [120, 1030]], count: 2 },
  { id: 'B07', code: '渋07', name: 'Shibuya – Shimokitazawa – Setagaya', color: '#c84a8a', via: [[-560, 170], [-1000, 250], [-1000, 560]], count: 2 },
];

const BUS_KINDS = { arterial: 1.0, street: 1.35 };

function laneOffset(r) {
  if (r.kind === 'arterial') {
    if (r.w >= 24) return 9.8;            // kerb lane outside the 8.1 m line
    if (r.w >= 20) return 6.35;           // lane between the 4.6 and 8.1 m lines
    return r.w / 2 - 0.5 - 1.75;          // two-lane halves: the kerb side
  }
  return Math.max(1.6, r.w / 4);
}

// edges a bus may use
function busOK(e) {
  const r = e.road;
  if (!BUS_KINDS[r.kind]) return false;
  if (r.kind === 'street' && r.w < 7) return false;
  return true;
}

function nearestNode(city, x, z) {
  let best = null, bd = Infinity;
  for (const n of city.nodes) {
    if (!n.edges.some(busOK)) continue;
    const d = (n.x - x) ** 2 + (n.z - z) ** 2;
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}
const other = (e, n) => (e.a === n ? e.b : e.a);
const heading = (e, from) => { const to = other(e, from); return e.road.axis === 'x' ? [Math.sign(to.x - from.x), 0] : [0, Math.sign(to.z - from.z)]; };

// A* from node a (arrived by edge `inE`, or null) to node b: no U-turns, turns cost extra
function astar(city, a, b, inE, goalE = null) {
  const key = (n, e) => n.id * 8192 + (e ? e.id : 8191);
  const open = [{ n: a, e: inE, g: 0, f: Math.hypot(a.x - b.x, a.z - b.z), prev: null }];
  const best = new Map([[key(a, inE), 0]]);
  let it = 0;
  while (open.length && it++ < 60000) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (open[i].f < open[bi].f) bi = i;
    const cur = open[bi]; open[bi] = open[open.length - 1]; open.pop();
    if (cur.n === b && (goalE ? cur.e === goalE : cur.e)) return cur;
    if (cur.g > (best.get(key(cur.n, cur.e)) ?? Infinity)) continue;
    for (const e of cur.n.edges) {
      if (e === cur.e || !busOK(e)) continue;
      const nx = other(e, cur.n);
      let g = cur.g + e.len * BUS_KINDS[e.road.kind];
      if (cur.e) {
        const h0 = heading(cur.e, other(cur.e, cur.n)), h1 = heading(e, cur.n);
        const dot = h0[0] * h1[0] + h0[1] * h1[1];
        if (dot < -0.5) continue;          // no U-turns
        if (dot < 0.5) g += 45;            // a turn
      }
      const k = key(nx, e);
      if (g >= (best.get(k) ?? Infinity)) continue;
      best.set(k, g);
      open.push({ n: nx, e, g, f: g + Math.hypot(nx.x - b.x, nx.z - b.z), prev: cur });
    }
  }
  return null;
}

// the drive as a list of [edge, fromNode]: out through the waypoints, back the same way
// round, and on into the first edge again (a closed circuit with no U-turns)
function routeEdges(city, via) {
  const nodes = via.map(([x, z]) => nearestNode(city, x, z));
  const order = nodes.concat(nodes.slice(0, -1).reverse());
  const seq = [];
  let inE = null;
  const trace = (r) => { const part = []; for (let c = r; c && c.prev; c = c.prev) part.push([c.e, c.prev.n]); return part.reverse(); };
  for (let i = 0; i < order.length - 1; i++) {
    const r = astar(city, order[i], order[i + 1], inE);
    if (!r) return null;
    const part = trace(r);
    seq.push(...part);
    inE = part[part.length - 1][0];
  }
  const [e0, n0] = seq[0];
  const r = astar(city, n0, other(e0, n0), inE, e0);
  if (!r) return null;
  const part = trace(r);
  part.pop();
  seq.push(...part);
  return seq;
}

// lane line of an edge driven from node `from`: start and end points (at the junction boxes)
function laneLine(e, from) {
  const r = e.road, to = other(e, from), o = laneOffset(r);
  if (r.axis === 'x') {
    const d = Math.sign(to.x - from.x);
    const z = r.c - d * o;                     // heading +x keeps to -z (its left)
    return { ax: from.x + d * (from.wx / 2 + 0.5), az: z, bx: to.x - d * (to.wx / 2 + 0.5), bz: z, dx: d, dz: 0 };
  }
  const d = Math.sign(to.z - from.z);
  const x = r.c + d * o;                       // heading +z keeps to +x (its left)
  return { ax: x, az: from.z + d * (from.wz / 2 + 0.5), bx: x, bz: to.z - d * (to.wz / 2 + 0.5), dx: 0, dz: d };
}

// kerbed ground a bus body must stay off: the blocks (pavements included) and the raised
// medians of the wide arterials; pen(x, z) = how deep a point is inside one
function busObstacles(city) {
  if (city._busObst) return city._busObst;
  const C = 32, G = new Map();
  const add = (r) => {
    for (let i = Math.floor(r.x0 / C); i <= Math.floor(r.x1 / C); i++) for (let j = Math.floor(r.z0 / C); j <= Math.floor(r.z1 / C); j++) {
      const k = i * 100003 + j; let a = G.get(k); if (!a) G.set(k, (a = [])); a.push(r);
    }
  };
  for (const b of city.blocks) add(b);
  for (const e of city.edges) {
    const r = e.road;
    if (r.kind !== 'arterial' || r.w < 20) continue;
    const a = e.a, b = e.b;
    if (r.axis === 'x') {
      const lo = a.x < b.x ? a : b, hi = a.x < b.x ? b : a;
      const m0 = lo.x + lo.wx / 2 + 6.5, m1 = hi.x - hi.wx / 2 - 6.5;
      if (m1 > m0) add({ x0: m0, x1: m1, z0: r.c - 1, z1: r.c + 1 });
    } else {
      const lo = a.z < b.z ? a : b, hi = a.z < b.z ? b : a;
      const m0 = lo.z + lo.wz / 2 + 6.5, m1 = hi.z - hi.wz / 2 - 6.5;
      if (m1 > m0) add({ x0: r.c - 1, x1: r.c + 1, z0: m0, z1: m1 });
    }
  }
  const pen = (x, z) => {
    const a = G.get(Math.floor(x / C) * 100003 + Math.floor(z / C));
    let w = 0;
    if (a) for (const b of a) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) w = Math.max(w, Math.min(x - b.x0, b.x1 - x, z - b.z0, b.z1 - z));
    return w;
  };
  return (city._busObst = { pen });
}

// the body of a bus on a path at s (front axle 3.0 ahead of the body centre's chord, rear
// 2.65 behind, overhangs 2.25 / 2.6, half width 1.24): deepest point on kerbed ground
const BUS_PTS = [[5.25, -1.24], [5.25, 1.24], [2.6, -1.24], [2.6, 1.24], [0, -1.24], [0, 1.24], [-2.6, -1.24], [-2.6, 1.24], [-5.25, -1.24], [-5.25, 1.24]];
const _A = {}, _B = {};
function busBodyPen(path, s, pen) {
  path.at(s + 3.0, _A); path.at(s - 2.65, _B);
  const t = 2.65 / 5.65;
  const cx = _B.x + (_A.x - _B.x) * t, cz = _B.z + (_A.z - _B.z) * t;
  let fx = _A.x - _B.x, fz = _A.z - _B.z; const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l;
  let w = 0;
  for (const [a, o] of BUS_PTS) w = Math.max(w, pen(cx + fx * a - fz * o, cz + fz * a + fx * o));
  return w;
}

// A turn from lane A into lane B round an arc of radius R tangent to lane A shifted gA to its
// right and lane B shifted gB to its right (towards the middle of the road: a long bus swings
// out to get round a corner), eased in over LsA before the arc and out over LsB after it.
// aT / bT: where the arc leaves lane A / joins lane B, measured along each from the start of
// its run; the ease must fit between minA on run A and maxB on run B.
function makeTurn(A, B, R, gA, gB, minA, maxB, steep) {
  const rA = [-A.dz, A.dx], rB = [-B.dz, B.dx];
  const PA = [A.bx + rA[0] * gA, A.bz + rA[1] * gA], PB = [B.ax + rB[0] * gB, B.az + rB[1] * gB];
  const X = A.dx !== 0 ? [PB[0], PA[1]] : [PA[0], PB[1]];
  const TA = [X[0] - A.dx * R, X[1] - A.dz * R], TB = [X[0] + B.dx * R, X[1] + B.dz * R];
  const aT = (TA[0] - A.ax) * A.dx + (TA[1] - A.az) * A.dz;
  const bT = (TB[0] - B.ax) * B.dx + (TB[1] - B.az) * B.dz;
  const ease = (g) => (g > 0 ? (steep ? 2 + 2.2 * g : 5 + 3 * g) : 0);
  const LsA = ease(gA), LsB = ease(gB);
  if (aT - LsA < minA || bT + LsB > maxB) return null;
  const C = [TA[0] + B.dx * R, TA[1] + B.dz * R];
  return { R, gA, gB, LsA, LsB, aT, bT, C, A, B };
}
function arcPts(T, out) {
  const { C, R, A, B } = T;
  const n = Math.max(4, Math.ceil(R * Math.PI / 2 / 1.0));
  for (let q = 0; q <= n; q++) {
    const th = (q / n) * Math.PI / 2, c = Math.cos(th), sn = Math.sin(th);
    out.push(C[0] + (-B.dx * c + A.dx * sn) * R, C[1] + (-B.dz * c + A.dz * sn) * R);
  }
}
// lateral offset of lane run points (to the right) at `a` along the run, for the turns at
// its start (tIn) and end (tOut)
function runOff(a, tIn, tOut) {
  let off = 0;
  if (tIn && tIn.gB > 0) off = Math.max(off, tIn.gB * (1 - smooth((a - tIn.bT) / tIn.LsB)));
  if (tOut && tOut.gA > 0) off = Math.max(off, tOut.gA * smooth((a - (tOut.aT - tOut.LsA)) / tOut.LsA));
  return off;
}
function runPts(A, a0, a1, tIn, tOut, out, step = 3) {
  const k = Math.max(1, Math.ceil((a1 - a0) / step));
  for (let q = 0; q <= k; q++) {
    const a = a0 + (a1 - a0) * q / k, off = runOff(a, tIn, tOut);
    out.push(A.ax + A.dx * a - A.dz * off, A.az + A.dz * a + A.dx * off);
  }
}
// a straight-on crossing: an S from lane A at aT to lane B at bT
function jogPts(T, out) {
  const { A, B } = T;
  const p0 = [A.ax + A.dx * T.aT, A.az + A.dz * T.aT], p3 = [B.ax + B.dx * T.bT, B.az + B.dz * T.bT];
  const d = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]);
  const k = 0.5 * d;
  const p1 = [p0[0] + A.dx * k, p0[1] + A.dz * k], p2 = [p3[0] - B.dx * k, p3[1] - B.dz * k];
  const nseg = Math.max(2, Math.ceil(d / 2.5));
  for (let q = 1; q < nseg; q++) {
    const t = q / nseg, it = 1 - t;
    out.push(it * it * it * p0[0] + 3 * it * it * t * p1[0] + 3 * it * t * t * p2[0] + t * t * t * p3[0],
      it * it * it * p0[1] + 3 * it * it * t * p1[1] + 3 * it * t * t * p2[1] + t * t * t * p3[1]);
  }
}
// deepest a bus body gets on to kerbed ground driving along the points xz
function sweepPen(xz, pen, stop = 0.02) {
  const pts = [];
  for (let i = 0; i < xz.length; i += 2) pts.push(xz[i], 0, xz[i + 1]);
  const P = new Path(pts, false);
  let w = 0;
  for (let s = 2.7; s < P.total - 2.3 && w <= stop; s += 0.5) w = Math.max(w, busBodyPen(P, s, pen));
  return w;
}
const GS = [0, 0.5, 1, 1.5, 2, 2.6, 3.2];
const GPAIRS = GS.flatMap((a) => GS.map((b) => [a, b])).sort((p, q) => p[0] + p[1] - q[0] - q[1] || Math.abs(p[0] - p[1]) - Math.abs(q[0] - q[1]));
// the gentlest turn whose sweep stays on the road (none at all for straight on)
function fitTurn(A, B, minA, maxB, pen, steep = false) {
  const cr = A.dx * B.dz - A.dz * B.dx;
  if (Math.abs(cr) < 0.5) return null;
  const left = cr < 0;
  const Rs = left ? [3.4, 3.9, 4.4, 5, 5.7, 6.5, 7.5] : [11, 9.5, 8.2, 7.2, 6.4, 5.7, 5, 4.4];
  let best = null;
  for (const [gA, gB] of GPAIRS) for (const R of Rs) {
    const T = makeTurn(A, B, R, gA, gB, minA, maxB, steep);
    if (!T) continue;
    // sweep the body through the turn on a little path of its own
    const xz = [];
    runPts(A, Math.max(minA, T.aT - T.LsA - 12), T.aT, null, T, xz, 1);
    arcPts(T, xz);
    runPts(B, T.bT, Math.min(maxB, T.bT + T.LsB + 12), T, null, xz, 1);
    const w = T.pen = sweepPen(xz, pen);
    if (w <= 0.02) return T;
    if (!best || w < best.pen) best = T;
  }
  return best;
}
// fit every turn of a circuit: first each with half of the runs either side, then the ones
// that do not fit again with what their neighbours leave over (and steeper swings)
function fitTurns(lines, lens, pen) {
  const n = lines.length, nx = (i) => (i + 1) % n, pv = (i) => (i - 1 + n) % n;
  const turns = lines.map((A, i) => fitTurn(A, lines[nx(i)], lens[i] / 2, lens[nx(i)] / 2, pen));
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < n; i++) {
      const t = turns[i];
      if (!t || t.pen <= 0.02) continue;
      const tp = turns[pv(i)], tn = turns[nx(i)];
      const minA = tp ? tp.bT + tp.LsB + 0.5 : Math.min(0, lens[i] / 2);
      const maxB = tn ? tn.aT - tn.LsA - 0.5 : Math.max(lens[nx(i)], lens[nx(i)] / 2);
      for (const steep of [false, true]) {
        const t2 = fitTurn(lines[i], lines[nx(i)], minA, maxB, pen, steep);
        if (t2 && t2.pen < turns[i].pen) turns[i] = t2;
        if (turns[i].pen <= 0.02) break;
      }
    }
  }
  return turns;
}

function busPath(city, seq0) {
  const T = city.terrain;
  const { pen } = busObstacles(city);
  // two junctions a few metres apart leave no run between them: drive straight from one to
  // the other
  const seq = seq0.filter(([e, from]) => { const A = laneLine(e, from); return (A.bx - A.ax) * A.dx + (A.bz - A.az) * A.dz > 0.5; });
  const lines = seq.map(([e, from]) => laneLine(e, from));
  const lens = lines.map((A) => (A.bx - A.ax) * A.dx + (A.bz - A.az) * A.dz);
  const n = seq.length;
  const turns = fitTurns(lines, lens, pen);
  // straight on: where the lane steps sideways (roads of different widths or a staggered
  // crossing) the bus moves over where its sweep stays on the road: in the junction, or before
  // or after it on the wider side
  for (let i = 0; i < n; i++) {
    if (turns[i]) continue;
    const A = lines[i], B = lines[(i + 1) % n], lenA = lens[i], lenB = lens[(i + 1) % n];
    const j = Math.abs((B.ax - A.bx) * -A.dz + (B.az - A.bz) * A.dx);
    const cands = [[lenA, 0]];
    if (j > 0.3) for (const L of [8 + 3 * j, 5 + 1.5 * j]) cands.push([Math.max(lenA / 2, lenA - L), 0], [lenA, Math.min(lenB / 2, L)]);
    let best = null;
    for (const [aT, bT] of cands) {
      const T = { jog: true, A, B, aT, bT, gA: 0, gB: 0, LsA: 0, LsB: 0 };
      const xz = [];
      runPts(A, Math.max(lenA / 2, aT - 12), aT, null, null, xz, 1);
      jogPts(T, xz);
      runPts(B, bT, Math.min(lenB / 2, bT + 12), null, null, xz, 1);
      T.pen = sweepPen(xz, pen);
      if (!best || T.pen < best.pen - 0.01) best = T;
      if (T.pen <= 0.01) break;
    }
    turns[i] = best;
  }
  const pts = [];
  const push = (x, z) => {
    const k = pts.length;
    if (k && Math.hypot(pts[k - 3] - x, pts[k - 1] - z) < 0.3) return;
    pts.push(x, T.s(x, z), z);
  };
  const marks = [];  // per edge: path index where its run starts / ends
  for (let i = 0; i < n; i++) {
    const [e, from] = seq[i];
    const A = lines[i], len = lens[i];
    const tIn = turns[(i - 1 + n) % n], tOut = turns[i];
    const a0 = tIn ? tIn.bT : 0, a1 = tOut ? tOut.aT : len;
    const startIdx = pts.length / 3;
    const xz = [];
    runPts(A, a0, a1, tIn, tOut, xz);
    for (let q = 0; q < xz.length; q += 2) push(xz[q], xz[q + 1]);
    // the ease zones at either end (a stopped bus stands clear of them, square to the kerb)
    const e0 = tIn ? tIn.bT + tIn.LsB : 0;
    const e1 = tOut ? tOut.aT - tOut.LsA : len;
    marks.push({ e, from, i0: startIdx, i1: pts.length / 3 - 1, A, a0, a1, e0, e1 });
    if (!tOut.jog) {
      const arc = [];
      arcPts(tOut, arc);
      for (let q = 0; q < arc.length; q += 2) push(arc[q], arc[q + 1]);
      continue;
    }
    // straight on through the junction (or a jog between lanes): a smooth S
    const jz = [];
    jogPts(tOut, jz);
    for (let q = 0; q < jz.length; q += 2) push(jz[q], jz[q + 1]);
  }
  const path = new Path(pts, true);
  // s of each run's lane-line start (along = 0) and end (along = len)
  for (const M of marks) {
    const len = lens[marks.indexOf(M)];
    M.s0 = path.s[Math.min(M.i0, path.n - 1)] - M.a0;
    M.s1 = path.s[Math.min(M.i1, path.n - 1)] + (len - M.a1);
  }
  path.turnPen = turns.reduce((m, t) => Math.max(m, t ? t.pen : 0), 0);
  path.turns = turns; path.lens = lens; path.seq = seq;
  return { path, marks };
}

// the block beside a kerb point (urban blocks only) and the side of it facing the road
function kerbBlock(city, r, a, side) {
  // side: -1 / +1 = the kerb at r.c - w/2 / r.c + w/2
  const k = r.c + side * (r.w / 2 + 1.2);
  const x = r.axis === 'x' ? a : k, z = r.axis === 'x' ? k : a;
  const ch = city.chunkAt(x, z);
  if (!ch) return null;
  for (const b of ch.blocks) {
    if (x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) continue;
    const kk = r.axis === 'x' ? (side > 0 ? 'n' : 's') : (side > 0 ? 'w' : 'e');
    return { blk: b, k: kk };
  }
  return null;
}

function placeStops(city, route, marks, used, why = null) {
  const stops = [];
  const wps = route.wpNodes;
  let last = -1e9;
  const no = (k) => { if (why) why[k] = (why[k] || 0) + 1; };
  for (let mi = 0; mi < marks.length; mi++) {
    const M = marks[mi];
    const A = M.A;
    const r = M.e.road;
    const len = Math.hypot(A.bx - A.ax, A.bz - A.az);
    if (M.i1 <= M.i0 || len < 30) { no('short'); continue; }
    const nearWp = wps.some((n) => n === M.from || n === other(M.e, M.from));
    if (M.s0 + len * 0.55 - last < (nearWp ? 160 : 300)) { no('spacing'); continue; }
    const side = r.axis === 'x' ? -A.dx : A.dz;   // kerb on the bus's left: heading +x at -z, heading +z at +x
    const a0 = r.axis === 'x' ? A.ax : A.az, dA = r.axis === 'x' ? A.dx : A.dz;
    // another route's stop on this kerb close by: share it
    const clearOf = (along) => along - 6.5 >= M.e0 && along + 5 <= M.e1;   // the bus square to the kerb
    const near = used.find((q) => q.road === r && q.side === side && Math.abs(q.a - (a0 + dA * len * 0.55)) < 45 && (q.a - a0) * dA > 8 && (q.a - a0) * dA < len - 6 && clearOf((q.a - a0) * dA));
    if (near) {
      if (!near.routes.includes(route)) near.routes.push(route);
      stops.push({ ref: near, s: M.s0 + (near.a - a0) * dA, lo: M.s0 + M.e0, hi: M.s0 + M.e1, road: r });
      last = M.s0 + (near.a - a0) * dA;
      continue;
    }
    // a new stop in the middle of the run
    let ok = null;
    for (const f of [0.55, 0.4, 0.7, 0.3, 0.8]) {
      const along = len * f;
      if (along < 10 || along > len - 7 || !clearOf(along)) continue;
      const cx = A.ax + A.dx * along, cz = A.az + A.dz * along;
      const kx = r.axis === 'x' ? cx : r.c + side * r.w / 2, kz = r.axis === 'x' ? r.c + side * r.w / 2 : cz;
      const kb = kerbBlock(city, r, r.axis === 'x' ? cx : cz, side);
      const sw = kb && kb.blk.type === 'urban' ? kb.blk.sw[kb.k] || 0 : 0;
      // clear of the footbridge stairs, subway stair halls, other stops and the water
      let clash = false;
      for (const fb of city.footbridges) if (Math.hypot(fb.x - kx, fb.z - kz) < 26) clash = true;
      for (const se of city.subwayEntrances || []) if (Math.hypot(se.x - kx, se.z - kz) < 10) clash = true;
      for (const q of used) if (Math.hypot(q.x - kx, q.z - kz) < 12) clash = true;
      const ox = r.axis === 'z' ? side * 1.2 : 0, oz = r.axis === 'x' ? side * 1.2 : 0;
      if (clash) { no('clash'); continue; }
      if (city.waterSD(kx, kz) < 3 || city.coastSD(kx, kz) < 3 || city.waySD(kx + ox, kz + oz) < 1) { no('edge'); continue; }
      ok = { along, cx, cz, kx, kz, kb, sw };
      break;
    }
    if (!ok) continue;
    const s = M.s0 + ok.along;
    const stop = {
      id: route.id + '-' + stops.length, x: ok.kx, z: ok.kz, road: r, axis: r.axis, a: r.axis === 'x' ? ok.cx : ok.cz, side,
      blk: ok.kb && ok.kb.blk.type === 'urban' ? ok.kb.blk : null, k: ok.kb ? ok.kb.k : null, sw: ok.sw, routes: [route],
      // a glass shelter on a wide pavement, else the pole and its sign at the kerb
      shelter: ok.sw >= 2.9,
    };
    stop.name = stopName(city, ok.kx, ok.kz);
    used.push(stop);
    stops.push({ ref: stop, s, lo: M.s0 + M.e0, hi: M.s0 + M.e1, road: r });
    last = s;
  }
  return stops;
}

// a stop's name: the station when it is right there, else the district and its chōme
// (numbered by a 150 m cell); a name already given to a stop elsewhere gets a suffix
const NAMES = new Map();
function stopName(city, x, z) {
  let best = null, bd = 150;
  for (const s of city.allStations) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; best = s; } }
  let nm;
  if (best) nm = { name: best.name + ' Sta.', jp: best.jp + '駅前' };
  else {
    const d = city.districtAt(x, z);
    const n = 1 + (Math.abs(Math.floor(x / 150) * 7 + Math.floor(z / 150) * 3) % 7);
    nm = { name: d.name + ' ' + n + '-chōme', jp: d.jp + n + '丁目' };
  }
  const prev = NAMES.get(nm.name);
  if (prev && Math.hypot(prev.x - x, prev.z - z) > 70) {
    for (const [en, jp] of [[' Kōen-mae', '公園前'], [' Iriguchi', '入口'], [' Shako-mae', '車庫前'], [' Hashi', '橋'], [' Kōsaten', '交差点']]) {
      const n2 = { name: nm.name.replace(' Sta.', '') + en, jp: nm.jp.replace('駅前', '') + jp };
      if (!NAMES.has(n2.name)) { nm = n2; break; }
    }
  }
  if (!NAMES.has(nm.name)) NAMES.set(nm.name, { x, z });
  return nm;
}

function busRoutes(city, why = null) {
  const out = [], used = [];
  NAMES.clear();
  for (const def of BUS_ROUTES) {
    const seq = routeEdges(city, def.via);
    if (!seq || !seq.length) continue;
    const { path, marks } = busPath(city, seq);
    const route = {
      id: def.id, lineId: def.id, code: def.code, name: def.name, jp: def.code, color: def.color,
      kind: 'bus', stock: STOCK.bus, closed: true, count: def.count,
      path, wpNodes: def.via.map(([x, z]) => nearestNode(city, x, z)), seq,
    };
    const stops = placeStops(city, route, marks, used, why).sort((a, b) => a.s - b.s);
    route.stops = stops.map((q) => q.ref);
    route.legs = [{ path, stops: stops.map((q) => ({ s: q.s + 4.5, st: q.ref, side: 1, ...pullIn(q) })), dest: null }];
    route.ends = [stopName(city, def.via[0][0], def.via[0][1]), stopName(city, def.via[def.via.length - 1][0], def.via[def.via.length - 1][1])];
    // where the bus turns for home: the stop nearest the far waypoint
    const far = route.wpNodes[route.wpNodes.length - 1];
    const fs = path.nearest(far.x, far.z).s;
    route.turnS = fs;
    route.signals = signalStops(marks);
    out.push(route);
  }
  return out;
}

// the bus pulls in to the kerb at a stop: its body square to the kerb from q.s - 6 to q.s + 4.5,
// 0.35 m clear of it, easing in and out along the straight run of the street only
function pullIn(q) {
  const r = q.road;
  const gap = r.w / 2 - laneOffset(r) - STOCK.bus.half;
  const rin = Math.min(8 + gap * 6, q.s - 6 - q.lo), rout = Math.min(6 + gap * 5, q.hi - (q.s + 4.5));
  // never steeper than 1 in 6 sideways
  const pull = Math.max(0, Math.min(gap - 0.35, Math.max(0, rin) / 6, Math.max(0, rout) / 6));
  return { pull, p0: q.s - 6 - Math.max(rin, 0), p1: q.s - 6, p2: q.s + 4.5, p3: q.s + 4.5 + Math.max(rout, 0) };
}

// stop lines of the signalled junctions along a bus route: { s (where the bus front waits),
// n (node), ax (axis of the road the bus is on) }
function signalStops(marks) {
  const out = [];
  for (const M of marks) {
    const to = other(M.e, M.from);
    if (!to.signal || M.i1 <= M.i0) continue;
    out.push({ s: M.s1 - 6.6, n: to, ax: M.e.road.axis });
  }
  return out;
}

// ------------------------------------------------------------------ public
export function buildTransit(city) {
  const trains = [];
  trains.push(...loopServices(city));
  for (const l of city.lines) {
    if (l.id === 'freight') { trains.push(freightService(city, l)); continue; }
    const s = lineService(city, l);
    if (s) trains.push(s);
  }
  const why = {};
  const buses = busRoutes(city, why);
  // merged list of all bus stops, and bus lanes (arterial runs the buses drive)
  const busStops = [];
  for (const r of buses) for (const q of r.stops) if (!busStops.includes(q)) busStops.push(q);
  const lanes = new Map();
  for (const r of buses) for (const [e, from] of r.seq) {
    if (e.road.kind !== 'arterial') continue;
    const A = laneLine(e, from);
    lanes.set(e.id + ':' + (A.dx + A.dz), { e, from, A, o: laneOffset(e.road), color: r.color });
  }
  // stops by block, for the street furniture
  for (const q of busStops) if (q.blk) (q.blk.busStops || (q.blk.busStops = [])).push(q);
  const T = { trains, buses, busStops, busLanes: [...lanes.values()], why };
  city.transit = T;
  return T;
}

export { laneLine, laneOffset };
