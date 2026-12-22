// Island geography: the master plan for everything that is not part of the street grid.
// Coastline (main island + islets) with shore types, the main river, canals and ponds,
// curved and diagonal "ways" (roads that do not follow the grid, ground-level railways),
// the railway lines and the central park. Everything is deterministic.
//
// The plan is rasterised into signed distance fields on a 2 m grid. The same fields drive
// the ground cut in the city shader (so blocks, streets and the land base open up exactly
// where water, shore or a curved road is), the collision ground height, and the layout
// (which lots survive).
import { fbm, clamp } from '../core/rng.js';

export const SEA = { water: -2.3, bed: -3.6, deep: -6, wade: 12 };
export const CURB = 0.14;

// shore types: W = width of the shore band measured inland from the waterline
export const SHORE = {
  seawall: { id: 1, W: 8 },
  promenade: { id: 2, W: 16 },
  beach: { id: 3, W: 46 },
  quay: { id: 4, W: 7 },
  rocks: { id: 5, W: 11 },
};
export const SHORE_BY_ID = [];
for (const k in SHORE) SHORE_BY_ID[SHORE[k].id] = { name: k, ...SHORE[k] };

// field raster
export const FIELD = { x0: -1720, z0: -1620, w: 3840, h: 3380, cs: 2 };
FIELD.nx = Math.round(FIELD.w / FIELD.cs);
FIELD.nz = Math.round(FIELD.h / FIELD.cs);

// ------------------------------------------------------------------ master plan data
// Main island coastline control points [x, z, shore type of the segment that starts here].
const MAIN_COAST = [
  // north coast with the Kita bay, the industrial quays and the north-east cape
  [-1490, -1180, 'seawall'], [-1400, -1330, 'seawall'], [-1210, -1430, 'promenade'], [-960, -1470, 'promenade'],
  [-760, -1440, 'seawall'], [-620, -1330, 'seawall'], [-450, -1222, 'promenade'], [-250, -1205, 'promenade'],
  [-90, -1300, 'seawall'], [60, -1420, 'quay'], [300, -1470, 'quay'], [620, -1460, 'quay'], [860, -1430, 'seawall'],
  [1020, -1480, 'rocks'], [1150, -1400, 'rocks'], [1190, -1240, 'seawall'],
  // east coast: estuary of the main river, the merchant quarter, then the port
  [1170, -1040, 'seawall'], [1150, -800, 'promenade'], [1140, -640, 'promenade'], [1236, -576, 'seawall'],
  [1250, -420, 'seawall'], [1172, -340, 'seawall'], [1200, -160, 'seawall'], [1200, 40, 'quay'], [1262, 220, 'quay'],
  [1318, 520, 'quay'], [1330, 850, 'quay'], [1318, 1120, 'quay'], [1222, 1322, 'rocks'],
  // south coast: promenade, marina basin, a beach cove between two headlands, the south-west peninsula
  [1000, 1432, 'seawall'], [720, 1470, 'promenade'], [500, 1456, 'promenade'],
  [440, 1420, 'promenade'], [400, 1360, 'promenade'], [300, 1346, 'promenade'], [236, 1384, 'promenade'], [200, 1452, 'seawall'],
  [40, 1500, 'rocks'], [-100, 1540, 'rocks'], [-230, 1470, 'beach'], [-420, 1430, 'beach'], [-620, 1450, 'beach'],
  [-760, 1530, 'rocks'], [-900, 1520, 'rocks'], [-1050, 1470, 'rocks'], [-1180, 1520, 'rocks'], [-1260, 1440, 'promenade'],
  // west coast: the long beach, the western headland, sea walls to the north
  [-1400, 1260, 'beach'], [-1490, 1000, 'beach'], [-1530, 700, 'beach'], [-1545, 420, 'beach'], [-1540, 180, 'promenade'],
  [-1600, -20, 'rocks'], [-1610, -180, 'rocks'], [-1530, -300, 'seawall'], [-1510, -520, 'seawall'], [-1530, -760, 'seawall'],
  [-1540, -980, 'rocks'],
];
// Artificial island in the bay (seaside park, exhibition halls), the shrine islet and the lighthouse islet.
const ODAIBA = [
  [1500, 200, 'seawall'], [1800, 162, 'seawall'], [1962, 250, 'rocks'], [1982, 500, 'promenade'], [1840, 600, 'promenade'],
  [1640, 610, 'beach'], [1508, 540, 'beach'], [1478, 400, 'seawall'],
];
const BENTEN = { x: -1236, z: 1606, r: 40 };
const LIGHTHOUSE = { x: 1448, z: 1300, r: 26 };

// Main river: [x, z, half width]. Rises in a spring pond in the north-west and runs east
// right across the city to the sea, widening on the way.
const MAIN_RIVER = [
  [-1262, -694, 8], [-1190, -698, 9], [-1060, -686, 10], [-900, -660, 11], [-760, -640, 12], [-627, -616, 13],
  [-500, -608, 14], [-360, -622, 16], [-180, -622, 16], [0, -622, 16], [190, -622, 16], [380, -622, 16], [480, -628, 18], [587, -608, 20],
  [740, -572, 23], [900, -534, 26], [1080, -504, 29], [1300, -492, 32],
];
// Meguro-style canal river in the south (the original river of the city), into the port.
// It comes out of a culvert in the western suburbs, and passes the avenues' junctions well
// clear of them (every avenue it meets, it meets once and nearly square).
const MEGURO = [
  [-1340, 642, 7], [-1215, 650, 9], [-1050, 640, 9], [-900, 680, 9], [-760, 700, 9], [-620, 690, 9], [-480, 722, 9],
  [-360, 702, 9], [-250, 738, 9], [-200, 752, 9], [-142, 758, 9], [-113, 768, 9], [-97, 792, 9], [-88, 822, 9], [-58, 850, 9], [0, 864, 9],
  [73, 880, 9], [106, 889, 9], [160, 896, 9], [240, 902, 9],
  [420, 886, 9], [520, 900, 9], [572, 912, 9], [630, 928, 9], [760, 952, 9], [900, 942, 9], [1030, 960, 9], [1200, 962, 10], [1360, 966, 12],
];
// Old canals of the merchant quarter, branching from the main river.
const CANALS = [
  { pts: [[700, -580, 8], [716, -420, 8], [722, -300, 8], [706, -150, 8], [702, -40, 8], [740, 120, 8], [770, 200, 8], [782, 330, 8], [790, 520, 8], [800, 700, 8], [790, 845, 8], [770, 950, 8]] },
  { pts: [[758, 161, 7], [800, 172, 7], [860, 180, 7], [920, 182, 7], [1050, 172, 7], [1290, 166, 8]] },
  { pts: [[930, -530, 9], [962, -650, 9], [974, -700, 9], [990, -900, 9], [997, -985, 9], [1010, -1024, 9.5], [1044, -1040, 10], [1100, -1040, 10], [1220, -1036, 12]] },
];
// Central park (Central-Park-like rectangle in the middle of the loop line).
// (centre lines of the avenues around it; the river runs straight along its north side)
export const PARK = { x0: -342, x1: 382, z0: -592, z1: -240 };
const PONDS = [
  { kind: 'lake', x: -150, z: -340, rx: 70, rz: 38, lobes: 5, water: -0.45, bed: -1.3, seed: 3 },
  { kind: 'reservoir', x: 70, z: -470, rx: 96, rz: 46, rect: true, water: -0.55, bed: -1.5 },
  { kind: 'pond', x: 300, z: -320, rx: 30, rz: 22, lobes: 3, water: -0.4, bed: -1.2, seed: 7 },
  // Yoyogi park pond is drawn by its landmark; the spring pond feeds the main river
  { kind: 'spring', x: -1290, z: -690, rx: 34, rz: 24, lobes: 4, water: SEA.water, bed: SEA.bed, seed: 11 },
];

// carriageway of the riverside roads: this far from the water (their 3 m pavement and the
// river path lie between)
export const RIVER_WAY_GAP = 7;
// Curved and diagonal roads. pts are control points (smoothed). w: carriageway, sw: pavement each side.
// 'river' entries are derived from the main river banks, 'coast' entries from the coastline.
const WAYS = [
  { id: 'riverN', name: 'Kandagawa-dōri', derive: 'river', side: -1, from: -1190, to: 1131, w: 9, sw: 3 },
  { id: 'riverSW', name: 'Kandagawa-dōri', derive: 'river', side: 1, from: -1190, to: -345, w: 9, sw: 3 },
  { id: 'riverSE', name: 'Sumida-dōri', derive: 'river', side: 1, from: 384, to: 1131, w: 9, sw: 3 },
  { id: 'beachBlvd', name: 'Kaigan-dōri', derive: 'coast', from: 46.6, to: 51.6, off: 7, w: 12, sw: 4 },
  { id: 'northShore', name: 'Kita-kaigan-dōri', derive: 'coast', from: 1.2, to: 8.5, off: 6, w: 9, sw: 3 },
  { id: 'southShore', name: 'Minami-kaigan-dōri', derive: 'coast', from: 38.6, to: 41.6, off: 8, w: 9, sw: 3 },
  { id: 'tamagawa', name: 'Tamagawa-dōri', pts: [[-575, 252], [-760, 372], [-940, 470], [-1110, 610], [-1250, 790], [-1370, 960]], w: 12, sw: 3.5 },
  { id: 'aoyama', name: 'Aoyama-dōri', pts: [[-575, 196], [-505, 60], [-430, -70], [-372, -180], [-346, -240]], w: 12, sw: 4 },
  { id: 'kuramae', name: 'Kuramae-dōri', pts: [[420, -700], [520, -760], [640, -830], [740, -870], [840, -880]], w: 10, sw: 3 },
  { id: 'harumi', name: 'Harumi-dōri', pts: [[440, 130], [600, 170], [700, 235], [860, 270], [1040, 290], [1250, 300]], w: 14, sw: 4 },
  { id: 'mitaka', name: 'Mitaka-dōri', pts: [[-1450, -300], [-1380, -150], [-1300, -60], [-1250, 100], [-1280, 260]], w: 7, sw: 2 },
  { id: 'akabane', name: 'Akabane-zaka', pts: [[-960, -1060], [-880, -1140], [-760, -1180], [-640, -1250], [-520, -1270]], w: 7, sw: 2 },
  { id: 'hongo', name: 'Hongō-zaka', pts: [[60, -860], [130, -930], [250, -960], [330, -1040], [360, -1150]], w: 7, sw: 2 },
  { id: 'nakameguro', name: 'Yamate-dōri', pts: [[-760, 560], [-700, 640], [-560, 800], [-470, 900], [-430, 1060]], w: 10, sw: 3 },
  // winding roads of the outskirts: through the western and south-western suburbs and along the seaside
  { id: 'kinuta', name: 'Kinuta-dōri', pts: [[-1220, -420], [-1265, -365], [-1285, -290], [-1275, -215], [-1235, -160]], w: 7, sw: 2 },
  { id: 'seijo', name: 'Seijō-dōri', pts: [[-1000, 780], [-1070, 850], [-1150, 885], [-1220, 950], [-1300, 990], [-1360, 1022]], w: 7, sw: 2 },
  { id: 'isago', name: 'Isago-dōri', pts: [[120, 1010], [210, 1060], [300, 1090], [380, 1150], [470, 1190], [560, 1215]], w: 8, sw: 3 },
];

// Railway lines. y: deck height (0 = ground). Stations by arc length position along the line.
// The loop line keeps its original rounded rectangle (stations as before).
export const LOOP = { xw: -627, xe: 587, zn: -932, zs: 527, R: 95, y: 9, half: 7 };
export const RAIL_LINES = [
  { id: 'loop', name: 'Loop Line', jp: '環状線', color: '#6abf3a', loop: true, y: 9 },
  { id: 'chuo', name: 'Chūō Line', jp: '中央線', color: '#f08020', y: 9, half: 6.5,
    pts: [[-1440, -472], [-1200, -470], [-900, -470], [-700, -470], [-668, -470]],
    stations: [{ id: 'mitaka', name: 'Mitaka', jp: '三鷹', at: [-1340, -471] }, { id: 'nakano', name: 'Nakano', jp: '中野', at: [-1000, -470] }, { id: 'shinjukuW', name: 'Shinjuku West', jp: '西新宿', at: [-760, -470] }] },
  { id: 'inokashira', name: 'Kaigan Line', jp: '海岸線', color: '#3a8ad8', y: 0, half: 5,
    pts: [[-690, 262], [-780, 280], [-880, 306], [-1000, 336], [-1150, 382], [-1300, 432], [-1400, 462], [-1432, 470]],
    stations: [{ id: 'shibuyaK', name: 'Shibuya', jp: '渋谷', at: [-730, 270] }, { id: 'shimokita', name: 'Shimokitazawa', jp: '下北沢', at: [-1000, 336] }, { id: 'seijo', name: 'Seijō', jp: '成城', at: [-1225, 407] }, { id: 'kaigan', name: 'Kaigan', jp: '海岸', at: [-1380, 456] }] },
  { id: 'freight', name: 'Rinkai Freight Line', jp: '臨海貨物線', color: '#a08a6a', y: 0, half: 5, freight: true,
    pts: [[280, -1300], [600, -1300], [860, -1260], [1010, -1120], [1060, -900], [1062, -700], [1070, -400], [1080, -100], [1090, 60], [1150, 260], [1180, 470], [1190, 700], [1200, 900], [1210, 1080]],
    yard: { z0: 470, z1: 860, tracks: 7 } },
  { id: 'yurikamome', name: 'Bayside Transit', jp: 'ベイサイド線', color: '#2ac0c8', y: 10, half: 5,
    pts: [[640, 482], [760, 452], [920, 430], [1100, 410], [1260, 376], [1420, 368], [1560, 380], [1700, 410], [1820, 420]],
    stations: [{ id: 'shiodome', name: 'Shiodome', jp: '汐留', at: [760, 452] }, { id: 'shibaura', name: 'Shibaura', jp: '芝浦', at: [1100, 410] }, { id: 'odaiba', name: 'Odaiba', jp: 'お台場', at: [1700, 410] }] },
];
// underground lines: data + entrances (the engine has a single ground layer)
export const SUBWAYS = [
  { id: 'ginza', name: 'Sakura Line', jp: '桜線', color: '#e8862a', pts: [[-520, 250], [-300, 60], [60, -120], [420, 110], [560, -300], [760, -860]],
    stations: ['渋谷', '表参道', '赤坂見附', '銀座', '日本橋', '浅草'] },
  { id: 'marunouchi', name: 'Akane Line', jp: '茜線', color: '#c8323e', pts: [[-330, -1010], [-60, -760], [200, -700], [470, -340], [420, 120], [100, 300]],
    stations: ['池袋', '神楽坂', '本郷', '大手町', '銀座', '六本木'] },
  { id: 'oedo', name: 'Fuji Line', jp: '藤線', color: '#8e4a9e', pts: [[-1000, -620], [-760, -300], [-470, 230], [-260, 640], [120, 1010], [760, 300]],
    stations: ['中野', '代々木', '渋谷', '恵比寿', '品川', '築地'] },
];

// ------------------------------------------------------------------ polyline helpers
// insert points on long control segments so the spline cannot overshoot into loops
export function densify(ctrl, maxD, closed = false) {
  const out = [];
  const n = ctrl.length;
  for (let i = 0; i < n; i++) {
    const a = ctrl[i];
    out.push(a);
    if (!closed && i === n - 1) break;
    const b = ctrl[(i + 1) % n];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const k = Math.ceil(L / maxD);
    for (let q = 1; q < k; q++) {
      const t = q / k;
      const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      for (let e = 2; e < a.length; e++) p.push(typeof a[e] === 'number' ? a[e] + (b[e] - a[e]) * t : a[e]);
      p.ctl = i;
      out.push(p);
    }
  }
  out.forEach((p, i) => { if (p.ctl === undefined) p.ctl = p === ctrl[0] ? 0 : ctrl.indexOf(p); });
  return out;
}
export function catmull(ctrl, step, closed = false) {
  const n = ctrl.length;
  const out = [];
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const g = (k) => (closed ? ctrl[(k + n) % n] : ctrl[clamp(k, 0, n - 1)]);
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    const L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const steps = Math.max(1, Math.ceil(L / step));
    for (let k = 0; k < steps; k++) {
      const t = k / steps, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      const p = [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
      for (let e = 2; e < p1.length; e++) p.push(typeof p1[e] === 'number' ? p1[e] + (p2[e] - p1[e]) * t : p1[e]);
      p.seg = i;
      out.push(p);
    }
  }
  if (!closed) { const q = ctrl[n - 1].slice(); q.seg = n - 2; out.push(q); }
  return out;
}
// straight-segment resampling (keeps corners sharp)
export function resample(ctrl, step, closed = false) {
  const out = [];
  const n = ctrl.length;
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const a = ctrl[i], b = ctrl[(i + 1) % n];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const steps = Math.max(1, Math.ceil(L / step));
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      for (let e = 2; e < a.length; e++) p.push(typeof a[e] === 'number' ? a[e] + (b[e] - a[e]) * t : a[e]);
      p.seg = i;
      out.push(p);
    }
  }
  if (!closed) { const q = ctrl[n - 1].slice(); q.seg = n - 2; out.push(q); }
  return out;
}
export function polyLength(pts, closed = false) {
  let s = 0;
  for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  return s;
}
// unit tangent and left normal (-tz, tx) at every vertex
export function frames(pts, closed = false) {
  const n = pts.length;
  return pts.map((p, i) => {
    const a = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)];
    const b = closed ? pts[(i + 1) % n] : pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
    return { tx: dx / l, tz: dz / l, nx: -dz / l, nz: dx / l };
  });
}
export function offsetLine(pts, d, closed = false) {
  const F = frames(pts, closed);
  return pts.map((p, i) => {
    const dd = typeof d === 'function' ? d(p, i) : d;
    const q = [p[0] + F[i].nx * dd, p[1] + F[i].nz * dd];
    q.seg = p.seg;
    return q;
  });
}
export function segDist2(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz || 1e-9;
  let t = ((px - ax) * dx + (pz - az) * dz) / l2;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const qx = ax + dx * t - px, qz = az + dz * t - pz;
  return { d: Math.sqrt(qx * qx + qz * qz), t };
}
function signedArea(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
  return a / 2;
}
export function pointInPoly(pts, x, z) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}
function blobPoly(x, z, rx, rz, lobes, seed, n = 40) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + 0.18 * Math.sin(a * lobes + seed) + 0.1 * Math.sin(a * (lobes + 2) + seed * 1.7);
    out.push([x + Math.cos(a) * rx * k, z + Math.sin(a) * rz * k]);
  }
  return out;
}
function rrectPoly(x, z, rx, rz, r, n = 6) {
  const out = [];
  const C = [[x + rx - r, z + rz - r, 0], [x - rx + r, z + rz - r, 1], [x - rx + r, z - rz + r, 2], [x + rx - r, z - rz + r, 3]];
  for (const [cx, cz, q] of C) for (let i = 0; i <= n; i++) { const a = (q + i / n) * Math.PI / 2; out.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
  return out;
}

// ------------------------------------------------------------------ build
export function buildGeo() {
  const geo = { coasts: [], waters: [], ways: [], rails: [], ponds: [], park: PARK, subways: SUBWAYS, loop: LOOP, islets: { benten: BENTEN, lighthouse: LIGHTHOUSE } };

  // --- coasts: smoothed, with an organic wobble except along quays
  const mkCoast = (ctrl, id, noiseAmp) => {
    const dc = densify(ctrl, 140, true);
    const sm = catmull(dc.map((c) => [c[0], c[1]]), 4, true);
    const F0 = frames(sm, true);
    const pts = sm.map((p, i) => {
      const ci = dc[p.seg].ctl;
      const type = ctrl[ci][2];
      const next = ctrl[(ci + 1) % ctrl.length][2];
      // no wobble on quays (and fade it out towards them)
      let k = type === 'quay' ? 0 : 1;
      if (next === 'quay' && type !== 'quay') k = 0.5;
      const w = (fbm(p[0] * 0.006, p[1] * 0.006, 3, 71 + id) - 0.5) * 2 * noiseAmp * k;
      const q = [p[0] + F0[i].nx * w, p[1] + F0[i].nz * w];
      q.type = type; q.seg = ci;
      return q;
    });
    const area = signedArea(pts);
    const F = frames(pts, true);
    // inland normal
    const s = area > 0 ? 1 : -1;
    const nrm = F.map((f) => ({ tx: f.tx, tz: f.tz, nx: f.nx * s, nz: f.nz * s }));
    // arc length
    const sArr = [0];
    for (let i = 1; i < pts.length; i++) sArr.push(sArr[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { id, pts, nrm, s: sArr, ctrl };
  };
  geo.coasts.push(mkCoast(MAIN_COAST, 0, 22));
  geo.coasts.push(mkCoast(ODAIBA, 1, 8));
  geo.coasts.push(mkCoast(blobCtrl(BENTEN, 'rocks', 10), 2, 3));
  geo.coasts.push(mkCoast(blobCtrl(LIGHTHOUSE, 'rocks', 8), 3, 2));

  // --- inland water
  // walk: width of the paved path along both banks. portal: the first point is the mouth of
  // a culvert (a square end with a headwall) instead of a round one.
  const mkWater = (ctrl, kind, o = {}) => {
    const pts = catmull(densify(ctrl, 140), 4, false);
    return { kind, pts, nrm: frames(pts), water: o.water ?? SEA.water, bed: o.bed ?? SEA.bed, walk: o.walk ?? 3.5, portal: !!o.portal, id: geo.waters.length + 1, name: o.name };
  };
  geo.waters.push(mkWater(MAIN_RIVER, 'river', { walk: RIVER_WAY_GAP - 3, name: 'Kanda River' }));
  geo.main = geo.waters[0];
  geo.waters.push(mkWater(MEGURO, 'river', { walk: 4.5, portal: true, name: 'Meguro River' }));
  for (const c of CANALS) geo.waters.push(mkWater(c.pts, 'canal', { walk: 3.5, name: 'Canal' }));
  for (const p of PONDS) {
    const poly = p.rect ? rrectPoly(p.x, p.z, p.rx, p.rz, 18) : blobPoly(p.x, p.z, p.rx, p.rz, p.lobes, p.seed);
    geo.ponds.push({ ...p, poly, id: geo.waters.length + geo.ponds.length + 1 });
  }

  // --- ways (curved roads + ground railways)
  const coast = geo.coasts[0];
  for (const w of WAYS) {
    let pts;
    if (w.derive === 'river') {
      const R = geo.main;
      const sel = [];
      R.pts.forEach((p, i) => { if (p[0] >= w.from && p[0] <= w.to) sel.push(i); });
      // left normal of an eastward river points south: side +1 = south bank, -1 = north bank
      const off = (i) => R.pts[i][2] + RIVER_WAY_GAP + w.w / 2;
      pts = sel.map((i) => [R.pts[i][0] + R.nrm[i].nx * off(i) * w.side, R.pts[i][1] + R.nrm[i].nz * off(i) * w.side]);
      pts = resample(thin(pts, 12), 6);
    } else if (w.derive === 'coast') {
      const c = coast;
      const sel = [];
      c.pts.forEach((p, i) => {
        // select by control segment index range (fractional ends allowed)
        const segPos = p.seg !== undefined ? p.seg : 0;
        const frac = segPos + (i - firstOfSeg(c.pts, segPos)) / Math.max(1, countOfSeg(c.pts, segPos));
        if (frac >= w.from && frac <= w.to) sel.push(i);
      });
      pts = sel.map((i) => {
        const W = SHORE[c.pts[i].type].W;
        const d = W + w.off + w.w / 2;
        return [c.pts[i][0] + c.nrm[i].nx * d, c.pts[i][1] + c.nrm[i].nz * d];
      });
      // smooth out the jumps where the shore type changes
      pts = smoothPts(thin(pts, 10), 6);
      pts = resample(pts, 6);
    } else {
      pts = catmull(densify(w.pts, 140), 6, false);
    }
    geo.ways.push({ ...w, kind: 'road', pts, nrm: frames(pts), idx: geo.ways.length + 1 });
  }

  // --- railway lines
  for (const L of RAIL_LINES) {
    if (L.loop) { geo.rails.push({ ...L, kind: 'loop' }); continue; }
    const pts = catmull(densify(L.pts, 140), 2, false);
    const ln = { ...L, pts, nrm: frames(pts), kind: L.y > 0 ? 'elevated' : 'ground' };
    const sArr = [0];
    for (let i = 1; i < pts.length; i++) sArr.push(sArr[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    ln.s = sArr; ln.total = sArr[sArr.length - 1];
    ln.stations = (L.stations || []).map((st) => {
      let bi = 0, bd = Infinity;
      pts.forEach((p, i) => { const d = (p[0] - st.at[0]) ** 2 + (p[1] - st.at[1]) ** 2; if (d < bd) { bd = d; bi = i; } });
      return { ...st, i: bi, s: sArr[bi], x: pts[bi][0], z: pts[bi][1], dirx: ln.nrm[bi].tx, dirz: ln.nrm[bi].tz, line: L.id };
    });
    geo.rails.push(ln);
    if (ln.kind === 'ground') geo.ways.push({ id: 'rail_' + L.id, name: L.name, kind: 'rail', pts: ln.pts, nrm: ln.nrm, w: 2 * ln.half, sw: 1.2, line: ln, idx: geo.ways.length + 1 });
  }
  // freight yard widens the corridor
  const fr = geo.rails.find((r) => r.id === 'freight');
  if (fr && fr.yard) {
    const sel = fr.pts.filter((p) => p[1] >= fr.yard.z0 && p[1] <= fr.yard.z1);
    fr.yardPts = sel;
    const yw = fr.yard.tracks * 4.6 + 4, yo = -(fr.yard.tracks * 4.6) / 2 + 2.3;
    // the sidings lie beside the line's own two tracks: `tracks` are their centres across the
    // yard, measured like `inner` (where the line's bed begins) from the yard's own axis
    const sid = Array.from({ length: fr.yard.tracks }, (_, k) => -yw / 2 + 4.3 + 4.6 * k).filter((t) => Math.abs(yo + t) > 6.4);
    geo.ways.push({ id: 'yard', tracks: sid, inner: -yo - fr.half - 1.2, name: 'Freight Yard', kind: 'yard', pts: sel, nrm: frames(sel), w: yw, sw: 1.5, line: fr, idx: geo.ways.length + 1, offset: yo });
  }

  computeFields(geo);
  return geo;
}

function blobCtrl(c, type, n) {
  const out = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const k = 1 + 0.15 * Math.sin(a * 3 + c.x); out.push([c.x + Math.cos(a) * c.r * k, c.z + Math.sin(a) * c.r * k, type]); }
  return out;
}
function firstOfSeg(pts, seg) { for (let i = 0; i < pts.length; i++) if (pts[i].seg === seg) return i; return 0; }
function countOfSeg(pts, seg) { let n = 0; for (const p of pts) if (p.seg === seg) n++; return n; }
function thin(pts, minD) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) { const q = out[out.length - 1]; if (Math.hypot(pts[i][0] - q[0], pts[i][1] - q[1]) >= minD) out.push(pts[i]); }
  if (pts.length > 1) out.push(pts[pts.length - 1]);
  return out;
}
function smoothPts(pts, iter) {
  let p = pts.map((q) => [q[0], q[1]]);
  for (let k = 0; k < iter; k++) {
    p = p.map((q, i) => (i === 0 || i === p.length - 1 ? q : [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4]));
  }
  return p;
}

// ------------------------------------------------------------------ fields
// Int16 fields store metres * 32 (range about +-1000 m).
const FS = 32;
function computeFields(geo) {
  const { x0, z0, cs, nx, nz } = FIELD;
  const N = nx * nz;
  const coastD = new Float32Array(N).fill(120);
  const coastT = new Uint8Array(N);
  const waterSD = new Float32Array(N).fill(60);
  const waterId = new Uint8Array(N);
  const waySD = new Float32Array(N).fill(40);
  const wayId = new Uint8Array(N);

  // brush a segment into a field: val(d, t) returns the candidate value (smaller wins)
  const brush = (ax, az, bx, bz, R, cb) => {
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - R - x0) / cs)), i1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx) + R - x0) / cs));
    const j0 = Math.max(0, Math.floor((Math.min(az, bz) - R - z0) / cs)), j1 = Math.min(nz - 1, Math.ceil((Math.max(az, bz) + R - z0) / cs));
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1e-9;
    for (let j = j0; j <= j1; j++) {
      const z = z0 + (j + 0.5) * cs;
      for (let i = i0; i <= i1; i++) {
        const x = x0 + (i + 0.5) * cs;
        const tr = ((x - ax) * dx + (z - az) * dz) / l2;
        const t = tr < 0 ? 0 : tr > 1 ? 1 : tr;
        const qx = ax + dx * t - x, qz = az + dz * t - z;
        cb(j * nx + i, Math.sqrt(qx * qx + qz * qz), t, tr, x, z);
      }
    }
  };

  // coast: unsigned distance + nearest shore type
  for (const c of geo.coasts) {
    const P = c.pts;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      const tid = SHORE[a.type].id;
      brush(a[0], a[1], b[0], b[1], 110, (k, d) => { if (d < coastD[k]) { coastD[k] = d; coastT[k] = tid; } });
    }
  }
  // land mask by scanline fill (even-odd over all coast polygons)
  const land = new Uint8Array(N);
  for (let j = 0; j < nz; j++) {
    const z = z0 + (j + 0.5) * cs;
    const xs = [];
    for (const c of geo.coasts) {
      const P = c.pts;
      for (let i = 0, k = P.length - 1; i < P.length; k = i++) {
        const a = P[i], b = P[k];
        if ((a[1] > z) !== (b[1] > z)) xs.push(a[0] + ((z - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
      }
    }
    xs.sort((a, b) => a - b);
    for (let q = 0; q + 1 < xs.length; q += 2) {
      const ia = Math.max(0, Math.ceil((xs[q] - x0) / cs - 0.5)), ib = Math.min(nx - 1, Math.floor((xs[q + 1] - x0) / cs - 0.5));
      for (let i = ia; i <= ib; i++) land[j * nx + i] = 1;
    }
  }
  const coastSD = new Int16Array(N);
  for (let k = 0; k < N; k++) coastSD[k] = Math.round((land[k] ? coastD[k] : -coastD[k]) * FS);

  // inland water: rivers and canals (signed: negative inside the channel)
  for (const w of geo.waters) {
    const P = w.pts;
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1];
      const mouth = i < 6 && w.portal, [m0] = P, mt = w.nrm[0];
      brush(a[0], a[1], b[0], b[1], Math.max(a[2], b[2]) + 50, (k, d, t, tr, x, z) => {
        let sd = d - (a[2] + (b[2] - a[2]) * t);
        if (mouth) sd = Math.max(sd, (m0[0] - x) * mt.tx + (m0[1] - z) * mt.tz);
        if (sd < waterSD[k]) { waterSD[k] = sd; waterId[k] = w.id; }
      });
    }
  }
  // ponds: polygon distance with inside test
  for (const p of geo.ponds) {
    const P = p.poly;
    const tmp = new Map();
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      brush(a[0], a[1], b[0], b[1], 50, (k, d) => { const o = tmp.get(k); if (o === undefined || d < o) tmp.set(k, d); });
    }
    for (const [k, d] of tmp) {
      const i = k % nx, j = (k / nx) | 0;
      const inside = pointInPoly(P, x0 + (i + 0.5) * cs, z0 + (j + 0.5) * cs);
      const sd = inside ? -d : d;
      if (sd < waterSD[k]) { waterSD[k] = sd; waterId[k] = p.id; }
    }
  }
  // ways: carriageway signed distance + nearest way. The cut texture gets its own copy with
  // square ends: a way's surface stops square at its last point, and ground cut away in a
  // round cap beyond it would leave a hole (the layout keeps the round field: no lots there)
  const cutSD = new Float32Array(N).fill(40);
  const cutId = new Uint8Array(N);
  for (const w of geo.ways) {
    const P = w.pts, half = w.w / 2;
    const off = w.offset || 0, n = P.length - 1;
    const C = (k) => [P[k][0] + w.nrm[k].nx * off, P[k][1] + w.nrm[k].nz * off];
    // the two end planes: nothing past them is cut (near the ends, so that a way curling
    // back on itself is not clipped), also where a short end segment would let the round
    // joint at the next vertex poke out
    const ends = [[C(0), C(1)], [C(n), C(n - 1)]].map(([e, f]) => { const dx = e[0] - f[0], dz = e[1] - f[1], l = Math.hypot(dx, dz) || 1; return [e[0], e[1], dx / l, dz / l]; });
    const reach = half + (w.sw || 0) + 30;
    for (let i = 0; i < n; i++) {
      const [ax, az] = C(i), [bx, bz] = C(i + 1);
      brush(ax, az, bx, bz, half + 24, (k, d, t, tr, x, z) => {
        const sd = d - half;
        if (sd < waySD[k]) { waySD[k] = sd; wayId[k] = w.idx; }
        for (const [ex, ez, ux, uz] of ends) if ((x - ex) * ux + (z - ez) * uz > 0 && Math.hypot(x - ex, z - ez) < reach) return;
        if (sd < cutSD[k]) { cutSD[k] = sd; cutId[k] = w.idx; }
      });
    }
  }
  const toI16 = (f) => { const o = new Int16Array(N); for (let k = 0; k < N; k++) o[k] = Math.round(clamp(f[k], -1000, 1000) * FS); return o; };
  geo.F = { coastSD, coastT, waterSD: toI16(waterSD), waterId, waySD: toI16(waySD), wayId };
  geo.waterBodies = [];
  for (const w of geo.waters) geo.waterBodies[w.id] = w;
  for (const p of geo.ponds) geo.waterBodies[p.id] = { ...p, kind: 'pond' };
  geo.wayByIdx = [];
  for (const w of geo.ways) geo.wayByIdx[w.idx] = w;

  // GPU cut texture: R inland water, G shore band (coast distance minus band width),
  // B ways: carriageway distance, stretched outside so that the pavement edge of every
  // way lands on 3 m (B < 0: carriageway, 0..3: pavement; railways 1..3), A street-grid coverage
  // (0 where a block or a street covers the ground; stamped by the layout)
  const tex = new Uint8Array(N * 4);
  const enc = (v) => clamp(Math.round(128 + v * 8), 0, 255);
  for (let k = 0; k < N; k++) {
    const st = coastT[k];
    const W = st ? SHORE_BY_ID[st].W : 0;
    const wd = cutSD[k], wy = geo.wayByIdx[cutId[k]];
    // railway corridors sit in 1..3: they open the blocks but not the streets they cross
    const rail = wy && wy.kind !== 'road';
    const b = !wy ? wd : rail ? (wd < 0 ? 1 : 1 + wd * (2 / Math.max(0.5, wy.sw))) : wd < 0 ? wd : wd * (3 / Math.max(0.5, wy.sw));
    // (rivers and canals open the ground as far as the outer edge of the path along them,
    // which shore.js paves; inside the shore band the shore covers the ground)
    const body = geo.waterBodies[waterId[k]];
    tex[k * 4] = enc(waterSD[k] - (body && body.walk && coastSD[k] / FS > W ? body.walk : 0));
    tex[k * 4 + 1] = enc(coastSD[k] / FS - W);
    tex[k * 4 + 2] = enc(b);
    tex[k * 4 + 3] = 255;
  }
  geo.tex = tex;
}

// Mark the ground the street grid covers (blocks, streets, junctions) in the alpha channel
// of the cut texture: the land base is drawn only where nothing else is. Cells count as
// covered only when they lie fully inside a rect, so the base tucks a little under the
// edges instead of leaving slits.
export function stampCoverage(geo, rects) {
  const { x0, z0, cs, nx, nz } = FIELD;
  const tex = geo.tex;
  for (const r of rects) {
    const i0 = Math.max(0, Math.ceil((r.x0 - x0) / cs)), i1 = Math.min(nx - 1, Math.floor((r.x1 - x0) / cs) - 1);
    const j0 = Math.max(0, Math.ceil((r.z0 - z0) / cs)), j1 = Math.min(nz - 1, Math.floor((r.z1 - z0) / cs) - 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) tex[(j * nx + i) * 4 + 3] = 0;
  }
}

// A cell shared by a block and the street beside it is covered by neither alone, so the rough
// ground would show there, inside a house that stands on the cell. Under buildings such cells
// count as covered too, when the pieces together leave no gap.
export function stampUnder(geo, rects, shells) {
  const { x0, z0, cs, nx, nz } = FIELD, tex = geo.tex, M = 8, open = new Map();
  for (const s of shells) {
    for (let j = Math.floor((s.z0 - z0) / cs); j <= Math.floor((s.z1 - z0) / cs); j++) for (let i = Math.floor((s.x0 - x0) / cs); i <= Math.floor((s.x1 - x0) / cs); i++) {
      if (i < 0 || j < 0 || i >= nx || j >= nz || tex[(j * nx + i) * 4 + 3] === 0) continue;
      open.set(j * nx + i, null);
    }
  }
  for (const r of rects) {
    for (let j = Math.floor((r.z0 - z0) / cs); j <= Math.floor((r.z1 - z0) / cs); j++) for (let i = Math.floor((r.x0 - x0) / cs); i <= Math.floor((r.x1 - x0) / cs); i++) {
      const k = j * nx + i;
      if (!open.has(k)) continue;
      const a = open.get(k) || new Uint8Array((M + 1) * (M + 1)); open.set(k, a);
      for (let q = 0; q <= M; q++) for (let p = 0; p <= M; p++) {
        const x = x0 + (i + p / M) * cs, z = z0 + (j + q / M) * cs;
        if (x >= r.x0 - 0.02 && x <= r.x1 + 0.02 && z >= r.z0 - 0.02 && z <= r.z1 + 0.02) a[q * (M + 1) + p] = 1;
      }
    }
  }
  for (const [k, a] of open) if (a && a.every((v) => v)) tex[k * 4 + 3] = 0;
}

// ------------------------------------------------------------------ queries (bilinear)
function sample(arr, x, z, scale, outside) {
  const { x0, z0, cs, nx, nz } = FIELD;
  const u = (x - x0) / cs - 0.5, v = (z - z0) / cs - 0.5;
  if (u < 0 || v < 0 || u >= nx - 1 || v >= nz - 1) return outside;
  const i = u | 0, j = v | 0, fu = u - i, fv = v - j, k = j * nx + i;
  return ((arr[k] * (1 - fu) + arr[k + 1] * fu) * (1 - fv) + (arr[k + nx] * (1 - fu) + arr[k + nx + 1] * fu) * fv) / scale;
}
function nearest(arr, x, z) {
  const { x0, z0, cs, nx, nz } = FIELD;
  const i = Math.floor((x - x0) / cs), j = Math.floor((z - z0) / cs);
  if (i < 0 || j < 0 || i >= nx || j >= nz) return 0;
  return arr[j * nx + i];
}
export function coastSD(geo, x, z) { return sample(geo.F.coastSD, x, z, FS, -200); }
export function shoreAt(geo, x, z) { return SHORE_BY_ID[nearest(geo.F.coastT, x, z)] || SHORE.seawall; }
// distance inland from the inner edge of the shore band (negative = shore or sea)
export function landSD(geo, x, z) { return coastSD(geo, x, z) - shoreAt(geo, x, z).W; }
export function waterSD(geo, x, z) { return sample(geo.F.waterSD, x, z, FS, 60); }
export function waterAt(geo, x, z) { return geo.waterBodies[nearest(geo.F.waterId, x, z)] || null; }
export function waySD(geo, x, z) { return sample(geo.F.waySD, x, z, FS, 40); }
export function wayAt(geo, x, z) { return geo.wayByIdx[nearest(geo.F.wayId, x, z)] || null; }
// distance from the outer edge of a way's pavement (negative inside the corridor)
export function wayCorridorSD(geo, x, z) {
  const w = wayAt(geo, x, z);
  return waySD(geo, x, z) - (w ? w.sw : 0);
}
