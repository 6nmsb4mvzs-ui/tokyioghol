// Everyday items in the hands: drinks (a bottle of water in the bag, cans and bottles from the
// vending machines), food (rice balls and buns from the bag or a convenience store), the
// headphones (round the neck, or on with music) and the backpack's side pockets.
//
// Each has its own motions: a can's tab pulled with the other hand, a bottle cap twisted, sips
// with the head tipped back, an onigiri unwrapped and eaten in bites, the empty can crushed
// and binned, headphones lifted from the neck onto the ears. Items go in one hand (the +X hand
// when the umbrella is stowed, else the -X one), and only where they make sense: a sip while
// walking, but a bite only standing still or sitting, nothing while running or skating.
import * as THREE from 'three';
import { clamp, lerp, sstep, armIK, armFK, armIKRoot, placeHand, headFrame, neckFrame, handFrame, HIP_Y, Arm, chestFrame } from './ik.js';
import { LIPS } from './gear.js';
import { buildItemProps, DRINKS, FOODS, drinkNamed, foodNamed } from './itemprops.js';
import { SubUse } from './subuse.js';
import { Meal } from './meal.js';
import { Inspect } from './inspect.js';
import { Pack } from './pack.js';
import { Load } from './load.js';
import { Shift, pickWay, SIPS, SIP_W, BITES, BITE_W } from './vary.js';

const ease = (t) => t * t * (3 - 2 * t);
// durations of the actions (seconds)
const DUR = { open: 1.0, cap: 1.15, thumb: 0.65, unwrap: 1.75, sip: 2.15, bite: 1.8, crush: 0.8, recap: 0.75, toss: 0.85, hpOn: 1.1, hpOff: 1.0, vend: 3.4 };
// the headphones on the head (head bone space) and round the neck (neck bone space)
const HP_HEAD = new THREE.Matrix4().compose(new THREE.Vector3(0, 0.072, -0.012), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
const HP_NECK = new THREE.Matrix4().compose(new THREE.Vector3(0, -0.035, 0.03), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -1.95), new THREE.Vector3(1, 1, 1));

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _o = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0), _qa = new THREE.Quaternion(), QI = new THREE.Quaternion();
const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _p2 = new THREE.Vector3(), _q2 = new THREE.Quaternion(), _s = new THREE.Vector3();
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _m3 = new THREE.Matrix4();
// grip points in hand space for the -X (sd -1) or +X (sd +1) hand: the palm side is -sd X
const fist = (sd, o) => o.set(-sd * 0.026, -0.078, 0.012);
const pinch = (sd, o) => o.set(-sd * 0.036, -0.09, 0.026);
const tip = (sd, o) => o.set(-sd * 0.01, -0.125, 0.022);
const palmPt = (sd, o) => o.set(-sd * 0.012, -0.072, 0.004);
// where a held item's origin sits in the hand: drinks in the fist, food pinched at its bottom,
// the substances' small packs pinched (subuse.js)
const grip = (H, sd, o) => {
  if (H && H.kind === 'food') { pinch(sd, o); o.z += 0.022; return o; }
  if (H && H.kind === 'sub') { pinch(sd, o); o.z += H.mesh.userData.gz || 0; return o; }
  return fist(sd, o);
};

export class Items {
  constructor(A) {
    this.A = A; this.c = A.c;
    const p = this.p = buildItemProps();
    for (const m of [p.can, p.bottle, p.onigiri, p.bun, p.wrap]) { m.visible = false; this.c.armR.hand.add(m); }
    this.c.neck.add(p.phones);
    p.phones.matrixAutoUpdate = true;
    // the bag: what is in it (an opened drink keeps what is left in it)
    this.bag = { drinks: [{ name: 'water', left: 7, open: false }], food: [] };
    this.held = null;         // { kind, def, h, mesh, left, open, empty, vis }
    this.seq = null;          // the action under way: { name, t, dur, h, oh, two }
    this.queue = null;        // a request waiting for the mouth to be free
    this.hp = { on: false, w: 0 };
    this.fly = null;          // an empty on its way into a bin
    this.wrapVis = false;
    this.sounds = [];         // { type } for the audio: can-open, cap, gulp, bite, wrapper, crush, zip, phones, coin, beep, toss
    this.arm0 = new Arm(); this.arm1 = new Arm(); this.armB = new Arm(); this.armO = new Arm();
    // the backpack: how things are got out of it and put back (pack.js)
    this.pack = new Pack(A);
    // where a held thing is carried (carryArm); how the last sip and the last bite went
    this.cw = new Shift([2, 1.4, 1.2, 1.2], 7, 17); this.sipV = 0; this.biteV = 0;
    // the substances in the bag, and the motions for taking them
    this.sub = new SubUse(this);
    // what was bought to eat and drink (meal.js): at a table or out of the bag
    this.meal = new Meal(this);
    // clothes out of the bag, held up to look at (inspect.js)
    this.look = new Inspect(this);
    // what is carried for somebody (load.js)
    this.load = new Load(this);
  }

  get busy() { return !!this.seq || !!this.fly || !!(this.meal.on && this.meal.on.act) || this.look.busy; }
  get mouthBusy() { const q = this.seq; if (this.meal.mouthBusy) return true; return !!q && ((q.name === 'sip' && q.t > 0.3 && q.t < q.dur - 0.3) || (q.name === 'bite' && q.t > 0.25 && q.t < 0.7) || (q.name === 'sub' && q.t > q.mouth[0] && q.t < q.mouth[1])); }
  // arm i holds something, or the action under way needs it
  usesArm(i) {
    if (this.pack.uses(i) || this.meal.uses(i) || this.look.uses(i) || this.load.uses(i)) return true;
    if (this.held && this.held.h === i) return true;
    const q = this.seq;
    return !!q && (q.h === i || (q.two && q.oh === i));
  }
  // what the other gear has in each hand
  gearArm(i) { const G = this.A.gear; return (i === 0 ? G.phoneOn || G.smoking : G.umbBusy) || this.load.uses(i); }
  freeHand() { return !this.gearArm(1) ? 1 : !this.gearArm(0) ? 0 : -1; }
  contents() {
    const n = [];
    for (const d of this.bag.drinks) n.push((d.open ? 'an opened ' : 'a ') + (drinkNamed(d.name).type === 'can' ? 'can of ' : 'bottle of ') + d.name);
    for (const f of this.bag.food) n.push('a ' + f.name);
    n.push('cigarettes and a lighter');
    for (const x of this.sub.contents()) n.push(x);
    return n.join(', ');
  }
  say(type) { this.sounds.push(type); if (this.sounds.length > 12) this.sounds.shift(); }

  // ------------------------------------------------------------ requests
  // a key for an item: returns a short note for the player, or null
  tryStart(kind, s) {
    const A = this.A, G = A.gear, H = this.held;
    // J: pick the next thing in the stash (any time)
    if (kind === 'subSel') return this.sub.cycle();
    const run = s.speed > 3.2, still = s.speed < 0.35 || !!s.posed;
    if (A.board.active) return kind === 'phones' ? 'Not while skating.' : 'Not while skating.';
    if (s.inWater > 0 || !s.grounded) return null;
    // (something to eat in the hands already)
    if (this.look.on) { if (kind === 'bag') { this.look.stow(); return null; } return 'Your hands are full.'; }
    if (this.meal.on && kind !== 'phones') {
      if (kind === 'bag') { if (this.meal.stow()) return null; return 'Stand up first.'; }
      return 'Your hands are full.';
    }
    if (this.seq || this.fly) { if (kind === 'drink' || kind === 'food') this.queue = kind; return null; }
    if (A.emote && !s.posed) { A.stopEmote(); return null; }
    switch (kind) {
      case 'drink': {
        if (H && H.kind === 'food') return 'Your hands are full.';
        if (H) {
          if (H.empty) return 'It is empty. Find a bin (E), or put it away (Tab).';
          if (run) return 'Not while running.';
          if (G.mouthBusy) { this.queue = 'drink'; return null; }
          if (!H.open) return this.start(H.def.type === 'can' ? (this.gearArm(1 - H.h) ? 'thumb' : 'open') : 'cap');
          return this.start('sip');
        }
        if (!this.bag.drinks.length) return 'Nothing to drink in your bag. There is a vending machine on every other corner.';
        if (run) return 'Not while running.';
        return this.takeOut('drink');
      }
      case 'food': {
        if (H && H.kind === 'drink') return 'Your hands are full.';
        if (H) {
          if (s.where === 'transit') return 'Eating on the train is frowned upon.';
          if (!still) return 'Eating on the move is frowned upon here. Stop for a bite.';
          if (G.mouthBusy) { this.queue = 'food'; return null; }
          if (!H.open) return this.start('unwrap');
          return this.start('bite');
        }
        if (!this.bag.food.length) return 'No food left in your bag. Try a convenience store.';
        if (run) return 'Not while running.';
        return this.takeOut('food');
      }
      case 'bag': {
        if (H) return this.start('stow');
        if (run) return null;
        if (this.gearArm(0) && this.gearArm(1)) return 'In your bag: ' + this.contents() + '.';
        this.start('check');
        return 'In your bag: ' + this.contents() + '.';
      }
      case 'sub': return this.sub.tryUse(s);
      case 'phones': {
        // one free hand is enough
        const h0 = !this.usesArm(0) && !this.gearArm(0), h1 = !this.usesArm(1) && !this.gearArm(1);
        if (!h0 && !h1) return 'Your hands are full.';
        this.start(this.hp.on ? 'hpOff' : 'hpOn');
        this.seq.hands = [h0, h1];
        return null;
      }
    }
    return null;
  }
  takeOut(kind) {
    const h = this.freeHand();
    if (h < 0) return 'Your hands are full.';
    const e = kind === 'drink' ? this.bag.drinks.shift() : this.bag.food.shift();
    const def = kind === 'drink' ? drinkNamed(e.name) : foodNamed(e.name);
    this.hold(kind, def, h, e.left ?? (def.sips || def.bites), !!e.open);
    this.held.vis = false;
    this.start('take');
    return null;
  }
  hold(kind, def, h, left, open) {
    const p = this.p;
    const mesh = kind === 'drink' ? (def.type === 'can' ? p.can : p.bottle) : def.type === 'onigiri' ? p.onigiri : p.bun;
    if (kind === 'drink') { p.setDrink(def); if (def.type === 'bottle') p.bottle.userData.setFill(left / def.sips); }
    else if (def.type === 'onigiri') { p.fillM.color.set(def.filling); p.onigiri.userData.fill.visible = false; }
    else p.bunM.color.set(def.dark ? '#c98a4a' : '#ffffff');
    mesh.scale.set(1, 1, 1);
    this.held = { kind, def, h, mesh, left, full: kind === 'drink' ? def.sips : def.bites, open, empty: false, vis: true };
  }
  // put a bought item straight into the bag (the konbini counter); returns a note
  give(kind, name) {
    if (kind === 'drink') this.bag.drinks.push({ name, left: drinkNamed(name).sips, open: false });
    else this.bag.food.push({ name });
    return null;
  }
  start(name, extra) {
    const H = this.held;
    const h = H ? H.h : name === 'check' ? (this.gearArm(1) ? 0 : 1) : 1;
    const oh = 1 - h;
    const two = (name === 'open' || name === 'cap' || name === 'unwrap' || name === 'crush' || name === 'recap' || name === 'check') && !this.gearArm(oh) && !(H && H.h === oh);
    this.seq = Object.assign({ name, t: 0, dur: DUR[name], h, oh, two, ev: 0 }, extra || {});
    if (name === 'sip') { const v = (this.sipV = this.A.fpNow ? 0 : pickWay(SIP_W, this.sipV)); this.seq.v = v; this.seq.dur = SIPS[v].dur; } else if (name === 'bite') { const v = (this.biteV = this.A.fpNow ? 0 : pickWay(BITE_W, this.biteV)); this.seq.v = v; this.seq.dur = BITES[v].dur; }
    // out of the backpack or into it: the whole body does it, this hand's part of it is over at `free`
    if (name === 'take' || name === 'stow' || name === 'check') { const a = this.pack.begin(name, h, this.A.lastS || {}, { carry: H ? (Q) => this.carryArm(Q, this.A.lastS, h) : null }); this.seq.dur = name === 'check' ? a.end : a.free; this.seq.grab = a.grab; this.seq.two = false; }
    return null;
  }
  // a drink from a vending machine: coins, button, the can drops, crouch to the tray (targets in
  // root space). Returns false if the hands are not free.
  startVend(def, T) {
    if (this.held || this.busy) return false;
    const h = this.freeHand();
    if (h < 0) return false;
    this.vendDef = def;
    this.seq = { name: 'vend', t: 0, dur: DUR.vend, h, oh: 1 - h, two: false, ev: 0, T };
    return true;
  }
  // throw what is held (an empty) into a bin at world point (x, y, z)
  startToss(x, y, z) {
    if (!this.held || this.busy) return false;
    this.seq = { name: 'toss', t: 0, dur: DUR.toss, h: this.held.h, oh: 1 - this.held.h, two: false, ev: 0, bin: new THREE.Vector3(x, y, z) };
    return true;
  }
  // everything back in the bag at once (getting into a car, falling in the water)
  stowNow() {
    this.meal.stop(); this.look.stop(); this.pack.drop();
    const H = this.held;
    if (H && !H.empty && H.left > 0) this.toBag(H);
    if (H) H.mesh.visible = false;
    this.held = null; this.seq = null; this.queue = null; this.wrapVis = false;
    if (this.fly) { this.fly.mesh.visible = false; this.fly = null; }
  }
  toBag(H) {
    if (H.kind === 'sub') return;   // (not taken yet: it simply stays in the bag)
    if (H.kind === 'drink') this.bag.drinks.unshift({ name: H.def.name, left: H.left, open: H.open });
    else this.bag.food.unshift({ name: H.def.name });
  }

  // ------------------------------------------------------------ state
  update(s, dt) {
    this.load.update(s, dt); this.pack.update(s, dt); this.meal.update(s, dt); this.look.update(s, dt);
    const q = this.seq, H = this.held;
    if (H && !q) this.cw.update(dt, (v) => v !== 3 || (H.kind === 'drink' && !this.gearArm(1 - H.h) && s.speed < 0.3));
    // headphones: weight between neck (0) and ears (1)
    if (q && (q.name === 'hpOn' || q.name === 'hpOff')) {
      const k = sstep(0.32, 0.78, q.t);
      this.hp.w = q.name === 'hpOn' ? k : 1 - k;
    } else this.hp.w = this.hp.on ? 1 : 0;
    if (this.sub.chewT > 0) this.sub.chewT -= dt;
    // the held item put down if the situation stops allowing it
    if (H && (s.inWater > 0 || this.A.board.active)) this.stowNow();
    if (!q) {
      // a sip or a bite asked for while the mouth was busy
      if (this.queue && !this.A.gear.mouthBusy) { const k = this.queue; this.queue = null; this.A.note(this.tryStart(k, s)); }
      return;
    }
    // moving off cancels the actions that need her to stand still
    if (q.name === 'vend' && q.t < 2.2 && s.speed > 0.6) { this.seq = null; return; }
    if (q.name === 'bite' && s.speed > 0.6 && q.t < 0.3) { this.seq = null; return; }
    const t0 = q.t;
    q.t += dt;
    const at = (x) => t0 < x && q.t >= x;
    switch (q.name) {
      case 'take': if (at(q.grab)) H.vis = true; break;
      case 'open': case 'thumb': if (at(q.name === 'open' ? 0.55 : 0.3)) { H.open = true; this.say('can-open'); } break;
      case 'cap': if (at(0.35) || at(0.6)) this.say('cap'); if (at(0.8)) H.open = true; break;
      case 'recap': if (at(0.35)) this.say('cap'); break;
      case 'sip':
        if (at(0.7) || at(1.12) || (q.v === 1 && at(1.55))) this.say('gulp');
        if (at(1.2)) { H.left--; if (H.def.type === 'bottle') H.mesh.userData.setFill(H.left / H.full); }
        break;
      case 'unwrap':
        if (at(0.35) || at(0.62) || at(0.9)) this.say('wrapper');
        if (at(0.95)) { this.wrapVis = true; if (H.def.type === 'onigiri') H.mesh.userData.fill.visible = false; }
        if (at(1.45)) this.wrapVis = false;
        if (at(1.2)) H.open = true;
        break;
      case 'bite':
        if (at(0.48)) {
          this.say('bite'); H.left--;
          const k = 0.45 + 0.55 * (H.left / H.full);
          H.mesh.scale.set(1, 1, k);
          if (H.def.type === 'onigiri') H.mesh.userData.fill.visible = H.left < H.full && H.left > 0;
          if (H.left <= 0) H.vis = false;
        }
        if (q.t > 0.6 && q.t < 1.5 && Math.floor(q.t * 4.5) !== Math.floor(t0 * 4.5)) this.say('chew');
        break;
      case 'crush': if (at(0.35)) { this.say('crush'); H.mesh.userData.body.scale.set(1.12, 0.8, 0.5); } break;
      case 'stow': if (at(q.grab)) { if (!H.empty && H.left > 0) this.toBag(H); H.vis = false; } break;
      case 'toss':
        if (at(0.36)) {
          // let go: the empty flies to the bin
          const m = H.mesh;
          m.updateMatrixWorld(true);
          this.c.world.attach(m);
          const from = m.position.clone(), to = q.bin;
          this.fly = { mesh: m, from, to, t: 0, dur: clamp(from.distanceTo(to) / 3.2, 0.3, 0.7), spin: (Math.random() - 0.5) * 18 };
          this.held = null;
          this.say('toss');
        }
        break;
      case 'hpOn': case 'hpOff': if (at(0.55)) this.say('phones'); break;
      case 'sub': this.sub.update(q, s, dt, t0); if (this.seq !== q) return; break;
      case 'vend':
        if (at(0.45) || at(0.68)) this.say('coin');
        if (at(1.12)) this.say('beep');
        if (at(2.28)) { this.hold('drink', this.vendDef, q.h, this.vendDef.sips, false); }
        break;
    }
    if (q.t >= q.dur) {
      this.seq = null;
      const Hn = this.held;
      if (q.name === 'stow' || (q.name === 'bite' && Hn && Hn.left <= 0)) { if (Hn) Hn.mesh.visible = false; this.held = null; }
      if (q.name === 'sub') this.sub.finish();
      if (q.name === 'hpOn') this.hp.on = true;
      if (q.name === 'hpOff') this.hp.on = false;
      // the last sip: crush the can, close the bottle
      if (q.name === 'sip' && Hn && Hn.left <= 0) { Hn.empty = true; this.start(Hn.def.type === 'can' ? 'crush' : 'recap'); }
    }
  }

  // ------------------------------------------------------------ poses
  // the point in root space at view offset (vx right-ish, vy up, vz forward) in first person
  fpPt(P, s, vx, vy, vz, out) {
    const pc = clamp(s.pitch, -0.8, 0.35) * 0.8, cp = Math.cos(pc), sp = Math.sin(pc);
    const eyeY = HIP_Y + P.hy + 0.68, eyeZ = 0.06;
    return out.set(vx, eyeY + vy * cp + vz * sp, eyeZ - vy * sp + vz * cp);
  }
  // the lips in root space (in first person: a point low in the view, so the can tips into it)
  mouth(P, s, out) {
    if (s.fp) return this.fpPt(P, s, 0.0, -0.085, 0.21, out);
    headFrame(P, _p, _q);
    return out.copy(LIPS).applyQuaternion(_q).add(_p);
  }
  // holding the item in front at the waist (in first person a little higher and further out,
  // where a glance down finds it, as you would carry a cup)
  carryArm(P, s, h) {
    const sd = h ? 1 : -1;
    if (s.fp) armIK(P.arm[h], sd, 0.13, -0.17, 0.27, 0.8, -0.65, -0.25, 0, 0, 0, [-1, 0, 0]);
    // (3: in both hands before the belly, see pose)
    else this.cw.arm(P, h, (Q, v) => armIK(Q.arm[h], sd, [0.13, 0.19, 0.1, 0.045][v], [-0.24, -0.27, -0.12, -0.2][v], [0.21, 0.155, 0.2, 0.23][v], 0.8, -0.65, -0.25, 0, 0, 0, [-1, 0, 0]));
    if (this.held && this.held.kind === 'drink') this.level(P, h);
  }
  // the wrist keeps what is in the hand upright (its long way is the hand's z)
  level(P, h) {
    handFrame(P, h, _p, _q); _a.set(0, 0, 1).applyQuaternion(_q); const an = Math.acos(clamp(_a.y, -1, 1)); if (an < 0.03) return;
    _q2.setFromUnitVectors(_a, UP); _q2.slerp(QI, 1 - Math.min(0.9, 0.62 / an));
    const c = chestFrame(P); _qa.copy(c.q).multiply(P.arm[h].up).multiply(P.arm[h].lo).invert(); handFrame(P, h, _p, _q); P.arm[h].hand.copy(_qa).multiply(_q2).multiply(_q);
  }
  // the hand with the item's top (or its bitten corner) at the mouth; tilt tips it up
  mouthArm(P, s, h, top, tilt) {
    const sd = h ? 1 : -1;
    this.mouth(P, s, _c);
    grip(this.held, sd, _o); _o.z += top;
    placeHand(P, h, _o, _c.x, _c.y - 0.004, _c.z + 0.012, s.fp ? [0.9, -0.25, 0.45] : [0.85, -0.7, 0.35], [-1, 0, 0.25], 0, tilt, 0);
  }
  // blend arm i from what it is now (a) to what fn poses (b) by k
  blendTo(P, i, fn, k) {
    if (k <= 0.001) return;
    this.armB.copy(P.arm[i]); fn(P); this.armO.copy(P.arm[i]);
    P.arm[i].copy(this.armB).blend(this.armO, ease(clamp(k, 0, 1)));
  }
  // between two poses
  between(P, i, fa, fb, k) {
    fa(P); this.arm0.copy(P.arm[i]); fb(P); this.arm1.copy(P.arm[i]);
    P.arm[i].copy(this.arm0).blend(this.arm1, ease(clamp(k, 0, 1)));
  }
  // the item's grip point on hand h after posing (root space)
  itemPt(P, h, local, out) { handFrame(P, h, _p, _q); return out.copy(local).applyQuaternion(_q).add(_p); }

  pose(P, s) {
    const q = this.seq, H = this.held;
    this.poseHeadphones(P, s);
    this.sub.poseIdle(P);
    if (this.meal.on) this.meal.pose(P, s);
    if (this.look.on) this.look.pose(P, s);
    if (this.load.on || this.load.out) this.load.pose(P, s);
    if (q && q.name === 'sub') { this.sub.pose(P, s, q); return; }
    if (!q && !H) return;
    if (q && (q.name === 'hpOn' || q.name === 'hpOff') && !H) return;
    if (q && (q.name === 'check' || q.name === 'take' || q.name === 'stow')) return;   // (pack.js)
    if (q && q.name === 'vend') { this.poseVend(P, s, q); return; }
    const h = H ? H.h : q.h, sd = h ? 1 : -1, oh = 1 - h, osd = -sd;
    // how much the carry pose takes over the arm: less when walking (the arm swings), little running
    const A = this.A, mv = A.locoW * (1 - A.runK * 0.6);
    const carryW = s.posed ? 1 : 1 - mv * 0.62 - A.runK * 0.25;
    const carry = (Q) => this.carryArm(Q, s, h);
    const name = q ? q.name : 'hold', t = q ? q.t : 0;
    const top = H ? H.mesh.userData.top : 0.06;
    this.armB.copy(P.arm[h]);
    // ---- the item hand
    switch (name) {
      case 'sip': {
        // raise, tip, two swallows with the head back, lower
        const V = SIPS[q.v || 0], e = V.end, up = sstep(0, 0.58, t) * (1 - sstep(e + 0.12, e + 0.8, t));
        const tilt = lerp(0.15, V.tilt, sstep(0.4, 0.9, t)) * (1 - sstep(e, e + 0.25, t)) + 0.15;
        this.between(P, h, carry, (Q) => this.mouthArm(Q, s, h, top, tilt), up);
        const back = sstep(0.45, 0.85, t) * (1 - sstep(e, e + 0.3, t)) * V.back, aft = sstep(e + 0.35, e + 0.7, t) * (1 - sstep(V.dur - 0.35, V.dur, t));
        P.ex -= 0.24 * back; P.nx -= 0.08 * back; P.cx -= 0.03 * back; if (V.lean) { P.sx -= V.lean * back; P.hz += 0.02 * back; }
        if (V.yaw) { const y = V.yaw * sstep(0.6, 1.1, t) * (1 - sstep(V.dur - 0.4, V.dur, t)); P.ey += y * 0.6; P.ny += y * 0.4; }
        // a look at how much is left, the can turned round in the hand
        if (V.look) { P.nx += 0.16 * aft; P.ex += 0.2 * aft; const a = P.arm[h].hand; a.multiply(_q2.setFromAxisAngle(_a.set(1, 0, 0), 0.12 * aft * Math.sin(t * 11))).multiply(_q2.setFromAxisAngle(_a.set(0, 0, 1), 0.14 * aft * Math.cos(t * 11))); }
        // the mouth wiped on the back of the other hand
        if (V.wipe && !this.gearArm(oh) && !s.fp) { const w = sstep(e + 0.15, e + 0.5, t) * (1 - sstep(V.dur - 0.38, V.dur, t)), x = lerp(-0.03, 0.035, sstep(e + 0.45, V.dur - 0.35, t)); if (w > 0) { this.mouth(P, s, _c); this.armB.copy(P.arm[oh]); placeHand(P, oh, _o.set(osd * 0.02, -0.03, 0), _c.x + osd * x, _c.y, _c.z + 0.02, [1, -0.45, 0.3], [0, -0.3, 1], 0, 0, 0); P.arm[oh].g = 0.55; this.armO.copy(P.arm[oh]); P.arm[oh].copy(this.armB).blend(this.armO, w); P.ey += osd * 0.08 * w; } }
        break;
      }
      case 'bite': {
        const V = BITES[q.v || 0], up = sstep(0, 0.45, t) * (1 - sstep(0.55, 1.12, t));
        this.between(P, h, carry, (Q) => this.mouthArm(Q, s, h, top * 0.85, -0.1), up);
        // lean in to the bite, pull back, chew
        const li = sstep(0.2, 0.42, t) * (1 - sstep(0.45, 0.6, t)), over = V.down * sstep(0.05, 0.4, t) * (1 - sstep(1.2, 1.6, t));
        P.nx += 0.07 * V.lean * li + over * 0.5; P.sx += over;
        const chew = sstep(0.55, 0.7, t) * (1 - sstep(V.dur - 0.3, V.dur - 0.05, t));
        P.ex += Math.sin(t * 11) * 0.018 * chew; P.nx += Math.sin(t * 5.5) * 0.008 * chew;
        if (V.yaw) { const y = V.yaw * sstep(0.7, 1.15, t) * (1 - sstep(V.dur - 0.4, V.dur, t)); P.ey += y * 0.6; P.ny += y * 0.4; }
        if (V.look) { const k = sstep(0.8, 1.1, t) * (1 - sstep(V.dur - 0.4, V.dur, t)); P.nx += 0.12 * k; P.ex += 0.16 * k; }
        break;
      }
      case 'open': case 'cap': case 'unwrap': case 'crush': case 'recap': case 'thumb': {
        // both hands in front of the chest
        const k = sstep(0, 0.25, t) * (1 - sstep(q.dur - 0.25, q.dur, t));
        const front = (Q) => armIK(Q.arm[h], sd, 0.07, -0.14, 0.27, 0.8, -0.7, -0.2, 0, 0, 0, [-1, 0.2, 0]);
        this.between(P, h, carry, front, k);
        P.nx += 0.14 * k; P.ex += 0.22 * k;
        break;
      }
      case 'toss': {
        // swing back, then underarm towards the bin
        const k = sstep(0, 0.2, t) * (1 - sstep(0.55, 0.85, t));
        const sw = t < 0.22 ? lerp(0, 0.5, ease(t / 0.22)) : lerp(0.5, -1.0, ease(clamp((t - 0.22) / 0.2, 0, 1)));
        this.between(P, h, carry, (Q) => armFK(Q.arm[h], sd, sw, 0.15, 0.25, 0.1), k);
        P.sx += 0.06 * k;
        break;
      }
      default: {
        this.blendTo(P, h, carry, carryW);
        break;
      }
    }
    // ---- in both hands before the belly
    if (!q && !s.fp && !s.posed && !this.gearArm(oh)) { const w = this.cw.num((v) => (v === 3 ? 1 : 0)) * (1 - A.locoW); if (w > 0.01) { this.itemPt(P, h, grip(H, sd, _o), _d); this.armB.copy(P.arm[oh]); placeHand(P, oh, fist(osd, _o), _d.x, _d.y - 0.012, _d.z + 0.002, [0.8, -0.65, -0.25], [-1, 0, 0.1], 0, 0, 0); P.arm[oh].g = 0.6; this.armO.copy(P.arm[oh]); P.arm[oh].copy(this.armB).blend(this.armO, w); } }
    // ---- the other hand helps
    if (q && q.two) this.poseHelper(P, s, q, h, sd, oh, osd, top);
  }

  // the free hand: pulls the can's tab, twists the cap, unwraps, squeezes the empty
  poseHelper(P, s, q, h, sd, oh, osd, top) {
    const t = q.t, H = this.held;
    const k = sstep(0.1, 0.3, t) * (1 - sstep(q.dur - 0.3, q.dur - 0.05, t));
    if (k <= 0) return;
    grip(H, sd, _o); const topL = _a.copy(_o); topL.z += top;
    this.itemPt(P, h, topL, _b);        // the item's top
    this.itemPt(P, h, _o, _d);          // its middle
    this.armB.copy(P.arm[oh]);
    switch (q.name) {
      case 'open': {
        // a fingertip on the tab, pulled up and back
        const pull = sstep(0.42, 0.58, t);
        placeHand(P, oh, tip(osd, _o), _b.x, _b.y + 0.008 + pull * 0.012, _b.z - pull * 0.006, [0.6, -0.6, 0], [0, -1, 0.2], 0, -0.2 * pull, 0);
        break;
      }
      case 'cap': case 'recap': {
        // fingers round the cap, twisting
        const tw = Math.sin(t * 16) * 0.5 * sstep(0.3, 0.4, t) * (1 - sstep(0.85, 0.95, t));
        placeHand(P, oh, pinch(osd, _o), _b.x, _b.y + 0.012, _b.z, [0.7, -0.4, 0.2], [0, -1, 0], tw, 0, 0);
        break;
      }
      case 'unwrap': {
        // pull the strip round, the film off one side then the other, then to the pocket
        const pull = Math.sin(Math.PI * sstep(0.3, 0.9, t));
        if (t < 1.25) placeHand(P, oh, pinch(osd, _o), _d.x + osd * (0.04 + 0.07 * pull), _d.y + 0.02, _d.z + 0.01, [0.7, -0.5, 0], [osd, 0, 0], 0, 0, 0);
        else { const u = sstep(1.25, 1.6, t); this.armO.copy(P.arm[oh]); this.A.gear.pocketArm(P, oh); this.arm1.copy(P.arm[oh]); placeHand(P, oh, pinch(osd, _o), _d.x + osd * 0.04, _d.y + 0.02, _d.z + 0.01, [0.7, -0.5, 0], [osd, 0, 0], 0, 0, 0); P.arm[oh].blend(this.arm1, ease(u)); }
        break;
      }
      case 'crush': {
        // the palm on top of the can, squeezing
        const sq = sstep(0.2, 0.4, t);
        placeHand(P, oh, palmPt(osd, _o), _b.x, _b.y + 0.01 - sq * 0.03, _b.z, [0.7, -0.5, 0], [0, -1, 0], 0, 0, 0);
        P.sx += 0.03 * sq;
        break;
      }
      default: return;
    }
    this.armO.copy(P.arm[oh]); P.arm[oh].copy(this.armB).blend(this.armO, ease(k));
  }

  // the vending machine: coins in, a button, the drink drops, crouch to the tray and take it
  poseVend(P, s, q) {
    const t = q.t, h = q.h, sd = h ? 1 : -1, T = q.T;
    const coin = (Q) => placeHand(Q, h, tip(sd, _o), T.coin[0], T.coin[1], T.coin[2] - 0.01 + Math.max(0, Math.sin((t - 0.4) * 14)) * 0.012 * (t > 0.4 && t < 0.8 ? 1 : 0), [0.6, -0.6, -0.2], [0, 0, 1], 0, 0, 0);
    const btn = (Q) => placeHand(Q, h, tip(sd, _o), T.button[0], T.button[1], T.button[2] - 0.012 + sstep(1.02, 1.12, t) * (1 - sstep(1.15, 1.25, t)) * 0.014, [0.6, -0.6, -0.2], [0, 0, 1], 0, 0, 0);
    const tray = (Q) => placeHand(Q, h, fist(sd, _o), T.tray[0], T.tray[1], T.tray[2], [0.8, -0.3, 0.3], [-1, 0, 0], 0, 0, 0);
    const carry = (Q) => this.carryArm(Q, s, h);
    if (t < 0.38) this.blendTo(P, h, coin, t / 0.38);
    else if (t < 0.9) coin(P);
    else if (t < 1.3) this.between(P, h, coin, btn, (t - 0.9) / 0.15);
    else if (t < 1.75) this.blendTo(P, h, btn, 1 - (t - 1.3) / 0.35);
    else if (t < 2.62) this.blendTo(P, h, tray, sstep(1.85, 2.2, t));
    else this.between(P, h, tray, carry, (t - 2.62) / 0.6);
    // look at the panel, then down at the tray; crouch for it
    const look = sstep(0.1, 0.4, t) * (1 - sstep(1.4, 1.7, t));
    P.ex += 0.05 * look;
    const cr = sstep(1.75, 2.15, t) * (1 - sstep(2.55, 3.05, t));
    P.hy -= 0.4 * cr; P.hz -= 0.1 * cr; P.hrx += 0.25 * cr; P.sx += 0.42 * cr; P.cx += 0.12 * cr; P.nx += 0.15 * cr; P.ex += 0.2 * cr;
    P.k0 = Math.max(P.k0, 0.5 * cr); P.k1 = Math.max(P.k1, 0.5 * cr);
  }

  // hands to the cups while the headphones go on or come off
  poseHeadphones(P, s) {
    const q = this.seq;
    if (!q || (q.name !== 'hpOn' && q.name !== 'hpOff')) return;
    const t = q.t, w = this.hp.w;
    // where the cups are now, in root space
    this.anchorRoot(P, w, _m);
    for (const i of [0, 1]) {
      if (!q.hands[i]) continue;
      const sd = i ? 1 : -1;
      const k = sstep(0.05, 0.32, t) * (1 - sstep(0.8, 1.05, t));
      if (k <= 0) continue;
      _b.set(sd * 0.112, -0.012, 0).applyMatrix4(_m);
      this.blendTo(P, i, (Q) => placeHand(Q, i, palmPt(sd, _o), _b.x, _b.y, _b.z, [1, -0.3, -0.2], [-1, 0, 0], 0, 0, 0), k);
    }
    // the head ducks a little into them
    const d = Math.sin(Math.PI * sstep(0.3, 0.8, t));
    P.nx += 0.08 * d; P.ex += 0.05 * d;
  }
  // the headphones' placement (root space) for weight w between neck and head
  anchorRoot(P, w, out) {
    neckFrame(P, _p, _q); _m2.compose(_p, _q, _s.set(1, 1, 1)).multiply(HP_NECK);
    headFrame(P, _p, _q); _m3.compose(_p, _q, _s.set(1, 1, 1)).multiply(HP_HEAD);
    return blendM(_m2, _m3, w, out);
  }

  // ------------------------------------------------------------ props (after the skeleton is posed)
  place(s, dt) {
    const c = this.c, H = this.held, p = this.p;
    for (const m of [p.can, p.bottle, p.onigiri, p.bun]) if (!H || H.mesh !== m) { if (!this.fly || this.fly.mesh !== m) m.visible = false; }
    this.sub.place();
    this.meal.place(s); this.look.place(s); this.load.place(s, dt);
    if (H) {
      const hand = H.h ? c.armR.hand : c.armL.hand, sd = H.h ? 1 : -1, m = H.mesh;
      if (m.parent !== hand) hand.add(m);
      grip(H, sd, m.position);
      m.quaternion.identity();
      m.visible = H.vis;
    }
    // the wrapper, crumpled in the other hand
    const w = p.wrap;
    if (this.wrapVis && H) {
      const hand = H.h ? c.armL.hand : c.armR.hand;
      if (w.parent !== hand) hand.add(w);
      pinch(H.h ? -1 : 1, w.position); w.visible = true;
    } else w.visible = false;
    // an empty flying into a bin
    const F = this.fly;
    if (F) {
      F.t += dt;
      const u = Math.min(1, F.t / F.dur);
      F.mesh.position.lerpVectors(F.from, F.to, u); F.mesh.position.y += Math.sin(Math.PI * u) * 0.35;
      F.mesh.rotation.x += F.spin * dt;
      if (u >= 1) { F.mesh.visible = false; this.fly = null; this.say('bin'); }
    }
    // headphones: between the neck and the ears
    const ph = p.phones;
    c.neck.updateMatrixWorld(); c.head.updateMatrixWorld();
    _m2.multiplyMatrices(c.neck.matrixWorld, HP_NECK);
    _m3.multiplyMatrices(c.head.matrixWorld, HP_HEAD);
    blendM(_m2, _m3, this.hp.w, _m);
    _m2.copy(c.neck.matrixWorld).invert().multiply(_m);
    _m2.decompose(ph.position, ph.quaternion, ph.scale);
    // in first person they would sit on the lens
    // (round the neck only over what leaves the neck free: through a jacket or a scarf they would show)
    const wr = (c.fig && c.fig.wear) || {}; ph.visible = this.hp.w > 0.05 ? !(s.fp && this.hp.w > 0.3) && !s.scene : !s.scene && !wr.outer && !wr.neck;
  }
}

// a placement between a and b (position lerp, rotation slerp)
function blendM(a, b, w, out) {
  a.decompose(_p, _q, _s); b.decompose(_p2, _q2, _s);
  _p.lerp(_p2, w); _q.slerp(_q2, w);
  return out.compose(_p, _q, _s);   // keeps the scale (the character's, in world space)
}

export { DRINKS, FOODS };
