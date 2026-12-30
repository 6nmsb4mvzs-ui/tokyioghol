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
  const o = new Float32Array(52), dog = !!K.dog; put(o, 0, c.a, c.S || 0); put(o, 4, c.b || c.a, c.P || 0); put(o, 8, c.c || c.a, (c.W || 0) * (c.W ? 0.8 + 0.4 * ((sd * 7.7) % 1) : 0)); put(o, 12, c.w || c.a, c.ws || 0); put(o, 16, c.eye || (dog ? '#3a2414' : '#8f9245'), c.pu ?? (dog ? -0.36 : 0.3)); put(o, 20, c.nose || (dog ? '#161312' : '#a0645c'), sd * 3); put(o, 24, c.d || c.a, c.D || 0);
  o[28] = c.S ? 1 : 0.5; o[29] = c.curly || 0; o[30] = c.sad || 2; o[31] = c.pts || 0; o.set(K.eye, 32); o[35] = K.eyeR; o.set(K.nose || [0.2852, 0.2745, 0.0056, 0.25], 36); o.set(K.lip || [0.2735, 0.272, 0.276, 0.0012], 40); o.set(K.mark || [0.185, -0.19, 0.15, 0.03], 44); return o;
}

// ---------------------------------------------------------------- birds
// k: how it is marked (fur.js: 0 pigeon, 1 crow, 2 tree sparrow, 3 gull, 4 drake, 5 brown ducks, 6 geese, 7 ducklings), body: which
// sculpture; a body, n head and neck, w wing, u underneath, d flight feathers and tail, x mirror of the wing (X: white line behind it), m: how strong the marks are
const PIG = { k: 0, body: 'pigeon', bill: '#3b3536', bp: 1, leg: '#94463f', eye: '#b8601c', pu: 0.27, m: 1 }, DUCK = { body: 'duck', leg: '#b5642c', x: '#24407c', X: 1, eye: '#2a1a10' };
export const BIRD_COATS = {
  pigeon: [{ name: 'blue bar', w: 3, c: { ...PIG, a: '#7b8189', n: '#4a5059', w: '#8d9299', u: '#868b93', d: '#2f3137' } }, { name: 'dark', w: 1.3, c: { ...PIG, a: '#565b64', n: '#363a43', w: '#595e67', u: '#5e636b', d: '#26282d', m: 0.8 } }, { name: 'red', w: 0.5, c: { ...PIG, a: '#94796a', n: '#6d5148', w: '#98806f', u: '#a08d80', d: '#6a4a3e', m: 0.8 } }, { name: 'white', w: 0.25, c: { ...PIG, a: '#d3d0c8', n: '#cfccc4', w: '#d6d3cb', u: '#d6d3cb', d: '#c0bdb4', bill: '#a88478', m: 0.12 } }],
  crow: [{ name: 'crow', w: 1, c: { k: 1, body: 'crow', a: '#1b1b20', n: '#1b1b20', w: '#1b1b20', u: '#1e1e23', d: '#17171b', bill: '#17171a', leg: '#1c1b1d', eye: '#24170f' } }],
  sparrow: [{ name: 'cock', w: 1, c: { k: 2, body: 'sparrow', a: '#8a7862', n: '#5a3423', w: '#7f5c42', u: '#a79c88', d: '#2c221a', bill: '#211d1c', leg: '#a17f68', eye: '#1a100a' } }, { name: 'pale', w: 0.6, c: { k: 2, body: 'sparrow', a: '#887860', n: '#66402a', w: '#80634a', u: '#aca28f', d: '#332920', bill: '#2b2523', leg: '#a6846c', eye: '#1a100a' } }],
  gull: [{ name: 'gull', w: 1, c: { k: 3, body: 'gull', a: '#d2d2cc', n: '#d2d2cc', w: '#5a6068', u: '#d4d4ce', d: '#1b1b1e', bill: '#b99a2e', bp: 2, leg: '#b39a35', eye: '#c9b25a', pu: 0.24 } }],
};
export const FOWL_COATS = {
  drake: { ...DUCK, k: 4, a: '#a6a196', n: '#1b5236', w: '#857d72', u: '#b3aea2', d: '#1c1c1c', bill: '#a8993a', bp: 4 }, hen: { ...DUCK, k: 5, a: '#8f7351', n: '#a08767', w: '#7a5f41', u: '#a58c69', d: '#352719', bill: '#a5703a', bp: 4 },
  spot: { ...DUCK, k: 5, a: '#7d6b56', n: '#b7a98e', w: '#5d4e3e', u: '#776651', d: '#2a221b', bill: '#1b1a19', bp: 3, leg: '#bf5a2a', m: 1 }, duckling: { k: 7, body: 'duckling', a: '#4a3a22', n: '#b99a48', w: '#4a3a22', u: '#b99a48', d: '#3a2d1a', bill: '#4a4238', leg: '#5a4a34', eye: '#1a100a' },
  goose: { k: 6, body: 'goose', a: '#85735e', n: '#1c1b1c', w: '#6a5a49', u: '#b3a792', d: '#27221d', bill: '#181718', leg: '#1f1d1c', eye: '#1f140c', m: 1 }, greylag: { k: 6, body: 'goose', a: '#877b6b', n: '#8a7d6b', w: '#74695b', u: '#a99d8a', d: '#3a342d', bill: '#bd6d36', bp: 0, leg: '#bd7f72', eye: '#2a1a10' },
};
export function plumeVec(c, K, sd) {
  const o = new Float32Array(52); put(o, 0, c.a, 0); put(o, 4, c.n, c.bp || 0); put(o, 8, c.w, 0); put(o, 12, c.u, 0); put(o, 16, c.eye, -(c.pu || 0.34)); put(o, 20, c.bill, sd * 3); put(o, 24, c.d, 0); o[28] = c.k; o[29] = c.m || 0; o[30] = K.o.hl; o[31] = K.o.head[1]; o.set(K.eye, 32); o[35] = K.eyeR; put(o, 40, c.leg, 0); put(o, 44, c.x || c.a, c.X || 0); return o;
}

// ---------------------------------------------------------------- squirrels, turtles
const SQC = (a, b, d, w = '#cfc6b4') => ({ a, b, W: 0.36, w, ws: 0.12, S: 0, d, D: 0.75, sad: 2, pts: 0.9, eye: '#120c09', pu: -0.4, nose: '#4a3530' });
export const SQUIRREL_COATS = [SQC('#8a5a36', '#5a3a24', '#4d3321'), SQC('#7d6a54', '#4b3f33', '#4a3d31'), SQC('#9a5a30', '#663a20', '#5e341d')];
export const TURTLE_COATS = [{ a: '#3b3d25', b: '#23261a', c: '#363c26', w: '#a8984c', d: '#8f8a48', D: 0.7, nose: '#8a2f1e' }, { a: '#443a26', b: '#2a231a', c: '#3f3a28', w: '#8f8450', d: '#7d6c3a', D: 0.4, nose: '#3f3a28' }];
