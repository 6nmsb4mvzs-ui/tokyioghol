// Close-range dressing: the fine detail that only matters within ~120 m of the camera.
// Window sills, frames, grilles and shutters lined up with the painted windows, ledges
// and fins, drainpipes, meters, vents, grime, posters, graffiti, manholes, road wear ...
// Nothing here collides: it is purely visual and streams in its own tier.
import { L, LAYER_META } from '../gfx/textures.js';
import { DEC } from '../gfx/decals.js';
import { F_GROUND, F_ROADCUT, F_FLAP, rrOffset } from '../gfx/builder.js';
import { RNG, clamp, hashF, hashInt, valueNoise } from '../core/rng.js';
import { faceSegments, forEachWindow, rowAt } from './facade.js';
import { DTYPES } from './data.js';
import { Frame, shellsAround } from './kit.js';
import { formRoof, eavesOf } from './formdetail.js';
import { outlineOf } from './section.js';
import { goods as vendGoods, bare as bareIB } from './vending.js';
import { ivyPatch, vines, weed, potPlant, planterBox, card } from './green.js';

const CURB = 0.14;
const OLD = {
  house: 0.75, apaato: 0.9, izakaya: 0.85, machiya: 0.8, pencil: 0.6, commercial: 0.55, warehouse: 0.9,
  apartment: 0.55, konbini: 0.25, hotel: 0.4, office: 0.3, dept: 0.25, tower: 0.12,
};
const SMALL = new Set(['house', 'apaato', 'izakaya', 'machiya', 'pencil', 'commercial', 'warehouse']);
const NO_WIN = new Set([L.F_APT_BALCONY, L.F_APT_CORRIDOR, L.F_WOOD_MACHIYA, L.F_LATTICE]);
const BOX_B = { sides: 14, bottom: true };
const BOX_T = { sides: 14 };
const BAR = { sides: 14, top: false };
const SILL = { sides: 14, bottom: true };
// how green each district is (ivy, weeds, vines, plants)
const GREEN = { residential: 1, oldtown: 1, mixed: 0.75, upscale: 0.55, neon: 0.35, entertainment: 0.3, office: 0.3, towers: 0.15, harbor: 0.45, industrial: 0.5, port: 0.3, seaside: 0.8, alt: 0.6, suburb: 1.1, shotengai: 0.7 };
const NO_IVY = new Set([L.F_APT_BALCONY, L.F_APT_CORRIDOR]);

// ------------------------------------------------------------ decal helpers
function pickDec(rng, kind) { const a = DEC[kind]; return a && a.length ? a[Math.floor(rng.next() * a.length)] : null; }

// ------------------------------------------------------------ free space on a wall
// Parts dressed onto a face keep out of the other shells (this building's and the neighbours'),
// out of what the near detail claimed (awnings, stairs, AC units, signs, block walls...) and out
// of each other. Boxes are in face coordinates: a along the face, y up, n out of it.
function faceBox(q, a0, y0, n0, a1, y1, n1) {
  const xa = q.ax + q.dx * a0 + q.nx * n0, za = q.az + q.dz * a0 + q.nz * n0;
  const xb = q.ax + q.dx * a1 + q.nx * n1, zb = q.az + q.dz * a1 + q.nz * n1;
  return { x0: Math.min(xa, xb), y0, z0: Math.min(za, zb), x1: Math.max(xa, xb), y1, z1: Math.max(za, zb) };
}
// what could be in the way of parts on face q of shell s
function faceObstacles(ctx, s, q) {
  const r = faceBox(q, -1, -1, 0, q.len + 1, 1e4, 1.6);
  const near = (o) => o.x1 > r.x0 && o.x0 < r.x1 && o.z1 > r.z0 && o.z0 < r.z1;
  const out = [];
  for (const o of shellsAround(ctx.b)) if (o.s !== s && near(o)) out.push(o);
  for (const o of ctx.busy) if (near(o)) out.push(o);
  return out;
}
function faceFree(ctx, q, a0, y0, n0, a1, y1, n1, tol = 0.02) {
  const r = faceBox(q, a0, y0, n0, a1, y1, n1);
  for (const o of ctx.obs) if (r.x1 > o.x0 + tol && r.x0 < o.x1 - tol && r.z1 > o.z0 + tol && r.z0 < o.z1 - tol && r.y1 > o.y0 + tol && r.y0 < o.y1 - tol) return false;
  return true;
}
// how much the ground under a strip in front of a face goes up and down (the edge of a pad, a slope)
function unevenAt(mb, q, a0, a1, n1) {
  const f = mb.liftFn; if (!f) return 0; let lo = 1e9, hi = -1e9;
  for (const a of [a0, (a0 + a1) / 2, a1]) for (const n of [0.05, n1 / 2, n1, n1 + 0.06]) { const y = f(q.ax + q.dx * a + q.nx * n, 0, q.az + q.dz * a + q.nz * n); if (y < lo) lo = y; if (y > hi) hi = y; }
  return hi - lo;
}
function faceClaim(ctx, q, a0, y0, n0, a1, y1, n1) {
  const r = faceBox(q, a0, y0, n0, a1, y1, n1);
  ctx.busy.push(r); ctx.obs.push(r);
}

// Boxes (world x/z, pad-space y) no wall decal may touch: the storefront and doors of the
// accessible building being dressed (they open up when it is near).
let NO_DECAL = null;
function decalBlocked(cx, cy, cz, nx, nz, w, h) {
  const rx = Math.abs(nz) * w / 2 + 0.02, rz = Math.abs(nx) * w / 2 + 0.02;
  for (const q of NO_DECAL) {
    if (cx + rx > q.x0 && cx - rx < q.x1 && cz + rz > q.z0 && cz - rz < q.z1 && cy + h / 2 > q.y0 && cy - h / 2 < q.y1) return true;
  }
  return false;
}

// Decal on a wall with outward normal (nx, nz); (cx, cy, cz) is the centre on the wall plane.
function wallDecal(b, e, cx, cy, cz, nx, nz, w, h, k = 1, off = 0.012, flags = 0) {
  if (!e) return;
  if (NO_DECAL && decalBlocked(cx, cy, cz, nx, nz, w, h)) return;
  const rx = nz * w / 2, rz = -nx * w / 2;
  const px = cx + nx * off, pz = cz + nz * off;
  b.mat(0, 0, flags, k);
  b.quad(px - rx, cy - h / 2, pz - rz, px + rx, cy - h / 2, pz + rz, px + rx, cy + h / 2, pz + rz, px - rx, cy + h / 2, pz - rz, e.u0, e.v0, e.u1, e.v1);
}
// Decal lying on the ground, rotated by ang
function groundDecal(b, e, cx, y, cz, w, h, ang, k = 1, flags = 0) {
  if (!e) return;
  const c = Math.cos(ang), s = Math.sin(ang);
  const ax = c * w / 2, az = s * w / 2, bx = s * h / 2, bz = -c * h / 2;
  b.mat(0, 0, flags, k);
  b.quad(cx - ax - bx, y, cz - az - bz, cx + ax - bx, y, cz + az - bz, cx + ax + bx, y, cz + az + bz, cx - ax + bx, y, cz - az + bz, e.u0, e.v0, e.u1, e.v1);
}

// ------------------------------------------------------------ entry point
export function dressChunk(ch, d, city) { const it = dressChunkJob(ch, d, city); while (!it.next().done); }

// the same work as a generator, so the streamer can spread it over frames
export function* dressChunkJob(ch, d, city) {
  const T = city.terrain;
  const lift = (fn, o) => { d.mb.setLift(fn, o); d.gm.setLift(fn, o); d.dm.setLift(fn, o); };
  // buildings on their pads, street dressing on the ground
  for (const lot of ch.lots) if (lot.b) { lift(T.liftLot(lot)); dressBuilding(lot.b, d, city); yield; }
  lift(T.liftG, { tess: true });
  for (const blk of ch.blocks) { dressBlock(blk, d, city); yield; }
  for (const e of ch.edges) { dressRoad(e, d, city, ch); yield; }
  for (const n of ch.nodes) dressNode(n, d, city);
  yield;
  // the spots were recorded on the lifted surfaces already
  lift(null);
  spotArt(ch, d, city);
  yield;
  // what stands in the lit cases of the drinks machines
  if (ch.vends) { const ib = bareIB(d.mb); for (const v of ch.vends) { d.mb.at(v.x, v.y, v.z, v.yaw); for (const [ox, q] of v.m) vendGoods(ib, ox, q); d.mb.reset(); yield; } }
  lift(T.liftG, { top: 8.5 });
  pierArt(ch, d, city);
  lift(null);
}

// ------------------------------------------------------------ street art density
const MASONRY = /CONCRETE|MORTAR|STUCCO|PAINT|HOUSE|BLANK|PLASTER|APT/;

// How much graffiti an area attracts: a district base times a patchy noise field, so whole
// streets stay clean while a few corners nearby are covered. Values above 1 are hotspots.
const TAG_DT = { neon: 0.75, entertainment: 0.85, harbor: 0.95, mixed: 0.5, residential: 0.16, oldtown: 0.12, office: 0.12, upscale: 0.02, towers: 0.05, alt: 1, industrial: 0.8, port: 0.6, seaside: 0.35, suburb: 0.06, shotengai: 0.3 };
function tagHeat(x, z, dt) {
  const base = TAG_DT[dt] ?? 0.3;
  const n = valueNoise(x * 0.011, z * 0.011, 71);
  const t = clamp((n - 0.36) / 0.4, 0, 1);
  return base * t * t * (3 - 2 * t) * 1.5;
}
// Back alleys are another matter: nobody paints over anything there. How full their walls are, by district
const ALLEY_DT = { neon: 1.5, entertainment: 1.6, alt: 1.7, harbor: 1.4, industrial: 1.4, port: 1.2, mixed: 1.1, shotengai: 0.7, oldtown: 0.4, residential: 0.4, office: 0.8, seaside: 0.4, suburb: 0.15, towers: 0.3, upscale: 0.12 };
const alleyWall = (b, q) => { const t = b.lot.touch, e = b.lot.block.edges; return !!(t && t[q.k] && e && e[q.k] && e[q.k].kind === 'alley'); };
const seedAt = (x, y, z) => hashInt(Math.round(x * 10), Math.round(z * 10), Math.round(y * 10));

// Stickers, flyers and tags on the surfaces the near tier registered (poles, cabinets, vending machines)
function spotArt(ch, d, city) {
  if (!ch.spots || !ch.spots.length) return;
  const dm = d.dm;
  for (const p of ch.spots) {
    const rng = new RNG(seedAt(p.x, p.y, p.z));
    const H = tagHeat(p.x, p.z, city.districtAt(p.x, p.z).type);
    const tx = p.nz, tz = -p.nx; // along the surface
    const put = (kind, u, y, w, h, off, tint = '#ffffff') => {
      dm.hex(tint);
      wallDecal(dm, pickDec(rng, kind), p.x + tx * u, y, p.z + tz * u, p.nx, p.nz, w, h, 1, off);
    };
    if (p.kind === 'pole') {
      // flyers and sticker clusters at eye height, a residents' notice now and then
      if (rng.chance(0.15 + 0.5 * H)) put('stickers', 0, p.y + rng.range(-0.4, 0.2), 0.2, 0.24, 0.006);
      if (rng.chance(0.08 + 0.3 * H)) put('flyer', 0, p.y + rng.range(-0.1, 0.3), 0.2, 0.27, 0.01, rng.chance(0.3) ? '#e8e4d8' : '#ffffff');
      if (rng.chance(0.06 + 0.12 * H)) put('poster', 0, p.y + rng.range(-0.3, 0.1), 0.22, 0.31, 0.012);
      continue;
    }
    const hw = p.w / 2, hh = p.h / 2;
    if (p.w < 0.25 || p.h < 0.12) continue;
    // painted-over old tags, sometimes tagged again on top
    if (p.h > 0.5 && rng.chance(H * 0.45)) put('buff', rng.range(-hw * 0.2, hw * 0.2), p.y + rng.range(-hh * 0.2, hh * 0.2), p.w * rng.range(0.6, 0.95), p.h * rng.range(0.4, 0.7), 0.005);
    if (p.h > 0.5 && rng.chance(H * 0.8)) {
      const w = Math.min(p.w * 0.95, rng.range(0.6, 1.1));
      put('tag', rng.range(-hw + w / 2, hw - w / 2), p.y + rng.range(-hh * 0.4, hh * 0.3), w, w * 0.375, 0.008);
    }
    const nS = rng.chance(0.25 + 0.6 * H) ? rng.int(1, H > 0.6 ? 4 : 2) : 0;
    for (let i = 0; i < nS; i++) {
      const w = Math.min(rng.range(0.16, 0.26), p.w * 0.8);
      put('stickers', rng.range(-hw + w / 2, hw - w / 2), p.y + rng.range(-hh * 0.6, hh * 0.6), w, w * 1.2, 0.011 + i * 0.001);
    }
    if (p.h > 0.5 && rng.chance(0.06 + 0.1 * H)) put('flyer', rng.range(-hw * 0.5, hw * 0.5), p.y + rng.range(0, hh * 0.4), 0.2, 0.27, 0.014);
  }
}

// The concrete piers under the elevated railway: buffed patches, tag layers, posters, now and then a mural
function pierArt(ch, d, city) {
  const piers = city.railPiers;
  if (!piers) return;
  const dm = d.dm, gm = d.gm;
  for (const pr of piers) {
    if (pr.x < ch.x0 || pr.x >= ch.x1 || pr.z < ch.z0 || pr.z >= ch.z1) continue;
    const rng = new RNG(seedAt(pr.x, 1, pr.z) ^ 0x51e);
    const H = Math.max(0.35, tagHeat(pr.x, pr.z, city.districtAt(pr.x, pr.z).type) + 0.35);
    const c = Math.cos(pr.yaw), sn = Math.sin(pr.yaw);
    const ax = c, az = -sn, bx = sn, bz = c;
    const faces = [[ax, az, 0.9, 2.4], [-ax, -az, 0.9, 2.4], [bx, bz, 1.2, 1.8], [-bx, -bz, 1.2, 1.8]];
    for (const [nx, nz, o, w] of faces) {
      const cx = pr.x + nx * o, cz = pr.z + nz * o;
      const tx = nz, tz = -nx;
      const put = (b, kind, u, y, ww, hh, off, tint = '#ffffff', k = 1) => { b.hex(tint); wallDecal(b, pickDec(rng, kind), cx + tx * u, y, cz + tz * u, nx, nz, ww, hh, k, off); };
      // water streaks and dirt from the deck above
      put(gm, 'streak', rng.range(-w / 4, w / 4), pr.h - 1.6, w * 0.6, 3.2, 0.006, '#ffffff', 0.45);
      if (w > 2 && rng.chance(0.08 * H)) { put(dm, 'mural', 0, 1.9, w - 0.1, (w - 0.1) * 0.5, 0.008); continue; }
      if (rng.chance(H * 0.7)) put(dm, 'buff', rng.range(-0.2, 0.2), rng.range(1.0, 1.6), w * rng.range(0.6, 0.95), rng.range(0.8, 1.4), 0.006);
      const nT = Math.round(H * rng.range(0.5, 3));
      for (let i = 0; i < nT; i++) {
        const tw = rng.range(0.7, Math.min(1.6, w - 0.2));
        put(dm, 'tag', rng.range(-w / 2 + tw / 2, w / 2 - tw / 2), rng.range(0.7, 2.3), tw, tw * 0.375, 0.009 + i * 0.001);
      }
      if (rng.chance(0.3 * H)) {
        const n = rng.int(1, 4), u0 = rng.range(-w / 2 + 0.4, w / 2 - 0.4 - (n - 1) * 0.48);
        for (let i = 0; i < n; i++) put(dm, 'poster', u0 + i * 0.48, rng.range(1.45, 1.6), 0.46, 0.65, 0.013 + i * 0.001, rng.chance(0.5) ? '#d8d4cc' : '#ffffff');
      }
      if (rng.chance(0.4 * H)) put(dm, 'stickers', rng.range(-w / 3, w / 3), rng.range(1.2, 1.8), 0.24, 0.29, 0.015);
      if (rng.chance(0.5)) put(dm, 'crackweed', rng.range(-w / 4, w / 4), 0.07, Math.min(w, 1.4), 0.5, 0.01);
    }
  }
}

// ============================================================ buildings
function dressBuilding(b, d, city) {
  if (!b.shells.length) return;
  NO_DECAL = null;
  if (b.venues && b.venues.length) {
    // the whole openings (pad-space heights), a little proud of the wall
    NO_DECAL = b.venues.map((v) => { const p = v.plug, P = v.P; return { x0: p.x0 - 0.1, z0: p.z0 - 0.1, x1: p.x1 + 0.1, z1: p.z1 + 0.1, y0: p.y0 - P, y1: p.y1 - P + 0.05 }; });
  }
  try { dressBuildingInner(b, d, city); } finally { NO_DECAL = null; }
}
function dressBuildingInner(b, d, city) {
  const rng = new RNG(b.seed ^ 0x6d2b);
  // (a building that is looked after, see palette.js, collects few stains, rust runs and weeds)
  const old = clamp((OLD[b.type] ?? 0.5) + rng.range(-0.15, 0.15), 0, 1) * (1 - 0.85 * (b.clean ?? 0));
  const small = SMALL.has(b.type);
  const ctx = { b, d, rng, old, small, city, mossy: (b.dt === 'oldtown' || b.dt === 'residential' || b.dt === 'shotengai' || b.dt === 'suburb') && old > 0.5 };
  // the space the near detail claimed, plus what the dressing adds
  ctx.busy = (b.busy || []).slice();
  ctx.obs = [];
  // per-building style choices
  ctx.sillCol = rng.pick(['#d8d4cc', '#c8c4bc', '#b8b4ac', '#e2ded6']);
  ctx.frameCol = rng.pick(['#c0c4c8', '#a8acb0', '#8a8e92', '#d0d0cc', '#5a5650']);
  // windows, shutters and pipes in the colours the building was given
  const look = b.look || {};
  if (look.frame) ctx.frameCol = look.frame;
  if (look.sill) ctx.sillCol = look.sill;
  ctx.shutCol = look.frame === '#eeece6' ? '#e6e4dc' : look.frame === '#33363a' ? '#4a4e54' : look.frame === '#6a5242' ? '#8a7460' : '#b8b8b0';
  ctx.grilles = small && rng.chance(0.55);
  ctx.shutters = (b.type === 'house' || b.type === 'apaato') && rng.chance(0.75);
  ctx.hoods = (b.type === 'house' || b.type === 'apaato' || b.type === 'izakaya') && rng.chance(0.5);
  ctx.louvres = (b.type === 'office' || b.type === 'hotel') && rng.chance(0.35);
  ctx.pipeCol = rng.pick(['#8a8a86', '#c8c4b8', '#5a5048', '#9aa0a0', '#d8d4c8']);
  if ((b.clean ?? 0) > 0.6 && look.frame) ctx.pipeCol = look.frame;
  // greenery has its own random stream so the rest of the dressing stays as it was
  const grng = new RNG(b.seed ^ 0x9ee1);
  ctx.grng = grng;
  ctx.G = GREEN[b.dt] ?? 0.5;
  ctx.overgrown = small && old > 0.6 && grng.chance(0.05 * ctx.G + 0.008);
  if (ctx.overgrown) ctx.mossy = true;
  ctx.heat = tagHeat((b.fp.x0 + b.fp.x1) / 2, (b.fp.z0 + b.fp.z1) / 2, b.dt) * (0.45 + old) * (b.type === 'warehouse' ? 1.4 : 1);
  // shells of neighbouring buildings, to skip walls that face another wall a few cm away
  const fp = b.fp;
  ctx.nbr = [];
  for (const lot of b.lot.block.lots) {
    const o = lot.b;
    if (!o || o === b) continue;
    for (const t of o.shells) if (t.x1 > fp.x0 - 3 && t.x0 < fp.x1 + 3 && t.z1 > fp.z0 - 3 && t.z0 < fp.z1 + 3) ctx.nbr.push(t);
  }
  for (const s of b.shells) {
    // (leaning and turned walls carry nothing)
    if (s.sec) continue;
    const F = faceSegments(s);
    const ground = s.y0 < 0.5;
    for (const t of b.shells) if (t !== s) ctx.nbr.push(t);
    for (const q of F) {
      if (!q.M || q.len < 0.8) continue;
      q.yaw = Math.atan2(q.nx, q.nz);
      q.dx = q.nz; q.dz = -q.nx;
      q.front = q.k === b.front;
      q.hidden = hiddenSpan(ctx, s, q);
      if (q.hidden >= 0.99) continue;
      ctx.obs = faceObstacles(ctx, s, q);
      for (const v of b.venues || []) if (s === v.s) for (const r of v.keep) ctx.obs.push(r);
      if (NO_DECAL && s === b.shells[0]) ctx.obs.push(...NO_DECAL);
      if (b.corr && s === b.corr.s) for (const r of b.corr.keeps) ctx.obs.push(r);
      const meta = q.M.meta;
      if (meta.curtain) curtainFins(ctx, s, q);
      else if (meta.ribbons) ribbonLedges(ctx, s, q);
      else if (meta.wins && !NO_WIN.has(q.f.L)) windows(ctx, s, q);
      if (ground && q.hidden < 0.5) wallUtilities(ctx, s, q);
      grime(ctx, s, q, ground);
      greenery(ctx, s, q, ground);
    }
    ctx.nbr.length -= b.shells.length - 1;
    if (!s.pitched) { if (!s.skirt) shellBands(ctx, s, ground); }
    else gutters(ctx, s);
    if (s.annex && !s.pitched && !s.shed && grng.chance(0.4)) roofGarden(ctx, s);
  }
  if (b.type === 'office' && !b.form && b.shells.length > 1 && grng.chance(0.5 * ctx.G + 0.2)) roofGarden(ctx, b.shells[0], b.shells[1]);
  if (b.type === 'apartment' && b.local) apartmentBalconies(ctx);
}

// --------------------------------------------------- greenery on walls
function greenery(ctx, s, q, ground) {
  const { d, b } = ctx;
  const g = ctx.grng, G = ctx.G;
  const W = { ax: q.ax, az: q.az, dx: q.dx, dz: q.dz, nx: q.nx, nz: q.nz };
  const H = s.y1;
  const meta = q.M.meta;
  const blank = !meta.wins;
  if (ground && q.hidden < 0.6 && !NO_IVY.has(q.f.L)) {
    let chance = ctx.overgrown ? 1 : (blank ? 0.32 : 0.08) * G * (0.4 + ctx.old);
    if (q.front && !ctx.overgrown) chance *= 0.45;
    const patches = ctx.overgrown ? Math.max(1, Math.round(q.len / 4)) : 1;
    for (let k = 0; k < patches; k++) {
      if (!g.chance(chance)) continue;
      const w = ctx.overgrown ? g.range(2.2, 5) : g.range(0.9, Math.min(4.5, q.len));
      const xa = g.range(0, Math.max(0, q.len - w));
      const top = ctx.overgrown ? Math.min(H - 0.1, s.y0 + (H - s.y0) * g.range(0.65, 1)) : Math.min(H - 0.3, s.y0 + g.range(1.6, blank ? 7 : 3));
      ivyPatch(d, g, W, xa, xa + w, s.y0 + 0.05, top, ctx.overgrown ? 2.1 : 1.5);
    }
    // weeds and moss along the foot of the wall
    const nW = Math.round(q.len / 3.5 * G * (0.25 + ctx.old) * (ctx.overgrown ? 3 : 1));
    for (let i = 0; i < nW; i++) {
      const x = g.range(0.2, Math.max(0.3, q.len - 0.2));
      if (q.front && b.lot.touch && b.lot.touch[q.k] && !ctx.overgrown && g.chance(0.6)) continue;
      weed(d, g, W.ax + W.dx * x + W.nx * 0.1, CURB, W.az + W.dz * x + W.nz * 0.1, g.range(0.6, 1.2));
    }
  }
  // vines spilling over the roof edge of small old buildings
  if (!s.pitched && q.hidden < 0.5 && H < 26 && (ctx.overgrown || g.chance(0.1 * G * ctx.old))) {
    const w = g.range(0.8, Math.min(4, q.len));
    const xa = g.range(0, Math.max(0, q.len - w));
    const par = s.hasParapet;
    vines(d, g, W, xa, xa + w, H + (par ? 0.95 : 0.05), g.range(1.0, ctx.overgrown ? 4.5 : 2.6), par ? 0.24 : 0.08);
  }
}

// --------------------------------------------------- eaves gutters + downpipes on pitched roofs
function gutters(ctx, s) {
  const { d, b, grng } = ctx;
  const mb = d.mb;
  const ov = s.pitched === 'gableFront' ? 0.6 : 0.5;
  const w = s.x1 - s.x0, dd = s.z1 - s.z0;
  const alongX = s.pitched === 'gableFront' ? (b.front === 'n' || b.front === 's') : w > dd;
  const both = s.pitched === 'hip';
  const yw = s.y1 - 0.05;
  const col = grng.pick(['#8a8a86', '#c8c4b8', '#5a5048', '#3a3a3a', '#a8a090']);
  mb.reset().mat(L.PAINT).hex(col);
  const lines = [];
  if (both || alongX) lines.push({ ax: s.x0 - ov, az: s.z0 - ov + 0.05, bx: s.x1 + ov, bz: s.z0 - ov + 0.05, wall: s.z0, k: 'n' }, { ax: s.x0 - ov, az: s.z1 + ov - 0.05, bx: s.x1 + ov, bz: s.z1 + ov - 0.05, wall: s.z1, k: 's' });
  if (both || !alongX) lines.push({ ax: s.x0 - ov + 0.05, az: s.z0 - ov, bx: s.x0 - ov + 0.05, bz: s.z1 + ov, wall: s.x0, k: 'w' }, { ax: s.x1 + ov - 0.05, az: s.z0 - ov, bx: s.x1 + ov - 0.05, bz: s.z1 + ov, wall: s.x1, k: 'e' });
  if (b.form && !s.annex && formRoof(s)) {
    lines.length = 0;
    for (const { k, out, drop } of eavesOf(b, s)) {
      const e = s.eave ?? 0.45, o = out - 0.03;
      const q = k === 'n' ? { ax: s.x0 - e, az: s.z0 - o, bx: s.x1 + e, bz: s.z0 - o, wall: s.z0 } : k === 's' ? { ax: s.x0 - e, az: s.z1 + o, bx: s.x1 + e, bz: s.z1 + o, wall: s.z1 } : k === 'w' ? { ax: s.x0 - o, az: s.z0 - e, bx: s.x0 - o, bz: s.z1 + e, wall: s.x0 } : { ax: s.x1 + o, az: s.z0 - e, bx: s.x1 + o, bz: s.z1 + e, wall: s.x1 };
      lines.push({ ...q, k, y: s.y1 - drop - 0.03 });
    }
  }
  // (a gutter ends at the house next door where the two stand wall to wall)
  const next = shellsAround(b).filter((q) => q.s !== s && q.y0 < yw && q.y1 > yw);
  for (const L0 of lines) {
    const X = L0.ax === L0.bx, lo = X ? 'az' : 'ax', hi = X ? 'bz' : 'bx', c = X ? L0.ax : L0.az, u = X ? 'z' : 'x', v = X ? 'x' : 'z', m = (L0[lo] + L0[hi]) / 2;
    for (const q of next) {
      if (c < q[v + '0'] - 0.06 || c > q[v + '1'] + 0.06 || q[u + '1'] < L0[lo] || q[u + '0'] > L0[hi]) continue;
      if (q[u + '0'] > m) L0[hi] = Math.min(L0[hi], q[u + '0'] - 0.01); else if (q[u + '1'] < m) L0[lo] = Math.max(L0[lo], q[u + '1'] + 0.01); else L0[hi] = L0[lo];
    }
    if (L0[hi] - L0[lo] < 0.5) continue;
    const y = L0.y ?? yw;
    mb.pipe(L0.ax, y, L0.az, L0.bx, y, L0.bz, 0.055, 5, true);
    // downpipe near one end, bending back to the wall
    const t = grng.chance(0.5) ? 0.12 : 0.88;
    const gx = L0.ax + (L0.bx - L0.ax) * t, gz = L0.az + (L0.bz - L0.az) * t;
    const nx = L0.k === 'w' ? -1 : L0.k === 'e' ? 1 : 0, nz = L0.k === 'n' ? -1 : L0.k === 's' ? 1 : 0;
    const wx = nx ? L0.wall + nx * 0.09 : clamp(gx, s.x0 + 0.2, s.x1 - 0.2), wz = nz ? L0.wall + nz * 0.09 : clamp(gz, s.z0 + 0.2, s.z1 - 0.2);
    // (no downpipe inside the house next door, built wall to wall)
    if (s.y0 > 0.5) { mb.pipeLine([[gx, y, gz], [wx, y - 0.45, wz], [wx, s.y0 + 0.5, wz]], 0.04, 5); continue; }
    if (shellsAround(b).some((q) => q.s !== s && q.y0 < 2 && wx > q.x0 - 0.05 && wx < q.x1 + 0.05 && wz > q.z0 - 0.05 && wz < q.z1 + 0.05)) continue;
    mb.pipeLine([[gx, y, gz], [wx, y - 0.45, wz], [wx, CURB + 0.25, wz], [wx + nx * 0.14, CURB + 0.08, wz + nz * 0.14]], 0.04, 5);
  }
  mb.reset();
}

// --------------------------------------------------- roof garden / terrace planters
function roofGarden(ctx, s, upper = null) {
  const { d, grng } = ctx;
  const mb = d.mb;
  const y = s.y1, m = 0.3;
  const free = (x0, z0, x1, z1) => !upper || x1 < upper.x0 - 0.3 || x0 > upper.x1 + 0.3 || z1 < upper.z0 - 0.3 || z0 > upper.z1 + 0.3;
  const edges = [
    [s.x0 + m, s.z0 + m, s.x1 - m, s.z0 + m + 0.6], [s.x0 + m, s.z1 - m - 0.6, s.x1 - m, s.z1 - m],
    [s.x0 + m, s.z0 + m + 0.8, s.x0 + m + 0.6, s.z1 - m - 0.8], [s.x1 - m - 0.6, s.z0 + m + 0.8, s.x1 - m, s.z1 - m - 0.8],
  ];
  for (const [x0, z0, x1, z1] of edges) {
    if (x1 - x0 < 0.5 || z1 - z0 < 0.5 || !grng.chance(upper ? 0.8 : 0.55)) continue;
    // split long edges into a few boxes with gaps
    const lx = x1 - x0 > z1 - z0;
    const len = lx ? x1 - x0 : z1 - z0;
    for (let a = 0; a < len - 0.8; a += grng.range(2.2, 3.6)) {
      const l = Math.min(grng.range(1.2, 2.4), len - a);
      const r = lx ? [x0 + a, z0, x0 + a + l, z1] : [x0, z0 + a, x1, z0 + a + l];
      if (free(...r)) planterBox(mb, grng, r[0], r[1], r[2], r[3], y);
    }
  }
  for (let i = 0; i < grng.int(1, 5); i++) {
    const x = grng.range(s.x0 + 0.6, s.x1 - 0.6), z = grng.range(s.z0 + 0.6, s.z1 - 0.6);
    if (free(x - 0.3, z - 0.3, x + 0.3, z + 0.3)) potPlant(mb, grng, x, y, z, grng.range(1.2, 2));
  }
  mb.reset();
}

// --------------------------------------------------- apartment balconies: plants, futons, blinds, dishes
function apartmentBalconies(ctx) {
  const { b, d } = ctx;
  const g = new RNG(b.seed ^ 0xba1c);
  const mb = d.mb;
  const F = Frame.forRect(b.fp, b.front);
  const W = F.W, D = F.D, fh = b.fh, floors = b.floors;
  const cf = b.corrFront, stair = b.stairW;
  const span = stair && cf ? W - stair : W;
  const units = Math.max(1, Math.round(span / 5.5));
  const uw = span / units;
  const zOut = cf ? -D : 0, sg = cf ? -1 : 1;
  const ox = F.wx(0, zOut), oz = F.wz(0, zOut);
  const Wd = { ax: ox, az: oz, dx: F.c, dz: -F.s, nx: sg * F.s, nz: sg * F.c };
  const P = (x, zl, y) => [F.wx(x, zl), y, F.wz(x, zl)];
  const futons = ['#f4d8e0', '#d8e8f4', '#f4ecd0', '#e0f0d8', '#f0f0f0', '#e8d0f0', '#ffd8b0'];
  for (let f = 1; f < floors; f++) {
    const y = f * fh, top = y + 1.05;
    for (let u = 0; u < units; u++) {
      const ux0 = u * uw + 0.3, ux1 = (u + 1) * uw - 0.3;
      if (ux1 - ux0 < 1) continue;
      // plants spilling over the parapet
      if (g.chance(0.12 + 0.12 * ctx.G)) {
        const a = g.range(ux0, ux1 - 0.8);
        vines(d, g, Wd, a, Math.min(ux1, a + g.range(0.8, 2)), top + 0.05, g.range(0.6, 1.8), 0.04);
      }
      // pots standing on the parapet
      if (g.chance(0.22 + 0.1 * ctx.G)) {
        const n = g.int(1, 4);
        const a = g.range(ux0, Math.max(ux0 + 0.01, ux1 - n * 0.35));
        for (let i = 0; i < n; i++) { const [x, yy, z] = P(a + i * g.range(0.28, 0.4), zOut - sg * 0.06, top); potPlant(mb, g, x, yy, z, g.range(0.7, 1)); }
      }
      // a futon airing over the parapet
      if (g.chance(0.07)) {
        const a = g.range(ux0, Math.max(ux0 + 0.01, ux1 - 1.3)), fw = g.range(0.9, 1.3);
        F.use(mb).mat(L.WHITE).hex(g.pick(futons));
        const zo = zOut + sg * 0.04;
        if (cf) { mb.box(a, top - 0.75, zo - 0.05, a + fw, top + 0.06, zo); mb.box(a, top, zo, a + fw, top + 0.07, zo + 0.2); }
        else { mb.box(a, top - 0.75, zo, a + fw, top + 0.06, zo + 0.05); mb.box(a, top, zo - 0.2, a + fw, top + 0.07, zo); }
        mb.reset();
      }
      // bamboo blind hanging behind the parapet line
      // (these two hang from the balcony above: the top one is open to the sky)
      if (g.chance(0.12) && f < floors - 1) {
        const a = g.range(ux0, Math.max(ux0 + 0.01, ux1 - 1.4)), bw = g.range(1.0, Math.min(2.4, ux1 - a));
        const zl = zOut - sg * 0.25;
        F.use(mb).mat(L.WOOD).hex(g.pick(['#b89a64', '#a8885a', '#c4a874']));
        mb.box(a, y + g.range(1.4, 2.0), Math.min(zl, zl + 0.02 * sg), a + bw, y + fh - 0.2, Math.max(zl, zl + 0.02 * sg));
        mb.reset();
      }
      // striped awning over the balcony opening
      if (g.chance(0.05) && f < floors - 1) {
        const a = ux0, bw = ux1 - ux0;
        const y1 = y + fh - 0.2, y2 = y + fh - 0.72;
        F.use(mb).mat(L.PAINT).hex(g.pick(['#2a7a4a', '#d8642a', '#2a5ab8', '#c83a3a', '#e8e0d0']));
        const za = zOut - sg * 0.1, zb = zOut + sg * 0.55;
        mb.quad(a, y1, za, a + bw, y1, za, a + bw, y2, zb, a, y2, zb);
        mb.quad(a + bw, y1, za, a, y1, za, a, y2, zb, a + bw, y2, zb);
        mb.reset();
      }
      // small satellite dish on a mast, clamped over the parapet (the parapet is 0.12 deep,
      // from zOut inward; a glass one has a rail 3 cm above `top`)
      if (g.chance(0.06)) {
        const x = g.range(ux0 + 0.3, ux1 - 0.3);
        const zi = zOut - sg * 0.15, zo = zOut + sg * 0.05;
        F.use(mb).mat(L.METAL).hex('#6a6a6a');
        mb.box(x - 0.04, top, Math.min(zi, zo), x + 0.04, top + 0.06, Math.max(zi, zo)); // clamp over the top
        mb.box(x - 0.04, top - 0.3, Math.min(zOut, zo), x + 0.04, top + 0.06, Math.max(zOut, zo)); // down the outer face
        mb.box(x - 0.02, top + 0.06, Math.min(zOut, zo - sg * 0.01), x + 0.02, top + 0.34, Math.max(zOut, zo - sg * 0.01)); // mast
        const [px, py, pz] = P(x, zOut + sg * 0.025, top + 0.32);
        mb.reset().mat(L.WHITE).hex('#e8e8e4');
        // (the dish stands upright on the mast and looks out over the parapet)
        mb.at(px, py, pz, Math.atan2(Wd.nx, Wd.nz) - Math.PI / 2 + g.range(-0.5, 0.5)).xcyl(-0.015, 0.035, 0.1, 0, 0.23, 12, true);
        mb.mat(L.METAL).hex('#6a6a6a').beam(0, -0.08, 0, 0.26, 0.04, 0, 0.02, 0.02).box(0.24, 0.03, -0.03, 0.31, 0.09, 0.03); // feed arm
        mb.reset();
      }
    }
  }
}

// Fraction of a face (0..1) that looks straight onto another shell less than ~1.2 m away
function hiddenSpan(ctx, s, q) {
  let hid = 0;
  const N = 5;
  const yl = s.y0 + 1.5;
  for (let i = 0; i < N; i++) {
    const a = (i + 0.5) / N * q.len;
    const px = q.ax + q.dx * a + q.nx * 1.2, pz = q.az + q.dz * a + q.nz * 1.2;
    for (const t of ctx.nbr) {
      if (yl < t.y0 || yl > t.y1) continue;
      if (px > t.x0 && px < t.x1 && pz > t.z0 && pz < t.z1) { hid++; break; }
    }
  }
  return hid / N;
}

function isHidden(ctx, q, a, y) {
  const px = q.ax + q.dx * a + q.nx * 1.2, pz = q.az + q.dz * a + q.nz * 1.2;
  for (const t of ctx.nbr) if (y >= t.y0 && y <= t.y1 && px > t.x0 && px < t.x1 && pz > t.z0 && pz < t.z1) return true;
  return false;
}

// --------------------------------------------------- windows
function windows(ctx, s, q) {
  const { d, rng, b } = ctx;
  const mb = d.mb;
  const kindHome = b.type === 'house' || b.type === 'apaato' || b.type === 'apartment' || b.type === 'izakaya';
  const sillCol = ctx.sillCol, frameCol = ctx.frameCol;
  const maxY = 42;
  let n = 0;
  forEachWindow(s, q, (w, xa, za, xb, zb, y0, y1) => {
    if (n++ > 600) return;
    const x0 = (xa - q.ax) * q.dx + (za - q.az) * q.dz;
    const x1 = (xb - q.ax) * q.dx + (zb - q.az) * q.dz;
    if (q.hidden > 0 && y0 < 12 && isHidden(ctx, q, (x0 + x1) / 2, y0)) return;
    const ww = x1 - x0, hh = y1 - y0;
    if (ww < 0.3 || hh < 0.3) return;
    const h = hashF(Math.round(xa * 10), Math.round(za * 10), Math.round(y0 * 10));
    // sill, frame, shutter box or hood, grille: none of it behind a balcony, canopy, sign...
    const pocket = kindHome && w.kind === 'home' && ctx.shutters && hh > 0.7 && h < 0.5 ? Math.min(0.5, ww * 0.35) : 0;
    if (!faceFree(ctx, q, x0 - 0.15, y0 - 0.12, 0, x1 + 0.15 + pocket, y1 + 0.33, 0.4)) return;
    faceClaim(ctx, q, x0 - 0.12, y0 - 0.1, 0, x1 + 0.12 + pocket, y1 + 0.31, 0.4);
    mb.at(q.ax, 0, q.az, q.yaw);
    // sill: a concrete or metal ledge under the window (top, front, underside)
    if (w.kind === 'office' || w.kind === 'shop' || w.kind === 'karaoke') mb.mat(L.METAL).hex(frameCol).box(x0 - 0.04, y0 - 0.06, 0, x1 + 0.04, y0 - 0.005, 0.07, SILL);
    else mb.mat(L.CONCRETE).hex(sillCol).box(x0 - 0.08, y0 - 0.09, 0, x1 + 0.08, y0 - 0.02, 0.11, SILL);
    // frame reveal: the window sits in a slightly proud frame (front faces + inner reveals only)
    mb.mat(L.METAL).hex(frameCol);
    const f = 0.035;
    mb.quad(x0 - f, y1, f, x1 + f, y1, f, x1 + f, y1 + f, f, x0 - f, y1 + f, f);
    mb.quad(x0, y1, 0, x1, y1, 0, x1, y1, f, x0, y1, f);
    mb.quad(x0 - f, y0 - 0.02, f, x0, y0 - 0.02, f, x0, y1, f, x0 - f, y1, f);
    mb.quad(x0, y0, f, x0, y0, 0, x0, y1, 0, x0, y1, f);
    mb.quad(x1, y0 - 0.02, f, x1 + f, y0 - 0.02, f, x1 + f, y1, f, x1, y1, f);
    mb.quad(x1, y0, 0, x1, y0, f, x1, y1, f, x1, y1, 0);
    mb.quad(x0 - f, y0 - 0.02, 0, x0 - f, y0 - 0.02, f, x0 - f, y1 + f, f, x0 - f, y1 + f, 0);
    mb.quad(x1 + f, y0 - 0.02, f, x1 + f, y0 - 0.02, 0, x1 + f, y1 + f, 0, x1 + f, y1 + f, f);
    mb.quad(x0 - f, y1 + f, f, x1 + f, y1 + f, f, x1 + f, y1 + f, 0, x0 - f, y1 + f, 0);
    const low = y0 < 9;
    if (w.kind === 'home') {
      // shutter box (amado) over the window with a side pocket on houses
      if (ctx.shutters && hh > 0.7) {
        mb.mat(L.METAL).hex(ctx.shutCol).rbox(x0 - 0.06, y1 + 0.04, 0, x1 + 0.06, y1 + 0.3, 0.17, 0.03, 1, 0.02);
        if (h < 0.5) mb.box(x1 + 0.04, y0 - 0.02, 0, x1 + Math.min(0.5, ww * 0.35), y1 + 0.04, 0.12, BOX_T);
        if (h > 0.82) mb.hex('#a8a8a0').box(x0, y0, 0.03, x1, y1, 0.06, BOX_T); // closed shutter
      } else if (ctx.hoods && hh > 0.5) {
        // small slanted sunshade over the window
        mb.mat(L.METAL).hex('#9a9a94');
        mb.quad(x0 - 0.1, y1 + 0.3, 0, x1 + 0.1, y1 + 0.3, 0, x1 + 0.1, y1 + 0.18, 0.38, x0 - 0.1, y1 + 0.18, 0.38);
        mb.quad(x0 - 0.1, y1 + 0.18, 0.38, x1 + 0.1, y1 + 0.18, 0.38, x1 + 0.1, y1 + 0.3, 0, x0 - 0.1, y1 + 0.3, 0);
        mb.box(x0 - 0.1, y1 + 0.13, 0.36, x1 + 0.1, y1 + 0.18, 0.39, BOX_B);
      }
      // security grille on low windows (menkoushi)
      if (ctx.grilles && low && ww < 2.2 && h > 0.3) {
        mb.mat(L.METAL).hex('#d0d0cc');
        const bars = Math.max(3, Math.round(ww / 0.12));
        for (let i = 0; i <= bars; i++) {
          const x = x0 + (ww * i) / bars;
          mb.box(x - 0.012, y0 - 0.02, 0.1, x + 0.012, y1 + 0.02, 0.124, i === 0 || i === bars ? BOX_T : BAR);
        }
        mb.box(x0 - 0.02, y1 - 0.03, 0.04, x1 + 0.02, y1 + 0.02, 0.13, BOX_B);
        mb.box(x0 - 0.02, y0 - 0.03, 0.04, x1 + 0.02, y0 + 0.02, 0.13, BOX_B);
      }
      // AC unit on a bracket under some windows (side and back walls mostly)
      if (kindHome && !q.front && h > 0.86 && y0 > 3 && faceFree(ctx, q, x0 + ww / 2 - 0.42, y0 - 0.85, 0, x0 + ww / 2 + 0.42, y0 - 0.12, 0.38)) {
        const ax = x0 + ww / 2;
        const ay = y0 - 0.75;
        faceClaim(ctx, q, ax - 0.42, ay - 0.1, 0, ax + 0.42, ay + 0.6, 0.38);
        mb.at(q.ax, 0, q.az, q.yaw);
        mb.mat(L.METAL).hex('#6a6e72').box(ax - 0.38, ay - 0.05, 0, ax + 0.38, ay, 0.34, BOX_B);
        acBox(mb, ax, ay, 0.0);
        // rust streak under the bracket
        wallDecal(d.gm, pickDec(rng, 'rust'), q.ax + q.dx * ax, ay - 0.9, q.az + q.dz * ax, q.nx, q.nz, 0.6, 1.8, 0.5 * ctx.old);
      }
      // a few pots on the sill
      if (h > 0.6 && h < 0.6 + 0.05 + 0.08 * ctx.G && y0 < 16) {
        const n = Math.min(3, Math.max(1, Math.floor(ww / 0.35)));
        for (let i = 0; i < n; i++) {
          const lx = n === 1 ? (x0 + x1) / 2 : x0 + 0.15 + i * (ww - 0.3) / (n - 1);
          potPlant(mb, ctx.grng, q.ax + q.dx * lx + q.nx * 0.12, y0 - 0.02, q.az + q.dz * lx + q.nz * 0.12, 0.6);
        }
        mb.at(q.ax, 0, q.az, q.yaw);
      }
      // window box with plants
      if (h > 0.05 && h < 0.1 && low) {
        mb.mat(L.WOOD).hex('#6a4a30').box(x0 + 0.05, y0 - 0.32, 0.1, x1 - 0.05, y0 - 0.1, 0.36, BOX_B);
        mb.reset().mat(L.FOLIAGE, 0, 16).hex(rng.pick(['#4a7a3a', '#5a8a3a', '#3a6a2a']));
        for (let i = 0; i < Math.max(2, Math.round(ww / 0.35)); i++) {
          const lx = x0 + 0.2 + i * 0.35;
          if (lx > x1 - 0.15) break;
          const px = q.ax + q.dx * lx + q.nx * 0.23, pz = q.az + q.dz * lx + q.nz * 0.23;
          mb.blob(px, y0 - 0.02, pz, 0.18, 0.16, 0.14, 5, 3, 0.25, i + 1);
          if (rng.chance(0.4)) mb.hex(rng.pick(['#e8506a', '#f0d040', '#f4f0f0', '#d070c0'])).blob(px + 0.05, y0 + 0.08, pz, 0.06, 0.06, 0.06, 4, 2, 0.2, i);
          mb.hex('#4a7a3a');
        }
      }
    } else if (w.kind === 'office' && ctx.louvres) {
      // horizontal sunshade louvre above office windows
      mb.mat(L.METAL).hex('#c8ccd0').box(x0 - 0.15, y1 + 0.12, 0, x1 + 0.15, y1 + 0.17, 0.55, BOX_B);
    }
    // grime streak under the sill of older buildings
    if (h < ctx.old * 0.35) {
      wallDecal(d.gm, pickDec(rng, 'streak'), q.ax + q.dx * (x0 + ww / 2), y0 - 0.95, q.az + q.dz * (x0 + ww / 2), q.nx, q.nz, ww * 0.9, 1.7, 0.35 + 0.4 * ctx.old);
    }
  }, maxY);
  mb.reset();
}

function acBox(mb, x, y, z) {
  mb.mat(L.WHITE).hex('#e4e2dc').rbox(x - 0.36, y, z + 0.02, x + 0.36, y + 0.55, z + 0.3, 0.04, 1, 0.03);
  mb.mat(L.GRATING).hex('#9a9a96').box(x - 0.3, y + 0.06, z + 0.3, x + 0.06, y + 0.48, z + 0.305, { sides: 4, top: false });
}

// --------------------------------------------------- curtain walls: mullion fins + floor transoms
function curtainFins(ctx, s, q) {
  const { d, b } = ctx;
  const mb = d.mb;
  const M = q.M, cw = M.meta.curtain;
  const yS = M.g ? M.gTop : s.y0;
  const yTop = Math.min(s.y1 - 0.2, 180);
  const nb = Math.round(M.uu1 * cw.bays);
  if (nb < 1) return;
  const bw = q.len / nb;
  const fh = q.f.fh || 3.6;
  mb.at(q.ax, 0, q.az, q.yaw).mat(L.METAL).hex(ctx.frameCol === '#5a5650' ? '#7a8088' : '#aab2ba');
  const deep = b.type === 'tower' ? 0.22 : 0.12;
  for (let i = 1; i < nb; i++) {
    const x = i * bw;
    mb.box(x - 0.04, yS, 0, x + 0.04, yTop, deep, BOX_T);
  }
  // floor transoms as continuous ledges (straight part only, arcs keep the glass smooth)
  for (let y = yS + (M.tall || fh); y < yTop - 0.5; y += fh) mb.box(0, y - 0.06, 0, q.len, y, 0.06, BOX_B);
  mb.reset();
}

// --------------------------------------------------- ribbon windows: continuous sill + sunshade per floor
function ribbonLedges(ctx, s, q) {
  const { d } = ctx;
  const mb = d.mb;
  const M = q.M;
  const yS = M.g ? M.gTop : s.y0;
  const tileH = 1 / M.vs;
  const rib = M.meta.ribbons;
  mb.at(q.ax, 0, q.az, q.yaw).mat(L.CONCRETE).hex('#e8e6e0');
  for (let iv = 0; iv * tileH < s.y1 - yS; iv++) {
    for (const r of rib) {
      const y0 = rowAt(s, M, iv + r.v0), y1 = rowAt(s, M, iv + r.v1);
      if (y1 > s.y1 - 0.1 || y1 > 120) continue;
      mb.box(0, y0 - 0.12, 0, q.len, y0 - 0.02, 0.16, BOX_B);
      mb.box(0, y1 + 0.08, 0, q.len, y1 + 0.14, 0.45, BOX_B);
    }
  }
  mb.reset();
}

// --------------------------------------------------- bands: plinth + cornice following the rounded outline
function shellBands(ctx, s, ground) {
  const { d, b, rng } = ctx;
  const mb = d.mb;
  const rc = s.rc || [0, 0, 0, 0];
  const seg = s.seg || 2;
  const grand = b.type === 'office' || b.type === 'dept' || b.type === 'tower' || b.type === 'hotel';
  if (ground && (grand || b.type === 'commercial' || b.type === 'apartment' || b.type === 'konbini')) {
    mb.reset().mat(grand ? L.STONE_PATH : L.CONCRETE).hex(grand ? '#6a6662' : '#a8a49c');
    ledge(mb, s, rc, seg, 0, grand ? 0.6 : 0.35, grand ? 0.06 : 0.04, false);
  }
  if (!s.hasParapet && b.type !== 'apartment' && b.type !== 'warehouse' && s.y1 - s.y0 > 3) {
    // cornice / coping at the roof edge
    mb.reset().mat(L.CONCRETE).hex(rng.pick(['#d0ccc4', '#bcb8b0', '#e0dcd4']));
    ledge(mb, s, rc, seg, s.y1 - 0.32, s.y1 + 0.02, grand ? 0.14 : 0.08, true);
  }
}

// Ledge around a shell outline: outer walls + top (+ underside when it hangs above eye level)
function ledge(mb, s, rc, seg, y0, y1, out, under) {
  const outer = s.cut ? outlineOf(s, out) : rrOffset(s.x0, s.z0, s.x1, s.z1, rc, seg, out);
  const inner = s.cut ? outlineOf(s, -0.01) : rrOffset(s.x0, s.z0, s.x1, s.z1, rc, seg, -0.01);
  mb.outlineWalls(outer, y0, y1, 2);
  mb.outlineRing(outer, inner, y1, 2);
  if (under) mb.outlineRing(outer, inner, y0, 2, true);
}

// --------------------------------------------------- pipes, meters, vents, AC units
// Blue 住居表示 address plate near the street corner of a building
function addressPlate(ctx, q) {
  const { d, b } = ctx;
  if (!q.front || q.len < 3 || ctx.grng.next() > 0.3) return;
  const x = ctx.grng.chance(0.5) ? 0.35 : q.len - 0.35;
  const mb = d.mb;
  mb.at(q.ax, 0, q.az, q.yaw).mat(L.PAINT).hex('#1d4f9f').box(x - 0.11, 2.1, 0, x + 0.11, 2.55, 0.015, { sides: 4, top: false, bottom: true });
  mb.hex('#f0f0f0').box(x - 0.08, 2.38, 0.015, x + 0.08, 2.43, 0.018, { sides: 4, top: false }).box(x - 0.08, 2.2, 0.015, x + 0.08, 2.3, 0.018, { sides: 4, top: false });
  mb.reset();
  void b;
}

function wallUtilities(ctx, s, q) {
  addressPlate(ctx, q);
  const { d, b, rng, small } = ctx;
  const mb = d.mb;
  const H = s.y1;
  if (H < 3) return;
  const pc = ctx.pipeCol;
  // drainpipe at one or both ends of most faces
  const ends = q.front ? (rng.chance(0.35) ? [q.len - 0.35] : []) : rng.chance(0.6) ? [0.3, q.len - 0.3] : [rng.chance(0.5) ? 0.3 : q.len - 0.3];
  const top = H - 0.15;
  // where something stands close to the wall (a garden wall, a step...) the pipe goes straight
  // into the ground instead of kicking out at the bottom; near a corner it shifts a little
  // along the wall to find room
  const fits = (x) => (faceFree(ctx, q, x - 0.12, 0, 0, x + 0.12, top, 0.36) ? 2 : faceFree(ctx, q, x - 0.12, 0, 0, x + 0.12, top - 0.3, 0.21) && faceFree(ctx, q, x - 0.12, top - 0.3, 0, x + 0.12, top, 0.27) ? 1 : 0);
  for (const x0 of ends) {
    if (x0 < 0.2 || x0 > q.len - 0.2) continue;
    const inw = x0 < q.len / 2 ? 1 : -1;
    let x = x0, k = 0;
    for (const dx of [0, -0.12, 0.15, 0.3, 0.45]) {
      const t = x0 + dx * inw;
      if (t < 0.14 || t > q.len - 0.14 || !(k = fits(t))) continue;
      x = t;
      break;
    }
    if (!k) continue;
    faceClaim(ctx, q, x - 0.12, 0, 0, x + 0.12, top, k === 2 ? 0.36 : 0.27);
    mb.at(q.ax, 0, q.az, q.yaw).mat(L.PAINT).hex(pc);
    // funnel head at the roof edge, offset elbow, straight down, shoe at the bottom
    mb.box(x - 0.11, top - 0.28, 0.02, x + 0.11, top, 0.26, BOX_B);
    if (k === 2) {
      mb.pipe(x, 0.35, 0.14, x, top - 0.28, 0.14, 0.05, 5);
      mb.pipe(x, 0.35, 0.14, x, 0.18, 0.3, 0.05, 5, true);
    } else mb.pipe(x, 0, 0.14, x, top - 0.28, 0.14, 0.05, 5);
    for (let y = 1.6; y < Math.min(top - 0.6, 14); y += 3) mb.hex('#6a6a66').box(x - 0.07, y, 0.02, x + 0.07, y + 0.05, 0.2, BOX_T).hex(pc);
    mb.reset();
    // a stain where the pipe meets the ground
    groundDecal(d.gm, pickDec(rng, 'stain'), q.ax + q.dx * x + q.nx * 0.35, CURB + 0.008, q.az + q.dz * x + q.nz * 0.35, 0.9, 0.9, rng.next() * 6, 0.35);
    // ivy climbing the pipe
    if (ctx.G * (0.3 + ctx.old) > 0.4 && ctx.grng.chance(0.28)) {
      const W = { ax: q.ax, az: q.az, dx: q.dx, dz: q.dz, nx: q.nx, nz: q.nz };
      ivyPatch(d, ctx.grng, W, x - 0.3, x + 0.3, CURB, Math.min(top - 0.3, ctx.grng.range(2, 6.5)), 2.2);
    }
  }
  if (q.front && !small) return;
  // gas + electricity meters near the base of small buildings
  if (small && rng.chance(q.front ? 0.35 : 0.7)) {
    const x = clamp(rng.range(0.8, q.len - 0.8), 0.5, q.len - 0.5);
    const ex = x + 0.65, conduit = ex < q.len - 0.3 && faceFree(ctx, q, ex - 0.15, 0.95, 0, ex + 0.15, H - 0.3, 0.2);
    if (faceFree(ctx, q, x - 0.2, 0, 0, conduit ? ex + 0.15 : x + 0.62, 1.9, 0.24)) {
    faceClaim(ctx, q, x - 0.2, 0, 0, conduit ? ex + 0.15 : x + 0.62, 1.9, 0.24);
    if (conduit) faceClaim(ctx, q, ex - 0.04, 1.85, 0, ex + 0.04, H - 0.3, 0.09);
    mb.at(q.ax, 0, q.az, q.yaw);
    // gas meter: grey box with yellow pipe into the ground
    mb.mat(L.METAL).hex('#b8bcbe').box(x - 0.16, 1.0, 0.02, x + 0.16, 1.38, 0.2, BOX_B);
    mb.mat(L.PAINT).hex('#d8b02a');
    mb.pipe(x - 0.08, 0.02, 0.12, x - 0.08, 1.0, 0.12, 0.022, 5);
    mb.pipe(x + 0.08, 1.38, 0.12, x + 0.08, 1.7, 0.12, 0.022, 5);
    mb.pipe(x + 0.08, 1.7, 0.12, x + 0.6, 1.7, 0.12, 0.022, 5);
    // electricity meter with a conduit running up to the eaves
    if (conduit) {
      mb.mat(L.WHITE).hex('#d8dad6').rbox(ex - 0.13, 1.5, 0.02, ex + 0.13, 1.85, 0.15, 0.04, 1, 0.03);
      mb.mat(L.PAINT).hex('#c8c8c0').pipe(ex, 1.85, 0.06, ex, H - 0.3, 0.06, 0.018, 4);
    }
    mb.reset();
    }
  }
  // kitchen / bath vent hoods, one per floor on side walls
  if (!q.front && (small || b.type === 'apartment') && q.len > 3 && rng.chance(0.6)) {
    const x = clamp(q.len * rng.range(0.3, 0.7), 0.4, q.len - 0.4);
    const fh = q.f.fh || 3;
    mb.at(q.ax, 0, q.az, q.yaw).mat(L.METAL).hex('#c8c8c4');
    for (let y = 2.0; y < Math.min(H - 0.6, 30); y += fh) {
      if (!faceFree(ctx, q, x - 0.16, y - 0.02, 0, x + 0.16, y + 0.24, 0.18)) continue;
      faceClaim(ctx, q, x - 0.16, y - 0.02, 0, x + 0.16, y + 0.24, 0.18);
      mb.box(x - 0.14, y, 0.0, x + 0.14, y + 0.22, 0.16, BOX_B);
      wallDecal(d.gm, pickDec(rng, 'streak'), q.ax + q.dx * x, y - 0.45, q.az + q.dz * x, q.nx, q.nz, 0.35, 0.9, 0.5 * ctx.old + 0.2);
    }
    mb.reset();
  }
  // ground standing AC condensers along side walls
  if (!q.front && small && q.len > 3 && rng.chance(0.45)) {
    const x = clamp(rng.range(1, q.len - 1), 0.5, q.len - 0.5);
    if (faceFree(ctx, q, x - 0.47, 0, 0, x + 0.52, 1.62, 0.48) && unevenAt(mb, q, x - 0.45, x + 0.45, 0.45) < 0.07) {
    faceClaim(ctx, q, x - 0.47, 0, 0, x + 0.52, 1.62, 0.48);
    mb.at(q.ax, 0, q.az, q.yaw);
    mb.mat(L.CONCRETE).hex('#a8a49c').box(x - 0.45, 0, 0.05, x + 0.45, 0.1, 0.45, BOX_T);
    acBox(mb, x, 0.1, 0.06);
    mb.mat(L.PAINT).hex('#e0dccc').box(x + 0.4, 0.3, 0.0, x + 0.5, 1.6, 0.08, BOX_T);
    mb.reset();
    }
  }
  // cable conduit with junction box running up a side
  if (!q.front && rng.chance(0.4) && q.len > 2) {
    const x = clamp(rng.range(0.4, q.len - 0.4), 0.3, q.len - 0.3);
    if (faceFree(ctx, q, x - 0.11, 0, 0, x + 0.11, Math.min(H - 0.4, 9), 0.1)) {
      faceClaim(ctx, q, x - 0.11, 0, 0, x + 0.11, Math.min(H - 0.4, 9), 0.1);
      mb.at(q.ax, 0, q.az, q.yaw).mat(L.METAL).hex('#9a9c9a');
      mb.pipe(x, 0.0, 0.04, x, Math.min(H - 0.4, 9), 0.04, 0.016, 4);
      mb.box(x - 0.1, 2.2, 0.0, x + 0.1, 2.45, 0.08, BOX_B);
      mb.reset();
    }
  }
}

// --------------------------------------------------- weathering decals
function grime(ctx, s, q, ground) {
  const { d, rng, old, b } = ctx;
  const gm = d.gm;
  const H = s.y1, y0 = s.y0;
  const at = (x, y, w, h, kind, k) => wallDecal(gm, pickDec(rng, kind), q.ax + q.dx * x, y, q.az + q.dz * x, q.nx, q.nz, w, h, k);
  // dirt band at the foot of the wall
  if (ground) {
    for (let x = 0; x < q.len - 0.5; x += 4) {
      const w = Math.min(4.2, q.len - x);
      at(x + w / 2, 0.38, w, 0.75, 'base', 0.35 + 0.45 * old);
    }
    if (ctx.mossy && rng.chance(0.6)) {
      const w = rng.range(1.5, 3.5);
      at(rng.range(w / 2, Math.max(w / 2, q.len - w / 2)), 0.3, w, 0.6, 'moss', 0.7);
    }
  }
  // streaks running down from the roof edge
  const nS = Math.floor(q.len / 3 * old * rng.range(0.4, 1));
  for (let i = 0; i < nS; i++) {
    const w = rng.range(0.8, 2.4), h = Math.min(H - y0, rng.range(2.5, 7));
    at(rng.range(w / 2, Math.max(w / 2, q.len - w / 2)), H - h / 2 - 0.05, w, h, 'streak', 0.3 + 0.4 * old);
  }
  // stains and patches
  if (old > 0.4 && rng.chance(old)) {
    const w = rng.range(1, 2.5);
    at(rng.range(w / 2, Math.max(w / 2, q.len - w / 2)), rng.range(y0 + 1, Math.max(y0 + 1.2, Math.min(H - 1, 12))), w, w, 'stain', 0.3);
  }
  // cut-out decals at street level: posters, graffiti, peeling paint, notices
  if (!ground) return;
  const dm = d.dm;
  const street = b.lot.touch && b.lot.touch[q.k];
  if (!q.front && street && old > 0.45 && q.len > 2 && rng.chance(0.55)) {
    // a cluster of posters, slightly overlapping, some torn
    const n = rng.int(1, 4);
    const cx = rng.range(1, Math.max(1.01, q.len - 1 - n * 0.55));
    for (let i = 0; i < n; i++) {
      const x = cx + i * rng.range(0.5, 0.62);
      const e = pickDec(rng, 'poster');
      dm.hex(rng.chance(0.4) ? '#d8d4cc' : '#ffffff');
      const y = rng.range(1.35, 1.6);
      // now and then one has come unstuck at the bottom and flaps in the wind
      if (rng.chance(0.3)) { const yb = y - 0.37; dm.flexFn = (lx, ly) => Math.max(0, 1 - (ly - yb) / 0.5) * 0.8; }
      wallDecal(dm, e, q.ax + q.dx * x, y, q.az + q.dz * x, q.nx, q.nz, 0.52, 0.74, 1, 0.014 + i * 0.002, dm.flexFn ? F_FLAP : 0);
      dm.flexFn = null;
    }
  }
  streetArt(ctx, s, q, street);
  if (old > 0.55 && rng.chance(0.35) && q.len > 1.5) {
    dm.white();
    const w = rng.range(0.5, 1.2);
    const x = rng.range(w, Math.max(w, q.len - w));
    const e = pickDec(rng, rng.chance(0.25) ? 'brick' : rng.chance(0.5) ? 'cpatch' : 'peel'), y = rng.range(0.6, 2.6);
    // (only where a wall is plastered, painted or cast, and not across a shop front)
    if (!q.front && MASONRY.test(q.M.meta.name)) wallDecal(dm, e, q.ax + q.dx * x, y, q.az + q.dz * x, q.nx, q.nz, w, w * 0.8, 1, 0.013);
  }
  if ((b.type === 'apartment' || b.type === 'apaato') && q.front && rng.chance(0.6)) {
    dm.white();
    const x = rng.range(0.6, Math.max(0.7, q.len - 0.6));
    wallDecal(dm, pickDec(rng, 'notice'), q.ax + q.dx * x, 1.5, q.az + q.dz * x, q.nx, q.nz, 0.36, 0.5, 1, 0.015);
  }
}

// Graffiti on walls, its density driven by the area's heat: none at all on most walls,
// layered pieces, tags, painted-over patches and sticker slaps where it is high.
function streetArt(ctx, s, q, street) {
  const { d, b } = ctx;
  const back = alleyWall(b, q), rng = new RNG(b.seed ^ (q.k.charCodeAt(0) * 7717) ^ Math.round(s.x0 * 3 + s.z0 * 5));
  const H = back ? Math.max(ctx.heat, (ALLEY_DT[b.dt] ?? 0.4) * (0.35 + 0.65 * hashF(b.seed, 41)) * (1 - 0.45 * (b.clean ?? 0))) : ctx.heat;
  if (H < 0.03 || q.len < 1.6 || q.hidden > 0.5) return;
  const dm = d.dm;
  const at = (kind, x, y, w, h, off, tint = '#ffffff') => { dm.hex(tint); wallDecal(dm, pickDec(rng, kind), q.ax + q.dx * x, y, q.az + q.dz * x, q.nx, q.nz, w, h, 1, off); };
  const exposed = !q.front || back || b.type === 'warehouse';
  const P = exposed ? H : H * 0.15;
  const blank = !q.M.meta.wins;
  if (back) {
    // years of it, one layer over the other, with what the rain made of it running down
    const g = d.gm, run = Math.max(1, Math.round(q.len / 2.6));
    for (let i = 0; i < run; i++) { const w = rng.range(0.7, 1.6), h = rng.range(1.6, 3.2), x = rng.range(w / 2, Math.max(w / 2 + 0.01, q.len - w / 2)); wallDecal(g, pickDec(rng, rng.chance(0.75) ? 'streak' : 'stain'), q.ax + q.dx * x, Math.min(s.y1 - 0.1, h + 0.2) - h / 2, q.az + q.dz * x, q.nx, q.nz, w, h, rng.range(0.35, 0.6), 0.02); }
    if (H > 0.3 && q.len > 3.4) for (let x = rng.range(0, 1.5); x < q.len - 3; ) {
      const w = Math.min(q.len - x, rng.range(3.4, 6)), h = Math.min(w * 0.5, 2.6, s.y1 - 0.4); if (w < 3) break;
      if (rng.chance(Math.min(0.88, 0.25 + H * 0.5))) at('mural', x + w / 2, 0.15 + h / 2 + rng.range(0, 0.25), w, h, 0.018);
      x += w + rng.range(0.2, 2.4);
    }
  }
  // the same on big blank side walls in the hottest spots
  if (!back && exposed && blank && q.len > 6 && rng.chance(Math.min(0.5, P * 0.18))) {
    const w = Math.min(q.len - 1, rng.range(5, 9));
    at('mural', rng.range(w / 2 + 0.4, q.len - w / 2 - 0.4), 0.3 + w * 0.25 + rng.range(0, 0.6), w, w * 0.5, 0.018);
    return;
  }
  // painted-over rectangles: some bare, some with fresh tags on top
  const nB = rng.chance(P * 0.5) ? rng.int(1, 3) : 0;
  for (let i = 0; i < nB; i++) {
    const w = rng.range(1.0, Math.min(3, q.len - 0.4));
    at('buff', rng.range(w / 2 + 0.2, q.len - w / 2 - 0.2), rng.range(0.9, 1.5), w, w * rng.range(0.4, 0.6), 0.013 + i * 0.0005);
  }
  // big pieces (older graffiti set) and quick tags
  if (rng.chance(P * 0.35) && q.len > 4) {
    const w = rng.range(2.2, Math.min(4.5, q.len - 1));
    at('graffiti', rng.range(w / 2 + 0.3, q.len - w / 2 - 0.3), rng.range(1.0, 1.4), w, w * 0.375, 0.016);
  }
  const nT = Math.min(back ? 12 : 8, Math.round(P * q.len / 3 * rng.range(0.3, 1.2)));
  for (let i = 0; i < nT; i++) {
    const w = rng.range(0.6, 1.3);
    at('tag', rng.range(w / 2, Math.max(w / 2 + 0.01, q.len - w / 2)), rng.range(0.6, 2.4), w, w * 0.375, 0.017 + i * 0.0004);
  }
  // sticker slaps and gig flyers around head height
  if (street || exposed) {
    const nS = rng.chance(0.3 + P * 0.5) ? Math.round(P * 3 * rng.next()) : 0;
    for (let i = 0; i < nS; i++) at('stickers', rng.range(0.3, q.len - 0.3), rng.range(1.2, 2.0), 0.22, 0.26, 0.019);
    if (rng.chance(P * 0.3)) {
      const n = rng.int(2, 6), x0 = rng.range(0.4, Math.max(0.41, q.len - 0.4 - n * 0.24));
      for (let i = 0; i < n; i++) at('flyer', x0 + i * rng.range(0.2, 0.26), rng.range(1.35, 1.6), 0.2, 0.27, 0.02 + i * 0.0005);
    }
  }
}

// ============================================================ streets
function dressBlock(blk, d, city) {
  if (blk.type !== 'urban' && blk.type !== 'pocketpark') return;
  const rng = new RNG(blk.seed ^ 0x3c7);
  const P = DTYPES[blk.dtype] || DTYPES.residential;
  const sw = blk.sw;
  const busy = blk.dtype === 'neon' || blk.dtype === 'entertainment' || blk.dtype === 'mixed';
  const sides = [
    { k: 'n', a0: blk.x0, a1: blk.x1, edge: blk.z0, inward: 1, ax: 'x' },
    { k: 's', a0: blk.x0, a1: blk.x1, edge: blk.z1, inward: -1, ax: 'x' },
    { k: 'w', a0: blk.z0, a1: blk.z1, edge: blk.x0, inward: 1, ax: 'z' },
    { k: 'e', a0: blk.z0, a1: blk.z1, edge: blk.x1, inward: -1, ax: 'z' },
  ];
  for (const sd of sides) {
    const w = sw[sd.k];
    if (!(w > 0.5)) continue;
    const pos = (a, o) => (sd.ax === 'x' ? [a, sd.edge + sd.inward * o] : [sd.edge + sd.inward * o, a]);
    const ang = sd.ax === 'x' ? 0 : Math.PI / 2;
    const len = sd.a1 - sd.a0;
    const Y = CURB + 0.006;
    // valve / meter hatches set into the pavement
    for (let a = sd.a0 + rng.range(4, 10); a < sd.a1 - 4; a += rng.range(10, 22)) {
      const [x, z] = pos(a, rng.range(0.6, w - 0.4));
      d.dm.white();
      groundDecal(d.dm, pickDec(rng, 'hatch'), x, Y, z, 0.42, 0.42, ang, 1, F_GROUND);
    }
    // chewing gum, stains, litter (more in nightlife areas)
    const nG = Math.floor(len / (busy ? 6 : 14));
    for (let i = 0; i < nG; i++) {
      const [x, z] = pos(sd.a0 + rng.range(1, len - 1), rng.range(0.3, w - 0.3));
      const kind = rng.chance(0.5) ? 'gum' : rng.chance(0.7) ? 'stain' : 'oil';
      groundDecal(d.gm, pickDec(rng, kind), x, Y + 0.001, z, rng.range(1, 2.4), rng.range(1, 2.4), rng.next() * 6, kind === 'gum' ? 0.5 : 0.25);
    }
    if (busy || rng.chance(0.3)) {
      const nL = busy ? Math.floor(len / 9) : 1;
      for (let i = 0; i < nL; i++) {
        const [x, z] = pos(sd.a0 + rng.range(1, len - 1), rng.range(0.2, w - 0.2));
        d.dm.white();
        groundDecal(d.dm, pickDec(rng, 'litter'), x, Y + 0.002, z, 0.32, 0.32, rng.next() * 6, 1, F_GROUND);
      }
    }
    // fallen leaves under street trees, cherry petals near the river
    if (P.trees > 0.1 && w >= 3) {
      const nearRiver = city.waterSD((blk.x0 + blk.x1) / 2, (blk.z0 + blk.z1) / 2) < 90;
      for (let a = sd.a0 + 10; a < sd.a1 - 6; a += rng.range(5, 9)) {
        const [x, z] = pos(a, rng.range(0.6, Math.min(2.4, w - 0.3)));
        d.dm.white();
        const kind = nearRiver && rng.chance(0.6) ? 'petals' : 'leaves';
        groundDecal(d.dm, pickDec(rng, kind), x, Y + 0.003, z, rng.range(1.2, 2.2), rng.range(1.2, 2.2), rng.next() * 6, 1, F_GROUND);
      }
    }
    // cracked slabs
    if (rng.chance(0.5)) {
      const [x, z] = pos(sd.a0 + rng.range(2, len - 2), rng.range(0.5, w - 0.5));
      groundDecal(d.gm, pickDec(rng, 'crack'), x, Y + 0.001, z, 1.6, 1.6, rng.next() * 6, 0.45);
    }
    // cigarette butts by the kerb and lot fronts, cans and paper (more in nightlife areas), weeds in the joints
    const nB = Math.floor(len / (busy ? 10 : 30));
    for (let i = 0; i < nB; i++) {
      const [x, z] = pos(sd.a0 + rng.range(1, len - 1), rng.chance(0.5) ? rng.range(0.15, 0.5) : rng.range(w - 0.6, w - 0.15));
      d.dm.white();
      groundDecal(d.dm, pickDec(rng, rng.chance(0.6) ? 'butts' : rng.chance(0.5) ? 'cans' : 'paper'), x, Y + 0.0025, z, rng.range(0.4, 0.6), rng.range(0.4, 0.6), rng.next() * 6, 1, F_GROUND);
    }
    const G = GREEN[blk.dtype] ?? 0.5;
    const nW = Math.floor(len / 12 * G);
    for (let i = 0; i < nW; i++) {
      // along the kerb line or where the pavement meets the lots
      const kerb = rng.chance(0.5);
      const [x, z] = pos(sd.a0 + rng.range(2, len - 2), kerb ? 0.12 : w - 0.1);
      d.dm.white();
      groundDecal(d.dm, pickDec(rng, 'crackweed'), x, Y + 0.0028, z, rng.range(0.8, 1.6), 0.3, ang, 1, F_GROUND);
      if (rng.chance(0.4)) weed(d, rng, x, CURB, z, rng.range(0.5, 0.9));
    }
    // chalk marks / survey arrows on the kerb line, rarely
    if (rng.chance(0.08)) {
      const [x, z] = pos(sd.a0 + rng.range(2, len - 2), 0.45);
      d.dm.white();
      groundDecal(d.dm, pickDec(rng, 'chalk'), x, Y + 0.002, z, 0.8, 0.4, ang + (rng.chance(0.5) ? 0 : Math.PI), 1, F_GROUND);
    }
  }
}

function dressRoad(e, d, city, ch) {
  const r = e.road;
  if (e.s0 === undefined || e.s1 - e.s0 < 4) return;
  const rng = new RNG((r.id * 7919) ^ Math.round(e.s0 * 13));
  const mb = d.mb;
  const along = (s, o) => (r.axis === 'x' ? [s, r.c + o] : [r.c + o, s]);
  const ang = r.axis === 'x' ? 0 : Math.PI / 2;
  const len = e.s1 - e.s0;
  const inCh = (x, z) => x >= ch.x0 && x < ch.x1 && z >= ch.z0 && z < ch.z1;
  const isRiver = (x, z) => city.blockedAt(x, z, 1);
  const Y = 0.016;
  // L-shaped concrete gutter strips along both kerbs, with drain grates
  if (r.kind === 'street' || r.kind === 'arterial') {
    for (const side of [-1, 1]) {
      const o0 = side * (r.w / 2), o1 = side * (r.w / 2 - 0.32);
      mb.reset().mat(L.CONCRETE, 0, F_GROUND | F_ROADCUT).hex('#c4c0b8');   // (not over a curved road)
      if (r.axis === 'x') mb.flat(e.s0, Math.min(r.c + o0, r.c + o1), e.s1, Math.max(r.c + o0, r.c + o1), 0.006, 2);
      else mb.flat(Math.min(r.c + o0, r.c + o1), e.s0, Math.max(r.c + o0, r.c + o1), e.s1, 0.006, 2);
      for (let s = e.s0 + rng.range(3, 8); s < e.s1 - 2; s += rng.range(9, 14)) {
        const [x, z] = along(s, side * (r.w / 2 - 0.17));
        if (!inCh(x, z) || isRiver(x, z)) continue;
        d.dm.white();
        groundDecal(d.dm, pickDec(rng, 'drain'), x, 0.012, z, 0.8, 0.28, ang, 1, F_GROUND);
      }
    }
  }
  // litter washed into the gutter line
  if (r.kind === 'street' || r.kind === 'arterial') {
    for (let i = 0; i < Math.floor(len / 22); i++) {
      const side = rng.sign();
      const [x, z] = along(e.s0 + rng.range(1, len - 1), side * (r.w / 2 - 0.2));
      if (!inCh(x, z) || isRiver(x, z)) continue;
      d.dm.white();
      groundDecal(d.dm, pickDec(rng, rng.pick(['butts', 'cans', 'paper', 'leaves'])), x, 0.013, z, 0.5, 0.5, rng.next() * 6, 1, F_GROUND);
    }
  }
  // lanes and alleys: covered concrete drainage channels (側溝) along the edges, lids with steel grates
  if ((r.kind === 'lane' || r.kind === 'alley') && len > 6) {
    const sides = r.kind === 'alley' ? [rng.sign()] : rng.chance(0.6) ? [-1, 1] : [rng.sign()];
    for (const side of sides) {
      const o0 = side * (r.w / 2 - 0.02), o1 = side * (r.w / 2 - 0.36);
      const lo = Math.min(o0, o1), hi = Math.max(o0, o1);
      mb.reset().mat(L.CONCRETE, 0, F_GROUND).hex(rng.pick(['#b8b4aa', '#aaa69c', '#c0bcb2']));
      const L0 = 0.6;
      for (let s = e.s0 + 0.3; s < e.s1 - 0.3 - L0; s += L0) {
        const [ax, az] = along(s, lo), [bx, bz] = along(s + L0 - 0.025, hi);
        if (!inCh((ax + bx) / 2, (az + bz) / 2) || isRiver(ax, az)) continue;
        mb.flat(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), 0.02, 1);
      }
      for (let s = e.s0 + rng.range(2, 6); s < e.s1 - 2; s += rng.range(6, 12)) {
        const [x, z] = along(s, side * (r.w / 2 - 0.19));
        if (!inCh(x, z) || isRiver(x, z)) continue;
        d.dm.white();
        groundDecal(d.dm, pickDec(rng, 'drain'), x, 0.026, z, 0.62, 0.3, ang, 1, F_GROUND);
      }
      // weeds and moss pushing out of the channel joints
      for (let i = 0; i < Math.floor(len / 9); i++) {
        const [x, z] = along(e.s0 + rng.range(1, len - 1), side * (r.w / 2 - 0.05));
        if (!inCh(x, z) || isRiver(x, z)) continue;
        d.dm.white();
        groundDecal(d.dm, pickDec(rng, 'crackweed'), x, 0.027, z, rng.range(0.6, 1.2), 0.24, ang, 1, F_GROUND);
      }
    }
    // a bit more rubbish in alleys
    const nL = Math.floor(len / (r.kind === 'alley' ? 1.5 : 16));
    // slabs that have soaked up everything: oil, gum, wet patches, dark along the walls
    if (r.kind === 'alley' && !e.stair) for (let i = 0; i < Math.floor(len / 1.3); i++) {
      const w = rng.range(0.8, Math.min(2.6, r.w)), [x, z] = along(e.s0 + rng.range(1, len - 1), rng.range(-1, 1) * Math.max(0, r.w / 2 - w / 2)); if (!inCh(x, z) || isRiver(x, z)) continue;
      const k = rng.pick(['stain', 'stain', 'oil', 'gum', 'crack', 'moss']); groundDecal(d.gm, pickDec(rng, k), x, 0.0135, z, w, k === 'moss' ? w * 0.4 : w, k === 'moss' ? ang : rng.next() * 6, k === 'oil' ? 0.35 : 0.55);
    }
    for (let i = 0; i < nL; i++) {
      const [x, z] = along(e.s0 + rng.range(1, len - 1), rng.range(-r.w / 2 + 0.3, r.w / 2 - 0.3));
      if (r.tram && city.tramAt(x, z, -7.2)) continue;
      if (!inCh(x, z) || isRiver(x, z)) continue;
      d.dm.white();
      const k = rng.range(0.36, 0.62);
      groundDecal(d.dm, pickDec(rng, rng.pick(['butts', 'paper', 'cans', 'litter'])), x, 0.0145 + i % 5 * 0.0004, z, k, k, rng.next() * 6, 1, F_GROUND);
    }
  }
  if (r.kind === 'alley') return;
  // manholes on the carriageway
  const step = r.kind === 'lane' ? 22 : 28;
  for (let s = e.s0 + rng.range(4, step * 0.6); s < e.s1 - 4; s += rng.range(step * 0.7, step * 1.3)) {
    const off = r.tram ? rng.pick([-9.8, -6.3, 6.3, 9.8]) : r.kind === 'arterial' ? rng.pick([-6.3, -2.8, 2.8, 6.3]) * Math.min(1, r.w / 20) : rng.range(-0.8, 0.8);
    const [x, z] = along(s, off);
    if (!inCh(x, z) || isRiver(x, z)) continue;
    const big = r.kind !== 'lane' || rng.chance(0.4);
    d.dm.white();
    groundDecal(d.dm, pickDec(rng, 'manhole'), x, Y, z, big ? 1.1 : 0.8, big ? 1.1 : 0.8, rng.next() * 6, 1, F_GROUND);
  }
  // road wear: patched asphalt, cracks, oil drips in the lanes
  const nW = Math.max(1, Math.floor(len / 18));
  for (let i = 0; i < nW; i++) {
    const s = e.s0 + rng.range(2, len - 2);
    const [x, z] = along(s, r.tram ? rng.sign() * rng.range(6.8, r.w / 2 - 1.6) : rng.range(-r.w / 2 + 1, r.w / 2 - 1));
    if (!inCh(x, z) || isRiver(x, z)) continue;
    const kind = rng.pick(['apatch', 'apatch', 'crack', 'oil', 'oil', 'puddle']);
    const w = kind === 'apatch' ? rng.range(1.5, 4) : rng.range(1.2, 2.6);
    groundDecal(d.gm, pickDec(rng, kind), x, 0.004 + i * 0.0002, z, w, kind === 'apatch' ? w * rng.range(0.5, 1) : w, kind === 'apatch' ? ang : rng.next() * 6, kind === 'apatch' ? rng.range(0.3, 0.5) : 0.4);
  }
}

function dressNode(n, d, city) {
  if (n.wx <= 0 || n.wz <= 0) return;
  const rng = new RNG(n.id * 131 + 7);
  if (city.blockedAt(n.x, n.z, 2)) return;
  // tyre marks and oil where traffic brakes and turns
  if (n.signal || n.roads.some((r) => r.kind !== 'alley' && r.kind !== 'lane')) {
    for (let i = 0; i < 2; i++) {
      groundDecal(d.gm, pickDec(rng, 'tire'), n.x + rng.range(-n.wx / 4, n.wx / 4), 0.005, n.z + rng.range(-n.wz / 4, n.wz / 4), Math.min(n.wx, 9), 2.2, rng.next() * 6, 0.4);
    }
    groundDecal(d.gm, pickDec(rng, 'oil'), n.x + rng.range(-2, 2), 0.0055, n.z + rng.range(-2, 2), 2.5, 2.5, rng.next() * 6, 0.3);
  }
  if (rng.chance(0.4)) {
    d.dm.white();
    groundDecal(d.dm, pickDec(rng, 'manhole'), n.x + rng.range(-1.5, 1.5), 0.016, n.z + rng.range(-1.5, 1.5), 1.1, 1.1, rng.next() * 6, 1, F_GROUND);
  }
}

