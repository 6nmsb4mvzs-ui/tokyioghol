// Which buildings keep their plain shape: those the story, the jobs and the dealers stand at.
// Collects every spot the story knows and writes src/world/plain.js.
//   node tools/plain.mjs
import { writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
registerHooks({ resolve(s, c, n) { return s.startsWith('worker:') ? { url: 'data:text/javascript,export default ""', shortCircuit: true } : n(s, c); } });
const { PLACES } = await import('../src/story/places.js');
const { CORNERS } = await import('../src/story/corners.js');
const P = [], add = (x, z, r) => { if (!Number.isFinite(x) || !Number.isFinite(z)) return; const o = P.find((q) => Math.hypot(q[0] - x, q[1] - z) < 2); if (o) o[2] = Math.max(o[2], r); else P.push([Math.round(x), Math.round(z), r]); };
for (const k in PLACES) {
  const p = PLACES[k];
  if (p.x !== undefined && !p.room) add(p.x, p.z, 11);
  for (const q of ['room', 'door', 'by', 'near', 'at']) if (Array.isArray(p[q])) add(p[q][0], p[q][1], q === 'near' ? 6 : 11);
  if (p.win) add(p.win[0], p.win[2], 11);
  if (p.stage) add(p.stage.x, p.stage.z, 11);
}
for (const [x, , z] of CORNERS) add(x, z, 7);
// the player's home, the plots beside it and the car dealers
for (const [x, z] of [[-1156, -1042], [-1186, -1034], [-1173, -1033], [-1133, -421], [-227, -1066], [210, -115]]) add(x, z, 16);
P.sort((a, b) => a[0] - b[0]);
writeFileSync(new URL('../src/world/plain.js', import.meta.url), `// Made by tools/plain.mjs: x, z and reach (m) of the spots whose buildings keep their shape.\nconst AT = [${P.map((p) => p.join(',')).join(', ')}];\n// whether a lot stands at one of them\nexport function isPlain(q) {\n  for (let i = 0; i < AT.length; i += 3) { const x = AT[i], z = AT[i + 1], r = AT[i + 2]; if (Math.hypot(Math.max(q.x0 - x, 0, x - q.x1), Math.max(q.z0 - z, 0, z - q.z1)) < r) return true; }\n  return false;\n}\n`);
console.log(P.length, 'spots');
