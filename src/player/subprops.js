// Meshes for the drugs carried in the bag (subs/defs.js): a foil strip of tablets, a zip bag of
// pills, a sheet of blotter tabs, a paper pouch of dried mushrooms, a small screw-top vial of
// powder and a pack of gum. Same convention as itemprops.js: the item's +Z runs from its bottom
// to its top along the holding hand's +Z (the thumb side), its origin at the middle of the grip;
// userData.top is how far its top is from the origin, userData.gz shifts the pinch grip along Z.
// A prop shared by several drugs takes their colours with userData.setLook(def.item).
// The smoked ones (kretek, joints) use the cigarette prop (props.js) in its variants.
import * as THREE from 'three';
import { STASHABLE } from '../subs/defs.js';

const TAU = Math.PI * 2;
const z = (geo) => { geo.rotateX(Math.PI / 2); return geo; };
const canvasTex = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
// the first definition carried as this kind of prop (for its starting colours)
const first = (kind) => (STASHABLE.find((d) => d.item.kind === kind) || { item: {} }).item;

export function buildSubProps() {
  const P = {};
  const disposables = [];
  const mat = (o) => { const m = new THREE.MeshStandardMaterial(o); disposables.push(m); return m; };
  // ---- foil strip of tablets: flat across the palm (X thin), tablets bulging out of one face
  {
    const d = first('blister');
    const g = new THREE.Group();
    const foil = mat({ color: d.foil || '#c8ccd4', metalness: 0.85, roughness: 0.3 });
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.032, 0.072), foil);
    g.add(back);
    const pillM = mat({ color: d.pill || '#ffffff', roughness: 0.35 });
    const bub = mat({ color: '#e8eef4', roughness: 0.1, transparent: true, opacity: 0.45 });
    const pills = [];
    for (let i = 0; i < 4; i++) {
      const zz = -0.024 + i * 0.016;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 10, 6), bub); b.scale.set(0.55, 1, 1); b.position.set(0.002, 0, zz);
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.0048, 0.0048, 0.003, 10), pillM); p.rotation.z = Math.PI / 2; p.position.set(0.0028, 0, zz);
      g.add(b, p); pills.push(p);
    }
    // how many are left in the strip (the bag's count, mod 4)
    g.userData = { kind: 'blister', top: 0.036, gz: -0.02,
      setLeft: (n) => pills.forEach((p, i) => { p.visible = i >= 4 - n; }),
      setLook: (it) => { if (it.foil) foil.color.set(it.foil); if (it.pill) pillM.color.set(it.pill); } };
    P.blister = g;
  }
  // ---- a small clear zip bag, a red seal across its top, pressed pills inside
  {
    const d = first('baggie');
    const g = new THREE.Group();
    const bagM = mat({ color: d.bag || '#e8f0f4', roughness: 0.15, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide });
    const zipM = mat({ color: d.zip || '#d83a3a', roughness: 0.5 });
    const pillM = mat({ color: d.pill || '#8ad0ff', roughness: 0.5 });
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.04, 0.05), bagM);
    const zip = new THREE.Mesh(new THREE.BoxGeometry(0.0045, 0.04, 0.0025), zipM); zip.position.z = 0.019;
    g.add(bag, zip);
    const pills = [];
    for (let i = 0; i < 2; i++) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.0032, 12), pillM);
      p.rotation.z = Math.PI / 2; p.position.set(0, -0.007 + i * 0.013, -0.013 + i * 0.004);
      g.add(p); pills.push(p);
    }
    g.userData = { kind: 'baggie', top: 0.025, gz: -0.012,
      setLeft: (n) => pills.forEach((p, i) => { p.visible = i < Math.max(1, n); }),
      setLook: (it) => { if (it.bag) bagM.color.set(it.bag); if (it.zip) zipM.color.set(it.zip); if (it.pill) pillM.color.set(it.pill); } };
    P.baggie = g;
  }
  // ---- a sheet of blotter tabs: a small square printed with a star grid; one tab tears off
  {
    const d = first('tabs');
    const tex = canvasTex(64, 64, (x, w, h) => {
      x.fillStyle = d.paper || '#f4f0ff'; x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(80,60,120,0.35)'; x.lineWidth = 1;
      for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 16); x.lineTo(w, i * 16); x.stroke(); }
      x.fillStyle = d.ink || '#6a3ac8';
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const cx = i * 16 + 8, cy = j * 16 + 8; x.beginPath();
        for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU - Math.PI / 2, r = k % 2 ? 2.2 : 5.5; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
        x.fill();
      }
    });
    const pm = mat({ map: tex, roughness: 0.9 });
    const g = new THREE.Group();
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.0015, 0.04, 0.04), pm);
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.0015, 0.01, 0.01), pm);
    tab.position.set(0, 0.015, 0.024); tab.visible = false;
    g.add(sheet, tab);
    g.userData = { kind: 'tabs', top: 0.02, gz: -0.012, tab };
    P.tabs = g;
  }
  // ---- a paper pouch with a folded top, and the dried mushrooms
  {
    const d = first('pouch');
    const g = new THREE.Group();
    const kraft = mat({ color: d.paper || '#c8a878', roughness: 0.95 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.055, 0.075), kraft);
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.056, 0.012), mat({ color: '#a8885a', roughness: 0.95 }));
    fold.position.z = 0.04;
    g.add(body, fold);
    const capM = mat({ color: d.cap || '#8a6a4a', roughness: 0.8 }), stemM = mat({ color: '#d8c8a8', roughness: 0.9 });
    const cap = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 6, 0, TAU, 0, Math.PI / 2), capM);
    head.scale.set(1, 0.7, 1); head.rotation.x = Math.PI / 2;
    const stem = new THREE.Mesh(z(new THREE.CylinderGeometry(0.0022, 0.0028, 0.016, 6)), stemM); stem.position.z = -0.008;
    cap.add(head, stem); cap.position.set(0, 0, 0.05); cap.visible = false;
    g.add(cap);
    g.userData = { kind: 'pouch', top: 0.045, gz: -0.025, cap, fold };
    P.pouch = g;
  }
  // ---- a small screw-top vial of powder (a "bullet"): glass, the powder, the cap
  {
    const d = first('bullet');
    const g = new THREE.Group();
    const glass = mat({ color: d.glass || '#dde6ee', roughness: 0.08, transparent: true, opacity: 0.5, depthWrite: false });
    const powder = mat({ color: d.powder || '#f6f6f2', roughness: 0.95 });
    const capM = mat({ color: d.cap || '#1c1c1e', roughness: 0.45 });
    const bodyG = new THREE.Mesh(z(new THREE.CylinderGeometry(0.0085, 0.0085, 0.034, 14)), glass);
    const pw = new THREE.Mesh(z(new THREE.CylinderGeometry(0.0072, 0.0072, 0.014, 12)), powder); pw.position.z = -0.009;
    const neck = new THREE.Mesh(z(new THREE.CylinderGeometry(0.0055, 0.0075, 0.004, 12)), glass); neck.position.z = 0.019;
    const cap = new THREE.Mesh(z(new THREE.CylinderGeometry(0.0078, 0.0078, 0.009, 14)), capM); cap.position.z = 0.0245;
    g.add(bodyG, pw, neck, cap);
    // the powder level drops with the uses left
    g.userData = { kind: 'bullet', top: 0.021, gz: -0.008, cap,
      setLeft: (n) => { const k = Math.max(0.15, Math.min(1, n / 5)); pw.scale.y = k; pw.position.z = -0.016 + 0.007 * k; },
      setLook: (it) => { if (it.glass) glass.color.set(it.glass); if (it.powder) powder.color.set(it.powder); if (it.cap) capM.color.set(it.cap); } };
    P.bullet = g;
  }
  // ---- a pack of gum, a piece sliding out of its top
  {
    const d = first('gum');
    const tex = canvasTex(32, 128, (x, w, h) => {
      x.fillStyle = d.wrap || '#e8ecef'; x.fillRect(0, 0, w, h);
      x.fillStyle = d.band || '#3aa86a'; x.fillRect(0, h * 0.35, w, h * 0.3);
      x.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(w / 2, h * 0.4 + i * 8, 2.4, 0, TAU); x.fill(); }
    });
    const g = new THREE.Group();
    const packM = mat({ map: tex, metalness: 0.5, roughness: 0.35 });
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.024, 0.072), packM);
    const stick = new THREE.Mesh(new THREE.BoxGeometry(0.0025, 0.019, 0.05), mat({ color: '#e6ecf4', metalness: 0.7, roughness: 0.3 }));
    stick.position.set(0.0055, 0, 0.0);
    g.add(pack, stick);
    // pull = 0 (in the pack) .. 1 (out by its length)
    g.userData = { kind: 'gum', top: 0.036, gz: -0.02, stick, setPull: (k) => { stick.position.z = k * 0.045; stick.visible = k < 1.05; } };
    P.gum = g;
  }
  P.list = [P.blister, P.baggie, P.tabs, P.pouch, P.bullet, P.gum];
  P.byKind = { blister: P.blister, baggie: P.baggie, tabs: P.tabs, pouch: P.pouch, bullet: P.bullet, gum: P.gum };
  P.dispose = () => { for (const m of disposables) { if (m.map) m.map.dispose(); m.dispose(); } for (const o of P.list) o.traverse((n) => { if (n.geometry) n.geometry.dispose(); }); };
  return P;
}
