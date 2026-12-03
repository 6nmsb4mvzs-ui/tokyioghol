// Procedurally painted texture array for the whole city.
// Every surface layer is drawn with canvas 2D into four planes:
//   albedo (rgb) + gloss (a)         -> 512px albedo array
//   emissive (rgb) + lit threshold(a) -> 256px emissive array
// The threshold lets each building decide which windows are lit at night.
import * as THREE from 'three';
import { RNG } from '../core/rng.js';

const S = 512;     // albedo layer resolution
const ES = 256;    // emissive layer resolution

export const L = {};          // name -> layer index
export const LAYER_META = []; // per layer: { name, bays, floors, tile }

const defs = [];
function def(name, meta, draw) {
  L[name] = defs.length;
  LAYER_META.push({ name, ...meta });
  defs.push({ name, draw });
}

// ---------------------------------------------------------------- helpers
class Painter {
  constructor() {
    this.cA = mk(S); this.a = this.cA.getContext('2d', { willReadFrequently: true });
    this.cG = mk(S); this.g = this.cG.getContext('2d', { willReadFrequently: true });
    this.cE = mk(S); this.e = this.cE.getContext('2d', { willReadFrequently: true });
    this.cH = mk(S); this.h = this.cH.getContext('2d', { willReadFrequently: true });
    this.cEs = mk(ES); this.es = this.cEs.getContext('2d', { willReadFrequently: true });
    this.cHs = mk(ES); this.hs = this.cHs.getContext('2d', { willReadFrequently: true });
  }
  reset(seed) {
    this.rng = new RNG(seed);
    for (const c of [this.a, this.g, this.e, this.h]) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
    }
    this.a.fillStyle = '#808080'; this.a.fillRect(0, 0, S, S);
    this.g.fillStyle = '#000'; this.g.fillRect(0, 0, S, S);
    this.e.fillStyle = '#000'; this.e.fillRect(0, 0, S, S);
    this.h.fillStyle = '#fff'; this.h.fillRect(0, 0, S, S);
  }
  rect(x, y, w, h, col, gloss = null) {
    this.a.fillStyle = col; this.a.fillRect(x, y, w, h);
    if (gloss !== null) { this.g.fillStyle = grey(gloss); this.g.fillRect(x, y, w, h); }
  }
  gloss(x, y, w, h, v) { this.g.fillStyle = grey(v); this.g.fillRect(x, y, w, h); }
  // emissive light patch with a lighting threshold (0 = always lit when building occupied, 1 = never)
  light(x, y, w, h, col, thr) {
    this.e.fillStyle = col; this.e.fillRect(x, y, w, h);
    this.h.fillStyle = grey(Math.max(1, Math.min(254, Math.round(thr * 255)))); this.h.fillRect(x, y, w, h);
  }
  noise(amount = 18, alpha = 0.5, size = 2) {
    const r = this.rng;
    const ctx = this.a;
    for (let i = 0; i < (S * S) / (size * size * 3); i++) {
      const v = Math.floor(r.next() * amount * 2 - amount);
      ctx.fillStyle = v > 0 ? `rgba(255,255,255,${(v / amount) * alpha * 0.25})` : `rgba(0,0,0,${(-v / amount) * alpha * 0.3})`;
      ctx.fillRect(Math.floor(r.next() * S), Math.floor(r.next() * S), size, size);
    }
  }
  // rain streak grime running down from ledges
  streaks(count = 40, alpha = 0.08, col = '0,0,0') {
    const r = this.rng, ctx = this.a;
    for (let i = 0; i < count; i++) {
      const x = r.next() * S, y = r.next() * S, w = 2 + r.next() * 10, h = 30 + r.next() * 160;
      const gr = ctx.createLinearGradient(0, y, 0, y + h);
      gr.addColorStop(0, `rgba(${col},${alpha})`);
      gr.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = gr;
      ctx.fillRect(x, y, w, h);
    }
  }
  toLayers(albedo, emissive, index, interior = false) {
    const A = this.a.getImageData(0, 0, S, S).data;
    const G = this.g.getImageData(0, 0, S, S).data;
    // canvas row 0 is the top of the image; GL v=0 is the bottom -> flip rows
    const off = index * S * S * 4;
    for (let y = 0; y < S; y++) {
      const src = y * S * 4, dst = off + (S - 1 - y) * S * 4;
      for (let x = 0; x < S * 4; x += 4) {
        albedo[dst + x] = A[src + x];
        albedo[dst + x + 1] = A[src + x + 1];
        albedo[dst + x + 2] = A[src + x + 2];
        albedo[dst + x + 3] = G[src + x];
      }
    }
    this.es.imageSmoothingEnabled = true;
    this.es.clearRect(0, 0, ES, ES);
    this.es.drawImage(this.cE, 0, 0, ES, ES);
    this.hs.imageSmoothingEnabled = false;
    this.hs.drawImage(this.cH, 0, 0, ES, ES);
    const E = this.es.getImageData(0, 0, ES, ES).data;
    const H = this.hs.getImageData(0, 0, ES, ES).data;
    const eo = index * ES * ES * 4;
    for (let y = 0; y < ES; y++) {
      const src = y * ES * 4, dst = eo + (ES - 1 - y) * ES * 4;
      for (let x = 0; x < ES * 4; x += 4) {
        let k = 1;
        if (interior) {
          // shop interiors: let shelves, tables and people in the albedo shade the glow
          const ai = (y * 2 * S + (x >> 2) * 2) * 4;
          const lum = (A[ai] * 0.3 + A[ai + 1] * 0.55 + A[ai + 2] * 0.15) / 255;
          k = 0.82 * (0.3 + 0.7 * Math.min(1, lum / 0.75));
        }
        emissive[dst + x] = E[src + x] * k;
        emissive[dst + x + 1] = E[src + x + 1] * k;
        emissive[dst + x + 2] = E[src + x + 2] * k;
        emissive[dst + x + 3] = H[src + x];
      }
    }
  }
}

function mk(n) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  return c;
}
const grey = (v) => `rgb(${v | 0},${v | 0},${v | 0})`;
const rgb = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`;
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) * f), g = Math.min(255, ((n >> 8) & 255) * f), b = Math.min(255, (n & 255) * f);
  return rgb(r, g, b);
}

const WARM = ['#ffd9a0', '#ffcf8a', '#ffe2b8', '#ffc77a', '#fff0d0'];
const COOL = ['#e8f4ff', '#f4fbff', '#d8ecff', '#fffaf0'];
const TV = ['#9fc4ff', '#b8a8ff'];
function litColor(r, kind) {
  if (kind === 'office') return r.chance(0.85) ? r.pick(COOL) : r.pick(WARM);
  if (kind === 'home') return r.chance(0.1) ? r.pick(TV) : r.chance(0.7) ? r.pick(WARM) : r.pick(COOL);
  if (kind === 'shop') return r.pick(['#fff6e8', '#ffffff', '#ffe8c8']);
  return r.pick(WARM);
}

// A window with frame, glass, interior hint and its lit state.
function windowCell(p, x, y, w, h, o = {}) {
  const r = p.rng;
  if (p.wins) p.wins.push([x, y, w, h, o.kind ?? 'home']);
  const frame = o.frame ?? '#b9bdc2';
  const fw = o.frameW ?? 3;
  p.rect(x, y, w, h, frame, 120);
  const gx = x + fw, gy = y + fw, gw = w - fw * 2, gh = h - fw * 2;
  // glass with sky reflection gradient
  const gr = p.a.createLinearGradient(gx, gy, gx + gw * 0.3, gy + gh);
  const g0 = o.glass ?? '#3e5466';
  gr.addColorStop(0, shade(g0, 1.35));
  gr.addColorStop(0.55, g0);
  gr.addColorStop(1, shade(g0, 0.7));
  p.a.fillStyle = gr;
  p.a.fillRect(gx, gy, gw, gh);
  p.gloss(gx, gy, gw, gh, o.glassGloss ?? 225);
  const kind = o.kind ?? 'home';
  // interior: curtains or blinds
  const curtain = o.curtains !== false && r.chance(o.curtainChance ?? 0.5);
  if (curtain) {
    const cc = r.pick(['#d8cdb8', '#c9b9a0', '#e8e0d0', '#b8c4cc', '#d9c2b0']);
    const cw = gw * r.range(0.2, 0.5);
    p.a.globalAlpha = 0.55;
    p.rect(gx, gy, cw, gh, cc);
    if (r.chance(0.5)) p.rect(gx + gw - cw * 0.8, gy, cw * 0.8, gh, cc);
    p.a.globalAlpha = 1;
  } else if (o.blinds || r.chance(0.2)) {
    p.a.globalAlpha = 0.35;
    for (let yy = gy; yy < gy + gh * r.range(0.3, 1); yy += 3) p.rect(gx, yy, gw, 1.5, '#dfe3e6');
    p.a.globalAlpha = 1;
  }
  if (o.mullion !== false && gw > 18) p.rect(x + w / 2 - 1, y, 2, h, frame, 120);
  // lit state at night
  const thr = r.next();
  let col = litColor(r, kind);
  p.light(gx, gy, gw, gh, col, thr);
  // dimmer variation and curtain shapes in emissive
  if (curtain && r.chance(0.6)) {
    p.e.globalAlpha = 0.45;
    p.e.fillStyle = '#000';
    p.e.fillRect(gx, gy, gw * 0.3, gh);
    p.e.globalAlpha = 1;
  }
  if (o.mullion !== false && gw > 18) { p.e.fillStyle = '#000'; p.e.fillRect(x + w / 2 - 1, y, 2, h); }
}

// Generic facade: background + grid of windows.
function facade(p, o) {
  const r = p.rng;
  const bays = o.bays, floors = o.floors;
  const bw = S / bays, fh = S / floors;
  p.rect(0, 0, S, S, o.bg, o.bgGloss ?? 20);
  if (o.tiles) {
    // small ceramic tiles typical of Tokyo mid-rises
    p.a.globalAlpha = 0.12;
    for (let y = 0; y < S; y += o.tiles) p.rect(0, y, S, 1, '#000');
    for (let y = 0; y < S; y += o.tiles) {
      const off = (y / o.tiles) % 2 ? o.tiles : 0;
      for (let x = off; x < S; x += o.tiles * 2) p.rect(x, y, 1, o.tiles, '#000');
    }
    p.a.globalAlpha = 1;
  }
  p.noise(o.noise ?? 14, 0.6, 2);
  for (let fy = 0; fy < floors; fy++) {
    // slab line / ledge
    if (o.slab) p.rect(0, fy * fh + fh - o.slab, S, o.slab, o.slabCol ?? shade(o.bg, 0.85), 30);
    for (let bx = 0; bx < bays; bx++) {
      const ww = bw * (o.winW ?? 0.6), wh = fh * (o.winH ?? 0.55);
      const x = bx * bw + (bw - ww) / 2 + (o.winOffX ?? 0) * bw;
      const y = fy * fh + (fh - wh) * (o.winY ?? 0.35);
      if (o.skip && r.chance(o.skip)) continue;
      windowCell(p, x, y, ww, wh, o.win || {});
      if (o.sill) p.rect(x - 2, y + wh, ww + 4, 4, shade(o.bg, 1.1), 30);
    }
  }
  p.streaks(o.streaks ?? 50, o.streakA ?? 0.07);
}

function curtainWall(p, o) {
  const r = p.rng;
  if (p.meta) p.meta.curtain = { bays: o.bays, floors: o.floors, sub: !!o.subMullion };
  const bays = o.bays, floors = o.floors;
  const bw = S / bays, fh = S / floors;
  // continuous glass
  for (let fy = 0; fy < floors; fy++) {
    for (let bx = 0; bx < bays; bx++) {
      const x = bx * bw, y = fy * fh;
      const gr = p.a.createLinearGradient(x, y, x + bw * 0.4, y + fh);
      const c = o.glass;
      const f = r.range(0.9, 1.12);
      gr.addColorStop(0, shade(c, 1.3 * f));
      gr.addColorStop(1, shade(c, 0.8 * f));
      p.a.fillStyle = gr;
      p.a.fillRect(x, y, bw, fh);
      p.gloss(x, y, bw, fh, 235);
      // interior light: office ceilings with fluorescent rows
      const thr = r.next();
      const col = litColor(r, 'office');
      p.light(x, y + fh * 0.12, bw, fh * 0.7, col, thr);
      p.e.globalAlpha = 0.5;
      p.e.fillStyle = '#ffffff';
      p.e.fillRect(x, y + fh * 0.12, bw, 3);
      p.e.globalAlpha = 1;
      // spandrel panel (opaque band at slab)
      p.rect(x, y + fh * 0.82, bw, fh * 0.18, o.spandrel, 140);
      p.light(x, y + fh * 0.82, bw, fh * 0.18, '#000', 1);
    }
  }
  // mullions
  for (let bx = 0; bx <= bays; bx++) {
    p.rect(bx * bw - 2, 0, 4, S, o.mullion, 160);
    p.e.fillStyle = '#000'; p.e.fillRect(bx * bw - 2, 0, 4, S);
    if (o.subMullion) { p.rect(bx * bw + bw / 2 - 1, 0, 2, S, o.mullion, 160); p.e.fillRect(bx * bw + bw / 2 - 1, 0, 2, S); }
  }
}

function groundTex(p, base, o = {}) {
  const r = p.rng;
  p.rect(0, 0, S, S, base, o.gloss ?? 15);
  const n = o.speck ?? 4000;
  for (let i = 0; i < n; i++) {
    const v = r.range(o.lo ?? 0.75, o.hi ?? 1.25);
    p.a.fillStyle = shade(base, v);
    const s = r.range(1, o.size ?? 3);
    p.a.fillRect(r.next() * S, r.next() * S, s, s);
  }
}

// ---------------------------------------------------------------- layer definitions
// Plain white: geometry tinted entirely by vertex colours.
def('WHITE', { tile: 4 }, (p) => { p.rect(0, 0, S, S, '#ffffff', 20); });
def('WHITE_GLOSS', { tile: 4 }, (p) => { p.rect(0, 0, S, S, '#ffffff', 170); });
def('PAINT', { tile: 4 }, (p) => { p.rect(0, 0, S, S, '#f2f2f2', 60); p.noise(10, 0.4, 2); p.streaks(20, 0.05); });

// --- ground
def('ASPHALT', { tile: 8 }, (p) => {
  const r = p.rng;
  groundTex(p, '#4a4b4f', { speck: 9000, lo: 0.7, hi: 1.35, size: 2.5, gloss: 25 });
  // repair patches and cracks
  for (let i = 0; i < 5; i++) {
    p.a.globalAlpha = r.range(0.15, 0.35);
    p.rect(r.next() * S, r.next() * S, r.range(40, 160), r.range(30, 120), r.chance(0.5) ? '#3a3b3e' : '#56575b');
  }
  p.a.globalAlpha = 0.5;
  p.a.strokeStyle = '#2a2b2d';
  p.a.lineWidth = 1.2;
  for (let i = 0; i < 10; i++) {
    p.a.beginPath();
    let x = r.next() * S, y = r.next() * S;
    p.a.moveTo(x, y);
    for (let k = 0; k < 8; k++) { x += r.range(-25, 25); y += r.range(-25, 25); p.a.lineTo(x, y); }
    p.a.stroke();
  }
  p.a.globalAlpha = 1;
});
def('ASPHALT_LIGHT', { tile: 8 }, (p) => { groundTex(p, '#606166', { speck: 8000, lo: 0.75, hi: 1.3, size: 2.5, gloss: 20 }); });
def('SIDEWALK', { tile: 3 }, (p) => {
  // grey interlocking pavers
  const r = p.rng;
  const n = 6, s = S / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n * 2; x++) {
    const c = r.pick(['#a8a6a0', '#b2b0aa', '#9e9c97', '#aeaaa2']);
    p.rect(x * s / 2 * 1 + ((y % 2) * s) / 4, y * s, s / 2 - 3, s - 3, c, 35);
  }
  p.a.globalAlpha = 0.35;
  for (let y = 0; y < n; y++) p.rect(0, y * s - 3, S, 3, '#6f6e6a');
  p.a.globalAlpha = 1;
  p.noise(14, 0.6, 2);
});
def('SIDEWALK_RED', { tile: 2.4 }, (p) => {
  const r = p.rng;
  const n = 8, s = S / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n / 2; x++) {
    const c = r.pick(['#9b6a5a', '#8d5f52', '#a77565', '#94675b', '#b08a78']);
    p.rect(x * s * 2 + (y % 2) * s, y * s, s * 2 - 3, s - 3, c, 30);
  }
  p.noise(12, 0.6, 2);
});
def('TACTILE', { tile: 0.6 }, (p) => {
  p.rect(0, 0, S, S, '#d9b228', 60);
  p.a.fillStyle = '#e8c33a';
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    p.a.beginPath(); p.a.arc(64 + x * 128, 64 + y * 128, 34, 0, Math.PI * 2); p.a.fill();
  }
  p.a.strokeStyle = '#a8861c'; p.a.lineWidth = 6; p.a.strokeRect(0, 0, S, S);
});
def('CONCRETE', { tile: 4 }, (p) => {
  groundTex(p, '#a3a19b', { speck: 6000, lo: 0.85, hi: 1.12, size: 3, gloss: 20 });
  p.streaks(30, 0.05);
});
def('CONCRETE_DARK', { tile: 4 }, (p) => { groundTex(p, '#77756f', { speck: 6000, lo: 0.85, hi: 1.12, size: 3 }); p.streaks(40, 0.08); });
def('GRASS', { tile: 4 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#4f6b34', 10);
  for (let i = 0; i < 14000; i++) {
    p.a.fillStyle = r.pick(['#5b7a3a', '#46602e', '#6a8a45', '#3f5729', '#738f4a']);
    p.a.fillRect(r.next() * S, r.next() * S, 1.5, r.range(2, 6));
  }
});
def('GRAVEL', { tile: 3 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#b9b4a8', 15);
  for (let i = 0; i < 12000; i++) {
    p.a.fillStyle = r.pick(['#cfcabe', '#a8a296', '#bdb8ad', '#9a958a', '#e0dbcf']);
    const s = r.range(1.5, 4);
    p.a.fillRect(r.next() * S, r.next() * S, s, s * 0.8);
  }
});
def('DIRT', { tile: 4 }, (p) => { groundTex(p, '#7d6a52', { speck: 8000, lo: 0.8, hi: 1.2, size: 3 }); });
def('STONE_PATH', { tile: 3 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#6c6a64', 10);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) {
    p.rect(x * 171 + (y % 2) * 85 + 4, y * 128 + 4, 163, 120, r.pick(['#a29d93', '#9a958b', '#aca79c', '#8f8a80']), 40);
  }
  p.noise(16, 0.7, 2);
});
def('PLAZA', { tile: 4 }, (p) => {
  const r = p.rng;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    p.rect(x * 128, y * 128, 126, 126, r.pick(['#c9c3b7', '#beb8ac', '#d2ccc0', '#b8b2a6']), 70);
  }
  p.noise(10, 0.5, 2);
});
def('WOOD', { tile: 2 }, (p) => {
  const r = p.rng;
  for (let y = 0; y < 8; y++) {
    const c = r.pick(['#7a5534', '#6e4b2e', '#85603c', '#73502f']);
    p.rect(0, y * 64, S, 62, c, 30);
    for (let k = 0; k < 30; k++) { p.a.globalAlpha = 0.2; p.rect(r.next() * S, y * 64 + r.next() * 60, r.range(20, 120), 1, '#3d2a18'); }
    p.a.globalAlpha = 1;
  }
});
def('METAL', { tile: 2 }, (p) => { groundTex(p, '#8d9196', { speck: 3000, lo: 0.9, hi: 1.1, size: 2, gloss: 150 }); });
def('GRATING', { tile: 1 }, (p) => {
  p.rect(0, 0, S, S, '#2a2b2d', 60);
  for (let i = 0; i < S; i += 16) { p.rect(i, 0, 6, S, '#77797d', 140); }
  for (let i = 0; i < S; i += 64) { p.rect(0, i, S, 6, '#77797d', 140); }
});
def('CORRUGATED', { tile: 3 }, (p) => {
  for (let x = 0; x < S; x += 16) {
    const gr = p.a.createLinearGradient(x, 0, x + 16, 0);
    gr.addColorStop(0, '#8e959a'); gr.addColorStop(0.5, '#b6bdc2'); gr.addColorStop(1, '#7c8388');
    p.a.fillStyle = gr; p.a.fillRect(x, 0, 16, S);
  }
  p.gloss(0, 0, S, S, 90);
  p.streaks(60, 0.12, '90,60,40');
});
def('BLOCKWALL', { tile: 1.6 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#8c8a84', 10);
  const bh = S / 4, bw = S / 2;
  for (let y = 0; y < 4; y++) for (let x = -1; x < 3; x++) {
    p.rect(x * bw + (y % 2) * bw / 2 + 3, y * bh + 3, bw - 6, bh - 6, r.pick(['#a9a69f', '#a19e97', '#b0ada6']), 20);
  }
  p.noise(16, 0.7, 2);
  p.streaks(30, 0.1);
});
def('BRICK', { tile: 2 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#d8d0c4', 10);
  const bh = S / 16, bw = S / 6;
  for (let y = 0; y < 16; y++) for (let x = -1; x < 7; x++) {
    p.rect(x * bw + (y % 2) * bw / 2 + 2, y * bh + 2, bw - 4, bh - 4, r.pick(['#8e4a36', '#9b5440', '#83432f', '#a35e48']), 25);
  }
  p.noise(12, 0.5, 2);
});
def('ROOF_CONCRETE', { tile: 6 }, (p) => {
  groundTex(p, '#8f8e8a', { speck: 7000, lo: 0.85, hi: 1.12, size: 3 });
  const r = p.rng;
  for (let i = 0; i < 8; i++) { p.a.globalAlpha = 0.12; p.rect(r.next() * S, r.next() * S, r.range(60, 200), r.range(60, 200), '#4c4a46'); }
  p.a.globalAlpha = 0.3;
  for (let i = 0; i < S; i += 128) { p.rect(i, 0, 2, S, '#5b5a56'); p.rect(0, i, S, 2, '#5b5a56'); }
  p.a.globalAlpha = 1;
});
function kawara(p, base) {
  const r = p.rng;
  p.rect(0, 0, S, S, shade(base, 0.6), 80);
  const rows = 12, cols = 10, rh = S / rows, cw = S / cols;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const gr = p.a.createLinearGradient(x * cw, 0, x * cw + cw, 0);
      const f = r.range(0.92, 1.08);
      gr.addColorStop(0, shade(base, 0.7 * f)); gr.addColorStop(0.45, shade(base, 1.15 * f)); gr.addColorStop(1, shade(base, 0.75 * f));
      p.a.fillStyle = gr;
      p.a.fillRect(x * cw, y * rh, cw, rh - 3);
    }
    p.rect(0, y * rh + rh - 4, S, 4, shade(base, 0.45));
  }
  p.gloss(0, 0, S, S, 110);
}
def('ROOF_TILE_GREY', { tile: 3 }, (p) => kawara(p, '#5c6066'));
def('ROOF_TILE_BLUE', { tile: 3 }, (p) => kawara(p, '#3f5368'));
def('ROOF_TILE_BROWN', { tile: 3 }, (p) => kawara(p, '#6e4e3e'));
def('ROOF_TILE_GREEN', { tile: 3 }, (p) => kawara(p, '#4f7766')); // oxidised copper (temples)
def('ROOF_METAL', { tile: 3 }, (p) => {
  for (let x = 0; x < S; x += 32) { p.rect(x, 0, 28, S, '#7d8a8f', 120); p.rect(x + 28, 0, 4, S, '#5a6569', 120); }
  p.streaks(40, 0.08, '80,50,30');
});
def('RAIL_TRACK', { tile: 4 }, (p) => {
  groundTex(p, '#6d6a64', { speck: 12000, lo: 0.6, hi: 1.4, size: 4 });
  for (let y = 0; y < S; y += 64) p.rect(40, y, S - 80, 22, '#5a4b3c', 10);
});
def('BARK', { tile: 1 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#4b3a2c', 10);
  for (let i = 0; i < 300; i++) { p.a.globalAlpha = 0.4; p.rect(r.next() * S, r.next() * S, r.range(2, 6), r.range(30, 120), r.pick(['#2f241b', '#5e4a39'])); }
  p.a.globalAlpha = 1;
});
def('FOLIAGE', { tile: 2 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#9a9a9a', 30);
  for (let i = 0; i < 2600; i++) {
    const v = r.range(0.55, 1.25);
    p.a.fillStyle = shade('#c8c8c8', v);
    p.a.beginPath();
    p.a.ellipse(r.next() * S, r.next() * S, r.range(4, 11), r.range(3, 7), r.next() * 3, 0, Math.PI * 2);
    p.a.fill();
  }
});
def('BLOSSOM', { tile: 2 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#e9b8c8', 20);
  for (let i = 0; i < 4000; i++) {
    p.a.fillStyle = r.pick(['#f7d6e0', '#f2c4d2', '#fbe6ec', '#e4a7ba', '#ffffff', '#d993a8']);
    p.a.beginPath();
    p.a.arc(r.next() * S, r.next() * S, r.range(2, 6), 0, Math.PI * 2);
    p.a.fill();
  }
});
def('WATER_DARK', { tile: 4 }, (p) => { p.rect(0, 0, S, S, '#2b3b44', 240); });
def('SHOJI', { tile: 1.8 }, (p) => {
  p.rect(0, 0, S, S, '#efe8d8', 10);
  p.light(0, 0, S, S, '#ffd9a0', 0.3);
  for (let i = 0; i <= 4; i++) { p.rect(i * 128 - 6, 0, 12, S, '#5a3d22'); p.e.fillStyle = '#000'; p.e.fillRect(i * 128 - 6, 0, 12, S); }
  for (let i = 0; i <= 6; i++) { p.rect(0, i * 85 - 4, S, 8, '#5a3d22'); p.e.fillStyle = '#000'; p.e.fillRect(0, i * 85 - 4, S, 8); }
});

// --- facades (tile = bays x floors)
def('F_GLASS_BLUE', { bays: 4, floors: 4 }, (p) => curtainWall(p, { bays: 4, floors: 4, glass: '#46647e', spandrel: '#2c3a46', mullion: '#9aa6b0', subMullion: true }));
def('F_GLASS_TEAL', { bays: 4, floors: 4 }, (p) => curtainWall(p, { bays: 4, floors: 4, glass: '#3f6d6c', spandrel: '#24403f', mullion: '#c9d0d3' }));
def('F_GLASS_DARK', { bays: 4, floors: 4 }, (p) => curtainWall(p, { bays: 4, floors: 4, glass: '#2f3540', spandrel: '#1b1f26', mullion: '#585f68', subMullion: true }));
def('F_GLASS_SILVER', { bays: 4, floors: 4 }, (p) => curtainWall(p, { bays: 4, floors: 4, glass: '#7d8a96', spandrel: '#aab3bb', mullion: '#d7dde2' }));
def('F_OFFICE_PUNCH', { bays: 4, floors: 4 }, (p) => facade(p, { bays: 4, floors: 4, bg: '#c9bfae', winW: 0.62, winH: 0.5, slab: 6, win: { kind: 'office', frame: '#8f959a', glass: '#43586a', blinds: true }, sill: true }));
def('F_OFFICE_RIBBON', { bays: 2, floors: 4, lgrid: [8, 4] }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#e4e2dc', 30);
  p.noise(10, 0.5, 2);
  if (p.meta) p.meta.ribbons = [0, 1, 2, 3].map((f) => ({ v0: 1 - (f * 128 + 104) / S, v1: 1 - (f * 128 + 34) / S }));
  for (let f = 0; f < 4; f++) {
    const y = f * 128 + 34, h = 70;
    const gr = p.a.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, '#5f7a90'); gr.addColorStop(1, '#2e3e4c');
    p.a.fillStyle = gr; p.a.fillRect(0, y, S, h);
    p.gloss(0, y, S, h, 230);
    for (let x = 0; x < S; x += 64) {
      p.light(x, y, 64, h, litColor(r, 'office'), r.next());
      p.rect(x, y, 3, h, '#c9ced2', 150);
      p.e.fillStyle = '#000'; p.e.fillRect(x, y, 3, h);
    }
  }
  p.streaks(40, 0.06);
});
def('F_OFFICE_GRID', { bays: 4, floors: 4 }, (p) => facade(p, { bays: 4, floors: 4, bg: '#8e9296', winW: 0.78, winH: 0.66, winY: 0.4, slab: 10, slabCol: '#a9adb1', win: { kind: 'office', frame: '#5d6267', glass: '#3a4b59', blinds: true, frameW: 4 } }));
def('F_TILE_BROWN', { bays: 4, floors: 4 }, (p) => facade(p, { bays: 4, floors: 4, bg: '#8a6450', tiles: 8, winW: 0.5, winH: 0.5, sill: true, win: { kind: 'home', frame: '#c2c4c6' }, streaks: 60, streakA: 0.1 }));
def('F_TILE_BEIGE', { bays: 4, floors: 4 }, (p) => facade(p, { bays: 4, floors: 4, bg: '#cdb99a', tiles: 8, winW: 0.55, winH: 0.5, sill: true, win: { kind: 'office', frame: '#9ea3a8', blinds: true } }));
def('F_TILE_WHITE', { bays: 4, floors: 4 }, (p) => facade(p, { bays: 4, floors: 4, bg: '#e2ddd3', tiles: 8, winW: 0.6, winH: 0.52, win: { kind: 'office', frame: '#a6abb0' }, streakA: 0.1 }));
def('F_TILE_GREY', { bays: 4, floors: 4 }, (p) => facade(p, { bays: 4, floors: 4, bg: '#9a9893', tiles: 8, winW: 0.55, winH: 0.48, win: { kind: 'home', frame: '#c4c6c8' }, streakA: 0.12 }));
def('F_TILE_PINK', { bays: 4, floors: 4 }, (p) => facade(p, { bays: 4, floors: 4, bg: '#d4b1a6', tiles: 8, winW: 0.5, winH: 0.5, sill: true, win: { kind: 'home' } }));
def('F_PANEL_GREEN', { bays: 4, floors: 4 }, (p) => facade(p, { bays: 4, floors: 4, bg: '#8fa39a', winW: 0.66, winH: 0.55, slab: 8, slabCol: '#e0e2dc', win: { kind: 'office', frame: '#e0e2e4' } }));
def('F_COMMERCIAL', { bays: 2, floors: 4 }, (p) => {
  // mixed-use small building: wide windows, posters, tenant stickers
  const r = p.rng;
  p.rect(0, 0, S, S, r.pick(['#d9d4ca', '#c8ccce', '#e0d8c8']), 25);
  p.noise(12, 0.5, 2);
  for (let f = 0; f < 4; f++) {
    for (let b = 0; b < 2; b++) {
      const x = b * 256 + 18, y = f * 128 + 26, w = 220, h = 84;
      windowCell(p, x, y, w, h, { kind: r.chance(0.5) ? 'shop' : 'office', frame: '#9aa0a5', curtainChance: 0.2, blinds: r.chance(0.4) });
      // window lettering / poster
      if (r.chance(0.6)) {
        const c = r.pick(['#d6332e', '#e8a33a', '#2e6fd6', '#1f9a5b', '#ffffff', '#f2e33a']);
        p.rect(x + 10, y + 8, r.range(60, 180), 18, c, 60);
        p.light(x + 10, y + 8, 120, 18, c, r.next() * 0.5);
      }
    }
    p.rect(0, f * 128 + 120, S, 8, '#a8a49c', 30);
  }
  p.streaks(40, 0.08);
});
def('F_KARAOKE', { bays: 3, floors: 4 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#3a3446', 40);
  for (let f = 0; f < 4; f++) for (let b = 0; b < 3; b++) {
    const x = b * 170 + 20, y = f * 128 + 24, w = 130, h = 80;
    p.wins.push([x, y, w, h, 'karaoke']);
    const c = r.pick(['#ff4fa3', '#7a5cff', '#2ad1ff', '#ffcc33', '#ff6040']);
    p.rect(x, y, w, h, shade(c, 0.45), 200);
    p.light(x, y, w, h, c, r.next() * 0.7);
    p.rect(x, y + h, w, 4, '#888', 100);
  }
  p.streaks(20, 0.05);
});
def('F_APT_BALCONY', { bays: 2, floors: 4 }, (p) => {
  // wall behind balconies: sliding glass doors with curtains
  const r = p.rng;
  p.rect(0, 0, S, S, r.pick(['#e6e1d6', '#d9d5cc', '#efe9de']), 20);
  p.noise(10, 0.4, 2);
  for (let f = 0; f < 4; f++) for (let b = 0; b < 2; b++) {
    const x = b * 256 + 30, y = f * 128 + 18, w = 196, h = 100;
    windowCell(p, x, y, w, h, { kind: 'home', frame: '#b9bcbf', curtainChance: 0.85, glass: '#495a66' });
    p.rect(b * 256, f * 128, 6, 128, '#c8c3b8', 10);
  }
});
def('F_APT_CORRIDOR', { bays: 2, floors: 4 }, (p) => {
  // corridor side: steel doors + small frosted windows + meter boxes
  const r = p.rng;
  const wall = r.pick(['#d8d3c8', '#cfd2d0', '#e3ddd0']);
  p.rect(0, 0, S, S, wall, 15);
  p.noise(10, 0.4, 2);
  for (let f = 0; f < 4; f++) for (let b = 0; b < 2; b++) {
    const x0 = b * 256, y0 = f * 128;
    const dc = r.pick(['#7a5a40', '#5d6d7a', '#8a8f94', '#6b4a3a', '#a7a196']);
    p.rect(x0 + 30, y0 + 22, 62, 106, dc, 60);
    p.rect(x0 + 80, y0 + 70, 6, 10, '#d8d8d8', 160);
    p.rect(x0 + 32, y0 + 24, 58, 2, shade(dc, 1.3));
    // frosted window with a faint light
    p.rect(x0 + 120, y0 + 40, 90, 46, '#9fb0ba', 160);
    p.rect(x0 + 120, y0 + 40, 90, 46, 'rgba(255,255,255,0.25)');
    p.light(x0 + 122, y0 + 42, 86, 42, r.pick(WARM), r.next());
    for (let k = 0; k < 5; k++) p.rect(x0 + 120, y0 + 44 + k * 9, 90, 2, '#7d8a90');
    // meter box + lamp above door
    p.rect(x0 + 225, y0 + 50, 22, 30, '#b8b6ae', 40);
    p.rect(x0 + 50, y0 + 10, 20, 8, '#fff6dd', 100);
    p.light(x0 + 50, y0 + 10, 20, 8, '#fff2cc', 0.02);
  }
});
def('F_APT_PLAIN', { bays: 3, floors: 4 }, (p) => facade(p, { bays: 3, floors: 4, bg: '#dcd6ca', winW: 0.32, winH: 0.35, skip: 0.35, win: { kind: 'home', frame: '#bbbec1', glass: '#7e909a' }, streakA: 0.09 }));
def('F_HOUSE_WHITE', { bays: 2, floors: 2 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, r.pick(['#ebe6dc', '#e4e0d6', '#f0ece2']), 20);
  for (let y = 0; y < S; y += 16) p.rect(0, y, S, 2, 'rgba(0,0,0,0.06)');
  p.noise(8, 0.4, 2);
  for (let f = 0; f < 2; f++) for (let b = 0; b < 2; b++) {
    if (r.chance(0.25)) continue;
    const w = r.range(90, 150), h = r.range(80, 140);
    windowCell(p, b * 256 + (256 - w) / 2, f * 256 + 60, w, h, { kind: 'home', frame: '#c0c3c6', curtainChance: 0.8 });
  }
  p.streaks(20, 0.05);
});
def('F_HOUSE_BEIGE', { bays: 2, floors: 2 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, r.pick(['#cbb999', '#d4c3a3', '#bfae90']), 15);
  p.noise(16, 0.6, 2);
  for (let f = 0; f < 2; f++) for (let b = 0; b < 2; b++) {
    if (r.chance(0.25)) continue;
    const w = r.range(90, 150), h = r.range(80, 130);
    windowCell(p, b * 256 + (256 - w) / 2, f * 256 + 60, w, h, { kind: 'home', frame: '#8c7a62', curtainChance: 0.8 });
  }
  p.streaks(30, 0.07);
});
def('F_HOUSE_DARK', { bays: 2, floors: 2 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#5c5f63', 15);
  for (let x = 0; x < S; x += 12) p.rect(x, 0, 2, S, 'rgba(0,0,0,0.25)');
  for (let f = 0; f < 2; f++) for (let b = 0; b < 2; b++) {
    if (r.chance(0.3)) continue;
    windowCell(p, b * 256 + 60, f * 256 + 70, 130, 110, { kind: 'home', frame: '#2c2e30', curtainChance: 0.8 });
  }
});
def('F_WOOD_MACHIYA', { bays: 2, floors: 2 }, (p) => {
  // dark wooden townhouse with lattice (koshi)
  const r = p.rng;
  p.rect(0, 0, S, S, '#4a3424', 15);
  for (let x = 0; x < S; x += 10) p.rect(x, 0, 2, S, 'rgba(0,0,0,0.25)');
  for (let f = 0; f < 2; f++) for (let b = 0; b < 2; b++) {
    const x = b * 256 + 34, y = f * 256 + 50, w = 188, h = 150;
    p.rect(x, y, w, h, '#efe2c4', 10);
    p.light(x, y, w, h, '#ffc884', r.next() * 0.8);
    for (let k = 0; k < w; k += 14) { p.rect(x + k, y, 6, h, '#3a2818'); p.e.fillStyle = '#000'; p.e.fillRect(x + k, y, 6, h); }
  }
});
def('F_BLANK', { bays: 1, floors: 1, tile: 6 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, r.pick(['#bdb8ae', '#c9c4ba', '#a9a59c']), 15);
  p.noise(14, 0.6, 3);
  p.a.globalAlpha = 0.2;
  for (let y = 0; y < S; y += 128) p.rect(0, y, S, 2, '#5a5852');
  for (let x = 0; x < S; x += 170) p.rect(x, 0, 2, S, '#5a5852');
  p.a.globalAlpha = 1;
  p.streaks(70, 0.12);
});
def('F_BLANK_DARK', { bays: 1, floors: 1, tile: 6 }, (p) => {
  p.rect(0, 0, S, S, '#6d6a66', 15);
  p.noise(14, 0.6, 3);
  p.streaks(60, 0.12);
});

// --- ground floors (tile = bays x 1 floor)
def('G_SHOP', { bays: 2, floors: 1 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#2a2a2c', 40);
  for (let b = 0; b < 2; b++) {
    const x = b * 256 + 10, y = 70, w = 236, h = 400;
    // bright interior
    p.rect(x, y, w, h, '#d9d4c8', 200);
    for (let s = 0; s < 4; s++) {
      p.rect(x + 10, y + 60 + s * 80, w - 20, 8, '#8a8a8a');
      for (let k = 0; k < 14; k++) p.rect(x + 14 + k * 15, y + 34 + s * 80, 11, 26, r.pick(['#d84a3a', '#3a7ad8', '#f0c83a', '#5ab84a', '#ffffff', '#e87ab8', '#333']));
    }
    p.light(x, y, w, h, '#fff4e4', 0.0);
    p.e.globalAlpha = 0.4; p.e.fillStyle = '#000';
    for (let s = 0; s < 4; s++) p.e.fillRect(x + 14, y + 34 + s * 80, w - 28, 26);
    p.e.globalAlpha = 1;
    p.rect(x, y, w, 6, '#888', 150);
    p.rect(x + w / 2 - 2, y, 4, h, '#777', 150);
  }
  p.rect(0, 0, S, 64, '#3c3c40', 40);
});
def('G_RESTAURANT', { bays: 2, floors: 1 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#3b2a1e', 30);
  for (let b = 0; b < 2; b++) {
    const x = b * 256 + 16, y = 90, w = 224, h = 380;
    p.rect(x, y, w, h, '#c08850', 180);
    // tables and silhouettes
    for (let k = 0; k < 3; k++) p.rect(x + 20 + k * 70, y + 250, 50, 12, '#5a3a22');
    for (let k = 0; k < 4; k++) { p.a.fillStyle = 'rgba(40,25,15,0.6)'; p.a.beginPath(); p.a.arc(x + 30 + k * 55, y + 210, 14, 0, 7); p.a.fill(); p.a.fillRect(x + 18 + k * 55, y + 222, 24, 40); }
    p.light(x, y, w, h, '#ffb866', 0.0);
    p.rect(x, y, w, 8, '#2a1a10');
    for (let k = 0; k < w; k += 32) p.rect(x + k, y, 4, h, '#2a1a10');
  }
  p.rect(0, 0, S, 70, '#6a1c1c', 40);
});
def('G_SHUTTER', { bays: 2, floors: 1 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#5d5f62', 40);
  for (let b = 0; b < 2; b++) {
    const x = b * 256 + 12, w = 232;
    for (let y = 60; y < S; y += 10) {
      p.rect(x, y, w, 8, r.chance(0.02) ? '#7d7f82' : '#a3a6a9', 120);
      p.rect(x, y + 8, w, 2, '#6c6e70', 50);
    }
    p.streaks(8, 0.08);
  }
});
def('G_KONBINI', { bays: 2, floors: 1 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#e8e8e8', 60);
  for (let b = 0; b < 2; b++) {
    const x = b * 256 + 6, y = 40, w = 244, h = 430;
    p.rect(x, y, w, h, '#f4f6f8', 210);
    for (let s = 0; s < 5; s++) {
      for (let k = 0; k < 18; k++) p.rect(x + 8 + k * 13, y + 120 + s * 56, 10, 22, r.pick(['#ff5a4a', '#3a8ae8', '#ffd84a', '#6ac85a', '#ffffff', '#ff9ad0', '#8a5a3a']));
      p.rect(x + 6, y + 144 + s * 56, w - 12, 6, '#b0b4b8');
    }
    p.light(x, y, w, h, '#ffffff', 0.0);
    p.rect(x + w / 2 - 2, y, 4, h, '#c8ccd0', 150);
  }
});
def('G_LOBBY', { bays: 2, floors: 1 }, (p) => {
  p.rect(0, 0, S, S, '#2f3338', 80);
  for (let b = 0; b < 4; b++) {
    const x = b * 128 + 6, y = 30, w = 116, h = 470;
    p.rect(x, y, w, h, '#6a7a86', 230);
    p.light(x, y + 200, w, h - 200, '#ffe8c4', 0.0);
    p.light(x, y, w, 200, '#7a6a52', 0.0);
  }
});
def('G_WOODSHOP', { bays: 2, floors: 1 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#4a3220', 20);
  for (let b = 0; b < 2; b++) {
    const x = b * 256 + 20, y = 110, w = 216, h = 400;
    p.rect(x, y, w, h, '#f1e3c2', 30);
    p.light(x, y, w, h, '#ffbe70', r.next() * 0.3);
    for (let k = 0; k <= w; k += 54) { p.rect(x + k - 4, y, 8, h, '#3a2616'); p.e.fillStyle = '#000'; p.e.fillRect(x + k - 4, y, 8, h); }
    // noren curtain
    const nc = r.pick(['#1f2f5a', '#7a1f1f', '#2c2c2c', '#5a3a1a']);
    p.rect(x, y, w, 120, nc, 10);
    p.e.fillStyle = '#000'; p.e.fillRect(x, y, w, 120);
    for (let k = 1; k < 4; k++) p.rect(x + (w * k) / 4 - 2, y + 30, 4, 90, '#000');
  }
});
def('G_GARAGE', { bays: 1, floors: 1 }, (p) => {
  p.rect(0, 0, S, S, '#3a3a3c', 20);
  for (let y = 40; y < S; y += 24) p.rect(20, y, S - 40, 20, '#9da0a3', 100);
});
def('G_APT_ENTRANCE', { bays: 2, floors: 1 }, (p) => {
  p.rect(0, 0, S, S, '#cfc8bb', 20);
  p.rect(150, 90, 212, 420, '#55626c', 220);
  p.light(150, 90, 212, 420, '#ffeccc', 0.0);
  p.rect(254, 90, 4, 420, '#999', 150);
  for (let k = 0; k < 6; k++) p.rect(30 + (k % 2) * 50, 160 + Math.floor(k / 2) * 50, 44, 40, '#a8aaa8', 80);
});

// --- small hardware surfaces (rooftops, utilities, street furniture)
def('PANEL_GRID', { tile: 1 }, (p) => {
  // FRP water tank panels
  p.rect(0, 0, S, S, '#e2e6e6', 70);
  p.noise(8, 0.4, 2);
  p.rect(0, 0, S, 10, '#9aa2a4', 60); p.rect(0, 0, 10, S, '#9aa2a4', 60);
  p.a.globalAlpha = 0.35;
  p.rect(S / 2 - 3, 0, 6, S, '#b8bebf'); p.rect(0, S / 2 - 3, S, 6, '#b8bebf');
  p.a.globalAlpha = 1;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (i === 0 || j === 0) p.rect(i * 64 + 2, j * 64 + 2, 5, 5, '#6a7072', 150);
  p.streaks(10, 0.06);
});
def('SOLAR', { tile: 1 }, (p) => {
  p.rect(0, 0, S, S, '#1b2948', 215);
  for (let i = 0; i < S; i += 64) { p.rect(i, 0, 3, S, '#6f82a8', 230); p.rect(0, i, S, 3, '#6f82a8', 230); }
  p.rect(0, 0, S, 8, '#c8ccd0', 160); p.rect(0, 0, 8, S, '#c8ccd0', 160);
});
def('LOUVER', { tile: 0.5 }, (p) => {
  for (let y = 0; y < S; y += 32) {
    const gr = p.a.createLinearGradient(0, y, 0, y + 32);
    gr.addColorStop(0, '#d8d8d2'); gr.addColorStop(0.6, '#a8a8a2'); gr.addColorStop(1, '#4a4a48');
    p.a.fillStyle = gr; p.a.fillRect(0, y, S, 32);
  }
  p.gloss(0, 0, S, S, 60);
});
def('DOOR_STEEL', { tile: 1 }, (p) => {
  p.rect(0, 0, S, S, '#8a8f94', 110);
  p.noise(10, 0.5, 2);
  p.a.globalAlpha = 0.4; p.rect(20, 20, S - 40, S - 40, '#9da2a6'); p.a.globalAlpha = 1;
  p.rect(S - 90, S / 2 - 10, 50, 16, '#d8d8d8', 200);
  p.streaks(20, 0.08, '90,60,40');
});
def('BRICK_RED', { tile: 1.2 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#8a8070', 10);
  const bh = 32, bw = 96;
  for (let y = 0; y < S; y += bh) for (let x = -bw; x < S; x += bw) {
    const off = (y / bh) % 2 ? bw / 2 : 0;
    p.rect(x + off + 3, y + 3, bw - 6, bh - 6, r.pick(['#8e4a36', '#7a3e2e', '#9a5640', '#84462f', '#a0604a']), 20);
  }
  p.noise(16, 0.6, 2);
});
def('TILE_SMALL', { tile: 0.6 }, (p) => {
  // small mosaic tiles (entrances, baseboards)
  const r = p.rng;
  for (let y = 0; y < S; y += 32) for (let x = 0; x < S; x += 32) p.rect(x + 2, y + 2, 28, 28, r.pick(['#d8d4cc', '#cfcac0', '#e0dcd4', '#c4c0b6']), 150);
  p.a.globalAlpha = 0.6;
  for (let y = 0; y < S; y += 32) p.rect(0, y, S, 2, '#7a7670');
  for (let x = 0; x < S; x += 32) p.rect(x, 0, 2, S, '#7a7670');
  p.a.globalAlpha = 1;
});
def('CHAINLINK', { tile: 1 }, (p) => {
  p.rect(0, 0, S, S, '#3a4038', 30);
  p.a.strokeStyle = '#b8bcb6'; p.a.lineWidth = 4;
  for (let i = -S; i < S * 2; i += 40) { p.a.beginPath(); p.a.moveTo(i, 0); p.a.lineTo(i + S, S); p.a.stroke(); p.a.beginPath(); p.a.moveTo(i, S); p.a.lineTo(i + S, 0); p.a.stroke(); }
  p.gloss(0, 0, S, S, 100);
});
def('NETTING', { tile: 2 }, (p) => {
  // construction safety netting (blue/grey mesh)
  p.rect(0, 0, S, S, '#4a6a8c', 30);
  p.a.globalAlpha = 0.35;
  for (let i = 0; i < S; i += 8) { p.rect(i, 0, 2, S, '#1e2e40'); p.rect(0, i, S, 2, '#1e2e40'); }
  p.a.globalAlpha = 1;
  p.streaks(30, 0.12);
});

// ---------------------------------------------------------------- build
export async function buildTextureArrays(renderer, onProgress) {
  const n = defs.length;
  const albedo = new Uint8Array(S * S * 4 * n);
  const emissive = new Uint8Array(ES * ES * 4 * n);
  const p = new Painter();
  for (let i = 0; i < n; i++) {
    p.reset(1000 + i * 77);
    p.wins = [];
    p.meta = LAYER_META[i];
    defs[i].draw(p);
    // remember where the painted windows are so geometry (sills, frames, AC units ...) can line up
    if (p.wins.length && !defs[i].name.startsWith('G_')) {
      LAYER_META[i].wins = p.wins.map(([x, y, w, h, kind]) => ({ u0: x / S, u1: (x + w) / S, v0: 1 - (y + h) / S, v1: 1 - y / S, kind }));
    }
    p.wins = null; p.meta = null;
    p.toLayers(albedo, emissive, i, defs[i].name.startsWith('G_'));
    if (onProgress) onProgress((i + 1) / n);
    if (i % 4 === 3) await new Promise((r) => setTimeout(r, 0));
  }
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const albedoTex = new THREE.DataArrayTexture(albedo, S, S, n);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = albedoTex.wrapT = THREE.RepeatWrapping;
  albedoTex.generateMipmaps = true;
  albedoTex.minFilter = THREE.LinearMipmapLinearFilter;
  albedoTex.magFilter = THREE.LinearFilter;
  albedoTex.anisotropy = aniso;
  albedoTex.needsUpdate = true;

  const emissiveTex = new THREE.DataArrayTexture(emissive, ES, ES, n);
  emissiveTex.colorSpace = THREE.SRGBColorSpace;
  emissiveTex.wrapS = emissiveTex.wrapT = THREE.RepeatWrapping;
  emissiveTex.generateMipmaps = true;
  emissiveTex.minFilter = THREE.LinearMipmapLinearFilter;
  emissiveTex.magFilter = THREE.LinearFilter;
  emissiveTex.needsUpdate = true;
  return { albedo: albedoTex, emissive: emissiveTex, count: n };
}
