// Ordering at a counter (interiors/build.js: B.till), after the card has been read (ui/rail.js):
//
//   the player pays; whoever stands behind the counter rings it up
//   a café, a restaurant   "Eat here" or "Take away?"
//     eat here             the player walks to a free table and sits down, the waiter fetches the
//                          dish at the counter and brings it; from there on the player eats by
//                          themselves (player/meal.js) until they get up
//     take away            a paper bag comes over the counter and goes into the backpack
//   a bar, a club          the bartender takes a glass, pours or shakes, pushes it over, and the
//                          player drinks it at the counter
//
// The camera flies round the two of them meanwhile (shop/camera.js). What stands on a table is
// cleared away once the player has gone some way from it.
import * as THREE from 'three';
import { Dish } from './serving.js';
import { tableAt, clearTable } from './table.js';
import { findPath } from './path.js';
import { Walk } from './walk.js';
import { isBar, BYFOOD } from './menu.js';
import { money, BAG_MAX } from './wardrobe.js';
import { handPoint } from '../world/npc/pose.js';

const { sin, cos, hypot, atan2, max, min } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, wrapA = (a) => atan2(sin(a), cos(a));
const AWAY = 9, FAR = 4.4;                         // dishes go when the player is this far; a waiter further off than this is met on the way
const SHAKEN = /^(coupe|martini|hurricane|tikimug|copper)$/, NOSEAT = /toilet|swing|treadmill|bath/i;
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _u = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

export class Order {
  constructor(checkout) { this.co = checkout; this.g = checkout.g; this.on = null; this.served = []; this.props(); }
  static path = findPath; static table = tableAt; static food = BYFOOD;
  get rooms() { return this.g.people.rooms; }
  get meal() { return this.g.player.anim.items.meal; }

  // ------------------------------------------------------------ may it be ordered
  seats(B) { return B.seats.filter((s) => !s.npc && s.h > 0.05 && !NOSEAT.test(s.label)); }
  dine(v, B) { return !isBar(v) && v.kind !== 'konbini' && v.kind !== 'minimart' && B.seats.some((s) => !NOSEAT.test(s.label) && s.table !== null); }
  refuse(v, it) {
    const W = this.g.wardrobe, B = this.g.interiors.built.get(v.id); if (W.money < it.eu) return `Not enough money: ${money(it.eu - W.money)} short.`;
    if (!isBar(v) && B && !this.dine(v, B) && W.bag.length >= BAG_MAX) return `Your backpack is full (${BAG_MAX} of ${BAG_MAX}).`; return null;
  }
  start(v, it) {
    const g = this.g, B = g.interiors.built.get(v.id), no = this.refuse(v, it); if (no) return no; if (this.co.active) return null;
    if (!B || !B.till || !B.nav) return 'There is nobody at the counter.'; const why = this.co.ready(); if (why) return why;
    const walk = new Walk(g, B, B.till); if (!walk.path) return 'You cannot get to the counter from here.';
    const S = (this.on = { v, it, B, T: B.till, bar: isBar(v), ph: 'walk', t: 0, all: 0, walk }); this.co.begin(); this.co.watch(B, S.walk); this.to(S, 'walk'); return null;
  }
  to(S, ph) { S.ph = ph; S.t = 0; }
  clerk(S) { return this.rooms.clerk(S.v); }
  snd(type, x, y, z) { this.g.interiors.sounds.push({ type, x, y, z }); }
  at(S, type) { const T = S.T; this.snd(type, T.x + sin(T.yaw) * 0.6, T.y + 1.1, T.z + cos(T.yaw) * 0.6); }

  // ------------------------------------------------------------ every frame, before the player moves
  update(dt, skip) {
    this.clean(dt); const S = this.on; if (!S) return; const g = this.g, P = g.player, T = S.T, C = P.script; S.t += dt; S.all += dt; const t = S.t, t0 = t - dt, hit = (x) => t0 < x && t >= x;
    if (g.interiors.inside !== S.v && S.all > 1 && S.ph !== 'end') { this.stop(); return; }
    if (S.ph !== 'ask' && t > 28) { this.jump(S); return; } const may = S.all > 0.5 && !/^(walk|turn|pay|ask)$/.test(S.ph); this.co.hint(may); if (skip && may) { this.jump(S); return; }
    switch (S.ph) {
      case 'walk': if (S.walk.step(dt, C)) this.to(S, 'turn'); break;
      case 'turn': if (this.co.turn(dt, T, t)) { this.to(S, 'pay'); P.anim.playEmote('card', true); this.co.watch(S.B); } break;
      case 'pay': {
        this.co.face(dt, T.yaw); this.co.cardAt(t); const c = this.clerk(S);
        if (hit(1.15)) { g.wardrobe.spend(S.it.eu); this.at(S, 'till'); S.paid = true; } if (c && hit(1.0)) c.giveT = 0.7;
        if (t < 1.95) break; if (S.bar) { this.pour(S); break; }
        const W = g.wardrobe, room = W.bag.length < BAG_MAX, sit = this.dine(S.v, S.B); if (!sit) { this.to(S, 'bag'); break; }
        const seat = (S.seat = this.pickSeat(S)); this.to(S, 'ask');
        g.choice.ask(S.it.drink ? 'Drink it here?' : 'Eat here?', S.it.n, [{ label: S.it.drink ? 'Drink here' : 'Eat here', icon: S.it.drink ? 'drink' : 'food', sub: 'Take a table', no: seat ? null : 'Every table is taken' }, { label: 'Take away', icon: 'bag', sub: `Backpack ${W.bag.length} of ${BAG_MAX}`, no: room ? null : `Backpack is full (${BAG_MAX} of ${BAG_MAX})` }], (i) => { if (this.on === S) { if (i) this.to(S, 'bag'); else this.toTable(S); } });
        if (!seat && !room) { g.hud.show(null); this.refund(S); } break;
      }
      case 'ask': this.co.face(dt, T.yaw); if (g.hud.open !== 'ask' && g.hud.open === null && t > 0.2) this.to(S, 'bag'); break;
      case 'bag': this.co.face(dt, T.yaw); this.bagOver(S, t, hit); break;
      case 'seat': if (S.walk.step(dt, C)) { C.len = 0; g.interiors.sitDown(P, S.seat); this.to(S, 'serve'); } this.waiter(S, dt); break;
      case 'serve': this.waiter(S, dt); break;
      case 'mix': this.co.face(dt, T.yaw); this.mixing(S, dt, t, hit); break;
      case 'drink': this.co.face(dt, T.yaw); if (!this.meal.on || this.meal.on.done && !this.meal.on.act) { if (!S.out) S.out = t; if (t - S.out > 0.45) this.finish(S); } break;
    }
  }
  // the scene to its end at once
  jump(S) {
    if (S.ph === 'bag') { if (!S.packed) this.pack(S); this.finish(S); }
    else if (S.ph === 'seat' || S.ph === 'serve') { const P = this.g.player; if (this.g.interiors.seated !== S.seat) { P.pos.x = S.seat.step.x; P.pos.z = S.seat.step.z; this.g.interiors.sitDown(P, S.seat); } this.setDown(S); this.finish(S); }
    else if (S.ph === 'mix' || S.ph === 'drink') { const M = this.meal.on; let left = 1; if (M && M.it === S.it) { left = M.left / M.n; M.left = 0; } if (left > 0) this.g.player.anim.subEvents.push({ type: 'dose', id: 'alcohol', amount: S.it.alc * 1.15 * left }); this.meal.stop(); if (S.D) { S.D.setLeft(0); this.keep(S, S.D, S.spot); S.D = null; } this.finish(S); }
    else this.stop();
  }
  refund(S) { this.g.wardrobe.earn(S.it.eu); this.g.hud.note('No table and no room in your backpack: you got your money back.'); this.finish(S); }
  finish(S) { if (this.on !== S) return; this.free(S); this.on = null; this.co.over(); if (S.said) this.g.hud.note(S.said); }
  stop() { const S = this.on; if (!S) return; if (S.paid && !S.packed && !S.down && S.ph !== 'drink') this.g.wardrobe.earn(S.it.eu); this.free(S); this.on = null; if (this.g.hud.open === 'ask') this.g.hud.show(null); this.co.over(); }
  // whoever helped goes back to their place
  free(S) {
    const c = this.clerk(S), W = S.W; for (const p of [c, W]) if (p) { p.kt.hold = p.kt.mix = p.kt.pour = 0; p.hold = null; } if (W && !W.gone && W.room) this.rooms.back(W); if (S.D && !S.down && !this.served.some((d) => d.D === S.D)) S.D.dispose(); this.shaker.visible = this.bottle.visible = this.jet.visible = false;
  }

  // ------------------------------------------------------------ to go
  bagOver(S, t, hit) {
    const P = this.g.player, c = this.clerk(S), co = this.co;
    if (hit(0.02) || !S.bagged) { S.bagged = true; this.at(S, 'cloth'); if (c) c.giveT = 1.2; } if (t >= 0.55 && !S.took) { S.took = true; P.anim.playEmote('take', true); }
    co.bagAt(S.T, t, 0.15, 0.95, 1.25, 2.25, S.B); if (hit(2.25)) { this.at(S, 'zip'); this.pack(S); } if (t >= 3.0) this.finish(S);
  }
  pack(S) { const W = this.g.wardrobe; S.packed = true; W.bag.push('f:' + S.it.id); W.save(); S.said = `${S.it.n} is in your backpack (${W.bag.length} of ${BAG_MAX}). Have it whenever you like: Tab, Misc.`; }

  // ------------------------------------------------------------ a table
  // a free place with a table in front of it that one can walk to and that can be served
  pickSeat(S) {
    const { B, T } = S, all = B.seats, L = this.seats(B).filter((s) => s.table !== null).map((s) => {
      const e = this.step(B, s); if (!e) return { s, c: 1e9 }; let c = hypot(e.x - T.x, e.z - T.z) * 0.28 + Math.random() * 1.6 + (s.h > 0.6 ? 1.3 : 0); for (const q of all) if (q !== s && q.npc && hypot(q.cx - s.cx, q.cz - s.cz) < 1.05) c += 2.6; if (this.rooms.stood(e.x, e.z, 0.4)) c += 1.5; return { s, c };
    }).filter((q) => q.c < 1e8).sort((a, b) => a.c - b.c);
    for (const { s } of L.slice(0, 16)) {
      if (!findPath(B.nav, T.x, T.z, s.step.x, s.step.z)) continue; const t = tableAt(B, s); if (!t) continue; const f = this.serveSpot(S, s, t); if (!f) continue; S.from = f; S.tab = t; return s;
    } return null;
  }
  // the floor beside a seat from which one sits down (in a booth: the aisle, and slides in)
  step(B, s) {
    if (s.step !== undefined) return s.step; s.step = null; const N = B.nav, col = this.g.collision, L = [], y = s.y + 1.25, R = 1.35, i0 = Math.max(0, Math.floor((s.cx - R - N.x0) / N.g)), i1 = min(N.nx - 1, Math.ceil((s.cx + R - N.x0) / N.g)), j0 = Math.max(0, Math.floor((s.cz - R - N.z0) / N.g)), j1 = min(N.nz - 1, Math.ceil((s.cz + R - N.z0) / N.g));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (N.seen[j * N.nx + i]) { const x = N.x0 + (i + 0.5) * N.g, z = N.z0 + (j + 0.5) * N.g, d = hypot(x - s.cx, z - s.cz); if (d < R) L.push([d + hypot(x - s.sx, z - s.sz) * 0.15, x, z, d]); }
    L.sort((a, b) => a[0] - b[0]); for (const [, x, z, d] of L.slice(0, 40)) if (d < 0.3 || col.cast(x, y, z, (s.cx - x) / d, 0, (s.cz - z) / d, d, 0.06) >= d - 0.3) return (s.step = { x, z }); return null;
  }
  // where the waiter stands to put it down
  serveSpot(S, s, t) {
    const N = S.B.nav, col = this.g.collision; let best = null, bs = 1e9; const y = s.y + 1.12;
    for (let j = 0; j < N.nz; j++) { const z = N.z0 + (j + 0.5) * N.g; if (Math.abs(z - t.z) > 1.25) continue; for (let i = 0; i < N.nx; i++) {
      const x = N.x0 + (i + 0.5) * N.g; if (Math.abs(x - t.x) > 1.25 || !N.seen[j * N.nx + i]) continue; const d = hypot(x - t.x, z - t.z); if (d > 1.25 || hypot(x - s.cx, z - s.cz) < 0.5 || hypot(x - s.x, z - s.z) < 0.42) continue;
      let c = Math.abs(d - 0.5) * 2.4 + hypot(x - S.T.x, z - S.T.z) * 0.05; if (this.g.interiors.built.get(S.v.id).seats.some((q) => q.npc && hypot(q.cx - x, q.cz - z) < 0.42)) c += 2; if (c >= bs) continue;
      if (col.cast(x, y, z, (t.x - x) / d, 0, (t.z - z) / d, d, 0.04) < d - 0.03) continue; bs = c; best = { x, z, yaw: atan2(t.x - x, t.z - z), d };
    } } return best;
  }
  toTable(S) {
    const g = this.g, P = g.player, s = S.seat; if (!s) { this.to(S, 'bag'); return; } if (P.anim.emoting) P.anim.stopEmote();
    S.walk = new Walk(g, S.B, s.step, 0.12); if (!S.walk.path) S.walk.path = [s.step]; s.npc = 'player'; S.held = s; clearTable(S.B, S.tab); this.to(S, 'seat'); S.W = this.rooms.waiter(S.v); S.job = 'fetch'; S.jt = 0;
    // both of them at the table; on the way there it looks at the player
    const h = s.y + s.h + 0.72, f = S.from; this.co.cam.frame([{ x: s.cx, y: h, z: s.cz, yaw: s.yaw }, { x: f.x, y: s.y + 1.45, z: f.z, yaw: f.yaw }], { skip: [S.W], also: [{ x: S.tab.x, y: S.tab.y + 0.06, z: S.tab.z }], y: s.y, look: () => { const p = P.pos; if (this.on !== S || S.ph !== 'seat') return _u.set((s.cx + f.x) / 2, s.y + 1.0, (s.cz + f.z) / 2); return _u.set(p.x, p.y + 1.15, p.z); } });
  }
  // the waiter's part: to the counter, take the dish, over to the table, put it down, back again
  waiter(S, dt) {
    const W = S.W, g = this.g, R = this.rooms; S.jt += dt; const ready = S.ph === 'serve';
    if (!W || W.gone || !W.room) { if (ready && S.t > 1.6) { this.setDown(S); this.finish(S); } return; }
    if (S.job === 'fetch') {
      if (!S.sent && hypot(g.player.pos.x - S.T.x, g.player.pos.z - S.T.z) > 1.15) { S.sent = true; if (!R.go(W, S.T.x, S.T.z, (p) => this.arrive(S, p, 'take'))) this.arrive(S, W, 'take'); }
      if (ready && S.t > 1.4 && !this.seen(W)) this.arrive(S, W, 'take', true);
    } else if (S.job === 'take') {
      W.yawT = S.T.yaw; if (S.jt > 0.45 && !S.D) this.lift(S, W); if (S.jt > 1.0 && ready && S.t > 0.7) { S.job = 'bring'; S.jt = 0; if (!R.go(W, S.from.x, S.from.z, (p) => this.arrive(S, p, 'serve'))) this.arrive(S, W, 'serve'); this.nearer(S, W); }
    } else if (S.job === 'bring') { if (S.jt > 9) this.arrive(S, W, 'serve', true); }
    else if (S.job === 'serve') {
      const t = S.tab, d = hypot(W.x - t.x, W.z - t.z); W.yawT = atan2(t.x - W.x, t.z - W.z); if (S.jt < 0.3 && Math.abs(wrapA(W.yaw - W.yawT)) > 0.3) { S.jt = min(S.jt, 0.1); S.tw = (S.tw || 0) + dt; if (S.tw < 1.2) return; }
      const k = ss(0.12, 0.85, S.jt), sc = W.sc, lift = W.L.lift * sc; W.hold = { x: 0, y: 1.06 + ((t.y - W.y - lift) / sc + 0.03 - 1.06) * k, z: 0.33 + (d / sc - 0.33) * k, r: S.rad, down: k }; S.put = ss(0.45, 0.95, S.jt);
      if (S.jt >= 0.95 && !S.down) { this.setDown(S); W.kt.hold = 0; } if (S.jt >= 1.2) { W.kt.bow = 1; } if (S.jt >= 1.75) { W.kt.bow = 0; this.finish(S); }
    }
  }
  arrive(S, W, job, there = false) {
    if (this.on !== S) return; W.st = 'duty'; W.path = null; W.v = 0; S.job = job; S.jt = 0; if (there) { const q = job === 'take' ? S.T : S.from; W.x = q.x; W.z = q.z; W.yaw = W.yawT = job === 'take' ? S.T.yaw : S.from.yaw; if (job === 'take') S.jt = 0.4; else if (!S.D) this.lift(S, W); }
  }
  lift(S, W) { const D = (S.D = new Dish(S.it, this.co.mats)), b = D.bounds; this.g.scene.add(D.root); S.rad = clamp(max(b.max.x - b.min.x, b.max.z - b.min.z) / 2, 0.035, 0.17); S.who = W; W.kt.hold = 1; W.hold = { x: 0, y: 1.06, z: 0.33, r: S.rad, down: 0 }; S.put = 0; this.at(S, 'plate'); }
  // is somebody in the picture
  seen(p) { return this.sees(p.x, p.y, p.z); }
  sees(x, y, z) { const F = this._f || (this._f = new THREE.Frustum()), c = this.g.camera, m = this._m || (this._m = new THREE.Matrix4()); F.setFromProjectionMatrix(m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); const s = this._s || (this._s = new THREE.Sphere(new THREE.Vector3(), 0.8)); s.center.set(x, y + 0.9, z); return F.intersectsSphere(s); }
  // a long way through a big room is not worth watching: they are met on the last part of it
  nearer(S, W) {
    const P = W.path; if (!P || this.seen(W)) return; let L = hypot(P[0].x - W.x, P[0].z - W.z); for (let i = 1; i < P.length; i++) L += hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z);
    for (let left = 7; left >= FAR; left -= 0.4) { if (L <= left) continue; let go = L - left, x = W.x, z = W.z; for (let i = 0; i < P.length; i++) { const d = hypot(P[i].x - x, P[i].z - z); if (d < go) { go -= d; x = P[i].x; z = P[i].z; continue; } const nx = x + (P[i].x - x) * go / (d || 1), nz = z + (P[i].z - z) * go / (d || 1); if (left > FAR + 0.3 && this.sees(nx, W.y, nz)) break; if (this.rooms.stood(nx, nz, 0.4, W)) break; W.x = nx; W.z = nz; W.pi = i; W.yaw = W.yawT = atan2(P[i].x - nx, P[i].z - nz); return; } }
  }
  // the dish on the table, and the player begins
  setDown(S) {
    if (S.down) return; const t = S.tab, s = S.seat; S.down = true; if (!S.D) { S.D = new Dish(S.it, this.co.mats); this.g.scene.add(S.D.root); } const D = S.D, at = new THREE.Vector3(t.x, t.y, t.z); D.root.position.copy(at); D.root.rotation.set(0, s.yaw + Math.PI, 0); this.snd('plate', t.x, t.y, t.z);
    this.keep(S, D, at, s); this.eat(this.served[this.served.length - 1], 1.1);
  }
  eat(d, wait = 0.6) { const M = this.meal.sit(d.it, d.D, d.at, { wait, left: d.D.left, yaw: d.seat ? d.seat.yaw + Math.PI : 0 }); d.M = M; }
  keep(S, D, at, seat = null) { this.served.push({ D, at: at.clone(), it: S.it, v: S.v, seat, M: null }); }
  // what the player has left behind: gone when they are some way off
  clean(dt) {
    const g = this.g, p = g.player.pos, I = g.interiors; for (let i = this.served.length - 1; i >= 0; i--) {
      const d = this.served[i], s = d.seat, here = s && I.seated === s; if (s && s.npc === 'player' && !here && !(this.on && this.on.seat === s)) s.npc = null; if (here) s.npc = 'player';
      if (d.M && this.meal.on !== d.M) d.M = null;
      // back at the same table: go on with it
      if (here && !d.M && !this.meal.on && !d.D.gone && d.D.left > 0.03 && !this.on && !g.player.anim.items.busy) this.eat(d);
      const far = hypot(d.at.x - p.x, d.at.z - p.z) > AWAY || Math.abs(d.at.y - p.y) > 4 || (I.inside !== d.v && hypot(d.at.x - p.x, d.at.z - p.z) > 5); if (far && !d.M) { if (s && s.npc === 'player') s.npc = null; d.D.dispose(); this.served.splice(i, 1); }
    } void dt;
  }

  // ------------------------------------------------------------ at the bar
  props() {
    const M = (c, r, m = 0, o = 1) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, transparent: o < 1, opacity: o }), L = (p, m, n = 20) => { const q = new THREE.Mesh(new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), n), m); q.frustumCulled = false; return q; };
    const add = (g) => { g.visible = false; this.g.scene.add(g); return g; };
    this.shaker = add(L([[0.0001, -0.095], [0.032, -0.095], [0.041, 0.03], [0.042, 0.034], [0.036, 0.07], [0.022, 0.086], [0.021, 0.105], [0.0001, 0.108]], M('#c9ccd0', 0.22, 0.85)));
    // (its neck at the origin, the body along +Y)
    this.bottle = add(new THREE.Group()); this.glassM = M('#2c4a30', 0.12, 0, 0.86); this.bottle.add(L([[0.0001, 0.0], [0.0125, 0.0], [0.0135, 0.012], [0.0125, 0.02], [0.0135, 0.075], [0.034, 0.12], [0.036, 0.135], [0.036, 0.29], [0.0001, 0.292]], this.glassM), L([[0.0364, 0.165], [0.0364, 0.25]], M('#ece4d0', 0.8)));
    this.jet = add(new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0028, 1, 7), M('#e8c878', 0.15, 0, 0.8)));
  }
  pour(S) {
    const T = S.T, B = S.B, t = tableAt(B, S.fake || (S.fake = { cx: T.x, cz: T.z, y: T.y, yaw: T.yaw, h: 0.62 })) || { x: T.x + sin(T.yaw) * 0.55, y: T.y + (T.h || 1.05) + 0.004, z: T.z + cos(T.yaw) * 0.55, d: 0.55, clear: [] }; clearTable(B, t); S.spot = new THREE.Vector3(t.x, t.y, t.z);
    const D = (S.D = new Dish(S.it, this.co.mats)), b = D.bounds, c = this.clerk(S); S.rad = clamp(max(b.max.x - b.min.x, b.max.z - b.min.z) / 2, 0.03, 0.09); S.tall = b.max.y; D.setLeft(0.02); D.root.visible = false; this.g.scene.add(D.root); S.who = c;
    // first on the bartender's side, then pushed over
    const back = clamp((T.gap || 0.8) - t.d - 0.1, 0.06, 0.24); S.near = new THREE.Vector3(t.x + sin(T.yaw) * back, t.y, t.z + cos(T.yaw) * back); S.shake = SHAKEN.test(S.it.k); S.t1 = S.shake ? 2.05 : 0.8; const col = D.liquids[0] ? D.liquids[0][4] : '#d8b060'; this.jet.material.color.set(col); this.glassM.color.set(/beer|pint/.test(S.it.k) ? '#5a3414' : '#2c4a30'); this.to(S, 'mix'); D.root.rotation.y = T.yaw + Math.PI;
    if (c) { c.kt.hold = 1; c.hold = { x: 0, y: 0.72, z: 0.24, r: S.rad, down: 1, side: 0 }; }
  }
  // the point (x, y, z) as seen by somebody
  frameOf(p, q, o) { const dx = q.x - p.x, dz = q.z - p.z, c = cos(p.yaw), s = sin(p.yaw), k = p.sc; o.x = (dx * c - dz * s) / k; o.z = (dx * s + dz * c) / k; o.y = (q.y - p.y - p.L.lift * k) / k; return o; }
  mixing(S, dt, t, hit) {
    const c = this.clerk(S), D = S.D, t1 = S.t1, t2 = t1 + 1.25, t3 = t2 + 0.75; if (c) { c.kt.till = 0; }
    if (c && !c.gone) {
      const n = this.frameOf(c, S.near, {}), h = c.hold || (c.hold = { r: S.rad });
      if (t < 0.7) { const k = ss(0.05, 0.62, t); h.x = n.x * k; h.y = 0.74 + (n.y + 0.03 - 0.74) * k; h.z = 0.24 + (n.z - 0.24) * k; h.r = S.rad; h.down = 1; h.one = 0; S.put = ss(0.4, 0.68, t); if (t > 0.12) D.root.visible = true; }
      else if (t < t1) { S.put = 1; c.kt.hold = S.shake ? 0 : 1; c.kt.mix = S.shake && t < t1 - 0.25 ? 1 : 0; if (S.shake && (hit(0.95) || t > 0.95 && !S.sh)) { S.sh = 1; this.at(S, 'shake'); } }
      else if (t < t2) { c.kt.mix = 0; c.kt.hold = 0; c.kt.pour = t < t2 - 0.12 ? 1 : 0; const k = this.frameOf(c, { x: S.near.x, y: S.near.y + S.tall + 0.1, z: S.near.z }, {}); c.pourAt = k; if (!S.po && t > t1 + 0.2) { S.po = 1; this.at(S, 'pour'); } }
      else { c.kt.pour = 0; c.kt.hold = 1; const k = ss(t2 + 0.2, t3, t), g = this.frameOf(c, _v.lerpVectors(S.near, S.spot, k), {}); h.x = g.x; h.y = g.y + 0.05; h.z = g.z; h.r = S.rad; h.one = 1; h.down = 1; S.slide = k; }
    } else { D.root.visible = t > 0.5; S.put = 1; S.slide = ss(t2, t3, t); }
    const f = ss(t1 + 0.25, t2 - 0.1, t); if (f > 0.02 && f - (S.fl || 0) > 0.04) { S.fl = f; D.setLeft(f); } if (t > t2) D.setLeft(1);
    if (t >= t3 + 0.1) { S.slide = 1; D.root.position.copy(S.spot); this.snd('glass', S.spot.x, S.spot.y, S.spot.z); if (c) { c.kt.hold = 0; } this.served.push({ D, at: S.spot.clone(), it: S.it, v: S.v, seat: null, M: null }); const M = this.meal.sit(S.it, D, S.spot, { wait: 0.15, stand: true, sips: 3, yaw: S.T.yaw + Math.PI, lean: 0.22 }); this.served[this.served.length - 1].M = M; S.D = null; S.down = true; this.to(S, 'drink'); }
  }

  // ------------------------------------------------------------ what is carried, after everybody's pose is set
  present() {
    const S = this.on; if (!S) return; const D = S.D, w = S.who;
    if (D && !S.down && w && !w.gone && w.posed) {
      if (S.ph === 'mix') { if (S.slide) D.root.position.lerpVectors(S.near, S.spot, S.slide); else if (S.put >= 1) D.root.position.copy(S.near); else { handPoint(w, 0, _v); handPoint(w, 1, _w); _v.lerp(_w, 0.5); _v.y -= 0.045; D.root.position.lerpVectors(_v, S.near, S.put || 0); } }
      else { handPoint(w, 0, _v); handPoint(w, 1, _w); _v.lerp(_w, 0.5); _v.y += 0.012; const k = S.put || 0; D.root.position.copy(_v); if (k) { _w.set(S.tab.x, S.tab.y, S.tab.z); D.root.position.lerp(_w, k); } D.root.rotation.set(0, k ? w.yaw + wrapA(S.seat.yaw + Math.PI - w.yaw) * k : w.yaw, 0); }
    }
    if (S.ph !== 'mix' || !w || w.gone) { this.shaker.visible = this.bottle.visible = this.jet.visible = false; return; }
    const k = w.k.mix || 0, q = w.k.pour || 0, sh = this.shaker, bo = S.shake ? sh : this.bottle; this.bottle.visible = this.jet.visible = false; sh.visible = S.shake && (k > 0.35 || q > 0.2);
    if (sh.visible && k > q) { handPoint(w, 0, _v); handPoint(w, 1, _w); sh.position.lerpVectors(_v, _w, 0.5); _u.subVectors(_w, _v).normalize(); _u.y += 0.5; sh.quaternion.setFromUnitVectors(UP, _u.normalize()); }
    if (q > 0.2) {
      // the neck over the glass, the rest of it back to the hand
      bo.visible = true; const tip = _v.set(S.near.x, S.near.y + S.tall + 0.045, S.near.z); handPoint(w, 1, _w); _u.subVectors(_w, tip); const d = _u.length(); _u.divideScalar(d || 1); if (_u.y < 0.12) { _u.y = 0.12; _u.normalize(); }
      if (S.shake) { bo.quaternion.setFromUnitVectors(UP, _u.clone().negate()); bo.position.copy(tip).addScaledVector(_u, 0.107); } else { bo.quaternion.setFromUnitVectors(UP, _u); bo.position.copy(tip); }
      const f = S.fl || 0, run = S.t > S.t1 + 0.22 && S.t < S.t1 + 1.15; if (run && q > 0.6) { const y1 = tip.y, y0 = S.near.y + 0.012 + S.tall * 0.62 * f, J = this.jet; J.visible = y1 - y0 > 0.01; J.scale.set(1, y1 - y0, 1); J.position.set(tip.x, (y1 + y0) / 2, tip.z); }
    }
  }
}
