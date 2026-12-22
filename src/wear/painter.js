// Paints clothes, faces and hair away from the game's own thread. Jobs go to a small pool of
// workers; where workers cannot draw (no OffscreenCanvas) they run here, one at a time.
import src from 'worker:./worker.js';
import { runJob } from './jobs.js';

const wait = new Map(), queue = [], pend = [];
let ws = null, dead = false, nid = 1, busy = false;
function start() {
  if (ws || dead) return;
  try {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || !new OffscreenCanvas(4, 4).getContext('2d')) throw new Error('no worker canvas');
    const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), n = (navigator.hardwareConcurrency || 4) >= 6 ? 3 : 2;
    ws = Array.from({ length: n }, () => {
      const w = new Worker(url); w.load = 0;
      w.onmessage = (e) => {
        const { id, r, err } = e.data, q = wait.get(id); if (!q) return;
        wait.delete(id); w.load--; feed();
        if (err) { console.warn('painter', err); local(q); } else q.ok(r);
      };
      w.onerror = () => fail();
      return w;
    });
  } catch (e) { fail(); }
}
function fail() {
  if (dead) return;
  dead = true;
  if (ws) for (const w of ws) w.terminate();
  ws = null;
  for (const q of wait.values()) local(q);
  for (const q of pend) local(q);
  wait.clear(); pend.length = 0;
}
// the most urgent jobs first; every worker has one in hand and one waiting
function feed() {
  while (ws && pend.length) {
    const w = ws.reduce((a, b) => (b.load < a.load ? b : a));
    if (w.load > 1) return;
    let k = 0; for (let i = 1; i < pend.length; i++) if (pend[i].pri > pend[k].pri) k = i;
    const q = pend.splice(k, 1)[0], id = nid++;
    wait.set(id, q); w.load++; w.postMessage({ id, job: q.job });
  }
}
function local(q) { queue.push(q); if (!busy) { busy = true; setTimeout(step, 0); } }
function step() {
  if (!queue.length) { busy = false; return; }
  let k = 0; for (let i = 1; i < queue.length; i++) if (queue[i].pri > queue[k].pri) k = i;
  const q = queue.splice(k, 1)[0];
  try { q.ok(runJob(q.job)); } catch (e) { q.no(e); }
  setTimeout(step, 30);
}
// pri: 2 the player, 1 meshes and what everybody needs, 0 the rest
// → Promise<{ S, data: Uint8ClampedArray, nrm, gloss }>
export function paint(job, pri = 0) {
  start();
  return new Promise((ok, no) => {
    const q = { ok, no, job, pri };
    if (dead) return local(q);
    pend.push(q); feed();
  });
}
export const painterLoad = () => (dead ? queue.length : wait.size + pend.length);
