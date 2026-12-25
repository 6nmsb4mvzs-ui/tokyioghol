// What becomes of a damaged car: a workshop beats out the dents, or only makes it run again; a car
// that will not go any more is seen to where it stands. It costs money and it takes hours.
import { dropSkins } from './damage.js';

const { max, min, hypot, ceil } = Math;
const clock = (h) => { const m = Math.round(h * 60 / 5) * 5; return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const bits = (n) => { let k = 0; for (; n; n >>= 1) k += n & 1; return k; };

export class Repair {
  constructor(T) { this.T = T; this.g = T.g; this.job = null; this.L = null; }
  get shops() { return this.L || (this.L = this.g.city.venues.filter((v) => v.theme && v.theme.id === 'carworkshop' && v.approach && !v.broken)); }
  // from how far away: some stand at the street, some behind another house
  reach(v) {
    if (v.reach) return v.reach; const a = v.approach; let b = 40; for (const q of this.T.edgeInfo) { const A = q.e.a, C = q.e.b, x = C.x - A.x, z = C.z - A.z, t = min(1, max(0, ((a.x - A.x) * x + (a.z - A.z) * z) / (x * x + z * z || 1))); b = min(b, hypot(A.x + x * t - a.x, A.z + z * t - a.z)); }
    return (v.reach = max(12, b + 4));
  }
  // the workshop the car stands at
  at(V) { let r = null, bd = 1e9; for (const v of this.shops) { const a = v.approach, d = hypot(a.x - V.x, a.z - V.z); if (d < 46 && d < bd && d < this.reach(v) && Math.abs((a.y ?? V.y) - V.y) < 4) { bd = d; r = v; } } return r; }
  // dearer cars have dearer parts
  cost(V, all) {
    const D = V.dmg, k = 0.7 + 1.1 * min(1, max(0, (V.S.vmax - 45) / 45)); let n = 30 + D.e * 190 + bits(D.lamps) * 30; if (D.toe.some((t) => Math.abs(t) > 0.01)) n += 60;
    if (all) { n += bits(D.lost) * 90 + bits(D.glass) * 110; for (const h of D.hits) n += 18 + h.d * 420; } return ceil(n * k / 5) * 5;
  }
  runs(D) { return !(D.e > 0.02 || D.lamps || D.toe.some((t) => Math.abs(t) > 0.01)); }
  // what one can do here, while sitting in the car
  focus() {
    const V = this.T.drive, D = V && V.dmg; if (this.job) return { repair: 0, label: '' }; if (!V || Math.abs(V.u) > 0.6) return null; const St = this.g.story; if (St && (St.busy || St.D.on || St.co)) return null;
    // (one's own car: the whole workshop is there for it; after that the same key gets one out, until it has moved)
    if (V.own) { const b = this.been, v = b && hypot(b.x - V.x, b.z - V.z) < 4 ? null : this.at(V); if (v) return { shop: v, label: 'Into the workshop' }; return D && D.e >= 1 ? { repair: 1, label: 'Call the breakdown service' } : null; }
    if (!D || !D.n) return null; const v = this.at(V); if (v) return { repair: v, label: 'Have it repaired' }; return D.e >= 1 ? { repair: 1, label: 'Call the breakdown service' } : null;
  }
  ask(v) {
    if (!v || this.job) return null; const V = this.T.drive, D = V.dmg, W = this.g.wardrobe, L = [], fns = [], now = this.g.tod.hours; const shop = v !== 1;
    // a workshop works by day: what comes in the evening is ready in the morning
    const wait = (h) => { if (!shop) return h; let t = now < 8 ? 8 - now : 0; if (now + t + h > 20) t = 24 - now + 8; return t + h; }, add = (label, all, h, icon) => {
      const c = this.cost(V, all), t = wait(h); L.push({ label, icon, sub: `${c.toLocaleString('en-US')} €, ready at ${clock((now + t) % 24)}`, no: W.money < c ? `${c.toLocaleString('en-US')} €, you have ${Math.floor(W.money).toLocaleString('en-US')} €` : '' }); fns.push(() => this.start(V, all, c, t));
    };
    if (shop) add('Everything', true, 1.5 + min(4, D.hits.length * 0.35), 'car'); if (!this.runs(D)) add(shop ? 'Only so that it runs' : 'Make it run again', false, shop ? 0.8 : 1, 'wrench'); L.push({ label: 'Get out', icon: 'out', sub: 'Leave it as it is' }); fns.push(() => { const t = this.T.exit(); if (t) this.g.hud.note(t); });
    V.engine = V.engine && !shop; this.g.choice.ask(shop ? v.name || 'Car workshop' : 'Breakdown service', V.S.full, L, (i) => fns[i]()); return null;
  }
  // the hours a workshop needs for what has been paid for and done already
  wait(V, hours) { this.start(V, false, 0, hours); this.job.done = true; }
  start(V, all, cost, hours) { this.job = { V, all, cost, hours, t: 0, s: 0 }; V.u = V.w = V.r = 0; V.engine = false; this.g.story.ui.black(true, 0.6); }
  update(dt) {
    const J = this.job; if (!J) return; const { V } = J, g = this.g; J.t += dt; V.u = V.w = V.r = 0;
    if (!J.s && J.t > 0.75) { J.s = 1; if (J.cost) g.wardrobe.spend(J.cost); g.tod.skip(J.hours); g.lightT = 0; g.envT = 99; if (!J.done) this.mend(V, J.all); }
    if (J.s === 1 && J.t > 1.7) { J.s = 2; g.story.ui.black(false, 0.9); V.engine = !(V.dmg && V.dmg.e >= 1); this.T.sounds.push({ type: 'engineStart', x: V.x, z: V.z, S: V.S, dead: !V.engine }); }
    if (J.t > 2.2) this.job = null;
  }
  mend(V, all) { const D = V.dmg; if (!D) return; dropSkins(D); if (all) { V.dmg = null; this.T.crash.hurt.delete(V); } else { D.e = 0; D.pull = 0; D.lamps = 0; D.toe.fill(0); } }
}
