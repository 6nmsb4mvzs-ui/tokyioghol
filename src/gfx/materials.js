// Shared materials: the whole city renders with a handful of programs that all
// read the same global uniforms (time of day, wetness, reflections ...).
import * as THREE from 'three';

export const U = {
  uAlbedoArr: { value: null },
  uEmissiveArr: { value: null },
  uNight: { value: 0 },        // 0 day .. 1 full night (window light visibility)
  uLamps: { value: 0 },        // 0..1 progression of street lamps switching on
  uOcc: { value: 0.8 },        // global window occupancy multiplier (time of night)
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
      varying vec4 vData; varying vec2 vTUv; varying vec3 vWPos; varying vec4 vReflCoord;`)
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
      vReflCoord = uReflMat * wp4;`);

  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
      uniform sampler2DArray uAlbedoArr; uniform sampler2DArray uEmissiveArr;
      uniform float uNight; uniform float uLamps; uniform float uOcc; uniform float uWet; uniform float uTime; uniform float uRain;
      uniform sampler2D uRefl; uniform float uReflOn; uniform sampler2D uRiverSdf; uniform vec4 uRiverRect; uniform float uFadeFar; uniform float uFadeClose;
      varying vec4 vData; varying vec2 vTUv; varying vec3 vWPos; varying vec4 vReflCoord;
      ${GLSL_UTIL}`)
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
      float wetMask = 0.0;
      if ((fl & 1) != 0) {
        float n1 = vnoise(vWPos.xz * 0.13) * 0.65 + vnoise(vWPos.xz * 0.7) * 0.35;
        float pud = smoothstep(0.42, 0.68, n1);
        wetMask = uWet * mix(0.5, 1.0, pud);
        diffuseColor.rgb *= mix(1.0, 0.45, wetMask);
      }
      if ((fl & 8) != 0) gloss = max(gloss, 0.85);`)
    .replace('#include <roughnessmap_fragment>', `
      float roughnessFactor = mix(roughness, 0.08, gloss);
      roughnessFactor = mix(roughnessFactor, 0.04, wetMask);`)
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
          float lit = step(tE.a, vData.w * uOcc);
          totalEmissiveRadiance = tE.rgb * tE.rgb * lit * uNight * 2.2;
        }
      }`)
    .replace('#include <opaque_fragment>', `
      if ((fl & 1) != 0 && uReflOn > 0.5) {
        vec2 rip = vec2(vnoise(vWPos.xz * 3.1 + uTime * 0.7 * uRain), vnoise(vWPos.zx * 2.7 - uTime * 0.6 * uRain)) - 0.5;
        vec4 rc = vReflCoord;
        rc.xy += rip * (0.012 + 0.035 * uRain + 0.02 * (1.0 - wetMask)) * rc.w;
        vec3 refl = texture2DProj(uRefl, rc).rgb;
        float ndv = clamp(dot(normal, geometryViewDir), 0.0, 1.0);
        float fres = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
        float k = mix(0.04, 0.9, wetMask) * mix(0.45, 1.0, fres);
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
        attribute vec4 aData; varying vec4 vData; varying vec3 vWPos;`)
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
        if ((int(vData.z + 0.5) & 1) != 0) { roughnessFactor = mix(roughness, 0.12, uWet); diffuseColor.rgb *= mix(1.0, 0.6, uWet); }`);
  };
  m.customProgramCacheKey = () => 'decal';
  return m;
}
