// In-game update notice. The launcher installs updates from GitHub before the game
// starts; this checks while playing and tells the player when a newer build exists.
const REPO = '6nmsb4mvzs-ui/tokyioghol';
const URL = `https://raw.githubusercontent.com/${REPO}/main/version.json`;

export class Updater {
  constructor(hud) {
    this.hud = hud;
    this.local = window.TOKYO_BUILD || { version: 'dev', build: 0 };
    this.remote = null;
    this.dismissed = false;
    const v = document.getElementById('version');
    if (v) v.textContent = `v${this.local.version} (build ${this.local.build})`;
    document.getElementById('upd-close').onclick = () => { this.dismissed = true; document.getElementById('update').classList.remove('show'); };
  }
  start() {
    this.check(false);
    setInterval(() => this.check(false), 10 * 60 * 1000);
  }
  async check(manual) {
    try {
      const r = await fetch(URL + '?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      this.remote = j;
      if ((j.build || 0) > (this.local.build || 0)) this.show(j);
      else if (manual) this.hud.toast(`You're up to date — v${this.local.version}`);
    } catch (e) {
      if (manual) this.hud.toast('Could not reach GitHub to check for updates');
    }
  }
  show(j) {
    if (this.dismissed) return;
    const el = document.getElementById('update');
    document.getElementById('upd-title').textContent = `Update available: v${j.version}`;
    const ul = document.getElementById('upd-notes');
    ul.innerHTML = '';
    for (const n of (j.notes || []).slice(0, 6)) { const li = document.createElement('li'); li.textContent = n; ul.appendChild(li); }
    el.classList.add('show');
  }
}
