// The things people bring to the park: blankets, mats, cool boxes, plates and cups, balls,
// guitars and boxes to drum on, a speaker, boards, rackets, cameras. One instanced mesh of the
// city material per kind; parts painted with .alpha(0.9) take the colour of the instance.
import * as THREE from 'three';
import { LAYER_SHADOW_FAR } from '../../gfx/shadows.js';
import { MeshBuilder } from '../../gfx/builder.js';
import { L } from '../../gfx/textures.js';
import { makeCityMaterial } from '../../gfx/materials.js';

const TAU = Math.PI * 2, { sin, cos } = Math;
const TINT = (mb, h = '#ffffff') => mb.hex(h).alpha(0.9), PLAIN = (mb, h) => mb.alpha(1).hex(h);

function material() {
  const m = makeCityMaterial(false), ob = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    ob(s, r); s.uniforms.uWeathering = { value: 0 };
    s.vertexShader = '#ifdef USE_INSTANCING\n#define INSTM instanceMatrix\n#else\n#define INSTM mat4(1.0)\n#endif\n' + s.vertexShader
      .replace('#include <color_vertex>', 'vColor = color; if (color.a < 0.995) vColor.rgb *= instanceColor.rgb; vColor.a = 1.0;')
      .replace(/modelMatrix \* vec4\(transformed, 1\.0\)/g, 'modelMatrix * INSTM * vec4(transformed, 1.0)')
      .replace(/mat3\(modelMatrix\) \* objectNormal/g, 'mat3(modelMatrix) * mat3(INSTM) * objectNormal');
  };
  m.customProgramCacheKey = () => key + 'thing';
  return m;
}
const ball = (mb, r, seg = 16, rings = 10) => mb.blob(0, 0, 0, r, r, r, seg, rings, 0);
const cloth = (mb, w, d, t = 0.012) => { mb.mat(L.I_FABRIC); mb.box(-w / 2, 0, -d / 2, w / 2, t, d / 2, { tile: 0.8 }); };

// kind: [how many at once, shadow, the model]
const T = {
  soccer: [5, 1, (mb) => { mb.mat(L.WHITE_GLOSS); PLAIN(mb, '#f4f4f0'); ball(mb, 0.11); PLAIN(mb, '#25272b'); const g = (1 + Math.sqrt(5)) / 2; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const p of [[0, a, b * g], [a, b * g, 0], [b * g, 0, a]]) { const l = Math.hypot(...p), n = p.map((v) => v / l); const u = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; let tx = u[1] * n[2] - u[2] * n[1], ty = u[2] * n[0] - u[0] * n[2], tz = u[0] * n[1] - u[1] * n[0]; const q = Math.hypot(tx, ty, tz); tx /= q; ty /= q; tz /= q; const bx = n[1] * tz - n[2] * ty, by = n[2] * tx - n[0] * tz, bz = n[0] * ty - n[1] * tx, P = (k) => { const an = k / 5 * TAU, c = cos(an) * 0.036, s = sin(an) * 0.036; return [n[0] * 0.1105 + tx * c + bx * s, n[1] * 0.1105 + ty * c + by * s, n[2] * 0.1105 + tz * c + bz * s]; }; for (let k = 0; k < 5; k++) mb.triFace(...n.map((v) => v * 0.1125), ...P(k), ...P(k + 1)); } }],
  basket: [5, 1, (mb) => { mb.mat(L.I_RUBBER); PLAIN(mb, '#c8682c'); ball(mb, 0.12); PLAIN(mb, '#2a1d16'); for (const f of [(a) => [cos(a), sin(a), 0], (a) => [0, sin(a), cos(a)], (a) => [cos(a), 0, sin(a)]]) { const P = []; for (let k = 0; k <= 24; k++) P.push(f(k / 24 * TAU).map((v) => v * 0.1195)); mb.tube(P, 0.0022, 4); } }],
  volley: [3, 1, (mb) => { mb.mat(L.WHITE_GLOSS); PLAIN(mb, '#f2efe4'); ball(mb, 0.105); mb.hex('#e2b53a'); for (const r of [0.5, 0]) mb.mat(L.WHITE_GLOSS).blob(0, 0, 0, 0.1055, 0.1055 * (r ? 0.32 : 0.12), 0.1055, 16, 6, 0); }],
  tennis: [4, 0, (mb) => { mb.mat(L.I_FABRIC); PLAIN(mb, '#cfe04a'); ball(mb, 0.034, 10, 6); }],
  disc: [4, 1, (mb) => { mb.mat(L.WHITE_GLOSS); TINT(mb).lathe(0, -0.014, 0, [[0.115, 0], [0.135, 0.004], [0.136, 0.014], [0.12, 0.024], [0.06, 0.028], [0, 0.029]], 22); mb.lathe(0, -0.012, 0, [[0.13, 0.006], [0.115, 0.018], [0, 0.023]], 22, { caps: 0 }); mb.disc(0, -0.002, 0, 0.128, 20, true); }],
  blanket: [14, 0, (mb) => { TINT(mb); cloth(mb, 1.9, 2.1); PLAIN(mb, '#efe8d8').mat(L.I_FABRIC); for (const s of [-1, 1]) { mb.flat(-0.95, s * 0.8 - 0.03, 0.95, s * 0.8 + 0.03, 0.0135, 1).flat(-0.95, s * 0.7 - 0.012, 0.95, s * 0.7 + 0.012, 0.0135, 1).flat(s * 0.72 - 0.03, -1.05, s * 0.72 + 0.03, 1.05, 0.014, 1); } }],
  mat: [14, 0, (mb) => { TINT(mb).mat(L.I_RUBBER).box(-0.31, 0, -0.88, 0.31, 0.007, 0.88, { tile: 0.6 }); }],
  cooler: [8, 1, (mb) => { mb.mat(L.WHITE_GLOSS); TINT(mb).rbox(-0.27, 0, -0.17, 0.27, 0.27, 0.17, 0.035, 2, 0.015, true); PLAIN(mb, '#f1f1ec').rbox(-0.285, 0.27, -0.185, 0.285, 0.35, 0.185, 0.035, 2, 0.02, true); mb.mat(L.METAL).hex('#d9dcdc'); mb.tube([[-0.29, 0.22, 0], [-0.3, 0.38, 0], [-0.22, 0.42, 0], [0.22, 0.42, 0], [0.3, 0.38, 0], [0.29, 0.22, 0]], 0.009, 6); }],
  hamper: [6, 1, (mb) => { mb.mat(L.I_GRAIN); PLAIN(mb, '#b98d55').rbox(-0.22, 0, -0.15, 0.22, 0.19, 0.15, 0.04, 2, 0.01, true); mb.hex('#8f6a3c'); for (const y of [0.04, 0.09, 0.14]) for (const s of [-1, 1]) mb.box(-0.19, y, s * 0.153 - 0.003, 0.19, y + 0.012, s * 0.153 + 0.003, { bottom: true }); mb.hex('#a87d48').rbox(-0.23, 0.19, -0.16, 0.23, 0.215, 0.16, 0.04, 2, 0.008, true); const P = []; for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI; P.push([cos(a) * 0.2, 0.18 + sin(a) * 0.19, 0]); } mb.tube(P, 0.009, 6); mb.mat(L.I_FABRIC).hex('#d6564a').box(-0.12, 0.214, -0.165, 0.12, 0.222, 0.165, { bottom: true }).box(-0.12, 0.1, 0.155, 0.12, 0.22, 0.166, { bottom: true }); }],
  plate: [60, 0, (mb) => { mb.mat(L.WHITE_GLOSS); PLAIN(mb, '#f4f2ea').lathe(0, 0, 0, [[0.05, 0], [0.095, 0.012], [0.1, 0.014], [0.06, 0.006], [0, 0.006]], 16); mb.mat(L.I_GRAIN).hex('#e2bd7e').box(-0.05, 0.006, -0.03, 0.045, 0.028, 0.03, { bottom: true }).box(-0.05, 0.037, -0.03, 0.045, 0.058, 0.03, { bottom: true }); TINT(mb, '#ffffff').mat(L.LEAVES !== undefined ? L.WHITE : L.WHITE).box(-0.054, 0.027, -0.033, 0.049, 0.038, 0.033, { bottom: true }); }],
  bento: [20, 0, (mb) => { mb.mat(L.WHITE_GLOSS); TINT(mb).rbox(-0.11, 0, -0.075, 0.11, 0.045, 0.075, 0.015, 2, 0.005, true); mb.mat(L.WHITE); PLAIN(mb, '#f5f2ea').box(-0.1, 0.045, -0.065, -0.005, 0.052, 0.065); mb.hex('#c9512f').blob(-0.05, 0.054, 0, 0.012, 0.008, 0.012, 7, 4, 0); mb.hex('#e6b83c').box(0.01, 0.045, -0.06, 0.05, 0.062, -0.01); mb.hex('#5f8f3e').blob(0.075, 0.052, -0.03, 0.022, 0.016, 0.024, 8, 5, 0.2, 3); mb.hex('#9a5a30').blob(0.03, 0.053, 0.035, 0.026, 0.016, 0.022, 8, 5, 0.1, 5).blob(0.075, 0.053, 0.035, 0.02, 0.014, 0.02, 8, 5, 0.1, 7); }],
  bites: [30, 0, (mb) => { mb.mat(L.I_GRAIN); PLAIN(mb, '#dcb271').box(-0.032, -0.045, -0.02, 0.032, 0.04, -0.008, { bottom: true }).box(-0.032, -0.045, 0.004, 0.032, 0.04, 0.016, { bottom: true }); mb.mat(L.WHITE).hex('#a8bf5a').box(-0.034, -0.043, -0.008, 0.034, 0.042, 0.004, { bottom: true }); }],
  cup: [80, 0, (mb) => { mb.mat(L.WHITE_GLOSS); TINT(mb).lathe(0, 0, 0, [[0.027, 0], [0.037, 0.1], [0.039, 0.102], [0.036, 0.1], [0.034, 0.086]], 12, { caps: 1 }); PLAIN(mb, '#7a4a26').disc(0, 0.086, 0, 0.034, 10); }],
  can: [40, 0, (mb) => { mb.mat(L.METAL); TINT(mb).lathe(0, 0, 0, [[0.026, 0], [0.032, 0.008], [0.032, 0.106], [0.026, 0.118]], 12); PLAIN(mb, '#d4d8d9').disc(0, 0.118, 0, 0.026, 10); }],
  bottle: [24, 0, (mb) => { mb.mat(L.WHITE_GLOSS); TINT(mb).lathe(0, 0, 0, [[0.03, 0], [0.034, 0.01], [0.034, 0.14], [0.014, 0.19], [0.013, 0.215]], 12); PLAIN(mb, '#f0f0ea').lathe(0, 0.213, 0, [[0.015, 0], [0.015, 0.018], [0, 0.019]], 9); }],
  // on the bars of the fire place (0.56 x 0.42): sausages, skewers, corn
  roast: [6, 0, (mb) => { mb.mat(L.PAINT); PLAIN(mb, '#9a4526'); for (let i = 0; i < 5; i++) mb.zcyl(-0.24 + i * 0.045, 0.018, -0.08, 0.06, 0.016, 7); for (let i = 0; i < 3; i++) { const x = 0.03 + i * 0.06; mb.mat(L.I_GRAIN).hex('#d8bd88').rod(x, 0.02, -0.15, x, 0.02, 0.2, 0.003, 0.003, 4); for (let k = 0; k < 4; k++) mb.mat(L.PAINT).hex(k % 2 ? '#7d9a3a' : '#a5552e').box(x - 0.017, 0.004, -0.11 + k * 0.05, x + 0.017, 0.037, -0.068 + k * 0.05, { bottom: true }); } mb.hex('#e6b93a').zcyl(0.24, 0.024, -0.13, 0.05, 0.024, 9); }],
  tongs: [6, 0, (mb) => { mb.mat(L.METAL); PLAIN(mb, '#c9cdce'); for (const s of [-1, 1]) mb.beam(s * 0.006, -0.05, 0, s * 0.022, 0.27, 0, 0.012, 0.004); }],
  spread: [4, 0, (mb) => { // on a picnic table: bowls, bread, a jug
    mb.mat(L.WHITE_GLOSS); PLAIN(mb, '#f1eee4'); for (const [x, z] of [[-0.5, 0.05], [0.35, -0.12]]) mb.lathe(x, 0, z, [[0.05, 0], [0.1, 0.05], [0.105, 0.052], [0.09, 0.045], [0, 0.035]], 14); mb.mat(L.WHITE).hex('#6f9a43').blob(-0.5, 0.045, 0.05, 0.085, 0.035, 0.085, 10, 5, 0.35, 3); mb.hex('#c8472f').blob(-0.47, 0.07, 0.07, 0.02, 0.018, 0.02, 7, 4, 0).blob(-0.53, 0.07, 0.03, 0.02, 0.018, 0.02, 7, 4, 0); mb.hex('#e2c06a').blob(0.35, 0.045, -0.12, 0.08, 0.03, 0.08, 10, 5, 0.3, 9); mb.mat(L.I_GRAIN).hex('#a97a44').box(-0.2, 0, -0.1, 0.12, 0.018, 0.08); mb.hex('#cf9550').blob(-0.04, 0.045, -0.01, 0.13, 0.04, 0.045, 12, 6, 0.05, 2); mb.mat(L.WHITE_GLOSS).hex('#e8a83c').lathe(0.62, 0, 0.1, [[0.055, 0], [0.06, 0.02], [0.055, 0.16], [0.045, 0.19], [0.05, 0.21]], 14); }],
  // the guitar: the middle of its body at the origin, the neck towards -x, the strings on +z
  guitar: [5, 1, (mb) => {
    const out = []; for (let k = 0; k < 36; k++) { const a = k / 36 * TAU, c = cos(a), s = sin(a), up = c < 0 ? 0.138 : 0.175, wa = 1 - 0.24 * Math.exp(-((c + 0.16) ** 2) / 0.05); out.push([c * 0.235, s * up * wa]); }
    mb.mat(L.I_GRAIN); for (const [z, n, h] of [[0.05, 1, '#d8a45e'], [-0.05, -1, '#8a5430']]) { TINT(mb, n > 0 ? '#ffffff' : '#9a8a80'); void h; for (let k = 0; k < 36; k++) { const p = out[k], q = out[(k + 1) % 36]; if (n > 0) mb.triFace(0, 0, z, p[0], p[1], z, q[0], q[1], z, 2, 2); else mb.triFace(0, 0, z, q[0], q[1], z, p[0], p[1], z, 2, 2); } }
    PLAIN(mb, '#6b3f22'); for (let k = 0; k < 36; k++) { const p = out[k], q = out[(k + 1) % 36]; mb.quad(p[0], p[1], -0.05, q[0], q[1], -0.05, q[0], q[1], 0.05, p[0], p[1], 0.05); }
    mb.mat(L.WHITE).hex('#1c1512'); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, b = (k + 1) / 14 * TAU; mb.triFace(-0.05, 0, 0.0515, -0.05 + cos(a) * 0.043, sin(a) * 0.043, 0.0515, -0.05 + cos(b) * 0.043, sin(b) * 0.043, 0.0515); }
    mb.mat(L.I_GRAIN).hex('#3b2618').box(-0.62, -0.024, 0.034, -0.09, 0.024, 0.06, { bottom: true }); mb.hex('#5a3a22').box(-0.78, -0.034, 0.03, -0.62, 0.034, 0.048, { bottom: true }).box(0.09, -0.06, 0.05, 0.125, 0.06, 0.06, { bottom: true }); mb.mat(L.METAL).hex('#d8d8d0'); for (let i = 0; i < 6; i++) { const y = -0.017 + i * 0.0068; mb.rod(-0.62, y, 0.0625, 0.105, y * 1.5, 0.0635, 0.0009, 0.0009, 3, false); } for (const s of [-1, 1]) for (let k = 0; k < 3; k++) mb.rod(-0.66 - k * 0.04, s * 0.03, 0.04, -0.66 - k * 0.04, s * 0.052, 0.04, 0.005, 0.005, 5);
  }],
  cajon: [4, 1, (mb) => { mb.mat(L.I_GRAIN); PLAIN(mb, '#a4713f').box(-0.15, 0, -0.15, 0.15, 0.46, 0.15, { bottom: true, tile: 0.6 }); mb.hex('#d9ad6c').box(-0.145, 0.02, 0.15, 0.145, 0.445, 0.156, { bottom: true }); mb.mat(L.METAL).hex('#c8ccce'); for (const x of [-0.12, 0.12]) for (const y of [0.05, 0.42]) mb.zcyl(x, y, 0.155, 0.16, 0.006, 6); }],
  speaker: [6, 1, (mb) => { mb.mat(L.WHITE_GLOSS); PLAIN(mb, '#26282c').rbox(-0.17, 0, -0.09, 0.17, 0.42, 0.09, 0.03, 2, 0.015, true); mb.mat(L.METAL).hex('#3c4046'); for (const [y, r] of [[0.13, 0.095], [0.31, 0.06]]) { mb.zcyl(0, y, 0.088, 0.096, r, 18); mb.hex('#15171a').zcyl(0, y, 0.095, 0.0985, r * 0.78, 16); mb.hex('#565b62').blob(0, y, 0.098, r * 0.3, r * 0.3, 0.008, 10, 5, 0); mb.hex('#3c4046'); } TINT(mb).mat(L.PAINT).torus(0, 0.13, 0.096, 0.097, 0.005, 20, 5, { up: true }); PLAIN(mb, '#17181a').mat(L.I_RUBBER); mb.tube([[-0.1, 0.41, 0], [-0.09, 0.47, 0], [0.09, 0.47, 0], [0.1, 0.41, 0]], 0.012, 6); }],
  mic: [3, 1, (mb) => { mb.mat(L.METAL); PLAIN(mb, '#2a2c30').lathe(0, 0, 0, [[0.14, 0], [0.14, 0.012], [0.02, 0.03], [0.011, 0.04], [0.011, 1.38], [0, 1.385]], 16); mb.rod(0, 1.36, 0, 0, 1.42, 0.06, 0.009, 0.009, 6).rod(0, 1.42, 0.05, 0, 1.45, 0.17, 0.012, 0.016, 8); mb.hex('#8b9094').blob(0, 1.458, 0.19, 0.027, 0.027, 0.03, 10, 6, 0); }],
  gcase: [3, 0, (mb) => { mb.mat(L.WHITE); PLAIN(mb, '#1f2024').rbox(-0.5, 0, -0.19, 0.5, 0.05, 0.19, 0.1, 3, 0.01); mb.mat(L.I_FABRIC).hex('#6d2b38').rbox(-0.47, 0.05, -0.16, 0.47, 0.054, 0.16, 0.09, 3, 0.002); mb.mat(L.METAL).hex('#d9c06a'); for (let k = 0; k < 14; k++) mb.lathe(-0.3 + ((k * 37) % 60) / 100, 0.054, -0.1 + ((k * 23) % 20) / 100, [[0.012, 0], [0.012, 0.002], [0, 0.0022]], 8); mb.mat(L.WHITE).hex('#e4e8dc').box(-0.05, 0.054, 0.02, 0.09, 0.0555, 0.085); }],
  // the board: wheels on the ground, the deck's top at 0.105, along x
  board: [16, 1, (mb) => {
    const N = 10, W = 0.1, P = (k) => { const u = -0.4 + 0.8 * k / N, e = Math.max(0, Math.abs(u) - 0.27); return [u, 0.092 + e * 0.42]; }, wd = (u) => W * Math.sqrt(Math.max(0.04, 1 - Math.max(0, (Math.abs(u) - 0.31) / 0.092) ** 2)); for (let k = 0; k < N; k++) { const [a, ya] = P(k), [b, yb] = P(k + 1), wa = wd(a), wb = wd(b); mb.mat(L.I_RUBBER); PLAIN(mb, '#26272a').quad(a, ya + 0.013, wa, b, yb + 0.013, wb, b, yb + 0.013, -wb, a, ya + 0.013, -wa, 0, 0, 0.2, 0.4); TINT(mb).mat(L.PAINT).quad(a, ya, -wa, b, yb, -wb, b, yb, wb, a, ya, wa); PLAIN(mb, '#d7b684').mat(L.I_GRAIN).quad(a, ya, wa, b, yb, wb, b, yb + 0.013, wb, a, ya + 0.013, wa).quad(b, yb, -wb, a, ya, -wa, a, ya + 0.013, -wa, b, yb + 0.013, -wb); }
    for (const x of [-0.21, 0.21]) { mb.mat(L.METAL).hex('#b9bec1').box(x - 0.03, 0.062, -0.03, x + 0.03, 0.094, 0.03, { bottom: true }).zcyl(x, 0.045, -0.09, 0.09, 0.008, 6); mb.mat(L.WHITE_GLOSS).hex('#efe9da'); for (const s of [-1, 1]) mb.zcyl(x, 0.027, s * 0.083 - 0.017, s * 0.083 + 0.017, 0.027, 12); }
  }],
  racket: [6, 1, (mb) => { // the grip at the origin, the head along +y, the face towards +z
    mb.mat(L.I_RUBBER); PLAIN(mb, '#26272b').rod(0, -0.09, 0, 0, 0.11, 0, 0.016, 0.014, 8); TINT(mb).mat(L.WHITE_GLOSS); for (const s of [-1, 1]) mb.rod(0, 0.1, 0, s * 0.075, 0.31, 0, 0.008, 0.009, 6, false); const O = []; for (let k = 0; k <= 26; k++) { const a = k / 26 * TAU; O.push([sin(a) * 0.125, 0.43 - cos(a) * 0.165, 0]); } mb.tube(O, 0.0095, 6); mb.mat(L.WHITE); PLAIN(mb, '#e8e8e0'); for (let k = -4; k <= 4; k++) { const x = k * 0.026, h = 0.16 * Math.sqrt(1 - (x / 0.125) ** 2); mb.rod(x, 0.43 - h, 0, x, 0.43 + h, 0, 0.0011, 0.0011, 3, false); } for (let k = -5; k <= 5; k++) { const y = k * 0.028, h = 0.122 * Math.sqrt(1 - (y / 0.165) ** 2); mb.rod(-h, 0.43 + y, 0, h, 0.43 + y, 0, 0.0011, 0.0011, 3, false); }
  }],
  camera: [6, 0, (mb) => { mb.mat(L.I_RUBBER); PLAIN(mb, '#1f2124').rbox(-0.068, -0.045, -0.025, 0.068, 0.045, 0.025, 0.012, 2, 0.006, true); mb.box(-0.022, 0.045, -0.02, 0.022, 0.065, 0.02); mb.mat(L.METAL).hex('#b9bdbf').box(-0.066, 0.03, -0.0255, 0.066, 0.045, 0.0255); mb.hex('#17181a').zcyl(0, -0.004, 0.02, 0.08, 0.034, 14); mb.hex('#3f4a5c').zcyl(0, -0.004, 0.079, 0.0815, 0.026, 12); }],
  stool: [10, 1, (mb) => { // a folding seat, 0.44 high
    mb.mat(L.METAL); PLAIN(mb, '#4a4f54'); for (const s of [-1, 1]) for (const k of [-1, 1]) mb.rod(s * 0.18, 0, k * 0.17, s * 0.18, 0.43, -k * 0.17, 0.009, 0.009, 6); for (const k of [-1, 1]) mb.rod(-0.18, 0.43, k * 0.17, 0.18, 0.43, k * 0.17, 0.01, 0.01, 6); TINT(mb).mat(L.I_FABRIC); mb.box(-0.17, 0.43, -0.18, 0.17, 0.443, 0.18, { bottom: true }); }],
  // a rucksack set down: a body that sags a little, a pocket in front, a flap, the loop on top
  bag: [14, 0, (mb) => { mb.mat(L.I_FABRIC); TINT(mb).rbox(-0.14, 0, -0.08, 0.14, 0.34, 0.08, 0.055, 3, 0.02, true); mb.rbox(-0.11, 0.03, 0.06, 0.11, 0.19, 0.125, 0.025, 2, 0.01, true); mb.mat(L.I_RUBBER); PLAIN(mb, '#2a2b2e').tube([[-0.05, 0.33, -0.03], [-0.035, 0.375, -0.03], [0.035, 0.375, -0.03], [0.05, 0.33, -0.03]], 0.008, 5); mb.tube([[-0.13, 0.225, 0.06], [0, 0.235, 0.088], [0.13, 0.225, 0.06]], 0.005, 4); }],
  icecream: [8, 0, (mb) => { mb.mat(L.I_GRAIN); PLAIN(mb, '#d6a25c').lathe(0, -0.05, 0, [[0.002, 0], [0.026, 0.1], [0.027, 0.105]], 10); TINT(mb).mat(L.WHITE).blob(0, 0.065, 0, 0.034, 0.03, 0.034, 10, 6, 0.06, 2); }],
};
export const KINDS = Object.keys(T);

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler(), COL = new Map();
export const tint = (h) => { let c = COL.get(h); if (!c) { const k = new THREE.Color(h); COL.set(h, (c = [k.r, k.g, k.b])); } return c; };

export class Things {
  constructor(scene) {
    this.group = new THREE.Group(); this.group.matrixAutoUpdate = false; this.I = {}; this.drawn = 0; if (!scene) return;
    const mat = material();
    for (const k of KINDS) {
      const [n, sh, f] = T[k], mb = new MeshBuilder(2048); f(mb); const I = new THREE.InstancedMesh(mb.toGeometry(), mat, n); I.instanceMatrix.setUsage(THREE.DynamicDrawUsage); I.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); I.instanceColor.setUsage(THREE.DynamicDrawUsage);
      I.frustumCulled = false; I.matrixAutoUpdate = false; I.count = 0; I.visible = false; I.castShadow = !!sh; if (sh) I.layers.enable(LAYER_SHADOW_FAR); I.receiveShadow = true; I.max = n; I.k = 0; this.I[k] = I; this.group.add(I);
    }
    scene.add(this.group);
  }
  begin() { for (const k in this.I) this.I[k].k = 0; }
  put(k, m, col) { const I = this.I[k]; if (!I || I.k >= I.max) return; m.toArray(I.instanceMatrix.array, I.k * 16); const c = col ? tint(col) : null, a = I.instanceColor.array, j = I.k * 3; a[j] = c ? c[0] : 1; a[j + 1] = c ? c[1] : 1; a[j + 2] = c ? c[2] : 1; I.k++; }
  // at a place, turned by yaw and tipped about its own x and z
  at(k, x, y, z, yaw = 0, col = null, rx = 0, rz = 0, s = 1) { _e.set(rx, yaw, rz, 'YXZ'); _q.setFromEuler(_e); _m.compose(_p.set(x, y, z), _q, _s.set(s, s, s)); this.put(k, _m, col); }
  end() {
    let d = 0; for (const k in this.I) { const I = this.I[k]; I.count = I.k; I.visible = I.k > 0; if (!I.k) continue; d++; I.instanceMatrix.clearUpdateRanges(); I.instanceMatrix.addUpdateRange(0, I.k * 16); I.instanceMatrix.needsUpdate = true; I.instanceColor.clearUpdateRanges(); I.instanceColor.addUpdateRange(0, I.k * 3); I.instanceColor.needsUpdate = true; } this.drawn = d;
  }
}
