// A route path: a polyline with heights and arc length, sampled by distance along it.
// Vehicles move by a single number (the distance of their front along the path); their
// cars and wheels are placed by sampling the path at fixed distances behind that.

export class Path {
  // pts: flat [x, y, z, x, y, z, ...]; u: optional per-point source parameter (track position
  // along the line the path was built from), used to find stops
  constructor(pts, closed = false, u = null) {
    const n = pts.length / 3;
    this.n = n;
    this.closed = closed;
    this.x = new Float64Array(n); this.y = new Float64Array(n); this.z = new Float64Array(n);
    this.s = new Float64Array(n + (closed ? 1 : 0));
    for (let i = 0; i < n; i++) { this.x[i] = pts[3 * i]; this.y[i] = pts[3 * i + 1]; this.z[i] = pts[3 * i + 2]; }
    for (let i = 1; i < this.s.length; i++) {
      const a = i - 1, b = i % n;
      this.s[i] = this.s[i - 1] + Math.hypot(this.x[b] - this.x[a], this.z[b] - this.z[a]);
    }
    this.total = this.s[this.s.length - 1];
    this.u = u;
    this._k = 0;
  }
  wrap(s) { if (!this.closed) return s; const T = this.total; s %= T; return s < 0 ? s + T : s; }
  // index of the segment holding s (cached: vehicles mostly look near their last sample)
  seg(s) {
    const S = this.s, m = S.length - 1;
    let k = this._k;
    if (k >= m || S[k] > s || S[k + 1] < s) {
      let lo = 0, hi = m;
      while (hi - lo > 1) { const md = (lo + hi) >> 1; if (S[md] <= s) lo = md; else hi = md; }
      k = lo;
    }
    this._k = k;
    return k;
  }
  // position, heading and slope at s: o = { x, y, z, dx, dz, gy } (past the ends of an open
  // path it carries on straight along the end segment)
  at(s, o = {}) {
    s = this.wrap(s);
    const n = this.n;
    let k;
    if (!this.closed && s <= 0) k = 0;
    else if (!this.closed && s >= this.total) k = n - 2;
    else k = this.seg(s);
    const a = k, b = (k + 1) % n;
    const l = this.s[k + 1] - this.s[k] || 1e-6, t = (s - this.s[k]) / l;
    const dx = (this.x[b] - this.x[a]) / l, dz = (this.z[b] - this.z[a]) / l;
    o.x = this.x[a] + (this.x[b] - this.x[a]) * t;
    o.y = this.y[a] + (this.y[b] - this.y[a]) * t;
    o.z = this.z[a] + (this.z[b] - this.z[a]) * t;
    o.dx = dx; o.dz = dz;
    o.gy = (this.y[b] - this.y[a]) / l;
    return o;
  }
  // distance along the path where the source parameter first reaches u (paths built with u[])
  sOfU(u) {
    const U = this.u;
    for (let i = 0; i < U.length - 1; i++) {
      const a = U[i], b = U[i + 1];
      if (Math.abs(b - a) > 20) continue;   // the seam of a closed path
      if ((u - a) * (u - b) <= 0 && a !== b) return this.s[i] + (this.s[i + 1] - this.s[i]) * (u - a) / (b - a);
    }
    return -1;
  }
  // nearest point on the path to (x, z): { s, d } (coarse scan then refine)
  nearest(x, z, step = 4) {
    let bs = 0, bd = Infinity;
    const n = this.n, segs = this.closed ? n : n - 1;
    for (let i = 0; i < segs; i += step) {
      const d = (this.x[i] - x) ** 2 + (this.z[i] - z) ** 2;
      if (d < bd) { bd = d; bs = i; }
    }
    bd = Infinity; let best = 0;
    for (let i = Math.max(0, bs - step - 1); i < Math.min(segs, bs + step + 1); i++) {
      const a = i, b = (i + 1) % n;
      const ex = this.x[b] - this.x[a], ez = this.z[b] - this.z[a], l2 = ex * ex + ez * ez || 1e-9;
      let t = ((x - this.x[a]) * ex + (z - this.z[a]) * ez) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = this.x[a] + ex * t, pz = this.z[a] + ez * t, d = (px - x) ** 2 + (pz - z) ** 2;
      if (d < bd) { bd = d; best = this.s[i] + (this.s[i + 1] - this.s[i]) * t; }
    }
    return { s: best, d: Math.sqrt(bd) };
  }
}
