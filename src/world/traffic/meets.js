// The car meets. After dark the tuning scene gathers here and there in the city, in the lots
// of the harbour and the works, under the towers and along wide streets (sites.js): cars
// parked in rows or in a circle with their floor lighting on, people standing round them,
// music from an open boot, and something going on: drifting, donuts, burnouts, a sprint down
// a long lot, races round the block. By day there is now and then a quiet one.
//
// Where and what is left to chance: a handful at a time, spread over the map, each for a
// while, then another somewhere else. Far from the player a meet is only a note of where it
// is; it is set up when they come near, out of sight.
//
// After some time the police come: patrol cars with their light bars and sirens on, along the
// streets like everybody else. The people run, the cars leave through the ways out of the lot
// or straight from the kerb and are off through the streets, sliding round the corners, with
// the patrol cars after them (car.rush in system.js). Whoever drives off in a tuned car from
// a meet that is being broken up has one behind them too, for a while.
//
// The parked cars are ordinary parked cars (system.js, addSpot): the player can take one. The
// ones doing something are actors: driven along a path made for them here, drawn, heard and
// bumped into like the traffic. On the road they become traffic.
import * as THREE from 'three';
import { U } from '../../gfx/materials.js';
import { Path } from '../transit/path.js';
import { carPick } from './models.js';
import { meetCar, patrolCar } from './mix.js';
import { neonOf, neonNow } from './neon.js';
import { LOTS, KERBS } from './sites.js';
import { Crash } from './crash.js';
import { RANK, drivable, other, laneOffsets, turnOf, mayTurn, Heap } from './lanes.js';

const LIVE_R = 250, SLEEP_R = 330;       // set up within this of the player, put away beyond
const APART = 380;                       // between two meets
const TAU = Math.PI * 2;
const rnd = Math.random;
const range = (a, b) => a + rnd() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const pickW = (tab) => { let t = 0; for (const k in tab) t += tab[k]; let r = rnd() * t, last = null; for (const k in tab) { last = k; if ((r -= tab[k]) <= 0) return k; } return last; };
const _e = new THREE.Euler(0, 0, 0, 'YXZ'), PA = {}, PB = {};

// ------------------------------------------------------------------ paths
// a line of points with its corners rounded (by at most t metres to either side of each)
function round(pts, t) {
  const P = pts.filter((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 0.05), out = [P[0]];
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1], b = P[i], c = P[i + 1], la = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const k = Math.min(t, la / 2, lc / 2), p = [b[0] + (a[0] - b[0]) * k / la, b[1] + (a[1] - b[1]) * k / la], q = [b[0] + (c[0] - b[0]) * k / lc, b[1] + (c[1] - b[1]) * k / lc];
    for (let j = 0; j <= 5; j++) { const s = j / 5, u = 1 - s; out.push([u * u * p[0] + 2 * u * s * b[0] + s * s * q[0], u * u * p[1] + 2 * u * s * b[1] + s * s * q[1]]); }
  }
  out.push(P[P.length - 1]);
  return out;
}
// a path through these points, sampled every metre or so, with how sharply it bends (k, signed:
// + to the left) and how fast it can be driven (vl) at every point
function track(pts, closed, grip, vtop, brake = 5) {
  const L = [];
  const n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = pts[i], b = pts[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(d / 1.1));
    if (d < 0.02) continue;
    for (let j = 0; j < m; j++) L.push(a[0] + (b[0] - a[0]) * j / m, 0, a[1] + (b[1] - a[1]) * j / m);
  }
  if (!closed) L.push(pts[n - 1][0], 0, pts[n - 1][1]);
  const P = new Path(L, closed), N = P.n, k = P.k = new Float32Array(N), vl = P.vl = new Float32Array(N);
  const at = (i) => (closed ? (i + N) % N : clamp(i, 0, N - 1));
  for (let i = 0; i < N; i++) {
    const a = at(i - 2), b = at(i + 2), dx0 = P.x[i] - P.x[a], dz0 = P.z[i] - P.z[a], dx1 = P.x[b] - P.x[i], dz1 = P.z[b] - P.z[i];
    const l = (Math.hypot(dx0, dz0) + Math.hypot(dx1, dz1)) / 2;
    k[i] = l > 0.1 && Math.hypot(dx0, dz0) > 0.05 && Math.hypot(dx1, dz1) > 0.05 ? wrapA(Math.atan2(dx1, dz1) - Math.atan2(dx0, dz0)) / l : 0;
    vl[i] = Math.min(vtop, Math.sqrt(grip / Math.max(1e-3, Math.abs(k[i]))));
  }
  for (let r = 0; r < (closed ? 2 : 1); r++) for (let i = N - 1; i >= 0; i--) { const j = at(i + 1), d = Math.hypot(P.x[j] - P.x[i], P.z[j] - P.z[i]); if (j !== i) vl[i] = Math.min(vl[i], Math.sqrt(vl[j] * vl[j] + 2 * brake * d)); }
  return P;
}
const sample = (P, A, s) => A[Math.min(P.n - 1, P.seg(P.closed ? P.wrap(s) : clamp(s, 0, P.total)))];
const circle = (x, z, r, a0 = 0, n = 40) => Array.from({ length: n }, (_, i) => [x + Math.cos(a0 + i / n * TAU) * r, z + Math.sin(a0 + i / n * TAU) * r]);
// a figure of eight: two circles of radius r, their middles d to either side, crossed by the
// lines that touch both
function eight(r, d) {
  const f = Math.acos(r / d), out = [], n = 26;
  for (let i = 0; i <= n; i++) { const a = f + (TAU - 2 * f) * i / n; out.push([-d + r * Math.cos(a), r * Math.sin(a)]); }
  for (let i = 0; i <= n; i++) { const a = Math.PI - f - (TAU - 2 * f) * i / n; out.push([d + r * Math.cos(a), r * Math.sin(a)]); }
  return out;
}

// is there a way on for a car at that end of a street, other than turning round?
const goesOn = (e, n) => n.edges.some((q) => q !== e && RANK[q.road.kind] >= 2 && drivable(q, n));

export class Meets {
  constructor(T) {
    this.T = T; this.g = T.g;
    this.list = []; this.actors = []; this.cops = []; this.recent = [];
    this.id = 1; this.clock = 0; this.tick = 0; this.cool = 0; this.first = true;
    this.sites = [
      ...LOTS.map(([x0, z0, x1, z1, ...ways]) => ({ lot: true, x: (x0 + x1) / 2, z: (z0 + z1) / 2, x0, z0, x1, z1, ways, r: Math.hypot(x1 - x0, z1 - z0) / 2 })),
      ...KERBS.map(([axis, c, half, a, b]) => {
        // (not where the buses pull in)
        const X = axis === 'x', q0 = (a[0] || b[0])[0] + 8, edge = T.city.edges.find((e) => e.road.axis === axis && Math.abs(e.road.c - c) < 0.5 && (X ? Math.min(e.a.x, e.b.x) < q0 && Math.max(e.a.x, e.b.x) > q0 : Math.min(e.a.z, e.b.z) < q0 && Math.max(e.a.z, e.b.z) > q0));
        const bus = (edge && edge.road.busKerb) || {}; if (bus[-1]) a = []; if (bus[1]) b = [];
        if (!edge || !a.length && !b.length || !goesOn(edge, edge.a) || !goesOn(edge, edge.b)) return null;
        const all = [...a, ...b], lo = Math.min(...all.map((q) => q[0])), hi = Math.max(...all.map((q) => q[0] + (q[1] - 1) * 6.3)), m = (lo + hi) / 2;
        return { lot: false, edge, axis, c, half, sides: { '-1': a, 1: b }, x: axis === 'x' ? m : c, z: axis === 'x' ? c : m, r: (hi - lo) / 2 };
      }).filter(Boolean),
    ];
    this.red = [0, 1].map(() => ({ x: 0, y: -999, z: 0, r: 1, g: 0.07, b: 0.04, i: 2.4, range: 15, thr: 0, indoor: true, always: true, off: true, pri: 0.3 }));
  }

  // ---------------------------------------------------------------- where and when
  // how many there are at this hour, in this weather
  count() {
    const h = this.T.hour, n = h >= 20.5 || h < 4 ? 6 : h >= 19 ? 3 : h < 5 ? 2 : h >= 9 ? 2 : 1, rain = this.T.rain;
    return rain > 0.55 ? Math.floor(n / 4) : rain > 0.2 ? Math.ceil(n / 2) : n;
  }
  night() { const h = this.T.hour; return h >= 19 || h < 5; }
  // the list kept up: what is over goes, another begins somewhere else
  plan(px, pz) {
    const want = this.count(), L = this.list;
    for (let i = L.length - 1; i >= 0; i--) { const M = L[i]; if (!M.live && (M.state !== 'on' || M.age > M.life || L.length > want && M.age > 90 && !M.near)) L.splice(i, 1); }
    if (L.length >= want || this.cool > 0) return;
    if (this.add(px, pz) && !this.first) this.cool = range(12, 45);
  }
  add(px, pz, site = null, act = null) {
    const free = (r) => this.sites.filter((s) => !this.recent.includes(s) && Math.hypot(s.x - px, s.z - pz) > LIVE_R + s.r && !this.list.some((M) => Math.hypot(M.x - s.x, M.z - s.z) < r));
    if (!site) {
      let C = free(APART);
      if (!C.length) return null;
      // (one of them within reach of the player)
      if (!this.list.some((M) => M.state === 'on' && Math.hypot(M.x - px, M.z - pz) < 750)) { const N = C.filter((s) => Math.hypot(s.x - px, s.z - pz) < 750); if (N.length) C = N; }
      const w = {}; C.forEach((s, i) => (w[i] = s.lot ? 2 : s.race === false ? 0.2 : 0.9));
      site = C[pickW(w)];
      // (a street that is no use for a race is only taken now and then)
      if (!site.lot && site.race === undefined) { site.race = this.raceRoute({ edge: site.edge }); if (!site.race) return null; }
    }
    const M = { id: this.id++, site, x: site.x, z: site.z, r: site.r, act: act || this.pickAct(site), age: 0, life: range(600, 1500), seen: 0, raidAt: range(150, 330), state: 'on', live: false, near: false, spots: null, people: null, left: 0 };
    this.list.push(M);
    this.recent.push(site); if (this.recent.length > 9) this.recent.shift();
    return M;
  }
  pickAct(s) {
    if (!this.night()) return 'show';
    if (!s.lot) return s.race !== false && rnd() < 0.82 ? 'race' : 'show';
    const a = Math.max(s.x1 - s.x0, s.z1 - s.z0) / 2, b = Math.min(s.x1 - s.x0, s.z1 - s.z0) / 2, w = { show: 1.4, burnout: 2 };
    if (b >= 13) w.circle = 2.6;
    if (b >= 14.5 && a >= 24) w.drift = 3.4;
    if (a >= 42 && b >= 13) w.sprint = 2.6;
    return pickW(w);
  }

  // ---------------------------------------------------------------- setting one up
  // who stands where, what goes on (once, when the player first comes near)
  layout(M) {
    const s = M.site, night = this.night(), used = new Set();
    M.spots = []; M.acts = []; M.people = []; M.ways = [];
    const car = () => { let P; for (let k = 0; k < 6; k++) { P = meetCar(rnd(), rnd()); if (used.has(P.kind) && k < 4) continue; if (carPick(P.kind, P.seed).S.kit.tuned && (neonOf(carPick(P.kind, P.seed)) || k > 2)) break; } used.add(P.kind); return P; };
    // (what drives sideways has to be driven by its rear wheels)
    const slider = () => { let P; for (let k = 0; k < 24; k++) { P = meetCar(rnd(), rnd()); const S = carPick(P.kind, P.seed).S; if (S.kit.tuned && S.drift > 0.6 && !used.has(P.kind)) break; } used.add(P.kind); return P; };
    const put = (x, z, yaw, on) => M.spots.push({ x, z, yaw: wrapA(yaw + range(-0.03, 0.03)), ...car(), on: night && on, sp: null, gone: false });
    const folk = (x, z, n, face) => M.people.push({ x, z, n, face: face || null, ps: null });
    M.car = car; M.slider = slider;
    if (!s.lot) { this.kerbLayout(M, put, folk); return; }
    // the lot's own axes: u along its long side, w across; the part of it that is used
    const long = s.x1 - s.x0 >= s.z1 - s.z0, A = (long ? s.x1 - s.x0 : s.z1 - s.z0) / 2, B = (long ? s.z1 - s.z0 : s.x1 - s.x0) / 2;
    const act = M.act, b = Math.min(B, act === 'show' || act === 'burnout' ? 12.5 : act === 'drift' ? 18.5 : 15.5), a = Math.min(A, act === 'sprint' ? 62 : act === 'drift' ? 32 : 27);
    const ou = range(-1, 1) * (A - a) * 0.8, ow = range(-1, 1) * (B - b) * 0.8;
    const W = (u, w) => (long ? [s.x + ou + u, s.z + ow + w] : [s.x + ow + w, s.z + ou + u]);
    const yawOf = (du, dw) => (long ? Math.atan2(du, dw) : Math.atan2(dw, du));
    const loc = (x, z) => (long ? [x - s.x - ou, z - s.z - ow] : [z - s.z - ou, x - s.x - ow]);
    M.W = W; M.yawOf = yawOf;
    const gates = s.ways.map((q) => loc(q[0], q[1]));
    M.ways = s.ways.map((q) => Array.from({ length: q.length / 2 }, (_, i) => [q[i * 2], q[i * 2 + 1]])).filter((w) => { const J = this.join(w); return J && goesOn(J.R.e, J.R.to); });
    // a row along one long side, noses to the middle, open where a way out goes through it
    const row = (sd, u0, u1, max, fill, on, w0 = b - 3.1) => {
      const step = range(3.05, 3.4), at = [];
      for (let u = u0; u <= u1; u += step) { if (gates.some(([gu, gw]) => (gw * sd > w0 - 4 && Math.abs(gu - u) < 4.4))) continue; if (rnd() < fill) at.push(u); }
      while (at.length > max) at.splice(rnd() < 0.5 ? 0 : at.length - 1, 1);
      for (const u of at) { const p = W(u + range(-0.08, 0.08), sd * (w0 + range(-0.15, 0.15))); put(p[0], p[1], yawOf(0, -sd), rnd() < on); }
      return at.map((u) => [u, sd * w0]);
    };
    // people by the noses of a row: looking at the cars and at each other, or at what goes on
    const along = (R, sd, n, watch) => {
      const q = R.slice(); while (n-- > 0 && q.length) { const [u, w] = q.splice(Math.floor(rnd() * q.length), 1)[0], p = W(u + 1.55, w - sd * (watch ? 1.9 : range(3.3, 4.1))); folk(p[0], p[1], 2 + Math.floor(rnd() * 3), watch ? W(u * 0.4, 0) : null); }
    };
    if (act === 'circle') {
      const R = Math.min(b, a) - 2.7, n = Math.floor(TAU * R / 3.9), off = rnd() * TAU;
      const spare = gates.map(([gu, gw]) => Math.atan2(gw, gu)), seats = [];
      for (let i = 0; i < n; i++) {
        const t = off + i / n * TAU, open = spare.some((g) => Math.abs(wrapA(g - t)) * R < 4.2);
        if (open || seats.length > 16) continue;
        seats.push(t);
        const p = W(Math.cos(t) * R, Math.sin(t) * R); put(p[0], p[1], yawOf(-Math.cos(t), -Math.sin(t)), rnd() < 0.8);
      }
      const c = W(0, 0);
      for (let i = 0; i + 1 < seats.length; i += 2 + Math.floor(rnd() * 2)) { const t = (seats[i] + seats[i + 1]) / 2; if (seats[i + 1] - seats[i] < 1) { const p = W(Math.cos(t) * (R - 0.6), Math.sin(t) * (R - 0.6)); folk(p[0], p[1], 1 + Math.floor(rnd() * 2), c); } }
      if (R >= 9.2) M.acts.push({ role: rnd() < 0.75 ? 'donut' : 'burnout', x: c[0], z: c[1], r: Math.min(3.4, R - 6.6), yaw: rnd() * TAU, ...slider() });
      // the rest of a long lot: a row of late arrivals along one side
      if (a > b + 14) { const sd = rnd() < 0.5 ? 1 : -1; along(row(sd, b + 4, a - 2, 5, 0.8, 0.3), sd, 1); }
    } else if (act === 'drift') {
      const r = Math.min(9.5, b - 9.2, (a - 3.5) / 2.36), two = r >= 6.4 && rnd() < 0.7, shape = two ? eight(r, r * 1.34) : circle(0, 0, Math.min(12, b - 9), 0, 56);
      const pts = shape.map(([u, w]) => W(u, w + (two ? 0 : 0)));
      M.course = track(rnd() < 0.5 ? pts : pts.slice().reverse(), true, 8.2, 12.5);
      const n = two ? 2 + Math.floor(rnd() * 2) : 1 + Math.floor(rnd() * 3);
      for (let i = 0; i < n; i++) M.acts.push({ role: 'drift', path: M.course, s: M.course.total - i * 9, i, ...slider() });
      for (const sd of [1, -1]) along(row(sd, -a + 3, a - 3, 9, 0.75, 0.35, b - 2.8), sd, 4, true);
    } else if (act === 'sprint') {
      const L = a - 5, y = [2.1, -2.1], back = Math.min(7.4, b - 7.6), sd = rnd() < 0.5 ? 1 : -1;
      // down the middle side by side, turned round outward at the end, back along the outside
      for (let i = 0; i < 2; i++) {
        const o = y[i], e = o > 0 ? 1 : -1, w1 = o + e * Math.max(6, back - 2.1), rr = Math.abs(w1 - o) / 2, pts = [[-L + 4, o], [L - rr, o]];
        for (let q = 1; q < 9; q++) { const t = q / 9 * Math.PI; pts.push([L - rr + Math.sin(t) * rr, o + (w1 - o) * (1 - Math.cos(t)) / 2]); }
        pts.push([L - rr, w1], [-L + rr, w1]);
        for (let q = 1; q < 9; q++) { const t = q / 9 * Math.PI; pts.push([-L + rr - Math.sin(t) * rr, w1 + (o - w1) * (1 - Math.cos(t)) / 2]); }
        M.acts.push({ role: 'sprint', path: track(pts.map(([u, w]) => W(u, w)), true, 5.5, 60, 7), s: 0.5, i, len: 2 * L - rr - 4, ...car() });
      }
      M.sync = { t: 0 };
      along(row(sd, -a + 3, a - 3, 12, 0.7, 0.3, b - 2.6), sd, 5, true);
    } else {
      const two = b >= 10.5, R1 = row(1, -a + 3, a - 3, 9, 0.85, 0.35), R2 = two ? row(-1, -a + 3, a - 3, 8, 0.8, 0.35) : [];
      along(R1, 1, 4); along(R2, -1, 3);
      if (act === 'burnout') {
        const u = range(-0.5, 0.5) * a, p = W(u, 0);
        M.acts.push({ role: 'burnout', x: p[0], z: p[1], yaw: yawOf(rnd() < 0.5 ? 1 : -1, 0) + range(-0.15, 0.15), ...slider() });
        M.people = M.people.filter((q) => Math.hypot(q.x - p[0], q.z - p[1]) > 5.2);
        for (const sd of [1, -1]) if (b > 8) { const q = W(u + range(-2, 2), sd * Math.min(4.6, b - 7)); folk(q[0], q[1], 3, p); }
      }
    }
  }
  // along the kerbs of a wide street
  kerbLayout(M, put, folk) {
    const s = M.site, X = s.axis === 'x';
    M.edge = s.edge;
    const at = (a, o) => (X ? [a, s.c + o] : [s.c + o, a]);
    for (const sd of [-1, 1]) {
      const places = []; for (const [a, n] of s.sides[sd]) for (let i = 0; i < n; i++) places.push(a + i * 6.3);
      // a stretch of them, mostly full
      if (!places.length) continue;
      const n = Math.min(places.length, 5 + Math.floor(rnd() * 6)), k0 = Math.floor(rnd() * (places.length - n + 1)), dir = X ? -sd : sd, yaw = X ? (dir > 0 ? Math.PI / 2 : -Math.PI / 2) : dir > 0 ? 0 : Math.PI;
      for (let i = k0; i < k0 + n; i++) {
        if (rnd() < 0.14) continue;
        const p = at(places[i] + range(-0.25, 0.25), sd * (s.half - 1.12)); put(p[0], p[1], yaw, rnd() < 0.3);
        if (rnd() < 0.5) { const q = at(places[i] + range(-1, 1), sd * (s.half + range(1.1, 1.6))); folk(q[0], q[1], 2 + Math.floor(rnd() * 2), M.act === 'race' && rnd() < 0.7 ? at(places[i], 0) : null); }
      }
    }
    if (M.act === 'race' && !this.raceRoute(M)) M.act = 'show';
  }
  // round the block and back to the line
  raceRoute(M) {
    const T = this.T, e = M.edge;
    for (const from of rnd() < 0.5 ? [e.a, e.b] : [e.b, e.a]) {
      if (!drivable(e, from) || laneOffsets(e.road).length < 2) continue;
      const to = other(e, from), out = []; let n = to, inE = e, d = 0;
      while (d < 380) { const q = n.edges.find((x) => x !== inE && drivable(x, n) && RANK[x.road.kind] >= 2 && turnOf(inE, n, x) === 'S' && mayTurn(inE, n, x)); if (!q) break; out.push(q); d += q.len; n = other(q, n); inE = q; }
      for (let k = 0; k < 4; k++) {
        const L = out.slice(0, Math.max(0, out.length - k)); let m = to, last = e; for (const x of L) { m = other(x, m); last = x; }
        const home = T.net.route(m, last, from, 5000);
        if (!home || !home.length || home[home.length - 1] === e || home.some((x) => RANK[x.road.kind] < 2)) continue;
        const loop = [...L, ...home]; if (loop.reduce((q, x) => q + x.len, 0) < 350) continue;
        M.race = { from, loop, line: 17 + rnd() * 6, cars: [], t: 0, go: false };
        return true;
      }
    }
    return false;
  }
  wake(M) {
    const T = this.T;
    if (!M.spots) this.layout(M);
    if (M.state === 'over') return;
    M.live = true;
    const P = this.g.player.pos, mine = [T.mine, T.drive].filter(Boolean);
    for (const q of M.spots) {
      if (q.gone) continue;
      if (mine.some((V) => Math.hypot(V.x - q.x, V.z - q.z) < 5) || T.spotsNear(q.x, q.z, 5).some((o) => !o.meet && Math.hypot(o.x - q.x, o.z - q.z) < 3.4)) { q.gone = true; continue; }
      q.sp = { key: 'meet' + M.id + ':' + M.spots.indexOf(q), x: q.x, z: q.z, yaw: q.yaw, kind: q.kind, seed: q.seed, meet: M, on: q.on };
      T.addSpot(q.sp);
    }
    for (const a of M.acts) if (!a.gone) this.actor(M, a);
    if (M.race) this.lineUp(M);
    M.fresh = Math.hypot(M.x - P.x, M.z - P.z) < 90 ? 4 : 0;
    // light: what all the headlamps throw about, and the colours in front of some of the cars
    M.lamps = []; const Y = (x, z) => T.col.baseHeight(x, z), lamp = (x, y, z, r, g, b, i, rg, pri, P) => M.lamps.push({ x, y, z, r, g, b, i, range: rg, thr: 0, indoor: true, always: true, off: false, pri, P });
    if (M.site.lot) { const c = M.W(0, 0); lamp(c[0], Y(c[0], c[1]) + 3.4, c[1], 1, 0.95, 0.86, 3, 34, 0.35); }
    M.spots.filter((q) => q.sp && neonOf(q.sp.pick)).forEach((q, i) => { if (i % 2) return; const f = q.sp.S.zMax + 0.25, x = q.x + Math.sin(q.yaw) * f, z = q.z + Math.cos(q.yaw) * f; lamp(x, Y(x, z) + 0.4, z, 1, 1, 1, 1.3, 7, 0.5, q); });
    // whose stereo it is
    const S = M.spots.filter((q) => q.sp); M.stereo = S.length ? S[Math.floor(S.length / 2)] : null;
    M.style = M.style || pickW({ drive: 3, club: 1.2, lofi: 0.8 });
  }
  sleep(M) {
    const T = this.T;
    M.live = false;
    for (const q of M.spots) if (q.sp) { if (q.sp.gone) q.gone = true; else T.removeSpot(q.sp); q.sp = null; }
    for (let i = this.actors.length - 1; i >= 0; i--) if (this.actors[i].meet === M) this.drop(i);
    if (M.race) for (const c of M.race.cars) if (this.on(c)) { c.car.keep = null; c.car.hold = false; c.car.mark = null; }
    for (const q of M.people) q.ps = null;
    if (M.state !== 'on') M.state = 'over';
  }

  // ---------------------------------------------------------------- actors
  actor(M, o) {
    const P = carPick(o.kind, o.seed);
    const a = { id: 90000 + this.id++, pick: P, S: P.S, kind: o.kind, seed: o.seed, meet: M, def: o, role: o.role, i: o.i || 0, m: new THREE.Matrix4(), mw: new THREE.Matrix4(), body: null, tx: null, q: 2, cols: null, colsIn: false,
      x: o.x || 0, y: 0, z: o.z || 0, yaw: o.yaw || 0, yaw0: o.yaw || 0, fx: 0, fz: 1, v: 0, accNow: 0, steer: 0, spin: rnd() * 6, spinR: 0, lat: 0, ind: 0, braking: false, lightsOn: true, neon: true, beta: 0, wsp: 0, skid: 0, rev: 0, roll: 0, dive: 0, yawRate: 0, hitT: 0, t: rnd() * 5, st: 'rest', path: o.path || null, s: o.s || 0, tr: { last: [null, null, null, null], emit: 0 }, gy: 0, stuck: 0 };
    if (o.role === 'donut') { a.path = track(circle(o.x, o.z, o.r, rnd() * TAU, 26), true, 11, 7); }
    a.spinR = a.spin;
    this.actors.push(a);
    this.pose(a, 0);
    return a;
  }
  drop(i) {
    const a = this.actors[i], T = this.T;
    this.actors[i] = this.actors[this.actors.length - 1]; this.actors.pop();
    if (a.gate !== undefined && a.gate >= 0 && a.meet.taken) a.meet.taken[a.gate]--;
    T.dropBody(a); T.crash.forget(a);
    if (a.colsIn) { T.col._remove(a.cols[0]); a.colsIn = false; }
    a.out = true;
  }
  // the car on its path (or where it stands), turned by its drift angle, on the ground
  pose(a, dt) {
    const S = a.S, W = S.wheel, col = this.T.col;
    let way = a.yaw0, sx = 0;
    if (a.path) {
      a.path.at(a.s + W.zf, PA); a.path.at(a.s + W.zr, PB);
      a.x = (PA.x + PB.x) / 2; a.z = (PA.z + PB.z) / 2;
      if (a.off) { if (!Crash.ease(a.off, dt, a.v, PA, PB)) a.off = null; a.x = (PA.x + PB.x) / 2; a.z = (PA.z + PB.z) / 2; }
      way = Math.atan2(PA.x - PB.x, PA.z - PB.z); sx = wrapA(Math.atan2(PA.dx, PA.dz) - way);
    }
    const yaw = way + a.beta;
    if (dt > 0) {
      const yr = wrapA(yaw - a.yaw) / dt;
      a.yawRate += (yr - a.yawRate) * Math.min(1, dt * 8);
      a.spin = (a.spin + a.v * dt / W.r) % TAU;
      a.spinR = (a.spinR + (a.v + a.wsp * 15) * dt / W.r) % TAU;
      a.roll += (clamp(a.v * a.yawRate * 0.012 * S.soft, -0.05, 0.05) - a.roll) * Math.min(1, dt * 5);
      a.dive += (clamp((-a.accNow * 0.008 - a.wsp * 0.02) * S.soft, -0.04, 0.035) - a.dive) * Math.min(1, dt * 6);
    }
    a.yaw = yaw; a.fx = Math.sin(yaw); a.fz = Math.cos(yaw);
    const b = (a.gy || col.baseHeight(a.x, a.z)) + 0.7;
    let yf = col.groundAt(a.x + a.fx * W.zf, a.z + a.fz * W.zf, b), yr = col.groundAt(a.x + a.fx * W.zr, a.z + a.fz * W.zr, b);
    if (!isFinite(yf)) yf = b - 0.7; if (!isFinite(yr)) yr = yf;
    const y = (yf + yr) / 2;
    if (a.gy && dt > 0) { const e = Math.min(1, dt * 18); a.pf += (yf - a.pf) * e; a.pr += (yr - a.pr) * e; } else { a.pf = yf; a.pr = yr; }
    a.gy = y; a.y = (a.pf + a.pr) / 2;
    const pitch = -Math.atan2(a.pf - a.pr, W.zf - W.zr);
    a.steer = clamp(sx * 1.1 - a.beta * 1.05 + (a.turn || 0), -0.65, 0.65);
    a.mw.makeRotationFromEuler(_e.set(pitch, yaw, 0, 'YXZ')).setPosition(a.x, a.y, a.z);
    a.m.makeRotationFromEuler(_e.set(pitch + a.dive, yaw, a.roll, 'YXZ')).setPosition(a.x, a.y, a.z);
  }
  // how far the way ahead is clear: the player (on foot, at the wheel), other cars that go
  // first; the distance from the nose
  gap(a, reach) {
    const S = a.S, T = this.T, g = this.g, P = g.player;
    let best = reach;
    const test = (x, z, r) => {
      if (Math.abs(x - a.x) + Math.abs(z - a.z) > reach * 1.5 + 5) return;
      for (let d = 0.5; d < best; d += 1.1) {
        if (a.path) a.path.at(a.s + S.zMax + d, PA); else { PA.x = a.x + a.fx * (S.zMax + d); PA.z = a.z + a.fz * (S.zMax + d); }
        if ((PA.x - x) ** 2 + (PA.z - z) ** 2 < (S.hw + r + 0.25) ** 2) { best = Math.min(best, Math.max(0, d - r)); return; }
      }
    };
    a.who = null;
    if (!P.car) { test(P.pos.x, P.pos.z, 0.5); if (best < 4) a.who = 'player'; }
    for (const V of [T.drive, T.mine]) if (V) for (const z of [V.S.zMin + V.S.hw, 0, V.S.zMax - V.S.hw]) test(V.x + Math.sin(V.yaw) * z, V.z + Math.cos(V.yaw) * z, V.S.hw);
    if (best < 4 && T.drive) a.who = 'player';
    if (a.role === 'leave') {
      if (a.s >= a.path.stop && a.R.cars) for (const o of a.R.cars) if (o.s > a.rs - a.rest + 1) test(o.x, o.z, o.S.hw);
      for (const o of this.actors) {
        // (the ones further on go first; one right in the way is waited for a moment)
        if (o === a || o.role === 'leave' && o.rest >= a.rest && (a.stuck > 2.5 || Math.hypot(o.x - a.x, o.z - a.z) > 7)) continue;
        for (const z of [o.S.zMin + o.S.hw, o.S.zMax - o.S.hw]) test(o.x + o.fx * z, o.z + o.fz * z, o.S.hw);
      }
    }
    return best;
  }
  // along the path: towards speed v, no faster than the way ahead allows
  roll(a, dt, v, up, down) {
    if (a.hitT > 0) { a.hitT -= dt; v = 0; }
    const g = a.v > 0.3 || v > 0 ? this.gap(a, 5 + a.v * a.v / (2 * down) + a.v * 0.3) : 9;
    a.block = g < 4 + a.v * 0.3;
    v = Math.min(v, Math.sqrt(2 * down * 0.8 * Math.max(0, g - 1.4)));
    const was = a.v;
    a.v = Math.max(0, a.v + clamp((v - a.v) * 5, -down, up) * dt);
    a.accNow = dt > 0 ? (a.v - was) / dt : 0;
    a.braking = a.accNow < -1.2 || (a.v < 0.1 && v < 0.1);
    a.s += a.v * dt;
    if (a.path.closed) a.s = a.path.wrap(a.s);
  }
  turnTo(a, dt, b, r) { a.beta += (b - a.beta) * (1 - Math.exp(-dt * r)); }
  step(a, dt) {
    const M = a.meet; a.t -= dt; a.turn = 0;
    let sR = 0, smoke = 1;
    switch (a.role) {
      case 'drift': {
        // the first of them sets the pace; they all ease off for a lap now and then
        const D = M.pace || (M.pace = { on: true, t: range(35, 60) }), P = a.path;
        if (a.i === 0 && (D.t -= dt) <= 0) { D.on = !D.on; D.t = D.on ? range(35, 70) : range(9, 16); }
        const k = sample(P, P.k, a.s + 3), lead = a.i ? this.actors.find((o) => o.meet === M && o.role === 'drift' && o.i === a.i - 1) : null;
        let v = D.on ? sample(P, P.vl, a.s) * 0.98 : 4.5;
        if (lead) { const gp = P.wrap(lead.s - a.s); v = clamp(v + (Math.min(gp, 30) - 8.6) * 0.9, 0, v * 1.25); if (gp < 5.6) v = Math.min(v, lead.v * 0.7); }
        this.roll(a, dt, v, 5.5, 7);
        const b = a.v > 5 && Math.abs(k) > 0.03 ? Math.sign(k) * Math.min(0.78, 0.2 + a.v * 0.052) : 0;
        this.turnTo(a, dt, b, 3.4);
        a.wsp = clamp((Math.abs(a.beta) - 0.12) * 1.7, 0, 0.8); a.rev = 0.4 + a.wsp * 0.5;
        sR = clamp((Math.abs(a.beta) - 0.09) * 2.4, 0, 1);
        break;
      }
      case 'donut': {
        if (a.t <= 0) { a.st = a.st === 'run' ? 'rest' : 'run'; a.t = a.st === 'run' ? range(9, 17) : range(7, 15); }
        const run = a.st === 'run';
        this.roll(a, dt, run ? 6.2 : 0, 4, 5);
        const k = a.path.k[4];
        this.turnTo(a, dt, a.v > 1.2 ? Math.sign(k) * 0.92 : a.beta * 0.98, 2.4);
        a.wsp += ((run ? 0.9 : 0) - a.wsp) * Math.min(1, dt * 3); a.rev = a.wsp * 0.85 + (run ? 0 : Math.max(0, Math.sin(a.t * 5) - 0.75) * 1.6);
        sR = run && a.v > 1 ? 0.95 : a.wsp * 0.6; smoke = 1.3;
        break;
      }
      case 'burnout': {
        // standing on the front brakes: the revs up, the rear tyres spinning, a rest
        if (a.t <= 0) { a.st = a.st === 'rest' ? 'rev' : a.st === 'rev' ? 'burn' : 'rest'; a.t = a.st === 'rev' ? range(1.6, 3) : a.st === 'burn' ? range(6, 11) : range(8, 18); }
        const burn = a.st === 'burn' && !(a.hitT > 0);
        a.wsp += ((burn ? 1 : 0) - a.wsp) * Math.min(1, dt * (burn ? 4 : 2.5));
        a.rev = Math.max(a.wsp * 0.92, a.st === 'rev' ? 0.35 + 0.45 * Math.max(0, Math.sin(a.t * 7)) : 0);
        a.beta += ((burn ? Math.sin(this.clock * 1.5 + a.id) * 0.13 : 0) - a.beta) * Math.min(1, dt * 1.8);
        a.turn = -a.beta; a.braking = true; a.accNow = 0;
        sR = a.wsp; smoke = 1.8;
        break;
      }
      case 'sprint': this.sprint(M, a, dt); sR = a.wsp; break;
      case 'leave': this.leaving(a, dt); sR = a.wsp; smoke = 0.7; break;
      default:                                // coming to a stop, waiting for its turn to go
        if (a.path && a.v > 0.02) this.roll(a, dt, 0, 3, 8); else { a.v = 0; a.accNow = 0; }
        a.wsp = Math.max(0, a.wsp - dt * 3); a.rev = 0; sR = a.v > 4 ? 0.5 : a.wsp;
        if (a.role === 'wait') this.turnTo(a, dt, a.beta * Math.min(1, a.v / 4), 5);
    }
    if (a.out) return;
    a.skid = Math.max(sR * 0.9, a.accNow < -6 && a.v > 6 ? 0.4 : 0);
    this.pose(a, dt);
    const c = this.g.camera.position;
    if ((sR > 0.05 || a.tr.last[2]) && Math.abs(a.x - c.x) + Math.abs(a.z - c.z) < 190) {
      const f = a.S.drv === 'f', wa = a.yaw - a.beta;
      this.T.tyres.trail(a.tr, a.S, a.mw, f ? sR : 0, f ? 0 : sR, Math.sin(wa) * a.v, Math.cos(wa) * a.v, dt, U.uWet.value, smoke, this.T.tintOf(a));
    }
  }
  // two at a time down the lot, as fast as they go, and back round for another
  sprint(M, a, dt) {
    const Y = M.sync, P = a.path, A = this.actors.filter((o) => o.meet === M && o.role === 'sprint');
    a.wsp = Math.max(0, a.wsp - dt * 1.4);
    if (a.st === 'rest' || a.st === 'line') {
      a.st = 'line'; this.roll(a, dt, 0, 3, 6);
      if (a.i === 0 || A.length < 2) {
        if (A.every((o) => o.st === 'line' && o.v < 0.05)) Y.t += dt; else Y.t = 0;
        if (Y.t > 5.5) { Y.t = 0; for (const o of A) { o.st = 'go'; o.wsp = 0.9; } }
      }
      a.rev = Y.t > 2.6 ? 0.4 + 0.45 * Math.max(0, Math.sin(Y.t * 6 + a.i * 1.7)) : 0;
      return;
    }
    if (a.st === 'go') {
      a.rev = 0.8;
      this.roll(a, dt, 60, clamp(2.6 + a.S.pw / 42, 3.4, 8.4), 8);
      // (braking in time for the turn at the end)
      if (a.s + a.v * a.v / (2 * 7.6) > a.def.len) a.st = 'back';
      return;
    }
    a.rev = 0;
    // back to the line: the path is closed, its start is the line
    const left = P.total - a.s, v = Math.min(sample(P, P.vl, a.s), a.s < a.def.len + 2 ? 60 : 6.5, Math.sqrt(2 * 3 * Math.max(0, left - 0.2)) + 0.15);
    const was = a.s;
    this.roll(a, dt, v, 3, 8.2);
    if (left < 0.4 || a.s < was - 5) { a.s = a.s < was - 5 ? a.s : 0; a.v = 0; a.st = 'line'; }
  }

  // ---------------------------------------------------------------- breaking it up
  // the way through the lot to each way out, round the cars that still stand
  chart(M, again) {
    const s = M.site, x0 = Math.floor(s.x0) - 1, z0 = Math.floor(s.z0) - 1, w = Math.ceil(s.x1) + 1 - x0, h = Math.ceil(s.z1) + 1 - z0, N = w * h, no = new Uint8Array(N);
    for (const q of M.spots) {
      if (!q.sp || q.sp.gone) continue;
      const S = q.sp.S, fx = Math.sin(q.yaw), fz = Math.cos(q.yaw), r = S.hl + 1.3;
      for (let j = Math.max(0, Math.floor(q.z - r - z0)); j <= Math.min(h - 1, q.z + r - z0); j++) for (let i = Math.max(0, Math.floor(q.x - r - x0)); i <= Math.min(w - 1, q.x + r - x0); i++) {
        const dx = x0 + i - q.x, dz = z0 + j - q.z, a = dx * fx + dz * fz, b = Math.abs(dx * fz - dz * fx);
        if (b < S.hw + 1.12 && a > S.zMin - 1.12 && a < S.zMax + 1.12) no[j * w + i] = 1;
      }
    }
    const C = M.map = { x0, z0, w, h, no, D: [] };
    for (const way of M.ways) {
      const D = new Float64Array(N).fill(1e9), H = new Heap(), i0 = clamp(Math.round(way[0][0] - x0), 0, w - 1), j0 = clamp(Math.round(way[0][1] - z0), 0, h - 1), k0 = j0 * w + i0;
      no[k0] = 0; D[k0] = 0; H.push(k0, 0);
      while (H.size) {
        const k = H.pop(), i = k % w, j = (k / w) | 0, d = D[k];
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
          const x = i + a, y = j + b, n = y * w + x;
          if ((!a && !b) || x < 0 || y < 0 || x >= w || y >= h || no[n]) continue;
          const nd = d + (a && b ? 1.4142 : 1);
          if (nd < D[n] - 1e-6) { D[n] = nd; H.push(n, nd); }
        }
      }
      C.D.push(D);
    }
    C.t = this.clock;
    if (!again) M.taken = M.ways.map(() => 0);
  }
  // (no more at a time than get through the ways out)
  room(M) { let n = 0; for (const a of this.actors) if (a.meet === M && a.role === 'leave') n++; return n < 3 * M.ways.length; }
  // from (x, z) heading fx, fz out of the lot and on to a lane, not by way `not`: { path, R, s }
  // or null
  wayOut(M, x, z, fx, fz, S, not = -1) {
    const C = M.map, { x0, z0, w, h, no } = C, cell = (px, pz) => { const i = Math.round(px - x0), j = Math.round(pz - z0); return i < 0 || j < 0 || i >= w || j >= h ? -1 : j * w + i; };
    let best = null;
    for (const f of [S.zMax + 1.6, S.zMax + 2.6, S.zMax + 0.8, S.zMax + 4]) {
      const px = x + fx * f, pz = z + fz * f, k = cell(px, pz);
      if (k < 0 || no[k]) continue;
      C.D.forEach((D, i) => { const c = D[k] + M.taken[i] * 14; if (i !== not && D[k] < 1e8 && (!best || c < best.c)) best = { c, i, k, px, pz }; });
      if (best) break;
    }
    if (!best) return null;
    const D = C.D[best.i], cells = [best.k];
    for (let k = best.k, g = 0; D[k] > 0 && g < 900; g++) {
      const i = k % w, j = (k / w) | 0; let bn = -1, bd = D[k];
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const X = i + a, Y = j + b, n = Y * w + X; if (X < 0 || Y < 0 || X >= w || Y >= h || no[n]) continue; const d = D[n] + (a && b ? 0.4142 : 0); if (D[n] < D[k] && d < bd) { bd = d; bn = n; } }
      if (bn < 0) return null;
      cells.push(k = bn);
    }
    const at = (k) => [x0 + k % w, z0 + ((k / w) | 0)];
    const free = (a, b) => { const p = at(a), q = at(b), n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 2); for (let t = 0; t <= n; t++) { const k = cell(p[0] + (q[0] - p[0]) * t / n, p[1] + (q[1] - p[1]) * t / n); if (k < 0 || no[k]) return false; } return true; };
    const pts = [[x + fx * S.wheel.zr, z + fz * S.wheel.zr], [x + fx * S.wheel.zf, z + fz * S.wheel.zf], [best.px, best.pz]];
    for (let i = 0; i < cells.length - 1;) { let j = cells.length - 1; while (j > i + 1 && !free(cells[i], cells[j])) j--; pts.push(at(cells[j])); i = j; }
    const way = M.ways[best.i];
    for (let i = 1; i < way.length; i++) pts.push(way[i]);
    const J = this.join(way);
    if (!J) return null;
    const P = track([...round(pts, 3.2), ...J.pts], false, 6.5, 13, 5);
    P.stop = P.total - J.len - 1.5;
    return { path: P, R: J.R, s: J.s, gate: best.i };
  }
  // from the end of a way out round to the left into the lane along the kerb there
  join(way) {
    const T = this.T, p = way[way.length - 1], q = way[way.length - 2] || p;
    let E = null, bd = 6;
    for (const c of T.edgeInfo) {
      const e = c.e, r = e.road; if (RANK[r.kind] < 2) continue;
      const X = r.axis === 'x', a = X ? p[0] : p[1], lo = Math.min(X ? e.a.x : e.a.z, X ? e.b.x : e.b.z), hi = Math.max(X ? e.a.x : e.a.z, X ? e.b.x : e.b.z);
      if (a < lo + 6 || a > hi - 6) continue;
      const d = Math.abs(Math.abs((X ? p[1] : p[0]) - r.c) - r.w / 2);
      if (d < bd) { bd = d; E = e; }
    }
    if (!E) return null;
    const r = E.road, X = r.axis === 'x', sd = Math.sign((X ? p[1] : p[0]) - r.c) || 1, dir = X ? -sd : sd;
    const from = (X ? E.b.x - E.a.x : E.b.z - E.a.z) * dir > 0 ? E.a : E.b;
    if (!drivable(E, from)) return null;
    const R = T.net.run(E, from, laneOffsets(r).length - 1);
    const s0 = (p[0] - R.x[0]) * R.dx + (p[1] - R.z[0]) * R.dz, s1 = s0 + 8.5, s2 = s1 + 5;
    if (s0 < -4 || s2 > R.total + 3) return null;
    // straight in from the edge, a bend along the lane
    let ix = p[0] - q[0], iz = p[1] - q[1]; const l = Math.hypot(ix, iz) || 1; ix /= l; iz /= l;
    if (Math.abs(X ? iz : ix) < 0.5) { ix = X ? 0 : -sd; iz = X ? -sd : 0; }
    R.at(s1, PA); R.at(s2, PB);
    const a = [p[0], p[1]], b = [p[0] + ix * 4.4, p[1] + iz * 4.4], c = [PA.x - R.dx * 4.6, PA.z - R.dz * 4.6], d = [PA.x, PA.z], pts = [];
    for (let i = 1; i <= 9; i++) { const t = i / 9, u = 1 - t; pts.push([0, 1].map((m) => u * u * u * a[m] + 3 * u * u * t * b[m] + 3 * u * t * t * c[m] + t * t * t * d[m])); }
    pts.push([PB.x, PB.z]);
    return { R, s: s2, pts, len: 14 };
  }
  // off: out of the lot, on to the road when there is a gap
  leaving(a, dt) {
    const P = a.path, W = a.S.wheel, end = P.total - W.zf - 0.05;
    a.rest = P.total - a.s; a.t0 = (a.t0 || 0) + dt;
    let v = Math.min(sample(P, P.vl, a.s + 1), 13);
    // (room where it comes onto the lane, and nobody else about to pull in there)
    // (after a moment it takes the gap that somebody on the road leaves)
    if (a.stuck > 3) a.bold = true;
    const wait = a.s < P.stop && (!this.open(a.R, a.rs - 3, a.bold ? 0 : 6) || this.actors.some((o) => o !== a && o.R === a.R && o.role === 'leave' && o.gate !== a.gate && o.s >= o.path.stop && Math.abs(o.rs - a.rs) < 16));
    if (wait) v = Math.min(v, Math.sqrt(2 * 5 * Math.max(0, P.stop - a.s - a.S.zMax)));
    this.roll(a, dt, v, clamp(2.4 + a.S.pw / 60, 3, 6.5), 7);
    a.wsp = a.v < 6 && a.accNow > 2 ? 0.7 : Math.max(0, a.wsp - dt * 2.5); a.rev = a.v < 5 ? 0.55 : 0;
    const k = sample(P, P.k, a.s + 2);
    this.turnTo(a, dt, a.S.drift > 0.5 && a.v > 5.5 && Math.abs(k) > 0.05 ? Math.sign(k) * 0.34 : 0, 4);
    a.stuck = a.v < 0.3 ? a.stuck + dt : Math.max(0, a.stuck - dt * 1.5);
    // the player standing in the way: the horn, then round by another way out
    if (a.who === 'player' && a.v < 0.5) {
      const was = a.pt; a.pt += dt;
      if (Math.floor((was + 2.6) / 4) !== Math.floor((a.pt + 2.6) / 4)) this.T.sounds.push({ type: 'horn', x: a.x, z: a.z, S: a.S, long: a.pt > 8 });
      if (a.pt > 4 && a.s < P.stop && a.meet.ways.length > 1 && (a.re = (a.re || 0) - dt) <= 0) {
        a.re = 3; const M = a.meet;
        if (!M.map.t || this.clock - M.map.t > 3) this.chart(M, true);
        const J = this.wayOut(M, a.x, a.z, a.fx, a.fz, a.S, a.gate);
        if (J) { this.launch(a, J); return; }
      }
    }
    if (a.stuck > 9 && (a.stuck > 25 || !this.T.inView(a.x, a.y, a.z, 3))) { if (Math.hypot(a.x - this.g.player.pos.x, a.z - this.g.player.pos.z) > 25) { this.drop(this.actors.indexOf(a)); a.meet.left++; return; } }
    if (a.s >= end) this.toRoad(a);
  }
  // nobody on lane R near s (going where they are now)
  open(R, s, back) {
    if (R.cars) for (const o of R.cars) if (o.s > s - 6 - back - o.v * 0.9 && o.s < s + 7) return false;
    return true;
  }
  toRoad(a) {
    const s = a.rs - (a.path.total - a.s), i = this.actors.indexOf(a), c = this.away(a.meet, a.pick, a.R, clamp(s, 0.5, a.R.total - 0.5), a.v);
    c.spin = a.spin; c.body = a.body; c.tx = a.tx; a.body = null; a.tx = null; c.tr = a.tr; c.beta = a.beta;
    this.drop(i);
  }
  // a car of meet M in a hurry on lane R: as far from here as it goes
  away(M, P, R, s, v) {
    const T = this.T, c = T.joinLane(P, R, s, v);
    c.neon = true; c.lightsOn = true; c.from = M.id; c.acc = Math.max(c.acc, 2.2);
    c.rush = { f: range(1.75, 2.15) * (P.S.pw > 120 ? 1.06 : 0.97), a: 1.8, t: 0, max: range(60, 110) };
    this.flee(c, M);
    M.left++;
    return c;
  }
  flee(c, M) {
    const T = this.T, N = T.city.nodes;
    for (let k = 0; k < 14; k++) {
      const n = N[Math.floor(rnd() * N.length)], d = Math.hypot(n.x - M.x, n.z - M.z);
      if (d < 380 || d > 950 || !n.edges.some((e) => RANK[e.road.kind] >= 2)) continue;
      if (T.aim(c, n)) return;
    }
  }
  // the police are on their way
  raid(M) {
    M.state = 'raid'; M.rt = 0; M.want = 2 + Math.floor(rnd() * 3); M.sent = 0; M.next = 0; M.alarm = false; M.seeker = false;
    const e = M.site.lot ? null : M.edge;
    M.beat = this.T.edgeInfo.filter((E) => { if (E.narrow || E.e.len < 20) return false; const d = Math.hypot(E.x - M.x, E.z - M.z); return d > 90 && d < 330; });
    M.exits = M.site.lot ? M.ways.map((w) => w[w.length - 1]) : [[M.x, M.z]];
    const J = e ? null : M.ways.map((w) => this.join(w)).filter(Boolean);
    M.node = e ? e.a : J.length ? J[0].R.from : null;
    M.node2 = e ? e.b : J.length ? J[J.length - 1].R.from : null;
  }
  // a patrol car on a street out of sight, not far off
  patrol(M) {
    const T = this.T, P = this.g.player.pos, node = rnd() < 0.5 ? M.node : M.node2;
    if (!node) return false;
    const L = [];
    for (const E of M.beat) {
      const d = Math.hypot(E.x - M.x, E.z - M.z), dp = Math.hypot(E.x - P.x, E.z - P.z);
      if (dp > 95 && dp < 290 && !(dp < 170 && T.inView(E.x, T.T.s(E.x, E.z), E.z, 8))) L.push([d + rnd() * 60, E]);
    }
    L.sort((a, b) => a[0] - b[0]);
    // (the nearest one with a way here that is not too long)
    for (const [, best] of L.slice(0, 8)) for (const from of [best.e.a, best.e.b]) {
      if (!drivable(best.e, from)) continue;
      const R = T.net.run(best.e, from, 0), s = R.total * 0.5;
      if (R.cars && R.cars.some((o) => Math.abs(o.s - s) < 14)) continue;
      const seg = T.net.route(R.to, R.e, node, 3000);
      if (!seg || seg.reduce((q, e) => q + e.len, 0) > 620) continue;
      const Q = patrolCar(rnd()), c = T.joinLane(carPick(Q.kind, Q.seed), R, s, 11);
      c.rush = { f: 2.05, a: 2.2, t: 0, max: 1e9 }; c.beacon = true; c.neon = false; c.vf = 1.05; c.acc = Math.max(c.acc, 2.4);
      T.aim(c, node);
      this.cops.push({ car: c, id: c.id, M, st: 'come', t: 0, tgt: null, look: 0 });
      return true;
    }
    return false;
  }
  on(q) { return q && q.car && !q.car.out && q.car.id === q.id; }
  // everybody away
  scatter(M) {
    const T = this.T, g = this.g;
    M.alarm = true;
    if (M.site.lot) this.chart(M);
    const owners = [];
    for (const q of M.people) if (q.ps) for (const p of q.ps) if (!p.gone) owners.push(p);
    const order = M.spots.filter((q) => q.sp && !q.sp.gone).map((q) => { const e = M.exits.reduce((b, w) => Math.min(b, Math.hypot(w[0] - q.x, w[1] - q.z)), 1e9); return [e + rnd() * 6, q]; }).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
    let t = 0.8;
    for (const q of order) {
      // its driver runs for it, or sits in it already
      let own = null, bd = 13;
      for (const p of owners) { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < bd) { bd = d; own = p; } }
      if (own) { owners.splice(owners.indexOf(own), 1); const S = q.sp.S, fx = Math.sin(q.yaw), fz = Math.cos(q.yaw), zc = (S.door[0] + S.door[1]) / 2; own.fled = true; g.people.flee(own, M.x, M.z, { x: q.x + fx * zc - fz * (S.hw + 0.35), z: q.z + fz * zc + fx * (S.hw + 0.35), into: q }); q.own = own; }
      q.at = t + range(0, 0.9); t += M.site.lot ? 0.85 : 0.6;
    }
    for (const p of owners) g.people.flee(p, M.x, M.z, null);
    for (const q of M.people) { q.ps = null; q.done = true; }
    for (const a of this.actors) if (a.meet === M && a.role !== 'leave') { a.role = 'wait'; a.at = range(0.2, 1.6); }
    if (M.race) for (const c of M.race.cars) if (this.on(c)) { const k = c.car; k.keep = null; k.hold = false; k.mark = null; k.rush = { f: range(1.8, 2.15), a: 1.8, t: 0, max: range(60, 110) }; k.from = M.id; k.route.length = Math.min(k.route.length, k.ri + 1); this.flee(k, M); }
    M.race = null;
  }
  depart(M) {
    const T = this.T;
    for (const a of this.actors.slice()) {
      if (a.meet !== M || a.role !== 'wait' || M.at < a.at || a.v > 0.3 || !this.room(M)) continue;
      const fx = Math.sin(a.yaw), fz = Math.cos(a.yaw), J = M.site.lot ? this.wayOut(M, a.x, a.z, fx, fz, a.S) : null;
      if (!J) { a.at += 2.5; if ((a.tries = (a.tries || 0) + 1) > 5 && !T.inView(a.x, a.y, a.z, 3)) this.drop(this.actors.indexOf(a)); continue; }
      this.launch(a, J);
    }
    for (const q of M.spots) {
      if (!q.sp || q.sp.gone || q.at === undefined || M.at < q.at) continue;
      // (waiting for the driver to get there)
      if (q.own && !q.own.gone && q.own.into === q && M.at < q.at + 9) continue;
      const sp = q.sp, S = sp.S;
      // (the player at its door: it stays)
      if (T.focus && T.focus.spot === sp) { q.at += 3; continue; }
      if (M.site.lot) {
        if (!this.room(M)) continue;
        const J = this.wayOut(M, sp.x, sp.z, Math.sin(sp.yaw), Math.cos(sp.yaw), S);
        if (!J) { q.at = M.at + 4; if ((q.tries = (q.tries || 0) + 1) > 6) q.at = undefined; continue; }
        const a = this.actor(M, { role: 'wait', kind: sp.kind, seed: sp.seed, x: sp.x, z: sp.z, yaw: sp.yaw });
        a.y = sp.y; this.swap(sp, a);
        this.launch(a, J);
      } else {
        const e = M.edge, X = M.site.axis === 'x', o = (X ? sp.z : sp.x) - M.site.c, sd = Math.sign(o), dir = X ? -sd : sd, from = (X ? e.b.x - e.a.x : e.b.z - e.a.z) * dir > 0 ? e.a : e.b;
        const R = T.net.run(e, from, laneOffsets(e.road).length - 1), s = (sp.x - R.x[0]) * R.dx + (sp.z - R.z[0]) * R.dz;
        if (!this.open(R, s, 0)) { q.at = M.at + 0.5; continue; }
        const c = this.away(M, sp.pick, R, clamp(s, 0.5, R.total - 0.5), 0);
        c.side = -(Math.abs(o) - R.o); T.place(c, 0);
        this.swap(sp, c);
      }
      q.sp = null; q.gone = true;
      this.g.traffic.sounds.push({ type: 'engineStart', x: sp.x, z: sp.z, S });
    }
  }
  // the parked car's body goes over to the car that drives off
  swap(sp, a) {
    const T = this.T;
    if (sp.body) { a.body = sp.body; a.tx = sp.tx; sp.body = null; sp.tx = null; }
    T.removeSpot(sp);
  }
  launch(a, J) {
    const n = a.meet.taken; if (a.gate !== undefined && a.gate >= 0) n[a.gate]--; if (J.gate !== undefined) n[J.gate]++; a.gate = J.gate;
    a.role = 'leave'; a.path = J.path; a.R = J.R; a.rs = J.s; a.s = -a.S.wheel.zr; a.rest = J.path.total; a.hitT = 0; a.stuck = 0; a.bold = false; a.pt = 0; a.beta = 0;
  }

  // ---------------------------------------------------------------- the race on the street
  lineUp(M) {
    const T = this.T, Q = M.race, e = M.edge;
    Q.cars = []; Q.t = 0; Q.go = false;
    for (let li = 0; li < 2; li++) {
      const R = T.net.run(e, Q.from, li), P = Q['p' + li] || (Q['p' + li] = M.slider()), S = carPick(P.kind, P.seed).S;
      const s = Q.line - S.zMax - 0.3;
      if (R.cars && R.cars.some((o) => o.s > s - 9 && o.s < s + 9)) for (const o of R.cars.slice()) if (o.s > s - 9 && o.s < s + 9) { const i = T.cars.indexOf(o); if (i >= 0) T.removeCar(i); }
      const c = T.joinLane(carPick(P.kind, P.seed), R, s, 0);
      c.keep = M; c.neon = true; c.lightsOn = true; c.lanePref = li; c.acc = Math.max(c.acc, 2.4);
      // (its way: the lap, over and over)
      c.plan.length = 1; c.route = [R.e, ...Q.loop, R.e, ...Q.loop, R.e]; c.ri = 0; c.routeEnd = R.to; c.dead = false;
      c.mark = { R, s: Q.line }; c.hold = true;
      Q.cars.push({ car: c, id: c.id, li, R });
    }
  }
  racing(M, dt) {
    const Q = M.race;
    Q.cars = Q.cars.filter((q) => this.on(q));
    if (!Q.cars.length) { if (M.live && (Q.again = (Q.again || 0) + dt) > 30) { Q.again = 0; this.lineUp(M); } return; }
    let ready = 0;
    for (const q of Q.cars) {
      const c = q.car;
      if (c.route.length - c.ri < Q.loop.length + 4) { c.route.push(...Q.loop, q.R.e); c.routeEnd = q.R.to; }
      if (c.ri > 60) { c.route.splice(0, c.ri - 2); c.ri = 2; }
      // (on the way back to the line)
      if (!c.mark && Q.t > 12) c.mark = { R: q.R, s: Q.line };
      if (c.mark && c.v < 0.1 && c.plan[c.pi] === q.R && Q.line - c.s - c.S.zMax < 2.4) { ready++; c.rush = null; c.hold = true; }
      c.rev = c.hold && Q.cd > 0 ? 0.4 + 0.45 * Math.max(0, Math.sin(Q.cd * 6 + q.li * 1.9)) : 0;
    }
    Q.t += dt;
    if (ready && (ready === Q.cars.length || (Q.wait = (Q.wait || 0) + dt) > 35)) {
      Q.cd = (Q.cd || 0) + dt;
      if (Q.cd > 5) {
        Q.cd = 0; Q.t = 0; Q.wait = 0;
        for (const q of Q.cars) { const c = q.car; if (!c.hold) continue; c.hold = false; c.mark = null; c.rush = { f: range(1.75, 2), a: 2.1, t: 0, max: 1e9, race: true }; }
      }
    } else Q.cd = 0;
    // (a lap that never ends: something is in the way)
    if (Q.t > 200) { for (const q of Q.cars) q.car.keep = null; Q.cars.length = 0; }
  }

  // ---------------------------------------------------------------- frame
  update(dt, px, pz) {
    const T = this.T;
    this.clock += dt; this.cool -= dt;
    if ((this.tick -= dt) <= 0 || this.first) { this.tick = 0.5; for (let k = this.first ? 20 : 1; k > 0; k--) this.plan(px, pz); this.first = false; }
    for (const M of this.list) {
      M.age += dt;
      const d = Math.hypot(M.x - px, M.z - pz) - M.r * 0.5;
      M.near = d < 420;
      if (!M.live) { if (d < LIVE_R && M.state === 'on') this.wake(M); if (!M.live) continue; }
      if (d > SLEEP_R) { this.sleep(M); continue; }
      if (M.fresh > 0) M.fresh -= dt;
      if (M.state === 'on') {
        this.crowd(M, dt);
        if (M.race) this.racing(M, dt);
        if (d < 130) M.seen += dt;
        if ((M.seen > M.raidAt || M.age > M.life + 120) && this.list.every((o) => o === M || o.state !== 'raid' || !o.live)) this.raid(M);
      } else if (M.state === 'raid') {
        M.rt += dt;
        if (M.sent < M.want && (M.next -= dt) <= 0) { M.next = M.sent ? 1.1 : 0.4; if (this.patrol(M)) M.sent++; else if (M.rt > 9) M.want = M.sent; }
        if (!M.alarm) {
          this.crowd(M, dt); if (M.race) this.racing(M, dt);
          if (M.rt > 26 || this.cops.some((q) => q.M === M && this.on(q) && Math.hypot(q.car.x - M.x, q.car.z - M.z) < 95 + M.r * 0.6)) { M.at = 0; this.scatter(M); }
        } else {
          M.at += dt; this.depart(M);
          // (everybody gone: the place is free for another)
          if (M.at > 45 && !M.spots.some((q) => q.sp && !q.sp.gone) && !this.actors.some((a) => a.meet === M)) this.sleep(M);
        }
      }
    }
    for (const a of this.actors.slice()) if (!a.out && !a.loose) this.step(a, dt);
    this.police(dt, px, pz);
    // the ones who got away calm down after a while
    for (const c of T.cars) { const R = c.rush; if (R && !c.beacon && !R.race && (R.t += dt) > R.max) c.rush = null; }
  }
  // the people, when the player is near enough to see them
  crowd(M, dt) {
    if ((M.ct = (M.ct || 0) - dt) > 0) return;
    M.ct = 0.4;
    const N = this.g.people, c = this.g.camera.position;
    if (!N || !N.enabled || (this.g.interiors && this.g.interiors.indoorK > 0.5)) return;
    for (const q of M.people) {
      if (q.ps) { q.ps = q.ps.filter((p) => !p.gone && p.fan === q); if (!q.ps.length) q.ps = null; continue; }
      if (q.done || Math.hypot(q.x - c.x, q.z - c.z) > 70) continue;
      const ps = N.fans(q, q.x, q.z, q.n, q.face, M.fresh > 0);
      if (ps) q.ps = ps;
    }
  }
  police(dt, px, pz) {
    const T = this.T;
    for (let i = this.cops.length - 1; i >= 0; i--) {
      const q = this.cops[i], c = q.car, M = q.M;
      if (!this.on(q)) { this.cops.splice(i, 1); continue; }
      q.t += dt; c.hold = false;
      if ((q.look -= dt) > 0 && q.st !== 'stay') { if (q.st === 'watch') c.hold = true; continue; }
      q.look = 0.6 + rnd() * 0.3;
      const pick = () => { let b = null, bd = 260; for (const o of T.cars) { if (!o.rush || o.beacon || o.from !== M.id) continue; const d = Math.hypot(o.x - c.x, o.z - c.z) + (this.cops.some((k) => k !== q && k.tgt && k.tgt.car === o && this.on(k.tgt)) ? 90 : 0); if (d < bd) { bd = d; b = o; } } return b && { car: b, id: b.id }; };
      const V = T.drive, hunt = V && V.S.kit.tuned && M.alarm && !M.seeker && Math.abs(V.u) > 3 && Math.hypot(V.x - M.x, V.z - M.z) < 260 && Math.hypot(V.x - c.x, V.z - c.z) < 210;
      // the player making off in a tuned car: one of them goes after that
      if (hunt && q.st !== 'player' && q.st !== 'end' && this.cops.every((k) => k === q || k.M !== M || !this.on(k) || Math.hypot(k.car.x - V.x, k.car.z - V.z) >= Math.hypot(c.x - V.x, c.z - V.z))) { M.seeker = true; q.st = 'player'; q.t = 0; q.lost = 0; }
      if (q.st === 'come') {
        const d = Math.min(...M.exits.map((w) => Math.hypot(w[0] - c.x, w[1] - c.z)));
        if (d < 34 || q.t > 45 || c.plan[c.pi].to === M.node && c.route.length - c.ri < 2) { q.st = 'watch'; q.t = 0; }
      } else if (q.st === 'watch') {
        c.hold = true;
        const o = pick();
        if (o) { q.tgt = o; q.st = 'chase'; q.t = 0; c.hold = false; } else if (q.t > (M.alarm ? 14 : 30)) { q.st = 'end'; q.t = 0; }
      } else if (q.st === 'chase') {
        if (!this.on(q.tgt) || !q.tgt.car.rush) { q.tgt = pick(); if (!q.tgt) { q.st = 'end'; q.t = 0; continue; } }
        const o = q.tgt.car, P = o.plan[o.pi], n = P.run ? P.to : P.B.to;
        T.aim(c, n); q.look = 1;
        if (q.t > 120) { q.st = 'end'; q.t = 0; }
      } else if (q.st === 'player') {
        const d = V ? Math.hypot(V.x - c.x, V.z - c.z) : 999;
        q.lost = d > 200 || !V ? q.lost + q.look : 0;
        if (q.lost > 7 || q.t > 90 || (V && Math.abs(V.u) < 0.5 && d < 14 && (q.still = (q.still || 0) + q.look) > 8)) { q.st = 'end'; q.t = 0; continue; }
        // to the junction the player heads for
        const f = V.fwd(); let b = null, bs = 1e9;
        for (const E of T.cands) for (const n of [E.e.a, E.e.b]) { const dx = n.x - V.x, dz = n.z - V.z, l = Math.hypot(dx, dz); if (l > 130 || E.narrow) continue; const s = l - (dx * f[0] + dz * f[1]) * Math.sign(V.u || 1) * 0.8; if (s < bs) { bs = s; b = n; } }
        if (b) T.aim(c, b);
      } else if (q.t > 6) { // back on patrol
        c.rush = null; c.beacon = false; c.from = 0; this.cops.splice(i, 1);
      }
    }
    void px; void pz;
  }
  // the red light of the nearest patrol cars on the street
  lights(out) {
    const c = this.g.camera.position; let n = 0;
    if (U.uNight.value > 0.3) for (const M of this.list) {
      if (!M.live || !M.lamps) continue;
      for (const L of M.lamps) {
        const q = L.P;
        if (Math.abs(L.x - c.x) + Math.abs(L.z - c.z) > 60) continue;
        if (q) { if (!q.sp || q.sp.gone) continue; const N = neonOf(q.sp.pick); if (!N) continue; const k = neonNow(N, this.T.clock).side; L.r = k[0]; L.g = k[1]; L.b = k[2]; } else if (M.alarm) continue;
        out.push(L);
      }
    }
    for (const L of this.red) L.off = true;
    for (const q of this.cops) {
      if (n > 1) break;
      const k = q.car; if (!this.on(q) || !k.beacon || Math.hypot(k.x - c.x, k.z - c.z) > 75) continue;
      const L = this.red[n++]; L.x = k.x; L.y = k.y + 1.9; L.z = k.z; L.off = false; L.i = 1.2 + 1.8 * Math.max(0, Math.sin(this.clock * 7.5 + k.id)); out.push(L);
    }
  }
  // the music of the nearest meet: { x, y, z, style } or null
  music(x, z) {
    let b = null, bd = 130;
    for (const M of this.list) { if (!M.live || M.alarm || !M.stereo || !M.stereo.sp || M.stereo.sp.gone) continue; const d = Math.hypot(M.stereo.x - x, M.stereo.z - z); if (d < bd) { bd = d; b = M; } }
    return b ? { x: b.stereo.x, y: (b.stereo.sp.y || 0) + 0.8, z: b.stereo.z, style: b.style, d: bd } : null;
  }
}
