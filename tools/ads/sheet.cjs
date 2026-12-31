// The studio table on which the adverts are laid out: photographs (photo.py, shoot.cjs), type and
// colour on a page of fixed size. Every piece takes a short line that says where and how:
//   x y r b w h  left, top, right, bottom, width, height (px)      s size   c colour   g ground
//   f typeface   k weight   l line height   q letter spacing (em)  a turned (degrees)  o opacity
//   v upright    m middle   e right-aligned p padding              R round corners     z layer
//   O outline 'O6#fff'      S shadow 'S8#0006'                     K skewed (degrees)  W may wrap
const path = require('path'), fs = require('fs');
const FONT = {
  goth: 'Noto Sans JP', ud: 'BIZ UDPGothic', rnd: 'M PLUS Rounded 1c', zen: 'Zen Maru Gothic', min: 'Shippori Mincho B1', dela: 'Dela Gothic One', pop: 'Mochiy Pop One', potta: 'Potta One', reg: 'Reggae One',
  rock: 'RocknRoll One', yus: 'Yusei Magic', yuji: 'Yuji Syuku', antq: 'Zen Antique', kai: 'Kaisei Decol', anton: 'Anton', arch: 'Archivo Black', beb: 'Bebas Neue', mont: 'Montserrat', osw: 'Oswald', pac: 'Pacifico', play: 'Playfair Display',
};
const FILES = [['noto-sans-jp', [400, 500, 700, 900]], ['biz-udpgothic', [700]], ['m-plus-rounded-1c', [500, 700, 800, 900]], ['zen-maru-gothic', [500, 700, 900]], ['shippori-mincho-b1', [500, 700, 800]], ['dela-gothic-one', [400]], ['mochiy-pop-one', [400]], ['potta-one', [400]], ['reggae-one', [400]], ['rocknroll-one', [400]], ['yusei-magic', [400]], ['yuji-syuku', [400]], ['zen-antique', [400]], ['kaisei-decol', [400, 700]], ['anton', [400]], ['archivo-black', [400]], ['bebas-neue', [400]], ['montserrat', [300, 500, 600, 700, 800, 900]], ['oswald', [400, 500, 600, 700]], ['pacifico', [400]], ['playfair-display', [400, 700, 800, 900]]];
function css(l) {
  let o = 'position:absolute;', t = '';
  for (const q of String(l || '').trim().split(/\s+/)) {
    const k = q[0], v = q.slice(1); if (!q) continue;
    if ('xyrbwh'.includes(k)) o += { x: 'left', y: 'top', r: 'right', b: 'bottom', w: 'width', h: 'height' }[k] + ':' + (/%$/.test(v) ? v : v + 'px') + ';';
    else if (k === 's') o += `font-size:${v}px;`; else if (k === 'c') o += `color:${v};`; else if (k === 'g') o += `background:${v};`; else if (k === 'f') o += `font-family:'${FONT[v]}','Noto Sans JP',sans-serif;`;
    else if (k === 'k') o += `font-weight:${v};`; else if (k === 'l') o += `line-height:${v};`; else if (k === 'q') o += `letter-spacing:${v}em;`; else if (k === 'a') t += `rotate(${v}deg) `; else if (k === 'K') t += `skewX(${v}deg) `; else if (k === 'o') o += `opacity:${v};`;
    else if (k === 'v') o += 'writing-mode:vertical-rl;text-orientation:upright;'; else if (k === 'm') o += 'text-align:center;'; else if (k === 'e') o += 'text-align:right;'; else if (k === 'p') o += `padding:${v.split(',').map((n) => n + 'px').join(' ')};`;
    else if (k === 'R') o += `border-radius:${v}px;`; else if (k === 'z') o += `z-index:${v};`; else if (k === 'W') o += 'white-space:normal;';
    else if (k === 'O') { const [, n, c] = v.match(/^([\d.]+)(.*)$/); o += `-webkit-text-stroke:${n}px ${c};paint-order:stroke fill;stroke-linejoin:round;`; } else if (k === 'S') { const [, n, c] = v.match(/^([\d.]+)(.*)$/); o += `text-shadow:0 ${n / 4}px ${n}px ${c};`; }
    else throw new Error('? ' + q);
  }
  return o + (t ? `transform:${t};` : '');
}
let PH = '';
const src = (n) => { for (const e of ['png', 'webp']) { const f = path.join(PH, n + '.' + e); if (fs.existsSync(f)) return 'file://' + f; } console.log('# no photo ' + n); return ''; };
const T = (t, l, x = '') => `<div style="${css(l)}${x}">${t}</div>`;                    // type, or a plain field of colour
const I = (n, l, x = '') => `<img src="${src(n)}" style="${css(l)}${x}">`;               // a photograph
const F = (n, l, x = '') => `<div style="${css(l)}background:url('${src(n)}') center/cover;${x}"></div>`; // one that fills a field
const Y = (n, l, o = {}) => T(`${o.pre ? `<span style="font-size:.34em">${o.pre}</span>` : ''}<span style="font-family:'${FONT[o.f || 'osw']}';letter-spacing:-.02em">${n}</span><span style="font-size:.36em;margin-left:.06em">円${o.tax === 0 ? '' : `<span style="font-size:.52em;opacity:.85">(税込)</span>`}${o.post || ''}</span>`, l);
const STEAM = (l) => `<div style="${css(l)}filter:blur(9px);opacity:.5;-webkit-mask:linear-gradient(transparent,#000 40%,transparent)"><svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%"><g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M25 100C10 75 42 60 24 34S30 8 26 0"/><path d="M52 100C70 78 36 62 54 36S46 10 54 0"/><path d="M78 100C62 74 92 60 76 36S80 10 74 0"/></g></svg></div>`;
const RAYS = (a, b, l, n = 24) => `<div style="${css(l)}background:repeating-conic-gradient(from 0deg,${a} 0 ${180 / n}deg,${b} 0 ${360 / n}deg)"></div>`;
const BURST = (t, l, col, n = 18, d = 0.86) => { let p = ''; for (let i = 0; i < n * 2; i++) { const a = (i / n) * Math.PI, r = i % 2 ? 50 * d : 50; p += `${(50 + r * Math.sin(a)).toFixed(1)}% ${(50 - r * Math.cos(a)).toFixed(1)}%,`; } return `<div style="${css(l)}display:flex;align-items:center;justify-content:center;text-align:center;background:${col};clip-path:polygon(${p.slice(0, -1)})"><div>${t}</div></div>`; };
module.exports = { FONT, FILES, css, T, I, F, Y, STEAM, RAYS, BURST, photos: (d) => { PH = d; } };
