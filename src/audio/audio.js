// Procedural city soundscape: traffic hum, rain, footsteps, crossing chirps, crows by day,
// insects by night, thunder; and spatial sources placed in the world: vending machines,
// outdoor AC units and transformers humming where they stand (a few pooled voices follow
// the nearest ones), rain dripping off awnings and water lapping near canals, rivers and the
// sea. The trains and buses have their own sounds (transit.js), and so do the cars (cars.js)
// and the cats, dogs and birds (animals.js), and the people in the streets (crowd.js); the crows
// heard without a place are only a distant few now that the real ones call from where they sit.
//
// Indoors (interiors/manager.js reports how far inside the player is): the street goes
// through a muffling bus (lowpass and quieter), the venue's own machines (fridges, the air
// conditioner, washers, arcade cabinets, the club's bass through the walls) play as spatial
// voices, doors open and close with their own sounds, footsteps take the floor's timbre and a
// short room reverb, and the venue plays its background music (music.js).
import { signalState } from '../world/signals.js';
import { Music, styleFor } from './music.js';
import { TransitSound } from './transit.js';
import { CarSound } from './cars.js';
import { AnimalSound } from './animals.js';
import { ParkSound } from './park.js';
import { CrowdSound } from './crowd.js';
import { PlayerSound } from './player.js';
import { AudioPerception } from './perception.js';

// spatial sources: voices per kind, audible range, distance falloff, level
const KINDS = {
  vend: { n: 3, range: 16, ref: 1.6, roll: 1.4, gain: 0.5 },
  ac: { n: 3, range: 18, ref: 2, roll: 1.3, gain: 0.32 },
  hum: { n: 2, range: 13, ref: 1.6, roll: 1.4, gain: 0.45 },
  // inside venues
  fridge: { n: 3, range: 10, ref: 1.1, roll: 1.6, gain: 0.3 },
  aircon: { n: 2, range: 9, ref: 1.1, roll: 1.5, gain: 0.2 },
  washer: { n: 2, range: 11, ref: 1.2, roll: 1.4, gain: 0.4 },
  arcade: { n: 2, range: 26, ref: 3, roll: 1.3, gain: 0.22 },
  bass: { n: 1, range: 45, ref: 4, roll: 1.1, gain: 0.55 },
  // the underground's escalators
  escal: { n: 2, range: 18, ref: 1.8, roll: 1.4, gain: 0.3 },
};
// kinds whose sound the venue's music replaces once the player is inside
const MUSICAL = { arcade: 1, bass: 1 };
// a muffled source: lowpass cutoff and level for a muffling amount 0..1
const mufF = (m) => 18000 * Math.pow(480 / 18000, m);
const mufG = (m) => 1 - 0.6 * m;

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
    // (the plain path to the compressor; the substances' processing chain is crossfaded in
    // beside it while it is needed, see perception.js)
    this.comp = comp;
    this.dry = c.createGain();
    this.master.connect(this.dry); this.dry.connect(comp); comp.connect(c.destination);
    // the street: everything outdoors goes through this bus, muffled when the player is inside
    this.outF = c.createBiquadFilter(); this.outF.type = 'lowpass'; this.outF.frequency.value = 18000; this.outF.Q.value = 0.5;
    this.outG = c.createGain(); this.outF.connect(this.outG); this.outG.connect(this.master);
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
    const loop = (src, filters, gain, dest = this.outF) => {
      const s = c.createBufferSource(); s.buffer = src; s.loop = true;
      let node = s;
      for (const f of filters) { node.connect(f); node = f; }
      const g = c.createGain(); g.gain.value = gain;
      node.connect(g); g.connect(dest);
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
    this.water = loop(this.noise, [bp(700, 0.5), lp(1800)], 0);
    this.lp = lp; this.bp = bp; this.hp = hp;
    // indoors: a short room reverb (footsteps, doors, things used), a quiet room tone, music
    const ir = c.createBuffer(2, Math.floor(c.sampleRate * 0.9), c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d2 = ir.getChannelData(ch);
      for (let i = 0; i < d2.length; i++) { const t = i / c.sampleRate; d2[i] = (Math.random() * 2 - 1) * Math.exp(-t * 7) * (t < 0.008 ? t / 0.008 : 1); }
    }
    this.verb = c.createConvolver(); this.verb.buffer = ir;
    this.verbIn = c.createGain(); this.verbIn.gain.value = 0;
    this.verbIn.connect(this.verb); this.verb.connect(this.master);
    this.steps = c.createGain(); this.steps.connect(this.master); this.steps.connect(this.verbIn);
    this.room = loop(this.brown, [lp(320), hp(40)], 0, this.master);
    this.music = new Music(this, this.master);
    // pooled positional voices per kind of emitter
    this.pools = {};
    for (const k in KINDS) {
      this.pools[k] = [];
      for (let i = 0; i < KINDS[k].n; i++) this.pools[k].push(this.voice(k));
    }
    this.scanT = 0;
    this.dripT = 0;
    this.tr = new TransitSound(this);
    this.cars = new CarSound(this);
    this.animals = new AnimalSound(this);
    this.park = new ParkSound(this);
    this.crowd = new CrowdSound(this);
    this.pl = new PlayerSound(this);
    this.fx = new AudioPerception(this);
  }
  // a looping positional voice of one kind: sound graph -> gain -> panner -> master
  voice(kind) {
    const c = this.ctx, K = KINDS[kind];
    const pan = c.createPanner();
    pan.panningModel = 'equalpower'; pan.distanceModel = 'inverse';
    pan.refDistance = K.ref; pan.rolloffFactor = K.roll; pan.maxDistance = K.range * 2;
    const out = c.createGain(); out.gain.value = 0;
    const muf = c.createBiquadFilter(); muf.type = 'lowpass'; muf.frequency.value = 18000; muf.Q.value = 0.5;
    out.connect(muf); muf.connect(pan); pan.connect(this.master);
    const srcs = [];
    const noise = (buf, filters, g) => {
      const s = c.createBufferSource(); s.buffer = buf; s.loop = true;
      let node = s;
      for (const f of filters) { node.connect(f); node = f; }
      const gg = c.createGain(); gg.gain.value = g; node.connect(gg); gg.connect(out);
      s.start(0, Math.random() * 1.5); srcs.push(s);
    };
    const osc = (f, g, type = 'sine') => {
      const o = c.createOscillator(); o.type = type; o.frequency.value = f * (1 + (Math.random() - 0.5) * 0.004);
      const gg = c.createGain(); gg.gain.value = g; o.connect(gg); gg.connect(out); o.start(); srcs.push(o);
    };
    // a level LFO on a voice's last source (pulsing machines, a kick drum through the wall)
    const lfo = (rate, depth, type = 'sine') => {
      const node = this._lastG, o = c.createOscillator(); o.type = type; o.frequency.value = rate;
      const d = c.createGain(); d.gain.value = depth; o.connect(d); d.connect(node.gain); o.start(); srcs.push(o);
    };
    const gated = (f, g, type, rate, depth, lfoType) => {
      const o = c.createOscillator(); o.type = type; o.frequency.value = f;
      const gg = c.createGain(); gg.gain.value = g; o.connect(gg); gg.connect(out); o.start(); srcs.push(o);
      this._lastG = gg; lfo(rate, depth, lfoType);
    };
    if (kind === 'vend') { noise(this.brown, [this.lp(240)], 0.5); osc(100, 0.05); osc(200, 0.025, 'triangle'); noise(this.noise, [this.bp(3200, 2)], 0.012); }
    else if (kind === 'ac') { noise(this.noise, [this.bp(420, 0.9)], 0.5); noise(this.brown, [this.lp(160)], 0.5); osc(50, 0.05); }
    else if (kind === 'hum') { osc(100, 0.06); osc(200, 0.03); osc(300, 0.014); osc(400, 0.006); }
    else if (kind === 'fridge') { noise(this.brown, [this.lp(170)], 0.45); osc(50, 0.035); osc(100, 0.03, 'triangle'); noise(this.noise, [this.bp(2300, 4)], 0.006); }
    else if (kind === 'escal') { noise(this.brown, [this.lp(300)], 0.5); osc(98, 0.02, 'triangle'); noise(this.noise, [this.bp(1500, 3)], 0.02); }
    else if (kind === 'aircon') { noise(this.noise, [this.bp(800, 0.7)], 0.28); noise(this.brown, [this.lp(220)], 0.3); }
    else if (kind === 'washer') { noise(this.brown, [this.lp(180)], 0.35); gated(42, 0.05, 'sine', 0.55, 0.05); noise(this.noise, [this.bp(600, 1.2)], 0.04); }
    else if (kind === 'arcade') {
      noise(this.noise, [this.bp(2400, 0.8)], 0.03);
      gated(523, 0.012, 'square', 3.1, 0.012, 'square'); gated(659, 0.01, 'square', 4.7, 0.01, 'square'); gated(784, 0.009, 'square', 6.3, 0.009, 'square'); gated(196, 0.02, 'square', 2.05, 0.02, 'square');
    }
    else if (kind === 'bass') {
      // a kick on every beat (a decaying level each beat: a falling sawtooth) and a low bassline
      gated(52, 0.5, 'sine', 2.05, -0.5, 'sawtooth'); gated(41, 0.12, 'triangle', 4.1, 0.12, 'square');
    }
    return { kind, out, muf, pan, srcs, em: null };
  }
  place(pan, x, y, z) {
    const t = this.ctx.currentTime;
    if (pan.positionX) { pan.positionX.setTargetAtTime(x, t, 0.05); pan.positionY.setTargetAtTime(y, t, 0.05); pan.positionZ.setTargetAtTime(z, t, 0.05); }
    else pan.setPosition(x, y, z);
  }
  listen(cam) {
    const L = this.ctx.listener, t = this.ctx.currentTime;
    const p = cam.position, f = this._f || (this._f = cam.position.clone()), u = this._u || (this._u = cam.up.clone());
    cam.getWorldDirection(f); u.set(0, 1, 0).applyQuaternion(cam.quaternion);
    if (L.positionX) {
      L.positionX.setTargetAtTime(p.x, t, 0.03); L.positionY.setTargetAtTime(p.y, t, 0.03); L.positionZ.setTargetAtTime(p.z, t, 0.03);
      L.forwardX.setTargetAtTime(f.x, t, 0.03); L.forwardY.setTargetAtTime(f.y, t, 0.03); L.forwardZ.setTargetAtTime(f.z, t, 0.03);
      L.upX.setTargetAtTime(u.x, t, 0.03); L.upY.setTargetAtTime(u.y, t, 0.03); L.upZ.setTargetAtTime(u.z, t, 0.03);
    } else { L.setPosition(p.x, p.y, p.z); L.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z); }
  }
  // a one-shot's own panner at a world position
  at(x, y, z, ref = 2, dest = this.master) {
    const pan = this.ctx.createPanner();
    pan.panningModel = 'equalpower'; pan.distanceModel = 'inverse'; pan.refDistance = ref; pan.rolloffFactor = 1.3;
    if (pan.positionX) { pan.positionX.value = x; pan.positionY.value = y; pan.positionZ.value = z; } else pan.setPosition(x, y, z);
    pan.connect(dest);
    return pan;
  }
  setVolume(v) { this.volume = v; if (this.master) this.master.gain.value = v; }

  burst(freq, q, dur, gain, type = 'bandpass', at = 0, dest = null) {
    const c = this.ctx;
    const s = c.createBufferSource(); s.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain();
    const t = c.currentTime + at;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.master);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }
  tone(f0, f1, dur, gain, type = 'sine', at = 0, dest = null) {
    const c = this.ctx;
    const o = c.createOscillator(); o.type = type;
    const g = c.createGain();
    const t = c.currentTime + at;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  update(dt, g) {
    const I = g.interiors;
    // one-shots from the venues (doors, switches, machines): dropped while there is no sound
    let shots = I && I.sounds.length ? I.sounds.splice(0) : null;
    const St = g.street;
    if (St && St.sounds.length) { const ss = St.sounds.splice(0); shots = shots ? shots.concat(ss) : ss; }
    if (g.metro && g.metro.sounds.length) { const ss = g.metro.sounds.splice(0); shots = shots ? shots.concat(ss) : ss; }
    if (!this.ctx || this.ctx.state !== 'running') return;
    const c = this.ctx, now = c.currentTime;
    const p = g.player.pos;
    // indoors: the street muffled, the room's reverb, tone and music
    const ik = Math.max(I ? I.indoorK : 0, g.story && g.story.under ? 1 : 0), inV = I && I.inside;
    this.indoorK = ik; this.insideId = inV ? inV.id : -1;
    // (aboard a train or bus the street comes through the car's windows and walls)
    // (in a car with the doors shut: through its cabin, much more so in the cabin view)
    const tk = g.transit ? g.transit.indoorK * 0.75 : 0;
    const ck = g.traffic ? g.traffic.indoorK * (g.player.fp || g.player.aboard ? 0.62 : 0.22) : 0;
    // (headphones on: the street dulled under the music)
    const hk = g.player.anim.items.hp.w * 0.5, ok = Math.max(ik, tk, ck, hk);
    this.outF.frequency.setTargetAtTime(mufF(ok), now, 0.12);
    this.outG.gain.setTargetAtTime(mufG(ok), now, 0.12);
    this.verbIn.gain.setTargetAtTime(ik * (inV && (inV.kind === 'lobby' || inV.kind === 'atrium' || inV.kind === 'walkup') ? 0.5 : g.metro && g.metro.under ? 0.46 : 0.28), now, 0.2);
    this.room.gain.setTargetAtTime(ik * 0.018, now, 0.3);
    this.music.update(inV && ik > 0.01 ? styleFor(inV.kind, inV.variant, inV.theme && inV.theme.mode) : null, ik);
    if (shots) for (const s of shots) this.oneShot(s, g);
    // the substances: the city's ambience louder or quieter, swelling (perception.js does the rest)
    const so = g.subs ? g.subs.stack.out : null;
    const amb = so ? Math.max(0.1, (1 + so.amb) * (1 + so.ambSwell * 0.45 * Math.sin(now * 0.23))) : 1;
    this.ambK = amb;
    const set = (node, v) => node.gain.setTargetAtTime(v * amb, now, 0.4);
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
    // the player's footsteps, landings, skateboard, items and headphones (player.js)
    this.pl.update(dt, g);
    // pedestrian crossing chirps near signals with walk phase
    this.chirpT -= dt;
    if (this.chirpT <= 0) {
      let best = null, bd = 45;
      for (const n of g.city.chunkAt(p.x, p.z).nodes) if (n.signal && n.zeb) { const d = Math.hypot(n.x - p.x, n.z - p.z); if (d < bd) { bd = d; best = n; } }
      if (best) {
        const st = signalState(best, g.signalTime);
        const walk = st.pedX || st.pedZ;
        if (walk) {
          const v = (1 - bd / 45) * 0.06;
          if (st.pedX && !st.scramble) { this.tone(2900, 2200, 0.09, v, 'sine', 0, this.outF); this.tone(2900, 2200, 0.09, v, 'sine', 0.13, this.outF); }
          else { this.tone(1800, 3200, 0.12, v, 'sine', 0, this.outF); }
          this.chirpT = st.flash ? 0.35 : 0.9;
        } else this.chirpT = 0.5;
      } else this.chirpT = 1;
    }
    // distant crows by day (the near ones call from their perches), insects at night in green
    // areas
    this.crowT -= dt;
    if (this.crowT <= 0) {
      this.crowT = 25 + Math.random() * 40;
      if (g.tod.night < 0.3 && g.weather.rain < 0.2) {
        const v = 0.02 + Math.random() * 0.02;
        for (let k = 0; k < 2 + (Math.random() * 2 | 0); k++) { this.tone(620, 420, 0.28, v, 'sawtooth', k * 0.42, this.outF); this.burst(900, 3, 0.25, v * 0.6, 'bandpass', k * 0.42, this.outF); }
      }
    }
    if (g.tod.night > 0.6 && g.weather.rain < 0.1) {
      this.bugT -= dt;
      if (this.bugT <= 0) {
        this.bugT = 0.18 + Math.random() * 0.3;
        const green = indoorPark ? 1 : 0.25;
        this.tone(4200 + Math.random() * 600, 4100, 0.05, 0.012 * green, 'sine', 0, this.outF);
      }
    }
    this.spatial(dt, g);
    this.tr.update(dt, g);
    this.cars.update(dt, g);
    this.animals.update(dt, g);
    this.park.update(dt, g);
    this.crowd.update(dt, g);
    // thunder
    if (g.weather.thunderAt !== undefined) {
      g.weather.thunderAt -= dt;
      if (g.weather.thunderAt <= 0) { g.weather.thunderAt = undefined; this.burst(90, 0.5, 3.5, 0.7, 'lowpass', 0, this.outF); this.burst(160, 0.5, 2.0, 0.4, 'lowpass', 0.2, this.outF); }
    }
    // the substances: the processing chain on the whole mix, and their own sound layers
    if (g.subs) this.fx.update(dt, so, g.subs.stack.audible, g.subs.stack);
  }

  // one footstep on a floor (null: the street)
  footstep(floor, k) {
    const d = this.steps, r = Math.random;
    switch (floor) {
      case 'wood': this.burst(420 + r() * 160, 1.4, 0.09, 0.14 * k, 'bandpass', 0, d); this.tone(170 + r() * 30, 110, 0.07, 0.05 * k, 'sine', 0, d); this.burst(2000, 2, 0.025, 0.03 * k, 'bandpass', 0.005, d); break;
      case 'tile': case 'stone': this.burst(2300 + r() * 700, 1.6, 0.045, 0.1 * k, 'bandpass', 0, d); this.burst(800 + r() * 300, 1, 0.06, 0.08 * k, 'bandpass', 0, d); break;
      case 'vinyl': this.burst(1200 + r() * 400, 1.2, 0.06, 0.1 * k, 'bandpass', 0, d); if (r() < 0.12) this.tone(2300, 2700, 0.035, 0.008, 'sine', 0.02, d); break;
      case 'carpet': this.burst(450 + r() * 150, 0.8, 0.1, 0.07 * k, 'lowpass', 0, d); break;
      case 'tatami': this.burst(700 + r() * 200, 0.8, 0.09, 0.06 * k, 'bandpass', 0, d); this.burst(3200, 0.6, 0.06, 0.02 * k, 'highpass', 0.01, d); break;
      default: this.burst(900 + r() * 500, 1.2, 0.08, 0.13 * k, 'bandpass', 0, d);
    }
  }

  // a venue's one-shot sound at its place: doors, switches, machines, seats
  oneShot(s, g) {
    const pan = this.at(s.x, s.y, s.z, 1.6);
    // through the room's reverb when it is the room the player is in (or at its door)
    if (this.indoorK > 0.05) pan.connect(this.verbIn);
    const B = (f, q, dur, gain, type = 'bandpass', at = 0) => this.burst(f, q, dur, gain, type, at, pan);
    const T = (f0, f1, dur, gain, type = 'sine', at = 0) => this.tone(f0, f1, dur, gain, type, at, pan);
    let life = 2.5;
    switch (s.type) {
      case 'auto-open':
        B(600, 0.6, 0.8, 0.08, 'lowpass'); B(2400, 0.8, 0.5, 0.02);
        // a two-note door chime in the convenience store
        if (s.kind === 'konbini') { T(1568, 1568, 0.7, 0.045, 'sine', 0.05); T(3136, 3136, 0.3, 0.008, 'sine', 0.05); T(1319, 1319, 1.1, 0.045, 'sine', 0.4); T(2638, 2638, 0.4, 0.008, 'sine', 0.4); }
        break;
      // a ticket gate: two short beeps and the flaps
      case 'gate': T(1760, 1760, 0.09, 0.03, 'square'); T(2093, 2093, 0.12, 0.028, 'square', 0.11); B(420, 1.2, 0.12, 0.09, 'bandpass', 0.05); break;
      case 'auto-close': B(520, 0.6, 0.7, 0.06, 'lowpass'); B(190, 1, 0.1, 0.08, 'lowpass', 0.62); break;
      case 'slide-open': case 'slide-close': {
        // a wooden frame rattling in its track
        for (let i = 0; i < 9; i++) B(1000 + Math.random() * 700, 3, 0.035, 0.035 + Math.random() * 0.02, 'bandpass', i * 0.04 + Math.random() * 0.02);
        B(300, 0.7, 0.45, 0.05, 'lowpass');
        if (s.type === 'slide-close') B(320, 1.5, 0.08, 0.14, 'bandpass', 0.5);
        // a little bell on the door of small shops and eateries
        if (s.type === 'slide-open' && (s.kind === 'restaurant' || s.kind === 'vintage' || s.kind === 'cafe' || s.kind === 'bar')) for (let i = 0; i < 4; i++) T(3300 + Math.random() * 500, 3200, 0.35, 0.012, 'sine', 0.02 + i * 0.07);
        break;
      }
      case 'swing-open':
        B(3000, 4, 0.025, 0.08); B(1800, 3, 0.03, 0.04, 'bandpass', 0.03);
        if (s.steel) B(180, 1.2, 0.18, 0.1, 'lowpass', 0.05);
        else T(290, 340, 0.45, 0.01, 'sawtooth', 0.08);
        break;
      case 'swing-close':
        B(140, 0.8, 0.22, 0.25, 'lowpass', 0.02); B(3200, 4, 0.02, 0.07);
        if (s.steel) T(430, 425, 0.6, 0.02, 'triangle', 0.02);
        break;
      case 'lift-open': case 'lift-close': B(240, 0.7, 1.1, 0.05, 'lowpass'); B(1300, 1, 0.9, 0.01); break;
      case 'lift-run': B(90, 0.8, s.dur || 2, 0.16, 'lowpass'); B(420, 1.5, s.dur || 2, 0.012); T(58, 62, s.dur || 2, 0.03); break;
      case 'ding': T(1320, 1320, 1.4, 0.06); T(2640, 2640, 0.7, 0.012); break;
      case 'switch': B(2600, 3, 0.02, 0.12); B(1200, 2, 0.03, 0.05, 'bandpass', 0.012); break;
      case 'button': B(3000, 3, 0.02, 0.06); T(1500, 1500, 0.14, 0.02, 'sine', 0.03); break;
      case 'vend':
        T(1800, 1800, 0.08, 0.025, 'square'); B(160, 1, 0.4, 0.3, 'lowpass', 0.6); B(700, 2, 0.12, 0.12, 'bandpass', 0.78); B(1500, 3, 0.06, 0.05, 'bandpass', 0.86);
        break;
      case 'machine':
        T(3200, 3150, 0.12, 0.02, 'triangle'); T(3300, 3250, 0.12, 0.02, 'triangle', 0.16); B(200, 0.8, 1.2, 0.12, 'lowpass', 0.5); life = 3;
        break;
      case 'arcade': [523, 659, 784, 1047, 784, 1047].forEach((f, i) => T(f, f, 0.1, 0.03, 'square', i * 0.08)); break;
      case 'tick': B(3600, 4, 0.014, 0.025); break;
      case 'till': T(1760, 1760, 0.5, 0.05, 'sine'); T(2637, 2637, 0.9, 0.045, 'sine', 0.09); B(2400, 2, 0.05, 0.08, 'bandpass', 0.02); B(500, 0.8, 0.2, 0.12, 'lowpass', 0.24); break;
      case 'cloth': B(1900, 0.5, 0.3, 0.07); B(900, 0.6, 0.35, 0.06, 'bandpass', 0.12); break;
      case 'zip': for (let i = 0; i < 9; i++) B(2300 + i * 190, 5, 0.035, 0.07, 'bandpass', i * 0.028); break;
      case 'hanger': T(2300, 2250, 0.12, 0.03, 'triangle'); T(3100, 3050, 0.1, 0.02, 'triangle', 0.09); B(1500, 0.6, 0.25, 0.05, 'bandpass', 0.08); break;
      case 'scissors': for (let i = 0; i < 2; i++) { B(5200 + Math.random() * 900, 5, 0.022, 0.05, 'bandpass', i * 0.09); B(7600, 7, 0.03, 0.035, 'bandpass', i * 0.09 + 0.02); } break;
      case 'clipper': T(118, 122, 0.55, 0.014, 'sawtooth'); T(236, 240, 0.55, 0.008, 'square'); B(3400, 1.2, 0.5, 0.018); break;
      case 'needle': T(96, 99, 1.15, 0.016, 'sawtooth'); T(192, 197, 1.15, 0.008, 'square'); B(2600, 1.4, 1.1, 0.012); life = 2; break;
      case 'crane': T(300, 430, 1.3, 0.025, 'sawtooth'); B(250, 1, 0.12, 0.1, 'lowpass', 1.35); life = 3; break;
      case 'plate': T(1650, 1620, 0.22, 0.02, 'triangle'); B(1900, 2, 0.05, 0.1); B(420, 1, 0.08, 0.08, 'lowpass', 0.01); break;
      case 'pour': for (let i = 0; i < 12; i++) B(700 + i * 70, 3, 0.09, 0.03, 'bandpass', i * 0.085); T(2100, 2050, 0.12, 0.012, 'sine', 1.0); life = 2; break;
      case 'shake': for (let i = 0; i < 8; i++) B(3000 + (i % 2) * 900, 1.6, 0.06, 0.07, 'bandpass', i * 0.13); life = 2; break;
      case 'sit': B(1500, 0.6, 0.25, 0.05); T(220, 200, 0.2, 0.006, 'sawtooth', 0.05); break;
      default: B(1000, 1, 0.05, 0.05);
    }
    setTimeout(() => pan.disconnect(), life * 1000);
    void g;
  }

  // ------------------------------------------------------------ spatial sources
  spatial(dt, g) {
    const c = this.ctx, now = c.currentTime;
    if (g.camera) this.listen(g.camera);
    const p = g.camera ? g.camera.position : g.player.pos;
    const ems = (g.world && g.world.emitters) || [];
    const iems = g.metro && g.metro.under ? g.metro.emit : g.interiors ? g.interiors.emitters() : [];
    // every half second, hand each kind's voices to its nearest emitters (a voice keeps its
    // emitter while that stays among the nearest, so sources don't jump around)
    this.scanT -= dt;
    if (this.scanT <= 0) {
      this.scanT = 0.5;
      const night = g.tod.night;
      for (const k in KINDS) {
        const K = KINDS[k], pool = this.pools[k];
        const near = [];
        for (const list of [ems, iems]) for (const e of list) {
          if (e.type !== k) continue;
          const d = Math.hypot(e.x - p.x, e.y - p.y, e.z - p.z);
          if (d < K.range) near.push([d, e]);
        }
        near.sort((a, b) => a[0] - b[0]);
        const want = near.slice(0, pool.length).map((q) => q[1]);
        for (const v of pool) if (v.em && !want.includes(v.em)) v.em = null;
        for (const e of want) {
          if (pool.some((v) => v.em === e)) continue;
          const v = pool.find((q) => !q.em);
          if (!v) break;
          v.em = e; this.place(v.pan, e.x, e.y, e.z);
        }
        for (const v of pool) {
          const lvl = v.em ? K.gain * (k === 'ac' ? 1 - night * 0.5 : k === 'vend' ? 1 + night * 0.3 : 1) : 0;
          v.lvl = lvl;
        }
      }
    }
    // muffling: street sources while the player is inside, a venue's sources while the
    // player is not in that venue (heard through its walls and door); the venue's music
    // takes over from its arcade din and the club's bass once inside
    this.mufT = (this.mufT || 0) - dt;
    if (this.mufT <= 0) {
      this.mufT = 0.08;
      const ik = this.indoorK || 0;
      for (const k in this.pools) for (const v of this.pools[k]) {
        const e = v.em;
        let m = 0, lv = v.lvl || 0;
        if (e) {
          if (e.under) m = 1 - ik; else if (e.vid === undefined) m = ik;
          else if (e.vid === this.insideId) { m = 0.6 * (1 - Math.min(1, ik * 2)); if (MUSICAL[k]) lv *= 1 - ik; }
          else m = 1;
        }
        v.muf.frequency.setTargetAtTime(mufF(m), now, 0.1);
        v.out.gain.setTargetAtTime(lv * mufG(m), now, e ? 0.25 : 0.4);
      }
    }
    // rain running off awnings: drips while it rains and for a while after
    const wet = Math.max(g.weather.rain, (g.weather.wet - 0.2) * 0.8);
    if (wet > 0.05) {
      this.dripT -= dt;
      if (this.dripT <= 0) {
        this.dripT = (0.05 + Math.random() * 0.35) / (0.3 + wet);
        let best = null, n = 0;
        for (const e of ems) {
          if (e.type !== 'drip') continue;
          const mx = (e.x + e.x1) / 2, mz = (e.z + e.z1) / 2;
          if (Math.abs(mx - p.x) > 14 || Math.abs(mz - p.z) > 14) continue;
          if (Math.random() * ++n < 1) best = e;
        }
        if (best) {
          const t = Math.random(), x = best.x + (best.x1 - best.x) * t, z = best.z + (best.z1 - best.z) * t;
          const pan = this.at(x, best.y - 2, z, 1.5, this.outF);
          const f = 1500 + Math.random() * 1600;
          this.tone(f, f * 0.55, 0.05, 0.05 + Math.random() * 0.04, 'sine', 0, pan);
          if (Math.random() < 0.4) this.burst(2600 + Math.random() * 1500, 2, 0.04, 0.03, 'bandpass', 0.01, pan);
          setTimeout(() => pan.disconnect(), 400);
        }
      }
    }
    // water lapping near canals, rivers and the shore
    const city = g.city, px = g.player.pos.x, pz = g.player.pos.z;
    const wd = Math.min(Math.max(0, city.waterSD(px, pz)), Math.max(0, city.coastSD(px, pz)));
    this.water.gain.setTargetAtTime(Math.max(0, 1 - wd / 45) * (0.05 + 0.02 * Math.sin(now * 0.7)) * (this.ambK || 1), now, 0.5);
  }
}
