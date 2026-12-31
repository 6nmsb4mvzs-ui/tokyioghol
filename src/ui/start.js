// The screen one starts from: the city as it is right now, seen from over the roofs, and the way in.
// Go on where one left off, or begin at the beginning.

const $ = (id) => document.getElementById(id), { sin, cos, PI } = Math;

export class StartScreen {
  constructor(game) {
    this.g = game; this.t = 0; this.sel = 0;
    addEventListener('keydown', (e) => { if (!this.on || game.hud.open !== 'start' || e.repeat) return; const L = this.items || []; if (e.code === 'ArrowDown' || e.code === 'KeyS') this.pick((this.sel + 1) % L.length); else if (e.code === 'ArrowUp' || e.code === 'KeyW') this.pick((this.sel + L.length - 1) % L.length); else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyE') { e.preventDefault(); if (L[this.sel]) L[this.sel].b.click(); } });
  }
  open() {
    const g = this.g, P = g.player.pos; this.on = true; document.body.classList.add('title'); g.hud.show('start'); this.menu();
    // over the roofs, turned to where the city is
    const S = g.story, first = !S.begun && !S.st.free; if (first) { g.tod.hours = 4.4; g.weather.lend('rain', g.tod); }
    this.eye = this.spot(P.x, P.z); g.envT = 99; g.lightT = 0;
  }
  // a place in the air near (x, z) with a wide view
  spot(x, z) { const c = this.g.collision; let top = c.baseHeight(x, z); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 6 + i * 1.7, y = c.groundAt(x + sin(a) * r, z + cos(a) * r, 400); if (isFinite(y)) top = Math.max(top, Math.min(y, c.baseHeight(x, z) + 70)); } const yaw = Math.atan2(100 - x, -300 - z) + PI; return { x, y: top + 13, z, yaw, k: 0 }; }
  menu(ask) {
    const g = this.g, S = g.story, el = $('start'), begun = S.begun || S.st.free || S.st.ended, L = ask ? [['Start over', () => this.go(true)], ['Back', () => this.menu()]] : [...(begun ? [['Continue', () => this.go(false), S.where()], ['New game', () => this.menu(true)]] : [['Start', () => this.go(false)]]), ['Settings', () => g.hud.show('settings')], ['Controls', () => g.hud.show('controls')]];
    el.innerHTML = '<h1><span>Tokyo</span><span>Nights</span></h1><div class="mn">' + (ask ? '<p>The story starts over. You keep your money, clothes, cars and flat.</p>' : '') + L.map(([t, , s], i) => '<button data-i="' + i + '">' + t + (s ? '<small>' + s.replace(/</g, '&lt;') + '</small>' : '') + '</button>').join('') + '</div>'; this.items = [...el.querySelectorAll('.mn button')].map((b, i) => { b.onclick = () => L[i][1](); b.onmouseenter = () => this.pick(i); return { b }; }); this.pick(0);
  }
  pick(i) { this.sel = i; this.items.forEach((q, k) => q.b.classList.toggle('on', k === i)); }
  go(fresh) {
    if (!this.on || this.leaving) return; this.leaving = true; const g = this.g, S = g.story, first = fresh || (!S.begun && !S.st.free && !S.st.ended); if (fresh) { S.reset(); g.keep.fresh(); if (g.traffic.drive) g.traffic.leave(); if (g.cycles) g.cycles.reset(); if (g.interiors.seated) g.interiors.standUp(g.player); } g.audio.start(); g.audio.setVolume(g.settings.volume); g.input.requestLock(true);
    S.ui.black(true, first ? 1.6 : 0.7); setTimeout(() => { this.on = false; this.leaving = false; this.eye = null; g.player.shot = null; document.body.classList.remove('title'); g.begin(); S.start(); }, first ? 1700 : 800);
  }
  // the camera: a slow turn over the roofs
  hold(dt, cam) { const e = this.eye; if (!this.on || !e) return false; const y = e.yaw + 0.32 * sin(this.t * 0.045); cam.up.set(0, 1, 0); cam.position.set(e.x + 2 * sin(this.t * 0.05), e.y + 1.2 * sin(this.t * 0.07), e.z); cam.rotation.set(-0.16, y, 0, 'YXZ'); if (cam.fov !== 48) { cam.fov = 48; cam.updateProjectionMatrix(); } return true; }
  update(dt) { if (!this.on) return; this.t += dt; const P = this.g.player; if (P.shot !== this) P.shot = this; }
}
