// Sounds of the road traffic and of the car the player drives (world/traffic/system.js):
// pooled voices on the nearest cars (an engine whose note follows their speed and pull, the
// tyres' roll, the hiss of a wet road), the player's own car in more detail (the engine
// following its revs and throttle through the gears, intake, tyre squeal, brakes, wind at
// speed, the horn, rain drumming on the roof), the sirens of patrol cars in a hurry, the music
// at a car meet, and the events the simulation reports: horns,
// doors, the starter, the engine going off, a gear change, a crash.
//
// Inside the car with its doors shut (traffic.indoorK) the street is muffled through the
// cabin (audio.js does that for the street bus; the car voices here muffle themselves), much
// more in the cabin view than with the camera outside behind the car.

import { CycleSound, cycleEvent } from './cycle.js';
import { Music } from './music.js';

const VOICES = 6;          // other cars heard at once
const HEAR = 140;          // how far a car is heard (m)

// a muffled source: lowpass cutoff for a muffling amount 0..1
const mufF = (m) => 18000 * Math.pow(420 / 18000, m);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// What an engine sounds like: a waveform one working cycle (two turns of the crank) long. Its
// cylinders firing one after the other give the main tone and its overtones; what lies between
// is the layout's own beat: the burble of a V8, the off-beat boxer, the smooth straight six,
// the hard rasp of a rotary. [cylinders, how fast the overtones fall off, { extra order: level }]
const LAYOUT = {
  i2: [2, 0.8, { 1: 0.7, 3: 0.4 }],
  i3: [3, 0.95, { 1: 0.14, 2: 0.2, 4: 0.16 }],
  i4: [4, 0.95, { 2: 0.36, 6: 0.3, 10: 0.2 }],
  i6: [6, 0.8, { 3: 0.34, 9: 0.34, 15: 0.2 }],
  v6: [6, 0.95, { 2: 0.14, 3: 0.5, 4: 0.24, 9: 0.3 }],
  b4: [4, 0.95, { 1: 0.3, 2: 0.75, 3: 0.4, 5: 0.32, 6: 0.42, 7: 0.2 }],
  b6: [6, 0.72, { 3: 0.6, 9: 0.5, 15: 0.3 }],
  v8: [8, 0.95, { 1: 0.16, 2: 0.4, 3: 0.24, 4: 0.85, 5: 0.28, 6: 0.36, 10: 0.3, 12: 0.42 }],
  v10: [10, 0.75, { 5: 0.7, 15: 0.5, 2: 0.1 }],
  v12: [12, 0.75, { 6: 0.5, 3: 0.12, 18: 0.4 }],
  r2: [4, 0.42, { 2: 0.24, 1: 0.1, 6: 0.22 }],
  ev: [1, 2.4, {}],
};
const layoutOf = (S) => { const m = /^([a-z]+)(\d*)/.exec(S.eng), k = S.ev ? 'ev' : (m[1][0] === 'w' ? 'v' : m[1][0]) + m[2]; return LAYOUT[k] ? k : 'i4'; };
// how loud its exhaust is: an everyday car purrs, a tuned one does not
const loudOf = (S) => (S.ev ? 0.12 : 1) * (0.62 + Math.min(0.5, S.ps / 900) + (S.kit.tuned ? 0.55 : 0) + (S.rotary ? 0.15 : 0) + (S.diesel ? 0.2 : 0)) * (S.D.lux ? 0.62 : 1);
const sharpOf = (S) => (S.D.lux ? 0.6 : S.kit.tuned ? 1.5 : S.pw > 150 ? 1.25 : 1) * (S.rotary ? 1.25 : 1);
// the tone (cycles a second of that waveform) at these revs
const cycle = (S, rpm) => (S.ev ? 60 + rpm * 0.075 : rpm / 120);

export class CarSound {
  constructor(A) {
    this.A = A;
    const c = A.ctx;
    this.voices = [];
    this.waves = new Map();
    for (let i = 0; i < VOICES; i++) this.voices.push(this.voice(false));
    this.own = this.voice(true); this.cyc = new CycleSound(A);
    this.scanT = 0;
    // two sirens, for the nearest patrol cars with theirs on: a tone rising to 870 Hz and
    // sinking again to 435, as the patrol cars there have it
    this.sirens = [0, 1].map(() => {
      const pan = c.createPanner(); pan.panningModel = 'equalpower'; pan.distanceModel = 'inverse'; pan.refDistance = 11; pan.rolloffFactor = 1.15; pan.maxDistance = 600;
      const g = c.createGain(); g.gain.value = 0;
      const f = A.lp(2600), o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 435;
      const h = A.bp(1150, 0.8); o.connect(h); h.connect(f); f.connect(g); g.connect(pan); pan.connect(A.outF || A.master); o.start();
      return { pan, g, o, f, car: null, t: Math.random() * 5 };
    });
    // the stereo of a meet
    this.boxP = c.createPanner(); this.boxP.panningModel = 'equalpower'; this.boxP.distanceModel = 'inverse'; this.boxP.refDistance = 7; this.boxP.rolloffFactor = 1.25; this.boxP.maxDistance = 400;
    this.boxP.connect(A.master);
    this.box = new Music(A, this.boxP); this.boxK = 0;
    // the horn: two square tones a third apart through the trumpet's band
    const hb = A.bp(900, 0.9);
    this.hornG = c.createGain(); this.hornG.gain.value = 0;
    this.hornO = [415, 520].map((f) => { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(hb); o.start(); return o; });
    hb.connect(this.hornG); this.hornG.connect(this.own.pan);
    // rain on the roof, heard from inside
    const rs = c.createBufferSource(); rs.buffer = A.noise; rs.loop = true;
    const rf = A.bp(1700, 0.5), rl = A.lp(4000);
    this.roofG = c.createGain(); this.roofG.gain.value = 0;
    rs.connect(rf); rf.connect(rl); rl.connect(this.roofG); this.roofG.connect(A.master);
    rs.start(0, Math.random());
  }

  // one car voice: engine, road roll, wet hiss (and for the own car intake, squeal, wind)
  voice(own) {
    const A = this.A, c = A.ctx;
    const pan = c.createPanner();
    pan.panningModel = 'equalpower'; pan.distanceModel = 'inverse'; pan.refDistance = own ? 3 : 5; pan.rolloffFactor = 1.2; pan.maxDistance = HEAR * 2;
    const out = c.createGain(); out.gain.value = 0;
    const muf = c.createBiquadFilter(); muf.type = 'lowpass'; muf.frequency.value = 18000; muf.Q.value = 0.5;
    out.connect(muf); muf.connect(pan); pan.connect(A.master);
    const src = (buf, filters) => {
      const s = c.createBufferSource(); s.buffer = buf; s.loop = true;
      let n = s;
      for (const q of filters) { n.connect(q); n = q; }
      const g = c.createGain(); g.gain.value = 0; n.connect(g); g.connect(out);
      s.start(0, Math.random() * 1.5);
      return g;
    };
    // the engine: its waveform twice, a hair apart (no two cycles are quite alike)
    const o1 = c.createOscillator(), o2 = c.createOscillator();
    o1.frequency.value = 8; o2.frequency.value = 8.05;
    const ef = c.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 400; ef.Q.value = 1.1;
    const eng = c.createGain(); eng.gain.value = 0;
    const o2g = c.createGain(); o2g.gain.value = 0.5;
    o1.connect(ef); o2.connect(o2g); o2g.connect(ef); ef.connect(eng); eng.connect(out);
    o1.start(); o2.start();
    const road = src(A.brown, [A.lp(380)]);
    const hiss = src(A.noise, [A.hp(2200), A.lp(8000)]);
    const v = { pan, out, muf, o1, o2, ef, eng, road, hiss, car: null };
    v.sqF = A.bp(1500, 14);
    v.squeal = src(A.noise, [v.sqF]);
    if (own) {
      v.intakeF = A.bp(600, 1.2);
      v.intake = src(A.noise, [v.intakeF]);
      v.wind = src(A.noise, [A.bp(520, 0.5)]);
      // the turbo's whistle
      v.tuO = c.createOscillator(); v.tuO.type = 'sine'; v.tuO.frequency.value = 3000; v.tuG = c.createGain(); v.tuG.gain.value = 0;
      v.tuO.connect(v.tuG); v.tuG.connect(out); v.tuO.start();
    }
    return v;
  }

  // the waveform of this engine, set on a voice
  setEngine(vo, S) {
    const k = layoutOf(S);
    if (vo.lay === k) return;
    vo.lay = k;
    let w = this.waves.get(k);
    if (!w) {
      const [n, fall, extra] = LAYOUT[k], N = 97, re = new Float32Array(N), im = new Float32Array(N);
      for (let h = 1; h < N; h++) {
        const a = (h % n === 0 ? Math.pow(h / n, -fall) : 0) + (extra[h] || 0) + (k === 'ev' ? 0 : 0.03 / Math.sqrt(h)), ph = h * h * 0.37;
        re[h] = a * Math.cos(ph); im[h] = a * Math.sin(ph);
      }
      this.waves.set(k, w = this.A.ctx.createPeriodicWave(re, im));
    }
    vo.o1.setPeriodicWave(w); vo.o2.setPeriodicWave(w);
  }

  update(dt, g) {
    const A = this.A, now = A.ctx.currentTime;
    const T = g.traffic;
    if (!T) return;
    const ev = T.sounds.splice(0);
    const L = g.camera ? g.camera.position : g.player.pos;
    const V = T.drive;
    const wet = g.weather ? g.weather.wet : 0;
    // in the car: the cabin between us and the street (barely, with the camera outside)
    const cab = T.indoorK * (g.player.fp || T.aboard ? 1 : 0.35);
    const venue = A.indoorK || 0;
    const ride = g.transit ? g.transit.indoorK : 0;
    const shut = Math.max(cab * 0.85, venue, ride * 0.85);
    // hand the voices to the nearest moving cars
    this.scanT -= dt;
    if (this.scanT <= 0) {
      this.scanT = 0.35;
      const near = this._near || (this._near = []);
      near.length = 0;
      for (const car of T.cars) {
        const d = (Math.abs(car.x - L.x) + Math.abs(car.z - L.z)) * (car.rush ? 0.6 : 1);
        if (d < HEAR * 1.2) near.push(d, car);
      }
      // (the ones at a meet, when they are up to something)
      for (const car of T.meets.actors) {
        const d = (Math.abs(car.x - L.x) + Math.abs(car.z - L.z)) * (car.rev > 0.1 || car.v > 1 ? 0.5 : 1.2);
        if (d < HEAR * 1.2) near.push(d, car);
      }
      const want = this._want || (this._want = []);
      want.length = 0;
      // the nearest few (a partial selection: the list is short)
      const n = near.length / 2;
      const used = this._used || (this._used = new Set());
      used.clear();
      for (let k = 0; k < Math.min(VOICES, n); k++) {
        let bi = -1, bd = Infinity;
        for (let i = 0; i < n; i++) if (!used.has(i) && near[i * 2] < bd) { bd = near[i * 2]; bi = i; }
        if (bi < 0) break;
        used.add(bi); want.push(near[bi * 2 + 1]);
      }
      for (const vo of this.voices) if (vo.car && (!want.includes(vo.car) || vo.car.out)) vo.car = null;
      for (const car of want) {
        if (this.voices.some((vo) => vo.car === car)) continue;
        const vo = this.voices.find((q) => !q.car);
        if (!vo) break;
        vo.car = car;
      }
    }
    for (const vo of this.voices) {
      const car = vo.car;
      if (!car || car.out) { vo.car = null; vo.out.gain.setTargetAtTime(0, now, 0.3); continue; }
      A.place(vo.pan, car.x, car.y + 0.6, car.z);
      const S = car.S, v = car.v;
      this.setEngine(vo, S);
      const pull = car.accNow > 0.25 || car.rev > 0.3 ? 1 : 0, hot = S.kit.tuned || S.pw > 150 ? 1 : 0;
      // the gears: up where a driver like this one shifts, down when the revs fall away
      const at = (q) => v / S.wheel.r * S.gears[q] * 9.549, up = S.rpmMax * (0.36 + pull * 0.16 + hot * 0.14);
      if (vo.gear === undefined || vo.gear >= S.gears.length || vo.gCar !== car) { vo.gCar = car; vo.gear = 0; while (vo.gear < S.gears.length - 1 && at(vo.gear) > up) vo.gear++; }
      else if (vo.gear < S.gears.length - 1 && at(vo.gear) > up) vo.gear++;
      else if (vo.gear > 0 && at(vo.gear) < S.rpmMax * 0.2) vo.gear--;
      // (or as high as the foot on the pedal has it: standing, wheels spinning)
      const rpm = Math.max(S.idle, at(vo.gear), S.idle + (car.rev || 0) * (S.rpmMax * 0.96 - S.idle)), k = rpm / S.rpmMax, ld = loudOf(S), sk = car.skid || 0;
      // (a tuned engine does not sit still at idle)
      const f = cycle(S, rpm) * (hot && v < 0.5 ? 1 + 0.05 * Math.sin(now * 9 + car.seed) * Math.sin(now * 3.7) : 1);
      vo.o1.frequency.setTargetAtTime(f, now, 0.12); vo.o2.frequency.setTargetAtTime(f * 1.006, now, 0.12);
      vo.ef.frequency.setTargetAtTime((260 + k * 1500 * (0.4 + pull * 0.8)) * sharpOf(S), now, 0.2);
      vo.eng.gain.setTargetAtTime((0.1 + pull * 0.12 + k * 0.08) * ld, now, 0.2);
      vo.road.gain.setTargetAtTime(Math.min(0.28, v * 0.022), now, 0.3);
      vo.hiss.gain.setTargetAtTime(wet * Math.min(0.32, v * 0.03), now, 0.3);
      vo.sqF.frequency.setTargetAtTime(1150 + sk * 750 + 120 * Math.sin(now * 5 + car.id), now, 0.1);
      vo.squeal.gain.setTargetAtTime(sk * (1 - wet * 0.65) * 0.5, now, 0.08);
      vo.muf.frequency.setTargetAtTime(mufF(shut), now, 0.15);
      vo.out.gain.setTargetAtTime(0.9 * (1 - 0.45 * shut), now, 0.3);
    }
    this.siren(T, L, now, dt, shut);
    this.stereo(T, L, dt, cab, venue, ride);
    this.ownCar(V, T, g, now, cab, wet, dt);
    // rain drumming on the roof, inside
    this.roofG.gain.setTargetAtTime(V ? (g.weather ? g.weather.rain : 0) * 0.09 * T.indoorK * (g.player.fp ? 1 : 0.4) : 0, now, 0.4);
    this.cyc.update(g);
    for (const e of ev) this.event(e, g, L, V, shut);
  }

  siren(T, L, now, dt, shut) {
    let a = null, b = null, da = 330, db = 330;
    for (const q of T.meets.cops) {
      const c = q.car; if (c.out || !c.beacon || c.hold) continue;
      const d = Math.hypot(c.x - L.x, c.z - L.z);
      if (d < da) { b = a; db = da; a = c; da = d; } else if (d < db) { b = c; db = d; }
    }
    // (each keeps to its car while that is one of the two)
    const S = this.sirens;
    for (const s of S) if (s.car !== a && s.car !== b) s.car = null;
    for (const c of [a, b]) if (c && S[0].car !== c && S[1].car !== c) { const s = S.find((q) => !q.car); if (s) s.car = c; }
    for (const s of S) {
      s.t = (s.t + dt) % 6;
      const c = s.car;
      s.g.gain.setTargetAtTime(c ? 0.16 * (1 - 0.6 * shut) : 0, now, c ? 0.25 : 0.5);
      if (!c) continue;
      this.A.place(s.pan, c.x, c.y + 1.5, c.z);
      // the tone, and the pitch bent by its coming closer or going away
      const u = s.t / 6, k = u < 0.32 ? Math.sin(u / 0.32 * Math.PI / 2) : Math.pow(1 - (u - 0.32) / 0.68, 1.15);
      const dx = L.x - c.x, dz = L.z - c.z, d = Math.hypot(dx, dz) || 1, to = (c.fx * dx + c.fz * dz) / d * c.v;
      s.o.frequency.setTargetAtTime((435 + 435 * k) / (1 - clamp(to, -40, 40) / 340), now, 0.05);
      s.f.frequency.setTargetAtTime(shut > 0.4 ? 900 : 2600, now, 0.2);
    }
  }
  // the music of the nearest meet, from an open car there
  stereo(T, L, dt, cab, venue, ride) {
    const M = T.meets.music(L.x, L.z), on = M && venue < 0.5 && ride < 0.5;
    if (M) { this.A.place(this.boxP, M.x, M.y, M.z); this.boxS = M.style; }
    this.boxK += ((on ? 1 - cab * 0.7 : 0) - this.boxK) * Math.min(1, dt * (on ? 1.2 : 3));
    // (one that has ended is let go; the next begins its own piece)
    this.box.update(this.boxK > 0.01 ? this.boxS || null : null, this.boxK);
  }

  // the player's car: engine on its revs and throttle, intake, squeal, wind, horn
  ownCar(V, T, g, now, cab, wet, dt) {
    const vo = this.own;
    if (!V) { vo.out.gain.setTargetAtTime(0, now, 0.25); this.hornG.gain.setTargetAtTime(0, now, 0.03); return; }
    const S = V.S, au = Math.abs(V.u);
    A_place(this.A, vo.pan, V, g, cab);
    this.setEngine(vo, S);
    const k = V.rpm / S.rpmMax, th = V.engine ? V.throttle : 0, ld = loudOf(S), sh = sharpOf(S);
    const f = cycle(S, V.rpm) * (S.kit.tuned && th < 0.05 && au < 0.6 ? 1 + 0.045 * Math.sin(now * 9) * Math.sin(now * 3.7) : 1);
    vo.o1.frequency.setTargetAtTime(f, now, 0.03); vo.o2.frequency.setTargetAtTime(f * 1.005, now, 0.03);
    vo.ef.frequency.setTargetAtTime((240 + k * 1300 + th * (700 + k * 2600)) * sh, now, 0.05);
    const shifting = V.shiftT > 0 ? 0.45 : 1;
    vo.eng.gain.setTargetAtTime(V.engine ? (0.15 + th * 0.24 + k * 0.12) * shifting * ld : 0, now, 0.04);
    vo.intakeF.frequency.setTargetAtTime(S.diesel ? 1700 : 320 + V.rpm * 0.11, now, 0.08);
    vo.intake.gain.setTargetAtTime(V.engine && !S.ev ? (S.diesel ? 0.05 + th * 0.05 : th * (0.03 + k * 0.09) * sh) : 0, now, 0.06);
    const bo = S.turbo && V.engine ? V.boost : 0;
    vo.tuO.frequency.setTargetAtTime(2600 + bo * 3800 + k * 1800, now, 0.12);
    vo.tuG.gain.setTargetAtTime(bo * bo * (S.kit.tuned ? 0.012 : 0.005), now, 0.1);
    // off the throttle at high revs: a loud exhaust crackles
    if (this.wasTh > 0.6 && th < 0.15 && k > 0.55 && (S.kit.tuned || S.rotary || S.ps > 400) && !S.ev) this.pops = 2 + (Math.random() * 4 | 0);
    this.wasTh = th > 0.6 ? th : th < 0.15 ? 0 : this.wasTh || 0;
    if (this.pops > 0 && Math.random() < dt * 14) {
      this.pops--;
      const q = V.fwd(), z = S.zMin, pan = this.A.at(V.x + q[0] * z, V.y + 0.35, V.z + q[1] * z, 3, this.A.master), a = (0.1 + Math.random() * 0.16) * ld * (1 - cab * 0.6);
      this.A.burst(240 + Math.random() * 200, 0.8, 0.07, a, 'lowpass', 0, pan); this.A.burst(1500 + Math.random() * 900, 1, 0.03, a * 0.4, 'bandpass', 0, pan);
      setTimeout(() => pan.disconnect(), 400);
    }
    vo.road.gain.setTargetAtTime(Math.min(0.32, au * 0.02), now, 0.2);
    vo.hiss.gain.setTargetAtTime(wet * Math.min(0.35, au * 0.028), now, 0.2);
    // tyres: sliding, or the brakes biting at a crawl
    const brakeSq = V.brake > 0.5 && au > 0.6 && au < 4 ? 0.05 * V.brake : 0;
    const sq = Math.max(V.skid * (1 - wet * 0.6) * 0.32, brakeSq);
    vo.sqF.frequency.setTargetAtTime(1300 + Math.min(1, V.skid) * 700 + (brakeSq > 0 ? 1100 : 0), now, 0.08);
    vo.squeal.gain.setTargetAtTime(sq, now, 0.06);
    vo.wind.gain.setTargetAtTime(clamp((au - 7) / 22, 0, 1) * 0.14, now, 0.3);
    // heard from the cabin: dull and near; from outside: the car as it is
    vo.muf.frequency.setTargetAtTime(mufF(cab * 0.32), now, 0.1);
    vo.out.gain.setTargetAtTime(0.75, now, 0.2);
    this.hornG.gain.setTargetAtTime(T.hornOn ? 0.09 : 0, now, 0.015);
    if (T.hornOn) { const h = hornOf(S); this.hornO[0].frequency.value = 415 * h; this.hornO[1].frequency.value = 520 * h; }
  }

  // a one-shot in the world (at the own car: direct; elsewhere: through the street)
  event(e, g, L, V, shut) {
    const A = this.A;
    const mine = (V && Math.abs(e.x - V.x) + Math.abs(e.z - V.z) < 4) || (T_mine(g) && Math.abs(e.x - T_mine(g).x) + Math.abs(e.z - T_mine(g).z) < 4);
    const d = Math.hypot(e.x - L.x, e.z - L.z);
    if (d > 160) return;
    const y = (g.player.pos.y || 0) + 0.8;
    const pan = A.at(e.x, y, e.z, mine ? 2.5 : 4, mine ? A.master : A.outF);
    const B = (f, q, dur, gn, type = 'bandpass', at = 0) => A.burst(f, q, dur, gn, type, at, pan);
    const Tn = (f0, f1, dur, gn, type = 'sine', at = 0) => A.tone(f0, f1, dur, gn, type, at, pan);
    let life = 3;
    switch (e.type) {
      case 'cyc': cycleEvent(e, B, Tn); break;
      case 'horn': {
        // a short double toot, or one long blast after a knock
        const v = 0.07, h = e.S ? hornOf(e.S) : 1, a = 415 * h, b = 520 * h;
        if (e.long) { Tn(a, a * 0.993, 1.1, v, 'square'); Tn(b, b * 0.993, 1.1, v, 'square'); }
        else for (const t of [0, 0.32]) { Tn(a, a * 0.997, 0.22, v, 'square', t); Tn(b, b * 0.997, 0.22, v, 'square', t); }
        break;
      }
      case 'crash': {
        const v = clamp(e.v / 10, 0.15, 1);
        B(110, 0.7, 0.5, 0.55 * v, 'lowpass');
        B(2400, 0.9, 0.35, 0.3 * v, 'bandpass', 0.01);
        B(900, 1.2, 0.25, 0.25 * v, 'bandpass', 0.03);
        if (v > 0.5) for (let i = 0; i < 5; i++) B(5200 + Math.random() * 2500, 6, 0.08, 0.05 * v, 'bandpass', 0.06 + i * 0.05 + Math.random() * 0.04);
        break;
      }
      case 'part': {
        // a bumper on the road: hollow plastic, twice, and a scrape
        const v = clamp((e.v || 3) / 9, 0.3, 1); for (const [t, k] of [[0.3, 1], [0.52, 0.6], [0.68, 0.3]]) { B(420, 1.6, 0.07, 0.22 * v * k, 'bandpass', t); B(1300, 1.1, 0.05, 0.1 * v * k, 'bandpass', t + 0.005); } B(2100, 0.6, 0.5, 0.035 * v, 'bandpass', 0.7);
        break;
      }
      case 'glass': {
        const v = clamp((e.v || 3) / 9, 0.35, 1); B(4200, 0.5, 0.16, 0.16 * v, 'highpass', 0.02); for (let i = 0; i < 14; i++) Tn(2600 + Math.random() * 4200, 2400 + Math.random() * 3000, 0.05 + Math.random() * 0.07, 0.018 * v, 'sine', 0.06 + Math.random() * 0.75);
        break;
      }
      case 'alarm': { const h = e.S ? hornOf(e.S) : 1, a = 440 * h; Tn(a, a, 0.36, 0.05, 'square'); Tn(a * 1.26, a * 1.26, 0.36, 0.04, 'square'); break; }
      case 'bump': {
        // a body against the bumper: a dull knock
        const v = clamp(e.v / 4, 0.2, 1);
        B(150, 0.8, 0.18, 0.3 * v, 'lowpass'); B(700, 1.5, 0.06, 0.06 * v, 'bandpass', 0.005);
        break;
      }
      case 'doorOpen':
        B(1900, 2, 0.05, 0.1); B(520, 1.4, 0.09, 0.12, 'bandpass', 0.03); B(3800, 0.8, 0.25, 0.02, 'highpass', 0.08);
        break;
      case 'doorClose':
        B(140, 0.9, 0.22, 0.45, 'lowpass'); B(1600, 2.5, 0.04, 0.12, 'bandpass', 0.005); B(320, 1, 0.12, 0.15, 'lowpass', 0.02);
        break;
      case 'engineStart':
        // an electric car only says that it is ready
        if (e.S && e.S.ev) { Tn(784, 784, 0.16, 0.05); Tn(1175, 1175, 0.4, 0.05, 'sine', 0.13); break; }
        if (e.dead) { for (let i = 0; i < 15; i++) Tn(150 - i * 4, 158 - i * 4, 0.1, 0.055, 'sawtooth', i * 0.12); break; }
        // the starter turning it over, then the engine catching and settling to idle
        for (let i = 0; i < 6; i++) Tn(150 + i * 6, 160 + i * 6, 0.1, 0.06, 'sawtooth', i * 0.1);
        B(90, 0.8, 0.5, 0.35, 'lowpass', 0.62); Tn(60, 34, 0.7, 0.12, 'sawtooth', 0.62);
        break;
      case 'blow': {
        // the turbo's pressure let off: a sneeze, on a tuned car a flutter with it
        const v = clamp(e.v || 0.6, 0.2, 1) * (e.loud ? 1 : 0.35);
        B(3400, 0.8, 0.28, 0.11 * v); B(6200, 0.7, 0.2, 0.06 * v, 'highpass');
        if (e.loud) for (let i = 0; i < 6; i++) B(1500 - i * 90, 2.5, 0.035, 0.09 * v * (1 - i * 0.12), 'bandpass', 0.05 + i * 0.045);
        break;
      }
      case 'engineOff':
        if (e.S && e.S.ev) break;
        Tn(36, 22, 0.45, 0.1, 'sawtooth'); B(80, 0.8, 0.3, 0.12, 'lowpass', 0.05);
        break;
      case 'shift':
        if (mine) B(260, 1.2, 0.06, 0.05, 'lowpass');
        break;
      default: life = 0;
    }
    if (life) setTimeout(() => pan.disconnect(), life * 1000);
  }
}

// small cars toot, big ones honk
function hornOf(S) { return clamp(1.32 - S.mass / 4600, 0.72, 1.18); }
// the own car's voice: at the engine bay from outside, in the cabin from inside
function A_place(A, pan, V, g, cab) {
  if (cab > 0.5 && g.player.fp) { const L = g.camera.position; A.place(pan, L.x + 0.1, L.y - 0.6, L.z + 0.1); return; }
  const f = V.fwd(), z = V.S.zMax - 1.0;
  A.place(pan, V.x + f[0] * z, V.y + 0.7, V.z + f[1] * z);
}
function T_mine(g) { return g.traffic && g.traffic.mine; }
