// Advertising artwork for billboards, lightboxes, wall banners and LED screens.
// The ads follow the look of real Tokyo street advertising: beer and highball
// campaigns, canned coffee, beauty clinics, part-time job apps, phone carriers,
// anime films, idol releases, gacha games, ramen and gyudon chains, consumer loans,
// condo towers, weekend rail trips. Every brand, product, character and slogan here
// is invented, so nothing is copied from a real campaign.

const SANS = '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans CJK JP", "Noto Sans JP", "Meiryo", sans-serif';
const SERIF = '"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", "Noto Serif JP", serif';
const LAT = '"Avenir Next Condensed", "Helvetica Neue", "Arial Narrow", Arial, sans-serif';
const PI = Math.PI;

// ------------------------------------------------------------------ text
function text(ctx, s, x, y, size, o = {}) {
  ctx.save();
  ctx.font = `${o.weight ?? 'bold'} ${size}px ${o.font ?? SANS}`;
  ctx.textAlign = o.align ?? 'left';
  ctx.textBaseline = 'middle';
  const m = ctx.measureText(s).width;
  ctx.translate(x, y);
  if (o.maxW && m > o.maxW) ctx.scale(o.maxW / m, 1);
  if (o.shadow) { ctx.shadowColor = o.shadow; ctx.shadowBlur = size * 0.25; ctx.shadowOffsetY = size * 0.04; }
  if (o.stroke) { ctx.lineJoin = 'round'; ctx.strokeStyle = o.stroke; ctx.lineWidth = size * (o.sw ?? 0.16); ctx.strokeText(s, 0, 0); }
  ctx.fillStyle = o.col ?? '#fff';
  ctx.fillText(s, 0, 0);
  ctx.restore();
  return Math.min(m, o.maxW ?? m);
}
function vtext(ctx, s, cx, top, size, maxH, o = {}) {
  const chars = [...s];
  const step = Math.min(size * 1.06, maxH / chars.length);
  const fs = Math.min(size, step);
  let y = top + step / 2;
  for (const ch of chars) {
    if (ch === 'ー' || ch === '〜' || ch === '、' || ch === '。') {
      ctx.save(); ctx.translate(cx, y); if (ch === 'ー' || ch === '〜') ctx.rotate(PI / 2);
      text(ctx, ch, ch === '、' || ch === '。' ? fs * 0.3 : 0, ch === '、' || ch === '。' ? -fs * 0.3 : 0, fs, { ...o, align: 'center' });
      ctx.restore();
    } else text(ctx, ch, cx, y, fs, { ...o, align: 'center' });
    y += step;
  }
}
function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function lg(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((c, i) => g.addColorStop(Array.isArray(c) ? c[0] : i / (stops.length - 1), Array.isArray(c) ? c[1] : c));
  return g;
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

// ------------------------------------------------------------------ backgrounds
function background(ctx, w, h, A, r) {
  const [c1, c2] = A.bg;
  ctx.fillStyle = A.bgDir === 'h' ? lg(ctx, 0, 0, w, 0, [c1, c2]) : A.bgDir === 'r'
    ? (() => { const g = ctx.createRadialGradient(w * 0.65, h * 0.4, 0, w * 0.65, h * 0.4, Math.max(w, h) * 0.8); g.addColorStop(0, c1); g.addColorStop(1, c2); return g; })()
    : lg(ctx, 0, 0, 0, h, [c1, c2]);
  ctx.fillRect(0, 0, w, h);
  for (const fx of A.fx || []) FX[fx](ctx, w, h, A, r);
}
const FX = {
  stars(ctx, w, h, A, r) {
    for (let i = 0; i < (w * h) / 900; i++) {
      ctx.fillStyle = `rgba(255,255,255,${r.range(0.2, 0.9)})`;
      const s = r.range(0.6, 2.2);
      ctx.fillRect(r.next() * w, r.next() * h * 0.8, s, s);
    }
    for (let i = 0; i < 6; i++) {
      const x = r.next() * w, y = r.next() * h * 0.6, s = r.range(6, 14);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x, y - s * 0.15); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s * 0.15); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.15, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.15, y); ctx.fill();
    }
  },
  rays(ctx, w, h, A) {
    const cx = A.heroLeft ? w * 0.25 : w * 0.72, cy = h * 0.45;
    ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = A.rayCol || '#fff';
    for (let k = 0; k < 24; k += 2) {
      const a0 = (k / 24) * PI * 2, a1 = ((k + 1) / 24) * PI * 2, R = Math.max(w, h) * 1.5;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R); ctx.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); ctx.fill();
    }
    ctx.restore();
  },
  dots(ctx, w, h, A) {
    ctx.fillStyle = A.dotCol || 'rgba(255,255,255,0.18)';
    for (let y = 0; y < h; y += 14) for (let x = (y / 14) % 2 ? 7 : 0; x < w; x += 14) { ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill(); }
  },
  stripes(ctx, w, h, A) {
    ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = A.stripeCol || '#fff';
    for (let x = -h; x < w; x += 36) { ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + 18, h); ctx.lineTo(x + 18 + h, 0); ctx.lineTo(x + h, 0); ctx.fill(); }
    ctx.restore();
  },
  bokeh(ctx, w, h, A, r) {
    for (let i = 0; i < 26; i++) {
      const x = r.next() * w, y = r.next() * h, s = r.range(8, 40);
      const g = ctx.createRadialGradient(x, y, 0, x, y, s);
      const c = A.bokehCol || '255,255,255';
      g.addColorStop(0, `rgba(${c},${r.range(0.15, 0.4)})`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g; ctx.fillRect(x - s, y - s, s * 2, s * 2);
    }
  },
  skyline(ctx, w, h, A, r) {
    let x = 0;
    while (x < w) {
      const bw = r.range(w * 0.03, w * 0.08), bh = r.range(h * 0.12, h * 0.42);
      ctx.fillStyle = A.skyCol || 'rgba(10,14,30,0.9)';
      ctx.fillRect(x, h - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,220,150,0.8)';
      for (let yy = h - bh + 6; yy < h - 4; yy += 7) for (let xx = x + 3; xx < x + bw - 3; xx += 6) if (r.chance(0.35)) ctx.fillRect(xx, yy, 2.5, 3);
      x += bw + r.range(0, 4);
    }
  },
  mountains(ctx, w, h, A, r) {
    const layers = [['rgba(60,90,110,0.55)', 0.42], ['rgba(40,70,80,0.75)', 0.58], ['rgba(28,52,50,0.95)', 0.74]];
    for (const [c, base] of layers) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, h);
      let y = h * base;
      for (let x = 0; x <= w; x += w / 12) { y = h * base + r.range(-h * 0.12, h * 0.08); ctx.lineTo(x, y); }
      ctx.lineTo(w, h); ctx.fill();
    }
    for (let i = 0; i < 5; i++) { // onsen steam
      const x = r.range(w * 0.1, w * 0.5), y = h * 0.8;
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - 15, y - 30, x + 15, y - 50, x, y - 80); ctx.stroke();
    }
  },
  splash(ctx, w, h, A, r) {
    const cx = A.heroLeft ? w * 0.22 : w * 0.75, cy = h * 0.55;
    for (let i = 0; i < 40; i++) {
      const a = r.next() * PI * 2, d = r.range(h * 0.2, h * 0.5), s = r.range(2, 9);
      ctx.fillStyle = `rgba(255,255,255,${r.range(0.3, 0.8)})`;
      ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * d * 1.3, cy + Math.sin(a) * d, s, s * 1.3, a, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(cx, cy + h * 0.25, h * 0.45, h * 0.08, 0, PI * 0.9, PI * 2.1); ctx.stroke();
  },
  lightning(ctx, w, h, A, r) {
    ctx.strokeStyle = A.boltCol || '#ffe600'; ctx.lineWidth = 6; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 16;
    for (let k = 0; k < 3; k++) {
      let x = r.range(w * 0.45, w), y = 0;
      ctx.beginPath(); ctx.moveTo(x, y);
      while (y < h) { x += r.range(-30, 30); y += r.range(20, 45); ctx.lineTo(x, y); }
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  },
  spot(ctx, w, h, A, r) {
    for (let k = 0; k < 5; k++) {
      const x = r.range(0, w), a = r.range(-0.4, 0.4);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, `rgba(${A.spotCol || '255,255,255'},0.45)`); g.addColorStop(1, `rgba(${A.spotCol || '255,255,255'},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 6, 0); ctx.lineTo(x + 6, 0);
      ctx.lineTo(x + Math.sin(a) * h + 70, h); ctx.lineTo(x + Math.sin(a) * h - 70, h); ctx.fill();
    }
  },
  leaves(ctx, w, h, A, r) {
    for (let i = 0; i < 14; i++) {
      const x = r.next() * w, y = r.next() * h, s = r.range(10, 26), a = r.next() * PI;
      ctx.fillStyle = r.pick(['rgba(70,140,60,0.7)', 'rgba(110,170,70,0.65)', 'rgba(50,110,50,0.75)']);
      ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.45, a, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s); ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); ctx.stroke();
    }
  },
  confetti(ctx, w, h, A, r) {
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = r.pick(['#ffd21f', '#ff3b6b', '#29d8ff', '#ffffff', '#7a5cff', '#3bff9a']);
      ctx.save(); ctx.translate(r.next() * w, r.next() * h); ctx.rotate(r.next() * 3); ctx.fillRect(-4, -2, 8, 4); ctx.restore();
    }
  },
  fireworks(ctx, w, h, A, r) {
    for (let k = 0; k < 4; k++) {
      const x = r.range(w * 0.1, w * 0.9), y = r.range(h * 0.1, h * 0.45), R = r.range(20, 55);
      const c = r.pick(['255,210,80', '255,90,140', '120,220,255', '200,140,255']);
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * PI * 2;
        ctx.strokeStyle = `rgba(${c},0.85)`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * R * 0.3, y + Math.sin(a) * R * 0.3); ctx.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); ctx.stroke();
      }
    }
  },
  grid(ctx, w, h) {
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  },
  sakura(ctx, w, h, A, r) {
    for (let i = 0; i < 40; i++) {
      const x = r.next() * w, y = r.next() * h, s = r.range(3, 7);
      ctx.fillStyle = r.pick(['rgba(255,190,210,0.85)', 'rgba(255,220,230,0.8)', 'rgba(250,160,190,0.8)']);
      ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.6, r.next() * 3, 0, 7); ctx.fill();
    }
  },
};

// ------------------------------------------------------------------ people
const SKIN = ['#f3cfb0', '#eec09e', '#f6d8bf', '#e2b08c', '#f0c8a8'];
const HAIR = ['#1a1310', '#2a1c14', '#3a2618', '#5a3a22', '#7a5636', '#c9a26a', '#1c1c24', '#8a4a3a'];
// A stylised head-and-shoulders portrait that fills the box from the bottom.
function person(ctx, bx, by, bw, bh, o, r) {
  const s = Math.min(bh / 2.25, bw / 2.5) * (o.scale ?? 1);
  const cx = bx + bw / 2 + (o.dx ?? 0) * bw, top = by + bh - s * 2.25;
  const skin = o.skin ?? r.pick(SKIN), hair = o.hair ?? r.pick(HAIR), cloth = o.cloth ?? r.pick(['#ffffff', '#1a1a1a', '#2c4a7a', '#c83a4a', '#e8d8c0', '#6a8a9a']);
  const style = o.style ?? r.pick(['long', 'bob', 'short', 'long', 'pony']);
  const anime = !!o.anime;
  const fw = anime ? 0.4 : 0.42;
  ctx.save();
  // hair behind the head
  if (style === 'long' || style === 'pony' || style === 'twin') {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.5, top + s * 0.45);
    ctx.bezierCurveTo(cx - s * 0.62, top + s * 1.3, cx - s * 0.78, top + s * 1.7, cx - s * 0.66, top + s * 2.0);
    ctx.lineTo(cx + s * 0.66, top + s * 2.0);
    ctx.bezierCurveTo(cx + s * 0.78, top + s * 1.7, cx + s * 0.62, top + s * 1.3, cx + s * 0.5, top + s * 0.45);
    ctx.closePath(); ctx.fill();
    if (style === 'twin') for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + sx * s * 0.62, top + s * 1.25, s * 0.2, s * 0.75, sx * 0.15, 0, 7); ctx.fill(); }
  }
  // clothes / shoulders
  ctx.fillStyle = lg(ctx, cx - s, 0, cx + s, 0, [shade(cloth.startsWith('#') ? cloth : '#ffffff', 0.82), cloth, shade(cloth.startsWith('#') ? cloth : '#ffffff', 0.7)]);
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.22, top + s * 1.12);
  ctx.quadraticCurveTo(cx - s * 1.05, top + s * 1.25, cx - s * 1.25, top + s * 1.75);
  ctx.lineTo(cx - s * 1.38, top + s * 2.3);
  ctx.lineTo(cx + s * 1.38, top + s * 2.3);
  ctx.lineTo(cx + s * 1.25, top + s * 1.75);
  ctx.quadraticCurveTo(cx + s * 1.05, top + s * 1.25, cx + s * 0.22, top + s * 1.12);
  ctx.closePath(); ctx.fill();
  // neck and collar opening
  ctx.fillStyle = shade(skin, 0.86);
  ctx.fillRect(cx - s * 0.15, top + s * 0.8, s * 0.3, s * 0.42);
  ctx.beginPath(); ctx.moveTo(cx - s * 0.24, top + s * 1.12); ctx.lineTo(cx, top + s * 1.42); ctx.lineTo(cx + s * 0.24, top + s * 1.12); ctx.fill();
  // head
  const hg = ctx.createRadialGradient(cx - s * 0.12, top + s * 0.4, s * 0.1, cx, top + s * 0.55, s * 0.6);
  hg.addColorStop(0, shade(skin, 1.05)); hg.addColorStop(1, shade(skin, 0.88));
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(cx, top + s * 0.02);
  ctx.bezierCurveTo(cx + s * fw * 1.1, top + s * 0.02, cx + s * fw * 1.12, top + s * 0.45, cx + s * fw, top + s * 0.62);
  ctx.bezierCurveTo(cx + s * fw * 0.85, top + s * (anime ? 0.86 : 0.9), cx + s * 0.16, top + s * 1.0, cx, top + s * 1.0);
  ctx.bezierCurveTo(cx - s * 0.16, top + s * 1.0, cx - s * fw * 0.85, top + s * (anime ? 0.86 : 0.9), cx - s * fw, top + s * 0.62);
  ctx.bezierCurveTo(cx - s * fw * 1.12, top + s * 0.45, cx - s * fw * 1.1, top + s * 0.02, cx, top + s * 0.02);
  ctx.fill();
  // ears
  ctx.fillStyle = shade(skin, 0.92);
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + sx * s * fw * 1.02, top + s * 0.56, s * 0.06, s * 0.11, 0, 0, 7); ctx.fill(); }
  // face
  const ey = top + s * (anime ? 0.6 : 0.55), ex = s * (anime ? 0.17 : 0.16);
  for (const sx of [-1, 1]) {
    const x = cx + sx * ex;
    if (anime) {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, ey, s * 0.09, s * 0.11, 0, 0, 7); ctx.fill();
      const ic = o.eye ?? '#5a3aa0';
      ctx.fillStyle = lg(ctx, 0, ey - s * 0.1, 0, ey + s * 0.1, [shade(ic, 0.5), ic, shade(ic, 1.4)]);
      ctx.beginPath(); ctx.ellipse(x + sx * s * 0.01, ey + s * 0.01, s * 0.07, s * 0.1, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(x + sx * s * 0.01, ey + s * 0.02, s * 0.03, s * 0.05, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - s * 0.025, ey - s * 0.04, s * 0.025, 0, 7); ctx.fill();
      ctx.strokeStyle = '#2a1a1a'; ctx.lineWidth = s * 0.025;
      ctx.beginPath(); ctx.moveTo(x - s * 0.1, ey - s * 0.1); ctx.quadraticCurveTo(x, ey - s * 0.15, x + s * 0.1, ey - s * 0.09); ctx.stroke();
      ctx.fillStyle = 'rgba(255,120,140,0.35)'; ctx.beginPath(); ctx.ellipse(x + sx * s * 0.05, ey + s * 0.16, s * 0.07, s * 0.035, 0, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = '#f8f4ee'; ctx.beginPath(); ctx.ellipse(x, ey, s * 0.07, s * 0.035, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#2a1a12'; ctx.beginPath(); ctx.arc(x, ey, s * 0.032, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - s * 0.01, ey - s * 0.012, s * 0.009, 0, 7); ctx.fill();
      ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = s * 0.016;
      ctx.beginPath(); ctx.ellipse(x, ey, s * 0.072, s * 0.038, 0, PI * 1.05, PI * 1.95); ctx.stroke();
      ctx.strokeStyle = shade(hair, 0.9); ctx.lineWidth = s * 0.022;
      ctx.beginPath(); ctx.moveTo(x - s * 0.08, ey - s * 0.075); ctx.quadraticCurveTo(x, ey - s * 0.1, x + s * 0.08, ey - s * 0.07); ctx.stroke();
    }
  }
  // nose and mouth
  ctx.strokeStyle = shade(skin, 0.72); ctx.lineWidth = s * 0.015;
  ctx.beginPath(); ctx.moveTo(cx + s * 0.01, top + s * 0.62); ctx.lineTo(cx + s * 0.03, top + s * 0.72); ctx.lineTo(cx - s * 0.01, top + s * 0.74); ctx.stroke();
  const my = top + s * (anime ? 0.82 : 0.83);
  if (o.smile !== false) {
    ctx.fillStyle = o.lip ?? (anime ? '#c84a5a' : '#c8646a');
    ctx.beginPath(); ctx.moveTo(cx - s * 0.09, my); ctx.quadraticCurveTo(cx, my + s * (anime ? 0.07 : 0.06), cx + s * 0.09, my); ctx.quadraticCurveTo(cx, my + s * 0.015, cx - s * 0.09, my); ctx.fill();
  } else {
    ctx.strokeStyle = o.lip ?? '#b05a5a'; ctx.lineWidth = s * 0.02;
    ctx.beginPath(); ctx.moveTo(cx - s * 0.06, my); ctx.lineTo(cx + s * 0.06, my); ctx.stroke();
  }
  // hair on top with a fringe
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.5, top + s * 0.62);
  ctx.bezierCurveTo(cx - s * 0.6, top - s * 0.14, cx + s * 0.6, top - s * 0.14, cx + s * 0.5, top + s * 0.62);
  const fy = top + s * (style === 'short' ? 0.26 : 0.34);
  ctx.lineTo(cx + s * 0.4, top + s * 0.3);
  const nj = 6;
  for (let k = nj; k >= 0; k--) {
    const x = cx - s * 0.4 + (s * 0.8 * k) / nj;
    ctx.lineTo(x, fy + (k % 2 ? s * 0.07 : -s * 0.02));
  }
  ctx.lineTo(cx - s * 0.4, top + s * 0.3);
  ctx.closePath(); ctx.fill();
  if (style !== 'short') {
    // side locks framing the face
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + sx * s * 0.5, top + s * 0.4);
      ctx.quadraticCurveTo(cx + sx * s * 0.52, top + s * (style === 'bob' ? 0.9 : 1.2), cx + sx * s * 0.4, top + s * (style === 'bob' ? 0.98 : 1.35));
      ctx.lineTo(cx + sx * s * 0.36, top + s * 0.5);
      ctx.closePath(); ctx.fill();
    }
  }
  if (style === 'pony') { ctx.beginPath(); ctx.ellipse(cx + s * 0.5, top + s * 0.25, s * 0.15, s * 0.2, 0.5, 0, 7); ctx.fill(); }
  // hair gloss
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = s * 0.05;
  ctx.beginPath(); ctx.arc(cx, top + s * 0.42, s * 0.36, PI * 1.2, PI * 1.55); ctx.stroke();
  ctx.restore();
}
function group(ctx, bx, by, bw, bh, o, r) {
  const n = o.n ?? 4;
  for (let i = 0; i < n; i++) {
    const back = i % 2 === 1;
    const k = (i + 0.5) / n;
    person(ctx, bx + bw * (k - 0.5 / n) - bw * 0.04, by + (back ? -bh * 0.04 : bh * 0.04), bw / n * 1.08, bh * (back ? 0.92 : 0.96), { ...o, dx: 0, cloth: o.cloths ? o.cloths[i % o.cloths.length] : o.cloth, hair: o.hairs ? o.hairs[i % o.hairs.length] : undefined }, r);
  }
}
function mascot(ctx, bx, by, bw, bh, o) {
  const R = Math.min(bw, bh) * 0.38, cx = bx + bw / 2, cy = by + bh - R * 1.15;
  const c = o.col ?? '#ffcf3a';
  ctx.fillStyle = lg(ctx, 0, cy - R, 0, cy + R, [shade(c, 1.15), c, shade(c, 0.8)]);
  ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.95, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = shade(c, 0.6); ctx.lineWidth = 4; ctx.stroke();
  for (const sx of [-1, 1]) {
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(cx + sx * R * 0.32, cy - R * 0.12, R * 0.1, R * 0.16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + sx * R * 0.32 - R * 0.03, cy - R * 0.18, R * 0.04, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,100,120,0.5)'; ctx.beginPath(); ctx.ellipse(cx + sx * R * 0.55, cy + R * 0.12, R * 0.12, R * 0.07, 0, 0, 7); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(cx + sx * R * 0.98, cy + R * 0.1, R * 0.18, R * 0.12, sx * 0.6, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#111'; ctx.lineWidth = R * 0.06;
  ctx.beginPath(); ctx.arc(cx, cy + R * 0.12, R * 0.18, 0.2, PI - 0.2); ctx.stroke();
  if (o.hat) { ctx.fillStyle = o.hat; ctx.beginPath(); ctx.ellipse(cx, cy - R * 0.9, R * 0.5, R * 0.18, 0, 0, 7); ctx.fill(); ctx.fillRect(cx - R * 0.3, cy - R * 1.25, R * 0.6, R * 0.35); }
}

// ------------------------------------------------------------------ products
function can(ctx, cx, bottom, h, col, label, o = {}) {
  const w = h * 0.5, x0 = cx - w / 2, top = bottom - h;
  ctx.fillStyle = lg(ctx, x0, 0, x0 + w, 0, [shade(col, 0.55), [0.25, shade(col, 1.25)], [0.4, col], [0.85, shade(col, 0.7)], [1, shade(col, 0.45)]]);
  ctx.fillRect(x0, top + h * 0.06, w, h * 0.9);
  ctx.fillStyle = lg(ctx, x0, 0, x0 + w, 0, ['#8a8e92', '#eef0f2', '#b8bcc0', '#6a6e72']);
  ctx.beginPath(); ctx.ellipse(cx, top + h * 0.06, w / 2, w * 0.12, 0, 0, 7); ctx.fill();
  ctx.fillRect(x0 + w * 0.06, top, w * 0.88, h * 0.06);
  ctx.beginPath(); ctx.ellipse(cx, top, w * 0.44, w * 0.1, 0, 0, 7); ctx.fill();
  ctx.fillRect(x0 + w * 0.04, bottom - h * 0.05, w * 0.92, h * 0.05);
  if (o.band) { ctx.fillStyle = o.band; ctx.fillRect(x0, top + h * 0.6, w, h * 0.1); }
  ctx.save(); ctx.translate(cx, top + h * 0.48); ctx.rotate(-PI / 2);
  text(ctx, label, 0, 0, w * 0.34, { align: 'center', col: o.lc ?? '#fff', maxW: h * 0.72, font: o.font ?? LAT, weight: '900' });
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x0 + w * 0.2, top + h * 0.08, w * 0.06, h * 0.86);
  if (o.drops) for (let k = 0; k < 14; k++) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(x0 + w * (0.1 + 0.8 * ((k * 0.37) % 1)), top + h * (0.15 + 0.75 * ((k * 0.61) % 1)), 1.5, 2.5, 0, 0, 7); ctx.fill(); }
}
function bottle(ctx, cx, bottom, h, liquid, cap, label, lcol = '#fff', lab = '') {
  const w = h * 0.3, top = bottom - h;
  ctx.fillStyle = cap; ctx.fillRect(cx - w * 0.2, top, w * 0.4, h * 0.08);
  ctx.fillStyle = lg(ctx, cx - w / 2, 0, cx + w / 2, 0, [shade(liquid, 0.6), shade(liquid, 1.3), liquid, shade(liquid, 0.6)]);
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.17, top + h * 0.08); ctx.lineTo(cx + w * 0.17, top + h * 0.08);
  ctx.quadraticCurveTo(cx + w * 0.5, top + h * 0.2, cx + w * 0.5, top + h * 0.32);
  ctx.lineTo(cx + w * 0.5, bottom - h * 0.03); ctx.quadraticCurveTo(cx + w * 0.5, bottom, cx + w * 0.4, bottom);
  ctx.lineTo(cx - w * 0.4, bottom); ctx.quadraticCurveTo(cx - w * 0.5, bottom, cx - w * 0.5, bottom - h * 0.03);
  ctx.lineTo(cx - w * 0.5, top + h * 0.32); ctx.quadraticCurveTo(cx - w * 0.5, top + h * 0.2, cx - w * 0.17, top + h * 0.08);
  ctx.fill();
  ctx.fillStyle = label; ctx.fillRect(cx - w * 0.5, top + h * 0.42, w, h * 0.3);
  ctx.save(); ctx.translate(cx, top + h * 0.57);
  if ([...lab].length <= 3) vtext(ctx, lab, 0, -h * 0.14, w * 0.5, h * 0.28, { col: lcol, font: SERIF });
  else text(ctx, lab, 0, 0, w * 0.26, { align: 'center', col: lcol, maxW: w * 0.9, font: LAT, weight: '800' });
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(cx - w * 0.32, top + h * 0.22, w * 0.07, h * 0.7);
}
function beerGlass(ctx, cx, bottom, h, col = '#f0a820') {
  const wt = h * 0.42, wb = h * 0.32, top = bottom - h;
  ctx.fillStyle = lg(ctx, cx - wt / 2, 0, cx + wt / 2, 0, [shade(col, 0.7), shade(col, 1.25), col, shade(col, 0.75)]);
  ctx.beginPath(); ctx.moveTo(cx - wt / 2, top + h * 0.18); ctx.lineTo(cx + wt / 2, top + h * 0.18); ctx.lineTo(cx + wb / 2, bottom); ctx.lineTo(cx - wb / 2, bottom); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let k = 0; k < 18; k++) { ctx.beginPath(); ctx.arc(cx + ((k * 0.37) % 1 - 0.5) * wb * 0.8, top + h * (0.3 + ((k * 0.53) % 1) * 0.65), 1.4, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#fbf6ea';
  ctx.beginPath(); ctx.moveTo(cx - wt / 2, top + h * 0.2);
  for (let k = 0; k <= 6; k++) { const x = cx - wt / 2 + (wt * k) / 6; ctx.quadraticCurveTo(x - wt / 12, top - h * 0.02, x, top + h * 0.02); }
  ctx.lineTo(cx + wt / 2, top + h * 0.2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(cx - wt * 0.32, top + h * 0.22, wt * 0.07, h * 0.7);
}
function highball(ctx, cx, bottom, h) {
  const w = h * 0.36, top = bottom - h;
  ctx.fillStyle = lg(ctx, 0, top, 0, bottom, ['rgba(255,240,200,0.5)', 'rgba(230,170,60,0.85)']);
  ctx.fillRect(cx - w / 2, top + h * 0.1, w, h * 0.9);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let k = 0; k < 4; k++) { ctx.save(); ctx.translate(cx + (k % 2 ? 0.15 : -0.15) * w, top + h * (0.25 + k * 0.17)); ctx.rotate(k * 0.4); ctx.fillRect(-w * 0.18, -w * 0.18, w * 0.36, w * 0.36); ctx.restore(); }
  ctx.fillStyle = '#f4e04a'; ctx.beginPath(); ctx.arc(cx + w * 0.45, top + h * 0.12, w * 0.3, PI * 0.9, PI * 2.1); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.strokeRect(cx - w / 2, top + h * 0.05, w, h * 0.95);
}
function phone(ctx, cx, cy, h, o = {}) {
  const w = h * 0.48, x0 = cx - w / 2, y0 = cy - h / 2;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(o.tilt ?? -0.12); ctx.translate(-cx, -cy);
  ctx.fillStyle = o.body ?? '#1a1c20'; rrect(ctx, x0, y0, w, h, w * 0.14); ctx.fill();
  ctx.fillStyle = lg(ctx, x0, y0, x0 + w, y0 + h, o.screen ?? ['#ff5fa0', '#7a5cff', '#29d8ff']);
  rrect(ctx, x0 + w * 0.05, y0 + h * 0.03, w * 0.9, h * 0.94, w * 0.1); ctx.fill();
  ctx.fillStyle = '#111'; rrect(ctx, cx - w * 0.15, y0 + h * 0.045, w * 0.3, h * 0.03, h * 0.015); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(x0 + w * 0.05, y0 + h * 0.03); ctx.lineTo(x0 + w * 0.55, y0 + h * 0.03); ctx.lineTo(x0 + w * 0.05, y0 + h * 0.5); ctx.fill();
  if (o.ui) for (let k = 0; k < 4; k++) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; rrect(ctx, x0 + w * 0.14 + (k % 2) * w * 0.38, y0 + h * 0.55 + Math.floor(k / 2) * h * 0.17, w * 0.3, h * 0.13, 6); ctx.fill(); }
  ctx.restore();
}
function bowl(ctx, cx, cy, R, o = {}) {
  // steam
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = R * 0.06;
  for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(cx + k * R * 0.35, cy - R * 0.3); ctx.bezierCurveTo(cx + k * R * 0.35 - R * 0.15, cy - R * 0.7, cx + k * R * 0.35 + R * 0.15, cy - R * 0.9, cx + k * R * 0.35, cy - R * 1.2); ctx.stroke(); }
  ctx.fillStyle = o.bowl ?? '#1a1a1a';
  ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.32, 0, 0, PI); ctx.lineTo(cx - R, cy); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.bezierCurveTo(cx - R, cy + R * 0.9, cx + R, cy + R * 0.9, cx + R, cy); ctx.fill();
  ctx.fillStyle = '#c8261e'; ctx.fillRect(cx - R * 0.7, cy + R * 0.35, R * 1.4, R * 0.08);
  ctx.fillStyle = lg(ctx, 0, cy - R * 0.3, 0, cy + R * 0.3, [o.broth ?? '#e8b874', shade(o.broth ?? '#e8b874', 0.8)]);
  ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.94, R * 0.28, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#f6e2a0'; ctx.lineWidth = 2.2;
  for (let k = 0; k < 9; k++) { ctx.beginPath(); const y = cy - R * 0.1 + k * R * 0.03; ctx.moveTo(cx - R * 0.6, y); for (let x = -0.6; x <= 0.2; x += 0.1) ctx.lineTo(cx + x * R, y + Math.sin(x * 20 + k) * R * 0.03); ctx.stroke(); }
  for (const [dx, dy] of [[0.35, -0.05], [0.55, 0.06]]) { ctx.fillStyle = '#c89078'; ctx.beginPath(); ctx.ellipse(cx + dx * R, cy + dy * R, R * 0.22, R * 0.1, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#8a4a3a'; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(cx - R * 0.15, cy + R * 0.05, R * 0.13, R * 0.08, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#f0a020'; ctx.beginPath(); ctx.ellipse(cx - R * 0.15, cy + R * 0.05, R * 0.07, R * 0.045, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#1e2a1a'; ctx.fillRect(cx + R * 0.1, cy - R * 0.32, R * 0.25, R * 0.3);
  ctx.fillStyle = '#5ab84a'; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.arc(cx - R * 0.5 + ((k * 0.37) % 1) * R * 0.5, cy - R * 0.08 + ((k * 0.61) % 1) * R * 0.18, 2.2, 0, 7); ctx.fill(); }
}
function cupNoodle(ctx, cx, bottom, h, col) {
  const wt = h * 0.8, wb = h * 0.6, top = bottom - h;
  ctx.fillStyle = '#f8f6f0';
  ctx.beginPath(); ctx.moveTo(cx - wt / 2, top); ctx.lineTo(cx + wt / 2, top); ctx.lineTo(cx + wb / 2, bottom); ctx.lineTo(cx - wb / 2, bottom); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx - wt * 0.47, top + h * 0.25); ctx.lineTo(cx + wt * 0.47, top + h * 0.25); ctx.lineTo(cx + wt * 0.43, top + h * 0.55); ctx.lineTo(cx - wt * 0.43, top + h * 0.55); ctx.fill();
  text(ctx, 'MENTAMA', cx, top + h * 0.4, h * 0.13, { align: 'center', font: LAT, weight: '900', maxW: wt * 0.8 });
  ctx.fillStyle = '#d8d0c0'; ctx.beginPath(); ctx.ellipse(cx, top, wt / 2, h * 0.07, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8c070'; ctx.beginPath(); ctx.ellipse(cx - wt * 0.1, top - h * 0.02, wt * 0.35, h * 0.05, -0.2, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 5;
  for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(cx + k * wt * 0.2, top - h * 0.08); ctx.bezierCurveTo(cx + k * wt * 0.2 - 12, top - h * 0.3, cx + k * wt * 0.2 + 12, top - h * 0.4, cx + k * wt * 0.2, top - h * 0.55); ctx.stroke(); }
}
function lipstick(ctx, cx, bottom, h, col) {
  const w = h * 0.22, top = bottom - h;
  ctx.fillStyle = lg(ctx, cx - w / 2, 0, cx + w / 2, 0, ['#8a7040', '#f0dca0', '#b09050', '#6a5030']);
  ctx.fillRect(cx - w / 2, top + h * 0.45, w, h * 0.55);
  ctx.fillStyle = lg(ctx, cx - w / 2, 0, cx + w / 2, 0, [shade(col, 0.6), shade(col, 1.3), col, shade(col, 0.6)]);
  ctx.beginPath(); ctx.moveTo(cx - w * 0.38, top + h * 0.45); ctx.lineTo(cx - w * 0.38, top + h * 0.12); ctx.lineTo(cx + w * 0.38, top); ctx.lineTo(cx + w * 0.38, top + h * 0.45); ctx.fill();
}
function perfume(ctx, cx, bottom, h, col) {
  const w = h * 0.55, top = bottom - h;
  ctx.fillStyle = '#d8c070'; ctx.fillRect(cx - w * 0.15, top, w * 0.3, h * 0.2);
  ctx.fillStyle = lg(ctx, cx - w / 2, top, cx + w / 2, bottom, [shade(col, 1.4), col, shade(col, 0.6)]);
  rrect(ctx, cx - w / 2, top + h * 0.2, w, h * 0.8, w * 0.12); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(cx - w * 0.38, top + h * 0.26, w * 0.1, h * 0.66);
  text(ctx, 'LUMIÈRE', cx, top + h * 0.62, w * 0.16, { align: 'center', col: '#fff', font: LAT, weight: '600', maxW: w * 0.8 });
}
function squareBottle(ctx, cx, bottom, h, liquid, lab, labFont = SERIF) {
  const w = h * 0.4, top = bottom - h;
  ctx.fillStyle = '#2a2a2a'; ctx.fillRect(cx - w * 0.12, top, w * 0.24, h * 0.12);
  ctx.fillStyle = lg(ctx, cx - w / 2, 0, cx + w / 2, 0, [shade(liquid, 0.5), shade(liquid, 1.3), liquid, shade(liquid, 0.5)]);
  ctx.beginPath(); ctx.moveTo(cx - w * 0.14, top + h * 0.12); ctx.lineTo(cx + w * 0.14, top + h * 0.12); ctx.lineTo(cx + w / 2, top + h * 0.3); ctx.lineTo(cx + w / 2, bottom); ctx.lineTo(cx - w / 2, bottom); ctx.lineTo(cx - w / 2, top + h * 0.3); ctx.fill();
  ctx.fillStyle = '#f4ecd8'; ctx.fillRect(cx - w * 0.38, top + h * 0.42, w * 0.76, h * 0.4);
  vtext(ctx, lab, cx, top + h * 0.45, w * 0.32, h * 0.34, { col: '#1a1a1a', font: labFont });
}
function mic(ctx, cx, cy, h) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.5);
  ctx.fillStyle = '#2a2a2e'; ctx.fillRect(-h * 0.06, 0, h * 0.12, h * 0.6);
  ctx.fillStyle = lg(ctx, -h * 0.18, 0, h * 0.18, 0, ['#6a6e72', '#e8eaec', '#8a8e92']);
  ctx.beginPath(); ctx.arc(0, -h * 0.08, h * 0.18, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
  for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(-h * 0.17, -h * 0.08 + k * h * 0.04); ctx.lineTo(h * 0.17, -h * 0.08 + k * h * 0.04); ctx.stroke(); }
  ctx.restore();
}
function car(ctx, cx, bottom, w, col) {
  const h = w * 0.3, x0 = cx - w / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(cx, bottom, w * 0.52, h * 0.08, 0, 0, 7); ctx.fill();
  ctx.fillStyle = lg(ctx, 0, bottom - h, 0, bottom, [shade(col, 1.35), col, shade(col, 0.6)]);
  ctx.beginPath();
  ctx.moveTo(x0, bottom - h * 0.25);
  ctx.quadraticCurveTo(x0, bottom - h * 0.55, x0 + w * 0.15, bottom - h * 0.6);
  ctx.quadraticCurveTo(x0 + w * 0.3, bottom - h * 1.05, x0 + w * 0.55, bottom - h);
  ctx.quadraticCurveTo(x0 + w * 0.8, bottom - h * 0.95, x0 + w * 0.92, bottom - h * 0.55);
  ctx.quadraticCurveTo(x0 + w, bottom - h * 0.5, x0 + w, bottom - h * 0.25);
  ctx.lineTo(x0 + w, bottom - h * 0.12); ctx.lineTo(x0, bottom - h * 0.12); ctx.fill();
  ctx.fillStyle = 'rgba(30,40,55,0.85)';
  ctx.beginPath(); ctx.moveTo(x0 + w * 0.28, bottom - h * 0.62); ctx.quadraticCurveTo(x0 + w * 0.38, bottom - h * 0.92, x0 + w * 0.55, bottom - h * 0.9); ctx.quadraticCurveTo(x0 + w * 0.74, bottom - h * 0.86, x0 + w * 0.82, bottom - h * 0.6); ctx.fill();
  for (const fx of [0.22, 0.78]) {
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x0 + w * fx, bottom - h * 0.12, h * 0.22, 0, 7); ctx.fill();
    ctx.fillStyle = '#b8bcc0'; ctx.beginPath(); ctx.arc(x0 + w * fx, bottom - h * 0.12, h * 0.12, 0, 7); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x0 + w * 0.15, bottom - h * 0.5, w * 0.7, 2);
}
function tower(ctx, cx, bottom, h, col) {
  const w = h * 0.22;
  ctx.fillStyle = lg(ctx, cx - w / 2, 0, cx + w / 2, 0, [shade(col, 0.6), shade(col, 1.2), shade(col, 0.7)]);
  ctx.beginPath(); ctx.moveTo(cx - w / 2, bottom); ctx.lineTo(cx - w * 0.42, bottom - h); ctx.lineTo(cx + w * 0.3, bottom - h * 1.04); ctx.lineTo(cx + w / 2, bottom); ctx.fill();
  ctx.fillStyle = 'rgba(255,225,160,0.85)';
  for (let y = bottom - h * 0.96; y < bottom - 4; y += 6) for (let x = cx - w * 0.4; x < cx + w * 0.42; x += 6) if (((x * 7 + y * 3) % 5) > 1.6) ctx.fillRect(x, y, 3, 3);
}
function scooter(ctx, cx, bottom, h, col) {
  const w = h * 1.2;
  ctx.fillStyle = '#111';
  for (const fx of [-0.36, 0.36]) { ctx.beginPath(); ctx.arc(cx + fx * w, bottom - h * 0.14, h * 0.14, 0, 7); ctx.fill(); }
  ctx.fillStyle = col; rrect(ctx, cx - w * 0.45, bottom - h * 0.45, w * 0.9, h * 0.22, 8); ctx.fill();
  ctx.fillRect(cx + w * 0.25, bottom - h * 0.85, w * 0.08, h * 0.5);
  ctx.fillStyle = '#f4f4f4'; rrect(ctx, cx - w * 0.46, bottom - h, w * 0.4, h * 0.5, 6); ctx.fill();
  ctx.fillStyle = col; text(ctx, 'GO', cx - w * 0.26, bottom - h * 0.75, h * 0.2, { align: 'center', col, font: LAT, weight: '900' });
}

// ------------------------------------------------------------------ hero dispatch
function hero(ctx, bx, by, bw, bh, A, r) {
  const H = A.hero, o = A.ho || {};
  const cx = bx + bw / 2, bot = by + bh * 0.97;
  switch (H) {
    case 'person': person(ctx, bx, by, bw, bh, o, r); break;
    case 'anime': person(ctx, bx, by, bw, bh, { ...o, anime: true }, r); break;
    case 'group': group(ctx, bx, by, bw, bh, o, r); break;
    case 'mascot': mascot(ctx, bx, by, bw, bh, o); break;
    case 'can': can(ctx, cx, bot, bh * 0.85, o.col, o.label, o); break;
    case 'cans': can(ctx, cx - bh * 0.18, bot, bh * 0.78, o.col, o.label, o); can(ctx, cx + bh * 0.2, bot - bh * 0.03, bh * 0.85, o.col2 ?? o.col, o.label, o); break;
    case 'beer': beerGlass(ctx, cx - bh * 0.25, bot, bh * 0.78); can(ctx, cx + bh * 0.22, bot, bh * 0.82, o.col, o.label, o); break;
    case 'highball': highball(ctx, cx - bh * 0.16, bot, bh * 0.8); squareBottle(ctx, cx + bh * 0.24, bot, bh * 0.86, '#b06a1a', o.label ?? '山風'); break;
    case 'bottle': bottle(ctx, cx, bot, bh * 0.92, o.liquid, o.cap, o.labelCol, o.lc, o.label); break;
    case 'bottles': bottle(ctx, cx - bh * 0.15, bot, bh * 0.85, o.liquid, o.cap, o.labelCol, o.lc, o.label); bottle(ctx, cx + bh * 0.15, bot, bh * 0.92, o.liquid, o.cap, o.labelCol, o.lc, o.label); break;
    case 'phone': phone(ctx, cx, by + bh * 0.52, bh * 0.9, o); break;
    case 'bowl': bowl(ctx, cx, by + bh * 0.62, Math.min(bw * 0.42, bh * 0.5), o); break;
    case 'cup': cupNoodle(ctx, cx, bot, bh * 0.62, o.col ?? '#d8261e'); break;
    case 'lipstick': person(ctx, bx, by, bw, bh, o, r); lipstick(ctx, bx + bw * 0.12, bot, bh * 0.5, o.col ?? '#c81e4a'); break;
    case 'perfume': perfume(ctx, cx, bot, bh * 0.75, o.col ?? '#e07aa0'); break;
    case 'whisky': squareBottle(ctx, cx, bot, bh * 0.92, '#a05a14', o.label ?? '琥珀'); break;
    case 'sake': bottle(ctx, cx, bot, bh * 0.95, '#2a4a3a', '#1a1a1a', '#f4f0e4', '#1a1a1a', o.label ?? '月白'); break;
    case 'mic': mic(ctx, cx, by + bh * 0.45, bh * 0.8); break;
    case 'car': car(ctx, cx, bot, Math.min(bw * 0.95, bh * 2.6), o.col ?? '#e8eaee'); break;
    case 'tower': tower(ctx, cx, bot, bh * 0.95, o.col ?? '#5a6a80'); break;
    case 'scooter': scooter(ctx, cx, bot, bh * 0.6, o.col ?? '#18b8a0'); phone(ctx, cx + bh * 0.42, by + bh * 0.42, bh * 0.55, { screen: ['#18b8a0', '#0a6a5a'], ui: true }); break;
    case 'none': break;
  }
}

// price starburst
function burst(ctx, cx, cy, R, col, l1, l2) {
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let k = 0; k < 32; k++) { const a = (k / 32) * PI * 2, rr = k % 2 ? R * 0.84 : R; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, l1, cx, cy - (l2 ? R * 0.22 : 0), R * (l2 ? 0.32 : 0.42), { align: 'center', maxW: R * 1.5, col: '#fff', weight: '900' });
  if (l2) text(ctx, l2, cx, cy + R * 0.25, R * 0.3, { align: 'center', maxW: R * 1.5, col: '#fff', weight: '900' });
}
function logo(ctx, x, y, size, A) {
  const c = A.brandCol ?? '#fff';
  ctx.fillStyle = A.logoCol ?? c;
  const k = A.logo ?? 'dot';
  if (k === 'dot') { ctx.beginPath(); ctx.arc(x + size * 0.45, y, size * 0.42, 0, 7); ctx.fill(); }
  else if (k === 'sq') ctx.fillRect(x + size * 0.05, y - size * 0.4, size * 0.8, size * 0.8);
  else if (k === 'tri') { ctx.beginPath(); ctx.moveTo(x + size * 0.45, y - size * 0.45); ctx.lineTo(x + size * 0.9, y + size * 0.4); ctx.lineTo(x, y + size * 0.4); ctx.fill(); }
  else if (k === 'ring') { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = size * 0.16; ctx.beginPath(); ctx.arc(x + size * 0.45, y, size * 0.34, 0, 7); ctx.stroke(); }
  else if (k === 'wave') { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = size * 0.14; ctx.beginPath(); ctx.moveTo(x, y + size * 0.1); ctx.bezierCurveTo(x + size * 0.3, y - size * 0.5, x + size * 0.5, y + size * 0.5, x + size * 0.9, y - size * 0.2); ctx.stroke(); }
  return size * 1.05;
}

// ------------------------------------------------------------------ compositor
// Lays out one ad for any aspect: landscape billboards, portrait lightboxes, wide wall banners.
export function drawAd(ctx, w, h, A, r) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
  background(ctx, w, h, A, r);
  const asp = w / h;
  const head = A.head, hc = A.headCol ?? '#fff', stroke = A.headStroke;
  const font = A.serif ? SERIF : SANS;
  if (asp >= 1.4) {
    const wide = asp > 3;
    const hw = wide ? w * 0.3 : w * (A.heroW ?? 0.46);
    const hx = A.heroLeft ? (wide ? w * 0.03 : 0) : w - hw - (wide ? w * 0.03 : 0);
    hero(ctx, hx, h * 0.04, hw, h * 0.96, A, r);
    const tx = A.heroLeft ? hw + w * 0.04 : w * 0.05, tw = w - hw - w * 0.09;
    if (A.vhead) {
      // vertical catch copy next to the hero
      const n = head.length;
      head.forEach((l, i) => vtext(ctx, l, tx + tw - (i + 0.5) * h * 0.2, h * 0.08, h * 0.15, h * 0.74, { font, col: hc, stroke, shadow: 'rgba(0,0,0,0.35)' }));
      void n;
    } else {
      const lines = head.length;
      // wide banners: fit headline + sub between the top margin and the brand line
      const top = h * (A.tag ? 0.2 : 0.1), bottom = h * 0.7;
      const rows = lines * 1.15 + (A.sub ? 0.7 : 0);
      let fs = Math.min(h * (lines > 1 ? 0.17 : 0.22), (tw * 1.1) / Math.max(...head.map((l) => [...l].length)));
      if (wide) fs = Math.min(fs, (bottom - top) / rows);
      const y0 = wide ? top + ((bottom - top) - rows * fs) / 2 + fs * 0.575 : h * 0.26;
      head.forEach((l, i) => text(ctx, l, tx, y0 + i * fs * 1.15, fs, { font, col: hc, maxW: tw, stroke, shadow: 'rgba(0,0,0,0.35)' }));
      if (A.sub) text(ctx, A.sub, tx, y0 + (lines - 0.5) * fs * 1.15 + fs * 0.45, fs * 0.42, { col: A.subCol ?? hc, maxW: tw, weight: '600', stroke: stroke ? stroke : null, sw: 0.1 });
    }
    // brand block
    const by = h * (wide ? 0.8 : 0.82);
    let bx = tx;
    if (A.brandBox) { ctx.fillStyle = A.brandBox; ctx.fillRect(bx - 8, by - h * 0.08, Math.min(tw * 0.8, h * 1.3), h * 0.16); }
    bx += logo(ctx, bx, by, h * 0.09, A);
    text(ctx, A.brand, bx + 4, by, h * 0.085, { col: A.brandCol ?? '#fff', font: A.brandFont === 'jp' ? SANS : LAT, weight: '900', maxW: tw * 0.75 });
    if (A.price) burst(ctx, A.heroLeft ? hw * 0.82 : w - hw * 1.02, h * 0.68, h * 0.17, A.priceCol ?? '#e8201e', A.price[0], A.price[1]);
    if (A.tag) { ctx.fillStyle = A.tagBg ?? '#e8201e'; const tw2 = text(ctx, A.tag, -999, -999, h * 0.06, {}); ctx.fillRect(tx - 6, h * 0.06, tw2 + 16, h * 0.1); text(ctx, A.tag, tx + 2, h * 0.11, h * 0.06, { col: A.tagCol ?? '#fff', font: LAT, weight: '900' }); }
  } else {
    hero(ctx, 0, h * 0.02, w, h * 0.6, A, r);
    if (A.vhead) head.forEach((l, i) => vtext(ctx, l, w - (i + 0.5) * w * 0.16 - w * 0.03, h * 0.05, w * 0.13, h * 0.55, { font, col: hc, stroke, shadow: 'rgba(0,0,0,0.4)' }));
    const hy = h * 0.66;
    if (!A.vhead) {
      const fs = Math.min(w * 0.13, (w * 0.95) / Math.max(...head.map((l) => [...l].length)));
      head.forEach((l, i) => text(ctx, l, w / 2, hy + i * fs * 1.15, fs, { font, col: hc, align: 'center', maxW: w * 0.9, stroke, shadow: 'rgba(0,0,0,0.35)' }));
    }
    if (A.sub) text(ctx, A.sub, w / 2, h * 0.8, w * 0.06, { col: A.subCol ?? hc, align: 'center', maxW: w * 0.9, weight: '600' });
    if (A.price) burst(ctx, w * 0.24, h * 0.52, w * 0.17, A.priceCol ?? '#e8201e', A.price[0], A.price[1]);
    if (A.brandBox) { ctx.fillStyle = A.brandBox; ctx.fillRect(0, h * 0.86, w, h * 0.1); }
    text(ctx, A.brand, w / 2, h * 0.91, w * 0.09, { col: A.brandCol ?? '#fff', font: A.brandFont === 'jp' ? SANS : LAT, weight: '900', align: 'center', maxW: w * 0.85 });
    if (A.tag) text(ctx, A.tag, w / 2, h * 0.04, w * 0.06, { col: A.tagCol ?? '#fff', align: 'center', font: LAT, weight: '900' });
  }
  // the small print every Japanese ad carries
  if (A.warn) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, h - h * 0.05, w, h * 0.05);
    text(ctx, A.warn, w / 2, h - h * 0.025, h * 0.028, { align: 'center', col: 'rgba(255,255,255,0.85)', weight: '500', maxW: w * 0.95 });
  }
  ctx.restore();
}

const ALC = '飲酒は20歳になってから。飲酒運転は法律で禁止されています。妊娠中・授乳期の飲酒はやめましょう。';
const LOAN = '※ご利用は計画的に。審査があります。実質年率3.0%〜18.0%';
const IMG = '※画像はイメージです。';
// Every campaign: invented brands in the styles of real Tokyo street advertising.
export const ADS = [
  { bg: ['#4aa8ff', '#e8f6ff'], fx: ['rays'], hero: 'beer', ho: { col: '#c8a040', label: 'SORA DRY' }, head: ['キレ、極まる。'], sub: '辛口生ビール', brand: 'SORA DRY', logo: 'ring', headCol: '#0a2a5a', brandCol: '#0a2a5a', warn: ALC },
  { bg: ['#0e1a3a', '#1e3060'], fx: ['bokeh'], bokehCol: '255,210,120', hero: 'beer', ho: { col: '#d8b048', label: 'KIN MUGI' }, head: ['週末の、', 'ごほうび。'], brand: 'KIN MUGI PREMIUM', logo: 'sq', logoCol: '#d8b048', brandCol: '#e8c860', warn: ALC },
  { bg: ['#f4b440', '#ffe8b0'], fx: ['rays'], hero: 'highball', ho: { label: '山風' }, head: ['ハイボール、', 'はじめよう。'], brand: 'YAMAKAZE', headCol: '#4a2208', brandCol: '#4a2208', serif: true, warn: ALC },
  { bg: ['#e8f4e0', '#a8d898'], fx: ['leaves'], hero: 'bottles', ho: { liquid: '#7ab84a', cap: '#2a6a2a', labelCol: '#fff', lc: '#1a5a1a', label: '和' }, head: ['香り、', 'ひと息。'], sub: '国産茶葉100%', brand: 'なごみ緑茶', brandFont: 'jp', headCol: '#1a4a1a', brandCol: '#1a4a1a', serif: true, vhead: true },
  { bg: ['#3a2418', '#7a4a2a'], fx: ['bokeh'], hero: 'can', ho: { col: '#6a3a1e', label: 'GINZA', band: '#d8b070', drops: true }, head: ['朝の、ひと缶。'], sub: '微糖ブレンド', brand: 'GINZA COFFEE', logo: 'tri', brandCol: '#f0d8a8', headCol: '#fff4e0' },
  { bg: ['#111', '#2a2a2a'], fx: ['lightning'], hero: 'can', ho: { col: '#1a1a1a', label: 'ZAP!', band: '#ffe600', lc: '#ffe600' }, head: ['今夜も、全開。'], brand: 'ZAP! ENERGY', logo: 'tri', logoCol: '#ffe600', brandCol: '#ffe600', headCol: '#fff', tag: 'NEW', tagBg: '#ffe600', tagCol: '#111' },
  { bg: ['#1a7ad8', '#c8ecff'], fx: ['splash'], hero: 'bottle', ho: { liquid: '#a8dcff', cap: '#1a5ab8', labelCol: '#1a5ab8', lc: '#fff', label: 'AQUA ION' }, head: ['カラダに、', 'すっと。'], brand: 'AQUA ION', logo: 'wave', headCol: '#fff', brandCol: '#fff' },
  { bg: ['#ffe4ee', '#ffb8d0'], fx: ['bokeh'], hero: 'person', ho: { cloth: '#ffffff', style: 'long', smile: true }, head: ['全身脱毛、', 'はじめるなら今。'], price: ['5回', '¥59,800'], priceCol: '#e83a7a', brand: 'SHINE BEAUTY CLINIC', logo: 'ring', headCol: '#c8205a', brandCol: '#c8205a', warn: '※自由診療 ※施術にはリスク・副作用があります 新宿院 OPEN' },
  { bg: ['#ffe600', '#ffb800'], fx: ['dots'], dotCol: 'rgba(255,255,255,0.35)', hero: 'mascot', ho: { col: '#ff5a8a', hat: '#1a1a1a' }, head: ['バイト探しは、', 'ジョブポン！'], price: ['時給', '¥1,500〜'], priceCol: '#ff2a6a', brand: 'ジョブポン', brandFont: 'jp', headCol: '#1a1a1a', headStroke: '#fff', brandCol: '#1a1a1a' },
  { bg: ['#ff2a8a', '#7a2ad8'], bgDir: 'h', fx: ['grid'], hero: 'phone', ho: { screen: ['#ffffff', '#ffd0ec', '#ff9ad0'], ui: true }, head: ['5G 使い放題'], sub: '新プラン 月額2,980円〜', brand: 'TOKI mobile', logo: 'dot', headCol: '#fff' },
  { bg: ['#000', '#1a1a20'], fx: ['spot'], hero: 'phone', ho: { body: '#c8ccd0', screen: ['#1a0a3a', '#d84aff', '#ffb04a'], tilt: 0.08 }, head: ['光で、撮る。'], brand: 'AURA 15 PRO', logo: 'ring', tag: 'NEW', tagBg: '#fff', tagCol: '#000', heroLeft: true },
  { bg: ['#0a0a2a', '#3a2a6a'], fx: ['stars'], hero: 'anime', ho: { hair: '#c8d8ff', eye: '#3a8ad8', cloth: '#1a2a5a', style: 'long' }, head: ['劇場版', '星海のアルカ'], sub: '12.20 FRI 全国ロードショー', brand: 'STAR SEA ARCA', logo: 'tri', logoCol: '#ffd860', headCol: '#fff', brandCol: '#ffd860', heroLeft: true },
  { bg: ['#ffd0e8', '#c8e0ff'], bgDir: 'h', fx: ['sakura'], hero: 'group', ho: { n: 5, cloths: ['#ffffff', '#ffb0d0', '#b0d8ff', '#fff0a0', '#d0b0ff'], hairs: ['#2a1c14', '#5a3a22', '#1a1310', '#7a5636', '#3a2618'], style: 'long' }, heroW: 0.6, head: ['NEON BLOOM'], sub: 'NEW ALBUM 12.10 RELEASE', brand: 'LUMI☆LUMI', logo: 'dot', logoCol: '#ff5aa0', headCol: '#ff3a8a', subCol: '#5a3a8a', brandCol: '#5a3a8a' },
  { bg: ['#050510', '#2a0a3a'], fx: ['spot', 'confetti'], spotCol: '200,120,255', hero: 'person', ho: { cloth: '#111', style: 'short', hair: '#e8e8f0' }, head: ['WORLD TOUR', '2026'], sub: 'TOKYO DOME 2DAYS', brand: 'LUMINA', logo: 'tri', headCol: '#fff' },
  { bg: ['#3a0a0a', '#c8401a'], bgDir: 'r', fx: ['rays', 'fireworks'], rayCol: '#ffd860', hero: 'anime', ho: { hair: '#e8402a', eye: '#d8a020', cloth: '#2a2a3a', style: 'pony' }, head: ['大型アップデート'], sub: '10連ガチャ 毎日無料！', price: ['DL', '無料'], priceCol: '#e8a020', brand: 'DRAGON CHRONICLE', logo: 'tri', logoCol: '#ffd860', brandCol: '#ffd860', headCol: '#fff', headStroke: '#5a0a0a' },
  { bg: ['#111', '#2a1a14'], hero: 'bowl', ho: { broth: '#e8c890' }, head: ['濃厚豚骨、', '一杯入魂。'], brand: '麺屋 龍', brandFont: 'jp', headCol: '#fff', brandCol: '#e8261e', serif: true, logo: 'sq', logoCol: '#e8261e', vhead: true, warn: IMG },
  { bg: ['#ff8a1a', '#ffc04a'], fx: ['stripes'], hero: 'bowl', ho: { bowl: '#f4f0e4', broth: '#b8783a' }, head: ['牛めし、', 'うまい早い。'], price: ['並盛', '¥430'], priceCol: '#c81e1e', brand: 'ふじ屋', brandFont: 'jp', headCol: '#fff', headStroke: '#8a3a0a', brandCol: '#fff', brandBox: '#c81e1e', warn: IMG },
  { bg: ['#ffffff', '#d8f0e0'], hero: 'person', ho: { cloth: '#1aa05a', style: 'bob' }, head: ['はじめてなら', '30日間 利息0円'], sub: 'スマホで最短20分', brand: 'ミライキャッシング', brandFont: 'jp', headCol: '#0a6a3a', brandCol: '#fff', brandBox: '#1aa05a', logo: 'dot', warn: LOAN },
  { bg: ['#1a4ad8', '#4a8aff'], fx: ['dots'], hero: 'person', ho: { cloth: '#ffd21f', style: 'pony', smile: true }, head: ['話せる英語を、', '駅前で。'], price: ['入会金', '0円'], priceCol: '#ffb400', brand: 'SPEAK UP!', logo: 'sq', logoCol: '#ffd21f', headCol: '#fff' },
  { bg: ['#0a0e1a', '#2a3450'], fx: ['skyline', 'bokeh'], bokehCol: '255,220,150', hero: 'tower', ho: { col: '#6a7a90' }, head: ['駅徒歩3分、', '天空の住まい。'], sub: '新築分譲マンション モデルルーム公開中', brand: 'GRAN CIEL SHINJUKU', logo: 'tri', logoCol: '#d8b870', brandCol: '#d8b870', headCol: '#f4ecd8', serif: true, heroW: 0.32 },
  { bg: ['#9ad0e8', '#e8f0e0'], fx: ['mountains'], hero: 'none', head: ['週末は、', '箱根へ。'], sub: '特急ロマン号で新宿から85分', brand: '東都電鉄', brandFont: 'jp', headCol: '#fff', headStroke: '#2a4a5a', brandCol: '#fff', brandBox: '#c81e3a', serif: true, vhead: true, heroW: 0.3 },
  { bg: ['#ffe0e8', '#ff9ab8'], fx: ['bokeh'], hero: 'lipstick', ho: { cloth: '#1a1a1a', style: 'long', col: '#d81e4a', lip: '#d81e4a' }, head: ['うるおい、', '24時間。'], brand: 'LUMIÈRE', logo: 'ring', headCol: '#8a0a2a', brandCol: '#8a0a2a', serif: true },
  { bg: ['#c80a0a', '#ff4a1a'], bgDir: 'r', fx: ['rays', 'confetti'], rayCol: '#ffe600', hero: 'none', head: ['新台入替'], sub: '本日 10:00 OPEN', price: ['大放出', '!!'], priceCol: '#ffb400', brand: 'PACHINKO MARS', logo: 'dot', logoCol: '#ffe600', headCol: '#ffe600', headStroke: '#5a0000', brandCol: '#fff', heroW: 0.3 },
  { bg: ['#2a0a4a', '#7a1aa8'], fx: ['spot'], spotCol: '255,120,220', hero: 'mic', head: ['歌い放題、', 'ひとり30分¥100'], brand: 'カラオケ まねき', brandFont: 'jp', headCol: '#fff', headStroke: '#ff4ab8', brandCol: '#ffd21f' },
  { bg: ['#fff4e8', '#ffd8b0'], fx: ['dots'], dotCol: 'rgba(216,38,30,0.12)', hero: 'cup', head: ['3分で、', 'しあわせ。'], brand: 'MENTAMA', logo: 'dot', logoCol: '#d8261e', headCol: '#d8261e', brandCol: '#d8261e', warn: IMG },
  { bg: ['#18b8a0', '#0a6a5a'], fx: ['grid'], hero: 'scooter', ho: { col: '#18b8a0' }, head: ['おうちで、', 'なんでも。'], sub: '最短15分でお届け', brand: 'HAKOBUN', logo: 'wave', headCol: '#fff' },
  { bg: ['#1a0505', '#4a0a0a'], fx: ['bokeh'], bokehCol: '255,80,60', hero: 'person', ho: { cloth: '#111', style: 'short', smile: false, hair: '#111' }, head: ['東京ノワール'], sub: '今夜、独占配信スタート', brand: 'STREAMIX', logo: 'tri', logoCol: '#e8201e', brandCol: '#fff', headCol: '#fff', serif: true },
  { bg: ['#fff6d8', '#ffd890'], fx: ['bokeh'], hero: 'group', ho: { n: 3, cloths: ['#e8a040', '#6aa0d8', '#f4f0e4'] }, head: ['もしもの時も、', 'そばに。'], brand: 'ひだまり生命', brandFont: 'jp', headCol: '#6a3a0a', brandCol: '#6a3a0a', logo: 'dot', logoCol: '#f0a020' },
  { bg: ['#c8a020', '#8a1a0a'], fx: ['rays', 'stars'], rayCol: '#fff4b0', hero: 'none', head: ['1等・前後賞あわせて', '7億円'], sub: '年末ミラクル宝くじ 好評発売中', brand: 'MIRACLE LOTTERY', logo: 'ring', logoCol: '#fff4b0', headCol: '#fff', headStroke: '#6a0a0a', heroW: 0.2 },
  { bg: ['#f0f2f4', '#b8c0c8'], hero: 'car', ho: { col: '#e8eaee' }, head: ['新型 HIKARI EV', '誕生。'], sub: '航続距離 600km', brand: 'HIKARI MOTORS', logo: 'wave', logoCol: '#1a3a6a', headCol: '#1a2a3a', brandCol: '#1a3a6a', heroW: 0.55 },
  { bg: ['#1a0e06', '#4a2810'], fx: ['bokeh'], bokehCol: '255,180,90', hero: 'whisky', ho: { label: '琥珀' }, head: ['静かに、', '熟す。'], sub: 'シングルモルト 12年', brand: 'KOHAKU', logo: 'sq', logoCol: '#d8a050', brandCol: '#d8a050', headCol: '#f4e0c0', serif: true, vhead: true, warn: ALC },
  { bg: ['#c81e1e', '#ff6a3a'], fx: ['stripes'], hero: 'group', ho: { n: 2, cloths: ['#2a2a2a', '#f4f0e4'], style: 'bob' }, head: ['あたたかさ、', '進化。'], sub: 'HEAT+ 発熱インナー ¥1,290', brand: 'KASANE', logo: 'sq', headCol: '#fff' },
  { bg: ['#1a1a40', '#000010'], fx: ['spot', 'stars'], spotCol: '255,220,150', hero: 'person', ho: { cloth: '#d8b048', style: 'long', hair: '#111' }, head: ['ミュージカル', '夜光'], sub: '東京公演 1.10〜2.28', brand: 'YAKOU THE MUSICAL', logo: 'tri', logoCol: '#d8b048', brandCol: '#d8b048', headCol: '#fff', serif: true, heroLeft: true },
  { bg: ['#c8e8ff', '#ffd8f0'], bgDir: 'h', fx: ['sakura', 'stars'], hero: 'anime', ho: { hair: '#ff9ad0', eye: '#ff4a8a', cloth: '#ffffff', style: 'twin' }, head: ['星宮ルナ', '1st LIVE'], sub: '12.24 有明ホール', brand: 'HOSHIMIYA LUNA', logo: 'dot', logoCol: '#ff4a8a', headCol: '#ff3a8a', headStroke: '#fff', brandCol: '#5a3a8a' },
  { bg: ['#0a1a4a', '#3a1a6a'], fx: ['fireworks', 'stars'], hero: 'none', head: ['ようこそ、', '夢の島へ。'], sub: 'TOKYO SKYLAND 冬のナイトパレード', brand: 'TOKYO SKYLAND', logo: 'ring', logoCol: '#ffd860', headCol: '#fff', brandCol: '#ffd860', heroW: 0.25 },
  { bg: ['#f4f0e4', '#d8d0b8'], hero: 'sake', head: ['澄みきった、', '冬の味。'], sub: '純米大吟醸', brand: '月白', brandFont: 'jp', headCol: '#1a2a4a', brandCol: '#1a2a4a', serif: true, vhead: true, warn: ALC },
  { bg: ['#0a1420', '#1a3a5a'], fx: ['grid'], hero: 'person', ho: { cloth: '#1a1a1a', style: 'short', hair: '#111' }, head: ['ヒゲ脱毛、', '¥980から。'], brand: 'MEN\'S CLEAR CLINIC', logo: 'sq', logoCol: '#29d8ff', headCol: '#fff', brandCol: '#29d8ff', warn: '※自由診療 ※効果には個人差があります' },
  { bg: ['#111', '#2a2a2a'], fx: ['stripes'], stripeCol: '#ff7a1a', hero: 'person', ho: { cloth: '#ff7a1a', style: 'short' }, head: ['24時間、', '自分のために。'], price: ['入会金', '0円'], priceCol: '#ff7a1a', brand: 'FITNESS BOLD 24', logo: 'tri', logoCol: '#ff7a1a', headCol: '#fff', brandCol: '#ff7a1a' },
  { bg: ['#f8e8c8', '#e0b878'], fx: ['bokeh'], hero: 'person', ho: { cloth: '#f4ecd8', style: 'long', hair: '#3a2618' }, head: ['髪に、', 'ひかりを。'], brand: 'SILKA', logo: 'wave', logoCol: '#8a5a1a', headCol: '#5a3a0a', brandCol: '#5a3a0a', serif: true },
  { bg: ['#ffffff', '#e8f4ff'], hero: 'perfume', ho: { col: '#e07aa0' }, head: ['恋する、', '香り。'], sub: 'EAU DE PARFUM', brand: 'LUMIÈRE', logo: 'ring', logoCol: '#e07aa0', headCol: '#c8406a', brandCol: '#c8406a', serif: true },
];

// Campaigns that fit a portrait lightbox (people, bottles, vertical copy).
export const PORTRAIT = [7, 11, 33, 21, 3, 15, 30, 35, 37, 38, 8, 12, 18, 2, 26, 39];
// Campaigns for wide wall banners and screens.
export const WIDE = [0, 9, 19, 20, 28, 29, 34, 13];
