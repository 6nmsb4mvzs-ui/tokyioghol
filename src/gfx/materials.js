// Shared materials: the whole city renders with a handful of programs that all
// read the same global uniforms (time of day, wetness, reflections ...).
import './shadows.js';
import { softEdges, NO_EDGE } from './citylight.js';
import * as THREE from 'three';
import { LAYER_META } from './textures.js';
import { skinLight, hairLight } from './skinlight.js';
import { BLOW } from './air.js';
import { FOLLOW } from '../wear/strands.js';
import { GLSL_PARK, GLSL_PARK_HEAD } from './parkground.js';
import { GLSL_SHOP, SHOP_KIND } from './shopglass.js';

// Window grid of every facade layer (cells per texture repeat) so that each window can
// decide on its own when its light is on.
const NL = Math.max(1, LAYER_META.length);
const GRID = LAYER_META.map((m) => {
  // (ground floors with glass: no window cells but whole rooms, see shopglass.js; z = which kind)
  if (SHOP_KIND[m.name]) return new THREE.Vector3(0, 0, SHOP_KIND[m.name]);
  if (!m.bays || m.name.startsWith('G_') || (m.bays === 1 && m.floors === 1)) return new THREE.Vector3(0, 0, 0);
  const g = m.lgrid || [m.bays, m.floors];
  return new THREE.Vector3(g[0], g[1], 0);
});
// z of each grid entry: share of office windows in the layer (homes get flats, offices get
// open-plan floors behind the glass). Known once the textures are painted.
export function updateWindowKinds() {
  LAYER_META.forEach((m, i) => {
    if (!GRID[i] || GRID[i].x === 0) return;
    if (m.curtain || m.ribbons) GRID[i].z = 1;
    else if (m.wins && m.wins.length) GRID[i].z = m.wins.filter((w) => w.kind === 'office').length / m.wins.length;
  });
}

export const HOLES = 16;

// what each layer is made of: x = how far it is bare metal, y = how deep its relief is (metres between
// the darkest and the brightest of its picture: joints, grooves and dents are painted darker)
const SURF = LAYER_META.map((m) => { const n = m.name, is = (r) => r.test(n);
  return new THREE.Vector2(is(/^(METAL|GRATING|ROOF_METAL|DOOR_STEEL|I_METAL|LOUVER)$/) ? 0.4 : is(/CORRUGATED|F_TIN|SHUTTER|CHAINLINK|GRILLE|F_COPPER/) ? 0.35 : 0,
    is(/^P_|WHITE|FOLIAGE|BLOSSOM|WATER|SHOJI|I_GOODS|I_DRINKS|I_CLOTHES|I_BOTTLES|I_BOOKS|I_SHOES|I_MENU|I_CAMO|I_WALLPAPER|SOLAR|CHAINLINK|GRASS|I_TERRAZZO|I_MARBLE|G_/) ? 0 : is(/TACTILE/) ? 0.007 : is(/BRICK|STONE|BLOCK|ROOF_TILE|MACHIYA|LATTICE|CEDAR|TIMBER|WAINSCOT|MOSAIC/) ? 0.016 : is(/ASPHALT|GRAVEL|DIRT|SAND/) ? 0.006 : is(/SIDEWALK|PLAZA|TILE|PANEL|WOOD|BOARDS|HERRING/) ? 0.009 : 0.007);
});
while (SURF.length < NL) SURF.push(new THREE.Vector2());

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
  uAir: { value: new THREE.Vector4(1.5, 0, 0.7, 0) },   // the wind in the street, m/s, and its running phase (air.js)
  uRefl: { value: null },
  uReflOn: { value: 0 },
  uFine: { value: 1 },       // relief of surfaces and houses mirrored in glass (off on the low preset)
  uReflP: { value: 0 },      // the picture mirrored in a park's lake (0 none … 1)
  uReflMat: { value: new THREE.Matrix4() },
  uCutTex: { value: null },    // geography cut: R inland water, G shore, B curved roads, A street-grid coverage
  uCutRect: { value: new THREE.Vector4(-1200, -1200, 2400, 2400) },
  uFadeFar: { value: 260 },
  uFadeClose: { value: 120 },   // fine dressing (window frames, pipes, decals) fades out here
  uGlowBoost: { value: 1 },
  uSnow: { value: 0 },          // how much of the ground lies under snow
  uEarth: { value: new THREE.Vector4(0, 0, 0, 0) },   // the ground by season: dry grass, fallen leaves, fresh green, leaf litter
  uFogDensity: { value: 0.0012 },
  uFogColor: { value: new THREE.Color() },
  uSignBoost: { value: 1 },
  uGrid: { value: GRID }, uSurf: { value: SURF },
  uDetail: { value: null },     // world-space weathering map (see weathering.js)
  uWeathering: { value: 1 },
  // Open storefronts and doors: F_PLUG faces are discarded inside these world boxes (slots of
  // closed interiors hold an empty box). See world/interiors.
  uHoleMin: { value: Array.from({ length: HOLES }, () => new THREE.Vector3(1e9, 1e9, 1e9)) },
  uHoleMax: { value: Array.from({ length: HOLES }, () => new THREE.Vector3(-1e9, -1e9, -1e9)) },
  // ambient light inside buildings (interior materials ignore the sky and the sun)
  uInAmb: { value: new THREE.Color(0.6, 0.57, 0.52) },
  // the perception layer (substances, see gfx/perception.js): set just for the frame's render
  // and put back to these neutral values after it, so nothing about the world is ever changed
  uPHueW: { value: 0 },        // hue swing of lights, neon and signs (0..1 of half a turn)
  uPPhW: { value: 0 },         // its phase
  uPNeon: { value: 1 },        // brightness of lights and neon
  uPHalo: { value: 1 },        // size of the halos round lamps
  uPBuild: { value: 0 },       // colour shift of the buildings themselves
  uPBreath: { value: 0 },      // distant geometry breathing (metres)
  uPPulseW: { value: 0 },      // lights pulsing
  uPRefl: { value: 0 },        // extra strength of wet reflections
};

// The perception layer's shader code. Each part returns its input unchanged at the neutral
// values (a uniform branch, so it costs next to nothing while sober).
export const GLSL_PERC_V = /* glsl */`
  uniform float uPBreath;
  vec3 percBreath(vec3 wp) {
    if (uPBreath < 0.0005) return vec3(0.0);
    float d = distance(wp.xz, cameraPosition.xz);
    float k = uPBreath * smoothstep(10.0, 80.0, d) * (1.0 + clamp(wp.y, 0.0, 200.0) * 0.012);
    return vec3(sin(uTime * 0.8 + wp.y * 0.07 + wp.x * 0.013), 0.5 * sin(uTime * 0.6 + wp.x * 0.021 + wp.z * 0.017),
                cos(uTime * 0.7 + wp.y * 0.06 + wp.z * 0.011)) * k;
  }
`;
export const GLSL_PERC_F = /* glsl */`
  uniform float uPHueW; uniform float uPPhW; uniform float uPNeon; uniform float uPBuild; uniform float uPPulseW; uniform float uPRefl;
  vec3 pHueRot(vec3 c, float a) {
    float cs = cos(a), sn = sin(a);
    vec3 q = vec3(dot(c, vec3(0.299, 0.587, 0.114)), dot(c, vec3(0.596, -0.274, -0.322)), dot(c, vec3(0.211, -0.523, 0.312)));
    q.yz = vec2(q.y * cs - q.z * sn, q.y * sn + q.z * cs);
    return vec3(dot(q, vec3(1.0, 0.956, 0.621)), dot(q, vec3(1.0, -0.272, -0.647)), dot(q, vec3(1.0, -1.106, 1.703)));
  }
  // light sources, neon and signs: hue swinging through space and time, pulsing, brighter
  vec3 percLight(vec3 e, vec3 wp) {
    if (uPHueW > 0.001) e = max(pHueRot(e, uPHueW * 3.1416 * sin(uPPhW + wp.x * 0.045 + wp.z * 0.037 + wp.y * 0.06)), 0.0);
    if (uPPulseW > 0.001) e *= 1.0 + uPPulseW * sin(uTime * 2.3 + wp.x * 0.13 - wp.z * 0.11 + wp.y * 0.2);
    return e * uPNeon;
  }
  // the buildings' own colours drifting
  vec3 percBuild(vec3 c, vec3 wp) {
    if (uPBuild < 0.001) return c;
    return max(mix(c, pHueRot(c, 2.6 * sin(uPPhW * 0.5 + wp.y * 0.035 + wp.x * 0.012 - wp.z * 0.01)) * 1.15, uPBuild), 0.0);
  }
`;

// Wind on flexible parts: cables, banners, lanterns and loose posters carry a weight 0..1 in
// bits 12-15 of their flags (see MeshBuilder.flex). They swing sideways, with a slow gust
// envelope and a faster flutter; F_FLAP parts (posters) lift off their wall instead.
const GLSL_WIND = /* glsl */`
  vec3 windFlex(vec3 p, vec3 nrm, int fl, float t, float wind) {
    float fw = float((fl >> 12) & 15) / 15.0;
    float ph = p.x * 0.07 + p.z * 0.05;
    float gust = 0.65 + 0.35 * sin(t * 0.31 + p.x * 0.004 + p.z * 0.003);
    float a = fw * wind * gust;
    if ((fl & 1024) != 0) return nrm * (0.55 + 0.45 * sin(t * 3.1 + ph * 9.0)) * 0.08 * fw * (0.25 + wind * gust);
    return vec3(sin(t * 1.9 + ph) * 0.2 + sin(t * 5.3 + ph * 3.0 + p.y * 2.0) * 0.03,
                sin(t * 2.3 + ph) * 0.04,
                cos(t * 1.5 + ph * 1.3) * 0.15 + cos(t * 4.7 + ph * 2.0) * 0.025) * a;
  }
`;
const GLSL_UTIL = /* glsl */`
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h12(i), h12(i+vec2(1,0)), f.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), f.x), f.y); }
`;

// Interiors: no sun or moon, no sky light. Ambient comes from uInAmb (times a per-vertex level),
// the room is lit by its own point lights and glowing fixtures; glossy surfaces keep a trace of
// the environment so floors and counters still shine.
// Pooled point lights inside rooms carry a decay a hair over 2 (see Renderer.fadeLights): they
// light interiors only, and street lamps light the outside only, so no lamp shines through a wall.
export const INDOOR_DECAY = 2.002;
const PL_INFO = 'getPointLightInfo( pointLight, geometryPosition, directLight );';
export const LIGHTS_BEGIN_OUT = THREE.ShaderChunk.lights_fragment_begin.replace(PL_INFO,
  PL_INFO + ' if ( pointLight.decay > 2.001 ) directLight.color = vec3( 0.0 );');
const LIGHTS_BEGIN_IN = THREE.ShaderChunk.lights_fragment_begin.replace(
  'getDirectionalLightInfo( directionalLight, directLight );',
  'getDirectionalLightInfo( directionalLight, directLight ); directLight.color = vec3( 0.0 );').replace(PL_INFO,
  PL_INFO + ' if ( pointLight.decay < 2.001 ) directLight.color = vec3( 0.0 );');
function outdoorLighting(shader) {
  shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_begin>', LIGHTS_BEGIN_OUT);
}
function interiorLighting(shader, ambExpr, nrmExpr) {
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <lights_fragment_begin>', LIGHTS_BEGIN_IN)
    .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
      {
        vec3 wn = normalize(${nrmExpr});
        irradiance = uInAmb * (${ambExpr}) * (0.74 + 0.26 * wn.y) * PI;
        #if defined( USE_ENVMAP )
          iblIrradiance = vec3(0.0);
          radiance *= 0.14;
        #endif
      }`);
}
const PLUG_GLSL = /* glsl */`
  if ((fl & 2048) != 0) {
    for (int hi = 0; hi < ${HOLES}; hi++) {
      if (all(greaterThan(vWPos, uHoleMin[hi])) && all(lessThan(vWPos, uHoleMax[hi]))) discard;
    }
  }`;

function cityCompile(shader, material) {
  for (const k in U) shader.uniforms[k] = U[k];
  const detail = material.defines && material.defines.DETAIL, park = material.userData.park;
  if (park) { shader.uniforms.uPkA = { value: park.a }; shader.uniforms.uPkB = { value: park.b }; shader.uniforms.uPkRect = { value: park.rect }; }
  const fadeU = material.defines && material.defines.CLOSE ? 'uFadeClose' : 'uFadeFar';
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>
      attribute vec4 aData;
      uniform float uTime; uniform float uWind; uniform mat4 uReflMat;
      varying vec4 vData; varying vec2 vTUv; varying vec3 vWPos; varying vec4 vReflCoord; varying vec3 vWNrm;
      ${GLSL_WIND}
      ${GLSL_PERC_V}`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      vData = aData; vData.z = float(int(aData.z + 0.5) & 4095); vTUv = uv;
      if (aData.z > 4095.5) transformed += windFlex(position, objectNormal, int(aData.z + 0.5), uTime, uWind);
      else if ((int(aData.z + 0.5) & 16) != 0) {
        float sw = sin(uTime * 1.6 + position.x * 0.35 + position.z * 0.27) + 0.5 * sin(uTime * 2.7 + position.z * 0.6);
        transformed.x += sw * 0.06 * uWind * (0.5 + 0.5 * uWind);
        transformed.z += cos(uTime * 1.3 + position.x * 0.4) * 0.04 * uWind;
      }`)
    .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wp4 = modelMatrix * vec4(transformed, 1.0);
      vWPos = wp4.xyz;
      vWNrm = mat3(modelMatrix) * objectNormal;
      vReflCoord = uReflMat * wp4;
      if (uPBreath > 0.0005) { mvPosition.xyz += mat3(viewMatrix) * percBreath(wp4.xyz); gl_Position = projectionMatrix * mvPosition; }`);

  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
      uniform sampler2DArray uAlbedoArr; uniform sampler2DArray uEmissiveArr;
      uniform float uNight; uniform float uLamps; uniform float uOcc; uniform float uWet; uniform float uTime; uniform float uRain;
      uniform sampler2D uRefl; uniform float uReflOn; uniform float uFine; uniform sampler2D uCutTex; uniform vec4 uCutRect; uniform float uFadeFar; uniform float uFadeClose;
      uniform vec3 uGrid[${NL}]; uniform vec2 uSurf[${NL}]; uniform float uOffice; uniform sampler2D uDetail; uniform float uWeathering;
      uniform vec3 uHoleMin[${HOLES}]; uniform vec3 uHoleMax[${HOLES}]; uniform vec3 uInAmb; uniform float uSnow;
      ${park ? GLSL_PARK_HEAD : ''}
      #ifdef INTERIOR
        const bool INSIDE = true;
      #else
        const bool INSIDE = false;
      #endif
      varying vec4 vData; varying vec2 vTUv; varying vec3 vWPos; varying vec4 vReflCoord; varying vec3 vWNrm;
      ${GLSL_UTIL}
      ${park ? GLSL_PARK : ''}
      ${GLSL_PERC_F}
      #ifndef INTERIOR
      // what a pane mirrors: the sky, or the houses across the street (the map of the roofs, citylight.js)
      uniform vec3 uFogColor;
      vec3 skyline(vec3 p, vec3 r, vec3 sky, vec3 amb) {
        if (uFine < 0.5) return sky; float t = 2.5, t0 = 0.5, hit = 0.0; vec3 q = p;
        for (int i = 0; i < 13; i++) { q = p + r * t; float h = texture2D(uRoofs, (q.xz - uRoofR.xy) * uRoofR.z).r + uRoofR.w - q.y; if (h > 0.0) { hit = smoothstep(0.0, 1.5, h + 0.3); break; } t0 = t; t = t * 1.24 + 1.6; }
        if (hit <= 0.0) return sky;
        // where exactly the wall begins
        #define SKYH(m) (texture2D(uRoofs, (p.xz + r.xz * (m) - uRoofR.xy) * uRoofR.z).r + uRoofR.w - p.y - r.y * (m))
        float h0 = SKYH(t0), h1 = SKYH(t); for (int i = 0; i < 3; i++) { float m = (t0 + t) * 0.5, hm = SKYH(m); if (hm > 0.0) { t = m; h1 = hm; } else { t0 = m; h0 = hm; } }
        for (int i = 0; i < 2; i++) { float m = mix(t0, t, clamp(h0 / min(h0 - h1, -1e-4), 0.02, 0.98)), hm = SKYH(m); if (hm > 0.0) { t = m; h1 = hm; } else { t0 = m; h0 = hm; } } t = mix(t0, t, clamp(h0 / min(h0 - h1, -1e-4), 0.0, 1.0)); q = p + r * t;
        // a wall with rows of windows, some of them lit in the evening, paler with the distance
        vec2 w = vec2((q.x + q.z) / 2.7, q.y / 3.1), c = floor(w), f = fract(w); float px = fwidth(w.y) + fwidth(w.x), far_ = smoothstep(0.35, 0.9, px), win = step(0.22, f.x) * step(f.x, 0.78) * step(0.3, f.y) * step(f.y, 0.82), k = h12(floor(q.xz / 17.0) + 3.1);
        win = mix(win, 0.3, far_); vec3 wall = mix(vec3(0.34, 0.32, 0.29), vec3(0.62, 0.6, 0.56), k) * amb * 0.45; wall *= 1.0 - 0.72 * win; float on = mix(step(h12(c + 11.0), 0.38 * uOcc), 0.38 * uOcc, far_);
        wall += win * on * uNight * mix(vec3(0.55, 0.4, 0.22), vec3(0.4, 0.44, 0.5), step(0.7, h12(c + 5.0)));
        return mix(sky, mix(wall, uFogColor, 1.0 - exp(-t * 0.006)), hit);
      }
      #endif
      // Curtains and blinds of a window cell: how much of the pane they cover at this point.
      float drapeCover(vec2 cell, vec2 loc) {
        float hb = h12(cell + 5.5);
        if (hb < 0.16) return 0.5 * (1.0 - step(0.42, fract(loc.y * 26.0)));                                       // blinds
        if (hb < 0.34) return 0.7 * (1.0 - smoothstep(0.08, 0.2, abs(loc.x - (hb < 0.25 ? 0.2 : 0.8)) - 0.12));   // curtain
        if (hb < 0.4) return 0.55 * (1.0 - smoothstep(0.55, 0.7, loc.y));                                          // half drawn
        return 0.0;
      }
      // Fake interiors (interior mapping): every window cell looks into its own room box.
      // p: point on the pane (cell space 0..1, y up), rd: view ray in room space where the
      // room is 1 deep and z runs into the building. Returns the albedo seen there; lit is the
      // night light falloff from the ceiling lamp, lamp the light fixtures themselves.
      vec3 roomView(vec2 cell, vec2 p, vec3 rd, float office, out float lit, out float lamp, out float depth) {
        float hA = h12(cell * vec2(2.31, 5.17) + 3.3), hB = h12(cell + 19.1), hC = h12(cell + 23.7), hD = h12(cell + 41.9);
        vec3 ird = 1.0 / rd;
        float tx = ((rd.x > 0.0 ? 1.0 : 0.0) - p.x) * ird.x;
        float ty = ((rd.y > 0.0 ? 1.0 : 0.0) - p.y) * ird.y;
        float tz = ird.z;
        float t = min(tx, min(ty, tz));
        vec3 h = vec3(p, 0.0) + rd * t;
        bool off = office > 0.5;
        vec3 wallC, floorC, ceilC = vec3(0.9, 0.89, 0.86);
        if (off) { wallC = vec3(0.8, 0.8, 0.78); floorC = vec3(0.3, 0.32, 0.36); ceilC = vec3(0.86, 0.87, 0.88); }
        else {
          wallC = hB < 0.3 ? vec3(0.84, 0.8, 0.72) : hB < 0.5 ? vec3(0.88, 0.87, 0.84) : hB < 0.65 ? vec3(0.74, 0.79, 0.72)
                : hB < 0.8 ? vec3(0.72, 0.76, 0.83) : hB < 0.92 ? vec3(0.86, 0.74, 0.62) : vec3(0.55, 0.4, 0.28);
          floorC = hC < 0.45 ? vec3(0.46, 0.31, 0.19) : hC < 0.75 ? vec3(0.64, 0.62, 0.4) : vec3(0.42, 0.42, 0.45);
        }
        vec3 col;
        lamp = 0.0;
        if (t == tz) {
          // back wall
          vec2 b = h.xy;
          col = wallC * 0.95;
          if (off) {
            if (hD < 0.5 && b.y > 0.3 && b.y < 0.86) {
              // windows on the far side of the floor: dark glass with mullions, the night city beyond
              float mul = step(0.06, fract(b.x * 3.0 + hA));
              col = mix(vec3(0.5), vec3(0.04, 0.05, 0.07) + vec3(0.08, 0.06, 0.04) * step(0.8, h12(floor(b * vec2(24.0, 10.0)) + cell)), mul);
              lamp = max(lamp, 0.6 * mul * step(0.93, h12(floor(b * vec2(24.0, 10.0)) + cell + 3.0)));
            } else {
              col = mix(col, vec3(0.94, 0.95, 0.96), step(abs(b.x - 0.3 - hD * 0.4), 0.14) * step(abs(b.y - 0.6), 0.12));   // whiteboard
            }
            col = mix(col, vec3(0.45, 0.47, 0.5), step(b.y, 0.3));                                                          // far row of desks
            col = mix(col, vec3(0.55, 0.57, 0.6) * (0.85 + 0.15 * step(0.5, fract(b.y * 8.0))), step(b.y, 0.36) * step(abs(b.x - 0.85 + hB * 0.2), 0.1)); // filing cabinets
          } else {
            if (hD < 0.35 && abs(b.x - 0.2 - hD) < 0.11 && b.y < 0.72) col = vec3(0.14, 0.12, 0.1);                       // doorway to a dark hall
            else if (hD > 0.5 && b.x > 0.08 && b.x < 0.55 && b.y < 0.42) col = mix(vec3(0.42, 0.3, 0.2), vec3(0.28, 0.19, 0.12), step(0.85, fract(b.y * 7.0)));
            if (abs(b.x - 0.72) < 0.08 && abs(b.y - 0.62) < 0.07) col = vec3(0.35 + 0.55 * hA, 0.3 + 0.45 * hB, 0.3 + 0.5 * hC); // picture
          }
        } else if (t == tx) {
          col = wallC * mix(0.7, 0.88, step(0.04, h.y));   // side wall with skirting
          if (off) col = mix(col, vec3(0.62, 0.62, 0.6), step(abs(h.z - 0.35 - hC * 0.3), 0.06));   // structural column
        } else if (rd.y < 0.0) {
          col = floorC;
          if (!off) {
            if (hC < 0.45) col *= 0.9 + 0.1 * step(0.5, fract(h.x * 6.0));                                   // floorboards
            else if (hC < 0.75) col *= 0.86 + 0.14 * step(0.05, fract(h.z * 2.0)) * step(0.05, fract(h.x)); // tatami seams
            if (hA > 0.5 && abs(h.x - 0.5) < 0.28 && abs(h.z - 0.55) < 0.22) col = vec3(0.25 + 0.6 * hB, 0.3 + 0.3 * hD, 0.3 + 0.2 * hA); // rug
          }
        } else {
          col = ceilC;
          if (off) {
            float s = step(abs(fract(h.z * 2.5) - 0.5), 0.08) * step(abs(h.x - 0.5), 0.36);
            lamp = s * 3.0;
            col = mix(col * (0.88 + 0.12 * step(0.04, fract(h.x * 5.0)) * step(0.04, fract(h.z * 5.0))), vec3(1.0), s);   // ceiling tiles
          }
          else lamp = smoothstep(0.11, 0.08, length(vec2(h.x - 0.5, h.z - 0.5))) * 3.5;
        }
        // one piece of furniture standing in the room: a cut-out at a fixed depth (parallax)
        float zc = off ? 0.3 : 0.45 + 0.2 * hD;
        float tc = zc * ird.z;
        if (tc < t) {
          vec2 c = p + rd.xy * tc;
          float m = 0.0;
          vec3 fc = vec3(0.0);
          if (off) {
            float fx = fract(c.x * 2.0 + hA);
            float desk = step(abs(c.y - 0.27), 0.018) + step(c.y, 0.27) * step(fx, 0.03);
            float mon = step(abs(c.y - 0.37), 0.07) * step(abs(fx - 0.5), 0.13);
            float part = step(c.y, 0.42) * step(abs(fract(c.x + hB) - 0.5), 0.012);
            m = min(1.0, desk + mon + part);
            fc = mon > 0.5 ? vec3(0.07, 0.08, 0.09) : vec3(0.55, 0.56, 0.58);
            if (mon > 0.5 && abs(fx - 0.5) < 0.11 && abs(c.y - 0.375) < 0.055) { fc = vec3(0.3, 0.42, 0.55); lamp = max(lamp, 0.8); }
          } else if (hA < 0.3) {
            // sofa
            float dx = abs(c.x - 0.5);
            m = max(step(dx, 0.3) * step(c.y, 0.34), step(dx, 0.34) * step(c.y, 0.25));
            fc = vec3(0.3 + 0.5 * hB, 0.25 + 0.35 * hC, 0.25 + 0.3 * hD) * mix(0.8, 1.0, step(0.22, c.y));
          } else if (hA < 0.48) {
            // low table and a chair back
            float dx = abs(c.x - 0.5);
            m = max(step(dx, 0.26) * step(abs(c.y - 0.3), 0.02), step(dx, 0.24) * step(0.21, dx) * step(c.y, 0.3));
            m = max(m, step(abs(c.x - 0.17), 0.06) * step(c.y, 0.46) * step(0.2, c.y));
            fc = vec3(0.36, 0.25, 0.16);
          } else if (hA < 0.6) {
            // pot plant
            m = max(step(length(c - vec2(0.8, 0.42)), 0.13), step(abs(c.x - 0.8), 0.06) * step(c.y, 0.25));
            fc = c.y > 0.27 ? vec3(0.2, 0.36, 0.16) : vec3(0.55, 0.35, 0.25);
          } else if (hA < 0.74) {
            // laundry drying on a rail
            float slot = floor(c.x * 6.0);
            float cl = step(fract(c.x * 6.0), 0.75) * step(0.46 + 0.1 * h12(vec2(slot, hB)), c.y) * step(c.y, 0.72);
            m = max(cl, step(abs(c.y - 0.73), 0.008));
            fc = cl > 0.5 ? vec3(0.4 + 0.55 * h12(vec2(slot, 1.0 + hC)), 0.4 + 0.5 * h12(vec2(slot, 2.0)), 0.45 + 0.5 * h12(vec2(slot, 3.0 + hD))) : vec3(0.6);
          } else if (hA < 0.85) {
            // bookcase
            m = step(abs(c.x - 0.15), 0.12) * step(c.y, 0.8);
            float row = floor(c.y * 6.0);
            fc = step(0.12, fract(c.y * 6.0)) > 0.5 ? vec3(0.3 + 0.5 * h12(vec2(floor(c.x * 40.0), row)), 0.25 + 0.4 * h12(vec2(row, floor(c.x * 40.0))), 0.3) : vec3(0.35, 0.24, 0.15);
          }
          if (m > 0.5) { col = fc; h = vec3(c, zc); }
        }
        depth = h.z;
        lit = off ? 0.7 + 0.55 * h.y : 0.4 + 1.3 * exp(-2.5 * dot(h - vec3(0.5, 0.97, 0.5), h - vec3(0.5, 0.97, 0.5)));
        return col;
      }
      ${GLSL_SHOP}
      // Lived-in windows: every window cell (unique per building through its uv offset)
      // switches on and off on its own slow random schedule, with its own colour,
      // brightness and curtains or blinds.
      vec3 windowLight(vec4 tE, float occ, int layer) {
        vec3 e = tE.rgb * tE.rgb;
        vec2 grid = uGrid[layer].xy;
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
        // only some of the coloured panes are bars and karaoke; the rest are curtains in plain light
        bool neon = sat > 0.45 && h12(cell + 53.3) < 0.55;
        bool cool = !neon && e.b > e.r * 1.02;
        float hs = h12(cell + vec2(k * 17.31, k * 3.17) + 0.7);
        if (hs > occ * (neon ? 0.88 : cool ? uOffice * 0.85 : 0.72)) return vec3(0.0);
        float hc = h12(cell + 37.7);
        float lum = dot(e, vec3(0.3, 0.55, 0.15));
        vec3 tint = cool
          ? (hc < 0.7 ? vec3(0.86, 0.93, 1.0) : hc < 0.9 ? vec3(1.0, 0.97, 0.9) : vec3(1.0, 0.85, 0.62))
          : (hc < 0.4 ? vec3(1.0, 0.76, 0.48) : hc < 0.72 ? vec3(1.0, 0.86, 0.66) : hc < 0.9 ? vec3(1.0, 0.95, 0.86) : vec3(0.84, 0.92, 1.0));
        e = neon ? e * 0.6 : mix(e, lum * tint * 1.3, 0.7 * (1.0 - smoothstep(0.25, 0.45, sat)) + 0.3 * smoothstep(0.45, 0.6, sat));
        e *= mix(0.45, 1.25, h12(cell + 71.1));
        e *= 1.0 - drapeCover(cell, loc);
        if (hc > 0.965 && !neon) e = lum * vec3(0.5, 0.68, 1.25) * (0.55 + 0.45 * vnoise(vec2(uTime * 2.3, cell.x * 7.0 + cell.y))); // TV glow
        return e;
      }`)
    .replace('#include <map_fragment>', `
      int fl = int(vData.z + 0.5);
      ${PLUG_GLSL}
      ${detail ? `{
        float dd = distance(vWPos.xz, cameraPosition.xz);
        float fade = smoothstep(${fadeU} - 30.0, ${fadeU}, dd);
        if (fade > 0.0 && h12(gl_FragCoord.xy) < fade) discard;
      }` : ''}
      if ((fl & 450) != 0) {
        // ground that opens up for the water, the shore, the curved roads (and, for the
        // land base, wherever the street grid already covers the ground)
        vec2 ruv = (vWPos.xz - uCutRect.xy) / uCutRect.zw;
        if (ruv.x > 0.0 && ruv.x < 1.0 && ruv.y > 0.0 && ruv.y < 1.0) {
          vec4 cut = texture2D(uCutTex, ruv);
          if ((fl & 2) != 0 && (cut.r < 0.5 || cut.g < 0.5)) discard;
          if ((fl & 64) != 0 && cut.b < 0.5) discard;
          if ((fl & 128) != 0 && cut.b < 0.594) discard;
          if ((fl & 256) != 0 && cut.a < 0.5) discard;
        }
      }
      float hard = 1.0;
      ${park ? 'vec4 tA = parkGround(vWPos, distance(vWPos, cameraPosition), hard);' : 'vec4 tA = texture(uAlbedoArr, vec3(vTUv, vData.x));'}
      if ((fl & 512) != 0 && dot(tA.rgb, vec3(0.333)) < 0.14) discard;
      diffuseColor.rgb *= tA.rgb;
      float gloss = tA.a;
      // --- windows: glass that reflects the sky and looks into a room behind it
      vec4 tEw = texture(uEmissiveArr, vec3(vTUv, vData.x));
      vec3 wGrid = INSIDE ? vec3(0.0) : uGrid[int(vData.x + 0.5)];
      vec2 wCf = vTUv * max(wGrid.xy, vec2(1.0));
      // (from the position seen from the eye: far more exact close up than the one in the world)
      vec3 wDpx = -(vec4(dFdx(vViewPosition), 0.0) * viewMatrix).xyz, wDpy = -(vec4(dFdy(vViewPosition), 0.0) * viewMatrix).xyz;
      vec2 wDux = dFdx(wCf), wDuy = dFdy(wCf);
      float glassM = 0.0, paneH = 0.0, wornM = 0.5, metalM = vData.y <= 0.0 ? uSurf[int(vData.x + 0.5)].x : 0.0;
      vec3 roomDay = vec3(0.0), winMul = vec3(1.0);
      if (wGrid.x > 0.5 && vData.y <= 0.0) {
        // the building's colour (vertex colour, applied after this) is for the painted wall only:
        // window frames and panes (glossy) and parts marked in the light mask keep their own
        float own = max(smoothstep(0.34, 0.42, gloss), 1.0 - smoothstep(0.25, 0.75, tEw.a));
        diffuseColor.rgb *= mix(vec3(1.0), 1.0 / max(vColor.rgb, vec3(0.03)), own);
        float eLum = smoothstep(0.02, 0.07, dot(tEw.rgb, vec3(0.333)));
        glassM = smoothstep(0.72, 0.84, gloss) * eLum;
        // frosted panes (corridors, bathrooms, stairs): blurred shapes and a ceiling glow at night
        float frostM = smoothstep(0.5, 0.56, gloss) * (1.0 - smoothstep(0.7, 0.74, gloss)) * eLum;
        if (frostM > 0.0) {
          vec2 fc = floor(wCf), fl2 = wCf - fc;
          float blob = smoothstep(0.3, 0.7, vnoise(fl2 * vec2(4.0, 2.5) + fc * 3.7));
          winMul = vec3(mix(1.0, mix(0.22, 0.5, blob) * mix(0.75, 1.15, fl2.y), frostM));
        }
      }
      if (glassM > 0.0) {
        vec2 cell = floor(wCf), loc = wCf - cell;
        paneH = h12(cell + 61.3);
        float det = wDux.x * wDuy.y - wDux.y * wDuy.x;
        vec3 dPdu = (wDpx * wDuy.y - wDpy * wDux.y) / det;
        vec3 dPdv = (wDpy * wDux.x - wDpx * wDuy.x) / det;
        if (dPdv.y < 0.0) { dPdv = -dPdv; loc.y = 1.0 - loc.y; }
        float wU = max(length(dPdu), 0.3), wV = max(length(dPdv), 0.3);
        float office = wGrid.z;
        float dep = wU * mix(0.9, 1.5, h12(cell + 7.7));
        vec3 R = -normalize((vec4(vViewPosition, 0.0) * viewMatrix).xyz);
        // (which way the wall runs is taken from its normal: the measured width then cancels out behind the pane)
        vec3 wNu = normalize(vWNrm), wTv = normalize(vec3(0.0, 1.0, 0.0) - wNu * wNu.y), wTu = cross(wTv, wNu); if (dot(wTu, dPdu) < 0.0) wTu = -wTu;
        vec3 rd = abs(wNu.y) < 0.9 ? vec3(dot(R, wTu) / wU, dot(R, wTv) / wV, -dot(R, wNu) / dep) : vec3(dot(R, dPdu) / (wU * wU), dot(R, dPdv) / (wV * wV), -dot(R, wNu) / dep);
        // far away the room shrinks to a few pixels: fade to its average look
        float cellPx = 1.0 / max(max(length(wDux), length(wDuy)), 1e-5);
        bool frosted = office < 0.5 && h12(cell + 88.8) < 0.1;
        float nearK = frosted ? 0.0 : smoothstep(6.0, 14.0, cellPx) * step(0.02, rd.z) * step(1e-9, abs(det));
        float lit = 1.0, lamp = 0.0, depth = 0.5;
        vec3 alb = vec3(0.6);
        if (nearK > 0.0) {
          rd.x = rd.x >= 0.0 ? max(rd.x, 1e-4) : min(rd.x, -1e-4);
          rd.y = rd.y >= 0.0 ? max(rd.y, 1e-4) : min(rd.y, -1e-4);
          alb = roomView(cell, loc, rd, office, lit, lamp, depth);
        }
        alb = mix(vec3(0.62, 0.6, 0.56), alb, nearK); lit = mix(1.0, lit, nearK); lamp *= nearK; depth = mix(0.45, depth, nearK);
        // curtains and blinds hang right behind the glass
        float hb = h12(cell + 5.5);
        float ck = clamp(drapeCover(cell, loc) * 1.6, 0.0, 1.0);
        vec3 cloth = hb < 0.16 ? vec3(0.8, 0.81, 0.8) : paneH < 0.3 ? vec3(0.86, 0.8, 0.7) : paneH < 0.55 ? vec3(0.9, 0.88, 0.84) : paneH < 0.75 ? vec3(0.7, 0.76, 0.82) : vec3(0.84, 0.7, 0.62);
        float dayL = 1.0 - uNight;
        // daylight comes in through the window: bright near the glass, dim at the back
        vec3 inside = mix(alb * mix(0.06, 0.015, depth), cloth * 0.09, ck);
        if (frosted) inside = vec3(0.07, 0.075, 0.08) * mix(0.75, 1.0, loc.y);
        // most offices keep their lights on during the day
        float offOn = office > 0.5 ? step(h12(cell + 3.1), 0.7) : 0.0;
        roomDay = inside * (0.06 + 0.94 * dayL) + (alb * 0.015 + lamp * 0.03) * offOn * dayL;
        vec3 roomNight = mix(alb * lit * 0.17 + lamp * 0.35, vec3(0.2), ck);
        roomNight *= office > 0.5 ? 0.75 : 1.0;
        roomNight = mix(vec3(0.4), roomNight, nearK);
        if (frosted) roomNight = vec3(0.3) * mix(0.8, 1.15, loc.y);
        winMul = mix(vec3(1.0), roomNight, glassM);
        // glass is not a diffuse surface: keep only a trace of the painted pane
        diffuseColor.rgb *= 1.0 - 0.85 * glassM;
      }
      // --- shop fronts, lobbies, entrances: a room behind the pane (see shopglass.js)
      float shopM = 0.0; vec3 shopE = vec3(0.0);
      if (wGrid.z > 1.5 && wGrid.x < 0.5 && vData.y <= 0.0) {
        shopM = smoothstep(0.88, 0.93, gloss);
        vec3 sN = normalize(vWNrm), sR = normalize(vWPos - cameraPosition);
        vec3 eu = normalize(cross(vec3(0.0, 1.0, 0.0), sN) + vec3(0.0, 0.0, 1e-6));
        float sw = vData.w + 1e-3, fr = fract(sw), sn = sw > 2.5 ? floor(sw) - 2.0 : 2.0;
        bool shopIn = fr > 0.499;                                    // a shop behind a lobby's glass
        float bw = sw > 2.5 ? (fr - (shopIn ? 0.5 : 0.0) - 1e-3) * 16.0 : 2.0;
        float sv = max(fract(vTUv.y), 0.02), hy = max(vWPos.y - (vData.y < -0.5 ? -vData.y - 10.0 : 0.0), 0.02);
        float gh = clamp(hy / sv, 2.6, 7.0);
        vec3 rd = vec3(dot(sR, eu), sR.y, -dot(sR, sN));
        if (shopM > 0.0 && rd.z > 0.01) {
          float kind = wGrid.z, su = vTUv.x * 2.0;
          if (kind == 8.0 || (kind == 5.0 && shopIn)) kind = 2.0;
          float units = kind == 5.0 || kind == 7.0 || kind == 4.0 ? 1.0 : max(1.0, floor(sn / 2.0));
          float uk = clamp(floor(su / 2.0), 0.0, units - 1.0), lo = uk * 2.0, hi = uk > units - 1.5 ? sn : lo + 2.0;
          float W = (hi - lo) * bw, sd = floor(vTUv.y) + uk * 17.3;
          rd.x = rd.x >= 0.0 ? max(rd.x, 1e-4) : min(rd.x, -1e-4);
          rd.y = rd.y >= 0.0 ? max(rd.y, 1e-4) : min(rd.y, -1e-4);
          float px = 0.5 * length(fwidth(vWPos)), sl = 0.0;
          // (from far away a front is a few pixels: just how bright it is on average)
          vec3 room = vec3(0.46, 0.43, 0.38);
          if (px < 0.1) room = mix(shopView(kind, vec3(clamp((su - lo) * bw, 0.01, W - 0.01), sv * gh, 0.0), rd, W, gh * 0.95, sd, px, sl), room, smoothstep(0.06, 0.1, px));
          // the lights are on while the place is open; after hours one is left on at the back
          // (konbini never close, and lobbies and entrance halls are lit all night)
          float open = kind == 4.0 || kind == 5.0 || kind == 7.0 ? 1.0 : step(h12(vec2(sd, 77.0)), uOcc * 1.35);
          float on = mix(1.0, mix(0.09, 1.0, open), uNight);
          shopE = (room * mix(0.4, kind == 4.0 ? 0.72 : 0.5, uNight) + room * sl * 0.9) * on;
        }
        diffuseColor.rgb *= 1.0 - 0.97 * shopM;
      }
      // World-space weathering on every surface: fine grain, grime blotches, rain streaks,
      // rising damp at the foot of walls and large-scale tone drift. It never repeats with
      // the texture layers, so tiled walls and floors stop looking stamped.
      if (vData.y <= 0.0 && uWeathering > 0.0) {
        vec3 n = normalize(vWNrm);
        bool flatS = abs(n.y) > 0.7;
        vec2 tdir = normalize(vec2(-n.z, n.x) + vec2(1e-4, 0.0));
        vec2 tu = flatS ? vWPos.xz : vec2(dot(vWPos.xz, tdir), vWPos.y);
        float dist = distance(vWPos, cameraPosition);
        float k = uWeathering * (1.0 - gloss * 0.8) * ((fl & 8) != 0 ? 0.3 : 1.0) * (1.0 - 0.85 * glassM) * (INSIDE ? 0.4 : 1.0);
        #ifdef USE_COLOR_ALPHA
        // the vertex alpha of a wall says how weathered the building is (1 grimy, 0 freshly painted)
        if (!INSIDE) k *= vColor.a;
        #endif
        vec4 d1 = texture2D(uDetail, tu * 0.59);
        vec4 d2 = texture2D(uDetail, tu * 0.107 + 0.37);
        vec4 d3 = texture2D(uDetail, tu * 0.0175 + 0.71);
        float blot = d2.g * 0.6 + d3.a * 0.4; wornM = d2.g * 0.55 + d1.r * 0.2 + d3.a * 0.25;
        float g1 = 1.0 + (d1.r - 0.5) * 0.34 * k * (1.0 - smoothstep(25.0, 80.0, dist));
        vec3 dirtTint = vec3(0.76, 0.72, 0.64);
        float dirt = smoothstep(0.5, 0.82, blot) * 0.5;
        if (!flatS && !INSIDE) {
          float st = texture2D(uDetail, vec2(tu.x * 0.21, tu.y * 0.045) + 0.13).b;
          dirt += smoothstep(0.55, 0.9, st) * 0.42;
          float edge = 0.3 + 1.0 * d2.g;
          // height above the ground the wall stands on (the lift it got, kept in aData.y)
          float hy = vWPos.y - (vData.y < -0.5 ? -vData.y - 10.0 : 0.0);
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
        damp = smoothstep(0.0, 0.55, uWet);
        float n1 = vnoise(vWPos.xz * 0.19) * 0.55 + vnoise(vWPos.xz * 0.61) * 0.3 + vnoise(vWPos.xz * 2.3) * 0.15;
        // small patches in the low spots, only while it rains and for a while after
        puddle = smoothstep(0.735, 0.79, n1 + 0.06 * uWet) * smoothstep(0.35, 0.85, uWet)${park ? ' * hard' : ''};
        ${park ? 'damp *= 0.35 + 0.65 * hard;' : ''}
        diffuseColor.rgb *= mix(1.0, 0.8, damp) * mix(1.0, 0.82, puddle);
      } else if (uWet > 0.0 && !INSIDE) {
        // rain darkens leaves and gives them a sheen; walls and roofs darken a little,
        // most toward their foot where splash and run-off soak them
        float wv = smoothstep(0.05, 0.6, uWet);
        if ((fl & 16) != 0) { diffuseColor.rgb *= mix(1.0, 0.74, wv); gloss = max(gloss, 0.32 * wv); }
        else if (glassM < 0.5) {
          float foot = 1.0 - smoothstep(0.0, 1.2, vWPos.y - (vData.y < -0.5 ? -vData.y - 10.0 : 0.0));
          diffuseColor.rgb *= mix(1.0, 0.9 - 0.1 * foot, wv);
        }
      }
      if ((fl & 8) != 0) gloss = max(gloss, 0.85);
      // snow lies on what faces up; on the ways it is trodden and driven thin
      if (uSnow > 0.002 && !INSIDE && vData.y <= 0.0 && glassM < 0.5 && shopM < 0.5) {
        float up = smoothstep(0.45, 0.8, normalize(vWNrm).y);
        if (up > 0.0) {
          vec4 s1 = texture2D(uDetail, vWPos.xz * 0.13 + 0.2), s2 = texture2D(uDetail, vWPos.xz * 0.031 + 0.6);
          float way = (fl & 1) != 0 ? hard : 0.0, amt = uSnow * (1.0 - 0.42 * way);
          float sn = up * smoothstep(1.0 - amt * 1.25, 1.18 - amt * 1.05, s1.g * 0.45 + s2.g * 0.35 + 0.22);
          // (the vertex colour is applied after this: taken out of the snow)
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.76, 0.79, 0.84), vec3(0.5, 0.52, 0.55), way * 0.7) * (0.94 + 0.1 * s1.r) / max(vColor.rgb, vec3(0.03)), sn);
          gloss *= 1.0 - sn * 0.7; puddle *= 1.0 - sn;
        }
      }`)
    .replace('#include <roughnessmap_fragment>', `
      float roughnessFactor = mix(roughness, 0.08, gloss);
      // nothing is worn evenly: hands, feet and rain polish some places and dull others
      if (gloss < 0.7) roughnessFactor = clamp(roughnessFactor + (wornM - 0.5) * 0.3 * (1.0 - metalM * 0.3) - metalM * 0.34, 0.1, 1.0);
      if ((fl & 1) != 0) roughnessFactor = max(roughnessFactor, 0.72);   // dry streets are matte
      // (soaked asphalt fills up: smoother, but only the puddles are a mirror)
      roughnessFactor = mix(roughnessFactor, 0.5, damp * 0.75);
      roughnessFactor = mix(roughnessFactor, 0.2, puddle);
      roughnessFactor = mix(roughnessFactor, mix(0.03, 0.2, paneH), glassM);
      roughnessFactor = mix(roughnessFactor, 0.03, shopM);`)
    .replace('#include <metalnessmap_fragment>', `float metalnessFactor = metalM * (1.0 - glassM) * (1.0 - shopM);`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      ${park ? '' : `// the relief of joints, boards and stones: what is darker in the picture lies deeper
      { float dz = distance(vWPos, cameraPosition), dep = uFine * uSurf[int(vData.x + 0.5)].y * (1.0 - smoothstep(14.0, 28.0, dz)) * (1.0 - glassM) * (1.0 - shopM) * (1.0 - puddle);
        if (dep > 0.0003 && vData.y <= 0.0) {
          const vec3 LU = vec3(0.3, 0.55, 0.15); vec2 gx = dFdx(vTUv), gy = dFdy(vTUv), sz = vec2(textureSize(uAlbedoArr, 0).xy); float lv = max(0.0, 0.5 * log2(max(dot(gx * sz, gx * sz), dot(gy * sz, gy * sz))) - 0.6);
          // three plain samples of one blur level: steady, and far cheaper than the slanted ones the colour needs
          float h0 = dot(textureLod(uAlbedoArr, vec3(vTUv, vData.x), lv).rgb, LU);
          vec2 dh = (vec2(dot(textureLod(uAlbedoArr, vec3(vTUv + gx, vData.x), lv).rgb, LU), dot(textureLod(uAlbedoArr, vec3(vTUv + gy, vData.x), lv).rgb, LU)) - h0) * dep * 2.4;
          vec3 wn = normalize(vWNrm), r1 = cross(wDpy, wn), r2 = cross(wn, wDpx); float dt = dot(wDpx, r1); vec3 gr = (dt < 0.0 ? -1.0 : 1.0) * (dh.x * r1 + dh.y * r2);
          float ad = abs(dt), glen = length(gr); gr *= min(1.0, 0.9 * ad / max(glen, 1e-9)); normal = normalize(normal - mat3(viewMatrix) * (gr / max(ad, 1e-9)));
        } }`}
      // panes are never perfectly flat or aligned: each catches the sky a little differently
      if (glassM > 0.0) {
        vec2 tilt = vec2(h12(floor(wCf) + 13.1), h12(floor(wCf) + 29.7)) - 0.5;
        normal = normalize(normal + vec3(tilt * 0.14, 0.0) * glassM);
      }`)
    .replace('#include <emissivemap_fragment>', `
      if (!INSIDE) diffuseColor.rgb = percBuild(diffuseColor.rgb, vWPos);
      {
        float selfE = vData.y;
        if (selfE > 0.0) {
          bool always = (fl & 4) != 0;
          float on = always || INSIDE ? 1.0 : smoothstep(vData.w, vData.w + 0.06, uLamps);
          float dim = INSIDE ? 1.0 : always ? mix(0.35, 1.0, uNight) : mix(0.15, 1.0, uNight);
          totalEmissiveRadiance = diffuseColor.rgb * selfE * on * dim;
        } else if (INSIDE) {
          totalEmissiveRadiance = vec3(0.0);
        } else {
          totalEmissiveRadiance = windowLight(tEw, vData.w * uOcc, int(vData.x + 0.5)) * winMul * uNight * 1.6
            + roomDay * glassM;
          totalEmissiveRadiance = mix(totalEmissiveRadiance, shopE, shopM);
        }
        if (!INSIDE) totalEmissiveRadiance = percLight(totalEmissiveRadiance, vWPos);
      }`)
    .replace('#include <opaque_fragment>', `
      if ((fl & 1) != 0 && uReflOn > 0.5 && damp > 0.001) {
        vec2 rip = vec2(vnoise(vWPos.xz * 3.1 + uTime * 0.7 * uRain), vnoise(vWPos.zx * 2.7 - uTime * 0.6 * uRain)) - 0.5;
        vec4 rc = vReflCoord;
        vec2 rq = rc.xy / rc.w + rip * (0.012 + 0.035 * uRain) * puddle; vec3 refl = vec3(0.0);
        if (puddle > 0.01) refl = texture2D(uRefl, rq).rgb;
        // between the puddles the rough stones draw every light out into a long soft streak
        if (puddle < 0.99) { vec3 st = vec3(0.0); for (int i = 0; i < 5; i++) st += min(texture2D(uRefl, rq + vec2(0.0, (float(i) - 1.6) * 0.05), 3.9).rgb, vec3(3.0)); refl = mix(st * 0.2, refl, puddle); }
        float ndv = clamp(dot(normal, geometryViewDir), 0.0, 1.0);
        float fres = 0.02 + 0.98 * pow(1.0 - ndv, 5.0);
        float k = (damp * 0.13 * (1.0 - puddle) + puddle * 0.5 * mix(0.6, 1.0, uNight)) * mix(0.35, 1.0, fres) * (1.0 + uPRefl);
        outgoingLight = outgoingLight * (1.0 - k * 0.6) + refl * k;
      }
      // glass: stronger sky reflection than a plain dielectric (dark rooms behind the panes)
      if (glassM > 0.0) {
        float gv = clamp(dot(geometryNormal, geometryViewDir), 0.0, 1.0);
        float gf = mix(0.2, 0.1, uNight) + 0.8 * pow(1.0 - gv, 4.0);
        #ifndef INTERIOR
          vec3 gR = normalize((vec4(reflect(-geometryViewDir, normal), 0.0) * viewMatrix).xyz);
          vec3 gM = skyline(vWPos + normalize(vWNrm) * 0.8, gR, clOpen * mix(1.0, 1.25, paneH), clAmb);
          outgoingLight = outgoingLight * (1.0 - gf * 0.6 * glassM) + gM * gf * glassM;
        #endif
      }
      if (shopM > 0.0) {
        float gv = clamp(dot(geometryNormal, geometryViewDir), 0.0, 1.0);
        float gf = 0.05 + 0.75 * pow(1.0 - gv, 4.0);
        #ifndef INTERIOR
          vec3 gR = normalize((vec4(reflect(-geometryViewDir, normal), 0.0) * viewMatrix).xyz);
          outgoingLight = outgoingLight * (1.0 - gf * shopM) + skyline(vWPos + normalize(vWNrm) * 0.8, gR, clOpen, clAmb) * gf * shopM;
        #endif
      }
      #include <opaque_fragment>
      #if defined( OPAQUE ) && defined( STANDARD )
        // (what a pane mirrors and the room behind it are not in the shade of the window frame)
        gl_FragColor.a *= 1.0 - 0.8 * max(glassM, shopM);
      #endif`);
}

export function makeCityMaterial(detail = false, opts = {}) {
  if (opts.interior) return makeInteriorMaterial();
  const m = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 1.0,
    side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
  });
  m.defines = detail ? { DETAIL: 1 } : {};
  if (opts.close) m.defines.CLOSE = 1;
  if (opts.park) m.userData.park = opts.park;
  m.onBeforeCompile = (s) => { cityCompile(s, m); outdoorLighting(s); };
  m.customProgramCacheKey = () => 'city' + (detail ? 'D' : 'S') + (opts.doubleSide ? '2' : '1') + (opts.close ? 'C' : '') + (opts.park ? 'P' : '');
  return m;
}

// Inside buildings: the city shader without weather, window rooms or sky light (see
// interiorLighting). aData.w of a non-glowing vertex is its ambient level (1 = normal).
export function makeInteriorMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0.0, envMapIntensity: 1.0 });
  m.defines = { INTERIOR: 1 };
  m.onBeforeCompile = (s) => { cityCompile(s, m); interiorLighting(s, 'max(vData.w, 0.0)', 'vWNrm'); };
  m.customProgramCacheKey = () => 'cityIN';
  return m;
}

// Signs: atlas texture, emissive at night
export function makeSignMaterial(atlas, detail = false, interior = false) {
  const m = new THREE.MeshStandardMaterial({
    map: atlas, vertexColors: true, roughness: 0.55, metalness: 0, alphaTest: 0.5, side: THREE.FrontSide,
  });
  m.defines = detail ? { DETAIL: 1 } : {};
  if (interior) m.defines.INTERIOR = 1;
  // the player's own shop signs, a second sheet: its places have u from 2 up (ownsigns.js)
  const mine = atlas.userData.mine || null;
  // and the page of the adverts: u from 4 up (ads.js)
  const ads = atlas.userData.ads || null;
  m.onBeforeCompile = (shader) => {
    for (const k in U) shader.uniforms[k] = U[k];
    if (mine) shader.uniforms.uMine = { value: mine };
    if (ads) shader.uniforms.uAds = { value: ads };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aData; varying vec4 vData; varying vec3 vWPos; uniform float uTime; uniform float uWind;
        ${GLSL_WIND}
        ${GLSL_PERC_V}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        if (aData.z > 4095.5) transformed += windFlex(position, objectNormal, int(aData.z + 0.5), uTime, uWind);`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vData = aData; vData.z = float(int(aData.z + 0.5) & 4095); vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vWNrmI = mat3(modelMatrix) * objectNormal;
        if (uPBreath > 0.0005) { mvPosition.xyz += mat3(viewMatrix) * percBreath(vWPos); gl_Position = projectionMatrix * mvPosition; }`)
      .replace('#include <common>', `#include <common>
        varying vec3 vWNrmI;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uNight; uniform float uLamps; uniform float uTime; uniform float uFadeFar; uniform float uSignBoost;
        uniform vec3 uInAmb; varying vec3 vWNrmI;${mine ? ' uniform sampler2D uMine;' : ''}${ads ? ' uniform sampler2D uAds;' : ''}
        varying vec4 vData; varying vec3 vWPos;
        ${GLSL_UTIL}
        ${GLSL_PERC_F}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        int fl = int(vData.z + 0.5);
        ${detail ? `{
          float dd = distance(vWPos.xz, cameraPosition.xz);
          float fade = smoothstep(uFadeFar - 40.0, uFadeFar, dd);
          if (fade > 0.0 && h12(gl_FragCoord.xy) < fade) discard;
        }` : ''}
        // the letters: seen small, their strokes fade into the clear ground of the smaller mip
        // levels; what is left of them is made up for, or thin strokes would drop out
        if (vMapUv.y < ${(atlas.userData.glyphV || 0).toFixed(6)} && vMapUv.x < 1.5) {
          vec2 ts = vec2(textureSize(map, 0)), gx = dFdx(vMapUv) * ts, gy = dFdy(vMapUv) * ts;
          float la = dot(gx, gx), lb = dot(gy, gy), mip = 0.5 * log2(max(max(min(la, lb), max(la, lb) / 64.0), 1.0));
          diffuseColor.a = min(1.0, diffuseColor.a * (1.0 + 0.55 * min(mip, 3.2)));
        }
        ${mine || ads ? 'vec2 sX = dFdx(vMapUv), sY = dFdy(vMapUv);' : ''}
        ${mine ? `if (vMapUv.x > 1.5 && vMapUv.x < 3.5) diffuseColor = vec4(diffuse, opacity) * textureGrad(uMine, vMapUv - vec2(2.0, 0.0), sX, sY);` : ''}
        ${ads ? `if (vMapUv.x > 3.5) diffuseColor = vec4(diffuse, opacity) * textureGrad(uAds, vMapUv - vec2(4.0, 0.0), sX, sY);` : ''}`)
      .replace('#include <emissivemap_fragment>', `
        {
          bool always = (fl & 4) != 0;
          float on = always ? 1.0 : smoothstep(vData.w, vData.w + 0.06, uLamps);
          // occasional neon flicker
          float fk = 1.0;
          if (vData.y > 2.5) { float t = floor(uTime * 12.0 + vWPos.x * 3.0); fk = h12(vec2(t, vWPos.z)) > 0.985 ? 0.25 : 1.0; }
          float dim = always ? mix(0.4, 1.0, uNight) : mix(0.08, 1.0, uNight);
          #ifdef INTERIOR
            on = 1.0; dim = 0.8; fk = 1.0;
          #endif
          totalEmissiveRadiance = diffuseColor.rgb * max(vData.y, 0.0) * on * dim * fk * uSignBoost;
          #ifndef INTERIOR
            totalEmissiveRadiance = percLight(totalEmissiveRadiance, vWPos);
          #endif
        }`);
    if (interior) interiorLighting(shader, '1.0', 'vWNrmI'); else outdoorLighting(shader);
  };
  m.customProgramCacheKey = () => 'sign' + (detail ? 'D' : 'S') + (interior ? 'I' : '') + (mine ? 'M' : '') + (ads ? 'A' : '');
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
      uniform float uLamps; uniform float uNight; uniform float uWet; uniform float uTime; uniform float uPHalo;
      ${GLSL_PERC_V}
      ${GLSL_PERC_F}
      void main() {
        vUv = uv;
        vec3 gw = (modelMatrix * vec4(position, 1.0)).xyz;
        vCol = percLight(color, gw);
        float kind = aGlow.z;
        bool halo = abs(kind - 1.0) < 0.5 || abs(kind - 3.0) < 0.5;
        bool always = kind > 1.5;
        vKind = halo ? 1.0 : kind > 3.5 ? 2.0 : 0.0;
        float on = always ? 1.0 : smoothstep(aGlow.y, aGlow.y + 0.06, uLamps);
        // (light pools ignore the ground colour, so they are kept well below the lamp itself;
        // nothing glows in daylight)
        vI = aGlow.x * on * uNight;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        if (uPBreath > 0.0005) mv.xyz += mat3(viewMatrix) * percBreath(gw);
        if (halo) {
          // (right before the eyes there is no halo: it would be a fog over the whole picture)
          vI *= smoothstep(1.2, 3.4, length(mv.xyz) / max(aGlow.w, 0.05));
          mv.xy += (uv * 2.0 - 1.0) * aGlow.w * uPHalo;
          mv.z += aGlow.w * 0.5;
        } else {
          vI *= 0.13 * (1.0 + uWet * 0.25);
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
        // (kind 4: the floor lighting of a car, a soft-edged oblong as bright at the sills as in
        // the middle)
        if (vKind > 1.5) { vec2 q = p * p; r2 = dot(q, q); }
        if (r2 > 1.0) discard;
        float a = vKind > 1.5 ? (1.0 - r2) * (1.0 - r2) : vKind > 0.5 ? pow(1.0 - r2, 2.2) * 0.9 : (1.0 - r2) * (1.0 - r2) * (0.6 + 0.4 * exp(-r2 * 6.0));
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
      uniform float uTime;
      ${GLSL_PERC_V}
      void main() {
        vUv = uv; vK = aData.w; vTint = color.rgb;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        wp.xyz += percBreath(wp.xyz);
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
export function makeDecalMaterial(atlas, interior = false) {
  const m = new THREE.MeshStandardMaterial({
    map: atlas, vertexColors: true, roughness: 0.8, metalness: 0, alphaTest: 0.5,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
  });
  if (interior) m.defines = { INTERIOR: 1 };
  m.onBeforeCompile = (shader) => {
    for (const k in U) shader.uniforms[k] = U[k];
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aData; varying vec4 vData; varying vec3 vWPos; uniform float uTime; uniform float uWind;
        ${GLSL_WIND}
        ${GLSL_PERC_V}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        if (aData.z > 4095.5) transformed += windFlex(position, objectNormal, int(aData.z + 0.5), uTime, uWind);
        else if ((int(aData.z + 0.5) & 16) != 0) {
          // hanging vines and weeds move in the wind
          float sw = sin(uTime * 1.7 + position.x * 0.6 + position.z * 0.45) + 0.5 * sin(uTime * 2.9 + position.z * 0.9);
          transformed.x += sw * 0.05 * (0.4 + uWind);
          transformed.z += cos(uTime * 1.4 + position.x * 0.5) * 0.035 * (0.4 + uWind);
        }`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vData = aData; vData.z = float(int(aData.z + 0.5) & 4095); vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vWNrmI = mat3(modelMatrix) * objectNormal;
        if (uPBreath > 0.0005) { mvPosition.xyz += mat3(viewMatrix) * percBreath(vWPos); gl_Position = projectionMatrix * mvPosition; }`)
      .replace('#include <common>', `#include <common>
        varying vec3 vWNrmI;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uFadeClose; uniform float uWet; uniform vec3 uInAmb; varying vec3 vWNrmI;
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
        if ((int(vData.z + 0.5) & 1) != 0) { float dmp = smoothstep(0.0, 0.55, uWet); roughnessFactor = mix(max(roughness, 0.72), 0.62, dmp * 0.6); diffuseColor.rgb *= mix(1.0, 0.8, dmp); }`);
    if (interior) interiorLighting(shader, '1.0', 'vWNrmI'); else outdoorLighting(shader);
  };
  m.customProgramCacheKey = () => 'decal' + (interior ? 'I' : '');
  return m;
}

// ---------------------------------------------------------------- the people in the streets
// Every person is a set of instances (body, clothes, hair, things in the hand) on one row of a
// bone texture; their pictures are layers of one texture array (src/world/npc/closet.js).
// iA: bone row, layer (-1: none, plain colour), place in the layer (0 whole, 1-4 a quarter),
//     bit mask of the parts left out
// iB: colour 1, colour 2 (0xRRGGBB), bits (1 woman's build, 2 drawn in, 4 indoors, 8.. kind:
//     0 cloth, 1 skin, 2 hair, 3 prop, 256 a face that moves), gloss (cloth) or the face's layer
// a face that moves: colour 2 holds how far the lids are shut and the mouth is open; its second set
//     of points is the way the lids go, its second normals the way the jaw goes
//     hair close by: the first row of its chains in uStr (strands.js), -1 where it has none
export const CROWD = { uBones: { value: null }, uPics: { value: null }, uStr: { value: null } };
const CROWD_V = /* glsl */`
  uniform highp sampler2D uBones;
  attribute vec3 position2; attribute vec3 normal2; attribute vec4 aSi; attribute vec4 aSw; attribute vec4 aX;
  attribute vec4 iA; attribute vec4 iB;
  varying vec2 vPu; varying float vAo; varying float vHd; flat varying vec4 vPl; flat varying vec3 vPt;
  mat4 crowdBone(int row, int b) {
    vec4 r0 = texelFetch(uBones, ivec2(b * 3, row), 0), r1 = texelFetch(uBones, ivec2(b * 3 + 1, row), 0), r2 = texelFetch(uBones, ivec2(b * 3 + 2, row), 0);
    return mat4(vec4(r0.x, r1.x, r2.x, 0.0), vec4(r0.y, r1.y, r2.y, 0.0), vec4(r0.z, r1.z, r2.z, 0.0), vec4(r0.w, r1.w, r2.w, 1.0));
  }`;
const CROWD_MAIN = /* glsl */`
  int cB = int(iB.z + 0.5), cPart = int(aX.y + 0.5), cRow = int(iA.x + 0.5);
  float cW = float(cB & 1);
  mat4 cM = crowdBone(cRow, int(aSi.x + 0.5)) * aSw.x;
  if (aSw.y > 0.0) cM += crowdBone(cRow, int(aSi.y + 0.5)) * aSw.y;
  if (aSw.z > 0.0) cM += crowdBone(cRow, int(aSi.z + 0.5)) * aSw.z;
  if (aSw.w > 0.0) cM += crowdBone(cRow, int(aSi.w + 0.5)) * aSw.w;
  vec3 cN = mix(normal, normal2, cW), cP = mix(position, position2, cW);
  if ((cB & 256) != 0) { cN = normal; cP = position + position2 * (mod(iB.y, 64.0) / 63.0) + normal2 * (floor(iB.y / 64.0) / 63.0); }
  if ((cB & 2) != 0) cP -= cN * mix(aX.z, aX.w, cW);
  //HAIR
  cP = (cM * vec4(cP, 1.0)).xyz;
  // a part that is left out shrinks to a point, below the ground
  if (((int(iA.w + 0.5) >> cPart) & 1) != 0) { vec4 h = texelFetch(uBones, ivec2(1, cRow), 0); cP = vec3(texelFetch(uBones, ivec2(0, cRow), 0).w, h.w - 3.0, texelFetch(uBones, ivec2(2, cRow), 0).w); }
  {
    float ly = iA.y, ce = iA.z; int kd = (cB >> 3) & 3;
    if (kd == 1 && (cPart == 0 || (cPart == 1 && (cB & 256) != 0))) { ly = iB.w; ce = 0.0; }
    vPu = uv; vAo = aX.x; vHd = kd == 2 ? min(1.0, mix(aX.z, aX.w, cW)) : 1.0; vPl = vec4(ly, ce, float(kd), float((cB >> 2) & 1)); vPt = vec3(iB.xy, iB.w);
  }`;
// the picture's colour at a place: quarters keep half a texel to themselves
const CROWD_F = /* glsl */`
  uniform sampler2DArray uPics;
  varying vec2 vPu; varying float vAo; varying float vHd; flat varying vec4 vPl; flat varying vec3 vPt;
  // hair: cards cut out softly, less of them where the hair is thin
  float hairCut(float a) {
    vec2 hq = vec2(textureSize(uPics, 0).xy) * vPu; float hm = max(0.0, 0.5 * log2(max(dot(dFdx(hq), dFdx(hq)), dot(dFdy(hq), dFdy(hq)))));
    return (a - (1.0 - vHd) * 0.5) * (1.0 + 0.22 * hm);
  }
  vec3 crowdCol(float f) { return vec3(floor(f / 65536.0), mod(floor(f / 256.0), 256.0), mod(f, 256.0)) / 255.0; }
  vec4 crowdPic() {
    if (vPl.x < -0.5) return vec4(1.0);
    vec2 u = vPu;
    if (vPl.y > 0.5) { float q = vPl.y - 1.0; u = (clamp(u, 0.006, 0.994) + vec2(mod(q, 2.0), floor(q * 0.5))) * 0.5; }
    return texture(uPics, vec3(u, vPl.x));
  }`;
function crowdVertex(s, lit, hair) {
  const MAIN = hair ? CROWD_MAIN.replace('//HAIR', 'strFollow(iB.w, cP, cN);') : CROWD_MAIN; s = s.replace('#include <common>', '#include <common>\n' + CROWD_V + (hair ? FOLLOW : ''));
  if (lit) return s.replace('#include <common>\n', '#include <common>\n uniform vec4 uAir;\n' + BLOW).replace('#include <beginnormal_vertex>', MAIN + '\n vec3 objectNormal = mat3(cM) * cN;\n if (((cB >> 3) & 3) == 2 && (cB & 4) == 0 && iB.w < -0.5) cP += hairBlow(max(0.0, mix(aX.z, aX.w, cW) - 1.0), normalize(objectNormal), uAir.xyz, uAir.w);').replace('#include <begin_vertex>', 'vec3 transformed = cP;');
  return s.replace('#include <begin_vertex>', MAIN + '\n vec3 transformed = cP;');
}
// hair: the cards of hair have soft edges and a light of their own (skinlight.js)
export function makeCrowdMaterial(hair = false) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, side: THREE.DoubleSide, ...(hair ? { alphaTest: 0.5 } : {}) }); if (hair) softEdges(m);
  m.onBeforeCompile = (s) => {
    for (const k in U) s.uniforms[k] = U[k];
    Object.assign(s.uniforms, CROWD);
    s.vertexShader = crowdVertex(s.vertexShader, true, hair)
      .replace('#include <common>', `#include <common>\n uniform float uTime; varying vec3 vWPos; varying vec3 vWNrmI;\n${GLSL_PERC_V}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vWPos = transformed; vWNrmI = objectNormal;
        if (uPBreath > 0.0005) { mvPosition.xyz += mat3(viewMatrix) * percBreath(vWPos); gl_Position = projectionMatrix * mvPosition; }
        // (what is worn underneath counts as a little further away: it does not look through)
        // (nor does the neck of a head close by look through a collar; the body's own neck only fills what that one leaves open)
        bool cNk = int(aX.y + 0.5) == 1;
        if ((cB & 2) != 0 || ((cB & 256) != 0 && cNk)) { vec4 bk = projectionMatrix * vec4(mvPosition.xy, mvPosition.z - ((cB & 8) != 0 ? 0.012 : 0.008) * ((cB & 256) != 0 ? smoothstep(1.5, 1.475, position.y) : 1.0) - ((cB & 512) != 0 && cNk ? 0.007 * smoothstep(1.46, 1.49, position.y) : 0.0), 1.0); gl_Position.z = bk.z / bk.w * gl_Position.w; }`);
    s.fragmentShader = (hair ? hairLight(s.fragmentShader, '1.0').replace(/vMapUv/g, 'vPu').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal); hairT = strandDir(normal); hairC = diffuseColor.rgb;') : skinLight(s.fragmentShader, 'gSkin'))
      .replace('#include <common>', `#include <common>
        uniform float uNight; uniform float uWet; uniform float uTime; uniform vec3 uInAmb; varying vec3 vWPos; varying vec3 vWNrmI; float gSkin = 0.0;
        ${CROWD_F}
        ${GLSL_PERC_F}`)
      .replace('#include <map_fragment>', `
        vec4 cT = crowdPic(); int cK = int(vPl.z + 0.5); bool cIn = vPl.w > 0.5; float cGlow = 0.0, cRough = 0.9, cMetal = 0.0;
        if (cK == 0) {
          if (cT.a < 0.5) discard;
          diffuseColor.rgb = vPl.x < -0.5 ? pow(crowdCol(vPt.x), vec3(2.2)) : cT.rgb;
          cRough = 0.95 - 0.6 * vPt.z;
          // chains, studs and buckles: marked by the alpha of the picture (paint.js)
          cMetal = smoothstep(0.62, 0.7, cT.a) * smoothstep(0.94, 0.88, cT.a); cRough = mix(cRough, 0.3, cMetal);
        } else if (cK == 1) {
          diffuseColor.rgb = vPl.x < -0.5 ? pow(vec3(0.886, 0.729, 0.643), vec3(2.2)) : cT.rgb;
          diffuseColor.rgb *= mix(vec3(1.0), pow(crowdCol(vPt.x) * 1.25, vec3(2.2)), vPl.x < -0.5 ? 1.0 : cT.a);
          cRough = 0.62;
        } else if (cK == 2) {
          diffuseColor.a = vPl.x < -0.5 ? 1.0 : hairCut(cT.a);
          diffuseColor.rgb = (vPl.x < -0.5 ? 0.4 : min(1.6, cT.r * 3.4)) * mix(pow(crowdCol(vPt.x), vec3(2.2)), pow(crowdCol(vPt.y), vec3(2.2)), smoothstep(0.1, 0.5, cT.g));
          cRough = 0.75;
        } else {
          int rg = int(vPu.x);
          diffuseColor.rgb = rg == 0 ? pow(crowdCol(vPt.x), vec3(2.2)) : rg == 1 ? pow(crowdCol(vPt.y), vec3(2.2)) : rg == 2 ? vec3(0.012) : rg == 3 ? vec3(0.42, 0.43, 0.45) : rg == 4 ? vec3(0.72, 0.7, 0.66) : vec3(0.45, 0.62, 0.85);
          cRough = rg == 3 ? 0.35 : rg == 2 ? 0.4 : 0.75; cGlow = rg == 5 ? 0.9 : 0.0;
        }
        if (!gl_FrontFacing && cK != 2) diffuseColor.rgb *= 0.5;
        gSkin = cK == 1 ? 1.0 : 0.0;
        diffuseColor.rgb *= cK == 1 ? pow(vec3(vAo), vec3(0.55, 1.05, 1.2)) : vec3(vAo);
        if (!cIn && uWet > 0.0) { float w = smoothstep(0.05, 0.6, uWet) * (0.35 + 0.65 * clamp(vWNrmI.y, 0.0, 1.0)); if (cK == 0 || cK == 2) diffuseColor.rgb *= 1.0 - 0.28 * w; cRough = mix(cRough, 0.5, w * 0.6); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = cRough;')
      .replace('#include <opaque_fragment>', hair ? '#include <opaque_fragment>' : NO_EDGE)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = cMetal * 0.6;')
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance = diffuseColor.rgb * cGlow;
        // at night a lit street throws light back from all sides: without it dark clothes are a hole in the picture
        if (!cIn && uNight > 0.0) { float edge = 1.0 - saturate(dot(normal, normalize(vViewPosition))); totalEmissiveRadiance += uNight * (diffuseColor.rgb * 0.17 + vec3(0.0085, 0.0078, 0.0115) * (0.5 + 2.4 * edge * edge)); }`)
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );',
        'getDirectionalLightInfo( directionalLight, directLight ); if ( cIn ) directLight.color = vec3( 0.0 );').replace(PL_INFO, PL_INFO + ' if ( ( pointLight.decay > 2.001 ) != cIn ) directLight.color = vec3( 0.0 );'))
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        if (cIn) {
          irradiance = uInAmb * (0.74 + 0.26 * normalize(vWNrmI).y) * PI;
          #if defined( USE_ENVMAP )
            iblIrradiance = vec3(0.0);
            radiance *= 0.14;
          #endif
        }`);
  };
  m.customProgramCacheKey = () => (hair ? 'crowdHair' : 'crowd');
  return m;
}
export function makeCrowdDepth(hair = false) {
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  d.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, CROWD);
    s.vertexShader = crowdVertex(s.vertexShader, false, hair);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + CROWD_F).replace('#include <map_fragment>', 'if (vPl.z != 1.0 && vPl.z < 2.5) { float cA = crowdPic().a; if ((vPl.z == 2.0 && vPl.x > -0.5 ? hairCut(cA) : cA) < 0.5) discard; }');
  };
  d.customProgramCacheKey = () => (hair ? 'crowdHairDepth' : 'crowdDepth');
  return d;
}
