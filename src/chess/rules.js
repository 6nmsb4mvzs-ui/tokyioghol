// The rules of chess: a board of 64 squares (0 = a1, 7 = h1, 63 = h8), pieces 1..6 for white
// (pawn, knight, bishop, rook, queen, king) and -1..-6 for black, every legal move with castling,
// en passant and promotion, and how a game ends. A move is a number: from | to << 6 | promoted << 12
// | kind << 15 (1 a double step, 2 en passant, 3 castling).
export const PAWN = 1, KNIGHT = 2, BISHOP = 3, ROOK = 4, QUEEN = 5, KING = 6;
export const from = (m) => m & 63, to = (m) => (m >> 6) & 63, promo = (m) => (m >> 12) & 7, kind = (m) => m >> 15;
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', LETTER = ' PNBRQK';

// where each piece gets to from each square: single steps, and rays
const STEP = [], RAY = [];
{
  const N = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], D = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  STEP[KNIGHT] = []; STEP[KING] = [];
  for (let s = 0; s < 64; s++) {
    const f = s & 7, r = s >> 3, on = (a, b) => a >= 0 && a < 8 && b >= 0 && b < 8;
    STEP[KNIGHT][s] = N.filter(([a, b]) => on(f + a, r + b)).map(([a, b]) => s + a + b * 8);
    STEP[KING][s] = D.filter(([a, b]) => on(f + a, r + b)).map(([a, b]) => s + a + b * 8);
    RAY[s] = D.map(([a, b]) => { const L = []; for (let x = f + a, y = r + b; on(x, y); x += a, y += b) L.push(x + y * 8); return L; });
  }
}
// castling rights that are lost when something leaves or reaches a square
const KEEP = new Uint8Array(64).fill(15); KEEP[0] = 13; KEEP[7] = 14; KEEP[4] = 12; KEEP[56] = 7; KEEP[63] = 11; KEEP[60] = 3;
// a position's number (two halves of 32 bits), for repetitions and the search's memory
let seed = 0x2f6e2b1; const r32 = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0; };
const ZA = new Int32Array(13 * 64), ZB = new Int32Array(13 * 64), CA = new Int32Array(16), CB = new Int32Array(16), EA = new Int32Array(65), EB = new Int32Array(65);
for (const A of [ZA, ZB, CA, CB, EA, EB]) for (let i = 0; i < A.length; i++) A[i] = r32();
const SA = r32(), SB = r32();

export class Chess {
  constructor(fen = START) { this.load(fen); }
  load(fen) {
    this.std = fen === START;
    const [b, s, c, e, h, n] = fen.split(' '); this.b = new Int8Array(64); this.k = [0, 0]; this.log = []; let r = 7, f = 0;
    for (const x of b) { if (x === '/') { r--; f = 0; } else if (x >= '1' && x <= '8') f += +x; else { const p = LETTER.indexOf(x.toUpperCase()), w = x === x.toUpperCase(); this.b[r * 8 + f] = w ? p : -p; if (p === KING) this.k[w ? 0 : 1] = r * 8 + f; f++; } }
    this.side = s === 'b' ? -1 : 1; this.cas = (/K/.test(c) ? 1 : 0) | (/Q/.test(c) ? 2 : 0) | (/k/.test(c) ? 4 : 0) | (/q/.test(c) ? 8 : 0); this.ep = !e || e === '-' ? -1 : e.charCodeAt(0) - 97 + (e.charCodeAt(1) - 49) * 8; this.half = +(h || 0); this.full = +(n || 1);
    let a = 0, d = 0; for (let i = 0; i < 64; i++) if (this.b[i]) { a ^= ZA[(this.b[i] + 6) * 64 + i]; d ^= ZB[(this.b[i] + 6) * 64 + i]; } this.ha = a ^ CA[this.cas] ^ EA[this.ep + 1] ^ (this.side < 0 ? SA : 0); this.hb = d ^ CB[this.cas] ^ EB[this.ep + 1] ^ (this.side < 0 ? SB : 0);
    return this;
  }
  fen() {
    let o = ''; for (let r = 7; r >= 0; r--) { let e = 0; for (let f = 0; f < 8; f++) { const p = this.b[r * 8 + f]; if (!p) { e++; continue; } if (e) { o += e; e = 0; } o += p > 0 ? LETTER[p] : LETTER[-p].toLowerCase(); } if (e) o += e; if (r) o += '/'; }
    const c = (this.cas & 1 ? 'K' : '') + (this.cas & 2 ? 'Q' : '') + (this.cas & 4 ? 'k' : '') + (this.cas & 8 ? 'q' : ''); return [o, this.side > 0 ? 'w' : 'b', c || '-', this.ep < 0 ? '-' : name(this.ep), this.half, this.full].join(' ');
  }
  // is square s attacked by side d?
  hit(s, d) {
    const b = this.b, f = s & 7, r = s >> 3, p = r - d; if (p >= 0 && p < 8) { if (f > 0 && b[p * 8 + f - 1] === d) return true; if (f < 7 && b[p * 8 + f + 1] === d) return true; }
    for (const t of STEP[KNIGHT][s]) if (b[t] === KNIGHT * d) return true; for (const t of STEP[KING][s]) if (b[t] === KING * d) return true;
    const R = RAY[s]; for (let k = 0; k < 8; k++) { const L = R[k]; for (let i = 0; i < L.length; i++) { const q = b[L[i]]; if (!q) continue; if (q === QUEEN * d || q === (k < 4 ? ROOK : BISHOP) * d) return true; break; } } return false;
  }
  inCheck(d = this.side) { return this.hit(this.k[d > 0 ? 0 : 1], -d); }
  // every move by the way the pieces go (the own king may still be left in check); takes: only captures and promotions
  pseudo(takes = false, out = []) {
    const b = this.b, d = this.side;
    for (let s = 0; s < 64; s++) {
      const p = b[s] * d; if (p <= 0) continue; const f = s & 7, r = s >> 3;
      if (p === PAWN) {
        const last = d > 0 ? 6 : 1, add = (t, k) => { if (r === last) for (let q = QUEEN; q >= KNIGHT; q--) out.push(s | t << 6 | q << 12); else out.push(s | t << 6 | k << 15); }, t = s + 8 * d;
        if (!b[t]) { if (!takes || r === last) add(t, 0); if (!takes && r === (d > 0 ? 1 : 6) && !b[t + 8 * d]) out.push(s | (t + 8 * d) << 6 | 1 << 15); }
        if (f > 0 && (b[t - 1] * d < 0 || t - 1 === this.ep)) add(t - 1, t - 1 === this.ep ? 2 : 0); if (f < 7 && (b[t + 1] * d < 0 || t + 1 === this.ep)) add(t + 1, t + 1 === this.ep ? 2 : 0);
      } else if (p === KNIGHT || p === KING) {
        for (const t of STEP[p][s]) { const q = b[t] * d; if (q < 0 || (q === 0 && !takes)) out.push(s | t << 6); }
        if (p === KING && !takes) { const h = d > 0 ? 0 : 56, c = d > 0 ? this.cas : this.cas >> 2; if (s === h + 4 && c & 3 && !this.hit(s, -d)) { if (c & 1 && !b[h + 5] && !b[h + 6] && b[h + 7] === ROOK * d && !this.hit(h + 5, -d)) out.push(s | (h + 6) << 6 | 3 << 15); if (c & 2 && !b[h + 3] && !b[h + 2] && !b[h + 1] && b[h] === ROOK * d && !this.hit(h + 3, -d)) out.push(s | (h + 2) << 6 | 3 << 15); } }
      } else for (let k = p === BISHOP ? 4 : 0; k < (p === ROOK ? 4 : 8); k++) { const L = RAY[s][k]; for (let i = 0; i < L.length; i++) { const t = L[i], q = b[t] * d; if (q > 0) break; if (q < 0 || !takes) out.push(s | t << 6); if (q < 0) break; } }
    }
    return out;
  }
  put(s, p) { const q = this.b[s]; if (q) { this.ha ^= ZA[(q + 6) * 64 + s]; this.hb ^= ZB[(q + 6) * 64 + s]; } this.b[s] = p; if (p) { this.ha ^= ZA[(p + 6) * 64 + s]; this.hb ^= ZB[(p + 6) * 64 + s]; } }
  make(m) {
    const s = m & 63, t = (m >> 6) & 63, q = (m >> 12) & 7, k = m >> 15, d = this.side, p = this.b[s], c = k === 2 ? -d : this.b[t]; this.log.push({ m, c, cas: this.cas, ep: this.ep, half: this.half, ha: this.ha, hb: this.hb });
    this.ha ^= CA[this.cas] ^ EA[this.ep + 1]; this.hb ^= CB[this.cas] ^ EB[this.ep + 1]; this.put(s, 0); this.put(t, q ? q * d : p); if (k === 2) this.put(t - 8 * d, 0); if (k === 3) { const h = t > s; this.put(h ? t + 1 : t - 2, 0); this.put(h ? t - 1 : t + 1, ROOK * d); } if (p === KING * d) this.k[d > 0 ? 0 : 1] = t;
    this.cas &= KEEP[s] & KEEP[t]; this.ep = k === 1 ? s + 8 * d : -1; this.half = c || p === PAWN * d ? 0 : this.half + 1; if (d < 0) this.full++; this.side = -d; this.ha ^= CA[this.cas] ^ EA[this.ep + 1] ^ SA; this.hb ^= CB[this.cas] ^ EB[this.ep + 1] ^ SB;
  }
  undo() {
    const u = this.log.pop(), m = u.m, s = m & 63, t = (m >> 6) & 63, q = (m >> 12) & 7, k = m >> 15, d = -this.side, b = this.b; this.side = d; if (d < 0) this.full--; const p = q ? PAWN * d : b[t]; b[s] = p; b[t] = k === 2 ? 0 : u.c; if (k === 2) b[t - 8 * d] = -d; if (k === 3) { const h = t > s; b[h ? t + 1 : t - 2] = ROOK * d; b[h ? t - 1 : t + 1] = 0; } if (p === KING * d) this.k[d > 0 ? 0 : 1] = s;
    this.cas = u.cas; this.ep = u.ep; this.half = u.half; this.ha = u.ha; this.hb = u.hb; return m;
  }
  // a move that changes nothing but whose turn it is (for the search)
  pass() { this.log.push({ m: 0, c: 0, cas: this.cas, ep: this.ep, half: this.half, ha: this.ha, hb: this.hb }); this.ha ^= EA[this.ep + 1] ^ EA[0] ^ SA; this.hb ^= EB[this.ep + 1] ^ EB[0] ^ SB; this.ep = -1; this.side = -this.side; }
  unpass() { const u = this.log.pop(); this.side = -this.side; this.ep = u.ep; this.ha = u.ha; this.hb = u.hb; }
  // does the side that just moved leave its king in check?
  bad() { return this.hit(this.k[this.side > 0 ? 1 : 0], this.side); }
  moves() { return this.pseudo().filter((m) => { this.make(m); const x = this.bad(); this.undo(); return !x; }); }
  repeats() { let n = 1; const L = this.log; for (let i = L.length - 2, k = this.half; i >= 0 && k >= 2; i -= 2, k -= 2) if (L[i].ha === this.ha && L[i].hb === this.hb) n++; return n; }
  // too little left on the board for either to give mate
  bare() { let n = 0, dark = 0, light = 0; for (let s = 0; s < 64; s++) { const p = Math.abs(this.b[s]); if (!p || p === KING) continue; if (p === PAWN || p === ROOK || p === QUEEN) return false; if (p === KNIGHT) n++; else if (((s >> 3) + s) & 1) light++; else dark++; } return n + dark + light <= 1 || (n === 0 && (dark === 0 || light === 0)); }
  // null while the game goes on, else 'mate', 'stalemate', 'repetition', 'fifty' or 'material'
  over() { if (!this.moves().length) return this.inCheck() ? 'mate' : 'stalemate'; if (this.bare()) return 'material'; if (this.half >= 100) return 'fifty'; if (this.repeats() >= 3) return 'repetition'; return null; }
  // the move as it is written: Nf3, exd5, O-O, e8=Q+
  san(m) {
    const s = from(m), t = to(m), p = Math.abs(this.b[s]), q = promo(m), k = kind(m), x = this.b[t] || k === 2; let o; if (k === 3) o = t > s ? 'O-O' : 'O-O-O';
    else if (p === PAWN) o = (x ? name(s)[0] + 'x' : '') + name(t) + (q ? '=' + LETTER[q] : ''); else { const R = this.moves().filter((n) => to(n) === t && from(n) !== s && Math.abs(this.b[from(n)]) === p); let w = ''; if (R.length) w = R.every((n) => (from(n) & 7) !== (s & 7)) ? name(s)[0] : R.every((n) => from(n) >> 3 !== s >> 3) ? name(s)[1] : name(s); o = LETTER[p] + w + (x ? 'x' : '') + name(t); }
    this.make(m); if (this.inCheck()) o += this.moves().length ? '+' : '#'; this.undo(); return o;
  }
}
export const name = (s) => String.fromCharCode(97 + (s & 7)) + ((s >> 3) + 1);
