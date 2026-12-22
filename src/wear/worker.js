import { runJob } from './jobs.js';
self.onmessage = (e) => {
  const { id, job } = e.data;
  try {
    const r = runJob(job), tr = [r.data.buffer];
    if (r.nrm) tr.push(r.nrm.buffer);
    self.postMessage({ id, r }, tr);
  } catch (err) { self.postMessage({ id, err: String((err && err.stack) || err) }); }
};
