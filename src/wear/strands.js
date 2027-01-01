// Hair that moves by itself, calmly. Every clump of a cut is a chain of points that stands still where it
// was cut and gives way a little: one soft, well damped sway per chain, slower the longer it is, pulled by
// its weight when the head leans, by the head going and turning, and by the air. The root hardly gives, the
// end the most. Head (face and ears too), neck, shoulders and clothes hold it back: they only say where it
// cannot be, they never push it into motion. hair.js says where the chains lie (guidesOf), the cards
// follow them in the shader.
//
// With the head upright and still and no wind, hair lies exactly as it was cut.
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

// how close to the trunk a point lies (1: on it, 0: 6 cm away)
function close(B, x, y, z) {
  const p = (BT - y) * 100; if (p <= 0) return 0; const a = min(BN - 1, floor(p)) * 4, dz = z - B[a + 3], ux = x / B[a], uz = dz / B[a + (dz > 0 ? 1 : 2)], f = sqrt(ux * ux + uz * uz), l = hypot(x, dz) * (1 - 1 / max(1, f)); return min(1, max(0, 1 - (l - 0.012) / 0.048)) * min(1, p / 6);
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
  const { n, K, P } = C, m = n * K, B = bodyOf(sex), seg = new Float32Array(n), off = new Float32Array(m), deep = new Float32Array(m), soft = new Float32Array(m), air = new Float32Array(m), box = headBox(R);
  for (let g = 0; g < n; g++) {
    let L = 0; for (let j = 1; j < K; j++) { const a = (g * K + j) * 3; L += hypot(P[a] - P[a - 3], P[a + 1] - P[a - 2], P[a + 2] - P[a - 1]); } seg[g] = L / (K - 1); let d0 = 0;
    for (let j = 0; j < K; j++) {
      const i = g * K + j, x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], s = (L * j) / (K - 1), r = hypot(x, y - CY, z - CZ), free = r - reach(box.T, x, y - CY, z - CZ);
      // it may be pressed down on the hair below it, a little
      off[i] = y > 1.52 ? (free < 0 ? free - 0.0004 : min(0.014, free * 0.7)) : 0; const e = depth(B, x, y, z); deep[i] = e < 0 ? e - 0.0005 : 0;
      // how far its weight bends a hair at this length: not at all near the root, all the way further down;
      // less where it lies on the head among the others
      const b = C.bend[g], d = (s / G) * (s * s) / (s * s + b * b), lie = y > 1.54 ? 0.4 + 0.6 * min(1, max(0, (free - 0.004) / 0.014)) : 1, one = j ? max(2e-5, (d - d0) * lie) : 0; d0 = d;
      soft[i] = C.fix[i] || !j ? 0 : one; air[i] = C.drag[g] * (0.16 + 0.84 * min(1, max(0, (free - 0.002) / 0.016)));
    }
  }
  // how much of the sway of its end a point has; how freely the chain hangs (metres); how much a point that
  // lies on the head stays down there, and one that lies on chest and shoulders with those
  const part = new Float32Array(m), free = new Float32Array(n), w2 = new Float32Array(n), damp = new Float32Array(n), hold = new Float32Array(m), lay = new Float32Array(m), end = new Float32Array(n), live = new Float32Array(n);
  for (let g = 0; g < n; g++) {
    let S = 0; for (let j = 0; j < K; j++) { const i = g * K + j, r = hypot(P[i * 3], P[i * 3 + 1] - CY, P[i * 3 + 2] - CZ) - reach(box.T, P[i * 3], P[i * 3 + 1] - CY, P[i * 3 + 2] - CZ); S += soft[i]; part[i] = S; hold[i] = 0.85 * (1 - min(1, max(0, (r - 0.012) / 0.05))); }
    const L = (free[g] = min(0.6, S * G)); if (L < 0.006) { for (let j = 0; j < K; j++) part[g * K + j] = 0; free[g] = 0; continue; } for (let j = 0; j < K; j++) { const i = g * K + j; part[i] /= S; lay[i] = 0.75 * close(B, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) * min(1, part[i] * 2.5); }
    // the beat of a lock: its weight and its stiffness. No two are quite alike
    w2[g] = min(3000, (1.6 * G) / L + 1.6 / (L * L)) * (1 + 0.13 * sin(C.ph[g])); damp[g] = 0.78 - 0.2 * min(1, L / 0.3); live[g] = 1 + 2.2 * (1 - min(1, L / 0.2)); end[g] = air[g * K + K - 1] * live[g];
  }
  return { ...C, seg, off, deep, soft, part, free, w2, damp, hold, lay, end, live, box: box.T, far: box.m + 0.016, sex };
}

const TC = new Float64Array(12), TI = new Float64Array(12), FR = new Float64Array(48), PU = new Float64Array(48);
// c = inverse(a) * b for two placings (16 numbers, columns) that only turn, move and have one size
function rel(c, a, b) {
  const k = 1 / (a[0] * a[0] + a[1] * a[1] + a[2] * a[2]), x = b[12] - a[12], y = b[13] - a[13], z = b[14] - a[14];
  for (let r = 0; r < 3; r++) { const i = r * 4, p = a[i] * k, q = a[i + 1] * k, s = a[i + 2] * k; c[r] = p * b[0] + q * b[1] + s * b[2]; c[3 + r] = p * b[4] + q * b[5] + s * b[6]; c[6 + r] = p * b[8] + q * b[9] + s * b[10]; c[9 + r] = p * x + q * y + s * z; }
}

// how strongly the head pulls its hair along, its weight when the head leans, and the air (1: all of it;
// short hair, stiffer by far, gets more of it, or it would look like a cap)
const PULL = 0.45, LEAN = 0.6, AIRY = 0.6, MOST = 8;   // MOST: m/s2, a jolt beyond that hardly adds anything
export class Strands {
  // C: prepare(...); out: Float32Array with two times four numbers per point (place; turn), K points in a
  // row, two rows per chain; o: where it starts in there, w: numbers from one row to the next
  constructor(C, out = new Float32Array(C.n * C.K * 8), o = 0, w = C.K * 4) {
    const m = C.P.length, n = C.n * 3; this.C = C; this.out = out; this.o = o; this.w = w; this.x = Float32Array.from(C.P); this.y = new Float32Array(m); this.was = new Float64Array(16); this.on = false; this.t = Math.random() * 50;
    // per chain, in the world: how far its end is off, how fast, where it would be, how that place goes;
    // per point, in the head: how far head, body and clothes hold it off
    this.d = new Float64Array(n); this.v = new Float64Array(n); this.at = new Float64Array(n); this.go = new Float64Array(n); this.off = new Float32Array(m); this.write();
  }
  // the clothes under the hair (clothBox). Hair that only just reaches them stays inside the collar
  wear(T) {
    const { n, K, P, seg } = this.C; this.cloth = T; this.on = false; if (!T) return; const Z = (this.free = new Float32Array(n * K));
    for (let g = 0; g < n; g++) { let e = 0; for (let j = 0; j < K; j++) { const i = g * K + j, a = i * 3, d = inCloth(T, P[a], P[a + 1], P[a + 2]); Z[i] = d < 0 ? d - 0.001 : 0; if (d < 0) e += seg[g]; } if (e > 0.045) for (let j = 0; j < K; j++) Z[g * K + j] = 0; }
  }
  // H, B: where the head and the chest are (from the pose the cut is built in to the world, 16 numbers);
  // air: the wind, m/s, in the world; own: how much of the wind of one's own way is felt
  update(dt, H, B, air, own = 1) {
    const C = this.C, { n, K, P, off, deep, part, free, w2, damp, hold, lay, end, live, box, far } = C, X = this.x, D = this.d, V = this.v, A = this.at, U = this.go, O = this.off, W = this.was, size = hypot(H[0], H[1], H[2]); if (size < 0.01) { this.on = false; return; }
    // somewhere else all at once: nothing of the old sway comes along
    const first = !this.on || hypot(H[12] - W[12], H[13] - W[13], H[14] - W[14]) > 1.6; dt = min(dt, 0.1); if (!first && dt < 1e-4) return; W.set(H); this.on = true; if (first) { D.fill(0); V.fill(0); U.fill(0); dt = 0; }
    const k2 = 1 / (size * size), s1 = 1 / size, CL = this.cloth, CF = this.free, BD = bodyOf(C.sex), t = (this.t += dt), follow = 1 - exp(-dt * 22), ease = first ? 1 : 1 - exp(-dt * 13); rel(TC, B, H); rel(TI, H, B);
    // its weight: what the head's lean changes against the cut
    const gx = G * LEAN * H[4] * s1, gy = G * LEAN * (H[5] * s1 - 1), gz = G * LEAN * H[6] * s1;
    for (let g = 0; g < n; g++) {
      const i0 = g * K, a0 = i0 * 3, c = g * 3, L = free[g]; let dx = 0, dy = 0, dz = 0;
      if (L) {
        const e = (i0 + K - 1) * 3, x = P[e], y = P[e + 1], z = P[e + 2], ax = H[0] * x + H[4] * y + H[8] * z + H[12], ay = H[1] * x + H[5] * y + H[9] * z + H[13], az = H[2] * x + H[6] * y + H[10] * z + H[14];
        let fx = gx, fy = gy, fz = gz;
        if (first) { D[c] = fx / w2[g]; D[c + 1] = fy / w2[g]; D[c + 2] = fz / w2[g]; }
        else {
          // the place it hangs from goes: the hair stays behind a little. (evened out: what trembles in a
          // step or between two pictures never gets to the hair)
          const ux = ((ax - A[c]) / dt - U[c]) * follow, uy = ((ay - A[c + 1]) / dt - U[c + 1]) * follow, uz = ((az - A[c + 2]) / dt - U[c + 2]) * follow, p = (PULL * live[g]) / (1 + sqrt(ux * ux + uy * uy + uz * uz) / (dt * MOST)); U[c] += ux; U[c + 1] += uy; U[c + 2] += uz; V[c] -= ux * p; V[c + 1] -= uy * p; V[c + 2] -= uz * p;
          // the air, in slow waves that run over the whole head
          const q = x * 9 + y * 7 + z * 5, wx = air.x - U[c] * own, wy = (air.y - U[c + 1] * own) * 0.5, wz = air.z - U[c + 2] * own, u = sqrt(wx * wx + wy * wy + wz * wz), f = ((end[g] * u) / (1 + (end[g] * u * u) / 8)) * AIRY * (1 + 0.28 * sin(t * 1.9 - q) + 0.16 * sin(t * 3.1 - q * 1.7)), sd = 0.16 * sin(t * 2.4 - q * 1.3 + 1); fx += (wx - wz * sd) * f; fy += wy * f; fz += (wz + wx * sd) * f;
          // one soft sway, reckoned exactly: the same at any frame rate
          const w = sqrt(w2[g]), z1 = damp[g], wd = w * sqrt(1 - z1 * z1), ee = exp(-z1 * w * dt), cs = Math.cos(wd * dt) * ee, sn = (sin(wd * dt) * ee) / wd;
          for (let k = 0; k < 3; k++) { const r = (k ? (k > 1 ? fz : fy) : fx) / w2[g], y0 = D[c + k] - r, v0 = V[c + k]; D[c + k] = r + y0 * cs + (v0 + z1 * w * y0) * sn; V[c + k] = v0 * cs - (z1 * w * v0 + w2[g] * y0) * sn; }
        }
        A[c] = ax; A[c + 1] = ay; A[c + 2] = az;
        // in the head's own directions, and never more than hair of that length can do
        const d0 = D[c], d1 = D[c + 1], d2 = D[c + 2]; dx = (d0 * H[0] + d1 * H[1] + d2 * H[2]) * k2; dy = (d0 * H[4] + d1 * H[5] + d2 * H[6]) * k2; dz = (d0 * H[8] + d1 * H[9] + d2 * H[10]) * k2; const l = 1 / (1 + sqrt(dx * dx + dy * dy + dz * dz) / (L * 0.9)); dx *= l; dy *= l; dz *= l;
      }
      // the chain with that sway (f), and the same held off by head, body and clothes (p)
      let fx = P[a0], fy = P[a0 + 1], fz = P[a0 + 2], px = fx, py = fy, pz = fz, lx = 0, ly = 0, lz = 0; X[a0] = fx; X[a0 + 1] = fy; X[a0 + 2] = fz;
      for (let j = 1, i = i0 + 1, a = a0 + 3; j < K; j++, i++, a += 3) {
        const sx = P[a] - P[a - 3], sy = P[a + 1] - P[a - 2], sz = P[a + 2] - P[a - 1]; let nx = P[a], ny = P[a + 1] - CY, nz = P[a + 2] - CZ; const nl = 1 / sqrt(nx * nx + ny * ny + nz * nz), h = (dx * nx + dy * ny + dz * nz) * nl * nl * hold[i], w = part[i], y0 = lay[i]; let mx = (dx - nx * h) * w, my = (dy - ny * h) * w, mz = (dz - nz * h) * w; if (y0) { const x = P[a], y = P[a + 1], z = P[a + 2]; mx += (TI[0] * x + TI[3] * y + TI[6] * z + TI[9] - x - mx) * y0; my += (TI[1] * x + TI[4] * y + TI[7] * z + TI[10] - y - my) * y0; mz += (TI[2] * x + TI[5] * y + TI[8] * z + TI[11] - z - mz) * y0; }
        let ex = sx + mx - lx, ey = sy + my - ly, ez = sz + mz - lz; lx = mx; ly = my; lz = mz; const l = sqrt((sx * sx + sy * sy + sz * sz) / (ex * ex + ey * ey + ez * ez + 1e-12)); ex *= l; ey *= l; ez *= l; fx += ex; fy += ey; fz += ez; let x = px + ex, y = py + ey, z = pz + ez;
        if (w) {
          if (y > 1.52) { const qx = x, qy = y - CY, qz = z - CZ, r2 = qx * qx + qy * qy + qz * qz; if (r2 < far * far) { const r = sqrt(r2), R = reach(box, qx, qy, qz) + off[i]; if (r < R) { const e = R / r; x = qx * e; y = CY + qy * e; z = CZ + qz * e; } } }
          if (y < BT) {
            for (let k = 0; k < (CL ? 2 : 1); k++) {
              const X1 = TC[0] * x + TC[3] * y + TC[6] * z + TC[9], Y1 = TC[1] * x + TC[4] * y + TC[7] * z + TC[10], Z1 = TC[2] * x + TC[5] * y + TC[8] * z + TC[11], e = k ? inCloth(CL, X1, Y1, Z1) - CF[i] : depth(BD, X1, Y1, Z1) - deep[i]; if (e >= 0) continue;
              const o = min(0.05, -e), q0 = gr[0] * o, q1 = gr[1] * o, q2 = gr[2] * o; x += TC[0] * q0 + TC[1] * q1 + TC[2] * q2; y += TC[3] * q0 + TC[4] * q1 + TC[5] * q2; z += TC[6] * q0 + TC[7] * q1 + TC[8] * q2;
            }
          }
        }
        px = x; py = y; pz = z;
        const q = j * 3; FR[q] = fx; FR[q + 1] = fy; FR[q + 2] = fz; PU[q] = x - fx; PU[q + 1] = y - fy; PU[q + 2] = z - fz;
      }
      // (what holds off the end leans the hair above it out as well: it goes over an edge in a curve. And
      // all that gives way and takes hold softly)
      for (let j = K - 1; j > 0; j--) {
        const q = j * 3, a = a0 + q, i = i0 + j; if (j < K - 1) { const l0 = PU[q] * PU[q] + PU[q + 1] * PU[q + 1] + PU[q + 2] * PU[q + 2], l1 = PU[q + 3] * PU[q + 3] + PU[q + 4] * PU[q + 4] + PU[q + 5] * PU[q + 5]; if (l1 > l0) { const e = 0.58 * (1 - sqrt(l0 / l1)) * min(1, part[i] * 4); for (let k = q; k < q + 3; k++) PU[k] += (PU[k + 3] - PU[k]) * e; } }
        O[a] += (PU[q] - O[a]) * ease; O[a + 1] += (PU[q + 1] - O[a + 1]) * ease; O[a + 2] += (PU[q + 2] - O[a + 2]) * ease; let x = FR[q] + O[a], y = FR[q + 1] + O[a + 1], z = FR[q + 2] + O[a + 2];
        if (part[i] && y > 1.52) { const qx = x, qy = y - CY, qz = z - CZ, r2 = qx * qx + qy * qy + qz * qz; if (r2 < far * far) { const r = sqrt(r2), R = reach(box, qx, qy, qz) + off[i]; if (r < R) { const e = R / r; x = qx * e; y = CY + qy * e; z = CZ + qz * e; } } }
        X[a] = x; X[a + 1] = y; X[a + 2] = z;
      }
    }
    this.write();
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
