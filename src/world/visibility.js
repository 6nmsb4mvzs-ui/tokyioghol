// Visibility manager: decides every frame which city meshes the camera, the shadow map and the
// wet-street reflection draw.
//
// The city is divided into cells (one per 80 m chunk, plus cells for the landmark parks, the
// railway, the outer city and the far-LOD groups). Each managed mesh is an entry of a cell and
// carries three layer bits that are recomputed every frame:
//   view    (LAYER_VIEW)    in the view frustum, inside its distance range, not occluded
//   shadow  (LAYER_SHADOW)  close enough to the player to cast into the shadow map
//   reflect (LAYER_REFLECT) flagged reflective and visible
// The main camera renders layers 0 + view, the sun's shadow camera layers 0 + shadow and the
// reflection camera the reflect layer, so a building behind the camera still casts its shadow
// in front of it, and nothing ever needs a shader change.
//
// Culling, from cheap to precise:
//  * distance: fine detail (sign frames, road markings) has its own short range, and nothing
//    beyond the distance where the fog is opaque is drawn at all;
//  * LOD: 160 m groups switch between the full meshes and a simplified copy (plain boxes for
//    rounded buildings, no roof clutter) with hysteresis, far beyond the detail range;
//  * frustum: per cell bounding box;
//  * occlusion: building shells near the camera are rasterised into a small conservative depth
//    buffer; cells (and flat ground meshes) entirely behind them are skipped. Occluders are
//    shrunk and only fully covered pixels are written, so culling can never remove something
//    that is actually on screen, and nothing within 30 m of the camera is ever occlusion-culled.
//
// Interiors: addInterior() registers meshes that are only drawn while the camera is inside (or
// next to) a volume; an occluder box that contains the camera is ignored, so the walls of the
// building the player is in never hide the rest of the city.
import * as THREE from 'three';

export const LAYER_REFLECT = 1;
export const LAYER_VIEW = 2;
export const LAYER_SHADOW = 3;
const BV = 1 << LAYER_VIEW, BS = 1 << LAYER_SHADOW, BR = 1 << LAYER_REFLECT;

// distance ranges (metres) per graphics preset
const RANGES = {
// (the sun's shadow map covers +-110 m around the player: shadow ranges reach past its corners
// so no shadow ever appears or disappears inside it)
  low:    { hq: 360, fine: 200, marks: 300, shadow: 180, fineShadow: 150, detailShadow: 160, closeShadow: 160, refl: 300, occ: 200 },
  medium: { hq: 440, fine: 260, marks: 360, shadow: 190, fineShadow: 160, detailShadow: 165, closeShadow: 165, refl: 380, occ: 230 },
  high:   { hq: 520, fine: 330, marks: 430, shadow: 200, fineShadow: 160, detailShadow: 170, closeShadow: 170, refl: 450, occ: 260 },
  ultra:  { hq: 700, fine: 450, marks: 540, shadow: 240, fineShadow: 170, detailShadow: 180, closeShadow: 180, refl: 600, occ: 300 },
};
const HYST = 40;        // LOD switch hysteresis
const NO_OCC = 30;      // never occlusion-cull within this distance

export class Visibility {
  constructor() {
    this.cells = [];
    this.cellById = new Map();
    this.groups = [];
    this.interiors = [];
    this.frustum = new THREE.Frustum();
    this.pm = new THREE.Matrix4();
    this.occ = new OcclusionBuffer(160, 90);
    this.R = { ...RANGES.high };
    this.enabled = true;
    this.occlusion = true;
    this.fogCut = Infinity;
    this.stats = { cells: 0, inView: 0, occluded: 0, flatOccluded: 0, lod: 0, hq: 0, occluders: 0, ms: 0, rasterMs: 0 };
    this._b = new THREE.Box3();
  }

  setQuality(preset, nearRadius) {
    this.R = { ...(RANGES[preset] || RANGES.high) };
    // full-detail buildings always reach well past the streamed detail tier
    this.R.hq = Math.max(this.R.hq, nearRadius + 140);
  }

  // ---------------------------------------------------------------- registration
  cell(id, group = null) {
    let c = this.cellById.get(id);
    if (!c) {
      c = { id, box: new THREE.Box3(), base: new THREE.Box3(), entries: [], occ: null, group, d: 0, fd: 0, view: false, occluded: false };
      this.cellById.set(id, c);
      this.cells.push(c);
      if (group) group.cells.push(c);
    }
    return c;
  }
  group(box) {
    const g = { box: box.clone(), hq: true, cells: [] };
    this.groups.push(g);
    return g;
  }

  // opts: { maxD, shadowD, reflect, tier: 'hq' | 'lod', flat, pad, base }
  add(cellId, mesh, opts = {}) {
    if (!mesh) return null;
    const c = typeof cellId === 'object' ? cellId : this.cell(cellId);
    const g = mesh.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    const box = g.boundingBox.clone();
    if (opts.pad) box.expandByScalar(opts.pad);
    const e = {
      mesh, box, cell: c,
      maxD: opts.maxD ?? Infinity, shadowD: mesh.castShadow ? (opts.shadowD ?? 0) : 0,
      reflect: !!opts.reflect, tier: opts.tier || null, flat: !!opts.flat, interior: opts.interior || null,
      range: opts.range || null,
    };
    mesh.castShadow = !!e.shadowD;
    mesh.layers.mask = 0;
    mesh.visible = false;
    c.entries.push(e);
    c.box.union(box);
    if (opts.base !== false) c.base.union(box);
    return e;
  }
  remove(e) {
    if (!e) return;
    const c = e.cell;
    const i = c.entries.indexOf(e);
    if (i >= 0) c.entries.splice(i, 1);
    c.box.copy(c.base);
    for (const o of c.entries) c.box.union(o.box);
  }
  // building shells of a cell used as occluders: Float32Array of boxes (x0,y0,z0,x1,y1,z1)
  setOccluders(cellId, boxes) { this.cell(cellId).occ = boxes; }

  // meshes only drawn while the camera is within `margin` of the volume `box`
  addInterior(cellId, mesh, box, margin = 4) {
    return this.add(cellId, mesh, { interior: { box: box.clone().expandByScalar(margin) }, base: false });
  }

  // ---------------------------------------------------------------- per frame
  update(camera, focus, fogDensity) {
    const t0 = performance.now();
    const R = this.R, st = this.stats;
    const cp = camera.position;
    this.pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.pm);
    // beyond this the exp2 fog is opaque (99.99 %)
    this.fogCut = fogDensity > 0 ? Math.max(600, 3.0 / fogDensity) : Infinity;
    st.inView = st.occluded = st.flatOccluded = st.lod = st.hq = 0;
    st.cells = 0;
    for (const c of this.cells) if (c.entries.length) st.cells++;
    // LOD groups: switch by horizontal distance, with hysteresis
    for (const g of this.groups) {
      const d = xzDist(g.box, cp.x, cp.z);
      if (g.hq && d > R.hq + HYST) g.hq = false;
      else if (!g.hq && d < R.hq) g.hq = true;
      if (g.hq) st.hq++; else st.lod++;
    }
    // occlusion buffer from nearby building shells
    const occOn = this.enabled && this.occlusion;
    if (occOn) {
      this.occ.begin(camera);
      let n = 0;
      for (const c of this.cells) {
        if (!c.occ || !c.entries.length) continue;
        const d = boxDist(c.box, cp.x, cp.y, cp.z);
        if (d > R.occ || !this.frustum.intersectsBox(c.box)) continue;
        n += this.occ.drawBoxes(c.occ);
      }
      // the walls of the room the camera is in (interiors), when there is one
      if (this.extraOcc) n += this.occ.drawBoxes(this.extraOcc);
      this.occ.finish();
      st.occluders = n;
      st.rasterMs = performance.now() - t0;
    }
    for (const c of this.cells) {
      if (!c.entries.length) continue;
      const d = boxDist(c.box, cp.x, cp.y, cp.z);
      c.d = d;
      c.fd = xzDist(c.box, focus.x, focus.z);
      let view = this.enabled ? d < this.fogCut && this.frustum.intersectsBox(c.box) : true;
      let occluded = false;
      if (view && occOn && d > NO_OCC && this.occ.occluded(c.box)) { occluded = true; view = false; st.occluded++; }
      if (view) st.inView++;
      c.view = view; c.occluded = occluded;
      for (const e of c.entries) this.updateEntry(e, c, view, occOn, cp);
    }
    st.ms = performance.now() - t0;
  }

  updateEntry(e, c, cellView, occOn, cp) {
    const R = this.R;
    const d = c.d;
    let exists = d <= rangeOf(e, R);
    if (exists && e.tier && c.group) exists = e.tier === 'hq' ? c.group.hq : !c.group.hq;
    if (exists && e.interior) exists = e.interior.box.containsPoint(cp);
    let view = exists && cellView;
    if (view && e.flat && occOn) {
      const ed = boxDist(e.box, cp.x, cp.y, cp.z);
      if (ed > NO_OCC && this.occ.occluded(e.box)) { view = false; this.stats.flatOccluded++; }
    }
    const shadow = exists && !!e.shadowD && c.fd < shadowRangeOf(e, R);
    const refl = e.reflect && exists && d < R.refl;
    const mask = (view ? BV : 0) | (shadow ? BS : 0) | (refl ? BR : 0);
    const m = e.mesh;
    m.layers.mask = mask;
    m.visible = mask !== 0;
  }
}

// named ranges: entries store either a number or a key into the preset table
function rangeOf(e, R) { return typeof e.maxD === 'string' ? R[e.maxD] : e.maxD; }
function shadowRangeOf(e, R) { return typeof e.shadowD === 'string' ? R[e.shadowD] : e.shadowD; }

function boxDist(b, x, y, z) {
  const dx = Math.max(b.min.x - x, 0, x - b.max.x);
  const dy = Math.max(b.min.y - y, 0, y - b.max.y);
  const dz = Math.max(b.min.z - z, 0, z - b.max.z);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}
function xzDist(b, x, z) {
  const dx = Math.max(b.min.x - x, 0, x - b.max.x);
  const dz = Math.max(b.min.z - z, 0, z - b.max.z);
  return Math.sqrt(dx * dx + dz * dz);
}

// ------------------------------------------------------------------------------------------
// Conservative software depth buffer. Stores linear view depth; occluders write a depth that is
// never nearer than their real surface over the pixel, and only pixels they cover completely.
export class OcclusionBuffer {
  constructor(w, h) {
    this.W = w; this.H = h;
    this.depth = new Float32Array(w * h);
    this.TS = 8;
    this.tw = Math.ceil(w / 8); this.th = Math.ceil(h / 8);
    this.tile = new Float32Array(this.tw * this.th);
    this.v = new Float32Array(8 * 3);       // view-space box corners
    this.poly = new Float32Array(16 * 3);   // clipped polygon (x, y, depth)
    this.tmp = new Float32Array(16 * 3);
    this.camIn = false;
  }

  begin(camera) {
    const aspect = camera.aspect || 16 / 9;
    const H = Math.max(40, Math.min(120, Math.round(this.W / aspect)));
    if (H !== this.H) {
      this.H = H; this.depth = new Float32Array(this.W * H);
      this.th = Math.ceil(H / this.TS); this.tile = new Float32Array(this.tw * this.th);
    }
    this.depth.fill(Infinity);
    this.near = Math.max(0.05, camera.near);
    this.e = camera.projectionMatrix.elements;
    this.m = camera.matrixWorldInverse.elements;
    this.cx = camera.position.x; this.cy = camera.position.y; this.cz = camera.position.z;
  }

  finish() {
    const { W, H, TS, tw, th, depth, tile } = this;
    for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) {
      let m = 0;
      const y1 = Math.min(H, ty * TS + TS), x1 = Math.min(W, tx * TS + TS);
      for (let y = ty * TS; y < y1; y++) for (let x = tx * TS, i = y * W + x; x < x1; x++, i++) if (depth[i] > m) m = depth[i];
      tile[ty * tw + tx] = m;
    }
  }

  // view-space transform of world point into this.v[k]
  _xf(k, x, y, z) {
    const m = this.m, v = this.v, o = k * 3;
    v[o] = m[0] * x + m[4] * y + m[8] * z + m[12];
    v[o + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
    v[o + 2] = -(m[2] * x + m[6] * y + m[10] * z + m[14]);   // positive depth
  }

  drawBoxes(B) {
    let n = 0;
    const cx = this.cx, cy = this.cy, cz = this.cz;
    for (let i = 0; i < B.length; i += 6) {
      const x0 = B[i], y0 = B[i + 1], z0 = B[i + 2], x1 = B[i + 3], y1 = B[i + 4], z1 = B[i + 5];
      // the box the camera is in (or right next to) does not occlude anything
      if (cx > x0 - 1 && cx < x1 + 1 && cz > z0 - 1 && cz < z1 + 1 && cy > y0 - 1 && cy < y1 + 1) continue;
      // tiny on screen: not worth it
      const dx = Math.max(x0 - cx, 0, cx - x1), dz = Math.max(z0 - cz, 0, cz - z1);
      const dist = Math.hypot(dx, dz);
      const size = Math.max(x1 - x0, z1 - z0, y1 - y0);
      if (size < dist * 0.025) continue;
      this._xf(0, x0, y0, z0); this._xf(1, x1, y0, z0); this._xf(2, x1, y0, z1); this._xf(3, x0, y0, z1);
      this._xf(4, x0, y1, z0); this._xf(5, x1, y1, z0); this._xf(6, x1, y1, z1); this._xf(7, x0, y1, z1);
      // camera-facing faces only (at most three), corners counter-clockwise seen from outside
      if (cx < x0) this._face(0, 3, 7, 4);
      else if (cx > x1) this._face(1, 5, 6, 2);
      if (cz < z0) this._face(0, 4, 5, 1);
      else if (cz > z1) this._face(3, 2, 6, 7);
      if (cy > y1) this._face(4, 7, 6, 5);
      else if (cy < y0) this._face(0, 1, 2, 3);
      n++;
    }
    return n;
  }

  _face(a, b, c, d) {
    const v = this.v, near = this.near;
    // gather and clip against the near plane (depth >= near)
    let p = this.tmp, q = this.poly;
    const idx = [a, b, c, d];
    let n = 0;
    for (let k = 0; k < 4; k++) { const o = idx[k] * 3; p[n * 3] = v[o]; p[n * 3 + 1] = v[o + 1]; p[n * 3 + 2] = v[o + 2]; n++; }
    let allIn = true;
    for (let k = 0; k < 4; k++) if (p[k * 3 + 2] < near) { allIn = false; break; }
    if (!allIn) {
      let m = 0;
      for (let k = 0; k < n; k++) {
        const j = (k + 1) % n;
        const az = p[k * 3 + 2], bz = p[j * 3 + 2];
        const ain = az >= near, bin = bz >= near;
        if (ain) { q[m * 3] = p[k * 3]; q[m * 3 + 1] = p[k * 3 + 1]; q[m * 3 + 2] = az; m++; }
        if (ain !== bin) {
          const t = (near - az) / (bz - az);
          q[m * 3] = p[k * 3] + (p[j * 3] - p[k * 3]) * t;
          q[m * 3 + 1] = p[k * 3 + 1] + (p[j * 3 + 1] - p[k * 3 + 1]) * t;
          q[m * 3 + 2] = near; m++;
        }
      }
      if (m < 3) return;
      const t = p; p = q; q = t; n = m;
    }
    // project to pixels: (sx, sy, 1/depth)
    const e = this.e, W = this.W, H = this.H;
    for (let k = 0; k < n; k++) {
      const x = p[k * 3], y = p[k * 3 + 1], z = p[k * 3 + 2];
      const nx = (e[0] * x + e[8] * -z) / z, ny = (e[5] * y + e[9] * -z) / z;
      p[k * 3] = (nx * 0.5 + 0.5) * W;
      p[k * 3 + 1] = (0.5 - ny * 0.5) * H;
      p[k * 3 + 2] = 1 / z;
    }
    this._raster(p, n);
  }

  // fill the pixels completely inside the convex polygon with a conservative (far) depth
  _raster(p, n) {
    const W = this.W, H = this.H, depth = this.depth;
    // signed area -> winding
    let area = 0;
    for (let k = 0; k < n; k++) { const j = (k + 1) % n; area += p[k * 3] * p[j * 3 + 1] - p[j * 3] * p[k * 3 + 1]; }
    if (Math.abs(area) < 2) return;     // under ~1 pixel
    const sg = area > 0 ? 1 : -1;
    // 1/depth plane: w = A x + B y + C
    const x0 = p[0], y0 = p[1], w0 = p[2];
    const ux = p[3] - x0, uy = p[4] - y0, uw = p[5] - w0;
    let best = 0, vx = 0, vy = 0, vw = 0;
    for (let k = 2; k < n; k++) {
      const tx = p[k * 3] - x0, ty = p[k * 3 + 1] - y0;
      const cr = ux * ty - uy * tx;
      if (Math.abs(cr) > Math.abs(best)) { best = cr; vx = tx; vy = ty; vw = p[k * 3 + 2] - w0; }
    }
    if (Math.abs(best) < 1e-6) return;
    const nX = uy * vw - uw * vy, nY = uw * vx - ux * vw, nZ = ux * vy - uy * vx;
    const A = -nX / nZ, Bc = -nY / nZ, C = w0 - A * x0 - Bc * y0;
    const wPad = 0.5 * (Math.abs(A) + Math.abs(Bc));
    // edges: E = ea x + eb y + ec >= half-extent (pixel fully inside)
    let ymin = Infinity, ymax = -Infinity;
    for (let k = 0; k < n; k++) { const y = p[k * 3 + 1]; if (y < ymin) ymin = y; if (y > ymax) ymax = y; }
    const ys = Math.max(0, Math.floor(ymin)), ye = Math.min(H - 1, Math.ceil(ymax));
    const ea = this._ea || (this._ea = new Float32Array(16)), eb = this._eb || (this._eb = new Float32Array(16)), ec = this._ec || (this._ec = new Float32Array(16)), et = this._et || (this._et = new Float32Array(16));
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n;
      const ax = p[k * 3], ay = p[k * 3 + 1], bx = p[j * 3], by = p[j * 3 + 1];
      ea[k] = (ay - by) * sg; eb[k] = (bx - ax) * sg; ec[k] = (ax * by - bx * ay) * sg;
      et[k] = 0.5 * (Math.abs(ea[k]) + Math.abs(eb[k]));
    }
    for (let y = ys; y <= ye; y++) {
      const py = y + 0.5;
      let xl = 0, xr = W - 1;
      let ok = true;
      for (let k = 0; k < n; k++) {
        const a = ea[k], r = et[k] - eb[k] * py - ec[k];   // need a*px >= r
        if (Math.abs(a) < 1e-9) { if (r > 0) { ok = false; break; } continue; }
        const xb = r / a;
        if (a > 0) { const v = Math.ceil(xb - 0.5); if (v > xl) xl = v; } else { const v = Math.floor(xb - 0.5); if (v < xr) xr = v; }
      }
      if (!ok || xl > xr) continue;
      let i = y * W + xl;
      for (let x = xl; x <= xr; x++, i++) {
        const w = A * (x + 0.5) + Bc * py + C - wPad;
        if (w <= 0) continue;
        const d = 1 / w;
        if (d < depth[i]) depth[i] = d;
      }
    }
  }

  // true if the world box is certainly hidden behind the rasterised occluders
  occluded(box) {
    const m = this.m, e = this.e, W = this.W, H = this.H;
    let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity, mind = Infinity;
    for (let k = 0; k < 8; k++) {
      const x = k & 1 ? box.max.x : box.min.x, y = k & 2 ? box.max.y : box.min.y, z = k & 4 ? box.max.z : box.min.z;
      const vx = m[0] * x + m[4] * y + m[8] * z + m[12];
      const vy = m[1] * x + m[5] * y + m[9] * z + m[13];
      const d = -(m[2] * x + m[6] * y + m[10] * z + m[14]);
      if (d < this.near) return false;
      const sx = ((e[0] * vx - e[8] * d) / d * 0.5 + 0.5) * W, sy = (0.5 - (e[5] * vy - e[9] * d) / d * 0.5) * H;
      if (sx < minx) minx = sx; if (sx > maxx) maxx = sx;
      if (sy < miny) miny = sy; if (sy > maxy) maxy = sy;
      if (d < mind) mind = d;
    }
    const x0 = Math.max(0, Math.floor(minx) - 1), x1 = Math.min(W - 1, Math.ceil(maxx) + 1);
    const y0 = Math.max(0, Math.floor(miny) - 1), y1 = Math.min(H - 1, Math.ceil(maxy) + 1);
    if (x0 > x1 || y0 > y1) return false;     // off screen: the frustum test decides
    const lim = mind - (0.05 + mind * 0.004);
    const TS = this.TS, tw = this.tw, tile = this.tile, depth = this.depth;
    for (let ty = Math.floor(y0 / TS); ty <= Math.floor(y1 / TS); ty++) {
      for (let tx = Math.floor(x0 / TS); tx <= Math.floor(x1 / TS); tx++) {
        if (tile[ty * tw + tx] < lim) continue;
        // this tile has something at least as far as the box: check its pixels in the rect
        const ya = Math.max(y0, ty * TS), yb = Math.min(y1, ty * TS + TS - 1);
        const xa = Math.max(x0, tx * TS), xb = Math.min(x1, tx * TS + TS - 1);
        for (let y = ya; y <= yb; y++) for (let x = xa, i = y * W + xa; x <= xb; x++, i++) if (depth[i] >= lim) return false;
      }
    }
    return true;
  }
}
