// The place in front of a seat: where a plate goes on the table there. The tables of a room are
// just triangles, so it is felt for from above: how high the table is, where its edge lies, and
// which of the dishes that stand about would be in the way (they are cleared away).
const R = 0.115;

// the triangles of the room round (x, z), without those of the dishes on the tables
function near(B, x, z, r, y0, y1, plates) {
  const out = []; for (const m of B.meshes) {
    if (m !== B.int && m !== B.glass) continue; const gl = m === B.glass, I = m.geometry.index.array, P = m.geometry.attributes.position.array, skip = plates.map((p) => (gl ? [p.g0, p.g1] : [p.i0, p.i1])).filter((q) => q[1] > q[0]).sort((a, b) => a[0] - b[0]); let s = 0;
    for (let i = 0; i < I.length; i += 3) {
      while (s < skip.length && i >= skip[s][1]) s++; if (s < skip.length && i >= skip[s][0]) { i = skip[s][1] - 3; continue; }
      const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ay = P[a + 1], by = P[b + 1], cy = P[c + 1]; if (Math.max(ay, by, cy) < y0 || Math.min(ay, by, cy) > y1) continue;
      const ax = P[a], bx = P[b], cx = P[c]; if (Math.max(ax, bx, cx) < x - r || Math.min(ax, bx, cx) > x + r) continue; const az = P[a + 2], bz = P[b + 2], cz = P[c + 2]; if (Math.max(az, bz, cz) < z - r || Math.min(az, bz, cz) > z + r) continue;
      const D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(D) < 1e-9) continue; out.push(ax, ay, az, bx, by, bz, cx, cy, cz, 1 / D);
    }
  } return out;
}
// the highest surface above (x, z) up to y1 (T: ten numbers for every triangle)
function top(T, x, z, y1) { let h = -1e9; for (let i = 0; i < T.length; i += 10) { const ax = T[i], ay = T[i + 1], az = T[i + 2], bx = T[i + 3], by = T[i + 4], bz = T[i + 5], cx = T[i + 6], cy = T[i + 7], cz = T[i + 8], k = T[i + 9], u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) * k; if (u < -1e-4 || u > 1.0001) continue; const v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) * k; if (v < -1e-4 || u + v > 1.0001) continue; const y = u * ay + v * by + (1 - u - v) * cy; if (y > h && y <= y1) h = y; } return h; }

// → { x, y, z, h, clear: [plates...] }, or null where there is no table in reach
export function tableAt(B, s) {
  if (s.table !== undefined) return s.table; s.table = null; if (!B.int) return null;
  const fx = Math.sin(s.yaw), fz = Math.cos(s.yaw), y0 = s.y + Math.max(0.24, s.h + 0.1), y1 = s.y + Math.min(1.24, s.h + 0.62), T = near(B, s.cx + fx * 0.55, s.cz + fz * 0.55, 0.62, y0 - 0.02, y1 + 0.02, B.plates || []); if (!T.length) return null;
  const at = (d, q) => top(T, s.cx + fx * d + fz * q, s.cz + fz * d - fx * q, y1), H = new Map();
  for (let d = 0.26; d < 0.86; d += 0.04) for (const q of [-0.09, 0, 0.09]) { const h = at(d, q); if (h > y0) { const k = Math.round(h * 80); H.set(k, (H.get(k) || 0) + 1); } }
  let k = null, n = 0; for (const [h, c] of H) { const m = c + (H.get(h + 1) || 0) * 0.5 + (H.get(h - 1) || 0) * 0.5; if (m > n) { n = m; k = h; } } if (k === null || n < 5) return null;
  let hy = 0, hn = 0; for (let d = 0.26; d < 0.86; d += 0.04) for (const q of [-0.09, 0, 0.09]) { const h = at(d, q); if (Math.abs(h - k / 80) < 0.02) { hy = Math.max(hy, h); hn++; } } if (!hn) return null;
  // the edge towards the seat, then the nearest free disc behind it
  let e = 0.26; while (e < 0.86 && Math.abs(at(e, 0) - hy) > 0.012) e += 0.02; if (e > 0.72) return null;
  let best = null, bs = 1e9; for (let i = 0; i < 6; i++) for (const q of [0, 0.05, -0.05, 0.1, -0.1, 0.16, -0.16]) {
    const d = e + R + 0.035 + i * 0.03; let off = 0, clut = 0; for (let j = 0; j < 9; j++) { const a = j * Math.PI / 4, r = j === 8 ? 0 : R, h = at(d + Math.cos(a) * r, q + Math.sin(a) * r); if (h < hy - 0.012) off++; else if (h > hy + 0.012) clut++; }
    const c = off * 3 + clut * 2 + i * 0.35 + Math.abs(q) * 5; if (c < bs) { bs = c; best = { d, q, off, clut }; }
  }
  if (!best || best.off > 1 || best.clut > 2) return null;
  const x = s.cx + fx * best.d + fz * best.q, z = s.cz + fz * best.d - fx * best.q, clear = (B.plates || []).filter((p) => Math.abs(p.y - hy) < 0.12 && Math.hypot(p.x - x, p.z - z) < 0.235);
  return (s.table = { x, y: hy + 0.002, z, h: hy - s.y, d: best.d, clear });
}
// take the dishes off that stand there
export function clearTable(B, t) {
  for (const p of t.clear) for (const [m, a, b] of [[B.int, p.i0, p.i1], [B.glass, p.g0, p.g1]]) { if (!m || !(b > a) || p.gone) continue; const I = m.geometry.index; I.array.fill(0, a, b); I.addUpdateRange(a, b - a); I.needsUpdate = true; } for (const p of t.clear) p.gone = true;
}
