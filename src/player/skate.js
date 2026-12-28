// Skateboarding physics: riding the board through the city. Momentum, pushing, carving,
// slopes, kerbs, drops, walls and stairs; flips, manuals, and grinds and slides on rails,
// ledges, benches and kerbs. No score and no falling off: walls and kerbs take the speed, the
// rider stays on. BoardCtl (board.js) animates the rider and the board from the state kept here.
//
// Two keys: push (W) and trick (Space). The trick is whatever the place offers (doTrick): a line
// within reach is slid or ground, the rider steering onto it in the air; a drop gets a big flip,
// a step up an ollie, open ground a flip or a manual, never the same one twice in a row.
import { clamp, lerp } from '../core/rng.js';
import { G, fallen, upFor } from './weight.js';

const R = 0.32, HEIGHT = 1.7;    // the rider's body capsule (the walker's, plus the board)
const BSTEP = 0.22;              // lower than this the body passes over (kerbs are handled here)
const POP = upFor(0.46);         // ollie take-off speed (the wheels nearly half a metre up)
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const COS_LOCK = Math.cos(0.62); // grinds lock within about 35 degrees of the line

export const TRICKS = {
  kickflip: { dur: 0.42, roll: -1, yaw: 0 }, heelflip: { dur: 0.42, roll: 1, yaw: 0 },
  shuvit: { dur: 0.38, roll: 0, yaw: 1 }, shuvit360: { dur: 0.48, roll: 0, yaw: 2, up: 0.18 },
  varial: { dur: 0.44, roll: -1, yaw: 1 }, inward: { dur: 0.44, roll: 1, yaw: 1 }, hardflip: { dur: 0.45, roll: -1, yaw: -1 },
  treflip: { dur: 0.5, roll: -1, yaw: 2, up: 0.22 }, double: { dur: 0.52, roll: -2, yaw: 0, up: 0.26 },
};
// what is picked where: [trick, how often]
const POOL = {
  open: [['kickflip', 5], ['heelflip', 2.5], ['shuvit', 2], ['varial', 2], ['treflip', 2], ['hardflip', 1], ['inward', 1], ['manual', 1.6]],
  still: [['kickflip', 3], ['shuvit', 3], ['heelflip', 2], ['varial', 1]],
  gap: [['kickflip', 4], ['treflip', 3], ['heelflip', 2], ['double', 1.5], ['shuvit360', 1.5], ['hardflip', 1]],
  bank: [['kickflip', 3], ['shuvit360', 2], ['treflip', 2], ['varial', 2]], up: [['ollie', 3], ['shuvit', 1]],
  out: [['ollie', 3], ['shuvit', 2], ['kickflip', 1]],
  curb: [['board', 5], ['50-50', 2.5], ['5-0', 2]], ledge: [['50-50', 3], ['board', 3], ['5-0', 2.5]], rail: [['board', 4], ['50-50', 3], ['5-0', 2]], bench: [['50-50', 3], ['board', 3]],
};
// friction of each grind (a boardslide drags on the deck)
const GRINDS = { '50-50': { fric: 0.7 }, '5-0': { fric: 0.9 }, board: { fric: 1.2 } };
const SURF_FRIC = { rail: 0, ledge: 0.3, curb: 0.3, bench: 0.3 };

export class Skate {
  constructor(player) {
    this.P = player; this.col = player.col;
    this.on = false;
    this.v = 0; this.heading = 0;
    this.mode = 'roll';          // roll | air | manual | grind
    this.slide = 0;              // powerslide 0..1 (the board turned across the way it travels)
    this.slideSide = 1;
    this.trick = null;           // { def, name, t, k } a flip in the air
    this.flip = 0; this.shuv = 0;
    this.manual = null;          // { t }
    this.grind = null;           // the line being ground (see tryLock())
    this.ev = [];                // sound events: { type, k }
    this.airT = 0; this.slope = 0; this.om = 0; this.tiltP = 0; this.tiltR = 0;   // (turning rad/s; the board's pitch and roll on the ground)
    this.cands = [];
    this.t = 0; this.lockCd = 0;
    this.aim = null;             // the line a trick was started for: { c, kind, x, z }
    this.last = {}; this.hold = 0;
  }

  emit(type, k = 1, surf) { this.ev.push({ type, k, surf }); if (this.ev.length > 24) this.ev.shift(); }

  begin() {
    const P = this.P;
    this.on = true; this.mode = 'roll'; this.v = Math.min(P.boardSpeed || 0, 4); this.heading = P.facing;
    this.om = 0; this.tiltP = this.tiltR = 0; this.trick = null; this.manual = null; this.grind = null; this.slide = 0; this.flip = 0; this.shuv = 0;
    this.lockCd = 0; this.aim = null; this.hold = 0;
  }
  end() { this.aim = null; this.on = false; this.mode = 'roll'; this.trick = null; this.manual = null; this.grind = null; this.slide = 0; this.flip = 0; this.shuv = 0; }

  // ------------------------------------------------------------------ riding
  // dx, dz: the camera-relative input direction (unit), mv the raw move vector
  ride(dt, inp, mv, dx, dz, run) {
    const P = this.P, Bd = P.anim.board, p = P.pos;
    if (!this.on) this.begin();
    this.t += dt;
    this.lockCd = Math.max(0, this.lockCd - dt);
    const brakeKey = inp.down('KeyS') || inp.down('ArrowDown');
    const steerIn = (mv.y > 0.01 || Math.abs(mv.x) > 0.01) && !brakeKey;
    const grounded = this.mode !== 'air';
    const ride = P.ride;
    // pushed on for longer it gets faster
    ride.pushTarget = 7.2 + 2.6 * clamp((this.hold - 2.5) / 4, 0, 1); void run;
    // --- steering: carve toward the input direction
    this.hold = steerIn ? this.hold + dt : 0;
    if (this.aim && this.mode === 'air') {
      // onto the line: the shoulders turn the board to it in the air
      const A = this.aim, d = wrapA(Math.atan2(A.x - p.x, A.z - p.z) - this.heading); if (Math.abs(d) < 1.2) this.heading = wrapA(this.heading + clamp(d, -6 * dt, 6 * dt));
      ride.throttle = false;
    } else if (this.mode !== 'grind') {
      if (steerIn) {
        const d = wrapA(Math.atan2(dx, dz) - this.heading);
        let rate = lerp(2.8, 1.5, clamp(this.v / 10, 0, 1));
        if (this.mode === 'air') rate *= 0.45;
        else if (this.mode === 'manual') rate *= 0.6;
        else if (this.slide > 0.3) rate *= 0.4;
        // no tighter than the wheels hold, and the weight has to go over first
        if (this.mode !== 'air') rate = Math.min(rate, 8.5 / Math.max(this.v, 1));
        this.om += (clamp(d * 5, -rate, rate) - this.om) * (1 - Math.exp(-9 * dt)); this.heading = wrapA(this.heading + this.om * dt);
        ride.throttle = Math.abs(d) < 1.3 && this.mode === 'roll';
      } else { ride.throttle = false; this.om *= Math.exp(-9 * dt); this.heading = wrapA(this.heading + this.om * dt); }
    } else { ride.throttle = false; this.om = 0; }
    // --- how the board lies: along and across the ground, down a rail, or the way it flies
    {
      const g = this.grind, md = this.mode, flat = md === 'roll' || md === 'manual'; let a = 0, b = 0;
      if (flat) { a = this.lieAt(Math.sin(this.heading), Math.cos(this.heading), 0.195, p); b = this.lieAt(Math.cos(this.heading), -Math.sin(this.heading), 0.09, p); } else if (md === 'grind' && g) a = ((g.top1 - g.top0) / g.L) * g.dir; else a = clamp((P.vy / Math.max(this.v, 2.5)) * 0.55, -0.4, 0.4);
      const e = 1 - Math.exp(-(flat ? 20 : 9) * dt); this.tiltP += (Math.atan(a) - this.tiltP) * e; this.tiltR += (Math.atan(b) - this.tiltR) * e;
    }
    // --- braking: the foot brake, or a powerslide when going fast
    ride.brake = brakeKey && this.mode === 'roll';
    const slideWant = brakeKey && this.mode === 'roll' && (this.v > 4.5 || (this.slide > 0.2 && this.v > 1.2));
    if (slideWant && this.slide === 0) { this.slideSide = mv.x < -0.1 ? -1 : 1; this.emit('slide'); }
    this.slide = slideWant ? Math.min(1, this.slide + dt * 6) : Math.max(0, this.slide - dt * 5);
    if (this.slide > 0) ride.brake = false;
    // --- tricks, manuals, ollies
    if (this.mode === 'roll' || this.mode === 'manual') {
      if (inp.pressed('Space') && this.slide < 0.5) this.doTrick();
    } else if (this.mode === 'air') {
      // rolled off something high enough: a flip on the way down
      if (inp.pressed('Space') && !this.trick && !this.aim && p.y - this.col.groundAt(p.x, p.z, p.y + 0.05) > 0.45) this.start(this.choose('still'));
    } else if (this.mode === 'grind') {
      if (inp.pressed('Space')) { this.unlock(true); this.start(this.choose('out')); }
    }
    // --- speed along the ground
    if (this.mode === 'roll' || this.mode === 'manual') {
      this.slope = this.slopeAt(p.x, p.z, p.y);
      let a = -9.8 * this.slope * 0.9;
      if (this.mode === 'roll') a += 6.4 * Bd.pushK;
      a -= 0.12 + 0.0016 * this.v * this.v;
      a -= 5.5 * Bd.brakeK;
      a -= 7.5 * this.slide;
      this.v = Math.max(0, this.v + a * dt);
      if (this.v < 0.05 && this.slope > 0.02) this.v = 0;
      if (this.mode === 'manual') this.manualStep(dt);
    } else if (this.mode === 'air') {
      this.v = Math.max(0, this.v - 0.0016 * this.v * this.v * dt);
      this.airT += dt;
    }
    if (this.trick) {
      // the flip turns in the air; touched down early, it finishes quickly under the feet
      const T = this.trick;
      T.t += dt * (this.mode === 'air' ? 1 : 5); T.k = Math.min(1, T.t / T.def.dur);
      if (T.k >= 1) this.trick = null;
    }
    this.flip = this.trick ? this.trick.def.roll * Math.PI * 2 * easeIO(this.trick.k) : 0;
    this.shuv = this.trick ? this.trick.def.yaw * Math.PI * easeIO(this.trick.k) : 0;
    // --- move
    if (this.mode === 'grind') this.grindStep(dt);
    else this.move(dt);
    P.grounded = this.mode !== 'air';
    P.vel.x = Math.sin(this.heading) * this.v; P.vel.z = Math.cos(this.heading) * this.v;
    P.facing = this.heading;
    P.boardSpeed = this.v;
  }

  // ------------------------------------------------------------------ the trick key
  // one of a pool, not the one that came last
  choose(pool) {
    const L = POOL[pool], last = this.last[pool]; let sum = 0; for (const [n, w] of L) if (n !== last) sum += w;
    let r = Math.random() * sum; for (const [n, w] of L) { if (n === last) continue; r -= w; if (r <= 0) { this.last[pool] = n; return n; } } return L[0][0];
  }
  start(name) { const def = TRICKS[name]; if (!def) return; this.trick = { name, def, t: 0, k: 0 }; this.emit('flip'); }
  doTrick() {
    const P = this.P, p = P.pos, v = this.v, inMan = this.mode === 'manual';
    const vy0 = v < 0.8 ? POP * 0.88 : POP + Math.min(0.4, v * 0.045);
    // something to slide along within reach
    const A = v > 1.4 ? this.findLine(vy0) : null;
    if (A) { this.ollie(A.vy); this.aim = A; return; }
    // what lies ahead: a drop, a step up, a bank
    const hx = Math.sin(this.heading), hz = Math.cos(this.heading); let drop = 0, up = 0;
    for (let d = 0.6; d <= Math.max(1.2, v * 0.5); d += 0.4) { const g = this.col.groundAt(p.x + hx * d, p.z + hz * d, p.y + 0.75) - p.y - this.slope * d; if (g < drop) drop = g; if (g > up && g < 0.7) up = g; }
    let pool = 'open'; if (v < 0.8) pool = 'still'; else if (drop < -0.32) pool = 'gap'; else if (up > 0.07 && up > this.slope * 0.5) pool = 'up'; else if (Math.abs(this.slope) > 0.16) pool = 'bank';
    let name = this.choose(pool); if (name === 'manual' && (inMan || v < 2.4)) name = 'kickflip';
    if (name === 'manual') { this.mode = 'manual'; this.manual = { t: 0, dur: 0.9 + Math.random() * 0.9 }; this.emit('manual'); return; }
    const D = TRICKS[name]; this.ollie(vy0 + (D && D.up || 0) + (pool === 'gap' ? 0.2 : 0) + (pool === 'up' ? Math.max(0, upFor(up + 0.14) - vy0) : 0)); this.start(name);
  }
  // the best line that can be landed on from here: { c, kind, vy, x, z }
  findLine(vy0) {
    const P = this.P, p = P.pos, v = this.v; this.gather(p.x + Math.sin(this.heading) * 1.6, p.z + Math.cos(this.heading) * 1.6, 2.4); let best = null, bs = 1e9;
    for (const c of this.cands) {
      let ux = c.bx - c.ax, uz = c.bz - c.az; const L = Math.hypot(ux, uz); ux /= L; uz /= L; const dot = Math.sin(this.heading) * ux + Math.cos(this.heading) * uz; if (Math.abs(dot) < 0.74) continue;
      const dir = dot > 0 ? 1 : -1, top = Math.max(c.top0, c.top1), dh = top - p.y; if (dh > 0.95 || dh < -0.5) continue;
      // popped just high enough to come down onto it, after this long
      const vy = Math.max(vy0, Math.sqrt(2 * G * Math.max(0, dh + 0.22))); if (vy > 4.9) continue; const t = (vy + Math.sqrt(Math.max(0, vy * vy - 2 * G * dh))) / G, reach = v * t;
      const rx = p.x - c.ax, rz = p.z - c.az, u = rx * ux + rz * uz, lx = c.ax + ux * u - p.x, lz = c.az + uz * u - p.z, lat = Math.hypot(lx, lz); if (lat > Math.min(1.5, reach * 0.62)) continue;
      const u1 = u + dir * Math.sqrt(reach * reach - lat * lat), left = dir > 0 ? L - u1 : u1; if (!c.kerb && (left < 0.6 || (dir > 0 ? u1 < 0.05 : u1 > L - 0.05))) continue;
      const x = c.ax + ux * u1, z = c.az + uz * u1, turn = Math.abs(wrapA(Math.atan2(x - p.x, z - p.z) - this.heading)); if (turn > 0.75) continue;
      if (this.col.penetration({ x, z }, top, HEIGHT, R, 0.55) > 0.06) continue;
      const s = lat + turn * 1.2 - (c.surf === 'rail' ? 0.4 : c.surf === 'curb' ? 0 : 0.25); if (s < bs) { bs = s; best = { c, vy, x, z, surf: c.surf }; }
    }
    if (best) best.kind = this.choose(best.surf); return best;
  }

  ollie(vy) {
    const P = this.P;
    if (this.mode === 'manual') this.endManual(true);
    P.vy = vy; this.mode = 'air'; this.airT = 0; P.grounded = false; this.aim = null;
    this.emit('pop', vy / POP);
  }

  endManual(intoAir) {
    this.manual = null;
    this.mode = intoAir ? 'air' : 'roll';
  }
  // on the back wheels for a moment, until the board slows to a walk
  manualStep(dt) {
    this.manual.t += dt;
    if (this.v < 0.8 || this.manual.t > this.manual.dur) this.endManual(false);
  }

  slopeAt(x, z, y) {
    const col = this.col, hx = Math.sin(this.heading) * 0.4, hz = Math.cos(this.heading) * 0.4;
    const a = col.groundAt(x + hx, z + hz, y + 0.3), b = col.groundAt(x - hx, z - hz, y + 0.3);
    if (Math.abs(a - y) > 0.5 || Math.abs(b - y) > 0.5) return 0;
    return clamp((a - b) / 0.8, -0.6, 0.6);
  }

  // how the ground lies under the wheels, d in front and behind (or to both sides) of the middle; a
  // side that is not under them (a wall, a kerb's edge) does not count
  lieAt(ux, uz, d, p) {
    const lim = 0.02 + d * 0.62; let a = this.col.groundAt(p.x + ux * d, p.z + uz * d, p.y + 0.16) - p.y, b = this.col.groundAt(p.x - ux * d, p.z - uz * d, p.y + 0.16) - p.y;
    if (Math.abs(a) > lim) a = Math.abs(b) > lim ? 0 : -b; if (Math.abs(b) > lim) b = -a; return (a - b) / (2 * d);
  }

  // the board on the ground or in the air, in steps of 10 cm or less
  move(dt) {
    const P = this.P, p = P.pos, col = this.col;
    const vx = Math.sin(this.heading) * this.v, vz = Math.cos(this.heading) * this.v;
    const n = Math.max(1, Math.ceil((this.v * dt) / 0.1));
    const h = dt / n;
    const sx = p.x, sz = p.z;
    let hit = 0;
    if (this.mode === 'air') { this.gather(p.x, p.z, 1.6); if (this.aim && !this.aim.c.kerb) this.cands.push(this.aim.c); else if (this.aim) this.cands.unshift(this.aim.c); }
    col.withBodies = col.banks = true;
    try {
      for (let k = 0; k < n; k++) {
        const ox = p.x, oz = p.z, air = this.mode === 'air';
        p.x += vx * h; p.z += vz * h;
        if (air && this.hop) { const H = this.hop; p.x += H.x * h; p.z += H.z * h; if ((H.t -= h) <= 0) this.hop = null; }
        if (air) {
          const v0 = P.vy; P.vy = fallen(v0, h); p.y += (v0 + P.vy) * 0.5 * h;
          if (P.vy > 0) {
            const c = col.ceilingAt(p.x, p.z, p.y + HEIGHT - 0.3);
            if (p.y + HEIGHT > c) { p.y = c - HEIGHT; P.vy = 0; }
          }
          if (P.vy < 1.0 && this.tryLock()) { this.grindStep(h * (n - k - 1)); break; }
        }
        // the body against walls and the things it can't ride over
        const wx = p.x, wz = p.z;
        // (tucked up in the air the body is narrower: it can come down beside a rail)
        col.pushOut(p, p.y, HEIGHT, air ? 0.22 : R, air ? 0.35 : BSTEP);
        if (Math.hypot(p.x - wx, p.z - wz) > 0.002) hit++;
        const g = col.groundAt(p.x, p.z, p.y + (air ? 0.05 : 0.3));
        const stairs = !!(col.gHit && col.gHit.th > 0);
        if (!air) {
          const dy = g - p.y, ds = Math.hypot(p.x - ox, p.z - oz), lim = 0.05 + 0.6 * ds;
          if (dy > lim) {
            if (dy <= 0.22 && !stairs) {
              // up a kerb: the front wheels knock up onto it, the faster the harder
              p.y = g; this.v *= this.v < 4.5 ? 0.55 : 0.4; this.emit('bump', this.v < 2.5 ? 0.8 : 1.1);
            } else { p.x = ox; p.z = oz; hit += 2; }       // a step too high, or stairs going up
          } else if (dy < -lim) {
            if (this.v > 1.4) {
              // off a ledge: carry on through the air
              this.mode = this.mode === 'manual' ? (this.endManual(true), 'air') : 'air';
              const b = p.y - col.groundAt(ox - Math.sin(this.heading) * 0.4, oz - Math.cos(this.heading) * 0.4, p.y + 0.3);
              this.airT = 0; P.vy = Math.abs(b) > 0.36 ? 0 : clamp((b / 0.4) * this.v, -3, 3.6); P.grounded = false;   // (off a bank it goes on the way the bank pointed)
            } else { p.y = g; this.emit('bump', 0.5); }
          } else {
            if (dy < -0.04 || (stairs && Math.abs(dy) > 0.02)) this.emit('bump', stairs ? 0.7 : 0.4);
            p.y = g;
          }
          P.vy = 0;
        } else if (p.y <= g) {
          this.land(g);
        }
      }
    } finally { col.withBodies = col.banks = false; }
    // walls take the speed: the board stops against them (with a knock) or scrapes along
    if (hit && dt > 0) {
      const mx = p.x - sx, mz = p.z - sz, md = Math.hypot(mx, mz);
      const along = (mx * vx + mz * vz) / Math.max(this.v, 1e-4) / dt;
      const lost = this.v - Math.max(0, along);
      if (lost > 0.05) {
        this.v = Math.max(0, along);
        if (lost > 1.2) this.emit('hit', clamp(lost / 4, 0.2, 1));
        // scrape along the wall: the heading turns with the way the board was pushed
        if (md > 1e-3 && this.v > 0.4) this.heading = wrapA(this.heading + clamp(wrapA(Math.atan2(mx, mz) - this.heading), -0.4, 0.4) * 0.5);
      }
    }
  }

  // down onto the wheels: the knees take it, a big drop takes more of the speed
  land(g) {
    const P = this.P, p = P.pos;
    const vy = P.vy;
    p.y = g; P.vy = 0; P.grounded = true; P.landV = vy; P.landed = true; this.aim = null; this.hop = null;
    this.emit('land', clamp(-vy / 5.9, 0.3, 1.4));
    this.v *= vy < -8.9 ? 0.65 : vy < -5.9 ? 0.82 : 0.96;
    this.mode = 'roll';
  }

  // ------------------------------------------------------------------ grinds
  // lines to grind near the board: thin rails, the top edges of low boxes (ledges, planters,
  // low walls), the front edges of benches, and kerbs (found in the ground itself)
  gather(px, pz, r) {
    const P = this.P, p = P.pos, col = this.col, out = this.cands;
    out.length = 0;
    const list = col.query(px - r, pz - r, px + r, pz + r).slice();
    for (const c of list) {
      if (c.veh || c.body || c.soft || c.m === 9 || c.ng) continue;
      if (c.t === 2) {
        const len = Math.hypot(c.bx - c.ax, c.bz - c.az);
        if (len < 1) continue;
        if (!c.grind && c.r > 0.1) continue;
        const top = c.gtop ?? c.y1 - Math.min(c.r, 0.05);
        const base = col.baseHeight((c.ax + c.bx) / 2, (c.az + c.bz) / 2);
        if (top - base < 0.22 || top - base > 1.25) continue;
        out.push({ ax: c.ax, az: c.az, bx: c.bx, bz: c.bz, top0: top, top1: top, surf: 'rail', side: 0, th: c.r });
      } else if (c.t === 0 || c.t === undefined) {
        if (c.x1 - c.x0 < 0.25 || c.z1 - c.z0 < 0.25) continue;
        const top = c.y1;
        const edges = [[c.x0, c.z0, c.x1, c.z0, 0, -1], [c.x0, c.z1, c.x1, c.z1, 0, 1], [c.x0, c.z0, c.x0, c.z1, -1, 0], [c.x1, c.z0, c.x1, c.z1, 1, 0]];
        for (const [ax, az, bx, bz, nx, nz] of edges) {
          const len = Math.hypot(bx - ax, bz - az);
          if (len < 0.8) continue;
          const mx = (ax + bx) / 2 + nx * 0.3, mz = (az + bz) / 2 + nz * 0.3;
          const base = col.baseHeight(mx, mz);
          if (top - base < 0.1 || top - base > 0.9) continue;
          out.push({ ax, az, bx, bz, top0: top, top1: top, surf: top - base < 0.25 ? 'curb' : 'ledge', nx, nz, th: 0 });
        }
      }
    }
    // bench seats (the people system keeps them)
    const ppl = P.people;
    if (ppl && ppl.benchesNear) {
      for (const b of ppl.benchesNear(px, pz, r + 1, this._bn || (this._bn = []))) {
        const c = Math.cos(b.yaw), s = Math.sin(b.yaw);
        const fx = s * 0.2, fz = c * 0.2;
        out.push({ ax: b.x - c * 0.85 + fx, az: b.z + s * 0.85 + fz, bx: b.x + c * 0.85 + fx, bz: b.z - s * 0.85 + fz, top0: b.y, top1: b.y, surf: 'bench', th: 0 });
      }
    }
    // a kerb beside the board (the ground steps up along it)
    const far = r > 2, k = this.kerbNear(p.x, p.z, far ? 1.3 : 0.75) || (far ? this.kerbNear(px, pz, 1.2) : null);
    if (k) out.push(k);
  }

  // The kerb edge round (x, z): sample the ground across the heading for a step of 8 to 30 cm
  // and follow it a little way ahead to find its direction.
  kerbNear(x, z, reach) {
    const e1 = this.kerbEdge(x, z, this.heading, reach);
    if (!e1) return null;
    const hx = Math.sin(this.heading), hz = Math.cos(this.heading);
    const e2 = this.kerbEdge(e1.x + hx * 0.6, e1.z + hz * 0.6, this.heading, 0.62);
    if (!e2) return null;
    let ux = e2.x - e1.x, uz = e2.z - e1.z;
    const l = Math.hypot(ux, uz) || 1;
    ux /= l; uz /= l;
    if (Math.abs(e2.top - e1.top) > 0.12) return null;
    return { ax: e1.x - ux * 1.2, az: e1.z - uz * 1.2, bx: e1.x + ux * 2.4, bz: e1.z + uz * 2.4, top0: e1.top, top1: e1.top, surf: 'curb', kerb: true, th: 0, nx: e1.nx, nz: e1.nz };
  }
  kerbEdge(x, z, heading, reach) {
    const col = this.col;
    const rx = Math.cos(heading), rz = -Math.sin(heading);
    const N = Math.max(2, Math.round(reach / 0.12));
    let prev = col.baseHeight(x - rx * reach, z - rz * reach), po = -reach;
    for (let i = 1; i <= 2 * N; i++) {
      const o = -reach + (i * reach) / N;
      const h = col.baseHeight(x + rx * o, z + rz * o);
      const d = h - prev;
      if (Math.abs(d) > 0.08 && Math.abs(d) < 0.32) {
        // binary search for the edge
        let a = po, b = o;
        for (let j = 0; j < 5; j++) {
          const m = (a + b) / 2, hm = col.baseHeight(x + rx * m, z + rz * m);
          if (Math.abs(hm - prev) < Math.abs(d) / 2) a = m; else b = m;
        }
        const m = (a + b) / 2, up = d > 0 ? 1 : -1;
        return { x: x + rx * m, z: z + rz * m, top: Math.max(h, prev), nx: -rx * up, nz: -rz * up };
      }
      prev = h; po = o;
    }
    return null;
  }

  // lock onto a line under the board: close beside it, coming down onto its top, lined up
  tryLock() {
    // just off a line: let the board come down before it can lock on again
    if (this.lockCd > 0) return false;
    if (this.trick && this.trick.k < 0.8) return false;    // still flipping: it can't catch a line
    const P = this.P, p = P.pos, hx = Math.sin(this.heading), hz = Math.cos(this.heading);
    let best = null, bd = 0.32;
    for (const c of this.cands) {
      let ux = c.bx - c.ax, uz = c.bz - c.az;
      const L = Math.hypot(ux, uz);
      ux /= L; uz /= L;
      const rx = p.x - c.ax, rz = p.z - c.az;
      const u = rx * ux + rz * uz;
      if (u < 0.1 || u > L - 0.25) continue;
      const lat = Math.abs(rx * uz - rz * ux);
      if (lat > bd) continue;
      const dot = hx * ux + hz * uz;
      if (Math.abs(dot) < COS_LOCK) continue;
      const top = c.top0 + (c.top1 - c.top0) * (u / L);
      if (p.y < top - 0.16 || p.y > top + 0.07) continue;
      // the far end must be ahead with some length left to grind
      const dir = dot > 0 ? 1 : -1;
      if ((dir > 0 ? L - u : u) < 0.5) continue;
      if (this.col.penetration({ x: c.ax + ux * u, z: c.az + uz * u }, top, HEIGHT, R, 0.55) > 0.06) continue;
      best = { c, ux, uz, L, u, dir, top }; bd = lat;
    }
    if (!best) return false;
    const c = best.c, kind = this.aim ? this.aim.kind : this.choose(c.surf);
    this.aim = null;
    this.grind = {
      // (from where the board came down to the line in a moment, not at once; a slide to either side)
      ox: p.x - (c.ax + best.ux * best.u), oz: p.z - (c.az + best.uz * best.u), side: Math.random() < 0.5 ? 1 : -1,
      kind, def: GRINDS[kind], surf: c.surf, kerb: !!c.kerb, ax: c.ax, az: c.az, ux: best.ux, uz: best.uz, L: best.L,
      u: best.u, dir: best.dir, top0: c.top0, top1: c.top1, t: 0, nx: c.nx || 0, nz: c.nz || 0,
    };
    this.trick = null;
    this.mode = 'grind';
    this.heading = Math.atan2(best.ux * best.dir, best.uz * best.dir);
    p.y = best.top;
    P.vy = 0; P.grounded = true;
    this.v = Math.max(2.4, this.v * 0.96);
    this.emit('lock', 1, c.surf);
    return true;
  }

  grindStep(dt) {
    const g = this.grind, P = this.P, p = P.pos;
    if (!g || dt <= 0) return;
    g.t += dt;
    const slope = ((g.top1 - g.top0) / g.L) * g.dir;
    this.v += (-9.8 * slope * 0.9 - g.def.fric - (SURF_FRIC[g.surf] || 0) - 0.0016 * this.v * this.v) * dt;
    if (this.v < 0.9) { this.unlock(false, true); return; }
    g.u += g.dir * this.v * dt;
    if (g.kerb && (g.dir > 0 ? g.u > g.L - 0.6 : g.u < 0.6)) {
      // follow the kerb on: find it again a little ahead
      const x = g.ax + g.ux * g.u, z = g.az + g.uz * g.u;
      const e = this.kerbEdge(x + g.ux * g.dir * 0.5, z + g.uz * g.dir * 0.5, this.heading, 0.3);
      if (e && Math.abs(e.top - g.top0) < 0.06) {
        let ux = e.x - x, uz = e.z - z;
        const l = Math.hypot(ux, uz) || 1;
        ux = (ux / l) * g.dir; uz = (uz / l) * g.dir;
        g.ax = x - ux * 1; g.az = z - uz * 1; g.ux = ux; g.uz = uz; g.L = 3; g.u = 1; g.top1 = g.top0 = e.top;
        if (g.dir < 0) { g.ux = -ux; g.uz = -uz; g.ax = x + ux * 2; g.az = z + uz * 2; g.u = 2; }
        this.heading = Math.atan2(g.ux * g.dir, g.uz * g.dir);
      }
    }
    if (g.u < 0 || g.u > g.L) { this.unlock(false); return; }
    const e = Math.exp(-dt * 16); g.ox *= e; g.oz *= e;
    p.x = g.ax + g.ux * g.u + g.ox; p.z = g.az + g.uz * g.u + g.oz;
    p.y = g.top0 + (g.top1 - g.top0) * (g.u / g.L);
    // something in the way of the body: step back and drop off the side
    if (this.col.penetration(p, p.y, HEIGHT, R, 0.55) > 0.1) {
      g.u -= g.dir * this.v * dt; p.x = g.ax + g.ux * g.u; p.z = g.az + g.uz * g.u;
      this.v *= 0.4; this.emit('hit', 0.6);
      this.unlock(false, true);
    }
  }

  // off the line: popped (Space), off the end, or stalled (falls off to the side)
  unlock(pop, stall = false) {
    const g = this.grind, P = this.P, p = P.pos;
    if (!g) return;
    this.grind = null; this.mode = 'air'; this.airT = 0; P.grounded = false; this.lockCd = pop ? 0.18 : 0.4;
    if (pop) { P.vy = upFor(0.36); this.emit('pop', 0.8); }
    else P.vy = 0.35;
    if (stall) {
      // drop off the side that is lower (or away from the ledge)
      const sx = g.nx || g.uz, sz = g.nz || -g.ux;
      this.hop = { x: sx * 1.5, z: sz * 1.5, t: 0.24 };
      this.v = Math.max(this.v, 0.8);
    }
    this.emit('unlock', 1, g.surf);
  }
}

function easeIO(t) { return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); }
