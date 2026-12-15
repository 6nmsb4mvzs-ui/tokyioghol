// Drawing the people: every mesh of the catalogue (body.js) is one instanced mesh holding the
// people who wear it this frame. A person's bones (18 affine matrices, world space) go in one
// row of a float texture; each instance carries that row and its colours, and the vertex shader
// blends the two bones a vertex hangs on. The material is the city's (lit by the street lamps,
// the sky, the fog, wet in the rain), so the people sit in the scene like everything else;
// a fabric pattern (stripes, checks, plaid, dots, camo, a chest print, denim, knit, ...) is
// drawn on colour region A from the rest-pose position.
import * as THREE from 'three';
import { makeCityMaterial } from '../../gfx/materials.js';
import { LAYER_REFLECT } from '../visibility.js';
import { NB, buildCatalogue } from './body.js';

const BONES_U = { value: null };

const DECL = `
  uniform highp sampler2D uBones;
  attribute vec4 aSk;
  attribute vec4 aI0;
  attribute vec4 aI1;
  mat4 npcBone(int row, int b) {
    vec4 r0 = texelFetch(uBones, ivec2(b * 3, row), 0);
    vec4 r1 = texelFetch(uBones, ivec2(b * 3 + 1, row), 0);
    vec4 r2 = texelFetch(uBones, ivec2(b * 3 + 2, row), 0);
    return mat4(vec4(r0.x, r1.x, r2.x, 0.0), vec4(r0.y, r1.y, r2.y, 0.0), vec4(r0.z, r1.z, r2.z, 0.0), vec4(r0.w, r1.w, r2.w, 1.0));
  }`;
const SKINBASE = `
  int npcRow = int(aI0.x + 0.5);
  mat4 npcM = npcBone(npcRow, int(aSk.x + 0.5)) * aSk.z + npcBone(npcRow, int(aSk.y + 0.5)) * (1.0 - aSk.z);`;
const SKINNORMAL = 'objectNormal = mat3(npcM) * objectNormal;';
const SKINPOS = 'transformed = (npcM * vec4(transformed, 1.0)).xyz;';

const FRAG_DECL = `
  varying vec3 vNpcP; varying vec3 vNpcB; flat varying float vNpcPat; flat varying float vNpcPS;
  float npcHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float npcNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(npcHash(i), npcHash(i + vec2(1.0, 0.0)), f.x), mix(npcHash(i + vec2(0.0, 1.0)), npcHash(i + vec2(1.0, 1.0)), f.x), f.y); }
  // round the nearest limb or the torso: (arc length, angle from the front)
  vec2 npcAround(vec3 p) {
    float ax = p.y < 0.9 ? sign(p.x) * 0.093 : (abs(p.x) > 0.17 && p.y < 1.42 ? sign(p.x) * 0.205 : 0.0);
    float r = ax == 0.0 ? 0.15 : (p.y < 0.9 ? 0.07 : 0.05);
    float a = atan(p.x - ax, p.z);
    return vec2(a * r, a);
  }
  // x: how much of colour B, y: a brightness factor
  vec2 npcPattern(int k, vec3 p, float s) {
    vec2 ar = npcAround(p);
    float u = ar.x, v = p.y;
    if (k == 1) return vec2(step(0.5, fract(v * 9.0 * s)), 1.0);
    if (k == 2) return vec2(step(0.84, fract(u * 26.0 * s)), 1.0);
    if (k == 3) { float a = step(0.5, fract(v * 10.0 * s)), b = step(0.5, fract(u * 10.0 * s)); return vec2((a + b) * 0.5, 1.0); }
    if (k == 4) {
      float a = step(0.62, fract(v * 6.0 * s)), b = step(0.62, fract(u * 6.0 * s));
      float l = max(step(0.93, fract(v * 6.0 * s + 0.3)), step(0.93, fract(u * 6.0 * s + 0.3)));
      return vec2(max(a, b) * 0.65 + a * b * 0.35, 1.0 - l * 0.45);
    }
    if (k == 5) { vec2 q = fract(vec2(u, v) * 14.0 * s) - 0.5; return vec2(step(length(q), 0.2), 1.0); }
    if (k == 6) { float n = npcNoise(vec2(u, v) * 9.0 * s) + 0.5 * npcNoise(vec2(u, v) * 21.0 * s); return vec2(step(0.8, n), 1.0 - step(1.08, n) * 0.4); }
    if (k == 7) {
      float m = step(0.0, p.z) * step(abs(p.x), 0.07) * step(1.14, p.y) * step(p.y, 1.31);
      float inner = step(0.5, npcNoise(vec2(p.x, p.y) * 38.0 + s * 7.0));
      float ring = step(abs(length(vec2(p.x, p.y - 1.225)) - 0.05), 0.008);
      return vec2(m * clamp(0.45 + 0.55 * inner * step(s, 1.5) + ring * step(1.5, s), 0.0, 1.0), 1.0);
    }
    if (k == 8) { float t = npcNoise(vec2(u * 240.0 + v * 240.0, v * 24.0)); return vec2(0.0, 0.9 + 0.14 * t - 0.06 * npcNoise(vec2(u, v) * 5.0)); }
    if (k == 9) return vec2(0.0, 0.86 + 0.14 * smoothstep(0.15, 0.85, abs(fract(u * 60.0) * 2.0 - 1.0)));
    if (k == 10) return vec2(step(1.16, p.y) * step(p.y, 1.47), 1.0);
    if (k == 11) { float side = abs(abs(ar.y) - 1.5708); return vec2(step(side, 0.17) * step(0.0, ar.y * sign(p.x == 0.0 ? 1.0 : p.x)) , 1.0); }
    if (k == 12) { float n = npcNoise(vec2(u, v) * 4.0 * s); return vec2(smoothstep(0.25, 0.75, sin(n * 9.0 + v * 5.0) * 0.5 + 0.5), 1.0); }
    if (k == 13) { float n = npcNoise(vec2(u * 30.0, v * 30.0)); return vec2(0.0, 0.9 + 0.12 * n); }
    return vec2(0.0, 1.0);
  }`;

function patchVertex(s) {
  return s.replace('#include <common>', '#include <common>\n' + DECL)
    .replace('#include <skinbase_vertex>', SKINBASE)
    .replace('#include <skinnormal_vertex>', SKINNORMAL)
    .replace('#include <skinning_vertex>', SKINPOS);
}
const cols = 'vec3 npcCol(float f) { vec3 c = vec3(floor(f / 65536.0), mod(floor(f / 256.0), 256.0), mod(f, 256.0)) / 255.0; return pow(c, vec3(2.2)); }';

let MAT = null, DEPTH = null;
function npcMaterial() {
  if (MAT) return MAT;
  const m = makeCityMaterial(false);
  const ob = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    ob(s, r);
    s.uniforms.uWeathering = { value: 0 };
    s.uniforms.uBones = BONES_U;
    s.vertexShader = patchVertex(s.vertexShader)
      .replace('#include <common>', `#include <common>
        varying vec3 vNpcP; varying vec3 vNpcB; flat varying float vNpcPat; flat varying float vNpcPS;
        ${cols}`)
      .replace('#include <color_vertex>', `#include <color_vertex>
        {
          int reg = int(uv.x + 0.5);
          vec3 cA = npcCol(aI0.y), cB = npcCol(aI0.z), cC = npcCol(aI0.w);
          vec3 cc = reg == 0 ? npcCol(aI1.y) : reg == 1 ? cA : reg == 2 ? cB : reg == 3 ? cC : reg == 4 ? npcCol(aI1.z) : vec3(1.0);
          vNpcB = vColor.rgb * cB;
          vNpcPat = reg == 1 ? aI1.x : 0.0;
          vNpcPS = aI1.w;
          vNpcP = position;
          vColor.rgb *= cc;
        }`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + FRAG_DECL)
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vNpcPat > 0.5) {
          vec2 pm = npcPattern(int(vNpcPat + 0.5), vNpcP, vNpcPS);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb / max(vColor.rgb, vec3(0.002)) * vNpcB, pm.x) * pm.y;
        }`);
  };
  m.customProgramCacheKey = () => key + 'npc';
  MAT = m;
  return m;
}
function npcDepth() {
  if (DEPTH) return DEPTH;
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  d.onBeforeCompile = (s) => { s.uniforms.uBones = BONES_U; s.vertexShader = patchVertex(s.vertexShader); };
  d.customProgramCacheKey = () => 'npcDepth';
  DEPTH = d;
  return d;
}

export class NPCRender {
  constructor(scene, cap) {
    this.cap = cap;
    this.cat = buildCatalogue();
    const W = NB * 3;
    this.bones = new Float32Array(W * 4 * cap);
    this.tex = new THREE.DataTexture(this.bones, W, cap, THREE.RGBAFormat, THREE.FloatType);
    this.tex.magFilter = this.tex.minFilter = THREE.NearestFilter;
    this.tex.generateMipmaps = false;
    this.tex.needsUpdate = true;
    BONES_U.value = this.tex;
    this.group = new THREE.Group();
    this.group.name = 'people';
    this.group.matrixAutoUpdate = false;
    const mat = npcMaterial(), depth = npcDepth();
    this.meshes = this.cat.list.map((e) => {
      const g = e.geom;
      g.setAttribute('aI0', new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage));
      g.setAttribute('aI1', new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage));
      const m = new THREE.InstancedMesh(g, mat, cap);
      m.name = 'npc:' + e.name;
      m.count = 0;
      m.frustumCulled = false;
      m.matrixAutoUpdate = false;
      m.castShadow = e.cast; m.receiveShadow = true;
      m.customDepthMaterial = depth;
      m.layers.enable(LAYER_REFLECT);
      this.group.add(m);
      return m;
    });
    scene.add(this.group);
    this.n = 0;
  }
  begin() { this.n = 0; for (const m of this.meshes) m.count = 0; }
  // one person: their world bone matrices (NB x 12, rows of 3x4) and their outfit's parts
  // [{ id, a, b, c, pat, ps }], skin and hair colours (0xRRGGBB); far: leave the small things off
  add(M, parts, skin, hair, far) {
    if (this.n >= this.cap) return false;
    const row = this.n++;
    this.bones.set(M, row * NB * 12);
    for (const p of parts) {
      if (far && !this.cat.list[p.id].far) continue;
      const m = this.meshes[p.id], i = m.count++;
      const A = m.geometry.attributes.aI0.array, B = m.geometry.attributes.aI1.array, j = i * 4;
      A[j] = row; A[j + 1] = p.a; A[j + 2] = p.b; A[j + 3] = p.c;
      B[j] = p.pat || 0; B[j + 1] = skin; B[j + 2] = hair; B[j + 3] = p.ps || 1;
    }
    return true;
  }
  end() {
    for (const m of this.meshes) {
      const c = m.count;
      m.visible = c > 0;
      if (!c) continue;
      for (const k of ['aI0', 'aI1']) { const a = m.geometry.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, c * 4); a.needsUpdate = true; }
    }
    if (this.n) this.tex.needsUpdate = true;
  }
  // make every mesh visible once (the shader warm-up draws them)
  warm() { for (const m of this.meshes) { m.count = 1; m.visible = true; } }
}
