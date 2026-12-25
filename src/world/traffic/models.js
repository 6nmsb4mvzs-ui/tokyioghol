// The cars on the road, built from the catalogue (catalog.js: the real cars' measures, engines
// and faces) with body.js (curved bodies), fittings.js (lamps, grilles, wings, plates),
// wheels.js (rims) and cabin.js (seats and dashboard). Local frame: x across (+x is the left of
// the car), y up, z along (front at +z), the middle of the wheelbase at 0. Right-hand drive:
// the driver sits at -x.
//
// A car is a kind (which model) and a seed: the seed picks how this one is built (as it left
// the factory, lowered on other wheels, a drift car, a taxi ...), its paint, rims and plate.
// The shape of every kind and build is made once per level of detail and shared by all paints:
// painted parts are marked in the vertex alpha and coloured afterwards.
//
// Builds: a closed body for the traffic (the windows dark glass, the lamps lit at dusk), a
// parked one (lamps never lit) and an open one for the cars the player can drive (see-through
// glass, a cabin, a driver's door that opens).
import * as THREE from 'three';
import { MeshBuilder, F_GLASS, F_ALWAYS } from '../../gfx/builder.js';
import { L } from '../../gfx/textures.js';
import { RNG } from '../../core/rng.js';
import { Body, SLOT, M, lerp, cl } from './body.js';
import { dress, writePlates } from './fittings.js';
import { cabin, steeringWheel } from './cabin.js';
import { cargo } from './cargo.js';
import { CARS, KITS, PAINT } from './catalog.js';

export { wheelGeo, wheelFar, caliperGeo, RIM_NAMES } from './wheels.js';
export const SEEDS = 16;

const S2L = new Uint8Array(256);
for (let i = 0; i < 256; i++) { const c = i / 255; S2L[i] = Math.round(255 * (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))); }
const rgb = (h) => { const v = parseInt(h.slice(1), 16); return [S2L[v >> 16 & 255], S2L[v >> 8 & 255], S2L[v & 255]]; };
export const linear = (h) => rgb(h).map((v) => v / 255);

// ------------------------------------------------------------------ a kind in one of its builds
const SPECS = new Map(), PICKS = new Map();
function spec(kind, kitName) {
  const key = kind + ':' + kitName;
  let S = SPECS.get(key);
  if (S) return S;
  const D = CARS[kind], kit = { name: kitName, ...(KITS[kitName] || {}), ...((D.kits || {})[kitName] || {}) };
  if (kit.make) Object.assign(kit, kit.make(D));
  const DD = kit.D ? { ...D, ...kit.D, gh: { ...D.gh, ...(kit.D.gh || {}) } } : D;
  const B = new Body(DD, kit), [Lg, , H, WB] = DD.d, low = kit.low || 0;
  const over = kit.over ? Math.max(kit.over[0] || 0, kit.over[1] || 0) : 0;
  S = { key, kind, D: DD, kit, B, name: D.name, make: D.make, full: D.name.startsWith(D.make) ? D.name : D.make + ' ' + D.name, kei: !!D.kei, taxi: !!kit.taxi, low };
  S.hw = B.hw + Math.max(0, over - 0.015);
  S.zMax = B.Z0 + 0.02; S.zMin = B.Z0 - Lg - 0.02;
  S.hl = Math.max(S.zMax, -S.zMin);
  S.h = (DD.box ? DD.box.y1 : H) - low;
  S.wb = WB;
  // the wheels stand just inside the wings
  const ty = kit.ty || DD.ty, r = DD.ty[0], w = [ty[1] + (kit.tw ? kit.tw[0] : 0), (DD.dual ? ty[1] : ty[1]) + (kit.tw ? kit.tw[1] : 0)];
  const lip = (i) => { const a = B.arch[i]; if (!a) return DD.box ? DD.box.hw - 0.06 : B.hw - 0.04; const u = B.uS(a.s); return Math.min(B.at(u, a.y + a.R + 0.005)[0], B.at(u, a.y + 0.05)[0] + 0.02) + (kit.over ? kit.over[i] || 0 : 0) - 0.012 + (kit.poke || 0); };
  S.wheel = { r, w: w[0], wr: w[1], zf: WB / 2, zr: -WB / 2, dual: !!DD.dual, cf: kit.camber ? kit.camber[0] : 0, cr: kit.camber ? kit.camber[1] : 0 };
  S.wx = lip(0) - w[0] / 2; S.wxr = lip(1) - w[1] / 2;
  S.cal = kit.cal || DD.cal || null;
  // the driver: a seat as high as the roof allows, the steering wheel in front of it
  let sy = (kit.seatY || DD.seatY || Math.min(0.56, B.yRoof - 0.94)) - low, fl = Math.max(B.bS - low + 0.045, sy - (DD.legs || 0.32));
  if (sy < fl + 0.08) { sy = Math.max(sy, Math.min(fl + 0.08, B.yRoof - low - 0.84)); fl = Math.min(fl, sy - 0.06); }  // (a very flat car: lying back)
  S.floor = fl; S.seatH = sy - fl; S.seatY = sy;
  S.drvX = -Math.min(0.4, B.hw * 0.46);
  const up = DD.van ? 0.75 : 0.42, foot = B.pane('F', cl(-S.drvX / B.pane('F', 1, 0)[0][0]), 0)[0][2];   // (the windscreen's foot in front of the driver)
  S.hipZ = B.z(DD.hip || B.a1 + 0.43);
  const zs = Math.min(S.hipZ + (DD.van ? 0.46 : 0.53), foot - 0.2);
  S.hipZ = Math.min(S.hipZ, zs - 0.42); S.seatZ = S.hipZ + 0.08;
  S.steerAt = { x: S.drvX, y: sy + (DD.van ? 0.32 : 0.4), z: zs, tilt: up, R: 0.18 };
  const dr = DD.door || [B.sA0 + 0.02, B.sB()];
  S.door = [B.z(dr[1]), B.z(dr[0])];
  S.rear = DD.rear || (D.seats === 2 || kit.cage ? 'none' : 'bench');
  S.gh = { yr: B.yRoof - low, za: B.z(B.G.ws), zc: B.z(B.G.rw), za2: B.z(B.a1), zc2: B.z(B.c1) };
  if (kit.police) { const q = lerp(B.a1, B.c1, 0.3); S.bar = { x: 0.36, y: B.R(q) - low + 0.1, z: B.z(q) }; }   // the light bar on the roof
  lampSpots(S);
  engine(S);
  SPECS.set(key, S);
  return S;
}
// where the lamps are (for the glow, the brake lights and the indicators)
function lampSpots(S) {
  const B = S.B, D = S.D, parts = [...(D.parts || []), ...(S.kit.parts || [])], find = (R, set) => {
    const out = [];
    for (const [r, what, Q, o = {}] of parts) {
      if (r !== R || !Array.isArray(Q) || o.up !== undefined && !o.up) continue;
      const w = what === 'round' ? Q[3] : what;
      if (!set.includes(w)) continue;
      if (what === 'round') out.push({ a: Q[0], y: Q[1], w: Q[2] * 2, h: (o.ry || Q[2]) * 2, c: 1 });
      else { const a = Q.map((p) => p[0]), y = Q.map((p) => p[1]), a0 = Math.min(...a), a1 = Math.max(...a), y0 = Math.min(...y), y1 = Math.max(...y); out.push({ a: (a0 + a1) / 2, y: (y0 + y1) / 2, w: a1 - a0, h: y1 - y0, c: 0 }); }
    }
    return out;
  };
  const place = (R, p) => {
    const w = Math.min(p.w, 0.5);
    const [q, n] = B.on(R, 1, R === 'B' ? -Math.max(p.a, p.w > 0.5 ? p.a + p.w / 2 - 0.25 : 0) : p.a, p.y, 0.014);
    return { x: Math.abs(q[0]), y: q[1] - S.low, z: q[2], w: w * 0.86, h: Math.max(0.035, p.h * 0.84), yaw: Math.atan2(n[0], n[2]), pitch: Math.asin(cl(n[1], -1, 1)), c: p.c };
  };
  const big = (a, n) => a.sort((p, q) => q.w * q.h - p.w * p.h).slice(0, n);
  let head = big(find('F', ['bulb', 'proj', 'glass', 'drl']), 1)[0];
  if (D.pop) head = { a: (D.pop[0] + D.pop[1]) / 2, y: B.capY(D.pop[2], D.pop[0]) + D.pop[4] / 2, w: 0.2, h: 0.1 };
  S.lampF = place('F', head || { a: B.hw * 0.7, y: 0.65, w: 0.2, h: 0.1 });
  if (D.pop) S.lampF.z = B.z(D.pop[2]) + 0.04;
  const red = big(find('B', ['red', 'ruby', 'led', 'smoke']), 6), top = red.length ? red[0].w * red[0].h : 0;
  const rear = D.box || D.bed;
  S.brk = red.filter((p) => p.w * p.h > top * 0.7).slice(0, 2).map((p) => place('B', p));
  if (!S.brk.length) S.brk = [{ x: B.hw - 0.2, y: 0.7, z: S.zMin, w: 0.2, h: 0.1, yaw: Math.PI, pitch: 0, c: 0 }];
  if (rear) S.brk = [{ x: (D.box ? D.box.hw : B.hw) - 0.17, y: D.tailY || 0.62, z: S.zMin + 0.005, w: 0.16, h: 0.1, yaw: Math.PI, pitch: 0, c: 0 }];
  const af = big(find('F', ['amber']), 1)[0], ar = big(find('B', ['amber']), 1)[0], rv = big(find('B', ['clear']), 1)[0];
  S.indF = af ? place('F', af) : { ...S.lampF, w: 0.09, h: 0.05 };
  S.indR = ar && !rear ? place('B', ar) : { ...S.brk[0], w: S.brk[0].w * 0.6, h: S.brk[0].h * 0.8 };
  S.rev = rv && !rear ? place('B', rv) : { ...S.brk[0], x: S.brk[0].x - 0.12, w: 0.07, h: 0.05 };
  S.lampT = S.brk[0];
}
// the engine and gearbox from the real figures
const TORQUE = {                 // torque over the revs (0..1 of the red line), by the kind of engine
  na: [[0, 0.55], [0.2, 0.78], [0.45, 0.92], [0.68, 1], [0.88, 0.93], [1, 0.78], [1.06, 0.2]],
  turbo: [[0, 0.45], [0.2, 0.62], [0.38, 0.92], [0.5, 1], [0.72, 1], [0.9, 0.86], [1, 0.72], [1.06, 0.15]],
  diesel: [[0, 0.7], [0.25, 0.95], [0.45, 1], [0.7, 0.95], [0.9, 0.78], [1, 0.55], [1.06, 0.1]],
  rotary: [[0, 0.45], [0.25, 0.7], [0.5, 0.9], [0.72, 1], [0.92, 0.96], [1, 0.88], [1.06, 0.3]],
};
export function torque(S, k) {
  if (S.ev) return k < 0.3 ? 1 : k < 1.03 ? 0.3 / k : 0;
  const c = S.curve;
  for (let i = 1; i < c.length; i++) if (k <= c[i][0]) return lerp(c[i - 1][1], c[i][1], (k - c[i - 1][0]) / (c[i][0] - c[i - 1][0]));
  return 0;
}
function engine(S) {
  const D = S.D, E = D.e, k = S.kit;
  // e: [kg, PS, km/h, drive, engine, redline, gears]
  const [kg, ps, vm, drv0, eng, red] = E, drv = drv0 === 'a' && (k.name || '').startsWith('drift') ? 'r' : drv0;   // (the drift cars of the all-wheel drive ones: only the rear is driven)
  const p = ps * (k.pow || 1), n = E[6] || (p > 200 ? 6 : p > 70 ? 5 : 4);
  S.mass = kg * (k.kg || 1); S.ps = Math.round(p); S.power = p * 0.7355; S.vmax = Math.min(vm * Math.pow(k.pow || 1, 0.3), k.vlim || 999) / 3.6;
  S.drv = drv; S.eng = eng; S.rpmMax = red; S.idle = eng[0] === 'r' ? 950 : eng === 'ev' ? 0 : p > 250 ? 850 : 750;
  S.cyl = { i: 4, v: 6, b: 4, r: 4, e: 0 }[eng[0]] || 4;
  const m = /(\d+)/.exec(eng); if (m && eng[0] !== 'r') S.cyl = +m[1]; else if (eng[0] === 'r') S.cyl = 4;
  S.rotary = eng[0] === 'r'; S.turbo = /t/.test(eng); S.diesel = /d/.test(eng); S.ev = eng === 'ev';
  S.curve = TORQUE[S.diesel ? 'diesel' : S.rotary ? 'rotary' : S.turbo ? 'turbo' : 'na'];
  // peak torque, so that the best point of the curve gives the rated power
  let best = 0;
  for (let q = 0.1; q <= 1.02; q += 0.01) best = Math.max(best, torque(S, q) * q);
  const wR = red * Math.PI / 30;
  S.Tpk = S.power * 1000 / (wR * best);
  // the ratios: top gear reaches its top speed near the red line, first pulls away hard
  const top = S.vmax * 1.03 / S.wheel.r, last = wR * (n >= 6 ? 0.92 : 0.96) / top, first = last * (n >= 8 ? 5.6 : n >= 6 ? 4.4 : n === 5 ? 3.9 : 3.1) * (p > 350 ? 0.85 : 1);
  S.gears = S.ev ? [last] : Array.from({ length: n }, (_, i) => first * Math.pow(last / first, Math.pow(i / Math.max(1, n - 1), 0.86)));
  S.final = 1; S.cvt = n === 1 && !S.ev ? [last, first] : null;      // (no steps: the revs stay where they pull)
  S.pw = S.power / (S.mass / 1000);                   // kilowatts per tonne: what it can do
  // the air: as much as lets it just reach its top speed
  const P = S.power * 860, roll = 0.012 * S.mass * 9.81;
  S.CdA = Math.max(0.42, Math.min(5, (P / S.vmax - roll) / (0.6 * S.vmax * S.vmax)));
  // the chassis: weight over the front wheels, height of its middle, tyre grip, how fast it
  // changes gear, and how it goes sideways (0: the stability control holds it, 1: a drift car)
  const goods = D.box || D.bed, sport = S.pw > 95 && !D.van && S.h < 1.55, t = k.name || 'stock';
  S.wF = { f: 0.62, a: 0.57, r: 0.535, m: 0.42, R: 0.39 }[drv] || 0.55;
  if (D.van || goods) S.wF = 0.52;
  if (S.ev && drv === 'a') S.wF = 0.48;
  S.hg = S.h * (S.h > 1.6 ? 0.42 : 0.37);
  S.grip = (goods ? 0.78 : D.van ? 0.84 : S.kei ? 0.88 : S.h > 1.6 ? 0.88 : 0.93) + Math.max(0, Math.min(0.17, (S.wheel.w - 0.19) * 1.4)) + (t === 'race' ? 0.16 : t.startsWith('drift') ? 0.06 : k.tuned ? 0.04 : 0);
  S.shiftS = D.modern || p > 480 ? 0.09 : k.tuned === 2 ? 0.14 : p > 180 ? 0.22 : 0.3;
  S.drift = drv === 'f' || goods || D.van ? 0 : t === 'race' ? 0.55 : k.tuned === 2 ? 1 : D.tune ? (k.tuned ? 0.8 : 0.62) : D.old || sport ? 0.4 : 0;
  if (drv === 'a') S.drift *= k.tuned === 2 ? 0.85 : 0.5;
  S.tc = !k.tuned && (D.modern || D.lux || E[1] > 500);
  S.soft = k.tuned === 2 ? 0.45 : k.tuned ? 0.62 : D.tune || S.pw > 170 ? 0.75 : S.h > 1.7 || D.lux ? 1.15 : 1;
}

// what this car is: { S, col, roof, extra, rim, rimC, plate, num }
export function carPick(kind, seed) {
  const key = kind + ':' + seed;
  let P = PICKS.get(key);
  if (P) return P;
  const D = CARS[kind], rng = new RNG(seed * 7919 + kind.length * 131 + kind.charCodeAt(0) * 17 + kind.charCodeAt(kind.length - 1) * 5 + 7);
  const W = D.mix || (D.tune ? { stock: 5, street: 5, drift: 4 } : { stock: 1 });
  let t = 0, name = 'stock';
  for (const k in W) t += W[k];
  let r = ((seed * 0.61803 + 0.13) % 1) * t;
  for (const k in W) { r -= W[k]; if (r <= 0) { name = k; break; } }
  const S = spec(kind, name), K = S.kit;
  const cols = K.cols || D.cols || PAINT.car;
  let c = cols[Math.floor(((seed * 0.38197 + 0.07 * kind.length) % 1) * cols.length)];
  c = Array.isArray(c) ? c : [c];
  const roof = c[1] || D.roofC || c[0], extra = c[2] || K.extraC || D.extraC || '#141517';
  const rims = K.rims || D.rims || ['five'], rr = rims[Math.floor(rng.next() * rims.length)], [rim, rimC] = Array.isArray(rr) ? rr : [rr, null];
  const num = rng.chance(0.2) ? rng.pick([1111, 7777, 8888, 3333, 2525, 5555, 8008, 1234]) : rng.int(1000, 9999);
  const goods = K.plate === 'biz' || D.plateK === 'biz' || D.goods, cls = (D.kei ? '58' : goods ? '10' : D.d[1] > 1.7 ? '33' : '53') + rng.int(0, 9);
  const area = rng.pick(['SHINAGAWA', 'SHINAGAWA', 'NERIMA', 'ADACHI', 'TAMA', 'SETAGAYA', 'SUGINAMI', 'YOKOHAMA']);
  P = { kind, seed, S, col: c[0], roof, extra, rim, rimC: linear(rimC || { cap: '#b9bdc1', steel: '#c4c7ca', moon: '#d4d6d8' }[rim] || '#b4b8bc'), rimH: rimC, num: [area + ' ' + cls, String(num).slice(0, 2) + '-' + String(num).slice(2), rng.pick([...'さすそたつてとにねはほまも'])], plate: K.plate || D.plateK || null };
  PICKS.set(key, P);
  return P;
}

// A car with a look and parts of its own (the player's, or one a dealer shows in another colour):
// o: { kind, kit, col, roof, extra, rim, rimC, num, neon, T: what its parts do (tune.js) }. Every
// one gets a seed no other has, so its body is painted for it alone.
export const OWN_SEED = 1000;
let ownN = OWN_SEED;
export function makePick(o) {
  const base = spec(o.kind, o.kit || 'stock'), T = o.T, S = { ...base }, seed = ownN++;
  if (T) {
    S.kit = { ...base.kit, pow: T.pow, kg: T.kg };                      // (a body kit alone makes nothing faster)
    const D = S.D, e = [...D.e]; if (T.turbo && !/t/.test(e[4])) e[4] += 't'; S.D = { ...D, e }; engine(S); S.D = D;
    S.grip += T.grip; S.shiftS = Math.max(0.05, S.shiftS * T.shift); S.soft *= T.soft; S.bk = T.brake; if (T.drift && S.drift) S.drift = Math.max(S.drift, T.drift); S.bite = T.bite;
    if (T.close !== 1 && S.gears.length > 2) S.gears = S.gears.map((g, i, a) => (i === a.length - 1 ? g : g * (1 + (T.close - 1) * (i / a.length + 0.4))));
    if (T.pow > 1.2) S.tc = false;
  }
  const P = { kind: o.kind, seed, S, col: o.col, roof: o.roof || o.col, extra: o.extra || '#141517', rim: o.rim, rimC: linear(o.rimC || { cap: '#b9bdc1', steel: '#c4c7ca', moon: '#d4d6d8' }[o.rim] || '#b4b8bc'), num: o.num, plate: base.kit.plate || S.D.plateK || null, own: true, neon: o.neon || null };
  PICKS.set(o.kind + ':' + seed, P);
  return P;
}
export function dropPick(P) { if (P && P.own) PICKS.delete(P.kind + ':' + P.seed); }
// what paints, rims and builds there are for a kind
export function choices(kind) {
  const D = CARS[kind], kits = D.mix ? [...new Set(['stock', ...Object.keys(D.mix)])] : D.tune ? ['stock', 'street', 'drift'] : ['stock'], rims = [], seen = new Set();
  for (const r of [...(D.rims || ['five']), ...(D.tune || D.lux ? [...(KITS.street.rims || []), ...(KITS.drift.rims || [])] : [])]) { const [n, c] = Array.isArray(r) ? r : [r, null], k = n + c; if (!seen.has(k)) { seen.add(k); rims.push([n, c]); } }
  return { D, cols: (D.cols || PAINT.car).map((c) => (Array.isArray(c) ? c : [c])), kits: kits.filter((k) => KITS[k] && !KITS[k].taxi && !KITS[k].police), rims };
}

// ------------------------------------------------------------------ building
const SHAPES = new Map();         // shape key -> { geo..., used }
let scratch = null;
const mk = (n) => { const b = new MeshBuilder(n); return b; };
// q: 0 full, 1 half, 2 far; mode: 'lit' | 'up' (lit, pop-up lamps raised) | 'park' | 'open'
function shape(S, mode, q) { const g = steps(S, mode, q); let r; do r = g.next(); while (!r.done); return r.value; }
function* steps(S, mode, q) {
  const key = S.key + ':' + mode + ':' + q;
  let G = SHAPES.get(key);
  if (G) return G;
  const B = S.B, low = S.low, open = mode === 'open', ext = scratch ? mk(64).adopt(scratch) : mk(24000);
  scratch = null; ext.n = 0; ext.ni = 0;
  const at = (b) => { b.oy = -low; b.oy0 = -low; return b; };
  at(ext);
  const T = { ext };
  if (open) { T.door = at(mk(4096)); T.int = at(mk(12000)); T.gl = at(mk(1024)); T.doorGl = at(mk(256)); T.lm = at(mk(2048)); if (q === 0) T.dtx = at(mk(256)); }
  if (q === 0) T.tx = at(mk(1024));
  yield* B.shell(T, q);
  if (q < 2) yield 1;
  const thr = 0.05 + ((S.kind.charCodeAt(1) * 7) % 11) * 0.011;
  const o = { lit: mode === 'lit' || mode === 'up', thr, up: mode === 'up', kit: S.kit, make: S.D.badge || S.make, plate: S.kit.plate || S.D.plateK, plates: [] };
  yield* dress(B, T, q, o);
  cargo(S, T, q, o);
  if (q < 2) yield 1;
  G = { key, S, thr, tris: ext.ni / 3, plates: o.plates };
  if (q === 2) farWheels(ext, S);
  if (open) {
    cabin(S, T);
    yield 1;
    const dash = mk(64); at(dash);
    dash.mat(L.WHITE, 1.2, F_ALWAYS).hex(S.D.modern ? '#8ad0ff' : '#ff9a40');
    T.dash = dash; cabin.dials(S, dash);
    for (const [k, b] of [['int', T.int], ['door', T.door], ['glass', T.gl], ['doorGlass', T.doorGl], ['lamps', T.lm], ['dash', dash]]) G[k] = b.toGeometry();
    G.steer = steeringWheel(S);
    G.steerAt = S.steerAt;
  }
  if (T.tx) G.tx = T.tx;
  if (T.dtx && T.dtx.n) G.doorTx = T.dtx.toGeometry();
  G.ext = ext.toGeometry();
  scratch = { cap: ext.cap, icap: ext.icap, pos: ext.pos, nrm: ext.nrm, uv: ext.uv, col: ext.col, dat: ext.dat, idx: ext.idx };
  if (SHAPES.has(key)) return SHAPES.get(key);
  SHAPES.set(key, G);
  return G;
}
function farWheels(b, S) {
  const W = S.wheel;
  M.matt(b, '#121213');
  const over = S.kit.over ? 0.05 : 0.015;
  for (const [z, wx, w] of [[W.zf, S.wx, W.w], [W.zr, S.wxr, W.wr]]) for (const sd of [-1, 1]) { const x = sd * (wx - over); b.xcyl(x - w / 2, x + w / 2, W.r + S.low, z, W.r * 0.98, 8); }
}
// a shape in a car's own colours: everything shared but the colours
function tint(g, P) {
  const n = new THREE.BufferGeometry(), src = g.attributes.color.array, c = new Uint8Array(src);
  const C = { [SLOT.body]: rgb(P.col), [SLOT.roof]: rgb(P.roof), [SLOT.extra]: rgb(P.extra) };
  for (let i = 0; i < c.length; i += 4) { const k = C[c[i + 3]]; if (k) { c[i] = c[i] * k[0] / 255; c[i + 1] = c[i + 1] * k[1] / 255; c[i + 2] = c[i + 2] * k[2] / 255; c[i + 3] = 255; } }
  for (const a of ['position', 'normal', 'uv', 'aData']) n.setAttribute(a, g.attributes[a]);
  n.setAttribute('color', new THREE.BufferAttribute(c, 4, true));
  n.setIndex(g.index); n.boundingSphere = g.boundingSphere; n.boundingBox = g.boundingBox;
  return n;
}
// the lettering on a car: the model's, and this car's number plates
function letters(G, P) {
  const s = G.tx, b = new MeshBuilder(s.n + 160);
  b.pos.set(s.pos.subarray(0, s.n * 3)); b.nrm.set(s.nrm.subarray(0, s.n * 3)); b.uv.set(s.uv.subarray(0, s.n * 2)); b.col.set(s.col.subarray(0, s.n * 4)); b.dat.set(s.dat.subarray(0, s.n * 4));
  b.grow(0, s.ni + 240); b.idx.set(s.idx.subarray(0, s.ni)); b.n = s.n; b.ni = s.ni;
  writePlates(b, G.plates, P.num);
  return b.n ? b.toGeometry() : null;
}
export function shapeCount() { return SHAPES.size; }

// A car ready to be shown: { S, pick, lv: [near, middle, far], tx (letters, near only), thr },
// plus for an open build: glass, int, door, doorGlass, steer, steerAt, lamps, dash, doorTx.
// Nothing is made yet: buildLevel(M, q) makes one level of detail at once, buildStep(M, q) in
// small steps (an open build has only the near one).
export function buildCar(kind, seed, mode = 'lit') {
  const P = carPick(kind, seed);
  return { S: P.S, pick: P, kind, seed, mode, lv: [null, null, null], own: [null, null, null], used: [0, 0, 0], tx: null, thr: 0.1, gen: null };
}
function finish(M, q, G) {
  const P = M.pick;
  G.users = (G.users || 0) + 1;
  M.own[q] = G; M.lv[q] = tint(G.ext, P); M.lv[q].userData.q = q; M.thr = G.thr;
  if (q === 0) {
    M.tx = letters(G, P);
    if (M.mode === 'open') { for (const k of ['int', 'glass', 'doorGlass', 'dash', 'steer', 'steerAt', 'doorTx']) M[k] = G[k]; M.door = tint(G.door, P); M.lamps = tint(G.lamps, P); }
  }
}
export function buildLevel(M, q) { if (!M.lv[q]) finish(M, q, shape(M.S, M.mode, q)); return M.lv[q]; }
// one step of a build; true when it is done. (A body keeps notes while it is built: what has been
// begun has to be finished before another one starts.)
export function buildStep(M, q = 0) {
  if (M.lv[q]) return true;
  if (!M.gen) M.gen = steps(M.S, M.mode, q);
  const r = M.gen.next();
  if (r.done) { M.gen = null; finish(M, q, r.value); }
  return r.done;
}
// a level that has not been seen for a while: its colours go, and with its last user the shape
export function dropLevel(M, q) {
  const G = M.own[q], g = M.lv[q];
  if (!G) return;
  M.own[q] = M.lv[q] = null; M.used[q] = 0;
  const last = --G.users <= 0;
  const off = (n) => { if (!n) return; if (!last) { for (const a of ['position', 'normal', 'uv', 'aData']) n.deleteAttribute(a); n.setIndex(null); } n.dispose(); };
  off(g);
  if (q === 0) {
    if (M.tx) M.tx.dispose();
    M.tx = null;
    if (M.door) { off(M.door); off(M.lamps); if (last) for (const k of ['int', 'glass', 'doorGlass', 'dash', 'steer', 'doorTx']) if (G[k]) G[k].dispose(); M.door = M.lamps = M.int = M.glass = M.doorGlass = M.dash = M.steer = M.doorTx = null; }
  }
  if (last) SHAPES.delete(G.key);
}
export const buildAll = (kind, seed, mode) => { const M = buildCar(kind, seed, mode); if (mode === 'open') while (!buildStep(M)); else for (const q of [2, 1, 0]) buildLevel(M, q); [M.ext, M.mid, M.far] = M.lv; return M; };

// Where a wheel stands: axle a (0 front, 1 rear), side sd (1 left, -1 right). The wheel leans
// by its camber, and is lifted by as much as makes its lowest edge just touch the ground.
const _q = new THREE.Quaternion(), _qa = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const TYRE = [[0.3, 1], [0.41, 0.988], [0.475, 0.95], [0.5, 0.86]];
export function wheelY(S, a) {
  const W = S.wheel, k = a ? 'yr' : 'yf';
  if (W[k] === undefined) { const c = a ? W.cr : W.cf, w = a ? W.wr : W.w; W[k] = c ? Math.max(...TYRE.map(([x, r]) => x * w * Math.sin(c) + r * W.r * Math.cos(c))) : W.r; }
  return W[k];
}
export function wheelMatrix(mm, S, a, sd, steer, spin, inner = 0, toe = 0) {
  const W = S.wheel, w = a ? W.wr : W.w, c = a ? W.cr : W.cf;
  _q.setFromAxisAngle(Y, (a ? 0 : steer) + toe);   // (toe: knocked askew)
  if (c) _q.multiply(_qa.setFromAxisAngle(Z, sd * c));
  if (sd < 0) _q.multiply(_qa.setFromAxisAngle(Y, Math.PI));
  if (spin) _q.multiply(_qa.setFromAxisAngle(X, spin * sd));
  return mm.compose(_p.set(sd * ((a ? S.wxr : S.wx) - inner), wheelY(S, a), a ? W.zr : W.zf), _q, _s.set(w, W.r, W.r));
}
export { CARS, lerp, F_GLASS };
