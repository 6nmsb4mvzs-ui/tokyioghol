// The people who sell something. They stand in the city in free time, each in a place and at hours
// of their own, and each of them has to be dealt with differently: one only sells to those who walk
// on, one does not know herself what she has, one gives credit, one runs away, one takes one along
// in his car. Nothing marks them; they stand at walls and in side streets, never in a shop.
import { DEAL } from './parse.js';
import { PLACES } from './places.js';
import { SUB } from '../subs/defs.js';

const { hypot, sin, cos, abs, random, floor, atan2, max, PI } = Math;
export const DEALERS = {
  coin: { at: ['lockers'], from: 21, to: 26, form: 'side', pose: 'lean', price: 42, sells: ['amphetamine', 'mdma', 'ketamine'] },
  auntie: { at: ['pinball'], from: 12, to: 18.4, dry: 1, form: 'solo', pose: 'sit', mark: [0.1, 0, 0.1, 0.42], price: 16, sells: ['joint', 'mushrooms', 'amphetamine'] },
  smile: { at: ['smile'], from: 24, to: 28, form: 'side', pose: 'pockets', price: 95, sells: ['cocaine', 'ketamine', 'mdma'] },
  student: { at: ['studentshimo', 'studentcampus'], from: 18, to: 23, form: 'solo', pose: 'lean', price: 78, sells: ['lsd', 'mdma', 'mushrooms'], till: 'c18' },
  jun: { at: ['juncar'], from: 19, to: 25, form: 'solo', pose: 'lean', price: 55, sells: ['cocaine', 'amphetamine', 'joint'], till: 'c18' },
};
const NEAR = 85, FAR = 120, pick = (L) => L[floor(random() * L.length)], euro = (n) => String(n);

export class Dealers {
  constructor(story) { this.S = story; this.g = story.g; this.open = new Map(); this.run = null; this.t = 0; this.chk = 0; this.seen = null; }
  get mem() { const s = this.S.st; return s.deal || (s.deal = { gone: {}, said: {}, debt: 0, due: 0, lost: {}, rides: 0, bought: 0 }); }
  get now() { const T = this.g.tod; return T.day * 24 + T.hours; }
  // the night a dealer is gone for lasts until noon
  get night() { return floor((this.now - 12) / 24); }
  done(id) { return this.S.st.done.includes(id); }
  place(id) { const d = DEALERS[id]; return d.at[d.at.length > 1 ? (this.g.tod.day | 0) % d.at.length : 0]; }
  there(id) {
    const d = DEALERS[id], h = this.g.tod.hours, w = this.g.weather.state; if (this.mem.gone[id] === this.night || (id === 'jun' && this.done('c18'))) return false; if (id === 'student' && this.mem.ran > this.now) return false;
    if (d.dry && /rain|storm|drizzle|snow/.test(w)) return false; return (h >= d.from && h < d.to) || (h + 24 >= d.from && h + 24 < d.to);
  }
  // the next thing somebody says, everything once before anything comes again
  line(id, only) { const L = DEAL[id].steps, U = this.mem.said[id] || (this.mem.said[id] = []); let c = L.map((_, i) => i).filter((i) => (!only || only.includes(i)) && !U.includes(i)); if (!c.length) { const all = L.map((_, i) => i).filter((i) => !only || only.includes(i)); this.mem.said[id] = U.filter((i) => !all.includes(i)); c = all; } const i = only ? c[0] : pick(c); this.mem.said[id].push(i); return L[i]; }
  clear() { this.run = null; for (const [, e] of this.open) this.shut(e); this.open.clear(); this.seen = null; }
  shut(e) { if (e.a && !e.a.gone) e.a.show(false); if (e.pack) { e.pack.g.removeFromParent(); e.pack = null; } if (this.S.D.stages.get(e.at) === e.T) this.S.D.close(e.at); if (e.vend) this.S.D.close(e.vend); }
  begin(id, at) {
    const D = this.S.D, d = DEALERS[id], old = D.stages.get(at); if (old) return null; const gone = id === 'student' && this.done('c18'), T = D.open(at, d.form, gone ? [] : [id]), e = { id, at, T, W: T.W, a: gone ? null : D.get(id), st: 0, stand: 0, t: 0, empty: gone };
    if (e.a) { if (d.mark) { T.marks[id] = d.mark; D.put(e.a, T, d.mark); } e.a.take(d.pose, { snap: true, seat: d.mark ? d.mark[3] : undefined }); }
    if (id === 'coin') { D.open('lockervend', 'solo', []); e.vend = 'lockervend'; }
    if (gone) D.prop && T.kits.forEach((k) => k.prop && k.prop('pack', 1)); return e;
  }
  // give one of the things, or a little less than one
  hand(id, short) { const its = this.g.player.anim.items, sub = its.sub, n0 = sub.count(id); if (!sub.give(id)) return false; const e = sub.stash.find((q) => q.id === id); if (short && e && e.left - n0 > 1) e.left--; this.mem.bought++; return true; }
  pay(n) { const W = this.g.wardrobe; if (W.money < n) { this.g.hud.note('Not enough money.'); return false; } W.spend(n); this.S.snd.sfx('coins'); return true; }
  *ask(opts) { let got = -1; const S = this.S, P = this.g.player; P.script = { dx: 0, dz: 0, len: 0 }; S.ui.ask(opts, (i) => { got = i; }); while (got < 0) yield; P.script = null; S.nextLine = false; yield 0.15; return got; }
  *say(id, only) { yield* this.S.steps([this.line(id, only)]); }
  face(e, on) { const P = this.g.player; if (!e.a) return; e.a.lookAt = on ? { head: (o) => o.set(P.pos.x, P.pos.y + 1.45, P.pos.z) } : null; }
  off(e, v = 1.5) { this.mem.gone[e.id] = this.night; const a = e.a, W = e.W; e.st = 9; if (!a) return; a.clear(); a.take('stand'); const w = this.free(a, W); a.go([[a.x + sin(w.y) * w.d, a.z + cos(w.y) * w.d]], v, undefined, () => a.show(false)); }
  free(a, W) { const P = this.g.player.pos; let b = { y: W.yaw + PI / 2, d: 3, s: -9 }; for (let i = 0; i < 12; i++) { const y = W.yaw + i * PI / 6, d = this.S.D.free(a.x, a.baseY + 0.9, a.z, y, 22, 0.25) - 0.4, to = atan2(P.x - a.x, P.z - a.z), s = d - 12 * max(0, cos(y - to)); if (s > b.s && d > 1) b = { y, d, s }; } return b; }

  // ---------------------------------------------------------------- what happens with each of them
  *coin(e) {
    const d = DEALERS.coin; if (!this.pay(d.price)) return; yield* this.say('coin', [1, 2, 3]); const T = e.T, k = T.kits.find((q) => q.doors), free = k.doors.filter((q) => !q.open), n = pick(free.length ? free : k.doors).n;
    e.st = 3; this.off(e); yield 0.4; yield* this.S.do_locker({ a: [e.at, String(n)], text: 'Locker ' + n }); this.take(pick(d.sells), true);
  }
  take(id, short) { if (this.hand(id, short)) this.g.hud.toast(SUB[id].name); else this.g.hud.note('You have plenty of that already.'); }
  *auntie(e) {
    const d = DEALERS.auntie; this.face(e, true); yield* this.say('auntie'); const g = yield* this.ask(['Buy something · ' + d.price, 'Leave it']); if (g === 0 && this.pay(d.price)) { const says = pick(d.sells), is = random() < 0.35 ? pick(d.sells) : says; this.g.hud.note('“' + SUB[says].name + ',” she says.'); yield 1.4; this.take(is); e.wait = 25; } else e.wait = 12; this.face(e, false);
  }
  *smile(e) {
    const d = DEALERS.smile, M = this.mem; this.face(e, true); e.a.mood = 'smile';
    if (M.debt) { yield* this.say('smile', [1, 3]); const g = yield* this.ask(['Pay him back · ' + euro(M.debt), 'Next week']); if (g === 0) this.settle(); e.wait = 20; this.face(e, false); return; }
    yield* this.say('smile', [0, 1]); const g = yield* this.ask(['Buy something · ' + d.price, 'Pay later', 'Leave it']);
    if (g === 0 && this.pay(d.price)) this.take(pick(d.sells)); else if (g === 1) { M.debt = 120; M.due = this.now + 24 * 5; M.asked = 0; this.take(pick(d.sells)); } e.wait = 20; this.face(e, false);
  }
  settle() { const M = this.mem; if (!this.pay(M.debt)) return false; M.debt = 0; M.due = 0; M.asked = 0; if (M.lost.board) { delete M.lost.board; this.g.hud.note('Your board is standing by the door again the next morning.'); } return true; }
  // he comes to the door when something is owed
  *atDoor(e) {
    const M = this.mem; this.face(e, true); e.a.mood = 'smile'; yield* this.say('smile', [2, 3]); const g = yield* this.ask(['Pay him · ' + euro(M.debt), 'Not now']); if (g === 0 && this.settle()) { this.off(e); return; }
    M.asked = (M.asked || 0) + 1; M.due = this.now + 48; this.off(e); yield 3; const mine = this.g.traffic.mine; if (!M.lost.board) { M.lost.board = 1; const B = this.g.player.anim.board; if (B.state !== 'off') this.g.player.req.board = true; this.g.hud.note('Your board is gone.'); } else if (mine && !this.g.traffic.drive) { this.g.traffic.loseMine(); M.debt = 0; M.due = 0; this.g.hud.note('Your car is gone.'); } else { M.debt += 30; }
  }
  *student(e) {
    const d = DEALERS.student; this.face(e, true); yield* this.say('student'); const g = yield* this.ask(['Buy something · ' + d.price, 'Leave it']); if (g === 0 && this.pay(d.price)) this.take(pick(d.sells), true); e.wait = 25; this.face(e, false);
  }
  runs(e) { e.st = 9; this.mem.ran = this.now + 60; const a = e.a, w = this.free(a, e.W); for (const k of e.T.kits) if (k.prop) k.prop('pack', 1); a.clear(); a.take('stand', { snap: true }); a.go([[a.x + sin(w.y) * w.d, a.z + cos(w.y) * w.d]], 5.6, undefined, () => a.show(false)); e.left = 1; this.S.snd.sfx('thud', [a.x, a.y, a.z]); }
  *jun(e) {
    const d = DEALERS.jun, M = this.mem, n = M.rides++ % 2, S = this.S, to = pick(['carike', 'carrop']); S.ui.black(true, 0.6); yield 0.65; this.shut(e); this.open.delete('jun'); this.mem.gone.jun = this.night;
    const steps = DEAL['junride' + (n + 1)].steps.map((s) => (s.t === 'cut' ? { ...s, place: to } : s)); yield* S.steps(steps); S.leaveBlack(); yield 0.4; const g = yield* this.ask(['Buy something · ' + d.price, 'Leave it']); if (g === 0 && this.pay(d.price)) this.take(pick(d.sells));
  }

  // ---------------------------------------------------------------- every frame, after the story
  update(dt) {
    const S = this.S, g = this.g, P = g.player, M = this.mem; if (S.co || !S.active || !(S.st.free || S.st.ended)) { if (this.open.size || this.run) this.clear(); return; }
    this.t += dt; if (this.run) { this.run.tick(dt); if (this.run && this.run.done) this.run = null; if (this.run) { this.seen = null; return; } }
    if (S.D.on || S.busy || P.where === 'transit') return;
    if ((this.chk -= dt) <= 0) {
      this.chk = 0.6; for (const id in DEALERS) { const at = this.place(id), e = this.open.get(id), W = S.D.at(e ? e.at : at), d = hypot(W.gx - P.pos.x, W.gz - P.pos.z), on = this.there(id); if (e) { if ((d > FAR || (!on && e.st < 9 && d > 24)) || (e.st === 9 && d > 45)) { this.shut(e); this.open.delete(id); } } else if (on && d < NEAR && abs(W.gy - P.pos.y) < 14) { const q = this.begin(id, at); if (q) this.open.set(id, q); } }
      // the one who is owed something
      const H = PLACES.homedoor && S.D.at('homedoor'), v = this.open.get('door'); if (H && M.debt && this.now > M.due && !v && !this.open.has('smile')) { const d = hypot(H.gx - P.pos.x, H.gz - P.pos.z); if (d < 40 && d > 9 && P.where === 'out') { const T = S.D.open('homedoor', 'solo', ['smile']), a = S.D.get('smile'); a.take('pockets', { snap: true }); this.open.set('door', { id: 'smile', at: 'homedoor', T, W: T.W, a, st: 0, t: 0, door: 1 }); } } else if (v && (hypot(H.gx - P.pos.x, H.gz - P.pos.z) > 60 || (v.st === 9 && M.debt && this.now > M.due))) { this.shut(v); this.open.delete('door'); }
    }
    let best = null, bd = 34; for (const [key, e] of this.open) { const a = e.a; if (!a) { this.lying(e); continue; } if (a.gone && e.st === 9 && !e.left) continue; const d = hypot(a.x - P.pos.x, a.z - P.pos.z); if (d < bd && e.st < 9) { bd = d; best = a; } if (e.wait > 0) e.wait -= dt; this.near(e, d, dt, key); }
    this.seen = best;
  }
  lying(e) { const P = this.g.player, d = hypot(e.W.x - P.pos.x, e.W.z - P.pos.z); if (d < 1.9 && !this.S.focus) this.S.focus = { label: 'Look inside', fn: () => this.g.hud.note('A book on pharmacology. Three pages are marked.') }; }
  go(gen) { this.run = this.S.co1(gen); this.run.tick(0); }
  near(e, d, dt, key) {
    const S = this.S, P = this.g.player, a = e.a, still = P.speed < 0.35, say = (label, gen) => { if (!S.focus && !(e.wait > 0)) S.focus = { label, fn: () => this.go(gen()) }; };
    if (e.left && !e.took) { const w = hypot(e.W.x - P.pos.x, e.W.z - P.pos.z); if (w < 1.7 && !S.focus) S.focus = { label: 'Pick up what he dropped', fn: () => { e.took = 1; for (const k of e.T.kits) if (k.prop) k.prop('pack', 0); this.take(pick(DEALERS.student.sells)); } }; return; }
    if (e.st === 9) return;
    if (key === 'door') { if (d < 6) this.face(e, true); if (d < 3) this.go(this.atDoor(e)); return; }
    switch (e.id) {
      case 'coin': {
        // only for somebody who walks past, buys a drink and comes back
        const V = S.D.at('lockervend'), dv = hypot(V.gx - P.pos.x, V.gz - P.pos.z); if (d < 3.4 && still) e.stand += dt; else e.stand = max(0, e.stand - dt * 0.4);
        if (e.st === 0) { if (d < 6 && !still) e.by = 1; if (e.by && d > 7) e.st = 1; if (e.stand > 1.6 && !e.told) { e.told = 1; this.go(this.say('coin', [0])); } else if (e.told && e.stand > 4.5) this.off(e); }
        if ((e.st === 1 || e.st === 0) && dv < 2.1 && !S.focus) S.focus = { label: 'Buy a drink', fn: () => { if (!this.pay(1.2)) return; S.snd.sfx('vend', [V.x, V.y + 0.6, V.z]); P.anim.items.give('drink', 'warm milk coffee'); if (e.st === 1) e.st = 2; } };
        if (e.st === 2 && d < 2.6) say('Hold out ' + DEALERS.coin.price, () => this.coin(e)); break;
      }
      case 'auntie': if (d < 2.3) say('Talk to her', () => this.auntie(e)); break;
      case 'smile': if (d < 2.4) say('Talk to him', () => this.smile(e)); break;
      case 'student': if (d < 11 && P.speed > 3.4) { this.runs(e); break; } this.face(e, d < 9); if (d < 2.3) say('Talk to him', () => this.student(e)); break;
      case 'jun': this.face(e, d < 8); if (d < 3) say('Get in', () => this.jun(e)); break;
    }
  }
  // what is not there any more
  get noBoard() { return !!(this.S.st.deal && this.S.st.deal.lost && this.S.st.deal.lost.board); }
}
