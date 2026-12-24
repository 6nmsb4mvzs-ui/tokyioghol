// The habit, from the fifth chapter to the twenty fifth. Nothing on the screen says so: the mornings
// are too loud, the hands shake, the head turns to whoever has something. After taking something it
// is quiet for a while, every time a little shorter. Holding out costs a bad day or two, then it
// gets better, and somebody notices. After the twenty fifth chapter only the looking stays.
import { DEAL } from './parse.js';

const { min, max, exp, abs, hypot, atan2, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const KIND = new Set(['cannabis', 'stimulant', 'empathogen', 'psychedelic', 'dissociative', 'alcohol']);

export class Habit {
  constructor(story) { this.S = story; this.g = story.g; this.need = 0; this.rest = 0; this.beat = 0; }
  has(id) { return this.S.st.done.includes(id); }
  get on() { return this.has('c05') && !this.has('c25') && !this.S.st.ended; }
  get after() { return this.has('c25') || this.S.st.ended; }
  get now() { const T = this.g.tod; return T.day * 24 + T.hours; }
  get mem() { const s = this.S.st; return s.habit || (s.habit = { q: this.now + 9, n: 0, held: 0 }); }
  // something has been taken
  dose(cat, k = 1) { if (!this.on || !KIND.has(cat)) return; const M = this.mem, q = max(5, 21 - 2.2 * M.n) * (cat === 'alcohol' || cat === 'cannabis' ? 0.5 : 1); M.n += 0.5 * k; if (this.now + q > M.q) M.q = this.now + q; M.held = 0; this.rest = 1; }
  // a chapter is over: it begins again a little later
  chapter() { if (this.on) { const M = this.mem; M.q = this.now + 7; M.held = 0; } }
  update(dt) {
    const g = this.g, A = g.player.anim; if (!this.on) { this.need = max(0, this.need - dt * 0.2); this.rest = 0; A.unrest = 0; return; }
    const M = this.mem; if (M.q > this.now + 60) M.q = this.now + 9; const h = this.now - M.q, H = g.tod.hours; let to = h <= 0 ? 0 : 1 - exp(-h / 5); if (h > 52) to *= max(0.22, 1 - (h - 52) / 44); if (H > 5 && H < 11) to = min(1, to * 1.25 + (h > 0 ? 0.08 : 0));
    this.need += clamp(to - this.need, -dt * 0.12, dt * 0.05); this.rest = h <= 0 ? max(0.0001, this.rest - dt * 0.004) : max(0, this.rest - dt * 0.1); A.unrest = this.S.D.on ? 0 : this.need;
    if (h > 74 && !M.held && this.S.canGoOn) { M.held = 1; const n = this.S.st.done.length, k = n < 15 ? 'heldmio' : 'heldalex'; if (M.told !== k) { M.told = k; const st = this.S.steps(DEAL[k].steps); this.S.side2 = this.S.co1(st); } }
    // the heart, when somebody near has something
    const s = this.S.dealers && this.S.dealers.seen; if (s && this.need > 0.35) { this.beat -= dt; const d = hypot(s.x - g.player.pos.x, s.z - g.player.pos.z); if (this.beat <= 0 && d < 24) { this.beat = 1.05 - 0.3 * this.need; this.S.snd.sfx('heart'); } }
  }
  // how it looks from the inside, when the script has nothing of its own to show
  feel() { if (this.S.D.on) return null; if (this.need > 0.06) return { k: 'need', v: this.need * 0.85 }; if (this.rest > 0.05) return { k: 'quiet', v: min(1, this.rest * 1.4) }; return null; }
  // where the eye goes: the turn of the head from where one faces, or nothing
  eye(facing) { const s = this.S.dealers && this.S.dealers.seen; if (!s || (!this.on && !this.after)) return null; const P = this.g.player.pos, a = atan2(s.x - P.x, s.z - P.z) - facing, r = atan2(Math.sin(a), Math.cos(a)); if (abs(r) > 1.9 || (this.on && this.need < 0.12)) return null; return { rel: clamp(r, -1.1, 1.1), k: this.after ? 0.7 : 0.45 + 0.5 * this.need }; }
}
void PI;
