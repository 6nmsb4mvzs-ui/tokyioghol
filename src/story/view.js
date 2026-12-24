// What one sees through the windows of the story's own rooms: the real city. The rooms lie under
// the ground, where nothing of the streets is in their way; each belongs to a real house (or runs
// along a real railway line), and while one of its windows is in the picture the frame is drawn in
// two goes. First the city, from where the camera would be if the room stood there, with
// everything on this side of the wall cut off; then the room over it, whose panes are holes.
import * as THREE from 'three';
import { Batch } from '../world/flora/flora.js';
import { Kit, mat, lit } from './props.js';

const { sin, cos, PI, max } = Math, v3 = () => new THREE.Vector3();
const _p = v3(), _n = v3(), _c = v3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), _f = new THREE.Frustum(), _s = new THREE.Sphere();
// the hole in the wall: nothing behind it is drawn over what the first go left there
const HOLE = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
const GLASS = new THREE.MeshStandardMaterial({ color: '#8fa3ad', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.05, depthWrite: false });
export function pane(k, x, y, z, w, h, ry, o = {}) {
  const g = new THREE.PlaneGeometry(w, h), a = new THREE.Mesh(g, HOLE); a.position.set(x, y, z); a.rotation.y = ry; a.renderOrder = -1000; a.userData.noShade = true; k.g.add(a);
  if (o.glass !== 0) { const b = new THREE.Mesh(g, GLASS); b.position.set(x + sin(ry) * 0.012, y, z + cos(ry) * 0.012); b.rotation.y = ry; b.renderOrder = -10; k.g.add(b); }
  (k.wins = k.wins || []).push({ m: a, w, h, ry }); return a;
}
// a cherry tree's spring: the first buds open, everything in flower, leaves
const SPRING = [82, 98, 124];
export class View {
  // T: the stage; at: { x, y, z, out } where its first window is in the city, and which way it looks
  constructor(T, at) { this.T = T; this.M = new THREE.Matrix4(); this.I = new THREE.Matrix4(); this.plane = new THREE.Plane(); this.wins = T.kits.flatMap((k) => (k.wins || []).map((w) => ({ ...w, k }))); this.place(at); }
  // what lies past the walls of the room is dark, not the city
  dark() { if (this.veil) return; const m = this.veil = new THREE.Mesh(new THREE.SphereGeometry(60, 12, 8), new THREE.MeshBasicMaterial({ color: '#000', side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false })); m.renderOrder = -999; m.frustumCulled = false; m.userData.noShade = true; m.visible = false; const w = this.wins[0].m; w.updateWorldMatrix(true, false); m.position.setFromMatrixPosition(w.matrixWorld); this.T.kits[0].g.parent.add(m); }
  // a tree of the city in front of the window
  tree(flora, L, day) { this.wood = flora; this.B = new Batch(); for (const [n, x, y, z, yaw, s] of L) this.B.add(n, x, y, z, yaw, s, s, n, 1); flora.mount(this.B); if (day !== undefined) flora.fix = SPRING[+day]; }
  // the flat across the road: a bay window with the light on and four people at a table; x, y, z: the middle
  // of its sill on the wall over there, yaw: the way it looks (towards us)
  four(scene, [x, y, z, yaw]) {
    const k = new Kit(), W = 2.7, H = 1.5, D = 1.15, F = mat('#6b5444', { roughness: 0.7 }), warm = lit('#ffd9a0', 0.55), wood = mat('#8a5f3e', { roughness: 0.6 }); k.box(warm, W, H, 0.03, 0, H / 2, 0.03, 0); k.box(mat('#c9a97c'), W, 0.04, D, 0, 0.0, D / 2, 0); k.box(lit('#ffe2b4', 0.7), W, 0.04, D, 0, H, D / 2, 0); for (const e of [-1, 1]) { k.box(warm, 0.03, H, D, e * (W / 2 - 0.02), H / 2, D / 2, 0); k.box(F, 0.09, H + 0.18, 0.09, e * W / 2, H / 2, D, 0.01); } for (const h of [-0.05, H + 0.05]) k.box(F, W + 0.12, 0.1, D + 0.06, 0, h, D / 2, 0.012); k.box(F, 0.045, H, 0.045, 0, H / 2, D, 0.006);
    k.box(wood, 1.3, 0.04, 0.5, 0, 0.5, 0.52, 0.01); k.box(wood, 0.08, 0.5, 0.08, 0, 0.25, 0.52, 0); k.cyl(lit('#fff0c8', 1.6), 0.09, 0.17, 0.12, 0, 1.18, 0.52, 18); k.cyl(F, 0.006, 0.006, 0.26, 0, 1.37, 0.52, 6); for (const [a, c] of [[-0.36, '#f0ece0'], [-0.05, '#d87a4a'], [0.3, '#f0ece0']]) k.cyl(mat(c), 0.07, 0.045, 0.05, a, 0.545, 0.5, 14);
    k.done(); this.at4 = []; for (const [X, Z, s, top, hair, ph] of [[-0.86, 0.5, 1, '#5a6a7a', '#2e2622', 0], [0.86, 0.5, 0.94, '#b8705a', '#4a3428', 1.7], [-0.34, 0.24, 0.72, '#d8b04a', '#3a2a22', 3.1], [0.3, 0.24, 0.8, '#6a9a84', '#2a2220', 4.4]]) { const q = new Kit(); q.ball(mat(top), 0.17, 0, 0.42, 0, 1.35, 16); q.box(mat(top), 0.36, 0.1, 0.2, 0, 0.55, 0, 0.05); q.ball(mat('#d9ae90'), 0.095, 0, 0.79, 0.01, 1.18, 16); q.ball(mat(hair), 0.104, 0, 0.825, -0.02, 1.05, 16); q.done(); q.g.position.set(X, 0.02, Z); q.g.scale.setScalar(s); q.g.rotation.y = X < -0.5 ? PI / 2 : X > 0.5 ? -PI / 2 : 0; k.g.add(q.g); this.at4.push([q.g, ph]); }
    k.g.position.set(x, y, z); k.g.rotation.y = yaw; k.g.traverse((m) => { m.castShadow = false; }); scene.add(k.g); this.flat = k.g;
  }
  close() { if (this.flat) { this.flat.removeFromParent(); this.flat.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); this.flat = null; } if (this.wood) { this.wood.drop(this.B); this.wood.fix = null; this.wood = null; } if (this.veil) { this.veil.removeFromParent(); this.veil.geometry.dispose(); this.veil.material.dispose(); this.veil = null; } }
  place(at) {
    const w = this.wins[0]; this.at = at; w.m.updateWorldMatrix(true, false); _c.setFromMatrixPosition(w.m.matrixWorld); const turn = at.out - (this.T.W.yaw + w.ry + PI); this.turn = turn; _q.setFromAxisAngle(UP, turn);
    this.M.makeTranslation(at.x, at.y, at.z).multiply(_m.makeRotationFromQuaternion(_q)).multiply(_m.makeTranslation(-_c.x, -_c.y, -_c.z)); this.I.copy(this.M).invert();
  }
  // a window that travels: along a railway line. gap: where on it the sea comes between the houses
  rail(path, { gap, side, v = 19 }) { this.R = { path, side, gap, s: gap - v * 5.6, v, to: v, o: {} }; this.plane.open = true; this.step(0); }
  // the end of a platform at a line: the room's x runs along the track, whose middle is at z = tz, the rails at y = ty
  track(path, s, tz, ty) { const w = this.wins[0].m.position, o = path.at(s + w.x, {}), k = w.z - tz; this.place({ x: o.x - o.dz * k, y: o.y + w.y - ty, z: o.z + o.dx * k, out: Math.atan2(o.dx, o.dz) }); }
  prop(n, v) { const R = this.R; if (this.wood && n === 'tree') this.wood.fix = SPRING[+v]; if (R && n === 'gap') R.to = max(12, Math.min(34, (R.gap - R.s) / 0.8)); }
  step(dt) {
    if (this.flat) { this.t4 = (this.t4 || 0) + dt; for (const [g, p] of this.at4) { g.rotation.x = 0.05 * sin(this.t4 * 0.7 + p) + 0.05 * max(0, sin(this.t4 * 0.31 + p * 2)); g.rotation.z = 0.04 * sin(this.t4 * 0.43 + p * 3); } }
    const R = this.R; if (!R) return; R.v += (R.to - R.v) * (1 - Math.exp(-dt * 3)); if (R.s > R.gap + 125) R.to = 19; R.s += R.v * dt; const o = R.path.at(R.s, R.o), nx = -o.dz * R.side, nz = o.dx * R.side; const a = this._at || (this._at = {}); a.x = o.x + nx * 1.42; a.y = o.y + 2.3; a.z = o.z + nz * 1.42; a.out = Math.atan2(nx, nz); this.place(a);
  }
  // the pane that fills most of the picture; null: none is in it
  best(cam) {
    cam.updateMatrixWorld(); _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let b = null, bs = 0;
    for (const w of this.wins) {
      if (!w.m.visible) continue; w.m.updateWorldMatrix(true, false); _c.setFromMatrixPosition(w.m.matrixWorld); _n.set(0, 0, 1).transformDirection(w.m.matrixWorld); _p.copy(cam.position).sub(_c); const d = _p.dot(_n); if (d < 0.02) continue; _s.set(_c, Math.hypot(w.w, w.h) / 2); if (!_f.intersectsSphere(_s)) continue;
      const s = w.w * w.h * d / max(0.05, _p.lengthSq()); if (s > bs) { bs = s; b = w; this.plane.setFromNormalAndCoplanarPoint(_n.negate(), _c); }
    }
    if (b) this.plane.applyMatrix4(this.M).constant += 0.02; return b;
  }
  into(cam) { cam.position.applyMatrix4(this.M); cam.quaternion.premultiply(_q.setFromAxisAngle(UP, this.turn)); cam.updateMatrixWorld(); }
  back(cam) { cam.position.applyMatrix4(this.I); cam.quaternion.premultiply(_q.setFromAxisAngle(UP, -this.turn)); cam.updateMatrixWorld(); }
}
