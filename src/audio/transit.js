// Sounds of the trains and buses (world/transit/system.js): pooled voices on the nearest
// vehicles (a train's rumble, rail roar and traction-motor whine that climbs with its speed;
// a bus's diesel, idling at stops and revving away), wheels clacking over rail joints, the
// events the simulation reports (door chimes and air, departure melodies on the platform,
// horns, brakes), level-crossing bells, a platform's ambience and spoken announcements
// (the browser's speech voices, where there are any) aboard and on the platforms.
//
// Every source is placed in the world. The vehicle the player rides is heard from inside:
// its own voice duller and closer, everything else muffled through the car's walls.

const VOICES = 5;          // vehicles heard at once
const HEAR = 320;          // how far a vehicle is heard (m)
const JOINT = 25;          // rail length between joints (m)

// a muffled source: lowpass cutoff for a muffling amount 0..1
const mufF = (m) => 18000 * Math.pow(420 / 18000, m);

export class TransitSound {
  constructor(A) {
    this.A = A;
    const c = A.ctx;
    this.voices = [];
    for (let i = 0; i < VOICES; i++) this.voices.push(this.voice());
    this.scanT = 0;
    this.bellT = 0;
    this.said = new Set();
    // platform ambience: a big, quiet, hard space
    const amb = c.createBufferSource(); amb.buffer = A.brown; amb.loop = true;
    const f = A.lp(520), h = A.hp(60);
    this.platG = c.createGain(); this.platG.gain.value = 0;
    amb.connect(f); f.connect(h); h.connect(this.platG); this.platG.connect(A.master); this.platG.connect(A.verbIn);
    amb.start();
    this.speech = typeof window !== 'undefined' && window.speechSynthesis ? window.speechSynthesis : null;
  }

  // one vehicle voice: rumble, roar, motor -> level -> muffle -> panner
  voice() {
    const A = this.A, c = A.ctx;
    const pan = c.createPanner();
    pan.panningModel = 'equalpower'; pan.distanceModel = 'inverse'; pan.refDistance = 10; pan.rolloffFactor = 1.15; pan.maxDistance = HEAR * 2;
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
    const rumble = src(A.brown, [A.lp(240)]);
    const roarF = A.bp(900, 0.7);
    const roar = src(A.noise, [roarF]);
    // the motor: a sawtooth and its octave through a resonant band
    const o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 60;
    const o2 = c.createOscillator(); o2.type = 'square'; o2.frequency.value = 120;
    const mf = c.createBiquadFilter(); mf.type = 'bandpass'; mf.frequency.value = 400; mf.Q.value = 1.2;
    const motor = c.createGain(); motor.gain.value = 0;
    const o2g = c.createGain(); o2g.gain.value = 0.35;
    o1.connect(mf); o2.connect(o2g); o2g.connect(mf); mf.connect(motor); motor.connect(out);
    o1.start(); o2.start();
    return { pan, out, muf, rumble, roar, roarF, motor, mf, o1, o2, v: null, joint: 0 };
  }

  // the point of vehicle v nearest the listener (along its length)
  nearPoint(v, lx, lz, o) {
    const h = v.head, t = v.tail;
    const ex = h.x - t.x, ez = h.z - t.z, l2 = ex * ex + ez * ez || 1;
    let k = ((lx - t.x) * ex + (lz - t.z) * ez) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    o.x = t.x + ex * k; o.z = t.z + ez * k; o.y = (h.y ?? 0) + 1.2;
    return Math.hypot(o.x - lx, o.z - lz);
  }

  update(dt, g) {
    const A = this.A, c = A.ctx, now = c.currentTime;
    const T = g.transit;
    if (!T) return;
    const ev = T.sounds.splice(0);
    const L = g.camera ? g.camera.position : g.player.pos;
    const ride = T.ride ? T.ride.v : null;
    const inside = T.indoorK;
    // (the underground's trains are only heard down there, and nothing of the street's is)
    const down = !!(g.metro && (g.metro.seen || g.metro.ride)), venue = down ? 0 : A.indoorK || 0;
    // hand the voices to the nearest vehicles (the one ridden always)
    this.scanT -= dt;
    if (this.scanT <= 0) {
      this.scanT = 0.4;
      const near = [];
      for (const v of T.vehicles) {
        if (!v.head || (v.route.kind === 'metro') !== down) continue;
        const d = v === ride ? -1 : this.nearPoint(v, L.x, L.z, this._p || (this._p = {}));
        if (d < HEAR) near.push([d, v]);
      }
      near.sort((a, b) => a[0] - b[0]);
      const want = near.slice(0, VOICES).map((q) => q[1]);
      for (const vo of this.voices) if (vo.v && !want.includes(vo.v)) vo.v = null;
      for (const v of want) {
        if (this.voices.some((vo) => vo.v === v)) continue;
        const vo = this.voices.find((q) => !q.v);
        if (!vo) break;
        vo.v = v; vo.joint = v.s;
      }
    }
    const P = this._q || (this._q = {});
    for (const vo of this.voices) {
      const v = vo.v;
      if (!v) { vo.out.gain.setTargetAtTime(0, now, 0.4); continue; }
      const bus = v.route.kind === 'bus', tram = v.route.kind === 'tram', st = v.stock, vk = Math.min(1, v.v / st.vmax);
      const own = v === ride;
      if (own) { P.x = L.x; P.y = L.y - 0.8; P.z = L.z; } else this.nearPoint(v, L.x, L.z, P);
      A.place(vo.pan, P.x, P.y, P.z);
      const acc = v.state === 'run' && !v.braking && v.v < st.vmax * 0.97 && v.v > 0.2;
      const brk = v.braking;
      let rum, roar, mot, f1, band, roarF;
      if (bus) {
        // a diesel: idle at stops, revving through the gears while pulling away
        const gear = vk < 0.3 ? vk / 0.3 : vk < 0.65 ? (vk - 0.3) / 0.35 : (vk - 0.65) / 0.35;
        f1 = 34 + (acc ? 30 : 12) * gear + vk * 10;
        rum = 0.32 + (acc ? 0.25 : 0.08) + vk * 0.1;
        mot = 0.05 + (acc ? 0.07 : 0.02);
        roar = 0.05 + vk * 0.12; roarF = 700; band = 240;
      } else {
        // electric stock: the motor's whine climbs with speed while it pulls or brakes
        f1 = 180 + v.v * 42 + (vk > 0.45 ? -v.v * 14 : 0);
        rum = 0.12 + vk * 0.55;
        mot = (acc ? 0.05 : brk ? 0.035 : 0.004) * (v.route.freight ? 0.3 : 1);
        roar = 0.04 + Math.pow(vk, 1.4) * 0.3; roarF = 700 + vk * 700; band = f1 * 2;
        if (v.route.freight) rum *= 1.5;
        if (down) { roar *= 1.5; rum *= 1.2; }
        if (tram) { f1 = 130 + v.v * 38; band = f1 * 2; rum *= 0.6; roar *= 0.7; }
      }
      vo.o1.frequency.setTargetAtTime(f1, now, 0.15); vo.o2.frequency.setTargetAtTime(f1 * 2.01, now, 0.15);
      vo.mf.frequency.setTargetAtTime(band, now, 0.2);
      vo.roarF.frequency.setTargetAtTime(roarF, now, 0.3);
      vo.rumble.gain.setTargetAtTime(rum, now, 0.25);
      vo.roar.gain.setTargetAtTime(roar, now, 0.25);
      vo.motor.gain.setTargetAtTime(mot, now, 0.2);
      // inside: the own car dull and near; others through its walls (and a venue's)
      const m = own ? 0.45 : Math.max(inside * 0.85, venue);
      vo.muf.frequency.setTargetAtTime(mufF(m), now, 0.15);
      vo.pan.refDistance = own ? 3 : bus ? 6 : tram ? 7 : 12;
      vo.out.gain.setTargetAtTime((own ? 0.5 : 0.9) * (1 - 0.5 * (own ? 0 : Math.max(inside, venue))), now, 0.3);
      // wheels over the rail joints: each car's two bogies, two axles each
      if (!bus && v.v > 1.5) {
        const moved = Math.abs(v.s - vo.joint);
        if (moved > JOINT || moved < 0) {
          vo.joint = v.s;
          const dist = own ? 0 : this.nearPoint(v, L.x, L.z, this._p);
          if (dist < 160) this.clacks(v, vo.pan, own, dist);
        }
      }
    }
    for (const e of ev) this.event(e, g, L, ride);
    this.crossings(dt, T, L, inside);
    // the platform: a quiet hall, louder with a train in
    const si = this.platformT = (this.platformT || 0) - dt;
    if (si <= 0) {
      this.platformT = 0.5;
      const info = !ride ? T.stopInfo(g.player.pos) : null;
      this.onPlat = info && !info.bus ? info : null;
      this.atStop = info && info.bus ? info : null;
      if (this.onPlat) this.platformCall(this.onPlat);
    }
    this.platG.gain.setTargetAtTime(this.onPlat ? 0.05 : 0, now, 0.8);
    if (ride) this.aboard(T, ride);
  }

  clacks(v, pan, own, dist) {
    const A = this.A, sp = Math.max(2, v.v);
    const gain = own ? 0.22 : 0.3 * Math.max(0.2, 1 - dist / 160);
    const offs = [], tram = v.route.kind === 'tram';
    if (own) offs.push(0);
    else { let o = 0; for (const c of v.cars) { offs.push(o); o += (c.len || 20) + (c.gap || 0.5); } }
    for (const o of offs) {
      for (const b of tram ? [1.5, 6.7] : [1.5, 15.3]) for (const a of tram ? [0, 1.2] : [0, 2.1]) {
        const t = (o + b + a) / sp;
        if (t > 3) continue;
        A.burst((own ? 380 : 460) * (tram ? 1.5 : 1), 1.4, tram ? 0.035 : 0.05, gain * (a ? 0.85 : 1) * (tram ? 0.55 : 1), 'bandpass', t, pan);
        if (own) A.burst(120, 0.8, 0.08, gain * 0.8, 'lowpass', t, pan);
      }
    }
  }

  // a one-shot at a vehicle (the point of it nearest the listener, or its doors)
  event(e, g, L, ride) {
    const A = this.A, v = e.v;
    if (!v || !v.head || (v.route.kind === 'metro') !== !!(g.metro && (g.metro.seen || g.metro.ride))) return;
    const p = {};
    const d = v === ride ? 0 : this.nearPoint(v, L.x, L.z, p);
    if (v === ride) { p.x = L.x; p.y = L.y; p.z = L.z; }
    if (d > 200) return;
    const pan = A.at(p.x, p.y, p.z, v.route.kind === 'bus' ? 3 : 5);
    const B = (f, q, dur, gn, type = 'bandpass', at = 0) => A.burst(f, q, dur, gn, type, at, pan);
    const Tn = (f0, f1, dur, gn, type = 'sine', at = 0) => A.tone(f0, f1, dur, gn, type, at, pan);
    let life = 3;
    switch (e.type) {
      case 'doorOpen':
        // a two-note chime, the air and the leaves sliding back
        Tn(1175, 1175, 0.5, 0.05, 'sine'); Tn(988, 988, 0.7, 0.05, 'sine', 0.32);
        B(3800, 0.7, 0.5, 0.05, 'highpass', 0.1); B(260, 0.8, 0.8, 0.12, 'lowpass', 0.2); B(170, 1.2, 0.12, 0.12, 'lowpass', 1.05);
        break;
      case 'doorClose':
        for (let i = 0; i < 3; i++) { Tn(1319, 1319, 0.18, 0.05, 'triangle', i * 0.42); Tn(1047, 1047, 0.18, 0.045, 'triangle', i * 0.42 + 0.2); }
        B(260, 0.8, 0.9, 0.12, 'lowpass', 1.2); B(150, 1.5, 0.15, 0.25, 'lowpass', 2.0); B(3200, 0.7, 0.3, 0.04, 'highpass', 2.0);
        life = 4;
        break;
      case 'busDoor':
        B(3000, 0.6, 0.7, 0.09, 'highpass'); B(400, 0.8, 0.5, 0.07, 'lowpass', 0.15); Tn(880, 880, 0.12, 0.03, 'square', 0.1); Tn(880, 880, 0.12, 0.03, 'square', 0.35);
        break;
      case 'busDoorClose':
        Tn(988, 988, 0.1, 0.03, 'square'); Tn(988, 988, 0.1, 0.03, 'square', 0.22); Tn(988, 988, 0.1, 0.03, 'square', 0.44);
        B(2800, 0.6, 0.6, 0.08, 'highpass', 0.5); B(160, 1.2, 0.12, 0.18, 'lowpass', 1.2);
        break;
      case 'busStop': B(2600, 0.5, 0.9, 0.1, 'highpass'); B(500, 0.7, 0.4, 0.04, 'lowpass', 0.2); break;
      case 'arrive':
        // brakes squealing the last metres, the air let go
        Tn(2900, 2750, 1.6, 0.012, 'sawtooth'); Tn(4100, 3900, 1.2, 0.006, 'sawtooth', 0.3); B(3400, 0.6, 1.0, 0.06, 'highpass', 1.5);
        break;
      case 'trainHorn':
        for (const f of [440, 523]) { Tn(f, f * 0.995, 1.1, 0.07, 'sawtooth'); }
        B(600, 0.7, 1.1, 0.05, 'lowpass');
        break;
      case 'busHorn': Tn(415, 415, 0.35, 0.07, 'square'); Tn(523, 523, 0.35, 0.05, 'square'); break;
      case 'tramBell':
        // two strikes of the foot gong
        for (const at of [0, 0.24]) { for (const [f, k, d2] of [[1046, 1, 1.1], [2510, 0.45, 0.6], [4180, 0.2, 0.3]]) Tn(f, f * 0.998, d2, 0.075 * k, 'sine', at); B(5200, 1, 0.02, 0.06, 'bandpass', at); }
        break;
      case 'melody': this.melody(e.stop, e.v, pan); life = 9; break;
      case 'step-in': B(700, 1.2, 0.08, 0.12, 'bandpass'); B(2400, 2, 0.04, 0.05, 'bandpass', 0.01); break;
      default: break;
    }
    setTimeout(() => pan.disconnect(), life * 1000);
  }

  // the station's own departure melody: a short phrase on a pentatonic bell, made from the
  // station's name, played twice from the platform speakers
  melody(stop, v, pan) {
    const A = this.A;
    const key = stop && stop.st ? String(stop.st.id ?? stop.st.name) : 'x';
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619) >>> 0;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5];
    const notes = [];
    let k = h % 5;
    for (let i = 0; i < 8; i++) { h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0; k = Math.max(0, Math.min(7, k + ((h % 5) - 2))); notes.push(scale[k]); }
    notes[7] = scale[(notes[0] === scale[0] ? 0 : 2)];
    const beat = 0.2 + (h % 3) * 0.03;
    for (let rep = 0; rep < 2; rep++) notes.forEach((f, i) => {
      const t = rep * notes.length * beat + i * beat;
      A.tone(f, f, beat * 2.2, 0.045, 'sine', t, pan);
      A.tone(f * 2, f * 2, beat * 1.2, 0.012, 'triangle', t, pan);
    });
    void v;
  }

  // level-crossing bells: the two nearest that are ringing
  crossings(dt, T, L, inside) {
    this.bellT -= dt;
    if (this.bellT > 0) return;
    this.bellT = 0.42;
    const A = this.A;
    const near = T.xings.filter((X) => X.on && X.d < 220).sort((a, b) => a.d - b.d).slice(0, 2);
    this.bellK = !this.bellK;
    for (const X of near) {
      const pan = A.at(X.x, 4, X.z, 6, A.outF);
      const g = 0.09 * (1 - inside * 0.6);
      const f = this.bellK ? 760 : 700;
      A.tone(f, f * 0.99, 0.35, g, 'square', 0, pan);
      A.tone(f * 2.76, f * 2.7, 0.2, g * 0.25, 'sine', 0, pan);
      setTimeout(() => pan.disconnect(), 900);
    }
  }

  // ------------------------------------------------------------------ announcements
  say(parts) {
    const S = this.speech;
    if (!S || this.A.volume <= 0.01) return;
    S.cancel();
    for (const [text, lang] of parts) {
      if (!text) continue;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang; u.rate = lang === 'ja-JP' ? 1.0 : 0.95; u.pitch = 1.05; u.volume = Math.min(1, this.A.volume * 0.9);
      const vs = S.getVoices ? S.getVoices() : [];
      const vo = vs.find((q) => q.lang && q.lang.replace('_', '-').startsWith(lang.slice(0, 2)));
      if (vo) u.voice = vo;
      else if (lang === 'ja-JP' && vs.length) continue;   // no Japanese voice: the English part only
      S.speak(u);
    }
  }
  chime(at = 0) {
    const A = this.A;
    A.tone(784, 784, 0.6, 0.04, 'sine', at, A.master); A.tone(659, 659, 0.9, 0.04, 'sine', at + 0.28, A.master);
  }
  // aboard: the next stop announced as it nears, the stop's name as the doors open
  aboard(T, v) {
    const info = T.rideInfo();
    if (!info) return;
    const key = v.id + ':' + v.leg + ':' + v.next;
    const bus = v.route.kind === 'bus' || v.route.kind === 'tram';
    if (!info.at && info.eta < (bus ? 16 : 26) && info.next && !this.said.has('n' + key)) {
      this.said.add('n' + key);
      this.chime();
      setTimeout(() => this.say([
        [info.jp ? `次は、${info.jp}${info.end ? '、終点' : ''}です。` : '', 'ja-JP'],
        [bus ? `Next stop, ${info.next}.` : `The next station is ${info.next}${info.end ? ', the last stop' : ''}.`, 'en-US'],
      ]), 900);
    }
    if (info.at && info.doors && !this.said.has('a' + key)) {
      this.said.add('a' + key);
      this.say([[info.jp ? `${info.jp}です。` : '', 'ja-JP'], [`${info.next}.${info.end ? ' This is the last stop. Thank you for travelling with us.' : ''}`, 'en-US']]);
    }
    if (this.said.size > 400) this.said.clear();
  }
  // on a platform: a train about to come in is called once
  platformCall(info) {
    const r = info.rows[0];
    if (!r || r.now || r.eta > 28) return;
    const key = 'p' + info.name + ':' + r.code + ':' + Math.round(performance.now() / 60000);
    if (this.said.has(key)) return;
    this.said.add(key);
    this.chime();
    setTimeout(() => this.say([
      [`まもなく、${info.tram ? '市電' : '電車'}がまいります。黄色い線の内側までお下がりください。`, 'ja-JP'],
      [`${info.tram ? 'The tram' : 'A train'} for ${r.dest} is now approaching. Please stand behind the yellow line.`, 'en-US'],
    ]), 900);
  }
}
