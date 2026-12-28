// HUD: clock and weather, the district name, the waypoint, the effects list, the
// prompt and notes, the speedometer, the departures board, a one-line key hint that follows
// what the player is doing, and the menus (pause, map, settings, controls).
import { CATS } from '../subs/defs.js';
import { CityMap, LAYERS } from './map.js';
import { svgIcon } from './icons.js';

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t == null ? '' : t).replace(/[<>"]/g, '').replace(/&/g, '&amp;');
const WEATHER = { clear: ['Clear', 'clear'], cloudy: ['Cloudy', 'cloud'], rain: ['Rain', 'umbrella'], storm: ['Storm', 'umbrella'], mist: ['Mist', 'cloud'], drizzle: ['Drizzle', 'umbrella'], snow: ['Snow', 'snow'] };
const K = (k) => `<kbd>${k}</kbd>`;
// the hint line, by what the player is doing
const HINTS = {
  foot: `${K('P')} phone · ${K('Tab')} bag · ${K('E')} use · ${K('M')} map · ${K('V')} camera`,
  board: `${K('W')} push · ${K('Space')} trick · ${K('Tab')} bag: board away`,
  drive: `${K('W')} ${K('S')} drive, brake · ${K('A')} ${K('D')} steer · ${K('Space')} handbrake · ${K('Q')} horn · ${K('L')} lights · ${K('C')} cruise · ${K('E')} get out`,
  cycle: `${K('W')} ${K('S')} ride, brake · ${K('A')} ${K('D')} steer · ${K('Shift')} harder · ${K('Q')} bell · ${K('E')} get off`,
  scoot: `${K('W')} ${K('S')} throttle, brake · ${K('A')} ${K('D')} steer · ${K('Q')} horn · ${K('E')} get off`,
  ride: `${K('E')} get off at a stop · ${K('Tab')} bag · ${K('M')} map`,
};

export class HUD {
  constructor(game) {
    this.g = game;
    this.lastDistrict = null;
    this.open = null;
    this.map = new CityMap(this);
    this.hintsOff = localStorage.getItem('tn-hints') === 'off';
    this.wire();
  }

  renderMap(city) { this.map.bake(city); this.buildLayers(); }

  // ------------------------------------------------------------------ frame
  update(dt) {
    const g = this.g;
    const p = g.player.pos;
    const clock = g.tod.label();
    if (clock !== this.clockTxt) { this.clockTxt = clock; $('clock').textContent = clock; }
    const night = g.tod.night > 0.5;
    const w = WEATHER[g.weather.word] || ['', 'cloud'];
    const wk = g.weather.word + (night ? 'n' : '');
    if (wk !== this.wKey) { this.wKey = wk; $('weather').innerHTML = (w[1] === 'clear' ? (night ? '☾' : '☀︎') : svgIcon(w[1], 14)) + '<span>' + w[0] + '</span>'; }
    const d = g.city.districtAt(p.x, p.z);
    if (d !== this.lastDistrict) {
      this.lastDistrict = d;
      $('dname-jp').textContent = d.jp;
      $('dname-en').textContent = d.name;
      const el = $('district');
      el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    }
    if (!this.frame) this.frame = 0;
    this.frame++;
    if (this.open === 'map') {
      this.map.draw();
      this.cardT = (this.cardT || 0) - dt;
      if (this.cardT <= 0) { this.cardT = 0.5; this.map.card(); }
    }
    const fps = g.fpsText || '';
    if (fps !== this.fpsTxt) { this.fpsTxt = fps; $('fps').textContent = fps; }
    // what E would do now (doors, seats, counters, machines, cars, trains)
    const f = !this.open && g.started && !(g.checkout && g.checkout.active) ? g.story && g.story.cellar ? g.story.focus : (g.story && g.story.focus) || (g.cycles && g.cycles.focus) || (g.traffic && g.traffic.focus) || (g.transit && g.transit.focus) || (g.interiors && g.interiors.focus) || (g.street && g.street.focus) || (g.talk && g.talk.focus) : null;
    const pl = f ? f.label : '';
    if (pl !== this.promptLabel) {
      this.promptLabel = pl;
      const el = $('prompt');
      if (pl) el.innerHTML = '<kbd>E</kbd>' + esc(pl);
      el.classList.toggle('on', !!pl);
    }
    this.drawDrive(g);
    this.drawHints(g);
    this.drawWaypoint(g);
    if (this.noteT > 0) { this.noteT -= dt; if (this.noteT <= 0) $('note').classList.remove('on'); }
    this.trT = (this.trT || 0) - dt;
    if (this.trT <= 0 && g.transit) { this.trT = 0.5; this.drawTransit(); }
    this.drawSubs(dt);
  }
  // the key hint line: what the keys do right now
  drawHints(g) {
    let k = '';
    if (g.started && !this.open && !this.hintsOff && !(g.wheel && g.wheel.isOpen) && !(g.lift && g.lift.isOpen) && !(g.checkout && g.checkout.active)) {
      k = g.traffic && g.traffic.drive ? 'drive' : g.cycles && g.cycles.on ? g.cycles.on.moto ? 'scoot' : 'cycle' : g.transit && g.transit.ride ? 'ride' : g.player.anim.board.active ? 'board' : 'foot';
    }
    if (k === this.hintKey) return;
    this.hintKey = k;
    const el = $('hints');
    if (k) el.innerHTML = HINTS[k] + ` · ${K('H')} hide`;
    el.classList.toggle('on', !!k);
  }
  // the waypoint under the minimap: where and how far
  drawWaypoint(g) {
    const W = this.map.waypoint, el = $('wp');
    let html = '';
    if (W && g.started && !this.open) {
      const d = Math.hypot(W.x - g.player.pos.x, W.z - g.player.pos.z);
      if (d < 18) { this.note('You have arrived: ' + W.name + '.'); this.map.waypoint = null; }
      else html = svgIcon('pin', 13) + `<span>${esc(W.name)}</span><b>${d < 1000 ? Math.round(d / 10) * 10 + ' m' : (d / 1000).toFixed(1) + ' km'}</b>`;
    }
    if (html !== this.wpHtml) { this.wpHtml = html; el.innerHTML = html; el.classList.toggle('on', !!html); }
  }
  // the drugs taking effect (top left), and the HUD itself drifting a little under the
  // stronger ones
  drawSubs(dt) {
    const g = this.g;
    if (!g.subs) return;
    this.subT = (this.subT || 0) - dt;
    if (this.subT <= 0) {
      this.subT = 0.25;
      const st = g.subs.stack;
      let html = '';
      if (!this.open && g.started) {
        const act = st.active().filter((a) => a.w > 0.02 || a.phase === 'latent' || a.phase === 'onset').sort((a, b) => b.w - a.w);
        html = act.map((a) => {
          const c = (CATS[a.cat] || CATS.after).col;
          return `<div class="fx" style="--c:${c}"><span class="n">${esc(a.name)}</span><span class="p">${esc(g.subs.phaseWord(a.phase))}</span><b><s style="width:${Math.round(Math.min(1, a.w) * 100)}%"></s></b></div>`;
        }).join('');
      }
      if (html !== this.fxHtml) { this.fxHtml = html; $('effects').innerHTML = html; }
    }
    const o = g.subs.stack.out, k = g.subs.stack.level > 1e-4 ? Math.min(1, o.hud) : 0;
    const el = this.hudEl || (this.hudEl = $('hud'));
    if (k > 0.01) {
      const t = performance.now() / 1000;
      const x = Math.sin(t * 0.7) * 4 * k + Math.sin(t * 2.3) * 1.2 * k, y = Math.cos(t * 0.53) * 3 * k;
      const hue = Math.min(1, o.hueAmp + Math.abs(o.hue)) * 40 * Math.sin(t * 0.21) * k;
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) skewX(${(Math.sin(t * 0.37) * 1.5 * k).toFixed(2)}deg)`;
      el.style.filter = Math.abs(hue) > 0.5 ? `hue-rotate(${hue.toFixed(0)}deg)` : '';
      this.hudFx = true;
    } else if (this.hudFx) { this.hudFx = false; el.style.transform = ''; el.style.filter = ''; }
  }
  // speed, gear and what is switched on, while the player drives
  drawDrive(g) {
    const V = g.traffic && g.traffic.drive, on = !!V && !this.open && g.started && !(g.traffic.seq);
    if (on !== this.drvOn) { this.drvOn = on; $('drive').classList.toggle('on', on); document.body.classList.toggle('indrive', on); }
    if (!on) return;
    const kmh = String(Math.round(Math.abs(V.u) * 3.6));
    const gear = !V.engine ? 'OFF' : Math.abs(V.u) < 0.3 && V.hand ? 'P' : V.reverse ? 'R' : 'D' + V.gear;
    const x = [V.cruise > 0 ? 'cruise ' + Math.round(V.cruise * 3.6) : '', V.lightMode === 'on' ? 'lights on' : V.lightMode === 'off' ? 'lights off' : '', V.hand && Math.abs(V.u) > 0.3 ? 'handbrake' : ''].filter(Boolean).join(' · ');
    if (kmh !== this.drvV) { this.drvV = kmh; $('drv-v').textContent = kmh; }
    if (gear !== this.drvG) { this.drvG = gear; $('drv-g').textContent = gear; }
    if (x !== this.drvX) { this.drvX = x; $('drv-x').textContent = x; }
  }
  // the departures board of the stop or platform the player stands at, or the next stop aboard
  drawTransit() {
    const T = this.g.transit, el = $('transit');
    const tm = (s) => !isFinite(s) ? '—' : s < 20 ? 'now' : s < 60 ? '<1 min' : Math.round(s / 60) + ' min';
    const chip = (r) => `<span class="code" style="background:${esc(r.color)}">${esc(r.code)}</span>`;
    let html = '';
    if (!this.open && this.g.started) {
      const ri = T.rideInfo();
      if (ri) {
        html = `<div class="tag">${ri.at ? 'Now stopping at' : ri.end ? 'Next stop · terminus' : 'Next stop'}</div>`
          + `<div class="hd"><span class="en">${esc(ri.next)}</span><span class="jp">${esc(ri.jp)}</span></div>`
          + `<div class="rw">${chip(ri)}<span class="ds">${esc(ri.title)}</span><span class="tm${ri.at ? ' now' : ''}">${ri.at ? (ri.doors ? 'doors open' : 'departing') : tm(ri.eta)}</span></div>`;
      } else {
        const si = T.stopInfo(this.g.player.pos);
        if (si && si.rows.length) {
          html = `<div class="tag">${si.bus ? 'Bus stop' : si.tram ? 'Tram stop' : 'Platform'} · departures</div>`
            + `<div class="hd"><span class="en">${esc(si.name)}</span><span class="jp">${esc(si.jp)}</span></div>`
            + si.rows.slice(0, 5).map((r) => `<div class="rw">${chip(r)}<span class="ds">${r.closed ? esc(r.name) + ' · ' + esc(r.dest) : 'for ' + esc(r.dest)}</span><span class="tm${r.now ? ' now' : ''}">${r.now ? 'boarding' : tm(r.eta)}</span></div>`).join('');
        }
      }
    }
    if (html !== this.trHtml) { this.trHtml = html; if (html) el.innerHTML = html; el.classList.toggle('on', !!html); }
  }
  // a short text about what just happened
  note(msg) {
    const el = $('note');
    el.textContent = msg;
    el.classList.add('on');
    this.noteT = 3 + Math.min(4, msg.length / 28);
  }
  toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  }

  // ------------------------------------------------------------------ menus
  show(which) {
    this.open = which;
    for (const id of ['start', 'pause', 'map', 'settings', 'controls', 'shop', 'ask', 'chess', 'cars']) if ($(id)) $(id).classList.toggle('open', id === which);
    const inMenu = !!which;
    this.g.input.enabled = !inMenu;
    if (inMenu) this.g.input.release();
    else if (this.g.started) this.g.input.requestLock();
    this.g.paused = which === 'pause' || which === 'settings' || which === 'controls';
    if (which === 'map') {
      const p = this.g.player.pos;
      this.map.centre(p.x, p.z);
      this.map.hover = null;
      this.cardT = 0; this.map.cardKey = null;
      $('map-q').value = ''; $('map-res').innerHTML = '';
    }
    if (which === 'settings') this.syncSettings();
    if (which) document.body.classList.remove('photo');
  }
  buildLayers() {
    const M = this.map, el = $('map-layers');
    el.innerHTML = LAYERS.map((l) => `<label class="ly${M.layerOn[l.id] ? ' on' : ''}" data-id="${l.id}" style="--c:${l.col}"><span class="pi">${svgIcon(l.icon, 15)}</span><span class="n">${l.name}</span><span class="ct">${M.counts[l.id] || 0}</span><i></i></label>`).join('');
    for (const row of el.children) row.onclick = (e) => { e.preventDefault(); const on = !M.layerOn[row.dataset.id]; M.setLayer(row.dataset.id, on); row.classList.toggle('on', on); };
  }
  pickPlace(p, centre) {
    const M = this.map;
    M.sel = p; M.cardKey = null; M.card();
    if (centre) M.centre(p.x, p.z, p.layer === 'district' ? 0.8 : 1.3);
  }
  travelTo(p) {
    const g = this.g;
    if (g.story && g.story.noTravel) { this.show(null); this.note('Not now.'); return; }
    // (to the underground: the head of the nearest of its stairs)
    const me = g.player.pos, v = p.ent ? p.ent.reduce((a, b) => (Math.hypot(b.x - me.x, b.z - me.z) < Math.hypot(a.x - me.x, a.z - me.z) ? b : a)) : p.venue && p.venue.approach;
    g.travel(v ? v.x : p.x, v ? v.z : p.z, !!v);
    // (one arrives looking at the door)
    if (v && v.yaw !== undefined) { g.player.facing = v.yaw; g.player.yaw = v.yaw - Math.PI; }
    this.show(null);
  }

  wire() {
    const g = this.g, M = this.map;
    addEventListener('keydown', (e) => {
      if (!g.started) return;
      const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(e.target && e.target.tagName);
      if (e.code === 'Escape') {
        e.preventDefault();
        if (typing) e.target.blur();
        if (this.open === 'ask') return;
        if (g.lift && g.lift.cancel()) return;
        if (g.wheel && g.wheel.cancel()) return;
        if (document.body.classList.contains('photo')) { document.body.classList.remove('photo'); return; }
        this.show(this.open ? null : 'pause');
        return;
      }
      if (typing) return;
      if (e.code === 'KeyM') { if (!(g.checkout && g.checkout.active)) this.show(this.open === 'map' ? null : this.open ? this.open : 'map'); }
      else if (e.code === 'KeyH' && !this.open) { this.hintsOff = !this.hintsOff; localStorage.setItem('tn-hints', this.hintsOff ? 'off' : 'on'); }
      else if (e.code === 'KeyT' && document.body.classList.contains('photo')) document.body.classList.remove('photo');
    });
    $('btn-resume').onclick = () => { this.show(null); g.input.requestLock(true); };
    $('btn-map').onclick = () => this.show('map');
    $('btn-settings').onclick = () => this.show('settings');
    $('btn-controls').onclick = () => this.show('controls');
    $('btn-update').onclick = () => g.updater.check(true);
    for (const b of document.querySelectorAll('[data-back]')) b.onclick = () => this.show(g.started ? 'pause' : 'start');
    $('s-money').onclick = () => { g.wardrobe.earn(500); $('s-money-v').textContent = g.wardrobe.money.toLocaleString('en-US'); };
    $('map-close').onclick = () => this.show(null);
    // ---- the map: drag to move, scroll to zoom, click picks, double-click travels,
    // right-click sets the waypoint
    const big = M.big;
    let drag = null;
    const local = (e) => { const r = big.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    big.addEventListener('mousedown', (e) => { if (e.button === 0) drag = { x: e.clientX, y: e.clientY, vx: M.view.x, vz: M.view.z, moved: false }; });
    addEventListener('mouseup', (e) => {
      if (drag && !drag.moved && this.open === 'map' && e.target === big && e.button === 0) {
        const [px, py] = local(e);
        this.pickPlace(M.placeAt(px, py) || M.pointPlace(M.screenToWorld(px, py)), false);
      }
      drag = null;
    });
    big.addEventListener('dblclick', (e) => {
      const [px, py] = local(e);
      this.travelTo(M.placeAt(px, py) || M.pointPlace(M.screenToWorld(px, py)));
    });
    big.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      const [px, py] = local(e);
      const p = M.placeAt(px, py) || M.pointPlace(M.screenToWorld(px, py));
      if (M.waypoint && Math.hypot(M.waypoint.x - p.x, M.waypoint.z - p.z) < 25 / M.view.zoom) M.waypoint = null;
      else { M.setWaypoint(p); this.pickPlace(p, false); }
      M.cardKey = null; M.card();
    });
    const tip = $('map-tip');
    big.addEventListener('mousemove', (e) => {
      const [px, py] = local(e);
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
        M.view.x = drag.vx - dx / (0.7 * M.view.zoom);
        M.view.z = drag.vz - dy / (0.7 * M.view.zoom);
      }
      const h = drag && drag.moved ? null : M.placeAt(px, py);
      M.hover = h;
      big.style.cursor = h ? 'pointer' : drag && drag.moved ? 'grabbing' : 'grab';
      if (h) { tip.innerHTML = `<b>${esc(h.name)}</b><span>${esc(h.kind)}</span>`; tip.style.transform = `translate(${px + 14}px, ${py + 12}px)`; tip.classList.add('on'); }
      else tip.classList.remove('on');
    });
    big.addEventListener('mouseleave', () => { M.hover = null; tip.classList.remove('on'); });
    big.addEventListener('wheel', (e) => { e.preventDefault(); const [px, py] = local(e); M.zoomAt(Math.exp(-e.deltaY * 0.0015), px, py); }, { passive: false });
    $('map-zin').onclick = () => M.zoomAt(1.4);
    $('map-zout').onclick = () => M.zoomAt(1 / 1.4);
    $('map-me').onclick = () => { const p = g.player.pos; M.centre(p.x, p.z); };
    $('map-card').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.act === 'home') { M.centre(M.home.x, M.home.z, 1); this.pickPlace(M.home, false); M.cardKey = null; M.card(); return; }
      if (!M.sel) return;
      if (b.dataset.act === 'travel') this.travelTo(M.sel);
      else if (b.dataset.act === 'wp') { M.setWaypoint(M.sel); M.cardKey = null; M.card(); }
    });
    // search: places, stations, areas
    const q = $('map-q'), res = $('map-res');
    let found = [];
    q.addEventListener('input', () => {
      found = M.search(q.value);
      const me = g.player.pos;
      res.innerHTML = found.map((p, i) => {
        const d = Math.hypot(p.x - me.x, p.z - me.z);
        return `<div class="res" data-i="${i}">${M.icon(p, 15)}<span class="n">${esc(p.name)}</span><span class="k">${esc(p.kind)} · ${d < 1000 ? Math.round(d / 10) * 10 + ' m' : (d / 1000).toFixed(1) + ' km'}</span></div>`;
      }).join('') || (q.value.trim().length > 1 ? '<div class="none">Nothing by that name.</div>' : '');
    });
    q.addEventListener('keydown', (e) => { if (e.code === 'Enter' && found[0]) { this.pickPlace(found[0], true); q.blur(); } });
    res.addEventListener('click', (e) => { const r = e.target.closest('.res'); if (r) this.pickPlace(found[+r.dataset.i], true); });
    // ---- settings, in tabs
    for (const t of document.querySelectorAll('#settings .tab')) {
      t.onclick = () => {
        for (const o of document.querySelectorAll('#settings .tab')) o.classList.toggle('on', o === t);
        for (const p of document.querySelectorAll('#settings .pane')) p.classList.toggle('on', p.dataset.pane === t.dataset.tab);
      };
    }
    const S = g.settings;
    const bind = (id, key, fn, type = 'range') => {
      const el = $(id);
      const out = $(id + '-v');
      const apply = () => {
        const v = type === 'check' ? el.checked : type === 'select' ? el.value : parseFloat(el.value);
        S[key] = v;
        if (out) out.textContent = type === 'range' ? (Math.round(v * 100) / 100) : '';
        fn && fn(v);
        g.saveSettings();
      };
      el.addEventListener('input', apply);
      el.addEventListener('change', apply);
    };
    bind('s-preset', 'preset', (v) => { g.applyPreset(v); this.syncSettings(); }, 'select');
    bind('s-scale', 'scale', () => g.applySettings());
    bind('s-auto', 'autoScale', () => g.applySettings(), 'check');
    bind('s-shadows', 'shadows', () => g.applySettings(), 'check');
    bind('s-refl', 'reflections', () => g.applySettings(), 'check');
    bind('s-bloom', 'bloom', () => g.applySettings(), 'check');
    bind('s-lights', 'lights', () => g.applySettings());
    bind('s-fov', 'fov', () => g.applySettings());
    bind('s-sens', 'sens', () => g.applySettings());
    bind('s-invert', 'invertY', () => g.applySettings(), 'check');
    bind('s-volume', 'volume', () => g.applySettings());
    bind('s-timespeed', 'timeSpeed', () => g.applySettings());
    bind('s-draw', 'draw', () => g.applySettings());
    $('s-time').addEventListener('input', (e) => { g.tod.hours = parseFloat(e.target.value); $('s-time-v').textContent = g.tod.label(); });
    $('s-weather').addEventListener('change', (e) => {
      const v = e.target.value;
      if (v === 'auto') { g.weather.auto = true; g.weather.haste = 8; } else { g.weather.auto = false; g.weather.choose(v); }
    });
    $('s-season').addEventListener('change', (e) => { g.setSeason(e.target.value); $('s-weather').value = g.weather.auto ? 'auto' : g.weather.state; });
    $('s-fps').addEventListener('change', (e) => { S.showFps = e.target.checked; $('fps').style.display = S.showFps ? 'block' : 'none'; g.saveSettings(); });
    $('s-hints').addEventListener('change', (e) => { this.hintsOff = !e.target.checked; localStorage.setItem('tn-hints', this.hintsOff ? 'off' : 'on'); });
  }

  syncSettings() {
    if (this.g.wardrobe) $('s-money-v').textContent = this.g.wardrobe.money.toLocaleString('en-US');
    const S = this.g.settings;
    const set = (id, v, type = 'range') => {
      const el = $(id); if (!el) return;
      if (type === 'check') el.checked = !!v; else el.value = v;
      const out = $(id + '-v'); if (out && type === 'range') out.textContent = Math.round(v * 100) / 100;
    };
    set('s-preset', S.preset, 'select');
    set('s-scale', S.scale); set('s-auto', S.autoScale, 'check'); set('s-shadows', S.shadows, 'check'); set('s-refl', S.reflections, 'check'); set('s-bloom', S.bloom, 'check');
    set('s-lights', S.lights); set('s-fov', S.fov); set('s-sens', S.sens); set('s-invert', S.invertY, 'check');
    set('s-volume', S.volume); set('s-timespeed', S.timeSpeed); set('s-draw', S.draw);
    $('s-time').value = this.g.tod.hours; $('s-time-v').textContent = this.g.tod.label();
    $('s-season').value = this.g.season();
    $('s-weather').value = this.g.weather.auto ? 'auto' : this.g.weather.state;
    $('s-fps').checked = !!S.showFps;
    $('s-hints').checked = !this.hintsOff;
  }
}
