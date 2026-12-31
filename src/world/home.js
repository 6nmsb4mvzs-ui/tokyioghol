// The player's own home: one flat, drawn once for the city from its seed. A middling one (about
// 38 to 52 square metres), up a lift in a small block of an ordinary or an alternative quarter.
import { storey, storeysOf, useOf } from './interiors/floors.js';
import { planFlat } from './interiors/flat.js';

const WHERE = { alt: 3, residential: 1.6, shotengai: 1.4, mixed: 1, oldtown: 0.8 }, TYPES = new Set(['pencil', 'apartment', 'izakaya']);
export const HOME_THEME = { id: 'home_mine', k: 'home', label: 'Your apartment', jp: '自宅', mode: 'mine', s: {} };
const hash = (n) => { let t = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); t ^= t >>> 13; t = Math.imul(t, 0xc2b2ae35); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };

// → { v (the flat), b, entrance (the venue of the street door), floor } or null
export function pickHome(city) {
  if (city.home !== undefined) return city.home;
  // the blocks in the order of a draw: the first with a flat that fits is it
  const L = [];
  for (const b of city.buildings) {
    if (b.form || !b.core || b.core.type !== 'lift' || !b.core.v || !TYPES.has(b.type) || !WHERE[b.dt] || b.floors < 3 || b.floors > 8 || useOf(b) !== 'flats') continue;
    L.push([Math.pow(hash(b.seed ^ Math.imul(b.idx + 1, 0x1f35)), 1 / WHERE[b.dt]), b]);
  }
  L.sort((p, q) => q[0] - p[0]);
  for (const [, b] of L) for (let k = Math.min(3, storeysOf(b) - 1); k >= 1; k--) {
    const S = storey(b, k); if (!S || !S.hall) continue;
    for (const v of S.units) {
      if (v.kind !== 'apartment') continue; const W = v.room.x1 - v.room.x0, D = v.room.z1 - v.room.z0;
      if (W * D < 38 || W * D > 52 || W < 5.6 || D < 5.8 || W > 8.6 || D > 8.6) continue;
      // (a plan with a bedroom of its own beside the living room)
      const P = planFlat({ x0: v.room.x0, x1: v.room.x1, z0: v.room.z0, z1: v.room.z1, door: v.doors[0], stair: null, up: false, beds: 1, tatami: false, bath: true, kitchen: true }).rooms, bed = P.find((q) => q.kind === 'bed'), ldk = P.find((q) => q.kind === 'ldk');
      if (!bed || !ldk || bed.area < 9 || Math.min(bed.w, bed.d) < 2.7 || ldk.area < 13) continue;
      v.theme = HOME_THEME; v.home = true; v.name = null; b.homeFloor = k;
      return (city.home = { v, b, entrance: b.core.v, floor: k });
    }
  }
  return (city.home = null);
}
