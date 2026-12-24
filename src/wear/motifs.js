// Print motifs, all drawn for this game: each fills about -1..1 in both directions (y down).
// (c, k): canvas context and { a: main colour, b: second colour, d: dark, l: light, r: random }
const TAU = Math.PI * 2;
const P = (c, s) => { const p = new Path2D(s); return p; };
const fill = (c, col, s) => { c.fillStyle = col; c.fill(P(c, s)); };
const line = (c, col, w, s) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(P(c, s)); };
const both = (c, f) => { f(); c.save(); c.scale(-1, 1); f(); c.restore(); };
const dot = (c, col, x, y, r, ry = r, a = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, ry, a, 0, TAU); c.fill(); };
const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
const starPts = (n, r, q, a0 = -Math.PI / 2, x = 0, y = 0) => Array.from({ length: n * 2 }, (_, i) => { const a = a0 + (i / (2 * n)) * TAU, k = i % 2 ? q : r; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; });
// a tapering curved spike from p to q, bulging by b: tribal marks, horns, thorns
function spike(c, x0, y0, x1, y1, b, w) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, mx = (x0 + x1) / 2 + nx * b, my = (y0 + y1) / 2 + ny * b;
  c.beginPath(); c.moveTo(x0 + nx * w, y0 + ny * w); c.quadraticCurveTo(mx + nx * w * 0.9, my + ny * w * 0.9, x1, y1); c.quadraticCurveTo(mx - nx * w * 0.6, my - ny * w * 0.6, x0 - nx * w, y0 - ny * w); c.closePath(); c.fill();
}
const flame = (c, col, n, h, k, y0 = 0.9) => {
  c.fillStyle = col; c.beginPath(); c.moveTo(-1, y0);
  for (let i = 0; i < n; i++) {
    const x0 = -1 + (2 * i) / n, w = 2 / n, H = h * (0.55 + 0.45 * k.r());
    c.bezierCurveTo(x0 + w * 0.02, y0 - H * 0.45, x0 + w * 0.62, y0 - H * 0.5, x0 + w * (0.25 + 0.4 * k.r()), y0 - H);
    c.bezierCurveTo(x0 + w * 1.0, y0 - H * 0.62, x0 + w * 0.72, y0 - H * 0.28, x0 + w, y0 - H * 0.12);
  }
  c.lineTo(1, y0); c.closePath(); c.fill();
};
export const MOTIF = {
  skull(c, k) {
    fill(c, k.a, 'M0 -.92C.5 -.92.78 -.6.78 -.2C.78 .04.7 .2.58 .3C.54 .36.56 .46.5 .52C.42 .6.36 .56.34 .64L.32 .88C.2 .95-.2 .95-.32 .88L-.34 .64C-.36 .56-.42 .6-.5 .52C-.56 .46-.54 .36-.58 .3C-.7 .2-.78 .04-.78 -.2C-.78 -.6-.5 -.92 0 -.92Z');
    both(c, () => { fill(c, k.d, 'M.14 -.06C.2 -.26.54 -.3.6 -.08C.62 .1.5 .2.36 .2C.22 .2.12 .1.14 -.06Z'); line(c, k.d, 0.03, 'M.5 -.62C.62 -.5.66 -.4.66 -.26M.44 .42C.52 .4.56 .34.58 .26'); });
    fill(c, k.d, 'M0 .16C.08 .22.13 .34.1 .4C.06 .43.03 .38 0 .36C-.03 .38-.06 .43-.1 .4C-.13 .34-.08 .22 0 .16Z');
    line(c, k.d, 0.045, 'M-.3 .66C-.1 .72.1 .72.3 .66M-.2 .56L-.2 .86M-.07 .58L-.07 .9M.07 .58L.07 .9M.2 .56L.2 .86');
    line(c, k.d, 0.03, 'M-.08 -.9L-.02 -.72L-.1 -.6L0 -.46');
  },
  bones(c, k) {
    // a ribcage with spine and hips
    line(c, k.a, 0.11, 'M0 -.78L0 .62');
    for (let i = 0; i < 7; i++) { const y = -0.7 + i * 0.145, w = 0.42 + 0.26 * Math.sin((i + 1) * 0.42); both(c, () => line(c, k.a, 0.075 - i * 0.003, `M.03 ${y}C${w * 0.8} ${y - 0.1} ${w * 1.25} ${y + 0.12} ${w} ${y + 0.27}C${w * 0.8} ${y + 0.34} ${w * 0.5} ${y + 0.27} ${w * 0.32} ${y + 0.22}`)); }
    both(c, () => { line(c, k.a, 0.08, 'M.04 -.82C.3 -.92.56 -.9.74 -.78'); fill(c, k.a, 'M.05 .5C.3 .36.62 .4.62 .62C.6 .8.36 .74.26 .86C.18 .94.08 .8.05 .72Z'); dot(c, k.d, 0.34, 0.62, 0.09, 0.07); });
    for (let i = 0; i < 10; i++) line(c, k.d, 0.02, `M-.05 ${-0.7 + i * 0.13}L.05 ${-0.7 + i * 0.13}`);
  },
  wings(c, k) {
    both(c, () => { for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) { const a = -0.62 + i * 0.2 + r * 0.05, L = (0.98 - r * 0.24) * (1 - Math.pow(Math.max(0, i - 2) / 9, 1.5) * 0.75), x = 0.1 + i * 0.012, y = -0.12 + i * 0.05; c.save(); c.translate(x, y); c.rotate(a); fill(c, r === 1 ? k.b : k.a, `M0 -.03C${L * 0.5} -.11 ${L * 0.85} -.07 ${L} .03C${L * 0.8} .08 ${L * 0.4} .07 0 .05Z`); line(c, k.d, 0.012, `M.03 .01C${L * 0.5} -.03 ${L * 0.7} -.02 ${L * 0.92} .025`); c.restore(); } });
  },
  heart(c, k) {
    fill(c, k.a, 'M0 .85C-.5 .42-.95 .1-.92 -.36C-.88 -.8-.28 -.9 0 -.42C.28 -.9.88 -.8.92 -.36C.95 .1.5 .42 0 .85Z');
    fill(c, k.l, 'M-.7 -.42C-.68 -.62-.46 -.7-.34 -.6C-.5 -.56-.6 -.46-.62 -.3C-.66 -.32-.7 -.36-.7 -.42Z');
    line(c, k.d, 0.045, 'M0 .74C-.44 .36-.84 .06-.82 -.34C-.78 -.68-.3 -.76 0 -.28C.3 -.76.78 -.68.82 -.34');
  },
  cross(c, k) {
    // a flared cross with a pointed foot
    const arm = 'M-.07 -.2C-.07 -.5-.12 -.66-.27 -.84C-.12 -.8-.05 -.88 0 -.99C.05 -.88.12 -.8.27 -.84C.12 -.66.07 -.5.07 -.2C.37 -.2.5 -.27.66 -.4C.63 -.28.7 -.2.82 -.13C.7 -.06.63 .02.66 .14C.5 .01.37 -.06.07 -.06C.07 .4.1 .62.24 .78C.1 .76.04 .86 0 .99C-.04 .86-.1 .76-.24 .78C-.1 .62-.07 .4-.07 -.06C-.37 -.06-.5 .01-.66 .14C-.63 .02-.7 -.06-.82 -.13C-.7 -.2-.63 -.28-.66 -.4C-.5 -.27-.37 -.2-.07 -.2Z';
    fill(c, k.a, arm); line(c, k.d, 0.022, 'M0 -.8L0 .82M-.62 -.13L.62 -.13'); dot(c, k.b, 0, -0.13, 0.1); dot(c, k.d, 0, -0.13, 0.05);
  },
  star(c, k) {
    poly(c, starPts(5, 0.98, 0.42)); c.fillStyle = k.a; c.fill(); poly(c, starPts(5, 0.74, 0.31)); c.fillStyle = k.b; c.fill(); poly(c, starPts(5, 0.62, 0.26)); c.fillStyle = k.a; c.fill();
  },
  web(c, k) {
    const n = 12, ox = -0.1, oy = -0.12; c.strokeStyle = k.a; c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.1; c.lineWidth = 0.026; c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox + Math.cos(a) * 1.25, oy + Math.sin(a) * 1.25); c.stroke(); }
    for (let r = 1; r < 7; r++) { const R = r * r * 0.02 + r * 0.075; c.lineWidth = 0.02; c.beginPath(); for (let i = 0; i <= n; i++) { const a = (i / n) * TAU + 0.1, b = a - TAU / n / 2; const x = ox + Math.cos(a) * R, y = oy + Math.sin(a) * R; if (!i) c.moveTo(x, y); else c.quadraticCurveTo(ox + Math.cos(b) * R * 0.8, oy + Math.sin(b) * R * 0.8, x, y); } c.stroke(); }
  },
  spider(c, k) {
    c.fillStyle = k.a; dot(c, k.a, 0, 0.25, 0.27, 0.36); dot(c, k.a, 0, -0.2, 0.17, 0.16);
    both(c, () => { for (let i = 0; i < 4; i++) { const y = -0.25 + i * 0.1, e = -0.75 + i * 0.5; line(c, k.a, 0.055, `M.1 ${y}L.55 ${y + (i - 1.5) * 0.3 - 0.12}L.92 ${e}`); } });
    fill(c, k.b, 'M0 .3L.1 .16L-.1 .16ZM0 .3L.1 .44L-.1 .44Z');
  },
  butterfly(c, k) {
    both(c, () => { fill(c, k.a, 'M.04 -.1C.2 -.7.7 -.98.94 -.72C1.04 -.42.72 -.02.06 .06Z'); fill(c, k.a, 'M.05 .04C.5 .04.78 .2.74 .5C.68 .82.36 .88.24 .56C.18 .4.1 .2.05 .04Z'); fill(c, k.b, 'M.2 -.2C.34 -.52.62 -.72.8 -.62C.84 -.42.6 -.16.2 -.2ZM.22 .16C.44 .16.6 .26.58 .44C.52 .6.38 .58.32 .42Z'); line(c, k.d, 0.03, 'M.06 -.04C.3 -.3.6 -.5.9 -.66M.06 0C.3 -.12.6 -.2.86 -.42M.06 .06C.3 .2.5 .3.66 .5'); line(c, k.d, 0.025, 'M.02 -.3C.08 -.5.16 -.6.28 -.64'); });
    dot(c, k.d, 0, 0, 0.055, 0.34);
  },
  barbed(c, k) {
    for (const s of [1, -1]) line(c, k.a, 0.05, `M-1 ${0.05 * s}C-.75 ${-0.12 * s}-.6 ${0.12 * s}-.4 0C-.2 ${-0.12 * s} 0 ${0.12 * s}.2 0C.4 ${-0.12 * s}.6 ${0.12 * s}.8 0L1 ${0.04 * s}`);
    for (const x of [-0.72, -0.24, 0.24, 0.72]) { line(c, k.a, 0.045, `M${x - 0.1} -.26L${x + 0.06} .24M${x + 0.1} -.26L${x - 0.06} .24`); line(c, k.b, 0.03, `M${x - 0.05} -.04L${x + 0.05} .04`); }
  },
  tribal(c, k) {
    c.fillStyle = k.a;
    both(c, () => { spike(c, 0.02, -0.1, 0.98, -0.5, -0.32, 0.1); spike(c, 0.05, 0.02, 0.9, 0.22, -0.26, 0.09); spike(c, 0.32, -0.32, 0.62, -0.92, 0.16, 0.07); spike(c, 0.55, 0.0, 0.98, -0.12, 0.12, 0.06); spike(c, 0.05, 0.12, 0.42, 0.72, -0.16, 0.08); spike(c, 0.3, 0.28, 0.72, 0.62, 0.14, 0.05); spike(c, 0.02, -0.2, 0.2, -0.8, 0.12, 0.06); });
    spike(c, 0, 0.1, 0, 0.98, 0, 0.1); spike(c, 0, 0, 0, -0.62, 0, 0.09);
  },
  flames(c, k) { flame(c, k.b, 6, 1.75, k); flame(c, k.a, 7, 1.35, k); flame(c, k.l, 8, 0.75, k); },
  dragon(c, k) {
    // a long body in an S, scales, claws, a horned head
    const pt = (t) => [0.62 * Math.sin(t * 5.2 + 0.4) * (1 - 0.25 * t), -0.72 + 1.6 * t];
    for (const [col, w, o] of [[k.a, 0.36, 0], [k.b, 0.2, 0.05]]) { c.strokeStyle = col; c.lineCap = 'round'; for (let i = 0; i < 40; i++) { const t = i / 40, a = pt(t), b = pt(t + 1 / 38); c.lineWidth = w * (1 - 0.82 * t); c.beginPath(); c.moveTo(a[0] + o * 0.6, a[1]); c.lineTo(b[0] + o * 0.6, b[1]); c.stroke(); } }
    c.fillStyle = k.a; for (let i = 1; i < 24; i++) { const t = i / 24, a = pt(t), b = pt(t + 0.02), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; spike(c, a[0] - (dy / l) * -0.1 * (1 - t), a[1] + (dx / l) * -0.1 * (1 - t), a[0] + (dy / l) * 0.32 * (1 - t * 0.7), a[1] - (dx / l) * 0.32 * (1 - t * 0.7) - 0.05, 0.05, 0.05); }
    for (let i = 0; i < 22; i++) { const a = pt(i / 26); c.strokeStyle = k.d; c.lineWidth = 0.014; c.beginPath(); c.arc(a[0], a[1], 0.09 * (1 - i / 30), 0.3, 2.6); c.stroke(); }
    const h = pt(0); c.save(); c.translate(h[0] + 0.02, h[1] - 0.02); c.fillStyle = k.a;
    fill(c, k.a, 'M-.3 -.12C-.1 -.3.24 -.26.36 -.1C.5 -.04.62 .02.6 .1C.44 .14.36 .1.24 .12C.36 .18.46 .2.44 .27C.24 .34-.1 .3-.26 .14Z'); spike(c, -0.05, -0.2, -0.5, -0.36, 0.1, 0.05); spike(c, 0.05, -0.22, -0.28, -0.52, 0.1, 0.045); dot(c, k.l, 0.16, -0.07, 0.05); dot(c, k.d, 0.17, -0.07, 0.024); line(c, k.a, 0.02, 'M.5 .02C.8 -.1.8 .3.98 .16M.44 .08C.6 .4.8 .3.86 .5'); fill(c, k.l, 'M.3 .12L.34 .19L.38 .12ZM.42 .11L.45 .17L.49 .1Z'); c.restore();
    for (const [t, s] of [[0.22, 1], [0.38, -1], [0.62, 1]]) { const a = pt(t); c.fillStyle = k.a; for (let i = -1; i <= 1; i++) spike(c, a[0] + s * 0.1, a[1] + 0.03, a[0] + s * 0.42, a[1] + 0.12 + i * 0.1, 0.06 * s, 0.03); }
  },
  tiger(c, k) {
    fill(c, k.a, 'M-.78 -.62C-.74 -.92-.44 -.9-.38 -.72C-.14 -.82.14 -.82.38 -.72C.44 -.9.74 -.92.78 -.62C.9 -.2.86 .2.66 .46C.46 .78.2 .9 0 .92C-.2 .9-.46 .78-.66 .46C-.86 .2-.9 -.2-.78 -.62Z');
    fill(c, k.l, 'M-.44 .3C-.4 .1-.12 .08 0 .16C.12 .08.4 .1.44 .3C.42 .56.2 .76 0 .78C-.2 .76-.42 .56-.44 .3Z');
    c.fillStyle = k.d;
    both(c, () => { spike(c, 0.05, -0.72, 0.1, -0.34, 0.02, 0.05); spike(c, 0.28, -0.7, 0.2, -0.38, 0.05, 0.05); spike(c, 0.86, -0.2, 0.52, -0.16, 0.05, 0.06); spike(c, 0.84, 0.04, 0.54, 0.02, 0.05, 0.055); spike(c, 0.74, 0.32, 0.5, 0.2, 0.05, 0.05); spike(c, 0.56, 0.56, 0.42, 0.38, 0.03, 0.045); fill(c, k.b, 'M.16 -.12C.26 -.28.46 -.28.54 -.2C.46 -.06.28 -.02.16 -.12Z'); dot(c, k.d, 0.35, -0.16, 0.05, 0.075); line(c, k.d, 0.03, 'M.13 -.1C.26 -.3.48 -.3.57 -.2'); fill(c, k.d, 'M.6 -.6C.58 -.76.46 -.78.42 -.66Z'); line(c, k.l, 0.015, 'M.24 .3L.9 .2M.24 .36L.9 .42'); });
    fill(c, k.d, 'M-.14 .12C-.08 .06.08 .06.14 .12C.12 .24.04 .26 0 .28C-.04 .26-.12 .24-.14 .12Z'); line(c, k.d, 0.03, 'M0 .28L0 .38M-.24 .46C-.12 .48-.04 .44 0 .38C.04 .44.12 .48.24 .46');
    fill(c, k.d, 'M-.2 .48C-.06 .54.06 .54.2 .48C.16 .66.08 .7 0 .7C-.08 .7-.16 .66-.2 .48Z'); fill(c, k.l, 'M-.16 .5L-.12 .62L-.07 .52ZM.16 .5L.12 .62L.07 .52Z');
  },
  snake(c, k) {
    const pt = (t) => [0.6 * Math.sin(t * 9) * (0.5 + 0.5 * t), -0.6 + 1.45 * t];
    for (const [col, w] of [[k.d, 0.25], [k.a, 0.2]]) { c.strokeStyle = col; c.lineCap = 'round'; for (let i = 0; i < 60; i++) { const t = i / 60, a = pt(t), b = pt(t + 1 / 58); c.lineWidth = w * (1 - 0.75 * t * t); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }
    for (let i = 1; i < 30; i++) { const a = pt(i / 31); c.save(); c.translate(...a); c.rotate(Math.cos(i * 0.3) * 0.8); poly(c, [[0, -0.05], [0.05, 0], [0, 0.05], [-0.05, 0]]); c.fillStyle = k.b; c.fill(); c.restore(); }
    c.save(); c.translate(pt(0)[0], pt(0)[1] - 0.12); fill(c, k.a, 'M-.12 .14C-.24 0-.16 -.22 0 -.26C.16 -.22.24 0.12 .14Z'); dot(c, k.b, -0.08, -0.05, 0.03); dot(c, k.b, 0.08, -0.05, 0.03); line(c, k.b, 0.02, 'M0 -.26L0 -.4M0 -.4L-.06 -.5M0 -.4L.06 -.5'); c.restore();
  },
  rose(c, k) {
    line(c, k.b, 0.07, 'M0 .1C.06 .4-.04 .7.04 .98'); c.fillStyle = k.b; spike(c, 0.03, 0.42, 0.62, 0.3, -0.16, 0.1); spike(c, 0, 0.62, -0.56, 0.52, 0.16, 0.1); spike(c, 0.02, 0.75, 0.12, 0.7, 0, 0.03);
    for (const [r, n, y, col] of [[0.6, 7, -0.32, k.a], [0.44, 6, -0.34, k.a], [0.28, 5, -0.36, k.a]]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + r * 5; c.save(); c.translate(Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.5); c.rotate(a + 1.57); dot(c, col, 0, 0, r * 0.56, r * 0.46); c.strokeStyle = k.d; c.lineWidth = 0.022; c.beginPath(); c.ellipse(0, 0, r * 0.56, r * 0.46, 0, Math.PI * 1.02, TAU * 0.99); c.stroke(); c.restore(); }
    line(c, k.d, 0.026, 'M-.1 -.36C-.12 -.5.12 -.5.12 -.36C.12 -.24-.04 -.24-.03 -.33C-.02 -.4.05 -.38.05 -.35');
  },
  eagle(c, k) {
    both(c, () => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? k.b : k.a; spike(c, 0.12, -0.2 + i * 0.03, 0.98 - i * 0.075, -0.78 + i * 0.17, -0.14, 0.09); } });
    fill(c, k.a, 'M-.16 -.3C-.2 .1-.14 .34 0 .6C.14 .34.2 .1.16 -.3Z'); c.fillStyle = k.b; for (let i = -2; i <= 2; i++) spike(c, i * 0.04, 0.45, i * 0.14, 0.98, 0, 0.06);
    fill(c, k.l, 'M-.13 -.26C-.2 -.56-.06 -.7.06 -.68C.2 -.66.3 -.56.34 -.42C.24 -.48.18 -.46.14 -.4C.14 -.34.12 -.3.1 -.26Z'); dot(c, k.d, 0.07, -0.55, 0.03); line(c, k.d, 0.02, 'M-.1 -.1L0 0L.1 -.1M-.1 .06L0 .16L.1 .06');
  },
  dagger(c, k) {
    fill(c, k.a, 'M-.1 -.3L-.12 .5L0 .98L.12 .5L.1 -.3Z'); line(c, k.d, 0.025, 'M0 -.28L0 .84'); fill(c, k.b, 'M-.42 -.42C-.3 -.3.3 -.3.42 -.42C.44 -.3.36 -.22.24 -.22L-.24 -.22C-.36 -.22-.44 -.3-.42 -.42Z'); fill(c, k.d, 'M-.08 -.4L-.08 -.8L.08 -.8L.08 -.4Z'); dot(c, k.b, 0, -0.88, 0.12); line(c, k.b, 0.03, 'M-.08 -.72L.08 -.64M-.08 -.6L.08 -.52');
  },
  bat(c, k) { both(c, () => fill(c, k.a, 'M0 -.18L.06 -.34L.12 -.18C.3 -.26.6 -.44.98 -.42C.82 -.2.84 -.02.86 .2C.7 .06.56 .1.5 .3C.4 .16.26 .2.2 .42C.14 .5.06 .52 0 .6Z')); both(c, () => dot(c, k.b, 0.05, -0.1, 0.025)); },
  cat(c, k) {
    fill(c, k.a, 'M-.7 -.8L-.34 -.52C-.12 -.6.12 -.6.34 -.52L.7 -.8C.84 -.3.84 .1.64 .42C.44 .72.2 .8 0 .8C-.2 .8-.44 .72-.64 .42C-.84 .1-.84 -.3-.7 -.8Z');
    both(c, () => { fill(c, k.b, 'M.14 .02C.22 -.18.5 -.2.58 -.04C.5 .14.26 .18.14 .02Z'); dot(c, k.d, 0.36, -0.01, 0.045, 0.12); line(c, k.l, 0.02, 'M.24 .34L.92 .22M.24 .4L.92 .46'); fill(c, k.b, 'M.6 -.62L.44 -.48L.66 -.4Z'); });
    fill(c, k.b, 'M-.08 .24L.08 .24L0 .34Z'); line(c, k.l, 0.03, 'M-.2 .44C-.1 .5 0 .46 0 .36C0 .46.1 .5.2 .44');
  },
  eye(c, k) {
    fill(c, k.a, 'M-.98 0C-.5 -.62.5 -.62.98 0C.5 .56-.5 .56-.98 0Z'); dot(c, k.b, 0, -0.02, 0.36); dot(c, k.d, 0, -0.02, 0.19); dot(c, k.l, 0.1, -0.12, 0.07);
    line(c, k.d, 0.05, 'M-.98 0C-.5 -.62.5 -.62.98 0'); for (let i = 0; i < 9; i++) { const x = -0.8 + i * 0.2, y = -0.45 * Math.sqrt(Math.max(0, 1 - x * x)); line(c, k.a, 0.045, `M${x} ${y - 0.04}L${x * 1.2} ${y - 0.32}`); }
  },
  bolt(c, k) { fill(c, k.b, 'M.3 -.95L-.5 .12L-.04 .1L-.36 .98L.62 -.2L.1 -.16L.5 -.95Z'); fill(c, k.a, 'M.24 -.88L-.38 .06L.06 .04L-.2 .74L.5 -.14L.0 -.1L.38 -.88Z'); },
  dice(c, k) { c.save(); c.rotate(-0.25); c.fillStyle = k.a; c.beginPath(); c.roundRect(-0.62, -0.62, 1.24, 1.24, 0.2); c.fill(); for (const [x, y] of [[-0.32, -0.32], [0.32, 0.32], [0, 0], [-0.32, 0.32], [0.32, -0.32]]) dot(c, k.d, x, y, 0.12); c.restore(); },
  horse(c, k) { fill(c, k.a, 'M-.5 .95C-.46 .5-.3 .3-.34 .06C-.5 .1-.62 .22-.76 .16C-.86 .06-.7 -.1-.56 -.26C-.44 -.5-.3 -.66-.06 -.72L.02 -.94L.14 -.68C.5 -.5.72 -.1.72 .4C.72 .6.7 .8.66 .95Z'); c.fillStyle = k.b; for (let i = 0; i < 7; i++) spike(c, 0.1 + i * 0.08, -0.6 + i * 0.16, 0.5 + i * 0.07, -0.76 + i * 0.2, 0.08, 0.07); dot(c, k.d, -0.24, -0.34, 0.05); },
  crown(c, k) { fill(c, k.a, 'M-.8 .5L-.92 -.44L-.44 .02L0 -.72L.44 .02L.92 -.44L.8 .5Z'); fill(c, k.b, 'M-.8 .56L.8 .56L.78 .78L-.78 .78Z'); for (const [x, y] of [[-0.92, -0.5], [0, -0.8], [0.92, -0.5]]) dot(c, k.b, x, y, 0.09); for (const x of [-0.45, 0, 0.45]) dot(c, k.d, x, 0.3, 0.07); },
  racing(c, k) {
    for (let y = 0; y < 5; y++) for (let x = 0; x < 12; x++) if ((x + y) % 2) { c.fillStyle = k.a; c.fillRect(-1 + x / 6, 0.42 + y * 0.1, 1 / 6, 0.1); }
    fill(c, k.b, 'M-.98 .3C-.4 .1.2 .02.98 -.26L.98 -.12C.3 .18-.3 .26-.98 .36Z'); fill(c, k.a, 'M-.98 .2C-.4 -.02.2 -.12.98 -.42L.98 -.34C.3 -.02-.3 .14-.98 .26Z');
  },
  number(c, k) { const n = String(k.n ?? 7); c.font = '900 1.9px Impact, "Haettenschweiler", "Arial Narrow", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 0.14; c.strokeStyle = k.b; c.strokeText(n, 0, 0.06); c.fillStyle = k.a; c.fillText(n, 0, 0.06); },
  smile(c, k) { dot(c, k.a, 0, 0, 0.9); line(c, k.d, 0.07, 'M0 -.9A.9 .9 0 1 1 -.01 -.9'); dot(c, k.d, -0.28, -0.24, 0.09, 0.2); dot(c, k.d, 0.28, -0.24, 0.09, 0.2); line(c, k.d, 0.08, 'M-.52 .18C-.3 .6.3 .6.52 .18M-.6 .16L-.46 .2M.6 .16L.46 .2M.2 .46L.18 .72'); },
  '8ball'(c, k) { dot(c, k.d, 0, 0, 0.92); line(c, k.a, 0.05, 'M0 -.92A.92 .92 0 1 1 -.01 -.92'); dot(c, k.a, 0, -0.12, 0.42); c.font = '900 .62px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = k.d; c.fillText('8', 0, -0.1); dot(c, 'rgba(255,255,255,.35)', -0.42, -0.52, 0.16, 0.1, -0.7); },
  splat(c, k) { for (let i = 0; i < 26; i++) { const a = k.r() * TAU, r = Math.pow(k.r(), 0.7) * 0.9, s = 0.02 + 0.13 * Math.pow(k.r(), 2.5); dot(c, i % 4 === 3 ? k.b : k.a, Math.cos(a) * r, Math.sin(a) * r, s, s * (0.7 + 0.5 * k.r()), a); if (i % 3 === 0) { c.fillStyle = k.a; spike(c, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * (r + 0.3), Math.sin(a) * (r + 0.3), 0.04, s * 0.5); } } },
  swirl(c, k) { for (let j = 0; j < 3; j++) { c.strokeStyle = j % 2 ? k.b : k.a; c.lineCap = 'round'; const ox = [-0.4, 0.4, 0][j], oy = [-0.25, -0.05, 0.5][j], S = [0.55, 0.6, 0.42][j], s = j % 2 ? -1 : 1; for (let i = 0; i < 40; i++) { const a = i * 0.24, r = S * (1 - i / 42), b = a + 0.26; c.lineWidth = 0.13 * (1 - i / 50); c.beginPath(); c.moveTo(ox + Math.cos(a) * r * s, oy + Math.sin(a) * r); c.lineTo(ox + Math.cos(b) * r * s, oy + Math.sin(b) * r); c.stroke(); } } },
  stones(c, k) {
    // rhinestones: a heart, a crown or wings set in small glittering dots
    const n = 46, form = Math.floor(k.r() * 3);
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < n; i++) { const t = (i / n) * TAU; let x, y; if (form === 0) { x = 0.052 * 16 * Math.pow(Math.sin(t), 3); y = -0.052 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); } else if (form === 1) { const q = 0.55 + 0.35 * Math.cos(5 * t); x = Math.sin(t) * q; y = -Math.cos(t) * q; } else { x = 0.95 * Math.sin(t); y = 0.42 * Math.sin(2 * t) - 0.1; } const s = ring ? 0.68 : 1; dot(c, k.b, x * s, y * s, 0.036); dot(c, k.l, x * s - 0.008, y * s - 0.01, 0.02); }
  },
  // ---- lines and pictures for skin
  moth(c, k) {
    both(c, () => { fill(c, k.a, 'M.05 -.2C.2 -.62.6 -.86.98 -.82C1 -.5.9 -.2.62 -.02C.44 .08.2 .06.06 -.02Z'); fill(c, k.a, 'M.06 0C.3 .06.56 .1.66 .24C.7 .5.5 .74.3 .8C.24 .56.12 .3.06 .16Z');
      fill(c, k.l, 'M.2 -.26C.34 -.5.6 -.66.84 -.7C.8 -.52.7 -.36.56 -.24C.44 -.16.3 -.18.2 -.26Z'); for (let i = 0; i < 6; i++) line(c, k.a, 0.022, `M${0.24 + i * 0.09} ${-0.26 - i * 0.03}L${0.32 + i * 0.1} ${-0.46 - i * 0.035}`);
      dot(c, k.a, 0.5, -0.36, 0.1); dot(c, k.l, 0.5, -0.36, 0.055); dot(c, k.b, 0.5, -0.36, 0.03); fill(c, k.l, 'M.18 .14C.34 .16.48 .2.54 .3C.54 .46.44 .58.34 .64C.3 .46.24 .3.18 .14Z'); dot(c, k.a, 0.4, 0.34, 0.07); line(c, k.a, 0.026, 'M.04 -.42C.1 -.62.2 -.74.36 -.8');
      for (let i = 0; i < 5; i++) line(c, k.a, 0.016, `M${0.09 + i * 0.05} ${-0.55 - i * 0.055}L${0.17 + i * 0.05} ${-0.52 - i * 0.05}`); });
    fill(c, k.a, 'M0 -.46C.12 -.42.12 -.2.08 0C.1 .24.08 .5 0 .72C-.08 .5-.1 .24-.08 0C-.12 -.2-.12 -.42 0 -.46Z'); for (let i = 0; i < 5; i++) line(c, k.l, 0.022, `M-.06 ${0.08 + i * 0.1}L.06 ${0.08 + i * 0.1}`);
  },
  swallow(c, k) {
    fill(c, k.a, 'M-.1 -.12C-.3 -.4-.6 -.72-.98 -.8C-.84 -.4-.6 -.06-.3 .12C-.42 .3-.6 .6-.66 .96C-.44 .74-.2 .5-.04 .36C.04 .52.1 .72.1 .94C.24 .7.26 .44.2 .22C.4 .14.6 .02.72 -.16C.8 -.2.9 -.2.98 -.2C.92 -.3.8 -.4.68 -.4C.76 -.6.8 -.8.78 -.98C.5 -.8.2 -.5.1 -.2Z');
    fill(c, k.l, 'M.1 .02C.24 .08.46 0 .6 -.16C.5 -.2.3 -.16.1 .02Z'); dot(c, k.l, 0.72, -0.28, 0.028); for (let i = 0; i < 4; i++) line(c, k.l, 0.026, `M${-0.34 - i * 0.13} ${-0.2 - i * 0.12}L${-0.2 - i * 0.12} ${-0.36 - i * 0.09}`); if (k.b !== k.a) fill(c, k.b, 'M.3 .02C.44 .02.56 -.06.62 -.16C.52 -.14.4 -.08.3 .02Z');
  },
  flower(c, k) {
    line(c, k.a, 0.04, 'M.02 -.42C.12 -.1-.1 .3.04 .98'); for (const [y, s] of [[0.1, 1], [0.34, -1], [0.62, 1]]) { fill(c, k.a, `M0 ${y + 0.12}C${0.2 * s} ${y - 0.02} ${0.44 * s} ${y - 0.08} ${0.6 * s} ${y - 0.2}C${0.56 * s} ${y + 0.04} ${0.3 * s} ${y + 0.16} 0 ${y + 0.12}Z`); line(c, k.l, 0.018, `M${0.05 * s} ${y + 0.1}L${0.46 * s} ${y - 0.08}`); }
    for (let i = 0; i < 5; i++) { c.save(); c.translate(0.02, -0.58); c.rotate((i / 5) * TAU + 0.3); fill(c, k.b, 'M0 0C-.22 -.1-.24 -.34 0 -.42C.24 -.34.22 -.1 0 0Z'); line(c, k.a, 0.024, 'M0 0C-.22 -.1-.24 -.34 0 -.42C.24 -.34.22 -.1 0 0'); line(c, k.a, 0.014, 'M0 -.06L0 -.28'); c.restore(); } dot(c, k.a, 0.02, -0.58, 0.06);
  },
  moon(c, k) {
    fill(c, k.a, 'M.3 -.86C-.3 -.86-.76 -.46-.76 .04C-.76 .54-.3 .9.26 .86C-.12 .7-.32 .4-.32 .02C-.32 -.38-.08 -.7.3 -.86Z'); for (let i = 0; i < 9; i++) dot(c, k.l, -0.52 + 0.1 * Math.sin(i * 2.4), -0.5 + i * 0.13, 0.03);
    for (const [x, y, r] of [[0.36, -0.2, 0.2], [0.66, 0.3, 0.12], [0.2, 0.36, 0.1]]) { c.fillStyle = k.a; for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; spike(c, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 0, r * 0.2); } }
  },
  thorns(c, k) {
    line(c, k.a, 0.07, 'M-1 .1C-.7 -.24-.4 -.2-.1 .06C.2 .3.6 .26 1 -.1'); c.fillStyle = k.a; for (const [x, y, dx, dy] of [[-0.8, -0.06, -0.1, -0.34], [-0.52, -0.16, 0.08, 0.3], [-0.26, -0.06, 0.14, -0.32], [0.08, 0.17, -0.04, 0.32], [0.36, 0.22, 0.14, -0.34], [0.68, 0.14, 0.1, 0.3]]) spike(c, x, y, x + dx, y + dy, 0.03, 0.05);
  },
  waves(c, k) {
    // a net of curling lines, darker towards the edges of each cloud
    for (const [x, y, s] of [[-0.5, -0.5, 0.62], [0.46, -0.36, 0.58], [-0.36, 0.42, 0.6], [0.5, 0.52, 0.56]]) { c.globalAlpha *= 1; for (let i = 0; i < 4; i++) { const r = s * (1 - i * 0.22); c.strokeStyle = k.a; c.lineCap = 'round'; c.lineWidth = 0.085 - i * 0.012; c.beginPath(); c.arc(x, y, r, 2.4 + i * 0.35, 6.9 - i * 0.2); c.stroke(); } dot(c, k.a, x, y, s * 0.13); }
  },
  koi(c, k) {
    const pt = (t) => [0.34 * Math.sin(t * 4.1 + 0.2), -0.76 + 1.5 * t], wd = (t) => 0.3 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.86)), 0.8);
    for (const [col, g] of [[k.l, 0.06], [k.a, 0]]) { c.fillStyle = col; for (let i = 0; i <= 50; i++) { const t = i / 50, p = pt(t); c.beginPath(); c.ellipse(p[0], p[1], wd(t) + g, 0.06 + g, 0, 0, TAU); c.fill(); } }
    for (let i = 5; i < 44; i++) for (let j = -2; j <= 2; j++) { const t = i / 50, p = pt(t), w = wd(t) * 0.36; if (i % 3 !== ((j + 4) % 2) * 1) continue; c.strokeStyle = k.b; c.lineWidth = 0.02; c.beginPath(); c.arc(p[0] + j * w, p[1], w * 0.6, 0.2, 2.9); c.stroke(); }
    const e = pt(1), h = pt(0); c.fillStyle = k.a; spike(c, e[0], e[1] - 0.04, e[0] - 0.4, e[1] + 0.3, 0.12, 0.09); spike(c, e[0], e[1] - 0.04, e[0] + 0.3, e[1] + 0.34, -0.12, 0.09); for (const s of [1, -1]) { spike(c, h[0] + s * 0.18, h[1] + 0.36, h[0] + s * 0.66, h[1] + 0.52, s * 0.1, 0.09); dot(c, k.l, h[0] + s * 0.11, h[1] + 0.08, 0.05); dot(c, k.d, h[0] + s * 0.11, h[1] + 0.08, 0.026); line(c, k.a, 0.022, `M${h[0] + s * 0.06} ${h[1] - 0.04}C${h[0] + s * 0.2} ${h[1] - 0.14} ${h[0] + s * 0.3} ${h[1] - 0.1} ${h[0] + s * 0.34} ${h[1] - 0.02}`); }
  },
  // a line of handwriting that nobody else can read
  script(c, k) {
    c.strokeStyle = k.a; c.lineCap = c.lineJoin = 'round'; let x = -0.95; c.beginPath(); c.moveTo(x, 0.06); for (let i = 0; i < 9; i++) { const w = 0.12 + 0.09 * k.r(), h = i % 4 === 1 ? 0.42 : 0.16 + 0.1 * k.r(), d = i % 5 === 3 ? 0.36 : 0.06; c.bezierCurveTo(x + w * 0.6, 0.06 - h * 0.4, x + w * 1.2, 0.06 - h, x + w * 0.6, 0.06 - h); c.bezierCurveTo(x + w * 0.1, 0.06 - h, x + w * 0.2, d, x + w, 0.06); x += w; } c.lineTo(Math.min(0.98, x + 0.16), -0.02); c.lineWidth = 0.05; c.stroke(); line(c, k.a, 0.03, 'M-.7 .28C-.2 .2.3 .24.8 .16');
  },
  dots(c, k) { for (let i = 0; i < 5; i++) dot(c, k.a, 0, -0.8 + i * 0.4, 0.13 - 0.015 * Math.abs(i - 2)); },
  photo(c, k) {
    // a grainy halftone picture: a figure with long hair in front of lights
    c.save(); c.beginPath(); c.rect(-0.86, -0.95, 1.72, 1.9); c.clip(); c.fillStyle = k.b; c.fillRect(-1, -1, 2, 2);
    const g = c.createRadialGradient(-0.2, -0.3, 0.1, 0, 0, 1.3); g.addColorStop(0, k.l); g.addColorStop(0.5, k.a); g.addColorStop(1, k.d); c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
    for (let i = 0; i < 9; i++) dot(c, 'rgba(255,255,255,.35)', -0.8 + k.r() * 1.6, -0.8 + k.r() * 1.2, 0.05 + 0.09 * k.r());
    fill(c, k.d, 'M-.62 .98C-.6 .5-.42 .36-.2 .3C-.44 .1-.42 -.6 0 -.68C.42 -.6.46 .1.24 .3C.46 .36.62 .5.66 .98Z'); fill(c, k.l, 'M-.16 .16C-.24 -.1-.2 -.36 0 -.4C.2 -.36.22 -.1.14 .16C.08 .26-.08 .26-.16 .16Z'); fill(c, k.d, 'M-.24 -.12C-.2 -.42.18 -.46.24 -.12C.12 -.26-.1 -.28-.24 -.12Z'); both(c, () => dot(c, k.d, 0.075, -0.04, 0.045, 0.022));
    c.fillStyle = k.d; c.globalAlpha = 0.28; for (let y = -0.95; y < 0.95; y += 0.05) c.fillRect(-0.9, y, 1.8, 0.02);
    c.restore();
  },
};
export { spike, starPts, poly, dot, line, fill, both };
