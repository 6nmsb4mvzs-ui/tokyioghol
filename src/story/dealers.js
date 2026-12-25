// The people who sell something. They stand in the city in free time, each in a place and at hours
// of their own, and each of them has to be dealt with differently: one only sells to those who walk
// on, one does not know herself what she has, one gives credit, one runs away, one takes one along
// in his car. Nothing marks them; they stand at walls and in side streets, never in a shop.
// Or one writes to them: they send a place not far from where one is and wait there for some hours.
// Written to they are easy to deal with; what they are like is in what they write and say.
import { DEAL } from './parse.js';
import { CORNERS } from './corners.js';
import { Offer } from './pass.js';
import { PLACES } from './places.js';
import { SUB } from '../subs/defs.js';

const { hypot, sin, cos, abs, random, floor, atan2, min, max, PI } = Math;
//   sells           what, and what it costs       phone [from, to]   the hours at which they come
//   since           the chapter after which one has their number; till: the one after which they are gone
export const DEALERS = {
  coin: { at: ['lockers'], from: 21, to: 26, form: 'side', pose: 'lean', price: 42, sells: { amphetamine: 28, mdma: 36, ketamine: 52 }, phone: [15, 28], since: 'c04' },
  auntie: { at: ['pinball'], from: 12, to: 18.4, dry: 1, form: 'solo', pose: 'sit', mark: [0.1, 0, 0.1, 0.42], sells: { joint: 12, amphetamine: 18, mushrooms: 22 }, phone: [6, 22] },
  smile: { at: ['smile'], from: 24, to: 28, form: 'side', pose: 'pockets', sells: { mdma: 70, ketamine: 85, cocaine: 120 }, phone: [19, 30] },
  student: { at: ['studentshimo', 'studentcampus'], from: 18, to: 23, form: 'solo', pose: 'lean', sells: { lsd: 30, mushrooms: 40, mdma: 45 }, till: 'c18', phone: [11, 26] },
  jun: { at: ['juncar'], from: 19, to: 25, form: 'solo', pose: 'lean', sells: { joint: 20, amphetamine: 30, cocaine: 95 }, till: 'c18', phone: [15, 28], since: 'c05' },
};
const NEAR = 85, FAR = 120, WAIT = 4, pick = (L) => L[floor(random() * L.length)], any = (id) => pick(Object.keys(DEALERS[id].sells)), euro = (n) => n.toLocaleString('en-US') + ' €', WET = /rain|storm|drizzle|snow/;

export class Dealers {
  constructor(story) { this.S = story; this.g = story.g; this.open = new Map(); this.run = null; this.t = 0; this.chk = 0; this.seen = null; this.hiT = 14; this.offer = null; }
  get mem() { const s = this.S.st; return s.deal || (s.deal = { gone: {}, said: {}, debt: 0, due: 0, lost: {}, rides: 0, bought: 0 }); }
  // where they wait after having been written to: { who: { at, till } }
  get meets() { const M = this.mem; return M.meets || (M.meets = {}); }
  get now() { const T = this.g.tod; return T.day * 24 + T.hours; }
  // the night a dealer is gone for lasts until noon
  get night() { return floor((this.now - 12) / 24); }
  done(id) { return this.S.st.done.includes(id); }
  place(id) { const d = DEALERS[id]; return d.at[d.at.length > 1 ? (this.g.tod.day | 0) % d.at.length : 0]; }
  there(id) {
    const d = DEALERS[id], h = this.g.tod.hours, w = this.g.weather.state; if (this.mem.gone[id] === this.night || (id === 'jun' && this.done('c18'))) return false; if (id === 'student' && this.mem.ran > this.now) return false;
    if (d.dry && WET.test(w)) return false; return (h >= d.from && h < d.to) || (h + 24 >= d.from && h + 24 < d.to);
  }
  // the next thing somebody says, everything once before anything comes again
  line(id, only) { const L = DEAL[id].steps, U = this.mem.said[id] || (this.mem.said[id] = []); let c = L.map((_, i) => i).filter((i) => (!only || only.includes(i)) && !U.includes(i)); if (!c.length) { const all = L.map((_, i) => i).filter((i) => !only || only.includes(i)); this.mem.said[id] = U.filter((i) => !all.includes(i)); c = all; } const i = only ? c[0] : pick(c); this.mem.said[id].push(i); return L[i]; }
  // the story goes on: nobody waits any more
  drop() { this.clear(); this.mem.meets = {}; }
  clear() { this.run = null; this.offer = null; for (const [, e] of this.open) this.shut(e); this.open.clear(); this.seen = null; }
  shut(e) { if (e.a && !e.a.gone) e.a.show(false); if (e.pack) { e.pack.g.removeFromParent(); e.pack = null; } if (this.S.D.stages.get(e.at) === e.T) this.S.D.close(e.at); if (e.vend) this.S.D.close(e.vend); }
  // text: they are there because of a message
  begin(id, at, text) {
    const D = this.S.D, d = text && id === 'student' ? { ...DEALERS[id], pose: 'stand', mark: [0, 0, 0] } : DEALERS[id], old = D.stages.get(at); if (old) return null; const gone = id === 'student' && this.done('c18'), T = D.open(at, d.form, gone ? [] : [id]), e = { id, at, T, W: T.W, a: gone ? null : D.get(id), st: 0, stand: 0, t: 0, empty: gone };
    // (at a corner the wall is 0.75 m behind; whoever leans has it at the back)
    if (e.a && text && d.pose === 'lean' && at !== this.place(id)) { const W = T.W, s = -sin(W.yaw), c = -cos(W.yaw), C = this.g.collision, b = min(C.cast(W.x, W.y + 0.4, W.z, s, 0, c, 1.5, 0), C.cast(W.x, W.y + 1.3, W.z, s, 0, c, 1.5, 0)); T.marks[id] = [0, -max(0, min(0.6, b - 0.33)), 0]; D.put(e.a, T, T.marks[id]); }
    if (e.a) { if (d.mark) { T.marks[id] = d.mark; D.put(e.a, T, d.mark); } e.a.take(d.pose, { snap: true, seat: d.mark ? d.mark[3] : undefined }); }
    if (id === 'coin' && at === 'lockers') { D.open('lockervend', 'solo', []); e.vend = 'lockervend'; }
    if (gone) D.prop && T.kits.forEach((k) => k.prop && k.prop('pack', 1)); return e;
  }
  // ---------------------------------------------------------------- by phone
  // whose number one has
  known(id) { const d = DEALERS[id]; return !(d.till && this.done(d.till)) && !(d.since && !this.done(d.since)); }
  comes(id) { const h = this.g.tod.hours, [a, b] = DEALERS[id].phone; return (h >= a && h < b) || (h + 24 >= a && h + 24 < b); }
  // what is written to them now: the one of their chats that has been had the longest time ago, or what the hour asks for
  chat(id) {
    const M = this.mem, R = this.S.friends.R; if (!this.comes(id)) return id + 'no'; if (DEALERS[id].dry && WET.test(this.g.weather.state)) return id + 'rain'; if (id === 'smile' && M.debt) return 'smileowed'; if (this.now - ((M.sold || {})[id] ?? -99) < 1) return id + 'soon'; if (id === 'student' && M.ran > this.now) return 'studentran';
    let b = null, bt = 1e9; for (let i = 1; DEAL[id + i]; i++) { const t = R.done[id + i] ?? -1; if (t < bt) { bt = t; b = id + i; } } return b;
  }
  opts(id) {
    if (!this.known(id)) return []; const F = this.S.friends, q = this.meets[id], start = (c) => ({ text: DEAL[c].title, fn: () => F.start(id, c) }); if (!q) return [start(this.chat(id))];
    const W = this.S.D.at(q.at), P = this.g.player.pos; return hypot(W.gx - P.x, W.gz - P.z) > 340 && !this.open.has(id) ? [start(id + 'far')] : [];
  }
  // a corner not far from here where nobody else waits; their own place when they are there anyway
  corner(id) {
    const P = this.g.player.pos, D = this.S.D, own = this.place(id), O = D.at(own), used = new Set(Object.values(this.meets).map((q) => q.at.replace(/^\D+/, ''))); if (this.there(id) && id !== 'jun' && hypot(O.gx - P.x, O.gz - P.z) < 300) return own;
    const L = CORNERS.map((c, i) => ({ i, d: hypot(c[0] - P.x, c[2] - P.z) })).filter((c) => c.d > 95 && !used.has(String(c.i))).sort((a, b) => a.d - b.d); return id + pick(L.slice(0, 3).filter((c, i) => !i || c.d < 330)).i;
  }
  date(id) { const at = this.corner(id), e = this.open.get(id); if (e && e.at === at && e.st < 9) { e.text = true; e.over = 0; e.wait = 0; } else if (e) { this.shut(e); this.open.delete(id); } this.meets[id] = { at, till: this.now + WAIT }; this.S.friends.put(id, 0, '', ['loc', at]); return at; }
  // whoever has not been written to yet gives one their number, one after the other
  hello(dt) {
    if ((this.hiT -= dt) > 0) return; this.hiT = 70 + random() * 60; const S = this.S, F = S.friends; if (this.g.player.where === 'transit' || Object.keys(F.R.run).length) return;
    const L = ['auntie', 'student', 'smile', 'coin'].filter((id) => this.known(id) && this.comes(id) && !(S.st.th[id] && S.st.th[id].length)); if (L.length) F.start(L[0], L[0] + 'hi', true);
  }
  // one of them stands there because of a message
  *met(e) {
    const id = e.id, d = DEALERS[id], M = this.mem; this.face(e, true); if (id === 'smile') e.a.mood = 'smile'; yield* this.step(e); this.g.player.script = this.turned(); yield* this.say(id + 'met'); this.g.player.script = null; let n = 0;
    if (id === 'smile' && M.debt) { const g = yield* this.ask(['Pay him back · ' + euro(M.debt), 'Next week']); if (g !== 0 || !this.settle()) { e.wait = 8; return; } n++; }
    n += yield* this.shop(e, n);
    if (!n) { e.wait = 5; return; } (M.sold || (M.sold = {}))[id] = this.now; delete this.meets[id]; this.S.save(); e.over = 1; if (id !== 'auntie') { yield 0.6; this.off(e); }
  }
  // what they have, and what it costs; until one has had enough. o.short: there is a little less in it, o.mix: she mistakes one for the other
  *shop(e, n = 0, o = {}) {
    const id = e.id, d = DEALERS[id], M = this.mem, ids = Object.keys(d.sells); let m = 0; for (;;) {
      const g = yield* this.ask([...ids.map((k) => SUB[k].name + ' · ' + euro(d.sells[k])), n + m ? 'That’s all' : 'Leave it']); if (g >= ids.length) return m; const k = ids[g], c = d.sells[k]; if (!this.room(k)) { this.g.hud.note('You have plenty of that already.'); continue; }
      if (id === 'smile' && !M.debt) { const later = yield* this.ask(['Pay · ' + euro(c), 'Pay later', 'Leave it']); if (later === 2) continue; if (later === 1) { M.debt = c + 25; M.due = this.now + 24 * 5; M.asked = 0; } else if (!this.pay(c)) continue; } else if (!this.pay(c)) continue;
      yield* this.pass(e); this.take(o.mix && random() < 0.2 ? pick(ids.filter((q) => this.room(q))) : k, o.short); m++;
    }
  }
  // it goes from hand to hand
  *pass(e) { const P = this.g.player, a = e.a; if (!a || a.gone) return; yield* this.step(e); const y = a.y + (a.seated ? 0.8 : 1.1) * a.sc; if (this.offer) this.offer.finish(); this.offer = new Offer(a, P.pos, y); P.script = this.turned(); yield 0.35; P.script = null; P.act('reach', y); yield 0.75; this.S.snd.sfx('cloth'); }
  // ---------------------------------------------------------------- money and goods
  room(id) { const s = this.g.player.anim.items.sub, e = s.stash.find((q) => q.id === id); return !e || e.left < SUB[id].item.uses * 3; }
  // give one of the things, or a little less than one
  hand(id, short) { const its = this.g.player.anim.items, sub = its.sub, n0 = sub.count(id); if (!sub.give(id)) return false; const e = sub.stash.find((q) => q.id === id); if (short && e && e.left - n0 > 1) e.left--; this.mem.bought++; return true; }
  pay(n) { const W = this.g.wardrobe; if (W.money < n) { this.g.hud.note('Not enough money.'); return false; } W.spend(n); this.S.snd.sfx('coins'); return true; }
  *ask(opts) { let got = -1; const S = this.S, P = this.g.player; P.script = this.turned(); S.ui.ask(opts, (i) => { got = i; }); while (got < 0) yield; P.script = null; S.nextLine = false; yield 0.15; return got; }
  // stands still, turned to the one it is about (through the eyes: as one looks)
  turned() { const P = this.g.player, a = this.with; return a && !a.gone && !P.fp ? { dx: a.x - P.pos.x, dz: a.z - P.pos.z, len: 0, look: 1 } : { dx: 0, dz: 0, len: 0 }; }
  // a step or two up to them, near enough to be given something
  *step(e) { const P = this.g.player, a = e.a, t = this.t; while (a && !a.gone && !P.seat && this.t - t < 1.8) { const x = a.x - P.pos.x, z = a.z - P.pos.z, d = hypot(x, z); if (d < 1.12) break; P.script = { dx: x / d, dz: z / d, len: min(0.8, max(0.3, (d - 0.95) * 1.5)) }; yield; } }
  *say(id, only) { yield* this.S.steps([this.line(id, only)]); }
  face(e, on) { const P = this.g.player; if (!e.a) return; if (this.run || on) this.with = on ? e.a : null; e.a.lookAt = on ? { head: (o) => o.set(P.pos.x, P.pos.y + 1.45, P.pos.z) } : null; }
  off(e, v = 1.5) { if (!e.text) this.mem.gone[e.id] = this.night; const a = e.a, W = e.W; e.st = 9; if (!a) return; a.clear(); a.take('stand'); const w = this.free(a, W); a.go([[a.x + sin(w.y) * w.d, a.z + cos(w.y) * w.d]], v, undefined, () => a.show(false)); }
  free(a, W) { const P = this.g.player.pos; let b = { y: W.yaw + PI / 2, d: 3, s: -9 }; for (let i = 0; i < 12; i++) { const y = W.yaw + i * PI / 6, d = this.S.D.free(a.x, a.baseY + 0.9, a.z, y, 22, 0.25) - 0.4, to = atan2(P.x - a.x, P.z - a.z), s = d - 12 * max(0, cos(y - to)); if (s > b.s && d > 1) b = { y, d, s }; } return b; }

  // ---------------------------------------------------------------- what happens with each of them
  *coin(e) {
    if (!this.pay(DEALERS.coin.price)) return; yield* this.say('coin', [1, 2, 3]); const T = e.T, k = T.kits.find((q) => q.doors), free = k.doors.filter((q) => !q.open), n = pick(free.length ? free : k.doors).n;
    e.st = 3; this.off(e); yield 0.4; yield* this.S.do_locker({ a: [e.at, String(n)], text: 'Locker ' + n }); this.take(any('coin'), true);
  }
  take(id, short) { if (this.hand(id, short)) this.g.hud.toast(SUB[id].name); else this.g.hud.note('You have plenty of that already.'); }
  *auntie(e) { this.face(e, true); yield* this.say('auntie'); e.wait = (yield* this.shop(e, 0, { mix: 1 })) ? 25 : 12; this.face(e, false); }
  *smile(e) {
    const M = this.mem; this.face(e, true); e.a.mood = 'smile';
    if (M.debt) { yield* this.say('smile', [1, 3]); const g = yield* this.ask(['Pay him back · ' + euro(M.debt), 'Next week']); if (g === 0) this.settle(); e.wait = 20; this.face(e, false); return; }
    yield* this.say('smile', [0, 1]); yield* this.shop(e); e.wait = 20; this.face(e, false);
  }
  settle() { const M = this.mem; if (!this.pay(M.debt)) return false; M.debt = 0; M.due = 0; M.asked = 0; if (M.lost.board) { delete M.lost.board; this.g.hud.note('Your board is standing by the door again the next morning.'); } return true; }
  // he comes to the door when something is owed
  *atDoor(e) {
    const M = this.mem; this.face(e, true); e.a.mood = 'smile'; yield* this.say('smile', [2, 3]); const g = yield* this.ask(['Pay him · ' + euro(M.debt), 'Not now']); if (g === 0 && this.settle()) { this.off(e); return; }
    M.asked = (M.asked || 0) + 1; M.due = this.now + 48; this.off(e); yield 3; const mine = this.g.traffic.mine; if (!M.lost.board) { M.lost.board = 1; const B = this.g.player.anim.board; if (B.state !== 'off') this.g.player.req.board = true; this.g.hud.note('Your board is gone.'); } else if (mine && !mine.own && !this.g.traffic.drive) { this.g.traffic.loseMine(); M.debt = 0; M.due = 0; this.g.hud.note('Your car is gone.'); } else { M.debt += 30; }
  }
  *student(e) { this.face(e, true); yield* this.say('student'); yield* this.shop(e, 0, { short: 1 }); e.wait = 25; this.face(e, false); }
  runs(e) { e.st = 9; this.mem.ran = this.now + 60; const a = e.a, w = this.free(a, e.W); for (const k of e.T.kits) if (k.prop) k.prop('pack', 1); a.clear(); a.take('stand', { snap: true }); a.go([[a.x + sin(w.y) * w.d, a.z + cos(w.y) * w.d]], 5.6, undefined, () => a.show(false)); e.left = 1; this.S.snd.sfx('thud', [a.x, a.y, a.z]); }
  *jun(e) {
    const M = this.mem, n = M.rides++ % 2, S = this.S, to = pick(['carike', 'carrop']); S.ui.black(true, 0.6); yield 0.65; this.shut(e); this.open.delete('jun'); this.mem.gone.jun = this.night;
    const steps = DEAL['junride' + (n + 1)].steps.map((s) => (s.t === 'cut' ? { ...s, place: to } : s)); yield* S.steps(steps); S.leaveBlack(); yield 0.4; yield* this.shop({ id: 'jun' });
  }

  // ---------------------------------------------------------------- every frame, after the story
  update(dt) {
    const S = this.S, g = this.g, P = g.player, M = this.mem; if (S.co || !S.active || !(S.st.free || S.st.ended)) { if (this.open.size || this.run) this.clear(); return; }
    this.t += dt; if (this.offer) { this.offer.update(dt); if (this.offer.done) this.offer = null; } if (this.run) { this.run.tick(dt); if (this.run && this.run.done) this.run = null; if (this.run) { this.seen = null; return; } }
    if (S.D.on || S.busy || P.where === 'transit') return; this.hello(dt);
    if ((this.chk -= dt) <= 0) {
      this.chk = 0.6; for (const id in DEALERS) {
        // (somebody has not come: a message, and it is over)
        let q0 = this.meets[id]; if (q0 && (!this.known(id) || !PLACES[q0.at])) { delete this.meets[id]; q0 = null; } const e = this.open.get(id), at = e ? e.at : q0 ? q0.at : this.place(id), W = S.D.at(at), d = hypot(W.gx - P.pos.x, W.gz - P.pos.z);
        if (q0 && this.now > q0.till && d > 30) { delete this.meets[id]; q0 = null; if (!S.friends.R.run[id]) S.friends.start(id, id + 'gone', true); }
        const on = q0 ? true : e && (e.text || e.over) ? d < 45 && !!e.over && id === 'auntie' : this.there(id);
        if (e) { if ((d > FAR || (!on && e.st < 9 && d > 24)) || (e.st === 9 && d > 45)) { this.shut(e); this.open.delete(id); } } else if (on && d < NEAR && abs(W.gy - P.pos.y) < 14) { const q = this.begin(id, at, !!q0); if (q) { q.text = !!q0; this.open.set(id, q); } } }
      // the one who is owed something
      const H = PLACES.homedoor && S.D.at('homedoor'), v = this.open.get('door'); if (H && M.debt && this.now > M.due && !v && !this.open.has('smile')) { const d = hypot(H.gx - P.pos.x, H.gz - P.pos.z); if (d < 40 && d > 9 && P.where === 'out') { const T = S.D.open('homedoor', 'solo', ['smile']), a = S.D.get('smile'); a.take('pockets', { snap: true }); this.open.set('door', { id: 'smile', at: 'homedoor', T, W: T.W, a, st: 0, t: 0, door: 1 }); } } else if (v && (hypot(H.gx - P.pos.x, H.gz - P.pos.z) > 60 || (v.st === 9 && M.debt && this.now > M.due))) { this.shut(v); this.open.delete('door'); }
    }
    let best = null, bd = 34; for (const [key, e] of this.open) { const a = e.a; if (!a) { this.lying(e); continue; } if (a.gone && e.st === 9 && !e.left) continue; const d = abs(a.y - P.pos.y) > 2.2 ? 99 : hypot(a.x - P.pos.x, a.z - P.pos.z); if (d < bd && e.st < 9) { bd = d; best = a; } if (e.wait > 0) e.wait -= dt; this.near(e, d, dt, key); }
    this.seen = best;
  }
  lying(e) { const P = this.g.player, d = hypot(e.W.x - P.pos.x, e.W.z - P.pos.z); if (d < 1.9 && !this.S.focus) this.S.focus = { label: 'Look inside', fn: () => this.g.hud.note('A book on pharmacology. Three pages are marked.') }; }
  go(gen) { this.run = this.S.co1(gen); this.run.tick(0); }
  near(e, d, dt, key) {
    const S = this.S, P = this.g.player, still = P.speed < 0.35, say = (label, gen) => { if (!S.focus && !(e.wait > 0)) S.focus = { label, fn: () => this.go(gen()) }; };
    if (e.left && !e.took) { const w = hypot(e.W.x - P.pos.x, e.W.z - P.pos.z); if (w < 1.7 && !S.focus) S.focus = { label: 'Pick up what he dropped', fn: () => { e.took = 1; for (const k of e.T.kits) if (k.prop) k.prop('pack', 0); this.take(any('student')); } }; return; }
    if (e.st === 9) return;
    if (key === 'door') { if (d < 6) this.face(e, true); if (d < 3) this.go(this.atDoor(e)); return; }
    if (e.text) { if (e.over) return; if (e.id === 'student' && d < 8 && P.speed > 4.2) { delete this.meets.student; this.runs(e); return; } this.face(e, d < 9); if (d < 2.4) say(e.id === 'auntie' ? 'Talk to her' : 'Talk to him', () => this.met(e)); return; }
    switch (e.id) {
      case 'coin': {
        // only for somebody who walks past, buys a drink and comes back
        const V = S.D.at('lockervend'), dv = hypot(V.gx - P.pos.x, V.gz - P.pos.z); if (d < 3.4 && still) e.stand += dt; else e.stand = max(0, e.stand - dt * 0.4);
        if (e.st === 0) { if (d < 6 && !still) e.by = 1; if (e.by && d > 7) e.st = 1; if (e.stand > 1.6 && !e.told) { e.told = 1; this.go(this.say('coin', [0])); } else if (e.told && e.stand > 4.5) this.off(e); }
        if ((e.st === 1 || e.st === 0) && dv < 2.1 && !S.focus) S.focus = { label: 'Buy a drink', fn: () => { if (!this.pay(1.2)) return; S.snd.sfx('vend', [V.x, V.y + 0.6, V.z]); P.anim.items.give('drink', 'warm milk coffee'); if (e.st === 1) e.st = 2; } };
        if (e.st === 2 && d < 2.6) say('Hold out ' + euro(DEALERS.coin.price), () => this.coin(e)); break;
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
