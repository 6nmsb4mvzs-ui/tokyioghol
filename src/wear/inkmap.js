// Tattoos anywhere on the player's body. The skin gets a second picture (texture) in which every arm,
// leg, hand and foot has a place of its own, and each tattoo is laid onto the resting body like a
// transfer: flat where it was put, and round an arm it follows the skin (measured along the skin, not
// through it), over seams and from one part of the body to the next. Red: black ink, green: white ink.
import * as THREE from 'three';
import { ZONE } from './surf.js';
import { paintFlash } from './flash.js';

const { min, max, hypot, sqrt, PI } = Math;
export const INK_PX = 2048;
// the parts, and which hang together
export const LIMB = ['torso', 'neck', 'head', 'armL', 'armR', 'handL', 'handR', 'legL', 'legR', 'footL', 'footR'];
const NEAR = { 0: [1, 3, 4, 7, 8], 1: [0, 2], 2: [1], 3: [0, 5], 4: [0, 6], 5: [3], 6: [4], 7: [0, 9], 8: [0, 10], 9: [7], 10: [8] };
// how far round a part a picture may go (radians)
const ROUND = [1.75, 2.6, 1.25, 2.7, 2.7, 1.3, 1.3, 2.7, 2.7, 1.4, 1.4];
const RECT = [[0, 0, 0.5, 0.5], [0.5, 0.5, 0.25, 0.125], [0.75, 0.5, 0.25, 0.25], [0.5, 0, 0.25, 0.5], [0.75, 0, 0.25, 0.5], [0.5, 0.75, 0.25, 0.25], [0.75, 0.75, 0.25, 0.25], [0, 0.5, 0.25, 0.5], [0.25, 0.5, 0.25, 0.5], [0.5, 0.625, 0.125, 0.125], [0.625, 0.625, 0.125, 0.125]];
export const isBand = (id) => id.startsWith('band');
// the short trunks: no ink under them (paintSkin)
export const TRUNKS = [0.74, 0.99];
export const covered = (g, y) => (g === 0 || g === 7 || g === 8) && y > TRUNKS[0] && y < TRUNKS[1];

// which part a point belongs to, and where it lies in the ink picture
export function inkUV(m) {
  const n = m.n, uv = new Float32Array(n * 2), g = new Uint8Array(n), Z = ZONE, U = m.uv, e = 5 / INK_PX;
  for (let i = 0; i < n; i++) {
    const z = m.part[i], u = U[i * 2], v = U[i * 2 + 1], r = m.pos[i * 3] > 0 ? 1 : 0; let k, a, b;
    if (z === Z.head) { k = 2; a = u; b = v; } else if (z === Z.neck) { k = 1; a = (u - 0.25) * 4; b = (v - 0.76) * 5; } else if (z === Z.hand) { k = 5 + r; a = u; b = v; } else if (z >= Z.arm1 && z <= Z.arm4) { k = 3 + r; a = u * 4; b = (v - 0.5) * 2; }
    else if (z === Z.foot) { k = 9 + r; a = (u - 0.5) * 2; b = (v - 0.87) / 0.13; } else if (z >= Z.leg1 && z <= Z.leg5) { k = 7 + r; a = (u - 0.5 - r * 0.25) * 4; b = v / 0.86; } else { k = 0; a = u * 2; b = v * 2; }
    const R = RECT[k]; g[i] = k; uv[i * 2] = R[0] + e + min(1, max(0, a)) * (R[2] - 2 * e); uv[i * 2 + 1] = R[1] + e + min(1, max(0, b)) * (R[3] - 2 * e);
  }
  return { uv, g };
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
// right and up of a picture that lies at a point with this normal
export function frameOf(n) { const N = unit(n), up = Math.abs(N[1]) > 0.93 ? [0, 0, N[1] > 0 ? -1 : 1] : [0, 1, 0], k = dot(N, up), B = unit([up[0] - N[0] * k, up[1] - N[1] * k, up[2] - N[2] * k]); return { N, B, T: cross(B, N) }; }

const VERT = /* glsl */`attribute vec2 inkUv; attribute float inkG, inkY; varying vec3 vP, vN; varying float vG, vY; void main() { vY = inkY; vP = position; vN = normal; vG = inkG; gl_Position = vec4(inkUv * 2.0 - 1.0, 0.0, 1.0); }`;
const FRAG = /* glsl */`
  precision highp float; uniform sampler2D uPic; uniform vec3 uO, uT, uB, uN, uC; uniform vec4 uR; uniform float uG, uNear[11], uRound, uKind, uWhite; varying vec3 vP, vN; varying float vG, vY;
  void main() {
    float g = floor(vG + 0.5), own = abs(g - uG) < 0.5 ? 1.0 : 0.0, ok = 0.0; for (int i = 0; i < 11; i++) if (abs(float(i) - g) < 0.5) ok = uNear[i]; float a = 0.0; vec3 n = normalize(vN), d = vP - uO;
    if (uKind < 0.5) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
    vec2 p; float lim = own > 0.5 ? uRound : min(uRound, 1.35), k = 1.0;
    if (uKind < 1.5) {
      float c = clamp(dot(n, uN), -1.0, 1.0), th = acos(c), s = sqrt(max(1e-5, 1.0 - c * c)); p = vec2(dot(d, uT), dot(d, uB)); vec2 e = vec2(dot(n, uT), dot(n, uB)); float l = length(e); if (l > 1e-3) { e /= l; p += e * dot(p, e) * (th / s - 1.0); }
      k = 1.0 - smoothstep(lim - 0.2, lim, th); if (length(d) > uR.x * 2.4 + 0.02) k = 0.0; p = vec2(p.x * uR.z + p.y * uR.w, -p.x * uR.w + p.y * uR.z) / uR.x;
    } else { vec3 q = vP - uC; float an = atan(q.x, q.z) / 6.2831853; p = vec2(fract(an * uR.y + 0.5) * 2.0 - 1.0, (vP.y - uO.y) / uR.x); if (own < 0.5) k = 0.0; }
    if (max(abs(p.x), abs(p.y)) < 1.0) a = (uKind < 1.5 ? texture2D(uPic, vec2(p.x, p.y) * 0.5 + 0.5).a : textureGrad(uPic, vec2(p.x, p.y) * 0.5 + 0.5, vec2(0.002, 0.0), vec2(0.0, 0.002)).a) * k * ok;
    if ((g < 0.5 || abs(g - 7.5) < 0.6) && vY > ${TRUNKS[0]} && vY < ${TRUNKS[1]}) a = 0.0;
    gl_FragColor = vec4(a * (1.0 - uWhite), a * uWhite, 0.0, 1.0);
  }`;
// over the edges of the parts, so that no seam shows
const GROW = /* glsl */`precision highp float; uniform sampler2D uPic; varying vec2 vU; void main() { vec4 c = texture2D(uPic, vU); if (c.a < 0.5) { vec4 s = vec4(0.0); for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec4 q = texture2D(uPic, vU + vec2(float(i), float(j)) * 1.5 / ${INK_PX}.0); float w = q.a / (1.0 + float(i * i + j * j)); s += vec4(q.rgb * w, w); } c = s.a > 0.0 ? vec4(s.rgb / s.a, 1.0) : vec4(0.0); } gl_FragColor = c; }`;
const BLANK = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); BLANK.needsUpdate = true;
export const inkUniform = () => ({ value: BLANK });

export class InkMap {
  // fig: the figure (o.inked); u: the uniform its skin reads. Tattoos are kept by their place on the bare
  // resting body (P, N), however the skin lies at the moment
  constructor(renderer, fig) {
    this.r = renderer; this.fig = fig; this.m = fig.body; this.u = fig.inkU; this.pics = new Map(); this.out = null; const m = this.m, R = m.rest || m, g = (this.geo = new THREE.BufferGeometry());
    this.P = R.pos; this.N = R.nor; const cy = (this.Y = new Float32Array(m.n)), P0 = (m.plain || m).pos; for (let i = 0; i < m.n; i++) cy[i] = P0[i * 3 + 1]; g.setAttribute('position', new THREE.BufferAttribute(R.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(R.nor, 3)); g.setAttribute('inkY', new THREE.BufferAttribute(cy, 1)); g.setAttribute('inkUv', new THREE.BufferAttribute(m.ink.uv, 2)); g.setAttribute('inkG', new THREE.BufferAttribute(Float32Array.from(m.ink.g), 1)); g.setIndex(Array.from(m.idx));
    this.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { uPic: { value: BLANK }, uO: { value: new THREE.Vector3() }, uT: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uN: { value: new THREE.Vector3() }, uC: { value: new THREE.Vector3() }, uR: { value: new THREE.Vector4() }, uG: { value: 0 }, uNear: { value: new Array(11).fill(0) }, uRound: { value: 1 }, uKind: { value: 0 }, uWhite: { value: 0 } } });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.cam = new THREE.Camera(); const q = new THREE.PlaneGeometry(2, 2); this.grow = new THREE.Mesh(q, new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uPic: { value: null } }, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: GROW })); this.grow.frustumCulled = false;
  }
  pic(id) { let t = this.pics.get(id); if (t) { this.pics.delete(id); this.pics.set(id, t); return t; } t = new THREE.CanvasTexture(paintFlash(id, 512)); t.anisotropy = 4; t.wrapS = isBand(id) ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; this.pics.set(id, t); if (this.pics.size > 24) { const k = this.pics.keys().next().value; this.pics.get(k).dispose(); this.pics.delete(k); } return t; }
  // the middle and the way round an arm or a leg at a height
  round(g, y) { const P = this.P, G = this.m.ink.g, L = []; let w = 0.012; while (L.length < 6 && w < 0.09) { L.length = 0; for (let i = 0; i < G.length; i++) if (G[i] === g && Math.abs(P[i * 3 + 1] - y) < w) L.push([P[i * 3], P[i * 3 + 2]]); w += 0.012; } if (!L.length) return { x: 0, z: 0, c: 0.3 }; let x0 = 9, x1 = -9, z0 = 9, z1 = -9; for (const [x, z] of L) { x0 = min(x0, x); x1 = max(x1, x); z0 = min(z0, z); z1 = max(z1, z); } const a = (x1 - x0) / 2, b = (z1 - z0) / 2; return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, c: PI * (3 * (a + b) - sqrt((3 * a + b) * (a + 3 * b))) }; }
  set(t) {
    const U = this.mat.uniforms, F = frameOf(t.n), b = isBand(t.m); U.uPic.value = this.pic(t.m); U.uO.value.set(...t.p); U.uT.value.set(...F.T); U.uB.value.set(...F.B); U.uN.value.set(...F.N); U.uG.value = t.g; U.uRound.value = ROUND[t.g]; for (let i = 0; i < 11; i++) U.uNear.value[i] = i === t.g || NEAR[t.g].includes(i) ? 1 : 0; U.uKind.value = b ? 2 : 1; U.uWhite.value = t.w ? 1 : 0;
    let q = 1; if (b) { const c = this.round(t.g, t.p[1]); U.uC.value.set(c.x, 0, c.z); q = max(1, Math.round(c.c / (2 * t.s))); } U.uR.value.set(t.s, q, Math.cos(t.r), Math.sin(t.r)); this.mat.uniformsNeedUpdate = true;
  }
  // everything that is on the skin, drawn anew
  bake(list) {
    const R = this.r, u = this.u; if (!list.length) { u.value = BLANK; return; }
    if (!this.out) { this.out = new THREE.WebGLRenderTarget(INK_PX, INK_PX, { format: THREE.RGFormat, type: THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); this.out.texture.anisotropy = 8; this.out.texture.colorSpace = THREE.NoColorSpace; }
    const raw = this.raw || (this.raw = new THREE.WebGLRenderTarget(INK_PX, INK_PX, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })), rt = R.getRenderTarget(), cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(), ac = R.autoClear, sm = R.shadowMap.autoUpdate, tm = R.toneMapping; R.shadowMap.autoUpdate = false; R.toneMapping = THREE.NoToneMapping;
    R.setRenderTarget(raw); R.setClearColor(0, 0); R.autoClear = false; R.clear(true, false, false); this.mat.uniforms.uKind.value = 0; this.mat.uniformsNeedUpdate = true; R.render(this.mesh, this.cam); for (const t of list) { this.set(t); R.render(this.mesh, this.cam); }
    this.grow.material.uniforms.uPic.value = raw.texture; R.setRenderTarget(this.out); R.clear(true, false, false); R.render(this.grow, this.cam); R.setRenderTarget(rt); R.setClearColor(cc, ca); R.autoClear = ac; R.shadowMap.autoUpdate = sm; R.toneMapping = tm; u.value = this.out.texture;
  }
  // the work is done: only the finished picture is kept
  rest() { if (this.raw) { this.raw.dispose(); this.raw = null; } for (const t of this.pics.values()) t.dispose(); this.pics.clear(); }

  drop() { this.rest(); if (this.out) { this.out.dispose(); this.out = null; } this.u.value = BLANK; this.geo.dispose(); this.mat.dispose(); this.grow.geometry.dispose(); this.grow.material.dispose(); }

  // ---- where a ray meets the skin as the body stands now. o, d: arrays (world); returns { p, n, g } on the
  // resting body, at: the point in the world
  pick(o, d) {
    const m = this.m, n = m.n, W = this._w || (this._w = new Float32Array(n * 3)), sk = this.fig.sk, B = sk.boneMatrices, P = m.pos, I = m.idx, G = m.ink.g; if (!this.fresh) {
      this.fresh = true; sk.update(); for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; let a = 0, b = 0, c = 0; for (let k = 0; k < 4; k++) { const w = m.sw[i * 4 + k]; if (!w) continue; const q = m.si[i * 4 + k] * 16; a += w * (B[q] * x + B[q + 4] * y + B[q + 8] * z + B[q + 12]); b += w * (B[q + 1] * x + B[q + 5] * y + B[q + 9] * z + B[q + 13]); c += w * (B[q + 2] * x + B[q + 6] * y + B[q + 10] * z + B[q + 14]); } W[i * 3] = a; W[i * 3 + 1] = b; W[i * 3 + 2] = c; }
    }
    let bt = 1e9, hit = null; for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ax = W[a], ay = W[a + 1], az = W[a + 2], ux = W[b] - ax, uy = W[b + 1] - ay, uz = W[b + 2] - az, vx = W[c] - ax, vy = W[c + 1] - ay, vz = W[c + 2] - az, hx = d[1] * vz - d[2] * vy, hy = d[2] * vx - d[0] * vz, hz = d[0] * vy - d[1] * vx, det = ux * hx + uy * hy + uz * hz; if (det < 1e-14 && det > -1e-14) continue;
      const f = 1 / det, sx = o[0] - ax, sy = o[1] - ay, sz = o[2] - az, u = f * (sx * hx + sy * hy + sz * hz); if (u < -1e-4 || u > 1.0001) continue; const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = f * (d[0] * qx + d[1] * qy + d[2] * qz); if (v < -1e-4 || u + v > 1.0001) continue; const r = f * (vx * qx + vy * qy + vz * qz); if (r > 0.02 && r < bt) { bt = r; hit = [t, u, v]; }
    }
    if (!hit) return null; const [t, u, v] = hit, w = 1 - u - v, mixv = (A) => [0, 1, 2].map((k) => A[I[t] * 3 + k] * w + A[I[t + 1] * 3 + k] * u + A[I[t + 2] * 3 + k] * v), p = mixv(this.P), Y = this.Y, y = Y[I[t]] * w + Y[I[t + 1]] * u + Y[I[t + 2]] * v, g = G[I[t]]; return { p, n: unit(mixv(this.N)), g, t: bt, at: [o[0] + d[0] * bt, o[1] + d[1] * bt, o[2] + d[2] * bt], off: covered(g, y) };
  }
}
