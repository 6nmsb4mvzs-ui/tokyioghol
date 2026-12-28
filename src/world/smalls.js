// Small things people put on the pavement, close enough to be looked at: capsule machines with their
// cards and capsules behind the window, bins with holes and labels, the public telephone in its box,
// the postbox, and crates with something in them. Everything is built in the current frame of ib.mb;
// ib is an interior builder or bare(mb) of vending.js.
import { L } from '../gfx/textures.js';
import { PRINT, tagCell } from '../gfx/prints.js';
import { F_GLASS } from '../gfx/builder.js';
import { RNG } from '../core/rng.js';
import { carton, pouch, can, cover } from './interiors/packs.js';

const Q = PRINT.small, PI = Math.PI;
const print = (ib) => ib.m(L[Q.name]).hex('#ffffff');
const face = (mb, x0, y0, x1, y1, z, uv) => mb.quad(x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z, ...uv);
const soft = (mb, r, cb) => { const s = mb.soft; mb.soft = r; cb(); mb.soft = s; };
// a disc that faces +z
const knob = (mb, x, y, z, r, n = 10) => { for (let i = 0; i < n; i += 2) { const p = (k) => [x + Math.cos((k / n) * 2 * PI) * r, y + Math.sin((k / n) * 2 * PI) * r]; const [a, b, c] = [p(i), p(i + 1), p(i + 2)]; mb.quad(x, y, z, ...a, z, ...b, z, ...c, z); } };
const CAPS = ['#e8604e', '#4a9ad8', '#f0c040', '#6ab86a', '#f0f0ec', '#e88ab8', '#8a6ac8'];

// n capsule machines wide, two high; the fronts at zf, 0.4 deep, centred on x0
export const GACHA_W = 0.37;
export function gacha(ib, x0, zf, n, seed, y0 = 0.06) {
  const mb = ib.mb, r = new RNG(seed ^ 0x6ac4a), zb = zf - 0.4, H = 0.68, body = r.pick(['#ececea', '#ececea', '#d8443a', '#3a78b8']);
  ib.m(L.METAL).hex('#3a3c40'); mb.box(x0 - n * GACHA_W / 2 + 0.01, 0, zb + 0.03, x0 + n * GACHA_W / 2 - 0.01, y0, zf - 0.03, { sides: 15, top: false });
  soft(mb, 0.014, () => { for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) {
    const x = x0 + (i - (n - 1) / 2) * GACHA_W, y = y0 + j * (H + 0.012), a = x - GACHA_W / 2 + 0.004, b = x + GACHA_W / 2 - 0.004, w0 = y + 0.27, w1 = y + H - 0.035;
    // the lower half with the works, the back, and a frame round the window
    ib.m(L.PAINT, 0, F_GLASS).hex(body); mb.box(a, y, zb, b, w0, zf, { sides: 15 }); mb.box(a, w1, zb, b, y + H, zf, { sides: 15, bottom: true });
    for (const s of [0, 1]) mb.box(s ? b - 0.018 : a, w0, zf - 0.06, s ? b : a + 0.018, w1, zf, { sides: 15 });
    ib.m(L.PAINT).hex('#dfe4e6'); mb.box(a, w0, zb, b, w1, zb + 0.02, { sides: 5 }); for (const s of [0, 1]) mb.box(s ? b - 0.008 : a, w0, zb, s ? b : a + 0.008, w1, zf - 0.06, { sides: 10 });
    // the card stands behind the window, the capsules lie in front of it
    const k = r.int(0, 7); print(ib); mb.quad(a + 0.02, w0 + 0.1, zf - 0.075, b - 0.02, w0 + 0.1, zf - 0.075, b - 0.02, w1 - 0.005, zf - 0.03, a + 0.02, w1 - 0.005, zf - 0.03, ...Q.card(k));
    const m = r.int(5, 8); for (let q = 0; q < m; q++) { const row = q < 5 ? 0 : 1, cx = x - 0.13 + (row ? (q - 5) * 0.075 + 0.04 : q * 0.065), cy = w0 + 0.034 + row * 0.052, cz = zf - 0.045 - (q & 1) * 0.03; ib.m(L.PAINT, 0, F_GLASS).hex(CAPS[(k + q * 3) % 7]); mb.blob(cx, cy, cz, 0.032, 0.032, 0.032, 6, 4, 0, 1); }
    // coin plate, handle, the flap
    ib.m(L.METAL).hex('#c4c8cc'); mb.box(x - 0.075, y + 0.115, zf, x + 0.075, y + 0.25, zf + 0.008, { sides: 15 }); ib.m(L.METAL).hex('#8e9296'); knob(mb, x, y + 0.182, zf + 0.0095, 0.05); ib.m(L.PAINT, 0, F_GLASS).hex('#e8e8e4'); mb.box(x - 0.043, y + 0.17, zf + 0.008, x + 0.043, y + 0.194, zf + 0.032, { sides: 15 });
    ib.m(L.PAINT).hex('#1a1b1e'); mb.box(x - 0.09, y + 0.02, zf - 0.004, x + 0.09, y + 0.1, zf + 0.004, { sides: 15 }); ib.m(L.PAINT, 0, F_GLASS).hex('#33363b'); mb.quad(x - 0.075, y + 0.028, zf + 0.006, x + 0.075, y + 0.028, zf + 0.006, x + 0.075, y + 0.09, zf + 0.0055, x - 0.075, y + 0.09, zf + 0.0055);
  } });
  if (ib.gl) { ib.gl.mat(0).hex('#eaf4fa').alpha(0.1); const a = x0 - n * GACHA_W / 2, b = x0 + n * GACHA_W / 2; for (let j = 0; j < 2; j++) { const y = y0 + j * (H + 0.012); ib.gl.quad(a, y + 0.27, zf - 0.004, b, y + 0.27, zf - 0.004, b, y + H - 0.035, zf - 0.004, a, y + H - 0.035, zf - 0.004); } }
}

// recycling bins side by side: a box with a sloping lid, a hole and a label each; fronts at z = 0.2
export function bins(ib, seed, list = [1, 2, 0]) {
  const mb = ib.mb, r = new RNG(seed ^ 0xb125), base = r.pick(['#8f9498', '#5a5f64', '#c9ccca']), top = r.pick(['#2f3236', '#3c4a44', '#4a4038']);
  soft(mb, 0.014, () => list.forEach((k, i) => {
    const x = (i - (list.length - 1) / 2) * 0.43;
    ib.m(L.METAL).hex('#2a2b2e'); mb.box(x - 0.19, 0, -0.18, x + 0.19, 0.05, 0.17, { sides: 15, top: false });
    ib.m(L.PAINT).hex(base); mb.box(x - 0.208, 0.05, -0.2, x + 0.208, 0.84, 0.2, { sides: 15 }); ib.m(L.PAINT).hex(top); mb.box(x - 0.213, 0.835, -0.205, x + 0.213, 0.89, 0.208, { sides: 15, bottom: true });
    print(ib); face(mb, x - 0.165, 0.45, x + 0.165, 0.78, 0.2015, Q.bin(k));
    ib.m(L.METAL).hex('#6a6e72'); mb.box(x + 0.13, 0.36, 0.2, x + 0.165, 0.4, 0.212, { sides: 15 });
  }));
}

// a public telephone in its box: a steel frame with open panes, the green telephone on its shelf
// against the back (z = -0.45), a receiver on its cord, the directory underneath
export function phoneBox(ib) {
  const mb = ib.mb; ib.m(L.CONCRETE).hex('#a4a6a4'); mb.box(-0.5, 0, -0.5, 0.5, 0.1, 0.5);
  soft(mb, 0.01, () => {
    ib.m(L.METAL).hex('#a9aeb2');
    for (const x of [-1, 1]) for (const z of [-1, 1]) mb.box(x * 0.465 - 0.025, 0.1, z * 0.465 - 0.025, x * 0.465 + 0.025, 2.16, z * 0.465 + 0.025, { sides: 15, top: false });
    for (const y of [0.13, 0.98, 2.1]) { for (const s of [-1, 1]) mb.box(s * 0.465 - 0.015, y, -0.44, s * 0.465 + 0.015, y + 0.05, 0.44, { sides: 15, bottom: true }); mb.box(-0.44, y, -0.48, 0.44, y + 0.05, -0.45, { sides: 15, bottom: true }); }
    // the folding door stands half open
    for (const s of [0, 1]) { const a = [0.44, 0.465], b = [0.24, 0.27], c = [0.05, 0.45], [p, q] = s ? [b, c] : [a, b]; for (const y of [0.14, 1.0, 2.08]) mb.beam(p[0], y, p[1], q[0], y, q[1], 0.022, 0.03); mb.box(q[0] - 0.011, 0.14, q[1] - 0.011, q[0] + 0.011, 2.1, q[1] + 0.011, { sides: 15 }); }
    ib.m(L.PAINT).hex('#e4e6e2'); mb.box(-0.52, 2.16, -0.52, 0.52, 2.34, 0.52, { bottom: true }); ib.m(L.PAINT).hex('#3c9a5c'); mb.box(-0.525, 2.2, -0.525, 0.525, 2.3, 0.525, { sides: 15, top: false });
    ib.m(L.WHITE, 1.3, 0, 0.3).hex('#f4f8f4'); mb.quad(-0.28, 2.158, 0.28, -0.28, 2.158, -0.28, 0.28, 2.158, -0.28, 0.28, 2.158, 0.28);
    ib.m(L.METAL).hex('#8e9498'); mb.box(-0.4, 0.86, -0.45, 0.4, 0.89, -0.1, { bottom: true }); mb.box(-0.34, 0.58, -0.45, 0.34, 0.6, -0.16, { bottom: true });
    for (const [i, c] of [[0, '#e8c83a'], [1, '#5a8ac0']]) { ib.m(L.I_PAPER).hex(c); mb.box(-0.27 + i * 0.26, 0.6, -0.4, -0.05 + i * 0.26, 0.64 - i * 0.008, -0.17); }
    // the telephone
    ib.m(L.PAINT, 0, F_GLASS).hex('#469c62'); mb.box(-0.21, 0.89, -0.45, 0.21, 1.33, -0.23); ib.m(L.PAINT).hex('#26282b'); mb.box(-0.2, 0.93, -0.232, -0.105, 1.27, -0.222, { sides: 15 });
  });
  print(ib); face(mb, -0.09, 0.92, 0.195, 1.31, -0.2285, Q.phone);
  // the receiver: two cups and a bow, and the cord that hangs from it
  ib.m(L.PAINT, 0, F_GLASS).hex('#3a8a54'); mb.tube([[-0.153, 1.23, -0.19], [-0.153, 1.2, -0.165], [-0.153, 1.1, -0.158], [-0.153, 1.0, -0.165], [-0.153, 0.97, -0.19]], 0.019, 6); for (const y of [0.975, 1.225]) mb.blob(-0.153, y, -0.195, 0.034, 0.034, 0.026, 7, 4, 0, 1);
  ib.m(L.PAINT).hex('#1c1d1f'); mb.tube([[-0.153, 0.95, -0.2], [-0.17, 0.82, -0.12], [-0.12, 0.72, -0.1], [-0.05, 0.78, -0.12], [-0.03, 0.9, -0.21]], 0.0075, 5);
}

// postbox: a steel body on a foot, the front printed on it; front at z = 0.2
export function postbox(ib) {
  const mb = ib.mb; ib.m(L.METAL).hex('#4a4c50'); mb.box(-0.13, 0, -0.12, 0.13, 0.5, 0.1, { sides: 15, top: false }); ib.m(L.CONCRETE).hex('#a09e98'); mb.box(-0.24, 0, -0.2, 0.24, 0.05, 0.2);
  soft(mb, 0.028, () => { ib.m(L.PAINT, 0, F_GLASS).hex('#cc2a20'); mb.box(-0.25, 0.5, -0.2, 0.25, 1.32, 0.2, { bottom: true }); });
  print(ib); face(mb, -0.225, 0.585, 0.225, 1.26, 0.2012, Q.post);
  // small hoods over the two openings, and the lock of the door
  soft(mb, 0.004, () => { ib.m(L.PAINT, 0, F_GLASS).hex('#b8241c'); for (const s of [-1, 1]) mb.box(s * 0.102 - 0.1, 1.2, 0.2, s * 0.102 + 0.1, 1.212, 0.232, { bottom: true }); ib.m(L.METAL).hex('#c4c8cc'); mb.box(0.19, 0.86, 0.2, 0.215, 0.9, 0.208, { sides: 15 }); });
}

// goods lying in a crate or a basket of the size x0..x1, z0..z1 whose rim is at y
const FRUIT = [['#d8402a', 0.042], ['#f08a24', 0.044], ['#e8c43a', 0.036], ['#8ab84a', 0.045], ['#a83a2a', 0.034], ['#5a8a3a', 0.05], ['#7a4a8a', 0.036], ['#e8dcc0', 0.046]];
export function crateGoods(ib, kind, x0, x1, z0, z1, y, seed) {
  const mb = ib.mb, r = new RNG(seed), w = x1 - x0, d = z1 - z0;
  if (kind === 'fruit') {
    const [c, q] = FRUIT[seed % FRUIT.length], nx = Math.max(2, Math.floor(w / (q * 2))), nz = Math.max(2, Math.floor(d / (q * 1.9))); for (let j = 0; j < nz; j++) for (let i = 0; i < nx - (j & 1); i++) { ib.m(L.PAINT).hex(c); if (r.chance(0.94)) mb.blob(x0 + (i + 0.5 + (j & 1) * 0.5) * w / nx, y - q * 0.25 + r.range(0, 0.012), z0 + (j + 0.5) * d / nz, q, q * 0.92, q, 6, 4, 0.05, i + j * 7 + 1); }
    // the price on a little board stuck between them
    ib.m(L.P_TAG).hex('#ffffff'); const u = tagCell(seed), xx = x0 + w * r.range(0.35, 0.65); mb.quad(xx - 0.06, y + 0.05, z1 - 0.03, xx + 0.06, y + 0.05, z1 - 0.03, xx + 0.06, y + 0.12, z1 - 0.045, xx - 0.06, y + 0.12, z1 - 0.045, ...u);
  } else if (kind === 'books' || kind === 'discs') {
    let z = z0 + 0.012; for (; z < z1 - 0.02; z += r.range(0.016, 0.03)) { const h = kind === 'discs' ? 0.29 : r.range(0.16, 0.2); const ww = kind === 'discs' ? 0.29 : 0.13; if (kind === 'discs') cover(ib, (x0 + x1) / 2 + r.range(-0.01, 0.01), y - 0.13, z, ww, h, r, 0.05, 0.004, { sheet: 'disc' }); else for (let i = 0; i < Math.floor(w / 0.145); i++) if (r.chance(0.92)) cover(ib, x0 + 0.075 + i * 0.145, y - 0.08 + r.range(0, 0.01), z + r.range(-0.004, 0.004), ww, h, r, 0.04, 0.012, {}); }
  } else for (let zz = z1 - 0.05, j = 0; zz > z0 + 0.04; zz -= 0.095, j++) for (let xx = x0 + 0.065; xx < x1 - 0.05; xx += 0.115) { const s = kind === 'boxes' ? 1 : 0; if (r.chance(0.08)) continue; if (s) carton(ib, xx, y - 0.1, zz, 0.095, r.range(0.14, 0.18), 0.05, '#ffffff', '#ffffff', { k: r.int(0, 15) }); else if (kind === 'cans') can(ib, xx, y - 0.04, zz, 0.033, 0.12, '#ffffff', '#c8c8c4', { k: r.int(0, 15) }); else pouch(ib, xx, y - 0.1, zz, 0.105, 0.2, '#ffffff', '#ffffff', { k: r.int(0, 15) }); }
}

// a dish of wax in the window of an eating house, on its own small stand, tilted to the street
const DISH = [['noodle', '#e8cc80', '#8a4a20'], ['rice', '#8a4a24', '#f4f0e4'], ['noodle', '#d8a050', '#c84a2a'], ['curry', '#a8622a', '#f4f0e4'], ['parfait', '#f0c8d0', '#f8f0e4'], ['plate', '#c8823a', '#6a9a4a'], ['soda', '#4ab87a', '#f8f4ea'], ['plate', '#8a4020', '#e8c860']];
export function sampleDish(ib, x, y, z, k) {
  const mb = ib.mb, [t, c, c2] = DISH[k % DISH.length];
  if (t === 'parfait' || t === 'soda') { ib.m(L.PAINT, 0, F_GLASS).hex(c); mb.lathe(x, y, z, [[0.035, 0], [0.034, 0.006], [0.008, 0.014], [0.01, 0.05], [0.036, 0.08], [0.042, 0.17]], 9, { caps: 0 }); ib.m(L.PAINT).hex(c2); mb.blob(x, y + 0.18, z, 0.036, 0.03, 0.036, 7, 4, 0, 1); ib.m(L.PAINT, 0, F_GLASS).hex('#c8281e'); mb.blob(x + 0.008, y + 0.215, z, 0.012, 0.012, 0.012, 5, 4, 0, 1); return; }
  const bowl = t === 'noodle' || t === 'rice', r = 0.082, h = bowl ? 0.06 : 0.02, back = 0.03;
  ib.m(L.PAINT).hex('#3a2a20'); mb.quad(x - 0.05, y, z + 0.05, x + 0.05, y, z + 0.05, x + 0.05, y + back, z - 0.06, x - 0.05, y + back, z - 0.06);
  ib.m(L.WHITE_GLOSS, 0, F_GLASS).hex(bowl ? ['#26201c', '#a8281e', '#e8e4d8'][k % 3] : '#f2efe6'); mb.lathe(x, y + back * 0.6, z, bowl ? [[r * 0.45, 0], [r * 0.5, 0.008], [r * 0.92, h * 0.7], [r, h], [r * 0.93, h]] : [[r * 0.6, 0], [r * 1.02, h], [r * 0.96, h * 0.9], [r * 0.6, h * 0.5]], 12, { caps: 0 });
  const y1 = y + back * 0.6 + h - 0.008; ib.m(L.PAINT, 0, F_GLASS).hex(c); mb.lathe(x, y1 - 0.004, z, [[r * 0.9, 0], [r * 0.55, 0.008], [0.001, 0.012]], 12, { caps: 0 });
  if (t === 'curry') { ib.m(L.PAINT).hex(c2); mb.blob(x - r * 0.35, y1 + 0.008, z, r * 0.5, 0.022, r * 0.7, 8, 4, 0.05, 1); } else for (let i = 0; i < 5; i++) { const a = i * 1.26 + k; ib.m(L.PAINT, 0, F_GLASS).hex(i % 3 === 0 ? c2 : i % 3 === 1 ? '#4a8a3a' : '#f4ecd8'); mb.blob(x + Math.cos(a) * r * 0.42, y1 + 0.012, z + Math.sin(a) * r * 0.42, 0.024, 0.009, 0.017, 6, 3, 0.1, i + 1); }
}
