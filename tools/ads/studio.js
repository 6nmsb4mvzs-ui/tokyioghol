// A photo studio for the adverts: food, goods and people of the game before nothing at all, under
// a soft key light and a soft sky, as cut-outs with their shadow. Each picture is the mean of many,
// every one with its lights a little elsewhere: soft edges to the shadows, and dark where things
// touch. Run by shoot.cjs in a browser; nothing of this is part of the game.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshBuilder } from '../../src/gfx/builder.js';
import { RNG } from '../../src/core/rng.js';
import { FOOD, POUR } from '../../src/shop/fare.js';
import { Dish } from '../../src/shop/serving.js';
import { DISH } from '../../src/world/interiors/dishes.js';
import * as W from '../../src/world/interiors/wares.js';
import { Actor } from '../../src/story/actor.js';
import { BYID } from '../../src/wear/pool.js';
import { CUTS } from '../../src/wear/index.js';
import { AIR } from '../../src/gfx/air.js';
import { FACES } from '../../src/wear/face.js';

const { sin, cos, tan, PI, max, min, sqrt } = Math, D = PI / 180;
const R = new THREE.WebGLRenderer({ antialias: false, alpha: true }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping; R.setPixelRatio(1);
const ENV = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
const rnd = new RNG(5);
class Fine extends MeshBuilder {
  lathe(x, y, z, p, s = 14, o = {}) { return super.lathe(x, y, z, p, s * 3, o); }
  disc(x, y, z, r, s = 12, d = false) { return super.disc(x, y, z, r, s * 3, d); }
  blob(x, y, z, a, b, c, s = 7, g = 5, j = 0.15, k = 1) { return super.blob(x, y, z, a, b, c, s * 2, g * 2, j * 0.5, k); }
  torus(x, y, z, q, r, s = 18, n = 6, o = {}) { return super.torus(x, y, z, q, r, s * 2, n * 2, o); }
  tube(p, r, n = 6) { return super.tube(p, r, 12); }
}
const geo = (b) => { const g = new THREE.BufferGeometry(), n = b.n, C = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) C[i] = b.col[i]; const u8 = C.some((v) => v > 2); if (u8) for (let i = 0; i < n * 4; i++) C[i] /= 255; g.setAttribute('position', new THREE.BufferAttribute(b.pos.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(b.nrm.slice(0, n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 4)); g.setIndex(new THREE.BufferAttribute(b.idx.slice(0, b.ni), 1)); return g; };
const mat = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 1, ...o });

// what can stand before the camera
const THING = {
  // a dish of the card: id, or { k, o } of its own
  food({ id, o, pack }) { const a = FOOD[id] || POUR[id], it = a ? { k: a[4], o: { ...a[5], ...o } } : { k: id, o }, d = new Dish(it, null, { opt: { pic: 1 }, pack }); d.root.traverse((q) => { if (q.isMesh) { q.material = q.material.clone(); if (!q.material.transparent) { q.material.roughness = q === d.vessel ? 0.22 : 0.42; q.material.side = THREE.DoubleSide; } } }); return d.root; },
  // goods of the shops: name of the function in wares.js and what it takes
  ware({ f, a = [], m = {} }) { const mb = new Fine(8192), gl = new Fine(2048), G = new THREE.Group(), ib = { mb, gl, rng: new RNG(m.seed || 7), r: { y0: 0 }, ves: [], util: [], liq: [], m: () => mb.mat(0, 0, 0, 1), g: () => gl.mat(0, 0, 0, 1), at: () => mb, amb: 1 }; for (const [n, ...q] of Array.isArray(f) ? f : [[f, ...a]]) W[n](ib, ...q.map((v) => (v === 'rng' ? ib.rng : v))); if (mb.ni) G.add(new THREE.Mesh(geo(mb), mat(m.mat))); if (gl.ni) { const q = new THREE.Mesh(geo(gl), mat({ transparent: true, opacity: 0.4, roughness: 0.05 })); G.add(q); } return G; },
  // plain bodies: [kind, colour, ..size, x, y, z, rx, ry, rz], for things the game has no model of
  solid({ list }) { const G = new THREE.Group(); for (const [k, col, s, p = [0, 0, 0], r = [0, 0, 0], o = {}] of list) { const g = k === 'box' ? new THREE.BoxGeometry(...s) : k === 'ball' ? new THREE.SphereGeometry(...s) : k === 'cyl' ? new THREE.CylinderGeometry(...s) : k === 'ring' ? new THREE.TorusGeometry(...s) : k === 'cap' ? new THREE.CapsuleGeometry(...s) : k === 'lathe' ? new THREE.LatheGeometry(s.map((q) => new THREE.Vector2(...q)), 64) : new THREE.PlaneGeometry(...s); const q = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.4, side: THREE.DoubleSide, ...o })); q.position.set(...p); q.rotation.set(...r.map((v) => v * D)); G.add(q); } return G; },
  // several at once: [thing, x, y, z, yaw, scale, pitch, roll]
  async group({ list }) { const G = new THREE.Group(); for (const [t, x = 0, y = 0, z = 0, a = 0, s = 1, p = 0, r = 0] of list) { const q = await make(t), H = new THREE.Group(); H.add(q); H.position.set(x, y, z); H.rotation.set(p * D, a * D, r * D, 'YXZ'); H.scale.setScalar(s); G.add(H); } return G; },
  // somebody: who (as in story/cast.js), a pose of the story, the way they look
  async person(q) {
    const wear = {}; for (const e of q.wear || []) { const it = typeof e === 'string' ? BYID.get(e) : { id: 'ad' + (THING.n = (THING.n || 0) + 1), b: '', n: '', sh: e[0], c: e[1], p: e[2] && e[2].p || null, g: e[2] && e[2].g || null, f: e[2] && e[2].f || '', eu: 0, shop: null }; if (!it) { console.log('# no piece ' + e); continue; } wear[CUTS[it.sh].slot] = it; }
    const g = { storyT: 0 }, A = new Actor(g, { id: q.id || 'ad', sex: q.sex, face: { tint: q.tint || 'ecccb8', ...(typeof q.face === 'number' ? FACES[q.face] : q.face) }, skin: q.skin || {}, hair: q.hair, outfit: wear, h: q.h || 0.92, seed: 0.3 }); await A.ready;
    A.mood = q.mood || ''; A.take(q.pose || 'stand', { snap: true }); A.place(0, 0, 0, 0); if (q.look) A.lookAt = { x: q.look[0], y: q.look[1], z: q.look[2] };
    if (AIR.v) AIR.v.set(0, 0, 0); for (let i = 0; i < (q.steps || 120); i++) { g.storyT += 1 / 30; A.update(1 / 30, g.storyT); }
    for (const [n, x, y, z] of q.bend || []) { const b = A.byName[n]; b.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x * D, y * D, z * D, 'ZXY'))); } A.root.updateMatrixWorld(true); A.fig.sk.update();
    // the look for the camera: open eyes, a face held still
    { const L = A.fig.life, W = L.w, M = A.fig.headM, e = q.eyes || [0, 0.04], K = Object.keys(W); for (const k of K) W[k] = 0; Object.assign(W, { smile: 0.3, squint: 0.08, wide: 0.12, blink: 0.02, ...q.fx }); W.arc = 4 * W.blink * (1 - W.blink); A.fig.turnEyes(e[0], e[1], 0.004, W); if (M && M.morphTargetInfluences) K.forEach((k, i) => { M.morphTargetInfluences[i] = W[k]; }); }
    A.root.userData.actor = A;
    // a microphone from the hand to the mouth, a telephone between hand and ear
    const at = (n, x = 0, y = 0, z = 0) => A.root.worldToLocal(A.byName[n].localToWorld(new THREE.Vector3(x, y, z))), H = at('handR', 0, -0.05, 0), M = at('head', 0, 0, 0), y0 = q.mouth || 0.028;
    if (q.mic) { const m = await make(q.mic), to = new THREE.Vector3(M.x, M.y + y0, M.z + 0.135), G = new THREE.Group(), d = to.clone().sub(H).normalize(); G.add(m); G.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); G.position.copy(to).addScaledVector(d, -0.105); A.root.add(G); A.root.updateMatrixWorld(true); }
    if (q.phone) { const k = Math.sign(H.x - M.x), m = await make({ t: 'solid', list: [['box', q.phone, [0.009, 0.148, 0.07], [0, 0, 0], [0, 0, 0], { r: 0.35 }], ['box', '#101114', [0.004, 0.034, 0.03], [k * 0.006, 0.05, 0.012], [0, 0, 0], { r: 0.25 }]] }), G = new THREE.Group(); G.add(m); G.position.set(M.x + k * 0.092, M.y + 0.05, M.z + 0.05); G.rotation.set(0.62, k * -0.22, k * 0.12); A.root.add(G); A.root.updateMatrixWorld(true); }
    return A.root;
  },
};
const make = async (t) => { const f = THING[t.t]; if (!f) throw new Error('no thing ' + t.t); const o = await f(t); return o; };

const RT = (w, h, type = THREE.HalfFloatType) => new THREE.WebGLRenderTarget(w, h, { type, samples: 0, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const FS = { cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc: new THREE.Scene(), m: new THREE.ShaderMaterial({ uniforms: { t: { value: null }, k: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D t; uniform float k; varying vec2 u; void main(){ gl_FragColor = min(texture2D(t, u), vec4(6.)) * k; }', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true }) };
FS.sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), FS.m));
const van = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

// q: { thing, w, h, yaw, pitch, fov, roll, pad, crop: [y middle, height] in the thing's own metres,
//      key: [azimuth, height, softness, strength, colour], sky: [strength, colour], rim: [azimuth, height, strength, colour], env, n, ground, exp, sat }
window.SHOOT = async (q) => {
  const w = q.w || 700, h = q.h || 700, n = q.n || 48, sc = new THREE.Scene(), T = await make(q.thing), P = new THREE.Group(); P.add(T); sc.add(P); sc.environment = ENV; sc.environmentIntensity = q.env ?? 0.35;
  T.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; if (!(o.material && o.material.transparent && !o.isSkinnedMesh)) { o.castShadow = o.castShadow !== false || !o.isSkinnedMesh; o.receiveShadow = true; } } });
  P.rotation.y = (q.turn || 0) * D; P.updateMatrixWorld(true);
  // the measure of it as it stands
  const v = new THREE.Vector3(), pts = []; T.traverse((o) => { if (!o.isMesh || !o.geometry.attributes.position) return; const A = o.geometry.attributes.position, st = Math.max(1, Math.floor(A.count / 4000)); if (o.isSkinnedMesh) o.skeleton.update(); for (let i = 0; i < A.count; i += st) { v.fromBufferAttribute(A, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); pts.push(v.x, v.y, v.z); } });
  const B = new THREE.Box3(); for (let i = 0; i < pts.length; i += 3) B.expandByPoint(v.set(pts[i], pts[i + 1], pts[i + 2])); const y0 = B.min.y, S = 1 / max(B.max.y - B.min.y, B.max.x - B.min.x, B.max.z - B.min.z), C = B.getCenter(new THREE.Vector3());
  // (all things one metre large, so that the shadows have one measure)
  const N = new THREE.Group(); N.scale.setScalar(S); N.position.set(-C.x * S, -y0 * S, -C.z * S); sc.remove(P); N.add(P); sc.add(N); N.updateMatrixWorld(true); T.traverse((o) => { if (o.isSkinnedMesh) o.skeleton.update(); });
  const cam = new THREE.PerspectiveCamera(q.fov || 22, w / h, 0.05, 60), ya = (q.yaw || 0) * D, pi = (q.pitch ?? 12) * D, dir = new THREE.Vector3(sin(ya) * cos(pi), sin(pi), cos(ya) * cos(pi)), right = new THREE.Vector3(cos(ya), 0, -sin(ya)), up = new THREE.Vector3().crossVectors(dir, right), tn = tan(cam.fov * D / 2);
  let mid, dist; if (q.crop) { const [cy, ch, cx = 0] = q.crop; mid = new THREE.Vector3(0, (cy - y0) * S, 0).addScaledVector(right, cx * S); dist = ch * S / 2 / tn; } else {
    let a0 = 9, a1 = -9, b0 = 9, b1 = -9, d1 = -9; for (let i = 0; i < pts.length; i += 3) { v.set((pts[i] - C.x) * S, (pts[i + 1] - y0) * S, (pts[i + 2] - C.z) * S); const a = v.dot(right), b = v.dot(up), d = v.dot(dir); a0 = min(a0, a); a1 = max(a1, a); b0 = min(b0, b); b1 = max(b1, b); d1 = max(d1, d); }
    const k = 1 + (q.pad ?? 0.08), mx = (a0 + a1) / 2, my = (b0 + b1) / 2; mid = new THREE.Vector3().addScaledVector(right, mx).addScaledVector(up, my); dist = max((b1 - b0) / 2 * k / tn, (a1 - a0) / 2 * k / tn / cam.aspect) + d1 * 0.6; }
  cam.position.copy(mid).addScaledVector(dir, dist); cam.up.set(sin((q.roll || 0) * D), cos((q.roll || 0) * D), 0); cam.lookAt(mid); cam.updateMatrixWorld();
  const [ka, ke, ks, ki, kc] = q.key || [-40, 48, 0.35, 2.6, '#fff4e4'], [si, sk] = q.sky || [1.5, '#eef2ff'], rim = q.rim, mk = (c, big = 1.15) => { const l = new THREE.DirectionalLight(c, 1); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -big, right: big, top: big, bottom: -big, near: 0.2, far: 8 }); l.shadow.bias = -0.0007; l.shadow.normalBias = 0.006; l.target.position.set(0, 0.45, 0); sc.add(l, l.target); return l; };
  if (q.amb) sc.add(new THREE.HemisphereLight('#ffffff', '#e8dcd4', q.amb));
  const L = [mk(kc), mk(sk)]; if (rim) L.push(mk(rim[3] || '#ffffff')); if (q.ground !== false) { const g = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: q.ground ?? 0.5 })); g.rotation.x = -PI / 2; g.position.y = 0.0005; g.receiveShadow = true; sc.add(g); }
  const aim = (l, a, e) => l.position.set(sin(a) * cos(e) * 4, 0.45 + sin(e) * 4, cos(a) * cos(e) * 4);
  const one = RT(w, h), sum = RT(w, h, THREE.FloatType); R.setSize(w, h, false); R.setRenderTarget(sum); R.setClearColor(0, 0); R.clear(); const ac = R.autoClear;
  for (let i = 1; i <= n; i++) {
    const u1 = van(i, 2), u2 = van(i, 3), u3 = van(i, 5), u4 = van(i, 7), r = sqrt(u1) * ks, t = u2 * 2 * PI; aim(L[0], ya + ka * D + r * cos(t), max(0.06, ke * D + r * sin(t))); L[0].intensity = ki;
    const e2 = Math.asin(sqrt(0.04 + 0.96 * u3)); aim(L[1], u4 * 2 * PI, e2); L[1].intensity = si; if (rim) { aim(L[2], ya + rim[0] * D + 0.2 * cos(t), rim[1] * D + 0.2 * sin(t)); L[2].intensity = rim[2]; }
    cam.setViewOffset(w, h, van(i, 11) - 0.5, van(i, 13) - 0.5, w, h); R.autoClear = true; R.setRenderTarget(one); R.setClearColor(0, 0); R.render(sc, cam);
    FS.m.uniforms.t.value = one.texture; FS.m.uniforms.k.value = 1 / n; R.autoClear = false; R.shadowMap.autoUpdate = false; R.setRenderTarget(sum); R.render(FS.sc, FS.cam); R.shadowMap.autoUpdate = true;
  }
  R.autoClear = ac; const F = new Float32Array(w * h * 4); R.readRenderTargetPixels(sum, 0, 0, w, h, F); R.setRenderTarget(null);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'), I = x.createImageData(w, h), ex = q.exp ?? 1, sat = q.sat ?? 1.12, G = (c) => { c = c < 0.6 ? c : 0.6 + 0.4 * (1 - Math.exp(-(c - 0.6) / 0.4)); return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = ((h - 1 - j) * w + i) * 4, o = (j * w + i) * 4, a = F[k + 3]; if (a < 0.003) continue; const c = [F[k] / a * ex, F[k + 1] / a * ex, F[k + 2] / a * ex], y = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; for (let m = 0; m < 3; m++) I.data[o + m] = 255 * min(1, max(0, G(max(0, y + (c[m] - y) * sat)))); I.data[o + 3] = 255 * min(1, a); }
  x.putImageData(I, 0, 0); one.dispose(); sum.dispose(); return cv.toDataURL('image/webp', 0.96);
};
window.KINDS = Object.keys(DISH);
