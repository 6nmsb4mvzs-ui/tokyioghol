// One dish by itself: what a waiter carries to the table, what a bartender puts on the counter,
// what comes out of the paper bag, and its picture on the card. It is drawn by the same code as
// the dishes on the tables (interiors/dishes*.js), but keeps apart what is crockery, what is
// eaten and what is drunk, so that it can be finished bit by bit (left: 1 → 0).
import * as THREE from 'three';
import { MeshBuilder } from '../gfx/builder.js';
import { L } from '../gfx/textures.js';
import { RNG } from '../core/rng.js';
import { DISH } from '../world/interiors/dishes.js';
import '../world/interiors/dishes2.js';

const INDOOR = new Map([[L.PAINT, L.I_CLEAN], [L.WOOD, L.I_GRAIN], [L.METAL, L.I_METAL]]);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// a dish on its own is seen from close by: rounder than those on the tables
class Fine extends MeshBuilder {
  lathe(x, y, z, p, seg = 14, o = {}) { return super.lathe(x, y, z, p, Math.round(seg * 1.7), o); }
  disc(x, y, z, r, seg = 12, d = false) { return super.disc(x, y, z, r, Math.round(seg * 1.7), d); }
  blob(x, y, z, a, b, c, seg = 7, rings = 5, j = 0.15, k = 1) { return super.blob(x, y, z, a, b, c, Math.round(seg * 1.7), Math.round(rings * 1.7), j * 0.62, k); }
  torus(x, y, z, R, r, seg = 18, sides = 6, o = {}) { return super.torus(x, y, z, R, r, Math.round(seg * 1.6), Math.round(sides * 1.5), o); }
  tube(p, r, sides = 6) { return super.tube(p, r, Math.min(9, sides + 3)); }
}
let MB = null, GL = null;
// what a dish function draws with
function table(plain) {
  if (!MB) { MB = new Fine(8192); GL = new Fine(2048); } MB.clear(); GL.clear();
  return { mb: MB, gl: GL, rng: new RNG(7), ves: [], util: [], liq: [], hold: plain, m(layer, emis = 0, flags = 0) { return this.mb.mat(plain ? 0 : INDOOR.get(layer) ?? layer, emis, flags, 1); } };
}
// some triangles of a builder as a geometry of their own; plain: for a standard material
function cut(b, ranges, plain, move) {
  let c = 0; for (const [a, e] of ranges) c += e - a; if (!c) return null;
  const map = new Int32Array(b.n).fill(-1), idx = new Uint32Array(c); let n = 0, k = 0;
  for (const [a, e] of ranges) for (let i = a; i < e; i++) { const v = b.idx[i]; if (map[v] < 0) map[v] = n++; idx[k++] = map[v]; }
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), g = new THREE.BufferGeometry(), U = new Float32Array(n * 2), C = plain ? new Float32Array(n * 4) : new Uint8Array(n * 4), D = plain ? null : new Float32Array(n * 4);
  for (let v = 0; v < b.n; v++) { const w = map[v]; if (w < 0) continue; for (let j = 0; j < 3; j++) { P[w * 3 + j] = b.pos[v * 3 + j]; N[w * 3 + j] = b.nrm[v * 3 + j]; } U[w * 2] = b.uv[v * 2]; U[w * 2 + 1] = b.uv[v * 2 + 1]; for (let j = 0; j < 4; j++) { const q = b.col[v * 4 + j]; C[w * 4 + j] = plain ? q / 255 : q; if (D) D[w * 4 + j] = b.dat[v * 4 + j]; } }
  if (move) move(P, n);
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 4, !plain)); if (D) g.setAttribute('aData', new THREE.BufferAttribute(D, 4));
  g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
// what is not in any of the ranges
function rest(n, ranges) { const R = ranges.filter((r) => r[1] > r[0]).sort((a, b) => a[0] - b[0]), o = []; let at = 0; for (const [a, e] of R) { if (a > at) o.push([at, a]); at = Math.max(at, e); } if (at < n) o.push([at, n]); return o; }
// the separate pieces of a geometry, in the order they were laid down: [first index, index count]
function pieces(g) {
  const I = g.index.array, n = g.attributes.position.count, up = new Int32Array(n).map((_, i) => i), f = (i) => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; };
  for (let t = 0; t < I.length; t += 3) { const a = f(I[t]), b = f(I[t + 1]), c = f(I[t + 2]); up[b] = a; up[f(c)] = a; }
  const o = []; let was = -1; for (let t = 0; t < I.length; t += 3) { const r = f(I[t]); if (r !== was) { o.push([t, 0]); was = r; } o[o.length - 1][1] += 3; } return o;
}
const NOTES = { noodle: 1, don: 1, soupbowl: 1, jiro: 1, curry: 1, pasta: 1, salad: 1, nabe: 1, paella: 1, plate: 1, platter: 1, teishoku: 1, box: 1, steamer: 1, gyoza: 1, balls: 1, sushi: 1, maki: 1, kaiten: 1, sashimi: 1, tacos: 1, mochi: 1, macaron: 1, chicken: 1, edamame: 1, karaage: 1, bbq: 1, shellgrill: 1, soba: 1, injera: 1, tagine: 1, churros: 1, sticks: 1, dango: 1 };

// from where something is eaten out of the hand: axis and side of the model
export const biteAxis = (k) => (/^(crepe|icecream|cone)$/.test(k) ? [1, 1] : k === 'slice' ? [2, -1] : [0, 1]);

// a dish of the card as an object; mats: { int, glass } of the rooms, or null for one that may be
// carried outside (standard materials)
export class Dish {
  constructor(it, mats = null, o = null) {
    const plain = !mats, ib = table(plain), root = this.root = new THREE.Group(), M = this.M = mats || outside(), pack = o && o.pack; this.it = it; this.left = 1; this.plain = plain;
    this.parts = []; const f = DISH[it.k], opt = { ...(it.o || {}), ...(o && o.opt) }; if (f) f(ib, 0, 0, 0, 0, opt);
    if (pack === 'cup') { this.toGo(ib); return; }
    const mb = ib.mb, gl = ib.gl, V = ib.ves, U = ib.util, food = rest(mb.ni, [...V, ...U]);
    const put = (g, m, to = root) => { if (!g) return null; const q = new THREE.Mesh(g, m); q.castShadow = false; q.receiveShadow = false; q.frustumCulled = false; to.add(q); return q; };
    this.eaten = new THREE.Group(); root.add(this.eaten); this.food = put(cut(mb, food, plain), M.int, this.eaten); this.liq = [];
    if (pack) this.pack(ib, pack, put); else { this.vessel = put(cut(mb, V, plain), M.int); this.tools = put(cut(mb, U, plain), M.int); this.glass = put(cut(gl, [[0, gl.ni]], plain), M.glass); if (this.glass) this.glass.renderOrder = 3; }
    this.liquids = pack ? [] : ib.liq; for (const q of this.liquids) this.liq.push(put(this.fill(q, 1), M.int));
    if (this.food) { const g = this.food.geometry; g.boundingBox || g.computeBoundingBox(); this.box = g.boundingBox.clone(); this.bits = NOTES[it.k] ? pieces(g) : null; this.pos0 = this.bits ? null : g.attributes.position.array.slice(); }
    // the whole of it, for pictures and for the hand
    this.bounds = new THREE.Box3().setFromObject(root);
  }
  // a drink to go: a paper cup with a lid for a hot one, a clear one with a straw for the rest
  toGo(ib) {
    const it = this.it, plain = this.plain, q = ib.liq[0], col = q ? q[4] : '#8a5a34', hot = /^(coffee|latte|hotmug|teacup|matcha|bowl)$/.test(it.k), o = it.o || {}, t = table(plain), mb = t.mb, gl = t.gl; this.eaten = new THREE.Group(); this.root.add(this.eaten); this.food = null; this.liq = []; this.liquids = [];
    const put = (g, m) => { if (!g) return null; const w = new THREE.Mesh(g, m); w.frustumCulled = false; this.root.add(w); return w; };
    if (hot) { t.m(L.PAINT).hex('#f2ece0'); mb.lathe(0, 0, 0, [[0.027, 0], [0.0385, 0.1], [0.0385, 0.103]], 20, { caps: 0 }); t.m(L.PAINT).hex('#a87a4c'); mb.lathe(0, 0, 0, [[0.0315, 0.03], [0.0365, 0.074]], 20, { caps: 0 }); t.m(L.WHITE_GLOSS).hex('#2a2624'); mb.lathe(0, 0.1, 0, [[0.041, 0], [0.041, 0.006], [0.036, 0.013], [0.033, 0.013], [0.001, 0.011]], 20, { caps: 0 }); }
    else { const liq = [0, 0, 0, [[0.026, 0.003], [0.036, 0.098], [0.001, 0.0985]], col, 18, 0]; gl.mat(0).hex('#f0f6f8').alpha(0.3); gl.lathe(0, 0, 0, [[0.0275, 0], [0.0385, 0.112], [0.0405, 0.115], [0.0385, 0.12], [0.001, 0.121]], 20, { caps: 0 }); t.m(L.PAINT).hex(o.straw || '#e8505a'); mb.rod(-0.004, 0.02, 0, 0.012, 0.17, 0, 0.0034, 0.0034, 7); if (o.pearls) for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.007 + (i % 3) * 0.0065; t.m(L.PAINT).hex('#241812'); mb.blob(Math.cos(a) * r, 0.007 + (i % 4) * 0.005, Math.sin(a) * r, 0.0048, 0.0048, 0.0048, 5, 4, 0, i); } const V = cut(mb, [[0, mb.ni]], plain), G = cut(gl, [[0, gl.ni]], plain); this.vessel = put(V, this.M.int); this.glass = put(G, this.M.glass); this.glass.renderOrder = 3; this.liquids = [liq]; this.liq = [put(this.fill(liq, 1), this.M.int)]; }
    if (hot) this.vessel = put(cut(mb, [[0, mb.ni]], plain), this.M.int); this.bits = this.pos0 = null; this.bounds = new THREE.Box3().setFromObject(this.root); if (!hot) this.bounds.max.y = 0.121;
  }
  // the colour of the next piece on the dish (linear)
  hue(c) { const F = this.food; if (!F) return c.set('#c8a070'); const C = F.geometry.attributes.color, I = F.geometry.index.array; let at = Math.floor(I.length * 0.5 * this.left); if (this.bits && this.bits.length) at = this.bits[Math.max(0, Math.min(this.bits.length - 1, Math.ceil(this.bits.length * this.left) - 1))][0]; const v = I[Math.min(I.length - 1, at)]; return c.setRGB(C.getX(v), C.getY(v), C.getZ(v)); }
  // a drink filled up to k of what it holds
  fill(q, k) {
    const ib = table(this.plain), [x, y, z, prof, col, n, e] = q; let lo = 9, hi = -9; for (const [, h] of prof) { lo = Math.min(lo, h); hi = Math.max(hi, h); } const top = lo + (hi - lo) * Math.max(0.02, k), P = [];
    for (let i = 0; i < prof.length; i++) { const [r, h] = prof[i]; if (h <= top + 1e-6 && r > 0.0011) P.push([r, h]); else if (i && r > 0.0011) { const [r0, h0] = prof[i - 1], t = (top - h0) / Math.max(1e-6, h - h0); if (t > 0 && t < 1) P.push([r0 + (r - r0) * t, top]); break; } } if (!P.length) P.push([prof[0][0], top]);
    P.push([0.001, top + 0.0003]); ib.m(L.WHITE_GLOSS, this.plain ? 0 : e, 0).hex(col); ib.mb.lathe(x, y, z, P, n, { caps: 0 }); return cut(ib.mb, [[0, ib.mb.ni]], this.plain);
  }
  // to go: in a box, a paper bowl or a cup
  pack(ib, kind, put) {
    const plain = this.plain, F = this.food && this.food.geometry; const b = F && (F.computeBoundingBox(), F.boundingBox), W = kind === 'tub' ? 0.115 : 0.155, D = kind === 'tub' ? 0.115 : 0.105;
    if (F) { const s = Math.min(1, W / (b.max.x - b.min.x), D / (b.max.z - b.min.z), 0.075 / Math.max(0.02, b.max.y - b.min.y)), cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, P = F.attributes.position.array, y0 = kind === 'tub' ? 0.03 : 0.005; for (let i = 0; i < P.length; i += 3) { P[i] = (P[i] - cx) * s; P[i + 1] = (P[i + 1] - b.min.y) * s + y0; P[i + 2] = (P[i + 2] - cz) * s; } F.computeBoundingBox(); F.computeBoundingSphere(); }
    const t = table(plain), mb = t.mb; t.m(L.PAINT).hex('#c8a070');
    if (kind === 'tub') { mb.lathe(0, 0, 0, [[0.05, 0], [0.068, 0.07], [0.0705, 0.072], [0.066, 0.07], [0.052, 0.012], [0.001, 0.01]], 22, { caps: 0 }); t.m(L.PAINT).hex('#f4efe4'); mb.lathe(0, 0, 0, [[0.0545, 0.016], [0.0645, 0.054]], 22, { caps: 0 }); }
    else { const w = 0.085, d = 0.06, h = 0.042; for (const s of [-1, 1]) { mb.softBox(-w, 0, s * d - 0.002, w, h, s * d + 0.002, 0.0015, 63, 1, 1); mb.softBox(s * w - 0.002, 0, -d, s * w + 0.002, h, d, 0.0015, 63, 1, 1); } mb.softBox(-w, 0, -d, w, 0.004, d, 0.0015, 63, 1, 1); for (const s of [1]) mb.softBox(-w, h - 0.002, -d - 0.004 - 0.075 * s, w, h + 0.03, -d - 0.004, 0.002, 63, 1, 1); }
    this.vessel = put(cut(mb, [[0, mb.ni]], plain), this.M.int); this.kindOf = kind;
  }
  // how much is left on it
  setLeft(k) {
    k = clamp(k, 0, 1); if (Math.abs(k - this.left) < 1e-3) return; this.left = k;
    for (let i = 0; i < this.liq.length; i++) { const m = this.liq[i]; m.visible = k > 0.03; if (m.visible) { m.geometry.dispose(); m.geometry = this.fill(this.liquids[i], k); } }
    const F = this.food; if (!F) return; F.visible = k > 0.02; if (!F.visible) return;
    if (this.bits) {
      // piece by piece, what lies on top first; the soup sinks a little
      const n = this.bits.length, c = Math.max(1, Math.ceil(n * k)), [a, w] = this.bits[c - 1]; F.geometry.setDrawRange(0, a + w);
      const deep = /^(noodle|jiro|soupbowl|don)$/.test(this.it.k) || this.kindOf === 'tub' ? 1 - k : 0, s = 1 - deep * 0.24; this.eaten.scale.set(s, 1, s); this.eaten.position.y = -deep * 0.022;
    } else {
      // bitten off from one side (a cone from the top, a slice from its tip)
      const P = F.geometry.attributes.position, A = P.array, O = this.pos0, [x, d] = biteAxis(this.it.k), y = (x + 1) % 3, z = (x + 2) % 3, ax = 'xyz'[x], lo = this.box.min[ax], hi = this.box.max[ax], X = d > 0 ? lo + (hi - lo) * k : hi - (hi - lo) * k; for (let i = 0; i < A.length; i += 3) { const lim = X + 0.0035 * Math.sin(O[i + y] * 420 + O[i + z] * 300); A[i + x] = d > 0 ? Math.min(O[i + x], lim) : Math.max(O[i + x], lim); } P.needsUpdate = true;
    }
  }
  dispose() { for (const d of this.parts) d.dispose(); this.parts.length = 0; this.root.removeFromParent(); this.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
}
let OUT = null;
const outside = () => OUT || (OUT = { int: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 }), glass: new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.55, roughness: 0.08, metalness: 0, envMapIntensity: 1.2, depthWrite: false, side: THREE.DoubleSide }) });

// ---- the pictures on the card
const yawOf = { onigiri: 0.35, sando: 0.5, taiyaki: 0.2, sticks: 0.55, dango: 0.5, tacos: 0.7, wrap: 0.35, sub: 0.35 };
export function poseForPicture(it) {
  const D = new Dish(it, null, { opt: { pic: 1 } }), G = new THREE.Group(); D.root.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(D.root), c = b.getCenter(new THREE.Vector3()); D.root.position.sub(c); G.add(D.root); G.rotation.y = yawOf[it.k] ?? 0.3; return { G, box: b, tall: (b.max.y - b.min.y) / Math.max(0.01, b.max.x - b.min.x), done: () => D.dispose() };
}
