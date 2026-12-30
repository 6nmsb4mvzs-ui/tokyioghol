// The story as it is played: runs the steps of the missions (script/*.js), one after the other, as
// a coroutine: `yield` waits a frame, `yield n` n seconds, `yield () => bool` until it is so. It
// remembers how far one has come after every step, so that the game goes on right there.
import * as THREE from 'three';
import { ORDER, ACTS, MISSIONS, MOMENTS, dayOf, calOf, walk } from './parse.js';
import { PLACES } from './places.js';
import { CAST, CONTACTS, KAI } from './cast.js';
import { Director } from './cut.js';
import { Screen } from './ui.js';
import { Voices } from './voice.js';
import { StorySound } from './sound.js';
import { U } from '../gfx/materials.js';
import { Friends } from './friends.js';
import { Dealers } from './dealers.js';
import { Races } from './races.js';
import { Habit } from './habit.js';
import { Sitters } from './moth.js';
import { Jobs } from '../jobs/jobs.js';

const KEY = 'tokyo.story', { hypot, min, max, abs, sin, cos, PI, atan2 } = Math, wrapA = (a) => atan2(sin(a), cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), _v = new THREE.Vector3();
const SKY = { clear: 'clear', cloudy: 'cloudy', rain: 'rain', snow: 'snow', mist: 'mist', storm: 'storm', drizzle: 'drizzle' };
const ALL = ORDER.map((o) => o[0]), PART = ['one', 'two', 'three', 'four'];
// one coroutine
class Co {
  constructor(gen) { this.g = gen; this.w = 0; this.done = false; }
  tick(dt) {
    for (let n = 0; n < 400 && !this.done; n++) {
      if (typeof this.w === 'function') { if (!this.w()) return; } else if (this.w > 0) { this.w -= dt; dt = 0; if (this.w > 1e-9) return; }
      const r = this.g.next(); if (r.done) { this.done = true; return; } this.w = r.value; if (this.w === undefined) { this.w = 1e-8; return; }
    }
  }
}
// what the voice is asked for tells what the face shows
const MOOD = [[/cry|sob|tears|break(ing|s)|wail/, 'cry'], [/laugh|grin|smil|giggl|delight|cheer|bright|excit|teas|playful/, 'smile'], [/sad|quiet|asham|tired|hoarse|hurt|afraid|fear|scared|lost|empty|numb|frighten|shak/, 'sad'], [/soft|gentle|warm|kind|tender|calm/, 'soft']];
const moodOf = (raw) => { const m = /\[([^\]]*)\]/.exec(raw); if (!m) return ''; for (const [r, k] of MOOD) if (r.test(m[1])) return k; return ''; };
// a long line is read in parts of at most two rows, cut where a sentence or a clause ends
function pages(t, max = 124) {
  const out = []; while (t.length > max) {
    let at = -1; const lo = Math.max(38, t.length - max > max ? 60 : t.length / 2 - 30); for (const re of [/[.?!]["”]? /g, /, /g, / /g]) { let m, b = 1e9; while ((m = re.exec(t)) && m.index < max) { const e = m.index + m[0].length, d = Math.abs(e - Math.min(max, t.length / Math.ceil(t.length / max))); if (e >= lo - 22 && d < b) { b = d; at = e; } } if (at > 0) break; }
    if (at <= 0) break; out.push(t.slice(0, at).trim()); t = t.slice(at).trim();
  }
  out.push(t); return out;
}
const lenOf = (t) => clamp(0.9 + t.split(/\s+/).length * 0.31 + (t.match(/[.?!]/g) || []).length * 0.16, 1.5, 24);

export class Story {
  static ALL = ALL;
  static MISSIONS = MISSIONS;
  constructor(game) {
    this.g = game; this.D = new Director(game); this.ui = new Screen(); this.voice = new Voices(game); this.snd = new StorySound(game); this.co = null; this.side = null; this.t = 0; this.dt = 0; this.goal = null; this.focus = null; this.comp = []; this.carried = {}; this.phone = null; this.skipK = 0; this.skip = false; this.nextLine = false; this.active = false; this.holdHint = 0; this.trail = [];
    game.storyT = 0; this.st = this.load(); this.cars = new Map(); this.fxK = {}; this.mo = null; this.moT = 0; this.dealers = new Dealers(this); this.races = new Races(this); this.friends = new Friends(this); this.habit = new Habit(this); game.player.noBoard = () => this.dealers.noBoard; game.player.eyeFor = () => this.habit.eye(game.player.facing); this.sitters = new Sitters(this); this.side2 = null; this.jobs = new Jobs(this);
    addEventListener('mousedown', (e) => { if (this.D.on && !this.ui.opts && e.button === 0 && !game.hud.open) this.nextLine = true; });
  }
  // ---------------------------------------------------------------- what is remembered
  fresh() { return { v: 2, m: ALL[0], i: 0, free: false, done: [], flags: {}, th: {}, un: {}, mo: [], items: {}, ended: false }; }
  load() { let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* ignore */ } if (!s || s.v !== 2 || (s.m && !MISSIONS[s.m])) return this.fresh(); return { ...this.fresh(), ...s }; }
  save() { if (this.noSave) return; try { localStorage.setItem(KEY, JSON.stringify(this.st)); } catch (e) { /* ignore */ } }
  get begun() { return this.st.done.length > 0 || this.st.i > 0; }
  // the line on the start screen
  where() { const S = this.st; if (S.ended) return 'After the story'; const id = S.m || ALL[S.done.length] || ALL[0], M = MISSIONS[id]; let part = 0; for (let k = 0; k < ACTS.length; k++) if (ALL.indexOf(id) >= ALL.indexOf(ACTS[k][0])) part = k; return 'Part ' + PART[part] + ' · ' + (S.free ? 'before “' : '“') + M.title + '”'; }
  reset() { this.st = this.fresh(); this.save(); }
  get busy() { return this.D.on || this.ui.isBlack || !!this.ui.opts; }

  // ---------------------------------------------------------------- start and go on
  start() {
    this.active = true; const S = this.st; this.dressed(S.m); if (S.ended || S.free) { this.idle(); this.ui.black(false, 1.2); return; }
    this.rebuild(); this.co = new Co(this.mission(S.m, S.i));
  }
  // what earlier steps of the mission have left behind (people with one, things, a car)
  rebuild() {
    let near = null; const M = MISSIONS[this.st.m]; for (let j = 0; j < this.st.i && j < M.steps.length; j++) { const s = M.steps[j]; if (s.t === 'join') for (const id of s.a.join(',').split(',')) this.join(id); else if (s.t === 'leave') for (const id of s.a.join(',').split(',')) this.leave(id); else if (s.t === 'wear' && /^(own|socks|black)$/.test(s.a[0])) this.kaiWears(s.a[0]); else if (s.t === 'give') this.carry(s.a[0], true); else if (s.t === 'take') this.carry(s.a[0], false); else if (s.t === 'car') { this.carAt = s.a[0]; near = null; } else if (s.t === 'drive' || s.t === 'race') { const W = this.D.at(s.place || s.a[0]); near = [W.gx, W.gz, W.gy]; } else if (s.t === 'fx') this.fx(s.a[0], +(s.a[1] || 0)); else if (s.t === 'passenger') this.rider = s.a[0]; else if (s.t === 'pace') this.pace = +s.a[0]; else if (s.t === 'dress') this.wearing(s.a[0], s.a[1]); }
    if (this.carAt) this.putCar(this.carAt, near);
  }
  // free time: the city, until one goes on
  idle() { this.kaiWears('own'); this.voice.drop(['x', 'friends', 'jobs', this.st.m]); this.voice.load('x'); this.voice.load('friends'); if (this.st.job && this.st.job.on) this.voice.load('jobs'); if (this.st.done.length && this.chap !== this.st.done.length) { this.chap = this.st.done.length; this.habit.chapter(); } this.st.free = !this.st.ended; this.co = null; this.side = null; this.setGoal(null); this.ui.objective(''); this.save(); if (this.phone) this.phone.refresh(); if (this.st.m) this.voice.load(this.st.m); }
  get nextId() { return this.st.ended ? null : this.st.m; }
  get canGoOn() { return this.active && this.st.free && !this.st.ended && !this.D.on && !this.co; }
  // Moth's notebook, from the evening he shows it
  get hasList() { return this.st.done.includes('c15') || this.st.ended; }
  co1(gen) { return new Co(gen); }
  goOn() { if (!this.canGoOn) return; this.jobs.clear(); this.friends.clear(); this.dealers.drop(); this.sitters.clear(); this.side2 = null; this.st.free = false; this.st.i = 0; this.save(); if (this.phone) this.phone.close(); this.co = new Co(this.mission(this.st.m, 0)); }

  *mission(id, from) {
    const M = MISSIONS[id], act = ACTS.findIndex((a) => a[0] === id); this.cur = id; this.voice.drop([id]); let heard = false; this.voice.load(id).then(() => { heard = true; }); if (from === 0) this.dressed(id);
    for (const s of walk(M.steps)) if (s.t === 'cut' || s.t === 'around') for (const w of s.who) if (CAST[w] && CAST[w].outfit) this.D.get(w); if (M.steps.some((s) => s.t === 'cut' && s.steps.some((q) => q.t === 'walker'))) this.D.get('salary');
    if (from === 0) {
      if (act >= 0) { this.ui.black(true, 0.9); yield 1.1; this.ui.title('Part ' + PART[act], ACTS[act][1]); yield 3.4; this.ui.title(); yield 1.1; } else this.titleT = 1.2;
      this.titleOf = M.title;
    }
    this.ink(); for (let t = 0; !heard && t < 6; t += this.dt) yield;
    yield* this.steps(M.steps, from, true);
    // done
    const S = this.st; S.done.push(id); const n = ALL[ALL.indexOf(id) + 1]; this.snd.music('off'); this.snd.quiet(); this.fx('off', 0); for (const c of [...this.comp]) this.leave(c.id); this.rider = null; this.pace = 0; this.carAt = null; for (const k in this.carried) this.carry(k, false); S.items = {};
    if (!n) { S.ended = true; S.m = null; S.i = 0; this.idle(); return; }
    S.m = n; S.i = 0; S.free = true; this.save(); this.leaveBlack(); this.snd.sfx('done');
    // the same day goes straight on
    if (dayOf(n) === dayOf(id)) { yield 3.5; S.free = false; this.save(); this.co = new Co(this.mission(n, 0)); return; }
    this.idle(); if (S.done.length < 5) this.g.hud.note('The city is yours. The story goes on from your phone.');
  }
  // the clothes people have on in a chapter (its head line: dress:mio/coat,yuna/cut), and a change on the way
  dressOf(id) { const M = MISSIONS[id], o = {}; if (M && M.dress) for (const w of String(M.dress).split(',')) { const [a, b] = w.split('/'); o[a] = b; } return o; }
  dressed(id) { this.D.setDress(this.dressOf(id)); }
  wearing(who, v) { const o = { ...this.D.dress }; if (!v || v === 'off') delete o[who]; else o[who] = v; this.D.setDress(o); }
  *do_dress(s) { this.wearing(s.a[0], s.a[1]); yield; }
  // days without, written on the wrist
  ink() {
    // Mio's number: her days without, twenty nine when they meet, until she washes it off; at the end a hundred.
    // Kai's: from the evening they begin until he washes it off as well
    const id = this.cur, k = ALL.indexOf(id), at = (m) => ALL.indexOf(m), days = (a, b) => (dayOf(b) - dayOf(a) + 365) % 365, F = this.st.flags; const n = F.inkoff || !F.ink1 ? undefined : (dayOf(id) - 314 + 365) % 365;
    const m = id === 'c34' ? 100 : F.mioff || k < at('c03') || k > at('c16') ? undefined : 29 + days('c03', id); if (n !== this.inkN) { this.inkN = n; this.D.ink('kai', n); } if (m !== this.inkM || !this.inkS) { this.inkS = 1; this.inkM = m; if (m !== undefined || this.D.actors.has('mio')) this.D.ink('mio', m); }
  }

  *steps(L, from = 0, top = false) {
    for (let i = from; i < L.length; i++) {
      if (top) { this.at = i; if (this.st.i !== i) { this.st.i = i; this.save(); } } this.nextStep = L[i + 1]; this.L = L; this.Li = i;
      const s = L[i], f = this['do_' + s.t]; if (!f) { console.warn('no step', s.t); continue; } this.jump = 0; yield* f.call(this, s, L, i); if (this.jump) { i += this.jump; this.jump = 0; }
    }
  }

  // ---------------------------------------------------------------- waiting, saying
  // seconds, unless the scene is being skipped or the key for the next line is pressed
  *pause(s, byKey = false) { let t = 0; s *= this.pk || 1; while (t < s) { if (this.skip) return; if (byKey && this.nextLine) { this.nextLine = false; return; } t += this.dt; yield; } }
  *do_beat(s) { yield* this.pause(+(s.a && s.a[0]) || +s.text || 1); }
  *do_say(s) {
    const c = CAST[s.who] || { name: s.who, col: '#ddd' }, D = this.D; if (this.skip) return; let a = D.actors.get(s.who); if (a && a.gone) a = null; if (s.who === 'kai' && !D.on) a = null; const loud = !s.vo;
    if (s.phone && !D.on && this.phone) this.phone.call(s.who === 'kai' ? this.callWith : (this.callWith = s.who));
    this.nextLine = false; const q = this.voice.prep(s.key); if (q && !q.r) { let t = 0; while (!q.r && t < 1.2) { t += this.dt; yield; } }
    const K = this.g.player.pos, pos = () => { if (a) { a.head(_v); return [_v.x, _v.y, _v.z]; } return [K.x, K.y + 1.5, K.z]; };
    const near = s.vo || s.phone || !a || (D.on && true), V = this.voice.play(s.key, { at: near ? null : pos, phone: s.phone && s.who !== 'kai' }), dur = V ? V.dur : lenOf(s.text);
    const P = pages(s.text), show = (i) => this.ui.sub(s.vo ? '' : c.name, c.col, P[i], s.vo); let pg = 0, pe = P[0].length; const pt = () => dur * pe / P.join('').length; show(0); if (loud && a) D.speak(s.who, true, { text: s.text, dur, mood: moodOf(s.raw), quiet: /whisper|quiet|soft|low/.test(s.raw) }); if (loud && !a && s.who === 'kai' && !D.on) this.selfTalk = true;
    // something is handed over in the middle of the line: the picture goes to the hands while the voice goes on
    const H = this.nextStep, G = D.on && D.passing && D.passing.word && D.passing.word !== 'end' && H && H.t === 'shot' && H.k === 'hands' ? D.passing : null;
    let t = 0; const n = s.text.length; while (t < dur + 0.12) {
      if (G && !H.pre && G.t > 0.2) { D.shoot(H); H.pre = 1; this.shotT = 0; this.shotD = H.d || 0; }
      if (this.skip) break; if (this.nextLine && t > 0.25) { this.nextLine = false; if (V || pg >= P.length - 1) break; t = pt(); } t += this.dt; if (pg < P.length - 1 && t >= pt()) { pg++; pe += P[pg].length; show(pg); } if (loud && a) a.mouth = V ? this.voice.level() : t < dur - 0.4 ? clamp(0.5 + 0.55 * sin(t * 13 + n) * sin(t * 5.1) + 0.2 * sin(t * 31), 0, 1) : 0; yield;
    }
    this.voice.stop(); if (loud && a) D.speak(s.who, false); this.selfTalk = false; this.ui.sub();
    if (!this.skip) { const nx = this.nextStep; yield* this.pause(nx && nx.t === 'say' ? 0.22 : 0.3); } if (s.phone && !D.on && this.phone && !(this.nextStep && this.nextStep.t === 'say' && this.nextStep.phone)) this.phone.call(null);
  }
  *do_choice(s) {
    this.skip = false; const P = this.g.player, frozen = !P.script; if (frozen) P.script = { dx: 0, dz: 0, len: 0 }; let got = -1; this.ui.ask(s.opts.map((o) => o.text), (i) => { got = i; }); while (got < 0) yield; if (frozen && !this.D.on) P.script = null; this.nextLine = false; this.snd.sfx('tick'); yield 0.15; yield* this.steps(s.opts[got].steps); this.nextStep = null;
  }
  *do_if(s) { yield* this.steps(this.st.flags[s.flag] ? s.yes : s.no); }
  *do_set(s) { this.st.flags[s.a[0]] = 1; if (/^(ink1|inkoff|mioff)$/.test(s.a[0])) this.ink(); }
  *do_save() { this.save(); this.g.saveState(); }

  // ---------------------------------------------------------------- scenes
  *do_cut(s, L, i) {
    const D = this.D, T0 = D.stage, key = s.place, on = D.on && !this.ui.isBlack && T0 && T0.id === key;
    if (!on) { if (!this.ui.isBlack) { this.ui.black(true, 0.45); yield 0.5; } this.ui.objective(''); this.setGoal(null); }
    if (this.phone && this.phone.isOpen) this.phone.close(); this.g.hud.show && this.g.hud.open && this.g.hud.open !== 'pause' && this.g.hud.show(null);
    for (const [k, T] of [...D.stages]) if (k !== key && !(D.on && T === T0)) D.close(k); if (s.o) this.roomO = { id: key, o: s.o }; const T = D.open(key, s.form, s.who, key, s.o || (this.roomO && this.roomO.id === key ? this.roomO.o : null)); for (const q of s.steps) if (q.t === 'act' && q.lace) (D.shod = D.shod || new Set()).add(q.lace); D.shoes(T, [...new Set(['kai', ...s.who, ...s.steps.filter((q) => q.t === 'act' && CAST[q.who]).map((q) => q.who)])]); for (const c of this.comp) if (!s.who.includes(c.id)) c.a.show(false);
    yield* this.there(T, [...new Set(['kai', ...s.who, ...s.steps.filter((q) => q.t === 'act' && q.who !== 'kai' && CAST[q.who]).map((q) => q.who)])]);
    D.begin(T, s.form, s.who); if (T0 && T0 !== T && D.stages.get(T0.key) === T0) D.close(T0.key); this.inCut = s; this.lastShot = -1; this.minT = 0; this.skipped = false; const first = s.steps.findIndex((q) => q.t === 'shot'), said = s.steps.findIndex((q) => q.t === 'say' || q.t === 'beat');
    for (const q of s.steps) if (q.t === 'say') this.voice.prep(q.key);
    if (first < 0 || (said >= 0 && said < first)) { for (const q of s.steps) { if (q.t !== 'act') break; D.act(q); q.pre = 1; } D.shoot({ k: s.steps.length > 3 ? 'two' : 'wide', who: [] }); this.shotT = 0; this.shotD = 1; }
    if (!on) { yield; yield; this.ui.black(false, 0.8); } this.g.lightT = 0;
    this.sceneL = s.steps; yield* this.steps(s.steps); for (const q of s.steps) delete q.pre; yield* this.holdShot(); this.skip = false; this.inCut = null; this.L = L; this.Li = i;
    const nx = this.after(L, i + 1); if (nx === 'cut') return; if (nx === 'black') { this.ui.black(true, 0.7); yield 0.75; this.D.end(); return; }
    this.ui.black(true, 0.45); yield 0.5; this.back(T); yield; yield; this.ui.black(false, 0.6);
  }
  // does the camera stay with the scene, go black, or come back to the player
  after(L, j, dark) { for (; j < L.length; j++) { const t = L[j].t; if (dark && t === 'hour') continue; if (t === 'cut' || t === 'hold') return 'cut'; if (['time', 'black', 'card', 'credits', 'announce'].includes(t)) return 'black'; if (['fx', 'sfx', 'music', 'set', 'beat', 'say', 'save', 'money', 'give', 'take', 'wear', 'if', 'dress', 'prop', 'there', 'join', 'leave', 'loop'].includes(t) && !(t === 'say' && !L[j].vo)) continue; return 'play'; } return 'play'; }
  *holdShot() { while (this.shotT < (this.shotD || 0) && !this.skip) { this.shotT += 0; yield; } }
  *do_shot(s) { if (s.pre) { s.pre = 0; return; } if (!this.D.on) return; yield* this.holdShot(); this.D.shoot(s); this.shotT = 0; this.shotD = s.d || 0; const nx = this.nextStep; if (!s.d && (!nx || nx.t === 'shot')) this.shotD = 1.8; if (nx && nx.t === 'say') yield* this.pause(0.28); }
  *do_act(s) { if (s.pre) return; if (s.exit && !this.skip) yield* this.pause(0.1); this.D.act(s); if (s.enter) yield* this.pause(0.6); if (this.nextStep && this.nextStep.t !== 'shot' && this.nextStep.t !== 'act' && (s.pose || s.hug || s.lean)) yield* this.pause(0.55); }
  *do_walker() { this.D.walker(); }
  *do_prop(s) { this.D.prop(s.a[0], s.a[1] === undefined ? 1 : isNaN(+s.a[1]) ? s.a[1] : +s.a[1], this.room && this.room.T); }
  // control goes back to the player, where the scene has left them
  back(T) {
    const D = this.D, g = this.g, P = g.player, W = T.W, K = D.actors.get('kai'); const x = K ? K.x : W.x, z = K ? K.z : W.z; D.end(); if (!(this.room && this.room.T === T)) D.shoes(null); let px = x, pz = z, py = W.y, yaw = W.yaw;
    if (this.room && this.room.T === T) this.stand(this.room, x, z); else if (W.studio) this.D.street(W); else if (T.p.view || T.p.view === 1) { P.teleport(W.gx, W.gz, W.gy); } else {
      const col = g.collision, ok = (a, b) => col.penetration({ x: a, z: b }, W.y, 1.7, 0.3, 0.5) < 0.02 && abs(col.groundAt(a, b, W.y + 0.6) - W.y) < 0.6; if (!ok(px, pz)) { let best = null, bd = 1e9; for (let r = 0.3; r < 3.2; r += 0.3) for (let i = 0; i < 16; i++) { const a = i * PI / 8, X = x + sin(a) * r, Z = z + cos(a) * r; if (r < bd && ok(X, Z)) { bd = r; best = [X, Z]; } } if (best) [px, pz] = best; }
      const gy = col.groundAt(px, pz, W.y + 0.6); if (isFinite(gy) && abs(gy - W.y) < 0.7) py = gy; P.pos.set(px, py, pz); P.vel.set(0, 0, 0); P.vy = 0;
    }
    P.facing = yaw; P.yaw = yaw + PI; P.pitch = -0.16; D.stage = null; T.leftAt = this.t; for (const id of T.who) { const a = D.actors.get(id); if (a) { a.lookAt = null; a.ext = {}; a.keepLook = null; } } if (T.form === 'hold') D.close(T.key);
    for (const c of this.comp) this.beside(c, true); this.recarry();
  }
  leaveBlack() { if (this.D.on && this.D.stage) this.back(this.D.stage); if (this.ui.isBlack) this.ui.black(false, 0.9); }
  // whoever comes next is out in the world: the black goes
  *light() { if (this.D.on && this.D.stage) { if (!this.ui.isBlack) { this.ui.black(true, 0.4); yield 0.45; } this.back(this.D.stage); yield; } if (this.ui.isBlack) { yield 0.2; this.ui.black(false, 0.9); } }

  // ---------------------------------------------------------------- the sky, words on black
  *do_time(s) {
    if (!this.ui.isBlack) { this.ui.black(true, 0.6); yield 0.65; } if (this.D.on && this.D.stage) this.back(this.D.stage); const g = this.g; let d = calOf(this.cur); if (d !== null) { if (s.day === undefined) { let past = 0, h0 = -1; for (const q of MISSIONS[this.cur].steps) { if (q.t !== 'time') continue; if (q.day !== undefined) past = q.day; else if (q.h < h0) past++; h0 = q.h; if (q === s) break; } d += past; } else d += s.day; }
    if (d !== null) g.tod.to(d, s.h % 24); else g.tod.at(s.h % 24); const w = SKY[s.sky] || 'clear'; g.weather.lend(w, g.tod); if (w === 'snow') g.weather.cover = max(g.weather.cover, 0.8); else if (!this.snowy()) g.weather.cover = 0; g.envT = 99; g.lightT = 0; this.skyT = 0; yield 0.7;
    // what follows says who lifts the curtain
    const nx = this.after(this.L, this.Li + 1); if (nx === 'play') { yield 0.2; this.ui.black(false, 1); }
  }
  snowy() { const i = ALL.indexOf(this.cur); return i >= ALL.indexOf('c18') && i <= ALL.indexOf('c20'); }
  *do_black(s) { if (!this.ui.isBlack) { this.ui.black(true, 1); } yield* this.pause(+(s.a[0] || 2)); if (this.D.on && this.D.stage) this.back(this.D.stage); if (this.after(this.L, this.Li + 1, true) === 'play') { const n = this.L[this.Li + 1]; if (!n || n.t !== 'hour') this.ui.black(false, 1); } }
  *do_card(s) { if (!this.ui.isBlack) { this.ui.black(true, 0.6); yield 0.7; } this.ui.card(s.text); yield* this.pause(2.8); this.ui.card(); yield* this.pause(0.8); if (this.after(this.L, this.Li + 1) === 'play') this.ui.black(false, 0.9); }
  *do_announce(s) { this.snd.sfx('chime'); this.ui.sub('', '#fff', s.text); yield* this.pause(lenOf(s.text)); this.ui.sub(); }
  *do_hour(s) { if (s.a[0][0] === '+') this.g.tod.skip(+s.a[0]); else this.g.tod.at(+s.a[0]); this.g.lightT = 0; this.g.envT = 99; }
  *do_sfx(s) { if (!this.skip) this.snd.sfx(s.a[0]); }
  *do_loop(s) { this.snd.loop(s.a[0], s.a[1] !== 'off'); }
  *do_music(s) { this.snd.music(s.a[0]); }
  *do_fx(s) { this.fx(s.a[0], +(s.a[1] || 0)); }
  fx(k, v) { this.fxK = { k: k === 'off' ? this.fxK.k : k, v }; }
  // something somebody has given one, put on
  *do_wear(s) { const W = this.g.wardrobe, id = 'gift-' + s.a[0]; if (/^(own|socks|black)$/.test(s.a[0])) { this.kaiWears(s.a[0]); return; } if (Object.values(W.worn).includes(id)) return; if (!W.has(id)) W.owned.push(id); else W.hang(id); if (W.equip(id)) this.g.player.wear(W.outfit()); }
  // what Kai has on for a while instead of the player's own things: nothing on his feet; what one wears to a funeral
  kaiWears(v) { const o = { ...this.g.wardrobe.outfit() }; if (v === 'day') this.kaiW = null; else if (v === 'own') { if (!this.kaiW) return; this.kaiW = null; } else this.kaiW = v; if (v === 'socks') delete o.shoes; if (v === 'black') { Object.assign(o, KAI.black); for (const k of ['pend', 'hip', 'hat', 'glasses', 'face', 'bag', 'arms', 'legs']) delete o[k]; } if (this.D.bares.has('kai')) delete o.shoes; this.g.player.wear(o); }
  // one more place on the map, without a name
  *do_mark(s) { const W = this.D.at(s.a[0]); this.g.hud.map.goals = [{ x: W.gx, z: W.gz, name: s.text }]; }
  // the lips move, and there is nothing to be heard or read
  *do_mute(s) { const D = this.D, a = D.actors.get(s.a[0]), c = CAST[s.a[0]], n = +(s.a[1] || 2); if (!a || !D.on) return; D.speak(s.a[0], true, {}); this.ui.sub(c.name, c.col, ' '); for (let t = 0; t < n && !this.skip; t += this.dt) { a.mouth = t < n - 0.5 ? clamp(0.45 + 0.5 * sin(t * 11) * sin(t * 4.3), 0, 1) : 0; yield; } D.speak(s.a[0], false); this.ui.sub(); yield* this.pause(0.7); }
  *do_money(s) { const n = +s.a[0]; this.g.wardrobe.earn(n); this.g.hud.toast('+ ' + n + ' €'); }
  *do_give(s) { this.carry(s.a[0], true); }
  *do_take(s) { this.carry(s.a[0], false); }
  // something one carries through the streets
  carry(k, on) { const M = { bouquet: 'bouquet', bag1: 'paperbag', box: 'box', soup: 'soupcan' }; if (on) this.carried[k] = 1; else delete this.carried[k]; const K = this.D.kai(), top = Object.keys(this.carried).map((q) => M[q]).find(Boolean); this.D.hold2(K, top || null); }
  recarry() { const k = Object.keys(this.carried)[0]; if (k) this.carry(k, true); }
  *do_join(s) { for (const id of s.a.join(',').split(',')) this.join(id); }
  *do_leave(s) { for (const id of s.a.join(',').split(',')) this.leave(id); }
  *do_with(s) { this.friends.along(s.a[0]); yield; }
  *do_bye(s) { yield* this.friends.bye(s.a[0]); }
  *do_passenger(s) { this.rider = s.a[0] === 'off' ? null : s.a[0]; }
  *do_pace(s) { this.pace = +s.a[0]; }
  *do_there() {}

  // ---------------------------------------------------------------- messages
  *do_msg(s) {
    if (this.skip) this.skip = false; const mine = s.from === 'kai', who = mine ? s.to : s.from; if (!mine && this.ui.isBlack && !this.D.on) yield* this.light(); if (!mine && s.text) yield* this.pause(min(2.4, 0.5 + s.text.length * 0.014)); else if (mine) yield* this.pause(min(2.2, 0.8 + s.text.length * 0.02));
    const S = this.st, L = S.th[who] || (S.th[who] = []), h = this.g.tod.hours, t = String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor(h % 1 * 60)).padStart(2, '0');
    L.push({ f: mine ? 1 : 0, x: s.text, a: s.at || undefined, t, d: this.g.tod.day }); if (L.length > 160) L.shift(); if (!mine && !(this.phone && this.phone.reading(who))) S.un[who] = (S.un[who] || 0) + 1; this.save(); this.snd.sfx(mine ? 'sent' : 'msg'); if (this.phone) this.phone.got(who, mine ? null : s); yield* this.pause(mine ? 0.35 : 0.5);
  }
  *do_phone(s) {
    yield* this.light(); const [app, arg] = s.a; this.ui.objective(s.text); this.wantPhone = { app, arg }; if (this.phone) { this.phone.nudge(true); while (!this.phone.done(app, arg)) yield; this.phone.nudge(false); } this.wantPhone = null; yield 0.9; this.ui.objective('');
  }

  // ---------------------------------------------------------------- ways
  setGoal(id, o = {}) {
    if (!id) { this.goal = null; if (this.ring) this.ring.visible = false; if (this.g.hud) this.g.hud.map.goal = null; return; }
    const W = id.x !== undefined ? id : this.D.at(id), p = PLACES[id.x !== undefined ? '' : id] || {}; this.goal = { id, W, r: o.r || p.r || 4.5, name: o.name || p.name || '', o, person: o.person }; this.moveGoal();
  }
  // the door first, then the place in the room
  moveGoal() { const G = this.goal; if (!G) return; const I = this.g.interiors, W = G.W, inn = W.v && I.inside === W.v; const x = W.v && !inn ? W.gx : W.studio ? W.gx : W.x, z = W.v && !inn ? W.gz : W.studio ? W.gz : W.z, y = W.v && !inn ? W.gy : W.studio ? W.gy : W.y; G.x = x; G.z = z; G.y = y; G.in = inn; const M = this.g.hud.map; if (!M.goal || M.goal.x !== x || M.goal.z !== z) M.goal = { x, z, name: G.name }; }
  here() { const G = this.goal, P = this.g.player.pos; if (!G) return false; if (G.W.v && !this.driving) return this.g.interiors.inside === G.W.v && (G.o.exact ? hypot(P.x - G.W.x, P.z - G.W.z) < G.r : true); const d = hypot(P.x - G.x, P.z - G.z); G.d = d; if (abs(P.y - G.y) > 4.5 && !G.o.any) return false; return d < G.r; }
  // the scene that waits at the end of the way is there before one arrives
  stageAhead(place, L, i) { for (let j = i + 1; j < L.length && j < i + 8; j++) { const s = L[j]; if (s.t === 'cut') { if (s.place === place || (PLACES[s.place] && PLACES[place] && PLACES[s.place].like === place)) return s; return null; } if (['go', 'walk', 'run', 'drive', 'race', 'use', 'tour', 'time'].includes(s.t) && s.t !== 'use') return null; } return null; }
  *way(s, L, i, o = {}) {
    yield* this.light(); const D = this.D, g = this.g, next = o.next || this.stageAhead(s.place, L, i);
    // the car still stands where the last way ended
    if ((s.t === 'race' || s.t === 'drive') && !g.traffic.drive) { const M = g.traffic.mine, P = g.player.pos, wet = M && M.y < P.y - 1.2 && g.collision.inRiver(M.x, M.z); let c = M && !wet && hypot(M.x - P.x, M.z - P.z) < 160 ? M : this.carAt && this.cars.get(this.carAt); if (!c && this.lastCar) { if (M && M.spotKey) M.spotKey = 'lost'; const id = this.lastCar; this.cars.delete(id); c = this.putCar(id, [P.x, P.z]); } if (c) yield* this.getIn(c); }
    this.setGoal(s.place, { r: o.r, any: o.any }); this.ui.objective(s.text); this.driving = s.t === 'race' || s.t === 'drive'; let T = null, talk = s.steps && s.steps.length ? new Co(this.steps(s.steps)) : null, t = 0, slow = 0; const race = s.t === 'race' ? s.n || 300 : 0;
    for (;;) {
      this.moveGoal(); const P = g.player.pos, G = this.goal, d = hypot(P.x - G.x, P.z - G.z); t += this.dt;
      if (!T && next && d < 75 && !D.stages.has(next.place)) { T = D.open(next.place, next.form, next.who.filter((w) => !this.comp.some((c) => c.id === w))); D.before(T, next.steps); }
      if (talk) { const keep = this.nextStep; talk.tick(this.dt); this.nextStep = keep; if (talk.done) talk = null; }
      const V = g.traffic.drive, need = s.t === 'drive' || s.t === 'race'; let warn = '';
      if (race) { const left = race - t; warn = Math.floor(max(0, left) / 60) + ':' + String(Math.floor(max(0, left) % 60)).padStart(2, '0'); if (left <= 0) { yield* this.failed('You came too late.', s, L, i); return; } }
      if (V && this.pace) { const k = abs(V.u) * 3.6; if (k > this.pace + 12) slow += this.dt; else slow = max(0, slow - this.dt); if (slow > 2.5) { slow = 0; g.hud.note('Slower.'); } }
      let there = this.here(); if (need && there && V && abs(V.u) > 2.2) there = false; if (need && !V && !there) warn = warn || 'You need a car'; else if (need && there && !V && this.rider) warn = '';
      if (there && (!talk || (t > 1 && (this.arr = (this.arr || 0) + this.dt) > 40))) break; this.ui.dist(d > 14 ? d : null, there && talk ? '' : warn); yield;
    }
    this.arr = 0; this.driving = false; if (this.D.on === false) this.ui.sub(); this.voice.stop(); this.ui.objective(''); this.setGoal(null); if (s.t === 'drive' || s.t === 'race') { if (g.traffic.drive) { const V = g.traffic.drive; V.u *= 0.2; g.traffic.exit(); let k = 0; while ((g.traffic.seq || g.traffic.drive) && k < 4) { k += this.dt; yield; } } this.rider = null; this.carAt = null; this.pace = 0; }
  }
  *do_go(s, L, i) { yield* this.way({ ...s, place: s.a[0] }, L, i); }
  *do_walk(s, L, i) { yield* this.way(s, L, i); }
  *do_run(s, L, i) { yield* this.way(s, L, i); }
  *do_race(s, L, i) { yield* this.way(s, L, i); }
  *do_drive(s, L, i) {
    // what is said in the car stands after it: the passenger, and the talk
    let j = i + 1; const S = [...(s.steps || [])]; if (!S.length && L[j] && L[j].t === 'passenger') { this.rider = L[j].a[0]; } yield* this.way({ ...s, steps: S }, L, i);
  }
  *failed(text, s, L, i) { this.driving = false; this.ui.sub(); this.ui.black(true, 0.6); yield 0.7; this.ui.card(text, 'Once more'); yield 2.6; this.ui.card(); if (this.g.traffic.drive) this.g.traffic.leave(); let j = i; while (j > 0 && L[j].t !== 'car') j--; this.jump = j - i - 1; const c = L[j].t === 'car' ? this.D.at(L[j].a[0]) : null; const sp = this.cars.get(L[j].a && L[j].a[0]); if (sp && !sp.gone) this.dropCar(sp); if (c || PLACES[L[j].a[0]]) { const q = PLACES[L[j].a[0]].near; this.g.travel(q[0], q[1]); } yield 0.4; this.ui.black(false, 0.8); }
  // ---- a car that waits for one
  *do_car(s) {
    const id = s.a[0]; this.carAt = this.lastCar = id; const sp = this.putCar(id); yield* this.light(); if (sp) yield* this.getIn(sp, PLACES[id].name);
  }
  // the way to the car one is meant to take, until one sits in it
  *getIn(sp, name) {
    const g = this.g; if (g.traffic.drive) return; if (String(sp.key).startsWith('story:')) g.traffic.spotPose(sp); this.setGoal({ x: sp.x, y: isFinite(sp.y) ? sp.y : g.player.pos.y, z: sp.z, gx: sp.x, gz: sp.z }, { name: name || 'The car', any: 1 }); this.ui.objective('Get into the car'); while (!g.traffic.drive) { const P = g.player.pos, d = hypot(P.x - sp.x, P.z - sp.z); this.ui.dist(d > 8 ? d : null); yield; } this.ui.objective(''); this.setGoal(null);
  }
  putCar(id, near) {
    const g = this.g, T = g.traffic, p = near ? { ...PLACES[id], near } : PLACES[id], key = 'story:' + id; if (T.drive || (T.mine && T.mine.spotKey === key)) return T.mine || null; const old = this.cars.get(id); if (old && !old.gone) return old;
    // the nearest parking spot by the kerb becomes its place
    let b = null, bd = 1e9; for (const r of [60, 140, 260]) { for (const q of T.spotsNear(p.near[0], p.near[1], r, [])) { if (q.meet || q.own || q.sale || String(q.key).startsWith('story:')) continue; const d = hypot(q.x - p.near[0], q.z - p.near[1]); if (d < bd && !(near && d < 10)) { bd = d; b = q; } } if (b) break; } let x = p.near[0], z = p.near[1], yaw = 0; if (b) { T.spotPose(b); x = b.x; z = b.z; yaw = b.yaw; T.removeSpot(b); } else { const y = near && near.length > 2 ? near[2] : g.collision.groundAt(x, z, 60), q = this.D.room4car(x, z, isFinite(y) ? y : 0); if (q) { x = q.x; z = q.z; yaw = q.yaw; } }
    const s = { key, x, z, yaw, kind: p.kind, seed: p.seed || 7 }; T.addSpot(s); this.cars.set(id, s); return s;
  }
  dropCar(s) { this.g.traffic.removeSpot(s); for (const [k, v] of this.cars) if (v === s) this.cars.delete(k); }
  // ---- one thing to do, with E
  *do_use(s, L, i) {
    const next = this.stageAhead(s.a[0], L, i); yield* this.light(); this.setGoal(s.a[0], { r: 3 }); this.ui.objective(s.text); const W = this.goal.W; let done = false; this.useAt = { label: s.text, x: () => this.goal.x, z: () => this.goal.z, y: () => this.goal.y, r: W.v ? 3.2 : 2.6, fn: () => { done = true; } }; const v = W.v;
    while (!done) { this.moveGoal(); if (v && this.g.interiors.inside === v && s.a[0] !== 'laundry' && s.a[0] !== 'booth') { /* inside is enough to press it */ } const P = this.g.player.pos, d = hypot(P.x - this.goal.x, P.z - this.goal.z); this.ui.dist(d > 14 ? d : null); yield; }
    this.useAt = null; this.focus = null; this.ui.objective(''); this.setGoal(null); this.snd.sfx(/bell/i.test(s.text) ? 'bell' : 'tick', [W.gx, W.gy + 1.3, W.gz]); yield 0.7; void next;
  }
  // ---- several places, in any order
  *do_tour(s) {
    // (with `min` one may go on to the `next` place after that many, and leave out the rest)
    const left = s.at.slice(), on = s.min !== undefined ? { place: s.next, steps: [], end: 1 } : null; while (left.length) {
      if (on && !left.includes(on) && s.at.length - left.length >= s.min) left.push(on); if (left.length === 1 && left[0] === on) break;
      yield* this.light(); let b = null, bd = 1e9; const P = this.g.player.pos; for (const q of left) { const W = this.D.at(q.place), d = hypot(P.x - W.gx, P.z - W.gz); if (d < bd) { bd = d; b = q; } } const need = this.st.flags['tour:' + s.places.join()] || 0; if (need & (1 << s.at.indexOf(b))) { left.splice(left.indexOf(b), 1); continue; }
      this.tourL = left; const cutS = b.steps.find((q) => q.t === 'cut'); this.g.hud.map.goals = left.filter((q) => q !== b).map((q) => { const W = this.D.at(q.place); return { x: W.gx, z: W.gz, name: PLACES[q.place].name }; }); let hit = null; this.setGoal(b.place); this.ui.objective(s.text + '  ' + (s.at.length - left.filter((q) => q !== on).length) + '/' + s.at.length); let T = null;
      while (!hit) { const Q = this.g.player.pos; let n = null, nd = 1e9; for (const q of left) { const W = this.D.at(q.place), d = hypot(Q.x - W.gx, Q.z - W.gz); if (d < nd) { nd = d; n = q; } } if (n !== b && nd < 60) { b = n; this.setGoal(b.place); T = null; } const c = b.steps.find((q) => q.t === 'cut'); if (!T && c && nd < 75 && !this.D.stages.has(c.place)) { T = this.D.open(c.place, c.form, c.who); this.D.before(T, c.steps); } this.moveGoal(); this.ui.dist(nd > 14 ? nd : null); if (this.here()) hit = b; yield; } void cutS;
      this.ui.objective(''); this.setGoal(null); this.g.hud.map.goals = null; if (hit === on) break; yield* this.steps(hit.steps); this.st.flags['tour:' + s.places.join()] = (this.st.flags['tour:' + s.places.join()] || 0) | (1 << s.at.indexOf(hit)); left.splice(left.indexOf(hit), 1); this.save();
    }
  }
  // ---- a room of the story (under the ground, see rooms.js) one can walk about in
  get cellar() { return this.room && !this.D.on ? this.room.cel : null; }
  get under() { const D = this.D; return !!this.room || (D.on && D.stage && !!D.stage.W.studio && !D.stage.W.ride); }
  // the view from the room one is in (view.js)
  get view() { if (!this.under) return null; const T = this.D.on && this.D.stage ? this.D.stage : this.room && this.room.T; return (T && T.view) || null; }
  mkRoom(T) {
    const W = T.W, [w, d] = T.size, y = W.y, cols = [], box = (x0, x1, z0, z1, y1) => cols.push({ t: 0, x0: W.x + x0, x1: W.x + x1, z0: W.z + z0, z1: W.z + z1, y0: y - 0.1, y1: y + y1 }), m = 0.5;
    box(-w / 2 - m, -w / 2, -d / 2 - m, d / 2 + m, 3); box(w / 2, w / 2 + m, -d / 2 - m, d / 2 + m, 3); box(-w / 2 - m, w / 2 + m, -d / 2 - m, -d / 2, 3); box(-w / 2 - m, w / 2 + m, d / 2, d / 2 + m, 3); for (const b of T.solid) box(...b); cols.push({ t: 0, x0: W.x - w / 2, x1: W.x + w / 2, z0: W.z - d / 2, z1: W.z + d / 2, y0: y + (T.high || 2.45), y1: y + 3 });
    return { T, cel: { y, cols, dist: clamp(min(w, d) * 0.55, 1.5, 2.6) } };
  }
  stand(R, x, z, yaw) { const P = this.g.player, W = R.T.W, [w, d] = R.T.size; let X = clamp(x, W.x - w / 2 + 0.3, W.x + w / 2 - 0.3), Z = clamp(z, W.z - d / 2 + 0.3, W.z + d / 2 - 0.3); const inb = (a, b) => R.T.solid.some((q) => q[4] > 0.35 && a > W.x + q[0] - 0.24 && a < W.x + q[1] + 0.24 && b > W.z + q[2] - 0.24 && b < W.z + q[3] + 0.24); if (inb(X, Z)) { let bd = 1e9, b = null; for (let r = 0.15; r < 2.5; r += 0.15) for (let i = 0; i < 16; i++) { const a = X + sin(i * PI / 8) * r, c = Z + cos(i * PI / 8) * r; if (r < bd && abs(a - W.x) < w / 2 - 0.3 && abs(c - W.z) < d / 2 - 0.3 && !inb(a, c)) { bd = r; b = [a, c]; } } if (b) [X, Z] = b; } P.pos.set(X, W.y, Z); P.vel.set(0, 0, 0); P.vy = 0; P.grounded = true; if (yaw !== undefined) { P.facing = yaw; P.yaw = yaw + PI; } P.camDist = 0.4; }
  *enter(place, form, who, o) {
    const D = this.D; if (this.room && this.room.T.id === place && D.stages.get(place) === this.room.T && !D.on) { D.people(this.room.T, form, who); return this.room.T; }
    const on = D.on && D.stage && D.stage.id === place; if (!this.ui.isBlack) { this.ui.black(true, 0.5); yield 0.55; } if (D.on && D.stage && !on) this.back(D.stage); const T = D.open(place, form, who, place, o); D.shoes(T, [...who, 'kai']); yield* this.there(T, who);
    const R = this.mkRoom(T); this.room = R; if (on) this.back(T); else { const q = T.door || [0, 0]; if (D.on) D.end(); this.g.world.loadAround(T.W.gx, T.W.gz); D.people(T, form, who); this.stand(R, T.W.x + q[0], T.W.z + q[1], atan2(-q[0], -q[1])); } this.g.lightT = 0; yield; yield; this.ui.black(false, 0.8); return T;
  }
  outOf() { const R = this.room; if (!R) return; this.room = null; if (!this.D.on) { this.D.street(R.T.W); this.D.shoes(null); } }
  *do_around(s, L, i) {
    const D = this.D, g = this.g, st = !!PLACES[s.place].studio, key = 'ar:' + this.cur + ':' + i, F = this.st.flags, all = s.at, used = (k) => (F[key] || 0) & (1 << k), free = all.filter((q) => !q.final && !q.again).length, need = s.n ? min(s.n, free) : free; let T = null;
    if (!st) { yield* this.light(); if (!(this.g.interiors.inside && this.g.interiors.inside === D.at(s.place).v) && hypot(g.player.pos.x - D.at(s.place).x, g.player.pos.z - D.at(s.place).z) > 7) yield* this.way({ t: 'go', place: s.place, text: s.text }, L, i, { next: { place: s.place, form: s.form, who: s.who, steps: [] } }); T = D.open(s.place, s.form, s.who, s.place, s.o); }
    if (!st) D.before(T, s.pre || []); this.roomO = s.o ? { id: s.place, o: s.o } : null;
    for (;;) {
      if (st) { const was = this.room; T = yield* this.enter(s.place, s.form, s.who, s.o); if (this.room !== was || !was) D.before(T, s.pre || []); } else if (D.on) { yield* this.light(); if (D.stages.get(s.place) !== T) T = D.open(s.place, s.form, s.who, s.place, s.o); else D.people(T, s.form, s.who); D.before(T, s.pre || []); }
      const n = all.filter((q, k) => !q.final && !q.again && used(k)).length, end = all.some((q) => q.final); if (n >= need && !end) break; this.ui.objective(n >= need && end ? all.find((q) => q.final).label : s.text);
      const open = all.map((q, k) => ({ q, k })).filter(({ q, k }) => (q.final ? n >= need : q.again || !used(k))), at = ({ q }) => { const f = T.foc[q.where]; if (f) return f; const [x, z] = q.where.split(',').map(Number); return D.w(T.W, x, z, 1, new THREE.Vector3()); }; for (const e of open) e.p = at(e); this.dots(open.map((e) => e.p)); let hit = null; this.spots = open;
      while (!hit) { const P = g.player.pos, fx = sin(g.player.yaw + PI), fz = cos(g.player.yaw + PI); let b = null, bs = 1e9; if (!g.hud.open) for (const e of open) { const dx = e.p.x - P.x, dz = e.p.z - P.z, d = hypot(dx, dz), r = e.q.r || (st ? 1.25 : 1.9); if (d > r) continue; const c = d - 0.5 * (dx * fx + dz * fz) / max(0.2, d); if (c < bs) { bs = c; b = e; } } if (b) this.focus = { label: b.q.label, fn: () => { hit = b; } }; yield; }
      this.spots = null; this.dots([]); this.focus = null; this.ui.objective(''); { const P = g.player; P.facing = atan2(hit.p.x - P.pos.x, hit.p.z - P.pos.z); if (hit.q.steps.some((q) => q.t !== 'cut')) P.act('reach', hit.p.y); } if (!hit.q.again) { F[key] = (F[key] || 0) | (1 << hit.k); this.save(); } this.snd.sfx('tick'); const L0 = this.L, i0 = this.Li; yield* this.steps(hit.q.steps); this.L = L0; this.Li = i0; if (hit.q.final) break;
    }
    this.dots([]); this.focus = null; this.ui.objective(''); delete F[key]; if (!st) return; const nx = this.after(L, i + 1); if (D.on) { this.room = null; return; } if (nx === 'cut' && L.slice(i + 1).find((q) => q.t === 'cut' || q.t === 'hold').place === s.place) { this.room = null; return; } this.ui.black(true, 0.6); yield 0.65; this.outOf(); D.close(s.place); if (nx === 'play') { yield; yield; this.ui.black(false, 0.8); }
  }
  // small lights on the things one can use
  dots(L) { if (!this.dotM) { this.dotM = []; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(255,240,214,1)'); r.addColorStop(0.18, 'rgba(255,226,170,.9)'); r.addColorStop(0.4, 'rgba(255,206,130,.22)'); r.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); this.dotT = new THREE.CanvasTexture(c); } for (let i = 0; i < max(L.length, this.dotM.length); i++) { let m = this.dotM[i]; if (!m) { m = this.dotM[i] = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.dotT, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, fog: false, opacity: 0.5 })); m.scale.setScalar(0.26); this.g.scene.add(m); } m.visible = !!L[i]; m.on = !!L[i]; if (L[i]) { m.position.copy(L[i]); m.position.y += 0.07; } } }
  // ---- a locker by its number
  *do_locker(s) {
    const D = this.D, g = this.g, n = String(s.a[1] || ''); yield* this.light(); const T = D.stages.get(s.a[0]) || D.open(s.a[0], 'solo', []), k = T.kits.find((q) => q.doors); this.setGoal(s.a[0], { r: 5 }); this.ui.objective(s.text); let done = false; const at = k.doors.map((d) => ({ n: d.n, p: new THREE.Vector3(...d.p).applyMatrix4(k.g.matrixWorld) })); this.spots = at.filter((d) => d.n === n);
    while (!done) { this.moveGoal(); const P = g.player, fx = sin(P.yaw + PI), fz = cos(P.yaw + PI); let b = null, bs = 1e9; for (const d of at) { const dx = d.p.x - P.pos.x, dz = d.p.z - P.pos.z, r = hypot(dx, dz); if (r > 1.5) continue; const off = abs(dx * fz - dz * fx) + abs(d.p.y - P.pos.y - 1.35 - Math.tan(P.pitch) * 1.2) * 0.8; if (off < bs) { bs = off; b = d; } } if (b && !g.hud.open) this.focus = { label: 'Locker ' + b.n, fn: () => { P.act('reach', b.p.y); if (b.n === n) done = true; else { this.snd.sfx('locked', [b.p.x, b.p.y, b.p.z]); this.ui.sub('', '#ddd', 'Locked.'); this.lockT = 1.1; } } }; if (this.lockT > 0 && (this.lockT -= this.dt) <= 0) this.ui.sub(); const d = hypot(P.pos.x - this.goal.x, P.pos.z - this.goal.z); this.ui.dist(d > 14 ? d : null); yield; }
    this.spots = null; this.focus = null; this.ui.sub(); this.ui.objective(''); this.setGoal(null); if (k.open) k.open(n); this.snd.sfx('drawer'); yield 0.6;
  }
  // ---- things to be carried from one place to another, n times
  *do_carry(s) {
    const g = this.g, D = this.D, item = s.item || 'box'; yield* this.light(); const n = s.n || 4, key = 'ca:' + this.cur + ':' + s.place, F = this.st.flags, talk = s.steps && s.steps.length && !F[key] ? new Co(this.steps(s.steps)) : null; const A = D.stages.get(s.place) || D.open(s.place, 'solo', []), B = D.stages.get(s.to) || D.open(s.to, 'solo', []); const pile = (T, name, v) => { for (const q of T.kits) if (q.prop) q.prop(name, v); };
    let k = F[key] || 0, has = false; pile(A, 'pile', n - k); pile(B, 'pile', k); const say = () => { if (talk && !talk.done) { const keep = this.nextStep; talk.tick(this.dt); this.nextStep = keep; } };
    while (k < n || (talk && !talk.done)) {
      if (k >= n) { this.useAt = null; this.focus = null; this.setGoal(null); this.ui.objective(''); say(); yield; continue; } let done = false; this.setGoal(has ? s.to : s.place, { r: 2 }); this.ui.objective(s.text + '  ' + k + '/' + n); this.useAt = { label: has ? 'Put it down' : 'Pick up a box', x: () => this.goal.x, z: () => this.goal.z, y: () => this.goal.y, r: 2.1, fn: () => { done = true; } };
      while (!done) { this.moveGoal(); say(); yield; } g.player.act('reach', g.player.pos.y + 0.75); this.snd.sfx('thud'); if (has) { k++; F[key] = k; this.carry(item, false); pile(B, 'pile', k); } else { this.carry(item, true); pile(A, 'pile', n - k - 1); } has = !has; this.useAt = null; this.focus = null; yield 0.45;
    }
    delete F[key]; this.useAt = null; this.focus = null; this.ui.objective(''); this.setGoal(null);
  }
  // ---- marks on the wall
  *do_paint(s) {
    const D = this.D, g = this.g; yield* this.light(); let T = D.stages.get(s.place) || D.open(s.place, 'side', []); const kit = T.kits.find((k) => k.marks), n = s.n || 5; if (kit) kit.marks.forEach((m) => { m.visible = false; }); this.ui.objective(s.text); const talk = new Co(this.steps(s.steps || [])); let k = 0; this.D.hold2(D.kai(), 'brush'); let left = 0; const pos = (i) => { const m = kit && kit.marks[i]; if (m) { m.getWorldPosition(_v); return [_v.x, _v.z]; } const p = D.w(T.W, -1.6 + 0.8 * i, -1.2, 0, _v); return [p.x, p.z]; };
    while (k < n || !talk.done) {
      const keep = this.nextStep; if (k > 0 || talk.g) talk.tick(this.dt); this.nextStep = keep; if (k < n && !this.useAt) { const q = pos(k), i = k; this.setGoal({ x: q[0], y: g.player.pos.y, z: q[1], gx: q[0], gz: q[1] }, { name: '', any: 1, r: 1 }); this.useAt = { label: 'Paint a marker', x: () => q[0], z: () => q[1], y: () => g.player.pos.y, r: 2.4, fn: () => { left = 1.4; this.useAt = { label: '', x: () => 1e9, z: () => 1e9, y: () => 0, r: 0 }; this.snd.sfx('spray', [q[0], T.W.y + 1.2, q[1]]); const m = kit && kit.marks[i]; if (m) { m.visible = true; } g.player.act('reach', g.player.pos.y + 0.75); } }; }
      if (left > 0) { left -= this.dt; if (left <= 0) { k++; this.useAt = null; this.focus = null; } } this.ui.dist(null, k + '/' + n); yield;
    }
    this.useAt = null; this.focus = null; this.D.hold2(D.kai(), null); this.ui.objective(''); this.setGoal(null);
  }
  *do_shop(s) {
    yield* this.light(); const W = this.g.wardrobe, n0 = W.owned.length + W.bag.length + Object.keys(W.worn).length; this.setGoal(s.place, { r: 6 }); this.ui.objective(s.text); let t = 0; const talk = s.steps && s.steps.length ? new Co(this.steps(s.steps)) : null; const n = () => W.owned.length + W.bag.filter((id) => !String(id).startsWith('f:')).length + Object.keys(W.worn).length, m0 = n(); void n0;
    while (n() <= m0 && t < 150) { if (talk) talk.tick(this.dt); const P = this.g.player.pos, I = this.g.interiors.inside; if (I && this.g.rail && (I.kind === 'vintage' || I.kind === 'store')) t += this.dt; const d = hypot(P.x - this.goal.x, P.z - this.goal.z); this.ui.dist(d > 14 ? d : null); yield; }
    while (this.g.checkout && this.g.checkout.active) yield; yield 1; this.ui.objective(''); this.setGoal(null);
  }
  // ---- keys to hold
  *keep(text, sec, lines, o = {}) {
    let k = 0, on = 0; const talk = lines && lines.length ? new Co(this.steps(lines)) : null; this.holding = true; const I = this.g.input; yield 0.3;
    while (k < 1 || (talk && !talk.done)) { const h = I.down('KeyE') || (I.gp && I.keys.has('KeyE')); if (h) { k = min(1, k + this.dt / sec); on += this.dt; } else k = max(0, k - this.dt / (sec * (o.leak || 2.2))); if (talk && (h || on > 0.4)) talk.tick(this.dt); this.ui.holdKey(text, k); this.nextLine = false; yield; }
    this.ui.holdKey(); this.holding = false;
  }
  *do_hold(s, L, i) {
    const lines = []; let j = i + 1; while (L[j] && (L[j].t === 'say' || L[j].t === 'beat')) lines.push(L[j++]); const D = this.D; if (!D.on) { const nx = L.slice(i).find((q) => q.t === 'cut'); if (nx) { yield* this.curtain(nx.place, nx.form, nx.who, 'behind'); } } else { const W = s.a[0] === 'call' ? 'close' : ['two', 'behind', 'close', 'close'][(+s.a[1] || 1) - 1] || 'two'; D.shoot({ k: W, who: W === 'close' ? ['kai'] : [] }); }
    yield* this.keep(s.text, 3.2, lines); this.jump = lines.length;
  }
  // behind the curtain: everybody dressed, and the city round the place (or outside its window) built
  *there(T, who) {
    const g = this.g, W = T.W, at = T.view ? T.view.at : W.studio && !T.ride ? null : T.ride ? { x: W.gx, y: W.gy, z: W.gz } : { x: W.x, y: W.y, z: W.z }; let ok = false, t = 0, n = 0; Promise.all(who.map((w) => { const a = this.D.get(w); return a && a.ready; })).then(() => { ok = true; });
    this.ahead = at; this.aheadN = 0; g.world.rush = !!at; g.interiors.scanT = 0; while (t < 12 && (!ok || (at && (n++ < 2 || g.world.gap < 130 || g.interiors.due(9)) && t < 6))) { t += this.dt; yield; }
    // (the street stays loaded until the camera stands in it: only then does it know what is in the way)
    this.aheadN = 40; g.world.rush = false;
  }
  *curtain(place, form, who, shot) { const D = this.D; if (!this.ui.isBlack) { this.ui.black(true, 0.5); yield 0.55; } const T = D.open(place, form, who); D.shoes(T, [...who, 'kai']); yield* this.there(T, who); D.begin(T, form, who); if (shot) { D.shoot({ k: shot, who: [] }); this.ui.black(false, 0.7); } yield; }

  // ---------------------------------------------------------------- the end
  // black, the song to its end, the names, one quiet line; then a morning in the city
  *do_credits() {
    const g = this.g, D = this.D; if (!this.ui.isBlack) { this.ui.black(true, 1); yield 1.2; } if (D.on && D.stage) this.back(D.stage); D.closeAll(); this.fx('off', 0); this.voice.stop(); this.snd.music('alexsong', { vol: 1.1 });
    const N = ['kai', 'mio', 'moth', 'alex', 'yuna', 'jun', 'nene', 'hina', 'tomoe', 'fumi', 'akari', 'mother', 'father', 'aunt', 'endo', 'mori', 'ara', 'kurose'].filter((k) => CAST[k]).map((k) => '<p>' + CAST[k].name + '</p>').join(''); let end = false;
    this.ui.credits('<h1>Tokyo Nights</h1><h2>&nbsp;</h2>' + N + '<h2>&nbsp;</h2><p>findahelpline.com lists free and private help in most countries.</p><h2>&nbsp;</h2>', 44, () => { end = true; }); this.skip = false; let t = 0; while (!end) { t += this.dt; if (t > 3 && this.skip) break; yield; } this.skip = false; this.ui.credits(null); this.snd.music('off');
    g.tod.to(g.tod.day + 1, 6.4); g.weather.lend('clear', g.tod); const H = g.city.home && g.city.home.entrance.approach; if (H) g.player.teleport(H.x, H.z, H.y); yield 1.5; this.ui.black(false, 3);
  }
  // ---------------------------------------------------------------- people who go with one
  join(id) { if (this.comp.some((c) => c.id === id)) return; const a = this.D.get(id); if (!a) return; for (const T of this.D.stages.values()) T.who = T.who.filter((w) => w !== id); a.T = null; const c = { id, a, side: this.comp.length % 2 ? -1 : 1, k: this.comp.length }; this.comp.push(c); a.clear(); a.take('stand'); if (a.gone) this.beside(c, true); a.show(!this.D.on); a.ground = (x, z, y) => { const g = this.g.collision.groundAt(x, z, y + 0.7); return isFinite(g) && abs(g - y) < 1.2 ? g : y; }; }
  leave(id) { const i = this.comp.findIndex((c) => c.id === id); if (i < 0) return; const c = this.comp.splice(i, 1)[0]; c.a.ground = null; c.a.path = null; if (this.D.on || !this.active) { c.a.show(false); return; } c.going = this.t; this.goers = this.goers || []; this.goers.push(c); const P = this.g.player, y = P.yaw; let b = y, bd = 0; for (let k = 0; k < 8; k++) { const q = y + PI + (k % 2 ? 1 : -1) * k * PI / 8, d = this.D.free(c.a.x, c.a.y + 1, c.a.z, q, 12, 0.25); if (d > bd + 1) { bd = d; b = q; } } c.a.go([[c.a.x + sin(b) * bd, c.a.z + cos(b) * bd]], 1.4); }
  beside(c, snap) { const P = this.g.player, y = P.facing, col = this.g.collision; for (const [f, s] of [[-0.25, 0.85], [-0.25, -0.85], [-1, 0.4], [-1.2, -0.4], [0, 0.6], [0.8, 0.5]]) { const x = P.pos.x + sin(y) * f + cos(y) * s * c.side, z = P.pos.z + cos(y) * f - sin(y) * s * c.side, gy = col.groundAt(x, z, P.pos.y + 0.7); if (!isFinite(gy) || abs(gy - P.pos.y) > 0.6 || col.penetration({ x, z }, gy, 1.6, 0.24, 0.4) > 0.02) continue; if (snap) { c.a.place(x, gy, z, y); c.a.take('stand', { snap: true }); c.a.path = null; } return; } c.a.place(P.pos.x - sin(y) * 0.8, P.pos.y, P.pos.z - cos(y) * 0.8, y); }
  follow(dt) {
    const g = this.g, P = g.player, TF = g.traffic, V = TF.drive, Tr = this.trail; if (!Tr.length || hypot(Tr[Tr.length - 1][0] - P.pos.x, Tr[Tr.length - 1][1] - P.pos.z) > 0.45) { Tr.push([P.pos.x, P.pos.z, P.pos.y]); if (Tr.length > 60) Tr.shift(); }
    const show = !this.D.on && !(g.transit && g.transit.ride), L = [...this.comp]; if (this.rider && V && !L.some((c) => c.id === this.rider)) { const a = this.D.get(this.rider); if (a) L.push({ id: this.rider, a, ride: 1, k: 0 }); }
    for (const c of L) {
      const a = c.a; if (!show) { if (!this.D.on) a.show(false); continue; }
      if (V && !TF.seq) { if (c.k > 0) { a.show(false); continue; } const s = V.seatLocal(); V.local(-s.x, s.y, s.z, _v); if (a.pose !== 'car') a.take('car', { seat: V.S.seatH || 0.3, snap: true }); a.show(true); a.path = null; a.v = 0; a.place(_v.x, _v.y, _v.z, V.yaw); a.inCar = true; continue; }
      if (c.ride) { a.show(false); continue; } if (a.inCar) { a.inCar = false; this.beside(c, true); } if (a.gone) { this.beside(c, true); a.show(true); }
      const fx = sin(P.facing), fz = cos(P.facing), dx = P.pos.x - a.x, dz = P.pos.z - a.z, d = hypot(dx, dz); if (d > 22 || abs(P.pos.y - a.y) > 3.2) { this.beside(c, true); continue; } const mv = P.speed > 0.4;
      if (d < 1.55 && !mv) { a.path = null; a.yawT = atan2(dx, dz); a.lookAt = d < 4 ? { head: (o) => o.set(P.pos.x, P.pos.y + 1.45, P.pos.z) } : null; continue; }
      let tx = P.pos.x + fx * (mv ? 0.35 : -0.2) + fz * 0.85 * c.side, tz = P.pos.z + fz * (mv ? 0.35 : -0.2) - fx * 0.85 * c.side; const D2 = hypot(tx - a.x, tz - a.z), y = atan2(tx - a.x, tz - a.z); if (D2 > 0.6 && this.D.free(a.x, a.y + 0.7, a.z, y, D2, 0.2) < D2 - 0.25) { let b = Tr[0], n = 0; for (let k = Tr.length - 2; k >= 0; k--) { const q = Tr[k], e = hypot(q[0] - a.x, q[1] - a.z), yy = atan2(q[0] - a.x, q[1] - a.z); if (e < 0.5) { b = Tr[k + 1]; break; } if (++n > 24) break; if (this.D.free(a.x, a.y + 0.7, a.z, yy, e, 0.2) >= e - 0.2) { b = q; break; } } tx = b[0]; tz = b[1]; }
      const want = clamp(P.speed * 0.98 + (hypot(tx - a.x, tz - a.z) - 0.3) * 1.1, 0.8, 7.2); a.path = [[tx, tz]]; a.vT = want; a.lookAt = null; if (hypot(tx - a.x, tz - a.z) < 0.25) { a.path = null; a.yawT = P.facing; } if (a.stepped && g.audio && g.audio.footstep && d < 9) g.audio.burst(320, 0.9, 0.07, 0.05, 'lowpass', 0, g.audio.at(a.x, a.y, a.z, 1.4));
    }
    if (this.goers) for (let i = this.goers.length - 1; i >= 0; i--) { const c = this.goers[i], a = c.a; if (this.comp.some((q) => q.id === c.id) || a.T) { this.goers.splice(i, 1); continue; } if (this.t - c.going > 14 || hypot(a.x - P.pos.x, a.z - P.pos.z) > 30 || (this.t - c.going > 4 && !g.people.inView(a.x, a.y + 0.9, a.z, 1))) { a.show(false); this.goers.splice(i, 1); } }
    void dt; void wrapA;
  }

  // ---------------------------------------------------------------- people one may meet in free time
  openMoments() { const S = this.st, n = S.done.length, i = (m) => (m ? ALL.indexOf(m) : 99); return MOMENTS.filter((m) => !S.mo.includes(m.id) && n > i(m.after) && (S.ended ? false : n <= i(m.before))).map((m) => ({ m, place: PLACES[m.at], who: (m.steps.find((s) => s.t === 'cut') || { who: [] }).who[0] })); }
  inHours(m) { let h = this.g.tod.hours; const a = m.from ?? 0, b = m.to ?? 24; return (h >= a && h < b) || (h + 24 >= a && h + 24 < b); }
  meet(id) { const e = this.openMoments().find((q) => q.m.id === id); if (!e || !this.canGoOn) return; this.friends.clear(); this.dealers.drop(); this.sitters.clear(); this.co = new Co(this.toMoment(e)); }
  *toMoment(e) {
    const g = this.g, W = this.D.at(e.m.at); if (!this.inHours(e.m)) { this.ui.black(true, 0.6); yield 0.7; const a = e.m.from ?? 0; g.tod.to(g.tod.day + (g.tod.hours > a % 24 ? 1 : 0), (a % 24) + 0.4); g.weather.auto = true; g.weather.follow(g.tod, true); g.envT = 99; yield 0.7; this.ui.black(false, 0.9); } this.setGoal(e.m.at); this.ui.objective('Meet ' + (CAST[e.who] ? CAST[e.who].name : 'them')); const c = e.m.steps.find((s) => s.t === 'cut'); let T = null; this.voice.load('x');
    for (;;) { const P = g.player.pos, d = hypot(P.x - W.gx, P.z - W.gz); this.moveGoal(); if (!T && d < 75) { T = this.D.open(c.place, c.form, c.who); this.D.before(T, c.steps); } this.ui.dist(d > 14 ? d : null); if (this.here()) break; yield; }
    this.ui.objective(''); this.setGoal(null); this.cur = null; yield* this.steps(e.m.steps); this.st.mo.push(e.m.id); this.leaveBlack(); this.idle();
  }

  // ---------------------------------------------------------------- every frame
  update(dt) {
    this.dt = dt; this.t += dt; const g = this.g; g.storyT = this.t; if (this.aheadN && !--this.aheadN) this.ahead = null; this.D.home(); if (!this.active) { this.D.update(dt, this.t); return; }
    const I = g.input, inC = this.D.on; if (inC && !this.ui.opts && !this.holding) { const h = I.down('Space'); if ((I.pressed('KeyE') || I.pressed('Enter') || I.pressed('Space')) && !g.hud.open) this.nextLine = true; if (h) { this.skipK = min(1, this.skipK + dt / 1.1); if (this.skipK >= 1 && !this.skip) { this.skip = true; this.voice.stop(); this.ui.sub(); } } else this.skipK = max(0, this.skipK - dt * 3); if (I.justPressed.size) this.holdHint = 2.6; this.holdHint -= dt; this.ui.skip(!!this.inCut && (this.holdHint > 0 || h), this.skipK); } else if (this.ui.q('.crs').classList.contains('on')) { if (I.down('Space')) { this.skipK = min(1, this.skipK + dt / 1.1); if (this.skipK >= 1) this.skip = true; } else this.skipK = 0; } else { this.skipK = 0; this.ui.skip(false); if (!inC && I.pressed('Enter')) this.nextLine = true; }
    this.shotT = (this.shotT || 0) + dt; this.focus = null; if (this.useAt && this.goal && !inC && !g.hud.open) { const P = g.player.pos, u = this.useAt; if (u.label && hypot(P.x - u.x(), P.z - u.z()) < u.r && abs(P.y - u.y()) < 2.4) this.focus = { label: u.label, fn: u.fn }; }
    if (this.co) { this.co.tick(dt); if (this.co && this.co.done) this.co = null; }
    if (this.side2 && !this.co) { this.side2.tick(dt); if (this.side2.done) this.side2 = null; } this.dealers.update(dt); this.sitters.update(dt); this.friends.update(dt); this.races.update(dt); this.jobs.update(dt); this.habit.update(dt);
    if (this.titleT !== undefined && this.titleOf && !this.ui.isBlack) { this.titleT -= dt; if (this.titleT < 0 && !this.titleOn) { this.titleOn = true; this.ui.title('', this.titleOf); } if (this.titleT < -3.4) { this.ui.title(); this.titleOn = false; this.titleT = undefined; } }
    this.follow(dt); this.D.update(dt, this.t); this.voice.update();
    // stages one has walked away from
    if ((this.farT = (this.farT || 0) - dt) <= 0) { this.farT = 1; const P = g.player.pos; for (const [k, T] of [...this.D.stages]) if (T !== this.D.stage && !(this.room && this.room.T === T) && this.t - T.t0 > 25 && hypot(P.x - T.W.gx, P.z - T.W.gz) > (T.leftAt ? 45 : 110)) this.D.close(k); }
    // the light on the ground where one is to go
    const G = this.goal; if (G && !inC) { this.moveGoal(); if (!this.ring) this.mkRing(); const P = g.player.pos, d = hypot(P.x - G.x, P.z - G.z), k = clamp(1 - (d - 40) / 25, 0, 1) * clamp((d - 1.2) / 2, 0.15, 1); this.ring.visible = k > 0.01; if (this.ring.visible) { let y = G.y; if ((this.rgT = (this.rgT || 0) - dt) <= 0 || this.rgG !== G) { this.rgT = 0.7; this.rgG = G; const q = g.collision.groundAt(G.x, G.z, G.y + 0.8); this.rgY = isFinite(q) && abs(q - G.y) < 1.5 ? q : G.y; } y = this.rgY; this.ring.position.set(G.x, y + 0.03, G.z); const s = min(1.5, max(0.8, G.r * 0.24)) * (1 + 0.05 * sin(this.t * 2.4)); this.ring.scale.set(s, 1, s); this.ring.children[0].material.opacity = 0.55 * k; this.ring.children[1].material.opacity = 0.2 * k; } } else if (this.ring) this.ring.visible = false;
    // the drug, the fear, the love: as the script has it, eased
    const S = g.subs.stack, F = this.fxK.v ? this.fxK : this.habit.feel() || this.fxK; S.story = S.story || { k: '', v: 0 }; if (F.k && S.story.k !== F.k && S.story.v < 0.02) S.story.k = F.k; const to = S.story.k === F.k ? F.v || 0 : 0; S.story.v += clamp(to - S.story.v, -dt * 0.35, dt * 0.5);
    if (!this.co && this.ui.isBlack && !this.D.on) this.ui.black(false, 1);
    if (this.phone) this.phone.update(dt); void U;
  }
  mkRing() { const R = this.ring = new THREE.Group(), m = (o) => new THREE.MeshBasicMaterial({ color: '#ffd38a', transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, ...o }); const a = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 48).rotateX(-PI / 2), m()), w = new THREE.CylinderGeometry(1, 1, 0.9, 40, 1, true); w.translate(0, 0.45, 0); { const n = w.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = 1 - w.attributes.position.getY(i) / 0.9; c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; } w.setAttribute('color', new THREE.BufferAttribute(c, 3)); } R.add(a, new THREE.Mesh(w, m({ vertexColors: true }))); this.g.scene.add(R); }
  // where one is saved to be: during a scene its door or place, not the stage
  standing() { const W = this.room ? this.room.T.W : this.D.on && this.D.stage && this.D.stage.W; return W ? { x: W.gx, y: W.gy, z: W.gz } : null; }
  get noTravel() { return !!this.co && (this.busy || !!this.room || this.driving || this.holding); }
  // E: true when the story takes the key
  use() { if (this.D.on || this.ui.opts || this.holding) return true; if (this.focus && this.focus.fn) { this.focus.fn(); this.focus = null; return true; } return !!this.room; }
  lights() {
    const L = this.D.activeLights(); if (this.D.on || !this.room) return L;
    // walking about in a dark room: enough to see where things stand
    const G = (this.glow ||= { r: 0.8, g: 0.86, b: 1, i: 0.8, range: 6.5, pri: 0.004 }), P = this.g.player.pos; G.x = P.x; G.y = P.y + 1.75; G.z = P.z; L.push(G); return L;
  }
  titleFor(id) { return MISSIONS[id] ? MISSIONS[id].title : ''; }
  contact(id) { if (id === 'jun' && this.st.done.includes('c05')) return { name: 'J', col: CONTACTS.jun.col }; return CONTACTS[id] || (CAST[id] ? { name: CAST[id].name, col: CAST[id].col } : { name: id, col: '#888' }); }
}
