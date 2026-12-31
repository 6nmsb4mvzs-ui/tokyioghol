// Rooftops: a planned kit of large items visible from afar (stair huts, water tanks),
// rounded parapets, and the near-detail clutter of a Tokyo roof.
import { put } from './flora/plant.js';
import { RNG, clamp } from '../core/rng.js';
import { L } from '../gfx/textures.js';
import { F_ALWAYS, F_GLASS, F_SWAY, rrOutline, rrOffset } from '../gfx/builder.js';
import { lin } from './kit.js';
import { openAir } from './near.js';
import { roofPlate } from './section.js';

const PI = Math.PI;
const NO_KIT = { house: 1, machiya: 1, warehouse: 1, garden: 1, shrine: 1, parking: 1, izakaya: 1, tower: 1 };
const RED = lin('#ff2a1a');
const HUT_LIGHT = lin('#fff0d0');

function topShell(b) {
  let s = null;
  for (const t of b.shells) if (!t.pitched && !t.role && !(t.sec && t.sec[t.sec.length - 1].dy) && (!s || t.y1 > s.y1)) s = t;
  return s && b.form ? roofPlate(s) : s;
}

// Layout time: choose a stair hut and a water tank for the main roof (also colliders).
export function planRoofKit(b) {
  if (NO_KIT[b.type] || !b.shells.length || b.roofLift || b.form && b.crownShell) return;
  const s = topShell(b);
  if (!s || s.y1 < 7.5) return;
  const rng = new RNG(b.seed ^ 0x2f17);
  const rmax = s.rc ? Math.max(s.rc[0], s.rc[1], s.rc[2], s.rc[3]) : 0;
  const m = 0.8 + Math.min(rmax, 4) * 0.6;
  const w = s.x1 - s.x0, d = s.z1 - s.z0;
  const items = [];
  const fits = (x0, z0, x1, z1) => x0 >= s.x0 + 0.5 && z0 >= s.z0 + 0.5 && x1 <= s.x1 - 0.5 && z1 <= s.z1 - 0.5
    && !items.some((it) => x0 < it.x1 + 0.7 && x1 > it.x0 - 0.7 && z0 < it.z1 + 0.7 && z1 > it.z0 - 0.7);
  if (b.type !== 'tower' && w > 6.5 && d > 6.5 && rng.chance(0.85)) {
    const hw = rng.range(2.4, Math.min(4, w * 0.35)), hd = rng.range(2.4, Math.min(3.6, d * 0.35)), h = rng.range(2.5, 3.0);
    for (let t = 0; t < 8; t++) {
      const x0 = rng.chance(0.5) ? s.x0 + m : s.x1 - m - hw;
      const z0 = rng.chance(0.5) ? s.z0 + m : s.z1 - m - hd;
      if (fits(x0, z0, x0 + hw, z0 + hd)) { items.push({ kind: 'hut', x0, z0, x1: x0 + hw, z1: z0 + hd, h, door: rng.int(0, 3), tint: rng.pick(['#d0ccc4', '#c8c8c4', '#d8d0c4', '#bfc4c8']) }); break; }
    }
  }
  if (w > 5 && d > 5 && rng.chance(b.type === 'tower' || b.type === 'office' ? 0.3 : 0.65)) {
    const round = rng.chance(0.5);
    const rr = rng.range(0.7, 1.05), tw = rng.range(1.8, 2.8), td = rng.range(1.4, 2.0);
    const sw = round ? rr * 2 : tw, sd = round ? rr * 2 : td;
    for (let t = 0; t < 10; t++) {
      const x0 = rng.range(s.x0 + m, s.x1 - m - sw), z0 = rng.range(s.z0 + m, s.z1 - m - sd);
      if (fits(x0, z0, x0 + sw, z0 + sd)) {
        items.push({ kind: round ? 'tank' : 'ftank', x0, z0, x1: x0 + sw, z1: z0 + sd, h: round ? rng.range(1.3, 1.9) : rng.range(1.2, 1.6), leg: rng.range(0.9, 1.5), tint: rng.pick(['#d8dcd8', '#c8d0d8', '#e0d8c8', '#b8c8d0', '#e8e8e4']) });
        break;
      }
    }
  }
  if (!items.length) return;
  b.roofKit = { s, items };
  for (const it of items) b.cols.push({ t: 0, x0: it.x0, y0: s.y1, z0: it.z0, x1: it.x1, y1: s.y1 + (it.kind === 'hut' ? it.h : it.leg + it.h), z1: it.z1, m: 0 });
}

// Far geometry for the kit (simple solids that make a convincing skyline)
export function roofStatic(b, mb, lod = false) {
  const kit = b.roofKit;
  if (!kit) return;
  const y = kit.s.y1;
  for (const it of kit.items) {
    if (lod) {
      // distant copy: one block per item
      mb.reset().mat(it.kind === 'hut' ? L.F_BLANK : L.PAINT).hex(it.tint);
      mb.box(it.x0, y, it.z0, it.x1, y + (it.leg || 0) + it.h, it.z1, { tile: 4, bottom: false });
      continue;
    }
    if (it.kind === 'hut') {
      mb.reset().mat(L.F_BLANK).hex(it.tint).box(it.x0, y, it.z0, it.x1, y + it.h, it.z1, { tile: 4, topLayer: L.ROOF_CONCRETE });
      mb.mat(L.CONCRETE).hex('#bdb8b0').box(it.x0 - 0.08, y + it.h, it.z0 - 0.08, it.x1 + 0.08, y + it.h + 0.12, it.z1 + 0.08, { tile: 4 });
    } else if (it.kind === 'tank') {
      const cx = (it.x0 + it.x1) / 2, cz = (it.z0 + it.z1) / 2, r = (it.x1 - it.x0) / 2;
      mb.reset().mat(L.METAL).hex('#5a6066').box(cx - r * 0.75, y, cz - r * 0.75, cx + r * 0.75, y + it.leg, cz + r * 0.75, { top: false });
      mb.mat(L.PAINT).hex(it.tint).cyl(cx, y + it.leg, cz, r, r, it.h, 10, 1);
      mb.cyl(cx, y + it.leg + it.h, cz, r, r * 0.25, 0.3, 10, 1);
    } else {
      mb.reset().mat(L.METAL).hex('#5a6066').box(it.x0 + 0.17, y, it.z0 + 0.17, it.x1 - 0.17, y + it.leg, it.z1 - 0.17, { top: false });
      mb.mat(L.PANEL_GRID).hex(it.tint).box(it.x0, y + it.leg, it.z0, it.x1, y + it.leg + it.h, it.z1);
    }
  }
  mb.reset();
}

// Rounded parapet with a projecting coping that follows the shell's corners
export function parapetR(ctx, s, h = 1.0, color = '#c8c4bc') {
  const mb = ctx.mb;
  const rc = s.rc || [0, 0, 0, 0], seg = s.seg || 2;
  const t = 0.22, y = s.y1;
  const outer = rrOutline(s.x0, s.z0, s.x1, s.z1, rc, seg);
  const inner = rrOffset(s.x0, s.z0, s.x1, s.z1, rc, seg, -t);
  mb.reset().mat(L.CONCRETE).hex(color);
  mb.outlineWalls(outer, y, y + h - 0.1, 4);
  mb.outlineWalls(inner, y, y + h - 0.1, 4, true);
  mb.hex(shadeHex(color, 1.08)).rrBand(s.x0, s.z0, s.x1, s.z1, rc, seg, y + h - 0.1, y + h, 0.06, 4, t + 0.05);
  // the walkable roof is enclosed by colliders
  ctx.box(s.x0, y, s.z0, s.x1, y + h, s.z0 + t);
  ctx.box(s.x0, y, s.z1 - t, s.x1, y + h, s.z1);
  ctx.box(s.x0, y, s.z0, s.x0 + t, y + h, s.z1);
  ctx.box(s.x1 - t, y, s.z0, s.x1, y + h, s.z1);
  mb.reset();
}

// Tubular safety railing around a roof without a parapet
function roofRailing(ctx, s, inset = 0.25, h = 1.1) {
  const mb = ctx.mb;
  const rc = (s.rc || [0, 0, 0, 0]).map((v) => Math.max(0, v - inset));
  const pts = rrOutline(s.x0 + inset, s.z0 + inset, s.x1 - inset, s.z1 - inset, rc, 2);
  mb.reset().mat(L.METAL).hex('#8a9096');
  const y = s.y1;
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    mb.pipe(a.x, y + h, a.z, b.x, y + h, b.z, 0.03, 5);
    mb.pipe(a.x, y + h * 0.5, a.z, b.x, y + h * 0.5, b.z, 0.02, 4);
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    const k = Math.max(1, Math.round(len / 1.8));
    for (let j = 0; j < k; j++) {
      const t = j / k;
      const px = a.x + (b.x - a.x) * t, pz = a.z + (b.z - a.z) * t;
      mb.pipe(px, y, pz, px, y + h, pz, 0.025, 4);
    }
  }
  ctx.box(s.x0, y, s.z0, s.x1, y + h, s.z0 + inset + 0.05);
  ctx.box(s.x0, y, s.z1 - inset - 0.05, s.x1, y + h, s.z1);
  ctx.box(s.x0, y, s.z0, s.x0 + inset + 0.05, y + h, s.z1);
  ctx.box(s.x1 - inset - 0.05, y, s.z0, s.x1, y + h, s.z1);
  mb.reset();
}

function shadeHex(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0');
  return '#' + c((n >> 16) & 255) + c((n >> 8) & 255) + c(n & 255);
}

// Air-conditioner outdoor unit with a rounded body. Local frame: back at z=0, front faces +z.
// under: give it an underside (units on wall brackets are seen from the street below; units
// standing on a roof are not)
export function acUnit2(mb, x, y, z, yaw, s = 1, col = '#e6e6e0', under = false) {
  mb.at(x, y, z, yaw).mat(L.PAINT).hex(col).rbox(-0.42 * s, 0, 0, 0.42 * s, 0.62 * s, 0.3 * s, 0.035, 2, 0.03, under);
  mb.mat(L.GRATING).hex('#8e908c').zcyl(0.12 * s, 0.31 * s, 0.29 * s, 0.306 * s, 0.21 * s, 12, false);
  mb.at(x, y, z, yaw).mat(L.LOUVER).hex('#d0d0ca').box(-0.38 * s, 0.08 * s, 0.301 * s, -0.16 * s, 0.54 * s, 0.305 * s, { sides: 4, top: false });
  mb.mat(L.METAL).hex('#3c3e40').box(-0.4 * s, -0.04, 0.04, -0.32 * s, 0, 0.26 * s).box(0.32 * s, -0.04, 0.04, 0.4 * s, 0, 0.26 * s);
  mb.reset();
}

// Near detail for a roof. s = roof rect (shell or synthetic), b = building (for its kit)
export function rooftopNear(ctx, b, s, rng, dense = 1) {
  const mb = ctx.mb;
  const w = s.x1 - s.x0, d = s.z1 - s.z0, y = s.y1;
  if (w < 3.5 || d < 3.5) return;
  const kit = b && b.roofKit && b.roofKit.s === s ? b.roofKit : null;
  const taken = kit ? kit.items.map((it) => ({ x0: it.x0, z0: it.z0, x1: it.x1, z1: it.z1 })) : [];
  const rmax = s.rc ? Math.max(s.rc[0], s.rc[1], s.rc[2], s.rc[3]) : 0;
  const m = 0.6 + Math.min(rmax, 4) * 0.5;
  const above = b ? b.shells.filter((t) => t !== s && t.y1 > y + 0.1 && t.y0 < y + 3) : [];
  const place = (sw, sd) => {
    for (let t = 0; t < 8; t++) {
      if (s.x1 - s.x0 - 2 * m < sw || s.z1 - s.z0 - 2 * m < sd) return null;
      const x0 = rng.range(s.x0 + m, s.x1 - m - sw), z0 = rng.range(s.z0 + m, s.z1 - m - sd);
      if (taken.some((r) => x0 < r.x1 + 0.4 && x0 + sw > r.x0 - 0.4 && z0 < r.z1 + 0.4 && z0 + sd > r.z0 - 0.4)) continue;
      // and out of the building's other parts rising above this roof (a tower over its podium)
      if (above.some((t) => x0 < t.x1 + 0.3 && x0 + sw > t.x0 - 0.3 && z0 < t.z1 + 0.3 && z0 + sd > t.z0 - 0.3)) continue;
      const r = { x0, z0, x1: x0 + sw, z1: z0 + sd };
      taken.push(r);
      return r;
    }
    return null;
  };
  // --- kit details
  if (kit) {
    for (const it of kit.items) {
      if (it.kind === 'hut') hutDetail(ctx, it, y, rng);
      else tankDetail(ctx, it, y, rng);
    }
  }
  const resid = b && (b.type === 'apartment' || b.type === 'apaato' || ((b.type === 'pencil') && (b.dt === 'residential' || b.dt === 'mixed' || b.dt === 'oldtown' || b.dt === 'alt' || b.dt === 'shotengai' || b.dt === 'seaside')));
  const n = Math.min(10, Math.floor((w * d) / 26 * dense) + 1);
  for (let i = 0; i < n; i++) {
    const k = rng.next();
    if (k < 0.3) {
      // condenser cluster on a steel base with its pipe duct
      const cnt = rng.int(2, 5);
      const r = place(cnt * 0.95 + 0.2, 1.1);
      if (!r) continue;
      mb.reset().mat(L.METAL).hex('#5a5e62');
      // two rails under the units' feet (feet: local z 0.04..0.27, 4 cm tall under the body)
      mb.box(r.x0, y, r.z0 + 0.35, r.x1, y + 0.08, r.z0 + 0.43).box(r.x0, y, r.z0 + 0.49, r.x1, y + 0.08, r.z0 + 0.57);
      for (let c = 0; c < cnt; c++) acUnit2(mb, r.x0 + 0.55 + c * 0.95, y + 0.12, r.z0 + 0.3, 0, 1.05);
      // duct to the nearest edge, where its run is free
      const toN = r.z0 - s.z0 < s.z1 - r.z1;
      const ez = toN ? s.z0 + 0.4 : s.z1 - 0.4;
      mb.mat(L.PAINT).hex('#d8d2c0');
      const dx = r.x0 + 0.3;
      const da = toN ? ez : r.z1, db = toN ? r.z0 : ez;
      const free = (q) => !(dx + 0.1 > q.x0 - 0.05 && dx - 0.1 < q.x1 + 0.05 && db > q.z0 - 0.05 && da < q.z1 + 0.05);
      if (taken.every((q) => q === r || free(q)) && above.every(free)) mb.rbox(dx - 0.09, y, da, dx + 0.09, y + 0.16, db, 0.03, 1, 0.02, false);
      ctx.box(r.x0, y, r.z0, r.x1, y + 0.8, r.z1);
    } else if (k < 0.42) {
      // exhaust fan with a conical hood
      const r = place(1.1, 1.1);
      if (!r) continue;
      const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
      mb.reset().mat(L.METAL).hex('#9aa0a4').cyl(cx, y, cz, 0.42, 0.42, 0.7, 10, 0);
      mb.hex('#b8bcc0').cyl(cx, y + 0.7, cz, 0.5, 0.12, 0.35, 10, 1);
      mb.hex('#6a6e72').cyl(cx, y + 0.62, cz, 0.44, 0.44, 0.08, 10, 0);
      ctx.box(r.x0, y, r.z0, r.x1, y + 1, r.z1);
    } else if (k < 0.52) {
      // ventilation duct run with an elbow and rain cap
      const len = rng.range(2.5, Math.min(7, w - 2 * m - 0.8));
      const alongX = rng.chance(0.5);
      const r = alongX ? place(len, 0.7) : place(0.7, len);
      if (!r) continue;
      mb.reset().mat(L.METAL).hex('#a8acb0');
      const hgt = rng.range(0.5, 1.0);
      mb.rbox(r.x0, y + hgt - 0.25, r.z0, r.x1, y + hgt + 0.25, r.z1, 0.06, 2, 0.04, true);
      // supports
      const L0 = alongX ? r.x0 : r.z0, L1 = alongX ? r.x1 : r.z1;
      mb.hex('#6a6e72');
      for (let q = L0 + 0.5; q < L1 - 0.3; q += 1.5) {
        if (alongX) mb.box(q - 0.04, y, r.z0 + 0.1, q + 0.04, y + hgt - 0.25, r.z1 - 0.1);
        else mb.box(r.x0 + 0.1, y, q - 0.04, r.x1 - 0.1, y + hgt - 0.25, q + 0.04);
      }
      // riser + cap at the far end
      const ex = alongX ? r.x1 - 0.35 : (r.x0 + r.x1) / 2, ez = alongX ? (r.z0 + r.z1) / 2 : r.z1 - 0.35;
      mb.hex('#a8acb0').cyl(ex, y + hgt, ez, 0.22, 0.22, 0.9, 8, 0);
      mb.hex('#c0c4c8').cyl(ex, y + hgt + 0.9, ez, 0.38, 0.05, 0.25, 8, 1);
      ctx.box(r.x0, y, r.z0, r.x1, y + hgt + 0.25, r.z1);
    } else if (k < 0.6) {
      // electrical cabinet
      const r = place(1.0, 0.6);
      if (!r) continue;
      mb.reset().mat(L.PAINT).hex(rng.pick(['#d8d4c4', '#c8ccc8', '#b8bcb8'])).rbox(r.x0, y, r.z0, r.x1, y + 1.4, r.z1, 0.05, 2, 0.04, false);
      mb.mat(L.METAL).hex('#5a5e62').box(r.x0 + 0.05, y + 1.4, r.z0 - 0.05, r.x1 - 0.05, y + 1.46, r.z1 + 0.05);
      ctx.box(r.x0, y, r.z0, r.x1, y + 1.4, r.z1);
    } else if (k < 0.68) {
      // TV antenna mast with yagi elements
      const r = place(0.4, 0.4);
      if (!r) continue;
      const x = r.x0 + 0.2, z = r.z0 + 0.2, hgt = rng.range(2.5, 5);
      mb.reset().mat(L.METAL).hex('#9aa0a6').pipe(x, y, z, x, y + hgt, z, 0.03, 5);
      const yaw = rng.next() * PI;
      const ca = Math.cos(yaw), sa = Math.sin(yaw);
      for (let e = 0; e < 2; e++) {
        const ey = y + hgt - 0.3 - e * 0.7;
        mb.pipe(x - ca * 0.8, ey, z - sa * 0.8, x + ca * 0.8, ey, z + sa * 0.8, 0.012, 3);
        for (let q = -3; q <= 3; q++) {
          const px = x + ca * q * 0.25, pz = z + sa * q * 0.25;
          const l = 0.35 - Math.abs(q) * 0.03;
          mb.pipe(px + sa * l, ey, pz - ca * l, px - sa * l, ey, pz + ca * l, 0.008, 3);
        }
      }
      // guy wires
      for (const a of [0.3, 2.4, 4.5]) wireLine(mb, x, y + hgt * 0.7, z, x + Math.cos(a) * 1.4, y, z + Math.sin(a) * 1.4);
      ctx.box(x - 0.06, y, z - 0.06, x + 0.06, y + hgt, z + 0.06);
    } else if (k < 0.74) {
      // satellite dish on a bracket
      const r = place(0.8, 0.8);
      if (!r) continue;
      const x = (r.x0 + r.x1) / 2, z = (r.z0 + r.z1) / 2;
      mb.reset().mat(L.PAINT).hex('#e8e8e8').pipe(x, y, z, x, y + 0.9, z, 0.04, 5);
      mb.at(x, y + 0.9, z, rng.next() * 6).cyl(0, -0.02, 0.06, 0.04, 0.45, 0.2, 10, 1);
      mb.reset();
      ctx.box(x - 0.3, y, z - 0.3, x + 0.3, y + 1.15, z + 0.3);
    } else if (k < 0.8 && (resid || rng.chance(0.3))) {
      // solar panel array
      const cols = rng.int(2, 4), rows = rng.int(1, 2);
      const r = place(cols * 1.05, rows * 1.8);
      if (!r) continue;
      for (let rr = 0; rr < rows; rr++) {
        const z0 = r.z0 + rr * 1.8, z1 = z0 + 1.6;
        mb.reset().mat(L.METAL).hex('#8a9096');
        mb.box(r.x0, y, z1 - 0.06, r.x0 + 0.06, y + 0.95, z1).box(r.x1 - 0.06, y, z1 - 0.06, r.x1, y + 0.95, z1);
        mb.box(r.x0, y, z0, r.x0 + 0.06, y + 0.25, z0 + 0.06).box(r.x1 - 0.06, y, z0, r.x1, y + 0.25, z0 + 0.06);
        mb.mat(L.SOLAR, 0, F_GLASS).white().quad(r.x0, y + 0.3, z0, r.x1, y + 0.3, z0, r.x1, y + 1.0, z1, r.x0, y + 1.0, z1, 0, 0, cols, 1.6);
        mb.mat(L.METAL).hex('#4a4e52').quad(r.x1, y + 0.3, z0, r.x0, y + 0.3, z0, r.x0, y + 1.0, z1, r.x1, y + 1.0, z1, 0, 0, 1, 1);
      }
      ctx.box(r.x0, y, r.z0, r.x1, y + 1, r.z1);
    } else if (k < 0.86 && resid) {
      // laundry poles with hanging washing
      const len = rng.range(2.5, 4);
      const r = place(len, 0.6);
      if (!r) continue;
      const zc = (r.z0 + r.z1) / 2;
      mb.reset().mat(L.METAL).hex('#b0b4b8');
      for (const x of [r.x0, r.x1]) { mb.pipe(x, y, zc, x, y + 1.8, zc, 0.03, 4); mb.pipe(x, y + 1.7, zc - 0.3, x, y + 1.7, zc + 0.3, 0.02, 4); ctx.box(x - 0.05, y, zc - 0.05, x + 0.05, y + 1.8, zc + 0.05); }
      for (const dz of [-0.25, 0.25]) mb.pipe(r.x0, y + 1.7, zc + dz, r.x1, y + 1.7, zc + dz, 0.012, 3);
      laundry(mb, r.x0 + 0.2, r.x1 - 0.2, y + 1.69, zc - 0.25, rng);
      laundry(mb, r.x0 + 0.3, r.x1 - 0.3, y + 1.69, zc + 0.25, rng);
    } else if (k < 0.9) {
      // skylight
      const r = place(rng.range(1.2, 2.4), rng.range(1, 1.8));
      if (!r) continue;
      mb.reset().mat(L.CONCRETE).hex('#b8b4ac').box(r.x0, y, r.z0, r.x1, y + 0.3, r.z1, { top: false });
      mb.mat(L.F_GLASS_DARK, 0, F_GLASS).hex('#8aa0b0');
      const xm = (r.x0 + r.x1) / 2;
      mb.quad(r.x0, y + 0.3, r.z1, r.x1, y + 0.3, r.z1, r.x1, y + 0.6, (r.z0 + r.z1) / 2, r.x0, y + 0.6, (r.z0 + r.z1) / 2, 0, 0, 0.3, 0.3);
      mb.quad(r.x1, y + 0.3, r.z0, r.x0, y + 0.3, r.z0, r.x0, y + 0.6, (r.z0 + r.z1) / 2, r.x1, y + 0.6, (r.z0 + r.z1) / 2, 0, 0, 0.3, 0.3);
      void xm;
      ctx.box(r.x0, y, r.z0, r.x1, y + 0.6, r.z1);
    } else if (k < 0.95 && b && (b.type === 'commercial' || b.type === 'office' || b.type === 'dept' || b.type === 'hotel')) {
      // rooftop garden planters
      const r = place(rng.range(2, 4), rng.range(0.9, 1.4));
      if (!r) continue;
      mb.reset().mat(L.WOOD).hex('#8a6a48').rbox(r.x0, y, r.z0, r.x1, y + 0.5, r.z1, 0.06, 2, 0.04, false);
      mb.mat(L.DIRT).hex('#5a4a38').flat(r.x0 + 0.08, r.z0 + 0.08, r.x1 - 0.08, r.z1 - 0.08, y + 0.45, 2);
      const sp = rng.pick([['bush', 'box'], ['azalea', 'azPink'], ['holly', 'laurel'], ['azalea', 'azWhite'], ['grass', 'grass']]);
      for (let x = r.x0 + 0.45; x < r.x1 - 0.3; x += rng.range(0.5, 0.8)) put(ctx, sp[0], x, y + 0.42, (r.z0 + r.z1) / 2, 0.46, rng.range(0.5, 0.8), sp[1], rng);
      ctx.box(r.x0, y, r.z0, r.x1, y + 0.5, r.z1);
    } else {
      // roof drain + small vent pipes
      const r = place(0.3, 0.3);
      if (!r) continue;
      mb.reset().mat(L.METAL).hex('#4a4e52').cyl(r.x0 + 0.15, y, r.z0 + 0.15, 0.08, 0.08, 0.5, 6, 1);
      mb.hex('#6a6e72').cyl(r.x0 + 0.15, y + 0.5, r.z0 + 0.15, 0.12, 0.12, 0.08, 6, 1);
      ctx.box(r.x0 + 0.03, y, r.z0 + 0.03, r.x0 + 0.27, y + 0.58, r.z0 + 0.27);
    }
  }
  // tall buildings: red aviation warning lights on the corners and a lightning rod
  if (y > 45) {
    const rc = s.rc || [0, 0, 0, 0];
    const C = [[s.x0, s.z0, 1, 1], [s.x0, s.z1, 1, -1], [s.x1, s.z1, -1, -1], [s.x1, s.z0, -1, 1]];
    for (let q = 0; q < 4; q++) {
      const ins = 0.4 + rc[q] * 0.32;
      const x = C[q][0] + C[q][2] * ins, z = C[q][1] + C[q][3] * ins;
      mb.reset().mat(L.METAL).hex('#5a5e62').cyl(x, y, z, 0.06, 0.06, 1.67, 6, 1);
      mb.mat(L.WHITE, 4, F_ALWAYS).hex('#ff3020').cyl(x, y + 1.5, z, 0.14, 0.14, 0.18, 8, 1);
      ctx.gb.halo(x, y + 1.6, z, 1.6, RED, 0.9, 0, true);
    }
  }
  if (y > 20 && rng.chance(0.6)) {
    const x = s.x0 + 1.2 + rng.next() * Math.max(0.1, w - 2.4), z = s.z0 + 1.2 + rng.next() * Math.max(0.1, d - 2.4);
    if (openAir(ctx, x - 0.1, y + 0.1, z - 0.1, x + 0.1, y + 3.5, z + 0.1)) {
      mb.reset().mat(L.METAL).hex('#c0c4c8').pipe(x, y, z, x, y + 3.5, z, 0.025, 4);
      mb.blob(x, y + 3.55, z, 0.06, 0.06, 0.06, 6, 3, 0, 1);
    }
  }
  // roofs without a parapet get a tubular railing
  if (b && b.shells.includes(s) && !s.hasParapet && s.y1 > 6 && !s.pitched) roofRailing(ctx, s);
  mb.reset();
}

function wireLine(mb, ax, ay, az, bx, by, bz) {
  mb.mat(L.METAL).hex('#4a4a4a').pipe(ax, ay, az, bx, by, bz, 0.006, 3);
}

function laundry(mb, x0, x1, y, z, rng) {
  mb.mat(L.WHITE, 0, F_SWAY);
  const zl = z;
  let k = 0;
  for (let x = x0; x < x1 - 0.2; x += rng.range(0.35, 0.6)) {
    z = zl + (k++ % 2) * 0.014;   // (neighbours overlap: one hangs before the other)
    if (rng.chance(0.25)) continue;
    const w = rng.range(0.25, 0.5), h = rng.range(0.35, 0.8);
    mb.hex(rng.pick(['#f4f4f0', '#e8e0d0', '#9ab8d8', '#d88a8a', '#f0e090', '#a8c8a0', '#606870', '#f0c0d0']));
    mb.quad(x, y - h, z, x + w, y - h, z, x + w, y, z, x, y, z, 0, 0, 1, 1);
    mb.quad(x + w, y - h, z, x, y - h, z, x, y, z, x + w, y, z, 0, 0, 1, 1);
  }
}

function hutDetail(ctx, it, y, rng) {
  const mb = ctx.mb;
  const cx = (it.x0 + it.x1) / 2, cz = (it.z0 + it.z1) / 2;
  // door on one side with a lamp above
  const side = it.door;
  const dw = 0.9, dh = 2.0;
  let dx0, dz0, dx1, dz1, lx, lz, nx = 0, nz = 0;
  if (side === 0) { dx0 = cx - dw / 2; dx1 = cx + dw / 2; dz0 = it.z0 - 0.04; dz1 = it.z0; nz = -1; }
  else if (side === 1) { dx0 = cx - dw / 2; dx1 = cx + dw / 2; dz0 = it.z1; dz1 = it.z1 + 0.04; nz = 1; }
  else if (side === 2) { dz0 = cz - dw / 2; dz1 = cz + dw / 2; dx0 = it.x0 - 0.04; dx1 = it.x0; nx = -1; }
  else { dz0 = cz - dw / 2; dz1 = cz + dw / 2; dx0 = it.x1; dx1 = it.x1 + 0.04; nx = 1; }
  mb.reset().mat(L.DOOR_STEEL).hex(rng.pick(['#9aa0a6', '#7a8a96', '#8a7a6a', '#a8a090'])).box(dx0, y, dz0, dx1, y + dh, dz1);
  mb.mat(L.METAL).hex('#4a4e52').box(Math.min(dx0, dx1) - 0.06, y + dh, Math.min(dz0, dz1) - (nz ? 0 : 0.06), Math.max(dx0, dx1) + 0.06, y + dh + 0.08, Math.max(dz0, dz1) + (nz ? 0 : 0.06));
  lx = (dx0 + dx1) / 2 + nx * 0.12; lz = (dz0 + dz1) / 2 + nz * 0.12;
  mb.mat(L.WHITE, 2.4, 0, 0.1).hex('#fff4dc').box(lx - 0.12, y + dh + 0.25, lz - 0.12, lx + 0.12, y + dh + 0.4, lz + 0.12);
  ctx.light(lx + nx * 0.4, y + dh + 0.2, lz + nz * 0.4, HUT_LIGHT, 0.9, 5, 0.1, { pool: 1.6, groundY: y + 0.01, halo: 0.25, haloI: 0.5 });
  // cage ladder to the hut roof on the opposite side
  const lsx = side === 3 ? it.x0 - 0.25 : side === 2 ? it.x1 + 0.25 : cx + (it.x1 - it.x0) * 0.25;
  const lsz = side === 1 ? it.z0 - 0.25 : side === 0 ? it.z1 + 0.25 : cz + (it.z1 - it.z0) * 0.25;
  ladder(mb, lsx, y, lsz, y + it.h + 1.0, side <= 1 ? 0 : PI / 2);
  ladderCol(ctx, lsx, y, lsz, side <= 1 ? 0 : PI / 2);
  // vent pipe and small antenna on the hut roof
  mb.reset().mat(L.METAL).hex('#8a9096').cyl(it.x0 + 0.4, y + it.h + 0.12, it.z0 + 0.4, 0.07, 0.07, 0.8, 6, 1);
  if (rng.chance(0.5)) mb.pipe(it.x1 - 0.3, y + it.h + 0.12, it.z1 - 0.3, it.x1 - 0.3, y + it.h + 2.2, it.z1 - 0.3, 0.02, 4);
  mb.reset();
}

function tankDetail(ctx, it, y, rng) {
  const mb = ctx.mb;
  // steel stand legs + braces, ladder, outlet pipe down to the roof
  mb.reset().mat(L.METAL).hex('#5a6066');
  const inset = 0.12;
  const P = [[it.x0 + inset, it.z0 + inset], [it.x1 - inset, it.z0 + inset], [it.x1 - inset, it.z1 - inset], [it.x0 + inset, it.z1 - inset]];
  for (let i = 0; i < 4; i++) {
    const a = P[i], b = P[(i + 1) % 4];
    mb.box(a[0] - 0.05, y, a[1] - 0.05, a[0] + 0.05, y + it.leg, a[1] + 0.05);
    ctx.box(a[0] - 0.06, y, a[1] - 0.06, a[0] + 0.06, y + it.leg, a[1] + 0.06);
    mb.beam(a[0], y + 0.15, a[1], b[0], y + it.leg - 0.1, b[1], 0.04, 0.04);
    mb.beam(a[0], y + it.leg - 0.05, a[1], b[0], y + it.leg - 0.05, b[1], 0.07, 0.07);
  }
  ladder(mb, it.x1 + 0.22, y, (it.z0 + it.z1) / 2, y + it.leg + it.h + 0.3, PI / 2);
  ladderCol(ctx, it.x1 + 0.22, y, (it.z0 + it.z1) / 2, PI / 2);
  mb.reset().mat(L.METAL).hex('#8a9aa6');
  // (out of the side of a square tank, out of the belly of a round one; down into the roof)
  const px = it.kind === 'tank' ? (it.x0 + it.x1) / 2 : it.x0 + 0.3, pz = it.z1 + 0.15;
  mb.pipeLine([[px, y + it.leg + 0.2, pz - 0.3], [px, y + it.leg + 0.2, pz], [px, y, pz]], 0.05, 6);
  mb.reset();
  void rng;
}

// a ladder's rails, as far up as a body (it is climbed by nobody, but nobody walks through it)
function ladderCol(ctx, x, y, z, yaw, w = 0.45) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  ctx.seg(x - c * w / 2, z + s * w / 2, x + c * w / 2, z - s * w / 2, y, y + 2, 0.04);
}

// Steel ladder with side rails (local yaw: rails along local x)
export function ladder(mb, x, y0, z, y1, yaw, w = 0.45) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const ax = x - c * w / 2, az = z + s * w / 2, bx = x + c * w / 2, bz = z - s * w / 2;
  mb.reset().mat(L.METAL).hex('#7a8086');
  mb.pipe(ax, y0, az, ax, y1, az, 0.025, 4).pipe(bx, y0, bz, bx, y1, bz, 0.025, 4);
  for (let y = y0 + 0.3; y < y1 - 0.1; y += 0.3) mb.pipe(ax, y, az, bx, y, bz, 0.015, 3);
}
