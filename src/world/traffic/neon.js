// Floor lighting: tubes of coloured light under the sills of tuned cars, thrown on the road
// round them. Which car has it, and in what colours, follows from the car itself (its model
// and seed), so a car looks the same wherever it is met. Most are one colour; a few have
// another at the ends, breathe, drift between two colours or run through all of them.
const C = {
  magenta: [1.0, 0.05, 0.62], violet: [0.5, 0.08, 1.0], blue: [0.05, 0.2, 1.0], cyan: [0.02, 0.75, 1.0], teal: [0.0, 1.0, 0.55],
  green: [0.12, 1.0, 0.08], lime: [0.62, 1.0, 0.02], amber: [1.0, 0.42, 0.02], red: [1.0, 0.03, 0.03], pink: [1.0, 0.28, 0.6], white: [0.72, 0.82, 1.0],
};
export const NEONS = [...Object.keys(C), 'all'];
export const neonHex = (n) => '#' + (C[n] || [1, 1, 1]).map((v) => Math.round(255 * Math.pow(v, 1 / 2.2)).toString(16).padStart(2, '0')).join('');
const ONE = ['magenta', 'violet', 'violet', 'blue', 'blue', 'cyan', 'cyan', 'teal', 'green', 'lime', 'amber', 'red', 'red', 'pink', 'white'];
const TWO = [['magenta', 'cyan'], ['violet', 'blue'], ['blue', 'red'], ['pink', 'violet'], ['cyan', 'green'], ['amber', 'magenta'], ['white', 'blue'], ['violet', 'teal']];
const hash = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233 + 4.17) * 43758.5453; return v - Math.floor(v); };
const MAP = new WeakMap();

// the floor lighting of a car (P: its pick), or null: { mode, a, b, ph, night }
export function neonOf(P) {
  let N = MAP.get(P);
  if (N !== undefined) return N;
  N = null;
  const K = P.S.kit;
  // (a car somebody has had done up: what they chose)
  if (P.own) { if (P.neon) { const a = C[P.neon] || C.blue; N = { mode: P.neon === 'all' ? 'all' : 'one', a, b: a, ph: 0, on: 0 }; } }
  else if (K.tuned) {
    let h = 0; for (const c of P.kind) h = (h * 31 + c.charCodeAt(0)) % 9973;
    const r = hash(h, P.seed);
    // (the low limousines and the show cars more often than the ones built for the track)
    if (r < (K.name === 'race' ? 0.4 : K.name === 'vip' ? 0.85 : 0.72)) {
      const q = hash(P.seed + 3, h), t = hash(h + 11, P.seed + 5), two = TWO[Math.floor(q * TWO.length)], one = C[ONE[Math.floor(q * ONE.length)]];
      const mode = t < 0.6 ? 'one' : t < 0.74 ? 'two' : t < 0.84 ? 'breathe' : t < 0.94 ? 'fade' : 'all';
      N = { mode, a: mode === 'one' || mode === 'breathe' ? one : C[two[0]], b: C[two[1]], ph: q * 17 + h % 7, on: hash(P.seed + 23, h + 2) };
    }
  }
  MAP.set(P, N);
  return N;
}
const A = [0, 0, 0], B = [0, 0, 0], OUT = { side: A, end: B };
const hue = (o, t) => { for (let i = 0; i < 3; i++) { const k = Math.abs(((t + i / 3) % 1 + 1) % 1 * 6 - 3) - 1; o[i] = Math.pow(k < 0 ? 0 : k > 1 ? 1 : k, 1.8); } return o; };
// its light now: { side, end }, the colours under the sills and under the bumpers
export function neonNow(N, t) {
  t += N.ph;
  if (N.mode === 'all') { hue(A, t * 0.09); hue(B, t * 0.09 + 0.22); return OUT; }
  let k = 1, f = 0;
  if (N.mode === 'breathe') k = 0.55 + 0.45 * Math.sin(t * 1.5);
  else if (N.mode === 'fade') f = 0.5 + 0.5 * Math.sin(t * 0.55);
  const e = N.mode === 'two' ? 1 : f;
  for (let i = 0; i < 3; i++) { A[i] = (N.a[i] + (N.b[i] - N.a[i]) * f) * k; B[i] = (N.a[i] + (N.b[i] - N.a[i]) * e) * k; }
  return OUT;
}
