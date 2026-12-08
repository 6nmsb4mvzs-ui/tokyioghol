// Renderer, planar ground reflections, pooled point lights and post-processing.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { U, INDOOR_DECAY } from './materials.js';
import { LAYER_REFLECT } from '../world/world.js';

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uVignette: { value: 0.32 },
    uGrain: { value: 0.035 },
    uSat: { value: 1.08 },
    uCA: { value: 0.0012 },
    uTint: { value: new THREE.Vector3(1, 1, 1) },
    uWetLens: { value: 0 },
  },
  vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uTime; uniform float uVignette; uniform float uGrain; uniform float uSat; uniform float uCA; uniform vec3 uTint;
    varying vec2 vUv;
    float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    void main() {
      vec2 c = vUv - 0.5;
      float r2 = dot(c, c);
      vec2 off = c * uCA * (1.0 + r2 * 4.0);
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + off).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - off).b;
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(l), col, uSat);
      col *= uTint;
      // gentle split toning: cool shadows, warm highlights
      col += (vec3(-0.004, 0.0, 0.012)) * (1.0 - smoothstep(0.0, 0.25, l));
      col *= 1.0 - uVignette * smoothstep(0.08, 0.7, r2 * 1.6);
      col += (h12(vUv * 1931.0 + fract(uTime) * 91.0) - 0.5) * uGrain * (0.4 + 0.6 * (1.0 - smoothstep(0.0, 0.5, l)));
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }`,
};

export class Renderer {
  constructor(canvas) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.setSize(window.innerWidth, window.innerHeight, false);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.localClippingEnabled = false;
    this.r = r;
    this.quality = { scale: 1, reflections: true, shadows: true, bloom: true, lights: 10, reflScale: 0.5 };
    // reflections keep only what is above the street surface
    this.reflPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.18);
    this.reflCam = new THREE.PerspectiveCamera();
    this.reflCam.layers.set(LAYER_REFLECT);
    this.reflRT = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 0 });
    this.reflRT.texture.generateMipmaps = false;
    this.dummyRefl = new THREE.DataTexture(new Uint8Array([10, 12, 18, 255]), 1, 1);
    this.dummyRefl.needsUpdate = true;
    U.uRefl.value = this.dummyRefl;
    this.lights = [];
    this.lightScale = 0.95;
  }

  init(scene, camera) {
    this.scene = scene; this.camera = camera;
    const size = this.r.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(this.r, rt);
    this.renderPass = new RenderPass(scene, camera);
    this.composer.addPass(this.renderPass);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.34, 0.36, 1.0);
    this.composer.addPass(this.bloom);
    this.grade = new ShaderPass(GradeShader);
    this.composer.addPass(this.grade);
    this.composer.addPass(new OutputPass());
    // pooled point lights (fixed count keeps shader programs stable)
    for (let i = 0; i < 12; i++) {
      const l = new THREE.PointLight(0xffffff, 0, 10, 2);
      l.castShadow = false;
      scene.add(l);
      this.lights.push(l);
    }
    this.resize();
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this._sz = this._sz || new THREE.Vector2();
    this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2) * this.quality.scale);
    this.r.setSize(w, h, false);
    const size = this.r.getDrawingBufferSize(this._sz);
    if (this.composer) {
      this.composer.setPixelRatio(1);
      this.composer.setSize(size.x, size.y);
      this.bloom.setSize(size.x / 2, size.y / 2);
    }
    this.reflRT.setSize(Math.max(16, Math.floor(size.x * this.quality.reflScale)), Math.max(16, Math.floor(size.y * this.quality.reflScale)));
    if (this.camera) { this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
  }

  // choose the brightest nearby lamps for real point lights. Slots keep their lamp while it
  // stays in the chosen set and fade in and out (fadeLights), so walking past lamps never
  // makes walls and props snap from dark to lit.
  updateLights(cands, cam, night, lamps, indoor = null) {
    const n = this.quality.lights;
    const px = cam.position.x, pz = cam.position.z;
    const best = [];
    const offer = (L, score) => {
      if (best.length < n) { best.push([score, L]); if (best.length === n) best.sort((a, b) => a[0] - b[0]); }
      else if (score < best[n - 1][0]) {
        let k = n - 1;
        while (k > 0 && best[k - 1][0] > score) { best[k] = best[k - 1]; k--; }
        best[k] = [score, L];
      }
    };
    if (night > 0.05 && n > 0) {
      for (const L of cands) {
        if (!L.always && L.thr > lamps) continue;
        const dx = L.x - px, dz = L.z - pz;
        const d2 = dx * dx + dz * dz;
        if (d2 > 90 * 90) continue;
        offer(L, d2 / (L.i * L.range));
      }
    }
    // lights inside buildings burn day and night; those of the room the camera is in come first
    if (indoor && n > 0) {
      for (const L of indoor) {
        if (L.off) continue;
        const dx = L.x - px, dz = L.z - pz;
        const d2 = dx * dx + dz * dz;
        if (d2 > 45 * 45) continue;
        offer(L, d2 / (L.i * L.range) * (L.pri || 1));
      }
    }
    if (best.length < n) best.sort((a, b) => a[0] - b[0]);
    const want = new Set(best.map((e) => e[1]));
    const placed = new Set();
    for (let i = 0; i < this.lights.length; i++) {
      const pl = this.lights[i], u = pl.userData;
      if (u.L && want.has(u.L) && i < n) { u.goal = 1; placed.add(u.L); } else u.goal = 0;
    }
    for (const L of want) {
      if (placed.has(L)) continue;
      for (let i = 0; i < Math.min(n, this.lights.length); i++) {
        const u = this.lights[i].userData;
        if (u.goal === 0 && (!u.L || (u.f || 0) <= 0.01)) { u.L = L; u.f = 0; u.goal = 1; placed.add(L); break; }
      }
    }
    this.lightNight = night;
  }
  fadeLights(dt) {
    const night = this.lightNight || 0;
    const n = this.quality.lights;
    for (let i = 0; i < this.lights.length; i++) {
      const pl = this.lights[i], u = pl.userData;
      // The number of visible lights is part of every lit shader's program key: keep exactly
      // `quality.lights` slots visible at all times (idle ones at zero intensity), so lamps
      // fading in and out never force a shader recompile mid-game.
      pl.visible = i < n;
      u.f = Math.max(0, Math.min(1, (u.f || 0) + (u.goal ? 1 : -1) * dt * 2.5));
      const L = u.L;
      if (!L || u.f <= 0 || i >= n) { pl.intensity = 0; if (!u.goal) u.L = null; continue; }
      pl.position.set(L.x, L.y - 0.15, L.z);
      pl.color.setRGB(L.r, L.g, L.b);
      // machines and shop fronts sit right against walls: keep them gentle
      const dim = L.indoor ? (L.off ? 0 : 1) : L.always ? 0.55 * Math.max(0.35, night) : night;
      const f = u.f * u.f * (3 - 2 * u.f);
      pl.intensity = L.i * this.lightScale * dim * f;
      pl.distance = L.range * 1.5;
      // (the decay marks a room light: see INDOOR_DECAY in materials.js)
      pl.decay = L.indoor ? INDOOR_DECAY : 2;
    }
  }

  renderReflection(world) {
    // dry streets reflect nothing: skip the whole pass
    // (also off below street level: the oblique clip needs the camera above the plane)
    const cam = this.camera, rc = this.reflCam;
    // the mirror plane is the street surface under the camera (the city is not flat: on a
    // slope the reflections are approximate, which wet asphalt hides well)
    const T = world && world.city && world.city.terrain;
    const y0 = T ? Math.round(T.s(cam.position.x, cam.position.z) * 4) / 4 : 0;
    if (!this.quality.reflections || U.uWet.value < 0.03 || cam.position.y < y0 + 0.4) { U.uReflOn.value = 0; return; }
    rc.copy(cam, false);
    rc.layers.set(LAYER_REFLECT);
    this.reflPlane.constant = -(y0 + 0.18);
    const t = this._rv || (this._rv = { dir: new THREE.Vector3(), target: new THREE.Vector3(), up: new THREE.Vector3(), plane: new THREE.Plane(), clip: new THREE.Vector4(), q: new THREE.Vector4() });
    rc.position.set(cam.position.x, 2 * y0 - cam.position.y, cam.position.z);
    cam.getWorldDirection(t.dir);
    t.target.copy(cam.position).add(t.dir);
    t.target.y = 2 * y0 - t.target.y;
    t.up.set(0, 1, 0).applyQuaternion(cam.quaternion);
    t.up.y = -t.up.y;
    rc.up.copy(t.up);
    rc.lookAt(t.target);
    rc.far = 900;
    rc.updateProjectionMatrix();
    rc.updateMatrixWorld();
    // Oblique near plane at the street surface (Lengyel): everything below the reflection
    // plane is clipped by the projection itself. Unlike renderer.clippingPlanes this needs
    // no extra shader variant, so the first rain shower no longer recompiles shaders.
    t.plane.copy(this.reflPlane).applyMatrix4(rc.matrixWorldInverse);
    t.clip.set(t.plane.normal.x, t.plane.normal.y, t.plane.normal.z, t.plane.constant);
    const e = rc.projectionMatrix.elements;
    t.q.set((Math.sign(t.clip.x) + e[8]) / e[0], (Math.sign(t.clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    t.clip.multiplyScalar(2 / t.clip.dot(t.q));
    e[2] = t.clip.x; e[6] = t.clip.y; e[10] = t.clip.z + 1; e[14] = t.clip.w;
    rc.projectionMatrixInverse.copy(rc.projectionMatrix).invert();
    const m = U.uReflMat.value;
    m.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    m.multiply(rc.projectionMatrix).multiply(rc.matrixWorldInverse);
    const r = this.r;
    U.uRefl.value = this.dummyRefl;
    U.uReflOn.value = 0;
    const sm = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false;
    r.setRenderTarget(this.reflRT);
    r.clear();
    r.render(this.scene, rc);
    r.setRenderTarget(null);
    r.shadowMap.autoUpdate = sm;
    U.uRefl.value = this.reflRT.texture;
    U.uReflOn.value = 1;
    void world;
  }

  render(dt) {
    this.grade.uniforms.uTime.value += dt;
    this.bloom.enabled = this.quality.bloom;
    this.r.shadowMap.enabled = this.quality.shadows;
    this.composer.render(dt);
  }
}
