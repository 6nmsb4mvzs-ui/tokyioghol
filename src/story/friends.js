// The friends, in the time between the chapters and after the last one. One can write to them; they
// write back, some of them from alone; some of it ends with a place on the map where one of them then
// really stands and waits. What is said there is a small scene; after it they may come along for a
// while, on foot or in the car, and say something now and then.
import { FRIENDS, DEAL, JOB, ORDER, walk } from './parse.js';
import { DEALERS } from './dealers.js';
import { PEOPLE } from '../jobs/jobs.js';

const { hypot, sin, cos, abs, random, floor, min, max } = Math, IDX = Object.fromEntries(ORDER.map((o, i) => [o[0], i]));
const chat = (id) => FRIENDS[id] || DEAL[id] || JOB[id], ALL = Object.values(FRIENDS), CHATS = ALL.filter((m) => m.who), NEAR = 85, FAR = 120, WAIT = 5;
const hasMeet = (m) => m.meets ?? (m.meets = [...walk(m.steps)].some((s) => s.t === 'meet'));
const isLoc = (s) => s.t === 'msg' && s.at && s.at[0] === 'loc', cutOf = (m) => m.steps.find((s) => s.t === 'cut');
// from June on
const SUMMER = { alex: 'home', yuna: 'go', hina: 'june2', mio: 'june', nene: 'school', jun: 'cook' };

export class Friends {
  constructor(story) { this.S = story; this.g = story.g; this.here = null; this.walk = null; this.run = null; this.mine = false; this.chk = 0; this.spont = 50 + random() * 60; this.rideT = 0; }
  // chats: what is over, what is going on, where somebody waits, whom one has let wait
  get R() { const s = this.S.st; return s.fr || (s.fr = { done: {}, run: {}, meet: null, miss: {}, said: {} }); }
  get now() { const T = this.g.tod; return T.day * 24 + T.hours; }
  get ok() { const S = this.S; return S.active && !S.co && (S.st.free || S.st.ended); }
  inHours(m) { const h = this.g.tod.hours, a = m.from ?? 0, b = m.to ?? 24; return (h >= a && h < b) || (h + 24 >= a && h + 24 < b); }
  // is it the time for a chat: in the story, in the day, and after what has been said before
  fits(m) { const st = this.S.st, n = st.done.length; if (m.ended ? !st.ended : st.ended && m.before) return false; if (m.after && n <= IDX[m.after]) return false; if (m.before && n > IDX[m.before]) return false; return true; }
  can(m) {
    const R = this.R, st = this.S.st; if (!this.fits(m) || !this.inHours(m) || R.run[m.who] || (m.need && !(R.done[m.need] || st.flags[m.need]))) return false;
    if (R.done[m.id] !== undefined && !(m.again && this.now - R.done[m.id] > 6)) return false; return !hasMeet(m) || !(R.meet || this.walk || R.miss[m.who]);
  }
  // a chat as far as it has gone: what has been and will be written, up to the next thing to choose
  flat(r) {
    const M = chat(r.id), out = []; let k = 0, wait = null; const go = (L) => { for (const s of L) { if (wait) return; if (s.t !== 'choice') { out.push(s); continue; } if (k >= r.ch.length) { wait = s; return; } const o = s.opts[r.ch[k++]]; out.push({ t: 'msg', from: 'kai', to: M.who, text: o.text, now: 1 }); go(o.steps); } };
    if (!M.first && !r.first && M.who) out.push({ t: 'msg', from: 'kai', to: M.who, text: M.title, now: 1 }); go(M.steps); return { out, wait };
  }
  // what one can write to somebody right now
  opts(who) {
    if (!this.ok || this.S.D.on || (this.walk && this.walk.id === who)) return []; const R = this.R, r = R.run[who], L = [], start = (id, x) => () => this.start(who, id, false, x);
    if (r) { if (JOB[r.id] && this.S.jobs.on && !/_off$/.test(r.id)) return []; const f = this.flat(r); return r.i >= f.out.length && f.wait ? f.wait.opts.map((o, i) => ({ text: o.text, fn: () => { r.ch.push(i); r.w = 0; this.S.snd.sfx('tick'); this.chats(0); } })) : []; }
    if (DEALERS[who]) return this.S.dealers.opts(who); const J = this.S.jobs.opts(who);
    if (R.meet && R.meet.who === who) return FRIENDS['cant_' + who] ? [{ text: 'cant make it. sorry', fn: () => { this.miss(); start('cant_' + who)(); } }] : [];
    const q = R.miss[who]; if (q && !R.meet && !this.walk && this.fits(FRIENDS[q.conv]) && this.inHours(FRIENDS[q.conv])) L.push({ text: 'sorry about before. are you still around', fn: start('late_' + who, { re: q }) });
    for (const again of [false, true]) for (const m of CHATS) if (m.who === who && !m.first && !!m.again === again && this.can(m)) L.push({ text: m.title, fn: start(m.id) }); return J.length ? [...L.slice(0, 2), ...J] : L.slice(0, 3);
  }
  // a chat begins; first: with what the other one writes
  start(who, id, first, x) { this.R.run[who] = { id, ch: [], i: 0, w: first ? 1 : 0, ...(first ? { first: 1 } : {}), ...x }; if (!first) { this.S.snd.sfx('tick'); this.chats(0); } }
  // those one could write to, thread or not
  get up() { return this.ok ? [...new Set(CHATS.map((m) => m.who).concat(Object.keys(DEALERS), Object.keys(PEOPLE)))].filter((w) => this.opts(w).length) : []; }
  typing(who) { const r = this.R.run[who]; if (!r || !this.ok) return false; const f = this.flat(r), s = f.out[r.i]; return !!s && s.t === 'msg' && s.from !== 'kai' && r.w < 0.6 + s.text.length * 0.045; }
  // ---------------------------------------------------------------- writing
  put(who, me, text, at) {
    const S = this.S, st = S.st, L = st.th[who] || (st.th[who] = []), h = this.g.tod.hours, t = String(floor(h)).padStart(2, '0') + ':' + String(floor(h % 1 * 60)).padStart(2, '0'); L.push({ f: me ? 1 : 0, x: text, a: at || undefined, t, d: this.g.tod.day }); if (L.length > 160) L.shift();
    if (!me && !(S.phone && S.phone.reading(who))) st.un[who] = (st.un[who] || 0) + 1; S.save(); S.snd.sfx(me ? 'sent' : 'msg'); if (S.phone) S.phone.got(who, me ? null : { text, at });
  }
  chats(dt) {
    const R = this.R; for (const who of Object.keys(R.run)) {
      const r = R.run[who]; if (!chat(r.id)) { delete R.run[who]; continue; } if (JOB[r.id]) { if (r.d0 === undefined || r.d0 > this.now) r.d0 = this.now; if (this.now - r.d0 > 3 && !this.typing(who)) { delete R.run[who]; this.S.jobs.leave(who); continue; } } let f = this.flat(r); const was = this.typing(who); r.w -= dt; let n = 0;
      while (r.i < f.out.length && r.w <= 0 && n++ < 9) {
        const s = f.out[r.i++]; if (s.t === 'msg') { const me = s.from === 'kai'; this.put(who, me, s.text, s.at); const x = f.out[r.i]; if (x && x.t === 'msg') { const type = x.from === 'kai' ? (x.now ? 0 : 0.8 + x.text.length * 0.03) : min(4.2, 0.9 + x.text.length * 0.04); r.w = type + (me && x.from !== 'kai' ? 1.6 + random() * 3.4 + (r.i < 2 ? random() * 4 : 0) : 0.35); } } else if (s.t === 'deal') this.S.dealers.date(who); else if (s.t === 'job') this.S.jobs.take(who, s.a[0]); else if (s.t === 'nojob') this.S.jobs.leave(who); else if (s.t === 'meet') this.date(who, r.id, s.a[0], this.placeIn(f.out)); else if (s.t === 'set') this.S.st.flags[s.a[0]] = 1;
      }
      if (r.i >= f.out.length && !f.wait) { delete R.run[who]; if (r.re) { const q = r.re; delete R.miss[who]; if (q.at) { this.put(who, 0, '', ['loc', q.at]); this.date(who, q.conv, q.id, q.at); } } else if (chat(r.id).who) R.done[r.id] = this.now; this.S.save(); this.dirty = true; }
      if (was !== this.typing(who) || n) this.dirty = true;
    }
    if (this.dirty) { this.dirty = false; const P = this.S.phone; if (P && P.isOpen && (P.app === 'thr' || P.app === 'home')) P.draw(); }
  }
  placeIn(L) { let p = null; for (const s of L) if (isLoc(s)) p = s.at[1]; return p; }
  // they are on their way there and wait for some hours
  date(who, conv, id, at) { const m = FRIENDS[conv]; let till = this.now + WAIT; if (m && m.till) till = max(this.now + 0.4, floor(this.now / 24) * 24 + m.till); this.R.meet = { id, who, at, conv, till }; this.spont = max(this.spont, 200); }
  miss() { const q = this.R.meet; if (!q) return; this.R.miss[q.who] = { id: q.id, at: q.at, conv: q.conv }; this.R.meet = null; this.shut(); }

  // ---------------------------------------------------------------- where they wait
  dress(m) { const S = this.S, st = S.st, o = st.m ? S.dressOf(st.m) : {}; if (st.ended || st.done.length > IDX.c29) Object.assign(o, SUMMER); else if (st.done.length <= IDX.c12) for (const k in o) if (k === 'hina') delete o[k]; if (m.dress) for (const w of String(m.dress).split(',')) { const [a, b] = w.split('/'); o[a] = b; } S.D.setDress(o); }
  shut() { const e = this.here; this.here = null; if (!e) return; if (e.a && !e.a.gone && !(this.walk && this.walk.id === e.who)) e.a.show(false); if (this.S.D.stages.get(e.at) === e.T) this.S.D.close(e.at); }
  arrive() {
    const S = this.S, D = S.D, q = this.R.meet, m = FRIENDS[q.id]; if (!m) { this.R.meet = null; return; } if (S.sitters.on && S.sitters.on.id === q.at) S.sitters.clear(); if (D.stages.has(q.at)) D.close(q.at); this.dress(m); const c = cutOf(m), T = c ? D.open(q.at, c.form, c.who) : D.open(q.at, m.form || 'solo', [q.who]), a = D.get(q.who);
    if (c) D.before(T, c.steps); else a.take(m.pose || 'stand', { snap: true }); const e = this.here = { id: q.id, who: q.who, at: q.at, T, W: T.W, a, L: (c ? c.who : [q.who]).filter((w) => w !== 'kai').map((w) => D.get(w)).filter(Boolean), t: 14 };
    // nobody is there before they are dressed
    Promise.all(e.L.map((x) => x.ready)).then(() => { e.t = 0; }, () => { e.t = 0; });
  }
  meeting(dt) {
    const S = this.S, q = this.R.meet, P = this.g.player; if (!q) { if (this.here) this.shut(); return; } if ((this.chk -= dt) <= 0) {
      this.chk = 0.5; const W = S.D.at(q.at), d = hypot(W.gx - P.pos.x, W.gz - P.pos.z); if (!W) { this.R.meet = null; return; }
      if (this.now > q.till && d > 30) { const who = q.who; this.miss(); if (FRIENDS['gone_' + who]) this.R.run[who] = { id: 'gone_' + who, ch: [], i: 0, w: 1 }; S.save(); return; }
      if (this.here) { if (d > FAR) this.shut(); } else if (d < NEAR && abs(W.gy - P.pos.y) < 14 && P.where !== 'transit') this.arrive();
    }
    const e = this.here; if (!e || !e.a) return; if (e.t > 0 || e.off) { e.t -= dt; e.off = e.t > 0; for (const x of e.L) if (!x.gone) x.root.visible = !e.off; if (e.off) return; } const d = hypot(e.a.x - P.pos.x, e.a.z - P.pos.z); e.a.lookAt = d < 9 ? { head: (o) => o.set(P.pos.x, P.pos.y + 1.45, P.pos.z) } : null;
    if (d < 2.9 && abs(e.a.y - P.pos.y) < 1.6 && !P.car && P.where !== 'transit') S.focus = { label: 'Say hello', fn: () => this.hello() };
  }
  hello() { const q = this.R.meet; if (!q || !this.ok) return; const S = this.S; S.dealers.clear(); S.sitters.clear(); this.R.meet = null; this.mine = true; S.voice.load('friends'); S.co = S.co1(this.scene(q)); }
  *scene(q) {
    const S = this.S, g = this.g, W = g.weather, m = FRIENDS[q.id], e = this.here; S.cur = null; for (const x of (e && e.L) || []) if (!x.gone) x.root.visible = true; delete this.R.miss[q.who]; let dry = false;
    if (cutOf(m)) { if (/rain|storm|drizzle|snow/.test(W.state)) { S.ui.black(true, 0.5); yield 0.55; dry = true; W.auto = false; W.set('cloudy', true); g.envT = 99; } this.here = null; yield* S.steps(m.steps); } else { this.face(e.a, true); yield* this.say('w' + q.who + '_hi'); this.here = null; this.along(q.who); }
    if (dry) W.auto = true; S.leaveBlack(); this.mine = false; S.idle();
  }
  face(a, on) { const P = this.g.player; if (a) a.lookAt = on ? { head: (o) => o.set(P.pos.x, P.pos.y + 1.45, P.pos.z) } : null; }
  // the next thing somebody says, everything once before anything comes again
  line(k) { const m = FRIENDS[k]; if (!m) return null; const U = this.R.said[k] || (this.R.said[k] = []); let c = m.steps.map((_, i) => i).filter((i) => !U.includes(i)); if (!c.length) { U.length = 0; c = m.steps.map((_, i) => i); } const i = c[floor(random() * c.length)]; U.push(i); return m.steps[i]; }
  *say(k) { const s = this.line(k); if (s) yield* this.S.steps([s]); }

  // ---------------------------------------------------------------- who comes along
  along(id) { this.S.join(id); this.walk = { id, t: 0, next: 16 + random() * 12, end: 560 + random() * 240, was: {}, n: 0 }; }
  // goodbye, right there or after a while
  *bye(id) { yield* this.say('w' + id + '_bye'); if (id === 'alex' && !(this.walk && this.walk.id === id)) { this.S.join(id); this.S.leave(id); } }
  *part() { const w = this.walk; if (!w) return; yield* this.say('w' + w.id + '_bye'); this.walk = null; this.S.leave(w.id); }
  go(gen) { if (this.run) return; this.run = this.S.co1(gen); this.run.tick(0); }
  strolling(dt) {
    const w = this.walk, S = this.S, g = this.g, P = g.player, c = S.comp.find((q) => q.id === w.id); if (!c) { this.walk = null; return; } w.t += dt; w.next -= dt; const V = g.traffic.drive, a = c.a, d = hypot(a.x - P.pos.x, a.z - P.pos.z), X = g.traffic.crash; if (this.run) return;
    const once = (k, wait) => { if (w.was[k] || !FRIENDS['w' + w.id + '_' + k]) return false; w.was[k] = 1; w.next = max(w.next, wait || 40); this.go(this.say('w' + w.id + '_' + k)); return true; }, h = g.tod.hours;
    if (V && X && X.jolt > 0.3) { if (this.jolted !== V || w.t - (w.hit || -99) > 60) { w.hit = w.t; this.jolted = V; w.was.crash = 0; once('crash'); return; } }
    if (g.cycles && g.cycles.on) { this.rideT += dt; if (this.rideT > 1.5) { this.rideT = 0; this.go(this.part()); return; } } else this.rideT = 0; if (d > 14 && !V) return;
    if (V && a.inCar && w.t > 2 && once('car', 60)) return; if (!V && P.where === 'out' && /rain|storm/.test(g.weather.state) && w.t > 6 && once('rain')) return;
    if (!V && w.t > w.end) { this.go(this.part()); return; }
    if (w.next <= 0) { w.next = 55 + random() * 50; if ((h >= 21.5 || h < 4) && !w.was.night && random() < 0.5 && once('night')) return; if (w.n < FRIENDS['w' + w.id + '_walk'].steps.length) { w.n++; this.go(this.say('w' + w.id + '_walk')); } return; }
    // standing in front of each other
    if (!V && !P.car && P.speed < 0.3 && d < 2.2 && w.t > 8) { const f = P.yaw + Math.PI, k = ((a.x - P.pos.x) * sin(f) + (a.z - P.pos.z) * cos(f)) / max(d, 0.1); this.still = (this.still || 0) + dt; if (this.still > 0.8 && k > 0.8 && !S.focus) S.focus = { label: 'Say goodbye', fn: () => this.go(this.part()) }; } else this.still = 0;
  }

  // ---------------------------------------------------------------- every frame
  // the story goes on, or something else begins: chats end, nobody waits any more
  clear() {
    const R = this.R; this.run = null; for (const who of Object.keys(R.run)) { const r = R.run[who], m = FRIENDS[r.id]; delete R.run[who]; if (!m || !m.who) { if (r.re) R.miss[who] = r.re; continue; } R.done[m.id] = this.now; const L = [...walk(m.steps)], i = L.findIndex((s) => s.t === 'meet'); if (i >= 0) R.miss[who] = { id: L[i].a[0], at: this.placeIn(L.slice(0, i)), conv: m.id }; }
    this.miss(); this.shut(); if (this.walk) { const id = this.walk.id; this.walk = null; this.S.leave(id); }
  }
  update(dt) {
    const S = this.S, P = this.g.player; if (!this.ok) { if (!this.mine && this.here) this.shut(); return; } if (this.mine) this.mine = false;
    this.chats(dt); if (this.run) { this.run.tick(dt); if (this.run && this.run.done) this.run = null; } if (S.D.on || S.busy) return;
    this.meeting(dt); if (this.walk) this.strolling(dt);
    // somebody writes first
    if ((this.spont -= dt) <= 0) { this.spont = 150 + random() * 170; if (P.where !== 'transit' && !this.walk) { const L = CHATS.filter((m) => m.first && this.can(m)); if (L.length) { const m = L[floor(random() * L.length)]; this.R.run[m.who] = { id: m.id, ch: [], i: 0, w: 0 }; } } }
  }
}
