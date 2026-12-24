// The receiver of a public telephone: on its hook or at somebody's ear, and the cord from the box
// to it. A set with a telephone has k.hook (the receiver on the hook) and k.cordAt (where the cord
// comes out of the box).
import * as THREE from 'three';

const { sin, PI, min, hypot } = Math, H = PI / 2;
// the grip along y, ear up, both cups to +z
export function handset(k, M) {
  k.box(M, 0.026, 0.165, 0.021, 0, 0, 0, 0.0095); for (const s of [-1, 1]) { k.cyl(M, 0.019, 0.015, 0.03, 0, s * 0.072, 0.006, 20, H); k.cyl(M, 0.0245, 0.0235, 0.017, 0, s * 0.072, 0.0215, 24, H); }
}
export const CUP = 0.03, HALF = 0.072;

const N = 26, RS = 6, _e = new THREE.Vector3(), _q = new THREE.Vector3();
export class Cord {
  constructor(kit, held) {
    this.k = kit; this.held = held; this.end = new THREE.Vector3(9, 9, 9); if (kit.hook) kit.hook.g.visible = false;
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * RS * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((N + 1) * RS * 3), 3)); const I = []; for (let i = 0; i < N; i++) for (let j = 0; j < RS; j++) { const a = i * RS + j, b = i * RS + (j + 1) % RS; I.push(a, a + RS, b, b, a + RS, b + RS); } g.setIndex(I);
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#1b1c1e', roughness: 0.55, side: THREE.DoubleSide })); this.mesh.frustumCulled = false; this.mesh.castShadow = true; kit.g.add(this.mesh);
  }
  step() {
    const g = this.held.k.g; g.updateWorldMatrix(true, false); this.k.g.updateWorldMatrix(true, false); _e.set(0, -0.088, 0.002).applyMatrix4(g.matrixWorld); this.k.g.worldToLocal(_e); if (_e.distanceToSquared(this.end) < 1e-6) return; this.end.copy(_e);
    // (as long as it is: what is not needed for the way hangs down)
    const a = this.k.cordAt, d = hypot(_e.x - a[0], _e.y - a[1], _e.z - a[2]), sag = 0.42 * Math.sqrt(Math.max(0.02, 0.95 * 0.95 - min(d, 0.93) ** 2)), P = this.geo.attributes.position, Q = this.geo.attributes.normal, pt = (t, o) => o.set(a[0] + (_e.x - a[0]) * t, a[1] + (_e.y - a[1]) * t - sag * 4 * t * (1 - t) * (1 - 0.25 * t), a[2] + (_e.z - a[2]) * t + 0.03 * sin(PI * t)), p = _p, r = _r, T = _t, U = _u, V = _v;
    for (let i = 0; i <= N; i++) { const t = i / N; pt(t, p); pt(min(1, t + 0.01), T); pt(Math.max(0, t - 0.01), r); T.sub(r).normalize(); U.set(0.31, 0.12, 0.94).cross(T).normalize(); V.crossVectors(T, U); for (let j = 0; j < RS; j++) { const w = j / RS * 2 * PI; _q.copy(U).multiplyScalar(Math.cos(w)).addScaledVector(V, sin(w)); Q.setXYZ(i * RS + j, _q.x, _q.y, _q.z); P.setXYZ(i * RS + j, p.x + _q.x * 0.0055, p.y + _q.y * 0.0055, p.z + _q.z * 0.0055); } }
    P.needsUpdate = Q.needsUpdate = true;
  }
  stop() { this.mesh.removeFromParent(); this.geo.dispose(); this.mesh.material.dispose(); if (this.k.hook) this.k.hook.g.visible = true; }
}
const _p = new THREE.Vector3(), _r = new THREE.Vector3(), _t = new THREE.Vector3(), _u = new THREE.Vector3(), _v = new THREE.Vector3();
