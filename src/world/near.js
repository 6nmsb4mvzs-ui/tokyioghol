// What stands near a point outdoors: the walls of every building, looked up by place. Trees,
// signs, flags and wires ask here before they reach into somebody's living room.

const C = 12;

// all shells of the city in a grid, with their heights in the world (made at the first question)
function grid(city) {
  if (city._shellGrid) return city._shellGrid;
  const G = new Map();
  for (const b of city.buildings) {
    if (!b.shells) continue;
    const P = b.pad || 0;
    for (const s of b.shells) {
      const q = { x0: s.x0, z0: s.z0, x1: s.x1, z1: s.z1, y0: P + s.y0, y1: P + s.y1, b, m: 0 };
      for (let i = Math.floor(s.x0 / C); i <= Math.floor(s.x1 / C); i++) for (let j = Math.floor(s.z0 / C); j <= Math.floor(s.z1 / C); j++) {
        const k = i * 100003 + j, a = G.get(k);
        if (a) a.push(q); else G.set(k, [q]);
      }
    }
  }
  return (city._shellGrid = G);
}
let mark = 0;
// the shells that touch a rectangle (and heights y0..y1 in the world)
export function shellsIn(city, x0, z0, x1, z1, y0 = -1e9, y1 = 1e9, out = []) {
  const G = grid(city); mark++;
  for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) {
    const a = G.get(i * 100003 + j);
    if (a) for (const q of a) if (q.m !== mark) { q.m = mark; if (q.x1 > x0 && q.x0 < x1 && q.z1 > z0 && q.z0 < z1 && q.y1 > y0 && q.y0 < y1) out.push(q); }
  }
  return out;
}
// Is this box (world x/z, heights over the ground there) free of every building?
export function openAir(ctx, x0, y0, z0, x1, y1, z1) {
  if (!ctx.city) return true;
  if (x0 > x1) [x0, x1] = [x1, x0];
  if (z0 > z1) [z0, z1] = [z1, z0];
  const g = ctx.liftFn ? ctx.liftFn((x0 + x1) / 2, 0, (z0 + z1) / 2) : 0;
  return !shellsIn(ctx.city, x0, z0, x1, z1, g + y0, g + y1).length;
}
// does a wire from a to b ({ x, y, z }, y over the ground, hanging `sag` low in the middle) run into a building?
const _s = [];
export function wireHits(ctx, a, b, sag, tol = 0.03) {
  const city = ctx.city, f = ctx.liftFn; _s.length = 0;
  if (!city) return false;
  const ga = f ? f(a.px ?? a.x, a.y, a.pz ?? a.z) : 0, gb = f ? f(b.px ?? b.x, b.y, b.pz ?? b.z) : 0;
  shellsIn(city, Math.min(a.x, b.x) - 0.05, Math.min(a.z, b.z) - 0.05, Math.max(a.x, b.x) + 0.05, Math.max(a.z, b.z) + 0.05, -1e9, 1e9, _s);
  if (!_s.length) return false;
  const n = Math.max(8, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.4));
  for (let i = 1; i < n; i++) {
    const t = i / n, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t;
    for (const s of _s) if (x > s.x0 + tol && x < s.x1 - tol && z > s.z0 + tol && z < s.z1 - tol) {
      const y = a.y + (b.y - a.y) * t - sag * 4 * t * (1 - t) + ga + (gb - ga) * t;
      if (y > s.y0 && y < s.y1 + 0.1) return true;
    }
  }
  return false;
}
// A round thing of radius R at (x, z), heights y0..y1 in the world, among the walls: where it goes
// and how much of its size is left ([x, z, k]), or null when there is no room for it.
export function squeeze(city, x, z, R, y0, y1, least = 0.42) {
  const M = R * 0.75, L = shellsIn(city, x - R - M, z - R - M, x + R + M, z + R + M, y0, y1);
  if (!L.length) return [x, z, 1];
  const X = x, Z = z;
  // how far (x, z) is from a wall, and the way out: [dx, dz, distance (negative: inside)]
  const away = (s) => {
    const dx = x - Math.max(s.x0, Math.min(x, s.x1)), dz = z - Math.max(s.z0, Math.min(z, s.z1)), d = Math.hypot(dx, dz);
    if (d > 1e-6) return [dx / d, dz / d, d];
    const o = [[-1, 0, x - s.x0], [1, 0, s.x1 - x], [0, -1, z - s.z0], [0, 1, s.z1 - z]].sort((p, q) => p[2] - q[2])[0];
    return [o[0], o[1], -o[2]];
  };
  for (let it = 0; it < 5; it++) {
    let far = true;
    for (const s of L) { const [nx, nz, d] = away(s); if (d < R) { const m = Math.min(R - d, M) * 0.8 + 0.02; x += nx * m; z += nz * m; far = false; } }
    const e = Math.hypot(x - X, z - Z); if (e > M) { x = X + (x - X) * M / e; z = Z + (z - Z) * M / e; }
    if (far) break;
  }
  let k = 1; for (const s of L) k = Math.min(k, (away(s)[2] - 0.03) / R);
  return k < least ? null : [x, z, k];
}
