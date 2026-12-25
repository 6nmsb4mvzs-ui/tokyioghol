// The people of the story: how they look, how tall they are, the colour of their name in the
// subtitles and in the messages. Clothes are plain items like those in wear/start.js. All of them
// are made up.
const it = (id, sh, c, o = {}) => ({ id: 'st-' + id, b: '', n: '', sh, c, p: o.p || null, g: o.g || null, f: o.f || '', eu: 0, shop: null });
const wear = (id, o) => Object.fromEntries(Object.entries(o).map(([slot, a]) => [slot, it(id + '-' + slot, ...a)]));

export const CAST = {
  kai: { name: 'Kai', col: '#e8e4da' },
  // twenty two, from Manchester; cannot stand still
  alex: { name: 'Alex', col: '#8fd0a0', sex: 0, h: 0.955, hair: ['mop', '#8a6038', '#d9b46a'], gait: [0.9, 0.8, 0.9, 0.3, 0.5, 0.6, 0.7], bio: 'Eight months on my sofa. Best flatmate I never had.',
    face: { sex: 0, seed: 21, from: [0, 1, 0], shape: { jaw: 0.25, chin: 0.3, nose: 0.12, hump: 0.55, noseW: 0.12, long: 0.3, brow: 0.2, eyeD: 0.05, tilt: -0.3 }, eye: 0, size: 1.04, iris: [86, 118, 96], brow: [2.6, 0.6], browCol: '6a4a2c', freckles: 0.8, tint: 'ecc6ae', full: 0.95, tired: 0.3 },
    outfit: wear('alex', { outer: ['bomber', ['3c5a48', 'd8b04a'], { f: 'satin nylon' }], top: ['tee', ['e6dfce', 'b0402e'], { g: [['racing', 'b0402e', 'chest']], f: 'wash' }], bottom: ['baggy', ['56616e'], { f: 'denim wash' }], shoes: ['skate', ['c9c2b2', '3c5a48'], { f: 'suede' }], hat: ['beanie', ['c86a3a'], { f: 'rib' }] }) },
  // twenty, sells flowers at night
  mio: { name: 'Mio', col: '#e7c879', sex: 1, h: 0.875, hair: ['bob', '#2a2024'], gait: [0.3, 0.4, 0.3, 0.3, 0.5, 0.3, 0.2], bio: 'flowers, nights',
    face: { sex: 1, seed: 33, bones: { eyeH2: 0.2, chinW: -0.2, lowV: 0.1 }, shape: { cheek: 0.2, hollow: -0.45, jaw: -0.3, point: 0.3, nose: -0.16, noseW: -0.15, tip: 0.35, eyeD: 0.1, fat: 0.12, long: -0.25, tilt: 0.15 }, eye: 2, size: 1.03, lash: 0.42, iris: [92, 58, 38], brow: [1.8, 0], mole: [16, -26], blush: 0.3, lip: [[190, 98, 96], 0.5], tint: 'ecccb8', tired: 0.4 },
    outfit: wear('mio', { outer: ['cardi', ['3f5a46'], { f: 'wool' }], top: ['knit', ['eadfc8'], { f: 'wool rib' }], bottom: ['slacks', ['6a5140'], { f: 'cord' }], shoes: ['boot', ['4a3326'], { f: 'leather' }], neck: ['scarf', ['d79a34'], { f: 'wool' }] }) },
  // twenty three, very loud, very kind
  yuna: { name: 'Yuna', col: '#f08ac0', sex: 1, h: 0.885, hair: ['twin', '#e98bb4', '#fbe0ea'], gait: [0.8, 0.6, 0.8, 0.1, 1, 0.5, 0.3], bio: 'your problem now ♡',
    face: { sex: 1, seed: 45, bones: { eyeH2: 0.45, eyeS: 0.3, chinW: -0.45, noseX: -0.3, headY: -0.15 }, shape: { cheek: 0.1, hollow: -0.35, jaw: -0.28, point: 0.32, nose: -0.14, noseW: -0.2, tip: 0.35, tilt: 0.25, fat: 0.1, long: -0.25, eyeD: 0.05 }, eye: 0, size: 1.12, lash: 0.72, iris: [112, 76, 50], shadow: [[214, 128, 146], 0.34], lip: [[212, 92, 112], 0.62], wide: 0.9, brow: [1.9, 0.2], browCol: '8a5c50', blush: 0.55, full: 1.02, pierce: ['nose'], ink: [['heart', 43, -9, 2.6, [196, 62, 92]]], tint: 'efc8b0' },
    outfit: wear('yuna', { outer: ['bomber', ['d86aa0', 'fbe0ea'], { f: 'fuzzy fur' }], top: ['corset', ['1c1a20', 'e98bb4'], { f: 'lace' }], bottom: ['baggy', ['26242c', 'e98bb4'], { p: 'plaid' }], shoes: ['plat', ['1a191d'], { f: 'leather' }], pend: ['neck', ['c6c8ce'], { g: [['heart', 'e98bb4']], f: 'cable l2' }] }) },
  // nineteen, hardly ever says anything
  moth: { name: 'Moth', col: '#a9b8d6', sex: 0, h: 0.9, hair: ['shag', '#4a423c'], gait: [0.1, 0.2, 0.2, 0.9, 0.2, 0.5, 0.2], bio: '',
    face: { sex: 0, seed: 58, bones: { cheekIn: -0.35, eyeBag: 0.4, headX: -0.2, calm: 0 }, shape: { hollow: 0.7, cheek: 0.35, jaw: -0.35, point: 0.2, long: 0.45, nose: 0.05, noseW: -0.12, eyeD: 0.25, tilt: -0.5, chin: -0.3, brow: -0.3 }, eye: 3, size: 1.05, iris: [64, 52, 46], brow: [2, -0.6], tired: 1, tint: 'e6c6b2', full: 0.9 },
    outfit: wear('moth', { outer: ['parka', ['6e7468', 'b8ab92'], { f: 'wash' }], top: ['hoodie', ['8d8c8a', '5c5a58'], { g: [['butterfly', '5c5a58', 'chest']], f: 'wash' }], bottom: ['sweat', ['3e4046']], shoes: ['low', ['8a8a86', 'cfcabd'], { f: 'wash' }] }) },
  // fifteen; watches the exits
  nene: { name: 'Nene', col: '#c9a4e8', sex: 1, h: 0.855, hair: ['long', '#5a3b2c'], gait: [0.4, 0.4, 0.4, 0.7, 0.3, 0.4, 0.3], bio: 'dont call',
    face: { sex: 1, seed: 61, child: 0.3, shape: { fat: 0.45, hollow: -0.6, jaw: -0.15, long: -0.4, nose: -0.2, tip: 0.3, noseW: -0.05, eyeD: 0.3 }, eye: 0, size: 1.1, iris: [78, 54, 40], brow: [1.7, 0], blush: 0.3, tint: 'ecccb8', lip: [[196, 104, 100], 0.42] },
    outfit: wear('nene', { outer: ['puffer', ['9a8cc4']], top: ['crew', ['4a4a56']], bottom: ['jeans', ['6a7a8e'], { f: 'denim wash' }], shoes: ['low', ['e2dfd8', '9a8cc4']], bag: ['backpack', ['3a3a42', '9a8cc4']] }) },
  // sixty three, was a nurse; the van
  tomoe: { name: 'Tomoe', col: '#ee9d6b', sex: 1, h: 0.86, hair: ['bun', '#8f8a86'], gait: [0.3, 0.3, 0.2, 0.5, 0.4, 0.3, 0.4], bio: 'Soup from nine. I do not do emojis.',
    face: { sex: 1, seed: 72, bones: { round: 0.25, noseX: 0.2 }, shape: { cheek: 0.4, fat: 0.25, jaw: 0.2, nose: 0.08, noseW: 0.2, long: 0.1, tilt: -0.6 }, eye: 3, age: 1, brow: [1.8, -0.6], browCol: '6a625c', lip: [[176, 96, 90], 0.4], tint: 'dfb89c', tired: 0.5 },
    outfit: wear('tomoe', { outer: ['pvest', ['7a3b2c']], top: ['shirt', ['c9d2d4', '8aa0a8'], { p: 'gingham' }], bottom: ['slacks', ['3b3f46']], shoes: ['clog', ['5a5048']], hat: ['bandana', ['e8e0d0', '7a3b2c']] }) },
  // Alex's grandmother
  fumi: { name: 'Fumi', col: '#d8c0e0', sex: 1, h: 0.82, hair: ['bun', '#e8e4de'], gait: [0.1, 0, 0.1, 0.9, 0.2, 0.3, 0.3],
    face: { sex: 1, seed: 83, bones: { earS: 0.3, headX: -0.15 }, shape: { cheek: 0.35, hollow: 0.5, long: -0.2, jaw: -0.1, nose: 0.12, hump: 0.4, chin: 0.3, tilt: -0.9 }, eye: 3, size: 0.96, age: 1.3, brow: [1.3, -1], browCol: 'b0a8a0', lip: [[186, 110, 104], 0.35], tint: 'e2c0a8' },
    outfit: wear('fumi', { outer: ['cardi', ['8a6f9a'], { f: 'wool' }], top: ['ls', ['e8e0d2']], bottom: ['slacks', ['5a5560']], shoes: ['flat', ['6a5a50']], glasses: ['glasses', ['8a7a5a'], { f: 'oval clear' }] }) },
  // seventy one, drove the last train for forty years
  gen: { name: 'Gen', col: '#b9c79a', sex: 0, h: 0.89, hair: ['recede', '#c8c4bc'], gait: [0.2, 0.2, 0.1, 0.8, 0.3, 0.4, 0.5],
    face: { sex: 0, seed: 94, bones: { earS: 0.6, lobe: 0.5, noseX: 0.3, headX: -0.1 }, shape: { jaw: 0.3, cheek: 0.3, hollow: 0.5, nose: 0.2, noseW: 0.35, brow: 0.6, tilt: -0.9, long: 0.2 }, eye: 3, age: 1.3, stubble: 0.7, stache: 1, brow: [3.6, -1], browCol: '9a948c', tint: 'cfa384' },
    outfit: wear('gen', { outer: ['coat', ['4b4a40'], { f: 'wool' }], top: ['knit', ['7a4638'], { f: 'wool rib' }], bottom: ['slacks', ['3a3a3c']], shoes: ['loafer', ['3a2a20'], { f: 'leather' }], hat: ['cap', ['2c3340', 'c8a24a']] }) },
  // fifty, waters an orchid with a teaspoon
  kurose: { name: 'Kurose', col: '#9aa3ad', sex: 0, h: 0.945, hair: ['sidepart', '#6e6a68'], gait: [0.2, 0.3, 0.2, 0.3, 0.1, 0.2, 0.2],
    face: { sex: 0, seed: 105, bones: { rect: 0.35, headX: -0.15, noseX: -0.2, calm: 0.05 }, shape: { hollow: 0.25, cheek: 0.2, jaw: -0.05, nose: 0.06, noseW: 0, long: 0.15, brow: 0.05, tilt: -0.3, eyeD: -0.1, fat: 0.15 }, eye: 0, size: 0.98, iris: [62, 52, 46], brow: [2.2, -0.2], browCol: '6a6462', tint: 'dfb99f', full: 0.92, age: 0.75 },
    outfit: wear('kurose', { outer: ['cardi', ['8d9092'], { f: 'wool' }], top: ['shirt', ['dfe3e6']], bottom: ['slacks', ['55565a']], shoes: ['loafer', ['4a3428'], { f: 'leather' }], glasses: ['glasses', ['8a7a5a'], { f: 'oval clear' }] }) },
  // twenty seven, was a cook for six years; burnt hands, a cheap suit
  jun: { name: 'Jun', col: '#c98a7a', sex: 0, h: 0.94, hair: ['twoblock', '#1a1718'], gait: [0.7, 0.7, 0.5, 0.4, 0.2, 0.6, 0.8],
    face: { sex: 0, seed: 116, bones: { square: 0.3, chinBone: 0.3, calm: 0 }, shape: { jaw: 0.4, chin: 0.4, brow: 0.6, nose: 0.08, hump: 0.7, noseW: 0.2, cheek: 0.2, hollow: 0.3, eyeD: -0.1 }, eye: 3, stubble: 0.5, brow: [3, -1], tint: 'd6a98a', tired: 0.5 },
    outfit: wear('jun', { outer: ['blazer', ['3b3d48']], top: ['shirt', ['d9d3c6'], { f: 'wash' }], bottom: ['slacks', ['3b3d48']], shoes: ['loafer', ['1f1b1a'], { f: 'leather' }] }) },
  // twenty six, smiles for a living
  rei: { name: 'Rei', col: '#d6c89a', sex: 0, h: 0.97, hair: ['curtain', '#c9a873', '#f0dcae'], gait: [0.4, 0.6, 0.4, 0.2, 0.5, 0.3, 0.3],
    face: { sex: 0, seed: 127, from: [0.75, 0.25, 0], bones: { chinW: -0.4, eyeS: 0.25, cheekBone: 0.4, noseX: -0.2, lowV: 0.2 }, shape: { jaw: -0.3, point: 0.4, cheek: 0.3, noseW: -0.25, tip: 0.1, tilt: 0.7, long: 0.1, brow: -0.5 }, eye: 1, size: 1.08, lash: 0.4, iris: [98, 88, 80], shadow: [[88, 66, 70], 0.4], lip: [[196, 108, 106], 0.5], brow: [2, 1], browCol: '8a6a48', tint: 'edcbb6' },
    outfit: wear('rei', { outer: ['blazer', ['26222e'], { f: 'velvet' }], top: ['shirt', ['dcd6da'], { f: 'silk satin' }], bottom: ['slacks', ['1e1c24']], shoes: ['loafer', ['16141a'], { f: 'leather' }], pend: ['neck', ['d6c08a'], { f: 'fine l2' }], ring: ['ring', ['d6c08a'], { f: 'set3' }] }) },
  // the detective, close to fifty
  ara: { name: 'Arakawa', col: '#a7a08c', sex: 0, h: 0.95, hair: ['crop', '#4e4a48'], gait: [0.4, 0.5, 0.4, 0.6, 0.2, 0.4, 0.6], bio: 'Working hours only.',
    face: { sex: 0, seed: 138, bones: { square: 0.35, noseX: 0.3, eyeBag: 0.4, browZ: 0.3, calm: 0 }, shape: { jaw: 0.35, fat: 0.25, brow: 0.5, nose: 0.18, hump: 0.4, noseW: 0.2, tilt: -0.7, long: 0.2 }, eye: 3, age: 0.8, stubble: 0.9, brow: [3.2, -0.6], tint: 'd2a686', tired: 1 },
    outfit: wear('ara', { outer: ['coat', ['8d7a5c'], { f: 'wash' }], top: ['shirt', ['d8d8d4']], neck: ['tie', ['4a3a3a']], bottom: ['slacks', ['4a4642']], shoes: ['loafer', ['3a2c22'], { f: 'leather' }] }) },
  // the little sister, fourteen
  hina: { name: 'Hina', col: '#9ad4e0', sex: 1, h: 0.84, hair: ['pony', '#5c2f20'], gait: [0.6, 0.4, 0.8, 0.2, 0.4, 0.5, 0.2],
    face: { sex: 1, seed: 149, child: 0.35, from: [0.6, 0.4, 0], shape: { fat: 0.35, hollow: -0.4, long: -0.3, nose: -0.16, tip: 0.3, eyeD: 0.1, point: 0.2 }, eye: 1, size: 1.08, iris: [76, 92, 96], brow: [1.8, 0.4], browCol: '4a2a20', freckles: 0.5, blush: 0.35, tint: 'ecccb8' },
    outfit: wear('hina', { outer: ['coat', ['37476a'], { f: 'wool' }], top: ['knit', ['d8d8dc'], { f: 'wool rib' }], bottom: ['slacks', ['3a3f4a']], shoes: ['low', ['e8e6e0', '37476a']], neck: ['scarf', ['b8443c'], { f: 'wool' }] }) },
  // the family at dinner, seen through a window
  hinahome: { like: 'hina', name: 'Hina', col: '#9ad4e0', sex: 1, h: 0.84, outfit: wear('hinahome', { top: ['knit', ['d8b8a0'], { f: 'wool rib' }], bottom: ['slacks', ['3a3f4a']], shoes: ['low', ['e8e6e0', '37476a']] }) },
  mother: { name: 'Mother', col: '#d8c0b0', sex: 1, h: 0.88, hair: ['bob', '#4a3630'], gait: [0.4, 0.3, 0.4, 0.4, 0.5, 0.3, 0.3], face: { sex: 1, seed: 261, bones: { oval: 0.3, noseX: -0.1 }, shape: { cheek: 0.2, jaw: -0.1, nose: -0.05, noseW: -0.05, tip: 0.1, tilt: -0.2, long: 0.1 }, eye: 1, age: 0.6, tired: 0.8, tint: 'e8c4b0' },
    outfit: wear('mother', { outer: ['cardi', ['6d7f8c'], { f: 'wool' }], top: ['ls', ['ece4d6']], bottom: ['slacks', ['5a4a42']], shoes: ['flat', ['c8b8a4']] }) },
  father: { name: 'Father', col: '#b8b8c0', sex: 0, h: 0.95, hair: ['sidepart', '#55504c'], gait: [0.3, 0.4, 0.2, 0.6, 0.1, 0.3, 0.4], face: { sex: 0, seed: 272, bones: { rect: 0.3, noseZ: 0.2 }, shape: { jaw: 0.25, chin: 0.2, nose: 0.12, noseW: 0.05, brow: 0.3, hollow: 0.3, long: 0.25, tilt: -0.4 }, eye: 0, age: 0.8, brow: [2.6, -0.6], tired: 0.7, tint: 'dcb79c' },
    outfit: wear('father', { top: ['shirt', ['b8c8d8']], bottom: ['slacks', ['3a3e4a']], shoes: ['loafer', ['3a2c22'], { f: 'leather' }] }) },
  // Moth's father
  endo: { name: 'Mr. Endo', col: '#b0b0b0', sex: 0, h: 0.92, hair: ['sidepart', '#6a6866'], gait: [0.2, 0.3, 0.1, 0.8, 0.1, 0.3, 0.4],
    face: { sex: 0, seed: 150, shape: { hollow: 0.8, cheek: 0.4, jaw: -0.15, long: 0.45, nose: 0.1, noseW: 0.05, tilt: -0.8 }, eye: 3, age: 1, brow: [2.4, -1], tired: 1, tint: 'd8b096' },
    outfit: wear('endo', { outer: ['coat', ['17171a'], { f: 'wool' }], top: ['shirt', ['f0f0ee']], neck: ['tie', ['141416']], bottom: ['slacks', ['17171a']], shoes: ['loafer', ['141414'], { f: 'leather' }] }) },
  // the three doors
  salary: { name: 'Man at the door', col: '#b0b6c0', sex: 0, h: 0.93, hair: ['recede', '#2a2626'], face: { sex: 0, seed: 161, bones: { round: 0.35, headX: 0.15 }, shape: { fat: 0.5, jaw: 0.3, chin: -0.2, nose: 0, noseW: 0.25, tilt: -0.6 }, eye: 0, age: 0.7, stubble: 0.6, tired: 1, brow: [2.6, -0.8], tint: 'deb79c' },
    outfit: wear('sal', { top: ['shirt', ['c8d4e4']], neck: ['tie', ['3a4a6a']], bottom: ['slacks', ['3a3e4a']], shoes: ['loafer', ['2a2220'], { f: 'leather' }] }) },
  sota: { name: 'Sota', col: '#b8d09a', sex: 0, h: 0.92, hair: ['curtain', '#2a2220'], gait: [0.9, 0.5, 1, 0.4, 0.5, 0.9, 0.6], face: { sex: 0, seed: 172, bones: { headX: -0.25, earWing: 0.6, noseX: -0.2 }, shape: { long: 0.35, jaw: -0.25, chin: -0.3, nose: 0.1, eyeD: 0.4, hollow: 0.3 }, eye: 2, size: 1.14, tired: 1, tint: 'e2bfa6' },
    outfit: wear('sota', { top: ['crew', ['7a8a5a', 'e8e0c8'], { g: [['smile', 'e8e0c8', 'chest']] }], bottom: ['sweat', ['8a8a8e']], shoes: ['clog', ['3a3a3c']], glasses: ['glasses', ['2a2a2c'], { f: 'clear' }] }) },
  akari: { name: 'Akari', col: '#e0b8c0', sex: 1, h: 0.89, hair: ['waves', '#3a241c'], face: { sex: 1, seed: 183, bones: { cheekBone: 0.4, chinW: -0.3, eyeOut: 0.2, calm: 0 }, shape: { cheek: 0.5, hollow: 0.3, jaw: -0.2, point: 0.3, nose: 0.05, noseW: -0.15, long: 0.15, tilt: 0.3 }, eye: 1, lash: 0.7, lip: [[158, 72, 74], 0.62], shadow: [[120, 84, 78], 0.4], brow: [1.6, 0.8], tired: 0.7, tint: 'ecc9b2' },
    outfit: wear('akari', { outer: ['cardi', ['c8b8a4'], { f: 'cashmere wool' }], top: ['ls', ['5a2a34']], bottom: ['slacks', ['4a4048']], shoes: ['flat', ['c8b8a4']] }) },
  gran: { name: 'Akari’s mother', col: '#d8c0b0', sex: 1, h: 0.86, hair: ['bob', '#8a8078'], face: { sex: 1, seed: 187, shape: { cheek: 0.4, hollow: 0.1, jaw: -0.1, point: 0.2, noseW: 0.05, fat: 0.2, tilt: -0.2 }, eye: 1, age: 1, blush: 0.3, lip: [[176, 86, 80], 0.5], brow: [1.4, 0.2], browCol: '7a7068', tint: 'e4bfa4' },
    outfit: wear('gran', { outer: ['cardi', ['6a7a8a'], { f: 'wool' }], top: ['ls', ['ece6da']], bottom: ['slacks', ['4a4642']], shoes: ['flat', ['5a4a42']] }) },
  smooth: { name: 'Man in a good coat', col: '#a89a8a', sex: 0, h: 0.95, hair: ['sidepart', '#3a2e28'], face: { sex: 0, seed: 194, bones: { chinBone: 0.4, cheekBone: 0.4, noseX: -0.25 }, shape: { jaw: 0.1, chin: 0.4, cheek: 0.35, nose: 0.08, noseW: -0.1, long: 0.2, tilt: 0.2 }, eye: 1, brow: [2, 1.4], age: 0.4, tint: 'dcb498', full: 0.9 },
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
  // the dealers: the lockers in Ikebukuro, a folding stool in Koenji, a white car in Kabukicho, a rucksack in Shimokitazawa
  coin: { name: 'Man in a cap', col: '#a8b09a', sex: 0, h: 0.935, hair: ['crop', '#2a2624'], gait: [0.3, 0.4, 0.3, 0.5, 0.2, 0.4, 0.8], face: { sex: 0, seed: 301, shape: { jaw: 0.3, cheek: 0.35, hollow: 0.45, nose: 0.12, noseW: 0.15, brow: 0.4, tilt: -0.5, long: 0.1 }, eye: 3, age: 0.5, stubble: 0.7, brow: [2.8, -0.6], tired: 0.4, tint: 'd0a183' },
    outfit: wear('coin', { outer: ['jacket', ['3b3f3e'], { f: 'nylon' }], top: ['tee', ['6f6a60'], { f: 'wash' }], bottom: ['jeans', ['3a3e48'], { f: 'denim' }], shoes: ['low', ['4a4a4c', 'b0aca2']], hat: ['cap', ['17171a']] }) },
  auntie: { name: 'Auntie', col: '#e8c08a', sex: 1, h: 0.82, hair: ['bun', '#c2bcb4'], gait: [0.2, 0.1, 0.2, 0.9, 0.4, 0.3, 0.3], face: { sex: 1, seed: 312, shape: { fat: 0.55, cheek: 0.35, jaw: 0.05, noseW: 0.25, nose: 0.05, tilt: -0.7, long: -0.2 }, eye: 3, age: 1.2, blush: 0.55, brow: [1.5, -0.8], browCol: 'a09890', lip: [[190, 104, 96], 0.4], tint: 'e0b498' },
    outfit: wear('auntie', { outer: ['puffer', ['8a5a68']], top: ['knit', ['d8cdb8'], { f: 'wool rib' }], bottom: ['slacks', ['5b5148'], { f: 'cord' }], shoes: ['clog', ['7a5a4a']], hat: ['beanie', ['c8743a', 'e8c26a'], { p: 'stripe', f: 'rib' }] }) },
  smile: { like: 'smooth', name: 'Man in a good coat', col: '#c8b0a0' },
  student: { name: 'Student', col: '#a8c4e0', sex: 0, h: 0.93, hair: ['curtain', '#2c2320'], gait: [0.8, 0.3, 0.6, 0.6, 0.3, 0.8, 0.7], face: { sex: 0, seed: 323, bones: { earWing: 0.4, headX: -0.2 }, shape: { long: 0.3, jaw: -0.3, chin: -0.25, nose: 0.08, noseW: -0.05, hollow: 0.2, eyeD: 0.2 }, eye: 2, size: 1.08, tired: 0.6, freckles: 0.2, brow: [2.1, 0.8], tint: 'e6c2aa' },
    outfit: wear('student', { outer: ['parka', ['5a6a52', 'b8ab92'], { f: 'wash' }], top: ['shirt', ['c9d6e4', '8aa0b8'], { p: 'gingham' }], bottom: ['jeans', ['4a5a74'], { f: 'denim wash' }], shoes: ['low', ['e2dfd8', '4a5a74']], glasses: ['glasses', ['2a2a2c'], { f: 'clear' }], bag: ['backpack', ['2f4a5a', 'd8a24a']] }) },
  // ---- those who race for money (races.js)
  // twenty six, parcels; a high-visibility vest he forgets he is wearing
  tetsu: { name: 'Tetsu', col: '#d8d48a', sex: 0, h: 0.925, hair: ['mop', '#2a201c'], gait: [0.7, 0.6, 0.6, 0.6, 0.4, 0.6, 0.5], face: { sex: 0, seed: 411, bones: { round: 0.25, earWing: 0.3, noseX: 0.1 }, shape: { fat: 0.25, jaw: 0.05, chin: -0.1, nose: 0.04, noseW: 0.15, long: -0.1, eyeD: 0.1, tilt: -0.3 }, eye: 0, size: 1.04, stubble: 0.35, tired: 0.7, brow: [2.6, 0.4], tint: 'd9ac8c' },
    outfit: wear('tetsu', { outer: ['pvest', ['2f5b4a', 'e4e06a'], { f: 'nylon' }], top: ['crew', ['8a8c90'], { f: 'wash' }], bottom: ['cargo', ['3a3f38'], { f: 'canvas' }], shoes: ['low', ['2a2a2c', 'd8d4ca']] }) },
  // thirty one, pianos; a tuning fork in the breast pocket
  rika: { name: 'Rika', col: '#e0a89a', sex: 1, h: 0.9, hair: ['bob', '#5a2a1e'], gait: [0.4, 0.5, 0.3, 0.2, 0.5, 0.3, 0.3], face: { sex: 1, seed: 422, bones: { cheekBone: 0.4, chinW: -0.15, noseX: 0.1, calm: 0 }, shape: { cheek: 0.3, hollow: 0.25, jaw: 0.05, point: 0.2, nose: 0.08, hump: 0.3, noseW: -0.12, long: 0.12, tilt: 0.1 }, eye: 1, lash: 0.45, iris: [96, 78, 52], lip: [[164, 66, 62], 0.55], brow: [1.9, 0.5], freckles: 0.35, tint: 'ebc6ae' },
    outfit: wear('rika', { outer: ['leather', ['5a3626'], { f: 'leather' }], top: ['knit', ['d8cfbc'], { f: 'wool fine' }], bottom: ['jeans', ['3d4c66'], { f: 'denim' }], shoes: ['boots', ['2c2220'], { f: 'leather' }] }) },
  // twenty four; her brother's jacket, too long in the arms
  nao: { name: 'Nao', col: '#9cc0c8', sex: 1, h: 0.875, hair: ['shag', '#1c1c22'], gait: [0.3, 0.5, 0.3, 0.7, 0.2, 0.4, 0.5], face: { sex: 1, seed: 433, bones: { eyeH2: 0.1, chinW: -0.2, eyeBag: 0.2 }, shape: { cheek: 0.25, hollow: 0.35, jaw: -0.1, point: 0.25, nose: -0.02, noseW: -0.1, long: 0.05, eyeD: 0.2, tilt: -0.15 }, eye: 2, size: 1.02, lash: 0.3, iris: [58, 48, 44], tired: 0.6, brow: [2.1, -0.3], lip: [[176, 98, 92], 0.35], tint: 'e8c8b4' },
    outfit: wear('nao', { outer: ['varsity', ['26364e', 'd8d2c4'], { f: 'wool' }], top: ['tee', ['b8bcc2'], { f: 'wash' }], bottom: ['baggy', ['2a2c30'], { f: 'denim wash' }], shoes: ['high', ['e0dbd0', '8a2f34']] }) },
  // fifty two, thirty years in a taxi; white gloves in the back pocket
  goro: { name: 'Goro', col: '#c8b48a', sex: 0, h: 0.9, hair: ['recede', '#8a8682'], gait: [0.2, 0.3, 0.2, 0.6, 0.4, 0.4, 0.4], face: { sex: 0, seed: 444, bones: { round: 0.3, earS: 0.4, noseX: 0.25, eyeBag: 0.3 }, shape: { fat: 0.45, jaw: 0.25, cheek: 0.2, nose: 0.14, noseW: 0.3, brow: 0.3, tilt: -0.7 }, eye: 3, age: 1, stubble: 0.5, stache: 0.8, brow: [3, -0.7], browCol: '6a6460', tint: 'cfa283' },
    outfit: wear('goro', { outer: ['cardi', ['5c4a3a'], { f: 'wool rib' }], top: ['shirt', ['eceae2']], neck: ['tie', ['2a3a5a']], bottom: ['slacks', ['2c2e36']], shoes: ['loafer', ['221c1a'], { f: 'leather' }] }) },
  // forty five, closes companies; a very good coat
  ishida: { name: 'Ishida', col: '#a8aeb8', sex: 0, h: 0.96, hair: ['sidepart', '#4c4a4c'], gait: [0.2, 0.5, 0.1, 0.1, 0.1, 0.2, 0.4], face: { sex: 0, seed: 455, bones: { rect: 0.3, cheekBone: 0.35, chinBone: 0.2, calm: 0.05 }, shape: { hollow: 0.55, cheek: 0.3, jaw: 0.12, chin: 0.15, nose: 0.12, hump: 0.2, noseW: -0.08, long: 0.3, brow: 0.2, tilt: 0 }, eye: 1, age: 0.75, iris: [82, 84, 86], brow: [2.2, 0.2], tired: 0.5, tint: 'dcb69c' },
    outfit: wear('ishida', { outer: ['coat', ['25272d'], { f: 'cashmere wool' }], top: ['shirt', ['e6e8ec']], bottom: ['slacks', ['25272d']], shoes: ['loafer', ['17140f'], { f: 'leather' }] }) },
  // Mio's aunt, the guest house by the sea
  aunt: { name: 'Aunt', col: '#e0c890', sex: 1, h: 0.845, hair: ['bob', '#6a605a'], gait: [0.5, 0.3, 0.5, 0.4, 0.6, 0.4, 0.4], face: { sex: 1, seed: 334, shape: { point: 0.3, jaw: -0.1, cheek: 0.4, hollow: 0.3, nose: -0.05, tip: 0.25, tilt: -0.3 }, eye: 2, age: 0.95, freckles: 0.9, brow: [1.7, 0.4], browCol: '5a4a40', lip: [[184, 96, 84], 0.5], tint: 'cf9f80' },
    outfit: wear('aunt', { top: ['shirt', ['3f7f9a', 'e8e4da'], { p: 'stripe', f: 'wash' }], bottom: ['slacks', ['d8ccb0'], { f: 'wash' }], shoes: ['clog', ['8a5a3a']], hat: ['bucket', ['dcc48a', 'b8432f'], { f: 'wash' }] }) },
  mori: { name: 'Dr. Mori', col: '#a8c8c0', sex: 0, h: 0.94, hair: ['recede', '#77706a'], gait: [0.4, 0.3, 0.4, 0.5, 0.4, 0.3, 0.3], face: { sex: 0, seed: 345, shape: { long: 0.25, jaw: 0, nose: 0.14, hump: 0.2, noseW: 0.05, tilt: -0.5, cheek: 0.1 }, eye: 0, age: 0.65, stubble: 0.35, brow: [2.4, 0.2], tired: 0.6, tint: 'd8ae92' },
    outfit: wear('mori', { outer: ['cardi', ['4a6660'], { f: 'wool' }], top: ['shirt', ['e4e2da'], { f: 'wash' }], bottom: ['slacks', ['7a6a54'], { f: 'cord' }], shoes: ['low', ['8a8478', 'e8e2d4'], { f: 'wash' }], glasses: ['glasses', ['6a5a48'], { f: 'clear oval' }] }) },
  // the shop girl, the woman in the yellow vest, the man in the dressing gown
  girl: { name: 'Shop girl', col: '#e8b0a0', sex: 1, h: 0.875, hair: ['layers', '#7a3f2a', '#c8743a'], gait: [0.5, 0.5, 0.5, 0.4, 0.5, 0.5, 0.3], face: { sex: 1, seed: 356, bones: { round: 0.3, noseV: 0.3, eyeS: 0.2 }, shape: { fat: 0.15, cheek: 0.1, nose: -0.1, tip: 0.25, point: 0.2, tilt: 0.1 }, eye: 2, size: 1.08, lash: 0.5, brow: [1.9, 0.2], freckles: 0.6, blush: 0.4, lip: [[196, 90, 84], 0.55], pierce: ['nose'], tint: 'e6bea6' },
    outfit: wear('girl', { outer: ['vest', ['7a4a5a', 'e8d8b8'], { p: 'argyle', f: 'wool' }], top: ['shirt', ['f0ead8'], { f: 'wash' }], bottom: ['baggy', ['5c6b7e'], { f: 'denim wash' }], shoes: ['mary', ['2a1f1e'], { f: 'leather' }] }) },
  woman: { name: 'Woman in a yellow vest', col: '#e8d870', sex: 1, h: 0.87, hair: ['bun', '#5a4438'], gait: [0.4, 0.4, 0.3, 0.4, 0.4, 0.3, 0.4], face: { sex: 1, seed: 367, bones: { round: 0.3, chinW: -0.25, noseX: -0.2 }, shape: { fat: 0.3, cheek: 0.2, jaw: -0.2, point: 0.2, nose: -0.08, noseW: -0.05, tip: 0.2, tilt: -0.3, long: -0.15 }, eye: 1, size: 1.05, lash: 0.3, age: 0.7, tired: 0.4, brow: [1.6, -0.2], browCol: '5a463a', blush: 0.35, lip: [[188, 98, 92], 0.45], tint: 'e2bca4' },
    outfit: wear('woman', { outer: ['pvest', ['e8c820']], top: ['hoodie', ['6a7480']], bottom: ['slacks', ['3f4450']], shoes: ['low', ['5a6a7a', 'e0e0dc']] }) },
  patient: { name: 'Man in a dressing gown', col: '#c0b8a8', sex: 0, h: 0.92, hair: ['recede', '#a8a29a'], face: { sex: 0, seed: 378, shape: { fat: 0.3, hollow: 0.4, noseW: 0.3, jaw: 0.2, tilt: -0.7 }, eye: 3, age: 1.1, stubble: 0.8, tired: 0.9, brow: [2.8, -0.8], tint: 'd2a388' },
    outfit: wear('patient', { outer: ['coat', ['6a4a50'], { f: 'wool' }], top: ['tee', ['e2ded4']], bottom: ['sweat', ['8a9098']], shoes: ['clog', ['9a9488']] }) },
  // those who only sit there: the square at night, the circle in the ward, the queue at the van
  // two on their round
  cop1: { name: '', sex: 0, h: 0.95, hair: ['crop', '#1e1c1c'], gait: [0.5, 0.4, 0.4, 0.4, 0.3, 0.4, 0.5], face: { sex: 0, seed: 455, eye: 3, brow: [2.6, 0], tint: 'd8ac90' }, outfit: wear('cop1', { outer: ['pvest', ['26304a']], top: ['shirtc', ['8fa8c8']], bottom: ['slacks', ['26304a']], shoes: ['low', ['1c1c1e', '1c1c1e']], hat: ['cap', ['26304a']] }) },
  cop2: { name: '', sex: 1, h: 0.89, hair: ['pony', '#241c1c'], gait: [0.5, 0.4, 0.4, 0.4, 0.3, 0.4, 0.5], face: { sex: 1, seed: 466, eye: 1, brow: [2, 0], tint: 'e4bca2' }, outfit: wear('cop2', { outer: ['pvest', ['26304a']], top: ['shirtc', ['8fa8c8']], bottom: ['slacks', ['26304a']], shoes: ['low', ['1c1c1e', '1c1c1e']], hat: ['cap', ['26304a']] }) },
  // the man with the bean buns
  stall: { name: '', sex: 0, h: 0.9, hair: ['crop', '#8f8a84'], gait: [0.4, 0.4, 0.3, 0.5, 0.4, 0.4, 0.4], face: { sex: 0, seed: 389, shape: { fat: 0.25, jaw: 0.2, noseW: 0.25, tilt: -0.5 }, eye: 3, age: 1, stubble: 0.5, brow: [2.8, -0.5], tint: 'd0a080' }, outfit: wear('stall', { outer: ['vest', ['2b3c63']], top: ['ls', ['e8e4da']], bottom: ['slacks', ['3a3f4a']], shoes: ['clog', ['3a3a3c']], hat: ['bandana', ['f2efe6']] }) },
  x1: { name: '', sex: 1, h: 0.87, hair: ['long', '#2a2024'], face: { sex: 1, seed: 401, eye: 1, lash: 0.6, blush: 0.4, tint: 'eac4ae' }, outfit: wear('x1', { outer: ['bomber', ['2a2a30', 'b04a6a']], top: ['tee', ['e8e4dc']], bottom: ['baggy', ['3a3a44']], shoes: ['plats', ['1c1c20', 'e8e4dc']] }) },
  x2: { name: '', sex: 0, h: 0.94, hair: ['twoblock', '#c8b088', '#e8dcb8'], face: { sex: 0, seed: 412, eye: 0, brow: [2.2, 0.4], tint: 'dfb698' }, outfit: wear('x2', { outer: ['hoodie', ['a8483a', 'e8dcc4'], { f: 'wash' }], bottom: ['cargo', ['5a5a48']], shoes: ['skate', ['2a2a2c', 'e8e4dc']] }) },
  x3: { name: '', sex: 1, h: 0.86, hair: ['bob', '#7a8fb8', '#b8c8e4'], face: { sex: 1, seed: 423, eye: 2, lash: 0.5, blush: 0.5, tint: 'ebc6b0' }, outfit: wear('x3', { outer: ['cardi', ['e0c8d8'], { f: 'wool' }], top: ['tee', ['3a4a6a']], bottom: ['sweat', ['6a7088']], shoes: ['low', ['f0eee8', '7a8fb8']] }) },
  x4: { name: '', sex: 0, h: 0.92, hair: ['wolf', '#1e1a1c'], face: { sex: 0, seed: 434, eye: 3, tired: 0.6, tint: 'd8ac90' }, outfit: wear('x4', { outer: ['puffer', ['3f5a6a']], top: ['tee', ['1e1e22']], bottom: ['baggy', ['2f3642'], { f: 'denim' }], shoes: ['high', ['e8e4dc', '3f5a6a']] }) },
  // only heard
  disp: { name: 'Emergency line', col: '#c0c8d0' }, station: { name: 'Announcement', col: '#c0c8d0' },
};
// who has a number in the phone
for (const k in CAST) if (CAST[k].like) CAST[k] = { ...CAST[CAST[k].like], ...CAST[k] };
// Kai's own clothes for one day (the rest of the time he wears what the player has chosen)
export const KAI = { black: wear('kaib', { outer: ['blazer', ['1b1b20']], top: ['shirt', ['eceae4']], neck: ['tie', ['17171a']], bottom: ['slacks', ['1c1c22']], shoes: ['low', ['141416', '141416']] }) };
export const CONTACTS = { coin: { name: 'Cap', col: '#7d8570' }, auntie: { name: 'Auntie', col: '#c99455' }, smile: { name: 'Good Coat', col: '#94776a' }, student: { name: 'Student', col: '#7a9cc0' }, alex: { name: 'Alex', col: '#4f8f67' }, mio: { name: 'Mio', col: '#c08a2c' }, yuna: { name: 'Yuna ♡', col: '#c74f8b' }, moth: { name: 'Moth', col: '#6d7fa8' }, tomoe: { name: 'Tomoe', col: '#b2613a' }, nene: { name: 'Nene', col: '#8c68b4' }, kurose: { name: 'Unknown number', col: '#4a5058' }, ara: { name: 'Arakawa', col: '#7a735e' }, mom: { name: 'Mum', col: '#8a6a74' }, hina: { name: 'Hina', col: '#3f8c9c' }, rei: { name: 'Rei', col: '#9a8648' }, jun: { name: 'Unknown number', col: '#5a5a60' }, father: { name: 'Dad', col: '#5a6a80' }, unknown: { name: 'Unknown number', col: '#5a5a60' } };
// What somebody looks like in certain chapters instead: { which: { who: { outfit, off, hair, face, all } } }.
// Named in the head line of a chapter (dress:mio/coat) or on the way (@dress mio coat).
//   outfit  these pieces instead of the everyday ones; all: nothing else but these; off: without these slots
const BARE = { lash: 0, shadow: null, lip: null, blush: 0.2, tired: 0.9, brow: [1.6, 0], browCol: '7a5a4c' };
export const DRESS = {
  // the funeral
  black: { alex: { all: 1, outfit: wear('alexb', { outer: ['coat', ['17171a'], { f: 'wool' }], top: ['shirt', ['e8e8e6']], neck: ['tie', ['141416']], bottom: ['slacks', ['1a1a1d']], shoes: ['skate', ['2a2a2c']] }) },
    mio: { all: 1, outfit: wear('miob', { outer: ['coat', ['1a1a1e'], { f: 'wool' }], top: ['knit', ['1e1e22'], { f: 'wool' }], bottom: ['slacks', ['17171a']], shoes: ['boot', ['1a1614'], { f: 'leather' }] }) },
    yuna: { all: 1, face: BARE, outfit: wear('yunab', { outer: ['coat', ['1a1a1e'], { f: 'wool' }], top: ['ls', ['1a1a1c']], bottom: ['slacks', ['1a1a1c']], shoes: ['plat', ['1a191d'], { f: 'leather' }] }) },
    tomoe: { all: 1, outfit: wear('tomoeb', { outer: ['coat', ['1c1c20'], { f: 'wool' }], top: ['ls', ['1a1a1c']], bottom: ['slacks', ['1a1a1c']], shoes: ['loafer', ['1a1a1c'], { f: 'leather' }] }) } },
  // Mio in the long green coat; on the last morning with the light things of summer under it
  coat: { fumi: { outfit: wear('fumic', { outer: ['coat', ['6a4a58'], { f: 'wool' }], bag: ['bag', ['3a2a28']] }) }, mio: { off: ['neck'], outfit: wear('mioc', { outer: ['coat', ['2f7a4c'], { f: 'wool' }] }) } },
  coat2: { mio: { all: 1, face: { tired: 0, freckles: 0.7, blush: 0.55, shape: { cheek: 0.2, hollow: -0.6, jaw: -0.25, point: 0.22, nose: -0.16, noseW: -0.15, tip: 0.35, eyeD: 0.1, fat: 0.28, long: -0.28, tilt: 0.2 } }, outfit: wear('mioc', { outer: ['coat', ['2f7a4c'], { f: 'wool' }], top: ['tee', ['f2ead6']], bottom: ['jeans', ['7a92ae'], { f: 'denim wash' }], shoes: ['low', ['f0eee6', 'd79a34']] }) } },
  // the winter without it
  worn: { mio: { off: ['outer', 'neck'], face: { tired: 1, blush: 0.05, tint: 'e2c4b4' }, outfit: wear('miow', { top: ['knit', ['b9ae9c'], { f: 'wool rib wash' }] }) } },
  // without the coat she has sold
  nocoat: { mio: { off: ['outer'], face: { tired: 1, blush: 0.25, tint: 'e2c4b4' }, outfit: wear('miow', { top: ['knit', ['b9ae9c'], { f: 'wool rib wash' }] }) } },
  bed: { mio: { off: ['outer', 'neck', 'shoes'], face: { tired: 1, blush: 0.05, tint: 'e2c4b4' }, outfit: wear('miow', { top: ['knit', ['b9ae9c'], { f: 'wool rib wash' }] }) }, yuna: { off: ['outer', 'shoes', 'pend'], face: BARE, hair: ['long', '#d98fae', '#5a4238'], outfit: wear('yunag', { top: ['tee', ['e8d4dc']], bottom: ['wsweat', ['8a8694']] }) } },
  leaving: { mio: { off: ['neck'], face: { tired: 1, blush: 0.1, tint: 'e4c6b4' }, outfit: wear('miol', { outer: ['parka', ['5a5f70', 'b8ab92'], { f: 'wash' }], top: ['knit', ['b9ae9c'], { f: 'wool rib wash' }] }) } },
  // well again: round, brown, freckled; the raincoat that is much too small, and June
  rainc: { mio: { all: 1, face: { tired: 0, freckles: 0.7, blush: 0.55, shape: { cheek: 0.2, hollow: -0.6, jaw: -0.25, point: 0.22, nose: -0.16, noseW: -0.15, tip: 0.35, eyeD: 0.1, fat: 0.28, long: -0.28, tilt: 0.2 } }, outfit: wear('mior', { outer: ['jacket', ['f0c82a'], { f: 'nylon satin' }], top: ['tee', ['e8e2d2']], bottom: ['jeans', ['6d86a4'], { f: 'denim wash' }], shoes: ['low', ['f0eee6', 'd79a34']] }) } },
  june: { mio: { all: 1, face: { tired: 0, freckles: 0.7, blush: 0.55, shape: { cheek: 0.2, hollow: -0.6, jaw: -0.25, point: 0.22, nose: -0.16, noseW: -0.15, tip: 0.35, eyeD: 0.1, fat: 0.28, long: -0.28, tilt: 0.2 } }, outfit: wear('mioj', { top: ['tee', ['8ba4a0', 'f0ead8'], { p: 'dots' }], bottom: ['jeans', ['6d86a4'], { f: 'denim wash' }], shoes: ['low', ['f0eee6', 'd79a34']] }) } },
  // Yuna without the pink: an old school tracksuit; later the dressing gown, her hair cut off by herself
  track: { yuna: { off: ['pend'], face: BARE, hair: ['long', '#d98fae', '#5a4238'], outfit: wear('yunat', { outer: ['track', ['7a2c38', 'e8e4da'], { p: 'side' }], top: ['tee', ['f0ece4']], bottom: ['sweat', ['7a2c38']], shoes: ['low', ['e8e6e0', '7a2c38']] }) } },
  gown: { yuna: { all: 1, face: { ...BARE, tired: 1, tint: 'e4c0aa', shape: { cheek: 0.4, hollow: 0.45, jaw: -0.28, point: 0.32, nose: -0.14, noseW: -0.2, tip: 0.35, tilt: 0.1, fat: -0.2, eyeD: 0.1 } }, hair: ['pixie', '#4a3630', '#8a5a5c'], outfit: wear('yunag', { outer: ['cardi', ['8f7f9c'], { f: 'wool' }], top: ['tee', ['e0dcd6']], bottom: ['wsweat', ['6a6672']], shoes: ['clog', ['c8bcc0']] }) } },
  go: { yuna: { all: 1, face: { ...BARE, tired: 0.5, blush: 0.35 }, hair: ['pixie', '#4a3630', '#8a5a5c'], outfit: wear('yunas', { outer: ['zip', ['c8b4d8']], top: ['tee', ['f4ecee', 'e98bb4'], { g: [['heart', 'e98bb4', 'chest']] }], bottom: ['wsweat', ['5a5a66']], shoes: ['low', ['f0f0ee', 'e98bb4']] }) } },
  // Alex on the ground, in the clinic, on the platform: bruise 1 fresh, 2 yellow and green
  hurt: { alex: { off: ['hat'], face: { bruise: 1, tired: 0.8 }, outfit: wear('alexh', { outer: ['jacket', ['4a4a44'], { f: 'wash' }] }) } },
  ward: { alex: { off: ['hat', 'outer', 'shoes'], face: { bruise: 1, tired: 0.8 }, outfit: wear('alexw', { top: ['tee', ['c8d8d8']] }) } },
  trip: { alex: { off: ['hat'], face: { bruise: 2, tired: 0.6 }, outfit: wear('alexs', { outer: ['hoodie', ['5a6a7a']], shoes: ['skate', ['c9c2b2', '3c5a48'], { f: 'suede' }] }) } },
  // Alex again in the summer, brown from outside
  home: { alex: { off: ['hat', 'outer'], face: { tired: 0.15, tint: 'dfb08c' }, outfit: wear('alexhome', { top: ['tee', ['e8e2d2', '3c5a48'], { g: [['racing', '3c5a48', 'chest']], f: 'wash' }] }) } },
  // Jun: without his coat in the rain; without shoes; with an apron, on a stool
  low: { jun: { off: ['shoes'], face: { tired: 1, stubble: 0.95, tint: 'c99a80' }, hair: ['shag', '#1a1718'], outfit: wear('junl', { outer: ['blazer', ['4a4a4c'], { f: 'wash' }] }) } },
  cook: { jun: { off: ['outer'], face: { tired: 0.3 }, outfit: wear('junc', { outer: ['vest', ['f0ece2']], top: ['shirt', ['f0eee8']], shoes: ['clog', ['3a3a3c']] }) } },
  // Nene in a school uniform that fits her
  school: { nene: { all: 1, face: { tired: 0 }, hair: ['pony', '#5a3b2c'], outfit: wear('nenes', { outer: ['blazer', ['2a3450']], top: ['shirt', ['f4f2ec']], neck: ['tie', ['7a2c38']], bottom: ['slacks', ['5a5f6a']], shoes: ['loafer', ['3a2620'], { f: 'leather' }] }) } },
  // Hina at the concert; at home in June
  concert: { hina: { off: ['outer'], outfit: wear('hinac', { top: ['shirt', ['f6f4ee']], bottom: ['slacks', ['1e2028']], shoes: ['mary', ['1a1a1c'], { f: 'leather' }] }) } },
  june2: { hina: { all: 1, outfit: wear('hinaj', { top: ['tee', ['e8c46a', '37476a'], { g: [['star', '37476a', 'chest']] }], bottom: ['jeans', ['6d86a4'], { f: 'denim wash' }], shoes: ['low', ['e8e6e0', '37476a']] }) } },
  // a new cap; the boss of the night shift at the fish market
  new: { coin: { off: ['hat'], outfit: wear('coinn', { hat: ['cap', ['8a3a34', 'e8e2d4']] }) } },
  boss: { x4: { all: 1, face: { age: 1, stubble: 0.5, tint: 'c89878' }, hair: ['crop', '#6a625c'], outfit: wear('x4b', { outer: ['vest', ['2f5a7a']], top: ['ls', ['e4e0d4']], bottom: ['cargo', ['3a4650']], shoes: ['boot', ['2c3a34'], { f: 'rubber' }], hat: ['banda', ['e8e4da', '37476a']] }) } },
};
