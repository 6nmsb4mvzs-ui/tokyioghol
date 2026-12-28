// Sea, river and pond water: animated normals, planar reflections, fresnel, rain rings.
import * as THREE from 'three';
import { U } from './materials.js';
import { WORLD } from '../world/data.js';
import { SEA } from '../world/geo.js';
import { buildParkWater } from '../world/park/ground.js';

export function makeWaterMaterial(deep = '#0c1a20') {
  const uniforms = {
    ...U,
    uDeep: { value: new THREE.Color(deep).convertSRGBToLinear() },
    uSunDirW: { value: new THREE.Vector3(0, 1, 0) },
    uSunColW: { value: new THREE.Color(1, 1, 1) },
    uSkyCol: { value: new THREE.Color(0.3, 0.4, 0.6) },
    // (the stairs of the underground near the camera go down through the sheet: none of it there)
    uCut: { value: Array.from({ length: 8 }, () => new THREE.Vector4(1, 1, -1, -1)) },
  };
  return new THREE.ShaderMaterial({
    uniforms,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */`
      varying vec3 vW; varying vec4 vR; uniform mat4 uReflMat;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz; vR = uReflMat * w;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uRefl; uniform float uReflOn; uniform float uTime; uniform float uRain; uniform float uNight;
      uniform vec3 uFogColor; uniform float uFogDensity; uniform vec3 uDeep; uniform vec3 uSunDirW; uniform vec3 uSunColW; uniform vec3 uSkyCol; uniform vec4 uCut[8];
      varying vec3 vW; varying vec4 vR;
      float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(h12(i), h12(i+vec2(1,0)), f.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), f.x), f.y); }
      float hgt(vec2 p) {
        float t = uTime;
        return vn(p * 0.35 + vec2(t * 0.12, t * 0.05)) * 0.6 + vn(p * 0.9 - vec2(t * 0.09, -t * 0.13)) * 0.3 + vn(p * 2.3 + vec2(t * 0.3, t * 0.21)) * 0.1;
      }
      float rings(vec2 p) {
        vec2 c = floor(p); vec2 f = fract(p) - 0.5;
        float s = 0.0;
        for (int k = 0; k < 2; k++) {
          float ph = fract(uTime * 0.9 + h12(c + float(k) * 7.1));
          vec2 o = vec2(h12(c + 1.3 + float(k)), h12(c + 2.7 + float(k))) - 0.5;
          float d = length(f - o * 0.6);
          s += sin(clamp((d - ph * 0.5) * 40.0, -3.1416, 3.1416)) * (1.0 - ph) * smoothstep(0.5, 0.0, d);
        }
        return s;
      }
      void main() {
        vec2 p = vW.xz;
        for (int k = 0; k < 8; k++) if (all(greaterThan(p, uCut[k].xy)) && all(lessThan(p, uCut[k].zw))) discard;
        float e = 0.15;
        float h0 = hgt(p);
        vec3 n = normalize(vec3(hgt(p - vec2(e, 0.0)) - hgt(p + vec2(e, 0.0)), 0.6, hgt(p - vec2(0.0, e)) - hgt(p + vec2(0.0, e))));
        if (uRain > 0.01) {
          float r1 = rings(p * 1.6) * uRain;
          float r2 = rings(p * 1.6 + vec2(0.01, 0.0)) * uRain;
          float r3 = rings(p * 1.6 + vec2(0.0, 0.01)) * uRain;
          n = normalize(n + vec3(r1 - r2, 0.0, r1 - r3) * 3.0);
        }
        vec3 V = normalize(cameraPosition - vW);
        float ndv = clamp(dot(n, V), 0.0, 1.0);
        float fres = 0.02 + 0.98 * pow(1.0 - ndv, 5.0);
        vec3 refl = uSkyCol;
        if (uReflOn > 0.5) {
          vec4 rc = vR; rc.xy += n.xz * 0.9 * rc.w * 0.05;
          refl = texture2DProj(uRefl, rc).rgb;
        }
        vec3 col = uDeep * (0.5 + 0.5 * (1.0 - uNight)) + refl * mix(0.35, 1.0, fres);
        vec3 H = normalize(uSunDirW + V);
        col += uSunColW * pow(max(dot(n, H), 0.0), 220.0) * 4.0 * step(0.0, uSunDirW.y);
        float d = length(cameraPosition - vW);
        float fog = 1.0 - exp(-uFogDensity * uFogDensity * d * d);
        col = mix(col, uFogColor, fog);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

export function buildWater(city, scene) {
  const mat = makeWaterMaterial('#0e1c22');
  // one sheet of water at sea level under the whole city: the sea, and (through the
  // ground that opens up over them) the rivers and canals
  const cx = (WORLD.x0 + WORLD.x1) / 2, cz = (WORLD.z0 + WORLD.z1) / 2;
  const sg = new THREE.PlaneGeometry(16000, 16000, 1, 1);
  sg.rotateX(-Math.PI / 2);
  sg.translate(cx, SEA.water, cz);
  const sea = new THREE.Mesh(sg, mat);
  sea.frustumCulled = false;
  scene.add(sea);
  // ponds have their own level
  const pos = [], idx = [];
  for (const p of city.geo.ponds) {
    if (p.natural) continue;      // (the parks' lakes have shores: world/park/ground.js)
    const P = p.poly, c = pos.length / 3;
    pos.push(p.x, p.water, p.z);
    for (const q of P) pos.push(q[0], p.water, q[1]);
    for (let i = 0; i < P.length; i++) idx.push(c, c + 1 + ((i + 1) % P.length), c + 1 + i);
  }
  let ponds = null;
  if (idx.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeBoundingSphere();
    ponds = new THREE.Mesh(g, mat);
    scene.add(ponds);
  }
  return { mat, sea, ponds, parks: buildParkWater(city, scene, mat) };
}
