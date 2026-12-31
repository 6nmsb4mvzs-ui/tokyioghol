// What the story writes on the screen: the bars of a scene, the black between two scenes, what is
// said (with the name in the colour of who says it), a choice, the title of a chapter, where to go
// next, and a key to hold.
const esc = (t) => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export class Screen {
  constructor() {
    const el = this.el = document.createElement('div'); el.id = 'st';
    el.innerHTML = '<div class="blk"></div><div class="bar t"></div><div class="bar b"></div><div class="ttl"><i></i><b></b></div><div class="crd"></div><div class="crs"><div></div></div><div class="sub"></div><div class="chs opts"></div><div class="obj goal"><b></b><span></span><em></em></div><div class="hld"><svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="19"/><circle class="p" cx="23" cy="23" r="19" stroke-width="4" stroke-dasharray="0 200"/><text x="23" y="23.5">E</text></svg><span></span></div><div class="skp skip">Skip <kbd>Space</kbd><u><s></s></u></div>';
    document.body.appendChild(el); this.q = (s) => el.querySelector(s); this.isBlack = false; this.opts = null;
    addEventListener('keydown', (e) => { if (!this.opts) return; const k = e.code, n = this.opts.length; if (k === 'KeyW' || k === 'ArrowUp' || k === 'KeyA') this.mark((this.at + n - 1) % n); else if (k === 'KeyS' || k === 'ArrowDown' || k === 'KeyD') this.mark((this.at + 1) % n); else if (/^Digit[1-4]$/.test(k)) this.pick(+k[5] - 1); else if ((k === 'KeyE' || k === 'Enter') && !e.repeat && performance.now() - this.optT > 350) this.pick(this.at); });
  }
  black(on, t = 0.6) { const b = this.q('.blk'); b.style.setProperty('--ft', t + 's'); if (t === 0) { b.style.transition = 'none'; b.classList.toggle('on', on); void b.offsetWidth; b.style.transition = ''; } else b.classList.toggle('on', on); this.isBlack = on; }
  sub(name, col, text, vo) { const s = this.q('.sub'); if (!text) { s.classList.remove('on'); return; } s.classList.toggle('vo', !!vo); s.innerHTML = (name ? '<b style="color:' + col + '">' + esc(name) + '</b>' : '') + esc(text); s.classList.add('on'); }
  title(over, text) { const t = this.q('.ttl'); if (text) { t.querySelector('i').textContent = over || ''; t.querySelector('b').textContent = text; } t.classList.toggle('on', !!text); }
  card(text, small) { const c = this.q('.crd'); if (text) c.innerHTML = esc(text) + (small ? '<small>' + esc(small) + '</small>' : ''); c.classList.toggle('on', !!text); }
  objective(text) { const o = this.q('.obj'); if (text) o.querySelector('b').textContent = text; else this.dist(null); this.objText = text || ''; o.classList.toggle('on', !!text); }
  dist(m, warn = '') { const t = m === null || m === undefined ? '' : m < 1000 ? Math.max(10, Math.round(m / 10) * 10) + ' m' : (m / 1000).toFixed(1) + ' km'; if (t !== this.dT) { this.dT = t; this.q('.obj span').textContent = t; } if (warn !== this.wT) { this.wT = warn; this.q('.obj em').textContent = warn; } }
  ask(opts, fn) { this.opts = opts; this.fn = fn; this.optT = performance.now(); const c = this.q('.chs'); c.innerHTML = opts.map((o, i) => { const [a, b] = o.split(' · '); return '<button>' + esc(a) + (b ? '<span>' + esc(b) + '</span>' : '') + '</button>'; }).join(''); [...c.children].forEach((b, i) => { b.onmouseenter = () => this.mark(i); b.onclick = () => this.pick(i); }); c.classList.add('on'); this.mark(0); }
  mark(i) { this.at = i; [...this.q('.chs').children].forEach((b, k) => b.classList.toggle('on', k === i)); }
  pick(i) { if (!this.opts || i < 0 || i >= this.opts.length) return; const f = this.fn; this.opts = this.fn = null; this.q('.chs').classList.remove('on'); if (f) f(i); }
  holdKey(text, k = 0, key = 'E') { const h = this.q('.hld'); h.classList.toggle('on', !!text); if (!text) return; h.querySelector('span').textContent = text; h.querySelector('text').textContent = key; h.querySelector('.p').setAttribute('stroke-dasharray', (119.4 * k).toFixed(1) + ' 200'); }
  skip(on, k = 0) { const s = this.q('.skp'); s.classList.toggle('on', on); s.querySelector('s').style.width = Math.round(k * 100) + '%'; }
  credits(html, dur, done) { const c = this.q('.crs'), d = c.firstElementChild; if (!html) { c.classList.remove('on'); return; } d.innerHTML = html; c.classList.add('on'); d.getAnimations().forEach((a) => a.cancel()); const H = d.offsetHeight + innerHeight; const A = d.animate([{ transform: 'translate(-50%, 0)' }, { transform: 'translate(-50%, ' + -H + 'px)' }], { duration: dur * 1000, easing: 'linear', fill: 'forwards' }); A.onfinish = () => { c.classList.remove('on'); if (done) done(); }; }
  clear() { this.sub(); this.title(); this.card(); this.holdKey(); this.skip(false); if (this.opts) { this.opts = this.fn = null; this.q('.chs').classList.remove('on'); } }
}
