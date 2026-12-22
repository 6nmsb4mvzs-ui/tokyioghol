// Details that come with building on a slope: entrance steps from the pavement up to a
// raised building pad, railings or block walls along pad edges high above the street, and
// weep holes along the foot of tall retaining walls. Near tier: real geometry and colliders.
import { L } from '../gfx/textures.js';
import { hashF } from '../core/rng.js';

const CURB = 0.14;
const RISE = 0.18, TREAD = 0.3;
// the four lot edges: start, end (counter-clockwise seen from above), outward normal
function edges(lot) {
  return {
    n: [lot.x1, lot.z0, lot.x0, lot.z0, 0, -1],
    e: [lot.x1, lot.z1, lot.x1, lot.z0, 1, 0],
    s: [lot.x0, lot.z1, lot.x1, lot.z1, 0, 1],
    w: [lot.x0, lot.z0, lot.x0, lot.z1, -1, 0],
  };
}
// axis-aligned box between two points of a lot edge frame: along [a, b] (metres from the
// edge start), out [o0, o1] (metres from the edge, outward), height [y0, y1]
function edgeBox(E, a, b, o0, o1) {
  const [ax, az, bx, bz, nx, nz] = E;
  const len = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / len, tz = (bz - az) / len;
  const xs = [ax + tx * a + nx * o0, ax + tx * b + nx * o1], zs = [az + tz * a + nz * o0, az + tz * b + nz * o1];
  return [Math.min(xs[0], xs[1]), Math.min(zs[0], zs[1]), Math.max(xs[0], xs[1]), Math.max(zs[0], zs[1])];
}

// The treads of an entrance flight along the edge F from a landing around mid: each as
// [a, b, height, ground], and how far above the pavement the last one stands where the plot
// ends before the flight does. On a narrow plot steeper, or down the other way.
function flightRun(F, len, mid, dir, h, top, g, W, outside) {
  const plan = (d, rise, tread) => {
    const m = Math.max(2, Math.round(h / rise)), q = h / m, out = [];
    let s = mid + d * 0.6, y = top, gnd = g;
    while (out.length < 30) {
      const s1 = s + d * tread, a = Math.min(s, s1), b = Math.max(s, s1), [x0, z0, x1, z1] = edgeBox(F, a, b, 0.06, 0.06 + W);
      gnd = Math.min(outside(x0, z0), outside(x1, z1));
      if (y - q <= gnd + q * 0.5) return { out, s, y, gap: 0, d };
      if (s1 < 0.3 || s1 > len - 0.3) break;
      y -= q; out.push([a, b, y, gnd]); s = s1;
    }
    return { out, s, y, gap: y - gnd, gnd, d };
  };
  let run = null;
  for (const [rise, tread] of [[RISE, TREAD], [0.2, 0.28], [0.22, 0.26], [0.24, 0.25]]) {
    for (const d of [dir, -dir]) { const q = plan(d, rise, tread); if (!run || q.gap < run.gap - 0.02) run = q; }
    if (run.gap < 0.3) break;
  }
  return run;
}
// what a flight takes up on the pavement, with room at its foot
function flightZone(F, mid, run, W) {
  const a = run.d > 0 ? mid - 0.6 : run.s - 0.9, b = run.d > 0 ? run.s + 0.9 : mid + 0.6;
  return edgeBox(F, a, b, 0, run.gap >= 0.3 ? W + 1.4 : 0.06 + W);
}
const outsideOf = (city, lot) => (x, z) => {
  const T = city.terrain, o = T.lotAt(x, z, -0.001);
  return o && o !== lot ? o.pad + CURB : T.groundY(x, z, city.slabCut(x, z));
};
// where along the front the entrance steps start: at the middle, or before a house's own door
// (its garden behind the wall is often too narrow to walk along)
function headOf(lot, F, len) {
  const v = lot.b.type === 'house' && lot.b.front === lot.front ? lot.b.venue : null;
  if (!v || !v.doors[0]) return len / 2;
  const [ax, az, bx, bz] = F, d = v.doors[0], dc = (d.x0 + d.x1) / 2;
  const t = ((v.F.wx(dc, 0) - ax) * (bx - ax) + (v.F.wz(dc, 0) - az) * (bz - az)) / len;
  return Math.max(0.9, Math.min(len - 0.9, t));
}
// The same for a plot whose own detail another chunk builds (null without steps; in an alley
// they may have moved along a little: slopeDetail)
export function stepsZone(city, lot) {
  if (!lot.b || lot.pad === undefined || !lot.touch || !lot.touch[lot.front] || (lot.b.venues || []).some((v) => v.stoop)) return null;
  const F = edges(lot)[lot.front], [ax, az, bx, bz, nx, nz] = F, outside = outsideOf(city, lot), top = lot.pad + CURB;
  const len = Math.hypot(bx - ax, bz - az), mid = headOf(lot, F, len), mx = ax + ((bx - ax) * mid) / len, mz = az + ((bz - az) * mid) / len, g = outside(mx + nx * 0.35, mz + nz * 0.35), h = top - g;
  if (!(h > 0.22 && h < 4 && len > 4)) return null;
  if (h <= 0.8) { const w = Math.min(2.2, len * 0.3, 2 * (Math.min(mid, len - mid) - 0.1)); return edgeBox(F, mid - w / 2, mid + w / 2, 0, 0.8 + (Math.max(2, Math.round(h / RISE)) - 1) * TREAD); }
  const rd = city.terrain.find(mx + nx * 0.4, mz + nz * 0.4), W = rd && rd.road && rd.road.w < 3 ? 0.8 : 1.05;
  const dir = outside(bx + nx * 0.6, bz + nz * 0.6) > outside(ax + nx * 0.6, az + nz * 0.6) ? 1 : -1;
  return flightZone(F, mid, flightRun(F, len, mid, dir, h, top, g, W, outside), W);
}

export function slopeDetail(city, lot, ctx) {
  const T = city.terrain;
  if (lot.pad === undefined) return;
  const top = lot.pad + CURB, mb = ctx.mb;
  const E = edges(lot);
  const outside = outsideOf(city, lot);
  // a building wall right at the edge point (x, z) with outward normal (nx, nz): this lot's,
  // or the one on the lot outside
  const inShell = (b, px, pz) => b && b.shells.some((t) => px > t.x0 - 0.03 && px < t.x1 + 0.03 && pz > t.z0 - 0.03 && pz < t.z1 + 0.03);
  const walled = (x, z, nx, nz, other) => inShell(lot.b, x - nx * 0.15, z - nz * 0.15) || inShell((other || T.lotAt(x + nx * 0.06, z + nz * 0.06, -0.001) || {}).b, x + nx * 0.06, z + nz * 0.06);
  const dt = lot.dtype;
  const homely = dt === 'residential' || dt === 'suburb' || dt === 'alt' || dt === 'oldtown' || dt === 'mixed' || dt === 'shotengai' || dt === 'seaside';
  let stepAt = null, land = null;
  const stoops = ((lot.b && lot.b.venues) || []).filter((v) => v.stoop);
  if (stoops.length) {
    // the venues' own stoops are the way up (see buildings.js stoop): no second flight, and
    // the railing along the front leaves gaps for them
    const [ax, az, bx, bz] = E[lot.front];
    const len = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / len, tz = (bz - az) / len;
    stepAt = stoops.map((v) => {
      const at = (x) => (v.Fp.wx(x, 0) - ax) * tx + (v.Fp.wz(x, 0) - az) * tz;
      return [Math.min(at(v.stoop.x0), at(v.stoop.x1)), Math.max(at(v.stoop.x0), at(v.stoop.x1))];
    });
  } else if (lot.b && lot.touch[lot.front]) {
    // --- entrance steps at the middle of the front, if the pad stands above the pavement
    const F = E[lot.front], [ax, az, bx, bz, nx, nz] = F;
    const len = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / len, tz = (bz - az) / len;
    let mid = headOf(lot, F, len);
    const mx = ax + tx * mid + nx * 0.35, mz = az + tz * mid + nz * 0.35;
    const g = outside(mx, mz), h = top - g;
    lot.rise = h; lot.gateAt = null;
    if (h > 0.22 && h < 4 && len > 4) {
      mb.setLift(null).reset();
      const n = Math.max(2, Math.round(h / RISE)), r = h / n;
      const sh = hashF(lot.id, 7, 3);
      const stone = homely ? (sh < 0.5 ? '#a9a59c' : '#b5aea0') : '#a4a29c';
      const gA = outside(ax + nx * 0.6, az + nz * 0.6), gB = outside(bx + nx * 0.6, bz + nz * 0.6);
      let dir = gB > gA ? 1 : -1;
      const rd = T.find(ax + tx * mid + nx * 0.4, az + tz * mid + nz * 0.4), W = rd && rd.road && rd.road.w < 3 ? 0.8 : 1.05;   // (a narrow alley keeps room to pass)
      // in an alley: not right across from other steps, where nobody would get through
      if (rd && rd.road && rd.road.w <= 3.4) {
        const w = Math.min(1.1, len * 0.15);
        const fits = (m, d) => {
          const a = h <= 0.8 ? m - w : d > 0 ? m - 0.6 : m - 0.6 - (n - 1) * TREAD, b = h <= 0.8 ? m + w : d > 0 ? m + 0.6 + (n - 1) * TREAD : m + 0.6;
          if (a < 0.25 || b > len - 0.25) return false;
          const q = edgeBox(F, a, b, 0.06, h <= 0.8 ? 0.06 + (n - 1) * TREAD : 0.06 + W);
          return ctx.roomFor(q[0], q[1], q[2], q[3]);
        };
        find: for (let k = 0; k < len / 2; k += 0.6) for (const s of k ? [1, -1] : [1]) for (const d of [dir, -dir]) if (fits(mid + s * k, d)) { mid += s * k; dir = d; break find; }
      }
      if (h <= 0.8) {
        // a short flight straight out onto the pavement
        const w = Math.min(2.2, len * 0.3, 2 * (Math.min(mid, len - mid) - 0.1)), a = mid - w / 2, b = mid + w / 2;
        ctx.keepFree(edgeBox(F, a, b, 0, 0.8 + (n - 1) * TREAD));
        land = [a, b];
        for (let k = 1; k < n; k++) {
          const [x0, z0, x1, z1] = edgeBox(F, a, b, 0.06, 0.06 + (n - k) * TREAD);
          const y1 = g + k * r, y0 = Math.min(g, outside(x0, z0), outside(x1, z1)) - 0.12;
          mb.mat(L.CONCRETE).hex(stone).box(x0, y0, z0, x1, y1, z1);
          ctx.box(x0, y0, z0, x1, y1, z1);
        }
        stepAt = [[a, b]];
      } else {
        // taller pads: a flight along the wall, down from a landing at the door toward the
        // higher end of the pavement, with a handrail on the open side
        const land0 = mid - 0.6, land1 = mid + 0.6;
        const [lx0, lz0, lx1, lz1] = edgeBox(F, land0, land1, 0.06, 0.06 + W);
        const lyb = Math.min(outside(lx0, lz0), outside(lx1, lz1)) - 0.12;
        mb.mat(L.CONCRETE).hex(stone).box(lx0, lyb, lz0, lx1, top, lz1);
        ctx.box(lx0, lyb, lz0, lx1, top, lz1);
        const run = flightRun(F, len, mid, dir, h, top, g, W, outside);
        const s = run.s, turn = run.gap >= 0.3;
        dir = run.d;
        const rail = [];
        for (const [a, b, y, gnd] of run.out) {
          const [x0, z0, x1, z1] = edgeBox(F, a, b, 0.06, 0.06 + W);
          mb.mat(L.CONCRETE).hex(stone).box(x0, gnd - 0.12, z0, x1, y, z1);
          ctx.box(x0, gnd - 0.12, z0, x1, y, z1);
          if (!turn || Math.abs((a + b) / 2 - s) > 1) rail.push([ax + tx * (a + b) / 2 + nx * (W - 0.02), y, az + tz * (a + b) / 2 + nz * (W - 0.02)]);
        }
        if (turn) {
          const m = Math.ceil(run.gap / 0.24), a = Math.min(s, s - dir * 0.95), b = Math.max(s, s - dir * 0.95);
          // (unless they would close an alley)
          const room = !(rd && rd.road && rd.road.w < 5) && ctx.roomFor(...edgeBox(F, a, b, 0.06, 0.06 + W + (m - 1) * 0.27));
          for (let k = 1; room && k < m; k++) {
            const [x0, z0, x1, z1] = edgeBox(F, a, b, 0.06 + W + (k - 1) * 0.27, 0.06 + W + k * 0.27), y = run.y - (run.gap * k) / m, y0 = Math.min(run.gnd, outside(x0, z0), outside(x1, z1)) - 0.12;
            mb.mat(L.CONCRETE).hex(stone).box(x0, y0, z0, x1, y, z1);
            ctx.box(x0, y0, z0, x1, y, z1);
          }
        }
        if (rail.length > 1) {
          mb.mat(L.METAL).hex(homely ? '#5a5f58' : '#8a8e90');
          const p0 = rail[0], p1 = rail[rail.length - 1];
          mb.pipe(p0[0], p0[1] + 0.9, p0[2], p1[0], p1[1] + 0.9, p1[2], 0.024, 6);
          for (const p of [p0, rail[rail.length >> 1], p1]) mb.pipe(p[0], p[1], p[2], p[0], p[1] + 0.9, p[2], 0.02, 5);
          for (let i = 0; i + 1 < rail.length; i++) { const p = rail[i], q = rail[i + 1]; ctx.seg(p[0], p[2], q[0], q[2], Math.min(p[1], q[1]), Math.max(p[1], q[1]) + 0.88, 0.04); }
        }
        ctx.keepFree(flightZone(F, mid, run, W));
        stepAt = [land = [land0, land1]];
      }
    }
  }
  // (a house's garden gate opens onto them: buildings.js houseDetail)
  if (land) { const [ax, az, bx, bz] = E[lot.front], t = (land[0] + land[1]) / 2 / Math.hypot(bx - ax, bz - az); lot.gateAt = [ax + (bx - ax) * t, az + (bz - az) * t]; }
  // --- along each edge above lower open ground: weep holes in tall walls, and a railing or a
  // block wall on top where the drop is more than about a metre
  for (const k of ['n', 'e', 's', 'w']) {
    const F = E[k], [ax, az, bx, bz, nx, nz] = F;
    const len = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / len, tz = (bz - az) / len;
    const N = Math.max(1, Math.floor(len / 2));
    const fence = [];
    for (let q = 0; q < N; q++) {
      const s = (q + 0.5) * (len / N), x = ax + tx * s, z = az + tz * s;
      const ox = x + nx * 0.3, oz = z + nz * 0.3;
      const other = T.lotAt(ox, oz, -0.001);
      const g = outside(ox, oz), drop = top - g;
      if (drop > 1.3 && hashF(lot.id * 7 + q, q, 11) < 0.8) {
        // weep hole: a short PVC drain pipe through the wall, with a stain below it
        const y = g + 0.35 + hashF(lot.id, q, 5) * 0.25;
        mb.setLift(null).reset().mat(L.PAINT).hex('#3d4044');
        mb.pipe(x - nx * 0.1, y + 0.01, z - nz * 0.1, x + nx * 0.14, y - 0.01, z + nz * 0.14, 0.045, 6, true);
      }
      fence.push(drop > 1.0 && !walled(x, z, nx, nz, other) && (!other || other.pad + 0.8 < lot.pad) ? s : null);
    }
    // runs of fenced points
    let q = 0;
    while (q < N) {
      if (fence[q] === null) { q++; continue; }
      let e = q;
      while (e + 1 < N && fence[e + 1] !== null) e++;
      let s0 = Math.max(0.05, q * (len / N)), s1 = Math.min(len - 0.05, (e + 1) * (len / N));
      // the run stops where a building wall stands on the edge (the wall is the barrier there)
      while (s0 < s1 && walled(ax + tx * s0, az + tz * s0, nx, nz, null)) s0 += 0.1;
      while (s1 > s0 && walled(ax + tx * s1, az + tz * s1, nx, nz, null)) s1 -= 0.1;
      // (open at the head of the steps, exactly as wide as those)
      let parts = [[s0, s1]];
      if (k === lot.front) for (const [a, b] of stepAt || []) parts = parts.flatMap(([p, r]) => (b <= p || a >= r ? [[p, r]] : [[p, a], [b, r]]));
      for (const [s0, s1] of parts) {
        if (s1 - s0 < 0.3) continue;
        const [x0, z0, x1, z1] = edgeBox(F, s0, s1, -0.12, 0.02);
        if (homely && hashF(lot.id, k.charCodeAt(0), 13) < 0.55) {
          // concrete block wall, the usual garden boundary
          mb.setLift(null).reset().mat(L.BLOCKWALL).hex('#c4beb2').box(x0, top - 0.05, z0, x1, top + 0.8, z1);
          mb.mat(L.CONCRETE).hex('#b0aba0').box(x0 - 0.01, top + 0.8, z0 - 0.01, x1 + 0.01, top + 0.86, z1 + 0.01);
        } else {
          // painted pipe railing
          mb.setLift(null).reset().mat(L.METAL).hex(homely ? '#4e5a52' : '#9aa0a2');
          const pa = [ax + tx * s0 - nx * 0.05, az + tz * s0 - nz * 0.05], pb = [ax + tx * s1 - nx * 0.05, az + tz * s1 - nz * 0.05];
          for (const yy of [0.45, 0.95]) mb.pipe(pa[0], top + yy, pa[1], pb[0], top + yy, pb[1], 0.022, 5);
          const np = Math.max(1, Math.round((s1 - s0) / 2));
          for (let p = 0; p <= np; p++) {
            const t = p / np, px = pa[0] + (pb[0] - pa[0]) * t, pz = pa[1] + (pb[1] - pa[1]) * t;
            mb.pipe(px, top - 0.02, pz, px, top + 0.97, pz, 0.025, 5);
          }
        }
        ctx.box(x0, top, z0, x1, top + 0.95, z1);
      }
      q = e + 1;
    }
  }
  mb.reset();
}
