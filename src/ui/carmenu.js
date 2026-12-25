// The panel for cars: a car on a dealer's yard (its figures, another colour, what it costs, one's
// own taken in part payment), a workshop working on one's own (repairs, parts, looks), and the
// list of what one owns at the car park. The car stands on the left in the real street and is
// looked at from all round with the mouse; the rows on the right take W and S, A and D change
// what is in one, E does it.
import { svgIcon } from './icons.js';
import { money } from '../shop/wardrobe.js';
import { CARS, choices } from '../world/traffic/models.js';
import { PARTS, fits, stagesOf, evName, partPrice, partHours, tuneOf, sprint, worthOf } from '../world/traffic/tune.js';
import { makePick, dropPick } from '../world/traffic/models.js';
import { NEONS, neonHex } from '../world/traffic/neon.js';
import { OPEN } from '../world/traffic/yards.js';

const esc = (t) => String(t == null ? '' : t).replace(/[<>"]/g, '').replace(/&/g, '&amp;'), { min, max, round, sin, cos, hypot, PI } = Math;
const clock = (h) => { const m = round(h * 60 / 5) * 5; return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const RIM = { cap: 'Hub caps', steel: 'Steel', moon: 'Moon discs', five: 'Five-spoke', six: 'Six-spoke', mesh: 'Mesh', ten: 'Ten-spoke', twin: 'Twin-spoke', dish: 'Deep dish' };
const KIT = { stock: 'Standard', street: 'Street kit', drift: 'Wide body, graphics', drift2: 'Wide body, dark roof', drift3: 'Wide body, two-tone', race: 'Circuit kit, tall wing', vip: 'Low saloon kit' };
const KITP = { street: 1450, drift: 4200, drift2: 4200, drift3: 4400, race: 6800, vip: 3100 };
// paints beside the ones the maker offers
const PAINTS = [['#eceae4'], ['#101114'], ['#b9bdc0'], ['#5d6268'], ['#a8161c'], ['#d8480e'], ['#e8b818'], ['#6fae2a'], ['#17694a'], ['#1b8fb0'], ['#1c3f96'], ['#4a2a86'], ['#d94f8e'], ['#8a6a4a']];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
function hueName(hex) {
  const [r, g, b] = rgb(hex), M = max(r, g, b), m = min(r, g, b), d = M - m, s = M ? d / M : 0; if (s < 0.12 || (s < 0.2 && M < 0.35)) return M > 0.84 ? 'White' : M > 0.62 ? 'Silver' : M > 0.2 ? 'Grey' : 'Black';
  const h = (d ? (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0) * 60, k = h < 14 || h >= 346 ? 'Red' : h < 38 ? (M < 0.6 ? 'Brown' : s < 0.45 ? 'Beige' : 'Orange') : h < 66 ? (s < 0.35 ? 'Cream' : M < 0.55 ? 'Bronze' : 'Yellow') : h < 88 ? 'Lime' : h < 160 ? 'Green' : h < 192 ? 'Teal' : h < 255 ? 'Blue' : h < 292 ? 'Purple' : 'Pink';
  if (s < 0.3 && M > 0.45) return { Red: 'Rose grey', Blue: 'Blue grey', Green: 'Green grey', Teal: 'Blue grey', Purple: 'Lilac grey', Pink: 'Rose grey' }[k] || k; if (/Brown|Cream|Beige|Bronze/.test(k)) return k; return M < 0.36 ? 'Dark ' + k.toLowerCase() : s < 0.5 && M > 0.72 ? 'Light ' + k.toLowerCase() : k;
}
const paintName = (c) => { const a = hueName(c[0]); if (!c[1] || c[1] === c[0]) return a; const b = hueName(c[1]); return b === a ? a : a + ', ' + b.toLowerCase() + ' roof'; };

export class CarMenu {
  constructor(game) {
    this.g = game; this.mode = null; this.at = 0; this.rows = []; this.cam = { yaw: 0.6, pitch: 0.2, dist: 6, k: 0, idle: 0 }; this.hours = 0;
    const el = this.el = document.createElement('div'); el.id = 'cars'; el.innerHTML = '<div class="pn"><div class="hd"><div><b></b><span></span></div><button class="x" title="Close">✕</button></div><div class="fg"></div><div class="ls"></div><div class="ft"><span class="mo"></span><span class="wt"></span><span class="ky"><kbd>W</kbd><kbd>S</kbd> <kbd>A</kbd><kbd>D</kbd> <kbd>E</kbd></span></div></div>'; document.body.appendChild(el);
    this.q = (s) => el.querySelector(s); this.q('.x').onclick = () => this.close();
    addEventListener('keydown', (e) => {
      if (!this.isOpen) return; const k = e.code; if (k === 'KeyW' || k === 'ArrowUp') this.move(-1); else if (k === 'KeyS' || k === 'ArrowDown') this.move(1); else if (k === 'KeyA' || k === 'ArrowLeft') this.turn(-1); else if (k === 'KeyD' || k === 'ArrowRight') this.turn(1); else if (k === 'KeyE' || k === 'Enter' || k === 'Space') { if (!e.repeat) this.act(this.at); } else if (k === 'KeyQ') this.close(); else return; e.preventDefault(); e.stopPropagation();
    });
    let d = null; el.addEventListener('mousedown', (e) => { if (!e.target.closest('.pn')) d = [e.clientX, e.clientY]; }); addEventListener('mouseup', () => { d = null; });
    addEventListener('mousemove', (e) => { if (!d || !this.isOpen) return; const c = this.cam; c.yaw -= (e.clientX - d[0]) * 0.007; c.pitch = min(1.1, max(0.05, c.pitch + (e.clientY - d[1]) * 0.005)); c.idle = 6; d = [e.clientX, e.clientY]; });
    el.addEventListener('wheel', (e) => { const l = e.target.closest('.ls'); if (l && l.scrollHeight > l.clientHeight + 2) return; e.preventDefault(); this.cam.zoom = min(1.5, max(0.72, (this.cam.zoom || 1) * (e.deltaY > 0 ? 1.07 : 0.93))); }, { passive: false });
  }
  get isOpen() { return this.g.hud.open === 'cars'; }
  get T() { return this.g.traffic; }
  get W() { return this.g.wardrobe; }
  show() { this.at = min(this.at, max(0, this.rows.length - 1)); this.g.hud.show('cars'); document.body.classList.add('atcars'); this.draw(); }
  close() { if (this.isOpen) this.g.hud.show(null); }
  // ---- a yard
  yard(it) { this.mode = 'sale'; this.L = it.lot; this.it = it; this.at = 0; this.trade = null; this.cam.yaw = 0.62; this.cam.pitch = 0.3; this.cam.zoom = 1; this.cut(); this.fill(); this.show(); }
  // ---- a workshop; C: the player's car they sit in
  shop(C, v) { this.mode = 'shop'; this.C = C; this.v = v; this.at = 0; this.hours = 0; this.cam.yaw = 0.62; this.cam.pitch = 0.3; this.cam.zoom = 1; this.sel = {}; const V = C.V; if (V) { V.u = V.w = V.r = 0; V.engine = false; } this.cut(); this.fill(); this.show(); return null; }
  // ---- the list at the car park
  park() { this.mode = 'own'; this.at = 0; this.cam.yaw = 0.62; this.cam.pitch = 0.3; this.cam.zoom = 1; this.C = this.T.garage.cars[0] || null; this.cut(); this.fill(); this.show(); return null; }
  cut() { this.cam.k = 0; this.cam.idle = 0; this.cam.c = null; }

  // ---- what the rows are
  fill() {
    const R = this.rows = []; if (this.mode === 'sale') this.fillSale(R); else if (this.mode === 'own') this.fillOwn(R); else this.fillShop(R);
  }
  colours(kind, was) {
    const D = CARS[kind], roof = D.roofC, ex = D.extraC || '#141517', L = [], seen = new Set(), add = (c) => { const q = [c[0], c[1] || roof || c[0], c[2] || ex], k = q[0] + q[1]; if (!seen.has(k)) { seen.add(k); L.push(q); } }; if (was) add(was); for (const c of choices(kind).cols) add(c); for (const c of PAINTS) add(c); return L;
  }
  spray(kind) { const v = worthOf(kind); return round((380 + min(1900, Math.pow(v, 0.55) * 4.2)) / 10) * 10; }
  fillSale(R) {
    const T = this.T, Y = T.yards, L = this.L, it = this.it, n = L.items.length, i = L.items.indexOf(it), S = Y.spec(it), open = Y.open(), W = this.W;
    if (!it.cols) { const P = [it.was, it.roof, it.extra]; it.cols = this.colours(it.kind, P); it.ci = 0; }
    const paint = it.ci ? this.spray(it.kind) : 0, own = Y.brought(L), tr = this.trade && own.includes(this.trade) ? this.trade : (this.trade = null), off = tr ? Y.offer(L, tr) : 0, sum = it.price + paint - off, full = T.garage.full && !tr;
    this.head = [S.full, `${it.year}, ${it.km.toLocaleString('en-US')} km` + (it.kit !== 'stock' ? ', modified' : '')]; this.S = S; this.S2 = null;
    R.push({ k: 'pick', label: 'On the yard', val: `${i + 1} of ${n}`, turn: (d) => { this.unpaint(); this.it = L.items[(i + d + n) % n]; this.cam.k = 0; } });
    R.push({ k: 'pick', label: 'Colour', val: it.ci ? paintName(it.cols[it.ci]) : paintName(it.cols[0]) + ' (as it stands)', sw: it.cols[it.ci], price: paint ? '+' + money(paint) : '', turn: (d) => { const m = it.cols.length; it.ci = (it.ci + d + m) % m; Y.paint(it, it.ci ? it.cols[it.ci] : null); } });
    if (own.length) R.push({ k: 'pick', label: 'Trade in', val: tr ? this.nameOf(tr) : 'Nothing', price: tr ? '−' + money(off) : '', turn: (d) => { const j = own.indexOf(this.trade) + d, m = own.length; this.trade = j < 0 ? (d < 0 && this.trade === null ? own[m - 1] : null) : j >= m ? null : own[j]; } });
    R.push({ k: 'act', big: 1, icon: 'car', label: sum < 0 ? 'Swap them' : 'Buy it', price: sum < 0 ? 'You get ' + money(-sum) : money(sum), no: !open ? `Closed. Open from ${OPEN[0]} to ${OPEN[1]}.` : full ? 'You have nowhere to put another car.' : W.money < sum ? `${money(sum - W.money)} short` : '', fn: () => this.buy(it, sum, tr) });
    for (const C of own) if (C !== tr) R.push({ k: 'act', icon: 'out', label: 'Sell your ' + this.nameOf(C), price: '+' + money(Y.offer(L, C)), no: open ? '' : `Closed. Open from ${OPEN[0]} to ${OPEN[1]}.`, sure: 1, fn: () => this.sellOff(C) });
  }
  nameOf(C) { return this.T.garage.pick(C).S.full; }
  unpaint() { const it = this.it; if (this.mode === 'sale' && it && it.ci) { it.ci = 0; this.T.yards.paint(it, null); } }
  buy(it, sum, tr) {
    const T = this.T, G = T.garage; if (tr) G.drop(tr); if (sum >= 0) this.W.spend(sum); else this.W.earn(-sum); const C = T.yards.sell(it, it.price); this.sound('till'); this.trade = null; this.close(); this.g.hud.note(`Your ${this.nameOf(C)}. The keys are in it.`);
  }
  sellOff(C) { const T = this.T, n = T.yards.offer(this.L, C), name = this.nameOf(C); T.garage.drop(C); this.W.earn(n); this.sound('till'); this.g.hud.note(`Sold: ${name}, ${money(n)}`); this.again(); }
  // where the player's own ones are
  fillOwn(R) {
    const G = this.T.garage, p = this.g.player.pos; this.C = this.C && G.cars.includes(this.C) ? this.C : G.cars[0] || null; const C = this.C; if (!C) { this.head = ['Your cars', 'None left']; this.S = null; return; }
    this.S = G.pick(C).S; this.S2 = null; this.head = [this.S.full, `${C.year}, ${round(C.km).toLocaleString('en-US')} km, worth about ${money(round(G.value(C) / 10) * 10)}`]; const n = G.cars.length, i = G.cars.indexOf(C), A = G.at(C), here = G.inPark(C), d = hypot(A.x - p.x, A.z - p.z), Q = this.g.city.districtAt(A.x, A.z), cost = 30 + round(min(60, d / 60) / 5) * 5;
    if (n > 1) R.push({ k: 'pick', label: 'Your cars', val: `${i + 1} of ${n}`, turn: (k) => { this.C = G.cars[(i + k + n) % n]; this.cam.k = 0; } });
    R.push({ k: 'info', label: here ? 'It stands here' : `It stands in ${Q ? Q.name : 'the city'}`, price: here ? '' : d > 950 ? (d / 1000).toFixed(1) + ' km' : round(d / 10) * 10 + ' m' });
    if (!here) R.push({ k: 'act', icon: 'wrench', label: 'Have it brought here', price: money(cost), no: this.W.money < cost ? `${money(cost - this.W.money)} short` : !G.bay() ? 'No space is free' : '', fn: () => { this.W.spend(cost); this.close(); this.fade(0.6, () => G.bring(C)); } });
  }
  // ---- parts, looks, dents
  fillShop(R) {
    const C = this.C, T = this.T, G = T.garage, D = CARS[C.kind], V = C.V, W = this.W, buy = (cost, h, fn) => { this.W.spend(cost); this.hours += h; fn(); this.sound('ratchet'); }, short = (c) => (W.money < c ? `${money(c - W.money)} short` : ''); this.S = G.pick(C).S; this.S2 = null; this.head = [this.S.full, this.v.name || 'Car workshop'];
    const dm = G.dmg(C), Rp = T.repair;
    if (V && dm && dm.n) {
      const a = Rp.cost(V, true); R.push({ k: 'act', icon: 'wrench', label: 'Repair everything', price: money(a), no: short(a), fn: () => buy(a, 1.5 + min(4, dm.hits.length * 0.35), () => Rp.mend(V, true)) });
      if (!Rp.runs(dm)) { const b = Rp.cost(V, false); R.push({ k: 'act', icon: 'wrench', label: 'Only so that it runs', price: money(b), no: short(b), fn: () => buy(b, 0.8, () => Rp.mend(V, false)) }); }
    }
    for (const p of PARTS) {
      if (!fits(p, D)) continue; const have = C.parts[p.id] | 0, st = stagesOf(p, D), n = st.length, s = this.sel[p.id] = max(1, min(n, this.sel[p.id] || min(n, have + 1))), got = s <= have, c = partPrice(C.kind, D, p, s);
      R.push({ k: 'part', id: p.id, have, n, s, label: p.name, val: evName(p, D, s - 1), price: got ? 'Fitted' : money(c), no: got ? 'Fitted' : short(c), got, turn: (d) => { this.sel[p.id] = (s - 1 + d + n) % n + 1; }, next: got ? null : { ...C.parts, [p.id]: s }, fn: () => buy(c, partHours(p, s), () => { C.parts[p.id] = s; if (p.id === 'eng' && s >= 2) C.wear = 1; this.sel[p.id] = min(n, s + 1); G.remake(C); G.save(); }) });
    }
    // looks: shown on the car while one chooses
    const O = choices(C.kind), k = 0.75 + min(1.6, Math.pow(worthOf(C.kind) / 14000, 0.5) * 0.6), ten = (n) => round(n / 10) * 10, look = (key, label, list, now, name, cost, set, sw) => {
      if (list.length < 2) return; const i0 = max(0, list.findIndex(now)), i = this.sel[key] ?? i0, same = i === i0, c = same ? 0 : cost(list[i]); R.push({ k: 'pick', id: key, look: 1, label, val: name(list[i]), sw: sw && sw(list[i]), price: same ? 'As it is' : money(c), no: same ? 'As it is' : short(c), same, turn: (d) => { this.sel[key] = (i + d + list.length) % list.length; this.preview(set, list[this.sel[key]]); }, fn: () => buy(c, key === 'rim' ? 0.5 : key === 'neon' ? 1 : key === 'kit' ? 6 : 5, () => { set(C, list[i]); this.was = null; this.sel[key] = undefined; G.remake(C); G.save(); }) });
    };
    const base = this.was || C;
    look('col', 'Paint', this.cols || (this.cols = this.colours(C.kind, [C.col, C.roof, C.extra])), (c) => c[0] === base.col && (c[1] === (base.roof || base.col)), paintName, () => this.spray(C.kind), (q, c) => { q.col = c[0]; q.roof = c[1]; q.extra = c[2]; }, (c) => c);
    const rims = O.rims.length > 1 ? O.rims : [...O.rims, ['five', null], ['six', '#23262a'], ['mesh', '#c9a24a']];
    look('rim', 'Wheels', rims.some((r) => r[0] === base.rim && r[1] === base.rimC) ? rims : [[base.rim, base.rimC], ...rims], (r) => r[0] === base.rim && r[1] === base.rimC, (r) => (RIM[r[0]] || cap(r[0])) + (r[1] ? ', ' + hueName(r[1]).toLowerCase() : ''), () => ten(420 * k), (q, r) => { q.rim = r[0]; q.rimC = r[1]; });
    look('kit', 'Body', O.kits, (q) => q === base.kit, (q) => KIT[q] || cap(q), (q) => ten((KITP[q] || 600) * k), (q, v) => { q.kit = v; });
    look('neon', 'Underglow', [null, ...NEONS], (n) => n === (base.neon || null), (n) => (n === 'all' ? 'Colour change' : n ? cap(n) : 'None'), (n) => (n ? 240 : 40), (q, n) => { q.neon = n; }, (n) => (n && n !== 'all' ? [neonHex(n)] : null));
    if (V) R.push({ k: 'act', icon: 'out', label: this.hours ? 'Done' : 'Get out', price: this.hours ? 'Ready at ' + clock(this.ready() % 24) : '', fn: () => { const h = this.hours; this.close(); if (!h) { const t = T.exit(); if (t) this.g.hud.note(t); } } });
  }
  // the car as it would be, on the car itself
  preview(set, v) { const C = this.C; if (!this.was) this.was = { col: C.col, roof: C.roof, extra: C.extra, rim: C.rim, rimC: C.rimC, kit: C.kit, neon: C.neon }; Object.assign(C, this.was); set(C, v); for (const k of ['col', 'rim', 'kit', 'neon']) if (k !== this.rows[this.at].id) this.sel[k] = undefined; this.T.garage.remake(C); }
  revert() { if (!this.was) return; Object.assign(this.C, this.was); this.was = null; for (const k of ['col', 'rim', 'kit', 'neon']) this.sel[k] = undefined; this.T.garage.remake(this.C); }
  // by day only: what comes late is ready in the morning
  ready() { const now = this.g.tod.hours; let t = now < 8 ? 8 : now, h = this.hours; while (h > 0) { const day = t % 24, left = 20 - day; if (left <= 0) { t += 24 - day + 8; continue; } const d = min(left, h); t += d; h -= d; if (h > 0.01) t += 12; } return t; }
  fade(h, fn) { const g = this.g, ui = g.story.ui; ui.black(true, 0.5); this.job = { t: 0, h, fn }; }
  sound(type) { const P = this.g.player.pos; if (this.g.interiors && this.g.interiors.sounds) this.g.interiors.sounds.push({ type: type === 'till' ? 'till' : 'hanger', x: P.x, y: P.y + 1, z: P.z }); }

  // ---- rows
  again() { this.fill(); this.at = max(0, min(this.at, this.rows.length - 1)); this.draw(); }
  move(d) { const n = this.rows.length; if (!n) return; let i = this.at; do i = (i + d + n) % n; while (this.rows[i].k === 'info' && i !== this.at); this.goto(i); }
  goto(i) { if (i === this.at) return; const was = this.rows[this.at]; this.at = i; if (was && was.look && this.was) { this.revert(); this.fill(); } this.sureAt = -1; this.draw(); }
  turn(d) { const r = this.rows[this.at]; if (!r || !r.turn) return; r.turn(d); this.again(); }
  act(i) { const r = this.rows[i]; if (!r || !r.fn) { if (r && r.turn) this.turn(1); return; } if (r.no) { this.el.classList.remove('shake'); void this.el.offsetWidth; this.el.classList.add('shake'); return; } if (r.sure && this.sureAt !== i) { this.sureAt = i; this.draw(); return; } this.sureAt = -1; r.fn(); if (this.isOpen) this.again(); }
  // ---- drawing
  draw() {
    const r = this.rows[this.at], S = this.S; this.q('.hd b').textContent = this.head[0]; this.q('.hd span').textContent = this.head[1]; this.q('.mo').textContent = money(this.W.money); this.q('.wt').textContent = this.mode === 'shop' && this.hours ? 'Ready at ' + clock(this.ready() % 24) : '';
    let N = null; if (r && r.next) { const C = this.C, Tn = tuneOf(r.next, CARS[C.kind]); if (C.wear < 1 && !(r.next.eng >= 2)) Tn.pow *= C.wear; const P = makePick({ ...C, T: Tn }); N = P.S; dropPick(P); }
    this.q('.fg').innerHTML = S ? this.figs(S, N) : '';
    const ls = this.q('.ls'), y = ls.scrollTop; ls.innerHTML = this.rows.map((q, i) => {
      const on = i === this.at ? ' on' : '', sw = q.sw ? `<s class="sw" style="background:${q.sw[1] && q.sw[1] !== q.sw[0] ? `linear-gradient(${q.sw[1]} 45%,${q.sw[0]} 45%)` : q.sw[0]}"></s>` : '', ar = q.turn ? ['<u data-d="-1">‹</u>', '<u data-d="1">›</u>'] : ['', ''], dots = q.k === 'part' ? '<em>' + Array.from({ length: q.n }, (_, j) => `<s class="${j < q.have ? 'f' : j < q.s ? 'n' : ''}"></s>`).join('') + '</em>' : '';
      const no = q.no && !q.got && !q.same && (i === this.at || q.big) ? `<small>${esc(q.no)}</small>` : '', sure = this.sureAt === i ? '<small>Press again to sell it</small>' : '';
      return `<div class="rw ${q.k}${on}${q.big ? ' big' : ''}${q.no ? ' off' : ''}" data-i="${i}">${q.icon ? svgIcon(q.icon, 19) : ''}<div class="l"><span>${esc(q.label)}${dots}</span>${q.val !== undefined ? `<b>${ar[0]}${sw}${esc(q.val)}${ar[1]}</b>` : ''}${no}${sure}</div>${q.price ? `<i>${esc(q.price)}</i>` : ''}</div>`;
    }).join('');
    ls.scrollTop = y; [...ls.children].forEach((e, i) => { e.onclick = (ev) => { const u = ev.target.closest('u'); if (this.at !== i) this.goto(i); if (u) this.turn(+u.dataset.d); else if (this.rows[i].fn) this.act(i); }; });
    const e = ls.children[this.at]; if (e) { if (e.offsetTop < ls.scrollTop) ls.scrollTop = e.offsetTop - 4; else if (e.offsetTop + e.offsetHeight > ls.scrollTop + ls.clientHeight) ls.scrollTop = e.offsetTop + e.offsetHeight - ls.clientHeight + 4; }
  }
  figs(S, N) {
    const stop = (q) => 385.8 / (9.81 * q.grip * 0.95 * (q.bk || 1)), F = [['Power', (q) => q.ps, (v) => round(v) + ' PS', 1], ['Weight', (q) => q.mass, (v) => round(v).toLocaleString('en-US') + ' kg', -1], ['0–100', (q) => sprint(q), (v) => (v > 40 ? '–' : v.toFixed(1) + ' s'), -1], ['Top speed', (q) => q.vmax * 3.6, (v) => round(v) + ' km/h', 1], ['100–0', stop, (v) => round(v) + ' m', -1], ['Grip', (q) => q.grip, (v) => v.toFixed(2) + ' g', 1]];
    return F.map(([n, f, t, up]) => { const a = f(S), b = N ? f(N) : a, d = t(a) !== t(b); return `<div><span>${n}</span><b class="${d ? ((b - a) * up > 0 ? 'up' : 'dn') : ''}">${t(b)}</b></div>`; }).join('') + `<div class="dr"><span>Drive</span><b>${{ f: 'Front', r: 'Rear', a: 'All four', m: 'Rear', R: 'Rear' }[S.drv]}</b></div>`;
  }
  // ---- every frame: the camera, the hours in the workshop
  target() { if (this.mode === 'sale') return this.it && this.it.sp && !this.it.sp.gone ? this.it.sp : null; const C = this.C; return C && this.mode === 'own' && !this.T.garage.inPark(C) && hypot(this.T.garage.at(C).x - this.g.player.pos.x, this.T.garage.at(C).z - this.g.player.pos.z) > 60 ? null : C ? this.T.garage.at(C) : null; }
  update(dt) {
    const J = this.job; if (J) { J.t += dt; if (!J.s && J.t > 0.6) { J.s = 1; this.g.tod.skip(J.h); this.g.lightT = 0; this.g.envT = 99; J.fn(); } if (J.s === 1 && J.t > 1.3) { J.s = 2; this.g.story.ui.black(false, 0.8); } if (J.t > 2) this.job = null; }
    const on = this.isOpen, P = this.g.player; if (on !== !!this._on) { this._on = on; if (!on) this.left(); }
    if (on && P.shot !== this) P.shot = this; if (on && this.mode === 'sale' && this.it.sp.gone) this.close();
  }
  left() {
    document.body.classList.remove('atcars'); this.unpaint(); const P = this.g.player; if (P.shot === this) P.shot = null; if (this.mode === 'shop') { this.revert(); this.cols = null; const V = this.C.V, h = this.hours; this.hours = 0; if (V) { this.T.repair.been = { x: V.x, z: V.z }; if (h) { this.hours = h; const w = this.ready() - this.g.tod.hours; this.hours = 0; this.T.repair.wait(V, w); } else if (this.T.drive === V) V.engine = !(V.dmg && V.dmg.e >= 1); } } this.mode = null;
  }
  hold(dt, cam) {
    const q = this.target(); if (!this.isOpen || !q) return false; const S = q.S || (this.S), c = this.cam, T = this.T, col = this.g.collision; if (q.m === null && T.spotPose) T.spotPose(q);
    c.idle = max(0, c.idle - dt); if (!c.idle) c.yaw += dt * 0.09; const y0 = (q.y ?? this.g.player.pos.y) + S.h * 0.42, D = (S.zMax - S.zMin) * 1.22 * (c.zoom || 1) + 1.1, yaw = q.yaw + c.yaw, cp = cos(c.pitch), dx = sin(yaw) * cp, dy = sin(c.pitch), dz = cos(yaw) * cp;
    // (what stands round it: walls, posts; not the other cars)
    const own = col.vehOff; col.vehOff = true; const d = max(2.2, min(D, col.cast(q.x, y0 + 0.5, q.z, dx, dy, dz, D, 0.22) - 0.05)); col.vehOff = own; c.d = c.k ? c.d + (d - c.d) * (1 - Math.exp(-(d < c.d ? 14 : 3) * dt)) : d; c.k = 1;
    cam.up.set(0, 1, 0); cam.position.set(q.x + dx * c.d, y0 + 0.28 + dy * c.d, q.z + dz * c.d); if (cam.fov !== 44) { cam.fov = 44; cam.updateProjectionMatrix(); }
    // the car stands in the part of the picture the panel leaves free
    const right = 0.17 * c.d * Math.min(1.8, cam.aspect) * 0.52; cam.lookAt(q.x + dz / cp * right, y0 + 0.1, q.z - dx / cp * right); cam.updateMatrixWorld(); return true;
  }
  back(dt, cam) { if (cam.fov !== this.g.settings.fov && !this.isOpen) { cam.fov = this.g.settings.fov; cam.updateProjectionMatrix(); } }
}
void PI;
