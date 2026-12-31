// Takes the photographs for the adverts (studio.js, photos.cjs) and puts them as cut-outs into a
// folder. node tools/ads/shoot.cjs <folder> [name…]
const { chromium } = require('playwright'), es = require('esbuild'), fs = require('fs'), path = require('path'), os = require('os');
const [, , OUT, ...WANT] = process.argv, PH = require('./photos.cjs'), root = path.join(__dirname, '../..');
(async () => {
  const wt = { name: 'worker-text', setup(b) { b.onResolve({ filter: /^worker:/ }, (a) => ({ path: a.path, namespace: 'wt' })); b.onLoad({ filter: /.*/, namespace: 'wt' }, () => ({ contents: 'export default ""', loader: 'js' })); } };
  const js = (await es.build({ entryPoints: [path.join(__dirname, 'studio.js')], bundle: true, format: 'iife', write: false, plugins: [wt], logLevel: 'error', target: ['chrome100'], define: { 'process.env.NODE_ENV': '"production"' } })).outputFiles[0].text;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ads-')); fs.writeFileSync(tmp + '/i.html', '<!doctype html><body>');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  p.on('pageerror', (e) => console.log('ERR', String(e.stack || e).slice(0, 700))); p.on('console', (m) => { const s = m.text(); if ((m.type() === 'error' || s.startsWith('#')) && !/GPU stall|GL Driver/.test(s)) console.log(s.slice(0, 700)); });
  await p.goto('file://' + tmp + '/i.html'); await p.evaluate(() => { window.Worker = undefined; }); await p.addScriptTag({ content: js }); fs.mkdirSync(OUT, { recursive: true });
  const names = WANT.length ? WANT.flatMap((k) => (PH[k] ? [k] : Object.keys(PH).filter((q) => new RegExp('^' + k + '$').test(q)))) : Object.keys(PH);
  for (const k of names) { const t = Date.now(), u = await p.evaluate((q) => window.SHOOT(q), { ...PH[k], ...(process.env.N ? { n: +process.env.N } : null) }).catch((e) => { console.log('ERR', k, String(e).slice(0, 500)); return null; }); if (u) fs.writeFileSync(path.join(OUT, k + '.webp'), Buffer.from(u.split(',')[1], 'base64')); console.log(k, Date.now() - t + ' ms'); }
  await b.close(); fs.rmSync(tmp, { recursive: true });
})();
void 0;
