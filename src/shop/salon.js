// The hair salon and the barber: at the counter one is walked to a chair before a mirror and sits
// down; then the haircuts lie in a row at the bottom (ui/rail.js), each is tried on the player's own
// head at once, which can be turned and looked at from near, and plain ones take any colour. When it
// is settled somebody comes with scissors, the time it takes goes by, and one looks at the result.
import * as THREE from 'three';
import { Walk } from './walk.js';
import { findPath } from './path.js';
import { STYLES, TABS, bill, sameHair, styleOf } from './styles.js';
import { money } from './wardrobe.js';
import { Busts, cutMesh } from '../ui/busts.js';
import { ColourRow } from '../ui/colourrow.js';

const { sin, cos, min, max, hypot, exp, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const _v = new THREE.Vector3(), _t = new THREE.Vector3();
const long = (n) => { const h = Math.floor(n / 60), m = Math.round((n % 60) / 5) * 5; return h ? `${h} h${m ? ' ' + m : ''}` : `${m} min`; };

export class Salon {
  constructor(co) { this.co = co; this.g = co.g; this.on = null; this.cam = { yaw: 0.5, pitch: 0.04, d: 1.25, D: 1.25 }; }
  get W() { return this.g.wardrobe; }
  get fig() { return this.g.player.char.fig; }
  chairs(B) { return B.seats.filter((s) => !s.npc && s.label === 'Sit in the chair'); }
  // at the counter: null, or why not
  start(v) {
    const g = this.g, B = g.interiors.built.get(v.id), h = g.tod.hours, p = g.player.pos; if (this.co.active) return null; if (h < 10 || h >= 20) return 'Closed. They cut hair from 10 to 20.';
    const why = this.co.ready(); if (why) return why; const O = this.co.order; let best = null, bd = 1e9;
    for (const s of this.chairs(B)) { const e = O.step(B, s); if (!e || !B.nav) continue; const d = hypot(e.x - p.x, e.z - p.z) + (O.rooms.stood(e.x, e.z, 0.4) ? 2 : 0) + (B.seats.some((q) => q.npc && hypot(q.cx - s.cx, q.cz - s.cz) < 1.3) ? 1.5 : 0); if (d < bd && findPath(B.nav, p.x, p.z, e.x, e.z)) { bd = d; best = s; } }
    if (!best) return 'Every chair is taken.'; const walk = new Walk(g, B, best.step, 0.12); if (!walk.path) walk.path = [best.step];
    const S = (this.on = { v, B, seat: best, walk, ph: 'walk', t: 0, all: 0, was: this.copy(this.W.hair), k: v.br && v.br.tier === 1 ? 0.8 : v.theme && v.theme.id === 'barber' ? 0.85 : 1.1 }); best.npc = 'player'; this.co.begin();
    // the lamp over the mirror
    { const a = best.yaw, x = best.cx + sin(a) * 0.72 + cos(a) * 0.35, z = best.cz + cos(a) * 0.72 - sin(a) * 0.35; S.lamp = { x, y: best.y + 1.72, z, r: 1, g: 0.86, b: 0.72, i: 0.5, range: 2.8, thr: 0, indoor: true, always: true, off: false, grp: 'mirror', pri: 1 }; B.lights.push(S.lamp); }
    // whoever is at the desk comes along
    const c = O.rooms.clerk(v), f = [sin(best.yaw), cos(best.yaw)]; S.at = { x: best.cx - f[0] * 0.66, z: best.cz - f[1] * 0.66, yaw: best.yaw }; if (c && !c.gone) { S.who = c; S.wst = c.st; S.near = false; if (!O.rooms.go(c, S.at.x, S.at.z, (q) => { q.yawT = S.at.yaw; S.near = true; })) c.st = S.wst; }
    const y = best.y + best.h + 0.72; this.co.cam.frame([{ x: best.cx, y, z: best.cz, yaw: best.yaw }, { x: S.at.x, y: best.y + 1.45, z: S.at.z, yaw: best.yaw }], { cut: true, skip: c ? [c] : [], y: best.y, look: () => { const q = g.player.pos; return _t.set(q.x, q.y + (S.ph === 'walk' ? 1.15 : 0.95), q.z); } });
    return null;
  }
  // (the backpack and the board wait at the desk)
  bag(off) { const c = this.g.player.char; for (const m of c.fig.near) if (m.userData.pack) m.visible = !off; for (const m of c.fig.meshes) if (m.userData.kind === 'bag') m.visible = !off; if (off) { if (c.board) c.board.visible = false; if (!this.g.player.anim.gear.umbBusy) c.umb.visible = false; } }
  // how far a cut stands up over the usual height, metres (a mohawk has to fit into the picture)
  tall(cut) { const S = this.on, m = cutMesh(this.fig, cut, false), P = m.pos; let y = 0; for (let i = 1; i < m.n * 3; i += 3) if (P[i] > y) y = P[i]; S.up = clamp(y - 1.77, 0, 0.3); }
  copy(h) { return { cut: h.cut, dye: h.dye, cols: [...h.cols] }; }
  to(ph) { this.on.ph = ph; this.on.t = 0; }
  snd(type) { const s = this.on.seat; this.g.interiors.sounds.push({ type, x: s.cx, y: s.y + 1.2, z: s.cz }); }

  // ---- every frame, before the player moves
  update(dt, skip) {
    const S = this.on, g = this.g, P = g.player; S.t += dt; S.all += dt; const t = S.t, hit = (x) => t - dt < x && t >= x;
    if (g.interiors.inside !== S.v && S.all > 1) { this.stop(); return; } this.co.hint(S.ph === 'walk' && S.all > 0.5 || S.ph === 'work' || S.ph === 'look');
    // (looks into the mirror)
    if (S.ph !== 'walk') { P.yaw = S.seat.yaw + PI; P.pitch = 0; }
    switch (S.ph) {
      case 'walk': if (skip && S.all > 0.5) { P.pos.x = S.seat.step.x; P.pos.z = S.seat.step.z; } if ((skip && S.all > 0.5) || S.walk.step(dt, P.script) || S.all > 25) { P.script.len = 0; g.interiors.sitDown(P, S.seat); this.to('sit'); if (skip) S.t = 1; } break;
      case 'sit': if (t > 1.7) this.menu(); break;
      case 'menu': if (S.busts) S.busts.update((cv) => this.away(cv)); if (S.try && (S.wait -= dt) <= 0) { const h = S.try; S.try = null; if (!sameHair(h, S.shown)) { S.shown = this.copy(h); this.fig.setHair(h); this.tall(h.cut); } } break;
      // somebody with scissors behind the chair
      case 'work': {
        if (hit(0.02)) g.story.ui.black(true, 0.35); if (t < 0.45) break;
        if (!S.cut) { S.cut = 1; this.fig.setHair(S.was); const c = S.who; if (c && !c.gone) { c.x = S.at.x; c.z = S.at.z; c.yaw = c.yawT = S.at.yaw; c.st = 'duty'; c.path = null; c.next = null; S.near = true; c.kt.till = 0; c.kt.trim = 1; } this.view(S.who ? 0.72 : 0.5, 0.1, S.who ? 1.7 : 1.35, 0); P.shot = this; }
        if (hit(0.75)) g.story.ui.black(false, 0.4); this.cam.yaw -= dt * 0.07; if (t > 0.8 && t < 4.6) { S.snip = (S.snip || 0) - dt; if (S.snip <= 0) { S.snip = 0.22 + Math.random() * 0.4; this.snd(S.buzz && t < 2.8 ? 'clipper' : 'scissors'); } }
        if (skip && t > 1.2 && t < 4.4) S.t = 4.6; if (S.t >= 4.6 && !S.dark) { S.dark = 1; S.t = 4.6; g.story.ui.black(true, 0.5); } if (S.dark === 1 && S.t > 5.3) { S.dark = 2; if (S.who && !S.who.gone) { const c = S.who; c.kt.trim = 0; c.x = c.spot.x; c.z = c.spot.z; c.st = S.wst; c.kt.till = 1; c.yaw = c.yawT = c.spot.yaw ?? c.yaw; S.who = null; } this.fig.setHair(S.h); g.tod.skip(S.bill.min / 60); g.lightT = 0; g.envT = 99; this.view(2.5, 0.05, 1.2, 0); }
        if (S.dark === 2 && S.t > 6.1) { g.story.ui.black(false, 0.7); this.to('look'); } break;
      }
      // round to the face
      case 'look': { const k = ss(0.1, 3.4, t); this.cam.yaw = 2.5 - 2.15 * k; if (t > 4.6 || (skip && t > 0.6)) this.done(); break; }
      case 'up': if (t > 0.05) this.finish(); break;
    }
  }
  // ---- the row of cuts
  menu() {
    const S = this.on, P = this.g.player, F = this.fig, R = this.g.rail, h = S.was; this.to('menu'); F.hairs = new Map(); F.o.hood = false; { const o = this.W.outfit(); delete o.hat; P.wear(o); }
    S.base = h.cols[0]; S.own = {}; S.shown = this.copy(h); const s0 = styleOf(h); if (h.dye !== 'plain' && s0) S.own[s0.id] = [...h.cols]; S.busts = new Busts(R.thumbs, F); this.view(0.36, 0.03, 1.3, 1); S.zoom = 1; P.shot = this; this.co.cam.on = false;
    R.openHost({
      cls: 'hair', title: S.v.name || 'Hair salon', sub: 'What are we doing today?', tabs: TABS.map(([a, b]) => [a, b]), tab: s0 ? s0.tab : 'short', keys: '<kbd>A</kbd><kbd>D</kbd> or scroll <kbd>W</kbd><kbd>S</kbd> colour <kbd>Tab</kbd> more cuts <kbd>E</kbd> have it done <kbd>Q</kbd> leave, drag to look round',
      items: (tab) => STYLES.filter((s) => s.tab === tab), at: (L) => max(0, L.findIndex((s) => s === s0)),
      card: (s) => { const cv = S.busts.get(this.hairOf(s)); cv.style_ = s; return { cv, name: s.name, price: bill(s, this.hairOf(s), S.was, S.k).eu || '', tag: s0 === s ? 'Yours' : '' }; },
      pick: (s) => { S.s = s; this.show(0.13); }, info: (s) => this.words(s), does: (s) => this.does(s),
      row: (el) => { S.row = new ColourRow(el, (i, c) => this.paint(i, c)); S.row.set(this.hairOf(S.s || s0 || STYLES[0]).cols); },
      key: (k, e) => { if (k === 'KeyW' || k === 'ArrowUp') S.row.step(1); else if (k === 'KeyS' || k === 'ArrowDown') S.row.step(-1); else if (/^Digit[123]$/.test(k) && +k[5] <= S.row.n) S.row.turn(+k[5] - 1); else return false; void e; return true; },
      down: (e) => { S.drag = [e.clientX, e.clientY]; }, move: (e) => { const d = S.drag; if (!d) return; this.cam.yaw -= (e.clientX - d[0]) * 0.008; this.cam.pitch = clamp(this.cam.pitch + (e.clientY - d[1]) * 0.005, -0.35, 1.05); S.drag = [e.clientX, e.clientY]; }, up: () => { S.drag = null; }, zoom: (d) => { S.zoom = clamp(S.zoom * (d > 0 ? 1.08 : 0.925), 0.62, 1.7); },
      left: () => { if (this.on === S && S.ph === 'menu') this.cancel(); },
    });
  }
  // the hair a card stands for, in the colours chosen for it
  hairOf(s) { const S = this.on; return s.dye === 'plain' ? { cut: s.cut, dye: 'plain', cols: [S.base] } : { cut: s.cut, dye: s.dye, cols: [...(S.own[s.id] || s.cols)] }; }
  show(w) { const S = this.on; S.try = this.hairOf(S.s); S.wait = w; if (S.row) S.row.set(S.try.cols); }
  paint(i, c) {
    const S = this.on, s = S.s, R = this.g.rail; if (s.dye === 'plain') S.base = c; else { const q = S.own[s.id] || [...s.cols]; q[i] = c; S.own[s.id] = q; } this.show(0.02); R.info(); R.cards.forEach((el, n) => { const e = R.L[n]; if (e === s || s.dye === 'plain') { S.busts.again(el.querySelector('canvas'), this.hairOf(e)); el.querySelector('.cf b').textContent = bill(e, this.hairOf(e), S.was, S.k).eu || ''; } });
  }
  away(cv) { const R = this.g.rail, i = R.cards.findIndex((c) => c.firstChild === cv); return i < 0 ? 99 : Math.abs(i - R.pos); }
  words(s) { const S = this.on, h = this.hairOf(s), b = bill(s, h, S.was, S.k), same = sameHair(h, S.was); return { name: s.name, lb: '', ab: same ? 'As it is now' : s.about, eu: same ? 0 : b.eu, sub: same ? '' : (b.rows.length > 1 ? b.rows.map((r) => `${r[0]} ${r[1]}`).join(', ') + ' · ' : '') + long(b.min) }; }
  does(s) { const S = this.on, h = this.hairOf(s), b = bill(s, h, S.was, S.k), same = sameHair(h, S.was), M = this.W.money; return [[h.cut === S.was.cut ? 'Colour it' : 'Have it cut', () => this.go(h, b), same ? 'That is how it is now' : M < b.eu ? `${money(b.eu - M)} short` : null]]; }
  go(h, b) { const S = this.on; S.h = this.copy(h); S.bill = b; S.buzz = /buzz|crew|twoblock|fade|hawk|mohawk|cornrows|cornshort|deathhawk|liberty|hightop|topknot|dreadtop|french/.test(h.cut) && h.cut !== S.was.cut; this.to('work'); this.endMenu(); this.g.hud.show(null); }
  endMenu() { const S = this.on; if (S.busts) { S.busts.dispose(); S.busts = null; } }
  cancel() { const S = this.on; S.try = null; this.endMenu(); this.fig.setHair(S.was); this.to('up'); }
  // paid, and up again
  done() { const S = this.on, W = this.W; W.hair = this.copy(S.h); W.spend(S.bill.eu); this.snd('till'); S.said = `${(styleOf(S.h) || {}).name || 'Your hair'}: ${money(S.bill.eu)}.`; this.to('up'); }
  finish() {
    const S = this.on, g = this.g, P = g.player, F = this.fig; this.free(); this.on = null; P.shot = null; this.co.cam.on = false; this.co.cam.out = null; g.camera.clearViewOffset(); this.off = 0; g.camera.near = 0.1; g.camera.fov = g.settings.fov; g.camera.updateProjectionMatrix(); P.yaw = S.seat.yaw + PI + 0.35; P.pitch = -0.12; this.co.over(); g.interiors.standUp(P); if (S.said) g.hud.note(S.said); void F;
  }
  free() {
    const S = this.on, F = this.fig, c = S.who, i = S.B.lights.indexOf(S.lamp); if (i >= 0) S.B.lights.splice(i, 1); S.seat.npc = null; this.bag(false); F.hairs = null; if (!F.o.hood) { F.o.hood = true; this.g.player.wear(this.W.outfit()); } if (c && !c.gone) { c.kt.trim = 0; const work = (q) => { q.st = S.wst; q.kt.till = 1; q.yawT = q.spot.yaw ?? q.yaw; }; if (!this.co.order.rooms.go(c, c.spot.x, c.spot.z, work)) { c.x = c.spot.x; c.z = c.spot.z; work(c); } }
  }
  // out at once (the room is gone)
  stop() { const S = this.on; this.endMenu(); this.fig.setHair(S.dark === 2 ? S.h : S.was); if (S.dark === 2) { this.W.hair = this.copy(S.h); this.W.spend(S.bill.eu); } if (this.g.hud.open === 'shop') this.g.hud.show(null); this.g.story.ui.black(false, 0.3); this.finish(); }

  // ---- the camera round the head. Whatever is nearer than half a metre before the face is cut away, so
  // that one looks at it as if out of the mirror
  view(yaw, pitch, D, up) { Object.assign(this.cam, { yaw, pitch, D, d: D, up }); this.cam.at = null; }
  hold(dt, cam) {
    const S = this.on, c = this.cam; if (!S) return false; const a = S.seat.yaw + c.yaw, f = 34; this.fig.B.head.getWorldPosition(_v); _v.y += 0.055; if (S.ph === 'work' && !S.dark) _v.y += 0.02; if (!c.at) c.at = _v.clone(); else c.at.lerp(_v, 1 - exp(-dt * 5)); c.d += (c.D - c.d) * (1 - exp(-dt * 9)); const y = clamp(c.pitch, -0.35, 1.1), T = c.at, free = this.g.rail.isOpen ? this.g.rail.free : 0.45; if (S.ph === 'menu') { c.D = ((0.68 + (S.up || 0) * 1.7) / free) * S.zoom; if (S.t < 0.1) c.d = c.D; }
    cam.position.set(T.x + sin(a) * cos(y) * c.d, T.y + sin(y) * c.d, T.z + cos(a) * cos(y) * c.d); cam.up.set(0, 1, 0); cam.lookAt(T.x, T.y + (S.ph === 'menu' ? 0.02 + (S.up || 0) * 0.5 : -0.05), T.z); this.near = max(0.1, c.d - (S.ph === 'work' ? 0.62 : 0.5)); if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
    const up = c.up ? 0.5 - free / 2 : 0, w = innerWidth, h = innerHeight; if (up || this.off) { this.off = up; if (up) cam.setViewOffset(w, h, 0, Math.round(up * h), w, h); else cam.clearViewOffset(); } return true;
  }
  back() { this.g.player.shot = null; }
}
void min; void ss;
