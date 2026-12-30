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
// How they look and move is in creatures.js.
import * as THREE from 'three';
import { RNG, hashInt, clamp } from '../../core/rng.js';
import { Creatures, FOWL_COATS, SQUIRREL_COATS, TURTLE_COATS, FLIES, LOG } from './creatures.js';
import { yearDay } from '../climate.js';

const TAU = Math.PI * 2, R = Math.random, rr = (a, b) => a + (b - a) * R();
const wrap = (a) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
const turn = (a, b, k) => a + clamp(wrap(b - a), -k, k);
const ease = (v, t, k) => v + (t - v) * k;
const WAKE = { squirrel: 62, fowl: 120, turtle: 70, fly: 42 }, SEE = { squirrel: 55, fowl: 115, turtle: 60, fly: 34 };
const seed = () => 1 + Math.floor(R() * 99991);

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
      const fl = []; for (const it of P.items) if ((it.k === 'garden' || it.k === 'bed') && far(fl, it.x, it.z, 9)) fl.push({ k: 'fly', P, x: it.x, z: it.z, yaw: it.yaw || 0, bed: it.k === 'bed' ? [it.w || 4, it.d || 2] : null, r: Math.min(6, (it.hw || it.R || 2.5)), n: rng.int(2, 5) });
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
    if (h.k === 'squirrel') for (let i = 0; i < h.n; i++) { const t = h.trees[Math.floor(R() * h.trees.length)], a = R() * TAU, q = this.foot(h, t, a, rr(0.6, 2.4)); h.a.push({ x: q[0], y: q[1], z: q[2], yaw: R() * TAU, pitch: 0, st: 'forage', t: rr(0.5, 3), tree: t, seed: seed(), c: SQUIRREL_COATS[(h.x * 7 + i * 3 & 0xffff) % 3], sc: rr(1.15, 1.35), ph: 0, up: 0, w: R() * 9 }); }
    else if (h.k === 'turtle') for (let i = 0; i < h.n; i++) h.a.push({ st: this.sun() ? 'sun' : 'under', e: (i - (h.n - 1) / 2) * 0.36 + rr(-0.05, 0.05), s: rr(0.75, 1.25), yaw: h.yaw + (R() < 0.5 ? 0 : Math.PI) + rr(-0.5, 0.5), t: rr(5, 60), seed: seed(), c: TURTLE_COATS[i % 2], w: R() * 9, x: h.x, z: h.z, y: h.y - 0.4, hd: 0 });
    else if (h.k === 'fly') for (let i = 0; i < h.n; i++) { const q = this.bloom(h); h.a.push({ x: q[0], y: q[1] + 0.3, z: q[2], q, st: 'fly', t: 0, yaw: R() * TAU, w: R() * 9, o: 1, seed: seed(), c: FLIES[Math.floor(R() ** 1.3 * FLIES.length)], sc: rr(0.9, 1.12), vy: 0 }); }
    else {
      const goose = h.k === 'goose', ground = (x, z, y) => { const g = h.P.map.y(x, z); return Math.abs(g - y) < 0.3 ? g : y; }, add = (sc, c, dx, dz) => { let x = h.x + dx, z = h.z + dz; if (!this.open(h, x, z)) { x = h.x; z = h.z; } h.a.push({ seed: seed(), ground, sc, c, x, z, y: this.level(h, x, z), yaw: R() * TAU, dx, dz, v: 0, act: 'idle', t: rr(0, 6), nk: 0, np: 0, ny: 0, pt: 0, fl: 0, ph: R() * 6, w: R() * 9 }); };
      if (goose) for (let i = 0; i < h.n; i++) add(rr(1.35, 1.6), h.grey ? FOWL_COATS.greylag : FOWL_COATS.goose, rr(-2.6, 2.6), rr(-2.6, 2.6));
      else {
        const kids = this.spring ? h.kids : 0, n = kids ? 1 + (h.mallard ? 1 : 0) : h.n; for (let i = 0; i < n; i++) { const dr = h.mallard && (kids ? i === 1 : i % 2 === 0); add(rr(0.95, 1.08), dr ? FOWL_COATS.drake : h.mallard ? FOWL_COATS.hen : FOWL_COATS.spot, i ? rr(-1.8, 1.8) : 0, i ? rr(-1.8, 1.8) : 0); }
        for (let i = 0; i < kids; i++) { add(rr(0.4, 0.46), FOWL_COATS.duckling, 0, 0); const a = h.a[h.a.length - 1]; a.kid = i + 1; a.x = h.a[0].x - (i + 1) * 0.2; }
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
      if (b) { h.gx = b[0]; h.gz = b[1]; h.go = true; } h.flee = rr(3, 6); h.mode = 'swim'; h.t = rr(8, 20); if (this.quack < 0 && h.dist < 45) { this.quack = rr(1, 3); L.call = 0.9; this.sounds.push({ type: goose ? 'honk' : 'quack', x: L.x, y: L.y + 0.3, z: L.z, dist: h.dist }); }
    } else if (h.flee > 0) h.flee -= dt;
    if (h.t < 0 && !h.go) {
      h.t = goose ? rr(18, 60) : rr(8, 34); const land = !sleep && (goose ? R() < 0.8 : R() < 0.22) && h.p.bank.length > 4, pool = land ? h.p.bank : h.p.deep; if (goose && !land || !sleep || R() < 0.1) for (let k = 0; k < 12; k++) { const q = pool[Math.floor(R() * pool.length)], d = Math.hypot(q[0] - L.x, q[1] - L.z); if (d < 2.5 || d > (goose ? 16 : 22) || !this.way(h, L.x, L.z, q[0], q[1])) continue; h.gx = q[0]; h.gz = q[1]; h.go = true; h.mode = land ? 'land' : 'swim'; break; }
    }
    if (h.gx === undefined) { h.gx = L.x; h.gz = L.z; }
    let ld = 0; const fast = h.flee > 0;
    for (let i = 0; i < h.a.length; i++) {
      const a = h.a[i], wet = h.p.sd(a.x, a.z) < 0.3 && h.P.map.water(a.x, a.z) !== null; a.wet = wet; a.w += dt; a.t -= dt; if (a.call > 0) a.call -= dt;
      // where it wants to be: the leader at the goal, the others round it, ducklings in a line behind
      let tx = h.gx + (i ? a.dx : 0), tz = h.gz + (i ? a.dz : 0), slack = i ? 0.7 : 0.35; if (a.kid) { const m = a.kid === 1 ? h.a[0] : h.a[i - 1], b = a.kid === 1 ? 0.42 : 0.2; tx = m.x - Math.sin(m.yaw) * b; tz = m.z - Math.cos(m.yaw) * b; slack = 0.06; }
      let dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz), want = 0; if (!i) ld = d;
      const roam = !h.go && !a.kid; if (d > slack && (h.go || a.kid || d > 2.6)) want = a.kid ? Math.min(1.5, d * 2.4) : wet ? (fast ? 1.05 : 0.42) : fast ? 1.9 : 0.5;
      else if (roam && !sleep) {   // a few steps of its own while the flock stays
        if (a.t < 0) { const u = R(); a.t = rr(2, 8); a.act = wet ? (u < 0.24 ? 'dabble' : u < 0.42 ? 'preen' : u < 0.7 ? 'drift' : 'idle') : u < (goose ? 0.55 : 0.2) ? 'graze' : u < 0.7 ? 'stand' : u < 0.85 ? 'preen' : 'rest'; if (a.act === 'dabble') { a.t = rr(2, 4.5); if (goose || a.sc < 0.6) a.act = 'idle'; } if (a.act === 'rest') a.t = rr(12, 40); if (R() < 0.45) { a.mx = a.x + rr(-1.2, 1.2); a.mz = a.z + rr(-1.2, 1.2); a.mt = 3; } if (R() < 0.05 && this.quack < 0 && h.dist < 40) { this.quack = rr(6, 20); a.call = 0.9; this.sounds.push({ type: goose ? 'honk' : 'quack', x: a.x, y: a.y + 0.3, z: a.z, dist: h.dist }); } }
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
  bloom(h) {
    const M = h.P.map, on = h.bed; if (on && R() < 0.8) { const c = Math.cos(h.yaw), s = Math.sin(h.yaw), u = rr(-1, 1) * (on[0] / 2 - 0.35), v = rr(-1, 1) * (on[1] / 2 - 0.35), x = h.x + u * c + v * s, z = h.z - u * s + v * c; return [x, M.y(x, z) + 0.14 + rr(0.24, 0.3), z]; }
    const a = R() * TAU, d = Math.sqrt(R()) * h.r + (on ? 1.5 : 0), x = h.x + Math.sin(a) * d, z = h.z + Math.cos(a) * d; return [x, M.y(x, z) + (h.high || 0.035), z];
  }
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
    const scene = this.g.scene; this.M = scene ? new Creatures(scene) : null; this.group = this.M && this.M.group;
    this.frustum = new THREE.Frustum(); this.pm = new THREE.Matrix4(); this.sph = new THREE.Sphere(); this.tq = {};
  }
  present(cam) {
    const M = this.M; if (!M) return; let drawn = 0; M.begin(cam, this.dt || 0); this.dt = 0;
    if (this.awake.length) {
      this.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.frustum.setFromProjectionMatrix(this.pm); const C = cam.position, S = this.sph;
      const see = (x, y, z, r, far) => { if ((x - C.x) ** 2 + (y - C.y) ** 2 + (z - C.z) ** 2 > far * far) return false; S.center.set(x, y, z); S.radius = r; return this.frustum.intersectsSphere(S); };
      for (const h of this.awake) {
        if (!h.a) continue;
        if (h.k === 'squirrel') { for (const a of h.a) if (see(a.x, a.y + 0.1, a.z, 0.4, SEE.squirrel)) { M.squirrel(a); drawn++; } }
        else if (h.k === 'turtle') { const log = see(h.x, h.y, h.z, 1.6, SEE.turtle); if (log) M.log(h); for (const a of h.a) if (a.st !== 'under' && (a.st === 'swim' ? see(a.x, h.y, a.z, 0.3, SEE.turtle) : log)) { this.drawTurtle(h, a); drawn++; } }
        else if (h.k === 'fly') { for (const a of h.a) if (see(a.x, a.y, a.z, 0.1, SEE.fly)) { M.fly(a); drawn++; } }
        else for (const a of h.a) if (see(a.x, a.y + 0.15, a.z, 0.6 * a.sc, a.kid ? 60 : SEE.fowl)) { M.bird(a, a.c); drawn++; }
      }
    }
    M.end(); this.stats.drawn = drawn;
  }
  drawTurtle(h, a) {
    const s = a.s, q = this.tq; q.crawl = q.bask = q.swim = false; q.drape = 0; q.pitch = 0; q.up = 0.2; q.yaw = undefined;
    if (a.st === 'swim') { const y = h.P.map.water(a.x, a.z); if (y === null) return; q.hd = 1; q.up = 0.45; q.swim = true; q.pitch = 0.1; this.M.turtle(a, q, a.x, y - 0.062 * s + 0.004 * Math.sin(a.w * 1.3), a.z); return; }
    // on the log with its legs hanging down the sides, or on the way in and out: it turns to the water first
    const k = a.st === 'sun' ? 0 : a.k, e = a.e, side = k * 0.42, cx = Math.cos(h.yaw), sx = Math.sin(h.yaw), x = h.x + (sx * e + cx * side) * h.s, z = h.z + (cx * e - sx * side) * h.s, y = h.y + 0.01 + (LOG.y(0, e) - e * h.tilt) * h.s - 0.009 * s - k * k * 0.42, out = h.yaw + Math.PI / 2 + (a.st === 'climb' ? Math.PI : 0), u = Math.min(1, k * 3.5), t = u * u * (3 - 2 * u);
    q.yaw = a.yaw + wrap(out - a.yaw) * t; q.pitch = (a.st === 'climb' ? 0.7 : -0.9) * k; q.hd = a.st === 'sun' ? a.hd || 0 : 1; q.up = 0.75; q.bask = a.st === 'sun'; q.crawl = !q.bask; q.drape = 0.42 * Math.abs(Math.cos(a.yaw - h.yaw)); this.M.turtle(a, q, x, y, z);
  }
}
// the one of the points farthest from those already taken, of a few tries
function spread(L, at, rng) { let b = L[0], bs = -1; for (let k = 0; k < 14; k++) { const q = L[rng.int(0, L.length - 1)]; let d = 1e9; for (const p of at) d = Math.min(d, Math.hypot(p[0] - q[0], p[1] - q[1])); if (!at.length) d = rng.next(); if (d > bs) { bs = d; b = q; } } return b; }
