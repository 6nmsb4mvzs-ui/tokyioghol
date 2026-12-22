import { runJob } from './jobs.js';
import { meshBuffers } from './crowdmesh.js';
self.onmessage = (e) => {
  const { id, job } = e.data;
  try {
    const r = runJob(job), tr = r.pos ? meshBuffers(r) : r.mips ? r.mips.map((m) => m.buffer) : [r.data.buffer];
    if (r.nrm) tr.push(r.nrm.buffer);
    self.postMessage({ id, r }, tr);
  } catch (err) { self.postMessage({ id, err: String((err && err.stack) || err) }); }
};
