// The screen one starts from: the city as it is right now, seen from over the roofs, and the way in.
// Go on where one left off, or begin at the beginning.


const $ = (id) => document.getElementById(id), { sin, cos, PI } = Math;
const CSS = `
  #start { position: fixed; inset: 0; z-index: 40; display: none; flex-direction: column; justify-content: flex-end; align-items: flex-start; padding: 0 0 9vh 7vw; background: linear-gradient(90deg, rgba(4,5,10,.72), rgba(4,5,10,.18) 46%, transparent 70%), linear-gradient(0deg, rgba(4,5,10,.6), transparent 45%); }
  #start.open { display: flex; } body.title #hud, body.title #phone, body.title #phkey { opacity: 0 !important; }
  #start h1 { margin: 0 0 4px -4px; font-size: clamp(56px, 9.4vw, 148px); line-height: .92; font-weight: 800; letter-spacing: -.035em; color: #fff; text-shadow: 0 6px 60px rgba(0,0,0,.55); } #start h1 span { display: block; }
  #start .jp2 { font-size: clamp(17px, 1.9vw, 28px); font-weight: 600; color: #ffb7cf; margin-bottom: 5vh; letter-spacing: .1em; }
  #start .mn { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; } #start .mn button { border: 0; background: none; color: rgba(255,255,255,.74); font: 600 clamp(20px, 1.75vw, 27px)/1.2 var(--sans); padding: 8px 0; cursor: pointer; text-align: left; transition: color 0.12s, transform 0.16s; text-shadow: 0 1px 12px rgba(0,0,0,.6); } #start .mn button:hover, #start .mn button.on { color: #fff; transform: translateX(12px); } #start .mn button.on::before { content: ''; position: absolute; left: -22px; top: 50%; width: 11px; height: 3px; margin-top: -1px; background: #ff7aa8; } #start .mn button { position: relative; } #start .mn small { display: block; font: 400 14.5px/1.4 var(--sans); color: rgba(255,255,255,.7); } #start .mn .warn { font-size: 15.5px; color: #fff; max-width: 420px; padding: 6px 0 4px; line-height: 1.4; }
`;

export class StartScreen {
  constructor(game) {
    this.g = game; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); this.t = 0; this.sel = 0;
    addEventListener('keydown', (e) => { if (!this.on || game.hud.open !== 'start' || e.repeat) return; const L = this.items || []; if (e.code === 'ArrowDown' || e.code === 'KeyS') this.pick((this.sel + 1) % L.length); else if (e.code === 'ArrowUp' || e.code === 'KeyW') this.pick((this.sel + L.length - 1) % L.length); else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyE') { e.preventDefault(); if (L[this.sel]) L[this.sel].b.click(); } });
  }
  open() {
    const g = this.g, P = g.player.pos; this.on = true; document.body.classList.add('title'); g.hud.show('start'); this.menu();
    // over the roofs, turned to where the city is
    const S = g.story, first = !S.begun && !S.st.free; if (first) { g.tod.hours = 4.4; g.weather.auto = false; g.weather.set('rain', true); }
    this.eye = this.spot(P.x, P.z); g.envT = 99; g.lightT = 0;
  }
  // a place in the air near (x, z) with a wide view
  spot(x, z) { const c = this.g.collision; let top = c.baseHeight(x, z); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 6 + i * 1.7, y = c.groundAt(x + sin(a) * r, z + cos(a) * r, 400); if (isFinite(y)) top = Math.max(top, Math.min(y, c.baseHeight(x, z) + 70)); } const yaw = Math.atan2(100 - x, -300 - z) + PI; return { x, y: top + 13, z, yaw, k: 0 }; }
  menu(ask) {
    const g = this.g, S = g.story, el = $('start'), begun = S.begun || S.st.free || S.st.ended, L = ask ? [['Yes, start again', () => this.go(true)], ['No', () => this.menu()]] : [...(begun ? [['Continue', () => this.go(false), S.where()], ['New game', () => this.menu(true)]] : [['Start', () => this.go(false)]]), ['Settings', () => g.hud.show('settings')], ['Controls', () => g.hud.show('controls')]];
    el.innerHTML = '<h1><span>Tokyo</span><span>Nights</span></h1><div class="jp2 jp">東京ナイツ</div><div class="mn">' + (ask ? '<div class="warn">The story starts from the beginning. Your money, your clothes, your cars and your flat stay yours.</div>' : '') + L.map(([t, , s], i) => '<button data-i="' + i + '">' + t + (s ? '<small>' + s.replace(/</g, '&lt;') + '</small>' : '') + '</button>').join('') + '</div>'; this.items = [...el.querySelectorAll('.mn button')].map((b, i) => { b.onclick = () => L[i][1](); b.onmouseenter = () => this.pick(i); return { b }; }); this.pick(0);
  }
  pick(i) { this.sel = i; this.items.forEach((q, k) => q.b.classList.toggle('on', k === i)); }
  go(fresh) {
    if (!this.on || this.leaving) return; this.leaving = true; const g = this.g, S = g.story, first = fresh || (!S.begun && !S.st.free && !S.st.ended); if (fresh) { S.reset(); if (g.traffic.drive) g.traffic.leave(); if (g.cycles) g.cycles.reset(); if (g.interiors.seated) g.interiors.standUp(g.player); } g.audio.start(); g.audio.setVolume(g.settings.volume); g.input.requestLock(true);
    S.ui.black(true, first ? 1.6 : 0.7); setTimeout(() => { this.on = false; this.leaving = false; this.eye = null; g.player.shot = null; document.body.classList.remove('title'); g.begin(); S.start(); }, first ? 1700 : 800);
  }
  // the camera: a slow turn over the roofs
  hold(dt, cam) { const e = this.eye; if (!this.on || !e) return false; const y = e.yaw + 0.32 * sin(this.t * 0.045); cam.up.set(0, 1, 0); cam.position.set(e.x + 2 * sin(this.t * 0.05), e.y + 1.2 * sin(this.t * 0.07), e.z); cam.rotation.set(-0.16, y, 0, 'YXZ'); if (cam.fov !== 48) { cam.fov = 48; cam.updateProjectionMatrix(); } return true; }
  update(dt) { if (!this.on) return; this.t += dt; const P = this.g.player; if (P.shot !== this) P.shot = this; }
}
