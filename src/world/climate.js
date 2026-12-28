// The weather of Tokyo, day after day.
//
// How often it is fine, dull or wet follows the Japan Meteorological Agency's normals for Tokyo
// (1991-2020): the share of fine, cloudy, rainy and snowy days in each month, the days with
// thunder and with fog, and how many days in a row stay alike. The game begins on the first of
// April, when the cherry trees are out, and the calendar goes on from there.
//
// Everything is worked out from one number (the seed): the weather of any day and hour can be
// asked for, always gives the same answer, and nothing but the seed and the day has to be saved.
const DAYS = [ // [fine, cloudy, rain, snow] in % of the days of the month
  [74.8, 6.9, 9.3, 8.9], [65.0, 11.4, 11.1, 12.5], [54.5, 14.1, 26.9, 4.5], [51.0, 17.4, 31.2, 0.3], [44.6, 22.7, 32.7, 0], [28.0, 33.3, 38.7, 0],
  [34.9, 31.3, 33.8, 0], [47.7, 26.9, 25.4, 0], [40.7, 22.6, 36.7, 0], [44.6, 21.4, 34.0, 0], [60.3, 15.1, 24.4, 0.1], [73.5, 8.9, 15.5, 2.0],
];
const THUNDER = [0.2, 0.2, 0.5, 1.1, 1.6, 1.2, 2.5, 3.2, 2.5, 0.8, 0.4, 0.2];      // days a month
const FOG = [0, 0, 0, 0.4, 0.2, 0.1, 0.1, 0, 0.1, 0.1, 0.4, 0];
const DEW = [0.3, 0.3, 0.4, 0.5, 0.45, 0.35, 0.22, 0.22, 0.4, 0.55, 0.55, 0.4];      // how often a dry night ends in thin fog
const CLOUD = [4.3, 5.4, 6.2, 6.7, 7.4, 8.5, 8.0, 7.4, 7.8, 7.1, 5.9, 4.7];        // mean cover in tenths
const LEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const FIRST = 90;            // the first of April, counted from the first of January
const STAY = 0.36;           // how strongly a day takes after the one before

// day of the year (0..364) and month (0..11) of game day d
export const yearDay = (d) => (((FIRST + d) % 365) + 365) % 365;
export function monthOf(d) { let y = yearDay(d), m = 0; while (y >= LEN[m]) y -= LEN[m++]; return m; }
// sunrise and sunset (hours) on game day d
export function sunHours(d) {
  const len = 12.15 + 2.42 * Math.cos((yearDay(d) - 172) / 365 * Math.PI * 2);
  return [11.7 - len / 2, 11.7 + len / 2];
}

export class Climate {
  constructor(seed) { this.seed = seed >>> 0; this.types = []; this.plans = new Map(); this.banks = new Map(); }
  r(d, k) { // a random number 0..1 for day d
    let h = (this.seed ^ Math.imul(d + 1, 0x9e3779b1) ^ Math.imul(k + 7, 0x85ebca6b)) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0; h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  }
  // 's' fine, 'c' dull, 'r' wet, 'n' the rare snow of the winter months
  type(d) {
    if (d < 0) return this.type(0);
    for (let i = this.types.length; i <= d; i++) {
      if (i && this.r(i, 1) < STAY) { this.types.push(this.types[i - 1]); continue; }
      const p = DAYS[monthOf(i)];
      let q = this.r(i, 2) * (p[0] + p[1] + p[2] + p[3]);
      this.types.push((q -= p[0]) < 0 ? 's' : (q -= p[1]) < 0 ? 'c' : (q -= p[2]) < 0 || !p[3] ? 'r' : 'n');
    }
    return this.types[d];
  }
  // a day of snow, asked for (the season chosen by hand)
  snowOn(d) { this.type(d); this.types[d] = 'n'; this.plans.delete(d); this.banks.clear(); }
  // the day's weather, hour by hour: [from, state, how much of it 0..1]
  plan(d) {
    let P = this.plans.get(d);
    if (P) return P;
    if (this.plans.size > 40) this.plans.clear();
    const t = this.type(d), m = monthOf(d), r = (k) => this.r(d, k), fine = DAYS[m][0] / 100;
    P = [];
    if (t === 's') {
      // (how much cloud drifts by on a fine day: what the month's mean leaves over)
      const cover = Math.max(0.05, Math.min(0.75, (CLOUD[m] - (1 - fine) * 9.5) / fine / 10));
      P.push([0, 'clear', Math.min(1, cover * (0.4 + r(3) * 1.2))]);
      if (r(4) < cover) { const a = 6 + r(5) * 9, l = 3 + r(6) * 6; P.push([a, 'cloudy', r(7) * 0.4]); if (a + l < 24) P.push([a + l, 'clear', cover * r(8)]); }
    } else if (t === 'c') {
      P.push([0, 'cloudy', 0.4 + r(3) * 0.6]);
      if (r(4) < FOG[m] / (LEN[m] * DAYS[m][1] / 100)) { P[0] = [0, 'mist', 0.6 + r(9) * 0.4]; P.push([7 + r(5) * 3, 'cloudy', 0.5]); }
      else if (r(4) > 0.72) { const a = 3 + r(5) * 16; P.push([a, 'drizzle', 0.3 + r(6) * 0.4], [a + 1 + r(7) * 2.5, 'cloudy', 0.7]); }
    } else if (t === 'n') {
      // snow out of a grey sky, for hours
      const a = r(4) * 8, l = 6 + r(5) * 8; P.push([0, 'cloudy', 0.9], [a, 'snow', 0.4 + r(6) * 0.6], [Math.min(23, a + l), 'cloudy', 0.5]);
    } else {
      // a wet day: clouds, thin rain, the rain itself, thin rain again, clouds
      const on = this.type(d - 1) === 'r' && r(3) < 0.5, l = 5 + r(4) * 10, a = on ? 0 : 1 + r(5) * Math.max(1, 21 - l);
      if (a > 0) P.push([0, 'cloudy', 0.8]);
      if (r(6) < 0.25) P.push([a, 'drizzle', 0.4 + r(7) * 0.6]);
      else {
        const b = a + (on ? 0 : 0.7 + r(8)), e = a + l - 0.8 - r(9), k = 0.35 + r(7) * 0.65;
        if (!on) P.push([a, 'drizzle', 0.5]);
        P.push([b, 'rain', k]);
        if (r(10) < THUNDER[m] / (LEN[m] * DAYS[m][2] / 100)) { const s = b + 0.5 + r(11) * Math.max(0.5, e - b - 3); P.push([s, 'storm', 1], [s + 1 + r(12) * 1.8, 'rain', k]); }
        P.push([Math.max(e, P[P.length - 1][0] + 0.6), 'drizzle', 0.5]);
      }
      const end = Math.max(a + l, P[P.length - 1][0] + 0.6);
      if (end < 24) P.push([end, 'cloudy', this.type(d + 1) === 's' ? 0.3 : 0.75]);
    }
    this.plans.set(d, P);
    return P;
  }
  at(d, h) {
    const P = this.plan(d);
    let q = P[0];
    for (const p of P) if (p[0] <= h) q = p;
    return q;
  }
  // Thin fog near the ground, when there is a reason for it: at the end of a cool, damp night, over
  // the wet streets once the rain has gone, and on some calm evenings. [from, to, how much], in hours
  // of day d (past 24: on into the next).
  fogs(d) {
    let F = this.banks.get(d);
    if (F) return F;
    if (this.banks.size > 40) this.banks.clear();
    const [up, down] = sunHours(d), m = monthOf(d), r = (k) => this.r(d, k), P = this.plan(d), wet = (s) => s === 'rain' || s === 'drizzle' || s === 'storm';
    F = [];
    if (r(60) < DEW[m] * (d > 0 && this.type(d - 1) === 'r' ? 1.5 : 1)) F.push([up - 1.4 - r(61) * 1.4, up + 1 + r(62) * 1.6, 0.45 + r(63) * 0.55]);
    for (let i = 1; i < P.length; i++) if (wet(P[i - 1][1]) && !wet(P[i][1]) && r(64) < 0.65) F.push([P[i][0] - 0.3, P[i][0] + 1.3 + r(65) * 1.9, 0.45 + r(66) * 0.5]);
    if (r(67) < 0.12 + DEW[m] * 0.45) { const a = down + 1 + r(68) * 4.5; F.push([a, a + 1.2 + r(69) * 1.8, 0.35 + r(70) * 0.45]); }
    this.banks.set(d, F);
    return F;
  }
  // how much of it there is at this hour (0..1): it comes and goes slowly, the sun dries it up, wind
  // and heavy rain leave none
  fog(d, h) {
    const s = this.at(d, h)[1]; if (s === 'storm' || s === 'snow') return 0;
    let k = 0; const e = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    for (const [D, H] of [[d, h], [d - 1, h + 24]]) if (D >= 0) for (const [a, b, n] of this.fogs(D)) if (H > a && H < b) k = Math.max(k, n * e((H - a) / (b - a) / 0.35) * e((b - H) / (b - a) / 0.4));
    const [up, down] = sunHours(d), sun = e((h - up - 1.2) / 1.6) * e((down + 0.4 - h) / 1.4);
    return k * (1 - sun * (s === 'clear' ? 1 : 0.45)) * (s === 'rain' ? 0.35 : 1);
  }
}
