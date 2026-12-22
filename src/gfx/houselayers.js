// House and small-block walls in colour.
//
// Every wall here is painted almost white where the building's own paint goes: the city
// shader multiplies it with the building's colour (vertex colour, see world/palette.js), so one
// layer serves a navy, a sage and a butter-yellow house. What keeps its own colour whatever the
// house is painted (window frames, white trims, cedar boards, stone, plaster between timbers)
// is marked with keep(). The painted-in dirt is light: how grubby a wall is depends on the
// building, not on the texture.
import { weather, drips, units } from './weathering.js';

export function houseLayers({ S, windowCell, shade, light }) {
  const HALF = S / 2;
  const NEUTRAL = '#f1f0ec';
  // this area keeps the colour it is painted in
  const keep = (p, x, y, w, h) => { p.h.fillStyle = '#000'; p.h.fillRect(x, y, w, h); };
  const krect = (p, x, y, w, h, col, gloss = null) => { p.rect(x, y, w, h, col, gloss); keep(p, x, y, w, h); };
  const clean = (p, o = {}) => weather(p, { mottle: 0.05, grain: 0.045, dirt: 0.1, streak: 0.14, ...o });
  const shadowUnder = (p, x, y, w, k = 0.22, h = 5) => {
    const g = p.a.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, `rgba(20,20,30,${k})`); g.addColorStop(1, 'rgba(20,20,30,0)');
    p.a.fillStyle = g; p.a.fillRect(x, y, w, h);
  };
  // a window in a raised white (or coloured) surround
  function win(p, x, y, w, h, o = {}) {
    const t = o.trim ?? 0;
    if (t) {
      krect(p, x - t, y - t, w + t * 2, h + t * 2, o.trimCol ?? '#f6f4ee', 30);
      p.rect(x - t, y - t, w + t * 2, 1.5, 'rgba(255,255,255,0.5)');
      p.rect(x + w, y - t, 1.5, h + t * 2, 'rgba(0,0,0,0.12)');
      krect(p, x - t - 4, y + h + t, w + t * 2 + 8, 5, shade(o.trimCol ?? '#f6f4ee', 0.94), 30);
      shadowUnder(p, x - t - 4, y + h + t + 5, w + t * 2 + 8);
    } else shadowUnder(p, x - 2, y + h + 1, w + 4, 0.16, 4);
    windowCell(p, x, y, w, h, { kind: 'home', frame: '#e6e7e6', curtainChance: 0.75, ...o });
    // glazing bars
    if (o.muntin) {
      const [mx, my] = o.muntin, c = o.frame ?? '#f2f1ec';
      for (let i = 1; i < mx; i++) { p.rect(x + (w * i) / mx - 1, y + 2, 2, h - 4, c, 120); p.e.fillStyle = '#000'; p.e.fillRect(x + (w * i) / mx - 1, y + 2, 2, h - 4); }
      for (let i = 1; i < my; i++) { p.rect(x + 2, y + (h * i) / my - 1, w - 4, 2, c, 120); p.e.fillStyle = '#000'; p.e.fillRect(x + 2, y + (h * i) / my - 1, w - 4, 2); }
    }
  }
  // cedar boards (their own warm brown), across or upright
  const CEDAR = ['#b5743f', '#a9683a', '#c08048', '#9c5f35', '#b87a48', '#a5653c'];
  function boards(p, x, y, w, h, o = {}) {
    const r = p.rng, bw = o.bw ?? 12, cols = o.cols ?? CEDAR, up = o.up;
    keep(p, x, y, w, h);
    for (let t = 0; t < (up ? w : h) - 0.5; t += bw) {
      const c = r.pick(cols), n = Math.min(bw, (up ? w : h) - t);
      const bx = up ? x + t : x, by = up ? y : y + t, bw2 = up ? n : w, bh = up ? h : n;
      p.rect(bx, by, bw2, bh, shade(c, r.range(0.93, 1.07)), 26);
      // grain
      for (let k = 0; k < (up ? h : w) / 26; k++) {
        const l = r.range(16, 70), q = r.range(1, n - 2), s = r.next() * (up ? h : w);
        p.a.fillStyle = r.chance(0.6) ? 'rgba(60,28,10,0.16)' : 'rgba(255,220,170,0.14)';
        if (up) p.a.fillRect(bx + q, by + s, 1, Math.min(l, h - s)); else p.a.fillRect(bx + s, by + q, Math.min(l, w - s), 1);
      }
      if (up) { p.rect(bx, by, 1.5, bh, 'rgba(30,14,4,0.55)'); p.rect(bx + 1.5, by, 1, bh, 'rgba(255,230,190,0.16)'); }
      else { p.rect(bx, by, bw2, 1.5, 'rgba(30,14,4,0.55)'); p.rect(bx, by + 1.5, bw2, 1, 'rgba(255,230,190,0.16)'); }
    }
  }
  // soft trowel marks of a hand-finished render
  function trowel(p, x0, y0, w, h, n = 150, a = 0.05) {
    const r = p.rng, c = p.a;
    c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); c.lineWidth = 7;
    for (let i = 0; i < n; i++) {
      const x = x0 + r.next() * w, y = y0 + r.next() * h, R = r.range(14, 40), t = r.next() * 6.3;
      c.strokeStyle = r.chance(0.5) ? `rgba(255,255,255,${a * 1.6})` : `rgba(80,66,50,${a})`;
      c.beginPath(); c.arc(x, y, R, t, t + r.range(0.8, 1.9)); c.stroke();
    }
    c.restore();
  }
  // stone facing in random courses, in its own colours
  function ashlar(p, y0, h, cols) {
    const r = p.rng; keep(p, 0, y0, S, h); p.rect(0, y0, S, h, '#6f675c', 12);
    for (let y = y0; y < y0 + h - 2;) {
      const ch = Math.min(r.pick([16, 20, 24, 28]), y0 + h - y);
      const x1 = -r.range(0, 50);
      for (let x = x1; x < S;) {
        const w = Math.min(r.range(34, 92), S - x < 40 ? 200 : 999), f = r.range(0.9, 1.1);
        p.rect(x + 1, y + 1, w - 2, ch - 2, shade(r.pick(cols), f), 14);
        p.rect(x + 1, y + 1, w - 2, 1.5, 'rgba(255,255,255,0.22)'); p.rect(x + 1, y + ch - 2.5, w - 2, 1.5, 'rgba(0,0,0,0.22)');
        for (let k = 0; k < 3; k++) { p.a.fillStyle = r.chance(0.5) ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'; p.a.fillRect(x + r.next() * w * 0.7, y + 2 + r.next() * (ch - 6), r.range(6, 22), r.range(2, 6)); }
        x += w;
      }
      y += ch;
    }
  }

  const D = {};
  // painted lap siding with white window surrounds and corner boards
  D.lap = (p) => {
    p.rect(0, 0, S, S, NEUTRAL, 22);
    for (let y = 0; y < S; y += 16) {
      const g = p.a.createLinearGradient(0, y, 0, y + 16);
      g.addColorStop(0, 'rgba(0,0,0,0.05)'); g.addColorStop(0.3, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.05)');
      p.a.fillStyle = g; p.a.fillRect(0, y, S, 16);
      p.rect(0, y, S, 2, 'rgba(0,0,0,0.26)');
    }
    for (let k = 0; k < 9; k++) p.rect(p.rng.next() * S, p.rng.int(0, 31) * 16 + 2, 1.5, 14, 'rgba(0,0,0,0.16)');
    krect(p, 0, HALF - 10, S, 14, '#f6f4ee', 28); shadowUnder(p, 0, HALF + 4, S, 0.2, 6);
    const o = { trim: 9, frame: '#f2f1ec' };
    win(p, 52, 66, 152, 112, o); win(p, 330, 62, 104, 118, { ...o, muntin: [2, 3] });
    win(p, 58, HALF + 58, 140, 140, o); win(p, 344, HALF + 66, 76, 84, { ...o, muntin: [2, 2] });
    clean(p);
  };
  // trowelled render on a stone plinth, brown sashes
  D.render = (p) => {
    p.rect(0, 0, S, S, '#f3f0ea', 12);
    trowel(p, 0, 0, S, S, 260);
    p.rect(0, HALF - 2, S, 3, 'rgba(60,50,40,0.22)'); p.rect(0, HALF + 1, S, 1, 'rgba(255,255,255,0.3)');
    ashlar(p, S - 40, 40, ['#a89c8a', '#988b78', '#b5a996', '#8c8273']);
    p.rect(0, S - 42, S, 3, 'rgba(255,255,255,0.35)');
    const o = { frame: '#5d4636', glass: '#46565f' };
    const band = (x, y, w) => { krect(p, x - 8, y, w + 16, 9, '#b0623e', 40); for (let k = x - 8; k < x + w + 8; k += 16) p.rect(k, y, 1.5, 9, 'rgba(0,0,0,0.3)'); p.rect(x - 8, y, w + 16, 1.5, 'rgba(255,255,255,0.25)'); shadowUnder(p, x - 8, y + 9, w + 16); };
    win(p, 58, 70, 140, 106, o); band(58, 178, 140); win(p, 322, 70, 118, 106, o); band(322, 178, 118);
    win(p, 50, HALF + 56, 156, 128, o); band(50, HALF + 186, 156); win(p, 340, HALF + 62, 84, 96, o); band(340, HALF + 160, 84);
    clean(p, { mottle: 0.07, grain: 0.09, speck: 0.07 });
  };
  // steel ribs in the house colour, with a cedar-lined recess
  D.rib = (p) => {
    p.rect(0, 0, S, S, '#e4e5e6', 66);
    for (let x = 0; x < S; x += 12) { p.rect(x, 0, 2.5, S, 'rgba(0,0,0,0.3)'); p.rect(x + 2.5, 0, 1.5, S, 'rgba(255,255,255,0.5)'); p.rect(x + 8, 0, 4, S, 'rgba(0,0,0,0.06)'); }
    p.rect(0, HALF - 3, S, 5, 'rgba(0,0,0,0.28)'); p.rect(0, HALF + 2, S, 1.5, 'rgba(255,255,255,0.35)');
    boards(p, 292, HALF + 8, 176, 248, { up: false, bw: 14 });
    p.rect(292, HALF + 8, 176, 12, 'rgba(0,0,0,0.35)'); p.rect(292, HALF + 8, 5, 248, 'rgba(0,0,0,0.3)');
    const o = { frame: '#26282b', frameW: 4, glass: '#3e4c56', trim: 0 };
    win(p, 60, 72, 136, 112, o); win(p, 306, 72, 150, 88, o);
    win(p, 66, HALF + 70, 126, 118, o); win(p, 330, HALF + 66, 100, 92, o);
    clean(p, { mottle: 0.03, grain: 0.03, dirt: 0.07, streak: 0.16, tint: [0.85, 0.85, 0.84] });
  };
  // two-tone: stone-faced ground floor, painted panels above, a white band between
  D.duo = (p) => {
    p.rect(0, 0, S, S, NEUTRAL, 24);
    for (let y = 0; y < HALF; y += 42.6) { p.rect(0, y, S, 2, 'rgba(0,0,0,0.16)'); p.rect(0, y + 2, S, 1, 'rgba(255,255,255,0.4)'); }
    for (let x = 0; x < S; x += 128) { p.rect(x, 0, 1.5, HALF, 'rgba(0,0,0,0.12)'); }
    ashlar(p, HALF, HALF, ['#c9b79c', '#b8a486', '#d6c7ae', '#a99372', '#c2ab88']);
    krect(p, 0, HALF - 12, S, 18, '#f7f5f0', 30); p.rect(0, HALF - 12, S, 2, 'rgba(255,255,255,0.7)'); shadowUnder(p, 0, HALF + 6, S, 0.35, 8);
    const o = { frame: '#4a3c32', trim: 6, trimCol: '#f7f5f0' };
    win(p, 60, 62, 136, 112, o); win(p, 316, 74, 60, 92, o); win(p, 396, 74, 60, 92, o);
    win(p, 48, HALF + 60, 160, 136, o); win(p, 342, HALF + 64, 84, 90, o);
    clean(p);
  };
  // smooth painted wall with a full-height strip of cedar round the stair windows
  D.cedar = (p) => {
    p.rect(0, 0, S, S, '#f4f3ef', 20);
    for (const y of [0, HALF]) { p.rect(0, y, 286, 2, 'rgba(0,0,0,0.2)'); p.rect(0, y + 2, 286, 1, 'rgba(255,255,255,0.4)'); }
    p.rect(142, 0, 1.5, S, 'rgba(0,0,0,0.14)');
    boards(p, 286, 0, 190, S, { bw: 12.8 });
    p.rect(284, 0, 3, S, 'rgba(0,0,0,0.35)'); p.rect(476, 0, 4, S, 'rgba(0,0,0,0.3)');
    const o = { frame: '#2b2c2e', frameW: 4, glass: '#42525c' };
    win(p, 46, 74, 150, 96, o); win(p, 312, 52, 138, 136, o);
    win(p, 46, HALF + 62, 156, 134, o); win(p, 330, HALF + 68, 98, 76, o);
    clean(p, { mottle: 0.04 });
  };
  // brick in running bond, white lintels, small-paned white windows
  D.brick = (p) => {
    units(p, { w: S / 16, h: 11.13, bond: true, grout: 2, groutCol: '#d9d4cb', cols: ['#e6e3df', '#d3cfca', '#f2efea', '#c2bdb7', '#dcd7d0', '#eceae5'], vary: 0.07, gloss: 16, groutGloss: 8 });
    krect(p, 0, HALF - 9, S, 14, '#f3efe6', 26); shadowUnder(p, 0, HALF + 5, S, 0.25, 6);
    const o = { frame: '#f3f1ea' };
    const lint = (x, y, w) => { krect(p, x - 10, y - 14, w + 20, 13, '#f3efe6', 26); krect(p, x + w / 2 - 6, y - 18, 12, 18, '#fbf8f0', 26); shadowUnder(p, x - 10, y - 1, w + 20, 0.2, 3); krect(p, x - 8, y + 1, w + 16, 1, '#f3efe6'); };
    for (const [x, y, w, h, m] of [[66, 64, 124, 122, [4, 3]], [330, 64, 106, 122, [3, 3]], [58, HALF + 60, 140, 134, [4, 3]], [340, HALF + 66, 84, 92, [2, 3]]]) {
      lint(x, y, w); win(p, x, y, w, h, { ...o, muntin: m, mullion: false });
      krect(p, x - 8, y + h, w + 16, 8, '#efeae0', 26); shadowUnder(p, x - 8, y + h + 8, w + 16);
    }
    clean(p, { mottle: 0.08, grain: 0.08 });
  };
  // cream house whose shutters, bands and base take the colour
  D.shutter = (p) => {
    krect(p, 0, 0, S, S, '#f6ecd6', 14);
    trowel(p, 0, 0, S, S, 220, 0.045);
    const tintArea = (x, y, w, h) => { p.h.fillStyle = '#fff'; p.h.fillRect(x, y, w, h); };
    const trect = (x, y, w, h, col = '#f0efeb', g = 34) => { p.rect(x, y, w, h, col, g); tintArea(x, y, w, h); };
    trect(0, HALF - 12, S, 16); p.rect(0, HALF - 12, S, 1.5, 'rgba(255,255,255,0.4)'); shadowUnder(p, 0, HALF + 4, S, 0.2, 5);
    trect(0, S - 34, S, 34, '#dcdad4'); p.rect(0, S - 34, S, 2, 'rgba(255,255,255,0.45)');
    const louvre = (x, y, w, h) => {
      trect(x, y, w, h, '#efeeea'); p.rect(x, y, w, 2, 'rgba(255,255,255,0.5)');
      for (let k = y + 6; k < y + h - 6; k += 6) { if (Math.abs(k - (y + h / 2)) < 5) continue; p.rect(x + 5, k, w - 10, 2.5, 'rgba(0,0,0,0.3)'); p.rect(x + 5, k + 2.5, w - 10, 1.5, 'rgba(255,255,255,0.3)'); }
      p.rect(x, y, 1, h, 'rgba(0,0,0,0.25)'); p.rect(x + w - 2, y, 2, h, 'rgba(0,0,0,0.25)'); shadowUnder(p, x, y + h, w + 2, 0.2, 4);
    };
    for (const [x, y, w, h, m] of [[84, 60, 92, 124, [2, 3]], [340, 60, 92, 124, [2, 3]], [78, HALF + 54, 104, 140, [2, 3]], [350, HALF + 62, 72, 88, [2, 2]]]) {
      win(p, x, y, w, h, { frame: '#f7f4ea', muntin: m, mullion: false }); louvre(x - 38, y - 3, 34, h + 6); louvre(x + w + 4, y - 3, 34, h + 6);
      krect(p, x - 4, y + h + 2, w + 8, 6, '#c5785a', 34); shadowUnder(p, x - 4, y + h + 8, w + 8);
    }
    clean(p, { mottle: 0.05, grain: 0.07, speck: 0.05 });
  };
  // half-timbered: cream plaster kept between timbers in the house colour
  D.timber = (p) => {
    krect(p, 0, 0, S, S, '#f4ead4', 10);
    trowel(p, 0, 0, S, S, 150, 0.04);
    const beam = (x, y, w, h) => {
      p.rect(x, y, w, h, '#e9e4dc', 24); p.h.fillStyle = '#fff'; p.h.fillRect(x, y, w, h);
      p.rect(x, y, w, 1.5, 'rgba(255,255,255,0.35)'); if (w > h) shadowUnder(p, x, y + h, w, 0.28, 5); else p.rect(x + w, y, 3, h, 'rgba(20,10,0,0.16)');
      for (let k = 0; k < 5; k++) { const t = p.rng.next(); if (w > h) p.rect(x + t * w, y + 2 + p.rng.next() * (h - 5), Math.min(60, w * (1 - t)), 1, 'rgba(0,0,0,0.2)'); else p.rect(x + 2 + p.rng.next() * (w - 5), y + t * h, 1, Math.min(60, h * (1 - t)), 'rgba(0,0,0,0.2)'); }
    };
    const brace = (x0, y0, x1, y1) => { for (const [c, col] of [[p.a, '#e4dfd6'], [p.h, '#fff'], [p.g, '#181818']]) { c.strokeStyle = col; c.lineWidth = 11; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } };
    for (const f of [0, HALF]) {
      const wins = f ? [[40, 74, 156, 120], [320, 82, 118, 84]] : [[44, 66, 148, 116], [316, 66, 126, 116]];
      if (f) { brace(216, f + 246, 270, f + 150); brace(500, f + 246, 454, f + 160); } else { brace(212, f + 22, 266, f + 120); brace(498, f + 22, 452, f + 120); }
      for (const [x, y, w, h] of wins) {
        win(p, x, f + y, w, h, { frame: '#4a3626', glass: '#4a5458', muntin: [Math.round(w / 38), 2], mullion: false });
        beam(x - 12, f + y - 12, w + 24, 11); beam(x - 12, f + y + h + 1, w + 24, 11);
      }
      for (const x of [0, 20 + 190, 268, 454]) beam(x, f + 10, 13, 246);
      beam(0, f, S, 14); beam(0, f + 208 + (f ? 18 : 0), S, 10);
    }
    clean(p, { mottle: 0.05, grain: 0.07, speck: 0.04 });
  };
  // Japanese side wall: coloured plaster over a wainscot of charred cedar
  D.wainscot = (p) => {
    p.rect(0, 0, S, S, '#f4efe4', 10);
    trowel(p, 0, 0, S, 300, 160, 0.045);
    boards(p, 0, 292, S, S - 292, { up: true, bw: 17, cols: ['#3b322c', '#443a33', '#332b27', '#4b4038', '#3a302a'] });
    for (let x = 0; x < S; x += 34) { p.rect(x + 14, 292, 5, S - 292, 'rgba(20,14,10,0.6)'); p.rect(x + 14, 292, 1, S - 292, 'rgba(255,230,200,0.14)'); }
    const rail = (y, h) => { krect(p, 0, y, S, h, '#4a392c', 24); p.rect(0, y, S, 1.5, 'rgba(255,230,200,0.22)'); shadowUnder(p, 0, y + h, S, 0.3, 6); };
    rail(284, 12); rail(0, 13); rail(S - 12, 12); rail(HALF - 34, 7);
    for (const x of [0, 254]) { krect(p, x, 0, 11, 292, '#4a392c', 24); p.rect(x + 11, 13, 3, 272, 'rgba(20,10,0,0.14)'); }
    const o = { frame: '#54402f', glass: '#4c565a' };
    win(p, 76, 78, 116, 92, { ...o, muntin: [4, 1], mullion: false }); win(p, 336, 78, 96, 92, { ...o, muntin: [4, 1], mullion: false });
    win(p, 330, HALF + 74, 108, 86, { ...o, bars: 9, barCol: '#5a4433' });
    clean(p, { mottle: 0.06, grain: 0.07, speck: 0.05 });
  };
  // town-house front: red-brown lattice before the paper windows, plaster in the house colour
  D.lattice = (p) => {
    const r = p.rng;
    p.rect(0, 0, S, S, '#f3ede0', 10);
    trowel(p, 0, 0, S, S, 120, 0.04);
    const WOOD = '#7c3b2a', LW = (c, f = 1) => shade(c, f);
    const post = (x, y, w, h, c = WOOD) => { krect(p, x, y, w, h, c, 24); p.rect(x, y, w, 1.5, 'rgba(255,220,190,0.25)'); p.rect(x, y, 1.5, h, 'rgba(255,220,190,0.18)'); };
    for (let f = 0; f < 2; f++) for (let b = 0; b < 2; b++) {
      const X = b * HALF, Y = f * HALF, x = X + 34, y = Y + 52, w = 188, h = 150;
      krect(p, x, y, w, h, '#f3e6c6', 10);
      light(p, x, y, w, h, '#ffc884', r.next() * 0.8);
      post(x - 10, y - 10, w + 20, 10); post(x - 10, y + h, w + 20, 12); post(x - 10, y, 10, h); post(x + w, y, 10, h);
      for (let k = 7; k < w; k += 15) { post(x + k, y, 6, h, LW(WOOD, r.range(0.92, 1.08))); p.e.fillStyle = '#000'; p.e.fillRect(x + k, y, 6, h); }
      for (const yy of [y + h * 0.33, y + h * 0.67]) { post(x, yy, w, 4); p.e.fillStyle = '#000'; p.e.fillRect(x, yy, w, 4); }
      shadowUnder(p, x - 10, y + h + 12, w + 20, 0.3, 7);
      post(X, Y, 13, HALF); post(X, Y, HALF, 14); post(X, Y + HALF - 20, HALF, 12);
      shadowUnder(p, X, Y + 14, HALF, 0.25, 6);
    }
    clean(p, { mottle: 0.05, grain: 0.06 });
  };
  // sheet-copper shopfront: folded shingles, moulded cornices, tall cream windows
  D.copper = (p) => {
    const r = p.rng, c = p.a, q = 32;
    p.rect(0, 0, S, S, '#dfe2df', 40);
    for (let j = -1; j < S / 16 + 1; j++) for (let i = -1; i < S / q + 1; i++) {
      const x = i * q + (j % 2 ? q / 2 : 0), y = j * 16, f = r.range(0.86, 1.1);
      c.fillStyle = shade('#dfe2df', f); c.beginPath(); c.moveTo(x + q / 2, y - 16); c.lineTo(x + q, y); c.lineTo(x + q / 2, y + 16); c.lineTo(x, y); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + q / 2, y + 16); c.lineTo(x + q, y); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y + 1.5); c.lineTo(x + q / 2, y - 14); c.stroke();
    }
    const cornice = (y, h) => { for (let k = 0; k < h; k++) p.rect(0, y + k, S, 1, shade('#dfe2df', 0.72 + 0.4 * Math.abs(Math.sin(k * 0.55)))); shadowUnder(p, 0, y + h, S, 0.4, 9); for (let x = 6; x < S; x += 22) p.rect(x, y + h - 8, 10, 7, 'rgba(0,0,0,0.25)'); };
    cornice(0, 22); cornice(HALF, 22);
    for (const f of [0, HALF]) for (const x of [48, 304]) {
      p.rect(x - 14, f + 46, 188, 152, '#e9ece8', 40); p.rect(x - 14, f + 46, 188, 2, 'rgba(255,255,255,0.5)'); p.rect(x - 8, f + 52, 176, 140, 'rgba(0,0,0,0.16)');
      win(p, x, f + 58, 76, 130, { frame: '#efe4c8', muntin: [2, 3], mullion: false }); win(p, x + 84, f + 58, 76, 130, { frame: '#efe4c8', muntin: [2, 3], mullion: false });
      p.rect(x - 18, f + 196, 196, 7, '#e9ece8', 40); shadowUnder(p, x - 18, f + 203, 196, 0.35, 6);
      for (const [dx, dy] of [[-14, 0], [174, 0]]) p.rect(x + dx, f + 46 + dy, 3, 152, 'rgba(0,0,0,0.2)');
    }
    clean(p, { mottle: 0.12, grain: 0.05, dirt: 0.12, streak: 0.3, tint: [0.7, 0.72, 0.66] });
  };
  // small glazed tiles, every one a slightly different shade of the house colour
  D.glaze = (p) => {
    units(p, { w: S / 48, h: S / 24, grout: 1.4, groutCol: '#a9a8a4', cols: ['#e8e8e6', '#cfd0ce', '#f7f7f5', '#b8b9b8', '#dcdddb', '#f0f0ee', '#c6c8c7'], vary: 0.08, gloss: 82, groutGloss: 14 });
    const third = S / 3, o = { frame: '#eceae4', frameW: 4 };
    for (let f = 0; f < 3; f++) {
      const y = f * third;
      krect(p, 0, y, S, 9, '#f2efe8', 30); shadowUnder(p, 0, y + 9, S, 0.3, 5);
      for (let b = 0; b < 3; b++) { const x = b * third + 30, w = 110, yy = y + 42; krect(p, x - 6, yy - 6, w + 12, 96, '#f2efe8', 34); win(p, x, yy, w, 84, o); shadowUnder(p, x - 6, yy + 90, w + 12, 0.28, 5); }
    }
    clean(p, { mottle: 0.04, grain: 0.03, dirt: 0.1, streak: 0.18 });
  };
  // white frame grid with coloured panels under the windows
  D.blocks = (p) => {
    const q = S / 4;
    krect(p, 0, 0, S, S, '#f5f3ee', 24);
    const tintArea = (x, y, w, h) => { p.h.fillStyle = '#fff'; p.h.fillRect(x, y, w, h); };
    for (let f = 0; f < 4; f++) for (let b = 0; b < 4; b++) {
      const x = b * q, y = f * q;
      p.rect(x, y, 10, q, '#fbfaf6', 24); p.rect(x + 10, y, 2.5, q, 'rgba(0,0,0,0.22)');
      p.rect(x, y + q - 12, q, 12, '#fbfaf6', 24); p.rect(x, y + q - 12, q, 1.5, 'rgba(0,0,0,0.12)'); shadowUnder(p, x + 10, y, q - 10, 0.24, 5);
      const py = y + 76; p.rect(x + 13, py, q - 15, 40, '#f1f0ed', 44); tintArea(x + 13, py, q - 15, 40); p.rect(x + 13, py, q - 15, 1.5, 'rgba(255,255,255,0.5)'); p.rect(x + 13 + (q - 15) / 2, py, 1.5, 40, 'rgba(0,0,0,0.16)');
      win(p, x + 14, y + 16, q - 18, 58, { kind: (b + f * 3) % 5 ? 'home' : 'office', frame: '#d4d6d8' });
    }
    clean(p, { mottle: 0.04, dirt: 0.1, streak: 0.16 });
  };
  // plain painted wall with white window surrounds and a darker string course
  D.painted = (p) => {
    const fh = S / 4, bw = S / 3;
    p.rect(0, 0, S, S, '#f3f2ee', 20);
    trowel(p, 0, 0, S, S, 130, 0.03);
    for (let f = 0; f < 4; f++) {
      const y = f * fh;
      p.rect(0, y + fh - 9, S, 9, 'rgba(0,0,0,0.13)', 20); p.rect(0, y + fh - 9, S, 1.5, 'rgba(255,255,255,0.45)'); shadowUnder(p, 0, y, S, 0.18, 4);
      for (let b = 0; b < 3; b++) win(p, b * bw + 38, y + 30, bw - 76, 68, { frame: '#e9e8e4', trim: 6, trimCol: '#faf8f2' });
    }
    clean(p, { mottle: 0.05, grain: 0.05, speck: 0.03 });
  };
  // light roof tiles that take a colour (terracotta, teal, wine, moss ...)
  D.roofTile = (p) => {
    const r = p.rng, base = '#d6d2cb';
    p.rect(0, 0, S, S, shade(base, 0.55), 80);
    const rows = 12, cols = 10, rh = S / rows, cw = S / cols;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const gr = p.a.createLinearGradient(x * cw, 0, x * cw + cw, 0), f = r.range(0.86, 1.1);
        gr.addColorStop(0, shade(base, 0.66 * f)); gr.addColorStop(0.45, shade(base, 1.12 * f)); gr.addColorStop(1, shade(base, 0.72 * f));
        p.a.fillStyle = gr; p.a.fillRect(x * cw, y * rh, cw, rh - 3);
        p.a.fillStyle = 'rgba(255,255,255,0.14)'; p.a.fillRect(x * cw + cw * 0.3, y * rh + 3, cw * 0.25, rh - 10);
      }
      p.rect(0, y * rh + rh - 4, S, 4, shade(base, 0.42));
    }
    p.gloss(0, 0, S, S, 84);
    weather(p, { mottle: 0.1, grain: 0.05, dirt: 0.14, streak: 0.12, protect: false });
  };
  // open-corridor side of a block: painted steel doors in bright colours, pale walls
  const DOORS = ['#2f7f86', '#c9583d', '#d99a2b', '#34557f', '#5b8a5a', '#8c5a38', '#b8464f', '#6d5a8c'];
  D.corridor = (p) => {
    const r = p.rng;
    p.rect(0, 0, S, S, '#f2f0ea', 16);
    trowel(p, 0, 0, S, S, 90, 0.025);
    for (let f = 0; f < 4; f++) for (let b = 0; b < 2; b++) {
      const x0 = b * 256, y0 = f * 128, dc = DOORS[(f * 3 + b * 5) % DOORS.length];
      krect(p, x0 + 25, y0 + 17, 72, 111, '#dad8d2', 50);
      p.rect(x0 + 30, y0 + 22, 62, 106, shade(dc, 0.82), 60);
      p.rect(x0 + 34, y0 + 26, 54, 98, dc, 60); p.rect(x0 + 34, y0 + 26, 54, 2, shade(dc, 1.35)); p.rect(x0 + 40, y0 + 34, 6, 84, shade(dc, 1.18), 60);
      p.rect(x0 + 80, y0 + 70, 6, 12, '#e4e4e2', 160); p.rect(x0 + 56, y0 + 92, 20, 5, '#e2e0da', 100);
      p.rect(x0 + 120, y0 + 40, 90, 46, '#b3c4cc', 160); keep(p, x0 + 120, y0 + 40, 90, 46);
      light(p, x0 + 122, y0 + 42, 86, 42, r.pick(['#ffd9a0', '#ffcf8a', '#ffe2b8', '#fff0d0']), r.next());
      p.rect(x0 + 116, y0 + 36, 98, 4, '#e2e3e2', 120); p.rect(x0 + 116, y0 + 86, 98, 4, '#cfd1d0', 120); p.rect(x0 + 116, y0 + 36, 4, 54, '#e2e3e2', 120); p.rect(x0 + 210, y0 + 36, 4, 54, '#cfd1d0', 120);
      for (let k = 0; k < 5; k++) p.rect(x0 + 120, y0 + 46 + k * 8, 90, 2, '#e6e8e8', 130);
      krect(p, x0 + 225, y0 + 48, 22, 34, '#d2d0c8', 40); p.rect(x0 + 228, y0 + 54, 16, 10, '#2a2c2e', 200);
      krect(p, x0 + 102, y0 + 62, 10, 16, '#eeeeea', 60); p.rect(x0 + 105, y0 + 70, 4, 4, '#c04030');
      p.rect(x0 + 50, y0 + 8, 20, 8, '#fff6dd', 100); light(p, x0 + 50, y0 + 8, 20, 8, '#fff2cc', 0.02);
    }
    clean(p, { mottle: 0.06, dirt: 0.14, streak: 0.18 });
    for (let f = 0; f < 4; f++) for (let b = 0; b < 2; b++) drips(p, b * 256 + 120, f * 128 + 91, 90, r.range(8, 22), 0.06);
  };
  // wall behind the balconies: pale, with a coloured panel between the flats
  D.balcony = (p) => {
    p.rect(0, 0, S, S, '#f4f2ec', 20);
    for (let f = 0; f < 4; f++) for (let b = 0; b < 2; b++) {
      const x = b * 256, y = f * 128;
      windowCell(p, x + 30, y + 18, 196, 100, { kind: 'home', frame: '#dcdedf', curtainChance: 0.85, glass: '#4d6170' });
      p.rect(x + 24, y + 12, 208, 6, 'rgba(255,255,255,0.4)'); shadowUnder(p, x, y, 256, 0.22, 6);
      p.rect(x, y, 9, 128, 'rgba(0,0,0,0.12)'); p.rect(x + 9, y, 1.5, 128, 'rgba(255,255,255,0.4)');
    }
    clean(p, { dirt: 0.12, streak: 0.16 });
  };
  return D;
}
