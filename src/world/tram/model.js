// The tram: two sections joined by bellows, low floor, wide windows, a rounded front with a
// driver's cab at either end. Built like the railway cars (transit/models.js): one section, its
// front at +x, x along the body, y up from the rails.
import { MeshBuilder, F_ALWAYS } from '../../gfx/builder.js';
import { L } from '../../gfx/textures.js';
import { q, zPanel, xPanel, pole, barX, wheel } from '../transit/models.js';

export const TRAM_LEN = 9.4;
const BODY = '#e6e0d2', DARK = '#23282b';

export function tramSection(color, front) {
  const ext = new MeshBuilder(16384), int = new MeshBuilder(16384), gl = new MeshBuilder(2048), lod = new MeshBuilder(2048);
  const Lh = TRAM_LEN / 2, W = 1.2, Wi = 1.12, F = 0.32, C = 2.16, top = F + C + 0.12, skirt = 0.16, winY0 = F + 0.72, winY1 = F + 1.9;
  const x0 = -Lh, x1 = Lh - 1.75, xw = Lh - 0.85, dw = 1.25, dh = 1.98;   // saloon x0..x1, cab to the nose
  const doors = [-2.75, 1.05].map((x) => ({ x0: x - dw / 2, x1: x + dw / 2, x }));
  // side walls: window bays between the doors, the lower half in the colour of the line
  const runs = [[x0, doors[0].x0], [doors[0].x1, doors[1].x0], [doors[1].x1, xw]];
  const wins = [];
  for (const [a, b] of runs) { const p = a + 0.12, r = b - 0.12, n = Math.max(1, Math.round((r - p) / 1.35)); for (let i = 0; i < n; i++) wins.push([p + (r - p) * i / n + (i ? 0.035 : 0), p + (r - p) * (i + 1) / n - (i < n - 1 ? 0.035 : 0)]); }
  const band = F + 0.5, ads = [];
  for (const sd of [-1, 1]) {
    const zo = sd * W, zi = sd * Wi, zl = Math.min(zo, zi), zh = Math.max(zo, zi);
    for (const [a, b] of runs) {
      ext.mat(L.PAINT).hex(color); zPanel(ext, a, b, skirt, band, zo, sd);
      ext.hex(BODY); zPanel(ext, a, b, band, winY0, zo, sd);
      ext.hex(DARK); let t = a; for (const [p, r] of wins) if (p >= a && r <= b) { zPanel(ext, t, p, winY0, winY1, zo, sd); t = r; } zPanel(ext, t, b, winY0, winY1, zo, sd);
      ext.hex(BODY); zPanel(ext, a, b, winY1, top, zo, sd);
      int.mat(L.I_PLASTER, 0, 0, 1).hex('#dcdad2'); const e = Math.min(b, x1); if (e > a) { zPanel(int, a, e, F, winY0, zi, -sd); zPanel(int, a, e, winY1, top - 0.1, zi, -sd); t = a; for (const [p, r] of wins) if (p >= a && r <= b && p < e) { zPanel(int, t, p, winY0, winY1, zi, -sd); t = r; } if (e > t) zPanel(int, t, e, winY0, winY1, zi, -sd); }
    }
    ext.hex('#f4efe2'); for (const [a, b] of runs) zPanel(ext, a, b, band - 0.02, band + 0.03, sd * (W + 0.004), sd);
    // adverts: a long panel between the doors outside, strips over the windows inside
    { const w = 2.24, h = 0.56, x = (doors[0].x1 + doors[1].x0) / 2, y = 0.42; ext.mat(L.METAL).hex('#b9bdbb'); zPanel(ext, x - w / 2 - 0.025, x + w / 2 + 0.025, y - 0.025, y + h + 0.025, sd * (W + 0.008), sd); ads.push({ k: 'adw', x, y, z: sd * (W + 0.011), w, h, yaw: sd > 0 ? 0 : Math.PI, out: 1 }); }
    for (const [a, b] of wins) if (b < x1 && b - a > 0.85) { const h = 0.21, w = h * 4, x = (a + b) / 2; int.mat(L.PAINT, 0, 0, 1).hex('#9da3a0'); zPanel(int, x - w / 2 - 0.012, x + w / 2 + 0.012, winY1 + 0.02, winY1 + 0.044 + h, sd * (Wi - 0.005), -sd); ads.push({ k: 'adw', x, y: winY1 + 0.032, z: sd * (Wi - 0.009), w, h, yaw: sd > 0 ? Math.PI : 0 }); }
    for (const [a, b] of wins) {
      ext.mat(L.PAINT).hex('#30363a'); ext.flat(a, zl, b, zh, winY0, 1); ext.flat(a, zl, b, zh, winY1, 1, true); xPanel(ext, zl, zh, winY0, winY1, a, 1); xPanel(ext, zl, zh, winY0, winY1, b, -1);
      gl.mat(0).hex('#93a7ab').alpha(0.2); zPanel(gl, a, b, winY0, winY1, sd * (W - 0.03), sd); zPanel(gl, a, b, winY0, winY1, sd * (W - 0.03), -sd);
    }
    for (const d of doors) {
      ext.mat(L.PAINT).hex(color); zPanel(ext, d.x0, d.x1, skirt, F, zo, sd); ext.hex(BODY); zPanel(ext, d.x0, d.x1, F + dh, top, zo, sd);
      ext.hex('#8e9399'); xPanel(ext, zl, zh, F, F + dh, d.x0, 1); xPanel(ext, zl, zh, F, F + dh, d.x1, -1); ext.flat(d.x0, zl, d.x1, zh, F + dh, 1, true);
      ext.mat(L.METAL).hex('#9aa0a6').flat(d.x0, zl, d.x1, zh, F + 0.004, 1);
      int.mat(L.TACTILE, 0, 0, 1).hex('#e8c030').flat(d.x0, Math.min(zi, zi - sd * 0.28), d.x1, Math.max(zi, zi - sd * 0.28), F + 0.005, 1);
      int.mat(L.I_PLASTER, 0, 0, 1).hex('#dcdad2'); zPanel(int, d.x0, d.x1, F + dh, top - 0.1, zi, -sd);
      int.mat(L.WHITE, 1.2, F_ALWAYS, 1).hex('#ffb03a'); zPanel(int, d.x - 0.34, d.x + 0.34, F + dh + 0.03, F + dh + 0.12, sd * (Wi - 0.012), -sd);
    }
  }
  // roof with rounded edges, the boxes and the pantograph on it
  const cols = [-1, -0.92, -0.72, -0.4, 0, 0.4, 0.72, 0.92, 1], roofY = (a) => { const k = Math.abs(a), e = k > 0.7 ? (k - 0.7) / 0.3 : 0; return top + 0.23 * Math.sqrt(Math.max(0, 1 - e * e)) + 0.03 * (1 - k); };
  const arc = cols.map((a) => [a * W, roofY(a)]), NA = cols.length - 1;
  const xr = Lh - 1.35;
  ext.mat(L.PAINT).hex('#cfcabd');
  for (let i = 0; i < NA; i++) { const [z0, y0] = arc[i], [z1, y1] = arc[i + 1]; q(ext, [x0, y0, z0], [xr, y0, z0], [xr, y1, z1], [x0, y1, z1], 0, 0.6, (z0 + z1) / 2); }
  const yr = top + 0.26;
  ext.mat(L.METAL).hex('#a9aca8').rbox(-0.9, yr - 0.03, -0.72, 1.9, yr + 0.3, 0.72, 0.1, 2); ext.hex('#8f938f').rbox(2.15, yr - 0.03, -0.62, 3.05, yr + 0.22, 0.62, 0.08, 2);
  ext.hex('#4c5254'); for (let k = 0; k < 7; k++) ext.box(-0.7 + k * 0.36, yr + 0.1, -0.725, -0.5 + k * 0.36, yr + 0.2, 0.725);
  if (!front) {
    // (its shoe touches the wire 4.75 m above the road)
    const py = yr, px = -2.9, wy = 4.72; ext.hex('#2f3436').box(px - 0.6, py - 0.02, -0.5, px + 0.6, py + 0.1, 0.5);
    for (const s of [-0.28, 0.28]) { ext.rod(px - 0.45, py + 0.1, s, px + 0.75, py + 0.95, s * 0.7, 0.022, 0.022, 6); ext.rod(px + 0.75, py + 0.95, s * 0.7, px - 0.05, wy - 0.05, s * 0.6, 0.018, 0.018, 6); }
    ext.box(px + 0.7, py + 0.92, -0.24, px + 0.8, py + 0.98, 0.24); for (const d of [-0.13, 0.05]) ext.box(px + d - 0.03, wy - 0.05, -0.62, px + d + 0.03, wy, 0.62);
  }
  // ceiling with its light strips, floor, underframe, wheels
  int.mat(L.I_CEILING, 0, 0, 1).hex('#f0eee6').flat(x0, -Wi, x1, Wi, top - 0.1, 2, true);
  int.mat(L.WHITE, 0.9, F_ALWAYS, 1).hex('#fff2dc'); for (const z of [-0.5, 0.5]) int.box(x0 + 0.4, top - 0.135, z - 0.06, x1 - 0.3, top - 0.1, z + 0.06, { top: false, bottom: true });
  int.mat(L.I_VINYL, 0, 0, 1).hex('#8b8a84').flat(x0, -Wi, x1, Wi, F, 2);
  ext.mat(L.METAL).hex('#25292b').box(x0 + 0.05, skirt, -W + 0.06, xw, F - 0.02, W - 0.06, { bottom: true });
  for (const x of [-2.6, 2.6]) { ext.hex('#1f2224').box(x - 0.85, 0.12, -0.8, x + 0.85, 0.3, 0.8, { bottom: true }); ext.hex('#4a4c4c'); for (const a of [-0.6, 0.6]) for (const s of [-1, 1]) wheel(ext, x + a, 0.155, s * 0.53, 0.155, 0.1); }
  // the joint: bellows outside, a wall with a window inside
  ext.mat(L.PAINT).hex(DARK); xPanel(ext, -W, W, skirt, top, x0, -1); for (let i = 0; i < NA; i++) { const [z0, y0] = arc[i], [z1, y1] = arc[i + 1]; q(ext, [x0, top, z0], [x0, top, z1], [x0, y1, z1], [x0, y0, z0], -1, 0, 0); }
  ext.hex('#2b2f31').rbox(x0 - 0.24, 0.3, -1.06, x0 + 0.02, top + 0.12, 1.06, 0.05, 1); ext.hex('#1c1f20'); for (const x of [-0.19, -0.1]) ext.box(x0 + x - 0.012, 0.28, -1.08, x0 + x + 0.012, top + 0.14, 1.08);
  const wallX = (x, f) => {
    int.mat(L.I_PLASTER, 0, 0, 1).hex('#d6d3c8'); xPanel(int, -Wi, -0.42, F, top - 0.1, x, f); xPanel(int, 0.42, Wi, F, top - 0.1, x, f); xPanel(int, -0.42, 0.42, F + 1.95, top - 0.1, x, f);
    int.mat(L.METAL, 0, 0, 1).hex('#8d9292'); xPanel(int, -0.42, 0.42, F, F + 0.95, x, f); xPanel(int, -0.42, -0.34, F + 0.95, F + 1.95, x, f); xPanel(int, 0.34, 0.42, F + 0.95, F + 1.95, x, f);
    gl.mat(0).hex('#7f9296').alpha(0.35); xPanel(gl, -0.34, 0.34, F + 0.95, F + 1.95, x, f); xPanel(gl, -0.34, 0.34, F + 0.95, F + 1.95, x, -f);
  };
  wallX(x0 + 0.03, 1); wallX(x1, -1);
  for (const [x, f] of [[x0 + 0.03, 1], [x1, -1]]) for (const z of [-0.77, 0.77]) { int.mat(L.PAINT, 0, 0, 1).hex('#9da3a0'); xPanel(int, z - 0.222, z + 0.222, F + 1.108, F + 1.706, x + f * 0.005, f); ads.push({ k: 'adt', x: x + f * 0.009, y: F + 1.12, z, w: 0.42, h: 0.594 - 0.02, yaw: (f * Math.PI) / 2 }); }
  // ---- the nose: rows of heights, each a curve across the front
  const rows = [[skirt, 0.42], [F + 0.18, 0.62], [band + 0.1, 0.68], [winY0 + 0.05, 0.66], [winY0 + 0.7, 0.5], [winY1 + 0.02, 0.24], [top, -0.02]];
  const bulge = (a) => 1 - Math.abs(a) ** 3.2;
  const pt = (i, a, d = 0) => { const [y, dx] = rows[i]; return [xw + (0.17 + dx) * bulge(a) + d, y, a * W]; };
  for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < cols.length - 1; k++) {
    const glass = i >= 3 && i < 5, mb = glass ? gl : ext, A = pt(i, cols[k]), B = pt(i, cols[k + 1]), D = pt(i + 1, cols[k]), E = pt(i + 1, cols[k + 1]);
    if (glass && (k === 0 || k === cols.length - 2)) { ext.mat(L.PAINT).hex(DARK); q(ext, A, B, E, D, 1, 0.2, (cols[k] + cols[k + 1]) * 0.8); continue; }
    if (glass) { gl.mat(0).hex('#4d5c61').alpha(0.42); q(gl, A, B, E, D, 1, 0.3, cols[k] + cols[k + 1]); continue; }
    ext.mat(L.PAINT).hex(i < 2 ? color : i === 2 ? BODY : i === 5 ? DARK : BODY); q(mb, A, B, E, D, i > 6 ? 0.4 : 1, i > 5 ? 0.8 : 0.1, (cols[k] + cols[k + 1]) * 0.6);
  }
  // the roof comes down over the front
  { const n = rows.length - 1, S = [0, 0.3, 0.55, 0.75, 0.9, 1], R = S.map((s) => cols.map((a) => { const e = pt(n, a); return [xr + (e[0] - xr) * s, top + (roofY(a) - top) * Math.sqrt(1 - s ** 2.6), a * W]; }));
    ext.mat(L.PAINT).hex('#cfcabd'); for (let j = 0; j < S.length - 1; j++) for (let k = 0; k < cols.length - 1; k++) q(ext, R[j][k], R[j][k + 1], R[j + 1][k + 1], R[j + 1][k], 0.3, 1, (cols[k] + cols[k + 1]) * 0.4); }
  // wiper, lamps, the destination over the windscreen
  { const A = pt(3, 0.1, 0.03), B = pt(4, -0.25, 0.03); ext.mat(L.METAL).hex('#17191a').rod(A[0], A[1], A[2], B[0], B[1] + 0.1, B[2], 0.012, 0.012, 5); }
  for (const s of [-1, 1]) {
    const [hx, , hz] = pt(1, s * 0.68, 0.0);
    ext.mat(L.PAINT).hex('#1b1f20').rbox(hx - 0.14, F + 0.12, hz - 0.21, hx + 0.035, F + 0.34, hz + 0.21, 0.05, 2);
    ext.mat(L.WHITE, 2.5, F_ALWAYS).hex(front ? '#fff2d6' : '#ff2a1a').box(hx + 0.03, F + 0.17, hz + (s > 0 ? -0.17 : -0.02), hx + 0.05, F + 0.29, hz + (s > 0 ? 0.02 : 0.17), { sides: 15 });
    ext.mat(L.WHITE, 0.25, F_ALWAYS).hex(front ? '#5a1410' : '#8a887e').box(hx + 0.03, F + 0.17, hz + (s > 0 ? 0.05 : -0.17), hx + 0.045, F + 0.29, hz + (s > 0 ? 0.17 : -0.05), { sides: 15 });
  }
  const dx = pt(5, 0)[0] + 0.03; ext.mat(L.PAINT).hex('#0c0b08').box(dx - 0.3, winY1 + 0.03, -0.66, dx, winY1 + 0.21, 0.66, { bottom: true });
  // ---- the cab: floor, desk with its lit dials, the seat
  int.mat(L.I_VINYL, 0, 0, 1).hex('#3e4244').flat(x1, -Wi, xw + 0.2, Wi, F, 2); int.mat(L.I_CEILING, 0, 0, 1).hex('#c9c7be').flat(x1, -Wi, xw, Wi, top - 0.1, 2, true);
  int.mat(L.PAINT, 0, 0, 1).hex('#2c3234').rbox(xw + 0.02, F, -0.95, xw + 0.42, F + 0.78, 0.95, 0.08, 2); int.mat(L.WHITE, 0.7, F_ALWAYS, 1).hex('#8fc8e8').box(xw + 0.08, F + 0.785, -0.5, xw + 0.24, F + 0.8, 0.05);
  int.mat(L.PAINT, 0, 0, 1).hex('#26292b').rbox(x1 + 0.25, F + 0.42, -0.25, x1 + 0.7, F + 0.52, 0.25, 0.06, 2).rbox(x1 + 0.2, F + 0.5, -0.24, x1 + 0.3, F + 1.1, 0.24, 0.05, 2).box(x1 + 0.42, F, -0.05, x1 + 0.52, F + 0.42, 0.05);
  // ---- seats: pairs along the walls between the doors, singles by the joint; poles and straps
  const seats = [], segs = [];
  const seat = (x, z, yaw, s) => {
    int.mat(L.WHITE, 0, 0, 1).hex(s ? '#5d7f86' : color);
    const c = Math.round(Math.cos(yaw)), a = Math.round(Math.sin(yaw)), hx = 0.21, h = F + 0.42;
    int.rbox(x - hx, h - 0.07, z - hx, x + hx, h, z + hx, 0.05, 2);
    if (c) int.rbox(x - hx, h - 0.02, z - c * 0.23 - 0.035, x + hx, h + 0.48, z - c * 0.23 + 0.035, 0.03, 2); else int.rbox(x - a * 0.23 - 0.035, h - 0.02, z - hx, x - a * 0.23 + 0.035, h + 0.48, z + hx, 0.03, 2);
    int.mat(L.METAL, 0, 0, 1).hex('#7d8384').box(x - 0.05, F, z - 0.05, x + 0.05, h - 0.07, z + 0.05);
    seats.push({ x, z, h: 0.42, a: yaw, prio: !!s });
  };
  const zb = Wi - 0.27;
  for (const sd of [-1, 1]) {
    for (let k = 0; k < 4; k++) seat(-1.62 + k * 0.5, sd * zb, sd < 0 ? 0 : Math.PI);
    segs.push([-1.55, sd * (Wi - 0.24), -0.2, sd * (Wi - 0.24)]);
    for (const x of [-4.2, -3.72]) seat(x, sd * zb, sd < 0 ? 0 : Math.PI, 1); segs.push([-4.2, sd * (Wi - 0.24), -3.72, sd * (Wi - 0.24)]);
    seat(2.12, sd * zb, sd < 0 ? 0 : Math.PI); segs.push([2.05, sd * (Wi - 0.24), 2.2, sd * (Wi - 0.24)]);
    int.mat(L.METAL, 0, 0, 1).hex('#d8a83a');
    for (const d of doors) for (const x of [d.x0 - 0.06, d.x1 + 0.06]) pole(int, x, sd * (Wi - 0.4), F, top - 0.1, 0.019);
    barX(int, x0 + 0.2, x1 - 0.2, F + 1.86, sd * 0.52, 0.016);
    for (let x = x0 + 0.5; x < x1 - 0.3; x += 0.46) { int.hex('#e8e4d8').box(x - 0.011, F + 1.62, sd * 0.52 - 0.011, x + 0.011, F + 1.86, sd * 0.52 + 0.011, { top: false }); int.hex('#c9cbc4').box(x - 0.055, F + 1.56, sd * 0.52 - 0.01, x + 0.055, F + 1.62, sd * 0.52 + 0.01); int.hex('#d8a83a'); }
  }
  // ---- far away
  lod.mat(L.PAINT).hex(color).box(x0, skirt, -W, Lh - 0.1, band, W, { top: false }); lod.hex(BODY).box(x0, band, -W, Lh - 0.35, top + 0.2, W);
  lod.mat(L.F_GLASS_DARK).hex('#394247'); for (const s of [-1, 1]) zPanel(lod, x0 + 0.2, Lh - 0.6, winY0, winY1, s * (W + 0.01), s); xPanel(lod, -W + 0.1, W - 0.1, winY0, winY1 + 0.1, Lh - 0.34, 1);
  lod.mat(L.METAL).hex('#a9aca8').box(-0.9, yr - 0.03, -0.7, 1.9, yr + 0.28, 0.7); lod.mat(L.WHITE, 2.4, F_ALWAYS).hex(front ? '#fff2d6' : '#ff2a1a'); for (const s of [-0.8, 0.8]) lod.box(Lh - 0.12, F + 0.17, s - 0.12, Lh - 0.06, F + 0.3, s + 0.12);
  lod.mat(L.WHITE, 0.6, F_ALWAYS).hex('#ffeccb'); for (const s of [-1, 1]) zPanel(lod, x0 + 0.3, Lh - 1.8, winY1 - 0.3, winY1 - 0.12, s * (W + 0.013), s);
  return {
    ext: ext.toGeometry(), int: int.toGeometry(), glass: gl.toGeometry(), lod: lod.toGeometry(),
    doors: doors.map((d) => ({ x0: d.x0, x1: d.x1 })), dh, seats, segs, half: W, inner: Wi, floor: F, top, len: TRAM_LEN, x0, x1,
    ads, dest: [{ x: dx + 0.006, y: winY1 + 0.035, z: 0, w: 1.28, h: 0.17, yaw: Math.PI / 2 }],
  };
}
