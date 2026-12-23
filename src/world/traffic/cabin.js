// The inside of a car the player can drive: floor, side cards, dashboard with its dials,
// centre console, seats, bench, wheel housings, mirror and visors, a roll cage in the tuned
// ones. Built into the hollow of the body (body.js); heights in the body's own frame, that is
// S.low above the road frame of a lowered car.
import { MeshBuilder, F_ALWAYS } from '../../gfx/builder.js';
import { L } from '../../gfx/textures.js';
import { M, lerp, cl, sheet, poly } from './body.js';

const ST = {                     // [dash, lower dash, seat, seat insert, card, card insert, carpet]
  basic: ['#2b2d30', '#3a3c40', '#4a4d52', '#5a5e64', '#3a3c40', '#54585e', '#26272a'],
  sport: ['#2a2c2f', '#36383c', '#2c2e32', '#4c4f55', '#34363a', '#44474c', '#232427'],
  red: ['#2a2c2f', '#36383c', '#2c2e32', '#8c2026', '#34363a', '#7a1e22', '#232427'],
  lux: ['#2a241f', '#7a6048', '#a98e6c', '#b79c7a', '#7a6048', '#a98e6c', '#3a3028'],
  black: ['#25272a', '#2f3135', '#2a2c30', '#3a3d42', '#2f3135', '#3e4146', '#212325'],
  old: ['#28292b', '#303133', '#2a2a2c', '#39393b', '#2c2c2e', '#39393b', '#272729'],
  cream: ['#c4b8a0', '#d4c9b2', '#c9bda4', '#d8cdb8', '#c9bda4', '#d8cdb8', '#6a6256'],
  kei: ['#3a3a3c', '#8a857c', '#8f8a82', '#a09b92', '#8a857c', '#a09b92', '#3a3835'],
  taxi: ['#2a2c2f', '#36383c', '#3a3c42', '#44474e', '#36383c', '#4a4d54', '#1f2022'],
  work: ['#4a4d50', '#5a5d60', '#3c3e42', '#46494e', '#5a5d60', '#66696c', '#2c2d2f'],
};
function style(S) {
  const D = S.D, n = [...S.kind].reduce((a, c) => a + c.charCodeAt(0), 0);
  if (S.taxi) return 'taxi';
  if (S.kit.cage) return n % 2 ? 'sport' : 'red';
  if (D.van || D.goods) return 'work';
  if (D.old) return n % 4 === 0 ? 'cream' : 'old';
  if (D.lux) return n % 3 ? 'lux' : 'black';
  if (D.tune || D.sport || D.seats === 2) return n % 3 ? 'sport' : 'red';
  if (D.kei) return 'kei';
  return D.modern && n % 2 ? 'black' : 'basic';
}

export function cabin(S, T) {
  const D = S.D, B = S.B, b = T.int, lw = S.low, F = S.floor + lw, C = ST[style(S)], cage = !!S.kit.cage, truck = !!(D.box || D.bed);
  const m = (c, l = L.WHITE) => { b.mat(l, 0, 0, 1).hex(c); b.ca = 255; return b; };
  const cloth = D.lux || D.old ? L.I_LEATHER : L.I_FABRIC, z = (s) => B.z(s), s = (zz) => B.Z0 - zz;
  const xi = (t) => Math.max(0.2, B.xi(cl(t, 0.3, B.L - 0.12)));
  const sy = S.seatY + lw, hipS = s(S.hipZ), steer = S.steerAt, dx = S.drvX;
  // the front of the footwell, the back of the cabin
  const fs = Math.max(0.16, B.G.ws - 0.14), front = B.arch[0], wIn = B.hw - D.ty[1] - 0.2;
  const bench = S.rear === 'bench', notch = B.G.rw < B.L - 0.45;
  const twoRow = bench ? Math.min(hipS + (D.d[3] > 2.7 ? 0.92 : 0.8), B.G.rw - 0.14) : 0;      // hips of the people in the back
  const bs = truck ? B.c1 + 0.02 : bench ? (notch ? twoRow + 0.26 : B.L - 0.16) : Math.min(hipS + 0.42, B.L - 0.2);
  const be = Math.max(bs, truck ? 0 : Math.min(B.G.rw + 0.02, B.L - 0.1));   // where the shelf ends
  // floor: with a tunnel in the middle
  const st = []; const nS = Math.ceil((bs - fs) / 0.22); for (let i = 0; i <= nS; i++) st.push(lerp(fs, bs, i / nS));
  const tun = D.drvF || D.van ? 0.02 : 0.13;
  m(C[6], L.I_CARPET);
  sheet(b, st.map((t) => { const x = xi(t); return [-x, -0.16, -0.12, 0.12, 0.16, x].map((u, i) => [u, F + (i === 2 || i === 3 ? tun : 0), z(t)]); }), [0, 1, 0]);
  sheet(b, [[-1, 1].map((k) => [k * xi(fs), F, z(fs)]), [-1, 1].map((k) => [k * xi(fs), Math.max(F + 0.1, Math.min(F + 0.7, B.capY(fs, xi(fs)) - 0.06)), z(fs) + 0.02])], [0, 0, -1]);
  // side cards: the driver's goes with the door
  const belt = (t) => B.baseY(cl(t, B.sA0, B.sC0)) - 0.004, [d0, d1] = B.dr;
  const card = (t, sd, a, e) => {
    const n = Math.max(1, Math.ceil((e - a) / 0.18)), C2 = [];
    for (let i = 0; i <= n; i++) { const q = lerp(a, e, i / n), x = xi(q), yb = belt(q), w = B.baseX(cl(q, B.sA0, B.sC0)); C2.push([[sd * x, F - 0.02, z(q)], [sd * x, lerp(F, yb, 0.38), z(q)], [sd * (x - 0.02), lerp(F, yb, 0.56), z(q)], [sd * (x - 0.015), lerp(F, yb, 0.78), z(q)], [sd * x, yb - 0.02, z(q)], [sd * (x + 0.012), yb, z(q)], [sd * w, yb + 0.006, z(q)]]); }
    const mm = (c, l = L.WHITE) => { t.mat(l, 0, 0, 1).hex(c); t.ca = 255; };
    mm(C[4]); sheet(t, C2.map((r) => r.slice(0, 2)), [-sd, 0, 0]); sheet(t, C2.map((r) => r.slice(3)), [-sd, 0.4, 0]);
    mm(C[5], cloth); sheet(t, C2.map((r) => r.slice(1, 4)), [-sd, 0, 0]);
  };
  const doorFit = (t, sd, a, e) => { // armrest, pull, winder and the loudspeaker
    const mid = (a + e) / 2, x = xi(mid), yb = belt(mid), ya = lerp(F, yb, 0.56);
    const mm = (c, l = L.WHITE) => { t.mat(l, 0, 0, 1).hex(c); t.ca = 255; };
    const bx = (x0, y0, s0, x1, y1, s1) => t.box(Math.min(sd * x0, sd * x1), y0, z(s1), Math.max(sd * x0, sd * x1), y1, z(s0));
    mm(C[4]); bx(x - 0.075, ya - 0.045, mid - 0.1, x + 0.01, ya, Math.min(e - 0.08, mid + 0.36));
    mm('#0c0d0e'); bx(x - 0.055, ya, mid - 0.06, x - 0.02, ya + 0.003, mid + 0.06);
    t.mat(L.WHITE_GLOSS, 0, 0, 1).hex('#9a9ea3'); bx(x - 0.045, lerp(F, yb, 0.74), a + 0.16, x - 0.02, lerp(F, yb, 0.74) + 0.022, a + 0.26);
    mm('#0e0f10'); t.xcyl(sd * (x - 0.02) - 0.008, sd * (x - 0.02) + 0.008, lerp(F, yb, 0.22), z(a + 0.2), 0.075, 12);
    mm('#2a2b2e'); t.xcyl(sd * (x - 0.028) - 0.004, sd * (x - 0.028) + 0.004, lerp(F, yb, 0.22), z(a + 0.2), 0.05, 10);
  };
  card(b, 1, fs, bs); doorFit(b, 1, d0, d1);
  if (d0 > fs + 0.03) card(b, -1, fs, d0); if (bs > d1 + 0.03) card(b, -1, d1, bs);
  card(T.door, -1, d0, d1); doorFit(T.door, -1, d0, d1);
  // the wheel housings where they reach into the cabin
  m(C[6], L.I_CARPET);
  for (const a of B.arch) for (const sd of [1, -1]) {
    const s0 = a.s - a.R - 0.015, s1 = Math.min(bs + 0.02, a.s + a.R + 0.015), a0 = Math.max(fs, s0);
    if (s1 - a0 < 0.03 || a0 > bs) continue;
    const P = [], n = 8, x0 = wIn - 0.015;
    for (let i = 0; i <= n; i++) { const t = lerp(a0, s1, i / n), h = a.y + Math.sqrt(Math.max(0, (a.R + 0.02) ** 2 - (t - a.s) ** 2)); P.push([[sd * x0, F - 0.02, z(t)], [sd * x0, Math.max(F, h - 0.03), z(t)], [sd * (x0 + 0.03), Math.max(F, h), z(t)], [sd * Math.max(x0 + 0.04, xi(t)), Math.max(F, h), z(t)]]); }
    sheet(b, P, [-sd, 0.6, 0]);
    for (const [i, dir] of [[0, 1], [n, -1]]) { const R = P[i]; if (R[2][1] > F + 0.02) poly(b, [[R[0][0], F - 0.02, R[0][2]], R[1], R[2], R[3], [R[3][0], F - 0.02, R[3][2]]], [0, 0, dir]); }
  }
  // ---- the dashboard: a profile from the windscreen's foot over the edge down to the knees,
  // raised in front of the driver
  const zs = steer.z, yd = Math.min(steer.y + lw + 0.085, belt(B.sA0) + (D.van ? 0.14 : 0.09)), zd = zs + (D.van ? 0.13 : 0.15), hoodW = D.kei ? 0.17 : 0.2;
  const W = xi(s(zd)) + 0.03, nX = 24, prof = (x) => {
    const q = cl(x / W, -1, 1), h = Math.exp(-Math.pow(Math.abs((x - dx) / hoodW), 4)), pn = B.pane('F', cl(x / (B.pane('F', 1, 0)[0][0]), -0.99, 0.99), 0)[0];
    const yf = pn[1] - 0.012, c = Math.exp(-Math.pow(Math.abs(x) / 0.17, 6)) * (D.old ? 0.2 : 1), round = 0.05 * q * q - Math.max(0, zd + 0.1 + 0.05 * q * q - pn[2] + 0.012), zf = Math.max(pn[2] - 0.012, zd + 0.1 + round);
    const y1 = yd + 0.055 * h;
    return [[x, yf, zf], [x, lerp(yf, yd, 0.6) + 0.02 * h, lerp(zf, zd + round, 0.55)], [x, y1, zd + 0.05 - 0.05 * h + round], [x, y1 - 0.012, zd + 0.016 - 0.075 * h + round], [x, y1 - 0.034, zd + 0.012 - 0.07 * h + round], [x, yd - 0.075, zd + 0.045 - 0.02 * h - 0.015 * c + round], [x, yd - 0.13, zd + 0.03 - 0.045 * c + round], [x, yd - 0.3, zd + 0.09 - 0.1 * c + round], [x, yd - 0.36, zd + 0.17 - 0.12 * c + round]];
  };
  const X = Array.from({ length: nX + 1 }, (_, i) => lerp(-W, W, i / nX)), P = X.map(prof);
  m(C[0]); sheet(b, P.map((r) => r.slice(0, 7)), (p) => [0, 0.5, -1]);
  m(C[1]); sheet(b, P.map((r) => r.slice(6)), [0, 0, -1]);
  // vents, the glove box, the middle: radio or screen, the heater's knobs
  const rect = (x0, y0, x1, y1, zz, c, gl) => { if (gl) { b.mat(L.WHITE_GLOSS, 0, 0, 1).hex(c); b.ca = 255; } else m(c); b.box(x0, y0, zz, x1, y1, zz + 0.05); };
  const modern = D.modern && !D.van;
  for (const x of [W - 0.1, -W + 0.1, ...(modern ? [] : [0.065, -0.065])]) { const p = prof(x)[5], y = yd - 0.07, mid = Math.abs(x) < 0.1, zz = p[2] - (mid ? 0.03 : 0.014); rect(x - 0.055, y - 0.032, x + 0.055, y + 0.032, zz, D.lux ? '#8a8d90' : '#141516', D.lux); rect(x - 0.047, y - 0.025, x + 0.047, y + 0.025, zz - 0.003, '#050506'); m('#26272a'); for (let i = 0; i < 4; i++) b.box(x - 0.047, y - 0.02 + i * 0.013, zz - 0.006, x + 0.047, y - 0.016 + i * 0.013, zz); }
  { const zz = prof(-dx)[6][2] + 0.011; m('#0c0d0e'); for (const [a, c, e, g] of [[-dx - 0.2, yd - 0.145, -dx + 0.2, yd - 0.141], [-dx - 0.2, yd - 0.29, -dx + 0.2, yd - 0.286], [-dx - 0.2, yd - 0.29, -dx - 0.196, yd - 0.141], [-dx + 0.196, yd - 0.29, -dx + 0.2, yd - 0.141]]) b.box(a, c, zz - 0.022, e, g, zz + 0.02); }
  const zc = prof(0)[6][2] - 0.012;
  if (modern) { rect(-0.135, yd - 0.105, 0.135, yd + 0.055, zd - 0.045, '#0b0c0d', 1); m('#1a1b1d'); b.box(-0.04, yd - 0.03, zd - 0.04, 0.04, yd + 0.02, zd + 0.06); }
  rect(-0.105, yd - 0.345, 0.105, yd - 0.115, zc, '#1a1b1d');
  if (!modern) rect(-0.092, yd - 0.178, 0.092, yd - 0.125, zc - 0.006, '#070808', 1);
  for (const x of [-0.06, 0, 0.06]) { b.mat(L.WHITE_GLOSS, 0, 0, 1).hex(D.lux ? '#a4a7aa' : '#2c2e31'); b.zcyl(x, yd - 0.225, zc - 0.03, zc, 0.02, 10); m('#e8e8e4'); b.box(x - 0.002, yd - 0.222, zc - 0.0315, x + 0.002, yd - 0.208, zc - 0.029); }
  m('#101112'); for (const x of [-0.07, -0.035, 0, 0.035, 0.07]) b.box(x - 0.013, yd - 0.275, zc - 0.008, x + 0.013, yd - 0.257, zc);
  if (D.lux > 1) { b.mat(L.I_WOOD ?? L.WHITE_GLOSS, 0, 0, 1).hex('#6a4224'); b.box(-W + 0.05, yd - 0.118, zd + 0.018, -0.12, yd - 0.105, zd + 0.06).box(0.12, yd - 0.118, zd + 0.018, W - 0.05, yd - 0.105, zd + 0.06); }
  // the instruments' panel, black, under the hood
  { const p = prof(dx); m('#08090a'); poly(b, [[dx - hoodW * 0.86, yd - 0.095, p[5][2] - 0.012], [dx + hoodW * 0.86, yd - 0.095, p[5][2] - 0.012], [dx + hoodW * 0.86, yd + 0.022, p[5][2] - 0.004], [dx - hoodW * 0.86, yd + 0.022, p[5][2] - 0.004]], [0, 0.1, -1]); S.dialAt = { x: dx, y: yd - 0.035 - lw, z: p[5][2] - 0.017, w: hoodW * 0.86, yd: yd - lw, zc, zd, W }; }
  // the column, its switches
  m('#303236'); { const y = steer.y + lw, cy = Math.sin(steer.tilt), cz = Math.cos(steer.tilt); b.pipe(dx, y - cy * 0.0, zs + 0.03, dx, y - cy * 0.24, zs + 0.03 + cz * 0.24, 0.042, 8, true); for (const sd of [1, -1]) b.pipe(dx, y - 0.02, zs + 0.06, dx + sd * 0.16, y + 0.012, zs + 0.055, 0.007, 5, true); }
  if (S.taxi) { m('#1a1b1d'); b.box(-0.09, yd + 0.005, zd + 0.02, 0.09, yd + 0.085, zd + 0.1); }
  // pedals
  b.mat(L.WHITE_GLOSS, 0, 0, 1).hex(cage || D.sport ? '#a4a7aa' : '#2a2b2d'); for (const [x, w] of [[0.13, 0.035], [0.02, 0.05], [-0.11, 0.026]]) if (x < 0.1 || (S.D.tune || D.old)) { const pz = Math.min(z(fs) - 0.06, S.hipZ + 0.86); b.box(dx + x - w, F + 0.09, pz, dx + x + w, F + 0.17, pz + 0.012); b.box(dx + x - 0.008, F + 0.13, pz + 0.01, dx + x + 0.008, F + 0.15, z(fs)); }
  // console, gear lever, handbrake
  const colShift = D.van || S.taxi || D.kei && !D.tune && !D.sport;
  if (!colShift) {
    const c0 = zc + 0.02, c1 = S.hipZ - 0.02, y = F + Math.min(0.3, S.seatH * 0.9 + 0.05), lz = Math.min(zs - 0.1, S.hipZ + 0.42);
    m(C[1]); const K = [0, 0.25, 0.5, 0.8, 1].map((t) => { const zz = lerp(c0, c1, t), w = lerp(0.095, 0.08, t), yy = y + 0.05 * Math.pow(1 - t, 2); return [[-w - 0.01, F, zz], [-w, yy - 0.015, zz], [-w + 0.015, yy, zz], [w - 0.015, yy, zz], [w, yy - 0.015, zz], [w + 0.01, F, zz]]; });
    sheet(b, K, (p) => [p[0], p[1] - F - 0.1, 0]); poly(b, K[4], [0, 0, -1]);
    m('#121314'); b.cyl(0, y, lz, 0.05, 0.018, 0.07, 10, 0);
    b.mat(L.WHITE_GLOSS, 0, 0, 1).hex('#b4b7ba').pipe(0, y + 0.05, lz, 0.005, y + 0.13, lz - 0.02, 0.006, 6);
    if (S.kit.tuned === 2) b.hex('#c81c62').pipe(0.005, y + 0.11, lz - 0.017, 0.006, y + 0.2, lz - 0.03, 0.014, 8, true); else { m(D.lux ? '#5a3a20' : '#17181a'); b.cyl(0.005, y + 0.115, lz - 0.02, 0.02, 0.023, 0.028, 10).cyl(0.005, y + 0.143, lz - 0.02, 0.023, 0.01, 0.012, 10); }
    if (!modern) { m('#17181a'); b.pipe(-0.035, y + 0.01, lz - 0.2, -0.035, y + 0.055, lz - 0.02 - 0.06, 0.013, 8, true); }
    else { m('#0c0d0e'); for (const zz of [lz - 0.12, lz - 0.21]) b.cyl(0.0, y - 0.0, zz, 0.036, 0.036, 0.003, 14); }
  } else { m(C[1]); if (D.van) b.box(-0.1, F, S.hipZ - 0.2, 0.1, F + S.seatH - 0.02, S.hipZ + 0.2); m('#17181a'); b.pipe(0.06, yd - 0.24, zc - 0.005, 0.05, yd - 0.18, zc - 0.13, 0.007, 6, true); b.pipe(0.05, yd - 0.195, zc - 0.1, 0.048, yd - 0.17, zc - 0.15, 0.018, 8, true); }
  // ---- seats
  const seat = (x, zh, w, o = {}) => {
    const y0 = sy - 0.02 + (o.y || 0), zf = zh + 0.36, zr = zh - 0.12, bk = o.bucket, hB = bk ? 0.03 : 0.022, u = [-1, -0.86, -0.62, -0.3, 0, 0.3, 0.62, 0.86, 1], rise = (q) => (Math.abs(q) > 0.7 ? hB * (bk ? 2 : 1.2) : 0), h = w / 2;
    // cushion
    const Z = [[zr, -0.02], [zh, 0], [zh + 0.2, 0.012], [zf - 0.05, 0.022], [zf - 0.01, 0.004], [zf, -0.05], [zf - 0.03, -(y0 - F) + 0.03]];
    const G = Z.map(([zz, dy], i) => u.map((q) => { const e = Math.abs(q) === 1; return [x + q * h, y0 + dy + (e ? -0.06 : i < 5 ? rise(q) : 0) - (i === 6 && !e ? 0 : 0), zz]; }));
    m(C[2], cloth); sheet(b, G.map((r) => r.slice(0, 3)), (p) => [p[0] < x - h * 0.9 ? -0.3 : 0, 1, 0.1]); sheet(b, G.map((r) => r.slice(6)), (p) => [0, 1, 0.1]); m(C[3], cloth); sheet(b, G.map((r) => r.slice(2, 7)), [0, 1, 0.15]);
    m(bk ? '#141517' : C[2], bk ? L.WHITE : cloth); for (const sd of [1, -1]) poly(b, [[x + sd * h, y0 - 0.055, zr], [x + sd * h, y0 - 0.04, zf - 0.02], [x + sd * h * 0.94, F + 0.03, zf - 0.04], [x + sd * h * 0.94, F + 0.03, zr]], [sd, 0, 0]);
    // back: leaning, bolstered, narrower to the top
    const ln = o.lean ?? 0.36, H = o.h || 0.6, tz = zr + 0.02, V = [0, 0.12, 0.35, 0.6, 0.82, 0.95, 1], th = 0.1;
    const wd = (v) => (bk ? h * (0.96 - 0.02 * v + (v > 0.6 && v < 0.9 ? 0.08 : 0) - (v > 0.93 ? 0.4 : 0)) : h * (0.97 - 0.1 * v * v - (v === 1 ? 0.06 : 0)));
    const at = (q, v, d) => { const l = v * H, lum = 0.02 * Math.sin(Math.PI * Math.min(1, v * 1.4)); return [x + q * wd(v), y0 - 0.02 + l * Math.cos(ln) + d * Math.sin(ln) * 0.6, tz - l * Math.sin(ln) + d * Math.cos(ln) + lum]; };
    const R = V.map((v) => u.map((q) => at(q, v, (Math.abs(q) === 1 ? -0.03 : (Math.abs(q) > 0.7 ? (bk ? 0.075 : 0.035) * (v < 0.9 ? 1 : 0.3) : 0)) - (v === 1 ? 0.04 : 0))));
    m(C[2], cloth); sheet(b, R.map((r) => r.slice(0, 3)), [0, 0.2, 1]); sheet(b, R.map((r) => r.slice(6)), [0, 0.2, 1]); m(C[3], cloth); sheet(b, R.map((r) => r.slice(2, 7)), [0, 0.2, 1]);
    m(bk ? (o.shell || '#17181a') : C[2], bk ? L.WHITE : cloth);
    const K = V.map((v) => [-1, -0.8, 0, 0.8, 1].map((q) => at(q, v, Math.abs(q) === 1 ? -0.03 : -th * (v === 1 ? 0.7 : 1)))); sheet(b, K, [0, -0.2, -1]);
    sheet(b, [R[6], u.map((q) => at(q, 1, Math.abs(q) === 1 ? -0.03 : -th * 0.7))], [0, 1, 0]);
    // headrest
    const c = at(0, 1.0, -0.05), hy = Math.cos(ln), hz = -Math.sin(ln);
    if (bk) { m(C[2], cloth); const hw = h * 0.5; const Q = [0, 0.4, 0.8, 1].map((v) => [-1, -0.6, 0, 0.6, 1].map((q) => [x + q * hw * (1 - 0.25 * v * v), c[1] - 0.03 + v * 0.22 * hy, c[2] + 0.035 + v * 0.22 * hz * 0.5 - (Math.abs(q) === 1 ? 0.05 : 0) - (v === 1 ? 0.04 : 0)])); sheet(b, Q, [0, 0, 1]); sheet(b, Q.map((r) => r.map((p) => [p[0], p[1], p[2] - 0.055 + (Math.abs(p[0] - x) > hw * 0.8 ? 0.05 : 0)])), [0, 0, -1]); m('#0a0a0b'); for (const sd of [1, -1]) { const e = at(sd * 0.42, 0.93, 0.006); b.box(e[0] - 0.035, e[1] - 0.03, e[2] - 0.004, e[0] + 0.035, e[1] + 0.02, e[2] + 0.004); } }
    else if (o.head !== 0) { b.mat(L.WHITE_GLOSS, 0, 0, 1).hex('#8d9196'); for (const sd of [1, -1]) b.pipe(x + sd * 0.06, c[1] - 0.02, c[2] + 0.01, x + sd * 0.06, c[1] + 0.09, c[2] - 0.03, 0.006, 5); m(S.taxi ? '#e8e8e4' : C[2], cloth); const ym = c[1] + 0.13, zm = c[2] - 0.035; const n = 10, rg = []; for (const [k, dy] of [[0.55, -0.075], [0.95, -0.05], [1, 0], [0.92, 0.055], [0.5, 0.08]]) rg.push(Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2; return [x + Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.6) * 0.125 * k, ym + dy, zm - dy * 0.25 + Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.6) * 0.045 * k]; })); sheet(b, rg, (p) => [p[0] - x, 0, p[2] - zm]); poly(b, rg[4].slice(0, -1), [0, 1, 0]); poly(b, rg[0].slice(0, -1), [0, -1, 0]); }
    if (S.taxi) { m('#e8e8e4', L.I_FABRIC); sheet(b, [0.62, 0.8, 0.96].map((v) => [-0.9, -0.5, 0, 0.5, 0.9].map((q) => at(q, v, 0.012 + (Math.abs(q) > 0.7 ? 0.035 : 0)))), [0, 0.2, 1]); }
  };
  const wS = D.kei ? 0.44 : D.lux ? 0.54 : 0.5, zh = S.hipZ;
  seat(dx, zh, cage ? 0.47 : wS, { bucket: cage || S.kit.tuned && D.tune, shell: '#c01c1e' });
  if (!cage) seat(-dx, zh, wS, {});
  if (bench) {
    const z2 = z(twoRow), w2 = 2 * Math.min(xi(twoRow) - 0.02, xi(Math.min(bs, twoRow + 0.2)) - 0.02);
    seat(0, z2, w2, { y: 0.0, h: notch ? 0.5 : 0.56, lean: 0.3, head: D.old ? 0 : undefined });
    const third = !notch && D.w && D.w.length === 6 && !D.goods && B.L - twoRow > 1.3;
    if (third) seat(0, z(twoRow + 0.86), Math.min(w2, 2 * wIn - 0.02), { h: 0.52, lean: 0.25, head: 0 });
  }
  // the back wall, the shelf under the rear window or the boot of a hatchback
  m(C[4]);
  const yB = (t) => B.baseY(cl(t, B.sA0, B.sC0)) + 0.004, xb = xi(bs);
  if (truck) sheet(b, [[-1, 1].map((k) => [k * xb, F, z(bs)]), [-1, 1].map((k) => [k * xb, yB(bs), z(bs)])], [0, 0, 1]);
  else {
    sheet(b, [[-1, 0, 1].map((k) => [k * xb, F, z(bs)]), [-1, 0, 1].map((k) => [k * xb, yB(bs) - 0.01, z(bs)])], [0, 0, 1]);
    if (be > bs + 0.04) { m(C[6], L.I_CARPET); const n = 4; sheet(b, Array.from({ length: n + 1 }, (_, i) => { const t = lerp(bs, be, i / n), xe = Math.min(B.baseX(cl(t, B.sA0, B.sC0)), t > B.sC0 ? B.baseX(B.sC0) * Math.pow(cl((B.G.rw - t) / Math.max(0.01, B.G.rw - B.sC0)), 0.45) + 0.02 : 9), y = Math.min(yB(t), B.capY(t, 0)) + 0.002; return [-1, 0, 1].map((k) => [k * xe, y, z(t)]); }), [0, 1, 0]); }
  }
  // the mirror, visors, the roof lamp
  const G = B.G, ra = B.a1 + 0.05, yr = B.R(B.a1 + 0.02) - 0.045;
  { const y = yr - 0.075, zz = z(ra) + 0.02; m('#17181a'); b.pipe(0, yr + 0.01, zz + 0.0, 0, y, zz - 0.03, 0.008, 6); const n = 12, R0 = [], R1 = []; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, e = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.7); R0.push([e(Math.cos(a)) * 0.12, y + e(Math.sin(a)) * 0.032, zz - 0.045]); R1.push([e(Math.cos(a)) * 0.1, y + e(Math.sin(a)) * 0.024, zz - 0.012]); } sheet(b, [R0, R1], (p) => [p[0], p[1] - y, 0]); poly(b, R1.slice(0, -1), [0, 0, 1]); poly(b, R0.slice(0, -1), [0, 0, -1]); b.mat(L.WHITE_GLOSS, 0, 0, 1).hex('#8b98a2'); poly(b, R0.slice(0, -1).map((p) => [p[0] * 0.94, y + (p[1] - y) * 0.88, p[2] - 0.0015]), [0, 0, -1]); }
  m(D.lux ? '#b0a48e' : '#a8a49c', L.I_FABRIC);
  for (const sd of [1, -1]) { const x0 = 0.09, x1 = Math.max(0.25, B.sideX(ra + 0.1, yr) - 0.12); sheet(b, [0, 0.5, 1].map((t) => { const q = ra + 0.03 + t * 0.15, y = B.R(q) - 0.05 - 0.004; return [[sd * x0, y, z(q)], [sd * x1, y - 0.012, z(q)]]; }), [0, -1, 0]); }
  b.mat(L.WHITE, 0.6, 0, 0.2).hex('#fff4dc'); b.ca = 255; { const q = (B.a1 + B.c1) / 2 - 0.1; b.box(-0.06, B.R(q) - 0.05, z(q) - 0.045, 0.06, B.R(q) - 0.036, z(q) + 0.045); }
  // seat belts on the middle pillars
  m('#101112'); for (const sd of [1, -1]) if (!cage) { const q = d1 + 0.05, y1 = B.sailTop(q) - 0.14, a = B.side(q, y1, -0.05)[0], x2 = xi(q) - 0.02; const Pp = [[a[0], y1, z(q)], [B.side(q, yB(q) + 0.1, -0.05)[0][0], yB(q) + 0.1, z(q)], [x2, yB(q) - 0.1, z(q)], [x2, F + 0.1, z(q)]]; sheet(b, Pp.map((p) => [[sd * p[0], p[1], p[2] - 0.022], [sd * p[0], p[1], p[2] + 0.022]]), [-sd, 0, 0]); }
  // the cage of a tuned car
  if (cage) {
    const col = ['#e8e8e4', '#c01c1e', '#2a5ad0', '#e8b818'][[...S.kind].length % 4], r = 0.019, qs = Math.min(d1 + 0.09, B.sC1 - 0.05), pt = (t, y) => { const p = B.side(t, y, -0.055)[0]; return p; };
    const tube = (Q) => { for (let i = 0; i < Q.length - 1; i++) b.pipe(...Q[i], ...Q[i + 1], r, 7); };
    b.mat(L.WHITE_GLOSS, 0, 0, 1).hex(col); b.ca = 255;
    const yt = B.sailTop(qs) - 0.06, yh = B.R(qs) - 0.075, xt = pt(qs, yt)[0], xm = xi(qs) - 0.035, hoop = (t, bot) => { const y1 = B.sailTop(t) - 0.06, x1 = pt(t, y1)[0], x2 = pt(t, yB(t) + 0.06)[0]; return [[-xi(t) + 0.035, bot, z(t)], [-x2, yB(t) + 0.04, z(t)], [-x1, y1, z(t)], [-x1 + 0.09, B.R(t) - 0.075, z(t)], [x1 - 0.09, B.R(t) - 0.075, z(t)], [x1, y1, z(t)], [x2, yB(t) + 0.04, z(t)], [xi(t) - 0.035, bot, z(t)]]; };
    tube(hoop(qs, F));
    b.pipe(-xm, F + 0.12, z(qs), xt - 0.05, yh, z(qs), r, 7); b.pipe(-xm + 0.02, sy + 0.32, z(qs), xm - 0.02, sy + 0.32, z(qs), r, 7);
    for (const sd of [1, -1]) { // along the roof, down beside the windscreen, along the sill
      const f = B.sA1 + 0.03, yf = B.sailTop(f) - 0.05, a = pt(f, yf), g = B.sA0 + 0.06, h = pt(g, B.sailTop(g) - 0.01);
      tube([[sd * xt, yt, z(qs)], [sd * a[0], yf, z(f)], [sd * Math.min(h[0], xi(g) - 0.02), belt(g) + 0.0, z(g)], [sd * (xi(g) - 0.035), F, z(g) + 0.02]]);
      if (sd > 0) { b.pipe(xi(d0 + 0.1) - 0.05, F + 0.42, z(d0 + 0.08), xm - 0.01, F + 0.14, z(qs), r, 7); b.pipe(xi(d0 + 0.1) - 0.05, F + 0.14, z(d0 + 0.08), xm - 0.01, F + 0.42, z(qs), r, 7); }
      if (!truck && B.G.rw > qs + 0.5) { const e = Math.min(B.G.rw - 0.12, qs + 1.0); b.pipe(sd * (xt - 0.04), yt + 0.01, z(qs), sd * Math.min(0.5, wIn), Math.max(F + 0.3, yB(e) + 0.01), z(e), r, 7); }
    }
  }
}

// the segments of a figure: top, bottom, left upper, left lower, right upper, right lower, middle
const SEGR = [[-0.006, 0.011, 0.006, 0.0125], [-0.006, -0.0125, 0.006, -0.011], [0.0048, 0, 0.0062, 0.012], [0.0048, -0.012, 0.0062, 0], [-0.0062, 0, -0.0048, 0.012], [-0.0062, -0.012, -0.0048, 0], [-0.006, -0.0008, 0.006, 0.0008]];
const SEG7 = { 0: [1, 1, 1, 1, 1, 1, 0], 8: [1, 1, 1, 1, 1, 1, 1] };
// what glows in the dash at night: the needles and marks of the clocks, the radio or screen
cabin.dials = (S, b) => {
  const A = S.dialAt, D = S.D, lw = S.low;
  if (!A) return;
  const y = A.y + lw, z0 = A.z, modern = D.modern && !D.van, col = (c, e = 1.2) => { b.mat(L.WHITE, e, F_ALWAYS).hex(c); b.ca = 255; };
  // (seen from the driver's seat: the left of the car is on the +x side)
  const bar = (x, yy, a, r0, r1, w, zz = z0) => { const c = Math.cos(a), s = Math.sin(a), px = -s * w, py = c * w; poly(b, [[x + c * r0 - px, yy + s * r0 - py, zz], [x + c * r1 - px, yy + s * r1 - py, zz], [x + c * r1 + px, yy + s * r1 + py, zz], [x + c * r0 + px, yy + s * r0 + py, zz]], [0, 0, -1]); };
  const clock = (x, r, need, n = 11, red = 0) => {
    for (let i = 0; i < n; i++) { const a = -0.72 + (i / (n - 1)) * (Math.PI + 1.44); if (red && a < -0.1) col('#ff3020', 1.4); else col(D.old ? '#e8f0e0' : '#f0f4f8', 0.9); bar(x, y, a, r * 0.84, r, 0.0011); }
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; col(D.old ? '#5a7a5a' : '#3a4a5a', 0.5); bar(x, y, a, r * 1.03, r * 1.045, r * 0.135); }
    col('#ff4a18', 1.6); bar(x, y, need, 0, r * 0.8, 0.0014, z0 - 0.001);
  };
  const w = A.w;
  if (modern && !D.old && S.kind !== 'model3') {
    col('#0f2238', 0.7); poly(b, [[A.x - w * 0.92, y - 0.046, z0 + 0.0005], [A.x + w * 0.92, y - 0.046, z0 + 0.0005], [A.x + w * 0.92, y + 0.046, z0 + 0.0005], [A.x - w * 0.92, y + 0.046, z0 + 0.0005]], [0, 0, -1]);
    clock(A.x + w * 0.52, 0.04, 2.9); clock(A.x - w * 0.52, 0.04, 3.4, 9, 1);
  } else if (S.kind !== 'model3') {
    clock(A.x + w * 0.42, 0.046, 3.6); clock(A.x - w * 0.36, 0.046, 3.7, 9, 1);
    for (const [dx, a] of [[0.93, 1.2], [-0.86, 1.9]]) { col('#f0f4f8', 0.8); for (let i = 0; i < 5; i++) bar(A.x + w * dx, y - 0.012, 0.5 + i * 0.53, 0.017, 0.021, 0.0009); col('#ff4a18', 1.6); bar(A.x + w * dx, y - 0.012, a, 0, 0.016, 0.0011, z0 - 0.001); }
  }
  if (modern) { // the screen in the middle: a map
    const yd = A.yd + lw, z1 = A.zd - 0.0465, R = (x0, y0, x1, y1, c, e, k = 0) => { col(c, e); poly(b, [[x0, y0, z1 - k * 0.0006], [x1, y0, z1 - k * 0.0006], [x1, y1, z1 - k * 0.0006], [x0, y1, z1 - k * 0.0006]], [0, 0, -1]); };
    R(-0.126, yd - 0.096, 0.126, yd + 0.046, '#122030', 0.8); R(-0.126, yd - 0.05, 0.126, yd - 0.046, '#5a7a9a', 0.8, 1); R(0.03, yd - 0.096, 0.035, yd + 0.046, '#5a7a9a', 0.8, 1); R(-0.07, yd - 0.096, -0.066, yd + 0.046, '#3a5a7a', 0.8, 1); R(-0.126, yd + 0.01, 0.126, yd + 0.013, '#3a5a7a', 0.8, 1); R(0.029, yd - 0.05, 0.036, yd + 0.0, '#40b0ff', 1.6, 2); R(0.024, yd - 0.054, 0.041, yd - 0.042, '#ffffff', 1.8, 3);
  } else {
    const yd = A.yd + lw, z1 = A.zc - 0.0075; col(D.old ? '#ffd080' : D.lux ? '#80ffc0' : '#50ff90', 1.1);
    // the radio: a station's number in seven-segment figures (+x is on the driver's left)
    [8, 0, 0].forEach((d, i) => { const x = 0.03 - i * 0.02 - (i > 1 ? 0.008 : 0); SEG7[d].forEach((on, q) => { if (on) { const [x0, y0, x1, y1] = SEGR[q]; poly(b, [[x + x0, yd - 0.15 + y0, z1], [x + x1, yd - 0.15 + y0, z1], [x + x1, yd - 0.15 + y1, z1], [x + x0, yd - 0.15 + y1, z1]], [0, 0, -1]); } }); });
    poly(b, [[-0.027, yd - 0.1625, z1], [-0.0248, yd - 0.1625, z1], [-0.0248, yd - 0.16, z1], [-0.027, yd - 0.16, z1]], [0, 0, -1]);
  }
  if (S.taxi) { col('#ff3a20', 1.5); const y1 = A.yd + lw + 0.045, z1 = A.zd + 0.018; for (let i = 0; i < 3; i++) { const x = 0.05 - i * 0.045; for (const [a, c, e, f] of [[-0.013, 0.021, 0.013, 0.025], [-0.013, -0.025, 0.013, -0.021], [0.011, -0.024, 0.014, 0.024], [-0.014, -0.024, -0.011, 0.024]]) poly(b, [[x + a, y1 + c, z1], [x + e, y1 + c, z1], [x + e, y1 + f, z1], [x + a, y1 + f, z1]], [0, 0, -1]); } }
  col('#30ff60', 0.9); bar(A.x, y + 0.034, 0, -0.004, 0.004, 0.002);
};

// the steering wheel in its own frame: centre at 0, the rim across x and y, the driver's side
// towards -z
export function steeringWheel(S) {
  const b = new MeshBuilder(2048), D = S.D, R = S.steerAt.R, old = D.old, tuned = S.kit.tuned === 2, r = old ? 0.011 : 0.0145, n = 28, k = 8;
  const rim = D.lux ? '#5a4632' : '#303236';
  b.mat(L.I_LEATHER, 0, 0, 1).hex(old ? '#5a3418' : rim);
  const P = [];
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); P.push(Array.from({ length: k + 1 }, (_, j) => { const t = (j / k) * Math.PI * 2, q = R + Math.cos(t) * r; return [c * q, s * q, Math.sin(t) * r * 1.1]; })); }
  sheet(b, P, (p) => { const l = Math.hypot(p[0], p[1]) || 1; return [p[0] - (p[0] / l) * R, p[1] - (p[1] / l) * R, p[2]]; });
  const dish = tuned ? 0.05 : 0.022, spoke = (a, w0, w1, c, gl) => {
    b.mat(gl ? L.WHITE_GLOSS : L.WHITE, 0, 0, 1).hex(c);
    const cs = Math.cos(a), sn = Math.sin(a), at = (q, w, z) => [cs * q - sn * w, sn * q + cs * w, z], Q = [[0.045, w0, dish], [R * 0.6, (w0 + w1) / 2, dish * 0.7], [R - 0.004, w1, 0]];
    sheet(b, Q.map(([q, w, z]) => [at(q, -w, z - 0.004), at(q, w, z - 0.004)]), [0, 0, -1]); sheet(b, Q.map(([q, w, z]) => [at(q, -w, z + 0.006), at(q, w, z + 0.006)]), [0, 0, 1]);
    for (const sd of [1, -1]) sheet(b, Q.map(([q, w, z]) => [at(q, sd * w, z - 0.004), at(q, sd * w, z + 0.006)]), [-sn * sd, cs * sd, 0]);
  };
  const metal = tuned || old || D.sport, c = metal ? (old ? '#b4b8bc' : '#7c8086') : D.lux ? '#4a3a2c' : '#3a3c41';
  for (const a of old ? [0.12, Math.PI - 0.12, -Math.PI / 2] : D.van || D.kei && !D.sport ? [-0.25, Math.PI + 0.25] : [0.05, Math.PI - 0.05, -Math.PI / 2]) spoke(a, metal ? 0.016 : 0.032, metal ? 0.012 : 0.02, c, metal);
  // the hub
  const hub = metal ? 0.045 : 0.066, H = (q, z) => Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI * 2, e = metal ? 1 : 0.75, g = (v) => Math.sign(v) * Math.pow(Math.abs(v), e); return [g(Math.cos(a)) * hub * q * (metal ? 1 : 1.12), g(Math.sin(a)) * hub * q * (metal ? 1 : 0.86) - (metal ? 0 : 0.01), z]; });
  b.mat(L.WHITE, 0, 0, 1).hex(metal ? '#141517' : c); sheet(b, [H(1.0, 0.045), H(1.0, dish - 0.008), H(0.9, dish - 0.02), H(0, dish - 0.024)], (p) => [p[0], p[1], p[2] < 0.03 ? -0.05 : 0]);
  b.mat(L.WHITE_GLOSS, 0, 0, 1).hex(tuned ? '#c81c62' : '#a4a8ac'); poly(b, Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return [Math.cos(a) * 0.016, Math.sin(a) * 0.012 - (metal ? 0 : 0.005), dish - 0.0255]; }), [0, 0, -1]);
  return b.toGeometry();
}
