// The painting jobs, run in the worker (or on the page where no worker can paint)
import { paintGarment } from './paint.js';
import { paintFace, paintSkin, paintHand, paintHair, FACES } from './face.js';
import { crowdMesh } from './crowdmesh.js';
// the smaller copies of a picture for the distance (alpha round 205 is metal, see paint.js). cut: alpha is a cut-out (its edges keep their
// colour and thin parts are not eaten away); otherwise alpha is just a fourth value
function mipChain(d, S, cut) {
  const out = [new Uint8Array(d.buffer, d.byteOffset, d.byteLength)];
  for (let s = S, a = out[0]; s > 1; s >>= 1) {
    const h = s >> 1, b = new Uint8Array(h * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < h; x++) {
      const i = (y * 2 * s + x * 2) * 4, o = (y * h + x) * 4, k = [i, i + 4, i + s * 4, i + s * 4 + 4];
      let r = 0, g = 0, l = 0, w = 0, A = 0, hi = 0;
      for (const q of k) { const v = cut ? a[q + 3] + 1 : 1; r += a[q] * v; g += a[q + 1] * v; l += a[q + 2] * v; w += v; A += a[q + 3]; if (a[q + 3] > hi) hi = a[q + 3]; }
      b[o] = r / w; b[o + 1] = g / w; b[o + 2] = l / w; b[o + 3] = cut ? (hi < 212 ? Math.min(205, (A / 4) * 1.4) : A > 4 * 196 ? A / 4 : Math.min(255, (A / 4) * 1.18)) : A / 4;
    }
    out.push(b); a = b;
  }
  return out;
}
export function runJob(j) {
  if (j.t === 'mesh') return crowdMesh(j);
  if (j.mips) { const r = runJob({ ...j, mips: 0 }); return { S: r.S, gloss: r.gloss, metal: r.metal, nrm: null, mips: mipChain(r.data, r.S, j.t === 'item' || j.t === 'hair') }; }
  if (j.t === 'item') return paintGarment(j.it, j.S, { normal: j.normal, flat: j.flat });
  if (j.t === 'face') return paintFace(j.f, j.S);
  if (j.t === 'skin') return paintSkin(j.sex, j.S, j.o || {});
  if (j.t === 'hand') return paintHand(j.sex, j.S, j.o || {});
  if (j.t === 'hair') return paintHair(j.S);
  // a sheet of small pictures side by side (n x n cells), for the people in the streets
  if (j.t === 'cells') {
    const C = j.S / j.n, out = new Uint8ClampedArray(j.S * j.S * 4);
    j.jobs.forEach((q, i) => {
      if (!q) return;
      const r = runJob({ ...q, S: C }), x0 = (i % j.n) * C, y0 = Math.floor(i / j.n) * C;
      for (let y = 0; y < C; y++) out.set(r.data.subarray(y * C * 4, (y + 1) * C * 4), ((y0 + y) * j.S + x0) * 4);
    });
    return { S: j.S, data: out, nrm: null, gloss: 0 };
  }
  throw new Error('no job ' + j.t);
}
export { FACES };
