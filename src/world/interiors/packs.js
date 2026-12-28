// Packaged goods: the shapes the prints of gfx/prints.js are wrapped round. A can has a rim and a
// tab, a bag its crimped ends, a box a front, sides and a lid, a bottle a paper label or a sleeve.
// They stand a little turned and not quite in line, as goods do that people have taken from.
//
// ib needs only m(layer, glow, flags) and mb, so the vending machines on the street use them too.
// ib.lit: goods in a lit cabinet shine by themselves that much. ib.mb.half: only the front is made.
import { L } from '../../gfx/textures.js';
import { PRINT, cell } from '../../gfx/prints.js';
import { F_ALWAYS, F_GLASS } from '../../gfx/builder.js';
import { shade } from './furn.js';

const PI = Math.PI;
const M = (ib, layer, col = '#ffffff', gloss = 0) => (ib.lit ? ib.m(layer, ib.lit, F_ALWAYS) : ib.m(layer, 0, gloss ? F_GLASS : 0)).hex(col);
const P = (ib, sheet, col = '#ffffff') => M(ib, L[PRINT[sheet].name], col);
export const tone = (sheet, k) => { const q = PRINT[sheet]; return q.col[((k % q.n) + q.n) % q.n]; };
// a small number that belongs to a spot, so a shelf looks the same each time one comes back
const h01 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };

// the design of a sheet that comes nearest to a colour (one of the three nearest, by salt)
const NEAR = new Map(), rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export function like(sheet, hex, salt = 0) {
  const key = sheet + hex; let q = NEAR.get(key);
  if (!q) { const a = rgb(hex); q = PRINT[sheet].col.map((c, i) => { const b = rgb(c); return [Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), i]; }).sort((x, y) => x[0] - y[0]).slice(0, 3).map((x) => x[1]); NEAR.set(key, q); }
  return q[Math.floor(Math.abs(salt)) % 3];
}
const spot = (x, y) => Math.round(x * 41) + Math.round(y * 23);

export function can(ib, x, y, z, r, h, col, top = '#c8c8c4', o = {}) {
  const mb = ib.mb, k = o.k ?? like('can', col, spot(x, y)), t = (h01(x, y, z) - 0.5) * 0.7;
  P(ib, 'can'); mb.wrap(x, y, z, [[r, h * 0.055, 0], [r, h * 0.9, 1]], ib.lod ? 5 : 7, cell('can', k), { turn: t });
  if (ib.lod) { M(ib, L.METAL, top); mb.lathe(x, y, z, [[r, h * 0.9], [r * 0.86, h * 0.98]], 7); return; }
  M(ib, L.METAL, top, 1); mb.lathe(x, y, z, [[r * 0.8, 0], [r, h * 0.055]], 8, { caps: 0 }); mb.lathe(x, y, z, [[r, h * 0.9], [r * 0.87, h * 0.97], [r * 0.87, h], [r * 0.8, h], [r * 0.8, h * 0.975]], 8, { caps: 0 }); mb.disc(x, y + h * 0.975, z, r * 0.8, 8);
  M(ib, L.METAL, shade(top, 0.7)); const c = Math.cos(t), s = Math.sin(t), a = r * 0.3, b = r * 0.45, yy = y + h * 0.985; mb.quad(x - a * c - b * s, yy, z - a * s + b * c, x + a * c - b * s, yy, z + a * s + b * c, x + a * c + b * s, yy, z + a * s - b * c, x - a * c + b * s, yy, z - a * s - b * c);
}
// o: { sh shoulder height, neck its width, cap, label: a colour (the nearest print) , k: the print,
//      sheet: 'bot' (a sleeve all round) or 'liq' (a paper label on the front), clear: see-through cap ring }
export function bottle(ib, x, y, z, r, h, col, o = {}) {
  const mb = ib.mb, sh = o.sh ?? 0.56, nk = o.neck ?? 0.36, seg = o.seg ?? 9, sheet = o.sheet || (sh > 0.6 || h < 0.17 ? 'care' : 'liq'), t = (h01(x, y, z) - 0.5) * 0.5;
  M(ib, L.WHITE_GLOSS, col, 1); mb.lathe(x, y, z, ib.lod ? [[r, 0], [r, h * sh], [r * nk, h * (sh + 0.2)], [r * nk, h * 0.9]] : [[r * 0.88, 0], [r, h * 0.035], [r, h * sh], [r * 0.86, h * (sh + 0.075)], [r * nk, h * (sh + 0.2)], [r * nk, h * 0.92]], ib.lod ? 7 : seg, { caps: 0 });
  M(ib, L.PAINT, o.cap || '#2a2a2c'); mb.lathe(x, y, z, ib.lod ? [[r * nk * 1.22, h * 0.89], [r * nk * 1.2, h]] : [[r * nk * 1.22, h * 0.89], [r * nk * 1.22, h * 0.985], [r * nk * 1.05, h]], ib.lod ? 6 : 7);
  if (!o.label && o.k === undefined) return;
  const k = o.k ?? like(sheet, o.label, spot(x, y)), wide = sheet === 'bot'; P(ib, sheet);
  if (wide) mb.wrap(x, y, z, [[r * 1.012, h * 0.13], [r * 1.012, h * (sh - 0.03)]], ib.lod ? 5 : 7, cell(sheet, k), { turn: t });
  else { const lh = Math.min(h * (sh - 0.16), r * 2.6); mb.wrap(x, y, z, [[r * 1.012, h * 0.09], [r * 1.012, h * 0.09 + lh]], 5, cell(sheet, k), { arc: Math.min(2.7, (lh / r) * PRINT[sheet].ar), turn: t * 0.5 }); }
}
// a box standing at (x, y), its middle at z. Print: o.k of sheet o.sheet; without one, plain cardboard
export function carton(ib, x, y, z, w, h, d, col, col2, o = {}) {
  const mb = ib.mb, plain = !o.sheet && !col2 && o.k === undefined, sheet = o.sheet || (w > h * 1.15 ? 'wide' : 'box'), k = plain ? 0 : o.k ?? like(sheet, col, spot(x, y)), body = plain ? col : tone(sheet, k), j = h01(x, y, z);
  const a = o.turn ?? (j - 0.5) * 0.07, c = Math.cos(a), s = Math.sin(a), hw = w / 2, hd = d / 2, X = (px, pz) => x + px * c + pz * s, Z = (px, pz) => z - px * s + pz * c;
  const side = (x0, z0, x1, z1, uv) => mb.quad(X(x0, z0), y, Z(x0, z0), X(x1, z1), y, Z(x1, z1), X(x1, z1), y + h, Z(x1, z1), X(x0, z0), y + h, Z(x0, z0), ...(uv || [0, 0, 1, 1]));
  if (plain) M(ib, L.PAINT, body); else P(ib, sheet); const uv = plain ? null : cell(sheet, k); side(-hw, hd, hw, hd, uv);
  M(ib, L.PAINT, shade(body, 0.9)); side(hw, hd, hw, -hd); side(-hw, -hd, -hw, hd); mb.quad(X(-hw, hd), y + h, Z(-hw, hd), X(hw, hd), y + h, Z(hw, hd), X(hw, -hd), y + h, Z(hw, -hd), X(-hw, -hd), y + h, Z(-hw, -hd));
  if (!mb.half) side(hw, -hd, -hw, -hd);
  // the lid's flap: a thin dark line under the top edge
  if (h > 0.1) { M(ib, L.PAINT, shade(body, 0.62)); const e = hd + 0.0012, y1 = y + h - 0.004; mb.quad(X(-hw, e), y1 - 0.0016, Z(-hw, e), X(hw, e), y1 - 0.0016, Z(hw, e), X(hw, e), y1, Z(hw, e), X(-hw, e), y1, Z(-hw, e)); }
}
// a pillow bag: flat crimped ends, a full belly with a few dents
const BAG_V = [0, 0.055, 0.2, 0.5, 0.8, 0.945, 1];
export function pouch(ib, x, y, z, w, h, col, col2, o = {}) {
  const mb = ib.mb, k = o.k ?? like('bag', col, spot(x, y)), [u0, v0, u1, v1] = cell('bag', k), n = 5, m = n + 1, j = h01(x, y, z), lean = (j - 0.35) * 0.05, D = w * (o.fat ?? 0.2);
  P(ib, 'bag');
  for (const side of mb.half ? [1] : [1, -1]) {
    mb.grow(BAG_V.length * m, (BAG_V.length - 1) * n * 6); const base = mb.n;
    const at = (i, q) => { const v = BAG_V[i], u = q / n * 2 - 1, belly = Math.sin(Math.min(1, Math.max(0, v)) * PI) ** 0.55, ww = w * (1 - 0.06 * belly), e = 1 - u * u, crease = (h01(i * 3 + j * 9, q * 5, side) - 0.5) * 0.11 * e; return [u * ww / 2, v * h * (1 - 0.02 * belly), D * belly * Math.sqrt(Math.max(0, e)) * (1 + crease) + 0.002]; };
    for (let i = 0; i < BAG_V.length; i++) for (let q = 0; q <= n; q++) {
      const p = at(i, q), a = at(Math.max(0, i - 1), q), b = at(Math.min(BAG_V.length - 1, i + 1), q), c = at(i, Math.max(0, q - 1)), d = at(i, Math.min(n, q + 1));
      const ax = d[0] - c[0], ay = d[1] - c[1], az = d[2] - c[2], bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2]; let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      mb.vert(x + p[0] * side, y + p[1], z + p[2] * side - (p[1] - h / 2) * lean, nx * side, ny, nz * side, u0 + (u1 - u0) * (q / n), v0 + (v1 - v0) * BAG_V[i]);
    }
    for (let i = 0; i < BAG_V.length - 1; i++) for (let q = 0; q < n; q++) { const p = base + i * m + q; mb.tri(p, p + 1, p + m); mb.tri(p + 1, p + m + 1, p + m); }
  }
}
export function jar(ib, x, y, z, r, h, col, lid, o = {}) {
  const mb = ib.mb;
  M(ib, L.WHITE_GLOSS, col, 1); mb.lathe(x, y, z, [[r * 0.9, 0], [r, h * 0.08], [r, h * 0.7], [r * 0.84, h * 0.8]], 9, { caps: 0 });
  M(ib, L.PAINT, lid); mb.lathe(x, y, z, [[r * 0.88, h * 0.78], [r * 0.9, h * 0.8], [r * 0.9, h * 0.96], [r * 0.84, h]], 9);
  if (h > 0.05 && o.label !== false) { const sheet = o.sheet || 'care', k = o.k ?? like(sheet, col, spot(x, y)); P(ib, sheet); mb.wrap(x, y, z, [[r * 1.014, h * 0.13], [r * 1.014, h * 0.64]], 4, cell(sheet, k), { arc: Math.min(2.5, h * 0.51 / r * PRINT[sheet].ar), turn: (h01(x, y, z) - 0.5) * 0.3 }); }
}
// a tapered paper or plastic cup with its lid: instant noodles, yoghurt, pudding
export function tub(ib, x, y, z, r, h, k, lid = '#f4f2ec') {
  const mb = ib.mb; P(ib, 'fresh'); mb.wrap(x, y, z, [[r * 0.78, 0, 0], [r, h * 0.94, 1]], 8, cell('fresh', k), { turn: (h01(x, y, z) - 0.5) * 0.4 });
  M(ib, L.PAINT, lid); mb.lathe(x, y, z, [[r * 1.05, h * 0.93], [r * 1.05, h * 0.98], [r * 0.98, h]], 9);
}
// a rice triangle standing on its side of seaweed, in its film
export function onigiri(ib, x, y, z, s, k) {
  const mb = ib.mb, Q = [[-0.5, 0.05], [-0.44, 0], [0.44, 0], [0.5, 0.05], [0.09, 0.86], [-0.09, 0.86]], d = s * 0.2, [u0, v0, u1, v1] = cell('fresh', k), t = (h01(x, y, z) - 0.5) * 0.16;
  P(ib, 'fresh'); mb.grow(6, 12); const b = mb.n; for (const [a, e] of Q) mb.vert(x + a * s, y + e * s, z + d - a * s * t, t, 0.05, 1, u0 + (u1 - u0) * (a + 0.5), v0 + (v1 - v0) * e / 0.86); for (let i = 1; i < 5; i++) mb.tri(b, b + i, b + i + 1);
  for (let i = 0; i < 6; i++) { if (i === 1) continue; const p = Q[i], q = Q[(i + 1) % 6]; M(ib, L.PAINT, i === 4 || i === 3 || i === 5 ? '#f2f0e8' : '#1c241e'); mb.quad(x + q[0] * s, y + q[1] * s, z - d, x + p[0] * s, y + p[1] * s, z - d, x + p[0] * s, y + p[1] * s, z + d - p[0] * s * t, x + q[0] * s, y + q[1] * s, z + d - q[0] * s * t); }
}
// a sandwich wedge: the cut side to the front, bread above it
export function sandwich(ib, x, y, z, w, h, k) {
  const mb = ib.mb, [u0, v0, u1, v1] = cell('fresh', k), hw = w / 2, d = w * 0.7; P(ib, 'fresh'); mb.quad(x - hw, y, z, x + hw, y, z, x + hw, y + h, z - 0.004, x - hw, y + h, z - 0.004, u0, v0, u1, v1);
  M(ib, L.PAINT, '#e8d4b0'); mb.quad(x - hw, y + h, z - 0.004, x + hw, y + h, z - 0.004, x + 0.004, y + h, z - d, x - 0.004, y + h, z - d); mb.quad(x + hw, y, z, x, y, z - d, x, y + h, z - d, x + hw, y + h, z - 0.004); mb.quad(x, y, z - d, x - hw, y, z, x - hw, y + h, z - 0.004, x, y + h, z - d);
  M(ib, L.PAINT, '#f4f2ec'); mb.quad(x - hw * 0.5, y + h * 0.58, z + 0.0014, x + hw * 0.5, y + h * 0.58, z + 0.0014, x + hw * 0.5, y + h * 0.84, z + 0.0014, x - hw * 0.5, y + h * 0.84, z + 0.0014); M(ib, L.PAINT, ['#d8301c', '#2f8a4a', '#e8a01c'][k % 3]); mb.quad(x - hw * 0.5, y + h * 0.58, z + 0.0022, x + hw * 0.5, y + h * 0.58, z + 0.0022, x + hw * 0.5, y + h * 0.66, z + 0.0022, x - hw * 0.5, y + h * 0.66, z + 0.0022);
}
// a boxed lunch lying tilted toward the front, seen through its clear lid
export function bento(ib, x, y, z, w, d, k, tilt = 0.32) {
  const mb = ib.mb, hw = w / 2, h = 0.035, [u0, v0, u1, v1] = cell('fresh', k), c = Math.cos(tilt), s = Math.sin(tilt), Y = (e, q) => y + e * s + q * c, Z = (e, q) => z - e * c + q * s;
  M(ib, L.PAINT, '#1a1614'); mb.quad(x - hw, Y(0, 0), Z(0, 0), x + hw, Y(0, 0), Z(0, 0), x + hw, Y(0, h), Z(0, h), x - hw, Y(0, h), Z(0, h)); mb.quad(x + hw, Y(0, 0), Z(0, 0), x + hw, Y(d, 0), Z(d, 0), x + hw, Y(d, h), Z(d, h), x + hw, Y(0, h), Z(0, h)); mb.quad(x - hw, Y(d, 0), Z(d, 0), x - hw, Y(0, 0), Z(0, 0), x - hw, Y(0, h), Z(0, h), x - hw, Y(d, h), Z(d, h));
  P(ib, 'fresh'); mb.quad(x - hw, Y(0, h), Z(0, h), x + hw, Y(0, h), Z(0, h), x + hw, Y(d, h), Z(d, h), x - hw, Y(d, h), Z(d, h), u0, v0, u1, v1);
  M(ib, L.PAINT, '#f8f6ee'); const q = h + 0.0016; mb.quad(x - hw * 0.35, Y(d * 0.06, q), Z(d * 0.06, q), x + hw * 0.35, Y(d * 0.06, q), Z(d * 0.06, q), x + hw * 0.35, Y(d * 0.26, q), Z(d * 0.26, q), x - hw * 0.35, Y(d * 0.26, q), Z(d * 0.26, q));
}
// a carton of milk with its folded gable
export function milk(ib, x, y, z, s, h, k = 12) {
  const mb = ib.mb, hs = s / 2, b = h * 0.8, col = '#f4f6f8', uv = cell('fresh', k); P(ib, 'fresh'); mb.quad(x - hs, y, z + hs, x + hs, y, z + hs, x + hs, y + b, z + hs, x - hs, y + b, z + hs, ...uv); mb.quad(x + hs, y, z + hs, x + hs, y, z - hs, x + hs, y + b, z - hs, x + hs, y + b, z + hs, ...uv); mb.quad(x - hs, y, z - hs, x - hs, y, z + hs, x - hs, y + b, z + hs, x - hs, y + b, z - hs, ...uv);
  M(ib, L.PAINT, col); mb.quad(x - hs, y + b, z + hs, x + hs, y + b, z + hs, x + hs, y + h * 0.95, z, x - hs, y + h * 0.95, z); M(ib, L.PAINT, shade(col, 0.88)); mb.quad(x + hs, y + b, z + hs, x + hs, y + b, z - hs, x + hs, y + h * 0.95, z, x + hs, y + h * 0.95, z); mb.quad(x - hs, y + b, z - hs, x - hs, y + b, z + hs, x - hs, y + h * 0.95, z, x - hs, y + h * 0.95, z); M(ib, L.PAINT, '#2a6ac8'); mb.quad(x - hs, y + h * 0.95, z + 0.001, x + hs, y + h * 0.95, z + 0.001, x + hs, y + h, z + 0.001, x - hs, y + h, z + 0.001);
}
// a book, magazine or record leaning back, its cover to the front
export function cover(ib, x, y, z, w, h, rng, lean = 0.03, d = 0.006, o = {}) {
  const mb = ib.mb, ar = w / h, sheet = o.sheet || (ar > 0.88 ? 'disc' : rng.chance(o.mag ?? 0.45) ? 'mag' : 'book'), k = o.k ?? rng.int(0, PRINT[sheet].n - 1), z1 = z + d, hw = w / 2, uv = cell(sheet, k);
  P(ib, sheet); mb.quad(x - hw, y, z1, x + hw, y, z1, x + hw, y + h, z1 - lean, x - hw, y + h, z1 - lean, ...uv);
  M(ib, L.PAINT, '#ece8dc'); mb.quad(x - hw, y + h, z1 - lean, x + hw, y + h, z1 - lean, x + hw, y + h, z - lean, x - hw, y + h, z - lean); mb.quad(x + hw, y, z1, x + hw, y, z, x + hw, y + h, z - lean, x + hw, y + h, z1 - lean);
  M(ib, L.PAINT, shade(tone(sheet, k), 0.8)); mb.quad(x - hw, y, z, x - hw, y, z1, x - hw, y + h, z1 - lean, x - hw, y + h, z - lean);
}
// books on edge from x0 to x1. o: { run: sets of one series (up to so many volumes), row: which spines
// (0 novels, 1 series, 2 picture books, 3 records), d how deep they are }
export function spines(ib, x0, x1, y, zf, h, rng, o = {}) {
  const mb = ib.mb, row = o.row ?? (o.run ? 1 : -1), d = o.d ?? 0.15; let set = rng.int(0, 63);
  for (let x = x0, i = 0; x < x1 - 0.012 && i < 200; i++) {
    const rw = row < 0 ? rng.pick([0, 0, 0, 2, 1]) : row; if (o.run ? i % (o.run + 2) === 0 : true) set = o.run ? rng.int(0, 2) * 5 + rng.int(0, 1) : rng.int(0, 15);
    const w = Math.min(x1 - x, rw === 1 ? 0.017 : rw === 3 ? 0.0065 : rw === 2 ? rng.range(0.01, 0.02) : rng.range(0.015, 0.034)), run = o.run ? i % (o.run + 2) : 0, hh = h * (o.run ? 0.92 : rng.range(0.78, 1)), z = zf - (o.run ? rng.range(0, 0.004) : rng.range(0, 0.018)), k = rw * 16 + ((set + run) % 16), [u0, v0, u1, v1] = cell('spine', k), tilt = !o.run && rng.chance(0.05) ? hh * 0.12 : 0;
    P(ib, 'spine'); mb.quad(x, y, z, x + w - 0.0008, y, z, x + w - 0.0008 + tilt, y + hh, z, x + tilt, y + hh, z, u0, v0, u1, v1);
    if (hh < h * 0.99) { mb.quad(x + w - 0.0008, y, z, x + w - 0.0008, y, z - d, x + w - 0.0008 + tilt, y + hh, z - d, x + w - 0.0008 + tilt, y + hh, z, u0 + 0.01, v0, u0 + 0.02, v0 + 0.02); mb.quad(x, y, z - d, x, y, z, x + tilt, y + hh, z, x + tilt, y + hh, z - d, u0 + 0.01, v0, u0 + 0.02, v0 + 0.02); }
    M(ib, L.PAINT, '#e4dfd0'); mb.quad(x + tilt, y + hh, z, x + w - 0.0008 + tilt, y + hh, z, x + w - 0.0008 + tilt, y + hh, z - d, x + tilt, y + hh, z - d);
    x += w + tilt * 1.05;
  }
}
// ---------------------------------------------------------------- the shelf itself
// the strip with the price tags along the front edge of a board at height y (its top), z the front
export function tags(ib, x0, x1, y, z, k = 0, h = 0.036, off = 0) {
  const v1 = 1 - k / 8 - 0.004, v0 = 1 - (k + 1) / 8 + 0.004, len = h * 8; M(ib, L.P_TAG); ib.mb.quad(x0, y - h, z - 0.002, x1, y - h, z - 0.002, x1, y, z, x0, y, z, off, v0, off + (x1 - x0) / len, v1);
}
// the wall behind a shelf: dark right under the board above it, light at the foot
export function backing(ib, x0, x1, y0, y1, z, col) { const q = PRINT.shade; M(ib, L.P_TAG, col); ib.mb.quad(x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z, 0.1, q.v0, 0.9, q.v1); }
