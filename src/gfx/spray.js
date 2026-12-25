// Spray paint, drawn the way a hand moves: letters are strokes, not a typeface. Three kinds: a tag
// (one line, one can), a throw-up (fat soft letters, two cans) and a piece (hard letters with a
// block of shadow behind them). And a wall where years of them lie on top of each other.
const Z = {
  A: [[0, 1, .45, 0, .95, 1], [.2, .62, .8, .6]], B: [[.1, 1, .1, 0, .75, .12, .75, .4, .12, .48, .88, .62, .8, .95, .1, 1]], C: [[.9, .15, .4, 0, .05, .5, .4, 1, .95, .85]], D: [[.1, 1, .1, 0, .7, .1, .95, .5, .7, .9, .1, 1]],
  E: [[.9, .05, .15, .05, .1, .5, .1, .97, .95, .95], [.1, .5, .7, .48]], F: [[.9, .05, .15, .05, .1, 1], [.1, .5, .7, .48]], G: [[.9, .15, .4, 0, .05, .5, .4, 1, .9, .9, .9, .55, .55, .55]], H: [[.1, 0, .1, 1], [.1, .52, .9, .46], [.9, 0, .9, 1]],
  I: [[.5, 0, .5, 1]], J: [[.8, 0, .8, .7, .5, 1, .1, .8]], K: [[.1, 0, .1, 1], [.9, 0, .15, .55, .95, 1]], L: [[.1, 0, .1, .95, .9, .95]], M: [[.05, 1, .15, 0, .5, .6, .85, 0, .95, 1]], N: [[.1, 1, .1, 0, .9, 1, .9, 0]],
  O: [[.5, 0, .06, .35, .1, .8, .5, 1, .9, .8, .95, .35, .5, 0]], P: [[.1, 1, .1, 0, .8, .1, .85, .4, .1, .55]], R: [[.1, 1, .1, 0, .8, .1, .85, .4, .1, .55, .95, 1]], S: [[.9, .12, .4, 0, .1, .25, .5, .48, .9, .72, .55, 1, .05, .88]],
  T: [[.02, .06, .98, .02], [.5, .04, .5, 1]], U: [[.1, 0, .1, .75, .45, 1, .9, .75, .9, 0]], V: [[.05, 0, .5, 1, .95, 0]], W: [[.02, 0, .25, 1, .5, .4, .75, 1, .98, 0]], X: [[.05, 0, .95, 1], [.95, 0, .05, 1]], Y: [[.05, 0, .5, .5, .95, 0], [.5, .5, .5, 1]],
  Z: [[.05, .04, .95, .04, .05, .96, .95, .96]], '!': [[.5, 0, .5, .66], [.5, .94, .5, 1]],
};
export const WORDS = ['KAZE', 'RYO', 'ZEN', 'NEO', 'SKY', 'OZ', 'MOMO', 'RISE', 'WAVE', 'DUST', 'KOI', 'ONI', 'HEX', 'NUL', 'YORU', 'SABI', 'KURO', 'AME', 'DOKU', 'NEMU', 'VEX', 'RAKU'];
// cans that have been on the wall for a while
const DARK = ['#17161a', '#1c1a1c', '#241c22', '#1a2230'], LOUD = ['#a83a34', '#3a5a86', '#2f7a68', '#b8923a', '#7a4a86', '#b06a3a', '#4a7a3e', '#a8506e', '#4a8a96'], PALE = ['#d8d4c6', '#b8bcc0', '#c8c2ae', '#e0dccf'];

// the strokes of a word in a box: [[x, y, x, y ..] ..] · slant, bounce: how far letters sit up and down
function lines(word, w, h, r, { slant = 0, bounce = 0.1, over = 0.06, turn = 0 } = {}) {
  const L = [], wide = [...word].map((c) => ({ I: 0.45, '!': 0.35, M: 1.2, W: 1.25 })[c] || 1), sum = wide.reduce((a, b) => a + b, 0), u = w / sum; let x = 0;
  [...word].forEach((c, i) => {
    const k = wide[i] * u, dy = (r.next() - 0.5) * 2 * bounce * h, sc = 1 + (r.next() - 0.5) * bounce, a = turn * (r.next() - 0.5), ca = Math.cos(a), sa = Math.sin(a);
    for (const P of Z[c] || Z.O) { const Q = []; for (let j = 0; j < P.length; j += 2) { let X = (P[j] - 0.5) * k * (1 + over) + (r.next() - 0.5) * k * 0.07, Y = (P[j + 1] - 0.5) * h * sc + (r.next() - 0.5) * h * 0.05; const X2 = X * ca - Y * sa; Y = X * sa + Y * ca; X = X2 - slant * Y; Q.push(x + k / 2 + X, h / 2 + dy + Y); } L.push(Q); }
    x += k;
  });
  return L;
}
function trace(g, P, round) {
  g.beginPath(); g.moveTo(P[0], P[1]);
  if (!round) { for (let i = 2; i < P.length; i += 2) g.lineTo(P[i], P[i + 1]); return; }
  for (let i = 2; i < P.length - 2; i += 2) g.quadraticCurveTo(P[i], P[i + 1], (P[i] + P[i + 2]) / 2, (P[i + 1] + P[i + 3]) / 2);
  g.lineTo(P[P.length - 2], P[P.length - 1]);
}
const stroke = (g, L, col, w, round, dx = 0, dy = 0) => { g.strokeStyle = col; g.lineWidth = w; g.save(); g.translate(dx, dy); for (const P of L) { trace(g, P, round); g.stroke(); } g.restore(); };
// paint that ran down
function drips(g, L, col, r, n, len, w = 2.4) { g.strokeStyle = col; for (let i = 0; i < n; i++) { const P = L[Math.floor(r.next() * L.length)], j = Math.floor(r.next() * (P.length / 2)) * 2; g.lineWidth = w * r.range(0.6, 1.2); g.beginPath(); g.moveTo(P[j], P[j + 1]); g.lineTo(P[j] + r.range(-1, 1), P[j + 1] + len * r.range(0.3, 1)); g.stroke(); } }

export function tag(g, w, h, r, col, word = r.pick(WORDS)) {
  const c = col || r.pick(r.chance(0.62) ? DARK : r.chance(0.5) ? PALE : LOUD), H = h * r.range(0.46, 0.6), W = Math.min(w * 0.8, H * word.length * r.range(0.62, 0.85)), lw = h * r.range(0.045, 0.085);
  g.save(); g.lineCap = g.lineJoin = 'round'; g.translate(w / 2 - W / 2, h * 0.2 + r.range(-0.03, 0.05) * h); g.rotate(r.range(-0.16, 0.05));
  const L = lines(word, W, H, r, { slant: r.range(0.15, 0.5), bounce: 0.16, over: 0.24 }); stroke(g, L, c, lw, 1);
  // the hand goes on: a line under it, a halo, a crown, an arrow
  const q = r.next(); g.strokeStyle = c; g.lineWidth = lw * 0.9; g.beginPath();
  if (q < 0.4) { g.moveTo(-W * 0.03, H * 1.22); g.quadraticCurveTo(W * 0.5, H * 1.42, W * 1.05, H * 1.05); g.lineTo(W * 0.96, H * 1.0); g.moveTo(W * 1.05, H * 1.05); g.lineTo(W, H * 1.2); } else if (q < 0.6) { g.ellipse(W * 0.2, -H * 0.18, W * 0.11, H * 0.08, -0.2, 0, 6.3); } else if (q < 0.75) { g.moveTo(0, -H * 0.08); for (let i = 1; i < 6; i++) g.lineTo(i * W * 0.05, i % 2 ? -H * 0.32 : -H * 0.1); }
  g.stroke(); if (r.chance(0.5)) drips(g, L, c, r, r.int(2, 5), h * 0.3, lw * 0.45); g.restore();
}
export function throwUp(g, w, h, r, word = r.pick(WORDS).slice(0, 4)) {
  const line = r.pick(DARK), fill = r.pick(r.chance(0.5) ? PALE : LOUD), H = h * 0.5, W = Math.min(w * 0.76, H * word.length * 0.86), fat = H * 0.42;
  g.save(); g.lineCap = g.lineJoin = 'round'; g.translate(w / 2 - W / 2, h * 0.27); g.rotate(r.range(-0.09, 0.07));
  // every letter lies over the one before it
  const st = r.range(0.75, 1), one = [...word]; let x = 0; const step = (W / one.length) * 1.02;
  for (const c of one) { const L = lines(c, step * 1.06, H * st, r, { bounce: 0.1, turn: 0.3 }); stroke(g, L, line, fat + H * 0.13, 1, x, 0); stroke(g, L, fill, fat, 1, x, 0); g.globalAlpha = 0.35; stroke(g, L, '#ffffff', fat * 0.13, 1, x - fat * 0.24, -fat * 0.24); g.globalAlpha = 1; x += step * 0.98; }
  g.translate(0, 0); if (r.chance(0.6)) drips(g, [[0, H, W * 0.3, H * 1.1, W * 0.7, H * 1.05, W, H]], line, r, 5, h * 0.18, 3); g.restore();
}
export function piece(g, w, h, r, word = r.pick(WORDS)) {
  const line = r.pick(DARK), a = r.pick(LOUD), b = r.pick(LOUD.concat(PALE)), back = r.pick(LOUD.concat(DARK)), H = h * 0.56, W = Math.min(w * 0.78, H * word.length * 0.9), fat = H * 0.27;
  g.save(); g.lineCap = 'square'; g.lineJoin = 'miter'; g.miterLimit = 3; g.translate(w / 2 - W / 2, h * 0.21);
  if (r.chance(0.6)) { g.fillStyle = back; g.globalAlpha = 0.85; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(r.range(-0.03, 1.03) * W, r.range(0.1, 0.95) * H, W * r.range(0.07, 0.15), H * r.range(0.2, 0.34), 0, 0, 6.3); g.fill(); } g.globalAlpha = 1; }
  const L = lines(word, W, H, r, { slant: r.range(-0.1, 0.25), bounce: 0.1, over: 0.2, turn: 0.22 }), s = H * 0.13;
  for (let i = 6; i > 0; i--) stroke(g, L, line, fat * 1.15, 0, (s * i) / 6, (s * i) / 6);
  stroke(g, L, line, fat * 1.42, 0); const G = g.createLinearGradient(0, 0, 0, H); G.addColorStop(0, a); G.addColorStop(0.45, a); G.addColorStop(0.8, b); G.addColorStop(1, b); stroke(g, L, G, fat, 0);
  g.globalAlpha = 0.6; stroke(g, L, '#f0ece0', fat * 0.08, 0, -fat * 0.3, -fat * 0.3); g.globalAlpha = 1; g.restore();
}
// paint wears: rain, dirt and the wall itself come through (only what is cut out all the way counts)
export function wear(g, w, h, r, k = 1) {
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (let i = 0; i < 46 * k; i++) { g.beginPath(); g.ellipse(r.range(0, w), r.range(0, h), r.range(0.6, 3.4), r.range(0.5, 2.4), r.next() * 3, 0, 6.3); g.fill(); }
  g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 16 * k; i++) { g.fillStyle = `rgba(${r.chance(0.5) ? '52,44,34' : '150,142,124'},${r.range(0.06, 0.2)})`; g.beginPath(); g.ellipse(r.range(0, w), r.range(0, h), r.range(14, 60), r.range(8, 50), r.next() * 3, 0, 6.3); g.fill(); } g.restore();
}
// a wall nobody has cleaned for years
export function wall(g, w, h, r) {
  const put = (fn, x, y, W, H) => { g.save(); g.translate(x, y); fn(g, W, H, r); g.restore(); };
  for (let i = 0; i < 3; i++) { g.fillStyle = r.pick(['#8e897c', '#a39d8e', '#77736a']); g.fillRect(r.range(0, w * 0.6), r.range(h * 0.3, h * 0.6), r.range(w * 0.15, w * 0.35), r.range(h * 0.2, h * 0.4)); }
  for (let i = 0; i < 7; i++) put(tag, r.range(-20, w * 0.7), r.range(-10, h * 0.75), r.range(150, 260), r.range(60, 100));
  for (let i = 0; i < 3; i++) { const W = r.range(270, 380); put(r.chance(0.5) ? throwUp : piece, (w - W) * (i / 2) + r.range(-20, 20), r.range(h * 0.24, h * 0.48), W, W * 0.44); }
  for (let i = 0; i < 9; i++) { const W = r.range(110, 230); put(tag, r.range(-10, w - W * 0.8), r.range(0, h * 0.82), W, W * 0.38); }
  wear(g, w, h, r, 2);
}
