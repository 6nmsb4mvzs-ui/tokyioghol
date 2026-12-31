// Faces, skin and strands of hair. Skin is painted in a light neutral tone and tinted when drawn:
// alpha 255 = takes the person's skin colour, 0 = keeps its own (eyes, make-up, ink, underwear).
import { mk, rgb, css, mixc, rng, vn, fbm, lum } from './paint.js';
import { MOTIF, spike } from './motifs.js';
import { HAND } from './rig.js';
import { HU } from './hands.js';
import { faceUV, headU, headV, FACE_H, FACE_PPM, TILE, EYE_R, LID, LIP, skullUV, LINE, onFace } from './head.js';
import { TAU, clamp01, lerp, sstep } from './rig.js';

export const SKIN_REF = [226, 186, 164];
// A skin colour as it has to be painted: daylight washes light colours out, so they are kept
// deeper and warmer than they look.
export const flesh = (c) => { const L = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2], b = sstep(70, 200, L), k = 0.92 + 0.46 * b, d = 0.98 - 0.06 * b; return c.map((v) => Math.max(0, Math.min(255, (L + (v - L) * k) * d))); };
// the same colour, but stronger
const rich = (c, k) => { const L = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; return c.map((v) => Math.max(0, Math.min(255, L + (v - L) * k))); };
const DK = [26, 17, 19];

// f: { sex, shape (bones, see head.js), iris, brow [thickness, lift], browCol, lash 0..1, shadow: [colour, strength],
//      lip: [colour, strength], blush, age, tired, stubble 0..1, stache, goatee, mole, pierce: [..], ink: [..], freckles,
//      depth (how strong the shade of the bones is painted), sun (0..1: how much of it the skin has had),
//      rouge: [colour, strength, place: 0 apples of the cheeks, 1 high under the eyes, 2 along the cheekbone], glow }
// Places are millimetres on the plain head (head.js): X from the middle of the face, Y from the
// height 1.6 m. The head itself throws the shades; the paint is only what skin has: blood under
// it, grain, hairs, make-up. h: a third picture, how high things stand (pores, folds of the lips).
export function paintFace(f, S) {
  const c0 = mk(S, S), c = c0.getContext('2d', { willReadFrequently: true }), m0 = mk(S, S), m = m0.getContext('2d', { willReadFrequently: true }), fine = S >= 1024, h0 = fine ? mk(S, S) : null, h = fine ? h0.getContext('2d', { willReadFrequently: true }) : null, R = rng((f.seed || 1) * 7919);
  c.fillStyle = css(SKIN_REF); c.fillRect(0, 0, S, S); m.fillStyle = '#fff'; m.fillRect(0, 0, S, S); if (h) { h.fillStyle = '#808080'; h.fillRect(0, 0, S, S); }
  const W = f.sex, ex = 29.5, ey = LID.pupil[1], memo = new Map(), U = (x, y) => { const k = Math.round(x * 20) * 1e5 + Math.round(y * 20); let p = memo.get(k); if (!p) { const q = faceUV(x, y); p = [q[0] * S, q[1] * S]; memo.set(k, p); } return p; };
  const ppx = (U(20, 0)[0] - U(-20, 0)[0]) / 40, ppy = S * FACE_PPM[1], at = (x) => (U(Math.abs(x) + 2, 0)[0] - U(Math.abs(x) - 2, 0)[0]) / 4;      // pixels per millimetre
  const poly = (g, P, close = true) => { g.beginPath(); P.forEach((p, i) => { const q = U(p[0], p[1]); i ? g.lineTo(...q) : g.moveTo(...q); }); if (close) g.closePath(); };
  const curve = (g, P, close = false) => { const Q = P.map((p) => U(p[0], p[1])); g.beginPath(); if (close) { const n = Q.length; g.moveTo((Q[n - 1][0] + Q[0][0]) / 2, (Q[n - 1][1] + Q[0][1]) / 2); for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); } else { g.moveTo(...Q[0]); for (let i = 1; i < Q.length - 1; i++) g.quadraticCurveTo(Q[i][0], Q[i][1], (Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2); g.lineTo(...Q[Q.length - 1]); } };
  const both = (fn) => { fn(1); fn(-1); }, two = (fn) => { fn(c, 1); fn(m, 0); }, span = (a, b, n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(lerp(a, b, i / n)));
  const softG = (g, x, y, rx, ry, col, a, rot = 0) => { const p = U(x, y), G = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (let k = 0; k <= 6; k++) G.addColorStop(k / 6, css(col, a * Math.pow(0.5 + 0.5 * Math.cos((Math.PI * k) / 6), 1.25))); g.save(); g.translate(...p); g.rotate(rot); g.scale(rx * (Math.abs(x) > 24 ? at(x) : ppx), ry * ppy); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };
  const soft = (x, y, rx, ry, col, a, rot) => softG(c, x, y, rx, ry, col, a, rot);
  // the same on the side of the head, where millimetres from the middle run out: angle round it, height, size in both
  const side = (a, y, ra, ry, col, k) => { const p = skullUV(a, y / 1000 + 1.6), q = skullUV(a + Math.sign(a) * ra * 0.5, y / 1000 + 1.6), G = c.createRadialGradient(0, 0, 0, 0, 0, 1); for (let i = 0; i <= 6; i++) G.addColorStop(i / 6, css(col, k * Math.pow(0.5 + 0.5 * Math.cos((Math.PI * i) / 6), 1.25))); c.save(); c.translate(p[0] * S, p[1] * S); c.scale(Math.abs(q[0] - p[0]) * 2 * S, ry * ppy); c.fillStyle = G; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); };
  const red = [212, 112, 100], rose = [220, 134, 122], deep = [120, 60, 48], brown = [178, 122, 92], pale = [240, 204, 178], olive = [196, 160, 124], lash = f.lash || 0, [shc, sha] = f.shadow || [brown, 0], bc = f.browCol ? rgb(f.browCol) : [38, 28, 26], bl = f.blush || 0, tired = f.tired || 0, age = f.age || 0, sun = f.sun || 0;

  // ---- blood under the skin: cheeks, nose, chin, ears, round the nostrils and on the lids. The brow is
  // yellower and paler, the middle of the face redder, the chin and the jaw duller: three zones
  soft(0, 58, 60, 28, pale, 0.3); soft(0, 40, 70, 22, olive, 0.2); both((s) => { soft(s * 38, -12, 31, 25, red, 0.17 + bl * 0.2, s * -0.35); soft(s * 31, -7, 17, 13, rose, 0.13 + bl * 0.16); soft(s * 13, -20, 6, 8, red, 0.27); soft(s * 21, -36, 9, 13, olive, 0.22); soft(s * 40, -52, 20, 18, olive, 0.2); });
  soft(0, -14, 13, 13, red, 0.3 + bl * 0.16 + sun * 0.12); both((s) => soft(s * 24, -3, 17, 11, red, 0.13 + bl * 0.14)); soft(0, 1, 9, 9, red, 0.1 + bl * 0.12); soft(0, -4, 6, 15, pale, 0.16); soft(0, -73, 19, 11, red, 0.17); soft(0, -64, 24, 5, olive, 0.26); soft(0, -33, 14, 7, rose, 0.12);
  if (sun) { const tan = [186, 116, 78]; soft(0, 44, 48, 22, tan, 0.3 * sun); soft(0, -6, 17, 22, tan, 0.3 * sun); both((s) => { soft(s * 36, -8, 27, 20, tan, 0.36 * sun); soft(s * 30, 36, 24, 10, tan, 0.16 * sun); }); }
  both((s) => { const e = headU(s * 1.6) * S, v = headV(1.6) * S, G = c.createRadialGradient(0, 0, 0, 0, 0, 1); G.addColorStop(0, css(red, 0.5)); G.addColorStop(0.6, css(red, 0.3)); G.addColorStop(1, css(red, 0)); c.save(); c.translate(e, v); c.scale(S * 0.05, S * 0.17); c.fillStyle = G; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); });
  both((s) => { soft(s * (ex + 1), 27, 16, 6.5, [186, 122, 100], 0.24); soft(s * (ex + 2), 25.4, 12, 1.5, deep, 0.16); soft(s * (ex - 1), 10, 15, 5.5, [178, 92, 92], 0.17 + 0.34 * tired); soft(s * (ex - 3), 8, 13, 5, [128, 72, 88], 0.08 + 0.3 * tired); soft(s * 20.5, 13, 5, 6.5, [150, 76, 84], 0.25 + 0.28 * tired); soft(s * (ex + 6), 1, 15, 6, pale, 0.14); });
  if (!W) { soft(0, -74, 36, 18, [140, 116, 108], 0.2); both((s) => soft(s * 44, -52, 24, 24, [140, 116, 108], 0.17)); }
  // shade that follows the bones, as a painter lays it: the sockets, both sides of the nose, under the
  // cheekbones, the temples, the side of the face, under the lip and along the jaw, on the neck under
  // the chin and where the hair begins; a little light on what stands out
  { const k = (f.child ? 0.3 : W ? 0.62 : 0.86) * (f.depth || 1), um = [112, 66, 50], cool = [122, 78, 62], lit = [252, 220, 190];
    both((s) => {
      soft(s * 17, 22.5, 7.5, 11, um, 0.5 * k); soft(s * 29, 28.5, 17, 5.5, um, 0.3 * k); soft(s * 43, 21, 9, 9, um, 0.26 * k); soft(s * 29, 9, 16, 4.5, um, 0.13 * k);
      for (const [y, a] of [[11, 0.34], [2, 0.3], [-7, 0.28]]) soft(s * 10.5, y, 4.6, 8.5, um, a * k);
      soft(s * 14.5, -20, 4, 6, um, 0.34 * k); soft(s * 18, -31, 4, 9, um, 0.15 * k, s * -0.45);
      for (const [a, y, ra, ry, q] of [[0.5, -40, 0.24, 15, 0.13], [0.62, -31, 0.32, 15, 0.16], [0.82, -24, 0.4, 15, 0.13], [1.05, -18, 0.46, 14, 0.07]]) side(s * a, y, ra, ry, um, q * k); side(s * 1.12, 36, 0.46, 36, cool, 0.32 * k); side(s * 1.3, -30, 0.62, 46, cool, 0.24 * k); side(s * 0.8, -76, 0.7, 13, cool, 0.34 * k); soft(s * 26, -45, 5, 8, um, 0.24 * k);
      soft(s * 43, -3, 14, 6, lit, 0.36 * k, s * 0.3); soft(s * 33, 41, 13, 3.6, lit, 0.2 * k, s * 0.12); soft(s * 2.6, -36, 1.6, 5, um, 0.14 * k);
    });
    soft(0, -62.5, 12.5, 3.6, um, 0.5 * k); soft(0, -29, 9, 2.8, um, 0.26 * k); soft(0, -88, 30, 6.5, cool, 0.4 * k); soft(0, 7, 3.2, 21, lit, 0.5 * k); soft(0, -13.5, 4, 4, lit, 0.42 * k); soft(0, 47, 24, 11, lit, 0.24 * k); soft(0, -74, 8, 5.5, lit, 0.3 * k);
    // the neck lies in the shade of the jaw, the brow in that of the hair
    { const v0 = Math.floor(headV(1.523) * S), v1 = Math.floor(0.785 * S), n = 48, X = (i) => Math.round(skullUV(lerp(-1.7, 1.7, i / n), 1.51)[0] * S); for (let i = 0; i < n; i++) { const q = 0.42 * k * sstep(1.65, 0.7, Math.abs(lerp(-1.7, 1.7, (i + 0.5) / n))), G = c.createLinearGradient(0, v0, 0, v1); if (q <= 0) continue; G.addColorStop(0, css(cool, 0)); G.addColorStop(0.2, css(cool, q)); G.addColorStop(0.52, css(cool, q * 0.55)); G.addColorStop(1, css(cool, 0)); c.fillStyle = G; c.fillRect(X(i), v0, X(i + 1) - X(i), v1 - v0); } }
    for (let i = 0; i <= 24; i++) { const a = lerp(-1.25, 1.25, i / 24), q = skullUV(a, LINE(a) - 0.004), G = c.createRadialGradient(q[0] * S, q[1] * S, 0, q[0] * S, q[1] * S, S * 0.045); G.addColorStop(0, css(um, 0.1 * k)); G.addColorStop(1, css(um, 0)); c.fillStyle = G; c.fillRect(q[0] * S - S * 0.05, q[1] * S - S * 0.05, S * 0.1, S * 0.1); }
    // powder that catches the light: cheekbones, bridge of the nose, over the upper lip
    if (f.glow) { const G = [255, 232, 210]; both((s) => { soft(s * 45, 0, 13, 4.5, G, 0.5 * f.glow, s * 0.38); soft(s * 19.5, 17, 3, 3, G, 0.4 * f.glow); }); soft(0, 8, 2.2, 18, G, 0.45 * f.glow); soft(0, -38, 5, 1.6, G, 0.45 * f.glow); }
  }
  if (f.rouge) { const [rc, ra0, at0 = 0] = f.rouge, C = rgb(rc), ra = ra0 * 0.8; both((s) => { if (at0 === 1) { side(s * 0.42, 1, 0.34, 11, C, ra * 0.36); side(s * 0.46, -3, 0.5, 17, C, ra * 0.36); } else if (at0 === 2) { side(s * 0.76, 1, 0.34, 11, C, ra * 0.4); side(s * 0.58, -7, 0.36, 13, C, ra * 0.4); side(s * 0.46, -13, 0.3, 13, C, ra * 0.26); } else { side(s * 0.42, -11, 0.32, 13, C, ra * 0.42); side(s * 0.54, -8, 0.46, 19, C, ra * 0.32); } }); if (at0 === 1) soft(0, -9, 14, 7, C, ra * 0.3); }
  if (f.bruise) {
    const B = f.bruise > 1 ? [[126, 128, 62], [172, 146, 66], [112, 84, 92]] : [[84, 40, 72], [150, 58, 72], [54, 26, 56]];
    soft(ex, ey - 1, 25, 19, B[1], 0.62); soft(ex + 3, ey - 6, 19, 10, B[0], 0.75); soft(ex, ey + 11, 17, 6, B[2], 0.6); soft(47, -18, 19, 15, B[0], 0.5, 0.4); soft(-50, -46, 17, 13, B[f.bruise > 1 ? 1 : 0], 0.46); soft(-40, 48, 13, 7, B[1], 0.42);
    soft(-15, -48, 6, 5, [120, 26, 30], f.bruise > 1 ? 0.4 : 0.85); soft(50, 46, 8, 2.6, [120, 26, 30], f.bruise > 1 ? 0.35 : 0.8, 0.3);
  }
  if (age) { c.lineCap = 'round'; const ln = (P, a, w) => { c.strokeStyle = css(deep, a * age); c.lineWidth = w * ppx; curve(c, P); c.stroke(); if (h) { h.strokeStyle = `rgba(0,0,0,${0.5 * age})`; h.lineWidth = w * ppx * 1.4; curve(h, P); h.stroke(); } }; both((s) => { for (const P of [[[s * 49, 21], [s * 56, 25]], [[s * 49, 18], [s * 57, 17]], [[s * 48, 15], [s * 55, 10]]]) ln(P, 0.16, 0.6); ln([[s * 18, 9], [s * 26, 5.5], [s * 36, 7]], 0.16, 0.7); }); [52, 60, 68].forEach((y, i) => ln([[-34, y], [-14, y + 1.5], [6, y + 0.4], [32, y + 1.4]], 0.13 - i * 0.02, 0.7)); }

  // ---- grain: pores on the nose and the cheeks, fine spots, a little unevenness
  const dots = (n, pick, r0, r1, col, a) => { for (let i = 0; i < n; i++) { const x = (R() - 0.5) * 130, y = 74 - R() * 160, k = pick(x, y); if (!(R() < k) || !onFace(x, y)) continue; const p = U(x, y), r = lerp(r0, r1, R()); c.fillStyle = css(col, a * (0.4 + 0.6 * R())); c.beginPath(); c.ellipse(p[0], p[1], r * ppx, r * ppy, 0, 0, TAU); c.fill(); if (h) { h.fillStyle = `rgba(0,0,0,${0.05 + 0.08 * R()})`; h.beginPath(); h.ellipse(p[0], p[1], r * ppx * 1.2, r * ppy * 1.2, 0, 0, TAU); h.fill(); } } };
  if (fine) { const zone = (x, y) => Math.exp(-((x / 12) ** 2) - ((y + 10) / 16) ** 2) + 0.75 * Math.exp(-(((Math.abs(x) - 27) / 15) ** 2) - ((y + 18) / 17) ** 2) + 0.35 * Math.exp(-((x / 30) ** 2) - ((y - 52) / 16) ** 2) + 0.4 * Math.exp(-((x / 22) ** 2) - ((y + 74) / 12) ** 2); dots(W ? 9000 : 13000, zone, 0.14, 0.3, deep, W ? 0.07 : 0.11); }
  for (let i = 0; i < (fine ? 70 : 24); i++) { const x = (R() - 0.5) * 120, y = 70 - R() * 150, r = 2 + R() * 5; soft(x, y, r, r * (0.7 + R() * 0.6), R() < 0.55 ? red : R() < 0.5 ? pale : brown, 0.03 + 0.05 * R()); }
  for (let i = 0; i < 7; i++) soft((R() - 0.5) * 100, 60 - R() * 130, 0.7 + R() * 0.4, 0.7 + R() * 0.4, [120, 74, 56], 0.25 + 0.4 * R());

  // ---- hair of the face: single short strokes, no solid shapes
  const hair = (x, y, ang, len, wd, a, col) => { const p = U(x, y), dx = Math.sin(ang) * len * ppx, dy = -Math.cos(ang) * len * ppy; for (const g of h ? [c, m, h] : [c, m]) { g.strokeStyle = g === c ? css(col, a) : g === m ? `rgba(0,0,0,${a * 0.9})` : `rgba(255,255,255,${a * 0.2})`; g.lineWidth = Math.max(0.5, wd * ppx); g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[0] + dx * 0.5 + dy * 0.05, p[1] + dy * 0.5, p[0] + dx, p[1] + dy); g.stroke(); } };
  const beard = (n, pick, len, wd, a, ang) => { for (let i = 0; i < n; i++) { const x = ((i * 0.7548776662 + 0.31) % 1 - 0.5) * 130 + (R() - 0.5) * 2, y = -24 - ((i * 0.5698402910 + 0.17) % 1) * 78 + (R() - 0.5) * 2; if (R() < pick(x, y) && onFace(x, y)) hair(x, y, ang(x, y) + (R() - 0.5) * 0.8, len * (0.6 + 0.8 * R()), wd, a * (0.5 + 0.7 * R()), bc); } };
  const lipIn = (x, y) => Math.abs(x) < LIP.w + 1 && y < LIP.up(x) + 1.4 && y > LIP.low(x) - 1.2, jaw = (x, y) => { const ax = Math.abs(x); if (lipIn(x, y)) return 0; return ax < 26 ? (y < -61 ? 1 : y > LIP.up(x) && y < -29 ? 0.85 : ax < 6 ? 0.5 : 0.3) : sstep(-26 - (ax - 26) * 0.3, -48 - (ax - 26) * 0.1, y) * sstep(-86, -74, y) * sstep(68, 56, ax); };
  if (!W || f.stubble) { const st = Math.max(f.stubble || 0, W ? 0 : 0.1); soft(0, -76, 34, 18, [96, 84, 86], st * 0.3); soft(0, -36, 19, 5, [96, 84, 86], st * 0.26); both((s) => soft(s * 40, -56, 18, 20, [96, 84, 86], st * 0.2)); if (st > 0.2) beard(Math.min(12000, S * 14 * st), jaw, 0.8, 0.11, 0.5, (x) => Math.PI - x * 0.006); }
  if (f.stache) { soft(0, -35, 19, 4, bc, 0.35); beard(9000, (x, y) => (Math.abs(x) < 24 && y < -29 - Math.abs(x) * 0.16 && y > -39.5 - Math.abs(x) * 0.3 ? 1 : 0), 4, 0.22, 0.75, (x) => Math.PI - x * 0.05); }
  if (f.goatee) { soft(0, -70, 13, 12, bc, 0.3); beard(9000, (x, y) => (Math.abs(x) < 14 - Math.max(0, -78 - y) * 0.3 && y < -60.5 && y > -92 ? 1 : 0), 4.5, 0.22, 0.75, (x) => Math.PI + x * 0.03); }

  // ---- eyes
  const ir = rich(f.iris || [92, 54, 30], 1.25), IR = 5.9;
  // one eyeball: the middle of the pupil at p, qx and qy pixels per mm. The light on it is real (the
  // shader), only the colour is painted
  const ballPic = (p, qx, qy, glint) => {
    const disc = (q, st) => { c.fillStyle = st; c.beginPath(); c.ellipse(p[0], p[1], q * qx, q * qy, 0, 0, TAU); c.fill(); };
    // the dark ring round it runs out softly into the white
    for (let i = 0; i < 6; i++) disc(IR * (1.13 - i * 0.026), css(mixc(ir, [46, 34, 34], 0.75), 0.17 + 0.05 * i));
    const G = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], IR * qy); G.addColorStop(0, css(mixc(ir, [40, 22, 14], 0.3))); G.addColorStop(0.42, css(mixc(ir, [255, 214, 160], 0.2))); G.addColorStop(0.7, css(ir)); G.addColorStop(0.9, css(mixc(ir, [16, 10, 10], 0.42))); G.addColorStop(1, css(mixc(ir, [16, 10, 10], 0.68), 0.75)); disc(IR * 0.99, G);
    if (IR * qx > 9) { c.lineWidth = Math.max(0.5, IR * qx * 0.022); for (let i = 0; i < 90; i++) { const a = (i / 90) * TAU + R() * 0.07, q = IR * (0.38 + 0.12 * R()), q2 = IR * (0.6 + 0.32 * R()); c.strokeStyle = i % 2 ? css(mixc(ir, [255, 232, 196], 0.45), 0.3) : css(mixc(ir, [10, 6, 8], 0.7), 0.34); c.beginPath(); c.moveTo(p[0] + Math.cos(a) * q * qx, p[1] + Math.sin(a) * q * qy); c.lineTo(p[0] + Math.cos(a + 0.03) * q2 * qx, p[1] + Math.sin(a + 0.03) * q2 * qy); c.stroke(); } }
    // light from above falls through and gathers on the far side: bright below, dark under the lid
    { c.save(); c.beginPath(); c.ellipse(p[0], p[1], IR * 0.95 * qx, IR * 0.95 * qy, 0, 0, TAU); c.clip(); for (const [dy, r, col, a] of [[0.62, 0.66, mixc(ir, [255, 216, 160], 0.55), 0.62], [-0.85, 0.95, mixc(ir, [8, 5, 6], 0.85), 0.6]]) { const X = p[0], Y = p[1] + dy * IR * qy, q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, css(col, a)); q.addColorStop(0.45, css(col, a * 0.55)); q.addColorStop(1, css(col, 0)); c.save(); c.translate(X, Y); c.scale(IR * r * 1.35 * qx, IR * r * qy); c.fillStyle = q; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); } c.restore(); }
    for (let i = 0; i < 5; i++) disc(IR * (0.45 - i * 0.025), css([10, 6, 7], 0.3 + 0.12 * i));
    if (glint) { c.fillStyle = `rgba(255,250,240,${0.85 * glint})`; c.beginPath(); c.ellipse(p[0] - IR * 0.27 * qx, p[1] - IR * 0.26 * qy, Math.max(0.7, 1.05 * qx), Math.max(0.7, 1.15 * qy), 0, 0, TAU); c.fill(); c.fillStyle = `rgba(255,244,230,${0.3 * glint})`; c.beginPath(); c.ellipse(p[0] + IR * 0.34 * qx, p[1] + IR * 0.42 * qy, Math.max(0.5, 0.8 * qx), Math.max(0.5, 0.6 * qy), 0, 0, TAU); c.fill(); }
  };
  both((s) => {
    const N = 16, upL = (d, w = 0) => span(0, 1, N, (t) => { const e = LID.at(t, 1); return [s * (e[0] + w * t * t * t), e[1] + d * (0.45 + 0.55 * t)]; }), loL = (d) => span(0, 1, N, (t) => { const e = LID.at(t, 0); return [s * e[0], e[1] - d]; }), open = [...upL(0), ...loL(0).reverse()];
    // powder on the lids and round them
    if (sha) { const A = Math.min(0.9, sha), dk = mixc(shc, [40, 22, 22], 0.5); soft(s * (ex + 1), 27, 16, 7, shc, A * 0.7); soft(s * (ex + 1), 25.6, 13, 4, shc, A); soft(s * (ex + 9), 24.8, 9, 5, dk, A * 0.55, s * -0.35); soft(s * (ex + 6), 14, 8, 2.6, dk, A * 0.35, s * 0.2); if (sha > 0.6) { soft(s * (ex + 1), 12.6, 13, 3.6, shc, sha * 0.5); soft(s * ex, 20, 20, 11, shc, sha * 0.22); } }
    // the eye itself, for those who are far away (near by a real eyeball lies here)
    poly(m, open); m.fillStyle = '#000'; m.fill(); c.save(); poly(c, open); c.fillStyle = css([214, 204, 198]); c.fill(); c.clip(); ballPic(U(s * LID.pupil[0], LID.pupil[1]), ppx, ppy, 1); { const p = U(s * ex, 23.4), G = c.createLinearGradient(0, p[1], 0, p[1] + 5 * ppy); G.addColorStop(0, 'rgba(30,16,14,.6)'); G.addColorStop(1, 'rgba(30,16,14,0)'); c.fillStyle = G; c.fillRect(p[0] - 16 * ppx, p[1] - 2, 32 * ppx, 5 * ppy + 2); } c.restore();
    // the dark roots of the lashes along the upper lid, with a wing if it is drawn on; below only a hint
    const wing = lash > 0.55 ? 1.2 + 3 * (lash - 0.55) * 2 : 0;
    two((g, col) => { const th = fine ? 0.12 + 0.5 * lash * lash : 0.45 + 0.8 * lash; g.fillStyle = col ? css(DK, 0.55 + 0.4 * lash) : `rgba(0,0,0,${0.6 + 0.35 * lash})`; const top = upL(th, wing); if (wing) top[N][1] += wing * 0.5; poly(g, [...upL(-0.9), ...top.reverse()]); g.fill(); g.lineCap = 'round'; for (let j = 0; j < 5; j++) { const a = (0.09 + 0.17 * lash) * (sha > 0.6 ? 1.35 : 1); g.strokeStyle = col ? css(mixc(DK, deep, 0.6 * (1 - lash)), a) : `rgba(0,0,0,${a * 0.9})`; g.lineWidth = (0.4 + 0.45 * lash) * ppx; curve(g, loL(0.2 + 0.1 * j).slice(sha > 0.6 && lash > 0.8 ? 2 + j * 2 : 6 + j * 2)); g.stroke(); } });
    // the lashes below: a few fine short ones on the outer half
    if (fine && lash <= 0.5) for (let i = 0; i < (W ? 17 : 11); i++) { const t = 0.34 + 0.6 * ((i + R() * 0.8) / (W ? 17 : 11)), e = LID.at(t, 0); hair(s * e[0], e[1] - 0.3, s * (Math.PI - 0.3 - 0.9 * (t - 0.3)), (0.8 + 0.7 * R()) * (0.7 + 0.8 * lash), 0.1, 0.14 + 0.36 * lash, DK); }
    // the brow: single hairs that turn from upright to flat, denser in the middle, over a faint shade
    const [bt, lift] = f.brow || [W ? 1.9 : 2.8, 0], BY = (t) => (W ? 33.4 : 31.4) + lift * 0.55 * (0.4 + t) + (W ? 2.5 : 1.7) * Math.sin(Math.pow(t, 1.35) * Math.PI * 0.84) - 1.5 * t, BX = (t) => lerp(11.8, W ? 47.5 : 49.5, t), H = (t) => bt * 2.02 * Math.min(1, 0.66 + t * 1.5) * (1 - Math.pow(Math.max(0, t - 0.4) / 0.6, 1.6) * 0.82);
    for (let i = 0; i <= 12; i++) { const t = i / 12, q = Math.min(1, 0.35 + t * 2.6); soft(s * BX(t), BY(t), 4.4, H(t) * 1.5, bc, 0.3 * q * (1 - t * 0.3)); softG(m, s * BX(t), BY(t), 4.4, H(t) * 1.4, [0, 0, 0], 0.2 * q); }
    const nb = Math.round((fine ? 430 : 150) * Math.sqrt(bt / 2)); for (let i = 0; i < nb; i++) { const t = Math.min(1, R()), e = R() + R() - 1, o = e * H(t) * 1.1, lie = lerp(0.12, 1.45, Math.min(1, t * 2.3)) + (o > 0 ? 0.38 : -0.3) * Math.min(1, t * 3) + (R() - 0.5) * 0.4; hair(s * (BX(t) + (R() - 0.5) * 1.5), BY(t) + o - 0.9, s * lie, lerp(3.4, 4, t) * (0.55 + 0.6 * R()), fine ? 0.19 : 0.42, (0.42 + 0.44 * R()) * Math.min(1, 0.45 + t * 3) * (1 - 0.35 * Math.abs(e)), R() < 0.2 ? mixc(bc, brown, 0.35) : bc); }
  });

  // ---- lips: hardly more than the skin itself with more blood in it. The colour grows from the edge
  // towards the line between them, the upper one lies in shade, the lower one catches the light.
  // Only lipstick has an edge
  const [lc0, la0] = f.lip || [W ? [200, 92, 92] : [190, 92, 88], W ? 0.66 : 0.6], hard = la0 > 0.7, la = la0 * (hard ? 0.92 : 0.86), lc = hard ? rich(rgb(lc0), 1) : mixc(rgb(lc0), [204, 112, 104], 0.3), N = 26, inn = (u, d) => Math.min(d * (1 - Math.pow(Math.abs(u), 5)) + 0.5 * Math.pow(Math.abs(u), 5), 9);
  const up = (d) => span(-1, 1, N, (u) => { const x = u * LIP.w * 0.97; return [x, Math.max(LIP.line(x), LIP.up(x) - inn(u, d))]; }), lo = (d) => span(-1, 1, N, (u) => { const x = u * LIP.w * 0.97; return [x, Math.min(LIP.line(x), LIP.low(x) + inn(u, d))]; });
  two((g, col) => { if (!col && !hard) return; const n = hard ? 5 : 11, d0 = hard ? 0.1 : -0.5, d1 = hard ? 1 : 5.4; for (let k = 0; k < n; k++) { const d = d0 + (d1 - d0) * Math.pow(k / (n - 1), 1.35); curve(g, [...up(d), ...lo(d).slice(1, -1).reverse()], true); g.fillStyle = col ? css(lc, 1 - Math.pow(1 - la, 1.25 / n)) : 'rgba(0,0,0,.3)'; g.fill(); } });
  soft(0, -46, 15, 2, mixc(lc, [120, 40, 42], 0.5), W ? 0.08 + la * 0.2 : 0.1); both((s) => { soft(s * 5, -53.4, 7, 2.3, mixc(lc, [255, 226, 210], 0.6), 0.34); soft(s * 4.6, -39.2, 5, 1.1, pale, 0.34); }); soft(0, -57, 12, 2.2, mixc(lc, brown, 0.5), 0.2);
  // the line between them: thin, darker in the middle and at the ends, never quite even
  c.lineCap = 'round'; const w0 = R() * 9; for (let i = 0; i < 40; i++) { const u = (i / 40) * 2 - 1, v = ((i + 1) / 40) * 2 - 1, m0 = (u + v) / 2, k = 0.4 + 0.2 * Math.exp(-((m0 / 0.22) ** 2)) + 0.24 * sstep(0.72, 0.98, Math.abs(m0)) + 0.14 * Math.sin(m0 * 7 + w0); c.strokeStyle = css(mixc(lc, [58, 22, 22], 0.72), 0.34 + 0.4 * k); c.lineWidth = Math.max(0.6, 0.8 * k * ppx); curve(c, [[u * LIP.w * 0.98, LIP.line(u * LIP.w)], [v * LIP.w * 0.98, LIP.line(v * LIP.w)]]); c.stroke(); }
  both((s) => { soft(s * (LIP.w - 0.2), -50.1, 2.4, 2, deep, 0.26); soft(s * (LIP.w + 2.6), -52, 3.4, 4.4, deep, 0.12, s * 0.5); });
  for (let i = 0; i < (fine ? 130 : 0); i++) { const u = R() * 2 - 1, x = u * LIP.w * 0.92, t = R() < 0.42, y0 = LIP.line(x), y1 = t ? LIP.up(x) : LIP.low(x), a = y0 + (y1 - y0) * (0.04 + 0.2 * R()), b = y0 + (y1 - y0) * (0.35 + 0.5 * R()), x2 = x * (1 + 0.07 * R()); for (const g of [c, h]) { g.strokeStyle = g === c ? (i % 3 ? css(mixc(lc, [104, 40, 40], 0.6), 0.04 + 0.07 * R()) : css(mixc(lc, [255, 224, 208], 0.6), 0.05 + 0.08 * R())) : `rgba(0,0,0,${0.07 + 0.12 * R()})`; g.lineWidth = (0.22 + 0.16 * R()) * ppx; curve(g, [[x, a], [(x + x2) / 2 + (R() - 0.5) * 0.7, (a + b) / 2], [x2, b]]); g.stroke(); } }

  // ---- the scalp under the hair: its shade runs out over the hairline
  if (f.scalp) { const sc = mixc(rgb(f.scalp), [26, 20, 20], 0.35), nA = 60, F = f.scalpFade, n = F ? 26 : 8, K = f.scalpK ?? 1; for (let k = 0; k < n; k++) for (const g of [c, m]) { g.fillStyle = g === c ? css(sc, (F ? 0.068 : 0.2) * K) : `rgba(0,0,0,${(F ? 0.06 : 0.18) * K})`; g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= nA; i++) { const a = -Math.PI + (i / nA) * TAU, q = skullUV(a, (F ? Math.max(LINE(a) + 0.001, lerp(F[0], F[1], k / (n - 1)) - 0.012 * sstep(1.9, 2.6, Math.abs(a))) : LINE(a) + 0.001 + k * 0.0016) + 0.0012 * Math.sin(i * 2.7 + k * 1.9)); g.lineTo(q[0] * S, q[1] * S); } g.lineTo(S, 0); g.closePath(); g.fill(); } }

  // ---- piercings, small tattoos, freckles
  const ball = (x, y, r) => { const p = U(x, y), q = r * ppx; for (const g of [c, m]) { if (g === c) { softG(c, x, y - 0.7, r * 2, r * 2, deep, 0.5); const G = c.createRadialGradient(p[0] - q * 0.4, p[1] - q * 0.4, 0, p[0], p[1], q); G.addColorStop(0, '#fff'); G.addColorStop(0.5, '#b4b7bf'); G.addColorStop(1, '#3a3b42'); c.fillStyle = G; } else m.fillStyle = '#000'; g.beginPath(); g.arc(p[0], p[1], q, 0, TAU); g.fill(); } };
  const by = W ? 38 : 36.5;
  for (const p of f.pierce || []) { if (p === 'nose') ball(12.5, -17, 1); if (p === 'septum') { ball(-3, -25.5, 1); ball(3, -25.5, 1); } if (p === 'lip') { ball(-9, -60.5, 1.1); ball(9, -60.5, 1.1); } if (p === 'lip1') ball(0, -61.5, 1.1); if (p === 'side') ball(-9.5, -60.5, 1.1); if (p === 'ring') { ball(9.5, -51, 0.9); ball(10.4, -54, 0.9); ball(9.6, -57, 0.9); } if (p === 'spikes') for (const g of [-1, 1]) for (const k of [0, 1]) { ball(g * (42 - 5 * k), by + 6, 0.9); ball(g * (44 - 5 * k), by - 2.5, 0.9); } if (p === 'brow') { ball(42, by + 6, 1); ball(44, by - 2.5, 1); } if (p === 'bridge') { ball(-7, 21, 1); ball(7, 21, 1); } }
  const mot = (name, x, y, r, col, rot = 0) => { const p = U(x, y), q = r * ppx; for (const g of [c, m]) { g.save(); g.translate(...p); g.rotate(rot); g.scale(q, q); const l = g === c ? css(col, 0.8) : 'rgba(0,0,0,.85)'; MOTIF[name](g, { a: l, b: l, d: g === c ? css(SKIN_REF) : '#fff', l: g === c ? css(SKIN_REF) : '#fff', r: rng(3) }); g.restore(); } };
  for (const [name, x, y, r, col, rot] of f.ink || []) mot(name, x, y, r, col || [38, 40, 48], rot);
  if (f.freckles) for (let i = 0; i < 170; i++) { const x = (R() + R() - 1) * 52, y = -8 + (R() + R() - 1) * 24 - Math.abs(x) * 0.08, r = 0.45 + R() * 0.7; soft(x, y, r, r, [164, 100, 70], (0.2 + 0.4 * R()) * f.freckles); }
  if (f.mole) soft(f.mole[0], f.mole[1], 1.3, 1.3, [70, 42, 36], 0.95);
  // crying: red round the eyes and the nose, wet tracks down the cheeks
  if (f.tears) both((s) => { soft(s * ex, 11, 17, 7, [210, 84, 84], 0.42 * f.tears); soft(s * ex, 28, 15, 5, [210, 96, 92], 0.26 * f.tears); soft(s * 8, -20, 8, 7, [216, 90, 84], 0.32 * f.tears); c.lineCap = 'round'; for (const [x, l, a] of [[4, 36, 0.6], [-7, 22, 0.42]]) { const P = [[s * (ex + x), 14], [s * (ex + x + 1.4), 4], [s * (ex + x + 0.6), -8], [s * (ex + x - 1.6), 12 - l]]; c.strokeStyle = css(deep, 0.2 * a * f.tears); c.lineWidth = 3 * ppx; curve(c, P); c.stroke(); c.strokeStyle = css([255, 250, 244], a * f.tears); c.lineWidth = 1.2 * ppx; curve(c, P); c.stroke(); } });

  // ---- the small pictures below: eyeball, lashes, teeth, the dark of the mouth, the edge of the lids
  const box = (t) => TILE[t].map((v) => v * S), fillT = (t, col) => { const [x, y, w, H] = box(t); c.fillStyle = col; c.fillRect(x, y, w, H); }, cut = mk(S, S).getContext('2d', { willReadFrequently: true });
  m.fillStyle = '#000'; m.fillRect(0, S * FACE_H + 1, S, S); c.fillStyle = css(SKIN_REF); c.fillRect(0, S * FACE_H + 1, S, S); if (h) { h.fillStyle = '#808080'; h.fillRect(0, S * FACE_H, S, S); }
  { const [x, y, w, H] = box('eye'), q = w / (2 * EYE_R), G = c.createRadialGradient(x + w / 2, y + H / 2, 0, x + w / 2, y + H / 2, w * 0.5); c.save(); c.beginPath(); c.rect(x, y, w, H); c.clip(); G.addColorStop(0, css([228, 215, 205])); G.addColorStop(0.42, css([226, 212, 201])); G.addColorStop(0.62, css([220, 200, 188])); G.addColorStop(0.78, css([208, 166, 154])); G.addColorStop(1, css([190, 126, 114])); c.fillStyle = G; c.fillRect(x, y, w, H);
    if (fine) for (let i = 0; i < 26; i++) { let a = R() * TAU, r = w * 0.5; c.strokeStyle = css([190, 74, 70], 0.1 + 0.16 * R() + 0.2 * tired); c.lineWidth = 0.5 + R() * 0.6; c.beginPath(); c.moveTo(x + w / 2 + Math.cos(a) * r, y + H / 2 + Math.sin(a) * r); while (r > w * (0.24 + 0.12 * R())) { r -= w * 0.03; a += (R() - 0.5) * 0.16; c.lineTo(x + w / 2 + Math.cos(a) * r, y + H / 2 + Math.sin(a) * r); } c.stroke(); } ballPic([x + w / 2, y + H / 2], q, q, fine ? 0 : 0.8); c.restore(); }
  fillT('teeth', css([214, 204, 188])); { const [x, y, w, H] = box('teeth'); for (let i = 0; i <= 14; i++) { c.fillStyle = css([120, 90, 84], 0.4); c.fillRect(x + (w * i) / 14 - S * 0.0006, y, S * 0.0012, H); } const G = c.createLinearGradient(0, y, 0, y + H * 0.4); G.addColorStop(0, css([160, 76, 74])); G.addColorStop(1, css([160, 76, 74], 0)); c.fillStyle = G; c.fillRect(x, y, w, H * 0.4); }
  fillT('dark', css([62, 22, 24])); fillT('tongue', css([172, 90, 88])); for (const U of [1, 0]) { const [x, y, w, H] = box('rim'), k = lash > 0.8 ? Math.max(0.12, (sha - 0.45) * 1.1) : 0, G = c.createLinearGradient(0, y, 0, y + H); G.addColorStop(0, css([196, 160, 150])); G.addColorStop(0.45, css([204, 158, 146])); G.addColorStop(0.7, css(U ? mixc([164, 104, 92], DK, 0.12 + 0.4 * k) : mixc([226, 160, 146], DK, k * 0.5))); G.addColorStop(1, css(U ? mixc([130, 80, 70], DK, 0.4 + 0.4 * lash) : mixc([232, 178, 160], DK, k * 0.7))); c.fillStyle = G; c.fillRect(x + (U ? 0 : w / 2), y, w / 2, H); }
  cut.fillStyle = '#000'; for (const [t, n, len, wd] of [['lash', W ? 40 : 34, (W ? 0.5 : 0.4) + 0.3 * lash, 0.72 + 0.16 * lash], ['lash2', lash > 0.5 ? 20 : 0, 0.28 + 0.24 * lash, 0.5 + 0.2 * lash]]) {
    const [x, y, w, H] = box(t); c.fillStyle = css(DK); c.fillRect(x, y, w, H); cut.strokeStyle = '#000'; cut.lineCap = 'round';
    for (let i = 0; i < n; i++) { const u = (i + 0.5 + (R() - 0.5) * 0.8) / n, l = H * len * (0.6 + 0.45 * R()) * (0.7 + 0.35 * u) * sstep(0.05, 0.24, u) * sstep(0.95, 0.88, u), X = x + u * w, k = (R() - 0.3) * w * 0.026; for (let q = 0; q < 6; q++) { const a = q / 6, b = (q + 1) / 6; cut.lineWidth = Math.max(0.5, S * 0.0034 * wd * (1 - a * 0.72)); cut.beginPath(); cut.moveTo(X + k * a * a, y + H - l * a); cut.lineTo(X + k * b * b, y + H - l * b); cut.stroke(); } }
    // with a lot of mascara they stick together in points that stand apart
    if (n && lash > 0.7) for (let i = 0, m = t === 'lash' ? 9 : 6; i < m; i++) { const u = 0.1 + 0.8 * ((i + 0.6 + (R() - 0.5) * 0.7) / m), l = H * Math.min(0.97, len * 1.22) * (0.78 + 0.25 * R()) * (0.7 + 0.4 * u), X = x + u * w, b = w * 0.0072 * (0.5 + lash), k = (R() - 0.25) * w * 0.03; cut.beginPath(); cut.moveTo(X - b, y + H); cut.quadraticCurveTo(X - b * 0.3, y + H - l * 0.5, X + k, y + H - l); cut.quadraticCurveTo(X + b * 0.5, y + H - l * 0.5, X + b, y + H); cut.fill(); }
  }
  const o = skinPass(c, m, S, 0.4, f.tint, 1, cut);
  if (h) o.nrm = bump(h.getImageData(0, 0, S, S).data, S, 2.2);
  return o;
}
// a picture of slopes from a picture of heights
function bump(d, S, k) {
  const o = new Uint8Array(S * S * 4), H = (x, y) => d[(Math.min(S - 1, Math.max(0, y)) * S + Math.min(S - 1, Math.max(0, x))) * 4] / 255;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4, a = (H(x - 1, y) - H(x + 1, y)) * k, b = (H(x, y + 1) - H(x, y - 1)) * k, l = 1 / Math.hypot(a, b, 1); o[i] = 127.5 + 127.5 * a * l; o[i + 1] = 127.5 + 127.5 * b * l; o[i + 2] = 127.5 + 127.5 * l; o[i + 3] = 255; }
  return o;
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
  // the throat lies in the shade of the jaw, as in the pictures of the faces
  for (let i = 0; i < 40; i++) { const a0 = Math.abs((i + 0.5) / 40 - 0.5) * TAU, q = (sex ? 0.21 : 0.27) * sstep(1.75, 0.7, a0); if (q <= 0) continue; const G = c.createLinearGradient(0, 0.755 * S, 0, 0.85 * S); G.addColorStop(0, css([122, 78, 62], q)); G.addColorStop(0.2, css([122, 78, 62], q)); G.addColorStop(0.6, css([122, 78, 62], q * 0.3)); G.addColorStop(1, css([122, 78, 62], 0)); c.fillStyle = G; const x0 = Math.round((0.25 + 0.25 * i / 40) * S), x1 = Math.round((0.25 + 0.25 * (i + 1) / 40) * S); c.fillRect(x0, 0.753 * S, x1 - x0, 0.1 * S); }
  // round the neck the shoulders lie in its shade
  { const G = c.createLinearGradient(0, ty(1.485) * S, 0, ty(1.43) * S); G.addColorStop(0, css(sh, 0.2)); G.addColorStop(1, css(sh, 0)); c.fillStyle = G; c.fillRect(0, 0, 0.5 * S, ty(1.43) * S); }
  // collar bones, chest, back, belly
  for (const s of [-1, 1]) { soft(tx(0.5 + s * 0.09), ty(1.425), 0.045, 0.006, hi, 0.5); soft(tx(0.5 + s * 0.09), ty(1.415), 0.045, 0.007, sh, 0.35); soft(tx(0.5 + s * 0.085), ty(1.27), 0.04, 0.02, sh, sex ? 0 : 0.2); soft(tx(s > 0 ? 0.09 : 0.91), ty(1.3), 0.03, 0.05, sh, 0.22); }
  soft(tx(0.5), ty(1.2), 0.008, 0.12, sh, 0.2); soft(tx(0.5), ty(1.07), 0.006, 0.01, sh, 0.6); soft(0.002, ty(1.2), 0.01, 0.2, sh, 0.35); soft(0.498, ty(1.2), 0.01, 0.2, sh, 0.35);
  // knees, shins, elbows, knuckles
  for (const x of [0.5625, 0.9375]) { soft(x, ly(0.475), 0.03, 0.022, warm, 0.4); soft(x, ly(0.445), 0.03, 0.012, sh, 0.35); soft(x, ly(0.3), 0.008, 0.12, hi, 0.3); } for (const x of [0.6875, 0.8125]) soft(x, ly(0.47), 0.03, 0.03, sh, 0.25);
  soft(0.0, ay(1.105), 0.03, 0.02, warm, 0.45); soft(0.25, ay(1.105), 0.03, 0.02, warm, 0.45); soft(0.125, ay(1.1), 0.03, 0.012, sh, 0.25);
  handPaint(c, m, 0.25 * S, 0.5 * S, 0.25 * S, sex, o, false);
  // plain underwear: short trunks, and a plain vest
  const under = (col) => { for (const g of [c, m]) { g.fillStyle = g === c ? css(col) : '#000'; g.fillRect(0.5 * S, ly(0.99) * S, 0.5 * S, (ly(0.74) - ly(0.99)) * S); g.fillRect(0, ty(0.99) * S, 0.5 * S, 0.5 * S - ty(0.99) * S); if (sex) g.fillRect(0, ty(1.375) * S, 0.5 * S, (ty(1.02) - ty(1.375)) * S); } };
  if (o.chest) for (const s of [-1, 1]) { soft(tx(0.5 + s * 0.108), ty(1.313), 0.0075, 0.0075, [184, 116, 98], 0.6); soft(tx(0.5 + s * 0.108), ty(1.313), 0.0025, 0.0025, [150, 88, 74], 0.4); }
  under(o.under ? rgb(o.under) : [58, 58, 64]);
  if (o.chest) { const Y = (y) => ly(y) * S, u = o.under ? rgb(o.under) : [58, 58, 64], li = u.map((v) => v + 26), dk = u.map((v) => v * 0.45); c.fillStyle = css(li); c.fillRect(0.5 * S, Y(0.99), 0.5 * S, Y(0.966) - Y(0.99)); c.fillStyle = css(dk); c.fillRect(0.5 * S, Y(0.966), 0.5 * S, 0.0016 * S); c.fillRect(0.5 * S, Y(0.7555), 0.5 * S, 0.0013 * S); c.fillRect(0.5 * S, Y(0.7415), 0.5 * S, Y(0.739) - Y(0.7415)); }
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
  for (let i = 0; i < 26000; i++) { const x = R() * Q, y = R() * S, l = (14 + 26 * R()) * k, an = (R() - 0.5) * 0.6 + 0.35 * Math.sin(x * 0.02 / k), L = 84 + 70 * R(), r = 110 + 145 * R(), w = (0.8 + 0.7 * R()) * k; for (const [c, st] of [[P, `rgb(${L | 0},${R() < 0.2 ? 150 : 0},0)`], [A, `rgb(${r | 0},${r | 0},${r | 0})`]]) { c.strokeStyle = st; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(an) * l, y + Math.cos(an) * l); c.stroke(); } }
  P.restore(); A.restore();
  // ---- the locks. n: strands, tufts they gather in, root: how far down they hang together, end0:
  // where the shortest tuft ends. Every tuft closes to a point of its own, is darker along its edges
  // and has streaks of shine, so that a head of hair reads as layers of cut locks and not as a sheet
  const near = S >= 2048, K = near ? [[420, 4, 0.42, 0.62], [430, 5, 0.3, 0.5], [380, 4, 0.24, 0.42], [300, 2, 0.2, 0.8], [14, 5, 0.1, 0.45], [470, 7, 0.86, 0.9]] : [[240, 2, 0.6, 0.72], [250, 3, 0.46, 0.6], [230, 2, 0.4, 0.5], [210, 1, 0.3, 0.9], [16, 5, 0.1, 0.5], [270, 6, 0.9, 0.92]], W = S / 8;
  K.forEach(([n, tufts, root, end0], q) => {
    const x0 = Q + q * W, T = [], cut = q === 5, thin = q === 4; let sum = 0; for (let i = 0; i < tufts; i++) { const w = 0.6 + 0.8 * R(); T.push({ w, end: lerp(end0, 0.985, i === (q % tufts) ? 1 : R()), ph: R() * 6, two: R() < 0.25 ? 1 : 0, lum: 16 * (R() - 0.5), way: (R() - 0.5) * 0.16 }); sum += w; }
    let at = 0.02; for (const t of T) { t.a = at; at += 0.96 * t.w / sum; t.b = at; t.tip = clamp01((t.a + t.b) / 2 + t.way); }
    P.save(); P.beginPath(); P.rect(x0, 0, W, S); P.clip(); A.save(); A.beginPath(); A.rect(x0, 0, W, S); A.clip(); P.lineCap = A.lineCap = 'round';
    P.fillStyle = 'rgb(92,0,0)'; P.fillRect(x0, 0, W, S);
    for (let i = 0; i < n; i++) {
      const t = T[i % tufts], r0 = (R() + R()) / 2, r = thin ? R() : lerp(r0, R(), 0.6), side = Math.abs(r * 2 - 1), u0 = lerp(t.a, t.b, r), end = cut ? Math.min(0.995, lerp(end0, 1, R())) : t.end * lerp(1, 0.8, side * side) * (1 - 0.05 * R()), am = 0.012 * (R() - 0.5);
      // the strand leaves the lock's side and runs into the point of its tuft
      const X = (v) => { const e = cut ? 0 : Math.pow(clamp01((v - root * 0.35) / (t.end - root * 0.35)), 1.45), bow = 0.035 * Math.sin(v * 3.1 + t.ph) * v; return x0 + W * clamp01(lerp(u0, t.tip, e) + bow + am * Math.sin(v * 5 + i)); };
      const streak = Math.pow(0.5 + 0.5 * Math.sin(r * 17 + t.ph * 3), 3), lum = 100 + t.lum - 34 * Math.pow(side, 2.2) + 46 * streak * (1 - side) + 22 * (R() - 0.5) + (R() < 0.05 ? 26 : 0), st = t.two || R() < 0.08 ? 150 + 90 * R() : 0, w0 = (near ? (thin ? 0.9 : cut ? 0.8 : 1.15) : thin ? 1.3 : cut ? 1.2 : 2.1) * (0.7 + 0.6 * R()) * k, m = 24;
      for (let j = 0; j < m; j++) {
        const v0 = j / m * end, v1 = (j + 1) / m * end, tip = Math.min(1, (1 - j / m) * 4), w = w0 * lerp(0.35, 1, tip);
        P.strokeStyle = `rgb(${Math.max(20, lum * (0.72 + 0.28 * Math.min(1, v0 * 4)) * lerp(1, 1.12, v0)) | 0},${st | 0},0)`; P.lineWidth = Math.max(0.8, w * 1.25); P.beginPath(); P.moveTo(X(v0), v0 * S); P.lineTo(X(v1), v1 * S + 0.5); P.stroke();
        A.strokeStyle = `rgba(255,255,255,${lerp(0.5, 1, tip)})`; A.lineWidth = Math.max(0.7, w); A.beginPath(); A.moveTo(X(v0), v0 * S); A.lineTo(X(v1), v1 * S + 0.5); A.stroke();
      }
    }
    P.restore(); A.restore();
  });
  const D = P.getImageData(0, 0, S, S), d = D.data, a = A.getImageData(0, 0, S, S).data;
  for (let i = 0; i < d.length; i += 4) d[i + 3] = a[i];
  for (let y = Math.floor(S * 0.975); y < S; y++) for (let x = Math.floor(S * 0.225); x < Q; x++) { const i = (y * S + x) * 4; d[i] = 26; d[i + 1] = 0; d[i + 3] = 255; }
  return { S, data: d, nrm: null, gloss: 0.3 };
}

// the faces of the people in the streets
// (the numbers are used in world/npc/look.js: who gets which)
export const FACES = [
  // women: 0 a little of everything, 1 mauve with rings, 2 peach, 3 bare, 4 black liner and pins, 5 bare, flushed, freckles, 6 pink and long lashes, 7 older
  { sex: 1, eye: 0, lash: 0.7, blush: 0.55, shadow: [[158, 100, 76], 0.36], rouge: [[222, 104, 100], 0.4], lip: [[200, 84, 86], 0.64], full: 1.06, glow: 0.4 },
  { sex: 1, eye: 1, lash: 0.95, blush: 0.3, shadow: [[70, 40, 54], 0.62], rouge: [[158, 78, 84], 0.36, 2], lip: [[126, 54, 68], 0.68], full: 1.03, brow: [2.1, 0.5], pierce: ['nose', 'ring', 'septum'], depth: 1.1 },
  { sex: 1, eye: 2, size: 1.12, lash: 1, shadow: [[206, 112, 96], 0.42], rouge: [[236, 112, 108], 0.6, 1], lip: [[214, 92, 98], 0.6], full: 1.02, blush: 0.6, iris: [104, 72, 48], brow: [2.2, 0.8], browCol: '7a5238', glow: 0.7 },
  { sex: 1, eye: 3, lash: 0.36, mole: [17, -30], full: 1.1, blush: 0.6, brow: [2.1, 0], sun: 0.25 },
  { sex: 1, eye: 1, lash: 0.95, shadow: [[28, 22, 28], 0.72], rouge: [[150, 78, 84], 0.32, 2], lip: [[158, 74, 80], 0.6], full: 1.02, brow: [1.9, 1.1], pierce: ['septum', 'spikes', 'bridge'], ink: [['star', 38, 6, 3.2]], depth: 1.05 },
  { sex: 1, eye: 0, freckles: 0.9, lash: 0.45, blush: 0.9, browCol: '5e3e2a', brow: [2.3, 0], iris: [104, 132, 146], full: 1.04, sun: 0.3 },
  { sex: 1, eye: 2, size: 1.08, lash: 1, blush: 0.5, shadow: [[150, 96, 124], 0.4], rouge: [[232, 100, 122], 0.7, 1], lip: [[206, 96, 112], 0.62], full: 1.03, brow: [1.9, 1], pierce: ['lip'], mole: [-24, -16], glow: 0.75 },
  { sex: 1, eye: 3, age: 0.9, lash: 0.3, lip: [[164, 56, 60], 0.72], rouge: [[206, 104, 92], 0.34], brow: [1.8, -1], browCol: '4e4440', tired: 0.25 },
  // men: 8 plain, 9 dark stubble, 10 flushed and tired, 11 goatee, 12 eyeliner, 13 straight brows, light eyes, 14 unshaven, 15 older
  { sex: 0, eye: 0, blush: 0.4, brow: [3.7, -0.2] }, { sex: 0, eye: 3, stubble: 0.8, brow: [3.3, -1], depth: 1.1 }, { sex: 0, eye: 1, brow: [3.4, -0.3], blush: 0.75, pierce: ['brow'], lash: 0.3, shadow: [[96, 44, 48], 0.36], tired: 0.7, lip: [[190, 88, 88], 0.55] }, { sex: 0, eye: 3, goatee: 1, stache: 1, stubble: 0.5, brow: [3.4, -1], sun: 0.3 },
  { sex: 0, eye: 1, lash: 0.7, shadow: [[40, 28, 34], 0.6], pierce: ['lip', 'nose', 'brow'], brow: [3.1, 0], blush: 0.3, lip: [[176, 84, 88], 0.52], depth: 1.1, tired: 0.4 }, { sex: 0, eye: 2, blush: 0.6, brow: [4, -0.2], browCol: '32221a', mole: [-22, -8], lash: 0.25, iris: [96, 112, 128], lip: [[202, 96, 98], 0.6], full: 1.06, depth: 0.95 }, { sex: 0, eye: 0, stubble: 1, brow: [3.6, -0.6], age: 0.35, tired: 0.4, depth: 1.1 }, { sex: 0, eye: 3, age: 1, stubble: 0.4, brow: [2.8, -1.5], browCol: '6c645e', sun: 0.5, tired: 0.3 },
  // more women: 16 red lips and a drawn wing, 17 blush high under the eyes, 18 warm brown with a light mouth, 19 bare after sport, 20 older with red lips
  { sex: 1, eye: 1, lash: 1, blush: 0.4, shadow: [[150, 106, 84], 0.3], rouge: [[204, 98, 88], 0.36, 2], lip: [[182, 40, 50], 0.84], brow: [1.9, 0.9], glow: 0.45, mole: [-15, -58] },
  { sex: 1, eye: 0, size: 1.1, lash: 0.85, blush: 0.7, shadow: [[214, 116, 110], 0.4], rouge: [[232, 92, 92], 0.75, 1], lip: [[210, 74, 84], 0.7], full: 1.1, brow: [1.9, 0.2], browCol: '5a3c30', glow: 0.5 },
  { sex: 1, eye: 1, lash: 0.9, shadow: [[104, 62, 44], 0.75], rouge: [[176, 92, 66], 0.55, 2], lip: [[158, 80, 66], 0.8], brow: [2.1, 1.2], sun: 0.6, depth: 1.15, glow: 0.7 },
  { sex: 1, eye: 3, lash: 0.3, blush: 1, sun: 0.4, brow: [2.2, 0.2], full: 1.04 },
  { sex: 1, eye: 0, age: 1.1, lash: 0.45, shadow: [[128, 96, 92], 0.4], rouge: [[210, 96, 92], 0.42], lip: [[172, 38, 48], 0.86], brow: [1.6, 0], browCol: '7a6e68' },
  // more men: 21 moustache and tan, 22 long night, 23 older with a grey moustache
  { sex: 0, eye: 2, stache: 1, stubble: 0.55, sun: 0.9, brow: [3.5, -0.2], depth: 1.1 }, { sex: 0, eye: 1, tired: 1, blush: 0.4, lash: 0.35, stubble: 0.25, brow: [2.7, 0.2], browCol: '4a3428', depth: 1.15, mole: [30, -34] }, { sex: 0, eye: 0, age: 1.2, stache: 1, stubble: 0.5, brow: [3.2, -0.8], browCol: '8e8780', sun: 0.4 },
].map((f, i) => { // everybody has bones of their own
  const R = rng(911 + i * 37), v = (k) => +((R() + R() - 1) * k).toFixed(2), W = f.sex;
  const eu = f.freckles ? 0.8 : Math.max(0, Math.min(0.55, 0.17 + v(0.38)));
  return { seed: i + 3, from: [1 - eu, eu, 0], shape: { cheek: 0.2 + v(0.5), hollow: (W ? -0.1 : 0.2) + v(0.7), jaw: (W ? -0.2 : 0.05) + v(0.45), point: Math.max(0, 0.15 + v(0.4)), nose: v(0.22), noseW: v(0.35) - (W ? 0.08 : 0), tip: v(0.5), hump: Math.max(0, v(0.9)), long: v(0.5), tilt: v(0.9), eyeD: v(0.45), chin: v(0.5), brow: v(0.7), fat: Math.max(0, v(0.6)) }, ...f };
});
// the player: pale, dark round the eyes, ink and metal
export const PLAYER_FACE = { sex: 0, seed: 77, from: [0.62, 0.38, 0], shape: { cheek: 0.4, hollow: 0.3, jaw: -0.22, point: 0.25, nose: -0.06, noseW: -0.14, tip: 0.15, eyeD: -0.25, tilt: 0.45, brow: -0.2, long: -0.1 }, eye: 1, size: 1.1, lash: 0.5, iris: [74, 98, 108], shadow: [[44, 30, 38], 0.34], lip: [[196, 94, 92], 0.6], full: 1, brow: [3.7, -0.3], browCol: '35201a', pierce: ['nose', 'lip'], ink: [['cross', 41, -6, 4.2]], mole: [22, -26], blush: 0.35, tired: 0.4, tint: 'e6c2ae' };
void spike; void lum;
