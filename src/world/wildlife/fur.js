// What the animals are drawn with. One material for all of them: the bones and the coat of an animal
// are a row of a float texture (herd.js), the vertex shader blends the bones a point hangs on.
// Close by the body is drawn several times, every time a little further out, and of every layer
// only the hairs are left: thin in the tips, standing in tufts, lying the way they grow. The marks
// of the coat (stripes, patches, white, points) are worked out from the place on the body, so that
// no two animals are the same; nose, mouth, eyes and the inside of the ears are painted there too.
import * as THREE from 'three';
import { U, GLSL_PERC_V, LIGHTS_BEGIN_OUT } from '../../gfx/materials.js';
import { softEdges } from '../../gfx/citylight.js';

const VERT = /* glsl */`
  uniform highp sampler2D uHerd;
  attribute vec3 aP2; attribute vec4 aSi; attribute vec4 aSw; attribute vec2 aComb; attribute vec4 aF; attribute float aU;
  attribute vec4 iA; attribute vec4 iB;
  mat4 beastBone(int row, int b) {
    vec4 r0 = texelFetch(uHerd, ivec2(b * 3, row), 0), r1 = texelFetch(uHerd, ivec2(b * 3 + 1, row), 0), r2 = texelFetch(uHerd, ivec2(b * 3 + 2, row), 0);
    return mat4(vec4(r0.x, r1.x, r2.x, 0.0), vec4(r0.y, r1.y, r2.y, 0.0), vec4(r0.z, r1.z, r2.z, 0.0), vec4(r0.w, r1.w, r2.w, 1.0));
  }
  vec3 unOct(vec2 e) { vec3 v = vec3(e, 1.0 - abs(e.x) - abs(e.y)); if (v.z < 0.0) v.xy = (1.0 - abs(v.yx)) * vec2(v.x < 0.0 ? -1.0 : 1.0, v.y < 0.0 ? -1.0 : 1.0); return normalize(v); }`;
// iA: row, how far out this layer is (0: the body itself), how many layers there are, spread of the wings (birds)
// iB: length of the fur, how much thicker the bare body is drawn (far away), size of a hair, wind
const MAIN = /* glsl */`
  int bRow = int(iA.x + 0.5);
  mat4 bM = beastBone(bRow, int(aSi.x + 0.5)) * aSw.x;
  if (aSw.y > 0.0) bM += beastBone(bRow, int(aSi.y + 0.5)) * aSw.y;
  if (aSw.z > 0.0) bM += beastBone(bRow, int(aSi.z + 0.5)) * aSw.z;
  if (aSw.w > 0.0) bM += beastBone(bRow, int(aSi.w + 0.5)) * aSw.w;
  vec3 bN = unOct(normal.xy), bC = unOct(aComb), bP = mix(position, aP2, iA.w); float bL = aF.x * 0.00025 * iB.x;
  bP += bN * (bL * (iB.y + iA.y * sqrt(max(0.0, 1.0 - 0.72 * iA.y)))) + bC * (bL * 0.85 * (1.0 - 0.9 * iA.w) * iA.y * iA.y);
  bP = (bM * vec4(bP, 1.0)).xyz;`;
const hash = /* glsl */`
  float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float h3(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
  vec3 n2(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f), d = 6.0 * f * (1.0 - f); float a = h2(i), b = h2(i + vec2(1, 0)), c = h2(i + vec2(0, 1)), e = h2(i + vec2(1, 1)); return vec3(a + (b - a) * u.x + (c - a) * u.y + (a - b - c + e) * u.x * u.y, d * (vec2(b - a, c - a) + (a - b - c + e) * u.yx)); }`;
const FRAG = /* glsl */`
  uniform highp sampler2D uHerd; uniform float uNight; uniform float uWet; uniform float uTime;
  varying vec3 vRoot; varying vec3 vRn; varying vec4 vFur; varying vec3 vLay; varying vec3 vWn; flat varying ivec2 vRow; flat varying vec4 vI;
  ${hash}
  vec4 herd(int i) { return texelFetch(uHerd, ivec2(vRow.y + i, vRow.x), 0); }`;
export const COAT_TEXELS = 13;

export function beastMaterial(NB, HERD) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, side: THREE.FrontSide }); softEdges(m);
  m.onBeforeCompile = (s) => {
    for (const k in U) s.uniforms[k] = U[k];
    Object.assign(s.uniforms, HERD);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        uniform vec4 uAir; uniform float uTime; ${VERT} ${GLSL_PERC_V}
        varying vec3 vRoot; varying vec3 vRn; varying vec4 vFur; varying vec3 vLay; varying vec3 vWn; flat varying ivec2 vRow; flat varying vec4 vI;`)
      .replace('#include <beginnormal_vertex>', MAIN + `
        vec3 objectNormal = mat3(bM) * bN;
        // the wind and the way it lies: the tips give way
        { float k = bL * iA.y * iA.y * iB.w; bP += uAir.xyz * k * 0.09 * (0.6 + 0.6 * sin(uTime * 3.1 + bP.x * 9.0 + bP.z * 7.0)); }
        vRoot = mix(position, aP2, 0.0); vRn = bN; vFur = vec4(aF.y, aF.z, aF.w, aU) / vec4(255.0, 1.0, 255.0, 255.0); vRow = ivec2(bRow, ${NB * 3}); vI = vec4(iA.y, iA.z, iB.z, bL);
        vWn = objectNormal; vLay = normalize(mat3(viewMatrix) * mat3(bM) * bC);`)
      .replace('#include <begin_vertex>', 'vec3 transformed = bP;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        if (uPBreath > 0.0005) { mvPosition.xyz += mat3(viewMatrix) * percBreath(transformed + modelMatrix[3].xyz); gl_Position = projectionMatrix * mvPosition; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG)
      .replace('#include <map_fragment>', PAINT)
      .replace('#include <alphatest_fragment>', '')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = fRough;')
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        if (fKind == 0 && fHair > 0.0) normal = normalize(normal + (vLay * 0.55 + (fRnd - 0.5) * 0.5 * normalize(cross(normal, vLay) + 1e-4)) * fHair);`)
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance = vec3(0.0);
        { float edge = 1.0 - saturate(dot(normal, normalize(vViewPosition))); if (uNight > 0.0) totalEmissiveRadiance += uNight * (diffuseColor.rgb * 0.15 + vec3(0.0085, 0.0078, 0.0115) * (0.4 + 1.8 * edge * edge));
          totalEmissiveRadiance += fGlow; }`)
      .replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * diffuseBRDF', `// light goes a little way into fur: soft borders between light and shade
        irradiance = saturate((dot(geometryNormal, directLight.direction) + 0.28 * fSoft) / (1.0 + 0.28 * fSoft)) * directLight.color;
        reflectedLight.directDiffuse += irradiance * diffuseBRDF`))
      .replace('#include <common>', '#include <common>\n float fSoft = 0.0;')
      .replace('#include <lights_fragment_begin>', LIGHTS_BEGIN_OUT);
  };
  m.customProgramCacheKey = () => 'beast' + NB; return m;
}
// the coat at a place of the body, and what is not fur
const PAINT = /* glsl */`
  int fKind = int(vFur.y + 0.5); float fRough = 0.86, fHair = 0.0, fRnd = 0.5; vec3 fGlow = vec3(0.0), fc = vec3(0.5); float fa = 1.0;
  {
    vec4 c0 = herd(0), c1 = herd(1), c2 = herd(2), c3 = herd(3), c4 = herd(4), c5 = herd(5), c6 = herd(6), c7 = herd(7), kE = herd(8), kN = herd(9), kM = herd(10), kT = herd(11);
    vec3 p = vRoot, bn = normalize(vRn); float sd = c5.a, px = length(fwidth(p));
    float h = vI.x, H = vFur.w, D = vFur.z;
    if (fKind == 0 || fKind == 3) {
      vec3 np = p * 38.0 + sd * 17.0; float w1 = n3(np), w2 = n3(np * 2.3 + 5.0), hd = smoothstep(kT.x, kT.x + 0.02, p.z), tl = smoothstep(kT.y + 0.005, kT.y - 0.01, p.z);
      vec3 col = c0.rgb;
      // the hairs themselves: each has bands, darker on the back
      col *= 1.0 + (w2 - 0.5) * 0.22 * c7.x;
      // dark stripes: over the ribs, round the legs and the tail, the marks of the forehead and cheeks
      if (c0.a > 0.0) {
        float leg = smoothstep(kT.z, kT.z - 0.02, p.y) * (1.0 - hd) * (1.0 - tl), q = mix(p.z * 1.0 + (p.y - kT.z) * 0.22 * sign(p.z + 0.02), p.y * 1.15, leg); q = mix(q, p.z * 1.05, tl);
        float s = abs(fract(q / kT.w + (w1 - 0.5) * 0.7 + sd) - 0.5) * 2.0, st = smoothstep(0.5, 0.88, s + (w2 - 0.5) * 0.7) * mix(smoothstep(0.28, 0.6, n3(p * vec3(20.0, 30.0, 34.0) + sd * 7.0) + 0.12), 1.0, max(tl, leg)); st *= smoothstep(0.12, 0.34, H + tl) * mix(1.0, 0.75, leg);
        st = max(st, smoothstep(0.011, 0.004, abs(p.x) + (w2 - 0.5) * 0.006) * smoothstep(0.7, 0.9, H) * (1.0 - hd) * (1.0 - tl)); st = max(st * (1.0 - hd), smoothstep(kT.y - 0.225, kT.y - 0.245, p.z));
        if (hd > 0.0) {
          vec3 e = vec3(abs(p.x), p.yz) - kE.xyz; float up = smoothstep(0.4, 1.3, e.y / kE.w); float m = smoothstep(0.35, 0.75, abs(fract(p.x / 0.0108 + 0.5) - 0.5) * 2.0 + (w2 - 0.5) * 0.5) * up * smoothstep(0.03, 0.022, abs(p.x));
          // from the corner of the eye across the cheek
          float ck = e.y + 0.18 * e.z + 0.002, c = max(smoothstep(0.0032, 0.0016, abs(ck + 0.002)), smoothstep(0.003, 0.0014, abs(ck + 0.0125))) * smoothstep(-0.006, -0.016, e.z) * step(0.018, abs(p.x)); st = max(st, max(m, c * 0.85) * hd);
        }
        col = mix(col, c1.rgb, st * c0.a);
      }
      // the back darker than the flanks (saddle), dark ears, mask, paws and tail (points)
      col = mix(col, c6.rgb, c6.a * max(smoothstep(c7.z - 0.12, c7.z + 0.14, H + (w1 - 0.5) * 0.3 + (w2 - 0.5) * 0.12) * (1.0 - 0.8 * hd), c7.w * smoothstep(0.35, 0.75, D + (w2 - 0.5) * 0.25)));
      // patches
      if (c1.a > 0.0) { float a = n3(p * 13.0 + sd * 31.0) * 0.75 + w1 * 0.25, b = n3(p * 15.0 + sd * 53.0 + 9.0) * 0.72 + w1 * 0.28; col = mix(col, c1.rgb, smoothstep(0.0, 0.018, a - (1.0 - c1.a))); col = mix(col, c2.rgb, smoothstep(0.0, 0.018, b - (1.0 - c1.a * 0.94))); }
      // white (or pale) from below
      if (c2.a > 0.0) { float f = H + (w1 - 0.5) * 0.24 * (1.0 - c3.a) + (w2 - 0.5) * 0.07, k = mix(0.015, 0.2, c3.a); col = mix(col, c3.rgb, smoothstep(c2.a + k, c2.a - k, f)); }
      fc = col;
      // hairs
      vec3 an = abs(bn); vec2 u = an.x >= max(an.y, an.z) ? p.zy : an.y >= an.z ? p.xz + 3.0 : p.xy + 7.0; float cell = vI.z;
      vec3 tf = n2(u / (cell * 4.6)); vec2 g = (u + tf.yz * cell * 1.1 * h) / cell; vec2 id = floor(g); fRnd = h2(id); vec2 f = fract(g) - 0.5 - (vec2(fRnd, h2(id + 41.0)) - 0.5) * 0.5;
      float curl = c7.y > 0.0 ? sqrt(saturate(1.0 - 1.6 * length(vec2(n2(u / 0.0085 + 3.0).x, n2(u / 0.0085 + 19.0).x) - 0.5 + 0.35 * (vec2(w1, w2) - 0.5)))) : 1.0, top = (0.5 + 0.5 * fRnd) * mix(0.62 + 0.62 * tf.x, 0.3 + 0.95 * curl, c7.y), len = vI.w, thin = smoothstep(0.0, 0.0016, len);
      float aa = max(0.12, px / cell * 0.42), rel = clamp(h / max(0.2, top), 0.0, 1.0);
      if (h > 0.0) { float r = 0.62 * (1.0 - rel * rel) + 0.06; fa = mix((1.0 - smoothstep(r - aa, r + aa, length(f))) * smoothstep(top + 0.06, top - 0.1, h), min(1.0, 2.7 * (1.0 - h) * (1.0 - h) * (1.0 - h * h)), smoothstep(1.4, 2.6, px / cell)); fa *= step(0.0005, len); if (fa < 0.02) discard; }
      float deep = vI.y > 0.5 ? mix(0.42, 1.12, smoothstep(0.0, 0.85, h * 0.75 + rel * 0.25)) : 0.93; deep = mix(deep, 0.9, 0.6 * smoothstep(0.35, 1.0, px / cell)); fc *= mix(1.0, deep, thin) * mix(1.0, 0.6 + 0.5 * curl, c7.y);
      fc *= 1.0 + (fRnd - 0.5) * 0.3 * thin * mix(0.25, 1.0, smoothstep(2.6, 1.0, px / cell)); fc *= mix(0.55, 1.0, smoothstep(0.0, 0.9, vFur.x)); fHair = thin * 0.5 * smoothstep(2.4, 0.8, px / cell); fSoft = thin; fRough = mix(0.7, 0.88, thin);
      if (fKind == 3) { fc *= 0.72; fc = mix(fc, vec3(0.012), smoothstep(0.86, 0.95, vFur.w)); }
      // nose, mouth, rims of the eyes
      else if (h < 0.001 && p.z > kT.x) {
        vec3 e = vec3(abs(p.x), p.yz) - kE.xyz; float rim = smoothstep(kE.w * 1.34, kE.w * 1.2, length(e)); fc = mix(fc, c5.rgb * 0.08 + 0.006, rim);
        vec2 nd = vec2(p.y - kN.x, p.z - kN.y); float tri = max(abs(p.x) - (nd.x > 0.0 ? 0.92 : 0.92 + nd.x / kN.z * 0.75) * kN.z, abs(nd.x - 0.08 * kN.z) - kN.z * 0.72), ns = smoothstep(0.0006, -0.0002, max(tri, kN.y - kN.z * 0.75 - p.z));
        vec2 hl = vec2(abs(p.x) - kN.z * 0.5, nd.x + kN.z * 0.12); float hole = smoothstep(kN.z * 0.32, kN.z * 0.2, length(hl * vec2(1.0, 1.3))); fc = mix(fc, c5.rgb * mix(1.0, 0.12, hole), ns); fRough = mix(fRough, 0.38, ns); fHair *= 1.0 - ns;
        float t = clamp((kM.z - p.z) / (kM.z - kN.w), 0.0, 1.0), my = mix(kM.x, kM.y, t * t), ml = smoothstep(kM.w, kM.w * 0.4, abs(p.y - my)) * step(kN.w, p.z) * step(p.z, kM.z + 0.004) * smoothstep(-0.95, -0.7, -abs(bn.y)); ml = max(ml, smoothstep(kM.w, kM.w * 0.4, abs(p.x)) * step(my, p.y) * step(p.y, kN.x - kN.z * 0.4) * step(kM.z - 0.006, p.z)); fc = mix(fc, vec3(0.018, 0.01, 0.009), ml * 0.9);
      }
    } else if (fKind == 1) {
      // inside of the ear: skin, a little darker in the deep, a few pale hairs at the rim
      float e = vFur.z, q = smoothstep(0.62, 0.95, e + (h2(floor(p.yz * 1400.0)) - 0.5) * 0.35); vec3 skin = mix(c5.rgb, vec3(0.62, 0.36, 0.31), 0.6); fc = mix(skin * (0.35 + 0.65 * vFur.x), mix(c0.rgb, c3.rgb, 0.4), q); fSoft = 0.6; if (h > 0.0) discard;
    } else if (fKind == 2) {
      if (h > 0.0) discard;
      vec2 q = (vFur.zw - 0.5) * 2.0 - herd(12).xy; float r = length(q), a = atan(q.y, q.x), ir = 0.62, slit = c4.a;
      float ray = n2(vec2(a * 9.0, r * 3.0)).x, pr = slit < 0.0 ? smoothstep(-0.02, 0.03, r + slit) : smoothstep(-0.05, 0.05, abs(q.x) / max(0.02, slit) - sqrt(max(0.0, 1.0 - q.y * q.y / 0.2)));
      vec3 iris = c4.rgb * (0.55 + 0.6 * ray) * mix(1.25, 0.55, smoothstep(-0.4, 0.5, q.y)) * mix(1.0, 0.35, smoothstep(ir - 0.14, ir, r)); iris = mix(iris, c4.rgb * vec3(0.7, 1.0, 0.6), 0.35 * smoothstep(0.34, 0.12, r)); fc = mix(vec3(0.004), iris, pr); fc = mix(fc, c4.a < 0.0 ? vec3(0.09, 0.07, 0.06) : vec3(0.03, 0.025, 0.02), smoothstep(ir - 0.02, ir + 0.03, r)); fc *= mix(0.4, 1.0, smoothstep(0.75, 0.2, q.y)); fRough = 0.07;
      // a light of the sky or a lamp in it
      vec3 rv = reflect(-normalize(vViewPosition), normalize(vNormal)); fGlow = vec3(0.75, 0.8, 0.85) * (0.5 - 0.32 * uNight) * smoothstep(0.93, 0.965, dot(rv, normalize(vec3(-0.35, 0.72, 0.6))));
      fGlow += uNight * vec3(0.35, 0.5, 0.2) * 0.3 * (1.0 - pr) * pow(saturate(dot(normalize(vNormal), normalize(vViewPosition))), 12.0);
    } else { fa = clamp(0.00085 * (1.0 - 0.7 * vFur.z) / max(1e-5, px), 0.0, 1.0); if (h > 0.0 || fa < 0.05) discard; fc = mix(vec3(0.75), c0.rgb, 0.15); fRough = 0.5; }
    if (uWet > 0.0 && fKind != 2) { fc *= 1.0 - 0.18 * uWet * saturate(vWn.y); }
  }
  diffuseColor = vec4(fc, fa);`;

export function beastDepth(NB, HERD) {
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  d.onBeforeCompile = (s) => { Object.assign(s.uniforms, HERD); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <begin_vertex>', MAIN + '\n if (iA.y > 0.0) bP = vec3(0.0, -1e4, 0.0); vec3 transformed = bP;'); };
  d.customProgramCacheKey = () => 'beastDepth' + NB; return d;
}
