// Faces, skin and strands of hair. Skin is painted in a light neutral tone and tinted when drawn:
// alpha 255 = takes the person's skin colour, 0 = keeps its own (eyes, make-up, ink, underwear).
import { mk, rgb, css, mixc, rng, vn, fbm, lum } from './paint.js';
import { MOTIF, spike } from './motifs.js';
import { faceUV, headU, headV, HEAD_V, FEAT } from './body.js';
import { TAU, clamp01, lerp, sstep } from './rig.js';

export const SKIN_REF = [226, 186, 164];
const DK = [26, 17, 19];

// f: { sex, eye 0..3 (shape), size, iris, brow [thickness, lift], browCol, lash 0..1, shadow: [colour, strength],
//      lip: [colour, strength], full, blush, age, stubble 0..1, stache, goatee, mole, pierce: [..], ink: [..], star }
// Places are millimetres from the middle of the face at the height 1.6 m; the heights of the
// features come from the sculpted head (FEAT in body.js).
//             half width, upper lid, lower lid, tilt, fold of the lid
const EYES = [[15.2, 6.7, 4.7, 1.1, 1], [16.2, 6.2, 4.3, 3.2, 1], [14.8, 7.7, 5.5, 0.2, 1], [15.6, 5.3, 4, 1.8, 0]];
export function paintFace(f, S) {
  const c0 = mk(S, S), c = c0.getContext('2d', { willReadFrequently: true }), m0 = mk(S, S), m = m0.getContext('2d', { willReadFrequently: true }), R = rng((f.seed || 1) * 7919);
  c.fillStyle = css(SKIN_REF); c.fillRect(0, 0, S, S); m.fillStyle = '#fff'; m.fillRect(0, 0, S, S);
  const F = FEAT[f.sex], mm = (y) => (y - 1.6) * 1000, ey = mm(F.eye), ex = F.ex * 1000, ty = mm(F.tip), ny = mm(F.base), my = mm(F.mouth), cy = mm(F.chin), W = f.sex;
  const memo = new Map(), U = (x, y) => { const k = Math.round(x * 20) * 1e5 + Math.round(y * 20); let p = memo.get(k); if (!p) { const q = faceUV(f.sex, x / 1000, y / 1000 + 1.6); p = [q[0] * S, q[1] * S]; memo.set(k, p); } return p; };
  const ppx = (U(20, ey)[0] - U(-20, ey)[0]) / 40, ppy = S / ((HEAD_V[0] - HEAD_V[1]) * 1000);      // pixels per millimetre
  // a path through points: [x, y] a line, [x1, y1, x2, y2, x, y] a curve
  const path = (g, L, close = true) => { g.beginPath(); L.forEach((p, i) => { if (!i) g.moveTo(...U(p[0], p[1])); else if (p.length === 6) g.bezierCurveTo(...U(p[0], p[1]), ...U(p[2], p[3]), ...U(p[4], p[5])); else g.lineTo(...U(p[0], p[1])); }); if (close) g.closePath(); };
  // a smooth line through points
  const curve = (g, P, close = false) => { const Q = P.map((p) => U(p[0], p[1])); g.beginPath(); if (close) { const n = Q.length; g.moveTo((Q[n - 1][0] + Q[0][0]) / 2, (Q[n - 1][1] + Q[0][1]) / 2); for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); } else { g.moveTo(...Q[0]); for (let i = 1; i < Q.length - 1; i++) g.quadraticCurveTo(Q[i][0], Q[i][1], (Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2); g.lineTo(...Q[Q.length - 1]); } };
  const both = (fn) => { fn(1); fn(-1); }, two = (fn) => { fn(c, 1); fn(m, 0); };
  const softG = (g, x, y, rx, ry, col, a, rot = 0) => { const p = U(x, y), G = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (let k = 0; k <= 6; k++) G.addColorStop(k / 6, css(col, a * Math.pow(0.5 + 0.5 * Math.cos((Math.PI * k) / 6), 1.25))); g.save(); g.translate(...p); g.rotate(rot); g.scale(rx * ppx, ry * ppy); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };
  const soft = (x, y, rx, ry, col, a, rot) => softG(c, x, y, rx, ry, col, a, rot);
  const sh = [142, 84, 70], deep = [104, 56, 48], warm = [218, 116, 100], hi = [255, 234, 216], cool = [168, 140, 134];

  // ---- the form, painted: light from above, blood under the cheeks, shade at the sides
  soft(0, 62, 62, 34, hi, 0.34); soft(0, cy - 26, 90, 20, deep, 0.6);
  both((s) => {
    soft(s * 66, 34, 24, 56, sh, 0.42); soft(s * 62, -34, 26, 46, sh, 0.5); soft(s * 43, -28, 17, 27, sh, W ? 0.16 : 0.24, s * 0.5);
    soft(s * 40, -5, 29, 21, warm, 0.2 + (f.blush || 0) * 0.5, s * -0.25); soft(s * 42, 8, 17, 7, hi, 0.4, s * -0.35);
    soft(s * 20, cy - 4, 16, 12, sh, 0.16);
    // round the eye
    soft(s * (ex - 1), ey + 10.5, 19, 7.5, sh, 0.42); soft(s * 15, ey + 5, 7, 13, sh, 0.5); soft(s * (ex + 1), ey - 10, 18, 5.5, [170, 98, 92], 0.2 + 0.2 * (f.tired || 0)); soft(s * (ex + 2), ey - 17, 16, 6, hi, 0.2);
    soft(s * (ex + 7), ey + 19, 15, 6, hi, 0.26);
    // the side of the nose, and the fold from its wing
    soft(s * 9.4, ty + 13, 4.6, 19, sh, 0.42); soft(s * 15.5, ny + 1, 5, 8, sh, 0.3); soft(s * 24, my + 7, 5, 13, sh, 0.16 + 0.3 * (f.age || 0), s * -0.5);
  });
  soft(0, ty + 14, 3.8, 24, hi, 0.55); soft(0, ty, 10, 8, warm, 0.2); soft(0, ty + 1.5, 4.6, 4, hi, 0.6);
  soft(0, ny + 0.2, 12, 4.2, deep, 0.4); soft(0, (ny + my) / 2 + 2, 2.6, 6, sh, 0.34); both((s) => soft(s * 4.4, (ny + my) / 2 + 2, 2, 6, hi, 0.26));
  soft(0, my - 14, 14, 4.6, deep, 0.42); soft(0, cy + 2, 13, 9, hi, 0.34);
  if (!W) { soft(0, my - 16, 46, 26, cool, 0.2); both((s) => soft(s * 38, my - 2, 22, 26, cool, 0.18)); }
  both((s) => {
    const N = W ? 0.9 : 1;
    c.fillStyle = css([84, 40, 36], 0.66); curve(c, [[s * 2.8 * N, ny + 2.2], [s * 5 * N, ny + 3.7], [s * 8 * N, ny + 3.2], [s * 7.8 * N, ny + 1.7], [s * 4.8 * N, ny + 1.2]], true); c.fill();
    c.strokeStyle = css(deep, 0.42); c.lineCap = 'round'; c.lineWidth = 1.1 * ppx; curve(c, [[s * 11.4 * N, ny + 1.6], [s * 14.8 * N, ny + 3.6], [s * 15 * N, ny + 8.4], [s * 12.8 * N, ny + 11.6]]); c.stroke();
  });
  // age: folds and lines
  if (f.age) { c.lineCap = 'round'; both((s) => { c.strokeStyle = css(deep, 0.42 * f.age); c.lineWidth = 1.2 * ppx; for (const L of [[[s * 15, ny + 4], [s * 22, my + 9], [s * 27, my - 3]], [[s * (ex - 10), ey - 9], [s * ex, ey - 13], [s * (ex + 11), ey - 10]], [[s * 48, ey + 3], [s * 57, ey + 7]], [[s * 48, ey - 1], [s * 57, ey - 3]]]) { curve(c, L); c.stroke(); } }); [52, 60, 68].forEach((y) => { c.strokeStyle = css(sh, 0.36 * f.age); curve(c, [[-32, y], [0, y + 2.5], [32, y]]); c.stroke(); }); }

  // ---- hair of the face: short strokes, no solid shapes
  const hairs = (n, pick, len, wd, a, col, ang) => { for (let i = 0; i < n; i++) { const x = (R() - 0.5) * 100, y = -14 - R() * 82, k = pick(x, y); if (!(R() < k)) continue; const p = U(x, y), q = ang(x, y) + (R() - 0.5) * 0.9, L = len * (0.6 + 0.8 * R()) * ppx; for (const g of [c, m]) { g.strokeStyle = g === c ? css(col, a * (0.6 + 0.6 * R())) : `rgba(0,0,0,${a * 0.6})`; g.lineWidth = wd * ppx; g.beginPath(); g.moveTo(...p); g.lineTo(p[0] + Math.sin(q) * L, p[1] + Math.cos(q) * L); g.stroke(); } } };
  const lipIn = (x, y) => Math.abs(x) < 25 && Math.abs(y - my) < 10 * (1 - Math.abs(x) / 30), bc = f.browCol ? rgb(f.browCol) : [38, 28, 26];
  const jaw = (x, y) => (lipIn(x, y) ? 0 : Math.abs(x) < 25 ? (y < my - 11 || (y < ny - 2 && y > my + 6) ? 1 : 0.25) : sstep(-22 + (Math.abs(x) - 25) * 0.95, -44 + (Math.abs(x) - 25) * 0.95, y));
  if (f.stubble) { soft(0, my - 20, 36, 24, [92, 78, 78], f.stubble * 0.42); soft(0, my + 11, 22, 6, [92, 78, 78], f.stubble * 0.36); both((s) => soft(s * 40, my - 4, 18, 26, [92, 78, 78], f.stubble * 0.32)); hairs(S * 7 * f.stubble, jaw, 1.1, 0.5, 0.42, bc, () => 0); }
  if (f.stache) { soft(0, my + 12, 21, 5, bc, 0.5); hairs(S * 14, (x, y) => (Math.abs(x) < 24 && y < ny - 2 - Math.abs(x) * 0.16 && y > my + 5.5 - Math.abs(x) * 0.3 ? 1 : 0), 4, 0.6, 0.62, bc, (x) => x * 0.035); }
  if (f.goatee) { soft(0, my - 24, 14, 15, bc, 0.5); hairs(S * 16, (x, y) => (Math.abs(x) < 13 - Math.max(0, my - 34 - y) * 0.3 && y < my - 13 && y > my - 48 ? 1 : 0), 4.5, 0.6, 0.62, bc, (x) => -x * 0.03); }

  // ---- eyes
  const E = f.eye || 0, k = f.size || 1, [w0, u0, l0, tl, fold] = EYES[E], w = w0 * (0.6 + 0.4 * k), up = u0 * k * (W ? 1.06 : 0.92) * (1 - 0.13 * (f.sad || 0) - 0.08 * (f.smile || 0)), lo = l0 * k * (W ? 1.04 : 0.95) * (1 - 0.22 * (f.smile || 0)), lash = f.lash || 0, [shc, sha] = f.shadow || [sh, 0];
  both((s) => {
    const X = (q) => s * (ex + q), Y = (q) => ey + q;
    const lid = (d = 0, e = 0) => [[X(-w - e * 0.4), Y(-1.7)], [X(-w * 0.64), Y(up * 1.22 + d), X(w * 0.42), Y(up * 1.42 + tl * 0.4 + d * 1.15), X(w + e), Y(tl + e * 0.5)]];
    const low = [X(w * 0.52), Y(-lo * 1.2 + tl * 0.3), X(-w * 0.38), Y(-lo * 1.42), X(-w), Y(-1.7)], shape = [...lid(), low];
    // powder on the lids
    if (sha) { const A = Math.min(0.92, sha); soft(X(1), Y(5.5), w * 1.3, 9.5, shc, A); soft(X(w * 0.7), Y(4 + tl), w * 0.75, 7, shc, A * 0.7, s * -0.35); if (sha > 0.6) { soft(X(1), Y(-lo - 1.5), w * 1.15, 5.5, shc, sha * 0.62); soft(X(0), Y(2), w * 1.7, 15, shc, sha * 0.34); } }
    if (f.closed) { path(c, shape); c.fillStyle = css(mixc(SKIN_REF, sha > 0.4 ? shc : sh, 0.34)); c.fill(); soft(X(0), Y(1.5), w * 0.7, 4, hi, 0.25); }
    else {
      path(m, shape); m.fillStyle = '#000'; m.fill();
      c.save(); path(c, shape); c.fillStyle = css([214, 204, 198]); c.fill(); c.clip();
      soft(X(-w), Y(-1.5), 5.5, 4.5, [196, 112, 104], 0.75); soft(X(w), Y(0), 7, 7, [140, 104, 98], 0.6);
      const p = U(X(-0.1), Y(0.95)), r = 6.9 * ppx * (0.5 + 0.5 * k), ry = 6.9 * ppy * (0.5 + 0.5 * k), ir = f.iris || [74, 46, 30], disc = (q, st, dy = 0) => { c.fillStyle = st; c.beginPath(); c.ellipse(p[0], p[1] + dy * ry, r * q, ry * q, 0, 0, TAU); c.fill(); };
      disc(1.05, css([24, 16, 18], 0.75)); const G = c.createRadialGradient(p[0], p[1] + ry * 0.4, 0, p[0], p[1], ry); G.addColorStop(0, css(mixc(ir, [255, 236, 200], 0.34))); G.addColorStop(0.55, css(ir)); G.addColorStop(1, css(mixc(ir, [0, 0, 0], 0.62))); disc(0.95, G);
      if (r > 8) { c.lineWidth = Math.max(0.6, r * 0.035); for (let i = 0; i < 34; i++) { const a = (i / 34) * TAU + R() * 0.1, q = 0.46 + 0.1 * R(), q2 = 0.72 + 0.2 * R(); c.strokeStyle = i % 2 ? css(mixc(ir, [255, 240, 214], 0.45), 0.35) : css(mixc(ir, [0, 0, 0], 0.6), 0.4); c.beginPath(); c.moveTo(p[0] + Math.cos(a) * r * q, p[1] + Math.sin(a) * ry * q); c.lineTo(p[0] + Math.cos(a) * r * q2, p[1] + Math.sin(a) * ry * q2); c.stroke(); } }
      disc(0.43, '#070506');
      // the shade of the upper lid on the ball
      const b = U(X(0), Y(up * 1.05)), e2 = U(X(0), Y(up * 1.05 - 6.2)), L = c.createLinearGradient(0, b[1], 0, e2[1]); L.addColorStop(0, 'rgba(26,14,16,.82)'); L.addColorStop(0.4, 'rgba(26,14,16,.4)'); L.addColorStop(1, 'rgba(26,14,16,0)'); c.fillStyle = L; c.fillRect(0, b[1] - 4 * ppy, S, e2[1] - b[1] + 4 * ppy);
      c.fillStyle = 'rgba(255,255,255,.96)'; c.beginPath(); c.ellipse(p[0] - r * 0.3, p[1] - ry * 0.32, r * 0.2, ry * 0.22, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(p[0] + r * 0.34, p[1] + ry * 0.4, r * 0.13, ry * 0.12, 0, 0, TAU); c.fill();
      c.restore();
    }
    // the rim of lashes: thin at the nose, full towards the temple; a wing if it is drawn on
    const th = 1.05 + 1.5 * lash, wing = lash > 0.45 ? 2.2 + 3.4 * lash : 0.8;
    two((g, col) => {
      g.fillStyle = col ? css(DK, 0.96) : 'rgba(0,0,0,.92)';
      if (f.closed) { g.lineCap = 'round'; g.strokeStyle = g.fillStyle; g.lineWidth = th * ppx; path(g, [[X(-w), Y(-1.7)], [X(-w * 0.38), Y(-lo * 1.3), X(w * 0.52), Y(-lo * 1.15), X(w + wing * 0.5), Y(tl * 0.6)]], false); g.stroke(); } else {
        const a = lid(0), b = lid(th * 1.25, wing);
        path(g, [a[0], a[1], [b[1][4], b[1][5]], [b[1][2], b[1][3], b[1][0], b[1][1], b[0][0], b[0][1]]]); g.fill();
        if (lash > 0.5) { g.lineWidth = 0.55 * ppx; g.strokeStyle = g.fillStyle; for (let i = 0; i < 7; i++) { const t = 0.42 + i * 0.09, u = 1 - t, A = a[0], B = a[1], x = u * u * u * A[0] + 3 * u * u * t * B[0] + 3 * u * t * t * B[2] + t * t * t * B[4], y = u * u * u * A[1] + 3 * u * u * t * B[1] + 3 * u * t * t * B[3] + t * t * t * B[5]; path(g, [[x, y + 0.6], [x + s * (0.6 + t), y + 2.6, x + s * (1.6 + 2 * t), y + 3.6, x + s * (2.2 + 2.6 * t), y + 3.4 + 1.6 * lash]], false); g.stroke(); } }
        // the lower edge
        g.globalAlpha = lash > 0.6 ? 0.8 : 0.34; g.strokeStyle = g.fillStyle; g.lineWidth = (0.5 + 0.7 * lash) * ppx; path(g, [[X(w), Y(tl)], low], false); g.stroke(); g.globalAlpha = 1;
      }
    });
    if (fold && !f.closed) { c.strokeStyle = css(mixc(deep, DK, 0.3), 0.58); c.lineCap = 'round'; c.lineWidth = 0.75 * ppx; const q = lid(3.6 + (W ? 0.6 : 0)); path(c, [[X(-w * 0.86), Y(1.2)], [q[1][0], q[1][1], q[1][2], q[1][3], X(w * 0.98), Y(tl + 3.2)]], false); c.stroke(); }
    // the brow: a soft shape under single hairs that turn from upright to flat
    const [bt, bl] = f.brow || [W ? 1.7 : 2.4, 0], by = ey + (W ? 17.6 : 16.2) + bl, BR = (t) => [s * lerp(14.5, 51, t), by + (W ? 5.4 : 3.6) * Math.sin(Math.pow(t, 1.25) * Math.PI * 0.92) - 1.2 * (1 - t) + (f.sad || 0) * (4.6 * (1 - t) - 2.2 * t)], H = (t) => bt * 1.35 * (0.72 + 0.5 * Math.sin(Math.min(1, t * 1.7) * Math.PI * 0.5)) * (1 - Math.pow(t, 2.6) * 0.86);
    two((g, col) => { const L = [], M2 = []; for (let i = 0; i <= 8; i++) { const t = i / 8, p = BR(t), h = H(t); L.push([p[0], p[1] + h * 0.8]); M2.unshift([p[0], p[1] - h * 0.8]); } g.fillStyle = col ? css(bc, 0.5) : 'rgba(0,0,0,.45)'; curve(g, L.concat(M2), true); g.fill(); });
    for (let i = 0; i < 64; i++) { const t = Math.pow(i / 64, 0.9), p = BR(t), h = H(t), o = (R() - 0.5) * 2 * h, a = lerp(0.25, 1.35, Math.min(1, t * 2.2)) + (R() - 0.5) * 0.3, L = lerp(3.6, 4.6, t) * (0.7 + 0.5 * R()), al = 0.42 + 0.4 * R(); two((g, col) => { g.strokeStyle = col ? css(bc, al) : `rgba(0,0,0,${al * 0.8})`; g.lineWidth = 0.55 * ppx; path(g, [[p[0], p[1] + o - 0.8], [p[0] + s * Math.sin(a) * L, p[1] + o - 0.8 + Math.cos(a) * L * 0.8]], false); g.stroke(); }); }
  });

  // ---- lips
  const [lc0, la] = f.lip || [W ? [196, 96, 92] : [178, 100, 90], W ? 0.62 : 0.46], lc = rgb(lc0), fl = f.full || 1, uh = 7.2 * fl * (W ? 1 : 0.84), lh = 8.6 * fl * (W ? 1 : 0.86);
  // speaking (mouth 0 shut .. 1 wide open), a smile, a sad mouth: how far the lips part, where the corners are
  const mo = f.mouth || 0, smi = f.smile || 0, sad = f.sad || 0, lw = (W ? 21.5 : 23.5) * (1 + 0.1 * smi - 0.13 * mo), gU = mo * 1.9, gD = mo * 6.4, cr = 0.6 + smi * 3 - sad * 2.2 - mo * 0.6;
  const hu = my + uh + gU, hl = my - lh - gD, upL = [[-lw, my + cr], [-lw * 0.6, my + uh * 0.62 + gU * 0.6, -8, my + uh * 1.05 + gU, -4.2, hu], [-2.4, my + uh * 0.98 + gU, -1.2, my + uh * 0.76 + gU, 0, my + uh * 0.76 + gU], [1.2, my + uh * 0.76 + gU, 2.4, my + uh * 0.98 + gU, 4.2, hu], [8, my + uh * 1.05 + gU, lw * 0.6, my + uh * 0.62 + gU * 0.6, lw, my + cr]], loL = [lw * 0.62, my - lh * 0.86 - gD * 0.8, lw * 0.36, my - lh * 1.08 - gD, 0, hl], loR = [-lw * 0.36, my - lh * 1.08 - gD, -lw * 0.62, my - lh * 0.86 - gD * 0.8, -lw, my + cr];
  two((g, col) => {
    path(g, [...upL, loL, loR]);
    if (col) { const a = U(0, hu)[1], b = U(0, hl)[1], G = g.createLinearGradient(0, a, 0, b), d = mixc(lc, [70, 22, 26], 0.34); G.addColorStop(0, css(mixc(lc, d, 0.35), la * 0.8)); G.addColorStop(0.42, css(d, la)); G.addColorStop(0.5, css(lc, la)); G.addColorStop(0.85, css(mixc(lc, [255, 196, 184], 0.14), la * 0.9)); G.addColorStop(1, css(lc, la * 0.55)); g.fillStyle = G; g.fill(); } else if (la > 0.68) { g.fillStyle = `rgba(0,0,0,${Math.min(0.95, (la - 0.5) * 2)})`; g.fill(); }
  });
  c.lineCap = 'round'; c.strokeStyle = css(mixc(lc, [30, 10, 14], 0.78), 0.88); c.lineWidth = 1.15 * ppx; if (mo < 0.05) { path(c, [[-lw * 0.97, my + cr + 0.1], [-lw * 0.6, my - 0.9 + (cr - 0.6) * 0.45, -7, my - 0.6 - smi, 0, my + 0.3 - smi], [7, my - 0.6 - smi, lw * 0.6, my - 0.9 + (cr - 0.6) * 0.45, lw * 0.97, my + cr + 0.1]], false); c.stroke(); } else {
    // the open mouth: dark, the edge of the upper teeth, the tongue
    const gap = [[-lw * 0.84, my + cr * 0.8], [-lw * 0.5, my + gU * 1.35, -7, my + gU * 1.5, 0, my + gU * 1.25], [7, my + gU * 1.5, lw * 0.5, my + gU * 1.35, lw * 0.84, my + cr * 0.8], [lw * 0.52, my - gD * 1.1, lw * 0.3, my - gD * 1.3, 0, my - gD * 1.3], [-lw * 0.3, my - gD * 1.3, -lw * 0.52, my - gD * 1.1, -lw * 0.84, my + cr * 0.8]];
    path(m, gap); m.fillStyle = 'rgba(0,0,0,.92)'; m.fill(); c.save(); path(c, gap); c.fillStyle = css([46, 14, 18]); c.fill(); c.clip(); soft(0, my - gD * 1.25, 9, 2.6 + mo * 1.6, [176, 84, 84], 0.7);
    if (mo > 0.3) { c.fillStyle = css([226, 218, 208], 0.9); path(c, [[-lw * 0.6, my + gU * 2], [-lw * 0.55, my + gU * 0.2 - 0.6], [-6, my + gU - 2.4 - mo, 6, my + gU - 2.4 - mo, lw * 0.55, my + gU * 0.2 - 0.6], [lw * 0.6, my + gU * 2]]); c.fill(); }
    c.restore(); path(c, gap); c.lineWidth = 0.7 * ppx; c.stroke();
  }
  both((s) => { soft(s * (lw + 0.4), my + cr - 0.4, 3.4, 3, deep, 0.5 + 0.25 * smi); soft(s * 7, my - lh * 0.5 - gD, 5, 2, [255, 226, 220], 0.3); }); soft(0, my - lh * 0.55 - gD, 6.5, 2.2, [255, 230, 224], 0.42); soft(0, hu + 1.6, 6, 1.5, hi, 0.4);
  // a smile lifts the cheeks; crying: red round the eyes and the nose, wet tracks down the cheeks
  if (smi) both((s) => { soft(s * (lw + 7), my + 9, 4, 10, sh, 0.3 * smi, s * -0.4); soft(s * 37, -1, 17, 11, hi, 0.26 * smi); });
  if (f.tears) both((s) => { soft(s * ex, ey - 9, 19, 8, [206, 78, 78], 0.4 * f.tears); soft(s * ex, ey + 9, 17, 6, [206, 90, 88], 0.26 * f.tears); soft(s * 7, ny + 5, 9, 8, [212, 84, 80], 0.3 * f.tears); c.lineCap = 'round'; for (const [x, l, a] of [[4, 38, 0.6], [-7, 24, 0.42]]) { const P = [[s * (ex + x), ey - 6.5], [s * (ex + x + 1.4), ey - 16], [s * (ex + x + 0.6), ey - 28], [s * (ex + x - 1.6), ey - l - 8]]; c.strokeStyle = css(deep, 0.2 * a * f.tears); c.lineWidth = 3.6 * ppx; curve(c, P); c.stroke(); c.strokeStyle = css([255, 250, 244], a * f.tears); c.lineWidth = 1.5 * ppx; curve(c, P); c.stroke(); } });

  // ---- piercings, small tattoos, freckles
  const ball = (x, y, r) => { const p = U(x, y), q = r * ppx; for (const g of [c, m]) { if (g === c) { softG(c, x, y - 0.7, r * 2, r * 2, deep, 0.6); const G = c.createRadialGradient(p[0] - q * 0.4, p[1] - q * 0.4, 0, p[0], p[1], q); G.addColorStop(0, '#fff'); G.addColorStop(0.5, '#b4b7bf'); G.addColorStop(1, '#3a3b42'); c.fillStyle = G; } else m.fillStyle = '#000'; g.beginPath(); g.arc(p[0], p[1], q, 0, TAU); g.fill(); } };
  const by = ey + (W ? 17.6 : 16.2);
  for (const p of f.pierce || []) { if (p === 'nose') ball(11.5, ny + 8, 1.2); if (p === 'septum') { ball(-3, ny - 0.5, 1.1); ball(3, ny - 0.5, 1.1); ball(0, ny - 1.8, 1.1); } if (p === 'lip') { ball(-10, my - lh - 1, 1.3); ball(10, my - lh - 1, 1.3); } if (p === 'lip1') ball(0, my - lh - 2, 1.3); if (p === 'brow') { ball(43, by + 7, 1.2); ball(45, by - 1.5, 1.2); } if (p === 'bridge') { ball(-7.5, ey + 6, 1.2); ball(7.5, ey + 6, 1.2); } }
  const mot = (name, x, y, r, col, rot = 0) => { const p = U(x, y), q = r * ppx; for (const g of [c, m]) { g.save(); g.translate(...p); g.rotate(rot); g.scale(q, q); const l = g === c ? css(col, 0.86) : 'rgba(0,0,0,.9)'; MOTIF[name](g, { a: l, b: l, d: g === c ? css(SKIN_REF) : '#fff', l: g === c ? css(SKIN_REF) : '#fff', r: rng(3) }); g.restore(); } };
  for (const [name, x, y, r, col, rot] of f.ink || []) mot(name, x, y, r, col || [38, 40, 48], rot);
  if (f.freckles) for (let i = 0; i < 70; i++) { const x = (R() - 0.5) * 88, y = 1 + (R() - 0.5) * 26 - Math.abs(x) * 0.08; soft(x, y, 1.2, 1.2, [150, 88, 62], 0.35 + 0.35 * R()); }
  if (f.mole) soft(f.mole[0], f.mole[1], 1.7, 1.7, [52, 30, 28], 1);
  // the ears' inside
  both((s) => { const u = headU(s * 1.72) * S, v = headV(1.609) * S; c.fillStyle = css(sh, 0.4); c.beginPath(); c.ellipse(u, v, S * 0.008, S * 0.055, 0, 0, TAU); c.fill(); });
  return skinPass(c, m, S, 0.3, f.tint, 1);
}
// grain and unevenness; tint: bake a skin colour in (the player) instead of leaving it to alpha
// face: 1 = the head's picture, whose sides are stretched: no grain there
function skinPass(c, m, S, k, tint, face) {
  const D = c.getImageData(0, 0, S, S), d = D.data, q = m.getImageData(0, 0, S, S).data, t = tint ? rgb(tint).map((v, i) => v / SKIN_REF[i]) : null, z = 512 / S;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4, a = q[i] / 255, g = a * (face ? 1 - sstep(0.3, 0.4, Math.abs(x / S - 0.5)) : 1), n = 1 + ((fbm(x * z * 0.05, y * z * 0.05) - 0.5) * 0.085 + (vn(x * z * 0.9, y * z * 0.9) - 0.5) * 0.05) * g, w = (vn(x * z * 0.03 + 7, y * z * 0.03) - 0.5) * 10 * g * k;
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
  const c = mk(S, S).getContext('2d', { willReadFrequently: true }), D = c.createImageData(S, S), d = D.data, R = rng(4711), z = 512 / S;
  const per = new Float32Array(S), str = new Float32Array(S), tip = new Float32Array(S);
  for (let x = 0; x < S; x++) { per[x] = clamp01(0.5 + 1.25 * (0.36 * vn(x * 0.11 * z, 3) + 0.36 * vn(x * 0.42 * z, 9) + 0.28 * vn(x * 1.05 * z, 21) - 0.5)); str[x] = vn(x * 0.045 * z, 77); }
  for (let x = 0; x < S; x++) { const u = x / S, l = (u - 0.505) / 0.12, f = l - Math.floor(l); tip[x] = u > 0.5 ? 1 - Math.pow(Math.abs(f - 0.5) * 2, 1.9) * 0.6 - 0.24 * vn(x * 0.5 * z, 31) - 0.05 * R() : 0.985 - 0.2 * vn(x * 0.36 * z, 31) - 0.05 * R(); }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4, v = y / S, u = x / S, wav = Math.floor(x + (2.6 * Math.sin(v * 7 + x * 0.018 * z) + 1.2 * Math.sin(v * 17 + x * 0.05 * z)) / z) & (S - 1), p = per[wav];
    // a soft band of shine across the upper third, darker between the strands and at the root
    const shine = Math.exp(-(((v - 0.33 - 0.09 * str[wav] - 0.04 * p) / 0.085) ** 2)) * 0.26 * (0.25 + p), L = 0.4 + 0.42 * p + shine - 0.12 * Math.pow(1 - v, 5) + 0.06 * v;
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
