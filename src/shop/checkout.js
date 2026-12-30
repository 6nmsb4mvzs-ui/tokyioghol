// Paying: the player walks to the till by themselves (no keys, no mouse look meanwhile) while the
// camera flies round them and the clerk (camera.js); the money changes hands, the clerk slides a
// paper bag over and the piece goes into the backpack. Food and drink: order.js.
import * as THREE from 'three';
import { Walk } from './walk.js';
import { SceneCam } from './camera.js';
import { Order } from './order.js';
import { GuestTables } from './guests.js';
import { Salon } from './salon.js';
import { Studio } from './studio.js';
import { money, nameOf, BAG_MAX } from './wardrobe.js';
import { second, period } from './stock.js';
import { tag } from './resell.js';
import { clothMaterial } from '../player/figure.js';

const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const T_PAY = 1.15, T_SLIDE = 1.75, T_TAKE = 2.75, T_BAG = 3.75, T_END = 4.4;

export class Checkout {
  constructor(game) {
    this.g = game; this.on = null; this.cam = new SceneCam(game); this.order = new Order(this); this.salon = new Salon(this); this.studio = new Studio(this); this.guests = new GuestTables(this.order);
    // the paper bag, and the card held to the reader
    const box = (w, h, d, c) => { const g = new THREE.BoxGeometry(w, h, d); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); const m = clothMaterial({ map: null, normalMap: null, emissiveMap: null }); m.color.set(c); const o = new THREE.Mesh(g, m); o.castShadow = true; return o; };
    const bag = this.bag = new THREE.Group(), body = box(0.24, 0.28, 0.1, '#efe6d6'); body.position.y = 0.14; bag.add(body); this.body = body;
    for (const z of [-0.035, 0.035]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.0035, 5, 12, Math.PI), new THREE.MeshStandardMaterial({ color: '#2a2622', roughness: 0.8 })); h.position.set(0, 0.28, z); bag.add(h); }
    bag.visible = false; game.scene.add(bag);
    this.card = box(0.054, 0.0015, 0.085, '#26324a'); this.card.visible = false; game.scene.add(this.card);
  }
  // the clothes' till, or a counter where one orders
  get active() { return !!this.on || !!this.order.on || !!this.salon.on || !!this.studio.on; }
  // the materials of the rooms (for what stands on their tables)
  get mats() { const M = this.g.interiors.mats; return this._m || (this._m = { int: M.int, glass: M.glass }); }
  // hands free, off the seat; why not, or null
  ready() {
    const g = this.g, P = g.player; if (P.anim.board.active) return 'Get off the board first.'; if (P.seat) g.interiors.standUp(P); const I = P.anim.items; if (I.held || I.meal.on) I.stowNow(); if (P.anim.gear.smoking) P.anim.gear.stopSmoke(P.anim.lastS || {}, 'instant'); P.anim.gear.stopPhone(true); if (P.anim.emoting) P.anim.stopEmote(); if (P.auto) P.auto = null; return null;
  }
  begin() { const P = this.g.player; this.shown = false; P.script = { dx: 0, dz: 0, len: 0 }; this.v0 = P.view = { yaw: P.yaw, pitch: P.pitch, dist: P.dist }; document.body.classList.add('scene'); }
  over() { const P = this.g.player; P.script = null; this.cam.end(); if (P.view === this.v0) P.view = null; this.v0 = null; this.bag.visible = this.card.visible = false; this.g.input.frozen = false; document.body.classList.remove('scene'); this.hint(false); }
  // the small line that says that E skips the rest
  hint(on) { if (on === this.hinted) return; this.hinted = on; const e = document.getElementById('skip'); if (e) e.classList.toggle('on', on); }
  // the camera on whoever is behind the counter and the player in front of it (walk: still on the way there)
  watch(B, walk = null) {
    const g = this.g, T = B.till, P = g.player, c = g.people.rooms.clerk(B.v); if (walk && walk.rest > 3.2) return false; if (this.shown) return true; this.shown = true;
    const a = c ? { x: c.x, y: c.y + 1.46 * c.sc, z: c.z } : { x: T.x + Math.sin(T.yaw) * 1.1, y: T.y + 1.4, z: T.z + Math.cos(T.yaw) * 1.1 }, b = { x: T.x, y: T.y + 1.4, z: T.z }, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
    return this.cam.frame([a, b], { skip: [c], y: T.y, look: () => { const p = P.pos, d = Math.min(1, Math.hypot(p.x - T.x, p.z - T.z) / 1.5) * 0.5; return _a.set(mx + (p.x - mx) * d, T.y + 1.17, mz + (p.z - mz) * d); } });
  }
  face(dt, yaw) { const P = this.g.player; P.facing += wrapA(yaw - P.facing) * Math.min(1, dt * 8); }
  // at the counter: turn to it; true when done
  turn(dt, T, t) {
    const P = this.g.player, p = P.pos, dy = wrapA(T.yaw - P.facing); P.facing += clamp(dy, -4.5 * dt, 4.5 * dt); p.x += (T.x - p.x) * Math.min(1, dt * 5); p.z += (T.z - p.z) * Math.min(1, dt * 5); return (Math.abs(dy) < 0.06 && t > 0.25) || t > 1.6;
  }
  // the card in the hand while it is held to the reader
  cardAt(t) { const hand = this.g.player.char.armR.hand, c = this.card; c.visible = t > 0.4 && t < 1.65; if (c.visible) { hand.getWorldPosition(c.position); hand.getWorldQuaternion(c.quaternion); _v.set(0, -0.12, 0.03).applyQuaternion(c.quaternion); c.position.add(_v); } }
  // the paper bag: from the clerk's side to the player's (t0 to t1), in the hand (t2), into the backpack (t3)
  bagAt(T, t, t0, t1, t2, t3, B) {
    const b = this.bag, H = T.h || 0.98, fx = Math.sin(T.yaw), fz = Math.cos(T.yaw); if (t < t0 || t > t3 + 0.4) { b.visible = false; return; }
    if (!b.visible) { b.visible = true; b.scale.setScalar(1); const s = B.v.br && B.v.br.sign; this.body.material.color.set(s ? tint(s[0]) : '#efe6d6'); }
    if (t < t2) { const k = ss(t0, t1, t), g = T.gap || 0.92, r = Math.max(0.42, g - 0.16) - Math.max(0, g - 0.16 - 0.5) * k; b.position.set(T.x + fx * r, T.y + H + 0.003, T.z + fz * r); b.rotation.set(0, T.yaw + 0.25 * (1 - k), 0); return; }
    this.g.player.char.armR.hand.getWorldPosition(_v); const k = ss(t2, t2 + 0.22, t); _w.set(_v.x, _v.y - 0.4, _v.z); b.position.lerp(_w, Math.max(k, 0.25)); if (t > t3) b.scale.setScalar(Math.max(0.01, 1 - ss(t3, t3 + 0.35, t)));
  }

  // ------------------------------------------------------------ clothes
  start(v, it) {
    const g = this.g, B = g.interiors.built.get(v.id), eu = tag(v, it), no = g.wardrobe.refuse(it, eu); if (no) return no;
    if (this.active) return null; if (!B || !B.till || !B.nav) return 'There is nobody at the till.'; const why = this.ready(); if (why) return why;
    const walk = new Walk(g, B, B.till); if (!walk.path) return 'You cannot get to the till from here.';
    this.begin(); this.on = { v, it, eu, T: B.till, walk, t: 0, ph: 'walk', B }; return null;
  }
  // called before the player moves
  update(dt) {
    const g = this.g, P = g.player, inp = g.input, S = this.on;
    if (this.active) {
      // (one may skip a scene, once it is paid for)
      const skip = g.hud.open === null && (inp.justPressed.has('KeyE') || inp.justPressed.has('Space') || inp.justPressed.has('Enter')); inp.keys.clear(); inp.justPressed.clear(); inp.takeLook(0); inp.zoom = 0; inp.frozen = true;
      if (this.studio.on) { this.studio.update(dt, skip); return; } if (this.salon.on) { this.salon.update(dt, skip); return; }
      if (S) this.clothes(S, dt); else { const O = this.order.on; if (O.ph === 'walk') this.follow(O, dt); this.order.update(dt, skip); return; }
    }
    this.order.update(dt, false);
  }
  // on the way to the till: from behind until it is near, then on the two of them
  follow(S, dt) { if (this.watch(S.B, S.walk)) return; const C = this.g.player.script; this.look(S, Math.atan2(C.dx, C.dz) + Math.PI, [0.35, -0.35, 0.8, -0.8, 1.35, -1.35, 2.2, -2.2], 0.3, dt); }
  clothes(S, dt) {
    const g = this.g, P = g.player, T = S.T; S.t += dt; if (g.interiors.inside !== S.v && S.ph === 'walk' && S.t > 1) { this.end(); return; }
    if (S.ph === 'walk') { if (S.walk.step(dt, P.script)) { S.ph = 'turn'; S.t = 0; this.watch(S.B); return; } this.follow(S, dt); return; }
    if (S.ph === 'turn') { if (this.turn(dt, T, S.t)) { S.ph = 'pay'; S.t = 0; P.anim.playEmote('pay', true); } return; }
    // at the till
    const t = S.t, t0 = t - dt, at = (x) => t0 < x && t >= x, clerk = g.people.rooms.clerk(S.v), snd = (type) => g.interiors.sounds.push({ type, x: T.x + Math.sin(T.yaw) * 0.6, y: T.y + 1.1, z: T.z + Math.cos(T.yaw) * 0.6 });
    this.face(dt, T.yaw); this.cardAt(t); if (at(T_PAY)) { g.wardrobe.buy(S.it, S.eu, second(S.v) ? [S.v.id, period()] : null); snd('till'); } if (clerk && at(T_PAY + 0.1)) clerk.giveT = 1.5; if (at(T_PAY + 0.2)) snd('cloth');
    this.bagAt(T, t, T_PAY + 0.2, T_SLIDE + 0.5, T_TAKE, T_BAG, S.B); if (at(T_BAG)) snd('zip');
    if (t >= T_END) { const W = g.wardrobe; g.hud.note(`You bought ${nameOf(S.it)} for ${money(S.eu)}. It is in your backpack (${W.bag.length} of ${BAG_MAX}).`); this.end(); }
  }
  // the camera: behind, turned to the side where it has the most room
  look(S, base, turns, want, dt) {
    const P = this.g.player, V = P.view; V.dist = 2.5; V.pitch = -0.16; S.lk = (S.lk || 0) - dt; if (S.lk > 0) { V.yaw = base + S.turn; return; }
    const p = P.pos, up = Math.sin(-V.pitch), fl = Math.cos(V.pitch); let best = -1, bt = S.turn;
    for (const a of turns) { const y = base + a; let c = P.col.cast(p.x, p.y + 1.4, p.z, Math.sin(y) * fl, up, Math.cos(y) * fl, V.dist, 0.16); if (a === S.turn) c += 0.35; c -= Math.abs(Math.abs(a) - want) * 0.12; if (c > best) { best = c; bt = a; } }
    S.turn = bt; S.lk = 0.45; V.yaw = base + bt;
  }
  end() { this.on = null; this.over(); }
  // after everybody's pose is set
  present() { this.order.present(); if (this.salon.on) this.salon.bag(true); }
}
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _a = new THREE.Vector3();
const tint = (h) => { const c = new THREE.Color(h); return c.r + c.g + c.b < 0.04 ? '#26252a' : h; };
