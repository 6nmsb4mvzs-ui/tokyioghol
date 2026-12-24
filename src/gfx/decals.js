// Decal atlas: grime, stains, moss and cracks (multiplied onto surfaces) plus cut-out
// posters, stickers, graffiti, manhole covers, litter and leaves.
import * as THREE from 'three';
import { RNG } from '../core/rng.js';
import { onceUploaded } from './textures.js';
import { GOTHIC, MINCHO, LATIN, hText, vText, roundRect } from './signs.js';
import { AD_LINES, BRANDS, NEON_WORDS, EN_WORDS, TENANTS } from '../world/data.js';

// 4096 wide: the 2048 atlas of v0.2 overflowed and silently dropped the posters,
// graffiti, stickers and notices.
const AW = 4096, AH = 4096;
export const DEC = {};   // kind -> [{u0, v0, u1, v1, aspect}]

class Packer {
  constructor() { this.x = 0; this.y = 0; this.row = 0; }
  alloc(w, h) {
    if (this.x + w > AW) { this.x = 0; this.y += this.row + 4; this.row = 0; }
    if (this.y + h > AH) { console.warn('decal atlas full'); return null; }
    const r = { x: this.x, y: this.y, w, h };
    this.x += w + 4;
    this.row = Math.max(this.row, h);
    return r;
  }
}

const NOTICE = ['駐輪禁止', '立入禁止', 'ゴミ捨て禁止', '注意', '工事中', '私有地', '関係者以外', '危険', '募集中', 'テナント募集', '空室あり', '防犯カメラ作動中', 'お知らせ', '迷い猫', '町内会', '夏祭り', '防災訓練', '粗大ごみ'];
const TAGS = ['KAZE', 'RYO', 'ZEN', 'NEO', 'SKY', 'OZ', 'KRUSH', 'TKY', 'MOMO', 'JUN', 'RISE', 'WAVE', 'DUST', 'KOI', 'FUJI', 'ONI', 'HEX', 'YO!'];

export function buildDecalAtlas(renderer) {
  const c = document.createElement('canvas');
  c.width = AW; c.height = AH;
  const g = c.getContext('2d');
  const pk = new Packer();
  const rng = new RNG(4242);
  const add = (kind, w, h, draw) => {
    const r = pk.alloc(w, h);
    if (!r) return;
    g.save();
    g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip();
    g.translate(r.x, r.y);
    draw(g, w, h, rng);
    g.restore();
    (DEC[kind] = DEC[kind] || []).push({ u0: (r.x + 1) / AW, v0: 1 - (r.y + r.h - 1) / AH, u1: (r.x + r.w - 1) / AW, v1: 1 - (r.y + 1) / AH, aspect: w / h });
  };
  const blotch = (x, y, rad, col, a) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
  };

  // ------------------------------------------------ multiply decals (colour = darkening)
  for (let i = 0; i < 6; i++) add('streak', 96, 384, (g, w, h, r) => {
    for (let k = 0; k < 14; k++) {
      const x = r.range(4, w - 8), sw = r.range(2, 9), len = r.range(h * 0.3, h);
      const gr = g.createLinearGradient(0, 0, 0, len);
      const a = r.range(0.25, 0.6);
      gr.addColorStop(0, `rgba(60,52,44,${a})`); gr.addColorStop(1, 'rgba(60,52,44,0)');
      g.fillStyle = gr; g.fillRect(x, 0, sw, len);
    }
    const gr = g.createLinearGradient(0, 0, 0, 30);
    gr.addColorStop(0, 'rgba(50,44,38,0.6)'); gr.addColorStop(1, 'rgba(50,44,38,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, 30);
  });
  for (let i = 0; i < 4; i++) add('rust', 64, 256, (g, w, h, r) => {
    for (let k = 0; k < 6; k++) {
      const x = r.range(8, w - 14), sw = r.range(3, 10), len = r.range(h * 0.4, h);
      const gr = g.createLinearGradient(0, 0, 0, len);
      gr.addColorStop(0, 'rgba(140,70,25,0.75)'); gr.addColorStop(1, 'rgba(150,80,30,0)');
      g.fillStyle = gr; g.fillRect(x, 0, sw, len);
    }
  });
  for (let i = 0; i < 6; i++) add('stain', 256, 256, (g, w, h, r) => {
    for (let k = 0; k < 18; k++) blotch(r.range(50, 206), r.range(50, 206), r.range(20, 90), r.pick(['70,64,56', '80,74,60', '60,60,58']), r.range(0.15, 0.4));
    g.strokeStyle = 'rgba(60,50,40,0.25)'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(128, 128, r.range(70, 110), r.range(60, 100), r.next(), 0, 7); g.stroke();
  });
  for (let i = 0; i < 4; i++) add('moss', 384, 160, (g, w, h, r) => {
    for (let k = 0; k < 120; k++) {
      const y = h - Math.pow(r.next(), 1.8) * h;
      blotch(r.range(0, w), y, r.range(6, 26), r.pick(['54,82,40', '70,92,46', '44,64,34', '84,96,52']), r.range(0.25, 0.6));
    }
  });
  for (let i = 0; i < 3; i++) add('base', 512, 96, (g, w, h, r) => {
    const gr = g.createLinearGradient(0, h, 0, 0);
    gr.addColorStop(0, 'rgba(48,44,38,0.75)'); gr.addColorStop(0.5, 'rgba(60,54,46,0.3)'); gr.addColorStop(1, 'rgba(60,54,46,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 200; k++) { g.fillStyle = `rgba(40,36,30,${r.range(0.1, 0.4)})`; g.fillRect(r.range(0, w), h - Math.pow(r.next(), 2) * h, r.range(1, 4), r.range(1, 4)); }
  });
  for (let i = 0; i < 6; i++) add('crack', 256, 256, (g, w, h, r) => {
    g.strokeStyle = 'rgba(30,28,26,0.85)';
    const branch = (x, y, a, len, wd, depth) => {
      g.lineWidth = wd; g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 6; s++) { a += r.range(-0.6, 0.6); x += Math.cos(a) * len / 6; y += Math.sin(a) * len / 6; g.lineTo(x, y); }
      g.stroke();
      if (depth > 0) for (let b = 0; b < 2; b++) if (r.chance(0.6)) branch(x, y, a + r.range(-1, 1), len * 0.6, wd * 0.6, depth - 1);
    };
    branch(r.range(20, 60), r.range(20, 236), r.range(-0.4, 0.4), 160, 2.5, 3);
  });
  for (let i = 0; i < 4; i++) add('oil', 256, 256, (g, w, h, r) => {
    for (let k = 0; k < 10; k++) blotch(128 + r.range(-50, 50), 128 + r.range(-50, 50), r.range(20, 80), '30,30,34', r.range(0.25, 0.55));
  });
  for (let i = 0; i < 3; i++) add('tire', 512, 128, (g, w, h, r) => {
    g.strokeStyle = 'rgba(30,30,30,0.45)';
    for (let k = 0; k < 2; k++) { g.lineWidth = r.range(12, 20); g.beginPath(); g.moveTo(0, 30 + k * 60 + r.range(-10, 10)); g.bezierCurveTo(170, r.range(10, 120), 340, r.range(10, 120), 512, 30 + k * 60 + r.range(-10, 10)); g.stroke(); }
  });
  for (let i = 0; i < 4; i++) add('apatch', 384, 256, (g, w, h, r) => {
    // darker repaired asphalt with a sealed seam
    g.fillStyle = `rgba(52,52,56,${r.range(0.35, 0.6)})`;
    g.beginPath(); g.moveTo(r.range(10, 40), r.range(10, 40));
    g.lineTo(w - r.range(10, 40), r.range(10, 40)); g.lineTo(w - r.range(10, 40), h - r.range(10, 40)); g.lineTo(r.range(10, 40), h - r.range(10, 40)); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(25,25,28,0.7)'; g.lineWidth = 5; g.stroke();
  });
  for (let i = 0; i < 2; i++) add('gum', 256, 256, (g, w, h, r) => {
    for (let k = 0; k < 40; k++) blotch(r.range(10, 246), r.range(10, 246), r.range(3, 8), '40,40,40', r.range(0.3, 0.6));
  });
  add('puddle', 256, 256, (g, w, h, r) => { for (let k = 0; k < 8; k++) blotch(128 + r.range(-40, 40), 128 + r.range(-40, 40), r.range(40, 90), '40,44,50', 0.35); });

  // ------------------------------------------------ cut-out decals (alpha tested)
  for (let i = 0; i < 8; i++) add('manhole', 256, 256, (g, w, h, r) => {
    const deco = i >= 5;
    g.fillStyle = '#3a3836'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
    g.strokeStyle = '#5a5652'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.stroke();
    if (!deco) {
      const kind = i % 3;
      g.strokeStyle = '#55524e'; g.lineWidth = 6;
      if (kind === 0) for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(128, 128, 20 + k * 16, 0, 7); g.stroke(); }
      else if (kind === 1) { for (let x = -110; x <= 110; x += 22) { g.beginPath(); g.moveTo(128 + x, 20); g.lineTo(128 + x, 236); g.stroke(); g.beginPath(); g.moveTo(20, 128 + x); g.lineTo(236, 128 + x); g.stroke(); } }
      else { for (let a = 0; a < 12; a++) { g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a / 12 * 6.283) * 110, 128 + Math.sin(a / 12 * 6.283) * 110); g.stroke(); } }
      g.fillStyle = '#2a2826'; g.beginPath(); g.arc(128, 128, 22, 0, 7); g.fill();
      g.fillStyle = '#6a6660'; hText(g, r.pick(['下水', '汚水', '雨水', '東京都', '消火栓', 'ガス']), 128, 128, 22, 40, GOTHIC);
    } else {
      // colourful city-flower cover
      g.fillStyle = r.pick(['#3a6a9a', '#4a8a5a', '#9a5a7a']); g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill();
      for (let p = 0; p < 5; p++) {
        const a = p / 5 * 6.283;
        g.fillStyle = r.pick(['#f0a8c0', '#f4d24a', '#f2f0e8']);
        g.beginPath(); g.ellipse(128 + Math.cos(a) * 40, 128 + Math.sin(a) * 40, 34, 20, a, 0, 7); g.fill();
      }
      g.fillStyle = '#f4d24a'; g.beginPath(); g.arc(128, 128, 18, 0, 7); g.fill();
      g.strokeStyle = '#2a2826'; g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke();
    }
  });
  for (let i = 0; i < 2; i++) add('drain', 256, 96, (g, w, h) => {
    g.fillStyle = '#4a4846'; roundRect(g, 0, 0, w, h, 6); g.fill();
    g.fillStyle = '#141414';
    for (let x = 14; x < w - 10; x += 16) g.fillRect(x, 12, 8, h - 24);
  });
  for (let i = 0; i < 4; i++) add('hatch', 128, 128, (g, w, h, r) => {
    const col = ['#6a6662', '#3a6aa8', '#c8a020', '#5a5652'][i];
    g.fillStyle = '#4a4846'; g.fillRect(0, 0, w, h);
    g.fillStyle = col; g.fillRect(8, 8, w - 16, h - 16);
    g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 3;
    for (let k = 20; k < w - 16; k += 14) { g.beginPath(); g.moveTo(k, 14); g.lineTo(k, h - 14); g.stroke(); }
    g.fillStyle = '#f0f0f0'; hText(g, ['仕切弁', '量水器', 'ガス', '点検口'][i], 64, 64, 24, 100, GOTHIC);
  });
  const leaf = (g, x, y, s, a, col, kind) => {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col;
    g.beginPath();
    if (kind === 'ginkgo') { g.moveTo(0, 0); g.arc(0, 0, s, -2.4, -0.7); g.closePath(); }
    else g.ellipse(0, 0, s, s * 0.45, 0, 0, 7);
    g.fill(); g.restore();
  };
  for (let i = 0; i < 4; i++) add('leaves', 256, 256, (g, w, h, r) => {
    const kind = i === 0 ? 'ginkgo' : 'leaf';
    const cols = i === 0 ? ['#e8c030', '#f0d040', '#d8a820'] : i === 1 ? ['#8a5a2a', '#a06a30', '#6a4a2a'] : i === 2 ? ['#c84a2a', '#e07030', '#a83a20'] : ['#5a7a3a', '#8a7a3a', '#6a5a30'];
    for (let k = 0; k < 40; k++) leaf(g, r.range(10, 246), r.range(10, 246), r.range(7, 13), r.next() * 6.3, r.pick(cols), kind);
  });
  add('petals', 256, 256, (g, w, h, r) => { for (let k = 0; k < 90; k++) leaf(g, r.range(6, 250), r.range(6, 250), r.range(3, 6), r.next() * 6.3, r.pick(['#f8c8d8', '#f4b0c8', '#fff0f4']), 'leaf'); });
  for (let i = 0; i < 6; i++) add('litter', 128, 128, (g, w, h, r) => {
    const k = i;
    if (k === 0) { g.fillStyle = '#ecebe6'; g.beginPath(); for (let a = 0; a < 9; a++) { const rr = r.range(25, 45); g.lineTo(64 + Math.cos(a / 9 * 6.28) * rr, 64 + Math.sin(a / 9 * 6.28) * rr); } g.fill(); g.strokeStyle = 'rgba(0,0,0,0.15)'; g.stroke(); }
    else if (k === 1) { g.save(); g.translate(64, 64); g.rotate(r.next() * 3); g.fillStyle = r.pick(['#ffd84a', '#ff6a8a', '#6ac8ff']); g.fillRect(-36, -26, 72, 52); g.fillStyle = '#222'; for (let l = 0; l < 4; l++) g.fillRect(-28, -18 + l * 11, r.range(30, 56), 4); g.restore(); }
    else if (k === 2) { g.save(); g.translate(64, 64); g.rotate(r.next() * 3); g.fillStyle = r.pick(['#c82828', '#c8c8cc', '#2a6ac8']); g.fillRect(-30, -12, 60, 24); g.fillStyle = '#e0e0e0'; g.fillRect(-30, -12, 8, 24); g.restore(); }
    else if (k === 3) { for (let b = 0; b < 7; b++) { g.save(); g.translate(r.range(20, 108), r.range(20, 108)); g.rotate(r.next() * 6); g.fillStyle = '#f0ece0'; g.fillRect(-10, -2.5, 15, 5); g.fillStyle = '#d88a40'; g.fillRect(5, -2.5, 6, 5); g.restore(); } }
    else if (k === 4) { g.save(); g.translate(64, 64); g.rotate(r.next() * 3); g.fillStyle = '#a07850'; g.fillRect(-50, -36, 100, 72); g.strokeStyle = '#7a5838'; g.lineWidth = 3; g.strokeRect(-50, -36, 100, 72); g.beginPath(); g.moveTo(-50, 0); g.lineTo(50, 0); g.stroke(); g.restore(); }
    else { for (let b = 0; b < 5; b++) { g.fillStyle = r.pick(['#c0c0c0', '#e0c040', '#d04040']); g.beginPath(); g.arc(r.range(20, 108), r.range(20, 108), 6, 0, 7); g.fill(); } }
  });
  for (let i = 0; i < 18; i++) add('poster', 192, 272, (g, w, h, r) => {
    const bg = r.pick(['#f4e04a', '#e83a4a', '#2a5ad8', '#1a1a1a', '#f4f0e8', '#ff8a2a', '#3ab87a', '#c84ad8', '#f0a8c0']);
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    const fg = bg === '#f4f0e8' || bg === '#f4e04a' || bg === '#f0a8c0' ? '#1a1a1a' : '#ffffff';
    const kind = i % 4;
    if (kind === 0) { g.fillStyle = r.pick(['#ffffff', '#1a1a1a', '#ff3a5a', '#2ad1ff']); g.beginPath(); g.arc(w / 2, h * 0.42, w * 0.32, 0, 7); g.fill(); }
    else if (kind === 1) { for (let k = 0; k < 6; k++) { g.fillStyle = r.pick(['#ff3a5a', '#ffd84a', '#2ad1ff', '#ffffff', '#1a1a1a']); g.fillRect(r.range(0, w - 60), r.range(30, h - 120), r.range(30, 90), r.range(20, 80)); } }
    else if (kind === 2) { g.fillStyle = fg; vText(g, r.pick(NEON_WORDS.concat(TENANTS)), w * 0.3, 20, 52, h - 90, MINCHO); }
    else { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, r.pick(['#ff4a8a', '#4a8aff', '#8a4aff'])); gr.addColorStop(1, '#1a1030'); g.fillStyle = gr; g.fillRect(0, 0, w, h * 0.7); g.fillStyle = 'rgba(0,0,0,0.6)'; g.beginPath(); g.ellipse(w / 2, h * 0.55, 40, 70, 0, 0, 7); g.fill(); g.beginPath(); g.arc(w / 2, h * 0.3, 26, 0, 7); g.fill(); }
    g.fillStyle = fg;
    hText(g, r.pick(AD_LINES), w / 2, h - 58, 30, w - 20, GOTHIC);
    g.font = `800 18px ${LATIN}`; hText(g, r.pick(BRANDS) + ' ' + r.pick(EN_WORDS), w / 2, h - 24, 18, w - 24, LATIN, '800');
    if (r.chance(0.4)) { // torn corner
      g.globalCompositeOperation = 'destination-out';
      g.beginPath(); const tx = r.chance(0.5) ? 0 : w; g.moveTo(tx, h); for (let k = 0; k < 8; k++) g.lineTo(tx + (tx ? -1 : 1) * r.range(10, 90), h - k * r.range(6, 14)); g.lineTo(tx, h - 110); g.fill();
      g.globalCompositeOperation = 'source-over';
    }
    if (r.chance(0.5)) { g.fillStyle = 'rgba(255,255,240,0.35)'; g.fillRect(0, 0, w, h); } // sun-faded
  });
  for (let i = 0; i < 16; i++) add('sticker', 96, 96, (g, w, h, r) => {
    const col = r.pick(['#ff3a5a', '#ffd84a', '#2ad1ff', '#ffffff', '#1a1a1a', '#3ab87a', '#ff8a2a', '#c84ad8']);
    const fg = col === '#ffffff' || col === '#ffd84a' ? '#1a1a1a' : '#ffffff';
    g.fillStyle = col;
    if (i % 3 === 0) { g.beginPath(); g.arc(48, 48, 44, 0, 7); g.fill(); }
    else if (i % 3 === 1) { roundRect(g, 4, 18, 88, 60, 10); g.fill(); }
    else { g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? 22 : 46; g.lineTo(48 + Math.cos(k / 10 * 6.283) * rr, 48 + Math.sin(k / 10 * 6.283) * rr); } g.fill(); }
    g.fillStyle = fg;
    hText(g, r.pick(TAGS.concat(['ROCK', 'LIVE', 'SK8', 'PUNK', 'JAZZ', 'DJ', '★', '音'])), 48, 50, 26, 76, LATIN, '900');
  });
  for (let i = 0; i < 10; i++) add('graffiti', 512, 192, (g, w, h, r) => {
    const word = r.pick(TAGS);
    const fill = r.pick(['#ff3a8a', '#3ad1ff', '#ffd83a', '#7aff5a', '#ff7a2a', '#c86aff', '#f0f0f0']);
    const line = r.pick(['#1a1a1a', '#ffffff', '#2a2a6a']);
    g.save(); g.translate(w / 2, h / 2 + 10); g.rotate(r.range(-0.12, 0.12));
    g.font = `900 ${Math.min(150, 900 / word.length)}px ${LATIN}`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 22; g.strokeStyle = line; g.strokeText(word, 0, 0);
    g.fillStyle = fill; g.fillText(word, 0, 0);
    g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.5)'; g.strokeText(word, -3, -4);
    g.restore();
    g.fillStyle = fill;
    for (let k = 0; k < 6; k++) { const x = r.range(80, w - 80); g.fillRect(x, h * 0.7, 3, r.range(10, 50)); }
    if (i % 3 === 0) { // painted-over patch
      g.fillStyle = r.pick(['#b8b4aa', '#a8a49a', '#c4c0b4']);
      g.fillRect(r.range(0, w * 0.4), r.range(0, h * 0.3), r.range(w * 0.3, w * 0.6), r.range(h * 0.4, h * 0.8));
    }
  });
  for (let i = 0; i < 8; i++) add('notice', 160, 224, (g, w, h, r) => {
    g.fillStyle = r.pick(['#f8f6f0', '#fff8c8', '#f0f4f8', '#fff0f0']); g.fillRect(0, 0, w, h);
    g.fillStyle = r.pick(['#c82828', '#1a1a1a', '#2a4ab8']);
    hText(g, r.pick(NOTICE), w / 2, 36, 26, w - 20, GOTHIC);
    g.fillStyle = '#3a3a3a';
    for (let l = 0; l < 8; l++) g.fillRect(14, 72 + l * 16, r.range(60, w - 28), 4);
    if (r.chance(0.5)) { g.strokeStyle = '#c82828'; g.lineWidth = 3; g.beginPath(); g.arc(w - 34, h - 34, 18, 0, 7); g.stroke(); }
    g.fillStyle = 'rgba(200,200,200,0.8)'; g.fillRect(w / 2 - 20, 0, 40, 8);
  });
  for (let i = 0; i < 4; i++) add('peel', 256, 256, (g, w, h, r) => {
    // flaking paint revealing the older layer underneath
    const base = r.pick(['#cfc8bc', '#bcc4c8', '#d8d0c0', '#a8b0a8']);
    g.fillStyle = base;
    g.beginPath();
    for (let a = 0; a < 18; a++) { const rr = r.range(50, 118); g.lineTo(128 + Math.cos(a / 18 * 6.28) * rr, 128 + Math.sin(a / 18 * 6.28) * rr); }
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(70,64,56,0.6)'; g.lineWidth = 3; g.stroke();
    for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(90,84,74,${r.range(0.1, 0.3)})`; g.fillRect(r.range(40, 216), r.range(40, 216), r.range(2, 8), r.range(2, 8)); }
  });
  for (let i = 0; i < 2; i++) add('brick', 256, 192, (g, w, h, r) => {
    // broken plaster exposing brick
    g.save();
    g.beginPath();
    for (let a = 0; a < 16; a++) { const rr = r.range(55, 92); g.lineTo(128 + Math.cos(a / 16 * 6.28) * rr * 1.3, 96 + Math.sin(a / 16 * 6.28) * rr); }
    g.closePath(); g.clip();
    g.fillStyle = '#8a8070'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 22) for (let x = -40; x < w; x += 56) g.fillStyle = r.pick(['#8e4a36', '#7a3e2e', '#9a5640']), g.fillRect(x + ((y / 22) % 2 ? 28 : 0) + 2, y + 2, 52, 18);
    g.restore();
    g.strokeStyle = 'rgba(220,214,200,0.9)'; g.lineWidth = 5;
    g.beginPath();
  });
  for (let i = 0; i < 3; i++) add('cpatch', 256, 192, (g, w, h, r) => {
    g.fillStyle = r.pick(['#b4b0a6', '#c0bcb2', '#9c988e']);
    g.beginPath(); g.moveTo(r.range(0, 30), r.range(0, 30));
    for (let k = 0; k < 7; k++) g.lineTo(r.range(20, w - 20), r.range(20, h - 20));
    g.closePath(); g.fill();
    for (let k = 0; k < 120; k++) { g.fillStyle = `rgba(80,76,70,${r.range(0.05, 0.25)})`; g.fillRect(r.range(0, w), r.range(0, h), 3, 3); }
  });
  for (let i = 0; i < 2; i++) add('chalk', 256, 128, (g, w, h, r) => {
    g.strokeStyle = i ? '#f0e050' : '#f4f4f0'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(20, 64); g.lineTo(200, 64); g.lineTo(180, 40); g.moveTo(200, 64); g.lineTo(180, 88); g.stroke();
    g.fillStyle = g.strokeStyle; hText(g, String(r.int(10, 99)) + '-' + r.int(1, 9), 110, 100, 24, 120, LATIN, '700');
  });

  // ------------------------------------------------ greenery (cut-out)
  const ivyLeaf = (g, x, y, s, a, col) => {
    // three-lobed ivy leaf with a darker vein
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, s * 0.35);
    g.quadraticCurveTo(-s * 1.1, s * 0.2, -s * 0.75, -s * 0.45);
    g.quadraticCurveTo(-s * 0.35, -s * 0.35, 0, -s * 1.05);
    g.quadraticCurveTo(s * 0.35, -s * 0.35, s * 0.75, -s * 0.45);
    g.quadraticCurveTo(s * 1.1, s * 0.2, 0, s * 0.35);
    g.fill();
    g.strokeStyle = 'rgba(20,40,10,0.35)'; g.lineWidth = Math.max(1, s * 0.08);
    g.beginPath(); g.moveTo(0, s * 0.3); g.lineTo(0, -s * 0.8); g.stroke();
    g.restore();
  };
  const IVY = [['#3f6a2a', '#4f7d32', '#2f5522', '#5e8c3a'], ['#4a7430', '#5d8a38', '#38602a', '#6f9a44'], ['#3a5e2c', '#2e4e22', '#4b6e34', '#56783a'], ['#5a7a30', '#6e8a3a', '#7a6a2e', '#48682a']];
  for (let i = 0; i < 8; i++) add('ivy', 256, 256, (g, w, h, r) => {
    const cols = IVY[i % 4];
    // stems first
    g.strokeStyle = '#4a3a26'; g.lineWidth = 3;
    for (let k = 0; k < 5; k++) { g.beginPath(); let x = r.range(40, 216), y = 250; g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += r.range(-30, 30); y -= r.range(25, 45); g.lineTo(x, y); } g.stroke(); }
    // dense leaf mass, thinning towards the edges
    for (let k = 0; k < 230; k++) {
      const a = r.next() * 6.283, rr = Math.pow(r.next(), 0.7) * 118;
      const x = 128 + Math.cos(a) * rr * 1.02, y = 128 + Math.sin(a) * rr;
      const sh = 1 - rr / 140;
      ivyLeaf(g, x, y, r.range(9, 17) * (0.7 + sh * 0.5), r.range(-0.7, 0.7) + Math.PI, r.pick(cols));
    }
    // a few sunlit highlights
    for (let k = 0; k < 25; k++) ivyLeaf(g, r.range(30, 226), r.range(30, 226), r.range(7, 11), r.range(2.4, 3.9), '#86a84e');
  });
  for (let i = 0; i < 6; i++) add('vine', 96, 384, (g, w, h, r) => {
    const cols = IVY[i % 4];
    const strands = r.int(3, 5);
    for (let k = 0; k < strands; k++) {
      let x = r.range(20, 76);
      const len = r.range(h * 0.45, h - 6);
      g.strokeStyle = '#4a4026'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, 0);
      const pts = [];
      for (let y = 0; y < len; y += 12) { x += r.range(-3, 3); g.lineTo(x, y); pts.push([x, y]); }
      g.stroke();
      for (const [px, py] of pts) {
        const sz = 9 * (1 - py / h * 0.6);
        ivyLeaf(g, px + r.range(-6, 6), py + r.range(-4, 4), sz * r.range(0.8, 1.3), Math.PI + r.range(-0.9, 0.9), r.pick(cols));
        if (r.chance(0.5)) ivyLeaf(g, px + r.range(-10, 10), py, sz * 0.8, Math.PI + r.range(-1.2, 1.2), r.pick(cols));
      }
    }
    // a top cluster where it spills over the edge
    for (let k = 0; k < 30; k++) ivyLeaf(g, r.range(6, 90), r.range(0, 40), r.range(8, 13), Math.PI + r.range(-0.8, 0.8), r.pick(cols));
  });
  for (let i = 0; i < 6; i++) add('weed', 128, 96, (g, w, h, r) => {
    const cols = ['#5a7a32', '#6e8a3a', '#4a6a2a', '#7a8a40', '#8a9a4a'];
    const n = r.int(14, 26);
    for (let k = 0; k < n; k++) {
      const x0 = 64 + r.range(-26, 26), len = r.range(30, 92), lean = r.range(-40, 40);
      g.strokeStyle = r.pick(cols); g.lineWidth = r.range(2, 4); g.lineCap = 'round';
      g.beginPath(); g.moveTo(x0, h); g.quadraticCurveTo(x0 + lean * 0.3, h - len * 0.6, x0 + lean, h - len); g.stroke();
    }
    if (i % 3 === 0) for (let k = 0; k < 5; k++) { g.fillStyle = r.pick(['#f0e040', '#f4f4f0', '#c070d0']); g.beginPath(); g.arc(r.range(30, 98), r.range(10, 50), r.range(3, 5), 0, 7); g.fill(); }
    if (i % 3 === 1) for (let k = 0; k < 6; k++) ivyLeaf(g, 64 + r.range(-30, 30), h - r.range(4, 30), r.range(7, 11), Math.PI + r.range(-1, 1), r.pick(cols)); // dandelion rosette
  });
  for (let i = 0; i < 4; i++) add('crackweed', 256, 96, (g, w, h, r) => {
    // weeds and moss in a pavement joint, seen from above
    g.strokeStyle = 'rgba(40,36,30,0.5)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, 48 + r.range(-10, 10)); for (let x = 0; x <= w; x += 24) g.lineTo(x, 48 + r.range(-8, 8)); g.stroke();
    for (let k = 0; k < 40; k++) { const x = r.range(8, w - 8); g.fillStyle = r.pick(['#4a6a2a', '#5a7a32', '#6a8a3a', '#3e5a26']); g.beginPath(); g.arc(x, 48 + r.range(-10, 10), r.range(3, 9), 0, 7); g.fill(); }
    for (let k = 0; k < 6; k++) ivyLeaf(g, r.range(20, w - 20), 48 + r.range(-12, 12), r.range(8, 13), r.next() * 6.3, '#5e8a36');
  });

  // ------------------------------------------------ street culture (cut-out)
  for (let i = 0; i < 4; i++) add('mural', 768, 384, (g, w, h, r) => {
    // large commissioned / semi-legal mural: bold shapes, a character, a wave, lettering
    const pal = r.pick([['#ff4a6a', '#ffd23a', '#2ac8ff', '#1a1a2a', '#f4f0e8'], ['#3ad18a', '#1a6aff', '#ff7a2a', '#1a1a1a', '#ffffff'], ['#c84aff', '#ff4ab8', '#3ae0ff', '#24124a', '#fff0a0'], ['#ff6a3a', '#2a3a8a', '#f4c43a', '#e8e0d0', '#1a1a1a']]);
    g.fillStyle = pal[3]; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 7; k++) { g.fillStyle = pal[k % 3]; g.beginPath(); g.arc(r.range(0, w), r.range(0, h), r.range(40, 160), 0, 7); g.fill(); }
    if (i % 2 === 0) {
      // great wave stripes
      g.strokeStyle = pal[4]; g.lineWidth = 10;
      for (let k = 0; k < 6; k++) { g.beginPath(); for (let x = 0; x <= w; x += 20) g.lineTo(x, h * 0.55 + k * 22 + Math.sin(x * 0.02 + k) * 30); g.stroke(); }
    } else {
      // big round character face
      const cx = w * r.range(0.3, 0.7), cy = h * 0.5;
      g.fillStyle = pal[4]; g.beginPath(); g.arc(cx, cy, 120, 0, 7); g.fill();
      g.fillStyle = pal[3]; g.beginPath(); g.arc(cx - 40, cy - 20, 18, 0, 7); g.arc(cx + 40, cy - 20, 18, 0, 7); g.fill();
      g.lineWidth = 10; g.strokeStyle = pal[3]; g.beginPath(); g.arc(cx, cy + 10, 55, 0.2, Math.PI - 0.2); g.stroke();
      g.fillStyle = pal[0]; g.beginPath(); g.arc(cx - 75, cy + 30, 16, 0, 7); g.arc(cx + 75, cy + 30, 16, 0, 7); g.fill();
    }
    g.save(); g.translate(w * 0.5, h * 0.22); g.rotate(r.range(-0.08, 0.08));
    g.font = `900 72px ${LATIN}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 14; g.strokeStyle = pal[3]; const word = r.pick(TAGS) + ' ' + r.pick(['CREW', 'TOKYO', '2026', 'LOVE', 'ART']);
    g.strokeText(word, 0, 0); g.fillStyle = pal[4]; g.fillText(word, 0, 0);
    g.restore();
    // weathered: faded patches and small tags on top
    for (let k = 0; k < 20; k++) { g.fillStyle = `rgba(230,225,215,${r.range(0.05, 0.2)})`; g.fillRect(r.range(0, w), r.range(0, h), r.range(20, 80), r.range(10, 40)); }
    // ragged edge so it reads as paint on a wall
    g.globalCompositeOperation = 'destination-out';
    for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(r.chance(0.5) ? r.range(0, 12) : w - r.range(0, 12), r.range(0, h), r.range(4, 16), 0, 7); g.fill(); }
    g.globalCompositeOperation = 'source-over';
  });
  for (let i = 0; i < 10; i++) add('tag', 256, 96, (g, w, h, r) => {
    // marker / spray tags: single colour, fast handstyle
    const col = r.pick(['#1a1a1a', '#1a1a1a', '#f0f0f0', '#ff3a6a', '#2a6aff', '#c8c8c8', '#5aff4a', '#ffd83a']);
    g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = r.range(4, 8);
    const word = r.pick(TAGS);
    g.save(); g.translate(20, 62); g.rotate(r.range(-0.25, 0.08)); g.transform(1, 0, r.range(-0.5, -0.2), 1, 0, 0);
    g.font = `italic 700 ${r.int(48, 66)}px ${LATIN}`; g.textBaseline = 'middle';
    g.strokeText(word, 0, 0);
    // underline swoosh and a crown or star
    g.beginPath(); g.moveTo(0, 26); g.quadraticCurveTo(90, 40, 200, 18); g.stroke();
    if (r.chance(0.4)) { g.beginPath(); g.moveTo(10, -36); g.lineTo(20, -50); g.lineTo(30, -38); g.lineTo(40, -52); g.lineTo(50, -36); g.stroke(); }
    g.restore();
    if (r.chance(0.5)) for (let k = 0; k < 4; k++) { g.fillStyle = col; g.fillRect(r.range(30, 220), r.range(60, 80), 2, r.range(6, 16)); }
  });
  for (let i = 0; i < 4; i++) add('buff', 384, 192, (g, w, h, r) => {
    // a rectangle of grey/beige paint rolled over old graffiti, slightly off-colour
    g.fillStyle = r.pick(['#b8b4aa', '#c4c0b6', '#a8a8a2', '#cfc6b4', '#9ea4a6']);
    g.beginPath(); g.moveTo(r.range(0, 20), r.range(0, 20));
    g.lineTo(w - r.range(0, 30), r.range(0, 25)); g.lineTo(w - r.range(0, 20), h - r.range(0, 30)); g.lineTo(r.range(0, 30), h - r.range(0, 20)); g.fill();
    for (let k = 0; k < 18; k++) { g.fillStyle = `rgba(255,255,255,${r.range(0.02, 0.07)})`; g.fillRect(0, r.range(0, h), w, r.range(4, 14)); }
    // ghost of the tag underneath
    g.globalAlpha = 0.12; g.font = `900 110px ${LATIN}`; g.fillStyle = '#1a1a1a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(r.pick(TAGS), w / 2, h / 2); g.globalAlpha = 1;
  });
  for (let i = 0; i < 6; i++) add('stickers', 160, 192, (g, w, h, r) => {
    // a slapped cluster of band, skate and political stickers, overlapping
    for (let k = 0; k < r.int(5, 10); k++) {
      const col = r.pick(['#ff3a5a', '#ffd84a', '#2ad1ff', '#ffffff', '#1a1a1a', '#3ab87a', '#ff8a2a', '#c84ad8', '#f4f0e0']);
      const fg = col === '#ffffff' || col === '#ffd84a' || col === '#f4f0e0' ? '#1a1a1a' : '#ffffff';
      g.save(); g.translate(r.range(30, w - 30), r.range(30, h - 30)); g.rotate(r.range(-0.6, 0.6));
      const sw = r.range(36, 70), sh = r.range(24, 50);
      g.fillStyle = col;
      if (r.chance(0.3)) { g.beginPath(); g.arc(0, 0, sw / 2, 0, 7); g.fill(); } else { roundRect(g, -sw / 2, -sh / 2, sw, sh, 4); g.fill(); }
      g.fillStyle = fg; hText(g, r.pick(TAGS.concat(['LIVE', 'SK8', 'PUNK', 'DJ', '★', '音', '祭', 'NO WAR', 'OI!'])), 0, 2, 16, sw - 6, LATIN, '900');
      if (r.chance(0.35)) { g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(-sw / 2, -sh / 2, sw, sh); } // faded / half peeled
      g.restore();
    }
  });
  for (let i = 0; i < 6; i++) add('flyer', 128, 176, (g, w, h, r) => {
    // gig / club flyers: photocopied black-and-white or neon paper
    const neon = r.chance(0.5);
    g.fillStyle = neon ? r.pick(['#ff7ab0', '#ffe84a', '#7aff9a', '#7ad8ff', '#ffa84a']) : '#f0eee6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#141414';
    g.font = `900 30px ${LATIN}`; hText(g, r.pick(['LIVE', 'GIG', 'CLUB', 'PARTY', 'NIGHT', 'FEST']), w / 2, 28, 30, w - 12, LATIN, '900');
    if (r.chance(0.5)) { g.beginPath(); g.arc(w / 2, 82, 30, 0, 7); g.fill(); } else for (let k = 0; k < 5; k++) g.fillRect(r.range(8, w - 40), r.range(50, 110), r.range(20, 50), r.range(8, 30));
    hText(g, r.pick(TAGS) + ' / ' + r.pick(TAGS), w / 2, 130, 16, w - 12, LATIN, '800');
    hText(g, r.int(1, 12) + '.' + r.int(1, 28) + ' ' + r.pick(['SHIBUYA', 'KOENJI', 'SHIMOKITA', 'NAKANO']), w / 2, 152, 13, w - 12, LATIN, '700');
    // staple holes / torn bottom
    g.globalCompositeOperation = 'destination-out';
    if (r.chance(0.6)) { g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 10) g.lineTo(x, h - r.range(0, 24)); g.lineTo(w, h); g.fill(); }
    g.globalCompositeOperation = 'source-over';
  });

  // ------------------------------------------------ small litter (cut-out, on the ground)
  for (let i = 0; i < 3; i++) add('butts', 128, 128, (g, w, h, r) => {
    for (let k = 0; k < r.int(5, 12); k++) {
      g.save(); g.translate(r.range(10, 118), r.range(10, 118)); g.rotate(r.next() * 6.3);
      g.fillStyle = '#ede8dc'; g.fillRect(-7, -2, 10, 4);
      g.fillStyle = r.chance(0.7) ? '#d08a3a' : '#e8e0d0'; g.fillRect(3, -2, 5, 4);
      g.fillStyle = 'rgba(60,50,40,0.8)'; g.fillRect(-8, -2, 1.5, 4);
      g.restore();
    }
    for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(120,115,105,0.6)'; g.beginPath(); g.arc(r.range(10, 118), r.range(10, 118), r.range(1, 3), 0, 7); g.fill(); } // ash
  });
  for (let i = 0; i < 4; i++) add('cans', 128, 128, (g, w, h, r) => {
    // crushed can, bottle caps, a pull tab
    g.save(); g.translate(64, 64); g.rotate(r.next() * 6.3);
    const col = r.pick(['#c8282e', '#2a5ac8', '#e8e8e0', '#2aa04a', '#f0c020', '#1a1a1a']);
    g.fillStyle = col; g.beginPath(); g.moveTo(-28, -10); g.lineTo(-6, -14); g.lineTo(4, -6); g.lineTo(26, -12); g.lineTo(28, 12); g.lineTo(6, 8); g.lineTo(-8, 14); g.lineTo(-28, 10); g.fill();
    g.fillStyle = '#c8c8cc'; g.fillRect(-32, -11, 5, 22); g.fillRect(27, -12, 5, 24);
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(-20, -8, 30, 4);
    g.restore();
    for (let k = 0; k < r.int(1, 4); k++) { g.fillStyle = r.pick(['#c0c0c0', '#e0c040', '#d04040', '#2a6ac8']); g.beginPath(); g.arc(r.range(14, 114), r.range(14, 114), 5, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.3)'; g.stroke(); }
  });
  for (let i = 0; i < 4; i++) add('paper', 128, 128, (g, w, h, r) => {
    // receipts, a flattened cardboard flap, a plastic bag, a flyer
    g.save(); g.translate(64, 64); g.rotate(r.next() * 6.3);
    if (i === 0) { g.fillStyle = '#f4f2ec'; g.fillRect(-12, -40, 24, 80); g.fillStyle = '#9a9a9a'; for (let l = 0; l < 10; l++) g.fillRect(-8, -34 + l * 7, r.range(8, 16), 2); }
    else if (i === 1) { g.fillStyle = '#b08a5a'; g.fillRect(-46, -30, 92, 60); g.strokeStyle = '#8a6a40'; g.lineWidth = 3; g.beginPath(); g.moveTo(-46, 4); g.lineTo(46, 4); g.stroke(); g.fillStyle = '#5a4630'; hText(g, 'FRAGILE', 0, -12, 14, 70, LATIN, '800'); }
    else if (i === 2) { g.fillStyle = 'rgba(240,240,236,0.92)'; g.beginPath(); for (let a = 0; a < 12; a++) { const rr = r.range(22, 44); g.lineTo(Math.cos(a / 12 * 6.28) * rr, Math.sin(a / 12 * 6.28) * rr); } g.fill(); g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(r.range(-30, 30), r.range(-30, 30)); g.lineTo(r.range(-30, 30), r.range(-30, 30)); g.stroke(); } }
    else { g.fillStyle = r.pick(['#ffd84a', '#ff8ab0', '#8ad0ff']); g.fillRect(-30, -40, 60, 80); g.fillStyle = '#222'; for (let l = 0; l < 6; l++) g.fillRect(-24, -30 + l * 11, r.range(20, 48), 4); }
    g.restore();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.needsUpdate = true;
  return onceUploaded(tex);
}
