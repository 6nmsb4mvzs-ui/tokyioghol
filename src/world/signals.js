// Traffic signal timing shared by cars, pedestrians, the signal heads and audio.
// Normal cycle (60 s): x green 0-24, yellow 24-27, all red 27-30, z green 30-54, yellow 54-57, all red 57-60.
// Scramble crossing (90 s): adds an all-pedestrian phase 60-84 with every car on red.
export function signalState(n, t) {
  const cyc = n.scramble ? 90 : 60;
  const p = (t + n.phase) % cyc;
  const s = { x: 'r', z: 'r', pedX: false, pedZ: false, scramble: false, flash: false, p };
  if (p < 24) s.x = 'g'; else if (p < 27) s.x = 'y';
  else if (p >= 30 && p < 54) s.z = 'g'; else if (p >= 54 && p < 57) s.z = 'y';
  // pedestrians crossing an x-road walk along z: allowed while z traffic is green (and vice versa)
  if (n.scramble) {
    s.scramble = p >= 60 && p < 84;
    s.pedX = s.pedZ = s.scramble;
    s.flash = p >= 80 && p < 84;
  } else {
    s.pedX = p >= 30 && p < 52;   // cross x-roads (walk along z) while z is green
    s.pedZ = p < 22;
    s.flash = (p >= 18 && p < 22) || (p >= 48 && p < 52);
  }
  return s;
}

// Lit lamps of the signal heads near the player (instanced discs, updated each frame)
import * as THREE from 'three';
export class SignalLamps {
  constructor(scene, max = 600) {
    const g = new THREE.CircleGeometry(0.17, 12);
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    this.mesh = new THREE.InstancedMesh(g, m, max);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.mesh.layers.enable(1);
    scene.add(this.mesh);
    const pg = new THREE.PlaneGeometry(0.3, 0.26);
    this.ped = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), max);
    this.ped.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
    this.ped.frustumCulled = false;
    this.ped.count = 0;
    scene.add(this.ped);
    this.max = max;
    this.m4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3(1, 1, 1); this.Y = new THREE.Vector3(0, 1, 0);
    this.cG = new THREE.Color(0.1, 2.6, 1.6); this.cY = new THREE.Color(3.0, 1.9, 0.1); this.cR = new THREE.Color(3.2, 0.12, 0.08);
  }
  update(list, t, cam) {
    let n = 0, np = 0;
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
      } else if (s.kind === 'ped' && np < this.max) {
        const walk = s.axis === 'z' ? st.pedX : st.pedZ;
        const blink = st.flash && Math.floor(t * 3) % 2 === 0;
        const ly = walk ? 0.2 : 0.6;
        const col = walk ? (blink ? new THREE.Color(0, 0, 0) : this.cG) : this.cR;
        this.v.set(s.x + 0.36 * sn, s.y + ly, s.z + 0.36 * c);
        this.m4.compose(this.v, this.q, this.s);
        this.ped.setMatrixAt(np, this.m4);
        this.ped.setColorAt(np, col);
        np++;
      }
    }
    this.mesh.count = n; this.ped.count = np;
    this.mesh.instanceMatrix.needsUpdate = true; this.ped.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    if (this.ped.instanceColor) this.ped.instanceColor.needsUpdate = true;
  }
}
