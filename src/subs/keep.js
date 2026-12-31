// What the bag holds and what has been taken, over a restart of the game: the drugs, drinks and
// food in the bag, and every dose still at work with the minute it had come to. The clock is
// saved as well (main.js), so an effect lasts exactly as long as it would have without the break.
import { SUB, START_STASH, total } from './defs.js';
import { DRINKS, FOODS, drinkNamed } from '../player/itemprops.js';

const KEY = 'tokyo.bag', num = (v, a, b) => (isFinite(v) ? Math.min(b, Math.max(a, +v)) : a), r3 = (v) => Math.round(v * 1000) / 1000;

export class Keep {
  constructor(game) { this.g = game; }

  write() {
    const its = this.g.player.anim.items, sub = its.sub, st = this.g.subs.stack, H = its.held;
    const drinks = its.bag.drinks.map((d) => [d.name, d.left, d.open ? 1 : 0]), food = its.bag.food.map((f) => f.name);
    // what is in the hand comes back in the bag
    if (H && !H.empty && H.left > 0) { if (H.kind === 'drink') drinks.unshift([H.def.name, H.left, H.open ? 1 : 0]); else if (H.kind === 'food') food.unshift(H.def.name); }
    const said = {}, tol = {};
    for (const id in st.agg) said[id] = [st.agg[id].said, st.agg[id].after ? 1 : 0];
    for (const id in st.tol) tol[id] = r3(st.tol[id]);
    const o = { v: 1, drugs: sub.stash.map((e) => [e.id, e.left]), sel: sub.sel, drinks, food, on: st.list.map((I) => [I.id, r3(I.t), r3(I.dose)]), said, tol };
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* full or not allowed: nothing is kept */ }
  }

  read() {
    let o = null; try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* unreadable */ }
    if (!o || o.v !== 1) return false;
    const its = this.g.player.anim.items, sub = its.sub, st = this.g.subs.stack, L = (a) => (Array.isArray(a) ? a.filter((e) => e) : []);
    sub.stash = L(o.drugs).filter(([id, n]) => SUB[id] && SUB[id].item && n >= 1).map(([id, n]) => ({ id, left: Math.floor(num(n, 1, SUB[id].item.uses * 4)) })).filter((e, i, A) => A.findIndex((q) => q.id === e.id) === i);
    sub.sel = Math.floor(num(o.sel, 0, Math.max(0, sub.stash.length - 1)));
    its.bag.drinks = L(o.drinks).filter(([n]) => DRINKS.some((d) => d.name === n)).slice(0, 40).map(([name, left, open]) => ({ name, left: num(left, 1, drinkNamed(name).sips), open: !!open }));
    its.bag.food = L(o.food).filter((n) => FOODS.some((d) => d.name === n)).slice(0, 40).map((name) => ({ name }));
    // the doses go on where they were; their strength eases in from nothing (effects.js)
    st.list.length = 0; st.agg = {}; st.tol = {};
    for (const [id, t, dose] of L(o.on)) {
      const d = SUB[id]; if (!d || !(t >= 0) || t >= total(d) || !(dose > 0)) continue;
      st.list.push({ id, d, t, dose: num(dose, 0, d.stack.max || 1.5), w: 0, phase: 'latent' });
      if (!st.agg[id]) { const s = (o.said && o.said[id]) || []; st.agg[id] = { phase: 'latent', said: num(s[0], -1, 9), w: 0, after: !!s[1] }; }
    }
    for (const id in o.tol || {}) if (SUB[id] && o.tol[id] > 0) st.tol[id] = num(o.tol[id], 0, 50);
    return true;
  }

  // a story begun again: sober, with the usual things in the bag
  fresh() {
    const its = this.g.player.anim.items; its.stowNow(); this.g.subs.reset();
    its.sub.stash = START_STASH.map(([id, left]) => ({ id, left })); its.sub.sel = 0;
    its.bag.drinks = [{ name: 'water', left: 7, open: false }]; its.bag.food = [];
    this.write();
  }
}
