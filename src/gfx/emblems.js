// Small emblems for shop signs: one original pictogram for each trade, drawn in white like the
// letters (glyphs.js) so a sign can take them in any colour. They say what a place sells; none
// of them stands for a company.

const CELL = 88;
export const EMBLEM_ROWS = CELL + 4;
export const EMBLEMS = {};     // name -> { u0, v0, u1, v1 }

// Drawing helpers on a 100 x 100 field: f fills, s strokes, x cuts out.
function pen(c) {
  const path = (p) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); };
  const cut = (fn) => { c.globalCompositeOperation = 'destination-out'; fn(); c.globalCompositeOperation = 'source-over'; };
  return {
    poly: (...p) => { path(p); c.closePath(); c.fill(); }, line: (w, ...p) => { c.lineWidth = w; path(p); c.stroke(); },
    disc: (x, y, r, ry = r) => { c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); },
    ring: (x, y, r, w, a = 0, b = 6.2832) => { c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); },
    box: (x, y, w, h, r = 4) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); },
    half: (x, y, r, ry = r, up = false) => { c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, Math.PI, up); c.closePath(); c.fill(); },
    curve: (w, x0, y0, ...q) => { c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); for (let i = 0; i < q.length; i += 4) c.quadraticCurveTo(q[i], q[i + 1], q[i + 2], q[i + 3]); c.stroke(); },
    cut,
  };
}
const steam = (p, y = 34) => { for (const x of [38, 52, 66]) p.curve(5, x, y, x - 8, y - 8, x, y - 14, x + 8, y - 20, x, y - 27); };
const DRAW = {
  cup: (p) => { steam(p); p.box(22, 42, 52, 36, 12); p.ring(76, 57, 11, 7); p.box(16, 84, 64, 7, 3); },
  tea: (p) => { p.half(50, 50, 34, 36); p.box(36, 84, 28, 7, 2); p.poly([50, 14], [66, 30], [50, 44], [34, 30]); },
  boba: (p) => { p.poly([26, 32], [74, 32], [66, 92], [34, 92]); p.box(20, 24, 60, 9, 4); p.line(7, [54, 26], [62, 6]); p.cut(() => { for (const [x, y] of [[42, 82], [54, 84], [47, 71], [60, 73]]) p.disc(x, y, 5); }); },
  donut: (p) => { p.disc(50, 52, 40); p.cut(() => { p.disc(50, 52, 13); for (const a of [0.3, 1.4, 2.5, 3.7, 5]) p.line(5, [50 + 24 * Math.cos(a), 52 + 24 * Math.sin(a)], [50 + 31 * Math.cos(a + 0.25), 52 + 31 * Math.sin(a + 0.25)]); }); },
  loaf: (p) => { p.box(12, 38, 76, 42, 18); p.cut(() => { for (const x of [32, 50, 68]) p.line(6, [x + 5, 44], [x - 5, 62]); }); },
  cake: (p) => { p.poly([12, 58], [84, 36], [88, 58]); p.box(12, 62, 76, 24, 3); p.disc(74, 26, 9); p.cut(() => p.box(12, 72, 76, 4, 0)); },
  cone: (p) => { p.disc(50, 34, 24); p.poly([29, 50], [71, 50], [50, 95]); p.cut(() => { p.line(4, [42, 52], [56, 80]); p.line(4, [58, 52], [44, 80]); }); },
  burger: (p) => { p.half(50, 44, 38, 30, true); p.box(10, 50, 80, 10, 5); p.box(14, 65, 72, 20, 8); p.cut(() => { p.disc(38, 30, 3); p.disc(54, 25, 3); p.disc(66, 34, 3); }); },
  drumstick: (p) => { p.disc(40, 42, 28, 26); p.line(13, [56, 58], [78, 80]); p.disc(84, 76, 8); p.disc(76, 86, 8); },
  slice: (p) => { p.poly([12, 28], [88, 28], [50, 94]); p.box(8, 14, 84, 13, 6); p.cut(() => { p.disc(38, 42, 7); p.disc(60, 44, 7); p.disc(50, 64, 7); }); },
  noodles: (p) => { p.half(50, 52, 40, 36); p.box(34, 86, 32, 7, 2); p.line(5, [26, 44], [74, 8]); p.line(5, [38, 46], [88, 16]); p.curve(5, 44, 46, 48, 36, 46, 30); p.curve(5, 56, 46, 60, 34, 58, 24); },
  rice: (p) => { p.half(50, 54, 40, 34); p.box(34, 86, 32, 7, 2); p.half(50, 49, 32, 26, true); },
  curry: (p) => { p.half(50, 60, 44, 20); p.half(34, 56, 24, 22, true); p.poly([54, 56], [60, 40], [80, 40], [92, 56]); },
  fish: (p) => { p.disc(44, 50, 34, 20); p.poly([70, 50], [94, 30], [94, 70]); p.cut(() => { p.disc(24, 45, 4); p.ring(26, 50, 16, 4, -0.9, 0.9); }); },
  sushi: (p) => { p.box(14, 56, 72, 26, 12); p.poly([8, 52], [22, 30], [72, 26], [94, 50]); p.cut(() => { p.line(4, [34, 34], [28, 46]); p.line(4, [52, 32], [46, 46]); p.line(4, [70, 32], [64, 46]); }); },
  skewer: (p) => { p.line(5, [12, 92], [90, 8]); for (const [x, y] of [[70, 30], [52, 49], [34, 68]]) p.disc(x, y, 14, 12); },
  flame: (p) => { p.disc(50, 64, 28); p.poly([24, 58], [40, 34], [44, 6], [66, 30], [77, 58]); p.cut(() => { p.disc(50, 72, 12); p.poly([39, 68], [51, 42], [61, 68]); }); },
  mug: (p) => { p.box(20, 34, 46, 56, 5); p.ring(68, 60, 15, 8, -1.5, 1.5); p.disc(28, 28, 12); p.disc(46, 22, 13); p.disc(62, 30, 10); p.cut(() => { for (const x of [32, 44, 56]) p.line(4, [x, 46], [x, 80]); }); },
  cocktail: (p) => { p.poly([12, 18], [88, 18], [50, 56]); p.line(7, [50, 50], [50, 86]); p.box(28, 84, 44, 8, 4); p.cut(() => p.poly([26, 24], [74, 24], [68, 30], [32, 30])); p.disc(64, 12, 7); },
  hanger: (p) => { p.ring(50, 24, 10, 6, 2.6, 7.4); p.line(7, [50, 34], [50, 44], [10, 74]); p.line(7, [50, 44], [90, 74], [10, 74]); },
  shirt: (p) => { p.poly([32, 14], [68, 14], [96, 34], [82, 50], [73, 44], [73, 90], [27, 90], [27, 44], [18, 50], [4, 34]); p.cut(() => p.disc(50, 12, 13, 11)); },
  shoe: (p) => { p.poly([10, 36], [34, 40], [48, 34], [66, 56], [90, 62], [92, 74], [10, 74]); p.box(8, 77, 86, 9, 4); p.cut(() => { for (const k of [0, 9, 18]) p.line(4, [46 + k, 46 + k * 0.9], [36 + k, 54 + k * 0.6]); }); },
  bag: (p) => { p.poly([18, 40], [82, 40], [92, 90], [8, 90]); p.ring(50, 40, 20, 7, Math.PI, 0); p.cut(() => p.box(44, 52, 12, 14, 3)); },
  gem: (p) => { p.poly([26, 18], [74, 18], [94, 42], [50, 92], [6, 42]); p.cut(() => { p.line(4, [6, 42], [94, 42]); p.line(4, [36, 42], [50, 88], [64, 42], [50, 20], [36, 42]); }); },
  watch: (p) => { p.box(36, 4, 28, 92, 5); p.disc(50, 50, 32); p.cut(() => { p.disc(50, 50, 24); }); p.line(6, [50, 50], [50, 34]); p.line(6, [50, 50], [62, 56]); },
  glasses: (p) => { p.ring(27, 54, 18, 8); p.ring(73, 54, 18, 8); p.curve(7, 42, 48, 50, 40, 58, 48); p.line(7, [10, 48], [4, 34]); p.line(7, [90, 48], [96, 34]); },
  camera: (p) => { p.box(8, 30, 84, 54, 9); p.box(34, 18, 32, 18, 5); p.cut(() => { p.ring(50, 57, 18, 6); p.disc(80, 41, 4); }); },
  phone: (p) => { p.box(28, 6, 44, 88, 9); p.cut(() => { p.box(34, 18, 32, 58, 2); p.disc(50, 85, 4); }); p.ring(50, 58, 7, 5, 3.6, 5.8); p.ring(50, 58, 17, 5, 3.6, 5.8); p.disc(50, 62, 4); },
  screen: (p) => { p.box(8, 16, 84, 56, 6); p.box(42, 72, 16, 12, 0); p.box(26, 82, 48, 8, 4); p.cut(() => p.poly([42, 30], [42, 58], [64, 44])); },
  pad: (p) => { p.box(8, 32, 84, 38, 19); p.disc(22, 66, 14); p.disc(78, 66, 14); p.cut(() => { p.line(7, [22, 50], [40, 50]); p.line(7, [31, 41], [31, 59]); p.disc(66, 56, 5); p.disc(77, 46, 5); }); },
  disc: (p) => { p.disc(50, 50, 42); p.cut(() => { p.ring(50, 50, 31, 3); p.ring(50, 50, 24, 3); p.disc(50, 50, 6); }); p.ring(50, 50, 12, 3); },
  book: (p) => { p.poly([48, 26], [10, 16], [10, 76], [48, 86]); p.poly([52, 26], [90, 16], [90, 76], [52, 86]); p.cut(() => { for (const y of [36, 48, 60]) { p.line(4, [18, y - 4], [40, y + 2]); p.line(4, [82, y - 4], [60, y + 2]); } }); },
  pencil: (p) => { p.poly([14, 86], [20, 62], [38, 80]); p.poly([24, 56], [66, 14], [86, 34], [44, 76]); p.cut(() => p.line(4, [58, 22], [78, 42])); },
  chair: (p) => { p.box(24, 8, 52, 38, 8); p.box(18, 52, 64, 12, 5); p.line(8, [26, 62], [20, 94]); p.line(8, [74, 62], [80, 94]); },
  bottle: (p) => { p.box(28, 40, 44, 52, 10); p.box(40, 24, 20, 14, 2); p.box(36, 10, 28, 12, 3); p.cut(() => p.box(36, 58, 28, 18, 3)); },
  pill: (p) => { p.box(38, 8, 24, 84, 5); p.box(8, 38, 84, 24, 5); },
  flower: (p) => { for (let k = 0; k < 6; k++) p.disc(50 + 21 * Math.cos(k * 1.0472), 36 + 21 * Math.sin(k * 1.0472), 12); p.cut(() => p.disc(50, 36, 8)); p.line(6, [50, 66], [50, 96]); p.disc(62, 82, 12, 6); },
  basket: (p) => { p.poly([8, 42], [92, 42], [82, 90], [18, 90]); p.line(7, [28, 44], [42, 12]); p.line(7, [72, 44], [58, 12]); p.cut(() => { for (const x of [34, 50, 66]) p.line(5, [x, 54], [x, 80]); }); },
  scissors: (p) => { p.line(9, [30, 8], [66, 68]); p.line(9, [70, 8], [34, 68]); p.ring(28, 80, 12, 7); p.ring(72, 80, 12, 7); },
  weight: (p) => { p.box(10, 26, 14, 48, 4); p.box(76, 26, 14, 48, 4); p.box(24, 34, 9, 32, 3); p.box(67, 34, 9, 32, 3); p.box(32, 45, 36, 10, 0); },
  mic: (p) => { p.box(34, 6, 32, 52, 16); p.ring(50, 46, 28, 7, 0, Math.PI); p.line(7, [50, 74], [50, 88]); p.box(30, 86, 40, 7, 3); },
  coin: (p) => { p.disc(50, 50, 42); p.cut(() => { p.ring(50, 50, 33, 4); p.poly([50, 30], [70, 50], [50, 70], [30, 50]); }); },
  house: (p) => { p.poly([50, 8], [96, 48], [4, 48]); p.box(16, 46, 68, 46, 3); p.cut(() => p.box(42, 62, 16, 30, 2)); },
  bed: (p) => { p.box(6, 22, 9, 64, 3); p.box(6, 54, 88, 20, 4); p.box(85, 54, 9, 32, 3); p.box(20, 36, 26, 15, 6); },
  wheel: (p) => { p.ring(50, 50, 38, 8); p.disc(50, 50, 7); for (let k = 0; k < 6; k++) p.line(3.5, [50, 50], [50 + 36 * Math.cos(k * 1.0472), 50 + 36 * Math.sin(k * 1.0472)]); },
  film: (p) => { p.box(6, 20, 88, 60, 5); p.cut(() => { for (const x of [18, 34, 50, 66, 82]) { p.box(x - 5, 26, 10, 8, 2); p.box(x - 5, 66, 10, 8, 2); } p.poly([42, 40], [42, 60], [60, 50]); }); },
};
export const EMBLEM_NAMES = Object.keys(DRAW);

export function drawEmblems(ctx, W, H, y0) {
  let x = 1;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.shadowBlur = 0;
  // (its own sheet: the cut-outs must not go through to what is painted already)
  const cv = document.createElement('canvas'); cv.width = CELL; cv.height = CELL;
  const c = cv.getContext('2d');
  ctx.clearRect(0, y0, W, EMBLEM_ROWS); ctx.fillStyle = 'rgba(255,255,255,0.004)'; ctx.fillRect(0, y0, W, EMBLEM_ROWS);
  for (const id of EMBLEM_NAMES) {
    if (x + CELL > W) { console.warn('no room for the emblem', id); break; }
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, CELL, CELL);
    c.setTransform(0.8, 0, 0, 0.8, 4, 4);
    c.fillStyle = c.strokeStyle = '#ffffff'; c.lineCap = c.lineJoin = 'round';
    DRAW[id](pen(c));
    ctx.drawImage(cv, x, y0 + 1);
    EMBLEMS[id] = { u0: x / W, v0: 1 - (y0 + 1 + CELL) / H, u1: (x + CELL) / W, v1: 1 - (y0 + 1) / H };
    x += CELL + 1;             // (46 of them fill the row; each has 4 clear pixels round it)
  }
  ctx.restore();
  return EMBLEM_ROWS;
}

// An emblem of size s with its middle at (x, y), facing +z. Returns its width (0: none).
export function writeEmblem(b, id, x, y, z, s) {
  const e = EMBLEMS[id];
  if (!e) return DRAW[id] ? s : 0;
  const h = s * 0.55;
  b.quad(x - h, y - h, z, x + h, y - h, z, x + h, y + h, z, x - h, y + h, z, e.u0, e.v0, e.u1, e.v1);
  return s;
}

// the emblem of a trade (themes.js ids; the kind of room stands in for the rest)
const OF = {
  cup: 'chaincafe kissaten thirdwave cafe', tea: 'teashop wagashi matcha', boba: 'bubbletea', donut: 'donuts', loaf: 'bakery', cake: 'dessert', burger: 'burger1 burger2', drumstick: 'chicken', slice: 'pizza',
  noodles: 'ramen ramenbooth udon', rice: 'teishoku', curry: 'curry', sushi: 'sushi kaiten', fish: 'izakaya fishmonger tackle', skewer: 'yakitori', flame: 'yakiniku', mug: 'standbar punkbar', cocktail: 'bar cocktail hiddenbar jazzbar clublounge',
  hanger: 'fastfashion minimalchain basics2 jpstreet avantgarde brutalist goth vintagecl vintage3 kimono clothing boutique vintage', shirt: 'basics boxlogo apecamo surfscript triskate y2kthrift denim', shoe: 'swoosh threestripe greymile resale skateshop',
  bag: 'handbags', gem: 'jeweller gothsilver', watch: 'watches', glasses: 'optician', camera: 'cameras camerarepair photostudio', phone: 'phonerepair', screen: 'computers electronics', pad: 'arcade esports retrogames animegoods toyshop', disc: 'cds records hardcore listening', book: 'bookstore manga zines mangacafe',
  pencil: 'stationery language artschool', chair: 'furniture coworking', bottle: 'cosmetics nails liquor', pill: 'pharmacy', flower: 'florist', basket: 'supermarket discount hundred kitchenware greengrocer', scissors: 'barber hairsalon', weight: 'gym boxing', mic: 'karaoke livehouse recording', coin: 'bank pachinko', house: 'realestate',
  bed: 'hotelreception capsule', wheel: 'bikeshop', film: 'cinema',
};
const BY = {};
for (const k in OF) for (const t of OF[k].split(' ')) BY[t] = k;
export const emblemOf = (v) => (v.theme && BY[v.theme.id]) || BY[v.kind] || null;
