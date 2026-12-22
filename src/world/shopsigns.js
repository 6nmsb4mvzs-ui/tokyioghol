// The boards over the shops: every place on a building's street front under its own name, in
// the brand's colours and a typeface of its kind (glyphs.js), with the Japanese word for the
// trade beside the names of the local ones. Drawn with the building's near detail.
import { L } from '../gfx/textures.js';
import { Frame, isClear, claim } from './kit.js';
import { hashInt } from '../core/rng.js';
import { writeText, writeWord, textWidth } from '../gfx/glyphs.js';
import { writeEmblem, emblemOf } from '../gfx/emblems.js';
import { ownSign, writeOwn } from '../gfx/ownsigns.js';
import { dressFront } from './fronts.js';

const PI = Math.PI;
// board, lettering and typeface of the places without a brand, by the kind of sign
const LIT = [['#f4f1e8', '#1a1a1a', 'sans'], ['#fff3c4', '#8a1f1a', 'heavy'], ['#c8262a', '#ffffff', 'heavy'], ['#1d4a9a', '#ffffff', 'sans'], ['#1f6a3a', '#ffffff', 'sans'], ['#f0a51e', '#2a1a10', 'heavy'], ['#ffffff', '#c8262a', 'round'], ['#2a2a2c', '#f0d8a0', 'geobold'], ['#e8e4da', '#2a4a6a', 'geobold'], ['#7a2a5a', '#ffe8f0', 'round'], ['#0f5a6a', '#ffffff', 'geobold'], ['#f7d9dc', '#8a2a4a', 'round']];
const PLAIN = [['#23262a', '#f2efe8', 'geobold'], ['#ece7dc', '#23211f', 'serif'], ['#3a3f38', '#e8dfc8', 'serifbold'], ['#f4f4f2', '#1a1a1a', 'sans'], ['#5a2a22', '#f0d9b0', 'serifbold'], ['#1c2b3a', '#e4e8ec', 'light'], ['#d8d2c4', '#3a2a1c', 'slab'], ['#2a2a2a', '#ffffff', 'script'], ['#c9b79a', '#2a211a', 'geo'], ['#46584a', '#f4efe0', 'hand']];
const PLANK = [['#6a4a30', '#f4ead4', 'serifbold'], ['#3a281c', '#f0e0b8', 'serifbold'], ['#a8845a', '#1c130c', 'serifbold'], ['#1f1a17', '#e8c878', 'slab'], ['#8a6844', '#fdf4e0', 'hand']];
const TUBE = ['#ff4f7a', '#ffb03a', '#4fd8ff', '#7affb0', '#c88aff', '#ff6a3a', '#ffe070', '#ff8ad0', '#8ab8ff'];
const NIGHT = new Set(['bar', 'club', 'stage', 'lounge', 'booths']);
const SOFT = new Set(['clothing', 'boutique', 'vintage', 'gallery', 'salon', 'cafe', 'studio', 'office', 'lobby', 'atrium']);
// places whose board needs no word for what they are (the name says it)
const PURE = new Set(['lobby', 'atrium', 'office', 'konbini', 'club', 'stage']);

// How the sign of a venue looks: { style: 'lit' (a light box) | 'plain' (letters on a panel) |
// 'plank' (a wooden board) | 'tube' (neon), bg, ink, face, size (0..1), box (a coloured block
// behind the letters), jp (the word for the trade) }
export function signOf(v) {
  if (v._sign) return v._sign;
  const h = hashInt(v.seed & 0xffffff, 0x517) >>> 0, q = v.br, T = v.theme || {}, k = v.kind;
  let s;
  if (q) {
    const [bg, ink, face, size, box] = q.sign;
    s = { style: q.tier === 1 || k === 'arcade' || k === 'booths' || k === 'parlor' ? 'lit' : 'plain', bg, ink, face, size: size || 0.9, box };
  } else if (k === 'atrium') s = { style: 'plain', bg: '#2a2826', ink: '#f0dcb0', face: 'serif', size: 1 };
  else if (k === 'lobby' || k === 'office') s = { style: 'plain', bg: null, ink: h & 1 ? '#3a3c40' : '#c8ccd0', face: 'medium', size: 0.5 };
  else if (v.front && v.front.style === 'wood' || v.slot === 'wood') { const [bg, ink, face] = PLANK[h % PLANK.length]; s = { style: 'plank', bg, ink, face, size: 0.8 }; }
  else if (NIGHT.has(k) && (h >>> 4) % 10 < 7) s = { style: 'tube', bg: ['#17151a', '#1c1412', '#10161c'][(h >>> 8) % 3], ink: TUBE[(h >>> 10) % TUBE.length], face: ['script', 'round', 'geobold', 'cond', 'hand'][(h >>> 14) % 5], size: 0.9 };
  else if (SOFT.has(k) || NIGHT.has(k)) { const [bg, ink, face] = PLAIN[(h >>> 4) % PLAIN.length]; s = { style: 'plain', bg, ink, face, size: 0.75 }; }
  else { const [bg, ink, face] = LIT[(h >>> 4) % LIT.length]; s = { style: 'lit', bg, ink, face, size: 0.8 }; }
  if (!q && T.jp && !PURE.has(k)) s.jp = T.jp;
  s.h = h;
  return (v._sign = s);
}

const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11; };

// One board from x0 to x1 and y0 to y1 on the face of frame F, d deep.
export function board(ctx, F, v, x0, x1, y0, y1, d = 0.09, o = {}) {
  const s = signOf(v), mb = ctx.mb, sb = ctx.sb, W = x1 - x0, H = y1 - y0, phase = ((s.h >>> 6) % 40) / 100;
  const name = v.name || '';
  // (dark letters on a pale panel: the panel is lit, not the letters)
  const pale = !!s.bg && lum(s.bg) > lum(s.ink);
  if (!name || W < 0.5 || H < 0.16) return;
  F.use(mb);
  // the panel
  if (s.style === 'lit') {
    mb.mat(L.METAL).hex('#3a3c40').box(x0, y0, 0, x1, y1, d - 0.012, { sides: 14, bottom: true });
    mb.mat(L.WHITE, 0.5, 0, phase).hex(s.bg).box(x0 + 0.025, y0 + 0.025, d - 0.02, x1 - 0.025, y1 - 0.025, d, { sides: 15, bottom: true });
  } else if (s.style === 'plank') {
    mb.mat(L.WOOD).hex(s.bg).box(x0, y0, 0, x1, y1, d, { sides: 14, bottom: true });
    mb.hex('#2a1c12').box(x0 - 0.04, y1, 0, x1 + 0.04, y1 + 0.05, d + 0.06, { bottom: true }).box(x0 - 0.02, y0 - 0.03, 0, x1 + 0.02, y0, d + 0.02, { bottom: true });
  } else if (s.bg) mb.mat(L.PAINT, pale ? 0.42 : 0, 0, phase).hex(s.bg).box(x0, y0, 0, x1, y1, d * 0.6, { sides: 14, bottom: true });
  const z = s.style === 'plain' || s.style === 'tube' ? (s.bg ? d * 0.6 : 0) : d;
  // an image the player has put in for this shop takes the place of the lettering
  const own = ownSign(name);
  if (own) { F.use(sb).mat(0, 0.75, 0, phase).white(); writeOwn(sb, own, (x0 + x1) / 2, (y0 + y1) / 2, z + 0.02, W * 0.94, H * 0.92); mb.reset(); sb.reset(); return; }
  // the word for the trade: a block at one end, or over the name on a tall board
  let a = x0 + 0.1, b = x1 - 0.1;
  const th = H * (s.style === 'plank' ? 0.62 : 0.56);
  if (s.jp && o.jp !== false && W > 1.7) {
    const jw = Math.min(W * 0.36, th * 0.92 * [...s.jp].length + 0.12);
    const left = s.h & 8, jx = left ? x0 + jw / 2 + 0.08 : x1 - jw / 2 - 0.08;
    if (s.style === 'lit') { mb.mat(L.WHITE, 0.5, 0, phase).hex(s.ink).box(jx - jw / 2, y0 + 0.05, d - 0.01, jx + jw / 2, y1 - 0.05, d + 0.004, { sides: 15 }); }
    F.use(sb).mat(0, s.style === 'plank' ? 0.5 : 1.7, 0, phase).hex(s.style === 'lit' ? s.bg : s.ink);
    writeWord(sb, s.jp, jx, y0 + H * 0.5, d + 0.012, { size: th * 0.82, maxW: jw - 0.1, bold: s.style !== 'plank' });
    if (left) a = jx + jw / 2 + 0.1; else b = jx - jw / 2 - 0.1;
  }
  // the name
  // (the emblem of the trade before it, where the board has the room)
  const em = !s.jp && o.jp !== false && (s.h >>> 17) % 10 < 7 ? emblemOf(v) : null, es = em && b - a > H * 3.4 ? H * 0.62 : 0;
  const room = b - a - es * 1.25, base = 0.72;                       // (capitals are 0.72 em tall)
  let size = Math.min((H * (0.34 + 0.32 * s.size)) / base, (room * 0.92) / Math.max(0.1, textWidth(name, s.face, 1)));
  const cx = (a + b) / 2 + es * 0.6, ty = y0 + H / 2 - size * base / 2, ex = cx - textWidth(name, s.face, size) / 2 - es * 0.68 - (s.box ? size * 0.22 : 0);
  if (s.box) { const w = textWidth(name, s.face, size); mb.mat(L.WHITE, 0.55, 0, phase).hex(s.box).box(cx - w / 2 - size * 0.22, ty - size * 0.2, z, cx + w / 2 + size * 0.22, ty + size * 0.92, z + 0.035, { sides: 15, bottom: true }); }
  const zt = z + (s.box ? 0.035 : 0);
  F.use(sb);
  if (s.style === 'plain' || s.style === 'tube') {
    // letters standing off the panel: their edges, then the lit face
    sb.mat(0, s.style === 'tube' ? 0.8 : 0.12, 0, phase).hex(s.style === 'tube' ? s.ink : dark(s.ink));
    for (const dz of s.style === 'tube' ? [0.012] : [0.01, 0.022]) writeText(sb, name, cx, ty, zt + dz, { face: s.face, size });
    sb.mat(0, s.style === 'tube' ? 3.4 : pale ? 0.3 : 1.7, 0, phase).hex(s.ink);
    writeText(sb, name, cx, ty, zt + 0.036, { face: s.face, size });
  } else {
    sb.mat(0, s.style === 'plank' ? 0.55 : 1.3, 0, phase).hex(s.ink);
    writeText(sb, name, cx, ty, zt + 0.012, { face: s.face, size });
  }
  if (es) { sb.mat(0, s.style === 'tube' ? 3.4 : s.style === 'plank' ? 0.55 : pale ? 0.3 : 1.5, 0, phase).hex(s.box && !s.bg ? s.box : s.ink); writeEmblem(sb, em, ex, y0 + H / 2, z + 0.03, es); }
  if (s.style === 'tube') {
    const t = 0.018, i = 0.05;
    F.use(mb).mat(L.WHITE, 2.4, 0, phase).hex(s.ink);
    mb.box(x0 + i, y0 + i, z, x1 - i, y0 + i + t, z + t, { sides: 15, bottom: true }).box(x0 + i, y1 - i - t, z, x1 - i, y1 - i, z + t, { sides: 15, bottom: true });
    mb.box(x0 + i, y0 + i, z, x0 + i + t, y1 - i, z + t, { sides: 15 }).box(x1 - i - t, y0 + i, z, x1 - i, y1 - i, z + t, { sides: 15 });
  }
  mb.reset(); sb.reset();
}
const dark = (hex) => { const n = parseInt(hex.slice(1), 16), f = (k) => Math.round(((n >> k) & 255) * 0.42).toString(16).padStart(2, '0'); return '#' + f(16) + f(8) + f(0); };

// A small double-sided sign on an arm across the pavement (x along the face, y its bottom).
export function bracketSign(ctx, b, F, v, x, y) {
  const s = signOf(v), w = 0.62, h = s.style === 'plank' ? 0.42 : 0.5, z0 = 0.14, t = 0.05, mb = ctx.mb;
  const box = F.wbox(x - t - 0.03, y - 0.05, 0.03, x + t + 0.03, y + h + 0.1, z0 + w + 0.05);
  if (!isClear(b, box)) return false;
  claim(b, box);
  const phase = ((s.h >>> 6) % 40) / 100, bg = s.box || s.bg || '#f2f0ea', ink = s.box ? '#ffffff' : s.bg ? s.ink : '#2a2a2c';
  F.use(mb).mat(L.METAL).hex('#2a2a2e').box(x - 0.015, y + h + 0.02, 0, x + 0.015, y + h + 0.05, z0 + w, { bottom: true });
  if (s.style === 'plank') mb.mat(L.WOOD).hex(bg); else mb.mat(L.WHITE, s.style === 'plain' ? 0.25 : 0.5, 0, phase).hex(bg);
  mb.box(x - t, y, z0, x + t, y + h, z0 + w, { bottom: true });
  mb.reset();
  const words = (v.name || '').split(' '), sb = ctx.sb, em = !s.jp && emblemOf(v), own = ownSign(v.name);
  for (const sg of [1, -1]) {
    // (the face looking along the pavement: its own frame, x running over the board)
    const G = new Frame(F.wx(x + sg * (t + 0.006), z0 + w / 2), F.wz(x + sg * (t + 0.006), z0 + w / 2), F.yaw + sg * PI / 2, F.oy);
    G.use(sb).mat(0, s.style === 'plank' ? 0.4 : 1.4, 0, phase).hex(ink);
    if (own) { sb.mat(0, 0.75, 0, phase).white(); writeOwn(sb, own, 0, y + h / 2, 0, w - 0.06, h - 0.06); }
    else if (em && (s.h >>> 18) % 3) { writeEmblem(sb, em, 0, y + h * 0.61, 0, h * 0.62); writeText(sb, words.join(' '), 0, y + h * 0.12, 0, { face: s.face, size: 0.11, maxW: w - 0.08 }); }
    else if (s.jp) { writeWord(sb, s.jp, 0, y + h * 0.6, 0, { size: 0.2, maxW: w - 0.08, bold: true }); writeText(sb, words.join(' '), 0, y + h * 0.16, 0, { face: s.face, size: 0.1, maxW: w - 0.08 }); }
    else if (words.length > 1 && words.length < 5) {
      const m = Math.ceil(words.length / 2), l = [words.slice(0, m).join(' '), words.slice(m).join(' ')];
      l.forEach((q, i) => writeText(sb, q, 0, y + h * (i ? 0.2 : 0.56), 0, { face: s.face, size: 0.2, maxW: w - 0.08 }));
    } else writeText(sb, words.join(' '), 0, y + h * 0.5 - 0.06, 0, { face: s.face, size: 0.24, maxW: w - 0.08 });
    sb.reset();
  }
  return true;
}

// The boards of a building's street front. top: the height of the ground storey's front.
// Returns the venues signed (none: the caller hangs up something else).
export function nameBoards(ctx, b, rng, helpers) {
  const L0 = (b.venues || []).filter((v) => v.front && v.kind !== 'core' && v.kind !== 'home' && v.kind !== 'konbini' && v.kind !== 'walkup' && v.name && v.k === undefined);
  const done = [];
  for (const v of L0) ctx.onWall(v.Fp, () => {
    const F = v.Fp, f = v.front, x0 = f.x0 + 0.05, x1 = f.x1 - 0.05, top = f.top, W = x1 - x0;
    const s = signOf(v);
    const y1 = top - 0.1, H = Math.min(top > 4.8 ? 1.15 : 0.92, Math.max(0.42, (top - 2.72) * 0.62)) * (s.style === 'plain' && !s.bg ? 0.7 : 1);
    const wide = v.br || v.kind === 'atrium' || W < 4.5 ? W : s.style === 'lit' || s.style === 'plain' ? W : Math.min(W, 4.6);
    const cx = (x0 + x1) / 2, a = cx - wide / 2, e = cx + wide / 2;
    board(ctx, F, v, a, e, y1 - H, y1, s.style === 'lit' ? 0.13 : 0.09);
    claim(b, F.wbox(a, y1 - H, 0, e, y1, 0.14));
    done.push(v);
    dressFront(ctx, b, v, y1 - H);
    // a cloth awning in the shop's colour
    if (!(v.br && v.br.tier === 3) && s.bg && s.style !== 'tube' && s.style !== 'plank' && (s.h >>> 12) % 100 < 42 && helpers.fitSpan) {
      const y = y1 - H - 0.08, q = helpers.fitSpan(b, F, x0 + 0.05, x1 - 0.05, y - 0.82, y + 0.03, 1.1, 0.6);
      if (q && y - 0.82 > 2.1) { helpers.awning(ctx, F, q.x0, q.x1, y, q.d, s.h & 16 ? s.bg : s.ink === '#ffffff' ? s.bg : s.ink); claim(b, F.wbox(q.x0, y - 0.82, 0, q.x1, y + 0.03, q.d)); }
    } else if ((s.h >>> 20) % 100 < 70) {
      const left = s.h & 32, y = Math.max(2.55, y1 - H - 0.62);
      bracketSign(ctx, b, F, v, left ? x0 + 0.12 : x1 - 0.12, y) || bracketSign(ctx, b, F, v, left ? x1 - 0.12 : x0 + 0.12, y);
    }
  });
  // places behind a plain door: a small board over it
  for (const v of b.venues || []) {
    if (v.front || !v.sdoor || !v.name || v.kind === 'core' || v.kind === 'home' || v.k !== undefined) continue;
    const d = v.doors[0], F = v.Fp, c = (d.x0 + d.x1) / 2, w = Math.min(2.4, Math.max(1.3, textWidth(v.name, signOf(v).face, 0.26) + (signOf(v).jp ? 0.9 : 0.3))), y0 = d.y0 + d.h + 0.16;
    const x0 = Math.max(0.08, Math.min(F.W - 0.08 - w, c - w / 2)), box = F.wbox(x0, y0, 0.02, x0 + w, y0 + 0.4, 0.12);
    if (!isClear(b, box)) continue;
    board(ctx, F, v, x0, x0 + w, y0, y0 + 0.4, 0.07);
    claim(b, box);
    done.push(v);
  }
  return done;
}
