// What stands on the screen while one walks about: where to go next and how far, what E would do,
// a short note, the speed in a car, the departures at a stop, what one has taken; and the menus
// (pause, map, settings, controls). The time and the place are on the phone (ui/phone.js).
import { CityMap, LAYERS } from './map.js';
import { money } from '../shop/wardrobe.js';

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t == null ? '' : t).replace(/[<>"]/g, '').replace(/&/g, '&amp;');
const far = (d) => (d < 1000 ? Math.round(d / 10) * 10 + ' m' : (d / 1000).toFixed(1) + ' km');
const wait = (s) => (!isFinite(s) ? '' : s < 20 ? 'now' : s < 60 ? '<1 min' : Math.round(s / 60) + ' min');
// the keys worth knowing, by what the player is doing. They show the first few times and go again
const HINTS = {
  foot: [['P', 'Phone'], ['Tab', 'Bag'], ['M', 'Map']],
  board: [['W', 'Push'], ['Space', 'Trick'], ['Tab', 'Bag']],
  drive: [['Space', 'Handbrake'], ['L', 'Lights'], ['Q', 'Horn'], ['E', 'Get out']],
  cycle: [['Shift', 'Pedal harder'], ['Q', 'Bell'], ['E', 'Get off']],
  scoot: [['Q', 'Horn'], ['E', 'Get off']],
};
const HINT_T = 9, HINT_N = 3;

export class HUD {
  constructor(game) {
    this.g = game;
    this.open = null;
    this.map = new CityMap(this);
    this.hintsOff = localStorage.getItem('tn-hints') === 'off'; this.pinned = false; this.hintT = 0;
    try { this.seen = JSON.parse(localStorage.getItem('tn-seen')) || {}; } catch { this.seen = {}; }
    this.wire();
  }

  renderMap(city) { this.map.bake(city); this.buildLayers(); }

  // ------------------------------------------------------------------ frame
  update(dt) {
    const g = this.g;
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
    this.drawHints(g, dt);
    this.drawWaypoint(g);
    if (this.noteT > 0) { this.noteT -= dt; if (this.noteT <= 0) $('note').classList.remove('on'); }
    this.trT = (this.trT || 0) - dt;
    if (this.trT <= 0 && g.transit) { this.trT = 0.5; this.drawTransit(); }
    this.drawSubs(dt);
  }
  // the keys, for a few seconds when one starts on something new (H: for as long as one likes)
  drawHints(g, dt) {
    let k = '';
    if (g.started && !this.open && !(g.wheel && g.wheel.isOpen) && !(g.lift && g.lift.isOpen) && !(g.checkout && g.checkout.active) && !(g.story && g.story.busy)) {
      k = g.traffic && g.traffic.drive ? 'drive' : g.cycles && g.cycles.on ? g.cycles.on.moto ? 'scoot' : 'cycle' : g.transit && g.transit.ride ? '' : g.player.anim.board.active ? 'board' : 'foot';
    }
    const el = $('hints');
    if (k !== this.hintKey) {
      this.hintKey = k; this.hintT = 0;
      if (k) {
        el.innerHTML = HINTS[k].map(([a, b]) => `<span><kbd>${a}</kbd>${b}</span>`).join('');
        if (!this.hintsOff && (this.seen[k] || 0) < HINT_N) { this.hintT = HINT_T; this.seen[k] = (this.seen[k] || 0) + 1; localStorage.setItem('tn-seen', JSON.stringify(this.seen)); }
      }
    }
    if (this.hintT > 0) this.hintT -= dt;
    const on = !!k && (this.pinned || this.hintT > 0); if (on !== this.hintOn) { this.hintOn = on; el.classList.toggle('on', on); }
  }
  // the mark set on the map, where the story's next step stands otherwise
  drawWaypoint(g) {
    const W = this.map.waypoint, el = $('wp');
    let html = '';
    if (W && g.started && !this.open && !(g.story && g.story.ui.objText)) {
      const d = Math.hypot(W.x - g.player.pos.x, W.z - g.player.pos.z);
      if (d < 18) this.map.waypoint = null; else html = `<b>${esc(W.name)}</b><span>${far(d)}</span>`;
    }
    if (html !== this.wpHtml) { this.wpHtml = html; if (html) el.innerHTML = html; el.classList.toggle('on', !!html); }
  }
  // what one has taken and how strong it is now (top left); the screen itself drifts a little
  // under the stronger ones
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
        html = act.map((a) => `<div class="fx">${esc(a.name)}<b><s style="width:${Math.round(Math.min(1, a.w) * 100)}%"></s></b></div>`).join('');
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
  // the speed, while the player drives
  drawDrive(g) {
    const V = g.traffic && g.traffic.drive, on = !!V && !this.open && g.started && !(g.traffic.seq);
    if (on !== this.drvOn) { this.drvOn = on; $('drive').classList.toggle('on', on); }
    if (!on) return;
    const kmh = String(Math.round(Math.abs(V.u) * 3.6)); if (kmh !== this.drvV) { this.drvV = kmh; $('drv-v').textContent = kmh; }
  }
  // the departures board of the stop or platform the player stands at, or the next stop aboard
  drawTransit() {
    const T = this.g.transit, el = $('transit'), chip = (r) => `<span class="code" style="background:${esc(r.color)}">${esc(r.code)}</span>`;
    let html = '';
    if (!this.open && this.g.started) {
      const ri = T.rideInfo(), si = !ri && T.stopInfo(this.g.player.pos);
      if (ri) html = `<b>${ri.at ? '' : 'Next: '}${esc(ri.next)}</b><div class="rw">${chip(ri)}<span class="ds">${esc(ri.title)}</span><span class="tm">${ri.at ? '' : wait(ri.eta)}</span></div>`;
      else if (si && si.rows.length) html = `<b>${esc(si.name)}</b>` + si.rows.slice(0, 5).map((r) => `<div class="rw">${chip(r)}<span class="ds">${esc(r.closed ? r.name + ', ' + r.dest : r.dest)}</span><span class="tm">${r.now ? 'now' : wait(r.eta)}</span></div>`).join('');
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
    document.body.classList.toggle('menu', ['pause', 'map', 'settings', 'controls'].includes(which));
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
    // the lines first, then one's own, then the places
    el.innerHTML = [0, 1, 2].map((s) => '<div>' + LAYERS.filter((l) => l.set === s).map((l) => `<label class="ly${M.layerOn[l.id] ? ' on' : ''}" data-id="${l.id}" style="--c:${l.col}"><i></i>${l.name}</label>`).join('') + '</div>').join('');
    for (const row of el.querySelectorAll('.ly')) row.onclick = (e) => { e.preventDefault(); const on = !M.layerOn[row.dataset.id]; M.setLayer(row.dataset.id, on); row.classList.toggle('on', on); };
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
    const back = () => this.show(g.started ? 'pause' : 'start');
    addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && (this.open === 'settings' || this.open === 'controls')) { e.preventDefault(); back(); return; }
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
      else if (e.code === 'KeyH' && !this.open) { this.pinned = !this.hintOn; this.hintT = 0; }
      else if (e.code === 'KeyT' && document.body.classList.contains('photo')) document.body.classList.remove('photo');
    });
    $('btn-resume').onclick = () => { this.show(null); g.input.requestLock(true); };
    $('btn-map').onclick = () => this.show('map');
    $('btn-settings').onclick = () => this.show('settings');
    $('btn-controls').onclick = () => this.show('controls');
    $('btn-update').onclick = () => g.updater.check(true);
    for (const b of document.querySelectorAll('[data-back]')) b.onclick = back;
    $('s-money').onclick = () => { g.wardrobe.earn(500); $('s-money-v').textContent = money(g.wardrobe.money); };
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
      if (h) { tip.textContent = h.name; tip.style.transform = `translate(${px + 14}px, ${py + 12}px)`; tip.classList.add('on'); }
      else tip.classList.remove('on');
    });
    big.addEventListener('mouseleave', () => { M.hover = null; tip.classList.remove('on'); });
    big.addEventListener('wheel', (e) => { e.preventDefault(); const [px, py] = local(e); M.zoomAt(Math.exp(-e.deltaY * 0.0015), px, py); }, { passive: false });
    $('map-zin').onclick = () => M.zoomAt(1.4);
    $('map-zout').onclick = () => M.zoomAt(1 / 1.4);
    $('map-me').onclick = () => { const p = g.player.pos; M.centre(p.x, p.z); };
    $('map-home').onclick = () => { if (!M.home) return; M.centre(M.home.x, M.home.z, 1); this.pickPlace(M.home, false); };
    $('map-card').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;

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
        return `<div class="res" data-i="${i}"><b>${esc(p.name)}</b><span>${esc(p.kind)}, ${far(Math.hypot(p.x - me.x, p.z - me.z))}</span></div>`;
      }).join('') || (q.value.trim().length > 1 ? '<div class="none">Nothing found</div>' : '');
    });
    q.addEventListener('keydown', (e) => { if (e.code === 'Enter' && found[0]) { this.pickPlace(found[0], true); q.blur(); } });
    res.addEventListener('click', (e) => { const r = e.target.closest('.res'); if (r) this.pickPlace(found[+r.dataset.i], true); });
    // ---- settings, in tabs
    for (const t of document.querySelectorAll('#settings .tabs button')) {
      t.onclick = () => {
        for (const o of document.querySelectorAll('#settings .tabs button')) o.classList.toggle('on', o === t);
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
    if (this.g.wardrobe) $('s-money-v').textContent = money(this.g.wardrobe.money);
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
