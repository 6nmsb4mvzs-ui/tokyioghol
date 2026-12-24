// A room behind a window in a wall of the city that has no hole: it is really there, box by box,
// behind the pane, seen only through it. Every point of it keeps its place in the picture, but its
// depth is laid flat onto the pane (the nearer things still in front of the farther ones), so the
// wall behind the pane hides nothing of it; what does not fall through the opening is left out.
import * as THREE from 'three';
import { Kit } from './props.js';

const done = new Map();
// a material of the room: its colour or picture, lit by the lamps under its ceiling
function inside(m, w, h, L, k) {
  const id = m.uuid + [w, h, k, ...L.flat()].join(); let b = done.get(id); if (b) return b;
  const glow = m.emissiveIntensity && m.emissive && m.emissive.getHex() ? m.emissiveIntensity : 0;
  done.set(id, b = new THREE.MeshBasicMaterial({ color: glow ? m.emissive : m.color, map: glow ? m.emissiveMap : m.map, side: THREE.DoubleSide }));
  b.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDp; varying vec3 vDn; varying vec3 vDc;').replace('#include <project_vertex>', `#include <project_vertex>
      vDp = position; vDn = normal; vDc = (inverse(modelViewMatrix) * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
      vec3 dq = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, dn = normalize(mat3(modelViewMatrix) * vec3(0.0, 0.0, 1.0)); float dd = dot(dn, dq);
      gl_Position.z = mix(-projectionMatrix[2][2] * gl_Position.w + projectionMatrix[3][2] * dot(dn, mvPosition.xyz) / (abs(dd) < 1e-4 ? -1e-4 : dd), gl_Position.z, 0.004);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDp; varying vec3 vDn; varying vec3 vDc;').replace('#include <map_fragment>', `#include <map_fragment>
      if (vDc.z <= 0.0) discard; vec3 dh = vDc + (vDp - vDc) * (vDc.z / max(1e-4, vDc.z - vDp.z)); if (vDp.z > 0.0 || abs(dh.x) > ${(w / 2).toFixed(4)} || abs(dh.y) > ${(h / 2).toFixed(4)}) discard;
      float dl = ${glow ? glow.toFixed(3) : '0.3'}; ${glow ? '' : `{ vec3 N = normalize(vDn); if (dot(N, vDc - vDp) < 0.0) N = -N; vec3 q; ${L.map((l) => `q = vec3(${l.slice(0, 3).map((v) => (+v).toFixed(3)).join(', ')}) - vDp; dl += ${(+l[3]).toFixed(3)} * max(0.0, dot(N, normalize(q)) * 0.85 + 0.15) / (1.0 + 0.3 * dot(q, q));`).join(' ')} }`} diffuseColor.rgb *= dl * ${(+k).toFixed(3)} * vec3(1.08, 0.95, 0.78);`);
  }; b.customProgramCacheKey = () => id; return b;
}
// w, h: the opening, its middle at x, y, z of the set (looking towards +z); f(q) builds the room in
// the opening's own measure: x across, y up from its middle, everything at z < 0.
// lamps: [x, y, z, strength]; k: how bright all of it is
export function deep(k, x, y, z, w, h, lamps, f, o = {}) {
  const q = new Kit(); q.o = k.o; f(q); q.done(); for (const m of q.g.children) { m.material = inside(m.material, w, h, lamps, o.k ?? 1); m.castShadow = m.receiveShadow = false; m.frustumCulled = false; } q.g.position.set(x, y, z); k.g.add(q.g); return q;
}
