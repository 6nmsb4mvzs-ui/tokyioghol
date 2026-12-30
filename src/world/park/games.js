// The games in the parks: a kick-about on the small pitch, basketball at one hoop, volleyball in
// the sand, tennis, a disc on the lawn, boards on the plaza, dogs on their meadow. Each keeps its
// ball: carried, bounced, on its way to somebody (an arc that ends in their hands), or rolling
// free. Players run to where it comes down and move in time with it.
import { RING } from './courts.js';
import { DOG_COATS, ROOMY, pickCoat } from '../wildlife/coats.js';
import { R, ri, rr, pick } from './rand.js';

const TAU = Math.PI * 2, G = 9.8, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a)), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const sound = (e, type, b, v = 1) => { if (e.d < 45) e.L.sounds.push({ type, x: b.x, y: b.y, z: b.z, v }); };

// ---------------------------------------------------------------------------------------- balls
const ball = (e, k, r, x, z, col) => { const b = { k, r, x, z, y: e.y + r, vx: 0, vy: 0, vz: 0, floor: e.y, bounce: 0.62, mode: 'free', col, rot: 0, yaw: 0 }; e.balls.push(b); return b; };
// on its way to (x, y, z), there in T seconds; then: what happens there
const send = (b, x, y, z, T, then) => { b.mode = 'arc'; b.t = 0; b.T = T; b.p0 = [b.x, b.y, b.z]; b.p1 = [x, y, z]; b.then = then; };
const loose = (b, vx, vy, vz) => { b.mode = 'free'; b.vx = vx; b.vy = vy; b.vz = vz; b.then = null; };
function roll(e, b, dt) {
  const x0 = b.x, z0 = b.z;
  if (b.mode === 'arc') {
    b.t += dt; const u = Math.min(1, b.t / b.T), t = u * b.T, [ax, ay, az] = b.p0, [bx, by, bz] = b.p1, v0 = (by - ay) / b.T + G * b.T / 2; b.x = ax + (bx - ax) * u; b.z = az + (bz - az) * u; b.y = b.flat ? ay + (by - ay) * u + b.flat * Math.sin(u * Math.PI) : ay + v0 * t - G * t * t / 2; if (b.swerve) { const s = b.swerve * Math.sin(u * Math.PI), l = Math.hypot(bx - ax, bz - az) || 1; b.x += (bz - az) / l * s; b.z -= (bx - ax) / l * s; }
    if (u >= 1) { b.x = bx; b.y = by; b.z = bz; b.vx = (bx - ax) / b.T; b.vz = (bz - az) / b.T; b.vy = b.flat ? 0 : v0 - G * b.T; const f = b.then; b.mode = 'free'; b.then = null; if (f) f(b); }
  } else if (b.mode === 'free') {
    b.vy -= G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const h = b.floor + b.r;
    if (b.y <= h) { b.y = h; if (b.vy < -0.9) { b.vy *= -b.bounce; b.vx *= 0.82; b.vz *= 0.82; sound(e, 'ball', b, Math.min(1, -b.vy / 5 + 0.3)); } else { b.vy = 0; const f = Math.exp(-dt * (b.drag || 0.7)); b.vx *= f; b.vz *= f; } }
  }
  const dx = b.x - x0, dz = b.z - z0, d = Math.hypot(dx, dz); if (d > 1e-4 && !b.flat) { b.yaw = Math.atan2(dx, dz); b.rot = (b.rot + d / b.r) % TAU; }
}
// in both hands of p (after the pose): in front of the chest or over the head
const inHands = (b, p, h = 1.08, f = 0.33) => { b.mode = 'held'; b.x = p.x + Math.sin(p.yaw) * f; b.z = p.z + Math.cos(p.yaw) * f; b.y = p.y + h * p.sc; };
const nearest = (L, x, z, ok) => { let b = null, bd = 1e9; for (const p of L) { if (ok && !ok(p)) continue; const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; b = p; } } return b; };
const team = (e, p) => e.chat(p);

// a ball that goes to and fro over a net: two sides, up to `hits` touches on each (volleyball), or
// one with a bounce before it (tennis). C: hx, hz half the court, net, serve: how far behind the net
function rally(e, b, S, C) {
  const W = e.W, [L0, L1] = S, side = (p) => (L0.includes(p) ? 0 : 1), ok = (p) => e.free(p), wx = (lx, lz) => e.loc(lx, lz); let st = 'serve', who = pick(L0), wait = rr(1.5, 3), prep = null; const goal = new Map();
  const home = (p) => { const s = side(p), L = S[s], i = L.indexOf(p), n = L.length, z = (s ? 1 : -1) * C.hz * (C.tennis ? 0.98 : 0.52); return wx(n > 1 ? (i - (n - 1) / 2) * C.hx * (n > 2 ? 0.8 : 1.05) : 0, z + (n > 2 && i === 1 ? (s ? -1 : 1) * C.hz * 0.22 : 0)); };
  const plan = (p, mv, T, lead) => { prep = { p, mv, w: T - lead }; };
  // p plays it on; k: the touches of their side so far
  const play = (p, k) => {
    const s = side(p), mates = S[s].filter((q) => q !== p && ok(q)); sound(e, C.tennis ? 'racket' : 'ball', b, 0.8);
    if (!C.tennis && k < 3 && mates.length && R() < (k === 1 ? 0.85 : 0.6)) { const q = pick(mates), [x, z] = wx(rr(-0.6, 0.6) * C.hx, (s ? 1 : -1) * rr(1.1, 2.4)), T = 1.2; goal.set(q, [x, z]); const up = k === 1; send(b, x, q.y + (up ? 1.86 : 2.0) * q.sc, z, T, () => touch(q, k + 1)); plan(q, up ? 'setup' : 'setup', T, 0.14); return; }
    const o = 1 - s, far = S[o].filter(ok); if (!far.length) { drop(); return; } const lx = rr(-0.72, 0.72) * C.hx, lz = (o ? 1 : -1) * C.hz * rr(0.35, 0.8);
    if (C.tennis) {
      const [bx, bz] = wx(lx, lz), dx = bx - b.x, dz = bz - b.z, l = Math.hypot(dx, dz) || 1, D = 3.1, x = bx + dx / l * D, z = bz + dz / l * D, q = nearest(far, x, z), T1 = clamp(l / 19, 0.7, 1.15), T2 = 0.56, hx = x - dx / l * 0.62, hz = z - dz / l * 0.62; void hx; void hz;
      const c = Math.cos(e.yaw), sn = Math.sin(e.yaw), side2 = R() < 0.6 ? 1 : -1, rx = (o ? -1 : 1) * side2; q.backhand = side2 < 0; goal.set(q, [x + dx / l * 0.25 - c * rx * 0.62, z + dz / l * 0.25 + sn * rx * 0.62]);
      send(b, bx, e.y + b.r, bz, T1, () => { sound(e, 'ball', b, 0.5); send(b, x, q.y + 0.86 * q.sc, z, T2, () => touch(q, 1)); plan(q, 'hit', T2, 0.28); }); return;
    }
    const hard = k > 1 && b.y > e.y + 1.7 && R() < 0.45, [x, z] = wx(lx, lz), q = nearest(far, x, z), T = hard ? 0.72 : 1.3; goal.set(q, [x, z]); send(b, x, q.y + 0.84 * q.sc, z, T, () => touch(q, 1)); plan(q, 'bump', T, 0.12);
  };
  const touch = (p, k) => { prep = null; if (ok(p) && Math.hypot(p.x - b.x, p.z - b.z) < (C.tennis ? 1.5 : 1.05) && R() < (C.tennis ? 0.9 : 0.94)) { goal.delete(p); play(p, k); } else drop(); };
  const drop = () => { st = 'lost'; wait = rr(1.4, 2.6); prep = null; goal.clear(); loose(b, b.vx * 0.5, Math.min(b.vy, 0), b.vz * 0.5); };
  return (dt) => {
    roll(e, b, dt); if (prep && (prep.w -= dt) <= 0) { if (ok(prep.p)) e.once(prep.p, prep.mv); prep = null; }
    for (const p of e.ppl) {
      if (!ok(p) || (side(p) === 1 && !L1.includes(p))) continue; if (p === who && st !== 'play') continue; const g = goal.get(p) || (st === 'play' || st === 'serve' || st === 'toss' ? home(p) : null); if (g) { const d = e.go(p, g[0], g[1], goal.has(p) ? 4.4 : 1.7, dt, 0.15); if (p.v < 0.5 || d < 0.3) e.face(p, b.x, b.z); } else e.stop(p, dt); if (p.mv && p.mt0 && W.time - p.mt0 > 0.75) { p.mv = C.tennis ? 'racket' : p.v < 0.6 && st === 'play' ? 'ready' : null; p.mt0 = 0; } else if (!p.mt0) p.mv = C.tennis ? 'racket' : st === 'play' && p.v < 1.5 ? 'ready' : null;
    }
    if (st === 'play') return; if (!who || !ok(who)) { who = nearest(e.ppl, b.x, b.z, ok); if (!who) return; }
    if (st === 'lost') { if ((wait -= dt) > 0) { e.stop(who, dt); who = nearest(e.ppl, b.x, b.z, ok); return; } if (C.tennis) who.mv = 'racket'; if (e.go(who, b.x, b.z, 1.6, dt, 0.35) < 0.42) { st = 'serve'; wait = rr(1.2, 2.4); who.mt0 = 0; } return; }
    const s = side(who), [x, z] = wx(rr(0, 0) + C.hx * 0.35 * (s ? 1 : -1), (s ? 1 : -1) * (C.hz + (C.tennis ? 0.35 : 0.2)));
    if (st === 'serve') { inHands(b, who, 1.0, 0.3); if (C.tennis) { b.off = true; who.mv = 'racket'; } else who.mv = 'hold2'; if (e.go(who, x, z, 1.5, dt, 0.15) < 0.2) { const [cx, cz] = wx(0, 0); e.face(who, cx, cz); if ((wait -= dt) <= 0 && Math.abs(wrapA(who.yawT - who.yaw)) < 0.2) { st = 'toss'; b.off = false; const f = Math.sin(who.yaw) * 0.32, g = Math.cos(who.yaw) * 0.32; b.x = who.x + f; b.z = who.z + g; b.y = who.y + 1.2; who.leap = 0; send(b, who.x + f, who.y + 2.12 * who.sc, who.z + g, 0.62, () => { st = 'play'; play(who, 9); who = null; }); wait = 0.32; } } return; }
    if (st === 'toss' && wait > 0 && (wait -= dt) <= 0) e.once(who, 'smash');
  };
}

// ------------------------------------------------------------------------------------- the games
export const GAMES = {
  *volley(e) {
    const n = ri(2, 3), S = [[], []]; for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++) { const [x, z] = e.loc((i - (n - 1) / 2) * 2.4, (s ? 1 : -1) * 4.2), p = e.add(x, z, e.yaw + (s ? Math.PI : 0), { style: pick(['sporty', 'casual', 'sporty', 'y2k']) }); if (p) { S[s].push(p); team(e, p); } yield; }
    if (!S[0].length || !S[1].length) return false; e.min = 2; e.step = rally(e, ball(e, 'volley', 0.105, e.x, e.z), S, { hx: 3.6, hz: 7.4 }); return true;
  },
  *tennis(e) {
    const n = R() < 0.7 ? 1 : 2, S = [[], []], cols = [pick(['#c8432f', '#3f6fae', '#e8e4d8']), pick(['#2f3a44', '#d9a845', '#5e8a5a'])]; for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++) { const [x, z] = e.loc((i - (n - 1) / 2) * 4, (s ? 1 : -1) * 11.4), p = e.add(x, z, e.yaw + (s ? Math.PI : 0), { style: 'sporty' }); if (p) { S[s].push(p); p.prop = { k: 'racket', col: cols[i] }; p.mv = 'racket'; } yield; }
    if (!S[0].length || !S[1].length) return false; e.min = 2; const b = ball(e, 'tennis', 0.034, e.x, e.z); b.bounce = 0.7; e.step = rally(e, b, S, { hx: n > 1 ? 5 : 3.9, hz: 11.6, tennis: true }); return true;
  },
  // round and round between two to four of them, a run now and then to get it
  *frisbee(e) {
    const n = ri(2, 4), d = rr(3.6, 5.6); if (!e.settle(Math.min(d + 1, e.r))) return false; const a0 = R() * TAU, H = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, x = e.x + Math.sin(a) * d, z = e.z + Math.cos(a) * d, p = e.add(x, z, a + Math.PI, { style: pick(['casual', 'sporty', 'skate']) }); if (p) { H.push([x, z]); p.A.h = [x, z]; e.chat(p); } yield; }
    if (e.ppl.length < 2) return false; e.min = 2; const b = ball(e, 'disc', 0.03, e.x, e.z, pick(['#e2572f', '#f2f0e8', '#3f8fd0', '#e8c83a'])); b.flat = 0.5; let who = pick(e.ppl), w = rr(1, 2.5), to = null, spin = 0;
    e.step = (dt) => {
      roll(e, b, dt); spin += dt * 14; b.yaw = spin; b.tilt = b.mode === 'arc' ? 0.14 : 0; for (const p of e.ppl) { if (!e.free(p) || p === who) continue; const g = p === to ? to.A.g : p.A.h; if (e.go(p, g[0], g[1], p === to ? 4.6 : 1.4, dt, 0.12) < 0.3 || p.v < 0.4) e.face(p, b.x, b.z); if (p !== to) p.mv = null; }
      if (who) { if (!e.free(who)) { who = nearest(e.ppl, b.x, b.z, (p) => e.free(p)); return; } if (who.A.pick) { if (b.mode === 'free' && Math.abs(b.vx) + Math.abs(b.vz) > 0.6) { e.stop(who, dt); return; } if (e.go(who, b.x, b.z, 2.4, dt, 0.3) > 0.4) return; who.A.pick = 0; w = rr(1, 2.5); }
        if (who.A.thr) { if ((who.A.thr -= dt) <= 0) { const q = who.A.to, T = Math.max(0.7, dist(who, q) / 6.4), miss = R() < 0.13, g = [q.A.h[0] + rr(-1.6, 1.6), q.A.h[1] + rr(-1.6, 1.6)]; if (e.room(g[0], g[1]) === null) { g[0] = q.A.h[0]; g[1] = q.A.h[1]; } who.A.thr = 0; to = q; q.A.g = g; b.swerve = rr(-0.9, 0.9); b.x = who.x + Math.sin(who.yaw) * 0.45; b.z = who.z + Math.cos(who.yaw) * 0.45; b.y = who.y + 1.05; const from = who; who = null; from.A.done = 0.6; q.mv = 'catch2'; send(b, g[0] + (miss ? Math.sin(from.yaw) * 1.2 : -Math.sin(from.yaw) * 0.34), q.y + (miss ? 0.5 : 1.12), g[1] + (miss ? Math.cos(from.yaw) * 1.2 : -Math.cos(from.yaw) * 0.34), T, () => { who = to; to = null; w = rr(0.9, 2.6); if (miss || !e.free(who) || Math.hypot(who.x - b.x, who.z - b.z) > 0.9) { loose(b, b.vx * 0.6, 0, b.vz * 0.6); b.floor = e.ground(b.x, b.z); who.A.pick = 1; who.mv = null; } }); } return; }
        e.stop(who, dt); b.mode = 'held'; if (who.mv === 'catch2' && w < 0.7) who.mv = null; const hy = who.mv === 'catch2' ? 1.14 : 0.92, sx = Math.cos(who.yaw) * 0.12, sz = -Math.sin(who.yaw) * 0.12; b.x = who.x + Math.sin(who.yaw) * 0.32 + sx; b.z = who.z + Math.cos(who.yaw) * 0.32 + sz; b.y = who.y + hy * who.sc; if (who.mv !== 'catch2') who.mv = 'hold2';
        if ((w -= dt) <= 0) { const q = who.A.to && w > -2 ? who.A.to : pick(e.ppl.filter((p) => p !== who && e.free(p))); if (!q) return; who.A.to = q; e.face(who, q.x, q.z); if (Math.abs(wrapA(who.yawT - who.yaw)) < 0.12) { e.once(who, 'disc'); who.A.thr = 0.36; } } }
      for (const p of e.ppl) if (p.A && p.A.done > 0 && (p.A.done -= dt) <= 0 && p.mv === 'disc') p.mv = null;
    }; return true;
  },
  // at one of the two hoops: dribble, pass, shoot, run for the rebound
  *basket(e) {
    const n = pick([2, 2, 4, 4, 5, 6]), end = R() < 0.5 ? 1 : -1, hoop = e.loc(0, end * RING.z), T = [[], []]; for (let i = 0; i < n; i++) { const a = rr(-1.2, 1.2), d = rr(3, 7), [x, z] = e.loc(Math.sin(a) * d, end * (RING.z - 0.5 - Math.cos(a) * d)), p = e.add(x, z, Math.atan2(hoop[0] - x, hoop[1] - z), { style: pick(['sporty', 'sporty', 'street', 'oversized']) }); if (!p) continue; T[n > 3 ? i % 2 : 0].push(p); p.A.team = n > 3 ? i % 2 : 0; team(e, p); yield; }
    if (e.ppl.length < 2) return false; e.min = 2; const b = ball(e, 'basket', 0.12, e.x, e.z), ry = e.y + RING.y; b.floor = e.y + 0.027; b.bounce = 0.72; let own = pick(e.ppl), w = rr(1.5, 3), ph = 0, st = 'have', aim = null, clear = false, reT = 0; const ok = (p) => e.free(p), spot = (d0, d1) => { const a = rr(-1.25, 1.25), d = rr(d0, d1); return e.loc(clamp(Math.sin(a) * d, -5.6, 5.6), end * (RING.z - 0.4 - Math.cos(a) * d)); }; for (const p of e.ppl) p.A.g = spot(2, 6.5);
    const shoot = (p) => { st = 'shoot'; w = 0.56; e.stop(p, 1); e.once(p, 'shootB'); };
    const arrive = (good) => { if (good) { b.mode = 'free'; b.vx *= 0.12; b.vz *= 0.12; b.vy = -2.2; sound(e, 'net', b); clear = true; } else { const a = rr(0, TAU); loose(b, Math.sin(a) * rr(1, 2.6), rr(1, 2.6), Math.cos(a) * rr(1, 2.6)); const [dx, dz] = e.loc(0, 0); b.vx += (dx - hoop[0]) * 0.13; b.vz += (dz - hoop[1]) * 0.13; sound(e, 'rim', b); clear = false; } st = 'loose'; reT = 0; };
    e.step = (dt) => {
      roll(e, b, dt); if (st !== 'loose' && st !== 'air' && (!own || !ok(own))) { st = 'loose'; own = null; loose(b, 0, 0, 0); }
      const T1 = own ? own.A.team : -1, two = T[1].length > 0; for (const p of e.ppl) {
        if (!ok(p) || p === own) continue; const A = p.A; if (st === 'loose' && (p === nearest(e.ppl, b.x, b.z, ok) || p === nearest(e.ppl.filter((q) => q.A.team !== (e._n ?? -1)), b.x, b.z, ok))) { p.mv = b.y < e.y + 2 ? null : 'overhead'; const d = e.go(p, b.x, b.z, 4, dt, 0.2); if (d < 0.6 && b.y < p.y + 2.0 && (reT += dt) > 0.12) { own = p; st = 'have'; ph = 0; w = rr(1.2, 3.4); aim = clear || R() < 0.5 ? spot(5.4, 6.8) : null; } continue; }
        if (two && own && A.team !== T1) { // between the one they mark and the hoop
          const M = T[1 - A.team], m = M[T[A.team].indexOf(p) % Math.max(1, M.length)] || own, dx = hoop[0] - m.x, dz = hoop[1] - m.z, l = Math.hypot(dx, dz) || 1, k = m === own ? 1.05 : 1.7; if (e.go(p, m.x + dx / l * k, m.z + dz / l * k, 3.1, dt, 0.15) < 0.6) { e.face(p, m.x, m.z); if (p.v < 0.8) p.mv = m === own ? 'guard' : null; } else p.mv = p.v > 1.2 ? null : p.mv; continue; }
        A.w = (A.w || 0) - dt; if (A.w <= 0) { A.w = rr(1.5, 4.5); A.g = spot(1.8, 6.6); } if (p.mv !== 'catch2' && p.mv !== 'pass2') p.mv = null; if (p.mv === 'pass2' && e.W.time - p.mt0 > 0.8) p.mv = null; if (e.go(p, A.g[0], A.g[1], two ? 2.6 : 1.5, dt, 0.2) < 0.3) e.face(p, b.x, b.z);
      }
      if (st === 'have') {
        const p = own; p.mv = 'dribble'; ph = (ph + dt / 0.62) % 1; const c = Math.cos(p.yaw), s = Math.sin(p.yaw), hx = p.x + c * 0.27 + s * 0.3, hz = p.z - s * 0.27 + c * 0.3, h0 = p.y + 0.82 * p.sc, f = ph < 0.5 ? ph / 0.5 : (1 - ph) / 0.5, y0 = b.y; b.mode = 'held'; b.x = hx; b.z = hz; b.y = h0 - (h0 - b.floor - b.r) * f * f; p.drb = 0.5 + 0.5 * Math.cos(ph * TAU); if (ph > 0.5 && ph - dt / 0.62 <= 0.5) sound(e, 'ball', b, 0.7); void y0; b.rot += dt * 2;
        if (!aim) aim = spot(2.2, 5.6); const d = e.go(p, aim[0], aim[1], two ? 2.9 : 2, dt, 0.25); if (d < 0.4) e.face(p, hoop[0], hoop[1]); if ((w -= dt) > 0) return; clear = false; const dh = Math.hypot(p.x - hoop[0], p.z - hoop[1]), mates = T[p.A.team].filter((q) => q !== p && ok(q));
        if (dh < 6.6 && dh > 1 && (R() < 0.55 || !mates.length)) { e.face(p, hoop[0], hoop[1]); if (Math.abs(wrapA(p.yawT - p.yaw)) < 0.25 && p.v < 0.6) shoot(p); else { aim = [p.x, p.z]; w = 0.05; } } else if (mates.length) { const q = pick(mates); e.face(p, q.x, q.z); aim = [p.x, p.z]; if (Math.abs(wrapA(p.yawT - p.yaw)) < 0.3 && p.v < 0.8) { st = 'pass'; w = 0.2; p.A.to = q; e.once(p, 'pass2'); q.mv = 'catch2'; } else w = 0.05; } else { aim = spot(2.2, 6); w = rr(1, 2); } return;
      }
      if (st === 'pass') { inHands(b, own, 1.16, 0.32); if ((w -= dt) <= 0) { const q = own.A.to, d = dist(own, q); st = 'air'; own = null; q.A.g = [q.x, q.z]; q.A.w = 2; send(b, q.x + Math.sin(q.yaw) * 0.36, q.y + 1.15 * q.sc, q.z + Math.cos(q.yaw) * 0.36, Math.max(0.35, d / 9), () => { if (e.free(q)) { own = q; st = 'have'; ph = 0; w = rr(0.9, 2.8); aim = null; } else { st = 'loose'; reT = 0; } }); } return; }
      if (st === 'shoot') { const p = own, u = e.W.time - p.mt0, k = clamp((u - 0.3) / 0.26, 0, 1); inHands(b, p, 1.14 + 0.72 * k + 0.26 * k, 0.3 - 0.06 * k); if (u >= 0.57) { const good = R() < 0.46, a = rr(0, TAU), T2 = 0.85 + Math.hypot(p.x - hoop[0], p.z - hoop[1]) * 0.05; st = 'air'; e._n = p.A.team; own = null; p.A.g = [p.x, p.z]; p.A.w = 1; send(b, hoop[0] + (good ? 0 : Math.sin(a) * 0.22), ry + (good ? 0.02 : 0.14), hoop[1] + (good ? 0 : Math.cos(a) * 0.22), T2, () => arrive(good)); } }
    }; for (const p of e.ppl) p.kt.phone = 0; return true;
  },
  // five or so a side, two goals: run, pass, try a shot; the keepers throw it out again
  *soccer(e) {
    const hx = e.q.w / 2 - 3.4, hz = e.q.d / 2 - 4.4, m = ri(3, 5), T = [[], []]; for (let i = 0; i < m * 2; i++) { const s = i % 2, k = i >> 1, lz = (s ? 1 : -1) * (k ? hz * (0.2 + 0.55 * R()) : hz - 0.6), lx = k ? rr(-0.8, 0.8) * hx : 0, [x, z] = e.loc(lx, lz), p = e.add(x, z, e.yaw + (s ? Math.PI : 0), { style: pick(['sporty', 'sporty', 'casual']) }); if (!p) continue; p.A.team = s; p.A.keep = !k; p.A.h = [k ? ((k - 1) / Math.max(1, m - 2) - 0.5) * 1.5 * hx : 0, k ? 0.28 + 0.3 * ((k * 7) % 3) / 2 : 1]; T[s].push(p); if (!p.A.keep) team(e, p); yield; }
    if (T[0].length < 2 || T[1].length < 2) return false; e.min = 4; const b = ball(e, 'soccer', 0.11, e.x, e.z); b.floor = e.ground(e.x, e.z); b.drag = 0.55; b.bounce = 0.55; let own = null, last = null, w = 1, st = 'free', held = 0; const ok = (p) => e.free(p), lc = (p) => { const dx = p.x - e.x, dz = p.z - e.z, c = Math.cos(e.yaw), s = Math.sin(e.yaw); return [dx * c - dz * s, dx * s + dz * c]; };
    const kick = (p, x, z, T0, h, cb) => { e.once(p, 'kick'); p.yawT = Math.atan2(x - p.x, z - p.z); st = 'kick'; w = 0.2; p.A.k = () => { sound(e, 'kick', b, 1); own = null; last = p; st = 'free'; b.lt = e.W.time; const d = Math.hypot(x - b.x, z - b.z); if (h > 0.3) send(b, x, b.floor + b.r + (cb ? h : 0), z, T0, cb); else { const v = d * 0.62 + 2.4; loose(b, (x - b.x) / d * v, 0.4, (z - b.z) / d * v); } }; };
    e.step = (dt) => {
      roll(e, b, dt); const now = e.W.time, L = lc(b);
      // out over a line: laid back in, somebody walks to it
      if (b.mode === 'free' && (Math.abs(L[0]) > hx + 0.6 || Math.abs(L[1]) > hz + 1.0)) { b.vx *= Math.exp(-dt * 6); b.vz *= Math.exp(-dt * 6); if (Math.hypot(b.vx, b.vz) < 0.3 && Math.abs(L[1]) > hz + 0.2 && Math.abs(L[0]) < 2.7) { const [x, z] = e.loc(L[0] * 0.8, Math.sign(L[1]) * (hz - 0.5)); b.x += (x - b.x) * Math.min(1, dt * 1.5); b.z += (z - b.z) * Math.min(1, dt * 1.5); } }
      if (own && !ok(own)) { own = null; st = 'free'; }
      const side = own ? own.A.team : last ? last.A.team : 0; for (const p of e.ppl) {
        const A = p.A; if (p.mv === 'kick' && now - p.mt0 > 0.62) p.mv = null; if (!ok(p) || (p === own && st !== 'hold')) continue; const s = A.team, dir = s ? -1 : 1; let g, v = 2.2;
        if (A.keep) { const k = clamp(L[0] * 0.3, -1.7, 1.7); g = e.loc(k, -dir * (hz - 0.5)); p.mv = Math.abs(L[1] + dir * hz) < 9 && p.v < 1 ? 'guard' : p.mv === 'kick' || p.mv === 'hold2' ? p.mv : null; v = 2.6; if (A.save && now < A.save[2]) { g = A.save; v = 5; } }
        else if (!own && b.mode === 'free' && p === nearest(T[s], b.x, b.z, (q) => ok(q) && !q.A.keep) && (now - (b.lt || 0) > 0.3 || p !== last)) { g = [b.x + b.vx * 0.3, b.z + b.vz * 0.3]; v = 4.3; } else if (own && own.A.team !== s && p === nearest(T[s], b.x, b.z, (q) => ok(q) && !q.A.keep)) { const [gx, gz] = e.loc(0, -dir * hz), dx = gx - own.x, dz = gz - own.z, l = Math.hypot(dx, dz) || 1; g = [own.x + dx / l * 1.5, own.z + dz / l * 1.5]; v = 2.9; }
        else { const push = (side === s ? 0.72 : -0.08) + L[1] * dir / hz * 0.35; g = e.loc(clamp(A.h[0] + L[0] * 0.25 + Math.sin(now * 0.3 + p.seed2) * 1.6, -hx, hx), clamp(-dir * hz * (A.h[1] - push) + Math.cos(now * 0.23 + p.seed2 * 2) * 1.5, -hz + 1, hz - 1)); }
        if (e.go(p, g[0], g[1], v, dt, 0.25) < 0.8 && p.v < 1) e.face(p, b.x, b.z);
        // the ball at their feet
        if (!own && b.mode === 'free' && b.y < p.y + 1.0 && (p !== last || now - (b.lt || 0) > 0.7) && Math.hypot(p.x - b.x, p.z - b.z) < (A.keep ? 0.8 : 0.55)) { own = p; st = A.keep ? 'hold' : 'run'; w = A.keep ? rr(1.6, 3) : rr(0.8, 2.8); held = now; if (A.keep) p.mv = 'hold2'; }
      }
      const p = own; if (!p) return;
      if (st === 'hold') { e.stop(p, dt); p.mv = 'hold2'; inHands(b, p, 1.06, 0.34); if ((w -= dt) <= 0) { const q = pick(T[p.A.team].filter((o) => o !== p && ok(o))); if (!q) return; b.x = p.x + Math.sin(p.yaw) * 0.35; b.z = p.z + Math.cos(p.yaw) * 0.35; b.y = b.floor + 0.5; b.mode = 'held'; kick(p, q.x, q.z, 1.3, 1); } return; }
      if (st === 'kick') { e.stop(p, dt); if (b.mode === 'held') { b.x = p.x + Math.sin(p.yaw) * 0.36; b.z = p.z + Math.cos(p.yaw) * 0.36; } if ((w -= dt) <= 0) p.A.k(); return; }
      const dir = p.A.team ? -1 : 1, P0 = lc(p), [gx, gz] = e.loc(0, dir * hz), foe = nearest(T[1 - p.A.team], p.x, p.z, ok), fd = foe ? dist(foe, p) : 9, [tx, tz] = e.loc(clamp(P0[0] + (foe ? Math.sign(P0[0] - lc(foe)[0] || 1) * 2.4 : 0), -hx, hx), clamp(P0[1] + dir * 4, -hz + 1.5, hz - 1.5)); e.go(p, tx, tz, 2.7, dt); const st2 = 0.36 + 0.16 * Math.max(0, Math.sin(p.ph * TAU * 2)); b.mode = 'held'; const ox = b.x, oz = b.z, k = Math.min(1, dt * 9); b.x += (p.x + Math.sin(p.yaw) * st2 - b.x) * k; b.z += (p.z + Math.cos(p.yaw) * st2 - b.z) * k; b.y = b.floor + b.r; b.rot = (b.rot + Math.hypot(b.x - ox, b.z - oz) / b.r) % TAU; b.yaw = p.yaw;
      if ((w -= fd < 1.1 ? dt * 2 : dt) > 0) return; const dg = Math.hypot(gx - p.x, gz - p.z);
      if (dg < 17 && R() < (dg < 11 ? 0.8 : 0.45)) { const lx = rr(-2.9, 2.9), h = R() < 0.6 ? rr(0.3, 1.7) : 0.05, [x, z] = e.loc(lx, dir * (hz + 0.2)), K = T[1 - p.A.team].find((q) => q.A.keep), sv = K && ok(K) && R() < 0.62, in_ = Math.abs(lx) < 2.45, T0 = clamp(dg / 14, 0.5, 1); if (sv && in_) K.A.save = [...e.loc(lx, dir * (hz - 0.35)), now + T0 + 0.6]; kick(p, x, z, T0, Math.max(0.31, h), () => { if (sv && in_ && Math.hypot(K.x - b.x, K.z - b.z) < 1.1) { own = K; st = 'hold'; w = rr(1.6, 3); K.mv = 'hold2'; sound(e, 'ball', b, 0.7); return; } loose(b, b.vx * 0.12, 0, b.vz * 0.12); if (in_) { sound(e, 'net', b); for (const q of T[p.A.team]) if (ok(q) && !q.A.keep && R() < 0.6) { e.once(q, 'cheer'); q.A.ch = now; } e.L.sounds.push({ type: 'claps', x: b.x, y: b.y + 1, z: b.z, n: 3 }); } }); return; }
      const M = T[p.A.team].filter((q) => q !== p && ok(q) && !q.A.keep); if (!M.length) { w = 1; return; } M.sort((q, o) => dir * (lc(o)[1] - lc(q)[1])); const q = R() < 0.6 ? M[0] : pick(M), lead = 0.5; kick(p, q.x + (q.vx || 0) * lead, q.z + (q.vz || 0) * lead, 1.1, R() < 0.18 ? 1 : 0); void held;
    }; const st0 = e.step; e.step = (dt) => { st0(dt); for (const q of e.ppl) if (q.A && q.A.ch && e.W.time - q.A.ch > 1.7) { q.A.ch = 0; if (q.mv === 'cheer') q.mv = null; } }; return true;
  },
  // one or two of them riding, the others watch, their boards under the arm
  *skate(e) {
    const n = ri(3, 7), hx = e.q.w / 2 - 1.1, hz = e.q.d / 2 - 1.1, col = e.L.col, wx = (a, b) => e.loc(a, b), y0 = e.y; let k = 0; for (let t = 0; t < 40 && k < n; t++) {
      const s = R() < 0.5, lx = s ? rr(-0.8, 0.8) * hx : pick([-1, 1]) * hx, lz = s ? pick([-1, 1]) * hz : rr(-0.8, 0.8) * hz, [x, z] = wx(lx, lz); if (e.ppl.some((q) => Math.hypot(q.x - x, q.z - z) < 0.85)) continue; const p = e.add(x, z, Math.atan2(e.x - x, e.z - z), { style: pick(['skate', 'skate', 'street', 'oversized', 'alt']), up: 0.3 }); if (!p) continue; p.prop = { k: 'board', col: pick(['#c8432f', '#3f7fb0', '#e8c04a', '#8a5a86', '#2f3a44', '#f2efe6']) }; p.A.h = [x, z]; p.side = R() < 0.55 ? 1 : -1; e.chat(p); e.look(p, e.x, e.z); rest(e, p); k++; yield;
    }
    if (e.ppl.length < 2) return false; e.min = 1; let w = rr(0.5, 2); const ride = [], most = e.ppl.length > 4 ? 2 : 1;
    // a straight line over the course: how high it is all along, where the board has to leave the
    // ground (a step up or down); null when a wall is in the way or somebody stands on it
    const line = (x0, z0, x1, z1, me) => { const L = Math.hypot(x1 - x0, z1 - z0), N = Math.ceil(L / 0.2), Y = new Float32Array(N + 1), J = []; let y = col.groundAt(x0, z0, y0 + 2); for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N, z = z0 + (z1 - z0) * i / N, h = col.groundAt(x, z, y + 0.62); if (h < y - 1.1 || col.penetration({ x, z }, h, 1.6, 0.2, 0.35) > 0.02) return null; const d = h - y; if (Math.abs(d) > 0.13) { const a = i * 0.2; if (a < 1.6 || a > L - 1.4) return null; J.push([a - (d > 0 ? 0.75 : 0.25), a + (d > 0 ? 0.45 : 0.75 + Math.abs(d) * 0.6)]); } Y[i] = y = h; } for (const q of e.ppl) if (q !== me) { const u = clamp(((q.x - x0) * (x1 - x0) + (q.z - z0) * (z1 - z0)) / (L * L), 0, 1); if (Math.hypot(x0 + (x1 - x0) * u - q.x, z0 + (z1 - z0) * u - q.z) < 0.85) return null; }
      const O = []; for (const j of J) { const l = O[O.length - 1]; if (l && j[0] < l[1] + 0.25) l[1] = Math.max(l[1], j[1]); else O.push(j); } if (!O.length && L > 7 && R() < 0.65) { const a = rr(2.6, L - 3.4); if (Math.abs(Y[Math.round(a / 0.2)] - Y[Math.min(N, Math.round((a + 1.5) / 0.2))]) < 0.05) O.push([a, a + rr(1.2, 1.7)]); } for (const j of O) if (j[1] > L - 0.6) return null; return { x0, z0, dx: (x1 - x0) / L, dz: (z1 - z0) / L, L, N, Y, J: O }; };
    const at = (P, s) => { const i = clamp(s / P.L * P.N, 0, P.N - 1e-3), a = Math.floor(i); return P.Y[a] + (P.Y[a + 1] - P.Y[a]) * (i - a); };
    const next = (p) => { for (let t = 0; t < 10; t++) { const [x, z] = wx(rr(-0.92, 0.92) * hx, rr(-0.85, 0.85) * hz); if (Math.hypot(x - p.x, z - p.z) < 5) continue; const P = line(p.x, p.z, x, z, p); if (P) return P; } return null; };
    // back to the edge, wherever one gets to without climbing over anything
    const home = (p) => { let b = null, bd = 1e9; for (let t = 0; t < 24; t++) { const s = R() < 0.5, [x, z] = wx(s ? rr(-0.9, 0.9) * hx : pick([-1, 1]) * hx, s ? pick([-1, 1]) * hz : rr(-0.9, 0.9) * hz), d = Math.hypot(x - p.x, z - p.z); if (d > bd || e.ppl.some((q) => q !== p && Math.hypot(q.A.h[0] - x, q.A.h[1] - z) < 0.85) || e.W.lineClear(p.x, p.y, p.z, x, z) === null || e.room(x, z) === null) continue; b = [x, z]; bd = d; } p.A.h = b || [p.x, p.z]; };
    e.step = (dt) => {
      for (let i = ride.length - 1; i >= 0; i--) { const p = ride[i]; if (!e.free(p)) { if (p.prop) p.prop = null; ride.splice(i, 1); continue; } const A = p.A, P = A.path; if (!P) { A.w -= dt; p.mv = 'board'; p.cr = 0; if (A.w <= 0) { if (A.runs-- <= 0) { ride.splice(i, 1); A.back = 1; p.mv = null; p.y -= 0.105; home(p); rest(e, p); continue; } A.path = next(p); A.s = 0; A.v = 0; A.w = 0.8; if (A.path) p.side = -p.side * (R() < 0.7 ? 1 : -1); } continue; }
        const [jx] = P.J, j = P.J.find((q) => A.s < q[1] + 0.8); void jx; const top = 3.9, brake = P.L - A.s < 2.6; A.v += clamp((brake ? Math.max(0.35, (P.L - A.s) * 1.3) : top) - A.v, -4.5 * dt, 1.7 * dt); A.s = Math.min(P.L, A.s + A.v * dt); const s = A.s, x = P.x0 + P.dx * s, z = P.z0 + P.dz * s; let y = at(P, s), pitch = Math.atan2(at(P, Math.min(P.L, s + 0.24)) - at(P, Math.max(0, s - 0.24)), 0.48), air = 0, up = 0, cr = 0;
        if (j) { if (s < j[0]) cr = clamp(1 - (j[0] - s) / 1.1, 0, 1); else if (s < j[1]) { const u = (s - j[0]) / (j[1] - j[0]), a = at(P, j[0]), b = at(P, j[1]); air = Math.sin(u * Math.PI); up = 0.3 * air + Math.max(0, 0.12 * air); y = a + (b - a) * u * u * (3 - 2 * u) + up; pitch = 0.5 * Math.cos(u * Math.PI) * (u < 0.5 ? 1 : 0.35); if (!A.up) { A.up = 1; sound(e, 'pop', { x, y, z }); } } else { cr = clamp(1 - (s - j[1]) / 0.8, 0, 1) * 0.8; if (A.up) { A.up = 0; sound(e, 'clack', { x, y, z }); } } }
        p.cr = cr * 0.9 + (air ? 0.45 * (1 - air) : 0); p.air = air; const f = A.v / top; p.psh = !air && !j && !brake && f < 0.86 ? (A.pp = ((A.pp || 0) + dt / 0.75) % 1) : (A.pp = 0); if (j && s > j[0] - 2) p.psh = A.pp = 0;
        const hd = Math.atan2(P.dx, P.dz); p.x = x; p.z = z; p.y = y + 0.105; p.vx = P.dx * A.v; p.vz = P.dz * A.v; p.v = 0; p.yaw = p.yawT = hd + p.side * Math.PI / 2; p.mv = 'board'; const c = Math.cos(hd) * 0.05 * p.side, sn = -Math.sin(hd) * 0.05 * p.side; void c; void sn; p.prop.at = [x, y, z, hd - Math.PI / 2, 0, pitch]; p.prop.under = false; if (s >= P.L - 0.05) { A.path = null; A.w = rr(0.5, 1.8); p.vx = p.vz = 0; } }
      for (const p of e.ppl) if (p.A.back && e.free(p) && !ride.includes(p)) { const d = e.go(p, p.A.h[0], p.A.h[1], 1.3, dt, 0.12); if (d < 0.3) { p.A.back = 0; p.v = 0; e.face(p, e.x, e.z); if (R() < 0.4) p.laughT = 1.2; } }
      if ((w -= dt) <= 0) { w = rr(1.5, 5); if (ride.length < most) { const C = e.ppl.filter((p) => e.free(p) && !p.A.back && !ride.includes(p)), p = C.length && pick(C), P = p && next(p); if (P) { ride.push(p); p.A.path = P; p.A.s = 0; p.A.v = 0; p.A.runs = ri(1, 3); p.A.w = 0; p.kt.phone = 0; p.mvE = 6; p.y += 0.105; } } }
    }; return true;
  },
  // the owners stand about talking while the dogs chase each other
  *dogs(e) {
    const hx = e.q.w / 2 - 1.6, hz = e.q.d / 2 - 1.6, n = ri(2, 4), m = clamp(n + ri(-1, 2), 2, 6), D = e.L.dogs, col = e.L.col; let c = null; for (let t = 0; t < 12 && !c; t++) { const [x, z] = e.loc(rr(-0.5, 0.6) * hx, rr(-0.6, 0.6) * hz); if (e.patch(x, z, 1.1)) c = [x, z]; } if (!c) return false; const a0 = R() * TAU, d = 0.5 + n * 0.1; yield; [e.G] = [{ kind: 'event', members: [], t: 1e9, cx: c[0], cz: c[1], speaker: 0, talkT: 2, laughT: rr(6, 20) }]; e.W.groups.push(e.G);
    for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, x = c[0] + Math.sin(a) * d, z = c[1] + Math.cos(a) * d, p = e.add(x, z, a + Math.PI); if (!p) continue; e.chat(p); e.turns(p, { none: 5, phone: 1 }); yield; }
    const open = (x, z, y) => { const h = col.groundAt(x, z, y + 0.3); return Math.abs(h - y) < 0.35 && col.penetration({ x, z }, h, 0.5, 0.24, 0.12) < 0.02 ? h : null; };
    if (D) for (let i = 0; i < m; i++) for (let t = 0; t < 10; t++) { const [x, z] = e.loc(rr(-0.9, 0.9) * hx, rr(-0.9, 0.9) * hz), y = open(x, z, e.y); if (y === null) continue; const h = R(), a = { sp: 'dog', id: 9000 + i, seed: ri(1, 1e6), rs: ri(1, 1e6), ev: e, coat: pickCoat(DOG_COATS, h).c, scale: 1, x, y, z, yaw: R() * TAU, st: 'stand', t: rr(0, 3), phase: 0, speed: 0, active: true, mode: 'idle' }; a.scale = ROOMY[a.coat.breed]; e.dogs.push(a); D.push(a); break; }
    const go = (a, dt, tx, tz, v) => { const dx = tx - a.x, dz = tz - a.z, dd = Math.hypot(dx, dz); if (dd < 0.35) return true; const t = wrapA(Math.atan2(dx, dz) - a.yaw); a.yaw += clamp(t, -dt * 5, dt * 5); a.speed += (v * clamp(1.15 - Math.abs(t) / 1.8, 0.25, 1) - a.speed) * Math.min(1, dt * 5); const nx = a.x + Math.sin(a.yaw) * a.speed * dt, nz = a.z + Math.cos(a.yaw) * a.speed * dt, h = open(nx, nz, a.y); if (h === null || e.ppl.some((p) => Math.hypot(p.x - nx, p.z - nz) < 0.36) || e.dogs.some((o) => o !== a && Math.hypot(o.x - nx, o.z - nz) < 0.42 && Math.hypot(o.x - nx, o.z - nz) < Math.hypot(o.x - a.x, o.z - a.z))) { a.yaw += dt * 4 * (a.id & 1 ? 1 : -1); return (a.stk = (a.stk || 0) + dt) > 0.7; } a.stk = 0; a.x = nx; a.z = nz; a.y += (h - a.y) * Math.min(1, dt * 12); a.st = 'walk'; a.fast = v > 1.6; a.phase += a.speed * dt / (a.fast ? 0.72 : 0.5) * TAU; return false; };
    const away = () => e.loc(rr(-0.9, 0.9) * hx, rr(-0.9, 0.9) * hz); let bark = rr(4, 12);
    e.step = (dt) => {
      for (const a of e.dogs) { a.t -= dt; const o = a.pal; if (a.mode === 'run') { if (go(a, dt, a.g[0], a.g[1], 3.4)) a.g = away(); if (a.t <= 0) { a.mode = 'idle'; a.t = rr(1, 3); } } else if (a.mode === 'chase') { if (!o || o.mode !== 'run') { a.mode = 'idle'; a.t = rr(0.5, 2); } else go(a, dt, o.x - Math.sin(o.yaw) * 0.8, o.z - Math.cos(o.yaw) * 0.8, 3.7); } else if (a.mode === 'trot') { if (go(a, dt, a.g[0], a.g[1], 1.05) || a.t < -14) { a.mode = 'idle'; a.t = rr(1.5, 6); a.next = pick(['stand', 'sit', 'stand', 'lie']); } } else {
          a.speed *= Math.exp(-dt * 6); if (a.st === 'walk') a.st = 'stand'; if (a.next && a.t < 2.5) { a.st = a.next; a.next = null; a.t = a.st === 'stand' ? rr(1, 4) : rr(4, 12); } a.look = o && !o.gone ? o : null;
          if (a.t <= 0) { a.st = 'stand'; const q = e.dogs.find((b) => b !== a && b.mode === 'idle'); if (q && R() < 0.4) { a.mode = 'run'; a.g = away(); a.t = rr(5, 11); q.mode = 'chase'; q.pal = a; a.pal = q; q.st = 'stand'; } else { a.mode = 'trot'; a.t = 0; const k = R(); if (k < 0.35 && e.ppl.length) { const p = pick(e.ppl), y = R() * TAU; a.g = [p.x + Math.sin(y) * 0.8, p.z + Math.cos(y) * 0.8]; } else if (k < 0.6 && q) a.g = [q.x + 0.6, q.z]; else a.g = away(); } } } }
      if ((bark -= dt) <= 0 && e.dogs.length) { bark = rr(6, 20); const a = pick(e.dogs), w = e.L.g.wildlife; if (w && w.emit && e.d < 80) w.emit('bark', a, { small: a.scale < 0.8 }); }
    }; return true;
  },
};
// at rest with the board: under the arm, or one foot on it
function rest(e, p) { const s = R() < 0.55; p.cr = p.air = p.psh = 0; if (s) { p.prop.under = true; p.prop.at = null; p.mv = 'carryB'; } else { p.prop.under = false; p.mv = 'restB'; p.prop.at = null; p.A.foot = 1; } p.A.f = (q) => { if (q.mv === 'board' || q.A.path) return; if (q.v > 0.2) { q.prop.under = true; q.prop.at = null; q.mv = 'carryB'; } else if (q.prop.under && q.A.foot && !q.A.back) { q.prop.under = false; } if (!q.prop.under) { q.mv = 'restB'; const c = Math.cos(q.yaw), n = Math.sin(q.yaw), k = q.sc; q.prop.at = [q.x + (c * 0.12 + n * 0.2) * k, q.y, q.z + (-n * 0.12 + c * 0.2) * k, q.yaw, 0, 0]; } }; }
