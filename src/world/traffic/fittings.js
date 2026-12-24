// Everything mounted on a car body (body.js): lamps, grilles, bumpers, panel gaps, mirrors,
// handles, plates, exhausts, wings, wide wings and skirts, stripes and letters.
//
// A car's `parts` are lines [surface, what, outline, options]. Outlines on the front ('F') and
// the back ('B') are in metres across from the middle (following the curve round the corner)
// and up from the road, given for one side and mirrored; on the side ('S') and on the top
// ('T') along the car.
import { L } from '../../gfx/textures.js';
import { F_GLASS } from '../../gfx/builder.js';
import { M, DARK, TRIM, CHROME, RUBBER, lerp, cl, poly, pod, sheet, unit } from './body.js';
import { writeText, textWidth } from '../../gfx/glyphs.js';
import { ownSign, writeOwn } from '../../gfx/ownsigns.js';

// what a part is made of: [colour, gloss, how much it glows with the lamps on, what it is]
const STUFF = {
  lens: ['#59636b', 1, 0.10], glass: ['#c3cbd0', 1, 0.55, 'head'], bulb: ['#6d777e', 1, 2.0, 'head'], drl: ['#f4f7fa', 1, 1.6, 'head'], proj: ['#a9b6c2', 1, 2.2, 'head'],
  dark: ['#141618', 1, 0], red: ['#a01012', 1, 0.8, 'tail'], ruby: ['#6e0a0c', 1, 0.7, 'tail'], smoke: ['#2b0c0d', 1, 0.5, 'tail'], led: ['#d01a1c', 1, 1.7, 'tail'], refl: ['#8a1012', 1, 0],
  amber: ['#d8740e', 1, 0, 'amber'], clear: ['#cfd4d7', 1, 0, 'rev'], fog: ['#dde2e5', 1, 0], black: [DARK, 0, 0], gloss: ['#0c0d0f', 1, 0], trim: [TRIM, 0, 0], grey: ['#54585c', 0, 0],
  chrome: [CHROME, 1, 0], silver: ['#a6abb0', 1, 0], gold: ['#b08d3c', 1, 0], white: ['#f0f0ec', 1, 0], steel: ['#7a7f84', 1, 0], rubber: [RUBBER, 0, 0], carbon: ['#1a1c1f', 1, 0], yellow: ['#e8b818', 1, 0], blue: ['#1c3f9a', 1, 0], redp: ['#c01c1e', 1, 0], orange: ['#e2611a', 1, 0],
};
// an outline reaching the middle of the front or back, joined with its mirror image
const whole = (Q) => {
  const n = Q.length, i = Q.findIndex((p, k) => Math.abs(p[0]) < 1e-6 && Math.abs(Q[(k + 1) % n][0]) > 1e-6);
  if (i < 0 || !Q.some((p, k) => k !== i && Math.abs(p[0]) < 1e-6)) return null;
  const P = Array.from({ length: n }, (_, k) => Q[(i + k) % n]).filter((p) => Math.abs(p[0]) > 1e-6);
  return [...P, ...P.slice().reverse().map(([a, b]) => [-a, b])];
};
const LAMPS = new Set(['lens', 'glass', 'red', 'led', 'refl', 'smoke', 'amber', 'dark']);
const mirror = (Q) => Q.map(([a, b]) => [-a, b]);
const box = (Q) => { let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const [a, b] of Q) { a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); } return [a0, a1, b0, b1]; };
// a rounded outline: the corners of Q cut to radius r
export function soft(Q, r = 0.03, k = 3) {
  const n = Q.length, O = [];
  for (let i = 0; i < n; i++) {
    const p = Q[(i + n - 1) % n], c = Q[i], q = Q[(i + 1) % n];
    const d0 = Math.hypot(p[0] - c[0], p[1] - c[1]), d1 = Math.hypot(q[0] - c[0], q[1] - c[1]), t = Math.min(r, d0 * 0.45, d1 * 0.45);
    if (t < 1e-3) { O.push(c); continue; }
    const a = [lerp(c[0], p[0], t / d0), lerp(c[1], p[1], t / d0)], b = [lerp(c[0], q[0], t / d1), lerp(c[1], q[1], t / d1)];
    for (let j = 0; j <= k; j++) { const u = j / k, v = 1 - u; O.push([v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]); }
  }
  return O;
}

// a wing: a blade across the car, its section an aerofoil of chord c, from -x to x
export function blade(b, B, o) {
  const { x, s, y, c = 0.18, th = 0.022, rise = 0.12, sweep = 0, dip = 0, tip = 0 } = o, n = 8, P = [];
  const pf = [[0, 0.1], [0.06, 0.9], [0.3, 1.35], [0.65, 1.2], [1, 0.35], [1, 0], [0.6, -0.5], [0.25, -0.7], [0.04, -0.45], [0, 0.1]];
  for (let i = 0; i <= n; i++) { const q = (i / n) * 2 - 1, a = Math.abs(q), k = 1 - tip * a * a; P.push(pf.map(([t, h]) => [q * x, y + rise * c * t + h * th * k + dip * a * a, B.z(s + sweep * a * a + t * c * k + (1 - k) * c * 0.5)])); }
  sheet(b, P, (p) => { const t = (B.Z0 - p[2] - s) / c; return [0, p[1] - (y + rise * c * t) - th * 0.3, 0]; });
  for (const i of [0, n]) poly(b, P[i].slice(0, -1), [i ? 1 : -1, 0, 0]);
}
const slab = (b, x0, x1, P) => { // a plate standing along the car: outline P [[z, y]...], from x0 to x1
  poly(b, P.map(([z, y]) => [x0, y, z]), [-1, 0, 0]); poly(b, P.map(([z, y]) => [x1, y, z]), [1, 0, 0]);
  for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], cz = P.reduce((a, v) => a + v[0], 0) / P.length, cy = P.reduce((a, v) => a + v[1], 0) / P.length; poly(b, [[x0, p[1], p[0]], [x1, p[1], p[0]], [x1, q[1], q[0]], [x0, q[1], q[0]]], [0, (p[1] + q[1]) / 2 - cy, (p[0] + q[0]) / 2 - cz]); }
};

// the part of an outline (of a path) between two places along the car
const clipA = (Q, lo, hi) => {
  let P = Q;
  for (const [v, sg] of [[lo, 1], [hi, -1]]) {
    const R = [];
    for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], a = (p[0] - v) * sg, b = (q[0] - v) * sg; if (a >= 0) R.push(p); if ((a >= 0) !== (b >= 0)) R.push([v, lerp(p[1], q[1], a / (a - b))]); }
    P = R;
  }
  return P;
};
const cutPath = (Q, lo, hi) => {
  const out = []; let run = [];
  const at = (p, q, v) => [v, lerp(p[1], q[1], (v - p[0]) / (q[0] - p[0]))];
  for (let i = 0; i < Q.length; i++) {
    const p = Q[i], q = Q[i + 1], inn = p[0] >= lo && p[0] <= hi;
    if (inn) run.push(p);
    if (!q) break;
    const cr = [lo, hi].filter((v) => (p[0] - v) * (q[0] - v) < 0).sort((a, b) => (a - b) * (q[0] - p[0]));
    for (const v of cr) { if (run.length) { run.push(at(p, q, v)); out.push(run); run = []; } else run.push(at(p, q, v)); }
  }
  if (run.length > 1) out.push(run);
  return out.filter((r) => r.length > 1);
};

// Dress body B. T: { ext, door, lm (switched lamps of a drivable car), tx (letters) };
// q: level of detail; o: { lit, thr, up (pop-up lamps raised), kit, plate, make }
export function* dress(B, T, q, o) {
  const D = B.D, K = o.kit || {}, ext = T.ext;
  const parts = [...(D.parts || []), ...(K.parts || [])];
  const laid = [];               // what lies where, so that later parts sit above earlier ones
  const level = (R, Q) => { let l = 0; for (const p of laid) if (p.R === R && Q[0] < p.b[1] && Q[1] > p.b[0] && Q[2] < p.b[3] && Q[3] > p.b[2]) l = Math.max(l, p.l + 1); laid.push({ R, b: Q, l }); return l; };
  const put = (what, e = 1) => {
    if (what === 'body' || what === 'roof' || what === 'extra') { M.paint(ext, what); return null; }
    const m = STUFF[what] || STUFF.black;
    if (m[2] && o.lit) M.lamp(ext, m[0], m[2] * e, o.thr);
    else if (m[1]) M.gloss(ext, m[0]); else M.matt(ext, m[0]);
    return m;
  };
  const lampOn = (what) => { const m = STUFF[what]; if (!T.lm || !m || !m[2] || (m[2] < 0.3)) return false; M.on(T.lm, m[3] === 'tail' ? '#ff2010' : '#f4f6ff', m[3] === 'tail' ? m[2] * 0.8 : m[2]); return true; };
  const far = q === 2 ? 0.014 : q === 1 ? 0.007 : 0, lv = q === 2 ? 0.007 : q === 1 ? 0.0042 : 0.0021;
  let made = 0;
  for (const p of parts) {
    const [R, what, Q, op = {}] = p;
    if (!q && ++made % 9 === 0) yield 1;
    if (op.kit === 0 && K.name && K.name !== 'stock') continue;              // left off tuned cars
    if (op.up !== undefined && !!op.up !== !!o.up) continue;
    const small = op.fine || what === 'gap' || what === 'text' || what === 'badge' || what === 'line';
    if (q === 2 && !(['glass', 'bulb', 'red', 'ruby', 'led', 'smoke', 'lens', 'grille', 'chrome', 'black', 'gloss', 'drl'].includes(what) && !small)) continue;
    if (q === 1 && small) continue;
    const sides = op.one ? [op.one] : R === 'S' || R === 'W' ? [1, -1] : op.mid ? [1] : [1, -1];
    const bx = what === 'round' || what === 'badge' ? [Q[0] - Q[2], Q[0] + Q[2], Q[1] - Q[2], Q[1] + Q[2]] : what === 'text' ? [Math.abs(Q[1]) - 0.01, Math.abs(Q[1]) + 0.01, Q[2], Q[2] + Q[3]] : what === 'band' ? null : box(Q);
    const off = 0.0032 + (bx ? level(R, bx) : 0) * lv + far + (op.off || 0);
    if (what === 'grille') { grille(B, ext, q, R, Q, op, off, sides, put); continue; }
    if (what === 'band') { // [a0, a1, y0, y1, out]
      if (q === 2) continue;
      put(op.c || 'trim');
      for (const sd of op.mid ? [1] : sides) {
        const [a0, a1, y0, y1, out] = Q, d = sd < 0 && T.door && R === 'S' ? null : ext;
        if (op.mid) B.band(ext, R, 1, -a1, a1, y0, y1, out, { ...op, da: q ? 0.3 : 0.09 });
        else if (R === 'S') { // (cut at the driver's door)
          const cut = d ? [[a0, a1, ext]] : [[a0, Math.min(a1, B.dr[0] - 0.004), ext], [Math.max(a0, B.dr[0] + 0.004), Math.min(a1, B.dr[1] - 0.004), T.door], [Math.max(a0, B.dr[1] + 0.004), a1, ext]];
          for (const [x, y, bl] of cut) if (y - x > 0.03) { if (bl !== ext) { const m = STUFF[op.c || 'trim']; if (!m) M.paint(bl, op.c); else if (m[1]) M.gloss(bl, m[0]); else M.matt(bl, m[0]); } B.band(bl, R, sd, x, y, y0, y1, out, { ...op, da: q ? 0.4 : 0.14 }); }
        } else B.band(ext, R, 1, sd * a0, sd * a1, y0, y1, out, { ...op, da: q ? 0.3 : 0.09 });
      }
      continue;
    }
    if (what === 'text') { text(B, T, R, Q, op, off); continue; }
    if (what === 'badge') { if (q < 1) badge(B, T, R, Q, op, off, o.make || D.make); continue; }
    if (what === 'round') { // [a, y, r, stuff]
      const [a, y, r, st] = Q, k = q ? 8 : op.k || 16;
      if (q === 2) { put(st); for (const sd of sides) B.patch(ext, R, 1, [[sd * a - r, y - r], [sd * a + r, y - r], [sd * a + r, y + r], [sd * a - r, y + r]], off, { da: 1, db: 1 }); continue; }
      for (const sd of sides) {
        const A = R === 'S' || R === 'W' ? a : sd * a, z = off + 0.002;
        put(st); B.round(ext, R, sd, A, y, r, z, { k, up: op.flat, ...op });
        if (st === 'bulb' && !q) { M.gloss(ext, '#aab3b9'); if (o.lit) M.lamp(ext, '#eef2f5', 2.4, o.thr); B.round(ext, R, sd, A, y, r * 0.55, z + 0.004, { k: 12, up: op.flat, dome: r * 0.2 }); }
        if (lampOn(st)) B.round(T.lm, R, sd, A, y, r * 0.96, z + 0.003 + (op.dome || 0), { k, up: op.flat, ry: op.ry });
        if (op.ring && !q) { put(op.ring); B.round(ext, R, sd, A, y, r + (op.rw || 0.012), z + 0.001, { k, up: op.flat, ri: r, in: 0.004, ry: op.ry && op.ry + (op.rw || 0.012) }); }
      }
      continue;
    }
    if (what === 'gap' || what === 'line') { // a path
      const off = 0.0062 + far;
      M.matt(ext, '#050506');
      if (op.c) put(op.c);
      for (const sd of sides) {
        const S = R === 'S' || R === 'W' || R === 'T', path = S ? Q : Q.map(([a, b]) => [sd * a, b]);
        if (sd < 0 && T.door && R === 'S') { // (cut at the driver's door)
          const m = STUFF[op.c || 'black'], [d0, d1] = B.dr;
          for (const [lo, hi, bl] of [[-9, d0 - 0.003, ext], [d0 + 0.003, d1 - 0.003, T.door], [d1 + 0.003, 99, ext]]) for (const pp of cutPath(path, lo, hi)) { (m[1] ? M.gloss : M.matt)(bl, op.c ? m[0] : '#050506'); B.ribbon(bl, R, sd, pp, op.w || 0.006, off); }
          continue;
        }
        B.ribbon(ext, R, S ? sd : 1, path, op.w || 0.006, off);
      }
      continue;
    }
    // a filled outline
    const W = (R === 'F' || R === 'B') && !op.one && whole(Q), Q0 = W || Q;
    if (W) sides.length = 1;
    const Qs = op.r && q < 1 ? soft(Q0, op.r) : Q0, g = q ? { da: q === 2 ? 0.5 : 0.16, db: q === 2 ? 1 : 0.2 } : {};
    for (const sd of sides) {
      const S = R === 'S' || R === 'W' || R === 'T', pq = S || sd > 0 ? Qs : mirror(Qs);
      if (T.door && sd < 0 && R === 'S') { // (cut at the driver's door)
        const [d0, d1] = B.dr, m = STUFF[what];
        for (const [lo, hi, bl] of [[-9, d0 - 0.003, ext], [d0 + 0.003, d1 - 0.003, T.door], [d1 + 0.003, 99, ext]]) {
          const c = clipA(pq, lo, hi);
          if (c.length < 3) continue;
          if (!m) M.paint(bl, what); else if (m[1]) M.gloss(bl, m[0]); else M.matt(bl, m[0]);
          B.patch(bl, R, sd, c, off, g);
        }
        continue;
      }
      const bl = ext;
      put(what);
      B.patch(bl, R, S ? sd : 1, pq, off, R === 'P' ? { ...g, end: op.end } : g);
      if (lampOn(what)) B.patch(T.lm, R, S ? sd : 1, pq, off + 0.004, g);
      const rim = op.rim || (LAMPS.has(what) && R !== 'S' ? 'black' : 0);
      if (rim && !q) { put(rim); B.ribbon(ext, R, S ? sd : 1, [...pq, pq[0]], op.rw || (op.rim ? 0.012 : 0.006), off + 0.001); }
    }
  }
  if (!q) yield 1;
  if (q < 2) { if (!D.bare) panels(B, T, q); if (!D.noMir) mirrors(B, T, q, o); handles(B, T, q); }
  exhausts(B, ext, q, K.pipes || D.pipes);
  if (D.pop) popups(B, T, q, o);
  if (!q) yield 1;
  for (const w of [K.wing === undefined ? D.wing : K.wing].flat()) if (w) wing(B, ext, q, w);
  if (q < 2) aero(B, T, q, K);
  extras(B, T, q, o);
  plates(B, T, q, o);
  if (!q) wipers(B, ext);
}

// roof rails, a spare wheel on the back, scoops, taxi signs, light bars
function extras(B, T, q, o) {
  const D = B.D, K = o.kit || {}, b = T.ext, a1 = B.a1, c1 = B.c1;
  if (D.rails && q < 2) {
    if (D.rails === 'silver') M.gloss(b, '#a9adb1'); else M.matt(b, '#151618');
    for (const sd of [1, -1]) { let p = null; for (let i = 0; i <= 6; i++) { const s = lerp(a1 + 0.2, c1 - 0.1, i / 6), r = B.roofPt(s, 0.86), y = r[1] + (i % 6 ? 0.045 : 0.0); const c = [sd * r[0], y, r[2]]; if (p) b.pipe(p[0], p[1], p[2], c[0], c[1], c[2], 0.014, 5); p = c; } }
  }
  if (D.spare && q < 2) {
    const [y, r, x = 0, cov] = D.spare, z = B.on('B', 1, -x, y, 0)[0][2], k = q ? 10 : 22;
    M.matt(b, '#131314');
    const ring = (R, dz) => Array.from({ length: k + 1 }, (_, i) => [x + Math.cos(i / k * 6.28318) * R, y + Math.sin(i / k * 6.28318) * R, z - dz]);
    sheet(b, [ring(r, 0), ring(r, 0.17), ring(r * 0.93, 0.2)], (p) => [p[0] - x, p[1] - y, -0.1]);
    if (cov) M.gloss(b, cov); else M.matt(b, '#131314');
    sheet(b, [ring(r * 0.93, 0.2), ring(r * 0.66, 0.2)], () => [0, 0, -1]); if (!cov) M.gloss(b, '#9a9ea2'); sheet(b, [ring(r * 0.66, 0.2), ring(r * 0.55, cov ? 0.205 : 0.12), ring(0, cov ? 0.21 : 0.14)], () => [0, 0, -1]);
  }
  for (const [x, s, w, l, h, c] of D.scoop || []) if (q < 2) for (const sd of x ? [1, -1] : [1]) { // an air scoop on the bonnet, open to the front
    const y = B.capY(s, x), y1 = B.capY(s + l, x), z = B.z(s), z1 = B.z(s + l), P = (u, yy, zz) => [sd * x + u * w, yy, zz];
    if (c) M.gloss(b, c); else M.paint(b, D.hoodSlot || D.slot || 'body');
    sheet(b, [-1, -0.8, 0, 0.8, 1].map((u) => { const e = Math.abs(u) === 1 ? 0 : 1; return [[...P(u, y + (e ? h : -0.01), z)], [...P(u, (y + y1) / 2 + (e ? h * 0.92 : -0.01), (z + z1) / 2)], [...P(u * 0.9, y1 + (e ? 0.004 : -0.01), z1)]]; }), [0, 1, 0]);
    M.matt(b, '#070808'); poly(b, [P(-0.98, y - 0.01, z + 0.002), P(0.98, y - 0.01, z + 0.002), P(0.78, y + h - 0.004, z + 0.002), P(-0.78, y + h - 0.004, z + 0.002)], [0, 0, 1]);
  }
  if (D.fin && !q) { const s = c1 - 0.12, y = B.R(s); M.paint(b, D.roofSlot || 'roof'); sheet(b, [[[-0.022, y - 0.01, B.z(s - 0.1)], [-0.02, y - 0.01, B.z(s + 0.07)]], [[0, y + 0.005, B.z(s - 0.09)], [0, y + 0.055, B.z(s + 0.06)]], [[0.022, y - 0.01, B.z(s - 0.1)], [0.02, y - 0.01, B.z(s + 0.07)]]], [0, 1, 0]); poly(b, [[-0.02, y - 0.01, B.z(s + 0.07)], [0.02, y - 0.01, B.z(s + 0.07)], [0, y + 0.055, B.z(s + 0.06)]], [0, 0, -1]); }
  const s0 = lerp(a1, c1, 0.3), yr = B.R(s0), z0 = B.z(s0);
  if (K.taxi) { // the lamp on the roof, the sign behind the windscreen
    const [c, str, tc] = K.taxi; M.matt(b, '#1a1b1d'); b.box(-0.2, yr - 0.02, z0 - 0.09, 0.2, yr + 0.015, z0 + 0.09);
    if (o.lit) M.lamp(b, c, 1.2, o.thr * 0.6); else M.gloss(b, c);
    pod(b, 0, yr + 0.075, z0, 0.21, 0.065, 0.085, 0.4, q ? 8 : 14, q ? 3 : 6);
    if (T.tx) { const t = T.tx, oy = t.oy; for (const yaw of [0, Math.PI]) { t.at(0, yr + oy, z0 + (yaw ? -0.0865 : 0.0865), yaw); t.mat(0, 0, 0).hex(tc || '#1a1a1a'); writeText(t, str, 0, 0.055, 0, { face: 'heavy', size: 0.062, maxW: 0.34 }); } t.at(0, oy, 0); }
    if (q < 2) { M.on(b, o.free ? '#ff3a20' : '#ff3a20', 1.6); const p = B.pane('F', -0.62, 0.12, 0.004)[0]; b.box(p[0] - 0.09, p[1], p[2] - 0.02, p[0] + 0.09, p[1] + 0.05, p[2] - 0.015); }
  }
  if (K.police) { // the light bar
    M.gloss(b, '#d8dade'); b.box(-0.5, yr - 0.01, z0 - 0.1, 0.5, yr + 0.05, z0 + 0.1);
    M.gloss(b, '#a80f14'); for (const sd of [1, -1]) pod(b, sd * 0.36, yr + 0.1, z0, 0.27, 0.075, 0.11, 0.45, q ? 8 : 14, q ? 3 : 6);
    M.gloss(b, '#c9ccd0'); pod(b, 0, yr + 0.085, z0, 0.1, 0.05, 0.09, 0.4, 8, 4);
  }
}

// a grille: a dark opening with bars, in a frame. Q its outline (from the middle out)
function grille(B, ext, q, R, Q, op, off, sides, put) {
  const W = !op.one && (R === 'F' || R === 'B') && whole(Q), one = op.mid || W, k = W ? 2 : 1;
  const n = op.n || 0, nv = (op.v > 2 ? op.v : op.v ? n : 0) * k, nh = op.v ? op.nh || (op.v === 2 ? n : 0) : n;
  for (const sd of one ? [1] : sides) {
    const pq = W || (sd > 0 ? Q : mirror(Q));
    M.matt(ext, op.bg || '#08090a');
    B.patch(ext, R, 1, q || !op.r ? pq : soft(pq, op.r), off, q ? { da: 0.3, db: 0.3 } : {});
    if (q) continue;
    const [a0, a1, b0, b1] = box(pq);
    const span = (y) => { const X = []; for (let i = 0; i < pq.length; i++) { const p = pq[i], r = pq[(i + 1) % pq.length]; if ((p[1] > y) !== (r[1] > y)) X.push(p[0] + (r[0] - p[0]) * (y - p[1]) / (r[1] - p[1])); } return X.sort((x, y) => x - y); };
    const rise = (a) => { const Y = []; for (let i = 0; i < pq.length; i++) { const p = pq[i], r = pq[(i + 1) % pq.length]; if ((p[0] > a) !== (r[0] > a)) Y.push(p[1] + (r[1] - p[1]) * (a - p[0]) / (r[0] - p[0])); } return Y.sort((x, y) => x - y); };
    put(op.bar || 'trim');
    const w = op.w || 0.007;
    for (let i = 1; i <= nv; i++) { const a = lerp(a0, a1, i / (nv + 1)), Y = rise(a); if (Y.length > 1) B.ribbon(ext, R, 1, [[a, Y[0] + 0.004], [a, Y[Y.length - 1] - 0.004]], w, off + 0.008); }
    for (let i = 1; i <= nh; i++) { const y = lerp(b0, b1, i / (nh + 1)), X = span(y); if (X.length > 1) B.ribbon(ext, R, 1, [[X[0] + 0.004, y], [X[X.length - 1] - 0.004, y]], w, off + 0.009); }
    if (op.frame) { put(op.frame); const f = op.r ? soft(pq, op.r) : pq, pts = []; for (let i = 0; i <= f.length; i++) { const p = f[i % f.length]; if (i && !one && Math.abs(p[0]) < 1e-6 && Math.abs(f[i - 1][0]) < 1e-6) { if (pts.length > 1) B.ribbon(ext, R, 1, pts.splice(0), op.fw || 0.02, off + 0.012); pts.length = 0; } pts.push(p); } if (pts.length > 1) B.ribbon(ext, R, 1, pts, op.fw || 0.02, off + 0.012); }
  }
}

// the gaps between the panels
function panels(B, T, q) {
  if (q) return;
  const D = B.D, ext = T.ext, w = 0.007, [d0, d1] = B.dr, f = (b) => M.matt(b, '#060607');
  const yS = (s) => { const u = B.uS(s), y0 = B.bottom(u), y1 = B.top(u); return lerp(y0, y1, D.sill || 0.16); };
  const yB = (s) => B.top(B.uSt(s)) - 0.004, lean = D.dl || 0;
  const door = (a, b, one) => {
    const mid = lerp(yS(b), yB(b), 0.45);
    f(ext);
    for (const sd of [1, -1]) {
      B.ribbon(ext, 'S', sd, [[a, yB(a)], [a, lerp(yS(a), yB(a), 0.3)], [a + 0.02, yS(a)], [lerp(a, b, 0.5), yS((a + b) / 2)], [b - 0.02, yS(b)], [b + lean * 0.5, mid], [b + lean, yB(b)]], w, 0.0062);
      for (const s of [a, b + lean]) { const e = B.edge(s)[0], i = B.baseX(s); if (s > B.sA0 && s < B.sC0) B.ribbon(ext, 'T', sd, [[e, s], [i, s]], w, 0.0062); }
    }
    void one;
  };
  door(d0, d1);
  if (D.d2) { // the rear door runs over the arch
    const a = d1 + 0.012, b = D.d2, A = B.arch[1] || { s: 99, R: 0, y: 0 };
    f(ext);
    for (const sd of [1, -1]) {
      if (D.slide) { B.ribbon(ext, 'S', sd, [[a, yB(a)], [a, yS(a)], [b, yS(b)], [b, yB(b)]], w, 0.0062); B.ribbon(ext, 'S', sd, [[a + 0.5, lerp(yS(a), yB(a), 0.86)], [Math.min(B.L - 0.18, b + 0.85), lerp(yS(a), yB(a), 0.86)]], 0.022, 0.003); } else {
        const P = [[a, yS(a)]], yb = yB(b);
        const s0 = A.s - Math.sqrt(Math.max(0, (A.R + 0.03) ** 2 - (yS(a) - A.y) ** 2));
        P.push([Math.min(b, s0), yS(a)]);
        if (b > s0) for (let i = 1; i <= 5; i++) { const s = lerp(s0, b, i / 5), h = (A.R + 0.03) ** 2 - (s - A.s) ** 2; P.push([s, Math.min(yb, A.y + Math.sqrt(Math.max(0, h)))]); }
        P.push([b + 0.01, lerp(P[P.length - 1][1], yb, 0.5)], [b - 0.02, yb]);
        B.ribbon(ext, 'S', sd, P, w, 0.0062);
        const e = B.edge(b)[0]; if (b < B.sC0) B.ribbon(ext, 'T', sd, [[e, b], [B.baseX(b), b]], w, 0.0062);
      }
    }
  }
  // bonnet and boot lid
  const X = B.hw, notch = B.L - B.G.rw > 0.35;
  const H = D.hood === undefined ? [0.16, X * 0.66, X * 0.78, 0.03] : D.hood; // [front s, half width at the front, half width at the scuttle, how far the front edge bows]
  if (H) {
    const [s0, x0, x1, bow = 0.03] = H, s1 = B.G.ws + 0.02; f(ext);
    for (const sd of [1, -1]) B.ribbon(ext, 'T', sd, [[0, s0], [x0 * 0.6, s0 + bow * 0.4], [x0, s0 + bow], [lerp(x0, x1, 0.5), lerp(s0, s1, 0.5)], [x1, s1 + 0.03]], w, 0.0062);
  }
  if (D.gate) { const [x, y, x2 = x] = D.gate; f(ext); for (const sd of [1, -1]) B.ribbon(ext, 'B', 1, [[sd * x, B.top(B.U - x) - 0.004], [sd * x2, y + 0.02], [sd * (x2 - 0.03), y], [0, y]], w, 0.0062); }
  const Bt = D.boot === undefined && notch && !D.gate ? [B.G.rw + 0.07, B.L - 0.07, X * 0.75, D.bootY || lerp(B.bR, B.top(B.U), 0.55)] : D.boot; // [s0, s1, half width, down the back to height]
  if (Bt) {
    let [s0, s1, x, yd, x2 = x] = Bt; f(ext);
    while (s1 > s0 + 0.05 && B.edge(s1)[0] < x + 0.012) s1 -= 0.01; // (not off the rounded corner)
    for (const sd of [1, -1]) {
      B.ribbon(ext, 'T', sd, [[x, s0], [x, s1]], w, 0.0062);
      if (yd) { const y = B.capY(s1, x); B.ribbon(ext, 'B', 1, [[sd * x, y - 0.012], [sd * x2, yd + 0.03], [sd * (x2 - 0.03), yd], [0, yd]], w, 0.0062); }
    }
  }
  const FU = D.fuel === undefined && B.arch[1] ? [B.arch[1].s + 0.2, lerp(B.bS, B.top(B.uS(B.arch[1].s + 0.2)), 0.78)] : D.fuel;
  if (FU) { const [s, y, r = 0.07] = FU; f(ext); B.ribbon(ext, 'S', D.fuelSide || 1, Array.from({ length: 13 }, (_, i) => [s + r * Math.cos(i / 6 * Math.PI), y + r * Math.sin(i / 6 * Math.PI)]), 0.005, 0.0062); }
  if (D.bump) { // where the bumpers end: [front: y, s at the arch], [rear ...]
    f(ext);
    const [bf, br] = D.bump;
    if (bf) { const [y0, s1, y1 = y0] = bf, u = B.uS(s1); for (const sd of [1, -1]) B.ribbon(ext, 'F', 1, [[sd * (bf[3] || 0), y0], [sd * u * 0.6, y0], [sd * u, y1]], w, 0.0062); }
    if (br) { const [y0, s1, y1 = y0] = br, u = B.U - B.uS(s1); for (const sd of [1, -1]) B.ribbon(ext, 'B', 1, [[sd * (br[3] || 0), y0], [sd * u * 0.6, y0], [sd * u, y1]], w, 0.0062); }
  }
}

function mirrors(B, T, q, o) {
  const D = B.D, m = D.mir || {}, k = m.k || 'door';
  for (const sd of [1, -1]) {
    if (k === 'fender') { // on the wings, as on old cars and taxis
      const s = m.s, e = B.edge(s), x = e[0] - 0.1, y = B.capY(s, x), h = m.h || 0.13;
      M[m.c === 'chrome' ? 'gloss' : 'matt'](T.ext, m.c === 'chrome' ? CHROME : '#17191b');
      T.ext.pipe(sd * x, y - 0.01, B.z(s), sd * (x + 0.05), y + h, B.z(s + 0.03), 0.009, 5);
      if (m.c === 'body') M.paint(T.ext); 
      if (m.c === 'chrome') pod(T.ext, sd * (x + 0.055), y + h + 0.045, B.z(s + 0.03), 0.055, 0.055, 0.035, 0.9, q ? 6 : 10, 5);
      else pod(T.ext, sd * (x + 0.06), y + h + 0.05, B.z(s + 0.03), 0.095, 0.055, 0.045, 0.45, q ? 6 : 10, 4);
      continue;
    }
    const t = sd < 0 && T.door ? T.door : T.ext, s = m.s || B.sA0 + 0.2, y0 = B.baseY(s), W = m.w || 0.1, H = m.h || 0.066, y = y0 + (m.y ?? 0.085), x = B.baseX(s) + (m.x ?? 0.115);
    M.matt(t, '#121314');
    // the foot
    const f = B.side(s, y0 + 0.02)[0];
    poly(t, [[sd * (f[0] - 0.01), y0 + 0.005, B.z(s - 0.06)], [sd * (f[0] - 0.01), y0 + 0.005, B.z(s + 0.05)], [sd * (x - W * 0.5), y - H * 0.6, B.z(s + 0.03)], [sd * (x - W * 0.5), y - H * 0.6, B.z(s - 0.03)]], [0, -1, 0]);
    poly(t, [[sd * (f[0] - 0.012), y0 + 0.05, B.z(s - 0.05)], [sd * (f[0] - 0.012), y0 + 0.05, B.z(s + 0.045)], [sd * (x - W * 0.5), y + H * 0.05, B.z(s + 0.03)], [sd * (x - W * 0.5), y + H * 0.05, B.z(s - 0.03)]], [0, 1, 0]);
    poly(t, [[sd * (f[0] - 0.01), y0 + 0.005, B.z(s - 0.06)], [sd * (f[0] - 0.012), y0 + 0.05, B.z(s - 0.05)], [sd * (x - W * 0.5), y + H * 0.05, B.z(s - 0.03)], [sd * (x - W * 0.5), y - H * 0.6, B.z(s - 0.03)]], [0, 0, 1]);
    if (m.c === 'black') M.matt(t, '#141517'); else if (m.c === 'chrome') M.gloss(t, CHROME); else M.paint(t, m.c === 'extra' ? 'extra' : D.mirSlot || 'body');
    pod(t, sd * x, y, B.z(s), W, H, m.d || 0.06, m.e || 0.5, q ? 6 : 12, q ? 3 : 6);
    if (!q) { M.gloss(t, '#8e9ba4'); const zz = B.z(s) - (m.d || 0.06) - 0.002, a = W * 0.82, h = H * 0.78; poly(t, [[sd * x - a, y - h * 0.7, zz], [sd * x - a, y + h * 0.7, zz], [sd * x - a * 0.8, y + h, zz], [sd * x + a * 0.8, y + h, zz], [sd * x + a, y + h * 0.7, zz], [sd * x + a, y - h * 0.7, zz], [sd * x + a * 0.8, y - h, zz], [sd * x - a * 0.8, y - h, zz]], [0, 0, -1]); }
  }
  void o;
}

function handles(B, T, q) {
  const D = B.D, h = D.hnd || {}, [d0, d1] = B.dr;
  if (q || h.k === 'none') return;
  const at = [d1 - 0.12]; if (D.d2 && !h.hide) at.push(D.d2 - (D.slide ? D.d2 - d1 - 0.16 : 0.14));
  void d0;
  for (const s of at) for (const sd of [1, -1]) {
    const t = sd < 0 && T.door && s < d1 ? T.door : T.ext, u = B.uS(s), yt = B.top(u), y = h.y || lerp(B.bottom(u), yt, h.t || 0.8), w = h.w || 0.17;
    if (h.k === 'flap') { M.matt(t, '#101113'); B.patch(t, 'S', sd, soft([[s - w / 2, y - 0.022], [s + w / 2, y - 0.022], [s + w / 2, y + 0.022], [s - w / 2, y + 0.022]], 0.01), 0.003); continue; }
    M.matt(t, '#0b0b0c'); B.patch(t, 'S', sd, soft([[s - 0.05, y - 0.03], [s + 0.05, y - 0.03], [s + 0.05, y + 0.024], [s - 0.05, y + 0.024]], 0.025), 0.002);
    if (h.c === 'chrome') M.gloss(t, CHROME); else if (h.c === 'black') M.matt(t, '#17181a'); else M.paint(t);
    B.band(t, 'S', sd, s - w / 2, s + w / 2, y - 0.012, y + 0.014, 0.034, { r: 0.012, taper: 0.22, da: 0.03 });
  }
}

function exhausts(B, b, q, P) {
  if (!P || q === 2) return;
  for (const [x, y, r, o = {}] of P) for (const sd of o.one ? [o.one] : [1, -1]) {
    const e = B.on('B', 1, Math.abs(x) * (sd > 0 ? -1 : 1), y, 0)[0], z = e[2] - (o.out ?? 0.03), k = q ? 7 : 14, X = sd * Math.abs(x);
    const c = (R, zz) => Array.from({ length: k + 1 }, (_, i) => { const a = (i / k) * Math.PI * 2; return [X + Math.cos(a) * R * (o.wide || 1), y + Math.sin(a) * R, zz]; });
    if (o.c === 'black') M.gloss(b, '#1a1b1d'); else M.gloss(b, o.c === 'blue' ? '#7f8aa6' : '#b4b8bc');
    sheet(b, [c(r, z), c(r, e[2] + 0.12)], (p) => [p[0] - X, p[1] - y, 0]);
    sheet(b, [c(r, z), c(r * 0.86, z + 0.004)], [0, 0, -1]);
    M.matt(b, '#070707'); sheet(b, [c(r * 0.86, z + 0.004), c(r * 0.8, z + 0.1), c(0, z + 0.11)], [0, 0, -1]);
  }
}

// pop-up lamps: closed lids in the bonnet, or raised pods with the lamp in front
function popups(B, T, q, o) {
  const [x0, x1, s0, s1, h, o2 = {}] = B.D.pop; // inner and outer x, front and rear s, how high
  const pods = [];
  if (o.up) pods.push([T.ext, null]); else if (T.lm) pods.push([T.lm, 1]);
  if (!q) { M.matt(T.ext, '#060607'); for (const sd of [1, -1]) B.ribbon(T.ext, 'T', sd, [[x0, s0], [x1, s0], [x1, s1], [x0, s1], [x0, s0]], 0.007, 0.0025); }
  for (const [b, sw] of pods) for (const sd of [1, -1]) {
    const yb = (x, s) => B.capY(s, x) - 0.01, yt = Math.max(yb(x0, s1), yb(x1, s1)) + h * 0.2, yf = Math.max(yb(x0, s0), yb(x1, s0)) + h, z0 = B.z(s0 + 0.035), z1 = B.z(s1);
    const P = (x, s, y) => [sd * x, y, s];
    M.paint(b);
    poly(b, [P(x0, z0, yf), P(x1, z0, yf), P(x1, z1, yt), P(x0, z1, yt)], [0, 1, 0.2]);
    for (const [x, n] of [[x0, -1], [x1, 1]]) poly(b, [P(x, z0, yb(x, s0) - 0.02), P(x, z0, yf), P(x, z1, yt), P(x, z1, yb(x, s1) - 0.02)], [sd * n, 0, 0]);
    M.matt(b, '#0d0e0f');
    poly(b, [P(x0, z0, yb(x0, s0) - 0.03), P(x1, z0, yb(x1, s0) - 0.03), P(x1, z0, yf), P(x0, z0, yf)], [0, 0, 1]);
    if (sw) M.on(b, '#f4f6ff', 2.4); else if (o.lit) M.lamp(b, '#eef2f5', 2.2, o.thr); else M.gloss(b, '#c3cbd0');
    const xm = (x0 + x1) / 2, ym = (yb(xm, s0) + yf) / 2 + 0.004, w = (x1 - x0) / 2 - 0.018, hh = (yf - yb(xm, s0)) / 2 - 0.016, z = z0 + 0.004;
    if (o2.round) { const k = 14, r = Math.min(w, hh); poly(b, Array.from({ length: k }, (_, i) => P(xm + Math.cos(i / k * 6.2832) * r, z, ym + Math.sin(i / k * 6.2832) * r)), [0, 0, 1]); } else poly(b, [P(xm - w, z, ym - hh), P(xm + w, z, ym - hh), P(xm + w, z, ym + hh), P(xm - w, z, ym + hh)], [0, 0, 1]);
  }
}

// wings on the boot or the roof
export function wing(B, b, q, w) {
  const mat = () => { if (w.c === 'black') M.gloss(b, '#0e0f11'); else if (w.c === 'carbon') M.gloss(b, '#17191c'); else M.paint(b, w.slot || 'body'); };
  if (w.k === 'lip') { mat(); blade(b, B, { x: w.x, s: w.s, y: w.y, c: w.ch || 0.1, th: w.th || 0.02, rise: w.rise || 0.45, sweep: w.sweep || 0, dip: w.dip || 0, tip: 0.3 }); return; }
  mat();
  const y = w.y, c = w.ch || 0.2;
  blade(b, B, { x: w.x, s: w.s, y, c, th: w.th || 0.022, rise: w.rise || 0.12, sweep: w.sweep || 0, dip: w.dip || 0, tip: w.tip || 0 });
  if (w.k === 'gt') {
    M.gloss(b, w.st || '#0e0f11');
    for (const sd of [1, -1]) {
      const x = sd * w.f, s0 = w.s + c * 0.3, s1 = w.s + c * 0.75, bs = w.base ?? w.s - 0.02, yb = B.capY(bs + 0.08, Math.abs(x));
      slab(b, x - 0.006, x + 0.006, [[B.z(bs), yb - 0.01], [B.z(bs + 0.17), yb - 0.01], [B.z(s1), y + 0.005], [B.z(s0), y + 0.005]]);
      const X = sd * (w.x + 0.004); slab(b, X - 0.004, X + 0.004, [[B.z(w.s - 0.03), y - 0.07], [B.z(w.s + c + 0.04), y - 0.06], [B.z(w.s + c + 0.04), y + 0.1], [B.z(w.s + 0.02), y + 0.08], [B.z(w.s - 0.03), y + 0.04]]);
    }
  } else if (w.f) for (const sd of [1, -1]) { // feet
    const x = sd * w.f, yb = B.capY(w.s + c * 0.5, Math.abs(x)) - 0.012, t = w.fw || 0.03;
    slab(b, x - t, x + t, [[B.z(w.s - 0.015), yb], [B.z(w.s + c * 0.95), yb], [B.z(w.s + c * 0.85), y + 0.02], [B.z(w.s + c * 0.1), y + 0.004]]);
  }
  if (w.led && !q) { M.gloss(b, '#8a1012'); poly(b, [[-0.16, y + 0.012, B.z(w.s + c) - 0.004], [0.16, y + 0.012, B.z(w.s + c) - 0.004], [0.16, y + 0.03, B.z(w.s + c) - 0.004], [-0.16, y + 0.03, B.z(w.s + c) - 0.004]], [0, 0, -1]); }
}

// skirts, lips, bolted-on wings, canards, vents of a tuned car
function aero(B, T, q, K) {
  const b = T.ext, c = (k) => (k === 'body' ? M.paint(b) : k === 'extra' ? M.paint(b, 'extra') : M.gloss(b, '#101113'));
  const da = q ? 0.35 : 0.1;
  if (K.lip) { const [o, y0, y1, col] = K.lip, u = B.uS(Math.max(0.35, B.arch[0].s - B.arch[0].R - 0.05)); c(col); B.band(b, 'F', 1, -u, u, B.bF + y0, B.bF + y1, o, { da, r: 0.01, taper: 0.03 }); }
  if (K.skirt) { const [o, y0, y1, col] = K.skirt, a = B.arch[0].s + B.arch[0].R + 0.06, e = (B.arch[1] ? B.arch[1].s - B.arch[1].R : B.L) - 0.06; c(col); for (const sd of [1, -1]) B.band(b, 'S', sd, a, e, B.bS + y0, B.bS + y1, o, { da: da * 2, r: 0.012 }); }
  if (K.diff) { const [o, y0, y1, col] = K.diff, u = B.U - B.uS(Math.min(B.L - 0.3, B.arch[1].s + B.arch[1].R + 0.06)); c(col); B.band(b, 'B', 1, -u, u, B.bR + y0, B.bR + y1, o, { da, r: 0.01, taper: 0.03 }); if (!q) { M.gloss(b, '#0b0c0d'); for (const x of [-0.36, -0.18, 0, 0.18, 0.36]) { const e = B.on('B', 1, x, B.bR + 0.06, 0)[0]; slab(b, e[0] - 0.005, e[0] + 0.005, [[e[2] + 0.12, B.bR - 0.02], [e[2] - o - 0.03, B.bR - 0.015], [e[2] - o - 0.03, B.bR + 0.1], [e[2] + 0.12, B.bR + 0.1]]); } } }
  const OV = K.over || B.D.over;
  if (OV) for (const [i, a] of B.arch.entries()) { // wings bolted over the arches
    const o = OV[i], w = OV[2] || 0.09, k = q ? 8 : 18, y0 = Math.max(B.bS + 0.02, a.y - a.R), t0 = Math.asin(cl((y0 - a.y) / a.R, -1, 1));
    if (!o) continue;
    for (const sd of [1, -1]) {
      const P = [];
      for (let j = 0; j <= k; j++) {
        const t = lerp(t0, Math.PI - t0, j / k), at = (r, h) => { const s = a.s + r * Math.cos(t), y = Math.max(B.bS - 0.01, a.y + r * Math.sin(t)), p = B.at(B.uS(s), Math.min(y, B.top(B.uS(s)) - 0.01), h); return [sd * p[0], p[1], p[2]]; };
        P.push([at(a.R + w, 0.001), at(a.R + w - 0.006, 0.014), at(a.R + w * 0.55, o * 0.8), at(a.R + 0.02, o), at(a.R + 0.004, o - 0.004), at(a.R, o - 0.02), at(a.R, -0.02)]);
      }
      const oc = K.over ? K.overC : B.D.overC;
      if (oc === 'black') M.matt(b, '#141517'); else M.paint(b, oc || 'body');
      sheet(b, P, (p) => [p[0], (p[1] - a.y) * 0.4, (p[2] - B.z(a.s)) * 0.4]);
      if (!q && (K.over || B.D.rivet)) { M.gloss(b, '#9a9ea2'); for (let j = 1; j < 9; j++) { const t = lerp(t0, Math.PI - t0, j / 9), s = a.s + (a.R + w * 0.8) * Math.cos(t), y = a.y + (a.R + w * 0.8) * Math.sin(t); if (y < B.top(B.uS(s)) - 0.03) B.round(b, 'S', sd, s, y, 0.009, 0.026, { k: 6 }); } }
    }
  }
  if (q) return;
  if (K.canard) { M.gloss(b, '#101113'); const u = B.uS(0.42); for (const sd of [1, -1]) for (const [dy, l] of [[0.1, 0.3], [0.2, 0.24]]) { const y = B.bF + dy, a = B.on('F', 1, sd * (u - l * 0.8), y, -0.005)[0], c0 = B.on('F', 1, sd * (u + l * 0.2), y + 0.07, -0.005)[0], d = B.on('F', 1, sd * (u + l * 0.2), y + 0.08, 0.075)[0], e = B.on('F', 1, sd * (u - l * 0.7), y + 0.004, 0.03)[0]; poly(b, [a, c0, d, e], [0, 1, 0]); poly(b, [a, c0, d, e], [0, -1, 0]); } }
  if (K.vents) { for (const sd of [1, -1]) for (const [x, s] of K.vents) for (let i = 0; i < 4; i++) { M.matt(b, '#060607'); B.patch(b, 'T', sd, [[x - 0.09, s + i * 0.05], [x + 0.09, s + i * 0.05 - 0.015], [x + 0.09, s + i * 0.05 + 0.01], [x - 0.09, s + i * 0.05 + 0.025]], 0.004); } }
  if (K.tow) { const [a, y] = K.tow, p = B.on('F', 1, a, y, 0)[0]; M.matt(b, '#c01c1e'); poly(b, [[p[0] - 0.02, p[1], p[2]], [p[0] + 0.02, p[1], p[2]], [p[0] + 0.02, p[1] - 0.1, p[2] + 0.05], [p[0] - 0.02, p[1] - 0.1, p[2] + 0.05]], [0, 0.3, 1]); poly(b, [[p[0] - 0.02, p[1], p[2]], [p[0] + 0.02, p[1], p[2]], [p[0] + 0.02, p[1] - 0.1, p[2] + 0.05], [p[0] - 0.02, p[1] - 0.1, p[2] + 0.05]], [0, -0.3, -1]); }
}

function wipers(B, b) {
  if (B.D.noWip) return;
  M.matt(b, '#0a0a0b');
  for (const [a, c] of B.D.wip || [[-0.62, 0.02], [-0.02, 0.6]]) { B.ribbon(b, 'P', 1, [[a, 0.055], [c, 0.03]], 0.014, 0.012, 'F'); B.ribbon(b, 'P', 1, [[c, 0.012], [lerp(a, c, 0.45), 0.05]], 0.01, 0.016, 'F'); }
}

// licence plates: white for private cars, yellow for the small class, green for goods
const PLATE = { white: ['#f2f2ec', '#1c5a38'], kei: ['#ecc62c', '#16181a'], biz: ['#1f6b42', '#f2f2ec'], keibiz: ['#16181a', '#ecc62c'] };
function plates(B, T, q, o) {
  if (q === 2) return;
  const D = B.D, [f, r, xf = 0] = D.plate || [0.38, 0.62], [bg, fg] = PLATE[o.plate || (D.kei ? 'kei' : 'white')], b = T.ext;
  for (const [y, end] of [[f, 'F'], [r, 'B']]) {
    if (y === null) continue;
    const x = end === 'F' ? xf : 0, sg = end === 'F' ? 1 : -1;
    let z = -9, bandOut = 0;
    for (const h of [-0.08, 0, 0.08]) for (const a of [x, x + 0.16, x - 0.16]) z = Math.max(z, sg * B.on(end, 1, end === 'F' ? a : -a, y + h, 0)[0][2]);
    for (const p of [...(D.parts || []), ...((o.kit || {}).parts || [])]) if (p[0] === end && p[1] === 'band' && y + 0.08 > p[2][2] && y - 0.08 < p[2][3] && p[2][0] < 0.1) { bandOut = Math.max(bandOut, p[2][4]); }
    for (const p of D.parts || []) if (p[0] === end && p[1] === 'grille' && box(p[2])[1] > Math.abs(x) - 0.1 && y + 0.08 > box(p[2])[2] && y - 0.08 < box(p[2])[3]) bandOut = Math.max(bandOut, 0.022);
    z = sg * (z + 0.012 + bandOut);
    const w = 0.165, h = 0.0825, P = (m) => [[x - w - m, y - h - m, z - sg * (m ? 0.004 : 0)], [x + w + m, y - h - m, z - sg * (m ? 0.004 : 0)], [x + w + m, y + h + m, z - sg * (m ? 0.004 : 0)], [x - w - m, y + h + m, z - sg * (m ? 0.004 : 0)]];
    if (!q) { M.matt(b, '#3a3d40'); poly(b, P(0.01), [0, 0, sg]); }
    M.matt(b, bg); poly(b, P(0), [0, 0, sg]);
    if (!q && o.plates) o.plates.push({ x, y: y + (b.oy0 || 0), z: z + sg * 0.003, yaw: end === 'F' ? 0 : Math.PI, fg });
  }
}

// a car's own number on its plates: the area and class above, the number below
export function writePlates(t, spots, n) {
  for (const p of spots) {
    t.at(p.x, p.y, p.z, p.yaw); t.mat(0, 0, 0).hex(p.fg);
    writeText(t, n[1], 0.022, -0.06, 0, { face: 'cond', size: 0.118, maxW: 0.235 });
    writeText(t, n[2], -0.136, -0.03, 0, { face: 'jp', size: 0.034 });
    writeText(t, n[0], 0, 0.032, 0, { face: 'sans', size: 0.044, maxW: 0.29 });
  }
  t.at(0, 0, 0);
}
// plain lettering on a surface. Q: [text, a, b, size], op: { face, c, e, track, max }
function text(B, T, R, Q, op, off) {
  const tx = T.tx;
  if (!tx) return;
  const [str, a, b, size] = Q;
  tx.mat(0, 0, 0).hex(op.c || '#d4d8dc');
  if (R === 'P') { // on a pane: a, b in its own measure, the letters in metres
    const p = B.pane(op.end, 1, 0.9)[0], u = B.pane(op.end, 0, 0)[0], v = B.pane(op.end, 0, 1)[0], kx = 1 / p[0], ky = 1 / Math.hypot(u[1] - v[1], u[2] - v[2]), m = op.end === 'F' ? 1 : -1;
    B.letters(tx, 'P', 1, a, b, (t) => { writeText(t, str, 0, 0, 0, { face: op.face || 'sans', size, track: op.track || 0, maxW: op.max, align: 'c' }); for (let i = 0; i < t.n; i++) { t.pos[i * 3] *= kx * m; t.pos[i * 3 + 1] *= ky; } }, off + 0.004, { c: 1, end: op.end });
    return;
  }
  for (const sd of R === 'S' || R === 'W' ? (op.one ? [op.one] : [1, -1]) : [1]) {
    const to = sd < 0 && T.dtx && R === 'S' && a > B.dr[0] && a < B.dr[1] ? T.dtx : tx;
    to.mat(0, 0, 0).hex(op.c || '#d4d8dc');
    B.letters(to, R, sd, a, b, (t) => writeText(t, str, 0, 0, 0, { face: op.face || 'sans', size, track: op.track || 0, maxW: op.max, align: op.al || 'c' }), off + 0.004, { c: 1, dir: op.dir });
  }
}
// the maker's badge: the player's own picture of that name if there is one (ownsigns.js),
// else a plain plaque with the name
function badge(B, T, R, Q, op, off, make) {
  const [a, y, r] = Q, own = ownSign(make), b = T.ext, tx = T.tx;
  if (own && tx) { tx.mat(0, 0, 0).hex('#ffffff'); B.letters(tx, R, 1, a, y, (t) => writeOwn(t, own, 0, 0, 0, r * 2.4, r * 2.4), off + 0.01, {}); return; }
  if (op.k === 'none') return;
  M.gloss(b, op.bg || CHROME); B.round(b, R, 1, a, y, r * 1.25, off + 0.004, { ry: r * 0.8, k: 16, dome: 0.004 });
  if (!tx) return;
  tx.mat(0, 0, 0).hex(op.c || '#1c1f22');
  const w = textWidth(make, 'sans', 1, 0.02) || 1;
  B.letters(tx, R, 1, a, y - r * 0.18, (t) => writeText(t, make.toUpperCase(), 0, 0, 0, { face: 'sans', size: Math.min(r * 0.6, r * 2 / w) }), off + 0.012, { c: 1 });
}
export { STUFF, slab, unit, F_GLASS, L };
