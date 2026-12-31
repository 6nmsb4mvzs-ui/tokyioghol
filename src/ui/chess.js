// The board seen from above while the player sits at a chess table: click a piece and a square, or
// drag it. Squares it may go to are marked, so is the last move and a king in check. Beside it the
// two players, what each has taken, the moves so far.
import { from, to, promo, kind, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING } from '../chess/rules.js';

// the pieces, drawn for a field of 45 x 45
const ART = {
  [PAWN]: ['M22.5 9.2a5 5 0 0 0-3.7 8.4c-2.6 1.3-4 3.4-4 5.8h3.9c-.2 4-1.7 7-5.5 9.3-1.5.9-2.2 3-1.8 5.5h22.2c.4-2.5-.3-4.6-1.8-5.5-3.8-2.3-5.3-5.3-5.5-9.3h3.9c0-2.4-1.4-4.5-4-5.8a5 5 0 0 0-3.7-8.4z', 'M18.8 23.4h7.4'],
  [KNIGHT]: ['M33.6 38.2c1.2-10.8-1-21.6-11-26.2l-1-4.2-3.1 3.6-3-1.6-.2 4.7c-2.2 2.2-3 4.7-4.5 7.8-.9 1.8-2.8 3-2.5 5.2.3 2.2 2.4 3.6 4.4 2.7 1.3-.6 2-1.9 3.6-2.2 2.4-.4 4.4-1.2 6-2.6-.4 4.4-6.2 6.9-7.8 12.8z', 'M27.4 17.6c2.6 4.2 3.5 9 3.2 15.4M10.6 26.6l1.2-.8', [[17.4, 17.6, 1.15]]],
  [BISHOP]: ['M22.5 5.6a2.4 2.4 0 0 0-1.7 4.1c-4.5 3-8 7.3-8 11.9 0 3.1 1.6 5.6 4 7.4l-1.2 3.7c-3.2.4-5.7 2.2-6.4 5.5h26.6c-.7-3.3-3.2-5.1-6.4-5.5L28.200 29c2.4-1.8 4-4.300 4-7.400 0-4.600-3.500-8.900-8-11.900a2.400 2.400 0 0 0-1.700-4.100z', 'M16.8 29h11.4M15.6 32.700h13.800M22.500 15.400v7.200M19.200 18.700h6.600'],
  [ROOK]: ['M12 9.200v7l3 2.600-.9 11.200-3.200 3-.6 5.200h24.400l-.6-5.200-3.200-3-.900-11.200 3-2.600v-7h-4.200v3h-4v-3h-4.600v3h-4v-3z', 'M15 18.800h15M14.100 30h16.800'],
  [QUEEN]: ['M9.300 13.600l4.200 15.600c1.700 1.200 1.200 3.200.4 4.500-1.300 1-1.800 2.500-1.500 4.500h20.200c.300-2-.200-3.500-1.500-4.500-.800-1.300-1.300-3.300.4-4.500l4.200-15.600-6.300 8.400-1.700-11.400-5.200 10.600-5.200-10.600-1.700 11.400z', 'M13.500 29.200c5.700-1.400 12.300-1.400 18 0M13.900 33.700c5.500-1.200 11.700-1.200 17.200 0', [[8.900, 11.600, 2.200], [17.200, 9, 2.200], [27.800, 9, 2.200], [36.100, 11.600, 2.200]]],
  [KING]: ['M21.200 4.800h2.600v2.800h2.900v2.600h-2.900v3.300c1.300.400 2.300 1.300 3 2.500 4.400-2.200 9.900.300 9.900 5.400 0 3.400-2.300 6.100-5.200 8.200-.6 1.600-.4 2.900.500 4.100 1.200 1 1.700 2.500 1.400 4.500H11.600c-.3-2 .2-3.500 1.400-4.500.9-1.200 1.100-2.500.500-4.100-2.900-2.100-5.200-4.800-5.200-8.200 0-5.100 5.500-7.600 9.900-5.400.7-1.200 1.700-2.100 3-2.500v-3.300h-2.900V7.600h2.900z', 'M13.500 29.600c5.700-1.600 12.300-1.600 18 0M13 33.700c6-1.300 13-1.300 19 0M22.500 26.400c0-4.200 1-7.600 4.300-10.400M22.500 26.400c0-4.200-1-7.600-4.300-10.400'],
};
const svg = (p) => { const w = p > 0, a = Math.abs(p), [d, l, c] = ART[a], F = w ? '#f7f3ea' : '#3a3633', S = w ? '#38332d' : '#171513', I = w ? '#38332d' : '#b9b0a2'; return `<svg viewBox="0 0 45 45"><path d="${d}" fill="${F}" stroke="${S}" stroke-width="1.5" stroke-linejoin="round"/>${(c || []).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${r > 2 ? F : I}" stroke="${r > 2 ? S : 'none'}" stroke-width="1.4"/>`).join('')}<path d="${l}" fill="none" stroke="${I}" stroke-width="1.25" stroke-linecap="round"/></svg>`; };
const WORTH = [0, 1, 3, 3, 5, 9, 0], END = { stalemate: 'Stalemate', repetition: 'Same position three times', fifty: 'Fifty moves without a capture', material: 'Too few pieces to win' };

export class ChessBoard {
  constructor(game, T) {
    this.g = game; this.T = T; const el = (this.el = document.createElement('div')); el.id = 'chess';
    el.innerHTML = '<div class="cc"><div class="pl op"><b></b><span class="tk"></span></div><div class="bd"><div class="sq"></div><div class="pc"></div><div class="pr"></div></div><div class="pl me"><b>You</b><span class="tk"></span></div></div><div class="side"><div class="hd"><b></b><span class="dim"></span></div><div class="ls"></div><div class="ft"><button class="btn nw">New game</button><button class="btn rs">Resign</button><button class="btn lv">Leave</button></div></div>';
    document.body.appendChild(el); const q = (this.q = (s) => el.querySelector(s)); this.bd = q('.bd'); this.sq = q('.sq'); this.pc = q('.pc'); this.pr = q('.pr'); this.sel = -1; this.els = new Map(); this.flip = false;
    for (let i = 0; i < 64; i++) this.sq.appendChild(document.createElement('i')); q('.nw').onclick = () => T.again(); q('.rs').onclick = () => T.resign(); q('.lv').onclick = () => T.leave();
    this.bd.addEventListener('pointerdown', (e) => this.down(e)); this.bd.addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('pointermove', (e) => this.drag && this.move(e)); addEventListener('pointerup', (e) => this.drag && this.up(e));
  }
  get isOpen() { return this.g.hud.open === 'chess'; }
  at(e) { const r = this.bd.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8); if (x < 0 || x > 7 || y < 0 || y > 7) return -1; return this.flip ? 7 - x + y * 8 : x + (7 - y) * 8; }
  xy(s) { const f = s & 7, r = s >> 3; return this.flip ? [7 - f, r] : [f, 7 - r]; }
  // the player's colour, the name across the table
  fresh(me, name) { this.flip = me < 0; this.me = me; this.sel = -1; this.close_(); this.q('.op b').textContent = name; this.pc.innerHTML = ''; this.els.clear(); this.draw(); }
  mine() { return this.T.turn === 'me' && !this.pr.classList.contains('on'); }
  down(e) {
    if (e.button || !this.isOpen) return; const s = this.at(e), g = this.T.game; if (s < 0 || this.pr.classList.contains('on')) { if (this.pr.classList.contains('on') && !e.target.closest('.pr button')) this.close_(); return; }
    if (this.mine() && this.sel >= 0 && this.goes(this.sel, s)) { this.play(this.sel, s); return; } if (!this.mine() || g.b[s] * this.me <= 0) { this.sel = -1; this.marks(); return; }
    const again = this.sel === s; this.sel = s; this.drag = { s, again, el: this.els.get(s), x: e.clientX, y: e.clientY, on: false }; this.marks();
  }
  move(e) { const D = this.drag; if (!D.on && Math.hypot(e.clientX - D.x, e.clientY - D.y) < 5) return; D.on = true; if (!D.el) return; const r = this.bd.getBoundingClientRect(), k = 800 / r.width; D.el.classList.add('dr'); D.el.style.transform = `translate(${(e.clientX - r.left) * k - 50}%, ${(e.clientY - r.top) * k - 50}%)`; const s = this.at(e); if (s !== this.over) { this.over = s; this.marks(); } }
  up(e) { const D = this.drag; this.drag = null; this.over = -1; if (D.el) D.el.classList.remove('dr'); if (!D.on) { if (D.again) { this.sel = -1; this.marks(); } return; } const s = this.at(e); if (s >= 0 && s !== D.s && this.mine() && this.goes(D.s, s)) this.play(D.s, s, true); else { this.set(D.el, D.s); this.marks(); } }
  goes(a, b) { return (this.T.legal || []).some((m) => from(m) === a && to(m) === b); }
  play(a, b, dropped) {
    const L = this.T.legal.filter((m) => from(m) === a && to(m) === b); this.sel = -1; if (!L.length) return; if (L.length === 1) { this.T.play(L[0], dropped); return; }
    // a pawn at the last rank: which piece?
    const [x, y] = this.xy(b); this.set(this.els.get(a), b); this.pr.className = 'pr on'; this.pr.style.left = x * 12.5 + '%'; this.pr.style.top = (y ? 50 : 0) + '%'; this.pr.innerHTML = L.map((m) => `<button data-m="${m}">${svg(promo(m) * this.me)}</button>`).join(''); for (const B of this.pr.children) B.onclick = (e) => { e.stopPropagation(); const m = +B.dataset.m; this.close_(true); this.T.play(m, true); }; this.back = [a, b];
  }
  close_(done) { if (!this.pr.classList.contains('on')) return; this.pr.className = 'pr'; this.pr.innerHTML = ''; if (!done && this.back) { this.set(this.els.get(this.back[0]), this.back[0]); this.marks(); } this.back = null; }
  set(el, s) { if (!el) return; const [x, y] = this.xy(s); el.style.transform = `translate(${x * 100}%, ${y * 100}%)`; }
  // the pieces where the game has them; what a move changed glides there
  draw(m) {
    const b = this.T.game.b, E = this.els; if (m !== undefined) { const s = from(m), t = to(m), el = E.get(s), slide = (a, c) => { const x = E.get(a); if (!x) return; E.delete(a); const o = E.get(c); if (o) o.remove(); E.set(c, x); this.set(x, c); }; if (kind(m) === 2) { const c = t + (t > s ? -8 : 8), o = E.get(c); if (o) o.remove(); E.delete(c); } slide(s, t); if (kind(m) === 3) slide(t > s ? t + 1 : t - 2, t > s ? t - 1 : t + 1); if (promo(m) && el) { el.innerHTML = svg(b[t]); el.dataset.p = b[t]; } }
    for (let s = 0; s < 64; s++) { let x = E.get(s); if (x && +x.dataset.p !== b[s]) { x.remove(); E.delete(s); x = null; } if (!b[s] || x) continue; x = document.createElement('div'); x.dataset.p = b[s]; x.innerHTML = svg(b[s]); this.pc.appendChild(x); E.set(s, x); this.set(x, s); }
    this.marks(); this.side();
  }
  marks() {
    const T = this.T, g = T.game, S = this.sq.children, L = T.last, chk = g.inCheck() ? g.k[g.side > 0 ? 0 : 1] : -1, G = this.sel >= 0 && this.mine() ? T.legal.filter((m) => from(m) === this.sel) : [];
    for (let s = 0; s < 64; s++) { const [x, y] = this.xy(s), el = S[y * 8 + x]; let c = (x + y) % 2 ? 'dk' : 'lt'; if (L && (from(L) === s || to(L) === s)) c += ' la'; if (s === this.sel) c += ' se'; if (s === chk) c += ' ck'; if (G.some((m) => to(m) === s)) c += g.b[s] || (g.ep === s && Math.abs(g.b[this.sel]) === PAWN) ? ' tx' : ' to'; if (this.drag && this.drag.on && this.over === s) c += ' ov'; el.className = c; el.dataset.f = y === 7 ? 'abcdefgh'[s & 7] : ''; el.dataset.r = x === 0 ? (s >> 3) + 1 : ''; } this.bd.classList.toggle('my', this.mine());
  }
  side() {
    const T = this.T, g = T.game, q = this.q, n = { 1: [0, 8, 2, 2, 2, 1, 1], [-1]: [0, 8, 2, 2, 2, 1, 1] }; for (const p of g.b) if (p) n[p > 0 ? 1 : -1][Math.abs(p)]--; let v = 0; for (const p of g.b) v += WORTH[Math.abs(p)] * Math.sign(p); v *= this.me;
    const took = (d) => [QUEEN, ROOK, BISHOP, KNIGHT, PAWN].map((k) => svg(k * -d).repeat(Math.max(0, n[-d][k]))).join(''); q('.me .tk').innerHTML = took(this.me) + (v > 0 ? `<em>+${v}</em>` : ''); q('.op .tk').innerHTML = took(-this.me) + (v < 0 ? `<em>+${-v}</em>` : '');
    let o = ''; T.sans.forEach((s, i) => { if (i % 2 === 0) o += `<div><u>${i / 2 + 1}.</u>`; o += `<s${i === T.sans.length - 1 ? ' class="on"' : ''}>${s}</s>`; if (i % 2 || i === T.sans.length - 1) o += '</div>'; }); q('.ls').innerHTML = o;
    const E = T.end; q('.hd b').textContent = E ? (E.won === undefined ? 'Draw' : E.won ? 'You win' : 'You lose') : T.turn === 'me' ? 'Your move' : T.name + ' is thinking'; q('.hd span').textContent = E ? (E.why === 'mate' ? 'Checkmate' : E.why === 'resign' ? 'You resigned' : END[E.why] || '') : ''; this.el.classList.toggle('over', !!E); q('.rs').disabled = !!E || T.sans.length < 2; q('.ls').scrollTop = 1e6;
  }
}
