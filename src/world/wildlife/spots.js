// Places the street dressing offers the animals, noted while a near chunk is being built (the
// world sets WILD.rec to that chunk's list around each step of its build): the wires birds
// sit on, the tops of lamps and utility poles, garbage points, bins, vending machines and
// benches. The wildlife system turns them into perches and resting spots once the chunk is
// in, checked against its colliders. Heights are lifted with the terrain like the geometry.
//
// Record kinds: 'wire' (pts: the catenary's points), 'top' (a bird perch at x, y, z),
// 'bins' / 'vend' / 'bench' (a box at x, z turned by yaw, half sizes a x b; y its top).
export const WILD = { rec: null };

// the lift the builder gives a vertex there right now (anchored objects move rigidly)
const lift = (mb, x, y, z) => (mb && mb.liftFn ? mb._lift(x, y, z) : 0);

export function perch(mb, k, x, y, z, yaw = 0, a = 0, b = 0) {
  const R = WILD.rec;
  if (!R) return;
  R.push({ k, x, y: y + lift(mb, x, y, z), z, yaw, a, b });
}

export function perchWire(mb, pts, sag) {
  const R = WILD.rec;
  if (!R || pts.length < 3) return;
  R.push({ k: 'wire', sag, pts: pts.map((p) => [p[0], p[1] + lift(mb, p[0], p[1], p[2]), p[2]]) });
}
// a perch given in the builder's current local frame (after mb.at(x, y, z, yaw))
export function perchAt(mb, k, lx, ly, lz, a = 0, b = 0) {
  if (!WILD.rec) return;
  perch(mb, k, mb.ox + lx * mb.c + lz * mb.s, mb.oy + ly, mb.oz - lx * mb.s + lz * mb.c, 0, a, b);
}
