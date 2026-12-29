// What he does while nothing is going on. Three things lie over each other here:
//   the way he stands: the hands in the pockets, the arms crossed, the thumbs on the straps ... for
//     a while, then another way (pockets and straps go along on a quiet walk);
//   the small things everybody does now and then (wear/idles.js);
//   and a few with the whole body: a lace tied, the hands on the knees after running, a stretch, a
//     look at the sole of the shoe.
// Which of them come depends on how things are: out of breath, cold, dark, rain, music on the ears.
import * as THREE from 'three';
import { TAU, HIP_Y, qE, chestFrame, hipFrame, lerp, sstep, armIK, armFK, armIKRoot, stanceKnee, ANKLE, BALL, Arm } from './ik.js';
import { idleAt, pickIdle, IDLE_T } from '../wear/idles.js';

const hill = (a, b, c, d, x) => sstep(a, b, x) * (1 - sstep(c, d, x));
const T1 = new Arm(), _p = new THREE.Vector3(), _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _e = new THREE.Quaternion(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4();

// [name, how often, only standing]. The arms of each way to stand: way() below
const WAYS = { loose: 3.2, pockets: 2.6, pocket: 1.8, straps: 1.6, strap: 1.3, cross: 1.2, hip: 0.9, clasp: 1.0, wrist: 0.7 };
const WALKS = new Set(['pockets', 'pocket', 'straps', 'strap']);
// his own ones, in seconds
const OWN = { phone: [7, 11], straps: [1.9, 1.9], stretch: [3.6, 3.6], look: [4.2, 4.2], look2: [3.4, 3.4], neck1: [3.4, 3.4], kick: [1.8, 1.8], lace: [5.4, 6.4], knees: [3.4, 6], twist: [3.6, 4.2], sole: [2.9, 3.3], music: [7, 12], roof: [4.4, 5.6] };
// (these leave the hands alone)
const CALM = new Set(['look', 'look2', 'behind', 'roll', 'sigh', 'neck1', 'toes', 'tap', 'kick', 'leg', 'up', 'music', 'roof']);
export const ALL = [...Object.keys(OWN), ...Object.keys(IDLE_T)];

export class Idles {
  constructor(A) {
    this.A = A; this.c = A.c; this.way = 'loose'; this.side = 1; this.next = 2 + Math.random() * 3; this.k = [0, 0]; this.on = ['loose', 'loose']; this.sd = [1, 1]; this.bk = 0; this.bw = 'loose';
    this.act = null; this.t = 0; this.out = 0; this.wait = 5; this.last = []; this.walkT = 0;
  }
  // an arm nothing else wants
  free(i, s) { const A = this.A, I = A.items; return !I.usesArm(i) && !I.gearArm(i) && !(i && s.umbrella) && !A.board.active && !A.board.want; }

  update(s, dt, still) {
    const A = this.A, air = s.air || null, walk = !still && s.grounded && s.speed > 0.5 && s.speed < 2.3 && A.runK < 0.05 && !A.board.active;
    this.walkT = walk ? this.walkT + dt : 0;
    const off = s.fp || s.scene || s.posed || A.emote || s.inWater > 0 || !s.grounded || A.board.active || s.car;
    // ---- the way he stands
    this.next -= dt;
    if (off) { this.way = 'loose'; this.next = Math.max(this.next, 1.5); } else if (!still && !(walk && WALKS.has(this.way))) { if (this.way !== 'loose') { this.way = 'loose'; } this.next = walk ? Math.min(this.next, 9) : 3 + Math.random() * 4; if (walk && this.next < 0) this.pick(s, true); } else if (this.next < 0) this.pick(s, walk);
    for (const i of [0, 1]) {
      const want = this.uses(this.way, this.side, i) && this.free(i, s) ? this.way : 'loose';
      // (out of the pocket first, then into the next way)
      if (this.on[i] !== want || this.sd[i] !== this.side) { this.k[i] = Math.max(0, this.k[i] - dt / (off || !still && !walk ? 0.28 : 0.5)); if (this.k[i] === 0) { this.on[i] = want; this.sd[i] = this.side; } } else this.k[i] = want === 'loose' ? 0 : Math.min(1, this.k[i] + dt / 0.75);
    }
    if (this.bw !== this.way) { this.bk = Math.max(0, this.bk - dt / 0.6); if (!this.bk) this.bw = this.way; } else this.bk = still ? Math.min(1, this.bk + dt / 0.8) : Math.max(0, this.bk - dt / 0.4);
    // ---- something done with it
    if (this.act) {
      this.t += dt;
      if (!still || off || A.items.busy || A.items.pack.on || (!CALM.has(this.act.name) && !(this.free(0, s) && this.free(1, s)))) this.out += dt / 0.26;
      if (this.t > this.act.dur || this.out >= 1) { this.act = null; this.out = 0; this.wait = 3.5 + Math.random() * 6.5; }
      return;
    }
    if (!still || off) { this.wait = Math.max(this.wait, 1.6 + Math.random() * 1.5); if (still || !s.grounded) return; }
    // out of breath: that comes first
    if (still && !off && A.tired > 0.42 && A.idleT > 0.25 && A.idleT < 1.6 && this.free(0, s) && this.free(1, s) && this.last[0] !== 'knees') { this.begin('knees', 3 + A.tired * 4); return; }
    if (!still || off) return;
    this.wait -= dt; if (this.wait > 0 || A.idleT < 2.2) return;
    const I = A.items; if (I.busy || I.pack.on || I.meal.on || I.look.on) return;
    this.choose(s, air);
  }
  begin(name, dur) {
    const q = OWN[name]; this.act = { name, dur: dur || (q ? lerp(q[0], q[1], Math.random()) : IDLE_T[name] * (0.92 + Math.random() * 0.24)), side: Math.random() < 0.62 ? 1 : 0, wt: this.A.weightT < 0 ? 1 : 0 };
    this.A.weightTimer = Math.max(this.A.weightTimer, this.act.dur);
    this.t = 0; this.out = 0; this.last.unshift(name); if (this.last.length > 5) this.last.pop();
  }
  uses(way, sd, i) { return way === 'loose' ? false : way === 'pocket' || way === 'strap' || way === 'hip' ? i === sd : true; }
  pick(s, walk) {
    const L = []; for (const k in WAYS) { if (walk && !WALKS.has(k) && k !== 'loose') continue; let w = WAYS[k]; if (k === this.way) w *= k === 'loose' ? 0.5 : 0.12; if (k === 'cross' && s.air && s.air.t < 9) w *= 1.8; if (k[0] === 'p' && s.air && s.air.t < 13) w *= 1.7; if ((k === 'straps' || k === 'strap') && (this.A.items.pack.away || this.c.bag.visible === false)) w = 0; L.push([k, w]); }
    this.way = pickIdle(L, Math.random()); this.side = Math.random() < 0.6 ? 1 : 0; this.next = (this.way === 'loose' ? 5 : 9) + Math.random() * 13;
    if (this.way === 'hip') { this.A.weightT = this.side ? 1 : -1; this.A.weightTimer = Math.max(this.A.weightTimer, this.next * 0.7); }
    if (!walk && this.way !== 'loose' && Math.random() < 0.5) this.A.newStance(undefined, this.way === 'cross' ? 0.5 + 0.9 * Math.random() : Math.random());
  }
  choose(s, air) {
    const A = this.A, I = A.items, f0 = this.free(0, s) && !I.held, f1 = this.free(1, s) && !I.held, both = f0 && f1, cold = air && air.out > 0.5 && air.t < 8, rain = s.rain > 0.12, day = air && air.day, out = !air || air.out > 0.5, L = [];
    const add = (n, w) => { const k = this.last.indexOf(n); L.push([n, w * (k < 0 ? 1 : 0.08 + 0.15 * k)]); };
    // (these leave the hands alone)
    add('look', 2.2); add('look2', 1.8); add('behind', 1.4); add('roll', 1.2); add('sigh', 1.2); add('neck1', 1.2); add('toes', 1.6); add('tap', 1.4); add('kick', 1.1); add('leg', 0.9); if (out) add('up', 1.5);
    if (I.hp.on) add('music', 7);
    if (both) {
      add('hands', 1); add('scratch', 1.5); add('neck', 1.6); add('hair', this.c.hairUp ? 0 : 1.2); add('nose', 1); add('eyes', 0.8 + A.tired); add('sleeve', 1.2); add('thumb', 0.8); add('watch', 0.8);
      add('yawn', 1.1); add('wipe', 0.9); add('dust', 1.1); add('knuckles', 0.9); add('pull', 1); add('back', 1.1); add('pat', 1); add('chin', 1); add('ear', 1.1); add('swing', 0.9); add('stretch', 1.1); add('twist', 1); add('sole', 0.9);
      if (!this.A.items.pack.away) add('straps', 1.4); if (!rain) add('phone', 2.4); if (day && !rain && out) add('shade', 1);
      if (cold) { add('cold', 3); add('bounce', 3); add('hug', 2); } if (A.unrest > 0.3) { add('cold', 1.5); add('hug', 3); add('scratch', 3); add('hands', 3); }
      if (!rain && !s.umbrella && A.roomy && A.roomy()) add('lace', 1.5);
    }
    this.begin(pickIdle(L, Math.random()));
  }

  // ------------------------------------------------------------ poses
  // the arms of a way to stand: arm i, sd its side; mv: how much he is walking
  arm(P, i, way, side, mv) {
    const A = this.A, sd = i ? 1 : -1, a = P.arm[i], t = A.t, br = Math.sin(t * 1.55 + i) * 0.004;
    switch (way) {
      // (the hand goes on moving a little in there)
      case 'pockets': case 'pocket': this.pocketed(P, i, t); break;
      case 'straps': case 'strap': armIK(a, sd, 0.2, 0.0 + br + (way === 'strap' ? -0.02 : 0), 0.125, 0.75, -1, -0.15, 0, -0.05, -0.55, [-0.5, 0.15, -0.9]); a.g = 0.8; break;
      case 'cross': if (i === side) { armIK(a, sd, -0.098, -0.012 + br, 0.205, 1, -0.7, 0.2); this.turn(P, i, -0.72, 0.3, -0.62, -0.5, -0.1, -0.86); a.g = 0.34; } else { armIK(a, sd, -0.085, -0.052 + br, 0.145, 1, -0.7, 0.2); this.turn(P, i, -0.8, 0.12, -0.58, -0.4, 0.1, -0.9); a.g = 0.15; } break;
      case 'hip': armIK(a, sd, 0.185, -0.17, 0.02, 1, 0.05, -0.6, -0.6, 0.5, -1.1); a.g = 0.35; break;
      case 'clasp': armIK(a, sd, 0.045, -0.215 - i * 0.024 + br, 0.225 + i * 0.012, 1, -0.3, -0.3, 0.1, 0.1, -0.28); a.g = 0.45; break;
      // one hand round the other wrist
      case 'wrist': if (i === side) armIK(a, sd, -0.035, -0.195 + br, 0.235, 1, -0.3, -0.35, 0.1, 0.05, 0.05); else armIK(a, sd, 0.06, -0.235 + br, 0.205, 1, -0.25, -0.35, -0.1, 0.05, 0); a.g = i === side ? 0.62 : 0.3; break;
      default:
    } void mv;
  }
  // the hand itself turned (chest space, x outward): the fingers along (fx, fy, fz), the palm towards (px, py, pz)
  turn(P, i, fx, fy, fz, px, py, pz) {
    const sd = i ? 1 : -1, a = P.arm[i]; _y.set(-fx * sd, -fy, -fz).normalize(); _x.set(-px, -py * sd, -pz * sd).addScaledVector(_y, -_x.set(-px, -py * sd, -pz * sd).dot(_y)).normalize(); _z.crossVectors(_x, _y);
    _e.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); _r.copy(a.up).multiply(a.lo).invert(); a.hand.copy(_r).multiply(_e); const an = 2 * Math.acos(Math.min(1, Math.abs(a.hand.w))); if (an > 1.25) a.hand.slerp(_e.identity(), 1 - 1.25 / an);
  }
  // the hand in the front pocket of the trousers: the wrist at its edge, the fingers down along the thigh
  pocketed(P, i, t) {
    const sd = i ? 1 : -1, a = P.arm[i], f = 'f' + i, leg = Math.atan2(P[f + 'z'] - P.hz, HIP_Y + P.hy - P[f + 'y']);
    hipFrame(P, _p, _q); _v.set(sd * 0.146, -0.022 + 0.004 * Math.sin(t * 0.7 + i), 0.026).applyQuaternion(_q).add(_p); armIKRoot(P, a, sd, _v.x, _v.y, _v.z, 1, 0.1, -0.75, 0, 0, 0);
    const c = chestFrame(P); _r.copy(c.q).multiply(a.up).multiply(a.lo).invert(); a.hand.copy(_r).multiply(_q).multiply(qE(_e, 0.1 - leg * 0.8, sd * 0.25, -sd * 0.24)); a.g = 0.3; a.p = 1;
  }
  pose(P, s) {
    const A = this.A, mv = A.locoW;
    for (const i of [0, 1]) { const k = this.k[i]; if (k <= 0) continue; T1.copy(P.arm[i]); this.arm(P, i, this.on[i], this.sd[i], mv); const e = sstep(0, 1, k); T1.blend(P.arm[i], e); P.arm[i].copy(T1); if (this.on[i] === 'pocket' || this.on[i] === 'pockets') { P['u' + i + 'y'] += 0.008 * e; P['u' + i + 'z'] += 0.008 * e; } }
    if (this.bk > 0) { const k = sstep(0, 1, this.bk) * (1 - mv), d = this.side ? 1 : -1; if (this.bw === 'pockets') { P.sx -= 0.02 * k; P.cx += 0.035 * k; P.ex -= 0.02 * k; } else if (this.bw === 'cross') { P.sx -= 0.035 * k; P.hz += 0.012 * k; } else if (this.bw === 'hip') { P.hrz += d * 0.035 * k; P.sz -= d * 0.03 * k; P.cz -= d * 0.02 * k; P.hx += d * 0.014 * k; } else if (this.bw === 'straps') { P.cx -= 0.03 * k; } }
    void s;
  }
  stretch(P, t, T) {
    const u = hill(0.3, 1.0, T - 0.8, T, t), sb = Math.sin(sstep(1.1, 2.9, t) * TAU) * sstep(1.0, 1.3, t);
    for (const i of [0, 1]) { armIK(P.arm[i], i ? 1 : -1, lerp(0.14, 0.07, u), lerp(0.05, 0.62, u), lerp(0.28, 0.0, u), 1, -0.1, 0.2, 0, 0.2, 0.3, [-0.3, 1, 0.1]); P['u' + i + 'y'] += 0.03 * u; }
    P.sx -= 0.1 * u; P.cx -= 0.08 * u; P.cz += sb * 0.24; P.sz += sb * 0.14; P.hx -= sb * 0.03; P.ex -= 0.15 * u; P.hy += 0.012 * u; P.f0y += 0.03 * u; P.f1y += 0.03 * u; P.f0p += 0.35 * u; P.f1p += 0.35 * u; this.c.fig.life.shutI = 0.8 * u;
  }
  // how much of the thing done shows at this moment
  get w() { const a = this.act; return a ? hill(0, Math.min(0.4, a.dur * 0.2), a.dur - 0.5, a.dur, this.t) * (1 - sstep(0, 1, this.out)) : 0; }
  // the thing done, onto the pose P (blended with w afterwards)
  poseAct(P, s) {
    const a = this.act, A = this.A, t = this.t, T = a.dur, side = a.side, sd = side ? 1 : -1, n = a.name, L = this.c.fig.life, wt = a.wt;    // wt: the foot without weight on it
    if (IDLE_T[n]) {
      const I = idleAt(n, t, T, n === 'leg' || n === 'tap' ? wt : side, A.unrest || 0), V = I.v;
      for (const i of [0, 1]) if (I.w[i] > 0.002) { const q = I.arm[i]; armIK(T1, i ? 1 : -1, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7], q[8]); T1.g = q[9]; P.arm[i].blend(T1, I.w[i]); }
      P.sx += V[0]; P.sy += V[1]; P.sz += V[2]; P.cx += V[3]; P.cy += V[4]; P.cz += V[5]; P.nx += V[6]; P.ny += V[7]; P.nz += V[8]; P.ex += V[9]; P.ey += V[10]; P.ez += V[11];
      P.u0y += I.sh[0]; P.u1y += I.sh[1]; P.u0z += I.sh[2]; P.u1z += I.sh[3]; P.hx += I.hx; P.hy += I.hy; P.hz += I.hz; P.hry += I.turn;
      for (const i of [0, 1]) { const q = I.ft[i], f = 'f' + i; P[f + 'y'] += q[0]; P[f + 'z'] += q[1]; P[f + 'p'] += q[2]; P[f + 'w'] += (i ? 1 : -1) * q[3]; P[f + 'c'] *= q[4]; }
      if (I.fing[0] || I.fing[1]) A.P.fingers = I.fing; L.shutI = I.shut; L.jawI = I.jaw; L.look[0] = I.gx; L.look[1] = I.gy;
      return;
    }
    const f = 'f' + wt, fd = wt ? 1 : -1;
    switch (n) {
      case 'phone': {
        // check messages: phone out of the front pocket, head down, the thumb scrolling, back in
        const G = A.gear, tm = G.phoneTiming(t, t > T - 0.8 ? t - (T - 0.8) : -1), k = tm.k, up = hill(T * 0.5, T * 0.56, T * 0.64, T * 0.7, t);
        G.phoneBlend(P, k, (Q) => G.phoneUseArm(Q)); G.phoneVis = Math.max(G.phoneVis, tm.vis);
        // (once he looks up, whether somebody comes)
        P.nx += 0.18 * k - 0.12 * up; P.ex += 0.28 * k - 0.26 * up; P.ey += 0.1 * k + 0.35 * sd * up; P.ny += 0.25 * sd * up; P.ez += 0.08 * k * (1 - up); P.cx += 0.04 * k; break;
      }
      case 'straps': {
        // both straps taken and the bag hitched up, with a small jolt out of the knees
        const h = Math.sin(sstep(0.5, 1.3, t) * Math.PI), d = Math.sin(sstep(0.35, 0.75, t) * Math.PI);
        for (const i of [0, 1]) { armIK(P.arm[i], i ? 1 : -1, 0.195, 0.01 + h * 0.05, 0.12, 0.7, -1, -0.2, 0, 0, -0.6, [-0.5, 0.1, -0.9]); P.arm[i].g = 0.82; P['u' + i + 'y'] += 0.026 * h; }
        P.hy += h * 0.016 - d * 0.03; P.cx -= h * 0.06 - d * 0.04; P.sx += d * 0.05; break;
      }
      case 'stretch': {
        this.stretch(P, t, T); break;
      }
      case 'look': case 'look2': {
        // about: one side, then the other; the shoulders and the hips go along
        const q = n === 'look' ? Math.sin(sstep(0.3, T - 0.4, t) * TAU) * sd : Math.sin(sstep(0.3, T - 0.4, t) * Math.PI) * sd;
        P.ny += q * 0.42; P.ey += q * 0.5; P.cy += q * 0.17; P.sy += q * 0.08; P.hry += q * 0.04; P.ex -= Math.abs(q) * 0.05; L.look[0] = 0.5 * q; break;
      }
      case 'neck1': { const q = Math.sin(sstep(0.3, T - 0.3, t) * TAU) * sd; P.nz += q * 0.28; P.ez += q * 0.18; P.nx += 0.05; P.cz -= q * 0.03; L.shutI = 0.5 * Math.abs(q); break; }
      case 'kick': {
        // something small on the ground, sent off with the foot
        const k = Math.sin(sstep(0.3, 1.3, t) * Math.PI), sw = sstep(0.55, 0.95, t);
        P[f + 'y'] += 0.06 * k; P[f + 'z'] += lerp(-0.12, 0.2, sw) * k; P[f + 'p'] += 0.2 * k; P[f + 'c'] = 1 - k; P.ex += 0.16 * k; P.nx += 0.1 * k; P.sx += 0.03 * k; P.hry -= fd * 0.06 * lerp(-1, 1, sw) * k; break;
      }
      // turning at the waist, the arms flung round after it
      case 'twist': {
        const w = hill(0.1, 0.6, T - 0.7, T - 0.1, t), q = Math.sin(t * 3.6), q1 = Math.sin(t * 3.6 - 0.55); P.hry += 0.1 * q * w; P.sy += 0.26 * q * w; P.cy += 0.34 * q * w; P.ny += 0.14 * q * w; P.ey += 0.1 * q * w; P.hy -= 0.018 * w;
        for (const i of [0, 1]) { const d = i ? 1 : -1, r = q1 * d; armIK(T1, d, lerp(0.17, r > 0 ? 0.2 : -0.06, Math.abs(r)), -0.14 + 0.05 * Math.abs(r), lerp(0.2, r > 0 ? -0.08 : 0.24, Math.abs(r)), 1, 0.05, -0.4, 0, 0, 0.1); T1.g = 0.35; P.arm[i].blend(T1, w); }
        for (const i of [0, 1]) { const p = 0.3 * Math.max(0, q * (i ? -1 : 1)) * w, g = 'f' + i; P[g + 'p'] += p; P[g + 'y'] += BALL * Math.sin(p) - ANKLE * (1 - Math.cos(p)); P[g + 'z'] += BALL * (1 - Math.cos(p)) + ANKLE * Math.sin(p); } break;
      }
      // what is that under the shoe: the foot turned up behind, a look down over the shoulder
      case 'sole': {
        const k = hill(0.15, 0.8, T - 0.9, T - 0.2, t), d = fd; P[f + 'y'] += 0.36 * k; P[f + 'z'] -= 0.3 * k; P[f + 'x'] += d * 0.05 * k; P[f + 'p'] += 1.55 * k; P[f + 'c'] = 1 - sstep(0, 0.2, k); P.hx -= d * 0.045 * k; P.hrz -= d * 0.05 * k;
        P.sx += 0.05 * k; P.sz += d * 0.1 * k; P.sy += d * 0.16 * k; P.cy += d * 0.2 * k; P.cz += d * 0.07 * k; P.ny += d * 0.36 * k; P.ey += d * 0.4 * k; P.nx += 0.2 * k; P.ex += 0.34 * k; L.look[0] = 0.4 * d; L.look[1] = -0.7 * k;
        const o = wt ? 0 : 1; armFK(T1, o ? 1 : -1, 0.1, 0.85, 0.4, 0, 0, -0.1); T1.g = 0.12; P.arm[o].blend(T1, 0.75 * k); armFK(T1, d, 0.25, 0.35, 0.3, 0, 0, 0); T1.g = 0.2; P.arm[wt].blend(T1, 0.7 * k); break;
      }
      // music on the ears: the head goes with it, a heel, a shoulder
      case 'music': {
        const w = hill(0, 1.2, T - 1.2, T, t), b = t * TAU * 0.82, d = 0.5 - 0.5 * Math.cos(b * 2), h = Math.sin(b); P.nx += 0.07 * d * w; P.ex += 0.1 * d * w; P.ez += 0.05 * h * w; P.cz += 0.03 * h * w; P.hx += 0.012 * h * w; P.hy -= 0.012 * d * w; P.u0y += 0.007 * Math.max(0, h) * w; P.u1y += 0.007 * Math.max(0, -h) * w;
        const p = 0.24 * (1 - d) * w; P[f + 'p'] += p; P[f + 'y'] += BALL * Math.sin(p) - ANKLE * (1 - Math.cos(p)); P[f + 'z'] += BALL * (1 - Math.cos(p)) + ANKLE * Math.sin(p); L.shutI = 0.5 * hill(1.5, 2.3, T - 2.4, T - 1.6, t); break;
      }
      // a lace: down on one knee, both hands at the shoe, up again
      case 'lace': {
        const k = hill(0, 0.95, T - 1.0, T - 0.05, t), on = hill(0.85, 1.25, T - 1.35, T - 1.0, t), lead = side, d = sd, q = t * 5.2; stanceKnee(P, k, lead);
        P.sx += 0.3 * k; P.cx += 0.2 * k; P.nx += 0.16 * k; P.ex += 0.1 * k; P.hz += 0.03 * k; P.cy += 0.03 * Math.sin(q * 0.7) * on; L.look[1] = -0.6 * k;
        // (loops: the hands come together and draw apart)
        const pull = 0.5 - 0.5 * Math.cos(q); for (const i of [0, 1]) { const e = i ? 1 : -1; armIKRoot(P, T1, e, d * 0.15 + e * (0.035 + 0.05 * pull * on), 0.15 + 0.03 * Math.sin(q + i * 1.7) * on, 0.315 + 0.012 * Math.cos(q * 1.3 + i), 1, -0.15, -0.3, 0, 0.15, 0, [-0.6, -0.7, -0.1]); T1.g = 0.6 + 0.2 * Math.sin(q + i) * on; P.arm[i].blend(T1, sstep(0.35, 0.95, k)); } break;
      }
      // out of breath: bent over, the hands on the knees, the back going up and down
      case 'knees': {
        const k = hill(0, 0.6, T - 0.9, T - 0.05, t), b = Math.sin(t * lerp(6.4, 4.2, t / T)), up = hill(T * 0.45, T * 0.55, T * 0.68, T * 0.8, t);
        P.hy -= 0.085 * k; P.hz -= 0.11 * k; P.hrx += 0.36 * k; P.sx += (0.42 + 0.03 * b) * k; P.cx += (0.2 + 0.05 * b) * k; P.nx += (-0.12 - 0.3 * up) * k; P.ex += (0.1 - 0.35 * up) * k; P.k0 = lerp(P.k0, 0.3, k); P.k1 = lerp(P.k1, 0.3, k); L.jawI = (0.22 + 0.12 * b) * k; P.u0y += 0.012 * b * k; P.u1y += 0.012 * b * k;
        for (const i of [0, 1]) { const e = i ? 1 : -1, g = 'f' + i; P[g + 'x'] = lerp(P[g + 'x'], e * 0.155, k * 0.7); armIKRoot(P, T1, e, e * 0.17, 0.53, 0.145, 1, 0.1, -0.35, -0.5, 0.3, 0, [-0.2, -1, -0.2]); T1.g = 0.22; P.arm[i].blend(T1, sstep(0.15, 0.9, k)); } break;
      }
      // the face up, the eyes shut, a long breath
      case 'roof': { const k = hill(0.2, 1.4, T - 1.3, T - 0.2, t); P.nx -= 0.26 * k; P.ex -= 0.26 * k; P.cx -= 0.07 * k; P.sx -= 0.03 * k; L.shutI = k; break; }
      default:
    }
  }
}
