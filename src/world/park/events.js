// What people do in the parks: picnics, barbecues, ball games, skating, music, yoga, pictures,
// dogs, chess, the guests of the café and the customers of the carts (games.js has the ones with a
// ball, a board or a dog).
//
// The plan of each park (plan.js) names the places where something can happen. A place comes to
// life while the player is outside its reach and does not see it, goes on for as long as they are
// around, and is put away once they are far off. Whether anything happens there, what, and who comes
// is drawn afresh each time, from the hour, the season and the weather. The people are the city's own
// (npc/system.js): here they get a place, something to do (npc/moves.js) and the things that go with
// it (things.js). Whoever is bumped into or chased off leaves and strolls on through the park.
import * as THREE from 'three';
import { U } from '../../gfx/materials.js';
import { Things } from './things.js';
import { handPoint, boneMatrix } from '../npc/pose.js';
import { BI } from '../../wear/rig.js';
import { YOGA_SEAT, HANG, DIP, pullAt } from '../npc/moves.js';
import { AMPHI, CAFE, CAFE_SEATS, chessTables } from './build.js';
import { at2 } from './kit.js';
import { monthOf } from '../climate.js';
import { GAMES } from './games.js';
import { R, ri, rr, pick } from './rand.js';

const TAU = Math.PI * 2, NEAR = 94, FAR = 116, CAP = { ultra: 120, high: 95, medium: 60, low: 32 };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const pickW = (o) => { let t = 0; for (const k in o) t += o[k]; let r = R() * t; for (const k in o) { r -= o[k]; if (r <= 0) return k; } return Object.keys(o)[0]; };

// how likely at its best hour, from and to which hour, how much of it is left in winter
const RULES = {
  picnic: [0.5, 9.5, 19, 0.2], bbq: [0.6, 11, 21, 0.2], social: [0.6, 8, 23.5, 0.55], music: [0.5, 10, 22, 0.6], dance: [0.5, 13, 22, 0.7], yoga: [0.55, 6, 11.5, 0.4], photo: [0.55, 8, 19.5, 0.8], frisbee: [0.5, 9.5, 18.5, 0.5],
  soccer: [0.75, 9, 20.5, 0.7], basket: [0.85, 9, 22, 0.8], volley: [0.75, 9.5, 19.5, 0.3], tennis: [0.85, 8, 20.5, 0.7], skate: [0.9, 9.5, 22.5, 0.85], fitness: [0.85, 6, 21.5, 0.8], play: [0.8, 9, 19, 0.7], dogs: [0.9, 6.5, 21, 0.9],
  chess: [0.95, 9, 21.5, 0.75], cafe: [1, 8, 20.5, 0.75], show: [0.55, 12, 22, 0.35], cart: [1, 8.5, 21.5, 0.85],
};
const DRINKS = ['#f2efe6', '#c8432f', '#3f7fb0', '#e8c04a', '#6f9a5c', '#d98aa8', '#2f3a44'], CLOTHS = ['#a5574c', '#5b7690', '#75876a', '#bfa06a', '#7d6a80', '#d0c8b4', '#5f7278'], MATS = ['#7a7394', '#6a918c', '#b08493', '#7d9272', '#647f9e', '#bd946a', '#8f9398'];
const FOOD = { cup: 'cup', can: 'can', bites: 'bites', icecream: 'icecream', bottle: 'bottle' };

const SNOWY = { social: 1, photo: 1, dogs: 1, cafe: 1, cart: 1, chess: 1, play: 1 };
const SPORT = { soccer: 1, basket: 1, volley: 1, tennis: 1, frisbee: 1, fitness: 1, yoga: 1, skate: 1 };

// axes of a thing in the frame it is fixed to: y and z given, x follows
const basis = (y, z) => { const n = (v) => { const l = Math.hypot(...v); return v.map((a) => a / l); }; const Y = n(y); let Z = n(z); const d = Y[0] * Z[0] + Y[1] * Z[1] + Y[2] * Z[2]; Z = n(Z.map((v, i) => v - d * Y[i])); const X = [Y[1] * Z[2] - Y[2] * Z[1], Y[2] * Z[0] - Y[0] * Z[2], Y[0] * Z[1] - Y[1] * Z[0]]; return [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]]; };
const GUITAR = (() => { const a = -0.36, b = 0.12; return basis([-Math.sin(a), Math.cos(a), b], [0, -b, 1]); })(), RACKET = basis([0, -0.5, 0.86], [-1, 0, 0]), TONGS = basis([0, -0.75, 0.66], [1, 0, 0]), UNDER = basis([-1, 0, 0], [0, -0.12, 1]);
const _m = new THREE.Matrix4(), _a = new THREE.Vector3(), _b = new THREE.Vector3();

// ------------------------------------------------------------------------- one thing going on
export class Event {
  constructor(L, pl, kind) {
    this.L = L; this.W = L.W; this.pl = pl; this.kind = kind; this.q = pl.q; this.x = pl.x; this.z = pl.z; this.yaw = pl.q.yaw || 0; this.r = pl.r; this.ppl = []; this.lie = []; this.balls = []; this.dogs = []; this.t = 0; this.min = 1; this.tune = null; this.step = null; this.ready = false; this.close = 0; this.y = L.col.baseHeight(this.x, this.z); this.G = null;
    this.build = (KIND[kind] || GAMES[kind])(this);
  }
  loc(lx, lz) { return at2({ x: this.x, z: this.z, yaw: this.yaw }, lx, lz); }
  ground(x, z, y0) { return this.L.col.groundAt(x, z, (y0 ?? this.L.col.baseHeight(x, z)) + 0.45); }
  room(x, z, y0, up = 0.5) { return this.W.nav.stand(x, z, y0 ?? this.L.col.baseHeight(x, z), up, 0.6, 0.2); }
  // is there an even, empty patch of radius d round (x, z)?
  patch(x, z, d) {
    const y = this.room(x, z); if (y === null || this.L.taken(x, z, d, this)) return false;
    for (let k = 0; k < 8; k++) for (const f of [0.55, 1]) { const h = this.room(x + Math.sin(k / 8 * TAU) * d * f, z + Math.cos(k / 8 * TAU) * d * f, y); if (h === null || Math.abs(h - y) > 0.12 + 0.13 * d * f) return false; } return true;
  }
  // move the whole thing to an empty patch of radius d inside its place
  settle(d, tries = 14) { for (let k = 0; k < tries; k++) { const a = R() * TAU, s = k ? Math.sqrt(R()) * Math.max(0, this.r - d * 0.6) : 0, x = this.pl.x + Math.sin(a) * s, z = this.pl.z + Math.cos(a) * s; if (this.patch(x, z, d)) { this.x = x; this.z = z; this.y = this.ground(x, z); return true; } } return false; }
  // somebody at (x, z), or null where there is no room; o: y the height to look at, at: exactly there, style
  add(x, z, yaw, o = {}) {
    const y = o.at !== undefined ? o.at : this.room(x, z, o.y, o.up); if (y === null) return null;
    const W = this.W, p = W.make(null, x, z, 'park', o.style, SPORT[this.kind] ? { free: true, sport: true } : { free: true }); p.x = x; p.z = z; p.y = y; p.yaw = p.yawT = yaw; p.ev = p.fan = this; p.st = 'act'; p.t = 1e9; p.v = 0; p.kt.walk = p.k.walk = 0; p.kt.carry = p.k.carry = 0; p.kt.umb = p.k.umb = 0; p.kt.pockets = 0; p.A = { rt: rr(1, 9), opts: null }; this.ppl.push(p); return p;
  }
  talk() { if (!this.G) { this.G = { kind: 'event', members: [], t: 1e9, cx: this.x, cz: this.z, speaker: 0, talkT: 2, laughT: rr(6, 24) }; this.W.groups.push(this.G); } return this.G; }
  chat(p) { this.W.join(this.talk(), p); return p; }
  seat(p, h, back) { p.kt.sit = p.k.sit = 1; p.seat = h; p.back = !!back; p.firm = p.low = true; return p; }
  sitDown(p, gv) { p.kt.gnd = p.k.gnd = 1; p.gv = gv ?? pick([0, 1, 2, 2]); p.firm = p.low = true; return p; }
  // what their hands do by turns; prop: what they have with them (in the hand while they use it, else at p.put)
  turns(p, opts, prop, col, put) { p.A.opts = opts; if (prop) p.prop = { k: prop, col, put: put || null, on: false }; return p; }
  put(k, x, z, yaw, col, h = 0, s = 1) { this.lie.push({ k, x, y: this.ground(x, z) + h, z, yaw, col, s }); return this; }
  // laid out along the slope of the ground; hl, hw: half its length and width
  lay(k, x, z, yaw, col, hw, hl) {
    const c = Math.cos(yaw), s = Math.sin(yaw), g = (lx, lz) => this.L.col.groundAt(x + lx * c + lz * s, z - lx * s + lz * c, this.L.col.baseHeight(x, z) + 0.45); const a = g(hw, 0), b = g(-hw, 0), f = g(0, hl), e = g(0, -hl);
    this.lie.push({ k, x, y: (a + b + e + f) / 4 + 0.012, z, yaw, col, rx: -Math.atan2(f - e, 2 * hl), rz: Math.atan2(a - b, 2 * hw), s: 1 }); return this;
  }
  look(p, x, z) { p.watch = { x, z }; }
  once(p, mv) { p.mv = mv; p.mt0 = this.W.time; }
  free(p) { return !p.gone && !p.hit && p.ev === this && p.st === 'act'; }
  // walk or run towards (x, z), v m/s at most; how far it still is
  go(p, x, z, v, dt, near = 0.08) {
    const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), T = d < near ? 0 : Math.min(v, 0.25 + d * 2.6); p.v += clamp(T - p.v, -7 * dt, 5 * dt); if (T === 0 && p.v < 0.3) p.v = 0; const m = Math.min(d, p.v * dt); p.vx = p.vz = 0; if (d < 1e-3 || m <= 0) return d;
    let nx = p.x + dx / d * m, nz = p.z + dz / d * m; for (const q of this.ppl) if (q !== p) { const ex = nx - q.x, ez = nz - q.z, e = Math.hypot(ex, ez); if (e < 0.55 && e > 1e-3) { nx += ex / e * (0.55 - e) * 0.5; nz += ez / e * (0.55 - e) * 0.5; } }
    p.vx = (nx - p.x) / dt; p.vz = (nz - p.z) / dt; p.x = nx; p.z = nz; if (p.v > 0.35 && d > near) p.yawT = Math.atan2(dx, dz); p.y += (this.ground(nx, nz, p.y) - p.y) * Math.min(1, dt * 14); return d - m;
  }
  stop(p, dt) { p.v = Math.max(0, p.v - 7 * dt); p.vx = p.vz = 0; }
  face(p, x, z) { p.yawT = Math.atan2(x - p.x, z - p.z); }
  // let somebody go: they stroll on through the park
  release(p) {
    const W = this.W, i = this.ppl.indexOf(p); if (i >= 0) this.ppl.splice(i, 1); if (p.gone || p.ev !== this) return; const mine = p.st === 'act'; p.ev = p.fan = null; p.mv = null; p.prop = null; p.firm = p.low = false; p.A = null; p.watch = null; p.kt.sit = p.kt.gnd = p.kt.phone = p.kt.till = p.kt.dance = p.kt.sip = p.kt.eat = 0; if (!mine) return;
    if (p.grp) W.ungroup(p); const b = this.pl.P.blk; p.park = b; b.npcUse = (b.npcUse || 0) + 1; p.y = Math.max(p.y - 1, this.ground(p.x, p.z, p.y)); if (p.dist > 60) { p.gone = true; return; } W.exitTo(p); p.roamN = 1e9;
  }
  over() { for (const p of this.ppl) if (p.ev === this) this.W.remove(p); this.ppl.length = 0; if (this.G) this.G.members.length = 0; this.L.dogsOut(this); }
  update(dt) {
    this.t += dt; for (let i = this.ppl.length - 1; i >= 0; i--) { const p = this.ppl[i]; if (p.gone || p.ev !== this) this.ppl.splice(i, 1); else if (p.st !== 'act' && !p.hit) this.release(p); }
    for (const p of this.ppl) { const A = p.A, O = A.opts; if (O && (A.rt -= dt) <= 0) { const k = pickW(O); A.rt = rr(7, 21); p.kt.phone = k === 'phone' ? 1 : 0; p.mv = k === 'none' || k === 'phone' ? null : k; } if (A.f && !p.hit) A.f(p, dt, A); }
    if (this.step) this.step(dt);
  }
  // ---- drawing: what lies about, what is in somebody's hands, the balls
  present(T) {
    for (const q of this.lie) T.at(q.k, q.x, q.y, q.z, q.yaw, q.col, q.rx || 0, q.rz || 0, q.s);
    for (const p of this.ppl) {
      const Q = p.prop; if (!Q || p.gone) continue; const live = p.posed && p.dCam < 80, mw = p.mw || 0;
      if (Q.k === 'guitar' || Q.k === 'uke') { if (live) T.put('guitar', boneMatrix(p, BI.chest, 0.09, p.kt.sit > 0.5 || p.kt.gnd > 0.5 ? 1.07 : 1.03, 0.19, GUITAR, _m), Q.col); continue; }
      if (Q.k === 'racket') { if (live) T.put('racket', boneMatrix(p, BI.handR, 0.145, 0.785, 0.012, RACKET, _m), Q.col); continue; }
      if (Q.k === 'tongs') { if (live) T.put('tongs', boneMatrix(p, BI.handR, 0.145, 0.785, 0.015, TONGS, _m), null); continue; }
      if (Q.k === 'board') { if (Q.under) { if (live) T.put('board', boneMatrix(p, BI.hips, -0.17, 0.99, 0.02, UNDER, _m), Q.col); } else if (Q.at) T.at('board', Q.at[0], Q.at[1], Q.at[2], Q.at[3], Q.col, Q.at[4] || 0, Q.at[5] || 0); continue; }
      if (Q.k === 'camera') { if (!live) continue; handPoint(p, 0, _a); handPoint(p, 1, _b); T.at('camera', (_a.x + _b.x) / 2 + Math.sin(p.yaw) * 0.03, (_a.y + _b.y) / 2 + 0.035, (_a.z + _b.z) / 2 + Math.cos(p.yaw) * 0.03, p.yaw, null); continue; }
      // a cup or a bite: with the hand while it is up, else where it stands
      const w = Math.max(mw.cup || 0, mw.snack || 0); Q.on = Q.on ? w > 0.25 || !Q.put : w > 0.6 || !Q.put;
      if (Q.on && live) { handPoint(p, 1, _a); const c = Math.cos(p.yaw), s = Math.sin(p.yaw), up = Q.k === 'bites' || Q.k === 'icecream'; T.at(Q.k, _a.x - 0.02 * c + 0.022 * s, _a.y - (up ? -0.015 : 0.055), _a.z + 0.02 * s + 0.022 * c, p.yaw, Q.col, p.mv === 'cup' ? -(p.tip || 0) * 0.8 : 0); } else if (Q.put) T.at(Q.k, Q.put[0], Q.put[1] + (Q.k === 'bites' ? 0.045 : 0), Q.put[2], p.seed2, Q.col);
    }
    for (const b of this.balls) if (!b.off) T.at(b.k, b.x, b.y, b.z, b.yaw || 0, b.col || null, b.rot || 0, b.tilt || 0);
  }
}

// ------------------------------------------------------------------------------ the gatherings
const KIND = {
  // friends on a blanket or two, a basket, plates; they eat, drink, talk, look at their phones
  *picnic(e) {
    const n = ri(2, 6), two = n > 4; if (!e.settle(two ? 2.5 : 1.7)) return false; const a = R() * TAU, G = [], cols = [pick(CLOTHS), pick(CLOTHS)], X = Math.cos(a), Z = -Math.sin(a);
    for (let b = 0; b < (two ? 2 : 1); b++) { const s = two ? (b ? 0.98 : -0.98) : 0, x = e.x + X * s, z = e.z + Z * s; e.lay('blanket', x, z, a, cols[b], 0.9, 1.0); G.push([x, z]); } yield;
    const S = []; G.forEach(([x, z], b) => { const m = two ? (b ? ri(2, 3) : n - 3) : n; for (let i = 0; i < m; i++) { const q = (i + 0.5) / m * TAU + (b ? 0.6 : 0); S.push([x + Math.sin(q) * 0.62, z + Math.cos(q) * 0.7, b]); } }); S.length = Math.min(S.length, n);
    for (const [x, z, b] of S) { const cx = two ? (G[0][0] + G[1][0]) / 2 * 0.4 + G[b][0] * 0.6 : e.x, cz = two ? (G[0][1] + G[1][1]) / 2 * 0.4 + G[b][1] * 0.6 : e.z, yaw = Math.atan2(cx - x, cz - z), p = e.add(x, z, yaw + rr(-0.3, 0.3)); if (!p) continue; e.sitDown(p); e.chat(p); const sx = x + Math.cos(yaw) * 0.36 + Math.sin(yaw) * 0.22, sz = z - Math.sin(yaw) * 0.36 + Math.cos(yaw) * 0.22, y = e.ground(sx, sz) + 0.03, eat = R() < 0.45; e.turns(p, eat ? { snack: 3, none: 3, phone: 1 } : { cup: 3, none: 3, phone: 0.8 }, eat ? 'bites' : pick(['cup', 'can', 'bottle']), eat ? null : pick(DRINKS), [sx, y, sz]); yield; }
    const [hx, hz] = G[0]; e.put('hamper', hx + 0.1, hz + 0.05, a + rr(-0.5, 0.5), null, 0.028); for (let i = 0; i < Math.min(4, n); i++) { const q = i * 1.7 + a, g = G[i % G.length]; e.put(i % 2 ? 'bento' : 'plate', g[0] + Math.sin(q) * 0.34, g[1] + Math.cos(q) * 0.36, q, pick(CLOTHS), 0.028); } if (R() < 0.5) e.put('cooler', hx - X * 1.35, hz - Z * 1.35, a + 1.4, pick(['#c8432f', '#3f7fb0', '#4a7a5a'])); e.put('bag', hx + Math.sin(a) * 1.35, hz + Math.cos(a) * 1.35, a, pick(CLOTHS)); e.min = 2; return true;
  },
  // somebody at the fire, the others at the table and round it
  *bbq(e) {
    const g = e.q.grill, t = e.q.table; if (!g || !t || e.L.taken(t.x, t.z, 2, e)) return false; const [cx, cz] = at2(g, 0, 0.74), cook = e.add(cx, cz, g.yaw + Math.PI); if (!cook) return false; cook.mv = 'grill'; cook.prop = { k: 'tongs' }; e.min = 2; yield;
    const gy = e.ground(g.x, g.z, e.L.col.baseHeight(g.x, g.z) - 0.4), [rx, rz] = at2(g, 0, 0.08); e.lie.push({ k: 'roast', x: rx, y: gy + 0.778, z: rz, yaw: g.yaw, s: 1 }); e.fire = [rx, gy + 0.86, rz];
    const ty = e.L.col.baseHeight(t.x, t.z), n = ri(2, 4), used = []; e.lie.push({ k: 'spread', x: t.x, y: ty + 0.746, z: t.z, yaw: t.yaw, s: 1 });
    for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, lx = (i < 2 ? -0.42 : 0.42) + rr(-0.05, 0.05), [x, z] = at2(t, lx, s * 0.76), [px, pz] = at2(t, lx + 0.17, s * 0.27), p = e.add(x, z, t.yaw + (s > 0 ? Math.PI : 0), { at: ty }); if (!p) continue; e.seat(p, 0.46); e.chat(p); used.push(1); const eat = R() < 0.4; e.turns(p, eat ? { snack: 3, none: 2 } : { cup: 3, none: 3, phone: 0.6 }, eat ? 'bites' : pick(['cup', 'can']), eat ? null : pick(DRINKS), [px, ty + 0.746, pz]); const [qx, qz] = at2(t, lx, s * 0.24); e.lie.push({ k: 'plate', x: qx, y: ty + 0.746, z: qz, yaw: R() * 6, col: '#7d9a3a', s: 1 }); yield; }
    const m = ri(1, 3), a0 = Math.atan2(g.x - t.x, g.z - t.z); for (let i = 0; i < m; i++) { const a = a0 + (i - (m - 1) / 2) * 0.62 + (i % 2 ? 0.2 : -0.2), x = g.x + Math.sin(a) * 1.9, z = g.z + Math.cos(a) * 1.9, p = e.add(x, z, Math.atan2(g.x - x, g.z - z)); if (!p) continue; e.chat(p); e.turns(p, { cup: 5, none: 1 }, pick(['cup', 'can', 'bottle']), pick(DRINKS)); p.mv = 'cup'; yield; }
    const [ex, ez] = at2(t, 1.45, 0.2); e.put('cooler', ex, ez, t.yaw + 1.2, pick(['#c8432f', '#3f7fb0', '#4a7a5a'])); e.chat(cook); return true;
  },
  // friends on the grass or standing about, sometimes with a speaker
  *social(e) {
    const n = ri(3, 7), d = 0.62 + n * 0.12; if (!e.settle(d + 0.5)) return false; const sit = R() < 0.7, a0 = R() * TAU; yield;
    for (let i = 0; i < n; i++) { const a = a0 + (i + rr(-0.15, 0.15)) / n * TAU, x = e.x + Math.sin(a) * d, z = e.z + Math.cos(a) * d, p = e.add(x, z, a + Math.PI + rr(-0.3, 0.3)); if (!p) continue; e.chat(p); if (sit) e.sitDown(p); const k = R(); if (k < 0.45) { const sx = x + Math.cos(a) * 0.36, sz = z - Math.sin(a) * 0.36; e.turns(p, { cup: 2, none: 3, phone: 1 }, pick(['cup', 'can', 'bottle']), pick(DRINKS), sit ? [sx, e.ground(sx, sz) + 0.01, sz] : null); if (!sit) p.mv = 'cup'; } else e.turns(p, { none: 3, phone: k > 0.75 ? 2.5 : 0.8 }); yield; }
    if (sit) { e.put('bag', e.x + Math.sin(a0 + 0.4) * (d + 0.42), e.z + Math.cos(a0 + 0.4) * (d + 0.42), a0, pick(CLOTHS)); if (R() < 0.5) { e.put('speaker', e.x + 0.1, e.z, a0, pick(CLOTHS), 0, 0.62); e.tune = pick(['lofi', 'pop', 'lofi']); } } e.min = 2; return true;
  },
  // a guitar, perhaps a box to drum on and a voice; people stop and listen, and clap when it ends
  *music(e) {
    if (!e.q.mall && !e.settle(3.4)) return false; const k = ri(1, 3); let yaw = e.yaw; if (!e.q.mall && !e.q.yaw) { let best = -1; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, m = [2, 3.2, 4.4].filter((r) => e.room(e.x + Math.sin(a) * r, e.z + Math.cos(a) * r) !== null).length + R() * 0.5; if (m > best) { best = m; yaw = a; } } } yield; yield* band(e, e.x, e.z, yaw, k); if (!e.ppl.length) return false;
    yield* listeners(e, yaw, ri(3, 9), 2.7, 0.45); e.min = 1; return true;
  },
  // three or four who dance together, a speaker, some who watch
  *dance(e) {
    if (!e.settle(3.2)) return false; const yaw = R() * TAU, n = ri(2, 4), s = R() * 10; e.yaw = yaw; yield;
    for (let i = 0; i < n; i++) { const [x, z] = e.loc((i - (n - 1) / 2) * 1.15, i % 2 ? -0.5 : 0.2), p = e.add(x, z, yaw, { style: pick(['street', 'y2k', 'sporty', 'oversized']) }); if (!p) continue; p.seed2 = s; p.kt.dance = 1; p.A.solo = 1; yield; }
    const [sx, sz] = e.loc(-n * 0.6 - 0.9, -0.6); e.put('speaker', sx, sz, yaw + 0.3, pick(CLOTHS)); e.tune = pick(['club', 'pop']); yield* listeners(e, yaw, ri(2, 7), 3, 0.15); e.min = 2; return true;
  },
  // rows of mats, somebody in front who shows it, the others follow a moment later
  *yoga(e) {
    if (!e.settle(3.6)) return false; const n = ri(4, 9), c = n > 6 ? 3 : 2 + (n > 4 ? 1 : 0), yaw = Math.round(R() * 8) / 8 * TAU; e.yaw = yaw; const S = [[0, 2.5, Math.PI]]; for (let i = 0; i < n; i++) S.push([(i % c - (c - 1) / 2) * 1.35 + rr(-0.06, 0.06), 0.1 - Math.floor(i / c) * 2.05, 0]); yield;
    for (const [lx, lz, t] of S) { const [x, z] = e.loc(lx, lz), p = e.add(x, z, yaw + t, { style: 'sporty' }); if (!p) { if (t) return false; continue; } e.lay('mat', x, z, yaw, pick(MATS), 0.3, 0.8); p.firm = p.low = true; p.mv = 'yoga'; p.yo = [0, 0, 0]; p.A.late = t ? 0 : rr(0.35, 1.3); p.mvE = 30; yield; }
    const P = [0, 1, 2, 3, 0, 4, 5, 1, 0, 6, 8, 6, 7, 6, 9, 6]; let i = ri(0, P.length - 1), w = 1; e.min = 3; for (const p of e.ppl) { p.yo[0] = p.yo[1] = P[i]; p.low = P[i] < YOGA_SEAT; }
    e.step = (dt) => { if ((w -= dt) <= 0) { w = rr(8, 11); i = (i + 1) % P.length; for (const p of e.ppl) { p.yo = [p.yo[1], P[i], e.W.time + p.A.late]; p.low = P[i] < YOGA_SEAT; } } }; return true;
  },
  // taking pictures of each other: they change over now and then
  *photo(e) {
    // where one can stand, the others opposite, nothing in between (also on a bridge or a deck over the water)
    const n = ri(2, 4), top = (x, z) => e.L.col.groundAt(x, z, e.L.col.baseHeight(x, z) + (e.q.bridge || e.q.deck ? 5 : 0.45)); let a, bx, bz, tx, tz, yb, yt, ok = false;
    for (let t = 0; t < 30 && !ok; t++) { a = R() * TAU; const d = rr(1.9, 2.9), k = Math.sqrt(R()) * Math.max(0, e.pl.r - 1.2), b = R() * TAU, x = e.pl.x + Math.sin(b) * k, z = e.pl.z + Math.cos(b) * k; bx = x - Math.sin(a) * d / 2; bz = z - Math.cos(a) * d / 2; tx = x + Math.sin(a) * d / 2; tz = z + Math.cos(a) * d / 2; yb = top(bx, bz); yt = top(tx, tz); if (Math.abs(yb - yt) > 0.5 || e.L.taken(x, z, 1.4, e)) continue; ok = e.room(bx, bz, yb) !== null && e.W.lineClear(bx, yb, bz, tx, tz) !== null; for (let i = 1; i < n && ok; i++) { const o = (i - 1 - (n - 2) / 2) * 0.62; ok = e.room(tx + Math.cos(a) * o, tz - Math.sin(a) * o, yt) !== null; } e.x = x; e.z = z; }
    if (!ok) return false; yield; const who = [];
    for (let i = 0; i < n; i++) { const o = i ? (i - 1 - (n - 2) / 2) * 0.62 : 0, x = i ? tx + Math.cos(a) * o : bx, z = i ? tz - Math.sin(a) * o : bz, p = e.add(x, z, i ? a + Math.PI : a, { y: i ? yt : yb, style: i ? undefined : pick(['vintage', 'street', 'alt', 'casual']) }); if (!p) continue; who.push(p); yield; } if (who.length < 2) return false;
    who[0].prop = { k: 'camera' }; who[0].mv = 'shoot'; for (const p of who.slice(1)) { p.mv = 'posing'; e.chat(p); } e.min = 2; let w = rr(12, 25), rest = 0;
    e.step = (dt) => { const [c, ...S] = who; if (!e.free(c) || !S.some((p) => e.free(p))) return; if ((w -= dt) > 0) return; rest = !rest; w = rest ? rr(5, 10) : rr(14, 28); for (const p of S) if (e.free(p)) { p.mv = rest ? null : 'posing'; if (rest && R() < 0.4) p.laughT = 1.4; } }; return true;
  },
  // musicians or dancers on the stage, the rows filled here and there
  *show(e) {
    const q = e.q; if (q.amphi) {
      const A = AMPHI(q.R), [sx, sz] = e.loc(0, q.R * 0.1), y = e.y + 0.3; if (R() < 0.6) yield* band(e, sx, sz, e.yaw + Math.PI, 3, y); else { const n = ri(3, 5), s = R() * 10; for (let i = 0; i < n; i++) { const [x, z] = e.loc((i - (n - 1) / 2) * 0.95, q.R * 0.1 + (i % 2 ? 0.55 : -0.25)), p = e.add(x, z, e.yaw + Math.PI, { at: y, style: pick(['y2k', 'street', 'sporty']) }); p.seed2 = s; p.kt.dance = 1; p.A.solo = 1; yield; } const [x, z] = e.loc(A.stage - 0.5, q.R * 0.1); e.lie.push({ k: 'speaker', x, y, z, yaw: e.yaw + Math.PI - 0.4, col: '#c8432f', s: 1 }); e.tune = pick(['club', 'pop']); }
      const n = ri(8, 20), taken = []; for (let k = 0; k < n * 3 && taken.length < n; k++) { const i = Math.min(A.n - 1, Math.floor(R() * R() * A.n * 1.3)), ra = A.r0 + i * A.d, a = A.a0 + 0.06 + R() * (A.a1 - A.a0 - 0.12); if ([1.32, 1.68].some((c) => Math.abs(a - Math.PI * c) * ra < 1.0) || taken.some(([j, b]) => j === i && Math.abs(a - b) * ra < 0.66)) continue; taken.push([i, a]); const [x, z] = e.loc(Math.cos(a) * (ra + 0.14), Math.sin(a) * (ra + 0.14)), p = e.add(x, z, Math.atan2(sx - x, sz - z), { at: e.y + i * A.h }); e.seat(p, A.h); p.A.aud = 1; e.look(p, sx, sz); e.turns(p, { none: 5, phone: 0.8, cup: 1 }, R() < 0.4 ? 'cup' : null, pick(DRINKS)); if (!p.prop) p.A.opts = { none: 5, phone: 0.8 }; yield; } songs(e); e.min = 3; return true;
    }
    if (!q.band && !q.mall) return false; const yaw = e.yaw; yield* band(e, e.x, e.z, yaw, 3); if (!e.ppl.length) return false; yield* listeners(e, yaw, ri(6, 14), 3.2, 0.3); return true;
  },
  // two at a board; or one who waits for somebody to play (chess/table.js lets the player sit down)
  *chess(e) {
    const T = chessTables(e.q), n = ri(2, 4), order = T.slice().sort(() => R() - 0.5).slice(0, n); let single = false; e.tables = [];
    for (const t of order) { const two = single ? R() < 0.7 : false; if (!two) single = true; const y = e.L.col.baseHeight(t.x, t.z), k = ri(0, 1), P = [null, null]; for (const i of two ? [0, 1] : [k]) { const s = t.seats[i], p = e.add(s.x, s.z, s.yaw, { at: y, style: R() < 0.45 ? 'older' : undefined }); e.seat(p, 0.47); p.mv = 'think'; p.noIdle = true; e.look(p, t.x, t.z); P[i] = p; } e.tables.push({ t, P, turn: 0, w: rr(3, 9), y }); yield; }
    if (R() < 0.5) { const t = order.find((q, i) => e.tables[i].P[0] && e.tables[i].P[1]); if (t) { const a = t.yaw + Math.PI / 2, x = t.x + Math.sin(a) * 1.15, z = t.z + Math.cos(a) * 1.15, p = e.add(x, z, a + Math.PI); if (p) e.look(p, t.x, t.z); } }
    e.step = (dt) => { for (const q of e.tables) { if (q.busy) continue; const p = q.P[q.turn]; q.w -= dt; if (!p || !e.free(p)) { if (q.w <= 0) { q.turn ^= 1; q.w = 2; } continue; } if (!(q.P[0] && q.P[1])) { p.play = 0; continue; } if (q.w <= 0) { const u = -q.w / 1.3; p.play = u < 1 ? Math.sin(u * Math.PI) : 0; if (u >= 1) { q.turn ^= 1; q.w = rr(5, 22); const o = q.P[q.turn]; if (o) o.playX = rr(-0.16, 0.16); } } } }; return true;
  },
  // guests at the tables, somebody at the counter
  *cafe(e) {
    const it = e.q.it, T = CAFE_SEATS(it), y = e.L.col.baseHeight(it.x, it.z); const [bx, bz] = at2(it, CAFE.counter[0], CAFE.counter[1]), by = e.L.col.groundAt(bx, bz, y + 0.6), b = e.add(bx, bz, it.yaw, { at: by, style: 'worker' }); b.kt.till = 1; b.duty = false; yield;
    for (const t of T) { if (R() < 0.35) continue; const m = Math.min(t.seats.length, R() < 0.3 ? 1 : t.seats.length), ty = e.L.col.baseHeight(t.x, t.z), G = { kind: 'event', members: [], t: 1e9, cx: t.x, cz: t.z, speaker: 0, talkT: 2, laughT: rr(8, 30) }; if (m > 1) e.W.groups.push(G); for (let i = 0; i < m; i++) { const s = t.seats[i], p = e.add(s.x, s.z, s.yaw, { at: ty }); e.seat(p, 0.46, true); if (m > 1) e.W.join(G, p); const px = t.x + (s.x - t.x) * 0.36 + Math.cos(s.yaw) * 0.09, pz = t.z + (s.z - t.z) * 0.36 - Math.sin(s.yaw) * 0.09; e.turns(p, { cup: 3, none: 3, phone: m > 1 ? 0.7 : 3 }, 'cup', '#f2efe6', [px, ty + 0.732, pz]); if (R() < 0.4) e.lie.push({ k: 'plate', x: t.x + (s.x - t.x) * 0.3 - Math.cos(s.yaw) * 0.12, y: ty + 0.732, z: t.z + (s.z - t.z) * 0.3 + Math.sin(s.yaw) * 0.12, yaw: R() * 6, col: '#7d9a3a', s: 1 }); yield; } } return true;
  },
  // the vendor, and those who wait their turn, get something and stand about with it
  *cart(e) {
    const [vx, vz] = e.loc(0, -0.72), v = e.add(vx, vz, e.yaw, { style: 'worker', at: e.y }); v.kt.till = 1; e.min = 1; yield; const Q = [], spot = (i) => e.loc(0.15 + i * 0.12, 1.12 + i * 0.72), give = [['bites', null], ['bites', null], ['icecream', 1], ['cup', '#f2efe6']][e.q.type % 4]; let w = rr(4, 10), call = rr(15, 30);
    const n = ri(0, 3); for (let i = 0; i < n; i++) { const [x, z] = spot(i), p = e.add(x, z, e.yaw + Math.PI); if (p) Q.push(p); yield; }
    e.step = (dt) => {
      for (let i = Q.length - 1; i >= 0; i--) if (Q[i].gone || Q[i].ev !== e) Q.splice(i, 1);
      Q.forEach((p, i) => { if (p.hit) return; const [x, z] = spot(i), d = e.go(p, x, z, 1.1, dt, 0.12); if (d < 0.2) p.yawT = e.yaw + Math.PI; });
      const p = Q[0]; if (p && !p.hit && Math.abs(p.v) < 0.1) { w -= dt; if (e.free(v)) { v.kt.give = w < 1 ? 1 : 0; v.kt.till = w < 1 ? 0 : 1; } if (w <= 0) { w = rr(7, 16); v.kt.give = 0; v.kt.till = 1; Q.shift(); p.prop = { k: give[0], col: give[1] === 1 ? pick(['#f3dfe0', '#8a5a3c', '#b9d8b0', '#e9b04a']) : give[1], put: null }; p.mv = give[0] === 'cup' ? 'cup' : 'snack'; const s = R() < 0.5 ? -1 : 1; let to = null; for (let k = 0; k < 8 && !to; k++) { const [x, z] = e.loc(s * rr(1.8, 3.6), rr(0.6, 2.8)); if (e.room(x, z) !== null && e.W.lineClear(p.x, p.y, p.z, x, z) !== null) to = [x, z]; } p.A.eat = rr(35, 80); p.A.to = to; p.A.f = (q, d2, A) => { if (A.to && e.go(q, A.to[0], A.to[1], 1, d2) < 0.12) { A.to = null; q.yawT = e.yaw + rr(-2, 2); } if (!A.to) e.stop(q, d2); if ((A.eat -= d2) < 0) { A.f = null; e.release(q); } }; } }
      // somebody who strolls by fancies something
      if ((call -= dt) <= 0) { call = rr(14, 40); if (Q.length < 3) for (const q of e.W.people) if (q.st === 'roam' && !q.grp && !q.hit && q.park && Math.hypot(q.x - e.x, q.z - e.z) < 13) { const [x, z] = spot(Q.length); if (e.W.lineClear(q.x, q.y, q.z, x, z) === null) continue; q.park.npcUse = Math.max(0, (q.park.npcUse || 0) - 1); q.park = null; q.st = 'act'; q.path = null; q.ev = q.fan = e; q.t = 1e9; q.A = { rt: 9, opts: null }; q.kt.phone = 0; e.ppl.push(q); Q.push(q); break; } }
    }; return true;
  },
  // on the swings, some standing at the sand
  *play(e) {
    const hx = e.q.w / 2, hz = e.q.d / 2, sx = hx * 0.5, sz = -hz * 0.5, S = [[-2.2, 0.1], [-0.95, -0.06], [0.95, 0.04], [2.2, -0.12]].sort(() => R() - 0.5).slice(0, ri(1, 3)); for (const [o, a] of S) { const [x, z] = e.loc(sx + o, sz + Math.sin(a) * 1.8 + 0.02), p = e.add(x, z, e.yaw, { at: e.y + 0.028, style: pick(['student', 'street', 'casual', 'y2k']) }); e.seat(p, 0.455); p.mv = 'swing'; e.chat(p); yield; }
    const n = ri(1, 4); for (let i = 0; i < n; i++) { const [x, z] = e.loc(0.6 + rr(-2.6, 2.6), -0.02 * hz + (R() < 0.5 ? -2.4 : 2.4) + rr(-0.2, 0.2)), [cx, cz] = e.loc(0.6, 0), p = e.add(x, z, Math.atan2(cx - x, cz - z)); if (!p) continue; e.look(p, cx, cz); e.turns(p, { none: 4, phone: 1.5, cup: 1 }, 'cup', pick(DRINKS)); p.mv = null; p.prop = null; p.A.opts = { none: 3, phone: 1.5 }; if (R() < 0.3) p.mv = 'squat'; yield; } return true;
  },
  // on the bars and on the floor
  *fitness(e) {
    const W = e.W, O = []; [2.35, 2.12, 1.86].forEach((h, k) => O.push(['pull', -6.85 + k * 1.5, -3.6, h])); O.push(['dip', -7, 1.1, 1.24], ['dip', -4.4, 1.1, 0.92]); for (const k of ['pushup', 'situp', 'kneebend', 'stretch', 'stretch']) O.push([k, 0, 0, 0]);
    const n = ri(2, 5), F = [[-0.7, -0.4], [0.7, 0.9], [-0.6, 2.4], [0.9, 3.0], [0.3, -1.8]]; let f = 0; for (const [mv, lx, lz, h] of O.sort(() => R() - 0.5).slice(0, n)) {
      const [x, z] = h ? e.loc(lx, lz) : e.loc(...F[f++]), p = e.add(x, z, e.yaw + (h ? (R() < 0.5 && mv === 'pull' ? Math.PI : 0) : R() * TAU), { at: e.y + 0.027, style: 'sporty' }); p.mv = mv; p.firm = true; p.noIdle = true; p.low = mv === 'pushup' || mv === 'situp'; const y0 = p.y;
      if (h) p.A.f = (q) => { const u = pullAt(W.time, q.seed2 || 0); q.y = mv === 'pull' ? y0 + h - HANG * q.sc + 0.39 * u * q.sc : y0 + h - DIP * q.sc - 0.27 * u * q.sc; }; yield;
    } const [x, z] = e.loc(0.3, 4.2); if (e.room(x, z) !== null) { const [bx, bz] = e.loc(1.9, 3.4); e.put('bag', bx, bz, 1, pick(CLOTHS)).put('bottle', bx + 0.3, bz + 0.1, 0, pick(DRINKS)); } return true;
  },
};

// musicians at (x, z), who play towards yaw: k of them
function* band(e, x, z, yaw, k, y) {
  const at = (lx, lz) => at2({ x, z, yaw }, lx, lz), o = y !== undefined ? { at: y } : {}; const [gx, gz] = at(k > 1 ? -0.55 : 0, 0), g = e.add(gx, gz, yaw, { ...o, style: pick(['vintage', 'alt', 'skate', 'casual']) }); if (!g) return; const base = (q) => q.y;
  g.mv = 'guitar'; g.prop = { k: 'guitar', col: pick(['#ffffff', '#c98a5a', '#8a5a40', '#5a3a30']) }; g.noIdle = true; g.A.plays = 'guitar'; e.tune = 'acoustic'; const low = k === 1 ? R() < 0.5 : R() < 0.35, sit = (p, q, h) => { e.seat(p, h); e.lie.push({ k: 'stool', x: p.x, y: base(p), z: p.z, yaw: p.yaw, col: '#3f5a4a', s: 1 }); }; if (low) sit(g, 0, 0.443); yield;
  if (k > 1) { const [cx, cz] = at(0.75, -0.15), c = e.add(cx, cz, yaw - 0.15, o); if (c) { e.seat(c, 0.46); c.mv = 'drum'; c.A.plays = 'drum'; c.noIdle = true; e.lie.push({ k: 'cajon', x: cx, y: c.y, z: cz, yaw: yaw - 0.15, s: 1 }); } yield; }
  if (k > 2) { const [sx, sz] = at(0.12, 0.72), s = e.add(sx, sz, yaw, o); if (s) { s.mv = 'sing'; s.A.plays = 'sing'; s.noIdle = true; const [mx, mz] = at(0.12, 1.1); e.lie.push({ k: 'mic', x: mx, y: s.y, z: mz, yaw: yaw + Math.PI, s: 1 }); const [ax, az] = at(-1.45, 0.1); e.lie.push({ k: 'speaker', x: ax, y: s.y, z: az, yaw: yaw - 0.2, col: '#d9a845', s: 1 }); } yield; }
  if (y === undefined) { const [cx, cz] = at(k > 2 ? 0.9 : 0, k > 2 ? 1.25 : 1.0); if (e.room(cx, cz) !== null) e.lay('gcase', cx, cz, yaw + rr(-0.15, 0.15), null, 0.45, 0.17); }
}
// n people in an arc in front of (e.x, e.z), some of them on the ground in front
function* listeners(e, yaw, n, r0, sitters) {
  const G = []; for (let i = 0, k = 0; i < n && k < n * 4; k++) { const back = i >= n * 0.45, a = yaw + rr(-0.85, 0.85), r = r0 + (back ? rr(0.9, 2.1) : rr(0, 0.7)), x = e.x + Math.sin(a) * r, z = e.z + Math.cos(a) * r; if (G.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.72)) continue; const p = e.add(x, z, Math.atan2(e.x - x, e.z - z)); if (!p) continue; G.push([x, z]); p.A.aud = 1; e.look(p, e.x, e.z); if (!back && R() < sitters * 2) e.sitDown(p, pick([0, 2, 2])); const c = R() < 0.3; e.turns(p, { none: 4, phone: 1, ...(c ? { cup: 2 } : {}) }, c ? 'cup' : null, pick(DRINKS)); if (c && !p.low) p.mv = 'cup'; i++; yield; } songs(e);
}
// a piece lasts a minute or so; then a breath, and those who listened clap
function songs(e) {
  let w = rr(35, 80), rest = false; const prev = e.step, tune = e.tune; e.step = (dt) => { if (prev) prev(dt); if ((w -= dt) > 0) return; rest = !rest; w = rest ? rr(6, 10) : rr(45, 95); e.tune = rest ? null : tune; for (const p of e.ppl) { const A = p.A; if (A.plays) p.mv = rest ? null : A.plays; else if (A.solo) p.kt.dance = rest ? 0 : 1; else if (A.aud) { if (rest) { p.kt.phone = 0; p.mv = R() < 0.85 ? 'clap' : null; A.rt = rr(3.5, 6.5); } else { p.mv = null; A.rt = rr(2, 10); } } } if (rest) e.L.sounds.push({ type: 'claps', x: e.x, y: e.y + 1.2, z: e.z, n: e.ppl.length }); };
}

// ------------------------------------------------------------------------------- all of them
export class ParkLife {
  constructor(game) {
    this.g = game; this.W = game.people; this.col = game.collision; this.things = new Things(game.scene || null); this.events = []; this.places = []; this.sounds = []; this.scanT = 0; this.fireT = 0; this.last = null; this.enabled = true; this.stats = { events: 0, people: 0, ms: 0 };
    for (const P of game.city.parks || []) for (const q of P.places) this.places.push({ q, P, x: q.x, z: q.z, r: q.r, ev: null, rest: 0 });
    if (game.wildlife) game.wildlife.extra = this.dogs = [];
  }
  // does another event stand there already?
  taken(x, z, d, me) { for (const e of this.events) if (e !== me) { if (Math.hypot(e.x - x, e.z - z) > 40) continue; for (const p of e.ppl) if (Math.abs(p.x - x) < d + 0.6 && Math.abs(p.z - z) < d + 0.6) return true; } return this.W.crowded(x, z, 0.8); }
  odds(k) { const [c, a, b, w] = RULES[k], E = this.W.E || { hour: 12, rain: 0 }, h = E.hour; if (h < a || h > b || E.rain > 0.12) return 0; if (U.uSnow.value > 0.25 && !SNOWY[k]) return 0; const m = monthOf(this.g.tod ? this.g.tod.day || 0 : 0), cold = m === 11 || m <= 1 ? 1 : m === 2 || m === 10 ? 0.4 : 0; return c * (1 - cold * (1 - w)) * Math.min(1, 0.45 + Math.min(h - a, b - h) * 0.4); }
  update(dt) {
    if (!this.enabled || !this.W || !this.places.length) return; const t0 = performance.now(), W = this.W, P = W.camPos(), T = W.time; this.sounds.length = 0;
    if (this.last && Math.hypot(P.x - this.last.x, P.z - this.last.z) > 60) { for (const e of [...this.events]) this.end(e, 0); this.jump = 6; this.last = { x: P.x, z: P.z }; this.scanT = 0.1; return; } this.last = { x: P.x, z: P.z }; this.jump = Math.max(0, (this.jump ?? 6) - dt);
    let n = 0; for (const e of this.events) n += e.ppl.length; const cap = CAP[(this.g.settings && this.g.settings.preset) || 'high'] || CAP.high;
    // put away what is far behind; what the rain or the night ends breaks up by itself
    for (const e of [...this.events]) {
      const d = Math.hypot(e.x - P.x, e.z - P.z); e.d = d; if (e.build) { this.go(e); continue; } if (d > FAR || e.ppl.length < e.min && !(e.dogs.length && d < 40)) { this.end(e, 40, d < 60); continue; }
      const E = W.E, late = E && (E.hour > RULES[e.kind][2] + 0.6 || E.hour < RULES[e.kind][1] - 0.6); if (E && (E.rain > 0.25 || late) && !e.close) e.close = T + rr(2, 14); if (e.close && T > e.close && !this.chess(e)) { this.end(e, 60, true); continue; } e.update(dt);
    }
    if ((this.scanT -= dt) <= 0 && W.E) {
      this.scanT = this.jump > 0 ? 0.1 : 0.4; if (n < cap && !this.events.some((e) => e.build)) {
        let best = null, bd = 1e9; for (const q of this.places) { if (q.ev || T < q.rest) continue; const d = Math.hypot(q.x - P.x, q.z - P.z); if (d > NEAR) continue; const fill = this.jump > 0; if (fill ? d < q.r * 0.5 + 5 : d < q.r + 27 || (d < 80 && W.inView(q.x, P.y, q.z, q.r + 2))) continue; if (d < bd) { bd = d; best = q; } }
        if (best) this.start(best, T, cap - n);
      }
    }
    // smoke over the fires
    if ((this.fireT -= dt) <= 0) { this.fireT = 0.14; const S = this.g.player && this.g.player.char && this.g.player.char.props.smoke; if (S) for (const e of this.events) if (e.fire && e.d < 42) { const [x, y, z] = e.fire; S.emit(x + rr(-0.15, 0.15), y, z + rr(-0.1, 0.1), rr(-0.03, 0.03), 0.32, rr(-0.03, 0.03), 0.09, 0.62, rr(2, 3.4), 0.1); } }
    this.stats.events = this.events.length; this.stats.people = n; this.stats.ms = this.stats.ms * 0.95 + (performance.now() - t0) * 0.05;
  }
  start(q, T, left) { const O = {}; let any = 0; for (const k of q.q.ev) { const o = this.odds(k); if (o > 0) { O[k] = o; any = Math.max(any, o); } } q.rest = T + rr(70, 200); if (!any || left < 4 || R() > any) return null; return this.open(q, pickW(O)); }
  open(q, kind) { const e = new Event(this, q, kind); q.ev = e; this.events.push(e); this.go(e); return e; }
  // set up a few people a frame
  go(e) { const end = performance.now() + (this.jump > 0 ? 4 : 1.2); let r; do { r = e.build.next(); } while (!r.done && performance.now() < end); if (!r.done) return; e.build = null; if (r.value === false || e.ppl.length < e.min) this.end(e, 30); else e.ready = true; }
  end(e, rest, walk) { const i = this.events.indexOf(e); if (i >= 0) this.events.splice(i, 1); e.pl.ev = null; e.pl.rest = this.W.time + rest; if (this.g.chess && this.g.chess.lost) this.g.chess.lost(e); if (walk) { for (const p of [...e.ppl]) e.release(p); this.dogsOut(e); } else e.over(); }
  chess(e) { return !!(this.g.chess && this.g.chess.active && this.g.chess.ev === e); }
  dogsOut(e) { if (this.dogs) for (let i = this.dogs.length - 1; i >= 0; i--) if (this.dogs[i].ev === e) this.dogs.splice(i, 1); e.dogs.length = 0; }
  clear() { for (const e of [...this.events]) this.end(e, 0); }
  present() { const T = this.things; T.begin(); for (const e of this.events) if (e.d === undefined || e.d < 100) e.present(T); T.end(); }
  // what is played nearest to (x, z)
  music(x, z) { let b = null, bd = 48; for (const e of this.events) { if (!e.tune) continue; const d = Math.hypot(e.x - x, e.z - z); if (d < bd) { bd = d; b = e; } } return b ? { x: b.x, y: b.y + 1, z: b.z, style: b.tune, d: bd } : null; }
}
void wrapA; void ss;
