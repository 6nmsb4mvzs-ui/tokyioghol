// How the substances change what the player hears: a processing chain on the whole mix and a
// few sound layers of their own. The chain sits between the master bus and the compressor,
// beside the plain (dry) path, and is crossfaded in by the effects' strength:
//
//   master ─┬─ dry ───────────────────────────────────────────────────────────┬─► compressor
//           └─ lowpass (muffled, far away) ─ highpass (thin) ─ distortion ─      │
//              pitch shifter ─ vibrato ─ tremolo ─ stereo width ─ auto-pan ─┬─ wet ┤
//                                                    ├─ delay (feedback) ───────────┤
//                                                    └─ long reverb ────────────────┘
//
// The chain is built when an effect becomes audible and torn down (sources stopped, nodes
// disconnected) a few seconds after the last one has faded, so a sober game runs exactly the
// graph it always did. Its buffers (pitch ramps, reverb impulse, distortion curve) are made
// once and reused. The layers (a warm pad, a heartbeat, a high whine, a shimmer, an earthy
// drone, a hollow tone, chimes) live only while their substance does.
import { SUB } from '../subs/defs.js';

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const P = 0.1;   // the pitch shifter's grain (seconds)

export class AudioPerception {
  constructor(audio) {
    this.a = audio;
    this.chain = null;
    this.idle = 0;
    this.layers = new Map();     // substance id -> [layer]
    this.level = 0;              // loudness of the mix (0..1), for the sound-reactive visuals
    this.react = false;
    this.bufs = null;
  }

  // ---------------------------------------------------------------- buffers (made once)
  buffers() {
    if (this.bufs) return this.bufs;
    const c = this.a.ctx, sr = c.sampleRate, n = Math.floor(P * sr);
    const mk = (len, ch, fn) => { const b = c.createBuffer(ch, len, sr); for (let k = 0; k < ch; k++) { const d = b.getChannelData(k); for (let i = 0; i < len; i++) d[i] = fn(i, k); } return b; };
    // delay ramps: rising (the delay grows, pitch goes down), falling (pitch up); a crossfade
    // window that is silent exactly where its ramp jumps back
    const down = mk(n, 1, (i) => i / n), up = mk(n, 1, (i) => 1 - i / n), win = mk(n, 1, (i) => Math.sin((Math.PI * i) / n) ** 2);
    // a long, dark hall
    const L = Math.floor(sr * 3.4);
    let lp0 = 0, lp1 = 0;
    const ir = mk(L, 2, (i, k) => {
      const t = i / sr, x = Math.random() * 2 - 1;
      if (k === 0) { lp0 += (x - lp0) * (0.5 - t * 0.12); return lp0 * Math.exp(-t * 1.6) * (t < 0.02 ? t / 0.02 : 1) * 1.6; }
      lp1 += (x - lp1) * (0.5 - t * 0.12); return lp1 * Math.exp(-t * 1.6) * (t < 0.025 ? t / 0.025 : 1) * 1.6;
    });
    const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = (i / 1023) * 2 - 1; curve[i] = Math.tanh(x * 4) / Math.tanh(4); }
    this.bufs = { down, up, win, ir, curve };
    return this.bufs;
  }

  // ---------------------------------------------------------------- the chain
  build() {
    const c = this.a.ctx, B = this.buffers(), now = c.currentTime;
    const N = { srcs: [], nodes: [] };
    const node = (n) => { N.nodes.push(n); return n; };
    const gain = (v) => { const g = node(c.createGain()); g.gain.value = v; return g; };
    const filt = (type, f, q = 0.7) => { const n = node(c.createBiquadFilter()); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
    const osc = (f, type = 'sine') => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.start(); N.srcs.push(o); return o; };
    N.inp = gain(1);
    N.lp = filt('lowpass', 18000, 0.5); N.hp = filt('highpass', 20, 0.5);
    N.inp.connect(N.lp); N.lp.connect(N.hp);
    // distortion beside a clean path
    N.shp = node(c.createWaveShaper()); N.shp.curve = B.curve; N.shp.oversample = '2x';
    N.dClean = gain(1); N.dDirty = gain(0); N.dOut = gain(1);
    N.hp.connect(N.dClean); N.hp.connect(N.shp); N.shp.connect(N.dDirty); N.dClean.connect(N.dOut); N.dDirty.connect(N.dOut);
    // pitch shifter: two delay taps half a grain apart, each swept by a ramp and faded by a
    // window (the windows add up to one, so at no shift the sound passes unchanged)
    N.psOut = gain(1);
    const t0 = now + 0.05;
    const loopSrc = (buf, off) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.start(t0, off); N.srcs.push(s); return s; };
    N.taps = [0, P / 2].map((off) => {
      const dl = node(c.createDelay(0.5)); dl.delayTime.value = 0;
      const gDown = gain(0), gUp = gain(0), depth = gain(0), mix = gain(0);
      loopSrc(B.down, off).connect(gDown); loopSrc(B.up, off).connect(gUp);
      gDown.connect(depth); gUp.connect(depth); depth.connect(dl.delayTime);
      loopSrc(B.win, off).connect(mix.gain);
      N.dOut.connect(dl); dl.connect(mix); mix.connect(N.psOut);
      return { gDown, gUp, depth };
    });
    // vibrato: a short delay whose length wobbles
    N.vib = node(c.createDelay(0.05)); N.vib.delayTime.value = 0.006;
    N.vibLfo = osc(3); N.vibD = gain(0); N.vibLfo.connect(N.vibD); N.vibD.connect(N.vib.delayTime);
    N.psOut.connect(N.vib);
    // tremolo
    N.trem = gain(1); N.tremLfo = osc(4); N.tremD = gain(0); N.tremLfo.connect(N.tremD); N.tremD.connect(N.trem.gain);
    N.vib.connect(N.trem);
    // stereo width: the right channel a few milliseconds late
    N.split = node(c.createChannelSplitter(2)); N.merge = node(c.createChannelMerger(2));
    N.haas = node(c.createDelay(0.05)); N.haas.delayTime.value = 0;
    // (upmixed to two channels first: a splitter fed mono would leave the right side silent)
    N.up = gain(1); N.up.channelCount = 2; N.up.channelCountMode = 'explicit'; N.up.channelInterpretation = 'speakers';
    N.trem.connect(N.up); N.up.connect(N.split); N.split.connect(N.merge, 0, 0); N.split.connect(N.haas, 1); N.haas.connect(N.merge, 0, 1);
    // auto-pan
    N.pan = node(c.createStereoPanner()); N.panLfo = osc(0.15); N.panD = gain(0); N.panLfo.connect(N.panD); N.panD.connect(N.pan.pan);
    N.merge.connect(N.pan);
    // outputs: the processed mix, a feedback delay, a long reverb
    N.wet = gain(0); N.pan.connect(N.wet); N.wet.connect(this.a.comp);
    N.dSend = gain(0); N.dly = node(c.createDelay(2)); N.dly.delayTime.value = 0.3; N.dLp = filt('lowpass', 2600, 0.5); N.dFb = gain(0.3); N.dOutG = gain(1);
    N.pan.connect(N.dSend); N.dSend.connect(N.dly); N.dly.connect(N.dLp); N.dLp.connect(N.dFb); N.dFb.connect(N.dly); N.dLp.connect(N.dOutG); N.dOutG.connect(this.a.comp);
    N.vSend = gain(0); N.conv = node(c.createConvolver()); N.conv.buffer = B.ir; N.vOut = gain(0.7);
    N.pan.connect(N.vSend); N.vSend.connect(N.conv); N.conv.connect(N.vOut); N.vOut.connect(this.a.comp);
    // the mix's loudness (for synesthesia)
    N.an = node(c.createAnalyser()); N.an.fftSize = 512; N.anBuf = new Float32Array(512);
    N.anSink = gain(0); this.a.master.connect(N.an); N.an.connect(N.anSink); N.anSink.connect(this.a.comp);
    this.a.master.connect(N.inp);
    this.chain = N;
    this.idle = 0;
  }
  teardown() {
    const N = this.chain;
    if (!N) return;
    try { this.a.master.disconnect(N.inp); } catch (e) { /* already */ }
    try { this.a.master.disconnect(N.an); } catch (e) { /* already */ }
    for (const s of N.srcs) { try { s.stop(); } catch (e) { /* stopped */ } try { s.disconnect(); } catch (e) { /* gone */ } }
    for (const n of N.nodes) { try { n.disconnect(); } catch (e) { /* gone */ } }
    this.chain = null;
    this.a.dry.gain.setTargetAtTime(1, this.a.ctx.currentTime, 0.05);
  }

  // ---------------------------------------------------------------- per frame
  // o: the blended effect parameters; aud: their audible strength; stack: for the layers
  update(dt, o, aud, stack) {
    const c = this.a.ctx;
    if (!c) return;
    const now = c.currentTime;
    const want = aud > 0.0008;
    if (want && !this.chain) this.build();
    const N = this.chain;
    if (N) {
      const T = (p, v, k = 0.25) => p.setTargetAtTime(v, now, k);
      // equal-power crossfade from the plain mix to the processed one
      const mix = clamp(aud * 1.5, 0, 1), a = (mix * Math.PI) / 2;
      const dist = o.distance;
      T(this.a.dry.gain, Math.cos(a), 0.3);
      T(N.wet.gain, Math.sin(a) * (1 - dist * 0.35), 0.3);
      const m = clamp(o.muffle + dist * 0.5, 0, 0.9);
      T(N.lp.frequency, 18000 * Math.pow(500 / 18000, m), 0.3);
      T(N.hp.frequency, 20 + o.thin * 700, 0.3);
      T(N.dDirty.gain, o.drive * 0.6, 0.3); T(N.dClean.gain, 1 - o.drive * 0.45, 0.3);
      const s = o.pitch, depth = Math.abs(s) * P;
      for (const tp of N.taps) { T(tp.depth.gain, depth, 0.4); T(tp.gDown.gain, s < 0 ? 1 : 0, 0.05); T(tp.gUp.gain, s < 0 ? 0 : 1, 0.05); }
      T(N.vibLfo.frequency, o.vibRate, 0.5); T(N.vibD.gain, o.vibrato * 0.0028, 0.4);
      T(N.tremLfo.frequency, o.tremRate, 0.5); T(N.tremD.gain, o.tremolo * 0.5, 0.3); T(N.trem.gain, 1 - o.tremolo * 0.5, 0.3);
      T(N.haas.delayTime, o.width * 0.016, 0.6);
      T(N.panLfo.frequency, o.panRate, 0.8); T(N.panD.gain, o.pan, 0.5);
      T(N.dly.delayTime, o.delayTime, 0.8); T(N.dFb.gain, o.delayFb, 0.4); T(N.dSend.gain, o.delay * mix, 0.3);
      T(N.vSend.gain, (o.reverb * 0.9 + dist * 0.4) * mix, 0.4);
      // loudness for synesthesia: fast up, slow down
      if (this.react) {
        N.an.getFloatTimeDomainData(N.anBuf);
        let e = 0;
        for (let i = 0; i < N.anBuf.length; i += 2) e += N.anBuf[i] * N.anBuf[i];
        const rms = Math.sqrt(e / (N.anBuf.length / 2)), lv = clamp((rms - 0.008) * 9, 0, 1);
        this.level += (lv - this.level) * (lv > this.level ? 0.5 : 1 - Math.exp(-dt * 2.5));
      } else this.level *= Math.exp(-dt * 3);
      // gone quiet for a while: take the chain down
      if (!want) { this.idle += dt; if (this.idle > 4) this.teardown(); } else this.idle = 0;
    }
    this.updateLayers(dt, o, stack, now);
  }

  // ---------------------------------------------------------------- layers
  updateLayers(dt, o, stack, now) {
    const seen = new Set();
    this.react = false;
    for (const id in stack.agg) {
      const d = SUB[id] && SUB[id].layers;
      const w = stack.weight(id);
      if (SUB[id] && SUB[id].react && w > 0.01) this.react = true;
      if (!d) continue;
      seen.add(id);
      let L = this.layers.get(id);
      if (!L && w > 0.01) { L = d.map((k) => this.layer(k)); this.layers.set(id, L); }
      if (L) for (const l of L) l.update(now, w, o, dt);
    }
    for (const [id, L] of this.layers) {
      const w = seen.has(id) ? stack.weight(id) : 0;
      if (w < 0.004) { for (const l of L) l.stop(); this.layers.delete(id); }
    }
  }

  layer(kind) {
    const c = this.a.ctx, dest = this.a.master, now = c.currentTime;
    const srcs = [], nodes = [];
    const out = c.createGain(); out.gain.value = 0; out.connect(dest); nodes.push(out);
    const osc = (f, type = 'sine', to = out, g = 1) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; const gg = c.createGain(); gg.gain.value = g; o.connect(gg); gg.connect(to); o.start(); srcs.push(o); nodes.push(gg); return { o, g: gg }; };
    const noise = (to) => { const s = c.createBufferSource(); s.buffer = this.a.noise; s.loop = true; s.connect(to); s.start(0, Math.random()); srcs.push(s); return s; };
    const filt = (type, f, q, to) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); nodes.push(n); return n; };
    const L = { srcs, nodes, out, next: now + 0.5, update: null, stop: () => {
      out.gain.setTargetAtTime(0, c.currentTime, 0.1);
      const t = c.currentTime + 0.6;
      for (const s of srcs) { try { s.stop(t); } catch (e) { /* stopped */ } }
      setTimeout(() => { for (const n of nodes) { try { n.disconnect(); } catch (e) { /* gone */ } } for (const s of srcs) { try { s.disconnect(); } catch (e) { /* gone */ } } }, 900);
    } };
    const level = (v, k = 0.6) => out.gain.setTargetAtTime(v, c.currentTime, k);
    // a short decaying tone into out (heartbeats, chimes)
    const ping = (t, f0, f1, dur, v, type = 'sine') => {
      const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
      o.onended = () => { o.disconnect(); g.disconnect(); };
    };
    switch (kind) {
      case 'pad': {
        // a warm, slow pad, swelling
        const lp = filt('lowpass', 520, 0.8, out);
        osc(110, 'triangle', lp, 0.5); osc(110.7, 'triangle', lp, 0.5); osc(164.8, 'sine', lp, 0.35);
        L.update = (t, w) => level(0.035 * w * (0.75 + 0.25 * Math.sin(t * 0.21)));
        break;
      }
      case 'heart':
        // lub-dub, scheduled a little ahead
        L.update = (t, w, o) => {
          level(1, 0.1);
          const rate = o.heartRate || 1.2;
          while (L.next < t + 0.15) { const v = 0.35 * w * Math.min(1, o.heart * 1.6); ping(L.next, 62, 38, 0.16, v); ping(L.next + 0.15 / Math.max(1, rate * 0.7), 55, 34, 0.14, v * 0.7); L.next += 1 / rate; }
          if (L.next > t + 3) L.next = t + 0.1;
        };
        break;
      case 'whine': {
        const w0 = osc(7600, 'sine', out, 1); osc(7613, 'sine', out, 0.6);
        L.update = (t, w) => { level(0.0022 * w); w0.o.frequency.setTargetAtTime(7600 + Math.sin(t * 0.13) * 40, t, 0.5); };
        break;
      }
      case 'shimmer': {
        // high partials beating slowly, and a breath of filtered noise sweeping up and down
        const ps = [1320, 1981, 2643, 3302, 3961].map((f, i) => osc(f * (1 + i * 0.0007), 'sine', out, 0.2));
        const bp = filt('bandpass', 1200, 6, out); const ng = c.createGain(); ng.gain.value = 0.25; ng.connect(bp); nodes.push(ng); noise(ng);
        L.update = (t, w) => {
          level(0.016 * w);
          ps.forEach((p, i) => p.g.gain.setTargetAtTime(0.12 + 0.12 * Math.sin(t * (0.3 + i * 0.07) + i), t, 0.3));
          bp.frequency.setTargetAtTime(1600 + 1300 * Math.sin(t * 0.17), t, 0.4);
        };
        break;
      }
      case 'earth': {
        // a low, earthy drone that breathes
        const lp = filt('lowpass', 200, 2.5, out);
        osc(55, 'sawtooth', lp, 0.4); osc(82.6, 'sawtooth', lp, 0.3); osc(54.7, 'sine', lp, 0.5);
        L.update = (t, w) => { level(0.05 * w); lp.frequency.setTargetAtTime(170 + 110 * (0.5 + 0.5 * Math.sin(t * 0.25)), t, 0.4); };
        break;
      }
      case 'hollow': {
        // a hollow ringing, drifting between the ears, over a deep hum
        const pn = c.createStereoPanner(); pn.connect(out); nodes.push(pn);
        const bp = filt('bandpass', 420, 14, pn); const ng = c.createGain(); ng.gain.value = 1.2; ng.connect(bp); nodes.push(ng); noise(ng);
        osc(70, 'sine', out, 0.35);
        L.update = (t, w) => { level(0.03 * w); pn.pan.setTargetAtTime(Math.sin(t * 0.09) * 0.8, t, 0.5); bp.frequency.setTargetAtTime(420 + 60 * Math.sin(t * 0.05), t, 0.5); };
        break;
      }
      case 'bells': {
        // chimes from nowhere, in a pentatonic scale
        const SC = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7];
        L.update = (t, w) => {
          level(1, 0.1);
          if (t > L.next) {
            const f = SC[Math.floor(Math.random() * SC.length)], v = 0.05 * w;
            ping(t, f, f * 0.999, 2.2, v); ping(t, f * 2.76, f * 2.75, 1.1, v * 0.35); ping(t, f * 5.4, f * 5.39, 0.5, v * 0.15);
            L.next = t + 1.1 + Math.random() * 3;
          }
        };
        break;
      }
      default: L.update = () => {};
    }
    return L;
  }

  // everything off at once (a new game)
  reset() {
    for (const L of this.layers.values()) for (const l of L) l.stop();
    this.layers.clear();
    this.teardown();
    this.level = 0;
  }
}
