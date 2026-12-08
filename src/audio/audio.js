// Procedural city soundscape: traffic hum, rain, footsteps, crossing chirps, crows by day,
// insects by night, thunder; and spatial sources placed in the world: vending machines,
// outdoor AC units and transformers humming where they stand (a few pooled voices follow
// the nearest ones), rain dripping off awnings, trains passing along the real lines in the
// distance, and water lapping near canals, rivers and the sea.
import { signalState } from '../world/signals.js';

// spatial sources: voices per kind, audible range, distance falloff, level
const KINDS = {
  vend: { n: 3, range: 16, ref: 1.6, roll: 1.4, gain: 0.5 },
  ac: { n: 3, range: 18, ref: 2, roll: 1.3, gain: 0.32 },
  hum: { n: 2, range: 13, ref: 1.6, roll: 1.4, gain: 0.45 },
};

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
    this.water = loop(this.noise, [bp(700, 0.5), lp(1800)], 0);
    this.lp = lp; this.bp = bp; this.hp = hp;
    // pooled positional voices per kind of emitter
    this.pools = {};
    for (const k in KINDS) {
      this.pools[k] = [];
      for (let i = 0; i < KINDS[k].n; i++) this.pools[k].push(this.voice(k));
    }
    this.scanT = 0;
    this.dripT = 0;
    this.trainT = 12 + Math.random() * 20;
    this.train = null;
  }
  // a looping positional voice of one kind: sound graph -> gain -> panner -> master
  voice(kind) {
    const c = this.ctx, K = KINDS[kind];
    const pan = c.createPanner();
    pan.panningModel = 'equalpower'; pan.distanceModel = 'inverse';
    pan.refDistance = K.ref; pan.rolloffFactor = K.roll; pan.maxDistance = K.range * 2;
    const out = c.createGain(); out.gain.value = 0;
    out.connect(pan); pan.connect(this.master);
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
    if (kind === 'vend') { noise(this.brown, [this.lp(240)], 0.5); osc(100, 0.05); osc(200, 0.025, 'triangle'); noise(this.noise, [this.bp(3200, 2)], 0.012); }
    else if (kind === 'ac') { noise(this.noise, [this.bp(420, 0.9)], 0.5); noise(this.brown, [this.lp(160)], 0.5); osc(50, 0.05); }
    else if (kind === 'hum') { osc(100, 0.06); osc(200, 0.03); osc(300, 0.014); osc(400, 0.006); }
    return { kind, out, pan, srcs, em: null };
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
  at(x, y, z, ref = 2) {
    const pan = this.ctx.createPanner();
    pan.panningModel = 'equalpower'; pan.distanceModel = 'inverse'; pan.refDistance = ref; pan.rolloffFactor = 1.3;
    if (pan.positionX) { pan.positionX.value = x; pan.positionY.value = y; pan.positionZ.value = z; } else pan.setPosition(x, y, z);
    pan.connect(this.master);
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
    this.spatial(dt, g);
    // thunder
    if (g.weather.thunderAt !== undefined) {
      g.weather.thunderAt -= dt;
      if (g.weather.thunderAt <= 0) { g.weather.thunderAt = undefined; this.burst(90, 0.5, 3.5, 0.7, 'lowpass'); this.burst(160, 0.5, 2.0, 0.4, 'lowpass', 0.2); }
    }
  }

  // ------------------------------------------------------------ spatial sources
  spatial(dt, g) {
    const c = this.ctx, now = c.currentTime;
    if (g.camera) this.listen(g.camera);
    const p = g.camera ? g.camera.position : g.player.pos;
    const ems = (g.world && g.world.emitters) || [];
    // every half second, hand each kind's voices to its nearest emitters (a voice keeps its
    // emitter while that stays among the nearest, so sources don't jump around)
    this.scanT -= dt;
    if (this.scanT <= 0) {
      this.scanT = 0.5;
      const night = g.tod.night;
      for (const k in KINDS) {
        const K = KINDS[k], pool = this.pools[k];
        const near = [];
        for (const e of ems) {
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
          v.out.gain.setTargetAtTime(lvl, now, v.em ? 0.25 : 0.4);
        }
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
          const pan = this.at(x, best.y - 2, z, 1.5);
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
    this.water.gain.setTargetAtTime(Math.max(0, 1 - wd / 45) * (0.05 + 0.02 * Math.sin(now * 0.7)), now, 0.5);
    // a train passing along a line now and then, heard from wherever it runs
    this.trainT -= dt;
    if (!this.train && this.trainT <= 0) { this.trainT = 35 + Math.random() * 60; this.startTrain(g); }
    if (this.train) this.runTrain(dt, g);
  }
  railPaths(city) {
    if (this._rails) return this._rails;
    const out = [];
    const add = (pts, elev, closed) => {
      const P = pts.map((q) => [q[0], q[1]]);
      if (closed) P.push(P[0]);
      const cum = [0];
      for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
      out.push({ P, cum, elev, closed });
    };
    if (city.rail) add(city.rail.pts, true, true);
    for (const l of city.lines || []) add(l.pts, l.kind === 'elevated', false);
    return (this._rails = out);
  }
  startTrain(g) {
    const p = g.player.pos;
    let best = null;
    for (const r of this.railPaths(g.city)) {
      for (let i = 0; i < r.P.length - 1; i++) {
        const a = r.P[i], b = r.P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1;
        const t = Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.z - a[1]) * dz) / l2));
        const d = Math.hypot(a[0] + dx * t - p.x, a[1] + dz * t - p.z);
        if (!best || d < best.d) best = { d, r, s: r.cum[i] + Math.sqrt(l2) * t };
      }
    }
    if (!best || best.d > 650) return;
    const dir = Math.random() < 0.5 ? 1 : -1, v = 14 + Math.random() * 6;
    const c = this.ctx, pan = c.createPanner();
    pan.panningModel = 'equalpower'; pan.distanceModel = 'inverse'; pan.refDistance = 25; pan.rolloffFactor = 1.1;
    const out = c.createGain(); out.gain.value = 0;
    const s = c.createBufferSource(); s.buffer = this.brown; s.loop = true;
    const f = this.lp(380); s.connect(f); f.connect(out);
    const s2 = c.createBufferSource(); s2.buffer = this.noise; s2.loop = true;
    const f2 = this.bp(1800, 3), g2 = c.createGain(); g2.gain.value = 0.05; s2.connect(f2); f2.connect(g2); g2.connect(out);
    out.connect(pan); pan.connect(this.master);
    s.start(); s2.start();
    this.train = { r: best.r, s: best.s - dir * 260, dir, v, life: 520 / v, t: 0, out, pan, srcs: [s, s2], clack: 0 };
  }
  runTrain(dt, g) {
    const T = this.train, now = this.ctx.currentTime;
    T.t += dt; T.s += T.dir * T.v * dt;
    const r = T.r, L = r.cum[r.cum.length - 1];
    let s = T.s;
    if (r.closed) s = ((s % L) + L) % L;
    if (s < 0 || s > L || T.t > T.life) {
      T.out.gain.setTargetAtTime(0, now, 0.6);
      for (const q of T.srcs) q.stop(now + 3);
      setTimeout(() => T.pan.disconnect(), 3500);
      this.train = null;
      return;
    }
    let i = 1;
    while (i < r.cum.length - 1 && r.cum[i] < s) i++;
    const a = r.P[i - 1], b = r.P[i], k = (s - r.cum[i - 1]) / ((r.cum[i] - r.cum[i - 1]) || 1);
    const x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k;
    const y = g.city.terrain.s(x, z) + (r.elev ? 8.5 : 1);
    this.place(T.pan, x, y, z);
    // fade in and out at the ends of its run, steady in between
    const e = Math.max(0, Math.min(1, T.t / 4, (T.life - T.t) / 4));
    T.out.gain.setTargetAtTime(0.32 * e, now, 0.3);
    // wheels over rail joints: pairs of clacks
    T.clack -= dt;
    if (T.clack <= 0) {
      T.clack = 18 / T.v;
      if (Math.hypot(x - g.player.pos.x, z - g.player.pos.z) < 260) {
        this.burst(420, 1.5, 0.06, 0.18 * e, 'bandpass', 0, T.pan);
        this.burst(420, 1.5, 0.06, 0.16 * e, 'bandpass', 0.11, T.pan);
      }
    }
  }
}
