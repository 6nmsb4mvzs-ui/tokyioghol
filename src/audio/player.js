// The player's own sounds: footsteps by the ground underfoot outdoors (asphalt, paving,
// grass, sand, decks, metal), the skateboard (the wheels rolling by surface and speed,
// pavement joints, pushes, pops, landings, kerb bumps, wall knocks, grinds and slides, flips),
// the everyday items (the bag's zip, cans, caps, wrappers, bites,
// headphones, coins), the seats, walls and railings used, and music in the headphones, with
// the street turned down while they are on.
import { Music } from './music.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export class PlayerSound {
  constructor(a) {
    this.a = a;
    const c = this.c = a.ctx;
    const loop = (buf, filters, dest) => {
      const s = c.createBufferSource(); s.buffer = buf; s.loop = true;
      let node = s;
      for (const f of filters) { node.connect(f); node = f; }
      const g = c.createGain(); g.gain.value = 0;
      node.connect(g); g.connect(dest);
      s.start(0, Math.random() * 1.5);
      return { g, f: filters[0] };
    };
    const bp = (f, q) => { const n = c.createBiquadFilter(); n.type = 'bandpass'; n.frequency.value = f; n.Q.value = q; return n; };
    const lp = (f) => { const n = c.createBiquadFilter(); n.type = 'lowpass'; n.frequency.value = f; return n; };
    const hp = (f) => { const n = c.createBiquadFilter(); n.type = 'highpass'; n.frequency.value = f; return n; };
    const out = a.steps;
    // wheels: a band of noise for the grain of the ground, a low rumble under it
    this.roll = loop(a.noise, [bp(900, 0.9), lp(4000)], out);
    this.rumble = loop(a.brown, [lp(240)], out);
    // grinding: a ringing metal rail, a gritty concrete edge; sliding wheels
    this.grM = loop(a.noise, [bp(3100, 7), hp(1500)], out);
    this.grM2 = loop(a.noise, [bp(5300, 9)], out);
    this.grC = loop(a.noise, [bp(650, 0.8), lp(2600)], out);
    this.slideS = loop(a.noise, [bp(2300, 2.5)], out);
    // music in the headphones
    this.hp = new Music(a, a.master);
    this.joint = 0; this.lastStep = 0; this.landN = 0;
    this.prevPush = 0; this.bdState = 'off'; this.bdT = 0; this.emote = null;
    this.surfT = 0; this.surf = 'asphalt';
  }

  // ------------------------------------------------------------------ the ground underfoot
  surface(g) {
    const P = g.player, p = P.pos, col = g.collision, city = g.city;
    const I = g.interiors;
    const fl = I ? I.surface() : null;
    if (fl) return fl;
    if (g.transit && g.transit.ride) return 'vinyl';
    if (g.metro && g.metro.room) return g.metro.room.kind === 's' ? 'stone' : 'tile';
    const base = col.baseHeight(p.x, p.z);
    if (p.y > base + 0.06) {
      col.groundAt(p.x, p.z, p.y + 0.1);
      const h = col.gHit;
      if (h && h.veh) return 'metal';
      return 'stone';
    }
    if (city.coastSD(p.x, p.z) < city.shoreAt(p.x, p.z).W && city.shoreAt(p.x, p.z).name === 'beach' && base < 0.1) return 'sand';
    const d = city.districtAt(p.x, p.z);
    if (d.type === 'park' && city.waySD(p.x, p.z) > 1.2) return 'grass';
    return base - city.terrain.s(p.x, p.z) > 0.07 ? 'paving' : 'asphalt';
  }

  // one footstep; true when this handled it
  step(surf, k) {
    const a = this.a, d = a.steps, r = Math.random;
    switch (surf) {
      case 'asphalt': a.burst(850 + r() * 400, 1.1, 0.08, 0.12 * k, 'bandpass', 0, d); a.burst(220, 1, 0.06, 0.06 * k, 'lowpass', 0, d); return true;
      case 'paving': a.burst(1400 + r() * 600, 1.4, 0.06, 0.13 * k, 'bandpass', 0, d); a.burst(3500, 2, 0.025, 0.03 * k, 'bandpass', 0.004, d); return true;
      case 'grass': a.burst(2600 + r() * 1200, 0.5, 0.14, 0.05 * k, 'highpass', 0, d); a.burst(300, 1, 0.08, 0.04 * k, 'lowpass', 0, d); return true;
      case 'sand': for (let i = 0; i < 3; i++) a.burst(1800 + r() * 2000, 0.6, 0.05, 0.03 * k, 'bandpass', i * 0.025, d); a.burst(250, 1, 0.1, 0.05 * k, 'lowpass', 0, d); return true;
      case 'metal': a.burst(700 + r() * 200, 3, 0.12, 0.08 * k, 'bandpass', 0, d); a.tone(380 + r() * 60, 360, 0.18, 0.012 * k, 'triangle', 0, d); return true;
      case 'stone': a.burst(2000 + r() * 700, 1.5, 0.05, 0.11 * k, 'bandpass', 0, d); a.burst(700, 1, 0.06, 0.06 * k, 'bandpass', 0, d); return true;
    }
    return false;
  }

  // ------------------------------------------------------------------ per frame
  update(dt, g) {
    const a = this.a, c = this.c, now = c.currentTime, P = g.player, A = P.anim, SK = P.sk, Bd = A.board;
    const set = (L, v, tc = 0.06) => L.g.gain.setTargetAtTime(v, now, tc);
    const d = a.steps;
    this.surfT -= dt;
    if (this.surfT <= 0) { this.surfT = 0.25; this.surf = this.surface(g); }
    // --- footsteps (here so they get the ground's sound outdoors)
    if (P.stepEvent !== this.lastStep) {
      this.lastStep = P.stepEvent;
      const k = P.speed > 4 ? 1.6 : 1;
      if (!this.step(this.surf, k)) a.footstep(this.surf, k);
      const wet = g.weather.wet * (1 - a.indoorK);
      if (wet > 0.3) a.burst(3500 + Math.random() * 1500, 0.8, 0.12, 0.08 * wet, 'bandpass', 0, d);
    }
    if (P.landEvent !== this.landN) {
      this.landN = P.landEvent;
      if (!SK.on) {
        const k = clamp(-(P.landV || 0) / 6.6, 0.25, 1.5);
        a.burst(450, 1, 0.16, 0.25 * k, 'lowpass', 0, d);
        this.step(this.surf, 0.9 * k);
      }
    }
    // --- the board
    const riding = Bd.riding && SK.on;
    const ground = riding && (SK.mode === 'roll' || SK.mode === 'manual');
    const v = riding ? SK.v : 0;
    const smooth = this.surf === 'paving' || this.surf === 'stone' || this.surf === 'wood' || this.surf === 'tile' || this.surf === 'vinyl';
    const rough = this.surf === 'asphalt' ? 1 : this.surf === 'grass' || this.surf === 'sand' ? 1.4 : 0.7;
    const vk = clamp(v / 8, 0, 1.3);
    set(this.roll, ground ? (0.05 + 0.12 * vk) * rough * vk * (SK.mode === 'manual' ? 0.7 : 1) : 0);
    this.roll.f.frequency.setTargetAtTime((smooth ? 1300 : 750) + v * (smooth ? 110 : 70), now, 0.1);
    set(this.rumble, ground ? 0.22 * vk * rough : 0);
    // pavement joints click under the wheels
    if (ground && smooth && v > 0.5) {
      this.joint += v * dt;
      if (this.joint > 0.9) { this.joint = 0; a.burst(2400, 2, 0.02, 0.05 * Math.min(1, v / 5), 'bandpass', 0, d); a.burst(180, 1, 0.04, 0.08 * Math.min(1, v / 5), 'lowpass', 0.02, d); }
    }
    const G = riding && SK.mode === 'grind' ? SK.grind : null, gv = clamp(v / 6, 0.3, 1.2);
    const metal = G && G.surf === 'rail';
    set(this.grM, metal ? 0.05 * gv : 0); set(this.grM2, metal ? 0.025 * gv : 0);
    set(this.grC, G && !metal ? (G.surf === 'bench' ? 0.1 : 0.16) * gv : 0);
    if (G && !metal) this.grC.f.frequency.setTargetAtTime(G.surf === 'bench' ? 420 : 650 + v * 40, now, 0.1);
    set(this.slideS, riding ? SK.slide * 0.14 * clamp(v / 5, 0.2, 1) : 0);
    // pushing off: the shoe scuffs the ground
    if (Bd.pushK > 0 && this.prevPush === 0) a.burst(1700, 0.6, 0.22, 0.07, 'bandpass', 0, d);
    this.prevPush = Bd.pushK;
    // getting on and off
    if (Bd.state !== this.bdState) { this.bdState = Bd.state; this.bdT = 0; }
    const t0 = this.bdT; this.bdT += dt;
    const at = (x) => t0 < x && this.bdT >= x;
    if (Bd.state === 'mount' && at(1.25)) this.clack(0.7);
    if (Bd.state === 'dismount') { if (at(0.62)) this.pop(0.7); if (at(0.8)) a.burst(900, 1, 0.05, 0.08, 'bandpass', 0, d); }
    for (const e of SK.ev.splice(0)) this.board(e);
    // --- items
    const its = A.items;
    for (const s of its.sounds.splice(0)) this.item(s);
    // headphones: music on, the street quieter (audio.js muffles it by hp.w)
    this.hp.update(its.hp.w > 0.45 ? 'lofi' : null, clamp((its.hp.w - 0.45) / 0.55, 0, 1));
    // --- leaning on a wall, resting on a railing
    if (A.emote !== this.emote) {
      this.emote = A.emote;
      if (A.emote === 'lean') a.burst(2600, 0.5, 0.3, 0.03, 'highpass', 0.15, d);
      if (A.emote === 'rail') { a.burst(2800, 5, 0.04, 0.05, 'bandpass', 0.35, d); a.tone(1850, 1840, 0.35, 0.012, 'triangle', 0.35, d); }
    }
  }

  pop(k) {
    const a = this.a, d = a.steps;
    a.burst(2200, 1.6, 0.04, 0.3 * k, 'bandpass', 0, d);
    a.tone(190, 90, 0.09, 0.1 * k, 'sine', 0, d);
    a.burst(500, 1, 0.08, 0.15 * k, 'lowpass', 0.005, d);
  }
  clack(k) {
    const a = this.a, d = a.steps;
    a.burst(1400 + Math.random() * 500, 2, 0.05, 0.2 * k, 'bandpass', 0, d);
    a.burst(350, 1, 0.09, 0.22 * k, 'lowpass', 0.003, d);
  }
  board(e) {
    const a = this.a, d = a.steps, k = e.k || 1;
    switch (e.type) {
      case 'pop': this.pop(Math.min(1.2, k)); break;
      case 'land': this.clack(Math.min(1.3, k)); a.burst(220, 1, 0.12, 0.25 * k, 'lowpass', 0.01, d); break;
      case 'bump': a.burst(900, 1.5, 0.04, 0.12 * k, 'bandpass', 0, d); a.burst(200, 1, 0.06, 0.15 * k, 'lowpass', 0, d); break;
      case 'flip': a.burst(700, 0.7, 0.28, 0.05, 'bandpass', 0.03, d); a.burst(1500, 1.5, 0.03, 0.05, 'bandpass', 0.06, d); break;
      case 'lock':
        if (e.surf === 'rail') { a.burst(2600, 5, 0.05, 0.22, 'bandpass', 0, d); a.tone(1250, 1230, 0.5, 0.025, 'triangle', 0, d); a.tone(2780, 2760, 0.35, 0.012, 'triangle', 0, d); }
        else this.clack(0.9);
        break;
      case 'unlock': a.burst(1200, 2, 0.04, 0.1, 'bandpass', 0, d); break;
      case 'hit': a.burst(300, 1, 0.12, 0.3 * k, 'lowpass', 0, d); this.clack(0.5 * k); break;
      case 'slide': a.burst(2600, 2, 0.12, 0.06, 'bandpass', 0, d); break;
      case 'manual': a.burst(900, 1.5, 0.03, 0.05, 'bandpass', 0, d); break;
    }
  }

  item(s) {
    const a = this.a, d = a.steps, r = Math.random;
    switch (s) {
      case 'cloth': for (let i = 0; i < 4; i++) a.burst(900 + r() * 900, 0.7, 0.05 + r() * 0.03, 0.11, 'bandpass', i * 0.07 + r() * 0.03, d); break;
      case 'zip': for (let i = 0; i < 9; i++) a.burst(3200 + i * 180 + r() * 300, 4, 0.018, 0.03, 'bandpass', i * 0.028, d); break;
      case 'can-open': a.burst(3800, 3, 0.025, 0.14, 'bandpass', 0, d); a.burst(6500, 0.7, 0.4, 0.04, 'highpass', 0.02, d); break;
      case 'cap': a.burst(2900, 5, 0.02, 0.06, 'bandpass', 0, d); a.burst(5000, 3, 0.05, 0.02, 'bandpass', 0.02, d); break;
      case 'gulp': a.tone(170, 110, 0.13, 0.05, 'sine', 0, d); a.burst(380, 2, 0.08, 0.025, 'bandpass', 0.02, d); break;
      case 'wrapper': for (let i = 0; i < 6; i++) a.burst(4500 + r() * 4000, 2, 0.02 + r() * 0.02, 0.025, 'bandpass', i * 0.035 + r() * 0.02, d); break;
      case 'bite': a.burst(2400, 1.2, 0.05, 0.07, 'bandpass', 0, d); a.burst(700, 1, 0.05, 0.04, 'bandpass', 0.02, d); break;
      case 'chew': a.burst(500 + r() * 200, 1, 0.06, 0.018, 'lowpass', 0, d); break;
      case 'slurp': for (let i = 0; i < 5; i++) a.burst(900 + i * 260 + r() * 200, 2.2, 0.06, 0.03, 'bandpass', i * 0.055, d); break;
      case 'glass': a.tone(2350 + r() * 300, 2300, 0.16, 0.012, 'sine', 0, d); a.burst(1500, 2, 0.03, 0.05, 'bandpass', 0, d); break;
      case 'dish': a.tone(3100 + r() * 500, 3050, 0.09, 0.008, 'triangle', 0, d); a.burst(3800, 4, 0.015, 0.02, 'bandpass', 0, d); break;
      case 'crush': a.burst(1600, 1, 0.16, 0.12, 'bandpass', 0, d); for (let i = 0; i < 4; i++) a.burst(3500 + r() * 2000, 3, 0.02, 0.05, 'bandpass', 0.03 + i * 0.03, d); break;
      case 'toss': a.burst(800, 0.8, 0.2, 0.03, 'bandpass', 0, d); break;
      case 'bin': a.burst(500, 1.5, 0.1, 0.12, 'bandpass', 0, d); a.tone(320, 300, 0.25, 0.02, 'triangle', 0, d); break;
      case 'phones': a.burst(300, 1, 0.08, 0.06, 'lowpass', 0, d); a.burst(2500, 3, 0.015, 0.03, 'bandpass', 0.01, d); break;
      case 'coin': a.tone(4100 + r() * 300, 4000, 0.07, 0.03, 'triangle', 0, d); a.tone(5300, 5200, 0.05, 0.015, 'triangle', 0.01, d); a.burst(3000, 4, 0.03, 0.03, 'bandpass', 0.12, d); break;
      case 'beep': a.burst(2600, 3, 0.02, 0.05, 'bandpass', 0, d); break;
      // the drugs (subuse.js, gear.js)
      case 'foil': a.burst(5200, 2.5, 0.015, 0.07, 'bandpass', 0, d); a.burst(2200, 3, 0.02, 0.05, 'bandpass', 0.01, d); a.tone(900, 600, 0.03, 0.01, 'triangle', 0, d); break;
      case 'tear': for (let i = 0; i < 4; i++) a.burst(3000 + r() * 2500, 1.5, 0.025, 0.035, 'bandpass', i * 0.03, d); break;
      case 'rustle': for (let i = 0; i < 7; i++) a.burst(1800 + r() * 3000, 1.2, 0.03 + r() * 0.03, 0.03, 'bandpass', i * 0.05 + r() * 0.03, d); break;
      case 'drip': a.tone(1400 + r() * 300, 700, 0.06, 0.035, 'sine', 0, d); break;
      // a sharp inhale through the nose: rising, breathy, with a little whistle at the end
      case 'sniff': for (let i = 0; i < 5; i++) a.burst(1500 + i * 650 + r() * 200, 1.6, 0.06, 0.03 + i * 0.006, 'bandpass', i * 0.045, d); a.burst(5200, 2, 0.08, 0.02, 'bandpass', 0.18, d); break;
      case 'swallow': a.tone(150, 95, 0.16, 0.05, 'sine', 0, d); a.burst(320, 2, 0.1, 0.02, 'bandpass', 0.03, d); break;
      case 'crackle': for (let i = 0; i < 5; i++) a.burst(2500 + r() * 4500, 3, 0.006, 0.03 + r() * 0.03, 'bandpass', r() * 0.5, d); break;
      case 'gumwrap': for (let i = 0; i < 3; i++) a.burst(6000 + r() * 2500, 2, 0.02, 0.03, 'bandpass', i * 0.04, d); break;
    }
  }
}
