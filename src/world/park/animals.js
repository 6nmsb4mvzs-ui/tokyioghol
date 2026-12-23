// The small animals of the big parks: squirrels round the trees, ducks (with ducklings in
// spring) and geese on the ponds and the grass beside them, turtles sunning themselves on logs,
// butterflies over the flowers. Purely to look at.
//
// Every one has a home that the plan of the park decides (a tree, a pond, a flower bed), always
// the same one. A home wakes when the player comes near and sleeps again when they have gone;
// what is asleep costs nothing. Hour, season and weather say who is about: no butterflies in the
// rain, no turtles on the logs in the cold, ducks with their heads tucked in at night.
//
// Moving: on the grass only over free ground (off the paths and whatever stands there), on the
// water only where it is deep enough; both kinds of ground are looked at before setting out.
import * as THREE from 'three';
import { RNG, hashInt, clamp } from '../../core/rng.js';
import { makeCityMaterial } from '../../gfx/materials.js';
import { LAYER_REFLECT } from '../visibility.js';
import { animalMaterial, partMesh } from '../wildlife/models.js';
import { faunaGeoms, COATS, SQ, FOWL, TT } from './fauna.js';
import { yearDay } from '../climate.js';

const TAU = Math.PI * 2, R = Math.random, rr = (a, b) => a + (b - a) * R();
const wrap = (a) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
const turn = (a, b, k) => a + clamp(wrap(b - a), -k, k);
const ease = (v, t, k) => v + (t - v) * k;
const WAKE = { squirrel: 62, fowl: 120, turtle: 70, fly: 42 }, SEE = { squirrel: 55, fowl: 115, turtle: 60, fly: 34 };
const CAP = { sq: 24, fowl: 72, tt: 26, fly: 60, log: 16 };

export class ParkAnimals {
  constructor(game) {
    this.g = game; this.sounds = []; this.homes = null; this.awake = []; this.t = R(); this.quack = 0; this.stats = { homes: 0, awake: 0, drawn: 0, ms: 0 };
    this.meshes();
  }

  // ------------------------------------------------------------------ homes
  plan() {
    this.homes = [];
    for (const P of this.g.city.parks || []) {
      const M = P.map, rng = new RNG(hashInt(P.r.x0 | 0, P.r.z0 | 0, 0x5a1)), H = this.homes, far = (list, x, z, d) => list.every((h) => Math.hypot(h.x - x, h.z - z) > d);
      // squirrels: a tall tree with others round it
      const T = P.trees.filter((t) => t.tr > 0.2 && t.habit !== 'pads'), sq = [];
      for (const t of T) {
        if (sq.length > 40 || rng.next() > 0.16 || !far(sq, t[0], t[1], 26)) continue;
        const near = T.filter((o) => Math.hypot(o[0] - t[0], o[1] - t[1]) < 17 && !M.onPath(o[0], o[1], 0.6)); if (near.length < 3) continue;
        const h = { k: 'squirrel', P, x: t[0], z: t[1], trees: near, n: rng.next() < 0.3 ? 2 : 1 }; sq.push(h); H.push(h);
      }
      for (const p of M.ponds) {
        const b = p.box; if (!b) continue; const deep = [], bank = [];
        for (let x = b[0] - 8; x < b[2] + 8; x += 2) for (let z = b[1] - 8; z < b[3] + 8; z += 2) {
          const d = p.sd(x, z); if (d < -1.7 && M.water(x, z) !== null && !P.over(x, z)) deep.push([x, z, d]); else if (d > 0.9 && d < 7 && this.lawn(P, x, z, 0.8) && M.slope(x, z) < 0.35) bank.push([x, z]);
        }
        const A = deep.length * 4; if (A < 30) continue; p.deep = deep; p.bank = bank;
        const n = A < 160 ? 1 : clamp(Math.round(A / 900), 2, 7), at = [];
        for (let i = 0; i < n; i++) { const q = spread(deep, at, rng); at.push(q); const kids = rng.next() < 0.45; H.push({ k: 'duck', P, p, x: q[0], z: q[1], n: 2 + rng.int(0, A < 160 ? 1 : 5), kids: kids ? rng.int(4, 7) : 0, mallard: rng.next() < 0.45 }); }
        if (A > 500 && bank.length > 12) for (let i = 0; i < clamp(Math.round(A / 2200), 1, 3); i++) { const q = spread(bank, at, rng); at.push(q); H.push({ k: 'goose', P, p, x: q[0], z: q[1], n: rng.int(4, 9), grey: rng.next() < 0.35 }); }
        // a log in the shallows, the turtles' place in the sun
        const logs = []; for (let t = 0; t < 60 && logs.length < clamp(Math.round(A / 700), 1, 4); t++) { const q = deep[rng.int(0, deep.length - 1)]; if (q[2] < -3.4 || !far(logs, q[0], q[1], 18) || P.over(q[0], q[1])) continue; const yaw = rng.next() * TAU, s = rng.range(0.85, 1.25); if ([-1, 0, 1].some((e) => { const x = q[0] + Math.sin(yaw) * e * s, z = q[1] + Math.cos(yaw) * e * s; return p.sd(x, z) > -1.0 || P.over(x, z); })) continue; if (P.items.some((it) => Math.hypot(it.x - q[0], it.z - q[1]) < 3.2 + Math.min(6, it.R || it.r || 0))) continue; const h = { k: 'turtle', P, p, x: q[0], z: q[1], yaw, s, tilt: rng.range(-0.05, 0.05), n: rng.int(1, 4), y: M.water(q[0], q[1]) }; logs.push(h); H.push(h); }
      }
      // butterflies: the beds and the meadows
      const fl = []; for (const it of P.items) if ((it.k === 'garden' || it.k === 'bed') && far(fl, it.x, it.z, 9)) fl.push({ k: 'fly', P, x: it.x, z: it.z, r: Math.min(6, (it.hw || it.R || 2.5)), n: rng.int(2, 5) });
      for (const m of P.meadows || []) for (let i = 0; i < 3; i++) { const x = m[0] + rng.range(-0.6, 0.6) * m[2], z = m[1] + rng.range(-0.6, 0.6) * m[3]; if (M.has(x, z, 4) && far(fl, x, z, 14)) fl.push({ k: 'fly', P, x, z, r: 5, n: rng.int(2, 4) }); }
      H.push(...fl);
    }
    this.stats.homes = this.homes.length;
  }
  lawn(P, x, z, m) { return P.map.has(x, z, 2) && P.free(x, z, m) && !P.map.onPath(x, z, m); }
  // may a bird be there: water it can float on, or open grass
  wet(h, x, z) { return h.p.sd(x, z) < -0.35 && !h.P.over(x, z) ? h.P.map.water(x, z) : null; }
  open(h, x, z) { const d = h.p.sd(x, z); return d < -0.35 ? h.P.map.water(x, z) !== null : d < 1.0 ? !h.P.busy(x, z, 0.3) : this.lawn(h.P, x, z, 0.3); }
  way(h, x0, z0, x1, z1) { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(l / 0.8); for (let i = 1; i <= n; i++) if (!this.open(h, x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n)) return false; return true; }

  // ------------------------------------------------------------------ the day
  sky() {
    const E = this.g.env || {}, h = this.g.tod.hours, d = ((yearDay(this.g.tod.day) % 365) + 365) % 365;
    this.rain = (this.g.weather && this.g.weather.rain) || E.rain || 0; this.night = h < 5.3 || h > 19; this.day = d;
    this.warm = d > 85 && d < 315; this.hot = d > 85 && d < 300; this.spring = d > 95 && d < 175; this.h = h;
  }
  update(dt) {
    this.sounds.length = 0; if (!this.g.city.parks || !this.g.city.parks.length) return;
    const t0 = performance.now(), cam = this.g.camera.position, pl = this.g.player && this.g.player.pos; this.cam = cam; this.dt = dt; this.quack -= dt;
    if ((this.t -= dt) <= 0) { this.t = 0.7; this.look(); }
    // who comes near: the player, people, dogs
    const F = this.fear || (this.fear = []); F.length = 0; if (pl && !(this.g.interiors && this.g.interiors.current)) F.push({ x: pl.x, z: pl.z, v: this.g.player.speed || (this.g.player.vel ? Math.hypot(this.g.player.vel.x, this.g.player.vel.z) : 0), me: true });
    if (this.awake.length) { for (const p of (this.g.people && this.g.people.people) || []) if (Math.hypot(p.x - cam.x, p.z - cam.z) < 60) F.push({ x: p.x, z: p.z, v: p.v || 0 }); for (const a of (this.g.wildlife && this.g.wildlife.extra) || []) F.push({ x: a.x, z: a.z, v: 3 }); }
    for (const h of this.awake) { h.dist = Math.hypot(h.x - cam.x, h.z - cam.z); if (h.k === 'squirrel') for (const a of h.a) this.squirrel(h, a, dt); else if (h.k === 'turtle') for (const a of h.a) this.turtle(h, a, dt); else if (h.k === 'fly') for (const a of h.a) this.fly(h, a, dt); else this.flock(h, dt); }
    this.stats.awake = this.awake.length; this.stats.ms = performance.now() - t0;
  }
  look() {
    if (!this.homes) { const c = this.cam; if (!this.g.city.parks.some((P) => c.x > P.r.x0 - 150 && c.x < P.r.x1 + 150 && c.z > P.r.z0 - 150 && c.z < P.r.z1 + 150)) return; this.plan(); }
    this.sky(); const c = this.cam;
    for (const h of this.homes) {
      const d = Math.hypot(h.x - c.x, h.z - c.z), W = WAKE[h.k] || WAKE.fowl, on = c.y < 60 && (h.k === 'squirrel' ? !this.night && this.rain < 0.35 : h.k === 'fly' ? this.hot && !this.night && this.h > 7 && this.h < 18.2 && this.rain < 0.05 : h.k === 'turtle' ? true : h.k !== 'none');
      if (!h.a && d < W && on) { this.wake(h); this.awake.push(h); } else if (h.a && (d > W + 16 || !on && h.k !== 'squirrel')) h.a = null;
    }
    if (this.awake.some((h) => !h.a)) this.awake = this.awake.filter((h) => h.a);
  }
  wake(h) {
    h.a = []; h.t = rr(1, 6); h.mode = 'swim';
    if (h.k === 'squirrel') for (let i = 0; i < h.n; i++) { const t = h.trees[Math.floor(R() * h.trees.length)], a = R() * TAU, q = this.foot(h, t, a, rr(0.6, 2.4)); h.a.push({ x: q[0], y: q[1], z: q[2], yaw: R() * TAU, pitch: 0, st: 'forage', t: rr(0.5, 3), tree: t, c: COATS.squirrel[(h.x * 7 + i * 3 & 0xffff) % 3], sc: rr(1.15, 1.35), ph: 0, up: 0, w: R() * 9 }); }
    else if (h.k === 'turtle') for (let i = 0; i < h.n; i++) h.a.push({ st: this.sun() ? 'sun' : 'under', e: (i - (h.n - 1) / 2) * 0.36 + rr(-0.05, 0.05), s: rr(0.75, 1.25), yaw: h.yaw + (R() < 0.5 ? 0 : Math.PI) + rr(-0.5, 0.5), t: rr(5, 60), c: COATS.turtle[i % 2], w: R() * 9, x: h.x, z: h.z, y: h.y - 0.4, hd: 0 });
    else if (h.k === 'fly') for (let i = 0; i < h.n; i++) { const q = this.bloom(h); h.a.push({ x: q[0], y: q[1] + 0.3, z: q[2], q, st: 'fly', t: 0, yaw: R() * TAU, w: R() * 9, o: 1, c: COATS.fly[Math.floor(R() ** 1.4 * COATS.fly.length)], sc: rr(1.0, 1.5), vy: 0 }); }
    else {
      const goose = h.k === 'goose', add = (kind, sc, c, dx, dz) => { let x = h.x + dx, z = h.z + dz; if (!this.open(h, x, z)) { x = h.x; z = h.z; } h.a.push({ kind, sc, c, x, z, y: this.level(h, x, z), yaw: R() * TAU, dx, dz, v: 0, act: 'idle', t: rr(0, 6), nk: 0, np: 0, ny: 0, pt: 0, fl: 0, ph: R() * 6, w: R() * 9 }); };
      if (goose) for (let i = 0; i < h.n; i++) add('neckGoose', rr(1.35, 1.6), h.grey ? COATS.greylag : COATS.goose, rr(-2.6, 2.6), rr(-2.6, 2.6));
      else {
        const kids = this.spring ? h.kids : 0, n = kids ? 1 + (h.mallard ? 1 : 0) : h.n; for (let i = 0; i < n; i++) { const dr = h.mallard && (kids ? i === 1 : i % 2 === 0); add(dr ? 'neckDrake' : 'neckDuck', rr(0.95, 1.08), dr ? COATS.drake : h.mallard ? COATS.hen : COATS.spot, i ? rr(-1.8, 1.8) : 0, i ? rr(-1.8, 1.8) : 0); }
        for (let i = 0; i < kids; i++) { add('neckDuck', rr(0.4, 0.46), COATS.duckling, 0, 0); const a = h.a[h.a.length - 1]; a.kid = i + 1; a.x = h.a[0].x - (i + 1) * 0.2; }
      }
    }
  }
  sun() { return this.warm && !this.night && this.rain < 0.1 && this.h > 7.5 && this.h < 17.6; }
  scared(x, z, r, run = 1) { let b = null, bd = 1e9; for (const f of this.fear) { const d = Math.hypot(f.x - x, f.z - z), q = r * (f.v > 3 ? 1.7 * run : f.v < 0.3 ? 0.6 : 1); if (d < q && d < bd) { bd = d; b = f; } } return b; }

  // ------------------------------------------------------------------ squirrels
  foot(h, t, a, d) { let x = t[0], z = t[1]; for (let k = 0; k < 6; k++) { x = t[0] + Math.sin(a) * d; z = t[1] + Math.cos(a) * d; if (!h.P.map.onPath(x, z, 0.1) && h.P.map.water(x, z) === null && this.room(h, x, z)) break; a += 1.1; } return [x, h.P.map.y(x, z), z]; }
  // is the straight line over the grass free for something the size of a hand
  dash(h, a, x, z) { const M = h.P.map, l = Math.hypot(x - a.x, z - a.z), n = Math.ceil(l / 0.5), C = this.g.collision; for (let i = 1; i <= n; i++) { const X = a.x + (x - a.x) * i / n, Z = a.z + (z - a.z) * i / n; if (M.water(X, Z) !== null || !M.has(X, Z, 1.5)) return false; for (const t of h.trees) if (Math.hypot(t[0] - X, t[1] - Z) < t.tr + 0.12) return false; if (C && C.penetration) { const q = C.penetration({ x: X, z: Z }, M.y(X, Z) + 0.02, 0.2, 0.08, 0.03); if (q && (typeof q === 'number' ? q > 0.02 : q.d > 0.02)) return false; } } return true; }
  room(h, x, z) { const C = this.g.collision; return !C || C.penetration({ x, z }, h.P.map.y(x, z) + 0.02, 0.2, 0.14, 0.03) < 0.02; }
  squirrel(h, a, dt) {
    const M = h.P.map; a.w += dt; a.t -= dt; const s = a.st !== 'climb' && a.st !== 'cling' ? this.scared(a.x, a.z, 5.2) : null;
    const goTree = (t, hi) => { a.tree = t; a.st = 'run'; a.fast = true; a.hi = hi; const f = Math.atan2(a.x - t[0], a.z - t[1]); a.ang = f; const d = t.tr * 1.35 + 0.05; a.tx = t[0] + Math.sin(f) * d; a.tz = t[1] + Math.cos(f) * d; a.then = 'climb'; };
    if (s && !(a.st === 'run' && a.then === 'climb')) { let b = a.tree, bd = 1e9; for (const t of h.trees) { const d = Math.hypot(t[0] - a.x, t[1] - a.z) - 0.6 * Math.hypot(t[0] - s.x, t[1] - s.z); if (d < bd && this.dash(h, a, t[0] + (a.x - t[0]) * 0.18, t[1] + (a.z - t[1]) * 0.18)) { bd = d; b = t; } } goTree(b, rr(2.6, 3.6)); a.safe = s; }
    if (a.st === 'run') {
      const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz), v = a.fast ? 3.4 : 2.1; a.yaw = turn(a.yaw, Math.atan2(dx, dz), dt * 14); const st = Math.min(d, v * dt); a.ph += dt * (a.fast ? 4.6 : 3.6); a.x += d > 1e-4 ? dx / d * st : 0; a.z += d > 1e-4 ? dz / d * st : 0; a.y = M.y(a.x, a.z); a.run = 1; a.pitch = ease(a.pitch, 0, Math.min(1, dt * 14));
      if (d < 0.03) { a.run = 0; a.fast = false; if (a.then === 'climb') { a.st = 'climb'; a.up = 0; a.dir = 1; } else { a.st = R() < 0.6 ? 'forage' : 'sit'; a.t = a.st === 'sit' ? rr(3, 9) : rr(1, 4); } a.then = null; }
    } else if (a.st === 'climb' || a.st === 'cling') {
      const t = a.tree; if (a.st === 'climb') {
        const v = a.dir > 0 ? 1.7 : 1.2; a.up += a.dir * v * dt; a.ph += dt * 4.4; a.run = 1; if (a.dir > 0) { const c = this.cam, f = a.safe ? Math.atan2(t[0] - a.safe.x, t[1] - a.safe.z) : a.ang; void c; a.ang = turn(a.ang, f, dt * 1.6); }
        if (a.dir > 0 && a.up >= a.hi) { a.st = 'cling'; a.t = rr(3, 12); a.run = 0; } else if (a.dir < 0 && a.up <= 0) { a.run = 0; a.up = 0; a.safe = null; const q = this.foot(h, t, a.ang, t.tr * 1.35 + 0.35); a.st = 'run'; a.fast = false; a.tx = q[0]; a.tz = q[2]; a.then = null; a.pitch = 0; }
      } else if (a.t < 0) { if (this.scared(t[0], t[1], 6)) a.t = rr(2, 5); else { a.st = 'climb'; a.dir = -1; } }
      if (a.st !== 'run') { const y0 = M.y(t[0], t[1]), rad = t.tr * (a.up < 0.5 ? 1.32 - 0.5 * a.up : 1.08 - 0.05 * a.up) + 0.035; a.x = t[0] + Math.sin(a.ang) * rad; a.z = t[1] + Math.cos(a.ang) * rad; a.y = y0 + 0.08 + a.up; a.pitch = ease(a.pitch, a.dir > 0 || a.st === 'cling' ? Math.PI / 2 : -Math.PI / 2, Math.min(1, dt * 12)); a.yaw = a.ang + Math.PI; }
    } else if (a.t < 0) {
      const u = R(); if (a.st === 'forage' && u < 0.3) { a.st = 'sit'; a.t = rr(3, 9); } else if (u < 0.42 && this.dash(h, a, a.tree[0] + (a.x - a.tree[0]) * 0.2, a.tree[1] + (a.z - a.tree[1]) * 0.2)) { goTree(a.tree, rr(1.6, 3.4)); a.fast = false; a.safe = null; } else {
        const t = R() < 0.25 ? h.trees[Math.floor(R() * h.trees.length)] : a.tree; let ok = false; for (let k = 0; k < 5 && !ok; k++) { const f = t === a.tree ? Math.atan2(a.x - t[0], a.z - t[1]) + rr(-0.8, 0.8) : R() * TAU, q = this.foot(h, t, f, t.tr + rr(0.7, 3.6)); if (this.dash(h, a, q[0], q[2]) && this.room(h, q[0], q[2])) { a.st = 'run'; a.tx = q[0]; a.tz = q[2]; a.tree = t; a.fast = R() < 0.2; ok = true; } } if (!ok) { a.st = 'forage'; a.t = rr(1, 3); }
      }
    } else { a.y = M.y(a.x, a.z); a.run = 0; a.pitch = ease(a.pitch, a.st === 'sit' ? 1.0 : 0.0, Math.min(1, dt * 9)); }
  }

  // ------------------------------------------------------------------ ducks and geese
  level(h, x, z) { const w = h.p.sd(x, z) < 0.6 ? h.P.map.water(x, z) : null, g = h.P.map.y(x, z); return w !== null ? w : g; }
  flock(h, dt) {
    const L = h.a[0], goose = h.k === 'goose', sleep = this.night; h.t -= dt; let s = null; if (!sleep || h.dist < 14) for (const a of h.a) { if (a.kid) continue; s = this.scared(a.x, a.z, goose ? 3.2 : h.p.sd(a.x, a.z) < -0.4 ? 2.4 : 4.4); if (s) break; }
    // the flock's next place: another bit of the pond, or the bank for a rest
    if (s && !(h.flee > 0)) {
      let b = null, bs = -1e9; const pool = h.p.deep; for (let k = 0; k < 18; k++) { const q = pool[Math.floor(R() * pool.length)], d = Math.hypot(q[0] - L.x, q[1] - L.z), e = Math.hypot(q[0] - s.x, q[1] - s.z); if (d < 3 || d > 26) continue; const u = e - d * 0.5; if (u > bs && this.way(h, L.x, L.z, q[0], q[1])) { bs = u; b = q; } }
      if (b) { h.gx = b[0]; h.gz = b[1]; h.go = true; } h.flee = rr(3, 6); h.mode = 'swim'; h.t = rr(8, 20); if (this.quack < 0 && h.dist < 45) { this.quack = rr(1, 3); this.sounds.push({ type: goose ? 'honk' : 'quack', x: L.x, y: L.y + 0.3, z: L.z, dist: h.dist }); }
    } else if (h.flee > 0) h.flee -= dt;
    if (h.t < 0 && !h.go) {
      h.t = goose ? rr(18, 60) : rr(8, 34); const land = !sleep && (goose ? R() < 0.8 : R() < 0.22) && h.p.bank.length > 4, pool = land ? h.p.bank : h.p.deep; if (goose && !land || !sleep || R() < 0.1) for (let k = 0; k < 12; k++) { const q = pool[Math.floor(R() * pool.length)], d = Math.hypot(q[0] - L.x, q[1] - L.z); if (d < 2.5 || d > (goose ? 16 : 22) || !this.way(h, L.x, L.z, q[0], q[1])) continue; h.gx = q[0]; h.gz = q[1]; h.go = true; h.mode = land ? 'land' : 'swim'; break; }
    }
    if (h.gx === undefined) { h.gx = L.x; h.gz = L.z; }
    let ld = 0; const fast = h.flee > 0;
    for (let i = 0; i < h.a.length; i++) {
      const a = h.a[i], wet = h.p.sd(a.x, a.z) < 0.3 && h.P.map.water(a.x, a.z) !== null; a.wet = wet; a.w += dt; a.t -= dt;
      // where it wants to be: the leader at the goal, the others round it, ducklings in a line behind
      let tx = h.gx + (i ? a.dx : 0), tz = h.gz + (i ? a.dz : 0), slack = i ? 0.7 : 0.35; if (a.kid) { const m = a.kid === 1 ? h.a[0] : h.a[i - 1], b = a.kid === 1 ? 0.42 : 0.2; tx = m.x - Math.sin(m.yaw) * b; tz = m.z - Math.cos(m.yaw) * b; slack = 0.06; }
      let dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz), want = 0; if (!i) ld = d;
      const roam = !h.go && !a.kid; if (d > slack && (h.go || a.kid || d > 2.6)) want = a.kid ? Math.min(1.5, d * 2.4) : wet ? (fast ? 1.05 : 0.42) : fast ? 1.9 : 0.5;
      else if (roam && !sleep) {   // a few steps of its own while the flock stays
        if (a.t < 0) { const u = R(); a.t = rr(2, 8); a.act = wet ? (u < 0.24 ? 'dabble' : u < 0.42 ? 'preen' : u < 0.7 ? 'drift' : 'idle') : u < (goose ? 0.55 : 0.2) ? 'graze' : u < 0.7 ? 'stand' : u < 0.85 ? 'preen' : 'rest'; if (a.act === 'dabble') { a.t = rr(2, 4.5); if (goose || a.sc < 0.6) a.act = 'idle'; } if (a.act === 'rest') a.t = rr(12, 40); if (R() < 0.45) { a.mx = a.x + rr(-1.2, 1.2); a.mz = a.z + rr(-1.2, 1.2); a.mt = 3; } if (R() < 0.05 && this.quack < 0 && h.dist < 40) { this.quack = rr(6, 20); this.sounds.push({ type: goose ? 'honk' : 'quack', x: a.x, y: a.y + 0.3, z: a.z, dist: h.dist }); } }
        if (a.mt > 0) { a.mt -= dt; dx = a.mx - a.x; dz = a.mz - a.z; d = Math.hypot(dx, dz); if (d > 0.12 && a.act !== 'rest' && a.act !== 'dabble') want = wet ? 0.2 : 0.26; else a.mt = 0; }
      }
      if (sleep && !want) a.act = 'sleep'; else if (want && (h.go || a.kid)) { a.act = 'idle'; a.t = rr(0.5, 4); }
      a.v = ease(a.v, want, Math.min(1, dt * 2.4));
      if (d > 0.02 && want) a.yaw = turn(a.yaw, Math.atan2(dx, dz), dt * (a.kid ? 5 : wet ? 1.5 : 2.6) * (fast ? 1.8 : 1));
      let vx = Math.sin(a.yaw) * a.v, vz = Math.cos(a.yaw) * a.v;
      // room for each other
      for (const b of h.a) if (b !== a && !(a.kid && b.kid)) { const ex = a.x - b.x, ez = a.z - b.z, e = Math.hypot(ex, ez), m = 0.27 * (a.sc + b.sc) * (a.kid || b.kid ? 0.6 : 1); if (e < m && e > 1e-4) { const k = (m - e) * 1.6; vx += ex / e * k; vz += ez / e * k; } }
      const nx = a.x + vx * dt, nz = a.z + vz * dt; if (this.open(h, nx, nz) || !this.open(h, a.x, a.z)) { a.x = nx; a.z = nz; } else { a.v *= 0.5; if (!a.kid && i) { a.dx *= 0.6; a.dz *= 0.6; } a.mt = 0; if (!i) { h.go = false; } }
      // (stones, posts and trunks that the plan does not know: back to where there was room)
      if ((a.cn = (a.cn || 0) + 1) % 5 === 0 && this.g.collision) { const y = this.level(h, a.x, a.z), q = this.g.collision.penetration({ x: a.x, z: a.z }, y + 0.05, 0.25, 0.09 * a.sc, 0.05); if (q > 0.03) { if (a.ox !== undefined) { a.x = a.ox; a.z = a.oz; } a.yaw += 1.2; a.mt = 0; if (i) { a.dx = rr(-1.5, 1.5); a.dz = rr(-1.5, 1.5); } else h.go = false; } else { a.ox = a.x; a.oz = a.z; } }
      a.y = ease(a.y, this.level(h, a.x, a.z), Math.min(1, dt * 8)); a.ph += dt * (wet ? 1.4 + a.v * 3 : a.v * 3.4 / a.sc);
      a.fl = ease(a.fl, fast && !wet && !a.kid ? 1 : 0, Math.min(1, dt * 5));
    }
    if (h.go && ld < 0.4) h.go = false;
    h.x = L.x; h.z = L.z;
  }

  // ------------------------------------------------------------------ turtles
  turtle(h, a, dt) {
    a.t -= dt; a.w += dt; const sun = this.sun();
    if (a.st === 'sun') { a.hd = ease(a.hd, 1, dt * 2); if (this.scared(h.x, h.z, 7)) { a.wt = a.wt === undefined ? rr(0, 1.1) : a.wt - dt; if (a.wt < 0) { a.st = 'slip'; a.k = 0; a.wt = undefined; if (h.dist < 25) this.sounds.push({ type: 'plop', x: h.x, y: h.y, z: h.z, dist: h.dist }); } } else { a.wt = undefined; if (!sun || a.t < 0 && R() < 0.3) { a.st = 'slip'; a.k = 0; } else if (a.t < 0) a.t = rr(20, 60); } }
    else if (a.st === 'slip') { a.k += dt * 1.6; if (a.k >= 1) { a.st = 'under'; a.t = rr(16, 50); a.x = h.x + Math.cos(h.yaw) * 0.6; a.z = h.z - Math.sin(h.yaw) * 0.6; a.to = null; } }
    else if (a.st === 'under') { if (a.t < 0) { const D = h.p.deep; if (sun && R() < 0.5 && !this.scared(h.x, h.z, 9)) { a.st = 'climb'; a.k = 1; } else { a.st = 'swim'; a.t = rr(10, 30); for (let k = 0; k < 8; k++) { const q = D[Math.floor(R() * D.length)]; if (Math.hypot(q[0] - a.x, q[1] - a.z) < 12) { a.to = q; break; } } } } }
    else if (a.st === 'climb') { a.k -= dt * 0.35; if (a.k <= 0) { a.st = 'sun'; a.t = rr(30, 90); a.hd = 0; } }
    else { const q = a.to; if (q) { const dx = q[0] - a.x, dz = q[1] - a.z, d = Math.hypot(dx, dz); a.yaw = turn(a.yaw, Math.atan2(dx, dz), dt * 0.9); const nx = a.x + Math.sin(a.yaw) * 0.16 * dt, nz = a.z + Math.cos(a.yaw) * 0.16 * dt; if (h.p.sd(nx, nz) < -1) { a.x = nx; a.z = nz; } if (d < 0.5) a.to = null; } if (a.t < 0) { a.st = 'under'; a.t = rr(8, 25); } }
  }

  // ------------------------------------------------------------------ butterflies
  bloom(h) { const a = R() * TAU, d = Math.sqrt(R()) * h.r, x = h.x + Math.sin(a) * d, z = h.z + Math.cos(a) * d; return [x, h.P.map.y(x, z) + rr(0.28, 0.5), z]; }
  fly(h, a, dt) {
    a.w += dt; a.t -= dt; const s = this.scared(a.x, a.z, 1.3);
    if (a.st === 'sit') { a.o = ease(a.o, 0.5 + 0.45 * Math.sin(a.w * 1.7), Math.min(1, dt * 6)); if (a.t < 0 || s) { a.st = 'fly'; a.q = this.bloom(h); if (s) { a.q = this.bloom(h); a.q[1] += 0.6; } } return; }
    // a crooked way through the air, never straight there
    const dx = a.q[0] - a.x, dz = a.q[2] - a.z, d = Math.hypot(dx, dz), near = d < 0.35, f = Math.atan2(dx, dz) + Math.sin(a.w * 5.3) * (near ? 0.2 : 1.1) + Math.sin(a.w * 2.1 + 1) * 0.5; a.yaw = turn(a.yaw, f, dt * 9);
    const v = near ? 0.35 : 1.05; a.x += Math.sin(a.yaw) * v * dt; a.z += Math.cos(a.yaw) * v * dt; const g = h.P.map.y(a.x, a.z); let y = near ? a.q[1] : Math.max(a.q[1], g + 0.55 + 0.35 * Math.sin(a.w * 0.9)); y += near ? 0 : Math.sin(a.w * 11) * 0.06 + Math.sin(a.w * 3.7) * 0.12; a.y += clamp(y - a.y, -0.9 * dt, 1.1 * dt); a.o = Math.sin(a.w * 26);
    if (d < 0.07 && Math.abs(a.y - a.q[1]) < 0.05) { a.st = 'sit'; a.t = rr(2, 7); a.x = a.q[0]; a.y = a.q[1]; a.z = a.q[2]; }
  }

  // ------------------------------------------------------------------ drawing
  meshes() {
    const scene = this.g.scene; if (!scene) { this.M = null; return; }
    const G = faunaGeoms(), mat = animalMaterial(makeCityMaterial), grp = this.group = new THREE.Group(); grp.name = 'parkanimals'; grp.matrixAutoUpdate = false; this.M = {}; this.n = {};
    for (const [k, n, cast] of [['sqBody', CAP.sq, 1], ['sqHead', CAP.sq, 1], ['sqTail', CAP.sq * 3, 1], ['sqLeg', CAP.sq * 4], ['hull', CAP.fowl, 1], ['neckDrake', CAP.fowl, 1], ['neckDuck', CAP.fowl, 1], ['neckGoose', CAP.fowl, 1], ['wingL', CAP.fowl], ['wingR', CAP.fowl], ['fowlLeg', CAP.fowl * 2], ['shell', CAP.tt, 1], ['ttHead', CAP.tt], ['log', CAP.log, 1], ['flyL', CAP.fly], ['flyR', CAP.fly], ['flyBody', CAP.fly]]) {
      const m = partMesh(G[k], mat, n); m.castShadow = !!cast; m.receiveShadow = true; m.layers.enable(LAYER_REFLECT); m.visible = false; m.userData.cap = n; grp.add(m); this.M[k] = m; this.n[k] = 0;
    }
    scene.add(grp); this.frustum = new THREE.Frustum(); this.pm = new THREE.Matrix4(); this.sph = new THREE.Sphere();
    this.m4 = new THREE.Matrix4(); this.b4 = new THREE.Matrix4(); this.v = new THREE.Vector3(); this.q = new THREE.Quaternion(); this.eu = new THREE.Euler(0, 0, 0, 'YXZ'); this.sv = new THREE.Vector3();
  }
  // a part: placed in the frame b4 (the body) at p, turned (pitch down, yaw, roll), scaled
  part(k, coat, p, pitch = 0, yaw = 0, roll = 0, sx = 1, sy = sx, sz = sx) {
    const M = this.M[k], i = this.n[k]; if (i >= M.userData.cap) return; this.n[k] = i + 1;
    this.m4.compose(this.v.set(p[0], p[1], p[2]), this.q.setFromEuler(this.eu.set(pitch, yaw, roll)), this.sv.set(sx, sy, sz)).premultiply(this.b4); this.m4.toArray(M.instanceMatrix.array, i * 16);
    const A = M.geometry.attributes.aCoatA.array, B = M.geometry.attributes.aCoatB.array, j = i * 4; A[j] = coat[0]; A[j + 1] = coat[1]; A[j + 2] = coat[2]; A[j + 3] = coat[3]; B[j] = coat[4]; B[j + 1] = coat[5];
  }
  frame(x, y, z, yaw, pitch, roll, s) { this.b4.compose(this.v.set(x, y, z), this.q.setFromEuler(this.eu.set(pitch, yaw, roll)), this.sv.set(s, s, s)); }
  present(cam) {
    if (!this.M) return; for (const k in this.n) this.n[k] = 0; let drawn = 0;
    if (this.awake.length) {
      this.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.frustum.setFromProjectionMatrix(this.pm); const C = cam.position, S = this.sph;
      const see = (x, y, z, r, far) => { if ((x - C.x) ** 2 + (y - C.y) ** 2 + (z - C.z) ** 2 > far * far) return false; S.center.set(x, y, z); S.radius = r; return this.frustum.intersectsSphere(S); };
      for (const h of this.awake) {
        if (h.k === 'squirrel') { for (const a of h.a) if (see(a.x, a.y + 0.1, a.z, 0.35, SEE.squirrel)) { this.drawSquirrel(a); drawn++; } }
        else if (h.k === 'turtle') { if (!see(h.x, h.y, h.z, 1.6, SEE.turtle)) { for (const a of h.a) if (a.st === 'swim' && see(a.x, h.y, a.z, 0.3, SEE.turtle)) { this.drawTurtle(h, a); drawn++; } continue; } this.frame(h.x, h.y + 0.01, h.z, h.yaw, h.tilt, 0, h.s); this.part('log', COATS.log, [0, 0, 0]); for (const a of h.a) if (a.st !== 'under') { this.drawTurtle(h, a); drawn++; } }
        else if (h.k === 'fly') { for (const a of h.a) if (see(a.x, a.y, a.z, 0.1, SEE.fly)) { this.drawFly(a); drawn++; } }
        else for (const a of h.a) if (see(a.x, a.y + 0.15, a.z, 0.5 * a.sc, a.kid ? 60 : SEE.fowl)) { this.drawFowl(h, a); drawn++; }
      }
    }
    for (const k in this.M) { const m = this.M[k], c = this.n[k]; m.count = c; m.visible = c > 0; if (!c) continue; m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, c * 16); m.instanceMatrix.needsUpdate = true; for (const q of ['aCoatA', 'aCoatB']) { const t = m.geometry.attributes[q]; t.clearUpdateRanges(); t.addUpdateRange(0, c * 4); t.needsUpdate = true; } }
    this.stats.drawn = drawn;
  }
  drawSquirrel(a) {
    const s = a.sc, run = a.run ? 1 : 0, b = Math.sin(a.ph * TAU), climb = a.st === 'climb' || a.st === 'cling', sit = climb ? 0 : a.pitch, H = SQ.hipH;
    // (sitting up it leans back over its hind feet; running it bounds)
    const lift = run && !climb ? Math.max(0, b) * 0.03 : 0, off = climb ? 0 : H - sit * 0.012; this.frame(a.x, a.y + off * s + lift, a.z, a.yaw, -a.pitch + (run && !climb ? b * 0.24 : 0), 0, s); const c = a.c;
    this.part('sqBody', c, [0, climb ? 0.02 : 0, climb ? -0.05 : 0], 0, 0, 0, 1);
    const o = climb ? 0.02 : 0, e = climb ? -0.05 : 0, nib = a.st === 'sit' ? Math.sin(a.w * 21) * 0.05 : 0, dig = a.st === 'forage' && !run ? 0.55 + 0.12 * Math.sin(a.w * 7) : 0;
    this.part('sqHead', c, [0, SQ.neck[1] + o, SQ.neck[2] + e], (climb ? -0.35 : sit * 0.95) + dig + nib, a.st === 'sit' || a.st === 'cling' ? Math.sin(a.w * 0.8) * 0.35 : 0, 0);
    // tail: along the ground when it runs, curled up the back when it sits
    const fl = Math.sin(a.w * (a.st === 'forage' ? 5 : 2.2)) * 0.12, L = SQ.link, rel = sit > 0.3 ? [2.5 + sit * 0.2, 0.1, -0.75] : run ? [0.15, 0.12, 0.1] : climb ? [0.15, 0.1, 0.1] : [0.7, 0.75, -0.9];
    let y = SQ.tail[1] + o, z = SQ.tail[2] + e, t = 0; for (let k = 0; k < 3; k++) { t = k ? t + rel[k] + fl * 0.5 : rel[0] + fl * 0.4; const u = sit > 0.3 ? t - sit * 0.9 : t; this.part('sqTail', c, [0, y, z], u, Math.PI, 0, k === 2 ? 1.05 : 1); y += Math.sin(u) * L * -1 * -1; z -= Math.cos(u) * L; }
    const F = run ? b * 0.95 : 0; for (let i = 0; i < 4; i++) { const p = SQ.legs[i], fr = i < 2; const ang = climb ? (fr ? -0.55 : 0.5) + F * 0.4 * (i % 2 ? 1 : -1) : sit > 0.3 ? (fr ? -1.25 + nib : sit * 1.0) : fr ? -F : F; this.part('sqLeg', c, [p[0] * (climb ? 1.25 : 1), p[1] + o, p[2] + e], ang, 0, climb ? (p[0] > 0 ? 0.6 : -0.6) : 0); }
  }
  drawFowl(h, a) {
    const s = a.sc, c = a.c, wet = a.wet, goose = a.kind === 'neckGoose', dt = this.dt || 0.016, k = Math.min(1, dt * 5), rest = !wet && (a.act === 'rest' || a.act === 'sleep');
    // posture: how far the neck is down (np), turned (ny), the whole bird tipped over (pt)
    let np = 0, ny = Math.sin(a.w * 0.5) * 0.25, pt = 0; if (a.v < 0.35) { if (a.act === 'graze') np = 2.05 + Math.sin(a.w * 5) * 0.12; else if (a.act === 'preen') { np = 1.0; ny = 2.5 + Math.sin(a.w * 6) * 0.15; } else if (a.act === 'sleep' || a.act === 'rest' && goose === false) { np = 0.75; ny = 2.9; } else if (a.act === 'dabble') { pt = 1.32; np = 0.35; } }
    a.np = ease(a.np, np, k); a.ny = ease(a.ny, ny, k); a.pt = ease(a.pt, pt, Math.min(1, dt * 3.2)); a.rs = ease(a.rs || 0, rest ? 1 : 0, k); a.wt = ease(a.wt === undefined ? (wet ? 1 : 0) : a.wt, wet ? 1 : 0, Math.min(1, dt * 6));
    const step = a.ph * TAU, walk = !wet ? Math.min(1, a.v * 3) : 0, stand = FOWL.legL + 0.03, y = a.y + s * ((1 - a.wt) * stand * (1 - 0.72 * a.rs) + a.wt * (FOWL.draft + 0.004 * Math.sin(a.w * 1.9))) + (a.pt > 0.02 ? -0.03 * a.pt * s : 0);
    this.frame(a.x, y, a.z, a.yaw, a.pt + (goose && !wet ? -0.12 : -0.03) * (1 - a.pt), walk * Math.sin(step) * 0.09, s);
    this.part('hull', c, [0, 0, 0]); this.part(a.kind, c, FOWL.neck, a.np * (goose ? 0.95 : 0.8) + (walk || a.v > 0.1 ? Math.sin(step * 2) * 0.05 : 0), a.ny, 0, 1);
    if (a.fl > 0.05) { const f = Math.sin(a.w * 26) * 0.8 * a.fl; this.part('wingL', c, FOWL.wing[0], 0, 0, f, a.fl); this.part('wingR', c, FOWL.wing[1], 0, 0, -f, a.fl); }
    if (a.wt < 0.7) for (let i = 0; i < 2; i++) { const sw = Math.sin(step + i * Math.PI) * 0.55 * walk; this.part('fowlLeg', c, FOWL.hip[i], sw + (goose ? 0.12 : 0.03), 0, 0, 1, 1 - 0.7 * a.rs, 1); }
  }
  drawTurtle(h, a) {
    const s = a.s; if (a.st === 'swim') { const y = h.P.map.water(a.x, a.z); if (y === null) return; this.frame(a.x, y - 0.055 * s, a.z, a.yaw, -0.1, 0, s); this.part('shell', a.c, [0, 0, 0]); this.part('ttHead', a.c, TT.neck, -0.35, Math.sin(a.w * 0.7) * 0.2, 0); return; }
    // on the log, or on the way down its side
    const e = a.e, k = a.st === 'sun' ? 0 : a.k, cx = Math.cos(h.yaw), sx = Math.sin(h.yaw), side = k * 0.42, x = h.x + (Math.sin(h.yaw) * e + cx * side) * h.s, z = h.z + (Math.cos(h.yaw) * e - sx * side) * h.s, y = h.y + 0.01 + (0.132 - e * h.tilt * 1.0) * h.s - k * k * 0.42; this.frame(x, y, z, k > 0 ? h.yaw + Math.PI / 2 : a.yaw, k * 0.9 + (k ? 0 : 0.02), 0, s);
    this.part('shell', a.c, [0, 0, 0]); this.part('ttHead', a.c, [0, TT.neck[1], TT.neck[2] - 0.05 * (1 - (a.hd || 0))], -0.3 * (a.hd || 0), Math.sin(a.w * 0.35) * 0.5 * (a.hd || 0), 0);
  }
  drawFly(a) { const o = a.st === 'sit' ? 0.25 + a.o * 1.15 : a.o * 1.1, s = a.sc; this.frame(a.x, a.y, a.z, a.yaw, a.st === 'sit' ? -0.1 : -0.25, 0, s); this.part('flyBody', a.c, [0, 0, 0]); this.part('flyL', a.c, [0, 0.002, 0], 0, 0, o); this.part('flyR', a.c, [0, 0.002, 0], 0, 0, -o); }
}
// the one of the points farthest from those already taken, of a few tries
function spread(L, at, rng) { let b = L[0], bs = -1; for (let k = 0; k < 14; k++) { const q = L[rng.int(0, L.length - 1)]; let d = 1e9; for (const p of at) d = Math.min(d, Math.hypot(p[0] - q[0], p[1] - q[1])); if (!at.length) d = rng.next(); if (d > bs) { bs = d; b = q; } } return b; }
