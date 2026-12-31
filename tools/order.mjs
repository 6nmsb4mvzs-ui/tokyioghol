// Loads every part of src/ in the order of the bundle and stops where one reads another that has
// not been loaded yet. In the bundle that is no error but an undefined value: from 0.27.0 to 0.53.0
// the entrance halls had no walls and no lifts because of it. tools/build.mjs runs this first.
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

registerHooks({ resolve: (s, c, next) => (s.startsWith('worker:') ? { url: 'data:text/javascript,export default ""', shortCircuit: true } : next(s, c)) });
const main = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'main.js');
try { await import(main); } catch (e) {
  // (main.js itself needs a browser: that far everything is loaded)
  const at = (e.stack || '').split('\n').find((l) => l.includes('/src/')) || '';
  if (!at.includes('/src/main.js')) { console.error('Loading order: ' + e.message + ' (' + at.trim() + ')'); process.exit(1); }
}
process.exit(0);
