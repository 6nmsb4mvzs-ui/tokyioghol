// Skateparks and building sites.
//
// Skateparks: a concrete plaza with a kit of obstacles that the board physics can use (skate.js
// grinds rails and the top edges of low boxes, rolls up ramp colliders): quarter pipes with a
// steel coping, a funbox with banks, ledges, a flat bar, a manual pad and a kicker, behind a
// chain-link fence with floodlights. They fill the small open lots of the alternative districts
// and some of the pocket parks.
//
// Building sites: a lot under construction. Hoarding all round with a gate, then one of three
// stages: the dig (excavated pit, excavator, dump truck), the frame (concrete columns and
// slabs climbing floor by floor, rebar sticking up, a tower crane) or the wrap (the whole
// volume in scaffolding and grey mesh sheets, a hoist on the front). The frame, the wrap and the
// crane are far-visible (siteStatic, drawn with the building shells); the rest is near detail.
import { L } from '../gfx/textures.js';
import { F_ALWAYS, F_CUTOUT, F_GLASS } from '../gfx/builder.js';
import { hashF } from '../core/rng.js';
import { trafficCone, streetLamp } from './props.js';
import { barrier } from './props2.js';
import { vehicle } from './vehicles.js';
import { lin } from './kit.js';

const RED_LAMP = lin('#ff3020');

// ------------------------------------------------------------------ local frames
// Axis-aligned rect r with its long side along u (0..U) and the short one along v (0..V).
function rectFrame(r, alongX = null) {
  const ax = alongX === null ? r.x1 - r.x0 >= r.z1 - r.z0 : alongX;
  const U = ax ? r.x1 - r.x0 : r.z1 - r.z0, V = ax ? r.z1 - r.z0 : r.x1 - r.x0;
  const P = (u, v) => (ax ? [r.x0 + u, r.z0 + v] : [r.x0 + v, r.z0 + u]);
  // a box between two local corners, in world coordinates
  const wb = (u0, y0, v0, u1, y1, v1) => {
    const [xa, za] = P(Math.min(u0, u1), Math.min(v0, v1)), [xb, zb] = P(Math.max(u0, u1), Math.max(v0, v1));
    return [Math.min(xa, xb), y0, Math.min(za, zb), Math.max(xa, xb), y1, Math.max(za, zb)];
  };
  // ramp direction for a slope rising along +u, -u, +v or -v
  const dir = (axis, sign) => (axis === 'u' ? (ax ? (sign > 0 ? 0 : 1) : (sign > 0 ? 2 : 3)) : (ax ? (sign > 0 ? 2 : 3) : (sign > 0 ? 0 : 1)));
  return { ax, U, V, P, wb, dir };
}

// a quad between four local points [u, y, v] (winding as given for the x-along frame; the
// z-along frame mirrors the plan, so its order is reversed)
function lquad(mb, F, a, b, c, d) {
  const w = (p) => { const [x, z] = F.P(p[0], p[2]); return [x, p[1], z]; };
  let A = w(a), B = w(b), C = w(c), D = w(d);
  if (!F.ax) [B, D] = [D, B];
  mb.quad(A[0], A[1], A[2], B[0], B[1], B[2], C[0], C[1], C[2], D[0], D[1], D[2]);
}
function lbox(mb, F, u0, y0, v0, u1, y1, v1, o) { const b = F.wb(u0, y0, v0, u1, y1, v1); mb.box(b[0], b[1], b[2], b[3], b[4], b[5], o); }
function lcol(ctx, F, u0, y0, v0, u1, y1, v1, ng = false) {
  const b = F.wb(u0, y0, v0, u1, y1, v1);
  ctx.box(b[0], b[1], b[2], b[3], b[4], b[5]);
  if (ng) ctx.cols[ctx.cols.length - 1].ng = true;
}

// ------------------------------------------------------------------ skate obstacles
// Quarter pipe across the frame at the u end `end` (+1: the far end), lip height h, v0..v1.
function quarter(ctx, F, end, v0, v1, h, deck, rng) {
  const mb = ctx.mb;
  const R = h * 1.75, Lr = Math.sqrt(R * R - (R - h) * (R - h));
  const N = 7;
  const u = (x) => (end > 0 ? F.U - deck - Lr + x : deck + Lr - x);   // x: 0 at the foot .. Lr at the lip
  const yAt = (x) => R - Math.sqrt(Math.max(0, R * R - x * x));
  const xs = [];
  for (let k = 0; k <= N; k++) xs.push((Lr * k) / N);
  const col = rng.pick(['#b8b4ac', '#c4c0b6', '#aaa69c']);
  // the riding surface (smooth concrete), facing into the park
  mb.mat(L.CONCRETE).hex(col);
  for (let k = 0; k < N; k++) {
    const xa = xs[k], xb = xs[k + 1], ya = yAt(xa), yb = yAt(xb);
    const ua = u(xa), ub = u(xb);
    // up-facing for end > 0 (u grows toward the lip)
    if (end > 0) lquad(mb, F, [ua, ya, v0], [ua, ya, v1], [ub, yb, v1], [ub, yb, v0]);
    else lquad(mb, F, [ua, ya, v1], [ua, ya, v0], [ub, yb, v0], [ub, yb, v1]);
    // a solid wedge under each segment: ramp collider on top of a box to the ground
    const b0 = Math.min(ua, ub), b1 = Math.max(ua, ub);
    const wb = F.wb(b0, ya, v0, b1, yb, v1);
    ctx.ramp(wb[0], ya, wb[2], wb[3], yb, wb[5], F.dir('u', end));
    if (ya > 0.02) lcol(ctx, F, b0, 0, v0, b1, ya, v1, true);
  }
  // side walls (the profile under the curve), with a painted band
  mb.mat(L.CONCRETE).hex('#9a968e');
  for (const [v, out] of [[v0, -1], [v1, 1]]) {
    for (let k = 0; k < N; k++) {
      const xa = xs[k], xb = xs[k + 1], ua = u(xa), ub = u(xb);
      const p = [[ua, 0, v], [ub, 0, v], [ub, yAt(xb), v], [ua, yAt(xa), v]];
      // outward normal -v at v0, +v at v1; flip with the run direction
      if ((out < 0) === (end > 0)) lquad(mb, F, p[0], p[1], p[2], p[3]);
      else lquad(mb, F, p[1], p[0], p[3], p[2]);
    }
  }
  // the deck behind the lip and its back wall
  const d0 = end > 0 ? F.U - deck : 0, d1 = end > 0 ? F.U : deck;
  mb.mat(L.CONCRETE).hex('#b0aca2');
  lbox(mb, F, d0, 0, v0, d1, h, v1);
  lcol(ctx, F, d0, 0, v0, d1, h, v1, true);
  // steel coping along the lip: a grind line
  const lip = end > 0 ? F.U - deck : deck;
  const [ax, az] = F.P(lip, v0 + 0.05), [bx, bz] = F.P(lip, v1 - 0.05);
  mb.mat(L.METAL).hex('#c8ccd0').pipe(ax, h + 0.01, az, bx, h + 0.01, bz, 0.035, 6);
  const gc = ctx.seg(ax, az, bx, bz, 0, h + 0.045, 0.04);
  gc.grind = 'rail'; gc.gtop = gc.y1 - 0.01;
  // paint on the side walls: bold blocks of colour (the local crew's work)
  const cols = ['#e83a5a', '#2a8ae8', '#f0c020', '#30c070', '#e8e8e0', '#a040d0', '#202020'];
  for (const v of [v0 - 0.004, v1 + 0.004]) {
    for (let i = 0; i < 3; i++) {
      const xa = rng.range(0.2, Lr * 0.6), w = rng.range(0.4, 0.9), ya = rng.range(0.05, 0.25), hh = rng.range(0.15, Math.max(0.2, yAt(xa) * 0.8));
      mb.mat(L.PAINT).hex(rng.pick(cols));
      const ua = u(xa), ub = u(Math.min(Lr, xa + w));
      lbox(mb, F, Math.min(ua, ub), ya, v - 0.003, Math.max(ua, ub), ya + hh, v + 0.003, { top: false });
    }
  }
}

// a wedge ramp along u from (u0, 0) up to (u1, h) over v0..v1 (u1 < u0 rises toward -u)
function wedge(ctx, F, u0, u1, v0, v1, h, hex) {
  const mb = ctx.mb, s = u1 > u0 ? 1 : -1;
  mb.mat(L.CONCRETE).hex(hex);
  if (s > 0) lquad(mb, F, [u0, 0, v0], [u0, 0, v1], [u1, h, v1], [u1, h, v0]);
  else lquad(mb, F, [u0, 0, v1], [u0, 0, v0], [u1, h, v0], [u1, h, v1]);
  // sides (triangles as degenerate quads)
  mb.hex('#9a968e');
  for (const [v, out] of [[v0, -1], [v1, 1]]) {
    const p = [[u0, 0, v], [u1, 0, v], [u1, h, v], [u1, h, v]];
    if ((out < 0) === (s > 0)) lquad(mb, F, p[0], p[1], p[2], p[3]);
    else lquad(mb, F, p[1], p[0], p[3], p[2]);
  }
  // back face
  if (s > 0) lquad(mb, F, [u1, 0, v1], [u1, 0, v0], [u1, h, v0], [u1, h, v1]);
  else lquad(mb, F, [u1, 0, v0], [u1, 0, v1], [u1, h, v1], [u1, h, v0]);
  const b = F.wb(Math.min(u0, u1), 0, v0, Math.max(u0, u1), h, v1);
  ctx.ramp(b[0], 0, b[2], b[3], h, b[5], F.dir('u', s));
}

// a flat bar (round rail on two posts) along u at v
function flatBar(ctx, F, u0, u1, v, h) {
  const mb = ctx.mb;
  const [ax, az] = F.P(u0, v), [bx, bz] = F.P(u1, v);
  mb.mat(L.METAL).hex('#d8dce0').pipe(ax, h, az, bx, h, bz, 0.03, 6);
  mb.hex('#5a5e62');
  for (const t of [0.3, 0.7]) {
    const [x, z] = F.P(u0 + (u1 - u0) * (t < 0.5 ? 0.12 : 0.88), v);
    mb.pipe(x, 0, z, x, h - 0.02, z, 0.025, 5);
  }
  const gc = ctx.seg(ax, az, bx, bz, 0, h + 0.03, 0.035);
  gc.grind = 'rail'; gc.gtop = gc.y1 - 0.01;
}

// a ledge (box with a steel angle on its top edges)
function ledge(ctx, F, u0, u1, v0, v1, h, hex = '#b8b4aa') {
  const mb = ctx.mb;
  mb.mat(L.CONCRETE).hex(hex);
  lbox(mb, F, u0, 0, v0, u1, h, v1);
  mb.mat(L.METAL).hex('#9ca2a8');
  lbox(mb, F, u0, h - 0.04, v0 - 0.006, u1, h + 0.004, v0 + 0.03, { bottom: false });
  lbox(mb, F, u0, h - 0.04, v1 - 0.03, u1, h + 0.004, v1 + 0.006, { bottom: false });
  lcol(ctx, F, u0, 0, v0, u1, h, v1);
}

// A skatepark in the axis-aligned rect r (world coordinates, ctx standing on the ground).
// o.fence: chain-link round it, o.lights: floodlights on poles
export function skatepark(ctx, r, rng, o = {}) {
  const mb = ctx.mb;
  const F = rectFrame(r);
  const U = F.U, V = F.V;
  if (U < 9 || V < 6) return false;
  // the slab: smooth light concrete with expansion joints
  // (subdivided where the ground bends: on open ground a single quad would dip under it)
  const tess = mb.liftTess;
  mb.liftTess = true;
  mb.reset().mat(L.CONCRETE, 0, 1).hex('#cfcbc2').flat(r.x0, r.z0, r.x1, r.z1, 0.012, 3);
  mb.mat(L.CONCRETE_DARK).hex('#8a867e');
  for (let u = 3; u < U - 1; u += 3) lbox(mb, F, u - 0.02, 0.012, 0.3, u + 0.02, 0.016, V - 0.3, { sides: 0 });
  mb.liftTess = tess;
  const m = 0.5;                        // margin inside the fence
  const big = U >= 22 && V >= 12;
  const h = big ? 1.2 : 0.9, deck = big ? 1.4 : 1.0;
  const qv0 = m + (V > 14 ? 1.2 : 0.3), qv1 = V - m - (V > 14 ? 1.2 : 0.3);
  // quarter pipes: one at the far end, a second facing it on long parks
  quarter(ctx, F, 1, qv0, qv1, h, deck, rng);
  if (U >= 20) quarter(ctx, F, -1, qv0, qv1, h * (big ? 0.85 : 1), deck, rng);
  const uA = U >= 20 ? deck + h * 1.75 * 0.85 + 1.6 : m + 1.0;  // free run between the pipes
  const uB = U - deck - h * 1.75 * 0.95 - 1.6;
  const mid = (uA + uB) / 2;
  // funbox in the middle (banks both ways, a ledge top), on parks with room for it
  if (big && uB - uA > 9) {
    const bh = 0.5, bw0 = V / 2 - 1.3, bw1 = V / 2 + 1.3;
    ledge(ctx, F, mid - 1.6, mid + 1.6, bw0, bw1, bh, '#bcb8ae');
    wedge(ctx, F, mid - 3.2, mid - 1.6, bw0, bw1, bh, '#c4c0b6');
    wedge(ctx, F, mid + 3.2, mid + 1.6, bw0, bw1, bh, '#c4c0b6');
    // a flat rail across the top
    flatBar(ctx, F, mid - 1.4, mid + 1.4, V / 2, bh + 0.32);
    // ledges and a flat bar along the long sides
    ledge(ctx, F, uA + 0.5, uA + 5, m + 0.4, m + 0.9, 0.42);
    flatBar(ctx, F, uB - 5.5, uB - 0.8, V - m - 1.6, 0.34);
    // manual pad and a kicker
    ledge(ctx, F, uB - 4.5, uB - 1.6, m + 0.6, m + 2.0, 0.18, '#c8c4ba');
    if (V > 14) wedge(ctx, F, uA + 1.0, uA + 2.3, V - m - 3.4, V - m - 2.2, 0.36, '#c4c0b6');
  } else {
    // a small spot: a ledge on one side, a flat bar on the other, a kicker in between
    const len = Math.min(5, uB - uA - 1);
    if (len > 2) {
      ledge(ctx, F, uA + 0.4, uA + 0.4 + len, m + 0.3, m + 0.75, 0.42);
      flatBar(ctx, F, uA + 0.6, uA + 0.6 + Math.min(4, len), V - m - 1.0, 0.33);
      if (V > 7.5) wedge(ctx, F, mid - 0.6, mid + 0.6, V / 2 - 0.6, V / 2 + 0.6, 0.32, '#c4c0b6');
    }
  }
  mb.reset();
  // fence with a gap on the street side, benches outside the run, floodlights
  if (o.fence !== false) chainFence(ctx, r, o.gate || 'n', 2.4);
  if (o.lights !== false) {
    const thr = 0.08;
    for (const [u, v] of [[U * 0.3, 0.25], [U * 0.7, V - 0.25]]) {
      const [x, z] = F.P(u, v);
      streetLamp(ctx, x, z, F.ax ? (v < 1 ? 0 : Math.PI) : (v < 1 ? Math.PI / 2 : -Math.PI / 2), 'modern', thr);
    }
  }
  return true;
}

// chain-link fence round a rect, open over 2.4 m in the middle of side `gate` (n/s/e/w)
export function chainFence(ctx, r, gate, h = 2.2) {
  const mb = ctx.mb;
  const sides = { n: [r.x0, r.z0, r.x1, r.z0], s: [r.x0, r.z1, r.x1, r.z1], w: [r.x0, r.z0, r.x0, r.z1], e: [r.x1, r.z0, r.x1, r.z1] };
  for (const k of ['n', 's', 'e', 'w']) {
    const [ax, az, bx, bz] = sides[k];
    const len = Math.hypot(bx - ax, bz - az);
    const runs = k === gate ? [[0, len / 2 - 1.2], [len / 2 + 1.2, len]] : [[0, len]];
    for (const [a, b] of runs) {
      if (b - a < 0.3) continue;
      const tx = (bx - ax) / len, tz = (bz - az) / len;
      const x0 = ax + tx * a, z0 = az + tz * a, x1 = ax + tx * b, z1 = az + tz * b;
      const bx0 = Math.min(x0, x1) - (tz ? 0.02 : 0), bx1 = Math.max(x0, x1) + (tz ? 0.02 : 0);
      const bz0 = Math.min(z0, z1) - (tx ? 0.02 : 0), bz1 = Math.max(z0, z1) + (tx ? 0.02 : 0);
      mb.reset().mat(L.CHAINLINK, 0, F_CUTOUT).hex('#c8ccc8').box(bx0, 0.05, bz0, bx1, h, bz1, { top: false, bottom: false });
      mb.mat(L.METAL).hex('#8a9096');
      const n = Math.max(1, Math.round((b - a) / 2.5));
      for (let q = 0; q <= n; q++) { const x = x0 + (x1 - x0) * q / n, z = z0 + (z1 - z0) * q / n; mb.pipe(x, 0, z, x, h + 0.05, z, 0.032, 5); }
      mb.pipe(x0, h, z0, x1, h, z1, 0.032, 5);
      ctx.box(bx0, 0, bz0, bx1, h, bz1);
    }
  }
  mb.reset();
}

// ------------------------------------------------------------------ building sites
// Plan: which stage, the volume of the building going up, the crane.
export function planSite(b, lot, rng, Frame) {
  const Fr = Frame.forRect(lot, lot.front);
  const W = Fr.W, D = Fr.D;
  b.fp = { x0: lot.x0, z0: lot.z0, x1: lot.x1, z1: lot.z1 };
  b.floors = 0;
  const area = W * D;
  const dense = b.dt === 'office' || b.dt === 'towers' || b.dt === 'neon' || b.dt === 'entertainment' || b.dt === 'upscale';
  const r = rng.next();
  const stage = area < 160 ? (r < 0.5 ? 'dig' : 'wrap') : r < 0.3 ? 'dig' : r < 0.65 ? 'frame' : 'wrap';
  const fh = 3.3;
  const target = dense ? rng.int(6, 14) : rng.int(3, 7);
  const built = stage === 'dig' ? 0 : stage === 'frame' ? rng.int(2, Math.max(2, Math.min(target, 8))) : target;
  // the building's own rect, set back from the hoarding
  const inset = 1.6;
  const rect = Fr.rect(inset, -D + inset, W - inset, -inset - 1.2);
  b.site = { stage, fh, floors: built, rect, W, D, crane: stage === 'frame' && area > 300 && rng.chance(0.75), cr: rng.next() };
  b.F = Fr;
  const S = b.site;
  if (stage === 'wrap') {
    // the scaffolded volume counts as a solid building (collides, occludes)
    b.cols.push({ t: 0, x0: rect.x0 - 0.9, y0: 0, z0: rect.z0 - 0.9, x1: rect.x1 + 0.9, y1: built * fh + 1.2, z1: rect.z1 + 0.9, m: 0 });
  } else if (stage === 'frame') {
    // the columns stand in the way; the floors are out of reach
    for (const [x, z] of siteColumns(S)) b.cols.push({ t: 0, x0: x - 0.3, y0: 0, z0: z - 0.3, x1: x + 0.3, y1: built * fh, z1: z + 0.3, m: 0 });
  }
  if (S.crane) {
    // the crane mast at a back corner of the building rect
    const c = S.cr < 0.5;
    S.mast = { x: c ? rect.x0 + 1.2 : rect.x1 - 1.2, z: rect.z0 + 1.2 };
    S.craneH = built * fh + rng.range(14, 22);
    S.jib = rng.range(0, Math.PI * 2);
    b.cols.push({ t: 0, x0: S.mast.x - 0.9, y0: 0, z0: S.mast.z - 0.9, x1: S.mast.x + 0.9, y1: S.craneH, z1: S.mast.z + 0.9, m: 0 });
  }
  b.hx = stage === 'dig' ? 0 : built * fh + (S.crane ? S.craneH - built * fh + 3 : 2);
}

function siteColumns(S) {
  const r = S.rect, out = [];
  const nx = Math.max(1, Math.round((r.x1 - r.x0) / 6)), nz = Math.max(1, Math.round((r.z1 - r.z0) / 6));
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) out.push([r.x0 + 0.3 + ((r.x1 - r.x0 - 0.6) * i) / nx, r.z0 + 0.3 + ((r.z1 - r.z0 - 0.6) * j) / nz]);
  return out;
}

// Far-visible: the frame or the wrapped scaffold, and the crane (mb lifted to the lot's pad
// base; the pad's top is CURB over it).
export function siteStatic(b, mb) {
  const S = b.site, r = S.rect, fh = S.fh, H = S.floors * fh;
  const C = 0.14;
  if (S.stage === 'frame' && S.floors > 0) {
    // columns
    mb.reset().mat(L.CONCRETE).hex('#a8a49a');
    for (const [x, z] of siteColumns(S)) mb.box(x - 0.3, 0, z - 0.3, x + 0.3, H + (S.floors < 3 ? 0 : 1.2), z + 0.3);
    // slabs with their edges, the top one carrying a little formwork
    for (let f = 1; f <= S.floors; f++) {
      const y = f * fh;
      mb.mat(L.CONCRETE).hex(f === S.floors ? '#b8b4aa' : '#9e9a90');
      mb.box(r.x0 - 0.1, y - 0.25, r.z0 - 0.1, r.x1 + 0.1, y, r.z1 + 0.1, { bottom: true });
    }
    // the ground slab
    mb.mat(L.CONCRETE).hex('#8e8a82').box(r.x0 - 0.1, 0, r.z0 - 0.1, r.x1 + 0.1, C + 0.08, r.z1 + 0.1);
    // orange safety nets on the edges of the top floors
    mb.mat(L.NETTING).hex('#e88a3a');
    const y0 = Math.max(0, H - 2 * fh) + 0.2;
    mb.box(r.x0 - 0.35, y0, r.z0 - 0.35, r.x1 + 0.35, H + 1.1, r.z1 + 0.35, { top: false, bottom: false });
  } else if (S.stage === 'wrap') {
    const x0 = r.x0 - 0.9, x1 = r.x1 + 0.9, z0 = r.z0 - 0.9, z1 = r.z1 + 0.9, top = H + 1.2;
    // the building inside shows at the top, the scaffold sheets cover the rest
    mb.reset().mat(L.CONCRETE).hex('#b4b0a6').box(r.x0, 0, r.z0, r.x1, H, r.z1);
    { const k = hashF(b.seed, 3); mb.mat(L.NETTING).hex(k < 0.45 ? '#f0f2f0' : k < 0.75 ? '#c8d8e8' : '#c4d0c0'); }
    mb.box(x0, 0.2, z0, x1, top, z1, { bottom: false });
    // ledger lines (scaffold levels) on the sheets
    mb.mat(L.METAL).hex('#6a6e70');
    for (let y = 1.8; y < top; y += 1.8) {
      mb.box(x0 - 0.02, y, z0 - 0.02, x1 + 0.02, y + 0.05, z0).box(x0 - 0.02, y, z1, x1 + 0.02, y + 0.05, z1 + 0.02);
      mb.box(x0 - 0.02, y, z0, x0, y + 0.05, z1).box(x1, y, z0, x1 + 0.02, y + 0.05, z1);
    }
    // a builder's name banner hung on the street side
    const F = b.F, fx = F.W / 2;
    F.use(mb).mat(L.PAINT).hex('#ffffff').box(fx - 3, top - 4, -1.25, fx + 3, top - 1.2, -1.2);
    mb.hex('#1a5aa8').box(fx - 2.8, top - 2.4, -1.26, fx + 2.8, top - 1.5, -1.25, { sides: 4, top: false });
    mb.reset();
  }
  if (S.crane) craneStatic(mb, S);
}

function craneStatic(mb, S) {
  const { x, z } = S.mast, H = S.craneH, j = S.jib;
  const yel = '#e8b81a';
  mb.reset().mat(L.METAL).hex(yel);
  // lattice mast: four chords and cross braces
  const w = 0.8;
  for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) mb.pipe(x + dx * w, 0, z + dz * w, x + dx * w, H, z + dz * w, 0.07, 4);
  for (let y = 0; y < H - 1; y += 2.2) {
    mb.pipe(x - w, y, z - w, x + w, y + 2.2, z - w, 0.04, 3).pipe(x + w, y, z + w, x - w, y + 2.2, z + w, 0.04, 3);
    mb.pipe(x - w, y, z + w, x - w, y + 2.2, z - w, 0.04, 3).pipe(x + w, y, z - w, x + w, y + 2.2, z + w, 0.04, 3);
  }
  // slewing unit, cab, jib and counter-jib
  mb.box(x - 1.1, H, z - 1.1, x + 1.1, H + 1.2, z + 1.1);
  const cj = Math.cos(j), sj = Math.sin(j);
  const at = (a, o, y) => [x + cj * a - sj * o, y, z + sj * a + cj * o];
  const jl = 28, cl = 9;
  for (const o of [-0.6, 0.6]) {
    const [ax, ay, az] = at(0, o, H + 1.2), [bx, by, bz] = at(jl, o * 0.4, H + 1.2);
    mb.pipe(ax, ay, az, bx, by, bz, 0.08, 4);
    const [cx, cy, cz] = at(-cl, o, H + 1.2);
    mb.pipe(ax, ay, az, cx, cy, cz, 0.1, 4);
  }
  const [tx, ty, tz] = at(jl, 0, H + 2.6), [px, py, pz] = at(0, 0, H + 5.5);
  mb.pipe(px, H + 1.2, pz, px, py, pz, 0.12, 4);         // apex
  mb.pipe(px, py, pz, tx, H + 1.4, tz, 0.04, 3);          // tie to the jib tip
  const [qx, qy, qz] = at(-cl, 0, H + 1.4);
  mb.pipe(px, py, pz, qx, qy, qz, 0.04, 3);
  for (let a = 2; a < jl; a += 2) {
    const [ax, ay, az] = at(a, -0.5, H + 1.2), [bx, by, bz] = at(a + 2, 0.5, H + 1.2);
    mb.pipe(ax, ay, az, bx, by, bz, 0.035, 3);
  }
  // counterweight blocks and the cab
  mb.mat(L.CONCRETE).hex('#9a968e');
  const [kx, , kz] = at(-cl + 1, 0, 0);
  mb.box(kx - 1, H + 0.4, kz - 1, kx + 1, H + 1.4, kz + 1);
  mb.mat(L.PAINT).hex('#f0f0ea');
  const [ox, , oz] = at(1.2, 1.1, 0);
  mb.box(ox - 0.6, H + 1.2, oz - 0.6, ox + 0.6, H + 2.6, oz + 0.6);
  // the hook block on its cable, halfway along the jib
  const [hx, , hz] = at(jl * 0.55, 0, 0);
  const hy = Math.max(S.floors * S.fh + 3, H * 0.55);
  mb.mat(L.METAL).hex('#3a3c3e').pipe(hx, hy, hz, hx, H + 1.2, hz, 0.02, 3);
  mb.hex(yel).box(hx - 0.25, hy - 0.6, hz - 0.15, hx + 0.25, hy, hz + 0.15);
  mb.reset();
}

// Near: hoarding with its gate, the stage's ground work and machines, cabins, lamps.
// ctx stands on the lot's pad top (ctx.stand).
export function siteDetail(b, ctx, rng) {
  const mb = ctx.mb, S = b.site, F = b.F, W = F.W, D = F.D;
  mb.reset().mat(L.DIRT, 0, 1).hex('#ffffff').flat(b.fp.x0, b.fp.z0, b.fp.x1, b.fp.z1, 0.012, 4);
  // hoarding: steel panels, the builder's colours, a gate on the street side
  const band = rng.pick(['#2a8a4a', '#1a5aa8', '#d84a2a', '#2a2a2a']);
  const gw = Math.min(5, W * 0.4), g0 = W / 2 - gw / 2, g1 = W / 2 + gw / 2;
  const panel = (x0, z0, x1, z1) => {
    const a = Math.min(x0, x1), c = Math.max(x0, x1), d0 = Math.min(z0, z1), d1 = Math.max(z0, z1);
    F.use(mb).mat(L.CORRUGATED).hex('#ecece6').box(a, 0, d0, c, 3.0, d1);
    mb.mat(L.PAINT).hex(band).box(a - 0.006, 0.0, d0 - 0.006, c + 0.006, 0.3, d1 + 0.006, { top: false }).box(a - 0.006, 2.6, d0 - 0.006, c + 0.006, 2.8, d1 + 0.006, { top: false });
    F.box(ctx, a, 0, d0, c, 3.0, d1);
  };
  panel(0.1, -0.15, g0, -0.05);
  panel(g1, -0.15, W - 0.1, -0.05);
  panel(0.1, -D + 0.1, W - 0.1, -D + 0.2);
  panel(0.1, -D + 0.1, 0.2, -0.05);
  panel(W - 0.2, -D + 0.1, W - 0.1, -0.05);
  // folding mesh gate, partly open
  F.use(mb).mat(L.CHAINLINK, 0, F_CUTOUT).hex('#d8dcd8').box(g0, 0.05, -0.12, g0 + gw * 0.45, 2.6, -0.08);
  F.box(ctx, g0, 0, -0.12, g0 + gw * 0.45, 2.6, -0.08);
  // notice boards on the hoarding: the plan, the safety slogan, the permit
  F.use(mb).mat(L.WHITE).hex('#f4f4f0').box(0.8, 1.0, -0.05, 2.2, 2.1, 0.03);
  mb.mat(L.PAINT).hex('#2a8a4a').box(0.8, 1.9, 0.031, 2.2, 2.1, 0.034, { sides: 4 });
  mb.mat(L.WHITE).hex('#ffffff').box(W - 2.6, 1.2, -0.05, W - 1.0, 2.2, 0.03);
  mb.mat(L.PAINT).hex('#e8c020').box(W - 2.6, 2.05, 0.031, W - 1.0, 2.2, 0.034, { sides: 4 });
  mb.reset();
  // red warning lamps along the top of the hoarding (lit at night)
  for (const x of [0.4, W / 2 - gw / 2 - 0.3, W / 2 + gw / 2 + 0.3, W - 0.4]) {
    F.use(mb).mat(L.WHITE, 2.4, F_ALWAYS).hex('#ff3a20').box(x - 0.07, 3.0, -0.17, x + 0.07, 3.14, -0.03);
    F.light(ctx, x, 3.07, -0.1, RED_LAMP, 0.5, 3, 0.15, { pool: 0, halo: 0.4, haloI: 0.7 });
  }
  mb.reset();
  if (S.stage === 'dig') digStage(ctx, b, rng);
  else if (S.stage === 'frame') frameStage(ctx, b, rng);
  else wrapStage(ctx, b, rng);
  // the site office: two cabins stacked, with an outside stair, if there is room by the gate
  if (W > 12 && D > 12) {
    const cx0 = W - 4.6, cx1 = W - 0.6, cz0 = -3.6, cz1 = -1.4;
    F.use(mb).mat(L.CORRUGATED).hex('#e4e4dc').box(cx0, 0, cz0, cx1, 2.5, cz1);
    mb.box(cx0, 2.5, cz0, cx1, 5.0, cz1).mat(L.METAL).hex('#8a8c88').box(cx0 - 0.02, 2.46, cz0 - 0.02, cx1 + 0.02, 2.54, cz1 + 0.02, { bottom: true });
    mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#506070').box(cx0 + 0.5, 1.1, cz1, cx0 + 1.8, 1.9, cz1 + 0.01, { sides: 4 }).box(cx0 + 0.5, 3.6, cz1, cx0 + 1.8, 4.4, cz1 + 0.01, { sides: 4 });
    mb.mat(L.WHITE, 1.4, 0, 0.12).hex('#fff4dc').box(cx0 + 2.4, 3.7, cz1, cx0 + 3.4, 4.3, cz1 + 0.01, { sides: 4 });
    F.box(ctx, cx0, 0, cz0, cx1, 5.0, cz1);
    mb.reset();
  }
  // portable toilets and a water tank by the side hoarding
  F.use(mb).mat(L.PAINT).hex('#3a7ad8').box(0.5, 0, -2.4, 1.4, 2.3, -1.5);
  mb.hex('#3a7ad8').box(1.5, 0, -2.4, 2.4, 2.3, -1.5);
  mb.hex('#f0f0ea').box(0.5, 2.3, -2.4, 2.4, 2.38, -1.5);
  F.box(ctx, 0.5, 0, -2.4, 2.4, 2.38, -1.5);
  mb.reset();
  // cones and barriers at the gate, out on the pavement edge
  for (let i = 0; i < 3; i++) trafficCone(mb, F.wx(g0 + 0.5 + i * (gw - 1) / 2, 0.55), F.wz(g0 + 0.5 + i * (gw - 1) / 2, 0.55));
  barrier(ctx, F.wx(g1 + 0.75, 0.55), F.wz(g1 + 0.75, 0.55), F.yaw, 0.02);
  // work lamp on a tripod
  const [lx, lz] = [F.wx(W / 2, -D / 2), F.wz(W / 2, -D / 2)];
  if (S.stage !== 'wrap') {
    mb.at(lx, 0, lz, 0).mat(L.METAL).hex('#e8c020');
    mb.beam(0, 0, -0.3, 0, 2.4, 0, 0.04, 0.04).beam(0.26, 0, 0.15, 0, 2.4, 0, 0.04, 0.04).beam(-0.26, 0, 0.15, 0, 2.4, 0, 0.04, 0.04);
    mb.mat(L.WHITE, 2.6, 0, 0.1).hex('#fff4e0').box(-0.25, 2.4, -0.1, 0.25, 2.65, 0.1);
    mb.reset();
    ctx.seg(lx, lz, lx, lz, 0, 2.4, 0.2);
    ctx.light(lx, 2.5, lz, '#fff0d8', 1.8, 10, 0.1, { pool: 4, halo: 0.5 });
  }
}

function digStage(ctx, b, rng) {
  const mb = ctx.mb, S = b.site, r = S.rect, F = b.F;
  // foundations: formwork boxes for the footings with rebar cages sticking out, a levelled
  // gravel bed, a piling rig, an excavator, spoil heaps and a dump truck at the gate
  mb.reset().mat(L.GRAVEL).hex('#a8a090').flat(r.x0, r.z0, r.x1, r.z1, 0.02, 3);
  for (const [x, z] of siteColumns(S)) {
    mb.mat(L.WOOD).hex('#c8a878').box(x - 0.55, 0, z - 0.55, x + 0.55, 0.5, z + 0.55);
    mb.mat(L.METAL).hex('#7a4a2a');
    for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [0.2, 0.2], [-0.2, 0.2]]) mb.pipe(x + dx, 0.5, z + dz, x + dx, 1.5, z + dz, 0.016, 3);
    ctx.box(x - 0.55, 0, z - 0.55, x + 0.55, 0.5, z + 0.55);
  }
  // the piling rig: a tall lattice leader on a crawler
  const px = r.x0 + (r.x1 - r.x0) * rng.range(0.25, 0.75), pz = r.z0 + (r.z1 - r.z0) * rng.range(0.25, 0.75);
  const ph = rng.range(12, 17), col = '#e8b81a';
  mb.mat(L.METAL).hex('#2a2a2a').box(px - 1.4, 0, pz - 1.8, px - 0.8, 0.7, pz + 1.8).box(px + 0.8, 0, pz - 1.8, px + 1.4, 0.7, pz + 1.8);
  mb.mat(L.PAINT).hex(col).rbox(px - 1.2, 0.7, pz - 1.4, px + 1.2, 2.2, pz + 1.0, 0.1, 2, 0.04);
  mb.mat(L.METAL).hex(col);
  for (const [dx, dz] of [[-0.3, 1.1], [0.3, 1.1], [-0.3, 1.6], [0.3, 1.6]]) mb.pipe(px + dx, 0.6, pz + dz, px + dx, ph, pz + dz, 0.05, 4);
  for (let y = 1; y < ph - 1; y += 1.4) mb.pipe(px - 0.3, y, pz + 1.1, px + 0.3, y + 1.4, pz + 1.6, 0.03, 3);
  mb.pipe(px, 2.2, pz - 0.6, px, ph * 0.7, pz + 1.3, 0.07, 4);
  ctx.box(px - 1.4, 0, pz - 1.8, px + 1.4, 2.2, pz + 1.8);
  mb.reset();
  // excavator and spoil heaps toward the back
  excavator(ctx, F.wx(F.W * 0.3, -F.D + 3.2), F.wz(F.W * 0.3, -F.D + 3.2), F.yaw + rng.range(-0.6, 0.6), rng);
  mb.mat(L.DIRT).hex('#8a7254').blob(F.wx(F.W - 2.2, -F.D + 2.2), 0.2, F.wz(F.W - 2.2, -F.D + 2.2), 1.7, 1.0, 1.4, 7, 4, 0, 1);
  mb.hex('#7a6448').blob(F.wx(F.W - 3.6, -F.D + 1.9), 0.15, F.wz(F.W - 3.6, -F.D + 1.9), 1.2, 0.7, 1.1, 7, 4, 0, 1);
  mb.reset();
  for (const [hx, hz, r, y] of [[F.W - 2.2, -F.D + 2.2, 1.15, 0.95], [F.W - 3.6, -F.D + 1.9, 0.8, 0.6]]) { const X = F.wx(hx, hz), Z = F.wz(hx, hz); ctx.seg(X, Z, X, Z, 0, y, r); }
  if (F.W > 9) vehicle(ctx, F.wx(F.W / 2 + 1.2, -3.4), F.wz(F.W / 2 + 1.2, -3.4), F.yaw + Math.PI / 2, 'truck', rng);
}

function frameStage(ctx, b, rng) {
  const mb = ctx.mb, S = b.site, r = S.rect, F = b.F;
  // rebar sticking up from the top columns, material piles, a concrete mixer at the gate
  mb.reset().mat(L.METAL).hex('#7a4a2a');
  const H = S.floors * S.fh - (S.floors < 3 ? 1.2 : 0);   // (where the columns end, below)
  for (const [x, z] of siteColumns(S)) {
    for (const [dx, dz] of [[-0.18, -0.18], [0.18, -0.18], [0.18, 0.18], [-0.18, 0.18]]) mb.pipe(x + dx, H + 0.9, z + dz, x + dx, H + 2.1, z + dz, 0.016, 3);
  }
  // rebar bundles and pipes on timbers
  for (let i = 0; i < 2; i++) {
    const x = F.wx(1.2 + i * 2.2, -F.D + 1.0), z = F.wz(1.2 + i * 2.2, -F.D + 1.0);
    mb.mat(L.WOOD).hex('#8a6a4a').box(x - 0.9, 0, z - 0.4, x - 0.8, 0.12, z + 0.4).box(x + 0.8, 0, z - 0.4, x + 0.9, 0.12, z + 0.4);
    mb.mat(L.METAL).hex(i ? '#8a8e92' : '#7a4a2a').box(x - 1.4, 0.12, z - 0.3, x + 1.4, 0.4, z + 0.3);
  }
  mb.reset();
  // a temporary stair tower up the side of the frame
  const sx = r.x1 + 0.5, sz0 = r.z0 + 1, sz1 = sz0 + 2.4;
  mb.mat(L.METAL).hex('#8a8e92');
  for (const [x, z] of [[sx, sz0], [sx + 1.2, sz0], [sx, sz1], [sx + 1.2, sz1]]) if (x < b.fp.x1 - 0.3) mb.pipe(x, 0, z, x, H + 1, z, 0.03, 4);
  mb.reset();
  if (rng.chance(0.7)) vehicle(ctx, F.wx(F.W / 2 - 1, -3.4), F.wz(F.W / 2 - 1, -3.4), F.yaw + Math.PI / 2, 'truck', rng);
}

function wrapStage(ctx, b, rng) {
  const mb = ctx.mb, S = b.site, r = S.rect, F = b.F;
  // scaffold standards at street level (the sheets start above head height on the front),
  // a goods hoist and a pedestrian roof over the gate
  mb.reset().mat(L.METAL).hex('#7a7e80');
  const x0 = r.x0 - 0.9, x1 = r.x1 + 0.9, z0 = r.z0 - 0.9, z1 = r.z1 + 0.9;
  for (let x = x0; x <= x1 + 0.01; x += 1.8) for (const z of [z0, z1]) mb.pipe(x, 0, z, x, 2.2, z, 0.025, 4);
  for (let z = z0; z <= z1 + 0.01; z += 1.8) for (const x of [x0, x1]) mb.pipe(x, 0, z, x, 2.2, z, 0.025, 4);
  // hoist mast and cage on the front
  const hx = F.W / 2 + 2, hz = -1.6;
  F.use(mb).mat(L.METAL).hex('#e8b81a').box(hx - 0.3, 0, hz - 0.3, hx + 0.3, S.floors * S.fh + 2, hz + 0.3);
  mb.mat(L.CHAINLINK, 0, F_CUTOUT).hex('#d8dcd8').box(hx - 1.1, 0.2, hz - 0.9, hx - 0.3, 2.4, hz + 0.9);
  F.box(ctx, hx - 1.1, 0, hz - 0.9, hx + 0.3, 2.4, hz + 0.9);
  mb.reset();
  void rng;
}

// a tracked excavator (local: tracks along z), arm reaching out to +z
function excavator(ctx, x, z, yaw, rng) {
  const mb = ctx.mb;
  const col = rng.pick(['#e8b81a', '#e8b81a', '#e86a1a', '#f0f0ea']);
  mb.at(x, 0, z, yaw).mat(L.METAL).hex('#2a2a2a');
  mb.box(-1.3, 0, -1.8, -0.7, 0.7, 1.8).box(0.7, 0, -1.8, 1.3, 0.7, 1.8);
  mb.hex('#3a3a3a').box(-0.7, 0.3, -1.0, 0.7, 0.7, 1.0);
  mb.mat(L.PAINT).hex(col).rbox(-1.2, 0.7, -1.6, 1.2, 1.7, 1.2, 0.12, 2, 0.05);
  mb.hex('#3a3c3e').box(-1.15, 0.75, -1.7, 1.15, 1.6, -1.4);       // counterweight
  mb.hex(col).rbox(0.15, 1.7, 0.1, 1.15, 2.9, 1.2, 0.08, 2, 0.04, false);   // cab
  mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#405060').box(0.2, 2.0, 1.2, 1.1, 2.75, 1.21, { sides: 4 });
  mb.mat(L.PAINT).hex(col);
  mb.beam(-0.3, 1.6, 0.8, -0.3, 3.6, 3.0, 0.32, 0.4);            // boom
  mb.beam(-0.3, 3.6, 3.0, -0.3, 1.2, 4.6, 0.26, 0.3);            // stick
  mb.mat(L.METAL).hex('#4a4a4a').box(-0.8, 0.2, 4.4, 0.2, 1.1, 5.2);   // bucket
  mb.reset();
  ctx.box(x - 1.6, 0, z - 1.6, x + 1.6, 2.9, z + 1.6);
  // (the bucket and the stick over it, out in front)
  { const c = Math.cos(yaw), s = Math.sin(yaw), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c], [ax, az] = at(-0.3, 4.2), [bx, bz] = at(-0.3, 4.85); ctx.seg(ax, az, bx, bz, 0, 1.6, 0.45); }
}

