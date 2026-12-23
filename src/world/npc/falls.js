// Knocked about: what a body does when somebody runs into it. A light knock is taken with a step or
// a turn of the shoulders, a harder one with a few hurried steps, a hard one puts them on the ground
// (onto the backside, flat on the back, onto hands and knees) and they get up again.
//
// The falls are keyframes of the hips, the spine, the feet and the hands, joined by smooth curves;
// both the people (npc/pose.js) and the player (player/anim.js) are posed from them, they share the
// skeleton. In the figure's own frame: +z ahead, y from the ground. d: how far the hips are down
// (0 standing, 1 on the ground), oz: how far they moved, p: pitches of hips, spine, chest, neck,
// head (+ forward), y: a turn of the trunk, L / R: a foot [x, y, z, pitch], l / r: a hand [x, y, z],
// w: how much the hands go where they are told, g: hands flat on the ground.
const CH = 28, N0 = [0, 0, 0, 0, 0, 0, 0, 0, -0.09, 0.08, 0, 0, 0.09, 0.08, 0, 0, -0.19, 0.87, 0.04, 0.19, 0.87, 0.04, 0, 0, 0, 0, 0, 0];
const SLOT = { d: 0, oz: 1, p: 2, y: 7, L: 8, R: 12, l: 16, r: 19, w: 22, g: 23 };
const both = (x, y, z) => ({ l: [-x, y, z], r: [x, y, z] });

const UP = (t) => [   // from sitting on the ground: forward over the feet and up
  [t, { d: 0.95, oz: -0.3, p: [0.22, 0.32, 0.1, 0, -0.1], y: 0, L: [-0.11, 0.08, 0.06, 0], R: [0.12, 0.08, 0.13, 0], ...both(0.2, 0.42, 0.12), w: 1, g: 0 }],
  [t + 0.42, { d: 0.56, oz: -0.1, p: [0.55, 0.32, 0.1, -0.05, -0.25], L: [-0.11, 0.08, 0.03, 0], R: [0.12, 0.08, 0.13, 0], ...both(0.16, 0.5, 0.24) }],
  [t + 0.9, { d: 0.1, oz: -0.01, p: [0.16, 0.12, 0.05, 0, -0.08], ...both(0.18, 0.78, 0.12), w: 0.7 }],
  [t + 1.25, { d: 0, oz: 0, p: [0, 0, 0, 0, 0], L: [-0.09, 0.08, 0, 0], R: [0.09, 0.08, 0.02, 0], w: 0 }],
];
const KEYS = {
  back: [
    [0, {}],
    [0.12, { d: 0.02, oz: -0.03, p: [-0.12, -0.1, -0.12, 0.05, 0.28], ...both(0.27, 1.16, 0.26), w: 1 }],
    [0.32, { d: 0.3, oz: -0.22, p: [-0.2, 0.12, 0.05, 0.1, 0.2], L: [-0.1, 0.08, 0.1, 0], R: [0.12, 0.15, 0.2, -0.3], ...both(0.38, 1.02, 0.02) }],
    [0.56, { d: 1, oz: -0.42, p: [-0.34, 0.12, 0.08, 0.1, 0.28], L: [-0.14, 0.14, 0.26, -0.35], R: [0.14, 0.2, 0.34, -0.4], ...both(0.3, 0.13, -0.62), g: 1 }],
    [0.7, { d: 0.95, L: [-0.14, 0.1, 0.22, -0.2], R: [0.14, 0.12, 0.3, -0.2] }],
    [0.9, { d: 1, p: [-0.3, 0.06, 0.05, 0.05, 0.05], L: [-0.14, 0.08, 0.2, 0], R: [0.15, 0.08, 0.3, 0], ...both(0.27, 0.1, -0.68) }],
    [1.25, { p: [-0.3, 0.08, 0.06, 0.05, 0.2], y: 0.12 }],
    [1.5, { p: [-0.26, 0.1, 0.06, 0, -0.05], y: -0.1 }],
    ...UP(1.95),
  ],
  rub: [      // the same, holding the head for a moment
    [0, {}],
    [0.14, { d: 0.03, oz: -0.03, p: [-0.1, -0.12, -0.14, 0.05, 0.25], y: 0.25, l: [-0.3, 1.2, 0.2], r: [0.34, 1.0, 0.3], w: 1 }],
    [0.36, { d: 0.36, oz: -0.24, p: [-0.24, 0.1, 0.05, 0.1, 0.2], y: 0.3, L: [-0.12, 0.12, 0.16, -0.2], R: [0.12, 0.08, 0.06, 0], ...both(0.4, 0.95, -0.05) }],
    [0.6, { d: 1, oz: -0.4, p: [-0.3, 0.16, 0.08, 0.12, 0.3], y: 0.16, L: [-0.15, 0.18, 0.32, -0.4], R: [0.14, 0.1, 0.14, 0], l: [-0.32, 0.12, -0.58], r: [0.3, 0.15, -0.6], g: 1 }],
    [0.76, { d: 0.96 }],
    [0.95, { d: 1, p: [-0.24, 0.16, 0.1, 0.08, 0.2], L: [-0.15, 0.08, 0.34, 0], R: [0.15, 0.08, 0.16, 0], l: [-0.28, 0.1, -0.64], r: [0.24, 0.4, -0.35], g: 0.7 }],
    [1.3, { p: [-0.16, 0.24, 0.16, 0.12, 0.32], y: 0, r: [0.1, 0.83, -0.36], g: 0.5 }],
    [1.85, { p: [-0.16, 0.24, 0.16, 0.1, 0.24], r: [0.09, 0.8, -0.34] }],
    ...UP(2.35),
  ],
  flat: [
    [0, {}],
    [0.12, { d: 0.02, oz: -0.05, p: [-0.16, -0.12, -0.14, 0, 0.3], ...both(0.32, 1.2, 0.2), w: 1 }],
    [0.32, { d: 0.36, oz: -0.3, p: [-0.5, 0, 0, 0.1, 0.3], L: [-0.1, 0.16, 0.16, -0.2], R: [0.12, 0.22, 0.24, -0.4], ...both(0.45, 0.95, -0.1) }],
    [0.54, { d: 1, oz: -0.46, p: [-0.95, 0.1, 0.12, 0.15, 0.35], L: [-0.14, 0.34, 0.12, -0.5], R: [0.15, 0.42, 0.18, -0.5], ...both(0.45, 0.32, -0.7), g: 0.6 }],
    [0.7, { d: 1.05, p: [-1.4, 0.0, 0.04, 0.12, 0.25], L: [-0.14, 0.32, 0.14, -0.4], R: [0.15, 0.36, 0.2, -0.4], ...both(0.5, 0.11, -0.78), g: 0 }],
    [0.98, { d: 1.06, p: [-1.45, -0.02, 0, 0.05, 0.06], L: [-0.14, 0.08, 0.18, 0], R: [0.16, 0.08, 0.3, 0], ...both(0.48, 0.09, -0.74) }],
    [1.65, { p: [-1.45, 0, 0.02, 0.08, 0.14], y: 0.05 }],
    [2.15, { d: 1, oz: -0.44, p: [-0.5, 0.3, 0.2, 0.1, 0.2], y: 0.1, L: [-0.14, 0.08, 0.16, 0], R: [0.15, 0.08, 0.24, 0], ...both(0.28, 0.12, -0.72), g: 1 }],
    [2.5, { p: [-0.26, 0.16, 0.1, 0.05, 0.08], y: 0, ...both(0.27, 0.1, -0.68) }],
    ...UP(2.85),
  ],
  front: [
    [0, {}],
    [0.13, { d: 0.05, oz: 0.05, p: [0.22, 0.16, 0.08, -0.1, -0.2], R: [0.1, 0.15, 0.24, 0.1], L: [-0.09, 0.1, -0.05, 0.4], ...both(0.24, 1.08, 0.38), w: 1 }],
    [0.34, { d: 0.32, oz: 0.12, p: [0.78, 0.2, 0.08, -0.15, -0.3], R: [0.11, 0.08, 0.12, 0.3], L: [-0.11, 0.14, -0.24, 0.9], ...both(0.2, 0.42, 0.62) }],
    [0.52, { d: 0.58, oz: 0.14, p: [1.4, 0.06, 0.03, -0.15, -0.35], R: [0.12, 0.11, -0.24, 1.2], L: [-0.12, 0.1, -0.28, 1.25], ...both(0.19, 0.13, 0.6), g: 1 }],
    [0.66, { d: 0.63, p: [1.44, 0.1, 0.05, -0.05, -0.1] }],
    [0.86, { d: 0.585, p: [1.4, 0.04, 0.02, -0.05, 0.1], ...both(0.19, 0.12, 0.6), R: [0.12, 0.09, -0.27, 1.3], L: [-0.12, 0.09, -0.27, 1.3] }],
    [1.35, { p: [1.36, 0, 0, -0.15, -0.3], y: 0.05 }],
    [1.8, { d: 0.5, oz: 0.05, p: [0.95, 0.12, 0.05, -0.1, -0.35], y: 0, R: [0.13, 0.09, 0.2, 0], l: [-0.2, 0.13, 0.5], r: [0.16, 0.5, 0.3], g: 0.6 }],
    [2.2, { d: 0.34, oz: 0.04, p: [0.5, 0.18, 0.06, -0.05, -0.2], R: [0.12, 0.08, 0.17, 0], L: [-0.1, 0.1, -0.16, 0.6], ...both(0.16, 0.56, 0.3), g: 0 }],
    [2.65, { d: 0.04, oz: 0.02, p: [0.1, 0.08, 0.03, 0, 0], L: [-0.09, 0.08, 0.02, 0], R: [0.1, 0.08, 0.1, 0], w: 0.5 }],
    [2.95, { d: 0, oz: 0, p: [0, 0, 0, 0, 0], R: [0.09, 0.08, 0.02, 0], w: 0 }],
  ],
};
// each channel as its own row of keys, with the slopes of a curve that never overshoots them
const ROWS = {}; export const FALL_T = {};
for (const k in KEYS) {
  const K = KEYS[k], T = K.map((q) => q[0]), n = T.length, Y = Array.from({ length: CH }, () => new Float32Array(n)), M = Array.from({ length: CH }, () => new Float32Array(n)); const cur = [...N0];
  K.forEach(([, o], i) => { for (const s in o) { const v = o[s]; if (Array.isArray(v)) v.forEach((x, j) => { cur[SLOT[s] + j] = x; }); else cur[SLOT[s]] = v; } for (let c = 0; c < CH; c++) Y[c][i] = cur[c]; });
  for (let c = 0; c < CH; c++) for (let i = 1; i < n - 1; i++) { const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i], d0 = (Y[c][i] - Y[c][i - 1]) / h0, d1 = (Y[c][i + 1] - Y[c][i]) / h1; M[c][i] = d0 * d1 <= 0 ? 0 : (3 * (h0 + h1)) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1); }
  ROWS[k] = { T, Y, M, n }; FALL_T[k] = T[n - 1];
}
const OUT = new Float32Array(CH);
// the figure t seconds into a fall: the channels above (one array, used again by the next call)
export function fallAt(kind, t) {
  const R = ROWS[kind], T = R.T; let i = 0; while (i < R.n - 2 && t > T[i + 1]) i++; const h = T[i + 1] - T[i], u = Math.max(0, Math.min(1, (t - T[i]) / h)), u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = (u3 - 2 * u2 + u) * h, c = 3 * u2 - 2 * u3, d = (u3 - u2) * h;
  for (let q = 0; q < CH; q++) { const Y = R.Y[q], M = R.M[q]; OUT[q] = a * Y[i] + b * M[i] + c * Y[i + 1] + d * M[i + 1]; } return OUT;
}

// ---- staying on the feet: how long each takes
export const KNOCK_T = { step: 0.85, turn: 0.8, stagger: 1.35, reel: 1.5 };
// hurried steps the way one was pushed: how far along the body is (0..1) after t of T seconds, and
// where foot i is on that way (it stands still while the body moves on, then catches up)
export const along = (t, T) => { const u = Math.max(0, Math.min(1, t / (T * 0.72))); return 1 - (1 - u) * (1 - u) * (1 - u); };
const PLAN = { step: [[1, 0.02, 0.24, 1.3], [1, 0.48, 0.74, 0]], turn: [[0, 0.03, 0.25, 1.2], [0, 0.48, 0.72, 0]], stagger: [[1, 0, 0.17, 0.62], [0, 0.17, 0.36, 1.05], [1, 0.38, 0.58, 1.16], [0, 0.66, 0.9, 1]], reel: [[0, 0, 0.16, 0.5], [1, 0.16, 0.34, 0.92], [0, 0.34, 0.54, 1.14], [1, 0.56, 0.76, 1.1], [0, 0.86, 1.1, 1], [1, 1.12, 1.32, 1]] };
export function stepAt(kind, i, t, o) {
  let at = 0, y = 0; for (const [f, a, b, to] of PLAN[kind]) { if (f !== i || t <= a) continue; const u = Math.min(1, (t - a) / (b - a)); if (u >= 1) { at = to; y = 0; } else { const e = u * u * (3 - 2 * u); at += (to - at) * e; y = Math.sin(Math.PI * u); } } o[0] = at; o[1] = y; return o;
}
// which one: by how hard the knock is (m/s) and from where (a: the way of the push in the person's
// own frame, 0 = from behind); r1, r2: two random numbers
export function pickKnock(v, a, r1, r2) {
  const down = v < 3 ? 0 : v < 5 ? 0.38 : v < 7.5 ? 0.62 : 0.92; if (r1 < down) return Math.abs(a) < 1.35 ? 'front' : v > 5.5 && r2 < 0.34 ? 'flat' : r2 < 0.68 ? 'back' : 'rub';
  if (v < 2.3) return r2 < 0.5 ? 'step' : 'turn'; return r2 < 0.55 ? 'stagger' : r2 < 0.85 ? 'reel' : 'turn';
}
