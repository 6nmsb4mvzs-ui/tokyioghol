// Drawing the people: one instanced mesh per cut, body and hairstyle in use (closet.js), each
// holding everybody who wears it this frame. A person's bones (affine matrices, world space) are
// one row of a float texture; an instance carries that row, the layer of its picture and its
// colours, and the vertex shader blends the bones a point hangs on (gfx/materials.js).
import * as THREE from 'three';
import { CROWD } from '../../gfx/materials.js';
import { AIR } from '../../gfx/air.js';
import { Strands } from '../../wear/strands.js';
import { NB, BI } from './pose.js';

// the hair of those close by moves by its own weight (strands.js): so many of them at once, so many
// chains each, so many points on a chain
const HN = 12, HC = 56, HK = 8, H = new Float64Array(16), C = new Float64Array(16), WIND = { x: 0, y: 0, z: 0 };
function bone(M, b, o) { const k = b * 12; for (let r = 0; r < 3; r++) { o[r] = M[k + r * 4]; o[4 + r] = M[k + r * 4 + 1]; o[8 + r] = M[k + r * 4 + 2]; o[12 + r] = M[k + r * 4 + 3]; } o[15] = 1; return o; }

export class NPCRender {
  constructor(scene, cap, closet) {
    this.cap = cap;
    this.closet = closet;
    const W = NB * 3;
    this.bones = new Float32Array(W * 4 * cap);
    this.tex = new THREE.DataTexture(this.bones, W, cap, THREE.RGBAFormat, THREE.FloatType);
    this.tex.magFilter = this.tex.minFilter = THREE.NearestFilter;
    this.tex.generateMipmaps = false;
    this.tex.needsUpdate = true;
    CROWD.uBones.value = this.tex;
    this.hairs = new Float32Array(HK * 4 * HC * 2 * HN); this.hairT = CROWD.uStr.value = new THREE.DataTexture(this.hairs, HK, HC * 2 * HN, THREE.RGBAFormat, THREE.FloatType); this.hairT.needsUpdate = true; this.slots = Array.from({ length: HN }, () => ({ L: null, seen: false }));
    this.group = this.closet.group;
    scene.add(this.group);
    this.n = 0;
  }
  begin() { this.n = 0; this.fresh = 1; this.hairy = 0; for (const s of this.slots) s.seen = false; this.closet.begin(); }
  // the row of the hair of this look among the chains, moved on by dt (-1: it has none)
  hair(M, L, e, inside, dt, far) {
    let s = L.hs; if (!s || s.L !== L) { s = this.fresh && this.slots.find((q) => !q.L); if (!s) return -1; L.hs = s; s.L = L; s.e = null; s.ver = -1; }
    s.seen = true; if (s.ver !== this.closet.ver) { s.ver = this.closet.ver; s.cl = this.closet.laid(L); s.now = (s.cl ? s.cl.reduce((a, b) => a + b, 1) : 0); }
    if (s.e !== e || s.key !== s.now) { if (!this.fresh) { s.ver = -1; if (s.e !== e) return -1; } else { this.fresh--; s.e = e; s.key = s.now; s.row = this.slots.indexOf(s) * HC * 2; s.S = new Strands(e.chains, this.hairs, s.row * HK * 4, HK * 4); s.S.wear(s.cl); } }
    const w = inside ? 0 : 1, v = AIR.v; WIND.x = v.x * w; WIND.y = v.y * w; WIND.z = v.z * w; s.S.step = far ? 0.019 : 0.0095; s.S.update(dt, bone(M, BI.head, H), bone(M, BI.chest, C), WIND, L.aboard ? 0 : 1); this.hairy++; return s.row;
  }
  // one person: their world bone matrices (NB x 12, rows of 3x4) and their look; far: leave the
  // small things off; shut: how far the eyes are closed, inside: lit by a room, phone: in the hand,
  // near: close by, with a face that moves, jaw: how far the mouth is open
  add(M, L, far, shut, inside, phone, near, jaw, dt, away) {
    const C = this.closet, D = C.draws(L, near);
    if (this.n >= this.cap || !L.whole) return false;
    const row = this.n++, I = inside ? 4 : 0;
    this.bones.set(M, row * NB * 12);
    for (const d of D) {
      if (far && !d.far) continue;
      C.put(d.e, row, d.layer, d.cell, d.mask, d.a, d.own ? Math.floor((jaw || 0) * 63) * 64 + Math.floor((shut || 0) * 63) : d.b, d.bits + I, near && d.e.chains ? this.hair(M, L, d.e, inside, dt || 0, away > 4.5) : d.g);
    }
    if (phone && !far) C.put(C.phone, row, -1, 0, 0, 0, 0, L.sex + 24 + I, 0);
    return true;
  }
  end() { this.closet.end(); if (this.n) this.tex.needsUpdate = true; if (this.hairy) this.hairT.needsUpdate = true; for (const s of this.slots) if (s.L && !s.seen) { s.L.hs = null; s.L = s.e = s.S = null; } }
  // make every mesh visible once (the shader warm-up draws them)
  warm() { for (const e of this.closet.list) { e.m.geometry.instanceCount = 1; e.m.visible = true; } }
}
