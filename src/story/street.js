// The voices of the street: what people say as one walks past, into the phone, when they are
// bumped into or nearly run over, behind a till, and when one speaks to them (E). Everybody keeps
// one voice, picked by age and sex. Recorded lines: game/voice/street.js.
import { STREET, ASK } from './script/street.js';
const { hypot, sin, cos, abs, max, random, floor } = Math;
const plain = (s) => s.replace(/\[[^\]]*\]\s*/g, '');
const SETS = { m: { teen: ['ya', 'yb'], young: ['ya', 'yb'], adult: ['ma', 'mb'], older: ['oa'] }, f: { teen: ['wa', 'wb'], young: ['wa', 'wb'], adult: ['fa', 'wb'], older: ['ob'] } };
const STILL = { idle: 1, chat: 1, stop: 1, xwait: 1, walk: 1, sit: 1, gsit: 1 };
export class StreetTalk {
  constructor(game) { this.g = game; this.focus = null; this.live = []; this.used = new Map(); this.t = 0; this.next = 6; this.q = []; this.with = null; this.kai = null; this.loadT = 3; this.room = null; }
  voiceOf(p) { if (!p.sv) { const L = SETS[p.L.sex ? 'f' : 'm'][p.L.age] || SETS[p.L.sex ? 'f' : 'm'].young; p.sv = L[floor((p.seed2 || random()) * 7919) % L.length] || L[0]; } return p.sv; }
  // a line of a kind, never one of the last few
  pick(v, kind) { const L = (v === 'kai' ? ASK : STREET[v])[kind]; if (!L || !L.length) return null; const k = v + ':' + kind, u = this.used.get(k) || []; let c = L.map((_, i) => i).filter((i) => !u.includes(i)); if (!c.length) { c = [L.length > 1 ? u[0] : 0]; u.length = 0; } const i = c[floor(random() * c.length)]; u.push(i); this.used.set(k, u); return { key: k + ':' + i, text: plain(L[i]) }; }
  // say it from where they are; o: { vol, text: shown below }
  say(p, v, kind, o = {}) {
    const L = this.pick(v, kind); if (!L) return 0; const V = this.g.story.voice, q = V.prep(L.key), S = { p, L, o, q, t: 0, dur: max(1.1, L.text.length / 15 + 0.5), s: null }; if (!q && !o.text) return 0; this.live.push(S); if (p) p.sayT = S.dur; return S.dur;
  }
  begin(S) {
    S.on = true; const V = this.g.story.voice, A = this.g.audio, c = V.ctx, b = S.q && S.q.r; if (S.o.text) this.g.story.ui.sub('', '#fff', S.L.text); if (!b || !c) return; S.dur = b.dur;
    const s = c.createBufferSource(), G = c.createGain(); s.buffer = b.b; G.gain.value = (S.o.vol || 1) * 1.25; s.connect(G); let P = null;
    if (S.p) { P = c.createPanner(); P.panningModel = 'equalpower'; P.distanceModel = 'inverse'; P.refDistance = 1.9; P.rolloffFactor = 1.25; V.set(P, [S.p.x, S.p.y + 1.5, S.p.z]); G.connect(P); P.connect(A.master); } else G.connect(A.master);
    s.start(); S.s = s; S.G = G; S.pan = P; if (S.p) S.p.sayT = b.dur;
  }
  hush(only) { for (const S of this.live) if (!only || only(S)) { S.t = 1e9; if (S.s) try { S.G.gain.setTargetAtTime(0, this.g.story.voice.ctx.currentTime, 0.05); S.s.stop(this.g.story.voice.ctx.currentTime + 0.2); } catch (e) { /* over */ } } }
  after(t, fn) { this.q.push({ t, fn }); }
  // from the people's side: bumped into or knocked over by the player, nearly run over
  hit(p, kind) { if (this.busy || !p.L || this.t - (p.saidAt || -9) < 2.5 || hypot(p.x - this.g.player.pos.x, p.z - this.g.player.pos.z) > 25) return; p.saidAt = this.t; this.hush((S) => S.p === p || !S.o.text); this.with = null; this.say(p, this.voiceOf(p), kind, { vol: kind === 'bump' ? 1 : 1.35 }); this.next = max(this.next, 5); if (kind !== 'car' && random() < (kind === 'knock' ? 0.75 : 0.3)) this.after(kind === 'knock' ? 1.3 : 0.9, () => { if (!this.busy) this.say(null, 'kai', 'sorry'); }); }
  get busy() { const S = this.g.story; return !this.g.started || S.D.on || !!S.voice.now && !S.voice.now.end || !!(this.g.phone && this.g.phone.isOpen) || S.ui.isBlack; }
  // speak to somebody
  ask(p) {
    const K = ['nice', 'way', 'day', 'food'], k = K[floor(random() * K.length)], g = this.g; this.focus = null; p.asked = (p.asked || 0) + 1; p.heed = 9; p.saidAt = this.t; this.hush(); const T = this.with = { p, t: 0 }, d = this.say(null, 'kai', k, { text: 1 });
    this.after((d || 1.5) + 0.35, () => { if (this.with !== T || p.gone) return; const e = this.say(p, this.voiceOf(p), k, { text: 1, vol: 1.2 }); p.heed = (e || 2) + 1.2; this.after((e || 2) + 0.5, () => { g.story.ui.sub(); if (this.with === T) this.with = null; }); });
  }
  use() { if (!this.focus) return false; this.focus.fn(); return true; }
  update(dt) {
    const g = this.g, N = g.people, P = g.player, st = g.story; this.t += dt; if (!g.started) return; this.focus = null;
    if (this.loadT > 0) { this.loadT -= dt; if (this.loadT <= 0) st.voice.load('street'); }
    for (const e of this.q.slice()) { e.t -= dt; if (e.t <= 0) { this.q.splice(this.q.indexOf(e), 1); e.fn(); } }
    const busy = this.busy; if (busy && !this.was) { this.hush(); this.q.length = 0; this.with = null; } this.was = busy;
    for (const S of this.live) { if (!S.on && (!S.q || S.q.r || S.t > 1.5)) { S.t = 0; this.begin(S); } S.t += dt; if (S.on && S.pan && S.p) st.voice.set(S.pan, [S.p.x, S.p.y + 1.5, S.p.z]); } if (this.live.length) this.live = this.live.filter((S) => { const k = S.t < (S.on ? S.dur + 0.1 : 3); if (!k) st.voice.buf.delete(S.L.key); return k; }); if (busy) return;
    const x = P.pos.x, z = P.pos.z, L = N.people;
    if (this.with) { const T = this.with, d = hypot(T.p.x - x, T.p.z - z); if (d > 6 || T.p.gone || T.p.hit) { this.with = null; T.p.heed = 0; this.q.length = 0; this.hush(); st.ui.sub(); } return; }
    // who stands right in front
    if (!P.car && !P.seat && !P.fall && !(P.sk && P.sk.on)) {
      let b = null, bd = 1.95; const f = P.facing, fx = sin(f), fz = cos(f); for (const p of L) { if (p.gone || p.hit || p.duty || p.ev || !STILL[p.st] || !p.L || (p.asked || 0) > 2 || abs(p.y - P.pos.y) > 1) continue; const dx = p.x - x, dz = p.z - z, d = hypot(dx, dz); if (d < bd && (dx * fx + dz * fz) / max(d, 0.01) > 0.72) { b = p; bd = d; } }
      if (b) this.focus = { label: 'Talk', fn: () => this.ask(b) };
    }
    // the one behind the till, when one comes in
    const R = g.interiors.inside; if (R !== this.room) { this.room = R; if (R) this.after(1.1, () => { const o = !this.busy && N.rooms.map.get(R), p = o && o.staff && o.staff.find((q) => !q.gone); if (!p) return; let v = this.voiceOf(p); if (!STREET[v].shop) v = p.L.sex ? 'wa' : 'mb'; if (random() < 0.75) this.say(p, v, 'shop'); }); }
    // overheard
    if ((this.next -= dt) > 0 || this.live.length) return; let best = null, bs = 0; const E = N.E || {};
    for (const p of L) {
      if (p.gone || p.hit || !p.L || p.st === 'work' || this.t - (p.saidAt || -99) < 45) continue; const d = hypot(p.x - x, p.z - z); if (d > 9 || abs(p.y - P.pos.y) > 2.5) continue;
      const kind = p.grp && p.grp.members.length > 1 && (p.kt.talk > 0.5) || p.chat ? 'talk' : p.kt.call > 0.5 || (p.kt.phone > 0.5 && (p.seed2 || 0) * 97 % 1 < 0.45) ? 'phone' : p.grp ? null : E.rain > 0.35 && random() < 0.4 ? 'rain' : E.night > 0.7 && random() < 0.15 ? 'night' : null; if (!kind) continue; const s = (1.2 - d / 10) * (kind === 'talk' ? 1.4 : 1) * (0.6 + random()); if (s > bs) { bs = s; best = [p, kind]; }
    }
    if (!best) { this.next = 1.2; return; } const [p, kind] = best, v = this.voiceOf(p), d = this.say(p, v, kind); p.saidAt = this.t; this.next = 9 + random() * 14 + d;
    if (kind === 'talk' && d && random() < 0.6) this.after(d + 1.1, () => { const m = p.grp ? p.grp.members.find((q) => q !== p && !q.gone) : p.mate; if (m && m.L && !this.busy) { let w = this.voiceOf(m); if (w === v) { const o = SETS[m.L.sex ? 'f' : 'm'][m.L.age] || []; w = o.find((q) => q !== v) || w; } if (w !== v) { m.saidAt = this.t; this.say(m, w, 'ans'); } } });
  }
}
