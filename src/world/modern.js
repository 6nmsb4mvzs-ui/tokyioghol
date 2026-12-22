// Modern Tokyo street infrastructure: pedestrian footbridges over the arterials, subway
// entrances, standing lightbox signs, architectural uplights on office facades.
import { L } from '../gfx/textures.js';
import { F_GLASS, F_ALWAYS } from '../gfx/builder.js';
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

// Folding steel gate pulled shut across an opening (plane x = gx in the builder's frame,
// spanning z0..z1): the subway stair halls are closed to the player, and look it.
export function closedGate(mb, gx, z0, z1, y0, y1) {
  mb.mat(L.METAL).hex('#686e74');
  const w = z1 - z0, n = Math.max(4, Math.round(w / 0.2)), dz = w / n;
  const top = y1 - 0.08;
  mb.box(gx - 0.05, top, z0, gx + 0.05, y1, z1);                 // track
  mb.box(gx - 0.03, y0 + 0.04, z0, gx + 0.03, y0 + 0.09, z1);     // bottom rail
  for (let i = 0; i <= n; i++) {
    const z = z0 + dz * i;
    mb.box(gx - 0.025, y0, z - 0.012, gx + 0.025, top, z + 0.012);
  }
  // the scissor lattice between the uprights
  const rows = 2, rh = (top - y0 - 0.2) / rows;
  for (let i = 0; i < n; i++) for (let r = 0; r < rows; r++) {
    const za = z0 + dz * i, ya = y0 + 0.1 + rh * r;
    mb.beam(gx, ya, za, gx, ya + rh, za + dz, 0.018, 0.012);
    mb.beam(gx, ya + rh, za, gx, ya, za + dz, 0.018, 0.012);
  }
  // padlocked in the middle
  const zm = (z0 + z1) / 2;
  mb.hex('#a88c3c').box(gx - 0.05, y0 + 0.98, zm - 0.04, gx + 0.05, y0 + 1.07, zm + 0.04);
}

// ------------------------------------------------------------ subway entrance
// Glass-walled stair head on a wide pavement. Local x runs along the pavement (open end at
// +x), local +z points at the road (yaw = facing the road).
export function subwayEntrance(ctx, x, z, yaw, rng) {
  const mb = ctx.mb, sb = ctx.sb;
  const F = new Frame(x, z, yaw);
  const X0 = -3.2, X1 = 3.2, Z = 1.1, Y = CURB, RY = 2.55;
  F.use(mb);
  // the stairwell: a dark pit with lit step nosings receding downward
  mb.mat(L.PAINT).hex('#0c0d10').flat(X0 + 0.15, -Z + 0.15, X1, Z - 0.15, Y + 0.009, 1);
  let px = X1 - 0.05, sp = 0.36;
  for (let k = 0; k < 11; k++) {
    const sh = Math.round(200 * Math.pow(0.8, k));
    const hc = '#' + [sh, sh, Math.round(sh * 0.9)].map((v) => v.toString(16).padStart(2, '0')).join('');
    mb.mat(L.WHITE, 1.4 * Math.pow(0.78, k), 0, 0.15).hex(hc).flat(px - 0.05, -Z + 0.2, px, Z - 0.2, Y + 0.015, 1);
    px -= sp; sp *= 0.86;
  }
  // stone kerb around the opening, granite base walls with glass above
  mb.mat(L.CONCRETE).hex('#8a8680');
  for (const sz of [-1, 1]) {
    mb.box(X0, Y, sz * Z - 0.08, X1, Y + 0.95, sz * Z + 0.08);
    mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#a8c4d0').box(X0, Y + 0.95, sz * Z - 0.03, X1, RY, sz * Z + 0.03);
    mb.mat(L.METAL).hex('#5a6066');
    for (let mx = X0; mx <= X1 + 0.01; mx += (X1 - X0) / 4) mb.box(mx - 0.04, Y + 0.95, sz * Z - 0.05, mx + 0.04, RY, sz * Z + 0.05);
    mb.mat(L.CONCRETE).hex('#8a8680');
  }
  mb.box(X0, Y, -Z, X0 + 0.16, Y + 0.95, Z);
  mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#a8c4d0').box(X0 + 0.05, Y + 0.95, -Z, X0 + 0.11, RY, Z);
  // canopy with a lit soffit
  mb.mat(L.METAL).hex('#4a5056').box(X0 - 0.15, RY, -Z - 0.15, X1 + 0.4, RY + 0.16, Z + 0.15);
  mb.mat(L.WHITE, 2.2, F_ALWAYS, 0).hex('#f4f8ff').box(X0 + 0.3, RY - 0.03, -0.12, X1 - 0.2, RY, 0.12, { sides: 0, top: false, bottom: true });
  F.light(ctx, (X0 + X1) / 2, RY - 0.2, 0, LEDW, 1.4, 7, 0, { always: true, pool: 2.6, groundY: Y + 0.03, halo: 0 });
  // signs standing on the canopy: one facing the approach, one on each long side
  const e = SIGNS.subway && SIGNS.subway[0];
  if (e) {
    sb.reset().mat(0, 1.4, F_ALWAYS, 0).white();
    const s = Math.sin(yaw), c = Math.cos(yaw);
    sb.sign(F.wx(X1 + 0.38, 0), RY + 0.16, F.wz(X1 + 0.38, 0), 1.6, 0.64, yaw + Math.PI / 2, e, false);
    sb.sign(F.wx(0.8, Z + 0.16), RY + 0.16, F.wz(0.8, Z + 0.16), 1.6, 0.64, yaw, e, false);
    sb.sign(F.wx(0.8, -Z - 0.16), RY + 0.16, F.wz(0.8, -Z - 0.16), 1.6, 0.64, yaw + Math.PI, e, false);
    void s; void c;
    // sign backs
    F.use(mb).mat(L.METAL).hex('#3a3e44');
    mb.box(X1 + 0.32, RY + 0.16, -0.8, X1 + 0.37, RY + 0.8, 0.8);
    mb.box(0, RY + 0.16, Z + 0.1, 1.6, RY + 0.8, Z + 0.15).box(0, RY + 0.16, -Z - 0.15, 1.6, RY + 0.8, -Z - 0.1);
  }
  // the hall is closed: a folding gate across the top of the stair
  F.use(mb);
  closedGate(mb, X1 - 0.06, -Z + 0.08, Z - 0.08, Y, Y + 2.1);
  mb.reset();
  F.box(ctx, X0 - 0.15, 0, -Z - 0.15, X1, RY + 0.16, Z + 0.15);
  void rng;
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
  if (!s) return;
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
      // small ground fixture with a lit lens, then the wash on the wall above it
      mb.reset().mat(L.METAL).hex('#2a2c2e').box(x + nx * 0.15 - 0.12, CURB, z + nz * 0.15 - 0.12, x + nx * 0.15 + 0.12, CURB + 0.1, z + nz * 0.15 + 0.12);
      mb.mat(L.WHITE, 2.4, 0, 0.12).hex(tone).box(x + nx * 0.15 - 0.08, CURB + 0.1, z + nz * 0.15 - 0.08, x + nx * 0.15 + 0.08, CURB + 0.11, z + nz * 0.15 + 0.08, { sides: 0 });
      ctx.gb.wallPool(x, CURB + H / 2, z, nx, nz, 1.4, H, c, 0.4, 0.12);
    }
  }
  mb.reset();
}
