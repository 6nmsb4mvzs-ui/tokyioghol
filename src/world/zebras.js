// Where people cross on a zebra. Not at every corner: where avenues meet, where the tram stops, and in
// between at a junction with lights every hundred metres or so; small streets have one here and there.
// The road markings, the lights for people, the studded slabs, the beeping and the people themselves
// (npc/nav.js) all read this one plan. n.zeb: junction n has at least one.
import { blockAt } from './cables.js';

const { abs, max, min, hypot } = Math;
const keyOf = (n, e) => n.id + ':' + e.id;

// the piece of road that leaves junction n towards (dx, dz)
export function armOf(n, dx, dz) {
  for (const e of n.edges) { const o = e.a === n ? e.b : e.a, x = e.road.axis === 'x'; if (x === abs(dx) > 0.5 && (x ? (o.x - n.x) * dx : (o.z - n.z) * dz) > 0) return e; }
  return null;
}
// is there a zebra over the road that leaves junction n towards (dx, dz)?
export function zebraAt(city, n, dx, dz) { const e = armOf(n, dx, dz); return !!e && zebras(city).has(keyOf(n, e)); }
export const hasZebra = (city, n, e) => zebras(city).has(keyOf(n, e));
export const zebras = (city) => city.zebras || (city.zebras = planZebras(city));

const GAP = { avenue: 105, street: 150 };   // metres from one junction with zebras to the next
function planZebras(city) {
  const Z = new Set(), at = [];
  const big = (r) => r.kind === 'arterial', axisT = (r, n) => (r.axis === 'x' ? n.x : n.z), half = (r, n) => (r.axis === 'x' ? n.wx : n.wz) / 2;
  // the arms of a junction that have the room: not the few metres between two junctions
  const all = (n) => n.edges.map((e) => { const o = e.a === n ? e.b : e.a, r = e.road, t = axisT(r, n), d = axisT(r, o) > t ? 1 : -1; return { n, e, r, d, t: t + d * (half(r, n) + 3), room: e.len - half(r, n) - half(r, o) }; }), arms = (n) => all(n).filter((a) => (big(a.r) || a.r.kind === 'street') && a.room > 13);
  const put = (a) => { Z.add(keyOf(a.n, a.e)); a.n.zeb = true; }, J = city.nodes.filter((n) => n.signal).map((n) => ({ n, A: arms(n), av: n.roads.filter(big), x: false }));
  for (const j of J) j.x = j.av.some((r) => r.axis === 'x') && j.av.some((r) => r.axis === 'z');
  const near = (n, d) => at.some((m) => hypot(m.x - n.x, m.z - n.z) < d);
  // (a pavement on both sides to cross between)
  const linked = (a) => { const o = a.r.w / 2 + 0.9, on = (v) => (a.r.axis === 'x' ? blockAt(city, a.t, v) : blockAt(city, v, a.t)); return !!on(a.r.c - o) && !!on(a.r.c + o); };
  // 1. the big junctions, all round
  for (const j of J) if (j.x || j.n.scramble) { for (const a of j.A) put(a); at.push(j.n); }
  // 2. at the foot of every tram platform
  const onTram = city.nodes.filter((n) => n.roads.some((r) => r.tram)).flatMap((n) => all(n).filter((a) => a.r.tram && a.room > 3));
  for (const p of (city.tram && city.tram.plats) || []) {
    const t = (p.ramp > 0 ? p.a1 : p.a0) + p.ramp * 2.5; let b = null, bd = 9;
    for (const a of onTram) if (a.r.axis === p.line.axis && abs(a.r.c - p.line.c) < 1 && a.d === -p.ramp) { const d = abs(a.t - t) + (a.n.signal ? 0 : 3); if (d < bd) { bd = d; b = a; } }
    if (!b) continue; put(b); if (at.includes(b.n)) continue; at.push(b.n); for (const a of arms(b.n)) if (!big(a.r)) put(a);
  }
  // 3. side streets with lights on an avenue: the widest first, over the avenue on the side with more room
  const width = (j) => max(0, ...j.n.roads.filter((r) => r.kind === 'street').map((r) => r.w)) + (j.n.edges.length > 3 ? 1.5 : 0) + (j.n.id % 7) * 0.01;
  for (const j of J.filter((q) => q.av.length && !q.x).sort((a, b) => width(b) - width(a))) {
    const over = j.A.filter((a) => big(a.r) && linked(a)), good = (a) => min(a.room, 60) + (a.n.id & 1) * 0.1 * a.d; if (!over.length || near(j.n, GAP.avenue)) continue;
    put(over.reduce((a, b) => (good(b) > good(a) ? b : a))); for (const a of j.A) if (!big(a.r)) put(a); at.push(j.n);
  }
  // 4. small streets among themselves
  for (const j of J.filter((q) => !q.av.length).sort((a, b) => width(b) - width(a))) { if (j.A.length < 2 || near(j.n, GAP.street)) continue; for (const a of j.A) put(a); at.push(j.n); }
  return Z;
}
