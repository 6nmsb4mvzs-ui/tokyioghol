// Draws every plant of the city: trees, bushes, reeds, flowers, grass.
//
// Plants are kept in batches (a streamed chunk's, or a 40 m square of a park). When the camera
// has moved a little, the batches in view are gone through and each plant is put on the list of
// the shape it needs at its distance: close by with boughs, twigs and all its leaf tufts, further
// off with fewer and bigger ones, far away as crossed pictures of itself. One draw call per shape
// draws all of its copies. The sun's shadow map has lists of its own (simpler shapes, all round
// the player).
import * as THREE from 'three';
import { U, GLSL_PERC_V, INDOOR_DECAY } from '../../gfx/materials.js';
import { L } from '../../gfx/textures.js';
import { GRID, FAR, leafTexture, farTexture, C } from './atlas.js';
import { SPECIES, PLANTS, growTree, farTree, K } from './grow.js';
import { PAL, NPAL, paletteData, groundOf } from './season.js';
import { LAYER_VIEW, LAYER_REFLECT } from '../visibility.js';
import { LAYER_SHADOW, LAYER_SHADOW_FAR, castsRound } from '../../gfx/shadows.js';
import { yearDay } from '../climate.js';

export const FU = {
  uLeaf: { value: null }, uFar: { value: null }, uPal: { value: null }, uFarN: { value: new THREE.Vector2(FAR.cols, 4) },
  uSnow: U.uSnow, uFloraMax: { value: 300 },
};

const VERT_HEAD = /* glsl */`
  attribute vec4 aA; attribute vec4 aB; attribute vec4 iP; attribute vec4 iS;
  uniform float uTime; uniform float uWind; uniform highp sampler2D uPal;
  vec4 palAt(int row, int k) { return texelFetch(uPal, ivec2(k, row), 0); }
  float fh(float n) { return fract(sin(n) * 43758.5453); }
  vec3 floraAt(vec3 p, float full, float flowers, out float gone) {
    float kind = aB.x; vec3 q = p; gone = 0.0;
    float rnd = aA.w * 0.92 + 0.04;
    // leaves fall one tuft after the other; the winter twigs come out as they go
    float on = kind == ${K.leaf}.0 ? smoothstep(rnd - 0.06, rnd + 0.06, full * 1.12 - 0.06) : kind == ${K.farLeaf}.0 ? smoothstep(0.02, 0.4, full)
      : kind == ${K.twig}.0 ? 1.0 - smoothstep(0.25, 0.75, full) : kind == ${K.farBare}.0 ? 1.0 - smoothstep(0.2, 0.6, full) : (kind == ${K.ever}.0 && aB.y > ${C.daisy - 0.5} && aB.y < ${C.lavender + 1.5} || kind == ${K.ever}.0 && aB.y > ${C.pad - 0.5}) ? step(0.03, full) * min(1.0, full * 1.4) : 1.0;
    if (kind > 0.5) q = mix(aA.xyz, p, on);
    gone = 1.0 - on;
    q *= vec3(iS.x, iS.y, iS.x);
    float c = cos(iP.w), s = sin(iP.w);
    q = vec3(q.x * c + q.z * s, q.y, -q.x * s + q.z * c);
    // the wind: the whole plant leans and swings, its tufts flutter
    float ph = iP.x * 0.13 + iP.z * 0.11, g = 0.6 + 0.4 * sin(uTime * 0.37 + iP.x * 0.02 + iP.z * 0.017);
    float w = uWind * aB.w * g, hh = min(q.y, 14.0);
    q.x += (sin(uTime * 0.9 + ph) * 0.045 + 0.03) * hh * w; q.z += cos(uTime * 0.73 + ph * 1.7) * 0.03 * hh * w;
    if (kind > 0.5) { float f = uTime * 2.6 + aA.x * 3.1 + aA.z * 2.3 + ph * 5.0; q += vec3(sin(f), 0.5 * sin(f * 1.3 + 1.0), cos(f * 0.9)) * 0.035 * w * (1.0 + (p.y - aA.y)); }
    return q + iP.xyz;
  }`;

function patch(shader, depth) {
  Object.assign(shader.uniforms, FU);
  for (const k of ['uTime', 'uWind', 'uWet', 'uNight', 'uAlbedoArr', 'uPBreath']) shader.uniforms[k] = U[k];
  shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>
      ${VERT_HEAD}
      varying vec2 vLUv; varying vec4 vLK; ${depth ? '' : 'varying float vEdge; varying vec3 vBk; varying vec3 vCa; varying vec3 vCb; varying vec4 vFa; varying vec3 vFb; varying vec3 vWN; varying float vHue; varying float vCell; varying vec3 vWp;'}
      uniform vec2 uFarN; ${depth ? '' : GLSL_PERC_V}`)
    .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      { float c = cos(iP.w), s = sin(iP.w); objectNormal = vec3(objectNormal.x * c + objectNormal.z * s, objectNormal.y, -objectNormal.x * s + objectNormal.z * c); }`)
    .replace('#include <begin_vertex>', /* glsl */`
      int pr = int(iS.z + 0.5); vec4 P0 = palAt(pr, 0), P1 = palAt(pr, 1), P2 = palAt(pr, 2), P3 = palAt(pr, 3), P4 = palAt(pr, 4);
      float gone; vec3 transformed = floraAt(position, P0.w, P1.w, gone);
      float cell = aB.y, kind = aB.x;
      // a tree that flowers before its leaves wears blossom in place of them
      if (kind == ${K.leaf}.0 && P2.w > 0.5) cell = ${C.blossom}.0;
      if (kind == ${K.farLeaf}.0 && P2.w > 0.5) cell += 2.0;
      vec2 gN = kind > ${K.twig + 0.5} ? uFarN : vec2(${GRID}.0);
      vLUv = kind < 0.5 ? uv : (vec2(mod(cell, gN.x), floor(cell / gN.x + 0.0001)) + clamp(uv, 0.012, 0.988)) / gN;
      vLK = vec4(kind, aB.z, P1.w, gone); ${depth ? '' : 'vCell = aB.y;'}
      ${depth ? '' : `vEdge = (kind == ${K.leaf}.0 || kind == ${K.ever}.0) && aB.y < ${C.fern}.0 ? 1.0 : kind == ${K.ever}.0 && aB.y == ${C.hedge}.0 ? 2.0 : 0.0;`}
      ${depth ? '' : `
      float h0 = fh(iP.x * 1.7 + iP.z * 3.1), h1 = fh(iP.x * 5.3 - iP.z * 1.9 + 2.0), h2 = fh(aA.x * 9.1 + aA.y * 3.7 + iP.x);
      vHue = (h0 - 0.5) * 0.34 + (h2 - 0.5) * 0.22;
      float lt = 0.86 + 0.26 * h1 + (h2 - 0.5) * 0.14;
      bool wood = kind < 0.5 || kind == ${K.twig}.0 || kind == ${K.farBare}.0;
      vCa = wood ? P4.rgb * (1.25 + 0.5 * h1) : P0.rgb * lt; vCb = wood ? vCa : P1.rgb * lt; vFa = vec4(P2.rgb, wood ? 1.0 : 0.0); vFb = P3.rgb;
      vBk = P4.rgb * 0.85; vWN = objectNormal; vWp = transformed;`}`);
  if (!depth) shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      if (uPBreath > 0.0005) { mvPosition.xyz += mat3(viewMatrix) * percBreath(transformed); gl_Position = projectionMatrix * mvPosition; }`);
  const alpha = /* glsl */`
      vec4 lt4 = vec4(0.5, 0.5, 0.0, 1.0);
      if (vLK.x > ${K.twig + 0.5}) lt4 = texture2D(uFar, vLUv); else if (vLK.x > 0.5) lt4 = texture2D(uLeaf, vLUv);
      if (vLK.x > 0.5) {
        // smaller mip levels thin the leaves out: made up for here, or trees would go bald with distance
        vec2 tx = vLUv * vec2(textureSize(uLeaf, 0)); if (vLK.x > ${K.twig + 0.5}) tx = vLUv * vec2(textureSize(uFar, 0));
        float ml = max(0.0, 0.5 * log2(max(dot(dFdx(tx), dFdx(tx)), dot(dFdy(tx), dFdy(tx))) + 1e-6));
        lt4.a *= 1.0 + ml * (vLK.x == 3.0 ? 0.16 : 0.28);
        if (vLK.w > 0.97) discard;
        ${depth ? '' : `// (a tuft seen from the edge would be a hard line: it fades out)
        // (of a clipped hedge only the outsides: the back of its far side would stand up over its top)
        if (vEdge > 1.5) { if (!gl_FrontFacing) discard; }
        else if (vEdge > 0.5) lt4.a *= smoothstep(0.05, 0.34, abs(dot(normalize(cross(dFdx(vWp), dFdy(vWp))), normalize(cameraPosition - vWp))));
        // (nor does one hang right before the eye)
        lt4.a *= smoothstep(0.45, 1.5, distance(cameraPosition, vWp));`}
      }`;
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D uLeaf; uniform sampler2D uFar; uniform sampler2DArray uAlbedoArr; uniform float uWet; uniform float uSnow; uniform float uNight;
      varying vec2 vLUv; varying vec4 vLK; ${depth ? '' : 'varying float vEdge; varying vec3 vBk; varying vec3 vCa; varying vec3 vCb; varying vec4 vFa; varying vec3 vFb; varying vec3 vWN; varying float vHue; varying float vCell; varying vec3 vWp;'}`);
  if (depth) { shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `${alpha}\n if (lt4.a < 0.42) discard;`); return; }
  shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', /* glsl */`${alpha}
      float gl = 0.0;
      if (vLK.x < 0.5) {
        vec3 bk = texture(uAlbedoArr, vec3(vLUv * vec2(1.0, 0.5), ${L.BARK}.0)).rgb;
        diffuseColor.rgb = vCa * (0.35 + 6.0 * dot(bk, vec3(0.333)) * 1.6) * vLK.y;
        // moss on the shady foot of old trunks
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.2, 0.05), smoothstep(0.35, 0.9, sin(vWp.x * 2.1 + vWp.y * 3.0) * 0.5 + 0.5 - vLUv.y * 0.5) * 0.45);
      } else {
        float lum = 0.24 + 1.02 * lt4.r;
        vec3 leafC = mix(vCa, vCb, clamp(lt4.g * 0.9 + vHue, 0.0, 1.0)) * lum;
        vec3 flowC = mix(vFa.rgb, vFb, clamp(lt4.g * 0.8 + (lt4.r - 0.5) * 0.8, 0.0, 1.0)) * (0.5 + 0.55 * lt4.r);
        // (the eye of a flower)
        float eye = smoothstep(0.3, 0.42, lt4.b) * (1.0 - smoothstep(0.58, 0.7, lt4.b));
        flowC = mix(flowC, vec3(0.95, 0.62, 0.08) * lt4.r, eye);
        diffuseColor.rgb = mix(leafC, vFa.a > 0.5 ? vCa * (0.28 + 0.55 * lt4.r) : flowC, vFa.a > 0.5 ? 1.0 : smoothstep(0.12, 0.4, lt4.b) * step(0.5, vLK.z + (vLK.x > ${K.twig + 0.5} ? 0.0 : 0.0)));
        // (boughs in the far picture of a crown)
        if (vLK.x > ${K.twig + 0.5}) diffuseColor.rgb = mix(diffuseColor.rgb, vBk * (0.3 + lt4.r), smoothstep(0.8, 0.93, lt4.g) * smoothstep(0.55, 0.8, lt4.b));
        diffuseColor.rgb *= vLK.y;
        gl = 0.16 * lt4.r;
      }
      diffuseColor.a = lt4.a;
      diffuseColor.rgb *= mix(1.0, 0.74, smoothstep(0.05, 0.6, uWet)); gl = max(gl, 0.34 * smoothstep(0.05, 0.6, uWet));
      if (uSnow > 0.01) { float sn = uSnow * smoothstep(0.15, 0.75, vWN.y + (lt4.r - 0.5) * 0.7 + (vLK.x > ${K.twig + 0.5} ? -0.1 : 0.0)); /* (upright blades carry it only in streaks) */ if (vCell > ${C.grass - 0.5} && vCell < ${C.cattail + 0.5}) sn *= 0.1 + 0.5 * smoothstep(0.45, 0.8, lt4.r); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.9, 0.96), clamp(sn, 0.0, 0.95)); }`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.96, 0.4, gl);')
    .replace('#include <normal_fragment_begin>', /* glsl */`
      vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;
      #if NUM_DIR_LIGHTS > 0
      // leaves let the light through: they are lit a little even from behind
      if (vLK.x > 0.5) normal = normalize(normal + directionalLights[0].direction * 0.42);
      #endif`)
    .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getPointLightInfo( pointLight, geometryPosition, directLight );', 'getPointLightInfo( pointLight, geometryPosition, directLight ); if ( pointLight.decay > 2.001 ) directLight.color = vec3( 0.0 );')
      // where one spray of leaves passes through another its shadow would end in a ruled line:
      // every painted leaf stands a little nearer to the sun or further off, so it ends leaf by leaf
      .replace('sunShade( 0.0 )', 'sunShade( ( 0.5 - lt4.g ) * 1.4 )'));
}
void INDOOR_DECAY;

export function floraMaterials() {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, side: THREE.DoubleSide, alphaTest: 0.4, alphaToCoverage: true,
    // (the soft leaf edges only choose samples: the picture itself stays opaque)
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  m.onBeforeCompile = (s) => patch(s, false); m.customProgramCacheKey = () => 'flora';
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  d.onBeforeCompile = (s) => patch(s, true); d.customProgramCacheKey = () => 'floraD';
  return { m, d };
}

// ---------------------------------------------------------------- shapes
const toGeometry = (g) => {
  const q = new THREE.BufferGeometry(), f = (a, k) => new THREE.BufferAttribute(new Float32Array(a), k);
  q.setAttribute('position', f(g.p, 3)); q.setAttribute('normal', f(g.n, 3)); q.setAttribute('uv', f(g.uv, 2)); q.setAttribute('aA', f(g.a, 4)); q.setAttribute('aB', f(g.b, 4));
  q.setIndex(new THREE.BufferAttribute(g.p.length / 3 < 65536 ? new Uint16Array(g.i) : new Uint32Array(g.i), 1));
  return q;
};
// every shape there is: { name, lods: [Geo...], tree, d, R, H }. The far pictures of flowering trees
// take two more places (in blossom)
let BOOK = null;
export function book() {
  if (BOOK) return BOOK;
  const shapes = [], byName = {}, shots = [];
  for (const n in SPECIES) { byName[n] = []; for (let k = 0; k < SPECIES[n].n; k++) { const G = growTree(n, k); const c = shots.length * 2; shots.push(G.shot); if (SPECIES[n].spring) shots.push({ ...G.shot, cards: G.shot.cards.map((q) => [q[0], q[1], q[2], q[3], C.blossom, q[5], q[6]]) }); const far = farTree(G, c, c + 1); byName[n].push(shapes.length); shapes.push({ name: n, lods: [...G.geo, far], tree: true, d: 1e9, R: G.R, H: G.H, hb: G.hb, r0: G.r0, W: G.W }); } }
  for (const n in PLANTS) { byName[n] = []; const P = PLANTS[n]; for (let k = 0; k < P.n; k++) { byName[n].push(shapes.length); shapes.push({ name: n, lods: P.f(k), tree: false, d: P.d, R: P.R, H: P.h }); } }
  return (BOOK = { shapes, byName, shots });
}
export const variants = (name) => book().byName[name].length;
export const shapeOf = (name, k = 0) => { const B = book(), q = B.byName[name]; return B.shapes[q[k % q.length]]; };

const CS = 40;
export class Batch {
  constructor() { this.m = new Map(); this.n = 0; this.box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; }
  // yaw; s: size, sy: height (1 = as grown); pal: palette name; k: which of the shapes
  add(name, x, y, z, yaw, s, sy, pal, k = 0) {
    const q = book().byName[name], id = q[((k % q.length) + q.length) % q.length], S = BOOK.shapes[id];
    let a = this.m.get(id); if (!a) this.m.set(id, (a = []));
    a.push(x, y, z, yaw, s, sy, PAL[pal] || 0, S.H * sy); this.n++;
    const b = this.box, r = S.R * s; b[0] = Math.min(b[0], x - r); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], z - r); b[3] = Math.max(b[3], x + r); b[4] = Math.max(b[4], y + S.H * sy); b[5] = Math.max(b[5], z + r);
  }
  seal() { for (const [k, a] of this.m) if (Array.isArray(a)) this.m.set(k, new Float32Array(a)); const b = this.box; this.x = (b[0] + b[3]) / 2; this.y = (b[1] + b[4]) / 2; this.z = (b[2] + b[5]) / 2; this.r = Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) / 2; return this; }
}
// a batch that sorts what it is given into squares
export class Field {
  constructor() { this.q = new Map(); }
  add(name, x, y, z, ...r) { const k = Math.floor(x / CS) + ',' + Math.floor(z / CS); let b = this.q.get(k); if (!b) this.q.set(k, (b = new Batch())); b.add(name, x, y, z, ...r); }
  get list() { return [...this.q.values()]; }
}

const NEAR = { low: 0.62, medium: 0.8, high: 1, ultra: 1.35 };
export class Flora {
  constructor(scene) {
    const B = book(); this.scene = scene; this.group = new THREE.Group(); this.group.name = 'flora'; scene.add(this.group);
    FU.uLeaf.value = leafTexture(); const far = farTexture(B.shots); FU.uFar.value = far; FU.uFarN.value.set(FAR.cols, far.userData.rows);
    this.pal = new Float32Array(NPAL * 32); const t = new THREE.DataTexture(this.pal, 8, NPAL, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; FU.uPal.value = t;
    this.mats = floraMaterials(); this.batches = new Set(); this.q = 1; this.dirty = true; this.day = null; this.last = null; /* a day of the year a scene holds on to */ this.fix = null;
    this.stats = { plants: 0, near: 0, mid: 0, far: 0, shadow: 0, ms: 0 };
    // per shape and level a mesh for the view and one for the shadows
    this.view = []; this.shad = []; this.keep = [];
    B.shapes.forEach((s, i) => { const G = s.lods.map(toGeometry); this.view.push(G.map((g, l) => this.mesh(g, s, i, l, false))); this.shad.push(s.tree ? [null, this.mesh(G[1], s, i, 1, LAYER_SHADOW), this.mesh(G[2], s, i, 2, LAYER_SHADOW_FAR)] : [null, this.mesh(G[1], s, i, 1, true)]); });
    this.V = new THREE.Vector3();
  }
  mesh(g, s, i, l, shadow) {
    const q = new THREE.InstancedBufferGeometry(); q.index = g.index; for (const n in g.attributes) q.setAttribute(n, g.attributes[n]);
    q.instanceCount = 0; q.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    const m = new THREE.Mesh(q, this.mats.m); m.name = 'flora:' + s.name + i + '/' + l; m.frustumCulled = false; m.matrixAutoUpdate = false; m.raycast = () => {}; m.customDepthMaterial = this.mats.d;
    m.castShadow = !!shadow; m.receiveShadow = !shadow && !(s.tree && l === 2); m.visible = false; m.layers.set(shadow || LAYER_VIEW); if (!shadow && l > 0 && s.tree) m.layers.enable(LAYER_REFLECT);
    this.group.add(m); return { m, g: q, cap: 0, n: 0, a: null, b: null };
  }
  setQuality(preset) { this.q = NEAR[preset] || 1; this.dirty = true; }
  mount(b) { if (b.q && !(b instanceof Batch)) { for (const x of b.list) this.mount(x); return b; } if (!b.n) return b; b.seal(); this.batches.add(b); this.dirty = true; return b; }
  drop(b) { if (this.batches.delete(b)) this.dirty = true; }
  // the season (day of the game's calendar, counted on through the day)
  season(tod) {
    const y = this.fix ?? (yearDay(tod.day) + tod.hours / 24) % 365, k = Math.round(y * 4) / 4;
    if (k === this.day) return;
    this.day = k; paletteData(k, this.pal); FU.uPal.value.needsUpdate = true; this.ground = groundOf(k); this.dirty = true;
    U.uEarth.value.set(this.ground.dry, this.ground.fall, this.ground.fresh, this.ground.litter);
  }
  push(e, p, i) {
    if (e.n >= e.cap) {
      const cap = Math.max(32, e.cap * 2), a = new Float32Array(cap * 4), b = new Float32Array(cap * 4);
      if (e.a) { a.set(e.a.array); b.set(e.b.array); }
      e.a = new THREE.InstancedBufferAttribute(a, 4).setUsage(THREE.DynamicDrawUsage); e.b = new THREE.InstancedBufferAttribute(b, 4).setUsage(THREE.DynamicDrawUsage);
      e.g.dispose(); e.g.setAttribute('iP', e.a); e.g.setAttribute('iS', e.b); e.cap = cap;
    }
    const o = e.n++ * 4, A = e.a.array, B = e.b.array;
    A[o] = p[i]; A[o + 1] = p[i + 1]; A[o + 2] = p[i + 2]; A[o + 3] = p[i + 3]; B[o] = p[i + 4]; B[o + 1] = p[i + 5]; B[o + 2] = p[i + 6]; B[o + 3] = 0;
  }
  // sun: the blocks of space its two shadow maps look at (gfx/shadows.js)
  update(camera, fogCut, sun) {
    const c = camera.position, d = camera.getWorldDirection(this.V), L0 = this.last, N = sun.near.a, W = sun.wide.a;
    if (!this.dirty && L0 && Math.abs(L0.fov - camera.fov) < 1.5 && (L0.x - c.x) ** 2 + (L0.y - c.y) ** 2 + (L0.z - c.z) ** 2 < 2.2 && L0.sx * W[8] + L0.sy * W[9] + L0.sz * W[10] > 0.9999 && L0.dx * d.x + L0.dy * d.y + L0.dz * d.z > 0.9975) return;
    this.last = { x: c.x, y: c.y, z: c.z, dx: d.x, dy: d.y, dz: d.z, fov: camera.fov, sx: W[8], sy: W[9], sz: W[10] }; this.dirty = false;
    const t0 = performance.now(), S = book().shapes, q = this.q, st = this.stats; st.near = st.mid = st.far = st.shadow = 0;
    for (const v of this.view) for (const e of v) e.n = 0;
    for (const v of this.shad) for (const e of v) if (e) e.n = 0;
    // the view as a cone round its axis (a little wider: the lists stay good while the head turns)
    const fv = camera.fov * Math.PI / 360, ha = Math.atan(Math.hypot(Math.tan(fv), Math.tan(fv) * camera.aspect)) + 0.09, sinA = Math.sin(ha), cosA = Math.cos(ha);
    const near2 = (34 * q) ** 2, mid = 120 * q;
    for (const b of this.batches) {
      const X = b.x - c.x, Y = b.y - c.y, Z = b.z - c.z, D2 = X * X + Y * Y + Z * Z, D = Math.sqrt(D2);
      const along = X * d.x + Y * d.y + Z * d.z, perp = Math.sqrt(Math.max(0, D2 - along * along));
      const seen = D < b.r + 6 || (ha > 1.45 ? along > -b.r : perp * cosA - along * sinA < b.r + 4 && along > -b.r) && D - b.r < fogCut;
      const cast = castsRound(N, b.x, b.y, b.z, b.r + 6), wide = castsRound(W, b.x, b.y, b.z, b.r + 6);
      if (!seen && !cast && !wide) continue;
      for (const [id, p] of b.m) {
        const s = S[id], v = this.view[id], w = this.shad[id], md = s.d * q;
        if (!s.tree && D - b.r > md) continue;
        for (let i = 0; i < p.length; i += 8) {
          const full = this.pal[p[i + 6] * 32 + 3]; if (full < 0.03 && !s.tree) continue;
          const x = p[i] - c.x, z = p[i + 2] - c.z, y = p[i + 1] + p[i + 7] * 0.5 - c.y, e2 = x * x + y * y + z * z;
          if (s.tree) {
            const k = p[i + 7] / 9, kk = k * k;
            if (seen) { if (e2 < near2 * kk) { this.push(v[0], p, i); st.near++; } else if (e2 < mid * mid * kk) { this.push(v[1], p, i); st.mid++; } else { this.push(v[2], p, i); st.far++; } }
            const H = p[i + 7]; if (cast && castsRound(N, p[i], p[i + 1] + H * 0.5, p[i + 2], H * 0.6 + 5)) { this.push(w[1], p, i); st.shadow++; }
            if (wide && castsRound(W, p[i], p[i + 1] + H * 0.5, p[i + 2], H * 0.6)) { this.push(w[2], p, i); st.shadow++; }
          } else {
            if (e2 > md * md) continue;
            if (seen) { if (e2 < md * md * 0.11) { this.push(v[0], p, i); st.near++; } else { this.push(v[1], p, i); st.mid++; } }
            if (cast && s.H > 0.5 && e2 < 2500) this.push(w[1], p, i);
          }
        }
      }
    }
    const done = (e) => { e.g.instanceCount = e.n; e.m.visible = e.n > 0; if (!e.n) return; for (const a of [e.a, e.b]) { a.clearUpdateRanges(); a.addUpdateRange(0, e.n * 4); a.needsUpdate = true; } };
    for (const v of this.view) for (const e of v) done(e);
    for (const v of this.shad) for (const e of v) if (e) done(e);
    st.plants = st.near + st.mid + st.far; st.ms = performance.now() - t0;
  }
}
