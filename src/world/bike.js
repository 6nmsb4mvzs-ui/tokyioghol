// Parked bicycles. Most are mamachari (the step-through city bike with a front basket, a
// chain guard, full fenders, a rear rack and a two-legged stand that keeps it upright), some
// carry a child seat or a battery, and the rest are cross bikes on a side stand, small-wheeled
// mini velos and children's bikes. The kind follows from the spot, so a bike is the same bike
// every time its chunk is built.
//
// Frame of the bike: x along it (front wheel at +x), y up from the ground, z across (the chain
// side is +z, its right, as on any bicycle). Everything goes through `tf`, which leans the bike over on its side stand, to the left.
import { L } from '../gfx/textures.js';
import { F_CUTOUT, F_GLASS, MeshBuilder } from '../gfx/builder.js';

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
    this.cp = Math.cos(pitch); this.sp = Math.sin(pitch); this.px = px; this.dy = dy; this.parts = null;
  }
  // what comes next belongs to this part of the bike. Parked in the street it is all one piece;
  // the one that is ridden has its moving parts in builders of their own (rideModel)
  part(name) {
    const P = this.parts; if (!P) return this; const a = this.mb, b = P[name] || (P[name] = new MeshBuilder(1024));
    b.layer = a.layer; b.emis = a.emis; b.flags = a.flags; b.occ = a.occ; b.cr = a.cr; b.cg = a.cg; b.cb = a.cb; b.ca = a.ca; this.mb = b; return this;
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
    // (the one that is ridden is seen from close by, and rolls: rounder)
    if (this.parts && R > 0.05) { seg = Math.max(seg, Math.round(Math.abs(a1 - a0) / TAU * 36)); sides = Math.max(sides, 6); }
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
  // a rounded body along a path in the bike's middle plane. Sections: { x, y the middle, t half its
  // thickness across the path, w half its width, a the direction of the thickness (0 = forward,
  // PI/2 = up), e how square (2 = an ellipse), z off to a side }
  loft(S, n = 10, caps = true) {
    const mb = this.mb, m = S.length; mb.grow(m * (n + 1) + 2 * (n + 1), (m + 1) * n * 6); const base = mb.n, P = [];
    for (let i = 0; i < m; i++) {
      const q = S[i], e = 2 / (q.e || 2.6), a = q.a === undefined ? Math.PI / 2 : q.a, ca = Math.cos(a), sa = Math.sin(a), z0 = q.z || 0, R = []; P.push(R);
      for (let j = 0; j <= n; j++) {
        const f = (j / n) * TAU, c = Math.cos(f), s = Math.sin(f), u = Math.sign(c) * Math.pow(Math.abs(c), e), v = Math.sign(s) * Math.pow(Math.abs(s), e);
        const nu = Math.sign(c) * Math.pow(Math.abs(c), 2 - e) / q.w, nv = Math.sign(s) * Math.pow(Math.abs(s), 2 - e) / q.t, l = Math.hypot(nu, nv) || 1;
        const p = this.p(q.x + ca * v * q.t, q.y + sa * v * q.t, z0 + u * q.w), k = this.n(ca * nv / l, sa * nv / l, nu / l); R.push(p);
        mb.vert(p[0], p[1], p[2], k[0], k[1], k[2], i * 0.3, j / n);
      }
    }
    // which way round the faces look: outward from the path
    const A = P[0][0], B = P[1][0], C = P[0][1], M = [S[0].x, S[0].y, S[0].z || 0], c0 = this.p(M[0], M[1], M[2]);
    const ax = B[0] - A[0], ay = B[1] - A[1], az = B[2] - A[2], bx = C[0] - A[0], by = C[1] - A[1], bz = C[2] - A[2];
    const o = (ay * bz - az * by) * (A[0] - c0[0]) + (az * bx - ax * bz) * (A[1] - c0[1]) + (ax * by - ay * bx) * (A[2] - c0[2]) > 0, st = n + 1;
    const T = (a, b, c) => { if (o) mb.tri(a, b, c); else mb.tri(a, c, b); };
    for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = base + i * st + j; T(a, a + st, a + 1); T(a + 1, a + st, a + st + 1); }
    if (caps) for (const i of [0, m - 1]) {
      const q = S[i], w = S[i ? m - 2 : 1], l = Math.hypot(q.x - w.x, q.y - w.y) || 1, k = this.n((q.x - w.x) / l, (q.y - w.y) / l, 0), b = mb.n;
      for (let j = 0; j < n; j++) { const p = P[i][j]; mb.vert(p[0], p[1], p[2], k[0], k[1], k[2], 0, 0); }
      for (let j = 1; j < n - 1; j++) { if (i) T(b, b + j + 1, b + j); else T(b, b + j, b + j + 1); }
    }
    return this;
  }
  // a round thing facing along direction a in the middle plane (a lamp, a hub cap): centre, radius
  cap(x, y, z, r, a, th = 0.01, n = 12) {
    const ca = Math.cos(a), sa = Math.sin(a), mb = this.mb; mb.grow(n * 2 + 1, n * 9); const k = this.n(ca, sa, 0), b = mb.n, c = this.p(x + ca * th, y + sa * th, z);
    mb.vert(c[0], c[1], c[2], k[0], k[1], k[2], 0, 0);
    for (let j = 0; j < n; j++) { const f = (j / n) * TAU, u = Math.cos(f) * r, v = Math.sin(f) * r, p = this.p(x - sa * v, y + ca * v, z + u), q = this.n(ca * 0.8 - sa * Math.sin(f) * 0.6, sa * 0.8 + ca * Math.sin(f) * 0.6, Math.cos(f) * 0.6); mb.vert(p[0], p[1], p[2], q[0], q[1], q[2], 0, 0); }
    for (let j = 0; j < n; j++) mb.tri(b, b + 1 + (j + 1) % n, b + 1 + j);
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
function wheel(k, cx, R, o) {
  const tr = o.tyre, ry = R - tr;
  k.mb.mat(L.WHITE).hex('#161616');
  k.ring(cx, R, 0, ry, tr, 14, 4);
  k.mb.mat(L.METAL).hex(o.rim);
  k.ring(cx, R, 0, ry - tr - 0.008, 0.009, 14, 3, 0, TAU, 1.6);
  k.obox(cx, R, 0, 0.024, 0.024, o.hubW / 2);
  // spokes from the two hub flanges, crossing to the rim
  const rs = ry - tr - 0.012, n = o.spokes;
  k.mb.hex(o.spoke);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.13, side = i % 2 ? 1 : -1;
    const ha = a + side * 0.5;
    k.strip(cx + Math.cos(ha) * 0.022, R + Math.sin(ha) * 0.022, cx + Math.cos(a) * rs, R + Math.sin(a) * rs, side * o.hubW * 0.3, 0.0045);
  }
}

// part of a fender over a wheel, from angle a0 to a1 (0 = toward the front, PI/2 = up)
function fender(k, cx, cy, R, a0, a1, col) {
  k.mb.mat(L.PAINT).hex(col);
  k.ring(cx, cy, 0, R, 0.026, 7, 4, a0, a1, 1.3);
}

function mamachari(k, col, h) {
  const R = 0.335, rx = -0.6, fx = 0.56;
  const chrome = '#c8ccd0';
  const steelCol = h < 0.5 ? chrome : col;
  k.part('wr'); wheel(k, rx, R, { tyre: 0.021, rim: '#b8bcc0', spoke: '#a8acb0', hubW: 0.11, spokes: 14 });
  k.part('wf'); wheel(k, fx, R, { tyre: 0.021, rim: '#b8bcc0', spoke: '#a8acb0', hubW: 0.09, spokes: 14 });
  k.part('steer'); fender(k, fx, R, R + 0.04, 0.3, 2.3, steelCol);
  k.part('frame'); fender(k, rx, R, R + 0.04, 0.4, 2.75, steelCol);
  // the low step-through frame; the head tube on the steering axis over the front axle
  const bb = [-0.12, 0.27], st = [-0.27, 0.74], ht0 = [0.4, 0.73], ht1 = [0.345, 0.88];
  k.mb.mat(L.PAINT).hex(col);
  k.line([[ht0[0] - 0.01, ht0[1] + 0.03, 0], [0.2, 0.6, 0], [0.06, 0.4, 0], [-0.04, 0.3, 0], [bb[0], bb[1], 0]], 0.022, 6);
  k.tube(bb[0], bb[1], 0, st[0], st[1], 0, 0.019);
  k.tube(ht0[0], ht0[1], 0, ht1[0], ht1[1], 0, 0.024);
  for (const z of [-0.05, 0.05]) {
    k.tube(bb[0], bb[1], z * 0.6, rx, R, z, 0.011, 4);
    k.tube(st[0] + 0.01, st[1] - 0.04, z * 0.4, rx, R, z, 0.01, 4);
  }
  k.part('steer'); for (const z of [-0.05, 0.05]) k.tube(ht0[0], ht0[1], z * 0.6, fx, R, z, 0.012, 4);
  k.part('frame');
  // chain guard over the chain, the crank axle, cranks and pedals
  k.plate([[bb[0] + 0.1, bb[1] - 0.05], [bb[0] + 0.09, bb[1] + 0.08], [rx + 0.1, R + 0.06], [rx + 0.07, R - 0.03]], 0.085, 0.01);
  k.mb.mat(L.METAL).hex('#6a6e72');
  k.tube(bb[0], bb[1], -0.08, bb[0], bb[1], 0.08, 0.02, 6);
  k.part('crank').mb.hex('#2a2a2a');
  k.tube(bb[0], bb[1], -0.095, bb[0] - 0.05, bb[1] - 0.15, -0.1, 0.011, 4);
  k.tube(bb[0], bb[1], 0.095, bb[0] + 0.05, bb[1] + 0.15, 0.1, 0.011, 4);
  k.part('pl').obox(bb[0] - 0.05, bb[1] - 0.15, -0.15, 0.045, 0.012, 0.05);
  k.part('pr').obox(bb[0] + 0.05, bb[1] + 0.15, 0.15, 0.045, 0.012, 0.05);
  k.part('frame');
  // seat post and a wide sprung saddle
  k.mb.hex(chrome);
  k.tube(st[0], st[1], 0, st[0] - 0.02, st[1] + 0.05, 0, 0.012, 5);
  k.mb.mat(L.WHITE).hex(h > 0.6 && h < 0.7 ? '#5a3a28' : '#1c1a18');
  k.saddle(st[0] - 0.045, st[1] + 0.11, 0.25, 0.2, 0.06);
  k.mb.mat(L.METAL).hex('#3a3a3a');
  for (const z of [-0.05, 0.05]) k.tube(st[0] - 0.105, st[1] + 0.05, z, st[0] - 0.105, st[1] + 0.02, z * 1.2, 0.01, 4);
  // stem and swept-back bars with grips and a bell
  k.part('steer');
  const hb = [ht1[0] - 0.02, 1.02];
  k.mb.mat(L.METAL).hex(chrome);
  k.tube(ht1[0], ht1[1], 0, hb[0], hb[1], 0, 0.014);
  k.line([[hb[0] - 0.17, hb[1] + 0.03, 0.295], [hb[0] - 0.065, hb[1] + 0.015, 0.19], [hb[0], hb[1], 0.08], [hb[0], hb[1], -0.08], [hb[0] - 0.065, hb[1] + 0.015, -0.19], [hb[0] - 0.17, hb[1] + 0.03, -0.295]], 0.011, 5);
  k.obox(hb[0] - 0.02, hb[1] + 0.03, 0.13, 0.022, 0.014, 0.022);
  k.mb.mat(L.WHITE).hex('#2a2422');
  k.tube(hb[0] - 0.075, hb[1] + 0.017, 0.2, hb[0] - 0.18, hb[1] + 0.031, 0.305, 0.017, 7);
  k.tube(hb[0] - 0.075, hb[1] + 0.017, -0.2, hb[0] - 0.18, hb[1] + 0.031, -0.305, 0.017, 7);
  // the front basket in front of the bars, on two stays down to the axle
  const bx0 = 0.42, bx1 = 0.79, by0 = 0.8, by1 = 1.04, bz = 0.18;
  const bc = h < 0.25 ? '#2a2a2a' : '#b0b4b8';
  k.mb.mat(L.CHAINLINK, 0, F_CUTOUT).hex(bc);
  basket(k, bx0, bx1, by0, by1, bz);
  k.mb.mat(L.METAL).hex(bc);
  k.tube(fx + 0.01, R + 0.03, 0.05, fx + 0.02, by0, 0.1, 0.006, 3);
  k.tube(fx + 0.01, R + 0.03, -0.05, fx + 0.02, by0, -0.1, 0.006, 3);
  k.tube(ht1[0] + 0.01, by1 - 0.06, 0, bx0, by1 - 0.06, 0, 0.008, 3);
  k.line([[bx0, by1, -bz], [bx1, by1, -bz], [bx1, by1, bz], [bx0, by1, bz], [bx0, by1, -bz]], 0.006, 3);
  // dynamo lamp beside the fork
  k.mb.mat(L.PAINT).hex('#e8e6e0');
  k.obox(0.45, 0.6, 0.068, 0.04, 0.032, 0.032);
  // rear rack and the two-legged stand
  k.part('frame');
  k.mb.mat(L.METAL).hex(h < 0.5 ? '#2a2a2a' : chrome);
  const ry = R + 0.42;
  k.line([[st[0] - 0.02, ry, -0.07], [rx - 0.17, ry, -0.07], [rx - 0.17, ry, 0.07], [st[0] - 0.02, ry, 0.07]], 0.008, 3);
  k.tube(st[0] - 0.1, ry, 0, rx - 0.17, ry, 0, 0.007, 3);
  k.tube(rx - 0.12, ry, 0.07, rx, R, 0.065, 0.008, 3);
  k.tube(rx - 0.12, ry, -0.07, rx, R, -0.065, 0.008, 3);
  k.part('stand');
  k.tube(rx, R, 0.07, rx - 0.08, 0.01, 0.14, 0.01, 4);
  k.tube(rx, R, -0.07, rx - 0.08, 0.01, -0.14, 0.01, 4);
  k.tube(rx - 0.08, 0.02, 0.14, rx - 0.08, 0.02, -0.14, 0.009, 4);
  k.part('frame');
  // ring lock across the rear wheel at the seat stays, the rear reflector
  k.mb.hex('#3a3a3a');
  k.obox(rx + 0.2, R + 0.24, 0, 0.045, 0.03, 0.055, -0.6);
  k.mb.mat(L.PAINT).hex('#c02018');
  k.obox(rx - 0.19, ry - 0.03, 0, 0.012, 0.025, 0.035);
  // a child seat (a moulded tub with a high back) on the rack, or a battery behind the seat tube
  if (h > 0.82) {
    k.mb.mat(L.PAINT).hex(h > 0.91 ? '#2a3a4a' : '#e8e4dc');
    k.obox(rx - 0.02, ry + 0.09, 0, 0.15, 0.08, 0.15);
    k.obox(rx - 0.15, ry + 0.3, 0, 0.03, 0.24, 0.14);
    k.mb.hex('#3a3a3a');
    k.obox(rx + 0.1, ry - 0.08, 0.13, 0.02, 0.13, 0.02);
    k.obox(rx + 0.1, ry - 0.08, -0.13, 0.02, 0.13, 0.02);
  } else if (h > 0.68) {
    k.mb.mat(L.PAINT).hex('#2a2c30');
    k.obox(st[0] + 0.07, 0.5, 0, 0.04, 0.12, 0.045, -0.31);
  }
}

// a wire basket: four meshed sides and the bottom, seen from inside and out
function basket(k, x0, x1, y0, y1, z) {
  const P = (x, y, zz) => k.p(x, y, zz);
  const q = (a, b, c, d) => { k.mb.quad(...a, ...b, ...c, ...d); k.mb.quad(...d, ...c, ...b, ...a); };
  q(P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z));
  q(P(x1, y0, -z), P(x0, y0, -z), P(x0, y1, -z), P(x1, y1, -z));
  q(P(x1, y0, z), P(x1, y0, -z), P(x1, y1, -z), P(x1, y1, z));
  q(P(x0, y0, -z), P(x0, y0, z), P(x0, y1, z), P(x0, y1, -z));
  q(P(x0, y0, -z), P(x1, y0, -z), P(x1, y0, z), P(x0, y0, z));
}

// cross bike / mini velo / kids' bike: a diamond frame, flat bars, no basket
const SPORT = {
  cross: { s: 1, R: 0.345, rx: -0.6, fx: 0.6, bb: 0.29, st: 0.45, tyre: 0.017, stem: [0.05, 0.07], spokes: 16 },
  velo: { s: 0.9, R: 0.245, rx: -0.5, fx: 0.5, bb: 0.25, st: 0.46, tyre: 0.022, stem: [0.0, 0.3], spokes: 16 },
  kids: { s: 0.74, R: 0.25, rx: -0.42, fx: 0.42, bb: 0.22, st: 0.37, tyre: 0.026, stem: [0.0, 0.13], spokes: 12 },
};
function sport(k, col, h, kind) {
  const G = SPORT[kind], s = G.s, R = G.R, rx = G.rx, fx = G.fx;
  const dark = h < 0.5;
  const rim = dark ? '#1c1c1c' : '#b8bcc0', spoke = dark ? '#3a3a3a' : '#a8acb0';
  k.part('wr'); wheel(k, rx, R, { tyre: G.tyre, rim, spoke, hubW: 0.1, spokes: G.spokes });
  k.part('wf'); wheel(k, fx, R, { tyre: G.tyre, rim, spoke, hubW: 0.08, spokes: G.spokes });
  k.part('frame');
  // the steering axis leans back 20 degrees from the front axle; the fork crown clears the tyre
  const ax = -0.342, ay = 0.94;
  const cr = [fx + ax * (R + 0.035), R + ay * (R + 0.035)];
  const htop = [cr[0] + ax * 0.16 * s, cr[1] + ay * 0.16 * s];
  const bb = [-0.1 * s, G.bb];
  const st = [bb[0] - 0.29 * G.st, bb[1] + 0.957 * G.st];
  k.mb.mat(L.PAINT).hex(col);
  k.tube(bb[0], bb[1], 0, st[0], st[1], 0, 0.019);
  k.tube(bb[0], bb[1], 0, cr[0] - 0.01, cr[1] + 0.02, 0, 0.024);
  if (kind === 'velo') k.line([[st[0] + 0.03, st[1] - 0.14, 0], [0.02, 0.46, 0], [cr[0] - 0.02, cr[1] + 0.06, 0]], 0.022, 5);
  else k.tube(st[0] + 0.005, st[1] - 0.03, 0, htop[0], htop[1] - 0.03, 0, 0.018);
  k.tube(cr[0], cr[1], 0, htop[0], htop[1], 0, 0.022);
  for (const z of [-0.045, 0.045]) {
    k.tube(bb[0], bb[1], z * 0.5, rx, R, z, 0.01, 4);
    k.tube(st[0], st[1] - 0.03, z * 0.3, rx, R, z, 0.009, 4);
  }
  k.part('steer'); for (const z of [-0.045, 0.045]) k.tube(cr[0], cr[1], z * 0.5, fx, R, z, 0.011, 4);
  k.part('crank');
  // drivetrain: chainring, the chain along the stays, cranks and pedals
  k.mb.mat(L.METAL).hex('#4a4e52');
  k.ring(bb[0], bb[1], 0.06, 0.07, 0.008, 10, 3, 0, TAU, 0.6);
  k.part('frame').mb.hex('#2a2a2a');
  k.strip(bb[0], bb[1] + 0.075, rx, R + 0.035, 0.06, 0.008);
  k.strip(bb[0], bb[1] - 0.075, rx, R - 0.035, 0.06, 0.008);
  k.part('crank');
  k.tube(bb[0], bb[1], -0.08, bb[0], bb[1], 0.08, 0.016, 5);
  k.tube(bb[0], bb[1], -0.07, bb[0] + 0.06, bb[1] + 0.14 * s, -0.08, 0.01, 4);
  k.tube(bb[0], bb[1], 0.07, bb[0] - 0.06, bb[1] - 0.14 * s, 0.08, 0.01, 4);
  k.part('pl').obox(bb[0] + 0.06, bb[1] + 0.14 * s, -0.13, 0.045, 0.012, 0.045);
  k.part('pr').obox(bb[0] - 0.06, Math.max(0.03, bb[1] - 0.14 * s), 0.13, 0.045, 0.012, 0.045);
  k.part('frame');
  // seat post and a slim saddle
  k.mb.hex(dark ? '#2a2a2a' : '#b8bcc0');
  const sp = [st[0] - 0.03 * s, st[1] + 0.09 * s];
  k.tube(st[0], st[1], 0, sp[0], sp[1], 0, 0.012, 5);
  k.mb.mat(L.WHITE).hex(kind === 'kids' ? col : '#141414');
  k.saddle(sp[0] - 0.01, sp[1] + 0.045, 0.27 * s, 0.14 * s, 0.04);
  // stem and a flat bar with grips
  const hb = [htop[0] + G.stem[0], htop[1] + G.stem[1]];
  k.part('steer');
  k.mb.mat(L.METAL).hex('#2a2a2a');
  k.tube(htop[0], htop[1], 0, hb[0], hb[1], 0, 0.014);
  k.tube(hb[0], hb[1], -0.28 * s, hb[0], hb[1], 0.28 * s, 0.011, 5);
  k.mb.mat(L.WHITE).hex('#1a1a1a');
  k.tube(hb[0], hb[1], 0.18 * s, hb[0], hb[1], 0.29 * s, 0.016, 6);
  k.tube(hb[0], hb[1], -0.18 * s, hb[0], hb[1], -0.29 * s, 0.016, 6);
  // the side stand it leans on (to its left)
  k.part('stand');
  k.mb.mat(L.METAL).hex('#2a2a2a');
  if (kind !== 'kids') k.tube(bb[0] - 0.12, bb[1] + 0.02, -0.05, bb[0] - 0.2, 0.01, -0.2, 0.01, 4);
  // kids' bikes: bright fenders and training wheels
  if (kind === 'kids') {
    fender(k, rx, R, R + 0.035, 0.6, 2.6, '#f0f0ea');
    fender(k, fx, R, R + 0.035, 0.6, 2.2, '#f0f0ea');
    k.mb.mat(L.WHITE).hex('#1a1a1a');
    for (const z of [-0.17, 0.17]) k.ring(rx - 0.04, 0.065, z, 0.05, 0.015, 8, 3);
    k.mb.mat(L.METAL).hex('#b8bcc0');
    k.tube(rx, R, 0.05, rx - 0.04, 0.065, 0.17, 0.008, 3);
    k.tube(rx, R, -0.05, rx - 0.04, 0.065, -0.17, 0.008, 3);
  }
}

// a scooter of the fifty-cubic kind: small fat wheels, a flat floor to put the feet on, a shield in
// front of the legs, the engine beside the back wheel under the seat
export const SCOOT = { R: 0.215, rx: -0.55, fx: 0.63 };
function scooterModel(k, col, h) {
  const { R, rx, fx } = SCOOT, D = '#1e2022', q = (x, y, t, w, a, e, z) => ({ x, y, t, w, a, e, z });
  const steel = '#b4b8bc', dark = h < 0.5, two = h > 0.35 && h < 0.7 ? '#f0ece0' : col;
  for (const [n, x, wd] of [['wr', rx, 1.25], ['wf', fx, 1.1]]) {
    k.part(n).mb.mat(L.WHITE).hex('#17181a');
    k.ring(x, R, 0, R - 0.042, 0.042, 18, 6, 0, TAU, wd);
    k.mb.mat(L.METAL).hex(dark ? '#3a3c40' : '#c0c4c8');
    k.ring(x, R, 0, R - 0.088, 0.012, 14, 4, 0, TAU, 2.6);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.obox(x + Math.cos(a) * 0.065, R + Math.sin(a) * 0.065, 0, 0.065, 0.012, 0.022, a); }
    k.obox(x, R, 0, 0.03, 0.03, 0.05);
  }
  // what turns with the bars: the fork, the mudguard, the headset with its lamp, the mirrors
  k.part('steer').mb.mat(L.METAL).hex('#3a3c40');
  for (const z of [-0.08, 0.08]) { k.tube(fx, R, z, 0.5, 0.47, z * 0.8, 0.017, 6); k.tube(fx, R, z, fx, R, z * 0.5, 0.016, 5); }
  k.tube(0.5, 0.465, -0.066, 0.5, 0.465, 0.066, 0.02, 6); k.tube(0.505, 0.45, 0, 0.29, 0.88, 0, 0.022, 6);
  k.mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex(col);
  k.loft([0.1, 0.55, 1.05, 1.55, 2.05, 2.4].map((a, i) => q(fx + Math.cos(a) * (R + 0.032), R + Math.sin(a) * (R + 0.032), [0.006, 0.013, 0.016, 0.017, 0.015, 0.008][i], [0.045, 0.068, 0.076, 0.078, 0.074, 0.055][i], a, 3)), 10);
  k.loft([q(0.345, 0.79, 0.055, 0.075, 0.45), q(0.32, 0.86, 0.072, 0.105, 0.45), q(0.295, 0.925, 0.075, 0.125, 0.5), q(0.265, 0.98, 0.05, 0.1, 0.7), q(0.25, 1.0, 0.02, 0.06, 0.9)], 12);
  k.mb.mat(L.METAL, 0, F_GLASS).hex(steel);
  const la = 0.32, lx = 0.372, ly = 0.9;
  k.mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#dfe6ea'); k.cap(lx, ly, 0, h < 0.6 ? 0.062 : 0.05, la, 0.02);
  if (h >= 0.6) { k.cap(lx - 0.006, ly - 0.004, 0.072, 0.03, la, 0.014); k.cap(lx - 0.006, ly - 0.004, -0.072, 0.03, la, 0.014); }
  // the little dial on top
  k.mb.mat(L.WHITE).hex(D); k.cap(0.248, 0.995, 0, 0.045, 2.05, 0.008);
  k.mb.mat(L.METAL).hex(D);
  k.line([[0.165, 0.99, -0.33], [0.225, 0.985, -0.16], [0.26, 0.975, 0], [0.225, 0.985, 0.16], [0.165, 0.99, 0.33]], 0.013, 6);
  k.mb.mat(L.WHITE).hex('#151515');
  for (const z of [-1, 1]) {
    k.tube(0.2, 0.988, z * 0.225, 0.165, 0.99, z * 0.335, 0.019, 7);
    k.mb.mat(L.METAL).hex(steel); k.line([[0.262, 0.985, z * 0.15], [0.262, 0.98, z * 0.24], [0.235, 0.975, z * 0.32]], 0.007, 4);   // the brake lever
    k.line([[0.235, 0.99, z * 0.175], [0.25, 1.1, z * 0.21], [0.22, 1.18, z * 0.27]], 0.006, 4);
    k.mb.mat(L.WHITE_GLOSS).hex(D); k.loft([q(0.232, 1.19, 0.034, 0.03, 1.5, 2.4, z * 0.27), q(0.222, 1.192, 0.05, 0.048, 1.5, 2.4, z * 0.272), q(0.2, 1.194, 0.05, 0.048, 1.5, 2.4, z * 0.274)], 10);
    k.mb.mat(L.METAL, 0, F_GLASS).hex('#aab4bc'); k.cap(0.2, 1.194, z * 0.274, 0.04, Math.PI, 0.002, 10); k.mb.mat(L.WHITE).hex('#151515');
  }
  // the shield, the floor, the body under the seat
  k.part('frame').mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex(two);
  k.loft([q(0.27, 0.255, 0.03, 0.16, 1.5, 3.4), q(0.345, 0.285, 0.032, 0.175, 0.95, 3.4), q(0.395, 0.38, 0.032, 0.2, 0.25, 3.4), q(0.4, 0.53, 0.034, 0.215, 0.1, 3.4), q(0.37, 0.67, 0.034, 0.2, 0.42, 3.4), q(0.325, 0.78, 0.03, 0.14, 0.42, 3.2), q(0.305, 0.825, 0.015, 0.08, 0.42, 2.6)], 14);
  k.mb.hex(col);
  k.loft([q(0.425, 0.36, 0.03, 0.05, 0.1), q(0.45, 0.46, 0.05, 0.085, 0.15), q(0.43, 0.6, 0.055, 0.1, 0.4), q(0.375, 0.74, 0.045, 0.085, 0.45), q(0.34, 0.81, 0.02, 0.05, 0.45)], 10);
  k.loft([q(0.33, 0.245, 0.03, 0.14, undefined, 3.6), q(0.2, 0.232, 0.034, 0.172, undefined, 3.6), q(0.02, 0.232, 0.036, 0.175, undefined, 3.6), q(-0.12, 0.25, 0.05, 0.16, undefined, 3.4)], 12);
  k.loft([q(-0.055, 0.45, 0.2, 0.1, undefined, 2.8), q(-0.13, 0.47, 0.215, 0.145, undefined, 2.8), q(-0.3, 0.5, 0.2, 0.172, undefined, 2.8), q(-0.52, 0.565, 0.15, 0.178, undefined, 2.7), q(-0.72, 0.62, 0.1, 0.155, undefined, 2.6), q(-0.87, 0.655, 0.062, 0.11, undefined, 2.5), q(-0.94, 0.67, 0.03, 0.06, undefined, 2.3)], 14);
  k.mb.mat(L.RUBBER || L.WHITE).hex('#2a2b2d');
  k.obox(0.1, 0.269, 0, 0.17, 0.004, 0.14);                       // the mat on the floor
  k.mb.mat(L.WHITE).hex(h > 0.8 ? '#6a4a34' : '#1b1b1c');
  k.loft([q(-0.075, 0.685, 0.02, 0.07), q(-0.13, 0.7, 0.045, 0.115), q(-0.28, 0.712, 0.055, 0.142), q(-0.46, 0.725, 0.056, 0.15), q(-0.6, 0.752, 0.05, 0.14), q(-0.72, 0.76, 0.03, 0.1), q(-0.76, 0.757, 0.012, 0.06)], 12);
  // the engine on the left of the back wheel, the silencer on the right
  k.mb.mat(L.METAL).hex('#54585c');
  k.loft([q(-0.2, 0.235, 0.05, 0.03, undefined, 2.6, -0.1), q(-0.3, 0.235, 0.075, 0.045, undefined, 2.6, -0.105), q(-0.5, 0.225, 0.07, 0.045, undefined, 2.6, -0.105), q(-0.6, 0.215, 0.06, 0.04, undefined, 2.6, -0.105), q(-0.64, 0.215, 0.03, 0.025, undefined, 2.4, -0.105)], 10);
  k.tube(-0.24, 0.23, -0.1, -0.24, 0.25, 0.1, 0.05, 8);
  k.mb.hex(dark ? '#2c2e30' : '#9a9ea2'); k.tube(-0.24, 0.2, 0.06, -0.36, 0.19, 0.125, 0.014, 5);
  k.loft([q(-0.36, 0.2, 0.025, 0.025, undefined, 2, 0.13), q(-0.42, 0.205, 0.045, 0.042, undefined, 2, 0.135), q(-0.72, 0.265, 0.048, 0.044, undefined, 2, 0.14), q(-0.77, 0.275, 0.026, 0.024, undefined, 2, 0.14)], 9);
  k.tube(-0.52, 0.33, -0.11, -0.44, 0.5, -0.1, 0.018, 6);        // the spring
  k.mb.mat(L.WHITE).hex('#17181a'); k.loft([1.55, 1.95, 2.4, 2.8].map((a, i) => q(rx + Math.cos(a) * (R + 0.026), R + Math.sin(a) * (R + 0.026), 0.007, [0.05, 0.062, 0.062, 0.045][i], a, 3)), 8);
  // lamps, plate, rack
  k.mb.mat(L.WHITE_GLOSS, 0, F_GLASS).hex('#b01818'); k.loft([q(-0.9, 0.665, 0.036, 0.085, undefined, 3), q(-0.965, 0.668, 0.028, 0.065, undefined, 3)], 8);
  k.mb.hex('#e07a18'); for (const z of [-1, 1]) { k.loft([q(-0.875, 0.625, 0.017, 0.02, undefined, 2, z * 0.13), q(-0.91, 0.625, 0.012, 0.014, undefined, 2, z * 0.135)], 7); k.loft([q(0.385, 0.65, 0.016, 0.02, undefined, 2, z * 0.17), q(0.42, 0.655, 0.01, 0.013, undefined, 2, z * 0.17)], 7); }
  k.mb.mat(L.METAL).hex(D); k.tube(-0.8, 0.58, 0, -0.93, 0.47, 0, 0.012, 5);
  k.mb.mat(L.WHITE).hex('#eceae2'); k.obox(-0.945, 0.5, 0, 0.004, 0.05, 0.085, -0.35);
  k.mb.mat(L.METAL).hex(D); k.line([[-0.7, 0.735, -0.1], [-0.78, 0.785, -0.1], [-1.0, 0.79, -0.08], [-1.0, 0.79, 0.08], [-0.78, 0.785, 0.1], [-0.7, 0.735, 0.1]], 0.009, 5); k.tube(-0.86, 0.79, -0.092, -0.86, 0.79, 0.092, 0.008, 4);
  if (h * 7 % 1 < 0.4) {   // a box on the rack
    k.mb.mat(L.WHITE_GLOSS).hex(h * 7 % 1 < 0.14 ? '#e8e4da' : '#26282a'); k.loft([q(-0.68, 0.96, 0.13, 0.12, undefined, 4), q(-0.72, 0.965, 0.16, 0.17, undefined, 4), q(-1.0, 0.965, 0.16, 0.17, undefined, 4), q(-1.05, 0.96, 0.13, 0.13, undefined, 4)], 14);
    k.mb.hex('#c02018'); k.obox(-1.045, 0.99, 0, 0.012, 0.018, 0.06);
  }
  // the stand under the middle
  k.part('stand').mb.mat(L.METAL).hex('#2a2c2e');
  for (const z of [-1, 1]) { k.tube(-0.3, 0.2, z * 0.06, -0.36, 0.012, z * 0.13, 0.012, 5); k.obox(-0.375, 0.012, z * 0.135, 0.03, 0.009, 0.016); }
  k.tube(-0.34, 0.08, -0.105, -0.34, 0.08, 0.105, 0.01, 4);
}

// where the wheels touch the ground (local x of the rear and the front contact)
const AXLES = { mama: [-0.6, 0.56], cross: [-0.6, 0.6], velo: [-0.5, 0.5], kids: [-0.42, 0.42], scoot: [SCOOT.rx, SCOOT.fx] };

// (the last one drawn: what cycles.js needs to know to let the player take it)
export const LAST = {};
// The ones somebody rode off on are not there any more when their street is built again. The
// others are noted while a street is built (ctx.rides, world.js), with where in the street's
// mesh they are: cycles.js takes them out of it.
export const TAKEN = new Set();
export const keyOf = (kind, x, z) => kind[0] + Math.round(x * 20) + '_' + Math.round(z * 20);
export const ridden = (mb, kind, x, z) => { const C = mb.ctx; return !!(TAKEN.size && C && C.rides && C.mb === mb && TAKEN.has(keyOf(kind === 'scoot' ? 's' : 'b', x, z))); };
export function parked(mb, x, z, i0, col) {
  const C = mb.ctx; if (!C || !C.rides || C.mb !== mb || LAST.kind === 'kids') return;
  C.rides.push({ key: keyOf(LAST.kind === 'scoot' ? 's' : 'b', x, z), kind: LAST.kind, col: LAST.col, h: LAST.h, x, y: LAST.y, z, yaw: LAST.yaw + Math.PI / 2, pitch: LAST.pitch, lean: LAST.lean, i0, i1: mb.ni, c: col || null });
}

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
  const lean = kind === 'mama' || kind === 'kids' ? 0 : -0.09;
  if (!draw(mb, x, z, yaw, kind, lean, (k) => { if (kind === 'mama') mamachari(k, col, h2); else sport(k, col, h2, kind); })) return false;
  LAST.kind = kind; LAST.col = col; LAST.h = h2;
  return true;
}
// one parked scooter, its nose along `yaw` as the cars have theirs
export function scooterAt(mb, x, z, yaw, col, h) {
  if (!draw(mb, x, z, yaw - Math.PI / 2, 'scoot', 0, (k) => scooterModel(k, col, h))) return false;
  LAST.kind = 'scoot'; LAST.col = col; LAST.h = h;
  return true;
}

// stood on both its wheels at (x, z) and drawn by `build`; false where the ground will not have it
function draw(mb, x, z, yaw, kind, lean, build) {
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
  build(new Kit(mb, lean, pitch, rx, dy));
  LAST.y = (f ? (mb.anch ? mb.anchDy : f(x, 0, z)) : 0) + dy; LAST.pitch = pitch; LAST.lean = lean; LAST.yaw = yaw;
  mb.reset();
  return true;
}

// The one that is ridden: its parts apart, each a geometry in the bike's own frame, with where
// they turn: { parts: { frame, steer, wf, wr, crank, pl, pr, stand }, ... } (cycles.js)
export function rideModel(kind, col, h) {
  const k = new Kit(new MeshBuilder(1024), 0); k.parts = {}; k.part('frame');
  if (kind === 'mama') mamachari(k, col, h); else if (kind === 'scoot') scooterModel(k, col, h); else sport(k, col, h, kind);
  const parts = {}; for (const n in k.parts) if (!k.parts[n].empty) parts[n] = k.parts[n].toGeometry();
  const [rx, fx] = AXLES[kind], M = { kind, col, h, parts, rx, fx };
  if (kind === 'mama') Object.assign(M, { R: 0.335, bb: [-0.12, 0.27], arm: 0.158, pz: 0.15, head: [0.4, 0.73], ax: [-0.344, 0.939], seat: [-0.315, 0.85], grip: [0.197, 1.044, 0.2525], gd: [0.105, -0.014, 0.105], lamp: [0.49, 0.6, 0.068], tail: [rx - 0.2, 0.73], hinge: [rx, 0.335], up: -1.5 });
  else if (kind === 'scoot') Object.assign(M, { R: SCOOT.R, head: [0.5, 0.465], ax: [-0.45, 0.893], seat: [-0.36, 0.775], grip: [0.182, 0.989, 0.28], gd: [0.035, -0.002, 0.11], floor: [0.13, 0.275, 0.1], lamp: [0.4, 0.905, 0], tail: [-0.97, 0.67], hinge: [-0.3, 0.2], up: -1.35 });
  else {
    const G = SPORT[kind], s = G.s, ax = -0.342, ay = 0.94, cr = [fx + ax * (G.R + 0.035), G.R + ay * (G.R + 0.035)], ht = [cr[0] + ax * 0.16 * s, cr[1] + ay * 0.16 * s], bb = [-0.1 * s, G.bb], st = [bb[0] - 0.29 * G.st, bb[1] + 0.957 * G.st];
    Object.assign(M, { R: G.R, bb, arm: Math.hypot(0.06, 0.14 * s), pz: 0.13, head: cr, ax: [ax, ay], seat: [st[0] - 0.04 * s, st[1] + 0.09 * s + 0.045], grip: [ht[0] + G.stem[0], ht[1] + G.stem[1], 0.235 * s], gd: [0, 0, 1], lamp: [ht[0] + G.stem[0] + 0.05, ht[1] + G.stem[1], 0.05], tail: [st[0] - 0.05, st[1]], hinge: [bb[0] - 0.12, bb[1] + 0.02], up: -1.45 });
  }
  M.wb = fx - rx; const l = Math.hypot(M.ax[0], M.ax[1]); M.ax[0] /= l; M.ax[1] /= l;
  return M;
}
