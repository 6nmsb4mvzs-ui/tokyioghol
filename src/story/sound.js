// The sounds and the music of the story, made on the spot like the rest of the game's audio.
// The music is a few chords and a small tune: two notes a third apart, the wind chime's, come back
// in every piece of it.
const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
export class StorySound {
  constructor(game) { this.g = game; this.mus = null; this.loops = new Map(); }
  get A() { return this.g.audio && this.g.audio.ctx ? this.g.audio : null; }
  // ---- single sounds; p: where [x, y, z] (or nothing: near one's ear)
  sfx(k, p) {
    const A = this.A; if (!A) return; const D = p ? A.at(p[0], p[1], p[2], 3) : A.master, r = Math.random;
    switch (k) {
      case 'heart': for (let i = 0; i < 5; i++) { const t = i * 0.95; A.tone(62, 40, 0.16, 0.5, 'sine', t, D); A.tone(54, 36, 0.2, 0.36, 'sine', t + 0.24, D); } break;
      case 'bell': A.tone(1180, 1175, 0.9, 0.16, 'sine', 0, D); A.tone(1770, 1765, 0.6, 0.06, 'sine', 0, D); A.tone(934, 930, 1.3, 0.16, 'sine', 0.42, D); break;
      case 'buzzer': for (let i = 0; i < 3; i++) A.tone(620, 618, 0.34, 0.09, 'square', i * 0.5, D); break;
      case 'cheer': for (let i = 0; i < 26; i++) A.burst(900 + r() * 1700, 1.2, 0.05 + r() * 0.05, 0.1, 'bandpass', r() * 2.4, D); for (let i = 0; i < 7; i++) A.tone(190 + r() * 160, 260 + r() * 190, 0.5 + r() * 0.5, 0.05, 'sawtooth', r() * 1.4, D); break;
      case 'drawer': A.burst(420, 1.1, 0.34, 0.22, 'bandpass', 0, D); A.burst(1700, 2, 0.05, 0.12, 'bandpass', 0.3, D); A.burst(2600, 3, 0.04, 0.09, 'bandpass', 0.52, D); break;
      case 'shutter': A.burst(3200, 2, 0.03, 0.32, 'bandpass', 0, D); A.burst(2200, 2, 0.05, 0.24, 'bandpass', 0.07, D); A.tone(1560, 1560, 0.08, 0.06, 'square', 0.22, D); break;
      case 'splash': A.burst(700, 0.6, 0.9, 0.6, 'lowpass', 0, D); A.burst(2600, 0.8, 0.5, 0.26, 'bandpass', 0.04, D); for (let i = 0; i < 9; i++) A.tone(420 + r() * 500, 800 + r() * 700, 0.05, 0.05, 'sine', 0.25 + r() * 0.8, D); break;
      case 'bark': for (const t of [0, 0.32, 1.1]) { A.tone(430, 210, 0.13, 0.22, 'sawtooth', t, D); A.burst(900, 1.4, 0.12, 0.26, 'bandpass', t, D); } break;
      case 'win': [72, 76, 79, 84, 79, 84].forEach((n, i) => A.tone(N(n), N(n), 0.13, 0.07, 'square', i * 0.1, D)); break;
      case 'arcade': for (let i = 0; i < 26; i++) A.tone(N(64 + ((i * 5) % 17)), N(60 + ((i * 7) % 17)), 0.07, 0.035, 'square', i * 0.13, D); break;
      case 'drum': for (let i = 0; i < 9; i++) A.burst(150, 0.8, 0.4, 0.2, 'lowpass', i * 0.62, D); A.burst(480, 0.5, 5.2, 0.06, 'bandpass', 0, D); break;
      case 'hum': A.tone(100, 100, 7, 0.05, 'sawtooth', 0, D); A.tone(150, 150.5, 7, 0.028, 'triangle', 0, D); A.burst(300, 0.4, 7, 0.03, 'lowpass', 0, D); break;
      case 'siren': for (let i = 0; i < 6; i++) { A.tone(960, 958, 0.6, 0.06, 'triangle', i * 1.3, D); A.tone(770, 768, 0.62, 0.06, 'triangle', i * 1.3 + 0.65, D); } break;
      case 'templebell': for (const [f, g, d] of [[98, 0.5, 9], [147, 0.26, 7], [196.5, 0.18, 5.5], [262, 0.1, 4], [331, 0.07, 3], [466, 0.05, 2]]) A.tone(f, f * 0.997, d, g, 'sine', 0, D); A.burst(240, 0.8, 0.14, 0.3, 'lowpass', 0, D); break;
      case 'train': for (let i = 0; i < 10; i++) { A.burst(190, 0.9, 0.12, 0.2, 'lowpass', i * 0.52, D); A.burst(190, 0.9, 0.12, 0.17, 'lowpass', i * 0.52 + 0.14, D); } A.burst(520, 0.4, 6, 0.07, 'bandpass', 0, D); break;
      case 'chime': [76, 80, 83].forEach((n, i) => { A.tone(N(n), N(n) * 0.999, 2.6, 0.07, 'sine', i * 0.21, D); A.tone(N(n) * 2.76, N(n) * 2.75, 1.1, 0.018, 'sine', i * 0.21, D); }); break;
      case 'msg': A.tone(1318, 1318, 0.09, 0.055, 'sine', 0); A.tone(1760, 1760, 0.16, 0.05, 'sine', 0.09); break;
      case 'sent': A.tone(980, 1480, 0.09, 0.04, 'sine', 0); break;
      case 'ringing': for (const t of [0, 0.42]) { A.tone(1046, 1046, 0.32, 0.05, 'triangle', t); A.tone(1318, 1318, 0.32, 0.04, 'triangle', t); } break;
      case 'done': [64, 68, 71, 76].forEach((n, i) => A.tone(N(n), N(n), 1.4, 0.05, 'triangle', i * 0.1)); break;
      case 'tick': A.burst(2400, 3, 0.03, 0.07, 'bandpass', 0); break;
      case 'spray': A.burst(5200, 0.7, 0.9, 0.12, 'highpass', 0, D); break;
      default: break;
    }
  }
  // ---- music
  // a pad: every chord a few soft voices; a tune of soft struck notes over it
  music(k, o = {}) {
    if (this.mus && this.mus.k === k) return; if (this.mus) this.stop(); const A = this.A; if (!k || k === 'off' || !A) return; const c = A.ctx, out = c.createGain(); out.gain.value = 0; out.gain.linearRampToValueAtTime(o.vol || 1, c.currentTime + 2.2); out.connect(A.master); if (A.verbIn) { const s = c.createGain(); s.gain.value = 0.35; out.connect(s); s.connect(A.verbIn); }
    const M = this.mus = { k, out, bar: 0, next: c.currentTime + 0.1, S: SONGS[k] || SONGS.low };
    M.fire = () => { while (M.next < c.currentTime + 0.9) { this.bar(M, M.next); M.next += M.S.bar; M.bar++; if (M.S.len && M.bar >= M.S.len) { M.over = true; this.stop(5); return; } } M.t = setTimeout(M.fire, 300); }; M.fire();
  }
  bar(M, t) {
    const c = this.A.ctx, S = M.S, ch = S.chords[M.bar % S.chords.length], at = Math.max(0, t - c.currentTime);
    if (S.pad) for (const n of ch) { const o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = N(n) * 1.0015; o2.frequency.value = N(n) * 0.9985; f.type = 'lowpass'; f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(S.open || 760, t + S.bar * 0.5); f.frequency.linearRampToValueAtTime(280, t + S.bar * 1.15); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(S.pad / ch.length, t + S.bar * 0.35); g.gain.linearRampToValueAtTime(0, t + S.bar * 1.25); o.connect(f); o2.connect(f); f.connect(g); g.connect(M.out); for (const q of [o, o2]) { q.start(t); q.stop(t + S.bar * 1.3); } }
    if (S.kick) for (let b = 0; b < 4; b++) { this.A.tone(120, 42, 0.22, S.kick, 'sine', at + b * S.bar / 4, M.out); this.A.burst(7000, 0.8, 0.04, S.kick * 0.24, 'highpass', at + (b + 0.5) * S.bar / 4, M.out); if (b % 2) this.A.burst(1900, 0.9, 0.12, S.kick * 0.4, 'bandpass', at + b * S.bar / 4, M.out); for (const h of [0.25, 0.5, 0.75]) this.A.tone(N(ch[0] - 12), N(ch[0] - 12), 0.12, S.kick * 0.5, 'sawtooth', at + (b + h) * S.bar / 4, M.out); }
    if (S.beat) for (let b = 0; b < S.beat; b++) { const q = at + b * S.bar / S.beat; this.A.tone(60, 38, 0.17, 0.4, 'sine', q, M.out); this.A.tone(52, 34, 0.2, 0.28, 'sine', q + 0.24, M.out); }
    const T = S.tune && S.tune[M.bar % S.tune.length]; if (T) for (const [p, n, v = 1] of T) { const f = N(n), q = at + p * S.bar; for (const [m, g, d] of [[1, 0.11, 2.8], [2, 0.035, 1.6], [3.01, 0.016, 0.9], [4.02, 0.008, 0.5]]) this.A.tone(f * m, f * m * 0.9995, d * (S.ring || 1), g * v * (S.loud || 1), 'sine', q, M.out); this.A.burst(1400, 0.7, 0.025, 0.012 * v, 'bandpass', q, M.out); }
  }
  stop(t = 1.8) { const M = this.mus; if (!M) return; this.mus = null; clearTimeout(M.t); if (!this.A) return; const c = this.A.ctx; M.out.gain.cancelScheduledValues(c.currentTime); M.out.gain.setValueAtTime(M.out.gain.value, c.currentTime); M.out.gain.linearRampToValueAtTime(0, c.currentTime + t); setTimeout(() => M.out.disconnect(), t * 1000 + 400); }
}
// the two notes: G sharp and B, a third apart (68, 71)
const SONGS = {
  low: { bar: 6, pad: 0.05, open: 620, chords: [[40, 52, 59, 64], [36, 52, 55, 64], [45, 52, 57, 60], [47, 54, 57, 62]], tune: [[[0.25, 71, 0.6]], null, [[0.5, 68, 0.5], [0.75, 71, 0.4]], null] },
  heart: { bar: 4.4, pad: 0.045, open: 420, beat: 4, chords: [[40, 47, 52, 55], [38, 45, 53, 57]] },
  club: { bar: 1.92, pad: 0.05, open: 1500, kick: 0.42, chords: [[52, 59, 64, 67], [52, 59, 64, 67], [48, 55, 64, 67], [50, 57, 66, 69]], tune: [[[0, 71, 0.5], [0.375, 68, 0.4], [0.75, 71, 0.4]], null, [[0, 72, 0.5], [0.5, 71, 0.4]], null] },
  // the last one: for the roof
  end: { bar: 5.4, pad: 0.05, open: 700, ring: 1.4, chords: [[40, 52, 56, 64], [44, 51, 59, 64], [45, 52, 57, 61], [47, 54, 59, 63]], tune: [[[0, 68], [0.28, 71]], [[0.5, 76, 0.7], [0.75, 75, 0.6]], [[0, 73, 0.8], [0.4, 71, 0.7], [0.7, 68, 0.7]], [[0.25, 66, 0.7], [0.62, 71, 0.6]]] },
  // Untitled Bus: what Alex put on the tape
  alexsong: { bar: 3.2, pad: 0.03, open: 900, loud: 1.1, len: 16, chords: [[52, 56, 59], [49, 56, 61], [45, 57, 61], [47, 54, 59]], tune: [[[0, 64], [0.25, 68], [0.5, 71], [0.75, 68, 0.7]], [[0, 61], [0.25, 68], [0.5, 73], [0.75, 71, 0.7]], [[0, 57], [0.25, 64], [0.5, 73], [0.62, 71], [0.75, 69, 0.8]], [[0, 59], [0.25, 66], [0.5, 71, 1.1], [0.75, 66, 0.6]]] },
};
