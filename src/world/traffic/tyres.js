// What sliding tyres leave behind: black marks on the road (a ring of quads, the oldest are
// written over) and smoke (soft puffs that rise, spread and thin out; spray on a wet road).
// Any car can leave them: the player's, and the ones that drift, burn rubber or run (trail).
import * as THREE from 'three';

const NQ = 2600, NP = 420;
const _a = new THREE.Vector3(), _l = new THREE.Vector3();

export class Tyres {
  constructor(group) {
    const g = this.geo = new THREE.BufferGeometry(), idx = new Uint32Array(NQ * 6);
    this.pos = new Float32Array(NQ * 12); this.col = new Float32Array(NQ * 16);
    for (let i = 0; i < NQ; i++) { const b = i * 4; idx.set([b, b + 1, b + 2, b, b + 2, b + 3], i * 6); }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    this.marks = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: THREE.DoubleSide, forceSinglePass: true }));
    this.marks.frustumCulled = false; this.marks.visible = false; this.marks.renderOrder = 1;
    this.k = 0; this.used = 0; this.own = { last: [null, null, null, null], emit: 0 }; this.lo = 1e9; this.hi = -1;
    group.add(this.marks);
    // the puffs: { x, y, z, vx, vy, vz, t, life, s, a }
    const p = this.pg = new THREE.BufferGeometry();
    this.pp = new Float32Array(NP * 3); this.pd = new Float32Array(NP * 3); this.pc = new Float32Array(NP * 3);
    p.setAttribute('position', new THREE.BufferAttribute(this.pp, 3).setUsage(THREE.DynamicDrawUsage));
    p.setAttribute('aD', new THREE.BufferAttribute(this.pd, 3).setUsage(THREE.DynamicDrawUsage));
    p.setAttribute('aC', new THREE.BufferAttribute(this.pc, 3).setUsage(THREE.DynamicDrawUsage));
    p.setDrawRange(0, 0);
    this.smokeM = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uCol: { value: new THREE.Color(0.8, 0.8, 0.82) }, uH: { value: 800 } },
      vertexShader: 'attribute vec3 aD; attribute vec3 aC; varying vec2 vA; varying vec3 vC; uniform float uH; void main() { vA = aD.yz; vC = aC; vec4 q = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * q; gl_PointSize = min(700.0, aD.x * uH * projectionMatrix[1][1] / max(0.2, -q.z)); }',
      fragmentShader: `varying vec2 vA; varying vec3 vC; uniform vec3 uCol;
        float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.0), f.x), f.y); }
        void main() { vec2 p = gl_PointCoord - 0.5; float c = cos(vA.y), s = sin(vA.y); vec2 q = mat2(c, -s, s, c) * p; float e = n(q * 5.0 + vA.y * 7.0) * 0.6 + n(q * 11.0 + vA.y) * 0.4; float a = smoothstep(0.5, 0.05, length(p) + (e - 0.5) * 0.24) * vA.x; if (a < 0.004) discard; gl_FragColor = vec4((uCol + vC) * (0.9 + 0.2 * e), a); }`,
    });
    this.smoke = new THREE.Points(p, this.smokeM);
    this.smoke.frustumCulled = false; this.smoke.visible = false; this.smoke.renderOrder = 4;
    group.add(this.smoke);
    this.puffs = [];
  }
  quad(p, q, a0, a1) { // from the last cross line p to this one q
    const o = this.k * 12, c = this.k * 16, P = this.pos, C = this.col;
    P.set([p[0], p[1], p[2], p[3], p[4], p[5], q[3], q[4], q[5], q[0], q[1], q[2]], o);
    C.fill(0, c, c + 16); C[c + 3] = C[c + 7] = a0; C[c + 11] = C[c + 15] = a1;
    this.lo = Math.min(this.lo, this.k); this.hi = Math.max(this.hi, this.k);
    this.k = (this.k + 1) % NQ; this.used = Math.min(NQ, this.used + 1);
  }
  // One car's tyres: E what it left last ({ last, emit }), S its measures, m where its wheels
  // stand, sF and sR how much the front and the rear pair slide (0..1), vx, vz how it moves,
  // smoke how much of it there is, tint the colour of the car's floor lighting shining into it
  trail(E, S, m, sF, sR, vx, vz, dt, wet, smoke = 1, tint = null) {
    const W = S.wheel, dry = 1 - 0.75 * wet;
    for (let i = 0; i < 4; i++) {
      const a = i > 1 ? 1 : 0, sd = i & 1 ? 1 : -1, k = (a ? sR : sF) * dry, w = (a ? W.wr : W.w) * 0.42;
      if (k < 0.18) { E.last[i] = null; continue; }
      _a.set(sd * (a ? S.wxr : S.wx), 0.012, a ? W.zr : W.zf).applyMatrix4(m);
      _l.set(1, 0, 0).transformDirection(m);
      const q = [_a.x - _l.x * w, _a.y, _a.z - _l.z * w, _a.x + _l.x * w, _a.y, _a.z + _l.z * w, Math.min(0.62, k * 0.7)], p = E.last[i];
      if (!p) { q[6] *= 0.3; E.last[i] = q; continue; }
      const d = Math.hypot(_a.x - (p[0] + p[3]) / 2, _a.z - (p[2] + p[5]) / 2);
      if (d > 3) { E.last[i] = q; continue; }
      if (d > 0.22) { this.quad(p, q, p[6], q[6]); E.last[i] = q; }
    }
    // smoke from the wheels that slide (hardly any in the wet: spray)
    const s = Math.max(sR, sF * 0.8);
    E.emit += dt * (s > 0.3 ? 26 * s * smoke * (wet > 0.4 ? 0.5 : 1) : 0);
    while (E.emit > 1) {
      E.emit--;
      if (this.puffs.length >= NP) break;
      const a = sR >= sF * 0.8 ? 1 : 0, sd = Math.random() < 0.5 ? -1 : 1;
      _a.set(sd * (a ? S.wxr : S.wx) + (Math.random() - 0.5) * 0.2, 0.08, (a ? W.zr : W.zf) - 0.2).applyMatrix4(m);
      this.puffs.push({ c: tint, x: _a.x, y: _a.y, z: _a.z, vx: vx * 0.25 + (Math.random() - 0.5) * 1.2, vy: 0.5 + Math.random() * 0.7, vz: vz * 0.25 + (Math.random() - 0.5) * 1.2, t: 0, life: (1.1 + Math.random() * 1.2) * (wet > 0.4 ? 0.5 : 1), s: 0.35 + Math.random() * 0.3, a: (0.16 + 0.2 * s) * (wet > 0.4 ? 0.6 : 1), r: Math.random() * 6.28 });
    }
  }
  // V the car the player drives (or null), day 0..1 how light it is, wet 0..1
  update(dt, V, day, wet, viewH, tint = null) {
    if (V) {
      const S = V.S, au = Math.abs(V.u), f = V.fwd(), front = S.drv === 'f' ? V.wheelspin : S.drv === 'a' ? V.wheelspin * 0.6 : 0, rear = S.drv === 'f' ? 0 : V.wheelspin;
      const slideR = Math.max(V.hand && au > 3 ? 0.8 : 0, rear, Math.min(1, Math.max(0, Math.abs(V.beta) - 0.1) * 3) * Math.min(1, au / 5));
      const slideF = Math.max(front, V.brake > 0.8 && au > 9 ? 0.45 : 0, Math.min(0.7, Math.max(0, V.slip - 0.16) * 2) * Math.min(1, au / 5));
      this.trail(this.own, S, V.mw, V.air ? 0 : slideF, V.air ? 0 : slideR, f[0] * V.u, f[1] * V.u, dt, wet, 1, tint);
    } else this.own.last.fill(null);
    if (this.hi >= 0) {
      for (const n of ['position', 'color']) { const a = this.geo.attributes[n]; a.addUpdateRange(this.lo * 4 * a.itemSize, (this.hi - this.lo + 1) * 4 * a.itemSize); a.needsUpdate = true; }
      this.lo = 1e9; this.hi = -1; this.geo.setDrawRange(0, this.used * 6); this.marks.visible = true;
    }
    const P = this.puffs;
    let n = 0;
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t >= p.life) { P[i] = P[P.length - 1]; P.pop(); } }
    for (const p of P) {
      const k = p.t / p.life, dr = Math.exp(-2.2 * dt);
      p.vx *= dr; p.vz *= dr; p.x += p.vx * dt; p.y += p.vy * dt * (1 - k * 0.6); p.z += p.vz * dt;
      this.pp.set([p.x, p.y + p.s * 0.3, p.z], n * 3);
      this.pd.set([p.s + k * 2.1, p.a * Math.min(1, k * 8) * (1 - k) * (1 - k * 0.3), p.r + k * 0.5], n * 3);
      const q = (1 - k) * (1 - day) * 0.3, c = p.c; this.pc[n * 3] = c ? c[0] * q : 0; this.pc[n * 3 + 1] = c ? c[1] * q : 0; this.pc[n * 3 + 2] = c ? c[2] * q : 0;
      n++;
    }
    this.smoke.visible = n > 0;
    if (n) {
      this.pg.setDrawRange(0, n);
      this.pg.attributes.position.needsUpdate = this.pg.attributes.aD.needsUpdate = this.pg.attributes.aC.needsUpdate = true;
      const l = 0.16 + 0.66 * day; this.smokeM.uniforms.uCol.value.setRGB(l, l, l * 1.03); this.smokeM.uniforms.uH.value = (viewH || 800) * 0.5;
    }
  }
}
