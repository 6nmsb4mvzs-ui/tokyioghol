// Taking the drugs carried in the bag (subs/defs.js): the stash itself (what is in the bag,
// which one is picked), and the motions for each way of taking one, played as an Items
// sequence ('sub') so they share the hands, the mouth and the rules of the other items.
//
// A motion is a script: keyframes for the item hand (where it is: resting, in the backpack's
// side pocket, in front of the chest, raised to look at, at the mouth, under the nose),
// keyframes for the other hand helping (pressing a tablet out, tearing a tab, opening the
// pouch or the zip bag, twisting the vial's cap, pulling the gum), head motions, and events
// (the prop appears or goes back, sounds, the moment it is taken). The smoked ones (kretek,
// joints) go through the cigarette system instead (gear.js), a dose with each drag.
import * as THREE from 'three';
import { clamp, sstep, armIK, armIKRoot, placeHand, chestPoint, headFrame, Arm } from './ik.js';
import { LIPS } from './gear.js';
import { SUB, STASHABLE, START_STASH } from '../subs/defs.js';
import { buildSubProps } from './subprops.js';

const ease = (t) => t * t * (3 - 2 * t);
const IDENT = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _o = new THREE.Vector3();
const pinch = (sd, o) => o.set(-sd * 0.036, -0.09, 0.026);
const tip = (sd, o) => o.set(-sd * 0.01, -0.125, 0.022);
const palmPt = (sd, o) => o.set(-sd * 0.012, -0.072, 0.004);
const pocket = (sd, o) => o.set(sd * 0.172, 0.02, -0.195);

// main: [time, pose, arg] for the item hand; help: the same for the other hand;
// head: [t0, t1, nx (nod), ex (head back -), ny (turn)] bumps; ev: [time, event];
// mouth: when the mouth is in use (for the other items and the cigarette)
const SCRIPTS = {
  // a tablet pressed out of the foil, to the mouth, swallowed with the head back
  pill: { prop: 'blister', dur: 3.1,
    main: [[0, 'rest'], [0.45, 'pocket'], [0.6, 'pocket'], [1.05, 'front'], [1.6, 'front'], [1.98, 'lips', 0.0], [2.18, 'lips', 0.0], [2.6, 'pocket'], [2.74, 'pocket'], [3.1, 'rest']],
    help: [[1.0, 'rest'], [1.2, 'press'], [1.5, 'press'], [1.7, 'rest']],
    head: [[0.95, 1.7, 0.16, 0.12, 0], [2.0, 2.65, -0.05, -0.26, 0]],
    ev: [[0.5, 'show'], [0.55, 'zip'], [1.34, 'foil'], [2.02, 'dose'], [2.3, 'swallow'], [2.64, 'hide'], [2.66, 'zip']],
    mouth: [1.85, 2.45] },
  // a tab torn off the sheet and laid on the tongue
  tab: { prop: 'tabs', dur: 3.2,
    main: [[0, 'rest'], [0.45, 'pocket'], [0.6, 'pocket'], [1.05, 'look'], [1.75, 'look'], [2.1, 'lips', -0.01], [2.4, 'lips', -0.01], [2.8, 'pocket'], [2.92, 'pocket'], [3.2, 'rest']],
    help: [[1.05, 'rest'], [1.2, 'tear'], [1.6, 'tear'], [1.8, 'rest']],
    head: [[0.95, 1.8, 0.14, 0.12, 0], [2.0, 2.5, 0.06, 0.04, 0]],
    ev: [[0.5, 'show'], [0.55, 'zip'], [1.38, 'tear'], [1.4, 'tab'], [2.15, 'dose'], [2.3, 'untab'], [2.84, 'hide'], [2.86, 'zip']],
    mouth: [2.0, 2.5] },
  // the pouch opened, tipped into the mouth, a long chew and a grimace
  caps: { prop: 'pouch', dur: 4.6,
    main: [[0, 'rest'], [0.45, 'pocket'], [0.6, 'pocket'], [1.05, 'front'], [1.55, 'front'], [1.95, 'mouth', 0.01, 0.75], [2.35, 'mouth', 0.01, 0.75], [2.75, 'front'], [3.15, 'pocket'], [3.27, 'pocket'], [3.6, 'rest']],
    help: [[1.0, 'rest'], [1.15, 'open'], [1.45, 'open'], [1.6, 'rest']],
    head: [[0.95, 1.6, 0.14, 0.12, 0], [1.9, 2.4, -0.04, -0.2, 0], [3.5, 4.4, 0.04, 0.0, 0.0]],
    ev: [[0.5, 'show'], [0.55, 'zip'], [1.15, 'rustle'], [1.6, 'cap'], [2.02, 'dose'], [2.05, 'bite'], [2.3, 'uncap'], [3.18, 'hide'], [3.2, 'zip']],
    chew: [2.3, 4.2], shake: [3.6, 4.4],
    mouth: [1.85, 4.2] },
  // a pill shaken from the zip bag into the mouth, swallowed with the head back
  bagpill: { prop: 'baggie', dur: 3.1,
    main: [[0, 'rest'], [0.45, 'pocket'], [0.6, 'pocket'], [1.05, 'front'], [1.6, 'front'], [1.95, 'lips', 0.0, -0.35], [2.2, 'lips', 0.0, -0.35], [2.6, 'pocket'], [2.74, 'pocket'], [3.1, 'rest']],
    help: [[1.0, 'rest'], [1.15, 'open'], [1.5, 'open'], [1.65, 'rest']],
    head: [[0.95, 1.7, 0.16, 0.12, 0], [2.0, 2.65, -0.05, -0.26, 0]],
    ev: [[0.5, 'show'], [0.55, 'zip'], [1.2, 'rustle'], [2.02, 'dose'], [2.3, 'swallow'], [2.64, 'hide'], [2.66, 'zip']],
    mouth: [1.85, 2.45] },
  // a bump: the vial's cap off, its mouth to a nostril, a sharp sniff and the head back
  bump: { prop: 'bullet', dur: 3.7,
    main: [[0, 'rest'], [0.45, 'pocket'], [0.6, 'pocket'], [1.05, 'front'], [1.5, 'front'], [1.85, 'nose'], [2.3, 'nose'], [2.65, 'front'], [2.95, 'front'], [3.25, 'pocket'], [3.37, 'pocket'], [3.7, 'rest']],
    help: [[1.0, 'rest'], [1.12, 'twist'], [1.4, 'twist'], [1.55, 'rest'], [2.7, 'rest'], [2.8, 'twist'], [2.95, 'twist'], [3.05, 'rest']],
    head: [[0.95, 1.6, 0.14, 0.1, 0], [1.8, 2.12, 0.05, 0.0, 0], [2.12, 2.75, -0.06, -0.2, 0]],
    ev: [[0.5, 'show'], [0.55, 'zip'], [1.25, 'cap'], [2.05, 'sniff'], [2.06, 'dose'], [2.9, 'cap'], [3.3, 'hide'], [3.32, 'zip']],
    shake: [2.4, 2.9],
    mouth: [1.8, 2.4] },
  // a stick of gum pulled from the pack, into the mouth, then chewing
  gum: { prop: 'gum', dur: 2.6,
    main: [[0, 'rest'], [0.45, 'pocket'], [0.6, 'pocket'], [1.0, 'front'], [1.35, 'front'], [1.65, 'mouth', 0.03], [1.85, 'mouth', 0.03], [2.2, 'pocket'], [2.32, 'pocket'], [2.6, 'rest']],
    help: [[0.95, 'rest'], [1.1, 'pull'], [1.35, 'pull'], [1.5, 'rest']],
    head: [[0.9, 1.4, 0.12, 0.1, 0]],
    ev: [[0.5, 'show'], [0.55, 'zip'], [1.12, 'gumwrap'], [1.7, 'dose'], [2.24, 'hide'], [2.26, 'zip']],
    chew: [1.8, 60],
    mouth: [1.55, 1.9] },
};
export const SUB_SCRIPTS = SCRIPTS;

export class SubUse {
  constructor(items) {
    this.I = items; this.A = items.A; this.c = items.c;
    this.p = buildSubProps();
    for (const m of this.p.list) { m.visible = false; this.c.armR.hand.add(m); }
    // the stash: uses left per substance, and the one picked with J
    this.stash = START_STASH.map(([id, n]) => ({ id, left: n }));
    this.sel = 0;
    this.chewT = 0;           // gum: chewing for a while after
    this.base = new Arm(); this.baseO = new Arm(); this.tmp = new Arm();
  }

  // ---------------------------------------------------------------- the stash
  selected() {
    if (this.sel < 0 || this.sel >= this.stash.length) this.sel = 0;
    const e = this.stash[this.sel]; return e ? SUB[e.id] : null;
  }
  count(id) { const e = this.stash.find((x) => x.id === id); return e ? e.left : 0; }
  // J: the next thing in the stash
  cycle() {
    if (!this.stash.length) return 'Nothing special in your bag.';
    this.sel = (this.sel + 1) % this.stash.length;
    return null;
  }
  // bought (a venue's counter): a pack's worth of uses
  give(id) {
    const d = SUB[id];
    if (!d || !d.item) return false;
    let e = this.stash.find((x) => x.id === id);
    if (e && e.left >= d.item.uses * 3) return false;
    if (!e) { e = { id, left: 0 }; this.stash.push(e); this.stash.sort((a, b) => STASHABLE.indexOf(SUB[a.id]) - STASHABLE.indexOf(SUB[b.id])); }
    e.left += d.item.uses;
    return true;
  }
  // one use taken out of the bag
  consume(id) {
    const i = this.stash.findIndex((x) => x.id === id);
    if (i < 0) return;
    const e = this.stash[i];
    e.left--;
    if (e.left <= 0) { this.stash.splice(i, 1); if (this.sel >= this.stash.length) this.sel = 0; }
  }
  contents() {
    return this.stash.map((e) => { const d = SUB[e.id]; return e.left + ' ' + d.unit + (e.left > 1 ? 's' : '') + ' of ' + d.name; });
  }

  // ---------------------------------------------------------------- K: take the picked one
  tryUse(s) {
    const I = this.I, A = this.A, G = A.gear;
    const d = this.selected();
    if (!d) return 'Nothing special in your bag. Some counters sell things (clubs, bars, the odd shop).';
    if (d.use.mode === 'smoke') {
      if (G.smoking) return 'You are already smoking.';
      if (I.usesArm(0) || I.held) return 'Your hands are full.';
      if (s.where === 'indoor' || s.where === 'transit') return s.where === 'transit' ? 'No smoking on board.' : 'No smoking in here.';
      if (G.phoneOn) G.stopPhone();
      A.pendingSmoke = true; A.pendingSmokeKind = d.id; A.pendingPhone = false;
      return null;
    }
    if (s.speed > 3.2) return 'Not while running.';
    if (I.held) return 'Your hands are full. Put it away first (Tab, put away).';
    const h = I.freeHand();
    if (h < 0) return 'Your hands are full.';
    if (G.mouthBusy || I.mouthBusy) return null;
    const S = SCRIPTS[d.use.mode];
    const mesh = this.p.byKind[S.prop];
    // the held item for the hands' bookkeeping (Items.usesArm, place)
    I.held = { kind: 'sub', def: d, h, mesh, left: 1, full: 1, open: true, empty: false, vis: false };
    I.seq = { name: 'sub', t: 0, dur: S.dur, h, oh: 1 - h, two: !I.gearArm(1 - h), ev: 0, S, id: d.id, mouth: S.mouth };
    // the prop takes this drug's colours, and shows about how much is left
    if (mesh.userData.setLook) mesh.userData.setLook(d.item);
    if (mesh.userData.setLeft) mesh.userData.setLeft(S.prop === 'bullet' ? this.count(d.id) : Math.min(4, ((this.count(d.id) - 1) % 4) + 1));
    if (mesh.userData.setPull) mesh.userData.setPull(0);
    if (mesh.userData.tab) mesh.userData.tab.visible = false;
    if (mesh.userData.cap && S.prop === 'pouch') mesh.userData.cap.visible = false;
    if (mesh.userData.cap && S.prop === 'bullet') mesh.userData.cap.visible = true;
    return null;
  }

  // ---------------------------------------------------------------- the sequence
  update(q, s, dt, t0) {
    const I = this.I, H = I.held, S = q.S;
    // running off or something else taking over: it goes back in the bag untaken
    if (s.speed > 3.4 && !q.taken) { this.abort(); return; }
    for (const [t, e] of S.ev) {
      if (!(t0 < t && q.t >= t)) continue;
      switch (e) {
        case 'show': if (H) H.vis = true; break;
        case 'hide': if (H) H.vis = false; break;
        case 'tab': if (H) H.mesh.userData.tab.visible = true; break;
        case 'untab': if (H) H.mesh.userData.tab.visible = false; break;
        case 'cap': if (H && S.prop === 'pouch') H.mesh.userData.cap.visible = true; else if (H && S.prop === 'bullet') H.mesh.userData.cap.visible = !H.mesh.userData.cap.visible; I.say(S.prop === 'bullet' ? 'cap' : 'rustle'); break;
        case 'uncap': if (H) H.mesh.userData.cap.visible = false; break;
        case 'dose': q.taken = true; this.consume(q.id); this.A.subEvents.push({ type: 'dose', id: q.id, amount: SUB[q.id].use.dose || 1 }); break;
        default: I.say(e);
      }
    }
    // the gum stick slides out as the other hand pulls it
    if (H && S.prop === 'gum') H.mesh.userData.setPull(sstep(1.1, 1.4, q.t) * (q.t < 1.62 ? 1 : 1.2));
    if (S.chew && q.t > S.chew[0] && Math.floor(q.t * 2.2) !== Math.floor(t0 * 2.2) && q.t < Math.min(S.chew[1], q.dur)) I.say('chew');
    if (S.chew && t0 < S.chew[0] && q.t >= S.chew[0]) this.chewT = S.chew[1] - S.chew[0];
  }
  abort() {
    const I = this.I;
    if (I.held && I.held.kind === 'sub') { I.held.mesh.visible = false; I.held = null; }
    I.seq = null;
  }
  // the end of the sequence (Items.update)
  finish() { const I = this.I; if (I.held && I.held.kind === 'sub') { I.held.mesh.visible = false; I.held = null; } }

  // ---------------------------------------------------------------- poses
  // the item hand at a named pose (arg: the mouth's top offset / tilt)
  handPose(P, s, h, name, a0, a1) {
    const I = this.I, sd = h ? 1 : -1;
    switch (name) {
      case 'rest': P.arm[h].copy(this.base); break;
      case 'pocket': chestPoint(P, IDENT, pocket(sd, _a), _b); placeHand(P, h, palmPt(sd, _o), _b.x, _b.y, _b.z, [1, 0.1, -0.7], [-1, 0, 0], 0, -0.1, 0); break;
      // in first person the hands come up into the lower part of the view (as with the drinks)
      case 'front':
        if (s.fp) { I.fpPt(P, s, sd * 0.07, -0.115, 0.34, _b); armIKRoot(P, P.arm[h], sd, _b.x, _b.y, _b.z, 0.8, -0.6, -0.3, 0, 0, 0, [-1, 0.2, 0.1]); }
        else armIK(P.arm[h], sd, 0.07, -0.14, 0.27, 0.8, -0.7, -0.2, 0, 0, 0, [-1, 0.2, 0]);
        break;
      case 'look':
        if (s.fp) { I.fpPt(P, s, sd * 0.05, -0.06, 0.32, _b); armIKRoot(P, P.arm[h], sd, _b.x, _b.y, _b.z, 0.8, -0.6, -0.3, 0, 0.1, 0, [-1, 0.2, 0.1]); }
        else armIK(P.arm[h], sd, 0.06, -0.04, 0.3, 0.8, -0.7, -0.2, 0, 0.1, 0, [-1, 0.2, 0]);
        break;
      case 'mouth': I.mouthArm(P, s, h, (I.held ? I.held.mesh.userData.top : 0.03) + (a0 || 0), a1 || 0); break;
      case 'lips': {
        // a pill, a tab, the bag's corner: pinched, the fingertips pointing in between the lips,
        // the hand low in front of the chin (so it does not cover the eyes); a1 tips it up
        I.mouth(P, s, _a);
        const top = (I.held ? I.held.mesh.userData.top : 0.03) + (a0 || 0);
        pinch(sd, _o); _o.z += (I.held ? I.held.mesh.userData.gz : 0) + top;
        placeHand(P, h, _o, _a.x, _a.y - 0.004, _a.z + 0.012, [0.7, -0.7, 0.3], [-1, 0, 0], 0, a1 || 0, 0);
        break;
      }
      case 'nose': {
        // the vial upright, its open mouth at one nostril, the hand beside the face at lip height
        if (s.fp) I.fpPt(P, s, sd * 0.012, -0.095, 0.17, _a);
        else { headFrame(P, _b, _q); _a.set(LIPS.x + sd * 0.006, LIPS.y + 0.026, LIPS.z + 0.012).applyQuaternion(_q).add(_b); } // a nostril
        const top = I.held ? I.held.mesh.userData.top : 0.03;
        pinch(sd, _o); _o.z += (I.held ? I.held.mesh.userData.gz : 0) + top;
        placeHand(P, h, _o, _a.x, _a.y, _a.z, [0.9, -0.8, -0.2], [-1, 0, -1], 0, 0.6, 0);
        break;
      }
      default: break;
    }
  }
  // the helping hand at a named pose, by the item in the other hand
  helpPose(P, s, h, name, t) {
    const I = this.I, oh = 1 - h, osd = h ? -1 : 1, H = I.held;
    if (name === 'rest' || !H) { P.arm[oh].copy(this.baseO); return; }
    const top = H.mesh.userData.top, gz = H.mesh.userData.gz || 0;
    pinch(h ? 1 : -1, _o); _o.z += gz;
    const topL = _a.copy(_o); topL.z += top;
    I.itemPt(P, h, topL, _b);
    const mid = I.itemPt(P, h, _o, new THREE.Vector3());
    switch (name) {
      case 'press': { const pr = Math.sin(t * 9) * 0.004; placeHand(P, oh, tip(osd, _o), mid.x + osd * 0.012, mid.y + 0.01 + pr, mid.z, [0.6, -0.6, 0], [osd, 0, 0], 0, 0, 0); break; }
      case 'tear': { const pull = sstep(1.3, 1.55, t); placeHand(P, oh, pinch(osd, _o), _b.x + osd * (0.012 + pull * 0.05), _b.y + 0.004, _b.z + pull * 0.02, [0.7, -0.5, 0], [osd, 0, 0], 0, 0, 0); break; }
      case 'open': { const k = Math.sin(t * 14) * 0.004; placeHand(P, oh, pinch(osd, _o), _b.x + osd * 0.012, _b.y + 0.008 + k, _b.z, [0.7, -0.4, 0.2], [0, -1, 0], 0, 0, 0); break; }
      case 'twist': { const tw = Math.sin(t * 16) * 0.5; placeHand(P, oh, pinch(osd, _o), _b.x, _b.y + 0.01, _b.z, [0.7, -0.4, 0.2], [0, -1, 0], tw, 0, 0); break; }
      case 'pull': { const pl = sstep(1.1, 1.4, t) * 0.045; placeHand(P, oh, pinch(osd, _o), _b.x + osd * 0.004, _b.y + 0.004 + pl * 0.6, _b.z + pl * 0.6, [0.7, -0.5, 0], [osd, 0, 0], 0, 0, 0); break; }
      default: P.arm[oh].copy(this.baseO);
    }
  }
  // the pose at time t from a keyframe track (fn(name, ...args) poses the arm)
  track(P, arm, keys, t, fn) {
    let i = 0;
    while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
    const k0 = keys[i], k1 = keys[Math.min(i + 1, keys.length - 1)];
    if (k1 === k0 || t <= k0[0]) { fn(k0); return; }
    const u = ease(clamp((t - k0[0]) / Math.max(1e-3, k1[0] - k0[0]), 0, 1));
    if (k0[1] === k1[1] && k0[2] === k1[2]) { fn(k0); return; }
    fn(k0); this.tmp.copy(P.arm[arm]);
    fn(k1); this.tmp.blend(P.arm[arm], u); P.arm[arm].copy(this.tmp);
  }

  pose(P, s, q) {
    const S = q.S, t = q.t, h = q.h, oh = 1 - h;
    this.base.copy(P.arm[h]);
    this.baseO.copy(P.arm[oh]);
    this.track(P, h, S.main, t, (k) => this.handPose(P, s, h, k[1], k[2], k[3]));
    if (q.two && S.help) {
      // (the other hand's pose depends on where the item hand put the item)
      this.track(P, oh, S.help, t, (k) => this.helpPose(P, s, h, k[1], t));
    }
    for (const [a, b, nx, ex, ny] of S.head) {
      const k = Math.sin(Math.PI * sstep(a, b, t));
      if (k <= 0) continue;
      P.nx += nx * k; P.ex += ex * k; P.ny += ny * k;
    }
    // a grimace: a little shake of the head
    if (S.shake && t > S.shake[0] && t < S.shake[1]) P.ny += Math.sin((t - S.shake[0]) * 18) * 0.06 * Math.sin(Math.PI * sstep(S.shake[0], S.shake[1], t));
  }
  // the jaw, layered on whatever she is doing: chewing gum for a while after, and the small
  // fast clench and grind that comes with MDMA
  poseIdle(P) {
    if (this.chewT > 0) P.ex += Math.sin(this.A.t * 7.5) * 0.012 * Math.min(1, this.chewT / 2);
    const j = this.A.fx ? this.A.fx.jaw || 0 : 0;
    if (j > 0.02) P.ex += (Math.sin(this.A.t * 11) * 0.5 + Math.sin(this.A.t * 4.3) * 0.5) * 0.007 * j;
  }

  // ---------------------------------------------------------------- props
  place() {
    const H = this.I.held;
    for (const m of this.p.list) if (!H || H.mesh !== m) m.visible = false;
  }
  dispose() { this.p.dispose(); }
}
