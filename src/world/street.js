// Things to do with the street furniture: sit on a bench or a low ledge, lean on a wall,
// rest on a railing, buy a drink from a vending machine, throw an empty in a bin, pick the
// skateboard back up. One thing is offered at a time (the E prompt): the nearest of what is
// in front of the player. Walking up to it, turning round and sitting down are animated; any
// movement key takes back control.
import { DRINKS } from '../player/itemprops.js';

const R = 0.32, HEIGHT = 1.75;
const ME = { player: true };            // a bench seat taken by the player (for the people)
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Street {
  constructor(game) {
    this.g = game; this.col = game.collision;
    this.focus = null;
    this.sounds = [];                   // one-shots in the world (the vending machine)
    this.notes = new Map();             // chunk id -> [{ k: 'vend' | 'bins', x, y, z, yaw, a, b }]
    this.t = 0; this.stillT = 0;
    this.vending = null;
    this._bn = [];
    const W = game.world;
    if (W) {
      const pl = W.onLoad, pu = W.onUnload;
      W.onLoad = (ch, nc) => { if (pl) pl(ch, nc); this.loadChunk(ch.id, nc); };
      W.onUnload = (id) => { if (pu) pu(id); this.notes.delete(id); };
      for (const [id, nc] of W.near) this.loadChunk(id, nc);
    }
  }

  loadChunk(id, nc) {
    const W = this.g.world;
    const notes = W && W.staticWild && W.staticWild.get(id) ? ((nc && nc.wild) || []).concat(W.staticWild.get(id)) : (nc && nc.wild) || [];
    const list = [];
    for (const r of notes) if (r.k === 'vend' || r.k === 'bins') list.push(r);
    this.notes.set(id, list);
  }
  notesNear(x, z, r, out) {
    out.length = 0;
    const g = this.g.city.chunkGrid;
    // (padded by a cell: a chunk's props can stand a few metres over its edge)
    const i0 = Math.floor((x - r - g.x0) / g.C) - 1, i1 = Math.floor((x + r - g.x0) / g.C) + 1, j0 = Math.floor((z - r - g.z0) / g.C) - 1, j1 = Math.floor((z + r - g.z0) / g.C) + 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const a = this.notes.get(j * g.nx + i);
      if (a) for (const n of a) if (Math.abs(n.x - x) < r + n.a && Math.abs(n.z - z) < r + n.a) out.push(n);
    }
    return out;
  }

  // ------------------------------------------------------------------ per frame
  update(dt) {
    const g = this.g, P = g.player, I = g.interiors;
    this.t -= dt;
    P.where = I && I.indoorK > 0.5 ? 'indoor' : g.transit && g.transit.ride ? 'transit' : 'out';
    this.stillT = P.speed < 0.15 && !P.seat ? this.stillT + dt : 0;
    // the vending machine clunks the can out a moment after the button
    const V = this.vending, q = P.anim.items.seq;
    if (V) {
      if (q && q.name === 'vend') { if (!V.done && q.t >= 1.1) { V.done = true; this.sounds.push({ type: 'vend', x: V.x, y: V.y, z: V.z }); } }
      else this.vending = null;
    }
    if (this.t > 0) return;
    this.t = 0.12;
    this.focus = this.pick();
  }

  pick() {
    const g = this.g, P = g.player, Bd = P.anim.board, Its = P.anim.items;
    if (P.seat && P.seat.kind === 'chess') return g.chess.openT > 0 ? null : { label: g.chess.end ? 'Back to the board' : 'Go on playing', act: 'board' };
    if (P.seat && P.seat.street) return { label: P.seat.lean ? (P.seat.kind === 'rail' ? 'Step back from the railing' : 'Step away from the wall') : 'Stand up', act: 'stand' };
    if (P.seat || P.car || P.where !== 'out' || Bd.active || P.auto || !P.grounded || P.inWater > 0) return null;
    if (g.traffic && g.traffic.seq) return null;
    const p = P.pos, fx = Math.sin(P.facing), fz = Math.cos(P.facing);
    let best = null, bs = Infinity;
    const offer = (o, x, z, r, bias = 0) => {
      const dx = x - p.x, dz = z - p.z, dist = Math.hypot(dx, dz);
      if (dist > r) return;
      const dot = dist > 1e-3 ? (dx * fx + dz * fz) / dist : 1;
      if (dot < -0.3 && dist > 0.8) return;
      const sc = dist - dot * 0.6 + bias;
      if (sc < bs) { bs = sc; best = o; }
    };
    // an empty to throw away
    const H = Its.held, empty = H && H.empty && !Its.busy;
    for (const n of this.notesNear(p.x, p.z, 3, this._nn || (this._nn = []))) {
      if (Math.abs(n.y - p.y - 1.2) > 1.6) continue;
      const c = Math.cos(n.yaw), s = Math.sin(n.yaw);
      if (n.k === 'bins' && empty) {
        offer({ label: 'Throw away the ' + (H.def.type === 'can' ? 'can' : 'bottle'), act: 'toss', n }, n.x, n.z, 2.4, -0.3);
      } else if (n.k === 'vend' && !H && !Its.busy) {
        // the slot in front of the player: machines 1.05 m apart along the row
        const count = Math.max(1, Math.round((n.a - 0.005) / 0.525));
        const lx = (p.x - n.x) * c - (p.z - n.z) * s, lz = (p.x - n.x) * s + (p.z - n.z) * c;
        if (lz < 0.5) continue;                    // behind or beside the row
        const k = Math.max(0, Math.min(count - 1, Math.round(lx / 1.05 + (count - 1) / 2)));
        const ox = (k - (count - 1) / 2) * 1.05;
        const fxw = n.x + ox * c + 0.4 * s, fzw = n.z - ox * s + 0.4 * c;   // the front face's middle
        offer({ label: 'Buy a drink (¥130)', act: 'vend', n, ox, fx: fxw, fz: fzw }, fxw, fzw, 1.9);
      }
    }
    // a chess table with one person at it
    if (g.chess && !H) for (const c of g.chess.near(p.x, p.z, 2.2)) offer({ label: 'Play chess', act: 'chess', c }, c.s.x, c.s.z, 1.9, -0.3);
    // benches (shared with the people, who sit on them too)
    const ppl = g.people;
    if (ppl && ppl.benchesNear) for (const b of ppl.benchesNear(p.x, p.z, 3, this._bn)) {
      if (b.quiet || Math.abs(b.gy - p.y) > 0.6) continue;
      const c = Math.cos(b.yaw), s = Math.sin(b.yaw);
      for (const i of [0, 1]) {
        if (b.seats[i]) continue;
        const o = i ? 0.42 : -0.42;
        const sx = b.x + o * c + 0.03 * s, sz = b.z - o * s + 0.03 * c;
        offer({ label: 'Sit on the bench', act: 'bench', b, i, sx, sz }, sx + s * 0.4, sz + c * 0.4, 1.9);
      }
    }
    // ledges, walls and railings from the colliders round the player
    const col = this.col;
    const list = col.query(p.x - 1.4, p.z - 1.4, p.x + 1.4, p.z + 1.4).slice();
    for (const cc of list) {
      if (cc.veh || cc.body || cc.m === 9) continue;
      if (cc.t === 2) {
        // a railing: a thin bar at about chest-to-waist height
        if (cc.r > 0.12 && !cc.grind) continue;
        const top = (cc.gtop ?? cc.y1) - p.y;
        if (top < 0.78 || top > 1.25) continue;
        const ux = cc.bx - cc.ax, uz = cc.bz - cc.az, l2 = ux * ux + uz * uz;
        if (l2 < 0.36) continue;
        const u = Math.max(0.25 / Math.sqrt(l2), Math.min(1 - 0.25 / Math.sqrt(l2), ((p.x - cc.ax) * ux + (p.z - cc.az) * uz) / l2));
        const qx = cc.ax + ux * u, qz = cc.az + uz * u;
        let nx = p.x - qx, nz = p.z - qz;
        const d = Math.hypot(nx, nz);
        if (d < 1e-3 || d > 1.3) continue;
        nx /= d; nz /= d;
        offer({ label: 'Rest on the railing', act: 'rail', qx, qz, nx, nz, h: top, r: cc.r }, qx, qz, 1.3, 0.2);
      } else if (cc.t === 0) {
        const w = cc.x1 - cc.x0, dpt = cc.z1 - cc.z0;
        // nearest point on the footprint, and which face it is on
        const qx = Math.max(cc.x0, Math.min(cc.x1, p.x)), qz = Math.max(cc.z0, Math.min(cc.z1, p.z));
        const dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz);
        if (d < 1e-3 || d > 1.3) continue;
        let nx = 0, nz = 0;
        if (Math.abs(dx) > Math.abs(dz)) nx = Math.sign(dx); else nz = Math.sign(dz);
        const along = nx ? [cc.z0, cc.z1, qz] : [cc.x0, cc.x1, qx];
        const h = cc.y1 - p.y, base = cc.y0 - p.y;
        if (base > 0.05) continue;
        if (h >= 0.38 && h <= 0.7 && Math.min(w, dpt) >= 0.3 && along[1] - along[0] >= 0.7) {
          // a low wall or ledge to sit on: room along it, a clear seat on top
          const a = Math.max(along[0] + 0.3, Math.min(along[1] - 0.3, along[2]));
          const ex = nx ? (nx > 0 ? cc.x1 : cc.x0) : a, ez = nz ? (nz > 0 ? cc.z1 : cc.z0) : a;
          if (col.ceilingAt(ex - nx * 0.15, ez - nz * 0.15, cc.y1 + 0.05, 0.2) < cc.y1 + 1.0) continue;
          offer({ label: 'Sit on the ledge', act: 'ledge', ex, ez, nx, nz, top: cc.y1 }, ex, ez, 1.3, 0.15);
        } else if (h >= 0.8 && h <= 1.25 && Math.min(w, dpt) < 0.16 && along[1] - along[0] >= 0.8) {
          // (a thin box at railing height)
          const a = Math.max(along[0] + 0.25, Math.min(along[1] - 0.25, along[2]));
          const ex = nx ? (nx > 0 ? cc.x1 : cc.x0) : a, ez = nz ? (nz > 0 ? cc.z1 : cc.z0) : a;
          offer({ label: 'Rest on the railing', act: 'rail', qx: ex, qz: ez, nx, nz, h, r: 0.02 }, ex, ez, 1.3, 0.2);
        } else if (h >= 1.9 && Math.min(w, dpt) >= 0.35 && this.stillT > 0.35 && d < 0.85) {
          // a wall to lean on: it has to carry on to either side of her
          const a = along[2];
          if (a - along[0] < 0.3 || along[1] - a < 0.3) continue;
          offer({ label: 'Lean on the wall', act: 'lean', qx, qz, nx, nz }, qx, qz, 0.85, 0.35);
        }
      }
    }
    return best;
  }

  // ------------------------------------------------------------------ E
  use() {
    const f = this.focus, g = this.g, P = g.player, A = P.anim;
    if (!f) return null;
    this.focus = null; this.t = 0;
    switch (f.act) {
      case 'stand': this.standUp(); return null;
      case 'chess': return g.chess.start(f.c);
      case 'board': g.chess.open(); return null;
      case 'toss': {
        const n = f.n;
        const yaw = Math.atan2(n.x - P.pos.x, n.z - P.pos.z);
        P.walkTo(P.pos.x, P.pos.z, yaw, () => { A.items.startToss(n.x, n.y + 0.05, n.z); });
        return null;
      }
      case 'vend': {
        const n = f.n, c = Math.cos(n.yaw), s = Math.sin(n.yaw);
        if (A.items.freeHand() < 0) return 'Your hands are full.';
        const sx = f.fx + s * 0.48, sz = f.fz + c * 0.48;
        const yaw = wrapA(n.yaw + Math.PI);
        const base = n.y - 1.9;
        P.walkTo(sx, sz, yaw, () => {
          const def = DRINKS[Math.floor(Math.random() * DRINKS.length)];
          // root space: +X is the character's left, the machine's front is 0.48 ahead
          const dy = base - P.pos.y, bx = 0.25 - Math.random() * 0.45;
          const T = { coin: [-0.3, 1.02 + dy, 0.47], button: [-bx, 1.22 + dy, 0.47], tray: [0.02, 0.24 + dy, 0.44] };
          if (A.items.startVend(def, T)) this.vending = { x: f.fx, y: base + 0.6, z: f.fz, done: false };
          else A.note('Your hands are full.');
        });
        return null;
      }
      case 'bench': {
        const b = f.b, c = Math.cos(b.yaw), s = Math.sin(b.yaw);
        const stand = { x: f.sx + s * 0.62, z: f.sz + c * 0.62 };
        P.walkTo(stand.x, stand.z, b.yaw, () => {
          if (b.seats[f.i]) { A.note('Someone just sat there.'); return; }
          b.seats[f.i] = ME;
          const st = {
            x: f.sx + s * 0.2, y: b.gy, z: f.sz + c * 0.2, h: b.y - b.gy, yaw: b.yaw, cx: f.sx, cz: f.sz, sx: stand.x, sz: stand.z,
            street: true, kind: 'bench', release: () => { if (b.seats[f.i] === ME) b.seats[f.i] = null; },
          };
          P.sitAt(st);
          this.sounds.push({ type: 'sit', x: f.sx, y: b.y, z: f.sz });
        });
        return null;
      }
      case 'ledge': {
        const yaw = Math.atan2(f.nx, f.nz);
        const stand = { x: f.ex + f.nx * 0.62, z: f.ez + f.nz * 0.62 };
        const gy = P.pos.y;
        P.walkTo(stand.x, stand.z, yaw, () => {
          const cx = f.ex - f.nx * 0.14, cz = f.ez - f.nz * 0.14;
          const st = { x: cx + f.nx * 0.2, y: gy, z: cz + f.nz * 0.2, h: f.top - gy, yaw, cx, cz, sx: stand.x, sz: stand.z, street: true, kind: 'ledge', release: null };
          P.sitAt(st);
          this.sounds.push({ type: 'sit', x: cx, y: f.top, z: cz });
        });
        return null;
      }
      case 'lean': {
        // back to the wall
        const yaw = Math.atan2(f.nx, f.nz);
        const x = f.qx + f.nx * 0.33, z = f.qz + f.nz * 0.33;
        P.walkTo(x, z, yaw, () => this.pose('lean', { kind: 'lean' }));
        return null;
      }
      case 'rail': {
        // facing the railing, forearms on it
        const yaw = Math.atan2(-f.nx, -f.nz);
        const D = 0.42 + Math.min(0.06, f.r);
        const x = f.qx + f.nx * D, z = f.qz + f.nz * D;
        P.walkTo(x, z, yaw, () => { A.railH = f.h; A.railD = D; this.pose('rail', { kind: 'rail' }); });
        return null;
      }
    }
    return null;
  }

  // stand still in a lean or at a railing (any movement lets go)
  pose(name, st) {
    const P = this.g.player;
    if (P.anim.items.held || P.anim.items.busy) {
      // a drink in hand is fine at a railing; elsewhere the hands are needed free
      if (name !== 'rail' && name !== 'lean') { P.anim.note('Your hands are full.'); return; }
    }
    if (!P.anim.playEmote(name, true)) return;
    P.seat = Object.assign({ street: true, lean: true, x: P.pos.x, y: P.pos.y, z: P.pos.z, yaw: P.facing }, st);
    P.vel.set(0, 0, 0);
    // back to a wall: the camera comes round in front of her
    if (name === 'lean' && !P.fp) P.camSwing = P.facing + 0.6;
  }

  standUp() {
    const P = this.g.player, st = P.seat;
    if (!st || !st.street) return;
    if (st.lean) { P.leaveLean(); return; }
    if (st.release) st.release();
    P.standFrom(st);
  }
}
