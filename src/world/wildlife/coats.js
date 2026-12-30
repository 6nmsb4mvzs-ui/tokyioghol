// The colours of the cats and dogs: what the fur shader (fur.js) needs to paint one of them.
// a: ground colour; b: stripes (S: how strong) or first patches (P: how many), c: second patches;
// w: white or pale from below up to W (ws: how soft its border is); d: darker back from sad up (D: how
// strong), pts: also face, paws and tail (a cat with points, a dark muzzle); eye, nose
import { Color } from 'three';

export const CAT_COATS = [
  { name: 'black', w: 1.2, c: { a: '#1c1a1b', eye: '#a08d3c', nose: '#2a2224' } },
  { name: 'tuxedo', w: 1.2, c: { a: '#1d1b1d', W: 0.42, w: '#d3d0c6', eye: '#909445', nose: '#8a5a56' } },
  { name: 'white', w: 0.7, c: { a: '#d6d2c6', eye: '#7f98a0', nose: '#b87a72' } },
  { name: 'ginger tabby', w: 1.2, c: { a: '#b37f50', b: '#7c4d2d', S: 0.8, W: 0.2, w: '#d9c4a2', ws: 0.35, eye: '#a08440' } },
  { name: 'brown tabby', w: 1.5, c: { a: '#7d6c56', b: '#2e251b', S: 0.88, W: 0.12, w: '#b9a78c', ws: 0.4, eye: '#8f9245', nose: '#8a5148' } },
  { name: 'grey tabby', w: 1.2, c: { a: '#80807b', b: '#363637', S: 0.86, W: 0.14, w: '#bdbbb4', ws: 0.4, eye: '#8d944c', nose: '#8f5a54' } },
  { name: 'calico', w: 1.0, c: { a: '#d6d2c6', b: '#aa7341', c: '#242022', P: 0.45, W: 0.36, w: '#d6d2c6', eye: '#a08d47' } },
  { name: 'tortoiseshell', w: 0.6, c: { a: '#262020', b: '#7d4f2d', c: '#4f3321', P: 0.5, eye: '#a88e41', nose: '#4a3230' } },
  { name: 'grey', w: 0.6, c: { a: '#666b72', eye: '#a98e45', nose: '#4c4a50' } },
  { name: 'cream', w: 0.4, c: { a: '#cdb48c', b: '#ae8c60', S: 0.45, W: 0.2, w: '#dccfb2', ws: 0.5, eye: '#a98748' } },
  { name: 'white and grey', w: 0.8, c: { a: '#d6d2c6', b: '#6e7277', c: '#6e7277', P: 0.4, W: 0.3, w: '#d6d2c6', eye: '#8f944c' } },
  { name: 'white and ginger', w: 0.8, c: { a: '#d8d3c6', b: '#b07c4c', c: '#b07c4c', P: 0.42, W: 0.3, w: '#d8d3c6', eye: '#a08d47' } },
  { name: 'tabby and white', w: 1.0, c: { a: '#7d6c56', b: '#2c241c', S: 0.88, W: 0.46, w: '#d3cfc3', eye: '#8f9245' } },
  { name: 'points', w: 0.25, c: { a: '#cbbda2', d: '#3a2c24', D: 0.92, pts: 1, eye: '#6f97b4', nose: '#3a2a26' } },
];
// breed: which sculpture; room: how big it is for the walls and the people (1: a dog of middle size)
export const DOG_COATS = [
  { name: 'red shiba', w: 2.0, c: { breed: 'shiba', a: '#a86e3f', d: '#7a4c2d', D: 0.45, sad: 0.84, W: 0.42, w: '#d6c5a6', ws: 1 } },
  { name: 'black shiba', w: 0.8, c: { breed: 'shiba', a: '#262120', W: 0.36, w: '#bfa27c', ws: 0.7 } },
  { name: 'cream shiba', w: 0.5, c: { breed: 'shiba', a: '#cdb692', W: 0.4, w: '#dccfb4', ws: 1 } },
  { name: 'brown mongrel', w: 1.0, c: { breed: 'mutt', a: '#6a4e38', d: '#2a1f18', D: 0.85, sad: 0.68, pts: 0.7, W: 0.2, w: '#a48662', ws: 1 } },
  { name: 'pale mongrel', w: 0.6, c: { breed: 'mutt', a: '#a98a62', d: '#7c5e40', D: 0.5, sad: 0.75, pts: 0.4, W: 0.3, w: '#cdb994', ws: 0.8 } },
  { name: 'golden', w: 0.9, c: { breed: 'retriever', a: '#ab8151', d: '#8d653b', D: 0.4, sad: 0.8, W: 0.36, w: '#cba878', ws: 1 } },
  { name: 'black retriever', w: 0.4, c: { breed: 'retriever', a: '#1d1a1a' } },
  { name: 'corgi', w: 0.8, c: { breed: 'corgi', a: '#a97140', W: 0.4, w: '#d3cdbf', ws: 0.1 } },
  { name: 'brown poodle', w: 0.9, c: { breed: 'poodle', a: '#845b3f', curly: 1 } },
  { name: 'white poodle', w: 0.4, c: { breed: 'poodle', a: '#cfc8b8', curly: 1 } },
  { name: 'dachshund', w: 0.7, c: { breed: 'dachs', a: '#241a16', W: 0.2, w: '#8a5531', ws: 0.3 } },
  { name: 'red dachshund', w: 0.4, c: { breed: 'dachs', a: '#7c4c2f', d: '#54321f', D: 0.4, sad: 0.8 } },
];
export const ROOMY = { shiba: 0.85, mutt: 1, retriever: 1.14, corgi: 0.78, poodle: 0.6, dachs: 0.72 };
export function pickCoat(list, h) { let s = 0; for (const e of list) s += e.w; let t = h * s; for (const e of list) { t -= e.w; if (t <= 0) return e; } return list[list.length - 1]; }

const C = new Color(), put = (o, i, hex, a) => { C.set(hex); o[i] = C.r; o[i + 1] = C.g; o[i + 2] = C.b; o[i + 3] = a; };
// as the numbers the shader reads (13 texels); K: the skeleton it is painted on, sd: 0 .. 1, its own
export function coatVec(c, K, sd) {
  const o = new Float32Array(52), dog = !!K.dog; put(o, 0, c.a, c.S || 0); put(o, 4, c.b || c.a, c.P || 0); put(o, 8, c.c || c.a, (c.W || 0) * (c.W ? 0.8 + 0.4 * ((sd * 7.7) % 1) : 0)); put(o, 12, c.w || c.a, c.ws || 0); put(o, 16, c.eye || (dog ? '#3a2414' : '#8f9245'), dog ? -0.36 : 0.2); put(o, 20, c.nose || (dog ? '#161312' : '#a0645c'), sd * 3); put(o, 24, c.d || c.a, c.D || 0);
  o[28] = c.S ? 1 : 0.5; o[29] = c.curly || 0; o[30] = c.sad || 2; o[31] = c.pts || 0; o.set(K.eye, 32); o[35] = K.eyeR; o.set(K.nose || [0.2852, 0.2745, 0.0056, 0.25], 36); o.set(K.lip || [0.2735, 0.272, 0.276, 0.0012], 40); o.set(K.mark || [0.185, -0.19, 0.15, 0.03], 44); return o;
}
