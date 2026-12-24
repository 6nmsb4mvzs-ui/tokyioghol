// How a hand holds a thing: where the thing sits between the fingers and how far every joint closes
// round it, worked out from the bones of the hand (wear/rig.js), so that nothing goes through a
// finger. Flat things are taken by one edge between the thumb and the fingers; handles, cups and
// stems lie in the crook of the fingers; what hangs from a hand hangs straight down.
import * as THREE from 'three';
import { HAND as H } from '../wear/rig.js';

const { sin, cos, min, max, hypot, PI, sqrt } = Math;
// a hand in metres, for the side whose back looks to +x: o back, d down from the wrist, w to the thumb
const K = H.LEN / 1000, F = [0, 1, 2, 3].map((f) => ({ o: (-0.0026 * (H.C[f] - 6) ** 2 - 1.2) / 1000, d: H.MCP[f] * K, w: H.C[f] / 1000, L: [(H.PIP[f] - H.MCP[f]) * K, (H.DIP[f] - H.PIP[f]) * K, (H.TIP[f] - H.DIP[f]) * K] }));
const TK = 0.0078, TT = 0.0076, PALM = 0.0135;              // (half a finger, half the thumb, from the middle of the hand to the skin of the palm)
const TH = H.TH.map((p) => new THREE.Vector3(p[0] / 1000, -p[1] * K, p[2] / 1000)), E = new THREE.Euler(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), ZA = new THREE.Vector3(0, 0, 1);
// the joints of a finger that is bent by k: [[o, d] knuckle, middle, last, tip]
const chain = (f, k) => { const q = F[f], P = [[q.o, q.d]]; let a = 0; for (let i = 0; i < 3; i++) { a += k[i]; const p = P[i]; P.push([p[0] - sin(a) * q.L[i], p[1] + cos(a) * q.L[i]]); } return P; };
const segD = (a, b, c) => { const x = b[0] - a[0], y = b[1] - a[1], t = min(1, max(0, ((c[0] - a[0]) * x + (c[1] - a[1]) * y) / (x * x + y * y))); return hypot(a[0] + x * t - c[0], a[1] + y * t - c[1]); };
// the pad of the thumb for joint angles t = [x, z, z2, y]; p: where the ball of it is
const _p = new THREE.Vector3(), _q = new THREE.Vector3(), _n = new THREE.Vector3();
function thumb(t, p, n) {
  Q1.setFromEuler(E.set(t[0], t[3], -t[1])); p.copy(TH[0]).add(_q.copy(TH[1]).sub(TH[0]).applyQuaternion(Q1)); Q1.multiply(Q2.setFromAxisAngle(ZA, -t[2])); p.add(_q.copy(TH[2]).sub(TH[1]).applyQuaternion(Q1)); Q1.multiply(Q2.setFromAxisAngle(ZA, -t[2] * 0.7)); _q.copy(TH[3]).sub(TH[2]).applyQuaternion(Q1); p.addScaledVector(_q, 0.72); if (n) n.copy(_q).normalize(); return p;
}
const LIM = [[-1.05, 0.75], [-0.35, 1.0], [-0.1, 0.95], [-0.75, 0.75]], REST = [-0.1, 0.2, 0.25, 0];
// the thumb laid against g (o, d, w), pressing along n
function reachThumb(g, n) {
  const T = new THREE.Vector3(g[0], -g[1], g[2]), N = new THREE.Vector3(n[0], -n[1], n[2]), cost = (t) => { thumb(t, _p, _n); let c = _p.distanceToSquared(T) * 9000; const a = _n.dot(N); c += a * a * 0.12; for (let i = 0; i < 4; i++) c += (t[i] - REST[i]) ** 2 * 0.012; return c; };
  let best = null, bc = 1e9; for (const s of [[-0.1, 0.2, 0.25, 0], [-0.6, 0.5, 0.3, 0.2], [0.4, 0.4, 0.3, -0.3], [-0.3, 0.8, 0.5, 0.4]]) { const t = s.slice(); let c = cost(t); for (let h = 0.3; h > 0.004; h *= 0.72) for (let i = 0; i < 4; i++) for (const d of [h, -h]) { const o = t[i]; t[i] = min(LIM[i][1], max(LIM[i][0], o + d)); const e = cost(t); if (e < c) c = e; else t[i] = o; } if (c < bc) { bc = c; best = t; } } return best;
}
// ---- between the thumb and the fingers: h half as thick, w half as wide, deep: how far in
function pinch(h, w, deep) {
  const base = [0.4 - min(0.2, h * 6), 0.26 + h * 4, 0.12], P = chain(0, base), a = base[0] + base[1] + base[2] * 0.6, e = [-sin(a), cos(a)], n = [-cos(a), -sin(a)], pad = (Q) => { const u = 0.45; return [Q[2][0] + (Q[3][0] - Q[2][0]) * u, Q[2][1] + (Q[3][1] - Q[2][1]) * u]; }, p0 = pad(P), g = [p0[0] + n[0] * TK * 0.92, p0[1] + n[1] * TK * 0.92], off = (Q, m) => { let b = -1; for (let i = 1; i < 4; i++) { const v = (Q[i][0] - g[0]) * n[0] + (Q[i][1] - g[1]) * n[1] + TK * (i === 3 ? 0.55 : 0.92); if (v > b) b = v; } void m; return b; };
  const f = [0, 1, 2, 3].map((i) => { if (!i) return [...base, 0]; const k = [0, base[1] * (1 + i * 0.1), base[2] * (1 + i * 0.2)]; let lo = -0.35, hi = 1.3; for (let q = 0; q < 26; q++) { k[0] = (lo + hi) / 2; if (off(chain(i, k)) > 0) hi = k[0]; else lo = k[0]; } k[0] = lo; return [...k, 0]; });
  const ov = min(deep ?? 0.026, w * 1.1), wm = (F[0].w + F[1].w) / 2 + 0.002, c = [g[0] + n[0] * h + e[0] * (w - ov), g[1] + n[1] * h + e[1] * (w - ov), wm];
  return { f, t: reachThumb([g[0] + n[0] * (2 * h + TT), g[1] + n[1] * (2 * h + TT), wm + 0.001], n), c, g: [g[0] + n[0] * h, g[1] + n[1] * h, wm], e, n };
}
// ---- in the crook of the fingers: a bar (or ball) of radius r across the hand
function round(r, ball) {
  const c = [-(PALM + r), (F[1].d + F[2].d) / 2 + (r < 0.02 ? 0.008 : 0.004) + (ball ? 0.008 : 0), ball ? 0.006 : 0.002];
  const f = [0, 1, 2, 3].map((i) => { const k = [0, 0, 0], rr = ball ? sqrt(max(0.2, 1 - ((F[i].w - c[2]) / (r + 0.012)) ** 2)) * r : r, C = [c[0], c[1]]; for (let j = 0; j < 3; j++) { let lo = 0, hi = [1.45, 1.7, 1.05][j]; for (let q = 0; q < 24; q++) { k[j] = (lo + hi) / 2; const P = chain(i, k); if (segD(P[j], P[j + 1], C) < rr + TK) hi = k[j]; else lo = k[j]; } k[j] = lo; } return [...k, 0]; });
  // the thumb goes over it from the other side (over the fingers, when it is thin)
  const a = r < 0.018 ? 0.5 : 0.95, n = [-cos(a), -sin(a)], R = r + TT + (r < 0.012 ? 0.012 : 0), w = 0.024; return { f, t: reachThumb([c[0] + n[0] * R, c[1] + n[1] * R, w], n), c, g: c, e: [0, 1], n: [-1, 0] };
}

// what of a thing goes where: n: its axis that looks out of the palm, u: the one that points to the
// thumb (or e: along the fingers); at: the point of the thing where it is held; hang: upright, always
const flat = (w, h, o) => ({ k: 'p', w, h, n: 'z', u: 'y', ...o }), bar = (r, o) => ({ k: 'b', r, u: 'y', n: 'z', ...o });
export const HOLD = {
  note: flat(0.0415, 0.0026, { at: [0.004, 0, 0.0016] }), envelope: flat(0.08, 0.0035), fatenv: flat(0.085, 0.0145), photo: flat(0.045, 0.0012), photos: flat(0.085, 0.005, { at: [0, 0, 0.004] }), letter: flat(0.065, 0.001), leaflets: flat(0.058, 0.0085, { at: [0.007, 0.005, 0.006] }), tissues: flat(0.055, 0.009), tickets: flat(0.049, 0.0022, { at: [0.006, 0.004, 0.001] }), cassette: flat(0.05, 0.0062), notebook: flat(0.05, 0.0066), exbook: flat(0.08, 0.0045), wallet: flat(0.078, 0.0042), puzzle: flat(0.065, 0.0045), phone: flat(0.035, 0.0045, { deep: 0.034, at: [0, 0.01, 0] }), pills: flat(0.03, 0.004),
  pillbox: flat(0.075, 0.0105, { n: 'y', u: 'z' }), foil: flat(0.025, 0.0035, { n: 'y', u: 'z', at: [0, 0.0015, 0], deep: 0.014 }), cap: flat(0.016, 0.0033, { n: 'y', u: 'z' }), wetcloth: flat(0.07, 0.01, { n: 'y', u: 'z', deep: 0.045 }), scarf: flat(0.08, 0.036, { n: 'y', u: 'z', deep: 0.05, at: [0, 0.018, 0] }),
  bean: flat(0.036, 0.014, { deep: 0.03 }), egg: flat(0.048, 0.02, { deep: 0.034 }), riceball: flat(0.04, 0.0165, { deep: 0.034 }), tape: flat(0.047, 0.011, { deep: 0.022 }), key: flat(0.024, 0.004, { e: '-y', deep: 0.016 }),
  pencil: flat(0.03, 0.0038, { e: '-y', at: [0, -0.035, 0] }), pen: flat(0.03, 0.005, { e: '-y', at: [0, -0.03, 0] }), seal: flat(0.02, 0.007, { e: '-y' }), brush: flat(0.03, 0.006, { e: 'y', at: [0, 0.03, 0] }), spoon: flat(0.03, 0.002, { e: 'y', at: [0, 0.0, 0] }),
  cup: bar(0.035, { up: 1, at: [0, -0.004, 0] }), mug: bar(0.035, { up: 1, at: [0, -0.004, 0] }), can: bar(0.027, { up: 1 }), rice: bar(0.046, { up: 1, at: [0, -0.012, 0] }), icecream: bar(0.017, { up: 1, at: [0, -0.025, 0] }), bouquet: bar(0.028, { at: [0, -0.15, 0] }), roses: bar(0.022, { at: [0, -0.12, 0] }), tulip: bar(0.004, { at: [0, -0.04, 0] }), rosemary: bar(0.015, { at: [0, -0.05, 0] }), receiver: bar(0.0125), ladle: bar(0.0045, { at: [0, 0.05, 0] }),
  mandarin: { k: 'o', r: 0.0315, u: 'y', n: 'z' }, coins: { k: 'o', r: 0.014, u: 'y', n: 'z' },
  soupcan: bar(0.005, { u: 'x', n: 'z', hang: 1, at: [0, 0.09, 0] }), kettle: bar(0.0065, { u: 'x', hang: 1, at: [0, -0.009, 0] }), redkettle: bar(0.0092, { u: 'x', hang: 1, at: [0, 0.035, 0] }), paperbag: bar(0.009, { u: 'x', hang: 1, at: [0, 0.088, 0] }), balloon: bar(0.003, { u: 'x', hang: 1, at: [0, 0, 0] }),
  mackerel: flat(0.02, 0.009, { hang: 1, n: 'x', u: 'z', at: [0, 0.01, 0] }), tinyjacket: flat(0.03, 0.02, { hang: 1, at: [0, 0.02, -0.008] }), coat: flat(0.04, 0.03, { hang: 1, at: [0, 0.01, 0] }), teatowel: flat(0.03, 0.01, { hang: 1, at: [0, 0.02, 0] }), chime: flat(0.02, 0.01, { hang: 1 }),
};
const done = {}, AX = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1], '-x': [-1, 0, 0], '-y': [0, -1, 0], '-z': [0, 0, -1] };
const M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3(), vd = new THREE.Vector3(), qh = new THREE.Quaternion(), qi = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
const ax = (n, v) => v.set(...AX[n]);
// the grip for a kind of thing in hand i (1: the one whose back looks to +x)
export function gripOf(kind, i = 1) {
  const h = HOLD[kind]; if (!h) return null; const key = kind + i; if (done[key]) return done[key]; const s = i ? 1 : -1;
  const G = h.k === 'p' ? pinch(h.h, h.w, h.deep) : round(h.r, h.k === 'o');
  // the frame of the hand, seen from the thing: out of the palm, to the thumb, along the fingers
  const n = va.set(s * G.n[0], -G.n[1], 0), t = vb.set(0, 0, 1), e = vc.set(s * G.e[0], -G.e[1], 0), src = new THREE.Matrix4(), dst = new THREE.Matrix4();
  if (h.e) { const a = ax(h.n, new THREE.Vector3()), b = ax(h.e, new THREE.Vector3()); src.makeBasis(a, b, new THREE.Vector3().crossVectors(a, b)); dst.makeBasis(n, e, vd.crossVectors(n, e)); }
  else { const a = ax(h.n, new THREE.Vector3()), b = ax(h.u, new THREE.Vector3()); src.makeBasis(a, b, new THREE.Vector3().crossVectors(a, b)); dst.makeBasis(n, t, vd.crossVectors(n, t)); }
  const q = new THREE.Quaternion().setFromRotationMatrix(dst.multiply(src.transpose())), c = h.hang ? G.g : G.c;
  return (done[key] = { h, q, p: new THREE.Vector3(s * c[0], -c[1], c[2]), at: new THREE.Vector3(...(h.at || [0, 0, 0])), f: G.f, t: G.t });
}
// put the thing where it belongs in the hand it hangs on (every frame: some of them stay upright)
export function seatThing(e, i = 1) {
  const G = gripOf(e.kind, i), g = e.k.g, b = g.parent; if (!G || !b) return false; qi.copy(G.q);
  if (G.h.hang || G.h.up) { b.getWorldQuaternion(qh); vb.copy(UP).applyQuaternion(qi).applyQuaternion(qh); const a = vb.y, k = G.h.hang ? 1 : a > 0.35 ? min(1, (a - 0.35) / 0.3) : 0; if (k > 0) { if (G.h.hang && a < -0.98) qi.premultiply(Q1.setFromAxisAngle(ZA, PI)); else { Q1.setFromUnitVectors(vb.normalize(), UP); if (k < 1) Q1.slerp(Q2.identity(), 1 - k); qi.premultiply(qh).premultiply(Q1).premultiply(qh.invert()); } } }
  g.quaternion.copy(qi); va.copy(G.at).applyQuaternion(qi); g.position.copy(G.p).sub(va); return true;
}
const SIDE = [null, null], ONE = [0, 1].map(() => ({ k: 1, f: null, t: null }));
// the fingers of the hand(s) that hold something: for figure.hands
export function closing(kind, k = 1, i = 1) { const G = gripOf(kind, i); SIDE[0] = SIDE[1] = null; if (!G) return null; const o = ONE[i]; o.k = k; o.f = G.f; o.t = G.t; SIDE[i] = o; return SIDE; }
void M1; void M2;
