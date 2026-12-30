// Everything that is to be seen of the animals: who has which body, their bones for this picture
// (quadpose.js) and the drawing (herd.js).
import * as THREE from 'three';
import { CAT, CATS, DOGS, QB } from './bones.js';
import { Skeleton, QuadPose } from './quadpose.js';
import { Herd } from './herd.js';
import { coatVec } from './coats.js';

let SK = null;
// (the skeletons and their movement are the same for all: measured once)
const skeletons = () => { if (SK) return SK; SK = {}; for (const k in CATS) SK[k] = { K: CATS[k], q: new QuadPose(new Skeleton(CATS[k]), 'cat') }; for (const k in DOGS) SK[k] = { K: DOGS[k], q: new QuadPose(new Skeleton(DOGS[k]), 'dog') }; return SK; };

export class Beasts {
  constructor(scene) {
    this.S = skeletons(); const kinds = {}; for (const k in CATS) kinds[k] = { cap: k === 'cat' ? 40 : 24, cell: k === 'longcat' ? 0.0014 : 0.0012, size: 1 }; for (const k in DOGS) kinds[k] = { cap: 12, cell: k === 'poodle' ? 0.003 : k === 'retriever' ? 0.0018 : 0.0015, size: DOGS[k].hip[1] / 0.226 };
    this.quads = new Herd('wildlife', QB.length, 72, kinds); scene.add(this.quads.group); this.at = new THREE.Vector3(); this.o = { wind: 1, spread: 0 };
  }
  begin(cam, night) { this.night = night; const p = cam.position; this.at.set(Math.round(p.x), Math.round(p.y), Math.round(p.z)); this.quads.begin(this.at); }
  end() { this.quads.end(); }
  // which body and which coat this one has
  dress(a) {
    const sd = ((a.seed % 9973) + 9973) % 9973 / 9973, u = (sd * 97.3) % 1, v = (sd * 31.7) % 1, dog = a.sp === 'dog'; a.body = dog ? a.coat.breed || 'shiba' : a.body || (u < 0.2 ? 'longcat' : u < 0.46 ? 'bobcat' : 'cat'); a.dressed = a.coat; a.cv = coatVec(a.coat, this.S[a.body].K, sd);
    a.fit = dog ? (0.93 + 0.14 * v) / a.scale : 1; a.curl = a.body === 'shiba'; a.R = null;
  }
  // a cat or dog: dt 1 and more: it has not been seen for a while; d: how far away
  quad(a, dt, d, ground) {
    if (a.dressed !== a.coat || !a.cv) this.dress(a); const S = this.S[a.body], s = a.scale * a.fit, r = S.q.pose(a, dt, d < 16 ? ground : null, this.at.x, this.at.y, this.at.z), c = a.cv; c[48] = r.gz[0]; c[49] = r.gz[1]; if (a.sp === 'cat') c[19] += ((this.night ? 0.62 : 0.17) - c[19]) * 0.08; this.o.spread = a.body === 'poodle' ? 0.9 : 0; return this.quads.add(a.body, S.q.M, c, d, s, this.o);
  }
}
void CAT;
