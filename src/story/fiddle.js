// Somebody plays the violin: it lies on the left collar bone, the jaw on its rest, the left hand is
// round the neck, the right one leads the bow. The bow hangs in the hand and lies on the strings.
import * as THREE from 'three';
import { makeHeld } from './props.js';
import { BRIDGE, HAIR, stringY } from './violin.js';

const { sin, cos, min, max, floor, hypot, abs } = Math, v3 = () => new THREE.Vector3(), ss = (t) => { t = min(1, max(0, t)); return t * t * (3 - 2 * t); };
const A = v3(), C = v3(), G = v3(), U = v3(), D = v3(), X = v3(), F = v3(), M = new THREE.Matrix4(), R = new THREE.Matrix4(), I = new THREE.Matrix4();
const AT = [0.022, 0.208, 0.068], ROT = [-0.05, 0.74, 0.36], K = 1.04, ZC = BRIDGE + 0.031, AHEAD = 0.024;
// how far the frog is from the strings: long strokes and short ones; and which string it is on
export const strokeAt = (t) => { const u = t * 0.62 + 0.16 * sin(t * 0.37), q = u - floor(u), k = q < 0.5 ? q * 2 : 2 - q * 2, s = 0.72 + 0.28 * sin(t * 0.21 + 1); return 0.1 + 0.37 * s * k * k * (3 - 2 * k); };
const leanAt = (t) => 0.13 * sin(t * 0.47 + 0.6) + 0.07 * sin(t * 1.31);
const put = (P, p, f, u, e, g) => { P.x = p.x; P.y = p.y; P.z = p.z; for (const [o, v] of [[P.f, f], [P.u, u], [P.e, e]]) { const l = hypot(v[0], v[1], v[2]) || 1; for (let k = 0; k < 3; k++) o[k] = v[k] / l; } P.g = g; P.w = 1; };
const h = (n) => { const s = sin(n * 91.7 + 3.1) * 43758.5; return s - floor(s); };

export class Fiddle {
  constructor(a, clock) {
    this.a = a; this.now = clock; const v = this.v = makeHeld('violin'), b = this.b = makeHeld('bow'), chest = this.chest = a.byName.chest; v.g.position.set(...AT); v.g.rotation.set(...ROT); v.g.scale.setScalar(K); v.g.updateMatrix(); b.g.matrixAutoUpdate = false; chest.add(v.g, b.g);
    a.act.task[1] = (P) => this.left(P); a.act.task[0] = (P) => this.right(P); a.also('fiddle', a); this.old = a.fingers; a.fingers = [{ k: 1, f: [[0.5, 0.95, 0.5, 0.04], [0.55, 1.0, 0.5, 0], [0.62, 0.95, 0.45, -0.02], [0.5, 0.75, 0.3, -0.06]], t: [0.25, 0.5, 0.55, 0] }, { k: 1, f: [0, 1, 2, 3].map(() => [0.6, 1.1, 0.7, 0]), t: [0.05, 0.35, 0.3, 0] }];
  }
  // from the violin into the person's own frame
  frame() { return R.copy(this.a.root.matrixWorld).invert().multiply(M.multiplyMatrices(this.chest.matrixWorld, this.v.g.matrix)); }
  dir(m, x, y, z) { X.set(x, y, z).transformDirection(m); return [X.x, X.y, X.z]; }
  left(P) {
    const t = this.now(), m = this.frame(), fg = this.a.fingers[1].f, vib = 0.0022 * sin(t * 33) * (0.5 + 0.5 * sin(t * 0.8)), sh = 0.012 * ss(sin(t * 0.33) * 3); A.set(-0.034, -0.052, 0.447 - sh + vib).applyMatrix4(m); put(P, A, this.dir(m, 0.2, 0.93, -0.22), this.dir(m, -0.88, 0.12, 0.4), [0.12, -1, 0.05], 0.4);
    // one finger after the other comes down
    const n = t * 2.1, i = floor(n), k = ss((n - i) * 3.2), a0 = floor(h(i - 1) * 4.99), a1 = floor(h(i) * 4.99); for (let j = 0; j < 4; j++) { const d = (j < a0 ? 1 - k : 0) + (j < a1 ? k : 0); fg[j][0] = 0.42 + 0.34 * d; fg[j][1] = 1.12 + 0.1 * d; fg[j][2] = 0.55 + 0.25 * d; } return 'reach';
  }
  right(P) {
    const t = this.now(), m = this.frame(), s = strokeAt(t), w = leanAt(t), c = cos(w), n = sin(w); A.set(0, stringY(ZC), ZC); A.x += -c * (s - AHEAD) - n * HAIR; A.y += -n * (s - AHEAD) + c * HAIR; const f = [0.42, -0.62, 0.66], u = [0.36, 0.76, 0.52]; A.x += -f[0] * 0.1 + u[0] * 0.018; A.y += -f[1] * 0.1 + u[1] * 0.018; A.z += -f[2] * 0.1 + u[2] * 0.018; A.applyMatrix4(m); put(P, A, this.dir(m, ...f), this.dir(m, ...u), [-0.9, -0.75, 0.1], 0.35); return 'reach';
  }
  // the bow, after the body has moved: through the fingers and over the strings
  step() {
    const { a, b } = this, sc = a.sc * K, w = leanAt(this.now()), hd = a.byName.handL; hd.updateWorldMatrix(true, false); M.multiplyMatrices(this.chest.matrixWorld, this.v.g.matrix); C.set(0, stringY(ZC), ZC).applyMatrix4(M); U.set(-sin(w), cos(w), 0).transformDirection(M);
    // (between the thumb and the bent fingers: down from the wrist, on the side of the palm)
    G.set(0.018, -0.1, 0).applyMatrix4(hd.matrixWorld).addScaledVector(U, -HAIR * sc); D.subVectors(C, G).normalize(); U.addScaledVector(D, -U.dot(D)).normalize(); X.crossVectors(U, D); F.copy(G).addScaledVector(U, HAIR * sc).addScaledVector(D, -AHEAD * sc);
    I.makeBasis(X, U, D); I.scale(A.set(sc, sc, sc)); I.setPosition(F); b.g.matrix.copy(this.chest.matrixWorld).invert().multiply(I); b.g.matrixWorldNeedsUpdate = true;
  }
  stop() { const { a } = this; this.v.g.removeFromParent(); this.b.g.removeFromParent(); a.act.task[0] = a.act.task[1] = null; a.fingers = this.old || null; a.also('fiddle', null); }
}
