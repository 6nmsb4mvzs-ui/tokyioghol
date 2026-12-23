// The lacquer and the glass of the cars: a clear, smooth coat that mirrors its surroundings.
// The environment map holds only the sky, so the street is made up in the reflection: the dark
// road below the horizon, a skyline of house fronts that slides along as the car (or the
// viewer) moves, and at night the lit windows and signs in it.
import * as THREE from 'three';
export function carPaint(m) {
  const ob = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    ob(s, r);
    s.fragmentShader = s.fragmentShader
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        bool lac = (int(vData.z + 0.5) & 8) != 0;
        if (lac) {
          float dk = 1.0 - smoothstep(0.012, 0.06, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)));
          material.specularColor = vec3(mix(0.065, 0.12, dk));
          material.roughness = min(material.roughness, 0.05 + min(geometryRoughness, 0.25));
        }`)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        // the glow of the city at night: from all sides, a little more from above
        float cg = uNight * uLamps;
        { vec3 gn = inverseTransformDirection(geometryNormal, viewMatrix); irradiance += cg * vec3(0.29, 0.26, 0.28) * (0.7 + 0.3 * gn.y); }
        if (lac) {
          vec3 rw = inverseTransformDirection(reflect(-geometryViewDir, geometryNormal), viewMatrix);
          float c = atan(rw.z, rw.x) * 4.9 + dot(vWPos.xz, vec2(0.045, 0.06)), ci = floor(c);
          float top = 0.08 + 0.46 * h12(vec2(ci, 3.0)), up = smoothstep(top - 0.015, top + 0.015, rw.y), ab = smoothstep(-0.05, 0.03, rw.y);
          vec3 wall = mix(vec3(0.42, 0.40, 0.38), vec3(0.62, 0.58, 0.52), h12(vec2(ci, 9.0)));
          radiance *= mix(vec3(0.26, 0.255, 0.25), mix(wall, vec3(1.0), up), ab);
          vec2 sg = vec2(c * 3.4, rw.y * 11.0), cell = floor(sg), q = (fract(sg) - 0.5) * vec2(1.0, 0.8);
          float wn = h12(cell + 0.5), fw = max(fwidth(sg.x), fwidth(sg.y));
          float on = step(0.8, wn) * exp(-dot(q, q) * 26.0) * (1.0 - smoothstep(0.08, 0.35, fw)) * (1.0 - up) * ab * uNight * uLamps;
          vec3 lc = wn > 0.97 ? vec3(1.0, 0.25, 0.5) : wn > 0.94 ? vec3(0.2, 0.8, 1.0) : vec3(1.0, 0.8, 0.5);
          radiance += lc * on * 0.5;
          radiance += cg * mix(vec3(0.012), mix(vec3(0.10, 0.085, 0.09) * (0.5 + h12(vec2(ci, 5.0))), vec3(0.05, 0.04, 0.06), up), ab);
        }`);
  };
  m.customProgramCacheKey = () => key + 'lac';
  return m;
}

// The cabin: lit through its windows, so by day bright (from above, and from the windscreen onto
// what faces it) and at night only by what the street and the clocks give.
export const uCab = { value: new THREE.Color(1.5, 1.52, 1.56) };
export function carCabin(m) {
  const ob = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    ob(s, r);
    s.uniforms.uCab = uCab;
    s.fragmentShader = s.fragmentShader
      .replace('uniform vec3 uInAmb;', 'uniform vec3 uInAmb; uniform vec3 uCab;')
      .replace('irradiance = uInAmb *', 'irradiance = uCab * (0.8 + 0.45 * wn.y + 0.25 * abs(wn.x)) *');
  };
  m.customProgramCacheKey = () => key + 'cab';
  return m;
}
const DAY = new THREE.Color(1.75, 1.78, 1.84), DARK = new THREE.Color(0.2, 0.2, 0.25);
export function cabinLight(night, overcast) { uCab.value.copy(DAY).multiplyScalar(1 - 0.35 * overcast).lerp(DARK, night); }
