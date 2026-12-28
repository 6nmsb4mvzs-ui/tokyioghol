// The picture of the things the player carries (skateboard, backpack, spray cans) painted at load:
// one 2048 x 1024 sheet with colour, relief and roughness.
import * as THREE from 'three';

export const SHEET = [2048, 1024];
// regions: x, y, w, h in canvas pixels (top-left origin)
export const REG = {
  DECKB: [0, 0, 256, 1024], DECKT: [256, 0, 256, 1024], BAGF: [512, 0, 480, 592], PLY: [512, 600, 480, 28], ZIP: [512, 632, 480, 20], WEB: [512, 656, 480, 20], STRAP: [512, 680, 480, 64],
  WHEEL: [512, 752, 256, 256], PAL: [776, 752, 216, 216], BAGW: [1024, 0, 1024, 160], PCK: [1024, 168, 448, 330], BAGB: [1480, 168, 300, 330], MESH: [1788, 168, 256, 170], TAG: [1788, 344, 128, 128],
  CAN1: [1024, 504, 384, 288], CAN2: [1416, 504, 384, 288],
};
// flat swatches for small parts: colour, roughness, metalness
const PAL = [
  ['#d5d7da', 0.3, 0.6], ['#a2a5aa', 0.44, 0.45], ['#6a6e74', 0.5, 0.5], ['#e9dfc4', 0.5, 0], ['#ea7db0', 0.35, 0], ['#efefea', 0.42, 0], ['#17171a', 0.55, 0], ['#26262a', 0.7, 0],
  ['#1b1b1e', 0.32, 0], ['#3a6fe0', 0.35, 0], ['#b98a3c', 0.35, 1], ['#c33a34', 0.42, 0], ['#a7a9ad', 0.5, 0.35], ['#0c0c0e', 0.9, 0], ['#d9b640', 0.4, 0], ['#3a3a3e', 0.45, 1],
];
export const PAL_I = { silver: 0, satin: 1, gun: 2, wheel: 3, pink: 4, white: 5, black: 6, dark: 7, plastic: 8, blue: 9, brass: 10, bush: 11, alu: 12, hole: 13, yellow: 14, bolt: 15 };
export const uvR = (R, u, v) => [(R[0] + u * R[2]) / SHEET[0], 1 - (R[1] + (1 - v) * R[3]) / SHEET[1]];
export function palUV(k) { const R = REG.PAL; return [(R[0] + (k % 4) * 54 + 27) / SHEET[0], 1 - (R[1] + (k >> 2) * 54 + 27) / SHEET[1]]; }

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const gauss = (v, s) => Math.exp(-((v / s) ** 2));
function hash(x, y = 0, s = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296;
}
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y, s) => (vnoise(x, y, s) + 0.5 * vnoise(x * 2.03, y * 2.03, s + 17) + 0.25 * vnoise(x * 4.12, y * 4.12, s + 34)) / 1.75;

export function paintPack() {
  const [SW, SH] = SHEET, cv = document.createElement('canvas'); cv.width = SW; cv.height = SH;
  const g = cv.getContext('2d', { willReadFrequently: true }), H = new Float32Array(SW * SH), RO = new Uint8Array(SW * SH).fill(200), ME = new Uint8Array(SW * SH);
  g.fillStyle = '#808080'; g.fillRect(0, 0, SW, SH); g.lineCap = 'round'; g.lineJoin = 'round';
  // every point of a region: o holds the colour already there (r, g, b), its roughness, metalness and height
  const o = { r: 0, g: 0, b: 0, ro: 0.6, me: 0, h: 0 }, to = (c, k) => { o.r += (c[0] - o.r) * k; o.g += (c[1] - o.g) * k; o.b += (c[2] - o.b) * k; }, mul = (k) => { o.r *= k; o.g *= k; o.b *= k; };
  const pass = (R, fn) => {
    const [x0, y0, w, h] = R, im = g.getImageData(x0, y0, w, h), d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, k = (y0 + y) * SW + x0 + x; o.r = d[i]; o.g = d[i + 1]; o.b = d[i + 2]; o.ro = 0.6; o.me = 0; o.h = 0;
      fn(x, y, (x + 0.5) / w, (y + 0.5) / h); d[i] = o.r; d[i + 1] = o.g; d[i + 2] = o.b; d[i + 3] = 255; H[k] = o.h; RO[k] = clamp01(o.ro) * 255; ME[k] = clamp01(o.me) * 255;
    }
    g.putImageData(im, x0, y0);
  };
  const inR = (R, fn) => { g.save(); g.beginPath(); g.rect(R[0], R[1], R[2], R[3]); g.clip(); g.translate(R[0], R[1]); fn(R[2], R[3]); g.restore(); };
  const line = (pts, col, w, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); g.setLineDash([]); };
  const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };

  // ------------------------------------------------------------ the deck from below: a printed graphic
  // under lacquer, scraped through to the maple where it slides and lands
  inR(REG.DECKB, (w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#1c1a24'); bg.addColorStop(0.55, '#2a2040'); bg.addColorStop(1, '#5a3a96'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) { const y = h * (0.02 + i * 0.066), a = 10 + 10 * hash(i, 3, 7); g.globalAlpha = 0.16; line(Array.from({ length: 28 }, (_, k) => [k * 10 - 4, y + a * Math.sin(k * 0.55 + i * 1.7)]), '#b9a6e6', 1.6); g.globalAlpha = 1; }
    const bolt = [[0.62, 0.03], [0.2, 0.41], [0.47, 0.41], [0.3, 0.66], [0.52, 0.66], [0.34, 0.97], [0.86, 0.55], [0.6, 0.55], [0.84, 0.33], [0.55, 0.33]].map(([x, y]) => [x * w, y * h]);
    poly(bolt.map(([x, y]) => [x + 9, y + 9]), '#8a57dc'); poly(bolt, '#ece6d6'); line([...bolt, bolt[0]], '#141217', 3);
    g.save(); g.translate(w * 0.5, h * 0.5); g.rotate(Math.PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'italic 900 116px "Arial Black", Impact, "Helvetica Neue", sans-serif';
    g.strokeStyle = '#141217'; g.lineWidth = 20; g.strokeText('kaminari', 0, 4, 640); g.fillStyle = '#d8433a'; g.fillText('kaminari', 5, 9, 640); g.fillStyle = '#f3efe4'; g.fillText('kaminari', 0, 4, 640); g.restore();
    g.fillStyle = '#e9e2f6'; g.textAlign = 'center'; g.font = 'bold 13px Arial, sans-serif'; g.fillText('8.0 x 31.0', w / 2, h * 0.775); g.font = 'bold 10px Arial, sans-serif'; g.fillText('7 PLY MAPLE', w / 2, h * 0.79);
  });
  const WOOD = [203, 168, 122], BARE = [176, 142, 104];
  pass(REG.DECKB, (x, y, u, v) => {
    mul(0.94 + 0.1 * vnoise(x * 0.5, y * 0.03, 11)); o.ro = 0.3; o.h = 0;
    // slides leave stripes across the middle, kerbs and landings eat the ends
    const mid = gauss(v - 0.5, 0.11), end = Math.max(sstep(0.06, 0.0, v), sstep(0.93, 1, v)), a = vnoise(x * 0.018 + 3, y * 0.62, 12), b = vnoise(x * 0.05, y * 0.21, 13), n = fbm(x * 0.045, y * 0.045, 14);
    const s = sstep(0.62, 0.8, a * 0.75 + b * 0.35 + 0.17 * mid - 0.22 * (1 - mid)) * (0.35 + 0.65 * mid), e = sstep(0.42, 0.78, end * 0.85 + n * 0.34 + 0.3 * (vnoise(x * 0.45, y * 0.05, 17) - 0.5) * end - 0.12);
    const k = Math.max(s * 0.85, e); if (k > 0) { const g0 = vnoise(x * 0.7, y * 0.05, 15); to([WOOD[0] - 40 * g0, WOOD[1] - 38 * g0, WOOD[2] - 34 * g0], k); o.ro = 0.3 + 0.45 * k; o.h = -0.9 * k; }
    // fine scratches along the way it goes, dirt towards the edges
    const f = vnoise(x * 0.9, y * 0.012, 16); if (f > 0.86) { mul(0.8); o.ro += 0.2; }
    const dirt = sstep(0.36, 0.5, Math.abs(u - 0.5)) * (0.25 + 0.4 * n); to([70, 62, 54], dirt * 0.5); if (dirt > 0.2) o.ro += 0.15;
  });
  // ------------------------------------------------------------ the grip tape: black grit, greyed
  // where the shoes stand and turn, with a strip left open behind the front bolts
  pass(REG.DECKT, (x, y, u, v) => {
    const g0 = hash(x, y, 21), n = fbm(x * 0.03, y * 0.02, 22), m = fbm(x * 0.09, y * 0.09, 23), k = 24 + 26 * g0 + (g0 > 0.965 ? 60 : 0);
    o.r = k; o.g = k; o.b = k + 1.5; o.ro = 0.96; o.h = 1.5 * (g0 - 0.5);
    const foot = 0.95 * gauss(v - 0.29, 0.07) * gauss(u - 0.5, 0.42) + 0.75 * gauss(v - 0.885, 0.055) * gauss(u - 0.5, 0.42) + 0.4 * gauss(v - 0.18, 0.05) * gauss(u - 0.74, 0.2);
    const w = clamp01(foot * (0.35 + 0.9 * n) + 0.12 * m - 0.05); to([112, 104, 94], w * 0.62); o.h *= 1 - 0.7 * w;
    const c = Math.abs(v - 0.365 - (u - 0.5) * 0.045); if (c < 0.0062) { const j = vnoise(x * 0.1, y * 0.7, 24); o.r = 112 + 26 * j; o.g = 74 + 18 * j; o.b = 176 + 24 * j; o.ro = 0.42; o.h = -1.4; }
    const ed = sstep(0.485, 0.5, Math.abs(u - 0.5)); to([120, 112, 102], ed * 0.5);
  });
  pass(REG.PLY, (x, y, u, v) => {
    const P = [[36, 35, 38], [206, 172, 124], [186, 148, 102], [120, 66, 168], [208, 174, 126], [180, 142, 98], [206, 172, 124], [66, 50, 96]], c = P[Math.min(7, Math.floor(v * 8))], n = vnoise(x * 0.5, y, 31), w = fbm(x * 0.02, y * 0.05, 32);
    o.r = c[0]; o.g = c[1]; o.b = c[2]; mul(0.86 + 0.2 * n); if (v * 8 % 1 < 0.14) mul(0.72); to(BARE, 0.35 * w); o.ro = 0.6;
  });
  // ------------------------------------------------------------ wheels: printed side, worn rim
  {
    const w = REG.WHEEL[2], c = w / 2, R = w / 2;
    inR(REG.WHEEL, () => {
      g.fillStyle = '#e6dcc4'; g.fillRect(0, 0, w, w); g.translate(c, c);
      g.strokeStyle = '#c9402f'; g.lineWidth = R * 0.05; g.beginPath(); g.arc(0, 0, R * 0.8, 0.5, 2.7); g.stroke(); g.beginPath(); g.arc(0, 0, R * 0.8, 0.5 + Math.PI, 2.7 + Math.PI); g.stroke();
      g.fillStyle = '#26242a'; g.font = `900 ${R * 0.2}px "Arial Black", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const arc = (s, a0, r) => { [...s].forEach((ch, i) => { g.save(); g.rotate(a0 + (i - (s.length - 1) / 2) * 0.23); g.translate(0, -r); g.fillText(ch, 0, 0); g.restore(); }); }; arc('RAIUN', 0, R * 0.66); arc('53 99A', Math.PI, R * 0.66);
    });
    pass(REG.WHEEL, (x, y) => {
      const dx = (x - c) / R, dy = (y - c) / R, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), n = fbm(x * 0.05, y * 0.05, 41);
      o.ro = 0.48; mul(0.95 + 0.07 * n);
      if (r > 0.9) { to([112, 106, 98], 0.5 + 0.35 * n); o.ro = 0.7; } else if (r > 0.84) to([140, 132, 120], 0.3 * n);
      if (r < 0.47) { o.r = o.g = o.b = 236; mul(0.9 + 0.1 * n); o.ro = 0.4; o.h = 0.6; }
      if (r < 0.415) { // the bearing: outer ring, red shield, inner ring, axle nut
        const m = r > 0.36 || r < 0.2; if (m) { o.r = o.g = o.b = 178; o.me = 1; o.ro = 0.3; } else { o.r = 150; o.g = 40; o.b = 38; o.ro = 0.5; } o.h = r > 0.36 ? 0.8 : 0;
        if (r < 0.2) { const hx = Math.cos(((a % (TAU / 6)) + TAU / 6) % (TAU / 6) - TAU / 12) * r; if (hx > 0.165) { o.r = o.g = o.b = 60; } if (r < 0.085) { o.r = o.g = o.b = 96; } }
      }
      if (Math.abs(r - 0.415) < 0.012 || Math.abs(r - 0.475) < 0.01) mul(0.55);
    });
  }
  // ------------------------------------------------------------ the backpack: packed cloth with a coarse
  // weave, seams that pull, dust and rubbed corners
  const CLO = [54, 55, 58];
  const cloth = (x, y, s, k = 1) => {
    const n = fbm(x * 0.02, y * 0.02, s), f = fbm(x * 0.09, y * 0.05, s + 5), wv = ((x >> 1) + (y >> 1)) % 2, th = hash(x >> 1, y >> 1, s + 9);
    o.r = CLO[0] * k; o.g = CLO[1] * k; o.b = CLO[2] * k; mul(0.8 + 0.34 * n + 0.07 * (wv - 0.5) + 0.12 * (th - 0.5)); o.ro = 0.82; o.h = 0.5 * (wv - 0.5) + 2.2 * (n - 0.5) + 1.1 * (f - 0.5); return n;
  };
  const dust = (e, n) => { const k = clamp01(e * (0.3 + 0.9 * n)); to([132, 126, 118], 0.42 * k); };
  pass(REG.BAGF, (x, y, u, v) => {
    const n = cloth(x, y, 51), m = Math.pow(Math.pow(Math.abs(u - 0.5) * 2, 4) + Math.pow(Math.abs(v - 0.5) * 2, 4), 0.25);
    dust(sstep(0.8, 1, m) + 0.6 * sstep(0.8, 1, v), n); mul(1 - 0.2 * sstep(0.7, 0.9, v));
    // folds that run in from the seams
    const fo = vnoise(Math.atan2(v - 0.5, u - 0.5) * 5, m * 2, 52); o.h += 2.4 * (fo - 0.5) * sstep(0.45, 0.95, m); mul(1 + 0.22 * (fo - 0.5) * sstep(0.45, 0.95, m));
    if (v > 0.17 && v < 0.175) mul(0.5);
  });
  inR(REG.BAGF, (w, h) => {
    // daisy chain: a strip of webbing sewn down in loops
    for (const y of [0.29]) { g.fillStyle = '#1b1b1e'; g.fillRect(w * 0.1, h * y, w * 0.8, 24); for (let i = 0; i <= 9; i++) line([[w * (0.1 + 0.8 * i / 9), h * y + 3], [w * (0.1 + 0.8 * i / 9), h * y + 21]], '#6b6c72', 2.4); }
    line(Array.from({ length: 40 }, (_, i) => { const a = -Math.PI * i / 39; return [w * (0.5 + 0.455 * Math.cos(a)), h * (0.36 + 0.31 * Math.sin(a))]; }), 'rgba(150,150,154,0.75)', 1.5, [5, 4]);
    // a round sewn-on patch and a button badge
    g.save(); g.translate(w * 0.235, h * 0.185); g.rotate(-0.12); g.fillStyle = '#ea78ab'; g.beginPath(); g.arc(0, 0, 38, 0, TAU); g.fill(); g.strokeStyle = '#fbeef4'; g.lineWidth = 2.6; g.setLineDash([5, 4]); g.beginPath(); g.arc(0, 0, 33, 0, TAU); g.stroke(); g.setLineDash([]); g.lineWidth = 4.5;
    for (const sx of [-1, 1]) { line([[sx * 14 - 6, -15], [sx * 14 + 6, -3]], '#fff', 4.5); line([[sx * 14 + 6, -15], [sx * 14 - 6, -3]], '#fff', 4.5); } g.beginPath(); g.arc(0, 5, 14, 0.25, Math.PI - 0.25); g.stroke(); g.restore();
    g.save(); g.translate(w * 0.4, h * 0.16); g.fillStyle = '#e7c23c'; g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2; g.stroke(); poly([[4, -12], [-7, 2], [0, 2], [-4, 12], [7, -2], [0, -2]], '#1a1a1c'); g.restore();
  });
  { // (what is sewn or pinned on: its own shine, a little higher than the cloth; the cloth round it stays)
    const [x0, y0, w, h] = REG.BAGF; for (const [cx, cy, r, ro] of [[w * 0.235, h * 0.185, 38, 215], [w * 0.4, h * 0.16, 17, 66]]) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) { const k = (y0 + Math.round(cy) + y) * SW + x0 + Math.round(cx) + x; RO[k] = ro; H[k] = 2 + (ro > 100 ? hash(x >> 1, y >> 1, 53) : 0); }
    for (let y = 0; y < 24; y++) for (let x = Math.round(w * 0.1); x < w * 0.9; x++) { const k = (y0 + Math.round(h * 0.29) + y) * SW + x0 + x; RO[k] = 180; H[k] = 2.5 + 0.6 * Math.sin(x * 1.5); }
  }
  pass(REG.PCK, (x, y, u, v) => {
    const n = cloth(x, y, 55, 1.16), m = Math.pow(Math.pow(Math.abs(u - 0.5) * 2, 4) + Math.pow(Math.abs(v - 0.5) * 2, 4), 0.25), fo = vnoise(u * 7, v * 3 + u * 2, 56);
    dust(sstep(0.82, 1, m) + 0.5 * sstep(0.75, 1, v), n); o.h += 2.6 * (fo - 0.5) * sstep(0.2, 0.9, v); mul(1 + 0.2 * (fo - 0.5));
    if (Math.abs(v - 0.13) < 0.006) mul(0.6);
  });
  inR(REG.PCK, (w, h) => { line([[w * 0.09, h * 0.155], [w * 0.91, h * 0.155]], 'rgba(150,150,154,0.75)', 1.5, [5, 4]); g.save(); g.translate(w * 0.8, h * 0.72); g.fillStyle = '#0e0e10'; g.fillRect(-42, -21, 84, 42); g.strokeStyle = '#d8d8d6'; g.lineWidth = 1.6; g.strokeRect(-39, -18, 78, 36); g.fillStyle = '#eeeeea'; g.font = 'bold 12px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NO', 0, -8); g.fillText('SIGNAL', 0, 8); g.restore(); });
  pass(REG.BAGW, (x, y, u, v) => { const n = cloth(x, y, 58, 0.9); dust(sstep(0.86, 1, v) + sstep(0.12, 0, v), n); const fo = vnoise(u * 34, v * 1.4, 59); o.h += 3 * (fo - 0.5); mul(1 + 0.24 * (fo - 0.5)); if (Math.abs(v - 0.9) < 0.012) mul(0.62); });
  pass(REG.BAGB, (x, y, u, v) => { cloth(x, y, 60, 0.85); const a = (x + y) % 22, b = (x - y + 6600) % 22, q = Math.min(a, 22 - a, b, 22 - b); o.h += 3 * sstep(0, 7, q); mul(0.7 + 0.35 * sstep(0, 6, q)); o.ro = 0.95; void u; void v; });
  pass(REG.MESH, (x, y, u, v) => {
    if (v < 0.09) { o.r = 24; o.g = 24; o.b = 27; o.h = 1.5 * Math.sin(x * 0.9); return; }
    const X = x / 8, Y = y / 7, i = Math.round(Y), q = Math.hypot(X - Math.round(X - (i & 1) * 0.5) - (i & 1) * 0.5, (Y - i) * 0.9), t = sstep(0.27, 0.37, q);
    o.r = 13 + 52 * t; o.g = 13 + 53 * t; o.b = 15 + 57 * t; o.ro = 0.75; o.h = 1.8 * t; mul(1 - 0.25 * v); void u;
  });
  pass(REG.STRAP, (x, y, u, v) => {
    const e = Math.abs(v - 0.5) * 2; if (e > 0.78) { o.r = 25; o.g = 25; o.b = 28; mul(0.9 + 0.3 * ((x >> 1) % 2)); o.ro = 0.7; o.h = 1; } else { const n = cloth(x, y, 62, 0.74); dust(0.2, n); o.h += 2 * (1 - e) + 1.2 * Math.sin(x * 0.05) * 0.4; }
    if (Math.abs(e - 0.68) < 0.035 && x % 8 < 5) { o.r = o.g = 128; o.b = 132; }
  });
  pass(REG.WEB, (x, y, u, v) => { const k = 30 + 16 * (((x + (y >> 1) * 3) >> 1) % 2) + 8 * hash(x, y, 64); o.r = k; o.g = k; o.b = k + 3; o.ro = 0.72; o.h = 0.8 * Math.sin(x * 1.5) * (v > 0.12 && v < 0.88 ? 1 : 0); void u; });
  pass(REG.ZIP, (x, y, u, v) => {
    const e = Math.abs(v - 0.5) * 2; if (e < 0.42) { const t = x % 6 < 3; o.r = o.g = t ? 168 : 40; o.b = t ? 174 : 44; o.me = t ? 0.9 : 0.2; o.ro = 0.38; o.h = t ? 2.4 : 0; } else { o.r = o.g = 22; o.b = 25; mul(0.9 + 0.3 * hash(x, y, 65)); o.ro = 0.8; o.h = e < 0.5 ? 0 : 1; } void u;
  });
  // the tag on the zip: a small enamelled bolt on metal
  inR(REG.TAG, (w) => { g.fillStyle = '#c9ccd1'; g.fillRect(0, 0, w, w); g.fillStyle = '#7d4bd0'; g.fillRect(8, 8, w - 16, w - 16); poly([[74, 16], [36, 70], [60, 70], [50, 112], [92, 54], [68, 54]], '#f2d24a'); });
  pass(REG.TAG, (x, y, u, v) => { const m = Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)); o.ro = 0.25; o.me = m > 0.44 ? 1 : 0; });

  // ------------------------------------------------------------ spray cans: printed tin, dents, overspray
  const can = (R, col, dk, name, no, s) => {
    inR(R, (w, h) => {
      g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = dk; g.fillRect(0, h * 0.62, w, h * 0.2); g.fillStyle = '#f1efe8'; g.fillRect(0, h * 0.585, w, 7);
      for (const x of [0.02, 0.52]) {
        g.fillStyle = '#f4f2ea'; g.font = 'italic 900 58px "Arial Black", Impact, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(name, w * x + 6, h * 0.35, w * 0.44); g.font = 'bold 15px Arial, sans-serif'; g.fillText(no, w * x + 8, h * 0.53); g.fillText('400 ml', w * x + 104, h * 0.53);
        g.fillStyle = 'rgba(244,242,234,0.8)'; for (let i = 0; i < 6; i++) g.fillRect(w * x + 8, h * 0.655 + i * 7, 60 + 50 * hash(i, s, 3), 2.4); poly([[w * x + 150, h * 0.65], [w * x + 166, h * 0.72], [w * x + 150, h * 0.79], [w * x + 134, h * 0.72]], '#e8c23e');
      }
      // paint that ran down from the nozzle
      g.fillStyle = col; for (let i = 0; i < 9; i++) { const x = w * hash(i, s, 4), l = 12 + 60 * hash(i, s, 5) ** 2; g.fillRect(x, 0, 5, l); g.beginPath(); g.arc(x + 2.5, l, 4, 0, TAU); g.fill(); }
    });
    pass(R, (x, y, u, v) => {
      const n = fbm(x * 0.03, y * 0.03, s), sc = vnoise(x * 0.3, y * 0.02, s + 2); o.ro = 0.34; o.me = 0.15; mul(0.9 + 0.16 * n); if (v > 0.94 || v < 0.025) { o.r = o.g = 190; o.b = 194; o.me = 1; o.ro = 0.32; } else if (sc > 0.84) { to([196, 198, 202], 0.7); o.me = 0.8; } o.h = 1.4 * (n - 0.5); void u;
    });
  };
  can(REG.CAN1, '#dd6a9f', '#8d3a63', 'KASUMI', 'PK-04', 71); can(REG.CAN2, '#2f62c4', '#1b2f63', 'KASUMI', 'BL-17', 72);
  PAL.forEach((p, k) => { const R = [REG.PAL[0] + (k % 4) * 54, REG.PAL[1] + (k >> 2) * 54, 54, 54]; g.fillStyle = p[0]; g.fillRect(R[0], R[1], 54, 54); pass(R, (x, y) => { o.ro = p[1]; o.me = p[2]; mul(0.95 + 0.08 * fbm(x * 0.12, y * 0.12, 80 + k)); }); });

  // relief at half the size (gradients stay inside each region so seams do not grow ridges)
  const NW = SW / 2, NH = SH / 2, ID = new Uint8Array(NW * NH), A = new Float32Array(NW * NH), nc = document.createElement('canvas'), rc = document.createElement('canvas'); nc.width = rc.width = NW; nc.height = rc.height = NH;
  Object.values(REG).forEach((R, k) => { for (let y = R[1] >> 1; y < (R[1] + R[3]) >> 1; y++) ID.fill(k + 1, y * NW + (R[0] >> 1), y * NW + ((R[0] + R[2]) >> 1)); });
  const ng = nc.getContext('2d'), rg = rc.getContext('2d'), ni = ng.createImageData(NW, NH), ri = rg.createImageData(NW, NH), nd = ni.data, rd = ri.data;
  for (let y = 0; y < NH; y++) for (let x = 0; x < NW; x++) { const i = y * NW + x, k = (y * 2) * SW + x * 2, j = i * 4; A[i] = (H[k] + H[k + 1] + H[k + SW] + H[k + SW + 1]) / 4; rd[j] = 0; rd[j + 1] = (RO[k] + RO[k + 1] + RO[k + SW] + RO[k + SW + 1]) >> 2; rd[j + 2] = (ME[k] + ME[k + 1] + ME[k + SW] + ME[k + SW + 1]) >> 2; rd[j + 3] = 255; }
  for (let y = 0; y < NH; y++) for (let x = 0; x < NW; x++) {
    const i = y * NW + x, r = ID[i], xl = x > 0 && ID[i - 1] === r ? i - 1 : i, xr = x < NW - 1 && ID[i + 1] === r ? i + 1 : i, yu = y > 0 && ID[i - NW] === r ? i - NW : i, yd = y < NH - 1 && ID[i + NW] === r ? i + NW : i, j = i * 4;
    const dx = Math.max(-2, Math.min(2, (A[xr] - A[xl]) * 0.55)), dy = Math.max(-2, Math.min(2, (A[yd] - A[yu]) * 0.55)), l = Math.hypot(dx, dy, 1);
    nd[j] = 127.5 - (dx / l) * 127.5; nd[j + 1] = 127.5 + (dy / l) * 127.5; nd[j + 2] = 127.5 + 127.5 / l; nd[j + 3] = 255;
  }
  ng.putImageData(ni, 0, 0); rg.putImageData(ri, 0, 0);
  const T = (c, srgb) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  return { map: T(cv, true), rm: T(rc), nrm: T(nc) };
}
