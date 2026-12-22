// Stair streets (kaidan): alleys up a steep slope are built as long flights of stone steps
// between the two junctions, with low cheek walls along the sides and a handrail down the
// middle. terrain.js decides which alleys (edge.stair) and gives their walkable surface
// (T.stairH: n treads, n + 1 equal risers, the junctions flat).
import { L } from '../gfx/textures.js';
import { hashF } from '../core/rng.js';

// the frame of a stair edge: along a (s0..s1), across o (from the centre line)
function frame(e) {
  const r = e.road, ax = r.axis === 'x';
  const P = (a, o) => (ax ? [a, r.c + o] : [r.c + o, a]);
  const n = e.stairN, L0 = e.s1 - e.s0, tl = L0 / n, d = e.h1 - e.h0;
  const H = (k) => e.h0 + (d * k) / (n + 1);               // tread k = 1..n (0, n + 1: the junctions)
  const ramp = (a) => e.h0 + (d * (a - e.s0)) / L0;
  return { r, ax, P, n, tl, d, H, ramp, hw: r.w / 2 };
}

// Far-visible: treads, risers and cheek walls, in world coordinates (no lift).
export function stairStatic(mb, e, fl) {
  const F = frame(e), { P, n, tl, H, hw } = F;
  const s0 = e.s0, ax = F.ax;
  const lf = mb.liftFn, lo = { tess: mb.liftTess, top: mb.liftTop };
  mb.setLift(null);
  mb.reset().white();
  const CW = 0.2;                                           // cheek wall width
  const i0 = -hw + CW, i1 = hw - CW;
  // a horizontal quad over [a0, a1] x [o0, o1] at y, facing up
  const flat = (a0, a1, o0, o1, y, u) => {
    const p00 = P(a0, o0), p10 = P(a1, o0), p11 = P(a1, o1), p01 = P(a0, o1);
    if (ax) mb.quad(p00[0], y, p00[1], p01[0], y, p01[1], p11[0], y, p11[1], p10[0], y, p10[1], 0, u, (o1 - o0) / 2, u + (a1 - a0) / 2);
    else mb.quad(p00[0], y, p00[1], p10[0], y, p10[1], p11[0], y, p11[1], p01[0], y, p01[1], u, 0, u + (a1 - a0) / 2, (o1 - o0) / 2);
  };
  // a vertical face across the stair at a, from y0 to y1, facing -a (fwd false) or +a
  const riser = (a, o0, o1, y0, y1, facePlus) => {
    const p0 = P(a, o0), p1 = P(a, o1);
    // facing +a: on the x axis +x, on the z axis +z
    const plusFirst = ax ? !facePlus : facePlus;
    if (plusFirst) mb.quad(p0[0], y0, p0[1], p1[0], y0, p1[1], p1[0], y1, p1[1], p0[0], y1, p0[1], 0, 0, (o1 - o0) / 2, (y1 - y0) / 2);
    else mb.quad(p1[0], y0, p1[1], p0[0], y0, p0[1], p0[0], y1, p0[1], p1[0], y1, p1[1], 0, 0, (o1 - o0) / 2, (y1 - y0) / 2);
  };
  const up = F.d > 0;                                       // rising toward s1: risers face -a
  // treads and risers (stone), a slightly darker nosing band on each tread
  for (let k = 1; k <= n; k++) {
    const a0 = s0 + (k - 1) * tl, a1 = s0 + k * tl, y = H(k), yPrev = H(k - 1);
    mb.mat(L.STONE_PATH, 0, fl).hex(hashF(e.id, k) < 0.5 ? '#c4bcae' : '#bcb4a6');
    flat(a0, a1, i0, i1, y, k * 0.37);
    mb.mat(L.CONCRETE, 0, fl).hex('#a8a296');
    riser(a0, i0, i1, Math.min(y, yPrev) - 0.02, Math.max(y, yPrev), !up);
  }
  // the last riser up (or down) to the far junction
  mb.mat(L.CONCRETE, 0, fl).hex('#a8a296');
  riser(e.s1, i0, i1, Math.min(H(n), H(n + 1)) - 0.02, Math.max(H(n), H(n + 1)), up);
  // cheek walls: a stepped concrete kerb along each side, 0.22 over the treads, down to
  // well under the slope beside it
  mb.mat(L.CONCRETE, 0, fl).hex('#aaa49a');
  for (const sg of [-1, 1]) {
    const o0 = sg < 0 ? -hw : hw - CW, o1 = sg < 0 ? -hw + CW : hw;
    for (let k = 1; k <= n; k++) {
      const a0 = s0 + (k - 1) * tl, a1 = s0 + k * tl;
      const y1 = H(k) + 0.22, y0 = Math.min(F.ramp(a0), F.ramp(a1), H(k)) - 0.5;
      const [xa, za] = P(a0, o0), [xb, zb] = P(a1, o1);
      mb.box(Math.min(xa, xb), y0, Math.min(za, zb), Math.max(xa, xb), y1, Math.max(za, zb), { bottom: false });
    }
  }
  mb.reset();
  mb.setLift(lf, lo);
}

// Near: the handrail (with breaks to cross over), its posts and colliders,
// and a lamp at the top. ctx without lift.
export function stairNear(ctx, e) {
  const F = frame(e), { P, n, tl, H } = F;
  const mb = ctx.mb;
  const L0 = e.s1 - e.s0;
  mb.reset().mat(L.METAL).hex('#8c949a');
  // A wide flight has it down the middle, a narrow one along the side with fewer house doors,
  // on the cheek wall: two people can still pass.
  const mid = F.hw >= 1.65, T = ctx.city.terrain;
  // does the plot beside the stair at (a, side) open onto it?
  const doorAt = (a, sg) => {
    const [x, z] = P(a, sg * (F.hw + 0.3)), l = T.lotAt(x, z);
    if ((e.doorAs || []).some((d, i) => e.doorSide[i] === sg && Math.abs(d - a) < 0.9)) return true;
    return !!(l && l.b && l.front === (F.ax ? (sg < 0 ? 's' : 'n') : (sg < 0 ? 'e' : 'w')));
  };
  let side = 0, cut = null;
  if (!mid) {
    const N = Math.ceil(L0 / 0.5), count = [-1, 1].map((sg) => { let k = 0; for (let q = 0; q <= N; q++) if (doorAt(e.s0 + (L0 * q) / N, sg)) k++; return k; });
    side = count[0] < count[1] ? -1 : count[1] < count[0] ? 1 : hashF(e.id, 9) < 0.5 ? -1 : 1;
    cut = (a) => doorAt(a, side);
  }
  const off = side * (F.hw - 0.1), up = mid ? 0 : 0.2;      // (on top of the cheek wall)
  // runs of at most 9 m, 1.4 m gaps (and none in the first and last metre)
  const runs = [];
  if (mid) for (let a = e.s0 + 1.0; a < e.s1 - 1.6;) {
    const b = Math.min(e.s1 - 1.0, a + 9);
    if (b - a > 1.5) runs.push([a, b]);
    a = b + 1.4;
  } else {
    let a0 = null;
    for (let a = e.s0 + 0.9; a < e.s1 - 0.8; a += 0.3) { if (cut(a)) { if (a0 !== null && a - 0.4 - a0 > 1.5) runs.push([a0, a - 0.4]); a0 = null; } else if (a0 === null) a0 = a + (runs.length ? 0.2 : 0); }
    if (a0 !== null && e.s1 - 0.9 - a0 > 1.5) runs.push([a0, e.s1 - 0.9]);
  }
  // and a gap in front of each door that opens onto the stair (plan.js)
  if (mid) for (const ad of e.doorAs || []) {
    for (let i = runs.length - 1; i >= 0; i--) {
      const [a, b] = runs[i];
      if (b <= ad - 1.1 || a >= ad + 1.1) continue;
      runs.splice(i, 1, ...[[a, ad - 1.1], [ad + 1.1, b]].filter(([p, q]) => q - p > 1.5));
    }
  }
  // the tread height under a point along the stair
  const tread = (a) => H(Math.min(n, Math.max(1, Math.floor((a - e.s0) / tl) + 1)));
  for (const [a, b] of runs) {
    const ya = F.ramp(a) + 0.86, yb = F.ramp(b) + 0.86;
    const [xa, za] = P(a, off), [xb, zb] = P(b, off);
    mb.pipe(xa, ya, za, xb, yb, zb, 0.024, 6);
    // posts every ~2.4 m, standing on their treads
    const np = Math.max(1, Math.round((b - a) / 2.4));
    for (let q = 0; q <= np; q++) {
      const t = a + ((b - a) * q) / np, [x, z] = P(t, off);
      const y0 = tread(t) + up, y1 = F.ramp(t) + 0.86;
      mb.pipe(x, y0, z, x, y1, z, 0.022, 6);
    }
    // a lower rail for children
    mb.pipe(xa, F.ramp(a) + 0.58, za, xb, F.ramp(b) + 0.58, zb, 0.018, 5);
    const ylo = Math.min(tread(a), tread(b)), yhi = Math.max(ya, yb);
    ctx.seg(xa, za, xb, zb, ylo, yhi, 0.06);
  }
  // a lamp on a short post at each end (on the left side looking up)
  if (L0 > 14) {
    for (const end of [0, 1]) {
      const a = end ? e.s1 - 0.6 : e.s0 + 0.6, o = (F.hw - 0.1) * (side ? -side : hashF(e.id, 5) < 0.5 ? 1 : -1);
      const [x, z] = P(a, o);
      const y = tread(a) + 0.22;
      mb.mat(L.METAL).hex('#4a4e52').cyl(x, y, z, 0.05, 0.05, 2.9, 6, 0);
      ctx.box(x - 0.06, y - 0.3, z - 0.06, x + 0.06, y + 2.9, z + 0.06);
      mb.mat(L.WHITE, 1.6, 0, 0.08).hex('#fff2dc').box(x - 0.12, y + 2.9, z - 0.12, x + 0.12, y + 3.15, z + 0.12);
      ctx.light(x, y + 3.0, z, '#ffe8c8', 1.6, 9, 0.08, { pool: 3.2, groundY: tread(a) - 0.14, halo: 0.35, haloI: 0.35 });
    }
  }
  mb.reset();
}
