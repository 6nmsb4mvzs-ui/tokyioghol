// A blanket over people who lie: it takes the shape of the bodies under it, frame by frame, falls to
// the mattress and the floor beside them, and is turned back at the upper edge.
import * as THREE from 'three';
const { sin, cos, min, max, sqrt, hypot, atan2 } = Math;
const NU = 38, NV = 44, HEM = 4, RAMP = 1.5, STEP = [1, -1, NU + 1, -(NU + 1)];
// what of a body lifts it: from bone to bone, half as wide, half as high (and the feet)
const UPPER = [['chest', 'neck', 0.21, 0.165], ...['L', 'R'].flatMap((d) => [['up' + d, 'lo' + d, 0.1, 0.085], ['lo' + d, 'hand' + d, 0.075, 0.06]])]; // (under a blanket up to the chin)
const RODS = [['hips', 'chest', 0.205, 0.15], ['hips', 'hips', 0.2, 0.15], ...['L', 'R'].flatMap((d) => [['th' + d, 'sh' + d, 0.14, 0.125], ['sh' + d, 'sh' + d, 0.16, 0.16], ['sh' + d, 'ft' + d, 0.135, 0.125]])];
const A = new THREE.Vector3(), B = new THREE.Vector3();
export class Drape {
  // bed: { x0, x1, z0, z1, y (its top), y0 (the floor), at: the group it stands in }
  constructor(parent, mat, uv, bed) {
    const n = (NU + 1) * (NV + 1), g = (this.g = new THREE.BufferGeometry()), T = new Float32Array(n * 2), I = []; this.P = new Float32Array(n * 3); this.H = new Float32Array(n).fill(-9); this.R = new Float32Array(n); this.K = new Float32Array(n); this.uv = T; this.k = uv; this.bed = bed; this.f = null;
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; I.push(a, c, b, b, c, d); }
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(T, 2).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 1), 3);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.castShadow = this.mesh.receiveShadow = true; parent.add(this.mesh);
  }
  dispose() { this.mesh.removeFromParent(); this.g.dispose(); }
  rods(L) {
    const O = []; for (const a of L) for (const [n, m, w, h] of a.pose === 'curled' ? RODS.concat(UPPER) : RODS) { const p = a.byName[n], q = a.byName[m]; if (!p || !q) continue; p.updateWorldMatrix(true, false); q.updateWorldMatrix(true, false); A.setFromMatrixPosition(p.matrixWorld); B.setFromMatrixPosition(q.matrixWorld); O.push([A.x, A.y, A.z, B.x, B.y, B.z, w * a.sc, h * a.sc]); if (m[0] === 'f') { A.set(0, -0.05, 0.15).applyMatrix4(q.matrixWorld); O.push([B.x, B.y, B.z, A.x, A.y, A.z, 0.09 * a.sc, 0.085 * a.sc]); } }
    return O;
  }
  step(L, dt) {
    const Q = this.rods(L); if (!Q.length) return; let dx = 0, dz = 0, ox = 0, oz = 0;
    // from the chest to the hips and on to the feet
    for (const a of L) { a.byName.chest.getWorldPosition(A); a.byName.hips.getWorldPosition(B); const x = B.x - A.x, z = B.z - A.z, l = hypot(x, z) || 1; dx += x / l; dz += z / l; ox += A.x / L.length; oz += A.z / L.length; }
    let yaw = atan2(dx, dz); const f0 = this.f; if (f0) { let d = yaw - f0.yaw; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; yaw = f0.yaw + d * min(1, dt * 2); } const s = sin(yaw), c = cos(yaw);
    let u0 = 9, u1 = -9, v0 = 9, v1 = 0, y0 = 99; for (const a of L) { a.byName.chest.getWorldPosition(A); v0 = min(v0, (A.x - ox) * s + (A.z - oz) * c); }
    for (const r of Q) { for (const k of [0, 3]) { const x = r[k] - ox, z = r[k + 2] - oz, u = x * c - z * s, v = x * s + z * c; u0 = min(u0, u); u1 = max(u1, u); v1 = max(v1, v); y0 = min(y0, r[k + 1] - r[7] * 0.8); } }
    const w = { yaw, ox, oz, u0: u0 - 0.36, u1: u1 + 0.36, v0: v0 - (L.some((a) => a.pose === 'curled') ? 0.17 : 0.02), v1: v1 + 0.24, y: y0 }, f = (this.f = this.f || { ...w }), q = min(1, dt * 2.2); for (const k in w) f[k] += (w[k] - f[k]) * (k === 'yaw' ? 1 : q);
    const { H, R, P, K, uv } = this, bed = this.bed, N = NU + 1; let M = null; if (bed) { bed.at.updateWorldMatrix(true, false); M = (this.M = this.M || new THREE.Matrix4()).copy(bed.at.matrixWorld).invert(); }
    const base = bed ? bed.at.matrixWorld.elements[13] + bed.y : f.y, S = Math.sin(f.yaw), C = Math.cos(f.yaw), du = (f.u1 - f.u0) / NU, dv = (f.v1 - f.v0) / (NV - HEM);
    for (let j = HEM; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const n = j * N + i, u = f.u0 + du * i, v = f.v0 + dv * (j - HEM), x = f.ox + u * C + v * S, z = f.oz - u * S + v * C; let h = base + 0.012;
      if (bed) { A.set(x, 0, z).applyMatrix4(M); const e = max(bed.x0 - A.x, A.x - bed.x1, bed.z0 - A.z, A.z - bed.z1); if (e > 0.05) h = max(base - (bed.y - bed.y0) + 0.012, base + 0.012 - (e - 0.05) * 2.6); }
      // (the highest point of a limb above this place; one that rises lifts it further along, where it is higher)
      for (const r of Q) {
        const ex = r[3] - r[0], ey = r[4] - r[1], ez = r[5] - r[2], l = hypot(ex, ez), W = r[6], px = x - r[0], pz = z - r[2]; let q2, p = 0, t = 0;
        if (l < 1e-3) q2 = (px * px + pz * pz) / (W * W); else { p = (px * ex + pz * ez) / l; const q = (px * ez - pz * ex) / (l * W); q2 = q * q; if (q2 >= 1) continue; const m = ey / l * W / r[7]; t = max(0, min(1, (p + W * sqrt(1 - q2) * m / sqrt(1 + m * m)) / l)); const e = (p - t * l) / W; q2 += e * e; }
        if (q2 < 1) h = max(h, r[1] + ey * t + r[7] * sqrt(1 - q2));
      }
      R[n] = h; K[n] = h;
    }
    // cloth does not fall straight down beside a leg: it hangs across, and sags a little in between
    for (let k = 0; k < 7; k++) for (let j = HEM; j <= NV; j++) for (let i = 0; i <= NU; i++) { const n = j * N + i; let m = K[n]; for (let e = 0; e < 4; e++) { if ((e === 0 && i === NU) || (e === 1 && i === 0) || (e === 2 && j === NV) || (e === 3 && j === HEM)) continue; m = max(m, K[n + STEP[e]] - RAMP * (e < 2 ? du : dv)); } K[n] = m; }
    for (let k = 0; k < 3; k++) for (let j = HEM; j <= NV; j++) for (let i = 0; i <= NU; i++) { const n = j * N + i; let m = 0, z = 0; for (let e = 0; e < 4; e++) { if ((e === 0 && i === NU) || (e === 1 && i === 0) || (e === 2 && j === NV) || (e === 3 && j === HEM)) continue; m += K[n + STEP[e]]; z++; } K[n] = max(R[n], K[n] * 0.4 + 0.6 * m / z); }
    const g = min(1, dt * 7); this.mesh.position.set(f.ox, 0, f.oz); this.mesh.rotation.y = f.yaw; const Y = (this.mesh.position.y = base);
    for (let j = HEM; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const n = j * N + i, u = f.u0 + du * i, v = f.v0 + dv * (j - HEM), free = min(1, max(0, K[n] - R[n]) * 14), o = K[n] + 0.006 + (0.004 + 0.011 * free) * sin(u * 17 + 2.1 * sin(v * 5.3)) + 0.005 * sin(v * 23 + u * 9) + 0.004 * free * sin(u * 41 + v * 13); H[n] = H[n] < -8 ? o : max(R[n] + 0.004, H[n] + (o - H[n]) * g);
      // (the outer edge is not cut with a ruler)
      const eu = i < 3 || i > NU - 3 ? 0.012 * sin(v * 11) : 0, ev = j > NV - 3 ? 0.014 * sin(u * 9) : 0; P[n * 3] = u + eu; P[n * 3 + 1] = H[n] - Y; P[n * 3 + 2] = v + ev + (j === HEM ? 0.012 * sin(u * 8) : 0); uv[n * 2] = u * this.k; uv[n * 2 + 1] = v * this.k;
    }
    // the edge that is turned back lies on top of the rest
    for (let j = 0; j < HEM; j++) for (let i = 0; i <= NU; i++) { const n = j * N + i, w1 = (HEM - j) / HEM, v = 0.15 * w1 + (j === HEM - 1 ? -0.012 : 0), a = min(NV, HEM + Math.round(v / dv)) * N + i, u = f.u0 + du * i; P[n * 3] = P[a * 3]; P[n * 3 + 1] = H[a] - Y + 0.013 + 0.007 * sin(w1 * 3.1) + 0.003 * sin(u * 19); P[n * 3 + 2] = f.v0 + v + 0.012 * sin(u * 8) + 0.008 * sin(u * 23) * w1; uv[n * 2] = u * this.k; uv[n * 2 + 1] = (f.v0 - 0.15 * w1) * this.k; }
    for (const k of ['position', 'uv']) this.g.attributes[k].needsUpdate = true; this.g.computeVertexNormals(); this.g.attributes.normal.needsUpdate = true;
  }
}
