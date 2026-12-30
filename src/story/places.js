// Where the story happens. A place is a small stage: a point on the ground (or in a room), the
// way its front faces (where the camera has room), the things put there for a scene, and where
// everybody stands when that is not what the scene's form says. The spots were looked for in the
// finished city (free ground, a wall behind, a view), so they are plain numbers here.
//   x, y, z, yaw    the stage; yaw: from the back to the front
//   room [x, z]     it lies in the room whose door is nearest to this point
//   door [x, z]     it lies outside this door, facing away from it (out: how far)
//   at [x, z], r    where the player has to go, and how near
//   set             [kind, options, x, z, yaw, y] things of props.js in the frame of the stage
//   marks           { form: { kai | 0 | 1 ..: [x, z, yaw, y] } }
//   studio          a room of its own under the ground, where the city's rooms do not fit
//   name            what the map and the messages call it
import { MOTH } from './moth.js';
import { CORNERS } from './corners.js';
const S = (x, y, z, yaw, o = {}) => ({ x, y, z, yaw, ...o });
const PI = Math.PI;

export const PLACES = {
  // ---- act 1
  wake: S(372.4, 0.29, -1315, 1.57, { name: 'Kita-Futō', lamp: ['#9fd0ff', 2.4] }),
  yanaka: S(114.2, 5.63, -1061, 1.57, { name: 'Small shrine, Yanaka', r: 9, set: [['slab', { w: 2.3 }], ['teas', {}, 0.6, -0.12, 0, 0.16], ['lamp', { x: 0.35, y: 2.45, z: -0.35, c: '#ffb070', i: 9, r: 6 }]] }),
  yanakafood: S(43, 10.32, -1061.6, 4.71, { name: 'The bun stall, Yanaka', r: 8, set: [['yatai', {}, -0.1, -1.5]], marks: { side: { stall: [-0.15, -2.12, 0], 0: [0.42, 0.1, -1.0], kai: [-0.45, 0.2, 1.0] } } }),
  flat: { home: 1, name: 'Your flat, Kōenji', set: [['plant', {}, 0.5, -0.5]] },
  aquarium: S(-532.4, 3.16, -752, -1.57, { name: 'The Aquarium', r: 11, set: [['screen', {}, 0, -2.55], ['vent', {}, 0, -0.15], ['slab', {}, -1.9, -0.3], ['slab', {}, 1.9, -0.3]], marks: { ring: { 0: [-0.95, 0.35, 1.1], 1: [0.95, 0.5, -1.2], 2: [0.15, -0.1, 0.1, 0.22], kai: [0.2, 1.25, 2.9] }, standsit: { 0: [0, -0.1, 0, 0.22], 1: [0.25, 0.75, 3.0], kai: [-1.0, 0.75, 2.3], mio: [1.25, 1.0, -2.3] } } }),
  florist: { room: [-239.3, -683], x: -244.8, z: -678, yaw: 0, name: 'Night florist', set: [['buckets']], marks: { face: { 0: [0.15, -0.55, 0.1], kai: [-0.25, 0.75, 3.0] } } },
  floristout: { door: [-239.3, -683], out: 0.35, side: 2.2, name: 'Night florist', set: [['slab'], ['buckets', { out: 1 }, 0, -0.1]] },
  floristcar: { car: 1, near: [-235, -683], kind: 'every', name: 'The delivery van' },
  hostfront: S(-397, 1.91, -195.5, 4.71, { name: 'Club Ace of Hearts', set: [['tributes']] }),
  hostcurb: S(-397, 1.91, -195.5, 4.71, { name: 'Club Ace of Hearts', set: [['slab', {}, 0, -0.2]] }),
  bridge: S(-47.88, 7.57, 215, 1.57, { name: 'Footbridge, Roppongi', r: 7 }),
  deliv1: { door: [-252.2, 636.6], name: 'Second door on the left, Ebisu', r: 4, set: [['pairs', { n: 4 }, 0, -1.95, 0, 0.03]] },
  deliv1b: { like: 'deliv1', set: [['pairs', { n: 1 }, 0, -1.95, 0, 0.03]] },
  deliv2: { door: [-647.3, 776.7], name: 'The house by the river, Naka-Meguro', r: 4 },
  deliv3: { door: [206.9, 428.8], name: 'The tall building, Roppongi', r: 4 },
  laundry: { room: [-1078.1, -777.3], x: -1082.3, z: -778.4, yaw: 3.14, name: 'Wash House Clover', set: [['washer', {}, 0, -1.3], ['bench', {}, 0, 0]], r: 4 },
  clubfront: S(-242.5, 0.28, 103.8, 3.14, { name: 'Undertow, Shibuya' }),
  club: { room: [-238.1, 115.8], x: -248.9, z: 110.7, yaw: 1.57, name: 'Undertow', crowd: 1.75, fill: 1.9 },
  clubside: S(-276.9, 0.43, 140, 4.71, { name: 'Behind the club', set: [['slab', {}, 0, -0.1]] }),
  shibuyast: S(-639.3, 0.14, 116, 1.57, { name: 'Shibuya station', r: 9 }),
  yoyogi: S(-1040, 0.14, -60, 0, { name: 'Yoyogi Park', r: 12, open: 1 }),
  // ---- between
  shopstreet: S(-755.5, 4.77, -165.5, 4.71, { name: 'Harajuku' }),
  clothes: { door: [-698.6, -152.2], name: 'The second-hand shop', r: 8 },
  booth2: S(-771.3, 4.72, -162.5, 1.57, { name: 'Photo booth, Harajuku', set: [['photobooth', {}, 0, -0.3]], marks: { side: { 0: [-0.21, 0.2, 0.12], kai: [0.21, 0.25, -0.12] } } }),
  office: { door: [-773, -427.2], name: 'Office tower, Nishi-Shinjuku', r: 16 },
  lovehotel: { door: [-495.3, 73.2], name: 'Hotel on the hill, Shibuya', r: 16 },
  roadside: S(-240.9, 1.74, 601.9, 2.36, { name: 'The crossing, Ebisu', r: 16, set: [['roadside', {}, 0, -0.35]] }),
  hospital: { door: [180.7, -701.4], name: 'Night ward, Hongō', r: 16, marks: { three: { 0: [0.4, 0.75, -2.7], 1: [0, -0.3, 0.1], kai: [-0.65, 0.85, 2.6] } } },
  mothmeet: S(427, 2.09, -729, 0, { name: 'Akihabara' }),
  arcadef: { room: [464.8, -788.9], x: 469.15, z: -790.2, yaw: 3.1416, name: 'The arcade, Akihabara', r: 5, fill: 0.5, marks: { side: { 0: [0.27, 0.12, 0.1], kai: [-0.55, 0.02, -0.25] } } },
  licence: S(432.5, 3.48, -780.4, 0, { name: 'The licence office', r: 7, set: [['office', { w: 3.32 }, 0.73, -1.12]] }),
  shrine: S(693, 0.14, -1048, 0, { name: 'The temple, Asakusa', r: 9, set: [['slab', {}, -1.1, -0.1]], marks: { ring: { 0: [0.85, -0.05, -0.9], 1: [0.25, -0.5, -0.2], 2: [-1.1, 0.1, 0.7], 3: [1.25, 0.75, -1.7], kai: [-0.15, 1.05, 2.9] } } }),
  // ---- act 2
  fumi: { home1: 1, room: [-972.2, 236.2], x: -972.4, z: 242.65, yaw: 0, name: "Fumi's house, Shimokitazawa", r: 5, set: [['bowls', {}, 0, 0.25], ['tintable', {}, 0.12, 0.02]], marks: { table: { 1: [0, -0.62, 0], 0: [-0.92, 0.25, 1.5], kai: [0.88, 0.25, -1.5] }, face: { 0: [0.45, -0.1, -1.2], kai: [-0.5, 0, 1.25] } } },
  fumiroom: { door: [-972.2, 236.2], out: 0.5, side: 1.9, name: "Fumi's front step", r: 6, set: [['slab', {}, 0, -0.12], ['tin', {}, 0.95, -0.1]] },
  lounge: { room: [-270.5, -132.6], x: -265.7, z: -134.6, yaw: 1.57, name: 'Aurum, Akasaka', set: [['lounge', {}]], r: 4 },
  carspot: { car: 1, near: [-268, -146], kind: 'crown', seed: 8, name: 'The black car', stage: S(-269.7, 0.17, -145.5, 4.71) },
  port: S(1161, 0.14, 901, 0, { name: 'Container terminal, Ōi', r: 18 }),
  portbox: S(1161, 0.14, 901, 0, { name: 'The box', r: 2.4, set: [['crate', {}, 0, -0.3]] }),
  garage: S(418.5, 0.93, 100.8, 0, { name: 'Garage, Ginza', r: 16 }),
  van: S(31, 0.14, -414.5, 0, { name: "Tomoe's van, Central Park", r: 9, set: [['soup', {}, 0, -0.35]], cars: [['hiace', 2, 0, -2.3, 1.5708]], marks: { van: { 0: [-0.22, -0.84, 0.05], 1: [1.35, 0.4, -1.5], 2: [-1.05, 0.45, 1.6], kai: [0.25, 0.85, 3.0] }, fall: { kai: [0, 1.35, 1.57], 0: [0.45, 0.95, 0.2], 1: [-0.35, 1.95, 2.6] } } }),
  river: S(982, 0.16, -940, 1.5, { name: 'The canal wall, Kiba', r: 10, set: [['marks', { n: 5 }, 0, -2.4], ['bench', {}, 1.75, -0.7, -0.5], ['wall', {}, -2.6, 0.1]], marks: { three: { 0: [-0.55, 0.15, 1.2], 1: [1.65, -0.6, -0.5], kai: [0.35, 0.95, 2.4] }, ledge: { 0: [-2.85, 0.05, 0, 0.72], kai: [-2.35, 0.05, 0, 0.72] } } }),
  hostclub: { room: [-407.3, -196.1], x: -417.4, z: -193.6, yaw: 1.57, name: 'Club Ace of Hearts', r: 4, set: [['lounge', { three: 1, c: '#2a2140', lamp: '#d9a0ff' }]], marks: { tablechairs3: { kai: [-0.98, 0, 1.45], 0: [0.98, 0.3, -1.5], 1: [0.98, -0.32, -1.4] } } },
  vent: { like: 'aquarium', r: 6 },
  skatepark: S(-1226, 8, -867, 0, { name: 'The skatepark', r: 9, ground: 1 }),
  netcafe: { room: [-449.3, -164.6], x: -443.3, z: -167.1, yaw: 1.57, name: 'Net Room Wisteria', r: 5, set: [['counter', {}, 0, -0.35]] },
  booth: { room: [-449.3, -164.6], x: -437, z: -167.1, yaw: 4.71, name: 'Booth 40', r: 3.2, set: [['booth', {}]], marks: { booth: { 0: [0.15, -0.15, 1.57, 0.09], kai: [0.75, 1.15, 2.9] } } },
  netfront: S(-469.7, 10.01, -174, 1.57, { name: 'Outside the net room' }),
  temple: S(335, 0.14, 663.4, 0, { name: 'The temple, Shiba Park', r: 7, set: [['altar', {}, 0, -1.95], ['chairs', { snow: 1 }, 0, 1.75]], marks: { row: { kai: [-0.1, 0.55, 3.14], 0: [0.65, 0.6, 3.14], 1: [1.4, 0.65, -3.0], 2: [-0.95, 0.65, 3.0], 3: [0.05, -0.75, 0] } } }),
  templegate: S(339.6, 0.14, 761.8, Math.PI, { name: 'The gate', r: 6, marks: { face: { 0: [0, -0.18, 0.1, 0.27, 0], kai: [-0.5, 1.1, 2.72] } } }),
  alley: S(-410.3, 4.78, -719.5, 1.57, { name: 'Kabukichō', lamp: ['#ff7ab0', 1.6] }),
  tomoeroom: { home1: 1, studio: 'room', by: [-275.3, 1262.2], name: "Tomoe's flat, Togoshi", set: [['bed', { two: 1 }, -0.95, -0.55]], marks: { bed: { kai: [-1.15, -0.55, 1.57, 0.4], 0: [-1.3, 0.27, 3.14, 0.46], 1: [-0.45, 0.31, 3.14, 0.46] }, window: { kai: [0.95, -1.15, 3.14], 0: [1.45, -1.1, 3.1] } } },
  corridor: { studio: 'corridor', deep: 12, by: [-275.3, 1262.2], name: '', marks: { solo: { kai: [0, 2.2, 3.14], moth: [0, -4.4, 0] } } },
  // ---- act 3
  warm1: S(899.6, 1.44, -963, -1.57, { name: 'Behind the bread factory, Kiba', set: [['grille', {}, 0, -0.6]] }),
  warm2: S(872, 0.91, 38.5, 1.57, { name: 'The drinks machine, fish market', set: [['vending', {}, 0, -0.35]], marks: { side: { 0: [-0.36, 0.3, 0.32], kai: [0.36, 0.3, -0.32] } } }),
  warm3: S(120.4, 4, -1043, 1.57, { name: 'The long wall, Yanaka', marks: { side: { kai: [-0.36, 0, 0.12], 0: [0.36, 0, -0.1] } } }),
  warm4: S(719.8, 0.14, -1000.5, 1.57, { name: 'Behind the bath house, Asakusa', set: [['slab', {}, 0, -0.1], ['bathdoor', {}, 1.35, -0.62]], marks: { three: { 0: [1.35, 0.1, -0.7], 1: [-0.36, 0, 0.3], kai: [0.32, 0, 0.35] } } }),
  seijo: { door: [-1300.5, 966.5], out: 5.2, name: 'Your parents’ house, Seijō', r: 9, set: [['house', {}, 0, -5.1], ['gate', {}, 0, -1.0]], marks: { solo: { kai: [0, 0, 3.14] } } },
  seijowin: { home1: 1, studio: 'dining', by: [-1300.5, 966.5], name: 'Seijō', marks: { dinner: { 0: [0, -0.9, 0, 0.45], 1: [1.0, -0.15, -1.57, 0.45], 2: [-1.0, -0.15, 1.57, 0.45], kai: [0.4, 5.2, 3.14] } } },
  seijoside: S(-1280.8, 16.11, 951, 4.71, { name: 'Seijō' }),
  seijocorner: S(-1323.2, 18.86, 939, 4.71, { name: 'Seijō', set: [['slab', {}, 0, -0.1], ['postbox', {}, -1.35, -0.1]] }),
  arcade: S(-381.8, 1.61, -664, 1.57, { name: 'Under the arcade, Kabukichō' }),
  flatcar: { car: 1, near: [-1150, -1025], kind: 'probox', seed: 1, name: 'The old van' },
  canal: S(804, 0.14, 598, -1.51, { name: 'The canal, Shibaura', r: 20, lamp: ['#ffc890', 3], marks: { lie2: { 0: [0.1, 0, 1.57], 1: [1.5, 0.25, -1.4], kai: [-1.7, 0.9, 1.9] } } }),
  clinic: { room: [-259, 1208.9], x: -261, z: 1214.6, yaw: 0, name: 'Aoki Clinic, Togoshi', r: 16, set: [['bed', { c: '#7f9c9a' }]], marks: { bedward: { 0: [-0.2, 0, 1.57, 0.4], 1: [0.55, 0.85, 3.6], kai: [-0.35, 0.82, 3.14, 0.46] } } },
  vancar: { car: 1, near: [-1150, -1025], kind: 'hiace', seed: 2, name: "Tomoe's van" },
  yunaflat: S(-980, 6.67, -555.6, 3.14, { name: "Yuna's flat, Nakano", r: 16, set: [['suitcase', {}, -0.95, 0.35]] }),
  shelter: S(-1390, 1.61, -262.6, 3.14, { name: "The women's house, Mitaka", r: 16, set: [['porch', {}, 0, -0.35]] }),
  beach: S(-1488.2, 1.27, 540, 4.71, { name: 'The sea, Nishi-Kaigan', r: 11 }),
  beach2: S(-1489.4, 2.35, 600, 4.71, { name: 'The end of the wall', r: 9, fill: 3.4, lamp: ['#ffb48c', 2.6] }),
  // ---- act 4
  graves: S(132.1, 1.02, -985.1, 4.71, { name: 'The cemetery, Yanaka', r: 7, set: [['graves', { few: 1 }, 0, -0.75]], marks: { side: { 0: [-0.35, 0.3, 2.9], kai: [0.5, 0.75, 2.9] } } }),
  pier: S(1304, 0.15, 484, 1.76, { name: 'The harbour wall', r: 18 }),
  pieredge: S(1304, 0.15, 484, 1.76, { name: 'The edge', r: 3, set: [['crate', { gone: 1 }, 0.9, -0.5]] }),
  tokyost: S(542.5, 0.14, -159.5, 1.57, { name: 'Tokyo station', r: 9 }),
  gen2: S(984, 0.17, -964, 1.48, { name: "Gen's bench, Kiba", r: 6, set: [['bench']] }),
  tomoe2: { like: 'van', r: 8 }, vent2: { like: 'aquarium', r: 6, marks: { solo: { kai: [0, -0.1, 0, 0.22] } } },
  market2: S(897.8, 0.86, 56, 4.71, { name: 'The fish market, Tsukiji', r: 7 }),
  roofdoor: { door: [1289.3, 520], name: "Mio's building, by the harbour", r: 5 },
  roof: S(1302.8, 14.19, 541, 1.57, { name: 'The roof', view: 1, fill: 3.6, set: [['channel', { y: 14.4, train: 1 }], ['lamp', { x: -2.6, y: 2.7, z: -3.2, c: '#ffc890', i: 7, r: 11 }], ['lamp', { x: 1.3, y: 2.0, z: 1.8, c: '#9fb4e8', i: 2.6, r: 7 }]], marks: { ledge: { 0: [-0.24, 0, 0], kai: [0.3, 0, 0] }, ledgelean: { 0: [-0.19, 0, 0], kai: [0.2, 0, 0] }, hold: { kai: [0, -1.25, 0], 0: [0.18, -0.86, 1.57] } } }),
  // ---- the rooms under the ground, and what the new chapters need
  police: { studio: 'police', by: [-773, -427.2], name: 'Police station', marks: { tablechairs: { kai: [-0.92, 0, 1.57, 0.44], 0: [0.92, 0, -1.57, 0.44] } } },
  kflat: { win: [-1156.19, 14.83, -1056.04, 3.46], home1: 1, studio: 'kflat', by: [-1156.2, -1027.7], name: 'Your flat, Kōenji', r: 5, marks: { face: { kai: [0.3, 0.5, -0.9], 0: [-0.75, 0.75, 1.2] }, side: { kai: [-1.05, -0.35, 0.3, 0.15], 0: [-0.4, -0.35, -0.3, 0.15] } } },
  square: S(-532.4, 3.16, -752, -1.57, { name: 'The square, Shinjuku', r: 11, set: [['screen', {}, 0, -2.55], ['lamppost', { x: -1.75, z: -0.75 }], ['bags', {}]], marks: { ring: { 0: [-0.95, 0.15, 1.1], 1: [0.95, 0.1, -1.1], 2: [-0.1, -0.75, 0], kai: [0.3, 1.0, 3.0] } } }),
  // the lockers in front of Ikebukuro station, the drinks machine a little further along
  lockers: S(-331.0, 2.75, -1036, -1.57, { name: 'The lockers, Ikebukuro station', r: 7, set: [['lockers', { open: [206, 214, 219, 227] }]], marks: { watch: { 0: [-2.6, 0.62, 0.9], 1: [-1.75, 0.3, 0.2], 2: [1.45, 0.42, -0.25], 3: [2.5, 0.75, -0.6], kai: [0.2, 3.4, 3.14] }, side: { 0: [0.55, 0.42, 0.5], kai: [-0.2, 0.62, 0.9] }, face: { 0: [0.55, 0.42, 0.1], kai: [-0.2, 1.1, 2.6] } } }),
  lockervend: S(-331.3, 3.41, -1048, -1.57, { name: 'Drinks machine', r: 4, set: [['vending', {}, 0, -0.3]] }),
  ikecar: S(-335, 4.08, -1062, 0, { name: 'In front of the station', r: 8, cars: [['crown', 8, 0.4, 1.9, 1.5708]] }),
  carike: { ride: ['crown', 8], park: 'ikecar', name: 'The black car' },
  landing: { win: [206.86, 88.96, 428.35, 3.14], studio: 'landing', deep: 6, by: [206.9, 428.8], name: 'The thirty first floor' },
  ropcar: S(-16, 2.34, 250, 1.57, { name: 'The black car, Roppongi', r: 8, cars: [['crown', 8, 0.4, 1.9, 1.5708]] }),
  carrop: { ride: ['crown', 8], park: 'ropcar', name: 'The black car' },
  phonebox: S(-47.9, 1.95, 209, 0, { name: 'The phone box by the bridge', r: 5, set: [['phonebox', { z: -0.75 }]] }),
  dawnwalk: S(-290, 1, -600, 0, { name: 'The way home', r: 14, ground: 1 }),
  miolift: { studio: 'lift', by: [1289.3, 520], deep: 6, name: "Mio's building" },
  // part two
  pinball: S(-1018.00, 13.24, -920.20, 0, { name: '', r: 7, set: [['pinball', { z: -0.75, wz: -0.09 }], ['stool', { x: 0.1 }]], lamp: ['#ffd0a0', 1.6] }),
  hallbench: S(-1339.61, 18.86, 960.00, -1.57, { name: 'The school hall, Seijō', r: 9, set: [['bench', { back: 0 }], ['hallbench', {}]] }),
  bath: { home1: 1, studio: 'bath', by: [-1156.2, -1027.7], deep: 6, name: '' },
  bar: { win: [-267.47, 4.55, -120.11, 0], studio: 'barroom', by: [-270.5, -132.6], name: 'The bar with the gold door, Akasaka', r: 5, set: [['barday', { x: 0, y: 0.755 }, 0, 0.4]], marks: { tablechairs: { kai: [-1.0, 0.4, 1.47, 0.44], 0: [1.0, 0.4, -1.47, 0.44] } } },
  caraka: { ride: ['crown', 8], drive: { from: [-270, -110], to: [-330, 330] }, name: 'The black car' },
  thrift: { up: 0, studio: 'shop', by: [-698.6, -152.2], name: 'The second-hand shop, Harajuku', r: 6 },
  flea: S(-755.98, 4.7, -152.00, -1.57, { name: 'The flea market, Harajuku', r: 7, set: [['flea', { z: -0.55 }]] }),
  grating: S(-449.05, 6.81, -190, -1.57, { name: 'The grating', r: 6, set: [['vent', {}, 0, 0.1]] }),
  warmwall: S(-465.00, 4.78, -225.74, 3.14, { name: 'The wall behind the bakery', r: 6, set: [['warmwall', { z: -0.55 }]], marks: { side: { 0: [-0.36, -0.12, 0.2], kai: [0.36, -0.12, -0.2] } } }),
  redlight: S(-470, 10, -190, 0, { name: 'The crossing', r: 7, ground: 1 }),
  // part three
  bear: S(-491.88, 4.44, -420.00, -1.57, { name: 'In front of the station, Shinjuku', r: 8, set: [['bear', {}, -0.7, 0.2], ['newyear', {}, 1.1, -0.45]] }),
  smile: S(-430, 7.62, -762, -2.36, { name: 'A side street, Kabukichō', r: 8, cars: [['alphard', 3, 0.5, -1.15, 1.5708]] }),
  platform: { track: { line: 'loopB', leg: 0, s: 3325 }, studio: 'platform', by: [543.1, -160.2], name: 'Platform 9, Tokyo station' },
  smilecorner: { like: 'alley', name: 'Kabukichō' },
  yroom: { win: [-1016.28, 9.78, -546.54, 0.12], home1: 1, studio: 'yroom', by: [-1005, -546], name: "Yuna's flat, Nakano", r: 5, marks: { face: { kai: [0.55, 0.75, -2.5], 0: [0.15, -0.35, 0.55] }, solo: { kai: [0.7, 0.55, 2.4] } } },
  yunaout: S(-1001.95, 5.18, -546.00, -1.57, { name: 'The street, Nakano', r: 6 }),
  bakery: S(-1128.00, 10.99, -993.59, 3.14, { name: 'The bakery, Kōenji', r: 6, set: [['bakery', { z: -0.75 }]] }),
  breadwall: S(-1028.00, 13.02, -920.40, 0, { name: '', r: 6, set: [['breadbag', { wall: 1 }]] }),
  parkwalk: { like: 'dawnwalk', name: "Tomoe's van" },
  nightdoor: S(119.4, 11.53, -802, -1.57, { name: 'The hospital in Hongō', r: 7, set: [['nightdoor', {}]] }),
  // part four
  dadcar: { ride: ['corolla', 3], drive: { from: [180, -690], to: [330, -1100] }, name: "Your father's car" },
  ward: { win: [183.73, 8.16, -706.74, 2.85], tree: [['cherry', 186.1, 0, -714.2, 1.3, 1]], studio: 'ward', by: [180.7, -701.4], deep: 14, name: 'The hospital in Hongō' },
  wardsea: { win: [183.73, 8.16, -706.74, 2.85], tree: [['cherry', 186.1, 0, -714.2, 1.3, 1]], studio: 'ward', by: [180.7, -701.4], deep: 14, name: '' },
  circle: { studio: 'circle', by: [180.7, -701.4], deep: 22, name: '', marks: { ring: { kai: [0, 1.2, 3.14, 0.45], 0: [0, -1.3, 0, 0.45], 1: [0.98, -0.83, -0.9, 0.45], 2: [-0.98, -0.83, 0.9, 0.45], 3: [1.22, 0.23, -1.8, 0.45] } } },
  visit: { studio: 'visit', by: [180.7, -701.4], deep: 30, name: '', marks: { tablechairs: { kai: [-0.86, 0, 1.57, 0.45], 0: [0.86, 0, -1.57, 0.45] } } },
  dorm: { studio: 'dorm', by: [180.7, -701.4], deep: 38, name: '', marks: { solo: { kai: [-0.62, -1.15, 1.57, 0.47] } } },
  lorry: S(892, 0.74, 52, 0, { name: 'The fish market, Tsukiji', r: 7, set: [['lorry', { n: 6 }]], lamp: ['#dfe9ff', 2.2] }),
  scales: S(896, 0.87, 20, -1.57, { name: 'The scales', r: 4, set: [['scales', { n: 6 }]], lamp: ['#dfe9ff', 2.2] }),
  yunadoor: S(-1002.2, 5.18, -546, -1.57, { name: "Yuna's door, Nakano", r: 6, set: [['yunadoor', { z: -0.45 }]] }),
  hall: { win: [-1300.52, 19.56, 966.92, 0], home1: 1, studio: 'hall', by: [-1300.5, 966.5], deep: 14, name: 'Seijō' },
  hroom: { win: [-1307.42, 22.86, 963.47, 4.71], home1: 1, studio: 'hroom', by: [-1300.5, 966.5], deep: 22, name: '', marks: { face: { 0: [0.35, 0.05, 0.5], kai: [-0.6, 0.85, 2.4] } } },
  // people who are only there when there is no chapter
  studentshimo: S(-996, 0.19, 240, 3.14, { name: 'Shimokitazawa', r: 9, open: 1, set: [['rucksack', { x: 0.55 }]] }),
  studentcampus: S(112, 11.53, -782.4, 3.14, { name: 'Hongō', r: 9, open: 1, set: [['rucksack', { x: 0.55 }]] }),
  juncar: S(-269.7, 0.17, -145.5, 4.71, { name: 'The black car', r: 8, open: 1, cars: [['crown', 8, 0.4, 1.9, 1.5708]] }),
  homedoor: S(-1150, 10.7, -1028, 0, { name: 'Kōenji', r: 9, open: 1 }),
  marubench: S(466, 0.14, -328, 3.14, { name: 'Marunouchi', r: 9, open: 1, set: [['bench']] }),
  riverpram: S(-636, 6.13, 766, 0.79, { name: 'Naka-Meguro, by the river', r: 9, open: 1, set: [['bench'], ['pram', { x: 1.15, z: 0.1 }]] }),
  parkbench: S(-1040, 0.14, -60, 0, { name: 'Yoyogi Park', r: 10, open: 1, set: [['bench']] }),
  parkcat: S(-1040, 0.14, -20, 0, { name: 'The cat', r: 6, ground: 1 }), parkdrain: S(-1002, 0.14, -60, -2.36, { name: 'The drain', r: 6, ground: 1 }), parkhorn: S(-1040, 0.14, -100, 0, { name: 'The hornist', r: 6, ground: 1 }),
  coasttrain: { rail: { line: 'yurikamome', leg: 0, gap: 594, side: -1, v: 19 }, studio: 'trainin', by: [-639.3, 116], name: 'The train to the coast', marks: { booth: { 0: [0.66, -0.25, -1.57, 0.44], kai: [-0.66, -0.25, 1.57, 0.44] } } },
  guest: S(-1452, 3.43, 564, -1.57, { name: 'The guest house, Nishi-Kaigan', r: 9, set: [['guest', { z: -0.6 }]] }),
  coach: S(-820, 0.38, -430, 0, { name: 'The coach, Nishi-Shinjuku', r: 7, set: [['coach', {}]] }),
  coachbox: S(-806, 0.38, -426, 0, { name: 'Coach station, Nishi-Shinjuku', r: 7, set: [['boxes', { n: 7 }]] }),
  bar2: { win: [-267.47, 4.55, -120.11, 0], studio: 'barroom', by: [-270.5, -132.6], deep: 14, name: 'The bar with the gold door, Akasaka', r: 5, set: [['barday', { x: 0, y: 0.755, bloom: 1 }, 0, 0.4]], marks: { tablechairs: { kai: [-1.0, 0.4, 1.47, 0.44], 0: [1.0, 0.4, -1.47, 0.44] } } },
  // ---- moments
  vend1: S(-505, 1.72, -664, 1.57, { name: 'Drinks machine, Kabukichō', set: [['vending', {}, -0.75, -0.35]], marks: { side: { 0: [0.15, 0, 0.3], kai: [0.8, 0.35, -1.6] } } }),
  junspot: S(-269.7, 0.17, -145.5, 4.71, { name: 'Akasaka' }),
  shelterfront: S(-1376, 1.1, -261.2, 3.14, { name: 'Mitaka' }),
  seijopark: S(-1288, 17.74, 919.5, 1.57, { name: 'Seijō', set: [['bench']] }),
};
for (const e of MOTH) { if (e.at) { const [x, y, z, yaw] = e.at; PLACES['moth' + e.n] = S(x, y, z, yaw, { name: e.w, r: 6, open: 1 }); } e.id = e.like || 'moth' + e.n; }
// where the dealers wait for somebody who has written to them, each with what they bring along
const BRING = { coin: [], auntie: [['stool', { x: 0.1 }]], smile: [], student: [['rucksack', { x: 0.55 }]], jun: [] };
CORNERS.forEach(([x, y, z, yaw, name], i) => { for (const k in BRING) PLACES[k + i] = S(x, y, z, yaw, { name: 'Side street, ' + name, r: 9, open: 1, set: BRING[k] }); });
for (const k in PLACES) { const p = PLACES[k]; if (p.like) PLACES[k] = { ...PLACES[p.like], ...p }; p.id = k; PLACES[k].id = k; }
// the cars of the story stand at a kerb near these points; the place to meet somebody at one
// a door of the city, or a spot beside one, that belongs to nobody's story: 'at:x,z,side,out,name'
export const spotId = (x, z, side, out, name) => 'at:' + [x.toFixed(2), z.toFixed(2), side.toFixed(2), out.toFixed(2), name].join(',');
const made = (id) => { if (id.startsWith('cn:')) { const [x, y, z, yaw, name] = CORNERS[+id.slice(3)]; return (PLACES[id] = S(x, y, z, yaw, { name: 'Side street, ' + name, r: 5, open: 1, id })); } const [x, z, side, out, ...n] = id.slice(3).split(','); return (PLACES[id] = { door: [+x, +z], side: +side, out: +out, name: n.join(','), r: 4, open: 1, id }); };
export const STAGE_OF = (id) => (!PLACES[id] && /^(at|cn):/.test(id) ? made(id) : PLACES[id].stage ? { ...PLACES[id].stage, id, name: PLACES[id].name } : PLACES[id]);
void PI;
