// Sign atlas: hundreds of unique Japanese signs, lanterns, billboards, labels.
// One big canvas, used as both diffuse and emissive map so signs glow at night.
import * as THREE from 'three';
import { RNG } from '../core/rng.js';
import {
  SHOP_WORDS, NEON_WORDS, EN_WORDS, TENANTS, AD_LINES, BRANDS, LANTERN_WORDS, KANBAN_WORDS,
  KONBINI, STATIONS, COMPANIES, DISTRICTS,
} from '../world/data.js';
import { drawAd, ADS, PORTRAIT, WIDE } from './ads.js';
import { RAIL_LINES } from '../world/geo.js';
import { drawGlyphs, GLYPH_ROWS } from './glyphs.js';
import { drawEmblems, EMBLEM_ROWS } from './emblems.js';
import { loadOwnSigns } from './ownsigns.js';
import { onceUploaded } from './textures.js';
import { THEMES } from '../world/interiors/themes.js';
import { drawParkSigns } from './parksigns.js';
import { stationNeighbours } from '../world/transit/boards.js';

const PACK_H = 6272;                   // transit boards pack into the last rows
const W = 4096, H = PACK_H + GLYPH_ROWS + 20;  // and after them the letters (glyphs.js)
export const GOTHIC = '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans CJK JP", "Noto Sans JP", "Meiryo", sans-serif';
export const MINCHO = '"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", "Noto Serif JP", serif';
export const LATIN = '"Avenir Next Condensed", "Helvetica Neue", "Arial Narrow", Arial, sans-serif';

const NEON_COLS = ['#ff3b6b', '#ff8a1f', '#ffd21f', '#3bff9a', '#29d8ff', '#4f7bff', '#c44fff', '#ff4fd8', '#ffffff', '#ff2a2a'];
const BOX_BG = ['#ffffff', '#fff6d0', '#ffe14a', '#d8262e', '#1d4fbf', '#0f8f4f', '#1a1a1a', '#f27a1a', '#7a2ad8', '#e8457a'];

export const SIGNS = {};   // kind -> array of {u0,v0,u1,v1,aspect}
export const SIGN_BY_KEY = {}; // unique key -> entry (station names etc.)

// Rows of signs of about the same height; what is left at the end of a row is used by later ones
class Packer {
  constructor(w, h) { this.w = w; this.h = h; this.rows = []; this.end = 0; }
  alloc(w, h) {
    let b = null;
    for (const r of this.rows) if (h <= r.h && r.x + w <= this.w && h > r.h * 0.5 && (!b || r.h < b.h)) b = r;
    if (!b) {
      if (this.end + h > this.h) for (const r of this.rows) if (h <= r.h && r.x + w <= this.w && (!b || r.h < b.h)) b = r;
      if (!b) { if (this.end + h > this.h) return null; b = { y: this.end, h, x: 0 }; this.rows.push(b); this.end += h + 2; }
    }
    const o = { x: b.x, y: b.y, w, h };
    b.x += w + 2;
    return o;
  }
}

// the words for the trades on the shops' boards: bold, and brushed for those in wooden houses
function tradeWords() {
  const T = THEMES.filter((t) => t.jp && !['home', 'hotelroom', 'office', 'lobby', 'atrium', 'walkup', 'club', 'stage'].includes(t.k)), set = (l) => [...new Set(l.map((t) => t.jp))];
  return { g: set(T), m: set(T.filter((t) => t.s.wood)) };
}

function add(kind, rect, key) {
  // half-texel inset avoids bleeding between neighbours
  const e = {
    u0: (rect.x + 0.5) / W, v0: 1 - (rect.y + rect.h - 0.5) / H,
    u1: (rect.x + rect.w - 0.5) / W, v1: 1 - (rect.y + 0.5) / H,
    aspect: rect.w / rect.h, kind,
  };
  (SIGNS[kind] = SIGNS[kind] || []).push(e);
  if (key) SIGN_BY_KEY[key] = e;
  return e;
}

export function vText(ctx, text, cx, top, size, maxH, font) {
  const chars = [...text];
  const step = Math.min(size * 1.08, maxH / chars.length);
  const fs = Math.min(size, step / 1.02);
  ctx.font = `bold ${fs}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const total = step * chars.length;
  let y = top + (maxH - total) / 2 + step / 2;
  for (const ch of chars) {
    if (ch === 'ー' || ch === '〜') {
      ctx.save(); ctx.translate(cx, y); ctx.rotate(Math.PI / 2); ctx.fillText(ch, 0, 0); ctx.restore();
    } else ctx.fillText(ch, cx, y);
    y += step;
  }
}

export function hText(ctx, text, cx, cy, size, maxW, font, weight = 'bold') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const m = ctx.measureText(text).width;
  if (m > maxW) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(maxW / m, 1);
    ctx.fillText(text, 0, 0);
    ctx.restore();
  } else ctx.fillText(text, cx, cy);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function buildSignAtlas(renderer, onProgress, transit = null, parks = null) {
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  const pk = new Packer(W, PACK_H);
  const r = new RNG(4242);
  const SC = 0.7;
  const begin = (w, h, sc = SC) => {
    const rc = pk.alloc(Math.ceil(w * sc), Math.ceil(h * sc));
    if (!rc) throw new Error('sign atlas full');
    pk.used = pk.end - 2;
    ctx.save(); ctx.translate(rc.x, rc.y); ctx.scale(sc, sc);
    return rc;
  };
  const tick = async (f) => { onProgress && onProgress(f); await new Promise((res) => setTimeout(res, 0)); };

  // --- vertical neon / lightbox signs
  for (let i = 0; i < 72; i++) {
    const w = 96, h = 448;
    const rc = begin(w, h);
    const style = i % 3;
    const word = i % 2 ? r.pick(NEON_WORDS) : r.pick(SHOP_WORDS);
    if (style === 0) {
      // neon tubes on dark panel
      ctx.fillStyle = '#0b0b10'; ctx.fillRect(0, 0, w, h);
      const c = r.pick(NEON_COLS);
      ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.shadowColor = c; ctx.shadowBlur = 14;
      roundRect(ctx, 8, 8, w - 16, h - 16, 10); ctx.stroke();
      ctx.fillStyle = r.pick(NEON_COLS);
      ctx.shadowColor = ctx.fillStyle;
      vText(ctx, word, w / 2, 20, 70, h - 40, GOTHIC);
    } else if (style === 1) {
      // backlit acrylic box
      const bg = r.pick(BOX_BG);
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = bg === '#ffffff' || bg === '#fff6d0' || bg === '#ffe14a' ? r.pick(['#d8262e', '#1d4fbf', '#111', '#0f8f4f']) : '#ffffff';
      vText(ctx, word, w / 2, 14, 74, h - 28, GOTHIC);
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, w - 6, h - 6);
    } else {
      // gradient with outlined text and a little English line
      const c1 = r.pick(NEON_COLS), c2 = r.pick(BOX_BG);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, c1); g.addColorStop(1, c2);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
      vText(ctx, word, w / 2, 10, 70, h - 70, GOTHIC);
      ctx.fillStyle = '#111'; ctx.fillRect(0, h - 56, w, 56);
      ctx.fillStyle = '#fff';
      hText(ctx, r.pick(EN_WORDS), w / 2, h - 28, 26, w - 10, LATIN);
    }
    ctx.restore();
    add('vsign', rc);
  }
  await tick(0.15);

  // --- horizontal lightboxes
  for (let i = 0; i < 90; i++) {
    const w = 384, h = 96;
    const rc = begin(w, h);
    const bg = r.pick(BOX_BG);
    const dark = !(bg === '#ffffff' || bg === '#fff6d0' || bg === '#ffe14a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    if (r.chance(0.3)) { ctx.fillStyle = r.pick(NEON_COLS); ctx.fillRect(0, h - 14, w, 14); }
    ctx.fillStyle = dark ? '#ffffff' : r.pick(['#d8262e', '#1d4fbf', '#111', '#0f8f4f', '#e05a00']);
    const word = r.pick(SHOP_WORDS);
    const en = r.chance(0.4);
    hText(ctx, word, en ? w * 0.42 : w / 2, h / 2 - (en ? 0 : 2), 64, en ? w * 0.7 : w - 30, GOTHIC);
    if (en) { ctx.font = `bold 26px ${LATIN}`; hText(ctx, r.pick(EN_WORDS), w * 0.86, h / 2, 26, w * 0.24, LATIN); }
    ctx.restore();
    add('hsign', rc);
  }
  await tick(0.3);

  // --- tenant directory boards (vertical stacks of floors)
  for (let i = 0; i < 40; i++) {
    const w = 128, h = 448;
    const rc = begin(w, h);
    ctx.fillStyle = '#202024'; ctx.fillRect(0, 0, w, h);
    const rows = 7;
    for (let k = 0; k < rows; k++) {
      const y = k * (h / rows);
      ctx.fillStyle = r.pick(BOX_BG.concat(['#ffffff', '#ffffff']));
      ctx.fillRect(4, y + 3, w - 8, h / rows - 6);
      const dark = ctx.fillStyle;
      ctx.fillStyle = ['#ffffff', '#fff6d0', '#ffe14a'].includes(dark) ? '#111' : '#fff';
      hText(ctx, `${rows + 1 - k}F`, 20, y + h / rows / 2, 20, 30, LATIN);
      hText(ctx, r.pick(TENANTS), 76, y + h / rows / 2, 28, 84, GOTHIC);
    }
    ctx.restore();
    add('tenant', rc);
  }

  // --- billboards / adverts: invented campaigns in the style of Tokyo street advertising
  // (see ads.js). Landscape for rooftop boards and screens, portrait for lightboxes and
  // banners, wide for wall banners.
  // each ad gets an emissive scale from its mean brightness, so white ads don't blow out
  // at night and dark ones still read
  const adEntry = (kind, rc, i) => {
    const d = ctx.getImageData(rc.x, rc.y, rc.w, rc.h).data;
    let sum = 0, n = 0;
    for (let k = 0; k < d.length; k += 4 * 13) {
      sum += 0.2126 * (d[k] / 255) ** 2.2 + 0.7152 * (d[k + 1] / 255) ** 2.2 + 0.0722 * (d[k + 2] / 255) ** 2.2;
      n++;
    }
    const e = add(kind, rc);
    e.ad = i;
    e.em = Math.min(1.6, Math.max(0.75, 0.4 / Math.max(0.01, sum / n)));
    return e;
  };
  for (let i = 0; i < ADS.length; i++) {
    const rc = begin(510, 255, 1);
    drawAd(ctx, 510, 255, ADS[i], new RNG(9100 + i));
    ctx.restore();
    adEntry('billboard', rc, i);
  }
  for (const i of PORTRAIT) {
    const rc = begin(254, 508, 1);
    drawAd(ctx, 254, 508, ADS[i], new RNG(9300 + i));
    ctx.restore();
    adEntry('adv', rc, i);
  }
  for (const i of WIDE) {
    const rc = begin(1022, 255, 1);
    drawAd(ctx, 1022, 255, ADS[i], new RNG(9500 + i));
    ctx.restore();
    adEntry('adw', rc, i);
  }
  await tick(0.5);

  // --- chochin lanterns (texture wraps around a cylinder)
  for (let i = 0; i < 24; i++) {
    const w = 192, h = 160;
    const rc = begin(w, h);
    const red = i % 4 !== 3;
    const base = red ? (i % 5 === 0 ? '#f0f0e8' : '#e0261e') : '#f5ecd0';
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1a1a1a'); g.addColorStop(0.1, base); g.addColorStop(0.9, base); g.addColorStop(1, '#1a1a1a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 0.18; ctx.fillStyle = '#000';
    for (let y = 18; y < h - 14; y += 9) ctx.fillRect(0, y, w, 2);
    ctx.globalAlpha = 1;
    ctx.fillStyle = base === '#e0261e' ? '#111' : '#c81e1e';
    const word = LANTERN_WORDS[i % LANTERN_WORDS.length];
    if ([...word].length <= 2) vText(ctx, word, w / 4, 20, 58, h - 40, MINCHO), vText(ctx, word, (w * 3) / 4, 20, 58, h - 40, MINCHO);
    else vText(ctx, word, w / 2, 16, 40, h - 32, MINCHO);
    ctx.restore();
    add('lantern', rc);
  }
  // pink/white bonbori for cherry blossom promenades
  for (let i = 0; i < 4; i++) {
    const w = 128, h = 128;
    const rc = begin(w, h);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#7a2a40'); g.addColorStop(0.15, '#ffc2d4'); g.addColorStop(0.85, '#ffb0c8'); g.addColorStop(1, '#7a2a40');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d0406a';
    for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(20 + k * 22, 64 + Math.sin(k) * 20, 7, 0, 7); ctx.fill(); }
    ctx.restore();
    add('bonbori', rc);
  }

  // --- noren curtains
  for (let i = 0; i < 16; i++) {
    const w = 256, h = 128;
    const rc = begin(w, h);
    const c = r.pick(['#1d2d5c', '#7a1a1a', '#202020', '#5a3a12', '#2c4a2a', '#f0eadc']);
    ctx.fillStyle = c; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = c === '#f0eadc' ? '#7a1a1a' : '#f2ede0';
    const word = r.pick(['ラーメン', 'うどん', 'そば', '寿司', '天ぷら', 'やきとり', 'おでん', '酒', '甘味', '定食', '湯', '居酒屋']);
    hText(ctx, word, w / 2, h * 0.55, 56, w - 30, MINCHO);
    ctx.fillStyle = '#000';
    for (let k = 1; k < 4; k++) ctx.fillRect((w * k) / 4 - 2, 26, 4, h - 26);
    ctx.restore();
    add('noren', rc);
  }

  // --- nobori flags
  for (let i = 0; i < 24; i++) {
    const w = 64, h = 256;
    const rc = begin(w, h);
    const c = r.pick(['#e8262e', '#1d4fbf', '#ffd21f', '#0f8f4f', '#ffffff', '#f27a1a', '#ff4fa3']);
    ctx.fillStyle = c; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = c === '#ffffff' || c === '#ffd21f' ? '#d8262e' : '#ffffff';
    vText(ctx, r.pick(['営業中', 'ラーメン', '大特価', '焼肉', '新発売', '生ビール', 'ランチ', '祭', 'セール', 'たこ焼']), w / 2, 10, 40, h - 20, GOTHIC);
    ctx.restore();
    add('nobori', rc);
  }
  await tick(0.65);

  // --- convenience store sign bands
  for (const k of KONBINI) {
    const w = 768, h = 96;
    const rc = begin(w, h);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
    const sh = h / 6;
    k.stripes.forEach((c, j) => { ctx.fillStyle = c; ctx.fillRect(0, h - sh * (3 - j), w, sh); });
    ctx.fillStyle = k.bg; ctx.fillRect(0, 0, 260, h - sh * 3);
    ctx.fillStyle = k.text;
    hText(ctx, k.name, 130, (h - sh * 3) / 2, 40, 240, LATIN, '900');
    ctx.fillStyle = '#333';
    hText(ctx, k.jp, 500, (h - sh * 3) / 2, 34, 400, GOTHIC);
    ctx.restore();
    add('konbini', rc, 'konbini_' + k.name);
  }

  // --- station name boards (only where the transit network has none with the neighbouring
  // stations on: those are made with the transit signs below)
  const NB0 = transit ? stationNeighbours(transit) : {};
  for (const s of STATIONS) {
    if (NB0[s.id]) continue;
    const w = 512, h = 128;
    const rc = begin(w, h);
    ctx.fillStyle = '#f8f8f6'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2e9a3a'; ctx.fillRect(0, h - 26, w, 10);
    ctx.fillStyle = '#111';
    hText(ctx, s.jp, w / 2, 46, 64, w - 60, GOTHIC);
    hText(ctx, s.name, w / 2, 98, 26, w - 60, LATIN, '600');
    ctx.restore();
    add('station', rc, 'station_' + s.id);
  }
  // name boards of the other lines' stations (line colour stripe)
  for (const l of RAIL_LINES) {
    if (l.loop) continue;
    for (const s of l.stations || []) {
      const w = 512, h = 128;
      if (!NB0[s.id]) {
        const rc = begin(w, h);
        ctx.fillStyle = '#f8f8f6'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = l.color; ctx.fillRect(0, h - 26, w, 10);
        ctx.fillStyle = '#111';
        hText(ctx, s.jp, w / 2, 46, 64, w - 60, GOTHIC);
        hText(ctx, s.name, w / 2, 98, 26, w - 60, LATIN, '600');
        ctx.restore();
        add('station', rc, 'station_' + s.id);
      }
      // station building sign
      const rb = begin(512, 112);
      ctx.fillStyle = '#20242a'; ctx.fillRect(0, 0, 512, 112);
      ctx.fillStyle = l.color; ctx.fillRect(0, 0, 18, 112);
      ctx.fillStyle = '#fff';
      hText(ctx, s.jp + '駅', 262, 46, 60, 440, GOTHIC);
      hText(ctx, l.jp + '  ' + s.name.toUpperCase() + ' STA.', 262, 92, 22, 440, LATIN, '700');
      ctx.restore();
      add('stationbig', rb, 'stationbig_' + s.id);
    }
  }
  // big station building sign (green line, white text)
  for (const s of STATIONS) {
    const w = 512, h = 112;
    const rc = begin(w, h);
    ctx.fillStyle = '#163a24'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#3fbf5f'; ctx.fillRect(0, 0, 18, h);
    ctx.fillStyle = '#fff';
    hText(ctx, s.jp + '駅', w / 2 + 6, 46, 60, w - 70, GOTHIC);
    hText(ctx, s.name.toUpperCase() + ' STA.', w / 2 + 6, 92, 22, w - 70, LATIN, '700');
    ctx.restore();
    add('stationbig', rc, 'stationbig_' + s.id);
  }

  // --- vending machine fronts
  for (let i = 0; i < 8; i++) {
    const w = 128, h = 256;
    const rc = begin(w, h);
    const body = r.pick(['#d8262e', '#1d5fbf', '#f2f2f2', '#18a050', '#202020', '#f2a01a']);
    ctx.fillStyle = body; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#eef6ff'; ctx.fillRect(8, 10, w - 16, 150);
    for (let row = 0; row < 4; row++) {
      for (let k = 0; k < 7; k++) {
        ctx.fillStyle = r.pick(['#d8262e', '#2a6bff', '#ffd21f', '#00a86b', '#8a5a2a', '#ffffff', '#ff7aa8', '#202020']);
        ctx.fillRect(12 + k * 15, 18 + row * 36, 11, 24);
        ctx.fillStyle = '#4a4a4a'; ctx.fillRect(12 + k * 15, 44 + row * 36, 11, 3);
      }
    }
    ctx.fillStyle = '#222'; ctx.fillRect(14, 172, w - 28, 30);
    ctx.fillStyle = '#ffcf3a'; ctx.fillRect(w - 40, 178, 16, 18);
    ctx.fillStyle = '#111'; ctx.fillRect(18, 214, w - 36, 32);
    ctx.restore();
    add('vending', rc);
  }

  // --- road signs (round/triangle) on transparent
  const roadSigns = [
    (c) => { c.fillStyle = '#d0201e'; c.beginPath(); c.moveTo(8, 10); c.lineTo(120, 10); c.lineTo(64, 116); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.font = `bold 26px ${GOTHIC}`; c.textAlign = 'center'; c.fillText('止まれ', 64, 48); },
    (c) => { c.fillStyle = '#d0201e'; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(20, 54, 88, 20); },
    (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); c.strokeStyle = '#d0201e'; c.lineWidth = 12; c.stroke(); c.fillStyle = '#1d3fbf'; c.font = `bold 56px ${LATIN}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(r.pick(['30', '40', '50', '20']), 64, 66); },
    (c) => { c.fillStyle = '#1d4fbf'; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(64, 20); c.lineTo(92, 60); c.lineTo(72, 60); c.lineTo(72, 106); c.lineTo(56, 106); c.lineTo(56, 60); c.lineTo(36, 60); c.closePath(); c.fill(); },
    (c) => { c.fillStyle = '#1d4fbf'; c.fillRect(6, 6, 116, 116); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(20, 110); c.lineTo(64, 18); c.lineTo(108, 110); c.closePath(); c.fill(); c.fillStyle = '#1d4fbf'; c.fillRect(40, 70, 48, 10); },
    (c) => { c.fillStyle = '#ffd21f'; c.beginPath(); c.moveTo(64, 4); c.lineTo(124, 64); c.lineTo(64, 124); c.lineTo(4, 64); c.closePath(); c.fill(); c.fillStyle = '#111'; c.font = `bold 40px ${LATIN}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', 64, 66); },
  ];
  for (const fn of roadSigns) {
    const rc = begin(128, 128);
    ctx.clearRect(0, 0, 128, 128);
    fn(ctx);
    ctx.restore();
    add('roadsign', rc);
  }

  // --- painted road text (white on transparent)
  for (const t of ['止まれ', '徐行', 'スクールゾーン', '通学路', 'バス', 'タクシー', 'バス専用']) {
    const w = 128, h = 384;
    const rc = begin(w, h);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = t === 'スクールゾーン' || t === '通学路' ? '#f6d23a' : '#f2f2ee';
    ctx.save(); ctx.scale(1, 1.0);
    vText(ctx, t, w / 2, 8, 110, h - 16, GOTHIC);
    ctx.restore();
    ctx.restore();
    add('roadtext', rc, 'roadtext_' + t);
  }

  // --- wooden kanban (old town shop boards)
  for (let i = 0; i < 20; i++) {
    const w = 320, h = 96;
    const rc = begin(w, h);
    ctx.fillStyle = r.pick(['#3a2414', '#5a3a1e', '#2a1a10', '#e8dcc0']);
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c9a050'; ctx.lineWidth = 4; ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = ctx.fillStyle === '#e8dcc0' ? '#2a1a10' : r.pick(['#f2e6c8', '#e8c060']);
    hText(ctx, KANBAN_WORDS[i % KANBAN_WORDS.length], w / 2, h / 2 + 2, 60, w - 40, MINCHO);
    ctx.restore();
    add('kanban', rc);
  }

  // --- rooftop company signs (white/blue/red letters on transparent-ish dark)
  for (const name of COMPANIES) {
    const w = 512, h = 96;
    const rc = begin(w, h);
    ctx.fillStyle = '#0d0f14'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = r.pick(['#ffffff', '#ff3b3b', '#3bb0ff', '#ffd23b']);
    hText(ctx, name, w / 2, h / 2, 70, w - 20, GOTHIC);
    ctx.restore();
    add('company', rc);
  }

  // --- gate signs (entertainment district arches)
  for (const t of ['一番街', 'さくら通り', 'セントラルロード', 'ゴールデン街', '思い出横丁', '仲見世', 'センター街', '中央通り']) {
    const w = 640, h = 112;
    const rc = begin(w, h);
    ctx.fillStyle = '#120808'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 6; ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 12;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#ff3a3a';
    hText(ctx, t, w / 2, h / 2 + 4, 72, w - 60, GOTHIC);
    ctx.restore();
    add('gate', rc, 'gate_' + t);
  }

  // --- district plaques (for small area maps)
  for (const d of DISTRICTS) {
    const w = 256, h = 96;
    const rc = begin(w, h);
    ctx.fillStyle = '#1b3a6b'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    hText(ctx, d.jp, w / 2, 38, 44, w - 20, GOTHIC);
    hText(ctx, d.name, w / 2, 78, 20, w - 20, LATIN, '600');
    ctx.restore();
    add('plaque', rc, 'plaque_' + d.id);
  }

  // --- small posters / stickers
  for (let i = 0; i < 30; i++) {
    const w = 96, h = 128;
    const rc = begin(w, h);
    const c = r.pick(['#ffd21f', '#ff3b6b', '#29d8ff', '#ffffff', '#3bff9a', '#ff8a1f']);
    ctx.fillStyle = c; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#111';
    hText(ctx, r.pick(AD_LINES), w / 2, 30, 22, w - 10, GOTHIC);
    ctx.fillStyle = r.pick(['#111', '#d8262e', '#1d4fbf']);
    ctx.fillRect(10, 50, w - 20, 50);
    ctx.fillStyle = '#fff';
    hText(ctx, r.pick(BRANDS), w / 2, 75, 20, w - 24, LATIN, '800');
    ctx.restore();
    add('poster', rc);
  }

  // --- clock face
  {
    const rc = begin(128, 128);
    ctx.fillStyle = '#20242a'; ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#f4f0e4'; ctx.beginPath(); ctx.arc(64, 64, 58, 0, 7); ctx.fill();
    ctx.fillStyle = '#222';
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; ctx.fillRect(64 + Math.sin(a) * 48 - 2, 64 - Math.cos(a) * 48 - 4, 4, 8); }
    ctx.restore();
    add('clock', rc);
  }
  // --- "P" parking sign and misc icons
  {
    const rc = begin(128, 128);
    ctx.fillStyle = '#1d4fbf'; ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#fff'; ctx.font = `900 100px ${LATIN}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('P', 64, 70);
    ctx.restore();
    add('parking', rc);
    const rc2 = begin(256, 128);
    ctx.fillStyle = '#ffd21f'; ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#111'; hText(ctx, '空', 50, 64, 80, 80, GOTHIC);
    hText(ctx, '24時間 ¥300', 160, 64, 34, 170, GOTHIC);
    ctx.restore();
    add('coinparking', rc2);
    const rc3 = begin(128, 128);
    ctx.fillStyle = '#d0201e'; ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#fff'; hText(ctx, '〒', 64, 64, 90, 100, GOTHIC);
    ctx.restore();
    add('post', rc3);
    const rc4 = begin(256, 96);
    ctx.fillStyle = '#f4f4f4'; ctx.fillRect(0, 0, 256, 96);
    ctx.fillStyle = '#1d3f9f'; hText(ctx, '交番', 128, 40, 50, 200, GOTHIC);
    hText(ctx, 'KOBAN', 128, 80, 22, 200, LATIN, '700');
    ctx.restore();
    add('koban', rc4);
    const rc5 = begin(192, 64);
    ctx.fillStyle = '#ffd21f'; ctx.fillRect(0, 0, 192, 64);
    ctx.fillStyle = '#111'; hText(ctx, 'TAXI', 96, 34, 44, 170, LATIN, '900');
    ctx.restore();
    add('taxi', rc5);
  }
  // --- subway entrance sign (a generic mark, not any real operator's)
  // --- footbridge name plates
  for (const t of ['中央歩道橋', '駅前歩道橋', '北口歩道橋', '本町歩道橋', '新町歩道橋', '桜橋歩道橋']) {
    const rc = begin(320, 72);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 320, 72);
    ctx.fillStyle = '#1b3a6b'; ctx.fillRect(4, 4, 312, 64);
    ctx.fillStyle = '#fff'; hText(ctx, t, 160, 38, 44, 290, GOTHIC);
    ctx.restore();
    add('hodo', rc);
  }
  // --- LED screen placeholder (actual content animated in shader)
  {
    const rc = begin(64, 64, 1);
    ctx.fillStyle = '#050505'; ctx.fillRect(0, 0, 64, 64);
    ctx.restore();
    add('screenbase', rc);
  }
  // --- shrine plaques / ema / omikuji
  for (const t of ['神社', '稲荷', '八幡宮', '天満宮', '寺']) {
    const rc = begin(96, 256);
    ctx.fillStyle = '#1b1b1b'; ctx.fillRect(0, 0, 96, 256);
    ctx.strokeStyle = '#c9a050'; ctx.lineWidth = 5; ctx.strokeRect(6, 6, 84, 244);
    ctx.fillStyle = '#e8c868';
    vText(ctx, t, 48, 16, 60, 224, MINCHO);
    ctx.restore();
    add('shrineplaque', rc);
  }
  // --- trains and buses: route plates, stop boards, destination displays
  if (transit) {
    const amber = '#ffb21e';
    for (const r of transit.buses) {
      // route number plate (the line colour, the route code)
      const rc = begin(192, 96, 0.6);
      ctx.fillStyle = '#f4f4f0'; ctx.fillRect(0, 0, 192, 96);
      ctx.fillStyle = r.color; roundRect(ctx, 6, 6, 180, 84, 14); ctx.fill();
      ctx.fillStyle = '#fff'; hText(ctx, r.code, 96, 50, 54, 166, GOTHIC);
      ctx.restore();
      add('busplate', rc, 'busplate_' + r.id);
      // the amber LED destination over the windscreen, for each way round
      r.ends.forEach((end, k) => {
        const rd = begin(512, 64, 0.6);
        ctx.fillStyle = '#0c0b08'; ctx.fillRect(0, 0, 512, 64);
        ctx.fillStyle = amber;
        hText(ctx, r.code, 66, 34, 44, 116, GOTHIC);
        hText(ctx, end.jp + ' 行', 250, 24, 30, 250, GOTHIC);
        hText(ctx, 'for ' + end.name, 250, 51, 17, 250, LATIN, '700');
        hText(ctx, '市バス', 458, 34, 24, 80, GOTHIC);
        ctx.restore();
        add('busdest', rd, 'busdest_' + r.id + '_' + k);
      });
    }
    // bus stop name boards: the stop's name in both scripts and the routes calling there
    for (const q of transit.busStops) {
      const w = 320, h = 200;
      const rc = begin(w, h, 0.45);
      ctx.fillStyle = '#fbfbf8'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1d5fbf'; ctx.fillRect(0, 0, w, 44);
      ctx.fillStyle = '#fff'; hText(ctx, 'バス停  BUS STOP', w / 2, 23, 24, w - 30, GOTHIC);
      ctx.fillStyle = '#111'; hText(ctx, q.name.jp, w / 2, 86, 40, w - 26, GOTHIC);
      ctx.fillStyle = '#333'; hText(ctx, q.name.name, w / 2, 122, 19, w - 26, LATIN, '700');
      const rs = q.routes, bw = Math.min(92, (w - 20) / rs.length - 6);
      rs.forEach((r, i) => {
        const bx = w / 2 - (rs.length * (bw + 6) - 6) / 2 + i * (bw + 6);
        ctx.fillStyle = r.color; roundRect(ctx, bx, 144, bw, 44, 8); ctx.fill();
        ctx.fillStyle = '#fff'; hText(ctx, r.code, bx + bw / 2, 167, 26, bw - 8, GOTHIC);
      });
      ctx.restore();
      add('busstop', rc, 'busstop_' + q.id);
    }
    // station nameboards with the stations either side: two faces per station, the next
    // station on the right (k 0) or on the left (k 1), whichever way the board is read
    const NB = stationNeighbours(transit);
    for (const id in NB) {
      const { st, prev, next, color } = NB[id];
      const nm = (q) => q ? { jp: q.jp || '', en: q.name && q.name.name !== undefined ? q.name.name : q.name || '' } : null;
      const me = nm(st);
      for (const k of [0, 1]) {
        const w = 512, h = 140;
        const rc = begin(w, h, 0.55);
        ctx.fillStyle = '#f8f8f6'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#111';
        hText(ctx, me.jp, w / 2, 44, 60, w - 70, GOTHIC);
        hText(ctx, me.en, w / 2, 86, 22, w - 70, LATIN, '600');
        ctx.fillStyle = color; ctx.fillRect(0, 104, w, 36);
        const R = nm(k === 0 ? next : prev), Lf = nm(k === 0 ? prev : next);
        ctx.fillStyle = '#fff';
        if (Lf) { ctx.textAlign = 'left'; ctx.font = `bold 15px ${GOTHIC}`; ctx.textBaseline = 'middle'; ctx.fillText('◀ ' + Lf.jp, 10, 114); ctx.font = `600 12px ${LATIN}`; ctx.fillText(Lf.en, 26, 131); }
        if (R) { ctx.textAlign = 'right'; ctx.font = `bold 15px ${GOTHIC}`; ctx.textBaseline = 'middle'; ctx.fillText(R.jp + ' ▶', w - 10, 114); ctx.font = `600 12px ${LATIN}`; ctx.fillText(R.en, w - 26, 131); }
        ctx.textAlign = 'center';
        ctx.restore();
        const e = add('stationnb', rc, 'stationnb_' + id + '_' + k);
        if (!SIGN_BY_KEY['station_' + id]) SIGN_BY_KEY['station_' + id] = e;
      }
    }
    // tram stops: the name in both scripts, the line's number and colour
    for (const q of transit.tram.stops) {
      const w = 336, h = 118, rc = begin(w, h, 0.5), c = q.line.color;
      ctx.fillStyle = '#f7f5ee'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = c; ctx.fillRect(0, h - 20, w, 20);
      ctx.beginPath(); ctx.arc(48, 49, 34, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; hText(ctx, q.line.code, 48, 52, 50, 50, LATIN, '800');
      ctx.fillStyle = '#16181a'; hText(ctx, q.name.jp, 206, 38, 46, 230, GOTHIC); hText(ctx, q.name.name, 206, 78, 24, 230, LATIN, '700');
      ctx.restore(); add('tramstop', rc, 'tramstop_' + q.id);
    }
    // the tram map in the timetable frames: the four lines as a grid, the stops as dots
    {
      const w = 300, h = 284, rc = begin(w, h, 0.62), X = (x) => 26 + (x + 1476) / 2760 * 248, Z = (z) => 44 + (z + 1290) / 2720 * 200;
      ctx.fillStyle = '#f7f5ee'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#2c3230'; ctx.fillRect(0, 0, w, 30); ctx.fillStyle = '#fff'; hText(ctx, '市電路線図  TRAM MAP', w / 2, 16, 18, w - 20, GOTHIC);
      for (const l of transit.tram.lines) {
        const q = transit.tram.stops.filter((s) => s.line === l), a = q[0], b = q[q.length - 1]; ctx.strokeStyle = l.color; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(X(a.x), Z(a.z)); ctx.lineTo(X(b.x), Z(b.z)); ctx.stroke();
        for (const s of q) { ctx.fillStyle = '#fff'; ctx.strokeStyle = s.x2 ? '#16181a' : l.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X(s.x), Z(s.z), s.x2 ? 7.5 : 5, 0, 7); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = l.color; ctx.beginPath(); ctx.arc(l.axis === 'x' ? 12 : X(a.x), l.axis === 'x' ? Z(a.z) : 40, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; hText(ctx, l.code, l.axis === 'x' ? 12 : X(a.x), l.axis === 'x' ? Z(a.z) + 1 : 41, 13, 14, LATIN, '800');
      }
      ctx.fillStyle = '#444'; for (let i = 0; i < 2; i++) hText(ctx, ['始発 5:20 ・ 終電 24:40', '4–5 分間隔  every 4–5 min'][i], w / 2, 256 + i * 17, 12, w - 20, GOTHIC);
      ctx.restore(); add('trammap', rc, 'trammap');
    }
    // the underground: name boards for the walls behind the tracks (two faces, the next station on the
    // right or on the left), the boards over the ways in, a strip of every line and the map of all three
    for (const l of transit.metro ? transit.metro.lines : []) {
      const disc = (x, y, r, code, sub) => { ctx.fillStyle = l.color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * 0.74, 0, 7); ctx.fill(); ctx.fillStyle = '#16181a'; hText(ctx, code, x, sub ? y - r * 0.2 : y + 1, r * (sub ? 0.66 : 1), r * 1.3, LATIN, '800'); if (sub) hText(ctx, sub, x, y + r * 0.34, r * 0.6, r * 1.2, LATIN, '800'); };
      l.st.forEach((st, k) => {
        const no = String(k + 1).padStart(2, '0'), prev = l.st[k - 1], next = l.st[k + 1];
        for (const f of [0, 1]) {
          const w = 512, h = 138, rc = begin(w, h, 0.5), R = f ? prev : next, Lf = f ? next : prev; ctx.fillStyle = '#f7f6f1'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = l.color; ctx.fillRect(0, 100, w, 38); disc(50, 50, 38, l.code, no);
          ctx.fillStyle = '#15171a'; hText(ctx, st.name.jp, 290, 38, 50, 330, GOTHIC); hText(ctx, st.name.name, 290, 80, 27, 330, LATIN, '700'); ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.font = `700 19px ${LATIN}`;
          if (Lf) { ctx.textAlign = 'left'; ctx.fillText('◀ ' + Lf.name.name, 12, 120); } if (R) { ctx.textAlign = 'right'; ctx.fillText(R.name.name + ' ▶', w - 12, 120); } ctx.textAlign = 'center'; ctx.restore(); add('metronb', rc, 'metronb_' + st.id + '_' + f);
        }
        const w = 448, h = 100, rc = begin(w, h, 0.52); ctx.fillStyle = '#22272c'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = l.color; ctx.fillRect(0, h - 10, w, 10); disc(46, 45, 34, l.code, no); ctx.fillStyle = '#fff'; hText(ctx, st.name.jp + '駅', 262, 31, 36, 330, GOTHIC); hText(ctx, st.name.name + ' Station', 262, 68, 22, 330, LATIN, '700'); ctx.restore(); add('metroent', rc, 'metroent_' + st.id);
      });
      const w = 1030, h = 100, n = l.st.length, rc = begin(w, h, 0.62); ctx.fillStyle = '#f7f6f1'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = l.color; ctx.fillRect(56, 27, w - 112, 12);
      l.st.forEach((st, k) => { const x = 56 + (w - 112) * k / (n - 1); ctx.fillStyle = '#fff'; ctx.strokeStyle = l.color; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, 33, 13, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#15171a'; hText(ctx, String(k + 1), x, 34, 13, 20, LATIN, '800'); hText(ctx, st.name.jp, x, 62, 17, (w - 112) / (n - 1) - 6, GOTHIC); hText(ctx, st.name.name, x, 82, 13, (w - 112) / (n - 1) - 6, LATIN, '700'); }); ctx.restore(); add('metroline', rc, 'metroline_' + l.id);
    }
    if (transit.metro) {
      const w = 760, h = 226, rc = begin(w, h, 0.8), P = transit.metro.stations, x0 = Math.min(...P.map((q) => q.x)), x1 = Math.max(...P.map((q) => q.x)), z0 = Math.min(...P.map((q) => q.z)), z1 = Math.max(...P.map((q) => q.z)), X = (x) => 60 + (x - x0) / (x1 - x0) * (w - 130), Z = (z) => 42 + (z - z0) / (z1 - z0) * (h - 66);
      ctx.fillStyle = '#f7f6f1'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#2b3136'; ctx.fillRect(0, 0, w, 22); ctx.fillStyle = '#fff'; hText(ctx, '地下鉄路線図   UNDERGROUND MAP', w / 2, 12, 14, w - 30, GOTHIC); ctx.lineJoin = 'round';
      for (const l of transit.metro.lines) { ctx.strokeStyle = l.color; ctx.lineWidth = 6; ctx.beginPath(); l.st.forEach((q, i) => (i ? ctx.lineTo(X(q.x), Z(q.z)) : ctx.moveTo(X(q.x), Z(q.z)))); ctx.stroke(); }
      for (const l of transit.metro.lines) l.st.forEach((q) => { ctx.fillStyle = '#fff'; ctx.strokeStyle = l.color; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X(q.x), Z(q.z), 4.6, 0, 7); ctx.fill(); ctx.stroke(); }); ctx.fillStyle = '#15171a'; const had = new Set(); for (const q of P) { if (had.has(q.name.name)) continue; had.add(q.name.name); hText(ctx, q.name.name, X(q.x), Z(q.z) - 10, 10.5, 90, LATIN, '700'); }
      transit.metro.lines.forEach((l, i) => { ctx.fillStyle = l.color; ctx.beginPath(); ctx.arc(w - 118, h - 48 + i * 17, 6.5, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; hText(ctx, l.code, w - 118, h - 47.5 + i * 17, 9, 12, LATIN, '800'); ctx.fillStyle = '#15171a'; hText(ctx, l.name, w - 62, h - 47 + i * 17, 11, 90, LATIN, '700'); }); ctx.restore(); add('metromap', rc, 'metromap');
    }
    // the yellow exit sign over the platform ends
    {
      const w = 256, h = 72;
      const rc = begin(w, h, 0.6);
      ctx.fillStyle = '#f2c618'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#111';
      hText(ctx, '出口', 74, 38, 40, 110, GOTHIC);
      hText(ctx, 'Exit', 172, 40, 28, 80, LATIN, '800');
      ctx.restore();
      add('exit', rc, 'exitsign');
    }
    // the destination displays of the trains, one per service leg
    for (const r of [...transit.trains, ...transit.trams, ...(transit.metros || [])]) {
      if (r.freight) continue;
      r.legs.forEach((L, i) => {
        const rd = begin(512, 80, 0.6);
        ctx.fillStyle = '#0c0b08'; ctx.fillRect(0, 0, 512, 80);
        ctx.fillStyle = r.color; ctx.fillRect(0, 0, 110, 80);
        ctx.fillStyle = '#fff'; hText(ctx, r.code, 55, 42, 40, 96, LATIN, '800');
        ctx.fillStyle = amber;
        if (r.closed) {
          hText(ctx, r.dirJp, 310, 30, 36, 380, GOTHIC);
          hText(ctx, r.name.toUpperCase() + ' · ' + r.dirName.toUpperCase(), 310, 64, 18, 380, LATIN, '700');
        } else {
          hText(ctx, (L.dest.jp || L.dest.name) + ' 行', 310, 30, 36, 380, GOTHIC);
          hText(ctx, 'FOR ' + L.dest.name.toUpperCase(), 310, 64, 18, 380, LATIN, '700');
        }
        ctx.restore();
        add('traindest', rd, 'traindest_' + r.id + '_' + i);
      });
    }
  }

  if (parks) { const rc = pk.alloc(W - 2, 178); if (!rc) throw new Error('sign atlas full'); pk.used = pk.end - 2; drawParkSigns(ctx, parks, rc, add); }

  await tick(0.9);

  drawEmblems(ctx, W, H, pk.used + 8);
  const gh = EMBLEM_ROWS + drawGlyphs(ctx, W, H, pk.used + 8 + EMBLEM_ROWS, tradeWords());
  const mine = await loadOwnSigns();
  if (typeof window !== 'undefined') { window.__atlasUsed = pk.used; window.__glyphRows = gh; }
  // the colour each of them throws on the street (its mean colour)
  { const k = 16, c = document.createElement('canvas'), w = c.width = W / k, h = c.height = H / k, x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'medium'; x.drawImage(canvas, 0, 0, w, h); const D = x.getImageData(0, 0, w, h).data;
    for (const l of Object.values(SIGNS)) for (const e of l) { let r = 0, g = 0, b = 0, n = 0; const x0 = Math.floor(e.u0 * w), x1 = Math.max(x0 + 1, Math.floor(e.u1 * w)), y0 = Math.floor((1 - e.v1) * h), y1 = Math.max(y0 + 1, Math.floor((1 - e.v0) * h)); for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const q = (j * w + i) * 4; r += (D[q] / 255) ** 2.2; g += (D[q + 1] / 255) ** 2.2; b += (D[q + 2] / 255) ** 2.2; n++; } e.tone = [r / n || 0, g / n || 0, b / n || 0]; } }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData.glyphV = 1 - (pk.used + 8) / H;      // the letters lie below this v (materials.js)
  if (mine) tex.userData.mine = mine;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.needsUpdate = true;
  onProgress && onProgress(1);
  return { texture: onceUploaded(tex) };
}
