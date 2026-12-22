// More furniture and fixtures for the themed rooms (rooms.js, homes.js): desks, salon and
// clinic chairs, gym kit, game tables, stages, studios, workshops, shop fittings for special
// goods. Same conventions as parts.js: each part in its own frame (IB.at), x across it
// (centred), z from its back (0) toward its front (+z), y up from the floor.
import { L } from '../../gfx/textures.js';
import { F_ALWAYS, F_GLASS } from '../../gfx/builder.js';
import * as FN from './furn.js';
import { PI, faceZ, discZ, ringZ, signZ, chair, stool, table } from './parts.js';

const { shade, latheZ } = FN;
const band = (k, n = 4) => [1 - (((k % n) + n) % n + 1) / n, 1 - (((k % n) + n) % n) / n];
function bx(ib, lay, col, x0, y0, z0, x1, y1, z1, o) { ib.m(lay).hex(col); ib.mb.box(x0, y0, z0, x1, y1, z1, o); }
function glow(ib, col, e, x0, y0, z0, x1, y1, z1, o) { ib.m(L.WHITE, e, F_ALWAYS).hex(col); ib.mb.box(x0, y0, z0, x1, y1, z1, o); }

// ---------------------------------------------------------------- work
// A desk against z = 0 with a monitor (or n), keyboard and an office chair in front of it,
// the sitter facing the desk. o: { w, d, mon, col, top, chair, glow (RGB strip), lamp, text }
export function desk(ib, x, z, a, o = {}) {
  const w = o.w ?? 1.2, d = o.d ?? 0.65, h = 0.72, hw = w / 2, rng = ib.rng;
  const p = ib.at(x, z, a), mb = ib.mb;
  bx(ib, o.top ?? L.PAINT, o.col || '#e8e6e0', -hw, h - 0.03, 0, hw, h, d, { sides: 15, bottom: true });
  ib.m(L.METAL).hex(o.leg || '#3a3a3c');
  for (const s of [-1, 1]) mb.box(s * (hw - 0.04) - 0.02, 0, 0.04, s * (hw - 0.04) + 0.02, h - 0.03, d - 0.04, { sides: 15, top: false });
  bx(ib, L.PAINT, o.leg || '#3a3a3c', -hw + 0.04, 0.3, 0.02, hw - 0.04, h - 0.03, 0.04);
  const n = o.mon ?? 1;
  for (let k = 0; k < n; k++) {
    const mx = n === 1 ? 0 : (k - (n - 1) / 2) * (n === 3 ? 0.545 : 0.56), mw = 0.52, my = h + 0.12, ang = n === 3 && k !== 1 ? (k === 0 ? 0.35 : -0.35) : 0;
    const q = ib.at(p.lx(mx, 0.18), p.lz(mx, 0.18), a + ang, ib.r.y0 + (p.y - ib.r.y0));
    bx(ib, L.PAINT, '#1a1a1c', -mw / 2, my, -0.02, mw / 2, my + 0.32, 0.02, { sides: 15, bottom: true });
    bx(ib, L.PAINT, '#2a2a2c', -0.03, h, -0.05, 0.03, my, -0.01);
    ib.m(L.WHITE, 1.0, F_ALWAYS).hex(o.screen || rng.pick(['#9ac0e8', '#e8eef4', '#2a3a5a', '#c8e0c8', '#f0e0c0']));
    faceZ(ib.mb, -mw / 2 + 0.015, my + 0.015, mw / 2 - 0.015, my + 0.305, 0.021, 0, 0, 1, 1);
    q.end();
    ib.at(x, z, a);
  }
  bx(ib, L.PAINT, '#2a2a2c', -0.22, h, d * 0.55, 0.2, h + 0.02, d * 0.55 + 0.14);
  bx(ib, L.PAINT, '#2a2a2c', 0.28, h, d * 0.6, 0.34, h + 0.015, d * 0.6 + 0.1);
  if (o.clutter !== false) {
    ib.m(L.WHITE_GLOSS).hex(rng.pick(['#f4f2ee', '#c83028', '#2a4a8a']));
    mb.cyl(-hw + 0.15, h, d * 0.6, 0.04, 0.035, 0.09, 8, 1);
    if (rng.chance(0.6)) { const e = rng.range(0.03, 0.12), px = -hw + 0.5; if (!n || px < -0.3 - (n - 1) * 0.28) bx(ib, L.PAINT, '#f4f2ec', -hw + 0.2, h, 0.08, px, h + e, 0.38); }
  }
  if (o.glow) glow(ib, o.glow, 2.2, -hw, h - 0.035, d - 0.01, hw, h - 0.02, d);
  if (o.lamp) { bx(ib, L.METAL, '#2a2a2a', hw - 0.15, h, 0.1, hw - 0.09, h + 0.4, 0.16); glow(ib, '#fff0d0', 1.6, hw - 0.22, h + 0.36, 0.08, hw - 0.04, h + 0.42, 0.22); p.light(hw - 0.13, h + 0.3, 0.2, '#ffe8c8', 0.5, 2.5, { grp: 'lamp' }); }
  p.solid(-hw, 0, 0, hw, h, d);
  p.take(-hw, 0, hw, d + 0.75);
  if (o.text) p.item(0, h + 0.2, d + 0.3, { label: o.label || 'Look at the desk', text: o.text, r: 1.0 });
  p.end();
  if (o.chair !== false) chair(ib, p.lx(0, d + 0.42), p.lz(0, d + 0.42), a + PI, o.chairStyle || 'office', o.chairCol);
}

// Whiteboard (or blackboard / pinboard) on a wall facing +z, its lower edge at y
export function board(ib, x, z, a, w, h = 1.0, y = 0.9, kind = 'white') {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng;
  const face = kind === 'black' ? '#2a3a32' : kind === 'pin' ? '#b8946a' : '#f4f6f6';
  bx(ib, L.METAL, '#b8bcc0', -w / 2 - 0.03, y - 0.03, 0, w / 2 + 0.03, y + h + 0.03, 0.025, { sides: 15 });
  ib.m(kind === 'pin' ? L.PAINT : L.WHITE_GLOSS).hex(face);
  faceZ(mb, -w / 2, y, w / 2, y + h, 0.026, 0, 0, 1, 1);
  // writing / pinned notes
  const ink = kind === 'black' ? '#e8ece8' : rng.pick(['#2a3a8a', '#1a1a1a', '#a82a2a']);
  for (let k = 0; k < Math.round(w * 6); k++) {
    if (kind === 'pin') { bx(ib, L.PAINT, rng.pick(['#f4f2ec', '#f8e070', '#a8d8f0', '#f0b0c0']), -w / 2 + 0.05 + rng.next() * (w - 0.25), y + 0.05 + rng.next() * (h - 0.25), 0.026, 0, 0, 0.03); continue; }
    const xx = -w / 2 + 0.08 + rng.next() * (w - 0.3), yy = y + 0.1 + rng.next() * (h - 0.2);
    bx(ib, L.PAINT, ink, xx, yy, 0.026, xx + rng.range(0.08, 0.3), yy + 0.012, 0.029);
  }
  bx(ib, L.METAL, '#9aa0a4', -w / 2, y - 0.06, 0.02, w / 2, y - 0.03, 0.08);
  p.end();
}

// Office partition / cubicle wall: a low screen along x, thickness t, height h
export function screen(ib, x, z, a, w, h = 1.2, col = '#8a9098') {
  const p = ib.at(x, z, a);
  bx(ib, L.PAINT, col, -w / 2, 0, -0.025, w / 2, h, 0.025, { sides: 15 });
  bx(ib, L.METAL, '#c8c8c4', -w / 2, h, -0.03, w / 2, h + 0.02, 0.03, { sides: 15 });
  p.solid(-w / 2, 0, -0.03, w / 2, h, 0.03);
  p.take(-w / 2, -0.03, w / 2, 0.03);
  p.end();
}

// ---------------------------------------------------------------- salons and clinics
// A styling station against z = 0: shelf, mirror (with bulbs), and the hydraulic chair facing it
export function salonStation(ib, x, z, a, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, w = o.w ?? 0.9, hw = w / 2;
  bx(ib, L.WOOD, o.shelf || '#e8e4dc', -hw, 0.8, 0, hw, 0.84, 0.28, { sides: 15, bottom: true });
  bx(ib, L.METAL, '#2a2a2a', -hw, 0.84, 0, hw, 1.86, 0.02);
  ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#a8b4b8');
  faceZ(mb, -hw + 0.05, 0.9, hw - 0.05, 1.8, 0.022, 0, 0, 1, 1);
  if (o.bulbs) { ib.m(L.WHITE, 2.0, F_ALWAYS).hex('#fff4d8'); for (let k = 0; k < 5; k++) { const t = k / 4; mb.blob(-hw + 0.03, 0.95 + t * 0.8, 0.04, 0.03, 0.03, 0.03, 6, 4, 0, k); mb.blob(hw - 0.03, 0.95 + t * 0.8, 0.04, 0.03, 0.03, 0.03, 6, 4, 0, k + 5); } }
  for (let k = 0; k < 4; k++) { ib.m(L.WHITE_GLOSS).hex(rng.pick(['#2a2a2a', '#e8e4dc', '#c8a060', '#3a6ab8', '#e87ab8'])); mb.cyl(-hw + 0.12 + k * 0.12, 0.84, 0.14, 0.025, 0.025, rng.range(0.1, 0.2), 6, 1); }
  // the chair: chrome base, leather seat, facing the mirror
  const cz = 0.95, col = o.chair || '#2a2a2a';
  ib.m(L.METAL, 0, F_GLASS).hex('#c8c8c8');
  mb.cyl(0, 0, cz, 0.28, 0.28, 0.03, 12, 1);
  mb.cyl(0, 0.03, cz, 0.05, 0.05, 0.32, 8, 0);
  bx(ib, L.PAINT, col, -0.27, 0.35, cz - 0.25, 0.27, 0.5, cz + 0.25, { sides: 15 });
  bx(ib, L.PAINT, col, -0.26, 0.5, cz + 0.2, 0.26, 1.15, cz + 0.32, { sides: 15 });
  bx(ib, L.PAINT, col, -0.33, 0.5, cz - 0.2, -0.27, 0.68, cz + 0.25, { sides: 15 });
  bx(ib, L.PAINT, col, 0.27, 0.5, cz - 0.2, 0.33, 0.68, cz + 0.25, { sides: 15 });
  bx(ib, L.METAL, '#c8c8c8', -0.2, 0.1, cz - 0.45, 0.2, 0.14, cz - 0.3);
  p.seat(0, cz, 0.5, PI, { out: 0.7, label: 'Sit in the chair' });
  p.solid(-hw, 0, 0, hw, 1.86, 0.28);
  p.solid(-0.33, 0, cz - 0.3, 0.33, 0.68, cz + 0.32);
  p.take(-hw, 0, hw, cz + 0.55);
  p.end();
}

// Shampoo bay: a basin against z = 0 with a reclining chair in front of it, back to the basin
export function washBasin(ib, x, z, a) {
  const p = ib.at(x, z, a), mb = ib.mb;
  bx(ib, L.PAINT, '#3a3a3c', -0.32, 0, 0, 0.32, 0.8, 0.35, { sides: 15 });
  ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#2a2a2a');
  mb.box(-0.3, 0.8, 0.02, 0.3, 0.95, 0.45, { sides: 15, top: false });
  ib.m(L.WHITE_GLOSS).hex('#1a1a1a'); mb.box(-0.26, 0.93, 0.06, 0.26, 0.94, 0.41, { sides: 0 });
  bx(ib, L.METAL, '#c8c8c8', -0.02, 0.95, 0.03, 0.02, 1.1, 0.07);
  bx(ib, L.PAINT, '#2a2a2a', -0.27, 0.1, 0.5, 0.27, 0.48, 1.3, { sides: 15 });
  bx(ib, L.PAINT, '#2a2a2a', -0.27, 0.48, 0.45, 0.27, 0.62, 0.6, { sides: 15 });
  p.seat(0, 0.95, 0.48, 0, { out: 0.6, label: 'Sit in the shampoo chair' });
  p.solid(-0.32, 0, 0, 0.32, 0.95, 1.3);
  p.take(-0.35, 0, 0.35, 1.5);
  p.end();
}

// Treatment bed / dental chair / tattoo table with its lamp. kind: 'dental' | 'bed' | 'tattoo' | 'nail'
export function treatment(ib, x, z, a, kind = 'bed', o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, col = o.col || (kind === 'dental' ? '#4ab8c8' : kind === 'tattoo' ? '#1a1a1a' : '#e8e4dc');
  if (kind === 'dental') {
    bx(ib, L.PAINT, '#f4f4f2', -0.3, 0, 0.3, 0.3, 0.45, 1.6, { sides: 15 });
    bx(ib, L.PAINT, col, -0.28, 0.45, 0.35, 0.28, 0.6, 1.4, { sides: 15 });
    ib.m(L.PAINT).hex(col);
    mb.quad(-0.28, 0.6, 1.4, 0.28, 0.6, 1.4, 0.28, 0.75, 1.95, -0.28, 0.75, 1.95);
    bx(ib, L.PAINT, col, -0.26, 0.6, 0.25, 0.26, 1.15, 0.38, { sides: 15 });
    // the lamp on its arm and the instrument tray
    bx(ib, L.METAL, '#e8e8e8', 0.45, 0, 0.1, 0.52, 1.9, 0.17);
    mb.beam(0.48, 1.9, 0.13, 0, 1.95, 0.75, 0.04, 0.04);
    glow(ib, '#f4f8ff', 2.0, -0.15, 1.82, 0.7, 0.15, 1.9, 0.85);
    bx(ib, L.METAL, '#d8d8d8', -0.75, 0.85, 1.0, -0.35, 0.88, 1.3);
    p.seat(0, 0.9, 0.6, PI, { out: 0.75, label: 'Sit in the chair' });
    p.solid(-0.3, 0, 0.25, 0.3, 0.75, 1.95);
    p.take(-0.8, 0, 0.6, 2.1);
    p.light(0, 1.7, 0.8, '#f4f8ff', 0.9, 3);
  } else if (kind === 'nail') {
    bx(ib, L.PAINT, o.top || '#f4f2ee', -0.45, 0.72, 0, 0.45, 0.76, 0.55, { sides: 15, bottom: true });
    bx(ib, L.PAINT, '#e8e4dc', -0.43, 0, 0.02, 0.43, 0.72, 0.1);
    bx(ib, L.PAINT, '#e8a0b8', -0.12, 0.76, 0.18, 0.12, 0.82, 0.4);
    glow(ib, '#c8b8ff', 1.6, 0.18, 0.76, 0.1, 0.38, 0.86, 0.3);
    for (let k = 0; k < 6; k++) { ib.m(L.WHITE_GLOSS).hex(ib.rng.pick(['#e8457a', '#c82840', '#f4c8d8', '#8a2aa8', '#2a2a2a', '#e8c040'])); mb.cyl(-0.38 + k * 0.05, 0.76, 0.1, 0.015, 0.015, 0.06, 6, 1); }
    p.solid(-0.45, 0, 0, 0.45, 0.76, 0.55);
    p.take(-0.45, 0, 0.45, 1.1);
    p.end();
    chair(ib, p.lx(0, 0.85), p.lz(0, 0.85), a + PI, 'cafe', '#f4f2ee');
    chair(ib, p.lx(0, -0.4), p.lz(0, -0.4), a, 'cafe', '#e8a0b8');
    return;
  } else {
    // a padded table on a steel frame, a paper roll over it
    const h = kind === 'tattoo' ? 0.75 : 0.68;
    bx(ib, L.METAL, '#c8c8c8', -0.3, 0, 0.1, 0.3, h - 0.12, 1.9);
    bx(ib, L.PAINT, col, -0.33, h - 0.12, 0.05, 0.33, h, 1.95, { sides: 15 });
    if (kind !== 'tattoo') bx(ib, L.PAINT, '#f8f8f6', -0.25, h, 0.3, 0.25, h + 0.005, 1.9, { sides: 15 });
    bx(ib, L.PAINT, col, -0.28, h, 0.08, 0.28, h + 0.08, 0.4, { sides: 15 });
    // lamp on a stand
    bx(ib, L.METAL, '#3a3a3a', 0.6, 0, 1.0, 0.64, 1.6, 1.04);
    mb.beam(0.62, 1.6, 1.02, 0.2, 1.65, 1.0, 0.03, 0.03);
    glow(ib, '#fff8f0', 1.8, 0.05, 1.56, 0.9, 0.3, 1.62, 1.1);
    if (kind === 'tattoo') { bx(ib, L.METAL, '#2a2a2a', -0.85, 0, 0.8, -0.45, 0.9, 1.2); for (let k = 0; k < 5; k++) { ib.m(L.WHITE_GLOSS).hex(['#1a1a1a', '#c82820', '#2a6ad8', '#e8c020', '#2a8a48'][k]); mb.cyl(-0.8 + k * 0.07, 0.9, 1.0, 0.018, 0.018, 0.06, 6, 1); } }
    p.seat(0, 1.0, h, PI / 2, { out: 0.7, label: 'Sit on the bed' });
    p.solid(-0.33, 0, 0.05, 0.33, h + 0.08, 1.95);
    p.take(-0.9, 0, 0.7, 2.0);
    p.light(0.2, 1.4, 1.0, '#fff8f0', 0.6, 2.5);
  }
  p.end();
}

// Privacy curtain on a ceiling track (clinics, tattoo, piercing), along x
export function curtain(ib, x, z, a, w, col = '#c8d8d8') {
  const r = ib.r, p = ib.at(x, z, a), mb = ib.mb, H = r.y1 - r.y0;
  bx(ib, L.METAL, '#d8d8d8', -w / 2, H - 0.05, -0.02, w / 2, H - 0.02, 0.02);
  ib.m(L.PAINT).hex(col);
  for (let xx = -w / 2; xx < w / 2 - 0.02; xx += 0.1) mb.box(xx, 0.25, ((xx * 31) % 2 > 1 ? 0.02 : -0.02) - 0.01, xx + 0.105, H - 0.2, ((xx * 31) % 2 > 1 ? 0.02 : -0.02) + 0.01, { sides: 15 });
  p.solid(-w / 2, 0.25, -0.04, w / 2, H - 0.2, 0.04);
  p.take(-w / 2, -0.1, w / 2, 0.1);
  p.end();
}

// Reception counter with a glass screen and a ticket-number display, against z = 0
export function serviceCounter(ib, x, z, a, w, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, hw = w / 2, h = o.h ?? 1.0, d = 0.65, rng = ib.rng;
  bx(ib, o.front ?? L.PAINT, o.frontCol || '#e8e6e0', -hw, 0.08, 0.02, hw, h - 0.04, d - 0.04, { sides: 15, top: false });
  bx(ib, L.PAINT, '#3a3a3a', -hw + 0.02, 0, 0.06, hw - 0.02, 0.08, d - 0.08, { sides: 15, top: false });
  bx(ib, o.top ?? L.I_MARBLE, o.topCol || '#e8e4dc', -hw - 0.02, h - 0.04, 0, hw + 0.02, h, d + 0.05, { sides: 15, bottom: true });
  const n = Math.max(1, Math.round(w / 1.2));
  if (o.glass !== false) {
    ib.gl.mat(0).hex('#dce8ee').alpha(0.18);
    faceZ(ib.gl, -hw, h, hw, h + 0.7, d - 0.15, 0, 0, 1, 1);
    for (let k = 0; k <= n; k++) bx(ib, L.METAL, '#c8c8c4', -hw + (w / n) * k - 0.015, h, d - 0.17, -hw + (w / n) * k + 0.015, h + 0.7, d - 0.13);
    bx(ib, L.METAL, '#c8c8c4', -hw, h + 0.7, d - 0.17, hw, h + 0.73, d - 0.13);
  }
  for (let k = 0; k < n; k++) {
    const cx = -hw + (w / n) * (k + 0.5);
    if (o.numbers !== false) { bx(ib, L.PAINT, '#1a1a1a', cx - 0.16, h + 0.85, d - 0.17, cx + 0.16, h + 1.03, d - 0.13); glow(ib, o.numCol || '#ff5a2a', 1.8, cx - 0.12, h + 0.88, d - 0.13, cx + 0.12, h + 1.0, d - 0.125); }
    if (o.staff !== false && rng.chance(0.7)) { bx(ib, L.PAINT, '#f4f2ec', cx - 0.2, h, d * 0.3, cx + 0.05, h + 0.01, d * 0.3 + 0.3); }
  }
  p.solid(-hw - 0.02, 0, 0, hw + 0.02, h, d + 0.05);
  p.take(-hw - 0.02, 0, hw + 0.02, d + 0.05);
  if (o.text) p.item(0, h + 0.1, d + 0.4, { label: o.label || 'Counter', text: o.text, r: Math.max(1.1, hw) });
  p.end();
}

// Ticket machine on a post (post office, bank, clinics)
export function numberMachine(ib, x, z, a, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb;
  bx(ib, L.METAL, '#c8ccd0', -0.04, 0, 0.1, 0.04, 0.9, 0.18);
  bx(ib, L.PAINT, o.col || '#e8e8e4', -0.2, 0.9, 0.0, 0.2, 1.35, 0.28, { sides: 15 });
  glow(ib, '#a8d0f0', 1.2, -0.15, 1.1, 0.28, 0.15, 1.3, 0.285);
  bx(ib, L.PAINT, '#c82820', -0.05, 0.98, 0.28, 0.05, 1.04, 0.3);
  void mb;
  p.solid(-0.2, 0, 0, 0.2, 1.35, 0.28);
  p.take(-0.25, 0, 0.25, 0.4);
  p.item(0, 1.1, 0.6, { label: 'Take a number', text: o.text || `Ticket ${Math.floor(ib.rng.range(20, 99))}. The display says ${Math.floor(ib.rng.range(5, 19))}. You settle in to wait.`, r: 0.9 });
  p.end();
}

// ATM against z = 0
export function cashMachine(ib, x, z, a, col = '#e8e8e4') {
  const p = ib.at(x, z, a), mb = ib.mb;
  bx(ib, L.PAINT, col, -0.35, 0, 0, 0.35, 1.7, 0.55, { sides: 15 });
  bx(ib, L.PAINT, '#2a2a2c', -0.3, 0.95, 0.42, 0.3, 1.0, 0.65, { sides: 15 });
  ib.m(L.PAINT).hex('#2a2a2c'); mb.quad(-0.3, 1.0, 0.55, 0.3, 1.0, 0.55, 0.3, 1.45, 0.45, -0.3, 1.45, 0.45);
  ib.m(L.WHITE, 1.2, F_ALWAYS).hex('#4a8ad8'); mb.quad(-0.24, 1.06, 0.545, 0.24, 1.06, 0.545, 0.24, 1.38, 0.465, -0.24, 1.38, 0.465);
  glow(ib, '#f4f8ff', 1.4, -0.33, 1.6, 0.55, 0.33, 1.68, 0.56);
  p.solid(-0.35, 0, 0, 0.35, 1.7, 0.65);
  p.take(-0.4, 0, 0.4, 1.1);
  p.item(0, 1.2, 0.9, { label: 'Use the ATM', text: 'You check your balance. It is what you thought it was. The machine thanks you politely.', r: 0.8 });
  p.end();
}

// ---------------------------------------------------------------- gym
// Squat rack with a loaded bar, back at z = 0
export function squatRack(ib, x, z, a) {
  const p = ib.at(x, z, a), mb = ib.mb;
  ib.m(L.METAL).hex('#2a2a2c');
  for (const [xx, zz] of [[-0.6, 0.1], [0.6, 0.1], [-0.6, 1.1], [0.6, 1.1]]) mb.box(xx - 0.035, 0, zz - 0.035, xx + 0.035, 2.2, zz + 0.035, { sides: 15 });
  mb.box(-0.64, 2.17, 0.06, 0.64, 2.22, 1.14, { sides: 15, bottom: true });
  ib.m(L.METAL, 0, F_GLASS).hex('#c8c8c8');
  mb.box(-1.05, 1.38, 0.97, 1.05, 1.41, 1.0, { sides: 15, bottom: true });
  ib.m(L.PAINT).hex('#1a1a1a');
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) mb.cyl(s * (0.78 + k * 0.06), 1.395, 0.985, 0.22 - k * 0.04, 0.22 - k * 0.04, 0.05, 14, 3);
  bx(ib, L.WOOD, '#8a6a4a', -0.6, 0, 0.1, 0.6, 0.03, 1.1);
  p.solid(-0.65, 0, 0.05, -0.55, 2.2, 1.15); p.solid(0.55, 0, 0.05, 0.65, 2.2, 1.15); p.solid(-1.1, 1.15, 0.8, 1.1, 1.65, 1.2);
  p.take(-1.1, 0, 1.1, 1.3);
  p.item(0, 1.3, 1.6, { label: 'Squat rack', text: 'Plates loaded to 100 kg. A strip of chalk on the knurling.', r: 1.0 });
  p.end();
}
// a weight bench with a barbell over it, long axis along z
export function benchPress(ib, x, z, a) {
  const p = ib.at(x, z, a), mb = ib.mb;
  bx(ib, L.PAINT, '#1a1a1a', -0.15, 0.32, 0, 0.15, 0.44, 1.2, { sides: 15 });
  bx(ib, L.METAL, '#2a2a2c', -0.05, 0, 0.1, 0.05, 0.32, 1.1);
  ib.m(L.METAL).hex('#2a2a2c');
  for (const s of [-1, 1]) mb.box(s * 0.45 - 0.03, 0, 0.0, s * 0.45 + 0.03, 1.1, 0.06, { sides: 15 });
  ib.m(L.METAL, 0, F_GLASS).hex('#c8c8c8'); mb.box(-0.9, 1.0, 0.0, 0.9, 1.03, 0.03, { sides: 15, bottom: true });
  ib.m(L.PAINT).hex('#2a2a2a'); for (const s of [-1, 1]) mb.cyl(s * 0.7, 1.015, 0.015, 0.18, 0.18, 0.04, 12, 3);
  p.seat(0, 0.7, 0.44, 0, { out: 0.55, label: 'Sit on the bench' });
  p.solid(-0.5, 0, 0, 0.5, 0.44, 1.2);
  p.take(-0.95, 0, 0.95, 1.4);
  p.end();
}
// dumbbells on a two-tier rack, back at z = 0
export function dumbbellRack(ib, x, z, a, w = 1.6) {
  const p = ib.at(x, z, a), mb = ib.mb, hw = w / 2;
  ib.m(L.METAL).hex('#2a2a2c');
  mb.box(-hw, 0, 0.05, -hw + 0.05, 0.75, 0.55).box(hw - 0.05, 0, 0.05, hw, 0.75, 0.55);
  mb.box(-hw, 0.4, 0.05, hw, 0.44, 0.3).box(-hw, 0.7, 0.3, hw, 0.74, 0.55);
  for (const [yy, zz] of [[0.44, 0.17], [0.74, 0.42]]) for (let xx = -hw + 0.1; xx < hw - 0.08; xx += 0.15) {
    ib.m(L.PAINT).hex('#1a1a1a'); mb.cyl(xx, yy + 0.06, zz - 0.07, 0.05, 0.05, 0.03, 8, 1); mb.cyl(xx, yy + 0.06, zz + 0.07, 0.05, 0.05, 0.03, 8, 1);
    ib.m(L.METAL).hex('#b8b8b8'); mb.box(xx - 0.012, yy + 0.05, zz - 0.05, xx + 0.012, yy + 0.075, zz + 0.05);
  }
  p.solid(-hw, 0, 0, hw, 0.8, 0.6); p.take(-hw, 0, hw, 0.6);
  p.end();
}
// treadmill (or an exercise bike) facing +z, its runner at the back
export function treadmill(ib, x, z, a, kind = 'tread') {
  const p = ib.at(x, z, a), mb = ib.mb;
  if (kind === 'bike') {
    bx(ib, L.PAINT, '#2a2a2c', -0.12, 0, 0.1, 0.12, 0.08, 1.1);
    mb.beam(0, 0.08, 0.3, 0, 0.75, 0.35, 0.06, 0.06); mb.beam(0, 0.08, 0.9, 0, 1.05, 0.95, 0.06, 0.06);
    bx(ib, L.PAINT, '#1a1a1a', -0.12, 0.75, 0.2, 0.12, 0.82, 0.5);
    bx(ib, L.METAL, '#c8c8c8', -0.25, 1.05, 0.9, 0.25, 1.08, 1.0);
    ib.m(L.PAINT).hex('#3a3a3a'); mb.cyl(0, 0.35, 0.85, 0.18, 0.18, 0.06, 12, 3);
    p.seat(0, 0.35, 0.82, PI, { out: 0.6, label: 'Get on the bike' });
    p.solid(-0.25, 0, 0.1, 0.25, 1.1, 1.1);
    p.take(-0.35, 0, 0.35, 1.3);
  } else {
    bx(ib, L.PAINT, '#2a2a2c', -0.4, 0, 0, 0.4, 0.2, 1.8, { sides: 15, top: false });
    bx(ib, L.PAINT, '#1a1a1a', -0.3, 0.19, 0.05, 0.3, 0.21, 1.6);
    ib.m(L.METAL).hex('#3a3a3c'); for (const s of [-1, 1]) mb.beam(s * 0.38, 0.2, 1.65, s * 0.35, 1.25, 1.75, 0.05, 0.05);
    bx(ib, L.PAINT, '#2a2a2c', -0.4, 1.2, 1.65, 0.4, 1.45, 1.85);
    glow(ib, '#29d8ff', 1.4, -0.25, 1.28, 1.64, 0.25, 1.4, 1.645);
    p.solid(-0.4, 0, 0, 0.4, 0.22, 1.85); p.solid(-0.42, 0.22, 1.6, 0.42, 1.45, 1.9);
    p.take(-0.45, 0, 0.45, 1.9);
    p.item(0, 1.1, 0.6, { label: 'Treadmill', text: 'You walk for a minute at 6 km/h. It feels like a long minute.', r: 0.9 });
  }
  p.end();
}
// heavy bag hanging from the ceiling
export function heavyBag(ib, x, z, col = '#8a1a1a') {
  const r = ib.r, p = ib.at(x, z, 0), mb = ib.mb, H = r.y1 - r.y0;
  ib.m(L.METAL).hex('#3a3a3a'); mb.box(-0.01, 1.75, -0.01, 0.01, H, 0.01);
  ib.m(L.PAINT).hex(col); mb.cyl(0, 0.55, 0, 0.18, 0.18, 1.2, 12, 3);
  bx(ib, L.PAINT, '#1a1a1a', -0.18, 1.0, -0.185, 0.18, 1.06, 0.185);
  p.solid(-0.2, 0.55, -0.2, 0.2, 1.75, 0.2); p.take(-0.4, -0.4, 0.4, 0.4);
  p.item(0, 1.2, 0.5, { label: 'Hit the bag', text: 'Jab, jab, cross. The bag barely moves; your wrist complains.', r: 0.9 });
  p.end();
}
// boxing ring (raised), centred
export function ring(ib, x, z, s) {
  const p = ib.at(x, z, 0), mb = ib.mb, hs = s / 2, h = 0.6;
  bx(ib, L.PAINT, '#3a3a3c', -hs, 0, -hs, hs, h - 0.05, hs, { sides: 15, top: false });
  bx(ib, L.PAINT, '#4a6a8a', -hs, h - 0.05, -hs, hs, h, hs, { sides: 15 });
  ib.m(L.PAINT).hex('#c82820');
  for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mb.cyl(cx * (hs - 0.1), h, cz * (hs - 0.1), 0.06, 0.06, 1.25, 8, 1);
  for (let k = 0; k < 3; k++) {
    const y = h + 0.4 + k * 0.35, e = hs - 0.1;
    ib.m(L.PAINT).hex(k === 1 ? '#f4f4f0' : '#c82820');
    mb.box(-e, y, -e - 0.015, e, y + 0.03, -e + 0.015).box(-e, y, e - 0.015, e, y + 0.03, e + 0.015);
    mb.box(-e - 0.015, y, -e, -e + 0.015, y + 0.03, e).box(e - 0.015, y, -e, e + 0.015, y + 0.03, e);
  }
  p.solid(-hs, 0, -hs, hs, h, hs);
  p.solid(-hs, h, -hs, hs, h + 1.3, -hs + 0.15); p.solid(-hs, h, hs - 0.15, hs, h + 1.3, hs);
  p.solid(-hs, h, -hs, -hs + 0.15, h + 1.3, hs); p.solid(hs - 0.15, h, -hs, hs, h + 1.3, hs);
  p.take(-hs - 0.4, -hs - 0.4, hs + 0.4, hs + 0.4);
  p.item(0, h + 0.5, hs + 0.4, { label: 'The ring', text: 'Grey canvas, sweat-stained ropes. A sign: "No sparring without the coach."', r: 1.4 });
  p.end();
}
// a floor mat (yoga, stretching) along z, w x d
export function mat(ib, x, z, a, col, w = 0.62, d = 1.8) {
  const p = ib.at(x, z, a);
  bx(ib, L.PAINT, col, -w / 2, 0, 0, w / 2, 0.012, d, { sides: 15 });
  p.take(-w / 2, 0, w / 2, d);
  p.seat(0, d * 0.5, 0.02, 0, { out: 0.5, fwd: 0, label: 'Sit on the mat' });
  p.end();
}

// ---------------------------------------------------------------- game rooms
// A pachinko / slot machine unit against z = 0, a stool in front
export function pachinko(ib, x, z, a, kind = 'pachinko', o = {}) { // o.lite: one of a long row, o.seat: its colour, o.item: false for no prompt
  const rng = ib.rng, p = ib.at(x, z, a), mb = ib.mb, w = 0.55, hw = w / 2 - 0.004, col = rng.pick(['#e8c020', '#d8262e', '#2a6ad8', '#e85aa8', '#f4f4f0', '#8a4ae0', '#1c9a6a']), scr = rng.pick([['#ff4fd8', '#29d8ff'], ['#f0c020', '#ff5a1f'], ['#5ae07a', '#f4f4f0'], ['#b84fff', '#ffd24a']]);
  ib.m(L.PAINT).hex('#2a2a2e'); mb.box(-hw, 0, 0, hw, 0.72, 0.28, { sides: 4 }); ib.m(L.METAL).hex('#8a8c90'); mb.box(-hw, 0.7, 0, hw, 0.73, 0.34, { sides: 4, bottom: true }); ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(col); mb.softBox(-hw, 0.74, 0, hw, 1.84, 0.27, 0.03, 31, 1, 1);
  const cy = 1.36, R = 0.215; if (kind === 'pachinko') {
    ib.m(L.WHITE, 0.55, F_ALWAYS).hex(shade(scr[0], 0.5)); discZ(mb, 0, cy, 0.272, R, 24); ib.m(L.METAL, 0, F_GLASS).hex('#e8c860'); latheZ(mb, 0, cy, [[R + 0.035, 0.27], [R + 0.03, 0.29], [R + 0.004, 0.296], [R - 0.006, 0.276]], 26); ib.m(L.WHITE, 1.8, F_ALWAYS).hex(scr[1]); for (let k = 0; k < (o.lite ? 10 : 14); k++) { const t = k / (o.lite ? 10 : 14) * PI * 2; discZ(mb, Math.cos(t) * (R + 0.018), cy + Math.sin(t) * (R + 0.018), 0.2965, 0.0095, 5); }
    ib.m(L.WHITE, 1.4, F_ALWAYS).hex(scr[0]); mb.softBox(-0.105, cy - 0.06, 0.27, 0.105, cy + 0.09, 0.281, 0.02, 31, 1, 1); ib.m(L.WHITE, 1.6, F_ALWAYS).hex(scr[1]); for (let k = 0; k < 3; k++) mb.quad(-0.085 + k * 0.06, cy - 0.03, 0.2822, -0.04 + k * 0.06, cy - 0.03, 0.2822, -0.04 + k * 0.06, cy + 0.06, 0.2822, -0.085 + k * 0.06, cy + 0.06, 0.2822);
    ib.m(L.METAL, 0, F_GLASS).hex('#e8dca8'); for (let k = 0; k < (o.lite ? 9 : 22); k++) { const t = rng.range(0, PI * 2), q = rng.range(0.135, R - 0.015); discZ(mb, Math.cos(t) * q, cy + Math.sin(t) * q, 0.2835, 0.0044, 4); } for (let k = 0; k < 4; k++) { ib.m(L.WHITE, 1, F_ALWAYS).hex(['#ff5a5a', '#ffd24a', '#5ae08a', '#5ab0ff'][k]); const t = -2.6 + k * 0.68; discZ(mb, Math.cos(t) * 0.15, cy + Math.sin(t) * 0.15, 0.2838, 0.016, 7); }
  } else { ib.m(L.PAINT).hex('#141418'); mb.softBox(-hw + 0.035, 1.12, 0.265, hw - 0.035, 1.5, 0.29, 0.02, 31, 1, 1); for (let k = 0; k < 3; k++) { ib.m(L.WHITE, 1.1, F_ALWAYS).hex('#fbf6e8'); mb.quad(-0.17 + k * 0.118, 1.2, 0.2915, -0.066 + k * 0.118, 1.2, 0.2915, -0.066 + k * 0.118, 1.44, 0.2915, -0.17 + k * 0.118, 1.44, 0.2915); for (let j = 0; j < 3; j++) { ib.m(L.WHITE, 0.9, F_ALWAYS).hex(rng.pick(['#d8202a', '#2a5ad8', '#e8b81c', '#1c1c20', '#8a3ad0'])); mb.softBox(-0.155 + k * 0.118, 1.213 + j * 0.078, 0.2915, -0.081 + k * 0.118, 1.268 + j * 0.078, 0.294, 0.012, 31, 1, 1); } } ib.m(L.WHITE, 1.4, F_ALWAYS).hex(scr[0]); mb.softBox(-hw + 0.04, 1.55, 0.265, hw - 0.04, 1.78, 0.285, 0.02, 31, 1, 1); for (let k = 0; k < 3; k++) { ib.m(L.WHITE, 1.4, F_ALWAYS).hex('#ff5a3a'); discZ(mb, -0.1 + k * 0.1, 1.05, 0.292, 0.022, 12); } ib.m(L.METAL, 0, F_GLASS).hex('#d8dadc'); mb.rod(-hw + 0.04, 0.98, 0.3, -hw + 0.04, 1.08, 0.36, 0.008, 0.008, 6); ib.m(L.PAINT).hex('#1c1c1e'); mb.blob(-hw + 0.04, 1.09, 0.365, 0.02, 0.02, 0.02, 8, 6, 0, 1); }
  // the tray of balls (or coins), the knob one turns for hours
  ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(shade(col, 0.82)); mb.pad(-hw + 0.02, 0.8, 0.24, hw - 0.02, 0.93, 0.44, 0.04, { side: 0.03 }); ib.m(L.METAL, 0, F_GLASS).hex('#dfe2e6'); for (let k = 0; k < (o.lite ? 4 : 8); k++) mb.blob(rng.range(-hw + 0.1, 0.1), 0.945, rng.range(0.3, 0.4), 0.0085, 0.0085, 0.0085, 5, 3, 0, 1); ib.m(L.PAINT).hex('#1c1c20'); latheZ(mb, hw - 0.075, 0.87, [[0.045, 0.43], [0.05, 0.45], [0.04, 0.485], [0.001, 0.49]], 14); ib.m(L.METAL, 0, F_GLASS).hex('#c8ccd0'); latheZ(mb, hw - 0.075, 0.87, [[0.03, 0.488], [0.028, 0.5], [0.001, 0.502]], 12);
  ib.m(L.WHITE, 1.7, F_ALWAYS).hex(scr[1]); mb.softBox(-hw + 0.03, 1.87, 0, hw - 0.03, 1.97, 0.24, 0.03, 63, 1, 1); ib.m(L.WHITE, 1.4, F_ALWAYS).hex('#ff3a2a'); mb.quad(-0.1, 2.0, 0.12, 0.1, 2.0, 0.12, 0.1, 2.07, 0.12, -0.1, 2.07, 0.12); ib.m(L.PAINT).hex('#1c1c20'); mb.softBox(-0.13, 1.975, 0.02, 0.13, 2.09, 0.119, 0.015, 63, 1, 1);
  p.solid(-hw, 0, 0, hw, 1.95, 0.45); p.take(-hw, 0, hw, 1.0);
  if (o.item !== false) p.item(0, 1.1, 0.8, { label: kind === 'pachinko' ? 'Play pachinko' : 'Play the slot machine', text: rng.pick(['You feed in a thousand yen. Silver balls rattle down the pins and vanish. All of them.', 'The screen flashes a reach! ... and it misses. The man next to you does not look up.', 'A jackpot sequence starts two machines along. Everyone pretends not to watch.']), r: 0.7 });
  const q = [p.lx(0, 0.74), p.lz(0, 0.74)]; p.end(); FN.stool(ib, q[0], q[1], a + PI, 0.55, '#c8c8c8', o.seat || '#8a1a2a', o.lite ? 'round' : 'back');
}
// Pool table centred at (x, z), long along local z, with its lamp
export function poolTable(ib, x, z, a, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, hw = 0.72, hl = 1.3, h = 0.8, wd = o.wood || '#5a3420', cl = o.cloth || '#2a6a3a';
  ib.m(L.WOOD).hex(shade(wd, 0.85)); mb.softBox(-hw + 0.08, 0.5, -hl + 0.08, hw - 0.08, h - 0.08, hl - 0.08, 0.03, 63, 1, 1); ib.m(L.WOOD).hex(wd); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0]]) mb.lathe(sx * (hw - 0.17), 0, sz * (hl - 0.19), [[0.06, 0], [0.075, 0.03], [0.05, 0.07], [0.06, 0.14], [0.095, 0.3], [0.07, 0.42], [0.085, 0.47], [0.085, 0.55]], 16, { caps: 0 });
  ib.m(L.I_FABRIC).hex(cl); mb.flat(-hw + 0.1, -hl + 0.1, hw - 0.1, hl - 0.1, h - 0.03, 1); ib.m(L.WOOD).hex(wd); for (const s of [-1, 1]) { mb.softBox(s > 0 ? hw - 0.1 : -hw, h - 0.09, -hl, s > 0 ? hw : -hw + 0.1, h + 0.012, hl, 0.025, 63, 1, 1); mb.softBox(-hw + 0.02, h - 0.09, s > 0 ? hl - 0.1 : -hl, hw - 0.02, h + 0.0125, s > 0 ? hl : -hl + 0.1, 0.025, 63, 1, 1); }
  ib.m(L.I_FABRIC).hex(shade(cl, 0.86)); for (const s of [-1, 1]) { for (const e of [-1, 1]) mb.softBox(s > 0 ? hw - 0.145 : -hw + 0.095, h - 0.032, e > 0 ? 0.09 : -hl + 0.19, s > 0 ? hw - 0.095 : -hw + 0.145, h + 0.004, e > 0 ? hl - 0.19 : -0.09, 0.014, 63, 1, 1); mb.softBox(-hw + 0.19, h - 0.032, s > 0 ? hl - 0.145 : -hl + 0.095, hw - 0.19, h + 0.004, s > 0 ? hl - 0.095 : -hl + 0.145, 0.014, 63, 1, 1); }
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0]]) { const px = sx * (hw - (sz ? 0.115 : 0.085)), pz = sz * (hl - 0.115); ib.m(L.PAINT).hex('#0c0c0e'); mb.disc(px, h + 0.0135, pz, 0.062, 14); ib.m(L.METAL, 0, F_GLASS).hex('#c8a050'); mb.torus(px, h + 0.012, pz, 0.064, 0.008, 16, 5); }
  const bc = ['#f4f4f0', '#e8c020', '#1d4fbf', '#c82820', '#5a2a8a', '#f08a1f', '#2a8a48', '#7a1a1a', '#1a1a1a', '#e8c020']; const R = rng.chance(0.4); for (let k = 0; k < 10; k++) { let q, e; if (R && k) { const row = [0, 1, 1, 2, 2, 2, 3, 3, 3][k - 1], i = [0, 0, 1, 0, 1, 2, 0, 1, 2][k - 1]; q = (i - row / 2) * 0.059; e = -0.55 - row * 0.052; } else { q = rng.range(-0.46, 0.46); e = R ? 0.7 : rng.range(-1.0, 1.0); } ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(bc[k]); mb.blob(q, h - 0.03 + 0.0285, e, 0.0285, 0.0285, 0.0285, 11, 8, 0, 1); }
  ib.m(L.WOOD).hex('#d8b078'); mb.rod(-0.24, h + 0.02, 1.2, 0.2, h + 0.034, -0.2, 0.013, 0.006, 8); ib.m(L.WOOD).hex('#3a1c14'); mb.rod(-0.245, h + 0.0205, 1.21, -0.13, h + 0.024, 0.85, 0.0145, 0.0135, 9); ib.m(L.PAINT).hex('#3a8ad8'); mb.softBox(hw - 0.07, h + 0.012, -0.5, hw - 0.045, h + 0.034, -0.475, 0.004, 63, 1, 1);
  // three shades on one rail over it
  const H = ib.r.y1 - ib.r.y0, y = Math.min(1.62, H - 0.6), sc = o.shade || '#1a4a34'; ib.m(L.METAL, 0, F_GLASS).hex('#c8a050'); mb.rod(0, y + 0.3, -0.72, 0, y + 0.3, 0.72, 0.014, 0.014, 8); for (const s of [-1, 1]) mb.rod(0, y + 0.3, s * 0.4, 0, H, s * 0.4, 0.005, 0.005, 5, false); for (const e of [-0.58, 0, 0.58]) { ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(sc); mb.lathe(0, y, e, [[0.2, 0], [0.19, 0.05], [0.12, 0.13], [0.045, 0.18], [0.03, 0.29]], 20, { caps: 0 }); ib.m(L.WHITE, 0.9, F_ALWAYS).hex('#fff4dc'); mb.lathe(0, y, e, [[0.115, 0.128], [0.186, 0.05], [0.196, 0.001]], 20, { caps: 0 }); ib.tb('lamps').mat(L.WHITE, 2.4, F_ALWAYS, 0).hex('#fff0d0').blob(0, y + 0.05, e, 0.045, 0.05, 0.045, 9, 6, 0, 1); }
  p.light(0, y - 0.1, 0, '#ffe8c0', 1.3, 4); p.solid(-hw, 0, -hl, hw, h, hl); p.take(-hw - 0.9, -hl - 0.9, hw + 0.9, hl + 0.9);
  p.item(0, h + 0.2, hl + 0.4, { label: 'Break', text: rng.pick(['A clean break: two stripes drop. You miss the next one by a mile.', 'You chalk the cue, line up the shot and sink the eight. Too early. You lose.']), r: 1.2 }); p.end();
}
// automatic mahjong table with four chairs
export function mahjongTable(ib, x, z, o = {}) {
  const p = ib.at(x, z, 0), mb = ib.mb, rng = ib.rng, hs = 0.47, h = 0.72, ft = o.felt || '#2a6a3a';
  ib.m(L.PAINT, 0, F_GLASS).hex('#2a2a2e'); mb.rbox(-0.2, 0, -0.2, 0.2, h - 0.12, 0.2, 0.08, 4, 0.01); mb.rbox(-0.34, 0, -0.34, 0.34, 0.04, 0.34, 0.12, 5, 0.01, true); ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(o.rim || '#e8e4da'); mb.rbox(-hs, h - 0.13, -hs, hs, h, hs, 0.1, 6, 0.024, true); ib.m(L.I_FABRIC).hex(ft); mb.rbox(-0.37, h - 0.01, -0.37, 0.37, h + 0.003, 0.37, 0.03, 3, 0.001, true);
  ib.m(L.PAINT).hex('#1c1c20'); mb.rbox(-0.085, h, -0.085, 0.085, h + 0.012, 0.085, 0.03, 4, 0.004, true); ib.gl.mat(0).hex('#dfeaf0').alpha(0.3); ib.gl.blob(0, h + 0.012, 0, 0.035, 0.025, 0.035, 12, 6, 0, 1); ib.m(L.WHITE_GLOSS).hex('#f4f0e8'); for (const s of [-1, 1]) mb.softBox(s * 0.012 - 0.008, h + 0.013, -0.008, s * 0.012 + 0.008, h + 0.028, 0.008, 0.002, 63, 1, 1); ib.m(L.WHITE, 1.2, F_ALWAYS).hex('#ff5a3a'); for (let s = 0; s < 4; s++) { const c = Math.cos(s * PI / 2), e = Math.sin(s * PI / 2); mb.flat(c * 0.062 - 0.012, e * 0.062 - 0.012, c * 0.062 + 0.012, e * 0.062 + 0.012, h + 0.0126, 1); }
  for (let s = 0; s < 4; s++) { const q = ib.at(x, z, s * PI / 2, ib.r.y0 + h); const back = o.tile || '#2a8a5a', tl = (tx, y, tz, up) => { ib.m(L.WHITE_GLOSS).hex('#f6f3e8'); if (up) { mb.softBox(tx - 0.0135, y, tz - 0.011, tx + 0.0135, y + 0.036, tz + 0.003, 0.002, 63, 1, 1); ib.m(L.WHITE_GLOSS).hex(back); mb.box(tx - 0.0135, y, tz + 0.003, tx + 0.0135, y + 0.036, tz + 0.01, { sides: 15 }); } else mb.softBox(tx - 0.0135, y, tz - 0.018, tx + 0.0135, y + 0.02, tz + 0.018, 0.002, 63, 1, 1); };
    for (let k = 0; k < 13; k++) tl(-0.18 + k * 0.03, 0.004, 0.335, 1); for (let k = 0; k < rng.int(4, 9); k++) { tl(-0.075 + (k % 6) * 0.03, 0.004, 0.125 + Math.floor(k / 6) * 0.042, 0); ib.m(L.PAINT).hex(rng.pick(['#c8202a', '#2a6a3a', '#26406a', '#26262a'])); mb.flat(-0.082 + (k % 6) * 0.03, 0.115 + Math.floor(k / 6) * 0.042, -0.068 + (k % 6) * 0.03, 0.135 + Math.floor(k / 6) * 0.042, 0.0245, 1); }
    ib.m(L.WHITE_GLOSS).hex(back); for (let k = 0; k < 9; k++) mb.box(-0.14 + k * 0.03, 0.004, 0.235, -0.113 + k * 0.03, 0.044, 0.27, { sides: 15 }); ib.m(L.PAINT).hex('#f4ecd8'); for (let k = 0; k < 3; k++) mb.box(0.22, 0.004, 0.385 - 0 + k * 0.012 - 0.012, 0.3, 0.008, 0.392 + k * 0.012 - 0.012, { sides: 0 }); q.end(); }
  p.solid(-hs, 0, -hs, hs, h, hs); p.take(-hs - 0.7, -hs - 0.7, hs + 0.7, hs + 0.7);
  p.item(0, h + 0.1, 0, { label: 'Mahjong table', text: rng.pick(['Four players, a scoring stick tally, nobody talks. The table reshuffles itself with a rumble.', 'Riichi! A man sighs and pays out sticks across the table.']), r: 1.3 }); p.end();
  for (let s = 0; s < 4; s++) { const t = s * PI / 2; FN.chair(ib, x + Math.sin(t) * 0.74, z + Math.cos(t) * 0.74, t + PI, o.style || 'round', o.chair || '#6a2a2a'); }
}
// a bowling lane along -z from z0 (approach) to z1 (pins, z1 < z0), width w, centred at x
export function bowlingLane(ib, x, z0, z1, w = 1.05) {
  const r = ib.r, mb = ib.mb, hw = w / 2, rng = ib.rng; ib.home(); ib.m(L.I_WOODFLOOR, 0, F_GLASS).hex('#f0dcb4'); mb.box(x - hw, r.y0, z1, x + hw, r.y0 + 0.04, z0, { sides: 15 });
  // round gutters
  for (const s of [-1, 1]) { const gx = x + s * (hw + 0.075); ib.m(L.PAINT).hex('#3a3c44'); const n = 6; for (let k = 0; k < n; k++) { const t0 = PI + k / n * PI, t1 = PI + (k + 1) / n * PI, q = 0.07; mb.quad(gx + Math.cos(t0) * q, r.y0 + 0.042 + Math.sin(t0) * 0.035, z0, gx + Math.cos(t1) * q, r.y0 + 0.042 + Math.sin(t1) * 0.035, z0, gx + Math.cos(t1) * q, r.y0 + 0.042 + Math.sin(t1) * 0.035, z1, gx + Math.cos(t0) * q, r.y0 + 0.042 + Math.sin(t0) * 0.035, z1); } }
  ib.m(L.PAINT).hex('#3a2a1a'); for (let k = -3; k <= 3; k++) { const e = z0 - 4.4 - (3 - Math.abs(k)) * 0.14; if (e - 0.1 > z1 + 1.4) mb.quad(x + k * 0.13 - 0.018, r.y0 + 0.0412, e, x + k * 0.13 + 0.018, r.y0 + 0.0412, e, x + k * 0.13, r.y0 + 0.0412, e - 0.12, x + k * 0.13, r.y0 + 0.0412, e - 0.12); } for (let k = -4; k <= 4; k++) if (k) mb.disc(x + k * 0.1, r.y0 + 0.0412, z0 - 1.5, 0.011, 8);
  const gone = rng.chance(0.35) ? rng.int(0, 9) : -1; let i = 0; for (let row = 0; row < 4; row++) for (let k = 0; k <= row; k++, i++) { if (i === gone) continue; const px = x + (k - row / 2) * 0.3, pz = z1 + 1.12 - row * 0.26; ib.m(L.WHITE_GLOSS, 0.12, F_GLASS).hex('#fbfaf6'); mb.lathe(px, r.y0 + 0.04, pz, [[0.026, 0], [0.045, 0.06], [0.06, 0.115], [0.052, 0.18], [0.028, 0.25], [0.023, 0.28], [0.032, 0.33], [0.03, 0.36], [0.001, 0.38]], 12, { caps: 0 }); ib.m(L.PAINT).hex('#d8202a'); for (const [q, e] of [[0.0262, 0.262], [0.0245, 0.284]]) mb.lathe(px, r.y0 + 0.04 + e, pz, [[q + 0.002, 0], [q + 0.0015, 0.011]], 12, { caps: 0 }); }
  ib.m(L.PAINT).hex('#101018'); mb.quad(x - hw - 0.15, r.y0, z1 + 0.02, x + hw + 0.15, r.y0, z1 + 0.02, x + hw + 0.15, r.y0 + 0.78, z1 + 0.02, x - hw - 0.15, r.y0 + 0.78, z1 + 0.02);
  ib.solid(x - hw - 0.15, r.y0, z1, x + hw + 0.15, r.y0 + 0.45, z0 - 1.4); ib.take(x - hw - 0.15, z1, x + hw + 0.15, z0); ib.light(x, r.y0 + 0.68, z1 + 0.95, '#f4f4ff', 1.0, 3.2);
}

// ---------------------------------------------------------------- stages and studios
// A stage platform x0..x1 at the back (z0..z1), h high; kit on it by kind: 'band' | 'dj' | 'jazz' | 'screen'
export function stage(ib, x0, x1, z0, z1, h, kind = 'band', o = {}) {
  const r = ib.r, mb = ib.mb, rng = ib.rng, y = r.y0;
  ib.home();
  ib.m(L.WOOD).hex(o.deck || '#2a2420'); mb.box(x0, y, z0, x1, y + h, z1, { sides: 15 });
  ib.m(L.PAINT).hex('#1a1a1a'); mb.box(x0, y, z1, x1, y + h - 0.02, z1 + 0.005);
  ib.solid(x0, y, z0, x1, y + h, z1);
  ib.take(x0, z0, x1, z1 + 0.3);
  const cx = (x0 + x1) / 2, sy = y + h;
  if (kind === 'band' || kind === 'jazz') {
    // drum kit
    const dx = cx + (x1 - x0) * 0.15, dz = z0 + 0.8;
    const p = ib.at(dx, dz, 0, sy);
    ib.m(L.PAINT).hex(rng.pick(['#c82820', '#1a1a1a', '#e8e4dc', '#2a4a8a'])); mb.cyl(0, 0.2, 0, 0.28, 0.28, 0.35, 14, 3);
    ib.m(L.PAINT).hex('#f4f2ec'); discZ(mb, 0, 0.38, 0.36, 0.26, 14);
    for (const [tx, tz, tr] of [[-0.35, 0.25, 0.16], [0.3, 0.3, 0.14], [0.45, -0.1, 0.18]]) { ib.m(L.PAINT).hex('#c8c8c4'); mb.cyl(tx, 0.55, tz, tr, tr, 0.2, 12, 3); }
    ib.m(L.METAL).hex('#d8b040'); for (const [tx, tz] of [[-0.55, 0.0], [0.6, 0.4]]) { mb.cyl(tx, 0, tz, 0.01, 0.01, 1.1, 5, 0); mb.cyl(tx, 1.1, tz, 0.22, 0.2, 0.01, 14, 3); }
    ib.m(L.PAINT).hex('#1a1a1a'); mb.cyl(0, 0, -0.45, 0.2, 0.2, 0.5, 10, 1);
    p.solid(-0.6, 0, -0.6, 0.6, 1.1, 0.5);
    p.end();
    if (kind === 'jazz') piano(ib, x0 + 0.9, z0 + 0.05, 0, sy);
    else for (const s of [-1, 1]) { const q = ib.at(cx + s * (x1 - x0) * 0.35, z0 + 0.05, 0, sy); bx(ib, L.PAINT, '#1a1a1a', -0.35, 0, 0, 0.35, 0.9, 0.4, { sides: 15 }); bx(ib, L.PAINT, '#2a2a2a', -0.3, 0.05, 0.4, 0.3, 0.75, 0.405); bx(ib, L.METAL, '#c8c8c4', -0.3, 0.8, 0.4, 0.3, 0.86, 0.41); q.solid(-0.35, 0, 0, 0.35, 0.9, 0.4); q.end(); }
    // mic stands
    for (let k = 0; k < (kind === 'jazz' ? 1 : 2); k++) {
      const mx = cx - (x1 - x0) * 0.2 + k * 0.9, q = ib.at(mx, z1 - 0.5, 0, sy);
      ib.m(L.METAL).hex('#2a2a2a'); mb.cyl(0, 0, 0, 0.15, 0.15, 0.02, 8, 1); mb.cyl(0, 0, 0, 0.012, 0.012, 1.45, 5, 0); mb.beam(0, 1.45, 0, 0, 1.5, 0.2, 0.015, 0.015);
      ib.m(L.METAL).hex('#4a4a4a'); mb.blob(0, 1.52, 0.24, 0.025, 0.025, 0.04, 6, 4, 0, k);
      q.end();
    }
  } else if (kind === 'dj') {
    const p = ib.at(cx, z0 + 0.6, 0, sy);
    bx(ib, L.PAINT, '#1a1a1a', -0.9, 0, 0, 0.9, 0.95, 0.65, { sides: 15 });
    for (const s of [-1, 1]) { bx(ib, L.METAL, '#c8c8c4', s * 0.55 - 0.22, 0.95, 0.1, s * 0.55 + 0.22, 1.0, 0.5); ib.m(L.PAINT).hex('#1a1a1a'); mb.cyl(s * 0.55, 1.0, 0.3, 0.15, 0.15, 0.01, 16, 1); }
    bx(ib, L.PAINT, '#2a2a2a', -0.2, 0.95, 0.1, 0.2, 1.02, 0.55);
    glow(ib, o.neon || '#ff2a2a', 2.0, -0.18, 1.02, 0.12, 0.18, 1.025, 0.2);
    p.solid(-0.9, 0, 0, 0.9, 1.0, 0.65);
    p.end();
  }
  // PA stacks at the front corners on the floor
  if (o.pa !== false && x1 - x0 > 3) for (const s of [0, 1]) {
    const px = s ? x1 - 0.4 : x0 + 0.4, q = ib.at(px, z1 + 0.02, 0);
    bx(ib, L.PAINT, '#151515', -0.35, 0, 0, 0.35, 1.6, 0.55, { sides: 15 });
    ib.m(L.PAINT).hex('#2a2a2a'); ringZ(mb, 0, 0.45, 0.555, 0.08, 0.26, 14); ringZ(mb, 0, 1.2, 0.555, 0.05, 0.16, 12);
    q.solid(-0.35, 0, 0, 0.35, 1.6, 0.55); q.take(-0.35, 0, 0.35, 0.55); q.emitter('bass', 0, 0.8, 0.55);
    q.end();
  }
  // lighting truss over the front edge
  const ty = r.y1 - 0.25;
  ib.m(L.METAL).hex('#4a4a4a'); mb.box(x0, ty, z1 - 0.05, x1, ty + 0.08, z1 + 0.05);
  const cols = o.cols || ['#ff4fd8', '#29d8ff', '#f0c020', '#ff5a1f'];
  for (let k = 0; k < Math.max(2, Math.round((x1 - x0) / 1.2)); k++) {
    const lx = x0 + 0.4 + k * 1.2;
    if (lx > x1 - 0.3) break;
    const c = cols[k % cols.length];
    ib.m(L.PAINT).hex('#1a1a1a'); mb.cyl(lx, ty - 0.25, z1, 0.08, 0.1, 0.25, 8, 1);
    ib.tb('lamps').mat(L.WHITE, 2.4, F_ALWAYS, 0).hex(c).cyl(lx, ty - 0.255, z1, 0.08, 0.08, 0.005, 8, 2);
    if (k % 2 === 0) ib.light(lx, ty - 0.6, z1 - 0.8, c, 1.3, 5, { grp: 'stage' });
  }
}
// upright piano against z = 0 (y: the floor it stands on)
export function piano(ib, x, z, a, y = ib.r.y0) {
  const p = ib.at(x, z, a, y), mb = ib.mb;
  bx(ib, L.WOOD, '#1a1210', -0.75, 0, 0, 0.75, 1.25, 0.6, { sides: 15 });
  bx(ib, L.WOOD, '#1a1210', -0.75, 0.7, 0.6, 0.75, 0.78, 0.9);
  bx(ib, L.WHITE_GLOSS, '#f4f2ec', -0.65, 0.76, 0.62, 0.65, 0.79, 0.85);
  ib.m(L.PAINT).hex('#151515'); for (let k = 0; k < 36; k++) if (k % 7 !== 2 && k % 7 !== 6) mb.box(-0.64 + k * 0.036 + 0.022, 0.79, 0.62, -0.64 + k * 0.036 + 0.034, 0.81, 0.76);
  p.solid(-0.75, 0, 0, 0.75, 1.25, 0.9);
  p.take(-0.75, 0, 0.75, 1.3);
  p.item(0, 1.0, 1.1, { label: 'Piano', text: ib.rng.pick(['You play the first bars of something you half remember. The keys are heavier than you expect.', 'Middle C is a touch out of tune. A note on the lid: "please do not lean drinks here".']), r: 1.0 });
  p.end();
}
// mixing desk against z = 0 with a window above (recording studios)
export function mixingDesk(ib, x, z, a, w = 2.2) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, hw = w / 2;
  bx(ib, L.WOOD, '#3a2a20', -hw, 0, 0.1, hw, 0.75, 0.9, { sides: 15 });
  ib.m(L.PAINT).hex('#2a2a2c'); mb.quad(-hw, 0.75, 0.9, hw, 0.75, 0.9, hw, 0.95, 0.15, -hw, 0.95, 0.15);
  for (let k = 0; k < Math.floor(w / 0.06); k++) {
    const xx = -hw + 0.06 + k * 0.06;
    ib.m(L.PAINT).hex('#c8c8c4'); mb.box(xx - 0.008, 0.78, 0.75, xx + 0.008, 0.8, 0.78);
    ib.m(L.WHITE, 1.2, F_ALWAYS).hex(rng.pick(['#40e060', '#40e060', '#f0c020', '#ff3030'])); mb.box(xx - 0.006, 0.88, 0.37, xx + 0.006, 0.9, 0.38);
  }
  for (const s of [-1, 1]) { const q = ib.at(p.lx(s * (hw - 0.2), 0.25), p.lz(s * (hw - 0.2), 0.25), a, ib.r.y0); bx(ib, L.PAINT, '#1a1a1a', -0.13, 0.95, -0.1, 0.13, 1.3, 0.12, { sides: 15 }); ib.m(L.PAINT).hex('#e8e4dc'); discZ(mb, 0, 1.05, 0.121, 0.07, 10); q.end(); ib.at(x, z, a); }
  p.solid(-hw, 0, 0.1, hw, 0.95, 0.9);
  p.take(-hw, 0, hw, 1.6);
  p.item(0, 1.0, 1.2, { label: 'Mixing desk', text: 'A hundred faders, a talkback button, a coffee ring on the master section.', r: 1.2 });
  p.end();
  chair(ib, p.lx(0, 1.25), p.lz(0, 1.25), a + PI, 'office');
}
// photo backdrop: a paper sweep from a roll on the wall, two softboxes on stands
export function backdrop(ib, x, z, a, w = 2.6, col = '#f4f4f2') {
  const r = ib.r, p = ib.at(x, z, a), mb = ib.mb, hw = w / 2, H = Math.min(r.y1 - r.y0 - 0.15, 3.0);
  bx(ib, L.PAINT, '#3a3a3a', -hw - 0.1, H - 0.08, 0.02, hw + 0.1, H, 0.1);
  ib.m(L.PAINT).hex(col);
  mb.quad(-hw, 0.5, 0.06, hw, 0.5, 0.06, hw, H - 0.05, 0.06, -hw, H - 0.05, 0.06);
  mb.quad(-hw, 0.003, 1.2, hw, 0.003, 1.2, hw, 0.15, 0.25, -hw, 0.15, 0.25);
  mb.quad(-hw, 0.15, 0.25, hw, 0.15, 0.25, hw, 0.5, 0.06, -hw, 0.5, 0.06);
  for (const s of [-1, 1]) {
    const q = ib.at(p.lx(s * (hw + 0.4), 1.6), p.lz(s * (hw + 0.4), 1.6), a - s * 0.6, ib.r.y0);
    ib.m(L.METAL).hex('#2a2a2a'); for (let k = 0; k < 3; k++) { const t = k * 2.1; mb.beam(0, 0.9, 0, Math.cos(t) * 0.35, 0, Math.sin(t) * 0.35, 0.02, 0.02); } mb.cyl(0, 0.9, 0, 0.015, 0.015, 0.9, 5, 0);
    bx(ib, L.PAINT, '#1a1a1a', -0.35, 1.5, -0.25, 0.35, 2.2, 0.0, { sides: 15 });
    ib.m(L.WHITE, 1.2, F_ALWAYS).hex('#f8f8f8'); faceZ(mb, -0.33, 1.52, 0.33, 2.18, 0.005, 0, 0, 1, 1);
    q.solid(-0.35, 0, -0.35, 0.35, 2.2, 0.35); q.take(-0.4, -0.4, 0.4, 0.4);
    q.end();
    ib.at(x, z, a);
  }
  p.take(-hw, 0, hw, 1.3);
  p.light(0, 2.0, 1.8, '#f8f8ff', 1.2, 5);
  p.item(0, 1.4, 1.6, { label: 'Backdrop', text: 'Seamless white paper. Shoe prints on the sweep where the last model stood.', r: 1.3 });
  p.end();
}
// easel with a canvas facing -z (the painter stands at +z... facing the canvas)
export function easel(ib, x, z, a, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng;
  ib.m(L.WOOD).hex('#b8946a');
  mb.beam(-0.3, 0, 0.1, -0.05, 1.7, 0, 0.03, 0.03); mb.beam(0.3, 0, 0.1, 0.05, 1.7, 0, 0.03, 0.03); mb.beam(0, 0, -0.4, 0, 1.6, 0, 0.03, 0.03);
  mb.box(-0.35, 0.75, 0.02, 0.35, 0.79, 0.12);
  const cw = o.w ?? rng.range(0.45, 0.7), ch = cw * rng.range(0.7, 1.3);
  bx(ib, L.WOOD, '#d8c8a8', -cw / 2, 0.79, 0.04, cw / 2, 0.79 + ch, 0.07, { sides: 15 });
  ib.m(L.PAINT).hex('#f4f2ea'); faceZ(mb, -cw / 2 + 0.01, 0.8, cw / 2 - 0.01, 0.78 + ch, 0.071, 0, 0, 1, 1);
  for (let k = 0; k < (o.blank ? 0 : 7); k++) { const xx = rng.range(-cw / 2 + 0.05, cw / 2 - 0.15), yy = rng.range(0.82, 0.7 + ch); bx(ib, L.PAINT, rng.pick(['#c83028', '#2a4a8a', '#e8c040', '#2a6a3a', '#1a1a1a', '#e87a3a', '#8a5ab8']), xx, yy, 0.071, xx + rng.range(0.04, 0.16), yy + rng.range(0.03, 0.12), 0.073); }
  p.solid(-0.3, 0, -0.4, 0.3, 1.7, 0.12);
  p.take(-0.35, -0.45, 0.35, 0.7);
  if (o.text !== false) p.item(0, 1.2, 0.6, { label: 'Canvas', text: o.text || rng.pick(['A half-finished portrait. The eyes are done; the rest is pencil.', 'Thick paint, a harbour at dusk, the varnish still tacky.', 'A charcoal study of the plaster bust, smudged at the edges.']), r: 0.9 });
  p.end();
}
// a dress form on a stand (headless mannequin), facing a
export function dressForm(ib, x, z, a, col = '#e8dcc0') {
  const p = ib.at(x, z, a), mb = ib.mb;
  ib.m(L.WOOD).hex('#6a4a30'); for (let k = 0; k < 3; k++) { const t = k * 2.1; mb.beam(0, 0.05, 0, Math.cos(t) * 0.25, 0, Math.sin(t) * 0.25, 0.025, 0.025); }
  ib.m(L.METAL).hex('#b8b8b4'); mb.cyl(0, 0.05, 0, 0.012, 0.012, 0.9, 5, 0);
  ib.m(L.PAINT).hex(col); mb.blob(0, 1.22, 0, 0.19, 0.33, 0.13, 8, 6, 0.02, 3); mb.cyl(0, 1.5, 0, 0.04, 0.03, 0.08, 6, 1);
  p.solid(-0.22, 0, -0.18, 0.22, 1.6, 0.18); p.take(-0.3, -0.3, 0.3, 0.3);
  p.end();
}

// ---------------------------------------------------------------- shop fittings for special goods
// skateboard decks hung on a wall, facing +z
export function deckWall(ib, x, z, a, w, rows = 2) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, n = Math.floor(w / 0.27);
  for (let j = 0; j < rows; j++) for (let k = 0; k < n; k++) {
    const xx = -w / 2 + 0.135 + k * 0.27, y0 = 0.9 + j * 0.95;
    const c = rng.pick(['#e8c020', '#d8262e', '#2a6ad8', '#1a1a1a', '#f4f4f0', '#5ab84a', '#ff4fd8', '#f08a1f', '#8a5ab8', '#29d8ff']);
    bx(ib, L.WOOD, '#d8b888', xx - 0.105, y0, 0.03, xx + 0.105, y0 + 0.8, 0.045, { sides: 15 });
    ib.m(L.PAINT).hex(c); faceZ(mb, xx - 0.1, y0 + 0.03, xx + 0.1, y0 + 0.77, 0.046, 0, 0, 1, 1);
    ib.m(L.PAINT).hex(rng.pick(['#1a1a1a', '#f4f4f0', '#e8c020', '#d8262e'])); faceZ(mb, xx - 0.07, y0 + 0.25 + rng.range(0, 0.2), xx + 0.07, y0 + 0.4 + rng.range(0, 0.15), 0.047, 0, 0, 1, 1);
    bx(ib, L.METAL, '#8a8a88', xx - 0.012, y0 + 0.75, 0, xx + 0.012, y0 + 0.78, 0.04);
  }
  p.item(0, 1.4, 0.5, { label: 'Look at the decks', text: rng.pick(['8.0, 8.25, 8.5 inch. A shop deck with free grip for 6,800 yen.', 'Pro decks with wild graphics, and a blank one nobody has picked.']), r: Math.max(1.1, w / 2) });
  p.end();
}
// tiered flower stand with buckets, back at z = 0
export function flowerStand(ib, x, z, a, w = 1.4) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, hw = w / 2;
  ib.m(L.WOOD).hex('#8a6a4a');
  for (let t = 0; t < 3; t++) mb.box(-hw, 0.25 + t * 0.32, t * 0.0, hw, 0.29 + t * 0.32, 0.75 - t * 0.22, { sides: 15 });
  mb.box(-hw, 0, 0, -hw + 0.04, 0.95, 0.75).box(hw - 0.04, 0, 0, hw, 0.95, 0.75);
  for (let t = 0; t < 3; t++) for (let xx = -hw + 0.15; xx < hw - 0.1; xx += 0.24) {
    const y = 0.29 + t * 0.32, zz = 0.55 - t * 0.22;
    ib.m(L.METAL).hex('#8a8e92'); mb.cyl(xx, y, zz, 0.09, 0.08, 0.2, 8, 1);
    ib.m(L.FOLIAGE).hex('#3f6b2e'); mb.blob(xx, y + 0.3, zz, 0.11, 0.14, 0.11, 6, 4, 0.2, t * 9 + Math.round(xx * 10));
    ib.m(L.PAINT).hex(rng.pick(['#e83a5a', '#f8d020', '#f4f4f0', '#e87ab8', '#f08a1f', '#8a5ab8', '#c82840'])); mb.blob(xx, y + 0.42, zz, 0.12, 0.07, 0.12, 6, 4, 0.3, t * 13 + Math.round(xx * 7));
  }
  p.solid(-hw, 0, 0, hw, 0.95, 0.75); p.take(-hw, 0, hw, 0.75);
  p.item(0, 1.0, 1.0, { label: 'Flowers', text: rng.pick(['Tulips 300 yen a stem, a bunch of sweet peas, a pot of hydrangea.', 'Seasonal flowers in buckets. The florist ties a bouquet with raffia without looking.']), r: 1.0 });
  p.end();
}
// aquarium on a stand, back at z = 0
export function aquarium(ib, x, z, a, w = 1.2, h = 0.6, y = 0.75) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, hw = w / 2;
  bx(ib, L.PAINT, '#2a2a2c', -hw, 0, 0, hw, y, 0.45, { sides: 15 });
  ib.m(L.WHITE, 0.9, F_ALWAYS).hex('#4ab8d8'); faceZ(mb, -hw + 0.02, y, hw - 0.02, y + h, 0.03, 0, 0, 1, 1);
  ib.m(L.PAINT).hex('#c8b890'); mb.box(-hw + 0.02, y, 0.03, hw - 0.02, y + 0.05, 0.42);
  for (let k = 0; k < 8; k++) { ib.m(L.WHITE, 0.8, F_ALWAYS).hex(rng.pick(['#f08a1f', '#f4f4f0', '#e8c020', '#e83a5a', '#29d8ff'])); mb.blob(rng.range(-hw + 0.1, hw - 0.1), y + rng.range(0.12, h - 0.1), rng.range(0.1, 0.35), 0.03, 0.02, 0.012, 5, 3, 0, k); }
  ib.m(L.FOLIAGE).hex('#3a7a3a'); for (let k = 0; k < 3; k++) mb.blob(rng.range(-hw + 0.1, hw - 0.1), y + 0.15, 0.1, 0.04, 0.14, 0.04, 5, 4, 0.3, k);
  ib.gl.mat(0).hex('#c8e8f0').alpha(0.2); faceZ(ib.gl, -hw, y, hw, y + h, 0.45, 0, 0, 1, 1);
  bx(ib, L.PAINT, '#2a2a2c', -hw, y + h, 0, hw, y + h + 0.06, 0.45, { sides: 15, bottom: true });
  p.solid(-hw, 0, 0, hw, y + h + 0.06, 0.45); p.take(-hw, 0, hw, 0.45);
  p.emitter('fridge', 0, y + 0.3, 0.45);
  p.item(0, y + 0.3, 0.8, { label: 'Aquarium', text: rng.pick(['Neon tetras turn together like one fish. A snail works on the glass.', 'A goldfish with a bubble eye stares back at you.']), r: 0.9 });
  p.end();
}
// a grid of TVs on a wall facing +z (electronics stores), all showing the same picture
export function tvWall(ib, x, z, a, w, rows = 3, y = 0.9) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, n = Math.max(1, Math.floor(w / 0.9)), tw = w / n;
  const cols = rng.pick([['#3a8a4a', '#8ac8e8', '#e8d8a0'], ['#e86a3a', '#f0c060', '#2a3a6a'], ['#2a6ad8', '#e8eef4', '#5ab84a']]);
  for (let j = 0; j < rows; j++) for (let k = 0; k < n; k++) {
    const sw = tw * (j === 0 ? 0.95 : 0.8), sh = sw * 0.58, cx = -w / 2 + tw * (k + 0.5), cy = y + j * 0.62;
    bx(ib, L.PAINT, '#151515', cx - sw / 2, cy, 0.02, cx + sw / 2, cy + sh, 0.06, { sides: 15, bottom: true });
    for (let q = 0; q < 3; q++) { ib.m(L.WHITE, 1.2, F_ALWAYS).hex(cols[q]); faceZ(mb, cx - sw / 2 + 0.015, cy + 0.015 + (sh - 0.03) * q / 3, cx + sw / 2 - 0.015, cy + 0.015 + (sh - 0.03) * (q + 1) / 3, 0.061, 0, 0, 1, 1); }
  }
  p.item(0, y + 0.6, 0.6, { label: 'Television wall', text: 'Forty screens showing the same penguin, slightly out of sync.', r: Math.max(1.2, w / 2) });
  p.light(0, y + 0.8, 0.6, cols[1], 0.7, 4);
  p.end();
}
// glass display cabinet (figures, cameras, bags), back at z = 0, lit inside
export function glassCabinet(ib, x, z, a, w = 1.0, h = 1.9, kind = 'figures', o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, hw = w / 2, d = 0.42;
  bx(ib, L.PAINT, o.col || '#e8e8e4', -hw, 0, 0, hw, 0.35, d, { sides: 15 });
  ib.m(L.METAL).hex('#c8c8c4'); mb.box(-hw, 0.35, 0, -hw + 0.03, h, d); mb.box(hw - 0.03, 0.35, 0, hw, h, d); mb.box(-hw, h - 0.03, 0, hw, h, d, { sides: 15, bottom: true });
  ib.m(L.WHITE, 0.6, F_ALWAYS).hex(o.back || '#f4f4f8'); faceZ(mb, -hw + 0.03, 0.35, hw - 0.03, h - 0.03, 0.01, 0, 0, 1, 1);
  const n = Math.max(2, Math.round((h - 0.4) / 0.38));
  for (let s = 0; s < n; s++) {
    const y = 0.35 + s * (h - 0.4) / n;
    ib.gl.mat(0).hex('#e8f0f4').alpha(0.22); ib.gl.quad(-hw + 0.03, y, d - 0.02, hw - 0.03, y, d - 0.02, hw - 0.03, y, 0.02, -hw + 0.03, y, 0.02);
    for (let xx = -hw + 0.12; xx < hw - 0.1; xx += rng.range(0.14, 0.24)) {
      const c = rng.pick(kind === 'cameras' ? ['#1a1a1a', '#c8c8c8', '#2a2a2a'] : kind === 'bags' ? ['#8a6a3a', '#1a1a1a', '#c8a888', '#8a2a2a', '#e8dcc8'] : kind === 'watches' ? ['#c8a050', '#c8c8c8', '#1a1a1a'] : ['#ff8ad8', '#29d8ff', '#f4f4f0', '#e8c020', '#ff5a5a', '#8a5ab8', '#5ab84a']);
      ib.m(kind === 'cameras' || kind === 'watches' ? L.METAL : L.WHITE_GLOSS).hex(c);
      if (kind === 'figures') { mb.box(xx - 0.035, y, d / 2 - 0.035, xx + 0.035, y + 0.02, d / 2 + 0.035); mb.blob(xx, y + 0.1, d / 2, 0.035, 0.08, 0.03, 6, 4, 0.1, s * 17 + Math.round(xx * 50)); mb.blob(xx, y + 0.2, d / 2, 0.035, 0.035, 0.035, 6, 4, 0, s); }
      else if (kind === 'cameras') { mb.box(xx - 0.07, y, d / 2 - 0.035, xx + 0.07, y + 0.08, d / 2 + 0.035); mb.cyl(xx, y + 0.04, d / 2 + 0.035, 0.03, 0.03, 0.05, 8, 1); }
      else if (kind === 'bags') { mb.rbox(xx - 0.09, y, d / 2 - 0.05, xx + 0.09, y + 0.16, d / 2 + 0.05, 0.02, 1, 0.01, true); mb.beam(xx - 0.05, y + 0.16, d / 2, xx + 0.05, y + 0.16, d / 2, 0.01, 0.08); xx += 0.1; }
      else mb.cyl(xx, y + 0.02, d / 2, 0.03, 0.03, 0.01, 10, 1);
    }
  }
  ib.gl.mat(0).hex('#e8f0f4').alpha(0.14); faceZ(ib.gl, -hw + 0.03, 0.35, hw - 0.03, h - 0.03, d, 0, 0, 1, 1);
  p.solid(-hw, 0, 0, hw, h, d); p.take(-hw, 0, hw, d);
  p.item(0, 1.2, d + 0.35, { label: 'Look in the cabinet', text: o.text || { figures: 'Scale figures of heroines and robots, each with a price sticker on the base.', cameras: 'Rangefinders and SLRs, each tagged with condition and price in neat handwriting.', bags: 'One bag per shelf, lit like a jewel.', watches: 'Watches on little cushions. A sign asks you to ask before touching.' }[kind], r: Math.max(1.0, hw) });
  p.end();
}
// a lit wall niche with a single object (luxury shops), facing +z, inset into a wall panel
export function niche(ib, x, z, a, y, kind = 'bag', col = '#e8dcc8') {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng;
  bx(ib, L.PAINT, col, -0.35, y - 0.05, 0, 0.35, y, 0.35, { sides: 15 });
  ib.m(L.WHITE, 1.0, F_ALWAYS).hex('#fff4e4'); mb.box(-0.3, y + 0.55, 0.02, 0.3, y + 0.57, 0.33, { sides: 0, bottom: true });
  ib.m(L.WHITE_GLOSS).hex(rng.pick(kind === 'bag' ? ['#8a6a3a', '#1a1a1a', '#c8a888', '#8a2a2a', '#f4f0e8'] : ['#c8c8c8', '#1a1a1a', '#c8a050']));
  if (kind === 'bag') { mb.rbox(-0.14, y, 0.1, 0.14, y + 0.24, 0.24, 0.03, 1, 0.01, true); mb.beam(-0.08, y + 0.24, 0.17, 0.08, y + 0.24, 0.17, 0.012, 0.1); }
  else if (kind === 'shoe') { mb.box(-0.14, y, 0.1, 0.14, y + 0.06, 0.22); mb.box(-0.14, y + 0.06, 0.1, -0.02, y + 0.14, 0.22); }
  else mb.blob(0, y + 0.12, 0.17, 0.08, 0.12, 0.08, 7, 5, 0.1, Math.round(x * 10));
  p.light(0, y + 0.4, 0.4, '#fff0dc', 0.35, 1.8, { grp: 'lamp' });
  p.end();
}
// a stand of gacha (capsule toy) machines, back at z = 0
export function gacha(ib, x, z, a, n = 4) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, w = n * 0.42, hw = w / 2;
  for (let j = 0; j < 2; j++) for (let k = 0; k < n; k++) {
    const cx = -hw + 0.21 + k * 0.42, y0 = j * 0.75;
    bx(ib, L.PAINT, rng.pick(['#f4f4f0', '#e8457a', '#29a8ff', '#f0c020']), cx - 0.19, y0, 0.0, cx + 0.19, y0 + 0.42, 0.4, { sides: 15 });
    ib.m(L.METAL).hex('#c8c8c8'); mb.cyl(cx, y0 + 0.2, 0.41, 0.05, 0.05, 0.02, 8, 1);
    ib.gl.mat(0).hex('#e8f0f4').alpha(0.25); faceZ(ib.gl, cx - 0.17, y0 + 0.42, cx + 0.17, y0 + 0.73, 0.38, 0, 0, 1, 1);
    for (let q = 0; q < 6; q++) { ib.m(L.WHITE_GLOSS).hex(rng.pick(['#ff8ad8', '#29d8ff', '#f8d020', '#f4f4f0', '#5ab84a', '#ff5a5a'])); mb.blob(cx + rng.range(-0.12, 0.12), y0 + 0.47 + rng.range(0, 0.15), rng.range(0.08, 0.32), 0.045, 0.045, 0.045, 6, 4, 0, q + k * 7); }
    bx(ib, L.PAINT, '#e8e4dc', cx - 0.19, y0 + 0.73, 0.0, cx + 0.19, y0 + 0.75, 0.4);
  }
  p.solid(-hw, 0, 0, hw, 1.5, 0.42); p.take(-hw, 0, hw, 0.42);
  p.item(0, 1.0, 0.75, { label: 'Turn a gacha', text: rng.pick(['300 yen. The capsule rolls out: a tiny cat in a teacup. The one you wanted was the dog.', 'Clunk-clunk. A miniature bowl of ramen with a magnet on the back.']), r: 1.0 });
  p.end();
}
// a bin of records (or CDs) on legs, flipped toward +z
export function recordBin(ib, x, z, a, w = 1.2, kind = 'lp') {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, hw = w / 2, s = kind === 'cd' ? 0.14 : 0.32, d = s + 0.1;
  bx(ib, L.WOOD, '#5a4030', -hw, 0, 0, hw, 0.75, d, { sides: 15, top: false });
  for (let xx = -hw + 0.04; xx < hw - 0.04; xx += 0.018) {
    ib.m(L.PAINT).hex(rng.pick(['#1a1a1a', '#e8e4dc', '#c83028', '#2a4a8a', '#e8c040', '#5a8a5a', '#8a5ab8', '#f08a1f', '#3a3a3a']));
    const tilt = rng.range(-0.02, 0.04);
    mb.box(xx, 0.62, 0.05 + tilt, xx + 0.012, 0.62 + s, 0.05 + s * 0.92 + tilt);
  }
  p.solid(-hw, 0, 0, hw, 0.95, d); p.take(-hw, 0, hw, d);
  p.item(0, 1.0, d + 0.4, { label: kind === 'cd' ? 'Flip through the CDs' : 'Dig through the records', text: rng.pick(kind === 'cd' ? ['Japanese pressings with obi strips, bonus tracks, 500 yen each.', 'An idol single, a shoegaze album, three copies of the same soundtrack.'] : ['City pop, jazz-funk, a sealed reissue. You find one you have been looking for, then see the price.', 'Hand-written dividers: "Ambient", "J-Rock", "??". The "??" section is the best one.', 'A rare pressing in a plastic sleeve. The price tag has three zeros too many.']), r: Math.max(1.0, hw) });
  p.end();
}

// ---------------------------------------------------------------- food
// teppan / yakiniku table: a table with a round grill in the middle and an extractor hood over it,
// benches or chairs on two sides (sitters facing the grill)
export function grillTable(ib, x, z, a, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, r = ib.r, H = r.y1 - r.y0, rng = ib.rng;
  const h = table(ib, x, z, o.w ?? 0.9, 0.75, { col: o.top || '#3a2a20', top: L.WOOD, h: 0.7 });
  ib.at(x, z, a);
  ib.m(L.METAL).hex('#3a3a3a'); mb.cyl(0, h, 0, 0.2, 0.2, 0.02, 14, 1);
  ib.m(L.WHITE, 1.1, F_ALWAYS).hex('#ff6a2a'); mb.cyl(0, h + 0.005, 0, 0.17, 0.17, 0.018, 14, 2);
  ib.m(L.METAL).hex('#8a8a88'); for (let k = -3; k <= 3; k++) mb.box(k * 0.045 - 0.004, h + 0.024, -0.17, k * 0.045 + 0.004, h + 0.03, 0.17);
  for (let k = 0; k < 4; k++) { ib.m(L.PAINT).hex(rng.pick(['#8a3a2a', '#a84a3a', '#c86a4a'])); mb.box(rng.range(-0.12, 0.08), h + 0.03, rng.range(-0.12, 0.08), rng.range(0.1, 0.14), h + 0.04, rng.range(0.1, 0.14)); }
  // the duct
  ib.m(L.METAL, 0, F_GLASS).hex('#b8b8b8'); mb.cyl(0, H - 1.0, 0, 0.18, 0.08, 0.3, 12, 1); mb.cyl(0, H - 0.7, 0, 0.07, 0.07, 0.7, 10, 0);
  p.emitter('fryer', 0, h + 0.1, 0);
  p.item(0, h + 0.1, 0.6, { label: 'Grill', text: o.text || 'Short rib, tongue with lemon, a plate of cabbage. The fat spits and flares.', r: 1.1, buy: 'food' });
  p.end();
  for (const s of [-1, 1]) {
    const q = ib.at(p.lx(0, s * 0.75), p.lz(0, s * 0.75), a + (s > 0 ? PI : 0));
    const w = o.w ?? 0.9;
    bx(ib, L.PAINT, o.seat || '#5a2a2a', -w / 2, 0.08, -0.22, w / 2, 0.45, 0.22, { sides: 15 });
    bx(ib, L.PAINT, o.seat || '#5a2a2a', -w / 2, 0.45, -0.28, w / 2, 0.95, -0.18, { sides: 15 });
    q.seat(-w / 4, 0, 0.45, PI, { out: 0.55 }); q.seat(w / 4, 0, 0.45, PI, { out: 0.55 });
    q.solid(-w / 2, 0, -0.28, w / 2, 0.6, 0.22); q.take(-w / 2, -0.3, w / 2, 0.22);
    q.end();
  }
}
// a loop of conveyor belt with plates, an island counter inside it (kaiten sushi), stools outside
// along the two long sides. Centre (x, z), long along local x.
export function conveyor(ib, x, z, a, len, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, hl = len / 2, hw = 0.55, h = 0.75;
  bx(ib, L.WOOD, '#c8a878', -hl - 0.35, 0, -hw - 0.35, hl + 0.35, h, hw + 0.35, { sides: 15 });
  bx(ib, L.METAL, '#c8c8c8', -hl - 0.3, h, -hw - 0.3, hl + 0.3, h + 0.03, hw + 0.3, { sides: 15 });
  bx(ib, L.WOOD, '#c8a878', -hl + 0.15, h, -hw + 0.15, hl - 0.15, h + 0.35, hw - 0.15, { sides: 15 });
  bx(ib, L.PAINT, '#e8e4dc', -hl - 0.4, h + 0.03, -hw - 0.4, hl + 0.4, h + 0.06, -hw - 0.3);
  bx(ib, L.PAINT, '#e8e4dc', -hl - 0.4, h + 0.03, hw + 0.3, hl + 0.4, h + 0.06, hw + 0.4);
  const cols = o.plates || ['#f4f4f0', '#c82820', '#1d4fbf', '#e8c020', '#1a1a1a', '#5ab84a'];
  for (let k = 0; k < Math.round(len * 5); k++) {
    const t = rng.next(), side = rng.chance(0.5) ? -1 : 1, xx = -hl + t * len, zz = side * (hw + 0.08);
    ib.m(L.WHITE_GLOSS).hex(rng.pick(cols)); mb.cyl(xx, h + 0.03, zz, 0.09, 0.07, 0.015, 10, 1);
    ib.m(L.PAINT).hex('#f4f2e8'); mb.box(xx - 0.05, h + 0.045, zz - 0.025, xx + 0.05, h + 0.08, zz + 0.025);
    ib.m(L.PAINT).hex(rng.pick(['#f06a4a', '#e8a070', '#c82828', '#f4c840', '#e8e0d8'])); mb.box(xx - 0.055, h + 0.08, zz - 0.027, xx + 0.055, h + 0.095, zz + 0.027);
  }
  ib.m(L.METAL).hex('#c8c8c8'); for (let xx = -hl + 0.4; xx < hl; xx += 1.2) for (const s of [-1, 1]) mb.box(xx - 0.03, h + 0.06, s * (hw + 0.36) - 0.03, xx + 0.03, h + 0.16, s * (hw + 0.36) + 0.03);
  p.solid(-hl - 0.4, 0, -hw - 0.4, hl + 0.4, h + 0.35, hw + 0.4);
  p.take(-hl - 0.4, -hw - 0.4, hl + 0.4, hw + 0.4);
  p.item(0, h + 0.2, hw + 0.9, { label: 'Take a plate', text: rng.pick(['Salmon with onion and mayo, 110 yen. Then tuna. Then a plate you did not mean to take.', 'A tablet takes your order; a little bullet train brings it on a second belt.']), r: Math.max(1.4, hl), buy: 'food' });
  p.end();
  for (const s of [-1, 1]) for (let xx = -hl + 0.2; xx <= hl - 0.1; xx += 0.62) stool(ib, p.lx(xx, s * (hw + 0.75)), p.lz(xx, s * (hw + 0.75)), a + (s > 0 ? PI : 0), 0.62, '#c8c8c8', o.stool || '#c82820');
}
// a vertical rotisserie spit (kebab) on a back counter, its front toward +z
export function kebabSpit(ib, x, z, a) {
  const p = ib.at(x, z, a), mb = ib.mb;
  bx(ib, L.METAL, '#c8c8c8', -0.3, 0.9, 0.05, 0.3, 0.95, 0.5);
  bx(ib, L.METAL, '#8a8a88', -0.32, 0.95, 0.0, 0.32, 1.75, 0.1);
  ib.m(L.WHITE, 1.4, F_ALWAYS).hex('#ff7a3a'); faceZ(mb, -0.28, 1.0, 0.28, 1.7, 0.101, 0, 0, 1, 1);
  ib.m(L.METAL).hex('#c8c8c8'); mb.cyl(0, 0.95, 0.3, 0.015, 0.015, 0.9, 6, 0);
  ib.m(L.PAINT).hex('#a8603a'); mb.cyl(0, 1.0, 0.3, 0.12, 0.16, 0.65, 12, 1);
  p.emitter('fryer', 0, 1.2, 0.3);
  p.light(0, 1.3, 0.5, '#ff9a5a', 0.5, 2);
  p.end();
}
// a tiled dome pizza oven, back at z = 0
export function pizzaOven(ib, x, z, a) {
  const p = ib.at(x, z, a), mb = ib.mb;
  bx(ib, L.BRICK_RED ?? L.PAINT, '#c8a088', -0.8, 0, 0, 0.8, 0.95, 1.4, { sides: 15 });
  ib.m(L.TILE_SMALL).hex('#2a6a4a'); mb.blob(0, 0.95, 0.7, 0.78, 0.72, 0.7, 14, 8, 0, 3);
  ib.m(L.PAINT).hex('#1a1210'); mb.box(-0.25, 0.95, 1.38, 0.25, 1.25, 1.42);
  ib.m(L.WHITE, 1.6, F_ALWAYS).hex('#ff7a2a'); mb.box(-0.2, 0.97, 1.37, 0.2, 1.18, 1.375);
  ib.m(L.METAL).hex('#8a8a88'); mb.cyl(0.3, 1.5, 0.5, 0.1, 0.1, 1.5, 8, 0);
  p.solid(-0.8, 0, 0, 0.8, 1.6, 1.45); p.take(-0.8, 0, 0.8, 1.45);
  p.emitter('fryer', 0, 1.0, 1.4);
  p.light(0, 1.1, 1.6, '#ff8a3a', 0.8, 3);
  p.item(0, 1.1, 1.8, { label: 'Wood-fired oven', text: 'Four hundred degrees. A margherita blisters in ninety seconds and comes out on a long peel.', r: 1.0, buy: 'food' });
  p.end();
}
// open tiered shelves of bread on trays (bakeries), back at z = 0
export function breadShelf(ib, x, z, a, w = 1.4) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, hw = w / 2;
  ib.m(L.WOOD).hex('#a8845a');
  mb.box(-hw, 0, 0, -hw + 0.04, 1.6, 0.55).box(hw - 0.04, 0, 0, hw, 1.6, 0.55);
  for (let t = 0; t < 4; t++) {
    const y = 0.3 + t * 0.35;
    ib.m(L.WOOD).hex('#a8845a'); mb.box(-hw, y - 0.03, 0, hw, y, 0.55, { sides: 15 });
    ib.m(L.METAL).hex('#c8c8c4'); mb.box(-hw + 0.06, y, 0.06, hw - 0.06, y + 0.015, 0.5);
    for (let xx = -hw + 0.15; xx < hw - 0.1; xx += rng.range(0.14, 0.2)) {
      ib.m(L.PAINT).hex(rng.pick(['#c8843a', '#d89a4a', '#a8682a', '#e8b860', '#8a4a1a', '#f0d090']));
      const kind = rng.int(0, 2);
      if (kind === 0) mb.blob(xx, y + 0.05, 0.28, 0.06, 0.045, 0.06, 7, 4, 0.08, t * 31 + Math.round(xx * 40));
      else if (kind === 1) mb.blob(xx, y + 0.04, 0.28, 0.07, 0.035, 0.04, 7, 4, 0.05, t * 17 + Math.round(xx * 40));
      else mb.cyl(xx, y + 0.015, 0.28, 0.055, 0.05, 0.05, 8, 1);
    }
  }
  p.solid(-hw, 0, 0, hw, 1.6, 0.55); p.take(-hw, 0, hw, 0.55);
  p.item(0, 1.0, 0.9, { label: 'Take a bread', text: rng.pick(['Melon bread with a crackly top, still warm.', 'Curry bread, fried, a little greasy on the paper.', 'A croissant that shatters into flakes on your sleeve.']), r: 1.0, buy: 'food' });
  p.end();
}

// ---------------------------------------------------------------- work rooms
// a car (simple body) centred at (x, z), long along local z; lifted: on a two-post lift
export function car(ib, x, z, a, col = '#c8c8c8', o = {}) {
  const p = ib.at(x, z, a, ib.r.y0 + (o.lift ? 1.3 : 0)), mb = ib.mb;
  const y = 0.3;
  ib.m(L.PAINT, 0, F_GLASS).hex(col);
  mb.rbox(-0.85, y, -2.1, 0.85, y + 0.55, 2.1, 0.12, 2, 0.06, true);
  mb.rbox(-0.75, y + 0.55, -1.0, 0.75, y + 1.05, 0.9, 0.12, 2, 0.06, true);
  ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#2a3038');
  mb.quad(-0.72, y + 0.6, 0.95, 0.72, y + 0.6, 0.95, 0.65, y + 1.0, 0.6, -0.65, y + 1.0, 0.6);
  mb.quad(0.72, y + 0.6, -1.05, -0.72, y + 0.6, -1.05, -0.65, y + 1.0, -0.8, 0.65, y + 1.0, -0.8);
  for (const s of [-1, 1]) { ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#2a3038'); mb.quad(s * 0.76, y + 0.62, s > 0 ? -0.9 : 0.8, s * 0.76, y + 0.62, s > 0 ? 0.8 : -0.9, s * 0.72, y + 0.98, s > 0 ? 0.55 : -0.7, s * 0.72, y + 0.98, s > 0 ? -0.7 : 0.55); }
  if (!o.noWheels) { ib.m(L.PAINT).hex('#1a1a1a'); for (const [wx, wz] of [[-0.78, -1.35], [0.78, -1.35], [-0.78, 1.35], [0.78, 1.35]]) mb.xcyl(wx - 0.1, wx + 0.1, 0.3, wz, 0.3, 14, true); }
  glow(ib, '#f4f4f0', 0.3, -0.7, y + 0.3, 2.08, -0.45, y + 0.42, 2.12); glow(ib, '#f4f4f0', 0.3, 0.45, y + 0.3, 2.08, 0.7, y + 0.42, 2.12);
  glow(ib, '#c82020', 0.3, -0.75, y + 0.35, -2.12, -0.5, y + 0.45, -2.08); glow(ib, '#c82020', 0.3, 0.5, y + 0.35, -2.12, 0.75, y + 0.45, -2.08);
  p.solid(-0.85, o.lift ? 0.2 : 0, -2.1, 0.85, y + 1.05, 2.1);
  p.end();
  if (o.lift) {
    const q = ib.at(x, z, a);
    ib.m(L.PAINT).hex('#2a5ab8'); for (const s of [-1, 1]) { mb.box(s * 1.35 - 0.12, 0, -0.15, s * 1.35 + 0.12, 3.0, 0.15, { sides: 15 }); mb.box(s * 1.35 - (s > 0 ? 0.5 : -0.12), 1.4, -0.6, s * 1.35 + (s > 0 ? -0.12 : 0.5), 1.5, 0.6); }
    q.solid(-1.5, 0, -0.18, -1.2, 3.0, 0.18); q.solid(1.2, 0, -0.18, 1.5, 3.0, 0.18);
    q.take(-1.6, -2.3, 1.6, 2.3);
    q.end();
  } else ib.take(...rectOf(x, z, a, 1.0, 2.3));
  if (o.text !== false) ib.item(x, ib.r.y0 + 1.0, z, { label: 'The car', text: o.text || ib.rng.pick(['A kei car with its bonnet up. The battery is on the floor beside it.', 'A sedan in for a shaken inspection. Its tyres sit stacked by the wall.']), r: 2.4 });
}
function rectOf(x, z, a, hx, hz) { const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); const ex = hx * c + hz * s, ez = hx * s + hz * c; return [x - ex, z - ez, x + ex, z + ez]; }
// pallet racking along a wall, back at z = 0, with pallets of boxes
export function palletRack(ib, x, z, a, w, h, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, hw = w / 2, d = 1.1;
  const nb = Math.max(1, Math.round(w / 2.7)), bw = w / nb, lv = Math.max(1, Math.floor((h - 0.2) / 1.5));
  ib.m(L.PAINT).hex(o.upright || '#2a5ab8');
  for (let k = 0; k <= nb; k++) { const xx = -hw + k * bw; mb.box(xx - 0.04, 0, 0.02, xx + 0.04, h, 0.1, { sides: 15 }); mb.box(xx - 0.04, 0, d - 0.1, xx + 0.04, h, d - 0.02, { sides: 15 }); }
  for (let l = 1; l <= lv; l++) { const y = l * 1.5 - 0.1; ib.m(L.PAINT).hex(o.beam || '#f08a1f'); mb.box(-hw, y - 0.1, 0, hw, y, 0.1, { sides: 15 }); mb.box(-hw, y - 0.1, d - 0.1, hw, y, d, { sides: 15 }); }
  for (let l = 0; l <= lv; l++) for (let k = 0; k < nb; k++) {
    if (rng.chance(0.2)) continue;
    const y = l === 0 ? 0 : l * 1.5 - 0.1, cx = -hw + bw * (k + 0.5);
    for (const s of [-1, 1]) {
      const px = cx + s * bw / 4;
      bx(ib, L.WOOD, '#b8946a', px - 0.55, y, 0.05, px + 0.55, y + 0.14, d - 0.05);
      const bh = rng.range(0.5, 1.2);
      bx(ib, L.PAINT, rng.pick(['#c8a878', '#b8946a', '#d8c098', '#e8e4dc']), px - 0.52, y + 0.14, 0.08, px + 0.52, y + 0.14 + bh, d - 0.08, { sides: 15 });
      if (rng.chance(0.5)) { ib.gl.mat(0).hex('#f4f8f8').alpha(0.3); faceZ(ib.gl, px - 0.53, y + 0.14, px + 0.53, y + 0.14 + bh, d - 0.07, 0, 0, 1, 1); }
    }
  }
  p.solid(-hw, 0, 0, hw, h, d); p.take(-hw, 0, hw, d);
  p.end();
}
// a machine tool (lathe or milling machine), its operator side at +z
export function machineTool(ib, x, z, a, kind = 'lathe') {
  const p = ib.at(x, z, a), mb = ib.mb, col = ib.rng.pick(['#4a7a6a', '#5a6a7a', '#8a8a7a', '#6a8a5a']);
  if (kind === 'lathe') {
    bx(ib, L.PAINT, col, -0.9, 0, 0.1, 0.9, 0.85, 0.6, { sides: 15 });
    bx(ib, L.PAINT, col, -0.9, 0.85, 0.15, -0.45, 1.35, 0.55, { sides: 15 });
    bx(ib, L.METAL, '#8a8a88', -0.45, 0.95, 0.3, 0.75, 1.0, 0.4);
    ib.m(L.METAL).hex('#6a6a68'); mb.cyl(-0.45, 1.1, 0.35, 0.12, 0.12, 0.08, 12, 3);
    bx(ib, L.PAINT, col, 0.55, 0.85, 0.2, 0.75, 1.15, 0.5, { sides: 15 });
    p.solid(-0.9, 0, 0.1, 0.9, 1.35, 0.6);
  } else {
    bx(ib, L.PAINT, col, -0.45, 0, 0.0, 0.45, 1.0, 0.7, { sides: 15 });
    bx(ib, L.PAINT, col, -0.3, 1.0, 0.0, 0.3, 2.1, 0.35, { sides: 15 });
    bx(ib, L.PAINT, col, -0.25, 1.5, 0.35, 0.25, 1.9, 0.75, { sides: 15 });
    bx(ib, L.METAL, '#8a8a88', -0.6, 1.0, 0.45, 0.6, 1.08, 0.85);
    ib.m(L.METAL).hex('#c8c8c8'); mb.cyl(0, 1.3, 0.6, 0.03, 0.03, 0.2, 8, 1);
    p.solid(-0.6, 0, 0, 0.6, 2.1, 0.85);
  }
  p.take(-0.95, 0, 0.95, 1.5);
  p.emitter('aircon', 0, 1.0, 0.6);
  p.item(0, 1.1, 1.1, { label: kind === 'lathe' ? 'Lathe' : 'Milling machine', text: kind === 'lathe' ? 'A half-turned brass part still in the chuck. Curls of swarf in the tray.' : 'A steel block clamped in the vice, a fly-cutter over it, coolant dripping.', r: 1.1 });
  p.end();
}
// a workbench against z = 0 with a pegboard of tools above
export function workbench(ib, x, z, a, w = 1.8, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, hw = w / 2;
  bx(ib, L.WOOD, '#8a6a4a', -hw, 0.86, 0, hw, 0.92, 0.7, { sides: 15, bottom: true });
  ib.m(L.METAL).hex('#3a3a3c'); for (const s of [-1, 1]) mb.box(s * (hw - 0.05) - 0.03, 0, 0.05, s * (hw - 0.05) + 0.03, 0.86, 0.65);
  mb.box(-hw + 0.05, 0.15, 0.05, hw - 0.05, 0.18, 0.65);
  bx(ib, L.WOOD, '#c8a878', -hw, 1.0, 0, hw, 1.9, 0.02);
  ib.m(L.PAINT).hex('#3a3a3a'); for (let yy = 1.05; yy < 1.88; yy += 0.06) for (let xx = -hw + 0.05; xx < hw; xx += 0.06) mb.box(xx, yy, 0.02, xx + 0.008, yy + 0.008, 0.022);
  for (let k = 0; k < 12; k++) { const xx = rng.range(-hw + 0.1, hw - 0.1), yy = rng.range(1.15, 1.75); bx(ib, L.METAL, rng.pick(['#c82820', '#2a2a2a', '#c8c8c8', '#e8c020', '#2a5ab8']), xx - 0.012, yy - rng.range(0.08, 0.2), 0.02, xx + 0.012, yy, 0.05); }
  for (let k = 0; k < 4; k++) { const xx = rng.range(-hw + 0.2, hw - 0.5), zz = rng.range(0.1, 0.45); bx(ib, L.METAL, rng.pick(['#c82820', '#3a3a3a', '#c8c8c8']), xx, 0.92, zz, xx + rng.range(0.08, 0.25), 0.92 + rng.range(0.02, 0.06), zz + rng.range(0.03, 0.1)); }
  if (o.vice !== false) { bx(ib, L.PAINT, '#2a4a8a', hw - 0.35, 0.92, 0.45, hw - 0.1, 1.05, 0.7); }
  p.solid(-hw, 0, 0, hw, 0.92, 0.7); p.take(-hw, 0, hw, 0.7);
  if (o.text !== false) p.item(0, 1.0, 1.0, { label: o.label || 'Workbench', text: o.text || rng.pick(['Screwdrivers in order of size, a coffee can of bolts, a radio missing its knob.', 'A half-repaired part on a rag, numbered bags of screws beside it.']), r: 1.1 });
  p.end();
}
// a row of bicycles in a rack (bike shops, garages), along x, wheels toward +z
export function bikeRow(ib, x, z, a, w) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, n = Math.max(1, Math.floor(w / 0.45));
  for (let k = 0; k < n; k++) {
    const xx = -w / 2 + 0.225 + k * 0.45, col = rng.pick(['#e8e4dc', '#c82820', '#2a4a8a', '#1a1a1a', '#e8c020', '#5a8a5a', '#d8a0b8']);
    // (round tubes, tyres with a rim and spokes, a crank with pedals; the frame leans on nothing: a rack holds it)
    const R = 0.33, zb = 0.3, zf = 1.32, zc = 0.74, yb = 0.29, zs = 0.6, zh = 1.13;
    for (const wz of [zb, zf]) {
      const q = ib.at(p.lx(xx, wz), p.lz(xx, wz), a + PI / 2);
      ib.m(L.PAINT).hex('#1a1a1a'); mb.torus(0, R, 0, R - 0.018, 0.018, 22, 6, { up: true }); ib.m(L.METAL).hex('#c4c4c8'); mb.torus(0, R, 0, R - 0.042, 0.009, 22, 4, { up: true }); mb.rod(0, R, -0.045, 0, R, 0.045, 0.02, 0.02, 7);
      for (let t = 0; t < 10; t++) { const g = t / 10 * PI * 2; mb.rod(0, R, t % 2 ? 0.02 : -0.02, Math.cos(g) * (R - 0.045), R + Math.sin(g) * (R - 0.045), 0, 0.0018, 0.0018, 3, false); }
      q.end();
    }
    ib.at(x, z, a); ib.m(L.PAINT).hex(col);
    const tube = (y0, z0, y1, z1, r = 0.015) => mb.rod(xx, y0, z0, xx, y1, z1, r, r, 7);
    tube(yb, zc, 0.8, zs); tube(yb, zc, 0.72, zh, 0.018); tube(0.76, zs + 0.012, 0.8, zh - 0.02); tube(0.66, zh + 0.015, 0.92, zh - 0.05, 0.02);
    for (const e of [-0.05, 0.05]) { mb.rod(xx + e, R, zb, xx + e * 0.4, yb, zc, 0.008, 0.008, 5); mb.rod(xx + e, R, zb, xx + e * 0.3, 0.76, zs + 0.01, 0.007, 0.007, 5); mb.rod(xx + e, R, zf, xx + e * 0.8, 0.67, zh + 0.05, 0.011, 0.011, 6); } mb.rod(xx - 0.045, 0.67, zh + 0.05, xx + 0.045, 0.67, zh + 0.05, 0.014, 0.014, 6);
    ib.m(L.METAL).hex('#c8c8c8'); mb.rod(xx, 0.78, zs, xx, 0.9, zs - 0.03, 0.012, 0.012, 6); mb.rod(xx, 0.9, zh - 0.045, xx, 0.99, zh - 0.02, 0.012, 0.012, 6); mb.rod(xx - 0.24, 0.99, zh - 0.02, xx + 0.24, 0.99, zh - 0.02, 0.011, 0.011, 7); mb.rod(xx - 0.075, yb, zc, xx + 0.075, yb, zc, 0.012, 0.012, 6);
    for (const e of [-1, 1]) { mb.rod(xx + e * 0.07, yb, zc, xx + e * 0.075, yb - 0.11 * e, zc + 0.12 * e, 0.008, 0.008, 5); }
    ib.m(L.PAINT).hex('#1c1c1e'); mb.pad(xx - 0.055, 0.9, zs - 0.15, xx + 0.055, 0.945, zs + 0.11, 0.05, { k: 1 }); for (const e of [-1, 1]) { mb.rod(xx + e * 0.14, 0.99, zh - 0.02, xx + e * 0.25, 0.99, zh - 0.02, 0.016, 0.016, 7); mb.softBox(xx + e * 0.115 - 0.04, yb - 0.11 * e - 0.01, zc + 0.12 * e - 0.035, xx + e * 0.115 + 0.04, yb - 0.11 * e + 0.01, zc + 0.12 * e + 0.035, 0.004, 63, 1, 1); }
    ib.m(L.METAL).hex('#8a8a90'); for (const e of [-0.04, 0.04]) mb.rod(xx + e, 0, 0.08, xx + e, 0.36, 0.08, 0.009, 0.009, 5); mb.rod(xx - 0.05, 0.012, 0.08, xx - 0.05, 0.012, 0.6, 0.01, 0.01, 5); mb.rod(xx + 0.05, 0.012, 0.08, xx + 0.05, 0.012, 0.6, 0.01, 0.01, 5);
    if (rng.chance(0.6)) { ib.m(L.METAL).hex('#b8b8b8'); mb.softBox(xx - 0.15, 0.7, 1.27, xx + 0.15, 0.93, 1.52, 0.02, 31, 1, 1); }
  }
  p.solid(-w / 2, 0, 0, w / 2, 1.05, 1.6); p.take(-w / 2, 0, w / 2, 1.6);
  p.item(0, 0.9, 1.9, { label: 'Bicycles', text: rng.pick(['Mamachari with baskets and child seats, 19,800 yen and up. A used one has a hand-written tag: "brakes new".', 'Fixed-gear bikes in bright colours, a road bike hanging from the ceiling.']), r: Math.max(1.2, w / 2) });
  p.end();
}

// ---------------------------------------------------------------- rooms in rooms
// cubicle booth along a wall: side partitions, a desk with a PC or a screen, a recliner or a
// flat mat. Back at z = 0, opening toward +z. kind: 'pc' | 'flat' | 'karaoke'
export function booth(ib, x, z, a, w, d, kind = 'pc', o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, hw = w / 2, h = o.h ?? 1.5;
  const pc = o.part || '#8a9098';
  bx(ib, L.PAINT, pc, -hw, 0, 0, -hw + 0.04, h, d, { sides: 15 });
  bx(ib, L.PAINT, pc, hw - 0.04, 0, 0, hw, h, d, { sides: 15 });
  if (kind === 'flat') {
    bx(ib, L.PAINT, o.mat || '#3a4a5a', -hw + 0.04, 0, 0.0, hw - 0.04, 0.12, d - 0.05, { sides: 15 });
    p.seat(0, d * 0.6, 0.12, PI, { out: 0.6, fwd: 0, label: 'Lie down in the booth' });
  } else {
    bx(ib, L.PAINT, '#3a3a3c', -hw + 0.04, 0.7, 0.0, hw - 0.04, 0.74, 0.5, { sides: 15, bottom: true });
    bx(ib, L.PAINT, '#1a1a1c', -0.25, 0.82, 0.05, 0.25, 1.12, 0.08, { sides: 15 });
    ib.m(L.WHITE, 1.0, F_ALWAYS).hex(o.screen || rng.pick(['#4a8ad8', '#e8eef4', '#2a3a5a', '#5ab84a'])); faceZ(mb, -0.23, 0.84, 0.23, 1.1, 0.081, 0, 0, 1, 1);
    bx(ib, L.PAINT, '#2a2a2c', -0.04, 0.74, 0.05, 0.04, 0.82, 0.08);
    bx(ib, L.PAINT, '#2a2a2c', -0.2, 0.74, 0.25, 0.2, 0.755, 0.4);
    // recliner
    const rc = o.chair || '#2a2a3a';
    bx(ib, L.PAINT, rc, -0.3, 0.1, 0.75, 0.3, 0.45, 1.25, { sides: 15 });
    bx(ib, L.PAINT, rc, -0.3, 0.45, 1.15, 0.3, 1.05, 1.35, { sides: 15 });
    p.seat(0, 1.0, 0.45, PI, { out: 0.55, label: 'Sit in the booth' });
    p.solid(-hw + 0.04, 0, 0, hw - 0.04, 0.74, 0.5);
    p.solid(-0.3, 0, 0.75, 0.3, 0.6, 1.35);
  }
  p.solid(-hw, 0, 0, -hw + 0.04, h, d); p.solid(hw - 0.04, 0, 0, hw, h, d);
  p.take(-hw, 0, hw, d);
  if (o.light !== false) { glow(ib, '#fff4e0', 1.4, -0.1, h - 0.05, 0.05, 0.1, h - 0.02, 0.15); }
  p.end();
}
// a capsule pod pair (lower and upper) against z = 0, open toward +z
export function capsules(ib, x, z, a, n = 2) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, w = 1.1, d = 2.0, h = 1.05, hw = n * w / 2;
  for (let k = 0; k < n; k++) for (let j = 0; j < 2; j++) {
    const cx = -hw + w * (k + 0.5), y0 = 0.15 + j * (h + 0.1);
    ib.m(L.WHITE_GLOSS).hex('#f4f4f2');
    mb.box(cx - w / 2, y0 - 0.05, 0, cx + w / 2, y0, d, { sides: 15 });
    mb.box(cx - w / 2, y0 + h, 0, cx + w / 2, y0 + h + 0.05, d, { sides: 15 });
    mb.box(cx - w / 2, y0, 0, cx - w / 2 + 0.04, y0 + h, d, { sides: 15 }); mb.box(cx + w / 2 - 0.04, y0, 0, cx + w / 2, y0 + h, d, { sides: 15 });
    bx(ib, L.PAINT, '#e8e4dc', cx - w / 2 + 0.04, y0, 0.05, cx + w / 2 - 0.04, y0 + 0.1, d - 0.05);
    bx(ib, L.PAINT, '#c8d0d8', cx - 0.3, y0 + 0.1, 0.1, cx + 0.3, y0 + 0.2, 0.45);
    // the blind, half down, and a reading light
    bx(ib, L.PAINT, rng.pick(['#f08a1f', '#3a5a8a', '#2a2a2a']), cx - w / 2 + 0.05, y0 + h * rng.range(0.25, 1.0), d - 0.03, cx + w / 2 - 0.05, y0 + h, d - 0.01, { sides: 15 });
    glow(ib, '#fff0d0', rng.chance(0.5) ? 1.4 : 0.3, cx - 0.15, y0 + h - 0.03, 0.2, cx + 0.15, y0 + h, 0.3);
    if (j === 1) { ib.m(L.METAL).hex('#c8c8c4'); for (let s = 0; s < 4; s++) mb.box(cx + w / 2 - 0.12, 0.2 + s * 0.28, d - 0.02, cx + w / 2 - 0.08, 0.23 + s * 0.28, d + 0.06); }
    // the number plate
    bx(ib, L.PAINT, '#1a1a1a', cx - 0.08, y0 + h + 0.0, d, cx + 0.08, y0 + h + 0.05, d + 0.005);
  }
  p.seat(-hw + w / 2, d - 0.3, 0.25, 0, { out: 0.6, label: 'Sit on the capsule edge' });
  p.solid(-hw, 0, 0, hw, 0.25, d); p.solid(-hw, 1.2, 0, hw, 2.5, d);
  p.take(-hw, 0, hw, d);
  p.item(0, 1.4, d + 0.4, { label: 'Capsules', text: rng.pick(['Each pod has a light, a fan, a little TV and a curtain. Somebody is snoring two pods along.', 'A paper sign: "Please keep phones on silent. No food in the capsules."']), r: hw + 0.2 });
  p.end();
}
// coin lockers: a wall of small numbered doors, back at z = 0
export function lockers(ib, x, z, a, w, h = 1.85, col = '#c8ccd0') {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, hw = w / 2, d = 0.45;
  bx(ib, L.METAL, col, -hw, 0, 0, hw, h, d, { sides: 15 });
  const cols = Math.max(1, Math.round(w / 0.33)), rows = Math.max(2, Math.round(h / 0.45)), cw = w / cols, rh = h / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x0 = -hw + i * cw + 0.01, y0 = j * rh + 0.01;
    ib.m(L.METAL).hex(col); mb.box(x0, y0, d, x0 + cw - 0.02, y0 + rh - 0.02, d + 0.008);
    bx(ib, L.PAINT, rng.chance(0.3) ? '#c82820' : '#2a2a2a', x0 + cw - 0.09, y0 + rh * 0.5, d + 0.008, x0 + cw - 0.05, y0 + rh * 0.5 + 0.06, d + 0.02);
    bx(ib, L.PAINT, '#f4f2ec', x0 + 0.03, y0 + rh - 0.08, d + 0.008, x0 + 0.1, y0 + rh - 0.04, d + 0.01);
  }
  p.solid(-hw, 0, 0, hw, h, d); p.take(-hw, 0, hw, d);
  p.item(0, 1.2, d + 0.4, { label: 'Lockers', text: 'Coin lockers with tiny keys on rubber bands. Most are taken.', r: Math.max(1.0, hw) });
  p.end();
}
// a flag on a pole in a weighted base
export function flag(ib, x, z, a, cols = ['#1d4fbf', '#f4f4f0', '#c82820']) {
  const p = ib.at(x, z, a), mb = ib.mb;
  ib.m(L.METAL).hex('#c8a050'); mb.cyl(0, 0, 0, 0.18, 0.18, 0.06, 10, 1); mb.cyl(0, 0.06, 0, 0.018, 0.018, 2.3, 6, 0); mb.blob(0, 2.38, 0, 0.04, 0.04, 0.04, 6, 4, 0, 1);
  for (let k = 0; k < cols.length; k++) { ib.m(L.PAINT).hex(cols[k]); mb.box(0.02, 1.55 + (0.7 / cols.length) * (cols.length - 1 - k), -0.01, 0.62, 1.55 + (0.7 / cols.length) * (cols.length - k), 0.01, { sides: 15 }); }
  ib.m(L.PAINT).hex(cols[cols.length - 1]); for (let s = 0; s < 6; s++) mb.box(0.03, 1.5 - s * 0.12, -0.012, 0.6 - s * 0.05, 1.55 - s * 0.12, 0.012, { sides: 15 });
  p.solid(-0.18, 0, -0.18, 0.18, 2.3, 0.18); p.take(-0.25, -0.25, 0.65, 0.25);
  p.end();
}
// rows of fixed seats (lecture hall / cinema), seats facing -z (toward the back wall),
// x0..x1, from z0 (front-most row) toward +z, n rows `pitch` apart
export function seatRows(ib, x0, x1, z0, n, pitch, o = {}) {
  const mb = ib.mb, col = o.col || '#8a1a2a', w = o.w ?? 0.55;
  for (let j = 0; j < n; j++) {
    const z = z0 + j * pitch;
    const nseat = Math.floor((x1 - x0) / w);
    ib.home();
    if (o.desk) { ib.m(L.WOOD).hex(o.desk); mb.box(x0, ib.r.y0 + 0.7, z - 0.45, x0 + nseat * w, ib.r.y0 + 0.74, z - 0.15, { sides: 15, bottom: true }); ib.m(L.METAL).hex('#3a3a3c'); mb.box(x0, ib.r.y0, z - 0.17, x0 + nseat * w, ib.r.y0 + 0.7, z - 0.15); ib.solid(x0, ib.r.y0, z - 0.45, x0 + nseat * w, ib.r.y0 + 0.74, z - 0.15); }
    for (let k = 0; k < nseat; k++) {
      const x = x0 + w * (k + 0.5), p = ib.at(x, z, PI);
      bx(ib, L.PAINT, col, -w / 2 + 0.03, 0.4, -0.25, w / 2 - 0.03, 0.48, 0.2, { sides: 15 });
      // (turned round: the back is at local -z, behind the sitter who faces the screen at -z)
      bx(ib, L.PAINT, col, -w / 2 + 0.03, 0.48, -0.28, w / 2 - 0.03, o.desk ? 0.9 : 1.05, -0.18, { sides: 15 });
      ib.m(L.METAL).hex('#2a2a2a'); mb.box(-w / 2, 0, -0.28, -w / 2 + 0.03, 0.65, 0.2);
      // stand up into the gap behind the row (desks) or in front of it (cinema)
      p.seat(0, 0.02, 0.48, 0, { out: o.desk ? -0.68 : 0.62 });
      p.end();
    }
    ib.solid(x0, ib.r.y0, z - 0.15, x0 + nseat * w, ib.r.y0 + 0.6, z + 0.3);
    ib.take(x0, z - (o.desk ? 0.45 : 0.25), x0 + nseat * w, z + 0.3);
  }
}
