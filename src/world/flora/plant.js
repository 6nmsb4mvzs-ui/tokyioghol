// Puts plants into the world: picks the species and its size for the place, keeps crowns out of the
// houses, gives trunks their colliders and tells the birds where they can sit. What is planted goes
// to ctx.flora (a batch, see flora.js); where a build context has none, only the colliders are made.
import { RNG } from '../../core/rng.js';
import { shapeOf, variants } from './flora.js';
import { shellsIn } from '../near.js';
import { perch } from '../wildlife/spots.js';

const seed = (x, z, k = 0) => (Math.abs(Math.round(x * 31.7) * 7919 + Math.round(z * 29.3) * 104729 + k * 6151) % 2147483000) + 1;

// species for the old names, as [shape, palette, size]: wide ones, and slim ones for a narrow place
const TREES = {
  zelkova: { wide: [['zelkova', 'zelkova', 0.6], ['zelkova', 'zelkova2', 0.58], ['oak', 'oak', 0.56]], slim: [['street', 'zelkova', 1], ['street', 'zelkova2', 0.96], ['street', 'camphor', 0.95]] },
  ginkgo: { wide: [['ginkgo', 'ginkgo', 0.64]], slim: [['avenue', 'ginkgo', 0.95]] },
  cherry: { wide: [['cherry', 'cherry', 0.8], ['cherry', 'cherry', 0.84], ['cherry', 'cherry2', 0.76]], slim: [['street', 'cherry', 0.84]] },
  maple: { wide: [['maple', 'maple', 0.92], ['maple', 'redmaple', 0.9]], slim: [['street', 'maple', 0.74]] },
  pine: { wide: [['pine', 'pine', 0.78]], slim: [['niwaki', 'pine', 1.15]] },
  birch: { wide: [['birch', 'birch', 0.72]], slim: [['birch', 'birch', 0.56]] },
  willow: { wide: [['willow', 'willow', 0.86]], slim: [['street', 'willow', 0.9]] },
  camphor: { wide: [['camphor', 'camphor', 0.6]], slim: [['street', 'camphor', 1]] },
  cedar: { wide: [['cedar', 'cedar', 0.62]], slim: [['cedar', 'cedar', 0.45]] },
  niwaki: { wide: [['niwaki', 'pine', 1.1]], slim: [['niwaki', 'pine', 0.85]] },
};
// how far the nearest house wall is from (x, z) between two heights, up to R
function clearance(city, x, z, R, y0, y1) {
  let d = R;
  for (const s of shellsIn(city, x - R, z - R, x + R, z + R, y0, y1)) d = Math.min(d, Math.hypot(x - Math.max(s.x0, Math.min(x, s.x1)), z - Math.max(s.z0, Math.min(z, s.z1))));
  return d;
}

// One plant of a shape, standing on the ground of the context: s its width, sy its height
export function put(ctx, name, x, y, z, s, sy, pal, r, yaw = r.next() * 6.283, k = r.int(0, 7)) {
  if (ctx.flora) ctx.flora.add(name, x, y + (ctx.liftFn ? ctx.liftFn(x, y, z) : 0), z, yaw, s, sy, pal, k);
}
// a tree of a given shape: with its trunk's collider and a perch in the crown
export function growAt(ctx, name, x, y, z, s, sy, pal, r, k = r.int(0, variants(name) - 1)) {
  const S = shapeOf(name, k), yaw = r.next() * 6.283;
  put(ctx, name, x, y, z, s, sy, pal, r, yaw, k);
  perch(ctx.mb, 'tree', x, y + S.H * sy * 0.97, z, 0, S.R * s * 0.34, S.H * sy * 0.1);
  const q = S.r0 * s * 0.92 + 0.03; ctx.box(x - q, y, z - q, x + q, y + S.hb * sy + 0.6, z + q);
  return { R: S.R * s, H: S.H * sy, hb: S.hb * sy };
}

// Trees of the streets and yards. kind: a key of TREES, or 'bush'; o.slim: only the narrow ones.
// A tree whose crown has no room between the houses is left out.
export function tree(ctx, x, z, kind, s = 1, y = 0, o = {}) {
  const r = new RNG(seed(x, z)), city = ctx.city, base = y + (ctx.liftFn ? ctx.liftFn(x, y, z) : 0);
  if (city && shellsIn(city, x - 0.24 * s, z - 0.24 * s, x + 0.24 * s, z + 0.24 * s, base, base + 3).length) return null;
  if (kind === 'bush') { bush(ctx, x, z, s, y, r); return null; }
  const T = TREES[kind] || TREES.zelkova;
  for (const set of o.slim ? [T.slim] : [T.wide, T.slim]) {
    const [name, pal, k0] = r.pick(set), k = r.int(0, variants(name) - 1), S = shapeOf(name, k);
    let w = k0 * s; const h = k0 * s * r.range(0.92, 1.1);
    if (city) { const c = clearance(city, x, z, S.R * w + 0.1, base + S.hb * h * 0.8, base + S.H * h) - 0.1, f = c / (S.R * w); if (f < (set === T.wide ? 0.86 : 0.6)) continue; w *= Math.min(1, f); }
    return growAt(ctx, name, x, y, z, w, h, pal, r, k);
  }
  return null;
}

const BUSHES = [['bush', 'box'], ['bush', 'box'], ['holly', 'laurel'], ['bush', 'laurel'], ['azalea', 'azPink'], ['azalea', 'azWhite'], ['azalea', 'azRed'], ['hydrangea', 'hyBlue'], ['hydrangea', 'hyPink']];
const BLOOMS = [['azalea', 'azPink'], ['azalea', 'azPink'], ['azalea', 'azWhite'], ['azalea', 'azRed'], ['azalea', 'azLilac'], ['hydrangea', 'hyBlue'], ['hydrangea', 'hyPink'], ['rose', 'rosePink'], ['rose', 'roseCream'], ['rose', 'roseRed']];
export function bush(ctx, x, z, s, y, r, set = BUSHES) {
  const [name, pal] = r.pick(set), S = shapeOf(name); let w = s * r.range(0.82, 1.05);
  const base = y + (ctx.liftFn ? ctx.liftFn(x, y, z) : 0);
  if (ctx.city) { const f = clearance(ctx.city, x, z, S.R * w, base, base + S.H * w) / (S.R * w); if (f < 0.45) return; w *= Math.min(1, f); }
  const h = w * r.range(0.85, 1.15);
  put(ctx, name, x, y - 0.04, z, w, h, pal, r);
  // (a little inside the leaves: one brushes into a bush before stopping; nothing to stand on)
  ctx.seg(x, z, x, z, y, y + S.H * h * 0.8, S.R * w * 0.66).soft = true;
}
// a clump of one or two low shrubs
export function shrub(ctx, x, z, rng, s = 1, y = 0.14, flowering = 0) {
  const n = rng.chance(0.5) ? 2 : 1, r = new RNG(seed(x, z, 3)), fl = flowering && rng.chance(Math.min(1, flowering * 1.6));
  for (let i = 0; i < n; i++) bush(ctx, x + (i ? r.range(-0.9, 0.9) * s : 0), z + (i ? r.range(-0.9, 0.9) * s : 0), s * r.range(0.75, 1.1), y, r, fl ? BLOOMS : BUSHES);
}

// The trees of the woods: broad ones of several kinds, or the kind asked for
const WOODS = { broad: [['oak', 'oak', 0.92], ['oak', 'oak', 0.84], ['zelkova', 'zelkova', 0.92], ['zelkova', 'zelkova2', 0.86], ['camphor', 'camphor', 0.8], ['birch', 'birch', 0.95]], pine: [['pine', 'pine', 1], ['cedar', 'cedar', 0.8], ['pine', 'pine', 0.9]], cherry: [['cherry', 'cherry', 1], ['cherry', 'cherry2', 0.94]], maple: [['maple', 'maple', 1.1], ['maple', 'redmaple', 1.1]], cedar: [['cedar', 'cedar', 0.95]], birch: [['birch', 'birch', 1]] };
export function forestTree(ctx, x, z, rng, kind, y = 0.14) {
  const r = new RNG(seed(x, z, 5)), [name, pal, k0] = r.pick(WOODS[kind] || WOODS.broad), s = k0 * rng.range(0.74, 1.12);
  return growAt(ctx, name, x, y, z, s, s * r.range(0.92, 1.1), pal, r);
}

// what grows in a flower bed, by its spring and summer flowers (each only stands in its own season)
export const BEDS = [
  [['tulip', 'tulipRed'], ['tulip', 'tulipGold'], ['canna', 'cannaRed']], [['tulip', 'tulipPink'], ['tulip', 'tulipWhite'], ['lavender', 'lavender']],
  [['tulip', 'tulipGold'], ['daisy', 'daisyWhite'], ['daisy', 'daisyGold']], [['tulip', 'tulipWhite'], ['tulip', 'tulipRed'], ['cosmos', 'cosmosPink']], [['tulip', 'tulipPink'], ['daisy', 'daisyWhite'], ['cosmos', 'cosmosWhite']],
];
// plants in rows over a patch of soil
export function sowRows(ctx, x0, z0, x1, z1, y, r, set, step = 0.42) {
  const along = x1 - x0 > z1 - z0, L = along ? x1 - x0 : z1 - z0, W = along ? z1 - z0 : x1 - x0, nr = Math.max(1, Math.round(W / step)), n = Math.max(1, Math.round(L / (step * 1.05)));
  for (let i = 0; i < nr; i++) for (let j = 0; j < n; j++) {
    const c = (i + 0.5) / nr * W + r.range(-0.05, 0.05), t = (j + 0.5 + (i % 2) * 0.3) / (n + 0.3) * L + r.range(-0.06, 0.06), x = along ? x0 + t : x0 + c, z = along ? z0 + c : z0 + t;
    // (spring and summer flowers share the bed: one is out of sight while the other grows)
    put(ctx, set[i % 2 ? 1 : 0][0], x, y, z, r.range(0.85, 1.1), r.range(0.85, 1.12), set[i % 2 ? 1 : 0][1], r); if ((i + j) % 2) put(ctx, set[2][0], x + 0.1, y, z + 0.08, r.range(0.85, 1.05), r.range(0.8, 1.05), set[2][1], r);
  }
}
