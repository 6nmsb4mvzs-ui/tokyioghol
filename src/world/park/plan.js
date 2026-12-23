// What lies where in the three big parks: ground, paths, water, buildings, courts, gardens.
// Pure data, made once with the city's layout; site.js builds it, the people and the animals
// look up what is there.
import { RNG, hashF, hashInt, fbm, smoothstep } from '../../core/rng.js';
import { ParkMap, curve, polySD, blobPoly, CURB } from './map.js';
import { planCentralPark } from '../centralpark.js';

const TAU = Math.PI * 2;
export class Plan {
  constructor(kind, blk, seed) {
    const r = { x0: blk.x0 + blk.sw.w, z0: blk.z0 + blk.sw.n, x1: blk.x1 - blk.sw.e, z1: blk.z1 - blk.sw.s };
    this.kind = kind; this.r = r; this.blk = blk; this.map = new ParkMap(kind, r, seed); this.seed = seed; this.rng = new RNG(seed ^ 0x51ab);
    this.items = []; this.trees = []; this.woods = []; this.rows = []; this.gates = []; this.places = []; this.taken = new Map(); this.boards = 0; this.decks = []; this.glades = [];
  }
  at(x, z, yaw, lx, lz) { const c = Math.cos(yaw), s = Math.sin(yaw); return [x + lx * c + lz * s, z - lx * s + lz * c]; }
  path(pts, w, kind = 'foot', o = {}) { const c = o.straight ? pts : curve(pts, 2, o.closed); return this.map.path(c, w, kind, o); }
  // a thing: k names its builder in kit.js / site.js; r keeps plants away
  put(k, x, z, yaw = 0, o = {}) { const it = { k, x, z, yaw, park: this.kind, r: o.r ?? 1, seed: hashInt(Math.round(x * 10), Math.round(z * 10), this.seed), ...o }; this.items.push(it); if (it.r > 0) this.take(x, z, it.r); return it; }
  take(x, z, r) { const c = [x, z, r]; for (let i = Math.floor((x - r) / 8); i <= Math.floor((x + r) / 8); i++) for (let j = Math.floor((z - r) / 8); j <= Math.floor((z + r) / 8); j++) { const k = i * 4096 + j; let a = this.taken.get(k); if (!a) this.taken.set(k, (a = [])); a.push(c); } }
  // is there room for something of radius m: off the paths, the water, the pads and what stands there
  free(x, z, m = 0.5) {
    if (!this.map.has(x, z, 1.5 + m) || this.map.room(x, z) < m) return false;
    const a = this.taken.get(Math.floor(x / 8) * 4096 + Math.floor(z / 8)); if (a) for (const c of a) if ((c[0] - x) ** 2 + (c[1] - z) ** 2 < (c[2] + m) ** 2) return false;
    return !this.water(x, z, m);
  }
  busy(x, z, m) { const a = this.taken.get(Math.floor(x / 8) * 4096 + Math.floor(z / 8)); if (a) for (const c of a) if ((c[0] - x) ** 2 + (c[1] - z) ** 2 < (c[2] + m) ** 2) return true; return this.over(x, z); }
  water(x, z, m) { for (const p of this.map.ponds) { const b = p.box; if (b && x > b[0] - m && x < b[2] + m && z > b[1] - m && z < b[3] + m && p.sd(x, z) < m) return true; } return false; }
  tree(x, z, kind, s = 1, m = 1.1) { if (!this.free(x, z, m)) return false; this.trees.push([x, z, kind, s]); this.take(x, z, 0.8); return true; }
  // a place where people gather: ev lists what may happen there
  place(ev, x, z, r, o = {}) { this.places.push({ ev, x, z, r, yaw: 0, ...o }); return this; }
  // along a path: f(x, z, side normal x, z, tangent yaw, index)
  along(P, step, f, start = step / 2) {
    const pts = P.pts, n = pts.length; let c = start, q = 0;
    for (let i = 0; i < (P.closed ? n : n - 1); i++) {
      const a = pts[i], b = pts[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < 1e-6) continue;
      let t = c; for (; t <= l; t += step) f(a[0] + dx * t / l, a[1] + dz * t / l, -dz / l, dx / l, Math.atan2(dx, dz), q++); c = t - l;
    }
  }
  // trees in rows beside a path (tree-lined ways)
  avenue(P, kind, step, off, s = 1, start = step / 2) { this.along(P, step, (x, z, nx, nz) => { for (const d of [-1, 1]) this.tree(x + nx * d * (P.w / 2 + off), z + nz * d * (P.w / 2 + off), kind, s * (0.94 + 0.12 * this.rng.next()), 1.0); }, start); return this; }
  // seats, bins and lamps along a path
  furnish(P, o = {}) {
    const R = this.rng, off = P.w / 2, { bench = 26, lamp = 24, bin = 0, types = ['wood', 'slat'], lampK = 'lamp' } = o;
    if (lamp) this.along(P, lamp, (x, z, nx, nz, ty, i) => { const d = i % 2 ? 1 : -1, X = x + nx * d * (off + 0.55), Z = z + nz * d * (off + 0.55); if (this.clear(X, Z, 0.35)) this.put(lampK, X, Z, Math.atan2(-nx * d, -nz * d), { r: 0.5, big: true }); }, lamp * 0.35);
    if (bench) this.along(P, bench, (x, z, nx, nz, ty, i) => {
      const d = R.chance(0.5) ? 1 : -1, X = x + nx * d * (off + 0.75), Z = z + nz * d * (off + 0.75), yaw = Math.atan2(-nx * d, -nz * d); if (!this.clear(X, Z, 0.9)) return;
      this.put('bench', X, Z, yaw, { type: types[i % types.length], r: 1.3, sit: R.chance(0.3) }); this.map.bare(X - nx * d * 0.5, Z - nz * d * 0.5, 1.5, 0.8);
      if (bin && i % bin === 0) { const [bx, bz] = this.at(X, Z, yaw, 1.7, 0.05); if (this.clear(bx, bz, 0.3)) this.put('bin', bx, bz, yaw, { r: 0.5, two: i % (bin * 2) === 0 }); }
    }, bench * 0.6);
    return this;
  }
  // the points of a path, a metre apart
  dense(p) { if (p.dense) return p.dense; const o = [], m = p.pts.length; for (let i = 0; i < (p.closed ? m : m - 1); i++) { const a = p.pts[i], b = p.pts[(i + 1) % m], k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let j = 0; j < k; j++) o.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); } if (!p.closed) o.push(p.pts[m - 1]); return (p.dense = o); }
  // a thing beside the path nearest to (x, z), facing the path
  beside(k, x, z, m, o = {}) {
    let bd = (o.reach || 30) ** 2, B = null;
    for (const p of this.map.paths) { if (p.kind === 'trail' && !o.trail) continue; const D = this.dense(p), n = D.length; for (let i = 1; i < n - 1; i++) { const a = D[i - 1], b = D[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, off = p.w / 2 + (o.off ?? m * 0.75 + 0.15); for (const s of [-1, 1]) { const X = D[i][0] - dz / l * s * off, Z = D[i][1] + dx / l * s * off, d = (X - x) ** 2 + (Z - z) ** 2; if (d >= bd || !this.clear(X, Z, m)) continue; bd = d; B = [X, Z, Math.atan2(dz / l * s, -dx / l * s)]; } } }
    return B ? this.put(k, B[0], B[1], B[2], { r: m + 0.4, ...o }) : null;
  }
  // is there a bridge, a platform or a walkway over the water here?
  over(x, z) { for (const d of this.decks) { const dx = x - d[0], dz = z - d[1]; if (Math.abs(dx * d[4] - dz * d[5]) < d[2] && Math.abs(dx * d[5] + dz * d[4]) < d[3]) return true; } return false; }
  span(x, z, hw, hl, yaw = 0) { this.decks.push([x, z, hw, hl, Math.cos(yaw), Math.sin(yaw)]); return this; }
  // free of paths and things, but allowed right beside a path (unlike free, which keeps off level ground)
  clear(x, z, m) {
    if (!this.map.has(x, z, 1 + m)) return false; const k = this.map.tex(x, z); if (Math.max(this.map.sd[0][k], this.map.sd[1][k], this.map.sd[2][k]) > -m * 0.35) return false;
    for (const p of this.map.pads) if (x > p.x0 - m && x < p.x1 + m && z > p.z0 - m && z < p.z1 + m) return false;
    const a = this.taken.get(Math.floor(x / 8) * 4096 + Math.floor(z / 8)); if (a) for (const c of a) if ((c[0] - x) ** 2 + (c[1] - z) ** 2 < (c[2] + m) ** 2) return false;
    for (const s of this.map.streams) if (this.map.nearStream(s, x, z)[0] < s.w / 2 + m + 0.4) return false;
    return !this.water(x, z, m + 0.6);
  }
  // a wood: trees by kind weights, in uneven density
  wood(x0, z0, x1, z1, kinds, o = {}) { this.woods.push({ x0, z0, x1, z1, kinds, step: 6, dens: 0.85, ...o }); return this; }
  // its floor: earth and leaves, thinning out to the edges
  woodFloor(x0, z0, x1, z1, k = 1, fade = 9) { const S = this.seed; this.map.ground(x0, z0, x1, z1, (x, z, c) => { const e = Math.min(x - x0, x1 - x, z - z0, z1 - z), n = fbm(x * 0.032, z * 0.032, 3, S + 3); return Math.max(c, Math.min(1, smoothstep(-fade * 0.2, fade, e + (n - 0.56) * 46) * (0.6 + n * 0.62) * k)); }); return this; }
  meadow(x, z, rx, rz, v = 0.52) { const S = this.seed; (this.meadows ||= []).push([x, z, rx, rz]); this.map.ground(x - rx, z - rz, x + rx, z + rz, (X, Z, c) => { const d = 1 - Math.hypot((X - x) / rx, (Z - z) / rz) + (fbm(X * 0.06, Z * 0.06, 2, S + 8) - 0.5) * 0.5; return d > 0 ? c + (v - c) * smoothstep(0, 0.25, d) : c; }); return this; }
  plantWoods() {
    const R = this.rng;
    for (const w of this.woods) for (let x = w.x0; x < w.x1; x += w.step) for (let z = w.z0; z < w.z1; z += w.step) {
      const d = fbm(x * 0.03, z * 0.03, 2, this.seed + 5); if (R.next() > w.dens * (0.45 + d * 1.1)) continue;
      const X = x + R.range(-0.45, 0.45) * w.step, Z = z + R.range(-0.45, 0.45) * w.step; if (this.glades.some((g) => X > g[0] && X < g[2] && Z > g[1] && Z < g[3]) && R.next() > 0.09) continue; let k = R.next(), kind = w.kinds[0][0]; for (const [n, p] of w.kinds) { if (k < p) { kind = n; break; } k -= p; }
      this.tree(X, Z, kind, R.range(0.78, 1.22), w.m || 1.7);
    }
  }
  // the ends of the ways reach the way they lead to
  join() {
    const all = this.map.paths.slice(); for (const p of all) if (!p.closed) for (const [e, q] of [[p.pts[0], p.pts[1]], [p.pts[p.pts.length - 1], p.pts[p.pts.length - 2]]]) {
      if (!this.map.has(e[0], e[1], 2)) continue; let bd = 1e9, B = null; for (const o of all) if (o !== p) for (const c of this.dense(o)) { const d = Math.hypot(c[0] - e[0], c[1] - e[1]) - o.w / 2; if (d < bd) { bd = d; B = c; } } if (this.map.onPath(e[0] + (e[0] - q[0]) * 0.2, e[1] + (e[1] - q[1]) * 0.2, 0) && bd < 0.4) continue;
      if (B && bd > -0.2 && bd < 8 && (B[0] - e[0]) * (e[0] - q[0]) + (B[1] - e[1]) * (e[1] - q[1]) > -0.3 * Math.hypot(B[0] - e[0], B[1] - e[1]) * Math.hypot(e[0] - q[0], e[1] - q[1])) this.map.path([[e[0], e[1]], [B[0], B[1]]], p.w, p.kind, { gravel: p.gravel, link: true });
    }
  }
  finish() { this.join(); this.map.finish(); this.done = true; return this; }
  // things whose middle lies in a box
  inBox(x0, z0, x1, z1) { return this.items.filter((i) => i.x >= x0 && i.x < x1 && i.z >= z0 && i.z < z1); }
}

const FOREST = [['zelkova', 0.26], ['oak', 0.24], ['camphor', 0.18], ['maple', 0.14], ['cedar', 0.08], ['pine', 0.1]];
const LIGHT = [['zelkova', 0.3], ['cherry', 0.2], ['maple', 0.16], ['birch', 0.14], ['ginkgo', 0.1], ['pine', 0.1]];
const SHRINE = [['camphor', 0.34], ['oak', 0.24], ['cedar', 0.22], ['zelkova', 0.12], ['maple', 0.08]];

// ---- pieces every park can use: they claim their ground (before finish) and say what stands there
const lib = {
  // the way in: paved apron, pillars and gate leaves, the park's map, beds on both sides
  gate(P, x, z, hw, side, o = {}) {
    const yaw = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 }[side], g = { x, z, hw, side, yaw }; P.gates.push(g);
    const q = (lx, lz) => P.at(x, z, yaw, lx, lz), [ax, az] = q(-hw - 1, -11), [bx, bz] = q(hw + 1, 1);
    P.map.rectArea(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), 'stone');
    P.put('gate', x, z, yaw, { r: 0, hw, big: true, ...o });
    P.later.push(() => {
      const add = (k, lx, lz, dy = 0, oo = {}) => { const [X, Z] = q(lx, lz); if (P.clear(X, Z, oo.m ?? 0.3)) P.put(k, X, Z, yaw + dy, oo); };
      const f = (P.boards++) % 2 ? 1 : -1;
      add('mapboard', f * (hw + 2.4), -7.5, 0, { r: 1.4, m: 0.8 }); add('bed', -(hw + 3.6), -3.4, 0, { r: 2.4, w: 4.4, d: 2.2, m: 0.4, set: P.boards }); add('bed', hw + 3.6, -3.4, 0, { r: 2.4, w: 4.4, d: 2.2, m: 0.4, set: P.boards });
      add('bin', -f * (hw + 1.7), -8.6, 0, { r: 0.7, two: true }); if (o.bikes !== false) add('bikes', -f * (hw + 4.6), -7.6, 0, { r: 2, m: 1.2, n: 5 });
      for (let k = -hw + 1; k <= hw - 1 + 0.01; k += (2 * hw - 2) / Math.max(2, Math.round((hw - 1) * 2 / 1.7))) { const [X, Z] = q(k, 0.9); P.put('bollard', X, Z, yaw, { r: 0 }); }
    });
    return g;
  },
  // a court or built place on its own level ground: w along local x, d along z
  pad(P, k, x, z, w, d, yaw, o = {}) {
    const t = Math.abs(Math.sin(yaw)) > 0.7, hx = (t ? d : w) / 2, hz = (t ? w : d) / 2, m = o.margin ?? 1.5;
    if (o.ground) P.map.rectArea(x - hx - m, z - hz - m, x + hx + m, z + hz + m, o.ground, { gravel: o.gravel }); else P.map.level(x - hx - m, z - hz - m, x + hx + m, z + hz + m);
    P.map.level(x - hx, z - hz, x + hx, z + hz, k); P.take(x, z, Math.min(hx, hz));
    return P.put(k, x, z, yaw, { r: 0, big: true, ...o, w, d });
  },
  soccer(P, x, z, w, d, yaw) { lib.pad(P, 'soccer', x, z, w, d, yaw, { margin: 3 }); P.place(['soccer'], x, z, Math.min(w, d) / 2 - 3, { yaw, w, d }); },
  basket(P, x, z, yaw) { lib.pad(P, 'basket', x, z, 15, 26, yaw, { margin: 2, ground: 'foot' }); P.place(['basket'], x, z, 7, { yaw }); },
  tennis(P, x, z, yaw) { lib.pad(P, 'tennis', x, z, 17, 33, yaw, { margin: 1.5 }); P.place(['tennis'], x, z, 8, { yaw }); },
  volley(P, x, z, yaw) { lib.pad(P, 'volley', x, z, 13, 22, yaw, { margin: 1.5 }); P.place(['volley'], x, z, 6, { yaw }); },
  skate(P, x, z, w, d, yaw) { lib.pad(P, 'skate', x, z, w, d, yaw, { margin: 2, ground: 'foot' }); P.place(['skate'], x, z, Math.min(w, d) / 2, { yaw, w, d }); },
  fitness(P, x, z, yaw) { lib.pad(P, 'fitness', x, z, 18, 11, yaw, { margin: 1.5, ground: 'foot' }); P.place(['fitness'], x, z, 7, { yaw }); },
  play(P, x, z, w, d, yaw) { lib.pad(P, 'playground', x, z, w, d, yaw, { margin: 2, ground: 'trail', gravel: 0.4 }); P.place(['play'], x, z, Math.min(w, d) / 2, { yaw, w, d }); },
  dogs(P, x, z, w, d, yaw) { P.put('dogpark', x, z, yaw, { r: 0, big: true, w, d }); P.map.pads.push({ x0: x - w / 2 - 0.6, z0: z - d / 2 - 0.6, x1: x + w / 2 + 0.6, z1: z + d / 2 + 0.6, tag: 'dogpark', soft: true }); P.glades.push([x - w / 2 - 1.5, z - d / 2 - 1.5, x + w / 2 + 1.5, z + d / 2 + 1.5]); P.later.push(() => P.map.ground(x - w / 2 - 1.5, z - d / 2 - 1.5, x + w / 2 + 1.5, z + d / 2 + 1.5, (X, Z, c) => Math.min(c, 0.1))); P.place(['dogs'], x, z, Math.min(w, d) / 2 - 3, { yaw, w, d }); for (let k = 0; k < 9; k++) P.map.bare(x + P.rng.range(-0.4, 0.4) * w, z + P.rng.range(-0.4, 0.4) * d, P.rng.range(2, 5), 0.75); },
  chess(P, x, z, yaw) { lib.pad(P, 'chess', x, z, 15, 11, yaw, { margin: 0.5, ground: 'stone' }); P.place(['chess'], x, z, 5, { yaw }); },
  cafe(P, x, z, yaw, o = {}) { lib.pad(P, 'cafe', x, z, 13, 19, yaw, { margin: 0.8, ground: 'stone', ...o }); P.place(['cafe'], ...P.at(x, z, yaw, 0, 5), 5, { yaw, it: { x, z, yaw } }); },
  toilet(P, x, z, yaw) { lib.pad(P, 'toilet', x, z, 9.5, 8, yaw, { margin: 0.6, ground: 'stone' }); },
  yard(P, x, z, w, d, yaw) { lib.pad(P, 'yard', x, z, w, d, yaw, { margin: 0.6, ground: 'trail', gravel: 1 }); },
  amphi(P, x, z, R, yaw) { const h = R + 1; P.map.discArea(x, z, h, h, 'stone'); P.map.level(x - h, z - h, x + h, z + h, 'amphi'); P.take(x, z, R + 1); P.put('amphi', x, z, yaw, { r: 0, big: true, R }); P.place(['show'], x, z, R, { yaw, R, amphi: true }); },
  fountain(P, x, z, R, o = {}) { P.map.discArea(x, z, R + (o.ring ?? 5), R + (o.ring ?? 5), 'stone'); P.put('fountain', x, z, o.yaw || 0, { r: R + 1, R, big: true, ...o }); },
  statue(P, x, z, yaw, type, R = 3.4) { P.map.discArea(x, z, R, R, 'stone'); P.put('statue', x, z, yaw, { r: 1.6, type, big: true }); },
  // a formal garden: beds between crossing paths round a fountain or a tree
  garden(P, x, z, hw, hd, o = {}) {
    P.map.level(x - hw - 1, z - hd - 1, x + hw + 1, z + hd + 1, 'garden');
    const w = 2.4, R = o.R ?? 7, L = (a, b, c, d) => P.path([[x + a, z + b], [x + c, z + d]], w, 'stone', { straight: true });
    L(-hw, 0, hw, 0); L(0, -hd, 0, hd); L(-hw, -hd, hw, -hd); L(hw, -hd, hw, hd); L(hw, hd, -hw, hd); L(-hw, hd, -hw, -hd);
    P.map.discArea(x, z, R, R, 'stone', { level: false }); P.put('garden', x, z, 0, { r: 0, hw, hd, R, big: true });
    if (o.fountain !== false) P.put('fountain', x, z, 0, { r: 4, R: 2.6, big: true, small: true });
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.put('bench', x + a * (R - 1.1) * 0.7071, z + b * (R - 1.1) * 0.7071, Math.atan2(-a, -b), { type: 'iron', r: 1 }); for (let i = 0; i < 2; i++) P.put('glow', x + a * (i ? hw - 1.7 : 1.7), z + b * (i ? 1.7 : hd - 1.7), 0, { r: 0.3, big: true }); }
    P.place(['photo'], x, z, R - 2, {});
  },
  // tables and fire places under trees
  picnic(P, x, z, r, n, o = {}) {
    const R = P.rng; let k = 0;
    P.later.push(() => { for (let t = 0; t < 90 && k < n; t++) { const a = R.next() * TAU, d = Math.sqrt(R.next()) * r, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (!P.free(X, Z, 2.6) || P.map.slope(X, Z) > 0.12) continue; const tb = P.put('table', X, Z, R.next() * 3.14, { r: 2.7, umbrella: R.chance(0.35) }); P.map.bare(X, Z, 2.2, 0.75); k++; if (o.grill && k % 2) { const [gx, gz] = P.at(X, Z, R.next() * TAU, 3.45, 0); if (P.free(gx, gz, 0.6)) { const gr = P.put('grill', gx, gz, R.next() * TAU, { r: 0.8 }); P.map.bare(gx, gz, 1.4, 0.9); P.place(['bbq'], (X + gx) / 2, (Z + gz) / 2, 4, { table: tb, grill: gr }); } } } });
    P.place(['picnic'], x, z, r);
  },
};

// Central Park keeps its plan (the lake, the reservoir, the Mall, the terrace, the bandshell,
// the lawns); the ground is modelled, and the rest of what a big park has is fitted in between.
function centralParkPlan(blk, city) {
  const P = new Plan('centralpark', blk, 4242), C = planCentralPark(blk, city), M = P.map, r = P.r; P.later = []; P.C = C;
  // hills
  M.mound(-236, -528, 62, 44, 3.6).mound(-150, -500, 46, 40, 1.7).mound(-285, -470, 34, 46, 1.5).mound(-85, -445, 40, 34, 1.4).mound(-275, -545, 30, 26, 1.0).mound(-60, -520, 30, 34, 1.2)
    .mound(130, -350, 50, 26, 0.5).mound(95, -325, 26, 18, 0.45).mound(178, -330, 24, 22, 0.4).mound(-275, -345, 22, 40, 0.4).mound(244, -412, 30, 24, 0.9).mound(332, -330, 14, 26, 0.6).mound(20, -545, 1, 1, 0).mound(125, -545, 34, 12, 0.35).mound(330, -285, 26, 14, 0.7).mound(140, -281, 46, 8, 0.45).mound(-290, -285, 18, 20, 0.6);
  // water
  M.pond({ poly: C.lake.poly, water: C.lake.water, bank: 3.4, id: 'lake' }).pond({ poly: C.pond.poly, water: C.pond.water, bank: 3, id: 'pond' }).pond({ poly: C.res.poly, water: C.res.water, walled: true, id: 'res' });
  const spring = blobPoly(-230, -534, 9.5, 6.5, 2.1, 0.2); const sp = M.pond({ poly: spring, water: 0, auto: true, bank: 2, depth: 0.5, id: 'spring' }).ponds.at(-1), lk = M.ponds[0];
  M.stream([[-223, -529.5, 0], [-219.5, -526.6, 0], [-217, -524, 0]], 2.0, { deep: 0.25, from: sp });
  M.stream([[-216.1, -522.9, 0], [-210, -517, 0], [-201, -506, 0], [-192, -497, 0], [-187, -484, 0], [-193, -472, 0], [-199, -461, 0], [-196, -449, 0], [-191.5, -442, 0]], 2.4, { deep: 0.32, drop: 1.15 });
  M.stream([[-190.6, -440.4, 0], [-184, -431, 0], [-174, -421, 0], [-168, -408, 0], [-168, -394, 0], [-167.5, -378, 0], [-167.5, -370, 0]], 2.8, { deep: 0.35, drop: 0.4, to: lk });
  P.falls = [{ s: 0, w: 2.2 }, { s: 1, w: 2.4 }];
  C.lake.natural = C.pond.natural = true;
  // paths
  const drive = P.path(C.drive.pts, 7, 'foot', { straight: true, closed: true }); const foot = [];
  for (const p of C.paths) { const k = p.kind === 'mall' ? 'stone' : p.kind === 'track' || p.kind === 'trail' ? 'trail' : 'foot'; const q = P.path(p.pts, p.w, k, { straight: true, closed: p.closed, gravel: p.kind === 'track' ? 1 : 0.35, level: p.kind === 'track' }); q.src = p.kind; q.loop = p.pts === C.lakeLoop ? 'lake' : p.pts === C.pondLoop ? 'pond' : ''; foot.push(q); }
  M.rectArea(C.terrace.x - C.terrace.hx, C.terrace.z - C.terrace.hz, C.terrace.x + C.terrace.hx, C.terrace.z + C.terrace.hz, 'stone');
  M.rectArea(C.seats.x0 - 1, C.band.z - 9, C.seats.x1 + 1, C.seats.z1 + 1, 'stone');
  M.level(C.bridge.x - 3, C.bridge.z0 - 13, C.bridge.x + 3, C.bridge.z0 + 1).level(C.bridge.x - 3, C.bridge.z1 - 1, C.bridge.x + 3, C.bridge.z1 + 13);
  M.level(C.gazebo.x - 2, C.gazebo.walk[0] - 2, C.gazebo.x + 2, C.gazebo.walk[0] + 4);
  for (const g of C.gates) lib.gate(P, g.x, g.z, g.hw, g.side, { wall: true });
  M.ground(r.x0, r.z0, r.x1, r.z1, (x, z) => 0.12 + 0.3 * smoothstep(0.52, 0.7, fbm(x * 0.025, z * 0.025, 3, 71)));
  P.woodFloor(-316, -566, -44, -392, 1.0, 14).woodFloor(304, -297, 352, -268, 0.9, 5).woodFloor(222, -438, 300, -372, 0.55, 16);
  P.meadow(-60, -545, 24, 14).meadow(110, -346, 34, 18, 0.5).meadow(300, -376, 22, 16).meadow(130, -282, 50, 9).meadow(-240, -280, 20, 8);
  // the flower garden between the Mall and the Great Lawn, with its pergola
  lib.garden(P, 16, -306, 25, 18); P.path([[-38, -306], [-9, -306]], 3, 'stone', { straight: true }); P.path([[41, -306], [60, -307], [77, -308]], 3, 'stone');
  P.put('pergola', 16, -328.5, 0, { r: 0, big: true, w: 26, d: 4 }); M.rectArea(2, -331, 30, -326, 'stone'); P.take(8, -328, 5); P.take(16, -328, 5); P.take(24, -328, 5);
  // café by the terrace, chess under the trees of the Mall, toilets
  lib.cafe(P, 2, -345, 0); P.path([[-41, -340], [-22, -341], [-5, -341]], 3, 'foot'); P.path([[9, -341], [28, -340], [50, -336]], 3, 'foot');
  lib.chess(P, -62, -284, 0); P.path([[-54, -284], [-32, -284]], 2.6, 'stone', { straight: true }); P.path([[-70, -284], [-82, -289], [-90, -297]], 2.4, 'trail', { gravel: 0.8 });
  lib.toilet(P, 24, -277.5, 0); P.path([[24, -272], [24, -270]], 3, 'stone', { straight: true });
  // the sports ground in the north-east
  P.path([[238, -557], [238, -441]], 3, 'foot', { straight: true }); P.path([[238, -505], [345, -505]], 3, 'foot', { straight: true });
  lib.soccer(P, 209, -499, 42, 66, 0); lib.tennis(P, 252, -529, 0); lib.tennis(P, 272, -529, 0); lib.volley(P, 293, -532, 0); lib.volley(P, 311, -532, 0); lib.basket(P, 252, -486, 0); lib.basket(P, 273, -486, 0); lib.fitness(P, 300, -492, 0); lib.toilet(P, 331, -492.5, Math.PI);
  lib.picnic(P, 292, -460, 34, 6, { grill: true });
  // the west meadow: playground and dog park
  lib.play(P, -272, -372, 40, 30, 0); P.path([[-252, -372], [-238, -376], [-229, -370]], 3, 'foot'); lib.dogs(P, -274, -313, 42, 48, 0); P.path([[-253, -300], [-246, -298], [-235, -290]], 3, 'foot'); lib.toilet(P, -272, -402, 0);
  // north strip: skating, tables and fire places; the open-air stage; the gardeners' yard
  lib.skate(P, 18, -544.5, 46, 22, 0); P.path([[70, -544], [43, -544]], 3, 'foot', { straight: true }); lib.picnic(P, 122, -546, 40, 9, { grill: true });
  lib.amphi(P, 232, -396, 15, 0); P.path([[232, -380], [230, -366], [226, -352]], 3, 'foot'); lib.yard(P, 197, -424, 22, 14, Math.PI); P.path([[197, -432], [197, -441]], 4, 'foot', { straight: true });
  lib.statue(P, -26.6, -268.8, Math.atan2(0.35, 0.94), 'poet', 0.1); lib.statue(P, 244, -330, -Math.PI / 2, 'arcs'); lib.statue(P, 95, -404, 0, 'wave'); P.path([[95, -407], [95, -416]], 2.4, 'trail', { gravel: 0.9 });
  // small ways through the wood, over the stream
  P.path([[-264, -561], [-254, -552], [-243, -548], [-225, -543], [-208, -534], [-193, -522], [-184, -510], [-178, -492], [-170, -472]], 2, 'trail', { gravel: 0.1 }); P.path([[-207, -371], [-190, -390], [-177, -400], [-160, -404], [-140, -398], [-120, -402], [-98, -392]], 2.2, 'trail', { gravel: 0.5 });
  P.finish();
  for (const f of P.later) f();
  for (const [x, z] of [[-263, -462], [-155, -452], [-120, -500], [-70, -410], [240, -372], [320, -372], [-300, -510]]) { let X = x, Z = z; for (let k = 0; k < 60 && !P.free(X, Z, 3.6); k++) { const a = k * 2.4, d = 1 + k * 0.28; X = x + Math.cos(a) * d; Z = z + Math.sin(a) * d; } P.put('rocks', X, Z, 0, { r: 3, s: 3.4, big: true }); }
  bridges(P); dressFalls(P); P.span(C.bridge.x, (C.bridge.z0 + C.bridge.z1) / 2, 2.3, (C.bridge.z1 - C.bridge.z0) / 2 + 2); if (C.gazebo) P.span(C.gazebo.x, C.gazebo.z, C.gazebo.r, C.gazebo.r).span(C.gazebo.x, (C.gazebo.walk[0] + C.gazebo.walk[1]) / 2, 1.4, Math.abs(C.gazebo.walk[0] - C.gazebo.walk[1]) / 2 + 0.6);
  P.put('fountain', C.terrace.x + 2, C.terrace.z, 0, { r: 7, R: 4.6, big: true, figure: true });
  { const L = foot.find((p) => p.loop === 'lake'), Q = foot.find((p) => p.loop === 'pond'); if (L) shoreWalk(P, L, M.ponds[0], { x: -140, z: -300 }); if (Q) shoreWalk(P, Q, M.ponds[1], { x: 330, z: -300, off: 30 }); }
  { const G = C.gates, s = G.filter((g) => g.side === 's'), n = G.filter((g) => g.side === 'n'), g0 = s[0] || G[0], g1 = s[s.length - 1] || G[1], g2 = n[0] || G[2];
    dress(P, { carts: [[g0.x + 9, g0.z - 14, 0], [g1.x - 9, g1.z - 14, 1], [g2.x + 8, g2.z + 14, 3], [C.terrace.x + 12, C.terrace.z + 14, 2], [238, -470, 0], [66, -330, 3], [-229, -352, 2]], drink: [[-229, -384], [238, -520], [40, -300], [-38, -320], [60, -544]], notice: [[-250, -300], [238, -452], [122, -560], [g0.x, g0.z - 18]], info: [[-110, -300], [95, -412], [C.terrace.x, C.terrace.z + 16], [-205, -532]],
      spots: { lake: [-130, -360], garden: [16, -306], cafe: [2, -345], play: [-272, -372], sport: [250, -500], stage: [232, -396], skate: [18, -544], dogs: [-274, -313], chess: [-62, -284], wood: [-190, -480], mall: [-38, -300], wc: [24, -277] }, posts: [[-41, -344, 'cafe', 'lake', 'mall', 'wood'], [72, -308, 'garden', 'mall', 'sport'], [238, -441, 'sport', 'stage', 'garden'], [95, -420, 'cafe', 'stage', 'skate'], [-212, -371, 'play', 'dogs', 'lake', 'wood'], [70, -540, 'skate', 'sport', 'wood'], [g0.x, g0.z - 22, 'mall', 'chess', 'lake', 'garden']] }); }
  // the Mall's double rows, tree-lined drive, cherries round the water
  const mall = foot.find((p) => p.src === 'mall'); P.avenue(mall, 'zelkova', 9, 2.4, 1.12, 13).avenue(mall, 'zelkova', 9, 7.8, 0.98, 17);
  P.furnish(mall, { bench: 9, lamp: 18, bin: 4, types: ['iron', 'wood'] }); P.furnish(drive, { bench: 46, lamp: 32, bin: 2, types: ['wood', 'slat', 'stone'] });
  for (const p of foot) if (p.src === 'foot') P.furnish(p, { bench: p.loop ? 17 : 24, lamp: p.w > 3.5 ? 26 : 30, bin: 3, types: p.loop ? ['wood', 'wood', 'slat'] : ['wood', 'slat', 'stone'] }); else if (p.src === 'trail') P.furnish(p, { bench: 60, lamp: 44, types: ['log'] });
  for (const p of foot) if (p.loop === 'pond') P.avenue(p, 'cherry', 11, 2.6, 1); else if (p.loop === 'lake') P.along(p, 14, (x, z, nx, nz, y, i) => { const o = p.w / 2 + 2.6; P.tree(x + nx * o * (i % 2 ? 1 : -1), z + nz * o * (i % 2 ? 1 : -1), i % 5 === 2 ? 'willow' : i % 3 ? 'cherry' : 'maple', P.rng.range(0.85, 1.15), 1.4); });
  P.avenue(drive, 'zelkova', 17, 3.2, 0.95, 6); for (const p of foot) if (p.src === 'foot' && !p.loop && !p.closed) P.avenue(p, P.rng.pick(['ginkgo', 'maple', 'zelkova']), 12, 2.2, 0.8);
  P.wood(-316, -566, -44, -392, FOREST, { step: 6 }).wood(304, -297, 352, -268, FOREST, { step: 5.5 }).wood(222, -440, 356, -350, LIGHT, { step: 9, dens: 0.75 }).wood(r.x0 + 5, r.z0 + 5, r.x1 - 5, r.z1 - 5, LIGHT, { step: 11, dens: 0.5, m: 2.6 });
  lawns(P, [[135, -343, 72, 38], [209, -499, 0, 0]]); P.plantWoods();
  for (const [x, z] of [[120, -350], [150, -332], [96, -332], [178, -346]]) P.place(['picnic', 'social', 'frisbee', 'yoga', 'music'], x, z, 13);
  P.place(['photo', 'music', 'dance'], C.terrace.x - 5, C.terrace.z + 7, 4).place(['music', 'show'], -38, -300, 4, { mall: true }).place(['photo'], -96, -340, 2, { bridge: true }).place(['social', 'picnic', 'music'], -240, -276, 7).place(['yoga'], 245, -418, 8).place(['show'], C.band.x, C.band.z + 2, 6, { band: true });
  return P;
}
// open lawns keep their middle free of the scattered trees
function lawns(P, L) { for (const [x, z, rx, rz] of L) if (rx) for (let a = -rx; a <= rx; a += 6) for (let b = -rz; b <= rz; b += 6) if ((a / rx) ** 2 + (b / rz) ** 2 < 1 && hashF(Math.round(x + a), Math.round(z + b), 3) > 0.05) P.take(x + a, z + b, 3.4); }

function yoyogiPlan(blk) {
  const P = new Plan('yoyogi', blk, 9173), M = P.map, r = P.r, cx = (r.x0 + r.x1) / 2, S = P.S = { cx, pr: { x0: cx - 48, x1: cx + 48, z0: r.z0 + 22, z1: r.z0 + 118 } }; P.later = [];
  M.mound(-1130, -190, 44, 50, 2.8).mound(-1140, -90, 34, 40, 1.4).mound(-945, -200, 36, 56, 1.6).mound(-1150, -260, 26, 40, 1.1).mound(-1100, -140, 30, 26, 1.0).mound(-962, 100, 34, 44, 0.55).mound(-940, 150, 22, 26, 0.4).mound(-985, 70, 26, 22, 0.35).mound(-1160, 180, 22, 26, 0.9).mound(-1070, 60, 14, 30, 0.35);
  // the lake with its narrows, fed by a stream from the wooded hill
  const poly = []; { const A = blobPoly(-1122, 92, 37, 27, 1.3, 0.2, 56); for (const q of A) poly.push(q); }
  M.pond({ poly, water: -0.28, bank: 3.2, depth: 1.0, id: 'lake' });
  M.pond({ poly: blobPoly(-1132, -196, 7, 5.5, 4.2, 0.2, 30), water: 0, auto: true, bank: 1.8, depth: 0.45, id: 'spring' });
  M.stream([[-1131, -190.5, 0], [-1130, -184, 0], [-1126, -177, 0], [-1124.4, -172.4, 0]], 1.8, { deep: 0.25, from: M.ponds[1] });
  M.stream([[-1123.7, -170.6, 0.62], [-1121, -160, 0.54], [-1112, -148, 0.44], [-1108, -134, 0.32], [-1114, -118, 0.16], [-1122, -100, 0.02], [-1118, -82, -0.04], [-1109, -66, -0.08], [-1106, -46, -0.12], [-1113, -26, -0.16], [-1121, -6, -0.2], [-1118, 16, -0.23], [-1112, 36, -0.26], [-1112, 54, -0.28], [-1114, 72, -0.28]], 2.4, { deep: 0.32, drop: 1.0, to: M.ponds[0] });
  P.falls = [{ s: 0, w: 2.0 }];
  const main = P.path([[cx, r.z1 + 1], [cx, S.pr.z1 - 2]], 11, 'trail', { straight: true, gravel: 1, level: true });
  const E = P.path([[r.x1 + 1, -101], [cx + 30, -101], [cx + 5, -88]], 6, 'trail', { gravel: 0.9, level: true }), W = P.path([[r.x0 - 1, -121], [-1140, -119], [cx - 50, -108], [cx - 5, -92]], 5, 'trail', { gravel: 0.9, level: true });
  M.rectArea(S.pr.x0, S.pr.z0, S.pr.x1, S.pr.z1, 'trail', { gravel: 1 }); M.level(cx - 11, S.pr.z1 + 66, cx + 11, S.pr.z1 + 100).level(cx - 8.5, S.pr.z1, cx + 8.5, r.z1 - 2);
  const lake = P.path(growPoly(poly, 7.5), 3.6, 'foot', { closed: true }), W2 = P.path([[r.x0 - 1, 128], [-1168, 127], [-1154, 114]], 5, 'foot'), L1 = P.path([[-1078, 92], [-1062, 92], [cx - 5, 92]], 4, 'foot'), L2 = P.path([[-1098, 60], [-1078, 30], [-1062, 14], [cx - 5, 4]], 3.4, 'foot');
  const ring = P.path([[cx + 5, 176], [-1010, 188], [-960, 192], [-918, 178], [-913, 140], [-916, 80], [-930, 36], [-970, 24], [cx + 5, 22]], 3.8, 'foot'), B = P.path([[cx + 5, -40], [-1000, -40], [-960, -38], [-918, -44], [-916, -70], [-918, -98]], 3.4, 'foot'), B2 = P.path([[-960, -38], [-958, -10], [-962, 26]], 3.2, 'foot'), SW = P.path([[cx - 5, 178], [-1070, 176], [-1100, 170], [-1130, 160], [-1140, 128]], 3.6, 'foot');
  const T1 = P.path([[-1172, -200], [-1158, -212], [-1140, -214], [-1118, -204], [-1106, -188], [-1108, -164], [-1096, -142], [-1080, -126], [-1070, -107]], 2.2, 'trail', { gravel: 0.15 }), T2 = P.path([[-1160, -118], [-1150, -90], [-1130, -70], [-1106, -58], [-1088, -40], [-1070, -20], [-1064, 10]], 2.4, 'trail', { gravel: 0.4 }), T3 = P.path([[r.x1 + 1, -240], [-930, -226], [-948, -200], [-940, -170], [-956, -140], [-950, -104]], 2.2, 'trail', { gravel: 0.2 });
  lib.gate(P, cx, r.z1, 7, 's'); lib.gate(P, r.x1, -101, 5, 'e'); lib.gate(P, r.x0, -121, 5, 'w'); lib.gate(P, r.x0, 128, 4, 'w'); lib.gate(P, r.x1, 150, 4, 'e'); P.path([[r.x1 - 9, 150], [-915, 148]], 4, 'foot', { straight: true });
  M.ground(r.x0, r.z0, r.x1, r.z1, (x, z) => 0.14 + 0.3 * smoothstep(0.5, 0.7, fbm(x * 0.028, z * 0.028, 3, 17)));
  P.woodFloor(r.x0, r.z0, cx - 6, 34, 1.05, 10).woodFloor(cx + 6, r.z0, r.x1, -104, 1.05, 10).woodFloor(r.x0, 130, -1144, r.z1, 0.8, 8); P.meadow(-985, 96, 30, 40, 0.5).meadow(-934, 110, 16, 30).meadow(-1160, 60, 12, 20);
  // south: café by the gate, the stage by the lake, tables; middle east: courts and the skate plaza
  lib.cafe(P, -1076, 157, 0); lib.amphi(P, -1106, 188, 12, Math.PI); lib.chess(P, -1060, 118, Math.PI / 2); P.path([[-1054, 118], [cx - 5, 118]], 2.6, 'stone', { straight: true });
  lib.basket(P, -1012, -66, Math.PI / 2); lib.skate(P, -978, -70, 30, 34, 0); lib.fitness(P, -940, -70, 0); lib.volley(P, -1006, -14, Math.PI / 2); lib.play(P, -986, 2, 0.1, 0.1, 0); P.items.pop(); P.places.pop(); M.pads.pop();
  lib.play(P, -936, -9, 34, 32, 0); lib.toilet(P, -983, 9, 0); lib.dogs(P, -1078, -74, 34, 24, 0); lib.toilet(P, -1062, 40, Math.PI / 2); lib.yard(P, -921, -130, 20, 14, -Math.PI / 2);
  lib.picnic(P, -1150, 40, 22, 5, {}); lib.picnic(P, -940, 60, 14, 4, { grill: true }); lib.picnic(P, -1150, 178, 16, 4, { grill: true });
  P.put('gazebo', -1160, 92, 0, { r: 4.5, big: true }); M.level(-1164, 88, -1156, 96, 'gazebo'); lib.statue(P, -1022, 34, 0, 'mother');
  P.finish(); for (const f of P.later) f();
  bridges(P); dressFalls(P); P.put('archbridge', -1124, 92, 0, { r: 0, big: true, w: 2.4 }); spans(P); shoreWalk(P, lake, M.ponds[0], { x: -1100, z: 124 });
  // (what the old approach to the shrine has beside it)
  { const pr = S.pr, z0 = pr.z1 + 70; for (let z = z0; z <= z0 + 26; z += 1.6) for (const s of [-1, 1]) P.take(cx + s * 8.6, z, 1.3); for (let z = pr.z1 + 4; z < r.z1 - 6; z += 18) for (const s of [-1, 1]) P.take(cx + s * 7.2, z, 0.8); for (const z of [r.z1 - 12, pr.z1 + 60, pr.z1 + 14]) for (const s of [-1, 1]) P.take(cx + s * 6.3, z, 1.4); P.take(r.x1 - 2, (r.z0 + r.z1) / 2 - 52.5, 2.2); }
  dress(P, { carts: [[cx + 12, 196, 0], [-1062, 84, 2], [-962, 30, 3], [-920, 150, 1]], drink: [[-958, -30], [-1000, 24], [-914, 90]], notice: [[-1078, -60], [cx + 8, 184], [-1160, 124]], info: [[-1098, 60], [cx + 8, 60], [-1140, -119]],
    spots: { lake: [-1122, 92], shrine: [cx, S.pr.z1], cafe: [-1076, 157], stage: [-1106, 188], play: [-936, -9], sport: [-1008, -40], skate: [-978, -70], dogs: [-1078, -74], wood: [-1120, -160], chess: [-1060, 118], wc: [-1062, 40] }, posts: [[cx + 8, 92, 'lake', 'chess', 'shrine', 'cafe'], [-960, -30, 'skate', 'play', 'sport'], [cx - 8, 172, 'cafe', 'stage', 'shrine'], [-1156, 122, 'lake', 'wood', 'stage'], [cx + 8, -44, 'shrine', 'sport', 'skate', 'lake']] });
  P.avenue(main, 'camphor', 13, 4.6, 0.95, 8); for (const p of [lake, W2, L1, L2, ring, B, B2, SW]) P.furnish(p, { bench: p === lake ? 15 : 22, lamp: 24, bin: 3, types: p === lake ? ['wood', 'slat'] : ['wood', 'stone', 'slat'] }); for (const p of [E, W]) P.furnish(p, { bench: 30, lamp: 26, types: ['wood'] }); for (const p of [T1, T2, T3]) P.furnish(p, { bench: 60, lamp: 48, types: ['log'] });
  P.avenue(ring, 'cherry', 11, 2.4, 1).avenue(B, 'ginkgo', 11, 2, 0.85); P.along(lake, 12, (x, z, nx, nz, y, i) => { const o = 4.4 * (i % 2 ? 1 : -1); P.tree(x + nx * o, z + nz * o, ['maple', 'willow', 'cherry', 'pine'][i % 4], P.rng.range(0.85, 1.1), 1.4); });
  P.wood(r.x0 + 4, r.z0 + 4, cx - 7, 36, SHRINE, { step: 6 }).wood(cx + 7, r.z0 + 4, r.x1 - 4, -102, SHRINE, { step: 6 }).wood(r.x0 + 4, 130, -1144, r.z1 - 4, FOREST, { step: 6.5 }); lawns(P, [[-962, 108, 40, 62]]); P.wood(r.x0 + 5, 20, r.x1 - 5, r.z1 - 5, LIGHT, { step: 10, dens: 0.6, m: 2.4 }).wood(cx + 7, -100, r.x1 - 5, 20, LIGHT, { step: 9, dens: 0.7, m: 2.2 }); P.plantWoods();
  for (const [x, z] of [[-985, 70], [-950, 90], [-975, 125], [-940, 150], [-990, 155]]) P.place(['picnic', 'social', 'frisbee', 'yoga', 'music', 'dance'], x, z, 12);
  P.place(['music', 'dance'], cx + 14, 60, 5).place(['photo'], -1110, 122, 3).place(['photo', 'social'], cx + 16, 190, 4);
  return P;
}
export function growPoly(poly, d) { let x = 0, z = 0; for (const p of poly) { x += p[0] / poly.length; z += p[1] / poly.length; } const out = []; for (let i = 0; i < poly.length; i += 3) { const p = poly[i], l = Math.hypot(p[0] - x, p[1] - z); out.push([p[0] + (p[0] - x) / l * d, p[1] + (p[1] - z) / l * d]); } return out; }

function shibaPlan(blk) {
  const P = new Plan('shiba', blk, 6021), M = P.map, r = P.r, tx = r.x1 - 120, tz = r.z0 + 140, hx = r.x0 + 70, hz = r.z0 + 130; P.S = { tx, tz, hx, hz }; P.later = [];
  M.mound(523, 716, 22, 18, 2.9).mound(490, 706, 20, 12, 1.0).mound(529, 750, 14, 22, 0.8).mound(505, 768, 28, 9, 0.5).mound(286, 700, 20, 40, 0.8).mound(300, 548, 34, 16, 0.6).mound(470, 575, 30, 22, 0.6);
  M.pond({ poly: blobPoly(498, 738, 18, 11.5, 2.6, 0.26, 48), water: -0.04, bank: 1.5, depth: 0.95, id: 'garden' });
  M.pond({ poly: blobPoly(527, 708.5, 2.4, 1.9, 1.2, 0.2, 20), water: 0, auto: true, bank: 1.2, depth: 0.35, id: 'spring' });
  M.stream([[526, 710, 0], [523, 713, 0], [519.6, 716.6, 0]], 1.4, { deep: 0.2, from: M.ponds[1] }); M.stream([[518.4, 717.9, 0], [515, 722, 0], [512, 727, 0], [508, 731.5, 0], [503, 735, 0]], 1.8, { deep: 0.25, drop: 1.3, to: M.ponds[0] });
  P.falls = [{ s: 0, w: 1.7 }];
  M.rectArea(tx - 34, tz - 30, tx + 34, tz + 42, 'stone'); M.rectArea(hx - 19, hz - 16, hx + 19, hz + 17, 'stone');
  const a = P.path([[hx, r.z1 + 1], [hx, hz + 12]], 9, 'stone', { straight: true }), b = P.path([[tx, r.z1 + 1], [tx, tz + 40]], 9, 'stone', { straight: true }), c = P.path([[hx + 3, 730], [370, 731], [tx - 3, 726]], 4, 'foot'), d = P.path([[r.x1 + 1, tz], [tx + 32, tz]], 7, 'stone', { straight: true }), e = P.path([[hx - 18, hz + 6], [286, 640], [280, 600], [300, 566], [hx, 560], [372, 566], [384, 600], [392, 632]], 3.4, 'foot'), f = P.path([[tx + 33, 636], [476, 622], [486, 584], [462, 560], [420, 556], [374, 566]], 3.4, 'foot');
  lib.gate(P, tx, r.z1, 5.5, 's'); lib.gate(P, r.x1, tz, 4.5, 'e'); P.put('info', hx + 8, r.z1 - 18, 0, { r: 1.2, type: 'plaque' });
  M.ground(r.x0, r.z0, r.x1, r.z1, (x, z) => 0.14 + 0.3 * smoothstep(0.52, 0.7, fbm(x * 0.03, z * 0.03, 3, 29))); P.woodFloor(r.x0, 662, 322, r.z1, 0.8, 8).woodFloor(462, 698, r.x1, r.z1, 0.95, 5).woodFloor(488, 516, r.x1, 580, 0.7, 10);
  // the Japanese garden
  const G = P.path([[tx + 5, 744], [470, 745], [474, 752], [487, 757], [506, 757], [521, 750], [524, 739], [519, 729], [510, 721.5], [496, 720], [482, 723], [474, 732], [470, 743]], 1.7, 'trail', { gravel: 0.85 }); P.path([[498, 757], [498, 763]], 1.4, 'stone', { straight: true });
  P.put('zenbridge', 485, 738, 0, { r: 0, big: true }); P.put('gazebo', 498, 766, Math.PI, { r: 4, big: true, small: true, wood: true }); M.level(494, 762, 502, 770, 'gazebo'); P.put('lattice', tx + 7.5, 744, Math.PI / 2, { r: 1.6, big: true });
  lib.garden(P, hx, 597, 24, 14, { R: 6 }); P.path([[hx, 583], [hx, 561]], 2.6, 'stone', { straight: true }); P.put('pergola', hx, 614, 0, { r: 0, big: true, w: 22, d: 3.6 }); M.rectArea(hx - 12, 611.5, hx + 12, 616.5, 'stone'); P.take(hx - 7, 614, 4.5); P.take(hx + 7, 614, 4.5);
  lib.play(P, 511, 604, 34, 28, 0); lib.chess(P, 379, 748, 0); P.path([[379, 742], [379, 733]], 2.4, 'stone', { straight: true }); lib.toilet(P, 508, 640, 0); lib.yard(P, 292, 762, 16, 11, 0); P.path([[301, 762], [329, 762]], 3, 'foot', { straight: true }); lib.statue(P, 437, 600, 0, 'wave'); lib.picnic(P, 436, 575, 20, 4, {});
  M.level(hx - 12, r.z1 - 15, hx + 12, r.z1 - 1).level(hx - 7, hz + 14, hx + 7, r.z1 - 12).level(hx - 32, hz + 28, hx - 13, hz + 34);
  // the garden round the pond lies in moss
  for (let k = 0; k < 26; k++) { const a = k / 26 * Math.PI * 2; M.mossy(498 + Math.cos(a) * 23, 738 + Math.sin(a) * 16, 7.5, 0.95).mossy(498 + Math.cos(a) * 16, 738 + Math.sin(a) * 10, 6.5, 1); }
  P.finish(); spans(P); for (const q of P.later) q();
  for (let z = hz + 20; z < r.z1 - 14; z += 12) for (const s of [-1, 1]) P.take(hx + s * 6, z, 0.8); for (const s of [-1, 1]) for (let z = r.z1 - 14; z <= r.z1 - 2; z += 2) P.take(hx + s * 9, z, 2.2); for (let x = hx - 31; x < hx - 13; x += 1.5) P.take(x, hz + 31, 1.6);
  // moss, stones and lanterns by the water
  const R = P.rng; for (const [x, z, s] of [[513, 716, 1.5], [523.5, 720, 1.3], [508, 727, 0.9], [515.5, 730, 0.8], [480, 730, 1.1], [507, 749.5, 1.2], [489, 750, 0.8], [516, 742, 1.0], [476, 741, 0.7]]) { P.put('stones', x, z, R.next() * 6, { r: s + 0.4, s, moss: true, big: true }); M.mossy(x, z, 5); }
  for (const [x, z, t] of [[482, 727.5, 1], [518, 746.5, 0], [492, 754.6, 0], [503.5, 723.5, 2], [474, 748, 1]]) P.put('lantern', x, z, R.next() * 6, { r: 0.7, type: t, big: true });
  for (const [x, z, k, s] of [[477, 727, 'niwaki', 1.1], [514, 751.8, 'niwaki', 1.2], [486, 716.8, 'maple', 0.8], [527, 744, 'maple', 0.9], [505, 716, 'niwaki', 0.95], [512, 762, 'maple', 0.85], [481, 762, 'pine', 0.8], [530, 728, 'pine', 0.9], [468, 757, 'cherry', 0.85], [468, 730, 'maple', 0.75]]) P.tree(x, z, k, s, 0.6);
  dressFalls(P); bridges(P);
  dress(P, { carts: [[tx - 12, tz + 46, 2], [tx + 38, tz + 6, 3], [hx + 8, 726, 1]], drink: [[tx + 8, 700], [480, 612], [290, 640]], notice: [[tx + 10, r.z1 - 14], [hx + 9, 736]], info: [[tx - 6, 700], [tx + 8, 744]],
    spots: { tower: [tx, tz], temple: [hx, hz], zen: [498, 738], play: [511, 604], garden: [hx, 597], chess: [379, 748], wc: [508, 640] }, posts: [[tx - 8, 726, 'tower', 'temple', 'zen', 'chess'], [hx + 6, 726, 'temple', 'garden', 'tower'], [476, 622, 'play', 'tower', 'wc'], [300, 566, 'garden', 'temple', 'tower']] });
  for (const p of [c, e, f]) P.furnish(p, { bench: 20, lamp: 22, bin: 3, types: ['wood', 'slat', 'stone'] }); P.furnish(a, { bench: 0, lamp: 20 }).furnish(b, { bench: 14, lamp: 16, bin: 2, types: ['iron'] }).furnish(d, { bench: 14, lamp: 16, bin: 2, types: ['iron'] }).furnish(G, { bench: 40, lamp: 0, types: ['log'] });
  P.along(G, 6.5, (x, z, nx, nz, y, i) => { const s = i % 2 ? 1 : -1, X = x + nx * s * 1.4, Z = z + nz * s * 1.4; if (P.clear(X, Z, 0.2)) P.put('glow', X, Z, 0, { r: 0.3, big: true, low: true }); });
  P.avenue(b, 'ginkgo', 9, 2.4, 0.85).avenue(c, 'cherry', 10, 2.2, 0.9).avenue(e, 'maple', 12, 2.2, 0.85).avenue(f, 'cherry', 11, 2.2, 0.9);
  P.wood(r.x0 + 4, 664, 324, r.z1 - 4, FOREST, { step: 6.5 }).wood(464, 700, r.x1 - 4, r.z1 - 4, [['maple', 0.4], ['pine', 0.3], ['camphor', 0.3]], { step: 7, dens: 0.6, m: 2.2 }).wood(490, 540, r.x1 - 4, 582, LIGHT, { step: 7 }).wood(r.x0 + 5, 541, r.x1 - 5, r.z1 - 5, LIGHT, { step: 9.5, dens: 0.62, m: 2.3 }); P.plantWoods();
  P.place(['photo'], tx, tz + 38, 6).place(['photo'], 490, 755, 3).place(['social', 'picnic', 'music'], 440, 578, 10).place(['music', 'dance'], tx - 24, tz + 34, 4).place(['yoga', 'social'], 300, 552, 6);
  return P;
}

// Where a path meets a stream it goes over a bridge. The bridge spans the banks at right angles
// to the path; its deck starts and ends at the path's own height.
function bridges(P) {
  P.bridges = P.bridges || [];
  for (const p of P.map.paths.map((q) => ({ ...q, pts: P.dense(q) }))) for (const s of P.map.streams) {
    const n = p.pts.length; let run = null;
    for (let i = 0; i <= (p.closed ? n : n - 1); i++) {
      const q = p.pts[i % n], wet = i < (p.closed ? n : n - 1) + 1 && P.map.nearStream(s, q[0], q[1])[0] < s.w / 2 + 1.1;
      if (wet) { if (!run) run = i; } else if (run !== null) { cross(run, i - 1); run = null; }
    }
    if (run !== null) cross(run, (p.closed ? n : n - 1));
    function cross(a, b) {
      const A = p.pts[(a + n) % n], B = p.pts[(b + n) % n], mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2; if (P.bridges.some((o) => Math.hypot(o.x - mx, o.z - mz) < 5)) return;
      // the stream's crossing point, and the path's direction there
      let best = null, bd = 1e9; for (const w of s.pts) { const d = (w[0] - mx) ** 2 + (w[1] - mz) ** 2; if (d < bd) { bd = d; best = w; } }
      const F = p.pts[(a - 1 + n) % n], T = p.pts[(b + 1) % n]; let dx = T[0] - F[0], dz = T[1] - F[1]; if (!p.closed && (a < 1 || b > n - 2)) { dx = B[0] - A[0]; dz = B[1] - A[1]; } const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      const hl = s.w / 2 + 2.1 + (p.w > 5 ? 0.5 : 0), yaw = Math.atan2(dx, dz), x = mx, z = mz; void best;
      const y0 = P.map.y(x - dx * hl, z - dz * hl), y1 = P.map.y(x + dx * hl, z + dz * hl);
      const o = P.put('bridge', x, z, yaw, { r: hl + 0.3, big: true, w: Math.max(1.7, p.w - 0.3), len: hl * 2, y0, y1, water: P.map.nearStream(s, x, z)[1], stone: p.kind !== 'trail' || p.w > 4 }); P.bridges.push(o); P.span(x, z, o.w / 2 + 0.2, hl + 0.2, yaw);
    }
  }
}
// long bridges from the path on one shore to the path on the other (they run along z)
function spans(P) {
  for (const it of P.items) if (it.k === 'archbridge' || it.k === 'zenbridge') {
    const M = P.map, on = (z) => Math.max(M.paint(0, it.x, z), M.paint(1, it.x, z), M.paint(2, it.x, z)) > 0.35; let a = it.z, b = it.z; while (a > it.z - 60 && !on(a)) a -= 0.25; while (b < it.z + 60 && !on(b)) b += 0.25;
    const pond = M.ponds.reduce((q, p) => (p.sd(it.x, it.z) < q.sd(it.x, it.z) ? p : q)); it.z = (a + b) / 2; it.len = b - a; it.w = it.w || 1.5; it.y0 = M.y(it.x, a); it.y1 = M.y(it.x, b); it.water = pond.water; P.span(it.x, it.z, it.w / 2 + 0.2, it.len / 2 + 0.2);
    for (let z = a - 1; z <= b + 1; z += 1.2) P.take(it.x, z, it.w / 2 + 0.6);
  }
}
// the way along the shore: a wooden rail on its water side for a stretch, and a platform out
// over the water where the shore runs straight
function shoreWalk(P, path, pond, o = {}) {
  const D = P.dense(path), n = D.length, M = P.map, side = (i) => { const a = D[(i - 1 + n) % n], b = D[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, s = pond.sd(D[i][0] + nx * 2, D[i][1] + nz * 2) < pond.sd(D[i][0] - nx * 2, D[i][1] - nz * 2) ? 1 : -1; return [nx * s, nz * s]; };
  let best = null; for (let i = 0; i < n; i++) { const [nx, nz] = side(i), t = Math.max(Math.abs(nx), Math.abs(nz)), e = path.w / 2, x = D[i][0] + nx * e, z = D[i][1] + nz * e, d = pond.sd(x, z); if (t < 0.985 || d < 1.5 || d > 8) continue; const yaw = Math.round(Math.atan2(-nx, -nz) / (Math.PI / 2)) * Math.PI / 2, dd = d + 3.6; if (![-3.5, 0, 3.5].every((u) => { const [X, Z] = P.at(x, z, yaw, u, -dd / 2); return P.map.pads.every((p) => X < p.x0 - 1 || X > p.x1 + 1 || Z < p.z0 - 1 || Z > p.z1 + 1) && !P.busy(X, Z, 2.2) && !P.busy(...P.at(x, z, yaw, u, 0), 1.6); })) continue; const f = Math.hypot(x - o.x, z - o.z) + d * 4; if (!best || f < best.f) best = { f, x, z, yaw, dd, i }; }
  if (best) { const w = 7.4, [x, z] = P.at(best.x, best.z, best.yaw, 0, -best.dd / 2 - 0.42); P.put('deck', x, z, best.yaw, { r: 0, big: true, w, d: best.dd, y: M.y(best.x, best.z), water: pond.water }); const t = Math.abs(Math.sin(best.yaw)) > 0.7; P.span(x, z, w / 2, best.dd / 2, best.yaw); for (let u = -3.2; u <= 3.2; u += 1.6) for (let v = 0; v <= best.dd; v += 1.6) { const [X, Z] = P.at(best.x, best.z, best.yaw, u, -v); P.take(X, Z, 1.2); } P.place(['photo'], x, z, 2.4, { deck: true }); M.bare(best.x, best.z, 3.5, 0.8); void t; }
  for (let i = 6; i < n - 4;) {
    const pts = []; let k = i; for (; k < Math.min(n - 2, i + (o.on || 14)); k++) { const [nx, nz] = side(k), X = D[k][0] + nx * (path.w / 2 + 0.32), Z = D[k][1] + nz * (path.w / 2 + 0.32); if (pond.sd(X, Z) > 6.5 || !P.clear(X, Z, 0.3)) break; if ((k - i) % 2 === 0) pts.push([X, Z]); }
    if (pts.length > 3) { const m = pts[pts.length >> 1]; P.put('rail', m[0], m[1], 0, { r: 0, big: true, pts }); for (const p of pts) P.take(p[0], p[1], 0.9); i = k + (o.off || 24); } else i += 5;
  }
}
// what stands here and there beside the paths: carts, drinking fountains, fingerposts, notices
function dress(P, o) {
  (o.carts || []).forEach(([x, z, t]) => { const it = P.beside('cart', x, z, 1.35, { type: t, r: 1.9, big: true }); if (it) { P.map.bare(it.x, it.z, 2.4, 0.7); P.place(['cart'], it.x, it.z, 2, { yaw: it.yaw, type: t }); const [bx, bz] = P.at(it.x, it.z, it.yaw, 1.75, 0.1); if (P.clear(bx, bz, 0.28)) P.put('bin', bx, bz, it.yaw, { r: 0.5 }); } });
  for (const [x, z] of o.drink || []) P.beside('drink', x, z, 0.45); for (const [x, z] of o.notice || []) P.beside('notice', x, z, 0.75); for (const [x, z] of o.info || []) P.beside('info', x, z, 0.65, { off: 0.75 });
  for (const [x, z, ...names] of o.posts || []) { const it = P.beside('signpost', x, z, 0.4, { r: 0.6 }); if (it) it.to = names.filter((n) => o.spots[n]).map((n) => [n, Math.atan2(o.spots[n][0] - it.x, o.spots[n][1] - it.z)]); }
}
// rocks beside a fall, and the pool under it
function dressFalls(P) {
  const R = P.rng;
  for (const f of P.falls || []) {
    const a = P.map.streams[f.s].pts.at(-1), b = P.map.streams[f.s + 1].pts[0]; Object.assign(f, { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]), y0: a[2], y1: b[2], gap: Math.hypot(b[0] - a[0], b[1] - a[1]) });
    P.put('fall', f.x, f.z, f.yaw, { r: f.w / 2 + 2.4, big: true, y0: f.y0, y1: f.y1, w: f.w, gap: f.gap }); const h = f.y0 - f.y1;
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const [x, z] = P.at(f.x, f.z, f.yaw, s * (f.w / 2 + 0.5 + k * 0.45 + R.next() * 0.4), -0.9 + k * 0.95 + R.next() * 0.5); P.put('stones', x, z, R.next() * 6, { r: 0, s: (k < 2 ? 0.55 + h * 0.4 : 0.5) * R.range(0.8, 1.15), one: true, moss: R.chance(0.7), big: true }); P.map.mossy(x, z, 2.6, 0.9); }
  }
  // stones along the streams
  for (const s of P.map.streams) for (let i = 4; i < s.pts.length - 3; i += 3) if (R.chance(0.6)) { const a = s.pts[i], b = s.pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = (R.chance(0.5) ? 1 : -1) * (s.w / 2 + R.range(-0.25, 0.5)); const x = a[0] - (b[1] - a[1]) / l * d, z = a[1] + (b[0] - a[0]) / l * d; if ((P.bridges || []).some((q) => Math.hypot(q.x - x, q.z - z) < q.len / 2 + 0.8) || P.map.onPath(x, z, 0.3)) continue; P.put('stones', x, z, R.next() * 6, { r: 0.4, s: R.range(0.18, 0.5), one: true, moss: R.chance(0.5), low: true, big: true }); }
}

export function planParks(city) {
  city.parks = [];
  for (const sp of city.specials) {
    const f = { centralpark: centralParkPlan, yoyogi: yoyogiPlan, shiba: shibaPlan }[sp.kind]; if (!f) continue;
    const P = f(sp.block, city); sp.park = P; sp.block.park = P; city.parks.push(P);
  }
  city.parkAt = (x, z) => { for (const P of city.parks) if (P.map.has(x, z)) return P; return null; };
}
export { CURB, polySD };
