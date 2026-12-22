// Procedurally painted texture array for the whole city.
// Every surface layer is drawn with canvas 2D into four planes:
//   albedo (rgb) + gloss (a)         -> 512px albedo array
//   emissive (rgb) + lit threshold(a) -> 256px emissive array
// The threshold lets each building decide which windows are lit at night.
import * as THREE from 'three';
import { RNG } from '../core/rng.js';
import { weather, drips, rust, cracks, patches, peel, units, formwork, woodGrain, scratches, rustSpots } from './weathering.js';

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
  // a sliver of sky reflection across the pane
  if (gw > 12 && r.chance(0.55)) {
    p.a.fillStyle = 'rgba(255,255,255,0.07)';
    p.a.beginPath();
    p.a.moveTo(gx + gw * 0.35, gy); p.a.lineTo(gx + gw * 0.62, gy); p.a.lineTo(gx + gw * 0.3, gy + gh); p.a.lineTo(gx + gw * 0.03, gy + gh);
    p.a.fill();
  }
  if (o.mullion !== false && gw > 18) p.rect(x + w / 2 - 1, y, 2, h, frame, 120);
  // frame depth: shadow under the head, light catching the sill
  p.a.fillStyle = 'rgba(0,0,0,0.3)'; p.a.fillRect(gx, gy, gw, 2); p.a.fillRect(gx, gy, 1.5, gh);
  p.a.fillStyle = 'rgba(255,255,255,0.22)'; p.a.fillRect(x, y + h - 1.5, w, 1.5);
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
  // security bars (men-goshi) on ground and stair windows of older blocks
  if (o.bars) {
    const bc = o.barCol ?? '#a3a7aa';
    for (let bx = x + 4; bx < x + w - 2; bx += o.bars) { p.rect(bx, y - 2, 2.5, h + 4, bc, 130); p.e.fillStyle = '#000'; p.e.fillRect(bx, y - 2, 2.5, h + 4); }
    p.rect(x - 2, y - 3, w + 4, 3, bc, 130); p.rect(x - 2, y + h, w + 4, 3, bc, 130);
    p.a.fillStyle = 'rgba(0,0,0,0.25)'; p.a.fillRect(x - 2, y + h + 3, w + 4, 2);
  }
}

// Generic facade: background + grid of windows, then weathering.
function facade(p, o) {
  const r = p.rng;
  const bays = o.bays, floors = o.floors;
  const bw = S / bays, fh = S / floors;
  const bg = o.bg;
  if (o.tiles) {
    units(p, {
      w: o.tiles * (o.tileSq ? 1 : 2), h: o.tiles, bond: !o.tileSq, grout: 1.5, groutCol: shade(bg, 0.72), gloss: 70, groutGloss: 10,
      cols: o.tileCols || [bg, bg, bg, shade(bg, 1.05), shade(bg, 0.94), o.tileAlt || shade(bg, 0.88)], vary: 0.05, chip: 0.008, missing: 0.0015,
    });
  } else {
    p.rect(0, 0, S, S, bg, o.bgGloss ?? 20);
    if (o.panels) {
      // precast / metal panel joints with sealant
      const [pw, ph] = o.panels;
      for (let x = 0; x < S; x += pw) { p.rect(x, 0, 2, S, shade(bg, 0.62), 40); p.rect(x + 2, 0, 1, S, shade(bg, 1.12)); }
      for (let y = 0; y < S; y += ph) { p.rect(0, y, S, 2, shade(bg, 0.62), 40); p.rect(0, y + 2, S, 1, shade(bg, 1.12)); }
    }
  }
  const cells = [];
  for (let fy = 0; fy < floors; fy++) {
    if (o.slab) {
      p.rect(0, fy * fh + fh - o.slab, S, o.slab, o.slabCol ?? shade(bg, 0.85), 30);
      p.rect(0, fy * fh + fh - o.slab, S, 1.5, 'rgba(255,255,255,0.18)');
      p.rect(0, fy * fh + fh, S, 2, 'rgba(0,0,0,0.22)');
    }
    for (let bx = 0; bx < bays; bx++) {
      const ww = bw * (o.winW ?? 0.6), wh = fh * (o.winH ?? 0.55);
      const x = bx * bw + (bw - ww) / 2 + (o.winOffX ?? 0) * bw;
      const y = fy * fh + (fh - wh) * (o.winY ?? 0.35);
      if (o.skip && r.chance(o.skip)) continue;
      const win = o.win || {};
      windowCell(p, x, y, ww, wh, o.barsBottom && fy === floors - 1 ? { ...win, bars: o.barsBottom } : win);
      if (o.sill) {
        p.rect(x - 3, y + wh, ww + 6, 4, shade(bg, 1.1), 30);
        p.rect(x - 3, y + wh + 4, ww + 6, 1.5, 'rgba(0,0,0,0.3)');
      }
      cells.push([x, y, ww, wh]);
    }
  }
  if (!o.tiles && o.patch !== false) patches(p, r.int(0, 3), bg, { min: 16, max: 60 });
  weather(p, { mottle: o.mottle ?? 0.1, grain: 0.07, speck: o.tiles ? 0.02 : (o.speck ?? 0.06), dirt: o.dirt ?? 0.3, streak: o.streak ?? 0.32, tint: o.tint });
  // stains running from the window corners and sills, cracks from the corners
  const da = o.dripA ?? 0.15;
  for (const [x, y, ww, wh] of cells) {
    if (r.chance(0.75)) drips(p, x + r.range(-3, ww * 0.15), y + wh + (o.sill ? 5 : 1), ww * r.range(0.15, 0.4), r.range(16, fh * 0.75), da);
    if (r.chance(0.45)) drips(p, x + ww * r.range(0.6, 0.85), y + wh + (o.sill ? 5 : 1), ww * r.range(0.1, 0.3), r.range(12, fh * 0.6), da * 0.8);
    if (!o.tiles && r.chance(o.crack ?? 0.1)) cracks(p, 1, { x: r.chance(0.5) ? x : x + ww, y: r.chance(0.5) ? y : y + wh, ang: r.chance(0.5) ? Math.PI * 0.6 : Math.PI * 0.35, a: 0.35 });
  }
  if (o.slab) for (let fy = 0; fy < floors; fy++) for (let k = 0; k < 3; k++) if (r.chance(0.6)) drips(p, r.next() * S, fy * fh + fh + 2, r.range(10, 40), r.range(10, 40), da * 0.7);
  if (o.after) o.after(p, cells);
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
      // faint interior: ceiling line, desks, the odd blind
      p.a.fillStyle = 'rgba(0,0,0,0.12)'; p.a.fillRect(x, y + fh * 0.1, bw, 2);
      if (r.chance(0.3)) { p.a.fillStyle = 'rgba(230,232,235,0.18)'; p.a.fillRect(x, y, bw, fh * r.range(0.2, 0.6)); }
      // spandrel panel (opaque band at slab)
      p.rect(x, y + fh * 0.82, bw, fh * 0.18, o.spandrel, 140);
      p.rect(x, y + fh * 0.82, bw, 1.5, 'rgba(255,255,255,0.2)');
      p.light(x, y + fh * 0.82, bw, fh * 0.18, '#000', 1);
    }
  }
  // mullions
  for (let bx = 0; bx <= bays; bx++) {
    p.rect(bx * bw - 2, 0, 4, S, o.mullion, 160);
    p.rect(bx * bw - 2, 0, 1, S, 'rgba(255,255,255,0.25)');
    p.e.fillStyle = '#000'; p.e.fillRect(bx * bw - 2, 0, 4, S);
    if (o.subMullion) { p.rect(bx * bw + bw / 2 - 1, 0, 2, S, o.mullion, 160); p.e.fillRect(bx * bw + bw / 2 - 1, 0, 2, S); }
  }
  weather(p, { mottle: 0.05, grain: 0.03, dirt: 0.22, streak: 0.35, tint: [0.78, 0.76, 0.72] });
  for (let fy = 0; fy < floors; fy++) for (let bx = 0; bx < bays; bx++) if (r.chance(0.35)) drips(p, bx * bw + r.range(0, bw * 0.7), fy * fh + fh * 0.82 + fh * 0.18, r.range(8, 30), r.range(10, 50), 0.08);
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
// dark soft blots: oil drips, spilled drinks, wet patches
function blots(p, n, a = 0.3, col = '18,18,20', smin = 8, smax = 40) {
  const r = p.rng, ctx = p.a;
  for (let i = 0; i < n; i++) {
    const x = r.next() * S, y = r.next() * S, s = r.range(smin, smax);
    ctx.save(); ctx.translate(x, y); ctx.scale(1, r.range(0.5, 1.2)); ctx.rotate(r.next() * 3);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s);
    g.addColorStop(0, `rgba(${col},${a * r.range(0.5, 1)})`); g.addColorStop(0.7, `rgba(${col},${a * 0.4})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.fillRect(-s, -s, s * 2, s * 2);
    ctx.restore();
  }
}
function dots(p, n, cols, smin = 1, smax = 3, a = 1) {
  const r = p.rng;
  p.a.globalAlpha = a;
  for (let i = 0; i < n; i++) {
    p.a.fillStyle = r.pick(cols);
    const s = r.range(smin, smax);
    p.a.beginPath(); p.a.arc(r.next() * S, r.next() * S, s, 0, 7); p.a.fill();
  }
  p.a.globalAlpha = 1;
}

// ---------------------------------------------------------------- layer definitions
// Plain white: geometry tinted entirely by vertex colours (the world-space detail map in
// the shader still gives it grain and grime).
def('WHITE', { tile: 4 }, (p) => { p.rect(0, 0, S, S, '#ffffff', 20); });
def('WHITE_GLOSS', { tile: 4 }, (p) => { p.rect(0, 0, S, S, '#ffffff', 170); });
def('PAINT', { tile: 4 }, (p) => {
  p.rect(0, 0, S, S, '#f2f2f0', 70);
  weather(p, { mottle: 0.07, grain: 0.05, speck: 0.04, dirt: 0.25, streak: 0.4, protect: false });
  scratches(p, 50, 0.14);
  rustSpots(p, 4, { min: 2, max: 7 });
});

// --- ground
def('ASPHALT', { tile: 8 }, (p) => {
  const r = p.rng;
  groundTex(p, '#4a4b4f', { speck: 16000, lo: 0.66, hi: 1.38, size: 2.2, gloss: 25 });
  dots(p, 2600, ['#7a7b7e', '#88898c', '#6c6d70', '#9a9890'], 0.5, 1.4);
  weather(p, { mottle: 0.16, grain: 0.12, dirt: 0.3, streak: 0, tint: [0.72, 0.72, 0.74], protect: false });
  // patched trenches: darker, newer asphalt with a sealed seam
  for (let i = 0; i < 3; i++) {
    const x = r.next() * S, y = r.next() * S, w = r.range(40, 170), h = r.range(26, 110);
    p.a.fillStyle = 'rgba(46,47,50,0.5)'; p.a.fillRect(x, y, w, h);
    p.gloss(x, y, w, h, 30);
    p.a.fillStyle = 'rgba(110,110,112,0.35)';
    for (let k = 0; k < w * h / 30; k++) p.a.fillRect(x + r.next() * w, y + r.next() * h, 1.2, 1.2);
    p.a.strokeStyle = 'rgba(20,20,22,0.35)'; p.a.lineWidth = 2; p.a.strokeRect(x, y, w, h);
  }
  // crack sealing: glossy black meandering lines
  p.a.strokeStyle = 'rgba(18,18,20,0.7)'; p.a.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    let x = r.next() * S, y = r.next() * S, a = r.next() * 6.28;
    p.a.beginPath(); p.a.moveTo(x, y);
    for (let k = 0; k < 10; k++) { a += r.range(-0.6, 0.6); x += Math.cos(a) * 14; y += Math.sin(a) * 14; p.a.lineTo(x, y); }
    p.a.stroke();
  }
  cracks(p, 10, { a: 0.55, long: true });
  blots(p, 7, 0.3);
});
def('ASPHALT_LIGHT', { tile: 8 }, (p) => {
  groundTex(p, '#606166', { speck: 12000, lo: 0.72, hi: 1.32, size: 2.2, gloss: 20 });
  dots(p, 2200, ['#8a8b8e', '#9a9a98', '#7a7b7e'], 0.5, 1.4);
  weather(p, { mottle: 0.15, grain: 0.12, dirt: 0.28, streak: 0, tint: [0.74, 0.74, 0.76], protect: false });
  cracks(p, 8, { a: 0.45, long: true });
  blots(p, 5, 0.22);
});
def('SIDEWALK', { tile: 3 }, (p) => {
  // grey interlocking pavers, half bond
  units(p, { w: S / 12, h: S / 6, bond: true, grout: 3, groutCol: '#5e5d59', cols: ['#a8a6a0', '#b2b0aa', '#9e9c97', '#aeaaa2', '#a4a29b'], vary: 0.06, gloss: 35, chip: 0.06 });
  weather(p, { mottle: 0.12, grain: 0.12, speck: 0.08, dirt: 0.32, streak: 0, tint: [0.76, 0.74, 0.7], protect: false });
  dots(p, 40, ['#d8d6d0', '#c8c6c0', '#3a3a3a'], 1.2, 3, 0.7); // chewing gum and stains
  blots(p, 4, 0.18, '40,36,30', 10, 30);
});
def('SIDEWALK_RED', { tile: 2.4 }, (p) => {
  units(p, { w: S / 4, h: S / 8, bond: true, grout: 3, groutCol: '#5a4a44', cols: ['#9b6a5a', '#8d5f52', '#a77565', '#94675b', '#b08a78'], vary: 0.07, gloss: 30, chip: 0.05 });
  weather(p, { mottle: 0.12, grain: 0.12, speck: 0.08, dirt: 0.3, streak: 0, tint: [0.74, 0.7, 0.68], protect: false });
  dots(p, 30, ['#d8cfc8', '#3a3030'], 1.2, 3, 0.6);
});
def('TACTILE', { tile: 0.6 }, (p) => {
  p.rect(0, 0, S, S, '#d9b228', 60);
  p.a.fillStyle = '#e8c33a';
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    p.a.beginPath(); p.a.arc(64 + x * 128, 64 + y * 128, 34, 0, Math.PI * 2); p.a.fill();
    p.a.fillStyle = 'rgba(255,255,255,0.25)'; p.a.beginPath(); p.a.arc(58 + x * 128, 58 + y * 128, 14, 0, Math.PI * 2); p.a.fill();
    p.a.fillStyle = '#e8c33a';
  }
  p.a.strokeStyle = '#a8861c'; p.a.lineWidth = 6; p.a.strokeRect(0, 0, S, S);
  weather(p, { mottle: 0.1, grain: 0.1, dirt: 0.4, streak: 0, tint: [0.7, 0.68, 0.62], protect: false });
});
def('CONCRETE', { tile: 4 }, (p) => {
  const r = p.rng;
  groundTex(p, '#a3a19b', { speck: 6000, lo: 0.86, hi: 1.12, size: 2.5, gloss: 20 });
  // broom finish
  p.a.globalAlpha = 0.06;
  for (let y = 0; y < S; y += 2) p.rect(0, y + r.next(), S, 1, r.chance(0.5) ? '#000' : '#fff');
  p.a.globalAlpha = 1;
  weather(p, { mottle: 0.14, grain: 0.1, speck: 0.08, dirt: 0.3, streak: 0.15, protect: false });
  p.rect(0, S / 2 - 1, S, 2, 'rgba(40,40,40,0.45)');
  cracks(p, 4, { a: 0.4 });
  blots(p, 3, 0.15, '40,36,30');
});
def('CONCRETE_DARK', { tile: 4 }, (p) => {
  groundTex(p, '#77756f', { speck: 6000, lo: 0.86, hi: 1.12, size: 2.5 });
  weather(p, { mottle: 0.15, grain: 0.1, speck: 0.08, dirt: 0.35, streak: 0.35, protect: false });
  cracks(p, 3, { a: 0.35 });
});
def('GRASS', { tile: 4 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#4f6b34', 10);
  for (let i = 0; i < 16000; i++) {
    p.a.fillStyle = r.pick(['#5b7a3a', '#46602e', '#6a8a45', '#3f5729', '#738f4a', '#7a8a4a']);
    p.a.fillRect(r.next() * S, r.next() * S, 1.5, r.range(2, 6));
  }
  weather(p, { mottle: 0.25, grain: 0.1, dirt: 0.35, streak: 0, tint: [0.82, 0.74, 0.55], protect: false });
});
def('GRAVEL', { tile: 3 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#b9b4a8', 15);
  for (let i = 0; i < 12000; i++) {
    p.a.fillStyle = r.pick(['#cfcabe', '#a8a296', '#bdb8ad', '#9a958a', '#e0dbcf']);
    const s = r.range(1.5, 4);
    p.a.fillRect(r.next() * S, r.next() * S, s, s * 0.8);
  }
  weather(p, { mottle: 0.12, grain: 0.06, dirt: 0.25, streak: 0, protect: false });
});
def('DIRT', { tile: 4 }, (p) => {
  groundTex(p, '#7d6a52', { speck: 8000, lo: 0.8, hi: 1.2, size: 3 });
  weather(p, { mottle: 0.22, grain: 0.12, dirt: 0.35, streak: 0, tint: [0.72, 0.68, 0.6], protect: false });
  dots(p, 600, ['#9a8a74', '#5e4e3a', '#b0a088'], 1, 2.5, 0.8);
});
def('STONE_PATH', { tile: 3 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#5c5a54', 10);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) {
    const X = x * 171 + (y % 2) * 85 + 4, Y = y * 128 + 4;
    p.rect(X, Y, 163, 120, r.pick(['#a29d93', '#9a958b', '#aca79c', '#8f8a80']), 40);
    p.rect(X, Y, 163, 2, 'rgba(255,255,255,0.15)'); p.rect(X, Y + 118, 163, 2, 'rgba(0,0,0,0.25)');
  }
  weather(p, { mottle: 0.15, grain: 0.14, speck: 0.1, dirt: 0.35, streak: 0, tint: [0.72, 0.76, 0.6], protect: false });
});
def('PLAZA', { tile: 4 }, (p) => {
  units(p, { w: 128, h: 128, grout: 2, groutCol: '#8a857a', cols: ['#c9c3b7', '#beb8ac', '#d2ccc0', '#b8b2a6'], vary: 0.04, gloss: 80, chip: 0.05 });
  dots(p, 5000, ['#a8a296', '#e0dace', '#8e887c', '#d8d0c4'], 0.4, 1.1, 0.6); // granite speckle
  weather(p, { mottle: 0.1, grain: 0.08, dirt: 0.25, streak: 0, protect: false });
  blots(p, 4, 0.12, '40,36,30');
});
def('WOOD', { tile: 2 }, (p) => {
  const r = p.rng;
  for (let y = 0; y < 8; y++) {
    const c = r.pick(['#7a5534', '#6e4b2e', '#85603c', '#73502f']);
    p.rect(0, y * 64, S, 62, c, 30);
    p.rect(0, y * 64 + 62, S, 2, '#2a1a0e');
  }
  woodGrain(p, 0.4);
  for (let y = 0; y < 8; y++) for (let k = 0; k < 2; k++) {
    const x = r.next() * S; p.a.fillStyle = 'rgba(40,24,12,0.7)'; p.a.beginPath(); p.a.arc(x, y * 64 + 31, 2, 0, 7); p.a.fill(); // nails
  }
  weather(p, { mottle: 0.12, grain: 0.08, dirt: 0.3, streak: 0.2, tint: [0.72, 0.68, 0.62], protect: false });
});
def('METAL', { tile: 2 }, (p) => {
  groundTex(p, '#8d9196', { speck: 3000, lo: 0.92, hi: 1.08, size: 2, gloss: 150 });
  weather(p, { mottle: 0.08, grain: 0.06, dirt: 0.28, streak: 0.35, tint: [0.75, 0.7, 0.64], protect: false });
  scratches(p, 70, 0.18);
  rustSpots(p, 5, { min: 2, max: 8 });
});
def('GRATING', { tile: 1 }, (p) => {
  p.rect(0, 0, S, S, '#2a2b2d', 60);
  for (let i = 0; i < S; i += 16) { p.rect(i, 0, 6, S, '#77797d', 140); p.rect(i, 0, 1.5, S, 'rgba(255,255,255,0.2)'); }
  for (let i = 0; i < S; i += 64) { p.rect(0, i, S, 6, '#77797d', 140); }
  weather(p, { mottle: 0.12, grain: 0.1, dirt: 0.4, streak: 0, tint: [0.66, 0.5, 0.38], protect: false });
});
def('CORRUGATED', { tile: 3 }, (p) => {
  const r = p.rng;
  for (let x = 0; x < S; x += 16) {
    const gr = p.a.createLinearGradient(x, 0, x + 16, 0);
    gr.addColorStop(0, '#8e959a'); gr.addColorStop(0.5, '#b6bdc2'); gr.addColorStop(1, '#7c8388');
    p.a.fillStyle = gr; p.a.fillRect(x, 0, 16, S);
  }
  p.gloss(0, 0, S, S, 90);
  weather(p, { mottle: 0.12, grain: 0.05, dirt: 0.35, streak: 0.55, tint: [0.7, 0.56, 0.44], protect: false });
  // fixings along the purlins bleed rust
  for (let y = 40; y < S; y += 128) for (let x = 8; x < S; x += 32) if (r.chance(0.45)) rust(p, x, y, r.range(10, 70), r.range(2, 5), 0.3);
  rustSpots(p, 6, { min: 4, max: 16 });
});
def('BLOCKWALL', { tile: 1.6 }, (p) => {
  const r = p.rng;
  units(p, { w: S / 2, h: S / 4, bond: true, grout: 5, groutCol: '#7a7872', cols: ['#a9a69f', '#a19e97', '#b0ada6', '#9a978f'], vary: 0.05, chip: 0.1 });
  weather(p, { mottle: 0.16, grain: 0.12, speck: 0.12, dirt: 0.35, streak: 0.4, damp: { h: 150, k: 0.35 }, moss: 0.8, top: { h: 40, k: 0.3 }, protect: false });
  // efflorescence: white salts washing out of the joints
  for (let i = 0; i < 6; i++) drips(p, r.next() * S, r.int(0, 3) * 128 + 125, r.range(10, 40), r.range(10, 50), 0.12, [235, 232, 222]);
  cracks(p, 2, { a: 0.4 });
});
def('BRICK', { tile: 2 }, (p) => {
  units(p, { w: S / 6, h: S / 16, bond: true, grout: 4, groutCol: '#c8c0b4', cols: ['#8e4a36', '#9b5440', '#83432f', '#a35e48', '#7a3e2c'], vary: 0.09, chip: 0.06, odd: 0.04 });
  weather(p, { mottle: 0.12, grain: 0.12, speck: 0.1, dirt: 0.3, streak: 0.35, protect: false });
});
def('ROOF_CONCRETE', { tile: 6 }, (p) => {
  const r = p.rng;
  groundTex(p, '#8f8e8a', { speck: 7000, lo: 0.86, hi: 1.12, size: 2.5 });
  // waterproofing sheet lanes with overlapping seams
  for (let y = 0; y < S; y += 64) {
    p.a.fillStyle = `rgba(${r.chance(0.5) ? '255,255,255' : '0,0,0'},${r.range(0.02, 0.06)})`; p.a.fillRect(0, y, S, 64);
    p.rect(0, y, S, 2, 'rgba(50,50,48,0.35)'); p.rect(0, y + 2, S, 1, 'rgba(255,255,255,0.15)');
  }
  weather(p, { mottle: 0.2, grain: 0.1, speck: 0.08, dirt: 0.45, streak: 0, moss: 0.6, damp: { h: 60, k: 0.2 }, tint: [0.7, 0.72, 0.62], protect: false });
  blots(p, 8, 0.2, '50,52,44', 20, 70); // dried puddles
  patches(p, 3, '#8f8e8a', { min: 30, max: 90 });
  cracks(p, 3, { a: 0.35 });
});
function kawara(p, base) {
  const r = p.rng;
  p.rect(0, 0, S, S, shade(base, 0.6), 80);
  const rows = 12, cols = 10, rh = S / rows, cw = S / cols;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const gr = p.a.createLinearGradient(x * cw, 0, x * cw + cw, 0);
      const f = r.range(0.9, 1.1);
      gr.addColorStop(0, shade(base, 0.7 * f)); gr.addColorStop(0.45, shade(base, 1.15 * f)); gr.addColorStop(1, shade(base, 0.75 * f));
      p.a.fillStyle = gr;
      p.a.fillRect(x * cw, y * rh, cw, rh - 3);
    }
    p.rect(0, y * rh + rh - 4, S, 4, shade(base, 0.45));
  }
  p.gloss(0, 0, S, S, 110);
  weather(p, { mottle: 0.12, grain: 0.06, dirt: 0.3, streak: 0.25, tint: [0.78, 0.76, 0.66], protect: false });
  dots(p, 160, ['rgba(200,196,140,0.7)', 'rgba(170,176,130,0.6)', 'rgba(230,228,210,0.5)'], 1, 4); // lichen
}
def('ROOF_TILE_GREY', { tile: 3 }, (p) => kawara(p, '#5c6066'));
def('ROOF_TILE_BLUE', { tile: 3 }, (p) => kawara(p, '#3f5368'));
def('ROOF_TILE_BROWN', { tile: 3 }, (p) => kawara(p, '#6e4e3e'));
def('ROOF_TILE_GREEN', { tile: 3 }, (p) => kawara(p, '#4f7766')); // oxidised copper (temples)
def('ROOF_METAL', { tile: 3 }, (p) => {
  const r = p.rng;
  for (let x = 0; x < S; x += 32) { p.rect(x, 0, 28, S, '#7d8a8f', 120); p.rect(x + 28, 0, 4, S, '#5a6569', 120); p.rect(x + 26, 0, 2, S, 'rgba(255,255,255,0.2)'); }
  weather(p, { mottle: 0.12, grain: 0.05, dirt: 0.35, streak: 0.5, tint: [0.72, 0.58, 0.46], protect: false });
  for (let i = 0; i < 10; i++) rust(p, r.int(0, 15) * 32 + 28, r.next() * S, r.range(20, 90), 4, 0.25);
});
def('RAIL_TRACK', { tile: 4 }, (p) => {
  groundTex(p, '#6d6a64', { speck: 12000, lo: 0.6, hi: 1.4, size: 4 });
  for (let y = 0; y < S; y += 64) { p.rect(40, y, S - 80, 22, '#5a4b3c', 10); p.rect(40, y, S - 80, 2, 'rgba(255,255,255,0.12)'); }
  weather(p, { mottle: 0.15, grain: 0.1, dirt: 0.4, streak: 0, tint: [0.7, 0.55, 0.42], protect: false });
});
def('BARK', { tile: 1 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#4b3a2c', 10);
  for (let i = 0; i < 300; i++) { p.a.globalAlpha = 0.4; p.rect(r.next() * S, r.next() * S, r.range(2, 6), r.range(30, 120), r.pick(['#2f241b', '#5e4a39'])); }
  p.a.globalAlpha = 1;
  weather(p, { mottle: 0.15, grain: 0.15, dirt: 0.2, streak: 0.4, tint: [0.75, 0.8, 0.65], protect: false });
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
  weather(p, { mottle: 0.06, grain: 0.05, dirt: 0.12, streak: 0, protect: false });
  p.light(0, 0, S, S, '#ffd9a0', 0.3);
  for (let i = 0; i <= 4; i++) { p.rect(i * 128 - 6, 0, 12, S, '#5a3d22'); p.e.fillStyle = '#000'; p.e.fillRect(i * 128 - 6, 0, 12, S); }
  for (let i = 0; i <= 6; i++) { p.rect(0, i * 85 - 4, S, 8, '#5a3d22'); p.e.fillStyle = '#000'; p.e.fillRect(0, i * 85 - 4, S, 8); }
});

// --- facades (tile = bays x floors)
def('F_GLASS_BLUE', { bays: 4, floors: 4 }, (p) => curtainWall(p, { bays: 4, floors: 4, glass: '#46647e', spandrel: '#2c3a46', mullion: '#9aa6b0', subMullion: true }));
def('F_GLASS_TEAL', { bays: 4, floors: 4 }, (p) => curtainWall(p, { bays: 4, floors: 4, glass: '#3f6d6c', spandrel: '#24403f', mullion: '#c9d0d3' }));
def('F_GLASS_DARK', { bays: 4, floors: 4 }, (p) => curtainWall(p, { bays: 4, floors: 4, glass: '#2f3540', spandrel: '#1b1f26', mullion: '#585f68', subMullion: true }));
def('F_GLASS_SILVER', { bays: 4, floors: 4 }, (p) => curtainWall(p, { bays: 4, floors: 4, glass: '#7d8a96', spandrel: '#aab3bb', mullion: '#d7dde2' }));
def('F_OFFICE_PUNCH', { bays: 4, floors: 4 }, (p) => facade(p, { bays: 4, floors: 4, bg: '#c9bfae', panels: [128, 64], speck: 0.1, winW: 0.62, winH: 0.5, slab: 6, win: { kind: 'office', frame: '#8f959a', glass: '#43586a', blinds: true }, sill: true, patch: false }));
def('F_OFFICE_RIBBON', { bays: 2, floors: 4, lgrid: [8, 4] }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#e4e2dc', 30);
  if (p.meta) p.meta.ribbons = [0, 1, 2, 3].map((f) => ({ v0: 1 - (f * 128 + 104) / S, v1: 1 - (f * 128 + 34) / S }));
  for (let f = 0; f < 4; f++) {
    const y = f * 128 + 34, h = 70;
    const gr = p.a.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, '#5f7a90'); gr.addColorStop(1, '#2e3e4c');
    p.a.fillStyle = gr; p.a.fillRect(0, y, S, h);
    p.gloss(0, y, S, h, 230);
    p.rect(0, y + h, S, 2, 'rgba(255,255,255,0.3)');
    p.rect(0, y - 2, S, 2, 'rgba(0,0,0,0.25)');
    for (let x = 0; x < S; x += 64) {
      p.light(x, y, 64, h, litColor(r, 'office'), r.next());
      p.rect(x, y, 3, h, '#c9ced2', 150);
      p.e.fillStyle = '#000'; p.e.fillRect(x, y, 3, h);
    }
  }
  weather(p, { mottle: 0.06, grain: 0.05, speck: 0.04, dirt: 0.25, streak: 0.4 });
  for (let f = 0; f < 4; f++) for (let k = 0; k < 6; k++) drips(p, r.next() * S, f * 128 + 106, r.range(10, 50), r.range(10, 50), 0.12);
});
def('F_OFFICE_GRID', { bays: 4, floors: 4 }, (p) => facade(p, { bays: 4, floors: 4, bg: '#8e9296', panels: [128, 128], winW: 0.78, winH: 0.66, winY: 0.4, slab: 10, slabCol: '#a9adb1', win: { kind: 'office', frame: '#5d6267', glass: '#3a4b59', blinds: true, frameW: 4 }, patch: false }));
def('F_TILE_BROWN', { bays: 4, floors: 4 }, (p) => facade(p, { bays: 4, floors: 4, bg: '#8a6450', tiles: 8, tileAlt: '#6e4a3a', winW: 0.5, winH: 0.5, sill: true, win: { kind: 'home', frame: '#c2c4c6' }, dirt: 0.35 }));
def('F_TILE_BEIGE', { bays: 4, floors: 4 }, (p) => facade(p, { bays: 4, floors: 4, bg: '#cdb99a', tiles: 8, winW: 0.55, winH: 0.5, sill: true, win: { kind: 'office', frame: '#9ea3a8', blinds: true } }));
def('F_TILE_WHITE', { bays: 4, floors: 4 }, (p) => facade(p, { bays: 4, floors: 4, bg: '#e2ddd3', tiles: 8, winW: 0.6, winH: 0.52, win: { kind: 'office', frame: '#a6abb0' }, dirt: 0.35, streak: 0.4 }));
def('F_TILE_GREY', { bays: 4, floors: 4 }, (p) => facade(p, { bays: 4, floors: 4, bg: '#9a9893', tiles: 8, winW: 0.55, winH: 0.48, win: { kind: 'home', frame: '#c4c6c8' }, dirt: 0.35, barsBottom: 7 }));
def('F_TILE_PINK', { bays: 4, floors: 4 }, (p) => facade(p, { bays: 4, floors: 4, bg: '#d4b1a6', tiles: 8, winW: 0.5, winH: 0.5, sill: true, win: { kind: 'home' } }));
def('F_PANEL_GREEN', { bays: 4, floors: 4 }, (p) => facade(p, { bays: 4, floors: 4, bg: '#8fa39a', panels: [64, 128], winW: 0.66, winH: 0.55, slab: 8, slabCol: '#e0e2dc', win: { kind: 'office', frame: '#e0e2e4' }, patch: false }));
def('F_COMMERCIAL', { bays: 2, floors: 4 }, (p) => {
  // mixed-use small building: wide windows, posters, tenant stickers
  const r = p.rng;
  const bg = r.pick(['#d9d4ca', '#c8ccce', '#e0d8c8']);
  p.rect(0, 0, S, S, bg, 25);
  const cells = [];
  for (let f = 0; f < 4; f++) {
    for (let b = 0; b < 2; b++) {
      const x = b * 256 + 18, y = f * 128 + 26, w = 220, h = 84;
      windowCell(p, x, y, w, h, { kind: r.chance(0.5) ? 'shop' : 'office', frame: '#9aa0a5', curtainChance: 0.2, blinds: r.chance(0.4) });
      cells.push([x, y, w, h]);
      // window lettering / poster
      if (r.chance(0.6)) {
        const c = r.pick(['#d6332e', '#e8a33a', '#2e6fd6', '#1f9a5b', '#ffffff', '#f2e33a']);
        p.rect(x + 10, y + 8, r.range(60, 180), 18, c, 60);
        p.light(x + 10, y + 8, 120, 18, c, r.next() * 0.5);
      }
    }
    p.rect(0, f * 128 + 120, S, 8, '#a8a49c', 30);
    p.rect(0, f * 128 + 120, S, 1.5, 'rgba(255,255,255,0.25)');
  }
  weather(p, { mottle: 0.1, grain: 0.06, speck: 0.06, dirt: 0.3, streak: 0.4 });
  for (const [x, y, w, h] of cells) { drips(p, x + r.range(0, 30), y + h + 2, r.range(20, 60), r.range(10, 34), 0.14); }
  for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) drips(p, r.next() * S, f * 128 + 128, r.range(10, 40), r.range(10, 26), 0.12);
  patches(p, r.int(0, 2), bg);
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
  weather(p, { mottle: 0.12, grain: 0.06, speck: 0.08, dirt: 0.3, streak: 0.4, tint: [0.7, 0.68, 0.7] });
});
def('F_APT_BALCONY', { bays: 2, floors: 4 }, (p) => {
  // wall behind balconies: sliding glass doors with curtains
  const r = p.rng;
  const bg = r.pick(['#e6e1d6', '#d9d5cc', '#efe9de']);
  p.rect(0, 0, S, S, bg, 20);
  for (let f = 0; f < 4; f++) for (let b = 0; b < 2; b++) {
    const x = b * 256 + 30, y = f * 128 + 18, w = 196, h = 100;
    windowCell(p, x, y, w, h, { kind: 'home', frame: '#b9bcbf', curtainChance: 0.85, glass: '#495a66' });
    p.rect(b * 256, f * 128, 6, 128, '#c8c3b8', 10);
  }
  weather(p, { mottle: 0.1, grain: 0.06, speck: 0.07, dirt: 0.3, streak: 0.35 });
  for (let f = 0; f < 4; f++) for (let k = 0; k < 5; k++) drips(p, r.next() * S, f * 128 + 2, r.range(10, 40), r.range(12, 30), 0.12);
});
def('F_APT_CORRIDOR', { bays: 2, floors: 4 }, (p) => {
  // corridor side: steel doors + small frosted windows + meter boxes
  const r = p.rng;
  const wall = r.pick(['#d8d3c8', '#cfd2d0', '#e3ddd0']);
  p.rect(0, 0, S, S, wall, 15);
  for (let f = 0; f < 4; f++) for (let b = 0; b < 2; b++) {
    const x0 = b * 256, y0 = f * 128;
    const dc = r.pick(['#7a5a40', '#5d6d7a', '#8a8f94', '#6b4a3a', '#a7a196']);
    p.rect(x0 + 30, y0 + 22, 62, 106, dc, 60);
    p.rect(x0 + 34, y0 + 26, 54, 98, shade(dc, 1.08));
    p.rect(x0 + 80, y0 + 70, 6, 10, '#d8d8d8', 160);
    p.rect(x0 + 32, y0 + 24, 58, 2, shade(dc, 1.3));
    p.rect(x0 + 52, y0 + 40, 18, 4, '#3a3a3a'); // mail slot
    // frosted window with a faint light
    p.rect(x0 + 120, y0 + 40, 90, 46, '#9fb0ba', 160);
    p.rect(x0 + 120, y0 + 40, 90, 46, 'rgba(255,255,255,0.25)');
    p.light(x0 + 122, y0 + 42, 86, 42, r.pick(WARM), r.next());
    for (let k = 0; k < 5; k++) p.rect(x0 + 120, y0 + 44 + k * 9, 90, 2, '#7d8a90');
    // meter box + lamp above door
    p.rect(x0 + 225, y0 + 50, 22, 30, '#b8b6ae', 40);
    p.rect(x0 + 228, y0 + 54, 16, 10, '#2a2c2e', 200);
    p.rect(x0 + 50, y0 + 10, 20, 8, '#fff6dd', 100);
    p.light(x0 + 50, y0 + 10, 20, 8, '#fff2cc', 0.02);
  }
  weather(p, { mottle: 0.1, grain: 0.06, speck: 0.07, dirt: 0.32, streak: 0.35 });
  for (let f = 0; f < 4; f++) for (let b = 0; b < 2; b++) {
    const x0 = b * 256, y0 = f * 128;
    drips(p, x0 + 120, y0 + 87, 90, r.range(10, 30), 0.12);
    if (r.chance(0.4)) rust(p, x0 + 236, y0 + 80, r.range(10, 30), 3, 0.2);
  }
  cracks(p, r.int(1, 3), { a: 0.3 });
});
def('F_APT_PLAIN', { bays: 3, floors: 4 }, (p) => facade(p, { bays: 3, floors: 4, bg: '#dcd6ca', winW: 0.32, winH: 0.35, skip: 0.35, win: { kind: 'home', frame: '#bbbec1', glass: '#7e909a' }, dirt: 0.35, streak: 0.4, crack: 0.2 }));
def('F_HOUSE_WHITE', { bays: 2, floors: 2 }, (p) => {
  // fibre-cement lap siding
  const r = p.rng;
  p.rect(0, 0, S, S, r.pick(['#ebe6dc', '#e4e0d6', '#f0ece2']), 20);
  for (let y = 0; y < S; y += 16) { p.rect(0, y, S, 2, 'rgba(0,0,0,0.12)'); p.rect(0, y + 2, S, 1, 'rgba(255,255,255,0.3)'); }
  for (let k = 0; k < 6; k++) p.rect(r.next() * S, r.int(0, 31) * 16, 2, 16, 'rgba(0,0,0,0.12)');
  const cells = [];
  for (let f = 0; f < 2; f++) for (let b = 0; b < 2; b++) {
    if (r.chance(0.25)) continue;
    const w = r.range(90, 150), h = r.range(80, 140);
    const x = b * 256 + (256 - w) / 2, y = f * 256 + 60;
    windowCell(p, x, y, w, h, { kind: 'home', frame: '#c0c3c6', curtainChance: 0.8, bars: f === 1 && r.chance(0.4) ? 8 : 0 });
    cells.push([x, y, w, h]);
  }
  weather(p, { mottle: 0.08, grain: 0.05, dirt: 0.3, streak: 0.4 });
  for (const [x, y, w, h] of cells) drips(p, x, y + h + 1, w * r.range(0.3, 0.8), r.range(15, 50), 0.12);
});
def('F_HOUSE_BEIGE', { bays: 2, floors: 2 }, (p) => {
  // sprayed lysine render
  const r = p.rng;
  const bg = r.pick(['#cbb999', '#d4c3a3', '#bfae90']);
  p.rect(0, 0, S, S, bg, 15);
  const cells = [];
  for (let f = 0; f < 2; f++) for (let b = 0; b < 2; b++) {
    if (r.chance(0.25)) continue;
    const w = r.range(90, 150), h = r.range(80, 130);
    const x = b * 256 + (256 - w) / 2, y = f * 256 + 60;
    windowCell(p, x, y, w, h, { kind: 'home', frame: '#8c7a62', curtainChance: 0.8, bars: f === 1 && r.chance(0.35) ? 8 : 0 });
    cells.push([x, y, w, h]);
  }
  weather(p, { mottle: 0.12, grain: 0.1, speck: 0.16, dirt: 0.35, streak: 0.45 });
  for (const [x, y, w, h] of cells) {
    drips(p, x, y + h + 1, w * r.range(0.3, 0.8), r.range(20, 60), 0.15);
    if (r.chance(0.3)) cracks(p, 1, { x: x + w, y: y + h, ang: Math.PI * 0.4, a: 0.35 });
  }
  patches(p, r.int(0, 2), bg);
});
def('F_HOUSE_DARK', { bays: 2, floors: 2 }, (p) => {
  // dark galvalume rib siding
  const r = p.rng;
  p.rect(0, 0, S, S, '#5c5f63', 60);
  for (let x = 0; x < S; x += 12) { p.rect(x, 0, 2, S, 'rgba(0,0,0,0.3)'); p.rect(x + 2, 0, 1, S, 'rgba(255,255,255,0.12)'); }
  const cells = [];
  for (let f = 0; f < 2; f++) for (let b = 0; b < 2; b++) {
    if (r.chance(0.3)) continue;
    windowCell(p, b * 256 + 60, f * 256 + 70, 130, 110, { kind: 'home', frame: '#2c2e30', curtainChance: 0.8 });
    cells.push([b * 256 + 60, f * 256 + 70, 130, 110]);
  }
  weather(p, { mottle: 0.08, grain: 0.05, dirt: 0.25, streak: 0.5, tint: [0.85, 0.84, 0.82] });
  for (const [x, y, w, h] of cells) drips(p, x, y + h, w, r.range(20, 60), 0.1, [200, 200, 195]);
});
def('F_WOOD_MACHIYA', { bays: 2, floors: 2 }, (p) => {
  // dark wooden townhouse with lattice (koshi)
  const r = p.rng;
  p.rect(0, 0, S, S, '#4a3424', 15);
  for (let x = 0; x < S; x += 10) p.rect(x, 0, 2, S, 'rgba(0,0,0,0.25)');
  woodGrain(p, 0.35);
  for (let f = 0; f < 2; f++) for (let b = 0; b < 2; b++) {
    const x = b * 256 + 34, y = f * 256 + 50, w = 188, h = 150;
    p.rect(x, y, w, h, '#efe2c4', 10);
    p.light(x, y, w, h, '#ffc884', r.next() * 0.8);
    for (let k = 0; k < w; k += 14) { p.rect(x + k, y, 6, h, '#3a2818'); p.rect(x + k, y, 1.5, h, 'rgba(255,255,255,0.12)'); p.e.fillStyle = '#000'; p.e.fillRect(x + k, y, 6, h); }
  }
  weather(p, { mottle: 0.14, grain: 0.1, dirt: 0.25, streak: 0.35, tint: [0.8, 0.78, 0.72], protect: false });
});
// Blank side walls: the most visible surfaces in a dense city. Each repeat covers two
// bays by two floors.
def('F_BLANK', { bays: 2, floors: 2, tile: 6 }, (p) => {
  // ALC panel wall: 600 mm vertical panels with sealed joints, painted
  const r = p.rng;
  const bg = r.pick(['#bdb8ae', '#c9c4ba', '#b5b0a6']);
  p.rect(0, 0, S, S, bg, 15);
  for (let x = 0; x < S; x += 51.2) { p.rect(x, 0, 2, S, 'rgba(60,58,52,0.35)'); p.rect(x + 2, 0, 1, S, 'rgba(255,255,255,0.12)'); }
  p.rect(0, S / 2 - 1, S, 2, 'rgba(60,58,52,0.3)');
  weather(p, { mottle: 0.14, grain: 0.08, speck: 0.12, dirt: 0.42, streak: 0.55 });
  for (let k = 0; k < 6; k++) drips(p, r.next() * S, r.chance(0.5) ? 0 : S / 2, r.range(20, 70), r.range(40, 200), 0.14);
  for (let k = 0; k < 3; k++) rust(p, r.next() * S, r.next() * S, r.range(20, 80), 3, 0.22);
  patches(p, r.int(1, 3), bg, { min: 30, max: 90 });
});
def('F_BLANK_DARK', { bays: 2, floors: 2, tile: 6 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#6d6a66', 15);
  weather(p, { mottle: 0.16, grain: 0.1, speck: 0.12, dirt: 0.4, streak: 0.55, tint: [0.75, 0.74, 0.72] });
  for (let k = 0; k < 5; k++) drips(p, r.next() * S, r.next() * S * 0.5, r.range(20, 60), r.range(40, 160), 0.18);
  patches(p, r.int(1, 3), '#6d6a66', { min: 30, max: 90 });
  cracks(p, r.int(1, 3), { a: 0.4, long: true });
});

// --- ground floors (tile = bays x 1 floor; the bottom edge sits on the pavement)
def('G_SHOP', { bays: 2, floors: 1 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#2a2a2c', 40);
  for (let b = 0; b < 2; b++) {
    const x = b * 256 + 10, y = 70, w = 236, h = 400;
    // bright interior
    p.rect(x, y, w, h, '#d9d4c8', 200);
    // back wall, ceiling lights and gondola shelving with goods
    p.rect(x, y, w, 30, '#efece4', 200);
    for (let k = 0; k < 4; k++) p.rect(x + 14 + k * 58, y + 10, 40, 6, '#ffffff', 220);
    const nS = 4;
    for (let s = 0; s < nS; s++) {
      const sy = y + 54 + s * 80;
      p.rect(x + 10, sy + 26, w - 20, 8, '#8a8a8a');
      let kx = x + 14;
      while (kx < x + w - 16) {
        const pw = r.range(6, 16), ph = r.range(12, 28);
        const c = r.pick(['#d84a3a', '#3a7ad8', '#f0c83a', '#5ab84a', '#ffffff', '#e87ab8', '#333', '#f08a2a', '#8a5ad8', '#e8e0d0']);
        p.rect(kx, sy + 26 - ph, pw - 1.5, ph, c);
        p.rect(kx, sy + 26 - ph, 1, ph, 'rgba(255,255,255,0.3)');
        kx += pw;
      }
      // price strips
      p.rect(x + 10, sy + 30, w - 20, 3, '#f4e04a');
    }
    // aisle floor and a couple of figures
    p.rect(x, y + h - 40, w, 40, '#bdb6a8', 200);
    for (let k = 0; k < r.int(0, 2); k++) { const fx = x + r.range(30, w - 30); p.a.fillStyle = 'rgba(40,40,50,0.55)'; p.a.beginPath(); p.a.arc(fx, y + h - 120, 11, 0, 7); p.a.fill(); p.a.fillRect(fx - 12, y + h - 108, 24, 70); }
    p.light(x, y, w, h, '#fff4e4', 0.0);
    p.e.globalAlpha = 0.35; p.e.fillStyle = '#000';
    for (let s = 0; s < 4; s++) p.e.fillRect(x + 14, y + 34 + s * 80, w - 28, 26);
    p.e.globalAlpha = 1;
    // window stickers / posters
    if (r.chance(0.6)) { const c = r.pick(['#e8382e', '#ffd21f', '#1d6fd8', '#ffffff']); p.rect(x + 12, y + h - 120, 50, 70, c, 60); p.rect(x + 16, y + h - 112, 42, 10, '#111'); }
    p.rect(x, y, w, 6, '#888', 150);
    p.rect(x + w / 2 - 2, y, 4, h, '#777', 150);
  }
  p.rect(0, 0, S, 64, '#3c3c40', 40);
  p.rect(0, 62, S, 3, 'rgba(255,255,255,0.18)');
  weather(p, { mottle: 0.08, grain: 0.06, dirt: 0.3, streak: 0.3, damp: { h: 26, k: 0.3 } });
});
def('G_RESTAURANT', { bays: 2, floors: 1 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#3b2a1e', 30);
  for (let b = 0; b < 2; b++) {
    const x = b * 256 + 16, y = 90, w = 224, h = 380;
    p.rect(x, y, w, h, '#c08850', 180);
    // menu boards on the back wall, pendant lamps, counter
    for (let k = 0; k < 3; k++) { p.rect(x + 14 + k * 70, y + 30, 56, 34, '#f4ead0', 120); for (let l = 0; l < 4; l++) p.rect(x + 18 + k * 70, y + 36 + l * 7, 44 * r.range(0.4, 1), 3, '#3a2a1a'); }
    for (let k = 0; k < 3; k++) { p.a.fillStyle = '#ffd890'; p.a.beginPath(); p.a.arc(x + 40 + k * 70, y + 110, 9, 0, 7); p.a.fill(); p.rect(x + 39 + k * 70, y, 2, 100, '#2a1a10'); }
    p.rect(x, y + 270, w, 14, '#6a4628');
    // tables and silhouettes
    for (let k = 0; k < 3; k++) p.rect(x + 20 + k * 70, y + 250, 50, 12, '#5a3a22');
    for (let k = 0; k < 4; k++) { p.a.fillStyle = 'rgba(40,25,15,0.6)'; p.a.beginPath(); p.a.arc(x + 30 + k * 55, y + 210, 14, 0, 7); p.a.fill(); p.a.fillRect(x + 18 + k * 55, y + 222, 24, 40); }
    p.light(x, y, w, h, '#ffb866', 0.0);
    p.rect(x, y, w, 8, '#2a1a10');
    for (let k = 0; k < w; k += 32) p.rect(x + k, y, 4, h, '#2a1a10');
  }
  p.rect(0, 0, S, 70, '#6a1c1c', 40);
  p.rect(0, 68, S, 3, 'rgba(0,0,0,0.35)');
  weather(p, { mottle: 0.1, grain: 0.06, dirt: 0.3, streak: 0.35, damp: { h: 30, k: 0.3 } });
});
def('G_SHUTTER', { bays: 2, floors: 1 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#5d5f62', 40);
  for (let b = 0; b < 2; b++) {
    const x = b * 256 + 12, w = 232;
    p.rect(x - 6, 44, w + 12, 18, '#4a4c50', 80); // shutter box
    for (let y = 62; y < S; y += 10) {
      p.rect(x, y, w, 8, r.chance(0.02) ? '#7d7f82' : '#a3a6a9', 120);
      p.rect(x, y, w, 1.5, 'rgba(255,255,255,0.25)');
      p.rect(x, y + 8, w, 2, '#6c6e70', 50);
    }
    p.rect(x - 6, 62, 6, S - 62, '#55575a', 100); p.rect(x + w, 62, 6, S - 62, '#55575a', 100);
    p.rect(x + w / 2 - 14, S - 26, 28, 8, '#4a4c4e', 100); // handle
  }
  weather(p, { mottle: 0.1, grain: 0.06, dirt: 0.35, streak: 0.5, damp: { h: 50, k: 0.35 }, tint: [0.74, 0.66, 0.58], protect: false });
  rustSpots(p, r.int(3, 8), { min: 3, max: 12 });
  // dents
  for (let k = 0; k < 3; k++) { const x = r.next() * S, y = r.range(300, 480); p.a.fillStyle = 'rgba(0,0,0,0.15)'; p.a.beginPath(); p.a.ellipse(x, y, r.range(8, 20), r.range(4, 10), 0, 0, 7); p.a.fill(); }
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
    // magazine rack along the window
    for (let k = 0; k < 16; k++) p.rect(x + 8 + k * 14.5, y + h - 70, 12, 30, r.pick(['#e83a5a', '#3a6ad8', '#f8f8f8', '#f0c020', '#202020']));
    p.light(x, y, w, h, '#ffffff', 0.0);
    p.rect(x + w / 2 - 2, y, 4, h, '#c8ccd0', 150);
  }
  weather(p, { mottle: 0.05, grain: 0.04, dirt: 0.2, streak: 0.2, damp: { h: 20, k: 0.25 } });
});
def('G_LOBBY', { bays: 2, floors: 1 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#2f3338', 80);
  for (let b = 0; b < 4; b++) {
    const x = b * 128 + 6, y = 30, w = 116, h = 470;
    p.rect(x, y, w, h, '#6a7a86', 230);
    p.light(x, y + 200, w, h - 200, '#ffe8c4', 0.0);
    p.light(x, y, w, 200, '#7a6a52', 0.0);
    p.rect(x, y + 200, w, 2, 'rgba(255,255,255,0.2)');
    if (r.chance(0.4)) { p.a.fillStyle = 'rgba(30,30,36,0.5)'; p.a.beginPath(); p.a.arc(x + r.range(30, 90), y + 330, 10, 0, 7); p.a.fill(); p.a.fillRect(x + 40, y + 340, 22, 90); }
  }
  weather(p, { mottle: 0.05, grain: 0.04, dirt: 0.2, streak: 0.2, damp: { h: 20, k: 0.2 } });
});
def('G_WOODSHOP', { bays: 2, floors: 1 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#4a3220', 20);
  woodGrain(p, 0.3);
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
  weather(p, { mottle: 0.12, grain: 0.08, dirt: 0.3, streak: 0.3, damp: { h: 40, k: 0.3 }, protect: false });
});
def('G_GARAGE', { bays: 1, floors: 1 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#3a3a3c', 20);
  for (let y = 40; y < S; y += 24) { p.rect(20, y, S - 40, 20, '#9da0a3', 100); p.rect(20, y, S - 40, 2, 'rgba(255,255,255,0.25)'); }
  weather(p, { mottle: 0.1, grain: 0.06, dirt: 0.35, streak: 0.5, damp: { h: 50, k: 0.3 }, tint: [0.74, 0.66, 0.58], protect: false });
  rustSpots(p, r.int(2, 6), { min: 3, max: 10 });
});
def('G_APT_ENTRANCE', { bays: 2, floors: 1 }, (p) => {
  const r = p.rng;
  p.rect(0, 0, S, S, '#cfc8bb', 20);
  p.rect(150, 90, 212, 420, '#55626c', 220);
  p.light(150, 90, 212, 420, '#ffeccc', 0.0);
  p.rect(254, 90, 4, 420, '#999', 150);
  p.rect(150, 86, 212, 4, 'rgba(0,0,0,0.3)');
  // mailboxes, intercom, name plate
  for (let k = 0; k < 6; k++) { const mx = 30 + (k % 2) * 50, my = 160 + Math.floor(k / 2) * 50; p.rect(mx, my, 44, 40, '#a8aaa8', 80); p.rect(mx + 6, my + 8, 32, 4, '#3a3a3a'); p.rect(mx + 30, my + 28, 8, 6, '#e8e8e8'); }
  p.rect(390, 220, 30, 44, '#d8d8d4', 90); p.rect(396, 226, 18, 12, '#1a1c20', 200);
  p.rect(380, 120, 100, 30, '#f2efe6', 60); p.rect(386, 130, 88, 8, '#5a5a5a');
  weather(p, { mottle: 0.08, grain: 0.06, speck: 0.06, dirt: 0.3, streak: 0.3, damp: { h: 36, k: 0.3 } });
  void r;
});

// --- older, rougher walls (the lived-in back streets)
def('F_MORTAR_OLD', { bays: 3, floors: 3 }, (p) => facade(p, {
  // Showa-era grey mortar block: aluminium sashes with bars, cracks, patched render
  bays: 3, floors: 3, bg: '#a9a59b', winW: 0.46, winH: 0.42, winY: 0.3, slab: 5, slabCol: '#9a968c', speck: 0.12,
  win: { kind: 'home', frame: '#b4b8ba', glass: '#56646c', curtainChance: 0.7, bars: 7, barCol: '#8e9294' },
  dirt: 0.5, streak: 0.6, crack: 0.45, dripA: 0.2, tint: [0.72, 0.7, 0.64],
  after: (p) => { const r = p.rng; for (let k = 0; k < 3; k++) rust(p, r.next() * S, r.next() * S, r.range(20, 60), 3, 0.25); cracks(p, 3, { a: 0.45, long: true }); },
}));
def('F_STUCCO_PEEL', { bays: 2, floors: 3 }, (p) => {
  const r = p.rng;
  const paint = r.pick(['#e0c9a8', '#d8b9a6', '#c9d0b0', '#e6dcc0', '#c4cfd6']);
  facade(p, {
    bays: 2, floors: 3, bg: paint, winW: 0.5, winH: 0.46, sill: true, speck: 0.08,
    win: { kind: 'home', frame: '#bcbfc2', curtainChance: 0.7 }, dirt: 0.4, streak: 0.5, crack: 0.3,
    after: (p2) => {
      for (let k = 0; k < 5; k++) {
        const w = r.range(50, 140), h = r.range(40, 120);
        peel(p2, r.next() * (S - w), r.next() * (S - h), w, h, r.pick(['#8e8a82', '#9a958c', '#b0a898']), { thr: 0.6 });
      }
    },
  });
});
def('F_CONCRETE_RAW', { bays: 2, floors: 2 }, (p) => {
  // fair-faced concrete with big steel-framed windows
  const r = p.rng;
  formwork(p, '#9c9a94', { pw: 64, ph: 128 });
  const cells = [];
  const tall = r.chance(0.5);
  for (let f = 0; f < 2; f++) for (let b = 0; b < 2; b++) {
    const w = tall ? 110 : 190, h = tall ? 200 : 140;
    const x = b * 256 + (256 - w) / 2, y = f * 256 + (tall ? 28 : 50);
    windowCell(p, x, y, w, h, { kind: r.chance(0.5) ? 'home' : 'office', frame: '#2c2e30', frameW: 4, glass: '#3e4a52', curtainChance: 0.4 });
    cells.push([x, y, w, h]);
  }
  for (const [x, y, w, h] of cells) drips(p, x, y + h, w, r.range(30, 80), 0.16);
});
def('F_MOSAIC', { bays: 3, floors: 3 }, (p) => {
  const r = p.rng;
  const pal = r.pick([['#5f8a86', '#6d9690', '#527a76', '#7aa39c'], ['#8a6a4e', '#9a7a5c', '#7a5c42', '#a88a6a'], ['#7a8aa0', '#8a98ac', '#6a7a90', '#9aa6b8']]);
  facade(p, {
    bays: 3, floors: 3, bg: pal[0], tiles: 8, tileSq: true, tileCols: pal, winW: 0.5, winH: 0.45, sill: true,
    win: { kind: 'home', frame: '#c0c4c6', curtainChance: 0.7 }, dirt: 0.38, streak: 0.45,
    after: (p2) => { for (let k = 0; k < 2; k++) patches(p2, 1, '#9a968c', { min: 20, max: 40 }); },
  });
  void pal;
});
def('F_TIN', { bays: 2, floors: 2 }, (p) => {
  // corrugated tin siding on old wooden houses, repainted and rusting
  const r = p.rng;
  const paint = r.pick(['#6a7e8a', '#7a8a6a', '#8a5a4a', '#a8a8a0', '#5a6a7a']);
  for (let x = 0; x < S; x += 10) {
    const g = p.a.createLinearGradient(x, 0, x + 10, 0);
    g.addColorStop(0, shade(paint, 0.8)); g.addColorStop(0.5, shade(paint, 1.15)); g.addColorStop(1, shade(paint, 0.78));
    p.a.fillStyle = g; p.a.fillRect(x, 0, 10, S);
  }
  p.gloss(0, 0, S, S, 80);
  p.rect(0, S / 2 - 2, S, 4, shade(paint, 0.6));
  const cells = [];
  for (let f = 0; f < 2; f++) for (let b = 0; b < 2; b++) {
    if (r.chance(0.3)) continue;
    const x = b * 256 + 70, y = f * 256 + 70, w = 116, h = 96;
    windowCell(p, x, y, w, h, { kind: 'home', frame: '#9a8a6a', glass: '#7e8a8e', curtainChance: 0.8, bars: r.chance(0.5) ? 8 : 0 });
    cells.push([x, y, w, h]);
  }
  weather(p, { mottle: 0.15, grain: 0.06, dirt: 0.4, streak: 0.6, tint: [0.72, 0.56, 0.42] });
  for (let k = 0; k < 4; k++) { const w = r.range(60, 160), h = r.range(50, 140); peel(p, r.next() * (S - w), r.next() * (S - h), w, h, '#8a5a36', { thr: 0.64 }); }
  rustSpots(p, r.int(8, 14), { min: 4, max: 16 });
  for (const [x, y, w, h] of cells) drips(p, x, y + h, w, r.range(20, 60), 0.18);
});
def('F_BLANK_MORTAR', { bays: 2, floors: 2, tile: 6 }, (p) => {
  // old mortar side wall: two-tone where the lower half was repainted, cracks, patches
  const r = p.rng;
  const bg = r.pick(['#b8b2a4', '#c4baa8', '#aaa69c', '#c8bfae']);
  p.rect(0, 0, S, S, bg, 12);
  weather(p, { mottle: 0.2, grain: 0.1, speck: 0.14, dirt: 0.5, streak: 0.6, tint: [0.72, 0.68, 0.6] });
  patches(p, r.int(2, 5), bg, { min: 30, max: 110 });
  cracks(p, r.int(3, 6), { a: 0.45, long: true });
  for (let k = 0; k < 5; k++) drips(p, r.next() * S, r.next() * S * 0.6, r.range(20, 80), r.range(40, 200), 0.18);
  for (let k = 0; k < 3; k++) rust(p, r.next() * S, r.next() * S, r.range(20, 90), 3, 0.25);
  for (let k = 0; k < 2; k++) { const w = r.range(60, 160), h = r.range(50, 120); peel(p, r.next() * (S - w), r.next() * (S - h), w, h, '#8a867c', { thr: 0.62 }); }
});
def('F_BLANK_ALC', { bays: 2, floors: 2, tile: 6 }, (p) => {
  // newer ALC panel wall with horizontal joints, cleaner but streaked
  const r = p.rng;
  const bg = r.pick(['#d4d0c6', '#c8c8c4', '#dcd6ca', '#bfc4c4']);
  p.rect(0, 0, S, S, bg, 18);
  for (let y = 0; y < S; y += 51.2) { p.rect(0, y, S, 2, 'rgba(60,58,52,0.3)'); p.rect(0, y + 2, S, 1, 'rgba(255,255,255,0.15)'); }
  weather(p, { mottle: 0.1, grain: 0.06, speck: 0.1, dirt: 0.35, streak: 0.6 });
  for (let k = 0; k < 8; k++) drips(p, r.next() * S, r.int(0, 9) * 51.2 + 2, r.range(20, 60), r.range(30, 120), 0.12);
});
def('G_SHUTTER_OLD', { bays: 2, floors: 1 }, (p) => {
  // shop closed for good: rusty shutters, faded painted fascia lettering
  const r = p.rng;
  const fas = r.pick(['#e8e0cc', '#d8d0bc', '#c8d8d0', '#e0c8b0']);
  p.rect(0, 0, S, 70, fas, 20);
  p.a.fillStyle = r.pick(['#8a2a22', '#22408a', '#2a5a32', '#3a3a3a']);
  p.a.globalAlpha = 0.75;
  p.a.font = `bold 46px ${'"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", serif'}`;
  p.a.textAlign = 'center'; p.a.textBaseline = 'middle';
  p.a.fillText(r.pick(['金物店', '米穀店', '酒店', '理容', '洋品店', '電器', '薬局', '布団店', '時計店', '喫茶', '書店', '青果']), S / 2, 37);
  p.a.globalAlpha = 1;
  p.rect(0, 70, S, S - 70, '#5a5c5e', 40);
  for (let b = 0; b < 2; b++) {
    const x = b * 256 + 10, w = 236;
    p.rect(x - 4, 76, w + 8, 16, '#4a4c50', 80);
    for (let y = 92; y < S; y += 10) {
      p.rect(x, y, w, 8, '#9a9ca0', 110);
      p.rect(x, y, w, 1.5, 'rgba(255,255,255,0.22)');
      p.rect(x, y + 8, w, 2, '#5c5e60', 40);
    }
  }
  weather(p, { mottle: 0.16, grain: 0.08, dirt: 0.5, streak: 0.6, damp: { h: 70, k: 0.4 }, moss: 0.3, tint: [0.7, 0.58, 0.46], protect: false });
  for (let k = 0; k < 2; k++) peel(p, r.range(0, 300), r.range(0, 20), r.range(60, 200), 50, '#a8a094', { thr: 0.6 });
  rustSpots(p, r.int(10, 18), { min: 4, max: 18 });
  for (let k = 0; k < 6; k++) rust(p, r.next() * S, 92, r.range(30, 160), r.range(3, 8), 0.3);
});
def('G_GRILLE', { bays: 2, floors: 1 }, (p) => {
  // small shop behind a folding security grille (closed at night, lights left on)
  const r = p.rng;
  p.rect(0, 0, S, S, '#3c3a38', 30);
  p.rect(0, 0, S, 70, r.pick(['#2a4a7a', '#7a2a2a', '#2a5a3a', '#dcd6c8']), 40);
  for (let b = 0; b < 2; b++) {
    const x = b * 256 + 14, y = 80, w = 228, h = 432;
    p.rect(x, y, w, h, '#a89c84', 160);
    for (let s = 0; s < 5; s++) for (let k = 0; k < 10; k++) p.rect(x + 10 + k * 21, y + 40 + s * 76, 16, 30, r.pick(['#c8a070', '#7a8a9a', '#d8d0c0', '#8a5a3a', '#4a6a4a']));
    p.light(x, y, w, h, '#ffd8a0', r.range(0.1, 0.6));
    // grille: diagonal lattice of flat bars
    p.a.strokeStyle = '#8e9296'; p.a.lineWidth = 3;
    for (let k = -h; k < w; k += 24) {
      p.a.beginPath(); p.a.moveTo(x + k, y); p.a.lineTo(x + k + h * 0.5, y + h); p.a.stroke();
      p.a.beginPath(); p.a.moveTo(x + k + h * 0.5, y); p.a.lineTo(x + k, y + h); p.a.stroke();
    }
    p.e.strokeStyle = '#000'; p.e.lineWidth = 3;
    for (let k = -h; k < w; k += 24) {
      p.e.beginPath(); p.e.moveTo(x + k, y); p.e.lineTo(x + k + h * 0.5, y + h); p.e.stroke();
      p.e.beginPath(); p.e.moveTo(x + k + h * 0.5, y); p.e.lineTo(x + k, y + h); p.e.stroke();
    }
    for (let k = 0; k <= w; k += 38) { p.rect(x + k - 3, y, 6, h, '#7e8286', 130); p.e.fillStyle = '#000'; p.e.fillRect(x + k - 3, y, 6, h); }
  }
  weather(p, { mottle: 0.12, grain: 0.06, dirt: 0.4, streak: 0.4, damp: { h: 40, k: 0.3 }, tint: [0.74, 0.66, 0.58], protect: false });
  rustSpots(p, r.int(4, 8), { min: 3, max: 10 });
});

// --- small hardware surfaces (rooftops, utilities, street furniture)
def('PANEL_GRID', { tile: 1 }, (p) => {
  // FRP water tank panels
  p.rect(0, 0, S, S, '#e2e6e6', 70);
  p.rect(0, 0, S, 10, '#9aa2a4', 60); p.rect(0, 0, 10, S, '#9aa2a4', 60);
  p.a.globalAlpha = 0.35;
  p.rect(S / 2 - 3, 0, 6, S, '#b8bebf'); p.rect(0, S / 2 - 3, S, 6, '#b8bebf');
  p.a.globalAlpha = 1;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (i === 0 || j === 0) p.rect(i * 64 + 2, j * 64 + 2, 5, 5, '#6a7072', 150);
  weather(p, { mottle: 0.08, grain: 0.05, dirt: 0.35, streak: 0.5, tint: [0.8, 0.82, 0.72], protect: false });
});
def('SOLAR', { tile: 1 }, (p) => {
  p.rect(0, 0, S, S, '#1b2948', 215);
  for (let i = 0; i < S; i += 64) { p.rect(i, 0, 3, S, '#6f82a8', 230); p.rect(0, i, S, 3, '#6f82a8', 230); }
  p.rect(0, 0, S, 8, '#c8ccd0', 160); p.rect(0, 0, 8, S, '#c8ccd0', 160);
  weather(p, { mottle: 0.04, grain: 0.03, dirt: 0.2, streak: 0, tint: [0.9, 0.88, 0.82], protect: false });
});
def('LOUVER', { tile: 0.5 }, (p) => {
  for (let y = 0; y < S; y += 32) {
    const gr = p.a.createLinearGradient(0, y, 0, y + 32);
    gr.addColorStop(0, '#d8d8d2'); gr.addColorStop(0.6, '#a8a8a2'); gr.addColorStop(1, '#4a4a48');
    p.a.fillStyle = gr; p.a.fillRect(0, y, S, 32);
  }
  p.gloss(0, 0, S, S, 60);
  weather(p, { mottle: 0.08, grain: 0.05, dirt: 0.3, streak: 0.4, protect: false });
});
def('DOOR_STEEL', { tile: 1 }, (p) => {
  p.rect(0, 0, S, S, '#8a8f94', 110);
  p.a.globalAlpha = 0.4; p.rect(20, 20, S - 40, S - 40, '#9da2a6'); p.a.globalAlpha = 1;
  p.rect(20, 20, S - 40, 2, 'rgba(255,255,255,0.3)'); p.rect(20, S - 22, S - 40, 2, 'rgba(0,0,0,0.3)');
  p.rect(S - 90, S / 2 - 10, 50, 16, '#d8d8d8', 200);
  weather(p, { mottle: 0.08, grain: 0.05, dirt: 0.3, streak: 0.45, damp: { h: 60, k: 0.3 }, tint: [0.75, 0.68, 0.6], protect: false });
  scratches(p, 60, 0.16);
  rustSpots(p, 3, { min: 2, max: 8 });
});
def('BRICK_RED', { tile: 1.2 }, (p) => {
  units(p, { w: 96, h: 32, bond: true, grout: 5, groutCol: '#8a8070', cols: ['#8e4a36', '#7a3e2e', '#9a5640', '#84462f', '#a0604a'], vary: 0.09, chip: 0.08, odd: 0.05 });
  weather(p, { mottle: 0.14, grain: 0.14, speck: 0.12, dirt: 0.32, streak: 0.35, protect: false });
});
def('TILE_SMALL', { tile: 0.6 }, (p) => {
  // small mosaic tiles (entrances, baseboards)
  units(p, { w: 32, h: 32, grout: 3, groutCol: '#7a7670', cols: ['#d8d4cc', '#cfcac0', '#e0dcd4', '#c4c0b6'], vary: 0.04, gloss: 150, chip: 0.03 });
  weather(p, { mottle: 0.08, grain: 0.05, dirt: 0.35, streak: 0.2, protect: false });
});
def('CHAINLINK', { tile: 1 }, (p) => {
  // diamond wire mesh on black: drawn with F_CUTOUT the black is see-through
  p.rect(0, 0, S, S, '#000000', 0);
  p.a.lineWidth = 5;
  for (const [col, o] of [['#6a6e6a', 1.5], ['#c4c8c2', 0]]) {
    p.a.strokeStyle = col;
    for (let i = -S; i < S * 2; i += 64) { p.a.beginPath(); p.a.moveTo(i + o, 0); p.a.lineTo(i + S + o, S); p.a.stroke(); p.a.beginPath(); p.a.moveTo(i + o, S); p.a.lineTo(i + S + o, 0); p.a.stroke(); }
  }
  p.gloss(0, 0, S, S, 90);
});
def('NETTING', { tile: 2 }, (p) => {
  // scaffold mesh sheets (the colour comes from the vertex tint): a pale fine-woven sheet,
  // panels 1.8 m wide with hemmed seams and grommets, sagging a little between the ties
  p.rect(0, 0, S, S, '#eef0ee', 16);
  p.a.globalAlpha = 0.16;
  for (let i = 0; i < S; i += 4) { p.rect(i, 0, 1, S, '#4a5058'); p.rect(0, i, S, 1, '#4a5058'); }
  p.a.globalAlpha = 1;
  const pw = S / 4;
  for (let k = 0; k < 4; k++) {
    const x = k * pw;
    // sag shading across each panel
    for (let j = 0; j < 6; j++) { p.a.globalAlpha = 0.05; p.rect(x + pw * 0.2 + j * 4, 0, pw * 0.6 - j * 8, S, '#3a4048'); }
    p.a.globalAlpha = 0.55;
    p.rect(x, 0, 4, S, '#8a9098');
    p.a.globalAlpha = 1;
    for (let y = 8; y < S; y += 32) p.rect(x + 1, y, 3, 3, '#5a6068');
  }
  p.a.globalAlpha = 0.45;
  p.rect(0, S / 2 - 2, S, 4, '#8a9098');
  p.a.globalAlpha = 1;
  weather(p, { mottle: 0.1, grain: 0.04, dirt: 0.15, streak: 0.15, protect: false });
});

def('SAND', { tile: 5 }, (p) => {
  // pale beach sand: fine grain, wind ripples, a few shells and pebbles
  const r = p.rng;
  groundTex(p, '#d9cba9', { speck: 16000, lo: 0.88, hi: 1.1, size: 2.2, gloss: 8 });
  p.a.lineWidth = 3;
  for (let k = 0; k < 26; k++) {
    const y0 = r.next() * S, amp = r.range(4, 10), ph = r.next() * 6.28;
    p.a.strokeStyle = `rgba(120,100,70,${r.range(0.06, 0.12).toFixed(3)})`;
    p.a.beginPath();
    for (let x = -8; x <= S + 8; x += 16) {
      const y = y0 + Math.sin(x / 60 + ph) * amp;
      if (x < 0) p.a.moveTo(x, y); else p.a.lineTo(x, y);
    }
    p.a.stroke();
  }
  dots(p, 700, ['#f2e8d2', '#b9a884', '#ece0c4', '#8c7e68'], 0.6, 1.8, 0.7);
  weather(p, { mottle: 0.14, grain: 0.08, dirt: 0.08, streak: 0, protect: false });
});

// ---------------------------------------------------------------- interiors
// Surfaces inside the accessible buildings (world/interiors). The goods layers hold four
// 0.25-high bands each (shelf rows), mapped onto shelf fronts one band at a time.

// scribbled pseudo-characters: menus, price cards, book spines (never real words)
function glyphs(p, x, y, w, h, col, vertical = false, size = 10) {
  const r = p.rng, a = p.a;
  a.strokeStyle = col; a.lineWidth = Math.max(1, size * 0.14); a.lineCap = 'round';
  const step = size * 1.15;
  const n = Math.max(1, Math.floor((vertical ? h : w) / step));
  for (let i = 0; i < n; i++) {
    const cx = vertical ? x + w / 2 : x + step * (i + 0.5), cy = vertical ? y + step * (i + 0.5) : y + h / 2;
    if (r.chance(0.08)) continue;
    const k = r.int(2, 4);
    for (let j = 0; j < k; j++) {
      a.beginPath();
      const x0 = cx + r.range(-0.45, 0.45) * size, y0 = cy + r.range(-0.45, 0.45) * size;
      const hor = r.chance(0.5);
      a.moveTo(x0, y0);
      a.lineTo(hor ? x0 + r.range(0.3, 0.8) * size * (r.chance(0.5) ? 1 : -1) : x0 + r.range(-0.15, 0.15) * size, hor ? y0 + r.range(-0.1, 0.1) * size : y0 + r.range(0.3, 0.8) * size);
      a.stroke();
    }
  }
}
// rows of packaged goods (boxes, bags, bottles) standing on a shelf lip
function goodsRow(p, y0, h, pal, kind) {
  const r = p.rng;
  p.rect(0, y0, S, h, '#d8d6d0', 20);
  p.rect(0, y0, S, h * 0.12, 'rgba(0,0,0,0.25)');
  let x = 2;
  while (x < S - 4) {
    const bw = kind === 'bottle' ? r.range(18, 30) : kind === 'snack' ? r.range(34, 60) : r.range(22, 44);
    const bh = (kind === 'bottle' ? r.range(0.62, 0.86) : r.range(0.45, 0.78)) * h;
    const c = r.pick(pal);
    const n = kind === 'snack' ? 1 : r.int(2, 4);
    for (let k = 0; k < n && x < S - 4; k++) {
      const by = y0 + h - h * 0.1 - bh;
      if (kind === 'bottle') {
        p.rect(x + bw * 0.3, by, bw * 0.4, bh * 0.25, shade(c, 0.8), 160);
        p.rect(x + 1, by + bh * 0.22, bw - 2, bh * 0.78, c, 150);
        p.rect(x + 1, by + bh * 0.45, bw - 2, bh * 0.25, r.pick(['#ffffff', '#f4e8c8', '#202020']), 90);
      } else {
        p.rect(x + 1, by, bw - 2, bh, c, kind === 'snack' ? 120 : 60);
        p.rect(x + 1, by + bh * r.range(0.2, 0.5), bw - 2, bh * 0.2, r.pick(['#ffffff', '#ffe040', '#e83a2a', '#202020']), 80);
        if (r.chance(0.6)) { p.a.fillStyle = 'rgba(255,255,255,0.5)'; p.a.beginPath(); p.a.arc(x + bw / 2, by + bh * 0.72, bw * 0.18, 0, 7); p.a.fill(); }
      }
      p.rect(x + 1, by, 2, bh, 'rgba(255,255,255,0.25)');
      p.rect(x + bw - 3, by, 2, bh, 'rgba(0,0,0,0.18)');
      x += bw;
    }
    x += r.range(1, 5);
  }
  // shelf lip with price cards
  p.rect(0, y0 + h - h * 0.1, S, h * 0.1, '#e8e6e0', 90);
  for (let k = 0; k < S; k += r.range(40, 80)) { p.rect(k + 4, y0 + h - h * 0.09, 26, h * 0.07, r.chance(0.2) ? '#f8d020' : '#ffffff', 60); glyphs(p, k + 6, y0 + h - h * 0.085, 22, h * 0.06, '#333', false, 5); }
}

def('I_VINYL', { tile: 2.4 }, (p) => {
  // commercial vinyl tiles, 60 cm squares (konbini, laundries, shops)
  units(p, { w: 128, h: 128, grout: 2, groutCol: '#9a9890', cols: ['#e4e2dc', '#dedcd4', '#e8e6e0', '#d8d6ce'], vary: 0.025, gloss: 120, bevel: false });
  dots(p, 2400, ['#b8b4aa', '#c8c4ba', '#f4f2ec', '#a8a49c'], 0.6, 1.6, 0.6);
  weather(p, { mottle: 0.06, grain: 0.04, dirt: 0.12, streak: 0, protect: false });
});
def('I_WOODFLOOR', { tile: 2 }, (p) => {
  // narrow oak planks with staggered joints
  const r = p.rng;
  const rows = 10, rh = S / rows;
  for (let j = 0; j < rows; j++) {
    let x = -r.range(0, 200);
    while (x < S) {
      const w = r.range(140, 300);
      const c = r.pick(['#b08a5c', '#a67f52', '#bb9466', '#9c7448', '#b38c60']);
      p.rect(x, j * rh, w - 2, rh - 2, c, 95);
      p.rect(x + w - 2, j * rh, 2, rh, '#4a3420', 20);
      x += w;
    }
    p.rect(0, j * rh + rh - 2, S, 2, '#4a3420', 20);
  }
  woodGrain(p, 0.3);
  weather(p, { mottle: 0.06, grain: 0.04, dirt: 0.08, streak: 0, protect: false });
});
def('I_TATAMI', { tile: 1.8 }, (p) => {
  // two mats side by side: woven rush with dark cloth edges along the long sides
  const r = p.rng;
  for (let m = 0; m < 2; m++) {
    const x0 = m * 256;
    p.rect(x0, 0, 256, S, '#b9b77c', 25);
    for (let y = 0; y < S; y += 4) p.rect(x0, y, 256, 2, r.chance(0.5) ? 'rgba(90,90,40,0.18)' : 'rgba(255,255,220,0.12)');
    p.rect(x0, 0, 14, S, '#2e3a2a', 40); p.rect(x0 + 242, 0, 14, S, '#2e3a2a', 40);
    p.rect(x0 + 3, 0, 2, S, 'rgba(255,255,255,0.12)');
  }
  weather(p, { mottle: 0.08, grain: 0.05, dirt: 0.06, streak: 0, tint: [0.85, 0.82, 0.6], protect: false });
});
def('I_CEILING', { tile: 2.4 }, (p) => {
  // acoustic ceiling tiles in a white T-bar grid
  const r = p.rng;
  p.rect(0, 0, S, S, '#e8e6e0', 10);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    p.rect(i * 128 + 3, j * 128 + 3, 122, 122, r.pick(['#eceae4', '#e6e4de', '#efede8']), 8);
  }
  dots(p, 5000, ['#c8c6c0', '#d4d2cc'], 0.5, 1.1, 0.7);
  for (let i = 0; i <= 4; i++) { p.rect(i * 128 - 3, 0, 6, S, '#f4f4f2', 60); p.rect(0, i * 128 - 3, S, 6, '#f4f4f2', 60); }
  weather(p, { mottle: 0.05, grain: 0.03, dirt: 0.08, streak: 0, protect: false });
});
def('I_PLASTER', { tile: 3 }, (p) => {
  // painted plaster / wallpaper: faint texture, tinted by the vertex colour
  groundTex(p, '#ecebe6', { speck: 9000, lo: 0.95, hi: 1.04, size: 1.6, gloss: 18 });
  weather(p, { mottle: 0.05, grain: 0.04, dirt: 0.06, streak: 0, protect: false });
});
def('I_GOODS', { tile: 1 }, (p) => {
  goodsRow(p, 0, 128, ['#e83a2a', '#f8c020', '#3a7ad8', '#f4f4f0', '#2a2a2a', '#e86aa8'], 'snack');
  goodsRow(p, 128, 128, ['#2a8a48', '#f4f4f0', '#e8382e', '#283c8c', '#f0a020', '#8a5ad8'], 'box');
  goodsRow(p, 256, 128, ['#f4f4f0', '#d8d8d8', '#e8b020', '#5ab84a', '#e85a3a', '#3a9ad8'], 'bottle');
  goodsRow(p, 384, 128, ['#c83028', '#f4e8c8', '#202020', '#f8d020', '#3a6ad8', '#e8e0d0'], 'box');
});
def('I_DRINKS', { tile: 1 }, (p) => {
  const pal = ['#2a6ad8', '#e83a2a', '#f4f4f0', '#2a9a58', '#f8c020', '#202020', '#e87a2a', '#8ad0f0'];
  for (let k = 0; k < 4; k++) goodsRow(p, k * 128, 128, pal, k === 1 ? 'box' : 'bottle');
  p.a.globalAlpha = 0.18; p.rect(0, 0, S, S, '#ffffff'); p.a.globalAlpha = 1;
});
def('I_CLOTHES', { tile: 1 }, (p) => {
  // garments on a rail seen from the front: hangers, shoulders, folds (two bands)
  const r = p.rng;
  for (let band = 0; band < 2; band++) {
    const y0 = band * 256;
    p.rect(0, y0, S, 256, '#3a3a3c', 10);
    p.a.globalAlpha = 0.0; p.a.globalAlpha = 1;
    let x = 0;
    const pal = band ? ['#2a2a30', '#6a5a4a', '#c8c0b0', '#3a4a6a', '#8a2a2a', '#e8e4dc', '#4a5a3a', '#b89a6a'] : ['#e8e4dc', '#d84a5a', '#3a6aa8', '#f0c84a', '#2a2a2a', '#7ab8a0', '#e88ab0', '#9a9aa0'];
    while (x < S) {
      const w = r.range(10, 22), c = r.pick(pal), len = r.range(150, 240);
      p.rect(x, y0 + 14, w, len, c, 20);
      p.rect(x, y0 + 14, 2, len, 'rgba(255,255,255,0.18)');
      p.rect(x + w - 3, y0 + 14, 3, len, 'rgba(0,0,0,0.3)');
      if (r.chance(0.3)) p.rect(x, y0 + 14 + len * 0.45, w, 6, shade(c, 0.7));
      p.rect(x + w / 2 - 1, y0, 2, 16, '#c8c8c8', 160);
      x += w * r.range(0.55, 0.8);
    }
    p.rect(0, y0 + 2, S, 5, '#d0d0d0', 200);
  }
  weather(p, { mottle: 0.05, grain: 0.05, dirt: 0.04, streak: 0, protect: false });
});
def('I_BOTTLES', { tile: 1 }, (p) => {
  // back bar: liquor bottles on glass shelves, lit from behind
  const r = p.rng;
  p.rect(0, 0, S, S, '#1c140e', 40);
  for (let k = 0; k < 4; k++) {
    const y0 = k * 128;
    let x = 4;
    while (x < S - 20) {
      const w = r.range(20, 34), h = r.range(70, 112), c = r.pick(['#8a4a12', '#c87a22', '#2a5a2a', '#e8e0c8', '#5a2a1a', '#a8b8c0', '#3a2a12', '#d8a040']);
      const by = y0 + 122 - h;
      p.rect(x + w * 0.36, by, w * 0.28, h * 0.32, shade(c, 0.7), 180);
      p.rect(x, by + h * 0.3, w, h * 0.7, c, 190);
      p.rect(x + 2, by + h * 0.5, w - 4, h * 0.26, r.pick(['#f4ecd8', '#202020', '#e8d8a0', '#ffffff']), 60);
      p.rect(x + 3, by + h * 0.3, 3, h * 0.7, 'rgba(255,255,255,0.35)');
      x += w + r.range(2, 8);
    }
    p.rect(0, y0 + 122, S, 6, '#a0b0b0', 220);
  }
});
def('I_BOOKS', { tile: 1 }, (p) => {
  const r = p.rng;
  for (let k = 0; k < 4; k++) {
    const y0 = k * 128;
    p.rect(0, y0, S, 128, '#2a2018', 10);
    let x = 0;
    while (x < S) {
      const w = r.range(8, 20), h = r.range(80, 120), c = r.pick(['#7a2a22', '#22305a', '#2a4a2a', '#d8ccb0', '#a87a3a', '#1a1a1a', '#e8e0d0', '#6a5a8a', '#c84a2a']);
      const lean = r.chance(0.05);
      p.rect(x, y0 + 124 - h, w - 1, h, c, 40);
      if (w > 11) glyphs(p, x + 1, y0 + 128 - h, w - 3, h * 0.7, r.chance(0.5) ? '#e8d8a0' : '#f4f4f0', true, w * 0.55);
      p.rect(x, y0 + 124 - h + 6, w - 1, 2, 'rgba(255,220,150,0.4)');
      x += w + (lean ? 6 : 0);
    }
    p.rect(0, y0 + 122, S, 6, '#5a4028', 30);
  }
});
def('I_MARBLE', { tile: 3 }, (p) => {
  // polished stone with soft veins (lobbies, atriums, counters)
  const r = p.rng;
  groundTex(p, '#e6e2da', { speck: 3000, lo: 0.95, hi: 1.04, size: 2.5, gloss: 210 });
  p.a.lineCap = 'round';
  for (let k = 0; k < 14; k++) {
    p.a.strokeStyle = `rgba(${r.int(90, 140)},${r.int(90, 130)},${r.int(90, 120)},${r.range(0.08, 0.22).toFixed(2)})`;
    p.a.lineWidth = r.range(0.8, 3);
    p.a.beginPath();
    let x = r.next() * S, y = r.next() * S;
    p.a.moveTo(x, y);
    for (let i = 0; i < 12; i++) { x += r.range(-20, 50); y += r.range(-30, 30); p.a.lineTo(x, y); }
    p.a.stroke();
  }
  for (let i = 0; i <= 2; i++) { p.rect(i * 256 - 1, 0, 2, S, 'rgba(0,0,0,0.12)'); p.rect(0, i * 256 - 1, S, 2, 'rgba(0,0,0,0.12)'); }
});
def('I_CARPET', { tile: 2 }, (p) => {
  // dark patterned carpet (clubs, arcades, lounges)
  const r = p.rng;
  p.rect(0, 0, S, S, '#1a1624', 5);
  for (let k = 0; k < 60; k++) {
    const c = r.pick(['#5a2a6a', '#2a4a7a', '#7a2a4a', '#2a6a6a', '#6a5a2a']);
    const x = r.next() * S, y = r.next() * S, s2 = r.range(8, 30);
    p.a.fillStyle = c; p.a.globalAlpha = 0.6;
    if (r.chance(0.5)) { p.a.beginPath(); p.a.arc(x, y, s2 / 2, 0, 7); p.a.fill(); }
    else { p.a.save(); p.a.translate(x, y); p.a.rotate(r.next() * 3); p.a.fillRect(-s2 / 2, -2, s2, 4); p.a.restore(); }
  }
  p.a.globalAlpha = 1;
  dots(p, 9000, ['#221e2e', '#16121e', '#2a2436'], 0.5, 1.2, 0.8);
});
def('I_LOOP', { tile: 1.5 }, (p) => {
  // loop-pile carpet, light enough to take any tint (offices, hotels, homes)
  const r = p.rng;
  p.rect(0, 0, S, S, '#dcdad6', 3);
  dots(p, 22000, ['#c6c4c0', '#efede8', '#b8b6b2', '#e6e4de'], 0.5, 1.5, 0.75);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) p.rect(i * 256, j * 256, 256, 256, (i + j) % 2 ? 'rgba(0,0,0,0.045)' : 'rgba(255,255,255,0.03)');
  for (let k = 0; k < 90; k++) { p.a.globalAlpha = 0.12; p.a.fillStyle = r.chance(0.5) ? '#8a8884' : '#fbfaf6'; p.a.fillRect(r.next() * S, r.next() * S, r.range(10, 60), r.range(1, 2.5)); }
  p.a.globalAlpha = 1;
});
def('I_MENU', { tile: 1 }, (p) => {
  // top half: a row of wooden menu strips; bottom half: a printed board with photos
  const r = p.rng;
  p.rect(0, 0, S, 256, '#3a2614', 20);
  for (let x = 6; x < S - 40; x += 42) {
    p.rect(x, 10, 36, 236, r.chance(0.15) ? '#f8e8a0' : '#f4ead0', 20);
    glyphs(p, x + 4, 18, 28, 170, '#1a1410', true, 16);
    glyphs(p, x + 6, 200, 24, 40, '#a8281e', true, 10);
  }
  p.rect(0, 256, S, 256, '#f4f0e6', 40);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    const x = 16 + i * 166, y = 270 + j * 118;
    p.rect(x, y, 70, 60, r.pick(['#c87a3a', '#e8c070', '#a8482a', '#d89a50', '#7a8a3a']), 60);
    p.rect(x + 8, y + 14, 54, 30, r.pick(['#f4e0b0', '#e8a060', '#fff4d8']), 60);
    glyphs(p, x + 76, y + 6, 70, 18, '#1a1a1a', false, 12);
    glyphs(p, x + 76, y + 36, 50, 16, '#c8281e', false, 10);
  }
  weather(p, { mottle: 0.06, grain: 0.04, dirt: 0.12, streak: 0, protect: false });
});
def('I_TILE_WHITE', { tile: 0.6 }, (p) => {
  // 15 cm glazed tiles (kitchens, bathrooms, noodle counters)
  units(p, { w: 128, h: 128, grout: 5, groutCol: '#a8a8a2', cols: ['#f4f4f0', '#eeeeea', '#f8f8f6'], vary: 0.02, gloss: 190, bevel: false });
  weather(p, { mottle: 0.05, grain: 0.03, dirt: 0.12, streak: 0, protect: false });
});

// themed rooms (interiors/themes.js): neutral enough to take the theme's tint
def('I_CONCRETE', { tile: 3 }, (p) => {
  // polished concrete: trowel swirls, a few hairline cracks, saw-cut joints every 1.5 m
  const r = p.rng;
  groundTex(p, '#e4e4e0', { speck: 7000, lo: 0.92, hi: 1.06, size: 2, gloss: 70 });
  p.a.lineCap = 'round';
  for (let k = 0; k < 40; k++) {
    p.a.strokeStyle = `rgba(${r.chance(0.5) ? '255,255,255' : '60,60,58'},${r.range(0.03, 0.07).toFixed(3)})`;
    p.a.lineWidth = r.range(10, 30);
    p.a.beginPath(); p.a.arc(r.next() * S, r.next() * S, r.range(30, 120), r.range(0, 6), r.range(0, 6) + r.range(0.8, 2)); p.a.stroke();
  }
  for (let k = 0; k < 3; k++) {
    p.a.strokeStyle = 'rgba(40,40,38,0.25)'; p.a.lineWidth = 0.8;
    p.a.beginPath(); let x = r.next() * S, y = r.next() * S; p.a.moveTo(x, y);
    for (let i = 0; i < 8; i++) { x += r.range(-14, 14); y += r.range(6, 22); p.a.lineTo(x, y); }
    p.a.stroke();
  }
  p.rect(0, 0, S, 2, 'rgba(30,30,30,0.35)'); p.rect(0, 0, 2, S, 'rgba(30,30,30,0.35)');
  p.rect(0, 256, S, 1, 'rgba(30,30,30,0.18)'); p.rect(256, 0, 1, S, 'rgba(30,30,30,0.18)');
  weather(p, { mottle: 0.12, grain: 0.06, dirt: 0.1, streak: 0, protect: false });
});
def('I_CHECKER', { tile: 1.2 }, (p) => {
  // black and white 30 cm tiles (diners, barbers, punk bars)
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) p.rect(i * 128, j * 128, 128, 128, (i + j) % 2 ? '#1c1c1e' : '#f2f2ee', 150);
  for (let i = 0; i <= 4; i++) { p.rect(i * 128 - 1, 0, 2, S, 'rgba(90,90,88,0.6)'); p.rect(0, i * 128 - 1, S, 2, 'rgba(90,90,88,0.6)'); }
  weather(p, { mottle: 0.05, grain: 0.04, dirt: 0.14, streak: 0, protect: false });
});
def('I_RUBBER', { tile: 2 }, (p) => {
  // gym flooring: 1 m rubber tiles with coloured granules
  groundTex(p, '#b8b8b6', { speck: 2000, lo: 0.9, hi: 1.08, size: 2, gloss: 25 });
  dots(p, 5000, ['#d84a3a', '#3a7ad8', '#e8c020', '#f4f4f0', '#5ab84a'], 0.6, 1.4, 0.45);
  dots(p, 9000, ['#8a8a88', '#a0a09c', '#c8c8c4'], 0.5, 1.2, 0.7);
  p.rect(0, 0, S, 3, 'rgba(20,20,20,0.5)'); p.rect(0, 0, 3, S, 'rgba(20,20,20,0.5)');
  p.rect(0, 255, S, 2, 'rgba(20,20,20,0.5)'); p.rect(255, 0, 2, S, 'rgba(20,20,20,0.5)');
  weather(p, { mottle: 0.08, grain: 0.05, dirt: 0.08, streak: 0, protect: false });
});
def('I_CAMO', { tile: 2 }, (p) => {
  // painted camouflage blots in four greens and browns
  const r = p.rng;
  p.rect(0, 0, S, S, '#9aa86a', 20);
  for (const c of ['#6a7a3a', '#4a5a2a', '#8a6a3a', '#2a2a1a']) {
    for (let k = 0; k < 26; k++) {
      p.a.fillStyle = c;
      const x = r.next() * S, y = r.next() * S;
      p.a.beginPath();
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, rr = r.range(18, 46); p.a.lineTo(x + Math.cos(a) * rr * 1.4, y + Math.sin(a) * rr); }
      p.a.closePath(); p.a.fill();
      // wrap so the tile repeats
      for (const [dx, dy] of [[S, 0], [-S, 0], [0, S], [0, -S]]) { p.a.save(); p.a.translate(dx, dy); p.a.fill(); p.a.restore(); }
    }
  }
  weather(p, { mottle: 0.05, grain: 0.05, dirt: 0.04, streak: 0, protect: false });
});
def('I_WALLPAPER', { tile: 1.5 }, (p) => {
  // damask wallpaper (karaoke, lounges, love hotels): light, tinted by the room
  const r = p.rng;
  p.rect(0, 0, S, S, '#e8e8e8', 40);
  p.a.fillStyle = 'rgba(255,255,255,0.55)';
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const cx = i * 128 + (j % 2) * 64 + 32, cy = j * 128 + 64;
    p.a.save(); p.a.translate(cx % S, cy);
    for (let k = 0; k < 6; k++) { p.a.rotate(Math.PI / 3); p.a.beginPath(); p.a.ellipse(0, 22, 8, 22, 0, 0, 7); p.a.fill(); }
    p.a.beginPath(); p.a.arc(0, 0, 9, 0, 7); p.a.fill();
    p.a.restore();
  }
  p.a.fillStyle = 'rgba(0,0,0,0.07)';
  for (let x = 0; x < S; x += 64) p.a.fillRect(x, 0, 1, S);
  weather(p, { mottle: 0.05, grain: 0.03, dirt: 0.05, streak: 0, protect: false });
  void r;
});
def('I_SLATS', { tile: 2 }, (p) => {
  // vertical timber slats over a dark backing (cafés, bakeries, shop walls)
  const r = p.rng;
  p.rect(0, 0, S, S, '#2a221c', 10);
  for (let x = 0; x < S; x += 32) {
    const c = r.pick(['#e8d8bc', '#e0ceb0', '#ecdcc4', '#dcc8a8']);
    p.rect(x + 3, 0, 24, S, c, 60);
    p.rect(x + 3, 0, 2, S, 'rgba(255,255,255,0.2)'); p.rect(x + 25, 0, 2, S, 'rgba(0,0,0,0.25)');
  }
  woodGrain(p, 0.2);
  weather(p, { mottle: 0.05, grain: 0.04, dirt: 0.04, streak: 0, protect: false });
});
def('I_TERRAZZO', { tile: 2 }, (p) => {
  // white terrazzo with coloured stone chips
  groundTex(p, '#ecebe6', { speck: 3000, lo: 0.96, hi: 1.03, size: 1.5, gloss: 160 });
  const r = p.rng;
  for (let i = 0; i < 1600; i++) {
    p.a.fillStyle = r.pick(['#9a9a96', '#c8b8a0', '#6a6a68', '#d8a898', '#a8b8b8', '#4a4a48', '#e8d8c0']);
    const x = r.next() * S, y = r.next() * S, s = r.range(1.5, 6);
    p.a.beginPath(); p.a.moveTo(x, y); p.a.lineTo(x + s, y + r.range(-2, 2)); p.a.lineTo(x + r.range(0, s), y + s); p.a.fill();
  }
  p.rect(0, 0, S, 2, 'rgba(120,120,110,0.4)'); p.rect(0, 0, 2, S, 'rgba(120,120,110,0.4)');
  weather(p, { mottle: 0.04, grain: 0.03, dirt: 0.08, streak: 0, protect: false });
});
def('I_SHOES', { tile: 1 }, (p) => {
  // a wall of trainers seen side-on on lit shelves (four bands, like the goods layers)
  const r = p.rng;
  for (let k = 0; k < 4; k++) {
    const y0 = k * 128;
    p.rect(0, y0, S, 128, '#f4f4f2', 30);
    let x = 10;
    while (x < S - 70) {
      const c = r.pick(['#f4f4f0', '#1a1a1a', '#d8262e', '#3a6ad8', '#e8c020', '#8a8a88', '#f08a1f', '#5ab84a', '#c8b89a']), c2 = r.pick(['#f4f4f0', '#1a1a1a', '#d8262e', '#2a2a2a', '#e8e4dc']);
      const w = r.range(56, 70), sy = y0 + 112;
      p.rect(x, sy - 10, w, 10, '#f4f4f0', 60);
      p.rect(x, sy - 10, w, 3, shade(c2, 0.9));
      p.a.fillStyle = c; p.a.beginPath();
      p.a.moveTo(x + 2, sy - 10); p.a.lineTo(x + 4, sy - 30); p.a.quadraticCurveTo(x + w * 0.3, sy - 34, x + w * 0.45, sy - 24); p.a.lineTo(x + w - 4, sy - 16); p.a.quadraticCurveTo(x + w + 2, sy - 12, x + w, sy - 10); p.a.closePath(); p.a.fill();
      p.a.fillStyle = c2; p.a.beginPath(); p.a.moveTo(x + w * 0.25, sy - 14); p.a.quadraticCurveTo(x + w * 0.55, sy - 26, x + w * 0.8, sy - 14); p.a.lineTo(x + w * 0.7, sy - 13); p.a.quadraticCurveTo(x + w * 0.5, sy - 20, x + w * 0.32, sy - 13); p.a.fill();
      p.rect(x + 6, sy - 30, 8, 3, 'rgba(255,255,255,0.5)');
      x += w + r.range(10, 22);
    }
    p.rect(0, y0 + 112, S, 6, '#d8d8d4', 200);
    p.rect(0, y0 + 118, S, 10, '#2a2a2a', 20);
  }
});

// furniture and fittings (interiors/furn.js): clean, light and fine grained, so the vertex
// colour is the colour you see
def('I_CLEAN', { tile: 2 }, (p) => {
  // satin paint or lacquer with a faint roller texture
  groundTex(p, '#f4f4f2', { speck: 5000, lo: 0.985, hi: 1.015, size: 1.6, gloss: 62 });
  weather(p, { mottle: 0.015, grain: 0.015, dirt: 0.0, streak: 0, protect: false });
});
def('I_GRAIN', { tile: 1.1 }, (p) => {
  // planed timber: long wavy grain lines along u, a few darker growth rings, no planks
  const r = p.rng;
  p.rect(0, 0, S, S, '#e6dfd6', 70);
  for (let k = 0; k < 250; k++) {
    const y0 = r.next() * S, a = r.range(1, 5), ph = r.next() * 6.283, d = r.chance(0.72);
    p.a.strokeStyle = d ? `rgba(92,58,30,${r.range(0.04, 0.2).toFixed(3)})` : `rgba(255,250,240,${r.range(0.06, 0.2).toFixed(3)})`;
    p.a.lineWidth = r.range(0.6, 2.4);
    for (const oy of [0, y0 < 12 ? S : -S]) { p.a.beginPath(); for (let x = -4; x <= S + 4; x += 16) { const y = y0 + oy + Math.sin((x / S) * 6.283 + ph) * a; x < 0 ? p.a.moveTo(x, y) : p.a.lineTo(x, y); } p.a.stroke(); }
  }
  dots(p, 900, ['rgba(80,50,26,0.35)'], 0.4, 0.9, 0.6);
});
def('I_FABRIC', { tile: 0.7 }, (p) => {
  // plain weave
  const r = p.rng;
  p.rect(0, 0, S, S, '#e4e2de', 8);
  for (let y = 0; y < S; y += 4) for (let x = (y / 4) % 2 ? 4 : 0; x < S; x += 8) { const v = r.range(0.86, 1.06); p.a.fillStyle = `rgba(${v > 1 ? '255,255,255' : '40,36,32'},${(Math.abs(v - 1) * 1.4 + 0.03).toFixed(3)})`; p.a.fillRect(x, y, 4, 4); }
  dots(p, 1200, ['rgba(255,255,255,0.5)', 'rgba(60,54,50,0.35)'], 0.5, 1.1, 0.5);
});
def('I_LEATHER', { tile: 0.9 }, (p) => {
  // pebbled hide with soft creases
  const r = p.rng;
  p.rect(0, 0, S, S, '#e6e2de', 105);
  for (let k = 0; k < 5200; k++) { const x = r.next() * S, y = r.next() * S, q = r.range(2, 5); p.a.strokeStyle = `rgba(40,30,24,${r.range(0.05, 0.13).toFixed(3)})`; p.a.lineWidth = 0.8; p.a.beginPath(); p.a.ellipse(x, y, q, q * r.range(0.6, 1), r.next() * 3, 0, 7); p.a.stroke(); }
  for (let k = 0; k < 26; k++) { p.a.strokeStyle = 'rgba(40,28,20,0.08)'; p.a.lineWidth = r.range(1, 2.4); p.a.beginPath(); let x = r.next() * S, y = r.next() * S; p.a.moveTo(x, y); for (let i = 0; i < 5; i++) { x += r.range(-16, 34); y += r.range(-14, 14); p.a.lineTo(x, y); } p.a.stroke(); }
});
def('I_METAL', { tile: 1 }, (p) => {
  // brushed, clean metal
  const r = p.rng;
  p.rect(0, 0, S, S, '#c4c6c8', 170);
  for (let k = 0; k < 900; k++) { p.a.fillStyle = `rgba(${r.chance(0.5) ? '255,255,255' : '40,44,48'},${r.range(0.02, 0.08).toFixed(3)})`; p.a.fillRect(0, r.next() * S, S, r.range(0.5, 1.4)); }
});
def('I_HERRING', { tile: 1.6 }, (p) => {
  // pale oak herringbone parquet
  const r = p.rng, w = 32, n = 4, c2 = ['#d9bd94', '#d0b288', '#e0c69e', '#c8a97c', '#d6b98e'];
  p.rect(0, 0, S, S, '#6a4c30', 60);
  const T = S / w;
  // blocks of n x 1, alternately across and down, on a w grid that wraps at S
  const slab = (gx, gy, across) => {
    const c = r.pick(c2), W0 = across ? n * w : w, H0 = across ? w : n * w;
    for (const ox of [0, S]) for (const oy of [0, S]) {
      const x = gx * w - ox, y = gy * w - oy;
      if (x + W0 <= 0 || y + H0 <= 0 || x >= S || y >= S) continue;
      p.rect(x + 1, y + 1, W0 - 2, H0 - 2, c, 110);
    }
    const seed = r.next();
    for (let k = 0; k < 7; k++) { const f = r.next(), a = r.range(0.04, 0.12).toFixed(3); for (const ox of [0, S]) for (const oy of [0, S]) { p.a.fillStyle = `rgba(90,58,30,${a})`; if (across) p.a.fillRect(gx * w - ox + 1, gy * w - oy + 2 + f * (w - 5), W0 - 2, 1); else p.a.fillRect(gx * w - ox + 2 + f * (w - 5), gy * w - oy + 1, 1, H0 - 2); } }
    void seed;
  };
  for (let gy = 0; gy < T; gy++) for (let gx = 0; gx < T; gx++) { const q = (((gx - gy) % (2 * n)) + 2 * n) % (2 * n); if (q === 0) slab(gx, gy, true); if (q === 2 * n - 1) slab(gx, gy, false); }
});
def('I_BOARDS', { tile: 2.4 }, (p) => {
  // wide pale floorboards, tinted by the room
  const r = p.rng, rows = 6, rh = S / rows;
  for (let j = 0; j < rows; j++) { let x = -r.range(0, 300); while (x < S) { const w = r.range(260, 460); p.rect(x, j * rh, w - 1.5, rh - 1.5, r.pick(['#e6dccc', '#dfd3c0', '#ebe2d4', '#d9ccb8', '#e2d7c6']), 85); p.rect(x + w - 1.5, j * rh, 1.5, rh, '#8a7a66', 20); x += w; } p.rect(0, j * rh + rh - 1.5, S, 1.5, '#8a7a66', 20); }
  woodGrain(p, 0.2);
});
def('I_PLUSH', { tile: 1.2 }, (p) => {
  // short-pile carpet, tinted by the room
  p.rect(0, 0, S, S, '#dcdad6', 3);
  dots(p, 26000, ['#cfcdc8', '#e8e6e2', '#c2c0ba', '#f0eeea', '#d6d4ce'], 0.7, 1.7, 0.75);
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
  return { albedo: albedoTex, emissive: emissiveTex, count: n, names: defs.map((d) => d.name) };
}
