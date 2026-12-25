// The cars the player owns. Each has its own paint, rims, body and parts, stands where it was
// left (as a parked car like any other, only nobody else can take it) and is kept between
// sessions under its own key ('tokyo.cars'). The first one is an old thing with a tired engine
// that stands in the car park beside the flat.
import { makePick, dropPick, dropLevel, CARS } from './models.js';
import { tuneOf, worthNow, worthOf } from './tune.js';
import { newDamage, dent, packDamage, unpackDamage, dropSkins } from './damage.js';

const KEY = 'tokyo.cars', { hypot, floor, random, min, max } = Math;
export const CAR_MAX = 8;
const AREA = ['SHINAGAWA', 'NERIMA', 'SUGINAMI', 'SETAGAYA'], KANA = [...'さすそたつてとにねはほまも'], any = (a) => a[floor(random() * a.length)];
export function plateFor(kind) { const D = CARS[kind], n = String(1000 + floor(random() * 9000)); return [any(AREA) + ' ' + (D.kei ? '58' : D.d[1] > 1.7 ? '33' : '53') + floor(random() * 10), n.slice(0, 2) + '-' + n.slice(2), any(KANA)]; }

export class Garage {
  constructor(T) { this.T = T; this.g = T.g; this.cars = []; this.n = 1; this.first = true; this.load(); }
  get home() { const L = this.g.city.carLots; return L && L.home; }
  // ---- kept
  load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* ignore */ }
    if (!s || !Array.isArray(s.cars)) return;
    this.first = false; this.n = s.n | 0 || 1; this.T.yards.load(s.sold); const str = (v, d) => (typeof v === 'string' && v.length < 24 ? v : d);
    for (const q of s.cars.slice(0, CAR_MAX)) {
      if (!q || !CARS[q.kind] || !isFinite(q.x) || !isFinite(q.z)) continue; const parts = {}; for (const k in q.parts || {}) if (q.parts[k] > 0) parts[k] = min(3, q.parts[k] | 0);
      this.cars.push({ id: q.id | 0 || this.n++, kind: q.kind, kit: str(q.kit, 'stock'), col: str(q.col, '#c9ccce'), roof: str(q.roof, null), extra: str(q.extra, null), rim: str(q.rim, 'cap'), rimC: str(q.rimC, null), num: Array.isArray(q.num) ? q.num.slice(0, 3).map(String) : plateFor(q.kind), neon: str(q.neon, null), parts, wear: q.wear > 0 ? min(1, +q.wear) : 1, year: q.year | 0, km: +q.km || 0, paid: +q.paid || 0, x: +q.x, z: +q.z, yaw: +q.yaw || 0, dmg0: unpackDamage(q.dmg) });
    }
  }
  save() {
    if (this.noSave) return; const r = (v, n = 2) => +(+v).toFixed(n);
    const L = this.cars.map((C) => { const A = this.at(C); return { id: C.id, kind: C.kind, kit: C.kit, col: C.col, roof: C.roof, extra: C.extra, rim: C.rim, rimC: C.rimC, num: C.num, neon: C.neon, parts: C.parts, wear: C.wear, year: C.year, km: r(C.km, 1), paid: C.paid, x: r(A.x), z: r(A.z), yaw: r(A.yaw, 3), dmg: packDamage(this.dmg(C)) }; });
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, n: this.n, cars: L, sold: this.T.yards.save() })); } catch { /* ignore */ }
  }
  // ---- where a car is, what is broken on it
  at(C) { return C.V || C.sp || C; }
  dmg(C) { return C.V ? C.V.dmg : C.sp ? C.sp.dmg : C.dmg0 || null; }
  byId(id) { return this.cars.find((C) => C.id === id) || null; }
  worth(C) { return worthNow({ ...C, dmg: this.dmg(C) }, CARS[C.kind]) * (C.wear < 1 ? 0.55 : 1); }
  // its look and its figures, worked out once and again after every change
  pick(C) {
    if (C.P) return C.P; const T = tuneOf(C.parts, CARS[C.kind]); if (C.wear < 1 && !(C.parts.eng >= 2)) T.pow *= C.wear;
    return (C.P = makePick({ ...C, T }));
  }
  // as a parked car
  put(C) {
    const A = this.at(C), D = this.dmg(C), sp = { key: 'own:' + C.id, x: A.x, z: A.z, yaw: A.yaw, kind: C.kind, seed: this.pick(C).seed, own: C }; C.V = null; C.dmg0 = null;
    this.T.addSpot(sp); C.sp = sp; C.x = sp.x; C.z = sp.z; C.yaw = sp.yaw; if (D) { sp.dmg = D; this.T.crash.hurt.add(sp); } return sp;
  }
  // away from where it stands (to put it somewhere else, or because it is sold)
  lift(C) {
    const T = this.T, D = this.dmg(C), A = this.at(C); C.x = A.x; C.z = A.z; C.yaw = A.yaw;
    if (C.sp) { T.crash.hurt.delete(C.sp); C.sp.dmg = null; if (!C.sp.gone) T.removeSpot(C.sp); C.sp = null; }
    if (C.V) { const V = C.V; T.crash.hurt.delete(V); if (T.mine === V) { if (V.loose) T.crash.end(V.loose); T.loseMine(); } V.dmg = null; C.V = null; }
    C.dmg0 = D; return D;
  }
  // where it stands in a bay: its tail a hand from the wall, whatever its length
  inBay(C, b) { if (!b.back) return b; const d = max(2.2, -this.pick(C).S.zMin - 0.2); return { x: b.back[0] + Math.sin(b.yaw) * d, z: b.back[1] + Math.cos(b.yaw) * d, yaw: b.yaw }; }
  move(C, q0) { const q = this.inBay(C, q0), D = this.lift(C); if (D) dropSkins(D); C.x = q.x; C.z = q.z; C.yaw = q.yaw; this.put(C); this.T.spotGen++; }
  // the look or the parts have changed
  remake(C) {
    const T = this.T, old = C.P, D = this.dmg(C); if (D) dropSkins(D); C.P = null; const P = this.pick(C), V = C.V;
    if (V) {
      const M = T.openModel(C.kind, P.seed, true), S = P.S; V.pick = P; V.seed = P.seed; V.S = S; V.mass = S.mass; V.Iz = S.mass * ((S.wheel.zf ** 2 + S.wheel.zr ** 2) * 0.5 + 0.4);
      V.model = M; if (V.rig) { T.putRig(V.rig); V.rig = T.takeRig(M); } if (V.colsIn) { T.col._remove(V.cols[0]); V.colsIn = false; } V.cols = null; V.place();
    } else if (C.sp) { this.lift(C); this.put(C); }
    if (old) this.forget(old); T.spotGen++;
  }
  forget(P) {
    const T = this.T; dropPick(P); for (const m of ['open', 'park', 'lit', 'up']) { const k = m + ':' + P.kind + ':' + P.seed, M = T.models.get(k); if (!M || M.asked || M.gen || M.rigs) continue; for (let q = 0; q < 3; q++) dropLevel(M, q); T.models.delete(k); }
  }
  // ---- having them
  add(o, at) {
    const C = { id: this.n++, kit: 'stock', roof: null, extra: null, rimC: null, neon: null, parts: {}, wear: 1, year: 2010, km: 50000, paid: 0, num: plateFor(o.kind), ...o, x: at.x, z: at.z, yaw: at.yaw }; this.cars.push(C); this.put(C); this.save(); return C;
  }
  drop(C) { this.lift(C); const i = this.cars.indexOf(C); if (i >= 0) this.cars.splice(i, 1); if (C.P) this.forget(C.P); this.save(); }
  get full() { return this.cars.length >= CAR_MAX; }
  // the first one: small, old, sun-bleached, bumped twice, short of breath
  starter() {
    const H = this.home; if (!H) return; const b = this.bay() || H.bays[0], C = this.add({ kind: 'alto', col: '#8a5f58', roof: '#a58f88', rim: 'steel', rimC: '#8d8f8e', wear: 0.86, year: 2009, km: 187400, paid: 350, base: 420 }, b), S = C.sp.S, D = newDamage();
    dent(D, S, S.hw * 0.9, 0.62, S.zMin + 0.75, -1, 0.15, 6.5, 0.4, 0.95); dent(D, S, -S.hw * 0.5, 0.5, S.zMax, 0.1, -1, 5, 0.35, 0.8); D.e = 0.12; D.lost = 0; D.glass = 0; D.pull = 0; D.toe.fill(0); D.lamps = 0; D.n = 1; C.sp.dmg = D; this.T.crash.hurt.add(C.sp);
  }
  // a free place in the car park (the nearest to the door)
  bay() {
    const H = this.home; if (!H) return null; const T = this.T, V = [T.drive, T.mine].filter(Boolean);
    return H.bays.find((b) => !T.spotsNear(b.x, b.z, 2, []).length && !V.some((v) => hypot(v.x - b.x, v.z - b.z) < 2.6)) || null;
  }
  inPark(C) { const H = this.home, A = this.at(C); return !!H && H.bays.some((b) => hypot(b.x - A.x, b.z - A.z) < 3); }
  bring(C) { const b = this.bay(); if (!b) return false; this.move(C, b); this.save(); return true; }
  // after the city stands and the car one was last in is back: all the others where they were left
  start() {
    if (this.first) { this.first = false; this.starter(); }
    for (const C of this.cars) if (!C.V && !C.sp) this.put(C); this.save();
  }
  // a scene is played where one of them stands
  aside(C, q) { const b = q || this.bay(); if (b) this.move(C, b); }
  // what is run up on the clock
  update(dt) { const V = this.T.drive; if (V && V.own) V.own.km += Math.abs(V.u) * dt / 1000 * 3; }
  value(C) { return max(40, this.worth(C)); }
}
export { worthOf };
