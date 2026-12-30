// The people inside: a clerk behind the counter of a shop or a bar, customers going from rail to
// rail, guests at the tables. They belong to a room (interiors/manager.js) and are there while it
// stands open near the player; the places come from the room itself (build.js folkPass: B.folk,
// B.nav, B.seats). How many come depends on the place and the hour (crowd.js): they go in from the
// pavement, look about or sit down, eat, drink or dance, and leave through the door again.
import { findPath, walkable } from '../../shop/path.js';
import { makeLook } from './look.js';
import { crowd } from './crowd.js';

const NEAR = 24, MOST = 6;                  // rooms are peopled this close to the player, and so many
const LIQUOR = { bar: 1, club: 1, lounge: 1 };
const SEATED = { restaurant: 1, ramen: 1, teishoku: 1, cafe: 1, izakaya: 1, bar: 1, club: 1, food: 1, lounge: 1, clinic: 1, salon: 1, parlor: 1, classroom: 1 };
const DARK = /^(goth|gothsilver|avantgarde|brutalist)$/, FUN = /^(y2kthrift|fastfashion)$/, OLD = /^(vintagecl|vintage3|denim)$/, ROAD = /^(boxlogo|apecamo|surfscript|triskate|skateshop|jpstreet|resale)$/;
const SERVED = { restaurant: 1, ramen: 1, teishoku: 1, cafe: 1, izakaya: 1, food: 1 };      // where somebody brings the food
const TEND = { clothing: 1, vintage: 1, boutique: 1, store: 1, konbini: 1, minimart: 1 };
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export class Rooms {
  constructor(people, rnd, isOpenAt) { this.P = people; this.rnd = rnd; this.isOpen = isOpenAt; this.map = new Map(); this.t = 0; this.n = 0; }
  // the style the staff of this place wear
  style(v) {
    const id = (v.theme && v.theme.id) || '', k = v.kind, r = this.rnd();
    if (DARK.test(id)) return r < 0.7 ? 'dark' : 'alt'; if (FUN.test(id)) return r < 0.6 ? 'y2k' : 'alt'; if (OLD.test(id)) return r < 0.7 ? 'vintage' : 'casual'; if (ROAD.test(id)) return r < 0.6 ? 'street' : 'skate';
    if (k === 'clothing' || k === 'store') return r < 0.6 ? 'casual' : 'street'; if (k === 'vintage') return 'vintage';
    return k === 'club' ? 'dark' : k === 'boutique' || k === 'lounge' || k === 'office' ? 'business' : r < 0.6 ? 'casual' : 'student';
  }
  // which rooms have people now (twice a second)
  sync(dt) {
    this.t -= dt; if (this.t > 0) return; this.t = 0.5;
    const g = this.P.g, I = g.interiors, pl = g.player; if (!I || !I.open || !pl || !pl.pos) return;
    // (after a jump of the clock, a night's sleep say, other people are there)
    const h = this.P.E ? this.P.E.hour : 14, jump = Math.abs(((h - (this.hour ?? h) + 36) % 24) - 12) > 0.75; if (jump && g.checkout && g.checkout.active) return; this.hour = h; if (jump) this.clear();
    const p = pl.pos, want = [];
    for (const v of I.open) {
      const B = I.built.get(v.id); if (!B || B.failed || !B.nav || v.rt.dark) continue;
      if (!B.folk.length && !(SEATED[v.kind] && B.seats.length)) continue;
      const b = v.box, d = v === I.inside ? -1 : Math.hypot(Math.max(b.x0 - p.x, 0, p.x - b.x1), Math.max(b.z0 - p.z, 0, p.z - b.z1), Math.max(b.y0 - p.y, 0, p.y - b.y1) * 2);
      if (d < (this.map.has(v) ? NEAR + 4 : NEAR)) want.push([d, v, B]);
    }
    want.sort((a, b) => a[0] - b[0]); want.length = Math.min(want.length, MOST);
    const keep = new Set(want.map((w) => w[1]));
    for (const [v, R] of this.map) if (!keep.has(v) || R.B !== I.built.get(v.id)) this.drop(v);
    // (one room at a time, a few people at a time: dressing a dozen takes a moment)
    for (const [d, v, B] of want) if (!this.map.has(v)) { this.fill(v, B); if (d >= 0) break; }
    let k = 0, more = false; for (const [d, v] of want) { const R = this.map.get(v); if (!R) { more = true; continue; } R.d = d; R.top = k++ < 2 ? (v.kind === 'club' ? 20 : 14) : 8; if (R.todo.length) { this.someMore(R, d < 0 ? 5 : 2); more = true; } else this.tend(R); }
    if (more) this.t = 0.1;
  }
  drop(v) { const R = this.map.get(v); if (!R) return; this.map.delete(v); for (const p of [...R.all]) { p.room = null; this.n--; if (!p.gone) this.P.remove(p); } for (const s of R.B.seats) if (s.npc !== 'player') s.npc = null; if (this.T) this.T.clear(R); }
  // the dishes on their tables (shop/guests.js)
  get T() { const c = this.P.g.checkout; return c ? c.guests : null; }
  clear() { for (const v of [...this.map.keys()]) this.drop(v); }
  add(R, x, y, z, yaw, style) {
    const P = this.P, p = P.make(null, x, z); if (style) P.wear(p, makeLook(P.closet, this.rnd, style, { rain: 0 }));
    p.x = x; p.y = y; p.z = z; p.yaw = p.yawT = yaw; p.inside = true; p.room = R; R.all.push(p); this.n++;
    for (const k of ['umb', 'phone', 'carry', 'pockets']) p.kt[k] = p.k[k] = 0;
    if (p.L.umbrella) { const L = makeLook(P.closet, this.rnd, style || 'casual', { rain: 0 }); P.wear(p, L); }
    p.kt.walk = p.k.walk = 0; p.v = 0; p.vp = 0.85 + this.rnd() * 0.2; this.lay(p);
    return p;
  }
  // what they had in their hands is put down
  lay(p) { const L = p.L, q = L.props.filter(([id]) => id !== 'shopper' && id !== 'handbag' && id !== 'board'); if (q.length === L.props.length) return; L.props = q; L.dv = -1; L.carry = 0; p.kt.carry = 0; }
  fill(v, B) {
    const R = { v, B, all: [], staff: [], guests: [], spots: [], floor: [], S: [], todo: [], top: this.map.size < 2 ? (v.kind === 'club' ? 20 : 14) : 8, d: 0, callT: 4 + this.rnd() * 8, upT: 5 };
    this.map.set(v, R);
    for (const f of B.folk) {
      if (f.role === 'clerk') { const p = this.add(R, f.x, f.y, f.z, f.yaw, this.style(v)); p.st = 'work'; p.spot = f; p.noIdle = true; p.kt.till = p.k.till = 1; p.t = 5; R.staff.push(p); }
      else (f.role === 'dance' ? R.floor : R.spots).push({ ...f, by: null });
    }
    if (SERVED[v.kind] && B.till && B.seats.length) { const w = this.waitSpot(B); if (w) { const p = this.add(R, w.x, w.y, w.z, w.yaw, this.style(v)); p.st = 'wait'; p.spot = w; p.t = 5; R.staff.push(p); R.waiter = p; } }
    if (SEATED[v.kind]) R.S = B.seats.filter((s) => s.h > 0.34 && s.h < 0.86 && !/toilet|swing|treadmill|bath/i.test(s.label));
    const [a, b, c] = this.want(R); for (let i = 0; i < Math.max(a, b, c); i++) { if (i < a) R.todo.push('seat'); if (i < b) R.todo.push('shop'); if (i < c) R.todo.push('dance'); }
    this.someMore(R, 4);
  }
  // how many guests now: on the seats, at the shelves, on the dance floor
  want(R) {
    const f = crowd(R.v, this.P.E ? this.P.E.hour : 14); let a = Math.min(R.S.length * 0.72, Math.max(0, R.S.length - 2)) * f, b = R.spots.length * 0.8 * f, c = R.floor.length * 0.95 * f; const n = a + b + c; if (n > R.top) { const k = R.top / n; a *= k; b *= k; c *= k; }
    return [Math.round(a), Math.round(b), Math.round(c)];
  }
  // the next few of those who are there already when the player comes
  someMore(R, n) {
    for (; n > 0 && R.todo.length; n--) {
      const k = R.todo.shift(); if (k === 'seat') { const s = this.freeSeat(R); if (!s) continue; const p = this.add(R, s.cx, s.y, s.cz, s.yaw); R.guests.push(p); s.npc = p; p.seatOf = s; this.sitAt(p, s); p.x = p.sitX; p.z = p.sitZ; p.kt.sit = p.k.sit = 1; this.seated(p, true); continue; }
      const s = this.freeSpot(R, null, k === 'dance' ? R.floor : R.spots); if (!s) continue; const p = this.add(R, s.x, s.y, s.z, s.yaw); R.guests.push(p); this.browse(p, s); p.t *= this.rnd(); if (k === 'dance') p.k.dance = 1;
    }
  }
  // the floor beside a seat (shop/order.js)
  stepOf(R, s) { const c = this.P.g.checkout; return c ? c.order.step(R.B, s) : s.step || null; }
  // a free seat: often beside somebody, not at the player's table
  freeSeat(R) {
    const pl = this.P.g.player, L = R.S.filter((s) => !s.npc && this.stepOf(R, s)), near = (s, q) => Math.hypot(q.cx - s.cx, q.cz - s.cz); if (!L.length) return null; const taken = R.S.filter((s) => s.npc), pair = this.rnd() < 0.55; let best = null, bs = 1e9;
    for (const s of L) { let c = this.rnd() * 1.6; for (const q of taken) { const d = near(s, q); if (d > 1.7) continue; if (q.npc === 'player') c += 4; else if (q.npc.mate || !pair) c += 0.9; else c -= 1.6; } if (pl && Math.hypot(pl.pos.x - s.cx, pl.pos.z - s.cz) < 0.9) c += 9; if (c < bs) { bs = c; best = s; } } return best;
  }
  sitAt(p, s) { const fx = Math.sin(s.yaw), fz = Math.cos(s.yaw); p.sitX = s.cx + fx * 0.02; p.sitZ = s.cz + fz * 0.02; p.seat = s.h; }
  // over to a seat and down on it
  toSeat(p, s) {
    const e = this.stepOf(p.room, s); if (!e) return false; s.npc = p; p.seatOf = s; if (this.go(p, e.x, e.z, (q) => this.settle(q))) return true; s.npc = null; p.seatOf = null; return false;
  }
  settle(p) {
    const s = p.seatOf; if (!s) { p.st = 'duty'; return; } this.lay(p); this.sitAt(p, s); const d = Math.hypot(p.sitX - p.x, p.sitZ - p.z); p.st = 'shift'; p.sh = { x0: p.x, z0: p.z, x1: p.sitX, z1: p.sitZ, T: Math.max(0.9, Math.min(1.7, d * 1.5)), t: 0, next: 'seat' }; p.yawT = s.yaw; p.kt.sit = 1; p.v = 0;
  }
  // on their seat: somebody beside them to talk to, something to eat or drink soon
  seated(p, there = false) {
    const R = p.room, s = p.seatOf, r = this.rnd; p.st = 'sit'; p.t = 1e9; p.stay = there ? 25 + r() * 200 : 100 + r() * 130; p.noIdle = false; p.mate = null; p.there = there; p.late = 0; p.wants = SERVED[R.v.kind] || LIQUOR[R.v.kind] ? (there ? 0.01 : 5 + r() * 6) : 0; if (there && r() < 0.16) p.wants = 0;
    for (const q of R.S) { const m = q.npc; if (q === s || !m || m === 'player' || m.mate || m.st !== 'sit' || Math.hypot(q.cx - s.cx, q.cz - s.cz) > 1.7) continue; p.mate = m; m.mate = p; p.chat = 0.6 + r(); m.chat = -p.chat; m.kt.phone = 0; break; }
    if (!p.mate) { p.chat = 0; if (r() < (p.wants ? 0.35 : 0.6)) p.kt.phone = 1; }
  }
  // up again, and out
  getUp(p) {
    const s = p.seatOf, e = s && this.stepOf(p.room, s); if (!e || this.stood(e.x, e.z, 0.32, p)) return false; this.unmate(p); p.kt.sit = p.kt.eat = p.kt.sip = p.kt.phone = 0; p.chat = 0; const d = Math.hypot(e.x - p.x, e.z - p.z);
    p.st = 'shift'; p.sh = { x0: p.x, z0: p.z, x1: e.x, z1: e.z, T: Math.max(0.9, Math.min(1.7, d * 1.5)), t: 0, next: 'risen' }; return true;
  }
  unmate(p) { const m = p.mate; if (m) { if (m.mate === p) { m.mate = null; m.chat = 0; } p.mate = null; } }
  risen(p) { const s = p.seatOf; if (s && s.npc === p) s.npc = null; p.seatOf = null; p.next = null; if (!this.leaveBy(p)) { p.spot = { x: p.x, z: p.z, yaw: p.yaw }; p.st = 'shop'; p.t = 3; } }
  // where a waiter stands: near the counter with their back to something, off the way in
  waitSpot(B) {
    if (B.wait !== undefined) return B.wait; B.wait = null; const N = B.nav, T = B.till, F = B.v.F, D = B.v.inside || B.v.approach; let bs = 9, best = null, mx = 0, mz = 0; for (const s of B.seats) { mx += s.cx; mz += s.cz; } mx /= B.seats.length; mz /= B.seats.length;
    const dx = T.x - D.x, dz = T.z - D.z, L = dx * dx + dz * dz || 1; for (let j = 0; j < N.nz; j++) for (let i = 0; i < N.nx; i++) {
      if (!N.seen[j * N.nx + i]) continue; const x = N.x0 + (i + 0.5) * N.g, z = N.z0 + (j + 0.5) * N.g, d = Math.hypot(x - T.x, z - T.z); if (d < 0.9 || d > 3.4) continue;
      let free = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const p = i + a, q = j + b; if (p >= 0 && q >= 0 && p < N.nx && q < N.nz && N.seen[q * N.nx + p]) free++; }
      const t = clamp(((x - D.x) * dx + (z - D.z) * dz) / L, 0, 1), w = Math.hypot(D.x + dx * t - x, D.z + dz * t - z); let c = Math.abs(d - 1.4) * 0.8 + free * 0.05 + (w < 0.7 ? (0.7 - w) * 3 : 0); if (Math.hypot(x - D.x, z - D.z) < 1.2) c += 2; if (c >= bs) continue;
      if (B.seats.some((s) => Math.hypot(s.cx - x, s.cz - z) < 0.6 || Math.hypot(s.sx - x, s.sz - z) < 0.4) || B.folk.some((f) => Math.hypot(f.x - x, f.z - z) < 0.65)) continue; bs = c; best = { x, z, y: T.y, yaw: Math.atan2(mx - x, mz - z) };
    } void F; return (B.wait = best);
  }
  // (the player's order goes first: whatever the waiter is doing is done)
  waiter(v) { const R = this.map.get(v), w = R && R.waiter; const T = this.T; if (T && T.job && T.job.W === w) T.end(true); return w && !w.gone ? w : null; }
  // back to where they wait
  back(p) { p.hold = null; p.kt.hold = 0; if (!this.go(p, p.spot.x, p.spot.z, (q) => { q.st = 'wait'; })) p.st = 'wait'; }
  freeSpot(R, not = null, of = not && not.role === 'dance' ? R.floor : R.spots) { const L = of.filter((s) => !s.by && s !== not && !this.stood(s.x, s.z, 0.5)); return L.length ? L[Math.floor(this.rnd() * L.length)] : null; }
  // somebody (or the player) standing at (x, z)
  stood(x, z, r, but = null) {
    const pl = this.P.g.player; if (pl && Math.hypot(pl.pos.x - x, pl.pos.z - z) < r) return true;
    for (const R of this.map.values()) for (const q of R.all) if (q !== but && Math.abs(q.x - x) < r && Math.abs(q.z - z) < r) return true;
    return false;
  }
  browse(p, s) { if (p.spot && p.spot !== s) p.spot.by = null; s.by = p; p.spot = s; if (s.role === 'dance') { p.st = 'dance'; p.v = 0; p.path = null; p.t = 40 + this.rnd() * 90; p.yawT = s.yaw + (this.rnd() - 0.5) * 1.6; p.kt.dance = 1; p.noIdle = true; this.lay(p); return; } p.st = 'shop'; p.v = 0; p.path = null; p.t = 14 + this.rnd() * 30; p.yawT = s.yaw; p.kt.rail = s.rail && s.rail !== 'shoes' && s.rail !== 'acc' ? 1 : 0; p.noIdle = !!p.kt.rail; }
  go(p, x, z, next) { const R = p.room, path = findPath(R.B.nav, p.x, p.z, x, z, p.tries ? (a, b) => this.stood(a, b, 0.45, p) : null); if (!path) return false; p.st = 'aisle'; p.path = path; p.pi = 0; p.next = next; p.kt.rail = p.kt.phone = p.kt.till = p.kt.dance = 0; p.noIdle = true; p.stuck = 0; p.duty = typeof next === 'function'; return true; }
  // on their feet again after somebody ran into them: back to where they were going
  onward(p) {
    const R = p.room, n = p.next; p.v = 0; if (typeof n === 'function') { if (p.path && p.path.length) { const q = p.path[p.path.length - 1]; if (this.go(p, q.x, q.z, n)) return; } p.path = null; p.st = 'aisle'; return; }
    const e = n === 'door' ? R.v.inside : p.spot; if (e && this.go(p, e.x, e.z, n || 'browse')) return; p.st = 'shop'; p.t = 2; if (!p.spot) p.spot = { x: p.x, z: p.z, yaw: p.yaw };
  }
  // somebody from the pavement has come in through the door
  admit(p) {
    const R = this.map.get(p.door); if (!R || p.grp || p.L.umbrella || R.guests.length >= R.top + 1) return false;
    const P = this.P; P.leave(p); if (p.sd) { p.sd.use = Math.max(0, p.sd.use - 1); p.sd = null; }
    p.room = R; p.inside = true; p.tries = 0; R.all.push(p); R.guests.push(p); this.n++; for (const k of ['phone', 'call', 'pockets', 'carry']) p.kt[k] = 0;
    if (!this.place(p)) { this.out(p); return false; }
    return true;
  }
  // somewhere for somebody who has just come in: where there is most room left
  place(p) {
    const R = p.room, [a, b, c] = this.want(R), [s, q, d] = this.count(R), L = [[a - s, 'seat'], [b - q, 'shop'], [c - d, 'dance']].sort((x, y) => y[0] - x[0]);
    for (const [, k] of L) { if (k === 'seat') { const e = R.S.length ? this.freeSeat(R) : null; if (e && this.toSeat(p, e)) return true; continue; } const e = this.freeSpot(R, null, k === 'dance' ? R.floor : R.spots); if (!e) continue; e.by = p; p.spot = e; if (this.go(p, e.x, e.z, 'browse')) return true; e.by = null; p.spot = null; } return false;
  }
  count(R) { let a = 0, b = 0, c = 0; for (const p of R.guests) if (p.next === 'door') continue; else if (p.seatOf) a++; else if (p.spot && p.spot.role === 'dance') c++; else b++; return [a, b, c]; }
  // is somebody on their way out through the door of v
  leaving(v, but) { const I = v.inside, A = v.approach, R = this.map.get(v); if (R) for (const p of R.guests) if (p.next === 'door' && Math.hypot(p.x - I.x, p.z - I.z) < 2) return true; for (const p of this.P.people) if (p !== but && p.door === v && !p.room && p.pi <= 1 && (p.st === 'join' || p.st === 'roam') && Math.hypot(p.x - A.x, p.z - A.z) < 3.5) return true; return false; }
  // no longer of this room
  out(p) { const R = p.room; if (!R) return; for (const k of ['all', 'staff', 'guests']) { const i = R[k].indexOf(p); if (i >= 0) R[k].splice(i, 1); } if (p.spot) p.spot.by = null; if (p.seatOf) { p.seatOf.npc = null; p.seatOf = null; } this.unmate(p); p.spot = null; p.room = null; p.inside = false; p.chat = 0; p.kt.rail = p.kt.till = p.kt.give = p.kt.dance = p.kt.eat = p.kt.sip = 0; this.n--; }
  // the stop on the pavement at the door of v
  doorStop(v) { for (const { sd } of this.P.near) { if (!sd || sd.dead || !sd.ready) continue; for (const st of sd.stops) if (st.v === v && st.kind === 'door') return [sd, st]; } return null; }
  // back out into the street
  leaveBy(p) {
    const R = p.room, v = R.v, D = this.doorStop(v), P = this.P; if (!v.inside || (P.g.story && P.g.story.jobs.door === v)) return false;
    if (p.next === 'door' || !this.go(p, v.inside.x, v.inside.z, 'door')) return false;
    if (p.spot) { p.spot.by = null; p.spot = null; } p.toStop = D; void P; return true;
  }
  through(p) {
    const [sd, st] = p.toStop || [], v = p.room.v, F = v.F, d0 = v.doors[0], dc = (d0.x0 + d0.x1) / 2, P = this.P, nav = P.nav; this.out(p); p.toStop = null; p.next = null; p.noIdle = false;
    // no pavement of theirs at this door (an alley, a landing): out, and on from there
    if (!sd) { p.path = [{ x: F.wx(dc, 0.3), y: v.approach.y, z: F.wz(dc, 0.3), door: v }, { x: v.approach.x, y: v.approach.y, z: v.approach.z }]; p.pi = 0; p.st = 'roam'; p.roamN = 0; p.after = 'side'; p.door = v; return; }
    if (sd.dead || !sd.ready) { p.gone = true; return; }
    p.sd = sd; sd.use++; p.goal = P.newGoal(p.x, p.z); p.goalT = 60; p.vp = 1.2 + this.rnd() * 0.2;
    p.path = [{ x: F.wx(dc, 0.3), y: v.approach.y, z: F.wz(dc, 0.3), door: v }, { x: v.approach.x, y: v.approach.y, z: v.approach.z }, { x: nav.px(sd, st.s, st.l), y: st.y, z: nav.pz(sd, st.s, st.l) }];
    p.pi = 0; p.st = 'join'; p.noIdle = false; p.join = { sd, s: st.s, l: sd.lat[nav.slot(sd, st.l)] }; p.door = v;
  }
  // coming and going, twice a second
  tend(R) {
    if (R.all.length !== R.staff.length + R.guests.length) R.all = [...R.staff, ...R.guests];
    const P = this.P, v = R.v, W = this.want(R), N = this.count(R), D = this.doorStop(v), out = v.inside && v.approach, T = this.T; R.upT -= 0.5; R.callT -= 0.5;
    for (const p of R.guests) {
      if (p.st !== 'sit' || !p.seatOf) continue;
      // hungry: the waiter's turn (at a bar, or with nobody to bring it, it is there when one looks again)
      if (p.wants > 0 && !p.dish && T && R.d < 14 && (p.wants -= 0.5) <= 0) {
        p.wants = 0.3; const free = p.there || !P.inView(p.sitX, p.y + 0.9, p.sitZ, 0.6);
        if (free || (!R.waiter && (p.late += 0.5) > 6)) { const it = T.choose(v, R.B, this.rnd); p.wants = 0; if (it) T.due.push([p, it]); } else if (R.waiter && T.serve(R, p)) p.wants = 0;
      }
      p.stay -= 0.5; if (p.stay > 0) continue; if (R.upT > 0) continue;
      if (N[0] <= W[0] && this.rnd() < 0.55) { p.stay = 25 + this.rnd() * 50; continue; }
      if (out && this.getUp(p)) R.upT = 9 + this.rnd() * 14;
    }
    // fewer at this hour: some go sooner; more: somebody comes in
    if (R.upT <= 0 && N[0] > W[0] + 1) for (const p of R.guests) if (p.st === 'sit' && p.stay > 6) { p.stay = this.rnd() * 4; break; }
    if (R.callT > 0) return; const miss = W[0] - N[0] + W[1] - N[1] + W[2] - N[2]; R.callT = miss > 3 ? 2 + this.rnd() * 3 : 6 + this.rnd() * 9; if (miss > 0) this.call(R, D);
  }
  // somebody who passes the door comes in; with nobody about, one is in the doorway when no one looks
  call(R, D) {
    const P = this.P, v = R.v, A = v.approach; if (!v.inside || !A) return; const free = (p) => p.st === 'walk' && !p.grp && !p.hit && !p.goStop && !p.room && !p.L.umbrella;
    if (D) { const [sd, st] = D; let best = null, bd = 20; for (const p of P.people) { if (p.sd !== sd || !free(p)) continue; const d = Math.abs(p.s - st.s); if (d < bd) { bd = d; best = p; } } if (best) { best.goStop = st; if (bd > 0.6) best.dir = st.s > best.s ? 1 : -1; return; } }
    else if (!v.indoor) { let best = null, bd = 14; for (const p of P.people) { const d = Math.hypot(p.x - A.x, p.z - A.z); if (d < bd && free(p) && Math.abs(p.y - A.y) < 0.6 && P.lineClear(p.x, p.y, p.z, A.x, A.z) !== null) { bd = d; best = p; } } if (best) { P.goInto(best, { v }); return; } }
    // outside a shut door upstairs nobody sees them arrive
    const pl = P.g.player.pos, s = v.rt && v.rt.doors && v.rt.doors[0], shut = v.indoor && s && s.k === 0 && P.g.interiors.inside === v, at = shut ? A : v.inside, y = R.B.seats.length ? R.B.seats[0].y : R.B.folk.length ? R.B.folk[0].y : A.y;
    if (!shut && P.inView(at.x, y + 0.9, at.z, 1) || Math.hypot(pl.x - at.x, pl.z - at.z) < (shut ? 1 : 2)) return;
    if (shut) { const p = P.make(null, A.x, A.z); p.x = A.x; p.z = A.z; p.y = A.y; P.goInto(p, { v }); return; }
    const p = this.add(R, at.x, y, at.z, 0); R.guests.push(p); if (!this.place(p)) P.remove(p);
  }

  // ---- one step of somebody in a room (states: work, shop, aisle)
  step(p, dt) {
    const R = p.room, P = this.P, pl = P.g.player; if (!R) { p.gone = true; return; }
    if (p.st === 'work') {
      p.v = 0; const f = p.spot, dx = pl ? pl.pos.x - p.x : 9, dz = pl ? pl.pos.z - p.z : 9, d = Math.hypot(dx, dz);
      // the clerk turns to whoever stands at the counter
      const a = wrapA(Math.atan2(dx, dz) - f.yaw), near = d < 3.2 && Math.abs(a) < 1.4 && P.g.interiors.inside === R.v;
      p.yawT = f.yaw + (near ? clamp(a, -0.75, 0.75) : 0); if (near) p.lookTo[0] = clamp(wrapA(Math.atan2(dx, dz) - p.yaw), -0.8, 0.8);
      p.kt.give = p.giveT > 0 ? 1 : 0; p.kt.till = near && d < 1.9 ? 0.35 : 1; if (p.giveT > 0) { p.giveT -= dt; p.kt.till = 0; }
      if (p.x !== f.x || p.z !== f.z) { p.x += (f.x - p.x) * Math.min(1, dt * 3); p.z += (f.z - p.z) * Math.min(1, dt * 3); }
      return;
    }
    // a waiter, waiting; or in the middle of something (shop/order.js moves them)
    if (p.st === 'wait') {
      p.v = 0; p.noIdle = false; const f = p.spot, dx = pl ? pl.pos.x - p.x : 9, dz = pl ? pl.pos.z - p.z : 9, near = Math.hypot(dx, dz) < 2.6 && P.g.interiors.inside === R.v; p.yawT = f.yaw + (near ? clamp(wrapA(Math.atan2(dx, dz) - f.yaw), -0.9, 0.9) : 0); if (near) p.lookTo[0] = clamp(wrapA(Math.atan2(dx, dz) - p.yaw), -0.8, 0.8);
      p.x += (f.x - p.x) * Math.min(1, dt * 3); p.z += (f.z - p.z) * Math.min(1, dt * 3); return;
    }
    if (p.st === 'duty') { p.v = 0; return; }
    if (p.st === 'dance') { p.v = 0; if (p.t > 0) return; p.kt.dance = 0; if (this.rnd() < 0.5 && this.leaveBy(p)) return; const s = this.freeSpot(R, p.spot); if (s && this.go(p, s.x, s.z, 'browse')) { p.spot.by = null; s.by = p; p.spot = s; } else { p.kt.dance = 1; p.t = 20 + this.rnd() * 30; } return; }
    if (p.st === 'shop') {
      p.v = 0; p.yawT = p.spot.yaw; if (p.t > 0) return;
      p.tries = 0; if ((this.count(R)[1] > this.want(R)[1] ? 0.8 : 0.28) > this.rnd() && this.leaveBy(p)) return;
      const s = this.freeSpot(R, p.spot); if (!s || !this.go(p, s.x, s.z, 'browse')) { p.t = 8 + this.rnd() * 12; return; }
      p.spot.by = null; s.by = p; p.spot = s; return;
    }
    // walking between the rails
    const q = p.path && p.path[p.pi]; if (!q) { if (typeof p.next === 'function') { const f = p.next; p.next = null; p.duty = false; p.v = 0; p.st = 'duty'; f(p); return; } if (p.next === 'door') this.through(p); else if (p.spot) this.browse(p, p.spot); else p.gone = true; return; }
    const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), last = p.pi === p.path.length - 1;
    const push = p.pushT > 0; if (push) p.pushT -= dt; const free = d < 0.05 || push ? 9 : P.ahead(p, dx / d, dz / d, 0.8, 0.3), vp = p.duty ? 1.2 : p.vp, v = free < 0.62 ? 0 : Math.min(vp, last ? d * 2.2 + 0.18 : vp);
    p.stuck = v === 0 ? p.stuck + dt : 0;
    if (p.duty && p.stuck > 0.9) { p.stuck = 0; p.pushT = 1.2; return; }
    if (p.stuck > 1.6) {
      // round them, or somewhere else
      p.stuck = 0; p.tries = (p.tries || 0) + 1; if (p.tries % 2 === 0) { p.pushT = 0.9; return; } if (p.next === 'door') { p.pushT = 1.4; return; } if (p.tries > 4) { const s = this.freeSpot(R); if (p.spot) p.spot.by = null; p.spot = s; if (s) s.by = p; else { this.out(p); p.gone = true; return; } p.tries = 1; }
      const e = p.next === 'door' ? [R.v.inside.x, R.v.inside.z] : [p.spot.x, p.spot.z]; if (!this.go(p, e[0], e[1], p.next || 'browse')) { p.st = 'shop'; p.t = 3; if (!p.spot) p.spot = { x: p.x, z: p.z, yaw: p.yaw }; }
      return;
    }
    p.v += clamp(v - p.v, -3.5 * dt, 1.6 * dt); const s = p.v * dt;
    if (d <= s + 0.01) { p.x = q.x; p.z = q.z; p.pi++; return; }
    const nx = p.x + dx / d * s, nz = p.z + dz / d * s; p.vx = dx / d * p.v; p.vz = dz / d * p.v; p.x = nx; p.z = nz;
    if (d > 0.12) p.yawT = Math.atan2(dx, dz);
    const g = P.col.groundAt(p.x, p.z, p.y + 0.45); if (g > p.y - 0.6) p.y += (g - p.y) * Math.min(1, dt * 12);
    void walkable;
  }
  // the clerk who takes the money in v
  clerk(v) { const R = this.map.get(v); if (!R || !R.staff.length) return null; const c = R.B.till && R.B.till.clerk; return R.staff.find((p) => c && Math.hypot(p.spot.x - c.x, p.spot.z - c.z) < 0.3) || R.staff.find((p) => p !== R.waiter) || null; }
}
