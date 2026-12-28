// Drinks machines, on the street and indoors: a painted steel cabinet with a lit case behind a deep
// door frame, three rows of real cans and bottles standing in it, a price and a button under each,
// the panel for notes, coins and cards, and the flap the drink drops behind.
//
// The front lies at z = 0 of the current frame and the cabinet reaches back to z = -0.8, x runs from
// ox - 0.5 to ox + 0.5. cabinet() is the machine with its goods as flat pictures in the back of the
// case, which is all one sees of them from far away; goods() puts the modelled ones in front of these
// (on the street they belong to the close tier, see dress.js). Both read the same plan.
import { L } from '../gfx/textures.js';
import { PRINT, cell } from '../gfx/prints.js';
import { F_ALWAYS, F_GLASS } from '../gfx/builder.js';
import { RNG } from '../core/rng.js';
import { can, bottle } from './interiors/packs.js';

const BODY = [['#c22a28', 0], ['#1d56a8', 1], ['#ececea', 2], ['#222326', 3], ['#1c8650', 4], ['#ececea', 6], ['#c22a28', 5], ['#6f1c34', 7]];
// what fits in each row: bottles above, long cans in the middle, coffee and soup below
const TOP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 15], MID = [0, 1, 5, 6, 7, 10, 14, 15, 4], LOW = [2, 3, 11, 12, 13, 2, 3, 4];
const LIQ = ['#a8b848', '#c08030', '#8a4a1c', '#d8b850', '#e4f2f8', '#dfe8f0', '#2a1410', '#f0e070', '#f4d8c0', '#e8d890', '#d8b48c', '#2a1a12', '#f0901c', '#d86a24', '#f4f4f0', '#f0c0cc'];
const Y0 = 0.76, Y1 = 1.64, ROW = [Y0, Y0 + 0.265, Y0 + 0.555], N = 8, W = 0.86, Z = -0.075;

export function plan(seed) {
  const r = new RNG(seed), [col, head] = r.pick(BODY), rows = [LOW, MID, TOP].map((list, j) => { const out = []; let k = -1; for (let i = 0; i < N; i++) { if (i === 0 || r.chance(0.72)) k = r.pick(list); out.push(k); } void j; return out; });
  return { col, head, rows, strip: [r.pick([1, 2, 1, 0]), r.pick([0, 0, 3, 2]), r.pick([0, 0, 0, 3])], bill: r.int(0, 1), low: r.chance(0.35) };
}
// a machine's own number, from where it stands
export const seedOf = (x, z, k) => (Math.round(x * 10) * 73856093 ^ Math.round(z * 10) * 19349663 ^ (k + 1) * 83492791) >>> 0;

export function cabinet(ib, ox, q, night = 1) {
  const mb = ib.mb, V = PRINT.vend, P = (e = 0) => ib.m(L[V.name], e, e ? F_ALWAYS : 0).hex('#ffffff'), x0 = ox - 0.5, x1 = ox + 0.5, face = (a, b, c, d, z, uv) => mb.quad(a, b, z, c, b, z, c, d, z, a, d, z, ...uv);
  const soft = mb.soft; mb.soft = 0.016;
  // plinth, cabinet, and the door frame round the case: side posts, the head, the lower half
  ib.m(L.METAL).hex('#26272a'); mb.box(ox - 0.46, 0, -0.76, ox + 0.46, 0.07, -0.03, { sides: 15, top: false });
  ib.m(L.PAINT, 0, F_GLASS).hex(q.col); mb.box(x0, 0.06, -0.8, x1, 1.83, -0.13, { sides: 15 });
  for (const s of [-1, 1]) mb.box(s < 0 ? x0 : x1 - 0.06, Y0 - 0.02, -0.135, s < 0 ? x0 + 0.06 : x1, Y1 + 0.02, 0, { sides: 15 });
  mb.box(x0, Y1, -0.135, x1, 1.83, 0, { sides: 15, bottom: true }); mb.box(x0, 0.06, -0.135, x1, Y0, 0, { sides: 15 });
  // the sign over the case, lit from behind
  P(0.55 * night); face(ox - 0.45, Y1 + 0.028, ox + 0.45, 1.805, 0.0012, V.head(q.head));
  // the case: back wall, sides, ceiling with its lamp, and the goods as pictures
  ib.m(L.WHITE, 0.46 * night, F_ALWAYS).hex('#cfd8dc'); mb.quad(ox - 0.44, Y0, -0.128, ox + 0.44, Y0, -0.128, ox + 0.44, Y1, -0.128, ox - 0.44, Y1, -0.128);
  ib.m(L.WHITE, 0.3 * night, F_ALWAYS).hex('#ccd3d6'); mb.quad(ox - 0.44, Y0, 0, ox - 0.44, Y0, -0.128, ox - 0.44, Y1, -0.128, ox - 0.44, Y1, 0); mb.quad(ox + 0.44, Y0, -0.128, ox + 0.44, Y0, 0, ox + 0.44, Y1, 0, ox + 0.44, Y1, -0.128);
  ib.m(L.WHITE, 1.5 * night, F_ALWAYS).hex('#f6faff'); mb.box(ox - 0.42, Y1 - 0.022, -0.05, ox + 0.42, Y1 - 0.002, -0.022, { sides: 15, top: false, bottom: true });
  for (let j = 0; j < 3; j++) {
    const y = ROW[j];
    ib.m(L.METAL).hex('#c4c8cb'); mb.quad(ox - 0.44, y, -0.012, ox + 0.44, y, -0.012, ox + 0.44, y, -0.128, ox - 0.44, y, -0.128);
    // the strip of prices leans back a little, so one reads it from above
    P(0.42 * night); const uv = V.strip(q.strip[j]); mb.quad(ox - W / 2, y - 0.068, -0.004, ox + W / 2, y - 0.068, -0.004, ox + W / 2, y, -0.012, ox - W / 2, y, -0.012, ...uv);
    for (let i = 0; i < N; i++) { const x = ox - W / 2 + (i + 0.5) * W / N, k = q.rows[j][i], bot = j === 2, h = bot ? 0.13 : j ? 0.122 : 0.104, w = bot ? 0.03 : 0.028, sheet = bot ? 'bot' : 'can'; ib.m(L[PRINT[sheet].name], 0.34 * night, F_ALWAYS).hex('#ffffff'); face(x - w, y + (bot ? 0.03 : 0), x + w, y + h, -0.118, cell(sheet, k)); if (bot) { ib.m(L.PAINT, 0.3 * night, F_ALWAYS).hex(LIQ[k]); face(x - w, y, x + w, y + 0.03, -0.118, [0, 0, 1, 1]); face(x - w * 0.8, y + h, x + w * 0.8, y + h + 0.04, -0.118, [0, 0, 1, 1]); } }
  }
  // the lower half: the panel, a bill, the flap in its frame, a foot plate
  P(); face(ox + 0.22, 0.4, ox + 0.43, 0.68, 0.0012, V.pay); face(ox - 0.42, 0.43, ox + 0.16, 0.67, 0.0012, q.low ? V.bin : V.bill(q.bill));
  ib.m(L.PAINT).hex('#2c2e32'); mb.box(ox - 0.345, 0.145, -0.004, ox + 0.285, 0.375, 0.018, { sides: 15 }); P(); face(ox - 0.32, 0.168, ox + 0.26, 0.352, 0.0195, V.flap);
  ib.m(L.METAL).hex('#8a8e92'); mb.box(ox + 0.34, 0.2, 0, ox + 0.42, 0.29, 0.012, { sides: 15 }); ib.m(L.PAINT).hex('#1c1d20'); mb.quad(ox + 0.35, 0.21, 0.0128, ox + 0.41, 0.21, 0.0128, ox + 0.41, 0.265, 0.0128, ox + 0.35, 0.265, 0.0128);
  mb.soft = soft;
}
// for builders without rooms (the street): what the shapes need of an interior builder
export const bare = (mb) => ({ mb, lit: 0, lod: 0, m: (layer, emis = 0, flags = 0) => mb.mat(layer, emis, flags) });
// indoors: back at z = 0 of the part's frame; with a pane, for the room has glass
export function indoor(ib, x, z, a, seed) {
  const p = ib.at(x, z, a), q = plan(seed), at = [p.lx(0, 0.8), p.lz(0, 0.8)];
  p.solid(-0.5, 0, 0, 0.5, 1.83, 0.8); p.take(-0.5, 0, 0.5, 0.8); p.emitter('vend', 0, 0.9, 0.8); p.item(0, 1.0, 1.1, { label: 'Buy a drink', act: 'vend', r: 0.9 }); p.light(0, 1.3, 1.1, '#f0f6ff', 0.5, 2.4); p.end();
  const f = ib.at(at[0], at[1], a); cabinet(ib, 0, q); goods(ib, 0, q); ib.gl.mat(0).hex('#eaf4fa').alpha(0.09); ib.gl.quad(-0.44, Y0, -0.002, 0.44, Y0, -0.002, 0.44, Y1, -0.002, -0.44, Y1, -0.002); f.end();
}
// the cans and bottles in the case; each stands on its own spot over its button
export function goods(ib, ox, q, night = 1) {
  const mb = ib.mb; mb.half = true; ib.lod = 1; ib.lit = 0.4 * night;
  for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) {
    const x = ox - W / 2 + (i + 0.5) * W / N, k = q.rows[j][i];
    if (j === 2) bottle(ib, x, ROW[j] + 0.001, Z, 0.0335, 0.215, LIQ[k], { sheet: 'bot', k, sh: 0.62, neck: 0.42, cap: k % 3 ? '#f2f2ee' : '#d8402a' }); else can(ib, x, ROW[j] + 0.001, Z, j ? 0.0325 : 0.0265, j ? 0.122 : 0.104, '#ffffff', '#d4d4d0', { k });
  }
  mb.half = false; ib.lod = 0; ib.lit = 0;
}
