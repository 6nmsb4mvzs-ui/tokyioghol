// Shorthands for the car catalogue: outlines, lamps and the usual proportions of a body type,
// so that a car's entry holds only what makes it that car.
// Measures: s back from the front bumper, y up from the road; on the front and back faces
// across from the middle.

// four corners: at a0 from l0 to h0, at a1 from l1 to h1
export const q = (a0, l0, h0, a1, l1, h1) => [[a0, l0], [a1, l1], [a1, h1], [a0, h0]];
// a round lamp with a bright ring: front or back
export const O = (f, a, y, r, st = 'bulb', ring = 'silver', o = {}) => [f, 'round', [a, y, r, st], { ring, ...o }];
export const F = (st, Q, o) => ['F', st, Q, o || {}];
export const B = (st, Q, o) => ['B', st, Q, o || {}];
export const S = (st, Q, o) => ['S', st, Q, o || {}];
// a headlamp: housing, lamps in it [[a, y, r], ...], its amber end
export const HL = (Q, bulbs = [], amber = null, o = {}) => [F(o.c || 'lens', Q, { r: o.r ?? 0.014, rim: o.rim, rw: o.rw }), ...bulbs.map(([a, y, r, st, ring]) => O('F', a, y, r, st || 'bulb', ring === undefined ? 'silver' : ring, { rw: 0.008 })), ...(amber ? [F('amber', amber, { r: 0.01 })] : [])];
export const txt = (f, str, a, y, size, face = 'geobold', c = '#c9cdd1', o = {}) => [f, 'text', [str, a, y, size], { face, c, ...o }];
export const badge = (y, r = 0.045, o = {}) => ['F', 'badge', [0, y, r], o];
export const badgeB = (y, r = 0.04, o = {}) => ['B', 'badge', [0, y, r], o];
export const gapF = (y, u = 1.2) => ['F', 'gap', [[0, y], [u, y]]];
export const gapB = (y, u = 1.1) => ['B', 'gap', [[0, y], [u, y]]];

export const SEC = {
  soft: [[0, 0.05], [0.1, 0.018], [0.3, 0.002], [0.55, 0], [0.8, 0.006], [0.91, 0.016], [0.965, 0.032], [1, 0.06]],
  box: [[0, 0.03], [0.07, 0.008], [0.3, 0], [0.7, 0.002], [0.72, 0.006], [0.9, 0.014], [0.965, 0.026], [1, 0.05]],
  // a crease along the shoulder, the doors drawn in under it
  mod: [[0, 0.045], [0.06, 0.018], [0.15, 0.012], [0.3, 0.032], [0.5, 0.022], [0.72, 0], [0.75, 0.003], [0.9, 0.022], [0.97, 0.042], [1, 0.062]],
  old: [[0, 0.07], [0.12, 0.03], [0.35, 0.006], [0.6, 0], [0.63, 0.004], [0.85, 0.012], [0.95, 0.028], [1, 0.055]],
  round: [[0, 0.1], [0.15, 0.045], [0.4, 0.005], [0.6, 0], [0.8, 0.018], [0.92, 0.045], [1, 0.085]],
  flat: [[0, 0.02], [0.05, 0.004], [0.3, 0], [0.75, 0], [0.92, 0.008], [1, 0.03]],
};
const TYPE = {
  coupe: { sec: SEC.soft, nose: [0.75, 3.6], tail: [0.6, 4.2], gh: { shelf: 0.05, lean: 0.2, bow: [0.18, 0.07, 0.12, 0.12], tap: [0, 0.06] } },
  sedan: { sec: SEC.soft, nose: [0.65, 4], tail: [0.5, 4.6], gh: { shelf: 0.048, lean: 0.17, bow: [0.16, 0.06, 0.1, 0.1], tap: [0, 0.045] } },
  hatch: { sec: SEC.soft, nose: [0.65, 3.8], tail: [0.45, 4.2], gh: { shelf: 0.045, lean: 0.16, bow: [0.16, 0.06, 0.05, 0.05], tap: [0, 0.03], rm: [0.09, 0.12, 0.92] } },
  van: { sec: SEC.box, nose: [0.42, 4.4], tail: [0.26, 5.5], gh: { shelf: 0.03, lean: 0.12, bow: [0.12, 0.05, 0.02, 0.02], tap: [0, 0.005], rm: [0.08, 0.1, 0.92] } },
  suv: { sec: SEC.box, nose: [0.5, 4.4], tail: [0.35, 5], gh: { shelf: 0.045, lean: 0.14, bow: [0.14, 0.05, 0.03, 0.03], tap: [0, 0.02], rm: [0.09, 0.12, 0.92] } },
};
export function car(type, o) {
  const T = TYPE[type];
  return { ...T, type, ...o, gh: { ...T.gh, ...o.gh } };
}

// the shoulder line from the nose to the tail: y0 the nose, pts in between, yE the tail
export const top = (L, y0, pts, yE) => [[0, y0], [0.2, y0 + 0.055], ...pts, [L - 0.14, yE + 0.02], [L, yE]];
// the front and the back from the side: foot b, top y, set how far the top lies back, bump the
// height of the bumper's top edge
export const fp = (b, y, set = 0.08, bump = y - 0.14) => [[b, 0.05], [b + 0.05, 0], [bump - 0.04, 0], [bump + 0.01, 0.01 + set * 0.2], [y - 0.045, 0.012 + set * 0.55], [y, set + 0.02]];
export const rp = (b, y, set = 0.05, bump = 0.6) => [[b, 0.1], [b + 0.1, 0.02], [bump - 0.1, 0], [bump, 0.002], [bump + 0.035, 0.012 + set * 0.3], [y - 0.04, 0.012 + set * 0.7], [y, set + 0.03]];
// a roof: front edge s0, back edge s1, height h
export const roof = (s0, s1, h, d = 0.045, e = 0.03) => [[s0, h - d], [s0 + (s1 - s0) * 0.25, h - d * 0.22], [s0 + (s1 - s0) * 0.5, h], [s0 + (s1 - s0) * 0.78, h - e * 0.35], [s1, h - e]];
