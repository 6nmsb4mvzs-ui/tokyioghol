// Skateboarding physics: riding the board through the city. Momentum, pushing, carving,
// slopes, kerbs, drops, walls and stairs; ollies and flip tricks; manuals; grinds and slides
// on rails, ledges, benches and kerbs; bails, and the board rolling away loose afterwards.
// BoardCtl (board.js) animates the rider and the board from the state kept here.
import { clamp, lerp } from '../core/rng.js';

const G = 18;                    // the game's gravity
const R = 0.32, HEIGHT = 1.75;   // the rider's body capsule (as the walker's)
const BSTEP = 0.22;              // lower than this the body passes over (kerbs are handled here)
const POP = 5.0;                 // ollie take-off speed (about 0.7 m of pop at speed)
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const COS_LOCK = Math.cos(0.62); // grinds lock within about 35 degrees of the line

export const TRICKS = {
  kickflip: { key: 'KeyQ', dur: 0.42, roll: -1, yaw: 0, pts: 100, label: 'Kickflip' },
  heelflip: { key: 'KeyX', dur: 0.42, roll: 1, yaw: 0, pts: 100, label: 'Heelflip' },
  shuvit: { key: 'KeyF', dur: 0.36, roll: 0, yaw: 1, pts: 75, label: 'Pop shove-it' },
};
const GRINDS = {
  '50-50': { label: '50-50', pps: 60, fric: 0.9 },
  '5-0': { label: '5-0', pps: 80, fric: 1.2 },
  board: { label: 'Boardslide', pps: 90, fric: 1.9 },
};
const SURF_FRIC = { rail: 0, ledge: 0.6, curb: 0.7, bench: 0.4 };

// a smooth wobble in [-1, 1] for the balance
const wob = (t, s) => Math.sin(t * 1.7 + s) * 0.6 + Math.sin(t * 2.9 + s * 2.3) * 0.4;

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
    this.manual = null;          // { t, bal }
    this.grind = null;           // the line being ground (see lock())
    this.bal = 0;                // balance (manual / grind), bail or fall out past +-1
    this.combo = null;           // { parts: [], pts, mult }
    this.show = null;            // { text, t, bad } for the HUD
    this.best = 0;
    this.ev = [];                // sound events: { type, k }
    this.airT = 0; this.slope = 0; this.lastPush = 0;
    this.cands = [];
    this.loose = null;           // the board after a bail (world space)
    this.t = 0;
  }

  emit(type, k = 1, surf) { this.ev.push({ type, k, surf }); if (this.ev.length > 24) this.ev.shift(); }

  begin() {
    const P = this.P;
    this.on = true; this.mode = 'roll'; this.v = Math.min(P.boardSpeed || 0, 4); this.heading = P.facing;
    this.trick = null; this.manual = null; this.grind = null; this.slide = 0; this.flip = 0; this.shuv = 0; this.bal = 0;
    this.combo = null; this.lockCd = 0;
  }
  end() { this.on = false; this.mode = 'roll'; this.trick = null; this.manual = null; this.grind = null; this.slide = 0; this.flip = 0; this.shuv = 0; }

  // ------------------------------------------------------------------ the HUD line
  part(label, pts) {
    if (!this.combo) this.combo = { parts: [], pts: 0, mult: 0 };
    const C = this.combo;
    C.parts.push(label); C.pts += pts; C.mult++;
    this.show = { text: C.parts.join(' + '), pts: C.pts * C.mult, t: 0, live: true, bad: false };
  }
  finish(ok) {
    const C = this.combo;
    this.combo = null;
    if (!C) return;
    if (ok) {
      const total = C.pts * C.mult;
      if (total > this.best) this.best = total;
      this.show = { text: C.parts.join(' + '), pts: total, t: 0, live: false, bad: false };
    }
  }
  // the HUD line's clock (it runs on after a bail, when the board is not being ridden)
  tick(dt) {
    if (this.show) { this.show.t += dt; if (!this.show.live && this.show.t > 2.6) this.show = null; }
  }

  // ------------------------------------------------------------------ riding
  // dx, dz: the camera-relative input direction (unit), mv the raw move vector
  ride(dt, inp, mv, dx, dz, run) {
    const P = this.P, Bd = P.anim.board, p = P.pos;
    if (!this.on) this.begin();
    this.t += dt;
    this.lockCd = Math.max(0, (this.lockCd || 0) - dt);
    const brakeKey = inp.down('KeyS') || inp.down('ArrowDown');
    const steerIn = (mv.y > 0.01 || Math.abs(mv.x) > 0.01) && !brakeKey;
    const grounded = this.mode !== 'air';
    const ride = P.ride;
    ride.pushTarget = run ? 10.5 : 7.2;
    // --- steering: carve toward the input direction
    if (this.mode !== 'grind') {
      if (steerIn) {
        const d = wrapA(Math.atan2(dx, dz) - this.heading);
        let rate = lerp(2.8, 1.5, clamp(this.v / 10, 0, 1));
        if (this.mode === 'air') rate *= 0.45;
        else if (this.mode === 'manual') rate *= 0.6;
        else if (this.slide > 0.3) rate *= 0.4;
        this.heading = wrapA(this.heading + clamp(d, -rate * dt, rate * dt));
        ride.throttle = Math.abs(d) < 1.3 && this.mode === 'roll';
      } else ride.throttle = false;
    } else ride.throttle = false;
    // --- braking: the foot brake, or a powerslide when going fast
    ride.brake = brakeKey && this.mode === 'roll';
    const slideWant = brakeKey && this.mode === 'roll' && (this.v > 4.5 || (this.slide > 0.2 && this.v > 1.2));
    if (slideWant && this.slide === 0) { this.slideSide = mv.x < -0.1 ? -1 : 1; this.emit('slide'); }
    this.slide = slideWant ? Math.min(1, this.slide + dt * 6) : Math.max(0, this.slide - dt * 5);
    if (this.slide > 0) ride.brake = false;
    // --- tricks, manuals, ollies
    if (this.mode === 'roll' || this.mode === 'manual') {
      if (inp.pressed('Space') && this.slide < 0.5) this.ollie(POP + Math.min(0.6, this.v * 0.06));
      else if (inp.down('KeyC') && this.mode === 'roll' && this.v > 1.2 && this.slide === 0) {
        this.mode = 'manual'; this.manual = { t: 0 }; this.bal = (Math.random() - 0.5) * 0.3; this.emit('manual');
      } else if (this.mode === 'manual' && !inp.down('KeyC')) this.endManual(false);
    } else if (this.mode === 'air') {
      if (!this.trick) for (const name in TRICKS) {
        if (inp.pressed(TRICKS[name].key)) { this.trick = { name, def: TRICKS[name], t: 0, k: 0 }; this.emit('flip'); break; }
      }
    } else if (this.mode === 'grind') {
      if (inp.pressed('Space')) this.unlock(true);
    }
    // --- speed along the ground
    if (this.mode === 'roll' || this.mode === 'manual') {
      this.slope = this.slopeAt(p.x, p.z, p.y);
      let a = -9.8 * this.slope * 0.9;
      if (Bd.pushK > 0 && this.v < ride.pushTarget && this.mode === 'roll') a += 4.6;
      a -= 0.12 + 0.0016 * this.v * this.v;
      a -= 5.5 * Bd.brakeK;
      a -= 7.5 * this.slide;
      this.v = Math.max(0, this.v + a * dt);
      if (this.v < 0.05 && this.slope > 0.02) this.v = 0;
      if (this.mode === 'manual') this.manualStep(dt, mv);
    } else if (this.mode === 'air') {
      this.v = Math.max(0, this.v - 0.0016 * this.v * this.v * dt);
      this.airT += dt;
      if (this.trick) {
        const T = this.trick;
        T.t += dt; T.k = Math.min(1, T.t / T.def.dur);
        if (T.k >= 1) { this.part(T.def.label, T.def.pts); this.trick = null; }
      }
    }
    this.flip = this.trick ? this.trick.def.roll * Math.PI * 2 * easeIO(this.trick.k) : 0;
    this.shuv = this.trick ? this.trick.def.yaw * Math.PI * easeIO(this.trick.k) : 0;
    // --- move
    if (this.mode === 'grind') this.grindStep(dt, mv);
    else this.move(dt);
    if (!this.on) return;          // bailed
    P.grounded = this.mode !== 'air';
    P.vel.x = Math.sin(this.heading) * this.v; P.vel.z = Math.cos(this.heading) * this.v;
    P.facing = this.heading;
    P.boardSpeed = this.v;
    if (this.combo && this.mode === 'roll' && this.slide === 0) this.finish(true);
  }

  ollie(vy) {
    const P = this.P;
    if (this.mode === 'manual') this.endManual(true);
    P.vy = vy; this.mode = 'air'; this.airT = 0; P.grounded = false;
    this.part('Ollie', 25);
    this.emit('pop', vy / POP);
  }

  endManual(intoAir) {
    const M = this.manual;
    if (M && M.t > 0.4) this.part('Manual ' + M.t.toFixed(1) + 's', Math.round(M.t * 50));
    this.manual = null;
    this.mode = intoAir ? 'air' : 'roll';
    this.bal = 0;
  }
  manualStep(dt, mv) {
    const M = this.manual;
    M.t += dt;
    // a wobbling balance: W leans forward onto the nose, S back onto the tail
    const drift = this.bal * 0.9 + wob(this.t, 1.3) * 0.45 + (this.slope * 4);
    this.bal = clamp(this.bal + (drift - mv.y * 2.0) * dt, -1.2, 1.2);
    if (Math.abs(this.bal) > 1) {
      // the nose (or the tail) touches down: the manual ends, no fall
      this.emit(this.bal > 0 ? 'nose' : 'tail');
      this.endManual(false);
    }
    if (this.v < 0.8) this.endManual(false);
  }

  slopeAt(x, z, y) {
    const col = this.col, hx = Math.sin(this.heading) * 0.4, hz = Math.cos(this.heading) * 0.4;
    const a = col.groundAt(x + hx, z + hz, y + 0.3), b = col.groundAt(x - hx, z - hz, y + 0.3);
    if (Math.abs(a - y) > 0.5 || Math.abs(b - y) > 0.5) return 0;
    return clamp((a - b) / 0.8, -0.6, 0.6);
  }

  // the board on the ground or in the air, in steps of 10 cm or less
  move(dt) {
    const P = this.P, p = P.pos, col = this.col;
    const vx = Math.sin(this.heading) * this.v, vz = Math.cos(this.heading) * this.v;
    const n = Math.max(1, Math.ceil((this.v * dt) / 0.1));
    const h = dt / n;
    const sx = p.x, sz = p.z;
    let hit = 0;
    if (this.mode === 'air') this.gather();
    col.withBodies = true;
    try {
      for (let k = 0; k < n && this.on; k++) {
        const ox = p.x, oz = p.z, air = this.mode === 'air';
        p.x += vx * h; p.z += vz * h;
        if (air) {
          P.vy -= G * h; p.y += P.vy * h;
          if (P.vy > 0) {
            const c = col.ceilingAt(p.x, p.z, p.y + HEIGHT - 0.3);
            if (p.y + HEIGHT > c) { p.y = c - HEIGHT; P.vy = 0; }
          }
          if (P.vy < 1.5 && this.tryLock()) { this.grindStep(h * (n - k - 1), null); break; }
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
          if (stairs && this.v > 1.2) { this.bail('trip', 'stairs'); return; }
          if (dy > lim) {
            if (dy <= 0.22 && !stairs) {
              // up a kerb: pop the front wheels up it at a crawl, catch the wheels on it faster
              if (this.v < 4.5) { p.y = g; this.v *= 0.55; this.emit('bump', 0.8); }
              else { this.bail('trip', 'kerb'); return; }
            } else { p.x = ox; p.z = oz; hit += 2; }
          } else if (dy < -lim) {
            if (this.v > 1.4) {
              // off a ledge: carry on through the air
              this.mode = this.mode === 'manual' ? (this.endManual(true), 'air') : 'air';
              this.airT = 0; P.vy = Math.min(0, this.slope * this.v * 0.5); P.grounded = false;
            } else { p.y = g; this.emit('bump', 0.5); }
          } else {
            if (dy < -0.04) this.emit('bump', 0.4);
            p.y = g;
          }
          P.vy = 0;
        } else if (p.y <= g) {
          this.land(g, stairs);
        }
      }
    } finally { col.withBodies = false; }
    if (!this.on) return;
    // walls take the speed (and with it, if hard enough, the rider)
    if (hit && dt > 0) {
      const mx = p.x - sx, mz = p.z - sz, md = Math.hypot(mx, mz);
      const along = (mx * vx + mz * vz) / Math.max(this.v, 1e-4) / dt;
      const lost = this.v - Math.max(0, along);
      if (lost > 4.2 && this.mode !== 'air') { this.bail('slam', 'wall'); return; }
      if (lost > 5.5) { this.bail('slam', 'wall'); return; }
      if (lost > 0.05) {
        this.v = Math.max(0, along);
        if (lost > 1.2) this.emit('hit', clamp(lost / 4, 0.2, 1));
        // scrape along the wall: the heading turns with the way the board was pushed
        if (md > 1e-3 && this.v > 0.4) this.heading = wrapA(this.heading + clamp(wrapA(Math.atan2(mx, mz) - this.heading), -0.4, 0.4) * 0.5);
      }
    }
  }

  land(g, stairs) {
    const P = this.P, p = P.pos;
    const vy = P.vy;
    p.y = g; P.vy = 0; P.grounded = true; P.landV = vy; P.landed = true;
    if (stairs) { this.bail('slam', 'stairs'); return; }
    const T = this.trick;
    if (T) {
      if (T.k < 0.8) { this.bail('slam', 'trick'); return; }
      this.part(T.def.label, T.def.pts); this.trick = null;
    }
    if (vy < -12.5) { this.bail('slam', 'drop'); return; }
    this.emit('land', clamp(-vy / 8, 0.3, 1.4));
    this.v *= vy < -8 ? 0.82 : 0.96;
    if (this.P.input.down('KeyC') && this.v > 1.2) { this.mode = 'manual'; this.manual = { t: 0 }; this.bal = 0; }
    else this.mode = 'roll';
  }

  // ------------------------------------------------------------------ grinds
  // lines to grind near the board: thin rails, the top edges of low boxes (ledges, planters,
  // low walls), the front edges of benches, and kerbs (found in the ground itself)
  gather() {
    const P = this.P, p = P.pos, col = this.col, out = this.cands;
    out.length = 0;
    const r = 1.6;
    const list = col.query(p.x - r, p.z - r, p.x + r, p.z + r).slice();
    for (const c of list) {
      if (c.veh || c.body || c.soft || c.m === 9) continue;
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
      for (const b of ppl.benchesNear(p.x, p.z, r + 1, this._bn || (this._bn = []))) {
        const c = Math.cos(b.yaw), s = Math.sin(b.yaw);
        const fx = s * 0.2, fz = c * 0.2;
        out.push({ ax: b.x - c * 0.85 + fx, az: b.z + s * 0.85 + fz, bx: b.x + c * 0.85 + fx, bz: b.z - s * 0.85 + fz, top0: b.y, top1: b.y, surf: 'bench', th: 0 });
      }
    }
    // a kerb beside the board (the ground steps up along it)
    const k = this.kerbNear(p.x, p.z, p.y);
    if (k) out.push(k);
  }

  // The kerb edge round (x, z): sample the ground across the heading for a step of 8 to 30 cm
  // and follow it a little way ahead to find its direction.
  kerbNear(x, z, y) {
    const e1 = this.kerbEdge(x, z, this.heading, 0.75);
    if (!e1) return null;
    const hx = Math.sin(this.heading), hz = Math.cos(this.heading);
    const e2 = this.kerbEdge(e1.x + hx * 0.6, e1.z + hz * 0.6, this.heading, 0.35);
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
    if (this.trick && this.trick.k < 0.8) return false;
    if (this.trick) { this.part(this.trick.def.label, this.trick.def.pts); this.trick = null; }
    const P = this.P, p = P.pos, hx = Math.sin(this.heading), hz = Math.cos(this.heading);
    let best = null, bd = 0.45;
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
      if (p.y < top - 0.16 || p.y > top + 0.5) continue;
      // the far end must be ahead with some length left to grind
      const dir = dot > 0 ? 1 : -1;
      if ((dir > 0 ? L - u : u) < 0.5) continue;
      if (this.col.penetration({ x: c.ax + ux * u, z: c.az + uz * u }, top, HEIGHT, R, 0.55) > 0.06) continue;
      best = { c, ux, uz, L, u, dir, top }; bd = lat;
    }
    if (!best) return false;
    const inp = P.input, c = best.c;
    const kind = inp.down('KeyF') ? 'board' : inp.down('KeyC') ? '5-0' : '50-50';
    this.grind = {
      kind, def: GRINDS[kind], surf: c.surf, kerb: !!c.kerb, ax: c.ax, az: c.az, ux: best.ux, uz: best.uz, L: best.L,
      u: best.u, dir: best.dir, top0: c.top0, top1: c.top1, t: 0, nx: c.nx || 0, nz: c.nz || 0,
    };
    this.trick = null;
    this.mode = 'grind'; this.bal = (Math.random() - 0.5) * 0.25;
    this.heading = Math.atan2(best.ux * best.dir, best.uz * best.dir);
    p.x = c.ax + best.ux * best.u; p.z = c.az + best.uz * best.u; p.y = best.top;
    P.vy = 0; P.grounded = true;
    this.v = Math.max(1.6, this.v * 0.9);
    this.emit('lock', 1, c.surf);
    return true;
  }

  grindStep(dt, mv) {
    const g = this.grind, P = this.P, p = P.pos;
    if (!g || dt <= 0) return;
    g.t += dt;
    const slope = ((g.top1 - g.top0) / g.L) * g.dir;
    this.v += (-9.8 * slope * 0.9 - g.def.fric - (SURF_FRIC[g.surf] || 0) - 0.0016 * this.v * this.v) * dt;
    if (mv) {
      // the balance: falls away by itself (slowly at first), A and D lean back against it
      const grace = Math.min(1, g.t / 0.6);
      const drift = (this.bal * 0.85 + wob(this.t, 4.1) * 0.42 * (g.kind === 'board' ? 1.25 : 1)) * grace;
      this.bal = clamp(this.bal + (drift + mv.x * 2.4) * dt, -1.3, 1.3);
      if (Math.abs(this.bal) > 1) { this.bail('slam', 'balance'); return; }
    }
    if (this.v < 0.7) { this.unlock(false, true); return; }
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
    p.x = g.ax + g.ux * g.u; p.z = g.az + g.uz * g.u;
    p.y = g.top0 + (g.top1 - g.top0) * (g.u / g.L);
    // something in the way of the body ends it
    if (this.col.penetration(p, p.y, HEIGHT, R, 0.55) > 0.1) { this.bail('slam', 'blocked'); return; }
  }

  // off the line: popped (Space), off the end, or stalled (falls off to the side)
  unlock(pop, stall = false) {
    const g = this.grind, P = this.P, p = P.pos;
    if (!g) return;
    this.part(g.def.label + (g.surf === 'rail' ? '' : g.surf === 'bench' ? ' on the bench' : g.surf === 'curb' ? ' on the kerb' : ' on the ledge') + ' ' + g.t.toFixed(1) + 's', Math.round(g.t * g.def.pps) + 20);
    this.grind = null; this.mode = 'air'; this.airT = 0; P.grounded = false; this.bal = 0; this.lockCd = pop ? 0.18 : 0.4;
    if (pop) { P.vy = 4.2; this.emit('pop', 0.8); }
    else P.vy = 0.5;
    if (stall) {
      // drop off the side that is lower (or away from the ledge)
      const sx = g.nx || g.uz, sz = g.nz || -g.ux;
      p.x += sx * 0.35; p.z += sz * 0.35;
      this.v = Math.max(this.v, 0.8);
    }
    this.emit('unlock', 1, g.surf);
  }

  // ------------------------------------------------------------------ bails
  bail(kind, why = '') {
    const P = this.P;
    this.why = kind + (why ? ':' + why : '');
    const T = this.trick;
    // the board goes on without the rider
    const hx = Math.sin(this.heading), hz = Math.cos(this.heading);
    const v = this.v;
    this.loose = {
      x: P.pos.x + hx * 0.3, y: P.pos.y + (this.mode === 'air' || this.mode === 'grind' ? 0.15 : 0), z: P.pos.z + hz * 0.3,
      vx: hx * v * (kind === 'trip' ? 0.6 : 0.8) + (Math.random() - 0.5) * 0.6, vz: hz * v * (kind === 'trip' ? 0.6 : 0.8) + (Math.random() - 0.5) * 0.6,
      vy: kind === 'slam' ? 2.2 + Math.random() : 0.8,
      yaw: this.heading + (T ? this.shuv : 0), yawV: (Math.random() - 0.5) * 6,
      roll: T ? this.flip : 0, rollV: kind === 'slam' ? (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 6) : 0,
      pitch: 0, pitchV: kind === 'slam' ? (Math.random() - 0.5) * 8 : 0,
      air: true, rest: 0, flipped: false, t: 0,
    };
    this.emit('bail', kind === 'slam' ? 1 : 0.6);
    this.finish(false);
    this.show = { text: 'Bail', pts: 0, t: 0, live: false, bad: true };
    this.end();
    P.anim.board.bailOut();
    P.bailed(kind, v, this.heading);
  }

  // the board loose after a bail: rolls on, bounces off walls, settles wheels down or up
  updateLoose(dt) {
    const L = this.loose;
    if (!L) return;
    const col = this.col;
    L.t += dt;
    const n = Math.max(1, Math.ceil((Math.hypot(L.vx, L.vz) * dt) / 0.1));
    const h = dt / n;
    for (let k = 0; k < n; k++) {
      const ox = L.x, oz = L.z;
      L.x += L.vx * h; L.z += L.vz * h;
      const q = { x: L.x, z: L.z };
      col.pushOut(q, L.y, 0.12, 0.14, 0.06);
      if (Math.hypot(q.x - L.x, q.z - L.z) > 0.002) {
        // off the wall: reflect the velocity along the push direction, losing most of it
        let nx = q.x - L.x, nz = q.z - L.z;
        const nl = Math.hypot(nx, nz); nx /= nl; nz /= nl;
        const vn = L.vx * nx + L.vz * nz;
        if (vn < 0) {
          L.vx -= 1.5 * vn * nx; L.vz -= 1.5 * vn * nz; L.vx *= 0.6; L.vz *= 0.6;
          if (-vn > 1) this.emit('clack', clamp(-vn / 4, 0.2, 1));
          L.yawV += (Math.random() - 0.5) * 4;
        }
        L.x = q.x; L.z = q.z;
      }
      const g = col.groundAt(L.x, L.z, L.y + 0.25);
      if (g > L.y + 0.25) { L.x = ox; L.z = oz; L.vx *= -0.4; L.vz *= -0.4; continue; }
      if (L.air || g < L.y - 0.03) {
        L.air = true;
        L.vy -= G * h; L.y += L.vy * h;
        if (L.y <= g) {
          L.y = g;
          if (L.vy < -2.5 && L.t < 1.5) {
            L.vy = -L.vy * 0.3; this.emit('clack', clamp(-L.vy / 3, 0.3, 1));
            L.rollV *= 0.5; L.pitchV *= 0.4;
          } else {
            L.vy = 0; L.air = false;
            // settle onto the wheels or onto the grip tape, whichever is nearer
            const r = wrapA(L.roll);
            L.flipped = Math.abs(r) > Math.PI / 2;
            L.roll = L.flipped ? Math.PI : 0; L.rollV = 0; L.pitch = 0; L.pitchV = 0;
            this.emit('clack', 0.6);
          }
        }
      } else L.y = g;
      if (!L.air) {
        // rolling on its wheels, or sliding on its deck
        const sp = Math.hypot(L.vx, L.vz);
        const f = L.flipped ? 4.5 : 0.55;
        const ns = Math.max(0, sp - f * h);
        if (sp > 1e-4) { L.vx *= ns / sp; L.vz *= ns / sp; }
        // the trucks turn it a little as it rolls on
        if (!L.flipped && sp > 0.3) {
          L.yaw = Math.atan2(L.vx, L.vz) + (Math.abs(wrapA(L.yaw - Math.atan2(L.vx, L.vz))) > Math.PI / 2 ? Math.PI : 0);
        }
        L.yawV *= Math.exp(-6 * h);
      }
    }
    L.yaw += L.yawV * dt;
    L.roll += L.rollV * dt; L.pitch += L.pitchV * dt;
    if (!L.air) { L.rollV = 0; L.pitchV = 0; }
    L.speed = Math.hypot(L.vx, L.vz);
    if (col.waterLevel(L.x, L.z) !== null && L.y < col.waterLevel(L.x, L.z) - 0.05) {
      // into the water: it is gone (back on the bag next time, as if fished out)
      this.loose = null;
    }
  }
}

function easeIO(t) { return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); }
