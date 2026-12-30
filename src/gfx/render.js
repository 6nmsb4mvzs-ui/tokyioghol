// Renderer, planar ground reflections, pooled point lights and post-processing (bloom, the
// colour grade with the perception effects, trails).
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { U, INDOOR_DECAY } from './materials.js';
import { LAYER_REFLECT } from '../world/world.js';
import { ScenePicture } from './occlusion.js';
import { LIGHT } from './citylight.js';
import { GRADE_UNIFORMS, GRADE_VERT, GRADE_FRAG, TrailPass } from './perception.js';

// the colour grade, which is also the perception pass (see perception.js)
const GradeShader = { uniforms: GRADE_UNIFORMS(), vertexShader: GRADE_VERT, fragmentShader: GRADE_FRAG };

// the near plane of a camera moved into a plane of the world (Lengyel): nothing on this side of it is drawn
const _cc = new THREE.Color(), _pl = new THREE.Plane(), _cl = new THREE.Vector4(), _qq = new THREE.Vector4();
function oblique(cam, plane) {
  _pl.copy(plane).applyMatrix4(cam.matrixWorldInverse); _cl.set(_pl.normal.x, _pl.normal.y, _pl.normal.z, _pl.constant); const e = cam.projectionMatrix.elements;
  _qq.set((Math.sign(_cl.x) + e[8]) / e[0], (Math.sign(_cl.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); _cl.multiplyScalar(2 / _cl.dot(_qq)); e[2] = _cl.x; e[6] = _cl.y; e[10] = _cl.z + 1; e[14] = _cl.w; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
}

export class Renderer {
  constructor(canvas) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.setSize(window.innerWidth, window.innerHeight, false);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.localClippingEnabled = false;
    this.r = r;
    this.quality = { scale: 1, reflections: true, shadows: true, bloom: true, ao: true, lights: 10, reflScale: 0.5 };
    // reflections keep only what is above the street surface
    this.reflPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.18);
    this.reflCam = new THREE.PerspectiveCamera();
    this.reflCam.layers.set(LAYER_REFLECT); this.reflCam.isMirror = true;
    // (with its smaller copies: wet stones between the puddles mirror softly)
    this.reflRT = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 0, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    this.dummyRefl = new THREE.DataTexture(new Uint8Array([10, 12, 18, 255]), 1, 1);
    this.dummyRefl.needsUpdate = true;
    U.uRefl.value = this.dummyRefl;
    this.lights = [];
    this.lightScale = 0.95;
  }

  init(scene, camera) {
    this.scene = scene; this.camera = camera;
    const size = this.r.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, depthBuffer: false });
    this.composer = new EffectComposer(this.r, rt); this.pic = new ScenePicture(size.x, size.y);
    this.renderPass = new RenderPass(scene, camera); { const one = this.renderPass.render.bind(this.renderPass); this.renderPass.render = (r, w, b, dt, mask) => { const P = this.pic.rt, S = this.second; LIGHT.uShare.value = 1; if (S) this.twice(r, P, S); else one(r, w, P, dt, mask); LIGHT.uShare.value = 0; this.pic.finish(r, this.studio || (S ? S.cam : camera), b, dt, !!S); }; }
    this.composer.addPass(this.renderPass);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.22, 0.36, 1.0);
    // (a pin-point glint on a car or a chain must not light up the whole picture; in a scene, calm: nor a sign close by)
    { const h = this.bloom.materialHighPassFilter; h.fragmentShader = h.fragmentShader.replace('float v =', 'texel.xyz = vec3( texel.x > 0.0 ? min( texel.x, 14.0 ) : 0.0, texel.y > 0.0 ? min( texel.y, 14.0 ) : 0.0, texel.z > 0.0 ? min( texel.z, 14.0 ) : 0.0 );\n\t\t\tfloat v =').replace('vec4 outputColor', 'texel.xyz *= min( 1.0, mix( 4.0, uCalm, step( 0.01, uCalm ) ) / max( v, 1e-3 ) );\n\t\t\tvec4 outputColor').replace('void main()', 'uniform float uCalm;\n\t\tvoid main()'); this.calm = h.uniforms.uCalm = { value: 0 }; }
    this.composer.addPass(this.bloom);
    this.grade = new ShaderPass(GradeShader);
    this.composer.addPass(this.grade);
    // keeps the graded frame for visual trails (enabled only while there are trails)
    this.trail = new TrailPass();
    this.composer.addPass(this.trail);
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
      this.pic.setSize(size.x, size.y);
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
      const dim = L.indoor ? (L.off ? 0 : 1) : L.day ? Math.max(L.day, night) : L.always ? 0.55 * Math.max(0.35, night) : night;
      const f = u.f * u.f * (3 - 2 * u.f);
      pl.intensity = L.i * (L.k || 1) * this.lightScale * dim * f;
      pl.distance = L.range * 1.5;
      // (the decay marks a room light: see INDOOR_DECAY in materials.js)
      pl.decay = L.indoor ? INDOOR_DECAY : 2;
    }
  }

  // the park lake the camera stands by: its height and how much of the mirror to show
  lakeNear(world, cam) {
    const Ps = world && world.city && world.city.parks; if (!Ps) return null;
    const x = cam.position.x, z = cam.position.z, o = this._lake || (this._lake = { y: 0, f: 0, fr: new THREE.Frustum(), m: new THREE.Matrix4(), b: new THREE.Box3() }); let best = 70, seen = false;
    for (const P of Ps) { const r = P.r; if (x < r.x0 - 70 || x > r.x1 + 70 || z < r.z0 - 70 || z > r.z1 + 70) continue; for (const p of P.map.ponds) { if (p.walled) continue; const b = p.box; if (x < b[0] - 70 || x > b[2] + 70 || z < b[1] - 70 || z > b[3] + 70) continue; const d = p.sd(x, z); if (d >= best || cam.position.y >= p.water + 40) continue;
      // water behind the viewer needs no mirror
      if (!seen) { seen = true; cam.updateMatrixWorld(); o.fr.setFromProjectionMatrix(o.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); }
      o.b.min.set(b[0], p.water - 1, b[1]); o.b.max.set(b[2], p.water + 1, b[3]); if (!o.fr.intersectsBox(o.b)) continue; best = d; o.y = p.water; } }
    if (best >= 70) return null; o.f = Math.min(1, (70 - best) / 25); return o;
  }

  // whether anything is mirrored this frame: dry streets reflect nothing, and then the whole pass is
  // skipped (also below street level: the oblique clip needs the camera above the plane)
  mirrors(world) {
    const cam = this.camera, M = this._mir || (this._mir = {});
    // the mirror plane is the street surface under the camera (the city is not flat: on a
    // slope the reflections are approximate, which wet asphalt hides well)
    const T = world && world.city && world.city.terrain;
    let y0 = T ? Math.round(T.s(cam.position.x, cam.position.z) * 4) / 4 : 0;
    // by a park's lake the mirror lies on the water, in any weather
    const lake = this.quality.reflections ? this.lakeNear(world, cam) : null, wet = U.uWet.value >= 0.03; if (lake) y0 = lake.y;
    M.y0 = y0; M.lake = lake; M.wet = wet; return (M.on = this.quality.reflections && (wet || !!lake) && cam.position.y >= y0 + 0.4);
  }

  renderReflection() {
    const cam = this.camera, rc = this.reflCam, { y0, lake, wet, on } = this._mir;
    if (!on) { U.uReflOn.value = 0; U.uReflP.value = 0; return; }
    rc.copy(cam, false);
    rc.layers.set(LAYER_REFLECT);
    // sun, sky and lamps shine on what is mirrored too (and the count of lights stays the same in
    // both pictures, so no material has to look for its shader again)
    if (!this._lit) { this._lit = true; this.scene.traverse((o) => { if (o.isLight) o.layers.enable(LAYER_REFLECT); }); }
    this.reflPlane.constant = -(y0 + (lake ? 0.002 : 0.18));
    const t = this._rv || (this._rv = { dir: new THREE.Vector3(), target: new THREE.Vector3(), up: new THREE.Vector3(), plane: new THREE.Plane(), clip: new THREE.Vector4(), q: new THREE.Vector4() });
    rc.position.set(cam.position.x, 2 * y0 - cam.position.y, cam.position.z);
    cam.getWorldDirection(t.dir);
    t.target.copy(cam.position).add(t.dir);
    t.target.y = 2 * y0 - t.target.y;
    t.up.set(0, 1, 0).applyQuaternion(cam.quaternion);
    t.up.y = -t.up.y;
    rc.up.copy(t.up);
    rc.lookAt(t.target);
    rc.far = wet ? 900 : 420;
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
    U.uReflOn.value = 0; U.uReflP.value = 0;
    const sm = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false;
    r.setRenderTarget(this.reflRT);
    r.clear();
    r.render(this.scene, rc);
    r.setRenderTarget(null);
    r.shadowMap.autoUpdate = sm;
    U.uRefl.value = this.reflRT.texture;
    U.uReflOn.value = wet ? 1 : 0; U.uReflP.value = lake ? lake.f : 0;
  }

  // a room of the story: first what is seen through its window (nothing on this side of the wall:
  // the near plane lies in it), then the room itself in its own light (story/view.js)
  twice(r, rt, V) {
    const ac = r.autoClear, sm = r.shadowMap.autoUpdate, cam = this.camera; r.autoClear = false; r.setRenderTarget(rt);
    if (V.plane) { const P = (this._pm || (this._pm = [new THREE.Matrix4(), new THREE.Matrix4()])); P[0].copy(cam.projectionMatrix); P[1].copy(cam.projectionMatrixInverse); if (!V.plane.open) oblique(cam, V.plane); r.clear(); r.render(this.scene, cam); cam.projectionMatrix.copy(P[0]); cam.projectionMatrixInverse.copy(P[1]); r.clearDepth(); } else { r.getClearColor(_cc); const a = r.getClearAlpha(); r.setClearColor(0x000000, 1); r.clear(); r.setClearColor(_cc, a); }
    // the lamps of the room take the places of those of the street
    const n = this.quality.lights, p = V.cam.position, K = V.lights.filter((L) => !L.off && L.i > 0.002).map((L) => [((L.x - p.x) ** 2 + (L.z - p.z) ** 2) / (L.i * L.range) * (L.pri || 1), L]).sort((a, b) => a[0] - b[0]), was = this._was || (this._was = this.lights.map(() => ({ p: new THREE.Vector3(), c: new THREE.Color() }))), night = this.lightNight || 0;
    this.lights.forEach((l, i) => { const q = was[i], L = i < n && K[i] ? K[i][1] : null; q.p.copy(l.position); q.c.copy(l.color); q.i = l.intensity; q.d = l.distance; q.k = l.decay; if (!L) { l.intensity = 0; return; } l.position.set(L.x, L.y - 0.15, L.z); l.color.setRGB(L.r, L.g, L.b); l.intensity = L.i * (L.k || 1) * this.lightScale * (L.indoor ? 1 : L.always ? 0.55 * Math.max(0.35, night) : 0.42 + 0.58 * night); l.distance = L.range * 1.5; l.decay = L.indoor ? INDOOR_DECAY : 2; });
    V.begin(); r.shadowMap.autoUpdate = false; r.render(this.scene, V.cam); V.end(); r.shadowMap.autoUpdate = sm; r.autoClear = ac; this.lights.forEach((l, i) => { const q = was[i]; l.position.copy(q.p); l.color.copy(q.c); l.intensity = q.i; l.distance = q.d; l.decay = q.k; });
  }

  // the colour of the picture: by day nearly as it is, at night olive and worn, in a room brown
  mood(night, room) {
    const u = this.grade.uniforms, d = (1 - night) * (1 - room), n = night * (1 - room), m = (a, b, c) => a * d + b * n + c * room;
    // (sunlit white is no lamp: by day only what is far brighter than that may glow)
    this.bloom.threshold = m(2.6, 1, 1.05); this.bloom.strength = m(0.2, 0.1, 0.13); u.uSat.value = m(0.98, 0.8, 0.84); u.uOld.value.set(m(1.025, 1.06, 1.07), m(1, 1.02, 1), m(0.93, 0.82, 0.84)); u.uLift.value.set(m(0.004, 0.0075, 0.0062), m(0.0037, 0.007, 0.0052), m(0.0024, 0.0038, 0.0032));
  }

  render(dt) {
    this.grade.uniforms.uTime.value += dt;
    this.bloom.enabled = this.quality.bloom; this.pic.on = this.quality.ao;
    this.r.shadowMap.enabled = this.quality.shadows;
    this.composer.render(dt);
  }
}
