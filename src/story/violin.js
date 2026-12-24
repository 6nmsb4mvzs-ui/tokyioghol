// A violin and its bow. The violin lies along +z from the chin, the strings up (+y), the side of
// the high strings (where the bow comes from) at -x; all in metres. The outline is one curve with four corners; belly and back are arched,
// the f-holes, the inlaid line and the grain are painted.
import * as THREE from 'three';
import { mat, pic } from './props.js';

const { sin, cos, PI, max, min, hypot } = Math, H = PI / 2, RIB = 0.03;
// half of the outline: x, z, 1 at a corner
const HALF = [[0, 0], [0.032, 0.001], [0.066, 0.011], [0.089, 0.032], [0.0985, 0.06], [0.0975, 0.088], [0.088, 0.112], [0.0815, 0.123], [0.0835, 0.13, 1], [0.0705, 0.1365], [0.0605, 0.15], [0.0555, 0.17], [0.056, 0.19], [0.062, 0.207], [0.0735, 0.2205, 1], [0.0695, 0.2285], [0.0715, 0.242], [0.0785, 0.266], [0.08, 0.29], [0.071, 0.318], [0.049, 0.341], [0.022, 0.3525], [0, 0.3545]];
let RING = null;
const ring = () => {
  if (RING) return RING; const R = []; let i = 0; while (i < HALF.length - 1) {
    let j = i + 1; while (j < HALF.length - 1 && !HALF[j][2]) j++; const S = HALF.slice(i, j + 1).map(([x, z]) => new THREE.Vector3(x, 0, z)); if (i === 0) S.unshift(new THREE.Vector3(-0.032, 0, 0.001)); if (j === HALF.length - 1) S.push(new THREE.Vector3(-0.022, 0, 0.3525));
    const c = new THREE.CatmullRomCurve3(S, false, 'centripetal'), n = (S.length - 1) * 5, u0 = i === 0 ? 5 : 0, u1 = j === HALF.length - 1 ? n - 5 : n; for (let k = u0; k < u1; k++) { const p = c.getPoint(k / n); R.push([max(0, p.x), p.z]); } i = j;
  }
  R.push([0, 0.3545]); return (RING = [...R, ...R.slice(1, -1).reverse().map(([x, z]) => [-x, z])]);
};
const mesh = (V, T, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
const uvOf = (x, z) => [0.5 + x / 0.21, 1 - (z + 0.004) / 0.363];
// belly (up: 1) or back (-1): arched from the edge to the middle, the edge rounded and a little over the ribs
const plate = (up, arch) => {
  const R = ring(), N = R.length, S = [1.0, 1.022, 1.024, 0.985, 0.93, 0.85, 0.72, 0.55, 0.35, 0.15, 0], V = [], T = [], I = [], y0 = up > 0 ? RIB : 0;
  S.forEach((s, r) => { for (let j = 0; j < N; j++) { const [x, z] = R[j], m = min(0.295, max(0.06, z)), k = min(1, s), X = x * s, Z = m + (z - m) * s, e = r === 0 ? 0 : r === 1 ? 0.0012 : r === 2 ? 0.0034 : 0.0042 - 0.0008 * sin(PI * min(1, (1 - k) / 0.14)) + arch * (1 - k ** 2.2) ** 1.35; V.push(X, y0 + up * e, Z); T.push(...uvOf(X, Z)); } });
  for (let r = 0; r < S.length - 1; r++) for (let j = 0; j < N; j++) { const a = r * N + j, b = r * N + (j + 1) % N, c = a + N, d = b + N; if (up > 0) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); } return mesh(V, T, I);
};
const ribs = () => { const R = ring(), N = R.length, V = [], T = [], I = []; for (let j = 0; j <= N; j++) { const [x, z] = R[j % N]; for (const y of [0, RIB]) { V.push(x, y, z); T.push(j / N * 6, y / RIB); } } for (let j = 0; j < N; j++) { const a = j * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } return mesh(V, T, I); };
// a body along a line of rings: [x, y, z, half width, half height, tilt round x], squarish-round
const along = (Q, n = 14, e = 2.6) => {
  const V = [], T = [], I = [], P = (c) => Math.sign(c) * Math.abs(c) ** (2 / e); Q.forEach(([x, y, z, w, h, a = 0], i) => { for (let j = 0; j < n; j++) { const t = j / n * 2 * PI, X = P(cos(t)) * w, Y = P(sin(t)) * h; V.push(x + X, y + Y * cos(a), z - Y * sin(a)); T.push(j / n, i / Q.length); } });
  for (let i = 0; i < Q.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; I.push(a, a + n, b, b, a + n, b + n); } for (const i of [0, Q.length - 1]) { const o = V.length / 3, q = Q[i]; V.push(q[0], q[1], q[2]); T.push(0.5, 0.5); for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; if (i) I.push(a, o, b); else I.push(a, b, o); } } return mesh(V, T, I);
};
// one f-hole, in the frame of the picture
const fHole = (x, sd, px, pz) => { const P = (u, v) => [px(sd * u), pz(v)], w = (l) => { x.lineWidth = l; }; x.strokeStyle = x.fillStyle = '#120805'; x.lineCap = 'round'; const A = P(0.0225, 0.189), B = P(0.0435, 0.128); x.beginPath(); x.arc(...A, 7, 0, 7); x.fill(); x.beginPath(); x.arc(...B, 9, 0, 7); x.fill(); w(8); x.beginPath(); x.moveTo(...P(0.0265, 0.195)); x.bezierCurveTo(...P(0.0375, 0.205), ...P(0.0395, 0.18), ...P(0.0345, 0.161)); x.bezierCurveTo(...P(0.0285, 0.141), ...P(0.0275, 0.117), ...P(0.0405, 0.121)); x.stroke(); w(3); x.beginPath(); x.moveTo(...P(0.0305, 0.16)); x.lineTo(...P(0.0385, 0.158)); x.stroke(); };
let PICS = null;
const pics = () => {
  if (PICS) return PICS; const W = 512, G = 880, px = (u) => (0.5 + u / 0.21) * W, pz = (v) => (v + 0.004) / 0.363 * G, R = ring(); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const wood = (x, c0, c1, c2) => { const g = x.createRadialGradient(W / 2, G * 0.46, 30, W / 2, G * 0.5, G * 0.56); g.addColorStop(0, c0); g.addColorStop(0.6, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, W, G); };
  const inlay = (x) => { x.beginPath(); R.forEach(([u, v], i) => { const m = min(0.295, max(0.06, v)); x[i ? 'lineTo' : 'moveTo'](px(u * 0.95), pz(m + (v - m) * 0.95)); }); x.closePath(); x.strokeStyle = 'rgba(38,16,8,.85)'; x.lineWidth = 4; x.stroke(); x.strokeStyle = 'rgba(214,150,84,.9)'; x.lineWidth = 1.6; x.stroke(); };
  const top = pic(W, G, (x) => { wood(x, '#b8642a', '#9c481c', '#5e2410'); for (let i = 0; i < 150; i++) { const X = i / 150 * W + r() * 2; x.fillStyle = `rgba(${i % 3 ? '70,26,8' : '236,160,86'},${0.06 + r() * 0.12})`; x.fillRect(X, 0, 1 + r() * 1.2, G); } inlay(x); for (const q of [-1, 1]) fHole(x, q, px, pz); });
  const flame = (x, w, h) => { for (let i = 0; i < 34; i++) { const Y = (i + r() * 0.7) / 34 * h; x.fillStyle = `rgba(${i % 2 ? '66,22,8' : '232,146,74'},${0.1 + r() * 0.12})`; x.beginPath(); x.moveTo(0, Y); x.quadraticCurveTo(w / 2, Y - 16 - r() * 10, w, Y + r() * 8); x.lineTo(w, Y + 9); x.quadraticCurveTo(w / 2, Y - 4, 0, Y + 9); x.fill(); } };
  const back = pic(W, G, (x) => { wood(x, '#a8501f', '#8c3c18', '#521e0e'); flame(x, W, G); inlay(x); }), side = pic(512, 64, (x) => { x.fillStyle = '#8a3c18'; x.fillRect(0, 0, 512, 64); for (let i = 0; i < 80; i++) { x.fillStyle = `rgba(${i % 2 ? '56,18,8' : '224,136,68'},${0.1 + r() * 0.14})`; x.fillRect(i * 6.4 + r() * 3, 0, 3 + r() * 2, 64); } }); side.map.wrapS = THREE.RepeatWrapping;
  for (const m of [top, back, side]) { m.roughness = 0.26; m.metalness = 0; m.side = THREE.FrontSide; } return (PICS = [top, back, side]);
};
// the height of the middle strings above the back, at z (between bridge and nut)
export const BRIDGE = 0.158, stringY = (z) => 0.0655 - (z - BRIDGE) * 0.0835;
export function violin(k) {
  const [top, back, side] = pics(), V = mat('#7c3516', { roughness: 0.28 }), E = mat('#1a1412', { roughness: 0.34 }), N = mat('#c8ccd0', { metalness: 0.85, roughness: 0.25 });
  k.add(plate(1, 0.0125), top, 0, 0, 0); k.add(plate(-1, 0.0115), back, 0, 0, 0); k.add(ribs(), side, 0, 0, 0);
  // neck with its heel, the box of the pegs, the scroll
  k.add(along([[0, 0.012, 0.35, 0.0165, 0.0165], [0, 0.0145, 0.358, 0.016, 0.0175], [0, 0.0215, 0.374, 0.0145, 0.0125], [0, 0.0245, 0.4, 0.0138, 0.0095], [0, 0.0235, 0.45, 0.0126, 0.0092], [0, 0.021, 0.482, 0.0118, 0.0092], [0, 0.0165, 0.496, 0.0118, 0.011, 0.2], [0, 0.0125, 0.52, 0.0106, 0.0115, 0.25], [0, 0.0065, 0.546, 0.0088, 0.0105, 0.3], [0, 0.0025, 0.56, 0.0078, 0.0095, 0.35]], 14, 2.4), V, 0, 0, 0);
  k.box(E, 0.0125, 0.004, 0.052, 0, 0.0215, 0.518, 0.001, 0, 0.27);
  { const Q = []; for (let i = 0; i <= 46; i++) { const u = i / 46, a = -0.5 - u * 2.15 * 2 * PI, q = 0.0165 * (1 - u) ** 0.8 + 0.0022; Q.push([0, 0.0115 + sin(-a - 2.2) * q, 0.5725 + cos(-a - 2.2) * q, 0.0078 + 0.0062 * u, 0.0052 * (1 - u * 0.55), -a - 2.2 + H]); } k.add(along(Q, 10, 3), V, 0, 0, 0); }
  // pegs: a stem through the box, a flat heart at the end
  [[1, 0.505], [-1, 0.515], [1, 0.53], [-1, 0.54]].forEach(([s, z], i) => { const y = 0.0165 - (z - 0.505) * 0.24; k.cyl(E, 0.0034, 0.0028, 0.036, s * 0.006, y, z, 10, 0, H); const g = new THREE.SphereGeometry(0.0085, 14, 10); g.scale(1.05, 0.95, 0.36); k.add(g, E, s * 0.0305, y, z, 0.5 + i * 0.7); });
  // fingerboard: a long ebony board, round on top; the ivory-coloured nut
  { const Q = []; for (let i = 0; i <= 10; i++) { const u = i / 10, z = 0.217 + u * 0.268; Q.push([0, stringY(z) - 0.0075 + 0.0012 * u, z, 0.0208 - 0.0088 * u, 0.0042]); } k.add(along(Q, 16, 2.1), E, 0, 0, 0); } k.box(mat('#e6dcc4', { roughness: 0.4 }), 0.0245, 0.0075, 0.005, 0, stringY(0.4875) - 0.0038, 0.4875, 0.0015);
  // the bridge: two feet, a waist, a heart cut out, a round back
  { const s = new THREE.Shape(); s.moveTo(-0.0205, 0); s.lineTo(-0.0085, 0); s.quadraticCurveTo(0, 0.0095, 0.0085, 0); s.lineTo(0.0205, 0); s.quadraticCurveTo(0.012, 0.006, 0.0125, 0.0115); s.quadraticCurveTo(0.021, 0.0125, 0.0195, 0.0195); s.quadraticCurveTo(0, 0.0285, -0.0195, 0.0195); s.quadraticCurveTo(-0.021, 0.0125, -0.0125, 0.0115); s.quadraticCurveTo(-0.012, 0.006, -0.0205, 0); const h = new THREE.Path(); h.absarc(0, 0.0155, 0.0032, 0, 2 * PI, true); s.holes.push(h); const g = new THREE.ExtrudeGeometry(s, { depth: 0.0032, bevelEnabled: false, curveSegments: 8 }); k.add(g, mat('#d9b57c', { roughness: 0.6 }), 0, 0.0412, BRIDGE - 0.0016); }
  // tailpiece with four fine tuners, the chin rest beside it
  k.add(along([[0, 0.0455, 0.006, 0.0075, 0.0028], [0, 0.0485, 0.03, 0.0115, 0.0034], [0, 0.0515, 0.075, 0.0165, 0.0038], [0, 0.0535, 0.108, 0.0195, 0.0036], [0, 0.0535, 0.112, 0.0185, 0.0028]], 14, 2.3), E, 0, 0, 0); for (let i = 0; i < 4; i++) { k.cyl(N, 0.0011, 0.0011, 0.009, -0.0125 + i * 0.0083, 0.061, 0.094, 8); k.cyl(N, 0.0026, 0.0026, 0.002, -0.0125 + i * 0.0083, 0.0655, 0.094, 12); }
  { const g = new THREE.SphereGeometry(0.034, 24, 14); g.scale(1.05, 0.26, 0.9); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) * -0.35 + 0.0035 * (hypot(p.getX(i) / 0.0357, p.getZ(i) / 0.0306) ** 4)); g.computeVertexNormals(); k.add(g, E, 0.05, 0.0555, 0.026, 0, 0, -0.1); k.box(N, 0.0022, 0.034, 0.0022, 0.062, 0.03, -0.0035, 0.001); k.box(N, 0.0022, 0.034, 0.0022, 0.045, 0.03, -0.0055, 0.001); }
  // four strings: tailpiece - bridge - nut - peg box
  for (let i = 0; i < 4; i++) { const u = i / 3 * 2 - 1, th = 0.00036 + 0.00016 * i / 3, P = [[u * 0.0125, 0.0565, 0.108], [u * 0.0165, 0.0655 - 0.0028 * u * u, BRIDGE], [u * 0.0082, stringY(0.4875) + 0.0004 - 0.0004 * u * u, 0.4875], [u * 0.005, 0.0195, 0.512 + (i % 2) * 0.02]]; for (let j = 0; j < 3; j++) { const A = new THREE.Vector3(...P[j]), B = new THREE.Vector3(...P[j + 1]), d = B.clone().sub(A), l = d.length(), g = new THREE.CylinderGeometry(th, th, l, 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(l))); k.add(g, N, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); } }
}
// the bow: the frog at the origin, the tip at +z, the hair below the stick
export const HAIR = 0.0175;
export function bow(k) {
  const P = mat('#6a2f16', { roughness: 0.3 }), E = mat('#17120f', { roughness: 0.35 }), W = mat('#c9ccd0', { metalness: 0.85, roughness: 0.25 }), Q = []; for (let i = 0; i <= 16; i++) { const u = i / 16; Q.push([0, -0.0075 * sin(PI * u) ** 1.2, -0.022 + u * 0.688, 0.0043 - 0.0016 * u, 0.0043 - 0.0016 * u]); } k.add(along(Q, 10, 2), P, 0, 0, 0);
  // the tip bends down to the hair; frog, winding, button
  k.add(along([[0, 0.0002, 0.655, 0.003, 0.0032], [0, -0.0035, 0.668, 0.0042, 0.0068], [0, -0.0095, 0.6765, 0.0045, 0.0085], [0, -0.0125, 0.6835, 0.0038, 0.005]], 10, 3), P, 0, 0, 0); k.box(mat('#e9e0ca', { roughness: 0.5 }), 0.0085, 0.0012, 0.02, 0, -0.0178, 0.6745, 0.0005); k.box(E, 0.011, 0.0165, 0.044, 0, -0.0115, 0.006, 0.0035); k.cyl(mat('#dfe6e8', { metalness: 0.2, roughness: 0.2 }), 0.0032, 0.0032, 0.0116, 0, -0.0115, 0.006, 14, 0, H); k.cyl(W, 0.0048, 0.0048, 0.03, 0, -0.0012, 0.05, 12, H); k.cyl(E, 0.005, 0.005, 0.03, 0, -0.0004, 0.022, 12, H); k.cyl(W, 0.0046, 0.0046, 0.012, 0, 0, -0.026, 12, H); k.box(mat('#efe9da', { roughness: 0.85 }), 0.0085, 0.0008, 0.65, 0, -HAIR, 0.349, 0);
}
