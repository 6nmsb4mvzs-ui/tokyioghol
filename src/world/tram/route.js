// The tram lines: where the cars stop, their platforms, the two tracks with the crossovers at
// the ends, and the lights they wait at. A stop has its two platforms on the near side of a
// junction with lights, so that a tram takes on its passengers while the light is red, and the
// platforms are reached over the zebra crossing. At the ends both ways use one platform: the
// tram turns round there by changing ends and moves over to the other track.
import { linePath, smooth } from '../transit/track.js';

// metres from the middle of the road; TO: the tracks
export const TR = { TO: 1.6, half: 1.2, p0: 2.95, p1: 4.5, ph: 0.27, pl: 21.5, line: 6.6, near: 6.2, X: 22, wire: 4.75 };
// (kept off the freight line's level crossings)
const LIMIT = { T1: [-1e9, 1120], T3: [-1250, 1e9], T4: [-1e9, 1052] };
const COUNT = 6;
const NAMES = {
  T1: [['Nishi-Kaigan', '西海岸'], ['Shimokitazawa', '下北沢'], ['Shibuya Crossing', '渋谷交差点'], ['Roppongi', '六本木'], ['Ginza-nishi', '銀座西'], ['Ginza', '銀座'], ['Tsukiji', '築地']],
  T2: [['Akabane', '赤羽'], ['Ōkubo-dōri', '大久保通'], ['Shinjuku-dōri', '新宿通'], ['Harajuku', '原宿'], ['Shibuya Crossing', '渋谷交差点'], ['Naka-Meguro', '中目黒'], ['Meguro-minami', '目黒南'], ['Gotanda', '五反田']],
  T3: [['Kita-Futō', '北埠頭'], ['Kuramae', '蔵前'], ['Ningyōchō', '人形町'], ['Ginza', '銀座'], ['Shiba Park', '芝公園'], ['Shiba-minami', '芝南'], ['Tennōzu', '天王洲']],
  T4: [['Kōenji', '高円寺'], ['Kōenji-higashi', '高円寺東'], ['Ōkubo-dōri', '大久保通'], ['Kagurazaka', '神楽坂'], ['Yanaka', '谷中'], ['Kuramae', '蔵前'], ['Kiba', '木場']],
};

// the junctions with lights along a line; ones too close together for a tram to wait between
// them count as one
function clustersOf(L, roads) {
  const nodes = [];
  for (const r of roads) for (const s of r.stops) if (s.n.signal && !nodes.some((q) => q.n === s.n)) nodes.push({ n: s.n, t: L.axis === 'x' ? s.n.x : s.n.z, h: (L.axis === 'x' ? s.n.wx : s.n.wz) / 2 });
  nodes.sort((a, b) => a.t - b.t);
  const out = [];
  for (const q of nodes) {
    const c = out[out.length - 1];
    if (c && q.t - q.h - c.b < 27) { c.b = Math.max(c.b, q.t + q.h); c.ns.push(q.n); }
    else out.push({ a: q.t - q.h, b: q.t + q.h, ns: [q.n] });
  }
  for (const c of out) {
    c.big = c.ns.some((n) => n.roads.some((r) => r.axis !== L.axis && r.kind === 'arterial'));
    c.x = c.ns.some((n) => n.roads.some((r) => r.axis !== L.axis && r.tram));
  }
  return out;
}

function planLine(city, L, stock, nameOf) {
  const roads = city.tramRoads.filter((r) => r.tram === L.id).sort((a, b) => a.a0 - b.a0);
  const t0 = roads[0].a0, t1 = roads[roads.length - 1].a1, [l0, l1] = LIMIT[L.id] || [-1e9, 1e9], len = stock.cars * stock.carLen;
  const cl = clustersOf(L, roads), n = cl.length, PL = TR.pl;
  // free stretch before junction i (i = n: after the last one)
  const lo = (i) => (i > 0 ? cl[i - 1].b + TR.near : t0 + 4), hi = (i) => (i < n ? cl[i].a - TR.near : t1 - 4);
  const fitO = (i) => hi(i) - lo(i) >= PL, fitI = (i) => hi(i + 1) - lo(i + 1) >= PL;
  let i0 = 0; while (!(fitO(i0) && cl[i0].a > l0)) i0++;
  let e = null;
  if (t1 < l1 && hi(n) - lo(n) >= PL) e = { i: n, front: hi(n) - 0.6 };
  else { let k = n - 1; while (!(fitO(k) && cl[k].a < l1)) k--; e = { i: k, front: cl[k].a - TR.line }; }
  const front0 = cl[i0].a - TR.line;
  // which junctions get a stop: about every 390 m, rather at the big crossings, always where two
  // lines meet
  const cand = []; for (let i = i0 + 1; i < e.i; i++) if (fitO(i) && fitI(i)) cand.push(i);
  const T = [front0, ...cand.map((i) => (cl[i].a + cl[i].b) / 2), e.front], must = (k) => k > 0 && k <= cand.length && cl[cand[k - 1]].x;
  const best = [0], from = [-1];
  for (let k = 1; k < T.length; k++) {
    best[k] = Infinity;
    for (let j = k - 1; j >= 0; j--) {
      const g = T[k] - T[j], c = best[j] + ((g - 390) / 110) ** 2 + (g < 230 ? 60 : 0) + (k <= cand.length && !cl[cand[k - 1]].big ? 0.5 : 0);
      if (c < best[k]) { best[k] = c; from[k] = j; }
      if (must(j)) break;
    }
  }
  const mid = []; for (let k = from[T.length - 1]; k > 0; k = from[k]) mid.unshift(cand[k - 1]);
  // the crossovers, in the first stretch from either end with the room for one
  const X = TR.X, isMid = new Set(mid);
  let s = i0 + 1; while (hi(s) - (lo(s) + (isMid.has(s - 1) ? PL + 2 : 0)) < X + 2) s++;
  const xs = lo(s) + (isMid.has(s - 1) ? PL + 2 : 0) + 1;
  let q = e.i; const top = (i) => hi(i) - (i === e.i ? PL + 2 : 0), bot = (i) => lo(i) + (isMid.has(i - 1) ? PL + 2 : 0);
  while (top(q) - bot(q) < X + 2) q--;
  const xe = top(q) - 1;
  return { ...L, roads, cl, i0, e, mid, front0, len, t0, t1, xs, xe, s, q, lo, hi };
}

const at = (L, t, o) => (L.axis === 'x' ? [t, L.c - o] : [L.c + o, t]);

export function tramServices(city, stock, nameOf) {
  const out = [], T = { lines: [], stops: [], plats: [], poles: [], tracks: [] };
  const Y = (x, z) => city.terrain.s(x, z), TO = TR.TO, X = TR.X;
  for (const L0 of city.tramLines) {
    if (!city.tramRoads.some((r) => r.tram === L0.id)) continue;
    const P = planLine(city, L0, stock, nameOf), { cl, len, front0, e, xs, xe } = P, L = P;
    const line = { pts: [at(L, P.t0, 0), at(L, P.t1, 0)], s: [0, P.t1 - P.t0] }, u = (t) => t - P.t0;
    const oIn = (v) => { const t = v + P.t0; return t >= xe ? TO : t >= xe - X ? TO - 2 * TO * smooth((xe - t) / X) : t > xs + X ? -TO : t > xs ? -TO + 2 * TO * smooth((xs + X - t) / X) : TO; };
    const pO = linePath(city, line, u(front0 - len - 2), u(e.front + 2), () => TO, Y), pI = linePath(city, line, u(e.front + 2), u(front0 - len - 2), oIn, Y);
    // stops: [t of the middle of the junction, front outbound, front inbound]
    const defs = [[front0, front0, front0 - len, -1], ...P.mid.map((i) => [(cl[i].a + cl[i].b) / 2, cl[i].a - TR.line, cl[i].b + TR.line, i]), [e.front, e.front, e.front - len, -1]];
    const stops = defs.map(([t, fo, fi, i], k) => {
      const [x, z] = at(L, i < 0 ? fo - len / 2 : t, 0), st = { id: L.id + '-' + k, line: L, x, z, tram: true, k };
      const nm = NAMES[L.id] && NAMES[L.id].length === defs.length && NAMES[L.id][k]; st.name = nm ? { name: nm[0], jp: nm[1] } : nameOf(city, x, z); st.x2 = i >= 0 && cl[i].x;
      const end = i < 0, a0 = fo - TR.pl + (TR.line - TR.near), a1 = fo + (TR.line - TR.near);
      // (at the very end of the avenue the platform reaches back to the crossing)
      T.plats.push({ st, line: L, side: 1, a0: end && k > 0 && e.i === cl.length ? P.lo(e.i) : a0, a1, ramp: end && k > 0 && e.i === cl.length ? -1 : 1, end });
      if (!end) T.plats.push({ st, line: L, side: -1, a0: fi - (TR.line - TR.near), a1: fi + TR.pl - (TR.line - TR.near), ramp: -1, end });
      T.stops.push(st);
      return { st, fo, fi, end };
    });
    const sig = (path, up) => cl.map((c) => ({ s: path.sOfU(u(up ? c.a - TR.line : c.b + TR.line)), ns: c.ns, ax: L.axis, len: c.b - c.a + TR.line, c }))
      .filter((g) => g.s > 0 && (up ? g.c.a - TR.line < e.front - 1 : g.c.b + TR.line <= e.front - len + 0.5 && g.c.a > front0 - 1)).sort((a, b) => a.s - b.s);
    // a tram for the end of the line waits short of the crossover while another is still there
    const wait = (xl, j, up) => { const c = up ? cl[j - 1] : cl[j]; if (up) return !c || xl - 2 - len - 1 > c.b ? xl - 2 : c.a - TR.line; return !c || xl + 2 + len + 1 < c.a ? xl + 2 : c.b + TR.line; };
    const hold0 = e.front - wait(xe - X, P.q, true), hold1 = wait(xs + X, P.s, false) - (front0 - len);
    const r = {
      id: L.id, lineId: L.id, name: 'Tram ' + L.code, jp: '市電' + L.code + '系統', color: L.color, code: L.code, kind: 'tram', stock, closed: false, count: COUNT,
      term: { hold: [hold0, hold1], clear: [pO.sOfU(u(xs + X)) + 1, pI.sOfU(u(xe - X)) + 1] },
      legs: [
        { path: pO, stops: stops.map((q) => ({ s: pO.sOfU(u(q.fo)), st: q.st, side: 1 })), dest: stops[stops.length - 1].st.name, from: stops[0].st.name, signals: sig(pO, true) },
        { path: pI, stops: stops.map((q) => ({ s: pI.sOfU(u(q.fi)), st: q.st, side: q.end ? -1 : 1 })).reverse(), dest: stops[0].st.name, from: stops[stops.length - 1].st.name, signals: sig(pI, false) },
      ],
    };
    L.route = r; T.lines.push(L);
    T.tracks.push({ line: L, path: pO }, { line: L, path: pI, from: pI.sOfU(u(xe)), to: pI.sOfU(u(xs)) });
    // posts for the wire between the two tracks, clear of the junctions and the crossovers
    const free = (t) => !cl.some((c) => t > c.a - 7 && t < c.b + 7) && !(t > xs - 3 && t < xs + X + 3) && !(t > xe - X - 3 && t < xe + 3) && !(city.footbridges || []).some((f) => f.axis === L.axis && Math.abs(f.c - L.c) < 1 && Math.abs(f.a - t) < 5);
    for (let t = front0 - len - 1, last = -1e9; t < e.front + 2; t += 1) if (t - last >= 33 && free(t)) { const [x, z] = at(L, t, 0); T.poles.push({ x, z, axis: L.axis }); last = t; }
    out.push(r);
  }
  T.at = at;
  city.tram = T;
  return out;
}
