// Sitting down opposite somebody who is alone at a chess table in the park (park/events.js) and
// playing them: the rules are in rules.js, their thinking in think.js, the board on the screen in
// ui/chess.js. They take their time over a move, reach out to make it, and stay as long as the
// player does. Colours change from game to game.
import { Chess } from './rules.js';
import { Thinker } from './think.js';
import { ChessBoard } from '../ui/chess.js';

const NAMES = ['Haru', 'Ren', 'Aoi', 'Yuki', 'Sora', 'Akira', 'Nao', 'Hikaru', 'Makoto', 'Kaoru', 'Rin', 'Tsubasa', 'Jun', 'Asahi', 'Kei', 'Mio', 'Shiro', 'Toshi', 'Emi', 'Kenji'];
const R = Math.random, rr = (a, b) => a + R() * (b - a);

export class ChessTable {
  constructor(game) { this.g = game; this.ev = null; this.q = null; this.p = null; this.game = new Chess(); this.legal = []; this.sans = []; this.last = 0; this.end = null; this.turn = null; this.name = ''; this.sounds = []; this.colour = -1; this.board = new ChessBoard(game, this); }
  get active() { return !!this.q; }
  // tables where exactly one person sits: [{ e, q, i the free seat, s }]
  near(x, z, r) { const L = this.g.parkLife, out = []; if (!L) return out; for (const e of L.events) { if (e.kind !== 'chess' || !e.ready || !e.tables || Math.hypot(e.x - x, e.z - z) > 12) continue; for (const q of e.tables) { const a = q.P[0] && e.free(q.P[0]), b = q.P[1] && e.free(q.P[1]); if (!!a === !!b || q.busy) continue; const i = a ? 1 : 0, s = q.t.seats[i]; if (Math.hypot(s.x - x, s.z - z) < r) out.push({ e, q, i, s, p: q.P[1 - i] }); } } return out; }
  // walk up beside the stone seat and sit down
  start(f) {
    const { e, q, s, p } = f, P = this.g.player; if (this.q || q.busy || !e.free(p)) return 'The seat is taken.'; q.busy = true; const c = Math.cos(s.yaw), n = Math.sin(s.yaw); let st = null;
    for (const [a, b] of [[0.58, -0.1], [-0.58, -0.1], [0, -0.62]]) { const x = s.x + c * a + n * b, z = s.z - n * a + c * b; if (this.g.collision.penetration({ x, z }, q.y, 1.5, 0.2, 0.3) < 0.02) { const d = Math.hypot(x - P.pos.x, z - P.pos.z); if (!st || d < st.d) st = { x, z, d }; } } if (!st) st = { x: s.x - n * 0.62, z: s.z - c * 0.62 };
    this.pend = { q, t: 6 }; P.walkTo(st.x, st.z, s.yaw, () => { this.pend = null; if (!e.free(p) || !this.g.parkLife.events.includes(e)) { q.busy = false; P.anim.note('They just left.'); return; } this.ev = e; this.q = q; this.p = p; P.sitAt({ x: s.x + n * 0.14, y: q.y, z: s.z + c * 0.14, h: 0.47, yaw: s.yaw, cx: s.x, cz: s.z, sx: st.x, sz: st.z, street: true, kind: 'chess', release: () => this.gone() }); this.g.street.sounds.push({ type: 'sit', x: s.x, y: q.y + 0.47, z: s.z }); this.openT = 1.0; this.name = NAMES[(p.id * 7) % NAMES.length]; this.level = Math.min(4, Math.floor((p.seed2 / 10) ** 1.4 * 4.6)); this.fresh(); }); return null;
  }
  fresh() { this.colour = -this.colour; this.game = new Chess(); this.sans = []; this.last = 0; this.end = null; this.T = null; this.wait = 0; this.next(); this.board.fresh(this.colour, this.name); }
  again() { if (!this.end && this.sans.length > 1) return this.resign(); this.fresh(); }
  resign() { if (!this.end) { this.over('resign'); this.board.draw(); } }
  next() { const w = this.game.over(); if (w) { this.over(w); return; } this.turn = this.game.side === this.colour ? 'me' : 'them'; this.legal = this.turn === 'me' ? this.game.moves() : []; if (this.turn === 'them') { this.T = new Thinker(this.game, this.level); this.wait = this.sans.length < 6 ? rr(0.9, 2) : rr(1.4, 4.2); this.reach = 0; } }
  over(why) { this.turn = null; this.legal = []; this.T = null; const won = why === 'mate' ? this.game.side !== this.colour : why === 'resign' ? false : undefined; this.end = { why, won }; const p = this.p; if (p && this.ev.free(p)) { p.play = 0; if (won === undefined) p.laughT = 1; else if (won) { p.mv = 'clap'; this.cheer = 2.6; } else p.laughT = 1.6; } }
  play(m, quiet) { if (this.turn !== 'me' || !this.legal.includes(m)) return; this.put(m); void quiet; }
  put(m) { const x = this.game.b[(m >> 6) & 63] !== 0; this.sans.push(this.game.san(m)); this.game.make(m); this.last = m; this.next(); this.board.draw(m); const t = this.q.t; this.sounds.push({ type: 'piece', x: t.x, y: this.q.y + 0.78, z: t.z, hit: x }); if (this.end) this.sounds.push({ type: 'piece', x: t.x, y: this.q.y + 0.78, z: t.z, hit: true, late: 0.25 }); }
  // E while seated: back to the board
  open() { if (this.q) { this.g.hud.show('chess'); this.board.draw(); } }
  leave() { if (this.g.hud.open === 'chess') this.g.hud.show(null); if (this.g.player.seat && this.g.player.seat.kind === 'chess') this.g.street.standUp(); }
  // stood up
  gone() { const p = this.p, q = this.q; if (q) { q.busy = false; q.w = 6; } if (p && p.ev) { p.play = 0; p.mv = 'think'; } this.q = this.p = this.ev = this.T = null; this.turn = null; if (this.g.hud.open === 'chess') this.g.hud.show(null); }
  // the other one is no longer there
  lost(e) { if (this.ev === e || (this.pend && e.tables && e.tables.includes(this.pend.q))) { this.pend = null; if (this.q) this.leave(); } }
  update(dt) {
    if (this.pend && (this.pend.t -= dt) < 0) { this.pend.q.busy = false; this.pend = null; } if (!this.q) return; const e = this.ev, p = this.p; if (!this.g.player.seat || this.g.player.seat.kind !== 'chess') { this.gone(); return; }
    if (!e.free(p)) { if (this.g.hud.open === 'chess') this.g.hud.note(this.name + ' has left.'); this.leave(); return; }
    if (this.openT > 0 && (this.openT -= dt) <= 0) this.open(); if (this.cheer > 0 && (this.cheer -= dt) <= 0) p.mv = 'think';
    if (this.turn !== 'them' || this.openT > 0) { p.play = Math.max(0, (p.play || 0) - dt * 2); return; }
    const T = this.T; if (this.reach === 0) { const done = T.step(5); if ((this.wait -= dt) > 0 || !done) return; const t = (T.move >> 6) & 63, f = t & 7, s = this.colour > 0 ? 1 : -1; p.playX = (3.5 - f) * s * 0.076 * -1; this.reach = 1e-3; }
    const a = this.reach; this.reach += dt; const u = Math.min(1, this.reach / 1.1); p.play = Math.sin(u * Math.PI); if (a < 0.55 && this.reach >= 0.55) { const m = T.move; this.reach = 0; p.play = 1; this.put(m); }
  }
}
