// The city that never changes, in a few large buffers.
//
// Every chunk and district cell hands in its pieces of geometry (ground, shells, signs ...). The
// pieces of one material in one part of the city are laid into one buffer; what is drawn of it is
// decided every frame by the visibility system, piece by piece, exactly as before. The renderer
// then sets the material and the buffer up once and draws all pieces in view with a single
// call (WEBGL_multi_draw; browsers without it draw the pieces one after the other, which still
// saves everything in between). The pieces are drawn from near to far, so that what stands
// behind something else is thrown away before it is shaded.
//
// Four lists per buffer: what the camera sees, what throws a shadow into the sun's near and far
// map, what a wet street mirrors.
import * as THREE from 'three';

const MAX_V = 420000;       // points in one buffer, at most
const near = (a, b) => a.d - b.d;

// The working memory's copy of a geometry is of no use once the graphics card has it.
function drop() { this.array = null; }
export function releaseAfterUpload(geo, keepIndex = false) {
  for (const k in geo.attributes) geo.attributes[k].onUpload(drop);
  if (geo.index && !keepIndex) geo.index.onUpload(drop);
  return geo;
}

class List {
  constructor() { this.p = []; this.n = 0; this.start = new Int32Array(16); this.count = new Int32Array(16); }
  clear() { this.p.length = 0; this.n = 0; }
  close(sort) {
    const p = this.p, n = this.n = p.length; if (!n) return;
    if (sort && n > 1) p.sort(near);
    if (n > this.start.length) { this.start = new Int32Array(n * 2); this.count = new Int32Array(n * 2); }
    // (the places in the buffer are in bytes)
    for (let i = 0; i < n; i++) { this.start[i] = p[i].start * 4; this.count[i] = p[i].count; }
  }
}

let multi;       // the browser's multi-draw, once asked for
export class CityBatch {
  constructor(mat, o) {
    this.parts = []; this.nv = this.ni = 0;
    this.view = new List(); this.shadow = new List(); this.far = new List(); this.mirror = new List(); this.cur = this.view;
    const m = this.mesh = new THREE.Mesh(undefined, mat);
    m.castShadow = !!o.cast; m.receiveShadow = !!o.recv; m.renderOrder = o.order || 0;
    m.frustumCulled = false; m.matrixAutoUpdate = false; m.layers.mask = 0; m.visible = false;
    m.boundingSphere = new THREE.Sphere();       // where the renderer sorts it: the nearest piece in view
    m.onBeforeRender = (r, s, cam) => this.first(cam.isMirror ? this.mirror : this.view);
    m.onBeforeShadow = (r, o, cam, sun) => this.first(sun.isFar ? this.far : this.shadow);
    m.onAfterRender = m.onAfterShadow = (r) => this.rest(r);
  }
  // a piece of the buffer: what the visibility system switches on and off
  add(geo, cast) {
    if (!geo.boundingBox) geo.computeBoundingBox();
    const s = { batch: this, start: this.ni, count: geo.index.count, box: geo.boundingBox, castShadow: cast, d: 0 };
    this.parts.push(geo); this.nv += geo.attributes.position.count; this.ni += geo.index.count;
    return s;
  }
  close() {
    const P = this.parts, g = new THREE.BufferGeometry(), idx = new Uint32Array(this.ni);
    for (const k in P[0].attributes) {
      const a = P[0].attributes[k], A = new a.array.constructor(this.nv * a.itemSize); let at = 0;
      for (const p of P) { const q = p.attributes[k].array; A.set(q, at); at += q.length; }
      g.setAttribute(k, new THREE.BufferAttribute(A, a.itemSize, a.normalized));
    }
    let at = 0, base = 0;
    for (const p of P) { const q = p.index.array; for (let i = 0; i < q.length; i++) idx[at + i] = q[i] + base; at += q.length; base += p.attributes.position.count; }
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    g.setDrawRange(0, 0); this.parts = null; this.mesh.geometry = releaseAfterUpload(g);
  }
  // --- every frame
  clear() { this.view.clear(); this.shadow.clear(); this.far.clear(); this.mirror.clear(); }
  ready(bv, bs, bf, bm) {
    const { view, shadow, far, mirror, mesh } = this; view.close(true); shadow.close(false); far.close(false); mirror.close(false);
    mesh.layers.mask = (view.n ? bv : 0) | (shadow.n ? bs : 0) | (far.n ? bf : 0) | (mirror.n ? bm : 0);
    if ((mesh.visible = mesh.layers.mask !== 0) && view.n) view.p[0].box.getCenter(mesh.boundingSphere.center);
  }
  // the first piece goes the renderer's own way, the others follow while everything is still set up
  first(L) { this.cur = L; const R = this.mesh.geometry.drawRange; R.start = L.n ? L.start[0] / 4 : 0; R.count = L.n ? L.count[0] : 0; }
  rest(r) {
    const L = this.cur, n = L.n; if (n < 2) return; const gl = r.getContext(); if (multi === undefined) multi = gl.getExtension('WEBGL_multi_draw');
    if (multi) multi.multiDrawElementsWEBGL(gl.TRIANGLES, L.count, 1, gl.UNSIGNED_INT, L.start, 1, n - 1);
    else for (let i = 1; i < n; i++) gl.drawElements(gl.TRIANGLES, L.count[i], gl.UNSIGNED_INT, L.start[i]);
  }
}

export class Batches {
  constructor(parent) { this.parent = parent; this.open = new Map(); this.list = []; this.tmp = null; }
  // geo: a finished geometry (it is taken apart); part: which part of the city it belongs to
  add(geo, mat, part, o = {}) {
    if (!geo || !geo.index || !geo.index.count) return null;
    const k = part + '|' + mat.id + '|' + (o.recv ? 1 : 0) + (o.order || 0), n = geo.attributes.position.count;
    let b = this.open.get(k); if (b && b.nv + n > MAX_V) { this.finish(b); b = null; }
    if (!b) { b = new CityBatch(mat, o); b.part = part; b.key = k; this.open.set(k, b); }
    if (o.cast) b.mesh.castShadow = true;
    return b.add(geo, !!o.cast);
  }
  finish(b) { this.open.delete(b.key); b.close(); this.parent.add(b.mesh); this.list.push(b); }
  // done with these parts of the city (test: which): into their buffers and onto the graphics card
  close(renderer, test = () => true) {
    for (const b of [...this.open.values()]) if (test(b.part)) this.finish(b);
    if (renderer) this.upload(renderer);
  }
  upload(r) {
    const T = this.tmp || (this.tmp = { s: new THREE.Scene(), c: new THREE.PerspectiveCamera(), m: new THREE.MeshBasicMaterial(), rt: new THREE.WebGLRenderTarget(4, 4) }), was = r.getRenderTarget(), up = [];
    for (const b of this.list) if (!b.sent) { b.sent = true; const m = new THREE.Mesh(b.mesh.geometry, T.m); m.frustumCulled = false; T.s.add(m); up.push(m); }
    if (!up.length) return;
    r.setRenderTarget(T.rt); r.render(T.s, T.c); r.setRenderTarget(was); T.s.clear();
  }
}
