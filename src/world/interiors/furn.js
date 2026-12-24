// Furniture with curves: upholstery made of swelling cushions, turned and tapered legs, bent
// backs, hanging garments, plants with real leaves. Every piece is drawn in its own frame
// (IB.at): x across it, z from its back (0, or its centre for free-standing pieces) toward the
// side people use, y up from the floor. Pieces register their colliders, seats and the things
// the player can use, exactly as the plainer fittings in parts.js do.
import { L } from '../../gfx/textures.js';
import { F_ALWAYS, F_GLASS } from '../../gfx/builder.js';

const PI = Math.PI, FAB = L.I_FABRIC, { min } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ring = (n, r, fn) => { for (let k = 0; k < n; k++) { const t = (k / n) * PI * 2 + PI / n; fn(Math.cos(t) * r, Math.sin(t) * r, t, k); } };
export const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + ((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1);
};
// four legs under a w x d rectangle centred on (0, cz), splayed outward by s, r at the top
// a turned shape round an axis along z: profile [[radius, z], ...]; the outside is drawn when z
// rises along the profile, the inside when it falls
export function latheZ(mb, cx, cy, prof, seg = 16) {
  const n = prof.length; mb.grow(n * (seg + 1), (n - 1) * seg * 6); const base = mb.n;
  for (let i = 0; i < n; i++) {
    const [r, z] = prof[i], same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6; let a = prof[i], b = prof[i];
    if (i > 0 && !same(prof[i - 1], prof[i])) a = prof[i - 1]; if (i < n - 1 && !same(prof[i + 1], prof[i])) b = prof[i + 1];
    let dr = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dr, dz) || 1; dr /= l; dz /= l;
    for (let k = 0; k <= seg; k++) { const t = (k / seg) * PI * 2, c = Math.cos(t), s = Math.sin(t); mb.vert(cx + c * r, cy + s * r, z, dz * c, dz * s, -dr, k / seg, i / n); }
  }
  const st = seg + 1; for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const p = base + i * st + k; mb.tri(p, p + 1, p + st); mb.tri(p + 1, p + st + 1, p + st); }
}
function legs(mb, w, d, h, r, s = 0.03, cz = 0, seg = 7) {
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mb.rod(a * w / 2, h, cz + b * d / 2, a * (w / 2 + s), 0, cz + b * (d / 2 + s), r, r * 0.62, seg);
}

// ---------------------------------------------------------------- seating
// Chair at (x, z), its sitter facing local angle a.
// style: 'wood' (spindle back), 'cafe' (bentwood), 'metal' (tolix), 'plastic' (shell), 'office',
//        'dining' (upholstered), 'rattan'
// the room of a flat that (x, z) lies in, or the whole room
export function roomAt(ib, x, z) {
  const P = ib.planned;
  if (P) for (const R of P.rooms) if (x >= R.x0 && x <= R.x1 && z >= R.z0 && z <= R.z1) return R;
  return ib.r0 && P ? ib.r0 : ib.r;
}
export function chair(ib, x, z, a, style = 'wood', col = null, o0 = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, sh = 0.45;
  const c = col || { wood: '#7a5a3a', metal: '#3a3c40', cafe: '#3a2418', plastic: '#d8d4cc', office: '#2a2c34', dining: '#8a7a68', rattan: '#c8a070' }[style] || '#7a5a3a';
  if (style === 'office') {
    ib.m(FAB).hex(c);
    mb.pad(-0.25, sh - 0.07, -0.23, 0.25, sh + 0.02, 0.24, 0.045, { crown: 0.012 });
    mb.arcPanel(0, 0.32, -0.6, 0.035, 0.38, -0.38, sh + 0.12, sh + 0.62, { n: 6, m: 3, round: 0.07, lean: -0.07 });
    ib.m(L.METAL).hex('#26282c');
    mb.rod(0, sh - 0.02, -0.24, 0, sh + 0.3, -0.31, 0.022, 0.018, 6);
    mb.lathe(0, 0, 0, [[0.03, 0.09], [0.03, 0.24], [0.045, 0.25], [0.045, sh - 0.07]], 10, { caps: 0 });
    ring(5, 0.29, (px, pz) => { mb.rod(0, 0.1, 0, px, 0.065, pz, 0.026, 0.016, 6); mb.lathe(px, 0, pz, [[0.012, 0], [0.028, 0.012], [0.028, 0.045], [0.012, 0.056]], 7); });
    for (const s of [-1, 1]) { mb.rod(s * 0.26, sh, -0.02, s * 0.29, sh + 0.2, -0.02, 0.014, 0.014, 6); mb.softBox(s * 0.29 - 0.035, sh + 0.19, -0.15, s * 0.29 + 0.035, sh + 0.22, 0.12, 0.009, 63, 1, 1); }
  } else if (style === 'plastic') {
    // a moulded shell on tapering wooden legs
    ib.m(L.WHITE_GLOSS).hex(c);
    mb.pad(-0.22, sh - 0.035, -0.17, 0.22, sh + 0.01, 0.23, 0.022, { crown: -0.012 });
    mb.arcPanel(0, 0.12, -0.33, 0.014, 0.75, -0.75, sh - 0.015, sh + 0.4, { n: 8, m: 4, round: 0.13, lean: -0.07 });
    ib.m(L.WOOD).hex('#c8a070');
    legs(mb, 0.24, 0.24, sh - 0.03, 0.017, 0.09, 0.02);
  } else if (style === 'cafe') {
    // bent beech: a round seat, a hoop for a back running down into the rear legs
    ib.m(L.WOOD).hex(c);
    mb.lathe(0, sh - 0.035, 0, [[0.17, 0], [0.205, 0.008], [0.21, 0.02], [0.2, 0.034], [0.17, 0.036]], 16);
    const hoop = (w, h, zz) => { const P = []; P.push([-w * 0.92, sh - 0.03, -0.13]); for (let i = 0; i <= 8; i++) { const t = PI - (i / 8) * PI; P.push([Math.cos(t) * w, sh + h - w * 0.9 + Math.sin(t) * w * 0.9, zz]); } P.push([w * 0.92, sh - 0.03, -0.13]); return P; };
    mb.tube(hoop(0.185, 0.44, -0.23), 0.0125, 6);
    mb.tube(hoop(0.11, 0.34, -0.215), 0.0095, 5);
    for (const s of [-1, 1]) { mb.rod(s * 0.17, sh - 0.02, -0.13, s * 0.19, 0, -0.21, 0.0145, 0.011, 6); mb.rod(s * 0.13, sh - 0.02, 0.13, s * 0.17, 0, 0.18, 0.0145, 0.011, 6); }
    mb.torus(0, 0.21, 0, 0.165, 0.008, 14, 5);
  } else if (style === 'metal') {
    ib.m(L.METAL, 0, F_GLASS).hex(c);
    mb.pad(-0.18, sh - 0.025, -0.17, 0.18, sh, 0.18, 0.012, { k: 1 });
    mb.tube([[-0.165, sh - 0.01, -0.16], [-0.17, sh + 0.24, -0.215], [-0.13, sh + 0.385, -0.235], [0, sh + 0.41, -0.24], [0.13, sh + 0.385, -0.235], [0.17, sh + 0.24, -0.215], [0.165, sh - 0.01, -0.16]], 0.012, 6);
    mb.softBox(-0.055, sh, -0.228, 0.055, sh + 0.4, -0.215, 0.004, 63, 1, 1);
    legs(mb, 0.31, 0.31, sh - 0.015, 0.02, 0.045);
  } else if (style === 'dining') {
    ib.m(o0.layer ?? FAB).hex(c);
    mb.pad(-0.23, sh - 0.07, -0.21, 0.23, sh + 0.02, 0.23, 0.04, { crown: 0.015 });
    mb.pad(-0.22, sh + 0.05, -0.265, 0.22, sh + 0.44, -0.19, 0.035, { side: 0.012 });
    ib.m(L.WOOD).hex('#4a3424');
    legs(mb, 0.36, 0.36, sh - 0.06, 0.02, 0.03);
  } else if (style === 'rattan') {
    ib.m(L.WOOD).hex(c);
    mb.lathe(0, sh - 0.06, 0, [[0.2, 0], [0.235, 0.02], [0.235, 0.045], [0.2, 0.055]], 16);
    mb.arcPanel(0, 0, -0.235, 0.016, 1.35, -1.35, sh, sh + 0.33, { n: 10, m: 2, round: 0.16, lean: -0.03 });
    legs(mb, 0.28, 0.28, sh - 0.05, 0.016, 0.03);
    ib.m(FAB).hex('#f0e8d8'); mb.pad(-0.19, sh - 0.005, -0.17, 0.19, sh + 0.045, 0.2, 0.025, { crown: 0.015 });
  } else {
    // a wooden chair: dished seat, turned legs and stretchers, a curved top rail on spindles
    ib.m(L.WOOD).hex(c);
    mb.pad(-0.215, sh - 0.036, -0.2, 0.215, sh, 0.21, 0.018, { k: 2, crown: -0.006 });
    legs(mb, 0.32, 0.3, sh - 0.03, 0.018, 0.035);
    for (const s of [-1, 1]) mb.rod(s * 0.177, 0.17, -0.165, s * 0.177, 0.17, 0.165, 0.009, 0.009, 5, false);
    mb.rod(-0.177, 0.17, 0, 0.177, 0.17, 0, 0.009, 0.009, 5, false);
    mb.arcPanel(0, 0.28, -0.5, 0.02, 0.42, -0.42, sh + 0.32, sh + 0.41, { n: 6, m: 1, round: 0.03 });
    for (let k = 0; k < 5; k++) { const t = (k / 4 - 0.5) * 0.74; mb.rod(Math.sin(t) * 0.42, sh - 0.005, 0.2 - Math.cos(t) * 0.38, Math.sin(t) * 0.51, sh + 0.34, 0.28 - Math.cos(t) * 0.51, 0.0085, 0.0075, 5, false); }
  }
  p.seat(0, 0, sh, 0);
  p.end();
}

// Bar stool (seat height h), its sitter facing a. kind: 'round' | 'back' | 'wood' | 'velvet'
export function stool(ib, x, z, a, h = 0.72, col = '#2a2a2a', top = '#8a2a22', kind = 'round') {
  const p = ib.at(x, z, a), mb = ib.mb;
  if (kind === 'wood') {
    ib.m(L.WOOD).hex(top);
    mb.lathe(0, h - 0.04, 0, [[0.13, 0], [0.165, 0.006], [0.172, 0.022], [0.16, 0.038], [0.08, 0.034]], 16);
    ring(4, 0.11, (px, pz) => mb.rod(px, h - 0.03, pz, px * 1.65, 0, pz * 1.65, 0.016, 0.012, 6));
    if (h > 0.55) mb.torus(0, h * 0.36, 0, 0.158, 0.009, 14, 5);
  } else {
    ib.m(L.METAL, 0, F_GLASS).hex(col);
    mb.lathe(0, 0, 0, [[0.21, 0], [0.21, 0.008], [0.12, 0.022], [0.032, 0.034], [0.026, 0.07], [0.026, h - 0.09]], 16);
    if (h > 0.6) { mb.torus(0, 0.29, 0, 0.165, 0.011, 18, 6); for (const t of [0, PI * 2 / 3, PI * 4 / 3]) mb.rod(0, 0.29, 0, Math.cos(t) * 0.165, 0.29, Math.sin(t) * 0.165, 0.008, 0.008, 5, false); }
    ib.m(kind === 'velvet' ? FAB : L.I_LEATHER).hex(top);
    mb.lathe(0, h - 0.09, 0, [[0.14, 0], [0.178, 0.012], [0.19, 0.04], [0.182, 0.068], [0.15, 0.084], [0.08, 0.09], [0, 0.092]], 18);
    if (kind === 'back' || kind === 'velvet') mb.arcPanel(0, 0, -0.17, 0.035, 1.15, -1.15, h - 0.02, h + (kind === 'velvet' ? 0.3 : 0.2), { n: 8, m: 2, round: 0.06, lean: -0.02 });
  }
  p.seat(0, 0, h, 0, { fwd: 0.18 });
  p.end();
}

// Sofa or bench seat along local x, sitters facing +z.
// o: { col, back, arms, depth, h, backH, layer, legs, kind: 'soft' | 'chester' | 'banquette' | 'low' }
export function sofa(ib, x, z, a, w, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, hw = w / 2, d = o.depth ?? 0.8, sh = o.h ?? 0.43, back = o.back !== false, arms = o.arms !== false && back;
  const col = o.col || '#5a4a6a', lay = o.layer ?? (o.kind === 'chester' ? L.I_LEATHER : FAB), kind = o.kind || (o.arms === false ? 'banquette' : 'soft'), bh = o.backH ?? 0.42;
  const aw = arms ? 0.16 : 0, n = Math.max(1, Math.round((w - 2 * aw) / 0.68)), cw = (w - 2 * aw) / n;
  const base = kind === 'banquette' ? 0.02 : 0.11;
  // the frame
  ib.m(lay).hex(shade(col, 0.86));
  mb.pad(-hw + (arms ? 0.02 : 0), base, 0.02, hw - (arms ? 0.02 : 0), sh - 0.13, d - 0.03, 0.03, { k: 1 });
  ib.m(lay).hex(col);
  // seat cushions, each a little plumper in the middle
  for (let k = 0; k < n; k++) mb.pad(-hw + aw + k * cw + 0.004, sh - 0.14, back ? 0.16 : 0.01, -hw + aw + (k + 1) * cw - 0.004, sh, d, 0.05, { crown: kind === 'banquette' ? 0.012 : 0.022, side: 0.006 });
  if (back) {
    if (kind === 'chester') {
      // one rolled back and arms, buttoned
      mb.pad(-hw, sh - 0.12, 0, hw, sh + bh * 0.8, 0.2, 0.09, { k: 3 });
      ib.m(lay).hex(shade(col, 0.7));
      for (let r = 0; r < 2; r++) for (let xx = -hw + aw + 0.12 + (r & 1) * 0.1; xx < hw - aw - 0.08; xx += 0.2) mb.blob(xx, sh + 0.06 + r * 0.15, 0.2, 0.012, 0.012, 0.008, 6, 3, 0, 1);
      ib.m(lay).hex(col);
    } else {
      mb.pad(-hw + (arms ? 0.03 : 0), sh - 0.16, 0, hw - (arms ? 0.03 : 0), sh + bh - 0.05, 0.15, 0.05, { k: 2 });
      const bn = kind === 'banquette' ? Math.max(1, Math.round(w / 0.9)) : n, bw = (w - 2 * aw) / bn;
      for (let k = 0; k < bn; k++) mb.pad(-hw + aw + k * bw + 0.006, sh - 0.02, 0.09, -hw + aw + (k + 1) * bw - 0.006, sh + bh, 0.25, 0.06, { side: 0.02, crown: 0.01 });
    }
  }
  if (arms) for (const s of [-1, 1]) mb.pad(s > 0 ? hw - aw : -hw, base, 0.01, s > 0 ? hw : -hw + aw, sh + (kind === 'low' ? 0.05 : 0.19), d - 0.01, 0.055, { crown: 0.01 });
  if (o.cushions && back) for (const s of [-1, 1]) { if (n < 2 && s > 0) break; ib.m(FAB).hex(o.cushions); const cx = s * (hw - aw - 0.22); mb.pad(cx - 0.2, sh - 0.01, 0.2, cx + 0.2, sh + 0.34, 0.33, 0.06, { side: 0.04 }); }
  if (kind !== 'banquette') { ib.m(L.WOOD).hex(o.legs || '#3a281c'); for (const sx of [-1, 1]) for (const zz of [0.1, d - 0.1]) mb.rod(sx * (hw - 0.09), base + 0.02, zz, sx * (hw - 0.07), 0, zz, 0.022, 0.014, 7); }
  for (let k = 0; k < n; k++) p.seat(-hw + aw + cw * (k + 0.5), back ? d * 0.5 + 0.08 : d * 0.5, sh, 0, { out: d * 0.5 + 0.5 });
  p.solid(-hw, 0, 0, hw, back ? sh + 0.3 : sh, d);
  p.take(-hw, 0, hw, d);
  p.end();
}

// An easy chair, back at z = 0. kind: 'round' (tub chair) | 'wing' | 'lounge' (wooden frame)
export function armchair(ib, x, z, a, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, col = o.col || '#8a6a4a', lay = o.layer ?? (o.kind === 'wing' ? L.I_LEATHER : FAB), kind = o.kind || 'round', sh = 0.41;
  if (kind === 'lounge') {
    ib.m(L.WOOD).hex(o.wood || '#8a6038');
    for (const s of [-1, 1]) {
      mb.tube([[s * 0.34, 0, 0.66], [s * 0.34, 0.3, 0.64], [s * 0.35, 0.56, 0.58], [s * 0.35, 0.59, 0.4], [s * 0.35, 0.55, 0.1], [s * 0.34, 0.28, 0.02], [s * 0.34, 0, -0.03]], 0.017, 7);
      mb.rod(s * 0.33, 0.3, 0.64, s * 0.33, 0.24, 0.02, 0.014, 0.014, 6, false);
    }
    mb.rod(-0.34, 0.24, 0.08, 0.34, 0.24, 0.08, 0.014, 0.014, 6, false); mb.rod(-0.34, 0.29, 0.6, 0.34, 0.29, 0.6, 0.014, 0.014, 6, false);
    ib.m(lay).hex(col);
    mb.pad(-0.31, 0.29, 0.08, 0.31, sh, 0.68, 0.05, { crown: 0.02 });
    mb.pad(-0.3, 0.38, 0.0, 0.3, 0.86, 0.15, 0.06, { side: 0.025 });
  } else if (kind === 'wing') {
    ib.m(lay).hex(col);
    mb.pad(-0.38, 0.13, 0.03, 0.38, 0.3, 0.72, 0.05);
    mb.pad(-0.27, 0.28, 0.14, 0.27, sh + 0.02, 0.76, 0.055, { crown: 0.02 });
    mb.pad(-0.33, 0.25, 0, 0.33, 1.08, 0.18, 0.08, { side: 0.02 });
    for (const s of [-1, 1]) { mb.pad(s > 0 ? 0.26 : -0.38, 0.2, 0.05, s > 0 ? 0.38 : -0.26, 0.62, 0.7, 0.055); mb.pad(s > 0 ? 0.28 : -0.37, 0.58, 0.02, s > 0 ? 0.37 : -0.28, 1.02, 0.32, 0.045); }
    ib.m(L.WOOD).hex('#3a281c'); legs(mb, 0.6, 0.5, 0.15, 0.022, 0.03, 0.38);
  } else {
    ib.m(lay).hex(col);
    mb.lathe(0, 0, 0.38, [[0.3, 0.08], [0.33, 0.1], [0.34, 0.26], [0.33, 0.3]], 18, { caps: 0 });
    mb.arcPanel(0, 0.38, -0.27, -0.11, 2.05, -2.05, 0.1, 0.72, { n: 14, m: 3, round: 0.12 });
    mb.lathe(0, 0.28, 0.4, [[0.2, 0], [0.275, 0.02], [0.29, 0.07], [0.27, 0.12], [0.18, 0.145], [0, 0.15]], 18);
    ib.m(L.WOOD).hex('#3a281c'); legs(mb, 0.36, 0.36, 0.1, 0.018, 0.03, 0.38);
  }
  p.seat(0, 0.42, sh, 0, { out: 0.8 });
  p.solid(-0.37, 0, 0, 0.37, 0.7, 0.74); p.take(-0.4, 0, 0.4, 0.78);
  p.end();
}

// a padded footstool or cube seat centred at (x, z)
export function pouf(ib, x, z, col = '#c8b090', o = {}) {
  const p = ib.at(x, z, 0), r = o.r ?? 0.26, h = o.h ?? 0.4;
  ib.m(o.layer ?? FAB).hex(col);
  if (o.square) ib.mb.pad(-r, 0.01, -r, r, h, r, 0.06, { crown: 0.02, side: 0.01 });
  else ib.mb.lathe(0, 0, 0, [[r * 0.85, 0.005], [r * 0.98, 0.04], [r * 1.03, h * 0.5], [r * 0.98, h - 0.06], [r * 0.82, h - 0.01], [r * 0.4, h + 0.01], [0, h + 0.012]], 18);
  p.seat(0, 0, h, o.a ?? 0, { out: r + 0.45 });
  p.solid(-r, 0, -r, r, h, r); p.take(-r, -r, r, r);
  p.end();
}

// Floor cushion (zabuton): sitter facing a
export function cushion(ib, x, z, a, col = '#6a2a2a', y) {
  const p = ib.at(x, z, a, y ?? ib.r.y0);
  ib.m(FAB).hex(col);
  ib.mb.pad(-0.28, 0, -0.28, 0.28, 0.065, 0.28, 0.032, { crown: 0.02 });
  p.seat(0, 0, 0.07, 0, { out: 0.6 });
  p.end();
}

// ---------------------------------------------------------------- tables
// Table centred at (x, z): w along x, d along z. o: { round, h, top, col, leg, pedestal, thick, woodLegs, oval }
export function table(ib, x, z, w, d, o = {}) {
  const p = ib.at(x, z, 0), mb = ib.mb, h = o.h ?? 0.72, hw = w / 2, hd = d / 2, t = o.thick ?? 0.034;
  ib.m(o.top ?? L.WOOD).hex(o.col || '#8a6440');
  if (o.round || o.oval) mb.lathe(0, h - t, 0, [[hw - 0.03, 0], [hw - 0.006, t * 0.3], [hw, t * 0.55], [hw - 0.004, t * 0.85], [hw - 0.016, t]], 28, { caps: 3, sz: o.oval ? hd / hw : 1 });
  else mb.rbox(-hw, h - t, -hd, hw, h, hd, Math.min(0.05, hd * 0.3), 3, 0.007, true);
  if (o.round || o.pedestal || o.oval) {
    ib.m(L.METAL, 0, F_GLASS).hex(o.leg || '#2a2a2a');
    const n = o.pedestal && w > 1.1 ? [-hw * 0.55, hw * 0.55] : [0], rr = Math.min(0.27, Math.min(hw, hd) * 0.72);
    for (const cx of n) mb.lathe(cx, 0, 0, [[rr, 0], [rr, 0.008], [rr * 0.7, 0.018], [0.05, 0.034], [0.034, 0.07], [0.03, h * 0.6], [0.036, h - t - 0.05], [0.12, h - t]], 18, { caps: 0 });
  } else {
    const wood = o.woodLegs ?? (o.leg === undefined);
    ib.m(wood ? L.WOOD : L.METAL).hex(o.leg || shade(o.col || '#8a6440', 0.86));
    const lw = w - 0.16, ld = d - 0.16;
    if (wood) mb.softBox(-lw / 2, h - t - 0.055, -ld / 2, lw / 2, h - t, ld / 2, 0.006, 47, 1, 1);
    legs(mb, lw, ld, h - t - 0.01, 0.026, 0.02);
  }
  p.solid(-hw, 0, -hd, hw, h, hd);
  p.take(-hw, -hd, hw, hd);
  p.end();
  return h;
}

// Low table (chabudai, coffee table, kotatsu) centred at (x, z)
export function lowTable(ib, x, z, w = 0.9, d = 0.7, o = {}) {
  const p = ib.at(x, z, 0, o.y ?? ib.r.y0), mb = ib.mb, h = o.h ?? 0.35;
  if (o.kotatsu) {
    ib.m(FAB).hex(o.quilt || '#8a3a3a');
    // the quilt spreads over the floor in soft folds
    mb.pad(-w / 2 - 0.24, 0.0, -d / 2 - 0.24, w / 2 + 0.24, 0.07, d / 2 + 0.24, 0.034, { k: 1 });
    mb.pad(-w / 2 - 0.05, 0.02, -d / 2 - 0.05, w / 2 + 0.05, h - 0.02, d / 2 + 0.05, 0.09, { k: 3, side: 0.03 });
    ib.m(L.WOOD).hex(o.col || '#7a5434');
    mb.rbox(-w / 2, h - 0.03, -d / 2, w / 2, h, d / 2, 0.05, 3, 0.008, true);
  } else if (o.glass) {
    ib.m(L.METAL, 0, F_GLASS).hex(o.leg || '#2a2a2a');
    legs(mb, w - 0.12, d - 0.12, h - 0.015, 0.013, 0.0);
    for (const s of [-1, 1]) { mb.rod(-w / 2 + 0.06, h - 0.02, s * (d / 2 - 0.06), w / 2 - 0.06, h - 0.02, s * (d / 2 - 0.06), 0.011, 0.011, 6, false); mb.rod(s * (w / 2 - 0.06), h - 0.02, -d / 2 + 0.06, s * (w / 2 - 0.06), h - 0.02, d / 2 - 0.06, 0.011, 0.011, 6, false); }
    ib.gl.mat(0).hex('#cfe0e4').alpha(0.34); ib.gl.rbox(-w / 2, h - 0.012, -d / 2, w / 2, h, d / 2, 0.06, 3, 0.003, true);
  } else {
    ib.m(o.top ?? L.WOOD).hex(o.col || '#7a5434');
    if (o.round) mb.lathe(0, h - 0.034, 0, [[w / 2 - 0.03, 0], [w / 2, 0.018], [w / 2 - 0.012, 0.034]], 24, { caps: 3 });
    else mb.rbox(-w / 2, h - 0.034, -d / 2, w / 2, h, d / 2, 0.06, 3, 0.008, true);
    ib.m(o.leg ? L.METAL : L.WOOD).hex(o.leg || shade(o.col || '#7a5434', 0.85));
    const k = o.round ? 0.62 : 1; legs(mb, (w - 0.16) * k, (d - 0.16) * k, h - 0.03, 0.022, 0.025);
  }
  p.solid(-w / 2, 0, -d / 2, w / 2, h, d / 2);
  p.take(-w / 2 - 0.1, -d / 2 - 0.1, w / 2 + 0.1, d / 2 + 0.1);
  p.end();
}

// a flat woven rug (no collider): o: { round, col, edge }
export function rug(ib, x, z, w, d, o = {}) {
  // (it ends at the walls of its room)
  if (!o.a) {
    const R = roomAt(ib, x, z), e = 0.03, k = o.round ? Math.min(w / 2, x - R.x0 - e, R.x1 - e - x, z - R.z0 - e, R.z1 - e - z) * 2 : 0;
    if (o.round) { if (k < 0.5) return; w = d = k; } else {
      const x0 = Math.max(x - w / 2, R.x0 + e), x1 = Math.min(x + w / 2, R.x1 - e), z0 = Math.max(z - d / 2, R.z0 + e), z1 = Math.min(z + d / 2, R.z1 - e);
      if (x1 - x0 < 0.35 || z1 - z0 < 0.35) return;
      x = (x0 + x1) / 2; z = (z0 + z1) / 2; w = x1 - x0; d = z1 - z0;
    }
  }
  const p = ib.at(x, z, o.a ?? 0, o.y ?? ib.r.y0), mb = ib.mb;
  if (o.round) { ib.m(L.I_PLUSH).hex(o.edge || shade(o.col || '#8a7a6a', 0.75)); mb.lathe(0, 0, 0, [[w / 2, 0], [w / 2 - 0.01, 0.009]], 30); ib.m(L.I_PLUSH).hex(o.col || '#8a7a6a'); mb.disc(0, 0.0115, 0, w / 2 - 0.07, 30); }
  else {
    ib.m(L.I_PLUSH).hex(o.edge || shade(o.col || '#8a7a6a', 0.72)); mb.rbox(-w / 2, 0, -d / 2, w / 2, 0.009, d / 2, 0.03, 2, 0.003);
    ib.m(L.I_PLUSH).hex(o.col || '#8a7a6a'); mb.flat(-w / 2 + 0.07, -d / 2 + 0.07, w / 2 - 0.07, d / 2 - 0.07, 0.0115, 1.4);
    if (o.stripe) { ib.m(L.I_PLUSH).hex(o.stripe); for (const s of [-1, 1]) mb.flat(-w / 2 + 0.14, s > 0 ? d / 2 - 0.2 : -d / 2 + 0.14, w / 2 - 0.14, s > 0 ? d / 2 - 0.14 : -d / 2 + 0.2, 0.0135, 1); }
  }
  p.end();
}

// ---------------------------------------------------------------- beds
// A bed with its head at z = 0. kind: 'bed' (single frame) | 'futon' (laid on the floor) |
// 'double' | 'hotel' | 'low' (platform) | 'iron'. o: { w, sheet, pillow, throw, frame, headCol }
export function bed(ib, x, z, a, kind = 'futon', col = '#e8e0d0', o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, big = kind === 'double' || kind === 'hotel' || (o.w ?? 0) > 1.2;
  const w = o.w ?? (big ? 1.5 : 1.0), hw = w / 2, d = 2.02, fut = kind === 'futon';
  const wood = o.frame || (kind === 'hotel' ? '#4a3626' : '#8a6440'), sheet = o.sheet || '#f4f2ee', y0 = fut ? 0 : kind === 'low' ? 0.2 : 0.27, mh = fut ? 0.11 : 0.22;
  if (!fut) {
    if (kind === 'iron') {
      ib.m(L.METAL, 0, F_GLASS).hex(o.frame || '#26262a');
      for (const [zz, hh] of [[0.02, 1.02], [d - 0.02, 0.62]]) {
        mb.tube([[-hw, 0, zz], [-hw, hh - 0.16, zz], [-hw + 0.05, hh - 0.04, zz], [-hw + 0.18, hh, zz], [hw - 0.18, hh, zz], [hw - 0.05, hh - 0.04, zz], [hw, hh - 0.16, zz], [hw, 0, zz]], 0.018, 7);
        for (let xx = -hw + 0.16; xx < hw - 0.1; xx += 0.15) mb.rod(xx, 0.24, zz, xx, hh, zz, 0.007, 0.007, 5, false);
        mb.rod(-hw, 0.26, zz, hw, 0.26, zz, 0.014, 0.014, 6, false);
      }
      for (const s of [-1, 1]) mb.softBox(s * hw - 0.015, 0.2, 0.02, s * hw + 0.015, 0.28, d - 0.02, 0.006, 63, 1, 1);
    } else {
      ib.m(L.WOOD).hex(wood);
      mb.softBox(-hw - 0.03, kind === 'low' ? 0.1 : 0.14, 0.03, hw + 0.03, y0 + 0.02, d, 0.014, 63, 1, 1);
      const top = kind === 'low' ? 0.62 : 0.94;
      if (o.headCol || kind === 'hotel') { ib.m(o.headLayer ?? FAB).hex(o.headCol || '#8a7a6a'); const n = Math.max(2, Math.round(w / 0.5)); for (let k = 0; k < n; k++) mb.pad(-hw + (w / n) * k + 0.003, 0.24, 0, -hw + (w / n) * (k + 1) - 0.003, top + 0.12, 0.09, 0.03, { side: 0.014 }); }
      else mb.pad(-hw - 0.03, 0.1, 0, hw + 0.03, top, 0.045, 0.02, { k: 2 });
      ib.m(L.WOOD).hex(shade(wood, 0.8));
      if (kind !== 'low') legs(mb, w - 0.1, d - 0.2, 0.16, 0.026, 0.0, d / 2); else mb.softBox(-hw + 0.1, 0, 0.15, hw - 0.1, 0.1, d - 0.15, 0.01, 15, 1, 1);
    }
  }
  // the mattress, the pillows, the quilt turned back at the top
  ib.m(FAB).hex(sheet);
  mb.pad(-hw + 0.012, y0, 0.06, hw - 0.012, y0 + mh, d - 0.03, 0.045, { crown: 0.008 });
  const yt = y0 + mh, np = big ? 2 : 1, pw = big ? w / 2 - 0.09 : 0.58;
  ib.m(FAB).hex(o.pillow || '#f8f8f6');
  for (let k = 0; k < np; k++) { const cx = np === 1 ? 0 : (k ? 1 : -1) * (w / 4); mb.pad(cx - pw / 2, yt - 0.015, 0.1, cx + pw / 2, yt + 0.115, 0.47, 0.055, { crown: 0.025 }); if (kind === 'hotel') mb.pad(cx - pw / 2 + 0.03, yt + 0.05, 0.09, cx + pw / 2 - 0.03, yt + 0.36, 0.22, 0.05, { side: 0.03 }); }
  ib.m(FAB).hex(col);
  const hang = fut ? 0.03 : 0.045;
  mb.pad(-hw - hang, y0 + (fut ? 0.01 : 0.03), 0.62, hw + hang, yt + 0.065, d + (fut ? 0.02 : 0.01), 0.06, { crown: 0.018, side: 0.01 });
  ib.m(FAB).hex(o.fold || shade(sheet, 0.97));
  mb.pad(-hw - hang + 0.004, y0 + (fut ? 0.03 : 0.06), 0.5, hw + hang - 0.004, yt + 0.078, 0.74, 0.045, { crown: 0.01 });
  if (o.throw || kind === 'hotel') { ib.m(FAB).hex(o.throw || '#6a5a48'); mb.pad(-hw - hang - 0.006, y0 + 0.02, d - 0.62, hw + hang + 0.006, yt + 0.079, d - 0.16, 0.055, { crown: 0.018 }); }
  if (!fut) p.solid(-hw - 0.03, 0, 0, hw + 0.03, yt, d);
  p.take(-hw - 0.03, 0, hw + 0.03, d);
  for (const s of big ? [1, -1] : [1]) p.seat(s * (hw - 0.22), d * 0.55, yt + 0.06, s * PI / 2, { out: 0.8, label: fut ? 'Sit on the futon' : 'Sit on the bed' });
  p.end();
}
// a bunk bed: two frames, a ladder and a rail (head at z = 0)
export function bunk(ib, x, z, a, cols = ['#8ab0c8', '#e8c070'], side = 1) {
  const p = ib.at(x, z, a), mb = ib.mb, hw = 0.5, d = 2.02;
  ib.m(L.WOOD).hex('#b8905a');
  for (const sx of [-1, 1]) for (const zz of [0.03, d - 0.03]) mb.softBox(sx * hw - 0.03, 0, zz - 0.03, sx * hw + 0.03, 1.72, zz + 0.03, 0.01, 63, 1, 1);
  for (const [y, k] of [[0.3, 0], [1.28, 1]]) {
    ib.m(L.WOOD).hex('#b8905a');
    for (const sx of [-1, 1]) mb.softBox(sx * hw - 0.015, y - 0.06, 0.03, sx * hw + 0.015, y + 0.06, d - 0.03, 0.006, 63, 1, 1);
    for (const zz of [0.03, d - 0.03]) mb.softBox(-hw, y - 0.06, zz - 0.012, hw, y + 0.24, zz + 0.012, 0.006, 63, 1, 1);
    mb.flat(-hw, 0.03, hw, d - 0.03, y - 0.02, 1, true);
    ib.m(FAB).hex('#f4f2ee'); mb.pad(-hw + 0.03, y - 0.01, 0.06, hw - 0.03, y + 0.13, d - 0.06, 0.035);
    ib.m(FAB).hex('#ffffff'); mb.pad(-0.26, y + 0.11, 0.1, 0.26, y + 0.21, 0.42, 0.045, { crown: 0.02 });
    ib.m(FAB).hex(cols[k % cols.length]); mb.pad(-hw + 0.01, y + 0.06, 0.58, hw - 0.01, y + 0.2, d - 0.05, 0.05, { crown: 0.015 });
  }
  ib.m(L.WOOD).hex('#b8905a');
  mb.softBox(side * hw - 0.012, 1.52, 0.03, side * hw + 0.012, 1.6, d - 0.6, 0.006, 63, 1, 1);
  for (const zz of [d - 0.5, d - 0.12]) mb.rod(side * (hw + 0.05), 1.66, zz, side * (hw + 0.13), 0, zz, 0.016, 0.016, 6);
  for (let y = 0.28; y < 1.5; y += 0.27) mb.rod(side * (hw + 0.115 - y * 0.035), y, d - 0.5, side * (hw + 0.115 - y * 0.035), y, d - 0.12, 0.013, 0.013, 6, false);
  p.solid(-hw - 0.03, 0, 0, hw + 0.03, 1.7, d); p.take(-hw - 0.05, 0, hw + 0.05, d);
  p.seat(side * (hw - 0.2), d * 0.45, 0.45, side * PI / 2, { out: 0.8, label: 'Sit on the lower bunk' });
  p.end();
}

// ---------------------------------------------------------------- storage
// A free-standing piece with doors, drawers or both. o: { col, layer, drawers (rows), doors,
// legs (height), knob, top, items, text, label }
export function dresser(ib, x, z, a, w = 1.0, h = 0.8, d = 0.45, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, hw = w / 2, lh = o.legs ?? 0.12, col = o.col || '#a87a4a', lay = o.layer ?? L.WOOD;
  ib.m(lay).hex(col);
  mb.softBox(-hw, lh, 0, hw, h - 0.025, d - 0.02, 0.008, 47, 1, 1);
  ib.m(o.top ?? lay).hex(o.topCol || shade(col, 1.06));
  mb.rbox(-hw - 0.012, h - 0.028, 0, hw + 0.012, h, d + 0.008, 0.02, 2, 0.006, true);
  const rows = o.drawers ?? 3, cols = o.cols ?? Math.max(1, Math.round(w / 0.6)), fh = h - 0.035 - lh, metal = o.knob || '#c8b080';
  for (let i = 0; i < cols; i++) {
    const x0 = -hw + 0.012 + (w - 0.024) / cols * i, x1 = -hw + 0.012 + (w - 0.024) / cols * (i + 1);
    if (o.doors) {
      ib.m(lay).hex(shade(col, 1.04)); mb.pad(x0 + 0.005, lh + 0.012, d - 0.022, x1 - 0.005, h - 0.04, d, 0.008, { k: 1 });
      ib.m(L.METAL, 0, F_GLASS).hex(metal); const kx = i % 2 ? x0 + 0.05 : x1 - 0.05; mb.rod(kx, lh + fh * 0.45, d + 0.022, kx, lh + fh * 0.62, d + 0.022, 0.006, 0.006, 6); mb.rod(kx, lh + fh * 0.47, d - 0.004, kx, lh + fh * 0.47, d + 0.022, 0.005, 0.005, 5, false); mb.rod(kx, lh + fh * 0.6, d - 0.004, kx, lh + fh * 0.6, d + 0.022, 0.005, 0.005, 5, false);
    } else for (let r = 0; r < rows; r++) {
      const y0 = lh + 0.01 + (fh - 0.01) / rows * r, y1 = lh + 0.01 + (fh - 0.01) / rows * (r + 1);
      ib.m(lay).hex(shade(col, 1.04)); mb.pad(x0 + 0.005, y0 + 0.004, d - 0.022, x1 - 0.005, y1 - 0.004, d, 0.008, { k: 1 });
      ib.m(L.METAL, 0, F_GLASS).hex(metal);
      for (const kx of x1 - x0 > 0.55 ? [x0 + (x1 - x0) * 0.28, x0 + (x1 - x0) * 0.72] : [(x0 + x1) / 2]) mb.lathe(kx, (y0 + y1) / 2 - 0.012, d + 0.014, [[0.004, 0], [0.012, 0.004], [0.014, 0.012], [0.012, 0.02], [0.004, 0.024]], 8);
    }
  }
  if (lh > 0.03) { ib.m(L.WOOD).hex(shade(col, 0.8)); legs(mb, w - 0.12, d - 0.12, lh + 0.01, 0.019, 0.02, d / 2); }
  p.solid(-hw, 0, 0, hw, h, d); p.take(-hw, 0, hw, d);
  if (o.text) p.item(0, Math.min(1.1, h), d + 0.35, { label: o.label || 'Look at the cupboard', text: o.text });
  p.end();
  return h;
}
// a tall wardrobe with panelled doors, back at z = 0
export function wardrobe(ib, x, z, a, w = 1.1, h = 1.95, d = 0.56, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, hw = w / 2, col = o.col || '#d8ccb8', lay = o.layer ?? L.WOOD, n = Math.max(2, Math.round(w / 0.5));
  ib.m(lay).hex(col);
  mb.softBox(-hw, 0.05, 0, hw, h - 0.05, d - 0.02, 0.006, 15, 1, 1);
  mb.rbox(-hw - 0.018, h - 0.055, -0.0, hw + 0.018, h, d + 0.015, 0.02, 2, 0.014, true);
  ib.m(lay).hex(shade(col, 0.7)); mb.box(-hw + 0.02, 0, 0.02, hw - 0.02, 0.05, d - 0.05);
  for (let k = 0; k < n; k++) {
    const x0 = -hw + (w / n) * k + 0.004, x1 = -hw + (w / n) * (k + 1) - 0.004;
    ib.m(o.mirror && k === 0 ? L.WHITE_GLOSS : lay, 0, o.mirror && k === 0 ? F_GLASS : 0).hex(o.mirror && k === 0 ? '#aab6ba' : shade(col, 1.03));
    mb.pad(x0, 0.07, d - 0.024, x1, h - 0.065, d, 0.007, { k: 1 });
    if (!(o.mirror && k === 0) && !o.plain) { ib.m(lay).hex(shade(col, 0.95)); mb.pad(x0 + 0.06, 0.15, d - 0.004, x1 - 0.06, h * 0.52, d + 0.007, 0.006, { k: 1 }); mb.pad(x0 + 0.06, h * 0.56, d - 0.004, x1 - 0.06, h - 0.14, d + 0.007, 0.006, { k: 1 }); }
    ib.m(L.METAL, 0, F_GLASS).hex(o.knob || '#b8a880');
    const kx = k % 2 ? x0 + 0.03 : x1 - 0.03; mb.rod(kx, h * 0.46, d + 0.024, kx, h * 0.6, d + 0.024, 0.007, 0.007, 6);
  }
  p.solid(-hw, 0, 0, hw, h, d); p.take(-hw, 0, hw, d);
  p.item(0, 1.1, d + 0.4, { label: o.label || 'Open the wardrobe', text: o.text || 'Coats on wooden hangers, a box of jumpers, one suit in a dry-cleaning bag.' });
  p.end();
}
// open shelves with books, boxes, plants and odds and ends; back at z = 0
export function openShelf(ib, x, z, a, w = 0.9, h = 1.7, d = 0.3, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, rng = ib.rng, hw = w / 2, col = o.col || '#a87a4a', n = o.n ?? Math.max(2, Math.round(h / 0.36)), t = 0.022;
  const metal = o.metal;
  if (metal) { ib.m(L.METAL).hex(metal); for (const sx of [-1, 1]) for (const zz of [0.02, d - 0.02]) mb.rod(sx * (hw - 0.012), 0, zz, sx * (hw - 0.012), h, zz, 0.011, 0.011, 6); }
  else { ib.m(L.WOOD).hex(col); for (const sx of [-1, 1]) mb.softBox(sx > 0 ? hw - t : -hw, 0, 0, sx > 0 ? hw : -hw + t, h, d, 0.005, 63, 1, 1); if (o.back !== false) mb.box(-hw + t, 0.02, 0, hw - t, h - 0.02, 0.008, { sides: 4, top: false }); }
  for (let k = 0; k <= n; k++) {
    const y = k === n ? h - t : k * ((h - t) / n) + (k ? 0 : 0.03);
    ib.m(L.WOOD).hex(col); mb.softBox(-hw + (metal ? 0 : t), y, 0.004, hw - (metal ? 0 : t), y + t, d - 0.004, 0.005, 63, 1, 1);
    if (k === n) break;
    const gap = (h - t) / n - t - 0.02; let xx = -hw + 0.05;
    while (xx < hw - 0.08) {
      const q = o.kind === 'books' ? 0.1 : rng.next();
      if (q < 0.55) {
        // a run of books, the last one leaning
        const m = rng.int(3, 9);
        for (let j = 0; j < m && xx < hw - 0.07; j++) { const bw = rng.range(0.016, 0.042), bh = Math.min(gap, rng.range(0.17, 0.28)); ib.m(L.PAINT).hex(rng.pick(BOOKS)); mb.box(xx, y + t, 0.03, xx + bw - 0.002, y + t + bh, Math.min(d - 0.03, 0.03 + rng.range(0.13, 0.2)), { sides: 14 }); xx += bw; }
        xx += rng.range(0.02, 0.12);
      } else if (q < 0.7) { ib.m(L.I_SLATS).hex(rng.pick(['#c8b090', '#a88a60', '#e8dcc8'])); const bw = Math.min(0.28, hw - 0.03 - xx); if (bw > 0.15) mb.pad(xx, y + t, 0.03, xx + bw, y + t + Math.min(gap, 0.19), d - 0.03, 0.02, { k: 1 }); xx += bw + 0.05; }
      else if (q < 0.84) { vase(mb, ib, rng, xx + 0.07, y + t, d * 0.5, Math.min(gap, 0.24)); xx += 0.2; }
      else xx += rng.range(0.08, 0.2);
    }
  }
  p.solid(-hw, 0, 0, hw, h, d); p.take(-hw, 0, hw, d);
  p.item(0, 1.2, d + 0.35, { label: o.label || 'Look at the shelves', text: o.text || rng.pick(['Cookbooks, a row of manga, a pottery bowl somebody made themselves.', 'Travel guides to places far from here and a jar of foreign coins.', 'Photo albums, a clock that stopped, three identical notebooks.']), r: 1.1 });
  p.end();
}
const BOOKS = ['#8a2a2a', '#2a4a7a', '#e8e0cc', '#2a5a3a', '#d8a020', '#3a3a3e', '#c86a3a', '#6a4a7a', '#f4f0e4', '#9aa8b0', '#b83a5a', '#4a7a8a'];
function vase(mb, ib, rng, x, y, z, h) {
  ib.m(L.WHITE_GLOSS).hex(rng.pick(['#e8e4dc', '#3a5a6a', '#b0603a', '#2a2a2e', '#c8b890', '#7a8a6a']));
  const r = Math.min(0.06, h * 0.32);
  mb.lathe(x, y, z, rng.chance(0.5) ? [[r * 0.6, 0], [r, h * 0.3], [r * 0.9, h * 0.55], [r * 0.4, h * 0.8], [r * 0.5, h]] : [[r * 0.75, 0], [r, h * 0.15], [r, h * 0.5], [r * 0.8, h * 0.62]], 10);
}

// ---------------------------------------------------------------- lamps
// a floor lamp at (x, z). kind: 'drum' | 'arc' | 'tripod' | 'paper'
export function floorLamp(ib, x, z, kind = 'drum', o = {}) {
  const p = ib.at(x, z, o.a ?? 0), mb = ib.mb, warm = o.light || '#ffdca8';
  ib.m(L.METAL, 0, F_GLASS).hex(o.metal || '#2a2a2c');
  if (kind === 'arc') {
    mb.lathe(0, 0, 0, [[0.15, 0], [0.15, 0.03], [0.02, 0.04]], 16);
    mb.tube([[0, 0.03, 0], [0, 0.9, 0], [0.05, 1.45, 0], [0.22, 1.8, 0], [0.5, 1.93, 0], [0.8, 1.82, 0], [0.92, 1.66, 0]], 0.011, 6);
    mb.lathe(0.92, 1.48, 0, [[0.17, 0], [0.15, 0.08], [0.09, 0.15], [0.02, 0.19]], 16, { caps: 0 });
    ib.tb('lamps').mat(L.WHITE, 2.4, F_ALWAYS, 0).hex(warm).blob(0.92, 1.53, 0, 0.055, 0.055, 0.055, 10, 6, 0, 1);
    p.light(0.92, 1.42, 0, warm, o.i ?? 0.9, 3.6);
    p.solid(-0.15, 0, -0.15, 0.15, 1.2, 0.15); p.take(-0.18, -0.18, 0.18, 0.18);
  } else if (kind === 'paper') {
    // a washi lantern standing on the floor
    ib.tb('lamps').mat(L.SHOJI, 1.0, F_ALWAYS, 0).hex(o.col || '#fff0d0').lathe(0, 0.06, 0, [[0.1, 0], [0.17, 0.12], [0.19, 0.35], [0.16, 0.62], [0.09, 0.78]], 14);
    mb.lathe(0, 0, 0, [[0.11, 0], [0.11, 0.02], [0.09, 0.07]], 12);
    p.light(0, 0.6, 0, warm, o.i ?? 0.7, 2.8);
    p.solid(-0.15, 0, -0.15, 0.15, 0.8, 0.15); p.take(-0.2, -0.2, 0.2, 0.2);
  } else {
    if (kind === 'tripod') { ib.m(L.WOOD).hex(o.wood || '#a87a4a'); ring(3, 0.26, (px, pz) => mb.rod(0, 1.22, 0, px, 0, pz, 0.015, 0.012, 7)); }
    else { mb.lathe(0, 0, 0, [[0.14, 0], [0.14, 0.018], [0.012, 0.035], [0.011, 1.3]], 16); }
    ib.tb('lamps').mat(L.SHOJI, 0.95, F_ALWAYS, 0).hex(o.col || '#fff0dc').lathe(0, 1.24, 0, [[0.2, 0], [0.155, 0.27]], 18, { caps: 0 });
    ib.tb('lamps').lathe(0, 1.24, 0, [[0.152, 0.27], [0.196, 0]], 18, { caps: 0 });
    p.light(0, 1.38, 0, warm, o.i ?? 0.9, 3.6);
    p.solid(-0.14, 0, -0.14, 0.14, 1.4, 0.14); p.take(-0.2, -0.2, 0.2, 0.2);
  }
  p.end();
}
// a small lamp standing on something at height y
export function tableLamp(ib, x, z, y, o = {}) {
  const p = ib.at(x, z, 0, y), mb = ib.mb, warm = o.light || '#ffdca8';
  ib.m(L.WHITE_GLOSS).hex(o.col || ib.rng.pick(['#e8e0d0', '#3a5a6a', '#b06a4a', '#2a2a2a']));
  mb.lathe(0, 0, 0, [[0.05, 0], [0.06, 0.01], [0.062, 0.05], [0.04, 0.12], [0.014, 0.17], [0.01, 0.22]], 12);
  const t = ib.tb('lamps').mat(L.SHOJI, 1.0, F_ALWAYS, 0).hex(o.shade || '#fff0dc');
  t.lathe(0, 0.2, 0, [[0.12, 0], [0.075, 0.15]], 14, { caps: 0 }); t.lathe(0, 0.2, 0, [[0.072, 0.15], [0.117, 0]], 14, { caps: 0 });
  p.light(0, 0.32, 0, warm, o.i ?? 0.5, 2.6, { grp: o.grp || 'main' });
  p.end();
}
// Pendant hanging at height y (bottom of the shade). o: { shade, col, light, i, range, grp, glow }
// shade: 'cone' | 'globe' | 'drum' | 'paper' | 'dome' | 'bulb' | 'andon'
// (where lamps hang low: the camera of a scene keeps clear of them, shop/camera.js)
export function lampAt(ib, x, z, y) { const F = ib.v && ib.v.F; if (F && y < 2.4) (ib.lamps || (ib.lamps = [])).push([F.wx(x, z), F.oy + ib.r.y0 + y + 0.14, F.wz(x, z)]); }
export function pendant(ib, x, z, y, o = {}) {
  lampAt(ib, x, z, y);
  const r = ib.r, p = ib.at(x, z, 0, r.y0), mb = ib.mb, top = r.y1 - r.y0, s = o.shade || 'cone', col = o.col || '#2a2a2a';
  ib.m(L.METAL).hex('#202020');
  mb.rod(0, y + 0.16, 0, 0, top, 0, 0.004, 0.004, 5, false);
  mb.lathe(0, top - 0.025, 0, [[0.03, 0], [0.05, 0.015], [0.05, 0.025]], 12, { caps: 0 });
  const t = ib.tb('lamps'), warm = o.glow || '#fff0d0';
  if (s === 'paper') { ib.m(L.SHOJI, 0.9, F_ALWAYS).hex(o.col || '#fff0d8'); mb.lathe(0, y, 0, [[0.05, 0], [0.15, 0.04], [0.225, 0.14], [0.235, 0.21], [0.19, 0.32], [0.05, 0.4]], 16, { caps: 0 }); ib.m(L.WOOD).hex('#8a6a4a'); for (const [q, yy] of [[0.196, 0.09], [0.237, 0.2], [0.2, 0.3]]) mb.torus(0, y + yy, 0, q, 0.003, 18, 4); }
  else if (s === 'andon') { ib.m(L.SHOJI, 0.9, F_ALWAYS).hex(o.col || '#ffe8c0'); mb.box(-0.13, y, -0.13, 0.13, y + 0.3, 0.13, { sides: 15, top: false, bottom: false }); ib.m(L.WOOD).hex('#3a281c'); for (const a of [-1, 1]) for (const b of [-1, 1]) mb.box(a * 0.13 - 0.008, y - 0.01, b * 0.13 - 0.008, a * 0.13 + 0.008, y + 0.31, b * 0.13 + 0.008); mb.box(-0.14, y + 0.3, -0.14, 0.14, y + 0.32, 0.14, { bottom: true }); }
  else if (s === 'globe') { ib.m(L.METAL, 0, F_GLASS).hex(o.metal || '#c8a860'); mb.lathe(0, y + 0.25, 0, [[0.045, 0], [0.04, 0.03], [0.01, 0.05]], 12); t.mat(L.WHITE, 1.5, F_ALWAYS, 0).hex(o.col || '#fff4e0').lathe(0, y, 0, [[0.001, 0], [0.043, 0.006], [0.082, 0.024], [0.114, 0.053], [0.134, 0.09], [0.14, 0.13], [0.134, 0.17], [0.114, 0.207], [0.082, 0.235], [0.05, 0.255]], 22, { caps: 0 }); }
  else if (s === 'bulb') { ib.m(L.METAL).hex('#b89050'); mb.lathe(0, y + 0.13, 0, [[0.019, 0], [0.022, 0.015], [0.022, 0.06], [0.008, 0.075]], 10); t.mat(L.WHITE, 2.0, F_ALWAYS, 0).hex(warm).lathe(0, y, 0, [[0.001, 0], [0.032, 0.012], [0.05, 0.05], [0.042, 0.09], [0.019, 0.13]], 12, { caps: 0 }); }
  else {
    const P = s === 'drum' ? [[0.24, 0], [0.24, 0.22], [0.02, 0.225]] : s === 'dome' ? [[0.23, 0], [0.222, 0.06], [0.18, 0.13], [0.1, 0.175], [0.02, 0.19]] : [[0.2, 0], [0.175, 0.05], [0.09, 0.14], [0.05, 0.2], [0.02, 0.22]];
    ib.m(o.layer ?? L.METAL, 0, o.layer === undefined ? F_GLASS : 0).hex(col); mb.lathe(0, y, 0, P, 18, { caps: 0 });
    // the pale inside of the shade
    ib.m(L.PAINT, 0.5, F_ALWAYS).hex(o.inside || '#fff4e0'); mb.lathe(0, y + 0.002, 0, P.map(([q, h]) => [Math.max(0.001, q - 0.005), h]).reverse(), 18, { caps: 0 });
    t.mat(L.WHITE, 2.4, F_ALWAYS, 0).hex(warm).blob(0, y + 0.07, 0, 0.04, 0.045, 0.04, 9, 6, 0, 1);
  }
  if (o.light !== false) p.light(0, y - 0.08, 0, typeof o.light === 'string' ? o.light : '#ffe0b0', o.i ?? 1.1, o.range ?? 4.2, { grp: o.grp });
  p.end();
}

// ---------------------------------------------------------------- green things
// kinds: 'leafy' | 'tall' | 'fern' | 'cactus' | 'monstera' | 'bonsai' | 'sansevieria'
// (its leaves reach no further than cap from the middle, and turn up before a wall)
export function plant(ib, x, z, s = 1, kind = 'leafy', cap = 0.36 + 0.06 * s) {
  const rng = ib.rng, turn = rng.range(0, 6), p = ib.at(x, z, 0), mb = ib.mb, R = roomAt(ib, x, z);
  const far = (ax, az, t) => { const c = Math.cos(t), q = Math.sin(t), wx = x + ax, wz = z + az; return Math.max(0.03, Math.min(cap - (ax * c + az * q), c > 0.02 ? (R.x1 - 0.025 - wx) / c : c < -0.02 ? (R.x0 + 0.025 - wx) / c : 9, q > 0.02 ? (R.z1 - 0.025 - wz) / q : q < -0.02 ? (R.z0 + 0.025 - wz) / q : 9)); };
  const soft = mb.soft; mb.soft = 0;
  const pot = rng.pick(['#e8e4dc', '#3a3a3e', '#b0603a', '#c8c0b0', '#7a8a86']);
  ib.m(kind === 'bonsai' ? L.WHITE_GLOSS : L.CONCRETE).hex(pot);
  const ph = kind === 'bonsai' ? 0.08 : 0.32 * s, pr = kind === 'bonsai' ? 0.15 : 0.19 * s;
  mb.lathe(0, 0, 0, [[pr * 0.72, 0], [pr * 0.8, 0.012], [pr * 0.96, ph * 0.8], [pr * 1.05, ph * 0.86], [pr * 1.05, ph], [pr * 0.92, ph], [pr * 0.9, ph - 0.03]], 16, { caps: 0 });
  ib.m(L.PAINT).hex('#3a2a1c'); mb.disc(0, ph - 0.03, 0, pr * 0.9, 14);
  const green = rng.pick(['#4a7a34', '#3f6b2e', '#5a8a3e', '#2f5a28', '#6a8a4a']);
  // one leaf: a bent, pointed blade from (ax, ay, az) in direction t, len long and wd wide
  const leaf = (ax, ay, az, t0, len, wd, up, droop, c) => {
    const t = t0 + turn, lim = far(ax, az, t), go = len * Math.cos(up * 0.7);
    if (go > lim) { up = Math.min(1.42, up + (1 - lim / go) * 0.9); len = Math.min(len, lim / Math.max(0.12, Math.cos(up * 0.7))); wd = Math.min(wd, lim * 0.5 + 0.015); }
    ib.m(L.FOLIAGE).hex(c); const n = 4, ct = Math.cos(t), st = Math.sin(t);
    mb.grow((n + 1) * 4, n * 12); const b0 = mb.n;
    for (const sd of [1, -1]) for (let i = 0; i <= n; i++) {
      const q = i / n, w = wd * Math.sin(Math.PI * Math.min(0.98, 0.12 + q * 0.88)) * (1 - q * 0.25), dd = len * q * Math.cos(up * (1 - q * 0.3)), yy = ay + len * (Math.sin(up) * q - droop * q * q);
      const ny = 0.86 * sd, k = 0.5 * q * sd;
      mb.vert(ax + ct * dd - st * w, yy + w * 0.18, az + st * dd + ct * w, -ct * k, ny, -st * k, 0, q); mb.vert(ax + ct * dd + st * w, yy + w * 0.18, az + st * dd - ct * w, -ct * k, ny, -st * k, 1, q);
    }
    for (let i = 0; i < n; i++) { const a = b0 + i * 2, d = b0 + (n + 1) * 2 + i * 2; mb.tri(a, a + 3, a + 1); mb.tri(a, a + 2, a + 3); mb.tri(d, d + 1, d + 3); mb.tri(d, d + 3, d + 2); }
  };
  if (kind === 'cactus') {
    ib.m(L.FOLIAGE).hex('#4a7a44'); mb.lathe(0, ph - 0.03, 0, [[0.05 * s, 0], [0.075 * s, 0.1 * s], [0.08 * s, 0.4 * s], [0.06 * s, 0.55 * s], [0, 0.6 * s]], 9);
    mb.tube([[0.06 * s, ph + 0.2 * s, 0], [0.16 * s, ph + 0.22 * s, 0], [0.18 * s, ph + 0.32 * s, 0], [0.18 * s, ph + 0.42 * s, 0]], 0.035 * s, 7);
  } else if (kind === 'sansevieria') { for (let k = 0; k < 11; k++) { const t = rng.range(0, 6.28), q = rng.range(0, pr * 0.5); leaf(Math.cos(t + turn) * q, ph - 0.03, Math.sin(t + turn) * q, t, rng.range(0.45, 0.75) * s, 0.03 * s, 1.42, 0.02, rng.pick(['#5a7a44', '#6a8a4a', '#4a6a3a'])); } }
  else if (kind === 'bonsai') {
    ib.m(L.BARK).hex('#5a4030'); mb.tube([[0, ph - 0.03, 0], [0.05, ph + 0.08, 0.01], [-0.01, ph + 0.17, 0], [0.05, ph + 0.26, 0.01]], (q) => 0.02 - q * 0.011, 6);
    ib.m(L.FOLIAGE).hex('#3f6b2e'); for (const [bx, by, br] of [[0.11, 0.17, 0.09], [-0.08, 0.22, 0.08], [0.05, 0.31, 0.1]]) mb.blob(bx, ph + by, 0, br, br * 0.5, br * 0.9, 8, 5, 0.12, rng.int(1, 99));
  } else if (kind === 'tall') {
    // a fiddle-leaf or rubber tree: a stem and big leaves all the way up
    const H = 1.45 * s; ib.m(L.BARK).hex('#5a4634'); mb.tube([[0, ph - 0.03, 0], [0.02 * s, ph + H * 0.3, 0.01], [-0.01, ph + H * 0.65, 0.02], [0.02, ph + H * 0.92, 0]], (q) => 0.02 * s * (1 - q * 0.6), 6);
    for (let k = 0; k < 24; k++) { const q = 0.28 + 0.72 * (k / 24); leaf(0, ph + H * 0.92 * q, 0, k * 2.4 + rng.range(-0.3, 0.3), rng.range(0.24, 0.34) * s * (1.1 - q * 0.35), 0.075 * s, 0.75, 0.55, k % 3 ? green : shade(green, 1.15)); }
  } else if (kind === 'monstera') {
    for (let k = 0; k < 11; k++) { const t0 = k * 2.4 + rng.range(-0.2, 0.2), t = t0 + turn, hh = rng.range(0.25, 0.6) * s, q = Math.min(rng.range(0.1, 0.24) * s, far(0, 0, t) * 0.5); ib.m(L.FOLIAGE).hex('#5a7a4a'); mb.tube([[0, ph - 0.03, 0], [Math.cos(t) * q * 0.5, ph + hh * 0.7, Math.sin(t) * q * 0.5], [Math.cos(t) * q, ph + hh, Math.sin(t) * q]], 0.006 * s, 4); leaf(Math.cos(t) * q, ph + hh, Math.sin(t) * q, t0, 0.32 * s, 0.14 * s, 0.35, 0.5, k % 2 ? green : shade(green, 0.86)); }
  } else {
    const n = kind === 'fern' ? 26 : 18; for (let k = 0; k < n; k++) leaf(0, ph - 0.02, 0, k * 2.4, rng.range(0.32, 0.55) * s, (kind === 'fern' ? 0.032 : 0.055) * s, rng.range(0.7, 1.3), rng.range(0.5, 0.95), k % 3 ? green : shade(green, 1.18));
  }
  mb.soft = soft;
  p.solid(-pr, 0, -pr, pr, Math.max(0.4, ph + 0.1), pr);
  { const e = Math.min(cap, 0.3 * s); p.take(-e, -e, e, e); }
  p.end();
}

// ---------------------------------------------------------------- clothes
// one garment on a hanger in the plane x = cx, hanging from height y at depth cz; w wide
// kinds: 'tee' | 'shirt' | 'hoodie' | 'jacket' | 'coat' | 'dress' | 'trousers' | 'skirt'
export function garment(ib, cx, y, cz, kind, col, o = {}) {
  const mb = ib.mb, W = { tee: 0.22, shirt: 0.23, hoodie: 0.25, jacket: 0.24, coat: 0.24, dress: 0.2, trousers: 0.15, skirt: 0.17 }[kind], len = o.len ?? { tee: 0.62, shirt: 0.7, hoodie: 0.64, jacket: 0.62, coat: 1.05, dress: 0.98, trousers: 0.98, skirt: 0.6 }[kind], t = o.t ?? (kind === 'hoodie' || kind === 'jacket' || kind === 'coat' ? 0.028 : 0.014);
  // outline from the collar down one side: [half width, height below the hanger, thickness]
  const P = kind === 'trousers' ? [[0.13, 0.05, 1], [0.14, 0.1, 1], [0.15, len * 0.5, 0.9], [0.13, len, 0.7]]
    : kind === 'skirt' ? [[0.12, 0.05, 1], [0.13, 0.1, 1], [0.2, len, 1.1]]
      : kind === 'dress' ? [[0.05, 0.02, 0.5], [W * 0.9, 0.09, 1], [W * 0.82, 0.32, 1], [W * 0.7, 0.42, 1], [W * 1.2, len, 1.2]]
        : [[0.06, 0.02, 0.6], [W * 0.95, 0.085, 1], [W, 0.16, 1], [W * 0.93, len * 0.55, 1.05], [W * 0.95, len, 1.1]];
  ib.m(o.layer ?? FAB).hex(col);
  // two soft faces and the narrow sides (a flat lens in section)
  const n = P.length, seg = 8, m = seg + 1; mb.grow(n * m, (n - 1) * seg * 6); const b0 = mb.n;
  for (const [hw, dy, k] of P) for (let i = 0; i <= seg; i++) { const g = (i / seg) * PI * 2, c = Math.cos(g), s = Math.sin(g), nx = c, nz = s * (t / hw) * 0.6, l = Math.hypot(nx, nz); mb.vert(cx + Math.sign(c) * Math.pow(Math.abs(c), 0.7) * t * k, y - dy, cz + s * hw, nx / l, 0.08, nz / l, i / seg, dy); }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) { const q = b0 + j * m + i; mb.tri(q, q + 1, q + m); mb.tri(q + 1, q + m + 1, q + m); }
  if (kind !== 'trousers' && kind !== 'skirt' && kind !== 'dress') {
    // sleeves
    const sl = kind === 'tee' ? 0.2 : len > 0.9 ? 0.6 : 0.52;
    for (const s of [-1, 1]) mb.rod(cx, y - 0.1, cz + s * W * 0.88, cx, y - 0.1 - sl, cz + s * (W * 0.88 + (kind === 'tee' ? 0.1 : 0.05)), t * 1.7, t * 1.25, 7);
    if (kind === 'hoodie') mb.pad(cx - t * 1.6, y - 0.1, cz - 0.09, cx + t * 1.6, y + 0.02, cz + 0.09, 0.03);
    if (kind === 'shirt' || kind === 'coat' || kind === 'jacket') { ib.m(o.layer ?? FAB).hex(shade(col, 1.12)); mb.torus(cx, y - 0.03, cz, 0.062, 0.014, 10, 5); }
  }
  ib.m(L.METAL).hex('#b8b8b4');
  mb.rod(cx, y - 0.02, cz, cx, y + 0.045, cz, 0.0025, 0.0025, 4, false);
}
const GARB = ['tee', 'shirt', 'hoodie', 'jacket', 'shirt', 'tee', 'coat', 'trousers', 'dress'];
// a rail of hanging clothes, back at z = 0. o: { wall, pal, long, kinds, metal, text, faceOut, dense }
export function clothesRail(ib, x, z, a, w, h = 1.45, o = {}) {
  const rng = ib.rng, p = ib.at(x, z, a), mb = ib.mb, hw = w / 2, cz = 0.3;
  const pal = o.pal || ['#e8e4dc', '#2a2a30', '#3a5a8a', '#8a2a2a', '#c8b89a', '#4a5a3a', '#d87a5a', '#9aa0a8', '#6a4a8a', '#f0c84a'];
  ib.m(L.METAL, 0, F_GLASS).hex(o.metal || '#c8c8c4');
  mb.rod(-hw, h, cz, hw, h, cz, 0.0125, 0.0125, 8);
  if (o.wall) for (const xx of [-hw + 0.02, hw - 0.02]) { mb.rod(xx, h, 0, xx, h, cz, 0.011, 0.011, 6); mb.lathe(xx, h - 0.02, 0.006, [[0.028, 0], [0.03, 0.02], [0.028, 0.04]], 10); }
  else if (o.ceiling) for (const xx of [-hw + 0.02, hw - 0.02]) mb.rod(xx, h, cz, xx, ib.r.y1 - ib.r.y0, cz, 0.009, 0.009, 6);
  else for (const xx of [-hw, hw]) { mb.rod(xx, h, cz, xx, 0.03, cz, 0.0125, 0.0125, 7, false); mb.rod(xx, 0.03, cz - 0.27, xx, 0.03, cz + 0.27, 0.012, 0.012, 7); }
  const kinds = o.kinds || (o.long ? ['coat', 'dress', 'coat', 'trousers'] : GARB), maxLen = h - 0.12;
  let kind = rng.pick(kinds), c = rng.pick(pal), left = rng.int(2, 6);
  const step = o.dense ?? 0.066;
  for (let xx = -hw + 0.07; xx < hw - 0.06; xx += step * rng.range(0.85, 1.25)) {
    // runs of the same piece, sizes together, as a shop hangs them
    if (left-- <= 0) { kind = rng.pick(kinds); c = rng.pick(pal); left = rng.int(2, 6); xx += rng.range(0.01, 0.06); if (xx > hw - 0.06) break; }
    garment(ib, xx, h - 0.045, cz, kind, rng.chance(0.85) ? c : rng.pick(pal), { layer: o.layer, len: kind === 'coat' || kind === 'dress' || kind === 'trousers' ? Math.min(maxLen, { coat: 1.05, dress: 0.98, trousers: 0.98 }[kind]) : undefined });
  }
  p.solid(-hw, 0.2, cz - 0.24, hw, h, cz + 0.24);
  p.take(-hw - 0.05, 0, hw + 0.05, cz + 0.3);
  p.item(0, 1.1, cz + 0.55, { label: 'Browse the rail', text: o.text || rng.pick(['Shirts, a few jackets, a coat in your size that you put back.', 'Soft cotton tees in every colour. The tags are hand-written.', 'Wool and corduroy. Someone has hung them by colour.']), r: Math.max(1.1, hw) });
  p.end();
}
// stacks of folded clothes on a surface at height y (part frame centred on it), w x d
export function foldStacks(ib, w, d, y, pal, o = {}) {
  const mb = ib.mb, rng = ib.rng, sw = o.sw ?? 0.29, sd = o.sd ?? 0.33, nx = Math.max(1, Math.floor(w / (sw + 0.05))), nz = Math.max(1, Math.floor(d / (sd + 0.04)));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const cx = (i + 0.5) * (w / nx) - w / 2, cz = (j + 0.5) * (d / nz) - d / 2, n = rng.int(o.min ?? 2, o.max ?? 6), base = rng.pick(pal);
    let yy = y;
    for (let k = 0; k < n; k++) { const t = rng.range(0.024, 0.036), jx = rng.range(-0.006, 0.006); ib.m(FAB).hex(o.same === false || rng.chance(0.25) ? rng.pick(pal) : base); mb.pad(cx - sw / 2 + jx, yy, cz - sd / 2, cx + sw / 2 + jx, yy + t, cz + sd / 2, t * 0.48, { k: 1 }); yy += t; }
  }
}
export function foldTable(ib, x, z, w = 1.4, d = 0.8, kind = 'clothes', o = {}) {
  const rng = ib.rng, h = table(ib, x, z, w, d, { col: o.col || '#c8b8a0', top: o.top ?? L.WOOD, h: o.h ?? 0.8, leg: o.leg, woodLegs: o.woodLegs, thick: o.thick });
  const p = ib.at(x, z, 0, ib.r.y0 + h), mb = ib.mb;
  if (kind === 'clothes') foldStacks(ib, w - 0.12, d - 0.1, 0, o.pal || ['#e8e4dc', '#2a2a30', '#3a5a8a', '#8a2a2a', '#c8b89a', '#d8c8e8', '#4a6a4a'], o);
  else for (let xx = -w / 2 + 0.16; xx < w / 2 - 0.1; xx += rng.range(0.2, 0.32)) for (let zz = -d / 2 + 0.16; zz < d / 2 - 0.1; zz += 0.28) {
    const q = rng.next();
    if (q < 0.3) vase(mb, ib, rng, xx, 0, zz, rng.range(0.12, 0.26));
    else if (q < 0.55) { ib.m(L.PAINT).hex(rng.pick(BOOKS)); mb.softBox(xx - 0.09, 0, zz - 0.12, xx + 0.09, rng.range(0.05, 0.13), zz + 0.12, 0.004, 31, 1, 1); }
    else if (q < 0.8) { ib.m(L.METAL, 0, F_GLASS).hex(rng.pick(['#3a3a3a', '#b08a50', '#8a8a86'])); mb.lathe(xx, 0, zz, [[0.05, 0], [0.085, 0.03], [0.09, 0.08], [0.05, 0.13], [0.03, 0.135], [0.03, 0.15], [0.01, 0.16]], 12); }
  }
  p.item(0, 0.2, d / 2 + 0.3, { label: 'Look through the table', text: o.text || (kind === 'clothes' ? 'Folded knitwear and tees. You refold one you picked up.' : 'Old things: a tin robot, a camera, records, a cast-iron kettle.'), r: 1.1 });
  p.end();
}

// Mannequin standing at (x, z) facing a. o: { outfit: 'tee' | 'coat' | 'dress' | 'suit' | 'street', skin, col2, headless, y }
export function mannequin(ib, x, z, a, col = '#2a2a30', o = {}) {
  const y0 = o.y ?? ib.r.y0, p = ib.at(x, z, a, y0), mb = ib.mb, rng = ib.rng, outfit = o.outfit || rng.pick(['tee', 'coat', 'street', 'dress']);
  const skin = o.skin || '#e8e2da', c2 = o.col2 || rng.pick(['#2a2a30', '#3a5a8a', '#c8b89a', '#e8e4dc', '#5a5a50']);
  ib.m(L.METAL, 0, F_GLASS).hex('#c8c8c4'); mb.lathe(0, 0, -0.03, [[0.17, 0], [0.17, 0.008], [0.01, 0.014]], 18);
  const leg = (s, m) => { ib.m(m.l ?? FAB).hex(m.c); mb.tube([[s * 0.085, 0.9, 0], [s * 0.1, 0.5, 0.015 * s], [s * 0.105, 0.1, -0.01]], (q) => (m.w ?? 0.07) - q * (m.taper ?? 0.02), 8); };
  const shoe = (s) => { ib.m(L.PAINT).hex(outfit === 'street' ? '#f4f4f0' : '#1a1a1c'); mb.pad(s * 0.105 - 0.045, 0.008, -0.08, s * 0.105 + 0.045, 0.1, 0.17, 0.04); };
  const body = (P, c, l) => { ib.m(l ?? FAB).hex(c); mb.lathe(0, 0, 0, P, 14, { caps: 0, sz: 0.62 }); };
  if (outfit === 'dress') { for (const s of [-1, 1]) { leg(s, { c: skin, l: L.WHITE_GLOSS, w: 0.05 }); shoe(s); } body([[0.27, 0.48], [0.22, 0.75], [0.125, 1.08], [0.165, 1.28], [0.15, 1.4], [0.07, 1.46]], col, o.layer); }
  else {
    for (const s of [-1, 1]) { leg(s, { c: c2, w: outfit === 'street' ? 0.1 : 0.075, taper: outfit === 'street' ? 0.012 : 0.022 }); shoe(s); }
    if (outfit === 'coat') body([[0.225, 0.52], [0.205, 0.9], [0.175, 1.08], [0.21, 1.3], [0.2, 1.41], [0.08, 1.48]], col, o.layer);
    else if (outfit === 'suit') body([[0.195, 0.8], [0.17, 1.05], [0.215, 1.3], [0.205, 1.41], [0.075, 1.48]], col, o.layer);
    else body([[outfit === 'street' ? 0.225 : 0.19, 0.84], [outfit === 'street' ? 0.225 : 0.175, 1.05], [0.21, 1.3], [0.195, 1.41], [0.075, 1.475]], col, o.layer);
  }
  // arms: sleeves in the garment's cloth, one hand on the hip now and then
  const bent = rng.chance(0.35);
  for (const s of [-1, 1]) {
    const hip = bent && s > 0, pts = hip ? [[0.19, 1.39, 0], [0.33, 1.14, -0.03], [0.17, 0.98, 0.06]] : [[s * 0.19, 1.39, 0], [s * 0.255, 1.12, 0], [s * 0.255, 0.86, 0.05]];
    const bare = outfit === 'dress' || outfit === 'tee';
    if (bare) { ib.m(o.layer ?? FAB).hex(col); mb.rod(pts[0][0], pts[0][1], pts[0][2], pts[0][0] * 1.17, 1.24, 0, 0.062, 0.058, 8); ib.m(L.WHITE_GLOSS).hex(skin); mb.tube(pts, (q) => 0.04 - q * 0.013, 7); }
    else { ib.m(o.layer ?? FAB).hex(col); mb.tube(pts, (q) => 0.062 - q * 0.014, 8); ib.m(L.WHITE_GLOSS).hex(skin); mb.blob(pts[2][0], pts[2][1] - 0.04, pts[2][2], 0.032, 0.06, 0.03, 7, 4, 0, 1); }
  }
  ib.m(L.WHITE_GLOSS).hex(skin);
  mb.lathe(0, 1.44, 0, [[0.055, 0], [0.045, 0.05], [0.045, 0.1]], 10);
  if (!o.headless) { mb.blob(0, 1.66, 0.008, 0.078, 0.112, 0.093, 12, 8, 0, 1); if (outfit === 'street' && rng.chance(0.5)) { ib.m(FAB).hex(c2); mb.lathe(0, 1.69, 0, [[0.09, 0], [0.092, 0.04], [0.07, 0.085], [0, 0.1]], 14); } }
  p.solid(-0.22, 0, -0.18, 0.22, 1.75, 0.18); p.take(-0.3, -0.28, 0.3, 0.28);
  p.end();
}

// a pair of shoes at (px, py, pz) in the current part frame, toes toward +z. kind: 'sneaker' | 'boot' | 'leather' | 'heel'
export function shoes(ib, px, py, pz, kind, col, o = {}) {
  const mb = ib.mb, s0 = o.s ?? 1, sole = o.sole || (kind === 'sneaker' ? '#f4f4f0' : '#2a1e16');
  for (const s of o.one ? [0] : [-1, 1]) {
    const cx = px + s * 0.052 * s0;
    ib.m(L.PAINT).hex(sole); mb.pad(cx - 0.042 * s0, py, pz - 0.12 * s0, cx + 0.042 * s0, py + (kind === 'sneaker' ? 0.03 : 0.018) * s0, pz + 0.14 * s0, 0.013 * s0, { k: 1 });
    ib.m(o.layer ?? L.PAINT).hex(col); mb.pad(cx - 0.038 * s0, py + 0.02 * s0, pz - 0.115 * s0, cx + 0.038 * s0, py + 0.075 * s0, pz + 0.13 * s0, 0.032 * s0, { k: 2 });
    mb.pad(cx - 0.036 * s0, py + 0.04 * s0, pz - 0.115 * s0, cx + 0.036 * s0, py + (kind === 'boot' ? 0.24 : kind === 'sneaker' ? 0.12 : 0.09) * s0, pz + 0.01 * s0, 0.03 * s0, { k: 1 });
    if (kind === 'sneaker' && o.stripe) { ib.m(L.PAINT).hex(o.stripe); mb.softBox(cx - 0.041 * s0, py + 0.045 * s0, pz - 0.05 * s0, cx + 0.041 * s0, py + 0.06 * s0, pz + 0.05 * s0, 0.003, 63, 1, 1); }
  }
}
// a handbag at (px, py, pz) in the current part frame, facing +z
export function handbag(ib, px, py, pz, col, o = {}) {
  const mb = ib.mb, w = (o.w ?? 0.26) / 2, h = o.h ?? 0.18, d = (o.d ?? 0.1) / 2;
  ib.m(o.layer ?? L.PAINT).hex(col);
  mb.pad(px - w, py, pz - d, px + w, py + h, pz + d, 0.028, { side: 0.008 });
  mb.pad(px - w * 0.96, py + h * 0.42, pz + d - 0.01, px + w * 0.96, py + h + 0.004, pz + d + 0.012, 0.01, { k: 1 });
  mb.torus(px, py + h - 0.01, pz, w * 0.62, 0.0065, 12, 6, { up: true, a0: 0, a1: PI, k: o.long ? 1.7 : 1 });
  ib.m(L.METAL, 0, F_GLASS).hex(o.metal || '#c8a050'); mb.softBox(px - 0.014, py + h * 0.42, pz + d + 0.01, px + 0.014, py + h * 0.56, pz + d + 0.018, 0.003, 63, 1, 1);
}

// ---------------------------------------------------------------- screens and small things
// A television on a wall or a stand: y is the bottom edge
// (foot: how far its two feet reach down to what it stands on)
export function tv(ib, x, z, a, y, w = 0.9, key = 'tv', foot = 0) {
  const p = ib.at(x, z, a), mb = ib.mb, h = w * 0.565;
  if (foot) { ib.m(L.METAL).hex('#2a2a2c'); for (const s of [-1, 1]) { mb.rod(s * w * 0.3, y + 0.012, 0.012, s * w * 0.34, y - foot + 0.006, 0.09, 0.007, 0.007, 6); mb.rod(s * w * 0.3, y + 0.012, 0.012, s * w * 0.34, y - foot + 0.006, -0.07, 0.007, 0.007, 6); } }
  ib.m(L.PAINT, 0, F_GLASS).hex('#121214');
  mb.pad(-w / 2, y, 0, w / 2, y + h, 0.035, 0.008, { k: 1 });
  ib.m(L.PAINT).hex('#1a1a1c'); mb.pad(-w * 0.3, y + h * 0.15, -0.005, w * 0.3, y + h * 0.7, 0.02, 0.008, { k: 1 });
  const t = ib.tb(key); let zz = 0.0365;
  // a programme on the screen, in flat shapes one behind the other (0..1 across, 0..1 up)
  const X = (f) => -w / 2 + 0.012 + (w - 0.024) * f, Y = (f) => y + 0.012 + (h - 0.024) * f, asp = (w - 0.024) / (h - 0.024);
  const poly = (c, P, e = 0.85) => { let A = 0; for (let k = 0; k < P.length; k++) { const [x1, y1] = P[k], [x2, y2] = P[(k + 1) % P.length]; A += x1 * y2 - x2 * y1; } if (A < 0) P = P.slice().reverse(); t.mat(L.WHITE, e, F_ALWAYS, 0).hex(c); const n = P.length, V = (k) => [X(P[k][0]), Y(P[k][1]), zz]; for (let k = 1; k < n - 1; k += 2) t.quad(...V(0), ...V(k), ...V(k + 1), ...V(min(k + 2, n - 1))); zz += 0.0005; };
  const box = (c, x0, y0, x1, y1, e) => poly(c, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], e);
  const disc = (c, x0, y0, r, e, k = 1, a0 = 0, a1 = PI * 2) => poly(c, Array.from({ length: 15 }, (_, i) => { const q = a0 + (a1 - a0) * i / 14; return [clamp(x0 + Math.cos(q) * r / asp, 0, 1), clamp(y0 + Math.sin(q) * r * k, 0, 1)]; }), e);
  const person = (x0, coat, skin, hair, k = 1) => { disc(hair, x0, 0.62, 0.135 * k, 0.6, 1.12); poly(coat, [[x0 - 0.13 * k, 0.16], [x0 + 0.13 * k, 0.16], [x0 + 0.12 * k, 0.38], [x0 + 0.05 * k, 0.45], [x0 - 0.05 * k, 0.45], [x0 - 0.12 * k, 0.38]]); poly('#f4f0ea', [[x0, 0.24], [x0 + 0.03 * k, 0.45], [x0 - 0.03 * k, 0.45]]); disc(skin, x0, 0.565, 0.1 * k, 0.8, 1.2); poly(hair, [[x0 - 0.062 * k, 0.6], [x0 - 0.02 * k, 0.645], [x0 + 0.062 * k, 0.63], [x0 + 0.05 * k, 0.71], [x0 - 0.045 * k, 0.72]], 0.6); };
  const strip = (c, c2) => { box(c, 0, 0.03, 1, 0.17); box(c2, 0.03, 0.05, 0.17, 0.15); box('#2a2a30', 0.21, 0.115, 0.7, 0.14); box('#6a6a72', 0.21, 0.065, 0.56, 0.085); }, u = ib.rng.pick([0, 1, 2, 3]);
  // (the news with two at a desk, the weather, a lake with mountains, a cookery programme)
  if (u === 0) { box('#1c3a6a', 0, 0, 1, 1, 0.7); box('#3a6aa8', 0.56, 0.5, 0.96, 0.92); poly('#7ab0d8', [[0.56, 0.5], [0.96, 0.5], [0.96, 0.62], [0.8, 0.74], [0.7, 0.64], [0.56, 0.7]]); person(0.24, '#2a2c38', '#e8b894', '#1c1614'); person(0.5, '#a83a4a', '#f0c8a8', '#3a261c'); poly('#d8d4cc', [[0, 0], [1, 0], [1, 0.2], [0, 0.26]]); strip('#f0ece4', '#c8283a'); }
  else if (u === 1) { box('#6aa8d8', 0, 0, 1, 1); poly('#5a9a5a', [[0.36, 0.2], [0.52, 0.24], [0.62, 0.44], [0.8, 0.6], [0.9, 0.86], [0.78, 0.9], [0.66, 0.68], [0.48, 0.52], [0.38, 0.36]]); for (const [a1, b1] of [[0.44, 0.36], [0.68, 0.62], [0.84, 0.8]]) { disc('#f8c23a', a1, b1, 0.07, 1); } disc('#f4f4f4', 0.72, 0.58, 0.05, 0.95, 0.8); person(0.17, '#e8e0d0', '#f0c8a8', '#2a1c16', 1.05); strip('#f0ece4', '#2a6ab0'); }
  else if (u === 2) { box('#f0b08a', 0, 0.4, 1, 1); disc('#fff0c8', 0.7, 0.66, 0.1, 1); poly('#7a6a94', [[0.26, 0.4], [0, 0.4], [0.26, 0.78], [0.42, 0.56], [0.62, 0.4]], 0.7); poly('#f4eef0', [[0.2, 0.692], [0.26, 0.78], [0.32, 0.698], [0.27, 0.715]], 0.8); poly('#54507a', [[0.8, 0.4], [0.3, 0.4], [0.58, 0.62], [0.8, 0.5], [1, 0.58], [1, 0.4]], 0.6); box('#5a7aa0', 0, 0, 1, 0.4, 0.75); poly('#f0c8a0', [[0.6, 0.1], [0.8, 0.1], [0.73, 0.4], [0.67, 0.4]], 0.7); poly('#26304a', [[0.2, 0.17], [0.38, 0.17], [0.42, 0.22], [0.16, 0.22]], 0.5); poly('#26304a', [[0.27, 0.22], [0.3, 0.22], [0.3, 0.36], [0.28, 0.36]], 0.5); }
  else { box('#e8d8b8', 0, 0, 1, 1, 0.8); box('#b86a3a', 0, 0.72, 1, 0.78, 0.7); for (let k = 0; k < 4; k++) disc(['#c8503a', '#e8c04a', '#5a8a5a', '#d88a4a'][k], 0.58 + k * 0.11, 0.84, 0.05, 0.8); person(0.27, '#f4f4f0', '#e8b894', '#2a1c16', 1.1); box('#9a6a42', 0, 0, 1, 0.27, 0.7); disc('#30404a', 0.7, 0.36, 0.19, 0.6, 0.75, PI, PI * 2); poly('#e8a040', [[0.605, 0.36], [0.795, 0.36], [0.75, 0.42], [0.65, 0.42]]); disc('#6a9a4a', 0.68, 0.4, 0.03, 0.8); strip('#f0ece4', '#d8722a'); }
  p.item(0, y + h / 2, 0.6, { label: 'Television', act: 'toggle', key, r: 1.3, on: 'It mutters a late-night variety show.', off: 'The screen goes dark.' });
  p.end();
}
// a laptop, open, on a surface at height y (room heights), facing local angle a
export function laptop(ib, x, z, a, y, o = {}) {
  const p = ib.at(x, z, a, y), mb = ib.mb; ib.m(L.METAL, 0, F_GLASS).hex(o.col || '#b8bcc0');
  mb.pad(-0.16, 0, -0.11, 0.16, 0.014, 0.11, 0.006, { k: 1 }); mb.quad(-0.16, 0.012, 0.105 - 0.215, 0.16, 0.012, 0.105 - 0.215, 0.16, 0.212, -0.17, -0.16, 0.212, -0.17); mb.quad(0.16, 0.012, -0.115, -0.16, 0.012, -0.115, -0.16, 0.212, -0.175, 0.16, 0.212, -0.175);
  ib.m(L.WHITE, 0.9, F_ALWAYS).hex(o.screen || '#dfe8f4'); mb.quad(-0.148, 0.025, -0.1125, 0.148, 0.025, -0.1125, 0.148, 0.2, -0.165, -0.148, 0.2, -0.165);
  ib.m(L.PAINT).hex('#2a2a2c'); mb.quad(-0.14, 0.0148, 0.03, 0.14, 0.0148, 0.03, 0.14, 0.0148, -0.085, -0.14, 0.0148, -0.085); p.end();
}

// ---------------------------------------------------------------- bathroom
export function toilet(ib, x, z, a, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb; ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#f6f6f4');
  mb.lathe(0, 0, 0.42, [[0.13, 0], [0.14, 0.02], [0.13, 0.12], [0.16, 0.28], [0.185, 0.37], [0.19, 0.395]], 18, { sz: 1.25 });
  mb.pad(-0.19, 0.2, 0, 0.19, 0.78, 0.19, 0.03); mb.pad(-0.2, 0.76, -0.0, 0.2, 0.81, 0.205, 0.02, { k: 1 });
  mb.lathe(0, 0.395, 0.42, [[0.195, 0], [0.2, 0.012], [0.195, 0.03], [0.16, 0.036], [0, 0.038]], 18, { sz: 1.25 });
  ib.m(L.PAINT).hex('#e0e4e8'); mb.pad(0.2, 0.38, 0.25, 0.28, 0.44, 0.52, 0.015, { k: 1 });
  ib.m(L.METAL, 0, F_GLASS).hex('#c8c8c8'); mb.rod(0.2, 0.68, 0.1, 0.24, 0.68, 0.1, 0.008, 0.008, 6);
  p.solid(-0.2, 0, 0, 0.2, 0.8, 0.66); p.take(-0.25, 0, 0.25, 0.95);
  p.item(0, 0.7, 0.8, { label: 'Toilet', text: o.text || 'The seat is warm. The control panel has eleven buttons and one of them plays the sound of a stream.', r: 0.9 }); p.end();
}
export function vanity(ib, x, z, a, w = 0.75, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, hw = w / 2; ib.m(o.layer ?? L.PAINT).hex(o.col || '#e8e4dc');
  mb.softBox(-hw, 0.06, 0, hw, 0.74, 0.46, 0.008, 47, 1, 1); ib.m(L.PAINT).hex('#3a3a3a'); mb.box(-hw + 0.03, 0, 0.03, hw - 0.03, 0.06, 0.4);
  ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#f8f8f6'); mb.rbox(-hw - 0.01, 0.74, 0, hw + 0.01, 0.79, 0.5, 0.05, 3, 0.012, true);
  mb.lathe(0, 0.79, 0.26, [[0.19, 0], [0.2, 0.012], [0.185, 0.012], [0.14, -0.03], [0, -0.045]], 18, { caps: 0 });
  ib.m(L.METAL, 0, F_GLASS).hex('#d0d4d8'); mb.tube([[0, 0.79, 0.06], [0, 0.94, 0.06], [0, 0.98, 0.1], [0, 0.95, 0.17]], 0.011, 7);
  // the mirror and a lit shelf above it
  ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex('#aab6ba'); mb.pad(-hw + 0.03, 1.05, 0, hw - 0.03, 1.78, 0.02, 0.008, { k: 1 });
  ib.m(L.WHITE, 1.5, F_ALWAYS).hex('#fff8ec'); mb.softBox(-hw + 0.08, 1.82, 0.01, hw - 0.08, 1.87, 0.06, 0.01, 63, 1, 1);
  const rng = ib.rng; for (let k = 0; k < 4; k++) { ib.m(L.WHITE_GLOSS).hex(rng.pick(['#8ac8d8', '#f4c8d8', '#e8e4dc', '#6a9a6a', '#d8a040'])); const xx = -hw + 0.08 + k * 0.055; mb.lathe(xx, 0.79, 0.07, [[0.018, 0], [0.02, 0.09], [0.008, 0.11], [0.008, 0.13]], 8); }
  p.solid(-hw, 0, 0, hw, 0.8, 0.48); p.take(-hw, 0, hw, 0.95); p.light(0, 1.7, 0.4, '#fff4e4', 0.5, 2.4, { grp: 'bath' });
  p.item(0, 1.1, 0.75, { label: 'Wash basin', text: 'You splash some water on your face. In the mirror you look a little less tired.', r: 0.9 }); p.end();
}
// a bath tub along local x (w long), back at z = 0
export function bathtub(ib, x, z, a, w = 1.3, d = 0.72, o = {}) {
  const p = ib.at(x, z, a), mb = ib.mb, hw = w / 2, h = o.h ?? 0.55, wood = o.wood;
  ib.m(wood ? L.WOOD : L.WHITE_GLOSS, 0, wood ? 0 : F_GLASS).hex(wood ? '#c8a070' : '#f4f6f6');
  const t = 0.055; mb.pad(-hw, 0, 0, hw, h, t, 0.02, { k: 1 }); mb.pad(-hw, 0, d - t, hw, h, d, 0.02, { k: 1 }); mb.pad(-hw, 0, t * 0.5, -hw + t, h, d - t * 0.5, 0.02, { k: 1 }); mb.pad(hw - t, 0, t * 0.5, hw, h, d - t * 0.5, 0.02, { k: 1 });
  ib.m(L.WHITE_GLOSS, 0.06, F_GLASS).hex(o.water || '#9ac8c8'); mb.flat(-hw + t, t, hw - t, d - t, h - 0.12, 1);
  ib.m(L.METAL, 0, F_GLASS).hex('#d0d4d8'); mb.tube([[hw - 0.2, h + 0.3, 0.0], [hw - 0.2, h + 0.3, 0.08], [hw - 0.2, h + 0.22, 0.11]], 0.013, 7);
  p.solid(-hw, 0, 0, hw, h, d); p.take(-hw, 0, hw, d + 0.3);
  p.item(0, 0.7, d + 0.2, { label: 'Bath', text: o.text || 'Hot water up to the line, a wooden lid leaning on the wall. It smells faintly of yuzu.', r: 1.0 }); p.end();
}
