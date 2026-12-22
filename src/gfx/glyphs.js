// Lettering for signs: every letter of a set of typefaces drawn once into the last rows of the
// sign atlas, so any name can be written on a shop front, a tenant board or a menu as plain
// quads in the sign mesh (no texture per name, no upload while playing).
//
// The letters are white with a transparent ground (the sign material cuts them out with its
// alpha test) and take the builder's colour. Without a canvas (headless tests) the widths are
// estimates and nothing else changes.

const EM = 52, CELL = 72, BASE = 53, PAD = 7;       // pixels: type size, cell height, baseline, side bearing
export const GLYPH_ROWS = 1900;                      // rows the atlas grows by for them

const HELV = '"Helvetica Neue", "Inter", "Liberation Sans", Arial, sans-serif';
// id: [css font before the size, families, what it recalls]
const FACES = {
  sans: ['700', HELV],
  medium: ['500', HELV],
  light: ['300', '"Avenir Next", "Helvetica Neue", "Inter", Arial, sans-serif'],
  heavy: ['900', '"Helvetica Neue", "Arial Black", "Inter Display", "Inter", sans-serif'],
  geo: ['500', 'Futura, "Century Gothic", "Avenir Next", "URW Gothic", "Inter", sans-serif'],
  geobold: ['700', 'Futura, "Avenir Next", "Century Gothic", "Inter Display", sans-serif'],
  futoblique: ['italic 800', 'Futura, "Avenir Next", "Inter Display", sans-serif'],
  cond: ['700', '"Avenir Next Condensed", "Helvetica Neue Condensed", "Arial Narrow", "Liberation Sans", sans-serif', 0.8],
  serif: ['400', 'Didot, "Bodoni 72", "Bodoni MT", "Playfair Display", "Liberation Serif", serif'],
  serifbold: ['700', '"Times New Roman", "Liberation Serif", Georgia, serif'],
  slab: ['700', 'Rockwell, "American Typewriter", "Courier 10 Pitch", "Bitstream Charter", serif'],
  script: ['italic 700', '"Snell Roundhand", "Brush Script MT", "Apple Chancery", "Bitstream Charter", cursive'],
  gothic: ['400', 'Luminari, "UnifrakturMaguntia", "Old English Text MT", "Bitstream Charter", serif'],
  round: ['800', '"Arial Rounded MT Bold", "Hiragino Maru Gothic ProN", "Varela Round", "Inter Display", sans-serif'],
  hand: ['700', '"Bradley Hand", "Marker Felt", "Noteworthy", "Comic Sans MS", "Caladea", cursive'],
  jp: ['700', '"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", "Noto Serif JP", serif'],
  mono: ['700', 'Menlo, "JetBrains Mono", "Courier New", monospace'],
};
const UP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', LO = 'abcdefghijklmnopqrstuvwxyz', NUM = '0123456789';
const PUNCT = '&\'.,-+!?/:#()°¥·*%';
const ACC = 'éèêëàâüöôûïçñÉÈÀÂÜÖŌŪāīōū';
const COMMON = UP + LO + NUM + PUNCT + ACC, SHORT = UP + LO + NUM + PUNCT;
// menu strips, shop curtains, flags: only the characters that are written somewhere inside
const KANA = 'あいうえおかきくぐけこさざしじすそたつてでとどにねはばびぷほまみもやらりるろんカキスタチツトナハビプホポミムメモラリルレン一並丨中丼会光冷券刺千南口味和唐噌団堂場塩大天奴奶好姜婆子巻抹揚敬日春是月期本松枝歳水氷汁油海湯漁漬炒焼煎煮牛物玉珈珍珠琲甘生白盛紅納腐花若茶華蛮衆豆豚身辛込酒酢醤釜鍋露風食飯餃骨魚鮮鳥鴨鷺麦麺麻';
const SET = { jp: KANA,  sans: COMMON, medium: COMMON, light: COMMON, serif: COMMON, serifbold: COMMON, geo: COMMON };

export const GLYPHS = {};      // face -> char -> { u0, v0, u1, v1, w (advance, em), l, r (quad's extent, em) }
let mctx = null;
const kernCache = new Map();

// Japanese words for the trades (themes.js), one strip each: 'm' + word brushed, 'g' + word bold
export const WORDS = {};
const WORD_FONT = { g: '900 42px "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans CJK JP", "Noto Sans JP", "Meiryo", sans-serif', m: '700 42px "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", "Noto Serif JP", serif' };

// Draw the letters into rows y0.. of the atlas canvas (W x H pixels), and the words ({ g: bold
// ones, m: brushed ones }) after them.
export function drawGlyphs(ctx, W, H, y0, words = {}) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // (a white ground at the lowest alpha, so the filtered edges of the letters stay white)
  ctx.clearRect(0, y0, W, H - y0);
  ctx.fillStyle = 'rgba(255,255,255,0.004)';
  ctx.fillRect(0, y0, W, H - y0);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.shadowBlur = 0;
  let x = 2, y = y0 + 2;
  for (const id in FACES) {
    const [st, fam, sx = 1] = FACES[id], g = (GLYPHS[id] = {});
    ctx.font = `${st} ${EM}px ${fam}`;
    for (const ch of SET[id] || SHORT) {
      const adv = ctx.measureText(ch).width * sx, w = Math.ceil(adv + PAD * 2);
      if (x + w + 2 > W) { x = 2; y += CELL + 2; }
      if (y + CELL > H) break;
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, w, CELL); ctx.clip();
      ctx.translate(x + PAD, y + BASE); ctx.scale(sx, 1);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      g[ch] = { u0: (x + 0.5) / W, v0: 1 - (y + CELL - 0.5) / H, u1: (x + w - 0.5) / W, v1: 1 - (y + 0.5) / H, w: adv / EM, l: -PAD / EM, r: (w - PAD) / EM };
      x += w + 2;
    }
  }
  x = 2; y += CELL + 2;
  const wh = 52;
  ctx.textBaseline = 'middle';
  for (const k of ['g', 'm']) {
    ctx.font = WORD_FONT[k];
    for (const word of words[k] || []) {
      const w = Math.ceil(ctx.measureText(word).width + 10);
      if (x + w + 2 > W) { x = 2; y += wh + 2; }
      if (y + wh > H) break;
      ctx.fillText(word, x + 5, y + wh / 2 + 2);
      WORDS[k + word] = { u0: (x + 0.5) / W, v0: 1 - (y + wh - 0.5) / H, u1: (x + w - 0.5) / W, v1: 1 - (y + 0.5) / H, w: w / 42, h: wh / 42 };
      x += w + 2;
    }
  }
  ctx.restore();
  mctx = document.createElement('canvas').getContext('2d');
  return y + CELL + 2 - y0;
}

const CJK = (ch) => ch >= '\u3040' && ch <= '\u9fff';
const NARROW = 'iljI.,\':·!1tfr()', WIDE = 'mwMW&%';
function metric(face, ch) {
  const g = GLYPHS[face] || GLYPHS.sans;
  if (g && g[ch]) return g[ch];
  if (g) { const b = ch.normalize('NFD')[0]; if (g[b]) return g[b]; }
  return { u0: 0, v0: 0, u1: 0, v1: 0, w: CJK(ch) ? 1 : NARROW.includes(ch) ? 0.3 : WIDE.includes(ch) ? 0.86 : ch >= 'A' && ch <= 'Z' ? 0.68 : 0.56, l: 0, r: 0.6 };
}
function kern(face, a, b) {
  if (!mctx) return 0;
  const k = face + a + b;
  let v = kernCache.get(k);
  if (v === undefined) {
    const [st, fam, sx = 1] = FACES[face];
    mctx.font = `${st} 100px ${fam}`;
    v = (mctx.measureText(a + b).width - mctx.measureText(a).width - mctx.measureText(b).width) * sx / 100;
    kernCache.set(k, v);
  }
  return v;
}
// Width of a line at type size s (metres per em); capitals are about 0.72 s tall.
export function textWidth(str, face, s, track = 0) {
  let w = 0, p = null;
  for (const ch of str) { if (p) w += kern(face, p, ch) + track; w += ch === ' ' ? 0.28 : metric(face, ch).w; p = ch; }
  return w * s;
}
// Write a line facing +z of the builder's frame: (x, y) is the anchor on the baseline, z the
// plane. o: { face, size (em, metres), align ('c' | 'l' | 'r'), track (em), maxW (the size is
// brought down to fit) }. Returns { w, size }.
export function writeText(b, str, x, y, z, o = {}) {
  const face = GLYPHS[o.face] || !Object.keys(GLYPHS).length ? o.face || 'sans' : 'sans';
  let s = o.size || 0.3;
  const tr = o.track || 0;
  let w = textWidth(str, face, s, tr);
  if (o.maxW && w > o.maxW) { s *= o.maxW / w; w = o.maxW; }
  let px = o.align === 'l' ? x : o.align === 'r' ? x - w : x - w / 2, p = null;
  const y0 = y - s * (CELL - BASE) / EM, y1 = y + s * BASE / EM;
  for (const ch of str) {
    if (p) px += (kern(face, p, ch) + tr) * s;
    p = ch;
    if (ch === ' ') { px += 0.28 * s; continue; }
    const g = metric(face, ch);
    b.quad(px + g.l * s, y0, z, px + g.r * s, y0, z, px + g.r * s, y1, z, px + g.l * s, y1, z, g.u0, g.v0, g.u1, g.v1);
    px += g.w * s;
  }
  return { w, size: s };
}
// One of the Japanese words, its middle at (x, y). o: { size (em, metres), maxW, bold }.
export function writeWord(b, word, x, y, z, o = {}) {
  const g = WORDS[(o.bold === false ? 'm' : 'g') + word] || WORDS['g' + word];
  if (!g) return 0;
  let s = o.size || 0.3;
  if (o.maxW && g.w * s > o.maxW) s = o.maxW / g.w;
  const w = g.w * s / 2, h = g.h * s / 2;
  b.quad(x - w, y - h, z, x + w, y - h, z, x + w, y + h, z, x - w, y + h, z, g.u0, g.v0, g.u1, g.v1);
  return w * 2;
}
// One letter under the other (blade signs): x the middle, y the top.
export function writeDown(b, str, x, y, z, o = {}) {
  const face = o.face || 'sans', chars = [...str], n = chars.length;
  let s = o.size || 0.3;
  const step = 0.92;
  if (o.maxH && n * step * s > o.maxH) s = o.maxH / (n * step);
  let py = y - s * 0.8;
  for (const ch of chars) {
    if (ch !== ' ') {
      const g = metric(face, ch), x0 = x - g.w * s / 2;
      b.quad(x0 + g.l * s, py - s * (CELL - BASE) / EM, z, x0 + g.r * s, py - s * (CELL - BASE) / EM, z, x0 + g.r * s, py + s * BASE / EM, z, x0 + g.l * s, py + s * BASE / EM, z, g.u0, g.v0, g.u1, g.v1);
    }
    py -= s * (ch === ' ' ? 0.45 : step);
  }
  return { h: y - py, size: s };
}
// Break a text into at most n lines of at most w metres at size s.
export function wrapText(str, face, s, w, n = 3) {
  const out = []; let line = '';
  for (const word of str.split(' ')) {
    const t = line ? line + ' ' + word : word;
    if (line && textWidth(t, face, s) > w) { out.push(line); line = word; if (out.length === n) return out; } else line = t;
  }
  if (line && out.length < n) out.push(line);
  return out;
}
