// Something goes from one person to the other: it is taken out, held out, the other hand comes up to
// meet it, for a moment both have it, then it is the other's, who looks at it and puts it away (or
// keeps it). Told in the measures of the two bodies, so it works sitting side by side in a car,
// face to face in a doorway or across a low table.
import * as THREE from 'three';
import { lay, makeHeld } from './props.js';

const { sin, cos, min, max, hypot, abs } = Math, v3 = () => new THREE.Vector3(), clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const A = v3(), B = v3(), T = v3(), T0 = v3(), Q = new THREE.Quaternion(), P0 = v3(), Q0 = new THREE.Quaternion(), S0 = v3(), M = new THREE.Matrix4();
// what goes into a pocket afterwards, and what out of one before
export const POCKET = new Set(['foil', 'note', 'coins', 'key', 'cap', 'bean', 'pillbox', 'pills', 'photo', 'tickets', 'fatenv', 'envelope', 'tape', 'letter', 'seal', 'wallet']);

export class Pass {
  // o: { lead: seconds until it is held out, keep: the other one goes on holding it, from: 'hand' it is already there }
  constructor(D, a, b, kind, o = {}) {
    this.D = D; this.a = a; this.b = b; this.kind = kind; this.o = o; this.t = 0; this.item = v3(); this.done = false; this.got = false; this.M = v3();
    const e = D.items.get(a); this.has = !!e && e.kind === kind; const r = (p) => { const dx = p.x - a.x, dz = p.z - a.z; return dx * cos(a.yaw) - dz * sin(a.yaw); };
    // side by side the hands on the near side do it; face to face the one that holds things does
    const side = abs(sin(a.yaw - Math.atan2(b.x - a.x, b.z - a.z))), alike = cos(a.yaw - b.yaw) > 0.2; this.i = this.has ? e.i ?? 1 : side > 0.75 ? (r(b) > 0 ? 1 : 0) : 1; const q = (b.x - a.x) * cos(b.yaw) - (b.z - a.z) * sin(b.yaw); this.j = side > 0.75 && alike ? (q > 0 ? 0 : 1) : 1;
    // (who has something in that hand already takes it with the other one)
    const eb = D.items.get(b); this.two = !!eb; if (eb) this.j = 1 - (eb.i ?? 1); this.lay = !!+(o.lay || 0);
    this.big = !POCKET.has(kind); this.keep = o.keep ?? this.big; this.pocket = !this.has && !this.big && !o.open; const f = this.pocket ? 0.75 : this.has ? 0 : 0.3; this.T = { out: f, meet: f + 0.85, both: f + 1.2, over: f + 1.42, look: f + 2.1, away: f + (this.keep ? 2.6 : 3.4), end: f + (this.keep ? 3.2 : 4.6) };
    if (o.lead) this.wait = max(0, o.lead - this.T.meet); else this.wait = 0; D.passing = this;
  }
  start() {
    const { a, b, D, kind } = this; this.on = true; if (!this.has) { D.hold2(a, kind, this.i); const e = D.items.get(a); if (e) e.k.g.visible = !this.pocket; } const e = D.items.get(a); if (!e) { this.done = true; return; } this.e = e; a.act.task[this.i] = (P, L) => this.give(P, L); a.act.free0 = this.i; b.act.settle(0.1);
  }
  // where the hands meet: between the chests, before those who sit side by side
  place() {
    const { a, b } = this; a.chest(A); b.chest(B); const k = 0.5; this.M.lerpVectors(A, B, k); if (this.lay) { this.M.set(B.x + sin(b.yaw) * 0.17, B.y - 0.02, B.z + cos(b.yaw) * 0.17); this.far = max(0, hypot(A.x - this.M.x, A.z - this.M.z) - 0.4 * a.sc); this.farB = 0; return this.M; } const s = 0.082 * (a.sc + b.sc); this.M.x += (sin(a.yaw) + sin(b.yaw)) * s; this.M.z += (cos(a.yaw) + cos(b.yaw)) * s; const low = min(A.y, B.y); this.M.y = low - 0.13 * a.sc + 0.35 * (max(A.y, B.y) - low); if (this.o.at) this.M.add(this.o.at);
    this.far = max(0, hypot(A.x - this.M.x, A.z - this.M.z) - 0.42 * a.sc); this.farB = max(0, hypot(B.x - this.M.x, B.z - this.M.z) - 0.42 * b.sc); return this.M;
  }
  // what the camera looks at: the place where the hands meet, then what has been handed over
  look(o) { const k = this.got ? ss((this.t - this.T.over) / 0.7) : 0; return o.lerpVectors(this.M, this.item, k); }
  // where it is looked at afterwards, and from which side one sees it there: from the front, the inside and above
  seen(p) { const b = this.b, sd = this.j ? 1 : -1, s = sin(b.yaw), c = cos(b.yaw); b.chest(p); p.x += (s * 0.27 + c * sd * 0.075) * b.sc; p.z += (c * 0.27 - s * sd * 0.075) * b.sc; p.y -= 0.165 * b.sc; const d = v3().set(s * 0.28 - c * sd * 0.62, 0.7, c * 0.28 + s * sd * 0.62).normalize(); return { p, d }; }
  local(w, p, o) { return o.copy(p).applyMatrix4(M.copy(w.root.matrixWorld).invert()); }
  // the hand of the one who gives
  give(P, L) {
    const t = this.t, G = this.T, i = this.i, sd = i ? 1 : -1, c = L.toRoot, o = this.o3 || (this.o3 = [0, 0, 0]); if (t < G.out && this.pocket) { c(-sd * 0.02, -0.075, 0.125, o); set(P, o, [-sd * 0.95, -0.12, 0.12], [sd * 0.1, 0.25, 1], [sd * 0.9, -0.5, -0.1], 0.5); return 'pocket'; }
    if (t > G.over) { return null; } this.local(this.a, this.M, T); reachFor(P, T, L, i, 0.128, 0.0, 0); return 'reach';
  }
  // the hand of the one who takes: from below, the palm up; then to the eyes; then away with it
  take(P, L) {
    const t = this.t, G = this.T, i = this.j, sd = i ? 1 : -1, o = this.o4 || (this.o4 = [0, 0, 0]); if (t < G.over + 0.12) { this.local(this.b, this.M, T); reachFor(P, T, L, i, 0.118, -0.018, 1); return 'meet'; }
    if (this.keep && t > G.away) return null; if (t < G.away) { L.toRoot(sd * 0.075, -0.165, 0.27, o); set(P, o, [-sd * 0.62, 0.12, 0.72], [sd * 0.62, -0.55, 0.38], [sd * 0.8, -0.55, -0.3], 0.35); return 'see'; }
    const g = L.legs[i]; set(P, [g.h[0] + sd * 0.085, g.h[1] + 0.075, g.h[2] + 0.1], [-sd * 0.1, -0.85, -0.35], [sd * 0.6, 0.1, 0.75], [sd * 0.9, 0.1, -0.5], 0.5); return 'away';
  }
  update(dt) {
    if (this.done) return; if (this.wait > 0) { this.wait -= dt; return; } if (!this.on) this.start(); if (this.done) return; this.t += dt; const { a, b, t, T: G, e } = this; this.place();
    if (this.pocket && t > G.out * 0.72) e.k.g.visible = true; if (t > G.meet - 0.62 && !this.up && !this.lay) { this.up = 1; b.act.task[this.j] = (P, L) => this.take(P, L); }
    // both lean towards it when it is far
    const w = ss((t - G.out) / 0.7) * (1 - ss((t - G.over) / 0.7)); a.act.bow = min(0.34, 0.05 + this.far * 0.9) * w; b.act.bow = min(0.34, 0.03 + this.farB * 0.9) * w * ss((t - G.meet + 0.6) / 0.6);
    // the eyes: on the thing, and up again
    if (this.got && this.two && !this.lay) lay(this.e, this.j); this.e.k.g.getWorldPosition(this.item); a.eyesOn = t > G.out && t < G.over + 0.15 ? this.item : null; b.eyesOn = !this.lay && t > G.meet - 0.35 && t < G.away - (this.keep ? 0.3 : 0.7) ? this.item : null;
    if (t > G.both && !this.got) this.hand();
    // (it turns in the new hand to the way it is held there)
    if (this.got && this.mix < 1) this.mix = min(1, this.mix + dt / 0.45); if (t > G.over && a.act.task[this.i] && !this.off) { this.off = 1; a.act.task[this.i] = null; }
    if (!this.keep && this.got && t > G.away + 0.62) this.e.k.g.visible = false; if (t > G.end) this.finish();
  }
  hand() {
    const { a, b, D, e } = this, g = e.k.g; this.got = true; g.updateWorldMatrix(true, false); g.matrixWorld.decompose(P0, Q0, S0); if (D.items.get(a) === e) { D.items.delete(a); a.holds = null; a.holdI = undefined; }
    // laid down on the other one: it stays there
    if (this.lay) { this.mix = 1; b.byName.chest.attach(g); e.still = true; D.items.set('on ' + b.id, e); return; }
    b.byName[this.j ? 'handR' : 'handL'].add(g); e.i = this.j; if (this.two) { b.holds2 = this.kind; b.holdI2 = this.j; } else { D.items.set(b, e); b.holds = this.kind; b.holdI = this.j; } const h = g.parent; h.updateWorldMatrix(true, false); this.p0 = h.worldToLocal(P0.clone()); this.q0 = h.getWorldQuaternion(Q).clone().invert().multiply(Q0); this.mix = 0; e.blend = (g2) => { if (this.mix < 1) { const k = ss(this.mix); g2.position.lerp(this.p0, 1 - k); g2.quaternion.slerp(this.q0, 1 - k); } else e.blend = null; };
  }
  finish() { const { a, b, D } = this; if (this.done) return; this.done = true; if (!this.got && this.on) this.hand(); if (this.e) this.e.blend = null; a.act.task[this.i] = null; b.act.task[this.j] = null; a.act.bow = b.act.bow = 0; a.eyesOn = b.eyesOn = null; if (this.on && !this.lay) { if (this.two) { b.holds2 = null; if (this.e) this.e.k.g.removeFromParent(); } else if (!this.keep && D.items.get(b) === this.e) D.hold2(b, null); } if (D.passing === this) D.passing = null; }
}
// an open hand held out, with nothing in it. shut: the other one's hand comes over it and closes it
export class Palm {
  constructor(D, a, b, shut) { this.D = D; this.a = a; this.b = b; this.shut = shut; this.t = 0; this.wait = 0; this.M = v3(); this.item = v3(); this.i = 1; this.j = 1; this.k = 0; D.passing = this; }
  place() { Pass.prototype.place.call(this); this.M.y -= 0.05; return this.M; }
  get o() { return this; }
  look(o) { return o.copy(this.M); }
  seen() { return null; }
  local(w, p, o) { return Pass.prototype.local.call(this, w, p, o); }
  update(dt) {
    if (this.done) return; if (this.wait > 0) { this.wait -= dt; return; } const { a, b } = this; this.t += dt; const t = this.t; this.place(); this.item.copy(this.M);
    if (!this.on) { this.on = true; a.act.free0 = this.i; a.act.task[this.i] = (P, L) => { this.local(a, this.M, T); reachFor(P, T, L, this.i, 0.085, 0, 1); P.g = 0.08 + 0.5 * this.k; return 'reach'; }; }
    if (this.shut && t > 1.7 && !this.up) { this.up = 1; b.act.task[this.j] = (P, L) => { this.local(b, this.M, T); reachFor(P, T, L, this.j, 0.062, 0.052, 2); return 'meet'; }; } if (this.shut && t > 2.35) this.k = min(1, this.k + dt / 0.9);
    const e = this.shut ? 7.5 : 3.4, w = ss(t / 0.8) * (1 - ss((t - e) / 0.8)); a.act.bow = min(0.3, 0.05 + this.far * 0.9) * w; b.act.bow = this.shut ? min(0.3, 0.04 + this.farB * 0.9) * w * ss((t - 1.5) / 0.7) : 0; a.eyesOn = !this.shut && t < 1.2 ? this.M : null; b.eyesOn = t > 0.5 && t < e - 1 ? this.M : null; if (t > e) this.finish();
  }
  finish() { if (this.done) return; this.done = true; const { a, b } = this; a.act.task[this.i] = b.act.task[this.j] = null; a.act.bow = b.act.bow = 0; a.eyesOn = b.eyesOn = null; if (this.D.passing === this) this.D.passing = null; }
}
const N = [0, 0, 0], set = (P, p, f, u, e, g) => { P.x = p[0]; P.y = p[1]; P.z = p[2]; for (let k = 0; k < 3; k++) { P.f[k] = f[k]; P.u[k] = u[k]; P.e[k] = e[k]; } for (const q of ['f', 'u', 'e']) { const v = P[q], l = hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; } P.g = g; P.w = 1; };
// both hands flat on a table (h above the floor) push something across it to the other side, and come back
export class Push {
  constructor(D, a, h) { this.D = D; this.a = a; this.b = a; this.h = h; this.t = 0; this.item = v3(); this.M = v3(); D.passing = this; for (const i of [0, 1]) a.act.task[i] = (P, L) => { const sd = i ? 1 : -1, d = 0.3 + 0.3 * ss((this.t - 0.7) / 1.5), y = a.yaw, x = sd * (0.07 + 0.02 * ss((this.t - 0.7) / 1.5)); T.set(a.x + (sin(y) * d + cos(y) * x) * a.sc, a.baseY + h + 0.03, a.z + (cos(y) * d - sin(y) * x) * a.sc); this.M.copy(T); Pass.prototype.local.call(this, a, T, T); reachFor(P, T, L, i, 0.1, 0, 2); return 'push'; }; }
  place() { return this.M; }
  look(o) { return o.copy(this.M); }
  seen() { return null; }
  update(dt) { if (this.done) return; const { a } = this; this.t += dt; const t = this.t; this.item.copy(this.M); a.eyesOn = t < 2.2 ? this.item : null; a.act.bow = 0.42 * ss((t - 0.3) / 1.4) * (1 - ss((t - 2.6) / 0.9)); if (t > 2.6 && !this.off) { this.off = 1; a.act.task[0] = a.act.task[1] = null; } if (t > 3.6) this.finish(); }
  finish() { if (this.done) return; this.done = true; const { a } = this; a.act.task[0] = a.act.task[1] = null; a.act.bow = 0; a.eyesOn = null; if (this.D.passing === this) this.D.passing = null; }
}

// ---- somebody of the street who holds what is too big for a pocket (jobs/goods.js): a box with both hands
// before the belly, a bag by its handle beside the leg, flowers upright. X: where the thing is just now when it
// goes from hand to hand, w: how much of the way there
export class Arms {
  constructor(a, kind, g, k) {
    if (a.arms) a.arms.stop(); a.arms = this; this.a = a; this.kind = kind; this.g = g; this.X = null; this.w = 0; this.s = v3(); this.o = [0, 0, 0]; this.p = [0, 0, 0]; this.out = false; this.two = g.way === 'two'; this.k = k || null; this.i = 1; this.up = 1;
    if (this.two) { if (this.k) { this.k.g.visible = true; a.root.add(this.k.g); } for (const i of [0, 1]) a.act.task[i] = (P, L) => this.hand(P, L, i); } else a.act.task[1] = (P, L) => this.one(P, L);
  }
  // before the belly, in the measures of the body
  at(L) { const g = this.g, o = L.toRoot(0, -0.285 + g.h * 0.3, 0.135 + g.d / 2, this.o); this.s.set(o[0], o[1], o[2]); const p = this.p; p[0] = o[0]; p[1] = o[1]; p[2] = o[2]; if (this.X) { Pass.prototype.local.call(this, this.a, this.X, T); const w = this.w; p[0] += (T.x - p[0]) * w; p[1] += (T.y - p[1]) * w; p[2] += (T.z - p[2]) * w; } return p; }
  hand(P, L, i) {
    if (this.out) return null; const g = this.g, sd = i ? 1 : -1, p = this.at(L); if (this.k) { const m = this.k.g; m.position.set(p[0], p[1], p[2]); m.quaternion.identity(); }
    const S = L.toRoot(sd * 0.15, 0.1, 0, N), x = p[0] + sd * (g.w / 2 + 0.024), y = p[1] - g.h * 0.32, z = p[2] - 0.085, l = hypot(x - S[0], y - S[1], z - S[2]), q = l > 0.53 ? 0.53 / l : 1;
    set(P, [S[0] + (x - S[0]) * q, S[1] + (y - S[1]) * q, S[2] + (z - S[2]) * q], [-sd * 0.1, 0.12, 0.98], [sd * 0.96, -0.26, 0.05], [sd * 0.75, -0.7, -0.35], 0.14); return 'reach';
  }
  one(P, L) {
    if (this.out) return null; const g = this.g, S = L.toRoot(0.15, 0.1, 0, N);
    if (this.X && this.w > 0.02) { Pass.prototype.local.call(this, this.a, this.X, T); const w = this.w, h = this.rest(L, S, g); T.x = h[0] + (T.x - h[0]) * w; T.y = h[1] + (T.y - h[1]) * w; T.z = h[2] + (T.z - h[2]) * w; reachFor(P, T, L, 1, 0.075, 0, 0); P.g = 0.85; return 'reach'; }
    const h = this.rest(L, S, g); if (g.way === 'stem') set(P, h, [-0.32, 0.08, 0.94], [0.94, 0.08, 0.32], [0.8, -0.65, -0.2], 0.9); else set(P, h, [0.06, -0.99, 0.08], [0.98, 0.06, -0.05], [0.7, 0, -0.75], 0.9); return 'reach';
  }
  rest(L, S, g) { return g.way === 'stem' ? L.toRoot(0.13, -0.2, 0.235, this.o) : g.way === 'flat' ? L.toRoot(0.15, -0.21, 0.2, this.o) : [S[0] + 0.055 + (g.out || 0) * 0.6, S[1] - 0.5, S[2] + 0.02]; }
  // where it is in the world
  world(o) { const p = this.two ? this.p : null; if (!p) return this.a.hand(1, o); return o.set(p[0], p[1], p[2]).applyMatrix4(this.a.root.matrixWorld); }
  mine(o) { return o.copy(this.s).applyMatrix4(this.a.root.matrixWorld); }
  stop() { if (this.out) return; this.out = true; const a = this.a; a.act.task[1] = null; if (this.two) a.act.task[0] = null; if (this.k && this.two) this.k.g.removeFromParent(); if (a.arms === this) a.arms = null; }
}
// it goes from the player (load.js) to somebody, or back: held out, for a moment both have it, then it is the other's
export class Goods {
  constructor(D, a, load, kind, g, give) {
    this.D = D; this.a = a; this.L = load; this.kind = kind; this.g = g; this.give = give; this.t = 0; this.done = false; this.X = v3(); this.M = v3(); this.F = v3(); this.item = v3(); this.two = g.way === 'two'; this.got = false; if (D.passing) D.passing.finish(); D.passing = this;
    if (give) this.R = new Arms(a, kind, g, null); else { this.R = a.arms && a.arms.kind === kind ? a.arms : new Arms(a, kind, g, this.two ? makeHeld(kind) : null); if (!this.two && !D.items.get(a)) D.hold2(a, kind, 1); } this.R.X = this.X; this.R.w = 0;
  }
  // between the two, a little lower than the chests
  meet() { const c = this.L.c, A0 = this.a.chest(A); c.chest.updateWorldMatrix(true, false); B.set(0, 0.08, 0).applyMatrix4(c.chest.matrixWorld); this.M.lerpVectors(A0, B, 0.5); this.M.y = min(A0.y, B.y) - (this.two ? 0.27 - this.g.h * 0.25 : this.g.way === 'hang' ? 0.2 : 0.12); return this.M; }
  look(o) { return o.copy(this.X); }
  place() { return this.meet(); }
  seen() { return null; }
  update(dt) {
    if (this.done) return; this.t += dt; const { a, L, R, t, give } = this, M = this.meet(), T1 = 0.75, T2 = 1.05, T3 = 1.85, k1 = ss(t / T1), k2 = ss((t - T2) / (T3 - T2)); a.eyesOn = t > 0.15 && t < T3 - 0.1 ? this.X : null; a.act.bow = 0.1 * k1 * (1 - k2);
    if (this.two) {
      // the box itself travels: out to the middle, then to the one who takes it; the hands follow
      const mine = give ? L.home(this.F) : R.mine(this.F); if (t < T2) this.X.lerpVectors(mine, M, k1); else { const to = give ? R.mine(this.F) : L.home(this.F); this.X.lerpVectors(M, to, k2); }
      if (give) { L.at = { p: this.X, k: 1 }; R.w = t < T2 ? ss((t - 0.2) / 0.6) : 1; if (t >= T2 && !this.got) { this.got = true; const k = makeHeld(this.kind); R.k = k; a.root.add(k.g); this.G0 = this.X.clone(); L.drop(); } if (this.got) L.at = { p: this.G0, k: 1 - ss((t - T2) / 0.5) }; if (t > T3) R.X = null; }
      else { R.w = 1; if (t >= T2 && !this.got) { this.got = true; R.k.g.visible = false; L.set(this.kind); L.w = 1; } if (this.got) { L.at = { p: this.X, k: 1 }; R.w = 1 - ss((t - T2) / 0.5); if (t > T2 + 0.12) R.stop(); } if (t > T3) L.at = null; }
    } else {
      // from hand to hand
      this.X.copy(M); const back = 1 - k2; if (give) { L.out = { p: M, k: t < T2 ? k1 : ss(1 - (t - T2) / 0.5) }; R.w = t < T2 ? ss((t - 0.25) / 0.6) : back; if (t >= T2 && !this.got) { this.got = true; const o = L.on && L.on.k.g; let p = null; if (o && o.visible) { o.updateWorldMatrix(true, false); p = v3(); o.matrixWorld.decompose(p, Q0, S0); } this.D.hold2(a, this.kind, 1); this.from(p, Q0.clone()); L.drop(); } }
      else { R.w = t < T2 ? k1 : 1 - ss((t - T2) / 0.5); L.out = { p: M, k: t < T2 ? ss((t - 0.25) / 0.6) : back }; if (t >= T2 && !this.got) { this.got = true; this.D.hold2(a, null); L.set(this.kind); L.w = 1; } if (this.got && t > T2 + 0.5) R.stop(); }
      if (t > T3) L.out = null;
    }
    if (t > T3 + 0.1) this.finish();
  }
  // (it turns in the new hand to the way it is held there)
  from(p, q) { const e = this.D.items.get(this.a); if (!e || !p) return; const h = e.k.g.parent; h.updateWorldMatrix(true, false); const p0 = h.worldToLocal(p), q0 = h.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q); let m = 0; e.blend = (g2) => { m += 0.05; if (m >= 1) { e.blend = null; return; } const k = ss(m); g2.position.lerp(p0, 1 - k); g2.quaternion.slerp(q0, 1 - k); }; }
  finish() { if (this.done) return; this.done = true; const { a, L, R } = this; L.at = null; L.out = null; a.eyesOn = null; a.act.bow = 0; if (this.give) { R.X = null; R.w = 0; if (!this.got) { L.drop(); if (this.two) { R.k = makeHeld(this.kind); a.root.add(R.k.g); } else this.D.hold2(a, this.kind, 1); } } else { R.stop(); if (!this.got) { this.D.hold2(a, null); L.set(this.kind); } } if (this.D.passing === this) this.D.passing = null; }
}

// something small enough to vanish in a hand is held out to somebody who walks about by himself (outside
// of the scenes): to: where he is, y: how high the two hands meet
export class Offer {
  constructor(a, to, y) { this.a = a; this.t = 0; this.done = false; a.act.task[1] = (P, L) => { const d = hypot(to.x - a.x, to.z - a.z) || 1, r = min(0.53 * a.sc, d * 0.5) * (0.35 + 0.65 * ss(this.t / 0.55)) ; T.set(a.x + (to.x - a.x) / d * r, y, a.z + (to.z - a.z) / d * r); Pass.prototype.local.call(this, a, T, T); reachFor(P, T, L, 1, 0.1, 0, this.t < 0.95 ? 2 : 0); return 'reach'; }; }
  update(dt) { if (this.done) return; this.t += dt; if (this.t > 1.35) this.finish(); }
  finish() { if (this.done) return; this.done = true; this.a.act.task[1] = null; }
}

// something small one has in the hand is held up to be looked at, as long as the picture lasts: over the
// knees of somebody who sits on the ground, before the chest of everybody else
export class Show {
  constructor(D, a) {
    this.D = D; this.a = a; this.t = 0; const e = D.items.get(a); this.i = e ? e.i ?? 1 : 1; this.o = [0, 0, 0]; a.showing = this;
    a.act.task[this.i] = (P, L) => { if (this.out) return null; const sd = this.i ? 1 : -1, o = this.o, g = L.legs[this.i]; L.toRoot(sd * 0.075, -0.165, 0.27, o); const y = g ? max(L.legs[0].k[1], L.legs[1].k[1], g.h[1]) + (a.seated ? 0.1 : 0.06) : -9; if (y > o[1]) { o[1] = min(y, o[1] + 0.26); o[2] -= 0.02; } this.up = o[1]; set(P, o, [-sd * 0.62, 0.12, 0.72], [sd * 0.62, -0.55, 0.38], [sd * 0.8, -0.55, -0.3], 0.35); return 'see'; };
  }
  place(p) { const a = this.a, sd = this.i ? 1 : -1, s = sin(a.yaw), c = cos(a.yaw); a.chest(p); p.x += (s * 0.31 + c * sd * 0.05) * a.sc; p.z += (c * 0.31 - s * sd * 0.05) * a.sc; p.y -= 0.13 * a.sc; for (const n of ['shL', 'shR']) p.y = min(max(p.y, a.byName[n].getWorldPosition(v3()).y + 0.11), p.y + 0.24); const d = v3().set(s * 0.5 - c * sd * 0.55, 0.6, c * 0.5 + s * sd * 0.55).normalize(); return { p, d }; }
  step(dt) { this.t += dt; const e = this.D.items.get(this.a); if (!this.S) this.S = this.D.S; if (e) { e.k.g.getWorldPosition(this.item || (this.item = v3())); this.a.eyesOn = this.t < 2.6 ? this.item : null; } if (!e || this.D.S !== this.S || this.D.passing) { this.out = 1; this.a.act.task[this.i] = null; this.a.eyesOn = null; this.a.showing = null; } }
}

// (whatever one was doing with one's own hair or sleeve comes to its end)
export const quiet = (a) => { const g = a.n.gs; if (g && g.on) g.t = max(g.t, g.T - 0.5); };
// a hand that is laid on somebody: on the shoulder, the cheek, the collar, the back, the forehead. It
// finds the place on the other one's body and goes along with it. T: how long (0: until one moves on)
export class Touch {
  constructor(D, a, b, where, T) {
    this.D = D; this.a = a; this.b = b; this.w = where; this.T = T; this.t = 0; this.C = v3(); if (a.touching) a.touching.stop(); a.touching = this; quiet(a); const e = D.items.get(a); this.i = e ? 1 - (e.i ?? 1) : 1; const sd = this.i ? 1 : -1;
    // the shoulder on the side of that hand
    const X = (n) => { b.byName[n].getWorldPosition(A); return (A.x - a.x) * cos(a.yaw) - (A.z - a.z) * sin(a.yaw); }; this.n = X('upL') * sd > X('upR') * sd ? 'upL' : 'upR'; this.flat = ['lying', 'curled', 'held', 'collapsed'].includes(b.pose);
    a.act.task[this.i] = (P, L) => { if (this.out) return null; const o = this.place(this.C); Pass.prototype.local.call(this, a, o, T0); const S = L.toRoot(sd * 0.15, 0.1, 0, N), dx = T0.x - S[0], dz = T0.z - S[2], h = hypot(dx, dz) || 1, fx = dx / h, fz = dz / h; let f, u, lift;
      if (this.w === 'cheek') { f = [fx * 0.35, 0.86, fz * 0.35]; u = [sd * 0.92, -0.05, -0.3]; lift = 0.012; } else if (this.w === 'collar') { f = [-sd * 0.25, 0.62, 0.72]; u = [sd * 0.55, 0.35, -0.7]; lift = 0.02; } else if (this.w === 'back' || this.flat) { f = [fx * 0.82, -0.32, fz * 0.82]; u = [fx * 0.25, 0.95, fz * 0.25]; lift = 0.022; } else { f = [fx * 0.94, -0.12, fz * 0.94]; u = [fx * 0.12, 0.98, fz * 0.12]; lift = 0.022; }
      // the palm lies on the place: the wrist is a palm's length behind it
      const k = 0.072, p = [T0.x - f[0] * k + u[0] * lift, T0.y - f[1] * k + u[1] * lift, T0.z - f[2] * k + u[2] * lift], ex = p[0] - S[0], ey = p[1] - S[1], ez = p[2] - S[2], l = hypot(ex, ey, ez), m = l > 0.545 ? 0.545 / l : 1; this.far = max(0, l - 0.52);
      set(P, [S[0] + ex * m, S[1] + ey * m, S[2] + ez * m], f, u, [sd * 0.75, -0.75, -0.15], 0.16 + 0.1 * ss(sin(this.t * 1.7) - 0.4)); return 'reach'; };
  }
  place(p) {
    const b = this.b, k = b.sc, s = sin(b.yaw), c = cos(b.yaw), sd = this.n === 'upR' ? 1 : -1;
    if (this.w === 'cheek' || this.w === 'brow') { b.byName.head.updateWorldMatrix(true, false); return this.w === 'brow' ? p.set(0, 0.165, 0.09).applyMatrix4(b.byName.head.matrixWorld) : p.set(sd * 0.066, 0.07, 0.036).applyMatrix4(b.byName.head.matrixWorld); }
    b.chest(p); if (this.w === 'collar') { p.y += 0.1 * k; p.x += s * 0.095 * k; p.z += c * 0.095 * k; return p; }
    if (this.w === 'back') { const dx = this.a.x - p.x, dz = this.a.z - p.z, d = hypot(dx, dz) || 1; p.x += dx / d * 0.09 * k; p.z += dz / d * 0.09 * k; p.y += 0.04 * k; return p; }
    b.byName[this.n].updateWorldMatrix(true, false); b.byName[this.n].getWorldPosition(p); p.y += (this.flat ? 0.065 : 0.058) * k; return p;
  }
  step(dt) { this.t += dt; const { a, b, t } = this; if (this.T && t > this.T || b.gone || a.leaving || b.leaving || a.v > 0.3 || b.v > 0.3 || a.ext.hug || a.ext.kiss) return this.stop(); a.act.bow = min(0.5, (this.far || 0) * 1.6) * ss(t / 0.9); if (t < 1.3) a.eyesOn = this.C; else if (this.eyes !== 1) { this.eyes = 1; a.eyesOn = null; } }
  stop() { if (this.out) return; this.out = 1; const { a } = this; a.act.task[this.i] = null; a.act.bow = 0; a.eyesOn = null; if (a.touching === this) a.touching = null; }
}

// somebody's shoes are tied for them: both hands at the laces, first the left shoe, then the right
export class Lace {
  constructor(D, a, b) {
    this.a = a; this.b = b; this.t = 0; this.C = [v3(), v3()]; if (a.touching) a.touching.stop(); a.touching = this; quiet(a); this.far = [0, 0];
    for (const i of [0, 1]) a.act.task[i] = (P, L) => {
      if (this.out) return null; const sd = i ? 1 : -1, o = this.C[i], t = this.t; this.at(o); Pass.prototype.local.call(this, a, o, T0); const on = ss((t - 0.9) / 0.4) * (1 - this.move), u = t * 2.1, loop = ss(sin(t * 0.9) * 2);
      // the fingers cross over each other, then pull the bow tight
      T0.x += sd * (0.016 + 0.03 * loop + 0.012 * on * sin(u + i * 1.3)); T0.y += 0.012 + 0.012 * on * sin(u * 1.3 + i * 2) + 0.03 * loop * on + 0.07 * this.move; T0.z += 0.01 * on * sin(u * 0.8 + i * 3);
      const S = L.toRoot(sd * 0.15, 0.1, 0, N), f = [-sd * 0.3, -0.72, 0.62], k = 0.108, w = [T0.x - f[0] * k - S[0], T0.y - f[1] * k - S[1], T0.z - f[2] * k - S[2]], l = hypot(w[0], w[1], w[2]), m = l > 0.545 ? 0.545 / l : 1; this.far[i] = max(0, l - 0.5);
      set(P, [S[0] + w[0] * m, S[1] + w[1] * m, S[2] + w[2] * m], f, [sd * 0.82, 0.12, 0.42], [sd * 0.85, -0.4, -0.2], 0.36 + 0.12 * sin(u + i)); return 'reach';
    };
  }
  // the laces of the shoe it is at
  at(o) { const T = 5.6, t = this.t, k = ss((t - T) / 0.8), q = (n, p) => { const f = this.b.byName[n]; f.updateWorldMatrix(true, false); return p.set(0, -0.008, 0.088).applyMatrix4(f.matrixWorld); }; this.move = 4 * k * (1 - k); q('ftL', o); return o.lerp(q('ftR', A), k); }
  step(dt) { this.t += dt; const { a, b } = this; if (b.gone || a.leaving || b.leaving || a.v > 0.3 || a.pose !== 'lace') return this.stop(); a.act.bow = min(0.3, max(this.far[0], this.far[1]) * 1.4) * ss(this.t / 0.9); a.eyesOn = this.C[1]; }
  stop() { if (this.out) return; this.out = 1; const { a } = this; a.act.task[0] = a.act.task[1] = null; a.act.bow = 0; a.eyesOn = null; if (a.touching === this) a.touching = null; }
}

// a hand that holds on to a thing of the place (a point of the stage): flat against a pane, round a bar
// that lies across, round a post; until it is let go
const HOW = { flat: { f: [0, 0.96, 0.2], u: [0, 0.18, -0.98], k: 0.085, n: 0.022, g: 0.04 }, bar: { f: [0, 0.72, 0.7], u: [0, 0.62, -0.78], k: 0.075, n: 0.028, g: 0.92 }, post: { f: [-0.34, 0.12, 0.93], u: [0.92, 0.1, 0.3], k: 0.075, n: 0.026, g: 0.9 } };
export class Grab {
  constructor(D, a, i, p, how) {
    this.a = a; this.i = i; this.t = 0; const H = HOW[how] || HOW.flat, sd = i ? 1 : -1, f = [H.f[0] * sd, H.f[1], H.f[2]], u = [H.u[0] * sd, H.u[1], H.u[2]]; a.grabs = a.grabs || [null, null]; if (a.grabs[i]) a.grabs[i].stop(); a.grabs[i] = this;
    a.act.task[i] = (P, L) => { if (this.out) return null; Pass.prototype.local.call(this, a, p, T0); const S = L.toRoot(sd * 0.15, 0.1, 0, N), w = [T0.x - f[0] * H.k + u[0] * H.n - S[0], T0.y - f[1] * H.k + u[1] * H.n - S[1], T0.z - f[2] * H.k + u[2] * H.n - S[2]], l = hypot(w[0], w[1], w[2]), m = l > 0.55 ? 0.55 / l : 1; this.far = max(0, l - 0.52); set(P, [S[0] + w[0] * m, S[1] + w[1] * m, S[2] + w[2] * m], f, u, [sd * 0.8, -0.7, -0.1], H.g); return 'reach'; };
  }
  step(dt) { this.t += dt; const { a } = this; if (a.leaving || a.v > 0.3) this.stop(); }
  stop() { if (this.out) return; this.out = 1; this.a.act.task[this.i] = null; if (this.a.grabs[this.i] === this) this.a.grabs[this.i] = null; }
}

// what one holds is put down somewhere, and stays there
export class Put {
  constructor(D, a, p) { this.D = D; this.a = a; this.b = a; this.M = p; this.t = 0; this.item = v3(); const e = this.e = D.items.get(a); D.passing = this; if (!e) { this.done = true; D.passing = null; return; } this.i = e.i ?? 1; this.over = v3().copy(p); a.act.task[this.i] = (P, L) => { const t = this.t; this.over.copy(p); this.over.y += 0.07 * (1 - ss((t - 0.75) / 0.5)) + (t > 1.45 ? 0.06 * ss((t - 1.45) / 0.35) : 0); Pass.prototype.local.call(this, a, this.over, T); reachFor(P, T, L, this.i, 0.1, 0.03, 2); return 'reach'; }; }
  place() { return this.M; }
  look(o) { return o.copy(this.M); }
  seen() { return null; }
  update(dt) {
    if (this.done) return; const { a, D, e } = this; this.t += dt; const t = this.t; this.item.copy(this.M); a.eyesOn = t < 1.9 ? this.item : null; const far = max(0, hypot(a.x - this.M.x, a.z - this.M.z) - 0.42); a.act.bow = min(0.4, 0.05 + far * 0.8) * ss(t / 0.9) * (1 - ss((t - 1.6) / 0.9));
    if (t > 1.4 && !this.got) { this.got = true; const g = e.k.g; D.items.delete(a); a.holds = null; a.holdI = undefined; e.blend = null; D.g.scene.attach(g); this.p0 = g.position.clone(); D.stage.kits.push(e.k); }
    if (this.got && t < 1.7) e.k.g.position.lerpVectors(this.p0, this.M, ss((t - 1.4) / 0.14)); if (t > 1.8 && !this.off) { this.off = 1; a.act.task[this.i] = null; } if (t > 2.7) this.finish();
  }
  finish() { if (this.done) return; this.done = true; const { a } = this; a.act.task[this.i] = null; a.act.bow = 0; a.eyesOn = null; if (this.D.passing === this) this.D.passing = null; }
}

// the wrist so that the held thing (len down the fingers) is at T: palm sideways, open upward (up = 1), or down on it (2)
function reachFor(P, T, L, i, len, dy, up) {
  const sd = i ? 1 : -1, s = L.toRoot(sd * 0.15, 0.1, 0, N), dx = T.x - s[0], dy0 = T.y - s[1], dz = T.z - s[2], l = hypot(dx, dy0, dz) || 1, f = [dx / l, dy0 / l * 0.45 + (up ? 0.06 : 0.02), dz / l], m = hypot(f[0], f[1], f[2]); for (let k = 0; k < 3; k++) f[k] /= m;
  // (never further than the arm is long)
  const D = min(l - len, 0.545), kx = dx / l, ky = dy0 / l, kz = dz / l, far = l - len > 0.545; const p = far ? [s[0] + kx * D, s[1] + ky * D + dy, s[2] + kz * D] : [T.x - f[0] * len, T.y - f[1] * len + dy, T.z - f[2] * len]; const h = hypot(f[0], f[2]) || 1, ox = f[2] / h * sd, oz = -f[0] / h * sd;
  set(P, p, f, up === 2 ? [ox * 0.3, 0.95, oz * 0.3] : up ? [ox * 0.55, -0.82, oz * 0.55] : [ox * 0.8, 0.6, oz * 0.8], [sd * 0.7, -0.8, -0.2], up ? 0.2 : 0.4);
}
