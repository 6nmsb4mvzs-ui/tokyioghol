// Weathering toolkit for the procedural texture painter.
// Everything here works on the 512px albedo/gloss canvases of a Painter and is
// tileable: the noise fields are periodic, so a layer can repeat across a facade
// without seams. The look aims at the photo-sourced wall sheets of early-2000s city
// games: rendered walls with water stains, rising damp, peeling paint, patched
// plaster, hairline cracks, rust bleeding from fixings and grimy tile grout.
import * as THREE from 'three';
import { hashF } from '../core/rng.js';

export const S = 512;
const M = S - 1;

// ------------------------------------------------------------------ periodic noise
function addOctave(out, cx, cy, seed, amp) {
  const lat = new Float32Array(cx * cy);
  for (let i = 0; i < lat.length; i++) lat[i] = hashF(i, seed, cx * 131 + cy);
  const ix0 = new Int32Array(S), ix1 = new Int32Array(S), wx = new Float32Array(S);
  for (let x = 0; x < S; x++) {
    const f = (x * cx) / S, i = Math.floor(f), t = f - i;
    ix0[x] = i % cx; ix1[x] = (i + 1) % cx; wx[x] = t * t * (3 - 2 * t);
  }
  for (let y = 0; y < S; y++) {
    const f = (y * cy) / S, j = Math.floor(f), t = f - j, wy = t * t * (3 - 2 * t);
    const r0 = (j % cy) * cx, r1 = ((j + 1) % cy) * cx;
    const o = y * S;
    for (let x = 0; x < S; x++) {
      const a = lat[r0 + ix0[x]], b = lat[r0 + ix1[x]], c = lat[r1 + ix0[x]], d = lat[r1 + ix1[x]];
      const top = a + (b - a) * wx[x], bot = c + (d - c) * wx[x];
      out[o + x] += (top + (bot - top) * wy) * amp;
    }
  }
}

function fbmField(cx, cy, oct, seed, gain = 0.5) {
  const out = new Float32Array(S * S);
  let amp = 1;
  for (let o = 0; o < oct; o++) {
    addOctave(out, Math.min(S, cx << o), Math.min(S, cy << o), seed + o * 7, amp);
    amp *= gain;
  }
  // normalise to mean 0.5, +-2.8 sigma -> 0..1 so thresholds mean the same in every field
  let m = 0;
  for (let i = 0; i < out.length; i++) m += out[i];
  m /= out.length;
  let v = 0;
  for (let i = 0; i < out.length; i++) v += (out[i] - m) * (out[i] - m);
  const sd = Math.sqrt(v / out.length) || 1;
  for (let i = 0; i < out.length; i++) {
    const t = 0.5 + ((out[i] - m) / sd) * 0.18;
    out[i] = t < 0 ? 0 : t > 1 ? 1 : t;
  }
  return out;
}

let FIELDS = null;
export function fields() {
  if (!FIELDS) {
    FIELDS = {
      lo: fbmField(3, 3, 6, 11),       // large stains
      mid: fbmField(10, 10, 5, 23),    // blotches, peel shapes
      hi: fbmField(64, 64, 3, 37),     // fine grain
      streak: fbmField(28, 2, 5, 51),  // vertical rain streaks
      wood: fbmField(3, 40, 4, 67, 0.55), // horizontal grain
    };
  }
  return FIELDS;
}

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function px(p, fn, withGloss = false) {
  const img = p.a.getImageData(0, 0, S, S);
  const gi = withGloss ? p.g.getImageData(0, 0, S, S) : null;
  fn(img.data, gi ? gi.data : null);
  p.a.putImageData(img, 0, 0);
  if (gi) p.g.putImageData(gi, 0, 0);
}
export const hexRGB = (h) => {
  if (h[0] === '#') { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  const m = h.match(/[\d.]+/g).map(Number);
  return [m[0], m[1], m[2]];
};
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

// ------------------------------------------------------------------ whole-layer pass
// o.mottle   low frequency tone variation
// o.grain    fine grain, o.speck per-pixel speckle (sprayed render, concrete pores)
// o.dirt     grime blotches tinted by o.tint
// o.streak   vertical rain streaks
// o.damp     { h: px from the bottom, k } rising damp with a tide line (layers whose
//            bottom edge sits on the ground)
// o.top      { h, k } dirt washing down from the top edge (parapets, ledges)
// o.moss     green tint in the dampest dirt
// o.protect  keep glossy pixels (glass) mostly clean
export function weather(p, o = {}) {
  const F = fields(), r = p.rng;
  const oa = r.int(0, M), ob = r.int(0, M), oc = r.int(0, M), od = r.int(0, M), oe = r.int(0, M), of = r.int(0, M);
  const tint = o.tint || [0.8, 0.76, 0.68];
  const mot = o.mottle ?? 0.12, grn = o.grain ?? 0.08, spk = o.speck ?? 0;
  const drt = o.dirt ?? 0.25, str = o.streak ?? 0.2, moss = o.moss ?? 0;
  const dmp = o.damp, top = o.top;
  const prot = o.protect !== false;
  const seed = r.int(1, 1e6);
  px(p, (d, G) => {
    for (let y = 0; y < S; y++) {
      const ya = ((y + ob) & M) * S, yc = ((y + od) & M) * S, ye = ((y + of) & M) * S;
      const yb = S - 1 - y;
      for (let x = 0; x < S; x++) {
        const i = (y * S + x) * 4;
        const lo = F.lo[ya + ((x + oa) & M)];
        const mid = F.mid[yc + ((x + oc) & M)];
        const hi = F.hi[ye + ((x + oe) & M)];
        const st = F.streak[ya + ((x + oc) & M)];
        let k = 1;
        if (prot && G) k = 1 - (G[i] / 255) * 0.82;
        let m = 1 + ((lo - 0.5) * mot * 2 + (hi - 0.5) * grn * 2) * k;
        if (spk) m += (hashF(x, y, seed) - 0.5) * spk * k;
        let dirt = sm(0.48, 0.85, mid * 0.6 + lo * 0.4) * drt + sm(0.52, 0.9, st) * str;
        let mz = 0;
        if (dmp) {
          const edge = dmp.h * (0.65 + 0.7 * mid);
          if (yb < edge) {
            const t = yb / edge;
            dirt += dmp.k * (0.55 + 0.45 * (1 - t)) + (t > 0.86 ? dmp.k * 0.5 : 0);
            mz = moss * (1 - t) * sm(0.4, 0.7, mid);
          }
        }
        if (top && y < top.h * (0.5 + mid)) dirt += top.k * (1 - y / (top.h * (0.5 + mid))) * sm(0.35, 0.75, st);
        dirt = Math.min(1, dirt * k);
        const r0 = d[i] * m, g0 = d[i + 1] * m, b0 = d[i + 2] * m;
        let rr = r0 * (1 - dirt * (1 - tint[0])), gg = g0 * (1 - dirt * (1 - tint[1])), bb = b0 * (1 - dirt * (1 - tint[2]));
        if (mz > 0) { rr *= 1 - mz * 0.45; gg *= 1 - mz * 0.18; bb *= 1 - mz * 0.5; }
        d[i] = rr > 255 ? 255 : rr; d[i + 1] = gg > 255 ? 255 : gg; d[i + 2] = bb > 255 ? 255 : bb;
        if (G) G[i] = G[i + 1] = G[i + 2] = G[i] * (1 - dirt * 0.45);
      }
    }
  }, true);
}

// ------------------------------------------------------------------ local effects
// Dark streaks running down from a ledge, sill or fixing.
export function drips(p, x, y, w, len, a = 0.18, col = [40, 34, 28]) {
  const r = p.rng, ctx = p.a;
  const n = Math.max(2, Math.round(w / 4));
  for (let k = 0; k < n; k++) {
    const xx = x + r.next() * w, ww = r.range(1, 3.5), ll = len * r.range(0.25, 1);
    const g = ctx.createLinearGradient(0, y, 0, y + ll);
    const aa = a * r.range(0.4, 1);
    g.addColorStop(0, rgba(col, aa));
    g.addColorStop(0.6, rgba(col, aa * 0.5));
    g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g;
    ctx.fillRect(xx, y, ww, ll);
  }
  // a soft wash behind the individual runs
  const g = ctx.createLinearGradient(0, y, 0, y + len * 0.6);
  g.addColorStop(0, rgba(col, a * 0.5)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.fillRect(x, y, w, len * 0.6);
}
export function rust(p, x, y, len, w = 4, a = 0.35) {
  drips(p, x - w / 2, y, w, len, a, [118, 58, 24]);
  p.a.fillStyle = rgba([92, 44, 18], 0.7);
  p.a.fillRect(x - 1.5, y - 1.5, 3, 3);
}

// Hairline cracks: a wandering line with a dark core and a light lip.
export function cracks(p, n, o = {}) {
  const r = p.rng, ctx = p.a;
  for (let i = 0; i < n; i++) {
    let x = o.x !== undefined ? o.x + r.range(-4, 4) : r.next() * S;
    let y = o.y !== undefined ? o.y + r.range(-4, 4) : r.next() * S;
    const ang0 = o.ang ?? (r.chance(0.6) ? Math.PI / 2 + r.range(-0.6, 0.6) : r.next() * Math.PI * 2);
    const segs = r.int(5, o.long ? 18 : 11);
    const pts = [[x, y]];
    let ang = ang0;
    for (let k = 0; k < segs; k++) {
      ang += r.range(-0.55, 0.55);
      const l = r.range(4, 12);
      x += Math.cos(ang) * l; y += Math.sin(ang) * l;
      pts.push([x, y]);
    }
    const draw = (dx, dy, col, w) => {
      ctx.strokeStyle = col; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(pts[0][0] + dx, pts[0][1] + dy);
      for (const q of pts) ctx.lineTo(q[0] + dx, q[1] + dy);
      ctx.stroke();
    };
    draw(1, 1, 'rgba(255,255,255,0.12)', 1);
    draw(0, 0, `rgba(30,26,22,${o.a ?? 0.45})`, r.range(0.8, 1.4));
    // branch
    if (r.chance(0.4) && pts.length > 4) {
      const b = pts[r.int(1, pts.length - 2)];
      ctx.strokeStyle = 'rgba(30,26,22,0.3)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(b[0], b[1]);
      let bx = b[0], by = b[1], ba = ang0 + r.range(-1.2, 1.2);
      for (let k = 0; k < 4; k++) { ba += r.range(-0.5, 0.5); bx += Math.cos(ba) * 7; by += Math.sin(ba) * 7; ctx.lineTo(bx, by); }
      ctx.stroke();
    }
  }
}

// Rough-edged plaster or paint repairs in a slightly different tone.
export function patches(p, n, base, o = {}) {
  const r = p.rng, ctx = p.a;
  const c = hexRGB(base);
  for (let i = 0; i < n; i++) {
    const cx = o.x ?? r.next() * S, cy = o.y ?? r.next() * S;
    const w = r.range(o.min ?? 20, o.max ?? 90), h = w * r.range(0.4, 1.2);
    const f = r.chance(0.5) ? r.range(1.02, 1.07) : r.range(0.9, 0.96);
    const col = [c[0] * f, c[1] * f, c[2] * f * (f > 1 ? 0.98 : 1.02)];
    ctx.beginPath();
    const nv = r.int(7, 12);
    for (let k = 0; k < nv; k++) {
      const a = (k / nv) * Math.PI * 2;
      const rx = (w / 2) * r.range(0.75, 1.15), ry = (h / 2) * r.range(0.75, 1.15);
      const X = cx + Math.cos(a) * rx, Y = cy + Math.sin(a) * ry;
      if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
    }
    ctx.closePath();
    ctx.fillStyle = rgba(col, r.range(0.4, 0.65));
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,36,30,0.1)'; ctx.lineWidth = 1; ctx.stroke();
  }
}

// Peeling paint inside a rectangle: the coat flakes off in noisy islands that reveal
// the older surface underneath, with a dark shadow line and a light lifted lip.
export function peel(p, x0, y0, w, h, under, o = {}) {
  const F = fields(), r = p.rng;
  const u = hexRGB(under);
  const ox = r.int(0, M), oy = r.int(0, M);
  const thr = o.thr ?? 0.62;
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  const x1 = Math.min(S, Math.ceil(x0 + w)), y1 = Math.min(S, Math.ceil(y0 + h));
  px(p, (d, G) => {
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const ex = Math.min(x - x0, x1 - 1 - x) / (w * 0.5), ey = Math.min(y - y0, y1 - 1 - y) / (h * 0.5);
        const e = Math.min(ex, ey);
        const mid = F.mid[((y + oy) & M) * S + ((x + ox) & M)];
        const hi = F.hi[((y + ox) & M) * S + ((x + oy) & M)];
        const v = mid * 0.75 + hi * 0.25 + Math.min(1, e * 1.6) * 0.25 - 0.12;
        const i = (y * S + x) * 4;
        if (G && G[i] > 150) continue; // leave glass alone
        if (v > thr) {
          const f = 0.88 + hi * 0.24;
          d[i] = u[0] * f; d[i + 1] = u[1] * f; d[i + 2] = u[2] * f;
          if (G) G[i] = G[i + 1] = G[i + 2] = 20;
          if (v < thr + 0.02) { d[i] *= 0.6; d[i + 1] *= 0.6; d[i + 2] *= 0.6; }
        } else if (v > thr - 0.018) {
          d[i] = Math.min(255, d[i] * 1.12 + 10); d[i + 1] = Math.min(255, d[i + 1] * 1.12 + 10); d[i + 2] = Math.min(255, d[i + 2] * 1.12 + 10);
        }
      }
    }
  }, true);
}

// Repaint the lower part of a wall with a ragged top edge (two-tone walls, dado bands).
export function band(p, yTop, col, o = {}) {
  const F = fields(), r = p.rng;
  const c = hexRGB(col);
  const ox = r.int(0, M), rag = o.rag ?? 14;
  const lc = (c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15) || 1;
  px(p, (d) => {
    for (let x = 0; x < S; x++) {
      const yy = yTop + (F.mid[(ox & M) * S + ((x + ox) & M)] - 0.5) * rag * 2 + (F.hi[((x * 3 + ox) & M)] - 0.5) * rag * 0.6;
      for (let y = Math.max(0, Math.floor(yy)); y < S; y++) {
        const i = (y * S + x) * 4;
        const l = (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 255;
        const f = 0.55 + 0.75 * l;
        d[i] = Math.min(255, c[0] * f); d[i + 1] = Math.min(255, c[1] * f); d[i + 2] = Math.min(255, c[2] * f);
        if (y < yy + 2) { d[i] *= 0.75; d[i + 1] *= 0.75; d[i + 2] *= 0.75; }
      }
      void lc;
    }
  });
}

// ------------------------------------------------------------------ material bases
// Tiles / bricks / blocks: per unit colour and tone, bevelled edges, dirty grout,
// the odd chipped or replaced unit.
export function units(p, o) {
  const r = p.rng, ctx = p.a;
  const tw = o.w, th = o.h, gr = o.grout ?? 2;
  const cols = o.cols.map(hexRGB);
  ctx.fillStyle = o.groutCol || '#6e6a62';
  ctx.fillRect(0, 0, S, S);
  if (o.groutGloss !== undefined) p.gloss(0, 0, S, S, o.groutGloss);
  const rows = Math.round(S / th), colsN = Math.round(S / tw);
  for (let j = 0; j < rows; j++) {
    const off = o.bond ? (j % 2) * (tw * (o.bond === true ? 0.5 : o.bond)) : 0;
    for (let i = -1; i < colsN + 1; i++) {
      const x = i * tw + off, y = j * th;
      let c = cols[Math.floor(r.next() * cols.length)];
      const f = r.range(1 - (o.vary ?? 0.08), 1 + (o.vary ?? 0.08));
      let rr = c[0] * f, gg = c[1] * f, bb = c[2] * f;
      if (o.odd && r.chance(o.odd)) { const q = cols[0]; rr = q[0] * 0.8; gg = q[1] * 0.83; bb = q[2] * 0.86; }
      ctx.fillStyle = `rgb(${rr | 0},${gg | 0},${bb | 0})`;
      ctx.fillRect(x + gr / 2, y + gr / 2, tw - gr, th - gr);
      if (o.gloss !== undefined) p.gloss(x + gr / 2, y + gr / 2, tw - gr, th - gr, o.gloss * r.range(0.8, 1.1));
      if (o.bevel !== false && tw > 6) {
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(x + gr / 2, y + gr / 2, tw - gr, 1); ctx.fillRect(x + gr / 2, y + gr / 2, 1, th - gr);
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(x + gr / 2, y + th - gr / 2 - 1, tw - gr, 1); ctx.fillRect(x + tw - gr / 2 - 1, y + gr / 2, 1, th - gr);
      }
      if (o.chip && r.chance(o.chip)) {
        ctx.fillStyle = o.groutCol || '#6e6a62';
        const cx = r.chance(0.5) ? x + gr / 2 : x + tw - gr / 2 - 5, cy = r.chance(0.5) ? y + gr / 2 : y + th - gr / 2 - 4;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + r.range(3, 7), cy); ctx.lineTo(cx, cy + r.range(3, 6)); ctx.fill();
      }
      if (o.missing && r.chance(o.missing)) {
        ctx.fillStyle = '#8a857a';
        ctx.fillRect(x + gr / 2, y + gr / 2, tw - gr, th - gr);
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + gr / 2, y + gr / 2, tw - gr, 2);
      }
    }
  }
}

// Exposed fair-faced concrete: 900 x 1800 form panels, seams and the six tie holes per panel.
export function formwork(p, base, o = {}) {
  const r = p.rng, ctx = p.a;
  const pw = o.pw ?? 128, ph = o.ph ?? 256;
  const c = hexRGB(base);
  for (let y = 0; y < S; y += ph) for (let x = 0; x < S; x += pw) {
    const f = r.range(0.93, 1.07);
    ctx.fillStyle = `rgb(${c[0] * f | 0},${c[1] * f | 0},${c[2] * f * r.range(0.98, 1.02) | 0})`;
    ctx.fillRect(x, y, pw, ph);
  }
  weather(p, { mottle: 0.16, grain: 0.1, speck: 0.07, dirt: 0.18, streak: 0.12, protect: false });
  for (let y = 0; y < S; y += ph) {
    ctx.fillStyle = 'rgba(40,38,34,0.45)'; ctx.fillRect(0, y, S, 1.5);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0, y + 1.5, S, 1);
  }
  for (let x = 0; x < S; x += pw) {
    ctx.fillStyle = 'rgba(40,38,34,0.4)'; ctx.fillRect(x, 0, 1.5, S);
    ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(x + 1.5, 0, 1, S);
  }
  if (o.holes !== false) {
    for (let y = 0; y < S; y += ph) for (let x = 0; x < S; x += pw) {
      for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) {
        const hx = x + pw * (0.25 + a * 0.5), hy = y + ph * (0.17 + b * 0.33);
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.arc(hx + 0.8, hy + 0.8, 4.2, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(60,58,54,0.85)'; ctx.beginPath(); ctx.arc(hx, hy, 3.4, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(30,28,26,0.9)'; ctx.beginPath(); ctx.arc(hx, hy, 1.8, 0, 7); ctx.fill();
        if (r.chance(0.25)) drips(p, hx - 2, hy + 3, 4, r.range(10, 40), 0.12);
      }
    }
  }
}

// Wood grain along x (boards are drawn by the caller).
export function woodGrain(p, k = 0.35) {
  const F = fields(), r = p.rng;
  const ox = r.int(0, M), oy = r.int(0, M);
  px(p, (d) => {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4;
      const w = F.wood[((x + ox) & M) * S + ((y + oy) & M)];
      const ring = 0.5 + 0.5 * Math.sin(w * 60);
      const f = 1 + (ring - 0.5) * k * 0.6 + (w - 0.5) * k;
      d[i] = Math.min(255, d[i] * f); d[i + 1] = Math.min(255, d[i + 1] * f); d[i + 2] = Math.min(255, d[i + 2] * f);
    }
  });
}

// Scratches on painted metal.
export function scratches(p, n, a = 0.25) {
  const r = p.rng, ctx = p.a;
  for (let i = 0; i < n; i++) {
    const x = r.next() * S, y = r.next() * S, l = r.range(6, 40), ang = r.range(-0.5, 0.5) + (r.chance(0.5) ? 0 : Math.PI / 2);
    ctx.strokeStyle = r.chance(0.6) ? `rgba(255,255,255,${a})` : `rgba(20,20,20,${a})`;
    ctx.lineWidth = r.range(0.6, 1.3);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * l, y + Math.sin(ang) * l); ctx.stroke();
  }
}
// Rust spots spreading from edges and fixings.
export function rustSpots(p, n, o = {}) {
  const r = p.rng, ctx = p.a;
  for (let i = 0; i < n; i++) {
    const x = o.x ?? r.next() * S, y = o.y ?? r.next() * S, s = r.range(o.min ?? 3, o.max ?? 14);
    const g = ctx.createRadialGradient(x, y, 0, x, y, s);
    g.addColorStop(0, 'rgba(96,44,16,0.85)'); g.addColorStop(0.5, 'rgba(140,70,28,0.5)'); g.addColorStop(1, 'rgba(150,80,30,0)');
    ctx.fillStyle = g; ctx.fillRect(x - s, y - s, s * 2, s * 2);
    if (o.run !== false && r.chance(0.6)) rust(p, x, y, r.range(15, 60), r.range(2, 6), 0.25);
  }
}

// ------------------------------------------------------------------ world detail map
// 512px tileable map sampled in world space by the city shader on every surface:
// r fine grain, g grime blotches, b vertical rain streaks, a large-scale variation.
export function buildDetailTexture() {
  const F = fields();
  const data = new Uint8Array(S * S * 4);
  for (let i = 0, y = 0; y < S; y++) for (let x = 0; x < S; x++, i++) {
    const w = hashF(x, y, 4711);
    data[i * 4] = Math.round(255 * Math.min(1, Math.max(0, F.hi[i] * 0.7 + w * 0.3)));
    data[i * 4 + 1] = Math.round(255 * F.mid[i]);
    data[i * 4 + 2] = Math.round(255 * F.streak[i]);
    data[i * 4 + 3] = Math.round(255 * F.lo[i]);
  }
  const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
