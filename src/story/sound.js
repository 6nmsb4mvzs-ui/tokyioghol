// The sounds and the music of the story, made on the spot like the rest of the game's audio.
// The music is a few chords and a small tune: two notes a third apart, the wind chime's, come back
// in every piece of it.
const { min, max } = Math;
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
      case 'party': for (let b = 0; b < 12; b++) A.tone(70, 38, 0.22, 0.3, 'sine', b * 0.48, D); A.burst(260, 0.5, 6, 0.12, 'lowpass', 0, D); for (let i = 0; i < 16; i++) A.burst(330 + r() * 260, 1.4, 0.12 + r() * 0.2, 0.09, 'bandpass', r() * 5.4, D); break;
      case 'taxi': A.burst(340, 0.6, 1.6, 0.16, 'lowpass', 0, D); A.tone(2300, 1900, 0.5, 0.02, 'triangle', 1.0, D); A.burst(380, 1.2, 0.09, 0.26, 'bandpass', 1.9, D); break;
      case 'window': A.tone(240, 200, 1.1, 0.035, 'sawtooth', 0, D); A.burst(700, 0.8, 1.1, 0.05, 'bandpass', 0, D); break;
      case 'engine': for (let i = 0; i < 6; i++) A.burst(210, 1.6, 0.06, 0.2, 'bandpass', i * 0.11, D); A.tone(58, 74, 1.8, 0.16, 'sawtooth', 0.7, D); A.tone(44, 52, 2.6, 0.12, 'triangle', 0.8, D); break;
      case 'child': for (const [t, f] of [[0, 520], [0.28, 440], [0.95, 400], [1.15, 470], [1.4, 560]]) { A.tone(f, f * 0.9, 0.18, 0.035, 'triangle', t, D); A.burst(1500, 1.2, 0.12, 0.03, 'bandpass', t, D); } break;
      case 'softdoor': A.burst(300, 1, 0.3, 0.09, 'bandpass', 0, D); A.burst(1300, 3, 0.03, 0.07, 'bandpass', 0.7, D); break;
      case 'nanlaugh': for (let i = 0; i < 7; i++) A.tone(430 - i * 18, 340 - i * 16, 0.11, 0.03 * (1 - i * 0.09), 'triangle', i * 0.17, D); break;
      case 'forklift': A.tone(120, 150, 2.6, 0.06, 'sawtooth', 0, D); for (let i = 0; i < 4; i++) A.tone(1250, 1250, 0.2, 0.035, 'square', i * 0.55, D); A.burst(300, 0.7, 2.6, 0.1, 'lowpass', 0, D); break;
      case 'vend': A.burst(2200, 3, 0.03, 0.16, 'bandpass', 0, D); A.tone(130, 126, 0.7, 0.05, 'triangle', 0.1, D); A.burst(340, 0.8, 0.12, 0.42, 'bandpass', 0.75, D); A.burst(900, 1.2, 0.06, 0.2, 'bandpass', 0.88, D); break;
      case 'rollshutter': for (let i = 0; i < 24; i++) A.burst(900 + r() * 900, 1.6, 0.05, 0.12 + 0.08 * r(), 'bandpass', i * 0.055, D); A.burst(240, 0.8, 0.16, 0.42, 'bandpass', 1.4, D); break;
      case 'announce': [76, 72, 79, 72].forEach((n, i) => A.tone(N(n), N(n), 0.9, 0.05, 'sine', i * 0.34, D)); for (let i = 0; i < 26; i++) { const t = 1.7 + i * 0.135 + (i % 7 === 6 ? 0.1 : 0), f = 190 + 34 * Math.sin(i * 1.7); A.tone(f, f * 0.94, 0.12, 0.018, 'sawtooth', t, D); A.burst(700 + 900 * r(), 3, 0.1, 0.05, 'bandpass', t, D); } break;
      case 'sweeper': for (let i = 0; i < 24; i++) { const g = Math.sin(Math.PI * i / 24); A.burst(1700, 0.6, 0.34, 0.05 * g, 'bandpass', i * 0.27, D); A.burst(160, 0.8, 0.4, 0.09 * g, 'lowpass', i * 0.27 + 0.1, D); } break;
      case 'pan': A.tone(610, 604, 0.7, 0.05, 'triangle', 0, D); A.tone(1490, 1482, 0.4, 0.03, 'sine', 0, D); A.burst(2300, 1.4, 0.05, 0.12, 'bandpass', 0, D); break;
      case 'case': for (const t of [0, 0.16]) { A.burst(2600, 4, 0.025, 0.2, 'bandpass', t, D); A.burst(1200, 3, 0.03, 0.12, 'bandpass', t + 0.02, D); } A.burst(420, 1, 0.2, 0.08, 'lowpass', 0.4, D); break;
      case 'bus': A.tone(68, 92, 3.4, 0.09, 'sawtooth', 0, D); A.burst(420, 0.5, 3.8, 0.13, 'lowpass', 0, D); A.burst(2400, 0.6, 0.7, 0.05, 'highpass', 3.1, D); break;
      case 'cloth': for (const t of [0, 0.22, 0.5]) A.burst(1500 + 600 * r(), 0.7, 0.16, 0.06, 'bandpass', t, D); break;
      case 'bathup': A.burst(480, 0.6, 6, 0.05, 'bandpass', 0, D); A.burst(1300, 0.5, 6, 0.018, 'bandpass', 0.2, D); break;
      case 'locked': A.burst(1500, 2.4, 0.03, 0.22, 'bandpass', 0, D); A.burst(900, 2, 0.05, 0.2, 'bandpass', 0.05, D); A.burst(1500, 2.4, 0.03, 0.16, 'bandpass', 0.17, D); break;
      case 'thud': A.tone(110, 48, 0.12, 0.34, 'sine', 0, D); A.burst(260, 0.8, 0.1, 0.4, 'lowpass', 0, D); break;
      case 'click': A.burst(3000, 3, 0.02, 0.2, 'bandpass', 0, D); A.burst(1700, 3, 0.03, 0.16, 'bandpass', 0.05, D); break;
      case 'lid': A.burst(1900, 4, 0.03, 0.26, 'bandpass', 0, D); A.tone(620, 540, 0.05, 0.05, 'triangle', 0.02, D); break;
      case 'keys': for (let i = 0; i < 6; i++) A.tone(3100 + r() * 2600, 3000 + r() * 2400, 0.09, 0.035, 'triangle', i * 0.05 + r() * 0.04, D); break;
      case 'steps': for (let i = 0; i < 7; i++) A.burst(240 + r() * 60, 0.9, 0.09, 0.3 * (1 - i * 0.1), 'lowpass', i * 0.34, D); break;
      case 'door': A.burst(380, 1.2, 0.09, 0.3, 'bandpass', 0, D); A.tone(96, 60, 0.18, 0.3, 'sine', 0.03, D); A.burst(2100, 3, 0.03, 0.14, 'bandpass', 0.12, D); break;
      case 'shutdoor': A.tone(80, 44, 0.24, 0.42, 'sine', 0, D); A.burst(420, 0.8, 0.13, 0.42, 'lowpass', 0, D); A.burst(2400, 3, 0.03, 0.14, 'bandpass', 0.06, D); break;
      case 'crisps': for (let i = 0; i < 16; i++) A.burst(3200 + r() * 3800, 1.4, 0.03 + r() * 0.05, 0.05 + r() * 0.06, 'bandpass', r() * 1.3, D); break;
      case 'typing': for (let i = 0; i < 18; i++) A.burst(1800 + r() * 900, 3, 0.018, 0.1, 'bandpass', i * 0.13 + r() * 0.09, D); break;
      case 'paper': for (let i = 0; i < 5; i++) A.burst(2600 + r() * 2400, 0.8, 0.09, 0.08, 'bandpass', i * 0.07, D); break;
      case 'coins': for (let i = 0; i < 5; i++) { const f = 2400 + r() * 1800; A.tone(f, f * 0.995, 0.16, 0.05, 'triangle', i * 0.13 + r() * 0.05, D); A.tone(f * 2.4, f * 2.39, 0.07, 0.02, 'sine', i * 0.13, D); } break;
      case 'phonebuzz': for (const t of [0, 0.5]) A.tone(152, 150, 0.3, 0.12, 'square', t, D); break;
      case 'alarm': for (let i = 0; i < 4; i++) for (const [q, f] of [[0, 1046], [0.13, 1318], [0.26, 1568]]) A.tone(f, f, 0.11, 0.06, 'triangle', i * 0.95 + q, D); break;
      case 'beep': A.tone(880, 880, 0.24, 0.07, 'sine', 0); break;
      case 'crow': for (const t of [0, 0.55, 1.1]) { A.tone(560, 420, 0.28, 0.07, 'sawtooth', t, D); A.burst(1300, 2, 0.25, 0.1, 'bandpass', t, D); } break;
      case 'bird': for (let i = 0; i < 7; i++) { const f = 3300 + r() * 1100; A.tone(f, f * (0.8 + r() * 0.5), 0.07, 0.045, 'sine', i * 0.16 + r() * 0.06, D); } break;
      case 'gull': for (const t of [0, 0.5, 0.9]) A.tone(1250, 820, 0.34, 0.06, 'sawtooth', t, D); break;
      case 'cat': A.tone(470, 690, 0.22, 0.06, 'sawtooth', 0, D); A.tone(690, 420, 0.42, 0.07, 'sawtooth', 0.2, D); A.burst(1500, 1.4, 0.5, 0.03, 'bandpass', 0.05, D); break;
      // up the scale, and every time the same note goes wrong
      case 'trumpet': [[0, 262, 0.42], [0.46, 294, 0.42], [0.92, 330, 0.42], [1.38, 349, 0.4], [1.84, 377, 0.62], [3.0, 330, 0.36], [3.4, 349, 0.36], [3.8, 401, 0.24], [4.06, 372, 0.7]].forEach(([w, f, d]) => { A.tone(f * 0.985, f, d, 0.075, 'sawtooth', w, D); A.tone(f * 2, f * 2, d, 0.03, 'triangle', w, D); A.burst(f * 4, 1, d, 0.012, 'bandpass', w, D); }); break;
      case 'horn': A.tone(146, 145, 2.4, 0.2, 'sawtooth', 0, D); A.tone(98, 97.6, 2.6, 0.22, 'triangle', 0, D); break;
      case 'crane': A.tone(74, 96, 3.4, 0.09, 'sawtooth', 0, D); A.burst(340, 0.6, 3.4, 0.05, 'bandpass', 0, D); A.tone(1240, 1240, 0.2, 0.03, 'square', 0.6, D); A.tone(1240, 1240, 0.2, 0.03, 'square', 1.3, D); break;
      case 'doors': A.tone(1318, 1318, 0.2, 0.05, 'sine', 0, D); A.tone(1046, 1046, 0.3, 0.05, 'sine', 0.24, D); A.burst(700, 0.8, 0.5, 0.2, 'bandpass', 0.7, D); A.burst(200, 0.8, 0.12, 0.34, 'lowpass', 1.16, D); break;
      case 'balloon': A.burst(900, 1, 0.04, 0.4, 'bandpass', 0, D); break;
      case 'whistle1': A.tone(1180, 1760, 1.0, 0.03, 'sine', 0, D); A.tone(1760, 1764, 4.4, 0.06, 'sine', 0.9, D); A.burst(3400, 0.7, 5, 0.03, 'bandpass', 0.3, D); break;
      case 'whistle2': A.tone(1180, 1661, 1.0, 0.03, 'sine', 0, D); A.tone(1661, 1664, 4.6, 0.05, 'sine', 0.9, D); A.tone(1300, 1976, 1.0, 0.02, 'sine', 0.5, D); A.tone(1976, 1980, 4.1, 0.045, 'sine', 1.4, D); A.burst(3400, 0.7, 5, 0.03, 'bandpass', 0.3, D); break;
      case 'spray': A.burst(5200, 0.7, 0.9, 0.12, 'highpass', 0, D); break;
      default: break;
    }
  }
  // ---- sounds that go on: a tap, a drip, rain on a roof, a heater, a ringing telephone
  loop(k, on = true) {
    const A = this.A, L = this.loops, o = L.get(k); if (!on || !A) { if (o) { clearInterval(o.t); if (o.g) { const c = this.A ? this.A.ctx : null; if (c) { o.g.gain.linearRampToValueAtTime(0, c.currentTime + 0.4); setTimeout(() => { o.s && o.s.stop(); o.g.disconnect(); }, 600); } } L.delete(k); } return; } if (o) return;
    const c = A.ctx, noise = (f, q, v, type = 'bandpass') => { const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = n; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(v, c.currentTime + 0.5); s.connect(b); b.connect(g); g.connect(A.master); s.start(); return { s, g }; };
    const every = (ms, f) => { f(); return { t: setInterval(() => { if (this.A && document.visibilityState !== 'hidden') f(); }, ms) }; }; const M = { tap: () => noise(2100, 0.6, 0.05), rainroof: () => noise(1300, 0.4, 0.05), kettlehum: () => noise(520, 0.8, 0.04), stream: () => noise(700, 0.4, 0.05), drip: () => every(1900, () => { A.tone(1500, 700, 0.05, 0.05, 'sine', 0); A.tone(900, 1300, 0.06, 0.03, 'sine', 0.05); }), alarm: () => every(4600, () => this.sfx('alarm')), indicator: () => every(760, () => { A.burst(2300, 4, 0.02, 0.12, 'bandpass', 0); A.burst(1700, 4, 0.02, 0.09, 'bandpass', 0.38); }), market: () => every(2600, () => { const r = Math.random; for (let i = 0; i < 5; i++) { const f = 170 + r() * 130; A.tone(f, f * (0.8 + r() * 0.35), 0.16 + r() * 0.16, 0.03, 'sawtooth', r() * 2.3); } A.burst(420, 0.6, 2.6, 0.035, 'lowpass', 0); if (r() < 0.4) A.burst(300, 0.9, 0.12, 0.2, 'lowpass', r() * 2); }), radio: () => noise(1100, 1.6, 0.012), siren: () => every(7900, () => this.sfx('siren')) };
    if (M[k]) L.set(k, M[k]());
  }
  quiet() { for (const k of [...this.loops.keys()]) this.loop(k, false); }
  // ---- music
  // a pad: every chord a few soft voices; a tune of soft struck notes over it
  music(k, o = {}) {
    if (this.mus && this.mus.k === k) return; if (this.mus) this.stop(); const A = this.A; if (!k || k === 'off' || !A) return; const c = A.ctx, out = c.createGain(); out.gain.value = 0; out.gain.linearRampToValueAtTime(o.vol || 1, c.currentTime + 2.2); out.connect(A.master); if (A.verbIn) { const s = c.createGain(); s.gain.value = 0.35; out.connect(s); s.connect(A.verbIn); }
    const M = this.mus = { k, out, bar: 0, next: c.currentTime + 0.1, S: SONGS[k] || SONGS.low };
    M.fire = () => { while (M.next < c.currentTime + 0.9) { this.bar(M, M.next); M.next += M.S.bar; M.bar++; if (M.S.len && M.bar >= M.S.len) { M.over = true; this.stop(5); return; } } M.t = setTimeout(M.fire, 300); }; M.fire();
  }
  bar(M, t) {
    const c = this.A.ctx, S = M.S, ch = S.chords ? S.chords[M.bar % S.chords.length] : [], at = Math.max(0, t - c.currentTime);
    if (S.pad) for (const n of ch) { const o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = N(n) * 1.0015; o2.frequency.value = N(n) * 0.9985; f.type = 'lowpass'; f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(S.open || 760, t + S.bar * 0.5); f.frequency.linearRampToValueAtTime(280, t + S.bar * 1.15); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(S.pad / ch.length, t + S.bar * 0.35); g.gain.linearRampToValueAtTime(0, t + S.bar * 1.25); o.connect(f); o2.connect(f); f.connect(g); g.connect(M.out); for (const q of [o, o2]) { q.start(t); q.stop(t + S.bar * 1.3); } }
    if (S.kick) for (let b = 0; b < 4; b++) { this.A.tone(120, 42, 0.22, S.kick, 'sine', at + b * S.bar / 4, M.out); this.A.burst(7000, 0.8, 0.04, S.kick * 0.24, 'highpass', at + (b + 0.5) * S.bar / 4, M.out); if (b % 2) this.A.burst(1900, 0.9, 0.12, S.kick * 0.4, 'bandpass', at + b * S.bar / 4, M.out); for (const h of [0.25, 0.5, 0.75]) this.A.tone(N(ch[0] - 12), N(ch[0] - 12), 0.12, S.kick * 0.5, 'sawtooth', at + (b + h) * S.bar / 4, M.out); }
    if (S.bow) for (const [p, n, len, v = 1] of S.bow[M.bar % S.bow.length] || []) this.bow(M, t + p * S.bar, n, len * S.bar, v * (S.loud || 1)); if (S.bass) for (const [p, n, v = 1] of S.bass[M.bar % S.bass.length] || []) { const q = at + p * S.bar, f = N(n); this.A.tone(f, f * 0.998, 1.5, 0.3 * v, 'triangle', q, M.out); this.A.tone(f * 2, f * 1.996, 0.7, 0.07 * v, 'sine', q, M.out); }
    if (S.beat) for (let b = 0; b < S.beat; b++) { const q = at + b * S.bar / S.beat; this.A.tone(60, 38, 0.17, 0.4, 'sine', q, M.out); this.A.tone(52, 34, 0.2, 0.28, 'sine', q + 0.24, M.out); }
    const T = S.tune && S.tune[M.bar % S.tune.length]; if (T) for (const [p, n, v = 1] of T) { const f = N(n), q = at + p * S.bar; for (const [m, g, d] of [[1, 0.11, 2.8], [2, 0.035, 1.6], [3.01, 0.016, 0.9], [4.02, 0.008, 0.5]]) this.A.tone(f * m, f * m * 0.9995, d * (S.ring || 1), g * v * (S.loud || 1), 'sine', q, M.out); this.A.burst(1400, 0.7, 0.025, 0.012 * v, 'bandpass', q, M.out); }
  }
  // one bowed note
  bow(M, t, n, len, v) {
    const c = this.A.ctx, f = N(n), g = c.createGain(), F = c.createBiquadFilter(), B = c.createBiquadFilter(), L = c.createOscillator(), lg = c.createGain(); L.frequency.value = 5.3; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.0058, t + min(0.7, len * 0.6)); L.connect(lg); F.type = 'lowpass'; F.frequency.setValueAtTime(900, t); F.frequency.linearRampToValueAtTime(2900, t + 0.16); F.Q.value = 0.6; B.type = 'peaking'; B.frequency.value = 1150; B.gain.value = 6; B.Q.value = 1.2;
    for (const [d, a] of [[1, 0.6], [1.0025, 0.4]]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * d * 0.992, t); o.frequency.linearRampToValueAtTime(f * d, t + 0.07); lg.connect(o.frequency); const h = c.createGain(); h.gain.value = a; o.connect(h); h.connect(F); o.start(t); o.stop(t + len + 0.3); } L.start(t); L.stop(t + len + 0.3);
    F.connect(B); B.connect(g); g.connect(M.out); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.075 * v, t + min(0.13, len * 0.3)); g.gain.setValueAtTime(0.075 * v, t + len * 0.7); g.gain.linearRampToValueAtTime(0, t + len + 0.12); this.A.burst(3600, 0.8, min(len, 0.25), 0.006 * v, 'bandpass', max(0, t - c.currentTime), M.out);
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
  // Hina's piece: simple, careful; in the second part she gets lost for a moment
  violin: { bar: 3.3, len: 20, bow: [
    [[0, 64, 0.32], [0.34, 68, 0.3], [0.67, 71, 0.31]], [[0, 73, 0.48], [0.5, 71, 0.46]], [[0, 69, 0.32], [0.34, 68, 0.3], [0.67, 66, 0.31]], [[0, 68, 0.92]],
    [[0, 64, 0.32], [0.34, 68, 0.3], [0.67, 71, 0.31]], [[0, 76, 0.48], [0.5, 75, 0.2], [0.72, 73, 0.24]], [[0, 71, 0.32], [0.34, 69, 0.3], [0.67, 66, 0.31]], [[0, 64, 0.92]],
    [[0, 73, 0.48], [0.5, 75, 0.2], [0.72, 76, 0.24]], [[0, 78, 0.6], [0.64, 76, 0.32]], [[0, 75, 0.32], [0.36, 73, 0.2]], [[0.2, 73, 0.16, 0.6], [0.42, 71, 0.5]],
    [[0, 69, 0.32], [0.34, 71, 0.3], [0.67, 73, 0.31]], [[0, 71, 0.48], [0.5, 68, 0.46]], [[0, 66, 0.32], [0.34, 68, 0.3], [0.67, 69, 0.31]], [[0, 71, 0.92]],
    [[0, 64, 0.32], [0.34, 68, 0.3], [0.67, 71, 0.31]], [[0, 76, 0.6], [0.64, 73, 0.32]], [[0, 71, 0.32, 0.8], [0.34, 68, 0.3, 0.7], [0.67, 66, 0.31, 0.6]], [[0, 64, 0.95, 0.6]] ] },
  // Alex's song: guitar and bass, up to the place where it always breaks off; then only the bass, and all of it again
  song: { bar: 3.2, pad: 0.022, open: 900, loud: 1.0, chords: [[52, 56, 59], [49, 56, 61], [45, 57, 61], [47, 54, 59]], bass: [[[0, 40], [0.5, 40, 0.7], [0.75, 44, 0.6]], [[0, 37], [0.5, 37, 0.7], [0.75, 40, 0.6]], [[0, 33], [0.5, 33, 0.7], [0.75, 37, 0.6]], [[0, 35], [0.5, 35, 0.7], [0.75, 39, 0.6]]], tune: [[[0, 64], [0.25, 68], [0.5, 71], [0.75, 68, 0.7]], [[0, 61], [0.25, 68], [0.5, 73], [0.75, 71, 0.7]], [[0, 57], [0.25, 64], [0.5, 73], [0.62, 71], [0.75, 69, 0.8]], [[0, 59], [0.25, 66], [0.5, 71, 1.1], [0.75, 66, 0.6]]] },
  bassline: { bar: 3.2, chords: [[52]], bass: [[[0, 40], [0.5, 40, 0.7], [0.75, 44, 0.6]], [[0, 37], [0.5, 37, 0.7], [0.75, 40, 0.6]], [[0, 33], [0.5, 33, 0.7], [0.75, 37, 0.6]], [[0, 35], [0.5, 35, 0.7], [0.75, 39, 0.6]]] },
  // a room at the police station, a ward at night: hardly anything
  room: { bar: 8, pad: 0.028, open: 420, chords: [[40, 47, 52], [40, 45, 52], [38, 45, 50], [40, 47, 55]], tune: [null, [[0.4, 71, 0.35]], null, [[0.2, 68, 0.3]]] },
  // when it is good: a morning
  warm: { bar: 4.6, pad: 0.036, open: 980, chords: [[45, 52, 57, 61], [40, 52, 56, 64], [42, 54, 57, 61], [38, 50, 57, 66]], tune: [[[0, 73, 0.6], [0.4, 76, 0.5]], [[0.2, 71, 0.6], [0.6, 68, 0.5]], [[0, 69, 0.5], [0.5, 73, 0.6]], [[0.25, 74, 0.5], [0.7, 73, 0.4]]] },
  // Untitled Bus: what Alex put on the tape
  alexsong: { bar: 3.2, pad: 0.03, open: 900, loud: 1.1, len: 16, chords: [[52, 56, 59], [49, 56, 61], [45, 57, 61], [47, 54, 59]], tune: [[[0, 64], [0.25, 68], [0.5, 71], [0.75, 68, 0.7]], [[0, 61], [0.25, 68], [0.5, 73], [0.75, 71, 0.7]], [[0, 57], [0.25, 64], [0.5, 73], [0.62, 71], [0.75, 69, 0.8]], [[0, 59], [0.25, 66], [0.5, 71, 1.1], [0.75, 66, 0.6]]] },
};
