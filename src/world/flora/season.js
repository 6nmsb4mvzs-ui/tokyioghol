// The plants through the year. Every plant takes its colours from a palette, and every palette
// is a short list of days (1 January = 0) with what the plant looks like then: its two leaf
// colours, how full its leaves are, whether it is in flower. In between it changes little by
// little, so the trees turn slowly and lose their leaves one tuft after the other.
import * as THREE from 'three';

const hex = (h) => { const c = new THREE.Color(h).convertSRGBToLinear ? new THREE.Color(h) : new THREE.Color(h); return [c.r, c.g, c.b]; };
// [day, leaf colour a, leaf colour b, fullness, flowers 0..1]
const mixHex = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
// (fresh spring green, held back a little: beside the lawns it would shine)
const calm = (spring, summer) => [mixHex(spring[0], summer[0], 0.45), mixHex(mixHex(spring[1], summer[1], 0.4), '#7f9a5a', 0.2)];
const LEAFY = (fresh, summer, late, gold, rust, bare = 350, turn = 300, spring = calm(fresh, summer)) => [
  [0, ...rust, 0, 0], [72, ...spring, 0, 0], [88, ...spring, 0.86, 0], [112, ...spring, 1, 0], [165, ...summer, 1, 0], [262, ...late, 1, 0], [turn, ...late, 1, 0], [turn + 20, ...gold, 1, 0], [turn + 34, ...rust, 0.86, 0], [bare, ...rust, 0, 0]];
const EVER = (fresh, summer, winter, spring = calm(fresh, summer)) => [[0, ...winter, 1, 0], [80, ...winter, 1, 0], [108, ...spring, 1, 0], [170, ...summer, 1, 0], [300, ...summer, 1, 0], [345, ...winter, 1, 0]];
const BLOOM = (a, b, from, to, winter = ['#4a6a34', '#6f8c48']) => [[0, ...winter, 1, 0], [from - 6, a, b, 1, 0], [from + 3, a, b, 1, 1], [to - 6, a, b, 1, 1], [to + 4, a, b, 1, 0], [320, a, b, 1, 0]];
// flowers that are only there for a while: they come up, bloom and go
const SHOW = (a, b, from, to) => [[0, a, b, 0, 0], [from - 8, a, b, 0, 0], [from, a, b, 1, 1], [to, a, b, 1, 1], [to + 8, a, b, 0, 0]];

const GREEN = ['#4f8034', '#86ac48'];
export const PALETTES = {
  zelkova: { days: LEAFY(['#86ae42', '#aecb62'], ['#4a7a30', '#7fa646'], ['#547c34', '#8aa446'], ['#b88a2c', '#d6a840'], ['#a85a26', '#cc8434']), bark: '#6e6258' },
  zelkova2: { days: LEAFY(['#92b84a', '#b8d066'], ['#548236', '#88ac4c'], ['#5c8038', '#92a84a'], ['#c0702a', '#dc9a3c'], ['#a2421f', '#c8662c'], 352, 304), bark: '#665a50' },
  camphor: { days: EVER(['#7c9a36', '#b6bc54'], ['#3c6c2a', '#76a040'], ['#3e6830', '#6e9242']), bark: '#5c4e40' },
  oak: { days: LEAFY(['#8cb044', '#b0c860'], ['#42702c', '#719a42'], ['#4c7230', '#829a42'], ['#a87c2c', '#c89c40'], ['#8a5024', '#b27a34'], 356, 306), bark: '#5e5044' },
  ginkgo: { days: LEAFY(['#9cc24a', '#c0d86c'], ['#649234', '#97b84c'], ['#7c9c38', '#acbc4c'], ['#dcb226', '#f4d444'], ['#e4b422', '#f8da4c'], 346, 306), bark: '#7c7060' },
  maple: { days: LEAFY(['#94b846', '#bcd068'], ['#568638', '#8cb050'], ['#5e8638', '#9cac4c'], ['#d06a24', '#ea9a34'], ['#b82a1a', '#e25a26'], 351, 304), bark: '#6a5e52' },
  redmaple: { days: LEAFY(['#a83a2c', '#cc6440'], ['#7c3428', '#a85c38'], ['#86362a', '#b0603a'], ['#c0301e', '#e06028'], ['#a42018', '#d04822'], 348, 300), bark: '#62564c' },
  cherry: { days: [[0, '#8fb44c', '#b4cc68', 0, 0], [76, '#8fb44c', '#b4cc68', 0, 1], [84, '#8fb44c', '#b4cc68', 0.9, 1], [100, '#8fb44c', '#b4cc68', 1, 1], [106, '#9cba50', '#c0d070', 0.55, 1], [107, '#94b84c', '#bcd06c', 0.55, 0], [122, '#7cae40', '#a8c85c', 1, 0], [170, '#4e8034', '#84aa4a', 1, 0], [262, '#5c7e34', '#96a448', 1, 0], [290, '#c0762c', '#d89c3c', 0.95, 0], [312, '#b2442a', '#d87c36', 0.7, 0], [334, '#a03c26', '#c06a30', 0, 0]], c: ['#f0a8c0', '#ffe6ee'], bark: '#5c4a46', flower: 1 },
  cherry2: { days: [[0, '#8fb44c', '#b4cc68', 0, 0], [78, '#8fb44c', '#b4cc68', 0, 1], [88, '#8fb44c', '#b4cc68', 0.96, 1], [108, '#8fb44c', '#b4cc68', 1, 1], [116, '#9cba50', '#c0d070', 0.55, 1], [117, '#94b84c', '#bcd06c', 0.55, 0], [130, '#7cae40', '#a8c85c', 1, 0], [170, '#4e8034', '#84aa4a', 1, 0], [262, '#5c7e34', '#96a448', 1, 0], [290, '#c08a2c', '#d8a83c', 0.95, 0], [312, '#b8542a', '#dc8c36', 0.7, 0], [334, '#a03c26', '#c06a30', 0, 0]], c: ['#e06f98', '#ffc2d4'], bark: '#54433f', flower: 1 },
  dogwood: { days: [[0, '#8fb44c', '#b4cc68', 0, 0], [84, '#8fb44c', '#b4cc68', 0, 1], [92, '#8fb44c', '#b4cc68', 0.9, 1], [120, '#8fb44c', '#b4cc68', 1, 1], [128, '#9cba50', '#c0d070', 0.6, 1], [129, '#94b84c', '#bcd06c', 0.6, 0], [145, '#6c9e3c', '#9cc058', 1, 0], [262, '#6a8438', '#a0a44c', 1, 0], [300, '#b04028', '#d8703a', 1, 0], [335, '#8c3022', '#b85a30', 0, 0]], c: ['#f4ecd8', '#ffffff'], bark: '#6a5e54', flower: 1 },
  pine: { days: EVER(['#4e7c38', '#8cac50'], ['#305a2e', '#5f8c42'], ['#34562f', '#5e8040']), bark: '#6a4c3c' },
  cedar: { days: EVER(['#4a7634', '#7ea04a'], ['#2f582c', '#5a843e'], ['#46582e', '#6f7a40']), bark: '#704c38' },
  willow: { days: LEAFY(['#a4c44c', '#cce07c'], ['#6c9a36', '#a4c45c'], ['#7c9a3a', '#b0be5a'], ['#c0a836', '#dcc85a'], ['#b89a34', '#d8bc50'], 358, 312), bark: '#665a4a' },
  birch: { days: LEAFY(['#98bc4c', '#bcd46c'], ['#5e8e38', '#94b850'], ['#6a9038', '#a0b04c'], ['#d4a42a', '#f0cc48'], ['#cc9a28', '#e8c040'], 344, 298), bark: '#b4aea2' },
  bamboo: { days: EVER(['#8cac44', '#b8cc64'], ['#5c8c38', '#94b850'], ['#6c8c3c', '#a0b058']), bark: '#7f9a4c' },
  box: { days: EVER(['#7a9f3e', '#a8c258'], ['#42702e', '#76a044'], ['#4a6c32', '#729046']), bark: '#5a4e40' },
  laurel: { days: EVER(['#6c9638', '#98b84e'], ['#33622a', '#62903e'], ['#3a602e', '#628640']), bark: '#5a4e40' },
  yew: { days: EVER(['#5c8636', '#8aa84a'], ['#2f5a2b', '#58803a'], ['#34562f', '#587a3c']), bark: '#5a4e40' },
  azPink: { days: BLOOM('#447030', '#76a044', 86, 146), c: ['#d8447e', '#f69ac0'], bark: '#5a4e40' },
  azWhite: { days: BLOOM('#487432', '#7ca448', 90, 150), c: ['#e4dcd8', '#ffffff'], bark: '#5a4e40' },
  azRed: { days: BLOOM('#406c2e', '#709a42', 88, 148), c: ['#c02a3a', '#f0606c'], bark: '#5a4e40' },
  azLilac: { days: BLOOM('#447030', '#76a044', 84, 142), c: ['#a45cc0', '#dcaaf0'], bark: '#5a4e40' },
  hyBlue: { days: BLOOM('#4c7a34', '#82aa4a', 148, 212, ['#7a7a44', '#9a9058']), c: ['#5a78cc', '#b8ccf4'], bark: '#5a4e40' },
  hyPink: { days: BLOOM('#4c7a34', '#82aa4a', 152, 214, ['#7a7a44', '#9a9058']), c: ['#c06aa8', '#f4bcdc'], bark: '#5a4e40' },
  roseRed: { days: BLOOM('#3e6a2e', '#6a9240', 118, 316, ['#5c6a38', '#80844c']), c: ['#a81a2c', '#e8485a'], bark: '#5a4e40' },
  roseCream: { days: BLOOM('#426e30', '#709844', 120, 318, ['#5c6a38', '#80844c']), c: ['#ecc890', '#fff2d4'], bark: '#5a4e40' },
  rosePink: { days: BLOOM('#426e30', '#709844', 116, 314, ['#5c6a38', '#80844c']), c: ['#dc7090', '#fcc4d2'], bark: '#5a4e40' },
  fern: { days: [[0, '#7c7a3c', '#a09850', 1, 0], [88, '#7ca43c', '#a8c65a', 1, 0], [160, '#4c8034', '#82ac4a', 1, 0], [290, '#5c8038', '#8ca448', 1, 0], [330, '#8c7a3a', '#a89450', 1, 0]], bark: '#5a4e40' },
  grass: { days: [[0, '#a0935a', '#c4b67c', 1, 0], [70, '#94945a', '#b8b478', 1, 0], [95, '#6e9a3a', '#a2be5a', 1, 0], [160, '#5a8a34', '#94b44e', 1, 0], [270, '#6c8c38', '#a2ac52', 1, 0], [330, '#a08e50', '#c0ac6c', 1, 0]], bark: '#5a4e40' },
  plume: { days: [[0, '#b09a60', '#d0bc84', 1, 1], [62, '#a89560', '#c8b680', 1, 1], [80, '#7ca044', '#a8c060', 0.5, 0], [150, '#6c9a3c', '#a0bc5c', 1, 0], [240, '#789a40', '#acb860', 1, 0], [262, '#8c9a48', '#b8b468', 1, 1], [325, '#b09a5c', '#d0b87c', 1, 1]], c: ['#d8c8a4', '#f8f0dc'], bark: '#5a4e40' },
  reed: { days: [[0, '#b4a068', '#d4c48c', 1, 1], [80, '#8ca04c', '#b4bc6c', 1, 0], [120, '#6c9a3c', '#a0c058', 1, 0], [250, '#7c9840', '#acb45c', 1, 1], [330, '#b09c60', '#d0bc80', 1, 1]], c: ['#6a4a2c', '#8c6640'], bark: '#5a4e40' },
  iris: { days: [[0, '#8c8c4c', '#a8a464', 0.6, 0], [95, '#6c9a3c', '#98b856', 1, 0], [118, '#5c8c38', '#8cb04e', 1, 1], [176, '#5c8c38', '#8cb04e', 1, 1], [186, '#5c8838', '#8cac4e', 1, 0], [320, '#7c8c44', '#a4a45c', 0.8, 0]], c: ['#5a3ca8', '#a48cec'], bark: '#5a4e40' },
  daisyWhite: { days: SHOW('#5a8c38', '#8cb450', 84, 178), c: ['#f4f2ea', '#ffffff'], bark: '#5a4e40' },
  daisyGold: { days: SHOW('#5a8c38', '#8cb450', 176, 300), c: ['#e8a420', '#ffd24a'], bark: '#5a4e40' },
  tulipRed: { days: SHOW('#5c9040', '#8cb858', 82, 128), c: ['#c02030', '#f05a50'], bark: '#5a4e40' },
  tulipGold: { days: SHOW('#5c9040', '#8cb858', 80, 126), c: ['#e8a418', '#ffde58'], bark: '#5a4e40' },
  tulipPink: { days: SHOW('#5c9040', '#8cb858', 84, 130), c: ['#dc6c94', '#ffc4d4'], bark: '#5a4e40' },
  tulipWhite: { days: SHOW('#5c9040', '#8cb858', 84, 132), c: ['#e8e4dc', '#ffffff'], bark: '#5a4e40' },
  lavender: { days: [[0, '#7c8c60', '#a0a880', 1, 0], [140, '#7c9860', '#a4b880', 1, 0], [152, '#7c9860', '#a4b880', 1, 1], [222, '#7c9860', '#a4b880', 1, 1], [236, '#7c9460', '#a0ac7c', 1, 0]], c: ['#6a4cb0', '#b8a0ec'], bark: '#5a4e40' },
  cosmosPink: { days: SHOW('#5e8c3c', '#90b054', 240, 322), c: ['#d8689c', '#fcc8dc'], bark: '#5a4e40' },
  cosmosWhite: { days: SHOW('#5e8c3c', '#90b054', 242, 320), c: ['#e8dce4', '#ffffff'], bark: '#5a4e40' },
  cannaRed: { days: SHOW('#3c7432', '#74a044', 134, 292), c: ['#d03818', '#ff8c38'], bark: '#5a4e40' },
  pansy: { days: [[0, '#4c7c34', '#7ca048', 1, 1], [84, '#4c7c34', '#7ca048', 1, 1], [92, '#4c7c34', '#7ca048', 0, 1], [312, '#4c7c34', '#7ca048', 0, 1], [324, '#4c7c34', '#7ca048', 1, 1]], c: ['#7a48b0', '#d8b0f0'], bark: '#5a4e40' },
  pad: { days: [[0, '#6c6a3c', '#8c8450', 0, 0], [100, '#7c8c3c', '#a0a454', 0, 0], [116, '#6c9440', '#98b45a', 1, 0], [280, '#5c8838', '#8ca850', 1, 0], [318, '#8c8040', '#a89850', 0, 0]], bark: '#5a4e40' },
  lotus: { days: SHOW('#7ca04c', '#a0c068', 160, 262), c: ['#e890b0', '#ffe4ec'], bark: '#5a4e40' },
  ivy: { days: EVER(['#7ca040', '#a8c45c'], ['#3e6c2e', '#6e983e'], ['#4c5c30', '#7a6c40']), c: ['#6a5a44', '#8c7a60'], bark: '#5a4e40' },
  wisteria: { days: [[0, '#9cb04c', '#bcc868', 0, 0], [82, '#a0bc4c', '#c4d46c', 0, 0], [92, '#a0bc4c', '#c4d46c', 0.7, 1], [138, '#7cac40', '#acca5c', 1, 1], [146, '#6c9c3c', '#9cbc54', 1, 0], [290, '#6c8c38', '#9ca44c', 1, 0], [318, '#c8a030', '#dcbc4c', 0.8, 0], [340, '#b88a2c', '#d0a840', 0, 0]], c: ['#8c74cc', '#d4c4f8'], bark: '#6a5a4a', hang: 1 },
  moss: { days: EVER(['#6c943a', '#9cba50'], ['#5a8a34', '#8cb048'], ['#6c7c3a', '#949c50']), bark: '#5a4e40' },
  // fallen leaves: from late autumn to the end of winter
  litterGold: { days: [[0, '#a87a34', '#c89c4c', 1, 0], [62, '#8c6a3c', '#a88850', 0.5, 0], [84, '#8c6a3c', '#a88850', 0, 0], [306, '#d0a030', '#e8c448', 0, 0], [322, '#d8a82c', '#f0cc48', 1, 0], [348, '#c08c30', '#dcb048', 1, 0]], bark: '#5a4e40' },
  litterRed: { days: [[0, '#8c4a2c', '#ac6c3c', 1, 0], [62, '#7c5238', '#94704c', 0.5, 0], [84, '#7c5238', '#94704c', 0, 0], [306, '#b84a28', '#d87c38', 0, 0], [324, '#b83c24', '#e07434', 1, 0], [350, '#a04c2a', '#c47838', 1, 0]], bark: '#5a4e40' },
  petals: { days: [[0, '#f2b8cc', '#ffe4ec', 0, 0], [90, '#f2b8cc', '#ffe4ec', 0.7, 0], [106, '#f2b8cc', '#ffe4ec', 1, 0], [116, '#e4b0c0', '#f4d4dc', 0, 0]], bark: '#5a4e40' },
};
export const PAL = {};
Object.keys(PALETTES).forEach((n, i) => { PAL[n] = i; });
export const NPAL = Object.keys(PALETTES).length;

const lerpC = (a, b, t) => { const x = hex(a), y = hex(b); return [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]; };
// how a palette looks on day y of the year
export function look(P, y) {
  const D = P.days, n = D.length; let i = n - 1;
  for (let k = 0; k < n; k++) if (D[k][0] <= y) i = k;
  if (D[0][0] > y) i = n - 1;
  const a = D[i], b = D[(i + 1) % n], span = ((b[0] - a[0] + 365) % 365) || 365, t = ((y - a[0] + 365) % 365) / span;
  return { a: lerpC(a[1], b[1], t), b: lerpC(a[2], b[2], t), full: a[3] + (b[3] - a[3]) * t, bloom: a[4] + (b[4] - a[4]) * t };
}
// The palettes of a day as rows of four texels: leaf a + fullness, leaf b + flowers, flower a + "wears its
// flowers instead of leaves", flower b, and the bark
export function paletteData(y, out = new Float32Array(NPAL * 8 * 4)) {
  let k = 0;
  for (const n in PALETTES) {
    const P = PALETTES[n], q = look(P, y), c = P.c ? P.c.map(hex) : [q.a, q.b], b = hex(P.bark), o = k * 32;
    const fl = P.flower && q.bloom > 0.5 ? 1 : 0;
    out.set([...q.a, q.full, ...q.b, q.bloom, ...c[0], fl, ...c[1], P.hang ? 1 : 0, ...b, 0], o);
    k++;
  }
  return out;
}
export const SEASONS = { spring: 96, summer: 201, autumn: 322, winter: 20 };
export const seasonOf = (y) => (y >= 60 && y < 152 ? 'spring' : y >= 152 && y < 268 ? 'summer' : y >= 268 && y < 345 ? 'autumn' : 'winter');
// how much snow may lie, how dry the lawns are, how many leaves drift in the wind
const ramp = (y, a, b) => Math.max(0, Math.min(1, (y - a) / (b - a)));
export function groundOf(y) {
  const dry = Math.max(1 - ramp(y, 62, 96), ramp(y, 306, 350));
  const fall = Math.min(ramp(y, 303, 320), 1 - ramp(y, 350, 362));
  return { dry, fall, fresh: Math.min(ramp(y, 80, 100), 1 - ramp(y, 140, 175)), litter: y > 200 ? ramp(y, 308, 330) : 1 - ramp(y, 45, 84) };
}
