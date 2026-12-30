// Cats and dogs, squirrels: everything that walks on four paws.
import { bar, egg, trunk, mirrored, mix, smooth, clamp } from './sculpt.mjs';
import { CATS, DOGS } from '../../src/world/wildlife/bones.js';
const { sin, cos, PI, hypot, sqrt, abs, max, min } = Math;
export const swap = (b) => (b === 'earL' ? 'earR' : b === 'lidL' ? 'lidR' : b === 'eyeL' ? 'eyeR' : b[0] === 'F' && b[1] === 'L' ? 'FR' + b[2] : b[0] === 'H' && b[1] === 'L' ? 'HR' + b[2] : b);
export const REG = { fur: 0, ear: 1, eye: 2, lid: 3, whisker: 4, mouth: 5 };
const both = (L) => L.flatMap((s) => [s, mirrored(s, swap)]);
const unit = (v) => { const l = hypot(...v) || 1; return v.map((c) => c / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => a.map((c, i) => c - b[i]), madd = (a, b, k) => a.map((c, i) => c + b[i] * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// ---------------------------------------------------------------- small parts put on the sculpture
const one = (b) => new Map([[b, 1]]);
const both2 = (f) => { const a = f(1), b = f(-1); return [a, b]; };
// an ear: a cupped leaf, outside fur, inside skin. o: { at, h, w, up: way it points, out: way it opens, cup, tip, fold }
export function ear(o, s) {
  const bone = s > 0 ? 'earL' : 'earR', m = (p) => [p[0] * s, p[1], p[2]], up = unit(o.up), op = unit(sub(o.out, up.map((c) => c * dot(o.out, up)))), sd = cross(up, op), nu = o.nu || 7, nv = o.nv || 6, V = [], I = [], th = o.th || 0.0016;
  const P = (u, v, t) => { const a = (u * 2 - 1), W = o.w / 2 * (o.shape ? o.shape(v) : (1 - v) ** 0.62 * (1 - 0.12 * v) + 0.03 * (1 - v)), cup = o.cup * (1 - a * a) * (1 - 0.55 * v); if (o.path) { const q = o.path(v); return madd(madd(q.c, q.sd, a * W), q.op, -cup - t); } return madd(madd(madd(o.at, up, v * o.h), sd, a * W), op, -cup - t); };
  for (const side of [0, 1]) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv * 0.995, e = 1e-3, t = side ? th * (1 - 0.6 * v) : 0, p = P(u, v, t), a = P(min(1, u + e), v, t), b = P(max(0, u - e), v, t), c = P(u, min(0.999, v + e), t), d = P(u, max(0, v - e), t); let n = unit(cross(sub(a, b), sub(c, d))); if ((dot(n, o.path ? o.path(v).op : op) > 0) === (side === 1)) n = n.map((q) => -q);
    const edge = abs(u * 2 - 1); V.push({ p: m(p), n: m(n), w: v < 0.05 ? new Map([['head', 0.6], [bone, 0.4]]) : one(bone), len: side ? o.len * (1 - 0.5 * v) : o.len * 0.25 * smooth(0.6, 1, edge), c: m(o.path ? o.path(v).up : up), ao: side ? 0.8 + 0.2 * v : 0.35 + 0.55 * v, r: side ? 0 : REG.ear, x: side ? 1 : edge, y: side ? 0.9 : v });
  }
  const id = (k, i, j) => k * (nu + 1) * (nv + 1) + j * (nu + 1) + i, q = (a, b, c, d, f) => (f ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c)); const A = V[id(0, 0, 0)].p, B = V[id(0, 1, 0)].p, C = V[id(0, 0, 1)].p, face = dot(cross(sub(B, A), sub(C, A)), V[id(0, 0, 0)].n) > 0;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { q(id(0, i, j), id(0, i + 1, j), id(0, i + 1, j + 1), id(0, i, j + 1), face); q(id(1, i, j), id(1, i + 1, j), id(1, i + 1, j + 1), id(1, i, j + 1), !face); }
  for (let j = 0; j < nv; j++) { q(id(0, 0, j), id(0, 0, j + 1), id(1, 0, j + 1), id(1, 0, j), face); q(id(0, nu, j), id(0, nu, j + 1), id(1, nu, j + 1), id(1, nu, j), !face); }
  const i1 = [], S = (i) => min(nu, i), step = nu >= 6 ? [0, 2, nu - 2, nu] : [0, nu >> 1, nu]; for (let k = 0; k < step.length - 1; k++) for (const [a, b] of [[0, nv >> 1], [nv >> 1, nv]]) { const L = S(step[k]), R = S(step[k + 1]), put = (sd2, f) => { const z = [id(sd2, L, a), id(sd2, R, a), id(sd2, R, b), id(sd2, L, b)]; if (f) i1.push(z[0], z[1], z[2], z[0], z[2], z[3]); else i1.push(z[0], z[2], z[1], z[0], z[3], z[2]); }; put(0, face); put(1, !face); }
  return { v: V, i: I, i1 };
}
// an eyeball (x, y of a point: how far round from the pupil, sideways and up) and its upper and lower lid
export function eyes(K, s, o = {}) {
  const tilt = o.tilt || 0;
  const c = [K.eye[0] * s, K.eye[1], K.eye[2]], r = K.eyeR, ax = unit([K.axis[0] * s, K.axis[1], K.axis[2]]), rt = unit(cross([0, 1, 0], ax)), up = cross(ax, rt), V = [], I = [], n = 12, m = 7, eb = s > 0 ? 'eyeL' : 'eyeR', lb = s > 0 ? 'lidL' : 'lidR';
  for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, t = j / m * PI * 0.5, d = madd(madd(ax.map((q) => q * cos(t)), rt, sin(t) * cos(a)), up, sin(t) * sin(a)); V.push({ p: madd(c, d, r), n: d, w: one(eb), len: 0, c: up, ao: 1, r: REG.eye, x: 0.5 + 0.5 * t / (PI / 2) * cos(a), y: 0.5 + 0.5 * t / (PI / 2) * sin(a) }); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n, d = a + n, e = b + n; I.push(a, d, e, a, e, b); }
  const far = V.length, i1 = I.slice(0, 0); for (let i = 0; i < n; i += 2) { const o4 = 4 * n; i1.push(0, o4 + i, o4 + (i + 2) % n); } void far;
  // the lid: a shell over the ball, drawn back when the eye is open (its bone turns it down)
  const R = r * 1.07, L0 = V.length, nu = 10, nv = 5; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = (i / nu - 0.5) * PI * 0.98, v = mix(0, 1.62, j / nv) + (o.lid ?? 0.62) + tilt * s * sin(u), y = sin(v), z = cos(v), d = madd(madd(rt.map((q) => q * sin(u)), up, y * cos(u)), ax, z * cos(u)); V.push({ p: madd(c, d, R), n: d, w: one(lb), len: 0.0004, c: up.map((q) => -q), ao: j ? 0.75 : 0.5, r: REG.lid, x: 0, y: j / nv }); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = L0 + j * (nu + 1) + i, b = a + 1, d = a + nu + 1, e = d + 1; I.push(a, b, e, a, e, d); }
  return { v: V, i: I, i1, far: true };
}
// whiskers: thin leaves, seen from both sides
export function whiskers(L) {
  const V = [], I = []; for (const s of [1, -1]) for (const [at, d0, len, sag] of L) { const d = unit(d0), sd = unit(cross(d, [0, 0, 1])), n = unit(cross(d, sd)), o = V.length, N = 4; for (let k = 0; k <= N; k++) { const t = k / N, p = madd(madd(at, d, len * t), [0, -1, -0.35], sag * t * t), w = 0.00042 * (1 - 0.8 * t); for (const e of [-1, 1]) { const q = madd(p, sd, w * e); V.push({ p: [q[0] * s, q[1], q[2]], n: [n[0] * s, n[1], n[2]], w: one('head'), len: 0, c: [0, 0, -1], ao: 1, r: REG.whisker, x: t, y: (e + 1) / 2 }); } } for (let k = 0; k < N; k++) { const a = o + k * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2, a, a + 3, a + 1, a, a + 2, a + 3); } }
  return { v: V, i: I, i1: [], far: false };
}
// ---------------------------------------------------------------- limbs from the joints of a skeleton
function paw(p, R, bone, o = {}) {
  const L = [], n = 4, w = o.w || R * 0.62; for (let i = 0; i < n; i++) { const x = (i - 1.5) * w, mid = i === 1 || i === 2; L.push(egg([p[0] + x, R * 0.62, p[2] + (mid ? R * 0.95 : R * 0.45)], [R * 0.42, R * 0.6, R * (o.long || 0.85)], bone, { k: R * 0.28 })); }
  L.push(egg([p[0], R * 0.72, p[2] - R * 0.2], [R * 1.0, R * 0.74, R * 1.2], bone, { k: R * 0.7 })); return L;
}
export function legs(K, T) {
  const F = K.F, H = K.H; return both([
    bar(F.s, F.u, T.sc[0], T.sc[1], 'FLs', { fx: T.scx || 0.6, k: T.kb }), bar(F.u, F.l, T.up[0], T.up[1], 'FLu', { k: T.kb * 0.8, fx: 0.85 }), bar(F.l, F.p, T.lo[0], T.lo[1], 'FLl', { k: T.ks, bulge: -0.12 }), bar(F.p, F.t, T.lo[1], T.paw * 0.85, 'FLp', { k: T.ks }), ...paw(F.t, T.paw, 'FLp', T.pw),
    bar(H.u, H.l, T.th[0], T.th[1], 'HLu', { fx: T.thx || 0.62, k: T.kb }), egg([H.u[0] * 1.08, mix(H.u[1], H.l[1], 0.5), mix(H.u[2], H.l[2], 0.3)], [T.th[0] * 0.62, T.th[0] * 1.2, T.th[0] * 0.95], 'HLu', { k: T.kb, rx: 0.35 }), bar(H.l, H.m, T.sh[0], T.sh[1], 'HLl', { k: T.ks * 1.3, bulge: -0.16 }), bar(H.m, H.p, T.sh[1], T.mt || T.sh[1], 'HLm', { k: T.ks }), ...paw(H.p, T.hpaw || T.paw * 0.95, 'HLp', T.pw)]);
}
export function tail(K, r) {
  const L = [], d = unit(K.tdir); for (let i = 0; i < 6; i++) { const a = madd(K.tail, d, i * K.link), b = madd(K.tail, d, (i + 1) * K.link); L.push(bar(a, b, r[i], r[i + 1], 't' + i, { k: 0.006 })); } return L;
}
const WAY = { hip: [0, -0.12, -1], sp1: [0, -0.1, -1], sp2: [0, -0.1, -1], chest: [0, -0.25, -1], nk1: [0, -0.75, -0.8], nk2: [0, -0.75, -0.8], head: [0, 0.35, -1], jaw: [0, -0.3, -1], F: [0, -1, -0.25], H: [0, -1, -0.35], p: [0, -0.5, 1] };
export function comb(p, n, W, K, o = {}) {
  let d = [0, 0, 0]; for (const [b, w] of W) { let q = b[0] === 't' ? K.tdir : b[0] === 'F' || b[0] === 'H' ? (b[2] === 'p' ? WAY.p : WAY[b[0]]) : WAY[b] || WAY.head; if (b === 'head' && o.head) q = o.head(p); d = madd(d, q, w); }
  d = madd(d, n, -dot(d, n)); const l = hypot(...d); return l < 1e-4 ? [0, -1, 0] : d.map((c) => c / l);
}

// ---------------------------------------------------------------- the cat
export function cat(name = 'cat') {
  const K = CATS[name], long = name === 'longcat', bob = name === 'bobcat', S = [[-0.197, 0.225, 0.014, 0.014, 0.018], [-0.178, 0.216, 0.034, 0.028, 0.04], [-0.135, 0.206, 0.045, 0.043, 0.052], [-0.075, 0.203, 0.044, 0.044, 0.048], [-0.01, 0.199, 0.049, 0.043, 0.056], [0.05, 0.194, 0.051, 0.047, 0.063], [0.1, 0.198, 0.046, 0.047, 0.06], [0.14, 0.211, 0.036, 0.04, 0.046], [0.168, 0.226, 0.026, 0.028, 0.03]];
  const shapes = [trunk(S, [[-0.15, 'hip'], [-0.09, 'sp1'], [-0.02, 'sp2'], [0.06, 'chest'], [0.15, 'chest'], [0.17, 'nk1']], { k: 0.016 }),
    bar([0, 0.224, 0.13], [0, 0.262, 0.172], 0.041, 0.035, 'nk1', { k: 0.024 }), bar([0, 0.262, 0.172], [0, 0.287, 0.203], 0.035, 0.031, 'nk2', { k: 0.018 }), egg([0, 0.176, 0.138], [0.034, 0.04, 0.026], 'chest', { k: 0.026 }),
    ...legs(K, { sc: [0.019, 0.022], up: [0.02, 0.0155], lo: [0.0142, 0.0092], paw: 0.0122, th: [0.036, 0.021], sh: [0.0185, 0.0088], kb: 0.026, ks: 0.009 }),
    ...tail(K, bob ? [0.0135, 0.0125, 0.012, 0.0125, 0.0125, 0.011, 0.007] : [0.0135, 0.0115, 0.0105, 0.0098, 0.0092, 0.0085, 0.006]),
    egg([0, 0.3, 0.2215], [0.0365, 0.0325, 0.0375], 'head', { k: 0.012 }), ...both([egg([0.0222, 0.2832, 0.2275], [0.0212, 0.0205, 0.0225], 'head', { k: 0.014 }), egg([0.0082, 0.2774, 0.2668], [0.0104, 0.0088, 0.0108], 'head', { k: 0.006 }), egg([0.0165, 0.3085, 0.2425], [0.0135, 0.0072, 0.012], 'head', { k: 0.01, rz: 0.35 }),
      egg([K.eye[0] * 1.03, K.eye[1], K.eye[2] + 0.0052], [K.eyeR * 1.12, K.eyeR * 0.9, K.eyeR * 0.95], 'head', { k: 0.004, op: -1, rz: 0.3 })]),
    egg([0, 0.2895, 0.2535], [0.0125, 0.0135, 0.0225], 'head', { k: 0.009, rx: 0.32 }), egg([0, 0.2665, 0.2585], [0.0095, 0.0068, 0.0125], 'jaw', { k: 0.006, kw: 0.002 }), egg([0, 0.2703, 0.236], [0.0165, 0.0115, 0.018], 'jaw', { k: 0.012 }), egg([0, 0.2852, 0.2745], [0.0062, 0.0048, 0.0052], 'head', { k: 0.003 })];
  const L = (p, n, W) => {   // how long the fur is
    let l = 0; for (const [b, w] of W) { const c = b[1], e = b[2]; l += w * (b === 'head' ? 0.0062 : b === 'jaw' ? 0.005 : b[0] === 't' && b !== 'tail' ? (long ? 0.03 : bob ? 0.016 : 0.0105) : b[0] === 'n' ? (long ? 0.03 : 0.0125) : (b[0] === 'F' || b[0] === 'H') && (c === 'L' || c === 'R') ? (e === 'p' ? 0.0028 : e === 'u' && b[0] === 'F' ? 0.006 : e === 'l' ? (b[0] === 'H' ? 0.0075 : 0.0055) : e === 'm' ? 0.0045 : long ? 0.02 : 0.0095) : (long ? 0.024 : 0.0115)); }
    const under = clamp(-n[1], 0, 1) * smooth(0.1, 0.16, p[1]); if (p[2] < 0.16) l *= 1 + 0.35 * under; if (p[2] > 0.19) { l *= mix(1, 0.32, smooth(0.236, 0.262, p[2])); l *= 1 + (long ? 1.6 : 0.5) * smooth(0.02, 0.034, abs(p[0])) * smooth(0.25, 0.22, p[2]) * smooth(0.31, 0.285, p[1]); }
    const nose = hypot(p[0], (p[1] - 0.2855) * 1.2, p[2] - 0.2775); l *= smooth(0.0035, 0.0085, nose); for (const s of [1, -1]) { const e = hypot(p[0] - K.eye[0] * s, p[1] - K.eye[1], p[2] - K.eye[2]); l *= smooth(K.eyeR * 0.98, K.eyeR * 1.7, e); } if (p[1] < 0.004) l = 0; return l; };
  const E = { at: [0.0232, 0.3155, 0.214], h: 0.043, w: 0.039, up: [0.3, 1, -0.06], out: [0.42, 0.02, 1], cup: 0.0125, len: long ? 0.008 : 0.0045 };
  const wh = [[0.0135, 0.2805, 0.269], [0.0145, 0.2775, 0.2675], [0.0148, 0.2745, 0.266], [0.0125, 0.279, 0.272], [0.013, 0.2755, 0.271]].map((a, i) => [a, [1, [0.16, 0.03, -0.12, 0.1, -0.05][i], [-0.18, -0.12, -0.1, 0.12, 0.16][i]], [0.062, 0.066, 0.058, 0.052, 0.05][i], 0.012]);
  // H: how high up on the animal a place counts (0 paws and belly, 1 the back): white comes from below; D: what gets dark on a cat with points
  const fx = (p, n, W) => {
    let leg = 0, tl = 0, hd = 0, pw = 0; for (const [b, w] of W) { if (/^[FH][LR][lmp]/.test(b)) leg += w; if (/^[FH][LR][mp]/.test(b)) pw += w; if (/^t\d/.test(b)) tl += w; if (b === 'head' || b === 'jaw') hd += w; }
    const [x, y, z] = [abs(p[0]), p[1], p[2]]; let H = smooth(0.13, 0.25, y) * 0.85 + 0.15 + 0.12 * n[1]; H = mix(H, clamp((y - 0.01) / 0.16, 0, 0.36), leg); H -= 0.35 * smooth(0.11, 0.17, z) * smooth(0.245, 0.2, y) * (1 - leg); H = mix(H, 0.72 + 0.15 * n[1], tl * 0.9); if (tl > 0.5) H -= 0.3 * smooth(-0.41, -0.45, z);
    const face = smooth(0.262, 0.3, y - 0.35 * (z - 0.24)) * 0.8 + 0.08 - 0.42 * smooth(0.013, 0.004, x) * smooth(0.235, 0.25, z) * smooth(0.32, 0.3, y) - 0.3 * smooth(0.25, 0.268, z) + 0.1 * smooth(0.279, 0.286, y); H = mix(H, clamp(face, 0.02, 1), hd * smooth(0.2, 0.225, z)); if (z > 0.18 && y < 0.27) H = min(H, 0.25 + 0.5 * smooth(0.21, 0.18, z));
    const D = max(tl * smooth(-0.2, -0.24, z), pw, hd * smooth(0.225, 0.255, z) * smooth(0.034, 0.02, x) * smooth(0.325, 0.3, y)); return { x: D, y: clamp(H, 0, 1) }; };
  return { K, bones: 'Q', fx, shapes, box: [-0.075, -0.004, -0.475, 0.075, 0.345, 0.29], h: 0.0031, tris: [3400, 1150, 330], size: 1, soft: 0.0055,
    warp: (p) => { const h = smooth(0.18, 0.21, p[2]), f = smooth(0.032, 0.02, p[1]); const c = h > 0 ? [0, 0.29, 0.21] : [p[0] > 0 ? 0.034 : -0.034, 0, p[2] > 0 ? 0.12 : -0.145], k = 1 + 1.5 * h + 0.5 * f; return p.map((v, i) => c[i] + (v - c[i]) * k); },
    len: L, comb: (p, n, W) => comb(p, n, W, K, { head: (q) => [q[0] * 14, (q[1] - 0.284) * 16, -0.75] }), adds: [...both2((s) => ear(E, s)), ...both2((s) => eyes(K, s, { tilt: 0.34, lid: 0.62 })), whiskers(wh)] };
}

// ---------------------------------------------------------------- dogs
// the middle line of an ear that bends: angles (up from sideways, turned to the front) along its length
function bent(at, h, dirs, op0) {
  const N = 40, C = [at.slice()], D = []; const dir = (v) => { const x = v * (dirs.length - 1), i = min(dirs.length - 2, Math.floor(x)), t = x - i; return unit(dirs[i].map((c, k) => mix(c, dirs[i + 1][k], t * t * (3 - 2 * t)))); };
  for (let i = 0; i <= N; i++) { const d = dir(i / N); D.push(d); if (i < N) C.push(madd(C[i], d, h / N)); }
  return (v) => { const x = clamp(v, 0, 1) * N, i = min(N - 1, Math.floor(x)), t = x - i, up = unit(madd(D[i], sub(D[i + 1], D[i]), t)), c = madd(C[i], sub(C[i + 1], C[i]), t), sd = unit(cross(up, unit(sub(op0(v), up.map((q) => q * dot(op0(v), up)))))), op = cross(sd, up); return { c, up, sd, op: dot(op, op0(v)) < 0 ? op.map((q) => -q) : op }; };
}
export function dog(name) {
  const K = DOGS[name], o = K.o, s = o.s, e = s * (o.hs || 1), w = o.wide || 1, h = K.h, fat = o.leg < 0.7 ? 1.12 : 1, curly = name === 'poodle', st = (z, cy, a, up, dn) => [K.z(z), K.y(cy), a * s * w, up * s, dn * s];
  const S = [st(-0.252, 0.33, 0.02, 0.02, 0.024), st(-0.226, 0.318, 0.05, 0.042, 0.056), st(-0.17, 0.302, 0.064, 0.058, 0.07), st(-0.09, 0.294, 0.06, 0.06, 0.06), st(-0.01, 0.286, 0.066, 0.062, 0.076), st(0.07, 0.278, 0.072, 0.07, 0.092), st(0.135, 0.288, 0.066, 0.068, 0.088), st(0.185, 0.308, 0.052, 0.056, 0.07), st(0.215, 0.332, 0.038, 0.04, 0.046)];
  const R = (a) => a.map((v) => v * s), E = (a) => a.map((v) => v * e), eg = (c, r, b, q) => egg(h(c), E(r), b, { ...q, k: q.k * e }), long = name === 'retriever', H = [];
  H.push(eg([0, 0.024, 0.03], [0.05, 0.043, 0.053], 'head', { k: 0.02 }), eg([0, -0.004, 0.028], [0.041, 0.034, 0.045], 'head', { k: 0.02 }), ...both([eg([0.026, 0.002, 0.046], [0.027, 0.027, 0.032], 'head', { k: 0.02 }), eg([0.021, 0.042, 0.063], [0.017, 0.011, 0.015], 'head', { k: 0.012, rz: 0.2 }), egg([K.eye[0] * 1.02, K.eye[1], K.eye[2] + 0.006 * e], [K.eyeR * 1.1, K.eyeR * 0.86, K.eyeR * 0.95], 'head', { k: 0.0045 * e, op: -1, rz: 0.2 }), eg([0.0125, -0.004, 0.118], [0.0118, 0.0105, 0.017], 'head', { k: 0.008 })]),
    bar(h([0, 0.006, 0.066]), h([0, 0.0005, 0.126]), 0.0272 * e, 0.0165 * e, 'head', { k: 0.014 * e, fx: 0.94 }), bar(h([0, 0.014, 0.074]), h([0, 0.0085, 0.134]), 0.014 * e, 0.0085 * e, 'head', { k: 0.008 * e }), eg([0, 0.0035, 0.1385], [0.0105, 0.0085, 0.0085], 'head', { k: 0.004 }), bar(h([0, -0.017, 0.045]), h([0, -0.0185, 0.121]), 0.0185 * e, 0.0098 * e, 'jaw', { k: 0.006 * e, kw: 0.004 * e }));
  if (curly) H.push(eg([0, 0.05, 0.022], [0.05, 0.035, 0.046], 'head', { k: 0.02 }));
  const [A, B, C] = [K.nk1, K.nk2, h([0, 0.0, 0.01])], tr = [0.0175, 0.0155, 0.014, 0.0125, 0.0115, 0.01, 0.0065].map((v) => v * s);
  const shapes = [trunk(S, [[K.z(-0.19), 'hip'], [K.z(-0.1), 'sp1'], [K.z(-0.01), 'sp2'], [K.z(0.09), 'chest'], [K.z(0.19), 'chest'], [K.z(0.22), 'nk1']], { k: 0.024 * s }), bar([0, A[1] - 0.018 * s, A[2] - 0.02 * s], [0, B[1] - 0.006 * s, B[2]], 0.055 * s * w, 0.045 * s, 'nk1', { k: 0.034 * s }), bar([0, B[1] - 0.006 * s, B[2]], C, 0.045 * s, 0.041 * e, 'nk2', { k: 0.026 * s }), egg([0, K.y(0.262), K.z(0.185)], R([0.045 * w, 0.055, 0.032]), 'chest', { k: 0.035 * s }),
    ...legs(K, { sc: R([0.028, 0.034]), scx: 0.55, up: R([0.029 * fat, 0.021 * fat]), lo: R([0.0185 * fat, 0.0118 * fat]), paw: 0.0168 * s * fat, th: R([0.05, 0.029]), thx: 0.6, sh: R([0.0255 * fat, 0.0125 * fat]), kb: 0.036 * s, ks: 0.013 * s, pw: { w: 0.0098 * s * fat } }), ...tail(K, tr), ...H];
  const base = curly ? 0.019 : long ? 0.02 : name === 'dachs' ? 0.0045 : name === 'mutt' ? 0.0125 : 0.0145, zN = K.nose[1], eyes3 = [1, -1].map((q) => [K.eye[0] * q, K.eye[1], K.eye[2]]), soles = 0.005 * s;
  const L = (p, n, W) => {
    let l = 0, leg = 0, hd = 0, tl = 0; for (const [b, q] of W) { const d = b[1], f = b[2], isL = (b[0] === 'F' || b[0] === 'H') && (d === 'L' || d === 'R'); if (isL && f !== 's') leg += q; if (b === 'head' || b === 'jaw') hd += q; if (/^t\d/.test(b)) tl += q; l += q * (isL ? (f === 'p' ? 0.0035 : f === 'l' || f === 'm' ? (curly ? 0.014 : 0.0065) : base * 0.72) : b === 'head' || b === 'jaw' ? (curly ? 0.016 : 0.0075) : /^t\d/.test(b) ? (long ? 0.03 : name === 'dachs' ? 0.004 : name === 'shiba' || name === 'corgi' ? 0.026 : curly ? 0.022 : 0.016) : b[0] === 'n' ? base * (name === 'dachs' ? 1 : 1.35) : base); }
    if (leg > 0.3 && n[2] < 0 && p[1] > K.y(0.05)) l *= 1 + (long ? 2.6 : name === 'dachs' ? 0 : 0.6) * -n[2]; if (leg + hd + tl < 0.5 && n[1] < 0 && long) l *= 1 + 0.9 * -n[1]; if (tl > 0.5 && n[1] < 0 && long) l *= 1 + 0.8 * -n[1]; if (p[2] > K.z(0.17) && hd < 0.5 && n[2] > 0) l *= 1 + (name === 'dachs' ? 0 : 0.45) * n[2];
    if (hd > 0.5) { const mz0 = h([0, 0, 0.066])[2], m = smooth(mz0 - 0.012 * e, mz0 + 0.02 * e, p[2]); l *= mix(1, curly ? 0.3 : 0.36, m); if (!curly && name !== 'dachs') l *= 1 + 1.1 * smooth(0.03 * e, 0.05 * e, abs(p[0])) * (1 - m) * smooth(h([0, 0.03, 0])[1], h([0, 0, 0])[1], p[1]); if (curly) l *= 1 + 0.5 * smooth(h([0, 0.04, 0])[1], h([0, 0.07, 0])[1], p[1]); }
    const nose = hypot(p[0], (p[1] - K.nose[0]) * 1.1, p[2] - zN); l *= smooth(K.nose[2] * 0.75, K.nose[2] * 1.6, nose); for (const q of eyes3) l *= smooth(K.eyeR * 0.98, K.eyeR * 1.75, hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); if (p[1] < soles) l = 0; return l * (s > 1.2 ? 1.1 : 1); };
  const at = [K.ear[0], K.ear[1] - 0.006 * e, K.ear[2]], big = name === 'corgi' ? 1.3 : 1, up = { at, h: 0.05 * e * big, w: 0.046 * e * (big * 0.96), up: [0.24, 1, 0.12], out: [0.4, -0.1, 1], cup: 0.011 * e, len: 0.0065, th: 0.0032 * s, shape: (v) => (1 - v) ** 0.7 * (1 + 0.3 * v) };
  const half = { ...up, h: 0.07 * e, w: 0.05 * e, cup: 0.007 * e, path: bent(at, 0.07 * e, [[0.42, 1, 0.05], [0.5, 1, 0.22], [0.55, 0.3, 0.9], [0.45, -0.75, 0.75]], (v) => (v < 0.5 ? [0.35, 0, 1] : [0, -1, 0.1])), nv: 8 };
  const L2 = name === 'dachs' ? 0.098 : curly ? 0.078 : 0.078, hang = { ...up, h: L2 * e, w: 0.056 * e, cup: 0.004 * e, len: curly ? 0.018 : long ? 0.01 : 0.004, path: bent(at, L2 * e, [[0.9, 0.3, 0], [0.34, -0.9, 0.06], [-0.04, -1, 0.1], [-0.1, -1, 0.06]], () => [-1, -0.2, 0]), nv: 8, nu: 7, shape: (v) => Math.sqrt(max(0, 1 - v ** 3.2)) * (0.72 + 0.5 * v) };
  const EA = o.ear === 'hang' ? hang : o.ear === 'half' ? half : up, wh = [[0.016, -0.004, 0.118], [0.0165, -0.009, 0.116], [0.0155, 0.0, 0.124], [0.0155, -0.0085, 0.125]].map((a, i) => [h(a), [1, [0.1, -0.1, 0.12, -0.15][i], [-0.2, -0.1, 0.1, 0.15][i]], 0.03 * e, 0.006]);
  const fx = (p, n, W) => { let leg = 0, tl = 0, hd = 0, pw = 0; for (const [b, q] of W) { if (/^[FH][LR][lmp]/.test(b)) leg += q; if (/^[FH][LR][mp]/.test(b)) pw += q; if (/^t\d/.test(b)) tl += q; if (b === 'head' || b === 'jaw') hd += q; }
    const x = abs(p[0]) / e, y0 = K.y(0.19), y1 = K.y(0.36); let H = 0.12 + 0.78 * smooth(y0, y1, p[1]) + 0.12 * n[1]; H = mix(H, clamp(p[1] / K.y(0.21), 0, 1) * 0.42 * (1 - 0.7 * pw), leg); H -= 0.42 * smooth(K.z(0.13), K.z(0.2), p[2]) * smooth(K.nk1[1] + 0.05 * s, K.nk1[1] - 0.06 * s, p[1]) * (1 - leg) * clamp(0.4 + n[2], 0, 1); H = mix(H, 0.55 + 0.45 * n[1], tl);
    const hy = (p[1] - K.head[1]) / e, hz = (p[2] - K.head[2]) / e, m = smooth(0.06, 0.09, hz); let f = mix(smooth(-0.012, 0.034, hy - 0.25 * (hz - 0.03)) * 0.75 + 0.15, smooth(0.0, 0.017, hy) * 0.55 + 0.05 + 0.2 * smooth(0.02, 0.008, x), m); if (o.blaze !== 0) f -= 0.0; H = mix(H, clamp(f, 0.02, 1), hd * smooth(-0.02, 0.02, hz)); if (hd < 0.6 && n[2] > 0.2 && p[2] > K.z(0.18)) H = min(H, 0.35 + 0.3 * smooth(K.nk1[1], K.nk2[1] + 0.03 * s, p[1]));
    return { x: max(tl * smooth(0.5, 1, tl) * 0.6, pw * 0.8, hd * smooth(0.055, 0.1, hz) * smooth(0.034, 0.022, hy)), y: clamp(H, 0, 1) }; };
  const top = K.head[1] + 0.14 * e, mzE = K.nose[1] + 0.02 * s, tb = K.tail[2] - K.link * 6.3, HH = s * 0.0044;
  return { K, bones: 'Q', fx, shapes, box: [-0.115 * s * w, -0.004, tb, 0.115 * s * w, top, mzE], h: HH, tris: [3600, 1250, 360], size: K.hip[1] / 0.226, soft: 0.008 * s,
    warp: (p) => { const hd = smooth(K.head[2] - 0.03 * e, K.head[2] + 0.01 * e, p[2]) * smooth(K.nk1[1], K.nk2[1], p[1]), f = smooth(0.045 * s, 0.028 * s, p[1]), c = hd > 0 ? K.head : [p[0] > 0 ? K.F.t[0] : -K.F.t[0], 0, p[2] > 0 ? K.F.t[2] : K.H.p[2]], k = 1 + 1.4 * hd + 0.5 * f; return p.map((v, i) => c[i] + (v - c[i]) * k); },
    len: L, comb: (p, n, W) => comb(p, n, W, K, { head: (q) => [q[0] / e * 9, (q[1] - K.head[1]) / e * 9, -0.75] }), adds: [...both2((q) => ear(EA, q)), ...both2((q) => eyes(K, q, { tilt: 0.12, lid: 0.72 })), whiskers(wh)] };
}
export const MORE = { ...Object.fromEntries(Object.keys(CATS).map((n) => [n, () => cat(n)])), ...Object.fromEntries(Object.keys(DOGS).map((n) => [n, () => dog(n)])) };
void sqrt; void abs;
