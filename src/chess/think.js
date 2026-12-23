// Somebody who plays chess. They look a few moves ahead (alpha-beta with a memory of positions, and
// exchanges played out to the end), judge a position by material, where the pieces stand, pawns and
// the safety of the king, and know a few openings. The thinking is cut into slices of a few
// milliseconds, so the city goes on meanwhile. How well they play is a level from 0 to 4: how far
// they look, and how often they pick a move that is only nearly as good.
import { Chess, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, from, to, name, promo } from './rules.js';

const V = [0, 100, 320, 332, 500, 910, 0], MATE = 30000;
// what a square is worth for each piece (white's view, the 8th rank first), middle game and, for the king and pawns, end game
const T = (a) => { const o = new Int16Array(64); for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) o[(7 - r) * 8 + f] = a[r * 8 + f]; return o; };
const SQ = [null,
  T([0, 0, 0, 0, 0, 0, 0, 0, 55, 60, 60, 65, 65, 60, 60, 55, 18, 24, 32, 42, 42, 32, 24, 18, 6, 10, 14, 30, 30, 12, 8, 4, 0, 2, 10, 26, 26, 4, 0, 0, 4, 0, -2, 6, 6, -6, 0, 4, 4, 8, 8, -22, -22, 12, 10, 4, 0, 0, 0, 0, 0, 0, 0, 0]),
  T([-60, -35, -25, -20, -20, -25, -35, -60, -30, -10, 6, 8, 8, 6, -10, -30, -20, 8, 20, 26, 26, 20, 8, -20, -14, 8, 24, 30, 30, 24, 8, -14, -14, 4, 20, 26, 26, 20, 4, -14, -20, 6, 14, 16, 16, 16, 6, -20, -30, -12, 0, 6, 6, 0, -12, -30, -55, -32, -22, -18, -18, -22, -32, -55]),
  T([-18, -10, -10, -10, -10, -10, -10, -18, -8, 6, 2, 2, 2, 2, 6, -8, -4, 6, 12, 12, 12, 12, 6, -4, -2, 12, 10, 18, 18, 10, 12, -2, 0, 6, 16, 18, 18, 16, 6, 0, 2, 12, 12, 10, 10, 12, 12, 2, -2, 16, 8, 8, 8, 8, 16, -2, -14, -8, -14, -8, -8, -14, -8, -14]),
  T([8, 10, 10, 12, 12, 10, 10, 8, 18, 22, 24, 24, 24, 24, 22, 18, 0, 4, 6, 6, 6, 6, 4, 0, -4, 0, 2, 4, 4, 2, 0, -4, -6, -2, 0, 2, 2, 0, -2, -6, -8, -2, 0, 0, 0, 0, -2, -8, -8, 0, 2, 4, 4, 4, 0, -8, 0, 0, 6, 14, 14, 8, 0, 0]),
  T([-14, -4, 0, 4, 4, 0, -4, -14, -8, -10, 2, 2, 2, 6, 0, -4, -6, 0, 6, 8, 8, 10, 8, 0, -4, 0, 6, 10, 10, 6, 0, -4, -2, 2, 4, 10, 10, 4, 2, -2, -6, 4, 5, 4, 4, 5, 4, -6, -10, 0, 6, 6, 6, 2, 0, -10, -14, -10, -6, 6, -2, -10, -12, -16]),
  T([-60, -60, -60, -70, -70, -60, -60, -60, -50, -50, -55, -60, -60, -55, -50, -50, -40, -45, -50, -55, -55, -50, -45, -40, -30, -38, -44, -50, -50, -44, -38, -30, -22, -28, -36, -44, -44, -36, -28, -22, -10, -14, -24, -30, -30, -24, -14, -10, 18, 14, -4, -18, -18, -6, 16, 18, 20, 34, 16, -8, 2, -4, 38, 22])];
const KE = T([-50, -34, -22, -16, -16, -22, -34, -50, -24, -8, 4, 10, 10, 4, -8, -24, -12, 8, 22, 28, 28, 22, 8, -12, -14, 8, 26, 34, 34, 26, 8, -14, -18, 2, 22, 30, 30, 22, 2, -18, -20, -2, 12, 20, 20, 12, -2, -20, -28, -12, 2, 6, 6, 2, -12, -28, -50, -32, -20, -16, -16, -20, -32, -50]), PE = [0, 0, 6, 16, 34, 62, 105, 0];

export function evaluate(g) {
  const b = g.b; let mg = 0, eg = 0, ph = 0; const F = [0, 0, 0, 0, 0, 0, 0, 0], H = [0, 0, 0, 0, 0, 0, 0, 0]; let bw = 0, bb = 0;
  for (let s = 0; s < 64; s++) { const p = b[s]; if (p === 1) F[s & 7] |= 1 << (s >> 3); else if (p === -1) H[s & 7] |= 1 << (s >> 3); }
  for (let s = 0; s < 64; s++) {
    const p = b[s]; if (!p) continue; const d = p > 0 ? 1 : -1, a = p * d, q = d > 0 ? s : s ^ 56, f = s & 7, r = q >> 3; let m = V[a] + (a === KING ? 0 : SQ[a][q]), e = V[a] + (a === KING || a === PAWN ? 0 : SQ[a][q]);
    if (a === PAWN) {
      const O = d > 0 ? F : H, X = d > 0 ? H : F, y = s >> 3; e += PE[r]; if (O[f] & (O[f] - 1)) { m -= 8; e -= 14; } if (!((f > 0 ? O[f - 1] : 0) | (f < 7 ? O[f + 1] : 0))) { m -= 10; e -= 12; }
      const M = d > 0 ? ~((2 << y) - 1) & 255 : (1 << y) - 1; if (!(((f > 0 ? X[f - 1] : 0) | X[f] | (f < 7 ? X[f + 1] : 0)) & M)) { m += PE[r] >> 1; e += PE[r]; }
    } else if (a === KING) { m += SQ[KING][q]; e += KE[q]; if (r < 2) { const O = d > 0 ? F : H, z = d > 0 ? 0b110 : 0b1100000; for (let k = Math.max(0, f - 1); k <= Math.min(7, f + 1); k++) if (!(O[k] & z)) m -= 14; } }
    else { ph += a === QUEEN ? 4 : a === ROOK ? 2 : 1; if (a === BISHOP) { if (d > 0) bw++; else bb++; } if (a === ROOK) { if (!F[f] && !H[f]) { m += 18; e += 10; } else if (!(d > 0 ? F : H)[f]) { m += 9; e += 6; } } }
    mg += m * d; eg += e * d;
  }
  if (bw > 1) { mg += 26; eg += 40; } if (bb > 1) { mg -= 26; eg -= 40; } ph = Math.min(24, ph); return ((mg * ph + eg * (24 - ph)) / 24 | 0) * g.side + 8;
}

// the first moves of usual openings (from and to, by the moves played so far)
const BOOK = new Map(); for (const l of ['e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1', 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3', 'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5', 'e2e4 e7e5 g1f3 g8f6 f3e5 d7d6 e5f3 f6e4', 'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6', 'e2e4 c7c5 g1f3 b8c6 d2d4 c5d4 f3d4 g8f6', 'e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 c1g5 f8e7', 'e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5', 'e2e4 d7d5 e4d5 d8d5 b1c3 d5a5', 'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7', 'd2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 d5c4', 'd2d4 d7d5 g1f3 g8f6 c1f4 c7c5 e2e3 b8c6', 'd2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6', 'd2d4 g8f6 c2c4 e7e6 b1c3 f8b4', 'c2c4 e7e5 b1c3 g8f6 g1f3 b8c6', 'g1f3 d7d5 g2g3 g8f6 f1g2 e7e6 e1g1']) { const M = l.split(' '); let k = ''; for (const m of M) { const L = BOOK.get(k) || BOOK.set(k, []).get(k); L.push(m); k += m + ' '; } }

const DEEP = [1, 2, 3, 4, 6], WIDE = [95, 55, 28, 10, 0], SLIP = [0.3, 0.13, 0.05, 0, 0], MAXMS = [150, 400, 900, 1800, 2600];

export class Thinker {
  constructor(g, level = 2, rnd = Math.random) { this.g = new Chess(g.fen()); this.g.log = g.log.map((u) => ({ ...u })); this.std = g.std; this.level = level; this.rnd = rnd; this.move = 0; this.done = false; this.ms = 0; this.nodes = 0; this.depth = 0; this.TT = new Map(); this.hist = new Int32Array(4096); this.kill = []; this.job = this.run(); }
  // think for up to ms milliseconds; true once the move is known
  step(ms) { const t0 = performance.now(); while (!this.done) { if (this.job.next().done) this.done = true; if (performance.now() - t0 >= ms) break; } this.ms += performance.now() - t0; return this.done; }
  *run() {
    const g = this.g, L = g.moves(), lv = this.level; if (!L.length) return; this.move = L[0]; if (L.length === 1) return;
    const past = g.log.map((u) => name(from(u.m)) + name(to(u.m)) + ' ').join(''), O = BOOK.get(past); if (O && g.log.length < 10 && this.rnd() < 0.55 + lv * 0.1) { const w = O[Math.floor(this.rnd() * O.length)], m = L.find((q) => name(from(q)) + name(to(q)) === w); if (m) { this.move = m; return; } }
    if (this.rnd() < SLIP[lv]) { const q = L.filter((m) => { g.make(m); const x = -this.quiet(-MATE, MATE, 0); g.undo(); return x > evaluate(g) - 180; }); this.move = (q.length ? q : L)[Math.floor(this.rnd() * (q.length || L.length))]; return; }
    const W = WIDE[lv], best = new Map(); let ord = L.map((m) => [m, 0]);
    for (let d = 1; d <= DEEP[lv]; d++) {
      let a = -MATE; const S = []; for (const [m] of ord) { g.make(m); let x; const lo = a - W - 1; if (d < 3) x = -this.ab(d - 1, -MATE, -lo, 1); else { x = -(yield* this.wide(d - 1, -MATE, -lo, 1)); } g.undo(); S.push([m, x]); if (x > a) a = x; yield; if (d > 2 && this.ms > MAXMS[lv]) break; }
      if (S.length === ord.length || S[0][1] >= a) { const R = S.sort((p, q) => q[1] - p[1]); if (S.length === ord.length) { ord = R; this.depth = d; best.clear(); for (const [m, x] of R) best.set(m, x); } else best.set(R[0][0], R[0][1]); this.move = R[0][0]; } if (a > MATE - 100 || this.ms > MAXMS[lv]) break;
    }
    // one of those that are nearly as good
    const top = best.get(this.move) ?? 0, G = ord.filter(([m, x]) => best.has(m) && x >= top - W && top < MATE - 100); if (G.length > 1 && W) { let t = 0; const w = G.map(([, x]) => { const k = Math.exp(-(top - x) / (W * 0.45)); t += k; return k; }); let r = this.rnd() * t; for (let i = 0; i < G.length; i++) if ((r -= w[i]) <= 0) { this.move = G[i][0]; break; } }
  }
  // the same as ab, with pauses between the replies
  *wide(d, a, b, ply) { const g = this.g, R = this.order(g.pseudo(), 0, ply); let n = 0, top = -MATE; if (ply && (g.half >= 100 || g.repeats() > 1)) return 0; for (const m of R) { g.make(m); if (g.bad()) { g.undo(); continue; } n++; const x = d > 3 && n === 1 ? -(yield* this.wide(d - 1, -b, -a, ply + 1)) : -this.ab(d - 1, -b, -a, ply + 1); g.undo(); if (x > top) top = x; if (x > a) a = x; if (a >= b) break; yield; } return n ? top : g.inCheck() ? ply - MATE : 0; }
  order(L, tt, ply) { const g = this.g, K = this.kill[ply] || 0, H = this.hist, w = (m) => { if (m === tt) return 1e9; const c = Math.abs(g.b[(m >> 6) & 63]); if (c) return 1e6 + V[c] * 10 - V[Math.abs(g.b[m & 63])]; if (promo(m)) return 9e5 + promo(m); if (m === K) return 8e5; return H[m & 4095]; }; const S = L.map((m) => [m, w(m)]); S.sort((p, q) => q[1] - p[1]); return S.map((q) => q[0]); }
  ab(d, a, b, ply) {
    const g = this.g; this.nodes++; if (g.half >= 100 || (g.half > 3 && g.repeats() > 1)) return 0; const chk = g.inCheck(); if (chk && ply < 12) d++; if (d <= 0) return this.quiet(a, b, 0);
    const key = g.ha * 2097152 + (g.hb & 2097151), h = this.TT.get(key); let tt = 0; if (h) { tt = h.m; if (h.d >= d && Math.abs(h.x) < MATE - 200) { if (h.f === 0) return h.x; if (h.f === 1 && h.x >= b) return h.x; if (h.f === 2 && h.x <= a) return h.x; } }
    if (d > 2 && !chk && b < MATE - 200 && evaluate(g) >= b) { let big = 0; for (let s = 0; s < 64; s++) { const p = g.b[s] * g.side; if (p > 1 && p < 6) big++; } if (big > 1) { g.pass(); const x = -this.ab(d - 3, -b, -b + 1, ply + 1); g.unpass(); if (x >= b) return x; } }
    const a0 = a; let top = -MATE, bm = 0, n = 0; for (const m of this.order(g.pseudo(), tt, ply)) {
      const cap = g.b[(m >> 6) & 63] || promo(m); g.make(m); if (g.bad()) { g.undo(); continue; } n++; let x; if (n > 4 && d > 2 && !cap && !chk) { x = -this.ab(d - 2, -a - 1, -a, ply + 1); if (x > a) x = -this.ab(d - 1, -b, -a, ply + 1); } else if (n > 1) { x = -this.ab(d - 1, -a - 1, -a, ply + 1); if (x > a && x < b) x = -this.ab(d - 1, -b, -a, ply + 1); } else x = -this.ab(d - 1, -b, -a, ply + 1); g.undo();
      if (x > top) { top = x; bm = m; } if (x > a) a = x; if (a >= b) { if (!cap) { this.kill[ply] = m; this.hist[m & 4095] += d * d; } break; }
    }
    if (!n) return chk ? ply - MATE : 0; if (this.TT.size > 120000) this.TT.clear(); this.TT.set(key, { d, x: top, m: bm, f: top >= b ? 1 : top <= a0 ? 2 : 0 }); return top;
  }
  // only captures, until it is quiet
  quiet(a, b, k) { const g = this.g; this.nodes++; const e = evaluate(g); if (e >= b) return e; if (e > a) a = e; let top = e; if (k > 8) return e; for (const m of this.order(g.pseudo(true), 0, 60)) { const c = Math.abs(g.b[(m >> 6) & 63]) || 1; if (!promo(m) && e + V[c] + 160 < a) continue; g.make(m); if (g.bad()) { g.undo(); continue; } const x = -this.quiet(-b, -a, k + 1); g.undo(); if (x > top) top = x; if (x > a) a = x; if (a >= b) break; } return top; }
}
void KNIGHT;
