// The player's own shop signs. Images put into a folder on their computer (README: "Your own
// shop signs") are handed to the page as window.TOKYO_OWN_SIGNS = [{ name, src }] by the
// launcher (game/ownsigns.js, never part of the repository). Each is shown on the board of the
// shop with the same name. Without any, nothing is loaded and nothing is drawn differently.
import * as THREE from 'three';

const W = 2048, H = 4096, CW = 512, CH = 256, MAX = (W / CW) * (H / CH);
const OWN = new Map();
// "Café No. 5.png", "cafe no 5" and "CAFÉ NO. 5" are the same shop
const key = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\.(png|jpe?g|webp|svg|gif)$/, '').replace(/[^a-z0-9\u3040-\u9fff]+/g, '');

// ("UNIQLO ad.png" is an advert, not a sign: ads.js)
const AD = /[\s_-](?:ad|advert|werbung)[\s_-]*\d*(?:\.[a-z]+)?$/i;
const load = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; setTimeout(() => ok(null), 8000); });

export async function loadOwnSigns() {
  const list = typeof window !== 'undefined' && Array.isArray(window.TOKYO_OWN_SIGNS) ? window.TOKYO_OWN_SIGNS : [];
  const good = list.filter((q) => q && key(q.name) && !AD.test(q.name) && typeof q.src === 'string' && q.src.startsWith('data:image/')).slice(0, MAX);
  if (!good.length) return null;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d'), ims = await Promise.all(good.map((q) => load(q.src)));
  ims.forEach((im, i) => {
    const w0 = im && (im.naturalWidth || 512), h0 = im && (im.naturalHeight || 256);
    if (!im || !w0 || !h0) return;
    const s = Math.min((CW - 8) / w0, (CH - 8) / h0), w = w0 * s, h = h0 * s, x = (i % (W / CW)) * CW + 4, y = Math.floor(i / (W / CW)) * CH + 4;
    try { c.drawImage(im, x, y, w, h); } catch { return; }
    OWN.set(key(good[i].name), { u0: 2 + x / W, v0: 1 - (y + h) / H, u1: 2 + (x + w) / W, v1: 1 - y / H, aspect: w / h });
  });
  if (!OWN.size) return null;
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
export const ownSign = (name) => (OWN.size ? OWN.get(key(name)) || null : null);
// the image as large as fits into w x h, its middle at (x, y)
export function writeOwn(b, e, x, y, z, w, h) {
  const k = Math.min(w, h * e.aspect) / 2, j = k / e.aspect;
  b.quad(x - k, y - j, z, x + k, y - j, z, x + k, y + j, z, x - k, y + j, z, e.u0, e.v0, e.u1, e.v1);
}
