// Crashes. A car that is hit leaves its lane (or its place at the kerb) and becomes a loose body:
// it is pushed, turned round and slides on its tyres until it stands, against walls, poles and
// other cars. Two cars that meet share the blow by their weight. What it does to them is in
// damage.js; what the people do about it is here: the driver hits the brakes and the hazard
// lights, gets out if it was a hard one, looks at the damage, says what there is to say, makes a
// call; then drives on, or waits by a car that will not go any more while the others find a way
// round. Now and then somebody in the traffic is not looking, and it happens without the player.
import * as THREE from 'three';
import { newDamage, dent, skin, bendRig, unbendRig, dropSkins, Bits } from './damage.js';
import { U } from '../../gfx/materials.js';

const { sin, cos, min, max, abs, hypot, atan2, sign, PI, floor } = Math, rnd = Math.random;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), wrapA = (a) => atan2(sin(a), cos(a)), smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const G = 9.81, H = 1 / 100, TAU = PI * 2;
const _e = new THREE.Euler(0, 0, 0, 'YXZ'), _v = new THREE.Vector3(), PC = {}, PF = {}, PR = {};
const inertia = (S) => S.mass * ((S.wheel.zf ** 2 + S.wheel.zr ** 2) * 0.5 + 0.4);

// ------------------------------------------------------------------ two boxes on the road
// the middle, the axes and half the size of a body's outline
const boxA = {}, boxB = {};
function box(b, o) { const S = b.S, f0 = sin(b.yaw), f1 = cos(b.yaw), c = (S.zMin + S.zMax) / 2; o.f0 = f0; o.f1 = f1; o.x = b.x + f0 * c; o.z = b.z + f1 * c; o.hl = (S.zMax - S.zMin) / 2 - 0.03; o.hw = S.hw - 0.01; return o; }
const poly = [], pol2 = [];
// how a and b overlap: { nx, nz (out of b, towards a), d how deep, x, z where, w half how wide }, or null
const CT = { nx: 0, nz: 0, d: 0, x: 0, z: 0, w: 0 };
export function contact(a, b, grow = 0) {
  const dx = b.x - a.x, dz = b.z - a.z, r = a.S.hl + b.S.hl + 1; if (dx * dx + dz * dz > r * r) return null;
  const A = box(a, boxA), B = box(b, boxB); A.hw += grow; A.hl += grow; const cx = A.x - B.x, cz = A.z - B.z; let best = 1e9, nx = 0, nz = 0;
  for (let k = 0; k < 4; k++) {
    const Q = k < 2 ? A : B, ax = k & 1 ? Q.f1 : Q.f0, az = k & 1 ? -Q.f0 : Q.f1, c = cx * ax + cz * az;
    const ra = A.hl * abs(A.f0 * ax + A.f1 * az) + A.hw * abs(A.f1 * ax - A.f0 * az), rb = B.hl * abs(B.f0 * ax + B.f1 * az) + B.hw * abs(B.f1 * ax - B.f0 * az), d = ra + rb - abs(c);
    if (d <= 0) return null; if (d < best - 1e-4) { best = d; const s = c < 0 ? -1 : 1; nx = ax * s; nz = az * s; }
  }
  // where: the middle of the part they share
  poly.length = 0; for (const [u, v] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) poly.push(A.x + A.f0 * A.hl * u + A.f1 * A.hw * v, A.z + A.f1 * A.hl * u - A.f0 * A.hw * v);
  for (let k = 0; k < 4 && poly.length; k++) {
    const ax = k & 1 ? B.f1 : B.f0, az = k & 1 ? -B.f0 : B.f1, s = k < 2 ? 1 : -1, h = k & 1 ? B.hw : B.hl; pol2.length = 0;
    for (let i = 0, n = poly.length; i < n; i += 2) { const x0 = poly[i], z0 = poly[i + 1], x1 = poly[(i + 2) % n], z1 = poly[(i + 3) % n], d0 = ((x0 - B.x) * ax + (z0 - B.z) * az) * s - h, d1 = ((x1 - B.x) * ax + (z1 - B.z) * az) * s - h; if (d0 <= 0) pol2.push(x0, z0); if (d0 * d1 < 0) { const t = d0 / (d0 - d1); pol2.push(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t); } }
    poly.length = 0; for (const v of pol2) poly.push(v);
  }
  const n = poly.length / 2; if (!n) return null; let x = 0, z = 0, lo = 1e9, hi = -1e9; for (let i = 0; i < n; i++) { x += poly[i * 2]; z += poly[i * 2 + 1]; const t = poly[i * 2] * nz - poly[i * 2 + 1] * nx; lo = min(lo, t); hi = max(hi, t); }
  CT.nx = nx; CT.nz = nz; CT.d = best; CT.x = x / n; CT.z = z / n; CT.w = (hi - lo) / 2; return CT;
}

export class Crash {
  constructor(T) {
    this.T = T; this.g = T.g; this.col = T.col; this.B = []; this.bits = new Bits(T); this.alarms = []; this.out = []; this.near = []; this.V = null; this.own = null; this.t = 0; this.jolt = 0; this.jt = 0; this.wait = 150 + rnd() * 150; this.look = 0; this.wrecks = []; this.hurt = new Set(); this.sndT = 0;
  }
  // ---------------------------------------------------------------- bodies
  kindOf(o) { return o.plan ? 'car' : o.cell !== undefined ? 'spot' : o.role ? 'actor' : 'mine'; }
  // a car let go of: from now on it moves by what pushes it
  free(o) {
    if (o.loose) return o.loose; const S = o.S, kind = this.kindOf(o), T = this.T; if (kind === 'spot') T.spotPose(o);
    const way = o.yaw - (o.beta || 0), v = kind === 'car' || kind === 'actor' ? o.v : 0;
    const B = { o, kind, S, m: S.mass, I: inertia(S), x: o.x, y: o.y, z: o.z, yaw: o.yaw, vx: sin(way) * v, vz: cos(way) * v, r: clamp(o.yawRate || 0, -3, 3), steer: o.steer || 0, brk: v ? 0.35 : 0.8, still: 0, t: 0, st: 'slide', sev: 0, by: null, pitch: 0, pv: 0, roll: 0, rv: 0, gp: 0, gr: 0, wait: 0, skT: null, drv: null, hitAt: -9, dead: false };
    B.gy = o.y; o.loose = B; this.B.push(B); if (kind === 'car') this.offLane(o); if (kind === 'actor') { o.hitT = 0; } return B;
  }
  offLane(c) { const T = this.T; for (const P of c.plan) { const a = P.cars; if (a) { const k = a.indexOf(c); if (k >= 0) { a[k] = a[a.length - 1]; a.pop(); } } } T.release(c); c.granted = null; c.chain.length = 0; c.side = c.sideV = c.sideT = 0; c.off = null; c.daze = 0; }
  // it is taken away (out of sight, or the player drives off with it)
  forget(o) {
    const B = o.loose; if (B) { o.loose = null; const i = this.B.indexOf(B); if (i >= 0) this.B.splice(i, 1); const w = this.wrecks.indexOf(B); if (w >= 0) { this.wrecks.splice(w, 1); this.T.spotGen++; } if (B.drv) this.letGo(B.drv); B.gone = true; }
    if (o.dmg) { dropSkins(o.dmg); this.hurt.delete(o); }
  }
  // ---------------------------------------------------------------- the blow
  // the player's car as a body
  own1(V) { const o = this.own || (this.own = { kind: 'drive' }); o.o = V; o.S = V.S; o.m = V.mass; o.I = V.Iz; o.x = V.x; o.y = V.y; o.z = V.z; o.yaw = V.yaw; const s = sin(V.yaw), c = cos(V.yaw); o.vx = s * V.u + c * V.w; o.vz = c * V.u - s * V.w; o.r = V.r; return o; }
  own2(V) { const o = this.own, s = sin(o.yaw), c = cos(o.yaw); V.x = o.x; V.z = o.z; V.u = o.vx * s + o.vz * c; V.w = o.vx * c - o.vz * s; V.r = o.r; }
  // who is near a point: refreshed once a frame for each that moves
  around(x, z, r, not, out) {
    const T = this.T; out.length = 0; const ok = (o) => o !== not && abs(o.x - x) < r && abs(o.z - z) < r && out.push(o);
    for (const c of T.cars) ok(c); for (const a of T.meets.actors) ok(a); for (const s of T.spotsNear(x, z, r, this._sp || (this._sp = []))) if (s !== not && !s.gone) { T.spotPose(s); out.push(s); } if (T.mine) ok(T.mine); return out;
  }
  // each step of the player's car: the others it runs into (V moves on h)
  touch(V) {
    const L = this.near; if (!L.length) return; const P = this.own1(V); let any = false;
    for (const o of L) {
      if (o.gone || o.out) continue; const B = o.loose, q = B || o, C = contact(P, q); if (!C || abs((q.y ?? P.y) - P.y) > 1.3) continue;
      if (o.ride) { this.hit(P, { o, S: o.S, x: o.x, y: o.y, z: o.z, yaw: o.yaw, vx: 0, vz: 0, r: 0, m: 1e9, I: 1e9, fixed: true }, C); any = true; continue; }
      const F = B || this.free(o); this.hit(P, F, C); any = true;
    }
    if (any) this.own2(V);
  }
  // two bodies that touch at C push each other apart and share the blow
  hit(a, b, C) {
    const nx = C.nx, nz = C.nz, x = C.x, z = C.z, ma = 1 / a.m, mb = 1 / b.m, k = 0.9 * max(0, C.d - 0.004) / (ma + mb); a.x += nx * k * ma; a.z += nz * k * ma; if (!b.fixed) { b.x -= nx * k * mb; b.z -= nz * k * mb; }
    const ax = x - a.x, az = z - a.z, bx = x - b.x, bz = z - b.z, rx = a.vx + a.r * az - b.vx - b.r * bz, rz = a.vz - a.r * ax - b.vz + b.r * bx, vn = rx * nx + rz * nz; if (vn >= 0) return 0;
    const ca = az * nx - ax * nz, cb = bz * nx - bx * nz, K = ma + mb + ca * ca / a.I + cb * cb / b.I, e = vn < -3 ? 0.08 : 0.16, J = -(1 + e) * vn / K;
    // along the contact: metal on metal
    const tx = -nz, tz = nx, vt = rx * tx + rz * tz, ta = az * tx - ax * tz, tb = bz * tx - bx * tz, Kt = ma + mb + ta * ta / a.I + tb * tb / b.I, Jt = clamp(-vt / Kt, -0.32 * J, 0.32 * J), jx = nx * J + tx * Jt, jz = nz * J + tz * Jt;
    a.vx += jx * ma; a.vz += jz * ma; a.r += (az * jx - ax * jz) / a.I; b.vx -= jx * mb; b.vz -= jz * mb; b.r -= (bz * jx - bx * jz) / b.I;
    const v = -vn, da = J * ma, db = J * mb; if (v < 0.6) return v; const tall = (q) => (q.S.h > 1.95 ? 1.15 : 0.82);
    a.brk = 1; b.brk = b.kind === 'spot' ? b.brk : 1; a.sev = max(a.sev || 0, da); b.sev = max(b.sev || 0, db); a.by = b.o; b.by = a.o; a.still = b.still = 0;
    const dx = a.vx, dz = a.vz; if (a.fixed !== true && !a.safe) this.bang(a, x, z, nx, nz, da, min(C.w, 0.95), tall(b), dx, dz); if (!b.fixed) this.bang(b, x, z, -nx, -nz, db, min(C.w, 0.95), tall(a), b.vx, b.vz);
    this.noise(x, z, v, a, b); return v;
  }
  // a body and something that does not move (vn: how fast into it, from the wall towards the car)
  wall(b, x, z, nx, nz, vn, w, y1 = 1.05) { if (vn < 1) return; b.sev = max(b.sev || 0, vn); this.bang(b, x, z, nx, nz, vn * 0.92, w, y1, b.vx || 0, b.vz || 0); }
  // the mark it leaves on b: (nx, nz) the way it was pushed, dv how hard
  bang(b, x, z, nx, nz, dv, w, y1, vx, vz) {
    if (dv < 0.7) return; const o = b.o, S = b.S, s = sin(b.yaw), c = cos(b.yaw), dx = x - b.x, dz = z - b.z, D = o.dmg || (o.dmg = newDamage()), R = dent(D, S, dx * c - dz * s, 0.55, dx * s + dz * c, nx * c - nz * s, nx * s + nz * c, dv, w, y1); this.hurt.add(o); if (!R) return;
    const m = o.m, B = this.bits, at = (l) => _v.set(l[0], l[1], l[2]).applyMatrix4(m);
    for (const l of R.lamps) { at(l); B.spray(_v.x, _v.y, _v.z, vx, vz, l[3] ? 14 : 8, l[3] ? 'glass' : 'red'); }
    if (R.lost) { B.bumper(S, o.pick.col, m, R.lost === 1 ? 1 : -1, vx, vz); this.T.sounds.push({ type: 'part', x, z, v: dv }); }
    if (R.glass) { _v.set(0, S.gh.yr - 0.25, R.glass === 1 ? S.gh.za : R.glass === 2 ? S.gh.zc : 0).applyMatrix4(m); if (R.glass === 4) _v.set(x, b.y + S.gh.yr - 0.25, z); B.spray(_v.x, _v.y, _v.z, vx, vz, 22, 'glass'); this.T.sounds.push({ type: 'glass', x, z, v: dv }); }
    if (dv > 3) { const q = o.pick.paint3 || (o.pick.paint3 = lin(o.pick.col)); B.spray(x, b.y + 0.5, z, vx, vz, min(9, floor(dv * 0.8)), q); B.spray(x, b.y + 0.45, z, vx, vz, min(16, floor(dv * 1.5)), 'black'); }
  }
  noise(x, z, v, a, b) {
    const V = this.T.drive, mine = V && (a.o === V || b.o === V); if (mine && v > 0.8) { this.jolt = max(this.jolt, min(1, v / 13)); this.jt = 0; V.hit = v; V.hitT = 0.35; }
    if (this.t - (a.hitAt || -9) < 0.22 && v < (a.hitV || 0) + 1) return; a.hitAt = b.hitAt = this.t; a.hitV = b.hitV = v; this.T.sounds.push({ type: 'crash', x, z, v }); if (v > 2.2) this.witness(x, z, v, a.o, b.o);
  }
  // people and drivers round about: a horn, heads that turn, somebody stops to look
  witness(x, z, v, a, b) {
    if (this.t - (this.wt || -9) < 4) return; this.wt = this.t; const T = this.T, N = this.g.people; let n = 0;
    for (const c of T.cars) { if (c === a || c === b || c.loose || n > 1 || abs(c.x - x) + abs(c.z - z) > 24 || rnd() < 0.5) continue; n++; c.hitT = max(c.hitT, 0.8 + rnd() * 1.5); T.sounds.push({ type: 'horn', x: c.x, z: c.z, S: c.S, long: rnd() < 0.4 }); }
    if (!N || !N.enabled) return; n = 0; let gasp = 0;
    for (const p of N.people) {
      if (p.gone || p.hit || p.ev || p.room || p.duty || hypot(p.x - x, p.z - z) > 26) continue; if (gasp < 2 && p.dist < 34 && rnd() < 0.5) { gasp++; N.sounds.push({ type: 'gasp', x: p.x, y: p.y + 1.5, z: p.z, voice: p.L.voice, pres: p.L.pres }); }
      if ((p.st === 'walk' || p.st === 'idle') && !p.grp && n < 6 && rnd() < 0.7) { n++; if (p.st === 'walk') N.idle(p, 4 + rnd() * 7); else p.t = max(p.t, 5); p.kt.phone = 0; p.yawT = atan2(x - p.x, z - p.z); p.watch = { x, z }; this.look2(p); } else if (p.st === 'chat' || p.st === 'xwait' || p.st === 'stop') { p.watch = { x, z }; this.look2(p); }
    }
  }
  look2(p) { const id = p.id; (this.lk || (this.lk = [])).push({ p, id, t: 9 + rnd() * 5 }); }

  // ---------------------------------------------------------------- the loose ones
  // one step of a loose body: its tyres on the road, then walls, then the other cars
  step(B, h, L) {
    const S = B.S, W = S.wheel, s = sin(B.yaw), c = cos(B.yaw), mu = (this.T.wet ? 0.58 : 0.82) * S.grip, cap = mu * G * h / 4, sn = sin(B.steer), cs = cos(B.steer); let vx = 0, vz = 0, r = 0;
    for (let i = 0; i < 4; i++) {
      const lx = i & 1 ? -S.wx : S.wx, lz = i < 2 ? W.zf : W.zr, dx = s * lz + c * lx, dz = c * lz - s * lx, px = B.vx + B.r * dz, pz = B.vz - B.r * dx, f0 = i < 2 ? s * cs + c * sn : s, f1 = i < 2 ? c * cs - s * sn : c, vl = px * f0 + pz * f1, vt = px * f1 - pz * f0;
      const bl = cap * max(0.015, B.brk * (B.kind === 'spot' && i < 2 && B.brk < 1 ? 0.25 : 1)), jl = clamp(-vl / 4, -bl, bl); let jt = clamp(-vt / 4 * 0.9, -cap, cap); const q = hypot(jl, jt), k = q > cap ? cap / q : 1, jx = (jl * f0 + jt * f1) * k, jz = (jl * f1 - jt * f0) * k;
      vx += jx; vz += jz; r += (dz * jx - dx * jz) * B.m / B.I;
    }
    B.vx += vx; B.vz += vz; B.r = clamp(B.r + r, -9, 9); const ox = B.x, oz = B.z, oy = B.yaw; B.x += B.vx * h; B.z += B.vz * h; B.yaw = wrapA(B.yaw + B.r * h); this.walls(B, ox, oz, oy, h);
    for (const o of L) {
      if (o.gone || o.out || o === B.o) continue; const Q = o.loose || o; if (abs((Q.y ?? B.y) - B.y) > 1.3) continue; if (o.loose && o.loose.id < B.id) continue; const C = contact(B, Q); if (!C) continue;
      if (o.ride) { this.hit(B, { o, S: o.S, x: o.x, y: o.y, z: o.z, yaw: o.yaw, vx: 0, vz: 0, r: 0, m: 1e9, I: 1e9, fixed: true }, C); continue; }
      // (a car creeping round the one that stands there does not count)
      if (!o.loose && B.st !== 'slide' && C.d < 0.12 && (o.v || 0) < 3) continue; this.hit(B, this.free(o), C);
    }
  }
  walls(B, ox, oz, oy) {
    const S = B.S, col = this.col, R = S.hw + 0.02, z0 = S.zMin + R * 0.9, z1 = S.zMax - R * 0.9, feet = B.y + 0.14, hg = max(1.1, S.h - 0.25), f0 = sin(B.yaw), f1 = cos(B.yaw), p = this._p || (this._p = { x: 0, z: 0 }), v = hypot(B.vx, B.vz); if (v + abs(B.r) < 0.02) return;
    let cx = 0, cz = 0, n = 0, best = 0, nx = 0, nz = 0, hx = 0, hz = 0, hc = null; col.skipCars = true; col.withBodies = v > 0.8; col.hitBody = null; col.hitCol = null; let body = null;
    for (const lz of [z0, (z0 + z1) / 2, z1]) { const px = B.x + f0 * lz, pz = B.z + f1 * lz; p.x = px; p.z = pz; col.pushOut(p, feet, hg, R, 0.2); const dx = p.x - px, dz = p.z - pz, d = hypot(dx, dz); if (d > 1e-4) { cx += dx; cz += dz; n++; if (d > best) { best = d; nx = dx / d; nz = dz / d; hx = px - B.x; hz = pz - B.z; hc = col.hitCol; body = col.hitBody; } } }
    col.skipCars = false; col.withBodies = false; col.hitBody = null;
    // a drop, or water
    const fw = B.vx * f0 + B.vz * f1 >= 0 ? S.zMax - 0.2 : S.zMin + 0.2, g = col.groundAt(B.x + f0 * fw, B.z + f1 * fw, B.y + 0.5); if (g < B.y - 1 || !isFinite(g)) { B.x = ox; B.z = oz; B.yaw = oy; B.vx *= -0.15; B.vz *= -0.15; B.r *= 0.2; return; }
    if (!n) return; if (best > 0.6) { B.x = ox; B.z = oz; B.yaw = oy; } else { B.x += cx / n; B.z += cz / n; } const vn = B.vx * nx + B.vz * nz; if (vn >= 0) return;
    if (body) { const N = this.g.people; if (N && typeof body.sp !== 'string' && body.kt && v > 1.5) { if (!N.knock(body, -nx, -nz, min(5, v), B)) N.bumped && N.bumped(body, { x: B.x, z: B.z, yaw: atan2(B.vx, B.vz), u: v, S }); } return; }
    const px = hx - nx * R, pz = hz - nz * R, ca = pz * nx - px * nz, K = 1 / B.m + ca * ca / B.I, J = -1.14 * vn / K, tx = -nz, tz = nx, vt = B.vx * tx + B.vz * tz, Jt = clamp(-vt * B.m * 0.5, -0.3 * J, 0.3 * J), jx = nx * J + tx * Jt, jz = nz * J + tz * Jt; B.vx += jx / B.m; B.vz += jz / B.m; B.r += (pz * jx - px * jz) / B.I;
    if (vn < -1) { this.wall(B, B.x + px, B.z + pz, nx, nz, J / B.m, wide(hc, nx, nz, S)); this.noise(B.x + px, B.z + pz, -vn, B, B); }
  }
  // the ground under it, the body on its springs; then its owner takes over the place
  settle(B, dt) {
    const S = B.S, W = S.wheel, col = this.col, f0 = sin(B.yaw), f1 = cos(B.yaw), g = (z) => { const y = col.groundAt(B.x + f0 * z, B.z + f1 * z, B.y + 0.45, 0.12); return isFinite(y) && y > B.y - 1.5 ? y : B.y; }, a = g(W.zf), b = g(W.zr), t = -W.zr / (W.zf - W.zr), y = b + (a - b) * t, k = 1 - Math.exp(-dt * 16);
    B.y += (y - B.y) * k; B.gp += (-atan2(a - b, W.zf - W.zr) - B.gp) * k; const ax = (B.vx - (B.px ?? B.vx)) / max(dt, 1e-3), az = (B.vz - (B.pz ?? B.vz)) / max(dt, 1e-3); B.px = B.vx; B.pz = B.vz;
    // (thrown about by the blow, then rocking on the springs)
    const al = clamp(ax * f0 + az * f1, -60, 60), at = clamp(ax * f1 - az * f0, -60, 60); B.pv += (-B.pitch * 95 - B.pv * 9 - al * 0.55) * dt; B.pitch = clamp(B.pitch + B.pv * dt, -0.09, 0.09); B.rv += (-B.roll * 95 - B.rv * 9 + at * 0.75) * dt; B.roll = clamp(B.roll + B.rv * dt, -0.13, 0.13); B.steer *= Math.exp(-dt * 0.6);
    const o = B.o, vl = B.vx * f0 + B.vz * f1; o.x = B.x; o.z = B.z; o.yaw = B.yaw;
    if (B.kind === 'mine') { o.y = B.y; o.pitchG = B.gp; o.rollG = 0; o.pitch = B.gp + B.pitch; o.roll = B.roll; o.wy = null; o.place(); return; }
    const mw = B.kind === 'spot' ? o.mw || (o.mw = new THREE.Matrix4()) : o.mw, m = o.m; mw.makeRotationFromEuler(_e.set(B.gp, B.yaw, 0, 'YXZ')).setPosition(B.x, B.y, B.z); m.makeRotationFromEuler(_e.set(B.gp + B.pitch, B.yaw, B.roll, 'YXZ')).setPosition(B.x, B.y, B.z); o.y = B.y;
    if (B.kind === 'spot') { if (o.colsIn) { col._remove(o.col); col._insert(this.T.capsule({ S, x: B.x, y: B.y, z: B.z, fx: f0, fz: f1 }, [o.col])); } else this.T.capsule({ S, x: B.x, y: B.y, z: B.z, fx: f0, fz: f1 }, [o.col]); return; }
    o.fx = f0; o.fz = f1; o.v = abs(vl) < 0.05 ? 0 : max(0, vl); o.steer = B.steer; o.accNow = 0; o.yawRate = B.r; o.braking = true; if (B.brk < 0.9) { o.spin = (o.spin + vl * dt / W.r) % TAU; if (o.spinR !== undefined) o.spinR = o.spin; } o.skid = hypot(B.vx, B.vz) > 1.5 ? min(1, abs(B.vx * f1 - B.vz * f0) * 0.2 + 0.4) : 0;
    if (o.off) o.off = null; o.beta = 0;
  }

  // ---------------------------------------------------------------- every frame
  // before the traffic: the player's surroundings, the loose cars, the people
  update(dt) {
    const T = this.T, V = T.drive, P = this.g.player.pos; this.t += dt; if (V) this.around(V.x, V.z, 13, V, this.near); else this.near.length = 0;
    let id = 0; for (const B of this.B) B.id = id++; const act = this.B.filter((B) => B.st === 'slide'), n = max(1, Math.ceil(dt / H)), h = dt / n;
    for (const B of act) { B.L = this.around(B.x, B.z, 13, B.o, B.L || []); }
    if (act.length) for (let i = 0; i < n; i++) for (const B of act) if (!B.gone) this.step(B, h, B.L);
    for (const B of act) if (!B.gone) this.settle(B, dt);
    for (const B of this.B.slice()) if (!B.gone) this.after(B, dt, P);
    for (let i = this.out.length - 1; i >= 0; i--) this.person(this.out[i], dt, i); if (this.lk) for (let i = this.lk.length - 1; i >= 0; i--) { const q = this.lk[i]; if ((q.t -= dt) > 0) continue; if (q.p.id === q.id && !q.p.fan && !q.p.ev) q.p.watch = null; this.lk.splice(i, 1); }
    for (let i = this.alarms.length - 1; i >= 0; i--) { const s = this.alarms[i]; if (s.gone || (s.alarm -= dt) <= 0) { s.alarm = 0; this.alarms.splice(i, 1); continue; } if ((s.beep = (s.beep || 0) - dt) <= 0) { s.beep = 0.8; T.sounds.push({ type: 'alarm', x: s.x, z: s.z, S: s.S }); } }
    this.careless(dt, P); this.smoke(dt); this.bits.update(dt, P.x, P.z); if (this.jolt > 0) { this.jt += dt; if (this.jt > 0.7) this.jolt = 0; }
  }
  // the engine steams after a bad one
  smoke(dt) {
    if ((this.sm = (this.sm || 0) - dt) > 0) return; this.sm = 0.12; const c = this.g.camera.position, Y = this.T.tyres;
    for (const o of this.hurt) { if (o.gone || o.out) { this.hurt.delete(o); continue; } const D = o.dmg; if (!D || D.e < 0.42 || !o.m || abs(o.x - c.x) + abs(o.z - c.z) > 120 || rnd() > D.e * 0.8 || Y.puffs.length > 300) continue; const S = o.S, z = /[mR]/.test(S.drv) ? S.zMin + 0.7 : S.zMax - 0.6; _v.set((rnd() - 0.5) * 0.8, 0.95 - S.low, z).applyMatrix4(o.m); Y.puffs.push({ c: null, x: _v.x, y: _v.y, z: _v.z, vx: (rnd() - 0.5) * 0.3, vy: 0.7 + rnd() * 0.6, vz: (rnd() - 0.5) * 0.3, t: 0, life: 1.8 + rnd() * 1.6, s: 0.2 + rnd() * 0.15, a: 0.16 + D.e * 0.2, r: rnd() * 6 }); }
  }
  after(B, dt, P) {
    const o = B.o, T = this.T, v = hypot(B.vx, B.vz) + abs(B.r); B.t += dt;
    if (B.st === 'slide') {
      // the tyres scream while it slides
      const sl = abs(B.vx * cos(B.yaw) - B.vz * sin(B.yaw)); if ((sl > 1 || B.brk > 0.9 && v > 2.5) && B.kind !== 'mine') { const tr = B.skT || (B.skT = { last: [null, null, null, null], emit: 0 }); T.tyres.trail(tr, B.S, o.mw || o.m, min(1, sl * 0.25 + 0.3), min(1, sl * 0.25 + 0.3), B.vx, B.vz, dt, U.uWet.value, 0.35); }
      if (v < 0.12) B.still += dt; else B.still = 0; if (B.still < 0.25) return; B.vx = B.vz = B.r = 0; B.pitch = B.roll = 0; this.settle(B, 0.2); B.st = 'stand'; B.t = 0;
      if (B.kind === 'spot') { this.reseat(B); return; } if (B.kind === 'mine') { this.end(B); return; }
      const car = o, D = o.dmg, racing = !!(car.keep || car.rush || B.kind === 'actor' && car.role === 'leave'); B.dead = !racing && (D && D.e > 0.75 || B.sev > 8.5); B.wait = racing ? 0.5 + rnd() * 0.5 : B.sev < 1.6 ? 1.2 + rnd() * 1.6 : B.sev < 3 ? 3 + rnd() * 3 : 9 + rnd() * 9;
      B.hard = !racing && B.sev >= 2.6; if (B.sev > 1.2 && !racing) T.sounds.push({ type: 'horn', x: o.x, z: o.z, S: o.S, long: true }); return;
    }
    if (B.kind === 'actor') { if (B.t > B.wait + 1.5) this.backTo(B); return; }
    // the driver gets out
    if (B.hard && !B.asked && B.t > 0.9) { B.asked = true; const q = this.stepOut(B, P); if (q) B.drv = q; }
    if (B.drv) { B.wait = max(B.wait, B.t + 1); if (B.st === 'stand' && B.t > 4) this.stay(B); if (!B.drv) B.t = B.wait; return; }
    if (B.t < B.wait) return;
    if (!B.dead && this.rejoin(B)) return; B.wait = B.t + 1.5; if (B.t > 5) this.stay(B);
    // (towed away when nobody is looking)
    if (B.t > (B.dead ? 45 : 25)) { const i = T.cars.indexOf(o); if (i >= 0 && !T.inView(o.x, o.y, o.z, 4) && hypot(o.x - P.x, o.z - P.z) > 35) { T.removeCar(i); } }
  }
  // it is going to stand here for a while: the others go round it
  stay(B) { if (B.wreck || B.kind !== 'car') return; B.wreck = true; this.wrecks.push(B); this.T.spotGen++; }
  end(B) { const i = this.B.indexOf(B); if (i >= 0) this.B.splice(i, 1); B.o.loose = null; B.gone = true; const w = this.wrecks.indexOf(B); if (w >= 0) { this.wrecks.splice(w, 1); this.T.spotGen++; } }
  // a parked car that was pushed stands where it was pushed to now
  reseat(B) {
    const s = B.o, T = this.T; if (!s.gone) { const cell = (floor(s.x / 32) + 2048) * 4096 + floor(s.z / 32) + 2048; if (cell !== s.cell) { const a = T.spotGrid.get(s.cell); if (a) { const i = a.indexOf(s); if (i >= 0) { a[i] = a[a.length - 1]; a.pop(); } } s.cell = cell; let q = T.spotGrid.get(cell); if (!q) T.spotGrid.set(cell, (q = [])); q.push(s); } T.spotGen++; T.nearT = 0; s.moved = true; if (B.sev > 1 && (s.seed * 7 + s.kind.length) % 5 < 2 && !(s.alarm > 0) && !s.S.D.old) { s.alarm = 9 + rnd() * 6; this.alarms.push(s); } }
    this.end(B);
  }
  // back into the lane it came from: from where it stands, over to its way, the nose first
  rejoin(B) {
    const c = B.o, T = this.T, plan = c.plan; if (!plan.length) return false; const W = c.S.wheel; let bs = 4.6 + (c.rush || c.keep ? 4 : 0), bd = null; T.extend(c); for (let d = -min(c.s, 14); d < 46; d += 0.8) { T.planAt(c, d, PC); const e = hypot(PC.x - c.x, PC.z - c.z) + 3 * max(0, abs(wrapA(atan2(PC.dx, PC.dz) - c.yaw)) - 0.35); if (e < bs) { bs = e; bd = d; } }
    if (bd === null) return false; T.planAt(c, bd, PC); if (abs(wrapA(atan2(PC.dx, PC.dz) - c.yaw)) > 1.3) return false;
    // (nobody in the way in that lane)
    const R = plan[PC.k]; for (const o of T.cars) if (o !== c && !o.loose && o.plan[o.pi] === R && abs(o.s - PC.ps) < c.S.hl + o.S.hl + 1.2) return false; for (const o of T.cars) if (o !== c && !o.loose && hypot(o.x - c.x, o.z - c.z) < 9) { const q = contact(c, o, 0.1); if (q) return false; }
    const occ = plan[c.pi].cars || (plan[c.pi].cars = []); occ.push(c); if (bd < 0) c.s = max(0, c.s + bd); else T.advance(c, bd); const N = plan[c.pi]; if (N.conn) T.reserve(c, N, 1); c.v = 0; c.stuckT = 0; c.hitT = 0; c.beta = 0; c.side = c.sideT = c.sideV = 0; c.passing = null; c.braking = false; c.ind = 0; const x = c.x, z = c.z, yaw = c.yaw, s = sin(yaw), k = cos(yaw); this.end(B); T.spotGen++;
    T.planAt(c, W.zf, PF); T.planAt(c, W.zr, PR); const lf = T.latOn(plan, PF.k, PF.ps), lr = T.latOn(plan, PR.k, PR.ps), o = { fx: x + s * W.zf - (PF.x - PF.dz * lf), fz: z + k * W.zf - (PF.z + PF.dx * lf), rx: x + s * W.zr - (PR.x - PR.dz * lr), rz: z + k * W.zr - (PR.z + PR.dx * lr), d: 0, L: 0 }; o.L = 6 + 3.4 * max(hypot(o.fx, o.fz), hypot(o.rx, o.rz)); c.off = o; T.place(c, 0); return true;
  }
  // one of a meet: back on to its path, or it stays where it is
  backTo(B) {
    const a = B.o, W = a.S.wheel; if (B.dead || (a.dmg && a.dmg.e > 0.6)) { a.path = null; a.role = 'wreck'; a.v = 0; a.yaw0 = B.yaw; a.beta = 0; a.gy = B.y; this.end(B); return; }
    if (!a.path) { a.yaw0 = B.yaw; a.gy = B.y; this.end(B); return; } let bs = 7, bd = null; for (let d = -10; d < 40; d += 0.8) { const s = a.path.closed ? a.path.wrap(a.s + d) : a.s + d; if (!a.path.closed && (s < 0 || s > a.path.total)) continue; a.path.at(s, PC); const e = hypot(PC.x - a.x, PC.z - a.z) + 3 * max(0, abs(wrapA(atan2(PC.dx, PC.dz) - a.yaw)) - 0.4); if (e < bs) { bs = e; bd = s; } }
    if (bd === null) { a.path = null; a.role = 'wreck'; a.v = 0; a.yaw0 = B.yaw; a.beta = 0; a.gy = B.y; this.end(B); return; }
    a.s = bd; a.v = 0; a.beta = 0; const s = sin(a.yaw), k = cos(a.yaw); a.path.at(bd + W.zf, PF); a.path.at(bd + W.zr, PR); a.off = { fx: a.x + s * W.zf - PF.x, fz: a.z + k * W.zf - PF.z, rx: a.x + s * W.zr - PR.x, rz: a.z + k * W.zr - PR.z, d: 0, L: 0 }; a.off.L = 6 + 3 * max(hypot(a.off.fx, a.off.fz), hypot(a.off.rx, a.off.rz)); this.end(B);
  }
  // the way from where it stood to its lane: o.d metres driven, for the axle points p (front), q
  static ease(o, dt, v, p, q) { o.d += v * dt; const a = 1 - smooth(o.d / (o.L * 0.72)), b = 1 - smooth(o.d / o.L); p.x += o.fx * a; p.z += o.fz * a; q.x += o.rx * b; q.z += o.rz * b; return o.d < o.L; }

  // ---------------------------------------------------------------- somebody is not looking
  careless(dt, P) {
    if (!this.g.started || (this.wait -= dt * (this.T.rain > 0.3 ? 2 : 1)) > 0 || (this.look -= dt) > 0) return; this.look = 0.3; const S = this.g.story; if (S && (S.D && S.D.on || S.active)) return; if (this.B.length > 2) return;
    for (const c of this.T.cars) {
      const L = c.lead; if (!L || L.loose || c.loose || c.keep || c.rush || c.ride || L.ride || L.keep || c.v < 6 || c.off || c.plan[c.pi].conn) continue; const d = hypot(c.x - P.x, c.z - P.z); if (d < 22 || d > 130) continue; const gap = c.leadD - c.S.zMax + L.S.zMin; if (gap > c.v * 1.5 + 2 || gap < 1.5 || L.v > c.v * 0.55) continue;
      c.daze = min(2.6, gap / max(2, c.v - L.v) + 0.35); this.wait = 200 + rnd() * 260; return;
    }
  }
  // a car whose driver looks at something else: straight on (from system.js), into whatever is there
  dazed(c, dt) {
    c.daze -= dt; if (c.daze <= 0) return; const L = this.around(c.x, c.z, 12, c, this._dz || (this._dz = [])); for (const o of L) { if (o.ride || o.gone) continue; const Q = o.loose || o; if (abs((Q.y ?? c.y) - c.y) > 1.3 || !contact(c, Q)) continue; const A = this.free(c), B = this.free(o), C = contact(A, B); if (C) this.hit(A, B, C); return; }
  }

  // ---------------------------------------------------------------- the drivers
  // out of the car at the driver's door, somebody of flesh and blood; null where there is no room
  stepOut(B, P) {
    const N = this.g.people, o = B.o; if (!N || !N.enabled || hypot(o.x - P.x, o.z - P.z) > 75 || this.out.length > 5 || (this.g.interiors && this.g.interiors.indoorK > 0.5) || N.people.length > (N.cap || 60) + 40) return null; const S = o.S, zc = (S.door[0] + S.door[1]) / 2 - 0.1, at = (x, z) => { _v.set(x, 0, z).applyMatrix4(o.mw); return [_v.x, _v.z]; };
    const [dx, dz] = at(-(S.hw + 0.55), zc), y = N.nav.stand(dx, dz, o.y, 0.6, 0.6, 0.2); if (y === null) return null; const [sx, sz] = at(S.drvX, zc - 0.1), p = N.make(null, sx, sz, 'mixed', null, { free: true }); p.x = sx; p.z = sz; p.y = o.y + S.floor; p.yaw = p.yawT = o.yaw; p.ev = p.fan = this; p.st = 'act'; p.t = 1e9; p.v = 0; p.kt.walk = p.k.walk = 0; p.kt.carry = p.k.carry = 0; p.kt.umb = p.k.umb = 0; p.kt.pockets = 0; p.kt.sit = p.k.sit = 1; p.seat = S.seatH; p.A = { rt: 9, opts: null }; this.T.sounds.push({ type: 'doorOpen', x: dx, z: dz });
    // round the car to where it was hit
    const D = o.dmg, W = [[dx, dz]]; let h = null; if (D) for (const q of D.hits) if (!h || q.d > h.d) h = q; const side = h ? (abs(h.nz) > 0.7 ? 0 : -sign(h.nx)) : -1, end = h ? sign(h.z || 1) : 1, off = 0.75; let lx = 0, lz = 0;
    if (h && side >= 0) { const e = side ? sign(h.z - 0.3 || 1) : end; W.push(at(-(S.hw + off), e > 0 ? S.zMax + 0.55 : S.zMin - 0.55)); if (side) { W.push(at(S.hw + off, e > 0 ? S.zMax + 0.55 : S.zMin - 0.55)); W.push(at(S.hw + off, clamp(h.z, S.zMin, S.zMax))); } else W.push(at(clamp(h.x, -0.4, 0.4), e > 0 ? S.zMax + off : S.zMin - off)); } else if (h) W.push(at(-(S.hw + off), clamp(h.z, S.zMin, S.zMax)));
    if (h) { [lx, lz] = at(h.x, h.z); } else [lx, lz] = at(0, 0); const q = { p, id: p.id, B, st: 'rise', t: 0, W, i: 0, lx, lz, d: [dx, dz], seat: [sx, sz], y0: y, calls: 0 }; this.out.push(q); return q;
  }
  go(p, x, z, v, dt) {
    const N = this.g.people, dx = x - p.x, dz = z - p.z, d = hypot(dx, dz), T = d < 0.1 ? 0 : min(v, 0.25 + d * 2.6); p.v += clamp(T - p.v, -7 * dt, 5 * dt); if (T === 0 && p.v < 0.3) p.v = 0; const m = min(d, p.v * dt); p.vx = p.vz = 0; if (d < 1e-3 || m <= 0) return d;
    let nx = p.x + dx / d * m, nz = p.z + dz / d * m; const P = this.g.player.pos, ex = nx - P.x, ez = nz - P.z, e = hypot(ex, ez); if (e < 0.55 && e > 1e-3) { nx += ex / e * (0.55 - e); nz += ez / e * (0.55 - e); } p.vx = (nx - p.x) / dt; p.vz = (nz - p.z) / dt; p.x = nx; p.z = nz; if (p.v > 0.3) p.yawT = atan2(dx, dz); const g = N.col.groundAt(nx, nz, p.y + 0.45); if (g > p.y - 0.8) p.y += (g - p.y) * min(1, dt * 14); return d - m;
  }
  // what the driver does by turns
  person(q, dt, i) {
    const p = q.p, B = q.B, o = B.o, N = this.g.people, P = this.g.player.pos; if (p.gone || p.id !== q.id || p.ev !== this || B.gone) { this.out.splice(i, 1); if (B.drv === q) B.drv = null; if (!p.gone && p.id === q.id && p.ev === this) { p.ev = p.fan = null; p.watch = null; N.exitTo(p); } return; } if (p.hit) return; if (p.st !== 'act') { this.letGo(q); this.out.splice(i, 1); return; }
    q.t += dt; const V = this.T.drive || this.T.mine, you = V && (B.by === V || (V.lastBy === o)), near = hypot(P.x - p.x, P.z - p.z);
    switch (q.st) {
      case 'rise': { const k = smooth((q.t - 0.25) / 0.9); if (q.t > 0.35) p.kt.sit = 0; p.x = q.seat[0] + (q.d[0] - q.seat[0]) * k; p.z = q.seat[1] + (q.d[1] - q.seat[1]) * k; p.y = o.y + o.S.floor + (q.y0 - o.y - o.S.floor) * k; if (q.t > 0.35) p.yawT = atan2(q.d[0] - q.seat[0], q.d[1] - q.seat[1]); if (q.t > 1.35) { q.st = 'walk'; q.t = 0; q.i = 1; this.T.sounds.push({ type: 'doorClose', x: p.x, z: p.z }); if (you && near < 26) N.says(p, 'car'); } break; }
      case 'walk': { const w = q.W[q.i]; if (!w) { q.st = 'look'; q.t = 0; p.v = 0; break; } if (this.go(p, w[0], w[1], 1.45, dt) < 0.15 || q.t > 6) { q.i++; q.t = 0; } break; }
      case 'look': p.v = 0; p.vx = p.vz = 0; p.yawT = atan2(q.lx - p.x, q.lz - p.z); p.lookTo = [0, -0.55]; p.lookT = 1; if (q.t > 1 && !q.said) { q.said = 1; if (rnd() < 0.5) p.kt.pockets = 0; } if (q.t > 2.8 + q.id % 3) { q.st = you && near < 14 ? 'you' : 'call'; q.t = 0; q.for = 7 + rnd() * 7; } break;
      case 'you': p.yawT = atan2(P.x - p.x, P.z - p.z); p.lookTo = [0, 0]; p.lookT = 1; p.kt.talk = q.t < 4 ? 1 : 0; if (!q.told) { q.told = 1; N.says(p, 'knock'); } if (q.t > 5 || near > 16) { p.kt.talk = 0; q.st = 'call'; q.t = 0; } break;
      case 'call': { p.kt.call = 1; N.syncPhone(p); if ((q.turn = (q.turn || 0) - dt) <= 0) { q.turn = 3 + rnd() * 3; p.yawT = rnd() < 0.5 ? atan2(q.lx - p.x, q.lz - p.z) : p.yaw + (rnd() - 0.5) * 2; } if (q.t > q.for) { p.kt.call = 0; N.syncPhone(p); if (B.dead) { q.st = 'wait'; q.t = 0; q.for = 14 + rnd() * 20; } else { q.st = 'back'; q.t = 0; q.i = q.W.length - 2; } } break; }
      case 'wait': if ((q.turn = (q.turn || 0) - dt) <= 0) { q.turn = 4 + rnd() * 5; p.yawT = rnd() < 0.6 ? atan2(q.lx - p.x, q.lz - p.z) : p.yaw + (rnd() - 0.5) * 2.4; p.kt.phone = rnd() < 0.4 ? 1 : 0; } if (q.t > q.for) { p.kt.phone = 0; q.st = 'call'; q.t = 0; q.for = 8 + rnd() * 8; } break;
      case 'back': { const w = q.i >= 0 ? q.W[q.i] : null; if (!w) { q.st = 'in'; q.t = 0; this.T.sounds.push({ type: 'doorOpen', x: p.x, z: p.z }); break; } if (this.go(p, w[0], w[1], 1.5, dt) < 0.15 || q.t > 6) { q.i--; q.t = 0; } break; }
      case 'in': { const k = smooth(q.t / 0.9); p.kt.sit = q.t > 0.15 ? 1 : 0; p.seat = o.S.seatH; p.yawT = o.yaw; p.x = q.d[0] + (q.seat[0] - q.d[0]) * k; p.z = q.d[1] + (q.seat[1] - q.d[1]) * k; p.y = q.y0 + (o.y + o.S.floor - q.y0) * k; if (q.t > 1.1) { this.T.sounds.push({ type: 'doorClose', x: o.x, z: o.z }); p.ev = p.fan = null; N.remove(p); this.out.splice(i, 1); B.drv = null; B.t = B.wait = 10; } break; }
    }
  }
  letGo(q) { const p = q.p, N = this.g.people; q.B.drv = null; if (p.gone || p.id !== q.id || p.ev !== this) return; p.ev = p.fan = null; p.kt.sit = p.kt.call = p.kt.phone = p.kt.talk = 0; p.watch = null; const i = this.out.indexOf(q); if (i >= 0) this.out.splice(i, 1); if (q.st === 'rise' || q.st === 'in') N.remove(p); else if (p.st === 'act') N.exitTo(p); }

  // ---------------------------------------------------------------- drawing
  // the body of a damaged car: its bent copy (near by only)
  body(o, geo, q) { return q < 2 && o.dmg && o.dmg.n ? skin(o.dmg, o.S, geo, this.t) : geo; }
  rig(o, R) { if (o.dmg && o.dmg.n) bendRig(o.dmg, o.S, R, this.t); else if (R.bent) { unbendRig(R); this.T.dressRig(R, R.M); } }
  // (after the cars: crazed panes)
  present(cx, cz) { this.bits.frame(); const day = 1 - U.uNight.value; for (const o of this.hurt) { const D = o.dmg; if (D && D.glass && o.m && (o.body || o.rig) && hypot(o.x - cx, o.z - cz) < 42) this.bits.panes(D, o.S, o.m, day); } }
  // the camera is thrown about for a moment
  shake(cam) { if (!(this.jolt > 0)) return; const k = this.jolt * Math.exp(-this.jt * 6.5), t = this.jt * 40; cam.position.x += sin(t * 1.3) * 0.11 * k; cam.position.y += sin(t * 1.7 + 1) * 0.12 * k; cam.position.z += sin(t * 1.1 + 2) * 0.11 * k; cam.rotation.z += sin(t * 1.2) * 0.028 * k; cam.rotation.x += sin(t * 1.5 + 2) * 0.02 * k; }
}
const lin = (h) => { const v = parseInt(h.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255].map((c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); };
// half how wide the thing is that stopped a car (a pole, or a wall)
export function wide(c, nx, nz, S) { if (!c) return S.hw * 0.8; const w = (c.x1 - c.x0) / 2 * abs(nz) + (c.z1 - c.z0) / 2 * abs(nx); return clamp(w, 0.08, S.hw * 0.95); }
