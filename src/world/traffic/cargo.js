// What trucks carry behind the cab: a dropside bed with its load, or a box body.
import { M, lerp, sheet, poly } from './body.js';
import { writeText } from '../../gfx/glyphs.js';

export function cargo(S, T, q, o) {
  const D = S.D, B = S.B, b = T.ext, z = (s) => B.z(s), lit = o.lit, hw = B.hw;
  if (!D.bed && !D.box) return;
  const X = D.bed || D.box, zr = z(X.s1), zf = z(X.s0), W = X.hw || hw, y0 = D.bed ? X.y : X.y0, r = S.wheel.r;
  // the frame, the mudguards, the underrun bar with the lamps
  M.matt(b, '#1c1d1f');
  b.box(-0.36, y0 - 0.2, zr + 0.06, -0.28, y0 - 0.05, zf + 0.5).box(0.28, y0 - 0.2, zr + 0.06, 0.36, y0 - 0.05, zf + 0.5);
  if (q < 2) {
    b.box(-0.62, 0.3, zf - 0.75, -0.38, y0 - 0.12, zf - 0.2).box(0.38, 0.32, zf - 0.6, 0.66, y0 - 0.12, zf - 0.1);
    b.xcyl(-W + 0.25, W - 0.25, r, -S.wb / 2, 0.05, 6).zcyl(zr + 0.8, zf + 0.3, 0, y0 - 0.24, 0.035, 6);
    for (const sd of [1, -1]) { const P = []; for (let i = 0; i <= 7; i++) { const a = (i / 7) * Math.PI * 0.9 + 0.05 * Math.PI, R = Math.min(r + 0.07, y0 - r - 0.02 + 0.0); P.push([[sd * (W - 0.02), r + Math.sin(a) * R, -S.wb / 2 + Math.cos(a) * (r + 0.09)], [sd * (W - S.wheel.wr * (D.dual ? 2.2 : 1.2)), r + Math.sin(a) * R, -S.wb / 2 + Math.cos(a) * (r + 0.09)]]); } sheet(b, P, (p) => [0, p[1] - r, p[2] + S.wb / 2]); }
  }
  const ty = D.tailY || 0.55;
  M.matt(b, '#26282a'); b.box(-W + 0.03, ty - 0.08, zr + 0.02, W - 0.03, ty + 0.08, zr + 0.07);
  for (const sd of [1, -1]) {
    const at = (x0, x1, c, e) => { if (e && lit) M.lamp(b, c, e, o.thr); else M.gloss(b, c); b.box(sd > 0 ? x0 : -x1, ty - 0.05, zr, sd > 0 ? x1 : -x0, ty + 0.05, zr + 0.025); };
    at(W - 0.26, W - 0.07, '#a01012', 0.9); if (q < 2) { at(W - 0.35, W - 0.265, '#d8740e'); at(W - 0.43, W - 0.355, '#cfd4d7'); }
  }
  if (q < 2) { const c = o.plate === 'kei' ? '#e8c21c' : o.plate === 'biz' ? '#1a5a34' : '#eceeee', fg = o.plate === 'kei' ? '#14161a' : o.plate === 'biz' ? '#f0f2f0' : '#0e4a28'; M.gloss(b, c); b.box(-0.165, ty - 0.165 + 0.06, zr - 0.012, 0.165, ty + 0.06, zr + 0.01); if (!q && o.plates) o.plates.push({ x: 0, y: ty - 0.0225, z: zr - 0.014, yaw: Math.PI, fg }); }
  if (D.bed) bed(S, b, q, o, X, W, zr, zf); else box(S, T, b, q, o, X, W, zr, zf);
}

function bed(S, b, q, o, X, W, zr, zf) {
  const g = X.gh, y = X.y;
  M.paint(b, 'body');
  b.box(-W, y - 0.07, zr, W, y, zf);
  b.box(-W, y, zr, -W + 0.035, y + g, zf - 0.04).box(W - 0.035, y, zr, W, y + g, zf - 0.04).box(-W, y, zr, W, y + g, zr + 0.035);
  b.box(-W, y, zf - 0.04, W, y + g + 0.02, zf);
  if (q < 2) {
    M.matt(b, '#8f9498'); b.box(-W + 0.03, y, zr + 0.03, W - 0.03, y + 0.008, zf - 0.04);
    M.paint(b, 'body'); // the headboard's bars
    const yh = S.gh.yr - 0.12;
    for (const x of [-W + 0.04, W - 0.04]) b.box(x - 0.02, y + g, zf - 0.04, x + 0.02, yh, zf);
    for (let i = 1; i <= 3; i++) b.box(-W + 0.04, lerp(y + g, yh, i / 3) - 0.015, zf - 0.035, W - 0.04, lerp(y + g, yh, i / 3) + 0.015, zf - 0.005);
  }
  if (!q) { // ribs, hooks, the gaps of the gates
    M.matt(b, '#0a0a0b');
    for (const sd of [1, -1]) for (const s of [0.5]) b.box(sd > 0 ? W - 0.001 : -W - 0.003, y + 0.02, lerp(zr, zf, s) - 0.004, sd > 0 ? W + 0.003 : -W + 0.001, y + g, lerp(zr, zf, s) + 0.004);
    M.gloss(b, '#9a9ea2');
    for (const sd of [1, -1]) for (let i = 0; i < 5; i++) { const zz = lerp(zr + 0.1, zf - 0.1, i / 4); b.box(sd * W - 0.012, y - 0.06, zz - 0.02, sd * W + 0.012, y - 0.03, zz + 0.02); }
  }
  const load = (o.kit || {}).load, L = zf - zr;
  if (load === 'crates') {
    const C = ['#2a5ab8', '#d8b020', '#3a7a4a', '#b03030', '#b8986a'];
    let k = 3; const n = Math.floor((L - 0.2) / 0.62);
    for (let i = 0; i < n; i++) for (const sd of [-1, 1]) for (let j = 0; j < (i * 7 + sd + 3) % 3; j++) { M.matt(b, C[(k = (k * 5 + 1) % 23) % 5]); const zz = zr + 0.12 + i * 0.62, x = sd * W * 0.46, yy = y + j * 0.3; b.box(x - 0.24, yy, zz, x + 0.24, yy + 0.28, zz + 0.56); if (!q) { M.matt(b, '#1a1b1d'); b.box(x - 0.21, yy + 0.281, zz + 0.03, x + 0.21, yy + 0.284, zz + 0.53); } }
  } else if (load === 'tarp') {
    M.matt(b, '#3f6a4c');
    const n = q ? 5 : 12, P = [];
    for (let i = 0; i <= n; i++) { const t = i / n, zz = lerp(zr + 0.02, zf - 0.03, t), h = 0.03 + 0.44 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.04 + 0.0)), 0.6) + 0.03 * Math.sin(t * 23) * Math.sin(Math.PI * t); P.push([-1, -0.98, -0.6, -0.2, 0.25, 0.62, 0.98, 1].map((u, j) => [u * (W + 0.012), j === 0 || j === 7 ? y + g - 0.1 : y + g + (j === 1 || j === 6 ? 0.01 : h * (1 - u * u * 0.5) + 0.03 * Math.sin(j * 3 + i)), zz])); }
    sheet(b, P, (p) => [p[0] * 0.4, 1, 0]);
    if (!q) { M.matt(b, '#d8d8d0'); for (let i = 2; i < n; i += 3) { const R = P[i]; for (let j = 0; j < 7; j++) b.pipe(R[j][0], R[j][1] + 0.012, R[j][2], R[j + 1][0], R[j + 1][1] + 0.012, R[j + 1][2], 0.008, 4); } }
  } else if (load === 'utility') { // tool boxes, cones, a reel, a ladder on the rack
    M.gloss(b, '#b4b8bc'); b.box(-W + 0.05, y, zf - 0.62, W - 0.05, y + 0.46, zf - 0.06);
    if (!q) { M.matt(b, '#0a0a0b'); b.box(-0.004, y + 0.05, zf - 0.625, 0.004, y + 0.42, zf - 0.618); }
    M.matt(b, '#e2611a'); for (let i = 0; i < 3; i++) b.cyl(-0.42 + i * 0.3, y, zr + 0.36, 0.13, 0.03, 0.5, q ? 5 : 9);
    M.matt(b, '#7a5a34'); b.xcyl(-0.32, 0.32, y + 0.32, (zr + zf) / 2 - 0.1, 0.3, q ? 8 : 16); M.matt(b, '#17181a'); b.xcyl(-0.24, 0.24, y + 0.32, (zr + zf) / 2 - 0.1, 0.24, q ? 6 : 12);
    M.gloss(b, '#a9adb1');
    const yr = S.gh.yr + 0.1, za = zr + 0.1, zb = zf + 0.7;
    for (const x of [-0.24, 0.24]) b.box(x - 0.02, yr, za, x + 0.02, yr + 0.05, zb);
    for (let i = 0; i < (q ? 4 : 10); i++) { const zz = lerp(za + 0.1, zb - 0.1, i / (q ? 3 : 9)); b.box(-0.24, yr + 0.012, zz - 0.014, 0.24, yr + 0.038, zz + 0.014); }
    for (const x of [-W + 0.03, W - 0.03]) b.box(x - 0.02, y + g, zr + 0.02, x + 0.02, yr, zr + 0.06); b.box(-W + 0.03, yr - 0.04, zr + 0.02, W - 0.03, yr, zr + 0.06); b.box(-W + 0.03, yr - 0.04, zf - 0.04, W - 0.03, yr, zf);
    if (!q) for (let k = 0; k < 7; k++) { M.gloss(b, k % 2 ? '#141517' : '#e8b818'); const x = lerp(-W + 0.05, W - 0.05, k / 7), d = (2 * W - 0.1) / 7; poly(b, [[x, y + 0.04, zr - 0.004], [x + d, y + 0.04, zr - 0.004], [Math.min(W - 0.05, x + d + 0.1), y + g - 0.04, zr - 0.004], [Math.min(W - 0.05, x + 0.1), y + g - 0.04, zr - 0.004]], [0, 0, -1]); }
  }
}

const HEX = { yellow: '#e8b818', blue: '#1c3f9a', redp: '#c01c1e' };
function box(S, T, b, q, o, X, W, zr, zf) {
  const f = (o.kit || {}).firm, { y0, y1 } = X;
  M.gloss(b, f ? f.col : '#e4e6e6');
  b.box(-W, y0, zr, W, y1, zf);
  M.matt(b, '#1c1d1f'); b.box(-W + 0.02, y0 - 0.09, zr + 0.02, W - 0.02, y0, zf - 0.02);
  if (q === 2) return;
  M.gloss(b, '#a4a9ad'); // aluminium corners
  for (const x of [-W, W]) for (const zz of [zr, zf]) b.box(x - 0.012, y0, zz - 0.012, x + 0.012, y1 + 0.012, zz + 0.012);
  for (const yy of [y0, y1]) { for (const x of [-W, W]) b.box(x - 0.012, yy - 0.012, zr, x + 0.012, yy + 0.012, zf); for (const zz of [zr, zf]) b.box(-W, yy - 0.012, zz - 0.012, W, yy + 0.012, zz + 0.012); }
  if (f) for (const [c, a, e] of f.bands) { M.gloss(b, HEX[c] || c); const h = (e - a) * 1.8, yb = y0 + 0.42; for (const sd of [1, -1]) poly(b, [[sd * (W + 0.004), yb, zr + 0.02], [sd * (W + 0.004), yb, zf - 0.02], [sd * (W + 0.004), yb + h, zf - 0.02], [sd * (W + 0.004), yb + h, zr + 0.02]], [sd, 0, 0]); }
  // the doors at the back: two leaves with their rods and hinges
  if (!q) {
    M.matt(b, '#0a0a0b'); b.box(-0.005, y0 + 0.03, zr - 0.004, 0.005, y1 - 0.03, zr);
    M.gloss(b, '#9a9ea2');
    for (const x of [-0.2, 0.2]) { b.cyl(x, y0 + 0.06, zr - 0.022, 0.014, 0.014, y1 - y0 - 0.12, 6); b.box(x - 0.09, y0 + 0.72, zr - 0.036, x + 0.09, y0 + 0.76, zr - 0.02); }
    for (const x of [-W + 0.03, W - 0.03]) for (let i = 0; i < 4; i++) { const yy = lerp(y0 + 0.2, y1 - 0.2, i / 3); b.box(x - 0.05, yy - 0.025, zr - 0.016, x + 0.05, yy + 0.025, zr); }
    M.matt(b, '#2a2c2e'); b.box(-W + 0.1, y0 - 0.34, zr + 0.05, W - 0.1, y0 - 0.26, zr + 0.13);
  }
  if (f && !q && T.tx) {
    const t = T.tx, oy = t.oy || 0, L = zf - zr, yT = lerp(y0, y1, 0.56);
    t.mat(0, 0, 0).hex(f.tc);
    for (const sd of [1, -1]) { t.at(sd * (W + 0.006), yT + oy, (zr + zf) / 2, sd > 0 ? Math.PI / 2 : -Math.PI / 2); writeText(t, f.name, 0, 0, 0, { face: 'geobold', size: 0.4, maxW: L * 0.82 }); }
    t.at(0, yT + 0.3 + oy, zr - 0.04, Math.PI); writeText(t, f.name, 0, 0, 0, { face: 'geobold', size: 0.2, maxW: W * 1.6 });
    t.at(0, oy, 0);
  }
}
