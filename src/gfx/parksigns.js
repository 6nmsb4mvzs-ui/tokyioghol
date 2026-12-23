// The boards of the parks, painted into the last free strip of the sign sheet (4094 x 178): the
// map of each park, its name over the gates, the fingers of the signposts, plaques, notices,
// the signs of the toilets, the cafés and the carts.
import { clamp } from '../core/rng.js';

const LAT = '"Avenir Next Condensed", "Helvetica Neue", "Arial Narrow", Arial, sans-serif', SER = 'Georgia, "Times New Roman", serif', JP = '"Hiragino Sans", "Yu Gothic", "Noto Sans CJK JP", "Noto Sans JP", sans-serif';
export const PARK_NAMES = { centralpark: ['Central Park', '中央公園'], yoyogi: ['Yoyogi Park', '代々木公園'], shiba: ['Shiba Park', '芝公園'] };
export const WAYS = { lake: 'Lake', garden: 'Flower garden', cafe: 'Café', play: 'Playground', sport: 'Sports ground', stage: 'Open-air stage', wc: 'Restrooms', skate: 'Skate plaza', dogs: 'Dog park', shrine: 'Shrine', tower: 'Tower', temple: 'Temple', zen: 'Japanese garden', chess: 'Chess tables', wood: 'Woodland trail', mall: 'The Mall' };
const W = 500, H = 332;

function text(c, s, x, y, size, max, font = LAT, weight = '700', align = 'center') { c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'; const m = c.measureText(s).width; c.save(); c.translate(x, y); if (m > max) c.scale(max / m, 1); c.fillText(s, 0, 0); c.restore(); }

// the map of a park, drawn from the very data its ground is made of
function mapOf(P) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), M = P.map, [en, jp] = PARK_NAMES[P.kind], r = P.r;
  c.fillStyle = '#2f4a3a'; c.fillRect(0, 0, W, H); c.fillStyle = '#efe7d2'; c.fillRect(6, 40, W - 12, H - 46);
  c.fillStyle = '#f3ecd9'; text(c, en, 14, 21, 22, 260, SER, '700', 'left'); text(c, jp + '  案内図', W - 14, 21, 15, 200, JP, '700', 'right');
  const bw = W - 24, bh = H - 82, k = Math.min(bw / (r.x1 - r.x0), bh / (r.z1 - r.z0)), w = Math.round((r.x1 - r.x0) * k), h = Math.round((r.z1 - r.z0) * k), ox = Math.round((W - w) / 2), oy = 48 + Math.round((bh - h) / 2);
  const im = c.createImageData(w, h), D = im.data, C = { foot: [250, 240, 214], trail: [226, 205, 164], stone: [236, 219, 190], water: [140, 188, 212], lawn: [186, 210, 150], wood: [140, 176, 120], pad: [222, 176, 134] };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = r.x0 + (i + 0.5) / k, z = r.z0 + (j + 0.5) / k, o = (j * w + i) * 4, q = 0.7; let t = clamp((M.coverAt(x, z) - 0.3) * 2, 0, 1), col = [0, 1, 2].map((n) => C.lawn[n] + (C.wood[n] - C.lawn[n]) * t);
    if (M.water(x, z) !== null) col = C.water; else if (M.paint(0, x, z) > -q) col = C.foot; else if (M.paint(2, x, z) > -q) col = C.stone; else if (M.paint(1, x, z) > -q) col = C.trail;
    D[o] = col[0]; D[o + 1] = col[1]; D[o + 2] = col[2]; D[o + 3] = 255;
  }
  c.putImageData(im, ox, oy); c.strokeStyle = '#6f7f5c'; c.lineWidth = 2; c.strokeRect(ox - 1, oy - 1, w + 2, h + 2);
  // what is where: dots with letters, and what they mean below
  const K = { cafe: ['C', '#b4573a', 'Café'], toilet: ['W', '#3f6fa3', 'Restrooms'], playground: ['P', '#c98f2c', 'Playground'], amphi: ['S', '#7a5a9c', 'Stage'], dogpark: ['D', '#6f7f3a', 'Dog park'], garden: ['F', '#c0527a', 'Flowers'], skate: ['K', '#4a5a66', 'Skate plaza'], chess: ['X', '#5a4636', 'Chess'], soccer: ['A', '#3f7f52', 'Sports'], tennis: ['A', '#3f7f52', 'Sports'], basket: ['A', '#3f7f52', 'Sports'] }, seen = new Map();
  const dot = (x, y, q, R) => { c.fillStyle = q[1]; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#fff'; text(c, q[0], x, y + 0.5, R * 1.35, 20, LAT, '800'); };
  for (const it of P.items) { const q = K[it.k]; if (!q) continue; if (q[0] === 'A' && seen.has('A') && it.k !== 'soccer') continue; seen.set(q[0], q); dot(ox + (it.x - r.x0) * k, oy + (it.z - r.z0) * k, q, 7); }
  c.font = `700 10px ${LAT}`; const L = [...seen.values()], tot = L.reduce((a, q) => a + 22 + c.measureText(q[2]).width, 0); let x = Math.max(12, (W - tot) / 2); for (const q of L) { dot(x + 5, H - 17, q, 5.5); c.fillStyle = '#3a4034'; text(c, q[2], x + 14, H - 16.5, 10, 90, LAT, '700', 'left'); c.font = `700 10px ${LAT}`; x += 22 + c.measureText(q[2]).width; }
  return cv;
}

export function drawParkSigns(c, parks, R, add) {
  const X = R.x, Y = R.y, box = (x, y, w, h, kind, key, f) => { c.save(); c.beginPath(); c.rect(X + x, Y + y, w, h); c.clip(); c.translate(X + x, Y + y); f(w, h); c.restore(); add(kind, { x: X + x, y: Y + y, w, h }, key); };
  parks.forEach((P, i) => { const m = mapOf(P); for (const k of [0, 1]) box(i * 1004 + k * 502, 0, W, H / 2, 'parkmap', `park_${P.kind}_${k}`, () => c.drawImage(m, 0, -k * H / 2)); });
  const A = 3014, fill = (col, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); };
  Object.entries(PARK_NAMES).forEach(([k, [en, jp]], i) => { box(A, i * 36, 236, 34, 'parkname', 'parkname_' + k, (w, h) => { fill('#22302a', w, h); c.strokeStyle = '#c9b070'; c.lineWidth = 1.5; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = '#ecd9a0'; text(c, en.toUpperCase(), w / 2, h / 2 + 1, 21, w - 26, SER); }); box(A + 860, 124 + i * 18, 104, 16, 'parkjp', 'parkjp_' + k, (w, h) => { fill('#22302a', w, h); c.fillStyle = '#ecd9a0'; text(c, jp, w / 2, h / 2 + 0.5, 13, w - 10, JP); }); });
  [['CAFÉ LINDEN', '#2f2a24', '#f0dfb8'], ['THE GREENHOUSE', '#f1e8d4', '#3c5a48'], ['PAVILION COFFEE', '#33434f', '#f3ead6']].forEach(([t, bg, fg], i) => box(i < 2 ? A : A + 240, i < 2 ? 108 + i * 36 : 0, 236, 34, 'parkcafe', 'parkcafe' + i, (w, h) => { fill(bg, w, h); c.fillStyle = fg; text(c, t, w / 2, h / 2 + 1, 22, w - 24, i === 1 ? SER : LAT); }));
  [['HOT DOGS', 'ホットドッグ', '#c8432f', '#fff3da'], ['SOFT PRETZELS', 'プレッツェル', '#8a5424', '#ffe9bd'], ['ICE CREAM', 'アイスクリーム', '#f6e3e4', '#b03c5c'], ['COFFEE', 'コーヒー', '#33473c', '#f2e6cb']].forEach(([t, jp, bg, fg], i) => box(A + 240, 36 + i * 36, 236, 34, 'cart', 'cart' + i, (w, h) => { fill(bg, w, h); c.fillStyle = fg; text(c, t, w * 0.36, h / 2 + 1, 23, w * 0.62, LAT, '800'); text(c, jp, w * 0.83, h / 2 + 1, 12, w * 0.29, JP); }));
  Object.entries(WAYS).forEach(([k, t], i) => box(A + 480 + (i >> 3) * 126, (i & 7) * 22, 124, 20, 'way', 'way_' + k, (w, h) => { fill('#3f4c3c', w, h); c.fillStyle = '#f2ead4'; text(c, t, 6, h / 2 + 0.5, 14, w - 12, LAT, '700', 'left'); }));
  const lines = (c1, w, h, y, n, x = 8, g = 6.4) => { c.fillStyle = c1; for (let i = 0; i < n; i++) c.fillRect(x, y + i * g, (w - 2 * x) * (i === n - 1 ? 0.6 : 0.94 + (i % 3) * 0.03), 2.2); void h; };
  const plaque = (i, key, t, s, n) => box(A + 734, i * 45, 122, 43, 'parkplaque', key, (w, h) => { fill('#6b5636', w, h); c.strokeStyle = '#d8bf86'; c.lineWidth = 1; c.strokeRect(2.5, 2.5, w - 5, h - 5); c.fillStyle = '#f2dfae'; text(c, t, w / 2, 11, 10.5, w - 12, SER); text(c, s, w / 2, 21, 7.5, w - 14, SER, '400'); lines('rgba(242,223,174,.65)', w, h, 27, n, 14, 4.4); });
  plaque(0, 'plaque_poet', 'THE READER', 'bronze, 1928', 2); plaque(1, 'plaque_mother', 'MOTHER AND CHILD', 'bronze, 1956', 2); plaque(2, 'plaque_history', 'THE OLD GARDEN', 'laid out in 1907', 3);
  // toilets: a figure on blue, red, and both on grey
  ['m', 'w', 'a'].forEach((k, i) => box(A + 734 + i * 42, 136, 40, 40, 'wc', 'wc_' + k, (w, h) => { fill(['#2f5f9c', '#b8434a', '#4a5560'][i], w, h); c.fillStyle = '#fff'; const fig = (x, sk, s) => { c.beginPath(); c.arc(x, 8.5, 3.6 * s, 0, 7); c.fill(); c.beginPath(); if (sk) { c.moveTo(x - 3, 13.5); c.lineTo(x + 3, 13.5); c.lineTo(x + 8 * s, 27); c.lineTo(x - 8 * s, 27); } else c.rect(x - 5 * s, 13.5, 10 * s, 13.5); c.fill(); c.fillRect(x - 4 * s, 26, 3.2 * s, 10); c.fillRect(x + 0.8 * s, 26, 3.2 * s, 10); }; if (k === 'a') { fig(11.5, false, 0.86); fig(28.5, true, 0.86); c.fillRect(19.4, 6, 1.4, 29); } else fig(w / 2, k === 'w', 1); }));
  box(A + 860, 0, 104, 120, 'parkmenu', 'parkmenu', (w, h) => { fill('#2b2f2c', w, h); c.fillStyle = '#f0e6cc'; text(c, 'MENU', w / 2, 13, 15, 70, SER); [['Coffee', '420'], ['Matcha latte', '560'], ['Lemonade', '480'], ['Iced tea', '430'], ['Croissant', '360'], ['Apple cake', '520'], ['Sandwich', '680'], ['Ice cream', '450']].forEach(([a, b], i) => { c.fillStyle = i % 2 ? '#d9cfb4' : '#f0e6cc'; text(c, a, 8, 31 + i * 11, 10, 62, LAT, '600', 'left'); text(c, '¥' + b, w - 8, 31 + i * 11, 10, 26, LAT, '700', 'right'); }); });
  const N = [['#f7f3e6', '#3c6a4a', 'KEEP DOGS', 'ON A LEASH'], ['#fdf6d8', '#b0532c', 'CHERRY', 'BLOSSOM WALK'], ['#eaf1f4', '#2f5f86', 'NO DRONES', 'ドローン禁止'], ['#f6e9e4', '#a03c3c', 'FIRE ONLY', 'ON THE GRILLS']]; N.forEach(([bg, fg, a, b], i) => box(A + 968 + (i % 2) * 56, (i >> 1) * 86, 54, 84, 'parknotice', 'parknotice' + i, (w, h) => { fill(bg, w, h); c.fillStyle = fg; c.fillRect(0, 0, w, 6); text(c, a, w / 2, 18, 9.5, w - 6, LAT, '800'); text(c, b, w / 2, 29, 9.5, w - 6, b.charCodeAt(0) > 9000 ? JP : LAT, '800'); c.fillStyle = fg; c.globalAlpha = 0.85; c.beginPath(); if (i === 1) for (let k = 0; k < 5; k++) { const t = k / 5 * 6.283; c.moveTo(w / 2, 47); c.arc(w / 2 + Math.cos(t) * 6, 47 + Math.sin(t) * 6, 4.6, 0, 7); } else c.arc(w / 2, 47, 9, 0, 7); c.fill(); c.globalAlpha = 1; lines('#8a867a', w, h, 63, 3, 6); }));
}
