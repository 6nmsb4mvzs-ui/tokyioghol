// Sounds of the road traffic and of the car the player drives (world/traffic/system.js):
// pooled voices on the nearest cars (an engine whose note follows their speed and pull, the
// tyres' roll, the hiss of a wet road), the player's own car in more detail (the engine
// following its revs and throttle through the gears, intake, tyre squeal, brakes, wind at
// speed, the horn, rain drumming on the roof), and the events the simulation reports: horns,
// doors, the starter, the engine going off, a gear change, a crash.
//
// Inside the car with its doors shut (traffic.indoorK) the street is muffled through the
// cabin (audio.js does that for the street bus; the car voices here muffle themselves), much
// more in the cabin view than with the camera outside behind the car.

const VOICES = 6;          // other cars heard at once
const HEAR = 140;          // how far a car is heard (m)

// a muffled source: lowpass cutoff for a muffling amount 0..1
const mufF = (m) => 18000 * Math.pow(420 / 18000, m);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// engine note per kind (small engines buzz higher, the box truck's diesel lower)
const PITCH = { kei: 1.25, keivan: 1.2, keitruck: 1.2, compact: 1.08, sedan: 0.95, wagon: 0.98, minivan: 0.92, taxi: 0.9, tallTaxi: 0.95, van: 0.8, utility: 0.82, boxtruck: 0.66 };

export class CarSound {
  constructor(A) {
    this.A = A;
    const c = A.ctx;
    this.voices = [];
    for (let i = 0; i < VOICES; i++) this.voices.push(this.voice(false));
    this.own = this.voice(true);
    this.scanT = 0;
    // the horn: two square tones a third apart through the trumpet's band
    const hb = A.bp(900, 0.9);
    this.hornG = c.createGain(); this.hornG.gain.value = 0;
    for (const f of [415, 520]) { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(hb); o.start(); }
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
    // the engine: the firing note and its half (the uneven beat of a few cylinders)
    const o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 30;
    const o2 = c.createOscillator(); o2.type = 'square'; o2.frequency.value = 15;
    const ef = c.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 400; ef.Q.value = 1.6;
    const eng = c.createGain(); eng.gain.value = 0;
    const o2g = c.createGain(); o2g.gain.value = 0.45;
    o1.connect(ef); o2.connect(o2g); o2g.connect(ef); ef.connect(eng); eng.connect(out);
    o1.start(); o2.start();
    const road = src(A.brown, [A.lp(380)]);
    const hiss = src(A.noise, [A.hp(2200), A.lp(8000)]);
    const v = { pan, out, muf, o1, o2, ef, eng, road, hiss, car: null };
    if (own) {
      v.intakeF = A.bp(600, 1.2);
      v.intake = src(A.noise, [v.intakeF]);
      v.sqF = A.bp(1500, 14);
      v.squeal = src(A.noise, [v.sqF]);
      v.wind = src(A.noise, [A.bp(520, 0.5)]);
    }
    return v;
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
    const cab = T.indoorK * (g.player.fp ? 1 : 0.35);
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
        const d = Math.abs(car.x - L.x) + Math.abs(car.z - L.z);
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
      for (const vo of this.voices) if (vo.car && (!want.includes(vo.car) || !T.cars.includes(vo.car))) vo.car = null;
      for (const car of want) {
        if (this.voices.some((vo) => vo.car === car)) continue;
        const vo = this.voices.find((q) => !q.car);
        if (!vo) break;
        vo.car = car;
      }
    }
    for (const vo of this.voices) {
      const car = vo.car;
      if (!car || !T.cars.includes(car)) { vo.car = null; vo.out.gain.setTargetAtTime(0, now, 0.3); continue; }
      A.place(vo.pan, car.x, car.y + 0.6, car.z);
      const v = car.v, pk = PITCH[car.kind] || 1;
      const pull = car.accNow > 0.25 ? 1 : 0;
      // a gear's worth of revs: up through first and second, then settling
      const gk = v < 4 ? v / 4 : v < 8.5 ? (v - 4) / 4.5 : v < 13 ? (v - 8.5) / 4.5 : 1;
      const f = (26 + (pull ? 46 : 26) * gk + v * 2.2) * pk;
      vo.o1.frequency.setTargetAtTime(f, now, 0.2); vo.o2.frequency.setTargetAtTime(f * 0.5, now, 0.2);
      vo.ef.frequency.setTargetAtTime(240 + f * (pull ? 4 : 2.4), now, 0.25);
      vo.eng.gain.setTargetAtTime((0.05 + pull * 0.07 + gk * 0.02) * (car.kind === 'boxtruck' ? 1.4 : 1), now, 0.25);
      vo.road.gain.setTargetAtTime(Math.min(0.28, v * 0.022), now, 0.3);
      vo.hiss.gain.setTargetAtTime(wet * Math.min(0.32, v * 0.03), now, 0.3);
      vo.muf.frequency.setTargetAtTime(mufF(shut), now, 0.15);
      vo.out.gain.setTargetAtTime(0.9 * (1 - 0.45 * shut), now, 0.3);
    }
    this.ownCar(V, T, g, now, cab, wet);
    // rain drumming on the roof, inside
    this.roofG.gain.setTargetAtTime(V ? (g.weather ? g.weather.rain : 0) * 0.09 * T.indoorK * (g.player.fp ? 1 : 0.4) : 0, now, 0.4);
    for (const e of ev) this.event(e, g, L, V, shut);
  }

  // the player's car: engine on its revs and throttle, intake, squeal, wind, horn
  ownCar(V, T, g, now, cab, wet) {
    const vo = this.own;
    if (!V) { vo.out.gain.setTargetAtTime(0, now, 0.25); this.hornG.gain.setTargetAtTime(0, now, 0.03); return; }
    const S = V.S, au = Math.abs(V.u);
    A_place(this.A, vo.pan, V, g, cab);
    const k = V.rpm / S.rpmMax, th = V.engine ? V.throttle : 0;
    const f = (V.rpm / 60) * 2 * (PITCH[V.kind] || 1) * 0.9;
    vo.o1.frequency.setTargetAtTime(f, now, 0.04); vo.o2.frequency.setTargetAtTime(f * 0.5, now, 0.04);
    vo.ef.frequency.setTargetAtTime(220 + f * (1.8 + th * 3.5) + k * 500, now, 0.06);
    const shifting = V.shiftT > 0 ? 0.55 : 1;
    vo.eng.gain.setTargetAtTime(V.engine ? (0.1 + th * 0.2 + k * 0.08) * shifting : 0, now, 0.05);
    vo.intakeF.frequency.setTargetAtTime(300 + f * 3, now, 0.08);
    vo.intake.gain.setTargetAtTime(V.engine ? th * (0.05 + k * 0.08) : 0, now, 0.06);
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
      case 'horn': {
        // a short double toot, or one long blast after a knock
        const v = 0.07;
        if (e.long) { Tn(415, 412, 1.1, v, 'square'); Tn(520, 516, 1.1, v, 'square'); }
        else for (const t of [0, 0.32]) { Tn(415, 414, 0.22, v, 'square', t); Tn(520, 518, 0.22, v, 'square', t); }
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
        // the starter turning it over, then the engine catching and settling to idle
        for (let i = 0; i < 6; i++) Tn(150 + i * 6, 160 + i * 6, 0.1, 0.06, 'sawtooth', i * 0.1);
        B(90, 0.8, 0.5, 0.35, 'lowpass', 0.62); Tn(60, 34, 0.7, 0.12, 'sawtooth', 0.62);
        break;
      case 'engineOff':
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

// the own car's voice: at the engine bay from outside, in the cabin from inside
function A_place(A, pan, V, g, cab) {
  if (cab > 0.5 && g.player.fp) { const L = g.camera.position; A.place(pan, L.x + 0.1, L.y - 0.6, L.z + 0.1); return; }
  const f = V.fwd(), z = V.S.zMax - 1.0;
  A.place(pan, V.x + f[0] * z, V.y + 0.7, V.z + f[1] * z);
}
function T_mine(g) { return g.traffic && g.traffic.mine; }
