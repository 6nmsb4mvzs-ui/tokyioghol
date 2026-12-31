// The colours of a haircut (shop/salon.js): one to three dots, by what they colour. A click on one opens
// the palette over it: the ready colours, and a field to mix one's own (across: hue, down: light to
// dark; the slider below it: how strong).
import { NATURAL, VIVID, WORDS } from '../shop/styles.js';

const { min, max, round } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), h2 = (n) => round(clamp(n, 0, 1) * 255).toString(16).padStart(2, '0');
export function hsl(h, s, l) { const a = s * min(l, 1 - l), f = (n) => { const k = (n + h * 12) % 12; return l - a * max(-1, min(k - 3, 9 - k, 1)); }; return '#' + h2(f(0)) + h2(f(8)) + h2(f(4)); }
export function toHsl(c) { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255), M = max(r, g, b), m = min(r, g, b), d = M - m, l = (M + m) / 2; if (!d) return [0, 0, l]; return [((M === r ? (g - b) / d + 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6) / 6, d / (1 - Math.abs(2 * l - 1)), l]; }
const W = 252, H = 104, TOP = 0.93, LOW = 0.05;

export class ColourRow {
  // el: where it stands; on(i, colour): a colour was chosen
  constructor(el, on) { this.el = el; this.on = on; this.at = 0; this.cols = []; this.open = false; }
  set(cols, words = WORDS) { const n = cols.length; if (this.at >= n) this.at = 0; const same = n === this.n && this.el.firstChild; this.cols = [...cols]; this.words = words; this.n = n; if (same) this.mark(); else this.draw(); }
  get all() { return [...NATURAL, ...VIVID]; }
  draw() {
    const el = this.el; el.innerHTML = `<div class="mx"><div class="ds">${this.all.map((c) => `<button class="dot" data-c="${c}" style="background:${c}"></button>`).join('')}</div><canvas width="${W}" height="${H}"></canvas><input type="range" min="0" max="100" title="Strength"></div><span class="sls"></span>`;
    this.sl = el.querySelector('.sls'); this.mx = el.querySelector('.mx'); this.cv = el.querySelector('canvas'); this.str = el.querySelector('input');
    for (const b of el.querySelectorAll('.dot')) b.onclick = () => this.pick(b.dataset.c);
    let down = false; const go = (e) => { const r = this.cv.getBoundingClientRect(), h = clamp((e.clientX - r.left) / r.width, 0, 0.999), l = TOP + (LOW - TOP) * clamp((e.clientY - r.top) / r.height, 0, 1); this.own = [h, this.own ? this.own[1] : 0.7, l]; this.pick(hsl(...this.own), true); };
    this.cv.onpointerdown = (e) => { down = true; this.cv.setPointerCapture(e.pointerId); go(e); }; this.cv.onpointermove = (e) => { if (down) go(e); }; this.cv.onpointerup = this.cv.onpointercancel = () => { down = false; };
    this.str.oninput = () => { const o = this.own || toHsl(this.cols[this.at]); this.own = [o[0], this.str.value / 100, o[2]]; this.pick(hsl(...this.own), true); }; this.mark();
  }
  mark() {
    const c = this.cols[this.at]; this.sl.innerHTML = this.cols.map((q, i) => `<button class="sl${i === this.at && (this.open || this.n > 1) ? ' on' : ''}">${this.n > 1 ? this.words[i] : 'Colour'}<i style="background:${q}"></i></button>`).join(''); [...this.sl.children].forEach((b, i) => { b.onclick = () => { this.open = !(this.open && i === this.at); this.turn(i); }; });
    for (const b of this.el.querySelectorAll('.dot')) b.classList.toggle('on', b.dataset.c === c); this.mx.classList.toggle('on', this.open); if (this.open) this.field();
  }
  field() {
    if (!this.own || hsl(...this.own) !== this.cols[this.at]) this.own = toHsl(this.cols[this.at]); const [h, s, l] = this.own, x = this.cv.getContext('2d'); this.str.value = round(s * 100);
    if (this.fs !== s) { this.fs = s; const I = (this.im = x.createImageData(W, H)); for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) { const c = hsl(i / W, s, TOP + (LOW - TOP) * j / H), o = (j * W + i) * 4; for (let k = 0; k < 3; k++) I.data[o + k] = parseInt(c.slice(1 + k * 2, 3 + k * 2), 16); I.data[o + 3] = 255; } }
    x.putImageData(this.im, 0, 0); const px = h * W, py = clamp((l - TOP) / (LOW - TOP), 0, 1) * H; x.lineWidth = 2; for (const [r, q] of [[7, '#000'], [5.5, '#fff']]) { x.strokeStyle = q; x.beginPath(); x.arc(px, py, r, 0, 7); x.stroke(); }
  }
  turn(i) { this.at = (i + this.n) % this.n; this.own = null; this.mark(); }
  pick(c, own = false) { if (!own) this.own = null; if (c === this.cols[this.at]) return; this.cols[this.at] = c; this.mark(); this.on(this.at, c); }
  // the next one along (keys)
  step(d) { const L = this.all, i = L.indexOf(this.cols[this.at]); this.pick(L[i < 0 ? 0 : (i + d + L.length) % L.length]); }
}
