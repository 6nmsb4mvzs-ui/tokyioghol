// The lamps of the traffic lights and of the lights for people on foot. What they show comes from
// the timing plan (phases.js).
import { signalState } from './phases.js';
export { signalState };

// Lit lamps of the signal heads near the player (instanced discs, updated each frame)
import * as THREE from 'three';
// the face of a lamp: rows of diodes, in a round lens or in the shape of a person who stands or walks
function lens(kind) {
  const c = document.createElement('canvas'), n = c.width = c.height = 128, x = c.getContext('2d'); x.fillStyle = kind ? '#050605' : '#3c3c3c'; x.fillRect(0, 0, n, n); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round';
  if (kind === 3) { x.lineWidth = 17; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(22, 64); x.lineTo(100, 64); x.moveTo(70, 32); x.lineTo(102, 64); x.lineTo(70, 96); x.stroke(); }
  else if (!kind) { const g = x.createRadialGradient(64, 64, 10, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(0.75, '#dcdcdc'); g.addColorStop(1, '#6a6a6a'); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 63, 0, 7); x.fill(); }
  else { const l = (w, ...P) => { x.lineWidth = w; x.beginPath(); P.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); }; x.beginPath(); x.arc(kind > 1 ? 68 : 64, 22, 11, 0, 7); x.fill();
    if (kind > 1) { l(20, [66, 46], [62, 72]); l(11, [62, 74], [78, 92], [80, 114]); l(11, [60, 74], [50, 94], [34, 110]); l(8, [66, 44], [84, 62], [92, 58]); l(8, [62, 44], [46, 54], [40, 70]); } else { l(24, [64, 46], [64, 70]); l(11, [58, 72], [58, 114]); l(11, [70, 72], [70, 114]); l(8, [50, 44], [47, 76]); l(8, [78, 44], [81, 76]); } }
  x.globalCompositeOperation = 'multiply'; x.fillStyle = '#8a8a8a'; for (let i = 0; i < n; i += 8) { x.fillRect(i, 0, 2, n); x.fillRect(0, i, n, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export class SignalLamps {
  constructor(scene, max = 600) {
    const g = new THREE.CircleGeometry(0.17, 12);
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, map: lens(0) });
    this.mesh = new THREE.InstancedMesh(g, m, max);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.mesh.layers.enable(1);
    scene.add(this.mesh);
    const pg = new THREE.PlaneGeometry(0.29, 0.29), ped = (k) => { const o = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, map: lens(k) }), max); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); o.frustumCulled = false; o.count = 0; scene.add(o); return o; };
    this.stand = ped(1); this.walk = ped(2); this.ped = this.walk; this.arrow = ped(3);
    this.max = max;
    this.m4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3(1, 1, 1); this.Y = new THREE.Vector3(0, 1, 0);
    this.cG = new THREE.Color(0.08, 1.5, 0.98); this.cY = new THREE.Color(1.9, 1.15, 0.08); this.cR = new THREE.Color(2.0, 0.1, 0.07);
  }
  update(list, t, cam) {
    let n = 0, nw = 0, ns = 0, na = 0;
    for (const s of list) {
      if (Math.abs(s.x - cam.x) > 180 || Math.abs(s.z - cam.z) > 180) continue;
      const st = signalState(s.node, t);
      const c = Math.cos(s.yaw), sn = Math.sin(s.yaw);
      this.q.setFromAxisAngle(this.Y, s.yaw);
      if (s.kind === 'car' && n < this.max) {
        const light = s.axis === 'x' ? st.x : st.z;
        const lx = light === 'g' ? -0.65 : light === 'y' ? 0 : 0.65;
        const col = light === 'g' ? this.cG : light === 'y' ? this.cY : this.cR;
        this.v.set(s.x + lx * c + 0.02 * sn, s.y, s.z - lx * sn + 0.02 * c);
        this.m4.compose(this.v, this.q, this.s);
        this.mesh.setMatrixAt(n, this.m4);
        this.mesh.setColorAt(n, col);
        n++;
        // the green arrow for those who turn right, in the small box under the red lamp
        if ((s.axis === 'x' ? st.arrX : st.arrZ) && na < this.max) { this.v.set(s.x + 0.65 * c + 0.02 * sn, s.y - 0.47, s.z - 0.65 * sn + 0.02 * c); this.m4.compose(this.v, this.q, this.s); this.arrow.setMatrixAt(na, this.m4); this.arrow.setColorAt(na++, this.cG); }
      } else if (s.kind === 'ped' && nw < this.max && ns < this.max) {
        const walk = s.axis === 'z' ? st.pedX : st.pedZ;
        const blink = st.flash && Math.floor(t * 3) % 2 === 0;
        if (walk && blink) continue;
        this.v.set(s.x + 0.355 * sn, s.y + (walk ? 0.2 : 0.6), s.z + 0.355 * c);
        this.m4.compose(this.v, this.q, this.s);
        const M = walk ? this.walk : this.stand, k = walk ? nw++ : ns++; M.setMatrixAt(k, this.m4); M.setColorAt(k, walk ? this.cG : this.cR);
      }
    }
    this.mesh.count = n; this.walk.count = nw; this.stand.count = ns; this.arrow.count = na;
    for (const o of [this.mesh, this.walk, this.stand, this.arrow]) { o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; }
  }
}
