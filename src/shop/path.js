// The way through a room: A* on the floor grid that interiors/build.js keeps of every room
// (nav: { seen, nx, nz, g, x0, z0 }, seen = the floor one can walk on), then pulled straight.
const at = (N, x, z) => { const i = Math.floor((x - N.x0) / N.g), j = Math.floor((z - N.z0) / N.g); return i < 0 || j < 0 || i >= N.nx || j >= N.nz ? -1 : j * N.nx + i; };
export const walkable = (N, x, z) => { const k = at(N, x, z); return k >= 0 && !!N.seen[k]; };
// the nearest cell one can walk on
function snap(N, x, z, lim = 0.9) {
  const k = at(N, x, z); if (k >= 0 && N.seen[k]) return k;
  const r = Math.ceil(lim / N.g), ci = Math.floor((x - N.x0) / N.g), cj = Math.floor((z - N.z0) / N.g); let b = -1, bd = r * r + 1;
  for (let j = Math.max(0, cj - r); j <= Math.min(N.nz - 1, cj + r); j++) for (let i = Math.max(0, ci - r); i <= Math.min(N.nx - 1, ci + r); i++) { const d = (i - ci) ** 2 + (j - cj) ** 2; if (d < bd && N.seen[j * N.nx + i]) { bd = d; b = j * N.nx + i; } }
  return b;
}
// how near things stand: cells beside a wall or a rail cost more, so people keep off them
function edge(N) {
  if (N.edge) return N.edge;
  const { seen, nx, nz } = N, e = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    let c = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= nx || z >= nz || !seen[z * nx + x]) c = Math.max(c, Math.abs(a) < 2 && Math.abs(b) < 2 ? 2 : 1); }
    e[j * nx + i] = c;
  }
  return (N.edge = e);
}
const line = (N, x0, z0, x1, z1, max) => { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(d / (N.g * 0.5))), E = edge(N); for (let i = 0; i <= n; i++) { const k = at(N, x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n); if (k < 0 || !N.seen[k] || E[k] > max) return false; } return true; };
// [{ x, z }...] from (x0, z0) to (x1, z1), or null; block(x, z): a cell somebody stands on
export function findPath(N, x0, z0, x1, z1, block = null) {
  if (!N) return null;
  const { nx, nz, g, seen } = N, a = snap(N, x0, z0), b = snap(N, x1, z1); if (a < 0 || b < 0) return null;
  const E = edge(N), G = new Float32Array(nx * nz).fill(Infinity), from = new Int32Array(nx * nz).fill(-1), done = new Uint8Array(nx * nz), bi = b % nx, bj = (b / nx) | 0;
  const heap = [], H = (k) => Math.hypot((k % nx) - bi, ((k / nx) | 0) - bj);
  const push = (k, f) => { let i = heap.length; heap.push([f, k]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t[1]; };
  G[a] = 0; push(a, H(a));
  while (heap.length) {
    const k = pop(); if (done[k]) continue; done[k] = 1; if (k === b) break;
    const i = k % nx, j = (k / nx) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const x = i + di, z = j + dj; if (x < 0 || z < 0 || x >= nx || z >= nz) continue;
      const q = z * nx + x; if (!seen[q] || done[q]) continue;
      if (di && dj && (!seen[j * nx + x] || !seen[z * nx + i])) continue;
      let c = (di && dj ? 1.4142 : 1) * (1 + E[q] * 0.55); if (block && q !== b && block(N.x0 + (x + 0.5) * g, N.z0 + (z + 0.5) * g)) c += 40;
      const n = G[k] + c; if (n < G[q]) { G[q] = n; from[q] = k; push(q, n + H(q)); }
    }
  }
  if (b !== a && from[b] < 0) return null;
  const P = []; for (let k = b; k >= 0; k = from[k]) { P.push({ x: N.x0 + ((k % nx) + 0.5) * g, z: N.z0 + (((k / nx) | 0) + 0.5) * g }); if (k === a) break; }
  P.reverse(); P[P.length - 1] = walkable(N, x1, z1) ? { x: x1, z: z1 } : P[P.length - 1];
  const out = []; let i = 0;
  while (i < P.length - 1) { let j = Math.min(P.length - 1, i + 60); while (j > i + 1 && !line(N, P[i].x, P[i].z, P[j].x, P[j].z, 1)) j--; out.push(P[j]); i = j; }
  if (!out.length) out.push(P[P.length - 1]);
  return out;
}
