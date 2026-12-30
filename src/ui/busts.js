// Small pictures of the haircuts for the salon's menu: the player's own head with the cut on it, in the
// colours it would have. One is drawn per frame, the nearest to the middle of the row first.
import * as THREE from 'three';
import { geometry, clothMaterial, hairMaterial, hairUniforms, tex } from '../player/figure.js';
import { buildHair } from '../wear/hair.js';
import { DYE, dyeOf, ropeOf } from '../wear/salon.js';
import { useFace } from '../wear/head.js';
import { ZONE } from '../wear/surf.js';
import { paint } from '../wear/painter.js';

export class Busts {
  // thumbs: ui/thumbs.js (its light, camera and target); fig: the player's figure
  constructor(thumbs, fig) {
    this.T = thumbs; this.fig = fig; this.want = []; this.heads = new Map(); this.G = new THREE.Group(); const F = fig, part = (z, m) => { const g = geometry(F.body, 0, z); g.morphAttributes = {}; const q = new THREE.Mesh(g, m); this.G.add(q); return q; };
    this.headM = clothMaterial({ roughness: 0.6, side: THREE.FrontSide }); this.headM.map = this.headM.emissiveMap = F.mats.head.map; this.headM.normalMap = F.mats.head.normalMap; this.headM.userData.skin = { value: 2 }; this.headM.userData.eye = { value: F.mats.head.userData.eye.value.clone().set(0, 0, F.lids[0], F.lids[1]) }; this.skinM = clothMaterial({ roughness: 0.62, side: THREE.FrontSide }); this.skinM.map = this.skinM.emissiveMap = F.mats.skin.map; this.skinM.userData.skin = { value: 1 };
    part(ZONE.head, this.headM); part(ZONE.neck, this.skinM); part(ZONE.yoke, this.skinM); this.U = hairUniforms(); this.hairM = hairMaterial(0, this.U, true); this.hairM.alphaToCoverage = false;
  }
  // the canvas for a card; h: { cut, dye, cols }
  get(h) { const cv = document.createElement('canvas'); cv.width = 220; cv.height = 264; const e = { h, cv }; this.want.push(e); return cv; }
  again(cv, h) { const e = this.want.find((q) => q.cv === cv); if (e) e.h = h; else this.want.push({ h, cv }); }
  clear() { this.want.length = 0; }
  // the head's picture with the shade of the hair on the scalp (small)
  skin(h) {
    const F = this.fig, f = F.paintOf.call({ o: { hair: [h.cut, h.cols[0]] } }, F.o.face), k = [f.scalp, f.scalpFade, f.scalpK].join(); let e = this.heads.get(k); if (!e) { e = { t: null }; this.heads.set(k, e); paint({ t: 'face', f, S: 512 }, 2).then((r) => { e.t = tex(r.data, r.S, true); }); if (this.heads.size > 14) { const o = this.heads.keys().next().value; const q = this.heads.get(o); if (q.t) q.t.dispose(); this.heads.delete(o); } } return e.t;
  }
  // near(cv): how far a card is from the middle
  update(near) {
    if (!this.want.length) return; let b = -1, bd = 1e9; for (let i = 0; i < this.want.length; i++) { const d = near(this.want[i].cv); if (d < bd) { bd = d; b = i; } } if (b < 0 || bd > 8) return; const e = this.want[b], t = this.skin(e.h); if (!t) return; this.want.splice(b, 1); this.draw(e, t);
  }
  draw(e, t) {
    const { h, cv } = e, F = this.fig, T = this.T, C = T.cam, m = cutMesh(F, h.cut, false), g = geometry(m, 0); g.morphAttributes = {}; g.setAttribute('dye', new THREE.BufferAttribute(dyeOf(m, h.dye), 4)); g.setAttribute('rope', new THREE.BufferAttribute(ropeOf(m), 1)); F.dyeInto(this.U, h.dye, h.cols); this.hairM.map = this.hairM.emissiveMap = F.mats.hair.map; this.headM.map = this.headM.emissiveMap = t;
    const q = new THREE.Mesh(g, this.hairM); this.G.add(q); T.scene.add(this.G); this.G.rotation.y = DYE[h.dye] && DYE[h.dye].print ? 0.95 : 0.62; let y0 = 9, y1 = -9, r = 0.1; const P = m.pos; for (let i = 0; i < m.n; i++) { const y = P[i * 3 + 1]; if (y < y0) y0 = y; if (y > y1) y1 = y; r = Math.max(r, Math.hypot(P[i * 3], P[i * 3 + 2] + 0.02)); }
    const top = Math.max(y1, 1.74) + 0.014, low = Math.max(1.4, Math.min(1.5, y0 + 0.06)), H = Math.max(top - low, r * 2 * 1.2), my = (top + top - H) / 2, D = H / 2 / Math.tan(C.fov * Math.PI / 360) + 0.1; C.position.set(0, my + 0.03, D); C.lookAt(0, my, 0); T.shoot(cv); T.scene.remove(this.G); this.G.remove(q); g.dispose();
  }
  dispose() { this.want.length = 0; for (const e of this.heads.values()) if (e.t) e.t.dispose(); this.heads.clear(); for (const q of this.G.children) q.geometry.dispose(); for (const m of [this.headM, this.skinM, this.hairM]) m.dispose(); }
}
// a cut on this head; built once while the salon has the player (fig.hairs)
export function cutMesh(F, cut, flat) {
  const K = F.hairs, key = cut + (flat ? '|f' : ''); let m = K && K.get(key); if (m) return m; useFace(F.o.face); m = buildHair(cut, F.o.sex, F.q, flat, F.dyed); useFace(null); if (K) K.set(key, m); return m;
}
