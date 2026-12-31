// The bag: one key (Tab) for everything one can take out, use or change.
//
// Tab opens the wheel and lets go of the mouse: click a slice to take it, click a page's name (or
// Q / E, or scroll) for the other pages. Holding Tab, pointing and letting go picks at once. Tab
// again, Esc or a click beside it closes it. Walking goes on meanwhile; the number keys pick a slice
// directly. On a pad: B opens it, the right stick points, LB / RB turn the pages.
import { ICONS } from './icons.js';
import { SUB, total } from '../subs/defs.js';
import { WEATHER_NAMES } from '../gfx/weather.js';
import { BAG_MAX, pieceOf, foodOf, nameOf, typeOf } from '../shop/wardrobe.js';

const HOLD = 260;                       // ms the key is held before letting go of it picks what is pointed at
const C = 230, R0 = 98, R1 = 218, RI = 158;   // the wheel's centre and radii (SVG units)
const KEY = 'Tab';

export const GROUPS = [
  { id: 'items', name: 'Items' }, { id: 'drugs', name: 'Drugs' }, { id: 'misc', name: 'Bag' }, { id: 'world', name: 'World' },
];

const ICON_OF_USE = { smoke: 'smoke', gum: 'gum', pill: 'pill', bagpill: 'pill', bump: 'bump', tab: 'tab', caps: 'caps' };
const WEATHER_WORD = { clear: 'Clear', cloudy: 'Cloudy', drizzle: 'Drizzle', rain: 'Rain', storm: 'Storm', mist: 'Mist' };

// game time: a second of real time is a minute on the clock
const gameTime = (s) => (s < 1 ? 'at once' : s < 90 ? Math.max(5, Math.round(s / 5) * 5) + ' min' : Math.round(s / 30) / 2 + ' h');
const cut = (t, n) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t);
const esc = (t) => String(t).replace(/[<>"]/g, '').replace(/&/g, '&amp;');

export class Wheels {
  constructor(game) {
    this.g = game; this.open = -1; this.page = 0; this.t0 = 0; this.held = false; this.hi = -1; this.slices = []; this.zoomAcc = 0; this.pics = new Map(); this.build();
  }
  build() {
    const el = this.el = document.createElement('div'); el.id = 'wheel';
    el.innerHTML = '<div class="tabs"><button class="wgo" data-d="-1" title="Previous"><kbd>Q</kbd></button>' + GROUPS.map((q, i) => `<button class="pg" data-i="${i}">${q.name}</button>`).join('') + '<button class="wgo" data-d="1" title="Next"><kbd>E</kbd></button></div>'
      + `<div class="wring"><svg viewBox="0 0 ${C * 2} ${C * 2}" width="${C * 2}" height="${C * 2}"><circle class="hub" cx="${C}" cy="${C}" r="${R0}"></circle><g class="sl"></g></svg><div class="wc"><b></b><span></span></div></div>`;
    document.body.appendChild(el); const q = (s) => el.querySelector(s);
    this.svgG = q('.sl'); this.ring = q('.wring'); this.go = [...el.querySelectorAll('.wgo')]; this.pg = [...el.querySelectorAll('.pg')]; this.cT = q('.wc b'); this.cD = q('.wc span');
    this.pg.forEach((b, i) => b.addEventListener('click', (e) => { e.stopPropagation(); this.turn(i - this.open); }));
    for (const b of this.go) b.addEventListener('click', (e) => { e.stopPropagation(); this.turn(+b.dataset.d); });
    el.addEventListener('mousemove', (e) => { if (this.open >= 0) this.point(this.at(e)); });
    el.addEventListener('mousedown', (e) => {
      if (this.open < 0 || e.button || e.target.closest('button')) return; e.preventDefault(); const k = this.at(e); if (k >= 0) this.pick(k); else if (k === -2) this.close();
    });
  }
  get isOpen() { return this.open >= 0; }

  // the slice under the mouse, -1 for none, -2 beside the wheel
  at(e) {
    if (e.target.closest && e.target.closest('button')) return -1; const r = this.ring.getBoundingClientRect(), k = C * 2 / r.width, x = (e.clientX - r.left) * k - C, y = (e.clientY - r.top) * k - C, d = Math.hypot(x, y);
    return d > R1 + 14 ? -2 : d < R0 - 8 ? -1 : this.toward(x, y);
  }
  toward(x, y) { const n = this.slices.length; if (!n) return -1; const step = Math.PI * 2 / n; let a = Math.atan2(x, -y); if (a < 0) a += Math.PI * 2; return Math.floor((a + step / 2) / step) % n; }
  point(k) { if (k < 0) k = -1; if (k !== this.hi) { this.hi = k; this.highlight(); } }

  // ------------------------------------------------------------------ per frame (before the player)
  update(dt) {
    const g = this.g, inp = g.input, T = g.rail.thumbs;
    if (!g.started || g.hud.open || !inp.enabled) { if (this.isOpen) this.close(false); this.held = false; return; }
    if (inp.pressed(KEY)) { inp.justPressed.delete(KEY); if (this.isOpen) this.close(); else { this.held = true; this.t0 = performance.now(); this.show(this.page); } }
    // held, pointed and let go: that one
    if (this.held && !inp.down(KEY)) { this.held = false; if (this.isOpen && performance.now() - this.t0 > HOLD && this.hi >= 0) { this.pick(this.hi); return; } }
    if (!this.isOpen) { inp.frozen = false; return; }
    inp.frozen = true; inp.takeLook(dt); const G = inp.gpLook; if (Math.hypot(G.x, G.y) > 0.4) this.point(this.toward(G.x, G.y));
    this.zoomAcc += inp.zoom; inp.zoom = 0; let sw = 0; if (Math.abs(this.zoomAcc) > 60) { sw = Math.sign(this.zoomAcc); this.zoomAcc = 0; }
    for (const [c, d] of [['KeyE', 1], ['KeyQ', -1], ['PageNext', 1], ['PagePrev', -1]]) if (inp.pressed(c)) { sw = d; inp.justPressed.delete(c); }
    if (sw) this.turn(sw);
    for (let k = 0; k < 10; k++) { const c = 'Digit' + ((k + 1) % 10); if (!inp.pressed(c)) continue; inp.justPressed.delete(c); if (k < this.slices.length) { this.pick(k); return; } }
    if (T.queue.length) T.update();
    // what the slices say changes with what happens (a drink finished, the phone away)
    this.refreshT = (this.refreshT || 0) - dt; if (this.refreshT <= 0) { this.refreshT = 0.25; this.render(); }
  }

  // ------------------------------------------------------------------ open, close, pick
  show(i) {
    this.open = this.page = i; this.hi = -1; this.zoomAcc = 0; const inp = this.g.input; inp.zoom = 0; inp.release(); inp.frozen = true;
    this.el.classList.add('on'); document.body.classList.add('bag'); this.render();
  }
  turn(d) { const n = GROUPS.length; this.open = this.page = (this.open + d + n * 4) % n; this.hi = -1; this.render(); }
  close(lock = true) {
    this.open = -1; this.hi = -1; this.el.classList.remove('on'); document.body.classList.remove('bag'); this.g.input.frozen = false;
    if (lock && this.g.started && !this.g.hud.open) this.g.input.requestLock();
  }
  // Esc (from the HUD's key handler): true when it closed the bag
  cancel() { if (!this.isOpen) return false; this.close(); this.held = false; return true; }
  pick(k) {
    const s = this.slices[k], g = this.g; this.held = false; if (!s) return; if (s.off) { if (s.why) g.hud.note(s.why); return; }
    this.close(false); const msg = s.act(); if (msg) g.hud.note(msg); if (!g.hud.open) g.input.requestLock();
  }

  // the little picture of something bought
  pic(it) {
    const P = this.pics.get(it.id); if (P) return P; const T = this.g.rail.thumbs, cv = T.get(it), e = T.pics.get(it.id); if (!e || !e.done) return null;
    const u = cv.toDataURL(); this.pics.set(it.id, u); if (this.pics.size > 24) this.pics.delete(this.pics.keys().next().value); return u;
  }

  // ------------------------------------------------------------------ the slices
  list(gid) {
    const g = this.g, P = g.player, A = P.anim, Gr = A.gear, I = A.items, Bd = A.board;
    const car = !!P.car, noCar = car ? P.car.cycle ? 'Not while riding.' : 'Not while driving.' : '';
    const out = [];
    const add = (o) => out.push(o);
    if (gid === 'items') {
      const H = I.held, hold = (k) => H && H.kind === k;
      add({ id: 'phone', icon: 'phone', label: 'Phone', off: car, why: noCar, text: 'Messages, map, weather', act: () => { const F = this.g.phone; if (F && !F.isOpen) F.open(); } });
      add({ id: 'smoke', icon: 'cigarette', label: Gr.smoking ? 'Put it out' : 'Cigarette', cur: Gr.smoking, off: car, why: noCar,
        text: Gr.smoking ? '' : 'Not indoors or on a train', act: () => { P.req.smoke = true; } });
      const dn = I.bag.drinks.length;
      add({ id: 'drink', icon: 'drink', label: hold('drink') ? (H.empty ? 'Empty' : H.open ? 'Sip' : 'Open it') : 'Drink',
        sub: hold('drink') ? '' : dn ? dn + ' left' : 'None left', cur: hold('drink'),
        off: car || (!hold('drink') && !dn), why: noCar || 'You have nothing to drink. Vending machines sell some.',
        text: hold('drink') ? H.def.name : dn ? I.bag.drinks[0].name : 'Vending machines sell some',
        act: () => { P.req.item = 'drink'; } });
      add({ id: 'phones', icon: 'headphones', label: I.hp.on ? 'Headphones off' : 'Headphones', cur: I.hp.on, off: car, why: noCar,
        text: '', act: () => { P.req.item = 'phones'; } });
      const out1 = H || I.look.on || (I.meal.on && I.meal.on.place === 'hand');
      add({ id: 'bag', icon: 'bag', label: out1 ? 'Put away' : 'Look in bag', off: car, why: noCar,
        text: '', act: () => { P.req.item = 'bag'; } });
    } else if (gid === 'drugs') {
      const S = I.sub, act = g.subs ? g.subs.stack.active() : [];
      S.stash.forEach((e, k) => {
        const d = SUB[e.id], a = act.find((x) => x.id === d.id), on = d.time.delay + d.time.rise * 0.3;
        add({ id: d.id, icon: ICON_OF_USE[d.use.mode] || 'pill', label: d.name, sub: e.left + ' left', off: car, why: noCar, cur: !!a,
          text: a ? `${gameTime(a.left ?? total(d))} to go` : `${on < 1 ? 'Works at once' : 'Works after ' + gameTime(on)}, lasts ${gameTime(total(d))}`,
          act: () => { S.sel = k; P.req.item = 'sub'; } });
      });
      if (!out.length) add({ id: 'none', icon: 'bag', label: 'Nothing left', off: true, why: 'You have none.', text: '' });
    } else if (gid === 'misc') {
      const on = Bd.active || Bd.want;
      add({ id: 'board', icon: 'skateboard', label: on ? 'Put board away' : 'Skateboard', cur: on, off: car, why: noCar,
        text: '', act: () => { P.boardKey(); } });
      const um = P.umbrella, UM = { auto: ['umbrellaAuto', 'When it rains', 'on'], on: ['umbrella', 'Open', 'off'], off: ['umbrellaShut', 'Closed', 'auto'] }[um];
      add({ id: 'umb', icon: UM[0], label: 'Umbrella', sub: UM[1], cur: um === 'on', off: car, why: noCar, text: '',
        act: () => { P.umbrella = UM[2];  } });
      // what was bought: food to eat wherever one is, clothes to have a look at
      const B = g.wardrobe.bag, U = g.bagUse; B.forEach((id, k) => {
        const F = foodOf(id), it = F ? F.it : pieceOf(id), on2 = U.cur && U.using === k; if (!it) return;
        const cup = F && it.by === 'cup';
        add({ id: 'b' + k, icon: F ? (cup ? 'drink' : 'food') : 'bag', it, label: on2 ? 'Put away' : F ? it.n : nameOf(it), sub: F ? (F.left < 0.99 ? Math.round(F.left * 100) + '% left' : cup ? 'Drink' : 'Eat') : typeOf(it), cur: on2, off: car, why: noCar,
          text: F ? it.txt : it.b || '', act: () => U.use(k) });
      });
      for (let k = B.length; k < BAG_MAX; k++) add({ id: 'e' + k, icon: 'bag', label: 'Empty', off: true, why: 'This place in your bag is empty.', text: 'For food and new clothes' });
    } else if (gid === 'world') {
      const T = g.tod, W = g.weather;
      const nh = (Math.floor(T.hours) + 1) % 24;
      add({ id: 'hour', icon: 'clock', label: 'Skip an hour', sub: String(nh).padStart(2, '0') + ':' + String(Math.floor((T.hours % 1) * 60)).padStart(2, '0'),
        text: 'What you took wears on too', act: () => { T.skip(1); g.hud.toast(T.label()); } });
      const nw = WEATHER_NAMES[(WEATHER_NAMES.indexOf(W.state) + 1) % WEATHER_NAMES.length];
      add({ id: 'weather', icon: 'cloud', label: 'Weather', sub: WEATHER_WORD[W.state] || W.state,
        text: 'Change to ' + (WEATHER_WORD[nw] || nw).toLowerCase(), act: () => { W.choose(nw); g.hud.toast(WEATHER_WORD[nw] || nw); } });
      add({ id: 'cam', icon: 'eye', label: P.fp ? 'Third person' : 'First person', text: '', act: () => { P.fp = !P.fp; } });
      add({ id: 'photo', icon: 'camera', label: 'Photo mode', text: 'Esc brings the screen back',
        act: () => { document.body.classList.add('photo'); } });
      add({ id: 'map', icon: 'map', label: 'Map', text: '', act: () => { g.hud.show('map'); } });
    }
    return out;
  }

  // ------------------------------------------------------------------ drawing
  render() {
    const G = GROUPS[this.open];
    if (!G) return;
    this.slices = this.list(G.id);
    const n = this.slices.length, step = Math.PI * 2 / n;
    const pt = (r, a) => `${(C + r * Math.sin(a)).toFixed(1)} ${(C - r * Math.cos(a)).toFixed(1)}`;
    const sector = (a0, a1, r0, r1) => {
      if (a1 - a0 >= Math.PI * 2 - 1e-3) return `M${C - r1} ${C}a${r1} ${r1} 0 1 0 ${r1 * 2} 0a${r1} ${r1} 0 1 0 ${-r1 * 2} 0ZM${C - r0} ${C}a${r0} ${r0} 0 1 1 ${r0 * 2} 0a${r0} ${r0} 0 1 1 ${-r0 * 2} 0Z`;
      const big = a1 - a0 > Math.PI ? 1 : 0;
      return `M${pt(r1, a0)}A${r1} ${r1} 0 ${big} 1 ${pt(r1, a1)}L${pt(r0, a1)}A${r0} ${r0} 0 ${big} 0 ${pt(r0, a0)}Z`;
    };
    let html = '';
    this.slices.forEach((s, k) => {
      const a = k * step, a0 = a - step / 2, a1 = a + step / 2;
      const ix = C + RI * Math.sin(a), iy = C - RI * Math.cos(a);
      const cls = 's' + (s.off ? ' off' : '') + (s.cur ? ' cur' : '') + (k === this.hi ? ' hi' : '');
      html += `<g class="${cls}" data-k="${k}"><path class="bg" d="${sector(a0, a1, R0, R1)}"/>`
        + (s.it && this.pic(s.it) ? `<image href="${this.pic(s.it)}" x="${(ix - 27).toFixed(1)}" y="${(iy - 62).toFixed(1)}" width="54" height="65"/>` : `<g transform="translate(${(ix - 13).toFixed(1)} ${(iy - 30).toFixed(1)}) scale(1.08)"><path class="ic" d="${ICONS[s.icon] || ICONS.pin}"/></g>`)
        + `<text class="lb" x="${ix.toFixed(1)}" y="${(iy + 16).toFixed(1)}">${esc(cut(s.label, n > 6 ? 15 : 20))}</text>`
        + (s.sub ? `<text class="sb" x="${ix.toFixed(1)}" y="${(iy + 30).toFixed(1)}">${esc(cut(s.sub, n > 6 ? 17 : 22))}</text>` : '')
        + '</g>';
    });
    if (html !== this.svgHtml) { this.svgHtml = html; this.svgG.innerHTML = html; }
    this.pg.forEach((b, i) => b.classList.toggle('on', i === this.open));
    this.center();
  }
  highlight() {
    for (const el of this.svgG.children) el.classList.toggle('hi', +el.dataset.k === this.hi);
    this.svgHtml = null;
    this.center();
  }
  center() {
    // (what is pointed at: the slice has its name, so here stands what one does not see there)
    const s = this.slices[this.hi], t = s ? s.label : '', d = s ? (s.off ? s.why : s.text) || '' : '', key = t + '|' + d;
    if (key !== this.cKey) { this.cKey = key; this.cT.textContent = t; this.cD.textContent = d; }
  }
}

