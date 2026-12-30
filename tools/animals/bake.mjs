// node tools/animals/bake.mjs [names]: sculpts the animals (several at a time) and writes src/world/wildlife/shapes.js
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { sculpt, pack } from './sculpt.mjs'; import * as quads from './quads.mjs'; import * as birds from './birds.mjs'; import * as critters from './critters.mjs'; import * as Bones from '../../src/world/wildlife/bones.js'; import { BB } from '../../src/world/wildlife/birdbones.js';
const LIST = { ...quads.MORE, ...birds.MORE, ...critters.MORE }, BONES = { Q: Bones.QB, B: BB };
if (!isMainThread) { const A = LIST[workerData](), p = pack(await sculpt(A), BONES[A.bones]); parentPort.postMessage(p); } else {
  const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src/world/wildlife/shapes.js'), only = process.argv.slice(2), old = fs.existsSync(out) ? Object.fromEntries([...fs.readFileSync(out, 'utf8').matchAll(/^ {2}(\w+): (\{.*\}),$/gm)].map((m) => [m[1], m[2]])) : {};
  const todo = Object.keys(LIST).filter((k) => !only.length || only.includes(k) || !old[k]), one = async () => { for (let k; (k = todo.shift());) { const p = await new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: k }); w.on('message', ok); w.on('error', no); }); old[k] = JSON.stringify(p); console.log(k, p.n, 'points', p.t.join('/'), 'triangles'); } };
  await Promise.all([one(), one(), one(), one()]);
  fs.writeFileSync(out, '// made by tools/animals/bake.mjs: the sculpted animals (points, triangles for near, middle and far)\nexport const SHAPES = {\n' + Object.keys(LIST).map((k) => '  ' + k + ': ' + old[k] + ',\n').join('') + '};\n');
}
