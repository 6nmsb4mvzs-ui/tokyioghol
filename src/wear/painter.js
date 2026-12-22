// Paints clothes, faces and hair away from the game's own thread. Jobs go to a small pool of
// workers; where workers cannot draw (no OffscreenCanvas) they run here, one at a time.
import src from 'worker:./worker.js';
import { runJob } from './jobs.js';

const wait = new Map(), queue = [];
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
        wait.delete(id); w.load--;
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
  wait.clear();
}
function local(q) { queue.push(q); if (!busy) { busy = true; setTimeout(step, 0); } }
function step() {
  const q = queue.shift();
  if (!q) { busy = false; return; }
  try { q.ok(runJob(q.job)); } catch (e) { q.no(e); }
  setTimeout(step, 30);
}
// → Promise<{ S, data: Uint8ClampedArray, nrm, gloss }>
export function paint(job) {
  start();
  return new Promise((ok, no) => {
    const q = { ok, no, job };
    if (dead) return local(q);
    const w = ws.reduce((a, b) => (b.load < a.load ? b : a)), id = nid++;
    wait.set(id, q); w.load++; w.postMessage({ id, job });
  });
}
export const painterLoad = () => (dead ? queue.length : wait.size);
