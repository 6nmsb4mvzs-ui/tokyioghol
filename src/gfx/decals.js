// Decal atlas: grime, stains, moss and cracks (multiplied onto surfaces) plus cut-out
// posters, stickers, graffiti, manhole covers, litter and leaves.
import * as THREE from 'three';
import { RNG } from '../core/rng.js';
import { GOTHIC, MINCHO, LATIN, hText, vText, roundRect } from './signs.js';
import { AD_LINES, BRANDS, NEON_WORDS, EN_WORDS, TENANTS } from '../world/data.js';

const A = 2048;
export const DEC = {};   // kind -> [{u0, v0, u1, v1, aspect}]

class Packer {
  constructor() { this.x = 0; this.y = 0; this.row = 0; }
  alloc(w, h) {
    if (this.x + w > A) { this.x = 0; this.y += this.row + 4; this.row = 0; }
    if (this.y + h > A) return null;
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
  c.width = c.height = A;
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
    (DEC[kind] = DEC[kind] || []).push({ u0: (r.x + 1) / A, v0: 1 - (r.y + r.h - 1) / A, u1: (r.x + r.w - 1) / A, v1: 1 - (r.y + 1) / A, aspect: w / h });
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

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.needsUpdate = true;
  return tex;
}
