// The railways, the underground, the trams and the buses on the map: one style for all of them,
// drawn live, so their width on the screen stays the same at every zoom.
//
// A line is resampled every STEP metres and smoothed. Where several of them share a corridor they
// are laid side by side in the order they really lie in, as on a printed network plan: every sample
// keeps the way to the middle of its corridor and how far beside it this line runs (in pixels). Seen from far
// away the lines follow the corridor, close up they are where the tracks are.

export const KIND = {
  rail: { w: 4.4, layer: 'station', from: 0, name: 'Train' },
  metro: { w: 3.2, layer: 'metro', from: 0, name: 'Underground' },
  tram: { w: 2.2, layer: 'tram', from: 0.3, name: 'Tram' },
  bus: { w: 1.6, layer: 'bus', from: 0.3, name: 'Bus' },
};
const ORDER = ['bus', 'tram', 'metro', 'rail'];
const STEP = 12, REACH = 34, GAP = 1.5, HALO = 'rgba(16,15,12,0.92)';
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// evenly spaced points along a polyline [[x, z], ...]
function even(pts, closed) {
  const P = closed ? [...pts, pts[0]] : pts, X = [], Z = []; let left = 0;
  for (let i = 1; i < P.length; i++) {
    const [ax, az] = P[i - 1], [bx, bz] = P[i], d = Math.hypot(bx - ax, bz - az); if (d < 1e-6) continue;
    for (; left < d; left += STEP) { X.push(ax + ((bx - ax) * left) / d); Z.push(az + ((bz - az) * left) / d); }
    left -= d;
  }
  if (!closed) { const e = P[P.length - 1]; X.push(e[0]); Z.push(e[1]); }
  return [Float32Array.from(X), Float32Array.from(Z)];
}
// a running mean with soft edges; the ends of an open line stay where they are
function soften(A, r, closed) {
  const n = A.length, out = new Float32Array(n), K = []; for (let k = -r; k <= r; k++) K.push(Math.exp((-2 * k * k) / (r * r)));
  for (let i = 0; i < n; i++) {
    const m = closed ? r : Math.min(r, i, n - 1 - i); let s = 0, w = 0;
    for (let k = -m; k <= m; k++) { const q = K[k + r]; s += A[closed ? (i + k + n) % n : i + k] * q; w += q; }
    out[i] = s / w;
  }
  return out;
}

// the same for the way beside the line: here the ends of an open line follow their neighbours
function level(A, r, closed) {
  const n = A.length, out = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0, w = 0; for (let k = -r; k <= r; k++) { const q = Math.exp((-2 * k * k) / (r * r)), j = i + k; s += A[closed ? (j + n) % n : Math.min(n - 1, Math.max(0, j))] * q; w += q; } out[i] = s / w; }
  return out;
}

export class MapLines {
  constructor(city) {
    const L = this.list = [], add = (kind, name, color, pts, closed = false, code = '') => { if (pts.length > 1) L.push({ i: L.length, kind, name, code, color, closed, K: KIND[kind], raw: pts }); };
    const path = (P, step) => { const o = []; for (let i = 0; i < P.n; i += step) o.push([P.x[i], P.z[i]]); if (!P.closed) o.push([P.x[P.n - 1], P.z[P.n - 1]]); return o; };
    add('rail', 'Loop Line', '#6abf3a', city.rail.pts, true);
    // (the goods line carries nobody: it is part of the ground)
    for (const l of city.lines) if (!/Freight/.test(l.name)) add('rail', l.name, l.color || '#e8803a', l.pts);
    for (const l of city.metro ? city.metro.lines : []) add('metro', l.name, l.color, l.way.pts, false, l.code);
    for (const t of city.tram ? city.tram.tracks : []) if (t.from === undefined) add('tram', 'Tram ' + t.line.code, t.line.color, path(t.path, 4), !!t.path.closed);
    for (const r of (city.transit && city.transit.buses) || []) add('bus', r.name, r.color, path(r.path, 4), true, r.code);
    for (const l of L) {
      const [X, Z] = even(l.raw, l.closed); l.raw = null;
      l.n = X.length; l.x = soften(X, 3, l.closed); l.z = soften(Z, 3, l.closed);
      l.dx = new Float32Array(l.n); l.dz = new Float32Array(l.n);
      for (let i = 0; i < l.n; i++) { const [a, b] = l.closed ? [(i + l.n - 2) % l.n, (i + 2) % l.n] : [Math.max(0, i - 2), Math.min(l.n - 1, i + 2)], x = l.x[b] - l.x[a], z = l.z[b] - l.z[a], d = Math.hypot(x, z) || 1; l.dx[i] = x / d; l.dz[i] = z / d; }
    }
    this.bundle();
  }

  // who runs beside whom: the middle of the corridor (cx, cz) and the place in it (ox, oz)
  bundle() {
    const L = this.list, G = new Map(), key = (x, z) => Math.floor(x / 40) * 4096 + Math.floor(z / 40);
    for (const l of L) for (let i = 0; i < l.n; i++) { const k = key(l.x[i], l.z[i]); if (!G.has(k)) G.set(k, []); G.get(k).push(l.i, i); }
    for (const l of L) {
      const n = l.n, cx = new Float32Array(n), cz = new Float32Array(n), ox = new Float32Array(n), oz = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = l.x[i], z = l.z[i], near = new Map(); let twin = null, td = 16;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
          const C = G.get(key(x + a * 40, z + b * 40)); if (!C) continue;
          for (let k = 0; k < C.length; k += 2) {
            const m = L[C[k]], j = C[k + 1], d = Math.hypot(m.x[j] - x, m.z[j] - z); if (d > REACH || Math.abs(m.dx[j] * l.dx[i] + m.dz[j] * l.dz[i]) < 0.94) continue;
            // the way back of the same line in the same street: one line in its middle
            if (m === l) { if (m.dx[j] * l.dx[i] + m.dz[j] * l.dz[i] < 0 && d < td) { td = d; twin = j; } continue; }
            const e = near.get(m.i); if (!e || d < e.d) near.set(m.i, { d, j });
          }
        }
        let px = x, pz = z; if (twin !== null) { px = (x + l.x[twin]) / 2; pz = (z + l.z[twin]) / 2; }
        if (!near.size) { cx[i] = px - x; cz[i] = pz - z; continue; }
        near.set(l.i, { d: 0, j: i });
        const ref = Math.min(...near.keys()), R = L[ref], r = near.get(ref).j, nx = -R.dz[r], nz = R.dx[r];
        const M = [...near].map(([m, e]) => ({ m, w: L[m].K.w, at: (L[m].x[e.j] - R.x[r]) * nx + (L[m].z[e.j] - R.z[r]) * nz })).sort((a, b) => a.at - b.at || a.m - b.m);
        let sum = 0, mine = 0, mid = 0; for (const q of M) { if (q.m === l.i) mine = sum + q.w / 2; sum += q.w + GAP; mid += q.at / M.length; } mine -= (sum - GAP) / 2;
        const own = (x - R.x[r]) * nx + (z - R.z[r]) * nz; cx[i] = nx * (mid - own); cz[i] = nz * (mid - own); ox[i] = nx * mine; oz[i] = nz * mine;
      }
      // (lines that only cross or touch for a moment do not run together)
      for (let i = 0, k; i < n; i = k) { const on = ox[i] !== 0 || oz[i] !== 0; for (k = i + 1; k < n && (ox[k] !== 0 || oz[k] !== 0) === on; k++); if (on && k - i < 9) for (let j = i; j < k; j++) cx[j] = cz[j] = ox[j] = oz[j] = 0; }
      l.cx = level(cx, 9, l.closed); l.cz = level(cz, 9, l.closed); l.ox = level(ox, 9, l.closed); l.oz = level(oz, 9, l.closed);
    }
  }

  // where sample i of line l is on the screen: at: world to screen; f: how much it follows the
  // corridor; w: the scale of the widths; turn: [cos, sin] of a turned map
  spot(l, i, at, f, w, turn) {
    const p = at(l.x[i] + l.cx[i] * f, l.z[i] + l.cz[i] * f), a = l.ox[i] * w, b = l.oz[i] * w;
    if (turn) { p[0] += a * turn[0] - b * turn[1]; p[1] += a * turn[1] + b * turn[0]; } else { p[0] += a; p[1] += b; } return p;
  }
  follow(zoom) { return 1 - sstep(1.1, 2.2, zoom); }

  // o: { at, zoom (as on the big map), w (scale of the widths), x, z, r (what is in view), on (layer
  // shown?), turn, focus (a set of line numbers: the others step back), cells (called with every point) }
  draw(c, o) {
    const f = this.follow(o.zoom), thick = 0.82 + 0.5 * sstep(0.3, 1.6, o.zoom), show = [];
    for (const l of this.list) {
      if (!o.on(l.K.layer) || (o.zoom < l.K.from && !(o.focus && o.focus.has(l.i)))) continue;
      const P = new Path2D(); let pen = false, any = false;
      for (let k = 0; k <= l.n; k++) {
        if (k === l.n && !l.closed) break; const i = k % l.n;
        if (Math.abs(l.x[i] - o.x) > o.r || Math.abs(l.z[i] - o.z) > o.r) { pen = false; continue; }
        const [x, y] = this.spot(l, i, o.at, f, o.w, o.turn); if (pen) { P.lineTo(x, y); any = true; } else { P.moveTo(x, y); pen = true; } if (o.cells) o.cells(x, y);
      }
      if (any) show.push([l, P]);
    }
    show.sort((a, b) => ORDER.indexOf(a[0].kind) - ORDER.indexOf(b[0].kind));
    c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = HALO;
    for (const [l, P] of show) { c.lineWidth = (l.K.w * thick + 2.6) * o.w; c.stroke(P); }
    for (const [l, P] of show) { c.globalAlpha = o.focus && !o.focus.has(l.i) ? 0.22 : 1; c.strokeStyle = l.color; c.lineWidth = l.K.w * thick * o.w; c.stroke(P); }
    c.restore();
  }

  // the lines of one kind (and name) at a place: [line, sample] of each
  hook(kind, names, x, z) {
    const out = [];
    for (const l of this.list) {
      if (l.kind !== kind || (names && !names.includes(l.name))) continue; let b = -1, bd = 90 * 90;
      for (let i = 0; i < l.n; i++) { const d = (l.x[i] - x) ** 2 + (l.z[i] - z) ** 2; if (d < bd) { bd = d; b = i; } } if (b >= 0) out.push([l.i, b]);
    }
    return out;
  }
  // the middle of a place's lines on the screen
  mid(hooks, at, zoom, w, turn) {
    const f = this.follow(zoom); let x = 0, y = 0; for (const [l, i] of hooks) { const p = this.spot(this.list[l], i, at, f, w, turn); x += p[0]; y += p[1]; } return [x / hooks.length, y / hooks.length];
  }
}
