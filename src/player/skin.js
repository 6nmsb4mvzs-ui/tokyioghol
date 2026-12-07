// Painted texture atlas for the player character. PS2-era style: most of the shading,
// folds, stitching and print detail live in the texture, not the geometry.
// One 2048² colour atlas (alpha used for hair tips) + a quarter-size roughness/metal map
// (G = roughness, B = metalness, as three.js reads them).
import * as THREE from 'three';
import { headPoint, headAFromU, headUFromX, hairline, HEAD_V0, HEAD_V1 } from './rig.js';

export const ATLAS = 2048;
// atlas regions: x, y, w, h in canvas pixels (top-left origin)
export const REG = {
  HEAD: [0, 0, 1024, 512], HAIR: [1024, 0, 1024, 512],
  TEE: [0, 512, 1024, 512], ARM: [1024, 512, 512, 512], HOOD: [1536, 512, 512, 384], WRAP: [1536, 896, 512, 128],
  LEGL: [0, 1024, 512, 1024], LEGR: [512, 1024, 512, 1024],
  PELV: [1024, 1024, 768, 256], DECKB: [1792, 1024, 128, 512], DECKT: [1920, 1024, 128, 512],
  BELT: [1024, 1280, 768, 48], SHOE: [1024, 1328, 512, 192], SOLE: [1536, 1328, 256, 48], DECKW: [1536, 1376, 256, 16],
  PAL: [1536, 1392, 256, 128], HANDL: [1024, 1520, 256, 128], HANDR: [1280, 1520, 256, 128], NECK: [1536, 1520, 256, 128],
  BAGW: [1792, 1536, 256, 128], STRAP: [1792, 1664, 256, 64], CHAIN: [1792, 1728, 256, 32], BRAC: [1792, 1760, 256, 64],
  CAN1: [1024, 1648, 256, 128], CAN2: [1280, 1648, 256, 128], BAGF: [1536, 1648, 256, 256],
  KNOT: [1024, 1776, 256, 128], BAGB: [1280, 1776, 256, 128],
};
// vertical model-space spans (y bottom, y top) that the tube regions map onto
export const SPAN = {
  tee: [0.976, 1.447], arm: [0.864, 1.432], hand: [0.705, 0.868], neck: [1.415, 1.535],
  pelv: [0.757, 0.992], leg: [0.03, 0.93], belt: [0.93, 0.968], wrap: [0.858, 0.917], knot: [0.733, 0.93],
};
// flat swatches for small parts: colour, roughness, metalness
export const PAL = [
  ['#d9dbe0', 0.28, 1], ['#a7abb2', 0.4, 1], ['#5c6067', 0.45, 1], ['#efe5c8', 0.45, 0],
  ['#ee78ad', 0.35, 0], ['#f1f1ec', 0.4, 0], ['#161618', 0.5, 0], ['#2b2b2e', 0.6, 0],
  ['#b9a0e8', 0.35, 0], ['#3a6fe0', 0.35, 0], ['#c9a24e', 0.35, 1], ['#e8e8e4', 0.9, 0],
  ['#2a1d18', 0.6, 0], ['#6f3a2a', 0.55, 0], ['#8a8f99', 0.5, 0], ['#d6d8dc', 0.15, 0],
];
export const PAL_I = { silver: 0, satin: 1, gun: 2, wheel: 3, pink: 4, white: 5, black: 6, dark: 7, lilac: 8, blue: 9, brass: 10, cotton: 11 };
export function palUV(k) {
  const R = REG.PAL, x = R[0] + (k % 16) * 16 + 8, y = R[1] + Math.floor(k / 16) * 16 + 8;
  return [x / ATLAS, 1 - y / ATLAS];
}

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const lum = (c) => (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
const gauss = (v, s) => Math.exp(-((v / s) ** 2));
const wrapD = (u, c) => { const d = Math.abs(u - c); return Math.min(d, 1 - d); };

function hash(x, y = 0, s = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s, o = 3) {
  let t = 0, a = 0.5, f = 1, n = 0;
  for (let i = 0; i < o; i++) { t += a * vnoise(x * f, y * f, s + i * 17); n += a; f *= 2.03; a *= 0.5; }
  return t / n;
}

// run a per-pixel shader over a region: fn(px, py, u, yy) → [r,g,b] or [r,g,b,a]
function pass(ctx, R, fn) {
  const [x0, y0, w, h] = R;
  const img = ctx.getImageData(x0, y0, w, h), d = img.data;
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const c = fn(px, py, (px + 0.5) / w, (py + 0.5) / h);
      const i = (py * w + px) * 4;
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = c.length > 3 ? c[3] : 255;
    }
  }
  ctx.putImageData(img, x0, y0);
}
const at = (R, u, yy) => [R[0] + u * R[2], R[1] + yy * R[3]];
function stitch(ctx, pts, color = 'rgba(200,150,80,0.85)', w = 1.4, dash = [4, 3]) {
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.setLineDash(dash); ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke(); ctx.restore();
}
function clipR(ctx, R) { ctx.save(); ctx.beginPath(); ctx.rect(R[0], R[1], R[2], R[3]); ctx.clip(); }

// ---------------------------------------------------------------- head + face
// local linear map from face metres (x, y) to the head texture around (x0, y0)
function faceAt(ctx, x0, y0, k = 1) {
  const R = REG.HEAD, e = 1e-4;
  const u0 = headUFromX(x0, y0), dudx = (headUFromX(x0 + e, y0) - headUFromX(x0 - e, y0)) / (2 * e);
  const sx = R[2] * dudx, sy = R[3] / (HEAD_V1 - HEAD_V0);
  const X = R[0] + u0 * R[2], Y = R[1] + (1 - (y0 - HEAD_V0) / (HEAD_V1 - HEAD_V0)) * R[3];
  ctx.setTransform(sx * k, 0, 0, -sy * k, (X - sx * x0) * k, (Y + sy * y0) * k);
}
function blob(ctx, x, y, r, col, ry = r) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / r);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore();
}
const g2 = (dx, sx, dy, sy) => Math.exp(-((dx / sx) ** 2) - ((dy / sy) ** 2));

const SKIN = [236, 194, 165], HAIRC = [24, 17, 14];
function paintHead(ctx) {
  const R = REG.HEAD;
  pass(ctx, R, (px, py, u, yy) => {
    const y = HEAD_V0 + (1 - yy) * (HEAD_V1 - HEAD_V0);
    const a = headAFromU(u, y), x = headPoint(a, y)[0], A = Math.abs(a), ax = Math.abs(x);
    let k = 1 - 0.12 * sstep(0.75, 1.7, A);
    k *= 1 - 0.24 * sstep(1.565, 1.528, y) * sstep(0.35, 1.1, A);
    k *= 1 - 0.06 * sstep(1.55, 1.525, y) * (1 - sstep(0.35, 1.1, A));
    k *= 1 - 0.08 * g2(ax - 0.06, 0.014, y - 1.574, 0.02);
    k *= 1 - 0.2 * sstep(1.634, 1.66, y) * (1 - sstep(0.4, 1.2, A));
    k *= 1 + 0.035 * g2(x, 0.012, y - 1.612, 0.02) + 0.03 * g2(ax - 0.04, 0.02, y - 1.605, 0.012);
    k *= 1 + (fbm(px * 0.06, py * 0.06, 3, 2) - 0.5) * 0.04;
    let c = mul(SKIN, k);
    c = mix(c, [230, 124, 122], 0.38 * g2(ax - 0.044, 0.016, y - 1.594, 0.012));
    c = mix(c, [226, 146, 136], 0.2 * g2(x, 0.008, y - 1.601, 0.006));
    c = mix(c, [214, 150, 134], 0.25 * g2(ax - 0.033, 0.017, y - 1.628, 0.009));
    const hl = hairline(a);
    c = mix(c, mul(HAIRC, 1 + (vnoise(px * 0.6, py * 0.05, 4) - 0.5) * 0.6), sstep(hl - 0.012, hl + 0.006, y));
    return c;
  });
  for (const sd of [-1, 1]) {
    const ex = 0.033 * sd, ey = 1.621, inner = ex - 0.0155 * sd, outer = ex + 0.0155 * sd;
    faceAt(ctx, ex, ey);
    blob(ctx, ex + 0.003 * sd, ey + 0.006, 0.021, 'rgba(150,88,92,0.32)', 0.011);
    blob(ctx, ex, ey - 0.0075, 0.014, 'rgba(150,100,90,0.16)', 0.004);
    const top = (dx) => ctx.bezierCurveTo(inner + 0.006 * sd, ey + 0.0088 + dx, outer - 0.009 * sd, ey + 0.0098 + dx, outer, ey + 0.0024);
    const path = () => {
      ctx.beginPath(); ctx.moveTo(inner, ey); top(0);
      ctx.bezierCurveTo(outer - 0.005 * sd, ey - 0.0042, inner + 0.008 * sd, ey - 0.0058, inner, ey); ctx.closePath();
    };
    path(); ctx.fillStyle = '#f2ece7'; ctx.fill();
    ctx.save(); path(); ctx.clip();
    const ix = ex + 0.0005 * sd, iy = ey + 0.0006;
    let g = ctx.createRadialGradient(ix, iy - 0.0018, 0.0006, ix, iy, 0.0074);
    g.addColorStop(0, '#8a5a3a'); g.addColorStop(0.5, '#4f2f1d'); g.addColorStop(0.85, '#2a170d'); g.addColorStop(1, '#120a06');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ix, iy, 0.0074, 0, TAU); ctx.fill();
    ctx.fillStyle = '#080504'; ctx.beginPath(); ctx.arc(ix, iy, 0.0031, 0, TAU); ctx.fill();
    g = ctx.createLinearGradient(0, ey + 0.0095, 0, ey + 0.001);
    g.addColorStop(0, 'rgba(60,32,26,0.75)'); g.addColorStop(1, 'rgba(60,32,26,0)');
    ctx.fillStyle = g; ctx.fillRect(Math.min(inner, outer) - 0.002, ey, 0.035, 0.012);
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(ix - 0.0023, iy + 0.0024, 0.0015, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(ix + 0.002, iy - 0.002, 0.0007, 0, TAU); ctx.fill();
    ctx.restore();
    // heavy upper liner with a small upturned wing
    ctx.beginPath(); ctx.moveTo(inner - 0.0005 * sd, ey + 0.0003);
    ctx.bezierCurveTo(inner + 0.006 * sd, ey + 0.0094, outer - 0.009 * sd, ey + 0.0106, outer + 0.0052 * sd, ey + 0.0062);
    ctx.bezierCurveTo(outer - 0.002 * sd, ey + 0.0044, outer - 0.009 * sd, ey + 0.0081, inner + 0.006 * sd, ey + 0.0076);
    ctx.closePath(); ctx.fillStyle = '#140a08'; ctx.fill();
    ctx.strokeStyle = '#140a08'; ctx.lineWidth = 0.0007; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const t = 0.3 + i * 0.095, lx = inner + (outer - inner) * t, ly = ey + 0.0098 - Math.abs(t - 0.5) * 0.006;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 0.0022 * sd * t, ly + 0.0026 - t * 0.0006); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(70,40,34,0.6)'; ctx.lineWidth = 0.0008;
    ctx.beginPath(); ctx.moveTo(inner + 0.004 * sd, ey - 0.0034);
    ctx.bezierCurveTo(inner + 0.01 * sd, ey - 0.006, outer - 0.005 * sd, ey - 0.0045, outer + 0.001 * sd, ey + 0.0018); ctx.stroke();
    blob(ctx, inner + 0.0012 * sd, ey - 0.0004, 0.0016, 'rgba(210,120,120,0.7)');
    ctx.strokeStyle = 'rgba(120,70,62,0.55)'; ctx.lineWidth = 0.0008;
    ctx.beginPath(); ctx.moveTo(inner + 0.003 * sd, ey + 0.0108);
    ctx.bezierCurveTo(inner + 0.009 * sd, ey + 0.0138, outer - 0.006 * sd, ey + 0.0138, outer - 0.0005 * sd, ey + 0.0096); ctx.stroke();
    // brows: fairly straight, soft and dark
    faceAt(ctx, 0.033 * sd, 1.649);
    ctx.beginPath();
    ctx.moveTo(0.0125 * sd, 1.6455);
    ctx.bezierCurveTo(0.025 * sd, 1.6478, 0.04 * sd, 1.6492, 0.054 * sd, 1.6462);
    ctx.bezierCurveTo(0.041 * sd, 1.6512, 0.026 * sd, 1.6512, 0.0128 * sd, 1.6496);
    ctx.closePath(); ctx.fillStyle = 'rgba(46,31,24,0.92)'; ctx.fill();
    ctx.strokeStyle = 'rgba(30,20,15,0.55)'; ctx.lineWidth = 0.0005;
    for (let i = 0; i < 18; i++) {
      const t = i / 17, bx = (0.013 + t * 0.039) * sd, by = 1.6462 + 0.0028 * Math.sin(t * Math.PI * 0.85);
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 0.0035 * sd, by + 0.0014 - t * 0.001); ctx.stroke();
    }
  }
  // nose: kept soft, a little shade on one side and a highlight on the tip
  faceAt(ctx, 0, 1.61);
  for (let i = 0; i < 5; i++) blob(ctx, 0.0068, 1.627 - i * 0.0058, 0.0034, 'rgba(165,100,86,0.12)');
  blob(ctx, 0, 1.5915, 0.009, 'rgba(160,92,82,0.3)', 0.0021);
  for (const sd of [-1, 1]) { ctx.fillStyle = 'rgba(122,66,58,0.62)'; ctx.beginPath(); ctx.ellipse(sd * 0.0056, 1.5937, 0.0022, 0.0011, sd * 0.35, 0, TAU); ctx.fill(); }
  blob(ctx, -0.001, 1.6015, 0.0036, 'rgba(255,238,226,0.4)');
  blob(ctx, -0.0012, 1.618, 0.0022, 'rgba(255,238,226,0.2)', 0.011);
  for (const sd of [-1, 1]) blob(ctx, sd * 0.0045, 1.5845, 0.0016, 'rgba(160,100,88,0.15)', 0.005);
  // mouth: full lips in a berry rose with a gloss highlight
  faceAt(ctx, 0, 1.574);
  const lipLine = () => { ctx.bezierCurveTo(0.011, 1.5734, 0.004, 1.573, 0, 1.5732); ctx.bezierCurveTo(-0.004, 1.573, -0.011, 1.5734, -0.0215, 1.5745); };
  ctx.beginPath(); ctx.moveTo(-0.0215, 1.5745);
  ctx.bezierCurveTo(-0.014, 1.5765, -0.009, 1.5792, -0.0056, 1.5792);
  ctx.bezierCurveTo(-0.0028, 1.5792, -0.0012, 1.5779, 0, 1.5779);
  ctx.bezierCurveTo(0.0012, 1.5779, 0.0028, 1.5792, 0.0056, 1.5792);
  ctx.bezierCurveTo(0.009, 1.5792, 0.014, 1.5765, 0.0215, 1.5745);
  lipLine();
  let gl = ctx.createLinearGradient(0, 1.5792, 0, 1.5732);
  gl.addColorStop(0, '#b65866'); gl.addColorStop(1, '#94404f');
  ctx.fillStyle = gl; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0.0215, 1.5745); lipLine();
  ctx.bezierCurveTo(-0.016, 1.569, -0.008, 1.5668, 0, 1.5668);
  ctx.bezierCurveTo(0.008, 1.5668, 0.016, 1.569, 0.0215, 1.5745);
  gl = ctx.createLinearGradient(0, 1.5732, 0, 1.5668);
  gl.addColorStop(0, '#9c4654'); gl.addColorStop(0.5, '#c46a76'); gl.addColorStop(1, '#ad5865');
  ctx.fillStyle = gl; ctx.fill();
  blob(ctx, 0.0015, 1.5702, 0.0065, 'rgba(255,236,238,0.55)', 0.0013);
  blob(ctx, -0.004, 1.5778, 0.003, 'rgba(255,236,238,0.25)', 0.0007);
  ctx.strokeStyle = '#5c2230'; ctx.lineWidth = 0.0008;
  ctx.beginPath(); ctx.moveTo(-0.0215, 1.5745); ctx.bezierCurveTo(-0.011, 1.5734, -0.004, 1.573, 0, 1.5732); ctx.bezierCurveTo(0.004, 1.573, 0.011, 1.5734, 0.0215, 1.5745); ctx.stroke();
  for (const sd of [-1, 1]) blob(ctx, sd * 0.0222, 1.5748, 0.0024, 'rgba(120,64,58,0.45)');
  blob(ctx, 0, 1.5652, 0.011, 'rgba(160,98,86,0.22)', 0.0018);
  blob(ctx, 0, 1.5385, 0.01, 'rgba(255,238,226,0.2)', 0.006);
  ctx.fillStyle = '#5a3a30'; ctx.beginPath(); ctx.arc(0.029, 1.603, 0.0007, 0, TAU); ctx.fill();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// ---------------------------------------------------------------- hair
function paintHair(ctx) {
  const R = REG.HAIR;
  pass(ctx, R, (px, py, u, s) => {
    const a = (u - 0.5) * TAU, A = Math.abs(a);
    const strand = fbm(px * 0.45, py * 0.012, 11, 3), fine = vnoise(px * 1.1, py * 0.03, 12);
    const sm = sstep(0.05, 0.3, s);
    let c = mix([16, 11, 9], [62, 45, 35], (strand * 0.75 + fine * 0.25) * (0.35 + 0.65 * sm) + 0.3 * (1 - sm));
    const sheen = Math.exp(-(((s - 0.4) / 0.07) ** 2)) * (0.45 + 0.55 * strand) + 0.5 * Math.exp(-(((s - 0.15) / 0.05) ** 2)) * strand;
    c = mix(c, [118, 92, 74], sheen * 0.5);
    // honey-blonde face-framing pieces with dark roots, plus a few lighter strands in the lengths
    const fr = sstep(0.5, 0.62, A) * (1 - sstep(0.98, 1.12, A));
    const bl = clamp01(fr * sstep(0.22, 0.42, s) * (0.62 + 0.38 * vnoise(px * 0.25, 1, 13))
      + (hash(Math.floor(px / 5), 7) < 0.07 ? 0.75 : 0) * sstep(0.42, 0.78, s));
    c = mix(c, mix([160, 120, 76], [228, 194, 142], strand * 0.7 + fine * 0.3), bl);
    c = mul(c, 1 - 0.2 * sstep(0.86, 1.0, s));
    // side parting
    if (s < 0.2) c = mix(c, [176, 140, 118], 0.55 * gauss(u - 0.444, 0.0025) * (1 - s / 0.2));
    // alpha: pointed clumps at the tips with gaps between strands
    let alpha = 255;
    const bang = A < 0.56;
    const cw = bang ? 7 : 10;
    const fx = px / cw, ci = Math.floor(fx), d = Math.abs((fx - ci) * 2 - 1);
    const end = 1 - 0.01 - (bang ? 0.05 : 0.06) * hash(ci, 1, bang ? 5 : 6);
    const cut = end - (bang ? 0.09 : 0.08) * Math.pow(d, 1.3);
    if (s > cut) alpha = 0;
    else if (s > 0.74 && vnoise(px * 1.6, py * 0.02, 14) < 0.32 * sstep(0.76, 1.0, s)) alpha = 0;
    return [c[0], c[1], c[2], alpha];
  });
}

// ---------------------------------------------------------------- cotton tee + sleeves
function cotton(px, py, u, yy, base) {
  const n = fbm(px * 0.012, py * 0.012, 21, 3);
  let k = 0.86 + 0.28 * n + (hash(px, py, 5) - 0.5) * 0.06;
  k *= 1 + 0.15 * Math.sin(u * TAU * 7 + fbm(px * 0.006, py * 0.004, 22, 2) * 7 + yy * 3) * sstep(0.45, 1, yy);
  return mul(base, k);
}
const TEE_C = [28, 28, 31];
function paintTee(ctx) {
  const R = REG.TEE;
  pass(ctx, R, (px, py, u, yy) => {
    let c = cotton(px, py, u, yy, TEE_C);
    const side = Math.min(wrapD(u, 0.25), wrapD(u, 0.75));
    c = mul(c, 1 + 0.14 * Math.sin(side * 70 - yy * 16) * sstep(0.12, 0.0, side) * sstep(0.1, 0.4, yy) * (1 - sstep(0.5, 0.8, yy)));
    c = mul(c, 1 - 0.3 * sstep(0.004, 0, side));
    if (yy < 0.03) c = mul(c, px % 3 === 0 ? 0.78 : 1.06);
    else if (yy < 0.038) c = mul(c, 0.7);
    if (yy > 0.955) c = mul(c, 0.84);
    return c;
  });
  stitch(ctx, [at(R, 0, 0.966), at(R, 1, 0.966)], 'rgba(80,80,86,0.9)', 1.3);
  stitch(ctx, [at(R, 0, 0.045), at(R, 1, 0.045)], 'rgba(80,80,86,0.9)', 1.3);
  // front print: invented band-style graphic, cracked from washing
  const G = document.createElement('canvas'); G.width = 240; G.height = 270;
  const g = G.getContext('2d');
  g.fillStyle = g.strokeStyle = '#ece8de';
  g.lineWidth = 6; g.beginPath(); g.arc(120, 150, 74, 0, TAU); g.stroke();
  g.beginPath(); g.arc(120, 150, 64, 0, TAU); g.fill();
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(142, 140, 60, 0, TAU); g.fill();
  g.globalCompositeOperation = 'source-over';
  const wing = (sx, top) => {
    g.beginPath(); g.moveTo(120, 150);
    if (top) g.bezierCurveTo(120 + sx * 30, 90, 120 + sx * 100, 80, 120 + sx * 96, 128);
    else g.bezierCurveTo(120 + sx * 70, 150, 120 + sx * 80, 196, 120 + sx * 40, 208);
    g.bezierCurveTo(120 + sx * (top ? 80 : 20), top ? 150 : 200, 120 + sx * 20, top ? 158 : 170, 120, 150);
    g.closePath();
  };
  for (const sx of [-1, 1]) for (const top of [true, false]) {
    wing(sx, top); g.globalCompositeOperation = 'destination-out'; g.fill();
    g.globalCompositeOperation = 'source-over'; g.lineWidth = 4; g.stroke();
    g.lineWidth = 2.5;
    g.beginPath(); g.arc(120 + sx * (top ? 62 : 40), top ? 118 : 182, top ? 12 : 8, 0, TAU); g.stroke();
    g.beginPath(); g.arc(120 + sx * (top ? 62 : 40), top ? 118 : 182, top ? 4 : 3, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(120 + sx * 8, 148); g.quadraticCurveTo(120 + sx * 50, top ? 120 : 170, 120 + sx * (top ? 88 : 52), top ? 112 : 196); g.stroke();
  }
  g.beginPath(); g.ellipse(120, 160, 7, 34, 0, 0, TAU); g.fill();
  g.lineWidth = 2.5;
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(120 + sx * 3, 128); g.quadraticCurveTo(120 + sx * 14, 100, 120 + sx * 30, 96); g.stroke(); }
  g.font = 'bold 30px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const word = 'NEON MOTHS';
  for (let i = 0; i < word.length; i++) {
    const ang = (i - (word.length - 1) / 2) * 0.17;
    g.save(); g.translate(120 + Math.sin(ang) * 112, 152 - Math.cos(ang) * 112); g.rotate(ang); g.fillText(word[i], 0, 0); g.restore();
  }
  g.font = 'bold 15px "Hiragino Sans", "Noto Sans JP", sans-serif';
  g.fillText('TOKYO · 夜の街 · 1999', 120, 252);
  const id = g.getImageData(0, 0, 240, 270), dd = id.data;
  for (let y = 0; y < 270; y++) for (let x = 0; x < 240; x++) {
    const i = (y * 240 + x) * 4;
    const crack = vnoise(x * 0.16, y * 0.16, 31) > 0.3 && vnoise(x * 0.5, y * 0.05, 32) > 0.12 ? 1 : 0.15;
    dd[i + 3] *= crack * (0.82 + 0.18 * hash(x, y, 33));
  }
  g.putImageData(id, 0, 0);
  ctx.globalAlpha = 0.92;
  ctx.drawImage(G, R[0] + R[2] * 0.5 - 115, R[1] + 118, 230, 258);
  ctx.globalAlpha = 1;
}

function paintArm(ctx) {
  const R = REG.ARM, [y0, y1] = SPAN.arm;
  const Y = (y) => (y1 - y) / (y1 - y0);
  const hem = Y(1.155), elbow = Y(1.1);
  pass(ctx, R, (px, py, u, yy) => {
    if (yy < hem) {
      let c = cotton(px, py, u, yy, TEE_C);
      if (yy > hem - 0.03) c = mul(c, 0.82);
      return c;
    }
    const n = fbm(px * 0.02, py * 0.02, 41, 3);
    let k = 0.9 + 0.12 * n + (hash(px, py, 42) - 0.5) * 0.04;
    k *= 1 - 0.28 * sstep(hem + 0.035, hem, yy);
    const bunch = sstep(0.68, 0.82, yy) * (1 - sstep(0.94, 0.96, yy));
    k *= 1 - 0.13 * Math.max(0, Math.sin(py * 0.32 + fbm(px * 0.03, py * 0.01, 43, 2) * 7)) * bunch;
    k *= 1 - 0.16 * Math.max(0, Math.sin(py * 0.5 + px * 0.05)) * gauss(wrapD(u, 0), 0.12) * gauss(yy - elbow, 0.04);
    if (yy > 0.955) k *= px % 4 < 2 ? 0.86 : 0.95;
    return mul([234, 232, 226], k);
  });
  stitch(ctx, [at(R, 0, hem - 0.018), at(R, 1, hem - 0.018)], 'rgba(80,80,86,0.9)', 1.4);
}

function paintHand(ctx, R, back) {
  pass(ctx, R, (px, py, u, yy) => {
    let k = 1 + (fbm(px * 0.08, py * 0.08, 51, 2) - 0.5) * 0.06;
    k *= 1 - 0.06 * sstep(0.85, 1, yy);
    let c = mul([232, 192, 165], k);
    c = mix(c, [222, 150, 138], 0.25 * sstep(0.85, 1, yy));
    return c;
  });
  const palm = back < 0.5 ? back + 0.5 : back - 0.5;
  ctx.lineCap = 'round';
  for (const face of [back, palm]) {
    for (const o of [-0.125, 0, 0.125]) {
      ctx.strokeStyle = 'rgba(130,78,64,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(...at(R, face + o, 0.62)); ctx.lineTo(...at(R, face + o, 1)); ctx.stroke();
    }
  }
  for (const o of [-0.1875, -0.0625, 0.0625, 0.1875]) {
    ctx.strokeStyle = 'rgba(150,95,80,0.4)'; ctx.lineWidth = 1.2;
    for (const yy of [0.63, 0.8]) { ctx.beginPath(); ctx.moveTo(...at(R, back + o - 0.03, yy)); ctx.lineTo(...at(R, back + o + 0.03, yy)); ctx.stroke(); }
    const [nx, ny] = at(R, back + o, 0.94);
    ctx.fillStyle = '#16121a'; ctx.beginPath(); ctx.ellipse(nx, ny, 9, 5.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(nx - 4, ny - 3, 3, 2);
    if (hash(o * 100, 9) > 0.5) { ctx.fillStyle = '#d8b4a4'; ctx.fillRect(nx + 2, ny + 1, 4, 3); }
  }
  ctx.strokeStyle = 'rgba(150,90,78,0.35)'; ctx.lineWidth = 1.5;
  for (const t of [0.3, 0.45]) { ctx.beginPath(); ctx.moveTo(...at(R, palm - 0.18, t)); ctx.quadraticCurveTo(...at(R, palm, t + 0.12), ...at(R, palm + 0.18, t + 0.05)); ctx.stroke(); }
}

function paintNeck(ctx) {
  pass(ctx, REG.NECK, (px, py, u, yy) => {
    let k = 1 - 0.22 * sstep(0.35, 0, yy) * (0.6 + 0.4 * Math.cos((u - 0.5) * TAU)) - 0.06 * (1 - Math.cos((u - 0.5) * TAU)) * 0.5;
    k *= 1 + (fbm(px * 0.08, py * 0.08, 52, 2) - 0.5) * 0.05;
    const c = mul([230, 192, 165], k);
    return mix(c, HAIRC, 0.8 * sstep(0.25, 0.0, yy) * sstep(0.6, 1, Math.abs(u - 0.5) * 2));
  });
}

// ---------------------------------------------------------------- denim
function denim(px, py, seed) {
  const tw = Math.sin((px + py) * 2.1) * 0.5 + 0.5;
  const n = fbm(px * 0.015, py * 0.004, seed, 3);
  const slub = vnoise(px * 0.05, py * 0.7, seed + 1);
  const sp = hash(px, py, seed + 2);
  const k = 0.84 + 0.3 * n + 0.08 * (slub - 0.5) + 0.08 * (tw - 0.5) + 0.06 * (sp - 0.5);
  return mix([80 * k, 106 * k, 144 * k], [202, 210, 220], sp > 0.84 ? 0.22 * tw : 0);
}
function paintLeg(ctx, R, sd, seed) {
  const uOut = sd < 0 ? 0.25 : 0.75, uIn = sd < 0 ? 0.75 : 0.25;
  pass(ctx, R, (px, py, u, yy) => {
    let c = denim(px, py, seed);
    let L = 0.24 * Math.exp(-((wrapD(u, 0.5) / 0.13) ** 2) - ((yy - 0.22) / 0.16) ** 2);
    L += 0.14 * Math.exp(-((wrapD(u, 0.5) / 0.1) ** 2) - ((yy - 0.48) / 0.05) ** 2);
    const wz = gauss(wrapD(u, sd < 0 ? 0.63 : 0.37), 0.08) * sstep(0.15, 0.02, yy);
    L += 0.3 * wz * sstep(0.55, 0.95, Math.sin((u * 26 * sd + yy * 30) * 2.2) * 0.5 + 0.5);
    const hc = Math.exp(-((wrapD(u, 0) / 0.09) ** 2) - ((yy - 0.47) / 0.04) ** 2);
    L += 0.25 * hc * sstep(0.55, 0.9, Math.sin(yy * 260 + Math.sin(u * 40) * 2) * 0.5 + 0.5);
    L += 0.12 * sstep(0.008, 0.0, Math.min(wrapD(u, uOut), wrapD(u, uIn)) - 0.006);
    c = mul(c, 1 + sstep(0.8, 0.9, yy) * 0.15 * Math.sin(yy * 150 + fbm(px * 0.02, 0, seed + 5, 2) * 6));
    c = mix(c, [192, 206, 222], clamp01(L));
    c = mul(c, 1 - 0.32 * sstep(0.005, 0, wrapD(u, uOut)) - 0.32 * sstep(0.005, 0, wrapD(u, uIn)));
    // rust-red paint fade from the knees down
    const pn = fbm(px * 0.008, py * 0.006, seed + 9, 4);
    const amt = sstep(0.42, 0.95, yy + (pn - 0.5) * 0.5) * (0.5 + 0.5 * fbm(px * 0.03, py * 0.03, seed + 11, 2));
    const l = 0.5 + lum(c);
    c = mix(c, [182 * l, 64 * l, 44 * l], clamp01(amt * 1.15) * 0.88);
    if (yy > 0.968) c = mul(c, 0.78);
    return c;
  });
  for (const uu of [uOut, uIn]) for (const o of [-0.012, 0.012]) stitch(ctx, [at(R, uu + o, 0), at(R, uu + o, 0.97)], 'rgba(205,150,80,0.75)', 1.4);
  stitch(ctx, [at(R, 0, 0.962), at(R, 1, 0.962)], 'rgba(205,150,80,0.75)', 1.4);
  for (let i = 0; i < 140; i++) {
    const u = hash(i, 1, seed), yy = 0.38 + 0.6 * Math.pow(hash(i, 2, seed), 0.7), r = 1 + 3.5 * Math.pow(hash(i, 3, seed), 3);
    ctx.fillStyle = hash(i, 4, seed) < 0.7 ? 'rgba(170,56,38,0.85)' : 'rgba(110,34,28,0.8)';
    const [x, y] = at(R, u, yy);
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    if (r > 3) { ctx.fillRect(x - 1, y, 2, 8 + 20 * hash(i, 5, seed)); }
  }
  for (let x = 0; x < R[2]; x += 2) {
    const h = 2 + 6 * hash(x, 7, seed);
    ctx.fillStyle = 'rgba(200,205,212,0.55)'; ctx.fillRect(R[0] + x, R[1] + R[3] - h, 1, h);
  }
}
function paintPelvis(ctx) {
  const R = REG.PELV, [y0, y1] = SPAN.pelv;
  const Y = (y) => (y1 - y) / (y1 - y0);
  const wb = Y(0.955);
  pass(ctx, R, (px, py, u, yy) => {
    let c = denim(px, py, 61);
    let L = 0.22 * Math.exp(-((wrapD(u, 0) / 0.1) ** 2) - ((yy - 0.62) / 0.15) ** 2);
    L += 0.16 * Math.exp(-((wrapD(u, 0.5) / 0.16) ** 2) - ((yy - 0.55) / 0.2) ** 2);
    c = mix(c, [192, 206, 222], L);
    if (yy < wb) c = mul(c, 0.86);
    return c;
  });
  const S = (pts) => stitch(ctx, pts.map((p) => at(R, p[0], p[1])), 'rgba(205,150,80,0.85)', 1.6);
  for (const t of [0.02, wb - 0.02]) S([[0, t], [1, t]]);
  ctx.fillStyle = 'rgba(120,150,190,0.5)';
  for (const u of [0.0, 0.17, 0.32, 0.39, 0.61, 0.68, 0.83, 1.0]) { const [x, y] = at(R, u, 0); ctx.fillRect(x - 5, y, 10, R[3] * 0.24); }
  // fly
  S([[0.52, wb], [0.52, 0.72], [0.505, 0.8], [0.5, 0.82]]);
  S([[0.528, wb], [0.528, 0.74], [0.508, 0.83]]);
  // front pockets + rivets + coin pocket
  for (const sd of [-1, 1]) {
    const p = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10; p.push([0.5 + sd * (0.075 + 0.13 * t), wb + (0.4 - wb) * Math.sin(t * Math.PI / 2)]); }
    ctx.strokeStyle = 'rgba(30,40,60,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); p.forEach((q, i) => { const [x, y] = at(R, q[0], q[1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
    S(p.map((q) => [q[0] + sd * 0.006, q[1] + 0.02]));
    for (const q of [p[0], p[10]]) { const [x, y] = at(R, q[0], q[1] + 0.02); ctx.fillStyle = '#b07a3e'; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, TAU); ctx.fill(); }
  }
  S([[0.36, wb + 0.05], [0.36, 0.4], [0.41, 0.4]]);
  // back yoke + patch pockets
  S([[0, 0.42], [0.2, wb + 0.04]]); S([[1, 0.42], [0.8, wb + 0.04]]);
  for (const c of [0.11, 0.89]) {
    const pk = [[c - 0.068, 0.45], [c + 0.068, 0.42], [c + 0.062, 0.86], [c, 0.94], [c - 0.062, 0.88], [c - 0.068, 0.45]];
    ctx.strokeStyle = 'rgba(30,40,60,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); pk.forEach((q, i) => { const [x, y] = at(R, q[0], q[1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
    S(pk.map((q) => [c + (q[0] - c) * 0.9, 0.44 + (q[1] - 0.44) * 0.93]));
    S([[c - 0.05, 0.6], [c, 0.68], [c + 0.05, 0.58]]);
  }
}

// ---------------------------------------------------------------- belt, shoes
function paintBelt(ctx) {
  const R = REG.BELT;
  pass(ctx, R, (px, py, u, yy) => {
    const k = 0.9 + 0.2 * fbm(px * 0.05, py * 0.2, 71, 2) + 0.1 * gauss(yy - 0.35, 0.15);
    return mul([24, 21, 21], k);
  });
  stitch(ctx, [at(R, 0, 0.14), at(R, 1, 0.14)], 'rgba(140,135,130,0.8)', 1.2);
  stitch(ctx, [at(R, 0, 0.86), at(R, 1, 0.86)], 'rgba(140,135,130,0.8)', 1.2);
  ctx.fillStyle = '#060505';
  for (let i = 0; i < 5; i++) { const [x, y] = at(R, 0.43 - i * 0.012, 0.5); ctx.beginPath(); ctx.arc(x, y, 2.5, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#0d0b0b'; const [kx, ky] = at(R, 0.56, 0); ctx.fillRect(kx, ky, 14, R[3]);
}
function paintShoe(ctx) {
  const R = REG.SHOE;
  pass(ctx, R, (px, py, u, v) => {
    const side = Math.abs(v - 0.5) * 2;
    let c = mul([28, 28, 32], 0.85 + 0.25 * fbm(px * 0.04, py * 0.04, 81, 2) + ((px + py) % 2) * 0.06);
    const toe = u > 0.84 - 0.05 * side * side;
    if (toe || side > 0.88) c = mul([236, 232, 222], 0.9 + 0.1 * fbm(px * 0.05, py * 0.05, 82, 2));
    if (!toe && u > 0.36 && u < 0.75 && side < 0.12) c = mul([44, 44, 48], 1);
    if (u < 0.07 && side < 0.3) c = [226, 222, 214];
    c = mix(c, [120, 104, 90], 0.25 * sstep(0.5, 0.8, fbm(px * 0.03, py * 0.03, 83, 3)) * (toe || side > 0.88 ? 1 : 0.3));
    return c;
  });
  const S = (pts, c = 'rgba(150,150,150,0.8)') => stitch(ctx, pts.map((p) => at(R, p[0], p[1])), c, 1.3, [3, 2]);
  for (const sd of [-1, 1]) {
    S([[0.0, 0.5 + sd * 0.44], [0.84, 0.5 + sd * 0.44]]);
    S([[0.33, 0.5 + sd * 0.12], [0.3, 0.5 + sd * 0.3], [0.24, 0.5 + sd * 0.44]]);
    const [lx, ly] = at(R, 0.14, 0.5 + sd * 0.3); ctx.fillStyle = '#b8282c'; ctx.fillRect(lx, ly - 4, 14, 8);
  }
  S([[0.84, 0.06], [0.79, 0.5], [0.84, 0.94]], 'rgba(60,60,60,0.7)');
  const ex = [0.39, 0.46, 0.53, 0.6, 0.67, 0.73];
  ctx.lineCap = 'round';
  for (let i = 0; i < ex.length - 1; i++) {
    ctx.strokeStyle = '#efede6'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(...at(R, ex[i], 0.43)); ctx.lineTo(...at(R, ex[i + 1], 0.57)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(...at(R, ex[i], 0.57)); ctx.lineTo(...at(R, ex[i + 1], 0.43)); ctx.stroke();
  }
  ctx.strokeStyle = '#e4e2da'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(...at(R, 0.39, 0.5)); ctx.quadraticCurveTo(...at(R, 0.32, 0.36), ...at(R, 0.36, 0.3)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(...at(R, 0.39, 0.5)); ctx.quadraticCurveTo(...at(R, 0.31, 0.66), ...at(R, 0.35, 0.72)); ctx.stroke();
  for (const u of ex) for (const v of [0.43, 0.57]) {
    const [x, y] = at(R, u, v);
    ctx.fillStyle = '#c9ccd2'; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#101012'; ctx.beginPath(); ctx.arc(x, y, 1.4, 0, TAU); ctx.fill();
  }
}
function paintSole(ctx) {
  const R = REG.SOLE;
  pass(ctx, R, (px, py, u, yy) => {
    let c = mul([238, 234, 224], 0.92 + 0.08 * fbm(px * 0.06, py * 0.2, 91, 2));
    if (Math.abs(yy - 0.38) < 0.045) c = [26, 26, 28];
    if (yy > 0.8) c = mul([150, 146, 140], 0.9 + 0.2 * ((px >> 2) % 2));
    return mix(c, [120, 100, 82], 0.3 * sstep(0.5, 1, yy) * fbm(px * 0.05, py * 0.1, 92, 2));
  });
}

// ---------------------------------------------------------------- backpack
const NYLON = [46, 47, 51];
function nylon(px, py, s) { return mul(NYLON, 0.88 + 0.18 * fbm(px * 0.03, py * 0.03, s, 2) + ((px % 9 === 0 || py % 9 === 0) ? 0.07 : 0)); }
function paintBag(ctx) {
  let R = REG.BAGF;
  pass(ctx, R, (px, py, u, yy) => mul(nylon(px, py, 101), 1 - 0.3 * sstep(0.32, 0.5, Math.max(Math.abs(u - 0.5), Math.abs(yy - 0.5)))));
  ctx.strokeStyle = '#1a1a1c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(...at(R, 0.12, 0.6)); ctx.quadraticCurveTo(...at(R, 0.5, 0.52), ...at(R, 0.88, 0.6)); ctx.stroke();
  ctx.strokeStyle = '#9da0a6'; ctx.lineWidth = 2; ctx.setLineDash([2, 2]);
  ctx.beginPath(); ctx.moveTo(...at(R, 0.12, 0.6)); ctx.quadraticCurveTo(...at(R, 0.5, 0.52), ...at(R, 0.88, 0.6)); ctx.stroke();
  ctx.setLineDash([]);
  let [x, y] = at(R, 0.88, 0.62); ctx.fillStyle = '#b8bbc2'; ctx.fillRect(x - 3, y, 6, 12); ctx.fillStyle = '#111'; ctx.fillRect(x - 1, y + 12, 2, 14);
  // round pink patch with a little x-eyed face, and a woven label
  [x, y] = at(R, 0.87, 0.22);
  ctx.fillStyle = '#f07aae'; ctx.beginPath(); ctx.arc(x, y, 19, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([3, 2]); ctx.beginPath(); ctx.arc(x, y, 16, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.lineWidth = 2.5;
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sx * 7 - 3, y - 7); ctx.lineTo(x + sx * 7 + 3, y - 1); ctx.moveTo(x + sx * 7 + 3, y - 7); ctx.lineTo(x + sx * 7 - 3, y - 1); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(x, y + 3, 7, 0.2, Math.PI - 0.2); ctx.stroke();
  [x, y] = at(R, 0.11, 0.74);
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12);
  ctx.fillStyle = '#0c0c0e'; ctx.fillRect(-14, -26, 28, 52); ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = 1.5; ctx.strokeRect(-12, -24, 24, 48);
  ctx.rotate(-Math.PI / 2); ctx.fillStyle = '#eee'; ctx.font = 'bold 9px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NO SIGNAL', 0, 0);
  ctx.restore();
  R = REG.BAGW;
  pass(ctx, R, (px, py, u, v) => {
    let c = nylon(px, py, 102);
    if (v < 0.07 || v > 0.93) c = mul([20, 20, 22], 1 + 0.2 * hash(px, py, 103));
    if (u > 0.2 && u < 0.8 && Math.abs(v - 0.55) < 0.05) c = (px >> 1) % 2 ? [26, 26, 28] : [150, 152, 158];
    if (Math.abs(u - 0.5) < 0.04 && v > 0.25 && v < 0.75) c = mul([22, 22, 24], 1.1);
    return c;
  });
  for (const u of [0.42, 0.6]) { const [x2, y2] = at(R, u, 0.55); ctx.fillStyle = '#c0c3c9'; ctx.fillRect(x2 - 3, y2 - 2, 6, 14); }
  pass(ctx, REG.BAGB, (px, py) => mul([58, 59, 63], 0.85 + 0.25 * (((px + py) % 18 < 2 || (px - py + 999) % 18 < 2) ? 0 : 1) * (0.8 + 0.2 * hash(px, py, 104))));
  R = REG.STRAP;
  pass(ctx, R, (px, py, u, v) => {
    let c = mul([24, 24, 27], 0.9 + 0.2 * ((py % 3) === 0 ? 1 : 0) + 0.06 * hash(px, py, 105));
    if (Math.abs(u - 0.6) < 0.05 && v < 0.25) c = [70, 72, 78];
    return c;
  });
  for (const v of [0.04, 0.21]) stitch(ctx, [at(R, 0, v), at(R, 1, v)], 'rgba(120,120,126,0.8)', 1, [3, 2]);
}

// ---------------------------------------------------------------- skateboard, cans, small metal
function paintDeck(ctx) {
  let R = REG.DECKB;
  pass(ctx, R, (px, py) => mul([18, 18, 20], 0.9 + 0.15 * fbm(px * 0.05, py * 0.02, 111, 2)));
  clipR(ctx, R);
  ctx.fillStyle = '#8f5ae0';
  for (let i = 0; i < 22; i++) {
    const [x, y] = at(R, 0.25 + 0.5 * hash(i, 1, 112), 0.7 + 0.22 * hash(i, 2, 112));
    ctx.beginPath(); ctx.arc(x, y, 8 + 22 * hash(i, 3, 112), 0, TAU); ctx.fill();
    if (hash(i, 4, 112) < 0.4) ctx.fillRect(x - 2, y, 4, 30 + 50 * hash(i, 5, 112));
  }
  const [cx, cy] = at(R, 0.5, 0.44);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 2);
  ctx.font = 'italic 900 58px "Arial Black", Impact, "Helvetica Neue", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#18181a'; ctx.lineWidth = 9; ctx.strokeText('kaminari', 0, 0);
  ctx.fillStyle = '#f2f1ec'; ctx.fillText('kaminari', 0, 0, 380);
  ctx.restore();
  const [bx, by] = at(R, 0.5, 0.1);
  ctx.fillStyle = '#f2f1ec';
  ctx.beginPath(); ctx.moveTo(bx + 8, by - 22); ctx.lineTo(bx - 10, by + 4); ctx.lineTo(bx, by + 4); ctx.lineTo(bx - 8, by + 24); ctx.lineTo(bx + 12, by - 4); ctx.lineTo(bx + 2, by - 4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(160,150,140,0.6)'; ctx.lineWidth = 1;
  for (let i = 0; i < 40; i++) {
    const end = hash(i, 1, 113) < 0.5, yy = end ? 0.005 + 0.07 * hash(i, 2, 113) : 0.925 + 0.07 * hash(i, 2, 113);
    const [x, y] = at(R, hash(i, 3, 113), yy); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20 * (hash(i, 4, 113) - 0.5), y + 4); ctx.stroke();
  }
  ctx.restore();
  // pixel distress over the graphic
  const id = ctx.getImageData(R[0], R[1], R[2], R[3]), d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    const p = i / 4, x = p % R[2], y = (p / R[2]) | 0;
    if (vnoise(x * 0.2, y * 0.2, 114) < 0.18) { d[i] = d[i] * 0.4 + 10; d[i + 1] = d[i + 1] * 0.4 + 10; d[i + 2] = d[i + 2] * 0.4 + 11; }
  }
  ctx.putImageData(id, R[0], R[1]);
  R = REG.DECKT;
  pass(ctx, R, (px, py, u, yy) => {
    let c = mul([34, 34, 37], 0.75 + 0.5 * hash(px, py, 115));
    const sc = sstep(0.6, 0.85, fbm(px * 0.04, py * 0.015, 116, 3)) * (0.4 + 0.6 * gauss(yy - 0.5, 0.35));
    c = mix(c, [96, 94, 92], sc * 0.6);
    for (const ty of [0.2, 0.8]) for (const ox of [-0.18, 0.18]) for (const oy of [-0.025, 0.025]) {
      if (Math.hypot((u - 0.5 - ox) * R[2], (yy - ty - oy) * R[3]) < 3) c = [188, 190, 196];
    }
    return c;
  });
  const plies = [[214, 180, 130], [204, 170, 120], [122, 62, 172], [214, 180, 130], [22, 22, 24], [210, 176, 126], [214, 180, 130]];
  pass(ctx, REG.DECKW, (px, py, u, v) => mul(plies[Math.min(6, Math.floor(v * 7))], 0.9 + 0.1 * hash(px >> 2, py, 117)));
}
function paintCans(ctx) {
  let R = REG.CAN1;
  const can = (R, body, s) => pass(ctx, R, (px, py, u, yy) => {
    if (yy < 0.14 || yy > 0.95) return mul([206, 208, 214], 0.85 + 0.3 * gauss(u - 0.3, 0.12));
    return mul(body, 0.88 + 0.12 * fbm(px * 0.05, py * 0.05, s, 2));
  });
  can(R, [236, 128, 178], 121);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) { const t = i / 60, [x, y] = at(R, 0.2 + 0.6 * t, 0.5 + 0.18 * Math.sin(t * 19) * Math.cos(t * 5)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
  ctx.fillStyle = '#1a1a1a'; ctx.font = 'bold 14px Arial, sans-serif'; ctx.fillText('PNK-04', ...at(R, 0.56, 0.86));
  R = REG.CAN2;
  can(R, [46, 108, 228], 122);
  ctx.fillStyle = '#f4f4f4'; ctx.fillRect(R[0], R[1] + R[3] * 0.42, R[2], R[3] * 0.24);
  ctx.fillStyle = '#0e1c40'; ctx.font = 'italic 900 24px "Arial Black", Impact, sans-serif'; ctx.fillText('AERO', ...at(R, 0.3, 0.62));
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Arial, sans-serif'; ctx.fillText('400ml', ...at(R, 0.62, 0.84));
}
function paintSmall(ctx) {
  const R = REG.PAL;
  PAL.forEach((p, k) => { ctx.fillStyle = p[0]; ctx.fillRect(R[0] + (k % 16) * 16, R[1] + Math.floor(k / 16) * 16, 16, 16); });
  pass(ctx, REG.CHAIN, (px, py) => {
    const link = Math.floor(px / 9), f = (px % 9) / 9, v = py / 32;
    const flat = link % 2 === 0;
    const ring = flat ? Math.abs(Math.hypot((f - 0.5) * 2, (v - 0.5) * 2.4) - 0.65) < 0.3 : Math.abs(v - 0.5) < 0.18;
    return ring ? mul([214, 216, 220], 0.8 + 0.3 * Math.sin(v * Math.PI)) : [46, 46, 50];
  });
  const beads = [[240, 130, 180], [244, 240, 232], [186, 160, 232], [140, 200, 240]];
  pass(ctx, REG.BRAC, (px, py) => {
    const row = py >> 4, v = (py % 16) / 16;
    if (row === 0) return mul([212, 214, 218], 0.75 + 0.35 * Math.sin(v * Math.PI) - ((px + py) % 6 === 0 ? 0.3 : 0));
    if (row === 1) { const b = Math.floor(px / 10), f = (px % 10) / 10; const r = Math.hypot(f - 0.5, v - 0.5); return r < 0.45 ? mul(beads[b % 4], 0.75 + 0.45 * (1 - r * 2)) : [40, 40, 44]; }
    if (row === 2) return mul([220, 222, 226], 0.7 + 0.45 * gauss(v - 0.35, 0.2));
    return mul([20, 20, 22], 0.9 + 0.4 * gauss(v - 0.4, 0.2));
  });
}

// ---------------------------------------------------------------- tied hoodie
const FLEECE = [96, 85, 64];
function fleece(px, py, s) { return mul(FLEECE, 0.86 + 0.18 * fbm(px * 0.02, py * 0.02, s, 2) + (hash(px, py, s + 1) - 0.5) * 0.12); }
function paintHoodie(ctx) {
  let R = REG.HOOD;
  pass(ctx, R, (px, py, u, yy) => {
    let c = mul(fleece(px, py, 131), 1 + 0.24 * Math.sin(u * TAU * 5 + fbm(px * 0.01, py * 0.01, 132, 2) * 4) * (0.3 + 0.7 * yy));
    c = mul(c, 1 - 0.25 * sstep(0.12, 0, yy));
    if (yy > 0.88) c = mul(c, px % 5 < 2 ? 0.78 : 0.92);
    return c;
  });
  // faded print on the hoodie's back, upside down since it is tied by the sleeves
  const [x, y] = at(R, 0.5, 0.45);
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI);
  ctx.globalAlpha = 0.55; ctx.fillStyle = '#e8e2d4'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'italic 900 34px "Arial Black", Impact, sans-serif'; ctx.fillText('KAMINARI', 0, -12);
  ctx.font = 'bold 15px Arial, sans-serif'; ctx.fillText('SKATE  CLUB  雷', 0, 18);
  ctx.restore(); ctx.globalAlpha = 1;
  const id = ctx.getImageData(R[0], R[1], R[2], R[3]), d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    const p = i / 4, px = p % R[2], py = (p / R[2]) | 0;
    if (d[i] > 150 && vnoise(px * 0.18, py * 0.18, 133) < 0.35) { const c = fleece(px, py, 131); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }
  }
  ctx.putImageData(id, R[0], R[1]);
  pass(ctx, REG.WRAP, (px, py, u, yy) => mul(fleece(px, py, 134), 1 + 0.3 * Math.sin(px * 0.07 + py * 0.22 + fbm(px * 0.02, py * 0.05, 135, 2) * 3) - 0.25 * sstep(0.25, 0, Math.min(yy, 1 - yy))));
  pass(ctx, REG.KNOT, (px, py, u, yy) => {
    let c = mul(fleece(px, py, 136), 1 + 0.2 * Math.sin(u * TAU * 4 + yy * 9));
    if (yy > 0.8) c = mul(c, px % 5 < 2 ? 0.8 : 0.94);
    return c;
  });
}

// roughness (G) / metalness (B) map at quarter size
function paintRM(ctx) {
  const k = 0.25;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  const fill = (R, r, m) => { ctx.fillStyle = `rgb(0,${Math.round(r * 255)},${Math.round(m * 255)})`; ctx.fillRect(R[0], R[1], R[2], R[3]); };
  ctx.fillStyle = 'rgb(0,224,0)'; ctx.fillRect(0, 0, ATLAS, ATLAS);
  fill(REG.HEAD, 0.62, 0); fill(REG.HAIR, 0.5, 0); fill(REG.TEE, 0.95, 0); fill(REG.ARM, 0.92, 0);
  fill(REG.LEGL, 0.88, 0); fill(REG.LEGR, 0.88, 0); fill(REG.PELV, 0.88, 0); fill(REG.BELT, 0.42, 0);
  fill(REG.SHOE, 0.8, 0); fill(REG.SOLE, 0.7, 0); fill(REG.HANDL, 0.6, 0); fill(REG.HANDR, 0.6, 0); fill(REG.NECK, 0.62, 0);
  fill(REG.BAGF, 0.62, 0); fill(REG.BAGW, 0.62, 0); fill(REG.BAGB, 0.85, 0); fill(REG.STRAP, 0.65, 0);
  fill(REG.DECKB, 0.38, 0); fill(REG.DECKT, 1, 0); fill(REG.DECKW, 0.55, 0);
  fill(REG.CAN1, 0.3, 0.35); fill(REG.CAN2, 0.3, 0.35); fill(REG.CHAIN, 0.35, 1);
  fill(REG.HOOD, 0.98, 0); fill(REG.WRAP, 0.98, 0); fill(REG.KNOT, 0.98, 0);
  const B = REG.BRAC;
  fill([B[0], B[1], B[2], 16], 0.3, 1); fill([B[0], B[1] + 16, B[2], 16], 0.25, 0); fill([B[0], B[1] + 32, B[2], 16], 0.25, 1); fill([B[0], B[1] + 48, B[2], 16], 0.5, 0);
  PAL.forEach((p, i) => fill([REG.PAL[0] + (i % 16) * 16, REG.PAL[1] + Math.floor(i / 16) * 16, 16, 16], p[1], p[2]));
  // glossy eyes and lips
  ctx.fillStyle = 'rgb(0,40,0)';
  for (const sd of [-1, 1]) { faceAt(ctx, 0.033 * sd, 1.621, k); ctx.beginPath(); ctx.ellipse(0.033 * sd, 1.6225, 0.016, 0.006, 0, 0, TAU); ctx.fill(); }
  faceAt(ctx, 0, 1.574, k); ctx.fillStyle = 'rgb(0,95,0)'; ctx.beginPath(); ctx.ellipse(0, 1.573, 0.02, 0.0055, 0, 0, TAU); ctx.fill();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

export function paintCharacter() {
  const cv = document.createElement('canvas'); cv.width = cv.height = ATLAS;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, ATLAS, ATLAS);
  paintHead(ctx); paintHair(ctx); paintTee(ctx); paintArm(ctx);
  paintHand(ctx, REG.HANDL, 0.25); paintHand(ctx, REG.HANDR, 0.75); paintNeck(ctx);
  paintLeg(ctx, REG.LEGL, -1, 140); paintLeg(ctx, REG.LEGR, 1, 150); paintPelvis(ctx);
  paintBelt(ctx); paintShoe(ctx); paintSole(ctx); paintBag(ctx); paintDeck(ctx); paintCans(ctx); paintSmall(ctx); paintHoodie(ctx);
  const rmc = document.createElement('canvas'); rmc.width = rmc.height = ATLAS / 4;
  paintRM(rmc.getContext('2d'));
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const rm = new THREE.CanvasTexture(rmc);
  return { map, rm, canvas: cv };
}
