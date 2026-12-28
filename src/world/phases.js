// The timing plan of the city's traffic lights (signals.js draws them, cars, trams, buses and
// people read them). Every junction runs the same 80 seconds round, so that they can be tuned to
// each other: a big street gets the longer green, where two avenues meet a green arrow lets the
// cars turn right after the through traffic has stopped, and the start of each junction's round
// is set against its neighbours so that who gets away on green finds the next lights green
// too, both ways along the avenues as well as it can be done (planSignals).
//
// n.sg: { x: [from, to], z: [from, to] green of the roads along x / z, ax, az: [from, to] of the
// right-turn arrow or null, px, pz: [from, blinking from, to] for the people who cross the roads
// along x / z }, in seconds of the round; n.phase: how far the junction's round is ahead.
export const CYCLE = 80;
const Y = 3, RED = 2, ARROW = 7;
const mod = (v) => ((v % CYCLE) + CYCLE) % CYCLE;

const rankOf = (n, axis) => { let k = 0; for (const r of n.roads) if (r.axis === axis) k = Math.max(k, r.kind === 'arterial' ? (r.w >= 23 ? 5 : r.w >= 20 ? 4 : 3) : r.kind === 'street' ? (r.w >= 8.5 ? 1.5 : 1) : 0); return k; };
// people need the time to get over: how long before the end the green man blinks
const blinkOf = (w) => Math.max(4, Math.min(12, w / 1.5 - 4));

function phasesOf(n) {
  const wx = rankOf(n, 'x'), wz = rankOf(n, 'z');
  if (n.scramble) {
    // the two avenues in turn, then everybody on foot at once
    const g = 22, a = g + Y + RED, b = 2 * a;
    return { x: [0, g], z: [a, a + g], ax: null, az: null, px: [b, CYCLE - 8, CYCLE - 2], pz: [b, CYCLE - 8, CYCLE - 2] };
  }
  const arx = wx >= 3 && wz >= 3 && !n.roads.some((r) => r.axis === 'x' && r.tram), arz = wx >= 3 && wz >= 3 && !n.roads.some((r) => r.axis === 'z' && r.tram);
  const free = CYCLE - 2 * (Y + RED) - (arx ? ARROW : 0) - (arz ? ARROW : 0);
  const lo = Math.max(18, Math.min(24, n.wz / 1.5 + 6)), hi = Math.max(18, Math.min(24, n.wx / 1.5 + 6));   // (enough for the people crossing the other road)
  const gx = Math.round(Math.max(hi, Math.min(free - lo, (free * wx) / (wx + wz || 1)))), gz = free - gx;
  const tx = gx + Y + (arx ? ARROW : 0) + RED;
  return {
    x: [0, gx], z: [tx, tx + gz], ax: arx ? [gx + Y, gx + Y + ARROW - 1.5] : null, az: arz ? [tx + gz + Y, tx + gz + Y + ARROW - 1.5] : null,
    px: [tx, tx + gz - 2 - blinkOf(n.wz), tx + gz - 2], pz: [0, gx - 2 - blinkOf(n.wx), gx - 2],
  };
}

// What a platoon that gets away on green at one junction waits at the next, for every offset
// between the two rounds (mean seconds, travel time left out of it)
const curves = new Map();
function delays(a, b) {
  const key = a[0] + ',' + a[1] + ',' + b[0] + ',' + b[1];
  let D = curves.get(key);
  if (D) return D;
  D = new Float32Array(CYCLE);
  const ga = a[1] - a[0], gb = b[1] - b[0];
  for (let d = 0; d < CYCLE; d++) {
    let s = 0, w = 0;
    for (let t = 0; t < ga; t += 2) {
      // (most of them leave in the first half of the green)
      const p = mod(a[0] + t + d - b[0]), k = t < ga * 0.6 ? 1 : 0.5;
      s += k * (p < gb - 1 ? 0 : CYCLE - p + 2); w += k;
    }
    D[d] = s / w;
  }
  curves.set(key, D);
  return D;
}

const SPEED = { arterial: 11.5, street: 8 };
export function planSignals(city) {
  const list = city.nodes.filter((n) => n.signal);
  for (const n of list) { n.sg = phasesOf(n); n.phase = 0; n._ln = []; }
  // the next signals along every road, both ways
  for (const r of city.roads) {
    if (!SPEED[r.kind] || !r.stops) continue;
    let p = null;
    for (const s of r.stops) {
      if (!s.n.signal) continue;
      if (p) {
        const d = Math.abs(s.t - p.t), T = d / SPEED[r.kind], A = p.n, B = s.n, k = r.axis, w = (r.kind === 'arterial' ? (r.tram ? 9 : r.w >= 20 ? 7 : 4) : 1) * Math.max(0.15, 1 - d / 700);
        const f = delays(A.sg[k], B.sg[k]), g = delays(B.sg[k], A.sg[k]);
        A._ln.push({ o: B, w, T, out: f, back: g }); B._ln.push({ o: A, w, T, out: g, back: f });
      }
      p = s;
    }
  }
  // offset q of junction n against the neighbours whose offset is known
  const cost = (n, q) => { let c = 0; for (const l of n._ln) if (l.o._set) { const d = l.o.phase - q; c += l.w * (l.out[Math.round(mod(l.T + d)) % CYCLE] + l.back[Math.round(mod(l.T - d)) % CYCLE]); } return c; };
  const best = (n) => { let b = n.phase, bc = cost(n, b) - 1e-6; for (let q = 0; q < CYCLE; q++) { const c = cost(n, q); if (c < bc) { bc = c; b = q; } } return b; };
  // out from the busiest junction, always on to the one most tied to those already set
  const W = new Map(), todo = new Set(list);
  const settle = (n) => { n.phase = best(n); n._set = true; todo.delete(n); W.delete(n); for (const l of n._ln) if (!l.o._set) W.set(l.o, (W.get(l.o) || 0) + l.w); };
  while (todo.size) {
    let n = null, bw = 0;
    for (const [m, w] of W) if (w > bw) { bw = w; n = m; }
    if (!n) for (const m of todo) { let w = 0; for (const l of m._ln) w += l.w; if (!n || w > bw) { bw = w; n = m; } }
    settle(n);
  }
  // then each again against all its neighbours, until nothing moves
  for (let pass = 0; pass < 10; pass++) { let k = 0; for (const n of list) { const q = best(n); if (q !== n.phase) { n.phase = q; k++; } } if (!k) break; }
  let c = 0, w = 0; for (const n of list) for (const l of n._ln) { c += l.w * l.out[Math.round(mod(l.T + l.o.phase - n.phase)) % CYCLE]; w += l.w; }
  for (const n of list) { delete n._ln; delete n._set; }
  return { junctions: list.length, wait: c / (w || 1) };
}

const col = (g, p) => (p >= g[0] && p < g[1] ? 'g' : p >= g[1] && p < g[1] + Y ? 'y' : 'r');
const inb = (g, p) => !!g && p >= g[0] && p < g[1];
// what junction n shows at time t: x, z 'g' | 'y' | 'r' for the traffic along x / z, arrX, arrZ
// the right-turn arrows, pedX, pedZ whether people may cross the roads along x / z
export function signalState(n, t) {
  const S = n.sg, p = mod(t + n.phase);
  if (n._st && n._sp === p) return n._st;
  const s = n._st || (n._st = {});
  n._sp = p;
  s.x = col(S.x, p); s.z = col(S.z, p); s.arrX = inb(S.ax, p); s.arrZ = inb(S.az, p);
  s.pedX = p >= S.px[0] && p < S.px[2]; s.pedZ = p >= S.pz[0] && p < S.pz[2];
  s.scramble = !!n.scramble && s.pedX;
  s.flash = (s.pedX && p >= S.px[1]) || (s.pedZ && p >= S.pz[1]);
  s.p = p;
  return s;
}
// seconds of green left for the traffic along axis 'x' | 'z' (0: not green)
export function greenLeft(n, axis, t) { const p = mod(t + n.phase), g = n.sg[axis]; return p >= g[0] && p < g[1] ? g[1] - p : 0; }
