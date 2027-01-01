// What a hair salon has on its card: the cuts in one colour, the dyed and drawn looks, what they
// cost and how long one sits for them. The hair itself: wear/hair.js, wear/salon.js.
import { cutOf, DYE } from '../wear/salon.js';

export const HAIR0 = { cut: 'wolf', dye: 'plain', cols: ['#6b2f1c'] };
// id: [name, a few words, €, minutes]
const CUT = {
  short: {
    buzz: ['Buzz cut', 'One length, 3 mm all over', 22, 20], crew: ['Crew cut', 'Short on top, faded sides', 28, 25], french: ['French crop', 'Blunt short fringe, mid fade', 34, 30], texture: ['Textured crop', 'Loose fringe, low taper fade', 38, 35], crop: ['Soft crop', 'Short and a little messy', 32, 30], spiky: ['Short spikes', 'Lifted with wax', 34, 30],
    twoblock: ['Two block', 'Long on top, short underneath', 40, 40], comma: ['Comma hair', 'Parted, the fringe curls in', 44, 45], quiff: ['Quiff', 'Brushed up at the front', 42, 40], pompadour: ['Pompadour', 'High front, combed back', 48, 50], slick: ['Slick back', 'Combed back, wet look', 40, 35],
    curlytop: ['Curly top', 'Small curls, faded sides', 62, 70], hightop: ['High top', 'Flat top, sharp fade', 58, 60], coils: ['Short coils', 'Small tight curls, left natural', 44, 45], afro: ['Afro', 'Picked out and round', 46, 45], bald: null,
  },
  medium: {
    wolf: ['Wolf cut', 'Layers, thin at the neck', 48, 50], shag: ['Shag', 'Choppy layers all round', 48, 50], curtain: ['Curtains', 'Middle part, chin length', 46, 45], mop: ['Mop top', 'Heavy fringe, soft and round', 42, 40], mopwave: ['Messy waves', 'Loose, falls into the eyes', 52, 55], mopcurl: ['Curly mop', 'Soft curls all over', 62, 70], wolfwave: ['Wavy wolf cut', 'Layers with a bend', 56, 60], shagwave: ['Wavy shag', 'Choppy, left to dry', 56, 60], middle: ['Middle part', 'Straight, to the jaw', 46, 45], flow: ['Flow', 'Pushed back, behind the ears', 46, 45], sidepart: ['Side part', 'Neat, combed over', 38, 35],
    mullet: ['Mullet', 'Short front, long back', 46, 45], modmullet: ['Modern mullet', 'Faded sides, layered back', 50, 50], curlymullet: ['Curly mullet', 'Curls down the neck', 68, 80], emo: ['Emo fringe', 'Swept over one eye', 52, 55], scene: ['Scene hair', 'Big on top, long thin ends', 58, 65], ringlets: ['Ringlets', 'Long loose curls', 74, 90], pixie: ['Pixie', 'Short layers, soft neck', 44, 40], bob: ['Bob', 'Straight, one length', 46, 45], bobwave: ['Wavy bob', 'Loose waves to the jaw', 54, 60],
  },
  long: {
    longpart: ['Long, parted', 'Straight past the shoulders', 52, 50], layered: ['Long layers', 'Face-framing, down the back', 58, 60], long: ['Long, with fringe', 'Straight, full fringe', 52, 50], hime: ['Hime cut', 'Straight cheek pieces, long back', 60, 60], waves: ['Long waves', 'Loose bends down the back', 66, 75], longwave: ['Waves with fringe', 'Straight on top, wavy ends', 66, 75], curly: ['Long curls', 'Parted, curls to the chest', 78, 95], halfup: ['Half up', 'Small knot, the rest down', 54, 55], manbun: ['Bun', 'Tied at the back', 46, 40], topknot: ['Top knot', 'Shaved below, knot on top', 52, 50],
    lowpony: ['Low ponytail', 'Tied at the neck', 46, 40], highpony: ['High ponytail', 'Tied up, long tail', 48, 40], plaited: ['Long plait', 'One plait down the back', 56, 55], twin: ['Two tails', 'Tied left and right', 50, 45], buns: ['Two buns', 'One on each side', 52, 50],
  },
  braids: {
    cornrows: ['Cornrows', 'Nine rows, ends down the neck', 95, 150], cornshort: ['Zigzag cornrows', 'Eleven rows, zigzag partings', 110, 170], braids: ['Box braids', 'Long, small squares', 160, 240], twists: ['Two-strand twists', 'Short, all over', 90, 130], twistfade: ['Twists with fade', 'Twists on top, faded sides', 95, 130], dreads: ['Dreadlocks', 'To the shoulders', 170, 260], dreadtop: ['Dreads with undercut', 'Long on top, shaved sides', 140, 200],
  },
  punk: {
    fauxhawk: ['Faux hawk', 'Short crest, faded sides', 44, 45], mohawk: ['Mohawk', 'Fanned out, shaved sides', 62, 70], longhawk: ['Long mohawk', 'Worn down, shaved sides', 58, 60], liberty: ['Liberty spikes', 'Eight tall spikes', 78, 95], deathhawk: ['Deathhawk', 'Teased high, long behind', 84, 100], spikes: ['Spiked all over', 'Set hard, every way', 64, 75],
  },
};
export const TABS = [['short', 'Short'], ['medium', 'Medium'], ['long', 'Long'], ['braids', 'Braids and locs'], ['punk', 'Punk'], ['dyed', 'Two-tone', 1], ['prints', 'Patterns', 1]];

const BLK = '#17120f', BLO = '#e8d3a0', PLA = '#efe6cf', C = (id, name, about, cut, dye, cols, eu) => ({ id, name, about, cut, dye, cols, eu });
// a cut and a dye that belong together; its colours can still be changed
const SPECIAL = {
  dyed: [
    C('racoon', 'Raccoon tails', 'Black and blonde rings', 'scene', 'racoon', [BLK, BLO], 165), C('racoon2', 'Pink raccoon', 'Pink rings, blonde fringe', 'scene', 'coon3', [BLK, '#e87aa8', BLO], 185), C('racoonlong', 'Long raccoon', 'Ringed panels in long layers', 'layered', 'coonlong', [BLK, BLO], 190), C('racoonred', 'Red raccoon', 'Red rings under an emo fringe', 'emo', 'racoon', [BLK, '#c8202c'], 165), C('racoonwhite', 'White raccoon', 'White rings in a wolf cut', 'wolf', 'coonlong', [BLK, '#f2efe8'], 160),
    C('split', 'Split dye', 'Half blonde, half black', 'middle', 'split', [BLK, PLA], 150), C('splitred', 'Split mullet', 'Half red, half black', 'mullet', 'split', [BLK, '#c01c28'], 150), C('splitdread', 'Split dreads', 'Half blonde, half black', 'dreads', 'split', [BLK, BLO], 260),
    C('skunk', 'Skunk stripe', 'Bleached band down the middle', 'shag', 'skunk', [BLK, PLA], 130), C('sideskunk', 'Fringe streak', 'One bleached streak', 'emo', 'sideskunk', [BLK, PLA], 120), C('money', 'Money piece', 'Light strands at the face', 'middle', 'money', ['#2a1a14', '#e8c98a'], 95), C('halo', 'Halo dye', 'A band of blue all round', 'shag', 'halo', [BLK, '#3f5fd8'], 160),
    C('peek', 'Peekaboo mullet', 'Red under black', 'modmullet', 'peek', [BLK, '#c23a2a'], 135), C('under', 'Underlights', 'Pink below the top layer', 'layered', 'under', [BLK, '#d84a8a'], 145), C('streaks', 'Highlights', 'Blonde and caramel strands', 'wolf', 'streaks', ['#2a1a14', '#d8b070', '#8a5a34'], 115), C('panels', 'Three-tone panels', 'Red, black and blonde blocks', 'scene', 'panels', [BLK, '#c01c28', BLO], 195),
    C('frost', 'Frosted tips', 'Dark roots, bleached tips', 'texture', 'frost', ['#2a1a14', '#ecdcae'], 88), C('frostspike', 'Frosted spikes', 'Bleached points', 'spikes', 'frost', [BLK, BLO], 120), C('roots', 'Dark roots', 'Blonde, grown out', 'curtain', 'roots', ['#ecd9a6', '#3a2618'], 105), C('ghost', 'Ghost roots', 'Black with white roots', 'wolf', 'ghost', [BLK, '#f2efe8'], 125), C('dip', 'Dip dye', 'Blue ends', 'longpart', 'dip', [BLK, '#3a8ad8'], 120),
    C('fire', 'Fire spikes', 'Red, orange, yellow', 'liberty', 'fire', ['#c81e1e', '#f08020', '#f6d850'], 175), C('hawk', 'Two-tone mohawk', 'Green and black', 'mohawk', 'split', ['#2fae5a', BLK], 145), C('bands', 'Banded deathhawk', 'White rings to the ends', 'deathhawk', 'bands', [BLK, '#f2efe8'], 195),
  ],
  prints: [
    C('leo', 'Leopard buzz', 'Drawn on by hand', 'buzz', 'leopard', ['#ecdba8', '#1c1512', '#a86a30'], 120), C('snow', 'Snow leopard', 'White and grey', 'buzz', 'snow', ['#f0ece2', '#1c1a20', '#8a8690'], 125), C('leomullet', 'Leopard mullet', 'Spots down to the neck', 'modmullet', 'leopard', ['#ecdba8', '#1c1512', '#a86a30'], 190), C('zebra', 'Zebra buzz', 'Black on white', 'buzz', 'zebra', ['#f0ead8', '#17141a'], 115), C('tiger', 'Tiger buzz', 'Orange and black', 'buzz', 'tiger', ['#e07422', '#17141a'], 115), C('cow', 'Cow buzz', 'Black patches', 'buzz', 'cow', ['#f0ead8', '#17141a'], 100),
    C('checker', 'Checkered buzz', 'Black and white squares', 'buzz', 'checker', ['#f0ead8', '#17141a'], 110), C('stars', 'Star buzz', 'Black stars on blonde', 'buzz', 'stars', ['#ecdba8', '#17141a', '#17141a'], 95), C('flames', 'Flame buzz', 'Flames up from the neck', 'buzz', 'flames', ['#17141a', '#e8641e', '#f6d850'], 125), C('bolts', 'Lightning buzz', 'White bolts on black', 'buzz', 'bolts', ['#17141a', '#f0ead8', '#f0c820'], 90), C('hearts', 'Heart buzz', 'Red and pink hearts', 'buzz', 'hearts', ['#ecdba8', '#c8202e', '#e87aa8'], 95), C('kisses', 'Kisses', 'Lipstick marks on blonde', 'buzz', 'kisses', ['#ecdba8', '#c8202e'], 85),
    C('daisies', 'Daisies', 'White daisies on pink', 'buzz', 'daisies', ['#d87aa8', '#ffffff', '#f0c820'], 100), C('smileys', 'Smileys', 'Yellow faces on black', 'buzz', 'smileys', ['#17141a', '#f0c820'], 95), C('web', 'Spider web', 'Fine lines on blonde', 'buzz', 'web', ['#ecdba8', '#17141a'], 90),
  ],
};
// everything on the card: { id, tab, name, about, cut, dye, cols, eu, min }
export const STYLES = [];
for (const t in CUT) for (const id in CUT[t]) { const q = CUT[t][id]; if (q && cutOf(id)) STYLES.push({ id: 'c:' + id, tab: t, name: q[0], about: q[1], cut: id, dye: 'plain', cols: null, eu: q[2], min: q[3] }); }
for (const t in SPECIAL) for (const s of SPECIAL[t]) STYLES.push({ ...s, id: 's:' + s.id, tab: t, special: true, min: Math.round((s.eu * 1.05 + 20) / 5) * 5 });
export const styleOf = (h) => STYLES.find((s) => s.cut === h.cut && s.dye === h.dye) || STYLES.find((s) => s.cut === h.cut);

// the bowls of colour: first what grows, then what comes out of a tube
export const NATURAL = ['#17120f', '#2c1c14', '#4a2e1e', '#6b2f1c', '#8a4424', '#b5602e', '#9a7444', '#c9a468', '#e8d3a0', '#efe6cf', '#b4b6ba', '#74767c'];
export const VIVID = ['#f2efe8', '#b81e28', '#5c1626', '#e0641e', '#e8c93a', '#8ec63a', '#2f8a4c', '#8ad8b8', '#1f8a90', '#6ab4e8', '#2a4ac0', '#1c2450', '#6a3aa8', '#b79ae0', '#f09ac0', '#e83c8c'];
// how many colours a dye takes
export const colours = (dye) => (dye === 'plain' ? 1 : /^(coon3|streaks|panels|fire|leopard|snow|stars|flames|bolts|hearts|daisies)$/.test(dye) ? 3 : 2);
export const WORDS = ['Base', 'Second', 'Third'];

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), far = (a, b) => { const p = rgb(a), q = rgb(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
const light = (h) => { const c = rgb(h); return (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255; };
export const sameHair = (a, b) => a.cut === b.cut && a.dye === b.dye && a.cols.every((c, i) => c === b.cols[i]);
// what it comes to: k: how dear the shop is. { eu, min, rows: [[what, €]] }
export function bill(style, h, was, k = 1) {
  const rows = [], five = (n) => Math.max(5, Math.round(n * k / 5) * 5); let min = 0;
  if (style.special) { rows.push([style.name, five(style.eu)]); min = style.min; } else {
    if (h.cut !== was.cut) { rows.push([style.name, Math.max(5, Math.round(style.eu * k))]); min += style.min; }
    if (h.cols[0] !== was.cols[0] || was.dye !== 'plain') { const up = light(h.cols[0]) - light(was.cols[0]) > 0.16, a = up ? 85 : far(h.cols[0], was.cols[0]) < 30 && was.dye === 'plain' ? 30 : 55; rows.push([up ? 'Bleach and colour' : 'Colour', five(a)]); min += up ? 90 : 50; }
  }
  return { rows, min, eu: rows.reduce((n, r) => n + r[1], 0) };
}
// a saved one, made sure of
export function readHair(o) {
  if (!o || !cutOf(o.cut)) return { ...HAIR0, cols: [...HAIR0.cols] }; const dye = DYE[o.dye] ? o.dye : 'plain', cols = (Array.isArray(o.cols) ? o.cols : []).filter((c) => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 3); if (!cols.length) cols.push(HAIR0.cols[0]); while (cols.length < colours(dye)) cols.push(cols[0]);
  return { cut: o.cut, dye, cols };
}
