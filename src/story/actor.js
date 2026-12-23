// Somebody of the story: a full figure (player/figure.js) moved by the common pose (npc/pose.js)
// with the story's own poses on top. The player's own figure is moved the same way in a scene.
import * as THREE from 'three';
import { Figure, makeBones, tex } from '../player/figure.js';
import { posePerson, gaitOf, NB, BI, Q, OFF } from '../world/npc/pose.js';
import { BONES, REST } from '../wear/rig.js';
import { POSES, EXTRA } from './poses.js';
import { U } from '../gfx/materials.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a)), { sin, cos, max, min, hypot, atan2, abs } = Math;
const ONES = new Float32Array(NB * 3).fill(1);
const MOODS = { '': {}, sad: { sad: 0.7, tired: 0.7 }, cry: { sad: 1, tears: 1, tired: 1 }, smile: { smile: 1 }, soft: { smile: 0.45 } };
const MOUTH = [0, 0.38, 0.9];
const _v = new THREE.Vector3();

export class Actor {
  // o: cast entry { id, sex, face, skin, hair, outfit, h: height factor, gait } or { char } for the player
  constructor(game, o) {
    this.g = game; this.id = o.id; this.o = o; this.x = this.y = this.z = 0; this.yaw = this.yawT = 0; this.v = 0; this.path = null; this.pose = 'stand'; this.ext = {}; this.mood = ''; this.mouth = 0; this.blinkT = 1 + Math.random() * 3; this.gone = false; this.alpha = 1; this.up = 0;
    if (o.char) { const c = o.char; this.char = c; this.root = c.root; this.fig = c.fig; this.sc = c.root.scale.x; this.bones = c.bones || c.fig.sk.bones; } else {
      this.root = new THREE.Group(); this.root.name = 'story:' + o.id; const B = makeBones(); this.bones = B.list; this.root.add(B.bones.root); this.root.updateMatrixWorld(true);
      this.sk = new THREE.Skeleton(B.list); this.sc = o.h || 0.92; this.root.scale.setScalar(this.sc);
      this.fig = new Figure(this.root, this.sk, { sex: o.sex, q: 1, face: o.face, skin: o.skin || {}, hair: o.hair, hood: !!o.hood, S: 512 });
      this.ready = Promise.all([this.fig.ready, this.fig.set(o.outfit)]);
    }
    if (!Array.isArray(this.bones)) this.bones = Object.values(this.bones); this.byName = Object.fromEntries(this.bones.map((b) => [b.name, b])); this.bl = BONES.map((n) => this.byName[n]);
    this.faces = {}; this.seed = o.seed ?? (o.id.charCodeAt(0) * 7 + o.id.length * 13) % 97 / 9.7;
    this.n = { G: gaitOf(o.gait || [0.4, 0.5, 0.4, 0.5, o.sex ? 0.7 : 0.3, 0.4, 0.4]), k: {}, kt: {}, v: 0, ph: 0, seed2: this.seed, sc: this.sc, S: ONES, legK: 1, strideM: 1.36, seat: 0.45, gv: 0, look: [0, 0], noIdle: 1, mv: 'story', mw: { story: 1 }, lay: {}, ext: {}, t0: 0 };
    this.lookK = 0;
  }
  // everything it takes to draw a mood without a hitch later
  warm(moods = ['', 'sad']) { const L = []; for (const m of moods) for (let k = 0; k < 3; k++) L.push(this.face(m, k)); for (const m of moods) L.push(this.face(m, 'shut')); return Promise.all(L.map((e) => e && e.p)); }
  face(mood, k) {
    if (mood === '' && k === 0) return { t: this.fig.open }; if (mood === '' && k === 'shut') return { t: this.fig.shut };
    const key = mood + k; let e = this.faces[key]; if (e) return e; e = this.faces[key] = { t: null };
    const f = { ...(this.fig.o.face), ...MOODS[mood], ...(k === 'shut' ? { closed: 1 } : { mouth: MOUTH[k] }) };
    e.p = this.fig.job({ t: 'face', f, S: 512 }).then((r) => { e.t = tex(r.data, r.S, true); }); return e;
  }
  place(x, y, z, yaw) { this.x = x; this.y = y; this.z = z; if (yaw !== undefined) this.yaw = this.yawT = yaw; return this; }
  // take up a pose; at: { seat: height of the seat, h: height of what they lie on }
  take(pose, o = {}) {
    if (!POSES[pose]) { console.warn('no pose', pose); pose = 'stand'; }
    const P = POSES[pose], T = this.n.kt; this.pose = pose; for (const k in T) if (k !== 'talk' && k !== 'laugh' && k !== 'walk' && k !== 'phone' && k !== 'call') T[k] = 0; if (P.kt) Object.assign(T, P.kt);
    if (P.seat) this.n.seat = P.seat === 1 ? (o.seat ?? this.seatH ?? 0.45) : P.seat; if (P.gv !== undefined) this.n.gv = P.gv; this.n.t0 = this.g.storyT || 0;
    if (P.f && this.n.lay[pose] === undefined) this.n.lay[pose] = 0;
    if (o.snap) this.snap(); return this;
  }
  snap() { const n = this.n; for (const k in n.lay) if (k !== this.pose) delete n.lay[k]; if (POSES[this.pose].f) n.lay[this.pose] = 1; for (const k in n.kt) n.k[k] = n.kt[k]; for (const k in this.ext) n.ext[k] = 1; for (const k in n.ext) if (!this.ext[k]) delete n.ext[k]; }
  // what they do besides (hug, lean ..): name -> the other one, or true
  also(name, who) { if (who) { this.ext[name] = who; if (this.n.ext[name] === undefined) this.n.ext[name] = 0; } else delete this.ext[name]; return this; }
  // the blanket round the shoulders
  cover(m) { if (this.blanket) { this.blanket.removeFromParent(); this.blanket.geometry.dispose(); } this.blanket = m || null; if (m) this.byName.chest.add(m); }
  clear() { this.cover(null); this.ext = {}; this.n.kt.laugh = 0; this.n.kt.phone = 0; this.n.kt.call = 0; }
  get seated() { const P = POSES[this.pose]; return !!(P.kt && (P.kt.sit || P.kt.gnd)) || !!P.flat || this.pose === 'ledge' || this.pose === 'held' || this.pose === 'heldgone' || this.pose === 'kneel' || this.pose === 'kneelover'; }
  // the head, the chest: places the camera and the others look at
  head(o = _v) { const b = this.byName.head; b.updateWorldMatrix(true, false); return o.set(0, 0.09, 0.02).applyMatrix4(b.matrixWorld); }
  chest(o = _v) { const b = this.byName.chest; b.updateWorldMatrix(true, false); return o.set(0, 0.08, 0).applyMatrix4(b.matrixWorld); }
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
    if (this.gone) return; const n = this.n; this.step(dt);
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
    let ly = 0, lp = 0; const L = this.lookAt; if (L) { const h = this.headP || (this.headP = new THREE.Vector3()); this.head(h); const q = L.head ? L.head(_v) : _v.set(L.x, L.y, L.z), dx = q.x - h.x, dz = q.z - h.z, d = hypot(dx, dz); ly = wrapA(atan2(dx, dz) - this.yaw); if (abs(ly) > 2.2) ly = 0; ly = clamp(ly, -1.15, 1.15); lp = clamp(-atan2(q.y - h.y, max(0.25, d)), -0.55, 0.6); if (this.pose === 'collapsed' || this.pose === 'lying' || this.pose === 'curled') ly = lp = 0; if (this.pose === 'held' || this.pose === 'heldgone') ly = lp = 0; }
    const w = this.lookW = (this.lookW || 0) + ((L ? 1 : 0.2) - (this.lookW || 0)) * min(1, dt * 3), k = min(1, dt * 4.5); n.look[0] += (ly * w + 0.05 * sin(t * 0.43 + this.seed * 5) - n.look[0]) * k; n.look[1] += (lp * w * 0.8 + 0.025 * sin(t * 0.61 + this.seed * 3) - n.look[1]) * k;
    // speaking
    n.kt.talk = this.talking ? (this.quiet ? 0.25 : 0.75) : 0;
    posePerson(n, t, dt); this.write();
    this.express(dt, t);
  }
  write() {
    const B = this.bl; for (let b = 0; b < NB; b++) { const q = b * 4; if (B[b]) B[b].quaternion.set(Q[q], Q[q + 1], Q[q + 2], Q[q + 3]); }
    const h = B[BI.hips], R = REST[BI.hips]; h.position.set(R[0] + OFF[0], R[1] + OFF[1], R[2] + OFF[2]);
    const lift = this.fig.lift * this.sc * (this.seated ? 0 : 1); this.up += (lift - this.up) * 0.2; this.root.position.set(this.x, this.y + this.up, this.z); this.root.rotation.set(0, this.yaw, 0); this.root.updateMatrixWorld(true);
  }
  express(dt, t) {
    const n = this.n, F = this.fig; if (!F.open) return; this.mouthS = (this.mouthS || 0) + ((this.mouth || 0) - (this.mouthS || 0)) * min(1, dt * 22);
    this.blinkT -= dt; if (this.blinkT < -0.12) this.blinkT = 1.8 + Math.random() * 3.5; const shut = this.eyes === 'shut' || (n.shut || 0) > 0.6 || (this.blinkT < 0 && this.mouthS < 0.5);
    const m = this.mouthS, k = shut ? 'shut' : m < 0.16 ? 0 : m < 0.5 ? 1 : 2; let e = this.face(this.mood, k); if (!e.t) e = this.face('', k); if (!e.t) e = { t: F.open };
    const M = F.mats.head; if (M.map !== e.t) M.map = M.emissiveMap = e.t; F.night = 0.1 * U.uNight.value;
  }
  show(on) { this.gone = !on; if (!this.char) this.root.visible = on; }
  dispose() { this.root.removeFromParent(); for (const m of this.fig.meshes) m.geometry.dispose(); for (const e of Object.values(this.faces)) if (e.t) e.t.dispose(); }
}
void EXTRA; void hypot;
