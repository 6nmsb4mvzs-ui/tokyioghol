// The painter: turns a garment's description into its picture. It draws in centimetres on the
// tiles described in shapes.js: first the flat garment (cloth, pattern, panels, prints, seams,
// pockets, zips), beside it a map of what stands proud and what is worn, and then goes over
// every pixel: weave, wash and fading, creases that sit where the model has them, soft shadow.
// No DOM needed: it runs in a worker, or on the page if there is none.
import { CUTS, TILE, SHU, has } from './shapes.js';
import { OUT, PICTURED, kindOf } from './metal.js';
import { TAU, clamp01, lerp, sstep } from './rig.js';
import { crease, wob } from './surf.js';
import { MOTIF, spike, poly, starPts } from './motifs.js';

export const mk = (w, h) => { if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const rgb = (h) => (Array.isArray(h) ? h : [parseInt(h.slice(-6, -4), 16), parseInt(h.slice(-4, -2), 16), parseInt(h.slice(-2), 16)]);
export const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const lum = (c) => (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255;
const WHITE = [240, 236, 228], BLACK = [18, 17, 19];
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; }

// value noise on a table
const NT = new Float32Array(65536); { const r = rng(9157); for (let i = 0; i < 65536; i++) NT[i] = r(); }
export function vn(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = NT[((yi & 255) << 8) | (xi & 255)], b = NT[((yi & 255) << 8) | ((xi + 1) & 255)], c = NT[(((yi + 1) & 255) << 8) | (xi & 255)], d = NT[(((yi + 1) & 255) << 8) | ((xi + 1) & 255)];
  return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
}
export const fbm = (x, y) => 0.55 * vn(x, y) + 0.3 * vn(x * 2.1 + 17, y * 2.1 + 5) + 0.15 * vn(x * 4.3 + 41, y * 4.3 + 29);

// ---------------------------------------------------------------- cloth
// gloss (0 matt .. 1 patent), strength of creases, and the small structure
const FAB = {
  cotton: { g: 0.05, f: 1 }, denim: { g: 0.06, f: 1.15 }, fleece: { g: 0.02, f: 0.8 }, knit: { g: 0.02, f: 0.55 }, leather: { g: 0.62, f: 1.35 }, nylon: { g: 0.42, f: 1.35 }, satin: { g: 0.5, f: 1.2 },
  velour: { g: 0.22, f: 0.9 }, cord: { g: 0.05, f: 0.8 }, wool: { g: 0.03, f: 0.55 }, canvas: { g: 0.05, f: 0.9 }, mesh: { g: 0.08, f: 0.5 }, waffle: { g: 0.02, f: 0.7 }, fur: { g: 0.03, f: 0.2 }, suede: { g: 0.03, f: 0.5 }, rubber: { g: 0.25, f: 0 }, felt: { g: 0.02, f: 0.4 },
};
function fabricOf(it, c) {
  const f = it.f, id = it.sh;
  if (has(f, 'denim')) return 'denim';
  if (has(f, 'leather') || id === 'leather') return has(f, 'suede') ? 'suede' : 'leather';
  if (has(f, 'velour')) return 'velour';
  if (has(f, 'cord')) return 'cord';
  if (has(f, 'fur') || has(f, 'mohair') || has(f, 'fuzzy') || c.fur) return 'fur';
  if (has(f, 'satin') || id === 'corset' || id === 'slip') return 'satin';
  if (has(f, 'mesh')) return 'mesh';
  if (has(f, 'waffle')) return 'waffle';
  if (has(f, 'canvas') || has(f, 'work')) return 'canvas';
  if (has(f, 'nylon') || ['bomber', 'puffer', 'pvest', 'parka', 'track'].includes(id)) return 'nylon';
  if (has(f, 'wool') || ['coat', 'blazer', 'slacks', 'beret', 'vest'].includes(id)) return 'wool';
  if (['knit', 'knitc', 'cardi', 'cardic', 'vestk', 'beanie', 'scarf', 'armw', 'socks', 'sockk', 'legw', 'gloves'].includes(id)) return 'knit';
  if (['crew', 'hoodie', 'hoodc', 'zip', 'zipc', 'vesthood', 'sweat', 'wsweat', 'varsity'].includes(id)) return 'fleece';
  if (c.kind === 'shoe') return has(f, 'canvas') ? 'canvas' : 'leather';
  if (['cap', 'bucket', 'tote', 'backpack', 'sling'].includes(id)) return 'canvas';
  if (['bag', 'belt'].includes(id) || c.kind === 'jewel') return has(f, 'velvet') ? 'velour' : 'leather';
  if (id === 'tie') return 'satin';
  if (id === 'fless') return 'knit';
  return 'cotton';
}

// ---------------------------------------------------------------- patterns, in centimetres
// each returns null (the cloth's own colour) or a colour; P: [main, second, third, dark, light]
const PAT = {
  stripe: (x, y, P, k) => (((y / k.w) % 1 + 1) % 1 < 0.5 ? null : P[1]),
  plaid: (x, y, P, k) => { const u = ((x / k.w) % 1 + 1) % 1, v = ((y / k.w) % 1 + 1) % 1, a = u < 0.42 ? 1 : 0, b = v < 0.42 ? 1 : 0; if (Math.abs(u - 0.7) < 0.025 || Math.abs(v - 0.7) < 0.025) return P[4]; if (Math.abs(u - 0.21) < 0.02 || Math.abs(v - 0.21) < 0.02) return P[2]; return a + b === 2 ? P[1] : a + b === 1 ? mixc(P[0], P[1], 0.5) : null; },
  check: (x, y, P, k) => ((Math.floor(x / k.w) + Math.floor(y / k.w)) & 1 ? P[1] : null),
  gingham: (x, y, P, k) => { const a = (((x / k.w) % 1) + 1) % 1 < 0.5 ? 1 : 0, b = (((y / k.w) % 1) + 1) % 1 < 0.5 ? 1 : 0; return a + b === 2 ? P[1] : a + b === 1 ? mixc(P[0], P[1], 0.5) : null; },
  hound: (x, y, P) => { const u = ((x / 3.2) % 1 + 1) % 1 * 4, v = ((y / 3.2) % 1 + 1) % 1 * 4, i = Math.floor(u), j = Math.floor(v), g = [[1, 1, 0, 0], [1, 1, 1, 0], [0, 1, 1, 1], [0, 0, 1, 0]]; return g[j][i] ? P[1] : null; },
  argyle: (x, y, P) => { const u = x / 9, v = y / 13, a = Math.abs((((u + v) % 1) + 1) % 1 - 0.5), b = Math.abs((((u - v) % 1) + 1) % 1 - 0.5); if (a < 0.022 || b < 0.022) return P[4]; const i = Math.floor(u + v) + Math.floor(u - v); return ((i % 2) + 2) % 2 ? P[1] : null; },
  camo: (x, y, P) => { const w = 3.2 * vn(x * 0.11 + 9, y * 0.11), n1 = fbm(x * 0.1 + w, y * 0.15), n2 = fbm(x * 0.13 + 50, y * 0.17 + w), n3 = fbm(x * 0.17 + 90 + w, y * 0.22 + 30); if (n3 > 0.61) return P[3]; if (n2 > 0.56) return P[1]; if (n1 > 0.54) return P[2]; return null; },
  leo: (x, y, P, k) => { const s = k.w || 3.4, X = x / s, Y = y / s, i = Math.floor(X), j = Math.floor(Y); let d1 = 9, id = 0, ax = 0, ay = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const r = NT[(((j + b) & 255) << 8) | ((i + a) & 255)], r2 = NT[(((j + b + 77) & 255) << 8) | ((i + a + 31) & 255)], dx = i + a + 0.2 + 0.6 * r - X, dy = j + b + 0.2 + 0.6 * r2 - Y, d = Math.hypot(dx, dy * 1.15); if (d < d1) { d1 = d; id = r; ax = dx; ay = dy; } } const q = d1 + 0.12 * vn(x * 1.3, y * 1.3), an = Math.atan2(ay, ax) + id * 9; if (q > 0.27 && q < 0.44 && Math.sin(an * 1.5) > -0.72) return P[3]; if (q <= 0.27) return P[1]; return null; },
  zebra: (x, y, P, k) => { const w = 5 * vn(x * 0.07, y * 0.07 + 7) + 1.2 * vn(x * 0.3, y * 0.3); return Math.sin((y * 0.75 + w * 3.4 + 1.6 * Math.sin(x * 0.16)) * (k.w ? 3 / k.w : 1)) > 0.12 ? P[1] : null; },
  snake: (x, y, P) => { const u = x / 1.5, v = y / 1.1, a = ((u + v) % 1 + 1) % 1, b = ((u - v) % 1 + 1) % 1, big = fbm(x * 0.12, y * 0.12 + 4); if (a < 0.13 || b < 0.13) return P[3]; return big > 0.52 ? P[1] : big > 0.44 ? P[2] : null; },
  dots: (x, y, P, k) => { const s = k.w || 3, j = Math.floor(y / s), u = (((x / s + (j % 2) * 0.5) % 1) + 1) % 1 - 0.5, v = (((y / s) % 1) + 1) % 1 - 0.5; return u * u + v * v < 0.07 ? P[1] : null; },
  tiedye: (x, y, P) => { const cx = (((x + 50) % 100) + 100) % 100 - 50, a = Math.atan2(y - 18, cx), r = Math.hypot(cx, y - 18), s = Math.sin(a * 3 + r * 0.32 + 3 * vn(x * 0.12, y * 0.12)); return mixc(mixc(P[1], P[2], 0.5 + 0.5 * s), P[4], 0.35 * Math.pow(vn(x * 0.4, y * 0.4), 2)); },
  acid: (x, y, P) => { const n = fbm(x * 0.09, y * 0.09) + 0.25 * vn(x * 0.5, y * 0.5), t = sstep(0.42, 0.78, n); return mixc(P[0], P[1], t); },
  ombre: (x, y, P, k) => mixc(P[0], P[1], clamp01((k.v ?? y / 60) + 0.12 * (vn(x * 0.2, y * 0.2) - 0.5))),
  fair: (x, y, P) => { const b = Math.floor(y / 5), v = y - b * 5, m = ((b % 3) + 3) % 3, c = [P[1], P[2], P[4]][m]; if (v < 0.5 || v > 4.6) return c; const u = (((x / 3.4) % 1) + 1) % 1 - 0.5, w = (v - 2.5) / 2.1; if (m === 0) return Math.abs(Math.abs(u) * 2 - Math.abs(w)) < 0.22 ? c : null; if (m === 1) return Math.abs(u) + Math.abs(w) * 0.5 < 0.26 || Math.abs(Math.abs(u) - Math.abs(w) * 0.5) < 0.05 ? c : null; return Math.floor(v * 1.4 + Math.floor(x / 0.85)) % 2 ? c : null; },
  block: (x, y, P, k) => (k.r === 's' ? P[1] : y > 26 && y < 40 ? P[1] : null),
  sequin: (x, y, P) => { const s = 0.75, j = Math.floor(y / s), u = (((x / s + (j % 2) * 0.5) % 1) + 1) % 1 - 0.5, v = (((y / s) % 1) + 1) % 1 - 0.5, i = Math.floor(x / s + (j % 2) * 0.5); const r = NT[((j & 255) << 8) | (i & 255)]; return u * u + v * v < 0.2 ? mixc(P[0], WHITE, r > 0.86 ? 0.9 : r * 0.35) : mixc(P[0], BLACK, 0.5); },
  feather: (x, y, P) => { const j = Math.floor(y / 3 + 0.4 * Math.sin(x)), v = y / 3 + 0.4 * Math.sin(x) - j; return mixc(P[0], v < 0.2 ? BLACK : WHITE, v < 0.2 ? 0.35 : 0.25 * vn(x * 3, y * 0.6)); },
};

// ---------------------------------------------------------------- the sheet
class Sheet {
  constructor(S) { this.S = S; this.C = mk(S, S).getContext('2d', { willReadFrequently: true }); this.P = mk(S, S).getContext('2d', { willReadFrequently: true }); this.M = mk(S, S).getContext('2d', { willReadFrequently: true }); this.M.fillStyle = 'rgb(128,0,0)'; this.M.fillRect(0, 0, S, S); this.regs = []; }
  // R: fractions of the tile, W x H centimetres; info for the pixel pass
  reg(R, W, H, info) { const r = { R, W, H, ...info }; this.regs.push(r); return r; }
  // run f with a context whose units are the region's centimetres
  on(ctx, r, f, mirror) {
    const S = this.S, [x, y, w, h] = r.R;
    ctx.save(); ctx.beginPath(); ctx.rect(x * S, y * S, w * S, h * S); ctx.clip();
    ctx.setTransform((w * S) / r.W, 0, 0, (h * S) / r.H, x * S, y * S);
    if (mirror) { ctx.translate(r.W, 0); ctx.scale(-1, 1); }
    f(ctx); ctx.restore();
  }
}
const linePath = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); };

// tools bound to one region of a sheet
function tools(sh, r, base, mirror) {
  const C = (f) => sh.on(sh.C, r, f, mirror), M = (f) => sh.on(sh.M, r, f, mirror), P = (f) => sh.on(sh.P, r, f, mirror);
  const dark = lum(base) < 0.22, T = {
    r, C, M, P,
    fill: (col, x, y, w, h) => C((c) => { c.fillStyle = css(col); c.fillRect(x, y, w, h); }),
    path: (col, d, a = 1) => C((c) => { c.fillStyle = css(col, a); c.fill(new Path2D(d)); }),
    // a sewn line: a groove with the cloth puffing up beside it, stitches in col at the offsets
    seam(pts, o = {}) {
      const w = o.w || 0.16;
      M((c) => { c.lineCap = 'butt'; c.lineJoin = 'round'; c.strokeStyle = `rgba(150,${o.wear ?? 120},0,.55)`; c.lineWidth = (o.pad || 1.5); linePath(c, pts); c.stroke(); c.strokeStyle = 'rgba(74,40,0,.95)'; c.lineWidth = w * 1.6; linePath(c, pts); c.stroke(); });
      C((c) => { c.strokeStyle = css(mixc(base, dark ? [0, 0, 0] : BLACK, dark ? 0.7 : 0.45), 0.75); c.lineWidth = w; linePath(c, pts); c.stroke(); });
      if (o.st) T.stitch(pts, o.st, o.off || [[0, 0.45]]);
    },
    stitch(pts, col, off, dash = [0.42, 0.22], w = 0.12) { for (const [dx, dy] of off) { C((c) => { c.strokeStyle = css(col, 0.9); c.lineWidth = w; c.setLineDash(dash); linePath(c, pts.map((p) => [p[0] + dx, p[1] + dy])); c.stroke(); }); M((c) => { c.strokeStyle = 'rgba(105,60,0,.6)'; c.lineWidth = w * 2; linePath(c, pts.map((p) => [p[0] + dx, p[1] + dy])); c.stroke(); }); } },
    // cloth on cloth: a patch or pocket standing proud
    patch(d, col, o = {}) {
      const p = new Path2D(d);
      M((c) => { c.shadowColor = 'rgba(60,0,0,.8)'; c.fillStyle = `rgba(${150 + (o.h || 0)},${o.wear ?? 30},0,.9)`; c.fill(p); c.strokeStyle = 'rgba(178,150,0,.9)'; c.lineWidth = 0.35; c.stroke(p); });
      C((c) => { if (col) { c.fillStyle = css(col); c.fill(p); } c.strokeStyle = css(BLACK, dark ? 0.75 : 0.42); c.lineWidth = 0.16; c.stroke(p); });
      if (o.st) C((c) => { c.save(); c.clip(p); c.strokeStyle = css(o.st, 0.9); c.lineWidth = 0.9; c.setLineDash([]); c.globalAlpha = 0; c.stroke(p); c.restore(); });
    },
    rib(x, y, w, h, col, vert = true, step = 0.42) {
      if (col) T.fill(col, x, y, w, h);
      M((c) => { c.fillStyle = 'rgba(128,0,0,1)'; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(80,0,0,.8)'; c.lineWidth = step * 0.42; c.beginPath(); if (vert) for (let i = x; i < x + w; i += step) { c.moveTo(i, y); c.lineTo(i, y + h); } else for (let j = y; j < y + h; j += step) { c.moveTo(x, j); c.lineTo(x + w, j); } c.stroke(); });
      C((c) => { c.strokeStyle = css(BLACK, 0.13); c.lineWidth = step * 0.4; c.beginPath(); if (vert) for (let i = x; i < x + w; i += step) { c.moveTo(i, y); c.lineTo(i, y + h); } else for (let j = y; j < y + h; j += step) { c.moveTo(x, j); c.lineTo(x + w, j); } c.stroke(); });
    },
    // a zip: two tapes, teeth and a puller
    zip(x, y0, y1, col, met, w = 0.55) {
      T.fill(col, x - w, y0, w * 2, y1 - y0);
      C((c) => { c.strokeStyle = css(met); c.lineWidth = w * 0.85; c.setLineDash([0.2, 0.14]); linePath(c, [[x, y0], [x, y1]]); c.stroke(); c.setLineDash([]); c.fillStyle = css(met); c.fillRect(x - 0.45, y0 + 0.8, 0.9, 1.0); c.fillRect(x - 0.22, y0 + 1.6, 0.44, 2.2); c.strokeStyle = css(BLACK, 0.6); c.lineWidth = 0.1; c.strokeRect(x - 0.45, y0 + 0.8, 0.9, 1.0); });
      M((c) => { c.fillStyle = 'rgba(170,0,255,1)'; c.fillRect(x - w * 0.42, y0, w * 0.84, y1 - y0); c.fillRect(x - 0.45, y0 + 0.8, 0.9, 1); c.fillRect(x - 0.22, y0 + 1.6, 0.44, 2.2); c.strokeStyle = 'rgba(80,0,0,1)'; c.lineWidth = 0.3; linePath(c, [[x - w * 1.2, y0], [x - w * 1.2, y1]]); c.stroke(); linePath(c, [[x + w * 1.2, y0], [x + w * 1.2, y1]]); c.stroke(); });
    },
    button(x, y, rr, col) { C((c) => { c.fillStyle = css(BLACK, 0.45); c.beginPath(); c.arc(x + 0.06, y + 0.12, rr * 1.12, 0, TAU); c.fill(); c.fillStyle = css(col); c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); c.fillStyle = css(BLACK, 0.55); for (const [a, b] of [[-1, 0], [1, 0]]) { c.beginPath(); c.arc(x + a * rr * 0.3, y + b, rr * 0.16, 0, TAU); c.fill(); } c.strokeStyle = css(WHITE, 0.35); c.lineWidth = rr * 0.16; c.beginPath(); c.arc(x, y, rr * 0.82, Math.PI, 1.6 * Math.PI); c.stroke(); }); },
    stud(x, y, rr, col = [198, 200, 206]) { C((c) => { const g = c.createRadialGradient(x - rr * 0.35, y - rr * 0.4, rr * 0.05, x, y, rr); g.addColorStop(0, '#fff'); g.addColorStop(0.45, css(col)); g.addColorStop(1, css(mixc(col, BLACK, 0.75))); c.fillStyle = g; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); }); M((c) => { c.fillStyle = 'rgba(140,0,255,1)'; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); }); },
    // a small label sewn on
    tag(x, y, w, h, col, txt, tc) { T.patch(`M${x} ${y}h${w}v${h}h${-w}Z`, col); C((c) => { c.save(); c.translate(x + w / 2, y + h / 2); c.fillStyle = css(tc); c.font = `700 ${h * 0.5}px Helvetica, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const m = c.measureText(txt).width; if (m > w * 0.86) c.scale((w * 0.86) / m, 1); c.fillText(txt, 0, 0.02); c.restore(); }); },
    cut(d) { sh.on(sh.C, r, (c) => { c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(new Path2D(d)); }, mirror); sh.on(sh.P, r, (c) => { c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(new Path2D(d)); }, mirror); },
    edge(d, col, w = 0.7) { C((c) => { c.strokeStyle = css(col); c.lineWidth = w; c.stroke(new Path2D(d)); c.strokeStyle = css(BLACK, 0.35); c.lineWidth = w * 0.16; c.stroke(new Path2D(d)); }); M((c) => { c.strokeStyle = 'rgba(165,120,0,.9)'; c.lineWidth = w; c.stroke(new Path2D(d)); }); },
  };
  return T;
}

// ---------------------------------------------------------------- prints
const FONTS = [
  '900 1px Impact, "Haettenschweiler", "Arial Narrow", sans-serif', '700 1px Luminari, "Old English Text MT", "Lucida Blackletter", "Times New Roman", serif', '900 1px "Arial Black", "Helvetica Neue", Arial, sans-serif',
  'italic 700 1px "Snell Roundhand", "Brush Script MT", "Apple Chancery", "Times New Roman", serif', '700 1px "Courier New", monospace', '900 1px Didot, "Bodoni 72", Georgia, serif',
];
// lettering w cm wide round (x, y); style by k.v
function letter(c, txt, x, y, w, h, col, k, second) {
  const f = k.font ?? Math.floor(k.r() * FONTS.length), st = k.style ?? Math.floor(k.r() * 6);
  c.save(); c.translate(x, y); c.font = FONTS[f]; c.textAlign = 'center'; c.textBaseline = 'middle';
  const m = Math.max(0.1, c.measureText(txt).width), sx = w / m, sy = h / 0.72;
  const put = (dx, dy, cc, line) => { c.save(); c.translate(dx, dy); c.scale(sx, sy); if (line) { c.lineWidth = line / Math.max(sx, sy); c.lineJoin = 'round'; c.strokeStyle = cc; c.strokeText(txt, 0, 0.03); } else { c.fillStyle = cc; c.fillText(txt, 0, 0.03); } c.restore(); };
  if (st === 1) { for (let i = 4; i > 0; i--) { c.globalAlpha = 0.22 + 0.1 * (4 - i); put(0, i * h * 0.34, css(col)); } c.globalAlpha = 1; put(0, 0, css(col)); }          // echoing downwards
  else if (st === 2) { put(0, 0, css(second), h * 0.3); put(0, 0, css(col)); }                                                                                         // outlined
  else if (st === 3) {                                                                                                                                                     // arched, letter by letter
    const n = txt.length, A = Math.min(1.5, n * 0.17), R = w / (2 * Math.sin(A / 2)) ; for (let i = 0; i < n; i++) { const a = n > 1 ? lerp(-A / 2, A / 2, i / (n - 1)) : 0; c.save(); c.translate(Math.sin(a) * R, R - Math.cos(a) * R - h * 0.4); c.rotate(a); c.scale(Math.min(sy, (w / n) / 0.55), sy); c.fillStyle = css(col); c.fillText(txt[i], 0, 0); c.restore(); }
  } else if (st === 4) { const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, css(mixc(col, WHITE, 0.75))); g.addColorStop(0.48, css(col)); g.addColorStop(0.52, css(mixc(col, BLACK, 0.65))); g.addColorStop(1, css(mixc(col, WHITE, 0.45))); put(0, 0, css(second), h * 0.16); c.save(); c.scale(sx, sy); c.restore(); put(0, 0, css(col)); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.globalAlpha = 0.85; c.fillRect(-w / 2, -h / 2, w, h); }
  else { put(0, 0, css(col)); if (st === 5) { c.strokeStyle = css(col); c.lineWidth = h * 0.05; c.beginPath(); c.moveTo(-w * 0.52, h * 0.62); c.lineTo(w * 0.52, h * 0.62); c.stroke(); } }
  c.restore();
}
function motif(c, name, x, y, r, col, k, rot = 0, flip = 1) {
  const f = MOTIF[name]; if (!f) return;
  const L = lum(col), b = k.b || (L > 0.55 ? mixc(col, BLACK, 0.45) : mixc(col, WHITE, 0.45));
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(r * flip, r); f(c, { a: css(col), b: css(b), d: css(k.d || BLACK), l: css(k.l || WHITE), r: k.r, n: k.n }); c.restore();
}

// ---------------------------------------------------------------- the garments
// it: { id, b (label), sh (cut), c: [colours], p: pattern, g: prints, f: details }
export function paintGarment(it, S, o = {}) {
  const c = CUTS[it.sh], sh = new Sheet(S), R = rng(hash(it.id) ^ 77), main = rgb(it.c[0]), dark = lum(main) < 0.2;
  const second = it.c[1] ? rgb(it.c[1]) : dark ? [205, 200, 192] : lum(main) > 0.75 ? [40, 38, 42] : mixc(main, BLACK, 0.55), fab = fabricOf(it, c), F = FAB[fab];
  const x = { it, c, sh, S, R, main, second, dark, has2: !!it.c[1], fab, f: (w) => has(it.f, w), k: { r: R, d: dark ? main : BLACK, l: WHITE }, puff: c.puff || 0, wash: 0, st: null };
  // stitching: tobacco on blue denim, tone in tone elsewhere
  const blue = fab === 'denim' && main[2] > main[0] + 12;
  x.st = fab === 'denim' ? (blue ? [196, 146, 78] : dark ? [128, 126, 130] : mixc(main, WHITE, 0.45)) : fab === 'canvas' || has(it.f, 'work') ? mixc(main, WHITE, 0.5) : mixc(main, dark ? WHITE : BLACK, 0.3);
  if (has(it.f, 'k')) x.st = [60, 58, 62];
  x.metal = has(it.f, 'gold') ? [196, 158, 78] : has(it.f, 'gun') ? [116, 119, 127] : has(it.f, 'blk') ? [46, 46, 51] : [188, 190, 196]; x.flat = !!o.flat;
  x.wash = (has(it.f, 'wash') ? 0.55 : 0) + (has(it.f, 'fade') ? 0.45 : 0) + (fab === 'denim' ? 0.32 : 0) + (has(it.f, 'whisk') ? 0.2 : 0);
  sh.C.fillStyle = css(main); sh.C.fillRect(0, 0, S, S);
  ({ top: paintTop, dress: paintTop, legs: paintLegs, skirt: paintSkirt, shoe: paintShoe, acc: paintAcc, jewel: paintJew })[c.kind](x);
  return finish(x, F, o);
}

// pattern over the whole sheet
function pattern(x, regs) {
  const { it, sh, S, main, second, R } = x, n = it.p;
  if (!n) return;
  const third = mixc(main, second, 0.5), P = [main, second, third, mixc(mixc(main, second, 0.3), BLACK, 0.72), lum(main) > 0.6 ? [70, 60, 60] : WHITE];
  if (n === 'camo') { P[2] = mixc(main, [92, 104, 62], 0.55); P[2] = mixc(P[2], WHITE, 0.12); P[1] = x.has2 ? second : [82, 62, 44]; }
  if (n === 'leo') { P[1] = mixc(main, [92, 52, 24], 0.55); P[3] = [26, 20, 18]; }
  if (n === 'zebra' || n === 'plaid') { if (!x.has2) P[1] = lum(main) > 0.4 ? BLACK : WHITE; }
  if (n === 'tiedye') { P[2] = main; P[1] = x.has2 ? second : mixc(main, WHITE, 0.7); }
  if (n === 'acid') P[1] = x.has2 && lum(second) > lum(main) ? second : mixc(main, WHITE, 0.6);
  const f = PAT[n], C = sh.C;
  if (f) {
    const w = { stripe: x.c.kind === 'acc' ? 2.6 : [2.6, 4.2, 7][Math.floor(R() * 3)], plaid: [7, 10, 5][Math.floor(R() * 3)], gingham: 2.2, check: 2.1, dots: 3.2, leo: 3.4 + R() * 1.6, zebra: 0 }[n];
    const id = C.getImageData(0, 0, S, S), D = id.data;
    for (const r of regs) {
      const x0 = Math.floor(r.R[0] * S), y0 = Math.floor(r.R[1] * S), x1 = Math.min(S, Math.ceil((r.R[0] + r.R[2]) * S)), y1 = Math.min(S, Math.ceil((r.R[1] + r.R[3]) * S)), kx = r.W / (r.R[2] * S), ky = r.H / (r.R[3] * S), k = { w, r: r.k };
      for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) {
        const X = (px - x0) * kx + (r.ox || 0), Y = (py - y0) * ky + (r.oy || 0);
        if (n === 'ombre') k.v = (py - y0) / (y1 - y0);
        const q = f(X, Y, P, k); if (!q) continue;
        const i = (py * S + px) * 4; D[i] = q[0]; D[i + 1] = q[1]; D[i + 2] = q[2];
      }
    }
    C.putImageData(id, 0, 0);
    return;
  }
  // drawn patterns
  const count = (r) => r.W * r.H, k = { ...x.k, b: null };
  for (const r of regs) sh.on(C, r, (g) => {
    const place = (dens, fn) => { const m = Math.round(count(r) * dens); for (let i = 0; i < m; i++) { const X = R() * r.W, Y = R() * r.H; fn(X, Y); if (X < 6) fn(X + r.W, Y); if (X > r.W - 6) fn(X - r.W, Y); } };
    const lead = lum(main) > 0.5 ? mixc(second, BLACK, 0.1) : second;
    if (n === 'floral') {
      const cols = [second, mixc(second, WHITE, 0.4), mixc(second, [200, 60, 90], 0.5)], leaf = mixc(mixc(main, [60, 100, 60], 0.7), BLACK, 0.1);
      place(0.011, (X, Y) => { const s = 1.5 + 2.2 * R(), a = R() * TAU; g.fillStyle = css(leaf); for (const d of [0.7, 2.4, 4.1]) { g.beginPath(); g.ellipse(X + Math.cos(a + d) * s * 1.25, Y + Math.sin(a + d) * s * 1.25, s * 0.75, s * 0.3, a + d, 0, TAU); g.fill(); } const q = cols[Math.floor(R() * 3)]; for (let i = 0; i < 6; i++) { const b = a + (i / 6) * TAU; g.fillStyle = css(mixc(q, i % 2 ? WHITE : BLACK, 0.14)); g.beginPath(); g.ellipse(X + Math.cos(b) * s * 0.5, Y + Math.sin(b) * s * 0.5, s * 0.5, s * 0.36, b, 0, TAU); g.fill(); } g.fillStyle = css(mixc(q, BLACK, 0.5)); g.beginPath(); g.arc(X, Y, s * 0.22, 0, TAU); g.fill(); });
    } else if (n === 'paisley' || n === 'baroque') {
      for (let j = 0; j * 9 < r.H + 9; j++) for (let i = 0; i * 9 < r.W + 9; i++) { g.save(); g.translate(i * 9 + (j % 2) * 4.5, j * 9); g.rotate(((i + j) % 2 ? 1 : -1) * 0.7 + (n === 'paisley' ? 0.4 : 0)); g.strokeStyle = css(lead); g.fillStyle = css(lead); if (n === 'paisley') { g.lineWidth = 0.45; for (const q of [1, 0.62, 0.3]) { g.beginPath(); g.moveTo(0, 3.6 * q); g.bezierCurveTo(-3.4 * q, 3.4 * q, -3 * q, -2 * q, 0.2 * q, -2.2 * q); g.bezierCurveTo(2.6 * q, -2 * q, 2.4 * q, 1 * q, 0.6 * q, 0.8 * q); g.bezierCurveTo(1.6 * q, 2.4 * q, 1.2 * q, 3.4 * q, 0, 3.6 * q); q === 0.3 ? g.fill() : g.stroke(); } } else { g.lineWidth = 0.5; for (const s of [-1, 1]) for (const q of [1, 0.6]) { g.beginPath(); g.moveTo(0, 3.8 * q); g.bezierCurveTo(4.4 * s * q, 3 * q, 3.8 * s * q, -2 * q, 1.4 * s * q, -1.6 * q); g.bezierCurveTo(-0.2 * s, -1.2 * q, 1 * s * q, 1 * q, 1.9 * s * q, 0); g.stroke(); spike(g, 0, 2 * q, 2.8 * s * q, 4.2 * q, 0.6 * s, 0.4); } } g.restore(); }
    } else if (n === 'patch') {
      const cols = [main, mixc(main, WHITE, 0.35), second, mixc(main, BLACK, 0.35), mixc(second, main, 0.5), mixc(main, WHITE, 0.6)], s = 11;
      for (let j = 0; j * s < r.H + s; j++) for (let i = 0; i * s < r.W + s; i++) { const w = s * (0.8 + 0.6 * R()), h = s * (0.8 + 0.6 * R()), X = i * s - 2 * R(), Y = j * s - 2 * R(), q = cols[Math.floor(R() * cols.length)]; g.fillStyle = css(q); g.fillRect(X, Y, w, h); const v = R(); g.fillStyle = css(mixc(q, WHITE, 0.4), 0.8); if (v < 0.16) for (let a = 0; a < w; a += 1.6) g.fillRect(X + a, Y, 0.7, h); else if (v < 0.3) for (let a = 0; a < w; a += 1.8) for (let b = 0; b < h; b += 1.8) { g.beginPath(); g.arc(X + a, Y + b, 0.35, 0, TAU); g.fill(); } g.strokeStyle = css([226, 220, 204], 0.85); g.lineWidth = 0.16; g.setLineDash([0.7, 0.45]); g.strokeRect(X + 0.5, Y + 0.5, w - 1, h - 1); g.setLineDash([]); g.strokeStyle = css(BLACK, 0.4); g.lineWidth = 0.14; g.strokeRect(X, Y, w, h); }
    } else if (n === 'photo') { for (let i = 0; i < Math.ceil(r.W / 30); i++) for (let j = 0; j < Math.ceil(r.H / 34); j++) motif(g, 'photo', i * 30 + 15, j * 34 + 17, 17.5, mixc(main, WHITE, 0.25), { ...k, b: second, d: mixc(main, BLACK, 0.8), l: mixc(second, WHITE, 0.6) }, 0, R() < 0.5 ? 1 : -1);
    } else if (n === 'lace' || n === 'crochet') { const s = n === 'lace' ? 2.4 : 3.4; for (let j = 0; j * s < r.H + s; j++) for (let i = 0; i * s < r.W + s; i++) { const X = i * s + (j % 2) * s * 0.5, Y = j * s; g.strokeStyle = css(mixc(main, dark(main) ? WHITE : BLACK, 0.35)); g.lineWidth = 0.22; for (let a = 0; a < 6; a++) { g.beginPath(); g.ellipse(X + Math.cos(a * 1.05) * s * 0.28, Y + Math.sin(a * 1.05) * s * 0.28, s * 0.2, s * 0.1, a * 1.05, 0, TAU); g.stroke(); } } }
    else if (n === 'shapes') place(0.006, (X, Y) => { const q = [second, WHITE, mixc(second, [230, 180, 60], 0.6)][Math.floor(R() * 3)], s = 1.4 + 2 * R(); g.fillStyle = css(q); g.save(); g.translate(X, Y); g.rotate(R() * 6); if (R() < 0.35) { poly(g, starPts(5, s, s * 0.42)); g.fill(); } else if (R() < 0.5) { g.beginPath(); g.arc(0, 0, s * 0.8, 0, TAU); g.fill(); } else g.fillRect(-s, -s * 0.3, 2 * s, s * 0.6); g.restore(); });
    else if (n === 'allover' || n === 'mesh') { if (n === 'allover') { const T = [['star', 'cross', 'heart', 'skull', 'crown', 'butterfly'][Math.floor(rng(hash(x.it.id))() * 6)], 'star']; for (let j = 0; j * 5.4 < r.H + 5; j++) for (let i = 0; i * 7 < r.W + 7; i++) motif(g, T[(i + j) % 2], i * 7 + (j % 2) * 3.5, j * 5.4, (i + j) % 2 ? 1.1 : 1.9, second, k); } }
  });
  function dark(q) { return lum(q) < 0.4; }
}

function paintTop(x) {
  const { it, c, sh, main, second, R, st } = x, dress = c.kind === 'dress', Q = TILE[c.tile || 'TOP'];
  const yT = Q.yT[0], H = (yT - Q.yT[1]) * 100, t = sh.reg(Q.t, 100, H, { k: 't', yT: yT, yB: Q.yT[1] }), s = sh.reg(Q.s, 46, 60, { k: 's', yT: 1.436, yB: 0.836, oy: 4 }), co = sh.reg(Q.c, 60, 40, { k: 'c', ox: 20, oy: 7 });
  const regs = [t, s, co]; let k = null; if (dress) { k = sh.reg(Q.k, 120, (1.0 - c.hem) * 100, { k: 'k', yT: 1.0, yB: c.hem, oy: 48 }); regs.push(k); }
  const Y = (y) => (yT - y) * 100, SY = (y) => (1.436 - y) * 100, hem = x.f('crop') && !dress ? Math.max(c.hem, 1.0) : dress ? 0.95 : c.hem, slv = x.f('sleeves') && dress ? 0.855 : c.sl;
  const T = tools(sh, t, main), SL = tools(sh, s, main), CO = tools(sh, co, main);
  pattern(x, regs);
  const open = c.front === 'open', trim = x.has2 && !it.p ? second : mixc(main, BLACK, x.dark ? 0.15 : 0.08);
  // panels in the second colour
  const raglan = x.f('raglan') || c.id === 'varsity' || x.f('shirt') && c.kind === 'top';
  if (raglan && !it.p) { SL.fill(second, 0, 0, 46, 60); if (x.f('raglan')) { for (const X of [0, 50, 100]) T.path(second, `M${X - 25} 0L${X - 14} 0C${X - 16} 8 ${X - 18} 16 ${X - 21} 24L${X - 25} 24ZM${X + 25} 0L${X + 14} 0C${X + 16} 8 ${X + 18} 16 ${X + 21} 24L${X + 25} 24Z`); } }
  if (x.f('racing') || x.f('moto')) { for (const X of [25, 75]) T.fill(second, X - 5, 0, 10, H); SL.fill(second, 9, 0, 5, 60); SL.fill(second, 32, 0, 5, 60); }
  if (x.f('stripesleeve') || c.id === 'track') for (const X of [8.5, 11.5, 31.5, 34.5]) SL.fill(second, X, 2, 1.5, 58);
  if (x.f('2fer') || x.f('sleeved')) SL.fill(second, 0, SY(1.2), 46, 60);
  if (x.f('hussar')) for (let j = 0; j < 9; j++) { const y = 9 + j * 4.6; T.C((g) => { g.strokeStyle = css([206, 180, 96]); g.lineWidth = 0.9; g.beginPath(); g.moveTo(50 - 17 + j * 0.8, y); g.lineTo(50 + 17 - j * 0.8, y); g.stroke(); }); for (const X of [35 + j * 0.7, 65 - j * 0.7]) T.stud(X, y, 0.9, [206, 180, 96]); }
  if (x.f('straps')) for (const y of [22, 32, 42]) { T.C((g) => { g.fillStyle = css(mixc(main, BLACK, 0.5)); g.fillRect(0, y, 100, 2.2); }); T.M((g) => { g.fillStyle = 'rgb(185,40,0)'; g.fillRect(0, y, 100, 2.2); }); for (const X of [40, 60]) T.C((g) => { g.strokeStyle = css(x.metal); g.lineWidth = 0.45; g.strokeRect(X - 1.6, y - 0.4, 3.2, 3); }); }

  // seams: shoulders, sides, yokes
  const side = (o) => { for (const X of [25, 75]) T.seam([[X, 14], [X, H]], o); };
  if (!open || c.thick) side({ st: x.fab === 'denim' || x.fab === 'canvas' ? st : null, off: [[0.45, 0]] });
  if (['jacket', 'shirt', 'shirtc', 'shirtss', 'leather'].includes(c.id)) { for (const X of [0, 100]) T.seam([[X - 25, 13], [X, 14.5], [X + 25, 13]], { st, off: [[0, 0.5]] }); if (c.id !== 'leather') T.seam([[25, 9.5], [75, 9.5]].map(([a, b]) => [a, b]), { st, off: [[0, 0.5]] }); }
  T.seam([[22, 2.5], [40, 0.5]], {}); T.seam([[78, 2.5], [60, 0.5]], {});
  SL.seam([[0.3, 8], [0.3, 60]], {}); SL.seam([[45.7, 8], [45.7, 60]], {});
  SL.M((g) => { g.fillStyle = 'rgba(165,110,0,.8)'; g.fillRect(0, 0.4, 46, 1.1); g.fillStyle = 'rgba(80,0,0,.7)'; g.fillRect(0, 0, 46, 0.5); });

  // hems and cuffs
  const hy = Y(hem);
  if (c.band && !dress) { const b = c.band * 100, col = x.f('trim') || c.id === 'varsity' || c.id === 'bomber' ? trim : null; if (c.id === 'jacket' || c.id === 'puffer' || c.id === 'pvest') { T.M((g) => { g.fillStyle = 'rgba(150,60,0,.9)'; g.fillRect(0, hy - b, 100, b); }); T.seam([[0, hy - b], [100, hy - b]], { st, off: [[0, 0.45]] }); T.stitch([[0, hy - 0.5], [100, hy - 0.5]], st, [[0, 0]]); } else { T.rib(0, hy - b, 100, b + 1, col && col !== main ? col : null); T.seam([[0, hy - b], [100, hy - b]], {}); if (c.id === 'varsity') { T.fill(WHITE, 0, hy - b * 0.72, 100, 0.8); T.fill(WHITE, 0, hy - b * 0.4, 100, 0.8); } } } else if (!dress) T.seam([[0, hy - 2.2], [100, hy - 2.2]], { st: x.fab === 'denim' || c.id.startsWith('shirt') ? st : mixc(main, x.dark ? WHITE : BLACK, 0.22), off: [[0, 0], [0, 0.45]], w: 0.1 });
  if (slv) {
    const e = SY(slv), b = (c.cuff || 0) * 100;
    if (b) { const col = x.f('trim') || c.id === 'varsity' || c.id === 'bomber' ? trim : null; if (c.col === 'shirt' || c.id === 'leather' || c.id === 'blazer' || c.id === 'coat') { SL.seam([[0, e - b], [46, e - b]], { st, off: [[0, 0.4]] }); SL.M((g) => { g.fillStyle = 'rgba(148,60,0,.8)'; g.fillRect(0, e - b, 46, b); }); for (const X of [4, 42]) SL.button(X, e - b / 2, 0.55, c.id === 'jacket' ? [150, 120, 80] : c.id === 'leather' ? x.metal : mixc(main, WHITE, 0.6)); } else { SL.rib(0, e - b, 46, b + 2, col); SL.seam([[0, e - b], [46, e - b]], {}); if (c.id === 'varsity') { SL.fill(WHITE, 0, e - b * 0.72, 46, 0.8); SL.fill(WHITE, 0, e - b * 0.4, 46, 0.8); } } } else SL.seam([[0, e - 2], [46, e - 2]], { st: mixc(main, x.dark ? WHITE : BLACK, 0.22), off: [[0, 0], [0, 0.4]], w: 0.1 });
    if (x.has2 && x.f('trim') && !b) SL.fill(second, 0, e - 1.6, 46, 2);
  }

  // collar piece: the region's upper part is hood, collar leaf or band; the lowest strip lining
  if (c.col === 'hood') { CO.seam([[30, 0], [30, 30]], { st: null }); CO.seam([[0, 3], [60, 3]], { st: mixc(main, x.dark ? WHITE : BLACK, 0.25), off: [[0, 0]] }); CO.fill(mixc(main, BLACK, 0.42), 0, 33.5, 60, 4); CO.C((g) => { g.fillStyle = css(lum(main) > 0.5 ? main : WHITE); g.fillRect(4, 37.6, 8, 3); }); }
  else if (c.col === 'hoodfur') { x.furry = [co.R[0] * sh.S, co.R[1] * sh.S, co.R[2] * sh.S, co.R[3] * sh.S * 0.8]; CO.fill(x.has2 ? mixc(second, WHITE, 0.15) : [150, 128, 102], 0, 0, 60, 31); }
  else if (c.col === 'rib' || c.col === 'turtle' || !c.col) { CO.rib(0, 30, 60, 10, x.f('trim') || c.id === 'varsity' || c.id === 'bomber' ? trim : null); }
  else if (c.col === 'stand') { CO.seam([[0, 9], [60, 9]], {}); CO.seam([[0, 1], [60, 1]], {}); }
  else { const lc = x.f('trim') || x.f('fur') ? trim : null; if (lc) CO.fill(lc, 0, 0, 60, 32); if (x.f('fur')) x.furry = [co.R[0] * sh.S, co.R[1] * sh.S, co.R[2] * sh.S, co.R[3] * sh.S * 0.8]; if (c.col === 'lapel') { CO.M((g) => { g.strokeStyle = 'rgba(165,130,0,.9)'; g.lineWidth = 0.8; g.strokeRect(0.6, 0.6, 58.8, 30.5); }); CO.stitch([[1.2, 1], [1.2, 31]], st, [[0, 0], [57.6, 0]], [0.5, 0.25], 0.12); CO.seam([[0, 13.6], [22, 15.6]], {}); CO.seam([[60, 13.6], [38, 15.6]], {}); } else { CO.seam([[0, 8.4], [60, 8.4]], {}); CO.stitch([[0, 19], [60, 19]], st, [[0, 0]]); } }

  // the front
  const yN = 5.2;
  if (open) {
    const zipd = ['zip', 'zipc', 'vesthood', 'track', 'bomber', 'leather', 'puffer', 'pvest', 'parka'].includes(c.id), sw = c.id === 'coat' || c.id === 'blazer';
    const gp = 100 / TAU, e0 = c.gap * gp * 0.75, e1 = c.gap * gp * (c.band ? 0.8 : 1.35);
    for (const sd of [-1, 1]) {
      const X0 = 50 + sd * (e0 + 0.5), X1 = 50 + sd * (e1 + 0.5);
      if (zipd) { T.C((g) => { g.strokeStyle = css(mixc(main, BLACK, 0.6)); g.lineWidth = 1.4; linePath(g, [[X0, 6], [X1, hy]]); g.stroke(); g.strokeStyle = css(x.metal); g.lineWidth = 0.55; g.setLineDash([0.22, 0.16]); linePath(g, [[X0 - sd * 0.2, 6], [X1 - sd * 0.2, hy]]); g.stroke(); }); T.seam([[X0 + sd * 1.6, 6], [X1 + sd * 1.6, hy]], {}); }
      else { T.seam([[X0 + sd * 3, 6], [X1 + sd * 3, hy]], { st, off: [[0.4 * sd, 0]] }); if (!sw && sd > 0) for (let j = 0; j < 6; j++) { const f = (j + 0.5) / 6, y = lerp(9, hy - 2, f); T.button(lerp(X0, X1, f) + 1.2, y, c.thick && c.id !== 'jacket' ? 0.95 : 0.75, c.id === 'jacket' ? (x.fab === 'denim' ? [168, 128, 82] : x.metal) : mixc(main, x.dark ? WHITE : BLACK, 0.5)); } if (sw && sd > 0) for (const y of [Y(1.12), Y(1.0)]) T.button(X1 + 2.2, y, 1.1, mixc(main, BLACK, 0.7)); }
    }
  }
  if (c.front === 'buttons') { const w = 1.7; T.M((g) => { g.fillStyle = 'rgba(148,50,0,.8)'; g.fillRect(50 - w, yN, w * 2, hy); }); T.seam([[50 + w, yN], [50 + w, hy]], {}); T.stitch([[50 - w, yN], [50 - w, hy]], st, [[0.3, 0], [2 * w - 0.3, 0]], [0.3, 0.2], 0.09); for (let y = yN + 2.5; y < hy - 4; y += 8.4) T.button(50, y, 0.62, c.id === 'vest' ? mixc(main, BLACK, 0.5) : lum(main) > 0.6 ? [226, 222, 214] : mixc(main, WHITE, 0.55)); }
  // pockets
  if (['hoodie', 'hoodc', 'zip', 'zipc'].includes(c.id)) { const yb = hy - c.band * 100, h = Math.min(17, yb - 24); for (const sd of open ? [-1, 1] : [0]) { const d = sd ? `M${50 + sd * 3.2} ${yb}L${50 + sd * 18} ${yb}L${50 + sd * 18} ${yb - h * 0.45}L${50 + sd * 11} ${yb - h}L${50 + sd * 3.2} ${yb - h}Z` : `M34 ${yb}L66 ${yb}L66 ${yb - h * 0.42}L59.5 ${yb - h}L40.5 ${yb - h}L34 ${yb - h * 0.42}Z`; T.patch(d, x.f('patch') ? second : null); const q = sd ? [[50 + sd * 18, yb - h * 0.45], [50 + sd * 11, yb - h]] : null; if (q) T.stitch(q, st, [[-0.7 * sd, 0.3]]); else { T.stitch([[34, yb - h * 0.42], [40.5, yb - h]], st, [[0.8, 0.3]]); T.stitch([[66, yb - h * 0.42], [59.5, yb - h]], st, [[-0.8, 0.3]]); } } }
  if (c.id === 'jacket' || c.id === 'parka' || x.f('cargo') || x.f('m65') || x.f('pocket')) for (const sd of x.f('pocket') && c.id !== 'jacket' ? [1] : [-1, 1]) { const X = 50 + sd * 13, y = 17; T.patch(`M${X - 5.6} ${y}h11.2v10.5l-5.6 2.6l-5.6 -2.6Z`, null, { wear: 90 }); T.patch(`M${X - 5.9} ${y - 1}h11.8v3.4l-5.9 1.8l-5.9 -1.8Z`, null, { h: 10, wear: 110 }); T.stitch([[X - 5.2, y + 2.4], [X, y + 4]], st, [[0, -0.6]]); T.stitch([[X, y + 4], [X + 5.2, y + 2.4]], st, [[0, -0.6]]); T.button(X, y + 2.4, 0.7, x.fab === 'denim' ? [168, 128, 82] : x.metal); if (c.id === 'jacket') { T.seam([[X - 4.5, y + 12], [X - 3 + sd, hy - 5]], { st, off: [[0.4, 0]] }); T.seam([[X + 4.5, y + 12], [X + 3 + sd, hy - 5]], { st, off: [[-0.4, 0]] }); } }
  if (['bomber', 'leather', 'varsity', 'track', 'puffer', 'blazer', 'coat', 'parka', 'pvest'].includes(c.id)) for (const sd of [-1, 1]) { const X = 50 + sd * 17, y = Math.min(hy - 22, 40); T.M((g) => { g.strokeStyle = 'rgba(180,120,0,.9)'; g.lineWidth = 2; linePath(g, [[X + sd * 2.6, y + 13], [X - sd * 2.6, y]]); g.stroke(); g.strokeStyle = 'rgba(40,0,0,1)'; g.lineWidth = 0.6; linePath(g, [[X + sd * 2.6, y + 13], [X - sd * 2.6, y]]); g.stroke(); }); T.C((g) => { g.strokeStyle = css(c.id === 'leather' ? x.metal : mixc(main, BLACK, 0.6)); g.lineWidth = 0.4; linePath(g, [[X + sd * 2.6, y + 13], [X - sd * 2.6, y]]); g.stroke(); }); }
  if (c.id === 'leather') { T.zip(50 + 14, 14, 27, mixc(main, BLACK, 0.5), x.metal, 0.4); T.seam([[25, 24], [42, 27]], {}); T.seam([[75, 24], [58, 27]], {}); }
  if (c.id === 'bomber') { SL.patch('M29 14h8v9h-8Z', null); SL.zip(33, 14.6, 22.5, mixc(main, BLACK, 0.4), x.metal, 0.4); }
  if (c.id === 'corset') { for (const X of [38, 44, 50, 56, 62, 30, 70, 20, 80, 10, 90]) T.seam([[X, 12], [50 + (X - 50) * 0.86, hy]], {}); T.C((g) => { g.strokeStyle = css(x.metal); g.lineWidth = 0.35; for (let y = 22; y < hy - 2; y += 3.4) { linePath(g, [[48.6, y], [51.4, y + 2]]); g.stroke(); linePath(g, [[51.4, y], [48.6, y + 2]]); g.stroke(); } }); }
  if (x.f('lace') || x.f('ruffle')) { T.C((g) => { g.fillStyle = css(mixc(main, WHITE, 0.3)); for (let X = 0; X < 100; X += 2) { g.beginPath(); g.arc(X, hy - 0.6, 1.2, 0, TAU); g.fill(); } }); }

  prints(x, t, s, k, regs, hy);

  // openings: the neck, bare shoulders and arms, the edge of a cut-off top
  const cy = c.cut2;
  if (cy === 'tank') {
    const thin = x.f('slip') || c.id === 'slip' || x.f('cowl') || R() < 0.45 && c.sex === 1, hx = slv ? 99 : 0;
    const neckF = thin ? 'M40.5 0L39.8 11C42 17.5 47 18.4 50 18.4C53 18.4 58 17.5 60.2 11L59.5 0Z' : 'M39.6 0C40 8 43 13.4 50 13.4C57 13.4 60 8 60.4 0Z';
    T.cut(neckF); T.edge(neckF, trim, 0.9);
    for (const X of [0, 100]) { const b = thin ? `M${X - 10} 0L${X - 10} 12C${X - 6} 18 ${X + 6} 18 ${X + 10} 12L${X + 10} 0Z` : `M${X - 10.6} 0C${X - 9} 8 ${X - 5} 10 ${X} 10C${X + 5} 10 ${X + 9} 8 ${X + 10.6} 0Z`; T.cut(b); T.edge(b, trim, 0.9); }
    if (!hx) for (const sd of [-1, 1]) { const w = thin ? 37.6 : 34.5, xx = (q) => 50 + sd * (50 - q); const d = `M${xx(w)} 0C${xx(w - 0.5)} 8 ${xx(33)} 15 ${xx(27.5)} 21L${xx(22.5)} 21C${xx(17)} 15 ${xx(thin ? 13 : 16)} 8 ${xx(thin ? 12.2 : 15.5)} 0Z`; T.cut(d); T.edge(d, trim, 0.9); }
  } else if (cy === 'corset') { const d = 'M0 0L100 0L100 17L80 17C70 17 64 13 58 13.5C54 14 52 16.5 50 17C48 16.5 46 14 42 13.5C36 13 30 17 20 17L0 17Z'; T.cut(d); T.edge('M0 17L20 17C30 17 36 13 42 13.5C46 14 48 16.5 50 17C52 16.5 54 14 58 13.5C64 13 70 17 80 17L100 17', trim, 0.9); }
  else if (cy === 'vest') { const v = c.id === 'vest' || c.id === 'vestk'; if (v) { const d = 'M39 0L50 24L61 0Z'; T.cut(d); T.edge(d, trim, 1.4); } for (const sd of [-1, 1]) { const xx = (q) => 50 + sd * (50 - q), d = `M${xx(33.5)} 0C${xx(33)} 8 ${xx(32)} 15 ${xx(27.5)} 21L${xx(22.5)} 21C${xx(18)} 15 ${xx(17)} 8 ${xx(16.5)} 0Z`; T.cut(d); T.edge(d, trim, 1); } }
  else if (x.f('vneck') || x.f('wrap') || x.f('cowl')) { const d = 'M40 0L50 17L60 0Z'; T.cut(d); T.edge(d, trim, 1.2); }
  else if (!open && !c.col && !dress) { if (x.f('offs')) { const d = 'M0 0L100 0L100 9C80 11 60 12 50 12C40 12 20 11 0 9Z'; T.cut(d); } else { const b = c.sex === 1 ? 1.2 : -1; const d = `M39.5 0L39.5 2C42.5 ${6 + b} 46 ${7 + b} 50 ${7 + b}C54 ${7 + b} 57.5 ${6 + b} 60.5 2L60.5 0Z`; T.cut(d); T.edge(d, x.f('trim') || x.has2 && x.f('raglan') ? second : mixc(main, BLACK, 0.1), 2.1); T.stitch([[38, 3.5], [43, 9 + b], [50, 10 + b], [57, 9 + b], [62, 3.5]], mixc(main, x.dark ? WHITE : BLACK, 0.2), [[0, 0]], [0.4, 0.2], 0.1); } }
  if (x.f('rip')) rips(x, t, [[34 + R() * 8, hy - 14], [62, 30 + R() * 10], [72, hy - 6]], 4), rips(x, s, [[12, 40], [32, 30 + 10 * R()]], 3);
  if (c.kind === 'top' && it.p === 'mesh' || x.f('mesh')) meshHoles(x, regs, second);
  if (dress) paintSkirtOn(x, k);
}

// prints of a top: where they sit and how they go together
function prints(x, t, s, k, regs, hy) {
  const { it, sh, main, second, R, c } = x; if (!it.g) return;
  const P = sh.P, big = c.sex === 1 && c.sl > 1.05 ? 9 : c.sl > 1.05 ? 12 : 11, open = c.front === 'open';
  let yb = c.sex === 1 ? 17 : 20;
  const G = it.g.map(([m, col, pl]) => [m, rgb(col), pl || (open ? 'back' : 'front')]), lead = G.filter((g) => g[2] === 'front' && g[0] !== 'text');
  for (const [m, col0, pl] of G) {
    const col = lum(col0) < lum(main) + 0.05 && lum(col0) > lum(main) - 0.05 ? mixc(col0, x.dark ? WHITE : BLACK, 0.28) : col0;
    const kk = { ...x.k, n: 1 + Math.floor(R() * 98), b: G.length > 1 ? G[(G.findIndex((g) => g[0] === m) + 1) % G.length][1] : null };
    const at = (reg, X, Y, r, rot = 0) => { sh.on(P, reg, (g) => { if (m === 'text') letter(g, it.b.toUpperCase(), X, Y, r * 2, r * (it.b.length > 9 ? 0.42 : 0.6), col, { ...x.k, r: rng(hash(it.id) + 5) }, second); else motif(g, m, X, Y, r, col, kk, rot); }); };
    if (pl === 'all' || pl === 'dots') { const n = m === 'text' ? 9 : 10; for (const reg of regs) { const st = m === 'text' ? 13 : 12.5; for (let j = 0; j * st * 0.75 < reg.H + 8; j++) for (let i = 0; i * st < reg.W + 8; i++) at(reg, i * st + (j % 2) * st * 0.5, j * st * 0.75, m === 'text' ? 5 : 3.2 + 2.2 * R(), m === 'text' ? 0 : (R() - 0.5) * 1.4); } void n; }
    else if (pl === 'back') { for (const X of [0, 100]) { sh.on(P, t, (g) => { if (m === 'text') letter(g, it.b.toUpperCase(), X, G.filter((q) => q[2] === 'back').length > 1 ? 13 : 19, 28, it.b.length > 9 ? 5 : 7, col, { ...x.k, r: rng(hash(it.id) + 5) }, second); else motif(g, m, X, c.hem > 0.98 ? 23 : 28, c.hem > 0.98 ? 12 : 15, col, { ...kk, r: rng(5) }); }); } if (open && m !== 'text' && R() < 0.5) at(t, 63.5, 17, 3); }
    else if (pl === 'chest') at(t, open ? 63 : 60, 16, m === 'text' ? 4.4 : 3);
    else if (pl === 'sleeves' || pl === 'sash') { if (m === 'flames') for (const X of [11.5, 34.5]) sh.on(P, s, (g) => { g.save(); g.translate(X, 57); g.scale(11.5, 26); MOTIF.flames(g, { a: css(col), b: css(mixc(col, [240, 180, 60], 0.6)), d: css(BLACK), l: css([250, 226, 150]), r: rng(3) }); g.restore(); }); else for (const X of [11.5, 34.5]) at(s, X, 24, m === 'text' ? 6 : 5, m === 'text' ? Math.PI / 2 : 0); }
    else if (pl === 'hip' || pl === 'side') at(t, 64, hy - 10, 6);
    else if (m === 'text') { if (lead.length) at(t, 50, yb + big + 4.5, big * 0.95); else at(t, 50, c.sex === 1 ? 17.5 : 19, big * 1.12); }
    else if (m === 'web' && lead.length > 1) at(t, 50, yb, big * 1.35);
    else if (m === 'stones') at(t, 50, yb, big * (lead.length > 1 ? 1.15 : 0.85));
    else if (m === 'wings') at(t, 50, yb + 1, big * 1.35);
    else if (m === 'barbed' || m === 'racing') at(t, 50, yb + (lead.length > 1 ? big * 0.9 : 0), big * 1.2);
    else at(t, 50, yb, big * (lead.length > 1 ? 0.86 : 1));
  }
}

function meshHoles(x, regs, second) {
  void second;
  for (const r of regs) if (r.k !== 'c') x.sh.on(x.sh.C, r, (g) => { g.globalCompositeOperation = 'destination-out'; const s = x.S > 700 ? 0.85 : 1.25; for (let j = 0; j * s < r.H; j++) for (let i = 0; i * s < r.W; i++) { g.fillRect(i * s + (j % 2) * s * 0.5, j * s, s * 0.62, s * 0.62); } });
}
// holes with frayed threads
function rips(x, reg, spots, size) {
  const { sh, R, main } = x;
  for (const [X, Y] of spots) {
    const w = size * (0.8 + 0.7 * R()), h = w * (0.32 + 0.3 * R()), pts = []; for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, k = 0.75 + 0.45 * R(); pts.push([X + Math.cos(a) * w * k, Y + Math.sin(a) * h * k]); }
    sh.on(sh.M, reg, (g) => { g.fillStyle = 'rgba(128,255,0,.85)'; poly(g, pts.map(([a, b]) => [X + (a - X) * 1.35, Y + (b - Y) * 1.6])); g.fill(); });
    sh.on(sh.C, reg, (g) => { g.save(); g.globalCompositeOperation = 'destination-out'; poly(g, pts); g.fill(); g.restore(); g.strokeStyle = css(mixc(main, WHITE, 0.72)); g.lineWidth = 0.16; for (let i = 0; i < 9; i++) { const y = Y + (i / 8 - 0.5) * h * 1.7; g.globalAlpha = 0.95; g.beginPath(); g.moveTo(X - w * 1.05, y + 0.3 * R()); g.quadraticCurveTo(X, y + 0.8 * (R() - 0.3), X + w * 1.05, y + 0.3 * R()); if (i % 4 !== 2 || R() < 0.3) g.stroke(); } for (const [a, b] of pts) { g.beginPath(); g.moveTo(a, b); g.lineTo(a + (X - a) * 0.3 * R(), b + (Y - b) * 0.8 * R()); g.stroke(); } });
  }
}

function paintLegs(x) {
  const { it, c, sh, main, second, R, st } = x, Q = TILE.LEGS, L = sh.reg(Q.l[0], 62, 102, { k: 'l', sd: -1, yT: 1.02, yB: 0 }), Rr = sh.reg(Q.l[1], 62, 102, { k: 'l', sd: 1, yT: 1.02, yB: 0, ox: 62 });
  pattern(x, [L, Rr]);
  const hy = (1.02 - c.hem) * 100, wy = (1.02 - c.waist) * 100, sweat = ['sweat', 'wsweat'].includes(c.id) || x.fab === 'velour', dn = x.fab === 'denim' || x.fab === 'canvas' || x.fab === 'cord', twin = [[0, 0], [0.55, 0]];
  for (const r of [L, Rr]) {
    // T: x = 0 middle of the front / inseam .. 62 middle of the back, for both legs
    const T = tools(sh, r, main, r.sd < 0);
    if (x.f('side') || x.f('tape') || x.f('racing')) { T.fill(second, 27.5, wy, 7, hy); if (x.f('racing')) { T.fill(WHITE, 26.3, wy, 1.2, hy); T.fill(WHITE, 34.5, wy, 1.2, hy); } }
    T.seam([[31, wy], [31, hy]], { st: dn ? st : null, off: dn ? [[0.5, 0]] : [], wear: 210 });
    T.seam([[0.4, 27], [0.4, hy]], { wear: 160 }); T.seam([[61.6, 27], [61.6, hy]], { wear: 160 });
    T.seam([[0.2, wy], [0.2, 27]], { st: dn ? st : null, off: [[0.5, 0], [0.95, 0]] }); T.seam([[61.8, wy], [61.8, 27]], { st: dn ? st : null, off: [[-0.5, 0], [-0.95, 0]] });
    // waistband
    if (sweat) { T.rib(0, wy - 1, 62, 5.4, null, true, 0.9); T.seam([[0, wy + 4.2], [62, wy + 4.2]], {}); if (r.sd > 0) T.C((g) => { g.strokeStyle = css(lum(main) > 0.5 ? mixc(main, BLACK, 0.4) : WHITE); g.lineWidth = 0.55; g.lineCap = 'round'; for (const q of [1.4, 2.6]) { g.beginPath(); g.moveTo(q, wy + 3); g.bezierCurveTo(q + 1, wy + 8, q + 2.4 - 1.4 * q, wy + 12, q + 1, wy + 19); g.stroke(); } }); }
    else {
      T.seam([[0, wy + 3.6], [62, wy + 3.6]], { st, off: [[0, -0.5]] }); T.stitch([[0, wy + 0.5], [62, wy + 0.5]], st, [[0, 0]]);
      for (const X of [9, 30.5, 50]) { T.patch(`M${X} ${wy - 0.3}h1.5v5h-1.5Z`, null, { wear: 170 }); }
      // fly
      if (r.sd > 0) { T.stitch([[4.6, wy + 3.8], [4.6, wy + 14], [3.4, wy + 17], [0.4, wy + 18.6]], st, [[0, 0], [-0.5, 0]]); if (c.id !== 'slacks') T.button(1.6, wy + 1.9, 0.85, dn ? [170, 128, 78] : x.metal); }
      // front pockets, curved; the coin pocket
      const pk = c.id === 'slacks' ? [[29.5, wy + 3.6], [25, wy + 20]] : [[17.5, wy + 3.6], [18.6, wy + 9], [22.5, wy + 12.2], [31, wy + 13.4]];
      T.seam(pk, { st: c.id === 'slacks' ? null : st, off: [[-0.5, 0.5], [-0.95, 0.95]], wear: 235 });
      if (dn) { T.stud(18, wy + 4.6, 0.45, [190, 140, 86]); T.stud(30, wy + 13, 0.45, [190, 140, 86]); if (r.sd > 0) T.seam([[23.5, wy + 7], [30.6, wy + 7]], { st, off: [[0, 0.5]] }); }
      // the back: yoke and pocket
      if (c.id !== 'slacks') { T.seam([[31, wy + 8], [62, wy + 12.5]], { st, off: [[0, 0.5], [0, 0.95]], wear: 200 }); T.patch(`M41 ${wy + 14}L55 ${wy + 15.6}L54.4 ${wy + 27}L47.6 ${wy + 30.6}L41 ${wy + 25.6}Z`, null, { wear: 120 }); T.stitch([[41.8, wy + 15.4], [54.4, wy + 16.8]], st, [[0, 0], [0, 1.1]]); const v = hash(it.b) % 5, a = [[42, wy + 21], [48, wy + 19 + v], [54, wy + 22.5]]; T.stitch(a, st, [[0, 0], [0, 0.7]]); if (v > 2) T.stitch([[42, wy + 24], [48, wy + 22.5 - v], [54, wy + 19]], st, [[0, 0], [0, 0.7]]); } else for (const y of [wy + 16]) T.seam([[42, y], [55, y + 1]], {});
      if (r.sd > 0 && dn) T.tag(50, wy - 0.1, 7.4, 4.4, [150, 104, 62], it.b.toUpperCase().slice(0, 12), [50, 30, 18]);
    }
    if (c.id === 'cargo' || x.f('cargo')) { T.patch('M22 35.5h18v16h-18Z', null, { wear: 110 }); T.patch('M21.4 34.6h19.2v5.2h-19.2Z', null, { h: 12, wear: 140 }); T.seam([[31, 40], [31, 51.4]], {}); for (const X of [25, 37]) T.button(X, 38.2, 0.7, x.metal); T.stitch([[21.8, 39.3], [40.2, 39.3]], st, [[0, 0]]); }
    if (x.f('work') || x.f('slack')) { T.patch(`M4 40L27 40L27 72L4 72Z`, null, { wear: 120 }); T.stitch([[4.6, 40.8], [26.4, 40.8], [26.4, 71.4], [4.6, 71.4], [4.6, 40.8]], st, [[0, 0]]); }
    if (c.id === 'huge' || x.f('straps')) { T.seam([[15.5, 58], [15.5, hy]], { wear: 60 }); if (x.f('straps')) for (const y of [40, 56, 72, 86]) if (y < hy - 4) { T.C((g) => { g.fillStyle = css(mixc(main, BLACK, 0.55)); g.fillRect(18, y, 26, 1.8); g.strokeStyle = css(x.metal); g.lineWidth = 0.42; g.strokeRect(27, y - 0.5, 3, 2.8); g.fillStyle = css(x.metal); for (const X of [20.5, 41.5]) { g.beginPath(); g.arc(X, y + 0.9, 0.7, 0, TAU); g.fill(); } }); T.M((g) => { g.fillStyle = 'rgb(200,0,0)'; g.fillRect(18, y, 26, 1.8); }); if (x.has2) { T.C((g) => { g.strokeStyle = css(second); g.lineWidth = 0.28; linePath(g, [[15.5, 40], [15.5, hy]]); g.stroke(); linePath(g, [[31, wy + 5], [31, hy]]); g.stroke(); }); } } }
    if (c.cuff) { T.rib(0, hy - 5, 62, 6, null); T.seam([[0, hy - 5], [62, hy - 5]], {}); } else if (x.f('rip') && c.hem > 0.2 || c.id === 'jorts' && dn && R() < 0.5) { T.C((g) => { g.strokeStyle = css(mixc(main, WHITE, 0.7)); g.lineWidth = 0.14; for (let i = 0; i < 160; i++) { const X = R() * 62; g.beginPath(); g.moveTo(X, hy - 1.6 * R()); g.lineTo(X + 0.6 * (R() - 0.5), hy + 0.4); g.stroke(); } }); T.M((g) => { g.fillStyle = 'rgba(128,220,0,.6)'; g.fillRect(0, hy - 1.6, 62, 2); }); }
    else T.seam([[0, hy - 1.7], [62, hy - 1.7]], { st: dn ? st : null, off: [[0, 0.3]], wear: 230, pad: 2.4 });
    if (x.f('lace-up')) T.C((g) => { g.strokeStyle = css(second); g.lineWidth = 0.5; for (let y = wy + 5; y < hy - 5; y += 4) { linePath(g, [[28.5, y], [33.5, y + 3.4]]); g.stroke(); linePath(g, [[33.5, y], [28.5, y + 3.4]]); g.stroke(); } });
    if (x.f('bandana')) T.patch('M20 44h20v20h-20Z', second);
    if (x.f('rip')) rips(x, { ...r }, c.hem < 0.45 ? [[r.sd < 0 ? 46 : 15, 53 + R() * 5], [r.sd < 0 ? 48 : 12, 34 + R() * 8], [r.sd < 0 ? 44 : 18, 66 + R() * 8]] : [[r.sd < 0 ? 46 : 16, 30 + 6 * R()]], 5);
    if (x.f('stud') || x.f('stones')) for (let y = wy + 6; y < hy; y += 2.6) T.stud(29.2, y, 0.55), T.stud(32.8, y, 0.55);
  }
  // paint thrown at them
  // repainted by hand: big soaked-in fades of colour, and squares of other cloth sewn on
  if (x.f('repaint')) [L, Rr].forEach((r, n) => {
    sh.on(sh.C, r, (g) => {
      const stain = (X, Y, rx, ry, col, a) => { for (let i = 0; i < 9; i++) { const q = 0.55 + 0.6 * R(), dx = (R() - 0.5) * rx * 0.9, dy = (R() - 0.5) * ry * 0.9, G = g.createRadialGradient(0, 0, 0, 0, 0, 1); G.addColorStop(0, css(col, a)); G.addColorStop(0.6, css(col, a * 0.55)); G.addColorStop(1, css(col, 0)); g.save(); g.translate(X + dx, Y + dy); g.scale(rx * q, ry * q); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); } };
      const rust = [134, 48, 30], blue = [38, 66, 122], teal = [54, 92, 104];
if (n) { stain(16, 46, 13, 15, rust, 0.5); stain(24, 84, 17, 13, rust, 0.5); stain(8, 72, 12, 13, blue, 0.4); } else { stain(46, 70, 15, 20, rust, 0.55); stain(50, 36, 11, 14, blue, 0.4); stain(30, 90, 13, 11, teal, 0.4); stain(16, 60, 12, 16, rust, 0.4); }
    });
    const pc = [[96, 100, 78], [46, 52, 70], [150, 84, 60], [38, 38, 42]];
    const sq = n ? [[13, 52, 11, 12, 0], [30, 25, 9, 8, 1]] : [[34, 60, 12, 11, 1], [42, 33, 8, 10, 2]];
    for (const [X, Y, w, h, c] of sq) tools(sh, r, main).patch(`M${X} ${Y}L${X + w} ${Y + 0.8}L${X + w - 0.6} ${Y + h}L${X + 0.4} ${Y + h - 0.7}Z`, pc[c]);
  });
  if (x.f('paint')) for (const r of [L, Rr]) sh.on(sh.P, r, (g) => { const cs = [second, WHITE, [170, 70, 42], [66, 104, 150]]; for (let i = 0; i < 26; i++) { const q = cs[Math.floor(R() * cs.length)], X = R() * 62, Y = 12 + Math.pow(R(), 0.7) * 86, s = 0.3 + 2.4 * Math.pow(R(), 4); g.fillStyle = css(q, 0.9); g.beginPath(); g.ellipse(X, Y, s, s * (0.7 + 0.8 * R()), R() * 3, 0, TAU); g.fill(); if (R() < 0.35) g.fillRect(X - 0.18, Y, 0.36, 3 + 7 * R()); } });
  if (it.g) for (const [m, col0, pl] of it.g) {
    const col = rgb(col0), back = pl === 'back', hip = pl === 'hip' || pl === 'front' || !pl && c.hem > 0.4, kk = { ...x.k, b: x.has2 ? second : null };
    for (const r of [L, Rr]) {
      const fx = (q) => (r.sd < 0 ? 62 - q : q), one = hash(it.id) % 2 ? 1 : -1;
      sh.on(sh.P, r, (g) => {
        const put = (X, Y, s, rot = 0) => (m === 'text' ? letter(g, it.b.toUpperCase(), X, Y, s * 2, s * 0.62, col, { ...x.k, r: rng(hash(it.id) + 5) }, second) : m === 'flames' ? (g.save(), g.translate(31, hy - 14), g.scale(31, 22), MOTIF.flames(g, { a: css(col), b: css(mixc(col, [230, 60, 30], 0.5)), d: css(BLACK), l: css([252, 226, 150]), r: rng(r.sd + 4) }), g.restore()) : motif(g, m, X, Y, s, col, { ...kk, r: rng(hash(it.id) + r.sd) }, rot));
        if (pl === 'all') { for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) put(i * 17 + (j % 2) * 8.5, 12 + j * 12, m === 'text' ? 6 : 4.4 + 2 * R(), m === 'text' ? 0 : (R() - 0.5)); }
        else if (back) { if (m === 'text') { if (r.sd === one) put(fx(48), wy + 21, 5.4); } else put(fx(48), wy + 23, 5.6); }
        else if (hip) { if (r.sd === one) put(fx(16), wy + 24, 4.5); }
        else if (m === 'text') { g.save(); g.translate(fx(24), 62); g.rotate(-Math.PI / 2 * r.sd); if (r.sd === one || it.b.length < 7) letter(g, it.b.toUpperCase(), 0, 0, 44, 9, col, { ...x.k, r: rng(hash(it.id) + 5) }, second); g.restore(); }
        else { put(fx(23), c.hem > 0.4 ? 36 : 47, 11); if (r.sd === one && c.hem < 0.3) put(fx(28), 78, 10); }
      });
    }
  }
  x.regsL = [L, Rr];
}

function paintSkirt(x) { const { c, sh } = x, r = sh.reg(TILE.SKIRT.k, 110, (c.waist + 0.005 - c.hem) * 100, { k: 'k', yT: c.waist + 0.005, yB: c.hem }); pattern(x, [r]); paintSkirtOn(x, r, true); }
function paintSkirtOn(x, r, own) {
  const { it, c, sh, main, second, R, st } = x, T = tools(sh, r, main), H = r.H, W = r.W, dn = x.fab === 'denim';
  if (own) {
    T.seam([[0, 4], [W, 4]], { st: dn ? st : null, off: [[0, -0.5]] }); T.seam([[W / 4, 4], [W / 4, H]], { st: dn ? st : null, off: [[0.5, 0]] }); T.seam([[W * 0.75, 4], [W * 0.75, H]], { st: dn ? st : null, off: [[0.5, 0]] });
    if (c.id === 'pleat') { T.M((g) => { for (let i = 0; i < 22; i++) { const X = (i / 22) * W; g.strokeStyle = 'rgba(70,0,0,.95)'; g.lineWidth = 0.9; linePath(g, [[X, 5], [X, H]]); g.stroke(); g.strokeStyle = 'rgba(170,70,0,.8)'; g.lineWidth = 0.7; linePath(g, [[X + 1, 5], [X + 1, H]]); g.stroke(); } }); T.C((g) => { for (let i = 0; i < 22; i++) { const X = (i / 22) * W; g.fillStyle = css(BLACK, 0.2); g.fillRect(X, 5, 1.1, H); } }); }
    else if (dn || x.f('cargo') || c.id === 'mini') { T.stitch([[W / 2 + 4, 4], [W / 2 + 4, 13], [W / 2, 16]], st, [[0, 0]]); T.seam([[W / 2, 4], [W / 2, dn ? H : 16]], { st: dn ? st : null, off: [[0.5, 0]] }); T.button(W / 2, 2.2, 0.85, dn ? [170, 128, 78] : x.metal); for (const s of [-1, 1]) T.seam([[W / 2 + s * 13, 4], [W / 2 + s * 15, 9], [W / 2 + s * 27, 12]], { st, off: [[0, 0.5]], wear: 200 }); for (const X of [12, W - 12]) T.patch(`M${X - 6} 9h12v11l-6 3l-6 -3Z`, null, { wear: 120 }); }
  }
  if (c.id === 'maxi' || c.id === 'midi' || x.f('ruffle') || c.id === 'maxid') for (const f of x.f('ruffle') ? [0.45, 0.72] : c.id === 'maxi' && R() < 0.5 ? [0.4, 0.7] : []) T.seam([[0, H * f], [W, H * f]], { st: dn ? st : null });
  if (dn && c.id !== 'mini' && own) { T.path(mixc(main, WHITE, 0.18), `M${W / 2} 22L${W / 2 + 15} ${H}L${W / 2 - 15} ${H}Z`, 0.8); T.seam([[W / 2, 18], [W / 2 + 15, H]], { st, off: [[-0.5, 0]] }); T.seam([[W / 2, 18], [W / 2 - 15, H]], { st, off: [[0.5, 0]] }); }
  if (x.f('straps')) for (const y of [9, 17]) if (y < H - 4) { T.C((g) => { g.fillStyle = css(mixc(main, BLACK, 0.5)); g.fillRect(0, y, W, 2); g.strokeStyle = css(x.metal); g.lineWidth = 0.45; for (const X of [W * 0.4, W * 0.6]) g.strokeRect(X, y - 0.5, 3.4, 3); }); T.M((g) => { g.fillStyle = 'rgb(195,0,0)'; g.fillRect(0, y, W, 2); }); }
  if (x.has2 && (x.f('trim') || x.f('lace'))) { T.fill(second, 0, H - 2.4, W, 3); }
  if (x.f('lace')) { sh.on(sh.C, r, (g) => { g.globalCompositeOperation = 'destination-out'; for (let X = 0; X < W; X += 2) { g.beginPath(); g.moveTo(X, H); g.lineTo(X + 1, H - 1.4); g.lineTo(X + 2, H); g.fill(); } }); }
  T.seam([[0, H - 1.6], [W, H - 1.6]], { st: dn ? st : null, off: [[0, 0.3]], wear: 200 });
  if (own && it.g) for (const [m, col, pl] of it.g) sh.on(sh.P, r, (g) => { const kk = { ...x.k, b: x.has2 ? second : null }, put = (X, Y, s) => (m === 'text' ? letter(g, it.b.toUpperCase(), X, Y, s * 2, s * 0.6, rgb(col), { ...x.k, r: rng(hash(it.id) + 5) }, second) : motif(g, m, X, Y, s, rgb(col), kk)); if (pl === 'all') for (let j = 0; j < Math.ceil(H / 10); j++) for (let i = 0; i < 10; i++) put(i * 12 + (j % 2) * 6, 7 + j * 10, 4); else if (pl === 'back') { put(4, H * 0.5, 6); put(W + 4 - 8, H * 0.5, 6); } else put(W / 2 + 14, Math.min(H * 0.6, 24), 6.5); });
  if (x.f('rip')) rips(x, r, [[W / 2 - 10, H * 0.5], [W / 2 + 14, H * 0.66]], 4);
}

function paintShoe(x) {
  const { it, c, sh, main, second, R } = x, up = sh.reg(SHU.up, 30, 26, { k: 'u' }), sf = sh.reg(SHU.sh, 34, Math.max(12, (c.shaft - 0.05) * 100), { k: 'h' }), so = sh.reg(SHU.so, 60, 5, { k: 'o' }), xx = sh.reg(SHU.x, 16, 8, { k: 'x' });
  const T = tools(sh, up, main), H = tools(sh, sf, main), O = tools(sh, so, main), X = tools(sh, xx, main), id = c.id, st = mixc(main, x.dark ? WHITE : BLACK, 0.35), sole = x.f('gum') ? [168, 116, 64] : ['boot', 'boots', 'plat', 'plats', 'knee', 'loafer', 'mary', 'flat', 'clog', 'furb'].includes(id) ? (lum(main) > 0.6 && id !== 'boots' ? [214, 206, 190] : [34, 31, 32]) : lum(main) > 0.7 ? [232, 228, 218] : x.has2 && lum(second) > 0.55 ? mixc(second, WHITE, 0.3) : [226, 222, 212];
  pattern(x, [up, sf]);
  // both sides alike: f(y) for the inner and the outer side; y = 0 at the sole, 13 on top
  const sides = (f) => { f(T, (y) => y); f(T, (y) => 26 - y); };
  const acc = x.has2 ? second : mixc(main, x.dark ? WHITE : BLACK, 0.4);
  if (id === 'skate' || id === 'low' || id === 'high' || id === 'sock') {
    sides((t, y) => {
      if (id === 'high' && x.fab === 'canvas') { t.C((g) => { g.fillStyle = css(WHITE); g.beginPath(); g.ellipse(27.5, 13, 4.4, 12, 0, 0, TAU); g.fill(); }); }
      else { t.patch(`M23.4 ${y(1)}C22.4 ${y(6)} 22.6 ${y(10)} 24 ${y(13)}L30 ${y(13)}L30 ${y(0)}Z`, id === 'skate' ? null : mixc(main, acc, x.has2 ? 0.5 : 0.1), { h: 8 }); }
      t.patch(`M0 ${y(1)}L6.6 ${y(1)}C5.6 ${y(5)} 5.2 ${y(8.4)} 3 ${y(10.6)}L0 ${y(11)}Z`, x.has2 ? acc : null, { h: 10 });
      t.patch(`M9.5 ${y(9.2)}L19.8 ${y(9.4)}L20.8 ${y(11.6)}L9 ${y(11.8)}Z`, id === 'skate' ? acc : null, { h: 6 });
      if (id === 'skate') { for (let i = 0; i < 4; i++) t.C((g) => { g.strokeStyle = css(i % 2 ? WHITE : acc); g.lineWidth = 0.75 - i * 0.08; g.beginPath(); g.moveTo(5.5 + i * 0.5, y(2 + i * 1.7)); g.bezierCurveTo(10 + i, y(8.5 - i * 0.4), 14 + i, y(1.4 + i * 1.3), 22, y(4.6 + i * 1.1)); g.stroke(); }); t.M((g) => { for (let i = 0; i < 4; i++) { g.strokeStyle = 'rgba(200,0,0,.9)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(5.5 + i * 0.5, y(2 + i * 1.7)); g.bezierCurveTo(10 + i, y(8.5 - i * 0.4), 14 + i, y(1.4 + i * 1.3), 22, y(4.6 + i * 1.1)); g.stroke(); } }); }
      else if (id === 'low') { const v = hash(it.b) % 4; if (v === 0) for (const q of [11, 13.4, 15.8]) t.patch(`M${q} ${y(1.4)}L${q + 1.5} ${y(1.4)}L${q + 0.2} ${y(9.4)}L${q - 1.3} ${y(9.4)}Z`, acc); else if (v === 1) t.C((g) => { g.fillStyle = css(acc); g.save(); g.translate(13.5, y(5.2)); poly(g, starPts(5, 3.2, 1.35)); g.fill(); g.restore(); }); else if (v === 2) t.patch(`M8 ${y(2)}L21 ${y(5.4)}L21 ${y(7.4)}L8 ${y(4.6)}Z`, acc); else t.patch(`M7.5 ${y(1.4)}C12 ${y(8)} 17 ${y(8)} 22 ${y(1.4)}L19.6 ${y(1.4)}C16.4 ${y(5.6)} 13 ${y(5.6)} 10 ${y(1.4)}Z`, acc); }
      t.stitch([[7.4, y(1.6)], [6.2, y(6)], [4, y(10.8)]], st, [[0, 0]], [0.3, 0.2], 0.1); t.stitch([[22.8, y(1.4)], [21.8, y(6)], [22.8, y(12)]], st, [[0, 0]], [0.3, 0.2], 0.1);
    });
    T.C((g) => { g.fillStyle = css(mixc(main, BLACK, 0.55)); g.fillRect(9.2, 12.2, 11, 1.6); g.strokeStyle = css(lum(main) > 0.7 ? WHITE : x.has2 && lum(second) > 0.5 ? second : WHITE); g.lineWidth = 0.62; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const q = 10 + i * 1.9; linePath(g, [[q, 10.4], [q + 1.2, 15.6]]); g.stroke(); } });
  } else if (id === 'loafer' || id === 'mary' || id === 'flat') { sides((t, y) => { t.seam([[17, y(8.4)], [22, y(8.2)], [26.5, y(9.5)], [28.4, y(13)]], { wear: 60 }); t.seam([[6, y(1)], [5.4, y(9)]], {}); }); if (id === 'loafer') { T.patch('M13.4 5L17 5L17 21L13.4 21Z', null, { h: 14 }); T.C((g) => { g.fillStyle = css(mixc(main, BLACK, 0.6)); g.fillRect(14.6, 11.4, 1.2, 3.2); }); } }
  else { // boots
    sides((t, y) => { t.seam([[21.4, y(1)], [20.6, y(7)], [21.6, y(13)]], { st }); t.seam([[7, y(1)], [6, y(8)], [4, y(12)]], { st }); });
    if (id !== 'furb' && id !== 'boots') T.C((g) => { g.strokeStyle = css(x.has2 ? second : mixc(main, x.dark ? [90, 90, 94] : BLACK, 0.6)); g.lineWidth = 0.7; for (let i = 0; i < 5; i++) { const q = 11 + i * 1.8; linePath(g, [[q, 10.6], [q + 1.2, 15.4]]); g.stroke(); } });
  }
  // the shaft: front in the middle of the region
  const h = sf.H;
  if (c.shaft) {
    H.seam([[17 - 4.4, 0], [17 - 4.4, h]], { st }); H.seam([[17 + 4.4, 0], [17 + 4.4, h]], { st }); H.seam([[0.3, 0], [0.3, h]], {}); H.M((g) => { g.fillStyle = 'rgba(180,60,0,.9)'; g.fillRect(0, 0, 34, 1.4); });
    if (id === 'boots') { H.C((g) => { g.strokeStyle = css(x.has2 ? second : mixc(main, WHITE, 0.45)); g.lineWidth = 0.32; for (const q of [17, 0, 34]) for (const s of [1, 0.7, 0.4]) { g.beginPath(); g.moveTo(q, h * 0.9 * s + 2); g.bezierCurveTo(q - 9 * s, h * 0.6 * s, q - 6 * s, 3, q, h * 0.3 * s); g.bezierCurveTo(q + 6 * s, 3, q + 9 * s, h * 0.6 * s, q, h * 0.9 * s + 2); g.stroke(); } }); }
    else if (id !== 'furb' && !x.f('chelsea')) { H.C((g) => { g.fillStyle = css(mixc(main, BLACK, 0.5)); g.fillRect(14.2, 0, 5.6, h); g.strokeStyle = css(x.has2 && !x.f('strap') ? second : lum(main) > 0.7 ? WHITE : [52, 50, 54]); g.lineWidth = 0.55; for (let y = 1.4; y < h; y += 1.9) { linePath(g, [[14, y], [20, y + 1.5]]); g.stroke(); linePath(g, [[20, y], [14, y + 1.5]]); g.stroke(); } }); for (let y = 1.4; y < h; y += 1.9) { H.stud(13.6, y, 0.4); H.stud(20.4, y, 0.4); } }
    if (x.f('chelsea')) for (const q of [6, 28]) H.rib(q - 2.6, 2, 5.2, h * 0.7, mixc(main, BLACK, 0.4), true, 0.35);
    if (x.f('strap') || x.f('straps')) for (let y = 3; y < h - 1; y += h > 25 ? 6.4 : 4.6) { H.C((g) => { g.fillStyle = css(mixc(main, BLACK, 0.3)); g.fillRect(0, y, 34, 1.9); }); H.M((g) => { g.fillStyle = 'rgb(205,70,0)'; g.fillRect(0, y, 34, 1.9); }); for (const q of [24.5, 9.5]) { H.C((g) => { g.strokeStyle = css(x.metal); g.lineWidth = 0.5; g.strokeRect(q - 1.2, y - 0.5, 2.6, 2.9); g.fillStyle = css(x.metal); g.fillRect(q - 0.2, y + 0.4, 1.8, 0.45); }); } }
    if (x.f('stud')) for (let y = 2; y < h; y += 3) for (let q = 1.5; q < 34; q += 3) if (Math.abs(q - 17) > 4) H.stud(q, y, 0.5);
    if (id === 'furb') x.furry = [sf.R[0] * sh.S, sf.R[1] * sh.S, sf.R[2] * sh.S, sf.R[3] * sh.S];
  }
  if (it.g) for (const [m, col] of it.g) { const q = rgb(col); if (m !== 'text') { sides((t, y) => sh.on(sh.P, up, (g) => { if (m === 'flames') { g.save(); g.translate(13, y(4)); g.rotate(Math.PI / 2); g.scale(y(1) < 13 ? 5 : -5, 9); MOTIF.flames(g, { a: css(q), b: css([210, 40, 30]), d: css(BLACK), l: css([250, 220, 120]), r: rng(4) }); g.restore(); } else motif(g, m, 14, y(5.6), 3, q, x.k, 0); })); if (c.shaft > 0.2) sh.on(sh.P, sf, (g) => { for (const X of [6, 28]) motif(g, m, X, h * 0.4, 3.6, q, x.k); }); } }
  // sole: side wall with grooves, a foxing stripe on trainers; welt stitching on boots
  O.fill(sole, 0, 0, 60, 5); O.C((g) => { g.fillStyle = css(BLACK, 0.28); g.fillRect(0, 0, 60, 0.35); if (id === 'skate' || id === 'low' || id === 'high') { g.fillStyle = css(acc, 0.9); g.fillRect(0, 1.5, 60, id === 'skate' ? 1 : 0.45); } g.fillStyle = css(BLACK, 0.3); if (c.so > 0.03) for (let X = 0; X < 60; X += 1.5) g.fillRect(X, 3.4, 0.7, 1.6); g.fillStyle = css(lum(sole) > 0.5 ? BLACK : WHITE, 0.12); g.fillRect(0, 4.4, 60, 0.6); }); O.M((g) => { g.fillStyle = 'rgba(80,0,0,.8)'; for (let X = 0; X < 60; X += 1.5) if (c.so > 0.03) g.fillRect(X, 3.4, 0.6, 1.6); });
  if (c.kind === 'shoe' && c.so > 0.045) O.stitch([[0, 0.8], [60, 0.8]], x.f('stud') ? [214, 180, 70] : mixc(sole, WHITE, 0.4), [[0, 0]], [0.6, 0.35], 0.24);
  // straps, tongue, laces, lining
  X.fill(id === 'skate' ? acc : main, 0, 0, 16, 8); X.C((g) => { g.fillStyle = css(lum(main) > 0.7 || !x.dark ? WHITE : x.has2 ? second : [226, 222, 214]); g.fillRect(12.4, 0, 1.8, 8); g.fillStyle = css([28, 26, 27]); g.fillRect(14.2, 0, 1.8, 8); }); X.M((g) => { g.strokeStyle = 'rgba(180,90,0,1)'; g.lineWidth = 0.3; g.strokeRect(7.9, 0.2, 4, 4.6); });
  if (x.metal && c.open) X.stud(5.6, 1.8, 0.6, x.metal);
  if (id === 'skate' || id === 'low' || id === 'high') X.C((g) => { g.fillStyle = css(lum(acc) > 0.5 ? BLACK : WHITE); g.font = '700 .8px Arial, sans-serif'; g.textAlign = 'center'; g.fillText(it.b.toUpperCase().slice(0, 8), 9.9, 1.4, 3.2); });
}

// ties, bandanas and the web collar: cloth in real centimetres
function paintCloth(x) {
  const { it, c, sh, main, second } = x, id = c.id, r = sh.reg([0, 0, 1, 1], ...{ tie: [5.4, 46], banda: [16, 20], bandana: [58, 24], webcol: [100, 15] }[id], { k: 'a' }), T = tools(sh, r, main), G = it.g || [], P = (m, col, X, Y, s) => sh.on(sh.P, r, (g) => motif(g, m, X, Y, s, rgb(col), x.k));
  if (id === 'webcol') {
    T.C((g) => { g.clearRect(0, 0, 100, 15); g.strokeStyle = g.fillStyle = css(main); g.fillRect(0, 0, 100, 1.9); g.lineCap = 'round'; const n = 16, w = 100 / n; for (let i = 0; i <= n; i++) { g.lineWidth = 1; linePath(g, [[i * w, 0], [i * w, 14.4]]); g.stroke(); for (const y of [4.6, 7.6, 10.8, 14]) { g.lineWidth = y > 13 ? 1.1 : 0.72; g.beginPath(); g.moveTo(i * w, y); g.quadraticCurveTo(i * w + w / 2, y - 1.5 - y * 0.1, i * w + w, y); g.stroke(); } } });
    for (let i = 0; i < 8; i++) T.stud(3.1 + i * 12.5, 0.95, 0.5, x.metal); return;
  }
  pattern(x, [r]);
  if (id === 'tie') { T.seam([[0, 41.2], [5.4, 41.2]], {}); T.M((g) => { g.strokeStyle = 'rgba(80,0,0,.6)'; g.lineWidth = 0.18; for (const X of [2.1, 2.9, 3.3]) { linePath(g, [[X, 0], [2.7 + (X - 2.7) * 1.8, 12]]); g.stroke(); } }); G.forEach(([m, col]) => { for (const y of [9, 19, 29, 37]) P(m, col, 2.7, y, 1.35); }); return; }
  const rim = second, tip = id === 'banda';
  T.M((g) => { g.strokeStyle = 'rgba(165,60,0,.8)'; g.lineWidth = 0.4; if (tip) { linePath(g, [[0.8, 4.8], [8, 19.6], [15.2, 4.8]]); g.stroke(); } });
  T.C((g) => { g.strokeStyle = css(rim, 0.85); g.lineWidth = tip ? 0.3 : 0.5; if (tip) for (const d of [1.1, 1.7]) { linePath(g, [[d, 4.8], [8, 19.6 - d * 1.9], [16 - d, 4.8]]); g.stroke(); } else { for (const y of [13.6, 12.6]) { linePath(g, [[0, y], [58, y]]); g.stroke(); } g.fillStyle = css(rim, 0.85); for (let i = 0; i < 29; i++) { g.beginPath(); g.arc(1 + i * 2, 11.3, 0.45, 0, TAU); g.fill(); } } });
  G.forEach(([m, col], i) => { if (tip) P(m, col, 8, 11, 3.2); else for (const s of i ? [-1, 1] : [0]) P(m, col, 29 + s * 8.5, 7, 3.6); });
}
function paintAcc(x) {
  if (['tie', 'banda', 'bandana', 'webcol'].includes(x.c.id)) return paintCloth(x);
  if (x.c.tile === 'JEW') return paintJew(x);
  const { it, c, sh, main, second, R } = x, id = c.id, r = sh.reg([0, 0, 1, 1], 60, 60, { k: 'a' }), T = tools(sh, r, main), G = it.g || [];
  if (!['glasses', 'goggle'].includes(id)) pattern(x, [r]);
  const P = (m, col, X, Y, s, w = 1) => sh.on(sh.P, r, (g) => { g.save(); g.translate(X, Y); g.scale(w, 1); if (m === 'text') letter(g, it.b.toUpperCase(), 0, 0, s * 2, s * 0.6, rgb(col), { ...x.k, r: rng(hash(it.id) + 5) }, second); else motif(g, m, 0, 0, s, rgb(col), x.k); g.restore(); });
  const eachG = (X, Y, s, w = 1) => G.forEach(([m, col], i) => P(m, col, X, Y + i * s * 0.9, i ? s * 0.8 : s, w));
  if (id === 'cap') {
    if (x.f('trucker')) { T.C((g) => { g.fillStyle = css(x.has2 ? second : mixc(main, WHITE, 0.2)); g.fillRect(0, 0, 18, 37); g.fillRect(42, 0, 18, 37); }); sh.on(sh.C, r, (g) => { g.fillStyle = css(BLACK, 0.45); for (let j = 0; j < 46; j++) for (let i = 0; i < 74; i++) if (i * 0.82 < 17.6 || i * 0.82 > 42.4) g.fillRect(i * 0.82 + (j % 2) * 0.4, j * 0.8, 0.42, 0.42); }); }
    for (const X of [0, 10, 20, 30, 40, 50, 60]) T.seam([[X, 0], [X, 37]], {}); T.fill(x.has2 && !x.f('trucker') ? second : main, 0, 40.6, 60, 14); T.M((g) => { g.strokeStyle = 'rgba(165,100,0,.8)'; g.lineWidth = 0.6; for (let y = 42; y < 54; y += 2) { linePath(g, [[0, y], [60, y]]); g.stroke(); } }); T.fill(mixc(main, BLACK, 0.5), 0, 55, 60, 5); T.seam([[0, 36], [60, 36]], {});
    eachG(30, 21, 8, 0.8); if (x.f('stud') || x.f('stones')) for (let X = 20; X < 41; X += 1.6) T.stud(X, 34, 0.55);
  } else if (id === 'beanie' || id === 'skull') { if (id === 'beanie') { T.rib(0, 0, 60, 60, null, true, 1); T.M((g) => { g.fillStyle = 'rgba(175,60,0,.6)'; g.fillRect(0, 36, 60, 24); g.fillStyle = 'rgba(50,0,0,.9)'; g.fillRect(0, 35, 60, 1.2); }); if (x.has2 && !it.p) for (const y of [8, 16, 24]) T.fill(second, 0, y, 60, 3); } else { for (const X of [15, 30, 45]) T.seam([[X, 0], [X, 60]], { st: x.has2 ? second : null }); } eachG(30, id === 'beanie' ? 48 : 34, id === 'beanie' ? 5.5 : 11, 0.62); if (!G.length && id === 'beanie') T.tag(26.5, 44, 7, 6, mixc(main, BLACK, 0.3), it.b.toUpperCase().slice(0, 10), WHITE); }
  else if (id === 'beret' || id === 'bucket') { T.seam([[0, id === 'bucket' ? 36 : 54], [60, id === 'bucket' ? 36 : 54]], { st: mixc(main, BLACK, 0.3) }); if (id === 'bucket') for (let y = 39; y < 60; y += 2) T.stitch([[0, y], [60, y]], mixc(main, x.dark ? WHITE : BLACK, 0.3), [[0, 0]]); eachG(30, 22, 7, 0.7); }
  else if (id === 'glasses' || id === 'goggle') {
    // lenses on a clear sheet: 60 wide = the whole front, 0..42 high
    sh.C.clearRect(0, 0, sh.S, sh.S); const lens = x.has2 ? second : dk(main) ? [36, 34, 40] : mixc(main, BLACK, 0.45), g2 = id === 'goggle', ov = x.f('oval') || x.f('small') || x.f('slim'), av = x.f('aviator'), cat = x.f('cat'), sq = !ov && !av && !cat;
    T.C((g) => {
      for (const s of [-1, 1]) {
        g.save(); g.translate(30 + s * (g2 ? 12 : 13.6), g2 ? 21 : 21); if (s < 0) g.scale(-1, 1); const p = new Path2D(g2 ? 'M-9.5 -12C-3 -17 9 -16 13 -8C15 4 8 14 -1 15C-9 14 -12 6 -9.5 -12Z' : ov ? 'M-9 0C-9 -9 9 -10 10 -1C10 8 -8 9 -9 0Z' : av ? 'M-9 -11C-2 -14 8 -13 11 -9C12 4 5 17 -1 17C-8 16 -10 0 -9 -11Z' : cat ? 'M-9 -6C-3 -11 8 -14 15 -14C12 -4 8 9 -1 9C-7 9 -10 2 -9 -6Z' : 'M-10 -10L11 -12L12 6C8 12 -5 12 -9 8Z');
        const q = g.createLinearGradient(0, -14, 0, 14); q.addColorStop(0, css(mixc(lens, BLACK, 0.35))); q.addColorStop(1, css(mixc(lens, WHITE, 0.28))); g.fillStyle = q; if (!x.f('clear')) { g.fill(p); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-2, -5, 5, 1.6, -0.4, 0, TAU); g.fill(); } g.strokeStyle = css(main); g.lineWidth = sq ? 3.2 : x.metal && av ? 1.3 : 2; g.stroke(p); g.restore();
      }
      g.strokeStyle = css(main); g.lineWidth = g2 ? 4 : 2; g.beginPath(); g.moveTo(24, 17); g.quadraticCurveTo(30, 12, 36, 17); g.stroke(); g.fillStyle = css(g2 ? [40, 38, 40] : main); g.fillRect(0, 45, 60, 13); if (x.f('stones') || x.f('heart')) { g.fillStyle = '#f4f0ea'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(6 + i * 3, 51, 1, 0, TAU); g.fill(); } }
    });
  }
  else if (['bag', 'tote', 'sling', 'backpack'].includes(id)) {
    // the front 0-30 x 0-36, the back beside it, the strap below
    const lea = x.fab === 'leather'; T.M((g) => { g.strokeStyle = 'rgba(175,120,0,.9)'; g.lineWidth = 1; g.strokeRect(2.2, 3, 25.6, 30); }); T.fill(mixc(main, BLACK, lea ? 0.25 : 0.35), 0, 40, 60, 14); T.stitch([[0, 41.5], [60, 41.5]], mixc(main, WHITE, 0.35), [[0, 0], [0, 10]], [0.6, 0.35], 0.3);
    if (id === 'bag') { if (x.f('saddle')) T.patch('M2 2L28 2L28 14C22 24 8 24 2 14Z', x.has2 ? second : null, { h: 14 }); else { T.zip(15, 0, 0.1, main, x.metal); T.C((g) => { g.strokeStyle = css(x.metal); g.lineWidth = 0.8; g.setLineDash([0.4, 0.3]); linePath(g, [[4, 6.5], [26, 6.5]]); g.stroke(); }); T.patch('M4 16h9v12h-9Z', null); T.patch('M17 16h9v12h-9Z', null); } T.C((g) => { g.strokeStyle = css(x.metal); g.lineWidth = 0.9; g.beginPath(); g.arc(15, 20, 2.4, 0, TAU); g.stroke(); }); }
    else if (id === 'backpack') { T.zip(15, 3, 3.1, main, x.metal); T.C((g) => { g.strokeStyle = css(x.metal); g.lineWidth = 0.7; g.setLineDash([0.4, 0.3]); g.beginPath(); g.moveTo(3, 22); g.bezierCurveTo(3, 2, 27, 2, 27, 22); g.stroke(); }); for (const X of [6, 24]) T.patch(`M${X - 1} 0h2v36h-2Z`, mixc(main, BLACK, 0.35)); if (x.f('stud')) for (let y = 6; y < 34; y += 3) for (let X = 9; X < 22; X += 3) T.stud(X, y, 0.7); }
    else if (id === 'sling') { T.C((g) => { g.strokeStyle = css(x.metal); g.lineWidth = 0.8; g.setLineDash([0.4, 0.3]); linePath(g, [[4, 9], [26, 9]]); g.stroke(); }); T.patch('M5 15h20v14h-20Z', null); }
    if (x.f('stud') && id !== 'backpack') for (let X = 4; X < 27; X += 2.6) { T.stud(X, 4.6, 0.7); T.stud(X, 31, 0.7); }
    if (G.length) eachG(15, id === 'backpack' ? 20 : 19, id === 'tote' ? 10 : 7.5); else if (id === 'tote') P('text', it.c[1] || (x.dark ? 'ebe8e2' : '17171a'), 15, 17, 10);
  } else if (id === 'scarf') { T.M((g) => { g.fillStyle = 'rgba(60,0,0,.5)'; for (let X = 0; X < 60; X += 1.4) g.fillRect(X, 56, 0.6, 4); }); sh.on(sh.C, r, (g) => { g.globalCompositeOperation = 'destination-out'; for (let X = 0; X < 60; X += 1.2) g.fillRect(X, 57, 0.6, 3); }); if (x.has2 && !it.p) for (const y of [48, 51, 54]) T.fill(second, 0, y, 60, 1.4); }
  else {
    // gloves, arm and leg warmers, socks: ribbed knit
    if (id === 'gloves' || (id === 'fless' && x.f('leather'))) { T.fill(main, 0, 0, 60, 60); if (x.f('leather') || x.fab === 'leather') for (const X of [8, 15, 22]) T.seam([[X, 4], [X, 28]], {}); } else { if (!it.p) T.rib(0, 0, 60, 60, null, true, id === 'legw' ? 2 : 1.3); if (id === 'armw') T.rib(30, 0, 30, 5, x.has2 && !it.p ? second : null, true, 1); if (id === 'socks' || id === 'sockk') { T.rib(0, 0, 60, id === 'sockk' ? 4 : 14, null, true, 1); if (x.has2 && !it.p) for (const y of id === 'sockk' ? [3, 6] : [12, 20]) T.fill(second, 0, y, 60, id === 'sockk' ? 1.6 : 4); } }
    G.forEach(([m, col]) => { if (id === 'armw') P(m, col, 45, 28, 9, 0.8); else for (const X of [15, 45]) P(m, col, X, id === 'socks' ? 34 : id === 'fless' ? 20 : 14, id === 'sockk' ? 7 : 9, 0.9); });
    if (x.f('rip')) rips(x, r, [[40, 20], [50, 38], [20, 30]], 4); if (it.p === 'mesh') meshHoles(x, [r]);
    // buckles, clips and chains sewn on: their metal in the free corner
    if (id === 'armw' && /strap|clip|chain|ring/.test(it.f) && !x.flat) { r.not = [0, 0.42, 0.48, 0.56]; paintJew(x, r.not); }
  }
  function dk(q) { return lum(q) < 0.4; }
}

// ---------------------------------------------------------------- chains and jewellery
// The picture of metal.js: strips of polished metal, links with holes between them, a leather
// band with its studs, pendants. For the player links and studs are solids, so there the band
// stays plain (x.flat: people in the streets, who get everything painted).
// into: the part of the sheet it goes to (whole by default)
const METAL = ['c6c8ce', 'a9aaad', 'c9a24e', '74777f'], GOLD = [201, 162, 78];
function paintJew(x, into = [0, 0, 1, 1]) {
  const { it, c, sh, main, R } = x, id = c.id, G = it.g || [], f = it.f || '', leather = ['choker', 'cuff', 'belt', 'bolo', 'armw'].includes(id), r = sh.reg(into, 60, 60, { k: 'j' });
  const T = tools(sh, r, main), mc = leather ? x.metal : main, C = T.C, M = (g) => T.M(g), mark = (g, col = 'rgba(128,0,255,1)') => M((q) => { q.fillStyle = q.strokeStyle = col; g(q); });
  C((g) => g.clearRect(0, 0, 60, 60));
  const hiOf = (q) => (lum(q) < 0.25 ? mixc(q, [214, 214, 226], 0.62) : mixc(q, [255, 253, 248], 0.8)), loOf = (q) => mixc(q, q[0] > q[2] + 40 ? [58, 32, 8] : [14, 14, 20], lum(q) < 0.25 ? 0.6 : 0.78);
  // polished metal: a bright band and a dark one side by side, as round things mirror a room
  const shine = (g, col, y0, h) => { const q = g.createLinearGradient(0, y0, 0, y0 + h), hi = hiOf(col), lo = loOf(col); for (const [t, v, k] of [[0, lo, 0.75], [0.14, col, 1], [0.27, hi, 1], [0.38, col, 1], [0.52, lo, 0.85], [0.6, lo, 0.6], [0.74, col, 1], [0.86, hi, 0.6], [1, lo, 0.7]]) q.addColorStop(t, css(k === 1 ? v : mixc(col, v, k))); return q; };
  const strip = (col, y0, h) => { C((g) => { g.fillStyle = shine(g, col, y0, h); g.fillRect(0, y0, 60, h); for (let i = 0; i < 26; i++) { const X = R() * 60, w = 0.4 + 2.4 * R(); g.fillStyle = css(i % 2 ? hiOf(col) : loOf(col), 0.1 + 0.16 * R()); g.beginPath(); g.moveTo(X, y0); g.lineTo(X + w, y0); g.lineTo(X + w + 1.4, y0 + h); g.lineTo(X + 1.4, y0 + h); g.fill(); } }); mark((g) => g.fillRect(0, y0, 60, h)); };
  strip(mc, 0, 6.02);
  // the second material: another metal, or a stone, pearl or bead
  const sc = has(f, 'bullet') ? [196, 118, 70] : has(f, 'gold2') ? GOLD : it.c[1] ? rgb(it.c[1]) : has(f, 'pearl') ? [236, 230, 220] : kindOf(f) === 'beads' ? [190, 192, 198] : [30, 27, 36], stone = !(has(f, 'bullet') || has(f, 'gold2') || METAL.includes(it.c[1]) || (!it.c[1] && kindOf(f) === 'beads'));
  if (stone) C((g) => { const q = g.createLinearGradient(0, 6, 0, 12); q.addColorStop(0, css(mixc(sc, BLACK, 0.3))); q.addColorStop(0.18, css(mixc(sc, WHITE, 0.25))); q.addColorStop(0.26, css(mixc(sc, WHITE, 0.95))); q.addColorStop(0.34, css(mixc(sc, WHITE, 0.2))); q.addColorStop(0.62, css(sc)); q.addColorStop(1, css(mixc(sc, BLACK, 0.45))); g.fillStyle = q; g.fillRect(0, 6, 60, 6); for (let i = 0; i < 9; i++) { g.fillStyle = css(BLACK, 0.16); g.fillRect(R() * 60, 6, 3 + 4 * R(), 6); } }); else strip(sc, 6, 6);
  // a fine chain: small links seen from the side
  strip(mc, 12, 3); C((g) => { for (let i = 0; i < 26; i++) { const X = (i / 26) * 60; g.strokeStyle = css(loOf(mc), 0.95); g.lineWidth = 0.6; g.beginPath(); g.moveTo(X, 11.8); g.quadraticCurveTo(X + 1.7, 13.5, X, 15.2); g.stroke(); g.strokeStyle = css(hiOf(mc), 0.8); g.lineWidth = 0.35; g.beginPath(); g.moveTo(X + 1, 12); g.quadraticCurveTo(X + 2.3, 13.5, X + 1, 15); g.stroke(); } });
  // links with air between them
  {
    const kind = kindOf(f), hi = css(hiOf(mc)), lo = css(loOf(mc)), md = css(mc), y = 20;
    const ring = (g, X, rx, ry, w, rot = 0, Y = y) => { for (const [cc, k, d] of [[lo, 1, 0], [md, 0.72, -0.1], [hi, 0.26, -0.3]]) { g.strokeStyle = cc; g.lineWidth = w * k; g.beginPath(); g.ellipse(X, Y + d, rx, ry, rot, 0, TAU); g.stroke(); } };
    const bead = (g, X, q, Y = y, col = mc) => { const v = g.createRadialGradient(X - q * 0.35, Y - q * 0.4, q * 0.05, X, Y, q); v.addColorStop(0, css(hiOf(col))); v.addColorStop(0.5, css(col)); v.addColorStop(1, css(loOf(col))); g.fillStyle = v; g.beginPath(); g.arc(X, Y, q, 0, TAU); g.fill(); };
    const bar = (g, X, w, h) => { g.fillStyle = lo; g.fillRect(X - w, y - h, w * 2, h * 2); g.fillStyle = md; g.fillRect(X - w, y - h * 0.6, w * 2, h * 1.1); g.fillStyle = hi; g.fillRect(X - w, y - h * 0.5, w * 2, h * 0.35); };
    const spk = (g, X, d, l = 3.6, w = 1.2) => { g.fillStyle = md; g.beginPath(); g.moveTo(X - w, y); g.lineTo(X + w, y); g.lineTo(X + 0.4, y + d * l); g.fill(); g.fillStyle = hi; g.beginPath(); g.moveTo(X - w, y); g.lineTo(X - w * 0.2, y); g.lineTo(X + 0.4, y + d * l); g.fill(); };
    C((g) => {
      if (kind === 'rope' || kind === 'braid' || kind === 'box') { const h = kind === 'box' ? 1.5 : 2.4, q = kind === 'braid' ? main : mc; g.fillStyle = css(loOf(q)); g.fillRect(0, y - h, 60, h * 2); for (let X = -4; X < 62; X += 2.4) { g.strokeStyle = css(mixc(q, hiOf(q), 0.3)); g.lineWidth = 1.2; g.beginPath(); g.moveTo(X, y + h); g.lineTo(X + 2.2, y - h); g.stroke(); } g.clearRect(0, 16, 60, 4 - h); g.clearRect(0, y + h, 60, 4 - h); }
      else if (kind === 'ball' || kind === 'beads') { const n = kind === 'ball' ? 14 : 12; for (let i = 0; i < n; i++) bead(g, ((i + 0.5) / n) * 60, 60 / n / 2 * 1.02, y, kind === 'beads' && i === 5 ? sc : mc); }
      else if (kind === 'curb' || kind === 'fang') { for (let i = -1; i < 9; i++) { ring(g, i * 7.5 + 3.75, 4.6, 2.6, 2.1, -0.35); if (kind === 'fang') spk(g, i * 7.5 + 3.75, 1, 3.9, 1); } }
      else if (kind === 'rings') for (let i = 0; i < 6; i++) ring(g, i * 10 + 5, 5.4, 3, 1.7);
      else if (kind === 'bike') for (let i = 0; i < 8; i++) { g.save(); bar(g, i * 7.5 + 3.75, 3.4, i % 2 ? 1.9 : 2.8); g.fillStyle = lo; for (const k of [-2, 2]) { g.beginPath(); g.arc(i * 7.5 + 3.75 + k, y, 0.7, 0, TAU); g.fill(); } g.restore(); }
      else if (kind === 'bone') for (let i = 0; i < 3; i++) { const X = i * 20 + 10; ring(g, X - 10, 3, 1.6, 1.2); bar(g, X, 6, 0.9); for (const k of [-6, 6]) for (const e of [-1.1, 1.1]) bead(g, X + k, 1.4, y + e); }
      else if (kind === 'nug') for (let i = 0; i < 7; i++) { if (i % 3 === 2) bead(g, i * 8.57 + 4.3, 3); else bar(g, i * 8.57 + 4.3, 3.6, 2.6); }
      else { const n = kind === 'square' ? 4 : 5; for (let i = 0; i < n; i++) { const X = ((i + 0.5) / n) * 60, w = 60 / n; bar(g, X + w / 2, w * 0.24, 0.8); if (!i) bar(g, 0, w * 0.24, 0.8); ring(g, X, w * 0.36, kind === 'square' ? 1.9 : 2.4, 1.7); if (kind === 'spikel') { bead(g, X, 1.7); spk(g, X, 1); } if (kind === 'barbed') for (const k of [-1, 1]) for (const e of [-1, 1]) { g.strokeStyle = md; g.lineWidth = 0.8; g.beginPath(); g.moveTo(X, y); g.lineTo(X + k * 2.6, y + e * 3.4); g.stroke(); } } }
    });
    mark((g) => g.fillRect(0, 15.4, 60, 9.2));
  }
  // plain leather for straps and cords
  const lea = leather ? main : has(f, 'beads') ? main : [30, 28, 31];
  C((g) => { g.fillStyle = css(lea); g.fillRect(0, 39.2, 60, 2.7); if (has(f, 'beads') || kindOf(f) === 'braid') { const q = g.createLinearGradient(0, 39.6, 0, 41.5); q.addColorStop(0, css(hiOf(lea), 0.75)); q.addColorStop(0.45, css(lea, 0)); q.addColorStop(1, css(BLACK, 0.5)); g.fillStyle = q; g.fillRect(0, 39.2, 60, 2.7); } });
  // the band
  if (leather) {
    const n = id === 'belt' ? 54 : id === 'cuff' ? 13 : 24, k = 60 / n, rows = has(f, 'pyr3') || has(f, 'round3') || has(f, 'spike3') || has(f, 'stud2') ? [27.8, 32, 36.2] : has(f, 'pyr2') ? [29.4, 34.6] : [32];
    if (has(f, 'lace')) { C((g) => { g.strokeStyle = css(main); g.fillStyle = css(main); g.fillRect(0, 25, 60, 1.6); g.fillRect(0, 36.4, 60, 1.2); g.lineWidth = 0.55; for (let i = 0; i < 20; i++) { const X = i * 3 + 1.5; g.beginPath(); g.arc(X, 38, 1.4, 0, Math.PI); g.fill(); for (let a = 0; a < 6; a++) { g.beginPath(); g.ellipse(X + Math.cos(a * 1.047) * 1, 31.5 + Math.sin(a * 1.047) * 2.4, 0.9, 1.9, a * 1.047, 0, TAU); g.stroke(); } g.beginPath(); g.moveTo(X - 1.5, 26); g.lineTo(X + 1.5, 36.5); g.moveTo(X + 1.5, 26); g.lineTo(X - 1.5, 36.5); g.stroke(); } }); }
    else {
      C((g) => { g.fillStyle = css(main); g.fillRect(0, 24.8, 60, 14.4); if (has(f, 'velvet')) { const q = g.createLinearGradient(0, 25, 0, 39); q.addColorStop(0, css(WHITE, 0.16)); q.addColorStop(0.4, css(WHITE, 0.02)); q.addColorStop(1, css(BLACK, 0.3)); g.fillStyle = q; g.fillRect(0, 25, 60, 14); } });
      if (!has(f, 'velvet')) { M((g) => { g.fillStyle = 'rgba(172,90,0,.8)'; g.fillRect(0, 25.2, 60, 1); g.fillRect(0, 37.8, 60, 1); }); T.stitch([[0, 26.9], [60, 26.9]], mixc(main, x.dark ? WHITE : BLACK, 0.3), [[0, 0], [0, 10.2]], [k * 0.28, k * 0.16], 0.4); }
      if (id === 'belt' && !/pyr|stud|round|bullet|rings|star|grommet|cone|spike/.test(f)) C((g) => { g.fillStyle = css(BLACK, 0.75); for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(2 + i * 1.4, 32, 0.24, 0.8, 0, 0, TAU); g.fill(); } });
    }
    if (x.flat) {
      const met = (fn) => { C((g) => fn(g, 0)); mark((g) => fn(g, 1)); }, dome = (g, m, X, Y, rx, ry, col = mc) => { if (!m) { const v = g.createRadialGradient(-0.35, -0.4, 0.05, 0, 0, 1); v.addColorStop(0, css(hiOf(col))); v.addColorStop(0.5, css(col)); v.addColorStop(1, css(loOf(col))); g.fillStyle = v; } g.save(); g.translate(X, Y); g.scale(rx, ry); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };
      met((g, m) => {
        if (/stud2?\b|pyr/.test(f)) for (const y of rows) for (let i = 0; i < n; i++) { const X = (i + 0.5) * k, h = rows.length > 1 ? 1.9 : 3, w = k * 0.42; if (m) g.fillRect(X - w, y - h, w * 2, h * 2); else for (const [a, b, d, e, cc] of [[-1, -1, 1, -1, hiOf(mc)], [1, -1, 1, 1, loOf(mc)], [1, 1, -1, 1, loOf(mc)], [-1, 1, -1, -1, mc]]) { g.fillStyle = css(cc); g.beginPath(); g.moveTo(X + a * w, y + b * h); g.lineTo(X + d * w, y + e * h); g.lineTo(X, y); g.fill(); } }
        else if (/round|spike|cone/.test(f)) for (const y of rows) for (let i = 0; i < n; i++) dome(g, m, (i + 0.5) * k, y, k * 0.4, rows.length > 1 ? 1.8 : 2.6);
        if (has(f, 'grommet')) for (const y of [29, 35]) for (let i = 0; i < n * 0.7; i++) { dome(g, m, (i + 0.5) * k / 0.7, y, k * 0.5, 2.2); if (!m) { g.fillStyle = css(BLACK); g.beginPath(); g.ellipse((i + 0.5) * k / 0.7, y, k * 0.24, 1.05, 0, 0, TAU); g.fill(); } }
        if (has(f, 'bullet')) for (let i = 0; i < 48; i++) { const X = (i + 0.5) * 1.25; if (!m) { const q = g.createLinearGradient(X - 0.5, 0, X + 0.5, 0); q.addColorStop(0, css(loOf(mc))); q.addColorStop(0.35, css(hiOf(mc))); q.addColorStop(1, css(loOf(mc))); g.fillStyle = q; } g.fillRect(X - 0.5, 27.5, 1, 11.2); if (!m) g.fillStyle = css(sc); g.beginPath(); g.moveTo(X - 0.5, 28); g.lineTo(X, 24.8); g.lineTo(X + 0.5, 28); g.fill(); }
        if (has(f, 'chain') || has(f, 'rings')) for (const y of id === 'cuff' && has(f, 'wide') ? [28, 32, 36] : [32]) for (let i = 0; i < n * 0.8; i++) { const w = k / 0.8; if (!m) g.strokeStyle = css(i % 2 ? hiOf(mc) : mc); g.lineWidth = 0.7; g.beginPath(); g.ellipse((i + 0.5) * w, y, w * 0.55, has(f, 'rings') ? 5 : 1.6, 0, 0, TAU); g.stroke(); }
        if (has(f, 'star')) for (let i = 0; i < n * 0.4; i++) { if (!m) g.fillStyle = css(i % 2 ? mc : hiOf(mc)); g.save(); g.translate((i + 0.5) * k / 0.4, 32); g.scale(k * 0.95, 4.4); poly(g, starPts(5, 1, 0.42)); g.fill(); g.restore(); }
        if (has(f, 'razor')) for (let i = 0; i < n * 0.45; i++) { if (!m) g.fillStyle = css(mc); const X = (i + 0.5) * k / 0.45; g.fillRect(X - k * 0.55, 27.6, k * 1.1, 8.8); if (!m) { g.fillStyle = css(BLACK); g.fillRect(X - k * 0.08, 29.4, k * 0.16, 5.2); } }
        if (has(f, 'ring') && id === 'choker') { if (!m) g.strokeStyle = css(mc); g.lineWidth = 0.7; g.beginPath(); g.ellipse(30, 33, 2.2, 4.8, 0, 0, TAU); g.stroke(); }
      });
    }
  }
  // pendants: cut out, or a whole face for the solid ones
  const cell = (i, fn) => sh.on(sh.C, { R: [into[0] + into[2] * i * 0.25, into[1] + into[3] * 0.7, into[2] * 0.25, into[3] * 0.3], W: 1, H: 1 }, (g) => { g.translate(0.5, 0.5); g.scale(0.47, 0.47); fn(g); }), cellM = (i, w = 1, h = 1) => mark((g) => g.fillRect(i * 15 + 7.5 - 7.5 * w, 51 - 9 * h, 15 * w, 18 * h));
  const face = (g, col) => { const q = g.createLinearGradient(-0.7, -1, 0.6, 1); q.addColorStop(0, css(hiOf(col))); q.addColorStop(0.3, css(col)); q.addColorStop(0.52, css(mixc(col, loOf(col), 0.55))); q.addColorStop(0.66, css(mixc(col, hiOf(col), 0.45))); q.addColorStop(1, css(mixc(col, loOf(col), 0.7))); g.fillStyle = q; g.fillRect(-1.1, -1.1, 2.2, 2.2); };
  const trace = (g, P, k = 1) => { g.beginPath(); P.forEach(([X, Y], i) => (i ? g.lineTo(X * k, -Y * k) : g.moveTo(X * k, -Y * k))); g.closePath(); };
  const oldPic = (g, name, col, k = 1) => {
    // a flat casting: a dark rim round the shape, a bright side and a shaded one
    const n = Math.max(24, Math.round(sh.S * into[2] * 0.25)), A = mk(n, n), B = mk(n, n), a = A.getContext('2d'), b = B.getContext('2d'), rim = 0.05; for (const [q, cc, dd] of [[a, col, loOf(col)], [b, loOf(col), loOf(col)]]) { q.translate(n / 2, n / 2); q.scale(n * 0.47 / 1.02, n * 0.47 / 1.02); motif(q, name, 0, 0, 0.94 * k, cc, { ...x.k, r: rng(5), b: q === a ? mixc(col, loOf(col), 0.5) : cc, d: dd, l: q === a ? hiOf(col) : cc }); }
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = css(loOf(col)); b.fillRect(0, 0, n, n); const put = (I, dx, dy) => g.drawImage(I, -1.064 + dx, -1.064 + dy, 2.128, 2.128);
    for (let i = 0; i < 8; i++) put(B, Math.cos(i * 0.785) * rim, Math.sin(i * 0.785) * rim); put(A, 0, 0); g.globalCompositeOperation = 'source-atop'; const q = g.createLinearGradient(-0.8, -1, 0.7, 1); q.addColorStop(0, css(hiOf(col), 0.5)); q.addColorStop(0.45, css(col, 0)); q.addColorStop(1, css(loOf(col), 0.5)); g.fillStyle = q; g.fillRect(-1.1, -1.1, 2.2, 2.2);
  };
  const pend = (g, name, col) => {
    if (PICTURED.has(name)) { oldPic(g, name, col); return; }
    const O = OUT[name], hi = css(hiOf(col)), lo = css(loOf(col));
    if (name === 'pin') { for (const [cc, w] of [[lo, 0.16], [css(col), 0.1]]) { g.strokeStyle = cc; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0.05, 0.3, 0.85, 0, 0, TAU); g.stroke(); } g.fillStyle = css(col); g.fillRect(-0.32, -1, 0.64, 0.28); return; }
    if (name === 'cuffs') { for (const k of [-1, 1]) for (const [cc, w] of [[lo, 0.2], [css(col), 0.11]]) { g.strokeStyle = cc; g.lineWidth = w; g.beginPath(); g.arc(k * 0.42, 0.2 + 0.3 * k, 0.42, 0, TAU); g.stroke(); } g.fillStyle = css(col); g.fillRect(-0.2, -0.3, 0.4, 0.2); return; }
    if (name === 'ballp') { g.scale(0.62, 0.62); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.clip(); face(g, col); return; }
    if (!O) { face(g, col); return; }
    if (x.flat) { if (name === 'lock') for (const [cc, w] of [[lo, 0.26], [css(col), 0.16]]) { g.strokeStyle = cc; g.lineWidth = w; g.beginPath(); g.arc(0, -0.36, 0.42, Math.PI, TAU); g.lineTo(0.42, -0.2); g.moveTo(-0.42, -0.36); g.lineTo(-0.42, -0.2); g.stroke(); } trace(g, O); g.clip(); }
    const gem = name === 'stone'; face(g, gem ? mc : col); g.lineJoin = 'round'; trace(g, O); g.strokeStyle = lo; g.lineWidth = x.flat ? 0.12 : 0.05; g.stroke(); trace(g, O, 0.74); g.strokeStyle = lo; g.lineWidth = 0.035; if (!['key', 'razor', 'kunai', 'spear', 'heart', 'lock', 'tag'].includes(name)) g.stroke();
    if (gem) { trace(g, O, 0.8); const q = g.createRadialGradient(-0.2, -0.35, 0.04, 0, 0, 0.9), k = lum(col) < 0.12 ? [32, 29, 38] : col; q.addColorStop(0, css(mixc(k, WHITE, 0.92))); q.addColorStop(0.16, css(mixc(k, WHITE, 0.3))); q.addColorStop(0.55, css(k)); q.addColorStop(1, css(mixc(k, BLACK, 0.5))); g.fillStyle = q; g.fill(); }
    if (name === 'heart' && has(f, 'stones')) for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const X = -0.9 + i * 0.225 + (j % 2) * 0.11, Y = -0.9 + j * 0.225; g.fillStyle = css((i + j) % 3 ? [238, 238, 244] : [170, 172, 184]); g.beginPath(); g.arc(X, Y, 0.095, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X - 0.03, Y - 0.03, 0.035, 0, TAU); g.fill(); }
    else if (name === 'heart') { g.fillStyle = css(WHITE, 0.75); g.beginPath(); g.ellipse(-0.42, -0.45, 0.2, 0.12, -0.7, 0, TAU); g.fill(); }
    if (name === 'coin') { trace(g, O, 0.8); g.strokeStyle = lo; g.lineWidth = 0.05; g.stroke(); motif(g, ['cross', 'star', 'eye'][Math.floor(R() * 3)], 0, 0, 0.5, loOf(col), { ...x.k, b: col }); }
    if (name === 'tag') { g.strokeStyle = lo; g.lineWidth = 0.05; for (const [Y, w] of [[-0.35, 0.3], [-0.15, 0.34], [0.05, 0.26], [0.25, 0.32], [0.45, 0.18]]) { g.beginPath(); g.moveTo(-0.34, Y); g.lineTo(-0.34 + w * 2, Y); g.stroke(); } g.fillStyle = css(BLACK, 0.8); g.beginPath(); g.arc(0, -0.8, 0.08, 0, TAU); g.fill(); }
    if (name === 'lock') { g.fillStyle = lo; g.beginPath(); g.arc(0, 0.22, 0.13, 0, TAU); g.fill(); g.fillRect(-0.055, 0.22, 0.11, 0.38); }
    if (name === 'coffin') motif(g, 'cross', 0, 0, 0.5, loOf(col), { ...x.k, b: loOf(col) });
    if (name === 'razor') { g.fillStyle = lo; g.fillRect(-0.55, -0.06, 1.1, 0.12); for (const X of [-0.45, 0, 0.45]) { g.beginPath(); g.arc(X, 0, 0.11, 0, TAU); g.fill(); } }
    if (name === 'rose') { g.strokeStyle = lo; g.lineWidth = 0.07; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, 0.68 - i * 0.16, i * 1.3, i * 1.3 + 4.6); g.stroke(); } }
    if (name === 'cross' || name === 'fleur' || name === 'sword' || name === 'dagger') { g.fillStyle = css(sc[0] + sc[1] + sc[2] < 160 || !it.c[1] ? loOf(col) : sc); g.beginPath(); g.arc(0, name === 'cross' ? -0.3 : name === 'fleur' ? -0.34 : -0.55, 0.09, 0, TAU); g.fill(); g.strokeStyle = hi; g.lineWidth = 0.04; g.beginPath(); g.moveTo(-0.03, -0.9); g.lineTo(-0.03, 0.85); g.stroke(); }
  };
  if (id === 'ring') {
    if (has(f, 'spider')) { cell(0, (g) => oldPic(g, 'spider', mc)); }
    else if (has(f, 'skulls')) cell(0, (g) => oldPic(g, 'skull', mc));
    else cell(0, (g) => { face(g, mc); g.fillStyle = css(loOf(mc)); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 0.34, -0.08, 0.2, 0.22, s * 0.3, 0, TAU); g.fill(); } g.beginPath(); g.moveTo(0, 0.12); g.lineTo(0.09, 0.34); g.lineTo(-0.09, 0.34); g.fill(); g.lineWidth = 0.05; g.strokeStyle = css(loOf(mc)); g.beginPath(); g.moveTo(-0.34, 0.58); g.lineTo(0.34, 0.58); for (let i = -3; i <= 3; i++) { g.moveTo(i * 0.1, 0.46); g.lineTo(i * 0.1, 0.72); } g.stroke(); });
    cellM(0);
  } else G.slice(0, 3).forEach(([m, col], i) => { cell(i, (g) => pend(g, m, rgb(col))); cellM(i); if (m === 'stone') M((g) => { g.fillStyle = 'rgba(128,0,0,1)'; g.beginPath(); g.ellipse(i * 15 + 7.5, 51, 3.7, 6.1, 0, 0, TAU); g.fill(); }); });
  if (id === 'belt') buckleOn(x, r, G, mc);
  else if (id === 'ear' && x.flat) { cell(3, (g) => { for (const [cc, w] of [[loOf(mc), 0.2], [mc, 0.13], [hiOf(mc), 0.05]]) { g.strokeStyle = css(cc); g.lineWidth = has(f, 'thick') ? w * 1.5 : w; g.beginPath(); g.arc(0, 0, 0.88, 0, TAU); g.stroke(); } }); cellM(3); }
  else { cell(3, (g) => { face(g, mc); }); cellM(3); }
}
// a belt's buckle, in the last field of the picture (drawn for a square 30 wide round 45, 45)
function buckleOn(x, r, G, m) {
  const { sh, main, second } = x, T = tools(sh, r, main); let fancy = G[0] ? G[0][0] : x.f('web') ? 'web' : null, bw = 13.4;
  const at = (fn) => (g) => { g.save(); g.beginPath(); g.rect(45, 42, 15, 18); g.clip(); g.translate(52.5, 51); g.scale(0.5, 0.6); g.translate(-45, -45); fn(g); g.restore(); };
  T.C(at((g) => { const q = g.createLinearGradient(31, 31, 58, 59); q.addColorStop(0, '#f4f3f0'); q.addColorStop(0.4, css(m)); q.addColorStop(0.6, css(mixc(m, BLACK, 0.45))); q.addColorStop(1, css(mixc(m, WHITE, 0.5))); if (fancy && fancy !== 'text') { g.fillStyle = q; g.beginPath(); g.ellipse(45, 45, 14.4, 12.6, 0, 0, TAU); g.fill(); g.strokeStyle = css(mixc(m, BLACK, 0.6)); g.lineWidth = 0.7; g.beginPath(); g.ellipse(45, 45, 12.6, 10.8, 0, 0, TAU); g.stroke(); motif(g, fancy, 45, 45, 9.6, mixc(m, BLACK, 0.72), { ...x.k, d: m }); } else { g.strokeStyle = q; g.lineWidth = 3.6; g.beginPath(); g.roundRect(45 - bw, 33.6, bw * 2, 22.8, 4); g.stroke(); g.fillStyle = q; g.fillRect(43.6, 34, 2.4, 22); g.fillRect(34, 44, 22, 2.2); } }));
  T.M((g) => { g.fillStyle = 'rgba(128,0,255,1)'; g.fillRect(45, 42, 15, 18); }); void second; void main;
}

// ---------------------------------------------------------------- the pixel pass
function finish(x, F, o) {
  const { sh, S, c, main, fab } = x, D = sh.C.getImageData(0, 0, S, S), d = D.data, pr = sh.P.getImageData(0, 0, S, S).data, m = sh.M.getImageData(0, 0, S, S).data, nrm = o.normal ? new Uint8ClampedArray(S * S * 4) : null;
  const seed = hash(x.it.id) % 997, light = fab === 'denim' ? (main[2] > main[0] + 12 ? [186, 203, 219] : lum(main) < 0.25 ? [152, 152, 156] : mixc(main, WHITE, 0.72)) : mixc(main, WHITE, 0.62), fk = F.f;
  const sc = S / 512, big = S > 700; let metal = 0;
  if (nrm) for (let i = 0; i < nrm.length; i += 4) { nrm[i] = 128; nrm[i + 1] = 128; nrm[i + 2] = 255; nrm[i + 3] = 255; }
  for (const r of sh.regs) {
    const x0 = Math.floor(r.R[0] * S), y0 = Math.floor(r.R[1] * S), x1 = Math.min(S, Math.ceil((r.R[0] + r.R[2]) * S)), y1 = Math.min(S, Math.ceil((r.R[1] + r.R[3]) * S)), kx = r.W / (r.R[2] * S), ky = r.H / (r.R[3] * S);
    // folds of this region on a coarser grid
    const q = big ? 4 : 3, gw = Math.ceil((x1 - x0) / q) + 3, gh = Math.ceil((y1 - y0) / q) + 3, H = new Float32Array(gw * gh), W = new Float32Array(gw * gh);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const X = (i - 1) * q * kx, Y = (j - 1) * q * ky; foldAt(x, r, X, Y, fo, seed); H[j * gw + i] = fo[0] * fk; W[j * gw + i] = fo[1]; }
    for (let py = y0; py < y1; py++) {
      const gy = (py - y0) / q + 1, j0 = Math.floor(gy), fy = gy - j0;
      for (let px = x0; px < x1; px++) {
        const i = (py * S + px) * 4, a = d[i + 3]; if (a < 3 && !pr[i + 3]) continue;
        if (r.not && px >= r.not[0] * S && px < (r.not[0] + r.not[2]) * S && py >= r.not[1] * S && py < (r.not[1] + r.not[3]) * S) continue;
        // metal: no weave, no wear; its alpha tells the material (figure.js, materials.js)
        if (m[i + 2] > 127 && a > 2 && !(pr[i + 3] > 40)) {
          metal++; const iu = i - (py > y0 ? S * 4 : 0), id = i + (py < y1 - 1 ? S * 4 : 0), il = i - (px > x0 ? 4 : 0), ir = i + (px < x1 - 1 ? 4 : 0), my = (m[id] - m[iu]) / 255, L = 1 - my * 0.8 * sc;
          if (nrm) { nrm[i] = 128 - 120 * Math.max(-1, Math.min(1, ((m[ir] - m[il]) / 255) * 1.5)); nrm[i + 1] = 128 + 120 * Math.max(-1, Math.min(1, my * 1.5)); }
          d[i] *= L; d[i + 1] *= L; d[i + 2] *= L; d[i + 3] = a * 0.804; continue;
        }
        const gx = (px - x0) / q + 1, i0 = Math.floor(gx), fx = gx - i0, k = j0 * gw + i0;
        const h00 = H[k], h10 = H[k + 1], h01 = H[k + gw], h11 = H[k + gw + 1];
        const dFx = ((h10 - h00) * (1 - fy) + (h11 - h01) * fy) / (q * kx), dFy = ((h01 - h00) * (1 - fx) + (h11 - h10) * fx) / (q * ky), hF = h00 + (h10 - h00) * fx + (h01 - h00) * fy;
        const wF = W[k] + (W[k + 1] - W[k]) * fx + (W[k + gw] - W[k]) * fy;
        const il = i - (px > x0 ? 4 : 0), ir = i + (px < x1 - 1 ? 4 : 0), iu = i - (py > y0 ? S * 4 : 0), id = i + (py < y1 - 1 ? S * 4 : 0);
        const dMx = (m[ir] - m[il]) / 255, dMy = (m[id] - m[iu]) / 255, mh = (m[i] - 128) / 128, mw = m[i + 1] / 255;
        const X = (px - x0) * kx, Y = (py - y0) * ky, h1 = NT[((py * 7 + 13) & 255) << 8 | ((px * 3 + 5) & 255)], h2 = NT[((py + 91) & 255) << 8 | ((px + 37) & 255)];
        let R = d[i], G = d[i + 1], B = d[i + 2];
        // the print, cracked by age, under the light of the cloth
        const pa = pr[i + 3]; if (pa > 2) { const cr = sstep(0.2, 0.42, vn(X * 1.9 + seed, Y * 1.9)) * (0.55 + 0.45 * sstep(0.1, 0.35, h1)), al = (pa / 255) * lerp(0.35, 1, cr); R += (pr[i] - R) * al; G += (pr[i + 1] - G) * al; B += (pr[i + 2] - B) * al; }
        // wash and wear
        let w = 0;
        if (x.wash) { w = clamp01(x.wash * (wF * 0.9 + 0.55 * (fbm(X * 0.16 + seed, Y * 0.13) - 0.42)) + (fab === 'denim' ? 0.5 : 0.35) * mw * (0.35 + 0.8 * vn(X * 1.4, Y * 1.1)) + (fab === 'denim' ? 0.09 * Math.max(0, hF) : 0)); }
        else w = mw * 0.1;
        if (w > 0) { R += (light[0] - R) * w; G += (light[1] - G) * w; B += (light[2] - B) * w; }
        // light on folds and on what is sewn on, then the weave
        let L = 1 + dFy * 0.4 - Math.abs(dFx) * 0.09 + hF * 0.1 - dMy * 0.62 * sc - Math.abs(dMx) * 0.1 + mh * 0.05 + fo2(r, X, Y, c), hi = 0;
        if (nrm) { const nx = -dFx * 0.42 - dMx * 1.5, ny = dFy * 0.42 + dMy * 1.5; nrm[i] = 128 + 127 * Math.max(-1, Math.min(1, nx)); nrm[i + 1] = 128 + 127 * Math.max(-1, Math.min(1, ny)); }
        switch (fab) {
          case 'denim': { const slub = NT[(((py >> 3) * 5 + 3) & 255) << 8 | (px & 255)]; L += (((px + py) % 3) - 1) * 0.045 + (slub - 0.5) * 0.15 + (h1 - 0.5) * 0.1; break; }
          case 'knit': { const v = ((Y * (big ? 2.6 : 1.7)) % 1 + 1) % 1, u = ((X * (big ? 2.6 : 1.7)) % 1 + 1) % 1; L += 0.13 * (Math.abs(u - 0.5) * 2 - v > 0 ? -1 : 0.6) + (h1 - 0.5) * 0.1; break; }
          case 'cord': { const u = ((X * 1.9) % 1 + 1) % 1; L += u < 0.28 ? -0.3 : 0.1; L += (h1 - 0.5) * 0.08; break; }
          case 'leather': hi = Math.max(0, hF - 0.25) * 0.5 + Math.max(0, dFy) * 0.35; L += (vn(X * 3.1, Y * 3.1) - 0.5) * 0.1 - 0.05; break;
          case 'nylon': hi = Math.pow(Math.max(0, hF * 0.7 + dFy * 0.6), 2) * 0.55; L += (h1 - 0.5) * 0.03; break;
          case 'satin': hi = Math.pow(Math.max(0, hF * 0.8 + 0.1), 2) * 0.42; L += dFy * 0.2; break;
          case 'velour': hi = Math.max(0, -hF) * 0.1; L += (fbm(X * 0.5, Y * 0.5) - 0.5) * 0.3 + (h1 - 0.5) * 0.08; break;
          case 'waffle': { const u = ((X * 1.25) % 1 + 1) % 1, v = ((Y * 1.25) % 1 + 1) % 1; L += u < 0.3 || v < 0.3 ? 0.06 : -0.13; break; }
          case 'fur': L += (vn(X * 3.4 + 2 * vn(X * 0.6, Y * 0.6), Y * 0.9) - 0.5) * 0.75 + (h1 - 0.5) * 0.15; break;
          case 'canvas': L += ((px % 2) ^ (py % 2) ? 0.03 : -0.03) + (h1 - 0.5) * 0.09; break;
          case 'wool': L += (h1 - 0.5) * 0.12 + ((px + (py >> 1)) % 4 === 0 ? -0.05 : 0.01); break;
          case 'fleece': L += (h1 - 0.5) * 0.11 + (vn(X * 1.6, Y * 1.6) - 0.5) * 0.07; break;
          default: L += (h1 - 0.5) * 0.06 + (h2 - 0.5) * 0.04;
        }
        if (x.furry && px >= x.furry[0] && px < x.furry[0] + x.furry[2] && py >= x.furry[1] && py < x.furry[1] + x.furry[3]) L += (vn(X * 3.6 + 3 * vn(X * 0.5, Y * 0.5), Y * 1.1) - 0.5) * 0.85;
        L += (fbm(X * 0.07 + 9, Y * 0.07 + seed) - 0.5) * 0.12;
        if (L < 0.12) L = 0.12;
        d[i] = R * L + 255 * hi * 0.55; d[i + 1] = G * L + 255 * hi * 0.56; d[i + 2] = B * L + 255 * hi * 0.6;
        if (a > 2 && a < 250) d[i + 3] = a;
      }
    }
  }
  const gloss = F.g;
  return { S, data: d, nrm, gloss, metal: metal > 40 };
}
// soft shadow built into the cloth: under the arms, at the crotch, below collars, at hems
function fo2(r, X, Y, c) {
  if (r.k === 't') { const s = Math.min(Math.abs(X - 25), Math.abs(X - 75)) / 9, y = r.yT - Y / 100; return -0.2 * Math.exp(-s * s) * sstep(1.16, 1.3, y) - 0.12 * sstep(1.4, 1.46, y) - (c.band ? 0.12 * Math.exp(-(((y - c.hem - c.band - 0.012) / 0.014) ** 2)) : 0); }
  if (r.k === 'l') { const e = Math.min(X, 62 - X) / 7, y = r.yT - Y / 100; return -0.22 * Math.exp(-e * e) * sstep(0.3, 0.72, y) - 0.1 * sstep(0.1, 0.0, y - c.hem); }
  if (r.k === 's') { const y = r.yT - Y / 100; return -0.1 * sstep(0.05, 0.0, Math.abs(y - c.sl - (c.cuff || 0)) ); }
  return 0;
}
const fo = [0, 0];
// how the cloth lies at a point (cm) of a region: height of the folds, and how worn it is
function foldAt(x, r, X, Y, out, seed) {
  if (r.k === 'j') { out[0] = Y > 25 && Y < 42 ? 0.3 * wob(X * 0.3, Y * 0.25, 2) : 0; out[1] = 0.2; return; }
  const c = x.c, y = (r.yT ?? 0) - Y / 100; let h = 0, w = 0.25;
  if (r.k === 't') {
    const a = (X / 100 - 0.5) * TAU, sd = Math.abs(a), loose = clamp01((c.wa || 0.01) / 0.035);
    // pulls from the armpits, soft drapes below, a roll above a band
    const arm = Math.exp(-(((sd - 1.25) / 0.5) ** 2)) * sstep(1.02, 1.24, y) * sstep(1.42, 1.3, y);
    h = arm * 0.8 * crease(y - sd * 0.09, a * 0.6, 52, 1 + (a > 0 ? 3 : 0)) + loose * sstep(1.32, 1.1, y) * (0.5 * wob(a * 2.6, y * 11, 1) + 0.4 * crease(y * 0.5 + a * 0.03, a * 2, 36, 7 + (seed % 3))) + (c.blouse ? 0.8 * crease(y, a * 1.5, 46, 2) * sstep(c.hem + 0.24, c.hem + 0.09, y) * sstep(c.hem + c.band - 0.004, c.hem + c.band + 0.02, y) : 0) + 0.18 * wob(a * 4 + seed, y * 16, 5);
    if (c.puff) h = Math.pow(Math.abs(Math.sin((y - c.hem) * 41)), 0.55) * 1.7 - 0.8 + 0.35 * wob(a * 9, y * 40, 2);
    w = 0.3 + 0.25 * sstep(1.3, 1.44, y) + 0.2 * Math.exp(-(((y - 1.25) / 0.09) ** 2));
  } else if (r.k === 's') {
    const a = (X / 46 - 0.5) * TAU, loose = clamp01((c.sf || 0) / 0.022), end = (c.sl || 0.85) + (c.cuff || 0);
    h = loose * (0.95 * sstep(1.06, 0.92, y) * sstep(end - 0.004, end + 0.02, y) * crease(y, a, 96, 1) + 0.85 * Math.exp(-(((y - 1.1) / 0.09) ** 2)) * crease(y, a, 78, 4) + 0.45 * sstep(1.14, 1.3, y) * crease(y, a * 0.8, 44, 6)) + 0.2 * wob(a * 3 + seed, y * 22, 2);
    if (c.puff) h = Math.pow(Math.abs(Math.sin((y - c.sl) * 44)), 0.55) * 1.6 - 0.8 + 0.35 * wob(a * 6, y * 40, 2);
    w = 0.25 + 0.3 * Math.exp(-(((y - 1.1) / 0.08) ** 2));
  } else if (r.k === 'l') {
    const t = r.sd < 0 ? 1 - X / 62 : X / 62, a = t * TAU, fr = Math.max(0, Math.sin(a)), bk = Math.max(0, -Math.sin(a)), s = c.stack;
    h = 1.05 * s * sstep(0.34, 0.08, y) * crease(y, a, 82, r.sd + 2) + (0.35 + 0.6 * s) * Math.exp(-(((y - 0.45) / 0.1) ** 2)) * crease(y, a, 58, r.sd + 5) + 0.3 * wob(y * 13, a * 1.4 + r.sd, 3);
    // whiskers fanning out from the crotch, creases under the seat
    h += 0.8 * sstep(0.68, 0.8, y) * sstep(0.98, 0.9, y) * fr * crease(y + (t - 0.12) * 0.28, 0.4 * a, 64, 8 + r.sd) + 0.8 * Math.exp(-(((y - 0.77) / 0.05) ** 2)) * bk * crease(y - (t - 0.75) * 0.1, 0.3 * a, 70, 3 + r.sd);
    w = 0.12 + 0.95 * fr * fr * Math.exp(-(((y - 0.66) / 0.13) ** 2)) + 0.8 * fr * Math.exp(-(((y - 0.47) / 0.055) ** 2)) + 0.75 * bk * Math.exp(-(((y - 0.86) / 0.075) ** 2)) + 0.3 * Math.exp(-(((t - 0.5) / 0.03) ** 2)) + (x.f('fade') ? 0.6 * fr : 0);
  } else if (r.k === 'k') {
    const a = (X / r.W - 0.5) * TAU, n = c.folds || 6; if (c.folds < 14 || !c.folds) h = 0.9 * sstep(0.95, 0.75, y) * Math.sin(a * n + 0.6 * Math.sin(a * 2 + y * 6)) + 0.3 * wob(a * 4, y * 9, 4) + 0.3 * crease(y * 0.4, a * 2, 30, 3);
    w = 0.3 + 0.5 * Math.max(0, Math.cos(a)) * Math.exp(-(((y - 0.8) / 0.1) ** 2));
  } else if (r.k === 'c') { h = 0.45 * wob(X * 0.13, Y * 0.17, 2); w = 0.35; } else if (r.k === 'h') { h = (0.25 + 0.6 * sstep(0.5, 1, Y / r.H)) * crease(Y * 0.01 + 0.2, (X / 34) * TAU * 0.6, 60, 3); } else if (r.k === 'u') { h = 0.3 * wob(X * 0.6, Y * 0.5, 3) + 0.7 * Math.exp(-(((X - 21) / 1.6) ** 2)) * crease(X * 0.02, Y * 0.2, 110, 2); w = 0.2; } else { h = 0.25 * wob(X * 0.25, Y * 0.25, 2); w = 0.3; }
  out[0] = h; out[1] = w;
}
export { letter, motif, Sheet, tools };
export const COLS = { WHITE, BLACK };
void clamp01;
