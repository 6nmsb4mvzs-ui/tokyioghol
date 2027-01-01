// Hair that moves by itself, from the root on. Every clump of a cut is a chain of points: the first one
// sits in the skin, the next ones are bent by their weight, by the way the head goes and by the air, and
// each keeps its distance to the one before. They cannot go into the head (face and ears too), the neck
// or the shoulders. hair.js says where the chains lie (guidesOf), the cards follow them in the shader.
//
// It is reckoned in the head's own space: the head stands still and the world goes past. A cut is built
// as it hangs on a head held upright, so only what differs from that pulls at it: with the head upright
// and the air still, hair lies exactly as it was cut.
import { TORSO, fitTrunk } from './rig.js';

const { min, max, abs, sqrt, exp, sin, ceil, floor, hypot } = Math;
const CY = 1.64, CZ = -0.012, G = 9.81, N = 24;

// ---------------------------------------------------------------- what hair cannot go through
// the head: how far it reaches from its middle, looked up on the six sides of a cube
export function headBox(R) {
  const T = new Float32Array(6 * (N + 1) * (N + 1)); let m = 0;
  for (let f = 0; f < 6; f++) for (let i = 0; i <= N; i++) for (let k = 0; k <= N; k++) {
    const u = (i / N) * 2 - 1, v = (k / N) * 2 - 1, s = f & 1 ? -1 : 1, d = f < 2 ? [s, u, v] : f < 4 ? [u, s, v] : [u, v, s], l = hypot(...d), r = R([d[0] / l, d[1] / l, d[2] / l]);
    T[(f * (N + 1) + i) * (N + 1) + k] = r; if (d[1] > -0.9) m = max(m, r);
  }
  return { T, m };
}
export function reach(T, x, y, z) {
  const a = abs(x), b = abs(y), c = abs(z); let f, u, v, m;
  if (a >= b && a >= c) { f = x < 0 ? 1 : 0; m = a; u = y; v = z; } else if (b >= c) { f = y < 0 ? 3 : 2; m = b; u = x; v = z; } else { f = z < 0 ? 5 : 4; m = c; u = x; v = y; }
  const p = (u / m + 1) * 0.5 * N, q = (v / m + 1) * 0.5 * N, i = min(N - 1, floor(p)), k = min(N - 1, floor(q)), s = p - i, t = q - k, o = (f * (N + 1) + i) * (N + 1) + k, n = o + N + 1;
  return (T[o] * (1 - s) + T[n] * s) * (1 - t) + (T[o + 1] * (1 - s) + T[n + 1] * s) * t;
}
// neck, shoulders and chest with what is worn on them: half width, half depth in front and behind, the
// middle, every centimetre down from the chin
const BT = 1.56, BN = 64, BODY = [], row = [];
function bodyOf(sex) {
  if (BODY[sex]) return BODY[sex]; const B = new Float32Array((BN + 1) * 4);
  for (let i = 0; i <= BN; i++) { const y = BT - i * 0.01; TORSO[sex](y, row); const e = y > 1.49 ? 0.009 : 0.009 + 0.008 * min(1, (1.49 - y) / 0.05); const z = fitTrunk(sex, [row[1], y, row[4]]), f = fitTrunk(sex, [0, y, row[4] + row[2]])[2], b = fitTrunk(sex, [0, y, row[4] - row[3]])[2]; B[i * 4] = z[0] + e; B[i * 4 + 1] = f - z[2] + e; B[i * 4 + 2] = z[2] - b + e; B[i * 4 + 3] = z[2]; }
  return (BODY[sex] = B);
}
// how deep a point is inside (below 0) and which way is out
const gr = [0, 0, 0];
function depth(B, x, y, z) {
  const p = (BT - y) * 100; if (p <= 0 || p >= BN - 1) return 1;
  const i = floor(p), t = p - i, a = i * 4, rx = B[a] + (B[a + 4] - B[a]) * t, zc = B[a + 3] + (B[a + 7] - B[a + 3]) * t, dz = z - zc, k = dz > 0 ? 1 : 2, rz = B[a + k] + (B[a + 4 + k] - B[a + k]) * t, ux = x / rx, uz = dz / rz, f = sqrt(ux * ux + uz * uz);
  if (f >= 1 || f < 1e-4) return 1;
  // (wider further down: the way out of a shoulder is mostly up)
  const gx = ux / rx / f, gz = uz / rz / f, gy = ((ux * ux * (B[a + 4] - B[a])) / rx + (uz * uz * (B[a + 4 + k] - B[a + k])) / rz) * 100 / f, l = 1 / sqrt(gx * gx + gy * gy + gz * gz);
  gr[0] = gx * l; gr[1] = gy * l; gr[2] = gz * l; return (f - 1) * l;
}

// What somebody wears around neck and shoulders (hoods, collars, coats): how far it stands off the
// middle, all around, every CH metres down. ms: the pieces, as they are cut
const CA = 36, CN = 32, CH = 0.0125, CT = 1.565, C0 = -0.02, TURN = CA / (Math.PI * 2);
export function clothBox(ms) {
  const T = new Float32Array((CN + 1) * (CA + 1)); let any = false;
  for (const m of ms) { const p = m.pos, I = m.idx; for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3; if (max(p[a + 1], p[b + 1], p[c + 1]) < CT - CN * CH || min(p[a + 1], p[b + 1], p[c + 1]) > CT) continue;
    const n = min(6, 1 + ceil(max(hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]), hypot(p[a] - p[c], p[a + 1] - p[c + 1], p[a + 2] - p[c + 2])) / 0.012));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v, x = p[a] * w + p[b] * u + p[c] * v, y = p[a + 1] * w + p[b + 1] * u + p[c + 1] * v, z = p[a + 2] * w + p[b + 2] * u + p[c + 2] * v - C0, k = Math.round((CT - y) / CH), q = hypot(x, z); if (k < 0 || k > CN || q > 0.215) continue; const o = k * (CA + 1) + (Math.round((Math.atan2(x, z) + Math.PI) * TURN) % CA); if (q > T[o]) { T[o] = q; any = true; } }
  } }
  if (!any) return null;
  // (a place no piece reaches lies as far out as what is beside it; then soft edges)
  for (let n = 0; n < 2; n++) { const S = T.slice(); for (let k = 0; k <= CN; k++) for (let a = 0; a < CA; a++) { const o = k * (CA + 1), l = S[o + (a + CA - 1) % CA], h = S[o + (a + 1) % CA], e = S[o + a]; T[o + a] = e ? (l && h ? e * 0.5 + (l + h) * 0.25 : e) : n ? 0 : (l && h ? (l + h) / 2 : 0); } } for (let k = 0; k <= CN; k++) T[k * (CA + 1) + CA] = T[k * (CA + 1)];
  return T;
}
function inCloth(T, x, y, z) {
  const p = (CT - y) / CH; if (p <= 0 || p >= CN - 1) return 1; const dz = z - C0, q = sqrt(x * x + dz * dz); if (q > 0.23 || q < 1e-3) return 1;
  const a = min(CA - 1e-4, (Math.atan2(x, dz) + Math.PI) * TURN), i = floor(p), k = floor(a), s = p - i, t = a - k, o = i * (CA + 1) + k, n = o + CA + 1, u = T[o] * (1 - t) + T[o + 1] * t, d = T[n] * (1 - t) + T[n + 1] * t; if (!u && !d) return 1;
  const R = u * (1 - s) + d * s + 0.005; if (q >= R) return 1; const g = max(0, (d - u) / CH), l = 1 / sqrt(1 + g * g); gr[0] = (x / q) * l; gr[1] = g * l; gr[2] = (dz / q) * l; return (q - R) * l;
}

// ---------------------------------------------------------------- the chains of a cut
// C: { n, K, P (n * K points), bend, drag (one of each per chain), fix (K per chain: held by a hat) },
// R: the skull below the hair (a direction -> metres). Adds what does not change while it moves
export function prepare(C, R, sex) {
  const { n, K, P } = C, m = n * K, B = bodyOf(sex), seg = new Float32Array(n), off = new Float32Array(m), deep = new Float32Array(m), soft = new Float32Array(m), slow = new Float32Array(m), air = new Float32Array(m), box = headBox(R);
  for (let g = 0; g < n; g++) {
    let L = 0; for (let j = 1; j < K; j++) { const a = (g * K + j) * 3; L += hypot(P[a] - P[a - 3], P[a + 1] - P[a - 2], P[a + 2] - P[a - 1]); } seg[g] = L / (K - 1); let d0 = 0;
    for (let j = 0; j < K; j++) {
      const i = g * K + j, x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], s = (L * j) / (K - 1), r = hypot(x, y - CY, z - CZ), free = r - reach(box.T, x, y - CY, z - CZ);
      // it may be pressed down on the hair below it, a little
      off[i] = y > 1.52 ? (free < 0 ? free - 0.0004 : min(0.014, free * 0.7)) : 0; const e = depth(B, x, y, z); deep[i] = e < 0 ? e - 0.0005 : 0;
      // how far its weight bends a hair at this length: not at all near the root, all the way further down;
      // less where it lies on the head among the others
      const b = C.bend[g], d = (s / G) * (s * s) / (s * s + b * b), lie = y > 1.54 ? 0.4 + 0.6 * min(1, max(0, (free - 0.004) / 0.014)) : 1, one = j ? max(2e-5, (d - d0) * lie) : 0; d0 = d;
      soft[i] = C.fix[i] || !j ? 0 : one; slow[i] = j ? 0.56 / sqrt(max(2e-4, d * lie)) : 0; air[i] = C.drag[g] * (0.16 + 0.84 * min(1, max(0, (free - 0.002) / 0.016)));
    }
  }
  // the two chains that hang closest to each one: hair that touches goes along with each other
  const near = new Int16Array(n * 2).fill(-1); for (let g = 0; g < n; g++) { let a = 1e9, b = 1e9; for (let o = 0; o < n; o++) if (o !== g) { let d = 0; for (const j of [K >> 1, K - 1]) { const p = (g * K + j) * 3, q = (o * K + j) * 3; d += hypot(P[p] - P[q], P[p + 1] - P[q + 1], P[p + 2] - P[q + 2]); } if (d < a) { b = a; near[g * 2 + 1] = near[g * 2]; a = d; near[g * 2] = o; } else if (d < b) { b = d; near[g * 2 + 1] = o; } } if (a > 0.05) near[g * 2] = -1; if (b > 0.05) near[g * 2 + 1] = -1; }
  return { ...C, near, seg, off, deep, soft, slow, air, box: box.T, far: box.m + 0.016, sex };
}

const T0 = new Float64Array(12), TC = new Float64Array(12), Q = new Float64Array(4);
// c = inverse(a) * b for two placings (16 numbers, columns) that only turn, move and have one size
function rel(c, a, b) {
  const k = 1 / (a[0] * a[0] + a[1] * a[1] + a[2] * a[2]), x = b[12] - a[12], y = b[13] - a[13], z = b[14] - a[14];
  for (let r = 0; r < 3; r++) { const i = r * 4, p = a[i] * k, q = a[i + 1] * k, s = a[i + 2] * k; c[r] = p * b[0] + q * b[1] + s * b[2]; c[3 + r] = p * b[4] + q * b[5] + s * b[6]; c[6 + r] = p * b[8] + q * b[9] + s * b[10]; c[9 + r] = p * x + q * y + s * z; }
}
// the n-th part of a small turn and its way
function share(c, n) {
  const tr = c[0] + c[4] + c[8]; let w = 0.5 * sqrt(max(0, 1 + tr)); if (w < 0.3) w = 0.3; const f = 0.25 / w; let x = (c[5] - c[7]) * f / n, y = (c[6] - c[2]) * f / n, z = (c[1] - c[3]) * f / n; const e = x * x + y * y + z * z, v = sqrt(max(0, 1 - e));
  c[0] = 1 - 2 * (y * y + z * z); c[1] = 2 * (x * y + z * v); c[2] = 2 * (x * z - y * v); c[3] = 2 * (x * y - z * v); c[4] = 1 - 2 * (x * x + z * z); c[5] = 2 * (y * z + x * v); c[6] = 2 * (x * z + y * v); c[7] = 2 * (y * z - x * v); c[8] = 1 - 2 * (x * x + y * y); c[9] /= n; c[10] /= n; c[11] /= n;
}

const JOLT = 11;   // m/s2
const STILL = { x: 0, y: 0, z: 0 };
export class Strands {
  // C: prepare(...); out: Float32Array with two times four numbers per point (place; turn), K points in a
  // row, two rows per chain; o: where it starts in there, w: numbers from one row to the next
  constructor(C, out = new Float32Array(C.n * C.K * 8), o = 0, w = C.K * 4) {
    this.C = C; this.out = out; this.o = o; this.w = w; this.x = Float32Array.from(C.P); this.v = new Float32Array(C.P.length); this.y = new Float32Array(C.P.length); this.was = new Float64Array(16); this.step = 0.0095; this.on = false; this.felt = 0; this.mid = new Float64Array(6); this.t = Math.random() * 50; this.write();
  }
  // the clothes under the hair (clothBox). Hair that only just reaches them stays inside the collar
  wear(T) {
    const { n, K, P, seg } = this.C; this.cloth = T; this.on = false; if (!T) return; const Z = (this.free = new Float32Array(n * K));
    for (let g = 0; g < n; g++) { let e = 0; for (let j = 0; j < K; j++) { const i = g * K + j, a = i * 3, d = inCloth(T, P[a], P[a + 1], P[a + 2]); Z[i] = d < 0 ? d - 0.001 : 0; if (d < 0) e += seg[g]; } if (e > 0.045) for (let j = 0; j < K; j++) Z[g * K + j] = 0; }
  }
  // H, B: where the head and the chest are (from the pose the cut is built in to the world, 16 numbers);
  // air: the wind, m/s, in the world; own: how much of the wind of one's own way is felt
  update(dt, H, B, air, own = 1) {
    const C = this.C, { n, K, P, seg, off, deep, soft, slow, box, far, near } = C, AF = C.air, X = this.x, V = this.v, W = this.was;
    const size = hypot(H[0], H[1], H[2]); if (size < 0.01) { this.on = false; return; }
    const step = hypot(H[12] - W[12], H[13] - W[13], H[14] - W[14]); dt = min(dt, 0.06);
    // somewhere else all at once: nothing of the old swing comes along
    if (!this.on || step > 1.6) { this.felt = 0; X.set(P); V.fill(0); W.set(H); this.on = true; if (this.cloth) { if (!this.was2) this.was2 = new Float64Array(16); const Q = this.was2; Q.set(H); for (let i = 0; i < 16; i++) this.update(0.038, Q, B, STILL, 1); } this.write(); return; } if (dt < 1e-4) return;
    // (steps and jumps of an animation are harder than those of a living neck: what is beyond that goes into
    // the hair as well as into the head, so that it is not thrown about)
    { const c = this.mid, x = H[4] * CY + H[8] * CZ + H[12], y = H[5] * CY + H[9] * CZ + H[13], z = H[6] * CY + H[10] * CZ + H[14], ux = (x - c[0]) / dt, uy = (y - c[1]) / dt, uz = (z - c[2]) / dt, dx = ux - c[3], dy = uy - c[4], dz = uz - c[5], l = sqrt(dx * dx + dy * dy + dz * dz), most = JOLT * dt; c[0] = x; c[1] = y; c[2] = z; c[3] = ux; c[4] = uy; c[5] = uz;
      if (l > most && this.felt > 1) { const e = (1 - most / l) / (size * size), px = (dx * H[0] + dy * H[1] + dz * H[2]) * e, py = (dx * H[4] + dy * H[5] + dz * H[6]) * e, pz = (dx * H[8] + dy * H[9] + dz * H[10]) * e; for (let i = 0; i < V.length; i += 3) { V[i] += px; V[i + 1] += py; V[i + 2] += pz; } } if (this.felt < 2) this.felt++; }
    const m = min(4, ceil(dt / this.step)), h = dt / m, ih = 1 / h; rel(T0, H, W); share(T0, m); rel(TC, B, H); W.set(H);
    const [a0, a1, a2, b0, b1, b2, c0, c1, c2, tx, ty, tz] = T0, s1 = 1 / size, k2 = s1 * s1;
    // weight and air in the head's own directions and size; upright the weight is already in the cut
    const gx = -G * H[1] * k2, gy = -G * H[5] * k2 + G * s1, gz = -G * H[9] * k2;
    // (own < 1: behind glass the air goes along with the head)
    const mx = tx * ih * (1 - own), my = ty * ih * (1 - own), mz = tz * ih * (1 - own), ax = (air.x * H[0] + air.y * H[1] + air.z * H[2]) * k2 - mx, ay = (air.x * H[4] + air.y * H[5] + air.z * H[6]) * k2 - my, az = (air.x * H[8] + air.y * H[9] + air.z * H[10]) * k2 - mz;
    const CL = this.cloth, CF = this.free, BD = bodyOf(C.sex), h2 = h * h, lim = 9, even = 1 - exp(-h * 9); let ms = 0;
    for (let q = 0; q < m; q++) {
      this.t += h; const t = this.t;
      for (let g = 0; g < n; g++) {
        const L = seg[g], ph = C.ph[g], i0 = g * K; let px = P[i0 * 3], py = P[i0 * 3 + 1], pz = P[i0 * 3 + 2], qx = 0, qy = 0, qz = 0;
        for (let j = 1, i = i0 + 1; j < K; j++, i++) {
          const a = i * 3, ox = X[a], oy = X[a + 1], oz = X[a + 2], gX = px + P[a] - P[a - 3], gY = py + P[a + 1] - P[a - 2], gZ = pz + P[a + 2] - P[a - 1], sf = soft[i];
          if (!sf) { X[a] = px = gX; X[a + 1] = py = gY; X[a + 2] = pz = gZ; V[a] = V[a + 1] = V[a + 2] = 0; qx = qy = qz = 0; continue; }
          // the same place and the same way in the world, seen from where the head is now
          const x0 = a0 * ox + b0 * oy + c0 * oz + tx, y0 = a1 * ox + b1 * oy + c1 * oz + ty, z0 = a2 * ox + b2 * oy + c2 * oz + tz, wx = V[a], wy = V[a + 1], wz = V[a + 2]; let vx = a0 * wx + b0 * wy + c0 * wz, vy = a1 * wx + b1 * wy + c1 * wz, vz = a2 * wx + b2 * wy + c2 * wz;
          // the speed a point that is fast to the head has here
          const hx = (ox - x0) * ih, hy = (oy - y0) * ih, hz = (oz - z0) * ih;
          // the air takes it along, the more the faster it passes; unsteady behind the head, less on the far side
          const ux = ax - vx, uy = ay - vy, uz = az - vz, u = sqrt(ux * ux + uy * uy + uz * uz);
          if (u > 0.05) {
            const nx = ox, nz = oz - CZ, nl = 1 / (sqrt(nx * nx + nz * nz) + 1e-4), face = (ux * nx + uz * nz) * nl / u, f = min(13, u * u * size) * AF[i] * (0.74 - 0.26 * face) * h, s = j / K, w1 = sin(t * (3.1 + 0.55 * min(u, 9)) + ph - s * 2.6), w2 = sin(t * (5.3 + 0.9 * min(u, 9)) + ph * 1.7 - s * 4.1), d = f / u, tn = f * 0.5 * w1, up = f * (0.1 + 0.34 * w2) * (face > 0 ? 1 : 0.35);
            let fx = ux * d * (0.85 + 0.3 * w2) + nx * nl * up - nz * nl * tn * 0.8, fy = uy * d + f * 0.24 * w1, fz = uz * d * (0.85 + 0.3 * w2) + nz * nl * up + nx * nl * tn * 0.8;
            // (it can pull hair along, it cannot push it back into itself)
            const lx = gX - px, ly = gY - py, lz = gZ - pz, in1 = (fx * lx + fy * ly + fz * lz) / (L * L); if (in1 < 0) { fx -= lx * in1 * 0.8; fy -= ly * in1 * 0.8; fz -= lz * in1 * 0.8; } vx += fx; vy += fy; vz += fz;
          }
          vx += gx * h; vy += gy * h; vz += gz * h;
          const dm = 1 - 1 / (1 + slow[i] * h); vx += (hx - vx) * dm; vy += (hy - vy) * dm; vz += (hz - vz) * dm;
          let x = x0 + vx * h, y = y0 + vy * h, z = z0 + vz * h;
          // it wants to leave the one before the way it grew
          const k = h2 / (sf + h2); x += (gX - x) * k; y += (gY - y) * k; z += (gZ - z) * k;
          // nor does it break: it goes on the way the piece before it points
          // (at the skin it can lean over half way, further out it bends a little more with every piece)
          { let ex = x - gX - qx, ey = y - gY - qy, ez = z - gZ - qz; const e = sqrt(ex * ex + ey * ey + ez * ez), w = (j > 1 ? 0.3 : 0.5) * L, c = e > w ? 1 - w / e : 0, d = j > 1 ? max(c, even) : c; x -= ex * d; y -= ey * d; z -= ez * d; }
          // and does not get longer
          let dx = x - px, dy = y - py, dz = z - pz, l = L / (sqrt(dx * dx + dy * dy + dz * dz) + 1e-9); const rl = sqrt((gX - px) * (gX - px) + (gY - py) * (gY - py) + (gZ - pz) * (gZ - pz)) / L; l *= rl; x = px + dx * l; y = py + dy * l; z = pz + dz * l;
          // the head
          let rub = 0, cx = 0, cy = 0, cz = 0; vx = (x - x0) * ih; vy = (y - y0) * ih; vz = (z - z0) * ih;
          if (y > 1.52) { const ex = x, ey = y - CY, ez = z - CZ, r2 = ex * ex + ey * ey + ez * ez; if (r2 < far * far) { const r = sqrt(r2), R = reach(box, ex, ey, ez) + off[i]; if (r < R) { const e = R / r; x = ex * e; y = CY + ey * e; z = CZ + ez * e; rub = 0.12; cx = ex / r; cy = ey / r; cz = ez / r; } } }
          // neck, shoulders, chest
          if (y < BT) {
            const X1 = TC[0] * x + TC[3] * y + TC[6] * z + TC[9], Y1 = TC[1] * x + TC[4] * y + TC[7] * z + TC[10], Z1 = TC[2] * x + TC[5] * y + TC[8] * z + TC[11], e = depth(BD, X1, Y1, Z1) - deep[i];
            if (e < 0) { const o = min(0.02, -e), q0 = gr[0] * o, q1 = gr[1] * o, q2 = gr[2] * o, d0 = TC[0] * q0 + TC[1] * q1 + TC[2] * q2, d1 = TC[3] * q0 + TC[4] * q1 + TC[5] * q2, d2 = TC[6] * q0 + TC[7] * q1 + TC[8] * q2; x += d0; y += d1; z += d2; rub = 0.2; cx = d0 / o; cy = d1 / o; cz = d2 / o; }
            if (CL) { const e = inCloth(CL, X1, Y1, Z1) - CF[i]; if (e < 0) { const o = min(0.02, -e), q0 = gr[0] * o, q1 = gr[1] * o, q2 = gr[2] * o, d0 = TC[0] * q0 + TC[1] * q1 + TC[2] * q2, d1 = TC[3] * q0 + TC[4] * q1 + TC[5] * q2, d2 = TC[6] * q0 + TC[7] * q1 + TC[8] * q2; x += d0; y += d1; z += d2; rub = 0.3; cx = d0 / o; cy = d1 / o; cz = d2 / o; } }
          }
          // (it stops there and slides along, it does not jump off again)
          if (rub) {
            const into = (vx - hx) * cx + (vy - hy) * cy + (vz - hz) * cz; if (into < 0) { vx -= cx * into; vy -= cy * into; vz -= cz * into; } vx += (hx - vx) * rub; vy += (hy - vy) * rub; vz += (hz - vz) * rub;
            { const ex = x - gX - qx, ey = y - gY - qy, ez = z - gZ - qz, e = sqrt(ex * ex + ey * ey + ez * ez), c = e > 0.6 * L ? 1 - (0.6 * L) / e : 0; x -= ex * c; y -= ey * c; z -= ez * c; }
            dx = x - px; dy = y - py; dz = z - pz; l = (L * rl) / (sqrt(dx * dx + dy * dy + dz * dz) + 1e-9); if (l > 1.15 || l < 0.9) { x = px + dx * l; y = py + dy * l; z = pz + dz * l; }
          }
          const rx = vx - hx, ry = vy - hy, rz = vz - hz, r = rx * rx + ry * ry + rz * rz; if (r > lim * lim) { const e = lim / sqrt(r); vx = hx + rx * e; vy = hy + ry * e; vz = hz + rz * e; }
          X[a] = x; X[a + 1] = y; X[a + 2] = z; V[a] = vx; V[a + 1] = vy; V[a + 2] = vz; qx = x - gX; qy = y - gY; qz = z - gZ; px = x; py = y; pz = z; if (q === m - 1 && r > ms) ms = r;
        }
      }
    }
    // hair that lies side by side moves together
    const c = 1 - exp(-dt * 11); for (let g = 0; g < n; g++) { const u = near[g * 2], w = near[g * 2 + 1]; if (u < 0) continue; for (let j = 2; j < K; j++) { const i = g * K + j; if (!soft[i]) continue; const a = i * 3, p = (u * K + j) * 3, q = w < 0 ? p : (w * K + j) * 3; for (let x = 0; x < 3; x++) { const e = ((X[p + x] - P[p + x] + X[q + x] - P[q + x]) * 0.5 - X[a + x] + P[a + x]) * c; X[a + x] += e; V[a + x] += ((V[p + x] + V[q + x]) * 0.5 - V[a + x]) * c; } } }
    this.fast = sqrt(ms); this.write();
  }
  // where every point is and how the hair is turned there against the cut
  write() {
    const { n, K, P, soft } = this.C, Y = this.x, O = this.out, X = this.y;
    // no hair folds like a ruler: what differs from the cut is evened out along it (only for the eye, twice)
    for (let g = 0; g < n; g++) for (let x = 0; x < 3; x++) {
      const a = g * K * 3 + x; let d0 = Y[a] - P[a], d1 = Y[a + 3] - P[a + 3], e1 = d0, e2 = d1; X[a] = Y[a];
      for (let j = 1; j < K; j++) { const i = a + j * 3, d2 = j < K - 1 ? Y[i + 3] - P[i + 3] : 2 * d1 - d0, e = soft[g * K + j] ? d1 + (d0 - 2 * d1 + d2) * 0.25 : d1; d0 = d1; d1 = d2; X[i] = P[i] + e; if (j > 1 && soft[g * K + j - 1]) X[i - 3] = P[i - 3] + e2 + (e1 - 2 * e2 + e) * 0.2; if (j > 1) e1 = e2; e2 = e; }
    }
    for (let g = 0; g < n; g++) for (let j = 0; j < K; j++) {
      const a = (g * K + j) * 3, p = (j ? a - 3 : a), q = (j < K - 1 ? a + 3 : a), o = this.o + g * 2 * this.w + j * 4, e = o + this.w; O[o] = X[a]; O[o + 1] = X[a + 1]; O[o + 2] = X[a + 2];
      let ax = P[q] - P[p], ay = P[q + 1] - P[p + 1], az = P[q + 2] - P[p + 2], bx = X[q] - X[p], by = X[q + 1] - X[p + 1], bz = X[q + 2] - X[p + 2]; const l = 1 / (sqrt((ax * ax + ay * ay + az * az) * (bx * bx + by * by + bz * bz)) + 1e-12), w = 1 + (ax * bx + ay * by + az * bz) * l;
      let x = (ay * bz - az * by) * l, y = (az * bx - ax * bz) * l, z = (ax * by - ay * bx) * l; const k = 1 / sqrt(x * x + y * y + z * z + w * w + 1e-9); O[e] = x * k; O[e + 1] = y * k; O[e + 2] = z * k; O[e + 3] = w * k;
    }
  }
}

// ---------------------------------------------------------------- the shader's side
// gd: where a point of a card is beside its chain (xyz) and chain * 16 + place on it (w)
// uStr: the picture with the chains, uStrO: its first row for this head (-1: the hair stands still)
export const FOLLOW = /* glsl */`
  attribute vec4 gd; uniform highp sampler2D uStr;
  vec3 strTurn(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
  void strFollow(float row, inout vec3 p, inout vec3 n) {
    if (row < -0.5 || gd.w < 0.0) return;
    int g = int(floor(gd.w / 16.0)) * 2 + int(row + 0.5); float t = gd.w - floor(gd.w / 16.0) * 16.0; int j = int(t); t -= float(j);
    int k = textureSize(uStr, 0).x - 1; vec3 b = texelFetch(uStr, ivec2(j, g), 0).xyz, c = texelFetch(uStr, ivec2(j + 1, g), 0).xyz, d0 = (c - texelFetch(uStr, ivec2(max(0, j - 1), g), 0).xyz) * (j > 0 ? 0.5 : 1.0), d1 = (texelFetch(uStr, ivec2(min(k, j + 2), g), 0).xyz - b) * (j + 2 <= k ? 0.5 : 1.0);
    float u = t * t * (3.0 - 2.0 * t); vec3 a = mix(b, c, u) + d0 * (t * (1.0 - t) * (1.0 - t)) - d1 * (t * t * (1.0 - t));
    vec4 q = normalize(mix(texelFetch(uStr, ivec2(j, g + 1), 0), texelFetch(uStr, ivec2(j + 1, g + 1), 0), t));
    // what lies along the chain goes all the way with it, what lies beside it only turns a little
    vec3 w = normalize(c - b + 1e-7), o = strTurn(q, gd.xyz), l = w * dot(o, w); o -= l;
    p = a + l + mix(gd.xyz - strTurn(vec4(-q.xyz, q.w), l), o, min(1.0, 0.01 / (length(o) + 1e-5))); n = strTurn(q, n);
  }`;
