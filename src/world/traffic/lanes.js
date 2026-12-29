// Lanes for the traffic, built lazily from the street graph: a run along each road per
// direction and lane (straight, at the lane's offset from the centre line, from just outside
// one junction box to just short of the next) and connectors through the junction boxes
// (cubic curves from one run's end to the next run's start: a tight turn to the left, a wide
// one to the right, a straight line or a gentle S where the lanes do not line up).
//
// Japan drives on the left: heading +x keeps to -z, heading +z keeps to +x. Arterials of
// 20 m and more have two lanes each way (the kerb lane beyond is for the buses and the
// kerbside); narrower arterials and streets one; the narrow lanes are one-way (offset 0);
// alleys carry no traffic. Along the avenues with a tram the tracks take the middle of the road:
// the two lanes lie outside them, nobody turns right across the tracks from the avenue, and the
// narrow streets that meet it without a light only turn left into it and out of it.
import { Path } from '../transit/path.js';
import { hashF } from '../../core/rng.js';

export const RANK = { arterial: 3, street: 2, lane: 1 };
const COST = { arterial: 1, street: 1.3, lane: 3.5 };
const STEP = 4;
export const other = (e, n) => (e.a === n ? e.b : e.a);

const AVENUE_LANES = [2.8, 6.35], TRAM_LANES = [6.35, 9.8];
// lane centre offsets from the centre line (toward the left of travel), inner lane first
export function laneOffsets(r) {
  if (r.kind === 'arterial') {
    if (r.w >= 20) return r.tram ? TRAM_LANES : AVENUE_LANES;
    return [Math.min(r.w / 2 - 2.25, r.w / 4 + 0.6)];
  }
  if (r.kind === 'street') return [Math.max(1.6, r.w / 4)];
  if (r.kind === 'lane') return [0];
  return null;
}
// the one way a narrow lane runs (+1: toward +x / +z)
export function oneWay(r) { return r.kind === 'lane' ? (hashF(r.id, 77) < 0.5 ? 1 : -1) : 0; }
// may a car drive edge e starting from node `from`?
export function drivable(e, from) {
  const r = e.road;
  if (!RANK[r.kind]) return false;
  const ow = oneWay(r);
  if (!ow) return true;
  const to = other(e, from);
  return Math.sign(r.axis === 'x' ? to.x - from.x : to.z - from.z) === ow;
}
const heading = (e, from) => { const to = other(e, from); return e.road.axis === 'x' ? [Math.sign(to.x - from.x), 0] : [0, Math.sign(to.z - from.z)]; };
// turn from edge a (arriving at node n) into edge b: 'L', 'R', 'S' or 'U'
export function turnOf(a, n, b) {
  const h0 = heading(a, other(a, n)), h1 = heading(b, n);
  const dot = h0[0] * h1[0] + h0[1] * h1[1], cr = h0[0] * h1[1] - h0[1] * h1[0];
  if (dot > 0.5) return 'S';
  if (dot < -0.5) return 'U';
  return cr < 0 ? 'L' : 'R';
}

// may a car that arrives at junction n on edge a go on along edge b?
export function mayTurn(a, n, b) {
  const t = turnOf(a, n, b);
  if (t === 'U') return false;
  if (a.road.tram && t === 'R') return false;
  if (!n.signal && t !== 'L' && !(t === 'S' && a.road.tram) && n.roads.some((r) => r.tram)) return false;
  return true;
}

// the ways of driving a street that lead nowhere (a dead end, a junction where no turn is
// allowed, or streets that only lead to those): traffic never takes them
function traps(city) {
  const key = (e, n) => e.id * 2 + (n === e.b ? 1 : 0), bad = new Set(), Q = [];
  const look = (e, n) => { if (!RANK[e.road.kind] || bad.has(key(e, n)) || !drivable(e, other(e, n))) return; if (n.edges.some((q) => q !== e && drivable(q, n) && mayTurn(e, n, q) && !bad.has(key(q, other(q, n))))) return; bad.add(key(e, n)); Q.push([e, n]); };
  for (const e of city.edges || []) { look(e, e.a); look(e, e.b); }
  while (Q.length) { const [e, n] = Q.pop(), m = other(e, n); for (const q of m.edges) if (q !== e) look(q, m); }
  return { has: (e, n) => bad.has(key(e, n)), size: bad.size };
}

export class LaneNet {
  constructor(city, xings = []) {
    this.city = city;
    this.traps = traps(city);
    this.T = city.terrain;
    this.xings = xings;
    this.runs = new Map();
    this.conns = new Map();
  }

  // ---------------------------------------------------------------- runs
  run(e, from, li) {
    const offs = laneOffsets(e.road);
    li = Math.min(li, offs.length - 1);
    const key = e.id * 8 + (from === e.a ? 0 : 4) + li;
    let R = this.runs.get(key);
    if (R) return R;
    const r = e.road, to = other(e, from), o = offs[li];
    let ax, az, bx, bz, dx, dz;
    if (r.axis === 'x') {
      dx = Math.sign(to.x - from.x); dz = 0;
      az = bz = r.c - dx * o;
      ax = from.x + dx * (from.wx / 2 + 0.5); bx = to.x - dx * (to.wx / 2 + 0.5);
    } else {
      dz = Math.sign(to.z - from.z); dx = 0;
      ax = bx = r.c + dz * o;
      az = from.z + dz * (from.wz / 2 + 0.5); bz = to.z - dz * (to.wz / 2 + 0.5);
    }
    let len = (bx - ax) * dx + (bz - az) * dz;
    if (len < 1) {
      // junctions a few metres apart: a short run in the middle
      const mx = (ax + bx) / 2, mz = (az + bz) / 2;
      ax = mx - dx * 0.5; az = mz - dz * 0.5; bx = mx + dx * 0.5; bz = mz + dz * 0.5; len = 1;
    }
    const n = Math.max(1, Math.ceil(len / STEP)), pts = [];
    for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; pts.push(x, this.T.s(x, z), z); }
    R = new Path(pts, false);
    R.key = key; R.run = true; R.e = e; R.from = from; R.to = to; R.li = li; R.o = o; R.dx = dx; R.dz = dz;
    R.nl = offs.length; R.rank = RANK[r.kind]; R.road = r;
    R.vmax = r.kind === 'arterial' ? 13.5 : r.kind === 'street' ? (r.w >= 8.5 ? 10 : 8.5) : 5.5;
    // the stop line before the next junction (6.5 m out from its box), and what it stops for
    R.stopS = Math.max(0.3, len - 6.0);
    R.sig = to.signal ? to : null;
    R.axis = r.axis;
    // an unsignalled junction: a stop sign for the smaller road, give way between equals
    let top = 0;
    for (const q of to.edges) if (q !== e && RANK[q.road.kind]) top = Math.max(top, RANK[q.road.kind]);
    R.rule = R.sig ? 'signal' : to.edges.length < 3 && top <= R.rank ? 'free' : top > R.rank ? 'stop' : top === R.rank ? 'yield' : 'main';
    if (to.edges.length < 2) R.rule = 'end';
    // too short to stop on without sitting in the junction behind: the two are taken as one
    R.inner = len < 13.5 && R.rule !== 'free' && R.rule !== 'end';
    // level crossings: stop short of the barrier (and always come to a halt there first)
    R.xstops = [];
    for (const X of this.xings) {
      if (Math.abs(X.x - (ax + bx) / 2) > len / 2 + 40 || Math.abs(X.z - (az + bz) / 2) > len / 2 + 40) continue;
      const h = X.span / 2 + 12;
      const t = segX(ax, az, bx, bz, X.x - X.dx * h, X.z - X.dz * h, X.x + X.dx * h, X.z + X.dz * h);
      if (t < 0) continue;
      R.xstops.push({ X, s: Math.max(0.3, t * len - (X.line.half + 4.2)) });
    }
    this.runs.set(key, R);
    return R;
  }

  // the run if it has been made (no new one)
  peek(e, from, li) { return this.runs.get(e.id * 8 + (from === e.a ? 0 : 4) + li) || null; }

  // ---------------------------------------------------------------- connectors
  conn(A, B) {
    const key = A.key * 1e6 + B.key;
    let C = this.conns.get(key);
    if (C) return C;
    const p0x = A.x[A.n - 1], p0z = A.z[A.n - 1], p3x = B.x[0], p3z = B.z[0];
    const cr = A.dx * B.dz - A.dz * B.dx, dot = A.dx * B.dx + A.dz * B.dz;
    const d = Math.hypot(p3x - p0x, p3z - p0z), pts = [];
    const put = (x, z) => pts.push(x, this.T.s(x, z), z);
    // a turn: straight on to the corner, a quarter circle as wide as the corner allows, on
    // along the new road
    const Xx = A.dx !== 0 ? p3x : p0x, Xz = A.dx !== 0 ? p0z : p3z;
    const dA = (Xx - p0x) * A.dx + (Xz - p0z) * A.dz, dB = (p3x - Xx) * B.dx + (p3z - Xz) * B.dz;
    if (Math.abs(cr) > 0.5 && dA > 0.4 && dB > 0.4) {
      const r = Math.min(dA, dB);
      const ax = Xx - A.dx * r, az = Xz - A.dz * r, ox = ax + B.dx * r, oz = az + B.dz * r;
      const line = (x0, z0, x1, z1, first) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 1.2); for (let q = first ? 0 : 1; q <= n; q++) put(x0 + (x1 - x0) * q / Math.max(1, n), z0 + (z1 - z0) * q / Math.max(1, n)); };
      if (dA - r > 0.05) line(p0x, p0z, ax, az, true); else put(p0x, p0z);
      const na = Math.max(4, Math.ceil(r * Math.PI / 2 / 0.9));
      for (let q = 1; q <= na; q++) {
        const th = q / na * Math.PI / 2, c = Math.cos(th), sn = Math.sin(th);
        put(ox + r * (-B.dx * c + A.dx * sn), oz + r * (-B.dz * c + A.dz * sn));
      }
      if (dB - r > 0.05) line(ox + A.dx * r, oz + A.dz * r, p3x, p3z, false);
    } else {
      // straight across (a gentle S where the lanes do not line up), or junctions too close
      // together for a proper corner: a short curve
      const k1 = Math.max(0.5, d * (Math.abs(cr) > 0.5 ? 0.3 : 0.4)), k2 = k1;
      const p1x = p0x + A.dx * k1, p1z = p0z + A.dz * k1, p2x = p3x - B.dx * k2, p2z = p3z - B.dz * k2;
      const n = Math.max(3, Math.ceil(d / 1.2));
      for (let q = 0; q <= n; q++) {
        const t = q / n, it = 1 - t;
        put(it * it * it * p0x + 3 * it * it * t * p1x + 3 * it * t * t * p2x + t * t * t * p3x, it * it * it * p0z + 3 * it * it * t * p1z + 3 * it * t * t * p2z + t * t * t * p3z);
      }
    }
    C = new Path(pts, false);
    C.key = key; C.conn = true; C.A = A; C.B = B; C.node = A.to;
    C.turn = dot > 0.5 ? 'S' : cr < 0 ? 'L' : 'R';
    // how fast the curve can be taken (lateral 2.4 m/s2 on its tightest bend)
    let Rmin = 1e9;
    for (let i = 1; i < C.n - 1; i++) {
      const ax = C.x[i] - C.x[i - 1], az = C.z[i] - C.z[i - 1], bx = C.x[i + 1] - C.x[i], bz = C.z[i + 1] - C.z[i];
      const la = Math.hypot(ax, az), lb = Math.hypot(bx, bz);
      const ang = Math.abs(Math.atan2(ax * bz - az * bx, ax * bx + az * bz));
      if (ang > 1e-4) Rmin = Math.min(Rmin, (la + lb) / 2 / ang);
    }
    // (at a crawl round any corner; a little slower straight over a real junction)
    C.vmax = Math.min(Math.min(A.vmax, B.vmax), Math.max(2.2, Math.sqrt(2.4 * Rmin)));
    if (C.turn === 'S' && A.to.edges.length >= 3) C.vmax = Math.min(C.vmax, Math.max(A.vmax, B.vmax) * 0.82);
    C.dx = B.dx; C.dz = B.dz;
    // (the other ways out of the same lane: they share their first few metres)
    (A.outs || (A.outs = [])).push(C);
    this.conns.set(key, C);
    return C;
  }

  // ---------------------------------------------------------------- routing
  // A* over (node, arriving edge): no U-turns, turns cost a little, the narrow lanes a lot
  route(a, inE, b, maxIt = 5000) {
    const key = (n, e) => n.id * 16384 + (e ? e.id : 16383);
    const open = new Heap();
    open.push({ n: a, e: inE, g: 0, prev: null }, Math.hypot(a.x - b.x, a.z - b.z));
    const best = new Map([[key(a, inE), 0]]);
    let it = 0;
    while (open.size && it++ < maxIt) {
      const cur = open.pop();
      if (cur.n === b && cur.e) {
        const out = [];
        for (let c = cur; c && c.prev; c = c.prev) out.push(c.e);
        return out.reverse();
      }
      if (cur.g > (best.get(key(cur.n, cur.e)) ?? Infinity)) continue;
      for (const e of cur.n.edges) {
        if (e === cur.e || !drivable(e, cur.n)) continue;
        const nx = other(e, cur.n);
        let g = cur.g + e.len * COST[e.road.kind];
        if (cur.e) {
          const t = turnOf(cur.e, cur.n, e);
          if (!mayTurn(cur.e, cur.n, e)) continue;
          if (t === 'R') g += 25; else if (t === 'L') g += 12;
        }
        const k = key(nx, e);
        if (g >= (best.get(k) ?? Infinity)) continue;
        best.set(k, g);
        open.push({ n: nx, e, g, prev: cur }, g + Math.hypot(nx.x - b.x, nx.z - b.z));
      }
    }
    return null;
  }
}

// a small binary heap (min by priority)
export class Heap {
  constructor() { this.a = []; this.p = []; }
  get size() { return this.a.length; }
  push(v, pr) {
    const a = this.a, p = this.p;
    let i = a.length; a.push(v); p.push(pr);
    while (i > 0) { const j = (i - 1) >> 1; if (p[j] <= pr) break; a[i] = a[j]; p[i] = p[j]; i = j; }
    a[i] = v; p[i] = pr;
  }
  pop() {
    const a = this.a, p = this.p, top = a[0], lv = a.pop(), lp = p.pop();
    if (a.length) {
      let i = 0;
      const n = a.length;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= n) break;
        if (c + 1 < n && p[c + 1] < p[c]) c++;
        if (p[c] >= lp) break;
        a[i] = a[c]; p[i] = p[c]; i = c;
      }
      a[i] = lv; p[i] = lp;
    }
    return top;
  }
}

// where segment p0-p1 crosses segment q0-q1: the fraction along p (or -1)
function segX(p0x, p0z, p1x, p1z, q0x, q0z, q1x, q1z) {
  const rx = p1x - p0x, rz = p1z - p0z, sx = q1x - q0x, sz = q1z - q0z;
  const den = rx * sz - rz * sx;
  if (Math.abs(den) < 1e-9) return -1;
  const t = ((q0x - p0x) * sz - (q0z - p0z) * sx) / den, u = ((q0x - p0x) * rz - (q0z - p0z) * rx) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : -1;
}
