// What stands before the guests of a café, a restaurant or a bar: the waiter fetches it at the
// counter and brings it to the table, it grows less while they sit there, and it is cleared away
// after they have left. (The player's own order: shop/order.js.)
//
// A dish of a guest is one mesh (and one of glass), shared by everybody who has the same.
import * as THREE from 'three';
import { Dish } from './serving.js';
import { tableAt, clearTable } from './table.js';
import { menuOf, isBar } from './menu.js';
import { handPoint } from '../world/npc/pose.js';

const LEVELS = [1, 0.7, 0.4, 0.12], MOST = 26, _v = new THREE.Vector3(), _w = new THREE.Vector3(), ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// all meshes of a dish that share a material, as one
function weld(D, mat) {
  const L = []; D.root.updateMatrixWorld(true); D.root.traverse((o) => { if (o.isMesh && o.material === mat && o.visible) { let p = o, on = true; while ((p = p.parent)) if (!p.visible) on = false; if (on) L.push(o); } }); if (!L.length) return null;
  const names = Object.keys(L[0].geometry.attributes), g = new THREE.BufferGeometry(), idx = []; let nv = 0; for (const o of L) nv += o.geometry.attributes.position.count;
  for (const k of names) { const a0 = L[0].geometry.attributes[k], A = new a0.array.constructor(nv * a0.itemSize); let at = 0; for (const o of L) { const a = o.geometry.attributes[k], n = o.geometry.attributes.position.count * a0.itemSize; if (a) A.set(a.array.subarray(0, n), at); at += n; } g.setAttribute(k, new THREE.BufferAttribute(A, a0.itemSize, a0.normalized)); if (a0.gpuType) g.attributes[k].gpuType = a0.gpuType; }
  const P = g.attributes.position; let base = 0; for (const o of L) {
    const G = o.geometry, n = G.attributes.position.count, I = G.index.array, r = G.drawRange, e = Math.min(I.length, r.start + (r.count === Infinity ? I.length : r.count)); for (let i = 0; i < n; i++) { _v.fromBufferAttribute(P, base + i).applyMatrix4(o.matrixWorld); P.setXYZ(base + i, _v.x, _v.y, _v.z); } for (let i = r.start; i < e; i++) idx.push(I[i] + base); base += n;
  } g.setIndex(idx); g.computeBoundingSphere(); return g;
}

export class GuestTables {
  constructor(order) { this.o = order; this.g = order.g; this.list = []; this.geo = new Map(); this.job = null; this.due = []; this.rest = 0; }
  get rooms() { return this.g.people.rooms; }
  shape(it, k) {
    const id = it.id + k; let e = this.geo.get(id); if (e) return e; const M = this.o.co.mats, D = new Dish(it, M); if (k) D.setLeft(LEVELS[k]); const b = D.bounds;
    e = { int: weld(D, M.int), glass: weld(D, M.glass), r: Math.max(0.035, Math.min(0.17, Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2)), h: b.max.y - b.min.y }; D.dispose(); this.geo.set(id, e); return e;
  }
  model(it) { const root = new THREE.Group(), M = this.o.co.mats, S = this.shape(it, 0); for (const [g, m] of [[S.int, M.int], [S.glass, M.glass]]) if (g) { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = false; if (m === M.glass) q.renderOrder = 3; root.add(q); } this.g.scene.add(root); return root; }
  // what somebody in v orders
  choose(v, B, r) { const L = menuOf(v, B.card || {}).list, F = L.filter((q) => !q.drink), D = L.filter((q) => q.drink), l = isBar(v) || !F.length ? D : D.length && r() < (v.kind === 'cafe' ? 0.6 : 0.12) ? D : F; return l.length ? l[Math.floor(r() * l.length)] : null; }
  // dishes to be put down: one after the other, not a whole room of them within one frame
  lay() {
    if (this.rest > 0) { this.rest--; return; } const d = this.due.shift(); if (!d) return; const [p, it] = d; if (p.gone || !p.room || p.st !== 'sit' || p.dish) return;
    this.rest = this.geo.has(it.id + 0) ? 0 : 4; this.put(p, it);
  }
  has(p) { return this.list.some((e) => e.p === p); }
  // it stands before p
  put(p, it, root = null) {
    const s = p.seatOf, R = p.room; if (!s || !R || this.list.length >= MOST) return null; const t = tableAt(R.B, s); if (!t) return null; clearTable(R.B, t);
    const at = new THREE.Vector3(t.x, t.y, t.z), e = { p, it, R, s, at, yaw: s.yaw + Math.PI, root: root || this.model(it), k: 0, t: 0, T: 26 + this.rooms.rnd() * 30, off: 0 }; e.root.position.copy(at); e.root.rotation.set(0, e.yaw, 0); this.list.push(e); p.dish = e;
    // where it is, seen by them: they reach for it
    const c = Math.cos(s.yaw), n = Math.sin(s.yaw), dx = t.x - p.sitX, dz = t.z - p.sitZ, sc = p.sc || 1; p.glass = { x: (dx * c - dz * n) / sc, y: (t.y - p.y - (p.L.lift || 0) * sc) / sc + Math.min(0.09, this.shape(it, 0).h * 0.55), z: (dx * n + dz * c) / sc };
    p.kt.phone = 0; p.kt[it.drink ? 'sip' : 'eat'] = 1; p.kt[it.drink ? 'eat' : 'sip'] = 0; return e;
  }
  drop(e) { const i = this.list.indexOf(e); if (i >= 0) this.list.splice(i, 1); e.root.removeFromParent(); if (e.p && e.p.dish === e) { e.p.dish = null; e.p.kt.eat = e.p.kt.sip = 0; } }
  // a room is left behind
  clear(R) { this.due = this.due.filter(([p]) => p.room !== R); for (const e of [...this.list]) if (e.R === R) this.drop(e); if (this.job && this.job.R === R) this.end(true); }

  // ------------------------------------------------------------ the waiter's rounds
  serve(R, p) {
    const W = R.waiter, B = R.B, T = B.till; if (this.job || !W || W.gone || W.st !== 'wait' || W.hit || this.o.on || !T) return false; const tab = tableAt(B, p.seatOf), it = tab && this.choose(R.v, B, this.rooms.rnd); if (!it) return false;
    const pl = this.g.player.pos; if (Math.hypot(pl.x - T.x, pl.z - T.z) < 1.3) return false; const from = this.o.serveSpot({ B, T, v: R.v }, p.seatOf, tab); if (!from) return false;
    const J = (this.job = { R, W, p, it, tab, from, T, ph: 'fetch', t: 0, all: 0, root: null, put: 0 }); if (!this.rooms.go(W, T.x, T.z, (q) => this.reach(J, q, 'take'))) { this.job = null; return false; } return true;
  }
  reach(J, W, ph) { W.st = 'duty'; W.path = null; W.v = 0; J.ph = ph; J.t = 0; if (this.job !== J) this.rooms.back(W); }
  // over: the waiter goes back to their place (now: the player wants them)
  end(now = false) { const J = this.job; if (!J) return; this.job = null; const W = J.W; if (J.root) { if (J.p.seatOf && !J.p.gone && J.p.st === 'sit') this.put(J.p, J.it, J.root); else J.root.removeFromParent(); } if (W && !W.gone && W.room) { W.kt.hold = 0; W.kt.bow = 0; W.hold = null; if (!now) this.rooms.back(W); } }
  round(dt) {
    const J = this.job; if (!J) return; const W = J.W, p = J.p; J.t += dt; J.all += dt; if (W.gone || !W.room) { this.end(true); return; } if (W.hit) return; if (J.all > 60 || p.gone || p.seatOf === null || (!J.root && p.st !== 'sit')) { this.end(); return; }
    if (J.ph === 'take') {
      W.yawT = J.T.yaw; if (J.t > 0.5 && !J.root) { J.root = this.model(J.it); J.r = this.shape(J.it, 0).r; W.kt.hold = 1; W.hold = { x: 0, y: 1.06, z: 0.33, r: J.r, down: 0 }; }
      if (J.t > 1.1) { J.ph = 'bring'; J.t = 0; if (!this.rooms.go(W, J.from.x, J.from.z, (q) => this.reach(J, q, 'serve'))) this.end(); }
    } else if (J.ph === 'serve') {
      const t = J.tab, d = Math.hypot(W.x - t.x, W.z - t.z); W.yawT = Math.atan2(t.x - W.x, t.z - W.z); if (J.t < 0.3 && Math.abs(wrapA(W.yaw - W.yawT)) > 0.3 && (J.w = (J.w || 0) + dt) < 1.2) { J.t = Math.min(J.t, 0.1); return; }
      const k = ss(0.12, 0.85, J.t), sc = W.sc, lift = W.L.lift * sc; if (J.root) { W.hold = { x: 0, y: 1.06 + ((t.y - W.y - lift) / sc + 0.03 - 1.06) * k, z: 0.33 + (d / sc - 0.33) * k, r: J.r, down: k }; J.put = ss(0.45, 0.95, J.t); }
      if (J.t >= 0.95 && J.root) { const r = J.root; J.root = null; W.kt.hold = 0; if (!this.put(p, J.it, r)) r.removeFromParent(); else if (p.dist < 14) this.g.interiors.sounds.push({ type: 'plate', x: t.x, y: t.y, z: t.z }); } W.kt.bow = J.t > 1.15 && J.t < 1.7 ? 1 : 0; if (J.t >= 1.9) this.end();
    }
  }
  update(dt) {
    this.round(dt); if (this.due.length) this.lay(); const P = this.g.people, pl = this.g.player.pos; for (let i = this.list.length - 1; i >= 0; i--) {
      const e = this.list[i], p = e.p; e.t += dt;
      if (p.gone || p.seatOf !== e.s) { // they have left: cleared away once nobody looks
        if (e.p.dish === e) { e.p.dish = null; } e.off += dt; if (e.off > 40 || !P.inView(e.at.x, e.at.y, e.at.z, 0.2) || Math.hypot(pl.x - e.at.x, pl.z - e.at.z) > 14 || (e.s.npc && e.s.npc !== p && e.s.npc.st === 'sit')) this.drop(e); continue;
      }
      // eaten up bit by bit; a new one comes after a while
      if (e.t > e.T && e.k < LEVELS.length - 1) { e.t = 0; e.k++; const S = this.shape(e.it, e.k), M = this.o.co.mats; for (const m of e.root.children) { const g = m.material === M.glass ? S.glass : S.int; if (g) m.geometry = g; } if (e.k === LEVELS.length - 1) { p.kt.eat = p.kt.sip = 0; } }
    }
  }
  // glasses in the hand, the dish the waiter carries: after everybody's pose is set
  present() {
    const J = this.job; if (J && J.root && J.W.posed) { const W = J.W; handPoint(W, 0, _v); handPoint(W, 1, _w); _v.lerp(_w, 0.5); _v.y += 0.012; const k = J.put || 0; J.root.position.copy(_v); if (k) { _w.set(J.tab.x, J.tab.y, J.tab.z); J.root.position.lerp(_w, k); } J.root.rotation.set(0, k ? W.yaw + wrapA(J.p.seatOf ? J.p.seatOf.yaw + Math.PI - W.yaw : 0) * k : W.yaw, 0); }
    for (const e of this.list) {
      if (!e.it.drink) continue; const p = e.p, k = p.gone || !p.posed || p.seatOf !== e.s ? 0 : p.held || 0; if (!k) { if (e.up) { e.up = false; e.root.position.copy(e.at); e.root.rotation.set(0, e.yaw, 0); } continue; }
      e.up = true; handPoint(p, 1, _v); const h = this.shape(e.it, 0).h; _v.y -= Math.min(0.09, h * 0.55); const c = Math.cos(p.yaw), s = Math.sin(p.yaw); _v.x -= 0.022 * c - 0.02 * s; _v.z += 0.022 * s + 0.02 * c; e.root.position.copy(e.at).lerp(_v, k); e.root.rotation.set(-(p.tip || 0), p.yaw, 0, 'YXZ');
    }
  }
}
