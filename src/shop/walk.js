// The player walking by themselves in a scene (to a till, to a table): along a path through the
// room, round whoever stands in the way, and in the end straight there.
import { findPath } from './path.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export class Walk {
  // to: { x, z }; r: how near counts as there
  constructor(game, B, to, r = 0.07) { this.g = game; this.B = B; this.to = to; this.r = r; this.i = 0; this.stuck = 0; this.tries = 0; const p = game.player.pos; this.last = [p.x, p.z]; this.path = this.way(0.42, 0.6); }
  way(r, mine) { const g = this.g, p = g.player.pos; return findPath(this.B.nav, p.x, p.z, this.to.x, this.to.z, (x, z) => g.people.rooms.stood(x, z, r) && Math.hypot(x - p.x, z - p.z) > mine); }
  // how far it still is
  get rest() { const p = this.g.player.pos, P = this.path; if (!P || !P[this.i]) return 0; let d = Math.hypot(P[this.i].x - p.x, P[this.i].z - p.z); for (let k = this.i + 1; k < P.length; k++) d += Math.hypot(P[k].x - P[k - 1].x, P[k].z - P[k - 1].z); return d; }
  // one step; C: player.script; true when there
  step(dt, C) {
    const p = this.g.player.pos, q = this.path[this.i], T = this.to, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), last = this.i === this.path.length - 1;
    if (d < (last ? this.r : 0.16)) { if (last) { C.len = 0; return true; } this.i++; return false; }
    C.dx = dx / d; C.dz = dz / d; C.len = last ? clamp(d / 0.5, 0.28, 1) : 1;
    this.stuck += dt; if (this.stuck > 0.7) {
      if (Math.hypot(p.x - this.last[0], p.z - this.last[1]) < 0.12) {
        this.tries++; const w = this.tries < 5 ? this.way(0.5, 0.45) : null;
        if (w) { this.path = w; this.i = 0; } else if (d < 0.5 && last) { C.len = 0; return true; } else if (this.tries > 7) { p.x = T.x; p.z = T.z; C.len = 0; return true; }
      }
      this.stuck = 0; this.last = [p.x, p.z];
    }
    return false;
  }
}
