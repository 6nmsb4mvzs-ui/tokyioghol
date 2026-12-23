// The people inside: a clerk behind the counter of a shop or a bar, customers going from rail to
// rail, guests at the tables. They belong to a room (interiors/manager.js) and are there while it
// stands open near the player; the places come from the room itself (build.js folkPass: B.folk,
// B.nav, B.seats). Somebody from the pavement who goes in stays a while, and customers leave
// through the door again.
import { findPath, walkable } from '../../shop/path.js';
import { makeLook } from './look.js';

const NEAR = 24, MOST = 6;                  // rooms are peopled this close to the player, and so many
const BUSY = { restaurant: 0.4, ramen: 0.5, teishoku: 0.4, cafe: 0.45, izakaya: 0.5, bar: 0.4, club: 0.25, food: 0.45, lounge: 0.35, clothing: 0.4, vintage: 0.45, boutique: 0.25, store: 0.35, konbini: 0.5, minimart: 0.4, salon: 0.3, clinic: 0.3, office: 0.25, classroom: 0.4, parlor: 0.35 };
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
    // (one room at a time: dressing a dozen people takes a moment)
    for (const [d, v, B] of want) if (!this.map.has(v)) { this.fill(v, B); if (d >= 0) break; }
    for (const R of this.map.values()) this.tend(R);
  }
  drop(v) { const R = this.map.get(v); if (!R) return; this.map.delete(v); for (const p of [...R.all]) { p.room = null; if (!p.gone) this.P.remove(p); } for (const s of R.B.seats) s.npc = null; }
  clear() { for (const v of [...this.map.keys()]) this.drop(v); }
  add(R, x, y, z, yaw, style) {
    const P = this.P, p = P.make(null, x, z); if (style) P.wear(p, makeLook(P.closet, this.rnd, style, { rain: 0 }));
    p.x = x; p.y = y; p.z = z; p.yaw = p.yawT = yaw; p.inside = true; p.room = R; R.all.push(p); this.n++;
    for (const k of ['umb', 'phone', 'carry', 'pockets']) p.kt[k] = p.k[k] = 0;
    if (p.L.umbrella) { const L = makeLook(P.closet, this.rnd, style || 'casual', { rain: 0 }); P.wear(p, L); }
    p.kt.walk = p.k.walk = 0; p.v = 0; p.vp = 0.85 + this.rnd() * 0.2;
    return p;
  }
  fill(v, B) {
    const h = this.P.E ? this.P.E.hour : 14, on = this.isOpen(v.kind, h), R = { v, B, all: [], staff: [], guests: [], spots: [], most: 0 };
    this.map.set(v, R);
    for (const f of B.folk) {
      if (f.role === 'clerk') { const p = this.add(R, f.x, f.y, f.z, f.yaw, this.style(v)); p.st = 'work'; p.spot = f; p.noIdle = true; p.kt.till = p.k.till = 1; p.t = 5; R.staff.push(p); }
      else R.spots.push({ ...f, by: null });
    }
    if (SERVED[v.kind] && B.till && B.seats.length) { const w = this.waitSpot(B); if (w) { const p = this.add(R, w.x, w.y, w.z, w.yaw, this.style(v)); p.st = 'wait'; p.spot = w; p.t = 5; R.staff.push(p); R.waiter = p; } }
    const busy = (BUSY[v.kind] ?? 0.3) * (on ? 1 : 0.35), n = R.spots.length;
    R.most = n ? Math.max(1, Math.min(6, Math.round(n * busy * 0.8))) : 0;
    for (let i = 0; i < R.most; i++) { const s = this.freeSpot(R); if (!s || (i && this.rnd() < 0.25)) continue; const p = this.add(R, s.x, s.y, s.z, s.yaw); R.guests.push(p); this.browse(p, s); p.t *= this.rnd(); }
    if (SEATED[v.kind]) {
      const S = B.seats.filter((s) => s.h > 0.34 && s.h < 0.82 && !/toilet|swing|treadmill|bath/i.test(s.label)), k = Math.min(7, Math.round(S.length * busy * (0.6 + this.rnd() * 0.5)));
      for (let i = 0; i < k && S.length; i++) {
        const s = S.splice(Math.floor(this.rnd() * S.length), 1)[0], p = this.add(R, s.cx, s.y, s.cz, s.yaw); s.npc = p; p.seatOf = s; R.guests.push(p);
        const fx = Math.sin(s.yaw), fz = Math.cos(s.yaw); p.sitX = s.cx + fx * 0.02; p.sitZ = s.cz + fz * 0.02; p.x = p.sitX; p.z = p.sitZ; p.seat = s.h; p.st = 'sit'; p.t = 1e9; p.kt.sit = p.k.sit = 1; p.chat = this.rnd() < 0.55 ? 0.5 + this.rnd() : 0; if (!p.chat && this.rnd() < 0.5) p.kt.phone = p.k.phone = 1;
      }
    }
  }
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
  waiter(v) { const R = this.map.get(v), w = R && R.waiter; return w && !w.gone ? w : null; }
  // back to where they wait
  back(p) { p.hold = null; p.kt.hold = 0; if (!this.go(p, p.spot.x, p.spot.z, (q) => { q.st = 'wait'; })) p.st = 'wait'; }
  freeSpot(R, not = null) { const L = R.spots.filter((s) => !s.by && s !== not && !this.stood(s.x, s.z, 0.5)); return L.length ? L[Math.floor(this.rnd() * L.length)] : null; }
  // somebody (or the player) standing at (x, z)
  stood(x, z, r, but = null) {
    const pl = this.P.g.player; if (pl && Math.hypot(pl.pos.x - x, pl.pos.z - z) < r) return true;
    for (const R of this.map.values()) for (const q of R.all) if (q !== but && Math.abs(q.x - x) < r && Math.abs(q.z - z) < r) return true;
    return false;
  }
  browse(p, s) { if (p.spot && p.spot !== s) p.spot.by = null; s.by = p; p.spot = s; p.st = 'shop'; p.v = 0; p.path = null; p.t = 14 + this.rnd() * 30; p.yawT = s.yaw; p.kt.rail = s.rail && s.rail !== 'shoes' && s.rail !== 'acc' ? 1 : 0; p.noIdle = !!p.kt.rail; }
  go(p, x, z, next) { const R = p.room, path = findPath(R.B.nav, p.x, p.z, x, z, p.tries ? (a, b) => this.stood(a, b, 0.45, p) : null); if (!path) return false; p.st = 'aisle'; p.path = path; p.pi = 0; p.next = next; p.kt.rail = 0; p.kt.phone = 0; p.kt.till = 0; p.noIdle = true; p.stuck = 0; p.duty = typeof next === 'function'; return true; }
  // somebody from the pavement has come in through the door
  admit(p) {
    const R = this.map.get(p.door); if (!R || !R.spots.length || p.grp || p.L.umbrella || R.guests.length >= R.most + 1) return false;
    const s = this.freeSpot(R); if (!s) return false;
    const P = this.P; P.leave(p); if (p.sd) { p.sd.use = Math.max(0, p.sd.use - 1); p.sd = null; }
    p.room = R; p.inside = true; p.tries = 0; s.by = p; p.spot = s; R.all.push(p); R.guests.push(p); this.n++;
    if (!this.go(p, s.x, s.z, 'browse')) { this.out(p); return false; }
    return true;
  }
  // no longer of this room
  out(p) { const R = p.room; if (!R) return; for (const k of ['all', 'staff', 'guests']) { const i = R[k].indexOf(p); if (i >= 0) R[k].splice(i, 1); } if (p.spot) p.spot.by = null; if (p.seatOf) { p.seatOf.npc = null; p.seatOf = null; } p.spot = null; p.room = null; p.inside = false; p.chat = 0; p.kt.rail = p.kt.till = p.kt.give = 0; this.n--; }
  // the stop on the pavement at the door of v
  doorStop(v) { for (const { sd } of this.P.near) { if (!sd || sd.dead || !sd.ready) continue; for (const st of sd.stops) if (st.v === v && st.kind === 'door') return [sd, st]; } return null; }
  // back out into the street
  leaveBy(p) {
    const R = p.room, v = R.v, D = this.doorStop(v), P = this.P; if (!D || !v.inside || v.indoor) return false;
    if (p.next === 'door' || !this.go(p, v.inside.x, v.inside.z, 'door')) return false;
    if (p.spot) { p.spot.by = null; p.spot = null; } p.toStop = D; void P; return true;
  }
  through(p) {
    const [sd, st] = p.toStop, v = p.room.v, F = v.F, d0 = v.doors[0], dc = (d0.x0 + d0.x1) / 2, P = this.P, nav = P.nav; this.out(p); p.toStop = null; p.next = null;
    if (sd.dead || !sd.ready) { p.gone = true; return; }
    p.sd = sd; sd.use++; p.goal = P.newGoal(p.x, p.z); p.goalT = 60; p.vp = 1.2 + this.rnd() * 0.2;
    p.path = [{ x: F.wx(dc, 0.3), y: v.approach.y, z: F.wz(dc, 0.3), door: v }, { x: v.approach.x, y: v.approach.y, z: v.approach.z }, { x: nav.px(sd, st.s, st.l), y: st.y, z: nav.pz(sd, st.s, st.l) }];
    p.pi = 0; p.st = 'join'; p.noIdle = false; p.join = { sd, s: st.s, l: sd.lat[nav.slot(sd, st.l)] }; p.door = v;
  }
  // now and then: a customer moves on
  tend(R) { if (R.all.length !== R.staff.length + R.guests.length) R.all = [...R.staff, ...R.guests]; }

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
    if (p.st === 'shop') {
      p.v = 0; p.yawT = p.spot.yaw; if (p.t > 0) return;
      p.tries = 0; if (this.rnd() < 0.28 && R.guests.length > 1 && this.leaveBy(p)) return;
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
      p.stuck = 0; p.tries = (p.tries || 0) + 1; if (p.tries > 3) { if (p.next === 'door') p.next = null; const s = this.freeSpot(R); if (p.spot) p.spot.by = null; p.spot = s; if (s) s.by = p; else { this.out(p); p.gone = true; return; } p.tries = 1; }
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
