// A cat that got out: it sits somewhere near the house, runs off when one comes running, and comes along
// behind somebody who is slow and quiet. It is one of the animals of the city (world/wildlife), only
// that it is told where to go.
import { CAT_COATS } from '../world/wildlife/models.js';

const { hypot, sin, cos, random, atan2, floor, PI, abs } = Math;

// steps of somebody one follows: what lies behind is done with, also when one has cut a corner
export function trail(T, x, z, r) {
  const d = (i) => hypot(T[i][0] - x, T[i][1] - z); for (let i = Math.min(T.length - 1, 7); i > 0; i--) if (d(i) < r) { T.splice(0, i); break; }
  while (T.length > 1 && (d(0) < r || d(1) < d(0))) T.shift();
}

export class Stray {
  constructor(jobs) { this.J = jobs; this.g = jobs.g; this.a = null; this.n = 0; this.still = false; this.mode = ''; this.meowT = 3; }
  get W() { return this.g.wildlife; }
  put(x, y, z, yaw) {
    const home = { x0: x - 40, z0: z - 40, x1: x + 40, z1: z + 40, cx: x, cz: z, blk: null, r: 57 }, a = this.a || { sp: 'cat', id: 990001, seed: 4711, rs: 4711, inited: true, scale: 1.1, coat: CAT_COATS.find((c) => c.name === 'grey tabby').c, home, t: 1e9 };
    Object.assign(a, { home, x, y, z, yaw, path: null, goal: null, jump: null, spot: null, st: 'sit', t: 1e9, fast: false, speed: 0, stuck: 0, active: true, guide: (q, dt) => this.lead(q, dt) }); this.a = a; if (!this.W.active.includes(a)) this.W.active.push(a); this.mode = 'hide'; this.trail = []; this.n++; this.stuck = 0; return a;
  }
  away() { const a = this.a; if (!a) return; const i = this.W.active.indexOf(a); if (i >= 0) this.W.active.splice(i, 1); a.active = false; this.a = null; this.mode = ''; }
  // somewhere round the house, on the ground, in the open or half behind something
  spots(W, r0, r1) { const L = []; for (const s of this.W.near(W.x, W.z, r1, 1, [])) { const d = hypot(s.x - W.x, s.z - W.z); if (d < r0 || s.k === 'wall' || s.acc || abs(s.y - W.y) > 3 || s.occ.length || this.g.collision.penetration({ x: s.x, z: s.z }, s.y, 0.4, 0.1, 0.1) > 0.02) continue; if (this.reach(s.x, s.y, s.z)) L.push(s); } return L; }
  // can somebody stand near enough to it
  reach(x, y, z) { const C = this.g.collision; for (let i = 0; i < 8; i++) { const a = i * PI / 4, X = x + sin(a) * 0.95, Z = z + cos(a) * 0.95, g = C.groundAt(X, Z, y + 0.6); if (isFinite(g) && abs(g - y) < 0.5 && C.penetration({ x: X, z: Z }, g, 1.7, 0.34, 0.3) < 0.01) return true; } return false; }
  hide(W, c) {
    if (c) { this.put(c[0], c[1], c[2], random() * 6); this.area(); return true; } let L = this.spots(W, 14, 46); if (!L.length) L = this.spots(W, 8, 70);
    if (L.length) { const s = L[floor(random() * L.length)]; this.put(s.x, s.y, s.z, s.yaw ?? random() * 6); this.area(); return true; }
    const id = this.J.spot(12, 60) ; if (!id) return false; const Q = this.J.S.D.at(id); this.put(Q.x, Q.y, Q.z, Q.yaw); this.area(); return true;
  }
  // the marked place is only about where it is
  area() { const a = this.a, y = random() * 6.28, r = 2 + random() * 4.5; this.cx = a.x + sin(y) * r; this.cz = a.z + cos(y) * r; }
  run(p) {
    const a = this.a; if (!a || this.mode === 'run') return; const L = this.spots(a, 9, 34).filter((s) => (s.x - a.x) * (a.x - p.x) + (s.z - a.z) * (a.z - p.z) > 0), s = L.sort((q, r) => hypot(q.x - a.x, q.z - a.z) - hypot(r.x - a.x, r.z - a.z))[0]; if (!s) return; const R = this.W.route(a.x, a.y, a.z, s.x, s.y, s.z, { r: 0.15, h: 0.3 }, a); this.mode = 'run'; this.goalS = s; a.fast = true; a.path = R || null; a.pi = 0; this.W.emit('meow', a, { pitch: 1.25 }); if (!R) { this.lost = 1; }
  }
  // up to the one who sits there
  come(P) { const f = P.facing; this.to(P.pos.x + sin(f) * 0.62, P.pos.z + cos(f) * 0.62); }
  to(x, z) { const a = this.a; if (!a) return; this.mode = 'to'; a.fast = false; a.path = [{ x, z }]; a.pi = 0; }
  stay() { this.mode = 'hide'; if (this.a) { this.a.path = null; this.a.st = 'sit'; } }
  behind(P) { this.mode = 'after'; this.trail = [[P.pos.x, P.pos.z]]; this.P = P; }
  beside(P) { const C = this.g.collision, f = P.facing; for (const [b, s] of [[-1.2, 0.4], [-1.2, -0.4], [-0.9, 0], [0, 0.9], [0, -0.9], [0.9, 0]]) { const x = P.pos.x + sin(f) * b + cos(f) * s, z = P.pos.z + cos(f) * b - sin(f) * s, g = C.groundAt(x, z, P.pos.y + 0.6); if (isFinite(g) && abs(g - P.pos.y) < 0.5 && C.penetration({ x, z }, g, 0.4, 0.12, 0.1) < 0.01) { this.put(x, g, z, f); break; } } if (!this.a) this.put(P.pos.x, P.pos.y, P.pos.z, f); this.behind(P); }
  // instead of what the animals do by themselves
  lead(a, dt) {
    const W = this.W, P = this.g.player; a.home.cx = a.x; a.home.cz = a.z; const d = hypot(P.pos.x - a.x, P.pos.z - a.z); a.look = d < 9 ? P.pos : null; if (this.mode === 'run' && this.lost && (this.lost += dt) > 1.4) { this.lost = 0; if (!this.g.people.inView(a.x, a.y + 0.2, a.z, 0.5) || d > 9) { const s = this.goalS; this.put(s.x, s.y, s.z, s.yaw ?? 0); this.area(); return; } this.mode = 'hide'; }
    if (this.mode === 'after') {
      const T = this.trail, l = T[T.length - 1]; if (hypot(l[0] - P.pos.x, l[1] - P.pos.z) > 0.5) T.push([P.pos.x, P.pos.z]); trail(T, a.x, a.z, 0.55); if (T.length > 90) T.splice(0, T.length - 90);
      if (d < 1.25) { a.path = null; a.speed = 0; if (a.st === 'walk') a.st = 'stand'; this.wait = (this.wait || 0) + dt; if (this.wait > 1.6) a.st = 'sit'; } else { this.wait = 0; const to = T[Math.min(1, T.length - 1)]; a.path = [{ x: to[0], z: to[1] }]; a.pi = 0; a.fast = d > 1.9; }
    }
    if (a.path) { W.walk(a, dt); if (!a.path || a.stuck > 0.9) { this.stuck += dt; if (this.mode === 'after' && this.stuck > 2.5 && d > 2.5 && !this.g.people.inView(a.x, a.y + 0.2, a.z, 0.5)) { this.stuck = 0; this.beside(P); return; } } else this.stuck = Math.max(0, this.stuck - dt * 0.5); if (!a.path && this.mode !== 'after') { if (this.mode === 'run') { this.mode = 'hide'; this.area(); } a.st = 'sit'; a.t = 1e9; if (this.mode === 'to') { a.turnTo = atan2(P.pos.x - a.x, P.pos.z - a.z); this.mode = 'hide'; } } } else { W.turn(a, dt); if (this.mode === 'hide' && a.st === 'stand') { a.st = 'sit'; } }
    if ((this.meowT -= dt) <= 0) { this.meowT = 5 + random() * 6; if (d < 30 && !this.still) W.emit('meow', a, { pitch: 0.92 }); else if (this.still && d < 2) W.emit('purr', a); }
  }
  update() { const a = this.a; if (a && !this.W.active.includes(a)) { a.active = true; if (hypot(a.x - this.g.player.pos.x, a.z - this.g.player.pos.z) < 110) this.W.active.push(a); } }
}
void cos;
