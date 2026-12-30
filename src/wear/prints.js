// What a barber draws on very short hair with bleach and dye. A picture of the head from above, rolled
// out: the crown in the middle, the forehead at the bottom, the hairline near the edge. Red: where the
// second colour is, green: where the third one is.

export const REACH = 2.15;                      // how far from the crown the picture goes, radians
const { sin, cos, PI, max, min } = Math, TAU = PI * 2;
const rng = (s) => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };

export function paintPrint(name, S = 1024) {
  const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(S, S) : Object.assign(document.createElement('canvas'), { width: S, height: S }), g = cv.getContext('2d', { willReadFrequently: true }), R = rng(name.length * 77 + 5), K = S / 2 / REACH, mm = K / 95;
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.lineCap = g.lineJoin = 'round';
  const A = '#ff0000', B = '#00ff00', at = (a, t) => [S / 2 + sin(a) * t * K, S / 2 + cos(a) * t * K];
  // a drawing at an angle round the head and a distance from the crown, not stretched there; size in mm
  const put = (a, t, size, f, rot = 0) => { const [x, y] = at(a, t), k = t / max(0.15, sin(t)); g.save(); g.translate(x, y); g.rotate(-a); g.scale(k, 1); g.rotate(rot); g.scale(size * mm, size * mm); f(g); g.restore(); };
  // places spread evenly over the head, no two closer than d (radians)
  const spread = (d, tmax = 2.0, n = 1500) => { const P = []; for (let i = 0; i < n; i++) { const y = 1 - R() * (1 - cos(tmax)), t = Math.acos(y), a = R() * TAU, v = [sin(t) * sin(a), y, sin(t) * cos(a)]; if (P.every((p) => p.v[0] * v[0] + p.v[1] * v[1] + p.v[2] * v[2] < cos(d))) P.push({ a, t, v }); } return P; };
  const blob = (r, n = 8, w = 0.3) => { g.beginPath(); for (let i = 0; i <= n; i++) { const an = (i / n) * TAU, q = r * (1 + w * (((i % n) * 7919 % 13) / 13 - 0.5)); g[i ? 'lineTo' : 'moveTo'](cos(an) * q, sin(an) * q); } g.closePath(); g.fill(); };
  if (name === 'leopard' || name === 'snow') {
    const big = name === 'snow' ? 1.35 : 1;
    for (const { a, t } of spread(0.205 * big)) put(a, t, 7.6 * big, () => {
      const r0 = 0.85 + 0.3 * R(), sq = 0.75 + 0.4 * R(), sp = R() * TAU; g.rotate(sp); g.scale(1, sq);
      g.fillStyle = B; blob(0.62 * r0, 9, 0.4); g.strokeStyle = A; const n = 2 + (R() * 2.4 | 0); let an = R() * TAU;
      for (let i = 0; i < n; i++) { const l = (TAU / n) * (0.55 + 0.25 * R()); for (let j = 0; j < 7; j++) { const u = j / 6, q = an + l * u; g.fillStyle = A; g.beginPath(); g.ellipse(cos(q) * r0 * 0.86, sin(q) * r0 * 0.86, 0.17 + 0.17 * sin(u * PI) + 0.06 * R(), 0.2 + 0.1 * R(), q, 0, TAU); g.fill(); } an += TAU / n; }
    });
    for (const { a, t } of spread(0.13, 2.0, 500)) { const [x, y] = at(a, t), d = g.getImageData(x - 5 * mm, y - 5 * mm, 10 * mm, 10 * mm).data; let free = true; for (let i = 0; i < d.length && free; i += 16) if (d[i] > 60 || d[i + 1] > 60) free = false; if (free) put(a, t, 1.9 + R(), () => { g.fillStyle = A; blob(1, 7, 0.5); }); }
  } else if (name === 'zebra' || name === 'tiger') {
    // stripes that run from the middle of the head down to both sides, forked and pointed
    const n = name === 'zebra' ? 15 : 13; g.fillStyle = A;
    for (const sd of [-1, 1]) for (let i = 0; i < n; i++) {
      const th0 = -1.75 + 3.6 * (i + 0.2 * R()) / n, w0 = name === 'zebra' ? 0.085 : 0.055, L = name === 'zebra' ? 1.75 : 0.9 + 0.6 * R(), from = name === 'zebra' ? 0.0 : 0.16 * R(), ph = R() * 6, P = [], Q = [];
      for (let k = 0; k <= 22; k++) { const u = from + (L - from) * k / 22, w = w0 * Math.pow(sin(PI * min(1, (k + (name === 'zebra' ? 7 : 1)) / (name === 'zebra' ? 30 : 23))), 0.7) * (0.8 + 0.3 * sin(k * 0.9 + ph)), c = th0 * (1 - 0.12 * u) + 0.09 * sin(u * 4.2 + ph) + 0.12 * u * u * (th0 > 0 ? 1 : -1);
        const v = (th) => { const y = cos(th) * cos(u), z = sin(th) * cos(u), x = sin(u) * sd; return at(Math.atan2(x, z), Math.acos(max(-1, min(1, y)))); }; P.push(v(c - w)); Q.push(v(c + w)); }
      g.beginPath(); P.concat(Q.reverse()).forEach((p, k) => g[k ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fill();
    }
  } else if (name === 'cow') { g.fillStyle = A; for (const { a, t } of spread(0.5)) put(a, t, 20 + 9 * R(), () => { g.beginPath(); const n = 9, P = []; for (let i = 0; i < n; i++) { const an = (i / n) * TAU, q = 0.62 + 0.4 * R(); P.push([cos(an) * q, sin(an) * q * 0.8]); } for (let i = 0; i <= n; i++) { const p = P[i % n], q = P[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!i) g.moveTo(...m); else g.quadraticCurveTo(p[0], p[1], m[0], m[1]); } g.closePath(); g.fill(); });
  } else if (name === 'checker') {
    // squares that get smaller towards the crown
    const n = 18, st = TAU / n; let t = REACH, k = 0; g.fillStyle = A;
    while (t > 0.12) { const t1 = t - max(0.04, sin(min(t, PI / 2 + max(0, t - PI / 2))) * st) * 0.98; for (let i = 0; i < n; i++) if ((i + k) % 2) { const a0 = i * st, a1 = a0 + st; g.beginPath(); for (let q = 0; q <= 6; q++) g[q ? 'lineTo' : 'moveTo'](...at(lerp1(a0, a1, q / 6), t)); for (let q = 6; q >= 0; q--) g.lineTo(...at(lerp1(a0, a1, q / 6), t1)); g.closePath(); g.fill(); } t = t1; k++; }
  } else if (name === 'stars') { for (const { a, t } of spread(0.4)) put(a, t, 11 + 4 * R(), () => { g.fillStyle = A; g.beginPath(); for (let i = 0; i < 10; i++) { const an = (i / 10) * TAU - PI / 2, r = i % 2 ? 0.44 : 1; g[i ? 'lineTo' : 'moveTo'](cos(an) * r, sin(an) * r); } g.closePath(); g.fill(); }, (R() - 0.5) * 1.2); for (const { a, t } of spread(0.2, 2.0, 260)) { const [x, y] = at(a, t); if (g.getImageData(x, y, 1, 1).data[0] < 20) put(a, t, 2, () => { g.fillStyle = B; g.beginPath(); g.arc(0, 0, 0.8, 0, TAU); g.fill(); }); }
  } else if (name === 'hearts') { for (const { a, t } of spread(0.36)) put(a, t, 9.5 + 3 * R(), () => { g.fillStyle = R() < 0.72 ? A : B; g.beginPath(); g.moveTo(0, 0.95); g.bezierCurveTo(-1.5, -0.1, -0.85, -1.15, 0, -0.4); g.bezierCurveTo(0.85, -1.15, 1.5, -0.1, 0, 0.95); g.fill(); }, (R() - 0.5) * 0.9);
  } else if (name === 'flames') {
    // tongues that rise from the hairline
    for (const [col, k, n, w] of [[A, 1, 13, 1], [B, 0.6, 13, 0.58]]) { g.fillStyle = col; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.05, f = 0.5 + 0.5 * cos(a), t1 = 2.12 - 0.62 * f, h = (0.62 + 0.3 * (i % 2) + 0.14 * sin(i * 2.7)) * k, W = (TAU / n) * 0.72 * w, lean = 0.16 * (i % 3 - 1), P = (u, s) => at(a + (s * W * Math.pow(1 - u, 0.75) * 0.72 + lean * u + 0.09 * sin(u * 5 + i)) / max(0.55, sin(t1 - h * u)), t1 + 0.3 - (h + 0.3) * u); g.beginPath(); for (let q = 0; q <= 14; q++) g[q ? 'lineTo' : 'moveTo'](...P(q / 14, -1)); for (let q = 14; q >= 0; q--) g.lineTo(...P(q / 14, 1)); g.closePath(); g.fill(); } }
  } else if (name === 'bolts') { for (const [a, t, s, r] of [[1.45, 1.12, 27, 0.15], [-1.45, 1.12, 27, -0.15], [2.55, 1.3, 19, 0.3], [-2.55, 1.3, 19, -0.3], [0.45, 0.62, 19, 0.25], [-0.45, 0.62, 19, -0.25], [PI, 0.62, 19, 0.1]]) put(a, t, s, () => { const P = [[0.2, -1.05], [-0.62, 0.14], [-0.06, 0.1], [-0.3, 1.05], [0.62, -0.26], [0.06, -0.2], [0.5, -1.05]], d = (q, c) => { g.save(); g.scale(q, q); g.fillStyle = c; g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.fill(); g.lineWidth = q > 0.9 ? 0.16 : 0.01; g.strokeStyle = c; g.stroke(); g.restore(); }; d(1, A); d(0.68, B); }, r);
  } else if (name === 'kisses') { for (const { a, t } of spread(0.44)) put(a, t, 13 + 2.5 * R(), () => { g.fillStyle = A; g.beginPath(); g.moveTo(-1, 0); g.bezierCurveTo(-0.6, -0.45, -0.3, -0.62, -0.02, -0.42); g.bezierCurveTo(0.3, -0.62, 0.62, -0.45, 1, 0); g.bezierCurveTo(0.6, -0.12, 0.3, -0.16, 0, -0.1); g.bezierCurveTo(-0.3, -0.16, -0.6, -0.12, -1, 0); g.fill(); g.beginPath(); g.moveTo(-0.92, 0.07); g.bezierCurveTo(-0.5, 0.05, -0.2, 0.0, 0, 0.04); g.bezierCurveTo(0.2, 0.0, 0.5, 0.05, 0.92, 0.07); g.bezierCurveTo(0.6, 0.5, 0.3, 0.66, 0, 0.66); g.bezierCurveTo(-0.3, 0.66, -0.6, 0.5, -0.92, 0.07); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 0.05; for (let i = -5; i <= 5; i++) { const x = i * 0.15 + 0.05 * (R() - 0.5); g.beginPath(); g.moveTo(x, -0.5); g.lineTo(x * 0.86, -0.14); g.moveTo(x * 0.86, 0.08); g.lineTo(x, 0.6); g.stroke(); } }, (R() - 0.5) * 1.6);
  } else if (name === 'daisies') { for (const { a, t } of spread(0.38)) put(a, t, 11 + 2.5 * R(), () => { const n = 6; g.fillStyle = A; for (let i = 0; i < n; i++) { const an = (i / n) * TAU; g.beginPath(); g.ellipse(cos(an) * 0.6, sin(an) * 0.6, 0.42, 0.29, an, 0, TAU); g.fill(); } g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 0.36, 0, TAU); g.fill(); g.fillStyle = B; g.beginPath(); g.arc(0, 0, 0.3, 0, TAU); g.fill(); }, R() * 2);
  } else if (name === 'smileys') { for (const { a, t } of spread(0.44)) put(a, t, 11.5, () => { g.fillStyle = A; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.fillStyle = g.strokeStyle = '#000'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 0.33, -0.28, 0.12, 0.24, 0, 0, TAU); g.fill(); } g.lineWidth = 0.15; g.beginPath(); g.arc(0, 0.05, 0.58, 0.35, PI - 0.35); g.stroke(); }, (R() - 0.5) * 0.7);
  } else if (name === 'web') { g.strokeStyle = A; const n = 14, W = (q) => { g.lineWidth = q * mm; }; W(2.1); for (let i = 0; i < n; i++) { const a = (i / n) * TAU; g.beginPath(); g.moveTo(S / 2, S / 2); g.lineTo(...at(a, REACH)); g.stroke(); } W(1.7); for (let k = 1; k <= 8; k++) { const t = 0.24 * k; g.beginPath(); for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, p = at(a, t); if (!i) g.moveTo(...p); else g.quadraticCurveTo(...at(a - PI / n, t * 0.86), ...p); } g.stroke(); } }
  return cv;
}
const lerp1 = (a, b, t) => a + (b - a) * t;
