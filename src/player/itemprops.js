// Meshes for the everyday items: a drinks can, a plastic bottle (with its liquid level), a
// rice ball in its strip of seaweed, a sweet bun, a crumpled wrapper and a pair of headphones.
// The drinks are dressed per kind (setDrink): colours and a label with a plain word on it
// (barley tea, lemon, corn...). Nothing here carries a real brand.
//
// Hand-held items share one convention: the item's +Z runs from its bottom to its top, along
// the holding hand's +Z (the thumb side), its origin at the middle of the grip.
import * as THREE from 'three';

const TAU = Math.PI * 2;

// the drinks: kind of container, colours, the word on the label, sips in it, hot or cold
export const DRINKS = [
  { name: 'cold barley tea', type: 'bottle', liquid: '#9a6424', band: '#d9c08a', ink: '#5a3410', word: '麦茶', sips: 6 },
  { name: 'lemon soda', type: 'can', body: '#f2d93a', band: '#1f8a44', ink: '#ffffff', word: 'レモン', sips: 5 },
  { name: 'hot corn soup', type: 'can', body: '#f4c638', band: '#c8341e', ink: '#ffffff', word: 'コーン', sips: 4, hot: true },
  { name: 'warm milk coffee', type: 'can', body: '#6a3f22', band: '#efe2c4', ink: '#6a3f22', word: 'ミルク珈琲', sips: 5, hot: true },
  { name: 'peach water', type: 'bottle', liquid: '#fbe2dc', band: '#f39a9a', ink: '#ffffff', word: 'もも', sips: 6 },
  { name: 'royal milk tea', type: 'can', body: '#e8d4b4', band: '#8a2a2a', ink: '#ffffff', word: '紅茶', sips: 5, hot: true },
  { name: 'cold green tea', type: 'bottle', liquid: '#b9c45a', band: '#2a6a32', ink: '#ffffff', word: '緑茶', sips: 6 },
  { name: 'sports drink', type: 'bottle', liquid: '#e9f1f7', band: '#2a6ad8', ink: '#ffffff', word: 'イオン', sips: 6 },
  { name: 'water', type: 'bottle', liquid: '#eaf4ff', band: '#3a8ad8', ink: '#ffffff', word: '天然水', sips: 7 },
];
export const FOODS = [
  { name: 'salmon rice ball', type: 'onigiri', bites: 4, filling: '#f08a5a' },
  { name: 'kelp rice ball', type: 'onigiri', bites: 4, filling: '#3a2a1a' },
  { name: 'tuna-mayo rice ball', type: 'onigiri', bites: 4, filling: '#e8d8b0' },
  { name: 'melon bread', type: 'bun', bites: 5 },
  { name: 'curry bun', type: 'bun', bites: 4, dark: true },
];
export const drinkNamed = (n) => DRINKS.find((d) => d.name === n) || DRINKS[DRINKS.length - 1];
export const foodNamed = (n) => FOODS.find((d) => d.name === n) || FOODS[0];

// what is printed round a can or bottle: the word on its band twice (one of them always faces out),
// between them the small print every drink has; shaded a little so the tin looks round
function labelCanvas(def, w = 512, h = 256) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), body = def.body || '#f4f6f8', jp = '"Hiragino Sans", "Noto Sans JP", sans-serif';
  g.fillStyle = body; g.fillRect(0, 0, w, h);
  { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,0.22)'); q.addColorStop(0.3, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(0,0,0,0.16)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
  g.fillStyle = def.band; g.fillRect(0, h * 0.3, w, h * 0.4);
  g.fillStyle = def.ink; g.globalAlpha = 0.6; g.fillRect(0, h * 0.315, w, 3); g.fillRect(0, h * 0.675, w, 3); g.globalAlpha = 1;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const fs = Math.min(h * 0.27, (w * 0.4) / Math.max(1, def.word.length) * 1.35);
  for (const x of [0.25, 0.75]) {
    g.fillStyle = def.ink; g.font = `900 ${Math.round(fs)}px ${jp}`; g.fillText(def.word, w * x, h * 0.505, w * 0.4);
    // a round mark above, a line of small letters below
    g.fillStyle = def.band; g.beginPath(); g.arc(w * x, h * 0.16, h * 0.085, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 3; g.beginPath(); g.arc(w * x, h * 0.16, h * 0.06, 0.6, 3.9); g.stroke();
    g.fillStyle = def.band; g.font = 'bold 13px Arial, sans-serif'; g.fillText(def.name.toUpperCase(), w * x, h * 0.79, w * 0.36); g.font = '11px Arial, sans-serif'; g.fillText(def.type === 'can' ? '280 ml' : '500 ml', w * x, h * 0.87);
  }
  for (const x of [0.0, 0.5]) { const q = w * (x + 0.005); g.fillStyle = 'rgba(250,250,248,0.92)'; g.fillRect(q, h * 0.735, 46, 34); g.fillStyle = '#17171a'; for (let i = 0; i < 17; i++) if ((i * 7 + 3) % 5 < 3) g.fillRect(q + 4 + i * 2.3, h * 0.745, (i * 5) % 3 ? 1.1 : 1.9, 26); }
  if (def.hot) { g.fillStyle = '#e8402a'; g.fillRect(w * 0.46, h * 0.08, w * 0.08, h * 0.12); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

export function buildItemProps() {
  const metal = new THREE.MeshStandardMaterial({ color: '#cfd3d8', metalness: 0.85, roughness: 0.32 });
  // ---- can: 0.066 across, 0.122 tall; label on the side, ends in bare metal
  const canLabel = new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 0.35, roughness: 0.38 });
  const z = (geo) => { geo.rotateX(Math.PI / 2); return geo; }, turn = (pts, n = 24) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n), P = g.attributes.position, V = g.attributes.uv, y0 = Math.min(...pts.map((p) => p[1])), y1 = Math.max(...pts.map((p) => p[1])); for (let i = 0; i < P.count; i++) V.setY(i, (P.getY(i) - y0) / (y1 - y0)); return z(g); };
  const can = new THREE.Group();
  const canBody = new THREE.Mesh(turn([[0.0322, -0.0535], [0.0329, -0.05], [0.033, -0.045], [0.033, 0.043], [0.0326, 0.0475], [0.0312, 0.0515]]), canLabel);
  // the bare metal: the drawn-in foot with its hollow, the neck, the rolled rim and the lid
  const ends = new THREE.Mesh(turn([[0, -0.052], [0.018, -0.0535], [0.0225, -0.0595], [0.0245, -0.061], [0.0262, -0.06], [0.0322, -0.0535]]), metal), lid = new THREE.Mesh(turn([[0.0312, 0.0515], [0.0277, 0.0575], [0.0275, 0.059], [0.0286, 0.06], [0.0284, 0.0612], [0.0272, 0.0612], [0.0262, 0.0596], [0.0254, 0.0572], [0.0238, 0.0572], [0.0225, 0.0584], [0, 0.0584]]), metal);
  canBody.add(ends, lid);
  const mouth = new THREE.Mesh(z(new THREE.CylinderGeometry(0.0085, 0.0085, 0.0006, 16)), new THREE.MeshStandardMaterial({ color: '#9ba0a6', metalness: 0.6, roughness: 0.45 })); mouth.scale.y = 1.25; mouth.position.set(0, 0.0125, 0.0586);
  const tab = new THREE.Mesh((() => { const q = new THREE.Shape(); q.absellipse(0, 0, 0.0072, 0.0125, 0, TAU); const a = new THREE.Path(); a.absellipse(0, -0.0055, 0.0042, 0.0036, 0, TAU, true); q.holes.push(a); return new THREE.ExtrudeGeometry(q, { depth: 0.0008, bevelEnabled: true, bevelThickness: 0.0004, bevelSize: 0.0004, bevelSegments: 1, curveSegments: 10 }); })(), metal);
  tab.position.set(0, -0.0045, 0.0592);
  can.add(canBody, mouth, tab);
  can.userData = { body: canBody, tab, top: 0.061, kind: 'can' };
  // ---- bottle: clear plastic body with the liquid inside, a label band and a cap
  const bottle = new THREE.Group();
  const plastic = new THREE.MeshStandardMaterial({ color: '#dfe8ee', roughness: 0.12, metalness: 0, transparent: true, opacity: 0.32, depthWrite: false });
  const liquidM = new THREE.MeshStandardMaterial({ color: '#9a6424', roughness: 0.25, transparent: true, opacity: 0.82 });
  const bandM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 });
  const capM = new THREE.MeshStandardMaterial({ color: '#f2f2f2', roughness: 0.45 });
  // (ribs to hold it by, a waist, round shoulders, a ring under the cap; a foot with five knobs)
  const bBody = new THREE.Mesh(turn([[0.0285, -0.085], [0.0308, -0.079], [0.0312, -0.07], [0.0312, -0.062], [0.0298, -0.0585], [0.0312, -0.055], [0.0312, -0.05], [0.0298, -0.0465], [0.0312, -0.043], [0.0312, -0.037], [0.0306, -0.0355], [0.0306, 0.0265], [0.0312, 0.028], [0.0312, 0.036], [0.0296, 0.0405], [0.0312, 0.045], [0.0308, 0.058], [0.0282, 0.072], [0.0225, 0.086], [0.0163, 0.0965], [0.0132, 0.101], [0.0132, 0.1035], [0.0158, 0.1038], [0.0158, 0.1056], [0.0132, 0.106], [0.0127, 0.12]]), plastic);
  const liquid = new THREE.Mesh(z(new THREE.CylinderGeometry(0.029, 0.029, 1, 12)), liquidM);
  const band = new THREE.Mesh(z(new THREE.CylinderGeometry(0.0312, 0.0312, 0.06, 24, 1, true)), bandM);
  band.position.z = -0.005;
  const cap = new THREE.Mesh((() => { const q = new THREE.CylinderGeometry(0.0146, 0.0149, 0.0165, 40, 1), P = q.attributes.position; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i)) + Math.abs(P.getZ(i)) > 1e-4) { const k = 1 - 0.035 * (Math.round(Math.atan2(P.getZ(i), P.getX(i)) / TAU * 40) & 1); P.setXYZ(i, P.getX(i) * k, P.getY(i), P.getZ(i) * k); } q.computeVertexNormals(); return z(q); })(), capM);
  cap.position.z = 0.1155;
  const base = new THREE.Mesh((() => { const q = new THREE.SphereGeometry(0.0285, 30, 6, 0, TAU, Math.PI / 2, Math.PI / 2), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), zz = P.getZ(i), r = Math.hypot(x, zz) / 0.0285; P.setY(i, y * 0.26 * (1 + 0.42 * Math.cos(5 * Math.atan2(zz, x)) * Math.sin(Math.PI * Math.min(1, r)))); } q.computeVertexNormals(); return z(q); })(), plastic);
  base.position.z = -0.085;
  bottle.add(bBody, liquid, band, cap, base);
  bottle.userData = { liquid, cap, band, top: 0.122, kind: 'bottle', fill: 1 };
  // the liquid from the bottom of the bottle up to the fill level
  bottle.userData.setFill = (f) => {
    f = Math.max(0.001, Math.min(1, f));
    const h = 0.155 * f;
    liquid.scale.set(1, 1, h); liquid.position.z = -0.085 + h / 2;
    bottle.userData.fill = f;
  };
  bottle.userData.setFill(1);
  // dress the can / bottle for a drink
  const texCache = new Map();
  const setDrink = (def) => {
    let t = texCache.get(def.name);
    if (!t) { t = labelCanvas(def); texCache.set(def.name, t); }
    if (def.type === 'can') {
      canLabel.map = t; canLabel.needsUpdate = true;
      canBody.scale.set(1, 1, 1); tab.rotation.x = 0;
    } else {
      bandM.map = t; bandM.needsUpdate = true;
      liquidM.color.set(def.liquid);
      bottle.userData.setFill(1);
      cap.visible = true;
    }
  };
  // ---- rice ball: a rounded triangle of rice, a strip of seaweed round its bottom edge
  const rice = new THREE.MeshStandardMaterial({ color: '#f6f3ea', roughness: 0.9 });
  const nori = new THREE.MeshStandardMaterial({ color: '#1c2a1e', roughness: 0.7 });
  const fillM = new THREE.MeshStandardMaterial({ color: '#f08a5a', roughness: 0.8 });
  const tri = new THREE.Shape();
  const R = 0.042, cr = 0.012;
  for (let i = 0; i < 3; i++) {
    const a = TAU * (i / 3) + Math.PI / 2, a0 = a - Math.PI / 3, a1 = a + Math.PI / 3;
    const cx = Math.cos(a) * (R - cr * 2), cy = Math.sin(a) * (R - cr * 2);
    if (i === 0) tri.moveTo(cx + Math.cos(a0) * cr, cy + Math.sin(a0) * cr);
    else tri.lineTo(cx + Math.cos(a0) * cr, cy + Math.sin(a0) * cr);
    tri.absarc(cx, cy, cr, a0, a1, false);
  }
  tri.closePath();
  const riceGeo = new THREE.ExtrudeGeometry(tri, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2, curveSegments: 4 });
  riceGeo.translate(0, 0, -0.011);
  // shape x across, shape y to the top corner, extrusion z = thickness: in the item frame the
  // top corner points along +Z and the thickness lies along X (the palm)
  const toItem = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0));
  riceGeo.applyMatrix4(toItem);
  const onigiri = new THREE.Group();
  const riceM = new THREE.Mesh(riceGeo, rice);
  const noriM = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.05, 0.026), nori);
  noriM.position.set(0, 0, -0.012);
  const fill = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), fillM);
  fill.position.set(0, 0, 0.004); fill.visible = false;
  onigiri.add(riceM, noriM, fill);
  onigiri.userData = { kind: 'onigiri', top: 0.034, fill };
  // ---- sweet bun: a domed round with a criss-cross crust
  const bunTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#e9b860'; g.fillRect(0, 0, 64, 64);
    g.strokeStyle = 'rgba(150, 96, 30, 0.75)'; g.lineWidth = 2;
    for (let i = -64; i < 128; i += 11) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); g.beginPath(); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2);
    return t;
  })();
  const bunM = new THREE.MeshStandardMaterial({ map: bunTex, color: '#ffffff', roughness: 0.75 });
  const bunGeo = new THREE.SphereGeometry(0.05, 14, 9);
  bunGeo.scale(0.55, 1, 1);
  const bun = new THREE.Mesh(bunGeo, bunM);
  bun.userData = { kind: 'bun', top: 0.045, mat: bunM };
  // ---- a crumpled wrapper (rice ball film, bun bag) and the empty can squashed
  const wrap = new THREE.Mesh(new THREE.IcosahedronGeometry(0.017, 0), new THREE.MeshStandardMaterial({ color: '#f4f0f6', roughness: 0.3, transparent: true, opacity: 0.85 }));
  // ---- headphones: an over-the-head band (an oval arc) and two cups on its ends; origin
  // between the cups, the band over +Y, the cups facing along X
  const phones = new THREE.Group();
  const bandMat = new THREE.MeshStandardMaterial({ color: '#1d1d22', roughness: 0.5, metalness: 0.2 });
  const cupMat = new THREE.MeshStandardMaterial({ color: '#e7e0d3', roughness: 0.45 });
  const padMat = new THREE.MeshStandardMaterial({ color: '#2a2628', roughness: 0.9 });
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.0075, 6, 22, Math.PI), bandMat);
  arc.scale.set(1, 1.8, 1.2);
  phones.add(arc);
  for (const sd of [-1, 1]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.037, 0.026, 16), cupMat);
    cup.rotation.z = Math.PI / 2; cup.position.set(sd * 0.103, -0.012, 0);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.014, 14), padMat);
    pad.rotation.z = Math.PI / 2; pad.position.set(sd * 0.087, -0.012, 0);
    const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.03, 0.012), bandMat);
    yoke.position.set(sd * 0.1, 0.012, 0);
    phones.add(cup, pad, yoke);
  }
  return { can, bottle, onigiri, bun, wrap, phones, setDrink, fillM, bunM };
}
