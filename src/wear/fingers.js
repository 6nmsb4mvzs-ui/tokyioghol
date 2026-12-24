// The finger joints of somebody seen up close. The animations close a hand with two bones for the
// index, two for the other fingers together and two for the thumb; here every finger gets its own
// share of that: the little finger curls the most, the last joints follow the middle ones, an open
// hand spreads a little, and no two fingers stop at quite the same angle.
import * as THREE from 'three';

const X = new THREE.Vector3(1, 0, 0), qx = new THREE.Quaternion(), clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const turn = (q) => 2 * Math.atan2(q.z, q.w);
const set = (b, z, x = 0) => { b.quaternion.set(0, 0, Math.sin(z / 2), Math.cos(z / 2)); if (x) b.quaternion.premultiply(qx.setFromAxisAngle(X, x)); };
const OFF = [[0, 0], [0.02, 0.05], [0.09, 0.12], [0.17, 0.14]];      // (how much more than the index: knuckle, middle joint)
// B: bones by name; t: time (the hands are never quite still); H: what single fingers do, per side:
// { k: weight, f: [[knuckle, middle joint, last joint, spread] per finger, index first], t: [x, z, z2] }
export function fingers(B, t = 0, seed = 0, H = null) {
  for (let i = 0; i < 2; i++) {
    const s = i ? 'R' : 'L', sd = i ? 1 : -1, i1 = B['i1' + s], m1 = B['m1' + s]; if (!m1) return;
    const a = -sd * turn(i1.quaternion), b = -sd * turn(B['i2' + s].quaternion), c = -sd * turn(B['f1' + s].quaternion), d = -sd * turn(B['f2' + s].quaternion), open = clamp(1 - (c + d) * 0.9, 0, 1), h = H && H[i], k = h ? h.k : 0;
    const F = [[i1, B['i2' + s], B['i3' + s]], [m1, B['m2' + s], B['m3' + s]], [B['r1' + s], B['r2' + s], B['r3' + s]], [B['p1' + s], B['p2' + s], B['p3' + s]]];
    for (let f = 0; f < 4; f++) {
      const w = Math.sin(t * (0.53 + f * 0.11) + seed + f * 1.7 + i * 2.6) * 0.018, ease = clamp(1.4 - (c + d) * 0.55, 0.25, 1);      // (a fist closes evenly)
      let k1 = f ? c + OFF[f][0] * ease + w : a + w, k2 = f ? d + OFF[f][1] * ease + w * 1.6 : b + w * 1.6, k3 = clamp(k2 * 0.62, -0.05, 1.1), sp = [0.05, 0.005, -0.045, -0.1][f] * open;
      if (k > 0) { const q = h.f[f]; k1 += (q[0] - k1) * k; k2 += (q[1] - k2) * k; k3 += (q[2] - k3) * k; sp += ((q[3] || 0) - sp) * k; }
      set(F[f][0], -sd * k1, -sp); set(F[f][1], -sd * k2); set(F[f][2], -sd * k3);
    }
    const T2 = B['t2' + s], T3 = B['t3' + s], z = -sd * turn(T2.quaternion);
    set(T3, -sd * clamp(z * 0.75 + 0.05, -0.2, 1));
    if (k > 0 && h.t) { const T1 = B['t1' + s]; qx.setFromEuler(E.set(h.t[0], (h.t[3] || 0) * sd, -sd * h.t[1])); T1.quaternion.slerp(qx, k); set(T2, -sd * (z + (h.t[2] - z) * k)); set(T3, -sd * ((z * 0.75 + 0.05) * (1 - k) + h.t[2] * 0.7 * k)); }
  }
}
const E = new THREE.Euler();
