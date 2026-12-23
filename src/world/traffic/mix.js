// Which car is seen where. The streets of Ginza, Aoyama and the towers have the limousines and
// the exotics, the lanes between the homes kei cars and family vans, the works and the harbour
// trucks by day and the tuning scene by night; taxis everywhere, most of them round the bars
// after dark; the old-timers are rare and mostly out by day. The same tables, by the kind of
// parking space, fill the kerbs, the car ports and the lots.
import { carPick, SEEDS, CARS } from './models.js';

const TAXI = { comfort: 5, jpntaxi: 6, 'y31:taxi': 1 };
const DAILY = { prius: 3, prius60: 2.5, aqua: 3, fit: 2.4, note: 2.4, leaf: 1, corolla: 2.4, probox: 1.6, levorg: 1.4, harrier: 1.8, vezel: 1.6, forester: 1.2, sienta: 1.8, voxy: 1.8, serena: 1.8, 'crown:stock': 1, lc300: 0.6, jimny: 0.6, model3: 0.6, mini: 0.4, altezza: 0.4, 'y31:stock': 0.25 };
const KEI = { nbox: 5, tanto: 4, wagonr: 3, hustler: 2.2, alto: 2, 'every:stock': 1.6, jimny: 1.2, copen: 0.9, beat: 0.35, cappuccino: 0.35 };
const VAN = { hiace: 4, every: 2.2, probox: 2.4 };
const TRUCK = { elf: 4, dutro: 3, carry: 3 };
const LUX = { century: 0.9, crown: 2.6, celsior: 1.4, ls: 2, lc: 1, lx: 1.5, alphard: 3.6, sclass: 2.5, gclass: 1.6, ghost: 0.7, conti: 0.8, rrover: 1.2, model3: 1.2, p992: 1.3, m4: 1, lc300: 1, 'y31:vip': 0.8 };
const EXOTIC = { f488: 1, huracan: 1, p992: 1.8, p993: 0.8, nsx: 0.9, r35: 1.8, lc: 0.8, m4: 1, a90: 0.6, rz34: 0.6, lp500: 0.2, conti: 0.4 };
// the drift, touge and wangan crowd
const TUNE = {
  s13: 3, rps13: 2.6, s14: 3, s15: 4, r32: 3, r33: 2, r34: 3, er34: 1.6, c33: 1.1, a31: 1.1, z32: 1, z33: 2, rz34: 1, r35: 0.9, ae86: 3.2, levin: 1.5, jzx100: 3.5, jzx90: 2, a80: 2.2, a90: 0.8,
  sw20: 1, gr86: 2.4, gryaris: 0.9, altezza: 1.1, fd3s: 3.2, fc3s: 2.1, rx8: 1.5, na: 1.6, nd: 1, ek9: 1.5, fl5: 1, dc2: 1.2, nsx: 0.6, s2000: 1.6, gc8: 1.6, gdb: 1.4, evo6: 1.5, evo9: 1.4, 'crown:vip': 0.4, 'celsior:vip': 0.7, 'y31:vip': 0.6, 'hiace:vip': 0.5, 'impala:low': 0.15,
};
const OLD = { kpgc10: 1, kenmeri: 0.8, s30: 1.3, b510: 1, gt2000: 0.15, ta22: 0.8, cosmo: 0.4, rx3: 0.6, s360: 0.8, beetle: 1.2, mini: 1.4, i117: 0.5, figaro: 1.4, 'y31:stock': 0.8, impala: 0.5, m3e30: 0.5, fj60: 0.7, p993: 0.3, lp500: 0.08 };
const POLICE = { 'crown:police': 1 };
const GROUP = { TAXI, DAILY, KEI, VAN, TRUCK, LUX, EXOTIC, TUNE, OLD, POLICE };

// on the road: how much of each group by day and by night
const ROAD = {
  business: { TAXI: [3.2, 4.4], DAILY: [4, 2.8], LUX: [1.7, 1.7], VAN: [1.6, 0.4], TRUCK: [1.3, 0.4], KEI: [1, 0.6], TUNE: [0.9, 1.8], EXOTIC: [0.2, 0.35], OLD: [0.2, 0.15], POLICE: [0.15, 0.2] },
  upscale: { TAXI: [2.4, 3.2], DAILY: [2.2, 1.4], LUX: [4, 4], EXOTIC: [1, 1.5], VAN: [0.8, 0.2], TRUCK: [0.5, 0.15], KEI: [0.5, 0.3], TUNE: [0.8, 1.4], OLD: [0.4, 0.3], POLICE: [0.12, 0.15] },
  nightlife: { TAXI: [2.8, 4.6], DAILY: [2.4, 1.4], LUX: [1, 1.9], EXOTIC: [0.2, 0.7], TUNE: [1.4, 3], VAN: [1, 0.3], TRUCK: [0.8, 0.2], KEI: [1, 0.5], OLD: [0.25, 0.3], POLICE: [0.15, 0.3] },
  homes: { TAXI: [0.8, 1.2], DAILY: [4, 3], KEI: [4, 2.4], VAN: [1, 0.3], TRUCK: [0.8, 0.1], LUX: [0.4, 0.4], TUNE: [1.2, 1.8], OLD: [0.4, 0.2], POLICE: [0.08, 0.1] },
  works: { TRUCK: [4.5, 0.9], VAN: [3, 0.8], DAILY: [2, 1], KEI: [1.2, 0.5], TUNE: [1.1, 5.5], TAXI: [0.3, 0.3], LUX: [0.2, 0.2], OLD: [0.1, 0.3], POLICE: [0.05, 0.25] },
  mixed: { TAXI: [2, 2.8], DAILY: [4, 2.8], KEI: [2.2, 1.2], VAN: [1.3, 0.4], TRUCK: [1, 0.3], LUX: [0.7, 0.7], TUNE: [1.4, 2.8], EXOTIC: [0.1, 0.2], OLD: [0.3, 0.2], POLICE: [0.12, 0.2] },
};
// the one-way lanes take only the small ones
const NARROW = { nbox: 5, tanto: 4, wagonr: 3, hustler: 2, alto: 2.4, every: 3, carry: 3, copen: 0.8, jimny: 1, aqua: 1.4, fit: 1, ae86: 0.8, levin: 0.3, s13: 0.5, na: 0.7, ek9: 0.4, mini: 0.8, s360: 0.4, b510: 0.4, beetle: 0.4, figaro: 0.5, beat: 0.4, cappuccino: 0.4 };

// at the kerb and in the lots, by the kind of space asked for
const PARK = {
  taxi: () => ({ TAXI: 1 }),
  truck: (dt) => (dt === 'residential' || dt === 'oldtown' || dt === 'suburb' || dt === 'seaside' ? { carry: 1 } : { carry: 3, dutro: 2 }),
  kei: () => ({ KEI: 1 }),
  van: (dt) => (dt === 'residential' || dt === 'suburb' || dt === 'oldtown' || dt === 'seaside' ? { voxy: 2, serena: 2, sienta: 2.4, every: 2, alphard: 0.8, hiace: 0.8 } : { hiace: 3, every: 2, probox: 1.5, alphard: 0.5 }),
  sedan: (dt) => ({ upscale: { LUX: 5, EXOTIC: 1.6, OLD: 0.6, DAILY: 1.4, TUNE: 0.6 }, towers: { LUX: 4, EXOTIC: 1, DAILY: 2.5, TUNE: 0.8, OLD: 0.2 }, harbor: { TUNE: 6, DAILY: 2, OLD: 0.4 }, port: { TUNE: 6, DAILY: 2 }, industrial: { TUNE: 4, DAILY: 3 }, neon: { TUNE: 3, DAILY: 3, LUX: 1.4, EXOTIC: 0.4 }, entertainment: { TUNE: 3, DAILY: 3, LUX: 1.4, EXOTIC: 0.4 } }[dt] || { DAILY: 5, TUNE: 2.6, OLD: 0.6, LUX: 0.6 }),
  wagon: () => ({ levorg: 2, corolla: 2, probox: 1.4, forester: 1.6, harrier: 1.4, vezel: 1.4, sienta: 1, lc300: 0.7, fj60: 0.4, gryaris: 0.3, gdb: 0.5 }),
};
const HOMES = { residential: 1, suburb: 1, oldtown: 1, seaside: 1 };
const LONG = 4.8;                 // the longest car that fits a car port or a space of a lot

const pick = (tab, r) => { let t = 0; for (const k in tab) t += tab[k]; r *= t; let last = null; for (const k in tab) { if (tab[k] <= 0) continue; last = k; r -= tab[k]; if (r <= 0) return k; } return last; };
// 'model' or 'model:build' to a car: a seed that is built that way
const BUILT = new Map();
function seeds(name) {
  let a = BUILT.get(name);
  if (a) return a;
  const [k, want] = name.split(':');
  a = [];
  for (let s = 0; s < SEEDS; s++) if (!want || carPick(k, s).S.kit.name.startsWith(want)) a.push(s);
  if (!a.length) a.push(0);
  BUILT.set(name, a);
  return a;
}
const PLAIN = new Set(['crown', 'y31', 'celsior', 'hiace']);       // (their special builds are asked for by name)
function toCar(name, r) {
  if (PLAIN.has(name) && !name.includes(':')) name += name === 'hiace' ? '' : ':stock';
  const a = seeds(name);
  return { kind: name.split(':')[0], seed: a[Math.min(a.length - 1, Math.floor(r * a.length))] };
}
const fits = (tab, len) => { const o = {}; let any = false; for (const k in tab) { const D = CARS[k.split(':')[0]]; if (D && D.d[0] <= len) { o[k] = tab[k]; any = true; } } return any ? o : tab; };

// a car for the road: cls the class of the district, hour of the day, rnd a random function
export function roadCar(cls, narrow, hour, rnd) {
  if (narrow) return toCar(pick(NARROW, rnd()), rnd());
  const k = hour >= 21 || hour < 5 ? 1 : hour >= 18 ? 0.5 : 0, R = ROAD[cls] || ROAD.mixed, w = {};
  for (const g in R) w[g] = R[g][0] + (R[g][1] - R[g][0]) * k;
  return toCar(pick(GROUP[pick(w, rnd())], rnd()), rnd());
}
// a parked car: space the kind of space, dt the district, a and b two random numbers 0..1
export function parkedCar(space, dt, a, b) {
  const T = (PARK[space] || PARK.sedan)(dt), f = (x) => x - Math.floor(x);
  let k = pick(T, a);
  if (GROUP[k]) k = pick(fits(GROUP[k], space === 'taxi' ? 9 : HOMES[dt] ? 4.72 : LONG), f(a * 97.13 + b * 13.7));
  return toCar(k, f(b * 41.7 + a * 5.3));
}
// a car of the tuning scene (for the night meets)
export const meetCar = (a, b) => toCar(pick(TUNE, a), b);

// a patrol car
export const patrolCar = (r) => toCar('crown:police', r);

// cars of older saved games
const WAS = { kei: 'nbox', compact: 'fit', sedan: 'corolla', wagon: 'levorg', minivan: 'sienta', taxi: 'comfort', tallTaxi: 'jpntaxi', van: 'hiace', keivan: 'every', keitruck: 'carry', utility: 'carry', boxtruck: 'elf' };
export const known = (kind) => (CARS[kind] ? kind : WAS[kind] || null);
