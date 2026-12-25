// A scene in a car, in the real car out in the real streets: parked at its kerb, or driving through
// the city in the traffic, with its cabin, its wheel, its lamps, and whoever sits in it.
//
// The scene itself is played in the frame of the car: the people's figures hang in a carrier that
// stands at the origin while the director moves them and looks for his pictures, and is put where
// the car is before anything is drawn. So nobody notices, down to the last hair, that they are
// travelling at forty.
import * as THREE from 'three';
import { carPick } from '../world/traffic/models.js';
import { drivable, other, RANK } from '../world/traffic/lanes.js';

const { sin, cos, PI, max, min, abs, hypot, exp } = Math, RAD = PI / 180;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => (v < a ? a : v > b ? b : v), smooth = (t) => t * t * (3 - 2 * t);
const _v = v3(0, 0, 0), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = v3(1, 1, 1), ID = new THREE.Matrix4();
const RATIO = 2.4, HIP = 0.115;   // (how far the wheel turns for the road wheels; from the seat's hip line to where somebody stands who sits there)

export class Ride {
  constructor(D, T, o = {}) {
    this.D = D; this.T = T; const g = this.g = D.g, tr = this.tr = g.traffic, p = T.p, [kind, seed] = p.ride;
    this.pick = carPick(kind, seed); const S = this.S = this.pick.S; this.kind = kind; this.seed = seed; this.M = tr.openModel(kind, seed, true);
    this.g3 = new THREE.Group(); this.g3.name = 'ride'; this.g3.matrixAutoUpdate = false; g.scene.add(this.g3);
    this.eng = p.park ? 0 : 1; this.engK = this.eng; this.o = o; this.t = 0; this.rainK = 0;
    if (p.park) this.park(p.park); else this.drive(p.drive);
    const x = abs(S.drvX), h = S.seatH, z = S.hipZ + HIP; T.p = { ...p, marks: { car: { 0: [-x, z, 0, h, S.floor], kai: [x, z, 0, h, S.floor], 1: [-0.34, z - 0.86, 0, h, S.floor], 2: [0.34, z - 0.86, 0, h, S.floor] }, ...(p.marks || {}) } };
    T.foc.radio = v3(0, S.steerAt.y - 0.1, S.steerAt.z + 0.06); T.foc.road = v3(0, S.steerAt.y + 0.2, S.zMax + 14); T.foc.window = v3(S.hw + 6, 1.4, 1.5); T.foc.mirror = v3(0, S.gh.yr - 0.12, S.gh.za + 0.12);
    T.cab = { x: 0, y: 0, z: 0, r: 1, g: 0.8, b: 0.58, i: 0.001, range: 2.6, pri: 0.03 }; this.sync(0);
  }
  // ---- standing at the kerb: where the car of that name waits in the street
  park(id) {
    const D = this.D, W = D.at(id), c = W.p.cars[0], a = D.w(W, c[2], c[3], 0, v3(0, 0, 0)), tr = this.tr; for (const Q of [...D.stages.values()]) if (Q !== this.T && Q.id === id) for (const s of Q.spots.splice(0)) tr.removeSpot(s);
    for (const q of tr.spotsNear(a.x, a.z, 4.6, [])) if (q.own) tr.garage.aside(q.own); else tr.removeSpot(q);
    const s = { key: 'story:ride', x: a.x, z: a.z, yaw: W.yaw + c[4], kind: this.kind, seed: this.seed }; tr.addSpot(s); tr.spotPose(s); s.ride = this; this.spot = s; this.car = { m: s.m, mw: s.m, x: s.x, y: s.y, z: s.z, yaw: s.yaw, fx: sin(s.yaw), fz: cos(s.yaw), v: 0, accNow: 0, yawRate: 0, steer: 0, spin: s.spin, ind: 0, braking: false };
  }
  // ---- in the traffic: from: where it sets out, to: where to
  drive({ from, to, v = 0.85 }) {
    const tr = this.tr, net = tr.net, L = []; for (const E of tr.edgeInfo) { const d = hypot(E.x - from[0], E.z - from[1]); if (d < 160 && E.e.len > 30 && RANK[E.e.road.kind] > 1) L.push([d, E.e]); } L.sort((a, b) => a[0] - b[0]);
    let b = null, bs = 1e9; for (const [d, e] of L.slice(0, 12)) for (const f of [e.a, e.b]) { if (!drivable(e, f)) continue; const n = other(e, f), s = d + 0.8 * hypot(n.x - to[0], n.z - to[1]); if (s < bs) { bs = s; b = [e, f]; } } if (!b) throw new Error('no street near ' + from);
    let N = null, nd = 1e9; for (const E of tr.edgeInfo) for (const n of [E.e.a, E.e.b]) { const d = hypot(n.x - to[0], n.z - to[1]); if (d < nd) { nd = d; N = n; } }
    const R = net.run(b[0], b[1], 0), s0 = min(R.total * 0.35, max(6, R.total - 60)); for (let i = tr.cars.length - 1; i >= 0; i--) { const c = tr.cars[i]; if (R.cars && R.cars.includes(c) && abs(c.s - s0) < 22) tr.removeCar(i); }
    this.car = tr.joinLane(this.pick, R, s0, min(R.vmax * 0.6, 8)); this.car.keep = 'story'; this.car.vf *= v; this.car.ride = this; this.car.T = 1.9; tr.aim(this.car, N); this.go = 1;
  }
  // @prop drive 0: to the side and stop; 1: on; engine 1: it starts
  prop(n, v) { if (n === 'drive') { this.go = +v; if (this.spot) this.eng = +v; } else if (n === 'engine') this.eng = +v; }

  // ---- every frame
  // the director works in the frame of the car
  home() { this.g3.matrix.identity(); this.g3.matrixWorldNeedsUpdate = true; this.g3.updateMatrixWorld(true); }
  // .. and what is drawn stands where the car is
  sync(dt) {
    const c = this.car, W = this.T.W, S = this.S, k = this.g.weather.rain; this.t += dt; if (c.out) return; W.gx = c.x + c.fz * (S.hw + 0.9); W.gz = c.z - c.fx * (S.hw + 0.9); W.gy = c.y; W.out = c.yaw + PI / 2; this.engK += (this.eng - this.engK) * (1 - exp(-dt * 2.5)); this.rainK = k;
    if (!this.spot) { if (!this.go) { c.yieldT = 2; const slow = this.slowT = (this.slowT || 0) + dt; c.yieldV = max(0.01, 5 - slow * 1.9); if (slow > 2.6) c.hold = true; } else { this.slowT = 0; c.hold = false; } }
    // the engine shivers through the body as long as it runs
    const e = this.engK, w = (this.spot ? 1 : 0.6) * e; this.m = this.m || new THREE.Matrix4(); this.m.copy(c.m); if (w > 0.01) { _m.makeRotationZ(0.0007 * w * sin(this.t * 71)).setPosition(0.0004 * w * sin(this.t * 83), 0.0006 * w * sin(this.t * 67), 0); this.m.multiply(_m); } if (this.kick > 0) this.kick -= dt; this.g3.matrix.copy(this.m); this.g3.matrixWorldNeedsUpdate = true;
  }
  take(a) { if (a.root.parent !== this.g3) { a.home0 = a.root.parent; this.g3.add(a.root); } }
  leave(a) { if (a && a.root.parent === this.g3) (a.home0 || this.g.scene).add(a.root); }
  // hands on the wheel, the elbow on the door; the bends and the brakes in everybody's back
  seat(a, i) {
    this.take(a); const S = this.S, A = S.steerAt, k = 1 / a.sc, c = this.car, m = this.T.marks[a.id]; if (!m || a.pose !== 'car') { a.wheel = a.gear = a.sill = a.road = null; a.sway = null; return; }
    a.sway = a.sway || [0, 0]; a.sway[0] = clamp(c.v * c.yawRate * 0.02, -0.12, 0.12); a.sway[1] = clamp(c.accNow * 0.022, -0.09, 0.07) + (this.kick > 0 ? -0.02 : 0);
    if (i === 0 && m[0] < 0) { const w = a.wheel || (a.wheel = {}); w.x = (A.x - m[0]) * k; w.y = (A.y - S.floor) * k; w.z = (A.z - m[1]) * k; w.tilt = A.tilt; w.R = A.R * k; w.steer = c.steer * RATIO; /* (the eyes are on the road, and go over to the other seat for a moment now and then) */ a.road = !this.spot && c.v > 0.8 && (this.t * 0.17 + 0.2) % 1 < (a.talking ? 0.66 : 0.8) ? this.T.foc.road : null; a.gear = a.gear || { x: 0.36 * k, y: (S.seatY - S.floor + 0.12) * k, z: 0.3 * k }; } else a.wheel = a.gear = null;
    if (m[0] > 0) a.sill = a.sill || { i: 1, x: (S.hw - m[0] - 0.2) * k, y: (S.seatY - S.floor + 0.2) * k, z: 0.16 * k };
  }
  // a point of the car in the world
  out(p, o = p) { return o.copy(p).applyMatrix4(this.m || this.car.m); }
  lens(cam) { cam.position.applyMatrix4(this.m || this.car.m); _q.setFromRotationMatrix(_m.extractRotation(this.m || this.car.m)); cam.quaternion.premultiply(_q); }
  // the lamp in the roof; it is where the car is
  lights(L, nk) {
    const S = this.S, T = this.T, put = (l, x, y, z, i) => { _v.set(x, y, z); this.out(_v); l.x = _v.x; l.y = _v.y; l.z = _v.z; l.i = max(0.001, i); L.push(l); };
    put(T.cab, 0, S.gh.yr - 0.13, S.gh.za2 - 0.22, (this.spot ? 0.34 : 0.24) * nk * (this.dim ?? 1));
  }
  close() { for (const a of this.D.actors.values()) { this.leave(a); a.wheel = a.gear = a.sill = a.sway = a.road = null; } this.g3.removeFromParent(); if (this.spot) { this.spot.ride = null; this.tr.removeSpot(this.spot); } else if (!this.car.out) { this.car.ride = null; this.car.keep = null; this.car.hold = false; if (this.car.rigR) { this.tr.putRig(this.car.rigR); this.car.rigR = null; } } }

  // ---------------------------------------------------------------- pictures
  // is the air free from the car to a place outside it (car frame)
  free(c, need = 0.35) { const p = this.out(v3(c.x, c.y, c.z)), q = this.out(v3(clamp(c.x, -this.S.hw, this.S.hw) * 1.05, max(0.9, min(c.y, 1.3)), clamp(c.z, this.S.zMin, this.S.zMax)), v3(0, 0, 0)), d = p.distanceTo(q), col = this.g.collision; return (d < 0.3 || col.cast(q.x, q.y, q.z, (p.x - q.x) / d, (p.y - q.y) / d, (p.z - q.z) / d, d + 0.2, 0.1) >= d + 0.15) && col.clearance(p.x, p.y, p.z, need + 0.2) > need && p.y > col.groundAt(p.x, p.z, p.y + 0.5) + 0.25; }
}

// Pictures in and round a car: fixed places like those of a camera that is clamped to it.
// n: the how-manieth of its kind, so that no two in a row are the same
export const RIDE_SHOTS = {
  close(D, T, s, n, L) {
    const R = T.ride, S = R.S, a = D.A(s.who[0] || 'kai'), h = a.head(v3(0, 0, 0)), sd = h.x < 0 ? 1 : -1, k = (R.nc = (R.nc || 0) + 1) % 3, g = v3(0, 0, 0), o = v3(0, 0, 0), C = [];
    // from the dashboard, under the mirror; from between the seats; through the windscreen
    const dash = [v3(sd * 0.13, h.y - 0.1, S.steerAt.z + 0.13), 36], low = [v3(sd * 0.02, h.y - 0.05, max(S.gh.za2 - 0.14, h.z + 0.3) + 0.1), 46], glass = [v3(h.x * 0.62, h.y + 0.02, max(S.steerAt.z + 0.62, h.z + 1.35)), 21];
    for (const q of k === 1 ? [dash, glass] : k === 2 ? [glass, dash] : [low, dash]) if (q !== glass || R.free(q[0], 0.15)) { C.push(q); break; } const [c, fov] = C[0] || dash, off = c.clone().sub(h);
    return { pos: (t) => { a.head(g); g.y = h.y + (g.y - h.y) * 0.4; g.x = h.x + (g.x - h.x) * 0.4; g.z = h.z + (g.z - h.z) * 0.4; return o.copy(g).addScaledVector(off, 1 - 0.05 * (1 - exp(-t / 5))); }, aim: () => { a.head(g); g.y -= 0.05; g.x += sd * 0.02; return g; }, fov, follow: 5, hand: 0.7 };
  },
  push(D, T, s, n, L) { const S = RIDE_SHOTS.close(D, T, s, n, L), f = S.fov, d = max(3.5, (s.d || 5)); return { ...S, fov: f * 1.12, fovAt: (t) => f * (1.12 - 0.27 * smooth(min(1, t / (d * 1.4)))) }; },
  // the two of them: through the windscreen, or from behind, with the street in front of them
  two(D, T, s, n, L) {
    const R = T.ride, S = R.S, k = (R.nt = (R.nt || 0) + 1) % 2, h = L[0].head(v3(0, 0, 0)), o = v3(0, 0, 0), g = v3(0, 0, 0); if (L.length < 2) return RIDE_SHOTS.close(D, T, s, n, L);
    const f = v3(0.1, h.y + 0.1, max(S.steerAt.z + 0.9, h.z + 1.75)); if (k && R.free(f, 0.15)) return { pos: (t) => o.set(f.x - 0.12 * smooth(min(1, t / 9)), f.y, f.z), aim: () => g.set(0, h.y - 0.13, h.z), fov: 42, hand: 0.6 };
    const b = v3(0.02, h.y + 0.05, h.z - 0.82); return { pos: (t) => o.set(b.x, b.y, b.z + 0.05 * smooth(min(1, t / 9))), aim: () => g.set(0, h.y - 0.16, h.z + 1.6), fov: 52, hand: 0.8 };
  },
  // over one's shoulder at the other, from the back seat
  over(D, T, s, n, L) { const a = D.A(s.who[0] || 'kai'), b = D.A(s.who[1] || (L[1] && L[1].id)) || a, p = a.head(v3(0, 0, 0)), sd = Math.sign(p.x) || 1, g = v3(0, 0, 0), c = v3(p.x + sd * 0.1, p.y + 0.07, p.z - 0.42); return { pos: () => c, aim: () => { b.head(g); g.y -= 0.06; g.z += 0.03; return g; }, fov: 36, follow: 5, hand: 0.7 }; },
  // from the street: the car goes by, or stands under the lamps
  wide(D, T, s, n, L) {
    const R = T.ride, o = v3(0, 0, 0), g = v3(0, 0, 0), C = []; for (const [x, y, z] of [[2.6, 1.35, 5.4], [-2.9, 1.3, 5.6], [3.3, 1.5, 3.6], [-3.6, 1.6, 3.2], [1.2, 1.5, 6.6], [-1, 2.3, 7.4], [2.4, 1.7, -5.8], [-2.6, 1.7, -6], [0.6, 2.2, -7.2]]) C.push(v3(x, y, z));
    const k = R.nw = (R.nw || 0) + 1, F = C.filter((c) => R.free(c)), c = F[(k * 2 - 2) % max(1, min(4, F.length))]; if (!c) return RIDE_SHOTS.two(D, T, s, n, L); return { pos: (t) => o.set(c.x, c.y, c.z - Math.sign(c.z) * 0.35 * smooth(min(1, t / 8))), aim: () => g.set(0, 0.85, c.z > 0 ? 0.3 : -0.2), fov: 40, hand: 1.2, out: 1 };
  },
  // what they have in their hands, from above the gear lever
  hands(D, T, s, n, L) {
    // (the hands are close to the lamp: this picture is lit for them)
    T.ride.dim = 0.3; const H2 = D.passing; if (H2) { const m = H2.place().clone(), h = H2.b.head(v3(0, 0, 0)), w = H2.seen(v3(0, 0, 0)), p = w ? w.p : m, c = v3(p.x - 0.36 * Math.sign(h.x), min(p.y + 0.44, h.y + 0.05), p.z + 0.05), o = v3(0, 0, 0), g = v3(0, 0, 0); return { pos: (t) => o.copy(c).lerp(m, 0.06 * (1 - exp(-t / 4))), aim: () => { H2.look(g); g.y += 0.03; if (H2.got) T.ride.dim = min(0.85, T.ride.dim + 0.02); return g; }, fov: 50, follow: 4, hand: 0.8 }; }
    const a = D.A(s.who[0] || 'kai'), it = D.items.get(a), p = v3(0, 0, 0), q = v3(0, 0, 0), g = v3(0, 0, 0), at = () => { if (it) { it.k.g.getWorldPosition(p); return p; } a.hand(0, p); a.hand(1, q); return p.add(q).multiplyScalar(0.5); }, w = at().clone(), sd = w.x < 0 ? 1 : -1, h = a.head(v3(0, 0, 0)), c = h.x < 0 ? v3(w.x + 0.44, h.y - 0.06, w.z - 0.06) : v3(clamp(w.x + sd * 0.3, -0.32, 0.32), h.y - 0.02, min(w.z + 0.34, T.ride.S.steerAt.z + 0.05)); // (the driver's: beside the wheel, not through it)
    return { pos: (t) => q.copy(c).lerp(w, 0.05 * (1 - exp(-t / 5))), aim: () => g.copy(at()), fov: 40, follow: 4, hand: 0.8 };
  },
  // what somebody in it sees: the street coming towards them
  pov(D, T, s, n, L) { const a = D.A(s.who[0] || 'kai'), h = a.head(v3(0, 0, 0)), R = T.ride, S = R.S, g = v3(0, 0, 0), c = v3(h.x * 0.75, h.y + 0.02, h.z + 0.16), side = s.look === 'window'; return { pos: () => c, aim: () => (side ? g.set(S.hw * 4 * Math.sign(h.x), h.y - 0.1, h.z + 1.4) : g.set(0, h.y - 0.28, S.zMax + 3)), fov: 54, hand: 0.8, hide: a }; },
  on(D, T, s, n, L) { const f = T.foc[s.who[0]]; if (s.who[0] === 'road' || !f) return RIDE_SHOTS.pov(D, T, { who: [] }, n, L); if (s.who[0] === 'window') return RIDE_SHOTS.pov(D, T, { who: [], look: 'window' }, n, L); const c = v3(f.x, f.y + 0.28, f.z - 0.55); return { pos: () => c, aim: () => f, fov: 30, hand: 0.6 }; },
};
for (const k of ['detail']) RIDE_SHOTS[k] = RIDE_SHOTS.hands;
for (const k of ['far', 'crane', 'low', 'top', 'orbit']) RIDE_SHOTS[k] = RIDE_SHOTS.wide;
RIDE_SHOTS.behind = (D, T, s, n, L) => { T.ride.nt = 1; return RIDE_SHOTS.two(D, T, s, n, L); };
void RAD; void _s; void ID;
