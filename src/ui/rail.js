// The menu of a rail in a shop, of the wardrobe at home and of a counter where one orders (what a
// café, a restaurant or a bar has on its card): the clothes or dishes on it as cards on a
// slightly bent row that is dragged, scrolled or stepped along, and a
// few words on the piece in the middle: name, label, price, and what one can do with it.
// The game goes on behind it; the mouse is free for the cards while it is open.
import { RAILS } from '../wear/index.js';
import { RAIL_NAME, assort, second, period } from '../shop/stock.js';
import { tag } from '../shop/resell.js';
import { BAG_MAX, money, price, pieceOf, nameOf, typeOf, aboutOf } from '../shop/wardrobe.js';
import { menuOf, isBar } from '../shop/menu.js';
import { Thumbs } from './thumbs.js';

const esc = (t) => String(t == null ? '' : t).replace(/[<>"]/g, '').replace(/&/g, '&amp;');
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const STEP = 0.158;                                // radians between two cards

export class RailMenu {
  constructor(game) {
    this.g = game; this.mode = null; this.pos = 0; this.to = 0; this.cards = []; this.all = []; this.tab = 'all'; this.drag = null; this.wheel = 0;
    this.thumbs = new Thumbs(game.rnd.r);
    const el = this.el = document.createElement('div'); el.id = 'shop';
    el.innerHTML = `<div class="sh"><div class="st"><b class="nm"></b><span class="sb"></span></div><div class="sr"><span class="bg"></span><span class="mo"></span><button class="x" title="Close">✕</button></div></div>
      <div class="tabs2"></div><div class="stage"><div class="ring"></div></div><div class="mixr"></div>
      <div class="info"><div class="in"><b></b><span class="lb"></span><span class="ab"></span></div><div class="pr"></div><div class="bt"></div></div>
      <div class="ky"><kbd>A</kbd><kbd>D</kbd> or scroll <kbd>E</kbd> choose <kbd>Q</kbd> close</div>`;
    document.body.appendChild(el);
    const $ = (q) => el.querySelector(q);
    this.keys = $('.ky').innerHTML; this.mix = $('.mixr'); this.ring = $('.ring'); this.stage = $('.stage'); this.tabs = $('.tabs2');
    $('.x').onclick = () => this.close();
    el.addEventListener('wheel', (e) => { e.preventDefault(); if (this.mode === 'host' && this.beside(e)) { this.h.zoom(e.deltaY); return; } this.wheel += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / 90; if (Math.abs(this.wheel) >= 1) { const d = Math.trunc(this.wheel); this.wheel -= d; this.step(d); } }, { passive: false });
    // (in a salon or a studio: the free space above it turns what one looks at)
    el.addEventListener('pointerdown', (e) => { if (this.mode === 'host' && !e.button && this.beside(e)) { this.held = true; this.h.down(e); e.preventDefault(); } });
    addEventListener('pointermove', (e) => { if (this.mode === 'host' && this.isOpen && this.h.move) this.h.move(e, this.held); }); addEventListener('pointerup', (e) => { if (this.held) { this.held = false; if (this.mode === 'host') this.h.up(e); } });
    // drag the row
    this.stage.addEventListener('pointerdown', (e) => { if (e.button) return; const c = e.target.closest('.card'); this.drag = { x: e.clientX, pos: this.pos, moved: false, card: c }; });
    addEventListener('pointermove', (e) => {
      if (!this.isOpen) return;
      const D = this.drag; if (!D) return; const dx = e.clientX - D.x; if (Math.abs(dx) > 5) D.moved = true; if (D.moved) { this.pos = clamp(D.pos - dx / 165, -0.4, this.cards.length - 0.6); this.to = clamp(Math.round(this.pos), 0, this.cards.length - 1); this.info(); }
    });
    addEventListener('pointerup', () => {
      const D = this.drag; this.drag = null; if (!D || !this.isOpen || D.moved || !D.card) return;
      const i = +D.card.dataset.i; if (i === this.to) { if (this.mode !== 'host') this.act(0); } else { this.to = i; this.info(); this.tick(); }
    });
    addEventListener('keydown', (e) => {
      if (!this.isOpen) return; const k = e.code; if (this.mode === 'host' && this.h.key(k, e)) { e.preventDefault(); return; }
      if (k === 'KeyA' || k === 'ArrowLeft') this.step(-1); else if (k === 'KeyD' || k === 'ArrowRight') this.step(1);
      else if (k === 'Home') this.step(-999); else if (k === 'End') this.step(999);
      else if (k === 'KeyQ' && !e.repeat) this.close(); else if ((k === 'KeyE' || k === 'Enter' || k === 'Space') && !e.repeat) this.act(0); else if (k === 'Tab') this.nextTab(e.shiftKey ? -1 : 1); else return;
      e.preventDefault();
    });
  }
  get isOpen() { return this.g.hud.open === 'shop'; }
  get W() { return this.g.wardrobe; }
  tick() { const p = this.g.player.pos; this.g.interiors.sounds.push({ type: 'tick', x: p.x, y: p.y + 1.4, z: p.z }); }

  // ---- opening
  openRail(v, rail) {
    const S = assort(v), l = (S.items[rail] || []).filter((it) => !second(v) || !this.W.took(v, it.id, period())); if (!l.length) return 'The rail is empty just now.';
    this.mode = 'shop'; this.v = v; this.el.querySelector('.nm').textContent = RAIL_NAME[rail]; this.el.querySelector('.sb').textContent = v.name || 'Clothes shop'; this.el.className = 'shop';
    this.all = l.map((it) => ({ it })); this.tab = 'all'; this.tabs.innerHTML = ''; this.fill(0); this.g.hud.show('shop'); return null;
  }
  openWardrobe(v, item) {
    this.away = v.F.yaw + (item && item.a || 0); this.at = item;
    this.mode = 'home'; this.v = v; this.el.querySelector('.nm').textContent = 'Your wardrobe'; this.el.querySelector('.sb').textContent = 'Everything you own'; this.el.className = 'home';
    this.tab = 'all'; this.list(); this.fill(0); this.g.hud.show('shop'); return null;
  }
  // the card of a place to eat or drink; tab: only the food, only the drinks
  openMenu(v, tab) {
    const B = this.g.interiors.built.get(v.id), e = (B && B.card) || {}, M = menuOf(v, e); if (!M.list.length) return 'The kitchen is closed just now.'; const el = this.el;
    this.mode = 'food'; this.v = v; el.querySelector('.nm').textContent = v.name || (isBar(v) ? 'The bar' : 'The menu'); el.querySelector('.sb').textContent = e.say || (isBar(v) ? 'What will it be?' : 'What would you like?'); el.className = 'food';
    this.all = M.list.map((it) => ({ it })); this.kinds = M.tabs.map((t) => t[0]); this.words = Object.fromEntries(M.tabs); this.tab = tab && this.kinds.includes(tab) ? tab : 'all'; this.foodTabs(); this.fill(0); this.g.hud.show('shop'); return null;
  }
  foodTabs() { this.tabs.innerHTML = this.kinds.length < 2 ? '' : this.kinds.map((k) => `<button class="${k === this.tab ? 'on' : ''}" data-k="${k}">${esc(this.words[k])}</button>`).join(''); for (const b of this.tabs.children) b.onclick = () => { this.tab = b.dataset.k; this.foodTabs(); this.fill(this.start()); }; }
  start() { return this.mode === 'host' ? this.h.at(this.h.items(this.tab)) : 0; }
  // the row for somebody else (shop/salon.js, shop/studio.js). h: { cls, title, sub, tabs: [[id, word]], tab, keys,
  // items(tab), at(list), card(e): { cv, name, price, tag }, pick(e): it is in the middle now, info(e): { name, lb, ab, eu, sub },
  // does(e): [[word, fn, why not]], row(el): what stands under the cards, key(code), down/move/up/zoom: the space above, left(): closed }
  openHost(h) {
    const el = this.el; this.mode = 'host'; this.h = h; this.hot = null; this.fw = ''; el.className = 'host ' + h.cls; el.querySelector('.nm').textContent = h.title; el.querySelector('.sb').textContent = h.sub; this.kinds = h.tabs.map((t) => t[0]); this.words = Object.fromEntries(h.tabs); this.tab = h.tab; this.mix.innerHTML = ''; if (h.row) h.row(this.mix); this.foodTabs(); this.fill(h.at(h.items(this.tab))); this.g.hud.show('shop');
  }
  // how much of the window's height is free above it (0..1)
  get free() { const w = innerWidth + '|' + innerHeight; if (w !== this.fw) { this.fw = w; const y = this.el.querySelector('.tabs2').getBoundingClientRect().top; this.fr = y > 20 ? clamp(y / innerHeight, 0.2, 0.8) : 0.45; this.el.style.setProperty('--low', `${Math.round(innerHeight * (1 - this.fr) + 34)}px`); if (y <= 20) this.fw = ''; } return this.fr; }
  beside(e) { return !e.target.closest('.sh > *, .tabs2 button, .stage, .mixr, .info, .ky'); }
  // the tab a card belongs to
  of(e) { return this.mode === 'food' ? (e.it.drink ? 'drink' : 'food') : e.it.rail; }
  close() { if (this.isOpen) this.g.hud.show(null); }
  // what is in the wardrobe: new pieces in the backpack first, then what is worn, then the rest
  list() {
    const W = this.W, order = RAILS.map((r) => r[0]), by = (a, b) => order.indexOf(a.it.rail) - order.indexOf(b.it.rail), L = [];
    for (const id of W.bag) if (pieceOf(id)) L.push({ it: pieceOf(id), where: 'bag' });
    L.push(...Object.values(W.worn).map((id) => ({ it: pieceOf(id), where: 'on' })).sort(by), ...[...W.owned].reverse().map((id) => ({ it: pieceOf(id), where: 'in' })).sort(by));
    this.all = L; const have = order.filter((r) => L.some((e) => e.it.rail === r)); if (this.tab !== 'all' && !have.includes(this.tab)) this.tab = 'all';
    this.kinds = ['all', ...have]; this.tabs.innerHTML = this.kinds.map((k) => `<button class="${k === this.tab ? 'on' : ''}" data-k="${k}">${k === 'all' ? 'All' : esc(RAIL_NAME[k])}</button>`).join('');
    for (const b of this.tabs.children) b.onclick = () => { this.tab = b.dataset.k; this.list(); this.fill(0); };
  }
  nextTab(d) { if (this.mode === 'shop') return; const i = this.kinds.indexOf(this.tab), n = this.kinds.length; this.tab = this.kinds[(i + d + n) % n]; if (this.mode === 'food' || this.mode === 'host') this.foodTabs(); else this.list(); this.fill(this.start()); }
  fill(at) {
    if (this.mode === 'host') { this.hostCards(at); return; }
    const L = this.L = this.tab === 'all' ? this.all : this.all.filter((e) => this.of(e) === this.tab), W = this.W, sells = this.mode !== 'home', food = this.mode === 'food';
    this.ring.innerHTML = ''; this.cards = L.map((e, i) => {
      const c = document.createElement('div'); c.className = 'card'; c.dataset.i = i; c.appendChild(this.thumbs.get(e.it));
      const f = document.createElement('div'); f.className = 'cf'; f.innerHTML = sells ? `<span>${esc(food ? e.it.n : typeOf(e.it))}</span><b>${price(food ? e.it.eu : tag(this.v, e.it))}</b>` : `<span>${esc(typeOf(e.it))}</span>`; c.appendChild(f);
      const t = food ? '' : this.mode === 'shop' ? (W.has(e.it.id) ? 'Yours' : '') : e.where === 'bag' ? 'In your backpack' : e.where === 'on' ? 'Wearing' : ''; if (t) { const q = document.createElement('i'); q.textContent = t; q.className = 'tg ' + (e.where || 'own'); c.appendChild(q); }
      this.ring.appendChild(c); return c;
    });
    this.to = clamp(at, 0, Math.max(0, L.length - 1)); this.pos = this.to; this.info(); this.place();
  }
  hostCards(at) {
    const h = this.h, L = (this.L = h.items(this.tab)); this.ring.innerHTML = ''; this.cards = L.map((e, i) => {
      const q = h.card(e), c = document.createElement('div'); c.className = 'card'; c.dataset.i = i; c.appendChild(q.cv); const f = document.createElement('div'); f.className = 'cf'; f.innerHTML = `<span>${esc(q.name)}</span><b>${esc(q.price)}</b>`; c.appendChild(f);
      if (q.tag) { const t = document.createElement('i'); t.textContent = q.tag; t.className = 'tg own'; c.appendChild(t); } this.ring.appendChild(c); return c;
    });
    this.to = clamp(at, 0, Math.max(0, L.length - 1)); this.pos = this.to; this.info(); this.place();
  }
  step(d) { const n = clamp(this.to + d, 0, this.cards.length - 1); if (n === this.to) return; this.to = n; this.info(); this.tick(); }

  // ---- the words under it
  info() {
    const e = this.L && this.L[this.to], W = this.W, el = this.el, q = (s) => el.querySelector(s); q('.mo').textContent = money(W.money);
    q('.bg').innerHTML = `Backpack <em>${Array.from({ length: BAG_MAX }, (_, i) => `<s class="${i < W.bag.length ? 'f' : ''}"></s>`).join('')}</em>`;
    if (!e) { q('.in b').textContent = 'Nothing here yet'; q('.in .lb').textContent = ''; q('.in .ab').textContent = ''; q('.pr').textContent = ''; q('.bt').innerHTML = ''; this.does = []; return; }
    if (this.mode === 'host') {
      const h = this.h; if (this.hot !== e) { this.hot = e; h.pick(e); } const i = h.info(e); q('.in b').textContent = i.name; q('.in .lb').textContent = i.lb; q('.in .ab').textContent = i.ab; q('.pr').innerHTML = (i.eu ? `<b>${price(i.eu)}</b> €` : '') + (i.sub ? `<span>${esc(i.sub)}</span>` : ''); this.does = h.does(e); this.buttons(q('.bt')); return;
    }
    if (this.mode === 'food') {
      const it = e.it, W2 = this.g.checkout.order.refuse(this.v, it); q('.in b').innerHTML = `${esc(it.n)} <i lang="ja">${esc(it.jp)}</i>`; q('.in .lb').textContent = it.from; q('.in .ab').textContent = it.txt; q('.pr').innerHTML = `<b>${price(it.eu)}</b> €`; this.does = [['Order', () => this.order(it), W2]]; this.buttons(q('.bt')); return;
    }
    const it = e.it; q('.in b').textContent = nameOf(it); q('.in .lb').textContent = it.b || 'Made over by hand'; q('.in .ab').textContent = `${typeOf(it)} · ${aboutOf(it)}`;
    const eu = tag(this.v, it); q('.pr').innerHTML = eu && this.mode === 'shop' ? `<b>${price(eu)}</b> €` : '';
    this.does = this.mode === 'shop' ? [['Buy', () => this.buy(it), W.refuse(it, eu)]] : e.where === 'bag' ? [['Hang it up', () => this.hang(e)]] : e.where === 'on' ? (W.canDrop(it.id) ? [['Take it off', () => this.dress(() => W.drop(it.id), it)]] : [['Wearing', null, '']]) : [['Equip', () => this.dress(() => W.equip(it.id), it)]];
    const mine = W.bag.filter((id) => pieceOf(id)); if (this.mode === 'home' && mine.length > 1 && e.where === 'bag') this.does.push([`Hang up all ${mine.length}`, () => { for (const id of mine) W.hang(id); this.after(it.id); }]);
    this.buttons(q('.bt'));
  }
  buttons(B) {
    B.innerHTML = this.does.map(([t, f, no], i) => `<button class="${i ? '' : 'pri'}"${f && !no ? '' : ' disabled'}>${esc(t)}</button>`).join('') + (this.does[0][2] ? `<span class="no">${esc(this.does[0][2])}</span>` : '');
    [...B.querySelectorAll('button')].forEach((b, i) => { b.onclick = () => this.act(i); });
    this.cards.forEach((c, i) => c.classList.toggle('mid', i === this.to));
  }
  act(i) { const d = this.does && this.does[i]; if (!d || !d[1]) return; if (d[2]) { this.el.classList.remove('shake'); void this.el.offsetWidth; this.el.classList.add('shake'); return; } d[1](); }
  buy(it) { const t = this.g.checkout.start(this.v, it); if (t) { this.g.hud.note(t); return; } this.g.hud.show(null); }
  order(it) { const v = this.v; this.g.hud.show(null); const t = this.g.checkout.order.start(v, it); if (t) this.g.hud.note(t); }
  hang(e) { this.W.hang(e.it.id); this.g.interiors.sounds.push({ type: 'hanger', ...this.here() }); this.after(e.it.id); }
  here() { const p = this.g.player.pos; return { x: p.x, y: p.y + 1.2, z: p.z }; }
  // change: a tug at the clothes, and in the middle of it the piece is on
  dress(fn, it) {
    if (this.busy) return; const P = this.g.player; this.busy = 0.42; P.anim.playEmote('dress', true); this.g.interiors.sounds.push({ type: 'cloth', ...this.here() });
    this.then = () => { fn(); P.wear(this.W.outfit()); this.after(it.id); };
  }
  after(id) { this.list(); const L = this.tab === 'all' ? this.all : this.all.filter((e) => e.it.rail === this.tab), i = L.findIndex((e) => e.it.id === id); this.fill(i < 0 ? 0 : i); }

  // ---- drawing
  place() {
    const R = 1010; for (let i = 0; i < this.cards.length; i++) {
      const o = i - this.pos, c = this.cards[i], a = o * STEP; if (Math.abs(o) > 6.4) { if (c.style.display !== 'none') c.style.display = 'none'; continue; }
      const near = Math.max(0, 1 - Math.abs(o)), k = 0.86 + 0.2 * near, op = Math.abs(o) > 4.6 ? Math.max(0, 1 - (Math.abs(o) - 4.6) / 1.5) : 1;
      c.style.display = ''; c.style.opacity = op.toFixed(2); c.style.zIndex = String(100 - Math.round(Math.abs(o) * 10));
      c.style.transform = `translate(-50%, -50%) translate3d(${(Math.sin(a) * R + clamp(o, -1, 1) * 22).toFixed(1)}px, ${((1 - Math.cos(a)) * 330 - near * 10).toFixed(1)}px, ${((Math.cos(a) - 1) * R * 0.9).toFixed(1)}px) rotateY(${(-a * 46).toFixed(2)}deg) rotateZ(${(a * 13).toFixed(2)}deg) scale(${k.toFixed(3)})`;
    }
  }
  update(dt) {
    if (this.busy > 0) { this.busy -= dt; if (this.busy <= 0) { this.busy = 0; const f = this.then; this.then = null; if (f) f(); } }
    const on = this.isOpen, P = this.g.player; if (on !== this._on) { this._on = on; document.body.classList.toggle('shopping', on); if (on) this.enter(P); else this.leave(P); }
    if (!on) return;
    if (this.mode !== 'host') this.thumbs.update();
    // before the wardrobe the player turns round and steps clear of it, so that one sees what is on
    if (this.mode === 'home') { const d = Math.atan2(Math.sin(this.away - P.facing), Math.cos(this.away - P.facing)); P.facing += Math.max(-4 * dt, Math.min(4 * dt, d)); }
    if (!this.drag || !this.drag.moved) { const d = this.to - this.pos; this.pos += d * (1 - Math.exp(-dt * 11)); if (Math.abs(d) < 0.001) this.pos = this.to; }
    this.place();
  }
  enter(P) { this.el.querySelector('.ky').innerHTML = this.mode === 'host' ? this.h.keys : this.keys; if (this.mode === 'home') { P.view = this.vw = { yaw: this.away + 0.3, pitch: -0.06, dist: 2.7, up: 0.225, low: 0.3, fov: 70 }; P.script = this.hold = { dx: 0, dz: 0, len: 0 }; } }
  leave(P) { if (P.view && P.view === this.vw) P.view = null; if (P.script && P.script === this.hold) P.script = null; this.drag = null; this.held = false; if (this.mode === 'host') { this.ring.innerHTML = ''; this.cards = []; this.h.left(); this.mix.innerHTML = ''; } }
}
