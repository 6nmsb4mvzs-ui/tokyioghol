// The buttons in a lift: a panel with the building's floors and who is on them. The pointer
// keys, W / S or the scroll wheel move along it, E or Enter (or a click) presses the button,
// the number keys go straight to a floor, Esc or Q puts it away. The camera and the player hold
// still while it is up. During a ride a small display counts the floors.
const esc = (t) => String(t).replace(/[<>"]/g, '').replace(/&/g, '&amp;');

export class LiftPanel {
  constructor(game) {
    this.g = game;
    this.menu = null;
    this.i = 0;
    this.acc = 0;
    this.click = false;
    const el = this.el = document.createElement('div');
    el.id = 'lift';
    el.innerHTML = '<div class="lp"><div class="lh"><span class="ln"></span><span class="lc"></span></div><div class="ll"></div><div class="lk"><kbd>W</kbd><kbd>S</kbd> choose <kbd>E</kbd> go <kbd>Q</kbd> close</div></div>';
    document.body.appendChild(el);
    this.list = el.querySelector('.ll');
    const d = this.dial = document.createElement('div');
    d.id = 'liftdial';
    document.body.appendChild(d);
    addEventListener('mousedown', (e) => { if (this.menu && e.button === 0) { this.click = true; e.preventDefault(); } }, true);
  }
  get isOpen() { return !!this.menu; }
  show(menu) {
    if (menu.stops.length < 2) { this.g.hud.note('Only one of the buttons works, and this is that floor.'); return; }
    this.menu = menu;
    this.stops = [...menu.stops].reverse();
    this.i = Math.max(0, this.stops.findIndex((s) => s.k === menu.cur));
    this.acc = 0; this.click = false;
    this.el.querySelector('.ln').textContent = menu.name;
    this.el.querySelector('.lc').textContent = menu.stops.length + ' floors';
    this.list.innerHTML = this.stops.map((s) => `<div class="lf${s.k === menu.cur ? ' cur' : ''}"><b>${s.label}</b><span>${s.names.slice(0, 4).map(esc).join('<i>/</i>')}${s.names.length > 4 ? ` <em>+${s.names.length - 4}</em>` : ''}</span></div>`).join('');
    this.rows = [...this.list.children];
    this.el.classList.add('on');
    this.mark();
  }
  mark() {
    this.rows.forEach((r, k) => r.classList.toggle('hi', k === this.i));
    const r = this.rows[this.i];
    if (r) r.scrollIntoView({ block: 'nearest' });
  }
  close() { this.menu = null; this.el.classList.remove('on'); this.g.input.frozen = false; }
  cancel() { if (!this.menu) return false; this.close(); return true; }
  press() {
    const s = this.stops[this.i], v = this.menu.v;
    this.close();
    const t = this.g.interiors.rideTo(v, s.k, this.g.player);
    if (t) this.g.hud.note(t);
  }
  update(dt) {
    const I = this.g.interiors, inp = this.g.input, R = I.ride;
    // the display while under way
    const on = !!(R && R.phase === 'move');
    if (on) { const k = R.at ?? R.k0, t = (R.k > R.k0 ? '▲ ' : '▼ ') + (k + 1) + 'F'; if (t !== this._t) { this._t = t; this.dial.textContent = t; } }
    if (on !== this._on) { this._on = on; this.dial.classList.toggle('on', on); }
    if (!this.menu) return;
    if (!inp.enabled || this.g.hud.open || I.inside !== this.menu.v) { this.close(); return; }
    inp.frozen = true;
    const take = (...c) => { let hit = false; for (const k of c) if (inp.pressed(k)) { inp.justPressed.delete(k); hit = true; } return hit; };
    const l = inp.takeLook(dt);
    this.acc += inp.zoom / 60 + l.y / 45; inp.zoom = 0;
    let d = 0;
    if (Math.abs(this.acc) >= 1) { d = Math.trunc(this.acc); this.acc -= d; }
    if (take('KeyW', 'ArrowUp')) d--;
    if (take('KeyS', 'ArrowDown')) d++;
    if (d) { this.i = Math.max(0, Math.min(this.stops.length - 1, this.i + d)); this.mark(); }
    for (let k = 1; k <= 9; k++) if (take('Digit' + k)) { const j = this.stops.findIndex((s) => s.k === k - 1); if (j >= 0) { this.i = j; this.press(); return; } }
    if (take('KeyQ')) { this.close(); return; }
    if (take('KeyE', 'Enter', 'NumpadEnter', 'Space') || this.click) { this.click = false; this.press(); }
  }
}
