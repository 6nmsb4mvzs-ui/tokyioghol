// Eating and drinking what was bought (shop/order.js): at a table, from the plate the waiter has
// brought, or on the way, out of the paper bag. It goes on by itself until nothing is left, the
// player gets up or puts it away.
//
//   a cup or a glass   picked up, a sip or two, put down again (on the way: kept in the hand)
//   a hand food        held in the hand, bite by bite
//   anything else      with chopsticks, a fork, a spoon or the fingers: a piece from the plate, the
//                      bowl or the box to the mouth, over and over
//
// The dish itself (shop/serving.js) knows what is left on it.
import * as THREE from 'three';
import { pickWay, SIPS as HOW, BITES as BHOW, BITE_W } from './vary.js';
import { clamp, lerp, sstep, placeHand, handFrame, armIK, chestFrame, SCALE, HIP_Y } from './ik.js';
import { Dish, biteAxis } from '../shop/serving.js';
import { LIPS } from './gear.js';

const DUR = { grab: 0.95, put: 0.9, sip: 2.15, bite: 1.8, dine: 2.7 };
const ease = (t) => t * t * (3 - 2 * t);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _o = new THREE.Vector3(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _p2 = new THREE.Vector3(), _s2 = new THREE.Vector3();
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _g = new THREE.Vector3(), _h = new THREE.Vector3();
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), LIE = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
// in hand space (see items.js): where fingertips meet, and where the tip of what they hold is
const pinch = (sd, o) => o.set(-sd * 0.03, -0.094, 0.026);
const DIR = (sd, o) => o.set(-sd * 0.52, -0.8, 0.3).normalize();
// how the arm turns so that the tool's tip (or what the fingers hold) comes to the lips without the
// hand in the face: pole of the elbow, way of the palm, twist, wrist (found by search over the seat's leans)
const MOUTH = { sticks: [[2.57, -1.16, -1.3], [-0.84, -0.04, -1.05], 0.46, -0.41, -0.48], fork: [[1.24, -2.51, -0.85], [-0.24, 0.45, -0.54], -0.99, -0.35, -0.43], hand: [[0.84, -0.94, 0.43], [0.07, -1.15, 0.08], 0.83, -0.33, 0.5] };
MOUTH.spoon = MOUTH.fork;
const TOOL = { sticks: 0.15, fork: 0.115, spoon: 0.115, hand: 0.0 };
const SIPS = { shot: 1, coffee: 5, tokkuri: 3, masu: 4, rocks: 4, martini: 4, coupe: 4, flute: 5, matcha: 4 };
const PIECES = 11, BITES = 6;
// several of them on one plate, eaten one after the other: how many, if the card does not say
const MANY = { sando: 2, onigiri: 2, dango: 3, sticks: 3, taiyaki: 1 };
// what stands on something that stays on the table (a saucer, a tray, the flask)
const SPLIT = /^(coffee|latte|teacup|tokkuri|matcha|shot|burger)$/;

export class Meal {
  constructor(items) { this.I = items; this.A = items.A; this.c = items.c; this.on = null; this.tools = null; this.bit = null; }
  // the scene the figure stands in
  get world() { return this.c.root.parent; }

  // at a table (or a counter): D stands at the world point `at`
  // (o: { wait: seconds before the first bite, left, yaw, stand: at a counter, on one's feet, sips: so many and no longer, lean })
  sit(it, D, at, o = {}) {
    this.stop(); const M = (this.on = this.make(it, D, 'table', at, o)); M.wait = o.wait ?? 0.8; M.yaw = o.yaw || 0; M.stand = !!o.stand; M.lean = o.lean || 0; if (o.sips && M.way === 'cup') { M.n = o.sips; M.left = Math.max(1, Math.round((o.left ?? 1) * M.n)); M.hurry = true; } return M;
  }
  // out of the bag, `left` of it still there; back: called with what is left when it is put away
  out(it, left, h, back) {
    this.stop(); const pack = it.pack, many = this.many(it), D = pack === 'hand' ? new Dish(it, null, { opt: many > 1 ? { bare: true, n: 1 } : { bare: true } }) : new Dish(it, null, { pack }); if (many < 2 || pack !== 'hand') D.setLeft(left); this.world.add(D.root);
    const M = (this.on = this.make(it, D, 'hand', null, { left })); M.back = back; if (M.way === 'hand') D.setLeft(this.piece(M)); M.h = M.way === 'dine' ? 1 : h; this.start(M, 'take'); M.vis = false; return M;
  }
  make(it, D, place, at, o) {
    const way = it.by === 'cup' ? 'cup' : it.by === 'hand' && it.pack === 'hand' ? 'hand' : 'dine', many = way === 'hand' ? this.many(it) : 1, per = many > 1 ? 4 : BITES, n = way === 'cup' ? SIPS[it.k] || 6 : way === 'hand' ? many * per : PIECES, b = D.bounds, left = o.left ?? 1;
    return { it, D, many, per, place, way, at: at ? at.clone() : null, n, left: Math.max(1, Math.round(left * n)), h: 0, act: null, wait: 1, held: false, vis: true, tall: b.max.y - b.min.y, r: Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2, said: false, yaw: 0, dose: o.dose !== false, onDone: o.onDone || null };
  }
  many(it) { return MANY[it.k] ? (it.o && it.o.n) || MANY[it.k] : 1; }
  // how much is left of the piece in the hand
  piece(M) { return M.left <= 0 ? 0 : (((M.left - 1) % M.per) + 1) / M.per; }
  // those still on the plate
  plate(M, r) {
    const D = M.D; if (M.shelf) { M.shelf.root.visible = false; M.shelf = null; } if (D.food) D.food.visible = false; if (r < 1) return;
    const Q = (M.shelf = new Dish(M.it, D.plain ? null : D.M, { opt: { n: r } })); for (const k of ['vessel', 'tools', 'glass']) if (Q[k]) Q[k].visible = false; Q.root.position.copy(D.root.position); Q.root.quaternion.copy(D.root.quaternion); D.root.parent.add(Q.root); D.parts.push(Q);
  }
  // is an arm needed
  uses(i) { const M = this.on; if (!M || (!M.held && !M.act && M.place === 'hand')) return false; if (M.way === 'dine') return M.done ? false : M.place === 'hand' ? true : i === 0; return (M.held || !!M.act) && i === M.h; }
  get lips() { return LIPS; }
  get mouthBusy() { const M = this.on, a = M && M.act; return !!a && (a.name === 'sip' || a.name === 'bite' || a.name === 'dine') && a.t > 0.3; }
  start(M, name) { M.act = { name, t: 0, dur: DUR[name] * (name === 'dine' ? 0.92 + Math.random() * 0.25 : 1), v: 0 }; if (!this.A.fpNow) { if (name === 'sip') { M.act.v = this.sipV = pickWay([2, 1.2, 1.6, 1], this.sipV || 0); M.act.dur = HOW[M.act.v].dur; } else if (name === 'bite') { M.act.v = this.biteV = pickWay(BITE_W, this.biteV || 0); M.act.dur = BHOW[M.act.v].dur; } else if (name === 'dine') M.act.v = pickWay([2, 1.2, 1.2, 0.8]); } // (the backpack comes round for it: pack.js)
    if (name === 'take' || name === 'stow') { const dine = M.way === 'dine', h = dine ? 1 : M.h, a = this.I.pack.begin(name, h, this.A.lastS || {}, { big: dine, carry: (Q) => (dine ? this.under(Q, this.A.lastS) : this.I.carryArm(Q, this.A.lastS, h)) }); M.act.dur = dine && name === 'take' ? a.end : a.free; M.act.grab = a.grab; } }
  // everything away at once; a glass from a table is put back on it
  stop(keep = false) {
    const M = this.on; if (!M) return; this.on = null; if (this.tools) for (const k in this.tools) this.tools[k].visible = false; if (this.bit) this.bit.visible = false; if (M.D && M.D.tools) M.D.tools.visible = true;
    if (M.place === 'hand') { M.D.dispose(); if (!keep && M.back && M.left > 0) M.back(M.left / M.n); } else { this.rest(M); if (M.left <= 0) M.D.setLeft(0); }
  }
  rest(M) { if (M.hand) { if (M.way === 'hand') { M.hand.root.visible = false; if (M.many > 1) this.plate(M, Math.ceil(M.left / M.per)); else if (M.left > 0 && M.D.food && !SPLIT.test(M.it.k)) { M.D.food.visible = true; M.D.setLeft(M.left / M.n); } } else this.stand(M, M.hand.root); return; } if (M.at) this.stand(M, M.D.root); }
  stand(M, R) { R.position.copy(M.at); R.quaternion.setFromAxisAngle(_a.set(0, 1, 0), M.yaw); R.scale.setScalar(1); R.visible = true; }
  // put away (from the menu)
  stow() { const M = this.on; if (!M || M.place !== 'hand') return false; if (M.act && M.act.name !== 'take') M.act = null; if (!M.act) this.start(M, 'stow'); return true; }

  // ------------------------------------------------------------ what happens
  update(s, dt) {
    const M = this.on; if (!M) return;
    if (M.place === 'table' && !s.posed && !M.stand) { this.stop(); return; }
    if (M.place === 'hand' && (s.inWater > 0 || this.A.board.active || s.car)) { this.stop(); return; }
    const a = M.act;
    if (!a) {
      if (M.done) return; M.wait -= dt; if (M.wait > 0 || M.hold) return; if (this.A.gear.mouthBusy) return;
      // (nobody eats while walking; a sip is all right)
      if (M.place === 'hand' && (M.way === 'cup' ? s.speed > 3.2 : s.speed > 0.35)) return;
      if (M.way === 'dine') this.start(M, 'dine'); else if (!M.held) { this.start(M, M.place === 'table' ? 'grab' : 'take'); if (M.place !== 'table') M.vis = false; } else if (M.way === 'cup') { if (M.place === 'table' && !M.hurry && M.sips > 0 && Math.random() < 0.6 * M.sips) this.start(M, 'put'); else this.start(M, 'sip'); } else this.start(M, 'bite');
      return;
    }
    const t0 = a.t; a.t += dt; const at = (x) => t0 < x && a.t >= x, t = a.t, I = this.I;
    switch (a.name) {
      case 'take': if (at(a.grab)) { M.vis = true; M.held = true; } break;
      case 'stow': if (at(a.grab)) M.vis = false; break;
      case 'grab': if (at(0.45)) { M.held = true; M.sips = 0; if (!M.hand) this.lift(M); else if (M.way === 'hand') { M.hand.root.visible = true; M.hand.setLeft(this.piece(M)); } if (M.many > 1) this.plate(M, Math.ceil(M.left / M.per) - 1); if (M.way === 'cup') I.say('glass'); } break;
      case 'put': if (at(0.5)) { M.held = false; this.stand(M, (M.hand || M.D).root); I.say('glass'); } break;
      case 'sip': if (at(0.7) || at(1.12)) I.say('gulp'); if (at(0.8)) this.dose(M); if (at(1.2)) { M.left--; M.sips = (M.sips || 0) + 1; (M.hand || M.D).setLeft(M.left / M.n); } break;
      case 'bite': if (at(0.48)) { I.say('bite'); M.left--; const H = M.hand || M.D; if (M.many > 1 && M.left > 0 && M.left % M.per === 0) { M.held = false; H.root.visible = false; H.setLeft(1); } else H.setLeft(this.piece(M)); } if (t > 0.6 && t < 1.5 && Math.floor(t * 4.5) !== Math.floor(t0 * 4.5)) I.say('chew'); break;
      case 'dine': { const k = a.dur / 2.7; if (at(0.72 * k)) { M.left--; M.D.setLeft(M.left / M.n); if (M.way === 'dine' && M.it.by !== 'hand' && Math.random() < 0.4) I.say('dish'); } if (at(1.52 * k)) I.say(/^(noodle|jiro|soba|soupbowl)$/.test(M.it.k) ? 'slurp' : 'bite'); if (t > 1.7 * k && Math.floor(t * 4.2) !== Math.floor(t0 * 4.2)) I.say('chew'); break; }
    }
    if (a.t < a.dur) return;
    M.act = null; const full = M.left <= 0;
    if (a.name === 'stow') { if (M.done) { this.stop(true); } else this.stop(); return; }
    if (a.name === 'put') { if (full) this.finish(M); M.wait = 2.5 + Math.random() * 3.5; return; }
    if (full && !M.done && a.name !== 'take' && a.name !== 'grab') {
      if (M.way === 'cup' && M.place === 'table') { this.start(M, 'put'); return; }
      this.finish(M); if (M.place === 'hand') { if (M.way === 'hand') this.stop(true); else this.start(M, 'stow'); } return;
    }
    M.wait = M.hurry ? 0.35 : M.way === 'cup' ? 1.2 + Math.random() * 2.4 : M.way === 'hand' ? 0.8 + Math.random() * 1.4 : 0.15 + Math.random() * (Math.random() < 0.3 ? 2.6 : 0.8); if (a.name === 'take' || a.name === 'grab') M.wait = 0.25;
  }
  // what goes to the mouth becomes a piece of its own, the plate or the saucer stays
  lift(M) {
    const split = SPLIT.test(M.it.k) && (M.it.k !== 'shot' || (M.it.o && M.it.o.n > 1)); if (M.way !== 'hand' && !split) return; const D = M.D, mats = D.plain ? null : D.M, H = (M.hand = new Dish(M.it, mats, { opt: M.many > 1 ? { bare: true, n: 1 } : { bare: true } })); H.setLeft(M.way === 'hand' ? this.piece(M) : M.left / M.n); D.root.parent.add(H.root); D.parts.push(H);
    if (split) { const R = new Dish(M.it, mats, { opt: { rest: true } }); R.root.position.copy(D.root.position); R.root.quaternion.copy(D.root.quaternion); D.root.parent.add(R.root); D.parts.push(R); D.root.visible = false; } else if (D.food) D.food.visible = false;
    if (M.way === 'cup') { const b = H.bounds; M.tall = b.max.y - b.min.y; M.r = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2; }
  }
  finish(M) { if (M.done) return; M.done = true; if (M.hand) { M.hand.setLeft(0); if (M.way === 'hand') { M.hand.root.visible = false; M.held = false; } } else M.D.setLeft(0); if (M.way === 'hand' && M.place === 'hand') M.held = false; if (M.onDone) M.onDone(); }
  // something strong: a part of it with every sip
  dose(M) { const alc = M.it.alc; if (alc && M.dose) this.A.subEvents.push({ type: 'dose', id: 'alcohol', amount: alc / M.n * 1.15 }); }

  // ------------------------------------------------------------ poses
  // how far the tool's tip is from the fingers
  tipOf(sd, by, o) { pinch(sd, o); DIR(sd, _s2); return o.addScaledVector(_s2, TOOL[by] || 0.004); }
  // something held in the hand: how it turns (in the figure's own axes: the side one bites from to
  // the mouth, a cone upright), where the fingers have it (_g) and where it is bitten (_h)
  held(M, sd, up) {
    const D = M.hand || M.D, b = D.bounds, [x, d] = biteAxis(M.it.k), cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2, cz = (b.min.z + b.max.z) / 2, w = (b.max.x - b.min.x) / 2, v = (b.max.y - b.min.y) / 2, l = (b.max.z - b.min.z) / 2, k = Math.max(0.12, this.piece(M));
    _qa.setFromAxisAngle(_h.set(1, 0, 0), x === 1 ? -0.12 - 0.5 * up : 0.1 + 0.12 * up);
    if (x === 1) { _h.set(cx, b.min.y + 2 * v * (0.12 + 0.84 * k), cz - w * 0.4); _g.set(cx + sd * w * 0.62, b.min.y + 2 * v * 0.32, cz + l * 0.3); } else if (x === 2) { _h.set(cx, cy, b.max.z - 2 * l * k); _g.set(cx + sd * w * 0.3, cy - v * 0.3, cz + l * 0.72); } else { _qa.multiply(_qb.setFromAxisAngle(_h.set(0, 1, 0), Math.PI / 2)); const long = w > l * 1.5; _h.set(b.min.x + 2 * w * k, cy, cz); _g.set(cx - w * (long ? 0.5 : 0.4), cy - v * 0.15, cz + sd * l * (long ? 0.4 : 0.72)); }
    void d; return _qa;
  }
  // a held cup sits with its middle in the fist, a hand food with its lower end between the fingers
  gripOf(M, sd, o) {
    if (M.way === 'cup') { const r = clamp(M.r, 0.02, 0.045); return o.set(-sd * (0.012 + r * 0.62), -0.082, 0.012); }
    return o.set(-sd * 0.034, -0.1, 0.02 + M.gz);
  }
  // how high over the grip its rim is
  topOf(M) { const m = M.hand || M.D; if (M.way === 'cup') return M.tall * (1 - this.lowOf(M)); const b = m.bounds; return Math.min(0.1, (b.max.x - b.min.x) * 0.5 * (0.35 + 0.65 * m.left)); }
  lowOf(M) { return /^(wineglass|flute|martini|coupe|goblet|hurricane)$/.test(M.it.k) ? 0.42 : 0.4; }
  foodPt(M, out) {
    // a point on what is left, in the figure's own space
    if (M.place === 'hand') return this.boxPt(this._P, out).add(_s2.set(0, 0.05, 0));
    const u = M.left * 2.4; out.copy(M.at); out.y += clamp(M.tall * 0.55, 0.018, 0.07); out.x += Math.cos(u) * M.r * 0.3; out.z += Math.sin(u) * M.r * 0.3; return this.c.root.worldToLocal(out);
  }
  // where a box is held on the way: before the chest
  boxPt(P, out) { const f = chestFrame(P); return out.set(0.075, -0.2, 0.27).applyQuaternion(f.q).add(f.p); }
  pose(P, s) {
    const M = this.on; if (!M) return; this._P = P; const a = M.act, I = this.I;
    if (M.way === 'dine') { this.poseDine(P, s, M, a); return; }
    if (!a && !M.held) return; const h = M.h, sd = h ? 1 : -1, t = a ? a.t : 0, name = a ? a.name : 'hold', mv = this.A.locoW, car = (Q) => I.carryArm(Q, s, h), top = this.topOf(M);
    const reach = (Q) => { _b.copy(M.at); _b.y += M.way === 'cup' ? M.tall * this.lowOf(M) : 0.03; this.c.root.worldToLocal(_b); this.gripOf(M, sd, _o); _o.z = 0.012; placeHand(Q, h, _o, _b.x, _b.y, _b.z, [0.9, -0.5, -0.4], [-1, 0, 0.1], 0, 0, 0); };
    const mouth = (tilt, dy = 0) => (Q) => { I.mouth(Q, s, _c); if (M.way === 'hand') { const q = this.held(M, sd, 1); _g.sub(_h).applyQuaternion(q).divideScalar(SCALE); this.gripOf(M, sd, _o); placeHand(Q, h, _o, _c.x + _g.x, _c.y + _g.y, _c.z + _g.z - 0.006, [0.9, -0.55, 0.35], [-1, 0.1, 0.05], 0, tilt, 0); return; } this.gripOf(M, sd, _o); _o.z += top; placeHand(Q, h, _o, _c.x, _c.y - 0.004 + dy, _c.z + (M.way === 'cup' ? 0.008 + Math.min(M.r, 0.045) * 0.8 : 0.018), [0.9, -0.25, 0.45], [-1, 0, 0.25], 0, tilt, 0); };
    if (name === 'take' || name === 'stow') return;
    if (name === 'grab') { const lean = Math.sin(Math.PI * clamp(t / 0.95, 0, 1)); P.sx += M.lean ? M.lean * lean : 0.1 * lean; P.nx += 0.1 * lean; if (t < 0.42) I.blendTo(P, h, reach, t / 0.42); else if (t < 0.52) reach(P); else I.between(P, h, reach, car, (t - 0.52) / 0.43); return; }
    if (name === 'put') { const lean = Math.sin(Math.PI * clamp(t / 0.9, 0, 1)); P.sx += M.lean ? M.lean * lean : 0.1 * lean; if (t < 0.46) I.between(P, h, car, reach, t / 0.46); else if (t < 0.54) reach(P); else I.blendTo(P, h, reach, 1 - (t - 0.54) / 0.36); return; }
    if (name === 'sip') {
      const e = 1 - M.left / M.n, V = HOW[a.v], E = V.end, up = sstep(0, 0.58, t) * (1 - sstep(E + 0.12, E + 0.8, t)), tilt = (lerp(0.12, 0.45 + e * 0.75, sstep(0.4, 0.9, t)) * (1 - sstep(E, E + 0.25, t)) + 0.12);
      I.between(P, h, car, mouth(tilt), up); const back = sstep(0.45, 0.85, t) * (1 - sstep(E, E + 0.3, t)) * lerp(1, V.back, 0.6), y = V.yaw * sstep(0.6, 1.1, t) * (1 - sstep(V.dur - 0.4, V.dur, t)), lk = V.look ? sstep(E + 0.35, E + 0.7, t) * (1 - sstep(V.dur - 0.35, V.dur, t)) : 0; P.ey += y * 0.6; P.ny += y * 0.4; P.nx += 0.14 * lk; P.ex += 0.18 * lk; P.ex -= (0.1 + e * 0.2) * back; P.nx -= 0.07 * back; P.cx -= 0.03 * back; return;
    }
    if (name === 'bite') {
      const up = sstep(0, 0.45, t) * (1 - sstep(0.55, 1.12, t)); I.between(P, h, car, mouth(-0.15), up);
      const V = BHOW[a.v], over = V.down * sstep(0.05, 0.4, t) * (1 - sstep(1.2, 1.6, t)), y = V.yaw * sstep(0.7, 1.15, t) * (1 - sstep(V.dur - 0.4, V.dur, t)); P.nx += 0.07 * V.lean * sstep(0.2, 0.42, t) * (1 - sstep(0.45, 0.6, t)) + over * 0.5; P.sx += over; P.ey += y * 0.6; P.ny += y * 0.4; const chew = sstep(0.55, 0.7, t) * (1 - sstep(V.dur - 0.3, V.dur - 0.05, t)); P.ex += Math.sin(t * 11) * 0.018 * chew; return;
    }
    I.blendTo(P, h, car, s.posed ? 1 : 1 - mv * 0.5 - this.A.runK * 0.25);
  }
  // with a tool (or the fingers) from the dish to the mouth
  poseDine(P, s, M, a) {
    const I = this.I, by = M.it.by, box = M.place === 'hand', t = a ? a.t : 0;
    if (a && (a.name === 'take' || a.name === 'stow')) {
      return;
    }
    if (M.done) { if (box) this.under(P, s); return; }
    if (!a && M.first === undefined && !box) return; M.first = 1;
    if (box) this.under(P, s); else this.lay(P, M);
    const sd = -1, k = a ? a.dur / 2.7 : 1, u = t / k;
    this.foodPt(M, _b); const fx = _b.x, fy = _b.y, fz = _b.z, tip = (Q, x, y, z, pole, palm, hz) => { this.tipOf(sd, by, _o); placeHand(Q, 0, _o, x, y, z, pole, palm, 0, 0, hz); };
    const over = (Q) => tip(Q, fx - 0.05, fy + 0.11, fz - 0.03, [1, -0.55, -0.35], [-0.25, -1, 0], 0.25), at = (dy) => (Q) => tip(Q, fx, fy + dy, fz, [1, -0.45, -0.35], [-0.2, -1, 0], 0.15), mouth = (Q) => { I.mouth(Q, s, _c); if (s.fp) { tip(Q, _c.x - 0.004, _c.y - 0.006, _c.z + 0.012, [1, -0.75, 0.15], [-0.45, 0.1, -1], 0.75); return; } const W = MOUTH[by] || MOUTH.hand; this.tipOf(sd, by, _o); placeHand(Q, 0, _o, _c.x - 0.004, _c.y - 0.006, _c.z + 0.012, W[0], W[1], W[2], W[3], W[4]); };
    if (!a) { this.hov = Math.min(1, (this.hov || 0) + 0.06); I.blendTo(P, 0, over, this.hov); } else {
      this.hov = 1; const dn = sstep(0.1, 0.5, u) * (1 - sstep(0.8, 1.1, u)); P.sx += 0.09 * dn; P.nx += 0.12 * dn; P.ex += 0.12 * dn;
      if (u < 0.55) I.between(P, 0, over, at(0.012), u / 0.55); else if (u < 0.88) at(0.012 - 0.012 * Math.sin((u - 0.55) / 0.33 * Math.PI))(P); else if (u < 1.45) I.between(P, 0, at(0), mouth, (u - 0.88) / 0.57); else if (u < 1.66) mouth(P); else I.between(P, 0, mouth, over, (u - 1.66) / 0.75);
      // towards it with the head, then chewing
      const in_ = sstep(1.05, 1.45, u) * (1 - sstep(1.62, 1.9, u)); P.nx += 0.1 * in_; P.ex += 0.05 * in_; P.sx += 0.05 * in_; const chew = sstep(1.7, 1.85, u) * (1 - sstep(2.5, 2.7, u)); P.ex += Math.sin(t * 11) * 0.016 * chew;
      // (straight on, looking up to one side or the other, sitting back a little)
      { const y = [0, 0.34, -0.3, 0.06][a.v || 0] * chew; P.ey += y * 0.6; P.ny += y * 0.4; if (a.v) P.ex -= 0.05 * chew; if (a.v === 3) { P.sx -= 0.05 * chew; P.cx -= 0.03 * chew; } }
    }
  }
  // the hand under a box
  under(P, s) { this.boxPt(P, _b); placeHand(P, 1, _o.set(-0.02, -0.075, 0.0), _b.x + 0.005, _b.y - 0.012, _b.z - 0.012, [0.9, -0.8, -0.3], [0, 1, 0.12], 0, 0, 0); void s; }
  // the other hand on the table beside the plate
  lay(P, M) { _b.copy(M.at); _b.y += 0.02; this.c.root.worldToLocal(_b); placeHand(P, 1, _o.set(-0.012, -0.09, 0.0), _b.x + clamp(M.r + 0.06, 0.13, 0.2), _b.y, Math.min(_b.z - 0.05, 0.42), [1, -0.35, -0.5], [-0.35, -1, 0.1], 0, 0, 0); }

  // ------------------------------------------------------------ what is seen (after the skeleton is set)
  // chopsticks, fork and spoon, as they lie in the hand (-X hand)
  kit() {
    if (this.tools) return this.tools; const T = (this.tools = {}), wood = new THREE.MeshStandardMaterial({ color: '#6a3a22', roughness: 0.55 }), steel = new THREE.MeshStandardMaterial({ color: '#c4c8cc', roughness: 0.28, metalness: 0.75 }), o = new THREE.Vector3(), d = new THREE.Vector3(); pinch(-1, o); DIR(-1, d);
    const rod = (m, L, back, r0, r1, dx = 0, sp = 0) => { const g = new THREE.CylinderGeometry(r1, r0, L + back, 7); g.translate(0, (L - back) / 2, 0); const q = new THREE.Mesh(g, m); q.position.copy(o); q.position.z += dx; q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().add(new THREE.Vector3(0, 0, -sp)).normalize()); return q; };
    const G = () => { const g = new THREE.Group(); g.visible = false; this.c.armL.hand.add(g); return g; };
    T.sticks = G(); T.sticks.add(rod(wood, TOOL.sticks, 0.075, 0.0032, 0.0017, 0.006, 0.05), rod(wood, TOOL.sticks, 0.075, 0.0032, 0.0017, -0.006, -0.035));
    T.fork = G(); T.fork.add(rod(steel, TOOL.fork - 0.035, 0.06, 0.0038, 0.0024)); { const h = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.022, 0.0016), steel), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); h.position.copy(o).addScaledVector(d, TOOL.fork - 0.027); h.quaternion.copy(q); T.fork.add(h); for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.0026, 0.026, 0.0014), steel); p.position.set((i - 1.5) * 0.0056, 0.022, 0); h.add(p); } }
    T.spoon = G(); T.spoon.add(rod(steel, TOOL.spoon - 0.035, 0.06, 0.0038, 0.0024)); { const h = new THREE.Mesh(new THREE.SphereGeometry(0.0165, 14, 8), steel); h.scale.set(0.95, 1.35, 0.28); h.position.copy(o).addScaledVector(d, TOOL.spoon - 0.016); h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); T.spoon.add(h); }
    for (const k in T) T[k].traverse((m) => { m.castShadow = false; m.frustumCulled = false; });
    this.bit = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 9, 7), new THREE.MeshStandardMaterial({ roughness: 0.6 })); this.bit.visible = false; this.bit.frustumCulled = false; this.c.armL.hand.add(this.bit); return T;
  }
  place(s) {
    const M = this.on; if (!M) return; const c = this.c;
    if (M.way === 'dine') {
      const T = this.kit(), a = M.act, by = M.it.by, on = !M.done && (M.first !== undefined) && !(a && (a.name === 'take' || a.name === 'stow')); for (const k in T) T[k].visible = on && k === by;
      if (M.D.tools) M.D.tools.visible = !on; // (those that lay on the dish are in the hand)
      const k = a ? a.dur / 2.7 : 1; this.bit.visible = on && !!a && a.name === 'dine' && a.t > 0.74 * k && a.t < 1.54 * k; if (this.bit.visible) { this.tipOf(-1, by, this.bit.position); if (M.colAt !== M.left) { M.colAt = M.left; M.D.hue(this.bit.material.color); const j = 0.8 + ((M.left * 0.37) % 1) * 0.5; this.bit.scale.set(j, 0.75 * j, 1.1 * j); } }
      if (M.place === 'hand') { const R = M.D.root; R.visible = M.vis; if (M.vis) { const P = this.A.P || this._P; if (a && (a.name === 'take' || a.name === 'stow')) { const hand = c.armR.hand; hand.updateWorldMatrix(true, false); _p.set(-0.02, -0.075, 0.012).applyMatrix4(hand.matrixWorld); } else { this.boxPt(P, _p); c.root.localToWorld(_p); } R.position.copy(_p); R.quaternion.setFromEuler(new THREE.Euler(0, s.facing, 0)); R.scale.setScalar(1); } }
      return;
    }
    const D = M.hand || M.D; if (!M.held) { if (M.place === 'hand') D.root.visible = false; return; } D.root.visible = M.vis;
    // in the hand: upright where the thumb is up
    const h = M.h, sd = h ? 1 : -1, hand = h ? c.armR.hand : c.armL.hand; hand.updateWorldMatrix(true, false); const b = D.bounds; if (M.gz === undefined) M.gz = 0;
    this.gripOf(M, sd, _o); _q.copy(LIE);
    _m.compose(_o, _q, _s.set(1, 1, 1)).premultiply(hand.matrixWorld); _m.decompose(_p, _q, _s);
    // the middle of it (a cup: a little under it) to where the hand closes
    if (M.way === 'cup') _a.set((b.min.x + b.max.x) / 2, b.min.y + M.tall * this.lowOf(M), (b.min.z + b.max.z) / 2); else _a.set((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2); _p2.copy(_a).applyQuaternion(_q); _p.sub(_p2);
    const a = M.act; if (M.way === 'hand') { const up = a && a.name === 'bite' ? sstep(0, 0.35, a.t) * (1 - sstep(0.55, 0.95, a.t)) : 0; c.root.getWorldQuaternion(_q2); _q.copy(this.held(M, sd, up)).premultiply(_q2); _p.copy(_o).applyMatrix4(hand.matrixWorld).sub(_p2.copy(_g).applyQuaternion(_q)); }
    let k = 1; if (M.at && a && a.name === 'grab') k = ease(clamp((a.t - 0.45) / 0.22, 0, 1)); else if (M.at && a && a.name === 'put') k = 1 - ease(clamp((a.t - 0.28) / 0.22, 0, 1));
    if (k < 1) { _q2.setFromAxisAngle(_a.set(0, 1, 0), M.yaw); _q.copy(_q2.slerp(_q, k)); _p.lerpVectors(_p2.copy(M.at), _p, k); }
    D.root.position.copy(_p); D.root.quaternion.copy(_q); D.root.scale.setScalar(1);
    // the lens would sit in it
    if (s.fp && a && a.name === 'sip' && a.t > 0.3 && a.t < 1.6) D.root.visible = true;
  }
}
void armIK; void handFrame; void SCALE; void HIP_Y; void _m2;
