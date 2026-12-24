// Keeps the frames steady. When the graphics card cannot keep up, the inner resolution comes down
// a little at a time, and goes up again once there has been room for a while.
//
// Only the time between two frames can be seen from here, never the card's own time. So: frames
// that come late although the game itself was done early are the card's doing (a lower resolution
// helps); frames that are late because the game took long are not (it would not help, and the
// picture stays sharp). The step is fixed, so that the picture never swims from frame to frame.
const N = 45, STEP = 0.1, LOW = 0.6;

export class Pace {
  constructor() {
    this.k = 1; this.on = true;
    this.gap = new Float32Array(N); this.own = new Float32Array(N); this.s = new Float32Array(N);
    this.n = 0; this.rest = 2; this.good = 0; this.wait = 10; this.up = 0; this.bad = 0; this.best = 1000 / 60;
  }
  // the middle value of the last frames
  mid(a) { this.s.set(a); this.s.sort(); return this.s[N >> 1]; }
  // starts again (another preset, another window size, back from a pause)
  reset(k) { if (k !== undefined) this.k = k; this.n = 0; this.rest = 2; this.good = 0; }

  // gap: ms since the last frame, own: ms the game itself needed for it. True: the resolution changed
  frame(gap, own) {
    if (!this.on) return this.k !== 1 ? (this.k = 1, true) : false;
    // (a hitch, a window in the background or a menu says nothing about the card)
    if (gap > 250) { this.reset(); return false; }
    if (this.rest > 0) { this.rest -= gap / 1000; this.n = 0; return false; }
    this.gap[this.n] = gap; this.own[this.n] = own;
    if (++this.n < N) return false;
    this.n = 0;
    const g = this.mid(this.gap), o = this.mid(this.own); this.up += N * g / 1000;
    if (g > 20.5 && o < g * 0.6) {
      this.good = 0;
      // the last step up was too much: only that one back, and the next try waits longer
      const over = this.tried && this.up < 6; if (over) this.wait = Math.min(120, this.wait * 2);
      this.tried = false;
      if (this.k <= LOW + 0.01) return false;
      this.k = Math.max(LOW, this.k - STEP * (g > 30 && !over ? 2 : 1)); this.rest = 0.6; return true;
    }
    if (g < 18.5) {
      this.good += N * g / 1000;
      if (this.k < 1 && this.good >= this.wait) { this.k = Math.min(1, this.k + STEP); this.good = 0; this.up = 0; this.tried = true; this.rest = 0.6; return true; }
    } else this.good = 0;
    return false;
  }
}
