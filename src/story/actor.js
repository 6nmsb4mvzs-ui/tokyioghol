// Somebody of the story: a full figure (player/figure.js) moved by the common pose (npc/pose.js)
// with the story's own poses on top. The player's own figure is moved the same way in a scene.
import { INK, HAND_INK } from '../wear/ink.js';
import * as THREE from 'three';
import { AIR } from '../gfx/air.js';
import { Figure, makeBones, tex, MOODS } from '../player/figure.js';
import { posePerson, gaitOf, NB, BI, Q, OFF } from '../world/npc/pose.js';
import { BONES, REST } from '../wear/rig.js';
import { POSES, EXTRA } from './poses.js';
import { Acting } from './acting.js';
import { clasp } from './props.js';
import { U } from '../gfx/materials.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a)), { sin, cos, max, min, hypot, atan2, abs } = Math;
// (these hang their heads, or lie)
const DOWN = new Set(['collapsed', 'lying', 'curled', 'held', 'heldgone', 'knees', 'slump', 'slump2', 'sleepchair', 'kneelover', 'doze', 'lace', 'pump']);
const ONES = new Float32Array(NB * 3).fill(1);
// what a mood changes in the paint (the rest is moved: Life in player/figure.js)
const PAINT = { cry: { tears: 1, tired: 1 }, numb: { tired: 1 }, tired: { tired: 1 } };
const _v = new THREE.Vector3();
// the small things somebody does while they stand or sit there in a scene
const CALM = [['neck', 1.6], ['hair', 1.4], ['nose', 0.8], ['sigh', 1.6], ['sleeve', 1.4], ['scratch', 1], ['thumb', 1.6], ['roll', 0.6]];

const LIMBS = [['head', 'head', 0.125, 0.09], ['hips', 'chest', 0.165], ['chest', 'neck', 0.15], ...['L', 'R'].flatMap((d) => [['th' + d, 'sh' + d, 0.09], ['sh' + d, 'ft' + d, 0.075], ['up' + d, 'lo' + d, 0.065], ['lo' + d, 'hand' + d, 0.045]])];
export class Actor {
  // o: cast entry { id, sex, face, skin, hair, outfit, h: height factor, gait } or { char } for the player
  constructor(game, o) {
    this.g = game; this.id = o.id; this.o = o; this.x = this.y = this.z = 0; this.yaw = this.yawT = 0; this.v = 0; this.path = null; this.pose = 'stand'; this.ext = {}; this.mood = ''; this.mouth = 0; this.blinkT = 1 + Math.random() * 3; this.gone = false; this.alpha = 1; this.up = 0;
    if (o.char) { const c = o.char; this.char = c; this.root = c.root; this.fig = c.fig; this.sc = c.root.scale.x; this.bones = c.bones || c.fig.sk.bones; } else {
      this.root = new THREE.Group(); this.root.name = 'story:' + o.id; const B = makeBones(); this.bones = B.list; this.root.add(B.bones.root); this.root.updateMatrixWorld(true);
      this.sk = new THREE.Skeleton(B.list); this.sc = o.h || 0.92; this.root.scale.setScalar(this.sc);
      this.fig = new Figure(this.root, this.sk, { sex: o.sex, q: 1, face: o.face, skin: { ink: INK[o.id], handInk: HAND_INK[o.id], ...o.skin }, hair: o.hair, hood: !!o.hood, S: 512 });
      this.ready = Promise.all([this.fig.ready, this.fig.set(o.outfit)]);
    }
    if (!Array.isArray(this.bones)) this.bones = Object.values(this.bones); this.byName = Object.fromEntries(this.bones.map((b) => [b.name, b])); this.bl = BONES.map((n) => this.byName[n]);
    this.faces = {}; this.seed = o.seed ?? (o.id.charCodeAt(0) * 7 + o.id.length * 13) % 97 / 9.7;
    this.n = { G: gaitOf(o.gait || [0.4, 0.5, 0.4, 0.5, o.sex ? 0.7 : 0.3, 0.4, 0.4]), k: {}, kt: {}, v: 0, ph: 0, seed2: this.seed, sc: this.sc, S: ONES, legK: 1, strideM: 1.36, seat: 0.45, gv: 0, look: [0, 0], noIdle: 1, mv: 'story', mw: { story: 1 }, lay: {}, ext: {}, t0: 0, fid: o.fid || CALM };
    this.lookK = 0; this.act = new Acting(this);
  }
  // everything it takes to draw a mood without a hitch later
  warm(moods = []) { return Promise.all(moods.filter((m) => PAINT[m]).map((m) => this.face(m).p)); }
  face(mood) {
    if (!PAINT[mood]) return { t: this.fig.open }; let e = this.faces[mood]; if (e) return e; e = this.faces[mood] = { t: null };
    e.p = this.fig.job({ t: 'face', f: this.fig.paintOf({ ...(this.fig.o.face), ...PAINT[mood] }), S: 1024 }).then((r) => { e.t = tex(r.data, r.S, true); }); return e;
  }
  place(x, y, z, yaw) { this.x = x; this.y = y; this.z = z; if (yaw !== undefined) this.yaw = this.yawT = yaw; return this; }
  // take up a pose; at: { seat: height of the seat, h: height of what they lie on }
  take(pose, o = {}) {
    if (!POSES[pose]) { console.warn('no pose', pose); pose = 'stand'; }
    if (pose === 'tie' && POSES[this.pose] && POSES[this.pose].seat) { pose = 'tiesit'; o = { seat: this.n.seat, ...o }; }
    const P = POSES[pose], T = this.n.kt; this.pose = pose; for (const k in T) if (k !== 'talk' && k !== 'laugh' && k !== 'walk' && k !== 'phone' && k !== 'call') T[k] = 0; if (P.kt) Object.assign(T, P.kt);
    if (P.seat) this.n.seat = P.seat === 1 ? (o.seat ?? this.seatH ?? 0.45) : P.seat; if (P.gv !== undefined) this.n.gv = P.gv; this.n.t0 = this.g.storyT || 0;
    if (P.f && this.n.lay[pose] === undefined) this.n.lay[pose] = 0;
    if (o.snap) this.snap(); return this;
  }
  snap() { const n = this.n; for (const k in n.lay) if (k !== this.pose) delete n.lay[k]; if (POSES[this.pose].f) n.lay[this.pose] = 1; for (const k in n.kt) n.k[k] = n.kt[k]; for (const k in this.ext) n.ext[k] = 1; for (const k in n.ext) if (!this.ext[k]) delete n.ext[k]; }
  // what they do besides (hug, lean ..): name -> the other one, or true
  also(name, who) { if (who) { const g = this.n.gs; if (g && g.on && (name === 'hug' || name === 'kiss')) g.t = Math.max(g.t, g.T - 0.4); this.ext[name] = who; if (this.n.ext[name] === undefined) this.n.ext[name] = 0; } else delete this.ext[name]; return this; }
  // the blanket round the shoulders
  cover(m) { if (this.blanket) { this.blanket.removeFromParent(); this.blanket.geometry.dispose(); } this.blanket = m || null; if (m) this.byName.chest.add(m); }
  letgo() { if (this.grabs) for (const g of this.grabs) if (g) g.stop(); }
  clear() { this.showing = null; if (this.touching) this.touching.stop(); this.letgo(); this.cover(null); this.ext = {}; this.n.kt.laugh = 0; this.n.kt.phone = 0; this.n.kt.call = 0; }
  get seated() { const P = POSES[this.pose]; return !!(P.kt && (P.kt.sit || P.kt.gnd)) || !!P.flat || this.pose === 'ledge' || this.pose === 'held' || this.pose === 'heldgone' || this.pose === 'kneel' || this.pose === 'kneelover' || this.pose === 'lace'; }
  // the head, the chest: places the camera and the others look at
  head(o = _v) { const b = this.byName.head; b.updateWorldMatrix(true, false); return o.set(0, 0.09, 0.02).applyMatrix4(b.matrixWorld); }
  chest(o = _v) { const b = this.byName.chest; b.updateWorldMatrix(true, false); return o.set(0, 0.08, 0).applyMatrix4(b.matrixWorld); }
  // the body as rods, to see what hides what: [from, to, how thick]
  limbs() {
    const L = []; for (const [n, m, r, u] of LIMBS) { const p = this.byName[n], q = this.byName[m]; p.updateWorldMatrix(true, false); q.updateWorldMatrix(true, false); const e = p.matrixWorld.elements, f = q.matrixWorld.elements; L.push([e[12], e[13] + (u || 0), e[14], f[12], f[13] + (u || 0), f[14], r]); }
    return L;
  }
  hand(i, o = _v) { const b = this.byName[i ? 'handR' : 'handL']; b.updateWorldMatrix(true, false); return o.set(0, -0.07, 0.01).applyMatrix4(b.matrixWorld); }
  // walk along points [x, z] to the last one; speed; then face yaw
  go(path, speed = 1.25, yaw, fn) { this.path = path.slice(); this.vT = speed; this.endYaw = yaw; this.fnThere = fn; }
  step(dt) {
    const P = this.path;
    if (!P) { this.v += (0 - this.v) * min(1, dt * 6); if (this.v < 0.03) this.v = 0; return; }
    const [tx, tz] = P[0], dx = tx - this.x, dz = tz - this.z, d = hypot(dx, dz), last = P.length === 1;
    if (d < (last ? 0.05 : 0.35)) { P.shift(); if (!P.length) { this.path = null; if (this.endYaw !== undefined) this.yawT = this.endYaw; const f = this.fnThere; this.fnThere = null; if (f) f(); } return; }
    this.yawT = atan2(dx, dz); const off = abs(wrapA(this.yawT - this.yaw)), want = this.vT * (last ? clamp(d / 0.6, 0.25, 1) : 1) * (off > 1 ? 0.3 : 1); this.v += (want - this.v) * min(1, dt * 4);
    const s = min(d, this.v * dt); this.x += dx / d * s; this.z += dz / d * s; if (this.ground) { const y = this.ground(this.x, this.z, this.y); this.y += (y - this.y) * min(1, dt * 14); }
  }
  update(dt, t) {
    // (a hand that holds something does not go through the hair)
    if (this.gone) return; const n = this.n; n.hatOn = !!this.fig.wear.hat; n.vol = this.fig.vol; n.heldH = (this.holds ? 1 << (this.holdI ?? 1) : 0) | (this.holds2 ? 1 << (this.holdI2 ?? 0) : 0); this.step(dt);
    const dy = wrapA(this.yawT - this.yaw), r = (this.v > 0.1 ? 7 : 3.4) * dt; this.yaw = wrapA(this.yaw + clamp(dy * min(1, dt * 7), -r, r));
    const turning = this.v < 0.1 && abs(dy) > 0.25 && !this.seated;
    n.v = max(this.v, turning ? 0.35 : 0); n.kt.walk = n.v > 0.08 ? 1 : 0;
    n.strideM = 1.38 * n.G.stride * (0.62 + 0.38 * min(n.v, 1.5) / 1.3 + 0.16 * max(0, min(n.v, 4) - 1.5)); const ph0 = n.ph; n.ph = (n.ph + n.v * dt / (n.strideM * this.sc)) % 1; this.stepped = n.kt.walk && Math.floor(ph0 * 2) !== Math.floor(n.ph * 2);
    // the layers
    const e = min(1, dt * (this.ease || 3.2)); for (const k in n.lay) { const T = k === this.pose && !(this.v > 0.15) ? 1 : 0; n.lay[k] += clamp(T - n.lay[k], -e, e); if (!T && n.lay[k] < 0.004) delete n.lay[k]; }
    for (const k in n.ext) { const T = this.ext[k] ? 1 : 0; n.ext[k] += clamp(T - n.ext[k], -e * 0.8, e * 0.8); if (!T && n.ext[k] < 0.004) delete n.ext[k]; }
    // where the other one is, in one's own frame
    const o = this.ext.hug || this.ext.kiss || this.ext.hands || this.ext.lean || this.ext.touch; if (o && o.x !== undefined) {
      const dx = (o.x - this.x) / this.sc, dz = (o.z - this.z) / this.sc, c = cos(this.yaw), s = sin(this.yaw), X = dx * c - dz * s, Z = dx * s + dz * c; n.P = { x: X, z: Z, side: X >= 0 ? 1 : -1 }; n.beside = abs(X) > abs(Z) * 0.9 || this.seated;
      n.shY = this.pose === 'ledge' ? 0.5 : this.seated ? 0.62 + (n.seat < 0.3 ? 0 : n.seat * 0.5) : 1.22 * o.sc / this.sc; n.hdY = this.pose === 'ledge' ? 0.12 : this.seated ? 0.3 + n.seat * 0.5 : 0.86; n.hugS = this.sc >= o.sc ? 1 : -1; n.hugH = clamp(o.sc / this.sc, 0.85, 1.1); n.touchY = (o.o.hY || (o.seated ? 0.75 : 1.36)) * o.sc / this.sc;
    }
    // the eyes: on somebody, or resting
    let ly = 0, lp = 0; const L = this.eyesOn || this.road || this.lookAt; if (L) { const h = this.headP || this.head(this.headP = new THREE.Vector3()); const q = L.head ? L.head(_v) : _v.set(L.x, L.y, L.z), dx = q.x - h.x, dz = q.z - h.z, d = hypot(dx, dz); this.near = min(0.075, 0.03 / max(0.3, hypot(d, q.y - h.y))); ly = wrapA(atan2(dx, dz) - this.yaw); if (abs(ly) > 2.2) ly = 0; ly = clamp(ly, -1.15, 1.15); lp = clamp(-atan2(q.y - h.y, max(0.25, d)), -0.55, 0.6); /* (somebody close by is looked up to with the eyes, not with the chin) */ if (lp < 0 && d < 1.2) lp *= 0.3; if (this.pose === 'collapsed' || this.pose === 'lying' || this.pose === 'curled') ly = lp = 0; if (this.pose === 'held' || this.pose === 'heldgone') ly = lp = 0; if (this.ext.hug && !n.beside) { ly = 0; lp = 0.05; } }
    ly += this.act.gz[0]; lp += this.act.gz[1]; if (this.nodT > 0) { this.nodT -= dt; lp += 0.3 * sin(min(1, 1 - this.nodT / 1.5) * Math.PI * 3) * (this.nodT / 1.5 + 0.25); }
    const w = this.lookW = (this.lookW || 0) + ((L ? 1 : 0.2) - (this.lookW || 0)) * min(1, dt * 3), k = min(1, dt * 4.5); let lp0 = lp;
    // (however far the back is bent: who looks at somebody lifts the head as far as it takes)
    { const p = this.headDn || 0, up = this.lookAt && this.lookAt.head && !this.eyesOn && !this.road && this.eyes !== 'shut' && !DOWN.has(this.pose) && !this.fid2, low = this.mood === 'sad' || this.mood === 'cry' || this.mood === 'numb' ? 0.2 : 0.05; this.lift = clamp((this.lift || 0) + (up ? (lp * w * 0.85 + low - p) * min(0.05, dt) * 2.6 : -(this.lift || 0) * min(1, dt * 1.6)), -0.62, 0.2); lp0 = lp; lp += this.lift / max(0.3, w * 0.8); }
    n.look[0] += (ly * w + 0.05 * sin(t * 0.43 + this.seed * 5) - n.look[0]) * k; n.look[1] += (lp * w * 0.8 + 0.025 * sin(t * 0.61 + this.seed * 3) - n.look[1]) * k;
    // (the eyes are there first, the head follows)
    this.eyeX = L ? clamp((ly * w - n.look[0]) / 0.55, -1, 1) : 0; this.eyeY = L ? clamp(-(lp0 * w - n.look[1] + this.lift) / 0.6, -1, 1) : 0;
    if (this.pose === 'lying') this.lieing(dt, L); n.yaw = this.yaw; // speaking
    n.nofid = this.touching || this.ext.hug || this.ext.kiss || this.leaving ? 1 : 0;
    n.kt.talk = 0; this.act.tick(dt, t);
    posePerson(n, t, dt); this.write();
    // (where the head is now, for the next look; Kai's body is also the player's, which stands up in between)
    if (this.headP) { this.head(this.headP); const m = this.byName.head.matrixWorld.elements; this.headDn = -Math.asin(clamp(m[9] / (hypot(m[8], m[9], m[10]) || 1), -1, 1)); }
    this.fig.hands(t, this.fingers || n.fing || this.grips()); if (!this.gone) this.fig.swing.update(dt, t, this.pose === 'car' ? 0 : AIR.out, this.pose === 'car' ? 0 : AIR.own);
    this.express(dt, t);
  }
  // on one's back: the head rolls over to whoever speaks and back to the ceiling, a knee comes up or
  // goes down, a hand shifts
  lieing(dt, L) {
    const n = this.n, q = n.lie || (n.lie = { turn: 0, tilt: 0, knee: Math.random(), arm: 0, roll: 0, v: 0, T: 0, k: 0, a: 0, r: 0, up: 0, U: 3 }); let to = 0;
    if ((q.T -= dt) < 0) { q.T = 5 + 7 * Math.random(); const u = Math.random(); if (u < 0.45) q.k = q.k > 0.5 ? 0.1 * Math.random() : 0.8 + 0.2 * Math.random(); if (u > 0.3) q.a = Math.random(); q.r = Math.random() * 2 - 1; }
    // (now and then the eyes go up to the ceiling for a while)
    if ((q.U -= dt) < 0) { q.up = q.up ? 0 : 1; q.U = q.up ? 1.6 + 2.6 * Math.random() : 3 + 5 * Math.random(); } if (L && !(q.up && !this.talking) && this.eyes !== 'shut') { const h = this.headP, p = L.head ? L.head(_v) : _v.set(L.x, L.y, L.z), dx = p.x - h.x, dz = p.z - h.z; to = clamp(atan2(dx * cos(this.yaw) - dz * sin(this.yaw), max(0.02, p.y - h.y)), -1.12, 1.12); }
    const h = min(dt, 0.05), w = 3.4; q.v = (q.v + w * w * h * (to - q.turn)) / (1 + 2 * w * h + w * w * h * h); q.turn += q.v * h; const s = (a, b, r) => a + (b - a) * min(1, dt * r); q.knee = s(q.knee, q.k, 1.5); q.arm = s(q.arm, q.a, 1.8); q.roll = s(q.roll, q.r, 1.1); q.tilt = 0.05 * q.roll;
  }
  // the fingers of both hands: round what they hold, else what the acting wants of them
  grips() {
    const F = this.act.fg, h = this.holds, h2 = this.holds2; if (!h && !h2) return F[0] || F[1] ? F : null; const O = this.gr || (this.gr = [null, null]); O[0] = F[0]; O[1] = F[1];
    if (h) { const c = clasp(h, 1, this.holdI ?? 1); if (c && c[0] && c[1]) return c; if (c) O[this.holdI ?? 1] = c[this.holdI ?? 1]; } if (h2) { const c = clasp(h2, 1, this.holdI2); if (c) O[this.holdI2] = c[this.holdI2]; } return O;
  }
  write() {
    const B = this.bl; for (let b = 0; b < NB; b++) { const q = b * 4; if (B[b]) B[b].quaternion.set(Q[q], Q[q + 1], Q[q + 2], Q[q + 3]); }
    const h = B[BI.hips], R = REST[BI.hips]; h.position.set(R[0] + OFF[0], R[1] + OFF[1], R[2] + OFF[2]);
    const lift = this.fig.lift * this.sc * (this.seated ? 0 : 1); this.up += (lift - this.up) * 0.2; this.root.position.set(this.x, this.y + this.up, this.z); this.root.rotation.set(0, this.yaw, 0); this.root.updateMatrixWorld(true);
    if (this.char) { const K = this.kept || (this.kept = new Float32Array(NB * 4 + 3)); K.set(Q.subarray(0, NB * 4)); K[NB * 4] = h.position.x; K[NB * 4 + 1] = h.position.y; K[NB * 4 + 2] = h.position.z; }
  }
  // Kai's body is also the player's and stands there as the player between two pictures: back into the
  // pose of the scene, before anybody asks where Kai's head or hands are
  again() {
    const K = this.kept; if (!K || this.gone) return; const B = this.bl; for (let b = 0; b < NB; b++) if (B[b]) B[b].quaternion.set(K[b * 4], K[b * 4 + 1], K[b * 4 + 2], K[b * 4 + 3]); B[BI.hips].position.set(K[NB * 4], K[NB * 4 + 1], K[NB * 4 + 2]);
    this.root.position.set(this.x, this.y + this.up, this.z); this.root.rotation.set(0, this.yaw, 0); this.root.updateMatrixWorld(true);
  }
  express(dt, t) {
    const n = this.n, F = this.fig, L = F.life; if (!F.open) return; if (!MOODS[this.mood]) this.mood = '';
    L.mood = this.mood; L.mouth = this.mouth || 0; L.eyes = this.eyes === 'shut' || (n.shut || 0) > 0.6 ? 'shut' : this.eyes || ''; L.look[0] = clamp((this.eyeX || 0) * 1.1 + (n.gxI || 0), -0.9, 0.9); L.look[1] = clamp((this.eyeY || 0) * 1.1 + (n.gyI || 0), -0.9, 0.9); L.near = this.lookAt && !(this.act.gzT > 0) ? this.near || 0 : 0.008; L.shutI = n.shutI || 0; L.jawI = n.jawI || 0; L.update(dt, t, this.lookAt ? 1 : 0);
    const e = this.face(this.mood), M = F.mats.head; if (e.t && M.map !== e.t) M.map = M.emissiveMap = e.t; F.night = 0.1 * U.uNight.value;
  }
  show(on) { this.gone = !on; if (!this.char) this.root.visible = on; }
  dispose() { this.root.removeFromParent(); for (const m of this.fig.meshes) m.geometry.dispose(); for (const e of Object.values(this.faces)) if (e.t) e.t.dispose(); }
}
void EXTRA; void hypot;
