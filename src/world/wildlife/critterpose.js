// How a squirrel and a turtle move. The squirrel runs in bounds, climbs trunks head first in both
// directions, clings there, digs about in the grass and sits up with something between its paws;
// everything is worked out on a level ground, which is then stood on end for a trunk.
import { QB, Q } from './bones.js';
import { SQUIRREL, TURTLE } from './critterbones.js';
import { Skeleton, eul, mv, mm, frame, clamp, mix, sm, wrap, fr, R3 } from './quadpose.js';
const { sin, cos, abs, min, max, hypot, sqrt, exp, PI, acos } = Math, TAU = PI * 2, NB = QB.length, V3 = () => new Float64Array(3);
void acos;

// the bones told from the ground (R, pos) turned by B, sized and moved
function place(M, R, pos, J, B, s, X, Y, Z) {
  for (let b = 0; b < NB; b++) {
    const A = R[b], j = b * 3, o = b * 12, x = pos[j] - (A[0] * J[j] + A[1] * J[j + 1] + A[2] * J[j + 2]), y = pos[j + 1] - (A[3] * J[j] + A[4] * J[j + 1] + A[5] * J[j + 2]), z = pos[j + 2] - (A[6] * J[j] + A[7] * J[j + 1] + A[8] * J[j + 2]);
    for (let r = 0; r < 3; r++) { const a = B[r * 3], c = B[r * 3 + 1], d = B[r * 3 + 2]; for (let k = 0; k < 3; k++) M[o + r * 4 + k] = (a * A[k] + c * A[3 + k] + d * A[6 + k]) * s; M[o + r * 4 + 3] = (a * x + c * y + d * z) * s + (r === 0 ? X : r === 1 ? Y : Z); }
  }
}
class Base {
  constructor(K) { this.K = K; this.sk = new Skeleton(K); this.J = this.sk.J; this.R = Array.from({ length: NB }, R3); this.pos = new Float64Array(NB * 3); this.M = new Float32Array(NB * 12); this.t = R3(); this.t2 = R3(); this.v = V3(); this.w = V3(); this.B = R3(); }
  root(b, x, y, z, yw, p, r) { eul(this.R[Q[b]], yw, p, r); const i = Q[b] * 3; this.pos[i] = x; this.pos[i + 1] = y; this.pos[i + 2] = z; }
  at(o, b, J3) { const i = Q[b] * 3, J = this.J, q = this.pos; mv(o, this.R[Q[b]], J3[0] - J[i], J3[1] - J[i + 1], J3[2] - J[i + 2]); o[0] += q[i]; o[1] += q[i + 1]; o[2] += q[i + 2]; return o; }
  hang(b, par, yw = 0, p = 0, r = 0) { const i = Q[b] * 3, o = this.at(this.v, par, this.J.subarray(i, i + 3)); mm(this.R[Q[b]], this.R[Q[par]], eul(this.t, yw, p, r)); this.pos[i] = o[0]; this.pos[i + 1] = o[1]; this.pos[i + 2] = o[2]; }
  // its own direction, only the place from the parent
  turn(b, par, yw, p, r) { const i = Q[b] * 3, o = this.at(this.v, par, this.J.subarray(i, i + 3)); eul(this.R[Q[b]], yw, p, r); this.pos[i] = o[0]; this.pos[i + 1] = o[1]; this.pos[i + 2] = o[2]; }
  bone(b, I, x, y, z, dx, dy, dz, sx = 1, sy = 0, sz = 0) { const l = hypot(dx, dy, dz) || 1; frame(this.t, sx, sy, sz, dx / l, dy / l, dz / l); mm(this.R[Q[b]], this.t, I); const i = Q[b] * 3; this.pos[i] = x; this.pos[i + 1] = y; this.pos[i + 2] = z; }
  // two bones from h to (x, y, z), bending towards (kx, ky, kz); gives the place of the joint in this.w
  two(b1, I1, b2, I2, h, x, y, z, A, B, kx, ky, kz) {
    let ex = x - h[0], ey = y - h[1], ez = z - h[2]; const d = hypot(ex, ey, ez) || 1e-6, D = clamp(d, abs(A - B) + 1e-4, (A + B) * 0.995); ex /= d; ey /= d; ez /= d; const a = (A * A - B * B + D * D) / (2 * D), c = sqrt(max(0, A * A - a * a)), k = kx * ex + ky * ey + kz * ez; kx -= ex * k; ky -= ey * k; kz -= ez * k; const l = hypot(kx, ky, kz) || 1; const nx = h[0] + ex * a + kx / l * c, ny = h[1] + ey * a + ky / l * c, nz = h[2] + ez * a + kz / l * c, tx = h[0] + ex * D, ty = h[1] + ey * D, tz = h[2] + ez * D;
    this.bone(b1, I1, h[0], h[1], h[2], nx - h[0], ny - h[1], nz - h[2]); this.bone(b2, I2, nx, ny, nz, tx - nx, ty - ny, tz - nz); const w = this.w; w[0] = tx; w[1] = ty; w[2] = tz; return w;
  }
  spring(r, T, n, w, dt) { const S = r.S, V = r.V; for (let i = 0; i < n; i++) { if (r.first) { S[i] = T[i]; V[i] = 0; continue; } const W = Array.isArray(w) ? w[i] : w, x = S[i] - T[i], e = exp(-W * dt), y = (V[i] + W * x) * dt; V[i] = (V[i] - W * y) * e; S[i] = T[i] + (x + y) * e; } return S; }
}

// hy hz: hips, P: their pitch, b1..b3: the bends of the back, nk: neck, hd: head (its own pitch), hw hr: turn and tilt of the head,
// fx fy fz: front paws, ax az: hind paws, tw: tail to the side, t0..t5: how steeply the tail goes up, lid, jaw
const N = 23, REST = [0.053, -0.043, 0.42, -0.24, -0.3, -0.28, 0.3, 0, 0, 0, 0.0145, 0.0042, 0.047, 0.0205, -0.022, 0, 0.35, 0.75, 0.9, 0.55, -0.1, -0.7, 0];
export class SquirrelPose extends Base {
  constructor() { super(SQUIRREL); this.T = new Float64Array(N); this.h = V3(); }
  fresh(a) { return { S: new Float64Array(N), V: new Float64Array(N), first: true, t: (a.seed % 97) * 0.7, p: 0, spin: 0, y: a.yaw, run: 0, lw: 0, lt: 0, bl: 1, off: 0, fl: 0, rs: (a.seed | 0) || 5 }; }
  rnd(r) { r.rs = (r.rs * 1103515245 + 12345) & 0x7fffffff; return (r.rs >> 8 & 0xffff) / 65536; }
  // q: { m: run, climb, cling, dig, sit; ph: how far in its bounds, up: 1 head up the trunk, -1 down; fast }; yaw: a.yaw (on a trunk: towards it)
  pose(a, q, dt, s) {
    const K = this.K, T = this.T; let r = a.R; if (!r || dt >= 1) { r = a.R = this.fresh(a); dt = 0.016; } r.t += dt; const t = r.t, m = q.m, tree = m === 'climb' || m === 'cling', go = m === 'run' || m === 'climb';
    for (let i = 0; i < N; i++) T[i] = REST[i]; const tl = (...L) => L.forEach((x, i) => (T[16 + i] = x)), k3 = (a1, b1, c1, d1, e1, f1, g1) => { T[0] = a1; T[1] = b1; T[2] = c1; T[3] = d1; T[4] = e1; T[5] = f1; T[6] = g1; };
    r.lt -= dt; if (r.lt < 0) { r.lt = 0.4 + this.rnd(r) ** 2 * 2.4; r.lw = (this.rnd(r) * 2 - 1) * 0.9; r.lr = this.rnd(r) < 0.3 ? (this.rnd(r) * 2 - 1) * 0.4 : 0; r.flick = this.rnd(r) < 0.4 ? 0.5 : 0; } if (r.flick > 0) r.flick -= dt; const fk = r.flick > 0 ? sin(r.flick * 38) * 0.35 : 0; r.bl -= dt; const lid = r.bl < 0.08 ? 1 : 0; if (r.bl < 0) r.bl = 1.5 + this.rnd(r) * 3.5; let nib = 0;
    if (m === 'sit') { nib = sin(t * 26) * (sin(t * 1.1) > -0.55 ? 1 : 0); k3(0.0335, -0.043, 1.38, -0.2, -0.3, -0.34, 0.12); T[7] = -0.08 + 0.05 * nib; T[8] = r.lw * 0.5; T[9] = r.lr * 0.5; T[10] = 0.0052; T[11] = 1; T[13] = 0.0225; T[14] = -0.008; tl(1.3, 1.85, 2.0, 1.6, 0.55 + fk, -0.75 + fk); T[15] = 0.06 * sin(t * 0.7); }
    else if (m === 'dig') { const w = sin(t * 0.9 + a.seed) > -0.25, d = w ? sin(t * 15) : 0; k3(0.054, -0.043, 0.36, -0.28, -0.34, -0.3, -0.45); T[7] = w ? -1.0 : 0.0; T[8] = w ? 0.12 * sin(t * 2) : r.lw; T[9] = w ? 0 : r.lr; if (!w) { T[6] = 0.25; T[5] = -0.05; T[2] = 0.45; } T[12] = 0.056; r.dig = d; tl(0.45, 1.0, 1.15, 0.7 + fk, -0.1 + fk, -0.9 + fk); }
    else if (m === 'cling') { k3(0.032, -0.043, 0.1, -0.06, -0.08, -0.02, 0.4); T[7] = 0.62; T[8] = r.lw * 0.7; T[9] = r.lr; T[10] = 0.026; T[12] = 0.066; T[13] = 0.031; T[14] = -0.032; tl(0.15, 0.12, 0.05, 0.1, 0.2 + fk, 0.35 + fk); T[15] = 0.12 * sin(t * 1.3) + fk * 0.5; }
    else if (go) { k3(0.055, -0.043, 0.1, -0.05, -0.07, -0.05, 0.14); T[7] = 0.02; T[8] = 0; tl(0.12, 0.1, 0.06, 0.02, 0, 0); if (m === 'climb') { T[0] = 0.034; T[10] = 0.024; T[13] = 0.029; T[7] = 0.25; } } else { T[8] = r.lw; T[9] = r.lr; T[7] = 0.05; T[17] += fk; }
    T[22] = lid; const S = this.spring(r, T, N, go ? 20 : 11, dt); r.run += ((go ? 1 : 0) - r.run) * (1 - exp(-dt * 16));
    // ---- bounding: the front pair lands, the back bends, the hind pair lands ahead of it and pushes off
    const g = r.run, u = q.ph, cl = m === 'climb', str = (cl ? (q.up < 0 ? 0.273 : 0.386) : q.fast ? 0.739 : 0.583) / s, du = min(0.3, 0.115 / str), foot = (c, z0, i) => { const p = fr(u - c + i * 0.025); if (p < du) return [z0 - str * (p - du / 2), 0]; const w = (p - du) / (1 - du), e = w * w * (3 - 2 * w); return [z0 - str * du / 2 + str * du * e, sin(PI * w) * (cl ? 0.012 : 0.03)]; }, cH = 0.3, air = cl ? 0 : max(0, sin((fr(u - cH - du * 0.5) / 0.62) * PI)) * (fr(u - cH - du * 0.5) < 0.62 ? 1 : 0), bend = cos((u - 0.18) * TAU); void sm;
    const hy = S[0] + g * (air * 0.032 - 0.004), P = S[2] + g * (cl ? 0.03 * bend : 0.2 * sin((u - 0.32) * TAU)), bb = g * (cl ? 0.1 : 0.2) * bend;
    this.root('hip', 0, hy, S[1] + g * 0.01 * bend, 0, P + bb * 0.9, 0); this.hang('sp1', 'hip', 0, S[3] - bb * 0.7); this.hang('sp2', 'sp1', 0, S[4] - bb * 0.7); this.hang('chest', 'sp2', 0, S[5] - bb * 0.6); const w1 = S[8] * 0.35; this.hang('nk1', 'chest', w1, S[6] * 0.5); this.hang('nk2', 'nk1', w1, S[6] * 0.5); this.turn('head', 'nk2', S[8], S[7], S[9]);
    this.hang('jaw', 'head', 0, m === 'sit' ? -0.12 - 0.1 * nib : 0); for (const [n, sd] of [['L', 1], ['R', -1]]) { this.hang('ear' + n, 'head', 0, q.fast ? -0.35 : 0, 0); this.hang('eye' + n, 'head'); this.hang('lid' + n, 'head', 0, 0, -sd * 1.45 * S[22]); }
    // ---- tail: a wave runs down it when it runs
    for (let i = 0; i < 6; i++) { const wv = g * 0.2 * sin((u - i * 0.13) * TAU) * (i + 1) / 3 + 0.04 * sin(t * 1.7 - i * 0.6); this.turn('t' + i, i ? 't' + (i - 1) : 'hip', S[15] * (1 + i * 0.4), -(S[16 + i] + wv), 0); }
    // ---- legs
    for (let i = 0; i < 2; i++) {
      const sd = i ? -1 : 1, c = i ? 'R' : 'L', I = this.sk.I[i], F = K.F, Hh = K.H, m3 = (p) => { const h = this.h; h[0] = p[0] * sd; h[1] = p[1]; h[2] = p[2]; return h; };
      let x = S[10] * sd, y = S[11], z = S[12]; if (S[11] > 0.0045) { const k = min(1, S[11]), hd = this.at(V3(), 'jaw', [0, K.lip[0] - 0.004, K.lip[2]]); x = mix(K.F.t[0] * sd, 0.0058 * sd, k); y = mix(0.0042, hd[1] - 0.001 + 0.0012 * nib, k); z = mix(0.047, hd[2] + 0.001, k); } else if (m === 'dig' && r.dig) { const d = i ? r.dig : -r.dig; z += 0.008 * d; y += max(0, d) * 0.007; }
      if (g > 0.01) { const f = foot(0.0, 0.066, i); z = mix(z, f[0], g); y = mix(y, 0.0042 + f[1], g); }
      const up = S[11] > 0.3 && g < 0.5, dip = up ? 0.75 : clamp((y - 0.0042) * 30, 0, 1) * -0.9, ca = cos(dip), sa = sin(dip), tx = F.t[0] - F.p[0], ty = F.t[1] - F.p[1], tz = F.t[2] - F.p[2]; const wx = x - tx * sd, wy = y - (ty * ca + tz * sa), wz = z - (tz * ca - ty * sa);
      const h0 = this.at(V3(), 'chest', m3(F.s)), h1 = this.at(V3(), 'chest', m3(F.u)); const R0 = this.R[Q.chest]; this.R[Q['F' + c + 's']].set(R0); { const j = Q['F' + c + 's'] * 3; this.pos[j] = h0[0]; this.pos[j + 1] = h0[1]; this.pos[j + 2] = h0[2]; } const e = this.two('F' + c + 'u', I.u, 'F' + c + 'l', I.l, h1, wx, wy, wz, this.sk.fa, this.sk.fb, 0.35 * sd, up ? -1 : 0.1, up ? 0.1 : -1); { const j = Q['F' + c + 'p'] * 3, ex = e[0], ey = e[1], ez = e[2]; eul(this.R[j / 3], up ? -sd * 0.5 : 0, dip, 0); this.pos[j] = ex; this.pos[j + 1] = ey; this.pos[j + 2] = ez; }
      x = S[13] * sd; y = Hh.p[1]; z = S[14]; let lift = 0; if (g > 0.01) { const f = foot(cH, -0.012, i); z = mix(z, f[0], g); lift = f[1] * g; y += lift; } const pt = m === 'sit' ? 0 : clamp(lift * 40, 0, 1) * -0.9 - g * 0.35, c2 = cos(pt), s2 = sin(pt), hx = Hh.m[0] - Hh.p[0], hY = (Hh.m[1] - Hh.p[1]) * (m === 'sit' ? 0.35 : 1), hz = Hh.m[2] - Hh.p[2], mx = x + hx * sd, my = y + hY * c2 + hz * s2, mz = z + hz * c2 - hY * s2; const j0 = this.at(V3(), 'hip', m3(Hh.u)), e2 = this.two('H' + c + 'u', I.a, 'H' + c + 'l', I.b, j0, mx, my, mz, this.sk.ha, this.sk.hb, 0.5 * sd, 0.3, 1), ex = e2[0], ey = e2[1], ez = e2[2]; const ddx = x - ex, ddy = y - ey, ddz = z - ez, dl = hypot(ddx, ddy, ddz) || 1, hm = this.sk.hm; this.bone('H' + c + 'm', I.m, ex, ey, ez, ddx, ddy, ddz); { const j = Q['H' + c + 'p'] * 3; eul(this.R[j / 3], 0, pt * 0.6, 0); this.pos[j] = ex + ddx / dl * hm; this.pos[j + 1] = ey + ddy / dl * hm; this.pos[j + 2] = ez + ddz / dl * hm; }
    }
    // ---- stood on the ground or on a trunk (then its feet are on the bark, 3.5 cm from the place it is told to be at)
    const e = 1 - exp(-dt * 13), want = tree ? PI / 2 : 0, first = r.first; r.p = first ? want : r.p + (want - r.p) * e; if (tree) { const sp = q.up < 0 ? PI : 0; r.spin = first ? sp : r.spin + (sp - r.spin) * (1 - exp(-dt * 9)); r.y = a.yaw; } else if (r.p < 0.03) { r.spin = 0; r.y = a.yaw; } else r.y = a.yaw - r.spin;
    mm(this.B, eul(this.t, r.y, r.p, 0), eul(this.t2, r.spin, 0, 0)); const off = 0.036 * (r.p / (PI / 2)); r.first = false; place(this.M, this.R, this.pos, this.J, this.B, s, sin(r.y) * off * sin(r.p), 0, cos(r.y) * off * sin(r.p)); return r;
  }
}

// a turtle: its shell is put where it belongs (x, y, z, yaw, pitch); q: { hd: head out 0 .. 1, up: head raised, swim, crawl, bask }
export class TurtlePose extends Base {
  constructor() { super(TURTLE); }
  pose(a, q, dt, s) {
    const K = this.K; let r = a.R; if (!r || dt >= 1) { r = a.R = { t: (a.seed || 1) % 50, hd: q.hd, up: q.up || 0, w: 0, lt: 0, lw: 0, bl: 1, sw: q.swim ? 1 : 0, cr: 0, bk: q.bask ? 1 : 0, ph: 0 }; dt = 0.016; } r.t += dt; const k = 1 - exp(-dt * 2.6); r.hd += (q.hd - r.hd) * k; r.up += ((q.up || 0) - r.up) * k; r.sw += ((q.swim ? 1 : 0) - r.sw) * k; r.cr += ((q.crawl ? 1 : 0) - r.cr) * k; r.bk += ((q.bask ? 1 : 0) - r.bk) * k * 0.6; r.lt -= dt; if (r.lt < 0) { r.lt = 1.5 + ((r.t * 7.3) % 1) * 5; r.lw = sin(r.t * 91) * 0.7; } r.w += (r.lw - r.w) * (1 - exp(-dt * 1.8)); r.bl -= dt; const lid = r.bl < 0.25 ? 1 : 0; if (r.bl < 0) r.bl = 3 + ((r.t * 3.1) % 1) * 6;
    r.ph += dt * (0.55 * r.sw + 0.9 * r.cr); const ph = r.ph * TAU, mv2 = r.sw + r.cr;
    this.root('hip', 0, K.hip[1], 0, 0, q.pitch || 0, q.roll || 0); for (const b of ['sp1', 'sp2', 'chest']) this.hang(b, b === 'sp1' ? 'hip' : b === 'sp2' ? 'sp1' : 'sp2');
    // head: drawn in, it slides back into the shell
    const i = (1 - r.hd) * 0.042, w = r.w * r.hd * (1 - 0.6 * r.sw), up = r.up * r.hd, back = (b, f) => { this.pos[Q[b] * 3 + 2] -= i * f; }; this.hang('nk1', 'chest', w * 0.3, up * 0.35); back('nk1', 0.3); this.hang('nk2', 'nk1', w * 0.35, up * 0.4); back('nk2', 0.35); this.hang('head', 'nk2', w * 0.35, -up * 0.45 + 0.05 * sin(r.t * 0.9)); back('head', 0.35); this.hang('jaw', 'head'); for (const [n, sd] of [['L', 1], ['R', -1]]) { this.hang('ear' + n, 'head'); this.hang('eye' + n, 'head'); this.hang('lid' + n, 'head', 0, 0, -sd * 1.3 * max(lid, 0.6 * r.bk * (sin(r.t * 0.4) > 0.3 ? 1 : 0))); }
    for (let j = 0; j < 6; j++) this.hang('t' + j, j ? 't' + (j - 1) : 'hip', 0.05 * sin(r.t + j), 0);
    // legs: opposite pairs row; stretched out in the sun
    for (let j = 0; j < 2; j++) { const sd = j ? -1 : 1, c = j ? 'R' : 'L', p = ph + j * PI, f = sin(p) * 0.55 * mv2, l = cos(p) * 0.3 * mv2, b = r.bk * 0.22, dr = r.bk * (q.drape ?? 0); this.hang('F' + c + 's', 'hip'); this.hang('F' + c + 'u', 'hip', sd * (-f * 0.9 + b), 0, sd * (l * 0.5 + 0.12 * r.sw - dr)); this.hang('F' + c + 'l', 'F' + c + 'u', sd * -f * 0.7, 0, sd * l * 0.4); this.hang('F' + c + 'p', 'F' + c + 'l', sd * (-f * 0.5), 0.3 * b, sd * (l * 0.5 - b * 0.5)); const g = sin(p + PI) * 0.5 * mv2, h = cos(p + PI) * 0.25 * mv2; this.hang('H' + c + 'u', 'hip', sd * (-g * 0.8 - b * 1.6), 0, sd * (h * 0.4 + 0.1 * r.sw - dr)); this.hang('H' + c + 'l', 'H' + c + 'u', sd * (-g * 0.7 - b), 0, sd * h * 0.4); this.hang('H' + c + 'm', 'H' + c + 'l'); this.hang('H' + c + 'p', 'H' + c + 'm', sd * (-g * 0.6 - b * 0.6), -0.4 * b, 0); }
    eul(this.B, q.yaw ?? a.yaw, 0, 0); place(this.M, this.R, this.pos, this.J, this.B, s, 0, 0, 0); return r;
  }
}
void wrap;
