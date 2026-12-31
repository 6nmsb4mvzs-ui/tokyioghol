// The people in the adverts, photographed in the game's own studio (studio.js): all of them grown
// up and made up. Clothes as in wear/start.js: [cut, colours, { p, g, f }].
const Z = Number(process.env.SIZE || 1), px = (v) => Math.round(v * Z);
const P = (o) => ({ yaw: 0, pitch: 3, fov: 14, ground: 0.42, n: 64, key: [-38, 38, 0.4, 2.3, '#fff2e4'], sky: [0.75, '#f4f4ff'], amb: 1.05, rim: [160, 40, 1.5, '#ffffff'], env: 0.25, ...o, w: px(o.w || 760), h: px(o.h || 1240), thing: { t: 'person', ...o.thing } });
const F = {
  aoi: { sex: 1, face: 0, hair: ['bob', '#2a1c18'], h: 0.88 },
  rin: { sex: 1, face: 2, hair: ['long', '#4a2c1e'], h: 0.9 },
  noa: { sex: 1, face: 5, hair: ['longpart', '#6a4430'], h: 0.9 },
  emi: { sex: 1, face: 17, hair: ['bun', '#3a241c'], h: 0.89 },
  yui: { sex: 1, face: 16, hair: ['pony', '#1e1614'], h: 0.88 },
  mai: { sex: 1, face: 18, hair: ['layers', '#2a1c18'], h: 0.9 },
  haru: { sex: 0, face: 8, hair: ['twoblock', '#1e1614'], h: 0.96, tint: 'e4c2aa' },
  ren: { sex: 0, face: 13, hair: ['sidepart', '#2c1c14'], h: 0.95, tint: 'e4c2aa' },
  daiki: { sex: 0, face: 10, hair: ['crop', '#1c1412'], h: 0.96, tint: 'deb89e' },
  jun: { sex: 0, face: 14, hair: ['curtain', '#3a2418'], h: 0.95, tint: 'e4c2aa' },
};
const who = (n, o) => ({ ...F[n], look: [0, 1.52, 9], mood: 'soft', ...o });
const top = (n) => (F[n].sex ? 1.66 : 1.78);
// crop: [height of the middle, metres shown]
const FULL = (n, pose, wear, o = {}, k = {}) => P({ thing: who(n, { pose, wear, ...o }), crop: [top(n) / 2 - 0.02, top(n) + 0.16], w: 720, h: 1300, ...k });
const HALF = (n, pose, wear, o = {}, k = {}) => P({ thing: who(n, { pose, wear, ...o }), crop: [top(n) - 0.43, 1.02], w: 800, h: 1000, ...k });
const HEAD = (n, wear, o = {}, k = {}) => P({ thing: who(n, { pose: 'stand', wear, ...o }), crop: [top(n) - 0.2, 0.62], w: 900, h: 900, yaw: -12, ...k });
const MIC = { t: 'solid', list: [['cyl', '#17171a', [0.011, 0.008, 0.15, 24], [0, 0, 0]], ['ball', '#b8bac0', [0.021, 24, 16], [0, 0.088, 0], [0, 0, 0], { r: 0.35, m: 0.9 }], ['cyl', '#8d9098', [0.0205, 0.0205, 0.007, 24], [0, 0.082, 0], [0, 0, 0], { r: 0.3, m: 1 }]] };
module.exports = {
  // UNIQLO: soft plain layers
  knit: FULL('aoi', 'hip', [['knit', ['b5523c'], { f: 'wool rib' }], ['slacks', ['e2d8c6']], ['loafer', ['3a241c'], { f: 'leather' }]]),
  knitm: FULL('haru', 'pockets', [['knit', ['2f4a5e'], { f: 'wool rib' }], ['slacks', ['8d8272']], ['low', ['ece8e0'], { f: 'leather' }]]),
  // GU: denim from head to toe
  denim: FULL('noa', 'pockets', [['tee', ['f2efe8']], ['jacket', ['5c7690'], { f: 'denim wash' }], ['baggy', ['46607c'], { f: 'denim wash' }], ['low', ['f0ece4'], { f: 'leather' }]]),
  gum: FULL('jun', 'stand', [['hoodie', ['b9b2a4']], ['varsity', ['2c4436', 'e6dfd0']], ['baggy', ['2a2c30'], { f: 'denim wash' }], ['skate', ['1c1c1e'], { f: 'suede' }]]),
  // H&M, ZARA: long coats
  hm: FULL('mai', 'stand', [['shirt', ['f0ede6']], ['slacks', ['2a2624']], ['coat', ['b08a5e'], { f: 'wool' }], ['boot', ['1a1614'], { f: 'leather' }]]),
  zara: FULL('emi', 'hip', [['knit', ['1c1a1c']], ['slacks', ['1a1a1e']], ['coat', ['1d1c20'], { f: 'wool' }], ['boot', ['121214'], { f: 'leather' }]], { mood: '', fx: { smile: 0 } }),
  zaram: FULL('ren', 'pockets', [['shirt', ['e9e6e0']], ['slacks', ['232327']], ['coat', ['4a463f'], { f: 'wool' }], ['loafer', ['141214'], { f: 'leather' }]], { mood: '', fx: { smile: 0 } }),
  // WEGO: the colours of Harajuku; BEAMS: neat and easy
  wego: FULL('yui', 'peace', [['crew', ['d98aa8']], ['cargo', ['c6bda8']], ['plats', ['f2eee8'], { f: 'leather' }], ['beanie', ['8fb7c9'], { f: 'wool' }]], { mood: 'smile', fx: { smile: 0.7 } }),
  beams: FULL('ren', 'arms', [['shirt', ['cfdbe6'], { p: 'stripe' }], ['cardi', ['3d4a3a'], { f: 'wool' }], ['slacks', ['c9b896']], ['loafer', ['4a2c1c'], { f: 'leather' }]]),
  // THE NORTH FACE: down against the cold
  puffer: HALF('noa', 'pockets', [['knit', ['e8e2d6'], { f: 'wool rib' }], ['puffer', ['d39a2a', '17171a']], ['slacks', ['2a2a2e']], ['beanie', ['26262a'], { f: 'wool' }]]),
  pufferm: HALF('daiki', 'arms', [['crew', ['3a3c40']], ['puffer', ['27425a', '14161a']], ['cargo', ['3a3a34']]]),
  // the hairdresser, the glasses
  hair1: HEAD('mai', [['tee', ['ece6dc']]], { hair: ['layers', '#8a5a3c', '#b98860'] }),
  hair2: HEAD('aoi', [['tee', ['3a3634']]], { hair: ['bob', '#1e1412'], fx: { smile: 0.1 } }, { yaw: 14 }),
  hairm: HEAD('haru', [['tee', ['2a2a2e']]], { hair: ['twoblock', '#17110f'] }, { yaw: 14 }),
  jins: HEAD('ren', [['shirt', ['dfe6ec']]], { fx: { smile: 0.4 } }),
  zoff: HEAD('noa', [['knit', ['e6c65a'], { f: 'wool' }]], { fx: { smile: 0.6 } }),
  // karaoke, sport, language school, telephone, a home of one's own
  sing: HALF('rin', 'smoke', [['tee', ['f2efe8']], ['bomber', ['b63a4a', '1c1a1e']], ['jeans', ['2f3c4e'], { f: 'denim wash' }]], { mood: 'smile', fx: { smile: 0.5, jaw: 0.5 }, mic: MIC, steps: 180 }),
  singm: HALF('jun', 'dance', [['shirtss', ['e8d9a8'], { p: 'stripe' }], ['jeans', ['26303c'], { f: 'denim wash' }]], { mood: 'laugh', fx: { smile: 0.8, jaw: 0.35 } }),
  gym: HALF('yui', 'hip', [['tank', ['2f3338']], ['sweat', ['1f2226']]], { mood: 'smile', fx: { smile: 0.5 } }),
  gymm: HALF('daiki', 'arms', [['tank', ['d8d6d0']], ['shorts', ['1f2226']]], { fx: { smile: 0.1 } }),
  ecc: HALF('emi', 'arms', [['shirt', ['f4f2ee']], ['blazer', ['27364e'], { f: 'wool' }], ['slacks', ['27364e']]], { mood: 'smile', fx: { smile: 0.6 } }),
  phone: HALF('aoi', 'call', [['shirt', ['f3efe6']], ['cardi', ['c2554a'], { f: 'wool' }], ['midi', ['3a3e46']]], { phone: '#d8dade', mood: 'smile', fx: { smile: 0.6 } }),
  phonem: HALF('haru', 'call', [['crew', ['e9e6df']], ['slacks', ['3a4654']]], { phone: '#2a2c32', mood: 'smile', fx: { smile: 0.5 } }),
  home: HALF('noa', 'hip', [['shirtc', ['f0ead8']], ['cardi', ['7d9a7a'], { f: 'wool' }], ['midi', ['d8c8a8']]], { mood: 'smile', fx: { smile: 0.6 } }),
  // the film poster
  film1: HALF('emi', 'stand', [['shirt', ['cfc8bc']], ['coat', ['3a3f4a'], { f: 'wool' }]], { mood: 'sad', fx: { smile: 0 }, eyes: [0.5, 0], look: [6, 1.5, 6] }, { key: [-62, 30, 0.4, 3.0, '#ffd9b0'], amb: 0.45, sky: [0.5, '#a8c0ff'], rim: [140, 25, 3, '#9ab8ff'] }),
  film2: HALF('ren', 'pockets', [['crew', ['2a2a2c']], ['coat', ['4a4038'], { f: 'wool' }]], { mood: '', fx: { smile: 0 }, eyes: [-0.5, 0], look: [-6, 1.6, 6] }, { key: [62, 30, 0.4, 3.0, '#ffd9b0'], amb: 0.45, sky: [0.5, '#a8c0ff'], rim: [-140, 25, 3, '#9ab8ff'] }),
};
