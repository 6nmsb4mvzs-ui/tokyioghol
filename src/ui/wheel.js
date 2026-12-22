// Selection wheels: one key per group of actions in place of a key per action.
//
// Hold the group's key and its wheel opens; the mouse (or the right stick) points at a slice
// and letting go of the key picks it. A quick tap does the group's quick thing (the last pick:
// the board for B, the phone for Tab...) or, for the drugs and the world, leaves the wheel open
// to click. While a wheel is open the camera stays put (the mouse moves the pointer instead),
// walking goes on, Q / E or the scroll wheel switch to the next group, the number keys pick a
// slice directly and Esc closes it.
import { ICONS } from './icons.js';
import { SUB, CATS, total } from '../subs/defs.js';
import { WEATHER_NAMES } from '../gfx/weather.js';
import { EMOTE_KEYS } from '../player/anim.js';

const HOLD = 200;                       // ms a key is held before its wheel opens (real time, so a slow frame rate does not delay it)
const C = 230, R0 = 98, R1 = 218, RI = 158;   // the wheel's centre and radii (SVG units)
const DEAD = 26, REACH = 100;           // pointer: nothing picked inside DEAD, clamped at REACH

export const GROUPS = [
  { id: 'items', key: 'Tab', cap: 'Tab', name: 'Items', jp: '持ち物', tap: 'last' },
  { id: 'drugs', key: 'KeyG', cap: 'G', name: 'Drugs', jp: 'ドラッグ', tap: 'open' },
  { id: 'misc', key: 'KeyB', cap: 'B', name: 'Misc', jp: 'その他', tap: 'last' },
  { id: 'emotes', key: 'KeyZ', cap: 'Z', name: 'Emotes', jp: 'しぐさ', tap: 'last' },
  { id: 'world', key: 'KeyT', cap: 'T', name: 'World', jp: '時間と天気', tap: 'open' },
];

const ICON_OF_USE = { smoke: 'smoke', gum: 'gum', pill: 'pill', bagpill: 'pill', bump: 'bump', tab: 'tab', caps: 'caps' };
const EMOTE = {
  wave: ['Wave', 'A wave to whoever is looking.'], dance: ['Dance', 'A few steps to whatever is playing.'],
  sit: ['Sit down', 'Sit down on the ground where you are.'], selfie: ['Selfie', 'Phone up, a smile, a photo.'],
  stretch: ['Stretch', 'Arms up, a long stretch.'], squat: ['Squat', 'Down on your heels, the way people wait for a train.'],
};
const WEATHER_WORD = { clear: 'Clear', cloudy: 'Cloudy', drizzle: 'Drizzle', rain: 'Rain', storm: 'Storm', mist: 'Mist' };

// game time: a second of real time is a minute on the clock
const gameTime = (s) => (s < 1 ? 'at once' : s < 90 ? Math.max(5, Math.round(s / 5) * 5) + ' min' : Math.round(s / 30) / 2 + ' h');
const esc = (t) => String(t).replace(/[<>"]/g, '').replace(/&/g, '&amp;');

export class Wheels {
  constructor(game) {
    this.g = game;
    this.open = -1;          // the group shown, or -1
    this.sticky = false;     // opened by a tap: stays until a click, a number, its key or Esc
    this.held = null;        // { i, code, t0, opened } the group key being held
    this.ptr = { x: 0, y: 0 };
    this.hi = -1;
    this.last = { items: 'phone', misc: 'board', emotes: 'wave' };
    this.slices = [];
    this.zoomAcc = 0;
    this.click = false;
    this.build();
    addEventListener('mousedown', (e) => { if (this.open >= 0 && e.button === 0) { this.click = true; e.preventDefault(); } }, true);
  }

  build() {
    const el = this.el = document.createElement('div');
    el.id = 'wheel';
    el.innerHTML = `<div class="wtabs">${GROUPS.map((G, i) => `<span class="wtab" data-i="${i}"><kbd>${G.cap}</kbd>${G.name}</span>`).join('')}</div>`
      + `<div class="wring"><svg viewBox="0 0 ${C * 2} ${C * 2}" width="${C * 2}" height="${C * 2}"><circle class="hub" cx="${C}" cy="${C}" r="${R0 - 5}"></circle><g class="sl"></g><path class="ptr" d="M0 -7L6 3L-6 3Z"></path></svg>`
      + '<div class="wc"><div class="t"></div><div class="j jp"></div><div class="d"></div><div class="m"></div></div></div>'
      + '<div class="whint"></div>';
    document.body.appendChild(el);
    this.tabs = [...el.querySelectorAll('.wtab')];
    this.svgG = el.querySelector('.sl');
    this.ptrEl = el.querySelector('.ptr');
    this.cT = el.querySelector('.wc .t'); this.cJ = el.querySelector('.wc .j'); this.cD = el.querySelector('.wc .d'); this.cM = el.querySelector('.wc .m');
    this.hint = el.querySelector('.whint');
  }

  get isOpen() { return this.open >= 0; }

  // ------------------------------------------------------------------ per frame (before the player)
  update(dt) {
    const g = this.g, inp = g.input;
    if (!g.started || g.hud.open || !inp.enabled) { if (this.isOpen) this.close(); this.held = null; return; }
    for (let i = 0; i < GROUPS.length; i++) {
      const code = GROUPS[i].key;
      if (!inp.pressed(code)) continue;
      inp.justPressed.delete(code);
      if (this.isOpen) {
        // the key of the open wheel closes it again (once it was left open), another one
        // switches to its group
        if (i === this.open) { if (this.sticky) this.close(); }
        else { this.setGroup(i); if (this.held) this.held.i = i; }
      } else this.held = { i, code, t0: performance.now(), opened: false };
    }
    const h = this.held;
    if (h) {
      if (inp.down(h.code)) {
        if (performance.now() - h.t0 >= HOLD && !h.opened) { h.opened = true; this.show(h.i, false); }
      } else {
        this.held = null;
        if (h.opened) { if (this.isOpen && !this.sticky) this.pick(this.hi); }
        else if (!this.isOpen) this.tap(h.i);
      }
    }
    if (!this.isOpen) { inp.frozen = false; return; }
    inp.frozen = true;
    // the pointer: the mouse's (or the stick's) movement, not the cursor
    const l = inp.takeLook(dt);
    const p = this.ptr;
    p.x += l.x * 0.9; p.y += l.y * 0.9;
    const len = Math.hypot(p.x, p.y);
    if (len > REACH) { p.x *= REACH / len; p.y *= REACH / len; }
    let hi = -1;
    if (len > DEAD && this.slices.length) {
      const n = this.slices.length, step = Math.PI * 2 / n;
      let a = Math.atan2(p.x, -p.y); if (a < 0) a += Math.PI * 2;
      hi = Math.floor((a + step / 2) / step) % n;
    }
    // the scroll wheel and Q / E: the next group
    this.zoomAcc += inp.zoom; inp.zoom = 0;
    let sw = 0;
    if (Math.abs(this.zoomAcc) > 60) { sw = Math.sign(this.zoomAcc); this.zoomAcc = 0; }
    if (inp.pressed('KeyE')) sw = 1;
    if (inp.pressed('KeyQ')) sw = -1;
    inp.justPressed.delete('KeyE'); inp.justPressed.delete('KeyQ');
    if (sw) { this.setGroup((this.open + sw + GROUPS.length) % GROUPS.length); hi = -1; }
    // the number keys: a slice straight away
    for (let k = 0; k < 10; k++) {
      const code = 'Digit' + ((k + 1) % 10);
      if (!inp.pressed(code)) continue;
      inp.justPressed.delete(code);
      if (k < this.slices.length) { this.pick(k); return; }
    }
    if (this.click) { this.click = false; if (hi >= 0) { this.pick(hi); return; } }
    if (hi !== this.hi) { this.hi = hi; this.highlight(); }
    // a small arrow on the hub's rim, pointing the way the mouse went
    const pl = Math.hypot(p.x, p.y);
    if (pl > DEAD * 0.5) {
      const ux = p.x / pl, uy = p.y / pl, r = R0 - 13;
      this.ptrEl.setAttribute('transform', `translate(${(C + ux * r).toFixed(1)} ${(C + uy * r).toFixed(1)}) rotate(${(Math.atan2(ux, -uy) * 180 / Math.PI).toFixed(1)})`);
      this.ptrEl.style.opacity = pl > DEAD ? 1 : 0.4;
    } else this.ptrEl.style.opacity = 0;
    // what the slices say changes with what happens (a drink finished, the phone away)
    this.refreshT = (this.refreshT || 0) - dt;
    if (this.refreshT <= 0) { this.refreshT = 0.3; this.render(); }
  }

  // ------------------------------------------------------------------ open, close, pick
  show(i, sticky) {
    this.open = i; this.sticky = sticky;
    this.ptr.x = this.ptr.y = 0; this.hi = -1; this.zoomAcc = 0; this.click = false;
    this.g.input.zoom = 0;
    this.el.classList.add('on');
    this.el.classList.toggle('sticky', sticky);
    this.render();
  }
  setGroup(i) {
    this.open = i; this.ptr.x = this.ptr.y = 0; this.hi = -1;
    this.render();
  }
  close() {
    this.open = -1; this.sticky = false; this.hi = -1; this.click = false;
    this.el.classList.remove('on');
    this.g.input.frozen = false;
  }
  // Esc (from the HUD's key handler): true when it closed a wheel
  cancel() { if (!this.isOpen) return false; this.close(); this.held = null; return true; }

  tap(i) {
    const G = GROUPS[i];
    if (G.tap === 'open') { this.show(i, true); return; }
    const S = this.list(G.id);
    const s = S.find((x) => x.id === this.last[G.id]) || S[0];
    this.run(G, s);
  }
  pick(k) {
    const G = GROUPS[this.open], s = this.slices[k];
    this.close();
    if (s) this.run(G, s);
  }
  run(G, s) {
    if (s.off) { if (s.why) this.g.hud.note(s.why); return; }
    if (G.id in this.last && s.repeat !== false) this.last[G.id] = s.id;
    const msg = s.act();
    if (msg) this.g.hud.note(msg);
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
      const dn = I.bag.drinks.length, fn = I.bag.food.length;
      add({ id: 'drink', icon: 'drink', label: hold('drink') ? (H.empty ? 'Empty' : H.open ? 'Sip' : 'Open it') : 'Drink',
        sub: hold('drink') ? H.def.name : dn ? dn + ' in bag' : 'none', cur: hold('drink'),
        off: car || (!hold('drink') && !dn), why: noCar || 'Nothing to drink in your bag. There is a vending machine on every other corner.',
        text: hold('drink') ? H.def.name + (H.empty ? ': empty. A bin takes it (E), or put it away.' : ': another sip.') : dn ? 'Take out ' + I.bag.drinks[0].name + '.' : '',
        act: () => { P.req.item = 'drink'; } });
      add({ id: 'food', icon: 'food', label: hold('food') ? (H.open ? 'Bite' : 'Unwrap') : 'Food',
        sub: hold('food') ? H.def.name : fn ? fn + ' in bag' : 'none', cur: hold('food'),
        off: car || (!hold('food') && !fn), why: noCar || 'No food left in your bag. Try a convenience store.',
        text: hold('food') ? H.def.name + ': another bite (standing still).' : fn ? 'Take out ' + I.bag.food[0].name + '.' : '',
        act: () => { P.req.item = 'food'; } });
      add({ id: 'phones', icon: 'headphones', label: I.hp.on ? 'Phones off' : 'Headphones', cur: I.hp.on, off: car, why: noCar,
        text: I.hp.on ? 'Take the headphones off.' : 'Headphones on: the city goes quiet behind the music.', act: () => { P.req.item = 'phones'; } });
      add({ id: 'bag', icon: 'bag', label: H ? 'Put away' : 'Look in bag', repeat: false, off: car, why: noCar,
        text: H ? 'Put what you hold back in the bag.' : 'See what is in your bag.', act: () => { P.req.item = 'bag'; } });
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
        text: on ? 'Step off and put the board on your back.' : 'Drop the board and ride (W push, Space ollie, Q X F flips, C manual).', act: () => { P.boardKey(); } });
      const um = P.umbrella;
      add({ id: 'umbAuto', icon: 'umbrellaAuto', label: 'Umbrella auto', sub: um === 'auto' ? 'current' : '', cur: um === 'auto', off: car, why: noCar,
        text: 'The umbrella opens by itself when it rains.', act: () => { P.umbrella = 'auto'; return 'Umbrella: opens when it rains.'; } });
      add({ id: 'umbOn', icon: 'umbrella', label: 'Umbrella open', sub: um === 'on' ? 'current' : '', cur: um === 'on', off: car, why: noCar,
        text: 'Keep the umbrella up, rain or not.', act: () => { P.umbrella = 'on'; return null; } });
      add({ id: 'umbOff', icon: 'umbrellaShut', label: 'Umbrella shut', sub: um === 'off' ? 'current' : '', cur: um === 'off', off: car, why: noCar,
        text: 'Leave the umbrella in the bag, even in the rain.', act: () => { P.umbrella = 'off'; return null; } });
      add({ id: 'cam', icon: 'eye', label: P.fp ? 'Third person' : 'First person', sub: 'or V',
        text: P.fp ? 'The camera back behind you.' : 'See through your own eyes.', act: () => { P.fp = !P.fp; } });
    } else if (gid === 'emotes') {
      for (const n of EMOTE_KEYS) {
        const [label, text] = EMOTE[n] || [n, ''];
        add({ id: n, icon: n in ICONS ? n : 'wave', label, text, off: car, why: noCar, act: () => P.emote(n) });
      }
    } else if (gid === 'world') {
      const T = g.tod, W = g.weather;
      const nh = (Math.floor(T.hours) + 1) % 24;
      add({ id: 'hour', icon: 'clock', label: 'Skip an hour', sub: String(nh).padStart(2, '0') + ':' + String(Math.floor((T.hours % 1) * 60)).padStart(2, '0'),
        text: 'An hour later. Whatever you took moves on an hour too.', act: () => { T.hours = (T.hours + 1) % 24; if (g.subs) g.subs.skip(60); g.hud.toast(T.label()); } });
      const nw = WEATHER_NAMES[(WEATHER_NAMES.indexOf(W.state) + 1) % WEATHER_NAMES.length];
      add({ id: 'weather', icon: 'cloud', label: 'Weather', sub: (WEATHER_WORD[W.state] || W.state) + ' → ' + (WEATHER_WORD[nw] || nw),
        text: 'Change the weather now (the settings can keep it fixed).', act: () => { W.set(nw); g.hud.toast('Weather: ' + (WEATHER_WORD[nw] || nw)); } });
      add({ id: 'photo', icon: 'camera', label: 'Photo mode', text: 'Hide everything on screen for a clean shot. Esc or T brings it back.',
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
        + `<g transform="translate(${(ix - 13).toFixed(1)} ${(iy - 30).toFixed(1)}) scale(1.08)"><path class="ic" d="${ICONS[s.icon] || ICONS.pin}"/></g>`
        + `<text class="lb" x="${ix.toFixed(1)}" y="${(iy + 16).toFixed(1)}">${esc(s.label)}</text>`
        + (s.sub ? `<text class="sb" x="${ix.toFixed(1)}" y="${(iy + 30).toFixed(1)}">${esc(s.sub)}</text>` : '')
        + (n > 1 && k < 10 ? `<text class="nb" x="${(ix + 19).toFixed(1)}" y="${(iy - 22).toFixed(1)}">${(k + 1) % 10}</text>` : '')
        + '</g>';
    });
    if (html !== this.svgHtml) { this.svgHtml = html; this.svgG.innerHTML = html; }
    this.tabs.forEach((t, i) => t.classList.toggle('on', i === this.open));
    const tapWord = G.tap === 'open' ? `tap <kbd>${G.cap}</kbd> opens this wheel` : `tap <kbd>${G.cap}</kbd>: ${esc((this.slices.find((s) => s.id === this.last[G.id]) || this.slices[0] || {}).label || '')}`;
    const how = this.sticky ? 'point and click' : 'point, let go to choose';
    const hint = `${how} · <kbd>1</kbd>–<kbd>${Math.min(n, 10) % 10}</kbd> pick · <kbd>Q</kbd> <kbd>E</kbd> or scroll: next wheel · <kbd>Esc</kbd> close · ${tapWord}`;
    if (hint !== this.hintHtml) { this.hintHtml = hint; this.hint.innerHTML = hint; }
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
    else { t = G.name; j = G.jp; d = this.slices.length ? 'Move the mouse towards a slice.' : ''; m = ''; }
    const key = t + j + d + m;
    if (key === this.cKey) return;
    this.cKey = key;
    this.cT.textContent = t; this.cJ.textContent = j; this.cD.textContent = d; this.cM.textContent = m;
    this.el.querySelector('.wc').style.setProperty('--c', s && s.col ? s.col : '');
  }
}

