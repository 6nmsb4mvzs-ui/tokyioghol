// Something carried for somebody over a longer way (jobs/goods.js): a parcel in both hands before
// the belly, a bag that hangs from its handle and swings with the steps, flowers upright in the
// fist, an envelope between the fingers. The weight shows: the trunk leans against it, the shoulder
// drops, the arm that has it swings less. Stepping on the board, onto a bicycle or into a car, what is
// small goes into the backpack or onto the seat beside.
import * as THREE from 'three';
import { clamp, lerp, sstep, damp, qE, armFK, placeHand, chestFrame, Arm, SCALE } from './ik.js';
import { makeHeld } from '../story/props.js';
import { gripOf, closing } from '../story/grips.js';
import { GOODS } from '../jobs/goods.js';

const V3 = THREE.Vector3, _a = new V3(), _b = new V3(), _c = new V3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), ONE = new V3(1, 1, 1), X = new V3(1, 0, 0), Z = new V3(0, 0, 1), UP = new V3(0, 1, 0);
const HIDE = new Set(['pay', 'card', 'take', 'dress', 'chair', 'sit', 'drive', 'ride', 'selfie', 'stretch', 'squat', 'dance', 'wave', 'rail']);

export class Load {
  constructor(items) { this.I = items; this.A = items.A; this.c = items.c; this.on = null; this.kits = {}; this.w = 0; this.h = 1; this.sw = [0, 0, 0, 0]; this.dy = 0; this.vy = 0; this.was = new Arm(); this.to = new Arm(); this.rel = new THREE.Matrix4(); this.pv = new V3(); this.pp = null; this.shook = 0; this.at = null; this.out = null; this.one = 0; this.oneW = 0; this.hid = false; this.hw = new V3(); }
  // from now on Kai has this (null: nothing any more)
  set(kind) {
    if (!kind) { this.on = null; for (const k in this.kits) this.kits[k].g.visible = false; return; } if (this.on && this.on.kind === kind && !this.on.off) return; this.set(null); const g = GOODS[kind]; if (!g) return;
    const k = this.kits[kind] || (this.kits[kind] = makeHeld(kind)); k.g.traverse((m) => { if (m.isMesh) m.frustumCulled = false; }); this.on = { kind, g, k, two: g.way === 'two' }; this.w = 0; this.sw.fill(0); this.pp = null; this.shook = 0;
    if (this.on.two) this.c.root.add(k.g); else (this.h ? this.c.armR : this.c.armL).hand.add(k.g); k.g.visible = false;
  }
  // let go of: the arms come down from there
  drop() { const O = this.on; if (!O) return; O.k.g.visible = false; O.off = true; }
  // where it would be if nobody else had hold of it
  home(o) { return o.copy(this.hw); }
  // put away for the moment: into the bag, beside the seat
  get away() { const A = this.A, s = A.lastS || {}; return !this.on || this.hid || !!s.car || s.inWater > 0 || A.board.active || A.rideW > 0 || (A.emote && A.emoteOut === 0 && HIDE.has(A.emote)); }
  uses(i) { return !!this.on && !this.gone && (this.on.two ? !(i && this.one) : i === this.h); }
  // no way to get onto the board or a bicycle with this
  get both() { return !!this.on && !this.on.off && !this.on.g.pack; }
  update(s, dt) {
    const O = this.on; this.gone = this.away; this.w = damp(this.w, O && !O.off && !this.gone ? 1 : 0, 9, dt); if (O && O.off && this.w < 0.02) { this.set(null); return; } this.oneW = damp(this.oneW, this.one, 8, dt); if (!O) return; O.t = (O.t || 0) + dt;
    // how much it is shaken: running, jumping down, turning on the spot
    const hit = s.landed ? clamp(s.landV * 0.16, 0, 1) : 0; this.shook = this.gone ? 0 : (s.speed > 3.6 ? (s.speed - 3.2) * 0.1 * dt : 0) + hit; if (s.landed) this.vy -= s.landV * 0.09;
    this.vy += (-this.dy * 210 - this.vy * 15 - clamp(this.A.hipAy || 0, -25, 25) * 0.35) * Math.min(dt, 0.033); this.dy = clamp(this.dy + this.vy * Math.min(dt, 0.033), -0.03, 0.03);
  }
  // where a box is held: a point of the chest's frame, upright
  spot(P, s) { const g = this.on.g; return _a.set(0, (s.fp ? -0.33 : -0.29) + g.h * 0.32 + this.dy, 0.125 + g.d / 2 + (s.fp ? 0.03 : 0)); }
  // the empty hand that comes up to be given something, or has just let go
  reach(P, k) { const h = this.h, sd = h ? 1 : -1, C = P.arm[h]; this.was.copy(C); _c.copy(this.out.p); this.c.root.worldToLocal(_c); placeHand(P, h, _a.set(-sd * 0.02, -0.08, 0.01), _c.x, _c.y, _c.z, [0.7, -0.75, -0.3], [-0.7, 0.6, 0.1], 0, 0, 0); this.to.copy(C); C.copy(this.was).blend(this.to, k); }
  pose(P, s) {
    const O = this.on; if (this.at && !O) this.empty(P, s); if (!O && this.out) this.reach(P, this.out.k); if (!O || this.w < 0.002 || this.gone) return; const g = O.g, h = this.h, sd = h ? 1 : -1, w = sstep(0, 1, this.w), A = this.A, mv = A.locoW, run = A.runK, kg = g.kg * w;
    if (O.two) {
      P.sx -= 0.045 * kg * (1 - run * 0.5); P.cx -= 0.03 * kg; P.nx += 0.05 * kg; P.hz += 0.012 * kg;
      const f = chestFrame(P), t = this.spot(P, s); t.x -= 0.05 * this.oneW; t.applyQuaternion(f.q).add(f.p); this.c.root.localToWorld(this.hw.copy(t)); if (this.at) { _c.copy(this.at.p); this.c.root.worldToLocal(_c); t.lerp(_c, this.at.k); }
      // level across, a little of the lean of the trunk along
      _q.setFromAxisAngle(UP, Math.atan2(_b.set(0, 0, 1).applyQuaternion(f.q).x, _b.z)); _q2.copy(f.q).slerp(_q, 0.8); this.rel.compose(t, _q2, ONE); _c.copy(t);
      for (const i of [0, 1]) { const e = i ? 1 : -1, C = P.arm[i]; this.was.copy(C); _b.set(e * (g.w / 2 + 0.012), -g.h * 0.3, -g.d * 0.06).applyQuaternion(_q2).add(_c); placeHand(P, i, _a.set(-e * 0.014, -0.088, 0.004), _b.x, _b.y, _b.z, [0.75, -0.75, -0.5], [-1, 0.3, 0], 0, 0, 0); C.g = 0.16; this.to.copy(C); C.copy(this.was).blend(this.to, w * (i ? 1 - this.oneW : 1)); }
      // (kept in the frame of the chest: what comes on top of the pose moves both)
      _m.compose(f.p, f.q, ONE).invert(); this.rel.premultiply(_m); return;
    }
    const C = P.arm[h]; this.was.copy(C);
    if (g.way === 'hang') {
      // beside the leg, the swing of the arm held back by the weight
      P.sz -= sd * 0.035 * kg; P['u' + h + 'y'] -= 0.012 * kg; P.nz += sd * 0.02 * kg; armFK(C, sd, 0.02 - run * 0.12, 0.13 + g.out * 1.25, 0.1 + run * 0.28, -0.1); C.g = 0.95; this.to.copy(C); C.copy(this.was).blend(this.to, w * (1 - 0.3 * mv * (1 - run * 0.4)));
    } else if (g.way === 'stem') {
      const y = s.fp ? -0.24 : -0.2; placeHand(P, h, _a.set(-sd * 0.03, -0.078, 0.008), ...this.root(P, sd * 0.15, y + this.dy, 0.25), [0.8, -0.7, -0.35], [-1, 0.05, 0.1], 0, 0, 0); C.g = 0.9; this.to.copy(C); C.copy(this.was).blend(this.to, w * (1 - 0.12 * mv));
    } else { _q.copy(C.lo); qE(_q2, -0.16 - run * 0.5, 0, 0); C.lo.multiply(_q3.identity().slerp(_q2, w * 0.6)); }
    if (this.out) this.reach(P, this.out.k);
    const F = closing(O.kind, w, h); if (F) { const L = P.fingers; if (L) { F[1 - h] = L[1 - h] || null; } P.fingers = F; }
  }
  empty() {}
  root(P, x, y, z) { const f = chestFrame(P); _b.set(x, y, z).applyQuaternion(f.q).add(f.p); return [_b.x, _b.y, _b.z]; }
  // after the skeleton is set
  place(s, dt) {
    const O = this.on; if (!O) return; const g = O.k.g; g.visible = !this.gone && !O.off && this.w > 0.12; if (!g.visible) { this.pp = null; return; }
    if (O.two) { const c = this.c; _m.multiplyMatrices(_m2.copy(c.root.matrixWorld).invert(), c.chest.matrixWorld).multiply(this.rel); _m.decompose(g.position, g.quaternion, _a); return; }
    const G = gripOf(O.kind, this.h), H = g.parent; if (!G) return; H.updateWorldMatrix(true, false); H.matrixWorld.decompose(_a, _q, _b); _q3.copy(G.q);
    if (O.g.way === 'hang') {
      // upright, and swinging: the handle is moved, the bag comes after
      const D = Math.min(dt, 0.033), W = this.sw; if (this.pp && dt > 1e-4) { _c.copy(_a).sub(this.pp).multiplyScalar(1 / dt); const ax = clamp((_c.x - this.pv.x) / dt, -30, 30), az = clamp((_c.z - this.pv.z) / dt, -30, 30), n = 1 / (O.g.len || 0.3); this.pv.copy(_c); W[1] += ((az * 0.5 - 9.8 * W[0]) * n - W[1] * 3.2) * D; W[3] += ((-ax * 0.5 - 9.8 * W[2]) * n - W[3] * 3.2) * D; W[0] = clamp(W[0] + W[1] * D, -0.42, 0.42); W[2] = clamp(W[2] + W[3] * D, -0.42, 0.42); } else this.pv.set(0, 0, 0); (this.pp || (this.pp = new V3())).copy(_a);
      _b.copy(UP).applyQuaternion(_q3).applyQuaternion(_q); if (_b.y < -0.98) _q3.premultiply(_q2.setFromAxisAngle(Z, Math.PI)); else { _q2.setFromUnitVectors(_b.normalize(), UP); _q3.premultiply(_q); _q3.premultiply(_q2); _q3.premultiply(_q2.setFromAxisAngle(X, W[0])).premultiply(_q2.setFromAxisAngle(Z, W[2])); _q3.premultiply(_q2.copy(_q).invert()); }
    }
    g.quaternion.copy(_q3); g.position.copy(G.p).sub(_a.copy(G.at).applyQuaternion(_q3));
  }
}
void lerp; void SCALE;
