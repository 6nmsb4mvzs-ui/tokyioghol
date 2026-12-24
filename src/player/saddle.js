// Somebody on a bicycle or a scooter: the hands closed round the grips as the bars turn, the balls
// of the feet on the pedals as they go round (or the soles on the floor of the scooter), the back
// bent as far as the reach to the bars asks, a foot down at a stop; and the way on and off it: a
// step up to it, a hand on the bars, one leg over, down onto the saddle. All of it is worked out
// from where the bike's own parts are in the world (world/cycles.js), so nothing floats.
import * as THREE from 'three';
import { SCALE, HIP_Y, THIGH, SHIN, ANKLE, BALL, UPPER, FORE, SHOULDER, LEG_J, chestFrame, handFrame, armIKRoot, qE, clamp, lerp, sstep, damp } from './ik.js';
import { HOLD, gripOf } from '../story/grips.js';

const { sin, cos, min, max, sqrt, abs, PI, hypot, atan2 } = Math;
HOLD.grip = { k: 'b', r: 0.0205, u: 'y', n: 'z' };
const REACH = (THIGH + SHIN) * 0.985, UPV = new THREE.Vector3(0, 1, 0);
const _i = new THREE.Matrix4(), _r = new THREE.Matrix4(), _q = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _s = new THREE.Vector3(), _t = new THREE.Vector3(), _p = new THREE.Vector3(), _hp = new THREE.Vector3(), _hq = new THREE.Quaternion(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _m = new THREE.Matrix4();
const F = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), G = new THREE.Vector3();

export class Saddle {
  constructor(sys) { this.sys = sys; this.c = null; this.k = 1; this.sd = -1; this.to = null; this.lean = 0; this.nose = 0; this.up = 0; this.t = 0; this.fing = [null, null]; this.gr = [0, 1].map((i) => { const g = gripOf('grip', i); return { k: 1, f: g.f, t: g.t, p: g.p }; }); this.look = 0; }
  start(c) { this.c = c; this.k = 0; this.to = null; this.up = 0; this.fit(c); this.sys.g.player.anim.rider = this; }
  end() { this.c = null; }
  // how far the back bends so that the hands reach the grips with the elbows a little bent
  fit(c) {
    const M = c.M, S = SCALE, hy = M.seat[1] + 0.09 * S, dx = M.grip[0] - M.seat[0], dy = M.grip[1] - hy; let a = 0.05;
    for (; a < 1.05; a += 0.02) { const L = (0.27 + 0.155) * S, sx = sin(a) * L, sy = cos(a) * L, w = hypot(dx - sx - 0.03, dy - sy, M.grip[2] - SHOULDER[1].x * S); if (w < (UPPER + FORE + 0.05) * S * (c.moto ? 0.9 : c.kind === 'mama' ? 0.94 : 0.95)) break; }
    this.bend = a; this.hy = hy; this.leg = 0;
  }
  // where the rider stands in the world: the point of the ground below the saddle (or beside it)
  place(dt) {
    const c = this.c; if (!c) return; const g = this.sys.g, P = g.player, A = P.anim, k = this.k, on = this.over = sstep(0.2, 0.86, k); this.t += dt;
    c.at(c.M.seat[0], 0, 0, _p); const q = this.sys.seq, s = this.to || (q && q.s); if (k < 1 && s) { P.pos.set(lerp(s.x, _p.x, on), lerp(s.y, _p.y, on), lerp(s.z, _p.z, on)); } else P.pos.copy(_p);
    P.facing = c.yaw; P.vel.set(0, 0, 0); this.lean = c.lean * on; this.nose = -c.pitch * on; A.lean = this.lean;
    this.up = damp(this.up, c.hard && c.push > 0 && c.u < 7.5 ? 1 : 0, 5, dt);
  }
  // the world as the figure sees it (its root: anim.js apply)
  root(P) {
    const p = P.pos; _r.compose(_p.set(p.x, p.y, p.z), _q.setFromAxisAngle(UPV, P.facing).multiply(qE(_qb, this.nose, 0, this.lean)), _s.set(SCALE, SCALE, SCALE)); return _i.copy(_r).invert();
  }
  tilt(q) { return qE(q, this.nose, 0, this.lean); }
  pose(P, t) {
    const c = this.c; if (!c) return; const pl = this.sys.g.player, M = c.M, k = this.k, sd = this.sd, on = this.over, col = this.sys.g.collision, I = this.root(pl), out = sstep(0.8, 1, k), at = (x, y, z, o) => c.at(x, y, z, o).applyMatrix4(I);
    const ph = c.crank, ped = !c.moto && c.push > 0 ? min(1, abs(c.u) / 1.2) : 0; this.pk = damp(this.pk || 0, ped, 6, 1 / 60);
    // --- the hips: beside the bike, over it, on the saddle; up off it when standing on the pedals
    at(M.seat[0], this.hy, 0, _a); const st = this.up, side = sd < 0 ? 1 : -1;      // (sd < 0: he comes from its left; +x is his left)
    const down = c.foot * out, slide = c.moto ? 0 : 0.03 * down; let hx = _a.x, hy = _a.y + sin(ph * 2) * 0.004 * this.pk, hz = _a.z + slide;
    if (st > 0.01) { hx += sin(ph + 0.5) * 0.022 * st; hy += (0.09 + 0.02 * cos(ph * 2)) * st; hz += 0.2 * st; }
    const rise = sin(PI * clamp((k - 0.2) / 0.7, 0, 1)); if (k < 1) { const y0 = HIP_Y - 0.03; hx = lerp(0, hx, on); hy = lerp(y0, hy, on) + rise * 0.035 * (1 - st); hz = lerp(-0.02, hz, on); }
    P.hx = hx; P.hy = hy - HIP_Y; P.hz = hz;
    const total = this.bend + st * 0.22 + (k < 1 ? rise * 0.16 : 0), b = lerp(0.28, total, on), sw = sin(ph) * this.pk;
    P.hrx = b * 0.42; P.sx = b * 0.36; P.cx = b * 0.22; P.nx = -b * 0.42; P.ex = -b * 0.4 + 0.03; P.hrz = sw * 0.035 + (c.foot * out * (c.moto ? 0.05 : 0.09)) * 1 + rise * side * -0.12; P.sz = -P.hrz * 0.7 - sw * 0.02; P.cz = -P.hrz * 0.2;
    P.hry = c.steer * 0.05; P.sy = c.steer * 0.18; P.cy = c.steer * 0.16; P.ny = clamp(c.steer * 0.35, -0.35, 0.35); P.ey = clamp(c.steer * 0.35 + c.r * 0.12, -0.4, 0.4);
    // (the head stays level in a bend)
    P.nz = -this.lean * 0.42 - P.hrz * 0.1; P.ez = -this.lean * 0.4;
    P.k0 = P.k1 = c.moto ? 0.2 : 0.1; P.u0y = P.u1y = 0; P.u0z = P.u1z = 0.006;
    // --- the feet
    qE(_hq, P.hrx, P.hry, P.hrz);
    for (const i of [0, 1]) {
      const s = i ? 1 : -1, z = -s; let x, y, w, p, yaw = s * 0.08;                                     // (i 1: his left foot, the bike's -z)
      if (c.pd) { const q = c.pd[1 - i], a = atan2(q.y - M.bb[1], q.x - M.bb[0]); p = 0.17 - 0.17 * cos(a) + 0.05 * sin(a) - st * 0.02; at(q.x, q.y + 0.013, q.z, _b); }
      else { p = -0.02; const f = M.floor; at(f[0] + (i ? 0.02 : -0.015), f[1], z * f[2], _b); yaw = s * 0.12; }
      x = _b.x; y = _b.y + ANKLE * cos(p) + BALL * sin(p); w = _b.z + ANKLE * sin(p) - BALL * cos(p);
      // a foot on the road at a stop (his left), as flat as the leg is long
      const gd = i ? c.foot * out : 0;
      if (gd > 0.001) {
        const o = this.ground(c, I, 1, c.moto ? 0.2 : 0.16); hipJ(P, i, G); let q = 0; for (; q < 0.95; q += 0.05) { const ay = o.y + ANKLE * cos(q) + BALL * sin(q), az = o.z + ANKLE * sin(q) - BALL * cos(q); if (hypot(o.x - G.x, ay - G.y, az - G.z) < REACH) break; }
        const g = sstep(0, 1, gd), ar = sin(PI * g); x = lerp(x, o.x, g) + ar * 0.05; y = lerp(y, o.y + ANKLE * cos(q) + BALL * sin(q), g) + ar * 0.02; w = lerp(w, o.z + ANKLE * sin(q) - BALL * cos(q), g); p = lerp(p, q, g); yaw = lerp(yaw, 0.2, g); P['k' + i] = lerp(P['k' + i], 0.28, g);
      }
      if (k < 1) {
        // the near foot stays on the road until he sits, the far one goes over
        const near = (s > 0) === (side > 0), n0 = this.to || (this.sys.seq && this.sys.seq.s), B = [x, y, w, p, yaw];
        const lx = side > 0 ? (i ? 0.1 : -0.1) : (i ? 0.1 : -0.1), sx = n0 ? _c.set(n0.x + cos(c.yaw) * lx * SCALE + sin(c.yaw) * (near ? 0.03 : -0.04), n0.y, n0.z - sin(c.yaw) * lx * SCALE + cos(c.yaw) * (near ? 0.03 : -0.04)).applyMatrix4(I) : _c.set(lx, 0, 0), S0 = [sx.x, sx.y + ANKLE, sx.z];
        if (near) {
          // (his left foot is the one that goes down at the stop; from the right it is the right one until he sits)
          const u = sstep(0.8, 1, k), hl = sstep(0.4, 0.75, k) * (1 - u) * 0.35; x = lerp(S0[0], B[0], u); y = lerp(S0[1] + BALL * sin(hl), B[1], u) + sin(PI * u) * 0.03; w = lerp(S0[2], B[2], u); p = lerp(hl, B[3], u); yaw = lerp(s * 0.12, B[4], u);
        } else {
          const u = clamp((k - 0.14) / 0.76, 0, 1), zf = z, front = M.kind === 'scoot' || M.kind === 'mama', H = front ? (M.kind === 'scoot' ? 0.5 : 0.66) : M.seat[1] + 0.12;
          // (through the low frame in front of the saddle, or round behind it)
          const W = front ? [[M.seat[0] + 0.34, H * 0.75, -zf * 0.3], [M.seat[0] + 0.4, H, 0], [M.seat[0] + 0.32, H * 0.8, zf * 0.26]] : [[M.seat[0] - 0.42, H * 0.72, -zf * 0.36], [M.seat[0] - 0.46, H, 0], [M.seat[0] - 0.2, H * 0.72, zf * 0.34]];
          const K = [S0, ...W.map((q) => at(q[0], q[1], q[2], _b).toArray()), [B[0], B[1], B[2]]], f = u * 4, j = min(3, Math.floor(f)), e = f - j, P0 = K[max(0, j - 1)], P1 = K[j], P2 = K[j + 1], P3 = K[min(4, j + 2)], cr = (n) => 0.5 * (2 * P1[n] + (P2[n] - P0[n]) * e + (2 * P0[n] - 5 * P1[n] + 4 * P2[n] - P3[n]) * e * e + (3 * P1[n] - P0[n] - 3 * P2[n] + P3[n]) * e * e * e);
          x = cr(0); y = cr(1); w = cr(2); const mid = sin(PI * u); p = lerp(0, B[3], u) + mid * (front ? 0.35 : 0.8); yaw = lerp(s * 0.1, B[4], u) + s * mid * 0.3; P['k' + i] = 0.1 + mid * (front ? 0.5 : 1.3);
        }
      }
      P.foot(i, x, y, w, p, yaw, 0);
    }
    void col; void t; void _t;
  }
  // the ground beside the bike where a foot goes down
  ground(c, I, s, fw) {
    const f = sin(c.yaw), l = cos(c.yaw), M = c.M, d = 0.27 + (c.moto ? 0.05 : 0), px = c.x + f * (M.seat[0] + fw) + l * d * s, pz = c.z + l * (M.seat[0] + fw) - f * d * s; let y = this.sys.g.collision.groundAt(px, pz, c.y + 0.35); if (!isFinite(y) || abs(y - c.y) > 0.3) y = c.y; return _c.set(px, y, pz).applyMatrix4(I);
  }
  // the hands, after everything else has moved the shoulders
  hands(P, w) {
    const c = this.c; if (!c) return; const pl = this.sys.g.player, M = c.M, I = this.root(pl), k = this.k, near = this.sd < 0 ? 1 : 0, F2 = this.fing; F2[0] = F2[1] = null;
    for (const i of [0, 1]) {
      const s = i ? 1 : -1, g = i === near ? 1 : sstep(0.36, 0.72, k); let h = i === near ? sstep(0, 0.1, k) : g; if (this.to) h = i === near ? sstep(0, 0.14, k) : g;
      // the middle of the grip, which way it runs (towards the middle: the thumb's side)
      c.bar(M.grip[0], M.grip[1], -s * M.grip[2], _a).applyMatrix4(I); c.bar(M.grip[0] + M.gd[0], M.grip[1] + M.gd[1], -s * (M.grip[2] - M.gd[2]), T).applyMatrix4(I).sub(_a).normalize();
      if (g < 1) { c.at(M.seat[0] + 0.02, M.seat[1] + 0.03, 0, _b).applyMatrix4(I); _a.lerp(_b, 1 - g); _a.y += sin(PI * g) * 0.06; }
      this.close(P, i, s, _a, T, c.moto ? 0.12 : 0.2, g); const o = this.gr[i]; o.k = min(1, w * 1.2) * h * (i === near ? 1 : sstep(0.75, 1, g)); P.arm[i].g = lerp(0.2, 0.8, o.k); F2[i] = o;
    }
    P.fingers = F2;
  }
  // hand i round a bar at A along D
  close(P, i, s, A, D, ext, g) {
    const o = this.gr[i].p, arm = P.arm[i], pole = [0.62, -0.75, -0.35]; F.set(0, -0.2, 1); let q = null;
    for (let n = 0; n < 4; n++) {
      // the fingers go on from the forearm, the wrist bent back a little
      F.addScaledVector(D, -F.dot(D)).normalize(); if (s > 0) N.crossVectors(F, D); else N.crossVectors(D, F); if (n) { F.multiplyScalar(cos(ext)).addScaledVector(N, -sin(ext)).normalize(); if (s > 0) N.crossVectors(F, D); else N.crossVectors(D, F); }
      if (g < 1) { _b.set(0, -1, 0); N.lerp(_b, 1 - g).normalize(); F.addScaledVector(N, -F.dot(N)).normalize(); }
      _hp.crossVectors(N, F).multiplyScalar(s); _m.makeBasis(_b.copy(N).multiplyScalar(-s), _c.copy(F).negate(), _hp); q = _qb.setFromRotationMatrix(_m); _t.copy(o).applyQuaternion(q); const wx = A.x - _t.x, wy = A.y - _t.y, wz = A.z - _t.z;
      armIKRoot(P, arm, s, wx, wy, wz, pole[0], pole[1], pole[2], 0, 0, 0, [N.x * s, N.y, N.z]);
      const f = chestFrame(P); _hq.copy(f.q).multiply(arm.up).multiply(arm.lo); if (n < 3) { F.set(0, -1, 0).applyQuaternion(_hq); continue; }
      arm.hand.copy(_hq.invert().multiply(q));
    }
  }
}
// the hip joint in the root's frame
function hipJ(P, i, o) { return o.copy(LEG_J[i]).applyQuaternion(qE(_hq, P.hrx, P.hry, P.hrz)).add(_t.set(P.hx, HIP_Y + P.hy, P.hz)); }
void handFrame; void sqrt;
