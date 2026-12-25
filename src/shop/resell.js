// Selling one's clothes again, and what a second-hand shop asks for its own.
//
// Every piece has a price it fetches used: the price in the shop, times how well its label keeps,
// times a little of its own. Second-hand shops write their tickets by hand and do not always
// know what they have: most are about right, some far too dear, a few much too cheap. What one
// has put up for sale is looked at by somebody every now and then; each of them has a price of
// their own in mind, and buys, makes an offer, or goes on.
import { pieceOf, nameOf, money } from './wardrobe.js';
import { second, period } from './stock.js';

const { max, min, floor, round, exp, log, random } = Math;
const key = (s) => String(s || '').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
// how much of its price a label keeps
const KEEPS = { chromehearts: 0.84, rafsimons: 0.86, numbernine: 0.9, undercover: 0.76, kapital: 0.74, hystericglamour: 0.84, jnco: 0.8, abathingape: 0.7, evisu: 0.68, maisonmargiela: 0.72, christiandior: 0.8, gucci: 0.7, prada: 0.72, versace: 0.7, gianniversace: 0.8, vivienne: 0.7, viviennewestwood: 0.76, rickowens: 0.68, yohjiyamamoto: 0.72, commedesgarcons: 0.72, jeanpaulgaultier: 0.72, junyawatanabe: 0.7, helmutlang: 0.7, balenciaga: 0.56, stussy: 0.68, carhartt: 0.7, carharttwip: 0.66, drmartens: 0.6, newrock: 0.68, vondutch: 0.6, edhardy: 0.58, sp5der: 0.56, hellstar: 0.55, thegreatfrog: 0.7, vitaly: 0.5, fuct: 0.62, robertocavalli: 0.66, hoorsenbuhs: 0.74, misssixty: 0.6, fiorucci: 0.6, truereligion: 0.6, marithefrancoisgirbaud: 0.7, alphaindustries: 0.56, vintage: 0.66,
  lamoda: 0.32, disturbia: 0.38, killstar: 0.42, blackcraft: 0.38, regalrose: 0.36, koifootwear: 0.42, mingalondon: 0.4, jadedlondon: 0.44, dollskill: 0.3, funkplus: 0.38, vampirefreaks: 0.4, kreepsville666: 0.38, projectxparis: 0.36, dickies: 0.48, etnies: 0.42, osiris: 0.5, justineclenquet: 0.48 };
// Kai's own things: what they once cost him, and what somebody would give for them now
const OWNS = { camo: [18, 38], jeans: [15, 52], tank: [4, 7], belt: [12, 15], tops: [20, 17], band: [9, 22], cords: [25, 19], chain: [6, 11], neck: [8, 13], cuff: [7, 10] };
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
// a price as people write it
export const nice = (n) => (n < 12 ? max(1, round(n)) : n < 60 ? round(n) : n < 200 ? round(n / 5) * 5 : n < 1000 ? round(n / 10) * 10 : round(n / 50) * 50);
const ownOf = (it) => OWNS[it.id.replace('own-', '')];
export const isGift = (it) => it.id.startsWith('gift-');
export const paidAtStart = (it) => { const o = ownOf(it); return o ? o[0] : it.eu; };
export function market(it) { const o = ownOf(it); if (o) return o[1]; return max(2, it.eu * (KEEPS[key(it.b)] || 0.54) * (0.86 + hash('m' + it.id) * 0.28)); }
// what the shop asks: the ticket on a second-hand piece, else the price
export function tag(v, it) {
  if (!v || !second(v) || !it.eu) return it.eu; const a = hash(it.id + '|' + (v.id || v.seed) + '|' + period()), b = hash('b' + it.id + '|' + (v.seed || 0) + '|' + period()), m = market(it);
  // (nobody is that wrong about something dear)
  return nice(max(m * 0.86 - 45 - b * 30, m * (a < 0.025 ? 0.14 + b * 0.14 : a < 0.1 ? 0.32 + b * 0.26 : a < 0.68 ? 0.85 + b * 0.3 : 1.15 + b * 0.75)));
}

const WHO = ['yuuka_closet', 'tkd.archive', 'momo88', 'r_nakajima', 'second.sora', 'kou_wears', 'mild_haruka', 'oldtown_ken', 'nishi_y2k', 'ay4ka', 'denim_ojisan', 'lune.vtg', 'shiori_s', 'kabuki97', 'garage_taku', 'miu.miyu', 'souta.fit', 'closet_no9', 'ren_kobo', 'hana_thrift', 'ex.salaryman', 'pavot__', 'kei_two', 'umbrella_fumi'];
export const LIST_MAX = 12;

export class Market {
  constructor(game) { this.g = game; this.t = 0; this.onChange = null; }
  get W() { return this.g.wardrobe; }
  get now() { const T = this.g.tod; return T.day * 24 + T.hours; }
  get sale() { return this.W.sale; }
  of(id) { return this.sale.find((e) => e.id === id) || null; }
  // what it is worth to others today: the same piece again and again goes for less
  worth(it) { const d = this.W.sold[it.id], k = d === undefined ? 1 : 1 - 0.3 * max(0, 1 - (this.now - d) / 240); return market(it) * k; }
  // between what and what the likes of it go
  range(it) { const m = this.worth(it), a = nice(m * (0.8 + hash('l' + it.id) * 0.08)), b = nice(m * (1.1 + hash('h' + it.id) * 0.14)); return [a, max(b, a + 1)]; }
  // everything one has, the new ones first: { it, paid, why (not to be sold now) }
  mine() {
    const W = this.W, on = Object.values(W.worn), L = [...W.bag.filter((id) => pieceOf(id)), ...[...W.owned].reverse(), ...on];
    return L.map((id) => { const it = pieceOf(id); return { it, paid: W.paidFor(id), why: isGift(it) ? 'A gift' : on.includes(id) ? 'Wearing' : this.of(id) ? 'For sale' : '' }; }).sort((a, b) => !!a.why - !!b.why);
  }
  list(id, ask) {
    ask = max(1, min(99999, round(ask))); const e = this.of(id); if (e) { if (ask < e.ask) e.t = min(e.t, this.now + 0.05 + random() * 0.15); e.ask = ask; e.bids = e.bids.filter((b) => b.eu < ask); } else { if (this.sale.length >= LIST_MAX) return false; this.sale.unshift({ id, ask, t0: this.now, t: this.now + 0.1 + random() * 0.3, n: 0, bids: [] }); } this.W.save(); return true;
  }
  unlist(id) { const i = this.sale.findIndex((e) => e.id === id); if (i >= 0) { this.sale.splice(i, 1); this.W.save(); } }
  accept(id, i) { const e = this.of(id), b = e && e.bids[i]; if (b) this.done(e, b.eu, b.who); }
  refuse(id, i) { const e = this.of(id), b = e && e.bids[i]; if (!b) return; e.bids.splice(i, 1); if (random() < 0.3 && b.w > b.eu * 1.06) e.more = { t: this.now + 0.1 + random() * 0.4, who: b.who, w: b.w }; this.W.save(); }
  done(e, eu, who) {
    const W = this.W, it = pieceOf(e.id); this.sale.splice(this.sale.indexOf(e), 1); W.remove(e.id); W.sold[e.id] = round(this.now); W.hist.unshift({ id: e.id, eu, who, paid: W.paidFor(e.id) }); W.hist.length = min(W.hist.length, 14); delete W.paid[e.id]; W.earn(eu); this.tell('Sold for ' + money(eu), nameOf(it), it); if (this.onChange) this.onChange();
  }
  tell(a, b, it) { const p = this.g.phone; if (p && p.tell) p.tell(a, b, it); }
  // somebody looks at it
  look(e, it) {
    const W = this.worth(it), g = Math.sqrt(-2 * log(1 - random() * 0.9999)) * Math.cos(6.2832 * random()), old = (this.now - e.t0) / 24, w = W * exp(g * 0.23) * max(0.8, 1 - old * 0.03); e.n += 1 + floor(random() * 6);
    if (e.ask <= w) { if (random() < 0.85) { this.done(e, e.ask, WHO[floor(random() * WHO.length)]); return true; } } else if (e.ask <= w * 1.75 && random() < 0.55 && e.bids.length < 3) { const eu = nice(w * (0.84 + random() * 0.14)), who = WHO.filter((q) => !e.bids.some((b) => b.who === q))[floor(random() * (WHO.length - e.bids.length))]; if (eu < e.ask) this.bid(e, it, who, eu, w); }
    return false;
  }
  bid(e, it, who, eu, w) { e.bids.push({ who, eu, w: round(w), till: e.t + 7 + random() * 6 }); this.tell(who + ' offers ' + money(eu), nameOf(it) + ', yours for ' + money(e.ask), it); if (this.onChange) this.onChange(); }
  update(dt) {
    if ((this.t -= dt) > 0) return; this.t = 1; const S = this.g.story; if (S && (S.D.on || S.busy)) return; const now = this.now, W = this.W; let ch = false;
    for (const e of this.sale.slice()) {
      const it = pieceOf(e.id); if (!it || !(W.owned.includes(e.id) || W.bag.includes(e.id))) { this.unlist(e.id); ch = true; continue; }
      const n = e.bids.length; e.bids = e.bids.filter((b) => b.till > now); if (e.bids.length !== n) ch = true; if (e.more && e.more.t < now) { const m = e.more, eu = nice(m.w * 0.99); e.more = null; if (eu < e.ask) this.bid(e, it, m.who, eu, m.w); }
      // (fewer of them in the middle of the night)
      for (let k = 0; k < 60 && e.t <= now; k++) { const h = ((e.t % 24) + 24) % 24, far = now - e.t; e.t += max(0.04, -log(1 - random() * 0.999) * (0.42 + hash('p' + e.id) * 0.4)); if ((h < 7 && random() < 0.75) || (far > 24 && random() < 0.5)) continue; if (this.look(e, it)) { ch = true; break; } }
    }
    if (ch && this.onChange) this.onChange();
  }
}
