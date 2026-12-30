// The tattoo studio: at the counter the player stands in the middle in short trunks, arms and legs
// spread, and can be turned round. Below lie the motifs (ui/rail.js); the one in the middle is on the
// skin at once, in black or white, and is pushed about on it with the mouse, made larger or smaller
// and turned. The price follows from it. Work that is done can be taken off with the laser.
import * as THREE from 'three';
import { Figure, makeBones } from '../player/figure.js';
import { PLAYER_FACE } from '../wear/face.js';
import { INK, HAND_INK } from '../wear/ink.js';
import { InkMap, isBand } from '../wear/inkmap.js';
import { paintFlash } from '../wear/flash.js';
import { INKS, INK_TABS, INK_MAX, SIZES, SIZE0, OLD_LASER, inkOf, inkPrice, laserPrice, placeOf } from './inks.js';
import { money } from './wardrobe.js';
import { LIGHT } from '../gfx/citylight.js';
import { fingers } from '../wear/fingers.js';

const { sin, cos, max, min, exp, PI, sqrt } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), D2 = PI / 180, wrapA = (a) => Math.atan2(sin(a), cos(a));
const hrs = (h) => (h === 1 ? '1 h' : `${h} h`), _v = new THREE.Vector3(), _d = new THREE.Vector3();
// how the spread figure stands (degrees: forward, round its own length, outward): the arms at an easy
// slant with soft elbows and open palms, the feet a little apart and turned out
const POSE = { cl: [0, 0, 10], up: [4, 28, 56], lo: [22, 40, 0], hand: [-4, 14, 0], th: [0, 14, 8], sh: [0, 0, 0], ft: [0, 0, -5] }, HAND = { i1: 16, i2: 22, f1: 18, f2: 26 };

export class Studio {
  constructor(co) { this.co = co; this.g = co.g; this.on = null; this.cam = { yaw: 0, y: 0.95, d: 4.6 }; }
  get W() { return this.g.wardrobe; }
  start(v) {
    const g = this.g, h = g.tod.hours; if (this.co.active) return null; if (h < 10 || h >= 20) return 'Closed. Come between 10 and 20.'; const why = this.co.ready(); if (why) return why;
    this.on = { v, ph: 'in', t: 0, w: 0, k: v.br && v.br.tier === 1 ? 0.85 : 1 }; this.co.begin(); g.story.ui.black(true, 0.35); return null;
  }
  // ---- the room of one's own: a plain wall, soft light, and the figure
  build() {
    const S = this.on, W = this.W, { bones, list } = makeBones(), root = new THREE.Group(), P = this.g.player.char.fig; root.add(bones.root); root.updateMatrixWorld(true); const sk = new THREE.Skeleton(list);
    S.bones = Object.fromEntries(list.map((b) => [b.name, b])); const old = W.oldInk, F = (S.fig = new Figure(root, sk, { sex: 0, q: 1, face: PLAYER_FACE, skin: { nails: '18181a', under: '2a2a2e', chest: 1, ink: old ? INK.kai : [], handInk: old ? HAND_INK.kai : [] }, hair: [W.hair.cut, W.hair.cols[0]], dye: W.hair.dye, cols: W.hair.cols, dyed: true, inked: true, like: P })); F.bare = !old; for (const k of ['skin', 'hand', 'head']) { const m = F.mats[k], q = P.mats[k]; m.map = m.emissiveMap = q.map; m.normalMap = q.normalMap; m.normalScale.copy(q.normalScale); } S.root = root; this.pose(null); F.strike(); S.dressed = F.set({}); S.ink = new InkMap(this.g.rnd.r, F);
    const s = (S.scene = new THREE.Scene()); s.background = new THREE.Color('#3b3a40'); s.add(root); const L = (c, i, x, y, z, sh) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); l.target.position.set(0, 0.9, 0); s.add(l, l.target); if (sh) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -1.3, right: 1.3, top: 1.4, bottom: -1.3, near: 0.5, far: 8 }); l.shadow.bias = -0.0008; l.shadow.normalBias = 0.012; } return l; };
    s.add(new THREE.HemisphereLight('#f2ecea', '#77706c', 1.25)); S.key = L('#fff0e0', 1.9, 1.5, 3, 3, true); L('#c8d8f4', 0.8, -2.6, 1.5, 1.8); S.rim = L('#ffe6d0', 0.9, 0.6, 2.2, -3);
    // the wall runs into the floor
    { const pts = []; for (let i = 0; i <= 10; i++) { const a = (i / 10) * PI / 2; pts.push([14 + sin(a) * 4, 4 - cos(a) * 4]); } const g = new THREE.LatheGeometry([...pts.map(([x, y]) => new THREE.Vector2(x, y)), new THREE.Vector2(18, 14)], 48), m = new THREE.MeshStandardMaterial({ color: '#8d857d', roughness: 0.95, side: THREE.BackSide }); const f = new THREE.Mesh(g, m); f.receiveShadow = true; s.add(f); const g2 = new THREE.CircleGeometry(14, 48), f2 = new THREE.Mesh(g2, new THREE.MeshStandardMaterial({ color: '#8d857d', roughness: 0.95 })); f2.rotation.x = -PI / 2; f2.receiveShadow = true; s.add(f2); }
    S.cam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 20); this.pose(0); S.yaw = S.yawT = 0; S.zoom = S.zoomT = 1; Object.assign(this.cam, { y: 1.02, yT: 1.02, x: 0, xT: 0 });
  }
  // t: null: the still pose the skin is shaped for (both sides the same); in it he breathes, the weight
  // goes slowly from one foot to the other and no two joints ever move together
  pose(t) {
    const S = this.on, B = S.bones, on = t !== null, w = (f, p) => (on ? sin(t * f + p) : 0), br = w(1.45, 0), sway = w(0.42, 1) + 0.4 * w(0.71, 2.2);
    for (const [s, k] of [['L', -1], ['R', 1]]) {
      const p = k * 1.3; for (const n in POSE) { const [x, y, z] = POSE[n]; let a = x, b = y, c = z; if (on) { if (n === 'cl') c += br * 0.5; else if (n === 'up') { a += w(0.53, p) * 0.9; c += br * 0.5 + w(0.37, p * 2) * 1.1; } else if (n === 'lo') a += w(0.61, p + 1) * 1.6; else if (n === 'hand') a += w(0.47, p + 2) * 1.8; else if (n === 'th') c += k * sway * 0.45; else if (n === 'ft') c -= k * sway * 0.45; } B[n + s].rotation.set(-a * D2, k * b * D2, k * c * D2, 'ZXY'); }
      for (const n in HAND) B[n + s].rotation.z = -k * (HAND[n] + w(0.66, p + HAND[n]) * 1.5) * D2; B['t1' + s].rotation.z = -k * 6 * D2;
    }
    B.spine.rotation.z = -sway * 0.35 * D2; B.chest.rotation.set(-br * 0.35 * D2, 0, -sway * 0.25 * D2); B.neck.rotation.z = sway * 0.4 * D2; B.head.rotation.set((br * 0.3 + w(0.31, 4) * 0.8) * D2, w(0.27, 1) * 1.6 * D2, sway * 0.3 * D2); fingers(B, on ? t : 0, 3, null);
    const th = POSE.th[2] * D2; B.hips.position.set(on ? sway * 0.006 : 0, 0.95 - 0.86 * (1 - cos(th)), 0); if (on) S.fig.turnEyes(clamp(-S.yaw * 0.6, -0.5, 0.5), 0); S.root.rotation.y = on ? S.yaw || 0 : 0; S.root.updateMatrixWorld(true); if (S.ink) S.ink.fresh = false;
  }

  // ---- every frame
  update(dt, skip) {
    const S = this.on, g = this.g; S.t += dt; const t = S.t; if (g.interiors.inside !== S.v && t > 1 && S.ph === 'in') { this.stop(); return; }
    this.co.hint(S.ph === 'work' && !!S.dark);
    if (S.ph === 'in') { if (t > 0.45 && !S.fig) { this.build(); Promise.all([S.dressed, S.fig.ready]).then(() => { S.ok = true; }); } if ((S.ok && t > 0.8) || (S.fig && t > 6)) { S.ph = 'menu'; S.t = 0; this.bake(); this.menu(); g.story.ui.black(false, 0.5); } return; }
    if (S.ph === 'work') {
      if (!S.dark && t > 0.02) { S.dark = 1; g.story.ui.black(true, 0.5); } S.bz = (S.bz || 0) - dt; if (S.bz <= 0 && t < 3.2) { S.bz = 0.75 + Math.random() * 0.5; const p = g.player.pos; g.interiors.sounds.push({ type: S.laser ? 'tick' : 'needle', x: p.x, y: p.y + 1, z: p.z }); } if (skip && t > 0.8) S.t = max(S.t, 3.4);
      if (S.t > 3.4 && S.dark === 1) { S.dark = 2; g.tod.skip(S.h); g.lightT = 0; g.envT = 99; S.fn(); this.bake(); S.yawT = S.yaw; } if (S.t > 3.9) { S.ph = 'menu'; S.t = 0; S.dark = 0; g.story.ui.black(false, 0.7); if (S.tab) this.menu(S.tab); } return;
    }
    if (S.ph === 'out') { if (t > 0.45) this.finish(); return; }
    if (S.want) { S.want = false; this.bake(); }
  }
  // the motif that is being placed comes last
  bake() { const S = this.on, L = [...this.W.ink]; if (S.cur && S.ph === 'menu') { if (S.cur.gone !== undefined) L.splice(S.cur.gone, 1); else if (S.cur.m) L.push(S.cur); } S.ink.bake(L); }

  // ---- the row
  menu(tab = null) {
    const S = this.on, R = this.g.rail; R.openHost({
      cls: 'ink', title: S.v.name || 'Tattoo studio', sub: 'Where do you want it?', tabs: [...INK_TABS, ['mine', 'Yours']], tab: tab || S.tab || 'sigil', keys: '<kbd>A</kbd><kbd>D</kbd> or scroll <kbd>W</kbd><kbd>S</kbd> size <kbd>R</kbd><kbd>F</kbd> turn it <kbd>C</kbd> black or white <kbd>E</kbd> do it <kbd>Q</kbd> leave',
      items: (t) => { S.tab = t; return t === 'mine' ? this.mine() : INKS.filter((i) => i.tab === t); }, at: (L) => max(0, L.findIndex((i) => S.cur && i.id === S.cur.m)),
      card: (i) => { const e = i.mine ? i.t && inkOf(i.t.m) : i, cv = this.card(i, e, i.mine && i.t ? i.t.w : S.w); return { cv, name: i.mine ? (i.t ? placeOf(i.t) : 'All of them') : i.name, price: i.mine ? i.eu : this.priceOf(i) }; },
      pick: (i) => this.pick(i), info: (i) => this.words(i), does: (i) => this.does(i), row: (el) => this.tools(el), key: (k, e) => this.key(k, e),
      down: (e) => { const h = this.ray(e); S.drag = { x: e.clientX, y: e.clientY, ink: !!(h && S.cur && S.cur.m && S.cur.gone === undefined) }; if (S.drag.ink) this.put(h); document.body.style.cursor = 'grabbing'; },
      move: (e, held) => { const d = S.drag; if (!held || !d) { if (S.ph === 'menu' && R.beside(e)) R.el.style.cursor = this.ray(e) && S.cur && S.cur.m ? 'move' : 'grab'; else R.el.style.cursor = ''; return; } if (d.ink) { const h = this.ray(e); if (h) this.put(h); } else { S.yawT += (e.clientX - d.x) * 0.009; this.cam.yT = clamp(this.cam.yT + ((e.clientY - d.y) / innerHeight) * this.high(), 0.1, 1.9); d.x = e.clientX; d.y = e.clientY; } },
      up: () => { S.drag = null; document.body.style.cursor = ''; }, zoom: (d) => { S.zoomT = clamp(S.zoomT * (d > 0 ? 0.88 : 1.136), 1, 6.5); if (d < 0 && S.cur && S.cur.m) this.towards(); },
      left: () => { document.body.style.cursor = ''; if (this.on === S && S.ph === 'menu') { S.ph = 'out'; S.t = 0; this.g.story.ui.black(true, 0.35); } },
    });
  }
  mine() { const L = this.W.ink.map((t, i) => ({ id: 'm' + i, mine: true, t, i, eu: laserPrice(t) })).reverse(); if (this.W.oldInk) L.push({ id: 'old', mine: true, t: null, eu: OLD_LASER }); return L; }
  // paper with the drawing on it (white ink: on dark skin-coloured paper)
  card(i, e, w) {
    const cv = document.createElement('canvas'); cv.width = 220; cv.height = 264; const x = cv.getContext('2d'); x.fillStyle = w ? '#8a6552' : '#eee4d2'; x.fillRect(0, 0, 220, 264); const pic = (id, X, Y, S) => { const p = paintFlash(id, S), q = p.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = w ? '#f4ece2' : '#1d1a1f'; q.fillRect(0, 0, S, S); x.drawImage(p, X, Y); };
    if (e) { if (isBand(e.id)) { for (let k = -1; k < 3; k++) pic(e.id, k * 110, 70, 110); } else pic(e.id, 10, 16, 200); } else { x.globalAlpha = 0.75; ['nowhere', 'spider', 'star', 'rosework'].forEach((id, k) => pic(id, 14 + (k % 2) * 100, 20 + (k >> 1) * 100, 92)); x.globalAlpha = 1; } return cv;
  }
  // how big and where a motif lies at first: where the last one was, else on the chest or round the arm
  first(i) {
    const S = this.on, l = S.last, b = isBand(i.id); let g = l ? l.g : b ? 3 : 0; if (b && (g < 3 || g === 5 || g === 6 || g > 8)) g = 3; const at = l && l.g === g ? l : g === 3 ? { p: null, ray: [[-1.4, 1.2, 0], [1, 0, 0]] } : { p: null, ray: [[0, 1.3, 1.4], [0, 0, -1]] };
    let p = at.p, n = at.n; if (!p) { const h = this.rest(at.ray); if (!h) return { m: i.id, w: S.w, p: [0, 1.3, 0.1], n: [0, 0, 1], r: 0, s: 0.05, g: 0 }; p = h.p; n = h.n; g = h.g; }
    const s = b ? 0.022 : S.size && S.sg === g ? S.size : i.tab === 'fine' ? SIZE0[g] * 0.55 : SIZE0[g]; return { m: i.id, w: S.w, p, n, r: b ? 0 : S.r || 0, s: clamp(s, ...SIZES[g]), g };
  }
  // a ray on the body at rest
  rest([o, d]) { const S = this.on, k = 'r' + o.join(); S.rests = S.rests || {}; if (S.rests[k]) return S.rests[k]; const I = S.ink, w = I._w; I._w = I.P; const f = I.fresh; I.fresh = true; const h = I.pick(o, d); I._w = w; I.fresh = f && !!w; return (S.rests[k] = h); }
  pick(i) {
    const S = this.on; if (i && i.mine) S.cur = i.t ? { gone: i.i, m: i.t.m, t: i.t } : { gone: undefined, m: null }; else S.cur = i ? this.first(i) : null; S.old = !(i && i.mine && !i.t); if (S.fig) S.fig.oldInk(this.W.oldInk && S.old); S.want = true; this.mark(); if (S.cur && (S.cur.t || S.cur.p) && !S.turned) this.face(S.cur.t || S.cur);
  }
  // the figure turns so that the place can be seen
  face(t) { const S = this.on, n = t.n, a = Math.atan2(n[0], n[2]); S.yawT = S.yawT + wrapA(-a * (Math.abs(a) < 0.5 ? 0 : 1) - S.yawT); }
  put(h) { const S = this.on, c = S.cur; if (h.off) { this.g.rail.el.classList.add('trunks'); return; } const g0 = c.g; if (isBand(c.m) && !(h.g === 3 || h.g === 4 || h.g === 7 || h.g === 8 || h.g === 1)) return; c.p = h.p; c.n = h.n; c.g = h.g; if (g0 !== h.g) c.s = clamp(c.s, ...SIZES[h.g]); S.last = { p: c.p, n: c.n, g: c.g }; S.turned = true; S.want = true; this.mark(); this.g.rail.info(); }
  size(k) { const S = this.on, c = S.cur; if (!c || !c.p) return; const [a, b] = this.span(c); c.s = clamp(k, a, b); if (!isBand(c.m)) { S.size = c.s; S.sg = c.g; } S.want = true; this.mark(); this.g.rail.info(); }
  span(c) { const [a, b] = SIZES[c.g]; return isBand(c.m) ? [0.008, 0.05] : [a, b]; }
  spin(r) { const S = this.on, c = S.cur; if (!c || !c.p || isBand(c.m)) return; c.r = S.r = wrapA(r); S.want = true; this.mark(); }
  white(w) { const S = this.on, R = this.g.rail; S.w = w; if (S.cur && S.cur.p) S.cur.w = w; S.want = true; this.mark(); if (S.tab !== 'mine') R.cards.forEach((el, n) => { const i = R.L[n], cv = this.card(i, i, w); el.replaceChild(cv, el.firstChild); el.querySelector('.cf b').textContent = this.priceOf(i); }); R.info(); }
  priceOf(i) { const f = this.first(i); return inkPrice(f, this.on.k, this.round(f)).eu; }
  key(k, e) {
    const S = this.on, c = S.cur, on = c && c.p; if (k === 'KeyW' || k === 'ArrowUp') { if (on) this.size(c.s * 1.06); } else if (k === 'KeyS' || k === 'ArrowDown') { if (on) this.size(c.s / 1.06); } else if (k === 'KeyR') { if (on) this.spin(c.r + 0.09); } else if (k === 'KeyF') { if (on) this.spin(c.r - 0.09); } else if (k === 'KeyC') { if (!e.repeat) this.white(S.w ? 0 : 1); } else return false; return true;
  }
  tools(el) {
    const S = this.on; el.innerHTML = '<div class="bw"><button data-w="0"><s style="background:#17151a"></s>Black</button><button data-w="1"><s style="background:#f4ece2"></s>White</button></div><label>Size<input class="sz" type="range" min="0" max="100"><em></em></label><label>Turn<input class="tn" type="range" min="-180" max="180"></label><span class="wh"></span>';
    for (const b of el.querySelectorAll('.bw button')) b.onclick = () => this.white(+b.dataset.w); S.el = el; const sz = el.querySelector('.sz'), tn = el.querySelector('.tn'); sz.oninput = () => { if (!S.cur || !S.cur.p) return; const [a, b] = this.span(S.cur); this.size(a * Math.pow(b / a, sz.value / 100)); }; tn.oninput = () => this.spin(tn.value * D2); for (const q of [sz, tn]) q.addEventListener('keydown', (e) => e.preventDefault());
  }
  mark() {
    const S = this.on, el = S.el, c = S.cur; if (!el) return; const on = !!(c && c.p); for (const b of el.querySelectorAll('.bw button')) { b.classList.toggle('on', +b.dataset.w === S.w); b.disabled = !on; } const sz = el.querySelector('.sz'), tn = el.querySelector('.tn'); sz.disabled = !on; tn.disabled = !on || isBand(c.m); if (on) { const [a, b] = this.span(c); sz.value = Math.round(100 * Math.log(c.s / a) / Math.log(b / a)); tn.value = Math.round(c.r / D2); } el.querySelector('em').textContent = on ? this.cm(c) : ''; el.querySelector('.wh').textContent = on ? placeOf(c) : ''; this.g.rail.el.classList.remove('trunks');
  }
  cm(c) { const n = c.s * 200; return (n < 10 ? n.toFixed(1) : Math.round(n)) + ' cm'; }
  round(c) { return isBand(c.m) ? this.on.ink.round(c.g, c.p[1]).c : 0; }
  words(i) {
    const S = this.on, c = S.cur; if (i.mine) return i.t ? { name: inkOf(i.t.m).name, lb: placeOf(i.t), ab: `${this.cm(i.t)}, ${i.t.w ? 'white' : 'black'}`, eu: i.eu, sub: 'Laser, 1 h' } : { name: 'The old ones', lb: 'All over', ab: 'What you came to the city with', eu: i.eu, sub: 'Laser, 3 h' };
    const q = inkPrice(c, S.k, this.round(c)); return { name: i.name, lb: placeOf(c), ab: `${this.cm(c)}, ${c.w ? 'white' : 'black'} ink. Drag it over the body.`, eu: q.eu, sub: hrs(q.h) };
  }
  does(i) {
    const S = this.on, W = this.W, short = (n) => (W.money < n ? `${money(n - W.money)} short` : null); if (i.mine) return [['Take it off', () => this.work(i.eu, i.t ? 1 : 3, () => { if (i.t) W.ink.splice(i.i, 1); else { W.oldInk = false; this.g.player.char.fig.oldInk(false); } S.cur = null; }, true), short(i.eu)]];
    const c = S.cur, q = inkPrice(c, S.k, this.round(c)); return [['Get it done', () => this.work(q.eu, q.h, () => { W.ink.push({ m: c.m, w: c.w, p: c.p.map(r5), n: c.n.map(r5), r: r5(c.r), s: r5(c.s), g: c.g }); S.cur = null; S.last = null; S.turned = false; S.r = 0; }), W.ink.length >= INK_MAX ? 'No more room on you' : short(q.eu)]];
  }
  // the needle runs, the hours go by, it is paid
  work(eu, h, fn, laser = false) { const S = this.on; S.ph = 'work'; S.t = 0; S.h = h; S.laser = laser; S.fn = () => { fn(); this.W.spend(eu); this.changed = true; S.said = laser ? `Lasered off: ${money(eu)}.` : `New tattoo: ${money(eu)}.`; if (laser && !this.mine().length) S.tab = 'sigil'; if (!laser) S.tab = S.tab || 'sigil'; }; this.g.hud.show(null); }

  // ---- the picture: this room instead of the city (main.js)
  ray(e) { const S = this.on, C = S.cam, x = (e.clientX / innerWidth) * 2 - 1, y = 1 - (e.clientY / innerHeight) * 2; if (!C) return null; C.updateMatrixWorld(); _v.set(x, y, 0.5).unproject(C); C.getWorldPosition(_d); _v.sub(_d).normalize(); return S.ink.pick([_d.x, _d.y, _d.z], [_v.x, _v.y, _v.z]); }
  // closer to where the tattoo is
  towards() { const S = this.on, c = this.cam, t = S.cur.t || S.cur; if (!t.p) return; const B = this.spot(t); c.yT += (clamp(B[1], 0.1, 1.9) - c.yT) * 0.5; c.xT += (B[0] - c.xT) * 0.5; }
  // where a point of the resting body is now
  spot(t) { const S = this.on, I = S.ink, P = I.P, Q = I.m.pos; let b = 0, bd = 9; for (let i = 0; i < I.m.n; i++) { if (I.m.ink.g[i] !== t.g) continue; const d = (P[i * 3] - t.p[0]) ** 2 + (P[i * 3 + 1] - t.p[1]) ** 2 + (P[i * 3 + 2] - t.p[2]) ** 2; if (d < bd) { bd = d; b = i; } } const m = I.m, sk = S.fig.sk; sk.update(); const o = [0, 0, 0], q = Q.subarray(b * 3, b * 3 + 3); for (let k = 0; k < 4; k++) { const w = m.sw[b * 4 + k]; if (!w) continue; const e = m.si[b * 4 + k] * 16, B = sk.boneMatrices; for (let r = 0; r < 3; r++) o[r] += w * (B[e + r] * q[0] + B[e + 4 + r] * q[1] + B[e + 8 + r] * q[2] + B[e + 12 + r]); } return o; }
  get showing() { const S = this.on; return !!(S && S.scene && (S.ph === 'menu' || S.ph === 'work' || S.ph === 'out')); }
  draw(dt) {
    const S = this.on, c = this.cam, C = S.cam, R = this.g.rnd, k = 1 - exp(-dt * 7), w = innerWidth, h = innerHeight; S.life = (S.life || 0) + dt; S.yaw += (S.yawT - S.yaw) * k; if (!S.drag || !S.drag.ink) this.pose(S.life); S.zoom += (S.zoomT - S.zoom) * k;
    if (S.zoomT < 1.25) { c.xT = 0; c.yT += (1.02 - c.yT) * k; } c.y += (c.yT - c.y) * k; c.x += (c.xT - c.x) * k;
    // the whole of it stands in the free part above the row
    const f = this.g.rail.isOpen ? this.g.rail.free : S.f || 0.5; S.f = f; const d = this.high() / 2 / Math.tan(C.fov * D2 / 2); C.aspect = w / h; C.position.set(c.x, c.y + d * 0.03, d); C.lookAt(c.x, c.y, 0); C.near = max(0.05, d - 2); C.far = d + 40; C.setViewOffset(w, h, 0, Math.round((0.5 - f / 2) * h), w, h); C.updateProjectionMatrix(); C.updateMatrixWorld();
    const U = LIGHT.uField.value.w; LIGHT.uField.value.w = 0; const p = R.renderPass, a = p.scene, b = p.camera; p.scene = S.scene; p.camera = C; R.studio = C; try { R.render(dt); } finally { p.scene = a; p.camera = b; R.studio = null; LIGHT.uField.value.w = U; }
  }
  // the height the window shows at the figure, in metres
  high() { const S = this.on; return 2.3 / (S.f || 0.5) / S.zoom; }
  finish() { const S = this.on, g = this.g, said = S.said; g.player.char.ink.bake(this.W.ink); g.player.char.ink.rest(); this.drop(); this.on = null; this.co.over(); g.story.ui.black(false, 0.5); if (said) g.hud.note(said); }
  drop() { const S = this.on, P = this.g.player.char.fig; if (!S.fig) return; S.ink.rest(); S.ink.drop(); const keep = new Set(['skin', 'hand', 'head'].flatMap((k) => [P.mats[k].map, P.mats[k].normalMap])); for (const m of S.fig.meshes) m.geometry.dispose(); for (const k in S.fig.mats) { const m = S.fig.mats[k]; if (!m) continue; if (k !== 'hair' && k !== 'soft') for (const t of [m.map, m.normalMap]) if (t && !keep.has(t) && t.image && t.image.width > 8) t.dispose(); m.dispose(); } S.scene.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) { o.geometry.dispose(); o.material.dispose(); } if (o.shadow && o.shadow.map) o.shadow.map.dispose(); }); }
  stop() { if (this.g.hud.open === 'shop') this.g.hud.show(null); this.finish(); }
}
const r5 = (n) => Math.round(n * 1e5) / 1e5; void sqrt; void min;
