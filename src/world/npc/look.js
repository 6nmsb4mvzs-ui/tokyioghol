// What the people look like: an outfit is put together from one style's coherent choices (its
// garments, how they combine, its colour palette and patterns), never piece by piece at random,
// and the person under it gets a presentation, an age, a build, a skin tone and a hairstyle
// that suit the style. Styles: Japanese streetwear, alternative, vintage, Y2K, skate, oversized,
// dark, contemporary casual and conventional everyday (business suits, office wear, school
// uniforms, older people, workers, sporty). Which styles walk a street depends on its district
// and the hour (district weights below; the population system passes them in).
import { NB, BI, HAT_HAIR_OK, bagTier } from './body.js';
import { gaitOf } from './pose.js';

const hx = (s) => parseInt(s.slice(1), 16);
function pick(r, list) {
  let tot = 0;
  for (const [, w] of list) tot += w;
  let x = r() * tot;
  for (const [v, w] of list) { x -= w; if (x <= 0) return v; }
  return list[list.length - 1][0];
}
const one = (r, arr) => arr[Math.floor(r() * arr.length)];
// a colour with a slight random variation (no two navy jackets quite alike)
function vary(r, h, k = 0.06) {
  const v = hx(h);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c * (1 + (r() * 2 - 1) * k))));
  return (f((v >> 16) & 255) << 16) | (f((v >> 8) & 255) << 8) | f(v & 255);
}

// ---------------------------------------------------------------- palettes
const P = {
  black: '#18181a', ink: '#222226', charcoal: '#3a3a3f', grey: '#7b7d83', ash: '#a9abae', lightgrey: '#c6c7c8', white: '#e9e7e2', offwhite: '#ddd5c6',
  cream: '#e1d4b8', beige: '#c6ad88', sand: '#b39d78', camel: '#a27548', brown: '#6a4a33', chocolate: '#4a3226', olive: '#5b5e38', khaki: '#8a8259',
  sage: '#8c9a7e', forest: '#2f4a36', navy: '#1e2943', denim: '#3b5476', lightdenim: '#7891b0', blackdenim: '#2a2c33', dustyblue: '#6b839c',
  sky: '#9cc4e6', babyblue: '#a9cfee', lilac: '#b49bd6', babypink: '#f0b7c9', hotpink: '#df4a7d', red: '#a62b2b', burgundy: '#682530', rust: '#a4532f',
  mustard: '#c4972f', orange: '#e2823a', yellow: '#ead04c', lime: '#b5d84e', mint: '#a7dcc3', aqua: '#55c2bb', teal: '#2f6f6e', purple: '#4a2f63',
  silver: '#c6c9cf', blood: '#5c1620', plum: '#5a2b49', cobalt: '#2c4ea0', bottle: '#24452f', tan: '#b88a5a', gum: '#b07a45', stone: '#9c968a',
};
const C = (...names) => names.map((n) => P[n] || n);
const NEUTRAL = C('black', 'charcoal', 'grey', 'white', 'offwhite', 'navy', 'beige');
const SKIN = [['#f2d6bd', 3], ['#eac6a5', 4], ['#e0b792', 4], ['#d4a67f', 3], ['#c8976f', 2], ['#b78256', 0.8], ['#9a6a44', 0.5], ['#7a5034', 0.35], ['#5c3a26', 0.25], ['#f5e0cf', 0.6]];
const HAIR_NAT = [['#151210', 6], ['#211812', 4], ['#33241a', 2.5], ['#4a3424', 1.2], ['#6a4a30', 0.5]];
const HAIR_DYE = [['#8a6238', 3], ['#b48a52', 2], ['#d9c38f', 1.2], ['#e4dfd2', 0.8], ['#b9b3ad', 1], ['#7a3028', 0.8], ['#d58aa8', 0.7], ['#3c58a8', 0.5], ['#5c4690', 0.5], ['#3e7a56', 0.3], ['#c8c8cc', 0.6], ['#d27a3c', 0.4], ['#1d2a4a', 0.5]];
const HAIR_OLD = [['#8f8d8a', 3], ['#b4b2ae', 3], ['#d6d4d0', 2], ['#2a2420', 1.5], ['#5a4a3e', 1]];
const TIGHTS = C('black', 'ink', 'charcoal', 'navy');

// ---------------------------------------------------------------- styles
// garments: [name, weight] per slot and presentation; pal: colour pools per slot; pat: patterns
// for the tops / bottoms ([code, weight]; 0 plain). Pattern codes (render.js): 1 stripes,
// 2 pinstripe, 3 gingham, 4 tartan, 5 dots, 6 camo, 7 chest print, 8 denim, 9 knit, 10 colour
// block, 11 side stripes, 12 tie-dye, 13 fabric grain.
const S = {
  street: {
    age: [['teen', 1.5], ['young', 5], ['adult', 1.5]], pres: [['m', 5], ['f', 3.5], ['n', 1.5]],
    top: [['teebig', 3.5], ['hoodiebig', 2.5], ['hoodie', 1.2], ['bomber', 1.2], ['jacket', 0.8], ['tracktop', 0.7], ['puffer', 0.6], ['tee', 1]],
    bottomM: [['wide', 3], ['cargo', 3], ['straight', 1], ['track', 0.8], ['shortswide', 0.8]], bottomF: [['wide', 2.5], ['cargo', 2], ['skirtlong', 1], ['skirtmini', 0.7], ['track', 0.6]],
    shoes: [['chunky', 3], ['hightop', 2], ['sneaker', 2]],
    hat: [[null, 3], ['cap', 1.2], ['capback', 0.5], ['beanie', 1.1], ['bucket', 1.2]],
    bag: [[null, 2], ['sling', 3], ['backpack', 1.2], ['tote', 0.5]],
    acc: [[null, 4], ['chain', 1], ['headphones', 1], ['shades', 0.4], ['mask', 0.9]],
    hairM: [['twoblock', 3], ['crop', 1.5], ['perm', 1.5], ['wolf', 1], ['buzz', 1]], hairF: [['bob', 2], ['long', 2], ['wolf', 1], ['pony', 1], ['bun', 1.2]],
    dye: 0.28,
    pal: { top: C('black', 'white', 'grey', 'charcoal', 'olive', 'beige', 'khaki', 'navy', 'offwhite', 'forest', 'brown', 'orange', 'cobalt'), bottom: C('black', 'charcoal', 'olive', 'khaki', 'beige', 'grey', 'blackdenim', 'denim'), shoes: C('white', 'black', 'offwhite', 'grey', 'cream'), sole: C('white', 'offwhite', 'black', 'gum') },
    patTop: [[0, 5], [7, 3], [6, 0.4], [1, 0.4], [12, 0.15]], patBottom: [[0, 4], [6, 0.4]],
  },
  alt: {
    age: [['teen', 1], ['young', 5], ['adult', 2]], pres: [['m', 3.5], ['f', 4.5], ['n', 2]],
    top: [['tee', 2], ['teebig', 1.5], ['shirt', 1.2], ['knit', 1], ['cardigan', 1], ['jacket', 1.2], ['tank', 0.5], ['hoodie', 0.8]],
    bottomM: [['slim', 2], ['wide', 1.5], ['straight', 1.5], ['cargo', 1], ['cropped', 1]], bottomF: [['skirtpleat', 2], ['skirtmini', 1.5], ['slim', 1.5], ['wide', 1], ['skirtlong', 1]],
    shoes: [['boot', 3], ['chunky', 2], ['hightop', 1.5], ['loafer', 1]],
    hat: [[null, 4], ['beanie', 1.2], ['beret', 1], ['bucket', 0.6]],
    bag: [[null, 2], ['tote', 2.5], ['sling', 1], ['messenger', 1], ['backpack', 0.6]],
    acc: [[null, 3], ['chain', 1.4], ['glasses', 1], ['headphones', 0.8], ['mask', 0.7]],
    hairM: [['wolf', 3], ['perm', 2], ['sidepart', 1], ['bob', 0.8], ['buzz', 0.6]], hairF: [['wolf', 2], ['hime', 2], ['bob', 2.5], ['twin', 1], ['long', 1]],
    dye: 0.55,
    pal: { top: C('black', 'red', 'white', 'purple', 'burgundy', 'charcoal', 'mustard', 'teal', 'lime', 'hotpink', 'navy'), bottom: C('black', 'ink', 'burgundy', 'charcoal', 'blackdenim', 'red', 'olive'), shoes: C('black', 'ink', 'burgundy', 'white'), sole: C('black', 'white') },
    patTop: [[0, 4], [1, 2], [4, 1.5], [7, 1.5], [5, 0.6], [12, 0.4]], patBottom: [[0, 4], [4, 2.2]],
  },
  vintage: {
    age: [['young', 4], ['adult', 3], ['older', 0.5]], pres: [['m', 4], ['f', 4.5], ['n', 1]],
    top: [['shirt', 2.5], ['shirts', 1.5], ['knit', 2], ['cardigan', 2], ['jacket', 1.5], ['coat', 0.8], ['sweat', 1], ['blazer', 0.6]],
    bottomM: [['straight', 3], ['wide', 2], ['slacks', 1], ['cropped', 1.5]], bottomF: [['skirtlong', 2.5], ['skirtmidi', 2], ['wide', 1.5], ['straight', 1.5], ['skirtpleat', 0.6]],
    shoes: [['loafer', 2.5], ['boot', 2], ['sneaker', 1.5]],
    hat: [[null, 4], ['beret', 1.2], ['bucket', 0.8], ['cap', 0.5]],
    bag: [[null, 1.5], ['tote', 2.5], ['messenger', 1.5], ['handbag', 1]],
    acc: [[null, 3], ['glasses', 2], ['scarf', 0.8]],
    hairM: [['perm', 2.5], ['sidepart', 2], ['wolf', 1.5], ['crop', 1]], hairF: [['bob', 2.5], ['long', 2], ['bun', 1.5], ['hime', 0.6], ['pony', 1]],
    dye: 0.15,
    pal: { top: C('mustard', 'rust', 'forest', 'burgundy', 'cream', 'brown', 'dustyblue', 'olive', 'camel', 'offwhite', 'sage', 'chocolate'), bottom: C('brown', 'beige', 'denim', 'lightdenim', 'olive', 'chocolate', 'camel', 'khaki', 'cream'), shoes: C('brown', 'chocolate', 'black', 'tan', 'cream'), sole: C('brown', 'black', 'gum') },
    patTop: [[0, 4], [3, 1.5], [4, 1], [1, 1], [9, 1.2], [5, 0.6], [2, 0.4]], patBottom: [[0, 4], [4, 0.6], [8, 1]],
  },
  y2k: {
    age: [['teen', 3], ['young', 5]], pres: [['m', 2.5], ['f', 6], ['n', 1.5]],
    top: [['tee', 2.5], ['tank', 1.5], ['tracktop', 2], ['puffer', 1], ['bomber', 1], ['hoodie', 1], ['cardigan', 0.8]],
    bottomM: [['wide', 3], ['track', 2], ['cargo', 2], ['shortswide', 1]], bottomF: [['skirtmini', 3], ['wide', 2], ['cargo', 1.5], ['track', 1.2], ['skirtpleat', 1]],
    shoes: [['chunky', 4], ['sneaker', 1.5], ['boot', 1]],
    hat: [[null, 3], ['bucket', 1.2], ['cap', 1], ['beanie', 0.6]],
    bag: [[null, 1.5], ['sling', 2], ['handbag', 2], ['backpack', 1]],
    acc: [[null, 3], ['shades', 1.5], ['headphones', 1], ['chain', 0.8]],
    hairM: [['twoblock', 2], ['perm', 1.5], ['wolf', 1.5], ['crop', 1]], hairF: [['twin', 2], ['pony', 2], ['bun', 2], ['long', 1.5], ['bob', 1]],
    dye: 0.5,
    pal: { top: C('babypink', 'babyblue', 'lilac', 'lime', 'white', 'silver', 'hotpink', 'yellow', 'aqua', 'orange', 'black'), bottom: C('lightdenim', 'denim', 'white', 'black', 'babypink', 'lilac', 'silver', 'grey'), shoes: C('white', 'silver', 'babypink', 'black', 'lilac'), sole: C('white', 'offwhite') },
    patTop: [[0, 3], [10, 1.5], [11, 1.2], [7, 1.5], [12, 0.8], [5, 0.5], [1, 0.6]], patBottom: [[0, 3], [11, 1.5], [8, 1]],
  },
  skate: {
    age: [['teen', 3], ['young', 4], ['adult', 1]], pres: [['m', 6], ['f', 2.5], ['n', 1.5]],
    top: [['teebig', 3], ['tee', 2], ['hoodie', 2.5], ['shirts', 1.5], ['sweat', 1], ['longtee', 1]],
    bottomM: [['wide', 3], ['cargo', 2], ['shortswide', 2.5], ['straight', 1]], bottomF: [['wide', 3], ['cargo', 2], ['shortswide', 1.5], ['straight', 1]],
    shoes: [['sneaker', 3], ['hightop', 3], ['chunky', 0.6]],
    hat: [[null, 2.5], ['beanie', 2], ['cap', 1.5], ['capback', 1], ['bucket', 0.8]],
    bag: [[null, 3], ['backpack', 2], ['sling', 1]],
    acc: [[null, 4], ['headphones', 1], ['chain', 0.5]],
    hairM: [['wolf', 2], ['crop', 2], ['buzz', 1], ['perm', 1.5], ['twoblock', 1]], hairF: [['bob', 2], ['pony', 2], ['long', 1], ['wolf', 1]],
    dye: 0.3,
    pal: { top: C('white', 'black', 'grey', 'navy', 'red', 'forest', 'mustard', 'cobalt', 'brown', 'orange', 'khaki'), bottom: C('khaki', 'beige', 'black', 'denim', 'lightdenim', 'olive', 'brown', 'charcoal'), shoes: C('black', 'white', 'navy', 'red', 'brown'), sole: C('white', 'gum', 'offwhite') },
    patTop: [[0, 4], [7, 3], [3, 1], [1, 1], [12, 0.3]], patBottom: [[0, 4], [8, 1.5]],
    skate: 0.55,
  },
  oversized: {
    age: [['young', 5], ['adult', 3]], pres: [['m', 4], ['f', 4], ['n', 2]],
    top: [['teebig', 3], ['hoodiebig', 3], ['coat', 1.5], ['shirts', 1.5], ['puffer', 1], ['knit', 1]],
    bottomM: [['wide', 4], ['cargo', 2], ['cropped', 1.5]], bottomF: [['wide', 4], ['skirtlong', 2], ['cargo', 1.5]],
    shoes: [['chunky', 3], ['sneaker', 2], ['loafer', 1], ['boot', 1]],
    hat: [[null, 4], ['bucket', 1.2], ['beanie', 1]],
    bag: [[null, 1.5], ['tote', 3], ['sling', 1.5], ['backpack', 1]],
    acc: [[null, 4], ['glasses', 1], ['mask', 0.8]],
    hairM: [['perm', 2], ['twoblock', 2], ['crop', 1.5], ['wolf', 1]], hairF: [['bob', 2.5], ['long', 2], ['bun', 1.5]],
    dye: 0.2,
    pal: { top: C('beige', 'sand', 'grey', 'charcoal', 'offwhite', 'olive', 'stone', 'brown', 'black', 'sage', 'cream'), bottom: C('black', 'charcoal', 'beige', 'khaki', 'olive', 'grey', 'brown', 'cream'), shoes: C('white', 'black', 'cream', 'brown'), sole: C('white', 'black', 'gum') },
    patTop: [[0, 6], [13, 2], [7, 0.8]], patBottom: [[0, 4], [13, 1]],
  },
  dark: {
    age: [['young', 4], ['adult', 3]], pres: [['m', 4], ['f', 4], ['n', 2]],
    top: [['longtee', 2], ['coat', 2], ['hoodie', 1.5], ['shirt', 1.2], ['jacket', 1.5], ['knit', 1], ['bomber', 1]],
    bottomM: [['wide', 2.5], ['slim', 2], ['cargo', 1.5], ['straight', 1]], bottomF: [['skirtlong', 2.5], ['skirtmidi', 1.5], ['wide', 2], ['slim', 1.5]],
    shoes: [['boot', 4], ['chunky', 2], ['loafer', 1]],
    hat: [[null, 4], ['bucket', 1], ['beanie', 1]],
    bag: [[null, 2], ['sling', 2], ['tote', 1.5], ['backpack', 1]],
    acc: [[null, 2.5], ['mask', 1.8], ['chain', 1.5], ['shades', 0.8]],
    hairM: [['wolf', 2], ['sidepart', 2], ['perm', 1], ['crop', 1]], hairF: [['hime', 2], ['long', 2.5], ['bob', 2], ['wolf', 1]],
    dye: 0.35,
    pal: { top: C('black', 'black', 'ink', 'charcoal', 'blood', 'plum', 'black'), bottom: C('black', 'ink', 'charcoal', 'black'), shoes: C('black', 'ink'), sole: C('black', 'ink') },
    patTop: [[0, 8], [7, 0.6], [4, 0.4]], patBottom: [[0, 6], [4, 0.4]],
    darkHair: true,
  },
  casual: {
    age: [['teen', 0.8], ['young', 4], ['adult', 4], ['older', 1]], pres: [['m', 5], ['f', 5], ['n', 0.6]],
    top: [['tee', 3], ['shirt', 2], ['shirts', 1.2], ['longtee', 1.5], ['knit', 1.5], ['jacket', 1.5], ['cardigan', 1], ['sweat', 1.2], ['hoodie', 1], ['coat', 0.6]],
    bottomM: [['straight', 3], ['slim', 2], ['wide', 1.5], ['cropped', 1], ['shorts', 0.8], ['cargo', 0.6]], bottomF: [['straight', 2], ['wide', 2], ['skirtmidi', 2], ['skirtlong', 1.5], ['slim', 1.5], ['cropped', 1]],
    shoes: [['sneaker', 4], ['loafer', 1.5], ['chunky', 1], ['boot', 0.6]],
    hat: [[null, 7], ['cap', 1], ['bucket', 0.5]],
    bag: [[null, 1.5], ['tote', 2], ['backpack', 1.5], ['sling', 1], ['handbag', 1], ['shopper', 0.6]],
    acc: [[null, 5], ['glasses', 1.2], ['mask', 1], ['headphones', 0.4]],
    hairM: [['crop', 3], ['sidepart', 2], ['twoblock', 2], ['perm', 1]], hairF: [['bob', 2.5], ['long', 3], ['pony', 1.5], ['bun', 1.2]],
    dye: 0.2,
    pal: { top: C('white', 'offwhite', 'navy', 'grey', 'beige', 'sky', 'sage', 'black', 'cream', 'dustyblue', 'babypink', 'mustard', 'olive'), bottom: C('denim', 'lightdenim', 'beige', 'navy', 'black', 'khaki', 'grey', 'cream', 'olive'), shoes: C('white', 'offwhite', 'black', 'navy', 'grey', 'beige'), sole: C('white', 'offwhite') },
    patTop: [[0, 6], [1, 1.5], [3, 0.8], [7, 0.8], [13, 1]], patBottom: [[0, 5], [8, 1.5]],
  },
  // conventional everyday wear has its sub-kinds
  business: {
    age: [['young', 3], ['adult', 5], ['older', 1]], pres: [['m', 6], ['f', 4]],
    top: [['blazer', 6], ['shirt', 1.5], ['coat', 1]],
    bottomM: [['slacks', 1]], bottomF: [['slacks', 2], ['skirtmidi', 2.5], ['skirtpleat', 0.4]],
    shoes: [['loafer', 6], ['sneaker', 0.4]],
    hat: [[null, 1]],
    bag: [['messenger', 2], ['handbag', 2], ['backpack', 1.8], [null, 0.6]],
    acc: [[null, 4], ['glasses', 1.5], ['mask', 1]],
    hairM: [['sidepart', 3], ['crop', 3], ['twoblock', 1], ['recede', 0.6]], hairF: [['bob', 2.5], ['long', 1.5], ['bun', 2], ['pony', 1.2]],
    dye: 0.04,
    pal: { top: C('navy', 'charcoal', 'black', 'ink', 'grey'), bottom: C('same'), shoes: C('black', 'brown', 'ink'), sole: C('black', 'brown'), inner: C('white', 'white', 'sky', 'offwhite') },
    patTop: [[0, 6], [2, 1]], patBottom: [[0, 1]],
  },
  student: {
    age: [['teen', 1]], pres: [['m', 5], ['f', 5]],
    top: [['blazer', 4], ['cardigan', 1], ['shirt', 1], ['knit', 0.6]],
    bottomM: [['slacks', 1]], bottomF: [['skirtpleat', 5], ['slacks', 0.4]],
    shoes: [['loafer', 4], ['sneaker', 1.5]],
    hat: [[null, 1]],
    bag: [['backpack', 3], ['messenger', 1], ['tote', 0.6]],
    acc: [[null, 6], ['headphones', 0.8], ['mask', 0.6]],
    hairM: [['crop', 3], ['twoblock', 2], ['sidepart', 1]], hairF: [['long', 2], ['pony', 2], ['bob', 2], ['twin', 0.5]],
    dye: 0,
    pal: { top: C('navy', 'navy', 'black', 'charcoal', 'brown'), bottom: C('grey', 'navy', 'charcoal'), shoes: C('brown', 'black'), sole: C('black'), inner: C('white') },
    patTop: [[0, 1]], patBottom: [[4, 3], [0, 1]],
    uniform: true,
  },
  older: {
    age: [['older', 1]], pres: [['m', 5], ['f', 5]],
    top: [['cardigan', 3], ['shirt', 2], ['jacket', 1.5], ['knit', 1.5], ['coat', 1], ['blazer', 0.8]],
    bottomM: [['slacks', 3], ['straight', 1.5]], bottomF: [['slacks', 2], ['skirtmidi', 2], ['skirtlong', 1.5], ['straight', 1]],
    shoes: [['loafer', 3], ['sneaker', 2]],
    hat: [[null, 3], ['bucket', 1], ['beret', 1], ['cap', 0.6]],
    bag: [[null, 1.5], ['shopper', 2], ['handbag', 2], ['tote', 1]],
    acc: [[null, 3], ['glasses', 3], ['mask', 1.2], ['scarf', 0.5]],
    hairM: [['recede', 3], ['crop', 2], ['sidepart', 1.5], ['buzz', 0.6]], hairF: [['perm', 3], ['bob', 2], ['bun', 2]],
    dye: 0,
    pal: { top: C('beige', 'brown', 'grey', 'navy', 'camel', 'stone', 'sage', 'burgundy', 'cream', 'dustyblue'), bottom: C('grey', 'brown', 'beige', 'navy', 'charcoal', 'khaki'), shoes: C('black', 'brown', 'grey', 'white'), sole: C('black', 'brown', 'white') },
    patTop: [[0, 5], [9, 1.5], [3, 0.8], [2, 0.5]], patBottom: [[0, 1]],
  },
  worker: {
    age: [['young', 3], ['adult', 5], ['older', 1.5]], pres: [['m', 8], ['f', 1]],
    top: [['jacket', 3], ['longtee', 2], ['tee', 1], ['bomber', 1]],
    bottomM: [['wide', 3], ['cargo', 3], ['straight', 1]], bottomF: [['cargo', 3], ['straight', 1]],
    shoes: [['boot', 4], ['sneaker', 1]],
    hat: [['helmet', 3], ['cap', 2], [null, 2], ['beanie', 0.6]],
    bag: [[null, 4], ['sling', 0.5]],
    acc: [[null, 5], ['mask', 0.6]],
    hairM: [['crop', 3], ['buzz', 2], ['recede', 1]], hairF: [['pony', 2], ['bun', 1]],
    dye: 0.08,
    pal: { top: C('navy', 'khaki', 'grey', 'olive', 'cobalt', 'sand'), bottom: C('navy', 'khaki', 'grey', 'olive', 'sand', 'charcoal'), shoes: C('black', 'brown', 'grey'), sole: C('black'), hat: C('white', 'yellow', 'white', 'navy') },
    patTop: [[0, 1]], patBottom: [[0, 1]],
  },
  sporty: {
    age: [['teen', 1], ['young', 3], ['adult', 3], ['older', 1]], pres: [['m', 5], ['f', 5]],
    top: [['tracktop', 3], ['tee', 2.5], ['hoodie', 1.5], ['puffer', 0.5], ['tank', 0.6]],
    bottomM: [['track', 4], ['shorts', 2], ['slim', 0.6]], bottomF: [['track', 3], ['shorts', 2], ['slim', 1.5]],
    shoes: [['sneaker', 4], ['chunky', 1]],
    hat: [[null, 3], ['cap', 2]],
    bag: [[null, 3], ['backpack', 1], ['sling', 1]],
    acc: [[null, 4], ['headphones', 1.5]],
    hairM: [['crop', 3], ['buzz', 2], ['twoblock', 1]], hairF: [['pony', 4], ['bun', 2], ['bob', 1]],
    dye: 0.1,
    pal: { top: C('black', 'navy', 'grey', 'white', 'red', 'cobalt', 'forest', 'teal'), bottom: C('black', 'navy', 'grey', 'charcoal'), shoes: C('white', 'black', 'grey', 'cobalt'), sole: C('white', 'black') },
    patTop: [[0, 3], [11, 2], [10, 1]], patBottom: [[11, 2], [0, 2]],
  },
};
export const STYLES = Object.keys(S);

// Who is about, by district: style weights (the conventional sub-kinds included)
const DIST = {
  neon: { street: 2, casual: 2.5, business: 1.6, y2k: 1.1, alt: 0.6, oversized: 1.3, dark: 0.6, vintage: 0.6, skate: 0.4, student: 0.5, older: 0.4, sporty: 0.3 },
  entertainment: { street: 1.6, casual: 2, business: 1.4, dark: 1.1, alt: 1, y2k: 0.9, oversized: 1, vintage: 0.5, skate: 0.3, older: 0.2, student: 0.2 },
  towers: { business: 6, casual: 2, oversized: 0.6, street: 0.5, older: 0.3, sporty: 0.3, student: 0.2 },
  office: { business: 6, casual: 2, oversized: 0.5, street: 0.4, older: 0.5, sporty: 0.3, worker: 0.3, student: 0.3 },
  upscale: { casual: 2.2, business: 1.6, oversized: 1.6, vintage: 1, y2k: 0.8, dark: 0.9, older: 0.8, street: 0.6 },
  mixed: { casual: 3, business: 1.2, street: 1, oversized: 1, vintage: 0.6, older: 1, student: 0.7, sporty: 0.6, worker: 0.3 },
  residential: { casual: 3, older: 2.2, student: 1.2, business: 1, sporty: 0.8, street: 0.6, vintage: 0.4 },
  suburb: { casual: 3, older: 2.2, student: 1.2, business: 0.8, sporty: 1, street: 0.4 },
  oldtown: { older: 3, casual: 2.2, vintage: 1, business: 0.6, student: 0.6, street: 0.4 },
  shotengai: { casual: 3, older: 2.5, vintage: 1, student: 0.8, business: 0.6, street: 0.7, y2k: 0.3 },
  alt: { vintage: 3, alt: 2.6, dark: 1.5, skate: 1.5, street: 1.5, oversized: 1, y2k: 1, casual: 1, older: 0.4 },
  harbor: { casual: 3, business: 1.2, street: 1, older: 0.8, sporty: 1, vintage: 0.5, worker: 0.4 },
  seaside: { casual: 3, sporty: 1.5, skate: 1.2, street: 1, older: 1, vintage: 0.5 },
  industrial: { worker: 5, casual: 1, business: 0.6, older: 0.3 },
  port: { worker: 6, casual: 0.8, business: 0.4 },
  park: { casual: 3, older: 1.6, sporty: 1.6, street: 1, skate: 0.6, vintage: 0.6, student: 0.5, oversized: 0.5 },
};
// and by the hour: [from, to, factor]
const HOURS = {
  business: [[6.5, 9.5, 1.6], [12, 13.5, 1.2], [17, 21, 1.5], [22, 5, 0.25]],
  student: [[7, 9, 2.5], [15, 18.5, 2], [20, 6.5, 0.05], [9.5, 14.5, 0.25]],
  older: [[7, 17, 1.4], [19, 6, 0.2]],
  worker: [[7, 18, 1.4], [20, 6, 0.1]],
  sporty: [[5.5, 8.5, 2], [17, 20, 1.3], [22, 5, 0.3]],
  dark: [[19, 4, 1.8]], alt: [[18, 3, 1.5]], y2k: [[16, 23, 1.4]], street: [[15, 2, 1.3]], skate: [[14, 21, 1.4], [22, 9, 0.3]],
};
const inRange = (h, a, b) => (a <= b ? h >= a && h < b : h >= a || h < b);
export function styleWeights(dtype, hour) {
  const base = DIST[dtype] || DIST.mixed, out = [];
  for (const k in base) {
    let w = base[k];
    for (const [a, b, f] of HOURS[k] || []) if (inRange(hour, a, b)) w *= f;
    out.push([k, w]);
  }
  return out;
}

// ---------------------------------------------------------------- one person
const AGE_SC = { teen: [0.9, 0.99], young: [0.93, 1.04], adult: [0.92, 1.03], older: [0.88, 0.98] };
// cat: the catalogue (render.js), r: a random source () => [0, 1); style: forced style or null;
// o: { rain, night, group (a friend's look to stay close to) }
export function makeLook(cat, r, style, o = {}) {
  const st = S[style] || S.casual;
  const id = (name) => (name ? cat.byName[name].id : -1);
  const pres = o.pres || pick(r, st.pres), age = o.age || pick(r, st.age);
  const fem = pres === 'f' || (pres === 'n' && r() < 0.5);
  // garments
  let top = pick(r, st.top);
  let bottom = pick(r, fem ? st.bottomF : st.bottomM);
  if (pres === 'n' && r() < 0.3) bottom = pick(r, st.bottomF);
  if (o.rain > 0.3 && (top === 'tee' || top === 'tank' || top === 'shirts') && r() < 0.6) top = pick(r, [['hoodie', 1], ['jacket', 1], ['coat', 0.6], ['longtee', 1]]);
  if (o.rain > 0.3 && (bottom === 'shorts' || bottom === 'shortswide') && r() < 0.7) bottom = 'straight';
  const shoes = pick(r, st.shoes);
  let hair = pick(r, fem ? st.hairF : st.hairM);
  if (age === 'older' && r() < 0.5) hair = fem ? pick(r, [['perm', 2], ['bob', 1], ['bun', 1]]) : pick(r, [['recede', 2], ['crop', 1], ['buzz', 0.5]]);
  let hat = pick(r, st.hat);
  if (hat && hat !== 'helmet' && !HAT_HAIR_OK[hair]) hat = null;
  if (hat === 'helmet' && !HAT_HAIR_OK[hair]) hair = 'crop';
  let bag = pick(r, st.bag);
  const acc = pick(r, st.acc);
  const acc2 = r() < 0.12 ? pick(r, st.uniform || style === 'business' || style === 'older' ? [['glasses', 1], ['mask', 0.6]] : [['glasses', 1], ['chain', 0.5], ['mask', 0.6]]) : null;
  // colours
  const pal = st.pal;
  const col = (pool, k) => vary(r, one(r, pool), k);
  let topA = col(pal.top);
  // a jacket's inner layer, a shirt under a blazer
  const inner = pal.inner ? col(pal.inner, 0.02) : col(r() < 0.6 ? NEUTRAL : pal.top);
  let botA = pal.bottom[0] === 'same' ? vary(r, '#' + topA.toString(16).padStart(6, '0'), 0.02) : col(pal.bottom);
  // avoid a top and bottom of nearly the same colour (unless meant: a suit, all black, a tracksuit)
  if (pal.bottom[0] !== 'same' && style !== 'dark' && Math.abs(lum(topA) - lum(botA)) < 18 && r() < 0.75) botA = col(pal.bottom);
  if (style === 'sporty' && top === 'tracktop' && bottom === 'track' && r() < 0.6) botA = topA;
  const trim = (base) => (r() < 0.5 ? shade(base, 0.75) : col(NEUTRAL, 0.03));
  // patterns
  let patT = pick(r, st.patTop), patB = pick(r, st.patBottom);
  if (patT === 3 || patT === 4 || patT === 2) { if (!['shirt', 'shirts', 'jacket', 'coat', 'blazer', 'cardigan'].includes(top)) patT = 0; }
  if (patT === 9 && !['knit', 'cardigan', 'sweat'].includes(top)) patT = 13;
  if ((patT === 10 || patT === 11) && !['tracktop', 'tee', 'bomber', 'hoodie'].includes(top)) patT = 0;
  if (patT === 7 && !['tee', 'teebig', 'hoodie', 'hoodiebig', 'sweat', 'longtee'].includes(top)) patT = 0;
  if ((top === 'knit' || top === 'cardigan') && patT === 0 && r() < 0.5) patT = 9;
  const denimish = (c) => { const R = (c >> 16) & 255, G = (c >> 8) & 255, B = c & 255; return B > R + 20 && B > G && B < 200; };
  if (['straight', 'slim', 'wide', 'cropped', 'shortswide', 'shorts'].includes(bottom) && denimish(botA) && r() < 0.85) patB = 8;
  if (top === 'jacket' && denimish(topA) && r() < 0.7) patT = 8;
  if (patB === 4 && !bottom.startsWith('skirt') && !['slacks', 'straight', 'wide'].includes(bottom)) patB = 0;
  if (patB === 11 && bottom !== 'track' && !bottom.startsWith('shorts')) patB = 0;
  if (style === 'student') patB = bottom === 'skirtpleat' ? 4 : 0;
  const patC = (p) => (p === 4 || p === 3 ? vary(r, one(r, C('navy', 'red', 'forest', 'black', 'white', 'mustard')), 0.04) : p === 6 ? vary(r, one(r, C('olive', 'brown', 'khaki', 'black')), 0.05) : p === 7 || p === 10 || p === 11 || p === 12 || p === 5 || p === 1 || p === 2 ? vary(r, one(r, C('white', 'black', 'red', 'yellow', 'cobalt', 'offwhite', 'hotpink', 'lime')), 0.04) : 0);
  // the person
  const skin = vary(r, pick(r, SKIN), 0.03);
  const dyed = !st.uniform && age !== 'older' && r() < st.dye;
  let hairC = vary(r, age === 'older' && r() < 0.75 ? pick(r, HAIR_OLD) : dyed ? pick(r, HAIR_DYE) : pick(r, HAIR_NAT), 0.05);
  if (st.darkHair && r() < 0.7) hairC = vary(r, '#141214', 0.04);
  // legs under skirts and shorts: bare or tights
  const tights = bottom.startsWith('skirt') && (style === 'dark' || style === 'alt' || style === 'business' || o.night ? r() < 0.6 : r() < 0.2);
  const legC = tights ? col(TIGHTS, 0.03) : skin;
  const parts = [];
  const add = (name, a, b = a, c = a, pat = 0, ps = 1) => { if (name) parts.push({ id: id(name), a, b, c, pat, ps }); };
  add('body', skin, skin, skin);
  const ps = 0.75 + r() * 0.6;
  add(top, topA, patT ? (patC(patT) || trim(topA)) : trim(topA), inner, patT, patT === 7 ? (r() < 0.5 ? 1 : 2) : ps);
  add(bottom, botA, patB ? (patC(patB) || shade(botA, 0.7)) : trim(botA), legC, patB, ps);
  add(shoes, col(pal.shoes), col(pal.sole, 0.03));
  add(hair, hairC);
  if (hat) add(hat, pal.hat ? col(pal.hat, 0.02) : r() < 0.5 ? col(NEUTRAL) : col(pal.top), r() < 0.6 ? col(NEUTRAL) : col(pal.top));
  // (the straps sized to go over the top)
  if (bag) { const t = bag === 'handbag' || bag === 'shopper' ? 0 : bagTier(top); add(t ? bag + '.' + t : bag, r() < 0.6 ? col(NEUTRAL) : col(pal.top), col(NEUTRAL)); }
  for (const a of [acc, acc2]) {
    if (!a || parts.some((p) => p.id === id(a))) continue;
    if (a === 'glasses' && parts.some((p) => p.id === id('shades'))) continue;
    if (a === 'shades' && parts.some((p) => p.id === id('glasses'))) continue;
    add(a, a === 'mask' ? vary(r, one(r, C('white', 'white', 'white', 'black', 'grey', 'babypink', 'beige')), 0.02) : a === 'chain' ? hx(P.silver) : col(a === 'scarf' ? pal.top : NEUTRAL));
  }
  // in the hand: an umbrella in the rain (instead of a hand-held bag), a board for some skaters
  let umbrella = false, carry = 0;
  if (o.rain > 0.25 && r() < 0.85) {
    umbrella = true;
    add('umbrella', vary(r, one(r, C('#e4e8ea', '#e4e8ea', '#e4e8ea', 'black', 'navy', 'charcoal', 'burgundy', 'forest', 'beige', 'babypink')), 0.03));
    if (bag === 'handbag' || bag === 'shopper') { parts.splice(parts.findIndex((p) => p.id === id(bag)), 1); bag = null; }
  } else if (st.skate && r() < st.skate && bag !== 'handbag' && bag !== 'shopper') {
    add('skate', col(C('black', 'white', 'red', 'cobalt', 'mustard', 'forest', 'brown')), hx('#1a1a1a'));
    carry = 1;
  }
  if (bag === 'handbag' || bag === 'shopper') carry = 1;
  // build
  const [s0, s1] = AGE_SC[age];
  let sc = s0 + (s1 - s0) * (0.35 * r() + 0.65 * (r() + r()) / 2);
  if (fem) sc *= 0.93;
  const heavy = r() < (age === 'older' || age === 'adult' ? 0.22 : 0.1) ? 1 : 0, slim = !heavy && r() < 0.3 ? 1 : 0;
  const Sx = new Float32Array(NB * 3).fill(1);
  const set = (b, x, y, z) => { const i = BI[b] * 3; Sx[i] = x; Sx[i + 1] = y; Sx[i + 2] = z; };
  const legK = 0.97 + r() * 0.06;
  const bw = 1 + heavy * 0.13 - slim * 0.06 + (r() - 0.5) * 0.05;
  const sh = (fem ? 0.92 : 1.04) * bw + (r() - 0.5) * 0.05;
  const hp = (fem ? 1.05 : 0.95) * bw + (r() - 0.5) * 0.04;
  const limb = (fem ? 0.9 : 1.0) * (1 + heavy * 0.1 - slim * 0.05);
  set('root', 1, legK, 1);
  set('hips', hp, 1, hp * (0.98 + heavy * 0.06));
  set('spine', bw * (fem ? 0.95 : 1), 1, bw * (1 + heavy * 0.12));
  set('chest', sh, 1, bw * (fem ? 1.0 : 1.02) * (1 + heavy * 0.08));
  const hs = 0.96 + r() * 0.06 + (age === 'teen' ? 0.02 : 0);
  set('head', hs, hs, hs);
  for (const s of ['L', 'R']) { set('up' + s, limb, 1, limb); set('lo' + s, limb, 1, limb); set('th' + s, limb * (fem ? 1.04 : 1), legK, limb); set('sh' + s, limb, legK, limb); set('hand' + s, fem ? 0.92 : 1, fem ? 0.92 : 1, fem ? 0.92 : 1); }
  const g = Array.from({ length: 7 }, () => r());
  if (age === 'older') { g[3] = 0.7 + g[3] * 0.3; g[1] *= 0.5; }
  const G = gaitOf(g);
  const pace = (age === 'older' ? 0.78 : age === 'teen' ? 1.05 : 1) * (style === 'business' ? 1.1 : 1) * (0.9 + r() * 0.22);
  const sig = [parts[1].id, quant(topA), parts[2].id, quant(botA), id(hair), quant(hairC), hat ? id(hat) : -1, bag ? id(bag) : -1];
  const hard = shoes === 'loafer' || shoes === 'boot';
  return { parts, skin, hair: hairC, sc, S: Sx, legK, G, pace, style, pres: fem ? 'f' : 'm', age, umbrella, carry, sig, hard, voice: (fem ? 200 : 115) * (0.85 + r() * 0.3) * (age === 'older' ? 0.9 : age === 'teen' ? 1.12 : 1), heavy };
}
function lum(c) { return ((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.55 + (c & 255) * 0.15; }
function shade(c, k) { return (Math.round(((c >> 16) & 255) * k) << 16) | (Math.round(((c >> 8) & 255) * k) << 8) | Math.round((c & 255) * k); }
function quant(c) { return (((c >> 16) & 255) >> 5) * 64 + (((c >> 8) & 255) >> 5) * 8 + ((c & 255) >> 5); }
// how alike two looks are (0 .. 8)
export function alike(a, b) { let n = 0; for (let i = 0; i < 8; i++) if (a.sig[i] === b.sig[i]) n++; return n; }
