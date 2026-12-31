// The row one chooses from: the clothes on a rail, the wardrobe at home, what a café or a bar has,
// haircuts and tattoos. Everything stands along the bottom of the window: the groups, the cards on
// a slightly bent row that is dragged, scrolled or stepped along, and one line for the one that is
// chosen: what it is, what can be set on it, what it costs and the button. The game goes on above it.
import { RAILS } from '../wear/index.js';
import { RAIL_NAME, assort, second, period } from '../shop/stock.js';
import { tag } from '../shop/resell.js';
import { money, pieceOf, nameOf, typeOf, aboutOf } from '../shop/wardrobe.js';
import { menuOf, isBar } from '../shop/menu.js';
import { Thumbs } from './thumbs.js';

const esc = (t) => String(t == null ? '' : t).replace(/[<>"]/g, '').replace(/&/g, '&amp;');
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const GAP = 126;                                   // from card to card, px

export class RailMenu {
  constructor(game) {
    this.g = game; this.mode = null; this.pos = 0; this.to = 0; this.cards = []; this.all = []; this.tab = 'all'; this.drag = null; this.wheel = 0; this.k = 1;
    this.thumbs = new Thumbs(game.rnd.r);
    const el = this.el = document.createElement('div'); el.id = 'shop';
    el.innerHTML = `<div class="head"><b class="nm"></b><span class="mo"></span><button class="x">Leave <kbd>Q</kbd></button></div>
      <div class="tip"></div>
      <div class="dock"><div class="tabs"></div><div class="stage"><div class="ring"></div></div>
      <div class="info"><div class="in"><b></b><span></span></div><div class="mixr"></div><div class="do"><span class="pr"></span><div class="bt"></div></div></div></div>`;
    document.body.appendChild(el);
    const $ = (q) => el.querySelector(q);
    this.mix = $('.mixr'); this.hintEl = $('.tip'); this.ring = $('.ring'); this.stage = $('.stage'); this.tabs = $('.tabs');
    $('.x').onclick = () => this.close();
    el.addEventListener('wheel', (e) => { e.preventDefault(); if (this.mode === 'host' && this.beside(e)) { this.h.zoom(e.deltaY); return; } this.wheel += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / 90; if (Math.abs(this.wheel) >= 1) { const d = Math.trunc(this.wheel); this.wheel -= d; this.step(d); } }, { passive: false });
    // (in a salon or a studio: the free space above it turns what one looks at)
    el.addEventListener('pointerdown', (e) => { if (this.mode === 'host' && !e.button && this.beside(e)) { this.held = true; this.h.down(e); e.preventDefault(); } });
    addEventListener('pointermove', (e) => { if (this.mode === 'host' && this.isOpen && this.h.move) this.h.move(e, this.held); }); addEventListener('pointerup', (e) => { if (this.held) { this.held = false; if (this.mode === 'host') this.h.up(e); } });
    // drag the row
    this.stage.addEventListener('pointerdown', (e) => { if (e.button) return; const c = e.target.closest('.card'); this.drag = { x: e.clientX, pos: this.pos, moved: false, card: c }; });
    addEventListener('pointermove', (e) => {
      if (!this.isOpen) return;
      const D = this.drag; if (!D) return; const dx = e.clientX - D.x; if (Math.abs(dx) > 5) D.moved = true; if (D.moved) { this.pos = clamp(D.pos - dx / GAP / this.k, -0.4, this.cards.length - 0.6); this.to = clamp(Math.round(this.pos), 0, this.cards.length - 1); this.info(); }
    });
    addEventListener('pointerup', () => {
      const D = this.drag; this.drag = null; if (!D || !this.isOpen || D.moved || !D.card) return;
      const i = +D.card.dataset.i; if (i !== this.to) { this.to = i; this.info(); this.tick(); }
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
    const S = assort(v), l = (S.items[rail] || []).filter((it) => !second(v) || !this.W.took(v, it.id, period())); if (!l.length) return 'The rail is empty.';
    this.mode = 'shop'; this.v = v; this.name(v.name || RAIL_NAME[rail]);
    this.all = l.map((it) => ({ it })); this.tab = 'all'; this.tabs.innerHTML = ''; this.fill(0); this.g.hud.show('shop'); return null;
  }
  openWardrobe(v, item) {
    this.away = v.F.yaw + (item && item.a || 0); this.at = item;
    this.mode = 'home'; this.v = v; this.name('Wardrobe');
    this.tab = 'all'; this.list(); this.fill(0); this.g.hud.show('shop'); return null;
  }
  // the card of a place to eat or drink; tab: only the food, only the drinks
  openMenu(v, tab) {
    const B = this.g.interiors.built.get(v.id), e = (B && B.card) || {}, M = menuOf(v, e); if (!M.list.length) return 'The kitchen is closed.';
    this.mode = 'food'; this.v = v; this.name(v.name || (isBar(v) ? 'Bar' : 'Menu'));
    this.all = M.list.map((it) => ({ it })); this.kinds = M.tabs.map((t) => t[0]); this.words = Object.fromEntries(M.tabs); this.tab = tab && this.kinds.includes(tab) ? tab : 'all'; this.foodTabs(); this.fill(0); this.g.hud.show('shop'); return null;
  }
  name(t) { this.el.querySelector('.nm').textContent = t; this.el.className = ''; this.mix.innerHTML = ''; this.tip(''); }
  tip(t) { this.hintEl.textContent = t; }
  foodTabs() { this.tabs.innerHTML = this.kinds.length < 2 ? '' : this.kinds.map((k) => `<button class="${k === this.tab ? 'on' : ''}" data-k="${k}">${esc(this.words[k])}</button>`).join(''); for (const b of this.tabs.children) b.onclick = () => { this.tab = b.dataset.k; this.foodTabs(); this.fill(this.start()); }; }
  start() { return this.mode === 'host' ? this.h.at(this.h.items(this.tab)) : 0; }
  // the row for somebody else (shop/salon.js, shop/studio.js). h: { title, tabs: [[id, word]], tab,
  // items(tab), at(list), card(e): { cv, own }, pick(e): it is chosen now, info(e): { name, ab, eu },
  // does(e): [[word, fn, why not]], row(el): what stands under the cards, key(code), down/move/up/zoom: the space above, left(): closed }
  openHost(h) {
    this.mode = 'host'; this.h = h; this.hot = null; this.name(h.title); this.kinds = h.tabs.map((t) => t[0]); this.words = Object.fromEntries(h.tabs); this.tab = h.tab; if (h.row) h.row(this.mix); this.foodTabs(); this.fill(h.at(h.items(this.tab))); this.g.hud.show('shop');
  }
  // how much of the window's height is free above it (0..1)
  get free() { const y = this.isOpen ? this.el.querySelector('.dock').offsetTop : 0; return y > 40 ? clamp(y / innerHeight, 0.3, 0.9) : 0.62; }
  beside(e) { return !e.target.closest('.head .x, .dock'); }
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
    const L = this.L = this.tab === 'all' ? this.all : this.all.filter((e) => this.of(e) === this.tab), W = this.W, food = this.mode === 'food';
    this.ring.innerHTML = ''; this.cards = L.map((e, i) => {
      const c = document.createElement('div'); c.className = 'card'; c.dataset.i = i; c.appendChild(this.thumbs.get(e.it));
      if (food ? false : this.mode === 'shop' ? W.has(e.it.id) : e.where === 'on') c.classList.add('own');
      this.ring.appendChild(c); return c;
    });
    this.to = clamp(at, 0, Math.max(0, L.length - 1)); this.pos = this.to; this.info(); this.place();
  }
  hostCards(at) {
    const h = this.h, L = (this.L = h.items(this.tab)); this.ring.innerHTML = ''; this.cards = L.map((e, i) => {
      const q = h.card(e), c = document.createElement('div'); c.className = 'card' + (q.own ? ' own' : ''); c.dataset.i = i; c.appendChild(q.cv); this.ring.appendChild(c); return c;
    });
    this.to = clamp(at, 0, Math.max(0, L.length - 1)); this.pos = this.to; this.info(); this.place();
  }
  step(d) { const n = clamp(this.to + d, 0, this.cards.length - 1); if (n === this.to) return; this.to = n; this.info(); this.tick(); }

  // ---- the words under it
  info() {
    const e = this.L && this.L[this.to], W = this.W, el = this.el, q = (s) => el.querySelector(s); q('.mo').textContent = this.mode === 'home' ? '' : money(W.money);
    if (!e) { q('.in b').textContent = 'Nothing here'; q('.in span').textContent = ''; q('.pr').textContent = ''; q('.bt').innerHTML = ''; this.does = []; return; }
    if (this.mode === 'host') {
      const h = this.h; if (this.hot !== e) { this.hot = e; h.pick(e); } const i = h.info(e); q('.in b').textContent = i.name; q('.in span').textContent = i.ab; q('.pr').textContent = i.eu ? money(i.eu) : ''; this.does = h.does(e); this.buttons(q('.bt')); return;
    }
    if (this.mode === 'food') {
      const it = e.it, W2 = this.g.checkout.order.refuse(this.v, it); q('.in b').textContent = it.n; q('.in span').textContent = it.txt; q('.pr').textContent = money(it.eu); this.does = [['Order', () => this.order(it), W2]]; this.buttons(q('.bt')); return;
    }
    const it = e.it; q('.in b').textContent = nameOf(it); q('.in span').textContent = [it.b, typeOf(it), aboutOf(it).split(' · ')[0]].filter(Boolean).join(', ') + (e.where === 'bag' ? '. In your backpack' : '');
    const eu = tag(this.v, it); q('.pr').textContent = eu && this.mode === 'shop' ? money(eu) : '';
    this.does = this.mode === 'shop' ? [['Buy', () => this.buy(it), W.refuse(it, eu)]] : e.where === 'bag' ? [['Hang up', () => this.hang(e)]] : e.where === 'on' ? (W.canDrop(it.id) ? [['Take off', () => this.dress(() => W.drop(it.id), it)]] : [['Wearing', null, '']]) : [['Put on', () => this.dress(() => W.equip(it.id), it)]];
    const mine = W.bag.filter((id) => pieceOf(id)); if (this.mode === 'home' && mine.length > 1 && e.where === 'bag') this.does.push(['Hang up all', () => { for (const id of mine) W.hang(id); this.after(it.id); }]);
    this.buttons(q('.bt'));
  }
  buttons(B) {
    // (what stands in the way is written on the button itself)
    B.innerHTML = this.does.map(([t, f, no], i) => `<button class="btn${i ? '' : ' pri'}"${f && !no ? '' : ' disabled'}>${esc(no || t)}${!i && f && !no ? '<kbd>E</kbd>' : ''}</button>`).reverse().join('');
    [...B.querySelectorAll('button')].reverse().forEach((b, i) => { b.onclick = () => this.act(i); });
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
    // a short row stands in the middle and the choice moves along it; a long one moves itself and
    // starts and ends in line with the text below
    const n = this.cards.length, k = (this.k = innerHeight <= 740 ? 0.78 : 1), see = innerWidth / 2 / k / GAP + 0.6, half = (Math.min(1120, innerWidth - 60) / 2 / k - 58) / GAP, mid = n - 1 <= half * 2 ? (n - 1) / 2 : clamp(this.pos, half, n - 1 - half);
    for (let i = 0; i < n; i++) {
      const o = i - mid, c = this.cards[i]; if (Math.abs(o) > see) { if (c.style.display !== 'none') c.style.display = 'none'; continue; }
      const near = Math.max(0, 1 - Math.abs(i - this.pos)); c.style.display = ''; c.style.zIndex = near > 0.5 ? '2' : '1';
      c.style.transform = `translate(-50%, -50%) translate(${(o * GAP).toFixed(1)}px, ${(o * o * 0.5 - 4).toFixed(1)}px) rotate(${(o * 0.8).toFixed(2)}deg) scale(${(1 + 0.1 * near).toFixed(3)})`;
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
  enter(P) { if (this.mode === 'home') { P.view = this.vw = { yaw: this.away + 0.3, pitch: -0.06, dist: 2.7, up: 0.225, low: 0.3, fov: 70 }; P.script = this.hold = { dx: 0, dz: 0, len: 0 }; } }
  leave(P) { if (P.view && P.view === this.vw) P.view = null; if (P.script && P.script === this.hold) P.script = null; this.drag = null; this.held = false; if (this.mode === 'host') { this.ring.innerHTML = ''; this.cards = []; this.h.left(); this.mix.innerHTML = ''; } }
}
