// The names of the shops at the spots the story, the favours and the dealers use, written down
// so that a change to buildings elsewhere cannot hand them to somebody else.
// Writes src/world/interiors/pins.js.
//   node tools/pins.mjs [source root to read the names from]
import { writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';
registerHooks({ resolve(s, c, n) { return s.startsWith('worker:') ? { url: 'data:text/javascript,export default ""', shortCircuit: true } : n(s, c); } });
const root = process.argv[2] ? pathToFileURL(process.argv[2] + '/') : new URL('../src/', import.meta.url);
const { generateLayout } = await import(new URL('world/layout.js', root));
const { doorKey } = await import(new URL('world/interiors/plan.js', root));
const { isPlain } = await import('../src/world/plain.js');
const c = generateLayout(1337), out = [];
for (const v of c.venues) if (v.theme && v.name && isPlain(v.b.lot)) out.push([doorKey(v), v.br ? 1 : 0, v.real ? 1 : 0, v.name]);
out.sort((a, b) => (a[0] < b[0] ? -1 : 1));
writeFileSync(new URL('../src/world/interiors/pins.js', import.meta.url), `// Made by tools/pins.mjs: door key (plan.js) -> [a brand's, a real name, name]\nexport const PINS = {\n${out.map(([k, b, r, n]) => `  '${k}': [${b}, ${r}, ${JSON.stringify(n)}],`).join('\n')}\n};\n`);
console.log(out.length, 'names');
