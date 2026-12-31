// Animated digital signage. Every LED surface in the city is one quad in a single mesh;
// the fragment shader turns it into a big video screen, a vertical LED blade, a small
// storefront display, a scrolling dot-matrix ticker or a station information board.
// Each sign has its own seed, so the content, cycle length and transitions are
// independent and never change in step with the neighbours.
import * as THREE from 'three';
import { U, GLSL_PERC_V, GLSL_PERC_F } from './materials.js';
import { SIGNS } from './signs.js';

export const SCREEN_KIND = { video: 0, vled: 1, small: 2, ticker: 3, info: 4 };

function hash2(x, z) {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function rectList(list, n) {
  const out = (list || []).slice(0, n).map((e) => new THREE.Vector4(e.u0, e.v0, e.u1, e.v1));
  if (!out.length) out.push(new THREE.Vector4(0, 0, 1, 1));
  const k = out.length;
  while (out.length < n) out.push(out[out.length % k]);
  return out;
}

export function buildScreens(city, scene, atlas) {
  const pos = [], uv = [], seed = [], idx = [];
  let n = 0;
  const quad = (P, U4, sd, asp, kind) => {
    for (let i = 0; i < 4; i++) {
      pos.push(P[i][0], P[i][1], P[i][2]);
      uv.push(U4[i][0], U4[i][1]);
      seed.push(sd, asp, kind, 0);
    }
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
    n += 4;
  };
  const UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
  for (const b of city.buildings) {
    for (const s of b.screens || []) {
      const F = s.F;
      const kind = SCREEN_KIND[s.kind || 'video'];
      const y0 = F.oy + s.y0, y1 = F.oy + s.y0 + s.h;
      const sd = hash2(F.wx(s.x, 0) * 1.37, F.wz(s.x, 0) * 0.91 + s.y0);
      if (s.blade) {
        // double-sided blade sticking out of the facade at local x, from z0 to z1
        const z0 = s.z0, z1 = s.z1, x = s.x;
        const asp = (z1 - z0) / s.h;
        const p = (lx, lz, y) => [F.wx(lx, lz), y, F.wz(lx, lz)];
        quad([p(x + 0.03, z1, y0), p(x + 0.03, z0, y0), p(x + 0.03, z0, y1), p(x + 0.03, z1, y1)], UV, sd, asp, kind);
        quad([p(x - 0.03, z0, y0), p(x - 0.03, z1, y0), p(x - 0.03, z1, y1), p(x - 0.03, z0, y1)], UV, sd, asp, kind);
      } else {
        const z = s.z ?? 0.25;
        const x0 = s.x - s.w / 2, x1 = s.x + s.w / 2;
        const p = (lx, y) => [F.wx(lx, z), y, F.wz(lx, z)];
        quad([p(x0, y0), p(x1, y0), p(x1, y1), p(x0, y1)], UV, sd, s.w / s.h, kind);
      }
    }
  }
  if (!n) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 4));
  g.setIndex(idx);
  g.computeBoundingSphere();
  const ads = SIGNS.billboard || [];
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uAtlas: { value: atlas }, uAds: { value: atlas.userData.ads || atlas },
      uRects: { value: rectList(ads, 40) }, uRectsP: { value: rectList(SIGNS.adv || ads, 24) },
      uRectsV: { value: rectList(SIGNS.vsign, 16) },
      uRectsH: { value: rectList([...(SIGNS.hsign || []), ...(SIGNS.tenant || [])], 16) },
      uTime: U.uTime, uNight: U.uNight, uFogColor: U.uFogColor, uFogDensity: U.uFogDensity,
      uPHueW: U.uPHueW, uPPhW: U.uPPhW, uPNeon: U.uPNeon, uPBuild: U.uPBuild, uPPulseW: U.uPPulseW, uPRefl: U.uPRefl, uPBreath: U.uPBreath,
    },
    vertexShader: /* glsl */`
      attribute vec4 aSeed; varying vec2 vUv; varying vec4 vSeed; varying float vDist; varying vec3 vWP;
      uniform float uTime;
      ${GLSL_PERC_V}
      void main(){
        vUv = uv; vSeed = aSeed; vWP = (modelMatrix * vec4(position, 1.0)).xyz;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        if (uPBreath > 0.0005) mv.xyz += mat3(viewMatrix) * percBreath(vWP);
        vDist = -mv.z; gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uAtlas, uAds; uniform vec4 uRects[40]; uniform vec4 uRectsP[24]; uniform vec4 uRectsV[16]; uniform vec4 uRectsH[16];
      uniform float uTime; uniform float uNight; uniform vec3 uFogColor; uniform float uFogDensity;
      varying vec2 vUv; varying vec4 vSeed; varying float vDist; varying vec3 vWP;
      ${GLSL_PERC_F}
      float h(float x){ return fract(sin(x * 91.7) * 43758.5); }
      vec3 hue(float t){ return 0.5 + 0.5 * cos(6.2832 * (t + vec3(0.0, 0.33, 0.67))); }
      vec4 rA(float k){ int i = int(mod(k, 40.0)); vec4 r = uRects[0]; for (int j = 0; j < 40; j++) if (j == i) r = uRects[j]; return r; }
      vec4 rP(float k){ int i = int(mod(k, 24.0)); vec4 r = uRectsP[0]; for (int j = 0; j < 24; j++) if (j == i) r = uRectsP[j]; return r; }
      vec4 rV(float k){ int i = int(mod(k, 16.0)); vec4 r = uRectsV[0]; for (int j = 0; j < 16; j++) if (j == i) r = uRectsV[j]; return r; }
      vec4 rH(float k){ int i = int(mod(k, 16.0)); vec4 r = uRectsH[0]; for (int j = 0; j < 16; j++) if (j == i) r = uRectsH[j]; return r; }
      // (u from 4 up: the page of the adverts)
      vec3 tex(vec4 r, vec2 q){ vec2 p = mix(r.xy, r.zw, q); return r.x > 3.5 ? texture2D(uAds, p - vec2(4.0, 0.0)).rgb : texture2D(uAtlas, p).rgb; }
      float lum(vec3 c){ return dot(c, vec3(0.3, 0.55, 0.15)); }

      // --- big video screen: one advert after the other, now and then with a close-up before it
      vec2 dX, dY;
      vec3 soft(vec4 r, vec2 q, float lod){ vec2 p = mix(r.xy, r.zw, clamp(q, 0.14, 0.86)); return r.x > 3.5 ? texture2DLodEXT(uAds, p - vec2(4.0, 0.0), lod).rgb : texture2DLodEXT(uAtlas, p, lod).rgb; }
      // the picture r (its shape: ra) in a field of the shape a; sc: how much of the screen's height the field has
      vec3 slide(float k, vec2 uv, float a, float f, float sc) {
        bool tall = a < 0.8; vec4 r = tall ? rP(k) : rA(k); float ra = tall ? 0.5 : 2.0;
        vec2 s = a > ra ? vec2(a / ra, 1.0) : vec2(1.0, ra / a), c = vec2(0.5);
        if (max(s.x, s.y) < 1.16) s = vec2(1.0);
        if (f < 0.3 && h(k * 3.1) < 0.6) {
          s = vec2(min(1.0, a / ra), 1.0) * 0.55; float u = f / 0.3; if (h(k * 7.7) < 0.5) u = 1.0 - u;
          c = tall ? vec2(0.5, mix(0.35, 0.62, u)) : vec2(mix(0.5 * s.x + 0.06, 0.94 - 0.5 * s.x, u), 0.5);
        } else s *= 1.0 - 0.03 * f;
        vec2 q = (uv - 0.5) * s + c, e = r.zw - r.xy, p = mix(r.xy, r.zw, q); s *= vec2(1.0, sc);
        vec3 t;
        if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) t = soft(r, q, 6.0) * 0.55;
        else t = r.x > 3.5 ? texture2DGradEXT(uAds, p - vec2(4.0, 0.0), dX * s * e, dY * s * e).rgb : texture2DGradEXT(uAtlas, p, dX * s * e, dY * s * e).rgb;
        return t * mix(1.0, mix(0.72, 0.42, uNight), smoothstep(0.15, 0.7, lum(soft(r, vec2(0.5), 8.0)))) * mix(1.0, 0.58, uNight);   // light adverts do not glare
      }
      vec3 video(vec2 uv, float sd, float asp, float period) {
        // a nearly square screen shows two adverts, one above the other
        float sc = 1.0;
        if (asp >= 0.8 && asp < 1.45) { float y = uv.y * 2.0, n = floor(y); if (abs(uv.y - 0.5) < 0.004) return vec3(0.0); uv.y = y - n; asp *= 2.0; sd = fract(sd + n * 0.37); sc = 2.0; }
        float t = uTime / period + sd * 50.0, k = floor(t), f = fract(t); k += floor(sd * 40.0);
        vec3 c = slide(k, uv, asp, f, sc);
        float w = smoothstep(0.94, 1.0, f);
        if (w > 0.0) {
          vec3 c2 = slide(k + 1.0, uv, asp, 0.0, sc);
          float tr = h(k * 5.3);
          c = mix(c, c2, tr < 0.4 ? step(uv.x, w * 1.1) : tr < 0.7 ? step(1.0 - uv.y, w * 1.1) : w);
        }
        return c;
      }
      // --- vertical LED blade: shop names, scrolling, colour sweeps, flashing
      vec3 vled(vec2 uv, float sd) {
        float sp = 4.0 + sd * 6.0;
        float t = uTime / sp + sd * 31.0;
        float k = floor(t), f = fract(t);
        float mode = h(k * 1.7 + sd * 9.0);
        vec4 r = rV(k + floor(sd * 16.0));
        vec3 bg = hue(h(k + sd)) * 0.18;
        vec3 c;
        if (mode < 0.22) {
          float bars = step(0.5, fract(uv.y * 7.0 - uTime * 1.4 * (0.5 + sd)));
          c = mix(bg, hue(h(k + 3.0) + uv.y * 0.35 + uTime * 0.08), bars);
        } else {
          vec2 q = uv;
          if (mode < 0.5) q.y = fract(q.y + uTime * (0.08 + 0.06 * sd));
          else q.y += 1.0 - min(1.0, f * 5.0);   // message drops in from the top
          c = q.y > 1.0 ? bg : tex(r, q);
          if (mode > 0.86) c = mix(c, (1.0 - c) * hue(h(k)), step(0.5, fract(uTime * 1.6 + sd)));
          if (mode > 0.5 && mode <= 0.86) c *= 0.75 + 0.25 * step(0.5, fract(uv.y * 30.0 - uTime * 3.0));
        }
        // dark gap between messages
        c *= smoothstep(0.0, 0.04, f) * smoothstep(1.0, 0.97, f);
        return c;
      }
      // --- scrolling dot-matrix ticker
      vec3 ticker(vec2 uv, float sd, float asp) {
        float cyc = floor(uTime / (14.0 + sd * 10.0) + sd * 7.0);
        vec4 r = rH(cyc + floor(sd * 16.0));
        float ea = max(0.5, (r.z - r.x) / max(1e-4, r.w - r.y));
        float x = uv.x * asp / ea + uTime * (0.25 + 0.1 * sd);
        vec2 q = vec2(fract(x), uv.y);
        vec3 tc = tex(r, q);
        vec3 bgS = tex(r, vec2(0.02, 0.05));
        float on = step(0.22, abs(lum(tc) - lum(bgS)));
        vec3 ledCol = h(sd * 13.0) < 0.5 ? vec3(1.0, 0.55, 0.08) : h(sd * 13.0) < 0.8 ? vec3(1.0, 0.12, 0.06) : vec3(0.2, 1.0, 0.35);
        vec2 dg = fract(uv * vec2(asp * 14.0, 14.0));
        float dotm = smoothstep(0.48, 0.25, length(dg - 0.5));
        return ledCol * on * dotm * 1.2 + ledCol * 0.03;
      }
      // --- station / street information board: rows of text, blinking times
      vec3 info(vec2 uv, float sd, float asp) {
        float rows = 4.0;
        float ri = floor(uv.y * rows);
        vec2 ru = vec2(uv.x, fract(uv.y * rows));
        vec3 bg = vec3(0.01, 0.03, 0.09);
        if (ru.y < 0.1 || ru.y > 0.9) return bg;
        float page = floor(uTime / (9.0 + sd * 4.0) + sd * 3.0);
        vec4 r = rH(ri * 3.0 + page + floor(sd * 16.0));
        float ea = max(0.5, (r.z - r.x) / max(1e-4, r.w - r.y));
        float span = 0.62;
        vec3 c = bg;
        if (ru.x < span) {
          vec2 q = vec2(ru.x / span, (ru.y - 0.1) / 0.8);
          q.x = q.x * min(1.0, (span * asp / rows) / ea);
          vec3 tc = tex(r, q);
          float on = step(0.25, abs(lum(tc) - lum(tex(r, vec2(0.02, 0.05)))));
          c = mix(bg, ri == rows - 1.0 ? vec3(1.0, 0.7, 0.15) : vec3(0.9, 0.95, 1.0), on);
        } else {
          // departure time digits as blocky bars
          float dx = (ru.x - span) / (1.0 - span);
          float cell = floor(dx * 5.0);
          float on = step(0.35, h(cell + ri * 7.0 + page)) * step(0.15, fract(dx * 5.0)) * step(0.25, ru.y) * step(ru.y, 0.75);
          float blink = ri == 0.0 ? step(0.5, fract(uTime * 0.8)) : 1.0;
          c = mix(bg, vec3(1.0, 0.6, 0.1), on * blink);
        }
        return c;
      }
      void main(){
        float sd = vSeed.x, asp = vSeed.y;
        int kind = int(vSeed.z + 0.5);
        vec2 uv = vUv; dX = dFdx(vUv); dY = dFdy(vUv);
        vec3 c;
        float grid = 160.0;
        if (kind == 1) { c = vled(uv, sd); grid = 60.0; }
        else if (kind == 2) { c = video(uv, sd, asp, 3.5 + sd * 3.0); grid = 70.0; }
        else if (kind == 3) { c = ticker(uv, sd, asp); grid = 0.0; }
        else if (kind == 4) { c = info(uv, sd, asp); grid = 0.0; }
        else c = video(uv, sd, asp, 7.0 + sd * 5.0);
        if (grid > 0.0) {
          // LED texture: pixel grid + scanline
          vec2 px = fract(vUv * vec2(grid * max(asp, 0.2), grid));
          float gm = 0.75 + 0.25 * smoothstep(0.5, 0.2, abs(px.x - 0.5)) * smoothstep(0.5, 0.2, abs(px.y - 0.5));
          c *= gm * (0.95 + 0.05 * sin(vUv.y * 600.0 + uTime * 30.0));
        }
        // each sign breathes a little on its own
        c *= 0.9 + 0.1 * sin(uTime * (0.5 + sd) + sd * 40.0);
        c *= mix(1.0, 2.6, uNight);
        c = percLight(c, vWP);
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
