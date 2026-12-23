// The cars, after the real ones: cars_jdm.js (sports cars of the drift and tuning scene),
// cars_lux.js (limousines, exotics), cars_old.js (classics), cars_day.js (everyday cars,
// taxis, vans, trucks) - and the ways they are built: as from the factory, on the street with
// other wheels, as a drift or track car, a low limousine, a patrol car.
import { CARS_JDM } from './cars_jdm.js';
import { CARS_LUX } from './cars_lux.js';
import { CARS_OLD } from './cars_old.js';
import { CARS_DAY } from './cars_day.js';
import { S, txt } from './carkit.js';
import { curve } from './body.js';

export const PAINT = { car: ['#e9eaea', '#111214', '#8d9297', '#2a3446', '#6d1518', '#c6c9cc'] };

// Stickers of made-up tuning firms, and stripes in the car's second colour. A livery is laid
// out by the car's own measures: the wheels, the door, the belt line.
const NAMES = ['MIDNIGHT GARAGE', 'YORU SPEED', 'KAZE RACING', 'WANGAN WORKS', 'TOUGE LAB', 'RYUJIN TURBO', 'NEKO TIRES', 'KUMO DAMPERS', 'ONI CLUTCH', 'SAKURA OIL', 'HAYATE', 'GT LAB', 'SHIFT 86', 'TSUKI WHEELS'];
const frame = (D) => {
  const L = D.d[0], f = D.d[4], r = f + D.d[3], R = D.arch[0], top = curve(D.top), d1 = D.w ? D.w[0] : r - R - 0.4, d0 = Math.max(f + R + 0.12, d1 - 1.15), b = D.bot[1];
  return { L, f, r, R, top, d0, d1, dm: (d0 + d1) / 2, dw: d1 - d0, b, yh: (s) => top(s) - 0.1, n: [...D.name].reduce((a, c) => a + c.charCodeAt(0), 0) };
};
const banner = (name, c = '#f4f4f0', bg = 'gloss') => [['P', bg, [[-0.97, 0.845], [0.97, 0.845], [0.97, 0.965], [-0.97, 0.965]], { end: 'F' }], ['P', 'text', [name, 0, 0.872, 0.075], { end: 'F', face: 'geobold', c, max: 0.95, track: 0.08 }]];
// little stickers behind the front wheel
const decals = (V, k, c = ['#f0f0ec', '#e8b818', '#e23a2a', '#4ab0e8']) => [0, 1, 2, 3].map((i) => txt('S', NAMES[(k + i * 3) % NAMES.length], V.r + V.R + 0.24, V.b + 0.36 - i * 0.062, 0.036, ['geobold', 'futoblique', 'heavy', 'sans'][i], c[(i + k) % c.length], { max: 0.32 }));
const LIVERY = [
  (V) => { // two slashes and a filled tail
    const y0 = V.b + 0.03, h = V.yh(V.r - V.R - 0.2), s = V.f + V.R + 0.16;
    return [S('extra', [[s, y0], [s + 0.3, y0], [s + 0.72, h - 0.02], [s + 0.42, h - 0.02]]), S('extra', [[s + 0.4, y0], [s + 0.5, y0], [s + 0.92, h - 0.02], [s + 0.82, h - 0.02]]), S('extra', [[V.r - V.R - 0.32, y0], [V.L - 0.36, y0], [V.L - 0.36, h - 0.16], [V.r - V.R + 0.16, h - 0.02]])];
  },
  (V) => { // the lower half in the second colour, rising to the back
    const s = V.f + V.R - 0.02, e = V.L - 0.34, P = [], n = 10;
    for (let i = 0; i <= n; i++) { const t = i / n, x = s + (e - s) * t; P.push([x, V.b + 0.12 + (V.yh(x) - 0.03 - V.b - 0.12) * Math.pow(t, 1.7) + 0.03 * Math.sin(t * 9)]); }
    return [S('extra', [[s, V.b + 0.01], [e, V.b + 0.01], ...P.reverse()]), S('line', P.slice().reverse().map(([a, y]) => [a, y + 0.035]), { c: 'silver', w: 0.02 })];
  },
  (V) => { // speed lines from the front wheel
    const s = V.f + V.R + 0.05;
    return [0, 1, 2, 3].map((i) => S('extra', [[s + i * 0.12, V.b + 0.1 + i * 0.09], [V.r - V.R - 0.06 - (3 - i) * 0.22, V.b + 0.1 + i * 0.09], [V.r - V.R - 0.14 - (3 - i) * 0.22, V.b + 0.145 + i * 0.09], [s + 0.05 + i * 0.12, V.b + 0.145 + i * 0.09]]));
  },
];
const gt = (D, o = {}) => { const L = D.d[0], t = curve(D.top); return { k: 'gt', c: 'carbon', x: Math.min(0.76, D.d[1] * 0.44), s: L - 0.42, y: t(L - 0.3) + (o.h || 0.27), ch: 0.25, f: 0.4, base: L - 0.4, ...o }; };
const drift = (l) => (D) => {
  const V = frame(D), k = V.n + l * 5, big = NAMES[(k + 2) % NAMES.length];
  return { wing: gt(D, l === 2 ? { h: 0.17 } : {}), parts: [...LIVERY[(l + V.n) % 3](V), ...[[0.008, l === 1 ? '#101113' : '#f4f4f0', 0.006], [0, l === 1 ? '#f4f4f0' : '#101113', 0.0085]].map(([d, c, off]) => txt('S', big, V.dm + d, V.b + 0.33 - d, 0.15, l % 2 ? 'futoblique' : 'heavy', c, { max: V.dw * 0.86, off })), ...decals(V, k), ...banner(NAMES[(k + 6) % NAMES.length], ['#f4f4f0', '#e8b818', '#ff6a9a'][l])] };
};
const TUNED = { pow: 1.6, kg: 0.93, cage: 1, low: 0.06, tw: [0.03, 0.05], over: [0.04, 0.05], camber: [0.085, 0.05], lip: [0.05, -0.02, 0.05], skirt: [0.04, -0.015, 0.06], diff: [0.04, -0.01, 0.07], tow: [0.45, 0.3], tuned: 2 };
const VIP = ['#0f1012', '#e9eaea', '#3a3c42', '#2a1a2c'];

export const KITS = {
  stock: {},
  street: { low: 0.035, pow: 1.25, tuned: 1, lip: [0.025, -0.012, 0.035], skirt: [0.02, -0.01, 0.045], rims: [['six', '#b08a4a'], ['mesh', '#c9a24a'], ['ten', '#23262a'], ['six', '#e8e8e6'], ['five', '#3a3d42'], ['twin', '#dcdee0']], tw: [0.02, 0.03], camber: [0.025, 0.035] },
  drift: { ...TUNED, canard: 1, rims: [['dish', '#e8e8e6'], ['six', '#2a2c30'], ['mesh', '#d8b04a']], cols: [['#e9eaea', '#e9eaea', '#c81c62'], ['#5a2a8a', '#5a2a8a', '#d8e020'], ['#2a9ad0', '#2a9ad0', '#f0f0ec'], ['#e2611a', '#101114', '#101114']], make: drift(0) },
  drift2: { ...TUNED, overC: 'black', rims: [['six', '#c81c62'], ['mesh', '#e8e8e6'], ['dish', '#b08a4a']], cols: [['#101114', '#101114', '#22a05a'], ['#c01c1e', '#101114', '#101114'], ['#20407a', '#20407a', '#d86018'], ['#6a6e74', '#101114', '#c01c1e']], make: drift(1) },
  drift3: { ...TUNED, rims: [['mesh', '#d8b04a'], ['dish', '#d8dade'], ['six', '#e8e8e6']], cols: [['#d8c81c', '#101114', '#d8480e'], ['#f0c8d8', '#f0c8d8', '#5a2a8a'], ['#8ad0c0', '#8ad0c0', '#f0f0ec'], ['#e9eaea', '#e9eaea', '#3a7ad0']], make: drift(2) },
  race: { ...TUNED, pow: 1.8, kg: 0.88, over: [0.055, 0.065], overC: 'black', canard: 1, lip: [0.09, -0.03, 0.02], rims: [['ten', '#b08a4a'], ['twin', '#23262a']], cols: [['#e9eaea', '#101114', '#c01c1e'], ['#1c3f96', '#1c3f96', '#e8b818'], ['#101114', '#101114', '#e8b818']],
    make: (D) => { const V = frame(D), k = V.n; return { wing: gt(D, { h: 0.36, ch: 0.3, x: Math.min(0.84, D.d[1] * 0.48) }), parts: [['T', 'extra', [[0.1, 0.12], [0.32, 0.12], [0.32, D.gh.ws - 0.04], [0.1, D.gh.ws - 0.04]]], ['S', 'round', [V.dm, V.b + 0.36, 0.17, 'white'], { k: 20 }], txt('S', String(k % 89 + 10), V.dm, V.b + 0.27, 0.22, 'heavy', '#101113', { max: 0.26, off: 0.008 }), ...decals(V, k), ...banner(NAMES[k % NAMES.length], '#f4f4f0', 'redp')] }; } },
  vip: { low: 0.085, tuned: 1, vlim: 200, tw: [0.03, 0.05], camber: [0.05, 0.085], lip: [0.03, -0.03, 0.05, 'body'], skirt: [0.03, -0.03, 0.05, 'body'], diff: [0.03, -0.03, 0.06, 'body'], rims: [['mesh', '#d7d9dc'], ['dish', '#d7d9dc'], ['twin', '#c4c8cb'], ['mesh', '#d8b04a']], cols: VIP.map((c) => [c]) },
  police: { police: 1, plate: 'white', rims: ['steel'], cols: [['#eceeee']], pow: 1.2,
    make: (D) => { const V = frame(D), e = V.L - 0.32; return { parts: [S('gloss', [[0.34, V.b + 0.0], [e, V.b + 0.0], [e, V.b + 0.42], [0.34, V.b + 0.42]]), txt('S', 'POLICE', V.dm + 0.35, V.b + 0.47, 0.12, 'heavy', '#101113', { track: 0.12, max: 0.62 }), txt('T', 'POLICE', 0, 0.75, 0.16, 'heavy', '#101113', { track: 0.1 })] }; } },
};

export const CARS = { ...CARS_JDM, ...CARS_LUX, ...CARS_OLD, ...CARS_DAY };
for (const k in CARS) { const D = CARS[k]; D.key = k; if (!D.mix) D.mix = D.tune ? { stock: 5, street: 4, drift: 2, drift2: 2, drift3: 1, race: 1 } : { stock: 1 }; }
CARS.y31.kits = { ...(CARS.y31.kits || {}), taxi: CARS_DAY.comfort.kits.taxi1 };
CARS.y31.mix = { stock: 5, vip: 4, taxi: 5 };
CARS.crown.mix = { stock: 8, vip: 2, police: 5 };
