// What a car costs and what a workshop can do to it. VALUE: what a decent one fetches second
// hand in euros, and the years it was built. PARTS: the stages of every part one can have
// fitted, what they do to the car's figures (models.js makePick turns them into power, weight,
// grip and so on) and what they cost; dear cars have dear parts.
import { torque } from './models.js';

const { max, min, round, abs } = Math;
// kind: [euros, first year, last year]
export const VALUE = {
  alto: [1400, 2009, 2014], wagonr: [1700, 2010, 2016], tanto: [2900, 2013, 2019], nbox: [5200, 2014, 2020], hustler: [5900, 2014, 2020], every: [2600, 2012, 2019], carry: [2900, 2013, 2020], jimny: [15500, 2018, 2023], copen: [5200, 2003, 2012], beat: [4800, 1991, 1995], cappuccino: [5900, 1992, 1997], s360: [14000, 1961, 1969],
  fit: [3900, 2013, 2019], aqua: [4400, 2012, 2018], note: [5200, 2016, 2020], leaf: [6400, 2017, 2021], corolla: [14500, 2019, 2023], probox: [3800, 2014, 2021], prius: [9800, 2016, 2021], prius60: [24000, 2023, 2025], voxy: [14000, 2014, 2021], serena: [9800, 2016, 2021], sienta: [10500, 2016, 2022], hiace: [17500, 2013, 2022], vezel: [12500, 2014, 2020], forester: [16500, 2018, 2022], harrier: [19500, 2017, 2022], levorg: [16500, 2014, 2020],
  altezza: [5200, 1998, 2004], na: [9800, 1989, 1997], nd: [16500, 2015, 2022], ek9: [29000, 1997, 2000], dc2: [26000, 1995, 2000], fl5: [38000, 2022, 2025], gr86: [21500, 2021, 2025], gryaris: [29000, 2020, 2024], s2000: [24000, 1999, 2005], rx8: [4900, 2003, 2011], fc3s: [14500, 1986, 1991], fd3s: [39000, 1993, 2002], sw20: [10500, 1991, 1998],
  s13: [14500, 1989, 1993], rps13: [15500, 1991, 1998], s14: [15000, 1994, 1998], s15: [25500, 1999, 2002], r32: [46000, 1989, 1994], r33: [48000, 1995, 1998], r34: [165000, 1999, 2002], er34: [21000, 1998, 2001], c33: [9500, 1989, 1993], a31: [9000, 1988, 1994], z32: [13500, 1989, 1999], z33: [7400, 2003, 2008], rz34: [41000, 2022, 2025], r35: [72000, 2009, 2022],
  ae86: [21000, 1983, 1987], levin: [19500, 1983, 1987], jzx100: [21500, 1996, 2001], jzx90: [14500, 1992, 1996], a80: [72000, 1993, 2002], a90: [42000, 2019, 2024], nsx: [88000, 1990, 1997], gc8: [12500, 1994, 2000], gdb: [14500, 2001, 2007], evo6: [24500, 1999, 2001], evo9: [29000, 2005, 2007],
  crown: [13500, 2013, 2018], celsior: [5900, 1997, 2000], ls: [52000, 2017, 2022], lc: [69000, 2017, 2023], lx: [118000, 2022, 2025], alphard: [46000, 2018, 2023], century: [142000, 2018, 2024], sclass: [98000, 2021, 2024], gclass: [168000, 2019, 2024], m4: [72000, 2021, 2024], m3e30: [62000, 1986, 1991], p993: [195000, 1995, 1998], p992: [118000, 2019, 2024], f488: [215000, 2015, 2019], huracan: [205000, 2014, 2019], ghost: [240000, 2020, 2024], conti: [148000, 2018, 2023], rrover: [98000, 2022, 2025], model3: [29500, 2019, 2024],
  kpgc10: [210000, 1970, 1972], kenmeri: [62000, 1972, 1977], s30: [44000, 1970, 1977], b510: [21000, 1968, 1972], gt2000: [640000, 1967, 1970], ta22: [23000, 1970, 1977], cosmo: [72000, 1967, 1972], rx3: [32000, 1971, 1977], beetle: [13500, 1964, 1977], mini: [9800, 1991, 2000], i117: [19500, 1973, 1981], y31: [12500, 1987, 1997], figaro: [8900, 1991, 1991], impala: [52000, 1964, 1964], lp500: [620000, 1982, 1985], lc300: [78000, 2021, 2025], fj60: [29000, 1981, 1987], comfort: [3900, 2001, 2017], jpntaxi: [12500, 2017, 2023], elf: [15000, 2012, 2020], dutro: [14000, 2012, 2020],
};
export const worthOf = (kind) => (VALUE[kind] || [6000])[0];

// each part: its stages [name, what it does, euros for a small car]
export const PARTS = [
  { id: 'eng', name: 'Engine', icon: 'engine', st: [['Air filter and exhaust', { pow: 1.07 }, 320], ['Cams and engine map', { pow: 1.17 }, 980], ['Forged rebuild', { pow: 1.32 }, 3400]] },
  { id: 'tur', name: 'Turbo', icon: 'turbo', st: [['More boost', { pow: 1.14 }, 480], ['Bigger turbo, intercooler', { pow: 1.34 }, 1900], ['Large single turbo', { pow: 1.62 }, 4600]], na: [['Small turbo kit', { pow: 1.3, turbo: 1 }, 1500], ['Turbo kit, intercooler', { pow: 1.52, turbo: 1 }, 2900], ['Large single turbo', { pow: 1.8, turbo: 1 }, 5600]] },
  { id: 'gear', name: 'Gearbox', icon: 'gear', st: [['Short shifter', { shift: 0.82 }, 180], ['Clutch and close ratios', { shift: 0.6, close: 1.08 }, 900], ['Sequential gearbox', { shift: 0.34, close: 1.14 }, 4200]] },
  { id: 'tyre', name: 'Tyres', icon: 'tyre', st: [['Sport tyres', { grip: 0.06 }, 280], ['Semi-slicks', { grip: 0.12 }, 640], ['Track tyres', { grip: 0.19 }, 1300]] },
  { id: 'brk', name: 'Brakes', icon: 'brake', st: [['Pads and lines', { brake: 1.06 }, 160], ['Bigger discs', { brake: 1.13 }, 720], ['Six-piston kit', { brake: 1.2 }, 2300]] },
  { id: 'sus', name: 'Suspension', icon: 'spring', st: [['Lowering springs', { soft: 0.82, grip: 0.012 }, 260], ['Coilovers', { soft: 0.6, grip: 0.03 }, 980], ['Race dampers', { soft: 0.44, grip: 0.045 }, 2600]] },
  { id: 'kg', name: 'Weight', icon: 'weight', st: [['Spare wheel and mats out', { kg: 0.97 }, 60], ['Bucket seats, light panels', { kg: 0.92 }, 1100], ['Stripped, carbon parts', { kg: 0.86 }, 3900]] },
  { id: 'dif', name: 'Differential', icon: 'diff', st: [['Limited slip', { drift: 0.8, bite: 0.03 }, 640], ['Two-way, for sliding', { drift: 1, bite: 0.045 }, 1250]] },
];
const PART = Object.fromEntries(PARTS.map((p) => [p.id, p]));
export const stagesOf = (part, D) => { const p = typeof part === 'string' ? PART[part] : part; return p.na && !/t|ev/.test(D.e[4]) ? p.na : p.st; };
// what does not go on this car: an electric one has no engine to breathe on
export function fits(part, D) { const ev = D.e[4] === 'ev'; if (part.id === 'tur' && ev) return false; if (part.id === 'gear' && (ev || D.e[6] === 1)) return false; if (part.id === 'dif' && D.e[3] === 'f') return false; return true; }
export const evName = (part, D, i) => (part.id === 'eng' && D.e[4] === 'ev' ? ['Controller map', 'Bigger inverter', 'Second motor winding'][i] : stagesOf(part, D)[i][0]);

// parts: { eng: 2, tyre: 1 ... } → the sum of what they do
export function tuneOf(parts, D) {
  const T = { pow: 1, kg: 1, grip: 0, shift: 1, close: 1, brake: 1, soft: 1, drift: 0, bite: 0, turbo: 0 };
  for (const p of PARTS) {
    const n = min(parts[p.id] | 0, p.st.length); if (!n || !fits(p, D)) continue; const q = stagesOf(p, D)[n - 1][1];
    for (const k in q) if (k === 'grip' || k === 'bite') T[k] += q[k]; else if (k === 'turbo' || k === 'drift') T[k] = max(T[k], q[k]); else T[k] *= q[k];
  }
  return T;
}
const even = (n) => (n < 200 ? round(n / 5) * 5 : n < 2000 ? round(n / 10) * 10 : round(n / 50) * 50);
// dear cars: up to about three times the price of a small one's part
export function partPrice(kind, D, part, stage) { const k = 0.8 + min(2.4, Math.pow(worthOf(kind) / 14000, 0.55) * 0.75) + min(0.6, D.e[1] / 900); return even(stagesOf(part, D)[stage - 1][2] * k); }
export function partHours(part, stage) { return { eng: [1, 4, 9], tur: [1, 5, 8], gear: [1, 4, 6], tyre: [0.5, 0.5, 0.5], brk: [1, 2, 3], sus: [1.5, 2.5, 3], kg: [0.5, 3, 7], dif: [3, 4] }[part.id][stage - 1]; }

// what somebody would pay for it: its parts count for less than half, dents take some off
export function worthNow(C, D) {
  let n = C.paid ? C.base || C.paid : worthOf(C.kind); for (const p of PARTS) for (let i = 1; i <= (C.parts[p.id] | 0) && i <= p.st.length; i++) n += partPrice(C.kind, D, p, i) * 0.42;
  const H = C.dmg; let cut = 0; if (H) { cut += (H.e || 0) * 0.25; for (const h of H.hits || []) cut += 0.012 + h.d * 0.16; if (H.lost) cut += 0.05; if (H.glass) cut += 0.05; } return even(max(120, n * (1 - min(0.75, cut))));
}

// ---- figures one can compare
const SPR = new WeakMap();
// from 0 to 100 km/h in seconds, driven well (what the driving model would do on a dry road)
export function sprint(S) {
  let t = SPR.get(S); if (t !== undefined) return t; t = 0; const m = S.mass, W = S.wheel.r, wR = S.rpmMax * Math.PI / 30, mu = S.grip * 0.98, sf = S.drv === 'f' ? 1 : S.drv === 'a' ? 0.4 : 0; let u = 0.4, g = 0, h = 0.02, sh = 0, ax = 0;
  while (u < 27.78 && t < 60) {
    t += h; if (sh > 0) sh -= h; let G = S.cvt ? min(S.cvt[1], max(S.cvt[0], 0.92 * wR * W / u)) : S.gears[g], w = u / W * G; if (!S.cvt && w > wR * 0.97 && g < S.gears.length - 1) { g++; sh = S.shiftS; G = S.gears[g]; w = u / W * G; } const k = max(w / wR, 0.3), T = sh > 0 ? 0 : S.Tpk * torque(S, k) * (S.turbo ? 0.94 : 1) * G * 0.86 / W;
    const Fz = m * 9.81, dz = ax * m * S.hg / S.wb, cf = mu * max(0.1 * Fz, Fz * S.wF - dz), cr = mu * max(0.1 * Fz, Fz * (1 - S.wF) + dz), F = min(T * sf, cf) + min(T * (1 - sf), cr); ax = (F - 0.012 * Fz - 0.6 * S.CdA * u * u) / m; if (u > S.vmax) break; u += max(0.001, ax) * h;
  }
  SPR.set(S, t); return t;
}
// how fast it is over a street course, against an everyday car (1)
export function pace(S) { const s = min(16, max(2.6, sprint(S))); return 0.52 + 0.34 * Math.pow(9.5 / s, 0.62) + 0.14 * (S.grip / 0.95) * min(1.15, 0.9 + S.vmax / 600); }
export const figures = (S) => ({ ps: S.ps, kg: round(S.mass), drv: S.drv, t: sprint(S), v: round(S.vmax * 3.6), g: S.grip, b: (S.bk || 1) });
export const DRIVE = { f: 'Front', r: 'Rear', a: 'All four', m: 'Rear', R: 'Rear' };
void abs;
