// All animals of one skeleton that are to be seen in this picture: their bones and coats go into
// one float texture, a row each, and every body is drawn as many times as it has layers of fur.
import * as THREE from 'three';
import { SHAPES } from './shapes.js';
import { beastMaterial, beastDepth, COAT_TEXELS } from './fur.js';
import { LAYER_REFLECT } from '../visibility.js';

const bytes = (b) => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
const made = {};
// the points of a sculpture as attributes, and an index for near, middle and far
export function shapeOf(name) {
  if (made[name]) return made[name];
  const S = SHAPES[name], raw = bytes(S.v), n = S.n, st = S.st, dv = new DataView(raw.buffer), pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), n2 = st > 24 ? new Int8Array(n * 4) : nor, comb = new Int8Array(n * 4), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), f = new Uint8Array(n * 4), u = new Uint8Array(n * 4), p2 = st > 24 ? new Float32Array(n * 3) : pos;
  const at = (o, c) => S.lo[c] + (dv.getInt16(o, true) / 32767 + 1) / 2 * (S.hi[c] - S.lo[c]);
  for (let i = 0; i < n; i++) { const o = i * st; for (let c = 0; c < 3; c++) { pos[i * 3 + c] = at(o + c * 2, c); if (st > 24) p2[i * 3 + c] = at(o + 24 + c * 2, c); } nor[i * 4] = dv.getInt8(o + 6); nor[i * 4 + 1] = dv.getInt8(o + 7); if (st > 24) { n2[i * 4] = dv.getInt8(o + 30); n2[i * 4 + 1] = dv.getInt8(o + 31); } comb[i * 4] = dv.getInt8(o + 8); comb[i * 4 + 1] = dv.getInt8(o + 9); for (let k = 0; k < 4; k++) { si[i * 4 + k] = raw[o + 10 + k]; sw[i * 4 + k] = raw[o + 14 + k]; f[i * 4 + k] = raw[o + [18, 19, 20, 21][k]]; } u[i * 4] = raw[o + 22]; }
  const A = (a, k, norm) => new THREE.BufferAttribute(a, k, norm);
  return (made[name] = { n, attrs: { position: A(pos, 3), aP2: p2 === pos ? A(pos, 3) : A(p2, 3), normal: A(nor, 4, true), aN2: A(n2, 4, true), aComb: A(comb, 4, true), aSi: A(si, 4), aSw: A(sw, 4, true), aF: A(f, 4), aU: A(u, 4) }, idx: S.i.map((b) => new THREE.BufferAttribute(new Uint16Array(bytes(b).buffer), 1)) });
}
// how many layers of fur at which distance (m, for an animal of half a metre), and which mesh
const LAYERS = [[1.6, 20], [3, 16], [5.5, 12], [9, 8], [14, 5], [20, 3]], LOD = [9, 24];
// how far the layers reach and how many there are at most, for the picture quality that is chosen (main.js)
export const FUR = { far: 1, max: 20 }, FURS = { ultra: { far: 1.25, max: 20 }, high: { far: 1, max: 20 }, medium: { far: 0.75, max: 12 }, low: { far: 0.5, max: 7 } };

export class Herd {
  // kinds: { name: { cap, cell: size of a hair, layers: factor, shadow } }
  constructor(name, NB, rows, kinds, bird = false) {
    this.NB = NB; this.W = NB * 3 + COAT_TEXELS; this.rows = rows; this.data = new Float32Array(this.W * 4 * rows); this.n = 0;
    this.tex = new THREE.DataTexture(this.data, this.W, rows, THREE.RGBAFormat, THREE.FloatType); this.tex.magFilter = this.tex.minFilter = THREE.NearestFilter; this.tex.generateMipmaps = false; this.tex.needsUpdate = true;
    const U = { uHerd: { value: this.tex } }; this.mat = beastMaterial(NB, U, bird); this.dep = beastDepth(NB, U, bird); this.group = new THREE.Group(); this.group.name = name; this.group.matrixAutoUpdate = false; this.K = {}; this.list = [];
    for (const k in kinds) {
      const S = shapeOf(k), o = kinds[k]; this.K[k] = { ...o, lod: S.idx.map((ix, l) => {
        const g = new THREE.InstancedBufferGeometry(); for (const a in S.attrs) g.setAttribute(a, S.attrs[a]); g.setIndex(ix); const cap = l === 0 ? Math.min(o.cap, 10) * 21 : l === 1 ? o.cap * 6 : o.cap, mk = () => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); a.setUsage(THREE.DynamicDrawUsage); return a; };
        g.setAttribute('iA', mk()); g.setAttribute('iB', mk()); g.instanceCount = 0; const m = new THREE.Mesh(g, this.mat); m.name = name + ':' + k + l; m.frustumCulled = false; m.matrixAutoUpdate = false; m.raycast = () => {}; m.castShadow = o.shadow !== false; m.receiveShadow = true; m.customDepthMaterial = this.dep; m.layers.enable(LAYER_REFLECT); m.visible = false; this.group.add(m); const e = { m, g, a: g.attributes.iA, b: g.attributes.iB, cap, n: 0, nb: 0, B: new Float32Array(o.cap * 8) }; m.onBeforeShadow = () => { g.instanceCount = e.nb; }; m.onAfterShadow = () => { g.instanceCount = e.n; }; this.list.push(e); return e;
      }) };
    }
  }
  // at: the point everything is told from (near the camera: far out on the map the numbers of the graphics card get coarse)
  begin(at) { this.n = 0; for (const e of this.list) e.n = e.nb = e.ns = 0; if (at && !this.group.position.equals(at)) { this.group.position.copy(at); this.group.updateMatrix(); this.group.updateMatrixWorld(true); } }
  // one animal: M its bones (NB x 12; told from x, y, z), C its coat (COAT_TEXELS x 4), d how far away, s how big; o: { fur, spread, wind }
  add(kind, M, C, d, s = 1, o = {}, x = 0, y = 0, z = 0) {
    if (this.n >= this.rows) return false; const K = this.K[kind], row = this.n, q = d / Math.max(0.3, s * (K.size || 1)) / FUR.far; let l = q < LOD[0] ? 0 : q < LOD[1] ? 1 : 2, L = 0; for (const [r, k] of LAYERS) if (q < r) { L = Math.max(1, Math.round(Math.min(k, FUR.max) * (K.layers ?? 1))); break; } if (!K.layers && K.layers !== undefined) L = 0;
    while (l < 2 && K.lod[l].n + L + 1 > K.lod[l].cap) { l++; if (l === 1) L = Math.min(L, 5); else L = 0; } const e = K.lod[l]; if (l === 2) L = 0; if (e.n + L + 1 > e.cap) return false; this.n++;
    { const D = this.data, o0 = row * this.W * 4; D.set(M, o0); if (x || y || z) for (let i = o0 + 3, e = o0 + this.NB * 12; i < e; i += 12) { D[i] += x; D[i + 4] += y; D[i + 8] += z; } } this.data.set(C, (row * this.W + this.NB * 3) * 4); const cell = K.cell * 1.25 ** Math.max(0, Math.round(Math.log(d / s * 0.002 / K.cell) * 4.48)), F = o.fur ?? 1, wind = o.wind ?? 1;
    const S = e.B, q8 = e.nb++ * 8; S[q8] = row; S[q8 + 1] = 0; S[q8 + 2] = L; S[q8 + 3] = o.spread || 0; S[q8 + 4] = F; S[q8 + 5] = L ? 0 : 0.45; S[q8 + 6] = cell; S[q8 + 7] = wind; e.n += L + 1;
    // (the layers are written from the end of the list backwards: outermost last written, first drawn)
    for (let i = 1; i <= L; i++) { const j = (e.cap - 1 - e.ns++) * 4, A = e.a.array, B = e.b.array; A[j] = row; A[j + 1] = i / L; A[j + 2] = L; A[j + 3] = o.spread || 0; B[j] = F; B[j + 1] = 0; B[j + 2] = cell; B[j + 3] = wind; }
    return true;
  }
  end() {
    for (const e of this.list) {
      e.m.visible = e.n > 0; if (!e.n) continue; const A = e.a.array, B = e.b.array, S = e.B; if (e.ns) { A.copyWithin(e.nb * 4, (e.cap - e.ns) * 4); B.copyWithin(e.nb * 4, (e.cap - e.ns) * 4); }
      for (let i = 0; i < e.nb; i++) for (let k = 0; k < 4; k++) { A[i * 4 + k] = S[i * 8 + k]; B[i * 4 + k] = S[i * 8 + 4 + k]; } e.g.instanceCount = e.n; for (const a of [e.a, e.b]) { a.clearUpdateRanges(); a.addUpdateRange(0, e.n * 4); a.needsUpdate = true; }
    }
    if (this.n) { this.tex.clearUpdateRanges(); if (this.up && this.n * 3 < this.rows) for (let i = 0; i < this.n; i++) this.tex.addUpdateRange(i * this.W * 4, this.W * 4); /* (a range must not go over the end of a row) */ this.up = true; this.tex.needsUpdate = true; }
  }
}
