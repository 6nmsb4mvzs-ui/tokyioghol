// Animated LED video screens on big buildings: cycle through atlas ads with wipes,
// colour washes and scanlines.
import * as THREE from 'three';
import { U } from './materials.js';
import { SIGNS } from './signs.js';

export function buildScreens(city, scene, atlas) {
  const pos = [], uv = [], seed = [], idx = [];
  let n = 0;
  for (const b of city.buildings) {
    for (const s of b.screens || []) {
      const F = s.F;
      const z = 0.25;
      const x0 = s.x - s.w / 2, x1 = s.x + s.w / 2, y0 = s.y0, y1 = s.y0 + s.h;
      const P = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      const sd = Math.random();
      for (const [lx, ly] of P) {
        pos.push(F.wx(lx, z), F.oy + ly, F.wz(lx, z));
        uv.push(lx === x0 ? 0 : 1, ly === y0 ? 0 : 1);
        seed.push(sd, s.w / s.h);
      }
      idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
      n += 4;
    }
  }
  if (!n) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 2));
  g.setIndex(idx);
  g.computeBoundingSphere();
  const ads = [...(SIGNS.billboard || []), ...(SIGNS.poster || [])].slice(0, 32);
  const rects = ads.map((e) => new THREE.Vector4(e.u0, e.v0, e.u1, e.v1));
  while (rects.length < 32) rects.push(rects[rects.length % Math.max(1, ads.length)] || new THREE.Vector4(0, 0, 1, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uAtlas: { value: atlas }, uRects: { value: rects }, uTime: U.uTime, uNight: U.uNight, uFogColor: U.uFogColor, uFogDensity: U.uFogDensity },
    vertexShader: /* glsl */`
      attribute vec2 aSeed; varying vec2 vUv; varying vec2 vSeed; varying float vDist;
      void main(){ vUv = uv; vSeed = aSeed; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDist = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uAtlas; uniform vec4 uRects[32]; uniform float uTime; uniform float uNight; uniform vec3 uFogColor; uniform float uFogDensity;
      varying vec2 vUv; varying vec2 vSeed; varying float vDist;
      float h(float x){ return fract(sin(x * 91.7) * 43758.5); }
      vec3 hue(float t){ return 0.5 + 0.5 * cos(6.2832 * (t + vec3(0.0, 0.33, 0.67))); }
      vec3 slide(float k, vec2 uv) {
        int i = int(mod(k, 32.0));
        vec4 r = uRects[0];
        for (int j = 0; j < 32; j++) if (j == i) r = uRects[j];
        // fit the ad into the screen (letterbox on a coloured wash)
        float mode = h(k * 3.1);
        vec3 bg = hue(h(k) + uTime * 0.02) * 0.35;
        if (mode < 0.3) {
          // full-screen colour animation with stripes / circles
          float t = uTime * (0.5 + h(k + 1.0));
          float pat = mode < 0.15 ? step(0.5, fract(uv.x * 6.0 - t)) : smoothstep(0.42, 0.4, length(fract(uv * vec2(vSeed.y, 1.0) * 2.0 - t * 0.2) - 0.5));
          return mix(bg, hue(h(k + 2.0) + t * 0.05), pat);
        }
        vec2 q = (uv - 0.5) * vec2(1.06, 1.12) + 0.5;
        if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) return bg;
        vec2 a = vec2(mix(r.x, r.z, q.x), mix(r.y, r.w, q.y));
        return texture2D(uAtlas, a).rgb;
      }
      void main(){
        float sp = 7.0 + vSeed.x * 5.0;
        float t = uTime / sp + vSeed.x * 50.0;
        float k = floor(t), f = fract(t);
        vec2 uv = vUv;
        // slow push-in on each slide
        vec2 zuv = (uv - 0.5) * (1.0 - f * 0.06) + 0.5;
        vec3 c = slide(k, zuv);
        float w = smoothstep(0.92, 1.0, f);
        if (w > 0.0) { vec3 c2 = slide(k + 1.0, uv); c = mix(c, c2, step(uv.x, (w - 0.0) * 1.1)); }
        // LED texture: pixel grid + scanline
        vec2 px = fract(vUv * vec2(160.0 * vSeed.y, 160.0));
        float grid = 0.75 + 0.25 * smoothstep(0.5, 0.2, abs(px.x - 0.5)) * smoothstep(0.5, 0.2, abs(px.y - 0.5));
        c *= grid * (0.95 + 0.05 * sin(vUv.y * 600.0 + uTime * 30.0));
        float bright = mix(1.0, 2.6, uNight);
        c *= bright;
        float fog = 1.0 - exp(-uFogDensity * uFogDensity * vDist * vDist);
        gl_FragColor = vec4(mix(c, uFogColor, fog * 0.85), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  });
  const mesh = new THREE.Mesh(g, mat);
  mesh.layers.enable(1);
  scene.add(mesh);
  return mesh;
}
