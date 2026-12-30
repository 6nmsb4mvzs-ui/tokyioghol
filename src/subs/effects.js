// The effect stack: every substance taken is an instance with its own envelope (a delay, a
// rise, a sustain with slow swells, a fade) and strength (its dose, less what tolerance takes
// off). Each frame the instances' profiles are blended into one set of parameters, by rules
// per parameter (sums, maxima, weighted averages), with extra intensity where effects overlap
// (synergy), group limits (so stacked distortions or stacked blurs never make the view
// unreadable) and hard clamps (so movement and the camera always stay usable).
//
// Nothing here touches the renderer, the audio graph or the player: the result (out) is read by
// the perception layers and the movement code, and it returns to neutral on its own as the
// instances fade. Nothing is saved: a reload starts sober.
import { SUB, total } from './defs.js';
import { FEEL } from '../story/feel.js';

// name: [rule, neutral, min, max]
//   add  - weighted sum of the instances' values
//   max  - the largest weighted value
//   avg  - average of the instances' values, weighted by strength x priority (neutral if none)
//   col  - a colour, averaged like avg; its strength comes from the matching *Amt / *Mul value
export const PARAMS = {
  // ---- the view (grade + perception pass)
  sat: ['add', 0, -0.85, 1.4], hue: ['add', 0, -3.2, 3.2], hueAmp: ['add', 0, 0, 3.2], hueRate: ['avg', 0.2, 0, 2], hueSpace: ['avg', 0.5, 0, 2],
  contrast: ['add', 0, -0.5, 0.8], bright: ['add', 0, -0.35, 0.35], warm: ['add', 0, -1, 1], tint: ['col', '#ffffff'], tintAmt: ['add', 0, 0, 0.8],
  ca: ['add', 0, 0, 0.022], prism: ['add', 0, 0, 1.2],
  warp: ['add', 0, 0, 1.2], warpScale: ['avg', 6, 1, 14], breathe: ['add', 0, 0, 1.2], drip: ['add', 0, 0, 1], swirl: ['add', 0, 0, 1],
  kaleido: ['max', 0, 0, 0.85], kSeg: ['avg', 6, 3, 12], ripple: ['add', 0, 0, 1.2],
  blur: ['add', 0, 0, 1], tunnel: ['add', 0, 0, 0.9], ghost: ['add', 0, 0, 0.8], ghostOff: ['avg', 0.012, 0.002, 0.03],
  sharpen: ['add', 0, 0, 1], jitter: ['add', 0, 0, 1], fractal: ['add', 0, 0, 1], cells: ['add', 0, 0, 1], moire: ['add', 0, 0, 1], edge: ['add', 0, 0, 1],
  trails: ['max', 0, 0, 0.9], trailTime: ['avg', 0.25, 0.05, 0.8], lightResp: ['add', 0, 0, 1.2], pulse: ['add', 0, 0, 1],
  bloom: ['add', 0, 0, 1.2], bloomThr: ['add', 0, -0.6, 0], vignette: ['add', 0, -0.2, 0.6], grain: ['add', 0, 0, 0.12],
  // ---- the world (shader uniforms shared by the city's materials)
  wHue: ['add', 0, 0, 1], wHueRate: ['avg', 0.3, 0, 2], wNeon: ['add', 0, -0.4, 0.8], wHalo: ['add', 0, -0.3, 1.2], wBuild: ['add', 0, 0, 0.7],
  wBreath: ['add', 0, 0, 0.5], wPulse: ['add', 0, 0, 0.8], wRefl: ['add', 0, 0, 1], fogMul: ['add', 0, -0.5, 2.5], fogTint: ['col', '#ffffff'],
  // ---- the camera (applied around the render only)
  fov: ['add', 0, -10, 12], fovBreath: ['add', 0, 0, 6], sway: ['add', 0, 0, 1], roll: ['add', 0, 0, 1], camLag: ['add', 0, 0, 0.85], shake: ['add', 0, 0, 1],
  // ---- sound
  muffle: ['add', 0, 0, 0.85], thin: ['add', 0, 0, 0.8], reverb: ['add', 0, 0, 1], delay: ['add', 0, 0, 0.7], delayTime: ['avg', 0.32, 0.05, 1.2],
  delayFb: ['avg', 0.35, 0, 0.75], pitch: ['add', 0, -0.22, 0.22], vibrato: ['add', 0, 0, 1], vibRate: ['avg', 3, 0.1, 8], tremolo: ['add', 0, 0, 0.8],
  tremRate: ['avg', 4, 0.5, 12], drive: ['add', 0, 0, 1], width: ['add', 0, 0, 1], pan: ['add', 0, 0, 0.9], panRate: ['avg', 0.15, 0.01, 1],
  distance: ['add', 0, 0, 1], amb: ['add', 0, -0.7, 1], ambSwell: ['add', 0, 0, 1], heart: ['add', 0, 0, 1], heartRate: ['avg', 1.2, 0.8, 2.6],
  // ---- movement and the interface (kept in narrow ranges: the controls must stay usable)
  speed: ['add', 0, -0.25, 0.22], accel: ['add', 0, -0.45, 0.4], turn: ['add', 0, -0.45, 0.35], stamina: ['add', 0, -1, 2],
  inLag: ['add', 0, 0, 0.12], stagger: ['add', 0, 0, 1], jaw: ['max', 0, 0, 1], hud: ['add', 0, 0, 1],
};
const KEYS = Object.keys(PARAMS);
// which profile section a parameter lives in (for the synergy: it lifts perception, not control)
const SECTION = {};
for (const k of KEYS) SECTION[k] = 'visual';
for (const k of ['wHue', 'wHueRate', 'wNeon', 'wHalo', 'wBuild', 'wBreath', 'wPulse', 'wRefl', 'fogMul', 'fogTint']) SECTION[k] = 'world';
for (const k of ['fov', 'fovBreath', 'sway', 'roll', 'camLag', 'shake']) SECTION[k] = 'camera';
for (const k of ['muffle', 'thin', 'reverb', 'delay', 'delayTime', 'delayFb', 'pitch', 'vibrato', 'vibRate', 'tremolo', 'tremRate', 'drive', 'width', 'pan', 'panRate', 'distance', 'amb', 'ambSwell', 'heart', 'heartRate']) SECTION[k] = 'audio';
for (const k of ['speed', 'accel', 'turn', 'stamina', 'inLag', 'stagger', 'jaw', 'hud']) SECTION[k] = 'play';
// groups whose combined amount is limited: distortions, things that hide the view, camera motion
const GROUPS = [
  { keys: ['warp', 'drip', 'swirl', 'breathe', 'kaleido', 'ripple'], cap: 2.0 },
  { keys: ['blur', 'tunnel', 'ghost'], cap: 1.2 },
  { keys: ['fractal', 'cells', 'moire', 'edge'], cap: 1.3 },
  { keys: ['sway', 'roll', 'shake', 'camLag'], cap: 1.4 },
  // glare: what makes lights bigger and brighter (the night washes out to white past this)
  { keys: ['bloom', 'lightResp'], cap: 1.0 },
  { keys: ['wNeon', 'wHalo'], cap: 1.6 },
];
const RANK = { latent: 0, onset: 1, rise: 2, peak: 3, fade: 4, end: 5 };
// which wave speaks for a substance taken more than once: one at its peak, else one coming up
const PREF = { peak: 0, rise: 1, onset: 2, latent: 3, fade: 4, end: 5 };
const SYN_DEFAULT = 0.2;   // two perception-heavy effects at once: a little stronger than the sum
const SYN_MAX = 1.6;

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hexRGB = (h) => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
// the strength of a substance from the sum of its waves (diminishing, capped)
const strength = (d, w) => Math.min(d.stack.max || 1.5, Math.pow(w, 0.8));
// does a definition change perception much (for synergy)?
const heavy = (d) => d.cat === 'psychedelic' || d.cat === 'cannabis' || d.cat === 'dissociative' || d.cat === 'empathogen';

export class EffectStack {
  constructor() {
    this.list = [];          // live instances
    this.tol = {};           // tolerance per substance (decays over time)
    this.agg = {};           // per substance: { phase, said, w, after } over all its waves
    this.events = [];        // { type: 'onset'|'rise'|'peak'|'fade'|'end', id } for the HUD notes
    this.out = {};
    this.colors = {};
    for (const k of KEYS) {
      const p = PARAMS[k];
      if (p[0] === 'col') { this.colors[k] = hexRGB(p[1]); this.out[k] = this.colors[k].slice(); } else this.out[k] = p[1];
    }
    this.level = 0;          // overall strength (0 sober), for the layers to switch themselves off
    this.visual = 0;         // perception strength (the view's pass is skipped at 0)
    this.audible = 0;        // sound strength (the audio chain is bypassed at 0)
    this._acc = {}; this._w = {}; this._col = {};
  }

  // take some of a substance (amount 1 = one standard use; a drag is a fraction). Every dose is
  // a wave of its own, with its own delay and rise: taking more while it lasts brings a second
  // wave in after the usual wait instead of jumping back to full strength. Waves of the same
  // substance add up to its cap (stack.max); tolerance makes each new one weaker.
  dose(id, amount = 1) {
    const d = SUB[id];
    if (!d || amount <= 0) return null;
    // tolerance: its own, and some of what a related drug has built (stack.cross)
    const own = this.tol[id] || 0;
    let tol = own;
    const cr = d.stack.cross;
    if (cr) for (const k in cr) tol += (this.tol[k] || 0) * cr[k];
    const eff = amount / (1 + tol);
    this.tol[id] = own + amount * (d.stack.tol || 0);
    const I = { id, d, t: 0, dose: Math.min(d.stack.max || 1.5, eff), w: 0, phase: 'latent' };
    this.list.push(I);
    if (!this.agg[id]) this.agg[id] = { phase: 'latent', said: -1, w: 0, after: false };
    return I;
  }

  // the envelope of an instance at its time t (0..1, before the dose scale)
  env(I) {
    const T = I.d.time, t = I.t;
    const a = T.delay, b = a + T.rise, c = b + T.sustain, e = c + T.fade;
    if (t < a) return 0;
    if (t < b) return sstep(0, 1, (t - a) / T.rise);
    if (t < c) {
      // slow swells while it lasts (psychedelics come in waves), eased in and out
      if (T.waves) { const [amp, per] = T.waves, k = sstep(b, b + per * 0.5, t) * sstep(c, c - per * 0.5, t); return 1 - amp * k * (0.5 - 0.5 * Math.cos(((t - b) / per) * Math.PI * 2)); }
      return 1;
    }
    if (t < e) {
      const u = (t - c) / T.fade;
      // 'tail': most of it goes in the first half, the rest lingers
      return 1 - sstep(0, 1, I.d.fade === 'tail' ? Math.pow(u, 0.6) : u);
    }
    return 0;
  }

  // dt: seconds of play; min: the minutes that went by on the clock of the game in them
  update(dt, min = dt) {
    // tolerance wears off (halving every ten hours)
    const tk = Math.pow(0.5, min / 600);
    for (const id in this.tol) { this.tol[id] *= tk; if (this.tol[id] < 1e-3) delete this.tol[id]; }
    for (let i = this.list.length - 1; i >= 0; i--) {
      const I = this.list[i], d = I.d, T = d.time;
      I.t += min;
      const a = T.delay, b = a + T.rise, c = b + T.sustain;
      const target = this.env(I) * I.dose;
      // never a jump: the strength follows the envelope with a short lag
      I.w += (target - I.w) * (1 - Math.exp(-dt * 1.4));
      if (Math.abs(I.w - target) < 1e-4) I.w = target;
      I.phase = I.t < a ? 'latent' : I.t < a + T.rise * 0.5 ? 'onset' : I.t < b ? 'rise' : I.t < c ? 'peak' : I.t < total(d) ? 'fade' : 'end';
      if (I.phase === 'end' && I.w < 0.002) this.list.splice(i, 1);
    }
    // per substance: one phase for all its waves (the newest rising wave, else any at its peak,
    // else fading); the notes only move forward until it has completely worn off
    for (const id in this.agg) {
      const A = this.agg[id];
      let ph = null, w = 0;
      for (const I of this.list) {
        if (I.id !== id) continue;
        w += I.w;
        if (ph === null || PREF[I.phase] < PREF[ph]) ph = I.phase;
      }
      A.w = w;
      if (ph === null) {
        if (A.said >= RANK.onset) this.events.push({ type: 'end', id });
        delete this.agg[id];
        continue;
      }
      A.phase = ph;
      const r = RANK[ph];
      if (r > A.said && r >= RANK.onset && r <= RANK.fade) {
        // something joined past its start (after a time skip) still announces itself
        if (A.said < RANK.onset && r > RANK.onset) this.events.push({ type: 'onset', id });
        A.said = r; this.events.push({ type: ph, id });
      }
      // the aftereffect starts when the last wave begins to fade
      const d = SUB[id];
      if (ph === 'fade' && d.after && !A.after) { A.after = true; this.dose(d.after.id, (d.after.dose || 1) * Math.min(1, w)); }
      if (r < RANK.fade) A.after = false;
    }
    this.blend();
  }

  // jump ahead by minutes of the game: the envelopes move on, the strengths still ease over
  skip(min) {
    // an aftereffect whose start (the last wave of what causes it beginning to fade) falls in
    // the skipped time begins then, so it is as far along as it would have been
    const late = {}, amt = {};
    for (const I of this.list) {
      const d = SUB[I.id], A = this.agg[I.id];
      if (!d.after || !A || A.after) continue;
      const over = I.t + min - (d.time.delay + d.time.rise + d.time.sustain);
      late[I.id] = Math.min(late[I.id] === undefined ? Infinity : late[I.id], over);
      amt[I.id] = (amt[I.id] || 0) + I.dose;
    }
    for (const I of this.list) I.t += min;
    for (const id in late) {
      if (late[id] < 0) continue;
      const d = SUB[id], A = this.agg[id];
      A.after = true;
      const W = this.dose(d.after.id, (d.after.dose || 1) * Math.min(1, amt[id]));
      if (W) W.t = late[id];
    }
    const tk = Math.pow(0.5, min / 600);
    for (const id in this.tol) this.tol[id] *= tk;
  }

  // what was taken is over, without a word; the tolerance stays
  sober() { this.list.length = 0; this.agg = {}; }
  // all of it gone at once (a new game, the test harness); the outputs ease back through blend()
  clear() { this.list.length = 0; this.tol = {}; this.agg = {}; this.blend(); }

  blend() {
    const L = this.list, out = this.out, acc = this._acc, wsum = this._w, col = this._col;
    // synergy: overlapping perception-heavy effects lift each other (per substance, over all
    // its waves)
    let syn = 1;
    const ids = Object.keys(this.agg);
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const A = SUB[ids[i]], B = SUB[ids[j]];
        const k = (A.stack.syn && A.stack.syn[B.id]) ?? (B.stack.syn && B.stack.syn[A.id]) ?? (heavy(A) && heavy(B) ? SYN_DEFAULT : 0);
        syn += k * Math.min(1, strength(A, this.agg[A.id].w)) * Math.min(1, strength(B, this.agg[B.id].w));
      }
    }
    syn = Math.min(SYN_MAX, syn);
    this.syn = syn;
    let level = 0, visual = 0, audible = 0;
    for (const k of KEYS) { acc[k] = 0; wsum[k] = 0; }
    for (const k in col) { col[k][0] = col[k][1] = col[k][2] = 0; }
    const mix = (d, w, pr) => {
      level += w;
      if (d.visual && Object.keys(d.visual).length) visual += w;
      if (d.audio && Object.keys(d.audio).length) audible += w;
      for (const sec of ['visual', 'world', 'camera', 'audio', 'play']) {
        const S = d[sec];
        if (!S) continue;
        for (const k in S) {
          const p = PARAMS[k];
          if (!p) continue;
          const v = S[k];
          if (p[0] === 'add') acc[k] += v * w;
          else if (p[0] === 'max') acc[k] = Math.max(acc[k], v * w);
          else if (p[0] === 'avg') { acc[k] += v * w * pr; wsum[k] += w * pr; }
          else if (p[0] === 'col') {
            const c = col[k] || (col[k] = [0, 0, 0]), rgb = d._rgb || (d._rgb = {}), cc = rgb[k] || (rgb[k] = hexRGB(v));
            const ww = w * pr; c[0] += cc[0] * ww; c[1] += cc[1] * ww; c[2] += cc[2] * ww; wsum[k] += ww;
          }
        }
      }
    };
    for (const I of L) {
      const d = I.d, pr = d.stack.priority || 1, A = this.agg[I.id];
      // the waves of one substance add up with diminishing returns, never past its cap
      const w = A && A.w > 1e-6 ? I.w * (strength(d, A.w) / A.w) : I.w;
      if (w >= 1e-4) mix(d, w, pr);
    }
    // what the story does to one's senses
    const F = this.story;
    if (F && F.v > 1e-3 && FEEL[F.k]) mix(FEEL[F.k], F.v, 1);
    for (const k of KEYS) {
      const p = PARAMS[k], rule = p[0];
      if (rule === 'col') {
        const o = out[k], c = col[k];
        if (wsum[k] > 1e-5 && c) { o[0] = c[0] / wsum[k]; o[1] = c[1] / wsum[k]; o[2] = c[2] / wsum[k]; } else { const n = this.colors[k]; o[0] = n[0]; o[1] = n[1]; o[2] = n[2]; }
        continue;
      }
      let v;
      if (rule === 'avg') {
        // the neutral value while nothing sets it; eased toward the average as strengths grow
        const n = p[1];
        v = wsum[k] > 1e-5 ? n + (acc[k] / wsum[k] - n) * Math.min(1, wsum[k] * 4) : n;
      } else {
        v = acc[k];
        const s = SECTION[k];
        if (syn > 1 && (s === 'visual' || s === 'world' || s === 'audio')) v *= syn;
      }
      out[k] = clamp(v, p[2], p[3]);
    }
    // group limits
    for (const G of GROUPS) {
      let sum = 0;
      for (const k of G.keys) sum += Math.abs(out[k]);
      if (sum > G.cap) { const f = G.cap / sum; for (const k of G.keys) out[k] *= f; }
    }
    this.level = level; this.visual = Math.min(2, visual * syn); this.audible = Math.min(2, audible * syn);
  }

  // what is active, for the HUD: [{ id, name, cat, w, phase, left }] (one entry per substance)
  active() {
    const r = [];
    for (const id in this.agg) {
      const A = this.agg[id], d = SUB[id];
      if (d.hidden && id !== 'crash') continue;
      // how long until the last wave is gone
      let left = 0;
      for (const I of this.list) if (I.id === id) left = Math.max(left, total(d) - I.t);
      r.push({ id, name: d.name, cat: d.cat, w: strength(d, A.w), phase: A.phase, left });
    }
    return r;
  }
  has(id) { return !!this.agg[id]; }
  weight(id) { const A = this.agg[id]; return A ? strength(SUB[id], A.w) : 0; }
}
