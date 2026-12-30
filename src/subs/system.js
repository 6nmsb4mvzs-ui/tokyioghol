// The substances in the game: takes the doses the player's hands report (a drag, a tablet, a
// tab...), runs the effect stack, turns its phase changes into short notes, hands the blended
// effects to the movement code, and keeps the shop counters' stock. The perception layers
// (gfx/perception.js, audio/perception.js) read the stack's output directly.
//
// Nothing of this is saved: the bag's contents and any effect are gone after a reload, which
// starts sober with the usual stash (as the drinks and food in the bag do).
import { EffectStack, PARAMS } from './effects.js';
import { SUB, SOLD } from './defs.js';

// the prices of the real things are in yen (defs.js); one pays in euros
const euros = (yen) => Math.max(1, Math.round(yen / 172.84));
// a day later nothing is left of anything; and the usual pace of the clock, hours in a second
const DAY = 24 * 60, PACE = 1 / 600;
const PHASE_WORD = { latent: 'taken', onset: 'coming on', rise: 'rising', peak: 'strong', fade: 'fading', end: 'wearing off' };

export class Substances {
  constructor(game) {
    this.g = game;
    this.stack = new EffectStack();
    this.notes = [];
    this.sold = 0;
  }
  get out() { return this.stack.out; }
  def(id) { return SUB[id] || null; }
  phaseWord(p) { return PHASE_WORD[p] || p; }

  update(dt) {
    const P = this.g.player, A = P.anim;
    // doses from the hands
    if (A.subEvents.length) {
      for (const e of A.subEvents) if (e.type === 'dose') { this.stack.dose(e.id, e.amount); const d = SUB[e.id], H = this.g.story && this.g.story.habit; if (d && H) H.dose(d.cat, d.use && d.use.mode === 'smoke' ? 0.25 : 1); }
      A.subEvents.length = 0;
    }
    // they run on the clock of the game, minute for minute, also over hours that are left out
    const T = this.g.tod, n = T.gone * 60; T.gone = 0;
    if (n > 0) this.stack.skip(n);
    if (n >= DAY) this.stack.sober();
    // (with the clock stopped in the settings they go on at its usual pace)
    this.stack.update(dt, dt * (T.speed || PACE) * 60);
    // phase notes (the hidden ones, ordinary cigarettes, say nothing)
    for (const e of this.stack.events) {
      const d = SUB[e.id], m = d && d.msgs && d.msgs[e.type];
      if (m) this.notes.push(m);
    }
    this.stack.events.length = 0;
    // movement, stamina and the camera's feel (player.js, anim.js)
    P.fx = this.stack.level > 1e-4 ? this.stack.out : null;
  }

  // sober at once (tests, a new game)
  reset() { this.stack.clear(); if (this.g.audio && this.g.audio.fx) this.g.audio.fx.reset(); }

  // a counter in a venue (interiors): what it sells, the next one in turn
  buy(kind, its) {
    const list = SOLD[kind];
    if (!list || !list.length) return null;
    const sub = its.sub;
    // the one there is least of in the bag, starting from where the last purchase left off
    let pick = null, best = Infinity;
    for (let k = 0; k < list.length; k++) {
      const id = list[(this.sold + k) % list.length], n = sub.count(id) / SUB[id].item.uses;
      if (n < best - 1e-6) { best = n; pick = id; }
    }
    const d = SUB[pick], W = this.g.wardrobe, eu = euros(d.item.price);
    if (W && W.money < eu) return `Not enough money: ${d.name} costs ${eu} €.`;
    if (!sub.give(pick)) return 'You have plenty of ' + d.name + ' already.';
    this.sold++; if (W) W.spend(eu);
    sub.sel = Math.max(0, sub.stash.findIndex((e) => e.id === pick));
    return `You buy ${d.name} (${eu} €): ${d.desc}. In your bag (hold G for the drugs wheel).`;
  }

  // for tests and the HUD: the parameters that are not neutral now
  changed() {
    const o = this.stack.out, r = {};
    for (const k in PARAMS) { const p = PARAMS[k]; if (p[0] !== 'col' && Math.abs(o[k] - p[1]) > 1e-6) r[k] = +o[k].toFixed(4); }
    return r;
  }
}
