// Faces, skin and strands of hair. Skin is painted in a light neutral tone and tinted when drawn:
// alpha 255 = takes the person's skin colour, 0 = keeps its own (eyes, make-up, ink, underwear).
import { mk, rgb, css, mixc, rng, vn, fbm, lum } from './paint.js';
import { MOTIF, spike } from './motifs.js';
import { HAND } from './rig.js';
import { HU } from './hands.js';
import { faceUV, headU, headV, HEAD_V, FEAT, FACE_H, TILE, EYE_R, eyeOf, lipsOf } from './head.js';
import { TAU, clamp01, lerp, sstep } from './rig.js';

export const SKIN_REF = [226, 186, 164];
// A skin colour as it has to be painted: daylight washes light colours out, so they are kept
// deeper and warmer than they look.
export const flesh = (c) => { const L = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2], b = sstep(70, 200, L), k = 1.05 + 0.42 * b, d = 0.98 - 0.08 * b; return c.map((v) => Math.max(0, Math.min(255, (L + (v - L) * k) * d))); };
// the same colour, but stronger
const rich = (c, k) => { const L = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; return c.map((v) => Math.max(0, Math.min(255, L + (v - L) * k))); };
const DK = [26, 17, 19];

// f: { sex, shape (bones, see head.js), eye 0..3 (outline), size, iris, brow [thickness, lift], browCol, lash 0..1, shadow: [colour, strength],
//      lip: [colour, strength], full, blush, age, stubble 0..1, stache, goatee, mole, pierce: [..], ink: [..], star }
// Places are millimetres from the middle of the face at the height 1.6 m; the heights of the
// features come from the sculpted head (FEAT in body.js).
export function paintFace(f, S) {
  const c0 = mk(S, S), c = c0.getContext('2d', { willReadFrequently: true }), m0 = mk(S, S), m = m0.getContext('2d', { willReadFrequently: true }), R = rng((f.seed || 1) * 7919);
  c.fillStyle = css(SKIN_REF); c.fillRect(0, 0, S, S); m.fillStyle = '#fff'; m.fillRect(0, 0, S, S);
  const F = FEAT[f.sex], mm = (y) => (y - 1.6) * 1000, ey = mm(F.eye), ex = F.ex * 1000, ty = mm(F.tip), ny = mm(F.base), my = mm(F.mouth), cy = mm(F.chin), W = f.sex, K = W ? 1 : 0;
  const memo = new Map(), U = (x, y) => { const k = Math.round(x * 20) * 1e5 + Math.round(y * 20); let p = memo.get(k); if (!p) { const q = faceUV(f.sex, x / 1000, y / 1000 + 1.6); p = [q[0] * S, q[1] * S]; memo.set(k, p); } return p; };
  const ppx = (U(20, ey)[0] - U(-20, ey)[0]) / 40, ppy = (S * FACE_H) / ((HEAD_V[0] - HEAD_V[1]) * 1000);      // pixels per millimetre
  const poly = (g, P, close = true) => { g.beginPath(); P.forEach((p, i) => { const q = U(p[0], p[1]); i ? g.lineTo(...q) : g.moveTo(...q); }); if (close) g.closePath(); };
  // a smooth line through points
  const curve = (g, P, close = false) => { const Q = P.map((p) => U(p[0], p[1])); g.beginPath(); if (close) { const n = Q.length; g.moveTo((Q[n - 1][0] + Q[0][0]) / 2, (Q[n - 1][1] + Q[0][1]) / 2); for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); } else { g.moveTo(...Q[0]); for (let i = 1; i < Q.length - 1; i++) g.quadraticCurveTo(Q[i][0], Q[i][1], (Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2); g.lineTo(...Q[Q.length - 1]); } };
  const both = (fn) => { fn(1); fn(-1); }, two = (fn) => { fn(c, 1); fn(m, 0); }, span = (a, b, n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(lerp(a, b, i / n)));
  const softG = (g, x, y, rx, ry, col, a, rot = 0) => { const p = U(x, y), G = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (let k = 0; k <= 6; k++) G.addColorStop(k / 6, css(col, a * Math.pow(0.5 + 0.5 * Math.cos((Math.PI * k) / 6), 1.25))); g.save(); g.translate(...p); g.rotate(rot); g.scale(rx * ppx, ry * ppy); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };
  const soft = (x, y, rx, ry, col, a, rot) => softG(c, x, y, rx, ry, col, a, rot);
  const sh = [172, 98, 76], deep = [118, 54, 44], warm = [226, 104, 84], hi = [255, 222, 186], cool = [168, 146, 126], gold = [236, 188, 138];
  const O = eyeOf(f), L = lipsOf(f), lash = f.lash || 0, [shc, sha] = f.shadow || [sh, 0], bc = f.browCol ? rgb(f.browCol) : [38, 28, 26];

  // ---- the form: the sculpture throws the real shades, the paint only helps them
  // blood and light: gold on the forehead, red over the cheeks, the nose, the lids and the ears
  soft(0, 52, 60, 30, gold, 0.3); soft(0, -6, 64, 26, warm, 0.16); soft(0, ty + 3, 14, 13, warm, 0.26); soft(0, cy + 4, 20, 13, warm, 0.24); soft(0, my + 2, 30, 14, warm, 0.14);
  both((s) => { soft(s * 36, -13, 32, 26, warm, 0.13 + (f.blush || 0) * 0.22, s * -0.3); soft(s * ex, ey + 6, 18, 9, [208, 108, 100], 0.16); soft(s * 62, -20, 20, 34, gold, 0.24); const u = headU(s * 1.72) * S, v = headV(1.606) * S, G = c.createRadialGradient(0, 0, 0, 0, 0, 1); G.addColorStop(0, css([222, 96, 80], 0.42)); G.addColorStop(0.6, css([222, 96, 80], 0.28)); G.addColorStop(1, css([222, 92, 76], 0)); c.save(); c.translate(u, v); c.scale(S * 0.045, S * 0.15); c.fillStyle = G; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); });
  soft(0, 62, 58, 30, hi, 0.18); soft(0, cy - 22, 80, 16, deep, 0.42); if (!W) soft(0, cy - 2, 40, 14, cool, 0.12);
  both((s) => {
    soft(s * 68, 30, 20, 52, sh, 0.3); soft(s * 60, -32, 22, 40, sh, 0.32); soft(s * 45, -30, 14, 22, sh, W ? 0.12 : 0.2, s * 0.5);
     soft(s * 43, 5, 14, 5, hi, 0.4, s * -0.35);
    // round the eye: the socket, the root of the nose, under the lower lid
    soft(s * (ex - 2), ey + 10, 17, 6.5, sh, 0.4); soft(s * 14, ey + 4, 6, 11, sh, 0.44); soft(s * (ex + 1), ey - 9.5, 16, 4.6, [176, 104, 98], 0.18 + 0.36 * (f.tired || 0)); soft(s * (ex + 6), ey + 21, 13, 4.5, hi, 0.24);
    soft(s * 9.6, ty + 12, 4, 17, sh, 0.34); soft(s * (W ? 13 : 15), ny + 2, 3.6, 6.5, sh, 0.32); soft(s * 23, my + 9, 4, 12, sh, 0.1 + 0.34 * (f.age || 0), s * -0.5);
  });
  if (f.bruise) {
    const B = f.bruise > 1 ? [[126, 128, 62], [172, 146, 66], [112, 84, 92]] : [[84, 40, 72], [150, 58, 72], [54, 26, 56]];
    soft(ex, ey - 3, 25, 19, B[1], 0.62); soft(ex + 3, ey - 7, 19, 10, B[0], 0.75); soft(ex, ey + 11, 17, 6, B[2], 0.6); soft(47, -24, 19, 15, B[0], 0.5, 0.4); soft(-52, my + 6, 17, 13, B[f.bruise > 1 ? 1 : 0], 0.46); soft(-40, ey + 27, 13, 7, B[1], 0.42);
    soft(-15, my + 1, 6, 5, [120, 26, 30], f.bruise > 1 ? 0.4 : 0.85); soft(50, ey + 27, 8, 2.6, [120, 26, 30], f.bruise > 1 ? 0.35 : 0.8, 0.3);
  }
  soft(0, ty + 14, 3, 20, hi, 0.42); soft(0, ty, 9, 7, warm, 0.24); soft(0.4, ty + 1.8, 3.2, 2.6, hi, 0.72);
  soft(0, ny + 1, 9, 2.4, deep, 0.2); soft(0, (ny + my + L.uh) / 2, 2.2, 5, sh, 0.32); both((s) => soft(s * 4, (ny + my + L.uh) / 2, 1.6, 4.6, hi, 0.26));
  soft(0, my - L.lh - 4.5, 11, 3, deep, 0.36); soft(0, cy + 2, 10, 6, hi, 0.26);
  if (!W) { soft(0, my - 13, 42, 20, cool, 0.14); both((s) => soft(s * 38, my - 2, 20, 22, cool, 0.12)); }
  // nostrils, the wings
  both((s) => {
    const N = W ? 0.88 : 1;
    c.fillStyle = css([74, 34, 32], 0.8); curve(c, [[s * 2.8 * N, ny + 1.4], [s * 4.8 * N, ny + 2.8], [s * 7.8 * N, ny + 2.6], [s * 7.6 * N, ny + 1.1], [s * 4.8 * N, ny + 0.5]], true); c.fill();
    c.strokeStyle = css(deep, 0.3); c.lineCap = 'round'; c.lineWidth = 0.8 * ppx; curve(c, [[s * 11.6 * N, ny + 1.4], [s * 13.9 * N, ny + 3.2], [s * 14.2 * N, ny + 6.2]]); c.stroke();
  });
  // age: folds and lines
  if (f.age) { c.lineCap = 'round'; both((s) => { c.strokeStyle = css(deep, 0.42 * f.age); c.lineWidth = 1.1 * ppx; for (const P of [[[s * 15, ny + 4], [s * 22, my + 9], [s * 26, my - 3]], [[s * (ex - 10), ey - 9], [s * ex, ey - 12.5], [s * (ex + 11), ey - 10]], [[s * 49, ey + 3], [s * 57, ey + 7]], [[s * 49, ey - 1], [s * 57, ey - 3]]]) { curve(c, P); c.stroke(); } }); [50, 58, 66].forEach((y) => { c.strokeStyle = css(sh, 0.36 * f.age); curve(c, [[-32, y], [0, y + 2.5], [32, y]]); c.stroke(); }); }

  // ---- hair of the face: short strokes, no solid shapes
  const hairs = (n, pick, len, wd, a, col, ang) => { for (let i = 0; i < n; i++) { const x = ((i * 0.7548776662 + 0.31) % 1 - 0.5) * 100 + (R() - 0.5) * 2, y = -12 - ((i * 0.5698402910 + 0.17) % 1) * 78 + (R() - 0.5) * 2, k = pick(x, y); if (!(R() < k)) continue; const p = U(x, y), q = ang(x, y) + (R() - 0.5) * 0.9, l = len * (0.6 + 0.8 * R()) * ppx; for (const g of [c, m]) { g.strokeStyle = g === c ? css(col, a * (0.6 + 0.6 * R())) : `rgba(0,0,0,${a * 0.6})`; g.lineWidth = wd * ppx; g.beginPath(); g.moveTo(...p); g.lineTo(p[0] + Math.sin(q) * l, p[1] + Math.cos(q) * l); g.stroke(); } } };
  const lipIn = (x, y) => Math.abs(x) < L.w + 1.5 && y - my < L.up(Math.min(1, Math.abs(x) / L.w)) + 1.6 && y - my > L.low(Math.min(1, Math.abs(x) / L.w)) - 1.6;
  const jaw = (x, y) => (lipIn(x, y) ? 0 : Math.abs(x) < 25 ? (y < my - 10 || (y < ny - 2 && y > my + 5) ? 1 : 0.25) : sstep(-20 + (Math.abs(x) - 25) * 0.95, -40 + (Math.abs(x) - 25) * 0.95, y));
  if (f.stubble) { soft(0, my - 17, 34, 20, [92, 78, 78], f.stubble * 0.38); soft(0, my + 10, 20, 5, [92, 78, 78], f.stubble * 0.32); both((s) => soft(s * 38, my - 4, 17, 22, [92, 78, 78], f.stubble * 0.28)); hairs(Math.min(3600, S * 6 * f.stubble), jaw, 1.1, 0.5, 0.42, bc, () => 0); }
  if (f.stache) { soft(0, my + 11, 19, 4.4, bc, 0.5); hairs(5200, (x, y) => (Math.abs(x) < 23 && y < ny - 2 - Math.abs(x) * 0.16 && y > my + 5 - Math.abs(x) * 0.3 ? 1 : 0), 4, 0.6, 0.62, bc, (x) => x * 0.035); }
  if (f.goatee) { soft(0, my - 21, 13, 13, bc, 0.5); hairs(6400, (x, y) => (Math.abs(x) < 13 - Math.max(0, my - 30 - y) * 0.3 && y < my - 11.5 && y > my - 44 ? 1 : 0), 4.5, 0.6, 0.62, bc, (x) => -x * 0.03); }

  // ---- eyes
  const k = f.size || 1, ir = rich(f.iris || [92, 54, 30], 1.55).map((v) => Math.min(255, v * 1.14 + 4)), IR = 6.9 * (0.5 + 0.5 * k);
  // one eyeball: the middle of the pupil at p, qx and qy pixels per mm
  const ballPic = (p, qx, qy, top) => {
    const disc = (q, st, dx = 0, dy = 0, q2 = q) => { c.fillStyle = st; c.beginPath(); c.ellipse(p[0] + dx * qx, p[1] + dy * qy, q * qx, q2 * qy, 0, 0, TAU); c.fill(); };
    disc(IR * 1.07, css([30, 22, 26], 0.85));
    const G = c.createRadialGradient(p[0], p[1] + IR * qy * 0.5, 0, p[0], p[1] + IR * qy * 0.1, IR * qy * 1.05); G.addColorStop(0, css(mixc(ir, [255, 240, 210], 0.5))); G.addColorStop(0.5, css(mixc(ir, [255, 240, 210], 0.1))); G.addColorStop(1, css(mixc(ir, [0, 0, 0], 0.55))); disc(IR * 0.96, G);
    if (IR * qx > 9) { c.lineWidth = Math.max(0.6, IR * qx * 0.03); for (let i = 0; i < 46; i++) { const a = (i / 46) * TAU + R() * 0.12, q = IR * (0.44 + 0.1 * R()), q2 = IR * (0.7 + 0.22 * R()); c.strokeStyle = i % 2 ? css(mixc(ir, [255, 244, 220], 0.55), 0.42) : css(mixc(ir, [0, 0, 0], 0.65), 0.45); c.beginPath(); c.moveTo(p[0] + Math.cos(a) * q * qx, p[1] + Math.sin(a) * q * qy); c.lineTo(p[0] + Math.cos(a) * q2 * qx, p[1] + Math.sin(a) * q2 * qy); c.stroke(); } }
    disc(IR * 0.42, '#060405');
    const sh2 = c.createLinearGradient(0, p[1] - top * qy, 0, p[1] + 1.5 * qy); sh2.addColorStop(0, 'rgba(24,10,12,.56)'); sh2.addColorStop(0.45, 'rgba(24,10,12,.2)'); sh2.addColorStop(1, 'rgba(20,10,14,0)'); c.fillStyle = sh2; c.fillRect(p[0] - 22 * qx, p[1] - 22 * qy, 44 * qx, 23.5 * qy);
    disc(IR * 0.2, 'rgba(255,255,255,.97)', -IR * 0.34, -IR * 0.34, IR * 0.24); disc(IR * 0.11, 'rgba(255,255,255,.6)', IR * 0.36, IR * 0.36);
  };
  both((s) => {
    const P = (q, top, d = 0, e = 0) => [s * (ex + q * O.w + e), ey + O.line(q, top) + d], N = 16;
    const upL = (d0, d1 = d0, e = 0) => span(-1, 1, N, (q) => { const t = (q + 1) / 2, h = lerp(d0, d1, t * t); return P(q, 1, h, e * t * t * t); }), loL = (d0, d1 = d0) => span(-1, 1, N, (q) => { const t = (q + 1) / 2; return P(q, 0, -lerp(d0, d1, t)); }), open = [...upL(0), ...loL(0).reverse()];
    // powder on the lids and round them
    if (sha) { const A = Math.min(0.95, sha); soft(s * (ex + 1), ey + O.u + 1, O.w * 1.15, 6.5, shc, A); soft(s * (ex + O.w * 0.75), ey + O.u * 0.75 + O.t, O.w * 0.7, 6, shc, A * 0.75, s * -0.35); if (sha > 0.6) { soft(s * (ex + 1), ey - O.l - 1.6, O.w * 1.1, 4.4, shc, sha * 0.6); soft(s * ex, ey + 2, O.w * 1.55, 13, shc, sha * 0.3); } }
    soft(s * (ex + 1), ey + O.u + 1.4, O.w * 0.75, 1.8, hi, sha > 0.6 ? 0.1 : 0.26);
    // the eye itself, for those who are far away (near by a real eyeball lies here)
    poly(m, open); m.fillStyle = '#000'; m.fill(); c.save(); poly(c, open); c.fillStyle = css([222, 214, 210]); c.fill(); c.clip();
    soft(s * (ex - O.w), ey - 1.5, 5, 4, [204, 126, 118], 0.8); soft(s * (ex + O.w), ey + O.t * 0.5, 6, 6, [150, 116, 110], 0.5); ballPic(U(s * (ex + 0.3), ey + (O.u - O.l) * 0.5 - 0.35), ppx, ppy, O.u * 0.9); c.restore();
    // the rim of lashes on the upper lid, thin at the nose, with a wing if it is drawn on; the lower edge
    const th = 0.9 + 1.5 * lash, wing = lash > 0.45 ? 2 + 3.4 * lash : 0.6;
    two((g, col) => {
      g.fillStyle = col ? css(DK, 0.97) : 'rgba(0,0,0,.95)'; const top = upL(th * 0.5, th * 1.25, wing); top[N][1] += wing * 0.42; poly(g, [...upL(-0.7), ...top.reverse()]); g.fill();
      g.globalAlpha = lash > 0.6 ? 0.85 : 0.3 + 0.2 * lash; g.strokeStyle = col ? css(DK) : '#000'; g.lineWidth = (0.6 + 0.9 * lash) * ppx; g.lineCap = 'round'; curve(g, loL(0.35, 0.5).slice(lash > 0.8 ? 2 : 6)); g.stroke(); g.globalAlpha = 1;
    });
    // the pink corner by the nose, the wet edge of the lower lid
    soft(s * (ex - O.w + 0.4), ey - 1.7, 1.9, 1.4, [206, 112, 108], 0.95); c.strokeStyle = css([240, 190, 182], 0.55); c.lineWidth = 0.6 * ppx; curve(c, loL(-0.3).slice(2, 15)); c.stroke();
    // the fold of the lid
    if (O.fold) { c.strokeStyle = css(mixc(deep, DK, 0.35), 0.62); c.lineCap = 'round'; c.lineWidth = 0.7 * ppx; curve(c, span(-0.92, 1.02, N, (q) => P(Math.min(1, q), 1, 3.1 - 1.3 * Math.pow(Math.abs(q), 6), Math.max(0, q - 0.98) * 20))); c.stroke(); }
    // the brow: a clear shape under single hairs that turn from upright to flat
    const [bt, bl] = f.brow || [W ? 1.7 : 2.4, 0], by = ey + (W ? 16.8 : 15) + bl, BR = (t) => [s * lerp(12, 49, t), by + (W ? 5.2 : 3.4) * Math.sin(Math.pow(t, 1.3) * Math.PI * 0.9) - 1.6 * (1 - t) - (W ? 0 : 1) * t], H = (t) => bt * 1.25 * (0.78 + 0.42 * Math.sin(Math.min(1, t * 1.7) * Math.PI * 0.5)) * (1 - Math.pow(t, 2.4) * 0.88);
    two((g, col) => { const A = span(0, 1, 9, (t) => { const p = BR(t); return [p[0], p[1] + H(t) * 0.85]; }), B = span(1, 0, 9, (t) => { const p = BR(t); return [p[0], p[1] - H(t) * 0.85]; }); g.fillStyle = col ? css(bc, 0.62) : 'rgba(0,0,0,.6)'; curve(g, A.concat(B), true); g.fill(); });
    for (let i = 0; i < 70; i++) { const t = Math.pow(i / 70, 0.9), p = BR(t), h = H(t), o = (R() - 0.5) * 2 * h, a = lerp(0.2, 1.4, Math.min(1, t * 2.3)) + (R() - 0.5) * 0.3, l = lerp(3.2, 4.2, t) * (0.7 + 0.5 * R()), al = 0.45 + 0.4 * R(); two((g, col) => { g.strokeStyle = col ? css(bc, al) : `rgba(0,0,0,${al * 0.8})`; g.lineWidth = 0.5 * ppx; poly(g, [[p[0], p[1] + o - 0.8], [p[0] + s * Math.sin(a) * l, p[1] + o - 0.8 + Math.cos(a) * l * 0.8]], false); g.stroke(); }); }
  });

  // ---- lips
  const [lc0, la] = f.lip || [W ? [208, 84, 82] : [192, 92, 80], W ? 0.66 : 0.5], lc = rich(rgb(lc0), 1.22), Lp = (u, y) => [u * L.w, my + y], N = 22;
  const upB = span(-1, 1, N, (u) => Lp(u, L.up(u))), loB = span(-1, 1, N, (u) => Lp(u, L.low(u))), ln = span(-1, 1, N, (u) => Lp(u, L.line(u))), hu = my + L.uh, hl = my - L.lh;
  two((g, col) => {
    curve(g, [...upB, ...loB.slice(1, -1).reverse()], true);
    if (col) { const a = U(0, hu)[1], b = U(0, hl)[1], G = g.createLinearGradient(0, a, 0, b), d = mixc(lc, [90, 26, 30], 0.32); G.addColorStop(0, css(mixc(lc, d, 0.25), la * 0.85)); G.addColorStop(0.42, css(d, la)); G.addColorStop(0.5, css(lc, la)); G.addColorStop(0.8, css(mixc(lc, [255, 200, 190], 0.18), la * 0.95)); G.addColorStop(1, css(lc, la * 0.7)); g.fillStyle = G; g.fill(); } else if (la > 0.68) { g.fillStyle = `rgba(0,0,0,${Math.min(0.95, (la - 0.5) * 2)})`; g.fill(); }
  });
  c.lineCap = 'round'; c.strokeStyle = css(mixc(lc, [30, 10, 14], 0.8), 0.92); c.lineWidth = 0.95 * ppx; curve(c, ln.slice(1, -1)); c.stroke();
  soft(0, my + L.uh * 0.5, L.w * 0.8, 1.6, deep, 0.16); both((s) => { soft(s * (L.w + 0.6), my + 0.2, 2.6, 2.2, deep, 0.5); soft(s * 6, my - L.lh * 0.5, 4.4, 1.7, [255, 232, 226], 0.34); }); soft(0, hu + 1.2, 5, 1.1, hi, 0.42);

  // ---- piercings, small tattoos, freckles
  const ball = (x, y, r) => { const p = U(x, y), q = r * ppx; for (const g of [c, m]) { if (g === c) { softG(c, x, y - 0.7, r * 2, r * 2, deep, 0.6); const G = c.createRadialGradient(p[0] - q * 0.4, p[1] - q * 0.4, 0, p[0], p[1], q); G.addColorStop(0, '#fff'); G.addColorStop(0.5, '#b4b7bf'); G.addColorStop(1, '#3a3b42'); c.fillStyle = G; } else m.fillStyle = '#000'; g.beginPath(); g.arc(p[0], p[1], q, 0, TAU); g.fill(); } };
  const by = ey + (W ? 16.8 : 15);
  for (const p of f.pierce || []) { if (p === 'nose') ball(11, ny + 7, 1.1); if (p === 'septum') { ball(-3, ny - 0.8, 1.1); ball(3, ny - 0.8, 1.1); ball(0, ny - 2, 1.1); } if (p === 'lip') { ball(-9, hl - 0.6, 1.2); ball(9, hl - 0.6, 1.2); } if (p === 'lip1') ball(0, hl - 1.4, 1.2); if (p === 'brow') { ball(42, by + 6.5, 1.1); ball(44, by - 1.5, 1.1); } if (p === 'bridge') { ball(-7, ey + 6, 1.1); ball(7, ey + 6, 1.1); } }
  const mot = (name, x, y, r, col, rot = 0) => { const p = U(x, y), q = r * ppx; for (const g of [c, m]) { g.save(); g.translate(...p); g.rotate(rot); g.scale(q, q); const l = g === c ? css(col, 0.86) : 'rgba(0,0,0,.9)'; MOTIF[name](g, { a: l, b: l, d: g === c ? css(SKIN_REF) : '#fff', l: g === c ? css(SKIN_REF) : '#fff', r: rng(3) }); g.restore(); } };
  for (const [name, x, y, r, col, rot] of f.ink || []) mot(name, x, y, r, col || [38, 40, 48], rot);
  if (f.freckles) for (let i = 0; i < 90; i++) { const x = (R() - 0.5) * 84, y = -1 + (R() - 0.5) * 24 - Math.abs(x) * 0.08; soft(x, y, 0.95, 0.95, [156, 92, 64], 0.35 + 0.4 * R()); }
  if (f.mole) soft(f.mole[0], f.mole[1], 1.4, 1.4, [58, 34, 32], 1);
  // crying: red round the eyes and the nose, wet tracks down the cheeks
  if (f.tears) both((s) => { soft(s * ex, ey - 8, 17, 7, [210, 84, 84], 0.42 * f.tears); soft(s * ex, ey + 9, 15, 5, [210, 96, 92], 0.26 * f.tears); soft(s * 7, ny + 5, 8, 7, [216, 90, 84], 0.32 * f.tears); c.lineCap = 'round'; for (const [x, l, a] of [[4, 36, 0.6], [-7, 22, 0.42]]) { const P = [[s * (ex + x), ey - O.l - 1], [s * (ex + x + 1.4), ey - 15], [s * (ex + x + 0.6), ey - 26], [s * (ex + x - 1.6), ey - l - 8]]; c.strokeStyle = css(deep, 0.2 * a * f.tears); c.lineWidth = 3 * ppx; curve(c, P); c.stroke(); c.strokeStyle = css([255, 250, 244], a * f.tears); c.lineWidth = 1.2 * ppx; curve(c, P); c.stroke(); } });
  // the ears' inside
  both((s) => { const u = headU(s * 1.72) * S, v = headV(1.609) * S; c.fillStyle = css(sh, 0.3); c.beginPath(); c.ellipse(u, v, S * 0.008, S * 0.045, 0, 0, TAU); c.fill(); });

  // ---- the small pictures below: eyeball, lashes, teeth, the dark of the mouth, the edge of the lids
  const box = (t) => TILE[t].map((v) => v * S), fill = (t, col) => { const [x, y, w, h] = box(t); c.fillStyle = col; c.fillRect(x, y, w, h); }, cut = mk(S, S).getContext('2d', { willReadFrequently: true });
  m.fillStyle = '#000'; m.fillRect(0, S * FACE_H + 1, S, S); c.fillStyle = css(SKIN_REF); c.fillRect(0, S * FACE_H + 1, S, S);
  { const [x, y, w, h] = box('eye'), q = w / (2 * EYE_R), G = c.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, w * 0.52); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); G.addColorStop(0, css([236, 231, 228])); G.addColorStop(0.5, css([230, 222, 218])); G.addColorStop(0.72, css([214, 190, 184])); G.addColorStop(1, css([176, 128, 122])); c.fillStyle = G; c.fillRect(x, y, w, h); ballPic([x + w / 2, y + h / 2], q, q, O.u * 1.05); c.restore(); }
  fill('teeth', css([222, 214, 202])); { const [x, y, w, h] = box('teeth'); for (let i = 0; i <= 10; i++) { c.fillStyle = css([120, 90, 84], 0.5); c.fillRect(x + (w * i) / 10 - S * 0.0008, y, S * 0.0016, h); } const G = c.createLinearGradient(0, y, 0, y + h * 0.4); G.addColorStop(0, css([150, 70, 70])); G.addColorStop(1, css([150, 70, 70], 0)); c.fillStyle = G; c.fillRect(x, y, w, h * 0.4); }
  fill('dark', css([44, 15, 18])); fill('tongue', css([170, 84, 84])); fill('rim', css(mixc([226, 160, 150], lash > 0.8 || sha > 0.8 ? DK : [226, 160, 150], 0.7))); { const [x, y, w, h] = box('rim'); c.fillStyle = css(mixc([120, 70, 66], DK, 0.4 + 0.5 * lash)); c.fillRect(x, y, w, h * 0.5); }
  cut.fillStyle = '#000'; for (const [t, n, a0, len, wd] of [['lash', 26, 0.55 + 0.45 * lash, 0.35 + 0.65 * lash, 0.55 + 0.6 * lash], ['lash2', 15, 0.5 * lash, 0.3 + 0.5 * lash, 0.4]]) {
    const [x, y, w, h] = box(t); c.fillStyle = css(DK); c.fillRect(x, y, w, h); cut.strokeStyle = '#000'; cut.lineCap = 'round'; if (a0 < 0.2) continue;
    for (let i = 0; i < n; i++) { const u = (i + 0.5 + (R() - 0.5) * 0.5) / n, l = h * len * (0.75 + 0.35 * R()) * (0.6 + 0.5 * u), X = x + u * w; cut.lineWidth = Math.max(1, S * 0.0042 * wd); cut.beginPath(); cut.moveTo(X, y + h); cut.quadraticCurveTo(X + (u - 0.3) * w * 0.02, y + h - l * 0.6, X + (u - 0.35) * w * 0.07, y + h - l); cut.stroke(); }
    if (t === 'lash') cut.fillRect(x, y + h * 0.94, w, h * 0.06);
  }
  return skinPass(c, m, S, 0.3, f.tint, 1, cut);
}
// grain and unevenness; tint: bake a skin colour in (the player) instead of leaving it to alpha
// face: 1 = the head's picture, whose sides are stretched: no grain there
// cut: the lashes, which are cut out of their tile
function skinPass(c, m, S, k, tint, face, cut) {
  const D = c.getImageData(0, 0, S, S), d = D.data, q = m.getImageData(0, 0, S, S).data, t = tint ? flesh(rgb(tint)).map((v, i) => v / SKIN_REF[i]) : null, z = 512 / S;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4, a = q[i] / 255, g = a * (face ? 1 - sstep(0.3, 0.4, Math.abs(x / S - 0.5)) : 1), n = 1 + ((fbm(x * z * 0.05, y * z * 0.05) - 0.5) * 0.085 + (vn(x * z * 0.9, y * z * 0.9) - 0.5) * 0.05) * g, w = (vn(x * z * 0.03 + 7, y * z * 0.03) - 0.5 + 0.6 * (vn(x * z * 0.11, y * z * 0.11 + 5) - 0.5)) * 34 * g * k;
    for (let j = 0; j < 3; j++) { let v = d[i + j] * n + (j === 0 ? w : j === 2 ? -w * 0.4 : -w * 0.6); if (t) v *= lerp(1, t[j], a); d[i + j] = v; }
    d[i + 3] = t ? 255 : a * 255;
  }
  if (cut) for (const n of ['lash', 'lash2']) { const [x0, y0, w, h] = TILE[n].map((v) => Math.round(v * S)), L = cut.getImageData(x0, y0, w, h).data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[((y0 + y) * S + x0 + x) * 4 + 3] = L[(y * w + x) * 4 + 3]; }
  return { S, data: d, nrm: null, gloss: 0.16 };
}

// a hand, back and inside, in a square of side Q at x0, y0 (places: HU in hands.js); fine: a big
// picture for somebody whose hands are seen up close
function handPaint(c, m, x0, y0, Q, sex, o, fine) {
  const { C, HW, MCP, PIP, DIP, TIP } = HAND, sh = [170, 94, 74], deep = [122, 58, 46], warm = [228, 106, 88], hi = [252, 218, 180], R = rng(77), age = o.age || 0;
  const at = (side, w, d) => { const q = HU.hand(side, w, d); return [x0 + q[0] * Q, y0 + q[1] * Q]; }, px = Q * 0.345 / 74, py = Q * 0.976 / 196;
  c.save(); m.save(); for (const g of [c, m]) { g.beginPath(); g.rect(x0, y0, Q, Q); g.clip(); }
  const blob = (p, rx, ry, col, a, rot = 0) => { const G = c.createRadialGradient(0, 0, 0, 0, 0, 1); for (let k = 0; k <= 5; k++) G.addColorStop(k / 5, css(col, a * pow01(k / 5))); c.save(); c.translate(...p); c.rotate(rot); c.scale(rx, ry); c.fillStyle = G; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); };
  const soft = (side, w, d, rw, rd, col, a, rot) => blob(at(side, w, d), rw * px, rd * py, col, a, rot);
  const line = (side, P, col, a, wd) => { c.strokeStyle = css(col, a); c.lineWidth = Math.max(0.7, wd * px); c.lineCap = 'round'; const q = P.map((p) => at(side, p[0], p[1])); c.beginPath(); c.moveTo(...q[0]); for (let i = 1; i < q.length - 1; i++) c.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); c.lineTo(...q[q.length - 1]); c.stroke(); };
  // the back: sinews, knuckles and the skin that folds over them, light along the fingers
  soft(0, 2, 40, 34, 44, hi, 0.16); soft(1, 0, 60, 30, 34, hi, 0.22); soft(1, 20, 40, 16, 26, warm, 0.34); soft(1, -24, 52, 14, 30, warm, 0.3); soft(1, 0, 92, 38, 10, warm, 0.4);
  for (let f = 0; f < 4; f++) {
    for (let q = 0; q <= 9; q++) { const t = q / 9, d = lerp(28, MCP[f] - 6, t), k = lerp(0.45, 1, t); soft(0, C[f] * k, d, 2.6, 6, hi, 0.13 * sin1(Math.PI * (0.15 + 0.8 * t))); if (f < 3) soft(0, (C[f] + C[f + 1]) / 2 * k, d + 6, 4, 7, sh, (0.05 + 0.13 * t) * (1 + age)); }
    soft(0, C[f], MCP[f], 7.5, 8, warm, 0.42); soft(0, C[f], MCP[f] - 1, 3.4, 4.2, hi, 0.34); soft(0, C[f], PIP[f], 7, 7.5, warm, 0.46); soft(0, C[f], DIP[f], 6.4, 5, warm, 0.36); soft(0, C[f], (MCP[f] + PIP[f]) / 2 + 10, 3, 12, hi, 0.24);
    for (const [e, r, k] of [[PIP[f], 5.6, 0.62], [DIP[f], 4.8, 0.44]]) { for (let q = -2; q <= 2; q++) line(0, [[C[f] - r * (1 - abs(q) * 0.14), e + q * 1.7 - 0.5], [C[f], e + q * 1.7 + (q < 0 ? -0.6 : 0.6)], [C[f] + r * (1 - abs(q) * 0.14), e + q * 1.7 - 0.5]], deep, (k - abs(q) * 0.11) * (0.4 + 0.5 * age), 0.5); }
    // the inside: pads, the creases at the joints
    for (const [e, r, k] of [[MCP[f] + 21, 6.4, 0.55], [PIP[f] - 1, 6.6, 0.62], [DIP[f], 6, 0.5]]) { soft(1, C[f], e, 8, 3, warm, 0.5); for (const q of e === DIP[f] ? [0] : [-0.9, 1]) line(1, [[C[f] - r, e + q], [C[f], e + q + 0.5], [C[f] + r, e + q]], deep, k * 0.55, 0.5); }
    soft(1, C[f], TIP[f] - 9, 6, 9, warm, 0.5); soft(1, C[f], TIP[f] - 10, 3, 5, hi, 0.24); soft(1, C[f], (PIP[f] + DIP[f]) / 2, 4, 6, hi, 0.24); soft(1, C[f], (MCP[f] + 20 + PIP[f]) / 2, 4, 6, hi, 0.24);
  }
  // shade where the fingers part, and along their sides
  for (let f = 0; f < 5; f++) { const w = f === 0 ? C[0] + HW[0] : f === 4 ? C[3] - HW[3] : (C[f - 1] - HW[f - 1] + C[f] + HW[f]) / 2; for (const s of [0, 1]) for (let d = 100; d < 186; d += 6) soft(s, w, d, 3.6, 7, sh, f % 4 ? 0.3 : 0.18); if (f % 4) for (const s of [0, 1]) soft(s, w, 100, 4, 6, deep, 0.36); }
  // the lines of the palm
  line(1, [[33, 66], [20, 62], [8, 50], [4, 30], [7, 14]], deep, 0.4, 0.75); line(1, [[33, 67], [16, 66], [-4, 62], [-24, 52]], deep, 0.3, 0.65); line(1, [[-34, 74], [-16, 76], [2, 82], [17, 92]], deep, 0.34, 0.7); line(1, [[4, 26], [1, 48], [3, 74]], deep, 0.16, 0.55);
  for (let i = 0; i < (fine ? 40 : 0); i++) { const w = (R() - 0.5) * 60, d = 14 + R() * 70, a = R() * 3; line(1, [[w, d], [w + 2, d + sin1(a) * 2], [w + 4 + R() * 3, d + sin1(a) * 5]], deep, 0.05 + 0.07 * R(), 0.45); }
  for (const s of [0, 1]) { line(s, [[-26, 1], [0, 3], [26, 1]], deep, s ? 0.42 : 0.16, 0.7); if (s) line(s, [[-24, -3], [0, -1.5], [24, -3]], deep, 0.3, 0.6); }
  // veins, only just
  if (fine) for (const P of [[[-20, 12], [-14, 34], [-18, 52], [-16, 74]], [[-14, 34], [0, 48], [1, 70]], [[14, 16], [8, 36], [18, 56]]]) line(0, P, [120, 128, 150], sex ? 0.05 : 0.09 + 0.12 * age, 2.6);
  // the thumb
  const th = (side, t, s) => { const q = HU.thumb(side, t, s); return [x0 + q[0] * Q, y0 + q[1] * Q]; }, tl = (side, s, r, a, wd) => { const A = th(side, 0.5 - r, s), B = th(side, 0.5, s + 0.008), D = th(side, 0.5 + r, s); c.strokeStyle = css(deep, a); c.lineWidth = Math.max(0.7, wd * px); c.beginPath(); c.moveTo(...A); c.quadraticCurveTo(...B, ...D); c.stroke(); };
  blob(th(0, 0.5, 0.33), 0.04 * Q, 0.05 * Q, warm, 0.4); blob(th(0, 0.5, 0.66), 0.045 * Q, 0.045 * Q, warm, 0.46); blob(th(1, 0.5, 0.86), 0.045 * Q, 0.07 * Q, warm, 0.5); blob(th(1, 0.5, 0.2), 0.06 * Q, 0.12 * Q, warm, 0.34); blob(th(1, 0.5, 0.5), 0.02 * Q, 0.06 * Q, hi, 0.3); blob(th(0, 0.5, 0.5), 0.02 * Q, 0.06 * Q, hi, 0.26);
  for (let q = -2; q <= 2; q++) tl(0, 0.655 + q * 0.014, 0.3 - abs(q) * 0.04, 0.28 - abs(q) * 0.05, 0.5); tl(1, 0.655, 0.36, 0.34, 0.6); tl(1, 0.672, 0.32, 0.22, 0.5); tl(1, 0.34, 0.36, 0.24, 0.6); for (const s of [0, 1]) for (const t of [0, 1]) blob(th(s, t, 0.7), 0.022 * Q, 0.3 * Q, sh, 0.3);
  // nails: bed, half moon, free edge; or varnish
  const nail = o.nails ? rgb(o.nails) : null, [nx, ny] = HU.nail(0, 0), [mx, my] = HU.nail(1, 1), X = x0 + nx * Q, Y = y0 + ny * Q, NW = (mx - nx) * Q, NH = (my - ny) * Q;
  { const G = c.createLinearGradient(0, Y, 0, Y + NH); if (nail) { const l = mixc(nail, [255, 255, 255], 0.16); G.addColorStop(0, css(mixc(nail, [0, 0, 0], 0.3))); G.addColorStop(0.12, css(nail)); G.addColorStop(0.5, css(l)); G.addColorStop(1, css(mixc(nail, [0, 0, 0], 0.12))); } else { G.addColorStop(0, css([198, 132, 118])); G.addColorStop(0.1, css([240, 208, 200])); G.addColorStop(0.28, css([238, 180, 168])); G.addColorStop(0.74, css([240, 184, 172])); G.addColorStop(0.84, css([246, 226, 216])); G.addColorStop(1, css([242, 230, 220])); }
    c.fillStyle = G; c.fillRect(X - 2, Y - 2, NW + 4, NH + 4); const E = c.createLinearGradient(X, 0, X + NW, 0); for (const [t, a] of [[0, 0.55], [0.13, 0.1], [0.5, 0], [0.87, 0.1], [1, 0.55]]) E.addColorStop(t, css(nail ? [10, 6, 8] : deep, a)); c.fillStyle = E; c.fillRect(X - 2, Y - 2, NW + 4, NH + 4); const S2 = c.createLinearGradient(X + NW * 0.24, 0, X + NW * 0.5, 0); S2.addColorStop(0, 'rgba(255,255,255,0)'); S2.addColorStop(0.5, `rgba(255,255,255,${nail ? 0.34 : 0.4})`); S2.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = S2; c.fillRect(X + NW * 0.2, Y + NH * 0.1, NW * 0.4, NH * 0.8);
    m.fillStyle = nail ? '#000' : '#888'; m.fillRect(X - 2, Y - 2, NW + 4, NH + 4); }
  // (from far away there are no nail plates: they are painted on the finger ends)
  if (!fine) for (let f = 0; f < 4; f++) { const p = at(0, C[f], TIP[f] - 7); for (const g of [c, m]) { g.fillStyle = g === c ? css(nail || [240, 204, 194]) : nail ? '#000' : '#888'; g.beginPath(); g.ellipse(p[0], p[1], HW[f] * 0.6 * px, 5.6 * py, 0, 0, TAU); g.fill(); } }
  c.restore(); m.restore();
}
const pow01 = (t) => Math.pow(0.5 + 0.5 * Math.cos(Math.PI * t), 1.25), sin1 = Math.sin, abs = Math.abs;
// the hands of somebody who is seen up close
export function paintHand(sex, S, o = {}) {
  const c = mk(S, S).getContext('2d', { willReadFrequently: true }), m = mk(S, S).getContext('2d', { willReadFrequently: true });
  c.fillStyle = css(SKIN_REF); c.fillRect(0, 0, S, S); m.fillStyle = '#fff'; m.fillRect(0, 0, S, S); handPaint(c, m, 0, 0, S, sex, o, true);
  for (const [name, side, w, d, r, rot = 0] of o.handInk || []) for (const g of [c, m]) { const q = HU.hand(side, w, d); g.save(); g.translate(q[0] * S, q[1] * S); g.rotate(rot); g.scale((r * S * 0.345) / 74, (r * S * 0.976) / 196); const l = g === c ? css([40, 42, 52], 0.88) : 'rgba(0,0,0,.85)', w2 = g === c ? css(SKIN_REF) : '#fff'; MOTIF[name](g, { a: l, b: l, d: w2, l: w2, r: rng(5) }); g.restore(); }
  return skinPass(c, m, S, 0.4, o.tint);
}

// the body's skin with the plain underlayer (regions: SKIN_UV in body.js)
export function paintSkin(sex, S, o = {}) {
  const c = mk(S, S).getContext('2d', { willReadFrequently: true }), m = mk(S, S).getContext('2d', { willReadFrequently: true }), sh = [168, 94, 74], warm = [226, 108, 88], hi = [250, 214, 174];
  c.fillStyle = css(SKIN_REF); c.fillRect(0, 0, S, S); m.fillStyle = '#fff'; m.fillRect(0, 0, S, S);
  const soft = (x, y, rx, ry, col, a) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, css(col, a)); g.addColorStop(0.5, css(col, a * 0.55)); g.addColorStop(1, css(col, 0)); c.save(); c.translate(x * S, y * S); c.scale(rx * S, ry * S); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); };
  const tx = (t) => 0.5 * t, ty = (y) => 0.5 * ((1.5 - y) / 0.75), ly = (y) => ((1.03 - y) / 1.0) * 0.86, ay = (y) => 0.5 + 0.5 * ((1.44 - y) / 0.6);
  // collar bones, chest, back, belly
  for (const s of [-1, 1]) { soft(tx(0.5 + s * 0.09), ty(1.425), 0.045, 0.006, hi, 0.5); soft(tx(0.5 + s * 0.09), ty(1.415), 0.045, 0.007, sh, 0.35); soft(tx(0.5 + s * 0.085), ty(1.27), 0.04, 0.02, sh, sex ? 0 : 0.2); soft(tx(s > 0 ? 0.09 : 0.91), ty(1.3), 0.03, 0.05, sh, 0.22); }
  soft(tx(0.5), ty(1.2), 0.008, 0.12, sh, 0.2); soft(tx(0.5), ty(1.07), 0.006, 0.01, sh, 0.6); soft(0.002, ty(1.2), 0.01, 0.2, sh, 0.35); soft(0.498, ty(1.2), 0.01, 0.2, sh, 0.35);
  // knees, shins, elbows, knuckles
  for (const x of [0.5625, 0.9375]) { soft(x, ly(0.475), 0.03, 0.022, warm, 0.4); soft(x, ly(0.445), 0.03, 0.012, sh, 0.35); soft(x, ly(0.3), 0.008, 0.12, hi, 0.3); } for (const x of [0.6875, 0.8125]) soft(x, ly(0.47), 0.03, 0.03, sh, 0.25);
  soft(0.0, ay(1.105), 0.03, 0.02, warm, 0.45); soft(0.25, ay(1.105), 0.03, 0.02, warm, 0.45); soft(0.125, ay(1.1), 0.03, 0.012, sh, 0.25);
  handPaint(c, m, 0.25 * S, 0.5 * S, 0.25 * S, sex, o, false);
  // plain underwear: short trunks, and a plain vest
  const under = (col) => { for (const g of [c, m]) { g.fillStyle = g === c ? css(col) : '#000'; g.fillRect(0.5 * S, 0, 0.5 * S, ly(0.74) * S); g.fillRect(0, ty(0.99) * S, 0.5 * S, 0.5 * S - ty(0.99) * S); if (sex) g.fillRect(0, ty(1.375) * S, 0.5 * S, (ty(1.02) - ty(1.375)) * S); } };
  under(o.under ? rgb(o.under) : [58, 58, 64]);
  // tattoos: [motif, region x, y, size, rotation]
  // (they are under the skin: it shows through a little, and light lines are skin that was left free)
  for (const [name, x, y, r, rot = 0, sx = 1, col] of o.ink || []) for (const dx of x - r * sx < 0 ? [0, 0.25] : [0]) for (const g of [c, m]) { g.save(); g.translate((x + dx) * S, y * S); g.scale(r * S * sx, r * S); g.rotate(rot); const q = (col || ['28303c']).map(rgb), A = g === c ? css(q[0], 0.86) : 'rgba(0,0,0,.8)', B = g === c ? css(q[1] || q[0], 0.86) : 'rgba(0,0,0,.8)', w = g === c ? css(SKIN_REF) : '#fff'; g.beginPath(); MOTIF[name](g, { a: A, b: B, d: w, l: w, r: rng(5), n: 13 }); g.restore(); }
  return skinPass(c, m, S, 0.4, o.tint);
}

// strands: red = light and dark, green = where a second colour shows, blue = depth at the root,
// alpha = loose ends
// r: how light a strand is, g: the mask of a second colour, a: what is cut out. The first quarter
// is short hair on the skin (its alpha says which hairs go first where it gets sparse), then six
// kinds of lock, root at the top: two dense ones, a looser one, one in tufts, single strands, one
// that was cut straight.
export function paintHair(S) {
  const P = mk(S, S).getContext('2d', { willReadFrequently: true }), A = mk(S, S).getContext('2d', { willReadFrequently: true }), R = rng(4711), k = S / 1024;
  P.fillStyle = 'rgb(118,0,0)'; P.fillRect(0, 0, S, S); A.fillStyle = 'rgb(0,0,0)'; A.fillRect(0, 0, S, S);
  // ---- short hair
  const Q = S / 4; A.fillStyle = 'rgb(132,132,132)'; A.fillRect(0, 0, Q, S);
  P.save(); P.beginPath(); P.rect(0, 0, Q, S); P.clip(); A.save(); A.beginPath(); A.rect(0, 0, Q, S); A.clip(); P.lineCap = A.lineCap = 'round';
  for (let i = 0; i < 15000; i++) { const x = R() * Q, y = R() * S, l = (14 + 22 * R()) * k, an = (R() - 0.5) * 0.7 + 0.35 * Math.sin(x * 0.02 / k), L = 70 + 120 * R(), r = 128 + 127 * R(), w = (1.5 + 1.3 * R()) * k; for (const [c, st] of [[P, `rgb(${L | 0},${R() < 0.2 ? 150 : 0},0)`], [A, `rgb(${r | 0},${r | 0},${r | 0})`]]) { c.strokeStyle = st; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(an) * l, y + Math.cos(an) * l); c.stroke(); } }
  P.restore(); A.restore();
  // ---- the locks. n: strands, tufts they gather in, loose: how early the ends part, thin: width
  const K = [[120, 2, 0.12, 1.25], [110, 3, 0.18, 1.25], [80, 3, 0.24, 1.3], [80, 2, 0.34, 1.25], [10, 4, 0.3, 1.1], [140, 7, 0.03, 1.2]], W = S / 8;
  K.forEach(([n, tufts, loose, thin], q) => {
    const x0 = Q + q * W, T = []; for (let i = 0; i < tufts; i++) T.push([(i + 0.5 + 0.5 * (R() - 0.5)) / tufts, 1 - loose * R() * 1.1, R(), R() < 0.3 ? 1 : 0]);
    P.save(); P.beginPath(); P.rect(x0, 0, W, S); P.clip(); A.save(); A.beginPath(); A.rect(x0, 0, W, S); A.clip(); P.lineCap = A.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const u = q === 4 ? R() : (i + R()) / n, t = T.reduce((a, b) => (Math.abs(b[0] - u) < Math.abs(a[0] - u) ? b : a)), end = clamp01(t[1] - loose * 0.7 * Math.pow(R(), 1.6)) * 0.99, gather = q === 5 ? 0.12 : 0.72 + 0.24 * R(), ph = t[2] * 6, am = 0.02 + 0.02 * R();
      const X = (v) => { const e = Math.pow(v, 1.7) * gather; return x0 + W * (0.06 + 0.88 * clamp01(u + (t[0] - u) * e + (q === 5 ? 0.25 : 1) * am * Math.sin(v * 4.6 + ph) * v)); };
      const lum = 96 + 74 * Math.pow(R(), 1.2) + 26 * Math.sin(u * 19 + q * 2) - 22 * t[2], st = t[3] || R() < 0.1 ? 170 + 80 * R() : 0, w0 = (q === 4 ? 2.2 : 2.6 + 2.4 * R()) * k * thin, m = 26;
      for (let j = 0; j < m; j++) { const v0 = j / m * end, v1 = (j + 1) / m * end, w = w0 * (q === 5 ? 1 : 1 - 0.72 * Math.pow(j / m, 2.6)); for (const [c, s] of [[P, `rgb(${(lum * (0.8 + 0.2 * Math.min(1, v0 * 5))) | 0},${st | 0},0)`], [A, '#fff']]) { c.strokeStyle = s; c.lineWidth = Math.max(0.9, c === P ? w * 1.15 : w); c.beginPath(); c.moveTo(X(v0), v0 * S); c.lineTo(X(v1), v1 * S + 0.5); c.stroke(); } }
    }
    P.restore(); A.restore();
  });
  const D = P.getImageData(0, 0, S, S), d = D.data, a = A.getImageData(0, 0, S, S).data;
  for (let i = 0; i < d.length; i += 4) d[i + 3] = a[i];
  for (let y = Math.floor(S * 0.975); y < S; y++) for (let x = Math.floor(S * 0.225); x < Q; x++) { const i = (y * S + x) * 4; d[i] = 26; d[i + 1] = 0; d[i + 3] = 255; }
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
].map((f, i) => { // everybody has bones of their own
  const R = rng(911 + i * 37), v = (k) => +((R() + R() - 1) * k).toFixed(2), W = f.sex;
  return { seed: i + 3, shape: { cheek: 0.2 + v(0.5), hollow: (W ? -0.1 : 0.2) + v(0.7), jaw: (W ? -0.2 : 0.05) + v(0.45), point: Math.max(0, 0.15 + v(0.4)), nose: v(0.22), noseW: v(0.35) - (W ? 0.08 : 0), tip: v(0.5), hump: Math.max(0, v(0.9)), long: v(0.5), tilt: v(0.9), eyeD: v(0.45), chin: v(0.5), brow: v(0.7), fat: Math.max(0, v(0.6)) }, ...f };
});
// the player: pale, dark round the eyes, ink and metal
export const PLAYER_FACE = { sex: 0, seed: 77, shape: { cheek: 0.4, hollow: 0.3, jaw: -0.22, point: 0.25, nose: -0.06, noseW: -0.14, tip: 0.15, eyeD: -0.25, tilt: 0.45, brow: -0.2, long: -0.1 }, eye: 1, size: 1.1, lash: 0.5, iris: [74, 98, 108], shadow: [[44, 30, 38], 0.34], lip: [[176, 92, 90], 0.55], full: 1.06, brow: [2.3, 0.2], browCol: '3e241c', pierce: ['nose', 'lip'], ink: [['cross', 41, -6, 4.2]], mole: [22, -26], blush: 0.1, tired: 0.3, tint: 'e6c2ae' };
void spike; void lum;
