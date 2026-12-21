// Small hand props for the player character: a cigarette (with a burning tip), its pack,
// a lighter with a flame, world-space smoke and the butts she leaves behind.
// All generic and invented: the pack carries no real brand.
import * as THREE from 'three';
import { SUB } from '../subs/defs.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.max(0, Math.min(1, x));

function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let GLOW = null;
const glowSprite = (color, size) => {
  GLOW = GLOW || glowTex();
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
  s.scale.setScalar(size);
  return s;
};

// cigarette along +Z from the filter (origin) to the tip; setBurn(k) 1 = new .. 0 = down to the filter
const CIG_R = 0.0042, FILTER = 0.022, PAPER = 0.06;
function cigarette(mats) {
  const g = new THREE.Group();
  const cyl = (len, mat) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(CIG_R, CIG_R, len, 7), mat); m.geometry.rotateX(Math.PI / 2); return m; };
  const filter = cyl(FILTER, mats.filter); filter.position.z = FILTER / 2;
  const paper = cyl(1, mats.paper);
  const ash = cyl(0.004, mats.ash);
  const ember = new THREE.Mesh(new THREE.SphereGeometry(CIG_R * 0.95, 7, 4), mats.ember.clone());
  const glow = glowSprite(0xff7a2a, 0.045);
  g.add(filter, paper, ash, ember, glow);
  g.userData = { filter, paper, ash, ember, glow, burn: 1, heat: 0 };
  g.userData.setBurn = (k, heat) => {
    const len = Math.max(0.002, PAPER * k), tip = FILTER + len;
    paper.scale.z = len; paper.position.z = FILTER + len / 2;
    ash.position.z = tip - 0.002; ash.visible = heat > 0;
    ember.position.z = tip; ember.visible = heat > 0;
    ember.material.color.setRGB(1, 0.25 + 0.45 * heat, 0.05 + 0.15 * heat).multiplyScalar(0.6 + 1.6 * heat);
    glow.position.z = tip + 0.002; glow.material.opacity = heat * 0.75; glow.scale.setScalar(0.03 + 0.04 * heat);
    g.userData.burn = k; g.userData.heat = heat;
  };
  g.userData.tip = (out) => out.set(0, 0, FILTER + PAPER * g.userData.burn + 0.002).applyMatrix4(g.matrixWorld);
  // what is being smoked: an ordinary cigarette, a dark clove one, a thick roll with a paper
  // tip (the colours from subs/defs.js); materials of its own once it is not ordinary
  g.userData.kind = 'cig';
  g.userData.setKind = (kind) => {
    if (g.userData.kind === kind) return;
    g.userData.kind = kind;
    const it = kind !== 'cig' && SUB[kind] && SUB[kind].item;
    if (!g.userData.own) { g.userData.own = true; paper.material = paper.material.clone(); filter.material = filter.material.clone(); }
    paper.material.color.set(it ? it.paper : '#f4f2ec');
    filter.material.color.set(it ? it.band : '#d39a5e');
    const r = it && it.kind === 'roll' ? 1.35 : it ? 1.06 : 1;
    paper.scale.x = paper.scale.y = r; filter.scale.x = filter.scale.y = it && it.kind === 'roll' ? 1.1 : r;
  };
  // free what this one made (a butt swept away)
  g.userData.dispose = () => {
    g.traverse((n) => { if (n.geometry) n.geometry.dispose(); });
    ember.material.dispose(); glow.material.dispose();
    if (g.userData.own) { paper.material.dispose(); filter.material.dispose(); }
  };
  g.userData.setBurn(1, 0);
  return g;
}

function packTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 192;
  const g = c.getContext('2d');
  g.fillStyle = '#1d4f4a'; g.fillRect(0, 0, 128, 192);
  g.fillStyle = '#e9e4d6'; g.fillRect(0, 118, 128, 48);
  g.fillStyle = '#e9e4d6'; g.beginPath(); g.arc(64, 62, 30, 0, TAU); g.fill();
  g.strokeStyle = '#1d4f4a'; g.lineWidth = 5;
  for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(40, 52 + k * 10); g.bezierCurveTo(52, 44 + k * 10, 76, 60 + k * 10, 88, 52 + k * 10); g.stroke(); }
  g.fillStyle = '#1d4f4a'; g.font = 'bold 30px "Hiragino Mincho ProN", "Noto Serif JP", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('凪', 64, 142);
  g.fillStyle = '#d8b25a'; g.fillRect(0, 12, 128, 4); g.fillRect(0, 176, 128, 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------------------------------------------------------------- smoke
const SMOKE_VS = `
attribute float size; attribute float alpha; attribute float seed;
uniform float uScale;
varying float vA; varying float vSeed;
#include <fog_pars_vertex>
void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = size * uScale / max(0.05, -mvPosition.z);
  vA = alpha; vSeed = seed;
  #include <fog_vertex>
}`;
const SMOKE_FS = `
uniform vec3 uColor;
varying float vA; varying float vSeed;
#include <fog_pars_fragment>
void main() {
  vec2 c = (gl_PointCoord - 0.5) * 2.0;
  float r = length(c), ang = atan(c.y, c.x);
  // soft lumpy puff: a gaussian core with a wobbly rim
  float lump = 0.1 * sin(ang * 3.0 + vSeed * 6.0) + 0.07 * sin(ang * 5.0 - vSeed * 4.0) + 0.05 * sin(ang * 7.0 + vSeed);
  float a = exp(-r * r * 2.6) * smoothstep(1.0, 0.55, r * (1.0 + lump)) * vA;
  if (a < 0.003) discard;
  gl_FragColor = vec4(uColor, a);
  #include <fog_fragment>
}`;
class Smoke {
  constructor(max = 180) {
    this.max = max; this.n = 0;
    this.p = new Float32Array(max * 3); this.v = new Float32Array(max * 3);
    this.age = new Float32Array(max); this.life = new Float32Array(max); this.s0 = new Float32Array(max); this.s1 = new Float32Array(max); this.a0 = new Float32Array(max);
    const g = new THREE.BufferGeometry();
    this.pos = new THREE.BufferAttribute(new Float32Array(max * 3), 3);
    this.size = new THREE.BufferAttribute(new Float32Array(max), 1);
    this.alpha = new THREE.BufferAttribute(new Float32Array(max), 1);
    const seed = new Float32Array(max); for (let i = 0; i < max; i++) seed[i] = Math.random() * 10;
    g.setAttribute('position', this.pos); g.setAttribute('size', this.size); g.setAttribute('alpha', this.alpha); g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
    this.mat = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uColor: { value: new THREE.Color(0.86, 0.87, 0.9) }, uScale: { value: 700 } }]),
      vertexShader: SMOKE_VS, fragmentShader: SMOKE_FS, transparent: true, depthWrite: false, fog: true,
    });
    this.points = new THREE.Points(g, this.mat);
    this.points.frustumCulled = false; this.points.renderOrder = 5;
    this.light = 1;
  }
  emit(x, y, z, vx, vy, vz, s0, s1, life, a0) {
    let i = this.n < this.max ? this.n++ : -1;
    if (i < 0) { let best = 0; for (let k = 1; k < this.max; k++) if (this.age[k] / this.life[k] > this.age[best] / this.life[best]) best = k; i = best; }
    this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3);
    this.age[i] = 0; this.life[i] = life; this.s0[i] = s0; this.s1[i] = s1; this.a0[i] = a0;
  }
  update(dt) {
    let w = 0;
    for (let i = 0; i < this.n; i++) {
      const age = (this.age[i] += dt), life = this.life[i];
      if (age >= life) continue;
      const k = i * 3, dr = Math.exp(-1.6 * dt);
      this.v[k] = this.v[k] * dr + 0.06 * dt; this.v[k + 1] = this.v[k + 1] * dr + 0.32 * dt; this.v[k + 2] = this.v[k + 2] * dr + 0.02 * dt;
      this.p[k] += this.v[k] * dt; this.p[k + 1] += this.v[k + 1] * dt; this.p[k + 2] += this.v[k + 2] * dt;
      const t = age / life;
      if (w !== i) {
        this.p.copyWithin(w * 3, k, k + 3); this.v.copyWithin(w * 3, k, k + 3);
        this.age[w] = this.age[i]; this.life[w] = life; this.s0[w] = this.s0[i]; this.s1[w] = this.s1[i]; this.a0[w] = this.a0[i];
      }
      this.pos.array.set(this.p.subarray(w * 3, w * 3 + 3), w * 3);
      this.size.array[w] = this.s0[w] + (this.s1[w] - this.s0[w]) * Math.sqrt(t);
      this.alpha.array[w] = this.a0[w] * Math.min(1, t * 8) * Math.pow(1 - t, 1.6);
      w++;
    }
    this.n = w;
    this.pos.needsUpdate = this.size.needsUpdate = this.alpha.needsUpdate = true;
    this.points.geometry.setDrawRange(0, w);
    this.mat.uniforms.uColor.value.setRGB(0.86, 0.87, 0.9).multiplyScalar(this.light);
  }
}

// ---------------------------------------------------------------- dropped / flicked butts
class Butts {
  constructor(world, mats) {
    this.world = world; this.mats = mats; this.list = [];
  }
  // spawn from a cigarette's current world transform; v = initial velocity; ground = floor height
  spawn(cig, v, ground, burn, heat) {
    if (this.list.length >= 6) { const o = this.list.shift(); this.world.remove(o.g); o.g.userData.dispose(); }
    const g = cigarette(this.mats);
    g.userData.setKind(cig.userData.kind || 'cig');
    g.userData.setBurn(Math.max(0.12, burn * 0.6), heat);
    cig.matrixWorld.decompose(g.position, g.quaternion, g.scale);
    g.scale.setScalar(1);
    this.world.add(g);
    this.list.push({ g, v: v.clone(), w: new THREE.Vector3((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20), ground, heat, age: 0, rest: false, wisp: 0 });
  }
  update(dt, smoke) {
    const tip = new THREE.Vector3();
    for (let i = this.list.length - 1; i >= 0; i--) {
      const b = this.list[i];
      b.age += dt;
      if (!b.rest) {
        b.v.y -= 9.8 * dt;
        b.g.position.addScaledVector(b.v, dt);
        b.g.rotation.x += b.w.x * dt; b.g.rotation.y += b.w.y * dt; b.g.rotation.z += b.w.z * dt;
        if (b.g.position.y <= b.ground + CIG_R) {
          b.g.position.y = b.ground + CIG_R;
          if (b.v.y < -1.2) { b.v.y *= -0.3; b.v.x *= 0.5; b.v.z *= 0.5; b.w.multiplyScalar(0.4); }
          else {
            b.rest = true;
            // lie flat on the ground
            const yaw = Math.atan2(b.v.x, b.v.z) + (Math.random() - 0.5);
            b.g.rotation.set(0, yaw, 0);
          }
        }
      }
      b.heat = Math.max(0, b.heat - dt * (b.stub ? 3 : 0.22));
      b.g.userData.setBurn(b.g.userData.burn, b.heat);
      b.g.updateMatrixWorld();
      if (b.heat > 0.05 && smoke) {
        b.wisp -= dt;
        if (b.wisp < 0) { b.wisp = 0.12 + Math.random() * 0.1; b.g.userData.tip(tip); smoke.emit(tip.x, tip.y, tip.z, 0, 0.12, 0, 0.012, 0.09, 2.2, 0.18 * b.heat); }
      }
      if (b.age > 40) {
        const k = clamp01((48 - b.age) / 8);
        b.g.scale.setScalar(k);
        if (k <= 0) { this.world.remove(b.g); b.g.userData.dispose(); this.list.splice(i, 1); }
      }
    }
  }
  stubLast() { const b = this.list[this.list.length - 1]; if (b) b.stub = true; }
}

export function buildProps(world) {
  const mats = {
    filter: new THREE.MeshStandardMaterial({ color: '#d39a5e', roughness: 0.8 }),
    paper: new THREE.MeshStandardMaterial({ color: '#f4f2ec', roughness: 0.85 }),
    ash: new THREE.MeshStandardMaterial({ color: '#8d8984', roughness: 1 }),
    ember: new THREE.MeshBasicMaterial({ color: '#ff5a10' }),
  };
  const cig = cigarette(mats);
  cig.visible = false;
  // pack (held in the -X hand; the top of the pack points along the hand's +Z, the thumb side)
  const ptex = packTexture();
  const side = new THREE.MeshStandardMaterial({ color: '#1d4f4a', roughness: 0.55 });
  const face = new THREE.MeshStandardMaterial({ map: ptex, roughness: 0.5 });
  const top = new THREE.MeshStandardMaterial({ color: '#e9e4d6', roughness: 0.6 });
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.085, 0.055), [face, face, top, side, side, side]);
  pack.geometry.rotateX(Math.PI / 2);
  pack.position.set(0.026, -0.078, 0.022);
  pack.visible = false;
  // lighter, with a flame at its top (+Z in the hand)
  const lighter = new THREE.Group();
  const lb = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.052, 0.009), new THREE.MeshStandardMaterial({ color: '#ff4f9a', roughness: 0.25, transparent: true, opacity: 0.92 }));
  const lc = new THREE.Mesh(new THREE.BoxGeometry(0.0165, 0.012, 0.0095), new THREE.MeshStandardMaterial({ color: '#cfd2d8', metalness: 0.8, roughness: 0.3 }));
  lc.position.y = 0.032;
  const flame = new THREE.Group();
  const fo = new THREE.Mesh(new THREE.ConeGeometry(0.0055, 0.026, 8), new THREE.MeshBasicMaterial({ color: '#ff9a3a', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
  const fi = new THREE.Mesh(new THREE.ConeGeometry(0.0028, 0.013, 8), new THREE.MeshBasicMaterial({ color: '#fff4c8', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
  fo.position.y = 0.013; fi.position.y = 0.007;
  const fglow = glowSprite(0xffa040, 0.12); fglow.position.y = 0.012;
  flame.add(fo, fi, fglow); flame.position.y = 0.039; flame.visible = false;
  lighter.add(lb, lc, flame);
  lighter.rotation.x = Math.PI / 2;
  lighter.position.set(0.016, -0.075, 0.012);
  lighter.visible = false;
  lighter.userData.flameTip = (out) => out.set(0, 0.052, 0).applyMatrix4(lighter.matrixWorld);
  const smoke = new Smoke();
  world.add(smoke.points);
  const butts = new Butts(world, mats);
  return { cig, pack, lighter, flame, fglow, smoke, butts };
}
