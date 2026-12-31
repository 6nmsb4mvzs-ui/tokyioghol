// A person made of layers on one skeleton: the bare body in plain underwear, the head, the hair
// and one mesh per piece of clothing. Changing clothes swaps a mesh and its picture; parts of the
// skin (or of a shirt under a jacket) that are covered are left out, so nothing pokes through.
import * as THREE from 'three';
import { BONE_DEF, EXTRA_DEF, useYoung } from '../wear/rig.js';
import { buildBody, buildCut, buildHoodUp, buildHair, CUTS, SLOTS, geoFlags, drawn, ZONE } from '../wear/index.js';
import { paint } from '../wear/painter.js';
import { MORPHS, useFace, headOf, lidsOf } from '../wear/head.js';
import { fingers } from '../wear/fingers.js';
import { sstep, lerp } from '../wear/rig.js';
import { softEdges, NO_EDGE } from '../gfx/citylight.js';
import { skinLight, hairLight, HAIR_CUT } from '../gfx/skinlight.js';
import { AIR, BLOW } from '../gfx/air.js';
import { outline, merge, OUTLINE } from '../wear/clear.js';
import { inkUV, inkUniform } from '../wear/inkmap.js';
import { sew, sculpt, soften, dressed } from '../wear/sculpt.js';
import { underHair, skullOf } from '../wear/hair.js';
import { DYE, dyeOf, ropeOf, cutOf } from '../wear/salon.js';
import { paintPrint, REACH } from '../wear/prints.js';


const bit = (z) => 1 << ZONE[z];
const HATS = bit('trim');
export function makeBones() {
  const bones = {}, list = [], DEF = BONE_DEF.concat(EXTRA_DEF);
  for (const [name, parent, x, y, z] of DEF) {
    const b = new THREE.Bone(), P = parent ? DEF.find((d) => d[0] === parent) : null; b.name = name;
    b.position.set(x - (P ? P[2] : 0), y - (P ? P[3] : 0), z - (P ? P[4] : 0));
    if (parent) bones[parent].add(b);
    bones[name] = b; list.push(b);
  }
  return { bones, list };
}
// a part of a mesh on its own: only the points it needs
function part(m, z) {
  const at = new Int32Array(m.n).fill(-1), L = [], idx = [];
  for (let t = 0; t < m.idx.length; t += 3) if (m.part[m.idx[t]] === z) for (let q = 0; q < 3; q++) { const i = m.idx[t + q]; if (at[i] < 0) { at[i] = L.length; L.push(i); } idx.push(at[i]); }
  const pick = (a, w, T) => { const o = new T(L.length * w); for (let k = 0; k < L.length; k++) for (let x = 0; x < w; x++) o[k * w + x] = a[L[k] * w + x]; return o; };
  return { ink: m.ink && { uv: pick(m.ink.uv, 2, Float32Array) }, n: L.length, idx, pos: pick(m.pos, 3, Float32Array), nor: pick(m.nor, 3, Float32Array), uv: pick(m.uv, 2, Float32Array), si: pick(m.si, 4, Uint8Array), sw: pick(m.sw, 4, Float32Array), ao: pick(m.ao, 1, Float32Array), part: pick(m.part, 1, Uint8Array), lo: pick(m.lo, 1, Float32Array), morph: m.morph && z === ZONE.head ? Object.fromEntries(Object.entries(m.morph).map(([k, a]) => [k, pick(a, 3, Float32Array)])) : null };
}
// under: what a coat with sleeves covers at the sides down to this height is left out: when an arm
// moves, the seam of the sleeve opens a little, and nothing light must stand behind it
export function geometry(m, mask = 0, only = -1, tuck = false, under = 0, nape = 1.428) {
  if (only >= 0) m = part(m, only);
  const g = new THREE.BufferGeometry(), P = tuck ? Float32Array.from(m.pos) : m.pos, C = new Float32Array(m.n * 3), I = [];
  if (tuck) for (let k = 0; k < m.n; k++) if (m.lo[k] && m.lo[k] < 5) for (let x = 0; x < 3; x++) P[k * 3 + x] -= m.nor[k * 3 + x] * m.lo[k];
  for (let k = 0; k < m.n; k++) { C[k * 3] = C[k * 3 + 1] = C[k * 3 + 2] = m.ao[k]; if (m.strands) { C[k * 3 + 1] = Math.min(1, m.lo[k]); C[k * 3 + 2] = Math.max(0, m.lo[k] - 1); } }
  for (let t = 0; t < m.idx.length; t += 3) { const z = m.part[m.idx[t]]; if (((mask >> z) & 1) || (only >= 0 ? z !== only : false)) continue;
    if (under) { let in1 = true; for (let k = 0; k < 3 && in1; k++) { const i = m.idx[t + k] * 3; in1 = (Math.abs(m.pos[i]) > 0.098 && m.pos[i + 1] > under && m.pos[i + 1] < 1.45) || (m.pos[i + 2] < -0.045 && m.pos[i + 1] > under && m.pos[i + 1] < nape); } if (in1) continue; }
    I.push(m.idx[t], m.idx[t + 1], m.idx[t + 2]); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m.nor, 3));
  if (m.ink) g.setAttribute('inkUv', new THREE.BufferAttribute(m.ink.uv, 2));
  g.setAttribute('uv', new THREE.BufferAttribute(m.uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(m.si), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(m.sw), 4));
  if (m.morph && !(mask & 1)) { g.morphAttributes.position = MORPHS.map((n) => new THREE.BufferAttribute(m.morph[n] || new Float32Array(m.n * 3), 3)); g.morphTargetsRelative = true; }
  g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 2);
  return g;
}
// hair with a hood over it: the fringe and what falls in front of the ears
function underHood(m) {
  const I = [], P = m.pos;
  for (let t = 0; t < m.idx.length; t += 3) {
    let ok = true;
    for (let k = 0; k < 3; k++) { const i = m.idx[t + k] * 3, y = P[i + 1], z = P[i + 2]; if (z < (y > 1.655 ? -0.012 : 0.022)) ok = false; }
    if (ok) I.push(m.idx[t], m.idx[t + 1], m.idx[t + 2]);
  }
  return { ...m, idx: I };
}
export function tex(data, S, srgb) {
  const t = new THREE.DataTexture(new Uint8Array(data.buffer, data.byteOffset, data.byteLength), S, S);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}
const GREY = (() => { const t = new THREE.DataTexture(new Uint8Array([70, 68, 70, 255]), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; })();
const FLAT = (() => { const t = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); t.needsUpdate = true; return t; })();
// at night the picture glows faintly, and the street round it draws a soft edge: dark clothes stay readable
const NIGHT_EDGE = `#ifdef USE_EMISSIVEMAP
  float nEdge = 1.0 - saturate(dot(normal, normalize(vViewPosition)));
  totalEmissiveRadiance = totalEmissiveRadiance.r * (diffuseColor.rgb + vec3(0.085, 0.078, 0.115) * (0.35 + 2.0 * nEdge * nEdge));
#endif`;
// what makes an eye look alive: the bright part of the surroundings mirrored in it, high up and to
// one side, and a fainter one from below. It moves over the eye as the eye turns
const EYE_SHINE = `#include <lights_fragment_end>
  if (eyeK > 0.5) {
    // the clear dome is rounder than the ball: what it mirrors stays inside the coloured part
    vec3 eN = normalize(normalize(vNormal) + (eyeT * eyeP.x + eyeB * eyeP.y) * 0.05 * (1.0 - smoothstep(5.0, 8.0, length(eyeP)))), eR = reflect(-geometryViewDir, eN), eL = irradiance * RECIPROCAL_PI + reflectedLight.directDiffuse / max(diffuseColor.rgb, vec3(0.06));
    float eW = max(eL.r, max(eL.g, eL.b)); eL *= inversesqrt(max(eW, 0.02)) * step(eW, 8.0);
    float e1 = smoothstep(0.952, 0.984, dot(eR, normalize(vec3(-0.34, 0.33, 0.88)))), e2 = smoothstep(0.90, 0.985, dot(eR, normalize(vec3(0.42, -0.34, 0.84)))), e3 = smoothstep(0.55, 0.05, eyeLow) * smoothstep(-0.5, 0.05, eyeLow);
    reflectedLight.directSpecular += min(eL, vec3(1.5)) * ((0.8 * e1 + 0.06 * e2) * smoothstep(-0.2, 0.8, eyeUp) + 0.16 * e3);
  }`;
// the coloured part lies behind the dome, so it shifts against its edge when one looks from the side;
// the lids throw their shade on the ball wherever it turns. uEye: gaze and edges of the lids, mm
const EYE_MAP = `#ifdef USE_MAP
  eyeK = step(1.5, uSkin) * step(vMapUv.x, 0.2) * step(0.8, vMapUv.y);
  vec2 eDx = dFdx(vMapUv), eDy = dFdy(vMapUv); vec3 ePx = dFdx(-vViewPosition), ePy = dFdy(-vViewPosition);
  if (eyeK > 0.5) {
    float eD = eDx.x * eDy.y - eDx.y * eDy.x; eD = abs(eD) < 1e-12 ? 1e-12 : eD;
    eyeT = normalize((ePx * eDy.y - ePy * eDx.y) / eD); eyeB = -normalize((ePy * eDx.x - ePx * eDy.x) / eD);
    eyeP = vec2(vMapUv.x - 0.1, 0.9 - vMapUv.y) * 210.0; vec3 eV = normalize(vViewPosition); float er = length(eyeP);
    vec2 eO = -vec2(dot(eV, eyeT), dot(eV, eyeB)) / max(0.45, dot(eV, normalize(vNormal))) * 1.5 * (1.0 - smoothstep(2.0, 6.2, er)), eQ = eyeP + eO; eQ *= mix(uPupil, 1.0, smoothstep(0.5, 5.6, length(eQ)));
    diffuseColor = vec4(diffuse, opacity) * textureGrad(map, vec2(0.1 + eQ.x / 210.0, 0.9 - eQ.y / 210.0), eDx, eDy);
    vec2 eF = eyeP + uEye.xy; float eC = 1.0 - min(1.0, eF.x * eF.x / 250.0), eM = uEye.w + (uEye.z - uEye.w) * 0.25;
    eyeUp = mix(eM, uEye.z, eC) - eF.y; eyeLow = eF.y - mix(eM, uEye.w, eC);
    diffuseColor.rgb *= mix(vec3(0.34, 0.29, 0.28), vec3(1.0), smoothstep(-0.6, 3.6, eyeUp)) * mix(vec3(0.72, 0.62, 0.6), vec3(1.0), smoothstep(-0.2, 1.6, eyeLow));
  }
#endif`;
// one kind of material for everything on the body, so the city compiles one program: cloth is
// cut out by alpha and darker on its inside; the picture glows faintly at night. Where a picture
// with metal in it (metalness 1) has an alpha round 0.8, it shines like polished metal.
// tattoos lie under the skin: a little of it shows through (wear/inkmap.js)
const INK_MAP = /* glsl */`
  #ifdef INKED
    { vec2 ik = texture2D(uInk, vInk).rg; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.06 + vec3(0.004, 0.0055, 0.0085), ik.r * 0.93); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.83, 0.76, 0.7), ik.g * 0.74); }
  #endif
`;
export function clothMaterial({ inkU, ...o } = {}) {
  const m = new THREE.MeshStandardMaterial({ map: GREY, normalMap: FLAT, vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.5, roughness: 0.9, metalness: 0, emissive: 0xffffff, emissiveMap: GREY, emissiveIntensity: 0, ...o });
  m.normalScale.set(0.8, -0.8); if (inkU) m.defines = { ...m.defines, INKED: 1 };
  m.onBeforeCompile = (s) => {
    if (inkU) s.uniforms.uInk = inkU;
    s.uniforms.uSkin = m.userData.skin || (m.userData.skin = { value: 0 });
    // what is worn underneath counts as a little further away (metres): no shirt looks through a coat
    s.uniforms.uBack = m.userData.back || (m.userData.back = { value: 0 });
    s.uniforms.uEye = m.userData.eye || (m.userData.eye = { value: new THREE.Vector4(0, 0, 3, -5) }); s.uniforms.uPupil = m.userData.pupil || (m.userData.pupil = { value: 1 });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n uniform float uBack;\n#ifdef INKED\n attribute vec2 inkUv; varying vec2 vInk;\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef INKED\n vInk = inkUv;\n#endif').replace('#include <project_vertex>', '#include <project_vertex>\n { vec4 bk = projectionMatrix * vec4(mvPosition.xy, mvPosition.z - uBack, 1.0); gl_Position.z = bk.z / bk.w * gl_Position.w; }');
    s.fragmentShader = skinLight(s.fragmentShader.replace('#include <common>', '#include <common>\n uniform float uSkin, uPupil; uniform vec4 uEye; float skK = 0.0, eyeK = 0.0, eyeUp = 9.0, eyeLow = 9.0; vec2 eyeP = vec2(0.0); vec3 eyeT = vec3(0.0), eyeB = vec3(0.0);\n#ifdef INKED\n uniform sampler2D uInk; varying vec2 vInk;\n#endif').replace('#include <map_fragment>', '#include <map_fragment>\n' + INK_MAP + EYE_MAP), 'skK')
      .replace('#include <color_fragment>', '#ifdef USE_COLOR\n skK = min(uSkin, 1.0) * (1.0 - eyeK);\n diffuseColor.rgb *= mix(vColor.rgb, pow(vColor.rgb, vec3(0.72, 1.0, 1.08)), skK);\n#endif\n if (!gl_FrontFacing) diffuseColor.rgb *= 0.68;')
      .replace('#include <metalnessmap_fragment>', 'float mK = metalness * smoothstep(0.62, 0.72, diffuseColor.a) * (1.0 - smoothstep(0.86, 0.94, diffuseColor.a)); float metalnessFactor = 0.5 * mK; roughnessFactor = mix(mix(roughnessFactor, 0.3, mK), 0.16, eyeK);')
      .replace('#include <lights_fragment_end>', EYE_SHINE).replace('#include <opaque_fragment>', NO_EDGE)
      .replace('#include <emissivemap_fragment>', NIGHT_EDGE);
  };
  m.customProgramCacheKey = () => (inkU ? 'cloth2' : 'cloth');
  return m;
}

// The colours of hair. The picture says how light a strand is (red) and which strands are a little
// lighter than the rest (green); the colours come on top here. DYED (the player): up to three colours,
// where a lock has which one (attribute dye: second, third, metres and share down the lock; salon.js),
// rings across the strands, tips, roots, drawings on short hair; and plaits and twists (rope)
const HAIR_MAP = /* glsl */`
  vec4 hS = texture2D(map, vMapUv); vec3 hC = uHair[0]; float hL = mix(0.69, hS.r * 1.75, 0.76), hG = hS.g;
  #ifdef DYED
    float rT = floor(vRope * 0.5), rA = vRope - rT * 2.0;
    if (rT > 0.5) {
      float q, sh; hS.a = 1.0;
      if (rT < 1.5) { q = fract(rA * 2.0 + vDye.z * 105.0); sh = smoothstep(0.0, 0.24, q) * smoothstep(1.0, 0.66, q); }
      else if (rT < 2.5) { float v = abs(fract(rA * 2.0) * 2.0 - 1.0); q = fract(vDye.z * 78.0 + v * 0.62); sh = smoothstep(0.0, 0.2, q) * smoothstep(1.0, 0.6, q) * mix(0.72, 1.0, smoothstep(0.0, 0.16, min(v, 1.0 - v))); }
      else { vec2 h2 = vec2(rA * 9.0, vDye.z * 150.0), h0 = floor(h2), h1 = fract(h2); h1 = h1 * h1 * (3.0 - 2.0 * h1); vec4 hh = fract(sin(vec4(dot(h0, vec2(12.9, 78.2)), dot(h0 + vec2(1.0, 0.0), vec2(12.9, 78.2)), dot(h0 + vec2(0.0, 1.0), vec2(12.9, 78.2)), dot(h0 + 1.0, vec2(12.9, 78.2)))) * 437.58); q = 0.5; sh = 0.35 + 0.75 * mix(mix(hh.x, hh.y, h1.x), mix(hh.z, hh.w, h1.x), h1.y); }
      float st = sin(rA * 150.0 + q * 9.0) * clamp(1.2 - 26.0 * fwidth(rA), 0.0, 1.0); hL = 0.88 * mix(0.3, 1.0, sh) * (1.0 + 0.16 * st); hG = 0.18 * sh; hTilt = (q - 0.45) * (rT < 2.5 ? 0.9 : 0.0);
    }
    float hk = hS.r - 0.4, k2 = vDye.x, k3 = max(0.0, vDye.y);
    if (uRing.x > 0.0) { float ry = (uRing.z > 8.0 ? vDye.z : uRing.z - vRest.y) / uRing.x + 0.09 * hk; k2 *= smoothstep(0.0, 0.055, fract(ry)) * (1.0 - smoothstep(uRing.y, uRing.y + 0.055, fract(ry))) * step(0.0, ry); }
    if (uTips.x < 1.5) k2 = max(k2, smoothstep(uTips.x - uTips.y, uTips.x + uTips.y, vDye.w + 0.32 * hk));
    if (uTips.z < 1.5) k3 = max(k3, smoothstep(uTips.z - uTips.w, uTips.z + uTips.w, vDye.w + 0.32 * hk));
    if (uRoot.x > 0.0) k2 = max(k2, 1.0 - smoothstep(uRoot.x - uRoot.y * 0.5, uRoot.x + uRoot.y, vDye.z + 0.014 * hk));
    if (uRoot.z > 0.0) { vec3 hd = normalize(vRest - vec3(0.0, 1.64, -0.012)); vec2 hp = hd.xz / max(0.02, length(hd.xz)) * acos(clamp(hd.y, -1.0, 1.0)) / ${(REACH * 2).toFixed(3)} + 0.5; vec2 pr = texture2D(uPrint, vec2(hp.x, hp.y) + hk * 0.004).rg; k2 = max(k2, smoothstep(0.35, 0.65, pr.r)); k3 = max(k3, smoothstep(0.35, 0.65, pr.g)); }
    hC = mix(mix(mix(hC, uHair[1], k2), uHair[2], k3), vec3(0.17, 0.12, 0.1), max(0.0, -vDye.y)); hC = min(hC * mix(1.0, 1.32, hG), vec3(1.0));
  #else
    hC = mix(hC, uHair[1], hG);
  #endif
  hC = min(vec3(1.0), hL * hC + 0.0275); diffuseColor *= vec4(mix(hC / 12.92, pow((hC + 0.055) / 1.055, vec3(2.4)), step(0.04045, hC)), hS.a);`;
const HAIR_PARS = /* glsl */`uniform vec3 uHair[3];
#ifdef DYED
  uniform vec4 uRing, uTips, uRoot; uniform sampler2D uPrint; varying vec4 vDye; varying vec3 vRest; varying float vRope; float hTilt = 0.0;
#endif`;
// one picture of strands for everybody
let strands = null;
const strandPic = () => strands || (strands = paint({ t: 'hair', S: 2048 }, 2).then((r) => tex(r.data, r.S, false)));
const prints = new Map(), printOf = (n) => { let t = prints.get(n); if (!t) { t = new THREE.CanvasTexture(paintPrint(n, 1024)); t.flipY = false; t.anisotropy = 4; prints.set(n, t); if (prints.size > 4) { const k = prints.keys().next().value; prints.get(k).dispose(); prints.delete(k); } } return t; };
const rgb = (c, v) => { const h = new THREE.Color(c).getHex(); return v.set((h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255); };
export const hairUniforms = () => ({ uHair: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] }, uRing: { value: new THREE.Vector4() }, uTips: { value: new THREE.Vector4(9, 0, 9, 0) }, uRoot: { value: new THREE.Vector4() }, uPrint: { value: FLAT } });
// hair: thin cards cut out softly, the same light on both sides, a shine that runs across the strands
// soft: a second drawing over the first one with only the thin edges and tips, half see-through
export function hairMaterial(soft, U, dyed) {
  const m = new THREE.MeshStandardMaterial({ map: GREY, vertexColors: true, side: THREE.DoubleSide, ...(soft ? { alphaTest: 0.03, transparent: true, depthWrite: false, forceSinglePass: true } : { alphaTest: 0.5 }), roughness: 0.75, metalness: 0, emissive: 0xffffff, emissiveMap: GREY, emissiveIntensity: 0 }); if (!soft) softEdges(m); if (dyed) m.defines = { ...m.defines, DYED: 1 };
  m.userData.air = { value: new THREE.Vector4() };
  m.onBeforeCompile = (s) => {
    s.uniforms.uAirIn = m.userData.air; Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n uniform vec4 uAirIn;\n#ifdef DYED\n attribute vec4 dye; attribute float rope; varying vec4 vDye; varying vec3 vRest; varying float vRope;\n#endif\n' + BLOW).replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef DYED\n vDye = dye; vRest = position; vRope = rope;\n#endif').replace('#include <skinning_vertex>', '#include <skinning_vertex>\n#ifdef USE_COLOR\n transformed += hairBlow(color.b, normalize(objectNormal), uAirIn.xyz, uAirIn.w);\n#endif');
    s.fragmentShader = hairLight(s.fragmentShader, '1.0').replace('#include <common>', '#include <common>\n' + HAIR_PARS).replace('#include <map_fragment>', HAIR_MAP)
      .replace('#include <color_fragment>', HAIR_CUT.replace('DEN', 'vColor.g') + '\n diffuseColor.a *= min(1.0, vColor.g * 3.5); diffuseColor.rgb *= vColor.r;')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal); { vec3 hv = normalize(vViewPosition); normal = normalize(normal + hv * max(0.0, 0.3 - dot(normal, hv))); } hairT = strandWay(normal, -vViewPosition, vMapUv);\n#ifdef DYED\n normal = normalize(normal + hairT * hTilt);\n#endif\n hairC = diffuseColor.rgb;')
      .replace('#include <emissivemap_fragment>', NIGHT_EDGE);
  };
  m.customProgramCacheKey = () => (dyed ? 'hair2' : 'hair');
  return m;
}
export class Figure {
  // o: { sex, q, face, skin (options of paintSkin), hair: [style, colour, colour of the lighter strands],
  // hood: bool, S, dyed: the hair can be changed (setHair) }
  // the way the eyes look: x, y -1 .. 1, near: how far they turn towards each other; w: the movements
  // of the face, which say where the lids are
  turnEyes(x, y, near = 0, w = null) {
    const { eyeL, eyeR } = this.B; if (!eyeL) return; const a = -y * 0.3, b = x * 0.42, [u, l] = this.lids, k = w ? w.blink : 0, s = w ? w.squint : 0, up = u + (w ? w.wide * 1.3 - s * 0.7 : 0), lo = l + s * 1.2;
    eyeL.rotation.set(a, b + near, 0); eyeR.rotation.set(a, b - near, 0); this.mats.head.userData.eye.value.set(b * 11.8, -a * 11.8, up + (lo - up) * k * 0.94, lo);
  }
  constructor(group, skeleton, o) {
    this.g = group; this.sk = skeleton; this.o = o; this.q = o.q ?? 1; this.S = o.S || 1024;
    this.wear = {}; this.meshes = []; this.near = []; this.pics = new Map(); this.jobs = 0; this.glow = 0; this.fp = false; this.lift = 0; this.tris = 0;
    // the player: one skin over real anatomy (wear/sculpt.js), for the others the plain body
    this.body = o.like ? { ...o.like.body } : buildBody(o.sex, this.q, (a, b) => [a, b], o.face, this.q ? 2 : 0, o.inked ? 1.4 : 1); if (o.dyed) { if (!o.like) underHair(o.sex, this.body.pos, 0.008); this.dyed = { skull: skullOf(this.body) }; } this.B = Object.fromEntries(skeleton.bones.map((b) => [b.name, b])); this.life = new Life(this); this.swing = new Swing(this);
    const ik = o.inked ? { inkU: (this.inkU = inkUniform()) } : {}; if (o.inked && !o.like) { const b = (this.body = sew(this.body)); b.plain = { pos: b.pos, nor: b.nor, ao: b.ao, si: b.si, sw: b.sw }; b.rest = { ...sculpt(b), ...soften(b) }; b.ink = inkUV(b); }
    this.mats = { skin: clothMaterial({ roughness: 0.62, side: THREE.FrontSide, ...ik }), hand: clothMaterial({ roughness: 0.58, side: THREE.FrontSide, ...ik }), head: clothMaterial({ roughness: 0.6, side: THREE.FrontSide, ...ik }), hair: null, soft: null };
    this.hairU = hairUniforms(); this.mats.hair = hairMaterial(0, this.hairU, !!o.dyed); this.mats.soft = hairMaterial(1, this.hairU, !!o.dyed);
    for (const k of ['skin', 'hand', 'head']) this.mats[k].userData.skin = { value: k === 'head' ? 2 : 1 };
    this.mats.head.userData.eye = { value: new THREE.Vector4(0, 0, 3, -5) }; this.mats.head.userData.pupil = { value: 1 }; this.lids = lidsOf(o.face);

    // the eyeballs turn round their own middles, which lie somewhere else in every face
    { const H = headOf(o.face), HB = BONE_DEF.find((b) => b[0] === 'head'); for (const [n, i, s] of [['eyeR', 0, 1], ['eyeL', 1, -1]]) { const b = this.B[n], c = H.ball[i].C, x = (s * c[0]) / 1000, y = c[1] / 1000 + 1.6, z = c[2] / 1000; b.position.set(x - HB[2], y - HB[3], z - HB[4]); b.updateMatrix(); skeleton.boneInverses[skeleton.bones.indexOf(b)].makeTranslation(-x, -y, -z); } }
    const put = this.put = (m, r) => { m.map = m.emissiveMap = tex(r.data, r.S, true); if (r.nrm) { m.normalMap = tex(r.nrm, r.S, false); m.normalScale.set(0.6, -0.6); } m.needsUpdate = true; };
    this.ready = Promise.all([
      this.job({ t: 'face', f: this.paintOf(o.face), S: 1024 }).then((r) => { put(this.mats.head, r); this.open = this.mats.head.map; }),
      this.job({ t: 'hand', sex: o.sex, S: 1024, o: { tint: o.face.tint, age: o.face.age, ...o.skin } }).then((r) => put(this.mats.hand, r)),
      this.job({ t: 'skin', sex: o.sex, S: 1024, o: { tint: o.face.tint, ...o.skin } }).then((r) => put(this.mats.skin, r)),
      this.hairPic(),
    ]);
  }
  // the face with the shade of this person's hair on the scalp
  paintOf(f) {
    const [cut, c] = this.o.hair, C = cutOf(cut) || {}, scalp = f.scalp ?? (typeof c === 'string' && cut !== 'buzz' && cut !== 'recede' ? c.replace('#', '') : '');
    return { ...f, pierce: this.q === 1 ? [] : f.pierce, scalp: scalp && C.strip ? '2b1e1a' : scalp, ...(C.skin ? { scalpFade: C.skin } : null), ...(C.bare || C.strip ? { scalpK: C.strip ? 0.42 : 0.3 } : null) };
  }
  hairPic() {
    this.hairCols(); return strandPic().then((T) => { for (const m of [this.mats.hair, this.mats.soft]) { m.map = m.emissiveMap = T; m.needsUpdate = true; } });
  }
  hairCols() { const U = this.hairU, h = this.o.hair, V = U.uHair.value; if (this.o.dyed) this.dyeInto(U, this.o.dye, this.o.cols || [h[1]]); else { rgb(h[1], V[0]); rgb(h[2] || h[1], V[1]); } }
  dyeInto(U, dye, c) {
    const D = DYE[dye] || DYE.plain; for (let i = 0; i < 3; i++) rgb(c[i] || c[0], U.uHair.value[i]);
    U.uRing.value.set(...(D.rings || [0, 0, 0]), 0); U.uTips.value.set(...(D.tips || [9, 0]), ...(D.tips3 || [9, 0])); U.uRoot.value.set(...(D.root || [0, 0]), D.print ? 1 : 0, 0); if (D.print) U.uPrint.value = printOf(D.print);
  }
  // another cut or colour: { cut, dye, cols: [#, #, #] }. Resolves when the skin of the head has its shade
  setHair(h) {
    const o = this.o, was = this.paintKey(); o.hair = [h.cut, h.cols[0]]; o.dye = h.dye || 'plain'; o.cols = h.cols; this.hairCols();
    if (this.hairM && (this.hairM.cut !== h.cut || this.hairM.dye !== o.dye)) { if (this.hairM.cut !== h.cut) this.hairM = null; for (const m of this.meshes.filter((q) => q.userData.hair)) { this.g.remove(m); if (m.material !== this.mats.soft && m.userData.own !== this.mats.soft) m.geometry.dispose(); this.meshes.splice(this.meshes.indexOf(m), 1); } this.putHair(); this.view(this.fp); }
    const key = this.paintKey(); if (key === was) return Promise.resolve(); const n = (this.faceN = (this.faceN || 0) + 1);
    return this.job({ t: 'face', f: this.paintOf(o.face), S: 1024 }).then((r) => { if (n !== this.faceN) return; const m = this.mats.head, old = m.map; m.map = m.emissiveMap = tex(r.data, r.S, true); if (r.nrm) { const q = m.normalMap; m.normalMap = tex(r.nrm, r.S, false); if (q && q !== FLAT) q.dispose(); } if (this.open === old) this.open = m.map; if (old && old !== GREY) old.dispose(); });
  }
  // the tattoos painted into the skin itself, on or off (those of the salon are another picture: inkU)
  oldInk(on) {
    const o = this.o, k = o.skin; if (!!on === !this.bare) return Promise.resolve(); this.bare = !on; const q = on ? k : { ...k, ink: [], handInk: [] }, one = (mat, r) => { const a = mat.map, b = mat.normalMap; this.put(mat, r); for (const t of [a, b]) if (t && t !== GREY && t !== FLAT) t.dispose(); }, n = (this.inkN = (this.inkN || 0) + 1);
    return Promise.all([this.job({ t: 'hand', sex: o.sex, S: 1024, o: { tint: o.face.tint, age: o.face.age, ...q } }).then((r) => n === this.inkN && one(this.mats.hand, r)), this.job({ t: 'skin', sex: o.sex, S: 1024, o: { tint: o.face.tint, ...q } }).then((r) => n === this.inkN && one(this.mats.skin, r))]);
  }
  paintKey() { const p = this.paintOf(this.o.face); return [p.scalp, p.scalpFade, p.scalpK].join(); }
  putHair() {
    const { sex } = this.o, q = this.q, up = this.hoodUp, flat = !!this.wear.hat || up, dyed = !!this.o.dyed; if (!this.hairM || this.hairFlat !== flat) { const K = this.hairs, k0 = this.o.hair[0] + (flat ? '|f' : ''); this.hairFlat = flat; useFace(this.o.face); useYoung(this.o.face.child); this.hairM = (K && K.get(k0)) || buildHair(this.o.hair[0], sex, q, flat, dyed && this.dyed); if (K) K.set(k0, this.hairM); useFace(null); useYoung(0); } this.hairM.cut = this.o.hair[0]; this.hairM.dye = this.o.dye;
    const g = geometry(up ? underHood(this.hairM) : this.hairM, this.wear.hat ? HATS : 0); if (dyed) { g.setAttribute('dye', new THREE.BufferAttribute(dyeOf(this.hairM, this.o.dye), 4)); g.setAttribute('rope', new THREE.BufferAttribute(ropeOf(this.hairM), 1)); }
    const M = this.add(g, this.mats.hair, 'head'), skin = this.hairM.skinIdx || 0; M.userData.hair = true; if (!up && !this.wear.hat && skin && skin < g.index.count) { M.onBeforeShadow = () => g.setDrawRange(skin, Infinity); M.onAfterShadow = () => g.setDrawRange(0, Infinity); } else if (!up && !this.wear.hat && skin >= g.index.count) M.castShadow = false;
     if (q === 1) { const m = this.add(g, this.mats.soft, 'head'); m.castShadow = false; m.renderOrder = 1; m.userData.hair = true; }
  }
  job(j) { this.jobs++; return paint(j, 2).finally(() => { this.jobs--; }); }
  // the skin as it lies in the pose the bones have now, and only in that one (the tattoo studio)
  strike() { this.sk.update(); const { plain, rest } = this.body, w = { si: rest.si, sw: rest.sw }; this.struck = { ...sculpt({ ...this.body, ...plain, ...w }, this.sk.boneMatrices), ...w }; }
  // outfit: { slot: item }; keeps the pictures of the last few pieces
  set(outfit) {
    this.wear = { ...outfit };
    return this.rebuild();
  }
  rebuild() {
    for (const m of this.meshes) { this.g.remove(m); m.geometry.dispose(); }
    this.meshes = []; this.headM = null; useFace(this.o.face); useYoung(this.o.face.child);
    const sex = this.o.sex, q = this.q, L = [];
    if (this.body.rest) Object.assign(this.body, this.struck || dressed(this.body, this.wear));
    // cloth first; ties and jewellery then lie on what is worn
    const env = { body: this.body, sl: 9 }, put = (s, e) => { const it = this.wear[s]; if (!it) return null; const c = CUTS[it.sh], l = { slot: s, it, c, tier: c.tier || 0, m: buildCut(it.sh, sex, q, geoFlags(it.sh, it.f || '', it.g) + (s === 'top' && this.wear.outer ? ' under' : ''), e) }; L.push(l); return l; }, ON = { neck: 1, pend: 2, hip: 1, wrist: 1, ring: 1, ear: 1, face: 1 };
    for (const s of SLOTS) {
      if (ON[s]) continue;
      const l = put(s, null); if (!l || l.c.id === 'chbelt') continue;
      if (s === 'top' && l.m.tuck) env.long = true;
      if (s === 'top' || s === 'outer' || s === 'bottom' || s === 'legs' || s === 'arms') env[s] = (s === 'top' && this.wear.outer) || (s === 'bottom' && env.long) ? drawn(l.m) : l.m;
      if ((s === 'top' || s === 'outer') && l.c.sl && l.c.sl < env.sl) { env.sl = l.c.sl; env.loose = (l.c.sf || 0) > 0.011 && !l.c.cuff; }
      if (s === 'top' && l.c.kind === 'dress') env.dress = true;
      if (s === 'arms') env.glove = l.it.sh !== 'armw';
    }
    const chb = L.findIndex((l) => l.c.id === 'chbelt'); if (chb >= 0) { L.splice(chb, 1); put('belt', { ...env }); }
    for (const s of SLOTS) if (ON[s] === 1) put(s, env);
    { const t = L.find((l) => l.slot === 'neck' && l.c.kind !== 'jewel'); put('pend', { body: env.body, top: env.top, tie: t && t.c.id !== 'webcol' && t.m }); }
    // what is always in this face: real metal (what one can buy goes into the slot `face`)
    if (q === 1 && !this.o.face.child) { const P = this.o.face.pierce || [], w = this.wear.face, own = w ? ['septum', 'lip', 'nose'].filter((k) => (w.f || '').includes(k)) : [], f = P.filter((k) => !own.some((o) => k.startsWith(o))); if (f.length) { const it = { id: 'pins', sh: 'pierce', c: ['c4c6cc'], f: 'pins ' + f.map((k) => 'p-' + k).join(' ') }; L.push({ slot: 'pins', it, c: CUTS.pierce, tier: 0, m: buildCut('pierce', sex, q, geoFlags('pierce', it.f, null), env) }); } }
    let hide = 0, lift = 0;
    for (const l of L) { hide |= l.m.hide; lift = Math.max(lift, l.m.lift); }
    this.lift = lift;
    const long = L.some((l) => l.slot === 'top' && l.m.tuck), over = L.some((l) => l.tier > 0), hooded = L.find((l) => (l.c.col === 'hood' || l.c.col === 'hoodfur') && (l.tier > 0 || !over)), up = !!(hooded && this.o.hood && !this.wear.hat);
    this.hoodUp = up;
    // how wide the body is in all of it, for the arms that must not go through it (wear/clear.js)
    this.vol = merge([this.body, ...L.filter((l) => l.slot === 'top' || l.slot === 'outer' || l.slot === 'bottom' || l.slot === 'arms').map((l) => l.m)].map((m) => outline(m.pos, m.idx, m.si, m.sw))); this.vol[OUTLINE - 1] = up ? 0.026 : this.wear.hat ? 0.01 : 0;
    this.add(geometry(this.body, hide | bit('head') | bit('hand'), -1, !!(this.wear.top || this.wear.outer)), this.mats.skin, 'skin');
    if (!(hide & bit('hand'))) this.add(geometry(this.body, 0, ZONE.hand), this.mats.hand, 'skin');
    this.headM = this.add(geometry(this.body, 0, ZONE.head), this.mats.head, 'head');
    this.putHair(); useFace(this.o.face); useYoung(this.o.face.child);
    const jobs = [], coat = L.find((l) => l.slot === 'outer' && l.tier > 0 && l.m.over & bit('arm1'));
    // (the collar of a coat lies over the one of the shirt)
    let nape = 1.428; if (coat) { const P = coat.m.pos, Z = coat.m.part, X = ZONE.extra; for (let k = 0; k < Z.length; k++) if (Z[k] === X && P[k * 3 + 2] < -0.105 && P[k * 3 + 1] > 1.44 && P[k * 3 + 1] < 1.5) { nape = 1.48; break; } }
    for (const l of L) {
      if (l.slot === 'belt' && long && l.c.kind !== 'jewel') continue;
      let mask = 0;
      if (l.slot === 'top') for (const d of L) if (d.tier > l.tier) mask |= d.m.over;
      if (up && l === hooded) mask |= bit('extra');
      if (l.slot === 'top' && l !== hooded && over && (l.c.col === 'hood')) mask |= bit('extra');
      const mat = this.matOf(l.it, jobs), head = ['hat', 'glasses', 'ear', 'face', 'pins'].includes(l.slot) || (l.slot === 'neck' && (l.c.kind === 'jewel' ? l.c.id !== 'bolo' : l.c.id !== 'tie' && l.c.id !== 'scarf'));
      this.add(geometry(l.m, mask, -1, (l.slot === 'bottom' && long) || (l.slot === 'top' && over), l.slot === 'top' && l.c.kind !== 'dress' && coat ? Math.max(1.1, coat.c.hem + 0.08) : 0, nape), mat, head ? 'head' : l.slot);
      if (up && l === hooded) this.add(geometry(buildHoodUp(sex, q)), mat, 'head');
    }
    const back = (m, v) => { (m.userData.back || (m.userData.back = { value: 0 })).value = v; }, out = L.some((l) => l.tier > 0);
    for (const l of L) { const e = this.pics.get(l.it.id); if (e) back(e.m, l.slot === 'top' && out ? 0.009 : l.slot === 'bottom' && (long || out) ? 0.004 : 0); }
    back(this.mats.skin, out ? 0.013 : this.wear.top ? 0.006 : 0);
    useFace(null); useYoung(0); this.view(this.fp);
    return Promise.all(jobs);
  }
  matOf(it, jobs) {
    let e = this.pics.get(it.id);
    if (!e) {
      const m = clothMaterial(); m.emissiveIntensity = this.glow;
      m.color.set(it.c[0].startsWith('#') ? it.c[0] : '#' + it.c[0]);
      e = { m, p: this.job({ t: 'item', it, S: this.S, normal: true }).then((r) => {
        m.color.set('#ffffff'); m.map = m.emissiveMap = tex(r.data, r.S, true);
        if (r.nrm) m.normalMap = tex(r.nrm, r.S, false);
        m.roughness = 0.95 - 0.6 * r.gloss; m.metalness = r.metal ? 1 : 0; m.needsUpdate = true;
      }) };
      if (this.pics.size > 24) for (const [k, v] of this.pics) { if (k === 'pins' || Object.values(this.wear).some((w) => w && w.id === k)) continue; for (const t of [v.m.map, v.m.normalMap]) if (t && t !== GREY && t !== FLAT) t.dispose(); v.m.dispose(); this.pics.delete(k); break; }
    } else this.pics.delete(it.id);
    this.pics.set(it.id, e); jobs.push(e.p);
    return e.m;
  }
  add(g, mat, kind) {
    const m = new THREE.SkinnedMesh(g, mat); m.userData.kind = kind;
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    m.bind(this.sk, new THREE.Matrix4()); this.g.add(m); this.meshes.push(m);
    this.tris = this.meshes.reduce((n, q) => n + q.geometry.index.count / 3, 0);
    return m;
  }
  // first person: the head, what is on it and the straps close under the eyes (near) are not drawn
  // (their shadow still is)
  view(fp) {
    this.fp = fp;
    for (const m of this.near) m.material = fp ? HIDDEN : m.userData.own;
    for (const m of this.meshes) if (m.userData.kind === 'head') { const w = m.material; if (!m.userData.own && fp) { m.userData.own = w; m.material = HIDDEN; m.customDepthMaterial = depthOf(w); } else if (m.userData.own && !fp) { m.material = m.userData.own; m.userData.own = null; } }
  }
  // every finger joint after the pose has set the hands (wear/fingers.js); H: what single fingers do
  hands(t, H) { fingers(this.B, t, this.life.seed, H); }
  set night(k) {
    if (Math.abs(this.glow - k) < 1e-4) return;
    this.glow = k;
    for (const m of [...Object.values(this.mats), ...[...this.pics.values()].map((e) => e.m)]) m.emissiveIntensity = k;
  }
}
const HIDDEN = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 });
const depthOf = () => undefined;

// ---------------------------------------------------------------- the life of a face
// Eyes that wander and jump the way eyes do, lids that fall quickly and rise slowly, a mouth that
// follows the voice, and moods that come and go instead of switching.
export const MOODS = {
  '': {}, sad: { sad: 0.75, browIn: 0.25, blink: 0.12 }, cry: { sad: 1, browIn: 0.45, squint: 0.45, blink: 0.14, jaw: 0.05 }, smile: { smile: 0.72, squint: 0.42, browUp: 0.1 }, soft: { smile: 0.34, squint: 0.14 }, laugh: { smile: 1, squint: 0.65, jaw: 0.3, browUp: 0.2 },
  angry: { browIn: 1, squint: 0.45, sad: 0.2 }, fear: { wide: 0.8, browUp: 0.7, sad: 0.4, jaw: 0.08 }, tired: { blink: 0.3, sad: 0.2 }, high: { wide: 0.45, browUp: 0.35, smile: 0.25 }, numb: { blink: 0.38, jaw: 0.04 },
};
const ease = (a, b, k) => a + (b - a) * k, cl = (v, a, b) => (v < a ? a : v > b ? b : v);
// Hair that hangs: every bundle is a small weight on a springy line that the head pulls along. It
// has its own inertia (it stays back when the head sets off and swings on when it stops), it falls,
// and the air that goes past takes it along: the wind, and the wind of one's own running. It cannot
// swing into the head or further out than hair does.
// name, parent, length m, spring 1/s2, how fast it calms down 1/s, out at most, drag of the air 1/m
const HANG = [['hairF', null, 0.05, 230, 13, 0.22, 0.1], ['hairL', null, 0.13, 92, 6.2, 0.42, 0.13], ['hairR', null, 0.13, 92, 6.2, 0.42, 0.13], ['hairB', null, 0.13, 82, 5.8, 0.5, 0.13], ['hairL2', 'hairL', 0.15, 62, 4.6, 0.62, 0.15], ['hairR2', 'hairR', 0.15, 62, 4.6, 0.62, 0.15], ['hairB2', 'hairB', 0.15, 56, 4.4, 0.7, 0.15]];
const hv = new THREE.Vector3(), hw = new THREE.Vector3(), hq = new THREE.Quaternion(), hd = new THREE.Vector3(), hr = new THREE.Vector3(0, -1, 0), ha = new THREE.Vector3();
export class Swing {
  constructor(fig) { this.L = HANG.map(([n, p, l, k, c, m, w]) => ({ b: fig.B[n], up: p, l, k, c, m, w, x: new THREE.Vector3(), v: new THREE.Vector3(), a: new THREE.Vector3(), on: false, n })); this.fig = fig; this.air = new THREE.Vector3(); this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3(); this.on = false; this.t = Math.random() * 20; }
  // out: how much of the wind outside reaches her (0 indoors, 1 in the street); own: how much of the
  // wind of her own way (0 behind the windows of a car or a train)
  update(dt, t, out = 1, own = 1) {
    const n = Math.max(1, Math.min(4, Math.ceil(dt / 0.018))), h = Math.min(dt, 0.08) / n, H = this.fig.B.head; H.updateWorldMatrix(true, false);
    // the way the head itself goes, and the air as she feels it
    hv.setFromMatrixPosition(H.matrixWorld); const far = !this.on || this.pos.distanceToSquared(hv) > 1.2 || dt < 1e-5; if (far) { if (dt >= 1e-5 || !this.on) { this.vel.set(0, 0, 0); } } else { hw.copy(hv).sub(this.pos).multiplyScalar(1 / dt); this.vel.lerp(hw, 1 - Math.exp(-14 * dt)); } this.pos.copy(hv); this.on = true;
    this.air.copy(AIR.v).multiplyScalar(out).addScaledVector(this.vel, -own); if (this.air.lengthSq() > 324) this.air.setLength(18); const A = this.air, s0 = A.length();
    for (const s of this.L) {
      // where it would hang if the head kept still: straight down, half as the head is held
      const P = s.b.parent; P.updateWorldMatrix(false, false); hv.copy(s.b.position).applyMatrix4(P.matrixWorld); P.getWorldQuaternion(hq); const sc = P.getWorldScale(hw).x || 1; if (sc < 0.01) { s.on = false; continue; }
      hd.copy(hr).applyQuaternion(hq); const g = s.n === 'hairF' ? 0.1 : 0.55; hd.x *= 1 - g; hd.z *= 1 - g; hd.y = hd.y * (1 - g) - g; hd.normalize(); const X = hv.x + hd.x * s.l, Y = hv.y + hd.y * s.l, Z = hv.z + hd.z * s.l;
      if (!s.on || far || s.x.distanceToSquared(hv) > 0.25) { s.on = true; s.x.set(X, Y, Z); s.v.copy(this.vel); s.a.copy(hv); }
      // (the push of the air grows with its speed, a little unsteady; the line calms down against the head, not the world)
      const w = s.w * s0 * (1 + 0.28 * Math.sin(this.t * 6.1 + s.l * 40 + s.b.position.x * 30) + 0.16 * Math.sin(this.t * 13.7 + s.l * 90)); ha.copy(hv).sub(s.a).multiplyScalar(dt > 1e-5 ? 1 / dt : 0); if (ha.lengthSq() > 400) ha.copy(this.vel); s.a.copy(hv);
      for (let i = 0; i < n; i++) { s.v.x += ((X - s.x.x) * s.k - (s.v.x - ha.x) * s.c + A.x * w) * h; s.v.y += ((Y - s.x.y) * s.k - (s.v.y - ha.y) * s.c + A.y * w) * h; s.v.z += ((Z - s.x.z) * s.k - (s.v.z - ha.z) * s.c + A.z * w) * h; s.x.addScaledVector(s.v, h); }
      // back into the head's own directions, kept inside its limits
      hd.copy(s.x).sub(hv).applyQuaternion(hq.invert()); const a0 = Math.atan2(-hd.z, -hd.y), b0 = Math.atan2(hd.x, -hd.y), dl = hd.length(); let a = a0, b = b0;
      const side = s.n[4] === 'L' ? -1 : s.n[4] === 'R' ? 1 : 0; a = cl(a, s.n[4] === 'B' ? -s.m * 0.1 : -s.m, s.n[4] === 'F' ? s.m * 0.2 : s.m); b = side ? cl(b * side, -s.m * 0.1, s.m) * side : cl(b, -s.m, s.m);
      // (it comes to rest against the neck or the cheek there instead of springing back from it)
      if (Math.abs(a - a0) + Math.abs(b - b0) > 0.004) { s.x.set(Math.sin(b), -Math.cos(b) * Math.cos(a), -Math.cos(b) * Math.sin(a)).multiplyScalar(dl).applyQuaternion(hq.invert()).add(hv); s.v.lerp(ha, 0.6); }
      s.b.rotation.set(a, 0, b); s.b.updateMatrix(); s.b.matrixWorld.multiplyMatrices(P.matrixWorld, s.b.matrix);
    }
    // the single locks (the shader moves them): the air in the figure's own directions
    this.t += dt * (0.55 + 0.11 * Math.min(12, s0)); this.fig.g.getWorldQuaternion(hq).invert(); hd.copy(A).applyQuaternion(hq); for (const m of [this.fig.mats.hair, this.fig.mats.soft]) m.userData.air.value.set(hd.x, hd.y, hd.z, this.t);
  }
}
// The shapes a mouth goes through while somebody talks: how far the jaw drops, how much the lips
// are pushed forward, drawn wide, pressed together, and how far the upper one is lifted
const SOUNDS = [[1, 0, 0.1, 0, 0.12], [0.62, 0, 0.42, 0, 0.2], [0.34, 0, 0.55, 0, 0.16], [0.66, 0.62, 0, 0, 0], [0.3, 0.9, 0, 0, 0], [0.22, 0.12, 0.2, 0.15, 0.34], [0, 0.1, 0, 1, 0], [0.42, 0.25, 0.12, 0, 0.1]], ODDS = [0.17, 0.33, 0.47, 0.58, 0.67, 0.79, 0.91, 1];
export class Life {
  constructor(fig) { this.fig = fig; this.seed = Math.random() * 50; this.w = Object.fromEntries(MORPHS.map((m) => [m, 0])); this.w0 = {}; this.mood = ''; this.mouth = 0; this.m = 0; this.open2 = 0; this.eyes = ''; this.look = [0, 0]; this.gaze = [0, 0]; this.aim = [0, 0]; this.jump = 0; this.bt = 1 + Math.random() * 3; this.bl = 9; this.lip = [0, 0, 0, 0, 0]; this.lipT = SOUNDS[7]; this.syl = 0; this.rest = [0, 0]; this.restT = 2 + Math.random() * 5; }
  // dt; t: running time; steady: the eyes rest on somebody
  // a scene is over: nothing of the face it had stays behind
  calm() { this.mood = this.eyes = ''; this.mouth = this.shutI = this.jawI = this.near = 0; this.look[0] = this.look[1] = 0; }
  update(dt, t, steady = 0) {
    const W = this.w, M = MOODS[this.mood] || MOODS[''], s = this.seed, f = this.fig.headM; this.m = ease(this.m, this.mouth || 0, Math.min(1, dt * 24)); const m = this.m, slow = Math.min(1, dt * 3.4), talk = Math.min(1, m * 1.6);
    // lids: down in 70 ms, up in 160
    this.bt -= dt; if (this.bt < 0) { this.bl = 0; this.bt = Math.random() < 0.16 ? 0.3 : 1.7 + Math.random() * 4.2; } this.bl += dt; const b = this.bl < 0.07 ? this.bl / 0.07 : this.bl < 0.11 ? 1 : cl(1 - (this.bl - 0.11) / 0.16, 0, 1), lid = Math.max(this.shutI || 0, this.eyes === 'shut' ? 1 : this.eyes === 'half' ? 0.55 : 0); this.lid = ease(this.lid || 0, lid, Math.min(1, dt * 5));
    // glances: the eyes jump, rest, and jump again
    this.jump -= dt; if (this.jump < 0) { const wide = steady ? 0.1 : 0.55, q = Math.random(); this.jump = 0.25 + Math.random() * (steady ? 1.3 : 2.6); if (steady) { this.aim[0] = q < 0.4 ? -wide : q < 0.75 ? wide : (Math.random() - 0.5) * wide; this.aim[1] = q < 0.75 ? 0.02 : -0.19; } else { this.aim[0] = (Math.random() - 0.5) * 2 * wide; this.aim[1] = (Math.random() - 0.62) * wide; } if (!steady && Math.random() < 0.3) this.aim[0] = this.aim[1] = 0; if (!steady && Math.abs(this.aim[0]) > 0.36 && this.bl > 0.5 && Math.random() < 0.5) this.bl = 0; }
    const jk = Math.min(1, dt * 26); for (let i = 0; i < 2; i++) this.gaze[i] = ease(this.gaze[i], cl(this.look[i] + this.aim[i], -1, 1), jk);
    const wob = Math.sin(t * 0.7 + s) * 0.5 + Math.sin(t * 1.63 + s * 2.1) * 0.5;
    for (const k of MORPHS) { let v = M[k] || 0; if (k === 'browUp') v += 0.05 * wob + talk * (0.12 + 0.2 * Math.max(0, wob)); else if (k === 'smile') v += 0.05 * wob + this.rest[1]; else if (k === 'squint') v += 0.06 * Math.max(0, wob) + talk * 0.08; if (k === 'blink' || k === 'jaw' || k === 'pucker' || k === 'arc' || k === 'press' || k === 'lipUp') continue; this.w0[k] = ease(this.w0[k] || 0, v, slow); W[k] = this.w0[k]; }
    this.droop = ease(this.droop || 0, M.blink || 0, slow); W.blink = Math.max(b * (1 - m * 0.2), this.lid, this.droop + 0.035 * (1 + Math.sin(t * 0.31 + s * 4)) + (this.gaze[1] < 0 ? -this.gaze[1] * 0.42 : 0)); if (this.gaze[1] > 0.15) W.wide = Math.max(W.wide, (this.gaze[1] - 0.15) * 0.8);
    this.jawM = ease(this.jawM || 0, M.jaw || 0, slow); // one sound after the other, seven or so in a second, each running into the next; quieter when
    // the voice is quiet. Silent lips are not still either: now and then they press together or give
    this.syl -= dt; if (this.syl < 0) { const q = Math.random(); this.lipT = SOUNDS[ODDS.findIndex((v) => q <= v)]; this.syl = 0.085 + Math.random() * 0.1; }
    this.restT -= dt; if (this.restT < 0) { const on = this.rest[0] || this.rest[1]; this.rest = on ? [0, 0] : [[0.55, 0], [0.3, 0.05], [0, 0.09], [-0.1, 0]][Math.floor(Math.random() * 4)]; this.restT = on ? 3 + Math.random() * 8 : 0.7 + Math.random() * 1.6; }
    for (let i = 0; i < 5; i++) { const idle = i === 3 ? Math.max(0, this.rest[0]) : i === 4 ? Math.max(0, -this.rest[0]) : 0; this.lip[i] = ease(this.lip[i], talk > 0.04 ? this.lipT[i] * (i === 0 ? m : i === 3 ? 0.8 : 0.35 + 0.65 * talk) : idle, Math.min(1, dt * (talk > 0.04 ? 21 : 3.5))); }
    { const L = this.lip; W.jaw = cl(this.jawM + (this.jawI || 0) + L[0] * 0.78 * (1 - L[3] * 0.7), 0, 1); W.pucker = L[1] * 0.75; W.smile = cl(W.smile + L[2] * 0.4, 0, 1); W.press = cl(L[3], 0, 1); W.lipUp = L[4] * 0.8; }
    W.arc = 4 * W.blink * (1 - W.blink);
    this.fig.turnEyes(this.gaze[0], this.gaze[1], this.near || 0, W);
    if (f && f.morphTargetInfluences) for (let i = 0; i < MORPHS.length; i++) f.morphTargetInfluences[i] = W[MORPHS[i]];
  }
}
