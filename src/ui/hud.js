// HUD: clock, district toasts, minimap, full map with fast travel, pause menu and settings.
import { WORLD, DTYPES } from '../world/data.js';
import { RAIL } from '../world/layout.js';
import { WEATHER_NAMES } from '../gfx/weather.js';

const $ = (id) => document.getElementById(id);
const MX0 = -1260, MZ0 = -1260, MW = 2320, MH = 2520, MS = 0.8; // map px per metre

const DCOL = {
  towers: '#2b3550', office: '#2c3346', neon: '#3a2a44', entertainment: '#44283c', upscale: '#3a3546',
  mixed: '#2e3040', residential: '#2a2e36', oldtown: '#3a3028', harbor: '#26313a', park: '#1f3a2a',
};

export class HUD {
  constructor(game) {
    this.g = game;
    this.mapCanvas = document.createElement('canvas');
    this.lastDistrict = null;
    this.toastT = 0;
    this.open = null;
    this.mini = $('minimap');
    this.miniCtx = this.mini.getContext('2d');
    this.big = $('mapcanvas');
    this.bigCtx = this.big.getContext('2d');
    this.mapView = { x: -300, z: 0, zoom: 0.45 };
    this.wire();
  }

  // ------------------------------------------------------------------ map
  renderMap(city) {
    const c = this.mapCanvas;
    c.width = Math.round(MW * MS); c.height = Math.round(MH * MS);
    const x = c.getContext('2d');
    const X = (wx) => (wx - MX0) * MS, Z = (wz) => (wz - MZ0) * MS;
    x.fillStyle = '#0b1220'; x.fillRect(0, 0, c.width, c.height);
    // land
    x.fillStyle = '#151a24'; x.fillRect(X(WORLD.x0 - 40), Z(WORLD.z0 - 40), (WORLD.coastX - WORLD.x0 + 40) * MS, (WORLD.z1 - WORLD.z0 + 80) * MS);
    x.fillStyle = '#0d2236'; x.fillRect(X(WORLD.coastX), 0, c.width, c.height);
    // roads (base)
    x.fillStyle = '#3a4152';
    for (const r of city.roads) x.fillRect(X(r.x0), Z(r.z0), (r.x1 - r.x0) * MS, (r.z1 - r.z0) * MS);
    // blocks
    for (const b of city.blocks) {
      x.fillStyle = b.type === 'park' || b.type === 'pocketpark' ? '#1d4430' : b.type === 'temple' ? '#3a3326' : DCOL[b.dtype] || '#2a2e36';
      x.fillRect(X(b.x0), Z(b.z0), (b.x1 - b.x0) * MS, (b.z1 - b.z0) * MS);
    }
    // buildings
    for (const b of city.buildings) {
      for (const s of b.shells) {
        const h = s.y1;
        const l = Math.min(1, h / 120);
        x.fillStyle = `rgb(${70 + l * 60},${78 + l * 60},${96 + l * 70})`;
        x.fillRect(X(s.x0), Z(s.z0), Math.max(1, (s.x1 - s.x0) * MS), Math.max(1, (s.z1 - s.z0) * MS));
      }
    }
    // arterials highlighted
    x.fillStyle = '#c8a24a';
    for (const r of city.roads) if (r.kind === 'arterial') {
      if (r.axis === 'x') x.fillRect(X(r.x0), Z(r.c) - 1.5, (r.x1 - r.x0) * MS, 3); else x.fillRect(X(r.c) - 1.5, Z(r.z0), 3, (r.z1 - r.z0) * MS);
    }
    // river
    x.strokeStyle = '#2a6a9a'; x.lineWidth = 18 * MS; x.lineJoin = 'round'; x.lineCap = 'round';
    x.beginPath();
    city.river.pts.forEach((p, i) => (i ? x.lineTo(X(p[0]), Z(p[1])) : x.moveTo(X(p[0]), Z(p[1]))));
    x.stroke();
    // railway loop
    x.strokeStyle = '#6abf3a'; x.lineWidth = 4;
    x.beginPath();
    city.rail.pts.forEach((p, i) => (i ? x.lineTo(X(p[0]), Z(p[1])) : x.moveTo(X(p[0]), Z(p[1]))));
    x.closePath(); x.stroke();
    x.font = 'bold 22px "Hiragino Sans", "Noto Sans JP", sans-serif';
    x.textAlign = 'center';
    for (const s of city.stations) {
      x.fillStyle = '#fff'; x.strokeStyle = '#6abf3a'; x.lineWidth = 4;
      x.beginPath(); x.arc(X(s.x), Z(s.z), 9, 0, Math.PI * 2); x.fill(); x.stroke();
      x.fillStyle = '#b8f0a0';
      x.fillText(s.jp + '駅', X(s.x), Z(s.z) - 16);
    }
    // district labels
    for (const d of city.districts) {
      x.fillStyle = 'rgba(255,255,255,0.85)';
      x.font = 'bold 30px "Hiragino Sans", "Noto Sans JP", sans-serif';
      x.fillText(d.jp, X(d.x), Z(d.z));
      x.fillStyle = 'rgba(255,190,220,0.8)';
      x.font = '600 16px -apple-system, "Helvetica Neue", sans-serif';
      x.fillText(d.name.toUpperCase(), X(d.x), Z(d.z) + 22);
    }
    // landmarks
    const mark = (wx, wz, label, col) => {
      x.fillStyle = col; x.beginPath(); x.arc(X(wx), Z(wz), 7, 0, Math.PI * 2); x.fill();
      x.font = '600 15px -apple-system, sans-serif'; x.fillStyle = col; x.fillText(label, X(wx), Z(wz) + 24);
    };
    for (const sp of city.specials) {
      const b = sp.block, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
      if (sp.kind === 'yoyogi') mark(cx, b.z0 + 80, '⛩ Shrine', '#ffb070');
      if (sp.kind === 'shiba') mark(b.x1 - 124, b.z0 + 144, '🗼 Tower', '#ff7040');
      if (sp.kind === 'asakusa') mark(cx + 12, cz, '卍 Temple', '#ffb070');
    }
    mark(-600, 220, 'Scramble', '#ff6ab8');
    void RAIL; void DTYPES;
    this.mapImg = c;
  }

  drawMini(px, pz, yaw) {
    const c = this.mini, x = this.miniCtx, W = c.width, H = c.height;
    x.save();
    x.clearRect(0, 0, W, H);
    x.beginPath(); x.arc(W / 2, H / 2, W / 2 - 2, 0, Math.PI * 2); x.clip();
    x.fillStyle = '#0b1220'; x.fillRect(0, 0, W, H);
    x.translate(W / 2, H / 2);
    x.rotate(yaw);
    const sc = 1.6;
    x.scale(sc, sc);
    x.drawImage(this.mapImg, -(px - MX0) * MS, -(pz - MZ0) * MS);
    x.restore();
    // player arrow
    x.save();
    x.translate(W / 2, H / 2);
    x.rotate(yaw - this.g.player.facing + Math.PI);
    x.fillStyle = '#ff4fa0'; x.strokeStyle = '#fff'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(0, -9); x.lineTo(6, 7); x.lineTo(0, 3); x.lineTo(-6, 7); x.closePath(); x.fill(); x.stroke();
    x.restore();
    // north marker
    x.save(); x.translate(W / 2, H / 2); x.rotate(yaw);
    x.fillStyle = '#fff'; x.font = 'bold 13px -apple-system, sans-serif'; x.textAlign = 'center'; x.fillText('N', 0, -H / 2 + 16);
    x.restore();
    x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 2;
    x.beginPath(); x.arc(W / 2, H / 2, W / 2 - 2, 0, Math.PI * 2); x.stroke();
  }

  drawBig() {
    const c = this.big;
    const r = c.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (c.width !== Math.round(r.width * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
    const x = this.bigCtx, v = this.mapView;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = '#0b1220'; x.fillRect(0, 0, c.width, c.height);
    const s = v.zoom * dpr;
    x.setTransform(s, 0, 0, s, c.width / 2 - (v.x - MX0) * MS * s, c.height / 2 - (v.z - MZ0) * MS * s);
    x.drawImage(this.mapImg, 0, 0);
    const p = this.g.player.pos;
    x.setTransform(1, 0, 0, 1, 0, 0);
    const sx = c.width / 2 + (p.x - v.x) * MS * s, sz = c.height / 2 + (p.z - v.z) * MS * s;
    x.fillStyle = '#ff4fa0'; x.strokeStyle = '#fff'; x.lineWidth = 3 * dpr;
    x.beginPath(); x.arc(sx, sz, 8 * dpr, 0, Math.PI * 2); x.fill(); x.stroke();
    if (this.hoverWorld) {
      x.fillStyle = 'rgba(255,255,255,0.9)'; x.font = `${13 * dpr}px -apple-system, sans-serif`;
      const d = this.g.city.districtAt(this.hoverWorld.x, this.hoverWorld.z);
      x.fillText(`${d.jp}  ${d.name}  — click to travel`, this.hoverPx.x * dpr + 14, this.hoverPx.y * dpr - 10);
    }
  }
  screenToWorld(px, py) {
    const c = this.big, r = c.getBoundingClientRect(), v = this.mapView;
    const s = v.zoom;
    return { x: v.x + (px - r.width / 2) / (MS * s), z: v.z + (py - r.height / 2) / (MS * s) };
  }

  // ------------------------------------------------------------------ frame
  update(dt) {
    const g = this.g;
    const p = g.player.pos;
    $('clock').textContent = g.tod.label();
    const wname = { clear: '☀︎ Clear', cloudy: '☁︎ Cloudy', rain: '☂ Rain', storm: '⛈ Storm', mist: '〰 Mist', drizzle: '☂ Drizzle' }[g.weather.state];
    $('weather').textContent = (g.tod.night > 0.5 && g.weather.state === 'clear' ? '☾ Clear' : wname);
    const d = g.city.districtAt(p.x, p.z);
    if (d !== this.lastDistrict) {
      this.lastDistrict = d;
      $('dname-jp').textContent = d.jp;
      $('dname-en').textContent = d.name;
      const el = $('district');
      el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    }
    if (!this.frame) this.frame = 0;
    if (this.frame++ % 2 === 0) this.drawMini(p.x, p.z, g.player.yaw);
    if (this.open === 'map') this.drawBig();
    $('fps').textContent = g.fpsText || '';
  }

  // ------------------------------------------------------------------ menus
  show(which) {
    this.open = which;
    for (const id of ['pause', 'map', 'settings', 'controls']) $(id).classList.toggle('open', id === which);
    const inMenu = !!which;
    this.g.input.enabled = !inMenu;
    if (inMenu && document.pointerLockElement) document.exitPointerLock();
    this.g.paused = which === 'pause' || which === 'settings' || which === 'controls';
    if (which === 'map') { this.mapView.x = this.g.player.pos.x; this.mapView.z = this.g.player.pos.z; }
    if (which === 'settings') this.syncSettings();
  }

  wire() {
    const g = this.g;
    addEventListener('keydown', (e) => {
      if (!g.started) return;
      if (e.code === 'Escape') { e.preventDefault(); this.show(this.open ? null : 'pause'); }
      else if (e.code === 'KeyM') this.show(this.open === 'map' ? null : this.open ? this.open : 'map');
      else if (e.code === 'KeyP' && !this.open) document.body.classList.toggle('photo');
      else if (e.code === 'KeyH' && !this.open) $('help').classList.toggle('hidden');
      else if (e.code === 'KeyT' && !this.open) { g.tod.hours = (g.tod.hours + 1) % 24; }
      else if (e.code === 'KeyR' && !this.open) {
        const order = WEATHER_NAMES;
        const i = order.indexOf(g.weather.state);
        g.weather.set(order[(i + 1) % order.length]);
        this.toast('Weather: ' + g.weather.state);
      }
    });
    $('btn-resume').onclick = () => this.show(null);
    $('btn-map').onclick = () => this.show('map');
    $('btn-settings').onclick = () => this.show('settings');
    $('btn-controls').onclick = () => this.show('controls');
    $('btn-update').onclick = () => g.updater.check(true);
    for (const b of document.querySelectorAll('[data-back]')) b.onclick = () => this.show('pause');
    $('map-close').onclick = () => this.show(null);
    // map interaction
    const big = this.big;
    let drag = null;
    big.addEventListener('mousedown', (e) => { drag = { x: e.clientX, y: e.clientY, vx: this.mapView.x, vz: this.mapView.z, moved: false }; });
    addEventListener('mouseup', (e) => {
      if (drag && !drag.moved && this.open === 'map' && e.target === big) {
        const r = big.getBoundingClientRect();
        const w = this.screenToWorld(e.clientX - r.left, e.clientY - r.top);
        g.travel(w.x, w.z);
        this.show(null);
      }
      drag = null;
    });
    big.addEventListener('mousemove', (e) => {
      const r = big.getBoundingClientRect();
      this.hoverPx = { x: e.clientX - r.left, y: e.clientY - r.top };
      this.hoverWorld = this.screenToWorld(this.hoverPx.x, this.hoverPx.y);
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
        this.mapView.x = drag.vx - dx / (MS * this.mapView.zoom);
        this.mapView.z = drag.vz - dy / (MS * this.mapView.zoom);
      }
    });
    big.addEventListener('wheel', (e) => { e.preventDefault(); this.mapView.zoom = Math.max(0.2, Math.min(3, this.mapView.zoom * Math.exp(-e.deltaY * 0.0015))); }, { passive: false });
    // settings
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
    bind('s-preset', 'preset', (v) => g.applyPreset(v), 'select');
    bind('s-scale', 'scale', () => g.applySettings());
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
    $('s-time').addEventListener('input', (e) => { g.tod.hours = parseFloat(e.target.value); });
    $('s-weather').addEventListener('change', (e) => {
      const v = e.target.value;
      if (v === 'auto') g.weather.auto = true; else { g.weather.auto = false; g.weather.set(v); }
    });
    $('s-fps').addEventListener('change', (e) => { S.showFps = e.target.checked; $('fps').style.display = S.showFps ? 'block' : 'none'; g.saveSettings(); });
  }

  syncSettings() {
    const S = this.g.settings;
    const set = (id, v, type = 'range') => {
      const el = $(id); if (!el) return;
      if (type === 'check') el.checked = !!v; else el.value = v;
      const out = $(id + '-v'); if (out && type === 'range') out.textContent = Math.round(v * 100) / 100;
    };
    set('s-preset', S.preset, 'select');
    set('s-scale', S.scale); set('s-shadows', S.shadows, 'check'); set('s-refl', S.reflections, 'check'); set('s-bloom', S.bloom, 'check');
    set('s-lights', S.lights); set('s-fov', S.fov); set('s-sens', S.sens); set('s-invert', S.invertY, 'check');
    set('s-volume', S.volume); set('s-timespeed', S.timeSpeed); set('s-draw', S.draw);
    set('s-time', this.g.tod.hours);
    $('s-weather').value = this.g.weather.auto ? 'auto' : this.g.weather.state;
    $('s-fps').checked = !!S.showFps;
  }

  toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  }
}
