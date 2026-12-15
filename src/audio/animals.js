// Sounds of the city's animals (world/wildlife/system.js): a meow, a purr close up, barks
// (yaps from the small dogs), the pigeons' coo, crows' caws, sparrows' chirps, gulls' cries
// and the clatter of wings taking off. The wildlife system queues the events (already rate
// limited, and only near the camera); each is a short synthesised one-shot through its own
// panner on the street bus, so it is muffled indoors like the rest of the street.

const rr = (a, b) => a + Math.random() * (b - a);

export class AnimalSound {
  constructor(A) {
    this.A = A;
  }
  update(dt, g) {
    const W = g.wildlife;
    if (!W || !W.sounds.length) return;
    for (const e of W.sounds.splice(0)) this.play(e);
  }
  play(e) {
    const A = this.A, c = A.ctx, t = c.currentTime;
    const out = (ref) => A.at(e.x, e.y, e.z, ref, A.outF);
    switch (e.type) {
      case 'meow': {
        // a voiced glide up and down through a moving formant: "mi-aow"
        const o = out(1.6), dur = rr(0.45, 0.85), f0 = 560 * (e.pitch || 1);
        const s = c.createOscillator(); s.type = 'sawtooth';
        s.frequency.setValueAtTime(f0 * 0.82, t);
        s.frequency.linearRampToValueAtTime(f0 * 1.22, t + dur * 0.35);
        s.frequency.linearRampToValueAtTime(f0 * 0.78, t + dur);
        const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 3.5;
        f.frequency.setValueAtTime(800, t); f.frequency.linearRampToValueAtTime(1900, t + dur * 0.4); f.frequency.linearRampToValueAtTime(950, t + dur);
        const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 1300;
        const gg = c.createGain(), gl = c.createGain();
        gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(0.32, t + 0.06); gg.gain.linearRampToValueAtTime(0.26, t + dur * 0.6); gg.gain.linearRampToValueAtTime(0, t + dur);
        gl.gain.value = 0.25;
        s.connect(f); f.connect(gg); s.connect(l); l.connect(gl); gl.connect(gg); gg.connect(o);
        s.start(t); s.stop(t + dur + 0.05);
        break;
      }
      case 'purr': {
        // low rumble pulsing ~25 times a second, heard only right next to the cat
        const o = out(0.5), dur = rr(2, 3.2);
        const s = c.createBufferSource(); s.buffer = A.brown || A.noise;
        const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 220;
        const am = c.createGain(); am.gain.value = 0;
        const lfo = c.createOscillator(); lfo.frequency.value = rr(23, 27);
        const ld = c.createGain(); ld.gain.value = 0.5;
        lfo.connect(ld); ld.connect(am.gain);
        const env = c.createGain();
        env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(0.5, t + 0.3); env.gain.setValueAtTime(0.5, t + dur - 0.4); env.gain.linearRampToValueAtTime(0, t + dur);
        s.connect(l); l.connect(am); am.connect(env); env.connect(o);
        s.start(t, Math.random()); s.stop(t + dur + 0.05); lfo.start(t); lfo.stop(t + dur + 0.05);
        break;
      }
      case 'bark': {
        const o = out(3), n = 1 + Math.floor(Math.random() * 3), small = e.small;
        for (let k = 0; k < n; k++) {
          const at = k * rr(0.24, 0.34);
          const f0 = (small ? 620 : 300) * rr(0.92, 1.08);
          A.tone(f0, f0 * 0.72, small ? 0.09 : 0.13, small ? 0.18 : 0.26, 'square', at, o);
          A.burst(small ? 1500 : 800, 1.3, small ? 0.08 : 0.12, small ? 0.22 : 0.34, 'bandpass', at, o);
        }
        break;
      }
      case 'coo': {
        // a soft rolling "hoo-oo-oo"
        const o = out(1.4), f0 = rr(250, 300);
        A.tone(f0 * 1.2, f0, 0.22, 0.2, 'sine', 0, o);
        A.tone(f0 * 1.15, f0 * 0.85, 0.42, 0.22, 'sine', 0.26, o);
        A.tone(f0 * 0.95, f0 * 0.8, 0.3, 0.12, 'triangle', 0.72, o);
        break;
      }
      case 'caw': {
        const o = out(6), n = e.n || 2;
        for (let k = 0; k < n; k++) {
          const at = k * rr(0.36, 0.5);
          A.tone(rr(580, 660), rr(400, 440), 0.28, 0.2, 'sawtooth', at, o);
          A.burst(900, 3, 0.25, 0.14, 'bandpass', at, o);
        }
        break;
      }
      case 'chirp': {
        const o = out(1.4), n = e.n || 4;
        let at = 0;
        for (let k = 0; k < n; k++) {
          const f = rr(3400, 4900);
          A.tone(f, f * rr(0.75, 1.25), rr(0.04, 0.08), 0.1, 'sine', at, o);
          at += rr(0.08, 0.22);
        }
        break;
      }
      case 'gull': {
        // "kee-ow": a rising then falling cry through a nasal band
        const o = out(6), n = e.n || 2;
        const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 1.4;
        bp.connect(o);
        for (let k = 0; k < n; k++) {
          const at = k * rr(0.38, 0.52);
          A.tone(rr(850, 950), rr(1250, 1400), 0.09, 0.3, 'sawtooth', at, bp);
          A.tone(rr(1250, 1350), rr(700, 800), 0.3, 0.3, 'sawtooth', at + 0.08, bp);
        }
        break;
      }
      case 'flap': {
        // wings beating off the ground: soft thumps, a clatter for a group
        const o = out(1.6), n = Math.min(8, 3 + (e.n || 1));
        const rate = e.kind === 'sparrow' ? 0.05 : e.kind === 'gull' || e.kind === 'crow' ? 0.16 : 0.09;
        for (let k = 0; k < n; k++) A.burst(rr(500, 900), 0.7, 0.07, 0.3 * (1 - k / (n + 2)), 'bandpass', k * rate * rr(0.8, 1.2), o);
        break;
      }
    }
  }
}
