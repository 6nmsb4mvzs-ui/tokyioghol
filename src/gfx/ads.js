// The adverts of the city: one page of finished pictures for the shops that have branches in it
// (game/ads.js, made by tools/ads; adlist.js says what is where). They are read like the signs, with
// u from 4 up for this page (materials.js, screens.js). Pictures of the player's own in the folder
// for shop signs named "UNIQLO ad.png" take the place of that shop's adverts; they are only ever
// read on that computer. Which advert hangs where: world/adplaces.js.
import * as THREE from 'three';
import { AD_PAGE as P, ADLIST } from './adlist.js';
import { BRAND } from '../world/interiors/brands.js';

const KIND = { L: 'billboard', P: 'adv', T: 'adt', W: 'adw' };
const load = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; setTimeout(() => ok(null), 20000); });
const plain = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9\u3040-\u9fff]+/g, '');
const lin = (v) => (v / 255) ** 2.2;

// what the player put into the folder: [shop, picture]
async function ownAds() {
  const L = typeof window !== 'undefined' && Array.isArray(window.TOKYO_OWN_SIGNS) ? window.TOKYO_OWN_SIGNS : [], out = [];
  const names = new Map(Object.keys(BRAND).map((n) => [plain(n), n]));
  for (const q of L) {
    const m = /^(.*?)[\s_-]+(?:ad|advert|werbung)[\s_-]*\d*(?:\.[a-z]+)?$/i.exec(String((q && q.name) || '')), n = m && names.get(plain(m[1]));
    if (n && typeof q.src === 'string' && q.src.startsWith('data:image/')) out.push([n, load(q.src)]);
  }
  return (await Promise.all(out.map(async ([n, p]) => [n, await p]))).filter((q) => q[1] && q[1].naturalWidth);
}

// each piece of the page: the plain board with the shop's name, when the page is missing
function board(c, a) {
  const [, n, x, y, w, h] = a, s = (BRAND[n] && BRAND[n].sign) || ['#e8e4da', '#222222']; c.fillStyle = s[0]; c.fillRect(x, y, w, h); c.fillStyle = s[1]; c.textAlign = 'center'; c.textBaseline = 'middle';
  const z = Math.min(h * 0.3, (w * 1.5) / n.length); c.font = `900 ${z}px "Helvetica Neue", Arial, sans-serif`; c.fillText(n, x + w / 2, y + h / 2, w * 0.86);
}
// a picture of the player's in the place of a piece: filling it, or whole on its own blurred ground
function lay(c, a, im) {
  const [, , x, y, w, h] = a, W = im.naturalWidth, H = im.naturalHeight, big = Math.max(w / W, h / H), all = Math.min(w / W, h / H); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (big / all > 1.3) { c.filter = 'blur(24px)'; c.drawImage(im, x + w / 2 - W * big * 0.6, y + h / 2 - H * big * 0.6, W * big * 1.2, H * big * 1.2); c.filter = 'none'; }
  const k = big / all > 1.3 ? all : big; c.drawImage(im, x + w / 2 - (W * k) / 2, y + h / 2 - (H * k) / 2, W * k, H * k); c.restore();
  const D = c.getImageData(x, y, w, h).data, m = [0, 0, 0]; let n = 0; for (let i = 0; i < D.length; i += 4 * 97) { n++; for (let j = 0; j < 3; j++) m[j] += lin(D[i + j]); }
  a[7] = m.map((v) => v / n); a[6] = Math.min(1.6, Math.max(0.75, 0.4 / Math.max(0.01, 0.2126 * a[7][0] + 0.7152 * a[7][1] + 0.0722 * a[7][2])));
}

// fills SIGNS.billboard, adv, adt and adw; returns the page
export async function loadAds(renderer, SIGNS) {
  const list = ADLIST.map((a) => a.slice()), [page, own] = await Promise.all([typeof window !== 'undefined' && window.TOKYO_ADS ? load(window.TOKYO_ADS) : null, ownAds()]);
  if (typeof window !== 'undefined') window.TOKYO_ADS = null;
  let img = page;
  if (!page || own.length) {
    img = document.createElement('canvas'); img.width = img.height = P; const c = img.getContext('2d', { willReadFrequently: true }); if (page) c.drawImage(page, 0, 0); else list.forEach((a) => board(c, a));
    const used = new Set(), shape = (a, r) => Math.abs(Math.log(a[4] / a[5] / r));
    for (const [n, im] of own) {
      // a piece of the same shop in the nearest shape, or one of a shop that has several
      const r = im.naturalWidth / im.naturalHeight, free = list.filter((a) => !used.has(a)), mine = free.filter((a) => a[1] === n).sort((a, b) => shape(a, r) - shape(b, r))[0];
      const a = mine && shape(mine, r) < 0.7 ? mine : free.filter((q) => !own.some((o) => o[0] === q[1])).sort((q, w) => shape(q, r) - shape(w, r) || list.indexOf(w) - list.indexOf(q))[0] || mine;
      if (!a) break; used.add(a); a[1] = n; try { lay(c, a, im); } catch { /* a picture that cannot be read */ }
    }
  }
  for (const k of Object.values(KIND)) SIGNS[k] = [];
  for (const [form, brand, x, y, w, h, em, tone] of list) SIGNS[KIND[form]].push({ u0: 4 + (x + 0.75) / P, v0: 1 - (y + h - 0.75) / P, u1: 4 + (x + w - 0.75) / P, v1: 1 - (y + 0.75) / P, aspect: w / h, kind: KIND[form], brand, em, tone });
  const t = img.getContext ? new THREE.CanvasTexture(img) : new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true;
  // (once it is on the graphics card, the copy here is let go)
  t.onUpdate = () => { t.onUpdate = null; if (img.getContext) img.width = img.height = 1; else img.src = ''; };
  return t;
}
