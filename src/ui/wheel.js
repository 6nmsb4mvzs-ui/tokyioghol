// The bag: one key (Tab) for everything one can take out, use or change.
//
// Tab opens the wheel and lets go of the mouse: click a slice to take it, click the arrows beside
// it (or Q / E, or scroll) for the next or the previous page. Holding Tab, pointing and letting go
// picks at once. Tab again, Esc or a click beside it closes it. Walking goes on meanwhile; the
// number keys pick a slice directly. On a pad: B opens it, the right stick points, LB / RB turn
// the pages.
import { ICONS } from './icons.js';
import { SUB, CATS, total } from '../subs/defs.js';
import { WEATHER_NAMES } from '../gfx/weather.js';
import { BAG_MAX, pieceOf, foodOf, nameOf, typeOf, aboutOf } from '../shop/wardrobe.js';

const HOLD = 260;                       // ms the key is held before letting go of it picks what is pointed at
const C = 230, R0 = 98, R1 = 218, RI = 158;   // the wheel's centre and radii (SVG units)
const KEY = 'Tab';

export const GROUPS = [
  { id: 'items', name: 'Items', jp: '持ち物' }, { id: 'drugs', name: 'Drugs', jp: 'ドラッグ' }, { id: 'misc', name: 'Misc', jp: 'その他' }, { id: 'world', name: 'World', jp: '時間と天気' },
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
    const arrow = (d) => `<svg viewBox="0 0 24 24" width="30" height="30"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
    el.innerHTML = '<div class="whead"><b></b><i class="jp"></i><span class="dots"></span></div>'
      + `<div class="wrow"><button class="wgo" data-d="-1">${arrow(-1)}<span></span></button><div class="wring"><svg viewBox="0 0 ${C * 2} ${C * 2}" width="${C * 2}" height="${C * 2}"><circle class="hub" cx="${C}" cy="${C}" r="${R0 - 5}"></circle><g class="sl"></g></svg>`
      + `<div class="wc"><div class="t"></div><div class="j jp"></div><div class="d"></div><div class="m"></div></div></div><button class="wgo" data-d="1">${arrow(1)}<span></span></button></div>`
      + '<div class="whint"></div>';
    document.body.appendChild(el); const q = (s) => el.querySelector(s);
    this.svgG = q('.sl'); this.ring = q('.wring'); this.name = q('.whead b'); this.jp = q('.whead i'); this.dots = q('.dots'); this.go = [...el.querySelectorAll('.wgo')];
    this.cT = q('.wc .t'); this.cJ = q('.wc .j'); this.cD = q('.wc .d'); this.cM = q('.wc .m');
    q('.whint').innerHTML = 'click to choose · <kbd>Q</kbd> <kbd>E</kbd> or scroll: page · <kbd>Tab</kbd> close';
    for (const b of this.go) b.addEventListener('click', (e) => { e.stopPropagation(); this.turn(+b.dataset.d); });
    el.addEventListener('mousemove', (e) => { if (this.open >= 0) this.point(this.at(e)); });
    el.addEventListener('mousedown', (e) => {
      if (this.open < 0 || e.button || e.target.closest('.wgo')) return; e.preventDefault(); const k = this.at(e); if (k >= 0) this.pick(k); else if (k === -2) this.close();
    });
    this.dots.addEventListener('click', (e) => { const i = [...this.dots.children].indexOf(e.target); if (i >= 0) this.turn(i - this.open); });
  }
  get isOpen() { return this.open >= 0; }

  // the slice under the mouse, -1 for none, -2 beside the wheel
  at(e) {
    if (e.target.closest && e.target.closest('.wgo')) return -1; const r = this.ring.getBoundingClientRect(), k = C * 2 / r.width, x = (e.clientX - r.left) * k - C, y = (e.clientY - r.top) * k - C, d = Math.hypot(x, y);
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
    const car = !!P.car, noCar = car ? 'Not while driving.' : '';
    const out = [];
    const add = (o) => out.push(o);
    if (gid === 'items') {
      const H = I.held, hold = (k) => H && H.kind === k;
      add({ id: 'phone', icon: 'phone', label: Gr.phoneOn ? 'Phone away' : 'Phone', cur: Gr.phoneOn, off: car, why: noCar,
        text: Gr.phoneOn ? 'Back in your pocket.' : 'Take your phone out and scroll for a while.', act: () => { P.req.phone = true; } });
      add({ id: 'smoke', icon: 'cigarette', label: Gr.smoking ? 'Put it out' : 'Cigarette', cur: Gr.smoking, off: car, why: noCar,
        text: Gr.smoking ? 'Stub it out.' : 'Light a cigarette (not indoors or on a train).', act: () => { P.req.smoke = true; } });
      const dn = I.bag.drinks.length;
      add({ id: 'drink', icon: 'drink', label: hold('drink') ? (H.empty ? 'Empty' : H.open ? 'Sip' : 'Open it') : 'Drink',
        sub: hold('drink') ? H.def.name : dn ? dn + ' in bag' : 'none', cur: hold('drink'),
        off: car || (!hold('drink') && !dn), why: noCar || 'Nothing to drink in your bag. There is a vending machine on every other corner.',
        text: hold('drink') ? H.def.name + (H.empty ? ': empty. A bin takes it (E), or put it away.' : ': another sip.') : dn ? 'Take out ' + I.bag.drinks[0].name + '.' : '',
        act: () => { P.req.item = 'drink'; } });
      add({ id: 'phones', icon: 'headphones', label: I.hp.on ? 'Phones off' : 'Headphones', cur: I.hp.on, off: car, why: noCar,
        text: I.hp.on ? 'Take the headphones off.' : 'Headphones on: the city goes quiet behind the music.', act: () => { P.req.item = 'phones'; } });
      const out1 = H || I.look.on || (I.meal.on && I.meal.on.place === 'hand');
      add({ id: 'bag', icon: 'bag', label: out1 ? 'Put away' : 'Look in bag', off: car, why: noCar,
        text: out1 ? 'Put what you hold back in the bag.' : 'See what is in your bag.', act: () => { P.req.item = 'bag'; } });
    } else if (gid === 'drugs') {
      const S = I.sub, act = g.subs ? g.subs.stack.active() : [];
      S.stash.forEach((e, k) => {
        const d = SUB[e.id], cat = CATS[d.cat] || CATS.after, a = act.find((x) => x.id === d.id);
        add({ id: d.id, icon: ICON_OF_USE[d.use.mode] || 'pill', label: d.name, sub: '×' + e.left, col: cat.col, jp: d.jp !== d.name ? d.jp : '',
          off: car, why: noCar, cur: !!a,
          text: d.desc.charAt(0).toUpperCase() + d.desc.slice(1) + '.',
          meta: `${cat.name} · ${d.time.delay + d.time.rise * 0.3 < 1 ? 'comes on at once' : 'comes on in ~' + gameTime(d.time.delay + d.time.rise * 0.3)} · lasts ~${gameTime(total(d))}${a ? ' · now ' + g.subs.phaseWord(a.phase) : ''}${d.after ? ' · comedown after' : ''}`,
          act: () => { S.sel = k; P.req.item = 'sub'; } });
      });
      if (!out.length) add({ id: 'none', icon: 'bag', label: 'Nothing left', off: true, why: 'Nothing special in your bag.', text: 'Your stash is empty. Some counters sell more: clubs, bars and the odd shop.' });
    } else if (gid === 'misc') {
      const on = Bd.active || Bd.want;
      add({ id: 'board', icon: 'skateboard', label: on ? 'Board away' : 'Skateboard', cur: on, off: car, why: noCar,
        text: on ? 'Step off and put the board on your back.' : 'Drop the board and ride (W push, Space for a trick).', act: () => { P.boardKey(); } });
      const um = P.umbrella, UM = { auto: ['umbrellaAuto', 'opens in rain', 'on'], on: ['umbrella', 'up', 'off'], off: ['umbrellaShut', 'shut', 'auto'] }[um];
      add({ id: 'umb', icon: UM[0], label: 'Umbrella', sub: UM[1], cur: um === 'on', off: car, why: noCar, text: { auto: 'It opens by itself when it rains. Click to keep it up.', on: 'Up, rain or not. Click to shut it.', off: 'In the bag, even in the rain. Click for automatic.' }[um],
        act: () => { P.umbrella = UM[2]; return { auto: 'Umbrella: opens when it rains.', on: null, off: 'Umbrella: stays shut.' }[UM[2]]; } });
      add({ id: 'cam', icon: 'eye', label: P.fp ? 'Third person' : 'First person', sub: 'or V',
        text: P.fp ? 'The camera back behind you.' : 'See through your own eyes.', act: () => { P.fp = !P.fp; } });
      // what was bought: food to eat wherever one is, clothes to have a look at
      const B = g.wardrobe.bag, U = g.bagUse; B.forEach((id, k) => {
        const F = foodOf(id), it = F ? F.it : pieceOf(id), on2 = U.cur && U.using === k; if (!it) return;
        const cup = F && it.by === 'cup';
        add({ id: 'b' + k, icon: F ? (cup ? 'drink' : 'food') : 'bag', it, label: on2 ? 'Put away' : F ? it.n : nameOf(it), sub: F ? (F.left < 0.99 ? Math.round(F.left * 100) + '% left' : cup ? 'to drink' : 'to eat') : typeOf(it), cur: on2, jp: F ? it.jp : it.b, off: car, why: noCar,
          text: on2 ? 'Back into the bag.' : F ? `${cup ? 'Drink' : 'Eat'} it here: ${it.txt.charAt(0).toLowerCase() + it.txt.slice(1)}.` : 'Take it out and have a look: ' + aboutOf(it) + '.', act: () => U.use(k) });
      });
      for (let k = B.length; k < BAG_MAX; k++) add({ id: 'e' + k, icon: 'bag', label: 'Empty', sub: `place ${k + 1} of ${BAG_MAX}`, off: true, why: 'Nothing in this place of your bag. Food to take away and new clothes go here.', text: '' });
    } else if (gid === 'world') {
      const T = g.tod, W = g.weather;
      const nh = (Math.floor(T.hours) + 1) % 24;
      add({ id: 'hour', icon: 'clock', label: 'Skip an hour', sub: String(nh).padStart(2, '0') + ':' + String(Math.floor((T.hours % 1) * 60)).padStart(2, '0'),
        text: 'An hour later. Whatever you took moves on an hour too.', act: () => { T.hours = (T.hours + 1) % 24; if (g.subs) g.subs.skip(60); g.hud.toast(T.label()); } });
      const nw = WEATHER_NAMES[(WEATHER_NAMES.indexOf(W.state) + 1) % WEATHER_NAMES.length];
      add({ id: 'weather', icon: 'cloud', label: 'Weather', sub: (WEATHER_WORD[W.state] || W.state) + ' → ' + (WEATHER_WORD[nw] || nw),
        text: 'Change the weather now (the settings can keep it fixed).', act: () => { W.set(nw); g.hud.toast('Weather: ' + (WEATHER_WORD[nw] || nw)); } });
      add({ id: 'photo', icon: 'camera', label: 'Photo mode', text: 'Hide everything on screen for a clean shot. Esc brings it back.',
        act: () => { document.body.classList.add('photo'); } });
      add({ id: 'map', icon: 'map', label: 'Map', sub: 'or M', text: 'The city map: places, stations and travel.', act: () => { g.hud.show('map'); } });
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
      const a = k * step, g0 = n > 1 ? 0.012 : 0, a0 = a - step / 2 + g0 * 2, a1 = a + step / 2 - g0 * 2;
      const ix = C + RI * Math.sin(a), iy = C - RI * Math.cos(a);
      const cls = 's' + (s.off ? ' off' : '') + (s.cur ? ' cur' : '') + (k === this.hi ? ' hi' : '');
      const col = s.col ? ` style="--c:${s.col}"` : '';
      html += `<g class="${cls}" data-k="${k}"${col}><path class="bg" d="${sector(a0, a1, R0, R1)}"/>`
        + (s.col ? `<path class="band" d="${sector(a0, a1, R1 - 5, R1)}"/>` : '')
        + (s.it && this.pic(s.it) ? `<image href="${this.pic(s.it)}" x="${(ix - 27).toFixed(1)}" y="${(iy - 62).toFixed(1)}" width="54" height="65"/>` : `<g transform="translate(${(ix - 13).toFixed(1)} ${(iy - 30).toFixed(1)}) scale(1.08)"><path class="ic" d="${ICONS[s.icon] || ICONS.pin}"/></g>`)
        + `<text class="lb" x="${ix.toFixed(1)}" y="${(iy + 16).toFixed(1)}">${esc(cut(s.label, n > 6 ? 15 : 20))}</text>`
        + (s.sub ? `<text class="sb" x="${ix.toFixed(1)}" y="${(iy + 30).toFixed(1)}">${esc(cut(s.sub, n > 6 ? 17 : 22))}</text>` : '')
        + (n > 1 && k < 10 ? `<text class="nb" x="${(ix + 19).toFixed(1)}" y="${(iy - 22).toFixed(1)}">${(k + 1) % 10}</text>` : '')
        + '</g>';
    });
    if (html !== this.svgHtml) { this.svgHtml = html; this.svgG.innerHTML = html; }
    const N = GROUPS.length, nm = (d) => GROUPS[(this.open + d + N) % N].name; this.name.textContent = G.name; this.jp.textContent = G.jp;
    this.go[0].querySelector('span').textContent = nm(-1); this.go[1].querySelector('span').textContent = nm(1);
    const dots = GROUPS.map((_, i) => `<i class="${i === this.open ? 'on' : ''}"></i>`).join(''); if (dots !== this.dotsHtml) { this.dotsHtml = dots; this.dots.innerHTML = dots; }
    this.center();
  }
  highlight() {
    for (const el of this.svgG.children) el.classList.toggle('hi', +el.dataset.k === this.hi);
    this.svgHtml = null;
    this.center();
  }
  center() {
    const G = GROUPS[this.open], s = this.slices[this.hi];
    let t, j, d, m;
    if (s) { t = s.label; j = s.jp || ''; d = s.off ? s.why || '' : s.text || ''; m = s.meta || (s.sub && !s.off ? s.sub : ''); }
    else { t = G.name; j = G.jp; d = G.id === 'misc' ? `Bag: ${this.g.wardrobe.bag.length} of ${BAG_MAX}` : 'Click what you want.'; m = ''; }
    const key = t + j + d + m;
    if (key === this.cKey) return;
    this.cKey = key;
    this.cT.textContent = t; this.cJ.textContent = j; this.cD.textContent = d; this.cM.textContent = m;
    this.el.querySelector('.wc').style.setProperty('--c', s && s.col ? s.col : '');
  }
}

