// The people of the story: how they look, how tall they are, the colour of their name in the
// subtitles and in the messages. Clothes are plain items like those in wear/start.js. All of them
// are made up.
const it = (id, sh, c, o = {}) => ({ id: 'st-' + id, b: '', n: '', sh, c, p: o.p || null, g: o.g || null, f: o.f || '', eu: 0, shop: null });
const wear = (id, o) => Object.fromEntries(Object.entries(o).map(([slot, a]) => [slot, it(id + '-' + slot, ...a)]));
const S = { pale: 'eccdbb', fair: 'e4bda4', warm: 'd9ab8c', tan: 'c99775', grey: 'ddbfae' };

export const CAST = {
  kai: { name: 'Kai', col: '#e8e4da' },
  // twenty two, from Manchester; cannot stand still
  alex: { name: 'Alex', col: '#8fd0a0', sex: 0, h: 0.955, hair: ['mop', '#8a6038', '#d9b46a'], gait: [0.9, 0.8, 0.9, 0.3, 0.5, 0.6, 0.7], bio: 'Eight months on my sofa. Best flatmate I never had.',
    face: { sex: 0, seed: 21, shape: { jaw: 0.25, chin: 0.3, nose: 0.12, hump: 0.55, noseW: 0.12, long: 0.3, brow: 0.2, eyeD: 0.05, tilt: -0.3 }, eye: 0, size: 1.04, iris: [86, 118, 96], brow: [2.6, 0.6], browCol: '6a4a2c', freckles: 0.8, tint: 'ecc6ae', full: 0.95, tired: 0.3 },
    outfit: wear('alex', { outer: ['bomber', ['3c5a48', 'd8b04a'], { f: 'satin nylon' }], top: ['tee', ['e6dfce', 'b0402e'], { g: [['racing', 'b0402e', 'chest']], f: 'wash' }], bottom: ['baggy', ['56616e'], { f: 'denim wash' }], shoes: ['skate', ['c9c2b2', '3c5a48'], { f: 'suede' }], hat: ['beanie', ['c86a3a'], { f: 'rib' }] }) },
  // twenty, sells flowers at night
  mio: { name: 'Mio', col: '#e7c879', sex: 1, h: 0.875, hair: ['bob', '#1b161a'], gait: [0.3, 0.4, 0.3, 0.3, 0.5, 0.3, 0.2], bio: 'flowers, nights',
    face: { sex: 1, seed: 33, shape: { cheek: 0.2, hollow: -0.45, jaw: -0.3, point: 0.3, nose: -0.16, noseW: -0.15, tip: 0.35, eyeD: 0.1, fat: 0.12, long: -0.25, tilt: 0.15 }, eye: 2, size: 1.03, lash: 0.42, iris: [92, 58, 38], brow: [1.8, 0], mole: [16, -26], blush: 0.3, lip: [[190, 98, 96], 0.5], tint: 'ecccb8', tired: 0.4 },
    outfit: wear('mio', { outer: ['cardi', ['3f5a46'], { f: 'wool' }], top: ['knit', ['eadfc8'], { f: 'wool rib' }], bottom: ['slacks', ['6a5140'], { f: 'cord' }], shoes: ['boot', ['4a3326'], { f: 'leather' }], neck: ['scarf', ['d79a34'], { f: 'wool' }] }) },
  // twenty three, very loud, very kind
  yuna: { name: 'Yuna', col: '#f08ac0', sex: 1, h: 0.885, hair: ['twin', '#e98bb4', '#fbe0ea'], gait: [0.8, 0.6, 0.8, 0.1, 1, 0.5, 0.3], bio: 'your problem now ♡',
    face: { sex: 1, seed: 45, shape: { cheek: 0.1, hollow: -0.35, jaw: -0.28, point: 0.32, nose: -0.14, noseW: -0.2, tip: 0.35, tilt: 0.25, fat: 0.1, long: -0.25, eyeD: 0.05 }, eye: 0, size: 1.12, lash: 0.72, iris: [112, 76, 50], shadow: [[214, 128, 146], 0.34], lip: [[212, 92, 112], 0.62], wide: 0.9, brow: [1.9, 0.2], browCol: '8a5c50', blush: 0.55, full: 1.02, pierce: ['nose'], ink: [['heart', 43, -9, 2.6, [196, 62, 92]]], tint: 'efc8b0' },
    outfit: wear('yuna', { outer: ['bomber', ['d86aa0', 'fbe0ea'], { f: 'fuzzy fur' }], top: ['corset', ['1c1a20', 'e98bb4'], { f: 'lace' }], bottom: ['baggy', ['26242c', 'e98bb4'], { p: 'plaid' }], shoes: ['plat', ['1a191d'], { f: 'leather' }], pend: ['neck', ['c6c8ce'], { g: [['heart', 'e98bb4']], f: 'cable l2' }] }) },
  // nineteen, hardly ever says anything
  moth: { name: 'Moth', col: '#a9b8d6', sex: 0, h: 0.9, hair: ['shag', '#4a423c'], gait: [0.1, 0.2, 0.2, 0.9, 0.2, 0.5, 0.2], bio: '',
    face: { sex: 0, seed: 58, shape: { hollow: 0.7, cheek: 0.35, jaw: -0.35, point: 0.2, long: 0.45, nose: 0.05, noseW: -0.12, eyeD: 0.25, tilt: -0.5, chin: -0.3, brow: -0.3 }, eye: 3, size: 1.05, iris: [64, 52, 46], brow: [2, -0.6], tired: 1, tint: 'e6c6b2', full: 0.9 },
    outfit: wear('moth', { outer: ['parka', ['6e7468', 'b8ab92'], { f: 'wash' }], top: ['hoodie', ['8d8c8a', '5c5a58'], { g: [['butterfly', '5c5a58', 'chest']], f: 'wash' }], bottom: ['sweat', ['3e4046']], shoes: ['low', ['8a8a86', 'cfcabd'], { f: 'wash' }] }) },
  // fifteen; watches the exits
  nene: { name: 'Nene', col: '#c9a4e8', sex: 1, h: 0.855, hair: ['long', '#5a3b2c'], gait: [0.4, 0.4, 0.4, 0.7, 0.3, 0.4, 0.3], bio: 'dont call',
    face: { sex: 1, seed: 61, shape: { fat: 0.45, hollow: -0.6, jaw: -0.15, long: -0.4, nose: -0.2, tip: 0.3, noseW: -0.05, eyeD: 0.3 }, eye: 0, size: 1.1, iris: [78, 54, 40], brow: [1.7, 0], blush: 0.3, tint: 'ecccb8', lip: [[196, 104, 100], 0.42] },
    outfit: wear('nene', { outer: ['puffer', ['9a8cc4']], top: ['crew', ['4a4a56']], bottom: ['jeans', ['6a7a8e'], { f: 'denim wash' }], shoes: ['low', ['e2dfd8', '9a8cc4']], bag: ['backpack', ['3a3a42', '9a8cc4']] }) },
  // sixty three, was a nurse; the van
  tomoe: { name: 'Tomoe', col: '#ee9d6b', sex: 1, h: 0.86, hair: ['bun', '#8f8a86'], gait: [0.3, 0.3, 0.2, 0.5, 0.4, 0.3, 0.4], bio: 'Soup from nine. I do not do emojis.',
    face: { sex: 1, seed: 72, shape: { cheek: 0.4, fat: 0.25, jaw: 0.2, nose: 0.08, noseW: 0.2, long: 0.1, tilt: -0.6 }, eye: 3, age: 1, brow: [1.8, -0.6], browCol: '6a625c', lip: [[176, 96, 90], 0.4], tint: 'dfb89c', tired: 0.5 },
    outfit: wear('tomoe', { outer: ['pvest', ['7a3b2c']], top: ['shirt', ['c9d2d4', '8aa0a8'], { p: 'gingham' }], bottom: ['slacks', ['3b3f46']], shoes: ['clog', ['5a5048']], hat: ['bandana', ['e8e0d0', '7a3b2c']] }) },
  // Alex's grandmother
  fumi: { name: 'Fumi', col: '#d8c0e0', sex: 1, h: 0.82, hair: ['bun', '#e8e4de'], gait: [0.1, 0, 0.1, 0.9, 0.2, 0.3, 0.3],
    face: { sex: 1, seed: 83, shape: { cheek: 0.35, hollow: 0.5, long: -0.2, jaw: -0.1, nose: 0.12, hump: 0.4, chin: 0.3, tilt: -0.9 }, eye: 3, size: 0.96, age: 1.3, brow: [1.3, -1], browCol: 'b0a8a0', lip: [[186, 110, 104], 0.35], tint: 'e2c0a8' },
    outfit: wear('fumi', { outer: ['cardi', ['8a6f9a'], { f: 'wool' }], top: ['ls', ['e8e0d2']], bottom: ['slacks', ['5a5560']], shoes: ['flat', ['6a5a50']], glasses: ['glasses', ['8a7a5a'], { f: 'oval clear' }] }) },
  // seventy one, drove the last train for forty years
  gen: { name: 'Gen', col: '#b9c79a', sex: 0, h: 0.89, hair: ['recede', '#c8c4bc'], gait: [0.2, 0.2, 0.1, 0.8, 0.3, 0.4, 0.5],
    face: { sex: 0, seed: 94, shape: { jaw: 0.3, cheek: 0.3, hollow: 0.5, nose: 0.2, noseW: 0.35, brow: 0.6, tilt: -0.9, long: 0.2 }, eye: 3, age: 1.3, stubble: 0.7, stache: 1, brow: [3.6, -1], browCol: '9a948c', tint: 'cfa384' },
    outfit: wear('gen', { outer: ['coat', ['4b4a40'], { f: 'wool' }], top: ['knit', ['7a4638'], { f: 'wool rib' }], bottom: ['slacks', ['3a3a3c']], shoes: ['loafer', ['3a2a20'], { f: 'leather' }], hat: ['cap', ['2c3340', 'c8a24a']] }) },
  // thirty eight, never raises his voice
  kurose: { name: 'Kurose', col: '#9aa3ad', sex: 0, h: 0.975, hair: ['sidepart', '#17161a'], gait: [0.2, 0.6, 0.2, 0.05, 0.1, 0.2, 0.2], bio: '—',
    face: { sex: 0, seed: 105, shape: { hollow: 0.55, cheek: 0.5, jaw: 0.05, chin: 0.3, nose: 0.12, hump: 0.3, noseW: -0.15, long: 0.4, brow: 0.35, tilt: 0.4, eyeD: -0.3 }, eye: 1, size: 0.98, iris: [44, 34, 32], brow: [2.4, 1], tint: 'e2bda4', full: 0.92, age: 0.25 },
    outfit: wear('kurose', { outer: ['coat', ['1c1d22'], { f: 'wool fine' }], top: ['ls', ['101013'], { f: 'fine' }], bottom: ['slacks', ['1a1a1e']], shoes: ['loafer', ['120f10'], { f: 'leather' }], ring: ['ring', ['c6c8ce'], { f: 'one' }] }) },
  // twenty four, was going to be a cook
  jun: { name: 'Jun', col: '#c98a7a', sex: 0, h: 0.94, hair: ['twoblock', '#1a1718'], gait: [0.7, 0.7, 0.5, 0.4, 0.2, 0.6, 0.8],
    face: { sex: 0, seed: 116, shape: { jaw: 0.4, chin: 0.4, brow: 0.6, nose: 0.08, hump: 0.7, noseW: 0.2, cheek: 0.2, hollow: 0.3, eyeD: -0.1 }, eye: 3, stubble: 0.5, brow: [3, -1], pierce: ['brow'], tint: 'd6a98a', tired: 0.5 },
    outfit: wear('jun', { outer: ['leather', ['17171a'], { f: 'leather' }], top: ['tee', ['2a2a2e'], { f: 'wash' }], bottom: ['jeans', ['1e1e24'], { f: 'denim' }], shoes: ['high', ['1a1a1c', 'd8d4ca']], pend: ['neck', ['b9bbc2'], { f: 'curb' }] }) },
  // twenty six, smiles for a living
  rei: { name: 'Rei', col: '#d6c89a', sex: 0, h: 0.97, hair: ['curtain', '#c9a873', '#f0dcae'], gait: [0.4, 0.6, 0.4, 0.2, 0.5, 0.3, 0.3],
    face: { sex: 0, seed: 127, shape: { jaw: -0.3, point: 0.4, cheek: 0.3, noseW: -0.25, tip: 0.1, tilt: 0.7, long: 0.1, brow: -0.5 }, eye: 1, size: 1.08, lash: 0.4, iris: [98, 88, 80], shadow: [[88, 66, 70], 0.4], lip: [[196, 108, 106], 0.5], brow: [2, 1], browCol: '8a6a48', tint: 'edcbb6' },
    outfit: wear('rei', { outer: ['blazer', ['26222e'], { f: 'velvet' }], top: ['shirt', ['dcd6da'], { f: 'silk satin' }], bottom: ['slacks', ['1e1c24']], shoes: ['loafer', ['16141a'], { f: 'leather' }], pend: ['neck', ['d6c08a'], { f: 'fine l2' }], ring: ['ring', ['d6c08a'], { f: 'set3' }] }) },
  // the detective, close to fifty
  ara: { name: 'Arakawa', col: '#a7a08c', sex: 0, h: 0.95, hair: ['crop', '#4e4a48'], gait: [0.4, 0.5, 0.4, 0.6, 0.2, 0.4, 0.6], bio: 'Working hours only.',
    face: { sex: 0, seed: 138, shape: { jaw: 0.35, fat: 0.25, brow: 0.5, nose: 0.18, hump: 0.4, noseW: 0.2, tilt: -0.7, long: 0.2 }, eye: 3, age: 0.8, stubble: 0.9, brow: [3.2, -0.6], tint: 'd2a686', tired: 1 },
    outfit: wear('ara', { outer: ['coat', ['8d7a5c'], { f: 'wash' }], top: ['shirt', ['d8d8d4']], neck: ['tie', ['4a3a3a']], bottom: ['slacks', ['4a4642']], shoes: ['loafer', ['3a2c22'], { f: 'leather' }] }) },
  // the little sister, fourteen
  hina: { name: 'Hina', col: '#9ad4e0', sex: 1, h: 0.84, hair: ['pony', '#5c2f20'], gait: [0.6, 0.4, 0.8, 0.2, 0.4, 0.5, 0.2],
    face: { sex: 1, seed: 149, shape: { fat: 0.35, hollow: -0.4, long: -0.3, nose: -0.16, tip: 0.3, eyeD: 0.1, point: 0.2 }, eye: 1, size: 1.08, iris: [76, 92, 96], brow: [1.8, 0.4], browCol: '4a2a20', freckles: 0.5, blush: 0.35, tint: 'ecccb8' },
    outfit: wear('hina', { outer: ['coat', ['37476a'], { f: 'wool' }], top: ['knit', ['d8d8dc'], { f: 'wool rib' }], bottom: ['slacks', ['3a3f4a']], shoes: ['low', ['e8e6e0', '37476a']], neck: ['scarf', ['b8443c'], { f: 'wool' }] }) },
  // the family at dinner, seen through a window
  hinahome: { like: 'hina', name: 'Hina', col: '#9ad4e0', sex: 1, h: 0.84, outfit: wear('hinahome', { top: ['knit', ['d8b8a0'], { f: 'wool rib' }], bottom: ['slacks', ['3a3f4a']], shoes: ['low', ['e8e6e0', '37476a']] }) },
  mother: { name: 'Mother', col: '#d8c0b0', sex: 1, h: 0.88, hair: ['bob', '#4a3630'], gait: [0.4, 0.3, 0.4, 0.4, 0.5, 0.3, 0.3], face: { sex: 1, seed: 261, shape: { cheek: 0.2, jaw: -0.1, nose: -0.05, noseW: -0.05, tip: 0.1, tilt: -0.2, long: 0.1 }, eye: 1, age: 0.6, tired: 0.8, tint: 'e8c4b0' },
    outfit: wear('mother', { outer: ['cardi', ['6d7f8c'], { f: 'wool' }], top: ['ls', ['ece4d6']], bottom: ['slacks', ['5a4a42']], shoes: ['flat', ['c8b8a4']] }) },
  father: { name: 'Father', col: '#b8b8c0', sex: 0, h: 0.95, hair: ['sidepart', '#55504c'], gait: [0.3, 0.4, 0.2, 0.6, 0.1, 0.3, 0.4], face: { sex: 0, seed: 272, shape: { jaw: 0.25, chin: 0.2, nose: 0.12, noseW: 0.05, brow: 0.3, hollow: 0.3, long: 0.25, tilt: -0.4 }, eye: 0, age: 0.8, brow: [2.6, -0.6], tired: 0.7, tint: 'dcb79c' },
    outfit: wear('father', { top: ['shirt', ['b8c8d8']], bottom: ['slacks', ['3a3e4a']], shoes: ['loafer', ['3a2c22'], { f: 'leather' }] }) },
  // Moth's father
  endo: { name: 'Mr. Endo', col: '#b0b0b0', sex: 0, h: 0.92, hair: ['sidepart', '#6a6866'], gait: [0.2, 0.3, 0.1, 0.8, 0.1, 0.3, 0.4],
    face: { sex: 0, seed: 150, shape: { hollow: 0.8, cheek: 0.4, jaw: -0.15, long: 0.45, nose: 0.1, noseW: 0.05, tilt: -0.8 }, eye: 3, age: 1, brow: [2.4, -1], tired: 1, tint: 'd8b096' },
    outfit: wear('endo', { outer: ['coat', ['17171a'], { f: 'wool' }], top: ['shirt', ['f0f0ee']], neck: ['tie', ['141416']], bottom: ['slacks', ['17171a']], shoes: ['loafer', ['141414'], { f: 'leather' }] }) },
  // the three doors
  salary: { name: 'Man at the door', col: '#b0b6c0', sex: 0, h: 0.93, hair: ['recede', '#2a2626'], face: { sex: 0, seed: 161, shape: { fat: 0.5, jaw: 0.3, chin: -0.2, nose: 0, noseW: 0.25, tilt: -0.6 }, eye: 0, age: 0.7, stubble: 0.6, tired: 1, brow: [2.6, -0.8], tint: 'deb79c' },
    outfit: wear('sal', { top: ['shirt', ['c8d4e4']], neck: ['tie', ['3a4a6a']], bottom: ['slacks', ['3a3e4a']], shoes: ['loafer', ['2a2220'], { f: 'leather' }] }) },
  sota: { name: 'Sota', col: '#b8d09a', sex: 0, h: 0.92, hair: ['curtain', '#2a2220'], gait: [0.9, 0.5, 1, 0.4, 0.5, 0.9, 0.6], face: { sex: 0, seed: 172, shape: { long: 0.35, jaw: -0.25, chin: -0.3, nose: 0.1, eyeD: 0.4, hollow: 0.3 }, eye: 2, size: 1.14, tired: 1, tint: 'e2bfa6' },
    outfit: wear('sota', { top: ['crew', ['7a8a5a', 'e8e0c8'], { g: [['smile', 'e8e0c8', 'chest']] }], bottom: ['sweat', ['8a8a8e']], shoes: ['clog', ['3a3a3c']], glasses: ['glasses', ['2a2a2c'], { f: 'clear' }] }) },
  akari: { name: 'Akari', col: '#e0b8c0', sex: 1, h: 0.89, hair: ['waves', '#3a241c'], face: { sex: 1, seed: 183, shape: { cheek: 0.5, hollow: 0.3, jaw: -0.2, point: 0.3, nose: 0.05, noseW: -0.15, long: 0.15, tilt: 0.3 }, eye: 1, lash: 0.7, lip: [[176, 60, 66], 0.8], shadow: [[120, 84, 78], 0.4], brow: [1.6, 0.8], tired: 0.7, tint: 'ecc9b2' },
    outfit: wear('akari', { outer: ['cardi', ['c8b8a4'], { f: 'cashmere wool' }], top: ['ls', ['5a2a34']], bottom: ['slacks', ['4a4048']], shoes: ['flat', ['c8b8a4']] }) },
  smooth: { name: 'Man in a good coat', col: '#a89a8a', sex: 0, h: 0.95, hair: ['sidepart', '#3a2e28'], face: { sex: 0, seed: 194, shape: { jaw: 0.1, chin: 0.4, cheek: 0.35, nose: 0.08, noseW: -0.1, long: 0.2, tilt: 0.2 }, eye: 1, brow: [2, 1.4], age: 0.4, tint: 'dcb498', full: 0.9 },
    outfit: wear('smooth', { outer: ['coat', ['a08a6a'], { f: 'wool' }], top: ['knit', ['3a3028'], { f: 'wool fine' }], bottom: ['slacks', ['2e2a2a']], shoes: ['loafer', ['4a2e1e'], { f: 'leather' }] }) },
  clerk: { name: 'Woman folding sheets', col: '#c0c8b0', sex: 1, h: 0.86, hair: ['bun', '#5a5452'], face: { sex: 1, seed: 205, shape: { fat: 0.4, cheek: 0.3, noseW: 0.25, tilt: -0.6 }, eye: 3, age: 0.9, tint: 'dcb69c' },
    outfit: wear('clerk', { top: ['ls', ['b8c4c0']], bottom: ['slacks', ['5a5a5e']], shoes: ['clog', ['8a8a86']] }) },
  clerk2: { name: 'Night clerk', col: '#a8c0c8', sex: 0, h: 0.92, hair: ['crop', '#1e1a1a'], face: { sex: 0, seed: 216, shape: { long: 0.4, hollow: 0.4, nose: 0.12, chin: -0.2 }, eye: 0, tired: 0.7, tint: 'deb89e' },
    outfit: wear('clerk2', { outer: ['pvest', ['2a5a6a']], top: ['shirt', ['e8e8e6']], bottom: ['slacks', ['26262a']], shoes: ['low', ['2a2a2c']] }) },
  neighbour: { name: 'Neighbour', col: '#c8b8a0', sex: 1, h: 0.87, hair: ['bob', '#6a4a38'], face: { sex: 1, seed: 227, shape: { fat: 0.35, jaw: 0.2, nose: 0.05, noseW: 0.15 }, eye: 0, age: 0.7, tint: 'e2bfa6' },
    outfit: wear('neigh', { outer: ['cardi', ['a85a4a'], { f: 'wool' }], top: ['tee', ['e8e4da']], bottom: ['sweat', ['6a6a70']], shoes: ['clog', ['a8a29a']] }) },
  bathlady: { name: 'Woman from the bath house', col: '#c8d0d8', sex: 1, h: 0.84, hair: ['bun', '#b0aaa6'], face: { sex: 1, seed: 238, shape: { fat: 0.6, cheek: 0.4, noseW: 0.3, tilt: -0.8, long: -0.2 }, eye: 3, age: 1.2, blush: 0.5, tint: 'deb89e' },
    outfit: wear('bath', { top: ['shirtss', ['3a5a7a', 'e8e8e4'], { p: 'check' }], bottom: ['slacks', ['3a3a40']], shoes: ['clog', ['7a5a3a']], hat: ['bandana', ['f0eee8', '3a5a7a']] }) },
  nurse: { name: 'Night nurse', col: '#b8d8d8', sex: 1, h: 0.88, hair: ['pony', '#2a2020'], face: { sex: 1, seed: 249, shape: { cheek: 0.2, jaw: -0.2, point: 0.2, nose: -0.1, tip: 0.2 }, eye: 0, tired: 1, tint: 'e4c0a8' },
    outfit: wear('nurse', { outer: ['cardi', ['3a4a6a'], { f: 'wool' }], top: ['shirtss', ['d8e8e8']], bottom: ['slacks', ['d8e8e8']], shoes: ['clog', ['f0f0ee']] }) },
  // only heard
  disp: { name: 'Emergency line', col: '#c0c8d0' }, station: { name: 'Announcement', col: '#c0c8d0' },
};
// who has a number in the phone
for (const k in CAST) if (CAST[k].like) CAST[k] = { ...CAST[CAST[k].like], ...CAST[k] };
export const CONTACTS = { alex: { name: 'Alex', col: '#4f8f67' }, mio: { name: 'Mio', col: '#c08a2c' }, yuna: { name: 'Yuna ♡', col: '#c74f8b' }, moth: { name: 'Moth', col: '#6d7fa8' }, tomoe: { name: 'Tomoe', col: '#b2613a' }, nene: { name: 'Nene', col: '#8c68b4' }, kurose: { name: 'Unknown number', col: '#4a5058' }, ara: { name: 'Arakawa', col: '#7a735e' }, mom: { name: 'Mum', col: '#8a6a74' }, hina: { name: 'Hina', col: '#3f8c9c' }, rei: { name: 'Rei', col: '#9a8648' }, unknown: { name: 'Unknown number', col: '#5a5a60' } };
// what somebody has on for certain missions instead (the funeral; Mio at the end of winter)
export const DRESS = {
  black: { alex: wear('alexb', { outer: ['coat', ['17171a'], { f: 'wool' }], top: ['shirt', ['e8e8e6']], neck: ['tie', ['141416']], bottom: ['slacks', ['1a1a1d']], shoes: ['skate', ['2a2a2c']] }),
    mio: wear('miob', { outer: ['coat', ['1a1a1e'], { f: 'wool' }], top: ['knit', ['1e1e22'], { f: 'wool' }], bottom: ['slacks', ['17171a']], shoes: ['boot', ['1a1614'], { f: 'leather' }] }),
    yuna: wear('yunab', { outer: ['coat', ['1a1a1e'], { f: 'wool' }], top: ['ls', ['1a1a1c']], bottom: ['slacks', ['1a1a1c']], shoes: ['plat', ['1a191d'], { f: 'leather' }] }),
    tomoe: wear('tomoeb', { outer: ['coat', ['1c1c20'], { f: 'wool' }], top: ['ls', ['1a1a1c']], bottom: ['slacks', ['1a1a1c']], shoes: ['loafer', ['1a1a1c'], { f: 'leather' }] }),
    kai: wear('kaib', { outer: ['blazer', ['1a1a1d']], top: ['shirt', ['e6e4e0'], { f: 'wash' }], bottom: ['slacks', ['1c1c20']], shoes: ['high', ['1a1a1c', '3a3a3c']] }) },
  spring: { mio: wear('mios', { outer: ['cardi', ['e6d9b8'], { f: 'wool' }], top: ['tee', ['8ba4a0', 'f0ead8'], { p: 'dots' }], bottom: ['slacks', ['5c6a62'], { f: 'cord' }], shoes: ['boot', ['4a3326'], { f: 'leather' }] }),
    yuna: wear('yunas', { outer: ['zip', ['c8b4d8']], top: ['tee', ['f4ecee', 'e98bb4'], { g: [['heart', 'e98bb4', 'chest']] }], bottom: ['wsweat', ['5a5a66']], shoes: ['low', ['f0f0ee', 'e98bb4']] }),
    alex: wear('alexs', { outer: ['hoodie', ['5a6a7a']], bottom: ['sweat', ['5a5a5e']], shoes: ['skate', ['c9c2b2', '3c5a48'], { f: 'suede' }] }),
    nene: wear('nenes', { outer: ['cardi', ['8a78b8'], { f: 'wool' }], top: ['tee', ['eceae4']], bottom: ['jeans', ['6a7a8e'], { f: 'denim wash' }], shoes: ['low', ['e2dfd8', '9a8cc4']] }) },
};
