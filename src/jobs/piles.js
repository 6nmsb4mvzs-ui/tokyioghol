// Boxes that stand about: a stack beside somebody who is moving house, the one that grows by the
// door, a parcel left where nobody opens.
import * as THREE from 'three';
import { makeHeld } from '../story/props.js';
import { GOODS } from './goods.js';

const { hypot, sin, cos, abs } = Math, G = GOODS.parcelbig;
// how five of them stand: [along the wall, storey, towards the street, a little askew]
const STACK = [[0, 0, 0, 0.04], [0.46, 0, 0.02, -0.06], [0.03, 1, 0, -0.05], [0.44, 1, 0.01, 0.08], [0.2, 2, 0, 0.03]];

export class Piles {
  constructor(jobs) { this.J = jobs; this.g = jobs.g; this.P = {}; this.L = []; }
  // the corner of the stack: beside the one who waits, or beside the door
  base(key, W) {
    const v = W.dv, c = cos(W.yaw), s = sin(W.yaw), C = this.g.collision; if (key === 'b' && v) { const F = v.F, d = v.doors[0], yaw = F.yaw; for (const sd of [1, -1]) { const u = sd > 0 ? d.x1 + 0.42 : d.x0 - 0.42 - 0.46, x = F.wx(u + 0.23, 0.26), z = F.wz(u + 0.23, 0.26); if (this.clear(x, z, W.y) || sd < 0) return { x: F.wx(u, 0.24), z: F.wz(u, 0.24), y: W.y, yaw }; } }
    for (const sd of [0.62, -1.08, 0.9, -1.4]) { const X = (q, w) => [W.x + q * c + w * s, W.z - q * s + w * c], m = X(sd + 0.23, 0); if (this.clear(m[0], m[1], W.y)) { const p = X(sd, 0); return { x: p[0], z: p[1], y: W.y, yaw: W.yaw }; } } const p = [W.x + 0.62 * c, W.z - 0.62 * s]; void C; return { x: p[0], z: p[1], y: W.y, yaw: W.yaw };
  }
  clear(x, z, y) { const C = this.g.collision, g = C.groundAt(x, z, y + 0.5); return isFinite(g) && abs(g - y) < 0.12 && C.penetration({ x, z }, g, 0.8, 0.36, 0.1) < 0.02; }
  spot(B, i) { const [u, k, w, a] = STACK[i], c = cos(B.yaw), s = sin(B.yaw), y0 = this.g.collision.groundAt(B.x + u * c + w * s, B.z - u * s + w * c, B.y + 0.4); return { x: B.x + u * c + w * s, z: B.z - u * s + w * c, y: (isFinite(y0) && abs(y0 - B.y) < 0.2 ? y0 : B.y) + G.h * (k + 0.5) + 0.002, gy: B.y, yaw: B.yaw + a }; }
  set(key, W, n) {
    let B = this.P[key]; if (B && B.id !== W.id) { this.clear1(key); B = null; } if (!B) B = this.P[key] = { id: W.id, at: this.base(key, W), m: [], n: 0 };
    while (B.m.length > n) B.m.pop().removeFromParent(); while (B.m.length < n && B.m.length < STACK.length) { const p = this.spot(B.at, B.m.length), k = makeHeld('parcelbig'); k.g.position.set(p.x, p.y, p.z); k.g.rotation.set(0, p.yaw, 0); this.g.scene.add(k.g); B.m.push(k.g); } B.n = n; this.solid(key, B);
  }
  // the one to be taken next; where the next one goes
  next(key, W) { if (!this.P[key]) this.set(key, W, 0); const B = this.P[key]; return this.spot(B.at, key === 'b' ? Math.min(B.n, STACK.length - 1) : Math.max(0, B.n - 1)); }
  solid(key, B) { const C = this.g.collision, id = 'job:' + key; if (C.chunks.has(id)) C.removeChunk(id); if (!B || !B.m.length) return; const L = B.m.map((m, i) => { const [, k] = STACK[i], ew = abs(cos(B.at.yaw)) > 0.7, w = (ew ? G.w : G.d) / 2, d = (ew ? G.d : G.w) / 2; return k ? null : { x0: m.position.x - w, x1: m.position.x + w, z0: m.position.z - d, z1: m.position.z + d, y0: B.at.y, y1: B.at.y + G.h * (B.m.length > 4 ? 3 : B.m.length > 2 ? 2 : 1) }; }).filter(Boolean); C.addChunk(id, L); }
  clear1(key) { const B = this.P[key]; if (!B) return; for (const m of B.m) m.removeFromParent(); delete this.P[key]; this.solid(key, null); }
  away() { for (const k in this.P) if (k !== 'b') this.clear1(k); const B = this.P.b; if (B) { this.L.push(...B.m.map((m) => ({ g: m }))); delete this.P.b; this.solid('b', null); } this.tidy(); }
  // put down by a door; it is taken in when nobody looks
  leave(kind, x, y, z, yaw) { const g = GOODS[kind], k = makeHeld(kind), gy = this.g.collision.groundAt(x, z, y + 0.4); k.g.rotation.set(g.way === 'two' ? 0 : -Math.PI / 2, yaw + 0.12, 0); k.g.position.set(x, 0, z); this.g.scene.add(k.g); k.g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(k.g); k.g.position.y = (isFinite(gy) && abs(gy - y) < 0.4 ? gy : y) - b.min.y + 0.002; this.L.push({ g: k.g }); this.tidy(); }
  tidy() { const P = this.g.player.pos; this.L = this.L.filter((e) => { const p = e.g.position; if (hypot(p.x - P.x, p.z - P.z) < 45) return true; e.g.removeFromParent(); return false; }); }
}
