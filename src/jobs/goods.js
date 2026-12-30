// What is carried through the city for somebody: small models like those of the scenes (props.js),
// built once each and held by the player (player/load.js) or by whoever gives or takes them.
//   way    two: with both hands before the belly   hang: by a handle   stem: upright in one fist
//          flat: between the fingers of the hand that hangs down
//   w h d  its size, kg how much it pulls; soft: must not be shaken; pack: fits into the backpack
import * as THREE from 'three';
import { register, mat, pic, plane, SETS } from '../story/props.js';
import { HOLD } from '../story/grips.js';

const { sin, cos, PI } = Math, noise = (x, w, h, n, a) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? 'rgba(255,240,210,' + a + ')' : 'rgba(40,24,10,' + a + ')'; x.fillRect((i * 97.3) % w, (i * 57.7) % h, 1 + (i % 5), 1); } };
const T = {}, tex = (k, w, h, f, o) => T[k] || (T[k] = pic(w, h, f, { r: 0.92, ...o }));
// a cardboard box: flaps that meet in the middle, brown tape over them, a label
const CARD = () => tex('card', 256, 256, (x) => { x.fillStyle = '#b08a5c'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 64; i++) { x.fillStyle = i % 2 ? 'rgba(90,60,30,.05)' : 'rgba(255,230,190,.05)'; x.fillRect(i * 4, 0, 2, 256); } noise(x, 256, 256, 700, 0.05); x.fillStyle = 'rgba(70,44,20,.16)'; x.fillRect(0, 0, 256, 5); x.fillRect(0, 251, 256, 5); });
const LABEL = () => tex('label', 192, 128, (x) => { x.fillStyle = '#f3f1ea'; x.fillRect(0, 0, 192, 128); x.fillStyle = '#22252b'; x.fillRect(0, 0, 192, 24); x.fillStyle = '#e4e06a'; x.font = '700 16px Helvetica, Arial, sans-serif'; x.fillText('KITA PARCELS', 10, 18); x.fillStyle = '#2b2d33'; for (let i = 0; i < 4; i++) x.fillRect(10, 38 + i * 12, [104, 88, 120, 60][i], 4); for (let i = 0; i < 34; i++) x.fillRect(10 + i * 5, 92, 1 + (i * 7 % 3), 26); }, { r: 0.7 });
const TAPE = () => mat('#c9a36a', { roughness: 0.42, transparent: true, opacity: 0.86 });
function carton(k, w, h, d, o = {}) {
  k.box(CARD(), w, h, d, 0, 0, 0, 0.004); k.box(TAPE(), w * 1.004, 0.0012, 0.048, 0, h / 2, 0, 0); for (const s of [-1, 1]) k.box(TAPE(), 0.0012, 0.05, 0.048, s * w * 0.501, h / 2 - 0.025, 0, 0); k.box(mat('#6b4d2c', { roughness: 1 }), w * 0.985, 0.0008, 0.0016, 0, h / 2 + 0.0004, 0.026, 0);
  if (!o.bare) k.add(plane(0.12, 0.08), LABEL(), w * 0.14, h / 2 + 0.0016, d * 0.22, -PI / 2, 0, 0.05);
  if (o.arrow) k.add(plane(0.07, 0.07), tex('up', 64, 64, (x) => { x.clearRect(0, 0, 64, 64); x.fillStyle = '#7a2a1e'; for (const X of [18, 46]) { x.beginPath(); x.moveTo(X, 8); x.lineTo(X + 11, 26); x.lineTo(X - 11, 26); x.fill(); x.fillRect(X - 4, 26, 8, 22); } x.fillRect(6, 52, 52, 5); }, { a: 1 }), -w * 0.27, 0, d / 2 + 0.0012);
}
const leaf = (k, m, x, y, z, a, b, l) => { const g = new THREE.PlaneGeometry(0.045, l, 2, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / l + 0.5; p.setXYZ(i, p.getX(i) * (0.35 + 1.1 * sin(PI * Math.min(1, v * 0.9 + 0.08))), p.getY(i) + l / 2, -v * v * 0.06 + Math.abs(p.getX(i)) * 0.4); } g.computeVertexNormals(); k.add(g, m, x, y, z, a, b, 0); };

const H = {
  parcel(k) { carton(k, 0.3, 0.17, 0.21); },
  parcelbig(k) { carton(k, 0.4, 0.28, 0.27, { arrow: 1 }); },
  // a shallow wooden box from the market, with leeks, mandarins and something wrapped in newspaper
  crate(k) {
    const W = mat('#b98f5e', { roughness: 0.9 }), w = 0.4, d = 0.28; for (const y of [-0.055, 0.0, 0.055]) { for (const s of [-1, 1]) { k.box(W, w, 0.045, 0.009, 0, y, s * d / 2, 0.002); k.box(W, 0.009, 0.045, d - 0.012, s * w / 2, y, 0, 0.002); } } k.box(mat('#9c764a', { roughness: 0.95 }), w - 0.01, 0.008, d - 0.01, 0, -0.078, 0, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(mat('#a27c50', { roughness: 0.9 }), 0.02, 0.165, 0.02, a * (w / 2 - 0.014), 0, b * (d / 2 - 0.014), 0.002);
    const O = mat('#e8862c', { roughness: 0.62 }); for (let i = 0; i < 9; i++) k.ball(O, 0.033, 0.045 + (i % 3) * 0.058, 0.012 + (i > 5 ? 0.036 : 0), -0.075 + (Math.floor(i / 3) % 2) * 0.062 + (i > 5 ? 0.03 : 0), 0.9, 12);
    const L = mat('#e9ecd6', { roughness: 0.6 }), G = mat('#5f8a3c', { roughness: 0.7, side: THREE.DoubleSide }), D = mat('#3f6b30', { roughness: 0.75, side: THREE.DoubleSide }); for (let i = 0; i < 4; i++) { const z = -0.09 + i * 0.045; k.cyl(L, 0.013, 0.012, 0.24, -0.1, 0.03 + (i % 2) * 0.012, z, 9, 0, PI / 2 - 0.12); for (let j = 0; j < 3; j++) leaf(k, j % 2 ? G : D, -0.215, 0.045 + (i % 2) * 0.012, z + (j - 1) * 0.012, (j - 1) * 0.5, PI / 2, 0.13); }
    k.box(tex('news', 128, 128, (x) => { x.fillStyle = '#d9d5c8'; x.fillRect(0, 0, 128, 128); x.fillStyle = 'rgba(40,40,46,.55)'; for (let i = 0; i < 15; i++) for (let j = 0; j < 3; j++) x.fillRect(6 + j * 41, 8 + i * 8, 34 - (i * 7 + j * 5) % 11, 2.4); }), 0.15, 0.07, 0.085, 0.09, 0.0, 0.085, 0.02, 0.12);
  },
  // a cake from the pastry shop: a white carton, a ribbon crosswise, a bow
  cakebox(k) { const R = mat('#a2434a', { roughness: 0.45 }), W = mat('#f4efe6', { roughness: 0.55 }); k.box(W, 0.24, 0.13, 0.24, 0, 0, 0, 0.006); k.box(mat('#e6ded0', { roughness: 0.6 }), 0.244, 0.03, 0.244, 0, 0.052, 0, 0.005); k.box(R, 0.2462, 0.1325, 0.02, 0, 0.001, 0, 0.001); k.box(R, 0.02, 0.1325, 0.2462, 0, 0.001, 0, 0.001); for (const s of [-1, 1]) { const g = new THREE.TorusGeometry(0.022, 0.0055, 6, 14); g.scale(1, 0.62, 1.5); k.add(g, R, s * 0.023, 0.078, 0, PI / 2 - 0.5, 0, s * 0.35); k.box(R, 0.05, 0.0016, 0.013, s * 0.03, 0.0695, 0.02, 0, s * -0.6); } },
  // leeks and a carton of milk look out of a bag from the grocer
  shopbag(k) { const B = mat('#eceae4', { roughness: 0.5, transparent: true, opacity: 0.93, side: THREE.DoubleSide }), g = new THREE.BoxGeometry(0.25, 0.27, 0.13, 6, 8, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) / 0.27 + 0.5, z = p.getZ(i), q = y > 0.72 ? (y - 0.72) / 0.28 : 0, b = 1 + 0.1 * sin(PI * y) - 0.34 * q; p.setXYZ(i, x * b + 0.004 * sin(y * 13 + z * 40), p.getY(i) - 0.16, z * (b - 0.2 * q) + 0.005 * sin(x * 38 + y * 9)); } g.computeVertexNormals(); k.add(g, B, 0, 0, 0); for (const s of [-1, 1]) for (const e of [-1, 1]) k.box(B, 0.02, 0.098, 0.003, e * 0.034, 0.026, s * 0.012, 0, 0, s * 0.18, e * -0.42); k.box(mat('#4f8a4a', { roughness: 0.6 }), 0.06, 0.1, 0.06, 0.055, -0.045, 0.004, 0.003); const L = mat('#e9ecd6', { roughness: 0.6 }), G = mat('#5f8a3c', { roughness: 0.7, side: THREE.DoubleSide }); for (let i = 0; i < 2; i++) { k.cyl(L, 0.011, 0.011, 0.14, -0.06 - i * 0.022, -0.045, 0.012 * (i ? -1 : 1), 8, 0, 0.12); leaf(k, G, -0.069 - i * 0.022, 0.02, 0.012 * (i ? -1 : 1), 0.18, i, 0.12); } },
  // soup, in a lidded pot with a cloth knotted over it
  pot(k) { const S = mat('#aeb3b6', { metalness: 0.75, roughness: 0.34 }), C = tex('cloth', 128, 128, (x) => { x.fillStyle = '#35507a'; x.fillRect(0, 0, 128, 128); x.strokeStyle = 'rgba(236,232,218,.85)'; x.lineWidth = 2.6; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { x.beginPath(); x.arc(i * 32 + (j % 2) * 16, j * 27, 10, PI, 0); x.stroke(); x.beginPath(); x.arc(i * 32 + (j % 2) * 16, j * 27, 5, PI, 0); x.stroke(); } }); k.cyl(S, 0.082, 0.085, 0.12, 0, -0.2, 0, 22); const g = new THREE.SphereGeometry(0.094, 22, 12, 0, PI * 2, 0, PI * 0.62), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i); p.setXYZ(i, p.getX(i) * (1 + 0.03 * sin(a * 7)), y * 0.98, p.getZ(i) * (1 + 0.03 * sin(a * 7 + 1))); } g.computeVertexNormals(); k.add(g, C, 0, -0.16, 0); k.ball(C, 0.018, 0, -0.062, 0, 0.8, 9); const r = new THREE.TorusGeometry(0.043, 0.0062, 7, 18, PI); k.add(r, C, 0, -0.045, 0); for (const s of [-1, 1]) k.box(C, 0.045, 0.003, 0.02, s * 0.03, -0.066, 0.02 * s, 0, s * 0.9, 0.3, s * -0.5); },
  // a small case for an instrument, black, worn at the corners
  case(k) { const B = mat('#2b2724', { roughness: 0.62 }), M = mat('#a88a4e', { metalness: 0.7, roughness: 0.4 }); k.box(B, 0.56, 0.2, 0.12, 0, -0.17, 0, 0.022); k.box(mat('#191715', { roughness: 0.7 }), 0.562, 0.006, 0.122, 0, -0.14, 0, 0.002); for (const s of [-1, 1]) { k.box(M, 0.03, 0.036, 0.006, s * 0.16, -0.135, 0.061, 0.002); for (const e of [-1, 1]) k.box(mat('#5a4a3a', { roughness: 0.9 }), 0.03, 0.03, 0.122, s * 0.268, -0.17 + e * 0.087, 0, 0.012); k.box(M, 0.014, 0.034, 0.012, s * 0.055, -0.06, 0, 0.003); } k.box(mat('#3a2c20', { roughness: 0.6 }), 0.12, 0.017, 0.018, 0, -0.041, 0, 0.007); },
  // posters, rolled up
  roll(k) { const P = mat('#e6dfcd', { roughness: 0.85, side: THREE.DoubleSide }); for (let i = 0; i < 3; i++) k.add(new THREE.CylinderGeometry(0.022 - i * 0.005, 0.022 - i * 0.005, 0.44, 18, 1, true), P, 0, 0.06, 0); k.cyl(mat('#c94f3a', { roughness: 0.5 }), 0.0226, 0.0226, 0.008, 0, 0.0, 0, 18); k.cyl(mat('#c94f3a', { roughness: 0.5 }), 0.0226, 0.0226, 0.008, 0, 0.14, 0, 18); },
};
register({}, H, { roll: [0, -0.075, 0.03, 1.3, 0, 0] });
const bar = (r, o) => ({ k: 'b', r, u: 'y', n: 'z', ...o });
Object.assign(HOLD, { shopbag: bar(0.009, { u: 'x', hang: 1, at: [0, 0.067, 0] }), pot: bar(0.0068, { u: 'x', hang: 1, at: [0, -0.003, 0] }), case: bar(0.0098, { u: 'x', hang: 1, at: [0, -0.041, 0] }), roll: bar(0.0225, { at: [0, 0, 0] }) });

export const GOODS = {
  parcel: { way: 'two', w: 0.3, h: 0.17, d: 0.21, kg: 0.4, pack: 1 }, parcelbig: { way: 'two', w: 0.4, h: 0.28, d: 0.27, kg: 1 }, crate: { way: 'two', w: 0.4, h: 0.165, d: 0.28, kg: 1 }, cakebox: { way: 'two', w: 0.24, h: 0.13, d: 0.24, kg: 0.2, soft: 1 },
  shopbag: { way: 'hang', out: 0.075, len: 0.36, kg: 0.6, pack: 1 }, paperbag: { way: 'hang', out: 0.05, len: 0.28, kg: 0.3, pack: 1 }, pot: { way: 'hang', out: 0.1, len: 0.26, kg: 0.7, soft: 1 }, case: { way: 'hang', out: 0.07, len: 0.26, kg: 0.8 },
  bouquet: { way: 'stem', kg: 0.2, soft: 1 }, roses: { way: 'stem', kg: 0.1, soft: 1 }, roll: { way: 'stem', kg: 0.1, pack: 1 },
  envelope: { way: 'flat', kg: 0, pack: 1 }, letter: { way: 'flat', kg: 0, pack: 1 }, key: { way: 'flat', kg: 0, pack: 1 }, wallet: { way: 'flat', kg: 0, pack: 1 }, leaflets: { way: 'flat', kg: 0, pack: 1 },
};
void SETS; void cos;
