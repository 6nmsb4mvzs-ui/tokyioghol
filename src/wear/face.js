// Faces, skin and strands of hair. Skin is painted in a light neutral tone and tinted when drawn:
// alpha 255 = takes the person's skin colour, 0 = keeps its own (eyes, make-up, ink, underwear).
import { mk, rgb, css, mixc, rng, vn, fbm, lum } from './paint.js';
import { MOTIF, spike } from './motifs.js';
import { faceUV, headU, headV, HEAD_V } from './body.js';
import { TAU, clamp01, lerp, sstep } from './rig.js';

export const SKIN_REF = [226, 186, 164];
const DK = [32, 22, 22];

// f: { sex, eye 0..3 (shape), size, iris, brow [thickness, lift], browCol, lash 0..1, shadow: [colour, strength],
//      lip: [colour, strength], full, blush, age, stubble 0..1, stache, goatee, mole, pierce: [..], ink: [..], star }
export function paintFace(f, S) {
  const c0 = mk(S, S), c = c0.getContext('2d', { willReadFrequently: true }), m0 = mk(S, S), m = m0.getContext('2d', { willReadFrequently: true }), R = rng((f.seed || 1) * 7919);
  c.fillStyle = css(SKIN_REF); c.fillRect(0, 0, S, S); m.fillStyle = '#fff'; m.fillRect(0, 0, S, S);
  const U = (x, y) => { const p = faceUV(f.sex, x, y); return [p[0] * S, p[1] * S]; };
  const ppm = (U(0.02, 1.62)[0] - U(-0.02, 1.62)[0]) / 0.04;      // pixels per metre in the middle of the face
  // a smooth closed shape through points given in millimetres from (0, y0)
  const curve = (g, pts, close = true) => { const Q = pts.map((p) => U(p[0] / 1000, p[1] / 1000 + 1.6)); g.beginPath(); if (close) { const n = Q.length; g.moveTo((Q[n - 1][0] + Q[0][0]) / 2, (Q[n - 1][1] + Q[0][1]) / 2); for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); } else { g.moveTo(...Q[0]); for (let i = 1; i < Q.length - 1; i++) g.quadraticCurveTo(Q[i][0], Q[i][1], (Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2); g.lineTo(...Q[Q.length - 1]); } };
  const both = (fn) => { fn(1); fn(-1); };
  const soft = (x, y, rx, ry, col, a) => { const p = U(x / 1000, 1.6 + y / 1000), g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, css(col, a)); g.addColorStop(0.45, css(col, a * 0.62)); g.addColorStop(1, css(col, 0)); c.save(); c.translate(...p); c.scale((rx / 1000) * ppm, ((ry / 1000) * S) / (HEAD_V[0] - HEAD_V[1])); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); };
  const sh = [150, 92, 78], warm = [214, 120, 108], hi = [255, 232, 214];
  // form: temples, sockets, nose, under the lip and the cheekbones
  both((s) => { soft(s * 31, 22, 19, 13, sh, 0.34); soft(s * 13, 20, 7, 14, sh, 0.3); soft(s * 48, -16, 24, 26, sh, 0.13); soft(s * 60, 24, 18, 40, sh, 0.18); soft(s * 38, 2, 15, 9, hi, 0.28); soft(s * 10, -9, 4, 6, sh, 0.24); if (f.blush) soft(s * 38, -4, 26, 18, warm, f.blush * 0.7); });
  soft(0, 14, 5, 26, hi, 0.4); soft(0, -7, 7, 6, hi, 0.3);  soft(0, -50, 13, 5, sh, 0.38); soft(0, -66, 16, 9, hi, 0.25); soft(0, -88, 60, 14, sh, 0.5); soft(0, 62, 40, 24, hi, 0.2);
  // nostrils
  both((s) => { c.fillStyle = css([112, 62, 54], 0.55); curve(c, [[s * 2.6, -13.4], [s * 6.4, -11.6], [s * 7.4, -13.2], [s * 4.6, -14.6]]); c.fill(); });
  // age: folds and lines
  if (f.age) both((s) => { c.strokeStyle = css(sh, 0.5 * f.age); c.lineWidth = 0.0016 * ppm; for (const L of [[[s * 14, -9], [s * 22, -20], [s * 25, -34]], [[s * 22, 11], [s * 33, 8], [s * 41, 13]], [[s * 46, 24], [s * 55, 27]], [[s * 46, 20], [s * 55, 18]]]) { curve(c, L, false); c.stroke(); } }), [50, 58, 66].forEach((y) => { c.strokeStyle = css(sh, 0.28 * f.age); curve(c, [[-30, y], [0, y + 2], [30, y]], false); c.stroke(); });
  if (f.stubble) { const g = m; void g; both((s) => { soft(s * 24, -44, 28, 24, [70, 58, 58], f.stubble * 0.5); }); soft(0, -56, 26, 18, [66, 54, 54], f.stubble * 0.5); soft(0, -24, 17, 6, [66, 54, 54], f.stubble * 0.55); }
  // eyes
  const E = f.eye || 0, k = f.size || 1, tilt = [0, 1.6, -0.8, 0.8][E], op = [5.2, 4.3, 5.6, 3.7][E] * k, wd = [13.6, 14, 13, 14][E] * (0.92 + 0.08 * k), ey = 21.5, ex = 31;
  both((s) => {
    const X = (q) => s * (ex + q), T = (q) => (q / wd) * tilt;
    const lid = [[X(-wd), ey - 1.4 - T(wd)], [X(-wd * 0.55), ey + op * 0.62], [X(0), ey + op], [X(wd * 0.55), ey + op * 0.86 + T(wd) * 0.5], [X(wd), ey + 0.4 + T(wd)]], low = [[X(wd * 0.6), ey - op * 0.6 + T(wd) * 0.4], [X(0), ey - op * 0.82], [X(-wd * 0.6), ey - op * 0.62]];
    const [shc, sha] = f.shadow || [sh, 0.25];
    soft(s * ex, ey + 3.4, wd * 1.5, 11, shc, Math.min(0.95, sha)); if (sha > 0.6) { soft(s * ex, ey - 3, wd * 1.35, 8, shc, sha * 0.7); soft(s * (ex + 4), ey + 1, wd * 1.4, 7, shc, sha * 0.8); }
    const shape = lid.concat(low);
    if (f.closed) { c.fillStyle = css(mixc(SKIN_REF, sha > 0.5 ? shc : sh, 0.3)); curve(c, shape); c.fill(); }
    for (const g of f.closed ? [] : [c, m]) { curve(g, shape); g.save(); g.clip(); g.fillStyle = g === c ? css([206, 197, 192]) : '#000'; g.fillRect(0, 0, S, S); if (g === c) { const p = U((s * (ex - 0.6)) / 1000, 1.6 + (ey + 0.5) / 1000), rr = 0.0067 * ppm * k; c.fillStyle = css(mixc(f.iris || [62, 38, 26], [0, 0, 0], 0.35)); c.beginPath(); c.arc(p[0], p[1], rr, 0, TAU); c.fill(); c.fillStyle = css(f.iris || [62, 38, 26]); c.beginPath(); c.arc(p[0], p[1] + rr * 0.12, rr * 0.8, 0, TAU); c.fill(); c.fillStyle = '#080607'; c.beginPath(); c.arc(p[0], p[1], rr * 0.44, 0, TAU); c.fill(); c.fillStyle = 'rgba(20,14,16,.45)'; curve(c, lid.concat([[X(wd), ey + op * 1.2], [X(-wd), ey + op * 1.2]].reverse().map((q) => q))); c.fillStyle = 'rgba(30,18,20,.35)'; c.fillRect(p[0] - S, p[1] - rr * 2.6, S * 2, rr * 1.7); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(p[0] - rr * 0.34, p[1] - rr * 0.36, rr * 0.24, 0, TAU); c.fill(); } g.restore(); }
    // lashes, liner, the fold of the lid
    const lw = (0.6 + 1.6 * (f.lash || 0)) / 1000 * ppm;
    for (const g of [c, m]) { g.strokeStyle = g === c ? css(DK, 0.95) : 'rgba(0,0,0,.9)'; g.lineCap = 'round'; g.lineWidth = lw * (f.closed ? 1.4 : 1.15); curve(g, (f.closed ? [lid[0], ...low.slice().reverse(), lid[4]] : lid).concat(f.lash > 0.4 ? [[X(wd + 3.4 * f.lash), ey + 2.6 + T(wd) * 1.5]] : []), false); g.stroke(); g.lineWidth = lw * (f.lash > 0.6 ? 0.9 : 0.4); g.globalAlpha = f.lash > 0.6 ? 0.9 : 0.55; curve(g, [[X(wd * 0.95), ey + T(wd)]].concat(low, [[X(-wd * 0.9), ey - 1.2]]), false); g.stroke(); g.globalAlpha = 1; }
    c.strokeStyle = css(mixc(sh, DK, 0.35), 0.55); c.lineWidth = 0.0009 * ppm; if (E !== 3) { curve(c, lid.map(([a, b], i) => [a, b + 2.2 + (i === 2 ? 0.8 : 0)]), false); c.stroke(); }
    // brow
    const [bt, bl] = f.brow || [2.2, 0], bc = f.browCol ? rgb(f.browCol) : [44, 32, 30], by = 41 + bl;
    for (const g of [c, m]) { g.fillStyle = g === c ? css(bc, 0.88) : 'rgba(0,0,0,.85)'; curve(g, [[s * 15, by - 1.6], [s * 24, by + 0.6], [s * 36, by + 3], [s * 48, by - 1], [s * 37, by + 3 - bt * 1.1], [s * 24, by - bt * 1.35], [s * 15.4, by - bt * 1.5 - 0.6]]); g.fill(); }
  });
  // lips
  const [lc, la] = f.lip || [[186, 96, 92], 0.55], fl = f.full || 1, lw = f.sex ? 21 : 23, ly = -39.5;
  c.save(); c.fillStyle = css(rgb(lc), la); curve(c, [[-lw, ly], [-9, ly + 3.8 * fl], [-3, ly + 5 * fl], [0, ly + 4 * fl], [3, ly + 5 * fl], [9, ly + 3.8 * fl], [lw, ly], [9, ly - 5.4 * fl], [0, ly - 6.6 * fl], [-9, ly - 5.4 * fl]]); c.fill(); if (la > 0.75) { m.fillStyle = `rgba(0,0,0,${(la - 0.6) * 2})`; curve(m, [[-lw, ly], [-9, ly + 3.8 * fl], [0, ly + 4.4 * fl], [9, ly + 3.8 * fl], [lw, ly], [9, ly - 5.4 * fl], [0, ly - 6.6 * fl], [-9, ly - 5.4 * fl]]); m.fill(); }
  c.strokeStyle = css(mixc(rgb(lc), DK, 0.7), 0.85); c.lineWidth = 0.0011 * ppm; curve(c, [[-lw * 0.96, ly - 0.2], [-8, ly + 0.3], [0, ly - 0.6], [8, ly + 0.3], [lw * 0.96, ly - 0.2]], false); c.stroke(); c.restore(); soft(0, ly - 3.4, 8, 2.4, [255, 224, 214], 0.35);
  // beard
  const ink = (fn) => { for (const g of [c, m]) { g.fillStyle = g === c ? css(DK, 0.82) : 'rgba(0,0,0,.8)'; fn(g); } };
  if (f.stache) ink((g) => { both((s) => { curve(g, [[s * 1, -24], [s * 10, -23], [s * 21, -31], [s * 23, -36], [s * 14, -32], [s * 1, -31]]); g.fill(); }); });
  if (f.goatee) ink((g) => { curve(g, [[-9, -52], [0, -50], [9, -52], [12, -66], [6, -80], [-6, -80], [-12, -66]]); g.fill(); });
  // piercings and small tattoos
  const ball = (x, y, r) => { const p = U(x / 1000, 1.6 + y / 1000), q = (r / 1000) * ppm; for (const g of [c, m]) { if (g === c) { const G = c.createRadialGradient(p[0] - q * 0.4, p[1] - q * 0.4, 0, p[0], p[1], q); G.addColorStop(0, '#fff'); G.addColorStop(0.5, '#a9acb4'); G.addColorStop(1, '#3a3b42'); c.fillStyle = G; } else m.fillStyle = '#000'; g.beginPath(); g.arc(p[0], p[1], q, 0, TAU); g.fill(); } };
  for (const p of f.pierce || []) { if (p === 'nose') ball(9.6, -8, 1.3); if (p === 'septum') { ball(-2.6, -16.6, 1.1); ball(2.6, -16.6, 1.1); ball(0, -17.6, 1.1); } if (p === 'lip') { ball(-9, -46.5, 1.4); ball(9, -46.5, 1.4); } if (p === 'lip1') ball(0, -49.5, 1.4); if (p === 'brow') { ball(43, 47, 1.3); ball(45, 38, 1.3); } if (p === 'bridge') { ball(-7, 27, 1.2); ball(7, 27, 1.2); } }
  const mot = (name, x, y, r, col, rot = 0) => { const p = U(x / 1000, 1.6 + y / 1000), q = (r / 1000) * ppm; for (const g of [c, m]) { g.save(); g.translate(...p); g.rotate(rot); g.scale(q, q); const l = g === c ? css(col, 0.9) : '#000'; MOTIF[name](g, { a: l, b: l, d: g === c ? css(SKIN_REF) : '#fff', l: g === c ? css(SKIN_REF) : '#fff', r: rng(3) }); g.restore(); } };
  for (const [name, x, y, r, col, rot] of f.ink || []) mot(name, x, y, r, col || [38, 40, 48], rot);
  if (f.freckles) for (let i = 0; i < 46; i++) { const x = (R() - 0.5) * 84, y = 2 + (R() - 0.5) * 24 - Math.abs(x) * 0.08; soft(x, y, 1.3, 1.3, [150, 88, 62], 0.55); }
  if (f.mole) soft(f.mole[0], f.mole[1], 1.7, 1.7, [52, 30, 28], 1);
  // the ears' inside
  both((s) => { const u = headU(s * 1.72) * S, v = headV(1.612) * S; c.fillStyle = css(sh, 0.35); c.beginPath(); c.ellipse(u, v, S * 0.012, S * 0.055, 0, 0, TAU); c.fill(); });
  return skinPass(c, m, S, 0.3, f.tint);
}
// grain and unevenness; tint: bake a skin colour in (the player) instead of leaving it to alpha
function skinPass(c, m, S, k, tint) {
  const D = c.getImageData(0, 0, S, S), d = D.data, q = m.getImageData(0, 0, S, S).data, t = tint ? rgb(tint).map((v, i) => v / SKIN_REF[i]) : null, z = 512 / S;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4, a = q[i] / 255, n = 1 + ((fbm(x * z * 0.05, y * z * 0.05) - 0.5) * 0.16 + (vn(x * z * 0.9, y * z * 0.9) - 0.5) * 0.06) * a, w = (vn(x * z * 0.03 + 7, y * z * 0.03) - 0.5) * 12 * a * k;
    for (let j = 0; j < 3; j++) { let v = d[i + j] * n + (j === 0 ? w : j === 2 ? -w * 0.4 : -w * 0.6); if (t) v *= lerp(1, t[j], a); d[i + j] = v; }
    d[i + 3] = t ? 255 : a * 255;
  }
  return { S, data: d, nrm: null, gloss: 0.16 };
}

// the body's skin with the plain underlayer (regions: SKIN_UV in body.js)
export function paintSkin(sex, S, o = {}) {
  const c = mk(S, S).getContext('2d', { willReadFrequently: true }), m = mk(S, S).getContext('2d', { willReadFrequently: true }), sh = [156, 98, 82], warm = [220, 134, 118], hi = [255, 230, 212];
  c.fillStyle = css(SKIN_REF); c.fillRect(0, 0, S, S); m.fillStyle = '#fff'; m.fillRect(0, 0, S, S);
  const soft = (x, y, rx, ry, col, a) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, css(col, a)); g.addColorStop(0.5, css(col, a * 0.55)); g.addColorStop(1, css(col, 0)); c.save(); c.translate(x * S, y * S); c.scale(rx * S, ry * S); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); };
  const tx = (t) => 0.5 * t, ty = (y) => 0.5 * ((1.5 - y) / 0.75), ly = (y) => ((1.03 - y) / 1.0) * 0.86, ay = (y) => 0.5 + 0.5 * ((1.44 - y) / 0.6);
  // collar bones, chest, back, belly
  for (const s of [-1, 1]) { soft(tx(0.5 + s * 0.09), ty(1.425), 0.045, 0.006, hi, 0.5); soft(tx(0.5 + s * 0.09), ty(1.415), 0.045, 0.007, sh, 0.35); soft(tx(0.5 + s * 0.085), ty(1.27), 0.04, 0.02, sh, sex ? 0 : 0.2); soft(tx(s > 0 ? 0.09 : 0.91), ty(1.3), 0.03, 0.05, sh, 0.22); }
  soft(tx(0.5), ty(1.2), 0.008, 0.12, sh, 0.2); soft(tx(0.5), ty(1.07), 0.006, 0.01, sh, 0.6); soft(0.002, ty(1.2), 0.01, 0.2, sh, 0.35); soft(0.498, ty(1.2), 0.01, 0.2, sh, 0.35);
  // knees, shins, elbows, knuckles
  for (const x of [0.5625, 0.9375]) { soft(x, ly(0.475), 0.03, 0.022, warm, 0.4); soft(x, ly(0.445), 0.03, 0.012, sh, 0.35); soft(x, ly(0.3), 0.008, 0.12, hi, 0.3); } for (const x of [0.6875, 0.8125]) soft(x, ly(0.47), 0.03, 0.03, sh, 0.25);
  soft(0.0, ay(1.105), 0.03, 0.02, warm, 0.45); soft(0.25, ay(1.105), 0.03, 0.02, warm, 0.45); soft(0.125, ay(1.1), 0.03, 0.012, sh, 0.25);
  for (let i = 0; i < 4; i++) { const x = 0.25 + 0.25 * (0.07 + 0.115 * i); for (const v of [0.56, 0.72, 0.86]) soft(x, 0.5 + 0.25 * v, 0.011, 0.006, warm, 0.5); c.fillStyle = css(o.nails ? rgb(o.nails) : [240, 200, 188]); c.beginPath(); c.ellipse(x - 0.004 * 1, 0.5 + 0.25 * 0.95, 0.0055, 0.008, 0, 0, TAU); c.save(); c.scale(S, S); c.beginPath(); c.ellipse(x, 0.5 + 0.25 * 0.945, 0.0055, 0.0075, 0, 0, TAU); c.fill(); c.restore(); if (o.nails) { m.save(); m.scale(S, S); m.fillStyle = '#000'; m.beginPath(); m.ellipse(x, 0.5 + 0.25 * 0.945, 0.0055, 0.0075, 0, 0, TAU); m.fill(); m.restore(); } }
  soft(0.375, 0.79, 0.2, 0.03, sh, 0.5);
  // plain underwear: short trunks, and a plain vest
  const under = (col) => { for (const g of [c, m]) { g.fillStyle = g === c ? css(col) : '#000'; g.fillRect(0.5 * S, 0, 0.5 * S, ly(0.74) * S); g.fillRect(0, ty(0.99) * S, 0.5 * S, 0.5 * S - ty(0.99) * S); if (sex) g.fillRect(0, ty(1.375) * S, 0.5 * S, (ty(1.02) - ty(1.375)) * S); } };
  under(o.under ? rgb(o.under) : [58, 58, 64]);
  // tattoos: [motif, region x, y, size, rotation]
  for (const [name, x, y, r, rot = 0, sx = 1] of o.ink || []) for (const g of [c, m]) { g.save(); g.translate(x * S, y * S); g.rotate(rot); g.scale(r * S * sx, r * S); const l = g === c ? css([40, 42, 52], 0.88) : 'rgba(0,0,0,.85)', w = g === c ? css(SKIN_REF) : '#fff'; MOTIF[name](g, { a: l, b: l, d: w, l: w, r: rng(5) }); g.restore(); }
  return skinPass(c, m, S, 0.4, o.tint);
}

// strands: red = light and dark, green = where a second colour shows, blue = depth at the root,
// alpha = loose ends
export function paintHair(S) {
  const c = mk(S, S).getContext('2d', { willReadFrequently: true }), D = c.createImageData(S, S), d = D.data, R = rng(4711);
  const per = new Float32Array(S), str = new Float32Array(S), tip = new Float32Array(S);
  for (let x = 0; x < S; x++) { per[x] = 0.5 * vn(x * 0.09 * (512 / S), 3) + 0.3 * vn(x * 0.33 * (512 / S), 9) + 0.2 * R(); str[x] = vn(x * 0.045 * (512 / S), 77); }
  for (let x = 0; x < S; x++) { const u = x / S, l = (u - 0.505) / 0.12, k = Math.floor(l), f = l - k; tip[x] = u > 0.5 ? 1 - Math.pow(Math.abs(f - 0.5) * 2, 1.6) * 0.62 - 0.22 * vn(x * 0.42 * (512 / S), 31) - 0.06 * R() : 0.985 - 0.17 * vn(x * 0.3 * (512 / S), 31) - 0.05 * R(); }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4, v = y / S, u = x / S, wav = Math.floor(x + 2.2 * Math.sin(v * 9 + x * 0.02)) & (S - 1), p = per[wav];
    // a soft band of shine across the upper third, darker between the strands and at the root
    const shine = Math.exp(-(((v - 0.27 - 0.12 * str[wav] - 0.05 * p) / 0.1) ** 2)) * 0.24 * (0.4 + p), L = 0.3 + 0.66 * p + shine - 0.22 * Math.pow(1 - v, 6) - 0.1 * v * (1 - p);
    d[i] = clamp01(L) * 255; d[i + 1] = sstep(0.56, 0.7, str[wav]) * 255; d[i + 2] = v * 255;
    d[i + 3] = v > tip[x] ? 0 : 255;
    if (u > 0.485 && u < 0.5 && v > 0.97) { d[i] = 40; d[i + 3] = 255; }
  }
  return { S, data: d, nrm: null, gloss: 0.3 };
}

// the faces of the people in the streets
export const FACES = [
  // women
  { sex: 1, eye: 0, lash: 0.35, blush: 0.25 }, { sex: 1, eye: 1, lash: 0.8, shadow: [[58, 40, 52], 0.75], lip: [[120, 40, 52], 0.85], brow: [1.3, 1.5], pierce: ['nose'] },
  { sex: 1, eye: 2, size: 1.12, lash: 1, shadow: [[214, 150, 140], 0.45], lip: [[222, 120, 126], 0.7], blush: 0.5, iris: [104, 72, 48], brow: [1.6, 1], browCol: '8a6248' }, { sex: 1, eye: 3, lash: 0.2, mole: [17, -30], full: 1.1 },
  { sex: 1, eye: 1, lash: 0.9, shadow: [[24, 20, 26], 0.95], lip: [[38, 20, 28], 0.95], brow: [1.1, 2.5], pierce: ['septum', 'lip1'], ink: [['star', 38, 6, 3.2]] }, { sex: 1, eye: 0, freckles: 1, lash: 0.25, blush: 0.4, browCol: '6a4a34', iris: [86, 106, 92] },
  { sex: 1, eye: 2, lash: 0.6, shadow: [[96, 130, 190], 0.55], lip: [[232, 140, 160], 0.8], full: 1.2, brow: [1.2, 1.5] }, { sex: 1, eye: 3, age: 0.9, lash: 0.1, lip: [[176, 90, 88], 0.5], brow: [1.7, -1] },
  // men
  { sex: 0, eye: 0 }, { sex: 0, eye: 3, stubble: 0.6, brow: [3, -1] }, { sex: 0, eye: 1, brow: [2.6, 0], pierce: ['brow'], lash: 0.15 }, { sex: 0, eye: 3, goatee: 1, stache: 1, stubble: 0.4, brow: [3.2, -1] },
  { sex: 0, eye: 1, lash: 0.7, shadow: [[30, 24, 30], 0.7], pierce: ['lip', 'nose'], brow: [2, 0.5] }, { sex: 0, eye: 2, blush: 0.15, brow: [2.4, 0.5], mole: [-22, -8] }, { sex: 0, eye: 0, stubble: 0.9, brow: [3.4, -0.6], age: 0.35 }, { sex: 0, eye: 3, age: 1, stubble: 0.35, brow: [2.6, -1.5], browCol: '77706a' },
].map((f, i) => ({ seed: i + 3, ...f }));
// the player: pale, dark round the eyes, ink and metal
export const PLAYER_FACE = { sex: 0, seed: 77, eye: 1, size: 1.08, lash: 0.55, iris: [74, 92, 98], shadow: [[44, 30, 38], 0.62], lip: [[172, 92, 92], 0.55], full: 1.08, brow: [2.1, 0.4], browCol: '4a2a20', pierce: ['nose', 'lip', 'bridge'], ink: [['cross', 39, -4, 5], ['barbed', -30, 52, 14, [40, 42, 50], 0.12]], mole: [22, -26], blush: 0.12, tint: 'e6c2ae' };
void spike; void lum;
