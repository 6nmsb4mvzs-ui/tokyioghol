// The film behind the start screen and the pause menu: a flight over the city from dawn to night
// (city.mp4, recorded in the game itself; made with tools/film). It has no sound and runs in a loop.
//
// While it covers the whole window the city behind it is not drawn. Where a film cannot be played
// (no file, a browser without the format) nothing changes: the start screen shows the live city
// from over the roofs, the menu the dimmed street.

const FADE = 0.7;                                       // seconds
const WITH = new Set(['start', 'pause', 'settings', 'controls']);

export class CityFilm {
  constructor(game, src = 'city.mp4') {
    this.g = game; this.k = 0; this.ok = false; this.broken = false; this.want = false; this.t = 0;
    const v = this.v = document.createElement('video'); v.id = 'film'; v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true; v.setAttribute('aria-hidden', 'true');
    // (ready: a picture is there and it runs)
    v.addEventListener('playing', () => { this.ok = true; if (!this.want) { v.pause(); v.currentTime = 0; } });
    v.addEventListener('error', () => { this.broken = true; this.ok = false; });
    v.src = src; document.getElementById('hud').before(v); this.play();
  }
  play() { const p = this.v.play(); if (p) p.catch((e) => { if (e.name !== 'AbortError') this.broken = true; }); }
  // the picture of the city is covered completely
  get full() { return this.k >= 1; }
  // each frame: play while a menu wants it, fade in and out
  update(dt) {
    const v = this.v, want = !this.broken && WITH.has(this.g.hud.open);
    if (want !== this.want) { this.want = want; this.t = 1; }
    // (also after the window was away and the browser stopped it)
    if (want && v.paused && (this.t += dt) > 1) { this.t = 0; this.play(); }
    // (the start screen has it at once; it comes softly over the paused street and goes quickly)
    const to = want && this.ok, was = this.k; this.k = to ? Math.min(1, this.k + dt / (this.g.hud.open === 'start' ? 0.05 : FADE)) : Math.max(0, this.k - dt / 0.25);
    if (this.k !== was) { v.style.opacity = this.k * this.k * (3 - 2 * this.k); document.body.classList.toggle('film', this.k > 0); }
    if (!want && this.k === 0 && !v.paused) v.pause();
  }
}
