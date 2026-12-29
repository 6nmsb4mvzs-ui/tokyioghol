// Arms that do not go through anybody: whatever a pose wants, the hands, the forearms and the elbows
// stay outside the trunk, the head and the legs, and outside each other.
//
// How big somebody is comes from what they wear: outline() cuts a finished mesh (body or garment)
// at a few heights and keeps how far it reaches, merge() puts the pieces of an outfit together. In
// the pose the same heights bend along with the hips, the spine, the chest and the legs.
//
// clearArms() takes the pose (one local rotation per bone, before the skin matrices are made), looks
// at a handful of points along each arm and hand, and moves what is inside to the surface: the
// wrist goes there, the elbow gives way, the hand tilts a little. Two arms that meet lie on one
// another; the one that was in front stays in front. The way out is never jumped: it grows and
// goes at the speed a hand has.
import { BI, REST, PARENT, SHX, HPX } from './rig.js';

const { min, max, abs, sqrt, sin, cos, exp } = Math;
const UPPER = 0.27, FORE = 0.243;
// the heights of the cuts: trunk (right, left, front, back), leg (outside, inside, front, back), arm (how thick)
const TY = 0.8, TD = 0.06, TN = 13, LY = 0.08, LD = 0.12, LN = 8, AY = 0.86, AD = 0.08, AN = 7, L0 = TN * 4, A0 = L0 + LN * 4;
const HE = A0 + AN;
export const OUTLINE = HE + 1; // (the last one: what is over the skull, a hood or a hat)
const KIND = {}; // bone: 0 trunk, 1 leg, 2 arm, 3 neither
for (const n in BI) KIND[BI[n]] = /^(hips|spine|chest|neck|cl[LR])$/.test(n) ? 0 : /^(th|sh)[LR]$/.test(n) ? 1 : /^(up|lo)[LR]$/.test(n) ? 2 : 3;

// how far a mesh reaches: P points, I triangles, SI / SW four bones per point
export function outline(P, I, SI, SW) {
  const o = new Float32Array(OUTLINE), n = P.length / 3, w = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
  for (let i = 0; i < n; i++) for (let q = 0; q < 4; q++) { const v = SW[i * 4 + q], k = v ? KIND[SI[i * 4 + q]] : 3; if (k < 3) w[k][i] += v; }
  const up = (k, v) => { if (v > o[k]) o[k] = v; };
  const cut = (a, b, y0, d, N, k, put) => {
    const ya = P[a * 3 + 1], yb = P[b * 3 + 1], lo = min(ya, yb), hi = max(ya, yb);
    for (let r = max(0, Math.ceil((lo - y0) / d)); r < N && y0 + r * d <= hi; r++) { const t = hi - lo < 1e-6 ? 0 : (y0 + r * d - ya) / (yb - ya), g = w[k]; if (g[a] + (g[b] - g[a]) * t < 0.5) continue; put(r, P[a * 3] + (P[b * 3] - P[a * 3]) * t, P[a * 3 + 2] + (P[b * 3 + 2] - P[a * 3 + 2]) * t); }
  };
  const trunk = (r, x, z) => { r *= 4; up(r, x); up(r + 1, -x); up(r + 2, z); up(r + 3, -z); };
  const leg = (r, x, z) => { r = L0 + r * 4; const u = abs(x) - HPX; up(r, u); up(r + 1, -u); up(r + 2, z); up(r + 3, -z); };
  const arm = (r, x, z) => { const u = abs(x) - SHX; up(A0 + r, (abs(u) + abs(z + 0.01) + sqrt(u * u + (z + 0.01) ** 2)) * 0.5); };
  for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) {
    const a = I[t + e], b = I[t + (e + 1) % 3];
    if (w[0][a] + w[0][b] > 0.3) cut(a, b, TY, TD, TN, 0, trunk); if (w[1][a] + w[1][b] > 0.3) cut(a, b, LY, LD, LN, 1, leg); if (w[2][a] + w[2][b] > 0.3) cut(a, b, AY, AD, AN, 2, arm);
  }
  return o;
}
// the pieces of an outfit together: the widest counts
export function merge(list) { const o = new Float32Array(OUTLINE); for (const v of list) if (v) for (let i = 0; i < OUTLINE; i++) if (v[i] > o[i]) o[i] = v[i]; for (let k = 0; k < 4; k++) { if (!o[k]) o[k] = o[4 + k]; if (!o[L0 + 28 + k]) o[L0 + 28 + k] = o[L0 + 24 + k]; if (!o[L0 + k]) o[L0 + k] = o[L0 + 4 + k]; } return o; }
// somebody in thin clothes, until it is known what they have on
const PLAIN = new Float32Array(OUTLINE); {
  const T = [[0.15, 0.075, 0.09], [0.152, 0.09, 0.11], [0.148, 0.096, 0.112], [0.138, 0.094, 0.1], [0.13, 0.09, 0.09], [0.13, 0.089, 0.085], [0.136, 0.093, 0.088], [0.146, 0.1, 0.093], [0.155, 0.104, 0.096], [0.16, 0.102, 0.097], [0.16, 0.09, 0.094], [0.12, 0.066, 0.08], [0.055, 0.052, 0.062]];
  T.forEach(([w, f, b], i) => { PLAIN[i * 4] = PLAIN[i * 4 + 1] = w; PLAIN[i * 4 + 2] = f; PLAIN[i * 4 + 3] = b; });
  [[0.034, 0.034, 0.04, 0.04], [0.04, 0.038, 0.04, 0.05], [0.05, 0.046, 0.048, 0.062], [0.052, 0.05, 0.056, 0.055], [0.06, 0.056, 0.064, 0.06], [0.068, 0.066, 0.072, 0.07], [0.07, 0.075, 0.078, 0.082], [0.066, 0.07, 0.074, 0.084]].forEach((r, i) => PLAIN.set(r, L0 + i * 4));
  [0.03, 0.036, 0.042, 0.044, 0.044, 0.048, 0.05].forEach((r, i) => { PLAIN[A0 + i] = r; });
}

// ------------------------------------------------------------------------------- the pose, bone by bone
const B = BI, FR = [B.hips, B.spine, B.chest, B.neck, B.head, B.clL, B.clR, B.thL, B.shL, B.thR, B.shR];
const N = REST.length, WQ = new Float32Array(N * 4), WP = new Float32Array(N * 3), WM = new Float32Array(N * 9);
const mul = (a, i, b, j, o, k) => { const x = a[i], y = a[i + 1], z = a[i + 2], w = a[i + 3], X = b[j], Y = b[j + 1], Z = b[j + 2], W = b[j + 3]; o[k] = w * X + x * W + y * Z - z * Y; o[k + 1] = w * Y - x * Z + y * W + z * X; o[k + 2] = w * Z + x * Y - y * X + z * W; o[k + 3] = w * W - x * X - y * Y - z * Z; };
const mulInv = (a, i, b, j, o, k) => { const x = -a[i], y = -a[i + 1], z = -a[i + 2], w = a[i + 3], X = b[j], Y = b[j + 1], Z = b[j + 2], W = b[j + 3]; o[k] = w * X + x * W + y * Z - z * Y; o[k + 1] = w * Y - x * Z + y * W + z * X; o[k + 2] = w * Z + x * Y - y * X + z * W; o[k + 3] = w * W - x * X - y * Y - z * Z; };
function frames(Q, OFF, S) {
  for (const b of FR) {
    const p = PARENT[b], q = b * 4, m = b * 9, r = REST[b], R = REST[p], s = p * 3; let dx = (r[0] - R[0]) * S[s], dy = (r[1] - R[1]) * S[s + 1], dz = (r[2] - R[2]) * S[s + 2];
    if (b === B.hips) { for (let k = 0; k < 4; k++) WQ[q + k] = Q[q + k]; WP[b * 3] = dx + OFF[0]; WP[b * 3 + 1] = dy + OFF[1]; WP[b * 3 + 2] = dz + OFF[2]; } else {
      const M = p * 9; mul(WQ, p * 4, Q, q, WQ, q); const x = WM[M] * dx + WM[M + 1] * dy + WM[M + 2] * dz, y = WM[M + 3] * dx + WM[M + 4] * dy + WM[M + 5] * dz, z = WM[M + 6] * dx + WM[M + 7] * dy + WM[M + 8] * dz; WP[b * 3] = WP[s] + x; WP[b * 3 + 1] = WP[s + 1] + y; WP[b * 3 + 2] = WP[s + 2] + z;
    }
    const x = WQ[q], y = WQ[q + 1], z = WQ[q + 2], w = WQ[q + 3], xx = x * x * 2, yy = y * y * 2, zz = z * z * 2, xy = x * y * 2, xz = x * z * 2, yz = y * z * 2, wx = w * x * 2, wy = w * y * 2, wz = w * z * 2;
    WM[m] = 1 - yy - zz; WM[m + 1] = xy - wz; WM[m + 2] = xz + wy; WM[m + 3] = xy + wz; WM[m + 4] = 1 - xx - zz; WM[m + 5] = yz - wx; WM[m + 6] = xz - wy; WM[m + 7] = yz + wx; WM[m + 8] = 1 - xx - yy;
  }
}
// a point as bone b has it, in the pose the meshes are drawn in: into r
const r3 = [0, 0, 0], h3 = [0, 0, 0], c3 = [0, 0, 0], nn = [0, 0, 0];
let SC = null, VO = PLAIN;
function toRest(b, x, y, z, o) {
  const m = b * 9, s = b * 3, R = REST[b]; x -= WP[s]; y -= WP[s + 1]; z -= WP[s + 2];
  o[0] = R[0] + (WM[m] * x + WM[m + 3] * y + WM[m + 6] * z) / SC[s]; o[1] = R[1] + (WM[m + 1] * x + WM[m + 4] * y + WM[m + 7] * z) / SC[s + 1]; o[2] = R[2] + (WM[m + 2] * x + WM[m + 5] * y + WM[m + 8] * z) / SC[s + 2]; return o;
}
const turn = (b, x, y, z, w) => { const m = b * 9; nn[0] += (WM[m] * x + WM[m + 1] * y + WM[m + 2] * z) * w; nn[1] += (WM[m + 3] * x + WM[m + 4] * y + WM[m + 5] * z) * w; nn[2] += (WM[m + 6] * x + WM[m + 7] * y + WM[m + 8] * z) * w; };
const step = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t); };

// how far outside (+) or inside (-) a cross-section is, first order; the way out into g3. p: 2 round, 2.5 the trunk
const g3 = [0, 0, 0];
function section(x, z, a, c, da, dc, full) {
  const u = abs(x) / a, v = abs(z) / c, u2 = full ? u * sqrt(u) : u, v2 = full ? v * sqrt(v) : v, s = u2 * u + v2 * v; if (s < 1e-6) { g3[0] = 0; g3[1] = 0; g3[2] = 1; return -c; }
  const e = full ? 2.5 : 2, g = full ? s ** 0.4 : sqrt(s), k = g / s, gx = k * u2 / a * (x < 0 ? -1 : 1), gz = k * v2 / c * (z < 0 ? -1 : 1), gy = -k * (u2 * u * da / a + v2 * v * dc / c), l = 1 / sqrt(gx * gx + gy * gy + gz * gz); void e;
  g3[0] = gx * l; g3[1] = gy * l; g3[2] = gz * l; return (g - 1) * l;
}
// the nearest way out of the body for a point: how far outside, the direction into nn. what: 1 trunk, 2 head, 4 legs
let far = 0, legTop = 0;
function body(x, y, z, r, legs) {
  let best = r + 0.07, bx = 0, by = 0, bz = 0; const V = VO;
  { // the trunk, bent along with three bones
    toRest(B.chest, x, y, z, c3); let wh = 0, wc = 0, ok = true, X = c3[0], Y = c3[1], Z = c3[2]; if (Y >= 1.27) wc = 1; else { toRest(B.hips, x, y, z, h3); if (h3[1] <= 0.95) { wh = 1; X = h3[0]; Y = h3[1]; Z = h3[2]; } else { toRest(B.spine, x, y, z, r3); wh = 1 - step(0.95, 1.05, r3[1]); wc = step(1.15, 1.27, r3[1]); const ws = 1 - wh - wc; X = X * wc + h3[0] * wh + r3[0] * ws; Y = Y * wc + h3[1] * wh + r3[1] * ws; Z = Z * wc + h3[2] * wh + r3[2] * ws; } }
    if (Y < TY - 0.05 || Y > 1.52 || abs(X) > 0.42 || abs(Z) > 0.42) ok = false;
    if (ok) {
      const q = min(TN - 1.001, max(0, (Y - TY) / TD)), k = q | 0, t = q - k, i = k * 4, a0 = V[i + (X < 0 ? 1 : 0)], a1 = V[i + 4 + (X < 0 ? 1 : 0)], f0 = V[i + 2], f1 = V[i + 6], b0 = V[i + 3], b1 = V[i + 7], mid = -0.005, a = a0 + (a1 - a0) * t, zz = Z - mid, c = zz > 0 ? f0 + (f1 - f0) * t - mid : b0 + (b1 - b0) * t + mid, da = (a1 - a0) / TD, dc = (zz > 0 ? f1 - f0 : b1 - b0) / TD;
      if (a > 0.01 && c > 0.01) {
        let d = section(X, zz, a, c, da, dc, true);
        // (where it narrows, at the shoulders and the neck, the slope ends at the widest place below)
        const h = i >= 4 ? i - 4 : i, ox = abs(X) - max(a0, V[h + (X < 0 ? 1 : 0)]), oz = abs(zz) - (zz > 0 ? max(f0, V[h + 2]) - mid : max(b0, V[h + 3]) + mid), out = max(ox, oz); if (out > d && out > 0) { d = out; g3[0] = ox > oz ? (X < 0 ? -1 : 1) : 0; g3[1] = 0; g3[2] = ox > oz ? 0 : zz < 0 ? -1 : 1; }
        if (d < best) { best = d; nn[0] = nn[1] = nn[2] = 0; if (wc) turn(B.chest, g3[0], g3[1], g3[2], wc); if (wh) turn(B.hips, g3[0], g3[1], g3[2], wh); if (wc + wh < 0.999) turn(B.spine, g3[0], g3[1], g3[2], 1 - wc - wh); bx = nn[0]; by = nn[1]; bz = nn[2]; }
      }
    }
  }
  if (y > WP[B.head * 3 + 1] - 0.12 || legs === 2) { // the skull
    toRest(B.head, x, y, z, r3); const hw = 0.074 + V[HE], hh = 0.112 + V[HE], hd = 0.094 + V[HE], X = r3[0] / hw, Y = (r3[1] - 1.622) / hh, Z = (r3[2] + 0.006) / hd, s = X * X + Y * Y + Z * Z;
    if (s < 4) { const g = sqrt(s) || 1e-3, gx = X / hw / g, gy = Y / hh / g, gz = Z / hd / g, l = 1 / sqrt(gx * gx + gy * gy + gz * gz), d = (g - 1) * l; if (d < best) { best = d; nn[0] = nn[1] = nn[2] = 0; turn(B.head, gx * l, gy * l, gz * l, 1); bx = nn[0]; by = nn[1]; bz = nn[2]; } }
  }
  if (legs) for (let j = 0; j < 4; j++) {
    const b = FR[7 + j], sd = j < 2 ? -1 : 1, low = j & 1; toRest(b, x, y, z, r3); const Y = r3[1]; if (low ? Y < 0.04 || Y > 0.5 : Y < 0.41 || Y > 0.93) continue; const X = r3[0] * sd - HPX, Z = r3[2]; if (X > 0.3 || X < -HPX - 0.005 || abs(Z) > 0.3) continue;
    const q = min(LN - 1.001, max(0, (Y - LY) / LD)), k = q | 0, t = q - k, i = L0 + k * 4, u = X > 0 ? 0 : 1, v = Z > 0 ? 2 : 3, a0 = V[i + u], a1 = V[i + 4 + u], f0 = V[i + v], f1 = V[i + 4 + v], a = max(0.02, a0 + (a1 - a0) * t), c = max(0.02, f0 + (f1 - f0) * t); let d; if (X < 0 && Y > 0.5 && (a > 0.082 || Y > 0.74)) { d = Z > -c ? Z - c : 9; g3[0] = g3[1] = 0; g3[2] = 1; } else d = section(X, Z, a, c, 0, 0, false); // (cloth from one leg to the other, or the lap)
    if (d < best) { best = d; nn[0] = nn[1] = nn[2] = 0; turn(b, g3[0] * sd, g3[1], g3[2], 1); bx = nn[0]; by = nn[1]; bz = nn[2]; }
  }
  const l = sqrt(bx * bx + by * by + bz * bz); if (l > 1e-6) { nn[0] = bx / l; nn[1] = by / l; nn[2] = bz / l; } far = best; return best;
}

// ------------------------------------------------------------------------------------------ the arms
class A { constructor() { this.s = [0, 0, 0]; this.e = [0, 0, 0]; this.w = [0, 0, 0]; this.e0 = [0, 0, 0]; this.w0 = [0, 0, 0]; this.up = new Float32Array(4); this.lo = new Float32Array(4); this.ha = new Float32Array(4); this.r = [0, 0, 0]; this.p = [0, 1, 2, 3, 4].map(() => [0, 0, 0]); this.x = [0, 0, 0]; this.z = [0, 0, 0]; this.c = [1, 1, 1, 1]; this.rad = [0, 0, 0]; this.mv = 0; this.pin = 0; this.lies = 0; this.far = new Float32Array(10); } }
const AR = [new A(), new A()], q1 = new Float32Array(4), q2 = new Float32Array(4), q3 = new Float32Array(4);
const rotV = (q, x, y, z, o) => { const a = q[0], b = q[1], c = q[2], w = q[3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o; };
// points of a hand along the fingers: how far down, how far to the palm, half as thick and as wide
const HX = [0.016, 0.014, 0.012, 0.01, 0.011], HZ = [0.036, 0.037, 0.034, 0.028, 0.012];
const hv = [0, 0, 0], T3 = [0, 0, 0];
function handPts(a, sd, g, q) {
  const c1 = 0.12 + max(0, g) * 1.2, c2 = c1 + 0.15 + max(0, g) * 1.35; let d = 0.05, x = 0; const P = a.p;
  rotV(q, 1, 0, 0, a.x); rotV(q, 0, 0, 1, a.z);
  for (let i = 0; i < 4; i++) { if (i === 1) d = 0.08; else if (i === 2) { d += 0.042 * cos(c1); x -= 0.042 * sin(c1); } else if (i === 3) { d += 0.038 * cos(c2); x -= 0.038 * sin(c2); } rotV(q, x * sd - 0.002 * sd, -d, i ? -0.004 : 0.004, hv); P[i][0] = hv[0]; P[i][1] = hv[1]; P[i][2] = hv[2]; }
  // (and the thumb)
  { const a = 0.1 + max(0, g) * 0.5, b = a + 0.15 + max(0, g) * 0.6; rotV(q, sd * (-0.008 - 0.0065 * cos(a) - 0.033 * sin(a) - 0.008 * cos(b) - 0.052 * sin(b)), -0.02 - 0.033 * cos(a) + 0.0065 * sin(a) - 0.052 * cos(b) + 0.008 * sin(b), 0.043, P[4]); }
}
// the elbow for a wrist: on the circle both allow, on the side it is on now
function bendArm(a) {
  const s = a.s, w = a.w, e = a.e; let dx = w[0] - s[0], dy = w[1] - s[1], dz = w[2] - s[2], d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-5; dx /= d; dy /= d; dz /= d; const D = min(max(d, 0.075), (UPPER + FORE) * 0.9985); if (D !== d) { w[0] = s[0] + dx * D; w[1] = s[1] + dy * D; w[2] = s[2] + dz * D; d = D; }
  let ox = e[0] - s[0], oy = e[1] - s[1], oz = e[2] - s[2]; let k = ox * dx + oy * dy + oz * dz; ox -= k * dx; oy -= k * dy; oz -= k * dz; let l = sqrt(ox * ox + oy * oy + oz * oz); if (l < 1e-4) { ox = 0; oy = -dy * dz; oz = 1; ox -= 0; k = oy * dy + oz * dz; ox -= k * dx; oy -= k * dy; oz -= k * dz; ox = -ox; oy = -oy; oz = -oz; l = sqrt(ox * ox + oy * oy + oz * oz) || 1; }
  const c = min(1, max(-1, (UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d))), t = sqrt(1 - c * c) / l; e[0] = s[0] + (dx * c + ox * t) * UPPER; e[1] = s[1] + (dy * c + oy * t) * UPPER; e[2] = s[2] + (dz * c + oz * t) * UPPER;
}
// a turn of the hand a.r (a rotation vector) with the hand as the pose had it: into q3
function handTurn(a) { const x = a.r[0], y = a.r[1], z = a.r[2], l = sqrt(x * x + y * y + z * z); if (l < 1e-5) { q3.set(a.ha); return; } const s = sin(l / 2) / l; q2[0] = x * s; q2[1] = y * s; q2[2] = z * s; q2[3] = cos(l / 2); mul(q2, 0, a.ha, 0, q3, 0); }
const armR = (y) => { const q = min(AN - 1.001, max(0, (y - AY) / AD)), k = q | 0; return VO[A0 + k] + (VO[A0 + k + 1] - VO[A0 + k]) * (q - k); };

// how little the elbow of an arm can still give by itself
const stretched = (a) => step(0.8, 0.98, sqrt((a.w[0] - a.s[0]) ** 2 + (a.w[1] - a.s[1]) ** 2 + (a.w[2] - a.s[2]) ** 2) / (UPPER + FORE));
// the points of a forearm that are looked at: how far down from the elbow
const FT = [0.02, 0.36, 0.7, 0.97];
// what is inside the body is moved out; m: how much of it at once
function outside(a, sd, o, i) {
  const e = a.e, w = a.w, held = o.held && o.held[i], free = o.free ? o.free[i] : 0, pin = a.pin, go = 1 - pin; let hit = false;
  // (a point that had room enough is looked at again only when the arm has moved that far)
  if (a.mv >= a.far[9]) { // the upper arm, near the elbow
    const t = 0.72, r = a.rad[0] * 0.8, x = a.s[0] + (e[0] - a.s[0]) * t, y = a.s[1] + (e[1] - a.s[1]) * t, z = a.s[2] + (e[2] - a.s[2]) * t, d = r - body(x, y, z, r, y < legTop - 0.06 ? 1 : 0) - 0.006; a.far[9] = a.mv - d; if (d > 0.0007) { hit = true; a.mv += d * 1.6; const k = d / t, m = d * stretched(a) * go; for (let q = 0; q < 3; q++) { e[q] += nn[q] * k; w[q] += nn[q] * m; } bendArm(a); } }
  for (let j = 0; j < 4; j++) {
    if (a.mv < a.far[j]) continue; const t = FT[j], r = t < 0.5 ? a.rad[0] + (a.rad[1] - a.rad[0]) * t * 2 : a.rad[1] + (a.rad[2] - a.rad[1]) * (t * 2 - 1), x = e[0] + (w[0] - e[0]) * t, y = e[1] + (w[1] - e[1]) * t, z = e[2] + (w[2] - e[2]) * t; let d = r + 0.002 - body(x, y, z, r, y < legTop ? 1 : 0); if (free) d *= 1 - free * t * t; if (pin && t > 0.6) d *= go;
    a.far[j] = a.mv - d; if (d > 0.0007) { hit = true; a.mv += d * 1.6; const k = d / ((1 - t) * (1 - t) + t * t), ke = (1 - t) * k * go + pin * d / (1 - t), kw = max(t * k, j ? 0 : d * stretched(a)) * go; for (let q = 0; q < 3; q++) { e[q] += nn[q] * ke; w[q] += nn[q] * kw; } bendArm(a); }
  }
  if (free < 0.98 && pin < 0.98) for (let j = 0; j < 5; j++) {
    if (a.mv < a.far[4 + j]) continue; const p = a.p[j], x = w[0] + p[0], y = w[1] + p[1], z = w[2] + p[2]; body(x, y, z, 0.03, y < legTop ? 1 : 0); if (far > 0.05) { a.far[4 + j] = a.mv + far - 0.04; continue; }
    const r = abs(nn[0] * a.x[0] + nn[1] * a.x[1] + nn[2] * a.x[2]) * HX[j] + abs(nn[0] * a.z[0] + nn[1] * a.z[1] + nn[2] * a.z[2]) * HZ[j] + 0.003, d = (r - far) * (1 - free) * go; a.far[4 + j] = a.mv - d; if (d < 0.0007) continue; hit = true; a.mv += d * 1.6;
    // the finger tips give way by tilting the hand, the palm by moving the wrist
    const T = j < 1 || j > 3 ? 0 : (held ? 0.12 : 0.75) * j / 3, l2 = p[0] * p[0] + p[1] * p[1] + p[2] * p[2], k = d * T / l2, m = d * (1 - T); if (T) { a.r[0] += (p[1] * nn[2] - p[2] * nn[1]) * k; a.r[1] += (p[2] * nn[0] - p[0] * nn[2]) * k; a.r[2] += (p[0] * nn[1] - p[1] * nn[0]) * k; const l = sqrt(a.r[0] ** 2 + a.r[1] ** 2 + a.r[2] ** 2), L = held ? 0.2 : 0.95; if (l > L) for (let q = 0; q < 3; q++) a.r[q] *= L / l; }
    for (let q = 0; q < 3; q++) w[q] += nn[q] * m; bendArm(a); if (T) { handTurn(a); handPts(a, sd, o.g[i], q3); }
  }
  return hit;
}

// ------------------------------------------------------------------------------- one arm on the other
// pieces: 0 the upper arm, 1 the forearm, 2 the hand; which ones are looked at against which
const PAIRS = [[1, 1], [1, 2], [2, 1], [2, 2], [2, 0], [0, 2], [1, 0], [0, 1]];
const sa = [0, 0, 0], sb = [0, 0, 0], ta = [0, 0, 0], tb = [0, 0, 0];
const ends = (a, k, p, q) => { for (let i = 0; i < 3; i++) { if (k === 0) { p[i] = a.s[i] + (a.e[i] - a.s[i]) * 0.35; q[i] = a.e[i]; } else if (k === 1) { p[i] = a.e[i]; q[i] = a.w[i]; } else { p[i] = a.w[i] + a.p[0][i] * 0.5; q[i] = a.w[i] + a.p[2][i] * 0.6 + a.p[3][i] * 0.4; } } };
const thick = (a, k, t, nx, ny, nz) => (k === 2 ? abs(nx * a.x[0] + ny * a.x[1] + nz * a.x[2]) * 0.0145 + abs(nx * a.z[0] + ny * a.z[1] + nz * a.z[2]) * (0.037 - 0.008 * t) : k === 0 ? a.rad[0] : t < 0.5 ? a.rad[0] + (a.rad[1] - a.rad[0]) * t * 2 : a.rad[1] + (a.rad[2] - a.rad[1]) * (t * 2 - 1));
function apart(st, o) {
  const a = AR[0], b = AR[1]; let hit = false; a.lies = b.lies = 0; const Mc = B.chest * 9, fx = WM[Mc + 2], fy = WM[Mc + 5], fz = WM[Mc + 8];
  for (let k = 0; k < 8; k++) {
    const [ka, kb] = PAIRS[k], M = k * 4; ends(a, ka, sa, sb); ends(b, kb, ta, tb);
    // the nearest points of the two pieces
    const d1x = sb[0] - sa[0], d1y = sb[1] - sa[1], d1z = sb[2] - sa[2], d2x = tb[0] - ta[0], d2y = tb[1] - ta[1], d2z = tb[2] - ta[2], rx = sa[0] - ta[0], ry = sa[1] - ta[1], rz = sa[2] - ta[2];
    const aa = d1x * d1x + d1y * d1y + d1z * d1z, ee = d2x * d2x + d2y * d2y + d2z * d2z, f = d2x * rx + d2y * ry + d2z * rz, c = d1x * rx + d1y * ry + d1z * rz, bb = d1x * d2x + d1y * d2y + d1z * d2z, den = aa * ee - bb * bb;
    let s = den > 1e-9 ? min(1, max(0, (bb * f - c * ee) / den)) : 0.5, t = (bb * s + f) / ee; if (t < 0) { t = 0; s = min(1, max(0, -c / aa)); } else if (t > 1) { t = 1; s = min(1, max(0, (bb - c) / aa)); }
    let dx = rx + d1x * s - d2x * t, dy = ry + d1y * s - d2y * t, dz = rz + d1z * s - d2z * t; const d = sqrt(dx * dx + dy * dy + dz * dz);
    if (d > 0.16) { st.m[M + 3] = 0; continue; }
    // the way they give: straight apart; where they come at each other end to end, the one goes
    // over the other instead of being held off
    const la = 1 / sqrt(aa), lb = 1 / sqrt(ee), ax = d1x * la, ay = d1y * la, az = d1z * la, cx = d2x * lb, cy = d2y * lb, cz = d2z * lb; let nx = d > 1e-4 ? dx / d : 0, ny = d > 1e-4 ? dy / d : 0, nz = d > 1e-4 ? dz / d : 0;
    const pa = nx * ax + ny * ay + nz * az, pb = nx * cx + ny * cy + nz * cz, al = step(0.25, 0.7, abs(pa * pb)); if (al > 0) { nx -= pa * ax * al; ny -= pa * ay * al; nz -= pa * az * al; const p2 = nx * cx + ny * cy + nz * cz; nx -= p2 * cx * al; ny -= p2 * cy * al; nz -= p2 * cz * al; }
    const was = st.m[M + 3]; let sg = was ? (st.m[M] * fx + st.m[M + 1] * fy + st.m[M + 2] * fz >= 0 ? 1 : -1) : (a.w0[0] - b.w0[0]) * fx + (a.w0[1] - b.w0[1]) * fy + (a.w0[2] - b.w0[2]) * fz >= -0.004 ? 1 : -1; 
    // the deeper they are in each other, the more the one goes in front of the other (as far as neither points that way)
    { const R0 = thick(a, ka, s, fx, fy, fz) + thick(b, kb, t, fx, fy, fz), dp = 1 - step(0.25, 1.05, d / R0), k1 = fx * ax + fy * ay + fz * az; let gx = fx - ax * k1, gy = fy - ay * k1, gz = fz - az * k1; const k3 = gx * cx + gy * cy + gz * cz; gx -= cx * k3; gy -= cy * k3; gz -= cz * k3; const bi = (0.05 + al * 0.8 + dp * 3) * sg; nx += gx * bi; ny += gy * bi; nz += gz * bi; }
    let l = sqrt(nx * nx + ny * ny + nz * nz); if (l < 1e-3) { nx = fx * sg; ny = fy * sg; nz = fz * sg; l = 1; } nx /= l; ny /= l; nz /= l;
    const r = thick(a, ka, s, nx, ny, nz) + thick(b, kb, t, nx, ny, nz) + (ka === 2 && kb === 2 ? -0.004 : 0.001); let need = r - (dx * nx + dy * ny + dz * nz); if (need > -0.012) { if (ka === 2 && kb < 2) a.lies = 1; else if (kb === 2 && ka < 2) b.lies = 1; }
    // once past each other they stay on the side they were on
    if (was) { const mx = st.m[M], my = st.m[M + 1], mz = st.m[M + 2], p = mx * nx + my * ny + mz * nz; if (p < -0.2 && d < r * 0.8) { nx = mx; ny = my; nz = mz; need = r - (dx * nx + dy * ny + dz * nz); } }
    if (need <= 0.0007) { if (d > r + 0.05) st.m[M + 3] = 0; continue; } if (need > 0.14) need = 0.14;
    st.m[M] = nx; st.m[M + 1] = ny; st.m[M + 2] = nz; st.m[M + 3] = 1; hit = true;
    // shared: who holds something, or lies on something, gives less
    const ha = max(a.pin, o.hold ? o.hold[0] : 0), hb = max(b.pin, o.hold ? o.hold[1] : 0), q = ka === 0 && kb !== 0 ? 0.15 : kb === 0 && ka !== 0 ? 0.85 : 0.5 + (hb - ha) * 0.4; give(a, ka, s, nx, ny, nz, need * q); give(b, kb, t, -nx, -ny, -nz, need * (1 - q));
  }
  return hit;
}
function give(a, k, t, nx, ny, nz, d) {
  const go = 1 - a.pin; if (k === 2) { a.w[0] += nx * d * go; a.w[1] += ny * d * go; a.w[2] += nz * d * go; } else if (k === 1) { const l = d / ((1 - t) * (1 - t) + t * t), e = (1 - t) * l, w = t * l * go; a.e[0] += nx * e; a.e[1] += ny * e; a.e[2] += nz * e; a.w[0] += nx * w; a.w[1] += ny * w; a.w[2] += nz * w; } else { a.e[0] += nx * d; a.e[1] += ny * d; a.e[2] += nz * d; }
  a.mv += d * 1.6; bendArm(a);
}

// the turn that takes direction (a) to (b): into o
function between(ax, ay, az, bx, by, bz, o) { const d = ax * bx + ay * by + az * bz; if (d < -0.9999) { o[0] = 1; o[1] = o[2] = o[3] = 0; return; } o[0] = ay * bz - az * by; o[1] = az * bx - ax * bz; o[2] = ax * by - ay * bx; o[3] = 1 + d; const l = 1 / sqrt(o[0] * o[0] + o[1] * o[1] + o[2] * o[2] + o[3] * o[3]); o[0] *= l; o[1] *= l; o[2] *= l; o[3] *= l; }

// what one person remembers from picture to picture: how far each arm has to be out of its way (d:
// wrist, elbow, hand) and how fast that changes (e), how far it is (x) and how fast it goes (v), and
// which arm lay on which (m). lies: how much a hand lies on the other arm (the thumb opens). An arm
// gives way as quickly as the pose asks; where the way out jumps from one side to another the arm
// swings over there
export class Clear { constructor() { this.d = new Float32Array(18); this.e = new Float32Array(18); this.x = new Float32Array(18); this.v = new Float32Array(18); this.m = new Float32Array(32); this.w = new Float32Array(6); this.lies = [0, 0]; this.on = false; this.t = 0; } }

const STIFF = 26, JUMP = 3, FAST = 7; // how closely an arm follows its way out; faster than this (m/s) is a jump
// Q: one local rotation per bone (four numbers each), OFF: the hips moved off rest, S: the bones' own
// sizes, vol: the outline of what is worn; o: { g: [how far each hand is closed], free: [0..1 the hand may
// be inside: in a pocket], held: [something in the hand], hold: [0..1 this arm stays], pin: [0..1 the
// hand is round something that does not move, a steering wheel, a handlebar: only the elbow gives], sh: shoulders
// moved off rest (six numbers) }. Changes the arms in Q; returns whether anything had to give way
export function clearArms(st, Q, OFF, S, vol, dt, o) {
  SC = S; VO = vol || PLAIN; frames(Q, OFF, S);
  for (let i = 0; i < 2; i++) {
    const a = AR[i], sd = i ? 1 : -1, cl = i ? B.clR : B.clL, U = (i ? B.upR : B.upL) * 4, L = (i ? B.loR : B.loL) * 4, H = (i ? B.handR : B.handL) * 4, c = cl * 3, M = cl * 9, lx = sd * (SHX - 0.063), ly = -0.015;
    let ox = 0, oy = 0, oz = 0; if (o.sh) { ox = o.sh[i * 3]; oy = o.sh[i * 3 + 1]; oz = o.sh[i * 3 + 2]; }
    a.s[0] = WP[c] + WM[M] * (lx + ox) + WM[M + 1] * (ly + oy) + WM[M + 2] * oz; a.s[1] = WP[c + 1] + WM[M + 3] * (lx + ox) + WM[M + 4] * (ly + oy) + WM[M + 5] * oz; a.s[2] = WP[c + 2] + WM[M + 6] * (lx + ox) + WM[M + 7] * (ly + oy) + WM[M + 8] * oz;
    mul(WQ, cl * 4, Q, U, a.up, 0); mul(a.up, 0, Q, L, a.lo, 0); mul(a.lo, 0, Q, H, a.ha, 0); rotV(a.up, 0, -UPPER, 0, hv); for (let k = 0; k < 3; k++) a.e[k] = a.e0[k] = a.s[k] + hv[k]; rotV(a.lo, 0, -FORE, 0, hv); for (let k = 0; k < 3; k++) a.w[k] = a.w0[k] = a.e[k] + hv[k];
    a.r[0] = a.r[1] = a.r[2] = a.mv = 0; a.lies = 0; a.pin = o.pin ? o.pin[i] : 0; a.far.fill(0); const li = S[U / 4 * 3]; a.rad[0] = armR(1.12) * li; a.rad[1] = armR(0.99) * li; a.rad[2] = armR(0.88) * li; handPts(a, sd, o.g[i], a.ha);
  }
  legTop = max(WP[B.hips * 3 + 1], WP[B.shL * 3 + 1], WP[B.shR * 3 + 1]) + 0.13; let any = false; const dW = (AR[0].w[0] - AR[1].w[0]) ** 2 + (AR[0].w[1] - AR[1].w[1]) ** 2 + (AR[0].w[2] - AR[1].w[2]) ** 2, close = dW < 0.2;
  if (!close) for (let k = 3; k < 32; k += 4) st.m[k] = 0;
  for (let n = 0, N = o.n || 6; n < N; n++) { let h = false; if (close && apart(st, o)) h = true; for (let i = 0; i < 2; i++) if (outside(AR[i], i ? 1 : -1, o, i)) h = true; if (!h) break; any = true; }
  // how far out of the way
  if (o.t !== undefined) { if (abs(o.t - st.t) > 0.4) st.on = false; st.t = o.t; }
  const D = st.d, E = st.e, X = st.x, V = st.v, h = min(max(dt, 1e-3), 0.12); let big = 0;
  for (let i = 0; i < 2; i++) {
    st.lies[i] += (AR[i].lies - st.lies[i]) * (1 - exp(-9 * h));
    // (a hand on its way somewhere gives way sooner than one at rest)
    const a = AR[i], W = st.w, w = i * 3, fast = st.on ? min(9, sqrt((a.w0[0] - W[w]) ** 2 + (a.w0[1] - W[w + 1]) ** 2 + (a.w0[2] - W[w + 2]) ** 2) / h) : 0, K = STIFF + FAST * fast, kd = exp(-K * h), kv = 1 - exp(-(40 + FAST * 1.5 * fast) * h), J = JUMP + fast; for (let k = 0; k < 3; k++) W[w + k] = a.w0[k];
    for (let k = 0; k < 3; k++) {
      const q = i * 9 + k * 3; for (let v = 0; v < 3; v++) T3[v] = k === 0 ? a.w[v] - a.w0[v] : k === 1 ? a.e[v] - a.e0[v] : a.r[v];
      if (!st.on) { for (let v = 0; v < 3; v++) { D[q + v] = X[q + v] = T3[v]; E[q + v] = V[q + v] = 0; big = max(big, abs(T3[v])); } continue; }
      const jump = sqrt((T3[0] - D[q]) ** 2 + (T3[1] - D[q + 1]) ** 2 + (T3[2] - D[q + 2]) ** 2) > J * h * (k === 2 ? 5 : 1);
      for (let v = 0; v < 3; v++) { const u = q + v, w = jump ? 0 : (T3[v] - D[u]) / h; D[u] = T3[v]; E[u] += (w - E[u]) * kv; const e0 = X[u] + E[u] * h - T3[v], u0 = V[u] - E[u], c = (u0 + K * e0) * h; X[u] = T3[v] + (e0 + c) * kd; V[u] = E[u] + (u0 - K * c) * kd; big = max(big, abs(X[u])); }
    }
  }
  st.on = true;
  if (big < 2e-4) return any;
  for (let i = 0; i < 2; i++) {
    const a = AR[i], j = i * 9, X = st.x, U = (i ? B.upR : B.upL) * 4, L = (i ? B.loR : B.loL) * 4, H = (i ? B.handR : B.handL) * 4, cl = (i ? B.clR : B.clL) * 4;
    for (let k = 0; k < 3; k++) { a.w[k] = a.w0[k] + X[j + k]; a.e[k] = a.e0[k] + X[j + 3 + k]; a.r[k] = X[j + 6 + k]; } bendArm(a); handTurn(a);
    const f = 1 / UPPER, g = 1 / FORE; between((a.e0[0] - a.s[0]) * f, (a.e0[1] - a.s[1]) * f, (a.e0[2] - a.s[2]) * f, (a.e[0] - a.s[0]) * f, (a.e[1] - a.s[1]) * f, (a.e[2] - a.s[2]) * f, q1); mul(q1, 0, a.up, 0, q2, 0); mulInv(WQ, cl, q2, 0, Q, U);
    between((a.w0[0] - a.e0[0]) * g, (a.w0[1] - a.e0[1]) * g, (a.w0[2] - a.e0[2]) * g, (a.w[0] - a.e[0]) * g, (a.w[1] - a.e[1]) * g, (a.w[2] - a.e[2]) * g, q1); mul(q1, 0, a.lo, 0, a.up, 0); mulInv(q2, 0, a.up, 0, Q, L); mulInv(a.up, 0, q3, 0, Q, H);
  }
  return true;
}
