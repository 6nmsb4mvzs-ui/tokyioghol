// Small things people need done. Somebody in the street asks whether one has ten minutes, somebody
// whose number one has writes, a wallet lies on the pavement. Each of them is a short way through
// the city with something in the hands and a person at the end of it, and it pays a little. They come
// by themselves, one at a time, again and again, with other doors and other people every time.
//
// What is going on is plain data (st.job.on): a list of legs and how far one has come, so that it goes
// on there after loading. A leg is played by the method leg_<t> as a coroutine; while the story, a race
// or a meeting is running it waits.
import * as THREE from 'three';
import { JOB } from '../story/parse.js';
import { CORNERS } from '../story/corners.js';
import { PLACES, spotId } from '../story/places.js';
import { Offer, Goods, Arms } from '../story/pass.js';
import { makeHeld } from '../story/props.js';
import { Walk } from '../shop/walk.js';
import { GOODS } from './goods.js';
import { Stray, trail } from './stray.js';
import { Posters } from './posters.js';
import { Piles } from './piles.js';

const { hypot, sin, cos, abs, random, floor, atan2, min, max, PI, round } = Math;
const pick = (L) => L[floor(random() * L.length)], rnd = (a, b) => a + random() * (b - a), euro = (n) => n.toLocaleString('en-US') + ' €', wrapA = (a) => atan2(sin(a), cos(a)), smooth = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const shuffle = (L) => { for (let i = L.length - 1; i > 0; i--) { const j = floor(random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
//   kinds    what they ask for            h [from, to]   the hours at which they do
//   street   with what they speak to one the first time; hi: how they write the first time instead
//   place    where they always are: found once, near where one was then, and kept
export const PEOPLE = {
  tetsu: { kinds: ['parcels'], h: [8, 21], street: 'parcels', hi: 'parcels' },
  kayo: { kinds: ['flowers'], h: [9, 19.5], hi: 'flowers', place: 'florist' },
  ren: { kinds: ['food'], h: [16.5, 26], hi: 'food', place: 'noodles' },
  goro: { kinds: ['ride'], h: [18, 28], hi: 'ride' },
  rika: { kinds: ['case'], h: [10, 20.5] },
  tomoe: { kinds: ['soup'], h: [9, 22], after: 'c12' },
  oda: { kinds: ['groceries', 'walk'], h: [8.5, 20], street: 'walk', place: 'oda' },
  kenta: { kinds: ['posters'], h: [11, 23], street: 'posters' },
  emi: { kinds: ['cat', 'cake'], h: [9.5, 20], street: 'cat', place: 'emi' },
  saki: { kinds: ['boxes'], h: [8, 19], street: 'boxes' },
};
// who opens at the doors, and for what they have something to say; each looks a few different ways (cast.js)
const FOLK = { parcels: 'abcdef', flowers: 'abcdef', food: 'abcd', soup: 'ef', case: 'acd', wallet: 'abcdef', ride: 'abcde' }, LOOKS = ['', 'r2', 'r3'];
const MALE = new Set(['tetsu', 'ren', 'goro', 'kenta', 'resa', 'resc', 'rese']);
const NOODLE = /ramen|soba|udon|noodle/i, FLOWER = /florist|flower|blossom|petal/i, HOUR = 1 / 600, REST = 2, FAR = 82;
const _a = new THREE.Vector3(), _b = new THREE.Vector3();

export class Jobs {
  constructor(story) { this.S = story; this.g = story.g; this.run = null; this.e = null; this.t = 0; this.next = 70 + random() * 60; this.with = null; this.stray = new Stray(this); this.posters = new Posters(this); this.piles = new Piles(this); this.lying = null; this.offer = null; this.left = []; }
  get mem() { const s = this.S.st; return s.job || (s.job = { on: null, last: {}, rest: {}, said: {}, known: {}, at: {}, look: {}, up: [], n: 0 }); }
  get on() { return this.mem.on; }
  get now() { const T = this.g.tod; return T.day * 24 + T.hours; }
  get load() { return this.g.player.anim.items.load; }
  get ok() { const S = this.S; return S.active && !S.co && (S.st.free || S.st.ended); }
  hours(who) { const h = this.g.tod.hours, [a, b] = PEOPLE[who].h; return (h >= a && h < b) || (h + 24 >= a && h + 24 < b); }
  // somebody who is waiting for one, or walks along, is not somewhere else as well
  busy(who) { const J = this.on; return !!((J && J.who === who) || (this.e && this.e.who === who) || this.left.some((e) => e.who === who)); }
  elsewhere(who) { const S = this.S, R = S.friends.R; return !!((R.meet && R.meet.who === who) || (S.friends.walk && S.friends.walk.id === who) || S.comp.some((c) => c.id === who) || (S.D.actors.has(who) && !S.D.actors.get(who).gone && !this.busy(who))); }
  // whose number one has
  knows(who) { const M = this.mem, S = this.S, p = PEOPLE[who]; if (!p) return false; if (who === 'tomoe') return S.st.ended || S.st.done.includes(p.after); if (who === 'rika') return !!(M.known.rika || (S.st.race && S.st.race.met && S.st.race.met.rika)); return !!M.known[who]; }

  // ---------------------------------------------------------------- where: doors, corners, addresses
  venues(x, z, r0, r1, test) { const L = []; for (const v of this.g.interiors.venues || []) { const a = v.approach; if (!a || v.k !== undefined || !v.inside) continue; const d = hypot(a.x - x, a.z - z); if (d >= r0 && d <= r1 && test(v)) L.push(v); } return L; }
  // a home somebody lives in, none of the story's doors, and none that was used a moment ago
  home(x, z, r0, r1, not = []) {
    if (!this.taken) { this.taken = []; for (const k in PLACES) { const p = PLACES[k]; if (p.door && !k.startsWith('at:')) this.taken.push(p.door); } const H = this.g.city.home; if (H) this.taken.push([H.entrance.approach.x, H.entrance.approach.z]); }
    const own = Object.values(this.mem.at).filter((q) => q), L = this.venues(x, z, r0, r1, (v) => v.kind === 'home' && v.doors[0] && v.doors[0].kind === 'swing' && !not.includes(v) && !this.taken.concat(own).some((q) => hypot(q[0] - v.approach.x, q[1] - v.approach.z) < 5));
    if (!L.length) return null; const mid = (r0 + r1) / 2; return shuffle(L).slice(0, 7).sort((a, b) => abs(hypot(a.approach.x - x, a.approach.z - z) - mid) - abs(hypot(b.approach.x - x, b.approach.z - z) - mid))[floor(random() * min(3, L.length))];
  }
  addr(v) { const a = v.approach, D = this.g.city.districtAt(a.x, a.z), h = abs(floor(a.x * 13.7) * 31 + floor(a.z * 7.3)); return D.name + ' ' + (1 + h % 5) + '-' + (1 + floor(h / 5) % 27); }
  // the place at a door: right before it, or side metres beside it with the wall at the back
  at(v, side = 0, out = 0, name) { return spotId(v.approach.x, v.approach.z, side, out, name || v.name || this.addr(v)); }
  doorOf([x, z]) { return this.S.D.venue([x, z]); }
  // free ground beside a door, for somebody who waits: level, nothing in the way, room in front
  beside(v, name) {
    const C = this.g.collision, a = v.approach, D = this.S.D, y = a.yaw + PI; for (const [sd, o] of [[1.6, -0.62], [-1.6, -0.62], [2.1, -0.62], [-2.1, -0.62], [1.5, -0.25], [-1.5, -0.25], [2.6, -0.6], [-2.6, -0.6]]) {
      const x = a.x + sin(y) * o + cos(y) * sd, z = a.z + cos(y) * o - sin(y) * sd, gy = C.groundAt(x, z, a.y + 0.6); if (!isFinite(gy) || abs(gy - a.y) > 0.3 || C.penetration({ x, z }, gy, 1.7, 0.34, 0.3) > 0.01) continue;
      if (D.free(x, gy + 0.9, z, y, 1.7, 0.3) < 1.65 || D.free(x, gy + 0.35, z, y, 1.6, 0.25) < 1.55) continue; const lv = (q) => abs(C.groundAt(x + sin(y) * q, z + cos(y) * q, gy + 0.6) - gy); if (!(lv(0.9) < 0.25 && lv(1.6) < 0.35 && lv(2.3) < 0.6)) continue; return this.at(v, sd, o, name);
    }
    return null;
  }
  // looked at again once the street there is really built: the bicycles, the machines, the flower pots
  settle(id) { if (!id.startsWith('at:')) return; const p = PLACES[id]; if (!p || !p.side) return; const v = this.S.D.at(id).dv, q = v && (this.beside(v, p.name) || this.at(v, 0, 0.12)); if (!q || q === id) return; const n = q.slice(3).split(','); p.side = +n[2]; p.out = +n[3]; p.W = null; const G = this.S.goal; if (G && G.key === id) G.key = ''; }
  // where somebody can wait: a wall at the back, some way off, rather in the direction one is going
  spot(r0, r1, ahead = 0, name) {
    const P = this.g.player, x = P.pos.x, z = P.pos.z, fx = sin(P.facing), fz = cos(P.facing), L = this.venues(x, z, r0, r1, (v) => v.kind !== 'station' && abs(v.approach.y - P.pos.y) < 9).map((v) => { const a = v.approach, d = hypot(a.x - x, a.z - z); return [ahead * ((a.x - x) * fx + (a.z - z) * fz) / d + random() * 0.7, v]; }).sort((a, b) => b[0] - a[0]);
    for (const [, v] of L.slice(0, 16)) { const id = this.beside(v, name || 'Street in ' + this.g.city.districtAt(v.approach.x, v.approach.z).name); if (id && !this.taken2(id)) return id; } return null;
  }
  taken2(id) { const W = this.S.D.at(id); for (const T of this.S.D.stages.values()) if (hypot(T.W.x - W.x, T.W.z - W.z) < 6) return true; return false; }
  // the same for somebody who has written: near if there is room, else one of the corners of the city
  far() { const P = this.g.player.pos, q = this.spot(62, 150); if (q) return q; let b = -1, bd = 1e9; CORNERS.forEach((c, i) => { const d = hypot(c[0] - P.x, c[2] - P.z); if (d > 60 && d < bd) { bd = d; b = i; } }); return 'cn:' + b; }
  // where they always are: a shop, a house. Looked for once, not far from where one is then
  fixed(who) {
    const M = this.mem, k = PEOPLE[who].place, P = this.g.player.pos; if (!k) return null; if (M.at[who]) return this.doorOf(M.at[who]); let v = null;
    if (k === 'oda') v = this.doorOf([-1158.3, -1056.6]); else if (k === 'emi') v = this.home(P.x, P.z, 60, 150);
    else { const re = k === 'noodles' ? NOODLE : FLOWER; let bd = 620; for (const q of this.venues(P.x, P.z, 25, bd, (q) => !q.real && q.name && re.test(q.name))) { const d = hypot(q.approach.x - P.x, q.approach.z - P.z); if (d < bd) { bd = d; v = q; } } }
    if (v) M.at[who] = [+v.approach.x.toFixed(2), +v.approach.z.toFixed(2)]; return v;
  }

  // ---------------------------------------------------------------- what there is to do
  // a look for the one who opens: another one than last time
  someone(kind, not = []) { const M = this.mem; let c = shuffle([...FOLK[kind]]).map((q) => 'res' + q).filter((q) => !not.includes(q)); const old = M.last.res || []; c.sort((a, b) => old.indexOf(a) - old.indexOf(b)); const who = c[0]; M.last.res = old.filter((q) => q !== who).concat(who).slice(-6); M.look[who] = ((M.look[who] ?? floor(random() * 3)) + 1) % 3; return { who, look: M.look[who] }; }
  ring(v, kind, goods, o = {}) { return { t: 'ring', at: this.at(v), goods, ...this.someone(kind, o.not || []), say: kind, text: 'Ring at ' + this.addr(v), ...o }; }
  // the legs of a job; at: where the one who asks already stands (null: they are looked up)
  plan(kind, who, at) {
    const P = this.g.player.pos, D = this.S.D, from = (id) => { const W = D.at(id); return [W.x, W.z]; }, door = who && PEOPLE[who].place ? this.fixed(who) : null, name = who ? this.S.contact(who).name : ''; if (who && PEOPLE[who].place && !door) return null;
    const meet = (id, goods, o = {}) => ({ t: 'get', at: id, who, goods, say: who + '_get', text: 'Meet ' + name, now: at ? 1 : 0, ...o });
    switch (kind) {
      case 'parcels': {
        const a = at || this.far(); let [x, z] = from(a); const G = ['parcelbig', 'parcel', 'envelope'], L = [meet(a, 'parcelbig')], used = [], folk = [], empty = random() < 0.4 ? 1 + floor(random() * 2) : -1; for (let i = 0; i < 3; i++) { const v = this.home(x, z, i ? 45 : 70, i ? 170 : 230, used) || this.home(x, z, 25, 420, used); if (!v) return null; used.push(v); const q = this.ring(v, kind, G[i], { not: folk, next: G[i + 1] || null }); folk.push(q.who); if (i === empty) q.none = 1; L.push(q); x = v.approach.x; z = v.approach.z; }
        return { L, pay: round(rnd(36, 58)) };
      }
      case 'flowers': { const a = this.beside(door, door.name) || this.at(door, 0, 0.2), v = this.home(door.approach.x, door.approach.z, 130, 420); return v && { L: [meet(a, 'bouquet', { text: 'Go to ' + door.name }), this.ring(v, kind, 'bouquet')], pay: round(rnd(26, 40)), soft: 1 }; }
      case 'food': { const a = this.beside(door, door.name) || this.at(door, 0, 0.2), v = this.home(door.approach.x, door.approach.z, 120, 380); return v && { L: [meet(a, 'paperbag', { text: 'Go to ' + door.name, warm: this.par(door, v) }), this.ring(v, kind, 'paperbag')], pay: round(rnd(18, 30)), warm: 1 }; }
      case 'soup': { const W = D.at('van'), v = this.home(W.x, W.z, 160, 520); return v && { L: [meet('van', 'pot', { form: 'van', text: 'Go to Tomoe’s van', warm: this.par({ approach: W }, v) }), this.ring(v, kind, 'pot')], pay: round(rnd(18, 24)), warm: 1, soft: 1 }; }
      case 'case': { const v = this.home(P.x, P.z, 90, 300); if (!v) return null; const b = this.home(v.approach.x, v.approach.z, 110, 330, [v]); if (!b) return null; return { L: [this.ring(v, kind, 'case', { take: 1, kai: 'kai_case', text: 'Fetch the case at ' + this.addr(v) }), { t: 'give', at: this.at(b, 1.6, -0.62), who, goods: 'case', say: 'rika_case', text: 'Bring Rika the case', pay: 'rika_paid' }], pay: round(rnd(52, 70)), hand: 1 }; }
      case 'walk': { if (!at) return null; const [x, z] = from(at); if (hypot(door.approach.x - x, door.approach.z - z) > 420) return null; return { L: [{ t: 'get', at, who, goods: 'shopbag', say: 'oda_yes', now: 1, text: '' }, { t: 'walk', who, at: this.at(door), goods: 'shopbag', text: 'Walk Mrs. Oda home', pay: 'oda_bye' }], pay: round(rnd(10, 16)), hand: 1 }; }
      case 'groceries': { let s = null, bd = 700; for (const q of this.venues(P.x, P.z, 0, bd, (q) => q.kind === 'konbini' || q.kind === 'minimart')) { const d = hypot(q.approach.x - P.x, q.approach.z - P.z); if (d < bd) { bd = d; s = q; } } return s && { L: [{ t: 'buy', at: this.at(s), goods: 'shopbag', label: 'Leeks and milk · 4.60 €', eu: 4.6, text: 'Buy leeks and milk' }, { t: 'ring', at: this.at(door), goods: 'shopbag', who, say: 'oda_got', text: 'Take it to Mrs. Oda', pay: 1 }], pay: round(rnd(20, 26)), hand: 1 }; }
      case 'posters': { const a = at || this.far(); return { L: [meet(a, 'roll'), { t: 'posters', who, goods: 'roll', n: 4, text: 'Put up the posters' }], pay: round(rnd(34, 46)) }; }
      case 'cat': { const a = at || this.beside(door, 'Emi’s house') || this.at(door, 0, 0.3, 'Emi’s house'); return { L: [...(at ? [] : [{ t: 'see', at: a, who, text: 'Go to Emi’s house' }]), { t: 'cat', at: a, who, text: 'Look for the cat' }, { t: 'home', at: a, who, text: 'Take him back to Emi', say: 'emi_catgot', pay: 'emi_catpaid' }], pay: round(rnd(42, 58)), hand: 1 }; }
      case 'cake': { let s = null, bd = 800; for (const q of this.venues(P.x, P.z, 0, bd, (q) => q.kind === 'bakery' || (q.theme && q.theme.id === 'bakery'))) { const d = hypot(q.approach.x - P.x, q.approach.z - P.z); if (d < bd) { bd = d; s = q; } } return s && { L: [{ t: 'buy', at: this.at(s), goods: 'cakebox', label: 'The cake for Emi', eu: 0, text: 'Fetch the cake at ' + (s.name || 'the bakery') }, { t: 'ring', at: this.at(door, 0, 0, 'Emi’s house'), goods: 'cakebox', who, say: 'emi_cakegot', hurt: 'emi_cakehurt', text: 'Carry the cake to Emi', pay: 'emi_paid' }], pay: round(rnd(26, 36)), hand: 1, soft: 1 }; }
      case 'boxes': { const a = at || this.far(), W = D.at(a), v = this.home(W.x, W.z, 9, 30) || this.home(W.x, W.z, 8, 60); return v && { L: [{ t: 'boxes', at: a, who, to: this.at(v), n: 5, goods: 'parcelbig', text: 'Carry the boxes to the door', now: at ? 1 : 0, pay: 'saki_paid' }], pay: round(rnd(54, 70)), hand: 1 }; }
      case 'ride': { const v = this.home(P.x, P.z, 90, 340), c = v && this.g.city.districtAt(v.approach.x, v.approach.z).name, w = v && (this.home(v.approach.x, v.approach.z, 650, 1500) || this.home(v.approach.x, v.approach.z, 350, 2200)); if (!w) return null; const q = this.someone('ride'), d = hypot(w.approach.x - v.approach.x, w.approach.z - v.approach.z); return { L: [{ t: 'pick', at: this.at(v), ...q, text: 'Pick them up in ' + c }, { t: 'drive', at: this.at(w), ...q, text: 'Drive to ' + this.addr(w) }], pay: round(28 + d * 0.052) }; }
      case 'wallet': { const v = this.home(P.x, P.z, 120, 420); return v && { L: [this.ring(v, 'wallet', 'wallet', { kai: 'kai_wallet', text: 'Take the wallet to ' + this.addr(v), pay: 1 })], pay: round(rnd(30, 45)), hand: 1 }; }
    }
    return null;
  }
  // how long something stays hot: as long as it takes to walk there without dawdling, and a little
  par(v, w) { return round(hypot(v.approach.x - w.approach.x, v.approach.z - w.approach.z) * 1.35 / 2.1 + 45); }

  // ---------------------------------------------------------------- by phone (friends.js has the chats)
  // what one can write to them now
  opts(who) {
    const F = this.S.friends, J = this.on, M = this.mem, start = (id, fn) => ({ text: JOB[id].title, fn: () => { if (fn) fn(); F.start(who, id); } }); if (!this.knows(who)) return [];
    if (J && J.who === who) return JOB[who + '_off'] ? [start(who + '_off', () => this.cancel())] : []; if ((M.asked || {})[who] > this.now) return [];
    const c = this.chat(who); return c ? [start(c, () => { if (c.endsWith('_no')) (M.asked || (M.asked = {}))[who] = this.now + 1; })] : [];
  }
  chat(who) {
    const M = this.mem, no = who + '_no'; if (this.on || !this.hours(who) || this.elsewhere(who) || (M.rest[who] ?? -99) > this.now || !this.near(who) || this.e) return JOB[no] ? no : null; const L = this.kindsBy(who).filter((k) => JOB[this.chatOf(who, k)]); if (!L.length) return JOB[no] ? no : null; return this.chatOf(who, L[0]);
  }
  // the one of their chats about this that has been had the longest time ago
  chatOf(who, kind) { const R = this.S.friends.R; let b = null, bt = 1e9; for (const id in JOB) { const m = JOB[id]; if (m.who !== who || m.kind !== kind || /_hi$/.test(id)) continue; const t = R.done[id] ?? -1; if (t < bt) { bt = t; b = id; } } return b; }
  kindsBy(who) { const L = this.mem.last.kinds || []; return [...PEOPLE[who].kinds].sort((a, b) => L.lastIndexOf(a) - L.lastIndexOf(b)); }
  // people with a shop or a house of their own only ask somebody who is about
  near(who) {
    const P = this.g.player.pos, p = PEOPLE[who]; if (who === 'tomoe') { const W = this.S.D.at('van'); return hypot(W.x - P.x, W.z - P.z) < 900 && !this.S.D.stages.has('van'); } if (who === 'goro') return !!this.car(); if (!p.place) return true;
    const v = this.mem.at[who] || p.place === 'oda' ? this.fixed(who) : this.seek(who); return !!v && hypot(v.approach.x - P.x, v.approach.z - P.z) < 640;
  }
  // (only looked at, not settled)
  seek(who) { const v = this.fixed(who); if (!this.knows(who)) delete this.mem.at[who]; return v; }
  car() { const T = this.g.traffic, G = T.garage; return T.drive || T.mine || (G && G.cars && G.cars.length) || (this.S.st.cars && this.S.st.cars.length); }
  // friends.js: they have said yes, or no
  take(who, kind) {
    let q = null; for (let i = 0; i < 12 && !q; i++) q = this.plan(kind, who); this.mem.known[who] = 1; if (!q) { this.mem.rest[who] = this.now + 0.5; this.S.friends.put(who, 0, who === 'oda' ? 'NO NEED. THE BOY FROM NUMBER 9 WENT' : 'No need any more, it has sorted itself out. Thank you though'); return; } this.begin(kind, who, q); const L = q.L[0]; if (L.at) this.S.friends.put(who, 0, '', ['loc', L.at]);
    if (kind === 'case') this.S.friends.put(who, 0, '', ['loc', q.L[1].at]);
  }
  leave(who) { this.mem.known[who] = 1; this.mem.rest[who] = this.now + REST * 0.6; this.next = rnd(120, 220); this.S.save(); }
  // ---------------------------------------------------------------- a job begins and ends
  begin(kind, who, q) {
    const M = this.mem; if (this.on) this.drop(); this.lose(); M.on = { k: kind, who, pay: q.pay, hand: q.hand || 0, soft: q.soft || 0, L: q.L, i: 0, has: null, hurt: 0, hot: 0, till: this.now + 14 }; (M.last.kinds || (M.last.kinds = [])).push(kind); if (M.last.kinds.length > 8) M.last.kinds.shift(); if (who) M.known[who] = 1;
    this.run = null; this.S.voice.load('jobs'); this.S.save(); if (this.S.phone) this.S.phone.refresh();
  }
  // it is over: one has written that one cannot, or the story goes on
  cancel() { const J = this.on; if (!J) return; if (J.who) this.mem.rest[J.who] = this.now + REST * 1.5; this.drop(); this.next = rnd(150, 260); }
  drop() {
    const M = this.mem, S = this.S, P = this.g.player; if (this.run) { this.run = null; P.script = null; S.voice.stop(); S.ui.sub(); } this.clean(); M.on = null; if (this.e) this.letGo(this.e); this.e = null; this.lose(); S.save(); if (S.phone) S.phone.refresh();
  }
  // nothing of it is left on the screen, on the map, in the hands
  clean() { const S = this.S, L = this.load; if (S.goal && S.goal.job) S.setGoal(null); if (this.said) { S.ui.objective(''); this.said = ''; } if (this.g.hud.map.goals && this.g.hud.map.goals.job) this.g.hud.map.goals = null; L.set(null); L.at = L.out = null; L.one = 0; L.hid = false; if (this.asked) { this.asked = 0; S.ui.clear(); } const A = this.g.player.anim; A.stoop = null; if (A.emote === 'squat') A.stopEmote(); if (S.rider && S.rider === this.rides) S.rider = null; this.rides = null; this.with = null; if (!this.goes) this.door = null; this.stray.away(); this.piles.away(); if (this.shut) { this.shut(); this.shut = null; } }
  lose() { if (this.lying) { this.lying.g.removeFromParent(); this.lying = null; } }
  done(J) {
    const M = this.mem, S = this.S, W = this.g.wardrobe; let n = J.pay; const bad = J.hurt > 0.55 || J.cold > 1; if (bad) n = max(4, round(n * (J.cold > 1 ? 0.7 : 0.6))); else if (J.tip) n += J.tip;
    M.on = null; M.n++; if (J.who) M.rest[J.who] = this.now + REST * rnd(0.9, 1.6); this.next = rnd(110, 230); this.run = null; this.g.player.script = null; this.clean(); this.owe = null;
    if (this.e) { this.left.push(this.e); this.e = null; }
    if (J.paid) { /* (it went from hand to hand) */ } else { W.earn(n); this.g.hud.toast('+ ' + n + ' €'); S.snd.sfx('coins'); }
    if (!J.hand && J.who) this.write(J.who, bad && JOB[J.who + '_paidhurt'] ? '_paidhurt' : JOB[J.who + '_paidlate'] && random() < 0.25 ? '_paidlate' : '_paid', n); S.snd.sfx('done'); S.save(); if (S.phone) S.phone.refresh();
  }
  // a message, a little later
  write(who, k, n) { const s = this.line(who + k); if (s) this.mail = { who, text: s.text, t: rnd(3, 7), n }; }

  // ---------------------------------------------------------------- lines
  // the next thing somebody says, everything once before anything comes again
  line(id) { const m = JOB[id]; if (!m) return null; const M = this.mem, U = M.said[id] || (M.said[id] = []); let c = m.steps.map((_, i) => i).filter((i) => !U.includes(i)); if (!c.length) { U.length = 0; c = m.steps.map((_, i) => i); } const i = /_(get|open)$/.test(id) || c.length < 2 ? c[0] : pick(c); U.push(i); return m.steps[i]; }
  *say(id, all) { if (all) { if (JOB[id]) yield* this.S.steps(JOB[id].steps); return; } const s = this.line(id); if (s) yield* this.S.steps([s]); }
  *ask(opts) { let got = -1; const S = this.S, P = this.g.player; P.script = this.turned(); this.asked = 1; S.ui.ask(opts, (i) => { got = i; }); while (got < 0) yield; this.asked = 0; P.script = null; S.nextLine = false; yield 0.15; return got; }
  // stands still, turned to the one it is about
  turned() { const P = this.g.player, a = this.with; return a && !a.gone && !P.fp ? { dx: a.x - P.pos.x, dz: a.z - P.pos.z, len: 0, look: 1 } : { dx: 0, dz: 0, len: 0 }; }
  // a few steps to a point, or up to somebody; by himself, so that both stand right for what comes
  *to(x, z, near = 0.1, T = 2.4) { const P = this.g.player; for (let t = 0; t < T; t += this.S.dt) { const X = typeof x === 'function' ? x() : x, Z = typeof z === 'function' ? z() : z, dx = X - P.pos.x, dz = Z - P.pos.z, d = hypot(dx, dz); if (d <= near) break; P.script = { dx: dx / d, dz: dz / d, len: min(0.75, max(0.28, (d - near) * 1.5)) }; yield; } P.script = this.turned(); }
  *upTo(a, r = 1.0) { this.with = a; yield* this.to(() => a.x, () => a.z, r + 0.1); const P = this.g.player, d = hypot(a.x - P.pos.x, a.z - P.pos.z); if (d < r - 0.22) { const k = (r - d) / max(d, 0.05), x = P.pos.x - (a.x - P.pos.x) * k, z = P.pos.z - (a.z - P.pos.z) * k; yield* this.to(x, z, 0.06, 0.9); } P.script = this.turned(); a.yawT = atan2(P.pos.x - a.x, P.pos.z - a.z); }
  face(a, on) { const P = this.g.player; if (a) a.lookAt = on ? { head: (o) => o.set(P.pos.x, P.pos.y + 1.45, P.pos.z) } : null; }

  // ---------------------------------------------------------------- the ways
  // the goal on the map and what is to be done, put back whenever something else has used them
  aim(W, text, m, warn, r) { const S = this.S; if (W && (!S.goal || S.goal.key !== W.id)) { S.setGoal(W, { r: r || 3, name: W.p ? W.p.name : W.name || '' }); S.goal.job = 1; S.goal.key = W.id; } if (S.ui.objText !== text) S.ui.objective(text); this.said = text; S.ui.dist(m > 14 ? m : null, warn || ''); }
  dist(W) { const P = this.g.player.pos; return hypot(W.x - P.x, W.z - P.z); }
  get foot() { const P = this.g.player, g = this.g; return !P.car && !P.seat && P.where !== 'transit' && !(g.cycles && g.cycles.on) && !P.anim.board.active && !P.fall; }
  // how the thing in the hands is: what is hot gets cold, what is soft gets shaken
  state(J) { if (!J.has) return ''; if (J.hot) { const k = (J.age || 0) / J.hot; J.cold = k > 1.6 ? 2 : k > 1.15 ? 1 : 0; return k < 0.75 ? 'hot' : k < 1.15 ? 'still warm' : k < 1.6 ? 'lukewarm' : 'cold'; } if (J.soft && J.hurt > 0.55) return J.has === 'bouquet' ? 'a few petals are gone' : J.has === 'cakebox' ? 'it has slid' : 'some of it is gone'; return ''; }

  // somebody at a place, for as long as one is anywhere near: { at, who, goods, form, pose, mark, look }
  stand(e) {
    const S = this.S, D = S.D, P = this.g.player.pos, W = D.at(e.at); e.W = W; const T = D.stages.get(e.at); if (e.T && T !== e.T) { this.unhand(e); e.T = null; e.a = null; } if (e.T && e.a && (e.a.gone || e.a.T !== e.T) && !e.out) { D.close(e.at); e.T = null; e.a = null; }
    if (!e.T && !T && hypot(W.x - P.x, W.z - P.z) < FAR && abs(W.y - P.y) < 14) { if (!e.set) { e.set = 1; this.settle(e.at); return e; }
      this.wear(e.who, e.look); e.T = D.open(e.at, e.form || 'solo', [e.who]); e.a = D.get(e.who); const a = e.a; if (!a) return e; a.take(e.pose || 'stand', { snap: true }); if (e.goods) this.hands(a, e.goods); a.root.visible = false; e.hid = 1; const ok = () => { e.hid = 0; if (e.a === a && !a.gone) a.root.visible = true; }; a.ready.then(ok, ok); if (e.pile) this.piles.set('a', W, e.pile);
    }
    const a = e.a; if (a && !e.hid) { const d = hypot(a.x - P.x, a.z - P.z); e.d = abs(a.y - P.y) > 2.4 ? 99 : d; if (!e.out) this.face(a, d < 9); if (d < 4 && !e.out) { const y = atan2(P.x - a.x, P.z - a.z); if (abs(wrapA(y - a.yaw)) > 0.45) a.yawT = y; } } else e.d = 99; return e;
  }
  wear(who, look) { const D = this.S.D, k = LOOKS[look || 0]; if (!/^res/.test(who) || (D.dress[who] || '') === k) return; const o = { ...D.dress }; if (k) o[who] = k; else delete o[who]; D.setDress(o); }
  hands(a, kind) { const g = GOODS[kind]; if (g.way === 'two') new Arms(a, kind, g, makeHeld(kind)); else { this.S.D.hold2(a, kind, 1); new Arms(a, kind, g, null); } }
  unhand(e) { const a = e.a; if (!a) return; if (a.arms) a.arms.stop(); }
  letGo(e) { this.unhand(e); if (e.T && this.S.D.stages.get(e.at) === e.T) this.S.D.close(e.at); else if (e.a && !e.a.T) e.a.show(false); e.T = null; e.a = null; }

  // the thing goes from one to the other. give: from Kai
  *pass(a, kind, give, J) {
    const L = this.load, P = this.g.player; L.hid = false; if (P.anim.items.held) { P.anim.items.stowNow(); yield 0.25; } const q = new Goods(this.S.D, a, L, kind, GOODS[kind], give); let t = 0, sfx = 0; while (!q.done && t < 4) { t += this.S.dt; if (!sfx && t > 1) { sfx = 1; this.S.snd.sfx(/parcel|case|crate|cake/.test(kind) ? 'cloth' : 'paper', [a.x, a.y + 1, a.z]); } P.script = this.turned(); yield; }
    if (!q.done) q.finish(); if (J) { J.has = give ? null : kind; this.S.save(); } P.script = null;
  }
  // money from hand to hand
  *cash(a, J) { const P = this.g.player, y = a.y + 1.08 * a.sc; if (this.offer) this.offer.finish(); yield* this.upTo(a, 1.0); this.offer = new Offer(a, P.pos, y); P.script = this.turned(); yield 0.35; P.script = null; P.act('reach', y); yield 0.6; const n = this.sum(J); this.g.wardrobe.earn(n); J.paid = n; this.S.snd.sfx('coins'); this.g.hud.toast('+ ' + n + ' €'); this.S.save(); yield 0.5; }
  sum(J) { const bad = J.hurt > 0.55; return bad ? max(4, round(J.pay * 0.7)) : J.pay; }

  *play(J) {
    // (what one had in the hands when one stopped playing)
    if (J.has) this.load.set(J.has); for (; J.i < J.L.length; J.i++) { const q = J.L[J.i]; this.S.save(); yield* this['leg_' + q.t](q, J); this.with = null; this.g.player.script = null; } J.over = 1;
  }
  // one goes there and is given something
  *leg_get(q, J) {
    const S = this.S, P = this.g.player; let go = q.now; const e = this.e && this.e.at === q.at ? this.e : (this.e = { at: q.at, who: q.who, goods: q.goods, form: q.form, look: q.look });
    while (!go) { this.stand(e); this.aim(e.W, q.text, this.dist(e.W)); if (e.d < 2.5 && this.foot && P.speed < 2.6 && !S.focus) S.focus = { label: 'Talk to ' + (MALE.has(q.who) ? 'him' : 'her'), fn: () => { go = 1; } }; yield; }
    this.stand(e); while (!e.a || e.hid) { this.stand(e); yield; } S.ui.objective(''); this.said = ''; const a = e.a; this.face(a, true); yield* this.upTo(a); yield* this.say(q.say); if (!a.arms) this.hands(a, q.goods); yield* this.pass(a, q.goods, false, J); if (q.warm) { J.hot = q.warm; J.age = 0; }
    J.L[J.i].now = 0; this.with = null; this.left.push(e); this.e = null; void P;
  }
  // somebody waits for it
  *leg_give(q, J) {
    const S = this.S, P = this.g.player; let go = 0; const e = (this.e = { at: q.at, who: q.who, look: q.look });
    while (!go) {
      this.stand(e); this.aim(e.W, q.text, this.dist(e.W), this.state(J)); if (e.d < 2.6 && this.foot && P.speed < 2.6 && !S.focus) S.focus = { label: 'Give it to ' + (MALE.has(q.who) ? 'him' : 'her'), fn: () => { go = 1; } }; yield;
    }
    S.ui.objective(''); this.said = ''; const a = e.a; this.face(a, true); yield* this.upTo(a); yield* this.pass(a, q.goods, true, J); yield* this.say(q.say); if (q.pay) { yield* this.cash(a, J); yield* this.say(q.pay); }
  }
  // ---- a door: one rings, somebody calls, opens and comes out
  *leg_ring(q, J) {
    const S = this.S, D = S.D, I = this.g.interiors, P = this.g.player, W = D.at(q.at), v = W.dv; let go = 0, t = 0; const F = v.F, d0 = v.doors[0], dc = (d0.x0 + d0.x1) / 2, at = (z) => [F.wx(dc, z), F.wz(dc, z)], O = at(0), zA = max(1.15, hypot(v.approach.x - O[0], v.approach.z - O[1]));
    this.door = v; if (q.goods && !q.take && !J.has) { J.has = q.goods; this.load.set(q.goods); }
    while (!go) { const d = hypot(v.approach.x - P.pos.x, v.approach.z - P.pos.z); if (d < 38 && abs(P.pos.y - W.y) < 12) I.ensure(v); this.aim(W, q.text, d, this.state(J)); if (d < 1.9 && abs(P.pos.y - W.y) < 1.6 && this.foot && !S.focus && I.inside !== v) S.focus = { label: 'Ring the bell', fn: () => { go = 1; } }; yield; }
    S.ui.objective(''); this.said = ''; const door = { x: O[0], y: W.y + 1.25, z: O[1], gone: false }; this.with = door; I.ensure(v); yield* this.to(...at(zA - 0.1), 0.14, 1.6); this.load.one = 1; yield 0.25; P.script = null; P.act('reach', W.y + 1.25); yield 0.4; S.snd.sfx('bell', [O[0], W.y + 1.3, O[1]]); yield 0.6; this.load.one = 0; P.script = this.turned();
    if (q.none) { yield rnd(2, 3); P.script = null; yield 0.1; P.script = this.turned(); this.load.one = 1; yield 0.2; P.script = null; P.act('reach', W.y + 1.25); yield 0.4; S.snd.sfx('bell', [O[0], W.y + 1.3, O[1]]); yield 0.5; this.load.one = 0; yield rnd(1.6, 2.4); this.with = null; yield* this.atDoor(q, J, W, at); this.follow(q, J); return; }
    // steps behind the door
    const a = D.get(q.who); this.wear(q.who, q.look); const A = D.get(q.who); void a; const gone = () => { this.unhand({ a: A }); if (!A.gone) { A.ground = null; D.off(A); } this.shut = null; }; this.shut = gone; let ok = 0; A.ready.then(() => { ok = 1; }, () => { ok = 1; }); for (t = 0; !ok && t < 5; t += S.dt) yield; yield rnd(0.4, 1.1);
    const [ix, iz] = [v.inside.x, v.inside.z], gr = (x, z, y) => { const g = this.g.collision.groundAt(x, z, y + 0.55); return isFinite(g) && abs(g - y) < 0.6 ? g : y; }; A.clear(); A.T = null; A.place(ix, gr(ix, iz, W.y + 0.1), iz, F.yaw); A.baseY = A.y; A.ground = gr; A.take('stand', { snap: true }); A.mood = ''; A.show(true); if (q.take) this.hands(A, q.goods);
    const call = /^res/.test(q.who) ? S.co1(this.say(q.who + '_open')) : null; for (t = 0; call && t < 1.3; t += S.dt) { call.tick(S.dt); yield; } let hold = 0; const open = () => { if ((hold -= S.dt) <= 0) { hold = 0.4; I.npcDoor(v, 0); } }; I.npcDoor(v, 0);
    // (nobody stands where the door swings and somebody comes out)
    this.with = A; const back = this.to(...at(zA + 0.28), 0.08, 1.2); for (t = 0; t < 0.55; t += S.dt) { back.next(); open(); if (call && !call.done) call.tick(S.dt); yield; } let there = 0; A.go([at(-0.25), at(max(0.22, zA - 0.98))], 1.05, F.yaw, () => { there = 1; }); for (t = 0; (!there || (call && !call.done)) && t < 9; t += S.dt) { open(); if (back) back.next(); if (call && !call.done) call.tick(S.dt); this.face(A, true); yield; } P.script = this.turned(); this.face(A, true);
    const keep = (gen) => ({ open, gen }), run = function* (o) { const c = S.co1(o.gen); while (!c.done) { c.tick(S.dt); o.open(); yield; } };
    yield* run(keep(this.upTo(A, 1.02))); if (q.kai || (!J.hi && !/_got|oda|emi/.test(q.say))) { J.hi = 1; yield* run(keep(this.say(q.kai || 'kai_door'))); }
    const bad = (J.hot && J.cold > 0) || (J.soft && J.hurt > 0.55); yield* run(keep(this.pass(A, q.goods, !q.take, J))); A.mood = bad ? 'sad' : 'smile'; const id = /_/.test(q.say) ? (bad && q.hurt) || q.say : q.who + '_' + (J.hot && J.cold > 0 && JOB[q.who + '_cold'] ? 'cold' : q.say); yield* run(keep(this.say(id)));
    if (q.pay) { yield* run(keep(this.cash(A, J))); if (typeof q.pay === 'string') yield* run(keep(this.say(q.pay))); }
    // back in
    P.script = null; this.with = null; yield 0.3; this.face(A, false); let inn = 0; A.go([at(-0.3), [ix, iz]], 1.05, F.yaw + PI, () => { inn = 1; }); this.shut = null; this.goes = { A, gone, open, t: 0, inn: () => inn, v }; this.follow(q, J);
  }
  // what is next to be carried comes out of the backpack
  follow(q, J) { J.has = null; if (q.next) { J.has = q.next; J.L[J.i + 1].goods = q.next; this.load.set(q.next); this.S.snd.sfx('cloth'); } }
  // nobody is in: it is put down beside the door
  *atDoor(q, J, W, at) {
    const S = this.S, P = this.g.player; this.g.hud.note('Nobody opens.'); let go = 0; const [x, z] = at(0.34), F = W.dv.F, d0 = W.dv.doors[0], sx = F.wx((d0.x0 + d0.x1) / 2 + (d0.x1 - d0.x0) / 2 + 0.24, 0.24), sz = F.wz((d0.x0 + d0.x1) / 2 + (d0.x1 - d0.x0) / 2 + 0.24, 0.24); void x; void z;
    while (!go) { const d = this.dist(W); this.aim(W, 'Leave it by the door', d); if (d < 2 && this.foot && !S.focus) S.focus = { label: 'Put it down', fn: () => { go = 1; } }; yield; }
    S.ui.objective(''); this.said = ''; this.with = { x: sx, z: sz, gone: false }; const l = { x: sx, y: W.y, z: sz }, one = this.load.both ? 0 : 1; yield* this.to(sx, sz, 0.42, 1.6); yield 0.1; yield* this.lift(l, 1, one); this.load.set(null); J.has = null; this.piles.leave(q.goods, sx, W.y, sz, F.yaw); S.snd.sfx('thud', [sx, W.y, sz]); yield* this.lift(l, -1, one); this.with = null; P.script = null; yield 0.2;
  }
  // ---- something from a shop, at the till
  *leg_buy(q, J) {
    const S = this.S, g = this.g, I = g.interiors, P = g.player, W0 = S.D.at(q.at), v = W0.dv, C = g.shop && g.shop.checkout ? g.shop.checkout : g.checkout; let go = 0; void C;
    while (!go) {
      const inn = I.inside === v, B = I.built.get(v.id), T = inn && B && B.till, X = T ? { id: q.at + '!', x: T.x, y: T.y, z: T.z, gx: T.x, gy: T.y, gz: T.z, name: '' } : W0, d = hypot(X.x - P.pos.x, X.z - P.pos.z); this.aim(X, q.text, d); if (inn && this.foot && !S.focus && (T ? d < 2.6 : true)) S.focus = { label: q.label, fn: () => { if (q.eu && g.wardrobe.money < q.eu) g.hud.note('Not enough money.'); else go = 1; } }; yield;
    }
    S.ui.objective(''); this.said = ''; const B = I.built.get(v.id), T = B && B.till; if (T && B.nav) { const w = new Walk(g, B, T); if (w.path) { P.script = { dx: 0, dz: 0, len: 0 }; for (let t = 0; t < 7 && !w.step(S.dt, P.script); t += S.dt) yield; } this.with = { x: T.x + sin(T.yaw), z: T.z + cos(T.yaw), gone: false }; P.script = this.turned(); yield 0.5; }
    const clerk = g.people.rooms.clerk(v); P.script = null; if (q.eu) { P.act('reach', P.pos.y + 1.05); yield 0.5; g.wardrobe.spend(q.eu); S.snd.sfx('coins'); } else yield 0.6; if (clerk) clerk.giveT = 1.5; P.script = this.turned(); yield 0.8; P.script = null; P.act('reach', P.pos.y + 1.05); yield 0.55; this.load.set(q.goods); J.has = q.goods; J.hurt = 0; S.snd.sfx('paper'); S.save(); yield 0.5; this.with = null;
  }
  // ---- she walks home, one carries the bag. She goes where one has gone, at her own pace
  *leg_walk(q, J) {
    const S = this.S, D = S.D, P = this.g.player, W = D.at(q.at), v = W.dv, I = this.g.interiors; let a = D.get(q.who); if (this.left.length) this.left = this.left.filter((e) => { if (e.who !== q.who) return true; if (e.T) { e.T.who = []; a.T = null; D.close(e.at); } return false; }); if (!J.has) { J.has = q.goods; this.load.set(q.goods); }
    a = D.get(q.who); if (a.arms) a.arms.stop(); a.T = null; if (a.gone) { const f = P.facing; a.place(P.pos.x - sin(f) * 1.3, P.pos.y, P.pos.z - cos(f) * 1.3, f); a.clear(); a.take('stand', { snap: true }); a.show(true); } a.ground = (x, z, y) => { const g = this.g.collision.groundAt(x, z, y + 0.6); return isFinite(g) && abs(g - y) < 1 ? g : y; }; this.shut = () => { a.ground = null; a.path = null; if (!a.gone) a.show(false); };
    const Tr = [[P.pos.x, P.pos.z]]; let talk = null, next = 7, slow = 0, far = 0, t = 0, end = 0; q.n = q.n || 0;
    while (!end) {
      const dt = S.dt; t += dt; const l = Tr[Tr.length - 1]; if (this.foot && hypot(l[0] - P.pos.x, l[1] - P.pos.z) > 0.4) Tr.push([P.pos.x, P.pos.z]); const d = hypot(a.x - P.pos.x, a.z - P.pos.z), dW = this.dist(W);
      trail(Tr, a.x, a.z, 0.5); far = d > 6.5 ? far + dt : 0;
      if ((d < 1.5 && P.speed < 0.4) || !Tr.length) { a.path = null; if (P.speed < 0.3) a.yawT = atan2(P.pos.x - a.x, P.pos.z - a.z); this.face(a, d < 4); } else {
        // (beside the one who walks, if there is room, else in his steps)
        const near = Tr.length < 9, fx = sin(P.facing), fz = cos(P.facing), bx = P.pos.x + fz * 0.8 - fx * 0.35, bz = P.pos.z - fx * 0.8 - fz * 0.35, D2 = hypot(bx - a.x, bz - a.z), y = atan2(bx - a.x, bz - a.z); let to = Tr[min(2, Tr.length - 1)], v = 0.55 + d * 0.32; if (near && P.speed > 0.4 && D.free(a.x, a.y + 0.7, a.z, y, D2, 0.22) > D2 - 0.1) { to = [bx + fx * 0.7, bz + fz * 0.7]; v = min(P.speed, 1.35) + ((bx - a.x) * fx + (bz - a.z) * fz) * 0.7; } a.path = [to]; a.vT = min(1.5, max(0.5, v)); a.lookAt = null; }
      if (talk) { talk.tick(dt); if (talk.done) talk = null; } else if (far > 2.5 && t - slow > 14) { slow = t; talk = S.co1(this.say('oda_slow')); } else if ((next -= dt) <= 0 && d < 4.5 && q.n < 3) { q.n++; next = 16 + random() * 8; talk = S.co1(this.say('oda_walk')); }
      if (dW < 30) I.ensure(v); this.aim(W, q.text, dW, d > 9 ? 'Wait for her' : ''); if (dW < 2.6 && d < 4 && !talk && this.foot && !S.focus) S.focus = { label: 'Give her the bag', fn: () => { end = 1; } }; yield;
    }
    S.ui.objective(''); this.said = ''; a.path = null; this.face(a, true); yield* this.upTo(a); yield* this.pass(a, q.goods, true, J); yield* this.cash(a, J); yield* this.say(q.pay);
    const F = v.F, d0 = v.doors[0], dc = (d0.x0 + d0.x1) / 2, at = (z) => [F.wx(dc, z), F.wz(dc, z)], open = () => { I.npcDoor(v, 0); }; let inn = 0; P.script = null; this.with = null; this.face(a, false); a.go([at(0.95), at(-0.3), [v.inside.x, v.inside.z]], 0.95, F.yaw + PI, () => { inn = 1; }); this.shut = null; this.goes = { A: a, gone: () => { this.unhand({ a }); a.ground = null; D.off(a); }, open, t: 0, inn: () => inn, v, near: at(0) };
  }
  // ---- somebody is taken somewhere by car
  *leg_pick(q, J) {
    const S = this.S, g = this.g, T = g.traffic, e = (this.e = { at: q.at, who: q.who, look: q.look, pose: 'stand' }); let hi = 0;
    for (;;) {
      this.stand(e); const V = T.drive, d = this.dist(e.W); this.aim(e.W, q.text, d, V ? '' : 'You need a car'); if (V && !T.seq && e.a && !e.hid && d < 15 && abs(V.u) < 0.6) hi += S.dt; else hi = 0; if (hi > 0.7) break; yield;
    }
    S.ui.objective(''); this.said = ''; const a = e.a, V = T.drive; if (e.T) { e.T.who = []; } a.T = null; e.out = 1; a.lookAt = null; a.ground = (x, z, y) => { const h = g.collision.groundAt(x, z, y + 0.6); return isFinite(h) && abs(h - y) < 1 ? h : y; }; this.shut = () => { a.ground = null; a.path = null; if (S.rider === q.who) S.rider = null; if (!a.gone) a.show(false); };
    let there = 0; a.go(this.round(V, a), 1.5, undefined, () => { there = 1; }); for (let t = 0; !there && t < 16; t += S.dt) { V.u *= 0.9; if (T.drive !== V) break; yield; } if (T.drive !== V) { a.path = null; this.letGo(e); this.e = null; J.i--; return; }
    a.yawT = V.yaw + PI / 2; S.snd.sfx('shutdoor', [a.x, a.y + 1, a.z]); yield 0.35; this.letGo(e); this.e = null; a.ground = null; S.rider = this.rides = q.who; this.shut = null; yield 0.6; yield* this.say(q.who + '_hi');
  }
  // round the car to the door beside the driver
  round(V, a) { const Sx = V.S, w = Sx.hw + 0.55, z = (Sx.door[0] + Sx.door[1]) / 2 - 0.1, L = (x, q) => { const p = V.local(x, 0, q, _b); return [p.x, p.z]; }, c = cos(V.yaw), s = sin(V.yaw), dx = a.x - V.x, dz = a.z - V.z, lx = dx * c - dz * s, sd = this.seatSide(V), out = []; if (lx * sd < 0) { const f = (Sx.len ? Sx.len / 2 : 2.2) + 0.65; out.push(L(-sd * w, f), L(sd * w, f)); } out.push(L(sd * w, z)); return out; }
  seatSide(V) { return V.seatLocal().x > 0 ? -1 : 1; }
  *leg_drive(q, J) {
    const S = this.S, D = S.D, g = this.g, T = g.traffic, W = D.at(q.at), v = W.dv, X = T.crash; this.wear(q.who, q.look); S.rider = this.rides = q.who; let talk = null, next = 14, hit = 0, still = 0, n = q.n || 0, was = 0; const lines = JOB[q.who + '_talk'].steps.length;
    for (;;) {
      const dt = S.dt, V = T.drive, d = this.dist(W); if (S.rider !== q.who) S.rider = q.who; if (talk) { talk.tick(dt); if (talk.done) talk = null; } if (V && X && X.jolt > 0.3 && !was && !talk) { was = 1; hit++; J.rough = (J.rough || 0) + 1; if (hit % 2) talk = S.co1(this.say(q.who + '_rough')); } if (!(X && X.jolt > 0.05)) was = 0;
      if (!talk && V && (next -= dt) <= 0 && n < lines) { n++; q.n = n; next = 22; talk = S.co1(this.say(q.who + '_talk')); } this.aim(W, q.text, d, V ? '' : 'You need a car', 9); still = V && !T.seq && d < 13 && abs(V.u) < 0.5 ? still + dt : 0; if (still > 0.5 && !talk) break; yield;
    }
    S.ui.objective(''); this.said = ''; yield* this.say(q.who + '_bye'); const V = T.drive, a = D.get(q.who); S.rider = this.rides = null; if (V) { const L = this.round(V, { x: V.x + cos(V.yaw) * this.seatSide(V), z: V.z - sin(V.yaw) * this.seatSide(V) }), p = L[L.length - 1], y = g.collision.groundAt(p[0], p[1], V.y + 0.7); a.inCar = false; a.clear(); a.T = null; a.place(p[0], isFinite(y) ? y : V.y, p[1], V.yaw + PI / 2 * this.seatSide(V)); a.take('stand', { snap: true }); a.show(true); S.snd.sfx('shutdoor', [p[0], a.y + 1, p[1]]);
      a.ground = (x, z, y0) => { const h = g.collision.groundAt(x, z, y0 + 0.6); return isFinite(h) && abs(h - y0) < 1 ? h : y0; }; g.interiors.ensure(v); const F = v.F, d0 = v.doors[0], dc = (d0.x0 + d0.x1) / 2, at = (z) => [F.wx(dc, z), F.wz(dc, z)]; let inn = 0; const way = this.wayOut(V, a, [v.approach.x, v.approach.z]); a.go([...way, at(1), at(-0.3), [v.inside.x, v.inside.z]], 1.3, F.yaw + PI, () => { inn = 1; }); this.goes = { A: a, gone: () => { a.ground = null; D.off(a); }, open: () => { g.interiors.npcDoor(v, 0); }, t: -14, inn: () => inn, v, near: at(0) }; }
    J.hurt = (J.rough || 0) > 1 ? 1 : 0; if (!J.rough) J.tip = round(J.pay * 0.15);
  }
  wayOut(V, a, to) { const c = cos(V.yaw), s = sin(V.yaw), l = (x, z) => (x - V.x) * c - (z - V.z) * s, sd = this.seatSide(V); if (l(to[0], to[1]) * sd > 0) return []; const R = this.round(V, { x: V.x - cos(V.yaw) * sd * 3, z: V.z + sin(V.yaw) * sd * 3 }); return [R[1], R[0]]; }
  // ---- posters on the poles round about
  *leg_posters(q, J) {
    const S = this.S, P = this.g.player, hud = this.g.hud; if (!J.has) { J.has = q.goods; this.load.set(q.goods); } if (!q.P) { q.P = this.posters.poles(q.n); q.k = 0; if (!q.P.length) return; S.save(); }
    while (q.k < q.P.length) {
      const L = q.P.filter((p) => !p.up); let b = L[0], bd = 1e9; for (const p of L) { const d = hypot(p.x - P.pos.x, p.z - P.pos.z); if (d < bd) { bd = d; b = p; } } const W = { id: 'pole' + b.x + ',' + b.z, x: b.x + b.nx * 0.7, y: b.y, z: b.z + b.nz * 0.7, gx: b.x + b.nx * 0.7, gy: b.y, gz: b.z + b.nz * 0.7, name: 'A pole' };
      const M = L.filter((p) => p !== b).map((p) => ({ x: p.x, z: p.z, name: 'A pole' })); M.job = 1; if (!hud.map.goals || hud.map.goals.job) hud.map.goals = M; this.aim(W, q.text + '  ' + q.k + '/' + q.P.length, bd, '', 2.2); let go = 0; if (bd < 1.7 && abs(P.pos.y - b.y) < 1.6 && this.foot && !S.focus) S.focus = { label: 'Put one up', fn: () => { go = 1; } }; yield; if (!go && !this.hitUse) continue; this.hitUse = 0;
      this.with = { x: b.x, z: b.z, gone: false }; yield* this.to(b.x + b.nx * 0.52, b.z + b.nz * 0.52, 0.09, 1.8); yield 0.2; this.load.hid = true; P.script = null; P.act('reach', b.y + 1.42); S.snd.sfx('paper'); yield 0.55; this.posters.put(b); b.up = 1; q.k++; this.mem.up.push([b.x, b.y, b.z, b.nx, b.nz].map((n) => +n.toFixed(2))); if (this.mem.up.length > 16) this.mem.up.shift(); S.save(); yield 0.6; this.with = null; if (q.k < q.P.length) this.load.hid = false;
    }
    J.has = null; this.load.set(null); this.load.hid = false; if (hud.map.goals && hud.map.goals.job) hud.map.goals = null; S.ui.objective(''); this.said = '';
  }
  // ---- the cat
  *leg_see(q) { const S = this.S, e = (this.e = { at: q.at, who: q.who }); let go = 0; while (!go) { this.stand(e); this.aim(e.W, q.text, this.dist(e.W)); if (e.d < 5) go = 1; yield; } S.ui.objective(''); this.said = ''; yield* this.say('emi_yes'); }
  *leg_cat(q, J) {
    const S = this.S, P = this.g.player, W = S.D.at(q.at), C = this.stray; const e = this.e && this.e.at === q.at ? this.e : (this.e = { at: q.at, who: q.who }); this.stand(e); let t = 0; while (!C.a) { this.stand(e); if (this.dist(W) < 60 || t > 90) { if (!C.hide(W, q.c)) { t += 1; yield 1; continue; } break; } this.aim(W, q.text, this.dist(W)); yield; } let near = 0, go = 0; q.c = [C.a.x, C.a.y, C.a.z];
    while (!go) {
      this.stand(e); const a = C.a; if (!a) { C.hide(W); yield 0.5; continue; } const d = hypot(a.x - P.pos.x, a.z - P.pos.z), X = { id: 'catarea' + C.n, x: C.cx, y: a.y, z: C.cz, gx: C.cx, gy: a.y, gz: C.cz, name: 'Somewhere here' }; this.aim(X, q.text, hypot(C.cx - P.pos.x, C.cz - P.pos.z), d < 7 && P.speed > 2.4 ? 'Slowly' : '', 9); if (d < 5.5 && P.speed > 3) { C.run(P.pos); } near = d < 2.3 && P.speed < 1.4 ? near + S.dt : 0; if (near > 0.3 && this.foot && !S.focus) S.focus = { label: 'Crouch down', fn: () => { go = 1; } }; yield;
    }
    S.ui.objective(''); this.said = ''; const a = C.a; C.still = true; this.with = { x: a.x, z: a.z, gone: false }; P.script = this.turned(); yield 0.3; P.anim.playEmote('squat', true); yield 1.1; yield* this.say('kai_cat', true); C.come(P); yield 1.6; P.anim.stopEmote(); P.script = null; C.still = false; yield 0.8; this.with = null; void J;
  }
  *leg_home(q, J) {
    const S = this.S, P = this.g.player, W = S.D.at(q.at), C = this.stray, e = this.e && this.e.at === q.at ? this.e : (this.e = { at: q.at, who: q.who }); if (!C.a) C.beside(P); C.behind(P); let go = 0;
    while (!go) { this.stand(e); const d = this.dist(W), a = C.a, c = a ? hypot(a.x - P.pos.x, a.z - P.pos.z) : 0; if (c > 26) C.beside(P); this.aim(W, q.text, d, c > 7 ? 'He is not that fast' : ''); if (e.d < 3 && c < 6) go = 1; yield; }
    S.ui.objective(''); this.said = ''; const a = e.a; C.to(a.x + sin(a.yaw) * 0.55, a.z + cos(a.yaw) * 0.55); this.face(a, false); a.lookAt = { head: (o) => (C.a ? o.set(C.a.x, C.a.y + 0.25, C.a.z) : o.set(P.pos.x, P.pos.y + 1.45, P.pos.z)) }; e.out = 1; yield* this.upTo(a, 1.2); yield* this.say(q.say); this.face(a, true); yield* this.cash(a, J); yield* this.say(q.pay); P.script = null; e.out = 0; C.stay();
  }
  // ---- boxes from here to that door
  *leg_boxes(q, J) {
    const S = this.S, D = S.D, P = this.g.player, W = D.at(q.at), V = D.at(q.to), L = this.piles, e = this.e && this.e.at === q.at ? this.e : (this.e = { at: q.at, who: q.who }); q.k = q.k || 0; this.door = V.dv; let talk = q.now ? S.co1(this.say('saki_yes')) : null, has = !!J.has, lines = 0; q.now = 0; L.set('a', W, q.n - q.k - (has ? 1 : 0)); L.set('b', V, q.k);
    while (q.k < q.n) {
      this.stand(e); const p = has ? L.next('b', V) : L.next('a', W), X = { id: (has ? 'b' : 'a') + q.at, x: p.x, y: p.y, z: p.z, gx: p.x, gy: p.y, gz: p.z, name: has ? V.p.name : 'The boxes' }, d = hypot(p.x - P.pos.x, p.z - P.pos.z); this.aim(X, q.text + '  ' + q.k + '/' + q.n, d, '', 2.2); let go = 0; if (d < 1.75 && abs(P.pos.y - p.gy) < 1.6 && this.foot && !S.focus) S.focus = { label: has ? 'Put it down' : 'Pick up a box', fn: () => { this.hitUse = 1; } }; if (talk) { talk.tick(S.dt); if (talk.done) talk = null; } yield; go = this.hitUse; if (!go) continue; this.hitUse = 0;
      this.with = { x: p.x, z: p.z, gone: false }; const dx = P.pos.x - p.x, dz = P.pos.z - p.z, dd = max(0.05, hypot(dx, dz)); yield* this.to(p.x + dx / dd * 0.62, p.z + dz / dd * 0.62, 0.1, 1.3);
      if (!has) { yield* this.lift(p, 1); L.set('a', W, q.n - q.k - 1); this.load.set(q.goods); this.load.w = 1; J.has = q.goods; has = true; yield* this.lift(p, -1); if (!talk && e.d < 9 && lines < 4 && q.k) { lines++; talk = S.co1(this.say('saki_work')); } } else { yield* this.lift(p, 1); this.load.set(null); J.has = null; has = false; q.k++; L.set('b', V, q.k); S.snd.sfx('thud', [p.x, p.y, p.z]); yield* this.lift(p, -1); }
      this.with = null; P.script = null; S.save();
    }
    if (talk) S.voice.stop(); let go = 0; while (!go) { this.stand(e); this.aim(W, 'Back to Saki', this.dist(W)); if (e.d < 2.6 && this.foot) go = 1; yield; } S.ui.objective(''); this.said = ''; const a = e.a; yield* this.upTo(a); yield* this.say('saki_done'); yield* this.cash(a, J); yield* this.say(q.pay);
  }
  // down to a box and up again; k 1: down, -1: up
  *lift(p, k, one = 0) { const P = this.g.player, A = P.anim; P.script = this.turned(); const y = p.y - P.pos.y; const T = one ? 0.7 : 0.55; for (let t = 0; t < T; t += this.S.dt) { const u = smooth(t / T); A.stoop = { k: k > 0 ? u : 1 - u, y, one }; yield; } A.stoop = k > 0 ? { k: 1, y, one } : null; }

  // ---------------------------------------------------------------- how one gets to them
  // somebody some way ahead who is going to ask, or something that lies there
  meetOne() {
    const M = this.mem, P = this.g.player, C = []; for (const who in PEOPLE) { const p = PEOPLE[who]; if (!p.street || !this.hours(who) || this.elsewhere(who) || (M.rest[who] ?? -99) > this.now) continue; if (this.knows(who) && !(who === 'oda' && JOB.oda_again && (M.last.kinds || []).lastIndexOf('walk') < (M.last.kinds || []).length - 1)) continue; if (who === 'oda') { const v = this.fixed('oda'); if (!v || hypot(v.approach.x - P.pos.x, v.approach.z - P.pos.z) > 320 || hypot(v.approach.x - P.pos.x, v.approach.z - P.pos.z) < 60) continue; } C.push(who); }
    if ((M.last.kinds || []).slice(-3).includes('wallet') === false && this.now - ((M.tried || {}).wallet ?? -99) > 5 && random() < 0.5) C.push('wallet'); if (!C.length) return false; const who = C.sort((a, b) => ((M.tried || {})[a] ?? -99) - ((M.tried || {})[b] ?? -99))[floor(random() * min(2, C.length))]; (M.tried || (M.tried = {}))[who] = this.now;
    if (who === 'wallet') return this.drops(); let at; if (who === 'emi') { for (let i = 0; i < 6 && !at; i++) { delete M.at.emi; const v = this.fixed('emi'); at = v && this.beside(v, 'Emi’s house'); } } else at = this.spot(34, 74, 1.2); if (!at) return false; const W = this.S.D.at(at); if (who === 'emi' && hypot(W.x - P.pos.x, W.z - P.pos.z) > 160) return false; if (who === 'saki' && !this.plan('boxes', 'saki', at)) return false; if (who === 'oda' && !this.plan('walk', 'oda', at)) return false;
    this.e = { at, who, first: 1, goods: { kenta: 'roll', oda: 'shopbag', tetsu: 'parcelbig' }[who], pile: who === 'saki' ? 5 : 0, t: 0 }; return true;
  }
  // a wallet on the pavement
  drops() { const P = this.g.player, C = this.g.collision; for (let i = 0; i < 90; i++) { const y = P.facing + (random() - 0.5) * 1.8, r = rnd(14, 36), x = P.pos.x + sin(y) * r, z = P.pos.z + cos(y) * r, gy = C.groundAt(x, z, P.pos.y + 1.2); if (!isFinite(gy) || abs(gy - P.pos.y) > 1.5 || C.penetration({ x, z }, gy, 1.7, 0.4, 0.2) > 0.01 || !this.paved(x, z) || !this.open(x, gy, z)) continue; const k = makeHeld('wallet'), g = k.g; g.position.set(x, gy + 0.014, z); g.rotation.set(-PI / 2, 0, random() * 6); this.g.scene.add(g); const b = new THREE.Box3().setFromObject(g); g.position.y += gy + 0.004 - b.min.y; this.lying = { g, x, y: gy, z, t: 0 }; return true; } return false; }
  // (on the pavement, not in the road)
  // under the sky and in sight, not in somebody's room
  open(x, y, z) { const P = this.g.player.pos, C = this.g.collision, d = hypot(x - P.x, z - P.z), s = (y + 0.7 - P.y - 1.4) / d; return C.cast(x, y + 0.4, z, 0, 1, 0, 14, 0.05) > 13.9 && C.cast(P.x, P.y + 1.4, P.z, (x - P.x) / d, s, (z - P.z) / d, d, 0.05) > d - 0.3; }
  paved(x, z) {
    const L = this.g.city.blocks, B = L.find((b) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1); if (!B) return L.some((b) => b.type === 'urban' && hypot(max(b.x0 - x, 0, x - b.x1), max(b.z0 - z, 0, z - b.z1)) < 1);
    const w = B.sw; return B.type === 'urban' && (x - B.x0 < w.w - 0.4 || B.x1 - x < w.e - 0.4 || z - B.z0 < w.n - 0.4 || B.z1 - z < w.s - 0.4);
  }
  *found() {
    const S = this.S, P = this.g.player, l = this.lying; const q = this.plan('wallet', null); if (!q) { this.lose(); return; } this.with = { x: l.x, z: l.z, gone: false }; const n = 5 * round(rnd(9, 24)); if (P.anim.items.held) { P.anim.items.stowNow(); yield 0.25; } yield* this.to(l.x, l.z, 0.4, 1.6); yield 0.12; yield* this.lift(l, 1, 1); this.lose(); this.load.set('wallet'); S.snd.sfx('cloth'); yield 0.12; yield* this.lift(l, -1, 1); yield 0.3;
    const g = yield* this.ask(['Take it back · ' + this.addr(S.D.at(q.L[0].at).dv), 'Keep the money · ' + euro(n)]); this.with = null; if (g === 1) { this.load.set(null); this.g.wardrobe.earn(n); this.g.hud.toast('+ ' + n + ' €'); S.snd.sfx('coins'); (this.mem.last.kinds || (this.mem.last.kinds = [])).push('wallet'); this.next = rnd(160, 260); S.save(); return; } this.begin('wallet', null, q); this.on.has = 'wallet'; this.load.set('wallet'); this.stay = 1;
  }
  // they speak to one; one may walk on
  *asks(e) {
    const S = this.S, who = e.who, a = e.a, kind = PEOPLE[who].street, again = this.knows(who) && JOB[who + '_again'], M = this.mem; this.face(a, true); const c = S.co1(this.say(who + (again ? '_again' : '_first'), !again)); while (!c.done) { c.tick(S.dt); this.stand(e); if (e.d > 7.5) { S.voice.stop(); S.ui.sub(); e.over = 1; e.t = 0; M.rest[who] = this.now + 0.4; return; } yield; }
    yield* this.upTo(a, 1.15); const g = yield* this.ask(['Sure', 'Sorry, not now']); if (g !== 0) { this.with = null; e.over = 1; M.rest[who] = this.now + REST; this.next = rnd(120, 200); S.save(); return; }
    const q = this.plan(kind, who, e.at); if (!q) { e.over = 1; M.rest[who] = this.now + REST; return; } if (JOB[who + '_yes'] && who !== 'oda' && who !== 'saki') yield* this.say(who + '_yes', true); e.first = 0; this.begin(kind, who, q); this.stay = 1;
  }

  // ---------------------------------------------------------------- every frame, after the story
  update(dt) {
    const S = this.S, g = this.g, P = g.player, L = this.load; this.t += dt; this.posters.update(dt);
    if (!this.ok || S.D.on) { if (!this.held && (this.on || this.e || this.run)) this.hold(); if (S.D.on || S.co) L.hid = true; return; } if (this.held) this.release();
    if (this.offer) { this.offer.update(dt); if (this.offer.done) this.offer = null; } this.stray.update(dt); this.going(dt); if (this.mail && (this.mail.t -= dt) <= 0) { const m = this.mail; this.mail = null; S.friends.put(m.who, 0, m.text); }
    if (P.where === 'transit' && !this.on) return;
    const J = this.on; if (J && !this.run) { L.hid = false; this.run = S.co1(this.play(J)); }
    if (this.run) {
      if (J && J.has && !L.hid) { if (J.hot) J.age = (J.age || 0) + dt; if (J.soft) J.hurt = min(2, J.hurt + L.shook); } this.run.tick(dt); if (P.script && !S.focus && !S.ui.opts) S.focus = { label: '', fn: () => {} }; if (this.stay) { this.stay = 0; this.run = null; return; } if (this.run && this.run.done) { this.run = null; P.script = null; if (J && J.over) this.done(J); } if (J && this.on === J && this.now > J.till && !P.script) { this.cancel(); } return;
    }
    if (S.busy) return;
    // somebody who is about to ask; something on the ground
    const e = this.e; if (e) { this.stand(e); const W = e.W, d = this.dist(W); e.t += dt; if (d > 125 || (!e.over && e.t > 240 && d > 30)) { this.letGo(e); this.e = null; this.piles.away(); this.next = max(this.next, 90); if (!e.over) this.mem.rest[e.who] = this.now + 0.6; } else if (!e.over && e.a && !e.hid && e.d < 3.6 && this.foot && P.speed < 4.4 && P.where === 'out') { S.voice.load('jobs'); this.run = S.co1(this.asks(e)); } return; }
    const l = this.lying; if (l) { const d = hypot(l.x - P.pos.x, l.z - P.pos.z); l.t += dt; if (d > 70 || l.t > 300) this.lose(); else if (d < 1.5 && abs(P.pos.y - l.y) < 1.4 && this.foot && !S.focus) S.focus = { label: 'Pick up the wallet', fn: () => { this.run = S.co1(this.found()); } }; }
    // a while later there is something again
    if (J || (this.next -= dt) > 0) return; this.next = 25; if (P.car || P.where !== 'out' || g.hud.open || Object.values(S.friends.R.run).some((r) => JOB[r.id])) return; if (S.friends.walk || S.friends.R.meet) return;
    if (random() < 0.55 && this.meetOne()) { this.next = 90; return; } if (this.writes()) this.next = rnd(150, 260);
  }
  // somebody writes: those who have one's number, or have got it from somebody
  writes() {
    const M = this.mem, F = this.S.friends, L = []; for (const who in PEOPLE) { const p = PEOPLE[who]; if (!this.hours(who) || this.elsewhere(who) || (M.rest[who] ?? -99) > this.now || F.R.run[who] || !this.near(who)) continue; if (this.knows(who)) { const c = this.chat(who); if (c && !c.endsWith('_no')) L.push([who, c]); } else if (p.hi && (M.n > 0 || who === 'tetsu' || who === 'kayo') && !(who === 'goro' && !M.known.tetsu)) L.push([who, who + '_hi']); }
    if (!L.length) return false; const old = M.last.who || []; L.sort((a, b) => old.indexOf(a[0]) - old.indexOf(b[0])); const [who, c] = L[floor(random() * min(2, L.length))]; M.last.who = old.filter((q) => q !== who).concat(who); F.start(who, c, true); return true;
  }
  // the story, a race or a meeting takes over: everything of ours waits out of sight
  hold() { this.held = true; const S = this.S, L = this.load; L.hid = true; this.g.player.anim.stoop = null; if (L.on) L.on.k.g.visible = false; if (!S.co && S.goal && S.goal.job) S.setGoal(null); if (this.said && S.ui.objText === this.said) S.ui.objective(''); if (S.rider && S.rider === this.rides) S.rider = null; }
  release() { this.held = false; this.load.hid = false; if (this.rides && this.on && this.on.L[this.on.i] && this.on.L[this.on.i].t === 'drive') this.S.rider = this.rides; }
  // those who are on their way back in, and those one has left standing
  going(dt) {
    const G = this.goes, P = this.g.player.pos; if (G) { G.t += dt; const a = G.A, d = G.near ? hypot(a.x - G.near[0], a.z - G.near[1]) : 0; if (d < 1.3 && !G.inn()) G.open(); if (G.inn() || G.t > 14 || hypot(a.x - P.x, a.z - P.z) > 60) { if (G.t > 14 && this.g.people.inView(a.x, a.y + 0.9, a.z, 1) && !G.inn() && G.t < 40) return; G.gone(); if (this.door === G.v) this.door = null; this.goes = null; } }
    for (let i = this.left.length - 1; i >= 0; i--) { const e = this.left[i]; this.stand(e); if (!e.T || this.dist(e.W) > 48) { this.letGo(e); this.left.splice(i, 1); } }
  }
  // the story goes on: nobody waits any more, and what one has in the hands is gone
  clear() { if (this.on || this.e || this.run || this.goes || this.left.length) { this.g.player.script = null; if (this.goes) { this.goes.gone(); this.goes = null; } for (const e of this.left) this.letGo(e); this.left.length = 0; this.drop(); } this.next = max(this.next, 60); }
  // one line for the phone: who, what, how much
  get card() { const J = this.on; if (!J) return null; const q = J.L[J.i]; return { who: J.who, name: J.who ? this.S.contact(J.who).name : 'A wallet', text: (q && q.text) || '', pay: J.who ? euro(J.pay) : '', at: q && q.at }; }
}
void _a; void HOUR;
