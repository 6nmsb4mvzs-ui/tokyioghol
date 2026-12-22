// Building shells with rounded / bevelled corners. Facade textures wrap continuously
// around the corners, and faceSegments() exposes the exact texture mapping so that
// detail geometry (sills, frames, AC units ...) can line up with the painted windows.
import { L, LAYER_META } from '../gfx/textures.js';
import { SHOP_KIND } from '../gfx/shopglass.js';
import { rrOutline } from '../gfx/builder.js';
import { clamp } from '../core/rng.js';

// corner radius range + arc segments per building type
const ROUND = {
  tower: [0.5, 1.2, 4], office: [0.35, 0.9, 4], dept: [0.4, 0.9, 4], commercial: [0.2, 0.5, 2],
  pencil: [0.12, 0.3, 2], hotel: [0.15, 0.35, 2], konbini: [0.25, 0.35, 2], apartment: [0.08, 0.14, 2],
  apaato: [0.05, 0.09, 2], izakaya: [0.05, 0.1, 2], house: [0.05, 0.08, 2], warehouse: [0.03, 0.06, 2],
};

// Decide corner radii for every flat-roofed shell of a building (layout time).
export function assignCorners(b, rng) {
  const spec = ROUND[b.type];
  if (!spec) return;
  const touch = b.lot.touch || {};
  const streetCorner = !b.lot.corner ? -1
    : touch.n && touch.w ? 0 : touch.w && touch.s ? 1 : touch.s && touch.e ? 2 : touch.e && touch.n ? 3 : -1;
  const big = streetCorner >= 0 && (((b.type === 'office' || b.type === 'dept') && rng.chance(0.6)) || (b.type === 'commercial' && rng.chance(0.4)));
  for (const s of b.shells) {
    if (s.pitched) continue;
    const w = s.x1 - s.x0, d = s.z1 - s.z0;
    let r0 = rng.range(spec[0], spec[1]);
    let seg = spec[2];
    if (b.type === 'tower' && s.y0 > 1 && rng.chance(0.45)) { r0 = Math.min(7, Math.min(w, d) * rng.range(0.12, 0.25)); seg = 8; }
    const rc = [r0, r0, r0, r0];
    if (big && s.y0 < 1) { rc[streetCorner] = clamp(Math.min(w, d) * 0.28, 2.2, 6); seg = 8; }
    // corners that touch another part of the same building stay sharp
    const P = [[s.x0, s.z0], [s.x0, s.z1], [s.x1, s.z1], [s.x1, s.z0]];
    for (let k = 0; k < 4; k++) {
      for (const t of b.shells) {
        if (t === s || t.y0 >= s.y1 - 0.01 || t.y1 <= s.y0 + 0.01) continue;
        if (P[k][0] > t.x0 - 0.06 && P[k][0] < t.x1 + 0.06 && P[k][1] > t.z0 - 0.06 && P[k][1] < t.z1 + 0.06) rc[k] = 0;
      }
    }
    const lim = Math.min(w, d) * 0.45;
    for (let k = 0; k < 4; k++) rc[k] = Math.min(rc[k], lim);
    if (rc.every((v) => v < 0.01)) continue;
    s.rc = rc;
    s.seg = seg;
    // round a wide corner the ground floor runs on: glass on one half and a wall of windows on
    // the other would meet in the middle of the curve
    if (s.y0 < 1) for (let k = 0; k < 4; k++) {
      if (rc[k] < ARC) continue;
      const p = s.f['nwse'[k]], q = s.f['nwse'[(k + 1) % 4]];
      if (!p || !q || (p.g >= 0) === (q.g >= 0)) continue;
      const [has, not] = p.g >= 0 ? [p, q] : [q, p];
      not.g = has.g; not.gh = has.gh;
      if (has.gt !== undefined) not.gt = has.gt;
    }
  }
  // keep projecting blade signs off rounded front corners
  const s0 = b.shells[0];
  if (s0 && s0.rc && b.F) {
    const idx = { n: [0, 3], s: [1, 2], e: [2, 3], w: [0, 1] }[b.front];
    const rmax = Math.max(s0.rc[idx[0]], s0.rc[idx[1]]);
    for (const fs of b.farSigns) if (fs.kind === 'vsign') fs.x = clamp(fs.x, rmax + 0.5, (fs.F || b.F).W - rmax - 0.5);
  }
}

// Corners rounder than this are a face of their own, with whole windows round the curve
const ARC = 1.5;

// How tall the ground floor of a shell is where one of its faces has a shop front, a lobby...
// (0: none has). Its other faces have their lowest row of windows as tall as that, so the
// storeys line up all the way round.
export function groundRow(s) {
  let h = 0;
  if (s.y0 < 1) for (const k of ['n', 'w', 's', 'e']) { const f = s.f[k]; if (f && f.g >= 0 && f.gh > h) h = f.gh; }
  return h;
}
// height over the first row of a face at which row v (in repeats of the texture) begins
function rowY(M, v) {
  const t = 1 / M.vs;
  if (!M.tall) return v * t;
  const n = M.meta.floors, r = v * n, fh = t / n;
  return r <= 1 ? r * M.tall : M.tall + (r - 1) * fh;
}
export const rowAt = (s, M, v) => (M.g ? M.gTop : s.y0) + rowY(M, v);

// What the shader has to know to put a room behind the glass of a ground floor (aData.w): how
// many bays the front has and how wide they are, and whether a shop is let behind a lobby's
// glass. Its v runs from a number of its own, so no two places get the same room.
export function shopData(layer, nb, len, s) {
  if (!SHOP_KIND[LAYER_META[layer].name]) return 1;
  return 2 + nb + Math.min(0.49, len / nb / 16) + (s.shops ? 0.5 : 0);
}
export const shopSeed = (fo) => (fo[0] * 7 + fo[1] * 13) % 251;

// Texture mapping of one face (straight part only)
function faceMap(f, len, s) {
  if (!f || len < 0.05) return null;
  const M = { f };
  if (f.g >= 0 && f.gh > 0) {
    const mg = LAYER_META[f.g];
    const nb = Math.max(1, Math.round(len / 4));
    M.g = true;
    M.gTop = Math.min(s.y1, s.y0 + f.gh);
    M.ug1 = nb / (mg.bays || 1);
    M.gw = shopData(f.g, nb, len, s);
  }
  const m = LAYER_META[f.L];
  M.meta = m;
  if (m.bays) {
    const nb = Math.max(1, Math.round(len / f.bay));
    M.bays = true;
    M.nb = nb;
    M.uu1 = nb / m.bays;
    M.shop = SHOP_KIND[m.name] ? shopData(f.L, nb, len, s) : 0;
    M.vs = 1 / (f.fh * m.floors);
    if (!M.g) { const t = groundRow(s); if (Math.abs(t - f.fh) > 0.05 && t > 0) M.tall = t; }
  } else {
    M.t = m.tile || 4;
    M.uu1 = len / M.t;
  }
  M.ugpm = M.g ? M.ug1 / len : 0;
  M.uupm = M.uu1 / len;
  return M;
}

// The four straight faces of a shell in outline order (n, w, s, e), with their texture mapping.
export function faceSegments(s) {
  const [rNW, rSW, rSE, rNE] = s.rc || [0, 0, 0, 0];
  const { x0, z0, x1, z1 } = s;
  const F = [
    { k: 'n', f: s.f.n, ax: x1 - rNE, az: z0, bx: x0 + rNW, bz: z0, nx: 0, nz: -1 },
    { k: 'w', f: s.f.w, ax: x0, az: z0 + rNW, bx: x0, bz: z1 - rSW, nx: -1, nz: 0 },
    { k: 's', f: s.f.s, ax: x0 + rSW, az: z1, bx: x1 - rSE, bz: z1, nx: 0, nz: 1 },
    { k: 'e', f: s.f.e, ax: x1, az: z1 - rSE, bx: x1, bz: z0 + rNE, nx: 1, nz: 0 },
  ];
  for (const q of F) {
    q.len = Math.hypot(q.bx - q.ax, q.bz - q.az);
    q.M = faceMap(q.f, q.len, s);
  }
  return F;
}

function strip(mb, ax, az, bx, bz, nax, naz, nbx, nbz, s, M, occ, ug0, ug1, uu0, uu1, fo = [0, 0]) {
  const f = M.f;
  let y0 = s.y0;
  const y1 = s.y1;
  if (M.g) {
    const v = shopSeed(fo);
    mb.mat(f.g, 0, 0, M.gw).hex(f.gt || '#ffffff');
    mb.wallN(ax, az, bx, bz, y0, M.gTop, nax, naz, nbx, nbz, ug0, v, ug1, v + 1);
    y0 = M.gTop;
    if (y0 >= y1 - 0.01) return;
  }
  if (M.shop) {
    // (a konbini: its whole front is one)
    const v = shopSeed(fo);
    mb.mat(f.L, 0, 0, M.shop).hex(f.t || s.tint || '#ffffff');
    mb.wallN(ax, az, bx, bz, y0, y1, nax, naz, nbx, nbz, uu0, v, uu1, v + (y1 - y0) * M.vs);
    return;
  }
  mb.mat(f.L, 0, 0, occ).hex(f.t || s.tint || '#ffffff');
  const [fu, fv] = fo;
  if (M.bays) {
    let v = fv;
    if (M.tall) {
      const yt = Math.min(y1, y0 + M.tall), dv = (yt - y0) / M.tall / M.meta.floors;
      mb.wallN(ax, az, bx, bz, y0, yt, nax, naz, nbx, nbz, fu + uu0, v, fu + uu1, v + dv);
      v += dv; y0 = yt;
      if (y0 >= y1 - 0.01) return;
    }
    mb.wallN(ax, az, bx, bz, y0, y1, nax, naz, nbx, nbz, fu + uu0, v, fu + uu1, v + (y1 - y0) * M.vs);
  }
  else mb.wallN(ax, az, bx, bz, y0, y1, nax, naz, nbx, nbz, fu + uu0, fv + y0 / M.t, fu + uu1, fv + y1 / M.t);
}

// Draw a shell with rounded corners (walls + flat roof)
export function drawRoundedShell(mb, s, occ, fo = [[0, 0], [0, 0], [0, 0], [0, 0]]) {
  const seg = s.seg || 2;
  const F = faceSegments(s);
  F.forEach((q, k) => { if (q.M) strip(mb, q.ax, q.az, q.bx, q.bz, q.nx, q.nz, q.nx, q.nz, s, q.M, occ, 0, q.M.g ? q.M.ug1 : 0, 0, q.M.uu1, fo[k]); });
  // corners: k=0 NW (n->w), 1 SW (w->s), 2 SE (s->e), 3 NE (e->n)
  const C = [[s.x0, s.z0, 1, 1, -Math.PI / 2], [s.x0, s.z1, 1, -1, -Math.PI], [s.x1, s.z1, -1, -1, -1.5 * Math.PI], [s.x1, s.z0, -1, 1, -2 * Math.PI]];
  for (let k = 0; k < 4; k++) {
    const r = s.rc[k];
    if (!(r > 0.01)) continue;
    const P = F[k], N = F[(k + 1) % 4];
    const MP = P.M || N.M, MN = N.M || P.M;
    if (!MP) continue;
    const [cx, cz, sx, sz, a0] = C[k];
    const ox = cx + sx * r, oz = cz + sz * r;
    const dl = (r * Math.PI / 2) / seg;
    const half = Math.ceil(seg / 2);
    // a wide curve: whole bays of its own (seeded like a fifth to eighth face)
    const wide = r >= ARC && P.M && N.M && P.f.L === N.f.L && P.f.g === N.f.g && P.f.t === N.f.t ? faceMap(P.f, seg * dl, s) : null;
    const fw = wide && [fo[k][0] + 388, fo[k][1]];
    for (let i = 0; i < seg; i++) {
      const ta = a0 - (i / seg) * Math.PI / 2, tb = a0 - ((i + 1) / seg) * Math.PI / 2;
      const ca = Math.cos(ta), sa = Math.sin(ta), cb = Math.cos(tb), sb = Math.sin(tb);
      const ax = ox + ca * r, az = oz + sa * r, bx = ox + cb * r, bz = oz + sb * r;
      if (wide) strip(mb, ax, az, bx, bz, ca, sa, cb, sb, s, wide, occ, i * dl * wide.ugpm, (i + 1) * dl * wide.ugpm, i * dl * wide.uupm, (i + 1) * dl * wide.uupm, fw);
      else if (i < half) {
        const M = MP;
        const ug = M.g ? M.ug1 : 0, uu = M.uu1;
        const d0 = i * dl, d1 = (i + 1) * dl;
        const useP = M === P.M;
        const gb = useP ? ug : 0, ub = useP ? uu : 0;
        strip(mb, ax, az, bx, bz, ca, sa, cb, sb, s, M, occ, gb + d0 * M.ugpm, gb + d1 * M.ugpm, ub + d0 * M.uupm, ub + d1 * M.uupm, fo[useP ? k : (k + 1) % 4]);
      } else {
        const M = MN;
        const rem0 = (seg - i) * dl, rem1 = (seg - i - 1) * dl;
        strip(mb, ax, az, bx, bz, ca, sa, cb, sb, s, M, occ, -rem0 * M.ugpm, -rem1 * M.ugpm, -rem0 * M.uupm, -rem1 * M.uupm, fo[M === N.M ? (k + 1) % 4 : k]);
      }
    }
  }
  mb.mat(s.roof).hex(s.roofT || '#ffffff').outlineCap(rrOutline(s.x0, s.z0, s.x1, s.z1, s.rc, seg), s.y1, 6);
}

// Distant version of a rounded shell: the four straight faces run on to the box corners with
// the same texture mapping (painted windows stay exactly where they were) under a flat roof.
export function drawShellLod(mb, s, occ, fo = [[0, 0], [0, 0], [0, 0], [0, 0]]) {
  const F = faceSegments(s);
  const [rNW, rSW, rSE, rNE] = s.rc;
  const ext = [[rNE, rNW], [rNW, rSW], [rSW, rSE], [rSE, rNE]];
  const C = [[s.x1, s.z0, s.x0, s.z0], [s.x0, s.z0, s.x0, s.z1], [s.x0, s.z1, s.x1, s.z1], [s.x1, s.z1, s.x1, s.z0]];
  F.forEach((q, k) => {
    const M = q.M;
    if (!M) return;
    const [ea, eb] = ext[k], [ax, az, bx, bz] = C[k];
    strip(mb, ax, az, bx, bz, q.nx, q.nz, q.nx, q.nz, s, M, occ,
      M.g ? -ea * M.ugpm : 0, M.g ? M.ug1 + eb * M.ugpm : 0, -ea * M.uupm, M.uu1 + eb * M.uupm, fo[k]);
  });
  mb.mat(s.roof).hex(s.roofT || '#ffffff').flat(s.x0, s.z0, s.x1, s.z1, s.y1, 6);
}

// Windows of a face mapped into world space: calls fn(win, xa, za, xb, zb, y0, y1, floorIndex)
// with the window span along the face (from a to b) and its vertical extent.
export function forEachWindow(s, q, fn, maxY = Infinity) {
  const M = q.M;
  if (!M || !M.bays || !M.meta.wins) return;
  const yS = M.g ? M.gTop : s.y0;
  const tileH = 1 / M.vs;               // metres per texture repeat vertically
  const nV = Math.ceil((Math.min(s.y1, maxY) - yS) / tileH);
  const nU = Math.ceil(M.uu1);
  const dx = (q.bx - q.ax) / q.len, dz = (q.bz - q.az) / q.len;
  const floors = M.meta.floors;
  for (let iv = 0; iv < nV; iv++) {
    for (const w of M.meta.wins) {
      const y0 = yS + rowY(M, iv + w.v0), y1 = yS + rowY(M, iv + w.v1);
      if (y1 > s.y1 - 0.05 || y1 > maxY) continue;
      const fl = iv * floors + Math.floor(w.v0 * floors);
      for (let iu = 0; iu < nU; iu++) {
        const u0 = iu + w.u0, u1 = iu + w.u1;
        if (u1 > M.uu1 + 1e-4) continue;
        const d0 = u0 / M.uupm, d1 = u1 / M.uupm;
        fn(w, q.ax + dx * d0, q.az + dz * d0, q.ax + dx * d1, q.az + dz * d1, y0, y1, fl, iu);
      }
    }
  }
}

// Where along a facade (local x of its left end) a feature `w` wide fits between the ground-floor
// windows, as close as possible to x; x itself when none does.
export function doorSpot(b, s, F, x, w) {
  const q = faceSegments(s).find((f) => f.k === b.front);
  if (!q || !q.M) return x;
  const spans = [];
  forEachWindow(s, q, (win, xa, za, xb, zb, y0) => {
    if (y0 > 2.4) return;
    const a = F.local(xa, za)[0], c = F.local(xb, zb)[0];
    spans.push([Math.min(a, c) - 0.25, Math.max(a, c) + 0.25]);
  }, 3);
  if (!spans.length) return x;
  let best = x, bd = Infinity;
  for (let t = 0.2; t <= F.W - w - 0.2; t += 0.1) {
    if (spans.some(([a, c]) => t + w > a && t < c)) continue;
    const d = Math.abs(t - x);
    if (d < bd) { bd = d; best = t; }
  }
  return best;
}

export { L };
