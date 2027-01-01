// The people who use the trams, buses and trains: they sit and stand in the cars near the camera,
// wait on the platforms, get on and off while the doors are open, and walk between the platforms
// of the underground and the street, through the gates and up the stairs.
//
// Everyone here is one of system.js's people in the state 'act' (somebody else moves them). r:
// { p, mode, v, c, lx, lz, a, spot } in a car (lx, lz, a: in the car's own frame), or
// { p, mode, home, spot } on a platform (home: the platform they belong to).
import * as THREE from 'three';
import { G } from '../metro/plan.js';
import { DOOR_U, GATES } from '../metro/build.js';
import { TR } from '../tram/route.js';

// how many are under way, by the hour
const BUSY = [0.2, 0.08, 0.04, 0.04, 0.07, 0.22, 0.5, 0.85, 1, 0.7, 0.5, 0.5, 0.55, 0.5, 0.5, 0.55, 0.65, 0.9, 1, 0.85, 0.65, 0.55, 0.45, 0.32];
const NEAR = 52, OUT = 66, MAX_CARS = 7, STREET = 26, BELOW = 40, YP = -G.DROP;
const _v = new THREE.Vector3(), _mi = new THREE.Matrix4();
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), wrapA = (a) => { a = (a + Math.PI) % (Math.PI * 2); return a < 0 ? a + Math.PI : a - Math.PI; };
const rnd = Math.random, ss = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// the places in a car: its seats, and under the straps (one side of each stretch between the
// doors, so that there is a way through)
function spotsOf(model, kind) {
  if (model.spots) return model.spots;
  // (a little away from the partition at the end of a bench)
  const D = model.def, by = (s, d) => D.seats.some((q) => q !== s && Math.abs(q.z - s.z) < 0.1 && Math.abs(q.x - s.x - d * 0.5) < 0.2), off = (s) => (kind === 'bus' || Math.abs(Math.cos(s.a)) < 0.5 ? 0 : (by(s, 1) ? 0.07 : 0) - (by(s, -1) ? 0.07 : 0));
  const out = D.seats.map((s) => ({ x: s.x + off(s), z: s.z, y: s.y ?? D.floor, h: s.h, a: s.a, seat: s }));
  if (kind !== 'bus') {
    const tram = kind === 'tram', zb = tram ? 0.52 : 0.55, step = tram ? 0.46 : 0.42, x0 = tram ? D.x0 + 0.5 : D.x0 + 0.5, hang = tram ? 1.57 : 1.61;
    const xs = [D.x0 + 0.3, ...[...D.doors].sort((a, b) => a.x0 - b.x0).flatMap((d) => [d.x0 - 0.35, d.x1 + 0.35]), D.x1 - 0.6];
    for (let k = 0; k < xs.length; k += 2) { const sd = (k / 2) % 2 ? 1 : -1, n = Math.floor((xs[k + 1] - xs[k]) / (step * 2)); for (let i = 0; i < Math.min(n, 3); i++) { const x = x0 + Math.round((xs[k] + (xs[k + 1] - xs[k]) * (i + 0.5) / n - x0) / step) * step; out.push({ x, z: sd * (zb - 0.2), y: D.floor, h: 0, a: sd > 0 ? 0 : Math.PI, strap: hang, seat: null }); } }
  }
  return (model.spots = out);
}

export class Riders {
  constructor(P) { this.P = P; this.g = P.g; this.list = []; this.cars = new Map(); this.homes = new Map(); this.planT = 0; this.stairT = 4; this.st = null; }
  busy(h = this.P.E.hour) { const i = Math.floor(h) % 24, f = h - Math.floor(h); return BUSY[i] * (1 - f) + BUSY[(i + 1) % 24] * f; }

  // ---- somebody new
  add(x, y, z, yaw, below) {
    const P = this.P, p = P.make(null, x, z, null, null, { rain: 0 });
    p.x = x; p.y = y; p.z = z; p.yaw = p.yawT = yaw; p.ev = this; p.st = 'act'; p.inside = true; p.ug = below; p.vp = 1.15 + rnd() * 0.3; p.kt.umb = p.k.umb = 0; p.kt.walk = p.k.walk = 0;
    const r = { p, mode: 'stand', v: null, c: null, lx: 0, lz: 0, a: 0, spot: null, home: null, path: null, pi: 0, then: null, t: 0, stuck: 0, push: 0, tel: 5 + rnd() * 40, id: p.id }; this.list.push(r); return r;
  }
  drop(r) { this.free(r); r.dead = true; if (!r.p.gone && r.p.ev === this && r.p.id === r.id) this.P.remove(r.p); }
  clear() { for (const r of this.list) this.drop(r); this.list.length = 0; for (const [, C] of this.cars) { C.by.clear(); C.fresh = true; } for (const [, H] of this.homes) { H.ppl.length = 0; H.fresh = true; for (const s of H.spots) s.by = null; } }
  free(r) { if (r.spot) { if (r.c) { const C = this.cars.get(r.c); if (C && C.by.get(r.spot) === r) C.by.delete(r.spot); } else { if (r.spot.by === r) r.spot.by = null; if (r.spot.seat && r.spot.seat.npc === r.p) r.spot.seat.npc = null; } r.spot = null; } if (r.home) { const i = r.home.ppl.indexOf(r); if (i >= 0) r.home.ppl.splice(i, 1); r.home = null; } }
  // back among the people of the street, where they stand
  release(r) { const p = r.p; this.free(r); r.dead = true; p.ev = null; p.ug = p.inside = false; p.kt.strap = p.kt.sit = 0; p.goal = this.P.newGoal(p.x, p.z); p.st = 'walk'; }
  phone(r, dt) { const p = r.p; if ((r.tel -= dt) > 0) return; const on = p.kt.phone > 0.5; p.kt.phone = on ? 0 : 1; r.tel = on ? 10 + rnd() * 30 : 15 + rnd() * 50; }

  // ---------------------------------------------------------------- the cars
  // which cars are near enough to have people in them, and how many
  plan() {
    const g = this.g, T = g.transit, M = g.metro, cam = this.P.camPos(), deep = M && M.deep, L = [], ride = T && T.ride && T.ride.v; if (!T) return;
    const at = M && (M.st || (M.room && M.room.st)), line = ride && ride.route.kind === 'metro' ? ride.route.lineId : at ? at.line.id : null;
    for (const v of T.vehicles) {
      if (!v.head || v.route.freight || !v.cars[0].model.pax) continue; const metro = v.route.kind === 'metro'; if (metro ? !(M.seen && v.route.lineId === line) : deep) continue;
      for (const c of v.cars) { if (!c.has || !c.model.pax) continue; const d = Math.hypot(c.x - cam.x, c.z - cam.z); if (d < (this.cars.has(c) ? OUT : NEAR) + c.len * 0.4) L.push([d, v, c]); }
    }
    L.sort((a, b) => a[0] - b[0]); L.length = Math.min(L.length, MAX_CARS); const keep = new Set(L.map((q) => q[2]));
    for (const [c, C] of this.cars) if (!keep.has(c)) { for (const r of this.list) if (r.c === c) this.drop(r); this.cars.delete(c); void C; }
    let left = line !== null ? BELOW : STREET; const b = this.busy();
    for (const [, v, c] of L) {
      let C = this.cars.get(c); if (!C) this.cars.set(c, (C = { v, c, by: new Map(), or: c.orient, want: 0, fresh: true, k: 0.6 + rnd() * 0.75 }));
      const S = spotsOf(c.model, v.route.kind), n = Math.min(v.route.kind === 'bus' ? 9 : v.route.kind === 'tram' ? 13 : 17, Math.round(S.length * 0.5 * b * C.k + 0.6)); C.want = Math.min(n, left); left -= C.want;
    }
  }
  taken(c, s) { const C = this.cars.get(c); if (C) for (const [q] of C.by) if (q.seat === s) return true; return false; }
  spot(C, stand) {
    const S = spotsOf(C.c.model, C.v.route.kind), pl = this.g.transit.ride && this.g.transit.ride.c === C.c ? this.g.player.pos : null; let b = null, bs = 1e9;
    for (const s of S) { if (C.by.has(s)) continue; let w = rnd() + (s.seat ? (s.seat.prio ? 0.35 : 0) : stand ? -0.1 : 0.75); for (const [q] of C.by) if (q.seat && s.seat && Math.abs(q.x - s.x) < 0.6 && q.z * s.z > 0) w += 0.4; if (pl) { _v.set(s.x, s.y, s.z).applyMatrix4(C.c.m); if (Math.hypot(_v.x - pl.x, _v.z - pl.z) < 0.75) continue; } if (w < bs) { bs = w; b = s; } }
    return b;
  }
  // somebody who has been in the car all along
  fill(C) {
    const s = this.spot(C, rnd() < 0.3); if (!s) return false; const c = C.c; _v.set(s.x, s.y, s.z).applyMatrix4(c.m);
    const r = this.add(_v.x, _v.y, _v.z, c.yaw + s.a, C.v.route.kind === 'metro'); r.v = C.v; r.c = c; r.spot = s; C.by.set(s, r); this.settle(r, true); r.p.kt.phone = r.p.k.phone = rnd() < 0.42 ? 1 : 0; return true;
  }
  settle(r, now) {
    const s = r.spot, p = r.p; r.mode = 'ride'; r.a = s.a; r.path = null; p.v = 0; p.seat = s.h; const z = s.seat ? 0.02 : 0, x1 = s.x + Math.sin(s.a) * z, z1 = s.z + Math.cos(s.a) * z;
    r.sh = now ? null : { x0: r.lx, z0: r.lz, x1, z1, t: 0, T: s.seat ? 0.95 : 0.4 }; if (now) { r.lx = x1; r.lz = z1; }
    p.kt.sit = s.seat ? 1 : 0; p.kt.strap = s.seat ? 0 : 1; p.strapS = rnd() < 0.5 ? 1 : 0; p.strapY = (s.strap || 1.6) / p.sc - p.L.lift; if (!s.seat && p.kt.phone) p.strapS = 0; if (now) { p.k.sit = p.kt.sit; p.k.strap = p.kt.strap; }
  }
  // the open side of a car: -1, 1, or 0 while the doors are shut
  side(c, v) { return v.state === 'dwell' && v.door > 0.88 && !v.closing ? (c.openL > 0.5 ? -1 : c.openR > 0.5 ? 1 : 0) : 0; }
  doorsOf(c, sd) { return c.model.def.doors.filter((d) => !(d.left && sd > 0)); }
  toLocal(r, c) { _mi.copy(c.m).invert(); _v.set(r.p.x, r.p.y, r.p.z).applyMatrix4(_mi); r.lx = _v.x; r.lz = _v.z; }
  out(c, x, z, y = 0) { _v.set(x, y, z).applyMatrix4(c.m); return [_v.x, _v.z, _v.y]; }

  // a car at a stop with its doors open: who gets off, who gets on
  stop(C) {
    const { v, c } = C, sd = this.side(c, v); if (!sd) { if (v.state !== 'dwell') C.done = false; return; } if (C.done) return; C.done = true;
    const kind = v.route.kind, home = this.homeOf(v, sd), D = c.model.def, doors = this.doorsOf(c, sd); if (!doors.length) return;
    const end = !v.route.closed && v.next === 0; const inC = this.list.filter((r) => r.c === c && r.mode === 'ride' && !r.sh);
    if (home || kind === 'bus') for (const r of inC) if (end || rnd() < (kind === 'metro' ? 0.34 : 0.22)) { let d = doors[0]; for (const q of doors) if (Math.abs((q.x0 + q.x1) / 2 - r.lx) < Math.abs((d.x0 + d.x1) / 2 - r.lx)) d = q; r.off = { d, sd, home, t: rnd() * 2.6 }; }
    if (!home) return;
    // (the free places are for those who wait, the nearest door first)
    let room = Math.max(2, C.want + 3 - inC.filter((r) => !r.off).length);
    for (const w of [...home.ppl]) {
      if (room <= 0) break; if ((w.mode !== 'wait' && w.mode !== 'bench') || w.on || rnd() < 0.06) continue; let d = null, bd = 9; for (const q of doors) { const [x, z] = this.out(c, (q.x0 + q.x1) / 2, sd * (D.half + 0.6)), e = Math.hypot(x - w.p.x, z - w.p.z); if (e < bd) { bd = e; d = q; } } if (!d) continue;
      const s = this.spot(C, rnd() < 0.45); if (!s) break; w.on = { C, s, d, sd, t: 0.6 + rnd() * 1.6 }; C.by.set(s, w); room--;
    }
  }
  homeOf(v, sd) {
    const st = v.atStop && v.atStop.st; if (!st) return null; void sd; const c = v.cars[0];
    if (v.route.kind === 'metro') { if (!this.st || this.st !== st) return null; const z = st.F0.local(c.x, c.z)[1]; return this.homes.get('m' + (z > 0 ? 1 : 0)); }
    if (v.route.kind === 'tram') { let b = null, bd = 30; for (const [, H] of this.homes) if (H.tram && H.pl.st === st) { const d = Math.hypot(H.x - c.x, H.z - c.z); if (d < bd) { bd = d; b = H; } } return b; }
    return null;
  }

  // ---------------------------------------------------------------- the platforms
  platforms(dt) {
    const g = this.g, M = g.metro, cam = this.P.camPos(), b = this.busy(), st = M ? M.st : null;
    if (st !== this.st) { for (const k of ['m0', 'm1']) this.close(k); this.st = st; if (st) for (const i of [0, 1]) this.homes.set('m' + i, this.below(st, i ? 1 : -1, i)); }
    if (g.city.tram) for (let i = 0; i < g.city.tram.plats.length; i++) {
      const q = g.city.tram.plats[i], k = 't' + i, c = q._c || (q._c = this.island(q)), d = Math.hypot(c.x - cam.x, c.z - cam.z), H = this.homes.get(k), on = !(M && M.deep) && d < (H ? 74 : 62); if (on && !H) this.homes.set(k, { ...c, ppl: [], fresh: true, k: 0.4 + rnd() * 0.9 }); else if (!on && H) this.close(k);
    }
    for (const [, H] of this.homes) {
      H.want = Math.round(H.tram ? 5.4 * b * H.k + 0.3 : 13 * b * H.k + 0.7);
      if (H.fresh) { for (let i = 0; i < 2; i++) if (H.ppl.length >= H.want || !this.wait(H)) { H.fresh = false; break; } continue; }
      H.t = (H.t ?? 3) - dt; if (H.t > 0 || H.ppl.length >= H.want) continue; H.t = (H.tram ? 9 : 4) / Math.max(0.25, b) * (0.6 + rnd() * 0.9); if (H.tram) this.stepOn(H); else this.come(H);
    }
  }
  close(k) { const H = this.homes.get(k); if (!H) return; for (const r of [...H.ppl]) if (!r.c) this.drop(r); if (!H.tram) for (const r of this.list) if (r.way && !r.c) this.drop(r); this.homes.delete(k); }
  // a platform of the underground: places beside the doors, and on the seats
  below(st, sd, i) {
    const F = st.F0, y = st.yc + YP, spots = [], col = this.P.col, cam = col.under; col.under = true;
    for (const u of DOOR_U) for (const o of [-1.05, 1.05]) for (const v of Math.abs(u) > 16 ? [3.12, 2.45] : [3.12]) { const a = u + o * (v < 3 ? 1.1 : 1) + (rnd() - 0.5) * 0.16, x = F.wx(a, sd * v), z = F.wz(a, sd * v); if (col.penetration({ x, z }, y, 1.6, 0.26, 0.3) < 0.02 && Math.abs(col.groundAt(x, z, y + 0.4) - y) < 0.1) spots.push({ x, z, y, yaw: this.face(x, z, F.wx(a, sd * 6), F.wz(a, sd * 6)), row: v < 3 ? 1 : 0, by: null, u: a }); }
    col.under = cam; const B = this.g.metro.built.get('s' + st.id); for (const s of (B && B.seats) || []) if (s.y < st.yc - 2) { const v = F.local(s.cx + Math.sin(s.yaw) * 0.4, s.cz + Math.cos(s.yaw) * 0.4)[1]; if (v * sd > 0) spots.push({ x: s.cx, z: s.cz, y: s.y, yaw: s.yaw, seat: s, row: 0.5, by: null, u: F.local(s.cx, s.cz)[0] }); }
    return { st, sd, i, x: st.x, z: st.z, y, spots, ppl: [], fresh: true, k: 0.6 + rnd() * 0.7 };
  }
  face(x, z, tx, tz) { return Math.atan2(tx - x, tz - z); }
  // a platform of the tram in the street
  island(pl) {
    const r = pl.line, sd = pl.side * (r.axis === 'x' ? -1 : 1), m = pl.end && pl.ramp < 0 && pl.a1 - pl.a0 > 30 ? pl.a1 - 11 : (pl.a0 + pl.a1) / 2, W = (t, o) => (r.axis === 'x' ? [t, r.c + sd * o] : [r.c + sd * o, t]), [x, z] = W(m, 3.7), y = this.P.city.terrain.s(x, z) + TR.ph, spots = [];
    for (let k = -4; k <= 4; k++) { const t = m + k * 1.12, o = k % 2 ? 3.85 : 3.62; if (k > 0 && k < 3) continue; const [a, b] = W(t, o), [c, d] = W(t, 0); spots.push({ x: a, z: b, y, yaw: this.face(a, b, c, d), row: 0, by: null }); }
    for (const q of [-0.42, 0.42]) { const [a, b] = W(m + 1.9 + q, TR.p1 - 0.4), [c, d] = W(m + 1.9 + q, 0); spots.push({ x: a, z: b, y, yaw: this.face(a, b, c, d), seat: { h: 0.45 }, row: 0.3, by: null }); }
    const e = pl.ramp > 0 ? pl.a1 : pl.a0, foot = W(e + pl.ramp * 0.5, 3.7), head = W(e - pl.ramp * 2.4, 3.7); return { tram: true, pl, x, z, y, spots, foot, head };
  }
  place(H) { let b = null, bs = 1e9; for (const s of H.spots) { if (s.by || (s.seat && s.seat.npc)) continue; const w = rnd() + s.row * 0.7; if (w < bs) { bs = w; b = s; } } return b; }
  wait(H) {
    const s = this.place(H); if (!s) return false; const r = this.add(s.x, s.y, s.z, s.yaw + (rnd() - 0.5) * 0.5, !H.tram); if (H.tram) r.p.inside = false; r.home = H; H.ppl.push(r); this.stand(r, s, true); r.p.kt.phone = r.p.k.phone = rnd() < 0.4 ? 1 : 0; return true;
  }
  // at their place on the platform
  stand(r, s, now) { const p = r.p; r.spot = s; s.by = r; r.path = null; r.way = null; r.pushy = false; p.v = 0; p.yawT = s.yaw + (s.seat ? 0 : (rnd() - 0.5) * 0.7); if (s.seat) { r.mode = 'bench'; s.seat.npc = p; p.seat = s.seat.h; p.kt.sit = 1; r.sh = now ? null : { x0: p.x, z0: p.z, x1: s.x, z1: s.z, t: 0, T: 0.95 }; if (now) { p.k.sit = 1; p.yaw = p.yawT; } } else r.mode = 'wait'; }
  // the way between the street and a platform: [x, z] from the pavement at entrance e to the foot of the stairs
  way(e, sd) {
    const F = e.st.F0 || e.st.F, E = e.F, s = e.end ? 1 : -1, W = (u, v) => [F.wx(u, v), F.wz(u, v)], o = (rnd() - 0.5) * 0.9, w = [], n = 2 + Math.floor(rnd() * 3), vl = GATES.v0 + (n + 0.5) * GATES.pitch; w.push([E.wx(-1.9, 0), E.wz(-1.9, 0)], [E.wx(0.3, o * 0.5), E.wz(0.3, o * 0.5)], [E.wx(e.S.len + 1.1, o * 0.5), E.wz(e.S.len + 1.1, o * 0.5)]);
    let [cu, cv] = F.local(E.wx(e.S.len + 1.3, 0), E.wz(e.S.len + 1.3, 0)); for (let k = 0; k < e.ways.length; k++) { const b = e.ways[k], nx = e.ways[k + 1], al = nx ? b[2] - b[0] > b[3] - b[1] : b[0] >= G.CU - 0.2 || b[2] <= -G.CU + 0.2; if (nx) { const q = [(nx[0] + nx[2]) / 2, (nx[1] + nx[3]) / 2]; if (al) { cv = (b[1] + b[3]) / 2; cu = Math.min(b[2] - 1.6, Math.max(b[0] + 1.6, q[0])); } else { cu = (b[0] + b[2]) / 2; cv = Math.min(b[3] - 1.6, Math.max(b[1] + 1.6, q[1])); } } else if (al) { cv = (b[1] + b[3]) / 2; cu = s * 28.5; } else { cu = (b[0] + b[2]) / 2; cv = Math.sign(b[1] + b[3]) * 5.8; } w.push(W(cu + o * 0.6, cv + o * 0.6)); }
    w.gate = w.length; w.push(W(s * 19.6, vl), W(s * 15, vl), W(s * 13.8, s * 0.72), W(s * 3, s * 0.72), W(s * 2.5, sd * 2.55)); return w;
  }
  entrance(st) { const L = st.ent.filter((e) => this.g.metro.built.has('e' + e.id)); return L.length ? L[Math.floor(rnd() * L.length)] : null; }
  // where on that way somebody can start without being seen to appear
  unseen(w, st, e) {
    const cam = this.P.camPos(), yOf = (k) => (k === 0 ? e.gy : k < w.length - 2 ? (k === 1 ? e.gy : st.yc) : st.yc + YP);
    for (let k = w.length - 4; k >= 2; k--) { const [x, z] = w[k], y = yOf(k), d = Math.hypot(x - cam.x, z - cam.z), lev = Math.abs(cam.y - 1.5 - y) > 2.4; if (d < (lev ? 5 : 13)) continue; if (lev && d > 9 || !this.P.inView(x, y + 0.9, z, 1.2)) return [k, y]; }
    return null;
  }
  // down from the street to the platform
  come(H) {
    const s = this.place(H), e = s && this.entrance(H.st); if (!e) return; const w = this.way(e, H.sd), q = this.unseen(w, H.st, e); if (!q) return; const [k, y] = q, r = this.add(w[k][0], y, w[k][1], this.face(...w[k], ...w[k + 1]), true); r.home = H; H.ppl.push(r); r.spot = s; s.by = r; r.way = e;
    this.go(r, [...w.slice(k + 1), [s.x + (s.seat ? Math.sin(s.yaw) * 0.55 : 0), s.z + (s.seat ? Math.cos(s.yaw) * 0.55 : 0)]], () => this.stand(r, s, false));
  }
  // up from the platform to the street
  leave(r, H) {
    const e = this.entrance(H.st), p = r.p; if (!e) { this.gone(r); return; } r.way = e; const w = this.way(e, H.sd).reverse(), F = H.st.F0, [u] = F.local(p.x, p.z); this.go(r, [[F.wx(u, H.sd * 2.6), F.wz(u, H.sd * 2.6)], ...w], () => { this.release(r); this.P.exitTo(p); });
  }
  // off the tram's platform: down the ramp and over the crossing when it is green
  cross(r, H) { const p = r.p; p.inside = false; this.go(r, [H.head, H.foot], () => { r.mode = 'kerb'; r.t = 0; r.x = this.crossing(p); p.kt.walk = 0; if (r.x) { const n = r.x.sd; p.yawT = Math.atan2(-n.nx, -n.nz); } }); }
  crossing(p) {
    const nav = this.P.nav, L = []; for (const { sd } of this.P.near) { if (!sd || sd.dead || !sd.ready || !sd.nl) continue; const rx = p.x - sd.ax, rz = p.z - sd.az, s = rx * sd.tx + rz * sd.tz, l = rx * sd.nx + rz * sd.nz; for (const x of sd.xs) if (x.kind === 'zebra' && Math.abs(s - x.s) < 4.5 && l < x.fromL && l > x.fromL - x.D) { const to = nav.ready(x.to, x.toK); if (to && to.nl) L.push({ sd, x, to, s, l }); } }
    return L.length ? L[Math.floor(rnd() * L.length)] : null;
  }
  kerb(r, dt) {
    const p = r.p, q = r.x, P = this.P; p.v = 0; r.t += dt; if (!q || q.sd.dead || r.t > 150) { if (!P.inView(p.x, p.y + 1, p.z, 1.2) || r.t > 170) this.gone(r); else if (r.t > 3 && !q) { r.t = 0; r.x = this.crossing(p); } return; }
    if (r.t < 0.7 || !P.nav.crossOK(q.sd, q.x, (q.l - q.x.fromL + q.x.D) / p.vp)) return; const { sd, x, to, s, l } = q; this.release(r); let b = x.lanes[0]; for (const n of x.lanes) if (Math.abs(x.s + n.u - s) < Math.abs(x.s + b.u - s)) b = n;
    p.sd = sd; sd.use++; p.xg = x; x.users++; x.blkFrom = null; p.xl = b; p.xs0 = s; p.xl0 = x.fromL; p.xp = x.fromL - l; p.xTo = to; p.st = 'xing'; p.wait = 0; p.stuck = 0; p.xWait = 0;
  }
  // on to the tram's platform: somebody who is just crossing the road there
  stepOn(H) {
    const s = this.place(H), P = this.P; if (!s) return; const [fx, fz] = H.foot; for (const p of P.people) {
      if (p.st !== 'xing' || p.grp || p.hit || p.ev || p.gone || Math.hypot(p.x - fx, p.z - fz) > 2.6) continue; if (p.xg) p.xg.users = Math.max(0, p.xg.users - 1); p.xg = null; if (p.sd) p.sd.use = Math.max(0, p.sd.use - 1); p.sd = null; p.ev = this; p.st = 'act'; p.ug = false; p.onRoad = false;
      const r = { p, mode: 'walk', v: null, c: null, lx: 0, lz: 0, a: 0, spot: s, home: H, path: null, pi: 0, then: null, t: 0, stuck: 0, push: 0, tel: 5 + rnd() * 30, id: p.id }; this.list.push(r); H.ppl.push(r); s.by = r; this.go(r, [H.head, [s.x + (s.seat ? Math.sin(s.yaw) * 0.5 : 0), s.z + (s.seat ? Math.cos(s.yaw) * 0.5 : 0)]], () => this.stand(r, s, false)); return;
    }
    // (nobody about: one who was there already, as long as nobody looks)
    if (!P.inView(H.x, H.y + 1, H.z, 6)) this.wait(H);
  }
  gone(r) { const p = r.p; if (p.dist > 38 || !this.P.inView(p.x, p.y + 1, p.z, 1.2)) this.drop(r); else { r.mode = 'stand'; p.v = 0; r.t = 6; } }

  // people on the stairs of the entrances one passes in the street
  stairs(dt) {
    const M = this.g.metro; if (!M || M.deep || (this.stairT -= dt) > 0) return; this.stairT = (5 + rnd() * 8) / Math.max(0.3, this.busy()); const P = this.P, cam = P.camPos(), L = M.M.entrances.filter((e) => e.live && Math.hypot(e.x - cam.x, e.z - cam.z) < 46); if (!L.length) return; const e = L[Math.floor(rnd() * L.length)], w = this.way(e, 1), y = e.st.yc;
    if (rnd() < 0.5) { if (M.eye && M.eye.e === e) return; const r = this.add(w[2][0], y, w[2][1], this.face(...w[2], ...w[1]), true); r.way = e; this.go(r, [w[1], w[0]], () => { this.release(r); P.exitTo(r.p); }); return; }
    let b = null, bd = 16; for (const p of P.people) { if (p.st !== 'walk' || p.grp || p.hit || p.goStop || p.ev || p.room || p.L.umbrella || Math.abs(p.y - e.gy) > 0.8) continue; const d = Math.hypot(p.x - w[0][0], p.z - w[0][1]); if (d < bd && P.lineClear(p.x, p.y, p.z, w[0][0], w[0][1]) !== null) { bd = d; b = p; } } if (!b) return;
    if (b.sd) b.sd.use = Math.max(0, b.sd.use - 1); b.sd = null; b.ev = this; b.st = 'act'; b.kt.phone = 0; const r = { p: b, mode: 'walk', v: null, c: null, lx: 0, lz: 0, a: 0, spot: null, home: null, path: null, pi: 0, then: null, t: 0, stuck: 0, push: 0, tel: 60, way: e, id: b.id }; this.list.push(r); this.go(r, [w[0], w[1], w[2]], () => this.drop(r));
  }

  // ---------------------------------------------------------------- moving
  go(r, path, then) { r.path = path; r.pi = 0; r.then = then; r.mode = 'walk'; r.stuck = r.push = 0; r.sh = null; const K = r.p.kt; K.sit = K.strap = 0; if (K.phone && rnd() < 0.75) K.phone = 0; }
  // along the path, in the car's frame (c) or in the street's
  walk(r, dt, c) {
    const p = r.p, P = this.P, q = r.path && r.path[r.pi]; if (!q) { const f = r.then; r.then = r.path = null; p.v = 0; if (f) f(); else r.mode = 'stand'; return; }
    const x = c ? r.lx : p.x, z = c ? r.lz : p.z, dx = q[0] - x, dz = q[1] - z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz) + (c ? c.yaw : 0), last = r.pi === r.path.length - 1;
    if (r.push > 0) r.push -= dt; const free = d < 0.05 || r.push > 0 ? 9 : P.ahead(p, Math.sin(a), Math.cos(a), 0.95, c ? 0.2 : 0.3), stop = c ? 0.42 : 0.62; let vT = c ? Math.min(0.95, p.vp) : p.vp; if (last) vT = Math.min(vT, d * 2.2 + 0.25); if (free < stop) vT = 0; else if (free < 0.95) vT *= 0.55; if (r.push > 0) vT = Math.min(vT, 0.7);
    r.stuck = vT === 0 ? r.stuck + dt : 0; if (r.stuck > (c ? 0.35 : 0.9)) { r.stuck = 0; r.push = 1.1; } p.v += clamp(vT - p.v, -3.5 * dt, 1.7 * dt); const s = p.v * dt; p.yawT = d > 0.1 ? a : p.yawT;
    let nx, nz; if (d <= s + 0.02) { nx = q[0]; nz = q[1]; r.pi++; } else { nx = x + dx / d * s; nz = z + dz / d * s; }
    if (c) { r.lx = nx; r.lz = nz; } else { p.x = nx; p.z = nz; const M = this.g.metro, y0 = this.P.col.under, below = !!(M && M.M.roomAt(p.x, p.y + 0.15, p.z)); p.ug = below; if (r.way) p.inside = below; P.col.under = below; const g = P.col.groundAt(p.x, p.z, p.y + 0.5); P.col.under = y0; if (g > p.y - 0.9) p.y += (g - p.y) * Math.min(1, dt * 14); }
    p.vx = Math.sin(a) * p.v; p.vz = Math.cos(a) * p.v;
  }
  // in a car: where it is now
  carry(r) { const c = r.c, p = r.p, y = r.spot && r.mode === 'ride' ? r.spot.y : c.model.def.floor; _v.set(r.lx, y, r.lz).applyMatrix4(c.m); const dy = wrapA(c.yaw - (r.cy ?? c.yaw)); r.cy = c.yaw; p.x = _v.x; p.y = _v.y; p.z = _v.z; p.yaw = wrapA(p.yaw + dy); p.yawT = wrapA(p.yawT + dy); }
  aboard(r, dt) {
    const p = r.p, c = r.c, D = c.model.def, C = this.cars.get(c); if (!C) { this.drop(r); return; }
    if (r.mode === 'ride') {
      p.v = 0; p.yawT = c.yaw + r.a; if (r.sh) { const h = r.sh; h.t += dt; const k = ss(h.t / h.T); r.lx = h.x0 + (h.x1 - h.x0) * k; r.lz = h.z0 + (h.z1 - h.z0) * k; if (h.t >= h.T) r.sh = null; } else this.phone(r, dt);
      const o = r.off; if (o && (o.t -= dt) <= 0) {
        if (!this.side(c, r.v)) { r.off = null; } else {
          // up, along the car, out through the door
          const xd = (o.d.x0 + o.d.x1) / 2 + (rnd() - 0.5) * 0.4, s = r.spot, zf = s.seat ? s.z + Math.cos(s.a) * 0.55 : r.lz; C.by.delete(s); r.spot = null; r.off = null; r.exit = o; this.go(r, [[r.lx + Math.sin(s.a) * 0.2, clamp(zf, -0.45, 0.45)], [xd, 0], [xd, o.sd * (D.inner - 0.3)], [xd, o.sd * (D.half + 0.62)]], () => this.alight(r));
        }
      }
    } else { // (the doors shut before they were through: back to a place)
      if (r.exit && !this.side(c, r.v) && Math.abs(r.lz) < D.inner && r.v.door < 0.5) { r.exit = null; const s = this.spot(C, false); if (!s) { this.drop(r); return; } r.spot = s; C.by.set(s, r); this.toSpot(r, s); }
      if (r.path || r.then) this.walk(r, dt, c); if (r.dead || r.c !== c) return;
    }
    this.carry(r);
  }
  toSpot(r, s) { const f = s.seat ? 0.45 : 0; this.go(r, [[s.x, clamp(r.lz, -0.12, 0.12)], [s.x + Math.sin(s.a) * f, s.z + Math.cos(s.a) * f]], () => this.settle(r, false)); }
  alight(r) {
    const o = r.exit, p = r.p, v = r.v; this.carry(r); r.c = r.v = r.exit = null; r.cy = undefined; const H = o.home && [...this.homes.values()].includes(o.home) ? o.home : null; if (H && !H.tram) { p.inside = true; this.leave(r, H); return; } if (H) { this.cross(r, H); return; }
    // off the bus: the pavement is right there
    void v; this.release(r); this.P.exitTo(p);
  }
  // getting on: beside the door until those who get off are out, then in
  board(r, dt) {
    const o = r.on, { C, d, sd, s } = o, c = C.c, p = r.p, D = c.model.def, xd = (d.x0 + d.x1) / 2, live = this.cars.get(c) === C && this.side(c, C.v), quit = () => { if (C.by.get(s) === r) C.by.delete(s); r.on = null; };
    if (!live) { quit(); const q = r.spot; if (r.mode === 'walk' && q) this.go(r, [[q.x, q.z]], () => this.stand(r, q, false)); return false; }
    if ((o.t -= dt) > 0) return false;
    if (!o.k) { o.k = 1; const side = Math.sign((this.toLocal(r, c), r.lx - xd)) || 1; if (r.mode === 'bench') r.spot.seat.npc = null; const [x, z] = this.out(c, xd + side * (d.x1 - d.x0) * 0.72, sd * (D.half + 0.7)); this.go(r, [[x, z]], () => { r.mode = 'door'; }); return true; }
    if (r.mode === 'door') {
      p.v = 0; p.yawT = this.face(p.x, p.z, ...this.out(c, xd, 0)); o.w = (o.w || 0) + dt; if (o.w < 4.5) for (const q of this.list) if (q.c === c && (q.off || q.exit) && ((q.off || q.exit).d === d)) return true;
      for (const q of this.list) if (q !== r && q.c === c && q.inT > 0 && q.inD === d) return true;
      const spot = r.spot; if (spot) spot.by = null; if (r.home) { const i = r.home.ppl.indexOf(r); if (i >= 0) r.home.ppl.splice(i, 1); } r.home = null; r.on = null; this.toLocal(r, c); r.v = C.v; r.c = c; r.cy = c.yaw; r.spot = s; r.inT = 0.9; r.inD = d; p.inside = true; const f = s.seat ? 0.45 : 0;
      this.go(r, [[xd, sd * (D.half + 0.1)], [xd, sd * (D.inner - 0.6)], [xd + (s.x - xd) * 0.2, 0], [s.x, 0], [s.x + Math.sin(s.a) * f, s.z + Math.cos(s.a) * f]], () => this.settle(r, false)); return true;
    }
    return true;
  }

  // after the people of the street have moved
  update(dt) {
    const P = this.P, M = this.g.metro; if (M && !M.guests) M.guests = (...a) => this.guests(...a); if ((this.planT -= dt) <= 0) { this.planT = 0.35; this.plan(); }
    this.platforms(dt); this.stairs(dt);
    let mk = 0; for (const [, C] of this.cars) {
      if (C.or !== C.c.orient) { C.or = C.c.orient; for (const r of this.list) if (r.c === C.c) this.drop(r); C.by.clear(); C.fresh = true; }
      if (C.fresh) { while (mk < 2 && C.fresh) { mk++; if (C.by.size >= C.want || !this.fill(C)) C.fresh = false; } } else this.stop(C);
    }
    for (const r of this.list) {
      const p = r.p; if (r.dead) continue; if (p.gone || p.ev !== this || p.id !== r.id) { this.free(r); r.dead = true; continue; }
      if (p.hit) { if (r.c) { p.hit = null; } else continue; } if (p.st !== 'act') p.st = 'act'; if (r.inT > 0) r.inT -= dt;
      if (p.heed > 0 && !r.c) { p.v = 0; continue; }
      if (r.p) r.p.L.aboard = !!r.c; if (r.c) { this.aboard(r, dt); continue; }
      if (r.on) { this.board(r, dt); if (r.dead || r.c) continue; }
      if (r.mode === 'walk') this.walk(r, dt, null);
      else if (r.mode === 'kerb') this.kerb(r, dt);
      else if (r.mode === 'wait') { p.v = 0; this.phone(r, dt); if (r.spot && Math.hypot(p.x - r.spot.x, p.z - r.spot.z) > 0.25 && !r.on) { const s = r.spot; this.go(r, [[s.x, s.z]], () => this.stand(r, s, false)); } }
      else if (r.mode === 'bench') { p.v = 0; const h = r.sh; if (h) { h.t += dt; const k = ss(h.t / h.T); p.x = h.x0 + (h.x1 - h.x0) * k; p.z = h.z0 + (h.z1 - h.z0) * k; if (h.t >= h.T) r.sh = null; } this.phone(r, dt); }
      else if (r.mode === 'stand') { p.v = 0; if ((r.t -= dt) < 0) this.gone(r); }
    }
    if (this.list.some((r) => r.dead)) this.list = this.list.filter((r) => !r.dead);
    this.crowd(); void P;
  }
  // the gate at u, between v0 and v1, opens for them
  guests(st, u, v0, v1) { for (const r of this.list) if (r.way && r.mode === 'walk' && r.way.st === st && Math.abs(r.p.y - st.yc) < 0.8) { const [a, b] = st.F0.local(r.p.x, r.p.z); if (Math.abs(a - u) < 1.7 && b > v0 && b < v1) return true; } return false; }
  // the player among those who stand in the car
  crowd() {
    const R = this.g.transit && this.g.transit.ride, pl = this.g.player; if (!R || pl.seat) return; const P = pl.pos; for (const r of this.list) {
      if (r.c !== R.c || (r.mode === 'ride' && r.spot && r.spot.seat)) continue; const dx = P.x - r.p.x, dz = P.z - r.p.z, d = Math.hypot(dx, dz); if (d > 0.5 || d < 1e-4) continue; _mi.copy(R.c.m).invert(); const k = (0.5 - d) / d; _v.set(P.x + dx * k, P.y, P.z + dz * k).applyMatrix4(_mi); const D = R.c.model.def; if (Math.abs(_v.z) > D.inner - 0.3 || _v.x < D.x0 + 0.3 || _v.x > D.x1 - 0.3) continue; P.x += dx * k; P.z += dz * k;
    }
  }
}
