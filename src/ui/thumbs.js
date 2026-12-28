// Small pictures of the clothes for the menus: the real garment meshes with their painted cloth,
// on nobody, one drawn per frame into a small target and copied to a canvas.
import * as THREE from 'three';
import { buildCut, geoFlags, CUTS } from '../wear/index.js';
import { geometry, clothMaterial, tex } from '../player/figure.js';
import { paint } from '../wear/painter.js';
import { LIGHT } from '../gfx/citylight.js';
import { poseForPicture } from '../shop/serving.js';

const W = 220, H = 264, YAW = { shoes: 0.95, bag: 0.5, hat: 0.55, glasses: 0.45, belt: 0.35, neck: 0.2, pend: 0.08, hip: -1.45, wrist: -0.95, ring: -0.8, ear: -1.15, face: 0.25, arms: -0.6 };
// worn on both sides: one of the two is enough to see what it is
const PAIR = new Set(['wrist', 'ring', 'ear', 'arms']);
const GAMMA = (() => { const t = new Uint8Array(4096); for (let i = 0; i < 4096; i++) { const c = i / 4095; t[i] = Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)); } return t; })();

function oneOf(m, it) {
  if (!PAIR.has(it.slot)) return m; const n = [0, 0], S = [[], []], I = m.idx, P = m.pos;
  for (let i = 0; i < I.length; i += 3) { const s = P[I[i] * 3] > 0 ? 0 : 1; n[s]++; S[s].push(I[i], I[i + 1], I[i + 2]); }
  return n[0] && n[1] ? { ...m, idx: S[0] } : m;
}

export class Thumbs {
  constructor(renderer) {
    this.r = renderer; this.pics = new Map(); this.queue = [];
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(20, W / H, 0.05, 20);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8694, 1.5));
    const k = new THREE.DirectionalLight(0xfff4e6, 2.4), f = new THREE.DirectionalLight(0xcfe0ff, 0.9); k.position.set(1.4, 2.2, 2.4); f.position.set(-2, 0.6, 1); this.scene.add(k, f);
    this.rt = new THREE.WebGLRenderTarget(W * 2, H * 2, { type: THREE.HalfFloatType, samples: 0 });
    this.buf = new Uint16Array(W * 2 * H * 2 * 4);
  }
  // the canvas of a piece: grey until its cloth is painted
  get(it) {
    let e = this.pics.get(it.id); if (e) return e.cv;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; e = { it, cv }; this.pics.set(it.id, e);
    if (this.pics.size > 260) for (const [id, q] of this.pics) { if (q.cv.isConnected || q === e) continue; this.pics.delete(id); if (this.pics.size <= 220) break; }
    if (it.food) { this.queue.push(e); return cv; }
    e.wait = paint({ t: 'item', it, S: 256, normal: false }, 2).then((r) => { e.r = r; this.queue.push(e); });
    return cv;
  }
  get busy() { for (const e of this.pics.values()) if (!e.done && e.cv.isConnected) return true; return false; }
  // one picture per call
  update() {
    const e = this.queue.shift(); if (!e) return; if (e.it.food) { this.dish(e); return; }
    const { it, cv, r } = e, m = buildCut(it.sh, CUTS[it.sh].sex === 1 ? 1 : 0, 1, geoFlags(it.sh, it.f || '', it.g)), g = geometry(oneOf(m, it)), mat = clothMaterial(), t = tex(r.data, r.S, true);
    e.r = null; mat.map = t; mat.emissiveMap = t; mat.roughness = 0.95 - 0.6 * r.gloss; mat.metalness = r.metal ? 0.35 : 0; mat.envMapIntensity = 0;
    const mesh = new THREE.Mesh(g, mat); g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), yaw = YAW[it.slot] ?? 0.28;
    // (arms hang a little off the body: the middle of what is there)
    const cs = Math.cos(yaw), sn = Math.sin(yaw), P = g.attributes.position; let x0 = 9, x1 = -9, y0 = 9, y1 = -9, d1 = 0;
    const I0 = g.index; for (let q = 0; q < I0.count; q++) { const i = I0.getX(q), x = P.getX(i) - c.x, y = P.getY(i) - c.y, z = P.getZ(i) - c.z, u = x * cs + z * sn, w = -x * sn + z * cs; if (u < x0) x0 = u; if (u > x1) x1 = u; if (y < y0) y0 = y; if (y > y1) y1 = y; if (w > d1) d1 = w; }
    mesh.position.set(-c.x, -c.y, -c.z); const G = new THREE.Group(); G.add(mesh); G.rotation.y = yaw; this.scene.add(G);
    const C = this.cam, tn = Math.tan(C.fov * Math.PI / 360), hh = (y1 - y0) / 2 * 1.1, hw = (x1 - x0) / 2 * 1.12, D = Math.max(hh / tn, hw / (tn * C.aspect)) + d1, pt = it.slot === 'shoes' ? 0.32 : 0.06, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    C.position.set(mx, my + Math.sin(pt) * D, Math.cos(pt) * D); C.lookAt(mx, my, 0);
    this.shoot(cv); this.scene.remove(G); g.dispose(); t.dispose(); mat.dispose(); e.done = true;
  }
  // something to eat or drink, from the side and a little above
  dish(e) {
    const { it, cv } = e, D = poseForPicture(it), C = this.cam; this.scene.add(D.G); D.G.updateMatrixWorld(true);
    const pt = D.tall > 0.9 ? 0.3 : D.tall > 0.45 ? 0.52 : 0.72, cp = Math.cos(pt), sp = Math.sin(pt), v = new THREE.Vector3(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9, near = 0;
    D.G.traverse((o) => { if (!o.isMesh) return; const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); const u = v.x, w = v.y * cp - v.z * sp, d = v.y * sp + v.z * cp; if (u < x0) x0 = u; if (u > x1) x1 = u; if (w < y0) y0 = w; if (w > y1) y1 = w; if (d > near) near = d; } });
    const tn = Math.tan(C.fov * Math.PI / 360), Q = Math.max((y1 - y0) / 2 * 1.12 / tn, (x1 - x0) / 2 * 1.12 / (tn * C.aspect)) + near * 0.8, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, ox = mx, oy = my * cp, oz = -my * sp;
    C.position.set(ox, oy + sp * Q, oz + cp * Q); C.lookAt(ox, oy, oz); this.shoot(cv); this.scene.remove(D.G); D.done(); e.done = true;
  }
  // the scene into the canvas
  shoot(cv) {
    const C = this.cam;
    const R = this.r, old = R.getRenderTarget(), cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(), sh = R.shadowMap.enabled, tm = R.toneMapping, ac = R.autoClear;
    const fw = LIGHT.uField.value.w; LIGHT.uField.value.w = 0; R.shadowMap.autoUpdate = false; R.toneMapping = THREE.NoToneMapping; R.setRenderTarget(this.rt); R.setClearColor(0x000000, 0); R.autoClear = true; R.render(this.scene, C);
    R.readRenderTargetPixels(this.rt, 0, 0, W * 2, H * 2, this.buf);
    LIGHT.uField.value.w = fw; R.setRenderTarget(old); R.setClearColor(cc, ca); R.toneMapping = tm; R.autoClear = ac; R.shadowMap.autoUpdate = true; void sh;
    // half floats, twice the size, upside down → the canvas
    const x = cv.getContext('2d'), I = x.createImageData(W, H), B = this.buf, S = W * 2, half = THREE.DataUtils.fromHalfFloat, D8 = I.data;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      let a = 0, q = [0, 0, 0]; for (let v = 0; v < 2; v++) for (let u = 0; u < 2; u++) { const k = ((H * 2 - 1 - (j * 2 + v)) * S + i * 2 + u) * 4, al = half(B[k + 3]); if (al > 0.01) { a += al; for (let n = 0; n < 3; n++) q[n] += half(B[k + n]); } }
      const o = (j * W + i) * 4; if (a > 0) { for (let n = 0; n < 3; n++) D8[o + n] = GAMMA[Math.max(0, Math.min(4095, Math.round(q[n] / a * 4095)))]; D8[o + 3] = Math.min(255, Math.round(a / 4 * 255)); }
    }
    x.putImageData(I, 0, 0);
  }
  // compile its program with everything else at the start
  warm() { try { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), clothMaterial()); m.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(12).fill(1), 3)); this.scene.add(m); const o = this.r.getRenderTarget(); this.r.setRenderTarget(this.rt); this.r.compile(this.scene, this.cam); this.r.setRenderTarget(o); this.scene.remove(m); } catch (e) { /* later, then */ } }
}
