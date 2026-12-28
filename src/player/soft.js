// Nothing on a body goes from one place to another in no time. The layers of the animation hand
// the arms and the trunk to each other (a phone put away for a drink, a jump while the hand is in
// the bag), and where such a change would show as a jump from one frame to the next, the body goes
// on from where it was and is led over in about a third of a second. Movement that is only quick
// is left as it is.
import * as THREE from 'three';
import { sstep, damp } from './ik.js';

const T = 0.34, FAST = 15, TRUNK = ['hx', 'hy', 'hz', 'hrx', 'hry', 'hrz', 'sx', 'sy', 'sz', 'cx', 'cy', 'cz', 'nx', 'ny', 'nz', 'ex', 'ey', 'ez'], JOINTS = ['up', 'lo', 'hand'];
const _q = new THREE.Quaternion(), ONE = new THREE.Quaternion();

export class Soft {
  constructor() {
    this.arm = [0, 1].map(() => ({ raw: JOINTS.map(() => new THREE.Quaternion()), out: JOINTS.map(() => new THREE.Quaternion()), off: JOINTS.map(() => new THREE.Quaternion()), t: 1, g: 0.3 }));
    this.raw = TRUNK.map(() => 0); this.out = TRUNK.map(() => 0); this.off = TRUNK.map(() => 0); this.t = 1; this.on = false;
  }
  reset() { this.on = false; }
  // the point the body is measured from moves by (x, z): onto the board, off it
  shift(x, z) { this.raw[0] -= x; this.out[0] -= x; this.raw[2] -= z; this.out[2] -= z; }
  // free: what is quick here belongs to it (tricks on the board): only what has begun is brought to its end
  update(P, dt, free = false) {
    if (!this.on || dt > 0.12) { this.on = true; this.t = 1; for (const i of [0, 1]) { const A = this.arm[i]; A.t = 1; A.g = P.arm[i].g; JOINTS.forEach((j, k) => { A.raw[k].copy(P.arm[i][j]); A.out[k].copy(P.arm[i][j]); }); } TRUNK.forEach((k, i) => { this.raw[i] = this.out[i] = P[k]; }); return; }
    for (const i of [0, 1]) {
      const A = this.arm[i], a = P.arm[i]; let far = false;
      for (let k = 0; k < 3; k++) { if (a[JOINTS[k]].angleTo(A.raw[k]) > FAST * dt * (k === 2 ? 1.6 : 1) + 0.04) far = true; A.raw[k].copy(a[JOINTS[k]]); }
      if (far && !free) { A.t = 0; for (let k = 0; k < 3; k++) A.off[k].copy(A.out[k]).multiply(_q.copy(A.raw[k]).invert()); }
      if (A.t < 1) { A.t = Math.min(1, A.t + dt / T); const w = 1 - sstep(0, 1, A.t); for (let k = 0; k < 3; k++) a[JOINTS[k]].premultiply(_q.copy(ONE).slerp(A.off[k], w)); }
      for (let k = 0; k < 3; k++) A.out[k].copy(a[JOINTS[k]]);
      // the fingers close and open; they do not switch
      a.g = A.g = damp(A.g, a.g, 17, dt);
    }
    let far = false;
    for (let i = 0; i < TRUNK.length; i++) { const v = P[TRUNK[i]]; if (Math.abs(v - this.raw[i]) > (i < 3 ? 2.6 : 5) * dt + (i < 3 ? 0.012 : 0.03)) far = true; this.raw[i] = v; }
    if (far && !free) { this.t = 0; for (let i = 0; i < TRUNK.length; i++) this.off[i] = this.out[i] - this.raw[i]; }
    if (this.t < 1) { this.t = Math.min(1, this.t + dt / T); const w = 1 - sstep(0, 1, this.t); for (let i = 0; i < TRUNK.length; i++) P[TRUNK[i]] += this.off[i] * w; }
    for (let i = 0; i < TRUNK.length; i++) this.out[i] = P[TRUNK[i]];
  }
}
