// The backpack in use: how it is got at. Nothing comes out of it with an arm alone; the whole body
// goes along, and there is more than one way:
//   side    a hand down to the side pocket: the trunk turns and bends to it, the elbow goes up and
//           back, the other hand pulls the bag round by its strap (also while walking)
//   over    a hand over the shoulder into the top, the other pushes the bag up from below
//   front   one arm out of its strap, the bag swung round on the other shoulder, opened and dug
//           through while she looks into it; it stays on the one shoulder as long as something is
//           in the hand, and goes back on properly afterwards
//   ground  the bag taken off, set down, one knee on the ground
// Off the back its straps are two chains that hang and swing (model.js: loose).
import * as THREE from 'three';
import { clamp, lerp, sstep, damp, qE, SCALE, ANKLE, BALL, chestFrame, placeHand, armIK, armFK, stanceKnee, Arm } from './ik.js';
import { CHAIN, strapPath } from './kit.js';

const V3 = THREE.Vector3, ease = (t) => t * t * (3 - 2 * t), PI = Math.PI, UPY = new V3(0, 1, 0);
const _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _e1 = new V3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _x = new V3(), _y = new V3(), _z = new V3();
const bump = (a, b, t) => (t <= a || t >= b ? 0 : Math.sin(PI * ease((t - a) / (b - a))));
// places on the bag, from the bag's own origin (the top of its back panel): the opening, the ends
// of the zip, the loop on top, the side pocket
const MOUTH = [-0.055, 0.03, -0.054], ZIP = [[0.1, 0.02, -0.06], [-0.1, 0.02, -0.06]], LOOP = [0, 0.066, -0.01];
const palmAt = (sd, o) => o.set(-sd * 0.012, -0.072, 0.004), tipAt = (sd, o) => o.set(-sd * 0.012, -0.135, 0.018), fistAt = (sd, o) => o.set(-sd * 0.026, -0.078, 0.012);
const REST = { off: 0, phi: 0, dn: 0, so: 1, oo: 1, open: 0, kn: 0, pull: 0, up: 0 };
const PHS = 0.3, PHF = 2.5, PHG = 2.85;     // round the trunk from the back: on one shoulder, in front, before the knees

export class Pack {
  constructor(A) {
    this.A = A; this.c = A.c; this.on = null; this.sling = false; this.sd = 1;     // sd: the side whose arm leaves its strap
    this.V = { ...REST }; this.V0 = { ...REST }; this.last = ''; this.still = 1; this.home = 0; this.idle = 0; this.live = false;
    this.arm = [new Arm(), new Arm()]; this.snap = [new Arm(), new Arm()]; this.had = [false, false]; this.keep = [new Arm(), new Arm()]; this.t1 = new Arm(); this.base = new Arm();
    this.Bp = new V3(); this.Bq = new THREE.Quaternion(); this.Lp = new V3(); this.Lq = new THREE.Quaternion(); this.Gp = new V3(); this.Gq = new THREE.Quaternion();
    this.G = { y: 0, x: 0, z: 0 }; this._i = new THREE.Matrix4(); this.psd = 1; this.gk = 0;
    // the two straps: the places of their joints, where they were, their outsides
    this.S = [0, 1].map((i) => ({ i, sd: i ? 1 : -1, p: Array.from({ length: CHAIN }, () => new V3()), o: Array.from({ length: CHAIN }, () => new V3()), n: Array.from({ length: CHAIN }, () => new V3(0, 0, 1)), t: Array.from({ length: CHAIN }, () => new V3()), rest: null, e: -1, set: false }));
  }

  // ------------------------------------------------------------ what is under way
  get act() { return this.on ? this.on.kind : ''; }
  // (the bag is not simply on the back)
  get away() { return this.V.off > 0.02 || this.sling; }
  uses(i) { const a = this.on; return !!a && !!a.keys[i] && a.t < a.keys[i][a.keys[i].length - 1][0]; }
  // which way it is done this time
  choose(kind, h, s) {
    const G = this.A.gear, oh = 1 - h, other = h === 1 ? !(G.phoneOn || G.smoking) : !G.umbBusy, mv = s.speed > 0.5;
    if (this.sling && other && !s.posed) return 'front';
    if (s.posed || !other || s.car) return 'side';
    const L = [['side', 3], ...(h === 1 ? [['over', 2]] : [])];
    if (kind === 'big' || kind === 'check') L.length = 0;
    if (s.speed < 2.6) L.push(['front', kind === 'check' || kind === 'big' ? 3 : 3.2]);
    if (!mv && !s.fp && s.grounded && this.A.idleT > 0.4 && (!this.A.roomy || this.A.roomy())) L.push(['ground', kind === 'check' ? 2.2 : 1.1]);
    if (!L.length) return 'side';
    let n = 0; for (const q of L) { if (q[0] === this.last) q[1] *= 0.15; n += q[1]; }
    let r = Math.random() * n; for (const q of L) { r -= q[1]; if (r <= 0) return q[0]; } void oh; return L[0][0];
  }
  // kind: take (something out), stow (something in), check (a look through it), wear (the free strap
  // back on). carry: poses the hand with the thing in front of the body. Returns the times: grab (it
  // is in the hand, or let go of) and free (the hand is its own again)
  begin(kind, h, s, o = {}) {
    const v = kind === 'wear' ? 'front' : o.v || this.choose(o.big && kind !== 'check' ? 'big' : kind, h, s), was = this.on;
    if (kind !== 'wear') this.last = v;
    const T = { off: null, on: null }, sl = this.sling && (v === 'front' || v === 'ground'); let e = 0, end = 0, free = 0, grab = 0;
    if (v === 'side') { grab = kind === 'check' ? 1.5 : 0.7; T.reach = [0, 0.4]; T.out = [grab + 0.1, grab + 0.62]; free = T.out[1]; end = free + 0.12; } else if (v === 'over') { grab = 0.86; T.reach = [0, 0.5]; T.out = [grab + 0.12, grab + 0.78]; free = T.out[1]; end = free + 0.1; } else if (kind === 'wear') { T.on = [0, 0.95]; end = 1; free = 0; } else {
      if (!sl) { T.off = [0, 0.64]; T.swing = [0.4, 1.14]; } else T.swing = [0.02, 0.76];
      e = T.swing[1]; if (v === 'ground') { T.down = [e - 0.28, e + 0.62]; e = T.down[1] - 0.08; }
      { const q = v === 'ground' ? -0.12 : 0.06; T.zip = [e + q, e + q + (kind === 'stow' ? 0.22 : 0.38)]; } e = T.zip[1];      // (in front: once the bag has come round)
      const d = kind === 'check' ? 1.9 : kind === 'take' ? (v === 'ground' ? 0.95 : 0.7) : 0.46; T.dig = [e, e + d]; grab = e + (kind === 'stow' ? 0.3 : d * 0.8); T.out = [T.dig[1] - 0.06, T.dig[1] + 0.4]; free = T.out[1]; e = T.dig[1] + 0.1;
      if (kind !== 'take') { T.close = [T.dig[1] + 0.02, T.dig[1] + 0.36]; e = T.close[1] - 0.06; }
      if (v === 'ground') { T.rise = [e, e + 0.85]; e = T.rise[1] - 0.3; }
      T.back = [e, e + 0.74]; end = T.back[1] + 0.3; if (kind !== 'take') { T.on = [T.back[1] - 0.1, T.back[1] + 0.85]; end = T.on[1] + 0.05; }
    }
    this.sd = this.sling || v === 'side' || v === 'over' ? (this.sling ? this.sd : h ? 1 : -1) : h ? 1 : -1;
    if (v === 'side') this.psd = h ? 1 : -1;
    Object.assign(this.V0, this.V); for (const i of [0, 1]) { this.had[i] = !!was && this.uses(i); this.snap[i].copy(this.arm[i]); }
    this.on = { kind, v, h, T, t: 0, end, free, grab, carry: o.carry || null, seed: Math.random() * 9, keys: [null, null], zipped: 0, sl };
    this.home = 0; this.idle = 0; this.on.keys[h] = this.itemKeys(this.on); this.on.keys[1 - h] = this.otherKeys(this.on, s);
    return this.on;
  }
  // everything back where it belongs, quickly (stepping on the board, into a car, falling ..)
  drop() { if (this.on || this.V.off > 0.001 || this.sling) { this.on = null; this.sling = false; this.home = 1; } }
  // at once
  reset() { this.on = null; this.sling = false; this.home = 0; Object.assign(this.V, REST); this.still = 1; for (const S of this.S) S.set = false; }

  update(s, dt) {
    const a = this.on, I = this.A.items, B = this.A.board;
    if ((a || this.sling) && (B.active || B.want || s.car || s.inWater > 0 || !s.grounded && s.vy < -6 || (this.A.emote && !s.posed) || (s.seat && this.sling && !a))) { this.drop(); }
    this.still = damp(this.still, s.speed < 0.45 && s.grounded ? 1 : 0, s.speed < 0.45 ? 5 : 9, dt);
    if (this.on) {
      const t0 = a.t; a.t += dt; if (a.wait && t0 <= a.grab - 0.05 && a.t > a.grab - 0.05 && a.wait()) a.t = Math.min(t0, a.grab - 0.05); const at = (x) => t0 < x && a.t >= x;
      if (a.T.zip && at(a.T.zip[0] + 0.08)) I.say('zip'); if (a.T.close && at(a.T.close[0] + 0.06)) I.say('zip'); if (a.T.off && at(0.34)) I.say('cloth'); if (a.T.swing && at(a.T.swing[0] + 0.2)) I.say('cloth'); if (a.T.on && at(a.T.on[0] + 0.3)) I.say('cloth');
      if (a.v === 'side' && at(0.3) && a.kind !== 'gear') I.say('zip'); if (a.v === 'over' && at(0.42)) I.say('zip');
      if (a.T.on && at(a.T.on[1] - 0.16)) { const G = this.A.bagS; if (G) { G.vy -= 0.12; G.vx += 0.5; } }
      if (a.T.back && at(a.T.back[1] - 0.12)) { const G = this.A.bagS; if (G) G.vx += 0.4; }
      if (a.t >= a.end) { this.on = null; if (a.v === 'front' || a.v === 'ground') this.sling = a.kind === 'take'; }
    } else if (this.sling) {
      // nothing in the hand any more (or she runs): the other strap goes back on
      const need = !I.usesArm(this.sd > 0 ? 1 : 0) && !I.gearArm(this.sd > 0 ? 1 : 0); this.idle = need ? this.idle + dt * (s.speed > 3 ? 4 : 1) : 0;
      if (this.idle > 0.7) this.begin('wear', this.sd > 0 ? 1 : 0, s);
    }
    this.values(s, dt);
  }
  // the umbrella out of its pocket and back, the cigarettes, what else is kept in a side pocket (gear.js,
  // subuse.js): how far the body has turned to it
  elsewhere() {
    const G = this.A.gear, U = G.umb, S = G.sm, q = this.A.items.seq, win = (t, a, b) => sstep(a - 0.38, a - 0.02, t) * (1 - sstep(b, b + 0.42, t)); let k = 0;
    if (U.state === 'draw') { k = win(U.t, 0.36, 0.5); if (k) this.psd = 1; } else if (U.state === 'close') { k = win(U.t, 1.12, 1.24); if (k) this.psd = 1; }
    if (S.state === 'light' && S.t < 1) { const j = win(S.t, 0.38, 0.5); if (j > k) { k = j; this.psd = -1; } }
    if (q && q.name === 'sub' && q.S) { const M = q.S.main; for (let i = 1; i < M.length; i++) if (M[i][1] === 'pocket' && M[i - 1][1] === 'pocket') { const j = win(q.t, M[i - 1][0], M[i][0]); if (j > k) { k = j; this.psd = q.h ? 1 : -1; } } }
    return k;
  }
  // where the bag is and what holds it, at this moment
  values(s, dt) {
    const a = this.on, V = this.V, W = this.W || (this.W = { ...REST });
    Object.assign(W, REST); if (this.sling) { W.off = 1; W.phi = PHS; W.so = 0; }
    this.gk = this.elsewhere(); if (this.gk > 0 && !a) W.pull = this.gk;
    if (a) {
      const T = a.T, t = a.t, u = (r, p = 0, q = 1) => (r ? sstep(lerp(r[0], r[1], p), lerp(r[0], r[1], q), t) : 0);
      if (a.v === 'side') W.pull = u(T.reach, 0.2, 1) * (1 - u(T.out, 0.1, 1)); else if (a.v === 'over') W.up = u(T.reach, 0.3, 1) * (1 - u(T.out, 0, 0.8)), W.open = W.up; else {
        const out = T.off ? u(T.off, 0.42, 1) : T.swing ? 1 : 1, on = T.on ? u(T.on, 0.3, 0.95) : 0, sw = u(T.swing), bk = u(T.back);
        W.off = out * (1 - on); W.so = (T.off ? 1 - u(T.off, 0.42, 0.95) : 0) + (T.on ? u(T.on, 0.38, 0.72) : 0);
        const f = a.v === 'ground' ? PHG : PHF; W.phi = lerp(PHS * out, f, sw) - (f - PHS) * bk;
        W.open = T.zip ? u(T.zip) * (1 - (T.close ? u(T.close, 0, 0.8) : u(T.back, 0, 0.6))) : 0;
        if (a.v === 'ground') { W.dn = u(T.down, 0.1, 1) * (1 - u(T.rise, 0, 0.9)) * this.still; W.kn = u(T.down) * (1 - u(T.rise)) * this.still; W.oo = 1 - u(T.swing, 0.35, 0.9) + u(T.back, 0.3, 0.9); }
      }
      // (out of whatever it was doing before)
      const k = ease(clamp(t / 0.32, 0, 1)); for (const q in REST) V[q] = lerp(this.V0[q], W[q], k); return;
    }
    if (this.home > 0) { this.home = Math.max(0, this.home - dt * 1.6); for (const q in REST) V[q] = damp(V[q], REST[q], 11, dt); if (!this.home) Object.assign(V, REST); return; }
    for (const q in REST) V[q] = Math.abs(V[q] - W[q]) < 0.002 ? W[q] : damp(V[q], W[q], 8, dt);
  }

  // ------------------------------------------------------------ the bag's place
  // a point on the bag in root space
  pt(x, y, z, out) { return out.set(x, y, z).applyQuaternion(this.Bq).add(this.Bp); }
  // its place for pose P: on the back, on one shoulder, round the trunk, on the ground (root space)
  setBag(P) {
    const V = this.V, G = this.A.bagS || this.G, sd = this.sd, os = -sd, f = chestFrame(P), pl = V.pull, ps = this.psd, bob = this.on && V.pull > 0.01 ? Math.sin(this.on.t * 15) * 0.006 * V.pull : 0;
    this.Lp.set(ps * 0.03 * pl, 0.15 + G.y + 0.035 * V.up + bob, -0.125 - 0.006 * pl - 0.012 * V.up); qE(this.Lq, G.x + 0.07 * V.up, ps * 0.2 * pl, G.z + ps * 0.05 * pl);
    this.Bp.copy(this.Lp).applyQuaternion(f.q).add(f.p); this.Bq.copy(f.q).multiply(this.Lq);
    if (V.off > 0.0005) {
      // round the trunk: the back panel towards it all the way, out from it as it swings
      const ph = V.phi, yaw = Math.atan2(2 * (f.q.x * f.q.z + f.q.w * f.q.y), 1 - 2 * (f.q.x * f.q.x + f.q.y * f.q.y)), sn = Math.sin(ph), cs = Math.cos(ph), fr = sstep(1.1, 2.4, ph), side = sstep(0.2, 1.3, ph) * (1 - sstep(1.7, 2.7, ph));
      const r = 1 / Math.sqrt((sn / 0.225) ** 2 + (cs / (cs > 0 ? 0.13 : 0.165)) ** 2) + 0.03 * side;
      const dx = os * sn, dz = -cs, c = Math.cos(yaw), s1 = Math.sin(yaw); _a.set(dx * c + dz * s1, 0, -dx * s1 + dz * c);
      const lag = (V.phi - (this.phi0 ?? V.phi)) / Math.max(this.dt || 0.016, 0.004); this.sw = damp(this.sw || 0, clamp(lag, -5, 5), 14, this.dt || 0.016);
      _b.copy(f.p); _b.addScaledVector(_a, r); _b.y += 0.15 - 0.045 * (1 - fr) - 0.155 * sstep(0.35, 1.5, ph); _b.x += os * 0.028 * (1 - fr) * c; _b.z += -os * 0.028 * (1 - fr) * s1;
      // (seen through one's own eyes it is held out a little, to look into)
      if (this.A.fpNow) { const q = 0.27 * fr * (1 - V.dn); _b.y -= q * 0.1; const l = -os * q * 0.4; _b.x += s1 * q + l * c; _b.z += c * q - l * s1; }
      qE(_q, 0, yaw - os * ph, 0, 'YXZ'); _q.multiply(qE(_q2, -0.1 * side - 0.24 * fr * (1 - V.dn) - Math.abs(this.sw) * 0.035, 0, os * (0.13 * (1 - fr) - 0.05 * fr) + this.sw * 0.02 * os));
      // (on the back it goes with the trunk's own bend)
      _q3.copy(f.q).multiply(qE(_q2, 0.03, -os * ph, os * 0.13)); _q.slerp(_q3, 1 - sstep(0.3, 1.2, ph));
      this.Bp.lerp(_b, V.off); this.Bq.slerp(_q, V.off);
    }
    this.phi0 = V.phi;
    if (V.dn > 0.0005) { const y = 0.336 + (this.c.bag.userData.full !== false ? 0.17 : 0); this.Gp.set(sd * 0.05, y, 0.5); qE(this.Gq, -0.04, PI + sd * 0.22, sd * 0.03, 'YXZ'); this.Bp.lerp(this.Gp, V.dn); this.Bp.y += 0.06 * Math.sin(PI * V.dn); this.Bq.slerp(this.Gq, V.dn); }
    this.Lp.copy(this.Bp).sub(f.p).applyQuaternion(f.qi); this.Lq.copy(f.qi).multiply(this.Bq);
  }

  // ------------------------------------------------------------ the hands
  // each a function of the pose; h: the hand that goes into the bag
  hand(P, i, off, x, y, z, pole, palm, tw = 0, hx = 0, hz = 0) { placeHand(P, i, off, x, y, z, pole, palm, tw, hx, hz); }
  // hooked under the strap on the chest; k: pushed out from the body
  atStrap(P, i, k = 0, dy = 0) { const sd = i ? 1 : -1; armIK(P.arm[i], sd, 0.205 + k * 0.045, 0.02 + dy, 0.118 + k * 0.03, 0.8, -0.85, -0.2 - k * 0.5, 0, -0.05, -0.5, [-0.55, 0.1, -0.85]); P.arm[i].g = 0.78; }
  // the elbow led back and out of the strap (or into it)
  elbowBack(P, i) { armFK(P.arm[i], i ? 1 : -1, 0.62, 0.5, 1.75, 0.1, 0.1, 0.1, 0.1); P.arm[i].g = 0.35; }
  behind(P, i) { armFK(P.arm[i], i ? 1 : -1, 0.5, 0.3, 0.5, 0.1, 0, 0.05); P.arm[i].g = 0.2; }
  free(P, i) { armFK(P.arm[i], i ? 1 : -1, 0.12, 0.26, 0.55, 0, 0, 0.05); P.arm[i].g = 0.2; }
  // on the way from the side to the front: round the body, not through it
  round(P, i) { armIK(P.arm[i], i ? 1 : -1, 0.23, -0.17, 0.2, 0.9, -0.6, -0.45, 0, 0, 0, [-1, 0.1, 0]); if (!(this.on && this.on.h === i && this.on.kind === 'stow' && this.on.t < this.on.grab)) P.arm[i].g = 0.25; }
  // over the opening, and into it
  hover(P, i) { const sd = i ? 1 : -1; this.pt(MOUTH[0] + sd * 0.05, 0.135, MOUTH[2] - 0.02, _c); this.hand(P, i, tipAt(sd, _d), _c.x, _c.y, _c.z, [1, -0.35, -0.5], [-0.8, 0, -0.5], 0, 0.1, 0); P.arm[i].g = 0.2; }
  zip(P, i, k) { const sd = i ? 1 : -1, A = ZIP[0], B = ZIP[1]; this.pt(lerp(A[0], B[0], k), 0.055 - 0.03 * (2 * k - 1) ** 2, A[2], _c); this.hand(P, i, _d.set(-sd * 0.034, -0.1, 0.028), _c.x, _c.y, _c.z, [1, 0.1, -0.5], [-0.7, -0.5, -0.4], 0, 0.1, 0); P.arm[i].g = 0.75; }
  dig(P, i, t) {
    const sd = i ? 1 : -1, a = this.on, q = a ? a.seed : 0, w = a && a.kind === 'check' ? 1.25 : 1, x = MOUTH[0] + 0.022 * w * Math.sin(t * 7.1 + q), z = MOUTH[2] + 0.012 * Math.sin(t * 9.3 + q * 2), y = -0.085 + 0.032 * w * Math.sin(t * 5.3 + q * 3);
    this.pt(x, y, z, _c); this.hand(P, i, tipAt(sd, _d), _c.x, _c.y, _c.z, [0.95, 0.35, -0.55], [-0.8, 0, -0.5], 0, 0.12, 0); P.arm[i].g = 0.35 + 0.25 * Math.sin(t * 8 + q);
  }
  // the bag held in front: a hand round its outer side
  hold(P, i) { const sd = i ? 1 : -1; this.pt(-sd * 0.165, -0.135, -0.075, _c); this.hand(P, i, palmAt(sd, _d), _c.x, _c.y, _c.z, [0.6, -1, -0.6], [-0.92, 0.1, -0.35], 0, -0.1, 0); P.arm[i].g = 0.3; }
  // by the loop on top
  loop(P, i) { const sd = i ? 1 : -1; this.pt(...LOOP, _c); this.hand(P, i, fistAt(sd, _d), _c.x, _c.y, _c.z, [0.9, 0.1, -0.5], [-0.3, 0.1, -1], 0, 0, 0); P.arm[i].g = 0.9; }
  // the side pocket of the bag on the back, the elbow up behind
  pocket(P, i, t) { const sd = i ? 1 : -1, q = this.on ? this.on.seed : 0; this.pt(sd * 0.168, -0.13 + 0.012 * Math.sin(t * 13 + q), -0.07 + 0.008 * Math.sin(t * 9 + q), _c); this.hand(P, i, palmAt(sd, _d), _c.x, _c.y, _c.z, [1, 0.45, -0.75], [-1, 0, 0], 0, -0.1, 0); P.arm[i].g = 0.4; }
  // over the shoulder
  overUp(P, i) { const sd = i ? 1 : -1; armIK(P.arm[i], sd, 0.29, 0.36, 0.05, 0.9, 0.3, 0.4, 0, 0, 0, [-0.2, 0, -1]); P.arm[i].g = 0.15; }
  overIn(P, i, t) { const sd = i ? 1 : -1, q = this.on ? this.on.seed : 0; this.pt(MOUTH[0] + 0.065 + 0.012 * Math.sin(t * 8 + q), -0.03 + 0.02 * Math.sin(t * 6 + q), MOUTH[2] - 0.004, _c); this.hand(P, i, tipAt(sd, _d), _c.x, _c.y, _c.z, [0.55, 1, 0.35], [-0.3, 0, 1], 0, -0.35, 0); P.arm[i].g = 0.35 + 0.2 * Math.sin(t * 9); }
  // a hand under the bag, behind the back
  under(P, i) { const sd = i ? 1 : -1; this.pt(sd * 0.09, -0.335, -0.05, _c); this.hand(P, i, palmAt(sd, _d), _c.x, _c.y, _c.z, [1, -0.2, -0.9], [0.1, 1, 0.15], 0, -0.2, 0); P.arm[i].g = 0.15; }
  // pulling the own strap forward and down
  tug(P, i) { const k = this.V.pull; this.atStrap(P, i, 0.15, -0.035 * k); }

  // the hands as [time, pose] lists; null is what the arm does anyway
  itemKeys(a) {
    const T = a.T, h = a.h, car = a.carry, K = [], st = (t) => (P) => this.dig(P, h, t ?? a.t);
    const add = (t, f) => K.push([Math.max(t, K.length ? K[K.length - 1][0] + 0.02 : 0), f]);
    const from = a.kind === 'stow' && car ? car : null, to = a.kind === 'take' && car ? car : null;
    if (a.v === 'side') { add(0, from); add(0.4, (P) => this.pocket(P, h, a.t)); add(a.grab + 0.08, (P) => this.pocket(P, h, a.t)); add(a.free, to); return K; }
    if (a.v === 'over') { add(0, from); add(0.26, (P) => this.overUp(P, h)); add(0.5, (P) => this.overIn(P, h, a.t)); add(a.grab + 0.08, (P) => this.overIn(P, h, a.t)); add(a.grab + 0.32, (P) => this.overUp(P, h)); add(a.free, to); return K; }
    if (T.swing) {
      add(0, from);
      if (T.off && !from) { add(0.22, (P) => this.atStrap(P, h)); add(0.4, (P) => this.elbowBack(P, h)); add(0.6, (P) => this.behind(P, h)); add(0.86, (P) => this.free(P, h)); } else if (T.off) { add(0.36, (P) => this.elbowBack(P, h)); add(0.6, (P) => this.behind(P, h)); add(0.95, from); } else add(T.swing[0] + 0.3, from || ((P) => this.free(P, h)));
      const z = T.down ? T.down[1] - 0.12 : T.swing[1] + 0.06; if (T.down) add(T.swing[1] - 0.05, from || ((P) => this.free(P, h))); add(z - 0.2, (P) => this.round(P, h));
      if (a.kind === 'stow') { add(z, (P) => this.hover(P, h)); add(T.dig[0] + 0.14, st()); add(a.grab + 0.06, st()); add(T.close[0] + 0.02, (P) => this.zip(P, h, 1)); add(T.close[1], (P) => this.zip(P, h, 0)); add(T.close[1] + 0.2, (P) => this.round(P, h)); add(T.close[1] + 0.42, null); } else {
        add(z, (P) => this.zip(P, h, 0)); add(T.zip[1] - 0.02, (P) => this.zip(P, h, 1)); add(T.dig[0] + 0.14, st()); add(T.dig[1], st());
        if (T.close) { add(T.close[0] + 0.06, (P) => this.zip(P, h, 1)); add(T.close[1], (P) => this.zip(P, h, 0)); add(T.close[1] + 0.2, (P) => this.round(P, h)); add(T.close[1] + 0.42, null); } else add(a.free, to);
      }
    }
    if (T.on) { const o = T.on[0]; add(o, null); add(o + 0.24, (P) => this.behind(P, h)); add(o + 0.44, (P) => this.elbowBack(P, h)); add(o + 0.64, (P) => this.atStrap(P, h, 0.4)); add(o + 0.78, (P) => this.atStrap(P, h, 0, 0.03)); add(T.on[1] + 0.04, null); }
    return K;
  }
  otherKeys(a, s) {
    const T = a.T, o = 1 - a.h, K = [], add = (t, f) => K.push([Math.max(t, K.length ? K[K.length - 1][0] + 0.02 : 0), f]), G = this.A.gear;
    if (o === 0 ? G.phoneOn || G.smoking : G.umbBusy) return null; if (this.A.items.usesArm(o)) return null;
    if (a.v === 'side') { if (s.posed) return null; add(0.02, null); add(0.36, (P) => this.tug(P, o)); add(a.grab + 0.06, (P) => this.tug(P, o)); add(a.free + 0.02, null); return K; }
    if (a.v === 'over') { add(0.08, null); add(0.48, (P) => this.under(P, o)); add(a.grab + 0.1, (P) => this.under(P, o)); add(a.free, null); return K; }
    if (T.swing) {
      add(Math.max(0, T.swing[0] - 0.24), null); add(T.swing[0] + 0.04, (P) => this.atStrap(P, o, 0.25)); add(T.swing[0] + 0.36, (P) => this.atStrap(P, o, 0.5, -0.02));
      const g = a.v === 'ground' ? (P) => this.loop(P, o) : (P) => this.hold(P, o); add(T.swing[1] - 0.02, g); add(T.back[0] + (a.v === 'ground' ? 0.2 : 0.06), g);
      add(T.back[0] + 0.26, (P) => this.round(P, o)); add(T.back[0] + 0.5, (P) => this.atStrap(P, o, 0.4)); add(T.back[1] + 0.02, (P) => this.atStrap(P, o, 0, 0.02)); if (T.on) { add(T.on[1] - 0.3, (P) => this.atStrap(P, o)); add(T.on[1], null); } else add(T.back[1] + 0.28, null);
    } else if (T.on) { add(0.2, null); add(0.5, (P) => this.atStrap(P, o)); add(0.8, (P) => this.atStrap(P, o, 0, 0.03)); add(1, null); }
    return K;
  }
  // arm i at the present moment, from its list
  runKeys(P, i, K, t) {
    this.base.copy(P.arm[i]); const n = K.length; if (t <= K[0][0]) { if (K[0][1]) K[0][1](P); return; } if (t >= K[n - 1][0]) { if (K[n - 1][1]) K[n - 1][1](P); return; }
    let k = 0; while (k < n - 2 && t >= K[k + 1][0]) k++;
    const A = K[k], B = K[k + 1], u = ease(clamp((t - A[0]) / (B[0] - A[0]), 0, 1)); if (A[1]) A[1](P); this.t1.copy(P.arm[i]); P.arm[i].copy(this.base); if (B[1]) B[1](P); this.t1.blend(P.arm[i], u); P.arm[i].copy(this.t1);
  }

  // ------------------------------------------------------------ the body goes along
  // reaching back to the side pocket on side sd (also for the umbrella and the cigarettes)
  reach(P, sd, k, s) {
    const m = (s.posed ? 0.45 : 1) * k, l = s.posed ? 0 : k * (1 - 0.6 * this.A.locoW);
    P.hry += sd * 0.07 * l; P.sy += sd * 0.13 * m; P.cy += sd * 0.2 * m; P.sz -= sd * 0.1 * m; P.cz -= sd * 0.08 * m; P.sx += 0.05 * m; P.cx += 0.03 * m;
    P.hx -= sd * 0.03 * l; P.hy -= 0.018 * l; P.hrz -= sd * 0.035 * l; const u = sd > 0 ? 'u1' : 'u0'; P[u + 'z'] -= 0.03 * k; P[u + 'y'] -= 0.012 * k;
    P.ny += sd * 0.3 * k; P.ey += sd * 0.3 * k; P.nx += 0.07 * k; P.ex += 0.17 * k; P.nz -= sd * 0.06 * k;
  }
  body(P, s) {
    const a = this.on, V = this.V, sd = this.sd, os = -sd, l = 1 - 0.55 * this.A.locoW, st = s.posed ? 0 : l; if (V.pull > 0.001) this.reach(P, this.psd, V.pull, s);
    if (V.up > 0.001) { const k = V.up; P.sx += 0.1 * k; P.cx += 0.1 * k; P.sz += sd * 0.05 * k; P.cz += sd * 0.06 * k; P.cy -= sd * 0.1 * k; P.nx += 0.22 * k; P.ex += 0.12 * k; P.nz += os * 0.1 * k; P.ny += os * 0.12 * k; P.ez += os * 0.08 * k; P.hy -= 0.02 * k * st; P.hz -= 0.02 * k * st; P[(sd > 0 ? 'u1' : 'u0') + 'y'] += 0.03 * k; }
    // on one shoulder: it is held up a little, the body leans against the weight
    if (V.off > 0.001 && V.dn < 1) { const k = V.off * (1 - V.dn) * V.oo; P[(os > 0 ? 'u1' : 'u0') + 'y'] += 0.014 * k; P.sz += os * 0.02 * k; P.cz += os * 0.025 * k; P.nz -= os * 0.03 * k; }
    if (!a) return; const T = a.T, t = a.t;
    if (T.off) { const k = bump(0.05, 0.75, t); P.sz -= sd * 0.09 * k; P.cz -= sd * 0.1 * k; P.sy += sd * 0.06 * k; P.cy += sd * 0.17 * k; P[(sd > 0 ? 'u1' : 'u0') + 'y'] -= 0.02 * k; P[(sd > 0 ? 'u1' : 'u0') + 'z'] -= 0.028 * k; P.ny += sd * 0.2 * k; P.ey += sd * 0.2 * k; P.ex += 0.22 * k; P.hx += os * 0.022 * k * st; P.hy -= 0.012 * k * st; }
    if (T.swing) { const k = bump(T.swing[0], T.swing[1] + 0.12, t), j = T.back ? bump(T.back[0] - 0.06, T.back[1] + 0.1, t) : 0; P.hry += os * 0.08 * k * st - os * 0.05 * j * st; P.sy += os * 0.1 * k - os * 0.06 * j; P.cy += os * 0.14 * k - os * 0.1 * j; P.sx += 0.05 * k + 0.03 * j; P.hx += sd * 0.026 * (k + j) * st; P.hy -= 0.02 * k * st; P.sz += sd * -0.05 * (k + j); P.ny += os * 0.16 * k; P.ex += 0.2 * k; }
    if (T.dig) {
      // looking into it, bent over it a little, the weight on one leg, everything in small motion
      const w = sstep(T.zip[0] - 0.15, T.dig[0], t) * (1 - sstep(T.out[0], T.out[1], t)), q = a.seed, n1 = Math.sin(t * 5.3 + q), n2 = Math.sin(t * 3.7 + q * 2);
      P.sx += 0.08 * w; P.cx += 0.1 * w; P.nx += 0.2 * w; P.ex += 0.24 * w; P.ny += os * (0.1 + 0.05 * n2) * w; P.nz += os * 0.05 * w; P.hx += os * 0.03 * w * st; P.hrz += os * 0.03 * w * st; P.cy += (sd * -0.05 + 0.02 * n1) * w; P.cz += 0.015 * n2 * w; P[(sd > 0 ? 'u1' : 'u0') + 'y'] += (0.006 + 0.008 * n1) * w;
      if (a.kind === 'check') { const up = bump(T.dig[0] + 0.75, T.dig[0] + 1.35, t); P.ex -= 0.12 * up; P.ny += sd * 0.16 * up; }
    }
    if (T.on) { const o = T.on[0], k = bump(o + 0.02, o + 0.7, t), j = bump(o + 0.55, o + 0.95, t); P.cy += sd * 0.19 * k; P.sy += sd * 0.07 * k; P.sz -= sd * 0.06 * k; P.cz -= sd * 0.07 * k; P[(sd > 0 ? 'u1' : 'u0') + 'z'] -= 0.025 * k; P.ny += sd * 0.14 * k; P.ex += 0.1 * k; P.u0y += 0.024 * j; P.u1y += 0.024 * j; P.hy += (0.014 * j - 0.012 * k) * st; P.cx -= 0.04 * j; P.hx += os * 0.016 * k * st; }
    // one knee on the ground
    if (V.kn > 0.001) {
      stanceKnee(P, V.kn, os > 0 ? 1 : 0);
    }
  }
  pose(P, s, dt) {
    const a = this.on; this.dt = dt; this.live = !!a || this.sling || this.home > 0 || this.V.off > 0.001 || this.V.pull > 0.001 || this.V.up > 0.001; if (!this.live) return;
    this.body(P, s); this.setBag(P);
    if (a) for (const i of [0, 1]) { if (!a.keys[i]) continue; this.runKeys(P, i, a.keys[i], a.t); const k = ease(clamp(a.t / 0.26, 0, 1)); if (this.had[i] && k < 1) { this.t1.copy(P.arm[i]); P.arm[i].copy(this.snap[i]).blend(this.t1, k); } this.arm[i].copy(P.arm[i]); this.last1 = 1; }
    // (cut short: the arms find their own way back)
    else if (this.home > 0) for (const i of [0, 1]) { const k = sstep(0.35, 0.95, this.home); if (k > 0 && this.last1) { this.t1.copy(this.arm[i]); P.arm[i].blend(this.t1, k); } }
    if (!a && !this.home) this.last1 = 0;
    // (the umbrella, the cigarettes: the other hand pulls the bag round for them as well)
    if (!a && this.gk > 0.01 && !s.posed) { const o = this.psd > 0 ? 0 : 1, I = this.A.items; if (!I.usesArm(o) && !I.gearArm(o)) { this.t1.copy(P.arm[o]); this.tug(P, o); this.base.copy(P.arm[o]); P.arm[o].copy(this.t1); P.arm[o].blend(this.base, this.gk); } }
  }
  // onto the bag's bone, once the body stands as it will be drawn
  apply(P) {
    const c = this.c; if (!this.live) return false;
    if (this.V.dn > 0.001) { const f = chestFrame(P); _a.copy(this.Gp).sub(f.p).applyQuaternion(f.qi); _q.copy(f.qi).multiply(this.Gq); const k = sstep(0.8, 1, this.V.dn); this.Lp.lerp(_a, k); this.Lq.slerp(_q, k); }
    c.bagB.position.copy(this.Lp); c.bagB.quaternion.copy(this.Lq); return true;
  }

  // ------------------------------------------------------------ the straps
  // the joints of strap S as it is worn: skinned with the body
  worn(S, k, out, nrm) {
    const c = this.c, e = c.bag.userData.e || 0;
    if (!S.rest || S.e !== e) {
      S.e = e; const { path, nr, sw } = strapPath(S.sd, e), L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1], path[i][2] - path[i - 1][2])); S.len = L[L.length - 1] * SCALE;
      S.rest = Array.from({ length: CHAIN }, (_, j) => { const l = L[L.length - 1] * j / (CHAIN - 1); let i = 0; while (i < L.length - 2 && L[i + 1] < l) i++; const t = (l - L[i]) / (L[i + 1] - L[i] || 1), p = [0, 1, 2].map((q) => lerp(path[i][q], path[i + 1][q], t)); return { p: new V3(...p), n: new V3(...nr(p)).normalize(), w: sw(p).filter((x) => x[1] > 0.001).map(([b, x]) => [{ spine: 0, chest: 1, clL: 2, clR: 3, bag: 4 }[b], x]) }; });
    }
    const R = S.rest[k], sk = c.bag.skeleton; out.set(0, 0, 0); if (nrm) nrm.set(0, 0, 0); let n = 0;
    for (const [b, x] of R.w) { _m.multiplyMatrices(sk.bones[b].matrixWorld, sk.boneInverses[b]); _x.copy(R.p).applyMatrix4(_m); out.addScaledVector(_x, x); if (nrm) { _x.copy(R.n).transformDirection(_m); nrm.addScaledVector(_x, x); } n += x; }
    out.divideScalar(n || 1); if (nrm) nrm.normalize(); return out;
  }
  // after the skeleton is set: which of the two bags is seen, and how its straps lie
  place(s, dt) {
    const c = this.c, V = this.V, on = this.live && (V.off > 0.001 || V.open > 0.001 || V.up > 0.001) , show = on && !(s.fp && V.phi < 0.7);
    if (c.loose.visible !== show) c.loose.visible = show; if (c.bag.visible === on) c.bag.visible = !on; if (!on) { this.S[0].set = this.S[1].set = false; return; }
    const o = V.open; c.mouthB.scale.set(1 + 0.42 * o, 1, 1 + 0.35 * o); c.mouthB.position.y = 0.03 + 0.004 * o;
    this._i.copy(c.chest.matrixWorld).invert(); const root = c.root, os = -this.sd, h = clamp(dt, 0.004, 0.034), Bw = c.bagB.matrixWorld;
    for (const S of this.S) {
      const own = S.sd === this.sd, onIt = own ? V.so : V.oo, N = CHAIN, wn = own ? 1 : 1 - sstep(0.12, 0.6, V.off * Math.max(V.phi / PHS * 0.3, sstep(0.3, 1.2, V.phi)));
      // where each joint wants to be
      for (let k = 0; k < N; k++) this.worn(S, k, S.t[k], _e1.set(0, 0, 0));
      if (own && V.so < 1 && V.so > 0) { // slipping off outwards and down the arm
        const f = 1 - V.so; _a.set(S.sd * 0.1 * f, -0.13 * f, -0.05 * f).multiplyScalar(SCALE).applyQuaternion(root.quaternion); for (let k = 1; k < N - 1; k++) S.t[k].addScaledVector(_a, Math.sin(PI * k / (N - 1)));
      }
      if (!own && wn < 1) this.loopRound(S, os, 1 - wn, Bw);
      const pull = own ? sstep(0.25, 1, V.so) : V.oo;
      const a0 = _b.set(S.sd * 0.082, -0.01, -0.003).applyMatrix4(Bw), a1 = _c.set(S.sd * 0.134, -0.31, -0.005).applyMatrix4(Bw);
      if (!S.set || S.p[0].distanceToSquared(a0) > 0.5) { for (let k = 0; k < N; k++) { S.p[k].copy(S.t[k]); S.o[k].copy(S.t[k]); } S.set = true; }
      const seg = S.len / (N - 1), kp = pull >= 0.999 ? (own ? 1 : 1 - Math.exp(-26 * h)) : pull * (1 - Math.exp(-18 * h));
      for (let k = 1; k < N - 1; k++) { const p = S.p[k], q = S.o[k]; _x.copy(p).sub(q).multiplyScalar(Math.exp(-3.2 * h)); if (_x.lengthSq() > 0.01) _x.setLength(0.1); q.copy(p); p.add(_x); p.y -= 9.8 * h * h * (1 - pull); }
      for (let it = 0; it < 7; it++) {
        S.p[0].copy(a0); S.p[N - 1].copy(a1);
        for (let k = 0; k < N - 1; k++) { const p = S.p[k], q = S.p[k + 1], d = _x.copy(q).sub(p), l = d.length() || 1e-4, e = l > seg ? (l - seg) / l * 0.5 : (l - seg) / l * 0.3, w0 = k === 0 ? 0 : 1, w1 = k === N - 2 ? 0 : 1; if (w0 + w1 === 0) continue; const g = 2 / (w0 + w1); p.addScaledVector(d, e * w0 * g); q.addScaledVector(d, -e * w1 * g); }
        // (padded webbing does not fold)
        for (let k = 0; k < N - 2; k++) { const p = S.p[k], q = S.p[k + 2], d = _x.copy(q).sub(p), l = d.length() || 1e-4, m = seg * (k < 5 ? 1.8 : 1.4); if (l < m) { const e = (l - m) / l * 0.22; if (k > 0) p.addScaledVector(d, e); if (k < N - 3) q.addScaledVector(d, -e); } }
        if (pull < 0.99) for (let k = 1; k < N - 1; k++) this.outOf(S.p[k], 0.012);
      }
      if (kp > 0) for (let k = 1; k < N - 1; k++) { S.p[k].lerp(S.t[k], kp); if (kp >= 1) S.o[k].copy(S.p[k]); }
      this.bones(S, own ? pull : V.oo * wn, h);
    }
  }
  // the strap over the one shoulder, wherever round the body the bag hangs from it
  loopRound(S, os, w, Bw) {
    const c = this.c, ch = c.chest.matrixWorld, V = this.V, N = CHAIN, L = this._L || (this._L = Array.from({ length: 7 }, () => new V3())), ph = V.phi, dx = -os * Math.sin(ph), dz = Math.cos(ph);   // away from the bag
    L[0].set(S.sd * 0.082, -0.01, -0.003).applyMatrix4(Bw); L[6].set(S.sd * 0.134, -0.31, -0.005).applyMatrix4(Bw);
    const e = c.bag.userData.e || 0.01, put = (v, x, y, z) => { v.set(os * 0.108 + x, y, -0.02 + z); this.ell(v, 0.004 + e); v.applyMatrix4(ch); };
    put(L[1], -dx * 0.05, 0.19 + e * 0.5, -dz * 0.05); L[2].set(os * 0.108, 0.222 + e * 0.5, -0.02).applyMatrix4(ch); put(L[3], dx * 0.09, 0.15, dz * 0.09); put(L[4], dx * 0.13, 0.03, dz * 0.13); put(L[5], dx * 0.09 + os * 0.05, -0.08, dz * 0.09);
    const D = this._D || (this._D = new Float32Array(7)); D[0] = 0; for (let i = 1; i < 7; i++) D[i] = D[i - 1] + L[i].distanceTo(L[i - 1]); for (let k = 0, i = 0; k < N; k++) { const l = D[6] * k / (N - 1); while (i < 5 && D[i + 1] < l) i++; _x.copy(L[i]).lerp(L[i + 1], (l - D[i]) / (D[i + 1] - D[i] || 1)); S.t[k].lerp(_x, w); }
  }
  // out of the trunk, seen from above an oval (chest space)
  ell(v, g) { if (v.y > 0.17 || v.y < -0.42) return false; const rx = 0.168 + g, rz = 0.118 + g, zc = -0.004, q = Math.hypot(v.x / rx, (v.z - zc) / rz); if (q >= 1 || q < 1e-4) return false; v.x /= q; v.z = zc + (v.z - zc) / q; return true; }
  outOf(p, g) { _y.copy(p).applyMatrix4(this._i); if (this.ell(_y, g)) p.copy(_y.applyMatrix4(this.c.chest.matrixWorld)); }
  // the joints as bones: along the strap, its outside away from the body
  bones(S, wn, h) {
    const N = CHAIN, c = this.c, B = c.chain[S.i], Bw = c.bagB.matrixWorld; _z.set(0, 0, 1).transformDirection(Bw);
    c.chest.getWorldPosition(_c);
    for (let k = 0; k < N; k++) {
      const p = S.p[k], T = _d.copy(S.p[Math.min(N - 1, k + 1)]).sub(S.p[Math.max(0, k - 1)]).normalize();
      this.worn(S, k, _x, _a); _b.copy(p).sub(_c); _b.y = Math.max(0, _b.y - 0.15) * 3; if (_b.lengthSq() < 1e-6) _b.copy(_z); _b.normalize(); _b.lerp(_z, 0.55 * (1 - clamp(this.V.oo * (S.sd === this.sd ? 0 : 1), 0, 1))).normalize(); _a.lerp(_b, 1 - wn);
      const n = S.n[k]; n.lerp(_a, wn > 0.99 ? 1 : 1 - Math.exp(-16 * h)); n.addScaledVector(T, -n.dot(T)); if (n.lengthSq() < 1e-5) n.copy(UPY).addScaledVector(T, -T.y); n.normalize();
      _y.copy(T).negate(); _x.crossVectors(_y, n).normalize(); B[k].matrixWorld.makeBasis(_x, _y, n).scale(_e1.set(SCALE, SCALE, SCALE)).setPosition(p);
    }
  }
}
