// Modern Tokyo street infrastructure: pedestrian footbridges over the arterials, subway
// entrances, standing lightbox signs, architectural uplights on office facades.
import { L } from '../gfx/textures.js';
import { SIGNS } from '../gfx/signs.js';
import { Frame, lin } from './kit.js';
import { stairsMesh } from './buildings.js';

const CURB = 0.14;
const LEDW = lin('#eef4ff');

// ------------------------------------------------------------ footbridge (歩道橋)
// fb: { x, z, axis, oA, oB, seed }: centre on the road centre line, axis = the road's axis,
// oA < 0 < oB = across-road offsets of the two stair centre lines (on the sidewalks).
export const FB = { deck: 5.6, half: 1.2, sw: 1.7, len: 10.4 };
export function footbridge(ctx, fb, rng) {
  const mb = ctx.mb, sb = ctx.sb;
  // local x across the road, local z along it
  const F = new Frame(fb.x, fb.z, fb.axis === 'x' ? Math.PI / 2 : 0);
  const DY = FB.deck, H = FB.half, SW = FB.sw, LEN = FB.len;
  const col = rng.pick(['#3a7a8a', '#2e6e5a', '#4a6a9a', '#8a9096', '#5a7a4a', '#6a5a8a']);
  const x0 = fb.oA - SW / 2 - 0.15, x1 = fb.oB + SW / 2 + 0.15;
  const stairs = [{ o: fb.oA, dir: 1 }, { o: fb.oB, dir: -1 }]; // dir: side of the deck the flight leaves from
  F.use(mb);
  // deck: girder box with a concrete walking surface
  mb.mat(L.PAINT).hex(col).box(x0, DY - 0.55, -H, x1, DY - 0.05, H, { bottom: true });
  mb.mat(L.CONCRETE).hex('#a8a49c').box(x0 + 0.05, DY - 0.05, -H + 0.05, x1 - 0.05, DY, H - 0.05, { tile: 2 });
  F.box(ctx, x0, DY - 0.55, -H, x1, DY, H);
  // parapet panels along both edges, open where a flight leaves the deck
  const parapet = (xa, xb, z) => {
    if (xb - xa < 0.05) return;
    mb.mat(L.PAINT).hex(col).box(xa, DY, z - 0.04, xb, DY + 1.1, z + 0.04);
    mb.mat(L.METAL).hex('#c8ccce').box(xa, DY + 1.1, z - 0.06, xb, DY + 1.16, z + 0.06);
    F.box(ctx, xa, DY, z - 0.06, xb, DY + 1.2, z + 0.06);
  };
  for (const zs of [-1, 1]) {
    const st = stairs.find((s) => s.dir === zs);
    const z = zs * (H - 0.04);
    parapet(x0, st.o - SW / 2, z);
    parapet(st.o + SW / 2, x1, z);
  }
  // end caps
  for (const x of [x0 + 0.04, x1 - 0.04]) {
    mb.mat(L.PAINT).hex(col).box(x - 0.04, DY, -H, x + 0.04, DY + 1.1, H);
    F.box(ctx, x - 0.06, DY, -H, x + 0.06, DY + 1.2, H);
  }
  // flights down to the pavement, with solid side panels and a sloped girder underneath
  for (const st of stairs) {
    const za = st.dir * H, zb = st.dir * (H + LEN);
    const xa = st.o - SW / 2, xb = st.o + SW / 2;
    F.use(mb).mat(L.CONCRETE).hex('#b4b0a8');
    stairsMesh(mb, xa, xb, zb, za, CURB, DY);
    mb.mat(L.PAINT).hex(col).beam(st.o, CURB - 0.3, zb, st.o, DY - 0.45, za, SW, 0.3);
    F.ramp(ctx, xa, Math.min(za, zb), xb, Math.max(za, zb), CURB, DY, st.dir > 0 ? '-z' : '+z', 1);
    for (const sx of [xa - 0.03, xb + 0.03]) {
      // sloped panel: quads on both faces
      const y0a = CURB, y0b = DY, h = 1.05;
      mb.mat(L.PAINT).hex(col);
      mb.quad(sx, y0a, zb, sx, y0b, za, sx, y0b + h, za, sx, y0a + h, zb);
      mb.quad(sx, y0b, za, sx, y0a, zb, sx, y0a + h, zb, sx, y0b + h, za);
      mb.mat(L.METAL).hex('#c8ccce').beam(sx, y0a + h, zb, sx, y0b + h, za, 0.1, 0.05);
    }
    // columns under the landing
    mb.mat(L.PAINT).hex(col);
    for (const cx of [xa + 0.15, xb - 0.15]) {
      mb.box(cx - 0.15, 0, st.dir * 0.85 - 0.15, cx + 0.15, DY - 0.5, st.dir * 0.85 + 0.15);
      F.box(ctx, cx - 0.15, 0, st.dir * 0.85 - 0.15, cx + 0.15, DY - 0.5, st.dir * 0.85 + 0.15);
    }
    // the side panels are walls: a run of boxes that climb with the flight, open underneath
    for (const sx of [xa - 0.03, xb + 0.03]) for (let i = 0, n = 9; i < n; i++) {
      const p = za + (zb - za) * i / n, q = za + (zb - za) * (i + 1) / n, hi = DY + (CURB - DY) * i / n, lo = DY + (CURB - DY) * (i + 1) / n;
      F.box(ctx, sx - 0.05, lo - 0.3, Math.min(p, q), sx + 0.05, hi + 1.08, Math.max(p, q));
    }
    // a lamp on a post beside the head of the flight, on the parapet's outer face
    {
      const sd = st.o < 0 ? 1 : -1, lx = st.o + sd * (SW / 2 + 0.28), lz = st.dir * (H + 0.035), arm = (a, b) => [Math.min(lx - sd * a, lx - sd * b), Math.max(lx - sd * a, lx - sd * b)];
      F.use(mb).mat(L.METAL).hex('#8a9096').box(lx - 0.035, DY - 0.3, lz - 0.035, lx + 0.035, DY + 2.44, lz + 0.035);
      const [a0, a1] = arm(-0.035, 0.42), [b0, b1] = arm(0.08, 0.4);
      mb.box(a0, DY + 2.44, lz - 0.035, a1, DY + 2.5, lz + 0.035);
      mb.mat(L.WHITE, 2.4, 0, 0.1).hex('#f4f8ff').box(b0, DY + 2.39, lz - 0.05, b1, DY + 2.44, lz + 0.05, { top: false, bottom: true });
      F.light(ctx, lx - sd * 0.25, DY + 2.35, lz, LEDW, 1.2, 6, 0.1, { pool: 2.4, groundY: DY + 0.02, halo: 0.3 });
    }
  }
  // name plates on the girder, facing the traffic both ways, and lights under the deck
  const e = SIGNS.hodo && SIGNS.hodo[Math.floor(rng.next() * SIGNS.hodo.length)];
  if (e) {
    sb.reset().mat(0, 0.25, 0, 0.6).white();
    sb.sign(F.wx(0, H + 0.01), DY - 0.5, F.wz(0, H + 0.01), 2.4, 0.54, F.yaw, e, false);
    sb.sign(F.wx(0, -H - 0.01), DY - 0.5, F.wz(0, -H - 0.01), 2.4, 0.54, F.yaw + Math.PI, e, false);
  }
  F.use(mb).mat(L.WHITE, 2.2, 0, 0.1).hex('#f4f8ff');
  for (const x of [-(x1 - x0) / 4, (x1 - x0) / 4]) {
    mb.box(x - 0.3, DY - 0.58, -0.08, x + 0.3, DY - 0.55, 0.08, { top: false, bottom: true });
    F.light(ctx, x, DY - 0.7, 0, LEDW, 1.6, 9, 0.1, { pool: 3.2, halo: 0 });
  }
  mb.reset();
}

// ------------------------------------------------------------ standing lightbox sign (alleys, bar streets)
export function standSign(ctx, x, z, yaw, rng, thr) {
  const mb = ctx.mb, sb = ctx.sb;
  const list = SIGNS.tenant || SIGNS.vsign;
  const e = list[Math.floor(rng.next() * list.length)];
  const w = 0.42, h = 1.1, d = 0.26;
  mb.at(x, 0, z, yaw).mat(L.METAL).hex('#2a2a2c').box(-w / 2 - 0.03, 0, -d / 2 - 0.03, w / 2 + 0.03, CURB + 0.12, d / 2 + 0.03);
  mb.hex(rng.pick(['#e8e8e4', '#1a1a1a', '#c82a2a'])).box(-w / 2, CURB + 0.12, -d / 2, w / 2, CURB + 0.12 + h, d / 2);
  mb.reset();
  sb.at(x, 0, z, yaw).mat(0, 1.5, 0, thr).white();
  sb.sign(0, CURB + 0.14, d / 2 + 0.003, w - 0.04, h - 0.04, 0, e, false);
  sb.sign(0, CURB + 0.14, -d / 2 - 0.003, w - 0.04, h - 0.04, Math.PI, e, false);
  sb.reset();
  ctx.light(x + Math.sin(yaw) * 0.4, CURB + 0.7, z + Math.cos(yaw) * 0.4, lin('#fff0e0'), 0.6, 3, thr, { pool: 1.1, halo: 0.25, haloI: 0.3 });
  ctx.box(x - 0.3, 0, z - 0.3, x + 0.3, CURB + 1.25, z + 0.3);
}

// ------------------------------------------------------------ architectural uplights
const UPLIT = { office: 0.7, tower: 0.9, hotel: 0.6, dept: 0.8 };
export function facadeUplights(b, ctx, rng) {
  const p = UPLIT[b.type];
  if (!p || !rng.chance(p) || !b.shells.length) return;
  let s = null, best = 0;
  for (const t of b.shells) if (t.y0 < 0.5) { const a = (t.x1 - t.x0) * (t.z1 - t.z0); if (a > best) { best = a; s = t; } }
  if (!s || s.sec) return;      // (no wash on walls that lean away)
  const tone = rng.pick(['#ffd8a0', '#ffe6c0', '#dce8ff', '#ffffff', '#a8c8ff']);
  const c = lin(tone);
  const H = Math.min(s.y1, rng.range(7, 16));
  const step = rng.range(4.5, 7);
  const faces = { n: [s.x0, s.z0, s.x1, s.z0, 0, -1], s: [s.x0, s.z1, s.x1, s.z1, 0, 1], w: [s.x0, s.z0, s.x0, s.z1, -1, 0], e: [s.x1, s.z0, s.x1, s.z1, 1, 0] };
  const sides = [b.front];
  if (b.lot.touch) for (const k of 'nswe') if (k !== b.front && b.lot.touch[k]) sides.push(k);
  const mb = ctx.mb;
  for (const k of sides) {
    const [ax, az, bx, bz, nx, nz] = faces[k];
    const len = Math.hypot(bx - ax, bz - az);
    const r = s.rc ? Math.max(...s.rc) : 0;
    for (let a = r + step / 2; a < len - r - 0.5; a += step) {
      const t = a / len;
      const x = ax + (bx - ax) * t, z = az + (bz - az) * t;
      if (b.form && b.shells.some((o) => o !== s && o.y0 < 2 && x + nx * 0.3 > o.x0 && x + nx * 0.3 < o.x1 && z + nz * 0.3 > o.z0 && z + nz * 0.3 < o.z1)) continue;
      // small ground fixture with a lit lens, then the wash on the wall above it
      mb.reset().mat(L.METAL).hex('#2a2c2e').box(x + nx * 0.15 - 0.12, CURB, z + nz * 0.15 - 0.12, x + nx * 0.15 + 0.12, CURB + 0.1, z + nz * 0.15 + 0.12);
      mb.mat(L.WHITE, 2.4, 0, 0.12).hex(tone).box(x + nx * 0.15 - 0.08, CURB + 0.1, z + nz * 0.15 - 0.08, x + nx * 0.15 + 0.08, CURB + 0.11, z + nz * 0.15 + 0.08, { sides: 0 });
      ctx.gb.wallPool(x, CURB + H / 2, z, nx, nz, 1.4, H, c, 0.4, 0.12);
    }
  }
  mb.reset();
}
