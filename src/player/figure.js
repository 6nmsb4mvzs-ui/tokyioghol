// A person made of layers on one skeleton: the bare body in plain underwear, the head, the hair
// and one mesh per piece of clothing. Changing clothes swaps a mesh and its picture; parts of the
// skin (or of a shirt under a jacket) that are covered are left out, so nothing pokes through.
import * as THREE from 'three';
import { BONE_DEF } from '../wear/index.js';
import { buildBody, buildCut, buildHoodUp, buildHair, CUTS, SLOTS, geoFlags, drawn, ZONE } from '../wear/index.js';
import { paint } from '../wear/painter.js';
import { sstep } from '../wear/rig.js';


const bit = (z) => 1 << ZONE[z];
const HATS = bit('trim');
export function makeBones() {
  const bones = {}, list = [];
  for (const [name, parent, x, y, z] of BONE_DEF) {
    const b = new THREE.Bone(), P = parent ? BONE_DEF.find((d) => d[0] === parent) : null; b.name = name;
    b.position.set(x - (P ? P[2] : 0), y - (P ? P[3] : 0), z - (P ? P[4] : 0));
    if (parent) bones[parent].add(b);
    bones[name] = b; list.push(b);
  }
  return { bones, list };
}
export function geometry(m, mask = 0, only = -1, tuck = false) {
  const g = new THREE.BufferGeometry(), P = tuck ? Float32Array.from(m.pos) : m.pos, C = new Float32Array(m.n * 3), I = [];
  if (tuck) for (let k = 0; k < m.n; k++) if (m.lo[k]) for (let x = 0; x < 3; x++) P[k * 3 + x] -= m.nor[k * 3 + x] * m.lo[k];
  for (let k = 0; k < m.n; k++) C[k * 3] = C[k * 3 + 1] = C[k * 3 + 2] = m.ao[k];
  for (let t = 0; t < m.idx.length; t += 3) { const z = m.part[m.idx[t]]; if (((mask >> z) & 1) || (only >= 0 ? z !== only : false)) continue; I.push(m.idx[t], m.idx[t + 1], m.idx[t + 2]); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m.nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(m.uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(m.si), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(m.sw), 4));
  g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 2);
  return g;
}
// hair with a hood over it: the fringe and what falls in front of the ears
function underHood(m) {
  const I = [], P = m.pos;
  for (let t = 0; t < m.idx.length; t += 3) {
    let ok = true;
    for (let k = 0; k < 3; k++) { const i = m.idx[t + k] * 3, y = P[i + 1], z = P[i + 2]; if (z < (y > 1.655 ? -0.075 : 0.022)) ok = false; }
    if (ok) I.push(m.idx[t], m.idx[t + 1], m.idx[t + 2]);
  }
  return { ...m, idx: I };
}
export function tex(data, S, srgb) {
  const t = new THREE.DataTexture(new Uint8Array(data.buffer, data.byteOffset, data.byteLength), S, S);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}
const GREY = (() => { const t = new THREE.DataTexture(new Uint8Array([70, 68, 70, 255]), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; })();
const FLAT = (() => { const t = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); t.needsUpdate = true; return t; })();
// one kind of material for everything on the body, so the city compiles one program: cloth is
// cut out by alpha and darker on its inside; the picture glows faintly at night. Where a picture
// with metal in it (metalness 1) has an alpha round 0.8, it shines like polished metal.
export function clothMaterial(o = {}) {
  const m = new THREE.MeshStandardMaterial({ map: GREY, normalMap: FLAT, vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.5, roughness: 0.9, metalness: 0, emissive: 0xffffff, emissiveMap: GREY, emissiveIntensity: 0, ...o });
  m.normalScale.set(0.8, -0.8);
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb *= 0.5;')
      .replace('#include <metalnessmap_fragment>', 'float mK = metalness * smoothstep(0.62, 0.72, diffuseColor.a) * (1.0 - smoothstep(0.86, 0.94, diffuseColor.a)); float metalnessFactor = 0.5 * mK; roughnessFactor = mix(roughnessFactor, 0.3, mK);')
      .replace('#include <emissivemap_fragment>', '#ifdef USE_EMISSIVEMAP\n totalEmissiveRadiance *= diffuseColor.rgb;\n#endif');
  };
  m.customProgramCacheKey = () => 'cloth';
  return m;
}

export class Figure {
  // o: { sex, q, face, skin (options of paintSkin), hair: [style, colour], hood: bool, S }
  constructor(group, skeleton, o) {
    this.g = group; this.sk = skeleton; this.o = o; this.q = o.q ?? 1; this.S = o.S || 1024;
    this.wear = {}; this.meshes = []; this.near = []; this.pics = new Map(); this.jobs = 0; this.glow = 0; this.fp = false; this.lift = 0; this.tris = 0;
    this.body = buildBody(o.sex, this.q, (a, b) => [a, b]);
    this.mats = { skin: clothMaterial({ roughness: 0.62, side: THREE.FrontSide }), head: clothMaterial({ roughness: 0.6, side: THREE.FrontSide }), hair: clothMaterial({ roughness: 0.62 }) };
    this.mats.hair.color.set(o.hair[1]);
    const put = (m, r) => { m.map = m.emissiveMap = tex(r.data, r.S, true); m.needsUpdate = true; };
    this.ready = Promise.all([
      this.job({ t: 'face', f: o.face, S: 512 }).then((r) => { put(this.mats.head, r); this.open = this.mats.head.map; }),
      this.job({ t: 'face', f: { ...o.face, closed: 1 }, S: 512 }).then((r) => { this.shut = tex(r.data, r.S, true); }),
      this.job({ t: 'skin', sex: o.sex, S: 1024, o: { tint: o.face.tint, ...o.skin } }).then((r) => put(this.mats.skin, r)),
      this.job({ t: 'hair', S: 512 }).then((r) => {
        // the painter gives strand brightness, a mask for a second colour and depth: mix them here
        const d = r.data, c2 = new THREE.Color(o.hair[2] || o.hair[1]), c1 = new THREE.Color(o.hair[1]), k = [c2.r / Math.max(0.02, c1.r), c2.g / Math.max(0.02, c1.g), c2.b / Math.max(0.02, c1.b)];
        for (let i = 0; i < d.length; i += 4) { const L = d[i], s = (d[i + 1] / 255) * (o.hair[2] ? 1 : 0); for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, L * (1 + (Math.pow(Math.min(k[j], 6), 0.4545) - 1) * s)); }
        put(this.mats.hair, r);
      }),
    ]);
  }
  job(j) { this.jobs++; return paint(j, 2).finally(() => { this.jobs--; }); }
  // outfit: { slot: item }; keeps the pictures of the last few pieces
  set(outfit) {
    this.wear = { ...outfit };
    return this.rebuild();
  }
  rebuild() {
    for (const m of this.meshes) { this.g.remove(m); m.geometry.dispose(); }
    this.meshes = [];
    const sex = this.o.sex, q = this.q, L = [];
    // cloth first; ties and jewellery then lie on what is worn
    const env = { body: this.body, sl: 9 }, put = (s, e) => { const it = this.wear[s]; if (!it) return null; const c = CUTS[it.sh], l = { slot: s, it, c, tier: c.tier || 0, m: buildCut(it.sh, sex, q, geoFlags(it.sh, it.f || '', it.g), e) }; L.push(l); return l; }, ON = { neck: 1, pend: 2, hip: 1, wrist: 1, ring: 1, ear: 1, face: 1 };
    for (const s of SLOTS) {
      if (ON[s]) continue;
      const l = put(s, null); if (!l || l.c.id === 'chbelt') continue;
      if (s === 'top' && l.m.tuck) env.long = true;
      if (s === 'top' || s === 'outer' || s === 'bottom' || s === 'legs' || s === 'arms') env[s] = (s === 'top' && this.wear.outer) || (s === 'bottom' && env.long) ? drawn(l.m) : l.m;
      if ((s === 'top' || s === 'outer') && l.c.sl && l.c.sl < env.sl) { env.sl = l.c.sl; env.loose = (l.c.sf || 0) > 0.011 && !l.c.cuff; }
      if (s === 'top' && l.c.kind === 'dress') env.dress = true;
      if (s === 'arms') env.glove = l.it.sh !== 'armw';
    }
    const chb = L.findIndex((l) => l.c.id === 'chbelt'); if (chb >= 0) { L.splice(chb, 1); put('belt', { ...env }); }
    for (const s of SLOTS) if (ON[s] === 1) put(s, env);
    { const t = L.find((l) => l.slot === 'neck' && l.c.kind !== 'jewel'); put('pend', { body: env.body, top: env.top, tie: t && t.c.id !== 'webcol' && t.m }); }
    let hide = 0, lift = 0;
    for (const l of L) { hide |= l.m.hide; lift = Math.max(lift, l.m.lift); }
    this.lift = lift;
    const long = L.some((l) => l.slot === 'top' && l.m.tuck), over = L.some((l) => l.tier > 0), hooded = L.find((l) => (l.c.col === 'hood' || l.c.col === 'hoodfur') && (l.tier > 0 || !over)), up = !!(hooded && this.o.hood && !this.wear.hat);
    this.hoodUp = up;
    this.add(geometry(this.body, hide | bit('head'), -1, !!(this.wear.top || this.wear.outer)), this.mats.skin, 'skin');
    this.add(geometry(this.body, hide, ZONE.head, true), this.mats.head, 'head');
    if (!this.hairM) this.hairM = buildHair(this.o.hair[0], sex, q);
    this.add(geometry(up ? underHood(this.hairM) : this.hairM, this.wear.hat ? HATS : 0), this.mats.hair, 'head');
    const jobs = [];
    for (const l of L) {
      if (l.slot === 'belt' && long && l.c.kind !== 'jewel') continue;
      let mask = 0;
      if (l.slot === 'top') for (const d of L) if (d.tier > l.tier) mask |= d.m.over;
      if (up && l === hooded) mask |= bit('extra');
      if (l.slot === 'top' && l !== hooded && over && (l.c.col === 'hood')) mask |= bit('extra');
      const mat = this.matOf(l.it, jobs), head = ['hat', 'glasses', 'ear', 'face'].includes(l.slot) || (l.slot === 'neck' && (l.c.kind === 'jewel' ? l.c.id !== 'bolo' : l.c.id !== 'tie' && l.c.id !== 'scarf'));
      this.add(geometry(l.m, mask, -1, (l.slot === 'bottom' && long) || (l.slot === 'top' && over)), mat, head ? 'head' : l.slot);
      if (up && l === hooded) this.add(geometry(buildHoodUp(sex, q)), mat, 'head');
    }
    this.view(this.fp);
    return Promise.all(jobs);
  }
  matOf(it, jobs) {
    let e = this.pics.get(it.id);
    if (!e) {
      const m = clothMaterial(); m.emissiveIntensity = this.glow;
      m.color.set(it.c[0].startsWith('#') ? it.c[0] : '#' + it.c[0]);
      e = { m, p: this.job({ t: 'item', it, S: this.S, normal: true }).then((r) => {
        m.color.set('#ffffff'); m.map = m.emissiveMap = tex(r.data, r.S, true);
        if (r.nrm) m.normalMap = tex(r.nrm, r.S, false);
        m.roughness = 0.95 - 0.6 * r.gloss; m.metalness = r.metal ? 1 : 0; m.needsUpdate = true;
      }) };
      if (this.pics.size > 24) for (const [k, v] of this.pics) { if (Object.values(this.wear).some((w) => w && w.id === k)) continue; for (const t of [v.m.map, v.m.normalMap]) if (t && t !== GREY && t !== FLAT) t.dispose(); v.m.dispose(); this.pics.delete(k); break; }
    } else this.pics.delete(it.id);
    this.pics.set(it.id, e); jobs.push(e.p);
    return e.m;
  }
  add(g, mat, kind) {
    const m = new THREE.SkinnedMesh(g, mat); m.userData.kind = kind;
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    m.bind(this.sk, new THREE.Matrix4()); this.g.add(m); this.meshes.push(m);
    this.tris = this.meshes.reduce((n, q) => n + q.geometry.index.count / 3, 0);
    return m;
  }
  // first person: the head, what is on it and the straps close under the eyes (near) are not drawn
  // (their shadow still is)
  view(fp) {
    this.fp = fp;
    for (const m of this.near) m.material = fp ? HIDDEN : m.userData.own;
    for (const m of this.meshes) if (m.userData.kind === 'head') { const w = m.material; if (!m.userData.own && fp) { m.userData.own = w; m.material = HIDDEN; m.customDepthMaterial = depthOf(w); } else if (m.userData.own && !fp) { m.material = m.userData.own; m.userData.own = null; } }
  }
  // the eyes: open, or closed for the moment of a blink
  blink(shut) { const t = shut ? this.shut : this.open, m = this.mats.head; if (t && this.open && m.map !== t) m.map = m.emissiveMap = t; }
  set night(k) {
    if (Math.abs(this.glow - k) < 1e-4) return;
    this.glow = k;
    for (const m of [...Object.values(this.mats), ...[...this.pics.values()].map((e) => e.m)]) m.emissiveIntensity = k;
  }
}
const HIDDEN = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 });
const depthOf = () => undefined;
