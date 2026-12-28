// The underground: three lines across the whole island. This plans where they run and how deep,
// the stations (each a box under an avenue: a concourse, and an island platform below it), and
// their entrances: stairs in the pavements round about, each with its way to the concourse.
// Nothing here is drawn; build.js makes the rooms, system.js runs them.
import { Path } from '../transit/path.js';
import { Frame } from '../kit.js';
import { CURB, SEA } from '../geo.js';

const STEP = 2;
// metres. Along a station: PL half the platform, CG the gates, CU the ends of the concourse;
// across it: PW the platform edge, TO the tracks, CV the concourse walls. HC, HP room heights,
// DROP from the concourse to the platform, RAIL from the platform to the rail top.
export const G = {
  PL: 38, PW: 4, TO: 5.42, TT: 2.05, SIDE: 1.95, CU: 30, CG: 17, CV: 7, HC: 2.9, HP: 3.5, DROP: 4.7, RAIL: 1.0, COVER: 1.9, TUN: 4.5,
  W: 2.1, WO: 1.8, OL: 5.1, RISE: 0.16, RUN: 0.29, LAND: 1.2, CW: 3.2, CH: 2.65, TAPER: 46, X: 44,
};
// the stairs and escalators inside a station: where they start on the concourse, how long, how wide
export const IN = { top: 13.4, wide: 2.3 };

export const METRO_LINES = [
  { id: 'M1', code: 'S', name: 'Sakura Line', jp: '桜線', color: '#e8862a', stations: [
    ['Nishi-Kaigan', '西海岸', -1300, 500, 'x'], ['Setagaya', '世田谷', -960, 500, 'x'], ['Shibuya', '渋谷', -500, 220, 'x'], ['Akasaka', '赤坂', -170, -66, 'x'],
    ['Tokyo', '東京', 436, -240, 'x'], ['Ningyōchō', '人形町', 560, -520, 'z'], ['Asakusa', '浅草', 730, -905, 'x'], ['Kiba', '木場', 1000, -905, 'x']] },
  { id: 'M2', code: 'A', name: 'Akane Line', jp: '茜線', color: '#c8323e', stations: [
    ['Kita-Futō', '北埠頭', 356, -1350, 'z'], ['Yanaka', '谷中', 266, -1080, 'z'], ['Akihabara', '秋葉原', 382, -760, 'z'], ['Tokyo', '東京', 382, -390, 'z'],
    ['Ginza', '銀座', 382, 110, 'z'], ['Shiba-kōen', '芝公園', 250, 650, 'z'], ['Tennōzu', '天王洲', 366, 1240, 'z']] },
  { id: 'M3', code: 'F', name: 'Fuji Line', jp: '藤線', color: '#8e4a9e', stations: [
    ['Ikebukuro', '池袋', -330, -905, 'x'], ['Nishi-Shinjuku', '西新宿', -890, -480, 'z'], ['Harajuku', '原宿', -890, -60, 'z'], ['Shibuya', '渋谷', -600, 340, 'z'],
    ['Ebisu', '恵比寿', -300, 500, 'x'], ['Azabu', '麻布', -20, 500, 'x'], ['Shinagawa', '品川', 150, 1153, 'x'], ['Konan', '港南', 720, 1140, 'x'],
    ['Ōi', '大井', 1240, 900, 'z'], ['Shibaura', '芝浦', 1240, 560, 'z'], ['Tsukiji', '築地', 1102, 110, 'z'], ['Fukagawa', '深川', 1131, -440, 'z']] },
];

const rectsMeet = (a, b, m = 0) => a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.z0 < b.z1 + m && a.z1 > b.z0 - m;
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// ------------------------------------------------------------------ stations
function makeStation(city, L, k) {
  const [name, jp, x0, z0, axis, deep = 0] = L.stations[k];
  let c = axis === 'x' ? z0 : x0, best = 70;
  const a = axis === 'x' ? x0 : z0;
  for (const r of city.roads) {
    if (r.axis !== axis || r.kind !== 'arterial' || a < r.a0 - 10 || a > r.a1 + 10) continue;
    const d = Math.abs(r.c - (axis === 'x' ? z0 : x0)) - r.w * 0.6;
    if (d < best) { best = d; c = r.c; }
  }
  const x = axis === 'x' ? a : c, z = axis === 'x' ? c : a, F = new Frame(x, z, axis === 'x' ? 0 : -Math.PI / 2);
  const st = { id: L.id + '-' + k, line: L, k, metro: true, name: { name, jp }, code: L.code + (k + 1), x, z, axis, F, deep, ent: [], ends: [false, false] };
  // the lowest street over it decides how deep it lies
  let lo = Infinity;
  for (let u = -G.PL - 4; u <= G.PL + 4; u += 4) for (let v = -14; v <= 14; v += 7) { const X = F.wx(u, v), Z = F.wz(u, v); lo = Math.min(lo, city.terrain.s(X, Z)); if (Math.abs(u) <= G.CU + 4 && Math.abs(v) < 8 && city.waterSD(X, Z) < 3) lo = Math.min(lo, SEA.bed + G.COVER - 0.7); }
  st.yc = lo - G.HC - G.COVER - deep;
  return st;
}

// ------------------------------------------------------------------ the way of a line
// Straight through its stations, easy curves between them; heights under everything above, with
// gentle grades and level through the stations.
// (a line planned later passes under the ones before it)
function wayOf(city, L, over) {
  const S = L.st, P = [];      // [x, z]
  const dirs = S.map((s, k) => { const a = S[Math.max(0, k - 1)], b = S[Math.min(S.length - 1, k + 1)], ax = s.axis; const d = ax === 'x' ? b.x - a.x : b.z - a.z; return ax === 'x' ? [Math.sign(d) || 1, 0] : [0, Math.sign(d) || 1]; });
  const H = G.PL + 14, push = (x, z) => P.push([x, z]);
  S.forEach((s, k) => {
    const d = dirs[k]; s.dir = d;
    for (let t = k ? -H : -G.PL - 8; t < (k < S.length - 1 ? H : G.PL + 8); t += STEP) push(s.x + d[0] * t, s.z + d[1] * t);
    if (k === S.length - 1) { push(s.x + d[0] * (G.PL + 8), s.z + d[1] * (G.PL + 8)); return; }
    const q = S[k + 1], e = dirs[k + 1], A = [s.x + d[0] * H, s.z + d[1] * H], B = [q.x - e[0] * H, q.z - e[1] * H], D = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const m = D * (Math.abs(d[0] * e[0] + d[1] * e[1]) > 0.5 ? 0.45 : 0.56), a1 = [A[0] + d[0] * m, A[1] + d[1] * m], b1 = [B[0] - e[0] * m, B[1] - e[1] * m];
    const n = Math.ceil(D * 1.15 / STEP);
    for (let i = 0; i < n; i++) { const t = i / n, u = 1 - t; push(u * u * u * A[0] + 3 * u * u * t * a1[0] + 3 * u * t * t * b1[0] + t * t * t * B[0], u * u * u * A[1] + 3 * u * u * t * a1[1] + 3 * u * t * t * b1[1] + t * t * t * B[1]); }
  });
  const n = P.length, s = [0];
  for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  // where the stations lie along it
  for (const q of S) { let bd = 1e9; for (let i = 0; i < n; i++) { const d = Math.hypot(P[i][0] - q.x, P[i][1] - q.z); if (d < bd) { bd = d; q.s = s[i]; } } }
  // how high the rails may lie at each point
  const lim = P.map(([x, z]) => {
    let y = city.terrain.s(x, z) - 6.6 - G.TUN + 1.2;
    const w = city.waterSD(x, z), c = city.coastSD(x, z);
    if (w < 9 || c < 14) y = Math.min(y, (c < 0 ? SEA.deep : SEA.bed) - 1.6 - G.TUN);
    for (const o of over) { const W = o.way; for (let i = 0; i < W.pts.length; i += 3) if (Math.abs(W.pts[i][0] - x) < 17 && Math.abs(W.pts[i][1] - z) < 17) y = Math.min(y, W.y[i] - G.TUN - 1.7); }
    return y;
  });
  const g = 0.042, Y = new Float64Array(n);
  for (let it = 0; it < 6; it++) {
    for (let i = 0; i < n; i++) Y[i] = lim[i];
    for (const q of S) for (let i = 0; i < n; i++) { const d = Math.abs(s[i] - q.s); if (d < G.PL + 74) Y[i] = Math.min(Y[i], q.yc - G.DROP - G.RAIL); }
    for (let i = 1; i < n; i++) Y[i] = Math.min(Y[i], Y[i - 1] + g * (s[i] - s[i - 1]));
    for (let i = n - 2; i >= 0; i--) Y[i] = Math.min(Y[i], Y[i + 1] + g * (s[i + 1] - s[i]));
    let moved = false;
    for (const q of S) { let lo = Infinity; for (let i = 0; i < n; i++) if (Math.abs(s[i] - q.s) < G.PL + 12) lo = Math.min(lo, Y[i]); if (lo < q.yc - G.DROP - G.RAIL - 0.01) { q.yc = lo + G.DROP + G.RAIL; moved = true; } }
    if (!moved) break;
  }
  // (rounded, but level in the stations)
  const y = Float64Array.from(Y), R = 9;
  for (let i = 0; i < n; i++) { let a = 0, c = 0; for (let j = Math.max(0, i - R); j <= Math.min(n - 1, i + R); j++) { a += Y[j]; c++; } y[i] = a / c; }
  for (const q of S) for (let i = 0; i < n; i++) { const d = Math.abs(s[i] - q.s) - G.PL - 6, f = q.yc - G.DROP - G.RAIL; if (d < 12) y[i] = f + (y[i] - f) * smooth(d / 12); }
  return { pts: P, s, y, total: s[n - 1] };
}

// how far the tracks lie from the middle at distance s along the line: apart in the stations,
// close together between them
function spread(L, s) {
  let k = 0;
  for (const q of L.st) k = Math.max(k, 1 - smooth((Math.abs(s - q.s) - G.PL - 3) / G.TAPER));
  return G.TT + (G.TO - G.TT) * k;
}
export function frameAt(W, s) {
  const S = W.s, n = S.length;
  let lo = 0, hi = n - 1;
  if (s <= 0) hi = 1; else if (s >= S[n - 1]) lo = n - 2; else while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
  const a = W.pts[lo], b = W.pts[hi], l = S[hi] - S[lo] || 1e-6, t = (s - S[lo]) / l;
  return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, y: W.y[lo] + (W.y[hi] - W.y[lo]) * t, tx: (b[0] - a[0]) / l, tz: (b[1] - a[1]) / l };
}
// a track: from s0 to s1 (either way), o(s) metres to the left of the way out
function track(W, s0, s1, o) {
  const pts = [], us = [], n = Math.ceil(Math.abs(s1 - s0) / STEP) + 1;
  // (directions taken over a few metres, so that the offset track has no kinks)
  for (let i = 0; i < n; i++) {
    const s = s0 + (s1 - s0) * i / (n - 1), a = frameAt(W, s - 2), b = frameAt(W, s + 2), f = frameAt(W, s), l = Math.hypot(b.x - a.x, b.z - a.z) || 1, tx = (b.x - a.x) / l, tz = (b.z - a.z) / l, off = o(s);
    pts.push(f.x + tz * off, f.y, f.z - tx * off); us.push(s);
  }
  return new Path(pts, false, us);
}

// ------------------------------------------------------------------ entrances
// a stair of height H: its flights and landings along x
export function stairOf(H) {
  const n = Math.max(1, Math.round(H / G.RISE)), rise = H / n, parts = [], fl = n > 44 ? 3 : n > 22 ? 2 : 1;
  let x = 0, y = 0, done = 0;
  for (let f = 0; f < fl; f++) {
    const m = f === fl - 1 ? n - done : Math.round(n / fl);
    parts.push({ x0: x, x1: x + m * G.RUN, y0: y, y1: y - m * rise, n: m });
    x += m * G.RUN; y -= m * rise; done += m;
    if (f < fl - 1) { parts.push({ x0: x, x1: x + G.LAND, y0: y, y1: y, n: 0 }); x += G.LAND; }
  }
  return { n, rise, parts, len: x, H };
}

const SIDES = { n: { h: true, out: -1, ax: 'x' }, s: { h: true, out: 1, ax: 'x' }, w: { h: false, out: -1, ax: 'z' }, e: { h: false, out: 1, ax: 'z' } };

// the ways from the foot of a stair (a point in station coordinates) to the concourse: one or
// two straight legs as rectangles [u0, v0, u1, v1], and the end of the concourse they reach
function waysFrom(u, v) {
  const w = G.CW / 2, out = [], end = (e) => e * (G.CG + G.CU) / 2;
  const leg = (a, b, c, d) => [Math.min(a, c) - w, Math.min(b, d) - w, Math.max(a, c) + w, Math.max(b, d) + w];
  for (const e of [-1, 1]) {
    const i = e < 0 ? 0 : 1;
    // straight across into the side of the hall
    if (Math.abs(u) > G.CG + w + 0.3 && Math.abs(u) < G.CU - w - 0.3 && Math.sign(u) === e && Math.abs(v) > G.CV) { const s = Math.sign(v); out.push({ end: i, legs: [[u - w, Math.min(v + s * w, s * G.CV), u + w, Math.max(v + s * w, s * G.CV)]], len: Math.abs(v) - G.CV }); }
    // along the avenue outside the hall, then across into it
    if (Math.abs(v) > G.CV + w + 0.7) {
      const s = Math.sign(v), c = end(e);
      if (Math.abs(u - c) > w) { const a = leg(u, v, c, v), b = [c - w, Math.min(v - s * w, s * G.CV), c + w, Math.max(v - s * w, s * G.CV)]; out.push({ end: i, legs: [a, b], len: Math.abs(u - c) + Math.abs(v) - G.CV + 3 }); }
    }
    // across to the middle, then into the end of the hall
    if (e * u > G.CU + w + 0.7) {
      const t = Math.max(-G.CV + w + 0.4, Math.min(G.CV - w - 0.4, v)), a = leg(u, v, u, t), o = Math.abs(v - t) < 0.01 ? 1 : -1, b = [Math.min(u + o * e * w, e * G.CU), t - w, Math.max(u + o * e * w, e * G.CU), t + w];
      out.push({ end: i, legs: Math.abs(v - t) < 0.01 ? [b] : [a, b], len: Math.abs(v - t) + Math.abs(u) - G.CU + (Math.abs(v - t) < 0.01 ? 0 : 3) });
    }
  }
  return out;
}

function candidates(city, st) {
  const T = city.terrain, F = st.F, out = [], R = 105, rail = city.rail.pts;
  for (const blk of city.blocks) {
    if (blk.type !== 'urban' || blk.x1 < st.x - R || blk.x0 > st.x + R || blk.z1 < st.z - R || blk.z0 > st.z + R) continue;
    for (const k in SIDES) {
      const sd = SIDES[k], sw = blk.sw[k];
      if (!(sw >= 3.9)) continue;
      const a0 = (sd.h ? blk.x0 : blk.z0) + 9, a1 = (sd.h ? blk.x1 : blk.z1) - 9, edge = k === 'n' ? blk.z0 : k === 's' ? blk.z1 : k === 'w' ? blk.x0 : blk.x1;
      const c = edge - sd.out * (0.38 + G.W / 2);
      const doors = [];
      for (const lot of blk.lots) for (const v of (lot.b && lot.b.venues) || []) { const A = v.approach; if (Math.abs((sd.h ? A.z : A.x) - edge) < sw + 2.5) doors.push(sd.h ? A.x : A.z); }
      for (const d of [-1, 1]) for (let a = a0; a <= a1; a += 2) {
        // a: the first step; the stair goes down along the kerb in direction d
        const b = a + d * (G.OL + 0.3); if (b < a0 || b > a1 || a - d * 2 < a0 - 3 || a - d * 2 > a1 + 3) continue;
        const at = (t) => (sd.h ? [t, c] : [c, t]);
        const mid = at((a + b) / 2);
        if (Math.hypot(mid[0] - st.x, mid[1] - st.z) > R) continue;
        let bad = false;
        for (let t = -2; t <= G.OL + 1; t += 1) { const [x, z] = at(a + d * t); if (city.blockedAt(x, z, 2.2) || city.waterSD(x, z) < 12 || city.coastSD(x, z) < 24 || (city.onCarLot && city.onCarLot(x, z, 4)) || (city.parkAt && city.parkAt(x, z))) { bad = true; break; } }
        if (bad) continue;
        if (city.footbridges.some((f) => Math.hypot(f.x - mid[0], f.z - mid[1]) < 27)) continue;
        if (rail.some((p) => Math.abs(p[0] - mid[0]) < 15 && Math.abs(p[1] - mid[1]) < 15)) continue;
        if (city.allStations.some((s) => Math.hypot(s.x - mid[0], s.z - mid[1]) < 26)) continue;
        const [x, z] = at(a), gy = T.s(x, z) + CURB, H = gy - st.yc;
        // (the pavement may not fall away under the first steps)
        const ge = T.s(...at(b)) + CURB; if (Math.abs(ge - gy) > 0.55) continue;
        const S = stairOf(H), foot = at(a + d * (S.len + 1.1)), [u, v] = F.local(foot[0], foot[1]);
        const door = doors.reduce((m, q) => { const lo = Math.min(a, b) - 1, hi = Math.max(a, b) + 1; return m + (q > lo && q < hi ? 1 : 0); }, 0);
        out.push({ x, z, horiz: sd.h, d, out: sd.out, k, blk, sw, gy, H, S, u, v, door, mid, box: rectOf(at(a), at(a + d * S.len), sd.h, G.W / 2), hole: rectOf(at(a), at(a + d * G.OL), sd.h, G.WO / 2), top: rectOf(at(a - d * 2.4), at(b), sd.h, G.W / 2) });
      }
    }
  }
  return out;
}
const rectOf = (p, q, h, w) => (h ? { x0: Math.min(p[0], q[0]), x1: Math.max(p[0], q[0]), z0: p[1] - w, z1: p[1] + w } : { x0: p[0] - w, x1: p[0] + w, z0: Math.min(p[1], q[1]), z1: Math.max(p[1], q[1]) });

function placeEntrances(city, st, all) {
  const T = city.terrain, F = st.F, hall = F.rect(-G.CU, -G.CV, G.CU, G.CV), L = [];
  for (const c of candidates(city, st)) {
    if (rectsMeet(c.box, hall, 0.8)) continue;
    for (const w of waysFrom(c.u, c.v)) {
      const legs = w.legs.map((r) => F.rect(...r));
      // clear of the hall except where it opens into it, and deep enough under the streets
      const paid = F.rect(-G.CG, -G.CV, G.CG, G.CV);
      if (legs.some((r) => rectsMeet(r, paid, 0.5))) continue;
      if (legs.length > 1 && rectsMeet(legs[0], hall, 0.5)) continue;
      // (nor may it run back under its own stair)
      { const l = rectOf([c.x, c.z], c.horiz ? [c.x + c.d * (c.S.len - 0.9), c.z] : [c.x, c.z + c.d * (c.S.len - 0.9)], c.horiz, G.W / 2); if (legs.some((r) => rectsMeet(r, l))) continue; }
      let ok = true;
      for (const r of legs) for (let i = 0; i <= 4 && ok; i++) for (let j = 0; j <= 1; j++) if (T.s(r.x0 + (r.x1 - r.x0) * i / 4, r.z0 + (r.z1 - r.z0) * j) < st.yc + G.CH + 0.8) ok = false;
      if (!ok || w.len > 85) continue;
      // (which quarter of the station's surroundings it serves)
      const [mu, mv] = F.local(...c.mid);
      L.push({ ...c, legs, end: w.end, ways: w.legs, len: w.len, q: (mu > 0 ? 1 : 0) + (mv > 0 ? 2 : 0), cost: w.len + c.S.len * 0.5 + c.door * 14 + (w.end !== (mu > 0 ? 1 : 0) ? 30 : 0) });
    }
  }
  L.sort((a, b) => a.cost - b.cost);
  const got = [];
  const clash = (a, b) => rectsMeet(a.box, b.box, 0.6) || b.legs.some((r) => rectsMeet(a.box, r, 0.4)) || a.legs.some((r) => rectsMeet(b.box, r, 0.4)) || a.legs.some((r) => b.legs.some((q) => rectsMeet(r, q, 0.9))) || Math.hypot(a.mid[0] - b.mid[0], a.mid[1] - b.mid[1]) < 24;
  for (const pass of [0, 1]) for (const c of L) {
    if (got.length >= 4) break;
    if (!pass && got.some((o) => o.q === c.q)) continue;
    if (pass && (got.length >= 3 || c.cost > 60)) continue;
    // (the foot of its own stair may touch only its own way)
    if (rectsMeet(c.box, c.legs[c.legs.length - 1], 0.3) && c.legs.length > 1) continue;
    if (got.some((o) => clash(c, o)) || all.some((o) => rectsMeet(o.box, c.box, 1.2) || Math.hypot(o.mid[0] - c.mid[0], o.mid[1] - c.mid[1]) < 24 || (Math.abs(o.st.yc - st.yc) < 4.5 && clash(c, o)))) continue;
    got.push(c);
  }
  got.forEach((c, i) => {
    const e = { ...c, st, n: i, id: st.id + '.' + i, line: st.line, F: new Frame(c.x, c.z, c.horiz ? (c.d > 0 ? 0 : Math.PI) : (c.d > 0 ? -Math.PI / 2 : Math.PI / 2), c.gy) };
    // (other parts of the city plan ask for the middle of what stands on the pavement)
    e.tx = c.x; e.tz = c.z; e.x = c.mid[0]; e.z = c.mid[1];
    st.ent.push(e); st.ends[c.end] = true; all.push(e);
  });
  return got.length;
}

// ------------------------------------------------------------------ all of it
export function planMetro(city) {
  const M = city.metro = { lines: [], stations: [], entrances: [] };
  for (const L0 of METRO_LINES) {
    const L = { ...L0 };
    L.st = L0.stations.map((q, k) => makeStation(city, L, k));
    L.way = wayOf(city, L, M.lines);
    M.lines.push(L); M.stations.push(...L.st);
  }
  for (const st of M.stations) placeEntrances(city, st, M.entrances);
  // openings in the pavements, and the rooms below them, looked up by 16 m cells
  const C = 16, cell = new Map(), key = (x, z) => Math.floor(x / C) * 8192 + Math.floor(z / C);
  for (const e of M.entrances) { const r = e.hole; for (let i = Math.floor(r.x0 / C); i <= Math.floor(r.x1 / C); i++) for (let j = Math.floor(r.z0 / C); j <= Math.floor(r.z1 / C); j++) { const k = i * 8192 + j; if (!cell.has(k)) cell.set(k, []); cell.get(k).push(e); } (e.blk.metro || (e.blk.metro = [])).push(e); }
  M.openAt = (x, z) => { const L = cell.get(key(x, z)); if (L) for (const e of L) { const r = e.hole; if (x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) return e; } return null; };
  // The rooms (a little wider than they are): below y1 there is no ground in them. kind: 's' stair,
  // 'w' way, 'h' concourse, 'p' platform
  const rooms = new Map(), all = [], add = (kind, r, y0, y1, st, e, m = 0.7) => { const v = { kind, st, e, x0: r.x0 - m, x1: r.x1 + m, z0: r.z0 - m, z1: r.z1 + m, y0, y1, r }; all.push(v); for (let i = Math.floor(v.x0 / C); i <= Math.floor(v.x1 / C); i++) for (let j = Math.floor(v.z0 / C); j <= Math.floor(v.z1 / C); j++) { const k = i * 8192 + j; if (!rooms.has(k)) rooms.set(k, []); rooms.get(k).push(v); } };
  for (const st of M.stations) {
    const F = st.F; st.hallR = F.rect(-G.CU, -G.CV, G.CU, G.CV); st.platR = F.rect(-G.PL - 2, -G.TO - G.SIDE, G.PL + 2, G.TO + G.SIDE);
    add('h', st.hallR, st.yc - 1, st.yc + G.HC + 0.6, st, null); add('p', st.platR, st.yc - G.DROP - 2, st.yc - 0.6, st, null);
    for (const e of st.ent) { add('s', e.box, st.yc - 1, e.gy - 0.35, st, e, 0.5); for (const r of e.legs) add('w', r, st.yc - 1, st.yc + G.CH + 0.6, st, e); }
  }
  M.rooms = all;
  // is there no ground at (x, z) for somebody at height y? (in a stair: once it has been built)
  // (M.free: a height below which there is no ground anywhere, for somebody riding in a tunnel)
  M.free = -Infinity;
  M.open = (x, z, y) => {
    if (y < M.free) return true;
    const L = rooms.get(key(x, z)); if (!L) return false;
    for (const v of L) { if (x < v.x0 || x > v.x1 || z < v.z0 || z > v.z1) continue; if (y < v.y1) { if (y > v.y0 - 60) return true; } else if (v.kind === 's' && v.e.live) { const r = v.e.hole; if (x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) return true; } }
    return false;
  };
  // the room that somebody (or the camera) at that place is in
  M.roomAt = (x, y, z) => {
    const L = rooms.get(key(x, z)); if (!L) return null; let b = null;
    for (const v of L) { const r = v.r, m = 0.12; if (x < r.x0 - m || x > r.x1 + m || z < r.z0 - m || z > r.z1 + m || y > v.y1 || y < v.y0) continue; if (!b || 'phws'.indexOf(v.kind) < 'phws'.indexOf(b.kind)) b = v; }
    return b;
  };
  city.subwayEntrances = M.entrances;
  return M;
}

// the services for the transit network
export function metroServices(city, stock) {
  const out = [];
  for (const L of city.metro.lines) {
    const W = L.way, S = L.st, a = S[0], b = S[S.length - 1], len = stock.cars * stock.carLen, H = len / 2, m = 1.5;
    const w = (s) => spread(L, s), xa = a.s + G.PL + 3 + G.TAPER, xb = b.s - G.PL - 3 - G.TAPER, X = G.X;
    // the way back changes over to the other track just before either end
    const back = (s) => (s >= xb ? w(s) : s >= xb - X ? w(s) * (1 - 2 * smooth((xb - s) / X)) : s > xa + X ? -w(s) : s > xa ? w(s) * (1 - 2 * smooth((s - xa) / X)) : w(s));
    const pO = track(W, a.s - H - m, b.s + H + m, w), pI = track(W, b.s + H + m, a.s - H - m, back);
    const stops = (p, inb) => S.map((q) => ({ s: p.sOfU(q.s) + H, st: q, side: inb && (q === a || q === b) ? 1 : -1 })).sort((p1, p2) => p1.s - p2.s);
    const r = { id: L.id, lineId: L.id, name: L.name, jp: L.jp, color: L.color, code: L.code, kind: 'metro', stock, closed: false, count: Math.max(4, Math.round(W.total / 520)),
      term: { hold: [H + (b.s - xb) + X + 6, H + (xa - a.s) + X + 6], clear: [H + (xa - a.s) + X + 4, H + (b.s - xb) + X + 4] },
      legs: [{ path: pO, stops: stops(pO, false), dest: b.name, to: b }, { path: pI, stops: stops(pI, true), dest: a.name, to: a }] };
    L.route = r; L.xs = [xa, xb]; out.push(r);
  }
  return out;
}
export { spread };
