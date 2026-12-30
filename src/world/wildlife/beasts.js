// Everything that is to be seen of the animals: who has which body, their bones for this picture
// (quadpose.js) and the drawing (herd.js).
import * as THREE from 'three';
import { CAT, CATS, DOGS, QB } from './bones.js';
import { Skeleton, QuadPose } from './quadpose.js';
import { Herd } from './herd.js';
import { coatVec, plumeVec } from './coats.js';
import { BIRDS, BB } from './birdbones.js';
import { BirdPose } from './birdpose.js';

let SK = null, BP = null;
// (the skeletons and their movement are the same for all: measured once)
const skeletons = () => { if (SK) return SK; SK = {}; for (const k in CATS) SK[k] = { K: CATS[k], q: new QuadPose(new Skeleton(CATS[k]), 'cat') }; for (const k in DOGS) SK[k] = { K: DOGS[k], q: new QuadPose(new Skeleton(DOGS[k]), 'dog') }; return SK; };

const birdPoses = () => { if (!BP) { BP = {}; for (const k in BIRDS) BP[k] = new BirdPose(BIRDS[k], k); } return BP; };
// a herd of birds: caps { kind: how many at most }
export class Flock {
  constructor(name, caps, rows) { this.P = birdPoses(); const kinds = {}; for (const k in caps) kinds[k] = { cap: caps[k], cell: BIRDS[k].o.cell, size: BIRDS[k].o.hl / 0.226, layers: k === 'duckling' ? 0.8 : 0.45 }; this.herd = new Herd(name, BB.length, rows, kinds, true); this.o = { fur: 1, spread: 0, wind: 0.6 }; this.f = 0; }
  begin(at) { this.f++; this.at = at; this.herd.begin(at); }
  end() { this.herd.end(); }
  // body: which sculpture; c: its colours; s: size; q: what it does; at: where it is drawn (b.x .. z may be the place on a wire at rest)
  bird(b, body, c, s, q, dt, d, at, ground) {
    const P = this.P[body]; if (b.dressed !== c) { b.dressed = c; b.cv = plumeVec(c, P.K, (b.seed % 997) / 997); b.R = null; b.M = null; }
    // (far ones move at every second or third picture)
    b.dtA = (b.dtA || 0) + dt; const every = d < 22 ? 1 : d < 55 ? 2 : 3; if (!b.M || dt >= 1 || dt > 0 && (this.f + b.seed) % every === 0) { P.pose(b, q, dt >= 1 ? 1 : b.dtA, d < 14 ? ground : null, s); b.dtA = 0; (b.M || (b.M = new Float32Array(P.M.length))).set(P.M); }
    this.o.fur = 1 + 0.55 * (b.R.fl || 0); this.o.spread = b.R.spr; return this.herd.add(body, b.M, b.cv, d, s, this.o, at.x - this.at.x, at.y - this.at.y, at.z - this.at.z);
  }
}

export class Beasts {
  constructor(scene) {
    this.S = skeletons(); const kinds = {}; for (const k in CATS) kinds[k] = { cap: k === 'cat' ? 40 : 24, cell: k === 'longcat' ? 0.0014 : 0.0012, size: 1 }; for (const k in DOGS) kinds[k] = { cap: 12, cell: k === 'poodle' ? 0.003 : k === 'retriever' ? 0.0018 : 0.0015, size: DOGS[k].hip[1] / 0.226 };
    this.quads = new Herd('wildlife', QB.length, 72, kinds); scene.add(this.quads.group); this.at = new THREE.Vector3(); this.o = { wind: 1, spread: 0 }; this.birds = new Flock('birds', { pigeon: 70, crow: 40, sparrow: 60, gull: 40 }, 160); scene.add(this.birds.herd.group);
  }
  begin(cam, night) { this.night = night; const p = cam.position; this.at.set(Math.round(p.x), Math.round(p.y), Math.round(p.z)); this.quads.begin(this.at); this.birds.begin(this.at); }
  end() { this.quads.end(); this.birds.end(); }
  bird(b, kind, s, q, dt, d, at, ground) { return this.birds.bird(b, kind, b.coat, s, q, dt, d, at, ground); }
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
