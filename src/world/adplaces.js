// Which advert hangs where. Shops advertise near their branches: the nearer the next branch, the
// likelier its advert; and nobody pays for the same picture twice in one place. A place always
// gets the same one, whatever else has been built before.
import { SIGNS } from '../gfx/signs.js';

const BR = new Map();                 // shop -> [x, z, venue, ...] of its branches
const PUT = new Map(), HERE = new Map();   // what hangs in each square of 64 m; what a place got
const C = 64, { hypot, floor, log, imul } = Math;
const rnd = (a, b) => { let h = imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ imul(b + 0x7f4a7c15, 0xc2b2ae35); h = imul(h ^ (h >>> 15), 0x2c1b3c6d); h ^= h >>> 12; return ((h >>> 0) + 0.5) / 4294967296; };

export function planAds(city) {
  BR.clear(); PUT.clear(); HERE.clear();
  for (const b of city.buildings) for (const v of b.venues || []) if (v.real && v.br && v.F && v.doors) { const d = v.doors[0], m = (d.x0 + d.x1) / 2; let l = BR.get(v.br.n); if (!l) BR.set(v.br.n, l = []); l.push(v.F.wx(m, 0.6), v.F.wz(m, 0.6), v); }
}
// the nearest branch of a shop: { x, z, d, v }
export function nextBranch(name, x, z) {
  const l = BR.get(name); let best = null; if (l) for (let i = 0; i < l.length; i += 3) { const d = hypot(l[i] - x, l[i + 1] - z); if (!best || d < best.d) best = { x: l[i], z: l[i + 1], d, v: l[i + 2] }; }
  return best;
}
// the shops with a branch within r metres, the nearest first: [{ name, x, z, d, v }]
export function branchesNear(x, z, r) { const o = []; for (const n of BR.keys()) { const q = nextBranch(n, x, z); if (q.d < r) o.push({ name: n, ...q }); } return o.sort((a, b) => a.d - b.d); }
// the advert of one shop in the first of these forms it has
export function adOf(name, kinds) { for (const k of kinds) { const l = (SIGNS[k] || []).filter((e) => e.brand === name); if (l.length) return l[0]; } return null; }

const near = (x, z, f) => { const a = floor(x / C), b = floor(z / C); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const l = PUT.get((a + i) * 65536 + b + j); if (l) for (const q of l) f(q); } };
// an advert for the place (x, z): kind billboard, adv, adt or adw (or several: whichever fits best);
// n tells places at one spot apart; not: shops that hang right beside it; size: how far it is seen, m
export function adFor(kind, x, z, n = 0, o = {}) {
  const ks = Array.isArray(kind) ? kind : [kind], key = ks.join() + Math.round(x * 2) + ',' + Math.round(z * 2) + ',' + n, had = HERE.get(key); if (had) return had;
  const seed = imul(Math.round(x * 2), 73856093) ^ imul(Math.round(z * 2), 19349663) ^ imul(n + 1, 83492791), far = o.size || 60, by = new Map();
  if (!o.inside) near(x, z, (q) => { const d = hypot(q[0] - x, q[1] - z); if (d < far) by.set(q[2], 0.02); else if (d < far * 2.2 && !by.has(q[2])) by.set(q[2], 0.3); });
  let best = null, bs = Infinity, i = 0;
  for (const k of ks) for (const e of SIGNS[k] || []) {
    i++; let w = 0.12; if (e.brand) { const q = nextBranch(e.brand, x, z); w += q ? 3 / (1 + (q.d / 160) ** 2) : 0; w *= by.get(e.brand) ?? 1; if (o.not && o.not.includes(e.brand)) w *= 0.001; }
    const s = -log(rnd(seed, i * 7919)) / w; if (s < bs) { bs = s; best = e; }
  }
  if (!best) best = (SIGNS.poster || SIGNS.hsign)[0];
  HERE.set(key, best); if (!o.inside && best.brand) { const c = floor(x / C) * 65536 + floor(z / C); let l = PUT.get(c); if (!l) PUT.set(c, l = []); l.push([x, z, best.brand]); }
  return best;
}

// What a utility pole advertises: a shop round the corner, with the way to it. null: nothing.
// { v (the branch), d (metres, rounded), x, z }
export function poleAdFor(x, z) {
  const key = 'pole' + Math.round(x * 2) + ',' + Math.round(z * 2), had = HERE.get(key); if (had !== undefined) return had;
  const seed = imul(Math.round(x * 2), 19349663) ^ imul(Math.round(z * 2), 73856093); let best = null, bs = Infinity;
  if (rnd(seed, 1) < 0.62) {
    const by = new Set(); near(x, z, (q) => { if (hypot(q[0] - x, q[1] - z) < 90) by.add(q[2]); });
    branchesNear(x, z, 420).forEach((q, i) => { if (q.d < 25 || by.has(q.name) || q.name.length > 22) return; const s = -log(rnd(seed, 7919 + i * 31)) * (1 + (q.d / 130) ** 2); if (s < bs) { bs = s; best = q; } });
  }
  const o = best && { v: best.v, x: best.x, z: best.z, d: Math.max(10, Math.round(best.d / 10) * 10) }; HERE.set(key, o);
  if (o) { const c = floor(x / C) * 65536 + floor(z / C); let l = PUT.get(c); if (!l) PUT.set(c, l = []); l.push([x, z, best.name]); }
  return o;
}
