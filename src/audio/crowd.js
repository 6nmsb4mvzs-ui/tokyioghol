// Sounds of the city's people (world/npc/system.js): the murmur of the crowd around the
// player, the voices of people talking near them, laughter in groups, footsteps and the gasp
// of someone a car came too close to.
//
// - The murmur: band-limited noise in a few syllable-rate swells, as loud as the people near
//   the camera are many (and close), quieter in the rain and through walls.
// - Talking: a few pooled voices follow the nearest people who are speaking right now (the
//   population hands over who has the word in each group). Each is a little source-filter
//   synthesiser: a buzz at the person's own pitch and a hiss for consonants through two moving
//   formant filters, scheduled a syllable at a time just ahead of the audio clock. Syllables,
//   vowels, phrase lengths, pauses and the fall of the pitch through a phrase are drawn fresh
//   each time, so it never loops: it reads as speech heard in passing, never words.
// - Laughter, gasps: one-shots at the person.
// - Footsteps: the nearest few, rate limited, through a ring of pooled panners: clicks for
//   hard soles, soft scuffs for trainers, a splash on wet ground.

const rr = (a, b) => a + Math.random() * (b - a);
// vowel formants (F1, F2), roughly a i u e o and a schwa
const VOWELS = [[750, 1250], [300, 2250], [340, 1300], [480, 1900], [480, 900], [560, 1450]];
const VOICES = 3;          // talking voices at once
const STEP_PANS = 6;       // footstep panners (round robin)
const STEP_GAP = 0.055;    // s between footsteps heard, at least

export class CrowdSound {
  constructor(A) {
    this.A = A;
    const c = A.ctx;
    // the murmur: three bands of noise, each swelling at its own syllable rate
    this.bed = c.createGain(); this.bed.gain.value = 0;
    const lp = A.lp(1700);
    this.bed.connect(lp); lp.connect(A.outF);
    for (const [f, q, rate, depth] of [[420, 1.1, 3.7, 0.55], [820, 1.4, 4.6, 0.6], [1300, 1.6, 5.3, 0.5]]) {
      const s = c.createBufferSource(); s.buffer = A.brown; s.loop = true;
      const bp = A.bp(f, q);
      const am = c.createGain(); am.gain.value = 0.55;
      const lfo = c.createOscillator(); lfo.frequency.value = rate * rr(0.9, 1.1);
      const ld = c.createGain(); ld.gain.value = depth * 0.5;
      // a slower drift on the rate: the swells never fall into step
      const drift = c.createOscillator(); drift.frequency.value = rr(0.07, 0.13);
      const dd = c.createGain(); dd.gain.value = rate * 0.25;
      drift.connect(dd); dd.connect(lfo.frequency);
      lfo.connect(ld); ld.connect(am.gain);
      s.connect(bp); bp.connect(am); am.connect(this.bed);
      s.start(0, Math.random() * 1.5); lfo.start(); drift.start();
    }
    // talking voices
    this.voices = [];
    for (let i = 0; i < VOICES; i++) this.voices.push(this.voice());
    // footstep panners
    this.stepPans = [];
    for (let i = 0; i < STEP_PANS; i++) {
      const p = c.createPanner();
      p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 1.2; p.rolloffFactor = 1.6;
      p.connect(A.outF);
      this.stepPans.push(p);
    }
    this.stepI = 0;
    this.stepT = 0;
    this.lastLaugh = 0;
  }

  // a voice: buzz + hiss -> two formants -> envelope -> soft lowpass -> panner -> the street
  voice() {
    const A = this.A, c = A.ctx;
    const src = c.createOscillator(); src.type = 'sawtooth'; src.frequency.value = 160;
    // a little vibrato-free waver (no two voices alike)
    const wav = c.createOscillator(); wav.frequency.value = rr(4.5, 6.5);
    const wd = c.createGain(); wd.gain.value = 1.5;
    wav.connect(wd); wd.connect(src.frequency);
    const buzz = c.createGain(); buzz.gain.value = 1;
    const hissS = c.createBufferSource(); hissS.buffer = A.noise; hissS.loop = true;
    const hissF = A.hp(2600);
    const hiss = c.createGain(); hiss.gain.value = 0;
    const f1 = A.bp(600, 5), f2 = A.bp(1500, 7);
    const g1 = c.createGain(); g1.gain.value = 1;
    const g2 = c.createGain(); g2.gain.value = 0.5;
    const env = c.createGain(); env.gain.value = 0;
    const soft = A.lp(2800);
    const out = c.createGain(); out.gain.value = 0;
    const pan = c.createPanner();
    pan.panningModel = 'equalpower'; pan.distanceModel = 'inverse'; pan.refDistance = 1.4; pan.rolloffFactor = 1.35; pan.maxDistance = 60;
    src.connect(buzz); buzz.connect(f1); buzz.connect(f2);
    // (the hiss goes round the vowel's envelope: it is the consonant before it)
    hissS.connect(hissF); hissF.connect(hiss); hiss.connect(soft);
    f1.connect(g1); f2.connect(g2); g1.connect(env); g2.connect(env);
    env.connect(soft); soft.connect(out); out.connect(pan); pan.connect(A.outF);
    src.start(); wav.start(); hissS.start(0, Math.random() * 1.5);
    return { src, hiss, f1, f2, env, out, pan, who: null, until: 0, phrase: 0, len: 1, lift: 1, q: false, spoke: false, f0: 160 };
  }

  update(dt, g) {
    const N = g.people, A = this.A, c = A.ctx, now = c.currentTime;
    if (!N) return;
    const cam = g.camera ? g.camera.position : g.player.pos;
    // ---- the murmur: people near, the nearer the more
    let crowd = 0;
    for (const p of N.people) {
      const d = p.dist;
      if (d === undefined || d > 32) continue;
      crowd += 1 / (1 + d * 0.18);
    }
    const night = g.tod.night, rain = g.weather.rain;
    const lvl = Math.min(0.075, crowd * 0.0045) * (1 - rain * 0.45) * (1 + night * 0.15);
    this.bed.gain.setTargetAtTime(lvl, now, 0.8);
    // ---- talking: the nearest speakers get the voices
    const T = N.talkers;
    const want = [];
    for (const p of T) { const d = Math.hypot(p.x - cam.x, p.z - cam.z); if (d < 20) want.push([d, p]); }
    want.sort((a, b) => a[0] - b[0]);
    const keep = want.slice(0, VOICES).map((q) => q[1]);
    for (const v of this.voices) if (v.who && (!keep.includes(v.who) || v.who.gone)) v.who = null;
    for (const p of keep) {
      if (this.voices.some((v) => v.who === p)) continue;
      const v = this.voices.find((q) => !q.who && q.until < now + 0.05);
      if (!v) break;
      v.who = p; v.f0 = p.L.voice || 160; v.phrase = 0; v.spoke = false; v.until = Math.max(v.until, now + rr(0.05, 0.4));
      v.out.gain.setTargetAtTime(p.L.pres === 'f' ? 0.4 : 0.46, now, 0.05);
    }
    for (const v of this.voices) {
      if (v.who) {
        A.place(v.pan, v.who.x, v.who.y + 1.55, v.who.z);
        // schedule just ahead of the clock
        while (v.until < now + 0.3) this.syllable(v);
      } else if (v.until < now) v.out.gain.setTargetAtTime(0, now, 0.1);
    }
    // ---- one-shots
    const S = N.sounds;
    let steps = 0;
    this.stepT -= dt;
    for (const e of S) {
      if (e.type === 'step') {
        if (this.stepT > 0 || steps > 1) continue;
        const d = Math.hypot(e.x - cam.x, e.z - cam.z);
        if (d > 11) continue;
        this.step(e, d);
        steps++;
        this.stepT = STEP_GAP * (0.7 + Math.random() * 0.6);
      } else if (e.type === 'laugh') {
        // one group's laughter at a time (it would otherwise be a chorus)
        if (now - this.lastLaugh < 0.6 && Math.random() < 0.7) continue;
        this.lastLaugh = now;
        this.laugh(e);
      } else if (e.type === 'bump' || e.type === 'thud') this.bump(e); else if (e.type === 'gasp') this.gasp(e);
    }
  }

  // one syllable (or the pause at the end of a phrase) on voice v
  syllable(v) {
    let t = Math.max(v.until, this.A.ctx.currentTime + 0.02);
    if (v.phrase <= 0) {
      // a new phrase (after a pause, unless they have only just begun): its length and the
      // rise and fall of its pitch
      if (v.spoke) t += rr(0.25, 1.3);
      v.phrase = v.len = 3 + Math.floor(Math.random() * 10);
      v.lift = rr(1.02, 1.15);
      v.q = Math.random() < 0.25;    // a question: up at the end
      v.spoke = true;
    }
    const k = 1 - v.phrase / v.len;  // how far through the phrase
    const dur = rr(0.075, 0.21) * (v.phrase === 1 ? 1.5 : 1);
    const vw = VOWELS[Math.floor(Math.random() * VOWELS.length)];
    const fem = v.f0 > 170;
    const fs = fem ? 1.15 : 1;
    let pitch = v.f0 * (v.lift - 0.2 * k) * rr(0.96, 1.04);
    if (v.q && v.phrase <= 2) pitch *= 1.18;
    const amp = rr(0.55, 1) * (v.phrase === v.len ? 1.1 : 1);
    const { src, f1, f2, env, hiss } = v;
    src.frequency.setTargetAtTime(pitch, t, 0.03);
    f1.frequency.setTargetAtTime(vw[0] * fs * rr(0.92, 1.08), t, 0.025);
    f2.frequency.setTargetAtTime(vw[1] * fs * rr(0.92, 1.08), t, 0.025);
    // a consonant: a breath of hiss (s, sh, t, k) or a stop (a short gap), then the vowel
    const cons = Math.random();
    let v0 = t;
    if (cons < 0.35) {
      hiss.gain.setValueAtTime(0, t); hiss.gain.linearRampToValueAtTime(rr(0.15, 0.35), t + 0.02); hiss.gain.linearRampToValueAtTime(0, t + 0.06);
      v0 = t + 0.04;
    } else if (cons < 0.6) v0 = t + 0.025;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.setValueAtTime(0.0001, v0);
    env.gain.linearRampToValueAtTime(amp, v0 + dur * 0.25);
    env.gain.linearRampToValueAtTime(amp * 0.7, v0 + dur * 0.75);
    env.gain.linearRampToValueAtTime(0.0001, v0 + dur);
    v.until = v0 + dur + rr(0.0, 0.05);
    v.phrase--;
  }

  // a laugh: a run of breathy "ha"s, falling in pitch and strength
  laugh(e) {
    const A = this.A, c = A.ctx, t = c.currentTime;
    const o = A.at(e.x, e.y, e.z, 1.5, A.outF);
    const n = 3 + Math.floor(Math.random() * 5), f0 = (e.voice || 170) * rr(1.25, 1.6);
    const f1 = A.bp(800 * (e.pres === 'f' ? 1.12 : 1), 4), f2 = A.bp(1300 * (e.pres === 'f' ? 1.12 : 1), 5);
    const sum = c.createGain(); sum.gain.value = 0.9;
    f1.connect(sum); f2.connect(sum); sum.connect(o);
    let at = rr(0, 0.08);
    for (let k = 0; k < n; k++) {
      const s = c.createOscillator(); s.type = 'sawtooth';
      const g = c.createGain();
      const d = rr(0.08, 0.13), f = f0 * (1 - k * 0.04) * rr(0.97, 1.03), a = 0.28 * (1 - k / (n + 2)) * rr(0.8, 1.1);
      s.frequency.setValueAtTime(f * 1.05, t + at); s.frequency.linearRampToValueAtTime(f * 0.92, t + at + d);
      g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(a, t + at + 0.015); g.gain.linearRampToValueAtTime(0, t + at + d);
      s.connect(g); g.connect(f1); g.connect(f2);
      s.start(t + at); s.stop(t + at + d + 0.02);
      // the breath between
      A.burst(1800, 0.7, 0.07, a * 0.35, 'bandpass', at + d * 0.7, o);
      at += d + rr(0.04, 0.09);
    }
    setTimeout(() => o.disconnect(), (at + 0.5) * 1000);
  }
  // two bodies in clothes meet; somebody comes down on the ground
  bump(e) {
    const A = this.A, o = A.at(e.x, e.y, e.z, 1.6, A.outF), k = e.k || 0.6, r = Math.random;
    A.burst(170 + r() * 60, 0.8, 0.11, 0.5 * k, 'lowpass', 0, o); A.burst(900 + r() * 500, 0.7, 0.09, 0.16 * k, 'bandpass', 0.004, o);
    if (e.type === 'thud') { A.burst(95 + r() * 25, 0.9, 0.2, 0.6 * k, 'lowpass', 0.01, o); A.burst(1500 + r() * 700, 0.6, 0.22, 0.1 * k, 'bandpass', 0.05, o); A.burst(320, 1, 0.08, 0.22 * k, 'bandpass', 0.12 + r() * 0.05, o); }
    setTimeout(() => o.disconnect(), 900);
  }
  // a sharp breath in and an "oh"
  gasp(e) {
    const A = this.A, c = A.ctx, t = c.currentTime;
    const o = A.at(e.x, e.y, e.z, 1.6, A.outF);
    const s = c.createBufferSource(); s.buffer = A.noise;
    const f = A.bp(1400, 1.2), g = c.createGain();
    f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2200, t + 0.22);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.4, t + 0.12); g.gain.linearRampToValueAtTime(0, t + 0.25);
    s.connect(f); f.connect(g); g.connect(o);
    s.start(t, Math.random()); s.stop(t + 0.3);
    const vf = (e.voice || 170) * 1.35;
    const vo = c.createOscillator(); vo.type = 'sawtooth';
    const b = A.bp(560, 4), vg = c.createGain();
    vo.frequency.setValueAtTime(vf * 1.15, t + 0.27); vo.frequency.linearRampToValueAtTime(vf * 0.85, t + 0.55);
    vg.gain.setValueAtTime(0, t + 0.27); vg.gain.linearRampToValueAtTime(0.3, t + 0.31); vg.gain.linearRampToValueAtTime(0, t + 0.55);
    vo.connect(b); b.connect(vg); vg.connect(o);
    vo.start(t + 0.27); vo.stop(t + 0.6);
    setTimeout(() => o.disconnect(), 1200);
  }
  // a footstep at e, d metres from the camera
  step(e, d) {
    const A = this.A;
    const pan = this.stepPans[this.stepI = (this.stepI + 1) % STEP_PANS];
    A.place(pan, e.x, e.y + 0.05, e.z);
    const k = Math.min(1, 0.5 + (e.v || 1) * 0.35) * (e.heavy ? 1.25 : 1) * 1.5;
    const r = Math.random;
    if (e.hard) {
      // heels, boots, leather soles: a click with some body
      A.burst(2600 + r() * 900, 2.2, 0.035, 0.09 * k, 'bandpass', 0.008, pan);
      A.burst(700 + r() * 200, 1.2, 0.05, 0.05 * k, 'bandpass', 0.008, pan);
    } else {
      // trainers: a soft scuff
      A.burst(850 + r() * 500, 1.0, 0.07, 0.07 * k, 'bandpass', 0.008, pan);
    }
    if (e.heavy) A.burst(160, 0.9, 0.08, 0.05 * k, 'lowpass', 0.008, pan);
    if (e.wet > 0.3) A.burst(3800 + r() * 1500, 0.8, 0.11, 0.05 * k * e.wet, 'bandpass', 0.01, pan);
    void d;
  }
}
