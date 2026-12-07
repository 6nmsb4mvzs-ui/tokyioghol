// Procedural city soundscape: traffic hum, rain, footsteps, crossing chirps,
// trains, crows by day, insects by night, thunder.
import { signalState } from '../world/signals.js';

export class Audio {
  constructor() {
    this.ctx = null;
    this.volume = 0.8;
    this.lastStep = 0;
    this.chirpT = 0;
    this.crowT = 8;
    this.bugT = 0;
  }
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = this.volume;
    const comp = c.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(c.destination);
    const len = c.sampleRate * 2;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    let b = 0;
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noise = buf;
    const bbuf = c.createBuffer(1, len, c.sampleRate);
    const bd = bbuf.getChannelData(0);
    for (let i = 0; i < len; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; bd[i] = b * 3.5; }
    this.brown = bbuf;
    const loop = (src, filters, gain) => {
      const s = c.createBufferSource(); s.buffer = src; s.loop = true;
      let node = s;
      for (const f of filters) { node.connect(f); node = f; }
      const g = c.createGain(); g.gain.value = gain;
      node.connect(g); g.connect(this.master);
      s.start();
      return g;
    };
    const lp = (f, q = 0.7) => { const n = c.createBiquadFilter(); n.type = 'lowpass'; n.frequency.value = f; n.Q.value = q; return n; };
    const hp = (f) => { const n = c.createBiquadFilter(); n.type = 'highpass'; n.frequency.value = f; return n; };
    const bp = (f, q) => { const n = c.createBiquadFilter(); n.type = 'bandpass'; n.frequency.value = f; n.Q.value = q; return n; };
    this.traffic = loop(this.brown, [lp(260)], 0);
    this.hum = loop(this.brown, [lp(900), hp(120)], 0);
    this.rainG = loop(this.noise, [hp(700), lp(7000)], 0);
    this.rainHeavy = loop(this.brown, [lp(1200)], 0);
    this.wind = loop(this.noise, [bp(500, 0.6)], 0);
    this.lp = lp; this.bp = bp; this.hp = hp;
  }
  setVolume(v) { this.volume = v; if (this.master) this.master.gain.value = v; }

  burst(freq, q, dur, gain, type = 'bandpass', at = 0) {
    const c = this.ctx;
    const s = c.createBufferSource(); s.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain();
    const t = c.currentTime + at;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }
  tone(f0, f1, dur, gain, type = 'sine', at = 0) {
    const c = this.ctx;
    const o = c.createOscillator(); o.type = type;
    const g = c.createGain();
    const t = c.currentTime + at;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  update(dt, g) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const c = this.ctx, now = c.currentTime;
    const p = g.player.pos;
    const set = (node, v) => node.gain.setTargetAtTime(v, now, 0.4);
    // distant city rumble, louder in busy districts
    const dist = g.city.districtAt(p.x, p.z);
    const indoorPark = dist.type === 'park';
    const busy = { neon: 1, entertainment: 0.9, towers: 0.8, office: 0.8, mixed: 0.7, upscale: 0.7, harbor: 0.5, oldtown: 0.5, residential: 0.35, park: 0.15, industrial: 0.4, port: 0.45, seaside: 0.3, alt: 0.6, suburb: 0.2, shotengai: 0.55 }[dist.type] || 0.5;
    set(this.traffic, 0.07 * busy * (1 - g.tod.night * 0.35));
    set(this.hum, (indoorPark ? 0.01 : 0.035) * (1 - g.tod.night * 0.4));
    const under = g.player.umbrellaOpen ? 1.25 : 1;
    set(this.rainG, g.weather.rain * 0.22 * under);
    set(this.rainHeavy, Math.max(0, g.weather.rain - 0.5) * 0.25);
    set(this.wind, (indoorPark ? 0.03 : 0.012) + g.weather.overcast * 0.02 + (p.y > 20 ? 0.06 : 0));
    // footsteps
    if (g.player.stepEvent !== this.lastStep) {
      this.lastStep = g.player.stepEvent;
      const wet = g.weather.wet;
      const run = g.player.speed > 4;
      this.burst(900 + Math.random() * 500, 1.2, 0.08, (run ? 0.22 : 0.13), 'bandpass');
      if (wet > 0.3) this.burst(3500 + Math.random() * 1500, 0.8, 0.12, 0.08 * wet, 'bandpass');
    }
    if (g.player.landed) { g.player.landed = false; this.burst(500, 1, 0.15, 0.3, 'lowpass'); }
    // pedestrian crossing chirps near signals with walk phase
    this.chirpT -= dt;
    if (this.chirpT <= 0) {
      let best = null, bd = 45;
      for (const n of g.city.chunkAt(p.x, p.z).nodes) if (n.signal) { const d = Math.hypot(n.x - p.x, n.z - p.z); if (d < bd) { bd = d; best = n; } }
      if (best) {
        const st = signalState(best, g.signalTime);
        const walk = st.pedX || st.pedZ;
        if (walk) {
          const v = (1 - bd / 45) * 0.06;
          if (st.pedX && !st.scramble) { this.tone(2900, 2200, 0.09, v, 'sine'); this.tone(2900, 2200, 0.09, v, 'sine', 0.13); }
          else { this.tone(1800, 3200, 0.12, v, 'sine'); }
          this.chirpT = st.flash ? 0.35 : 0.9;
        } else this.chirpT = 0.5;
      } else this.chirpT = 1;
    }
    // crows by day, insects at night in green areas
    this.crowT -= dt;
    if (this.crowT <= 0) {
      this.crowT = 6 + Math.random() * 18;
      if (g.tod.night < 0.3 && g.weather.rain < 0.2) {
        const v = 0.05 + Math.random() * 0.04;
        for (let k = 0; k < 2 + (Math.random() * 2 | 0); k++) { this.tone(620, 420, 0.28, v, 'sawtooth', k * 0.42); this.burst(900, 3, 0.25, v * 0.6, 'bandpass', k * 0.42); }
      }
    }
    if (g.tod.night > 0.6 && g.weather.rain < 0.1) {
      this.bugT -= dt;
      if (this.bugT <= 0) {
        this.bugT = 0.18 + Math.random() * 0.3;
        const green = indoorPark ? 1 : 0.25;
        this.tone(4200 + Math.random() * 600, 4100, 0.05, 0.012 * green, 'sine');
      }
    }
    // thunder
    if (g.weather.thunderAt !== undefined) {
      g.weather.thunderAt -= dt;
      if (g.weather.thunderAt <= 0) { g.weather.thunderAt = undefined; this.burst(90, 0.5, 3.5, 0.7, 'lowpass'); this.burst(160, 0.5, 2.0, 0.4, 'lowpass', 0.2); }
    }
  }
}
