// HUD: clock, district toasts, minimap, full map with fast travel, pause menu and settings.
import { WORLD, DTYPES } from '../world/data.js';
import { SCRAMBLE } from '../world/layout.js';
import { FIELD } from '../world/geo.js';
import { WEATHER_NAMES } from '../gfx/weather.js';
import { SUB, CATS } from '../subs/defs.js';

const $ = (id) => document.getElementById(id);
const MX0 = WORLD.x0, MZ0 = WORLD.z0, MW = WORLD.x1 - WORLD.x0, MH = WORLD.z1 - WORLD.z0, MS = 0.7; // map px per metre

const DCOL = {
  towers: '#2b3550', office: '#2c3346', neon: '#3a2a44', entertainment: '#44283c', upscale: '#3a3546',
  mixed: '#2e3040', residential: '#2a2e36', oldtown: '#3a3028', harbor: '#26313a', park: '#1f3a2a',
  industrial: '#30302c', port: '#2a3036', seaside: '#33373a', alt: '#382c38', suburb: '#2a3230', shotengai: '#3c3026',
};

// minimap marker colours of the venues
const MARK = { konbini: '#7cf0a8', cafe: '#e8b27a', restaurant: '#ff9a6a', bar: '#d79bff', club: '#ff5fc8', arcade: '#5fd8ff', laundry: '#9fd2ff',
  clothing: '#ffe07a', vintage: '#e0c08a', boutique: '#ffb8d8', lobby: '#c8d0dc', atrium: '#f4e0b0', walkup: '#b8c0b0' };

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
    this.mapView = { x: 0, z: 0, zoom: 0.4 };
    this.wire();
  }

  // ------------------------------------------------------------------ map
  renderMap(city) {
    const c = this.mapCanvas;
    c.width = Math.round(MW * MS); c.height = Math.round(MH * MS);
    const x = c.getContext('2d');
    const X = (wx) => (wx - MX0) * MS, Z = (wz) => (wz - MZ0) * MS;
    const geo = city.geo;
    // geography from the fields: land, shore, sea and inland water (two layers: the base
    // under everything, and the water on top so blocks reaching into the sea are masked)
    const F = geo.F, N = FIELD.nx * FIELD.nz;
    const base = new ImageData(FIELD.nx, FIELD.nz), top = new ImageData(FIELD.nx, FIELD.nz);
    const put = (img, k, r, g, b) => { const o = k * 4; img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = 255; };
    for (let k = 0; k < N; k++) {
      const cs = F.coastSD[k] / 32, ws = F.waterSD[k] / 32;
      if (cs < 0) { put(base, k, 13, 34, 54); put(top, k, 13, 34, 54); continue; }
      if (ws < 0) { put(base, k, 31, 82, 122); put(top, k, 31, 82, 122); continue; }
      const t = F.coastT[k];
      const W = t === 3 ? 46 : t === 2 ? 16 : t === 5 ? 11 : t === 4 ? 7 : 8;
      if (cs < W) {
        if (t === 3 && cs < W - 5) { put(base, k, 112, 100, 72); put(top, k, 112, 100, 72); }
        else if (t === 5) { put(base, k, 60, 62, 64); put(top, k, 60, 62, 64); }
        else { put(base, k, 58, 64, 74); put(top, k, 58, 64, 74); }
        continue;
      }
      put(base, k, 21, 26, 36);
    }
    const mk = (img) => { const cv = document.createElement('canvas'); cv.width = FIELD.nx; cv.height = FIELD.nz; cv.getContext('2d').putImageData(img, 0, 0); return cv; };
    const baseC = mk(base), topC = mk(top);
    x.fillStyle = '#0b1220'; x.fillRect(0, 0, c.width, c.height);
    x.imageSmoothingEnabled = true;
    x.drawImage(baseC, X(FIELD.x0), Z(FIELD.z0), FIELD.w * MS, FIELD.h * MS);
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
      if (b.tanks) for (const t of b.tanks) { x.fillStyle = '#8a9098'; x.beginPath(); x.arc(X(t.x), Z(t.z), t.r * MS, 0, Math.PI * 2); x.fill(); }
    }
    // arterials highlighted
    x.fillStyle = '#c8a24a';
    for (const r of city.roads) if (r.kind === 'arterial') {
      if (r.axis === 'x') x.fillRect(X(r.x0), Z(r.c) - 1.5, (r.x1 - r.x0) * MS, 3); else x.fillRect(X(r.c) - 1.5, Z(r.z0), 3, (r.z1 - r.z0) * MS);
    }
    // water and shore on top
    x.drawImage(topC, X(FIELD.x0), Z(FIELD.z0), FIELD.w * MS, FIELD.h * MS);
    // street bridges (over the rivers, canals and the bay)
    x.fillStyle = '#4a5162';
    for (const b of city.bridges) x.fillRect(X(b.x0), Z(b.z0), (b.x1 - b.x0) * MS, (b.z1 - b.z0) * MS);
    x.lineJoin = 'round'; x.lineCap = 'round';
    const line = (pts, off, nrm) => {
      x.beginPath();
      pts.forEach((p, i) => {
        const px = p[0] + (off && nrm ? nrm[i].nx * off : 0), pz = p[1] + (off && nrm ? nrm[i].nz * off : 0);
        i ? x.lineTo(X(px), Z(pz)) : x.moveTo(X(px), Z(pz));
      });
      x.stroke();
    };
    // curved roads (with the bridges over the water drawn the same)
    for (const w of geo.ways) {
      if (w.kind !== 'road') continue;
      x.strokeStyle = '#3a4152'; x.lineWidth = (w.w + 2 * w.sw) * MS; line(w.pts, w.offset, w.nrm);
      x.strokeStyle = '#c8a24a'; x.lineWidth = 3; line(w.pts, w.offset, w.nrm);
    }
    // piers
    x.strokeStyle = '#8a7a64'; x.lineWidth = 4.5 * MS;
    for (const p of city.piers || []) { x.beginPath(); x.moveTo(X(p.sx), Z(p.sz)); x.lineTo(X(p.ex), Z(p.ez)); x.stroke(); }
    // bus routes in their colours along the streets they use, and the stops
    const TN = city.transit;
    if (TN) {
      x.globalAlpha = 0.85; x.lineWidth = 2.6;
      TN.buses.forEach((r, i) => {
        const P = r.legs[0].path, o = (i % 3 - 1) * 1.6;
        x.strokeStyle = r.color; x.beginPath();
        for (let k = 0; k < P.n; k++) {
          const a = Math.max(0, k - 1), b = Math.min(P.n - 1, k + 1);
          const dx = P.x[b] - P.x[a], dz = P.z[b] - P.z[a], l = Math.hypot(dx, dz) || 1;
          const px = P.x[k] - dz / l * o, pz = P.z[k] + dx / l * o;
          k ? x.lineTo(X(px), Z(pz)) : x.moveTo(X(px), Z(pz));
        }
        if (P.closed) x.closePath();
        x.stroke();
      });
      x.globalAlpha = 1;
      for (const q of TN.busStops) {
        x.fillStyle = '#fff'; x.strokeStyle = '#1d5fbf'; x.lineWidth = 2;
        x.beginPath(); x.arc(X(q.x), Z(q.z), 3.6, 0, Math.PI * 2); x.fill(); x.stroke();
      }
    }
    // subways (dashed, below the surface lines)
    x.setLineDash([10, 8]);
    for (const sw of geo.subways) { x.strokeStyle = sw.color; x.globalAlpha = 0.75; x.lineWidth = 3; line(sw.pts); }
    x.setLineDash([]); x.globalAlpha = 1;
    // railway lines: ground lines black/white, viaducts orange, the loop green
    for (const l of city.lines) {
      if (l.kind === 'ground') {
        x.strokeStyle = '#111'; x.lineWidth = 6; line(l.pts);
        x.setLineDash([12, 12]); x.strokeStyle = '#eee'; x.lineWidth = 3; line(l.pts); x.setLineDash([]);
      } else { x.strokeStyle = '#e8803a'; x.lineWidth = 5; line(l.pts); }
    }
    // covered ways: the line drawn dark and dashed where it runs under its deck
    for (const t of city._tunnels || []) {
      const l = t.line, pts = l.pts.filter((p, i) => l.s[i] >= t.s0 && l.s[i] <= t.s1);
      x.strokeStyle = '#2a2e36'; x.lineWidth = 9; line(pts);
      x.setLineDash([6, 6]); x.strokeStyle = '#9aa0a8'; x.lineWidth = 3; line(pts); x.setLineDash([]);
    }
    x.strokeStyle = '#6abf3a'; x.lineWidth = 5;
    x.beginPath();
    city.rail.pts.forEach((p, i) => (i ? x.lineTo(X(p[0]), Z(p[1])) : x.moveTo(X(p[0]), Z(p[1]))));
    x.closePath(); x.stroke();
    x.font = 'bold 22px "Hiragino Sans", "Noto Sans JP", sans-serif';
    x.textAlign = 'center';
    for (const s of city.allStations) {
      const col = s.line === 'loop' ? '#6abf3a' : s.lineRef && s.lineRef.kind === 'ground' ? '#dddddd' : '#e8803a';
      x.fillStyle = '#fff'; x.strokeStyle = col; x.lineWidth = 4;
      x.beginPath(); x.arc(X(s.x), Z(s.z), 9, 0, Math.PI * 2); x.fill(); x.stroke();
      x.fillStyle = s.line === 'loop' ? '#b8f0a0' : '#f4d0a8';
      if (s.jp) x.fillText(s.jp + '駅', X(s.x), Z(s.z) - 16);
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
    const I = geo.islets;
    mark(I.lighthouse.x, I.lighthouse.z, 'Lighthouse', '#f0e0a0');
    mark(I.benten.x, I.benten.z, '⛩ Benten', '#ffb070');
    const bay = city.roads.find((r) => r.seaBridge);
    if (bay) mark((bay.x0 + bay.x1) / 2, bay.c - 30, 'Bay Bridge', '#a8d8ff');
    mark(SCRAMBLE.x, SCRAMBLE.z, 'Scramble', '#ff6ab8');
    void DTYPES;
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
    const sc = 1.8;
    x.scale(sc, sc);
    x.drawImage(this.mapImg, -(px - MX0) * MS, -(pz - MZ0) * MS);
    // venues that can be entered nearby: small dots at their doors
    const I = this.g.interiors;
    if (I) {
      for (const [d, v] of I.near) {
        if (d > 70) break;
        if (v.kind === 'apartment' || v.broken) continue;
        const a = v.approach || v.box, ax = a.x !== undefined ? a.x : (a.x0 + a.x1) / 2, az = a.z !== undefined ? a.z : (a.z0 + a.z1) / 2;
        x.fillStyle = MARK[v.kind] || '#ffd27a';
        x.beginPath(); x.arc((ax - px) * MS, (az - pz) * MS, 1.5, 0, Math.PI * 2); x.fill();
      }
    }
    // trains and buses nearby
    const T = this.g.transit;
    if (T) {
      for (const v of T.vehicles) {
        if (!v.head) continue;
        const hx = v.head.x - px, hz = v.head.z - pz;
        if (hx * hx + hz * hz > 260 * 260) continue;
        x.strokeStyle = v.route.color || '#ccc';
        x.lineWidth = v.route.kind === 'bus' ? 2.6 : 3.2; x.lineCap = 'round';
        x.beginPath(); x.moveTo(hx * MS, hz * MS); x.lineTo((v.tail.x - px) * MS, (v.tail.z - pz) * MS); x.stroke();
      }
    }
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
    const toS = (wx, wz) => [c.width / 2 + (wx - v.x) * MS * s, c.height / 2 + (wz - v.z) * MS * s];
    // trains and buses where they are now
    const T = this.g.transit;
    if (T) {
      x.lineCap = 'round';
      for (const q of T.vehicles) {
        if (!q.head) continue;
        const [ax, az] = toS(q.head.x, q.head.z), [bx, bz] = toS(q.tail.x, q.tail.z);
        if (Math.max(ax, bx) < -20 || Math.min(ax, bx) > c.width + 20 || Math.max(az, bz) < -20 || Math.min(az, bz) > c.height + 20) continue;
        const bus = q.route.kind === 'bus', w = Math.max(bus ? 4 : 5, (bus ? 2.6 : 3.2) * MS * s);
        x.strokeStyle = 'rgba(0,0,0,0.75)'; x.lineWidth = w + 3 * dpr;
        x.beginPath(); x.moveTo(ax, az); x.lineTo(bx, bz); x.stroke();
        x.strokeStyle = q.route.color || '#ccc'; x.lineWidth = w;
        x.beginPath(); x.moveTo(ax, az); x.lineTo(bx, bz); x.stroke();
      }
    }
    const sx = c.width / 2 + (p.x - v.x) * MS * s, sz = c.height / 2 + (p.z - v.z) * MS * s;
    x.fillStyle = '#ff4fa0'; x.strokeStyle = '#fff'; x.lineWidth = 3 * dpr;
    x.beginPath(); x.arc(sx, sz, 8 * dpr, 0, Math.PI * 2); x.fill(); x.stroke();
    if (this.hoverWorld) {
      x.fillStyle = 'rgba(255,255,255,0.9)'; x.font = `${13 * dpr}px -apple-system, sans-serif`;
      const d = this.g.city.districtAt(this.hoverWorld.x, this.hoverWorld.z);
      const hx = this.hoverPx.x * dpr + 14, hy = this.hoverPx.y * dpr - 10;
      // a stop or station under the pointer: its name, the routes calling there and when
      const st = T && this.stopAtMap(this.hoverWorld, 12 / (MS * v.zoom));
      if (st) {
        x.font = `600 ${14 * dpr}px -apple-system, "Hiragino Sans", sans-serif`;
        x.fillText(`${st.jp}  ${st.name}${st.bus ? ' (bus stop)' : ' station'}`, hx, hy);
        x.font = `${12 * dpr}px -apple-system, sans-serif`;
        st.rows.forEach((r, i) => {
          const y = hy + (i + 1) * 17 * dpr;
          const cw = x.measureText(r.code).width + 8 * dpr;
          x.fillStyle = r.color; x.fillRect(hx, y - 10 * dpr, cw, 13 * dpr);
          x.fillStyle = '#fff'; x.fillText(r.code, hx + 4 * dpr, y);
          const t = r.now ? '  · boarding' : !isFinite(r.eta) ? '' : r.eta < 60 ? '  · due' : '  · ' + Math.round(r.eta / 60) + ' min';
          x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillText((r.closed ? r.name + ' · ' + r.dest : 'for ' + r.dest) + t, hx + cw + 6 * dpr, y);
        });
        x.fillStyle = 'rgba(255,255,255,0.6)'; x.fillText('click to travel here', hx, hy + (st.rows.length + 1) * 17 * dpr);
      } else x.fillText(`${d.jp}  ${d.name}  — click to travel`, hx, hy);
    }
  }
  // the stop or station nearest a map point (within r metres), with its departures
  stopAtMap(p, r) {
    const T = this.g.transit;
    let best = null, bd = r;
    for (const w of T.waitPoints()) {
      const sx = w.bus ? w.x : w.st.x ?? w.x, sz = w.bus ? w.z : w.st.z ?? w.z;
      const d = Math.hypot(p.x - sx, p.z - sz);
      if (d < bd) { bd = d; best = w; }
    }
    if (!best) return null;
    if (this.stopCache && this.stopCache.key === best.key && performance.now() - this.stopCache.t < 1000) return this.stopCache.info;
    const info = T.stopInfo({ x: best.x, y: best.y ?? 0, z: best.z });
    if (info) info.bus = best.bus;
    this.stopCache = { key: best.key, t: performance.now(), info };
    return info;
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
    // what E would do now (doors, seats, counters, machines in the venues)
    const f = !this.open && g.started ? (g.traffic && g.traffic.focus) || (g.transit && g.transit.focus) || (g.interiors && g.interiors.focus) || (g.street && g.street.focus) : null;
    const pl = f ? f.label : '';
    if (pl !== this.promptLabel) {
      this.promptLabel = pl;
      const el = $('prompt');
      if (pl) el.innerHTML = '<kbd>E</kbd>' + pl.replace(/[<>&]/g, '');
      el.classList.toggle('on', !!pl);
    }
    this.drawDrive(g);
    if (this.noteT > 0) { this.noteT -= dt; if (this.noteT <= 0) $('note').classList.remove('on'); }
    this.trT = (this.trT || 0) - dt;
    if (this.trT <= 0 && g.transit) { this.trT = 0.5; this.drawTransit(); }
    this.drawSubs(dt);
  }
  // the substances: what is active (under the clock), the stash strip (after J or K, and while
  // something is being taken), and the HUD itself drifting a little under the stronger ones
  drawSubs(dt) {
    const g = this.g;
    if (!g.subs) return;
    const esc = (t) => String(t).replace(/[<>&"]/g, '');
    this.subT = (this.subT || 0) - dt;
    if (this.subT <= 0) {
      this.subT = 0.25;
      const st = g.subs.stack;
      let html = '';
      if (!this.open && g.started && !this.hidden) {
        const act = st.active().filter((a) => a.w > 0.02 || a.phase === 'latent' || a.phase === 'onset').sort((a, b) => b.w - a.w);
        html = act.map((a) => {
          const c = (CATS[a.cat] || CATS.after).col;
          return `<div class="fx"><i style="background:${c};box-shadow:0 0 6px ${c}"></i><span class="n">${esc(a.name)}</span>`
            + `<span class="p">${esc(g.subs.phaseWord(a.phase))}</span><b><s style="width:${Math.round(Math.min(1, a.w) * 100)}%;background:${c}"></s></b></div>`;
        }).join('');
      }
      if (html !== this.fxHtml) { this.fxHtml = html; $('effects').innerHTML = html; }
      // the stash strip
      const S = g.player.anim.items && g.player.anim.items.sub;
      this.stashT = Math.max(0, (this.stashT || 0) - 0.25);
      const busy = !!(S && g.player.anim.items.seq && g.player.anim.items.seq.name === 'sub');
      let sh = '';
      if (S && (this.stashT > 0 || busy) && !this.open && g.started && !this.hidden) {
        if (!S.stash.length) sh = '<span class="e">Nothing special in your bag</span>';
        else sh = S.stash.map((e, i) => {
          const d = SUB[e.id], c = (CATS[d.cat] || CATS.after).col, on = i === S.sel;
          return `<span class="it${on ? ' on' : ''}" style="--c:${c}">${d.jp && d.jp !== d.name ? `<span class="jp">${esc(d.jp)}</span>` : ''}${esc(d.name)}<em>×${e.left}</em></span>`;
        }).join('') + '<span class="k"><kbd>J</kbd> next <kbd>K</kbd> take</span>';
        const d = S.selected();
        if (d) sh += `<div class="ds">${esc(d.desc)}</div>`;
      }
      if (sh !== this.stHtml) { this.stHtml = sh; const el = $('stash'); if (sh) el.innerHTML = sh; el.classList.toggle('on', !!sh); }
    }
    // the HUD drifts and shifts colour a little: interaction feedback under the influence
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
  // speed, gear and what is switched on, while the player drives (written only when it changes)
  drawDrive(g) {
    const V = g.traffic && g.traffic.drive, on = !!V && !this.open && g.started && !this.hidden && !(g.traffic.seq);
    if (on !== this.drvOn) { this.drvOn = on; $('drive').classList.toggle('on', on); }
    if (!on) return;
    const kmh = String(Math.round(Math.abs(V.u) * 3.6));
    const gear = !V.engine ? 'OFF' : Math.abs(V.u) < 0.3 && V.hand ? 'P' : V.reverse ? 'R' : 'D' + V.gear;
    const x = [V.cruise > 0 ? 'CRUISE ' + Math.round(V.cruise * 3.6) : '', V.lightMode === 'on' ? 'LIGHTS ON' : V.lightMode === 'off' ? 'LIGHTS OFF' : '', V.hand && Math.abs(V.u) > 0.3 ? 'HANDBRAKE' : ''].filter(Boolean).join(' · ');
    if (kmh !== this.drvV) { this.drvV = kmh; $('drv-v').textContent = kmh; }
    if (gear !== this.drvG) { this.drvG = gear; $('drv-g').textContent = gear; }
    if (x !== this.drvX) { this.drvX = x; $('drv-x').textContent = x; }
  }
  // the departures board of the stop or platform the player stands at, or the next stop aboard
  drawTransit() {
    const T = this.g.transit, el = $('transit');
    const esc = (t) => String(t).replace(/[<>&"]/g, '');
    const tm = (s) => !isFinite(s) ? '—' : s < 20 ? 'now' : s < 60 ? '<1 min' : Math.round(s / 60) + ' min';
    const chip = (r) => `<span class="chip" style="background:${esc(r.color)}">${esc(r.code)}</span>`;
    let html = '';
    if (!this.open && this.g.started && !this.hidden) {
      const ri = T.rideInfo();
      if (ri) {
        html = `<div class="tag">${ri.at ? 'Now stopping at' : ri.end ? 'Next stop · terminus' : 'Next stop'}</div>`
          + `<div class="hd"><span class="jp">${esc(ri.jp)}</span><span class="en">${esc(ri.next)}</span></div>`
          + `<div class="rw">${chip(ri)}<span class="ds">${esc(ri.title)}</span><span class="tm${ri.at ? ' now' : ''}">${ri.at ? (ri.doors ? 'doors open' : 'departing') : tm(ri.eta)}</span></div>`;
      } else {
        const si = T.stopInfo(this.g.player.pos);
        if (si && si.rows.length) {
          html = `<div class="tag">${si.bus ? 'Bus stop · departures' : 'Platform · departures'}</div>`
            + `<div class="hd"><span class="jp">${esc(si.jp)}</span><span class="en">${esc(si.name)}</span></div>`
            + si.rows.slice(0, 6).map((r) => `<div class="rw">${chip(r)}<span class="ds">${r.closed ? esc(r.name) + ' · ' + esc(r.dest) : 'for ' + esc(r.dest)}</span><span class="tm${r.now ? ' now' : ''}">${r.now ? 'boarding' : tm(r.eta)}</span></div>`).join('');
        }
      }
    }
    if (html !== this.trHtml) { this.trHtml = html; if (html) el.innerHTML = html; el.classList.toggle('on', !!html); }
  }
  // a short text about what just happened (a can from the machine, a round of arcade)
  note(msg) {
    const el = $('note');
    el.textContent = msg;
    el.classList.add('on');
    this.noteT = 3 + Math.min(4, msg.length / 28);
  }

  // ------------------------------------------------------------------ menus
  show(which) {
    this.open = which;
    for (const id of ['pause', 'map', 'settings', 'controls']) $(id).classList.toggle('open', id === which);
    const inMenu = !!which;
    this.g.input.enabled = !inMenu;
    if (inMenu) this.g.input.release();
    else if (this.g.started) this.g.input.requestLock();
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
      // T: an hour later (a game hour is a real minute, so whatever was taken moves on a minute)
      else if (e.code === 'KeyT' && !this.open) { g.tod.hours = (g.tod.hours + 1) % 24; if (g.subs) g.subs.skip(60); }
      // J, K: the stash strip shows what is in the bag and what is picked
      else if ((e.code === 'KeyJ' || e.code === 'KeyK') && !this.open) this.stashT = 4;
      else if (e.code === 'KeyR' && !this.open) {
        const order = WEATHER_NAMES;
        const i = order.indexOf(g.weather.state);
        g.weather.set(order[(i + 1) % order.length]);
        this.toast('Weather: ' + g.weather.state);
      }
    });
    $('btn-resume').onclick = () => { this.show(null); g.input.requestLock(true); };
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
