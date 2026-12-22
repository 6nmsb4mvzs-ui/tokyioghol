// Parked bicycles. Most are mamachari (the step-through city bike with a front basket, a
// chain guard, full fenders, a rear rack and a two-legged stand that keeps it upright), some
// carry a child seat or a battery, and the rest are cross bikes on a side stand, small-wheeled
// mini velos and children's bikes. The kind follows from the spot, so a bike is the same bike
// every time its chunk is built.
//
// Frame of the bike: x along it (front wheel at +x), y up from the ground, z across (the chain
// side is -z). Everything goes through `tf`, which leans the bike over on its side stand.
import { L } from '../gfx/textures.js';
import { F_CUTOUT } from '../gfx/builder.js';

const TAU = Math.PI * 2;

function hash2(x, z) {
  let h = Math.imul(Math.round(x * 37) | 0, 0x27d4eb2d) ^ Math.imul(Math.round(z * 53) | 0, 0x165667b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

// geometry helpers over one bike (lean: roll about the ground line toward +z)
// and pitch (about the rear wheel's contact point px, toward the front) onto sloping ground
class Kit {
  constructor(mb, lean, pitch = 0, px = 0, dy = 0) {
    this.mb = mb; this.cr = Math.cos(lean); this.sr = Math.sin(lean);
    this.cp = Math.cos(pitch); this.sp = Math.sin(pitch); this.px = px; this.dy = dy;
  }
  p(x, y, z) {
    const y1 = y * this.cr - z * this.sr, z1 = y * this.sr + z * this.cr, u = x - this.px;
    return [this.px + u * this.cp - y1 * this.sp, u * this.sp + y1 * this.cp + this.dy, z1];
  }
  n(x, y, z) {
    const y1 = y * this.cr - z * this.sr, z1 = y * this.sr + z * this.cr;
    return [x * this.cp - y1 * this.sp, x * this.sp + y1 * this.cp, z1];
  }
  tube(ax, ay, az, bx, by, bz, r, seg = 5) {
    const a = this.p(ax, ay, az), b = this.p(bx, by, bz);
    this.mb.pipe(a[0], a[1], a[2], b[0], b[1], b[2], r, seg);
    return this;
  }
  line(pts, r, sides = 5) { this.mb.cable(pts.map((q) => this.p(q[0], q[1], q[2])), r, sides); return this; }
  // torus around the z axis through (cx, cy, cz): ring radius R, tube radius r, over [a0, a1]
  ring(cx, cy, cz, R, r, seg, sides, a0 = 0, a1 = TAU, flat = 1) {
    const mb = this.mb;
    mb.grow((seg + 1) * (sides + 1), seg * sides * 6);
    const base = mb.n;
    for (let i = 0; i <= seg; i++) {
      const t = a0 + (a1 - a0) * (i / seg), ct = Math.cos(t), st = Math.sin(t);
      for (let j = 0; j <= sides; j++) {
        const f = (j / sides) * TAU, cf = Math.cos(f), sf = Math.sin(f);
        const nx = cf * ct, ny = cf * st, nz = sf;
        const q = this.p(cx + (R + r * cf) * ct, cy + (R + r * cf) * st, cz + r * sf * flat);
        const m = this.n(nx, ny, nz);
        mb.vert(q[0], q[1], q[2], m[0], m[1], m[2], i / seg, j / sides);
      }
    }
    const S = sides + 1;
    for (let i = 0; i < seg; i++) for (let j = 0; j < sides; j++) {
      const a = base + i * S + j, b = a + S, c = b + 1, d = a + 1;
      mb.tri(a, b, c); mb.tri(a, c, d);
    }
    return this;
  }
  // a flat strip in the plane z = cz from p to q (seen from both sides): spokes, chain
  strip(ax, ay, bx, by, cz, w) {
    const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1e-6;
    const ox = (-dy / l) * w / 2, oy = (dx / l) * w / 2;
    const A = this.p(ax - ox, ay - oy, cz), B = this.p(bx - ox, by - oy, cz), C = this.p(bx + ox, by + oy, cz), D = this.p(ax + ox, ay + oy, cz);
    const mb = this.mb;
    mb.quad(...A, ...B, ...C, ...D);
    mb.quad(...D, ...C, ...B, ...A);
    return this;
  }
  // a polygon in the plane z = cz facing +z (side > 0) or -z
  poly(pts, cz, side) {
    const mb = this.mb, n = pts.length;
    mb.grow(n, (n - 2) * 3);
    const m = this.n(0, 0, side), b = mb.n;
    for (const [x, y] of pts) { const q = this.p(x, y, cz); mb.vert(q[0], q[1], q[2], m[0], m[1], m[2], x, y); }
    for (let i = 1; i < n - 1; i++) { if (side > 0) mb.tri(b, b + i, b + i + 1); else mb.tri(b, b + i + 1, b + i); }
    return this;
  }
  // a flat plate (both faces and its rim) of thickness t centred on z = cz
  plate(pts, cz, t) {
    this.poly(pts, cz + t / 2, 1).poly(pts, cz - t / 2, -1);
    const mb = this.mb;
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      const A = this.p(ax, ay, cz - t / 2), B = this.p(bx, by, cz - t / 2), C = this.p(bx, by, cz + t / 2), D = this.p(ax, ay, cz + t / 2);
      mb.quad(...A, ...B, ...C, ...D);
    }
    return this;
  }
  // a saddle: a padded loft from the nose (+x) to the wide back, its top at y
  saddle(cx, y, len, wide, th) {
    const X = [0.5, 0.25, -0.15, -0.5], Wd = [0.18, 0.3, 0.85, 1], Dr = [0.0, 0.004, 0.0, 0.01];
    const ring = X.map((f, i) => {
      const x = cx + f * len, w = Wd[i] * wide / 2, yt = y - Dr[i];
      return [this.p(x, yt - th, -w * 0.8), this.p(x, yt - th * 0.3, -w), this.p(x, yt, -w * 0.55), this.p(x, yt, w * 0.55), this.p(x, yt - th * 0.3, w), this.p(x, yt - th, w * 0.8)];
    });
    const mb = this.mb;
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < 5; j++) {
      const a = ring[i][j], b = ring[i][j + 1], c = ring[i + 1][j + 1], d = ring[i + 1][j];
      mb.quad(...a, ...d, ...c, ...b);
    }
    // the back and the nose
    const B = ring[X.length - 1], N = ring[0];
    mb.quad(...B[0], ...B[5], ...B[4], ...B[1]); mb.quad(...B[1], ...B[4], ...B[3], ...B[2]);
    mb.quad(...N[1], ...N[4], ...N[5], ...N[0]); mb.quad(...N[2], ...N[3], ...N[4], ...N[1]);
    // underside
    for (let i = 0; i < X.length - 1; i++) mb.quad(...ring[i][0], ...ring[i][5], ...ring[i + 1][5], ...ring[i + 1][0]);
    return this;
  }
  // a box turned by `pitch` about z around its centre
  obox(cx, cy, cz, hx, hy, hz, pitch = 0) {
    const c = Math.cos(pitch), s = Math.sin(pitch);
    const P = (i, j, k) => {
      const x = i ? hx : -hx, y = j ? hy : -hy, z = k ? hz : -hz;
      return this.p(cx + x * c - y * s, cy + x * s + y * c, cz + z);
    };
    const q = (a, b, cc, d) => this.mb.quad(...a, ...b, ...cc, ...d);
    const v = [];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) v[i * 4 + j * 2 + k] = P(i, j, k);
    const V = (i, j, k) => v[i * 4 + j * 2 + k];
    q(V(0, 1, 0), V(0, 1, 1), V(1, 1, 1), V(1, 1, 0)); // top
    q(V(0, 0, 0), V(1, 0, 0), V(1, 0, 1), V(0, 0, 1)); // bottom
    q(V(0, 0, 1), V(1, 0, 1), V(1, 1, 1), V(0, 1, 1)); // +z
    q(V(0, 0, 0), V(0, 1, 0), V(1, 1, 0), V(1, 0, 0)); // -z
    q(V(1, 0, 0), V(1, 1, 0), V(1, 1, 1), V(1, 0, 1)); // +x
    q(V(0, 0, 0), V(0, 0, 1), V(0, 1, 1), V(0, 1, 0)); // -x
    return this;
  }
}

// a wheel at (cx, R): tyre, rim, hub and spokes
function wheel(k, mb, cx, R, o) {
  const tr = o.tyre, ry = R - tr;
  mb.mat(L.WHITE).hex('#161616');
  k.ring(cx, R, 0, ry, tr, 14, 4);
  mb.mat(L.METAL).hex(o.rim);
  k.ring(cx, R, 0, ry - tr - 0.008, 0.009, 14, 3, 0, TAU, 1.6);
  k.obox(cx, R, 0, 0.024, 0.024, o.hubW / 2);
  // spokes from the two hub flanges, crossing to the rim
  const rs = ry - tr - 0.012, n = o.spokes;
  mb.hex(o.spoke);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.13, side = i % 2 ? 1 : -1;
    const ha = a + side * 0.5;
    k.strip(cx + Math.cos(ha) * 0.022, R + Math.sin(ha) * 0.022, cx + Math.cos(a) * rs, R + Math.sin(a) * rs, side * o.hubW * 0.3, 0.0045);
  }
}

// part of a fender over a wheel, from angle a0 to a1 (0 = toward the front, PI/2 = up)
function fender(k, mb, cx, cy, R, a0, a1, col) {
  mb.mat(L.PAINT).hex(col);
  k.ring(cx, cy, 0, R, 0.026, 7, 4, a0, a1, 1.3);
}

function mamachari(k, mb, col, h) {
  const R = 0.335, rx = -0.6, fx = 0.56;
  const chrome = '#c8ccd0';
  const steelCol = h < 0.5 ? chrome : col;
  wheel(k, mb, rx, R, { tyre: 0.021, rim: '#b8bcc0', spoke: '#a8acb0', hubW: 0.11, spokes: 14 });
  wheel(k, mb, fx, R, { tyre: 0.021, rim: '#b8bcc0', spoke: '#a8acb0', hubW: 0.09, spokes: 14 });
  fender(k, mb, rx, R, R + 0.04, 0.4, 2.75, steelCol);
  fender(k, mb, fx, R, R + 0.04, 0.3, 2.3, steelCol);
  // the low step-through frame; the head tube on the steering axis over the front axle
  const bb = [-0.12, 0.27], st = [-0.27, 0.74], ht0 = [0.4, 0.73], ht1 = [0.345, 0.88];
  mb.mat(L.PAINT).hex(col);
  k.line([[ht0[0] - 0.01, ht0[1] + 0.03, 0], [0.2, 0.6, 0], [0.06, 0.4, 0], [-0.04, 0.3, 0], [bb[0], bb[1], 0]], 0.022, 6);
  k.tube(bb[0], bb[1], 0, st[0], st[1], 0, 0.019);
  k.tube(ht0[0], ht0[1], 0, ht1[0], ht1[1], 0, 0.024);
  for (const z of [-0.05, 0.05]) {
    k.tube(bb[0], bb[1], z * 0.6, rx, R, z, 0.011, 4);
    k.tube(st[0] + 0.01, st[1] - 0.04, z * 0.4, rx, R, z, 0.01, 4);
    k.tube(ht0[0], ht0[1], z * 0.6, fx, R, z, 0.012, 4);
  }
  // chain guard over the chain, the crank axle, cranks and pedals
  k.plate([[bb[0] + 0.1, bb[1] - 0.05], [bb[0] + 0.09, bb[1] + 0.08], [rx + 0.1, R + 0.06], [rx + 0.07, R - 0.03]], -0.085, 0.01);
  mb.mat(L.METAL).hex('#6a6e72');
  k.tube(bb[0], bb[1], -0.08, bb[0], bb[1], 0.08, 0.02, 6);
  mb.hex('#2a2a2a');
  k.tube(bb[0], bb[1], -0.095, bb[0] - 0.05, bb[1] - 0.15, -0.1, 0.011, 4);
  k.tube(bb[0], bb[1], 0.095, bb[0] + 0.05, bb[1] + 0.15, 0.1, 0.011, 4);
  k.obox(bb[0] - 0.05, bb[1] - 0.16, -0.15, 0.045, 0.012, 0.05);
  k.obox(bb[0] + 0.05, bb[1] + 0.14, 0.15, 0.045, 0.012, 0.05);
  // seat post and a wide sprung saddle
  mb.hex(chrome);
  k.tube(st[0], st[1], 0, st[0] - 0.035, st[1] + 0.13, 0, 0.012, 5);
  mb.mat(L.WHITE).hex(h > 0.6 && h < 0.7 ? '#5a3a28' : '#1c1a18');
  k.saddle(st[0] - 0.06, st[1] + 0.2, 0.25, 0.2, 0.06);
  mb.mat(L.METAL).hex('#3a3a3a');
  for (const z of [-0.05, 0.05]) k.tube(st[0] - 0.12, st[1] + 0.14, z, st[0] - 0.12, st[1] + 0.105, z * 1.2, 0.01, 4);
  // stem and swept-back bars with grips and a bell
  const hb = [ht1[0] - 0.02, 1.02];
  mb.mat(L.METAL).hex(chrome);
  k.tube(ht1[0], ht1[1], 0, hb[0], hb[1], 0, 0.014);
  k.line([[hb[0] - 0.22, hb[1] + 0.03, 0.26], [hb[0] - 0.06, hb[1] + 0.01, 0.2], [hb[0], hb[1], 0.08], [hb[0], hb[1], -0.08], [hb[0] - 0.06, hb[1] + 0.01, -0.2], [hb[0] - 0.22, hb[1] + 0.03, -0.26]], 0.011, 5);
  k.obox(hb[0] - 0.02, hb[1] + 0.03, 0.13, 0.022, 0.014, 0.022);
  mb.mat(L.WHITE).hex('#2a2422');
  k.tube(hb[0] - 0.12, hb[1] + 0.025, 0.235, hb[0] - 0.235, hb[1] + 0.032, 0.265, 0.017, 6);
  k.tube(hb[0] - 0.12, hb[1] + 0.025, -0.235, hb[0] - 0.235, hb[1] + 0.032, -0.265, 0.017, 6);
  // the front basket in front of the bars, on two stays down to the axle
  const bx0 = 0.42, bx1 = 0.79, by0 = 0.8, by1 = 1.04, bz = 0.18;
  const bc = h < 0.25 ? '#2a2a2a' : '#b0b4b8';
  mb.mat(L.CHAINLINK, 0, F_CUTOUT).hex(bc);
  basket(k, mb, bx0, bx1, by0, by1, bz);
  mb.mat(L.METAL).hex(bc);
  k.tube(fx + 0.01, R + 0.03, 0.05, fx + 0.02, by0, 0.1, 0.006, 3);
  k.tube(fx + 0.01, R + 0.03, -0.05, fx + 0.02, by0, -0.1, 0.006, 3);
  k.tube(ht1[0] + 0.01, by1 - 0.06, 0, bx0, by1 - 0.06, 0, 0.008, 3);
  k.line([[bx0, by1, -bz], [bx1, by1, -bz], [bx1, by1, bz], [bx0, by1, bz], [bx0, by1, -bz]], 0.006, 3);
  // dynamo lamp beside the fork
  mb.mat(L.PAINT).hex('#e8e6e0');
  k.obox(0.45, 0.6, 0.068, 0.04, 0.032, 0.032);
  // rear rack and the two-legged stand
  mb.mat(L.METAL).hex(h < 0.5 ? '#2a2a2a' : chrome);
  const ry = R + 0.42;
  k.line([[st[0] - 0.02, ry, -0.07], [rx - 0.17, ry, -0.07], [rx - 0.17, ry, 0.07], [st[0] - 0.02, ry, 0.07]], 0.008, 3);
  k.tube(st[0] - 0.1, ry, 0, rx - 0.17, ry, 0, 0.007, 3);
  k.tube(rx - 0.12, ry, 0.07, rx, R, 0.065, 0.008, 3);
  k.tube(rx - 0.12, ry, -0.07, rx, R, -0.065, 0.008, 3);
  k.tube(rx, R, 0.07, rx - 0.08, 0.0, 0.14, 0.01, 4);
  k.tube(rx, R, -0.07, rx - 0.08, 0.0, -0.14, 0.01, 4);
  k.tube(rx - 0.08, 0.02, 0.14, rx - 0.08, 0.02, -0.14, 0.009, 4);
  // ring lock across the rear wheel at the seat stays, the rear reflector
  mb.hex('#3a3a3a');
  k.obox(rx + 0.2, R + 0.24, 0, 0.045, 0.03, 0.055, -0.6);
  mb.mat(L.PAINT).hex('#c02018');
  k.obox(rx - 0.19, ry - 0.03, 0, 0.012, 0.025, 0.035);
  // a child seat (a moulded tub with a high back) on the rack, or a battery behind the seat tube
  if (h > 0.82) {
    mb.mat(L.PAINT).hex(h > 0.91 ? '#2a3a4a' : '#e8e4dc');
    k.obox(rx - 0.02, ry + 0.09, 0, 0.15, 0.08, 0.15);
    k.obox(rx - 0.15, ry + 0.3, 0, 0.03, 0.24, 0.14);
    mb.hex('#3a3a3a');
    k.obox(rx + 0.1, ry - 0.08, 0.13, 0.02, 0.13, 0.02);
    k.obox(rx + 0.1, ry - 0.08, -0.13, 0.02, 0.13, 0.02);
  } else if (h > 0.68) {
    mb.mat(L.PAINT).hex('#2a2c30');
    k.obox(st[0] + 0.07, 0.5, 0, 0.04, 0.12, 0.045, -0.31);
  }
}

// a wire basket: four meshed sides and the bottom, seen from inside and out
function basket(k, mb, x0, x1, y0, y1, z) {
  const P = (x, y, zz) => k.p(x, y, zz);
  const q = (a, b, c, d) => { mb.quad(...a, ...b, ...c, ...d); mb.quad(...d, ...c, ...b, ...a); };
  q(P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z));
  q(P(x1, y0, -z), P(x0, y0, -z), P(x0, y1, -z), P(x1, y1, -z));
  q(P(x1, y0, z), P(x1, y0, -z), P(x1, y1, -z), P(x1, y1, z));
  q(P(x0, y0, -z), P(x0, y0, z), P(x0, y1, z), P(x0, y1, -z));
  q(P(x0, y0, -z), P(x1, y0, -z), P(x1, y0, z), P(x0, y0, z));
}

// cross bike / mini velo / kids' bike: a diamond frame, flat bars, no basket
const SPORT = {
  cross: { s: 1, R: 0.345, rx: -0.6, fx: 0.6, bb: 0.29, st: 0.52, tyre: 0.017, stem: [0.05, 0.07], spokes: 16 },
  velo: { s: 0.9, R: 0.245, rx: -0.5, fx: 0.5, bb: 0.25, st: 0.46, tyre: 0.022, stem: [0.0, 0.3], spokes: 16 },
  kids: { s: 0.74, R: 0.25, rx: -0.42, fx: 0.42, bb: 0.22, st: 0.37, tyre: 0.026, stem: [0.0, 0.13], spokes: 12 },
};
function sport(k, mb, col, h, kind) {
  const G = SPORT[kind], s = G.s, R = G.R, rx = G.rx, fx = G.fx;
  const dark = h < 0.5;
  const rim = dark ? '#1c1c1c' : '#b8bcc0', spoke = dark ? '#3a3a3a' : '#a8acb0';
  wheel(k, mb, rx, R, { tyre: G.tyre, rim, spoke, hubW: 0.1, spokes: G.spokes });
  wheel(k, mb, fx, R, { tyre: G.tyre, rim, spoke, hubW: 0.08, spokes: G.spokes });
  // the steering axis leans back 20 degrees from the front axle; the fork crown clears the tyre
  const ax = -0.342, ay = 0.94;
  const cr = [fx + ax * (R + 0.035), R + ay * (R + 0.035)];
  const htop = [cr[0] + ax * 0.16 * s, cr[1] + ay * 0.16 * s];
  const bb = [-0.1 * s, G.bb];
  const st = [bb[0] - 0.29 * G.st, bb[1] + 0.957 * G.st];
  mb.mat(L.PAINT).hex(col);
  k.tube(bb[0], bb[1], 0, st[0], st[1], 0, 0.019);
  k.tube(bb[0], bb[1], 0, cr[0] - 0.01, cr[1] + 0.02, 0, 0.024);
  if (kind === 'velo') k.line([[st[0] + 0.03, st[1] - 0.14, 0], [0.02, 0.46, 0], [cr[0] - 0.02, cr[1] + 0.06, 0]], 0.022, 5);
  else k.tube(st[0] + 0.005, st[1] - 0.03, 0, htop[0], htop[1] - 0.03, 0, 0.018);
  k.tube(cr[0], cr[1], 0, htop[0], htop[1], 0, 0.022);
  for (const z of [-0.045, 0.045]) {
    k.tube(bb[0], bb[1], z * 0.5, rx, R, z, 0.01, 4);
    k.tube(st[0], st[1] - 0.03, z * 0.3, rx, R, z, 0.009, 4);
    k.tube(cr[0], cr[1], z * 0.5, fx, R, z, 0.011, 4);
  }
  // drivetrain: chainring, the chain along the stays, cranks and pedals
  mb.mat(L.METAL).hex('#4a4e52');
  k.ring(bb[0], bb[1], -0.06, 0.07, 0.008, 10, 3, 0, TAU, 0.6);
  mb.hex('#2a2a2a');
  k.strip(bb[0], bb[1] + 0.075, rx, R + 0.035, -0.06, 0.008);
  k.strip(bb[0], bb[1] - 0.075, rx, R - 0.035, -0.06, 0.008);
  k.tube(bb[0], bb[1], -0.07, bb[0] + 0.06, bb[1] + 0.14 * s, -0.08, 0.01, 4);
  k.tube(bb[0], bb[1], 0.07, bb[0] - 0.06, bb[1] - 0.14 * s, 0.08, 0.01, 4);
  k.obox(bb[0] + 0.06, bb[1] + 0.14 * s + 0.01, -0.13, 0.045, 0.012, 0.045);
  k.obox(bb[0] - 0.06, Math.max(0.03, bb[1] - 0.14 * s - 0.01), 0.13, 0.045, 0.012, 0.045);
  // seat post and a slim saddle
  mb.hex(dark ? '#2a2a2a' : '#b8bcc0');
  const sp = [st[0] - 0.045 * s, st[1] + 0.15 * s];
  k.tube(st[0], st[1], 0, sp[0], sp[1], 0, 0.012, 5);
  mb.mat(L.WHITE).hex(kind === 'kids' ? col : '#141414');
  k.saddle(sp[0] - 0.01, sp[1] + 0.045, 0.27 * s, 0.14 * s, 0.04);
  // stem and a flat bar with grips
  const hb = [htop[0] + G.stem[0], htop[1] + G.stem[1]];
  mb.mat(L.METAL).hex('#2a2a2a');
  k.tube(htop[0], htop[1], 0, hb[0], hb[1], 0, 0.014);
  k.tube(hb[0], hb[1], -0.28 * s, hb[0], hb[1], 0.28 * s, 0.011, 5);
  mb.mat(L.WHITE).hex('#1a1a1a');
  k.tube(hb[0], hb[1], 0.18 * s, hb[0], hb[1], 0.29 * s, 0.016, 6);
  k.tube(hb[0], hb[1], -0.18 * s, hb[0], hb[1], -0.29 * s, 0.016, 6);
  // the side stand it leans on (toward +z)
  mb.mat(L.METAL).hex('#2a2a2a');
  if (kind !== 'kids') k.tube(bb[0] - 0.12, bb[1] + 0.02, 0.05, bb[0] - 0.2, 0.0, 0.2, 0.01, 4);
  // kids' bikes: bright fenders and training wheels
  if (kind === 'kids') {
    fender(k, mb, rx, R, R + 0.035, 0.6, 2.6, '#f0f0ea');
    fender(k, mb, fx, R, R + 0.035, 0.6, 2.2, '#f0f0ea');
    mb.mat(L.WHITE).hex('#1a1a1a');
    for (const z of [-0.17, 0.17]) k.ring(rx - 0.04, 0.065, z, 0.05, 0.015, 8, 3);
    mb.mat(L.METAL).hex('#b8bcc0');
    k.tube(rx, R, 0.05, rx - 0.04, 0.065, 0.17, 0.008, 3);
    k.tube(rx, R, -0.05, rx - 0.04, 0.065, -0.17, 0.008, 3);
  }
}

// where the wheels touch the ground (local x of the rear and the front contact)
const AXLES = { mama: [-0.6, 0.56], cross: [-0.6, 0.6], velo: [-0.5, 0.5], kids: [-0.42, 0.42] };

// one parked bicycle at (x, z) facing yaw (its front along local +x of mb.at). It stands on
// both wheels: on a slope it pitches to rest on the ground under each wheel. Where the ground
// under it is not one slope (a step or a kerb edge between the wheels) no bike can stand, and
// none is drawn: returns false.
export function bicycle(mb, x, z, yaw, color) {
  const h = hash2(x, z), h2 = hash2(z + 3.1, x - 7.7);
  const kind = h < 0.62 ? 'mama' : h < 0.83 ? 'cross' : h < 0.93 ? 'velo' : 'kids';
  // cross bikes come in darker, sportier colours; kids' bikes in bright ones
  let col = color;
  if (kind === 'cross') col = ['#1a1a1c', '#2c3a4c', '#5a6066', '#7a1c1c', '#e8e8e4', '#2a4a3a'][Math.floor(h2 * 6)];
  else if (kind === 'kids') col = ['#e83a5a', '#2a8ad8', '#f0b020', '#38b060'][Math.floor(h2 * 4)];
  const lean = kind === 'mama' || kind === 'kids' ? 0 : 0.09;
  const [rx, fx] = AXLES[kind];
  mb.at(x, 0, z, yaw);
  let pitch = 0, dy = 0;
  const f = mb.liftFn, walk = mb.ctx && mb.ctx.walkY;
  if (f || walk) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    // the height of the surface the wheel stands on: the walkable ground (a kerb over the
    // builder's lift on pavements and pads) where the bike stands on the terrain
    const G = (lx, lz = 0) => {
      const wx = x + lx * c + lz * s, wz = z - lx * s + lz * c;
      const b = f ? f(wx, 0, wz) : 0;
      if (walk) { const w = walk(wx, wz); if (Math.abs(w - b) < 0.35) return w; }
      return b;
    };
    const base = f ? (mb.anch ? mb.anchDy : f(x, 0, z)) : 0;
    const hr = G(rx), hf = G(fx), L = fx - rx;
    // the ground between the wheels and under the stand must not rise above the line
    // between the contacts (a kerb or a step there would cut through the frame)
    let bad = Math.abs(hf - hr) > 0.25;
    for (const t of [0.25, 0.5, 0.75]) if (G(rx + L * t) > hr + (hf - hr) * t + 0.04) bad = true;
    for (const lz of [-0.15, 0.15]) if (G(rx, lz) > hr + 0.05 || G(fx, lz) > hf + 0.05) bad = true;
    if (bad) { mb.reset(); return false; }
    pitch = Math.asin(Math.max(-0.3, Math.min(0.3, (hf - hr) / L)));
    dy = hr - base;
  }
  const k = new Kit(mb, lean, pitch, rx, dy);
  if (kind === 'mama') mamachari(k, mb, col, h2);
  else sport(k, mb, col, h2, kind);
  mb.reset();
  return true;
}
