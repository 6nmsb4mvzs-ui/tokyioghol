// How the animals of the parks are drawn: squirrels and turtles with bones like the cats and
// dogs (wildlife/herd.js), ducks and geese like the birds of the streets (wildlife/beasts.js),
// the turtles' logs, and butterflies, whose wings are painted by kind.
import * as THREE from 'three';
import { U, GLSL_PERC_V, LIGHTS_BEGIN_OUT } from '../../gfx/materials.js';
import { softEdges } from '../../gfx/citylight.js';
import { LAYER_REFLECT } from '../visibility.js';
import { NOISE } from '../wildlife/fur.js';
import { Herd } from '../wildlife/herd.js';
import { Flock } from '../wildlife/beasts.js';
import { QB } from '../wildlife/bones.js';
import { SQUIRREL, TURTLE } from '../wildlife/critterbones.js';
import { SquirrelPose, TurtlePose } from '../wildlife/critterpose.js';
import { coatVec, FOWL_COATS, SQUIRREL_COATS, TURTLE_COATS } from '../wildlife/coats.js';
const { sin, cos, PI, min, max, hypot, sqrt } = Math, TAU = PI * 2, clamp = (v, a, b) => max(a, min(b, v));
export { FOWL_COATS, SQUIRREL_COATS, TURTLE_COATS };
export const CAP = { sq: 24, fowl: 72, tt: 26, fly: 60, log: 16 };

// ---------------------------------------------------------------- something painted by the graphics card, many times over
function painted({ vary = '', vert = '', place = 'position', normal = 'normal', paint, side = THREE.FrontSide, key }) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, side }); softEdges(m); const ob = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    ob.call(m, s, r); for (const k in U) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n uniform float uTime; ${GLSL_PERC_V}\n varying vec3 vP; varying vec3 vWn; ${vary}\n ${vert}`)
      .replace('#include <beginnormal_vertex>', `vec3 pP = ${place}; vec3 objectNormal = ${normal};`).replace('#include <begin_vertex>', 'vec3 transformed = pP; vP = position; vWn = mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n float fSoft = 0.0; uniform float uNight; uniform float uWet; uniform float uTime; varying vec3 vP; varying vec3 vWn; ${vary}\n ${NOISE}`)
      .replace('#include <map_fragment>', `float fRough = 0.85; vec3 fc = vec3(0.5);\n ${paint}\n diffuseColor.rgb = fc;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = fRough;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = uNight * diffuseColor.rgb * 0.035;').replace('#include <lights_fragment_begin>', LIGHTS_BEGIN_OUT);
  };
  m.customProgramCacheKey = () => 'parkpaint' + key; return m;
}
const geometry = (P, N, I, more) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); for (const k in more) g.setAttribute(k, new THREE.Float32BufferAttribute(more[k][0], more[k][1])); g.setIndex(I); if (!N) g.computeVertexNormals(); return g; };

// ---------------------------------------------------------------- the log: a trunk that has lain in the water for years, a stub of a branch
export const LOG = { r: 0.13, y: (x, z) => sqrt(max(0, 0.0169 - x * x)) + 0.006 - 0.02 * z * z };
function logShape() {
  const P = [], I = [], S = [], tube = (nz, nr, f, r0, end) => { const o = P.length / 3; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nr; i++) { const a = i / nr * TAU, p = f(j / nz, a); P.push(...p); S.push(0, j / nz); } for (let j = 0; j < nz; j++) for (let i = 0; i < nr; i++) { const a = o + j * (nr + 1) + i, b = a + 1, c = a + nr + 1, d = c + 1; I.push(a, b, d, a, d, c); }
    for (const [j, w] of end) { const c = P.length / 3, m = f(j, 0), n = f(j, PI); P.push((m[0] + n[0]) / 2, (m[1] + n[1]) / 2, (m[2] + n[2]) / 2); S.push(1, 0); for (let i = 0; i <= nr; i++) { P.push(...f(j, i / nr * TAU)); S.push(1, 1); } for (let i = 0; i < nr; i++) if (w) I.push(c, c + 1 + i, c + 2 + i); else I.push(c, c + 2 + i, c + 1 + i); } };
  const rough = (a, z) => 1 + 0.035 * sin(a * 3 + z * 4) + 0.02 * sin(a * 7 - z * 9 + 1) + 0.014 * sin(a * 12 + z * 21);
  tube(22, 18, (t, a) => { const z = -0.96 + t * 1.92, r = (0.13 - 0.03 * z * z * (z > 0 ? 1.4 : 0.8) + 0.012 * max(0, 1 - Math.abs(z - 0.3) * 6)) * rough(a, z), jag = t === 0 || t === 1 ? 0.012 * sin(a * 5) + 0.012 * sin(a * 2 + 1) + 0.006 * sin(a * 11) : 0; return [sin(a) * r + 0.045 * sin(z * 2.3), cos(a) * r * 0.98 + 0.006 - 0.02 * z * z, z + jag]; }, 0, [[0, true], [1, false]]);
  // the stub leaves the trunk on one side, upwards
  const at = [0.075, 0.06, 0.3], d = [0.6, 0.62, 0.5], l = hypot(...d), D = d.map((v) => v / l), X = [D[2] / hypot(D[0], D[2]), 0, -D[0] / hypot(D[0], D[2])], Y = [D[1] * X[2] - D[2] * X[1], D[2] * X[0] - D[0] * X[2], D[0] * X[1] - D[1] * X[0]];
  tube(6, 10, (t, a) => { const r = (0.05 - 0.026 * t ** 0.6) * rough(a, t), q = t * 0.24, b = 0.03 * t * t; return [0, 1, 2].map((k) => at[k] + D[k] * q + X[k] * cos(a) * r + Y[k] * sin(a) * r + (k === 1 ? b : 0)); }, 0, [[1, false]]);
  // (seams of the tubes: the same normal on both sides)
  const g = geometry(P, null, I, { aS: [S, 2] }); const N = g.attributes.normal, seen = new Map(); for (let i = 0; i < N.count; i++) { if (S[i * 2]) continue; const k = P.slice(i * 3, i * 3 + 3).map((v) => Math.round(v * 1e4)).join(); const e = seen.get(k); if (e === undefined) seen.set(k, i); else { const n = [0, 1, 2].map((c) => N.array[i * 3 + c] + N.array[e * 3 + c]), q = hypot(...n) || 1; for (let c = 0; c < 3; c++) N.array[i * 3 + c] = N.array[e * 3 + c] = n[c] / q; } } return g;
}
const LOGPAINT = /* glsl */`
  { float a = atan(vP.x - 0.045 * sin(vP.z * 2.3), vP.y), cut = vS.x; float n1 = n3(vP * vec3(26.0, 26.0, 7.0)), n4 = n3(vP * 70.0), up = normalize(vWn).y;
    // furrows of the bark along the trunk, plates between them; where the bark has come off the wood is pale and smooth
    float f = n3(vec3(a * 7.0 + 0.8 * n1, vP.z * 5.0, 3.0)), furrow = smoothstep(0.42, 0.56, abs(fract(a * 3.6 + n1 * 0.9 + 0.35 * sin(vP.z * 17.0)) - 0.5) * 2.0 * 0.8 + f * 0.35), bare = smoothstep(0.6, 0.66, n3(vec3(a * 1.3, vP.z * 2.6, 8.0)));
    vec3 bark = mix(vec3(0.052, 0.04, 0.031), vec3(0.17, 0.135, 0.102), furrow) * (0.75 + 0.5 * n4), wood = mix(vec3(0.24, 0.195, 0.145), vec3(0.15, 0.115, 0.082), smoothstep(0.4, 0.75, n3(vec3(a * 16.0, vP.z * 3.0, 1.0)))); fc = mix(bark, wood, bare * 0.85);
    // moss on top, a dark wet edge at the water with a green line above it
    float moss = smoothstep(0.35, 0.8, up) * smoothstep(0.42, 0.62, n3(vP * vec3(11.0, 11.0, 6.0) + 4.0) + 0.12 * n4) * (1.0 - bare); fc = mix(fc, mix(vec3(0.05, 0.07, 0.02), vec3(0.13, 0.17, 0.045), n4), moss * 0.9);
    float w = smoothstep(0.045, 0.01, vP.y + 0.02 * (n1 - 0.5)); fc = mix(fc, vec3(0.05, 0.06, 0.03), 0.55 * smoothstep(0.075, 0.04, vP.y + 0.03 * (n4 - 0.5)) * (1.0 - w)); fc *= 1.0 - 0.6 * w; fRough = mix(0.92, 0.3, w); fRough = mix(fRough, 1.0, moss);
    if (cut > 0.5) { float r = vS.y, ring = 0.5 + 0.5 * sin(r * 46.0 + n1 * 5.0); fc = mix(vec3(0.23, 0.17, 0.11), vec3(0.14, 0.1, 0.066), ring * 0.7) * (0.6 + 0.5 * n4) * mix(0.55, 1.0, smoothstep(0.0, 0.25, r)); fc = mix(fc, vec3(0.05, 0.04, 0.03), smoothstep(0.9, 0.96, r)); fc *= 1.0 - 0.5 * w; } }`;

// ---------------------------------------------------------------- a butterfly: two pairs of wings on one body
// kinds: 0 small white, 1 swallowtail (with tails), 2 grass blue, 3 bluebottle, 4 copper
export const FLIES = [{ k: 0, s: 0.78 }, { k: 1, s: 1.35 }, { k: 2, s: 0.5 }, { k: 3, s: 1.15 }, { k: 4, s: 0.62 }];
const FORE = [[0.0012, 0.0045], [0.008, 0.0125], [0.017, 0.0205], [0.026, 0.0268], [0.0325, 0.0285], [0.0352, 0.0252], [0.0338, 0.0185], [0.0312, 0.0105], [0.0278, 0.0036], [0.0165, -0.0006], [0.0012, -0.002]], HIND = [[0.0012, 0.002], [0.0125, 0.0026], [0.0222, 0.0014], [0.0282, -0.0042], [0.0292, -0.0112], [0.0262, -0.0178], [0.0208, -0.0226], [0.0145, -0.0248], [0.0078, -0.0222], [0.0036, -0.0146], [0.0012, -0.006]];
function flyShape() {
  const P = [], N = [], I = [], W = [], A = [], round = (L) => { const o = []; for (let i = 0; i < L.length - 1; i++) { const a = L[max(0, i - 1)], b = L[i], c = L[i + 1], d = L[min(L.length - 1, i + 2)]; for (let k = 0; k < 2; k++) { const t = k / 2, q = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); o.push([q(0), q(1)]); } } o.push(L[L.length - 1]); return o; };
  const wing = (L, s, kind, y) => { const o = P.length / 3, R = [0.001, kind === 1 ? 0.0015 : -0.001], Q = round(L); for (const f of [0, 0.55, 1]) for (const p of Q) { P.push((R[0] + (p[0] - R[0]) * f) * s, y, R[1] + (p[1] - R[1]) * f); N.push(0, 1, 0); W.push(kind * s, f); } const n = Q.length; for (let j = 0; j < 2; j++) for (let i = 0; i < n - 1; i++) { const a = o + j * n + i, b = a + 1, c = a + n, d = c + 1; I.push(a, c, d, a, d, b); } };
  for (const s of [1, -1]) { wing(HIND, s, 2, -0.0003); wing(FORE, s, 1, 0.0002); const o = P.length / 3; for (const [x, z, e] of [[0.0232, -0.0212, 0.9], [0.0176, -0.0245, 0.9], [0.0222, -0.031, 1], [0.0186, -0.0312, 1], [0.0232, -0.0372, 1], [0.0196, -0.0376, 1]]) { P.push(x * s, -0.0003, z); N.push(0, 1, 0); W.push(3 * s, e); } for (const k of [0, 2]) I.push(o + k, o + k + 1, o + k + 3, o + k, o + k + 3, o + k + 2); }
  // body: abdomen, thorax, head with its eyes, two feelers with a knob
  const rings = [[-0.0165, -0.0012, 0.0004], [-0.0135, -0.0009, 0.0013], [-0.008, -0.0002, 0.0017], [-0.0035, 0.0002, 0.0013], [-0.001, 0.0004, 0.0021], [0.0035, 0.0006, 0.0024], [0.0068, 0.0005, 0.0015], [0.0082, 0.0005, 0.0017], [0.0098, 0.0003, 0.0009], [0.0104, 0.0002, 0.0002]], o = P.length / 3, n = 7; for (const [z, y, r] of rings) for (let i = 0; i < n; i++) { const a = i / n * TAU; P.push(cos(a) * r, y + sin(a) * r, z); N.push(cos(a), sin(a), 0); W.push(0, 0); } for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) { const a = o + j * n + i, b = o + j * n + (i + 1) % n; I.push(a, b, b + n, a, b + n, a + n); }
  for (const s of [1, -1]) { const q = P.length / 3; for (const [x, y, z, w] of [[0.0006, 0.0012, 0.0095, 0.00012], [0.0036, 0.0042, 0.0155, 0.00012], [0.0068, 0.0052, 0.0205, 0.00016], [0.0077, 0.0053, 0.0219, 0.0004], [0.0083, 0.0053, 0.0228, 0.0002]]) for (const e of [-1, 1]) { P.push((x + e * w) * s, y, z - e * w * 0.4); N.push(0, 1, 0); W.push(0, 1); } for (let k = 0; k < 4; k++) { const a = q + k * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } } void A;
  return geometry(P, N, I, { aW: [W, 2] });
}
const FLYVERT = /* glsl */`
  attribute vec2 aW; attribute vec4 aFly; // aFly: how far the fore and the hind wings are up, which kind, a number of its own
  vec3 flap(vec3 p, vec3 q) { float w = abs(aW.x), s = sign(aW.x); if (w < 0.5) return q; float r = min(1.0, abs(p.x) / 0.033), a = (w < 1.5 ? aFly.x : aFly.y) - 0.16 * r * r * aFly.x, c = cos(a), d = sin(a); if (q == p) { if (w > 2.5 && aFly.z != 1.0) return vec3(0.0); return vec3(p.x * c, p.y + abs(p.x) * d, p.z); } return vec3(-s * d, c, 0.0); }`;
const FLYPAINT = /* glsl */`
  { float w = abs(vW.x), e = vW.y; int k = int(vK.x + 0.5); vec2 p = vec2(abs(vP.x), vP.z) / 0.035; float n = n3(vec3(p * 60.0, vK.y * 40.0)); fRough = 0.75;
    if (w < 0.5) { vec3 b = k == 0 ? vec3(0.1) : k == 1 ? mix(vec3(0.02), vec3(0.5, 0.4, 0.12), step(0.0009, abs(vP.x))) : k == 2 ? vec3(0.12, 0.14, 0.2) : k == 3 ? vec3(0.02, 0.025, 0.03) : vec3(0.14, 0.09, 0.05); fc = e > 0.5 ? vec3(0.02) : b * (0.7 + 0.6 * n); if (e < 0.5 && vP.z > 0.0068) fc = mix(fc, vec3(0.03, 0.02, 0.015), 0.7); }
    else {
      bool fore = w < 1.5; vec2 q = p - (fore ? vec2(0.0, -0.03) : vec2(0.0, 0.04)); float a = atan(q.y, q.x), r = length(q), v = fore ? (a + 0.12) / 0.92 : (a + 1.55) / 1.7, x = abs(fract(v * (fore ? 7.0 : 6.0)) - 0.5) * 2.0, vein = smoothstep(0.86, 0.97, x) * smoothstep(0.3, 0.45, r) + smoothstep(0.03, 0.012, abs(length((q - (fore ? vec2(0.3, 0.2) : vec2(0.26, -0.16))) * vec2(1.0, 1.5)) - 0.2)) * 0.8; vein = clamp(vein, 0.0, 1.0); float edge = smoothstep(0.86, 0.93, e + 0.03 * n);
      if (k == 0) { fc = vec3(0.74, 0.74, 0.68); if (!fore) fc = mix(fc, vec3(0.72, 0.68, 0.46), 0.35); fc *= 1.0 - 0.14 * vein; if (fore) { fc = mix(fc, vec3(0.07), smoothstep(0.98, 1.08, r + 0.2 * p.y + 0.05 * n)); fc = mix(fc, vec3(0.08), smoothstep(0.075, 0.055, length(p - vec2(0.68, 0.32)))); } else fc = mix(fc, vec3(0.1), 0.8 * smoothstep(0.06, 0.045, length(p - vec2(0.6, 0.0)))); }
      else if (k == 1) { fc = vec3(0.72, 0.64, 0.34); float dark = max(vein, edge); if (fore) dark = max(dark, max(smoothstep(0.5, 0.35, r) * step(0.4, fract(r * 9.0)), smoothstep(0.93, 0.95, e) )); dark = max(dark, smoothstep(0.74, 0.77, e) * smoothstep(0.87, 0.84, e)); fc = mix(fc, vec3(0.018, 0.016, 0.018), dark); if (!fore) { if (e > 0.7 && e < 0.8) fc = mix(fc, vec3(0.08, 0.2, 0.5), smoothstep(0.7, 0.3, x) * step(p.y, -0.1)); fc = mix(fc, vec3(0.75, 0.2, 0.04), smoothstep(0.1, 0.075, length(p - vec2(0.36, -0.56)))); } if (w > 2.5) fc = vec3(0.02); }
      else if (k == 2) { fc = mix(vec3(0.24, 0.34, 0.66), vec3(0.4, 0.5, 0.75), smoothstep(0.7, 0.1, r)) * (1.0 - 0.25 * vein); fc = mix(fc, vec3(0.06, 0.06, 0.08), smoothstep(0.78, 0.9, e)); fc = mix(fc, vec3(0.6), smoothstep(0.96, 0.98, e)); if (!gl_FrontFacing) { fc = vec3(0.5, 0.49, 0.46); fc = mix(fc, vec3(0.12), smoothstep(0.035, 0.02, abs(e - 0.72)) * smoothstep(0.55, 0.3, x)); } }
      else if (k == 3) { fc = vec3(0.016, 0.015, 0.02); float band = fore ? smoothstep(0.13, 0.1, abs((p.x * 0.78 - p.y * 0.62) - 0.24 + 0.1 * p.y)) : smoothstep(0.14, 0.11, abs((p.x * 0.86 - p.y * 0.5) - 0.42)) * smoothstep(-0.5, -0.35, p.y); fc = mix(fc, vec3(0.07, 0.42, 0.44), band * (1.0 - vein) * smoothstep(0.93, 0.85, e)); fRough = 0.5; if (!fore) fc = mix(fc, vec3(0.1, 0.4, 0.45), smoothstep(0.035, 0.025, abs(e - 0.88)) * smoothstep(0.6, 0.4, x)); }
      else { fc = fore ? vec3(0.62, 0.2, 0.03) : vec3(0.09, 0.06, 0.045); vec2 c = vec2(0.0); float sp = 0.0; if (fore) for (int i = 0; i < 7; i++) { float t = float(i); c = i < 5 ? vec2(0.55 + 0.05 * sin(t * 2.0), 0.08 + 0.13 * t) : vec2(0.18 + 0.16 * (t - 5.0), 0.1 + 0.12 * (t - 5.0)); sp = max(sp, smoothstep(0.045, 0.03, length(p - c))); } fc = mix(fc, vec3(0.03), max(sp, max(0.35 * vein, smoothstep(0.82, 0.88, e)))); if (!fore) fc = mix(fc, vec3(0.6, 0.2, 0.03), smoothstep(0.7, 0.75, e) * smoothstep(0.93, 0.88, e) * step(p.y, -0.05)); }
      fc *= 0.88 + 0.24 * n; fSoft = 1.0; } }`;

// ---------------------------------------------------------------- all of them
export class Creatures {
  constructor(scene) {
    const grp = (this.group = new THREE.Group()); grp.name = 'parkanimals'; grp.matrixAutoUpdate = false; this.at = new THREE.Vector3();
    this.fowl = new Flock('fowl', { duck: CAP.fowl, goose: 40, duckling: 48 }, CAP.fowl); this.herd = new Herd('critters', QB.length, CAP.sq + CAP.tt, { squirrel: { cap: CAP.sq, cell: 0.0011, size: 0.42 }, turtle: { cap: CAP.tt, cell: 0.001, size: 0.5, layers: 0 } });
    this.sq = new SquirrelPose(); this.tt = new TurtlePose(); this.wind = { wind: 0.7 }; this.q = {}; this.o = {}; this.f = 0;
    const mk = (g, m, n, cast) => { const e = new THREE.InstancedMesh(g, m, n); e.instanceMatrix.setUsage(THREE.DynamicDrawUsage); e.frustumCulled = false; e.matrixAutoUpdate = false; e.castShadow = cast; e.receiveShadow = true; e.layers.enable(LAYER_REFLECT); e.visible = false; e.raycast = () => {}; e.count = 0; grp.add(e); return e; };
    this.logs = mk(logShape(), painted({ key: 'log', vary: 'varying vec2 vS;', vert: 'attribute vec2 aS;', normal: '(vS = aS, normal)', paint: LOGPAINT }), CAP.log, true); this.logs.name = 'parklogs';
    const fg = flyShape(); this.fa = new THREE.InstancedBufferAttribute(new Float32Array(CAP.fly * 4), 4); this.fa.setUsage(THREE.DynamicDrawUsage); fg.setAttribute('aFly', this.fa); this.flies = mk(fg, painted({ key: 'fly', vary: 'varying vec2 vW; varying vec2 vK;', vert: FLYVERT, place: '(vW = aW, vK = aFly.zw, flap(position, position))', normal: 'flap(position, vec3(9.0))', paint: FLYPAINT, side: THREE.DoubleSide }), CAP.fly, false); this.flies.name = 'butterflies';
    grp.add(this.fowl.herd.group, this.herd.group); scene.add(grp); this.m4 = new THREE.Matrix4(); this.v = new THREE.Vector3(); this.qt = new THREE.Quaternion(); this.eu = new THREE.Euler(0, 0, 0, 'YXZ'); this.sv = new THREE.Vector3();
  }
  begin(cam, dt) { const p = cam.position; this.f++; this.dt = dt; this.cp = p; this.at.set(Math.round(p.x), Math.round(p.y), Math.round(p.z)); this.fowl.begin(this.at); this.herd.begin(this.at); this.nl = this.nf = 0; }
  end() {
    this.fowl.end(); this.herd.end();
    for (const [m, n] of [[this.logs, this.nl], [this.flies, this.nf]]) { m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true; } } if (this.nf) { this.fa.clearUpdateRanges(); this.fa.addUpdateRange(0, this.nf * 4); this.fa.needsUpdate = true; }
  }
  dist(x, y, z) { const p = this.cp; return hypot(x - p.x, y - p.y, z - p.z); }
  put(m, i, x, y, z, yaw, pitch, roll, s) { this.m4.compose(this.v.set(x, y, z), this.qt.setFromEuler(this.eu.set(pitch, yaw, roll)), this.sv.set(s, s, s)).toArray(m.instanceMatrix.array, i * 16); }
  // (far ones are moved at every second or third picture)
  bones(kind, P, a, q, d, s, x, y, z) {
    const dt = this.dt; a.dtA = (a.dtA || 0) + dt; const every = d < 14 ? 1 : d < 32 ? 2 : 3; if (!a.M || dt > 0 && (this.f + a.seed) % every === 0) { P.pose(a, q, a.M ? a.dtA : 1, s); a.dtA = 0; (a.M || (a.M = new Float32Array(P.M.length))).set(P.M); }
    const A = this.at; return this.herd.add(kind, a.M, a.cv, d, s, this.wind, x - A.x, y - A.y, z - A.z);
  }
  squirrel(a) {
    if (!a.cv) a.cv = coatVec(a.c, SQUIRREL, (a.seed % 997) / 997); const q = this.q, tree = a.st === 'climb' || a.st === 'cling'; q.m = tree ? a.st : a.run ? 'run' : a.st === 'sit' ? 'sit' : a.look > 0 ? 'stand' : 'dig'; q.ph = a.ph; q.fast = a.fast; q.up = a.dir;
    return this.bones('squirrel', this.sq, a, q, this.dist(a.x, a.y, a.z), a.sc, a.x, a.y, a.z);
  }
  // ducks and geese: what they are doing, in the words of birdpose.js
  bird(a, C) {
    const q = this.o, act = a.act, go = a.v > 0.34; q.wet = a.wet; q.fast = false; q.flare = !a.wet && a.fl > 0.05 ? a.fl : 0; q.call = a.call > 0 ? a.call : 0; q.lie = false; q.low = false; q.glide = 0;
    if (a.wet) q.m = go ? 'swim' : act === 'dabble' ? 'dabble' : act === 'preen' ? 'preen' : act === 'sleep' ? 'sleep' : 'swim'; else q.m = a.v > 0.07 ? 'walk' : act === 'graze' ? 'graze' : act === 'preen' ? 'preen' : act === 'sleep' ? 'sleep' : act === 'rest' ? 'rest' : 'stand';
    const body = C.body; return this.fowl.bird(a, body, C, body === 'goose' ? a.sc / 1.47 : body === 'duckling' ? a.sc / 0.43 : a.sc, q, this.dt, this.dist(a.x, a.y, a.z), a, a.ground);
  }
  turtle(a, q, x, y, z) { if (!a.cv) a.cv = coatVec(a.c, TURTLE, (a.seed % 997) / 997); return this.bones('turtle', this.tt, a, q, this.dist(x, y, z), a.s, x, y, z); }
  log(h) { if (this.nl < CAP.log) this.put(this.logs, this.nl++, h.x, h.y + 0.01, h.z, h.yaw, h.tilt, 0, h.s); }
  // wings beat in bursts with short glides between them; sitting, most fold them above the back
  fly(a) {
    if (this.nf >= CAP.fly) return; const F = a.c, i = this.nf++, w = a.w, small = F.s < 0.7 ? 1.25 : F.s > 1 ? 0.62 : 1; let u, l, bob = 0, p; if (a.st === 'sit') { u = l = F.k === 3 ? 1.45 : clamp(0.35 + 1.25 * a.o, 0.2, 1.48); p = -0.12; } else { const g = clamp((sin(w * 1.7 + a.seed) - 0.45) * 4, 0, 1), f = w * 27 * small; u = (0.32 + 1.02 * sin(f)) * (1 - g) + 0.3 * g; l = (0.28 + 0.9 * sin(f - 0.55)) * (1 - g) + 0.24 * g; bob = -0.007 * F.s * sin(f - 0.4) * (1 - g); p = -0.22 + 0.12 * sin(f) * (1 - g); }
    this.put(this.flies, i, a.x, a.y + bob + 0.003 * F.s, a.z, a.yaw, p, a.st === 'sit' ? 0 : 0.35 * sin(w * 5.3), F.s * a.sc); this.fa.setXYZW(i, u, l, F.k, (a.seed % 89) / 89);
  }
}
