// Paying: the player walks to the till by themselves (no keys, no mouse look meanwhile), the clerk
// slides a paper bag over, the money changes hands and the piece goes into the backpack.
import * as THREE from 'three';
import { findPath } from './path.js';
import { money, nameOf, BAG_MAX } from './wardrobe.js';
import { clothMaterial } from '../player/figure.js';

const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const T_PAY = 1.15, T_SLIDE = 1.75, T_TAKE = 2.75, T_BAG = 3.75, T_END = 4.4;

export class Checkout {
  constructor(game) {
    this.g = game; this.on = null;
    // the paper bag, and the card held to the reader
    const box = (w, h, d, c) => { const g = new THREE.BoxGeometry(w, h, d); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); const m = clothMaterial({ map: null, normalMap: null, emissiveMap: null }); m.color.set(c); const o = new THREE.Mesh(g, m); o.castShadow = true; return o; };
    const bag = this.bag = new THREE.Group(), body = box(0.24, 0.28, 0.1, '#efe6d6'); body.position.y = 0.14; bag.add(body); this.body = body;
    for (const z of [-0.035, 0.035]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.0035, 5, 12, Math.PI), new THREE.MeshStandardMaterial({ color: '#2a2622', roughness: 0.8 })); h.position.set(0, 0.28, z); bag.add(h); }
    bag.visible = false; game.scene.add(bag);
    this.card = box(0.054, 0.0015, 0.085, '#26324a'); this.card.visible = false; game.scene.add(this.card);
  }
  get active() { return !!this.on; }
  start(v, it) {
    const g = this.g, W = g.wardrobe, P = g.player, B = g.interiors.built.get(v.id), no = W.refuse(it); if (no) return no;
    if (this.on) return null; if (!B || !B.till || !B.nav) return 'There is nobody at the till.';
    if (P.anim.board.active) return 'Get off the board first.';
    const path = findPath(B.nav, P.pos.x, P.pos.z, B.till.x, B.till.z, (x, z) => g.people.rooms.stood(x, z, 0.42) && Math.hypot(x - P.pos.x, z - P.pos.z) > 0.6); if (!path) return 'You cannot get to the till from here.';
    if (P.seat) g.interiors.standUp(P);
    if (P.anim.items.held) P.anim.items.stowNow();
    if (P.anim.emoting) P.anim.stopEmote();
    if (P.auto) P.auto = null;
    this.on = { v, it, T: B.till, path, i: 0, t: 0, ph: 'walk', stuck: 0, last: [P.pos.x, P.pos.z], tries: 0, B };
    P.view = { yaw: P.yaw, pitch: -0.16, dist: 2.5, };
    P.script = { dx: 0, dz: 0, len: 0 };
    return null;
  }
  // called before the player moves
  update(dt) {
    const S = this.on; if (!S) return; const g = this.g, P = g.player, T = S.T, p = P.pos, inp = g.input;
    inp.keys.clear(); inp.justPressed.clear(); inp.takeLook(0); inp.zoom = 0; inp.frozen = true; S.t += dt;
    if (g.interiors.inside !== S.v && S.ph === 'walk' && S.t > 1) { this.end(); return; }
    const C = P.script;
    if (S.ph === 'walk') {
      const q = S.path[S.i], dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), last = S.i === S.path.length - 1;
      if (d < (last ? 0.07 : 0.16)) { if (last) { S.ph = 'turn'; S.t = 0; C.len = 0; return; } S.i++; return; }
      C.dx = dx / d; C.dz = dz / d; C.len = last ? clamp(d / 0.5, 0.28, 1) : 1;
      // somebody or something in the way: another way round, in the end straight there
      S.stuck += dt; if (S.stuck > 0.7) {
        if (Math.hypot(p.x - S.last[0], p.z - S.last[1]) < 0.12) { S.tries++; const w = S.tries < 5 ? findPath(S.B.nav, p.x, p.z, T.x, T.z, (x, z) => g.people.rooms.stood(x, z, 0.5) && Math.hypot(x - p.x, z - p.z) > 0.45) : null; if (w) { S.path = w; S.i = 0; } else if (d < 0.5 && last) { S.ph = 'turn'; S.t = 0; C.len = 0; } else if (S.tries > 7) { p.x = T.x; p.z = T.z; S.ph = 'turn'; S.t = 0; C.len = 0; } }
        S.stuck = 0; S.last = [p.x, p.z];
      }
      this.look(S, Math.atan2(C.dx, C.dz) + Math.PI, [0.35, -0.35, 0.8, -0.8, 1.35, -1.35, 2.2, -2.2], 0.3, dt); return;
    }
    if (S.ph === 'turn') {
      const dy = wrapA(T.yaw - P.facing); P.facing += clamp(dy, -4.5 * dt, 4.5 * dt); this.look(S, T.yaw + Math.PI, [1.15, -1.3, 0.8, -0.95, 0.4, -0.4], 1.2, dt); P.view.dist = 2.1; P.view.pitch = -0.17;
      p.x += (T.x - p.x) * Math.min(1, dt * 5); p.z += (T.z - p.z) * Math.min(1, dt * 5);
      if ((Math.abs(dy) < 0.06 && S.t > 0.25) || S.t > 1.6) { S.ph = 'pay'; S.t = 0; P.anim.playEmote('pay', true); this.body.material.color.set(S.B.v.br && S.B.v.br.sign ? tint(S.B.v.br.sign[0]) : '#efe6d6'); }
      return;
    }
    // at the till
    const t = S.t, t0 = t - dt, at = (x) => t0 < x && t >= x, clerk = g.people.rooms.clerk(S.v), snd = (type) => g.interiors.sounds.push({ type, x: T.x + Math.sin(T.yaw) * 0.6, y: T.y + 1.1, z: T.z + Math.cos(T.yaw) * 0.6 }), fx = Math.sin(T.yaw), fz = Math.cos(T.yaw), hand = P.char.armR.hand;
    P.facing += wrapA(T.yaw - P.facing) * Math.min(1, dt * 8);
    if (at(0.5)) this.card.visible = true;
    if (this.card.visible) { hand.getWorldPosition(this.card.position); hand.getWorldQuaternion(this.card.quaternion); _v.set(0, -0.12, 0.03).applyQuaternion(this.card.quaternion); this.card.position.add(_v); if (t > 1.7) this.card.visible = false; }
    if (at(T_PAY)) { g.wardrobe.buy(S.it); snd('till'); }
    if (clerk && at(T_PAY + 0.1)) clerk.giveT = 1.5;
    // the bag: from the clerk's side to the player's, then in the hand, then into the backpack
    const b = this.bag, H = T.h || 0.98;
    if (at(T_PAY + 0.2)) { b.visible = true; b.scale.setScalar(1); snd('cloth'); }
    if (b.visible && t < T_TAKE) { const k = ss(T_PAY + 0.2, T_SLIDE + 0.5, t), r = 0.92 - 0.42 * k; b.position.set(T.x + fx * r, T.y + H + 0.003, T.z + fz * r); b.rotation.set(0, T.yaw + 0.25 * (1 - k), 0); }
    else if (b.visible) { hand.getWorldPosition(_v); const k = ss(T_TAKE, T_TAKE + 0.22, t); _w.set(_v.x, _v.y - 0.4, _v.z); b.position.lerp(_w, Math.max(k, 0.25)); if (t > T_BAG) { b.scale.setScalar(Math.max(0.01, 1 - ss(T_BAG, T_BAG + 0.35, t))); } }
    if (at(T_BAG)) snd('zip');
    if (at(T_BAG + 0.4)) b.visible = false;
    if (t >= T_END) { const W = g.wardrobe; g.hud.note(`You bought ${nameOf(S.it)} for ${money(S.it.eu)}. It is in your backpack (${W.bag.length} of ${BAG_MAX}).`); this.end(); }
  }
  // the camera: behind, turned to the side where it has the most room
  look(S, base, turns, want, dt) {
    S.lk = (S.lk || 0) - dt; if (S.lk > 0 && S.lph === S.ph) { this.g.player.view.yaw = base + S.turn; return; }
    const P = this.g.player, p = P.pos, D = P.view.dist, up = Math.sin(-P.view.pitch), fl = Math.cos(P.view.pitch); let best = -1, bt = S.turn;
    for (const a of turns) { const y = base + a; let c = P.col.cast(p.x, p.y + 1.4, p.z, Math.sin(y) * fl, up, Math.cos(y) * fl, D, 0.16); if (a === S.turn && S.lph === S.ph) c += 0.35; c -= Math.abs(Math.abs(a) - want) * (want > 1 ? 0.7 : 0.12); if (c > best) { best = c; bt = a; } }
    S.turn = bt; S.lph = S.ph; S.lk = 0.45; P.view.yaw = base + bt;
  }
  end() { const P = this.g.player; this.on = null; P.script = null; P.view = null; this.bag.visible = this.card.visible = false; this.g.input.frozen = false; }
}
const _v = new THREE.Vector3(), _w = new THREE.Vector3();
const tint = (h) => { const c = new THREE.Color(h); return c.r + c.g + c.b < 0.04 ? '#26252a' : h; };
