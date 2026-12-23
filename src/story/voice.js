// The voices: every mission has its own file of recorded lines (game/voice/<mission>.js), fetched
// when the mission begins and thrown away after it. Lines without a recording are only read. A
// recording is played from where its speaker is, or plainly for a voice in the head; its loudness
// moves the speaker's mouth.
const b64 = (s) => { const b = atob(s), n = b.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u.buffer; };
export class Voices {
  constructor(game) { this.g = game; this.packs = new Map(); this.buf = new Map(); this.now = null; window.__voice = window.__voice || {}; }
  // fetch a mission's file (a script: the game also runs from a folder without a server)
  load(id) {
    if (this.packs.has(id)) return this.packs.get(id); const p = new Promise((res) => { const s = document.createElement('script'); s.src = 'voice/' + id + '.js'; s.onload = () => res(true); s.onerror = () => { s.remove(); res(false); }; document.head.appendChild(s); }).then((ok) => { if (!ok) window.__voice[id] = null; return ok; });
    this.packs.set(id, p); return p;
  }
  drop(keep) { for (const id of [...this.packs.keys()]) if (!keep.includes(id) && id !== 'street') { this.packs.delete(id); delete window.__voice[id]; } if (this.buf.size > 90) this.buf.clear(); }
  has(key) { for (const id in window.__voice) { const P = window.__voice[id]; if (P && P[key]) return P[key]; } return null; }
  get ctx() { return this.g.audio && this.g.audio.ctx; }
  // decoded ahead of time, so that a line starts at once
  prep(key) {
    if (this.buf.has(key)) return this.buf.get(key); const d = this.has(key); if (!d || !this.ctx) return null;
    const p = this.ctx.decodeAudioData(b64(d)).then((b) => { const x = b.getChannelData(0), n = Math.floor(b.sampleRate / 40), E = new Float32Array(Math.ceil(x.length / n)); let mx = 0.02; for (let i = 0; i < E.length; i++) { let s = 0, c = 0; for (let j = i * n; j < Math.min(x.length, (i + 1) * n); j += 3) { s += x[j] * x[j]; c++; } E[i] = Math.sqrt(s / Math.max(1, c)); if (E[i] > mx) mx = E[i]; } for (let i = 0; i < E.length; i++) E[i] = Math.min(1, E[i] / mx * 1.25); const r = { b, E, dur: b.duration }; q.r = r; return r; }).catch(() => null);
    const q = { p, r: null }; this.buf.set(key, q); return q;
  }
  // o: { at: () => [x, y, z] | null, phone, vol }; false when there is none (yet)
  play(key, o = {}) {
    this.stop(); const q = this.prep(key); if (!q || !q.r) return null; const A = this.g.audio, c = this.ctx, s = c.createBufferSource(); s.buffer = q.r.b; const G = c.createGain(); G.gain.value = (o.vol || 1) * 1.5; let last = s;
    if (o.phone) { const h = c.createBiquadFilter(), l = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 420; l.type = 'lowpass'; l.frequency.value = 2900; s.connect(h); h.connect(l); last = l; }
    last.connect(G); let pan = null; if (o.at) { pan = c.createPanner(); pan.panningModel = 'equalpower'; pan.distanceModel = 'inverse'; pan.refDistance = 3.2; pan.rolloffFactor = 0.8; const p = o.at(); this.set(pan, p); G.connect(pan); pan.connect(A.master); if (A.verbIn && A.indoorK > 0.4) { const w = c.createGain(); w.gain.value = 0.16; G.connect(w); w.connect(A.verbIn); w._ = 1; } } else G.connect(A.master);
    s.start(); const t0 = c.currentTime, N = this.now = { key, s, G, pan, at: o.at, t0, dur: q.r.dur, E: q.r.E, end: false }; s.onended = () => { N.end = true; }; return N;
  }
  set(pan, p) { if (pan.positionX) { pan.positionX.value = p[0]; pan.positionY.value = p[1]; pan.positionZ.value = p[2]; } else pan.setPosition(p[0], p[1], p[2]); }
  // how open the mouth is right now
  level() { const N = this.now; if (!N || N.end || !this.ctx) return 0; const i = Math.floor((this.ctx.currentTime - N.t0) * 40); return N.E[i] || 0; }
  update() { const N = this.now; if (N && !N.end && N.pan && N.at) this.set(N.pan, N.at()); }
  stop() { const N = this.now; if (!N) return; this.now = null; if (N.end) return; try { N.G.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03); N.s.stop(this.ctx.currentTime + 0.12); } catch (e) { /* has ended */ } }
}
