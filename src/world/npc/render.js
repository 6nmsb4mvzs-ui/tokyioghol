// Drawing the people: one instanced mesh per cut, body and hairstyle in use (closet.js), each
// holding everybody who wears it this frame. A person's bones (affine matrices, world space) are
// one row of a float texture; an instance carries that row, the layer of its picture and its
// colours, and the vertex shader blends the bones a point hangs on (gfx/materials.js).
import * as THREE from 'three';
import { CROWD } from '../../gfx/materials.js';
import { NB } from './pose.js';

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
    this.group = this.closet.group;
    scene.add(this.group);
    this.n = 0;
  }
  begin() { this.n = 0; this.closet.begin(); }
  // one person: their world bone matrices (NB x 12, rows of 3x4) and their look; far: leave the
  // small things off; shut: how far the eyes are closed, inside: lit by a room, phone: in the hand,
  // near: close by, with a face that moves, jaw: how far the mouth is open
  add(M, L, far, shut, inside, phone, near, jaw) {
    const C = this.closet, D = C.draws(L, near);
    if (this.n >= this.cap || !L.whole) return false;
    const row = this.n++, I = inside ? 4 : 0;
    this.bones.set(M, row * NB * 12);
    for (const d of D) {
      if (far && !d.far) continue;
      C.put(d.e, row, d.layer, d.cell, d.mask, d.a, d.own ? Math.floor((jaw || 0) * 63) * 64 + Math.floor((shut || 0) * 63) : d.b, d.bits + I, d.g);
    }
    if (phone && !far) C.put(C.phone, row, -1, 0, 0, 0, 0, L.sex + 24 + I, 0);
    return true;
  }
  end() { this.closet.end(); if (this.n) this.tex.needsUpdate = true; }
  // make every mesh visible once (the shader warm-up draws them)
  warm() { for (const e of this.closet.list) { e.m.geometry.instanceCount = 1; e.m.visible = true; } }
}
