// Shared materials: the whole city renders with a handful of programs that all
// read the same global uniforms (time of day, wetness, reflections ...).
import * as THREE from 'three';
import { LAYER_META } from './textures.js';

// Window grid of every facade layer (cells per texture repeat) so that each window can
// decide on its own when its light is on.
const NL = Math.max(1, LAYER_META.length);
const GRID = LAYER_META.map((m) => {
  if (!m.bays || m.name.startsWith('G_') || (m.bays === 1 && m.floors === 1)) return new THREE.Vector2(0, 0);
  const g = m.lgrid || [m.bays, m.floors];
  return new THREE.Vector2(g[0], g[1]);
});

export const U = {
  uAlbedoArr: { value: null },
  uEmissiveArr: { value: null },
  uNight: { value: 0 },        // 0 day .. 1 full night (window light visibility)
  uLamps: { value: 0 },        // 0..1 progression of street lamps switching on
  uOcc: { value: 0.8 },        // global window occupancy multiplier (time of night)
  uOffice: { value: 1 },       // share of office floors still working
  uWet: { value: 0 },          // ground wetness
  uRain: { value: 0 },         // rain intensity
  uTime: { value: 0 },
  uWind: { value: 0.4 },
  uRefl: { value: null },
  uReflOn: { value: 0 },
  uReflMat: { value: new THREE.Matrix4() },
  uRiverSdf: { value: null },
  uRiverRect: { value: new THREE.Vector4(-1200, -1200, 2400, 2400) },
  uFadeFar: { value: 260 },
  uFadeClose: { value: 120 },   // fine dressing (window frames, pipes, decals) fades out here
  uGlowBoost: { value: 1 },
  uFogDensity: { value: 0.0012 },
  uFogColor: { value: new THREE.Color() },
  uSignBoost: { value: 1 },
  uGrid: { value: GRID },
  uDetail: { value: null },     // world-space weathering map (see weathering.js)
  uWeathering: { value: 1 },
};

const GLSL_UTIL = /* glsl */`
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h12(i), h12(i+vec2(1,0)), f.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), f.x), f.y); }
`;

function cityCompile(shader, material) {
  for (const k in U) shader.uniforms[k] = U[k];
  const detail = material.defines && material.defines.DETAIL;
  const fadeU = material.defines && material.defines.CLOSE ? 'uFadeClose' : 'uFadeFar';
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>
      attribute vec4 aData;
      uniform float uTime; uniform float uWind; uniform mat4 uReflMat;
      varying vec4 vData; varying vec2 vTUv; varying vec3 vWPos; varying vec4 vReflCoord; varying vec3 vWNrm;`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      vData = aData; vTUv = uv;
      if ((int(aData.z + 0.5) & 16) != 0) {
        float sw = sin(uTime * 1.6 + position.x * 0.35 + position.z * 0.27) + 0.5 * sin(uTime * 2.7 + position.z * 0.6);
        transformed.x += sw * 0.06 * uWind * (0.5 + 0.5 * uWind);
        transformed.z += cos(uTime * 1.3 + position.x * 0.4) * 0.04 * uWind;
      }`)
    .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wp4 = modelMatrix * vec4(transformed, 1.0);
      vWPos = wp4.xyz;
      vWNrm = mat3(modelMatrix) * objectNormal;
      vReflCoord = uReflMat * wp4;`);

  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
      uniform sampler2DArray uAlbedoArr; uniform sampler2DArray uEmissiveArr;
      uniform float uNight; uniform float uLamps; uniform float uOcc; uniform float uWet; uniform float uTime; uniform float uRain;
      uniform sampler2D uRefl; uniform float uReflOn; uniform sampler2D uRiverSdf; uniform vec4 uRiverRect; uniform float uFadeFar; uniform float uFadeClose;
      uniform vec2 uGrid[${NL}]; uniform float uOffice; uniform sampler2D uDetail; uniform float uWeathering;
      varying vec4 vData; varying vec2 vTUv; varying vec3 vWPos; varying vec4 vReflCoord; varying vec3 vWNrm;
      ${GLSL_UTIL}
      // Lived-in windows: every window cell (unique per building through its uv offset)
      // switches on and off on its own slow random schedule, with its own colour,
      // brightness and curtains or blinds.
      vec3 windowLight(vec4 tE, float occ, int layer) {
        vec3 e = tE.rgb * tE.rgb;
        vec2 grid = uGrid[layer];
        if (grid.x < 0.5 || tE.a < 0.05) return e * step(tE.a, occ);
        vec2 cf = vTUv * grid;
        vec2 cell = floor(cf);
        vec2 loc = cf - cell;
        float h1 = h12(cell * vec2(1.13, 7.71) + 0.5);
        float h2 = h12(cell.yx * vec2(3.7, 1.9) + 11.3);
        // switching period between ~1.5 and ~8 minutes; a third of the windows never change
        float per = mix(90.0, 480.0, h1);
        float k = h2 < 0.33 ? 0.0 : floor(uTime / per + h2 * 13.0);
        // strongly coloured panes (bars, karaoke, love hotels) keep their colour and keep nightlife hours
        float mx = max(e.r, max(e.g, e.b)), mn = min(e.r, min(e.g, e.b));
        float sat = (mx - mn) / max(mx, 1e-4);
        bool neon = sat > 0.45;
        bool cool = !neon && e.b > e.r * 1.02;
        float hs = h12(cell + vec2(k * 17.31, k * 3.17) + 0.7);
        if (hs > occ * (neon ? 0.88 : cool ? uOffice * 0.85 : 0.72)) return vec3(0.0);
        float hc = h12(cell + 37.7);
        float lum = dot(e, vec3(0.3, 0.55, 0.15));
        vec3 tint = cool
          ? (hc < 0.7 ? vec3(0.86, 0.93, 1.0) : hc < 0.9 ? vec3(1.0, 0.97, 0.9) : vec3(1.0, 0.85, 0.62))
          : (hc < 0.4 ? vec3(1.0, 0.76, 0.48) : hc < 0.72 ? vec3(1.0, 0.86, 0.66) : hc < 0.9 ? vec3(1.0, 0.95, 0.86) : vec3(0.84, 0.92, 1.0));
        e = mix(e, lum * tint * 1.3, 0.7 * (1.0 - smoothstep(0.25, 0.45, sat)));
        e *= mix(0.45, 1.25, h12(cell + 71.1));
        float hb = h12(cell + 5.5);
        if (hb < 0.16) e *= 0.5 + 0.5 * step(0.42, fract(loc.y * 26.0));               // blinds
        else if (hb < 0.34) e *= mix(0.3, 1.0, smoothstep(0.08, 0.2, abs(loc.x - (hb < 0.25 ? 0.2 : 0.8)) - 0.12)); // curtain
        else if (hb < 0.4) e *= mix(0.45, 1.0, smoothstep(0.55, 0.7, loc.y));        // half drawn
        if (hc > 0.965 && !neon) e = lum * vec3(0.5, 0.68, 1.25) * (0.55 + 0.45 * vnoise(vec2(uTime * 2.3, cell.x * 7.0 + cell.y))); // TV glow
        return e;
      }`)
    .replace('#include <map_fragment>', `
      int fl = int(vData.z + 0.5);
      ${detail ? `{
        float dd = distance(vWPos.xz, cameraPosition.xz);
        float fade = smoothstep(${fadeU} - 30.0, ${fadeU}, dd);
        if (fade > 0.0 && h12(gl_FragCoord.xy) < fade) discard;
      }` : ''}
      if ((fl & 2) != 0) {
        vec2 ruv = (vWPos.xz - uRiverRect.xy) / uRiverRect.zw;
        if (ruv.x > 0.0 && ruv.x < 1.0 && ruv.y > 0.0 && ruv.y < 1.0 && texture2D(uRiverSdf, ruv).r < 0.5) discard;
      }
      vec4 tA = texture(uAlbedoArr, vec3(vTUv, vData.x));
      diffuseColor.rgb *= tA.rgb;
      float gloss = tA.a;
      // World-space weathering on every surface: fine grain, grime blotches, rain streaks,
      // rising damp at the foot of walls and large-scale tone drift. It never repeats with
      // the texture layers, so tiled walls and floors stop looking stamped.
      if (vData.y <= 0.0 && uWeathering > 0.0) {
        vec3 n = normalize(vWNrm);
        bool flatS = abs(n.y) > 0.7;
        vec2 tdir = normalize(vec2(-n.z, n.x) + vec2(1e-4, 0.0));
        vec2 tu = flatS ? vWPos.xz : vec2(dot(vWPos.xz, tdir), vWPos.y);
        float dist = distance(vWPos, cameraPosition);
        float k = uWeathering * (1.0 - gloss * 0.8) * ((fl & 8) != 0 ? 0.3 : 1.0);
        vec4 d1 = texture2D(uDetail, tu * 0.59);
        vec4 d2 = texture2D(uDetail, tu * 0.107 + 0.37);
        vec4 d3 = texture2D(uDetail, tu * 0.0175 + 0.71);
        float blot = d2.g * 0.6 + d3.a * 0.4;
        float g1 = 1.0 + (d1.r - 0.5) * 0.34 * k * (1.0 - smoothstep(25.0, 80.0, dist));
        vec3 dirtTint = vec3(0.76, 0.72, 0.64);
        float dirt = smoothstep(0.5, 0.82, blot) * 0.5;
        if (!flatS) {
          float st = texture2D(uDetail, vec2(tu.x * 0.21, tu.y * 0.045) + 0.13).b;
          dirt += smoothstep(0.55, 0.9, st) * 0.42;
          float edge = 0.3 + 1.0 * d2.g;
          float hy = vWPos.y;
          dirt += (1.0 - smoothstep(edge - 0.25, edge, hy)) * 0.5 * step(-0.5, hy);
          dirt += (smoothstep(edge - 0.07, edge, hy) - smoothstep(edge, edge + 0.05, hy)) * 0.25;
        } else if ((fl & 1) != 0) {
          dirtTint = vec3(0.66, 0.66, 0.68);
          dirt *= 1.1;
        } else {
          dirtTint = vec3(0.72, 0.74, 0.64);
        }
        dirt = clamp(dirt, 0.0, 1.0) * k;
        diffuseColor.rgb *= g1 * (1.0 + (d3.a - 0.5) * 0.24 * k) * mix(vec3(1.0), dirtTint, dirt);
        gloss *= 1.0 - dirt * 0.4;
      }
      // wet ground: damp everywhere (darker, satin), mirror-like only inside puddles,
      // which collect in the low spots and spread as the ground gets wetter
      float damp = 0.0, puddle = 0.0;
      if ((fl & 1) != 0) {
        damp = uWet;
        float n1 = vnoise(vWPos.xz * 0.19) * 0.55 + vnoise(vWPos.xz * 0.61) * 0.3 + vnoise(vWPos.xz * 2.3) * 0.15;
        puddle = smoothstep(0.69, 0.73, n1 + 0.05 * uWet) * smoothstep(0.15, 0.6, uWet);
        diffuseColor.rgb *= mix(1.0, 0.74, damp) * mix(1.0, 0.72, puddle);
      }
      if ((fl & 8) != 0) gloss = max(gloss, 0.85);`)
    .replace('#include <roughnessmap_fragment>', `
      float roughnessFactor = mix(roughness, 0.08, gloss);
      roughnessFactor = mix(roughnessFactor, 0.5, damp * 0.6);
      roughnessFactor = mix(roughnessFactor, 0.05, puddle);`)
    .replace('#include <emissivemap_fragment>', `
      {
        float selfE = vData.y;
        if (selfE > 0.0) {
          bool always = (fl & 4) != 0;
          float on = always ? 1.0 : smoothstep(vData.w, vData.w + 0.06, uLamps);
          float dim = always ? mix(0.35, 1.0, uNight) : mix(0.15, 1.0, uNight);
          totalEmissiveRadiance = diffuseColor.rgb * selfE * on * dim;
        } else {
          vec4 tE = texture(uEmissiveArr, vec3(vTUv, vData.x));
          totalEmissiveRadiance = windowLight(tE, vData.w * uOcc, int(vData.x + 0.5)) * uNight * 2.2;
        }
      }`)
    .replace('#include <opaque_fragment>', `
      if ((fl & 1) != 0 && uReflOn > 0.5) {
        vec2 rip = vec2(vnoise(vWPos.xz * 3.1 + uTime * 0.7 * uRain), vnoise(vWPos.zx * 2.7 - uTime * 0.6 * uRain)) - 0.5;
        vec4 rc = vReflCoord;
        rc.xy += rip * (0.012 + 0.035 * uRain + 0.05 * (1.0 - puddle)) * rc.w;
        vec3 refl = texture2DProj(uRefl, rc).rgb;
        float ndv = clamp(dot(normal, geometryViewDir), 0.0, 1.0);
        float fres = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
        float k = mix(mix(0.015, 0.1, damp), 0.7, puddle) * mix(0.3, 1.0, fres);
        outgoingLight = outgoingLight * (1.0 - k * 0.6) + refl * k;
      }
      #include <opaque_fragment>`);
}

export function makeCityMaterial(detail = false, opts = {}) {
  const m = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 1.0,
    side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
  });
  m.defines = detail ? { DETAIL: 1 } : {};
  if (opts.close) m.defines.CLOSE = 1;
  m.onBeforeCompile = (s) => cityCompile(s, m);
  m.customProgramCacheKey = () => 'city' + (detail ? 'D' : 'S') + (opts.doubleSide ? '2' : '1') + (opts.close ? 'C' : '');
  return m;
}

// Signs: atlas texture, emissive at night
export function makeSignMaterial(atlas, detail = false) {
  const m = new THREE.MeshStandardMaterial({
    map: atlas, vertexColors: true, roughness: 0.55, metalness: 0, alphaTest: 0.5, side: THREE.FrontSide,
  });
  m.defines = detail ? { DETAIL: 1 } : {};
  m.onBeforeCompile = (shader) => {
    for (const k in U) shader.uniforms[k] = U[k];
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aData; varying vec4 vData; varying vec3 vWPos;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vData = aData; vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uNight; uniform float uLamps; uniform float uTime; uniform float uFadeFar; uniform float uSignBoost;
        varying vec4 vData; varying vec3 vWPos;
        ${GLSL_UTIL}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        int fl = int(vData.z + 0.5);
        ${detail ? `{
          float dd = distance(vWPos.xz, cameraPosition.xz);
          float fade = smoothstep(uFadeFar - 40.0, uFadeFar, dd);
          if (fade > 0.0 && h12(gl_FragCoord.xy) < fade) discard;
        }` : ''}`)
      .replace('#include <emissivemap_fragment>', `
        {
          bool always = (fl & 4) != 0;
          float on = always ? 1.0 : smoothstep(vData.w, vData.w + 0.06, uLamps);
          // occasional neon flicker
          float fk = 1.0;
          if (vData.y > 2.5) { float t = floor(uTime * 12.0 + vWPos.x * 3.0); fk = h12(vec2(t, vWPos.z)) > 0.985 ? 0.25 : 1.0; }
          float dim = always ? mix(0.4, 1.0, uNight) : mix(0.08, 1.0, uNight);
          totalEmissiveRadiance = diffuseColor.rgb * vData.y * on * dim * fk * uSignBoost;
        }`);
  };
  m.customProgramCacheKey = () => 'sign' + (detail ? 'D' : 'S');
  return m;
}

// Additive light pools on the ground and soft halos around lamps.
// aGlow = (intensity, threshold, kind, size). kind 0 = ground pool, 1 = camera facing halo, 2 = always-on pool
export function makeGlowMaterial(detail = true) {
  return new THREE.ShaderMaterial({
    uniforms: U,
    defines: detail ? { DETAIL: 1 } : {},
    vertexShader: /* glsl */`
      attribute vec4 aGlow;
      attribute vec3 color;
      varying vec2 vUv; varying vec3 vCol; varying float vI; varying float vDist; varying float vKind;
      uniform float uLamps; uniform float uNight; uniform float uWet;
      void main() {
        vUv = uv;
        vCol = color;
        float kind = aGlow.z;
        bool halo = abs(kind - 1.0) < 0.5 || abs(kind - 3.0) < 0.5;
        bool always = kind > 1.5;
        vKind = halo ? 1.0 : 0.0;
        float on = always ? 1.0 : smoothstep(aGlow.y, aGlow.y + 0.06, uLamps);
        vI = aGlow.x * on * (always ? mix(0.25, 1.0, uNight) : uNight);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        if (halo) {
          mv.xy += (uv * 2.0 - 1.0) * aGlow.w;
          mv.z += aGlow.w * 0.5;
        } else {
          vI *= 1.0 + uWet * 0.5;
        }
        vDist = length(mv.xyz);
        gl_Position = projectionMatrix * mv;
        if (vI <= 0.001) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }`,
    fragmentShader: /* glsl */`
      varying vec2 vUv; varying vec3 vCol; varying float vI; varying float vDist; varying float vKind;
      uniform float uFogDensity; uniform float uFadeFar; uniform float uGlowBoost;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r2 = dot(p, p);
        if (r2 > 1.0) discard;
        float a = vKind > 0.5 && vKind < 1.5 ? pow(1.0 - r2, 2.2) * 0.9 : (1.0 - r2) * (1.0 - r2) * (0.6 + 0.4 * exp(-r2 * 6.0));
        float fogF = exp(-uFogDensity * uFogDensity * vDist * vDist);
        float fade = 1.0;
        #ifdef DETAIL
          fade = 1.0 - smoothstep(uFadeFar - 60.0, uFadeFar, vDist);
        #endif
        gl_FragColor = vec4(vCol * a * vI * fogF * fade * uGlowBoost, 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
}

// Grime decals: multiplied onto whatever is behind them (streaks, stains, moss, cracks).
// The atlas colour sets the tint of the dirt, its alpha (times aData.w) the strength.
export function makeGrimeMaterial(atlas) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uMap: { value: atlas } },
    vertexShader: /* glsl */`
      attribute vec4 aData; attribute vec4 color;
      varying vec2 vUv; varying float vK; varying vec3 vWPos; varying vec3 vTint;
      void main() {
        vUv = uv; vK = aData.w; vTint = color.rgb;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uMap; uniform float uFadeClose; uniform float uFogDensity; uniform float uWet;
      varying vec2 vUv; varying float vK; varying vec3 vWPos; varying vec3 vTint;
      void main() {
        vec4 t = texture2D(uMap, vUv);
        float d = distance(vWPos, cameraPosition);
        float fade = (1.0 - smoothstep(uFadeClose - 40.0, uFadeClose, d)) * exp(-uFogDensity * uFogDensity * d * d);
        float a = t.a * vK * fade;
        if (a < 0.004) discard;
        vec3 dirt = min(vec3(1.0), t.rgb * 3.2 * vTint);
        gl_FragColor = vec4(mix(vec3(1.0), dirt, a), 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.DstColorFactor,
    blendDst: THREE.ZeroFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -4,
  });
}

// Cut-out decals: lit, alpha tested (posters, stickers, graffiti, manholes, litter, leaves)
export function makeDecalMaterial(atlas) {
  const m = new THREE.MeshStandardMaterial({
    map: atlas, vertexColors: true, roughness: 0.8, metalness: 0, alphaTest: 0.5,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
  });
  m.onBeforeCompile = (shader) => {
    for (const k in U) shader.uniforms[k] = U[k];
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aData; varying vec4 vData; varying vec3 vWPos; uniform float uTime; uniform float uWind;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        if ((int(aData.z + 0.5) & 16) != 0) {
          // hanging vines and weeds move in the wind
          float sw = sin(uTime * 1.7 + position.x * 0.6 + position.z * 0.45) + 0.5 * sin(uTime * 2.9 + position.z * 0.9);
          transformed.x += sw * 0.05 * (0.4 + uWind);
          transformed.z += cos(uTime * 1.4 + position.x * 0.5) * 0.035 * (0.4 + uWind);
        }`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vData = aData; vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uFadeClose; uniform float uWet;
        varying vec4 vData; varying vec3 vWPos;
        ${GLSL_UTIL}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          float dd = distance(vWPos.xz, cameraPosition.xz);
          float fade = smoothstep(uFadeClose - 30.0, uFadeClose, dd);
          if (fade > 0.0 && h12(gl_FragCoord.xy) < fade) discard;
        }`)
      .replace('#include <roughnessmap_fragment>', `
        float roughnessFactor = roughness;
        if ((int(vData.z + 0.5) & 1) != 0) { roughnessFactor = mix(roughness, 0.45, uWet); diffuseColor.rgb *= mix(1.0, 0.76, uWet); }`);
  };
  m.customProgramCacheKey = () => 'decal';
  return m;
}
