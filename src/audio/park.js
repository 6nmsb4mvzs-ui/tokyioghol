// Sounds of the big parks: the music of a group on the grass (a guitar, a speaker), clapping,
// balls on hands, boards and nets, chess pieces set down, the nearest fountain or fall and the
// brook beside a path, ducks and geese. All of it comes from where it happens and goes through
// the street's bus, so it is dull indoors.
import { Music } from './music.js';

const rr = (a, b) => a + Math.random() * (b - a);

export class ParkSound {
  constructor(A) {
    this.A = A; const c = A.ctx, pan = (ref) => { const p = c.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = 1.4; p.maxDistance = 300; p.connect(A.outF); return p; };
    this.boxP = pan(4.5); this.box = new Music(A, this.boxP); this.k = 0; this.style = null;
    const run = (f, q, hi, ref) => { const s = c.createBufferSource(); s.buffer = A.noise; s.loop = true; const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const h = c.createBiquadFilter(); h.type = 'lowpass'; h.frequency.value = hi; const g = c.createGain(); g.gain.value = 0; const p = pan(ref); s.connect(b); b.connect(h); h.connect(g); g.connect(p); s.start(0, Math.random()); return { g, p }; };
    this.fount = run(1500, 0.35, 5200, 3.2); this.brook = run(900, 0.6, 2600, 1.6); this.t = 0; this.near = null; this.bk = null;
  }
  update(dt, g) {
    const L = g.parkLife, A = this.A, p = g.player.pos;
    if (L) for (const e of L.sounds.splice(0)) this.play(e);
    if (g.chess) for (const e of g.chess.sounds.splice(0)) this.play(e);
    if (g.parkAnimals) for (const e of g.parkAnimals.sounds.splice(0)) this.play(e);
    // the music: the nearest group's; when it stops or another is nearer the old one fades first
    const M = L && L.music(p.x, p.z), on = M && (!this.style || M.style === this.style); if (M && (on || this.k < 0.02)) { A.place(this.boxP, M.x, M.y, M.z); this.style = M.style; }
    this.k += ((on ? 1 : 0) - this.k) * Math.min(1, dt * (on ? 1.4 : 3)); if (!on && this.k < 0.02) this.style = M ? M.style : null; this.box.update(this.k > 0.01 ? this.style : null, this.k * 1.5);
    // water that falls, water that runs
    if ((this.t -= dt) <= 0) {
      this.t = 0.4; this.near = this.bk = null; const P = g.city.parkAt ? g.city.parkAt(p.x, p.z) || (g.city.parks || []).find((q) => p.x > q.r.x0 - 40 && p.x < q.r.x1 + 40 && p.z > q.r.z0 - 40 && p.z < q.r.z1 + 40) : null;
      if (P) {
        const W = P.loud || (P.loud = P.items.filter((i) => i.k === 'fountain' || i.k === 'fall')); let bd = 55; for (const i of W) { const d = Math.hypot(i.x - p.x, i.z - p.z); if (d < bd) { bd = d; this.near = i; } }
        let sd = 16; for (const s of P.map.streams) { const b = s.box; if (b && (p.x < b[0] - 16 || p.x > b[2] + 16 || p.z < b[1] - 16 || p.z > b[3] + 16)) continue; for (const q of s.pts) { const d = Math.hypot(q[0] - p.x, q[1] - p.z); if (d < sd) { sd = d; this.bk = q; } } }
        if (this.near) A.place(this.fount.p, this.near.x, P.map.y(this.near.x, this.near.z) + 0.6, this.near.z); if (this.bk) A.place(this.brook.p, this.bk[0], this.bk[2] || 0, this.bk[1]);
      }
      const now = A.ctx.currentTime, a = A.ambK || 1; this.fount.g.gain.setTargetAtTime(this.near ? (this.near.k === 'fall' ? 0.16 : this.near.small ? 0.09 : 0.13) * a : 0, now, 0.4); this.brook.g.gain.setTargetAtTime(this.bk ? 0.07 * a : 0, now, 0.4);
    }
  }
  play(e) {
    const A = this.A, v = e.v === undefined ? 1 : e.v, late = e.late || 0, out = (ref) => A.at(e.x, e.y, e.z, ref, A.outF);
    switch (e.type) {
      case 'claps': { const o = out(3), n = Math.min(10, e.n || 4); for (let i = 0; i < n; i++) { let t = rr(0, 0.25); const r = rr(0.2, 0.3); for (let k = 0; k < rr(6, 12); k++) { A.burst(rr(1100, 2300), 1.1, 0.035, rr(0.05, 0.13) * (1 - k / 16), 'bandpass', t, o); t += r * rr(0.85, 1.15); } } break; }
      case 'ball': { const o = out(2.2); A.tone(rr(150, 175), 82, 0.11, 0.4 * v, 'sine', 0, o); A.burst(700, 0.8, 0.05, 0.22 * v, 'bandpass', 0, o); break; }
      case 'racket': { const o = out(3); A.tone(rr(400, 450), 250, 0.08, 0.3 * v, 'triangle', 0, o); A.burst(1500, 0.9, 0.05, 0.4 * v, 'bandpass', 0, o); break; }
      case 'kick': { const o = out(3); A.tone(125, 58, 0.13, 0.6 * v, 'sine', 0, o); A.burst(480, 0.7, 0.05, 0.35 * v, 'bandpass', 0, o); break; }
      case 'net': { const o = out(2); A.burst(3200, 0.8, 0.16, 0.16 * v, 'bandpass', 0, o); break; }
      case 'rim': { const o = out(3); for (const f of [432, 678, 1010]) A.tone(f * rr(0.98, 1.02), f * 0.97, 0.32, 0.09 * v, 'triangle', 0, o); A.burst(900, 0.8, 0.05, 0.2 * v, 'bandpass', 0, o); break; }
      case 'pop': { const o = out(3); A.burst(1250, 0.8, 0.05, 0.7 * v, 'bandpass', 0, o); A.tone(210, 90, 0.07, 0.4 * v, 'triangle', 0, o); break; }
      case 'clack': { const o = out(3); for (const at of [0, 0.045]) A.burst(rr(800, 1100), 0.9, 0.05, 0.5 * v, 'bandpass', at, o); break; }
      case 'piece': { const o = out(1.2); A.burst(rr(1500, 1900), 2.2, 0.03, 0.34, 'bandpass', late, o); A.tone(rr(240, 280), 150, 0.05, e.hit ? 0.3 : 0.2, 'triangle', late, o); if (e.hit) A.burst(1100, 1.8, 0.03, 0.28, 'bandpass', late + 0.07, o); break; }
      case 'quack': { const o = out(3); let t = 0; for (let k = 0, n = Math.floor(rr(1, 5)); k < n; k++) { const f = rr(250, 290) * (1 - k * 0.03), b = A.ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = rr(1150, 1400); b.Q.value = 2.6; b.connect(o); A.tone(f * 1.12, f * 0.82, 0.14, 0.75 * (1 - k * 0.13), 'sawtooth', t, b); t += rr(0.17, 0.24); } break; }
      case 'honk': { const o = out(5); let t = 0; for (let k = 0, n = Math.floor(rr(1, 4)); k < n; k++) { const b = A.ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = 950; b.Q.value = 1.8; b.connect(o); const f = rr(330, 370); A.tone(f * 0.8, f * 1.35, 0.09, 0.5, 'sawtooth', t, b); A.tone(f * 1.35, f, 0.2, 0.55, 'sawtooth', t + 0.08, b); t += rr(0.34, 0.5); } break; }
      case 'plop': { const o = out(1.6); A.tone(320, 760, 0.07, 0.3, 'sine', 0, o); A.burst(700, 0.7, 0.18, 0.2, 'bandpass', 0.03, o); break; }
      case 'sit': { const o = out(1.2); A.burst(300, 0.7, 0.09, 0.22, 'bandpass', 0, o); break; }
    }
  }
}
