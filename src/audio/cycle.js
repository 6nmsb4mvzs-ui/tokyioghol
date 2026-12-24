// The bicycle or scooter one rides: tyres on the road, the freewheel ticking when the legs rest,
// the chain while they push, the small single of a scooter; the bell, the horn, a stand going up,
// a fall.
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export class CycleSound {
  constructor(A) {
    this.A = A; const c = A.ctx, G = (v = 0) => { const g = c.createGain(); g.gain.value = v; return g; }, out = this.out = G(1); out.connect(A.master);
    const noise = (F) => { const s = c.createBufferSource(); s.buffer = A.noise; s.loop = true; s.start(0, Math.random()); let n = s; for (const f of F) { n.connect(f); n = f; } const g = G(); n.connect(g); g.connect(out); return g; };
    this.road = noise([this.rf = A.bp(420, 0.5), A.lp(1500)]); this.wind = noise([A.bp(560, 0.4)]); this.chain = noise([A.bp(3400, 1.6)]); this.skid = noise([A.bp(1150, 2.2)]);
    // the pawls of the freewheel: a click for every tooth
    this.tick = c.createOscillator(); { const N = 64, r = new Float32Array(N), i = new Float32Array(N); for (let k = 1; k < N; k++) r[k] = 1 / Math.sqrt(k); this.tick.setPeriodicWave(c.createPeriodicWave(r, i)); } this.tickG = G(); const h = A.bp(3900, 1.1); this.tick.connect(h); h.connect(this.tickG); this.tickG.connect(out); this.tick.start();
    // one cylinder: a thump for every other turn, and its rasp
    this.eng = c.createOscillator(); { const N = 48, r = new Float32Array(N), i = new Float32Array(N); for (let k = 1; k < N; k++) { const a = 1 / Math.pow(k, 0.85); r[k] = a * Math.cos(k * k * 0.31); i[k] = a * Math.sin(k * k * 0.31); } this.eng.setPeriodicWave(c.createPeriodicWave(r, i)); }
    this.ef = A.lp(500); this.engG = G(); this.eng.connect(this.ef); this.ef.connect(this.engG); this.engG.connect(out); this.eng.start(); this.cvt = c.createOscillator(); this.cvt.type = 'triangle'; this.cvtG = G(); this.cvt.connect(this.cvtG); this.cvtG.connect(out); this.cvt.start();
  }
  update(g) {
    const c = g.cycles && g.cycles.on, now = this.A.ctx.currentTime, S = (p, v, k = 0.08) => p.setTargetAtTime(v, now, k); if (!c) { if (this.live) { this.live = false; for (const q of [this.road, this.wind, this.chain, this.skid, this.tickG, this.engG, this.cvtG]) S(q.gain, 0, 0.06); } return; } this.live = true;
    const v = Math.abs(c.u), wet = g.weather ? g.weather.wet : 0; S(this.road.gain, Math.min(0.13, v * (c.moto ? 0.009 : 0.011)) * (1 + wet), 0.15); S(this.rf.frequency, 300 + v * 34 + wet * 500, 0.2); S(this.wind.gain, clamp((v - 4) / 16, 0, 1) * 0.1, 0.3); S(this.skid.gain, c.skid * 0.1 * (1 - wet * 0.6), 0.05);
    const push = !c.moto && c.push > 0 && v > 0.3; S(this.chain.gain, push ? 0.006 + 0.006 * Math.abs(Math.sin(c.crank)) : 0, 0.05); S(this.tick.frequency, Math.max(3, (v / c.M.R / 6.283) * 18), 0.05); S(this.tickG.gain, !c.moto && !push && v > 0.4 ? 0.02 : 0, 0.04);
    const k = c.moto ? c.rpm / 7200 : 0, run = c.moto && c.engine; S(this.eng.frequency, Math.max(8, c.rpm / 120 * (1 + 0.02 * Math.sin(now * 11))), 0.04); S(this.ef.frequency, 260 + k * 900 + c.gas * 650, 0.06); S(this.engG.gain, run ? 0.075 + k * 0.05 + c.gas * 0.05 : 0, 0.05); S(this.cvt.frequency, 120 + v * 38, 0.08); S(this.cvtG.gain, run ? clamp(v / 14, 0, 1) * 0.008 : 0, 0.1);
  }
}
// one sound of it, once (e.k): B a burst of noise, T a tone, both placed in the street
export function cycleEvent(e, B, T) {
  const v = clamp((e.v || 1) / 8, 0.15, 1);
  switch (e.k) {
    case 'bell': for (const t of [0, 0.14]) { T(2350, 2340, 0.7, 0.05, 'sine', t); T(3920, 3900, 0.5, 0.025, 'sine', t); T(6100, 6080, 0.22, 0.012, 'sine', t); B(5200, 3, 0.015, 0.05, 'bandpass', t); } break;
    case 'beep': T(480, 478, 0.32, 0.05, 'square'); T(486, 484, 0.32, 0.03, 'sawtooth'); break;
    case 'stand': B(2600, 2, 0.05, 0.12); B(900, 1.6, 0.08, 0.1, 'bandpass', 0.02); T(1850, 1700, 0.12, 0.012, 'triangle', 0.02); break;
    case 'start': for (let i = 0; i < 5; i++) B(340 + i * 12, 2, 0.05, 0.09, 'bandpass', i * 0.075); B(140, 1, 0.2, 0.18, 'lowpass', 0.38); break;
    case 'knock': B(260, 1, 0.12, 0.2 * v, 'lowpass'); B(1900, 2.4, 0.06, 0.08 * v); break;
    case 'thud': B(120, 0.8, 0.12, 0.22 * v, 'lowpass'); B(1500, 2, 0.08, 0.05 * v, 'bandpass', 0.01); break;
    case 'crash': B(170, 0.8, 0.3, 0.4 * v, 'lowpass'); B(1700, 1.4, 0.22, 0.22 * v, 'bandpass', 0.01); for (let i = 0; i < 5; i++) T(1400 + Math.random() * 2600, 1200 + Math.random() * 1800, 0.12, 0.02 * v, 'triangle', 0.03 + i * 0.05); break;
    case 'drop': B(210, 0.9, 0.2, 0.26, 'lowpass'); B(2300, 1.8, 0.14, 0.14, 'bandpass', 0.01); for (let i = 0; i < 4; i++) T(1700 + Math.random() * 1900, 1500, 0.1, 0.018, 'triangle', 0.05 + i * 0.07); for (let i = 0; i < 12; i++) B(4000, 6, 0.012, 0.02 * (1 - i / 12), 'bandpass', 0.2 + i * (0.03 + i * 0.004)); break;
  }
}
