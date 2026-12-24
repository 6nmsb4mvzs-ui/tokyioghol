// Using what was bought: the entries of the backpack (shop/wardrobe.js: clothes and food, three at
// most) taken out from the bag menu. Food is eaten on the spot (player/meal.js), clothes are held
// up and looked at (player/inspect.js). A thing keeps its place in the bag while it is in the hands;
// food goes back as what is left of it, or is gone when it is eaten up.
import { pieceOf, foodOf } from './wardrobe.js';

export class Bag {
  constructor(game) { this.g = game; this.cur = null; this.next = null; this.wait = 0; }
  get I() { return this.g.player.anim.items; }
  // the entry in the hands now, or -1
  get using() { return this.cur ? this.g.wardrobe.bag.indexOf(this.cur.id) : -1; }
  // from the menu: take entry i out, or put it away again; a note, or null
  use(i) {
    const W = this.g.wardrobe, id = W.bag[i], P = this.g.player, A = P.anim, I = this.I; if (!id) return null;
    if (P.car) return P.car.cycle ? 'Not while riding.' : 'Not while driving.'; if (A.board.active || A.board.want) return 'Step off the board first.'; if (P.speed > 3.2) return 'Not while running.'; if (P.inWater > 0) return null;
    if (this.cur && this.cur.id === id) { P.req.item = 'bag'; return null; }
    const F = foodOf(id), M = I.meal.on; if (M && M.place === 'table' && !M.done) return 'Finish what is on the table first.';
    if (F && P.where === 'transit' && F.it.by !== 'cup') return 'Eating on the train is frowned upon.'; if (!F && P.seat) return 'Stand up first.';
    if (I.held || I.look.on || (M && M.place === 'hand')) { P.req.item = 'bag'; this.next = id; this.wait = 4; return null; }
    return this.begin(id);
  }
  begin(id) {
    const P = this.g.player, A = P.anim, G = A.gear, I = this.I, F = foodOf(id); this.next = null; if (G.phoneOn) G.stopPhone(); if (G.smoking) G.stopSmoke(A.lastS || {}); if (A.emote && !P.seat) A.stopEmote(); A.action = null;
    if (F) { const M = I.meal.out(F.it, F.left, 1, null); this.cur = { id, M, left: M.left }; } else this.cur = { id, L: I.look.start(pieceOf(id)) };
    return null;
  }
  update(dt) {
    const I = this.I, C = this.cur, W = this.g.wardrobe;
    if (C && C.M) {
      const M = C.M; if (M.left !== C.left) { C.left = M.left; const i = W.bag.indexOf(C.id); if (i >= 0) { if (M.left <= 0) { W.bag.splice(i, 1); C.id = null; } else { C.id = `${C.id.split('@')[0]}@${(M.left / M.n).toFixed(3)}`; W.bag[i] = C.id; } W.save(); } }
      if (I.meal.on !== M) this.cur = null;
    } else if (C && I.look.on !== C.L) this.cur = null;
    if (this.next) { this.wait -= dt; if (this.wait < 0 || !W.bag.includes(this.next)) this.next = null; else if (!this.cur && !I.held && !I.busy && !I.look.on && !I.meal.on) { const t = this.begin(this.next); if (t) this.g.hud.note(t); } }
  }
}
