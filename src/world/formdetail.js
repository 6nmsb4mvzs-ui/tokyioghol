// What belongs to the shapes of forms.js besides their walls: roofs of every kind, balconies,
// galleries, crowns, dormers and signboards (static, seen from afar), the railings and the
// clutter on their roofs (near), and the signs, which have to hang on a wall that is there.
import { L, LAYER_META } from '../gfx/textures.js';
import { F_CUTOUT, F_GLASS, F_SWAY, F_ALWAYS } from '../gfx/builder.js';
import { RNG, clamp } from '../core/rng.js';
import { Frame, claim, lin, isClear } from './kit.js';
import { outlineOf, roofPlate, shaped, secAt } from './section.js';
import { openParts } from './facade.js';
import { rooftopNear, acUnit2 } from './roof.js';
import { potPlant } from './green.js';
import { put } from './flora/plant.js';

const PI = Math.PI;
const SIDES = { s: ['w', 'e'], n: ['e', 'w'], e: ['s', 'n'], w: ['n', 's'] };   // left, right seen from the street
const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16), c = (v) => clamp(Math.round(v * f), 0, 255).toString(16).padStart(2, '0'); return '#' + c((n >> 16) & 255) + c((n >> 8) & 255) + c(n & 255); };

// ---------------------------------------------------------------- railings
// Along a line in the world from a to b (left to right seen from outside), its outer face on the line.
// st: wall (solid), glass, bars, green (a trough with plants, see hedge)
const GLASS = ['#7b8b90', '#93a09f', '#6c7a80'];
export function railing(mb, ax, az, bx, bz, y, st, c, o = {}) {
  const len = Math.hypot(bx - ax, bz - az); if (len < 0.06) return;
  const dx = (bx - ax) / len, dz = (bz - az) / len, nx = -dz, nz = dx, h = o.h ?? (st === 'green' ? 0.55 : 1.08), t = o.t ?? (st === 'green' ? 0.5 : 0.14);
  const back = (d, y0, y1, u = len) => mb.wallN(bx - nx * d, bz - nz * d, ax - nx * d, az - nz * d, y0, y1, -nx, -nz, -nx, -nz, 0, y0, u, y1);
  const strip = (d0, d1, yy, down) => { const P = [ax - nx * d0, az - nz * d0, bx - nx * d0, bz - nz * d0, bx - nx * d1, bz - nz * d1, ax - nx * d1, az - nz * d1]; if (down) mb.quad(P[6], yy, P[7], P[4], yy, P[5], P[2], yy, P[3], P[0], yy, P[1], 0, 0, len / 3, 0.1); else mb.quad(P[0], yy, P[1], P[2], yy, P[3], P[4], yy, P[5], P[6], yy, P[7], 0, 0, len / 3, 0.1); };
  if (st === 'wall' || st === 'green') {
    mb.mat(o.L ?? L.PAINT).hex(c).wallN(ax, az, bx, bz, y, y + h, nx, nz, nx, nz, 0, 0, len / 3, h / 3);
    back(t, y, y + h, len / 3); strip(0, t, y + h);
    if (o.ends !== false) for (const [px, pz, k] of [[ax, az, 1], [bx, bz, -1]]) { const qx = px - nx * t, qz = pz - nz * t; if (k > 0) mb.wallN(qx, qz, px, pz, y, y + h, -dx, -dz, -dx, -dz, 0, 0, 0.1, 0.4); else mb.wallN(px, pz, qx, qz, y, y + h, dx, dz, dx, dz, 0, 0, 0.1, 0.4); }
    return;
  }
  const top = (y0, y1, d) => { mb.mat(L.METAL).hex(o.rc || '#8c9298').wallN(ax, az, bx, bz, y0, y1, nx, nz, nx, nz, 0, 0, len, 0.05); back(d, y0, y1); strip(0, d, y1); };
  if (st === 'glass') {
    mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex(o.gc || GLASS[((c || '#777777').charCodeAt(2) + (c || '#777777').charCodeAt(4)) % 3]).wallN(ax - nx * 0.03, az - nz * 0.03, bx - nx * 0.03, bz - nz * 0.03, y + 0.04, y + h - 0.05, nx, nz, nx, nz, 0, 0, len, 1);
    back(0.04, y + 0.04, y + h - 0.05); top(y + h - 0.06, y + h, 0.06);
    return;
  }
  // (thin bars: a texture with nothing between them)
  mb.mat(L.RAIL_BARS, 0, F_CUTOUT).hex(o.rc || '#8c9298').wallN(ax - nx * 0.025, az - nz * 0.025, bx - nx * 0.025, bz - nz * 0.025, y + 0.07, y + h - 0.04, nx, nz, nx, nz, 0, 0, Math.max(1, Math.round(len)), 1);
  back(0.03, y + 0.07, y + h - 0.04, Math.max(1, Math.round(len)));
  top(y + h - 0.05, y + h, 0.05); top(y + 0.05, y + 0.08, 0.05);
}

// ---------------------------------------------------------------- roofs
// A solid with an outline P = [[x, y], ...] (left to right, heights over y) pulled from z0 to z1 of a
// frame: caps in the wall's layer, the top in the roof's, over the edges by ov.
function prism(mb, F, P, y, z0, z1, ov, roof, roofT, cap, capT, o = {}) {
  const n = P.length - 1, tile = 2.5;
  F.use(mb);
  // the walls under it at both ends
  mb.mat(cap).hex(capT);
  for (let i = 0; i < n; i++) {
    const [xa, ya] = P[i], [xb, yb] = P[i + 1], u0 = xa / 3, u1 = xb / 3;
    if (xb - xa < 1e-4) continue;
    if (ya < 0.005 && yb < 0.005) continue;
    // (a triangle where the outline starts at the wall)
    const v = Math.max(ya, yb), lo = Math.min(ya, yb) < 0.005;
    if (!o.noFront) { if (!lo) mb.quad(xa, y, z1, xb, y, z1, xb, y + yb, z1, xa, y + ya, z1, u0, 0, u1, v / 3); else if (ya > yb) mb.triFace(xa, y, z1, xb, y, z1, xa, y + ya, z1, u1 - u0, v / 3); else mb.triFace(xa, y, z1, xb, y, z1, xb, y + yb, z1, u1 - u0, v / 3); }
    if (!o.noBack) { if (!lo) mb.quad(xb, y, z0, xa, y, z0, xa, y + ya, z0, xb, y + yb, z0, u0, 0, u1, v / 3); else if (ya > yb) mb.triFace(xb, y, z0, xa, y, z0, xa, y + ya, z0, u1 - u0, v / 3); else mb.triFace(xb, y, z0, xa, y, z0, xb, y + yb, z0, u1 - u0, v / 3); }
  }
  // (upright pieces of the outline: the strip of a monitor, the high side of a slope)
  for (let i = 0; i < n; i++) { const [xa, ya] = P[i], [xb, yb] = P[i + 1]; if (Math.abs(xb - xa) > 1e-4) continue; if (yb > ya) mb.quad(xa, y + ya, z0, xa, y + ya, z1, xa, y + yb, z1, xa, y + yb, z0, 0, 0, (z1 - z0) / 3, (yb - ya) / 3); else mb.quad(xa, y + yb, z1, xa, y + yb, z0, xa, y + ya, z0, xa, y + ya, z1, 0, 0, (z1 - z0) / 3, (ya - yb) / 3); }
  if (P[0][1] > 0.01) mb.quad(P[0][0], y, z0, P[0][0], y, z1, P[0][0], y + P[0][1], z1, P[0][0], y + P[0][1], z0, 0, 0, (z1 - z0) / 3, P[0][1] / 3);
  if (P[n][1] > 0.01) mb.quad(P[n][0], y, z1, P[n][0], y, z0, P[n][0], y + P[n][1], z0, P[n][0], y + P[n][1], z1, 0, 0, (z1 - z0) / 3, P[n][1] / 3);
  // the roof itself, a little way over the walls along its slopes
  const Q = P.map((p) => [...p]), ext = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 1e-3 || Math.abs(b[0] - a[0]) < 1e-3) return a; return [a[0] - ((b[0] - a[0]) / d) * ov, a[1] - ((b[1] - a[1]) / d) * ov]; };
  Q[0] = ext(P[0], P[1]); Q[n] = ext(P[n], P[n - 1]);
  const a0 = z0 - (o.noBack ? 0 : ov), a1 = z1 + (o.noFront ? 0 : ov), d = a1 - a0, T = 0.1;
  mb.mat(roof).hex(roofT); let v = 0;
  for (let i = 0; i < n; i++) {
    const [xa, ya] = Q[i], [xb, yb] = Q[i + 1], l = Math.hypot(xb - xa, yb - ya);
    if (l < 1e-3 || Math.abs(xb - xa) < 1e-4) continue;
    // (a ridge lies across the frame's x: the tiles run down the slope)
    if (yb >= ya) mb.quad(xa, y + ya + T, a0, xa, y + ya + T, a1, xb, y + yb + T, a1, xb, y + yb + T, a0, 0, v / tile, d / tile, (v + l) / tile);
    else mb.quad(xb, y + yb + T, a1, xb, y + yb + T, a0, xa, y + ya + T, a0, xa, y + ya + T, a1, 0, v / tile, d / tile, (v + l) / tile);
    v += l;
  }
  if (o.lod) { mb.reset(); return; }
  mb.hex(shade(roofT, 0.72));
  for (let i = 0; i < n; i++) {
    const [xa, ya] = Q[i], [xb, yb] = Q[i + 1];
    if (Math.abs(xb - xa) < 1e-4) continue;
    // edges at both ends and the underside
    mb.quad(xa, y + ya, a1, xb, y + yb, a1, xb, y + yb + T, a1, xa, y + ya + T, a1, 0, 0, 1, 0.1);
    mb.quad(xb, y + yb, a0, xa, y + ya, a0, xa, y + ya + T, a0, xb, y + yb + T, a0, 0, 0, 1, 0.1);
    if (ov > 0.05) { mb.quad(xb, y + yb, z1, xb, y + yb, a1, xa, y + ya, a1, xa, y + ya, z1, 0, 0, 0.2, 1); if (!o.noBack) mb.quad(xb, y + yb, a0, xb, y + yb, z0, xa, y + ya, z0, xa, y + ya, a0, 0, 0, 0.2, 1); }
  }
  for (const [p, q, e] of [[Q[0], P[0], -1], [Q[n], P[n], 1]]) {
    if (e < 0) { mb.quad(p[0], y + p[1], a0, p[0], y + p[1], a1, p[0], y + p[1] + T, a1, p[0], y + p[1] + T, a0, 0, 0, d / tile, 0.1); if (ov > 0.05) mb.quad(p[0], y + p[1], a1, p[0], y + p[1], a0, q[0], y + q[1], a0, q[0], y + q[1], a1, 0, 0, d / tile, 0.2); }
    else { mb.quad(p[0], y + p[1], a1, p[0], y + p[1], a0, p[0], y + p[1] + T, a0, p[0], y + p[1] + T, a1, 0, 0, d / tile, 0.1); if (ov > 0.05) mb.quad(p[0], y + p[1], a0, p[0], y + p[1], a1, q[0], y + q[1], a1, q[0], y + q[1], a0, 0, 0, d / tile, 0.2); }
  }
  mb.reset();
}
const arc = (W, h, n) => { const R = (W * W / 4 + h * h) / (2 * h), a = Math.asin(Math.min(1, W / 2 / R)), out = []; for (let i = 0; i <= n; i++) { const t = -a + (2 * a * i) / n; out.push([W / 2 + Math.sin(t) * R, Math.max(0, Math.cos(t) * R - (R - h))]); } return out; };
// kinds: ridge or outline across the street front ...
const ACROSS = {
  gableFront: (W, h) => [[0, 0], [W / 2, h], [W, 0]],
  gableZ: (W, h) => [[0, 0], [W / 2, h], [W, 0]],
  gambrel: (W, h) => [[0, 0], [W * 0.17, h * 0.62], [W / 2, h], [W * 0.83, h * 0.62], [W, 0]],
  barrel: (W, h, lod) => arc(W, h, lod ? 5 : 10),
  multi: (W, h) => { const k = Math.max(2, Math.round(W / 11)), out = [[0, 0]]; for (let i = 0; i < k; i++) out.push([(W * (i + 0.5)) / k, h], [(W * (i + 1)) / k, i === k - 1 ? 0 : 0.02]); return out; },
  monitor: (W, h) => { const a = W * 0.39, s = (h * 0.78) / a; return [[0, 0], [a, h * 0.78], [a, h * 0.78 + 1.1], [W / 2, h * 0.78 + 1.1 + (W / 2 - a) * s], [W - a, h * 0.78 + 1.1], [W - a, h * 0.78], [W, 0]]; },
  shedL: (W, h) => [[0, 0], [W, h]],
  shedR: (W, h) => [[0, h], [W, 0]],
};
// ... or along it (seen from the left side of the building: x runs from its back to its front)
const ALONG = { gableX: ACROSS.gableFront, shedF: ACROSS.shedR, shedB: ACROSS.shedL };
export const formRoof = (s) => !!ALONG[s.pitched] || (!!ACROSS[s.pitched] && (s.pitched !== 'gableFront' || s.eave !== undefined));
export function pitchedRoof(b, mb, s, lod) {
  const k = s.pitched, al = ALONG[k], F = Frame.forRect(s, al ? SIDES[b.front][0] : b.front), P = (al || ACROSS[k])(F.W, s.roofH, lod), o = { lod };
  let z0 = -F.D;
  if (s.into) {
    // a wing's roof runs on into the slope of the roof behind it
    const m = b.shells.find((t) => t !== s && t.pitched === 'gableX');
    const half = m ? Frame.forRect(m, b.front).D / 2 : 0;
    if (m && Math.abs(m.y1 - s.y1) < 0.05) { z0 -= Math.min(half, (half * (s.roofH + 0.12)) / m.roofH); o.noBack = true; } else if (m && m.y1 > s.y1 + 1) o.noBack = true;
  }
  const cap = s.gable ?? s.f[b.front].L, meta = LAYER_META[cap] || {};
  prism(mb, F, P, s.y1, z0, 0, s.eave ?? 0.45, s.roof, s.roofT || '#ffffff', meta.wins || meta.curtain ? L.PAINT : cap, s.gableC || s.tint || '#f0ece4', o);
}

// The low edges of such a roof: side of the building, how far out and how far under the walls' top
export function eavesOf(b, s) {
  const k = s.pitched, al = ALONG[k], F = Frame.forRect(s, al ? SIDES[b.front][0] : b.front), P = (al || ACROSS[k])(F.W, s.roofH, true), ov = s.eave ?? 0.45, n = P.length - 1, out = [];
  const [l, r] = al ? [{ n: 's', s: 'n', e: 'w', w: 'e' }[b.front], b.front] : SIDES[b.front];
  for (const [side, a, c] of [[l, P[0], P[1]], [r, P[n], P[n - 1]]]) { if (a[1] > 0.01) continue; const d = Math.hypot(c[0] - a[0], c[1] - a[1]); out.push({ k: side, out: (Math.abs(c[0] - a[0]) / d) * ov, drop: ((c[1] - a[1]) / d) * ov }); }
  return out;
}

// ---------------------------------------------------------------- the rest that is always drawn
const PART = {
  box(b, F, mb, p) { F.use(mb).mat(p.L ?? L.PAINT).hex(p.c).box(p.x0, p.y0, p.z0, p.x1, p.y1, p.z1, { bottom: p.y0 > 1.5, tile: 4 }); },
  // the windows of a stairwell, one lit pane of glass bricks a storey
  slot(b, F, mb, p, lod) {
    F.use(mb);
    for (let y = p.y0; y + 1 < p.y1; y += p.step) {
      const y1 = Math.min(p.y1, y + p.step - 0.42);
      if (!lod) mb.mat(L.METAL).hex('#3c4044').box(p.x0 - 0.06, y - 0.06, p.z, p.x1 + 0.06, y1 + 0.06, p.z + 0.035, { sides: 14, bottom: true });
      mb.mat(L.WHITE_GLOSS, 0.75, 0, 0.12).hex('#c3d0cf').quad(p.x0, y, p.z + 0.04, p.x1, y, p.z + 0.04, p.x1, y1, p.z + 0.04, p.x0, y1, p.z + 0.04, 0, 0, 1, 2);
    }
  },
  rail(b, F, mb, p) { mb.reset(); railing(mb, F.wx(p.x0, p.z), F.wz(p.x0, p.z), F.wx(p.x1, p.z), F.wz(p.x1, p.z), p.y, p.st, p.c); },
  deck(b, F, mb, p, lod) {
    const c = p.c, W = (x, z) => [F.wx(x, z), F.wz(x, z)];
    F.use(mb).mat(L.CONCRETE).hex(c).box(p.x0, p.y - 0.18, p.z0 - 0.02, p.x1, p.y + 0.03, p.z1, { sides: 14, bottom: true, tile: 3 });
    mb.reset();
    railing(mb, ...W(p.x0, p.z1), ...W(p.x1, p.z1), p.y + 0.03, lod && p.st === 'bars' ? 'glass' : p.st, p.st === 'wall' ? c : c, { ends: true });
    if (lod) return;
    // (its ends: closed panels where flats lie side by side, else the same railing)
    railing(mb, ...W(p.x0, p.z0), ...W(p.x0, p.z1 - 0.03), p.y + 0.03, p.st, c, { ends: false }); railing(mb, ...W(p.x1, p.z1 - 0.03), ...W(p.x1, p.z0), p.y + 0.03, p.st, c, { ends: false });
  },
  dome(b, F, mb, p, lod) {
    const n = lod ? 8 : 16; F.use(mb).mat(L.ROOF_METAL).hex(p.c);
    if (p.cone) { mb.cyl(p.x, p.y, p.z, p.r, 0.05, p.h * 1.5, n, 2); mb.mat(L.METAL).cyl(p.x, p.y + p.h * 1.5 - 0.2, p.z, 0.05, 0.02, 1.4, 5, 0); return; }
    const m = lod ? 2 : 4; for (let i = 0; i < m; i++) { const a = (i / m) * PI / 2, e = ((i + 1) / m) * PI / 2; mb.cyl(p.x, p.y + Math.sin(a) * p.h, p.z, Math.cos(a) * p.r, Math.max(0.03, Math.cos(e) * p.r), (Math.sin(e) - Math.sin(a)) * p.h, n, i ? 0 : 2); }
    mb.mat(L.METAL).cyl(p.x, p.y + p.h - 0.1, p.z, 0.05, 0.02, 1.2, 5, 0);
  },
  // a small house front standing in a roof slope, with one window
  dormer(b, F, mb, p, lod) {
    const x0 = p.x - p.w / 2, x1 = p.x + p.w / 2, y1 = p.y + p.h, z1 = p.z, z0 = p.z - p.d;
    F.use(mb).mat(L.PAINT).hex(p.c).box(x0, p.y - 0.4, z0, x1, y1, z1, { sides: 14, top: !p.peak });
    // (its window is one cell of a wall layer: it is lit at night like the others)
    const f = b.shells.find((s) => s.y1 > p.y - 1 && LAYER_META[s.f[b.front].L].wins), lay = f ? f.f[b.front].L : L.F_HOUSE_WHITE, w = LAYER_META[lay].wins && LAYER_META[lay].wins[0];
    const a = 0.13, u = 1 + Math.round(Math.abs(p.x * 7)) + (b.seed % 211), v = 1 + Math.round(p.y * 3);
    if (!lod) mb.mat(L.PAINT).hex('#ece8df').quad(x0 + a - 0.06, p.y + 0.12, z1 + 0.015, x1 - a + 0.06, p.y + 0.12, z1 + 0.015, x1 - a + 0.06, y1 - 0.12, z1 + 0.015, x0 + a - 0.06, y1 - 0.12, z1 + 0.015);
    if (w) mb.mat(lay, 0, 0, b.occ).hex('#ffffff').quad(x0 + a, p.y + 0.18, z1 + 0.025, x1 - a, p.y + 0.18, z1 + 0.025, x1 - a, y1 - 0.18, z1 + 0.025, x0 + a, y1 - 0.18, z1 + 0.025, u + w.u0, v + w.v0, u + w.u1, v + w.v1);
    else mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#5b6a73').quad(x0 + a, p.y + 0.18, z1 + 0.025, x1 - a, p.y + 0.18, z1 + 0.025, x1 - a, y1 - 0.18, z1 + 0.025, x0 + a, y1 - 0.18, z1 + 0.025);
    const o = 0.12, rl = p.roofL ?? L.ROOF_METAL, rc = p.roofC || shade(p.c, 0.85);
    const G = Object.assign(new Frame(F.wx(x0, z1), F.wz(x0, z1), F.yaw, F.oy), { W: p.w, D: p.d });
    if (p.peak || p.round) prism(mb, G, p.peak ? [[0, 0], [p.w / 2, p.w * 0.36], [p.w, 0]] : arc(p.w, p.w * 0.2, 4), y1, -p.d, 0, o, rl, rc, L.PAINT, p.c, { noBack: true, lod });
    else F.use(mb).mat(rl).hex(rc).box(x0 - o, y1, z0, x1 + o, y1 + 0.09, z1 + o, { bottom: true, sides: 14 });
    mb.reset();
  },
  // a skirt of roof round the foot of an upper storey that stands back
  skirt(b, F, mb, p) {
    const [a0, d0, a1, d1] = p.r, S = { l: a0 - p.x0, r: p.x1 - a1, f: p.z1 - d1, k: d0 - p.z0 }, on = (v) => v > 0.3;
    const X0 = p.x0 - (on(S.l) ? p.ov : 0), X1 = p.x1 + (on(S.r) ? p.ov : 0), Z1 = p.z1 + (on(S.f) ? p.ov : 0), Z0 = p.z0 - (on(S.k) ? p.ov : 0), yt = p.y + p.h, lo = (v) => p.y - (p.h * p.ov) / v * 0.8, t = 2.5, c = p.roofT || '#ffffff';
    F.use(mb).mat(p.roof).hex(c);
    const low = Math.min(...[S.l, S.r, S.f, S.k].filter(on).map(lo)), ye = low, T = 0.1, w = X1 - X0, d = Z1 - Z0;
    const slope = (P, len) => { mb.quad2(P[0], ye + T, P[1], P[2], ye + T, P[3], P[4], yt + T, P[5], P[6], yt + T, P[7], 0, 0, len / t, 0.8); };
    if (on(S.f)) { slope([X0, Z1, X1, Z1, on(S.r) ? a1 : X1, d1, on(S.l) ? a0 : X0, d1], w); mb.hex(shade(c, 0.72)).quad(X0, ye, Z1, X1, ye, Z1, X1, ye + T, Z1, X0, ye + T, Z1, 0, 0, w / t, 0.1).hex(c); }
    if (on(S.k)) { slope([X1, Z0, X0, Z0, on(S.l) ? a0 : X0, d0, on(S.r) ? a1 : X1, d0], w); mb.hex(shade(c, 0.72)).quad(X1, ye, Z0, X0, ye, Z0, X0, ye + T, Z0, X1, ye + T, Z0, 0, 0, w / t, 0.1).hex(c); }
    if (on(S.l)) { slope([X0, Z0, X0, Z1, a0, on(S.f) ? d1 : Z1, a0, on(S.k) ? d0 : Z0], d); mb.hex(shade(c, 0.72)).quad(X0, ye, Z0, X0, ye, Z1, X0, ye + T, Z1, X0, ye + T, Z0, 0, 0, d / t, 0.1).hex(c); }
    if (on(S.r)) { slope([X1, Z1, X1, Z0, a1, on(S.k) ? d0 : Z0, a1, on(S.f) ? d1 : Z1], d); mb.hex(shade(c, 0.72)).quad(X1, ye, Z1, X1, ye, Z0, X1, ye + T, Z0, X1, ye + T, Z1, 0, 0, d / t, 0.1).hex(c); }
    // (its open end where the storeys stand flush: closed with a bit of wall)
    const f = b.shells[0].f, wall = (k) => mb.mat(L.PAINT).hex((f[k] && f[k].t) || b.shells[0].tint || '#e8e4da'), [kl, kr] = SIDES[b.front];
    if (on(S.f) && !on(S.l)) wall(kl).triFace(X0 + 0.01, p.y - 0.05, d1, X0 + 0.01, p.y - 0.05, Z1 - p.ov, X0 + 0.01, yt, d1).triFace(X0 + 0.02, p.y - 0.05, Z1 - p.ov, X0 + 0.02, p.y - 0.05, d1, X0 + 0.02, yt, d1);
    if (on(S.f) && !on(S.r)) wall(kr).triFace(X1 - 0.01, p.y - 0.05, Z1 - p.ov, X1 - 0.01, p.y - 0.05, d1, X1 - 0.01, yt, d1).triFace(X1 - 0.02, p.y - 0.05, d1, X1 - 0.02, p.y - 0.05, Z1 - p.ov, X1 - 0.02, yt, d1);
    if (on(S.l) && !on(S.k)) wall(b.front).triFace(p.x0, p.y - 0.05, Z0 + 0.01, a0, yt, Z0 + 0.01, a0, p.y - 0.05, Z0 + 0.01);
    if (on(S.r) && !on(S.k)) wall(b.front).triFace(p.x1, p.y - 0.05, Z0 + 0.01, a1, p.y - 0.05, Z0 + 0.01, a1, yt, Z0 + 0.01);
    mb.reset();
  },
  // the drawn outline of a signboard front
  board(b, F, mb, p, lod) {
    const w = p.x1 - p.x0, h = p.h, m = LAYER_META[p.L] || {}, X = (t) => p.x0 + w * t;
    const P = p.shape === 'step' ? [[0, 0.42], [0.2, 0.42], [0.2, 1], [0.8, 1], [0.8, 0.42], [1, 0.42]] : p.shape === 'peak' ? [[0, 0.35], [0.5, 1], [1, 0.35]] : p.shape === 'arch' ? [[0, 0.4], [0.18, 0.4], ...Array.from({ length: 9 }, (_, i) => [0.18 + 0.08 * i, 0.4 + 0.6 * Math.sin((i / 8) * PI) ** 0.7]), [0.82, 0.4], [1, 0.4]] : [[0, 1], [1, 1]];
    const z1 = p.z + 0.03, z0 = p.z - p.d, y = p.y;
    F.use(mb).mat(m.wins || m.curtain || m.ribbons || m.bays ? L.PAINT : p.L).hex(p.c);
    const up = (x, a, e) => (e > a ? mb.quad(x, y + a, z0, x, y + a, z1, x, y + e, z1, x, y + e, z0) : mb.quad(x, y + e, z1, x, y + e, z0, x, y + a, z0, x, y + a, z1));
    up(X(0), -0.1, P[0][1] * h); up(X(1), P[P.length - 1][1] * h, -0.1);
    for (let i = 0; i + 1 < P.length; i++) {
      const xa = X(P[i][0]), xb = X(P[i + 1][0]), ya = P[i][1] * h, yb = P[i + 1][1] * h;
      if (xb - xa < 1e-3) { up(xa, ya, yb); continue; }
      mb.quad(xa, y - 0.1, z1, xb, y - 0.1, z1, xb, y + yb, z1, xa, y + ya, z1, xa / 3, 0, xb / 3, h / 3);
      mb.quad(xb, y - 0.1, z0, xa, y - 0.1, z0, xa, y + ya, z0, xb, y + yb, z0, xa / 3, 0, xb / 3, h / 3);
    }
    if (lod) { mb.reset(); return; }
    // a coping along the top
    mb.mat(L.PAINT).hex(shade(p.c, 0.62));
    for (let i = 0; i + 1 < P.length; i++) {
      const xa = X(P[i][0]) - (i ? 0 : 0.04), xb = X(P[i + 1][0]) + (i + 2 === P.length ? 0.04 : 0), ya = y + P[i][1] * h, yb = y + P[i + 1][1] * h;
      if (xb - xa < 0.05) continue;
      mb.quad(xa, ya + 0.07, z1 + 0.05, xb, yb + 0.07, z1 + 0.05, xb, yb + 0.07, z0 - 0.04, xa, ya + 0.07, z0 - 0.04);
      mb.quad(xa, ya - 0.02, z1 + 0.05, xb, yb - 0.02, z1 + 0.05, xb, yb + 0.07, z1 + 0.05, xa, ya + 0.07, z1 + 0.05);
      mb.quad(xb, yb - 0.02, z0 - 0.04, xa, ya - 0.02, z0 - 0.04, xa, ya + 0.07, z0 - 0.04, xb, yb + 0.07, z0 - 0.04);
    }
    mb.reset();
  },
};
export function formStatic(b, mb, lod = false) {
  const F = b.F0; mb.orFlags = 0; mb.reset();
  for (const p of b.parts || []) PART[p.k](b, F, mb, p, lod);
  mb.reset();
  if (b.rings) rings(b, mb, lod);
  if (b.crownShell) crown(b, mb, lod);
  mb.reset();
}
// slabs (and balconies) that run round a round part at every storey
function rings(b, mb, lod) {
  const { s, c, out, h, st } = b.rings, seg = lod ? 3 : s.cut ? 1 : s.seg, q = { ...s, seg }, o = outlineOf(q, out), i = outlineOf(q, -0.02), n = Math.round((s.y1 - s.y0) / b.fh);
  const same = o.length === i.length;
  for (let k = st ? 0 : 1; k < n + (st ? 0 : 1); k++) {
    const y = s.y0 + k * b.fh + 0.02;
    if (st && k === 0) continue;
    mb.mat(L.CONCRETE).hex(c).outlineWalls(o, y - h, y, 4);
    if (same) { mb.outlineRing(o, i, y, 4); mb.outlineRing(o, i, y - h, 4, true); } else { mb.outlineCap(o, y, 4); mb.outlineCap(o, y - h, 4, true); }
    if (st) for (let j = 0; j < o.length; j++) { const a = o[j], e = o[(j + 1) % o.length]; railing(mb, a.x, a.z, e.x, e.z, y, lod && st === 'bars' ? 'glass' : st, c, { ends: false }); }
  }
}
// what stands on top of a tower
function crown(b, mb, lod) {
  const s = b.crownShell, R = roofPlate(s), y = s.y1, cx = (R.x0 + R.x1) / 2, cz = (R.z0 + R.z1) / 2, w = R.x1 - R.x0, d = R.z1 - R.z0, m = Math.min(w, d), k = b.crownKind, rng = new RNG(b.seed ^ 0xc909), n = lod ? 5 : 8;
  if (m < 4 || (s.sec && s.sec[s.sec.length - 1].dy)) return;
  const pent = (a, h, c = '#a4a9ae') => mb.mat(L.F_BLANK).hex(c).box(cx - w * a, y, cz - d * a, cx + w * a, y + h, cz + d * a, { tile: 4, topLayer: L.ROOF_CONCRETE });
  if (k === 'mast') { pent(0.24, 5.2); mb.mat(L.METAL).hex('#b4b8bc').cyl(cx, y + 5.2, cz, 0.34, 0.07, clamp(m * 0.8, 10, 24), n, 0); }
  else if (k === 'spire') {
    let e = m * 0.3, yy = y; const steps = 3;
    for (let i = 0; i < steps; i++) { const h = m * 0.13; mb.mat(L.F_BLANK).hex('#b9b4aa').box(cx - e, yy, cz - e, cx + e, yy + h, cz + e, { tile: 4 }); yy += h; e *= 0.66; }
    mb.mat(L.METAL).hex('#c2c4c4').cyl(cx, yy, cz, e * 0.9, 0.06, m * rng.range(0.7, 1.1), n, 0);
  } else if (k === 'frame') {
    // a frame of columns and a beam that carries the outline on over the roof
    pent(0.22, 3.4); const h = rng.range(4, 6.5), o = outlineOf(s, -0.35), i = outlineOf(s, -0.95), c = rng.pick(['#d9d8d2', '#8d9399', '#c4b8a4']);
    if (o.length === i.length) { mb.mat(L.PAINT).hex(c).outlineWalls(o, y + h - 0.7, y + h, 4); mb.outlineWalls(i, y + h - 0.7, y + h, 4, true); mb.outlineRing(o, i, y + h, 4); mb.outlineRing(o, i, y + h - 0.7, 4, true); }
    const P = []; let L0 = 0; o.forEach((p, j) => { const q = o[(j + 1) % o.length], l = Math.hypot(q.x - p.x, q.z - p.z), g = clamp(m / 4, 3.5, 6); for (let t = L0; t < l; t += g) P.push([p.x + (q.x - p.x) * (t / l), p.z + (q.z - p.z) * (t / l)]); L0 = (L0 - l) % g; if (L0 < 0) L0 += g; });
    mb.mat(L.PAINT).hex(c); for (const [x, z] of P) { const vx = cx - x, vz = cz - z, l = Math.hypot(vx, vz) || 1, px = x + (vx / l) * 0.3, pz = z + (vz / l) * 0.3; mb.box(px - 0.2, y, pz - 0.2, px + 0.2, y + h - 0.7, pz + 0.2, { top: false }); }
  } else if (k === 'pad') {
    pent(0.2, 2.2); const r = clamp(m * 0.36, 4, 9);
    mb.mat(L.CONCRETE).hex('#6a6e72').cyl(cx, y + 2.6, cz, r, r, 0.3, lod ? 8 : 18, 3);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2, x = cx + Math.cos(a) * r * 0.75, z = cz + Math.sin(a) * r * 0.75; mb.mat(L.METAL).hex('#5a5e62').box(x - 0.12, y, z - 0.12, x + 0.12, y + 2.6, z + 0.12, { top: false }); }
    if (!lod) { const q = r * 0.3, t = r * 0.09, yy = y + 2.92; mb.mat(L.WHITE).hex('#e8e8e4').flat(cx - q, cz - t / 2, cx + q, cz + t / 2, yy).flat(cx - q - t, cz - q * 1.2, cx - q, cz + q * 1.2, yy).flat(cx + q, cz - q * 1.2, cx + q + t, cz + q * 1.2, yy); }
  } else pent(0.26, 2.8, '#9ba1a6');
}

// ---------------------------------------------------------------- near detail
// The pieces of a roof's edge that are open: not where a higher part stands on or beside it, nor
// where the roof goes on into one just as high.
function openEdges(b, s) {
  const y = s.y1, cov = [];
  for (const t of b.shells) {
    if (t === s || t.y0 > y + 0.6 || t.y1 < y - 0.12) continue;
    const same = Math.abs(t.y1 - y) < 0.12;
    if (!same && t.y1 < y + 0.3) continue;
    cov.push({ x0: t.x0, z0: t.z0, x1: t.x1, z1: t.z1, y0: y - 1, y1: y + 2, same });
  }
  const o = outlineOf(s, -0.001), out = [], up = cov.filter((c) => !c.same);
  for (let i = 0; i < o.length; i++) {
    const a = o[i], e = o[(i + 1) % o.length], l = Math.hypot(e.x - a.x, e.z - a.z); if (l < 0.05) continue;
    const nx = -(e.z - a.z) / l, nz = (e.x - a.x) / l;
    const P = openParts(cov, a.x, a.z, e.x, e.z, nx, nz, y, y + 1) || [[0, 1]];
    for (const p of P) {
      const X = (t) => a.x + (e.x - a.x) * t, Z = (t) => a.z + (e.z - a.z) * t;
      const Q = openParts(up, X(p[0]), Z(p[0]), X(p[1]), Z(p[1]), -nx * 3, -nz * 3, y, y + 1) || [[0, 1]];
      for (const q of Q) { const t0 = p[0] + (p[1] - p[0]) * q[0], t1 = p[0] + (p[1] - p[0]) * q[1]; if ((t1 - t0) * l > 0.12) out.push([X(t0), Z(t0), X(t1), Z(t1), nx, nz]); }
    }
  }
  return out;
}
const NONE = {};
const HEDGE = [['bush', 'box'], ['azalea', 'azPink'], ['holly', 'laurel'], ['azalea', 'azWhite'], ['grass', 'grass']];
export function formRoofs(ctx, b, rng, dense = 1, color = null) {
  const mb = ctx.mb, own = b.shells.filter((s) => !s.annex && !s.pitched && !s.skirt), frng = new RNG(b.seed ^ 0x70f5), sp = frng.pick(HEDGE);
  // (roof edges in the colour of the walls, or bare concrete on a building nobody paints)
  const f0 = (b.shells.find((s) => !s.annex) || b.shells[0]), t0 = (f0.f[b.front] && f0.f[b.front].t) || f0.tint, bare = (b.clean ?? 0) < 0.25 && frng.chance(0.5);
  const col = color || (bare ? '#c8c4bc' : t0 && t0 !== '#ffffff' ? shade(t0, 0.96) : '#d3cfc5');
  const y1 = Math.max(...own.map((s) => s.y1), 0);
  for (const s of own) {
    if (s.sec && s.sec[s.sec.length - 1].dy) continue;
    let st = s.rail ?? (s.y1 > 7.5 && s.role !== 'shaft' && s.role !== 'crown' ? 'wall' : 'none');
    if (b.crownShell === s && st === 'none') st = 'wall';
    s.hasParapet = st !== 'none' || !!s.role;
    if (st !== 'none') {
      mb.reset();
      const E = openEdges(b, s), low = s.y1 < y1 - 0.5;
      for (const [ax, az, bx, bz, nx, nz] of E) {
        const len = Math.hypot(bx - ax, bz - az), i = low && st !== 'wall' && st !== 'green' ? 0.1 : 0, s0 = st === 'green' ? 'green' : st;
        railing(mb, ax - nx * i, az - nz * i, bx - nx * i, bz - nz * i, s.y1, s0, col, bare ? { L: L.CONCRETE } : NONE);
        if (st === 'green' && ctx.plants !== false) for (let t = 0.35; t < len - 0.2; t += frng.range(0.45, 0.8)) put(ctx, sp[0], ax + ((bx - ax) * t) / len - nx * 0.25, s.y1 + 0.5, az + ((bz - az) * t) / len - nz * 0.25, 0.42, frng.range(0.4, 0.75), sp[1], frng);
      }
    }
    // clutter on the roofs one looks down on: the top ones, and wide lower ones a little
    const R = roofPlate(s), a = (R.x1 - R.x0) * (R.z1 - R.z0);
    if (s.role === 'shaft' || s.role === 'crown' || R.tilted || b.roofLift && s.y1 > y1 - 0.1 || s === b.crownShell || a < 16) continue;
    if (s.y1 > y1 - b.fh * 2.5) rooftopNear(ctx, b, R, rng, dense); else if (a > 60) rooftopNear(ctx, b, R, frng, dense * 0.35);
  }
  // panels between the flats on a balcony, washing, plants and outdoor units
  const F = b.F0; let i = 0;
  for (const p of b.parts || []) {
    if (p.k !== 'deck') continue;
    const bw = (p.x1 - p.x0) / p.m, y = p.y + 0.03;
    for (let k = 1; k < p.m; k++) F.use(mb).mat(L.PAINT).hex('#dcdad2').box(p.x0 + k * bw - 0.02, y, p.z0 + 0.02, p.x0 + k * bw + 0.02, y + 1.85, p.z1 - 0.16);
    for (let k = 0; k < p.m; k++) {
      const x = p.x0 + k * bw; i++;
      if (bw > 2 && frng.chance(0.5)) acUnit2(mb, F.wx(x + 0.6, p.z0 + 0.06), y + 0.04, F.wz(x + 0.6, p.z0 + 0.06), F.yaw, 0.92);
      if (bw > 2.2 && p.y > 3 && frng.chance(0.3)) washing(mb, F, x + 1.25, x + bw - 0.35, y + 1.95, (p.z0 + p.z1) / 2, frng, p.y + b.fh - 0.2);
      if (frng.chance(0.3)) { mb.reset(); potPlant(mb, frng, F.wx(x + bw - 0.35, p.z1 - 0.35), y, F.wz(x + bw - 0.35, p.z1 - 0.35), frng.range(1.2, 2.1)); }
    }
  }
  void i;
  mb.reset();
}
// a pole of washing under the balcony above
function washing(mb, F, x0, x1, y, z, rng, top) {
  if (x1 - x0 < 0.8) return;
  F.use(mb).mat(L.METAL).hex('#b0b4b6').box(x0, y - 0.012, z - 0.012, x1, y + 0.012, z + 0.012, { sides: 5 });
  for (const x of [x0 + 0.05, x1 - 0.05]) mb.box(x - 0.01, y, z - 0.01, x + 0.01, top, z + 0.01, { top: false });
  let k = 0;
  for (let x = x0 + 0.15; x < x1 - 0.45; x += rng.range(0.4, 0.75)) { const w = rng.range(0.25, 0.5), h = rng.range(0.4, 0.8), zz = z + (k++ % 2) * 0.022; mb.mat(L.WHITE, 0, F_SWAY).hex(rng.pick(['#ffffff', '#e8e0d0', '#7a9ac8', '#c86a62', '#e6cf86', '#5a5a5a', '#9ab89a', '#e4b8c0'])).box(x, y - h, zz - 0.008, x + w, y - 0.015, zz + 0.008); }
}

// ---------------------------------------------------------------- walls to hang things on
const local = (F, s) => { const a = F.local(s.x0, s.z0), c = F.local(s.x1, s.z1); return { x0: Math.min(a[0], c[0]), x1: Math.max(a[0], c[0]), z0: Math.min(a[1], c[1]), z1: Math.max(a[1], c[1]) }; };
// the corner radii at the left and right end of the side of a part that F looks at
function ends(F, s, y) {
  const q = secAt(s, y), R = q.rx, Z = q.rz, D = Math.round(Math.sin(F.yaw)) ? Z : R;
  const at = (lx, lz) => { const wx = lx * F.c + lz * F.s, wz = -lx * F.s + lz * F.c; return wx < 0 ? (wz < 0 ? 0 : 1) : wz > 0 ? 2 : 3; };
  return [D[at(-1, 1)], D[at(1, 1)]];
}
// The frontmost wall of a building toward F over x0..x1 and y0..y1, if one flat wall covers all of
// it: how far it stands from F's plane; null: there is none.
export function wallAt(b, F, x0, x1, y0, y1) {
  let z = null;
  const step = Math.max(0.6, (y1 - y0) / Math.max(1, Math.ceil((y1 - y0) / 1.5)));
  for (let y = y0; y <= y1 + 1e-6; y += step) {
    let best = null, bs = null;
    for (const s of b.shells) {
      if (s.annex || y < s.y0 + 1e-3 || y > s.y1 - 1e-3) continue;
      const q = local(F, s); if (q.x1 < x0 + 0.02 || q.x0 > x1 - 0.02) continue;
      if (best === null || q.z1 > best.z1) { best = q; bs = s; }
    }
    if (!bs || bs.sec) return null;
    const [l, r] = ends(F, bs, y);
    if (x0 < best.x0 + l - 0.01 || x1 > best.x1 - r + 0.01) return null;
    if (z === null) z = best.z1; else if (Math.abs(z - best.z1) > 0.02) return null;
  }
  return z;
}
const moved = (F, z) => (Math.abs(z) < 0.015 ? F : Object.assign(new Frame(F.wx(0, z), F.wz(0, z), F.yaw, F.oy), { W: F.W, D: F.D + z }));

// Signs and screens planned for the plain box: moved onto the walls of the shape, shortened, or
// taken down where there is none.
export function refitSigns(b) {
  const F0 = b.F, S = [], X = [], used = new Set(), lead = (s, c) => { used.add(c); X.push(Object.assign(c, s)); };
  if (!F0) return;
  const fh = b.fh || 3.3, gh = b.gh0 || fh;
  for (const s of b.farSigns) {
    const F = s.F || F0, G = (z) => { const g = moved(F, z); if (g !== F || s.F) s.F = g; return g; };
    if (s.kind === 'hsign') {
      if (b.loggia && F.yaw === F0.yaw && s.y0 > gh - 0.5) { const k = Math.max(1, Math.round((s.y0 - gh) / fh) + 1); if (k >= b.floors) continue; s.y0 = gh + (k - 1) * fh + 0.08; s.hgt = Math.min(s.hgt, 0.95); s.z = 0.06; S.push(s); continue; }
      let ok = false;
      for (const [w, x] of [[s.w, s.x], [s.w * 0.7, s.x], [s.w * 0.6, F.W * 0.33], [s.w * 0.6, F.W * 0.67]]) { if (w < 1.6) continue; const z = wallAt(b, F, x - w / 2 - 0.1, x + w / 2 + 0.1, s.y0 - 0.1, s.y0 + s.hgt + 0.1); if (z !== null) { s.w = w; s.x = x; G(z); ok = true; break; } }
      if (ok) S.push(s);
    } else if (s.kind === 'vsign') {
      const scr = s.led ? b.screens.find((c) => c.blade && c.F === F && c.x === s.x) : null; let ok = false;
      for (let y1 = s.y1; y1 - s.y0 > 2.6 && !ok; y1 -= fh / 2) for (const x of [s.x, F.W - s.x]) {
        const lg = b.loggia && F.yaw === F0.yaw, z = lg ? (y1 < (b.floors - 1) * fh + gh ? 0 : null) : wallAt(b, F, x - 0.13, x + 0.13, s.y0 - 0.2, y1 + 0.2);
        if (z === null) continue;
        s.x = x; s.y1 = y1; const g = G(z); ok = true;
        if (scr) lead({ F: g, x, h: y1 - s.y0 }, scr);
        break;
      }
      if (ok) S.push(s); else if (scr) used.add(scr);
    } else if (s.kind === 'roof') {
      const scr = s.led ? b.screens.find((c) => c.kind === 'video' && c.F === F && c.x === s.x) : null; if (scr) used.add(scr);
      const T = b.shells.filter((t) => !t.annex && !t.pitched && !t.role && !(t.sec && t.sec[t.sec.length - 1].dy) && !b.roofLift).sort((p, q) => q.y1 - p.y1)[0];
      if (!T || (b.crownShell && b.crownShell === T) || b.parts.some((p) => p.k === 'board')) continue;
      const g = Frame.forRect(roofPlate(T), b.front), w = Math.min(s.w, g.W - 1);
      if (w < 4 || g.D < 4.6) continue;
      Object.assign(s, { F: g, x: g.W / 2, y0: T.y1 + 1.2, w, hgt: w * 0.5 }); S.push(s);
      if (scr) X.push(Object.assign(scr, { F: g, x: s.x, y0: s.y0, w, h: s.hgt }));
    } else S.push(s);
  }
  b.farSigns = S;
  for (const c of b.screens) {
    if (used.has(c)) continue;
    if (c.blade) continue;                                  // (its sign is gone)
    const F = c.F; let ok = false;
    for (const [w, h, y0] of [[c.w, c.h, c.y0], [c.w * 0.75, c.kind === 'video' || !c.kind ? c.h * 0.75 : c.h, c.y0], [c.w, c.h * 0.6, c.y0], [c.w * 0.6, c.kind === 'video' || !c.kind ? c.h * 0.6 : c.h * 0.45, Math.max(4.8, c.y0 * 0.6)]]) {
      if (c.kind === 'small' && w !== c.w) break;
      let z = wallAt(b, F, c.x - w / 2 - 0.05, c.x + w / 2 + 0.05, y0 - 0.05, y0 + h + 0.05);
      if (b.loggia && F.yaw === F0.yaw && y0 > gh) z = null;
      if (z === null) continue;
      Object.assign(c, { w, h, y0, F: moved(F, z) }); ok = true; break;
    }
    if (ok) X.push(c);
  }
  b.screens = X;
}
// what stands on the ground or hangs low and is not one of the shells (for the colliders)
export const partCols = (b) => (b.parts || []).filter((p) => p.k === 'box' && p.post).map((p) => ({ ...b.F0.rect(p.x0, p.z0, p.x1, p.z1), y0: p.y0, y1: p.y1 }));
export { shaped, claim, lin, isClear, F_ALWAYS };
