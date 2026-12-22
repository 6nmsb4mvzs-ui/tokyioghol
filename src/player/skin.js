// The picture of the things the player carries (backpack, skateboard, spray cans) painted at load:
// colour, relief and roughness of one 1024 sheet.
import * as THREE from 'three';

export const ATLAS = 1024;
// regions: x, y, w, h in canvas pixels (top-left origin)
export const REG = {
  DECKB: [0, 0, 128, 512], DECKT: [128, 0, 128, 512], BAGF: [256, 0, 256, 256], BAGB: [512, 0, 256, 128], BAGW: [768, 0, 256, 128],
  CAN1: [512, 128, 256, 128], CAN2: [768, 128, 256, 128], POCK: [256, 256, 256, 144], STRAP: [512, 256, 256, 64], PAL: [768, 256, 256, 128], DECKW: [512, 320, 256, 16],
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
function blob(ctx, x, y, r, col, ry = r) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / r);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore();
}
const NYLON = [46, 47, 51];
function nylon(px, py, s) { return mul(NYLON, 0.88 + 0.18 * fbm(px * 0.03, py * 0.03, s, 2) + ((px % 9 === 0 || py % 9 === 0) ? 0.07 : 0)); }
function paintBag(ctx) {
  let R = REG.BAGF;
  // worn nylon: lighter where the edges rub, a grey flap over the top with a curved edge
  const flapY = (u) => 0.44 - 0.1 * Math.pow(Math.abs(u - 0.5) * 2, 2);
  pass(ctx, R, (px, py, u, yy) => {
    const e = Math.max(Math.abs(u - 0.5), Math.abs(yy - 0.5));
    let c = mul(nylon(px, py, 101), 1 - 0.3 * sstep(0.32, 0.5, e));
    const fy = flapY(u);
    if (yy < fy) {
      c = mul([84, 84, 88], 0.82 + 0.3 * fbm(px * 0.05, py * 0.05, 106, 3));
      c = mix(c, [128, 126, 124], 0.5 * sstep(0.55, 0.8, fbm(px * 0.03, py * 0.03, 107, 3)));
      c = mul(c, 1 - 0.35 * sstep(fy - 0.05, fy, yy));
    } else c = mul(c, 1 - 0.3 * sstep(fy + 0.04, fy, yy));
    c = mix(c, [120, 118, 116], 0.35 * sstep(0.42, 0.49, e) * fbm(px * 0.08, py * 0.08, 108, 2));
    return c;
  });
  ctx.strokeStyle = '#141416'; ctx.lineWidth = 3;
  ctx.beginPath(); for (let i = 0; i <= 24; i++) { const u = 0.04 + 0.92 * i / 24, [x, y] = at(R, u, flapY(u)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  stitch(ctx, Array.from({ length: 25 }, (_, i) => { const u = 0.06 + 0.88 * i / 24; return at(R, u, flapY(u) - 0.035); }), 'rgba(170,170,176,0.8)', 1.2, [3, 2]);
  // buckle strap down the middle with red rivets
  { const [x0, y0] = at(R, 0.44, 0.22), [x1, y1] = at(R, 0.56, 0.74);
    ctx.fillStyle = '#19191b'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    stitch(ctx, [[x0 + 3, y0], [x0 + 3, y1]], 'rgba(150,150,156,0.8)', 1, [2, 2]); stitch(ctx, [[x1 - 3, y0], [x1 - 3, y1]], 'rgba(150,150,156,0.8)', 1, [2, 2]);
    const [bx, by] = at(R, 0.5, 0.47);
    ctx.strokeStyle = '#c6c9cf'; ctx.lineWidth = 3; ctx.strokeRect(bx - 18, by - 9, 36, 18); ctx.fillStyle = '#c6c9cf'; ctx.fillRect(bx - 2, by - 9, 4, 18);
    for (const yy of [0.26, 0.69]) { const [rx, ry] = at(R, 0.5, yy); ctx.fillStyle = '#b3262a'; ctx.beginPath(); ctx.arc(rx, ry, 4, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,200,200,0.6)'; ctx.fillRect(rx - 2, ry - 2, 2, 2); }
  }
  // scuffs
  ctx.strokeStyle = 'rgba(170,168,166,0.35)'; ctx.lineWidth = 1;
  for (let i = 0; i < 30; i++) { const [x, y] = at(R, hash(i, 1, 109), 0.45 + 0.5 * hash(i, 2, 109)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 14 * (hash(i, 3, 109) - 0.5), y + 5 * (hash(i, 4, 109) - 0.5)); ctx.stroke(); }
  ctx.strokeStyle = '#1a1a1c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(...at(R, 0.12, 0.8)); ctx.quadraticCurveTo(...at(R, 0.5, 0.72), ...at(R, 0.88, 0.8)); ctx.stroke();
  ctx.strokeStyle = '#9da0a6'; ctx.lineWidth = 2; ctx.setLineDash([2, 2]);
  ctx.beginPath(); ctx.moveTo(...at(R, 0.12, 0.8)); ctx.quadraticCurveTo(...at(R, 0.5, 0.72), ...at(R, 0.88, 0.8)); ctx.stroke();
  ctx.setLineDash([]);
  let [x, y] = at(R, 0.88, 0.82); ctx.fillStyle = '#b8bbc2'; ctx.fillRect(x - 3, y, 6, 12); ctx.fillStyle = '#111'; ctx.fillRect(x - 1, y + 12, 2, 14);
  // a small yellow sticker
  [x, y] = at(R, 0.2, 0.3);
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.25); ctx.fillStyle = '#f2d23a'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1a1a1a'; ctx.fillRect(-5, -5, 3, 4); ctx.fillRect(2, -5, 3, 4); ctx.lineWidth = 2; ctx.strokeStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(0, 1, 7, 0.3, Math.PI - 0.3); ctx.stroke(); ctx.restore();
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
  pass(ctx, REG.POCK, (px, py, u, v) => {
    if (v < 0.1) return mul([22, 22, 24], 0.9 + 0.2 * hash(px, py, 110));
    const a = (px + py * 0.8) % 10, b = (px - py * 0.8 + 1000) % 10;
    const thread = a < 2.5 || b < 2.5;
    return thread ? mul([64, 64, 70], 0.85 + 0.3 * hash(px, py, 111)) : mul([14, 14, 16], 1 - 0.3 * v);
  });
  R = REG.STRAP;
  pass(ctx, R, (px, py, u, v) => {
    let c = mul([24, 24, 27], 0.9 + 0.2 * ((py % 3) === 0 ? 1 : 0) + 0.06 * hash(px, py, 105));
    if (Math.abs(u - 0.6) < 0.05 && v < 0.25) c = [70, 72, 78];
    return c;
  });
  for (const v of [0.04, 0.21]) stitch(ctx, [at(R, 0, v), at(R, 1, v)], 'rgba(120,120,126,0.8)', 1, [3, 2]);
}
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
}

const HR = ATLAS / 2;
function relief(ctx) {
  const H = new Float32Array(HR * HR), RID = new Uint8Array(HR * HR);
  Object.values(REG).forEach((R, k) => { for (let y = R[1] >> 1; y < (R[1] + R[3]) >> 1; y++) RID.fill(k + 1, y * HR + (R[0] >> 1), y * HR + ((R[0] + R[2]) >> 1)); });
  const hp = (R, fn) => {
    const x0 = R[0] >> 1, y0 = R[1] >> 1, w = R[2] >> 1, h = R[3] >> 1;
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) H[(y0 + py) * HR + x0 + px] += fn(px * 2 + 1, py * 2 + 1, (px + 0.5) / w, (py + 0.5) / h);
  };
  const flapY = (u) => 0.44 - 0.1 * Math.pow(Math.abs(u - 0.5) * 2, 2);
  hp(REG.BAGF, (px, py, u, yy) => (px % 9 < 2 || py % 9 < 2 ? 0.5 : 0) + 1.3 * sstep(flapY(u) + 0.01, flapY(u) - 0.01, yy) * sstep(0.5, 0.46, Math.abs(u - 0.5))
    + (Math.abs(u - 0.5) < 0.06 && yy > 0.22 && yy < 0.74 ? 1 : 0) + 0.8 * (vnoise(px * 0.08, py * 0.08, 109) - 0.5));
  hp(REG.BAGW, (px, py) => (px % 9 < 2 || py % 9 < 2 ? 0.5 : 0));
  hp(REG.BAGB, (px, py) => 1.6 * sstep(0, 6, Math.min((px + py) % 18, (px - py + 999) % 18)));
  hp(REG.STRAP, (px, py) => 0.6 * Math.sin(py * 2.1));
  hp(REG.POCK, (px, py, u, v) => { const a = (px + py * 0.8) % 10, b = (px - py * 0.8 + 1000) % 10; return v < 0.1 ? 1 : a < 2.5 || b < 2.5 ? 0.9 : -0.4; });
  hp(REG.DECKT, (px, py) => 1.1 * (hash(px >> 1, py >> 1, 118) - 0.5));
  boxBlur(H, 1);
  const HB = H.slice(); boxBlur(HB, 6);
  // normal map (gradients stay inside each region so uv seams do not grow ridges)
  const nc = document.createElement('canvas'); nc.width = nc.height = HR;
  const ng = nc.getContext('2d'), img = ng.createImageData(HR, HR), d = img.data;
  for (let y = 0; y < HR; y++) for (let x = 0; x < HR; x++) {
    const i = y * HR + x, r = RID[i];
    const xl = x > 0 && RID[i - 1] === r ? i - 1 : i, xr = x < HR - 1 && RID[i + 1] === r ? i + 1 : i;
    const yu = y > 0 && RID[i - HR] === r ? i - HR : i, yd = y < HR - 1 && RID[i + HR] === r ? i + HR : i;
    let dx = (H[xr] - H[xl]) / Math.max(1, (xr - xl)), dy = (H[yd] - H[yu]) / Math.max(1, (yd - yu) / HR);
    dx = Math.max(-3, Math.min(3, dx)); dy = Math.max(-3, Math.min(3, dy));
    const l = Math.hypot(dx, dy, 1), j = i * 4;
    d[j] = 127.5 - (dx / l) * 127.5; d[j + 1] = 127.5 + (dy / l) * 127.5; d[j + 2] = 127.5 + (1 / l) * 127.5; d[j + 3] = 255;
  }
  ng.putImageData(img, 0, 0);
  // bake the fold shading into the colour: lighter ridges, darker hollows, a little top light
  const sample = (A, X, Y) => {
    const x = Math.max(0, Math.min(HR - 1.001, X)), y = Math.max(0, Math.min(HR - 1.001, Y)), xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, i = yi * HR + xi;
    return (A[i] * (1 - fx) + A[i + 1] * fx) * (1 - fy) + (A[i + HR] * (1 - fx) + A[i + HR + 1] * fx) * fy;
  };
  const shade = (R, kc, ks, kl = 0) => {
    const im = ctx.getImageData(R[0], R[1], R[2], R[3]), q = im.data;
    for (let py = 0; py < R[3]; py++) for (let px = 0; px < R[2]; px++) {
      const X = (R[0] + px) / 2 - 0.25, Y = (R[1] + py) / 2 - 0.25;
      const cav = sample(H, X, Y) - sample(HB, X, Y), up = sample(H, X, Y + 1) - sample(H, X, Y - 1);
      const k = Math.max(0.55, 1 + kc * cav + ks * up), add = kl * Math.max(0, cav + up * 0.5), j = (py * R[2] + px) * 4;
      q[j] = q[j] * k + add; q[j + 1] = q[j + 1] * k + add; q[j + 2] = q[j + 2] * k + add * 1.05;
    }
    ctx.putImageData(im, R[0], R[1]);
  };
  shade(REG.BAGF, 0.05, 0.03, 6); shade(REG.BAGB, 0.06, 0.03); shade(REG.POCK, 0.06, 0.03);
  return nc;
}
function boxBlur(A, r) {
  const T = new Float32Array(A.length), n = 2 * r + 1;
  for (let y = 0; y < HR; y++) {
    const o = y * HR; let s = 0;
    for (let x = -r; x <= r; x++) s += A[o + Math.max(0, Math.min(HR - 1, x))];
    for (let x = 0; x < HR; x++) { T[o + x] = s / n; s += A[o + Math.min(HR - 1, x + r + 1)] - A[o + Math.max(0, x - r)]; }
  }
  for (let x = 0; x < HR; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += T[Math.max(0, Math.min(HR - 1, y)) * HR + x];
    for (let y = 0; y < HR; y++) { A[y * HR + x] = s / n; s += T[Math.min(HR - 1, y + r + 1) * HR + x] - T[Math.max(0, y - r) * HR + x]; }
  }
}
// roughness (G) / metalness (B) at quarter size
function paintRM(ctx) {
  const k = 0.25;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  const fill = (R, r, m) => { ctx.fillStyle = `rgb(0,${Math.round(r * 255)},${Math.round(m * 255)})`; ctx.fillRect(R[0], R[1], R[2], R[3]); };
  ctx.fillStyle = 'rgb(0,224,0)'; ctx.fillRect(0, 0, ATLAS, ATLAS);
  fill(REG.BAGF, 0.62, 0); fill(REG.BAGW, 0.62, 0); fill(REG.BAGB, 0.85, 0); fill(REG.STRAP, 0.65, 0); fill(REG.POCK, 0.85, 0);
  fill(REG.DECKB, 0.38, 0); fill(REG.DECKT, 1, 0); fill(REG.DECKW, 0.55, 0); fill(REG.CAN1, 0.3, 0.35); fill(REG.CAN2, 0.3, 0.35);
  PAL.forEach((p, i) => fill([REG.PAL[0] + (i % 16) * 16, REG.PAL[1] + Math.floor(i / 16) * 16, 16, 16], p[1], p[2]));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

export function paintPack() {
  const cv = document.createElement('canvas'); cv.width = cv.height = ATLAS;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, ATLAS, ATLAS);
  paintBag(ctx); paintDeck(ctx); paintCans(ctx); paintSmall(ctx);
  const ncv = relief(ctx), rmc = document.createElement('canvas'); rmc.width = rmc.height = ATLAS / 4;
  paintRM(rmc.getContext('2d'));
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const nrm = new THREE.CanvasTexture(ncv); nrm.anisotropy = 4;
  return { map, rm: new THREE.CanvasTexture(rmc), nrm };
}
