// The painting jobs, run in the worker (or on the page where no worker can paint)
import { paintGarment } from './paint.js';
import { paintFace, paintSkin, paintHair, FACES } from './face.js';
export function runJob(j) {
  if (j.t === 'item') return paintGarment(j.it, j.S, { normal: j.normal });
  if (j.t === 'face') return paintFace(j.f, j.S);
  if (j.t === 'skin') return paintSkin(j.sex, j.S, j.o || {});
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
