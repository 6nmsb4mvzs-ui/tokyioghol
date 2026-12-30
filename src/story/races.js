// Racing for money. At a meet after dark one of five people stands beside their car who will put
// something on it: a sum, everybody the same and the first one there takes the lot, or with two of
// them the cars. One needs a car, no matter whose. It goes from a street close by to somewhere a
// kilometre or two on, through the ordinary traffic and any way one likes; the third horn is the
// start. Nobody closes the streets for it, and now and then a patrol car sees it.
import { RACE } from './parse.js';
import { CAST } from './cast.js';
import { carPick, makePick, CARS } from '../world/traffic/models.js';
import { tuneOf, worthNow, sprint, pace } from '../world/traffic/tune.js';
import { patrolCar } from '../world/traffic/mix.js';
import { RANK, drivable, other, laneOffsets, turnOf } from '../world/traffic/lanes.js';
import { plateFor } from '../world/traffic/garage.js';

const { hypot, sin, cos, abs, random, floor, atan2, min, max, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), range = (a, b) => a + random() * (b - a), wrap = (a) => atan2(sin(a), cos(a)), euro = (n) => n.toLocaleString('en-US') + ' €';
//   after   how many races one has to have won before they are there     bets: the two sums      field: how many others drive along
//   cars    they would put in the car                                   len: how far, metres    skill: how well they drive it
export const RACERS = {
  tetsu: { after: 0, bets: [50, 100], len: [650, 1000], skill: 0.93, pose: 'lean', car: { kind: 'every', col: '#e9eaea', rim: 'steel', rimC: '#5a5d62', parts: { eng: 2, tur: 1, tyre: 1, sus: 1, kg: 1 }, year: 2015, km: 148200 } },
  rika: { after: 0, bets: [100, 250], len: [850, 1300], skill: 0.97, cars: 1, pose: 'arms', car: { kind: 'na', col: '#2f5a3c', rim: 'five', rimC: '#e6e4dc', parts: { eng: 2, tyre: 1, sus: 2, brk: 1, dif: 1 }, year: 1992, km: 211900 } },
  nao: { after: 1, bets: [200, 500], len: [1000, 1600], skill: 0.98, pose: 'pockets', car: { kind: 'fd3s', kit: 'street', col: '#b8bcc2', rim: 'six', rimC: '#b08a4a', parts: { eng: 1, tur: 1, tyre: 2, sus: 2, brk: 1 }, year: 1997, km: 126400 } },
  goro: { after: 3, bets: [400, 1000], len: [1200, 1900], skill: 1.02, field: 2, pose: 'hold', car: { kind: 'r32', col: '#26304a', rim: 'five', rimC: '#d8dade', parts: { eng: 2, tur: 1, tyre: 2, sus: 2, brk: 2, gear: 1 }, year: 1993, km: 301700 } },
  ishida: { after: 5, bets: [1500, 5000], len: [1500, 2300], skill: 1.04, cars: 1, pose: 'stand', car: { kind: 'r35', col: '#17181c', rim: 'ten', rimC: '#23262a', parts: { eng: 1, tyre: 2, sus: 1, brk: 1 }, year: 2019, km: 21300 } },
};
const IDS = Object.keys(RACERS), NTH = ['', '1st', '2nd', '3rd', '4th'];

export class Races {
  constructor(story) { this.S = story; this.g = story.g; this.at = null; this.run = null; this.on = null; this.after = null; this.chk = 0; this.t = 0; this.cars = {}; this.el = null; }
  get T() { return this.g.traffic; }
  // what is remembered: whom one has met and when one last raced them, races won, who gets one's car
  get mem() { const s = this.S.st; return s.race || (s.race = { met: {}, night: {}, said: {}, won: 0, lost: 0, gone: {}, owe: 0 }); }
  get night() { const T = this.g.tod; return floor((T.day * 24 + T.hours - 12) / 24); }
  get ok() { const S = this.S; return S.active && (S.st.free || S.st.ended); }
  // their car: always the same one
  car(id) { let o = this.cars[id]; if (o) return o; const c = RACERS[id].car; o = this.cars[id] = { kit: 'stock', roof: null, extra: null, neon: null, wear: 1, num: plateFor(c.kind), ...c }; o.P = makePick({ ...o, T: tuneOf(o.parts, CARS[o.kind]) }); o.worth = worthNow({ ...o, paid: 0 }, CARS[o.kind]); return o; }

  // ---------------------------------------------------------------- at the meet
  who() { const M = this.mem; return IDS.filter((id) => M.won >= RACERS[id].after && !M.gone[id] && !this.S.jobs.busy(id)); }
  // somebody is there tonight: beside a car of theirs that stands in the row
  attach(M) {
    const T = this.T, L = this.who(), W = L.map((id) => (this.mem.night[id] === this.night ? 0.15 : this.mem.met[id] ? 1 : 2.2) * (this.last === id ? 0.3 : 1)); M.racer = null; if (!L.length) return;
    let r = random() * W.reduce((a, b) => a + b, 0), id = L[0]; for (let i = 0; i < L.length; i++) if ((r -= W[i]) <= 0) { id = L[i]; break; }
    const Q = M.spots.filter((q) => q.sp && !q.sp.gone && !q.sp.dmg).sort((a, b) => hypot(a.x - M.x, a.z - M.z) - hypot(b.x - M.x, b.z - M.z)), car = this.car(id), S = car.P.S;
    for (const q of Q) {
      const p = this.beside(q, S, M); if (!p) continue; const old = q.sp; T.removeSpot(old); q.kind = car.kind; q.seed = car.P.seed; q.on = false;
      q.sp = { key: 'race' + id, x: q.x, z: q.z, yaw: q.yaw, kind: q.kind, seed: q.seed, meet: M, on: false, racer: id }; T.addSpot(q.sp); M.racer = id; M.raceSpot = q; M.raceAt = p; this.last = id; return;
    }
  }
  // where one can stand by it: off a front corner, level ground, nobody else's place
  beside(q, S, M) {
    const C = this.g.collision, f = [sin(q.yaw), cos(q.yaw)], y0 = C.baseHeight(q.x, q.z);
    for (const [a, b] of M.site.lot ? [[S.zMax + 0.75, 0.55], [S.zMax + 0.75, -0.55], [S.zMax + 1.1, 0]] : [[0.6, S.hw + 1.0], [0.6, -S.hw - 1.0], [-0.8, S.hw + 1.0], [-0.8, -S.hw - 1.0]]) {
      const x = q.x + f[0] * a + f[1] * b, z = q.z + f[1] * a - f[0] * b, y = C.groundAt(x, z, y0 + 0.6);
      if (!isFinite(y) || abs(y - y0) > 0.4 || C.penetration({ x, z }, y, 1.7, 0.26, 0.4) > 0.02) continue; if (!M.site.lot && this.inRoad(M, x, z)) continue;
      if (M.people.some((p) => p.ps && p.ps.some((n) => hypot(n.x - x, n.z - z) < 0.75))) continue; return { x, y, z, yaw: atan2(x - q.x, z - q.z) };
    }
    return null;
  }
  inRoad(M, x, z) { const s = M.site; return abs((s.axis === 'x' ? z : x) - s.c) < s.half + 0.3; }
  come(M) {
    const id = M.racer, a = this.S.D.get(id), p = M.raceAt, r = RACERS[id]; if (!a) return; this.S.voice.load('races'); a.T = null; a.clear(); a.ground = null; a.path = null; a.inCar = false; a.place(p.x, p.y, p.z, p.yaw); a.take(r.pose === 'lean' ? 'arms' : r.pose, { snap: true }); a.show(false);
    this.at = { id, M, a, p, wait: 0, st: 0 }; a.ready.then(() => { if (this.at && this.at.a === a) a.show(!this.S.D.on); }, () => {});
  }
  leave(hide = true) { const e = this.at; this.at = null; this.run = null; if (e && hide && !e.a.gone) e.a.show(false); }
  face(e, on) { const P = this.g.player; e.a.lookAt = on ? { head: (o) => o.set(P.pos.x, P.pos.y + 1.45, P.pos.z) } : null; }

  // ---------------------------------------------------------------- talk
  steps(id, k) { const m = RACE[id + '_' + k]; return m ? m.steps : []; }
  *say(id, k, all) { const L = this.steps(id, k); if (!L.length) return; if (all) { yield* this.S.steps(L); return; } const m = this.mem.said, q = id + k, i = (m[q] ?? -1) + 1; m[q] = i % L.length; yield* this.S.steps([L[i % L.length]]); }
  turned() { const P = this.g.player, a = this.at && this.at.a; return a && !P.fp ? { dx: a.x - P.pos.x, dz: a.z - P.pos.z, len: 0, look: 1 } : { dx: 0, dz: 0, len: 0 }; }
  *ask(opts) { let got = -1; const S = this.S, P = this.g.player; P.script = this.turned(); S.ui.ask(opts, (i) => { got = i; }); while (got < 0) yield; P.script = null; S.nextLine = false; yield 0.15; return got; }
  // the car one would drive: the one just left here, else one of one's own that stands near
  mine(M) {
    const T = this.T, P = this.g.player.pos, V = T.mine, near = (o) => hypot(o.x - P.x, o.z - P.z) < 90 || hypot(o.x - M.x, o.z - M.z) < M.r + 40; if (V && near(V) && !(V.dmg && V.dmg.e >= 1)) return { V, own: V.own || null, S: V.S };
    let b = null, bd = 1e9; for (const C of T.garage.cars) if (C.sp && near(C.sp)) { const d = hypot(C.sp.x - P.x, C.sp.z - P.z); if (d < bd && !(C.sp.dmg && C.sp.dmg.e >= 1)) { bd = d; b = C; } } return b && { sp: b.sp, own: b, S: b.sp.S };
  }
  *talk(e) {
    const { id, M } = e, m = this.mem, r = RACERS[id], W = this.g.wardrobe, G = this.T.garage; this.face(e, true); this.g.player.script = this.turned(); const end = (w = 6) => { this.g.player.script = null; e.wait = w; };
    if (m.night[id] === this.night) { yield* this.say(id, 'done'); return end(20); }
    if (!m.met[id]) { yield* this.say(id, 'first', true); m.met[id] = 1; e.hi = 1; this.S.save(); } else if (!e.hi) { yield* this.say(id, 'again'); e.hi = 1; }
    const c = this.mine(M); if (!c) { yield* this.say(id, 'foot'); return end(5); } while (!M.course && M.course !== null) yield; const K = M.course; if (!K || M.state !== 'on') return end();
    for (;;) {
      const L = r.bets.map((b) => 'Race to ' + K.name + ' · ' + euro(b)); if (r.cars) L.push('Race for the cars'); L.push('Not tonight'); const g = yield* this.ask(L); if (M.state !== 'on' || g === L.length - 1) return end();
      if (g < r.bets.length) { if (W.money < r.bets[g]) { yield* this.say(id, 'broke'); continue; } yield* this.say(id, 'go'); return this.off(e, { stake: r.bets[g] }); }
      if (!c.own) { yield* this.say(id, 'notyours'); continue; } if (G.worth(c.own) < this.car(id).worth * 0.4) { yield* this.say(id, 'cheap'); continue; }
      if (G.full) { this.g.hud.note('You have nowhere to put another car.'); continue; } yield* this.say(id, 'cars'); yield* this.say(id, 'go'); return this.off(e, { stake: 0, cars: c.own });
    }
  }
  // it is on: the engine of the story does it from here
  off(e, bet) { const S = this.S; this.g.player.script = null; S.friends.clear(); S.dealers.clear(); S.sitters.clear(); const c = this.mine(e.M); if (!c) return; if (bet.stake) this.g.wardrobe.spend(bet.stake); this.mem.night[e.id] = this.night; S.save(); S.co = S.co1(this.race(e, bet, c)); }

  // ---------------------------------------------------------------- the course
  // from a street with two lanes near the place to a street some way off, on streets wide enough
  *find(M, len) {
    const T = this.T, E = T.edgeInfo.filter((q) => !q.narrow && q.e.len > 74 && RANK[q.e.road.kind] >= 2 && laneOffsets(q.e.road).length >= 2).map((q) => [hypot(q.x - M.x, q.z - M.z), q.e]).filter((q) => q[0] > 25 && q[0] < 420).sort((a, b) => a[0] - b[0]).slice(0, 16), N = T.city.nodes; let best = null, bs = 1e9;
    for (const [d, e] of E) for (const from of [e.a, e.b]) {
      if (!drivable(e, from)) continue; const R = T.net.run(e, from, 0); if (R.rule === 'end' || R.total < 60) continue;
      for (let k = 0; k < 6; k++) {
        const n = N[floor(random() * N.length)], a = hypot(n.x - R.to.x, n.z - R.to.z); if (a < len[0] * 0.55 || a > len[1] * 0.9 || !n.edges.some((q) => RANK[q.road.kind] >= 2)) continue; const seg = T.net.route(R.to, e, n, 2600); yield; if (!seg || !seg.length) continue;
        while (seg.length && (seg[seg.length - 1].len < 74 || RANK[seg[seg.length - 1].road.kind] < 2)) seg.pop(); if (!seg.length || seg.some((q) => RANK[q.road.kind] < 2) || seg.includes(e)) continue;
        let L = R.total, m = R.to, p = e, turns = 0, small = 0; for (const q of seg) { if (turnOf(p, m, q) !== 'S') turns++; if (laneOffsets(q.road).length < 2) small += q.len; L += q.len; m = other(q, m); p = q; }
        if (L < len[0] || L > len[1] || turns < 1 || turns > 7) continue; const s = d * 0.6 + small * 0.25 + abs(turns - 3) * 40 + random() * 60; if (s < bs) { bs = s; best = { R, e, from, seg, L }; } if (bs < 130) return this.plot(best);
      }
    }
    return best && this.plot(best);
  }
  // where the line is, the corners in between, where it ends
  plot(K) {
    const R = K.R; K.line = clamp(R.total * 0.3, 24, 34); K.pts = [[R.from.x + R.dx * (K.line + 8), R.from.z + R.dz * (K.line + 8)], [R.to.x, R.to.z]]; let m = R.to, p = R.from; for (const q of K.seg) { p = m; m = other(q, m); K.pts.push([m.x, m.z]); }
    const last = K.seg[K.seg.length - 1], F = K.F = this.T.net.run(last, p, 0); K.last = last; K.lastFrom = p; K.fs = F.total * 0.5; const c = last.road.c, x = last.road.axis === 'x', o = (x ? F.dx : F.dz) * K.fs + (x ? p.x + F.dx * (p.wx / 2 + 0.5) : p.z + F.dz * (p.wz / 2 + 0.5)); K.fin = x ? [o, c] : [c, o]; K.pts[K.pts.length - 1] = K.fin; K.half = last.road.w / 2;
    const d = this.g.city.districtAt(K.fin[0], K.fin[1]); K.name = d ? d.name : 'the end'; K.len = len(K.pts); return K;
  }
  // how far along a line of points somebody is: what is left, the next corner, how far beside it
  along(P, x, z, i0 = 0) {
    let b = null, bd = 1e9; for (let i = i0; i < min(P.length - 1, i0 + 4); i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], X = bx - ax, Z = bz - az, l2 = X * X + Z * Z || 1, k = clamp(((x - ax) * X + (z - az) * Z) / l2, 0, 1), d = hypot(ax + X * k - x, az + Z * k - z); if (d < bd - 0.5) { bd = d; b = { i, k, d, to: Math.sqrt(l2) * (1 - k) }; } }
    b.left = b.to; for (let i = b.i + 1; i < P.length - 1; i++) b.left += hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); return b;
  }
  // another way there, from wherever one is
  detour(K, x, z, yaw) {
    const T = this.T; let e = null, bd = 40; for (const q of T.cands.length ? T.cands : T.edgeInfo) { const a = q.e.a, b = q.e.b, X = b.x - a.x, Z = b.z - a.z, k = clamp(((x - a.x) * X + (z - a.z) * Z) / (X * X + Z * Z || 1), 0, 1), d = hypot(a.x + X * k - x, a.z + Z * k - z); if (d < bd) { bd = d; e = q.e; } } if (!e) return null; if (e === K.last) return [[x, z], K.fin];
    const n = (e.b.x - e.a.x) * sin(yaw) + (e.b.z - e.a.z) * cos(yaw) > 0 ? e.b : e.a; let best = null; for (const [t, last] of [[K.lastFrom, K.last], [other(K.last, K.lastFrom), K.last]]) { const s = t === n ? [] : T.net.route(n, e, t, 2600); if (!s || s.includes(last)) continue; const P = [[x, z], [n.x, n.z]]; let m = n; for (const q of s) { m = other(q, m); P.push([m.x, m.z]); } P.push(K.fin); if (!best || len(P) < len(best)) best = P; } return best;
  }

  // ---------------------------------------------------------------- the race
  // a rival on the line: its car among the traffic, which it is not part of
  rival(P, K, li, back, id, skill) {
    const T = this.T, R = T.net.run(K.e, K.from, li), S = P.S, s = K.line - S.zMax - 0.3 - back, c = T.joinLane(P, R, s, 0); c.keep = this; c.neon = false; c.lightsOn = true; c.lanePref = li; c.plan.length = 1; c.route = [K.e, ...K.seg]; c.ri = 0; let m = R.to; for (const q of K.seg) m = other(q, m); c.routeEnd = m; c.dead = false; c.hold = true; c.mark = { R, s: K.line - back };
    c.vf = 1; c.acc = clamp(27.8 / sprint(S) * 1.3, 1.5, 9); return { car: c, cid: c.id, id, S, skill, back, i: 0, left: K.len, end: 0 };
  }
  // the streets round the line are empty for a moment
  clear(K, s0, s1) { const T = this.T; for (let li = 0; li < 3; li++) for (const [e, f] of [[K.e, K.from]]) { const R = T.net.run(e, f, li); if (R.cars) for (const o of R.cars.slice()) if (o.s > s0 && o.s < s1 && !(this.on && this.on.L.some((q) => q.car === o))) { const i = T.cars.indexOf(o); if (i >= 0) T.removeCar(i); } } }
  sweep(O) { const T = this.T, V = O.V; for (const w of O.L) { const c = w.car; if (!c) continue; for (let i = T.cars.length - 1; i >= 0; i--) { const o = T.cars[i], dx = o.x - c.x, dz = o.z - c.z, a = dx * c.fx + dz * c.fz; if (o === c || o.rush || o.keep || a < -4 || a > 80 || dx * dx + dz * dz > 6400 || hypot(o.x - V.x, o.z - V.z) < 70 || (hypot(o.x - V.x, o.z - V.z) < 220 && T.inView(o.x, o.y || 0, o.z, 6))) continue; T.removeCar(i); } } }
  // one sits in it, wherever it is put
  sit(c) { const T = this.T, g = this.g; if (T.drive) return T.drive; const f = c.V ? { veh: c.V } : { spot: c.sp }; if (g.cycles && g.cycles.on) return null; T.enter(f); T.seq = null; const V = T.drive, P = g.player; if (!V) return null; V.doorWant = V.door = 0; V.engine = !(V.dmg && V.dmg.e >= 1); T.seatPlayer(V); P.anim.playEmote('drive'); return V; }
  putV(V, x, z, yaw) { const T = this.T, g = this.g, C = g.collision; V.x = x; V.z = z; V.yaw = yaw; g.world.loadAround(x, z); const y = C.groundAt(x, z, C.baseHeight(x, z) + 1); V.y = isFinite(y) ? y : C.baseHeight(x, z); V.u = V.w = V.r = 0; V.steer = 0; V.reverse = false; V.cruise = 0; V.camB = 0; V.yawPrev = yaw; V.place(); T.pin = { V, x, y: V.y, z, yaw }; T.seatPlayer(V); const P = g.player; P.yaw = yaw + PI; P.pitch = -0.14; }
  *race(e, bet, c) {
    const S = this.S, g = this.g, T = this.T, { id, M } = e, r = RACERS[id], K = M.course, ui = S.ui, m = this.mem; S.driving = true; ui.black(true, 0.6); yield 0.65;
    // their car leaves the row, everybody lines up
    const q = M.raceSpot; if (q && q.sp && !q.sp.gone) T.removeSpot(q.sp); if (q) q.gone = true; M.racer = null; e.a.show(false); this.at = null; const V = this.sit(c); if (!V) { ui.black(false, 0.6); this.over(); g.wardrobe.earn(bet.stake); return; }
    this.clear(K, -5, K.line + 40); const N = laneOffsets(K.e.road).length, R1 = T.net.run(K.e, K.from, min(1, N - 1)), s = K.line - V.S.zMax - 0.3;
    const at = (R, d) => (R.road.axis === 'x' ? [R.from.x + R.dx * (R.from.wx / 2 + 0.5 + d), R.road.c - R.dx * R.o] : [R.road.c + R.dz * R.o, R.from.z + R.dz * (R.from.wz / 2 + 0.5 + d)]), p = at(R1, s); this.putV(V, p[0], p[1], atan2(R1.dx, R1.dz)); T.refreshCands(p[0], p[1]); T.takeSpots();
    const L = [this.rival(this.car(id).P, K, 0, 0, id, r.skill)]; for (let i = 0; i < (r.field || 0); i++) { const o = M.car ? M.car() : null; if (o) L.push(this.rival(carPick(o.kind, o.seed), K, i % 2, 7.5, null, r.skill - 0.06 - random() * 0.05)); }
    const O = this.on = { id, K, L, V, bet, t: 0, st: 0, way: null, wi: 0, left: K.len, cop: m.won + m.lost > 0 && random() < 0.3 ? range(9, 24) : 1e9, out: 0 }; this.show(true); this.map(K.pts); ui.objective('First to ' + K.name); const M2 = g.hud.map; M2.goal = { x: K.fin[0], z: K.fin[1], name: K.name }; yield 0.5; ui.black(false, 0.7); yield 1.5;
    // the third horn
    for (let i = 1; i <= 3; i++) { if (T.drive !== V) break; const w = L[0].car; T.sounds.push({ type: 'horn', x: w.x, z: w.z, S: w.S }); this.count(i < 3 ? String(i) : 'Go'); if (i < 3) yield 0.95; }
    T.pin = null; for (const w of L) { w.wait = range(0.12, 0.42) + (w.back ? 0.3 : 0); } O.st = 1;
    while (O.st === 1) { yield; this.step(S.dt); } T.pin = null;
    yield* this.finish(O);
  }
  // the pace of a rival: what its car and its driver are worth, and a little less in the wet
  pep(w) { const c = w.car, k = clamp(pace(w.S), 0.8, 1.55); const f = (1.5 + k * 0.85) * w.skill; return { f, f0: f, a: 1, t: 0, max: 1e9, race: true, bend: (1.35 + (w.S.grip || 1) * 0.45) * w.skill, brk: 2.5 }; }
  step(dt) {
    const O = this.on, T = this.T, K = O.K, V = O.V; O.t += dt; this.countT = (this.countT || 0) - dt; if (this.countT <= 0) this.count('');
    for (const w of O.L) {
      const c = w.car; if (!c || c.out || c.id !== w.cid) { w.car = null; w.left = 1e9; continue; } if (w.wait > 0 && (w.wait -= dt) <= 0) { c.hold = false; c.mark = null; c.rush = this.pep(w); }
      const a = this.along(K.pts, c.x, c.z, w.i); w.i = a.i; w.left = a.left; const F = c.plan.find((p) => p.run && p.e === K.last); if (F && !c.mark) c.mark = { R: F, s: min(F.total - 1, K.fs + 26 + 9 * O.L.filter((o) => o.mk).length) }, w.mk = 1;
      if (!w.end && a.i === K.pts.length - 2 && a.left < 6) { w.end = O.t; if (c.rush) { c.rush.f *= 0.6; } if (!O.first) { O.first = w; O.lostT = 0; } }
    }
    // (those far ahead look into the mirror, those far behind take more risks) and no queue where nobody sees it
    for (const w of O.L) if (w.car && w.car.rush && !w.end) { const g = w.left - O.left; w.car.rush.f = w.car.rush.f0 * clamp(1 + (g - 25) * 0.0011, 0.9, 1.1); } if ((O.sw = (O.sw || 0) - dt) < 0) { O.sw = 0.4; this.sweep(O); }
    // the player: what is left on the shortest way from here
    const x = V.x, z = V.z; let W = O.way || K.pts, a = this.along(W, x, z, O.wi); O.wi = a.i; if (a.d > 26) { if ((O.off = (O.off || 0) + dt) > 0.8) { O.off = -1; const D = this.detour(K, x, z, V.yaw); if (D) { O.way = W = D; O.wi = 0; this.map(D); a = this.along(D, x, z, 0); } } } else O.off = 0; O.left = a.left;
    const n = 1 + O.L.filter((w) => w.end || w.left < O.left - 2).length; this.write(NTH[n] || n + 'th', O.left, this.corner(W, a));
    if (hypot(x - K.fin[0], z - K.fin[1]) < max(11, K.half + 4)) { O.won = !O.first; O.st = 2; return; }
    // out of it: got out, broke down, or too far behind when the first one is there
    if (T.drive !== V || (V.dmg && V.dmg.e >= 1)) { if ((O.out += dt) > 2) { O.st = 3; return; } } else O.out = 0; if (O.first && (O.lostT += dt) > 40) { O.st = 3; return; }
    if (O.t > O.cop) { O.cop = 1e9; this.patrol(V); } if (this.caught(dt)) O.st = 4;
  }
  // the next corner on the way: how far, and to which side
  corner(P, a) { let d = a.to; for (let i = a.i; i < P.length - 2; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], [cx, cz] = P[i + 2], t = wrap(atan2(cx - bx, cz - bz) - atan2(bx - ax, bz - az)); if (hypot(bx - ax, bz - az) > 1 && abs(t) > 0.5) return { d, t: abs(t) > 2.5 ? 2 : t > 0 ? 1 : -1 }; d += hypot(cx - bx, cz - bz); } return null; }

  // ---------------------------------------------------------------- the end
  *finish(O) {
    const S = this.S, g = this.g, T = this.T, { K, V, bet, id } = O, W = g.wardrobe, m = this.mem, ui = S.ui; this.show(false); this.map(null); g.hud.map.goal = null; ui.objective('');
    if (O.st === 4) { yield* this.stopped(O); return; }
    const won = O.st === 2 && O.won, pot = bet.stake * (O.L.length + 1); if (won) { m.won++; g.hud.toast(pot ? 'Won · ' + euro(pot) : 'Won'); if (pot) { W.earn(pot); S.snd.sfx('coins'); } } else { m.lost++; g.hud.toast(bet.cars ? 'Lost' : 'Lost · ' + euro(bet.stake)); } S.save();
    const cop = this.after && this.hot(this.after), w = O.L[0]; if (O.st === 3 || (cop && !bet.cars)) { if (bet.cars && !won) { m.owe = bet.cars.id; S.save(); } this.home(O); this.over(); return; }
    // the two of them stop at the side, and one comes over to the window
    let t = 0; while (t < 5 && (abs(V.u) > 0.8 || t < 1.2) && T.drive === V) { t += S.dt; yield; } ui.black(true, 0.5); yield 0.55; if (T.drive !== V) { if (bet.cars && !won) { m.owe = bet.cars.id; } this.home(O); this.over(); ui.black(false, 0.6); return; } if (this.after) this.after = null;
    const F = K.F, off = (d, o) => { const X = F.road.axis === 'x', b = X ? F.from.x + F.dx * (F.from.wx / 2 + 0.5 + d) : F.from.z + F.dz * (F.from.wz / 2 + 0.5 + d); return X ? [b, F.road.c - F.dx * o] : [F.road.c + F.dz * o, b]; }, kerb = K.half - V.S.hw - 0.4; let s = clamp(K.fs + 10, 8, F.total - 18), o = F.o; for (let d = 0; d < 26 && s + d < F.total - 12; d += 3) { const p = off(s + d, kerb); if (kerb > F.o && !T.spotsNear(p[0], p[1], 5.2, []).length) { s += d; o = kerb; break; } }
    for (const q of O.L) if (q.car && q !== w) this.free(q); this.park(w, F, s + 10); const p = off(s, o); for (const R of [F]) if (R.cars) for (const q of R.cars.slice()) if (q !== (w.car || 0) && q.s > s - 14 && q.s < s + 20) { const i = T.cars.indexOf(q); if (i >= 0) T.removeCar(i); }
    this.putV(V, p[0], p[1], atan2(F.dx, F.dz)); const a = S.D.get(id), sd = this.side(V); if (a) { a.T = null; a.clear(); a.path = null; a.place(sd.x, sd.y, sd.z, sd.yaw); a.take('stand', { snap: true }); a.show(true); a.lookAt = { head: (o2) => o2.set(g.player.pos.x, g.player.pos.y + 1.0, g.player.pos.z) }; } yield 0.4; g.player.yaw = V.yaw + PI + 0.5 * sd.s; ui.black(false, 0.6); yield 0.8;
    yield* this.say(id, bet.cars ? (won ? 'wonyou' : 'wonme') : won ? 'won' : 'lost'); yield 0.25;
    if (bet.cars) {
      ui.black(true, 0.6); yield 0.65; const G = T.garage;
      if (won) { const c = this.car(id), A = w.car ? { x: w.car.x, z: w.car.z, yaw: w.car.yaw } : { x: V.x + sin(V.yaw) * 9, z: V.z + cos(V.yaw) * 9, yaw: V.yaw }; this.drop(w); m.gone[id] = 1; const q = off(s + 10, o); A.x = q[0]; A.z = q[1]; G.add({ kind: c.kind, kit: c.kit, col: c.col, roof: c.roof, rim: c.rim, rimC: c.rimC, parts: { ...c.parts }, year: c.year, km: c.km, num: c.num, base: 0, paid: 0 }, A); }
      else { const C = bet.cars, A = { x: sd.x, y: sd.y, z: sd.z, yaw: sd.yaw }; this.drop(w); T.pin = null; this.standOut(V, A); G.drop(C); } if (a) a.show(false); S.save(); yield 0.3; ui.black(false, 0.7); this.over(); return;
    }
    // back to their car, and away
    T.pin = null; if (a) { a.lookAt = null; const c1 = w.car || V, l = (d, b) => [c1.x + sin(c1.yaw) * d + cos(c1.yaw) * b, c1.z + cos(c1.yaw) * d - sin(c1.yaw) * b], h = c1.S.hw + 0.5; a.go([l(c1.S.zMin - 0.6, sd.k * h), l(0.2, sd.k * h)], 1.5, undefined, () => { a.show(false); }); } setFree(this, w, 9); this.over();
  }
  // the side of the pavement: next to the window there, if one can stand there
  side(V) { const C = this.g.collision; for (const k of [1, -1]) for (const d of [0.75, 0.3, 1.2]) { const h = V.S.hw + 0.62, x = V.x + sin(V.yaw) * d + cos(V.yaw) * h * k, z = V.z + cos(V.yaw) * d - sin(V.yaw) * h * k, y = C.groundAt(x, z, V.y + 0.8), left = k === 1; if (isFinite(y) && abs(y - V.y) < 0.6 && C.penetration({ x, z }, y, 1.7, 0.24, 0.4) < 0.03) return { x, y, z, yaw: atan2(V.x - x, V.z - z), k, s: left ? 1 : -1 }; } return { x: V.x + cos(V.yaw) * (V.S.hw + 0.7), y: V.y, z: V.z - sin(V.yaw) * (V.S.hw + 0.7), yaw: V.yaw - PI / 2, k: 1, s: 1 }; }
  park(w, F, s) { const T = this.T; this.drop(w); const P = w.S === this.car(w.id).P.S ? this.car(w.id).P : null; if (!P) return; if (F.cars) for (const o of F.cars.slice()) if (abs(o.s - s) < 12) { const i = T.cars.indexOf(o); if (i >= 0) T.removeCar(i); } const c = T.joinLane(P, F, min(s, F.total - 6), 0); c.keep = this; c.hold = true; c.mark = { R: F, s: min(s, F.total - 6) + P.S.zMax + 0.3 }; c.lightsOn = true; w.car = c; w.cid = c.id; }
  drop(w) { const T = this.T, i = w.car && !w.car.out && w.car.id === w.cid ? T.cars.indexOf(w.car) : -1; if (i >= 0) T.removeCar(i); w.car = null; }
  // back to ordinary traffic
  free(w) { const c = w.car; if (!c || c.out || c.id !== w.cid) return; c.keep = null; c.hold = false; c.mark = null; c.rush = null; c.vf = 0.95; c.acc = min(c.acc, 3); w.car = null; }
  home(O) { for (const w of O.L) this.free(w); }
  over() { const S = this.S; this.on = null; this.T.pin = null; S.driving = false; this.show(false); this.map(null); this.g.hud.map.goal = null; S.ui.objective(''); S.leaveBlack(); S.idle(); }
  // out of the car and on one's feet, without the way in between
  standOut(V, A) { const T = this.T, P = this.g.player; if (T.drive !== V) return; T.seq = null; P.anim.stopEmote(); P.car = null; P.vy = 0; P.grounded = true; P.vel.set(0, 0, 0); P.teleport(A.x, A.z, A.y); P.facing = A.yaw + PI; const c = this.g.camera; c.fov = this.g.settings.fov; c.updateProjectionMatrix(); V.reverse = false; V.throttle = V.brake = 0; V.hand = 1; V.u = V.w = V.r = 0; V.engine = false; V.doorWant = V.door = 0; T.mine = V; T.drive = null; T.spotGen++; }

  // ---------------------------------------------------------------- a patrol car has seen it
  patrol(V) {
    const T = this.T, f = V.fwd(), L = []; for (const q of T.cands) { if (q.narrow || q.e.len < 24) continue; const dx = q.x - V.x, dz = q.z - V.z, d = hypot(dx, dz); if (d > 70 && d < 200 && !(d < 160 && T.inView(q.x, T.T.s(q.x, q.z), q.z, 8))) L.push([d + (dx * f[0] + dz * f[1] > 0 ? 0 : 40), q.e]); } L.sort((a, b) => a[0] - b[0]);
    for (const [, e] of L.slice(0, 6)) for (const from of [e.a, e.b]) { if (!drivable(e, from)) continue; const R = T.net.run(e, from, 0), s = R.total * 0.5; if (R.cars && R.cars.some((o) => abs(o.s - s) < 14)) continue; const Q = patrolCar(random()), c = T.joinLane(carPick(Q.kind, Q.seed), R, s, 11); c.rush = { f: 2.05, a: 2.2, t: 0, max: 1e9 }; c.beacon = true; c.neon = false; c.vf = 1.05; c.acc = max(c.acc, 2.4); this.after = { car: c, id: c.id, M: { id: -1, alarm: true, seeker: true, x: V.x, z: V.z, r: 1, exits: [[V.x, V.z]], node: null }, st: 'player', t: 0, tgt: null, look: 0, lost: 0, held: 0 }; T.meets.cops.push(this.after); return true; } return false;
  }
  hot(q) { return this.T.meets.on(q) && q.st === 'player'; }
  // stopped with it right behind or in front
  caught(dt) { const q = this.after; if (!q) return false; if (!this.hot(q)) { this.after = null; return false; } const V = this.T.drive, d = V ? hypot(V.x - q.car.x, V.z - q.car.z) : 99; q.held = V && abs(V.u) < 1.2 && d < 13 ? q.held + dt : max(0, q.held - dt * 2); return q.held > 2.6; }
  // the end of it: one's own car costs a fine, somebody else's stays where it is
  *stopped(O) {
    const S = this.S, g = this.g, T = this.T, V = T.drive, W = g.wardrobe, ui = S.ui; ui.black(true, 0.7); yield 0.75; if (O) { this.home(O); if (O.bet.stake) W.earn(O.bet.stake); } const q = this.after; this.after = null; if (q && T.meets.on(q)) { q.car.rush = null; q.car.beacon = false; q.car.from = 0; const i = T.meets.cops.indexOf(q); if (i >= 0) T.meets.cops.splice(i, 1); }
    if (V && V.own) { const f = min(W.money, 180); W.spend(f); g.hud.note('Pulled over. ' + euro(f) + ' and a long look at your licence.'); } else if (V) { this.standOut(V, this.side(V)); T.loseMine(); g.hud.note('Pulled over. The car stays with them.'); } g.tod.skip(0.7); S.save(); yield 0.5; ui.black(false, 0.8); this.over();
  }

  // ---------------------------------------------------------------- what one sees of it
  show(on) { let e = this.el; if (!e) { if (!on) return; e = this.el = document.createElement('div'); e.id = 'race'; e.innerHTML = '<div class="p"></div><div class="c"></div><svg viewBox="0 0 24 24"><path d="M7 21v-8a4 4 0 0 1 4-4h7M14 4.5 18.5 9 14 13.5"/></svg><i></i><b></b>'; document.body.appendChild(e); } e.classList.toggle('on', !!on); if (on) this.write('', 0, null); this.count(''); }
  write(p, left, c) { const e = this.el; if (!e) return; const q = p + '|' + (c ? c.t + '|' + round10(c.d) : '') + '|' + round10(left); if (q === this.wrote) return; this.wrote = q; e.querySelector('.p').textContent = p; e.querySelector('i').textContent = c ? round10(c.d) + ' m' : ''; const v = e.querySelector('svg'); v.style.visibility = c ? 'visible' : 'hidden'; v.style.transform = c && c.t > 0 ? 'scaleX(-1)' : ''; e.querySelector('b').textContent = left ? (left < 1000 ? round10(left) + ' m' : (left / 1000).toFixed(1) + ' km') : ''; }
  count(t) { if (this.el && t !== this.cnt) { this.cnt = t; const c = this.el.querySelector('.c'); c.textContent = t; c.classList.remove('in'); if (t) { void c.offsetWidth; c.classList.add('in'); this.countT = 0.9; } } }
  map(P) { this.g.hud.map.way = P || null; }

  // ---------------------------------------------------------------- every frame, after the story
  update(dt) {
    const S = this.S, g = this.g, P = g.player, T = this.T; if (!T || !T.meets) return; this.t += dt; if (this.loose) for (const q of this.loose.slice()) if ((q.t -= dt) <= 0) { this.free(q.w); this.loose.splice(this.loose.indexOf(q), 1); }
    if (this.on) return; if (this.run) { if (S.co || S.D.on) { this.leave(); return; } this.run.tick(dt); if (this.run && this.run.done) { this.run = null; g.player.script = null; } if (this.at && this.at.M.state !== 'on') { S.ui.clear(); this.run = null; g.player.script = null; this.flee(); } return; }
    if (!this.ok || S.co) { if (this.at) this.leave(); return; }
    // still behind one after the race
    if (this.after && this.caught(dt)) { S.co = S.co1(this.stopped(null)); return; }
    const M0 = this.mem; if (M0.owe) { const C = T.garage.byId(M0.owe), A = C && T.garage.at(C); if (!C) M0.owe = 0; else if (!(C.V && T.drive === C.V) && hypot(A.x - P.pos.x, A.z - P.pos.z) > 25) { T.garage.drop(C); M0.owe = 0; S.save(); g.hud.note('Somebody has come for the car.'); } }
    const e = this.at; if (!e) {
      if ((this.chk -= dt) > 0) return; this.chk = 0.5; if (P.where !== 'out' || !T.meets.night()) return;
      for (const M of T.meets.list) if (M.live && M.state === 'on' && M.spots) { if (M.racer === undefined && M.age > 0.5) this.attach(M); if (M.racer && hypot(M.raceAt.x - P.pos.x, M.raceAt.z - P.pos.z) < 75) { this.come(M); break; } } return;
    }
    const M = e.M, a = e.a, q = M.raceSpot; if (M.state !== 'on') { this.flee(); return; } const d = hypot(a.x - P.pos.x, a.z - P.pos.z); if (!M.live || d > 105 || !q || !q.sp || q.sp.gone) { if (q && (!q.sp || q.sp.gone)) M.racer = null; this.leave(); return; }
    // which way it would go, worked out a little at a time
    if (M.course === undefined) { const f = this.finder || (this.finder = this.find(M, RACERS[e.id].len)); const R = f.next(); if (R.done) { this.finder = null; if (R.value || (M.tries = (M.tries || 0) + 1) > 5) M.course = R.value || null; if (M.course === null) { M.racer = null; this.leave(); return; } } }
    if (S.D.on || S.busy) return; if (e.wait > 0) e.wait -= dt; this.face(e, d < 7 && !P.car); if (d < 2.3 && !P.car && !(e.wait > 0) && !S.focus && abs(a.y - P.pos.y) < 1.6) S.focus = { label: 'Talk to ' + CAST[e.id].name, fn: () => { this.run = S.co1(this.talk(e)); this.run.tick(0); } };
  }
  // everybody runs: they do too
  flee() { const e = this.at; this.at = null; if (!e) return; const a = e.a, q = e.M.raceSpot; if (q && q.sp && !q.sp.gone) { a.clear(); a.take('stand', { snap: true }); a.go([[q.x + cos(q.yaw) * (q.sp.S.hw + 0.5), q.z - sin(q.yaw) * (q.sp.S.hw + 0.5)]], 4.6, undefined, () => a.show(false)); } else a.show(false); }
}
const len = (P) => { let l = 0; for (let i = 0; i < P.length - 1; i++) l += hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); return l; }, round10 = (d) => max(0, Math.round(d / 10) * 10);
const setFree = (R, w, t) => { (R.loose || (R.loose = [])).push({ w, t }); };
