// The cars on the yards of the three dealers. Every place holds one for a few days, then another:
// a kind that suits the dealer, its year, what it has run, a price, now and then one somebody has
// worked on. They stand there as real parked cars with a card behind the windscreen; what is
// bought becomes the player's (garage.js) right where it stands.
import * as THREE from 'three';
import { carPick, makePick, choices, dropPick, CARS } from './models.js';
import { tuneOf, worthOf, partPrice, PARTS, VALUE } from './tune.js';

const { floor, hypot, min, max, round, pow } = Math;
const H = (...a) => { let h = 2166136261; for (const v of a) for (const c of String(v) + '|') { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const w = (s) => s.split(' ');
const STOCK = {
  nakano: { kinds: w('alto wagonr tanto nbox hustler every carry copen beat cappuccino fit aqua note leaf probox prius corolla altezza na rx8 z33 sw20 celsior mini figaro y31 a31 c33 comfort jimny sienta serena levorg vezel jimny gc8 jzx90'), run: 1.25, tuned: 0.1, off: 0.94 },
  redline: { kinds: w('s13 rps13 s14 s15 r32 r33 er34 jzx90 jzx100 ae86 levin ek9 dc2 s2000 fc3s fd3s gc8 gdb evo6 evo9 a80 z32 z33 rz34 gr86 gryaris fl5 nd a90 r34 r35 s30 rx3 na rx8 sw20'), run: 0.8, tuned: 0.42, off: 1.04 },
  akasaka: { kinds: w('lc ls lx century sclass gclass m4 m3e30 p993 p992 f488 huracan ghost conti rrover nsx gt2000 lp500 kpgc10 cosmo r35 kenmeri i117 alphard model3'), run: 0.42, tuned: 0, off: 1.08 },
};
const DAYS = 5;
export const OPEN = [9, 21];
// what has been done to a tuned one
export const BUILT = { stock: {}, vip: { sus: 2 }, street: { eng: 1, tur: 1, sus: 1, tyre: 1 }, drift: { eng: 2, tur: 2, sus: 2, dif: 2, tyre: 1 }, drift2: { eng: 2, tur: 2, sus: 2, dif: 2 }, drift3: { eng: 2, tur: 2, sus: 2, dif: 2, tyre: 1 }, race: { eng: 3, tur: 2, sus: 3, kg: 2, tyre: 2, brk: 2, gear: 2, dif: 1 } };

export class Yards {
  constructor(T) { this.T = T; this.g = T.g; this.sold = new Set(); this.on = new Map(); this.t = 0; }
  get lots() { const L = this.g.city.carLots; return L ? L.dealers : []; }
  get day() { return this.g.tod.day; }
  open() { const h = this.g.tod.hours; return h >= OPEN[0] && h < OPEN[1]; }
  // what stands in a place just now
  item(lot, i, used) {
    const Q = STOCK[lot.id], D = floor((this.day + i * 0.77) / DAYS), key = lot.id + ':' + i + ':' + D; if (this.sold.has(key)) return null;
    let kind = null; const n = Q.kinds.length; let k = floor(H(key, 'k') * n); for (let j = 0; j < n; j++, k++) { const q = Q.kinds[k % n]; if (!used.has(q) && CARS[q]) { kind = q; break; } } if (!kind) return null; used.add(kind);
    const C = choices(kind), base = worthOf(kind), [, y0, y1] = VALUE[kind], tuned = H(key, 't') < Q.tuned; let seed = floor(H(key, 's') * 16);
    for (let j = 0; j < 16; j++) { const K = carPick(kind, seed).S.kit; if (!K.taxi && !K.police && (tuned || C.kits.length < 2 ? !(!tuned && K.tuned) : !K.tuned)) break; seed = (seed + 1) % 16; }
    const P = carPick(kind, seed), S = P.S, kit = S.kit.name || 'stock', D0 = CARS[kind], ky = H(key, 'y'), year = y0 + round(ky * (y1 - y0)), old = year < 1980, age = max(1, 2026 - year), kr = age * (old ? 1.6 : 6 + 7 * H(key, 'm')) * Q.run + 4, km = round((kr < 130 ? kr : 130 + (kr - 130) * 0.32 * (0.4 + H(key, 'n'))) * 100) * 10 + round(H(key, 'o') * 99) * 10;
    const parts = {}; for (const p of PARTS) { const st = (BUILT[kit] || {})[p.id]; if (st) parts[p.id] = st; } let add = 0; for (const p of PARTS) for (let j = 1; j <= (parts[p.id] | 0); j++) add += partPrice(kind, D0, p, j) * 0.5;
    const worth = base * (0.84 + 0.26 * (y1 > y0 ? ky : 0.5)) * (1.1 - 0.26 * min(1, km / 200000)) * Q.off, bid = worth * (0.93 + 0.14 * H(key, 'p')) + add, grid = bid < 5000 ? 50 : bid < 30000 ? 100 : 500, price = round(bid / grid) * grid - (H(key, 'r') < 0.5 && bid > 2500 ? 10 : 0);
    return { key, i, kind, seed, kit, parts, year, km, price, base: round(price - add), col: P.col, roof: P.roof, extra: P.extra, rim: P.rim, rimC: P.rimH, num: P.num, was: P.col };
  }
  // the cars of a yard come when one comes near, and go when one is far away
  update(dt) {
    this.t -= dt; if (this.t > 0) return; this.t = 0.7; const p = this.g.player.pos;
    for (const L of this.lots) {
      const d = hypot(L.x - p.x, L.z - p.z), on = this.on.get(L.id), per = floor(this.day);
      if (!on && d < 190) this.fill(L); else if (on && (d > 240 || (on.per !== per && d > 70))) this.clear(L);
    }
  }
  fill(L) {
    const T = this.T, used = new Set(), S = [], own = [T.drive, T.mine].filter(Boolean); L.items = [];
    for (let i = 0; i < L.bays.length; i++) {
      const it = this.item(L, i, used), b = L.bays[i]; if (!it || T.spotsNear(b.x, b.z, 2.4, []).length || own.some((v) => hypot(v.x - b.x, v.z - b.z) < 3.4)) continue;
      const sp = { key: 'sale:' + it.key, x: b.x, z: b.z, yaw: b.yaw, kind: it.kind, seed: it.seed, sale: it }; it.lot = L; it.sp = sp; L.items.push(it); T.addSpot(sp); S.push(sp);
    }
    this.on.set(L.id, { S, per: floor(this.day), mesh: null, cards: 0 });
  }
  clear(L) { const O = this.on.get(L.id); if (!O) return; for (const s of O.S) if (!s.gone) this.T.removeSpot(s); for (const it of L.items) this.plain(it); this.uncard(O); this.on.delete(L.id); L.items = []; }
  // seen in another colour (a paint of its own), and as it stands there
  paint(it, c) {
    const T = this.T, sp = it.sp, old = it.P2; it.col = c ? c[0] : it.was; let seed = it.seed; it.P2 = null;
    if (c) { it.roof = c[1]; it.extra = c[2]; it.P2 = makePick({ ...it }); seed = it.P2.seed; } else { const P = carPick(it.kind, it.seed); it.roof = P.roof; it.extra = P.extra; }
    if (sp && !sp.gone) { const x = sp.x, z = sp.z; T.removeSpot(sp); const n = { key: sp.key, x, z, yaw: sp.yaw, kind: it.kind, seed, sale: it }, O = this.on.get(it.lot.id); it.sp = n; if (O) O.S[O.S.indexOf(sp)] = n; T.addSpot(n); }
    if (old) T.garage.forget(old);
  }
  plain(it) { if (it.P2) { this.T.garage.forget(it.P2); it.P2 = null; } if (it.F) { dropPick(it.F); it.F = null; } }
  // its figures, with the parts that are on it
  spec(it) { return (it.F || (it.F = makePick({ ...it, T: tuneOf(it.parts, CARS[it.kind]) }))).S; }
  sell(it, paid) {
    const T = this.T, sp = it.sp, C = { kind: it.kind, kit: it.kit, col: it.col, roof: it.roof, extra: it.extra, rim: it.rim, rimC: it.rimC, num: it.num, parts: { ...it.parts }, year: it.year, km: it.km, paid, base: it.base }; this.sold.add(it.key); const at = { x: sp.x, z: sp.z, yaw: sp.yaw };
    T.removeSpot(sp); it.lot.items.splice(it.lot.items.indexOf(it), 1); this.plain(it); const O = this.on.get(it.lot.id); if (O) { O.S = O.S.filter((s) => s !== sp); this.uncard(O); } return T.garage.add(C, at);
  }
  // ---- the cards behind the windscreens: all of a yard on one picture and in one mesh
  uncard(O) { if (O.mesh) { O.mesh.removeFromParent(); O.mesh.geometry.dispose(); O.mesh.material.map.dispose(); O.mesh.material.dispose(); O.mesh = null; } O.cards = 0; }
  card(L, O) {
    const n = L.items.length; if (!n) return; const cv = document.createElement('canvas'), CW = 320, CH = 160; cv.width = CW * 3; cv.height = CH * 4; const x = cv.getContext('2d'), P = [], N = [], U = [], ix = [], v = new THREE.Vector3(), lux = L.id === 'akasaka', c0 = lux ? '#f4efe4' : L.id === 'redline' ? '#17181b' : '#fff3c2', c1 = lux ? '#2a2622' : L.id === 'redline' ? '#ff5a3c' : '#d1261a', c2 = L.id === 'redline' ? '#e8e8e4' : '#26262a';
    L.items.slice(0, 12).forEach((it, k) => {
      const X = (k % 3) * CW, Y = floor(k / 3) * CH, S = it.sp.S; x.fillStyle = c0; x.fillRect(X, Y, CW, CH); x.fillStyle = c1; if (!lux) x.fillRect(X, Y, CW, 12); x.textAlign = 'center'; x.fillStyle = c2; x.font = '700 27px "Helvetica Neue", Arial, sans-serif'; x.fillText(S.full, X + CW / 2, Y + 45, CW - 24);
      x.font = '500 21px "Helvetica Neue", Arial, sans-serif'; x.fillText(`${it.year}   ${it.km.toLocaleString('en-US')} km`, X + CW / 2, Y + 74, CW - 24); x.fillStyle = c1; x.font = '800 56px "Helvetica Neue", Arial, sans-serif'; x.fillText('€ ' + it.price.toLocaleString('en-US'), X + CW / 2, Y + 134, CW - 24);
      this.T.spotPose(it.sp); const sp = it.sp, B = S.B, sd = S.drvX < 0 ? 1 : -1, W = min(0.5, B.hw * 0.62), nu = 4, nv = 2, i0 = P.length / 3; const [q0] = B.pane('F', 0, 0.05), [q1] = B.pane('F', 0, 0.95), ht = hypot(q1[1] - q0[1], q1[2] - q0[2]) / 0.9, a0 = sd > 0 ? 0.1 : -0.1 - W / (B.hw * 0.8), va = 0.05, vb = va + min(0.55, W * 0.5 / ht);
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = a0 + W / (B.hw * 0.8) * i / nu, [p] = B.pane('F', a, va + (vb - va) * j / nv, 0.012); v.set(p[0], p[1] - S.low, p[2]).applyMatrix4(sp.m); P.push(v.x, v.y, v.z); const s = Math.sin(sp.yaw), c = Math.cos(sp.yaw); N.push(s * 0.6, 0.8, c * 0.6); U.push((X + 1 + (CW - 2) * i / nu) / cv.width, 1 - (Y + CH - 1 - (CH - 2) * j / nv) / cv.height); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = i0 + j * (nu + 1) + i; ix.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1); }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(ix);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; O.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide })); O.mesh.receiveShadow = true; this.T.group.add(O.mesh);
  }
  // (made when one can read them)
  cards() { const p = this.g.player.pos; for (const L of this.lots) { const O = this.on.get(L.id); if (O && !O.mesh && L.items.length && hypot(L.x - p.x, L.z - p.z) < 70) this.card(L, O); } }
  // the yard one stands on or before
  at(x, z, r = 26) { let b = null, bd = r; for (const L of this.lots) { const q = L.box, d = hypot(max(q.x0 - x, 0, x - q.x1), max(q.z0 - z, 0, z - q.z1)); if (d < bd) { bd = d; b = L; } } return b; }
  // the player's own cars that stand there, and what the dealer gives for one
  brought(L) { const G = this.T.garage; return G.cars.filter((C) => { const A = G.at(C), q = L.box; return A.x > q.x0 - 24 && A.x < q.x1 + 24 && A.z > q.z0 - 24 && A.z < q.z1 + 24; }); }
  offer(L, C) { const v = this.T.garage.worth(C), k = L.id === 'akasaka' && v < 25000 ? 0.62 : 0.74; const n = v * k; return max(60, n < 1000 ? round(n / 10) * 10 : n < 20000 ? round(n / 50) * 50 : round(n / 500) * 500); }
  save() { const d = this.day; return [...this.sold].filter((k) => +k.split(':')[2] >= floor(d / DAYS) - 1); }
  load(l) { if (Array.isArray(l)) for (const k of l.slice(0, 60)) if (typeof k === 'string') this.sold.add(k); }
}
void pow;
