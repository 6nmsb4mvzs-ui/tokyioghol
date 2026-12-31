// How light falls on skin: a little goes in and comes out again red, so the border between light
// and shade is soft and warm instead of grey.
import * as THREE from 'three';
const LINE = 'reflectedLight.directDiffuse += irradiance * diffuseBRDF';
// s: a fragment shader of a standard material; k: the name of a float, 1 on skin and 0 elsewhere
export function skinLight(s, k) {
  const C = THREE.ShaderChunk.lights_physical_pars_fragment;
  return s.replace('#include <lights_physical_pars_fragment>', C.replace(LINE, `vec3 skW = vec3(0.2, 0.11, 0.08);
  irradiance = mix(irradiance, pow(saturate((dot(geometryNormal, directLight.direction) + skW) / (1.0 + skW)), vec3(1.15, 1.08, 1.05)) * directLight.color, ${k});
  ${LINE}`));
}
// what is cut out of a card of hair. DEN: how dense the hair is there (1: every strand); further away
// the picture gets blurred, so more of it has to stay
export const HAIR_CUT = `{
    vec2 hq = vec2(textureSize(map, 0)) * vMapUv; float hm = max(0.0, 0.5 * log2(max(dot(dFdx(hq), dFdx(hq)), dot(dFdy(hq), dFdy(hq)))));
    diffuseColor.a = (diffuseColor.a - (1.0 - DEN) * 0.5) * (1.0 + 0.22 * hm);
  }`;
// How light falls on hair: every strand is a thin tube, so the shine is a band across the strands,
// one in the colour of the light and a wider one in the colour of the hair
export function hairLight(s, k) {
  const C = THREE.ShaderChunk.lights_physical_pars_fragment, SP = 'reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;';
  if (!C.includes(SP)) throw new Error('hairLight: the shader of three.js has changed');
  return s.replace('#include <lights_physical_pars_fragment>', `vec3 hairT = vec3(0.0, 1.0, 0.0), hairC = vec3(0.0);
  // from the crown downwards along the head
  vec3 strandDir(vec3 n) { vec3 d = -viewMatrix[1].xyz; d -= n * dot(d, n); return d / max(0.12, length(d)); }
  // the way a lock really runs: along its picture, from the root to the tip (p: place in the view, u: place in the picture)
  vec3 strandWay(vec3 n, vec3 p, vec2 u) {
    vec3 px = dFdx(p), py = dFdy(p), d = strandDir(n); vec2 ux = dFdx(u), uy = dFdy(u); float k = ux.x * uy.y - uy.x * ux.y;
    vec3 t = (py * ux.x - px * uy.x) * sign(k); t -= n * dot(t, n); float l = length(t);
    return l > 1e-9 ? normalize(mix(d, t / l, 0.4) + d * 0.02) : d;
  }
` + C.replace(SP, `if (${k} > 0.5) {
    vec3 hH = normalize(directLight.direction + geometryViewDir), n1 = geometryNormal;
    float hu = vMapUv.x * 460.0, hn = (fract(sin(floor(hu) * 12.99) * 437.58) - 0.5) * clamp(1.3 - 1.6 * fwidth(hu), 0.0, 1.0);
    float a1 = dot(normalize(hairT + n1 * (0.10 + 0.34 * hn)), hH), a2 = dot(normalize(hairT - n1 * (0.12 + 0.4 * hn)), hH);
    float vis = smoothstep(-0.15, 0.7, dot(geometryNormal, directLight.direction));
    // a lamp right beside a head must not bleach it: the shine levels off, and black hair keeps less of it
    vec3 hl = directLight.color / (1.0 + 0.4 * max(directLight.color.r, max(directLight.color.g, directLight.color.b)));
    float hb = smoothstep(0.0, 0.16, dot(hairC, vec3(0.3, 0.55, 0.15)));
    reflectedLight.directSpecular += hl * vis * (mix(0.032, 0.045, hb) * pow(sqrt(max(0.0, 1.0 - a1 * a1)), 150.0) + (hairC * 0.6 + mix(0.0085, 0.012, hb)) * pow(sqrt(max(0.0, 1.0 - a2 * a2)), 26.0));
    irradiance = saturate((dot(geometryNormal, directLight.direction) + 0.25) / 1.25) * directLight.color;
  } else { ${SP} }`));
}
