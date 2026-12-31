// A question in the middle of a scene with two or three answers ("Eat here" or "Take away"), as the
// story asks them: by mouse, or with W / S and E. It has to be answered, so nothing closes it.
const esc = (t) => String(t == null ? '' : t).replace(/[<>"]/g, '').replace(/&/g, '&amp;');

export class Choice {
  constructor(game) {
    this.g = game; this.at = 0; this.opts = []; this.fn = null; const el = this.el = document.createElement('div'); el.id = 'ask'; el.innerHTML = '<b></b><div class="opts"></div>'; document.body.appendChild(el);
    addEventListener('keydown', (e) => { if (!this.isOpen) return; const k = e.code; if (k === 'KeyW' || k === 'KeyA' || k === 'ArrowUp' || k === 'ArrowLeft') this.move(-1); else if (k === 'KeyS' || k === 'KeyD' || k === 'ArrowDown' || k === 'ArrowRight') this.move(1); else if (/^Digit[1-3]$/.test(k)) this.pick(+k[5] - 1); else if ((k === 'KeyE' || k === 'Enter' || k === 'Space') && !e.repeat) this.pick(this.at); else return; e.preventDefault(); e.stopPropagation(); });
  }
  get isOpen() { return this.g.hud.open === 'ask'; }
  // opts: [{ label, sub, no: why not }]
  ask(title, opts, fn) {
    this.opts = opts; this.fn = fn; this.at = Math.max(0, opts.findIndex((o) => !o.no)); this.el.firstChild.textContent = title;
    const os = this.el.lastChild; os.innerHTML = opts.map((o) => `<button${o.no ? ' disabled' : ''}>${esc(o.label)}<span>${esc(o.no || o.sub || '')}</span></button>`).join(''); [...os.children].forEach((b, i) => { b.onclick = () => this.pick(i); b.onmouseenter = () => { if (!opts[i].no) { this.at = i; this.mark(); } }; }); this.mark(); this.g.hud.show('ask'); document.body.classList.add('asking');
  }
  mark() { [...this.el.lastChild.children].forEach((b, i) => b.classList.toggle('on', i === this.at)); }
  move(d) { const n = this.opts.length; for (let k = 1; k <= n; k++) { const i = (this.at + d * k + n * k) % n; if (!this.opts[i].no) { this.at = i; break; } } this.mark(); }
  pick(i) { const o = this.opts[i]; if (!o || o.no || !this.isOpen) return; const f = this.fn; this.fn = null; this.g.hud.show(null); document.body.classList.remove('asking'); if (f) f(i); }
}
