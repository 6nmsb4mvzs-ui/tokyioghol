// Meshes for the substances carried in the bag (subs/defs.js): a foil strip of tablets, a
// sheet of printed paper tabs, a paper pouch of dried caps, a dropper bottle and a pack of gum.
// Same convention as itemprops.js: the item's +Z runs from its bottom to its top along the
// holding hand's +Z (the thumb side), its origin at the middle of the grip; userData.top is
// how far its top is from the origin, userData.gz shifts the pinch grip along Z.
// The smoked ones (clove cigarettes, rolls) use the cigarette prop (props.js) in its variants.
import * as THREE from 'three';
import { SUB } from '../subs/defs.js';

const TAU = Math.PI * 2;
const z = (geo) => { geo.rotateX(Math.PI / 2); return geo; };
const canvasTex = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

export function buildSubProps() {
  const P = {};
  const disposables = [];
  const mat = (o) => { const m = new THREE.MeshStandardMaterial(o); disposables.push(m); return m; };
  // ---- foil strip of tablets: flat across the palm (X thin), tablets bulging out of one face
  {
    const d = SUB.spark.item;
    const g = new THREE.Group();
    const foil = mat({ color: d.foil, metalness: 0.85, roughness: 0.3 });
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.032, 0.072), foil);
    g.add(back);
    const pillM = mat({ color: d.pill, roughness: 0.35 });
    const bub = mat({ color: '#e8eef4', roughness: 0.1, transparent: true, opacity: 0.45 });
    const pills = [];
    for (let i = 0; i < 4; i++) {
      const zz = -0.024 + i * 0.016;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 10, 6), bub); b.scale.set(0.55, 1, 1); b.position.set(0.002, 0, zz);
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.0048, 0.0048, 0.003, 10), pillM); p.rotation.z = Math.PI / 2; p.position.set(0.0028, 0, zz);
      g.add(b, p); pills.push(p);
    }
    // how many are left in the strip (the bag's count, mod 4)
    g.userData = { kind: 'blister', top: 0.036, gz: -0.02, setLeft: (n) => pills.forEach((p, i) => { p.visible = i >= 4 - n; }) };
    P.blister = g;
  }
  // ---- a sheet of paper tabs: a small square printed with a star grid; one tab tears off
  {
    const d = SUB.stardust.item;
    const tex = canvasTex(64, 64, (x, w, h) => {
      x.fillStyle = d.paper; x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(80,60,120,0.35)'; x.lineWidth = 1;
      for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 16); x.lineTo(w, i * 16); x.stroke(); }
      x.fillStyle = d.ink;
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
  // ---- a paper pouch with a folded top, and the dried caps
  {
    const d = SUB.lantern.item;
    const g = new THREE.Group();
    const kraft = mat({ color: d.paper, roughness: 0.95 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.055, 0.075), kraft);
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.056, 0.012), mat({ color: '#a8885a', roughness: 0.95 }));
    fold.position.z = 0.04;
    g.add(body, fold);
    const capM = mat({ color: d.cap, roughness: 0.8 }), stemM = mat({ color: '#e8d8b8', roughness: 0.9 });
    const cap = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 6, 0, TAU, 0, Math.PI / 2), capM);
    head.scale.set(1, 0.7, 1); head.rotation.x = Math.PI / 2;
    const stem = new THREE.Mesh(z(new THREE.CylinderGeometry(0.0025, 0.003, 0.012, 6)), stemM); stem.position.z = -0.006;
    cap.add(head, stem); cap.position.set(0, 0, 0.05); cap.visible = false;
    g.add(cap);
    g.userData = { kind: 'pouch', top: 0.045, gz: -0.025, cap, fold };
    P.pouch = g;
  }
  // ---- a dropper bottle: glass, the liquid, a black cap with a rubber bulb
  {
    const d = SUB.mirror.item;
    const g = new THREE.Group();
    const glass = mat({ color: d.glass, roughness: 0.08, transparent: true, opacity: 0.45, depthWrite: false });
    const liquid = mat({ color: '#d8f0ff', roughness: 0.1, transparent: true, opacity: 0.7, emissive: '#2a4a6a', emissiveIntensity: 0.3 });
    const capM = mat({ color: d.cap, roughness: 0.4 });
    const bodyG = new THREE.Mesh(z(new THREE.CylinderGeometry(0.011, 0.011, 0.042, 14)), glass);
    const liq = new THREE.Mesh(z(new THREE.CylinderGeometry(0.0095, 0.0095, 0.028, 12)), liquid); liq.position.z = -0.006;
    const neck = new THREE.Mesh(z(new THREE.CylinderGeometry(0.006, 0.01, 0.006, 12)), glass); neck.position.z = 0.024;
    const cap = new THREE.Group();
    const c1 = new THREE.Mesh(z(new THREE.CylinderGeometry(0.0075, 0.0075, 0.014, 12)), capM);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 10, 8), capM); bulb.scale.set(1, 1, 1.4); bulb.position.z = 0.012;
    cap.add(c1, bulb); cap.position.z = 0.033;
    g.add(bodyG, liq, neck, cap);
    g.userData = { kind: 'vial', top: 0.048, gz: -0.012, cap };
    P.vial = g;
  }
  // ---- a pack of gum, a stick sliding out of its top
  {
    const d = SUB.rainbell.item;
    const tex = canvasTex(32, 128, (x, w, h) => {
      x.fillStyle = d.wrap; x.fillRect(0, 0, w, h);
      x.fillStyle = d.band; x.fillRect(0, h * 0.35, w, h * 0.3);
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
  P.list = [P.blister, P.tabs, P.pouch, P.vial, P.gum];
  P.byKind = { blister: P.blister, tabs: P.tabs, pouch: P.pouch, vial: P.vial, gum: P.gum };
  P.dispose = () => { for (const m of disposables) { if (m.map) m.map.dispose(); m.dispose(); } for (const o of P.list) o.traverse((n) => { if (n.geometry) n.geometry.dispose(); }); };
  return P;
}
