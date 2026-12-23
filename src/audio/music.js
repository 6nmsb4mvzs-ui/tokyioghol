// Background music inside venues: small generative pieces of synthesized notes, scheduled a
// little ahead on the audio clock. Each style has its own tempo, chord progression and
// instruments (all original, nothing sampled): a jazz trio for cafés and bars, a crackly
// radio for diners and coin laundries, light pop in shops, a lounge pad in boutiques, four on
// the floor in the club, square-wave arpeggios in the game center, slow pads in lobbies, and
// something fast out of the open boot of a car (cars.js).

const mtof = (n) => 440 * Math.pow(2, (n - 69) / 12);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// chords are semitone offsets from the key root
const MAJ = [0, 2, 4, 5, 7, 9, 11], PENT = [0, 2, 4, 7, 9], MPENT = [0, 3, 5, 7, 10];
const STYLES = {
  jazz: { bpm: 72, swing: 0.62, vol: 0.075, keys: [50, 53, 55, 58], prog: [[2, 5, 9, 12], [7, 11, 14, 17], [0, 4, 7, 11], [9, 12, 16, 19]], beats: 4 },
  radio: { bpm: 88, swing: 0.5, vol: 0.07, keys: [57, 52, 55], prog: [[0, 3, 7, 12], [8, 12, 15, 20], [3, 7, 10, 15], [10, 14, 17, 22]], beats: 4, band: 1400 },
  pop: { bpm: 104, swing: 0.5, vol: 0.06, keys: [60, 62, 65, 67], prog: [[0, 4, 7, 12], [7, 11, 14, 19], [9, 12, 16, 21], [5, 9, 12, 17]], beats: 4 },
  lounge: { bpm: 84, swing: 0.5, vol: 0.06, keys: [53, 55, 57], prog: [[0, 4, 7, 11, 14], [5, 9, 12, 16, 19]], beats: 8 },
  club: { bpm: 124, swing: 0.5, vol: 0.15, keys: [45, 47, 50], prog: [[0, 3, 7], [8, 12, 15], [10, 14, 17], [0, 3, 7]], beats: 8 },
  chip: { bpm: 150, swing: 0.5, vol: 0.06, keys: [60, 62, 64], prog: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], beats: 4 },
  pad: { bpm: 60, swing: 0.5, vol: 0.05, keys: [52, 55, 57], prog: [[0, 7, 11, 14, 16], [9, 12, 16, 19, 23], [5, 12, 16, 19, 21], [7, 12, 14, 17, 21]], beats: 8 },
  // where the tuned cars meet: fast, bright and in a minor key
  drive: { bpm: 154, swing: 0.5, vol: 0.2, keys: [52, 54, 57], prog: [[0, 3, 7, 12], [8, 12, 15, 20], [10, 14, 17, 22], [7, 10, 14, 19]], beats: 8 },
  // somebody with a guitar in the park
  acoustic: { bpm: 96, swing: 0.54, vol: 0.13, keys: [52, 55, 57], prog: [[0, 7, 12, 16, 19], [9, 16, 21, 24, 28], [5, 12, 17, 21, 24], [7, 14, 19, 23, 26]], beats: 4 },
  // in the player's headphones: slow dusty beats under soft seventh chords
  lofi: { bpm: 76, swing: 0.6, vol: 0.11, keys: [50, 53, 55], prog: [[0, 4, 7, 11, 14], [9, 12, 16, 19], [2, 5, 9, 12, 16], [7, 11, 14, 17]], beats: 4 },
};
// which style plays where (per venue kind, and per variant where it differs)
const BY_KIND = {
  cafe: ['jazz', 'pop', 'jazz'], bar: ['jazz', 'radio', 'jazz'], vintage: ['radio', 'radio', 'jazz'], restaurant: ['radio', 'radio', 'radio'],
  laundry: ['radio', 'radio'], konbini: ['pop', 'radio'], clothing: ['club', 'pop', 'pop'], boutique: ['lounge', 'lounge', 'lounge'],
  club: ['club', 'club'], arcade: ['chip', 'chip'], lobby: ['pad', 'pad'], atrium: ['pad'],
  store: ['pop'], food: ['radio'], salon: ['lounge'], clinic: ['pad'], gym: ['club'], booths: ['pop'], parlor: ['chip'], office: ['pad'],
  studio: ['lofi'], service: ['pad'], stage: ['club'], lounge: ['lounge'], workshop: ['radio'], gallery: ['pad'],
};
// the theme's mode has the last word (themes.js): null is silence
const BY_MODE = {
  records: 'jazz', cds: 'radio', spray: 'club', deck: 'club', sneaker: 'club', resale: 'club', watches: 'lounge', cases: 'lounge', books: 'jazz', zines: 'lofi', games: 'chip', figures: 'chip', manga: 'pop', super: 'pop', pharmacy: 'pop', discount: 'pop', flowers: 'jazz', furniture: 'lounge', pets: 'pop', cameras: 'jazz',
  burger: 'pop', chicken: 'pop', boba: 'pop', donuts: 'pop', dessert: 'pop', bakery: 'jazz', pizza: 'radio', kebab: 'radio', kaiten: 'pop', bbq: 'radio', sushi: null, udon: 'radio',
  barber: 'radio', tattoo: 'club', piercing: 'club', nails: 'pop',
  yoga: 'pad', boxing: 'radio', weights: 'club',
  karaoke: 'pop', netcafe: 'pad', mangacafe: 'pad', capsule: null,
  pachinko: 'chip', bowling: 'pop', pool: 'radio', mahjong: 'radio',
  startup: 'lofi', cowork: 'lofi', corporate: null, architect: 'jazz', agency: 'lofi',
  recording: 'lofi', photo: 'pop', fashion: 'lounge', lecture: null, language: null, art: 'lofi',
  police: null, post: null, bank: 'pad', embassy: null, realestate: 'pad', cleaner: 'radio', phone: 'radio', camera: 'radio',
  live: 'club', cinema: 'pad', lovehotel: 'lounge', host: 'club', hostess: 'lounge', vip: 'lounge',
  garage: 'radio', bikes: 'radio', warehouse: 'radio', machines: 'radio', storage: null,
  vend: null, smoke: null,
  punk: 'club', listening: 'jazz', jazz: 'jazz', hidden: 'jazz', cocktail: 'lounge', techno: 'club', goth: 'club', camo: 'club', boxlogo: 'club', skatewear: 'club', surf: 'pop', fast: 'pop', minimal: 'pad',
  chain: 'pop', third: 'lofi', matcha: 'pad', esports: 'club', hotel: 'pad', glass: 'pad', shared: 'radio', neon: null, yakitori: 'radio', booths: 'radio',
  family: null, oldhouse: 'radio', elderly: 'radio', sharehouse: 'pop', student: 'lofi', studio: 'lofi', y2k: 'pop', rundown: 'radio', condo: 'jazz', penthouse: 'jazz', rooftop: 'lofi', suite: 'pad', artist: 'jazz', gamer: 'chip', loft: 'jazz',
};
export function styleFor(kind, variant, mode) {
  if (mode && mode in BY_MODE) return BY_MODE[mode];
  const s = BY_KIND[kind];
  return s ? s[variant || 0] || s[0] : null;
}


export class Music {
  constructor(audio, dest) {
    this.a = audio;
    const c = this.c = audio.ctx;
    this.out = c.createGain(); this.out.gain.value = 0;
    // a muffling filter (opened as the player walks in) and the radio's narrow band
    this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 600; this.lp.Q.value = 0.5;
    this.band = c.createBiquadFilter(); this.band.type = 'peaking'; this.band.frequency.value = 1400; this.band.gain.value = 0; this.band.Q.value = 0.7;
    this.hiCut = c.createBiquadFilter(); this.hiCut.type = 'lowpass'; this.hiCut.frequency.value = 18000;
    this.bus = c.createGain(); this.bus.gain.value = 1;
    this.bus.connect(this.band); this.band.connect(this.hiCut); this.hiCut.connect(this.lp); this.lp.connect(this.out); this.out.connect(dest);
    this.style = null; this.S = null;
    this.next = 0; this.step = 0;
  }
  // style: a STYLES key or null; level 0..1 (how far inside); call every frame
  update(style, level) {
    const c = this.c, now = c.currentTime;
    if (style !== this.style) {
      // fade the old piece out quickly and start the new one from its first bar
      this.out.gain.cancelScheduledValues(now);
      this.out.gain.setTargetAtTime(0, now, 0.08);
      this.style = style; this.S = style ? STYLES[style] : null;
      this.step = 0; this.next = now + 0.35;
      if (this.S) {
        this.key = pick(this.S.keys);
        const radio = this.S.band;
        this.band.gain.setTargetAtTime(radio ? 9 : 0, now, 0.1);
        this.band.frequency.setTargetAtTime(radio || 1400, now, 0.1);
        this.hiCut.frequency.setTargetAtTime(radio ? 3600 : 18000, now, 0.1);
        this.bus.gain.setTargetAtTime(radio ? 0.55 : 1, now, 0.1);
      }
      return;
    }
    const S = this.S;
    if (!S) return;
    this.out.gain.setTargetAtTime(S.vol * level, now, 0.25);
    this.lp.frequency.setTargetAtTime(600 * Math.pow(18000 / 600, Math.min(1, level * 1.3)), now, 0.2);
    if (level <= 0.001) { this.next = Math.max(this.next, now + 0.1); return; }
    // schedule eighth notes up to a quarter of a second ahead
    const eighth = 30 / S.bpm;
    if (this.next < now) this.next = now + 0.05;
    while (this.next < now + 0.25) {
      const sw = this.step % 2 ? (S.swing - 0.5) * 2 * eighth : 0;
      this.play(this.step, this.next + sw);
      this.step++;
      this.next += eighth;
    }
  }

  // ---------------------------------------------------------------- instruments
  env(t, a, d, g) {
    const n = this.c.createGain();
    n.gain.setValueAtTime(0, t); n.gain.linearRampToValueAtTime(g, t + a); n.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    n.connect(this.bus);
    return n;
  }
  osc(type, f, t, dur, dest, f1) {
    const o = this.c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.6);
    o.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  }
  noise(t, dur, g, type, f, q) {
    const s = this.c.createBufferSource(); s.buffer = this.a.noise;
    const fl = this.c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    s.connect(fl); fl.connect(this.env(t, 0.003, dur, g));
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }
  epiano(n, t, dur, g) {
    const f = mtof(n);
    this.osc('sine', f, t, dur, this.env(t, 0.01, dur, g));
    this.osc('sine', f * 2, t, dur * 0.4, this.env(t, 0.005, dur * 0.35, g * 0.25));
    this.osc('triangle', f, t, dur * 0.6, this.env(t, 0.005, dur * 0.5, g * 0.2));
  }
  pluck(n, t, dur, g, type = 'triangle') { this.osc(type, mtof(n), t, dur, this.env(t, 0.004, dur, g)); }
  pad(n, t, dur, g) {
    const f = mtof(n), lp = this.c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100;
    const e = this.c.createGain();
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + dur * 0.35); e.gain.linearRampToValueAtTime(g * 0.8, t + dur * 0.8); e.gain.linearRampToValueAtTime(0, t + dur);
    lp.connect(e); e.connect(this.bus);
    this.osc('sawtooth', f * 0.997, t, dur, lp); this.osc('sawtooth', f * 1.003, t, dur, lp);
  }
  bass(n, t, dur, g, type = 'triangle') { this.osc(type, mtof(n), t, dur, this.env(t, 0.01, dur, g)); }
  kick(t, g) { this.osc('sine', 140, t, 0.3, this.env(t, 0.002, 0.28, g), 42); }
  hat(t, g, d = 0.04) { this.noise(t, d, g, 'highpass', 7500, 0.7); }
  snare(t, g, d = 0.16) { this.noise(t, d, g, 'bandpass', 1900, 0.8); }

  // one eighth note of the current style
  play(step, t) {
    const S = this.S, k = this.key, beats = S.beats, e = step % (beats * 2), beat = e >> 1, off = e & 1;
    const bar = Math.floor(step / (beats * 2)), chord = S.prog[bar % S.prog.length].map((x) => x + k);
    const spb = 60 / S.bpm, root = chord[0];
    switch (this.style) {
      case 'jazz': {
        // walking bass, comping on 1 and the and of 2, brushes, a few melody notes
        if (!off) this.bass(root - 24 + (beat === 0 ? 0 : pick([0, 7, 5, 4, 2, 12]) - (beat === 3 ? 1 : 0)), t, spb * 0.9, 0.5);
        if (e === 0 || e === 3) for (const n of chord) this.epiano(n, t, spb * (e ? 1.2 : 2), 0.09);
        this.noise(t, off ? 0.05 : 0.12, off ? 0.05 : 0.08, 'bandpass', 5200, 0.6);
        if (Math.random() < 0.3) this.epiano(k + 12 + pick(PENT) + (Math.random() < 0.3 ? 12 : 0), t, spb * 0.8, 0.07);
        break;
      }
      case 'acoustic': {
        // picked chords, the thumb on the beat, a strum into the next bar, a hand on the box
        const str = (n, at, g) => { this.pluck(n, at, 0.9, g, 'triangle'); this.osc('sawtooth', mtof(n), at, 0.25, this.env(at, 0.002, 0.18, g * 0.22)); };
        if (!off) str(chord[beat % 2 ? 1 : 0], t, 0.34); str(chord[[2, 4, 3, 2, 4, 3, 2, 3][e % 8]], t + 0.004, 0.2 + Math.random() * 0.05);
        if (e === 7 && bar % 2) chord.forEach((n, i) => str(n, t + i * 0.012, 0.16));
        if (e === 0 || e === 5) this.kick(t, 0.22); if (e === 2 || e === 6) this.noise(t, 0.06, 0.14, 'bandpass', 1700, 0.8);
        if (bar % 8 > 3 && Math.random() < 0.4) str(k + 24 + pick(PENT), t, 0.16);
        break;
      }
      case 'radio': {
        if (!off && (beat === 0 || beat === 2)) this.bass(root - 12, t, spb * 1.6, 0.45);
        if (!off && (beat === 1 || beat === 3)) this.snare(t, 0.25);
        if (!off) for (const n of chord) this.pluck(n, t, spb * 0.9, 0.06, 'square');
        if (Math.random() < 0.45) this.pluck(k + 12 + pick(MPENT), t, spb * 0.7, 0.12, 'triangle');
        // crackle
        if (Math.random() < 0.6) this.noise(t + Math.random() * spb * 0.5, 0.01, 0.2, 'highpass', 3000, 0.5);
        break;
      }
      case 'pop': {
        if (!off) this.bass(root - 24, t, spb * 0.8, 0.4);
        if (!off && (beat === 0 || beat === 2)) this.kick(t, 0.5);
        if (!off && (beat === 1 || beat === 3)) this.snare(t, 0.12, 0.1);
        if (off) this.hat(t, 0.12);
        this.pluck(chord[step % chord.length] + 12, t, spb * 0.45, 0.09);
        if (!off && Math.random() < 0.5) this.epiano(k + 12 + pick(PENT), t, spb * 0.9, 0.07);
        break;
      }
      case 'lounge': {
        if (e === 0) for (const n of chord) this.pad(n, t, spb * beats * 1.02, 0.03);
        if (!off && beat % 2 === 0) this.bass(root - 24, t, spb * 1.8, 0.4, 'sine');
        if (!off && beat === 0) this.kick(t, 0.3);
        this.hat(t, off ? 0.05 : 0.08, 0.03);
        if (Math.random() < 0.3) this.epiano(k + 12 + pick(MAJ), t, spb, 0.06);
        break;
      }
      case 'club': {
        if (!off) this.kick(t, 0.9);
        if (off) this.hat(t, 0.25, 0.05);
        if (!off && (beat % 2 === 1)) this.noise(t, 0.12, 0.3, 'bandpass', 1500, 0.9);
        if (off) {
          const lp = this.c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420 + 300 * Math.sin(step * 0.13); lp.Q.value = 4;
          lp.connect(this.env(t, 0.005, spb * 0.4, 0.3));
          this.osc('sawtooth', mtof(root - 12), t, spb * 0.45, lp);
        }
        if (e === beats * 2 - 1 && Math.random() < 0.6) for (const n of chord) this.pluck(n + 12, t, spb * 0.5, 0.05, 'sawtooth');
        break;
      }
      case 'drive': {
        // four to the floor, the bass jumping octaves between the beats, a saw lead that keeps to
        // a figure for four bars, stabs, a short fill at the end of each eight bars
        if (step % 128 === 0 || !this.fig) this.fig = Array.from({ length: 16 }, (_, i) => (i % 2 && Math.random() < 0.45 ? null : k + 12 + pick(MPENT) + (Math.random() < 0.25 ? 12 : 0)));
        const part = Math.floor(step / 64) % 4, fill = step % 128 > 119;
        if (!off && !fill) this.kick(t, 0.85);
        if (!off && beat % 2 === 1) this.snare(t, 0.3, 0.12);
        if (fill) this.snare(t, 0.12 + (step % 8) * 0.03, 0.07);
        this.hat(t, off ? 0.22 : 0.08, off ? 0.06 : 0.03);
        this.pluck(root - 24 + (off ? 12 : 0), t, spb * 0.42, 0.34, 'sawtooth');
        if (part !== 1) { const n = this.fig[step % 16]; if (n !== null) { this.pluck(n, t, spb * 0.7, 0.075, 'sawtooth'); this.pluck(n + 0.07, t, spb * 0.7, 0.06, 'square'); } }
        if (e % 6 === 0 || part === 1 && e % 3 === 0) for (const n of chord) this.pluck(n + 12, t, spb * 0.5, 0.035, 'sawtooth');
        if (e === 0 && part > 1) for (const n of chord) this.pad(n, t, spb * beats, 0.02);
        break;
      }
      case 'chip': {
        this.pluck(chord[step % chord.length] + 12 + (step % 8 >= 4 ? 12 : 0), t, spb * 0.4, 0.05, 'square');
        if (!off) this.bass(root - 12, t, spb * 0.45, 0.25, 'square');
        if (off) this.noise(t, 0.03, 0.08, 'highpass', 6000, 0.5);
        if (!off && Math.random() < 0.55) this.pluck(k + 24 + pick(PENT), t, spb * 0.8, 0.05, 'square');
        break;
      }
      case 'lofi': {
        // kick on 1 and the and of 3, a soft rim on 2 and 4, lazy chords, a little crackle
        if (e === 0 || e === 5) this.kick(t, 0.55);
        if (!off && (beat === 1 || beat === 3)) this.noise(t, 0.09, 0.18, 'bandpass', 2200, 1.2);
        this.hat(t + (off ? 0.012 : 0), off ? 0.04 : 0.07, 0.025);
        if (e === 0 || e === 3) for (const n of chord) this.epiano(n, t + Math.random() * 0.02, spb * (e ? 1.4 : 2.2), 0.05);
        if (!off && beat % 2 === 0) this.bass(root - 24, t, spb * 1.6, 0.4, 'sine');
        if (Math.random() < 0.22) this.epiano(k + 12 + pick(PENT), t, spb * 0.9, 0.045);
        if (Math.random() < 0.5) this.noise(t + Math.random() * spb * 0.5, 0.008, 0.12, 'highpass', 3500, 0.5);
        break;
      }
      case 'pad': {
        if (e === 0) for (const n of chord) this.pad(n, t, spb * beats * 1.05, 0.025);
        if (!off && beat % 4 === 0) this.bass(root - 24, t, spb * 3.5, 0.3, 'sine');
        if (!off && Math.random() < 0.18) { const n = k + 24 + pick(PENT); this.osc('sine', mtof(n), t, 2.4, this.env(t, 0.005, 2.4, 0.05)); this.osc('sine', mtof(n) * 2.76, t, 0.8, this.env(t, 0.005, 0.8, 0.012)); }
        break;
      }
    }
  }
}
