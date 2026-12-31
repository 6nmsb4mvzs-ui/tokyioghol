// Lays the adverts out in a browser and takes a picture of each.
//   node tools/ads/bake.cjs <photos> <fonts: folder with the unpacked @fontsource packages> <out> [brand..]
const fs = require('fs'), os = require('os'), path = require('path'), { chromium } = require('playwright');
const S = require('./sheet.cjs'), SIZE = { L: [680, 340], P: [370, 740], T: [370, 523], W: [772, 193] };
(async () => {
  const [PH, FN, OUT, ...only] = process.argv.slice(2).map((v, i) => (i < 3 ? path.resolve(v) : v)); fs.mkdirSync(OUT, { recursive: true });
  const { BRANDS } = await import('data:text/javascript;base64,' + Buffer.from(fs.readFileSync(path.join(__dirname, '../../src/world/interiors/brands.js'), 'utf8')).toString('base64'));
  S.photos(PH); const list = require('./adverts.cjs')(new Map(BRANDS.map((b) => [b.n, b.sign]))), name = (a, i) => String(i).padStart(2, '0') + a.form + '-' + a.brand.replace(/[^A-Za-z0-9]+/g, '');
  let css = ''; for (const [d, ws] of S.FILES) for (const w of ws) for (const p of ['', 'japanese-', 'latin-']) { const f = path.join(FN, d, p + w + '.css'); if (fs.existsSync(f)) { css += fs.readFileSync(f, 'utf8').replace(/url\(\.\//g, `url(file://${path.join(FN, d)}/`); if (!p) break; } }
  const br = await chromium.launch(), pg = await br.newPage({ deviceScaleFactor: 2, viewport: { width: 800, height: 800 } }), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ads-')), f = path.join(tmp, 'a.html');
  pg.on('console', (m) => console.log(m.text()));
  for (const [i, a] of list.entries()) {
    if (only.length && !only.some((o) => name(a, i).includes(o))) continue; const [w, h] = SIZE[a.form];
    fs.writeFileSync(f, `<!doctype html><meta charset="utf8"><style>${css}*{box-sizing:border-box;margin:0}body{font-family:'Noto Sans JP',sans-serif}body{background:#888}#a{position:relative;overflow:hidden;width:${w}px;height:${h}px;background:${a.bg};white-space:nowrap;line-height:1;font-feature-settings:"palt"}img{display:block}</style><div id="a">${a.parts[0]().join('')}</div>`);
    await pg.goto('file://' + f); await pg.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => 0))); }); await pg.locator('#a').screenshot({ path: path.join(OUT, name(a, i) + '.png') });
  }
  fs.writeFileSync(path.join(OUT, 'list.json'), JSON.stringify(list.map((a, i) => [name(a, i) + '.png', a.brand])));
  await br.close(); fs.rmSync(tmp, { recursive: true });
})();
