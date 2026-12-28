// A piece of clothing out of the bag, to look at it: she reaches into the bag, shakes it open and
// holds it up before her with both hands (a shirt by the shoulders, trousers by the waist), turns
// it to see the back and folds it away again. Small things (a chain, a cap, shoes) hang from one
// hand and turn there.
//
// It is the real garment (wear/shapes.js) with its painted cloth, on nobody, pressed flatter so
// that it hangs like something without a body in it. The mouse turns it a little in third person.
import * as THREE from 'three';
import { buildCut, geoFlags, CUTS } from '../wear/index.js';
import { paint } from '../wear/painter.js';
import { geometry, clothMaterial, tex } from './figure.js';
import { clamp, sstep, placeHand, chestFrame, handFrame } from './ik.js';

const BIG = new Set(['top', 'mid', 'outer', 'jacket', 'bottom', 'over']);
const DUR = { open: 0.5, fold: 0.4 };
const _o = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), PI = Math.PI;
const smooth = (t) => t * t * (3 - 2 * t);

export class Inspect {
  constructor(items) { this.I = items; this.A = items.A; this.c = items.c; this.on = null; this.view = null; }
  get root() { return this.c.root; }

  start(it) {
    this.stop(); const c = CUTS[it.sh], m = buildCut(it.sh, c.sex === 1 ? 1 : 0, 1, geoFlags(it.sh, it.f || '', it.g)), g = geometry(m); g.computeBoundingBox();
    // (only what is drawn counts)
    const P = g.attributes.position, N = g.attributes.normal, I = g.index; let x0 = 9, x1 = -9, y0 = 9, y1 = -9, z0 = 9, z1 = -9; for (let k = 0; k < I.count; k++) { const i = I.getX(k), x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    const h = y1 - y0, big = h > 0.28 && (x1 - x0) > 0.2 && it.slot !== 'bag' && it.slot !== 'shoes', legs = it.slot === 'bottom', f = big ? 0.5 : 1, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    // a pair (gloves, shoes) is brought together
    let gap = 9; if (!big) for (let k = 0; k < I.count; k++) gap = Math.min(gap, Math.abs(P.getX(I.getX(k)) - cx)); const pair = gap < 1 && gap > 0.02 ? gap - 0.008 : 0;
    // held here: a top by the shoulders, trousers and skirts by the waist
    const oy = big ? (legs ? y1 - 0.012 : Math.min(y1 - 0.012, 1.405)) : y1 - 0.004; let hx = 0.02; if (big) { let w = 0; for (let k = 0; k < I.count; k++) { const i = I.getX(k); if (Math.abs(P.getY(i) - oy) < 0.02) w = Math.max(w, Math.abs(P.getX(i) - cx)); } hx = clamp(w * (legs ? 0.9 : 0.86), 0.08, 0.17); }
    const A = Float32Array.from(P.array), B = Float32Array.from(N.array); for (let i = 0; i < P.count; i++) { A[i * 3] -= cx; if (pair) A[i * 3] -= Math.sign(A[i * 3]) * pair; A[i * 3 + 1] -= oy; A[i * 3 + 2] = (A[i * 3 + 2] - cz) * f; const nz = B[i * 3 + 2] / f, l = Math.hypot(B[i * 3], B[i * 3 + 1], nz) || 1; B[i * 3] /= l; B[i * 3 + 1] /= l; B[i * 3 + 2] = nz / l; }
    g.setAttribute('position', new THREE.BufferAttribute(A, 3)); g.setAttribute('normal', new THREE.BufferAttribute(B, 3)); g.boundingSphere = null; g.boundingBox = null;
    const mat = clothMaterial(), mesh = new THREE.Mesh(g, mat), G = new THREE.Group(); mesh.castShadow = true; mesh.frustumCulled = false; G.add(mesh); G.visible = false; this.root.add(G);
    const M = (this.on = { it, G, mesh, mat, big, legs, h, hx, act: 'take', t: 0, dur: 1, grab: 0.5, ready: false, spin: 0, spinT: 0, side: 0, flip: 1, wait: 2.6, t0: 0, sw: 0 }); this.pack('take');
    paint({ t: 'item', it, S: 512, normal: false }, 2).then((r) => { if (!mat.map || M.dead) return; const t = (M.tex = tex(r.data, r.S, true)); mat.map = t; mat.emissiveMap = t; mat.roughness = 0.95 - 0.6 * r.gloss; mat.metalness = r.metal ? 0.35 : 0; mat.needsUpdate = true; M.ready = true; }).catch(() => { M.ready = true; });
    return M;
  }
  // put away: folded and back into the bag
  stow() { const M = this.on; if (!M) return false; if (M.act === 'take' && M.t < 0.6) { this.I.pack.drop(); this.stop(); } else if (M.act === 'look' || M.act === 'open') { M.act = 'fold'; M.t = 0; M.dur = DUR.fold; this.I.say('cloth'); } return true; }
  // out of the backpack, and back into it (pack.js)
  pack(name) { const M = this.on, a = this.I.pack.begin(name, 1, this.A.lastS || {}, { big: true, carry: (Q) => this.fist(Q, this.A.lastS, M) }); a.wait = () => this.on === M && !M.ready; M.dur = name === 'take' && M.big ? a.end : a.free; M.grab = a.grab; }
  stop() { const M = this.on; if (!M) return; this.on = null; M.dead = true; M.G.removeFromParent(); M.mesh.geometry.dispose(); M.mat.dispose(); if (M.tex) M.tex.dispose(); }
  get busy() { return !!this.on && this.on.act !== 'look'; }
  uses(i) { const M = this.on; return !!M && (M.big || i === 1); }

  update(s, dt) {
    const M = this.on; if (!M) return; if (s.inWater > 0 || s.car || this.A.board.active) { this.stop(); return; }
    // (the cloth is painted before it comes out)
    if (M.act === 'take' && M.t > M.grab - 0.06 && !M.ready) return;
    M.t += dt; M.t0 += dt;
    if (M.act === 'look') {
      // held still for a while, then turned round to see the other side
      M.wait -= dt; if (M.wait < 0) { M.wait = 3.4; M.flip = 0; M.from = M.side; this.I.say('cloth'); }
      if (M.flip < 1) { M.flip = Math.min(1, M.flip + dt / 0.75); M.side = M.from + PI * smooth(M.flip); }
      M.spin += (clamp(M.spinT, -0.9, 0.9) - M.spin) * (1 - Math.exp(-dt * 7)); if (s.speed > 0.7) this.stow(); return;
    }
    if (M.t < M.dur) return; M.t = 0;
    if (M.act === 'take') { M.act = 'open'; M.dur = DUR.open; this.I.say('cloth'); } else if (M.act === 'open') M.act = 'look'; else if (M.act === 'fold') { M.act = 'stow'; this.pack('stow'); } else this.stop();
  }
  // the mouse, while it is held up in third person
  turn(dx) { if (this.on) this.on.spinT = clamp(this.on.spinT + dx * 0.006, -1, 1); }

  // where it is held up, in the figure's space: _b
  spot(P, s, M) {
    // (through her own eyes: held up into the view)
    if (s.fp) return this.I.fpPt(P, s, M.big ? 0 : 0.05, M.big ? (M.legs ? 0.15 : 0.1) : 0.07, M.big ? 0.47 : 0.4, _b); const f = chestFrame(P); return _b.set(M.big ? 0 : 0.07, M.big ? (M.legs ? 0.1 : 0.17) : 0.2, M.big ? 0.36 : 0.3).applyQuaternion(f.q).add(f.p); }
  open(M) { return M.act === 'look' ? 1 : M.act === 'open' ? smooth(clamp(M.t / DUR.open, 0, 1)) : M.act === 'fold' ? 1 - smooth(clamp(M.t / DUR.fold, 0, 1)) : 0; }
  pose(P, s) {
    const M = this.on; if (!M) return; const I = this.I;
    if (M.act === 'take' || M.act === 'stow') { if (M.act === 'take' && M.t > M.grab + 0.6 && !I.pack.uses(1)) this.fist(P, s, M); return; }
    const k = this.open(M), dn = k * (s.fp ? 0.4 : 1); P.nx += 0.1 * dn; P.ex += (M.big ? 0.13 : 0.05) * dn; P.cx += 0.02 * k;
    this.spot(P, s, M); const x = _b.x, y = _b.y, z = _b.z, a = this.angle(M), fl = Math.sin(PI * clamp(M.flip, 0, 1)), sway = Math.sin(M.t0 * 1.1) * 0.006;
    if (!M.big) { I.between(P, 1, (Q) => this.fist(Q, s, M), (Q) => placeHand(Q, 1, _o.set(-0.026, -0.1, 0.026), x, y + sway, z, [0.9, -0.8, -0.1], [-0.6, -0.5, -0.4], 0, 0.1, 0), k); return; }
    // each hand where the cloth is at its side; turning, they meet in the middle
    const w = M.hx * (1 - 0.82 * fl), c = Math.cos(M.spin), n = Math.sin(M.spin); void a;
    for (const i of [0, 1]) { const sd = i ? 1 : -1, tx = x + sd * w * c, tz = z - sd * w * n; const at = (Q) => placeHand(Q, i, _o.set(-sd * 0.026, -0.1, 0.026), tx, y + sway + 0.004, tz, [1, -0.75, -0.2], [-0.35, -0.75, 0.3], 0, 0.15, 0); if (i) I.between(P, 1, (Q) => this.fist(Q, s, M), at, k); else I.blendTo(P, 0, at, k); }
  }
  // folded in the hand, before the chest
  fist(Q, s, M) { this.spot(Q, s, M); placeHand(Q, 1, _o.set(-0.03, -0.09, 0.02), _b.x + 0.06, _b.y - 0.16, _b.z - 0.08, [0.9, -0.8, -0.2], [-0.9, 0.2, 0.1], 0, 0, 0); }
  angle(M) { return PI + M.side + M.spin; }
  // after the skeleton is set
  place(s) {
    const M = this.on; if (!M) return; const P = this.A.P, G = M.G, k = this.open(M); G.visible = M.ready && !(M.act === 'take' && M.t < M.grab) && !(M.act === 'stow' && M.t > M.grab); if (!G.visible) return;
    handFrame(P, 1, _a, _q); _a.add(_o.set(-0.034, -0.095, 0.022).applyQuaternion(_q)); this.spot(P, s, M);
    const u = M.act === 'open' ? k + Math.sin(PI * k) * 0.06 : k, sm = M.big ? 0.24 : 0.7; G.position.copy(_a).lerp(_b, k); G.position.y += Math.sin(M.t0 * 1.1) * 0.006 * k;
    G.scale.set(sm + (1 - sm) * u, sm * 0.8 + (1 - sm * 0.8) * u, sm + 0.5 * (1 - k) * (M.big ? 1 : 0) + (1 - sm) * u);
    _q.setFromAxisAngle(UP, this.angle(M)); const sw = Math.sin(M.t0 * 1.7) * 0.02 + Math.sin(PI * clamp(M.flip, 0, 1)) * 0.14; _q2.setFromAxisAngle(_o.set(1, 0, 0), sw); G.quaternion.copy(_q2).multiply(_q);
  }
}
void BIG;
