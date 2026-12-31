// Rolling stock and buses, built once as shared geometry in vehicle-local coordinates:
// x along the body (+x forward), y up from the rail top / road, z across (+z = right).
// Each model has an exterior (city material, no world-space weathering), an interior (the
// interior material: lit by its own ceiling lights), glass, a cheap far version, and the
// door leaves, drawn into a geometry of their own that slides them open.
import * as THREE from 'three';
import { MeshBuilder, F_ALWAYS, F_GLASS } from '../../gfx/builder.js';
import { L } from '../../gfx/textures.js';

const FWD = new THREE.Vector3();
// quad with its front toward `w` (wx, wy, wz)
export function q(mb, a, b, c, d, wx, wy, wz) {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
  const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  if (nx * wx + ny * wy + nz * wz >= 0) mb.quad(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
  else mb.quad(a[0], a[1], a[2], d[0], d[1], d[2], c[0], c[1], c[2], b[0], b[1], b[2]);
}
// vertical panel in a plane z = const, facing +z (f > 0) or -z
export function zPanel(mb, x0, x1, y0, y1, z, f) {
  if (x1 - x0 < 1e-3 || y1 - y0 < 1e-3) return;
  if (f > 0) mb.wallT(x0, z, x1, z, y0, y1, 2, 2); else mb.wallT(x1, z, x0, z, y0, y1, 2, 2);
}
// vertical panel in a plane x = const, facing +x (f > 0) or -x
export function xPanel(mb, z0, z1, y0, y1, x, f) {
  if (z1 - z0 < 1e-3 || y1 - y0 < 1e-3) return;
  if (f > 0) mb.wallT(x, z1, x, z0, y0, y1, 2, 2); else mb.wallT(x, z0, x, z1, y0, y1, 2, 2);
}
// a vertical pole (stanchion) from y0 to y1
export function pole(mb, x, z, y0, y1, r = 0.018) { mb.cyl(x, y0, z, r, r, y1 - y0, 6, 0); }
// a horizontal bar along x
export function barX(mb, x0, x1, y, z, r = 0.016) { mb.xcyl(x0, x1, y, z, r, 6, false); }
// a wheel (or wheel pair) across z, centred at (x, y) on the side z
export function wheel(mb, x, y, z, r, w) {
  mb.at(x, 0, z, Math.PI / 2);
  mb.xcyl(-w / 2, w / 2, y, 0, r, 12, true);
  mb.reset();
}

// ------------------------------------------------------------------ styles
export const LIVERY = {
  loop:    { body: '#c7ccd1', band: '#5fb43a', band2: '#2e7a2a', seat: '#3e8a4a', prio: '#c9762a', floor: '#8a8e94', end: '#3a3e44', cab: '#1e2226' },
  chuo:    { body: '#c7ccd1', band: '#f07a1e', band2: '#b8561a', seat: '#5a5f8a', prio: '#5a8a9a', floor: '#8a8a86', end: '#3a3e44', cab: '#1e2226' },
  kaigan:  { body: '#e8e6dc', band: '#2f7ad0', band2: '#1d4f96', seat: '#7a3a46', prio: '#4a6aa0', floor: '#9a8e7e', end: '#e8e6dc', cab: '#2a3a5a' },
  bayside: { body: '#f2f4f6', band: '#22b8c4', band2: '#1b7fa8', seat: '#2a8aa0', prio: '#c0607a', floor: '#9a9ea4', end: '#f2f4f6', cab: '#14202a' },
};

// the underground: bare steel, a deep band under the windows in the colour of the line
export const metroLivery = (col) => ({ body: '#c3c7c9', band: col, band2: '#2b2f33', seat: col, prio: '#6a7f94', floor: '#8b8d8c', end: '#c3c7c9', cab: '#1a1d20', face: '#c3c7c9' });

// A passenger car. o: { len (body), half, floor, ceil, doors [x centres], dw, dh, liv, cab:
// 'F' | 'R' | null (driving cab at +x with head / tail lights lit), style }
export function passengerCar(o) {
  const ext = new MeshBuilder(16384), int = new MeshBuilder(16384), gl = new MeshBuilder(2048), lod = new MeshBuilder(2048);
  let dest = null; const ads = [];
  const C = o.liv, Lh = o.len / 2, W = o.half, F = o.floor, top = F + o.ceil + 0.12, Wi = W - 0.07;
  const agt = o.style === 'agt';
  const winY0 = F + (agt ? 0.7 : 0.86), winY1 = F + (agt ? 1.95 : 1.88);
  const dw = o.dw, dh = o.dh;
  const doors = o.doors.map((x) => ({ x0: x - dw / 2, x1: x + dw / 2, x }));
  const cabLen = o.cab ? (agt ? 1.6 : 2.2) : 0;
  const xEnd0 = -Lh, xEnd1 = Lh - cabLen;     // passenger saloon
  const skirt = F - (agt ? 0.5 : 0.36);
  // the run of pieces along a side: doors, windows, piers
  const pieces = [];
  {
    const cuts = [xEnd0];
    for (const d of doors) cuts.push(d.x0, d.x1);
    cuts.push(xEnd1);
    for (let k = 0; k < cuts.length - 1; k++) {
      const a = cuts[k], b = cuts[k + 1];
      const isDoor = doors.some((d) => Math.abs(d.x0 - a) < 1e-6 && Math.abs(d.x1 - b) < 1e-6);
      if (isDoor) { pieces.push({ t: 'door', a, b }); continue; }
      // windows inside the bay: 0.45 m piers next to the doors, mullions every 1.6 m or so
      const p0 = a + (k === 0 ? 0.55 : 0.4), p1 = b - (k === cuts.length - 2 ? 0.55 : 0.4);
      if (p1 - p0 < 0.6) { pieces.push({ t: 'pier', a, b }); continue; }
      pieces.push({ t: 'pier', a, b: p0 });
      const n = Math.max(1, Math.round((p1 - p0) / 1.7));
      for (let i = 0; i < n; i++) {
        const w0 = p0 + (p1 - p0) * i / n, w1 = p0 + (p1 - p0) * (i + 1) / n;
        pieces.push({ t: 'win', a: w0 + (i ? 0.04 : 0), b: w1 - (i < n - 1 ? 0.04 : 0) });
        if (i < n - 1) pieces.push({ t: 'pier', a: w1 - 0.04, b: w1 + 0.04 });
      }
      pieces.push({ t: 'pier', a: p1, b });
    }
  }
  // --- side walls (outer stainless skin, band, inner lining)
  for (const sd of [-1, 1]) {
    const zo = sd * W, zi = sd * Wi;
    for (const p of pieces) {
      // outer skin
      ext.mat(L.PAINT, 0, 0).hex(C.body);
      if (p.t === 'door') {
        zPanel(ext, p.a, p.b, skirt, F, zo, sd);
        zPanel(ext, p.a, p.b, F + dh, top, zo, sd);
        // door frame reveals
        ext.hex('#8e9399');
        xPanel(ext, Math.min(zo, zi), Math.max(zo, zi), F, F + dh, p.a, 1);
        xPanel(ext, Math.min(zo, zi), Math.max(zo, zi), F, F + dh, p.b, -1);
        ext.mat(L.METAL).hex('#9aa0a6').flat(p.a, Math.min(zo, zi), p.b, Math.max(zo, zi), F + 0.005, 1);
        // floor at the doorway: yellow warning strip inside
        int.mat(L.TACTILE, 0, 0, 1).hex('#e8c030').flat(p.a, Math.min(zi, zi - sd * 0.35), p.b, Math.max(zi, zi - sd * 0.35), F + 0.006, 1);
        continue;
      }
      if (p.t === 'pier') { zPanel(ext, p.a, p.b, skirt, top, zo, sd); }
      else {
        zPanel(ext, p.a, p.b, skirt, winY0, zo, sd);
        zPanel(ext, p.a, p.b, winY1, top, zo, sd);
        // reveals + glass
        ext.hex('#4a4e54');
        const z0 = Math.min(zo, zi), z1 = Math.max(zo, zi);
        ext.flat(p.a, z0, p.b, z1, winY0, 1);
        ext.flat(p.a, z0, p.b, z1, winY1, 1, true);
        xPanel(ext, z0, z1, winY0, winY1, p.a, 1);
        xPanel(ext, z0, z1, winY0, winY1, p.b, -1);
        gl.mat(0).hex('#9fb4bc').alpha(0.16);
        zPanel(gl, p.a, p.b, winY0, winY1, sd * (W - 0.035), sd);
        zPanel(gl, p.a, p.b, winY0, winY1, sd * (W - 0.035), -sd);
      }
    }
    // livery band under the windows (and a thin one at the cantrail)
    ext.mat(L.PAINT, 0, 0).hex(C.band);
    const bz = sd * (W + 0.004);
    for (const p of pieces) {
      if (p.t === 'door') { ext.hex(C.band2); zPanel(ext, p.a + 0.02, p.b - 0.02, F + dh + 0.02, F + dh + 0.1, bz, sd); ext.hex(C.band); continue; }
      zPanel(ext, p.a, p.b, winY0 - 0.2, winY0 - 0.06, bz, sd);
      if (!agt) zPanel(ext, p.a, p.b, top - 0.16, top - 0.08, bz, sd);
    }
    // inner lining
    int.mat(L.I_PLASTER, 0, 0, 1).hex('#dfe0dc');
    for (const p of pieces) {
      if (p.t === 'door') { zPanel(int, p.a, p.b, F + dh, top - 0.1, zi, -sd); continue; }
      if (p.t === 'pier') { zPanel(int, p.a, p.b, F, top - 0.1, zi, -sd); continue; }
      zPanel(int, p.a, p.b, F, winY0, zi, -sd);
      zPanel(int, p.a, p.b, winY1, top - 0.1, zi, -sd);
    }
  }
  // --- roof (outside) and ceiling (inside)
  {
    // (over a driving cab it ends where the front leans back to, closed with the body's colour)
    const arc = agt ? 0.22 : 0.3, n = 6, xr = o.cab ? Lh - 0.45 : Lh;
    const P = [];
    for (let i = 0; i <= n; i++) { const t = i / n, a = -1 + 2 * t; P.push([a * W, top + arc * (1 - a * a)]); }
    ext.mat(L.ROOF_METAL, 0, 0).hex(agt ? '#d8dce0' : '#8c9298');
    for (let i = 0; i < n; i++) {
      const [z0, y0] = P[i], [z1, y1] = P[i + 1];
      q(ext, [-Lh, y0, z0], [xr, y0, z0], [xr, y1, z1], [-Lh, y1, z1], 0, 1, (z0 + z1) / 2);
    }
    if (o.cab) { ext.mat(L.PAINT, 0, 0).hex(C.body); for (let i = 0; i < n; i++) { const [z0, y0] = P[i], [z1, y1] = P[i + 1]; q(ext, [xr, top - 0.02, z0], [xr, top - 0.02, z1], [xr, y1, z1], [xr, y0, z0], 1, 0, 0); } }
    // ceiling: flat centre panel with the light strips, coved sides
    int.mat(L.I_CEILING, 0, 0, 1).hex('#f0f0ec');
    const cy = top - 0.1;
    int.flat(xEnd0, -Wi, xEnd1, Wi, cy, 2, true);
    int.mat(L.WHITE, 0.85, F_ALWAYS, 1).hex('#eef3fa');
    for (const zc of [-0.62, 0.62]) int.box(xEnd0 + 0.6, cy - 0.04, zc - 0.07, xEnd1 - 0.6, cy, zc + 0.07, { sides: 15, top: false, bottom: true });
    // roof equipment: air conditioners, a pantograph on the cab cars of the electric stock
    if (!agt) {
      ext.mat(L.METAL, 0, 0).hex('#a8aeb4');
      for (const x of [-Lh * 0.5, Lh * 0.5]) ext.rbox(x - 1.4, top + arc - 0.02, -0.9, x + 1.4, top + arc + 0.32, 0.9, 0.12, 2);
      if (o.panto) {
        ext.hex('#3a3e44');
        const px = -Lh * 0.15, py = top + arc;
        ext.box(px - 0.8, py, -0.6, px + 0.8, py + 0.12, 0.6);
        ext.beam(px - 0.6, py + 0.12, 0, px + 0.1, py + 1.1, 0, 0.06, 0.06);
        ext.beam(px + 0.1, py + 1.1, 0, px - 0.2, py + 1.5, 0, 0.05, 0.05);
        ext.box(px - 0.35, py + 1.48, -0.8, px - 0.05, py + 1.54, 0.8);
      }
    }
  }
  // --- floor, underframe, bogies
  int.mat(L.I_VINYL, 0, 0, 1).hex(C.floor).flat(xEnd0, -Wi, xEnd1, Wi, F, 2);
  ext.mat(L.METAL, 0, 0).hex('#2c2f33');
  ext.box(-Lh + 0.2, skirt, -W + 0.12, Lh - 0.2, F - 0.02, W - 0.12, { sides: 15, top: false, bottom: true });
  // underfloor equipment
  ext.hex('#3a3d42');
  for (const x of [-Lh * 0.32, -Lh * 0.05, Lh * 0.22]) ext.box(x - 1.2, skirt - 0.45, -W + 0.35, x + 1.2, skirt, W - 0.35, { bottom: true });
  const bogie = (x) => {
    if (agt) {
      // rubber tyres and guide wheels of the guideway car
      ext.hex('#1a1a1a');
      for (const sd of [-1, 1]) wheel(ext, x, 0.45, sd * 0.95, 0.45, 0.32);
      ext.hex('#4a4d52').box(x - 0.9, 0.3, -1.1, x + 0.9, skirt, 1.1);
      return;
    }
    ext.hex('#2a2a2c').box(x - 1.3, 0.35, -1.05, x + 1.3, 0.75, 1.05);
    ext.hex('#3c3c3e');
    for (const ax of [-1.05, 1.05]) for (const sd of [-1, 1]) wheel(ext, x + ax, 0.43, sd * 0.72, 0.43, 0.14);
  };
  const bx = Lh - (agt ? 2.2 : 3.2);
  bogie(-bx); bogie(bx);
  // --- ends: gangway end (-x always; +x too on middle cars), cab (+x on driving cars)
  const endWall = (x, f) => {
    ext.mat(L.METAL, 0, 0).hex(C.end);
    xPanel(ext, -W, W, skirt, top, x, f);
    // the roof arc closing the end
    const arc = agt ? 0.22 : 0.3;
    for (let i = 0; i < 6; i++) {
      const a0 = -1 + i / 3, a1 = -1 + (i + 1) / 3;
      q(ext, [x, top, a0 * W], [x, top, a1 * W], [x, top + arc * (1 - a1 * a1), a1 * W], [x, top + arc * (1 - a0 * a0), a0 * W], f, 0, 0);
    }
    // gangway bellows
    ext.hex('#222428').box(Math.min(x, x + f * 0.28), F - 0.1, -0.62, Math.max(x, x + f * 0.28), F + 2.05, 0.62);
    // inside: end wall with the through door (closed) and its window
    const xi = x - f * 0.06;
    int.mat(L.I_PLASTER, 0, 0, 1).hex('#dcdcd6');
    xPanel(int, -Wi, -0.45, F, top - 0.1, xi, -f);
    xPanel(int, 0.45, Wi, F, top - 0.1, xi, -f);
    xPanel(int, -0.45, 0.45, F + 1.9, top - 0.1, xi, -f);
    int.mat(L.METAL, 0, 0, 1).hex('#b8bcc0');
    xPanel(int, -0.45, 0.45, F, F + 1.0, xi, -f);
    xPanel(int, -0.45, 0.45, F + 1.6, F + 1.9, xi, -f);
    int.hex('#7a7e84');
    xPanel(int, -0.45, -0.32, F + 1.0, F + 1.6, xi, -f);
    xPanel(int, 0.32, 0.45, F + 1.0, F + 1.6, xi, -f);
    gl.mat(0).hex('#8ea0a8').alpha(0.35);
    xPanel(gl, -0.32, 0.32, F + 1.0, F + 1.6, xi, -f);
    xPanel(gl, -0.32, 0.32, F + 1.0, F + 1.6, xi, f);
  };
  endWall(-Lh, -1);
  if (!o.cab) endWall(Lh, 1);
  else {
    // driving cab: bulkhead with a window into the cab, the cab front
    const xb = xEnd1;
    int.mat(L.I_PLASTER, 0, 0, 1).hex('#d8d8d2');
    xPanel(int, -Wi, -0.5, F, top - 0.1, xb, -1);
    xPanel(int, 0.5, Wi, F, top - 0.1, xb, -1);
    xPanel(int, -0.5, 0.5, F + 1.85, top - 0.1, xb, -1);
    int.hex('#5a5e64'); xPanel(int, -0.5, 0.5, F, F + 1.85, xb, -1);
    // cab: floor, desk, side walls inside
    ext.mat(L.PAINT, 0, 0).hex(C.body);
    for (const sd of [-1, 1]) {
      zPanel(ext, xb, Lh - 0.35, skirt, winY0, sd * W, sd);
      zPanel(ext, xb, Lh - 0.35, winY1, top, sd * W, sd);
      ext.hex('#3a3e44').flat(xb, Math.min(sd * W, sd * Wi), Lh - 0.35, Math.max(sd * W, sd * Wi), winY0, 1);
      gl.mat(0).hex('#7a8a92').alpha(0.3);
      zPanel(gl, xb, Lh - 0.35, winY0, winY1, sd * (W - 0.035), sd);
      ext.mat(L.PAINT, 0, 0).hex(C.body);
    }
    ext.mat(L.PAINT, 0, 0).hex(C.band);
    for (const sd of [-1, 1]) zPanel(ext, xb, Lh - 0.35, winY0 - 0.2, winY0 - 0.06, sd * (W + 0.004), sd);
    // the nose: a raked front with a black glass band, lights and the destination display
    const xf = Lh - 0.35, xn = Lh;
    ext.mat(L.PAINT, 0, 0).hex(agt ? C.body : C.face || C.cab);
    q(ext, [xf, skirt, -W], [xf, skirt, W], [xn, skirt + 0.2, W - 0.05], [xn, skirt + 0.2, -W + 0.05], 1, 0, 0);
    q(ext, [xn, skirt + 0.2, -W + 0.05], [xn, skirt + 0.2, W - 0.05], [xn, winY0, W - 0.08], [xn, winY0, -W + 0.08], 1, 0, 0);
    ext.hex(agt ? C.band : C.cab);
    q(ext, [xn, winY0, -W + 0.08], [xn, winY0, W - 0.08], [xf + 0.12, winY1 + 0.25, W - 0.1], [xf + 0.12, winY1 + 0.25, -W + 0.1], 1, 0.3, 0);
    ext.hex(agt ? C.body : C.body);
    q(ext, [xf + 0.12, winY1 + 0.25, -W + 0.1], [xf + 0.12, winY1 + 0.25, W - 0.1], [xf - 0.1, top, W - 0.1], [xf - 0.1, top, -W + 0.1], 1, 0.6, 0);
    // side cheeks of the nose
    for (const sd of [-1, 1]) {
      ext.hex(agt ? C.body : C.face || C.cab);
      q(ext, [xf, skirt, sd * W], [xn, skirt + 0.2, sd * (W - 0.05)], [xn, winY0, sd * (W - 0.08)], [xf, winY0, sd * W], 0, 0, sd);
      ext.hex(C.body);
      q(ext, [xf, winY0, sd * W], [xn, winY0, sd * (W - 0.08)], [xf + 0.12, winY1 + 0.25, sd * (W - 0.1)], [xf, winY1 + 0.25, sd * W], 0, 0, sd);
      q(ext, [xf, winY1 + 0.25, sd * W], [xf + 0.12, winY1 + 0.25, sd * (W - 0.1)], [xf - 0.1, top, sd * (W - 0.1)], [xf - 0.35, top, sd * W], 0, 0, sd);
    }
    // (the underground's: the line's colour across the front, body-coloured pillars beside the screen)
    if (C.face) {
      ext.hex(C.band); q(ext, [xn + 0.006, winY0 - 0.24, -W + 0.08], [xn + 0.006, winY0 - 0.24, W - 0.08], [xn + 0.006, winY0 - 0.04, W - 0.08], [xn + 0.006, winY0 - 0.04, -W + 0.08], 1, 0, 0);
      ext.hex(C.face); for (const sd of [-1, 1]) q(ext, [xn + 0.008, winY0 - 0.04, sd * (W - 0.08)], [xn + 0.008, winY0 - 0.04, sd * (W - 0.24)], [xf + 0.128, winY1 + 0.25, sd * (W - 0.24)], [xf + 0.128, winY1 + 0.25, sd * (W - 0.1)], 1, 0.3, 0);
    }
    // windscreen glass over the dark band (a little in front)
    gl.mat(0).hex('#5a6a74').alpha(0.4);
    q(gl, [xn + 0.01, winY0 + 0.05, -W + 0.15], [xn + 0.01, winY0 + 0.05, W - 0.15], [xf + 0.13, winY1 + 0.2, W - 0.15], [xf + 0.13, winY1 + 0.2, -W + 0.15], 1, 0.3, 0);
    // destination display, head and tail lights
    const lit = o.cab === 'F' ? '#fff6dc' : '#ff2a1a', dim = o.cab === 'F' ? '#5a1010' : '#8a8a80';
    // (the display's text is a sign quad laid over this dark panel by the transit system)
    ext.mat(L.WHITE, 0, 0).hex('#0c0b08');
    ext.box(xf + 0.06, winY1 + 0.02, -0.55, xf + 0.1, winY1 + 0.18, 0.55, { sides: 2 });
    dest = [{ x: xf + 0.105, y: winY1 + 0.02, z: 0, w: 1.1, h: 0.16, yaw: Math.PI / 2 }];
    for (const sd of [-1, 1]) {
      ext.mat(L.WHITE, 2.6, F_ALWAYS).hex(lit);
      ext.box(xn - 0.02, skirt + 0.4, sd * (W - 0.3) - 0.14, xn + 0.03, skirt + 0.55, sd * (W - 0.3) + 0.14, { sides: 2 });
      ext.mat(L.WHITE, 0.3, F_ALWAYS).hex(dim);
      ext.box(xn - 0.02, skirt + 0.4, sd * (W - 0.62) - 0.1, xn + 0.03, skirt + 0.55, sd * (W - 0.62) + 0.1, { sides: 2 });
    }
    // coupler
    ext.mat(L.METAL, 0, 0).hex('#2a2a2c').box(xn - 0.1, skirt - 0.05, -0.15, xn + 0.35, skirt + 0.15, 0.15);
    // inside the cab (seen through the bulkhead window and the windscreen)
    int.mat(L.I_VINYL, 0, 0, 1).hex('#4a4e54').flat(xb, -Wi, xf, Wi, F, 2);
    int.mat(L.METAL, 0, 0, 1).hex('#2a2e34').box(xf - 0.9, F, -Wi + 0.1, xf - 0.1, F + 0.95, Wi - 0.1);
    int.mat(L.WHITE, 0.8, F_ALWAYS, 1).hex('#80c0ff').box(xf - 0.8, F + 0.95, -0.8, xf - 0.45, F + 1.0, -0.2, { sides: 0 });
    int.mat(L.I_CEILING, 0, 0, 1).hex('#d8d8d4').flat(xb, -Wi, xf, Wi, top - 0.1, 2, true);
  }
  // --- seats: longitudinal benches between the doors, priority seats at the ends
  const seats = [];
  int.mat(L.WHITE, 0, 0, 1);
  const bench = (a, b, prio) => {
    if (b - a < 0.8) return;
    for (const sd of [-1, 1]) {
      const zw = sd * Wi, zf = sd * (Wi - 0.5);
      int.hex(prio ? C.prio : C.seat);
      int.box(a, F + 0.32, Math.min(zw, zf), b, F + 0.44, Math.max(zw, zf));
      int.box(a, F + 0.44, Math.min(zw, zw - sd * 0.1), b, F + 0.98, Math.max(zw, zw - sd * 0.1));
      int.mat(L.METAL, 0, 0, 1).hex('#9aa0a6').box(a + 0.05, F + 0.08, Math.min(zw, zf + sd * 0.08), b - 0.05, F + 0.32, Math.max(zw, zf + sd * 0.08));
      int.mat(L.WHITE, 0, 0, 1);
      // seat ends: grab partitions
      int.mat(L.METAL, 0, 0, 1).hex('#c8ccd0');
      for (const x of [a, b]) int.box(x - 0.02, F + 0.3, Math.min(zw, zf - sd * 0.05), x + 0.02, F + 1.05, Math.max(zw, zf - sd * 0.05));
      int.mat(L.WHITE, 0, 0, 1);
      const n = Math.max(1, Math.floor((b - a) / 0.46));
      for (let i = 0; i < n; i++) {
        const x = a + (b - a) * (i + 0.5) / n;
        seats.push({ x, z: sd * (Wi - 0.27), h: 0.44, a: sd < 0 ? 0 : Math.PI, prio });
      }
    }
  };
  {
    const xs = [xEnd0 + 0.1, ...o.doors.flatMap((x) => [x - dw / 2 - 0.12, x + dw / 2 + 0.12]), xEnd1 - 0.1];
    for (let k = 0; k < xs.length; k += 2) bench(xs[k], xs[k + 1], k === 0 || k === xs.length - 2);
  }
  // --- poles, grab bars, straps, luggage racks, displays, ads
  int.mat(L.METAL, 0, 0, 1).hex('#c8ccd2');
  for (const d of doors) for (const sd of [-1, 1]) {
    pole(int, d.x0 - 0.1, sd * (Wi - 0.42), F, top - 0.1);
    pole(int, d.x1 + 0.1, sd * (Wi - 0.42), F, top - 0.1);
  }
  for (const zc of [-0.55, 0.55]) {
    barX(int, xEnd0 + 0.3, xEnd1 - 0.3, F + 1.92, zc);
    // hanging straps (triangle handles)
    int.hex('#e8e8e4');
    for (let x = xEnd0 + 0.6; x < xEnd1 - 0.5; x += 0.42) {
      int.box(x - 0.012, F + 1.66, zc - 0.012, x + 0.012, F + 1.92, zc + 0.012, { top: false });
      int.hex('#f2d22a').box(x - 0.06, F + 1.6, zc - 0.01, x + 0.06, F + 1.66, zc + 0.01);
      int.hex('#e8e8e4');
    }
    int.hex('#c8ccd2');
  }
  for (const sd of [-1, 1]) {
    // luggage racks over the benches
    int.mat(L.GRATING, 0, 0, 1).hex('#a8aeb4');
    for (let k = 0; k < pieces.length; k++) {
      const p = pieces[k];
      if (p.t === 'door') continue;
      int.box(p.a + 0.05, F + 1.95, Math.min(sd * Wi, sd * (Wi - 0.32)), p.b - 0.05, F + 1.97, Math.max(sd * Wi, sd * (Wi - 0.32)), { bottom: true });
    }
    // adverts: strips over the windows, a small poster beside each door
    const yb = winY1 + 0.08, hs = Math.min(0.25, top - 0.17 - yb), fr = (x, y, w, h) => { int.mat(L.PAINT, 0, 0, 1).hex('#9da3a8'); zPanel(int, x - w / 2 - 0.014, x + w / 2 + 0.014, y - 0.014, y + h + 0.014, sd * (Wi - 0.006), -sd); }, yaw = sd > 0 ? Math.PI : 0;
    pieces.forEach((p, k) => {
      const x = (p.a + p.b) / 2;
      if (p.t === 'win' && p.b - p.a > hs * 4) { fr(x, yb, hs * 4, hs); ads.push({ k: 'adw', x, y: yb, z: sd * (Wi - 0.01), w: hs * 4, h: hs, yaw }); }
      else if (p.t === 'pier' && p.b - p.a > 0.34 && [k - 1, k + 1].some((i) => pieces[i] && pieces[i].t === 'door')) { fr(x, F + 1.36, 0.28, 0.396); ads.push({ k: 'adt', x, y: F + 1.36, z: sd * (Wi - 0.01), w: 0.28, h: 0.396, yaw }); }
    });
  }
  // and sheets hung across the aisle from the ceiling, one advert on each side
  if (!agt) for (let x = xEnd0 + 1.7, n = Math.max(2, Math.round((xEnd1 - xEnd0 - 3) / 1.9)), k = 0; k < n; k++) {
    const u = x + ((xEnd1 - xEnd0 - 3) * k) / (n - 1), y = F + o.ceil - 0.47; int.mat(L.METAL, 0, 0, 1).hex('#b9bec4').box(u - 0.012, y + 0.4, -0.43, u + 0.012, y + 0.425, 0.43, { bottom: true });
    for (const zz of [-0.32, 0.32]) int.box(u - 0.006, y + 0.42, zz - 0.006, u + 0.006, F + o.ceil + 0.02, zz + 0.006, { top: false });
    for (const g of [-1, 1]) ads.push({ k: 'billboard', x: u + g * 0.004, y, z: 0, w: 0.8, h: 0.4, yaw: (g * Math.PI) / 2 });
  }
  // LCD route displays above the doors (lit panels: next stop)
  for (const d of doors) for (const sd of [-1, 1]) {
    int.mat(L.METAL, 0, 0, 1).hex('#1a1c20').box(d.x - 0.42, F + dh + 0.02, sd * Wi - (sd > 0 ? 0.06 : 0), d.x + 0.42, F + dh + 0.3, sd * Wi + (sd < 0 ? 0.06 : 0));
    int.mat(L.WHITE, 1.4, F_ALWAYS, 1).hex('#3a8aff');
    zPanel(int, d.x - 0.38, d.x - 0.01, F + dh + 0.05, F + dh + 0.27, sd * (Wi - 0.065), -sd);
    int.hex('#ffb83a');
    zPanel(int, d.x + 0.01, d.x + 0.38, F + dh + 0.05, F + dh + 0.27, sd * (Wi - 0.065), -sd);
  }
  // --- far version: the body as a box with a dark window band and the livery band
  lod.mat(L.PAINT, 0, 0).hex(C.body).box(-Lh, skirt, -W, Lh, top + 0.2, W, { bottom: false });
  lod.mat(L.F_GLASS_DARK, 0, 0).hex('#40484e');
  zPanel(lod, -Lh + 0.4, Lh - 0.4, winY0, winY1, W + 0.01, 1); zPanel(lod, -Lh + 0.4, Lh - 0.4, winY0, winY1, -W - 0.01, -1);
  lod.mat(L.PAINT, 0, 0).hex(C.band);
  zPanel(lod, -Lh, Lh, winY0 - 0.2, winY0 - 0.06, W + 0.015, 1); zPanel(lod, -Lh, Lh, winY0 - 0.2, winY0 - 0.06, -W - 0.015, -1);
  lod.mat(L.WHITE, 0.6, F_ALWAYS).hex('#f4f0e0');
  zPanel(lod, -Lh + 0.5, Lh - 0.5, winY0 + 0.6, winY0 + 0.75, W + 0.012, 1); zPanel(lod, -Lh + 0.5, Lh - 0.5, winY0 + 0.6, winY0 + 0.75, -W - 0.012, -1);
  lod.mat(L.METAL, 0, 0).hex('#2c2f33').box(-Lh + 0.3, 0.3, -W + 0.2, Lh - 0.3, skirt, W - 0.2);
  if (o.cab) {
    lod.mat(L.WHITE, 2.6, F_ALWAYS).hex(o.cab === 'F' ? '#fff6dc' : '#ff2a1a');
    for (const sd of [-1, 1]) lod.box(Lh, skirt + 0.4, sd * (W - 0.3) - 0.15, Lh + 0.05, skirt + 0.56, sd * (W - 0.3) + 0.15, { sides: 2 });
  }
  return {
    ext: ext.toGeometry(), int: int.toGeometry(), glass: gl.toGeometry(), lod: lod.toGeometry(),
    doors: doors.map((d) => ({ x0: d.x0, x1: d.x1 })), dh, seats, half: W, inner: Wi, floor: F, top, len: o.len,
    x0: xEnd0, x1: xEnd1, ads, dest,
  };
}

// Door leaves of one car (both sides): two leaves per opening, sliding apart along the body.
// Returns a builder description used to make per-vehicle door geometry.
export function doorLeaves(car, liv, o = {}) {
  const mb = new MeshBuilder(4096);
  const slide = [], side = [];
  const F = car.floor, W = car.half, dh = car.dh, t = 0.04;
  const glassH0 = F + (o.low ? 0.75 : 0.95), glassH1 = F + dh - 0.2;
  for (const d of car.doors) {
    const hw = (d.x1 - d.x0) / 2;
    for (const sd of [-1, 1]) {
      for (const lr of [-1, 1]) {
        const a = lr < 0 ? d.x0 : d.x0 + hw, b = lr < 0 ? d.x0 + hw : d.x1;
        const z0 = sd * (W + (o.out ?? -0.02)) - t / 2, z1 = z0 + t;
        const n0 = mb.n;
        mb.mat(L.PAINT, 0, 0).hex(liv.door || '#bcc2c8');
        // leaf frame around the window
        mb.box(a, F, z0, b, glassH0, z1);
        mb.box(a, glassH1, z0, b, F + dh, z1);
        const wa = lr < 0 ? a + 0.08 : a + 0.04, wb = lr < 0 ? b - 0.04 : b - 0.08;
        mb.box(a, glassH0, z0, wa, glassH1, z1, { top: false });
        mb.box(wb, glassH0, z0, b, glassH1, z1, { top: false });
        // the dark rubber edge where the leaves meet
        mb.hex('#1a1a1a').box(lr < 0 ? b - 0.03 : a, F, z0 - 0.005, lr < 0 ? b : a + 0.03, F + dh, z1 + 0.005);
        // pane (opaque dark glass on the door: it is drawn with the city material; the tram's is clear)
        if (!o.clear) mb.mat(L.F_GLASS_DARK, 0, F_GLASS).hex('#6a7a84')
          .box(wa, glassH0, z0 + 0.012, wb, glassH1, z1 - 0.012, { top: false, sides: 5 });
        for (let k = n0; k < mb.n; k++) { slide.push(lr * hw * 0.96); side.push(sd); }
      }
    }
  }
  const g = mb.toGeometry();
  return { g, slide: new Float32Array(slide), side: new Int8Array(side) };
}

// ------------------------------------------------------------------ bus
// A low-floor city bus (two doors on the left: front and middle), 10.5 m long.
export function busModel(colour) {
  const ext = new MeshBuilder(16384), int = new MeshBuilder(16384), gl = new MeshBuilder(2048), lod = new MeshBuilder(1024);
  const Lh = 5.25, W = 1.24, Wi = W - 0.06, F = 0.38, top = 2.62, base = 0.3;
  const winY0 = 1.15, winY1 = 2.32;
  const doors = [{ x0: 3.35, x1: 4.35 }, { x0: -0.6, x1: 0.6 }];       // on the left (-z)
  const body = '#f0f0ec';
  // side pieces from the back (-x) to the front (+x)
  const sidePieces = (sd) => {
    const out = [];
    const cuts = sd < 0 ? [-Lh, -0.6, 0.6, 3.35, 4.35, Lh] : [-Lh, Lh];
    for (let k = 0; k < cuts.length - 1; k++) {
      const a = cuts[k], b = cuts[k + 1];
      const door = sd < 0 && (k === 1 || k === 3);
      if (door) { out.push({ t: 'door', a, b }); continue; }
      const p0 = a + (k === 0 ? 0.9 : 0.15), p1 = b - (k === cuts.length - 2 ? 0.7 : 0.15);
      out.push({ t: 'pier', a, b: p0 });
      const n = Math.max(1, Math.round((p1 - p0) / 1.35));
      for (let i = 0; i < n; i++) {
        const w0 = p0 + (p1 - p0) * i / n, w1 = p0 + (p1 - p0) * (i + 1) / n;
        out.push({ t: 'win', a: w0 + (i ? 0.05 : 0), b: w1 - (i < n - 1 ? 0.05 : 0) });
        if (i < n - 1) out.push({ t: 'pier', a: w1 - 0.05, b: w1 + 0.05 });
      }
      out.push({ t: 'pier', a: p1, b });
    }
    return out;
  };
  const seats = [], ads = [];
  for (const sd of [-1, 1]) {
    const zo = sd * W, zi = sd * Wi;
    for (const p of sidePieces(sd)) {
      ext.mat(L.PAINT, 0, 0).hex(body);
      if (p.t === 'win') ads.push({ k: 'adw', x: (p.a + p.b) / 2, y: winY1 + 0.012, z: sd * (Wi - 0.006), w: 0.7, h: 0.175, yaw: sd > 0 ? Math.PI : 0 });
      if (p.t === 'door') {
        zPanel(ext, p.a, p.b, 2.3, top, zo, sd);
        ext.hex('#4a4e54');
        xPanel(ext, Math.min(zo, zi), Math.max(zo, zi), base, 2.3, p.a, 1);
        xPanel(ext, Math.min(zo, zi), Math.max(zo, zi), base, 2.3, p.b, -1);
        ext.flat(p.a, Math.min(zo, zi), p.b, Math.max(zo, zi), 2.3, 1, true);
        int.mat(L.TACTILE, 0, 0, 1).hex('#e8c030').flat(p.a, -Wi, p.b, -Wi + 0.3, F + 0.006, 1);
        continue;
      }
      if (p.t === 'pier') zPanel(ext, p.a, p.b, base, top, zo, sd);
      else {
        zPanel(ext, p.a, p.b, base, winY0, zo, sd);
        zPanel(ext, p.a, p.b, winY1, top, zo, sd);
        ext.hex('#2a2c30');
        const z0 = Math.min(zo, zi), z1 = Math.max(zo, zi);
        ext.flat(p.a, z0, p.b, z1, winY0, 1); ext.flat(p.a, z0, p.b, z1, winY1, 1, true);
        xPanel(ext, z0, z1, winY0, winY1, p.a, 1); xPanel(ext, z0, z1, winY0, winY1, p.b, -1);
        gl.mat(0).hex('#7a8a92').alpha(0.28);
        zPanel(gl, p.a, p.b, winY0, winY1, sd * (W - 0.02), sd);
        zPanel(gl, p.a, p.b, winY0, winY1, sd * (W - 0.02), -sd);
      }
      int.mat(L.I_PLASTER, 0, 0, 1).hex('#e4e2dc');
      if (p.t === 'pier') zPanel(int, p.a, p.b, F, top - 0.1, zi, -sd);
      else if (p.t === 'win') { zPanel(int, p.a, p.b, F, winY0, zi, -sd); zPanel(int, p.a, p.b, winY1, top - 0.1, zi, -sd); }
      else zPanel(int, p.a, p.b, 2.3, top - 0.1, zi, -sd);
    }
    // livery: a colour band along the skirt and a stripe at the window line
    ext.mat(L.PAINT, 0, 0).hex(colour);
    for (const p of sidePieces(sd)) {
      if (p.t === 'door') continue;
      zPanel(ext, p.a, p.b, base, 0.62, sd * (W + 0.004), sd);
      zPanel(ext, p.a, p.b, winY0 - 0.12, winY0 - 0.04, sd * (W + 0.004), sd);
    }
  }
  // adverts on the flanks (between the axles, clear of the doors) and under the rear window
  for (const [sd, x, w] of [[1, 0.17, 2.1], [-1, 1.5, 1.66]]) { const h = w / 4, y = 1.03 - h; ext.mat(L.METAL, 0, 0).hex('#b8bdc2'); zPanel(ext, x - w / 2 - 0.025, x + w / 2 + 0.025, y - 0.025, y + h + 0.025, sd * (W + 0.008), sd); ads.push({ k: 'adw', x, y, z: sd * (W + 0.011), w, h, yaw: sd > 0 ? 0 : Math.PI, out: 1 }); }
  ext.hex('#b8bdc2'); xPanel(ext, -0.665, 0.665, 0.715, 1.405, -Lh - 0.008, -1); ads.push({ k: 'billboard', x: -Lh - 0.011, y: 0.74, z: 0, w: 1.28, h: 0.64, yaw: -Math.PI / 2, out: 1 });
  // roof, ends
  ext.mat(L.PAINT, 0, 0).hex(body).box(-Lh, top, -W, Lh, top + 0.06, W, { sides: 0 });
  ext.hex('#d8d8d4').rbox(-Lh + 1.2, top + 0.06, -0.9, -Lh + 4.2, top + 0.34, 0.9, 0.15, 2);
  // back: engine panel, rear window, lights
  ext.hex(body); xPanel(ext, -W, W, base, 1.45, -Lh, -1); xPanel(ext, -W, W, 2.25, top + 0.06, -Lh, -1);
  ext.hex(colour); xPanel(ext, -W, W, base, 0.62, -Lh - 0.004, -1);
  for (const sd of [-1, 1]) { ext.hex(body); xPanel(ext, Math.min(sd * W, sd * 0.85), Math.max(sd * W, sd * 0.85), 1.45, 2.25, -Lh, -1); }
  gl.mat(0).hex('#5a6a74').alpha(0.4); xPanel(gl, -0.85, 0.85, 1.45, 2.25, -Lh + 0.02, -1); xPanel(gl, -0.85, 0.85, 1.45, 2.25, -Lh + 0.02, 1);
  ext.mat(L.WHITE, 2.2, F_ALWAYS).hex('#ff2a1a');
  for (const sd of [-1, 1]) ext.box(-Lh - 0.03, 0.75, sd * 1.0 - 0.1, -Lh, 1.1, sd * 1.0 + 0.1, { sides: 8 });
  // front: big windscreen, destination display, headlights
  ext.mat(L.PAINT, 0, 0).hex(body); xPanel(ext, -W, W, base, 0.95, Lh, 1);
  ext.hex(colour); xPanel(ext, -W, W, base, 0.62, Lh + 0.004, 1);
  ext.hex('#1a1c20'); xPanel(ext, -W, W, 2.28, top + 0.06, Lh, 1);
  ext.mat(L.WHITE, 0, 0).hex('#0c0b08'); xPanel(ext, -0.95, 0.95, 2.34, 2.58, Lh + 0.01, 1);
  // and a side display over the front door (the sign quads come from the transit system)
  ext.box(1.35, 2.35, -W - 0.012, 3.05, 2.57, -W + 0.02, { sides: 15, top: false, bottom: false });
  ext.mat(L.WHITE, 2.6, F_ALWAYS).hex('#fff6dc');
  for (const sd of [-1, 1]) ext.box(Lh, 0.6, sd * 0.95 - 0.16, Lh + 0.03, 0.78, sd * 0.95 + 0.16, { sides: 2 });
  gl.mat(0).hex('#5a6a74').alpha(0.32); xPanel(gl, -W + 0.05, W - 0.05, 0.95, 2.28, Lh - 0.02, 1); xPanel(gl, -W + 0.05, W - 0.05, 0.95, 2.28, Lh - 0.02, -1);
  // underbody and wheels
  ext.mat(L.METAL, 0, 0).hex('#1e2024').box(-Lh + 0.2, 0.18, -W + 0.1, Lh - 0.2, base, W - 0.1, { bottom: true });
  ext.hex('#151515');
  for (const x of [Lh - 2.25, -Lh + 2.6]) for (const sd of [-1, 1]) wheel(ext, x, 0.48, sd * (W - 0.18), 0.48, 0.3);
  ext.hex('#a8aeb4');
  for (const x of [Lh - 2.25, -Lh + 2.6]) for (const sd of [-1, 1]) wheel(ext, x, 0.48, sd * (W - 0.02), 0.26, 0.02);
  // inside: floor (low at the front, a step up over the rear axle), seats, poles, bells
  int.mat(L.I_VINYL, 0, 0, 1).hex('#6a6e72').flat(-1.0, -Wi, Lh - 0.15, Wi, F, 2);
  const F2 = F + 0.3;
  int.flat(-Lh + 0.1, -Wi, -1.0, Wi, F2, 2);
  int.hex('#e8c030'); xPanel(int, -Wi, Wi, F, F2, -1.0, 1);
  int.mat(L.I_CEILING, 0, 0, 1).hex('#f0f0ec').flat(-Lh + 0.1, -Wi, Lh - 0.1, Wi, top - 0.1, 2, true);
  int.mat(L.WHITE, 0.85, F_ALWAYS, 1).hex('#eef3fa');
  for (const zc of [-0.75, 0.75]) int.box(-Lh + 0.5, top - 0.14, zc - 0.06, Lh - 1.0, top - 0.1, zc + 0.06, { top: false, bottom: true });
  // driver's corner (empty): wheel, dash
  int.mat(L.METAL, 0, 0, 1).hex('#2a2e34').box(Lh - 1.1, F, 0.2, Lh - 0.1, F + 0.9, Wi - 0.05);
  int.box(Lh - 0.35, F, -Wi + 0.05, Lh - 0.1, F + 0.95, 0.2);
  int.hex('#1a1a1a'); int.at(Lh - 0.95, 0, 0.7, 0).cyl(0, F + 1.0, 0, 0.22, 0.22, 0.04, 10, 1); int.reset();
  // seats: front single seats on the right, a long priority bench near the middle door, forward
  // pairs in the raised rear
  const seatFwd = (x, z, y, prio) => {
    int.mat(L.WHITE, 0, 0, 1).hex(prio ? '#d0803a' : '#3a5a8a');
    int.box(x - 0.24, y + 0.38, z - 0.22, x + 0.24, y + 0.47, z + 0.22);
    int.box(x - 0.3, y + 0.47, z - 0.22, x - 0.22, y + 1.05, z + 0.22);
    int.mat(L.METAL, 0, 0, 1).hex('#8a9096').box(x - 0.15, y, z - 0.08, x + 0.15, y + 0.38, z + 0.08);
    int.hex('#c8ccd0').box(x - 0.34, y + 1.0, z - 0.2, x - 0.3, y + 1.08, z + 0.2);
    seats.push({ x: x + 0.02, z, h: 0.47, a: Math.PI / 2, y, prio });
  };
  for (const x of [2.6, 1.85, 1.1]) seatFwd(x, 0.78, F, x > 2);
  for (const x of [-1.5, -2.3, -3.1, -3.9]) for (const z of [-0.78, -0.3, 0.3, 0.78]) seatFwd(x, z, F2, false);
  // rear bench across the back
  int.mat(L.WHITE, 0, 0, 1).hex('#3a5a8a').box(-Lh + 0.1, F2 + 0.38, -Wi + 0.05, -Lh + 0.55, F2 + 0.47, Wi - 0.05);
  int.box(-Lh + 0.1, F2 + 0.47, -Wi + 0.05, -Lh + 0.2, F2 + 1.05, Wi - 0.05);
  for (const z of [-0.8, -0.27, 0.27, 0.8]) seats.push({ x: -Lh + 0.33, z, h: 0.47, a: Math.PI / 2, y: F2, prio: false });
  // longitudinal priority seats on the left behind the middle door
  int.mat(L.WHITE, 0, 0, 1).hex('#d0803a').box(-0.95, F + 0.38, -Wi + 0.02, -0.65, F + 0.47, -Wi + 0.47);
  // poles and the stop bells (red buttons)
  int.mat(L.METAL, 0, 0, 1).hex('#e8b02a');
  for (const [x, z] of [[3.25, -0.6], [4.45, -0.6], [0.7, -0.55], [-0.7, -0.55], [1.45, 0.45], [-1.1, 0.5], [-2.7, 0.5], [-2.7, -0.5]]) pole(int, x, z, x < -1 ? F2 : F, top - 0.1, 0.02);
  barX(int, -Lh + 0.5, Lh - 1.3, 2.05, -0.5, 0.017); barX(int, -Lh + 0.5, Lh - 1.3, 2.05, 0.5, 0.017);
  int.mat(L.WHITE, 0.6, F_ALWAYS, 1).hex('#ff3a2a');
  for (const [x, z] of [[3.25, -0.6], [0.7, -0.55], [-1.1, 0.5], [-2.7, 0.5]]) int.box(x - 0.04, 1.35, z - 0.04, x + 0.04, 1.42, z + 0.04);
  // fare box and the route display at the front
  int.mat(L.METAL, 0, 0, 1).hex('#3a3e44').box(Lh - 1.3, F, -0.15, Lh - 1.05, F + 1.05, 0.15);
  int.mat(L.WHITE, 1.4, F_ALWAYS, 1).hex('#ffb040');
  xPanel(int, -0.7, 0.7, 2.25, 2.45, Lh - 0.3, -1);
  // far version
  lod.mat(L.PAINT, 0, 0).hex(body).box(-Lh, base, -W, Lh, top + 0.06, W);
  lod.mat(L.F_GLASS_DARK, 0, 0).hex('#3a4248');
  zPanel(lod, -Lh + 0.9, Lh - 0.7, winY0, winY1, W + 0.01, 1); zPanel(lod, -Lh + 0.9, Lh - 0.7, winY0, winY1, -W - 0.01, -1);
  xPanel(lod, -W + 0.05, W - 0.05, 0.95, 2.28, Lh + 0.01, 1);
  lod.mat(L.PAINT, 0, 0).hex(colour);
  zPanel(lod, -Lh, Lh, base, 0.62, W + 0.012, 1); zPanel(lod, -Lh, Lh, base, 0.62, -W - 0.012, -1);
  lod.mat(L.METAL, 0, 0).hex('#151515');
  for (const x of [Lh - 2.25, -Lh + 2.6]) lod.box(x - 0.48, 0, -W + 0.05, x + 0.48, 0.5, W - 0.05);
  return {
    ext: ext.toGeometry(), int: int.toGeometry(), glass: gl.toGeometry(), lod: lod.toGeometry(),
    doors: doors.map((d) => ({ x0: d.x0, x1: d.x1, left: true })), dh: 2.3 - F, seats, half: W, inner: Wi, floor: F, top, len: 10.5,
    x0: -Lh + 0.1, x1: Lh - 1.2, steps: [{ x0: -Lh + 0.1, x1: -1.0, y: F2 }],
    ads, dest: [{ x: Lh + 0.016, y: 2.345, z: 0, w: 1.86, h: 0.23, yaw: Math.PI / 2 }, { x: 2.2, y: 2.36, z: -W - 0.015, w: 1.6, h: 0.2, yaw: Math.PI }],
  };
}

// bus door leaves: folding glass doors on the left side only
export function busDoorLeaves(bus) {
  const mb = new MeshBuilder(1024);
  const slide = [], side = [];
  for (const d of bus.doors) {
    const hw = (d.x1 - d.x0) / 2;
    for (const lr of [-1, 1]) {
      const a = lr < 0 ? d.x0 : d.x0 + hw, b = lr < 0 ? d.x0 + hw : d.x1;
      const z0 = -bus.half + 0.005, z1 = z0 + 0.035;
      const n0 = mb.n;
      mb.mat(L.METAL, 0, 0).hex('#3a3e44');
      mb.box(a, 0.3, z0, b, 0.55, z1);
      mb.box(a, 2.15, z0, b, 2.3, z1);
      mb.box(a, 0.55, z0, a + 0.05, 2.15, z1, { top: false });
      mb.box(b - 0.05, 0.55, z0, b, 2.15, z1, { top: false });
      mb.mat(L.F_GLASS_DARK, 0, F_GLASS).hex('#7a8a94').box(a + 0.05, 0.55, z0 + 0.01, b - 0.05, 2.15, z1 - 0.01, { top: false, sides: 5 });
      for (let k = n0; k < mb.n; k++) { slide.push(lr * hw * 0.9); side.push(-1); }
    }
  }
  return { g: mb.toGeometry(), slide: new Float32Array(slide), side: new Int8Array(side) };
}

// ------------------------------------------------------------------ freight
export function freightLoco(front) {
  const ext = new MeshBuilder(8192), lod = new MeshBuilder(1024);
  const Lh = 7.4, W = 1.45, F = 1.15, top = 3.75;
  const body = '#2a6a9a', stripe = '#e8e8e0';
  ext.mat(L.PAINT, 0, 0).hex(body).box(-Lh + 1.6, F, -W, Lh - 1.6, top, W);
  ext.hex(stripe);
  for (const sd of [-1, 1]) zPanel(ext, -Lh + 1.6, Lh - 1.6, F + 0.5, F + 0.62, sd * (W + 0.005), sd);
  // louvres and windows along the sides
  ext.mat(L.LOUVER, 0, 0).hex('#4a5a6a');
  for (const sd of [-1, 1]) for (let x = -Lh + 2.4; x < Lh - 2.4; x += 1.6) zPanel(ext, x, x + 1.1, F + 1.0, F + 2.0, sd * (W + 0.006), sd);
  // cabs at both ends
  for (const e of [-1, 1]) {
    const x0 = e * (Lh - 1.6), x1 = e * Lh;
    ext.mat(L.PAINT, 0, 0).hex(body).box(Math.min(x0, x1), F, -W, Math.max(x0, x1), top - 0.2, W);
    ext.mat(L.F_GLASS_DARK, 0, F_GLASS).hex('#3a4248');
    xPanel(ext, -W + 0.2, W - 0.2, F + 1.4, F + 2.2, x1 + e * 0.005, e);
    for (const sd of [-1, 1]) zPanel(ext, Math.min(x0, x1) + 0.2, Math.max(x0, x1) - 0.3, F + 1.4, F + 2.2, sd * (W + 0.005), sd);
    const lit = (e > 0) === front ? '#fff6dc' : '#ff2a1a';
    ext.mat(L.WHITE, 2.6, F_ALWAYS).hex(lit);
    for (const sd of [-1, 1]) ext.box(Math.min(x1, x1 + e * 0.03), F + 0.5, sd * 1.0 - 0.12, Math.max(x1, x1 + e * 0.03), F + 0.66, sd * 1.0 + 0.12);
  }
  ext.mat(L.ROOF_METAL, 0, 0).hex('#5a5e64').box(-Lh, top - 0.2, -W + 0.1, Lh, top, W - 0.1);
  // pantographs
  ext.mat(L.METAL, 0, 0).hex('#2a2e34');
  for (const x of [-Lh + 3, Lh - 3]) { ext.beam(x - 0.6, top, 0, x, top + 1.0, 0, 0.06, 0.06); ext.box(x - 0.2, top + 0.98, -0.8, x + 0.2, top + 1.04, 0.8); }
  // frame, bogies
  ext.hex('#1e2024').box(-Lh, F - 0.35, -W + 0.05, Lh, F, W - 0.05, { bottom: true });
  for (const bx of [-Lh + 2.8, 0, Lh - 2.8]) {
    ext.hex('#2a2a2c').box(bx - 1.2, 0.35, -1.1, bx + 1.2, F - 0.35, 1.1);
    ext.hex('#3c3c3e');
    for (const ax of [-0.8, 0.8]) for (const sd of [-1, 1]) wheel(ext, bx + ax, 0.55, sd * 0.72, 0.55, 0.14);
  }
  lod.mat(L.PAINT, 0, 0).hex(body).box(-Lh, F - 0.3, -W, Lh, top, W);
  lod.mat(L.METAL, 0, 0).hex('#1e2024').box(-Lh + 0.5, 0.3, -W + 0.2, Lh - 0.5, F - 0.3, W - 0.2);
  return { ext: ext.toGeometry(), lod: lod.toGeometry(), len: 2 * Lh };
}

export function containerWagon(seed) {
  const ext = new MeshBuilder(4096), lod = new MeshBuilder(1024);
  const Lh = 7.2, F = 1.15;
  const cols = ['#c84a2a', '#2a6ab0', '#3a8a4a', '#d8b02a', '#8a8a86', '#e8e8e0', '#6a3a8a', '#2a9a9a'];
  ext.mat(L.METAL, 0, 0).hex('#2a2c30').box(-Lh, F - 0.25, -1.3, Lh, F, 1.3, { bottom: true });
  for (const bx of [-Lh + 1.8, Lh - 1.8]) {
    ext.hex('#2a2a2c').box(bx - 1.0, 0.35, -1.05, bx + 1.0, F - 0.25, 1.05);
    ext.hex('#3c3c3e');
    for (const ax of [-0.7, 0.7]) for (const sd of [-1, 1]) wheel(ext, bx + ax, 0.43, sd * 0.72, 0.43, 0.14);
  }
  // 12 ft containers, three or a gap
  let s = seed * 9301 + 49297;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (const cx of [-4.8, 0, 4.8]) {
    if (rnd() < 0.15) continue;
    const c = cols[Math.floor(rnd() * cols.length)];
    ext.mat(L.CORRUGATED, 0, 0).hex(c).box(cx - 2.3, F, -1.22, cx + 2.3, F + 2.5, 1.22);
    lod.mat(L.PAINT, 0, 0).hex(c).box(cx - 2.3, F, -1.22, cx + 2.3, F + 2.5, 1.22);
  }
  lod.mat(L.METAL, 0, 0).hex('#2a2c30').box(-Lh, 0.3, -1.3, Lh, F, 1.3);
  return { ext: ext.toGeometry(), lod: lod.toGeometry(), len: 2 * Lh };
}

void FWD;
