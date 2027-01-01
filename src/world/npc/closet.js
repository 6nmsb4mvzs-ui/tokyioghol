// What the people in the streets can be wearing right now: a changing selection from the pool of
// clothes (src/wear/pool.js), painted into the layers of one texture array, plus the meshes of the
// cuts, bodies and hairstyles. Pictures and meshes are made in the painter's workers; until a
// picture is there the piece shows its plain colour. Every few seconds something nobody wears any
// more makes way for something else that suits the neighbourhood.
import * as THREE from 'three';
import { LAYER_SHADOW_FAR } from '../../gfx/shadows.js';
import { ITEMS, CUTS, SLOTS, geoFlags, ZONE } from '../../wear/index.js';
import { FACES } from '../../wear/face.js';
import { HAIR } from '../../wear/hair.js';
import { paint, painterLoad } from '../../wear/painter.js';
import { INK } from '../../wear/ink.js';
import { makeCrowdMaterial, makeCrowdDepth, CROWD } from '../../gfx/materials.js';
import { LAYER_REFLECT } from '../visibility.js';
import { fitScore } from './look.js';
import { merge, OUTLINE } from '../../wear/clear.js';

// layers: 0 man, 1 woman, 2-5 tattooed (two sets, man and woman), 6 on the faces, then hair, then sheets
// of four small pieces (shoes, hats, ...), then one layer per garment
const FACE0 = 6, HAIR_L = FACE0 + FACES.length, SMALL0 = HAIR_L + 1;
// how many of each kind hang in the closet (at full size)
const LARGE = [
  [['tee', 'boxy', 'ls'], 9], [['tank'], 3], [['baby', 'lsfit', 'corset'], 8], [['shirt', 'shirtc', 'shirtss'], 5], [['knit', 'knitc', 'crew', 'vestk'], 5], [['hoodie', 'hoodc'], 3], [['vest'], 1],
  [['blazer', 'coat'], 4], [['parka', 'puffer', 'pvest', 'bomber', 'varsity'], 4], [['leather', 'jacket'], 5], [['zip', 'zipc', 'track', 'vesthood'], 6], [['cardi', 'cardic'], 2],
  [['slacks'], 4], [['jeans', 'slim', 'flare'], 6], [['baggy', 'huge', 'cargo'], 6], [['sweat', 'wsweat'], 2], [['mini', 'pleat', 'hot'], 4], [['midi', 'maxi'], 2], [['shorts', 'jorts', 'capri'], 3], [['slip', 'mdress', 'maxid'], 3],
];
const SMALL = [
  [['skate', 'low', 'sock', 'clog'], 9], [['high'], 3], [['loafer', 'mary', 'flat'], 6], [['boot', 'boots'], 4], [['plat', 'plats', 'knee', 'furb'], 7],
  [['cap'], 5], [['beanie', 'skull'], 3], [['bucket', 'beret', 'bandana'], 3], [['glasses'], 4], [['belt', 'chbelt'], 7], [['bag', 'tote', 'sling', 'backpack'], 7], [['scarf', 'banda', 'webcol', 'bolo'], 2], [['tie'], 3], [['gloves', 'armw', 'fless'], 4], [['socks', 'sockk', 'legw'], 4],
  [['neck'], 8], [['choker', 'chch'], 5], [['chain', 'keys'], 6], [['cuff', 'brace', 'bangle'], 5], [['ring'], 3], [['ear'], 5], [['pierce'], 2],
];
// what a chain lies on: skin or something thin, something thick, or (at the hip) under a long top
const THIN = new Set(['tank', 'corset', 'baby', 'lsfit', 'slip', 'mdress', 'maxid', 'slim', 'mini', 'pleat', 'midi', 'maxi', 'hot', 'capri']), THICK = new Set(['hoodie', 'hoodc', 'crew', 'knit', 'knitc', 'huge', 'baggy', 'cargo', 'wsweat']);
const SKIRT = new Set(['mini', 'pleat', 'midi', 'maxi']);
const jewel = (id) => !!CUTS[id] && CUTS[id].kind === 'jewel';
const bit = (z) => 1 << ZONE[z], HATS = bit('trim'), HEADS = bit('head'), HANDS = bit('hand');

export class Closet {
  // gl: the WebGLRenderer (none: nothing is painted), o: { cap, size (of a layer), share }
  constructor(gl, o = {}) {
    this.gl = gl; this.cap = o.cap || 200; this.S = o.size || 512; this.time = 0; this.local = [['casual', 1]];
    this.group = new THREE.Group(); this.group.name = 'people'; this.group.matrixAutoUpdate = false;
    this.meshes = new Map(); this.list = []; this.ver = 0; this.up = []; this.stats = { painted: 0, uploads: 0 };
    const k = o.share || 1;
    this.racks = [];                      // { cuts, slots: [handle], small }
    let ly = SMALL0;
    const put = (L, small) => { let q = 0; for (const [cuts, n] of L) { const m = Math.max(1, Math.round(n * k)), hs = []; for (let i = 0; i < m; i++) { hs.push({ it: null, layer: small ? ly + (q >> 2) : ly + q, cell: small ? (q & 3) + 1 : 0, ready: false, gloss: 0, since: 0, used: 0, seq: 0 }); q++; } this.racks.push({ cuts, slots: hs, small }); } ly += small ? Math.ceil(q / 4) : q; };
    put(SMALL, true); put(LARGE, false);
    this.layers = ly;
    this.handles = this.racks.flatMap((r) => r.slots);
    this.base = {};                       // layer -> ready
    if (gl) {
      const S = this.S, t = new THREE.DataArrayTexture(null, S, S, ly);
      t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.SRGBColorSpace;
      t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.generateMipmaps = false;
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      // only the room for the pictures is made here; they come in one by one (upload)
      t.mipmaps = Array.from({ length: Math.log2(S) + 1 }, () => ({})); t.source.dataReady = false; t.needsUpdate = true;
      this.tex = CROWD.uPics.value = t;
      this.mat = makeCrowdMaterial(); this.hairMat = makeCrowdMaterial(true); this.dep = makeCrowdDepth(); this.hairDep = makeCrowdDepth(true);
    }
    this.phone = this.mesh('prop', 'phone');
  }
  // the first pictures: skins, faces, hair, then a first selection of clothes
  start(styles) {
    if (this.on) return;
    this.on = true;
    if (styles) this.local = styles;
    // meshes first (quick), then what everybody needs, then the clothes, the large ones first
    this.mesh('body', ''); this.mesh('hood', '');
    for (const k in HAIR) for (const s of HAIR[k].sex === 2 ? [0, 1] : [HAIR[k].sex]) this.mesh('hair', k, '', s);
    for (const r of this.racks) for (const h of r.slots) this.choose(r, h);
    if (this.gl) {
      const S = this.S;
      for (const sex of [0, 1]) this.paintTo(sex, 0, { t: 'skin', sex, S });
      FACES.forEach((f, i) => this.paintTo(FACE0 + i, 0, { t: 'face', f, S })); this.paintTo(HAIR_L, 0, { t: 'hair', S });
      for (const r of [...this.racks].sort((a, b) => a.small - b.small)) for (const h of r.slots) this.paintItem(h);
      for (const k of [0, 1]) for (const sex of [0, 1]) this.paintTo(2 + k * 2 + sex, 0, { t: 'skin', sex, S, o: { ink: INK[k ? 'b' : 'a'], nails: '1a1a1e' } }, 0);
    }
  }
  paintTo(layer, cell, job, pri = 1) { return this.job(job, pri).then((r) => this.up.push({ layer, cell, r, done: () => { this.base[layer] = true; this.ver++; } })); }
  job(j, pri = 0) { return paint({ ...j, mips: 1 }, pri); }

  // a new piece on a hanger: one the closet does not hold yet, more often what suits these streets
  hang(rack, h) { if (this.choose(rack, h)) this.paintItem(h); }
  choose(rack, h) {
    const have = new Set(this.handles.map((q) => q.it && q.it.id)), W = [];
    let tot = 0;
    for (const it of ITEMS) {
      if (!rack.cuts.includes(it.sh) || have.has(it.id)) continue;
      let w = 0.02; for (const [st, k] of this.local) w += k * fitScore(it, st);
      W.push([it, w]); tot += w;
    }
    if (!W.length) return false;
    let x = Math.random() * tot, it = W[W.length - 1][0];
    for (const [i, w] of W) { x -= w; if (x <= 0) { it = i; break; } }
    h.it = it; h.ready = false; h.since = this.time; h.seq++;
    h.gf = geoFlags(it.sh, it.f || '', it.g, 0); h.mesh = this.mesh('cut', it.sh, h.gf);
    if (CUTS[it.sh].col === 'hood' || CUTS[it.sh].col === 'hoodfur') this.mesh('hood', '');
    return true;
  }
  paintItem(h) {
    if (!this.gl || !h.it) return;
    const seq = h.seq;
    this.job({ t: 'item', it: h.it, S: h.cell ? this.S / 2 : this.S, flat: 1 }).then((r) => {
      if (h.seq !== seq) return;
      this.up.push({ layer: h.layer, cell: h.cell, r, ok: () => h.seq === seq, done: () => { h.ready = true; h.gloss = r.gloss; this.ver++; this.stats.painted++; } });
    });
  }
  // one picture a frame goes to the graphics card
  upload(n = 1) {
    for (; n > 0 && this.up.length; n--) {
      const u = this.up.shift();
      if (u.ok && !u.ok()) { n++; continue; }
      u.r.mips.forEach((d, l) => {
        const s = u.r.S >> l, L = u.cell ? l : l;
        if (L >= this.tex.mipmaps.length) return;
        const t = new THREE.DataTexture(d, s, s); t.colorSpace = THREE.SRGBColorSpace;
        const x = u.cell ? ((u.cell - 1) & 1) * s : 0, y = u.cell ? ((u.cell - 1) >> 1) * s : 0;
        this.gl.copyTextureToTexture(t, this.tex, null, new THREE.Vector3(x, y, u.layer), 0, L);
      });
      this.stats.uploads++; u.done();
    }
  }
  // people: everybody about, to see what is still worn; local: [style, weight] of these streets
  tick(dt, people, local) {
    this.time += dt;
    if (local) this.local = local;
    if (!this.on) return;
    if (this.up.length) this.upload(this.up.length > 24 ? 2 : 1);
    this.turn = (this.turn || 6) - dt;
    if (this.turn > 0 || painterLoad() > 2 || this.up.length) return;
    this.turn = 5;
    for (const h of this.handles) h.used = 0;
    for (const p of people) for (const s in p.L.wear) p.L.wear[s].used++;
    // the oldest piece nobody wears; now and then also where too few of them suit the place
    let best = null, rk = null, bw = 0;
    for (const r of this.racks) for (const h of r.slots) {
      if (h.used || !h.it) continue;
      let f = 0; for (const [st, k] of this.local) f += k * fitScore(h.it, st);
      const w = (this.time - h.since) * (f < 0.05 ? 3 : 1); if (w > bw) { bw = w; best = h; rk = r; }
    }
    if (best && bw > 25) this.hang(rk, best);
  }

  // a mesh of the cache: { m (once it is there), hide, over, lift, long }
  // sex: a mesh for one build only; q: the finer one for people close by (made when first needed)
  mesh(kind, id, flags = '', sex, q = 0) {
    const key = kind + ':' + id + '|' + flags + (sex === undefined ? '' : '|' + sex) + (q ? '|near' : '');
    let e = this.meshes.get(key);
    if (e) return e;
    e = { key, kind, id, flags, sex, m: null, count: 0, hide: [0, 0], over: [0, 0], lift: [0, 0], long: [false, false], ok: false };
    this.meshes.set(key, e);
    paint({ t: 'mesh', kind, id, flags, sex, q }, q ? 0 : 1).then((r) => {
      Object.assign(e, { hide: r.hide, over: r.over, lift: r.lift, long: r.long, vol: r.vol, chains: r.chains, cloth: r.cloth, ok: true }); this.ver++;
      if (!this.gl) return;
      const g = new THREE.InstancedBufferGeometry(), A = (n, a, k, norm) => g.setAttribute(n, new THREE.BufferAttribute(a, k, norm));
      A('position', r.pos, 3); A('normal', r.nor, 3); A('position2', r.pos2, 3); A('normal2', r.nor2, 3); A('uv', r.uv, 2); A('aSi', r.si, 4); A('aSw', r.sw, 4); A('aX', r.aux, 4); if (r.gd) A('gd', r.gd, 4);
      g.setIndex(new THREE.BufferAttribute(r.idx, 1));
      for (const n of ['iA', 'iB']) g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(this.cap * 4), 4).setUsage(THREE.DynamicDrawUsage));
      g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
      const m = new THREE.Mesh(g, kind === 'hair' ? this.hairMat : this.mat);
      m.name = 'npc:' + key; m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.raycast = () => {};
      m.castShadow = !['glasses', 'belt', 'webcol', 'phone', 'mask'].includes(id) && !jewel(id); m.receiveShadow = true; m.customDepthMaterial = kind === 'hair' ? this.hairDep : this.dep;     // (cut-out hair and cloth need two shaders: one each, or they would be looked up anew at every change)
     
      m.layers.enable(LAYER_REFLECT); if (!q && m.castShadow && (kind === 'body' || kind === 'cut')) m.layers.enable(LAYER_SHADOW_FAR);
      e.m = m; e.a = g.attributes.iA; e.b = g.attributes.iB; this.group.add(m); this.list.push(e);
    });
    return e;
  }

  // the mesh of a piece as this look wears it: necklaces and chains lie on what is under them
  meshOf(L, k) { // (jewellery included)
    const h = L.wear[k]; if (k === 'top' && L.wear.outer && (CUTS[h.it.sh].col === 'shirt' || CUTS[h.it.sh].col === 'camp')) return this.mesh('cut', h.it.sh, (h.gf + ' under').trim());
    if (k !== 'pend' && k !== 'hip' && h.it.sh !== 'tie' && h.it.sh !== 'bolo') return h.mesh;
    const W = L.wear, u = k === 'hip' ? W.bottom || W.top : W.top; if (!u) return h.mesh;
    const v = (k !== 'hip' && CUTS[u.it.sh].col === 'shirt' ? ' sh' : k === 'hip' && L.sex && SKIRT.has(u.it.sh) ? ' sk' : THIN.has(u.it.sh) ? ' lo' : THICK.has(u.it.sh) ? ' hi' : '') + (k === 'hip' && W.top && W.bottom && W.top.mesh.ok && W.top.mesh.long[L.sex] ? ' in' : '');
    return v ? this.mesh('cut', h.it.sh, (h.gf + v).trim()) : h.mesh;
  }

  // the draws of a look: which meshes with which pictures, colours and parts left out.
  // L: { sex, wear: { slot: handle }, face, ink, tone, hair, hc1, hc2, hood, props: [[id, a, b]] }
  draws(L, near) {
    if (near) return this.close(L);
    if (L.dv === this.ver) return L.ds;
    const s = L.sex, W = L.wear, D = [], body = this.mesh('body', ''), all = [body];
    const hooded = L.hood && W.outer && (W.outer.mesh.id === 'zip' || W.outer.mesh.id === 'zipc' || W.outer.mesh.id === 'parka') ? W.outer : L.hood && W.top && !W.outer && (W.top.mesh.id === 'hoodie' || W.top.mesh.id === 'hoodc') ? W.top : null;
    const hair = this.mesh('hair', L.hair, W.hat ? 'hat' : hooded ? 'hood' : '', s); all.push(hair);
    const M = {}; for (const k in W) { M[k] = this.meshOf(L, k); if (!jewel(W[k].it.sh)) all.push(M[k]); }     // jewellery follows when it is there
    const props = L.props.map(([id]) => this.mesh('prop', id)); all.push(...props);
    const hood = hooded && !W.hat ? this.mesh('hood', '') : null; if (hood) all.push(hood);
    L.dv = this.ver; L.whole = all.every((e) => e.ok);
    if (!L.whole) return (L.ds = D);
    // how wide they are in all of it, for the arms that must not go through it
    L.vol = merge([body, ...['top', 'outer', 'bottom', 'arms'].map((k) => M[k])].map((e) => e && e.vol && (e.vol[s] || e.vol[0]))); L.vol[OUTLINE - 1] = hood ? 0.026 : W.hat ? 0.01 : 0;
    let hide = 0, lift = 0;
    for (const k in W) { hide |= W[k].mesh.hide[s]; lift = Math.max(lift, W[k].mesh.lift[s]); }
    L.lift = lift;
    const tier = (h) => CUTS[h.it.sh].tier || 0, over = Object.values(W).some((h) => tier(h) > 0), long = !!(W.top && W.top.mesh.long[s]);
    const B = s, add = (e, o) => D.push({ e, e2: null, layer: -1, cell: 0, mask: 0, a: 0, b: 0, bits: B, g: 0, far: 1, ...o });
    add(body, { layer: this.base[s] ? (L.ink && this.base[L.ink * 2 + s] ? L.ink * 2 : 0) + s : -1, mask: hide, a: L.tone, bits: B | 2 | 8, g: this.base[FACE0 + L.face] ? FACE0 + L.face : -1, face: 1 });
    add(hair, { layer: this.base[HAIR_L] ? HAIR_L : -1, mask: W.hat ? HATS : 0, a: L.hc1, b: L.hc2, bits: B | 16, g: -1 });
    for (const k of SLOTS) {
      const h = W[k]; if (!h || !M[k].ok || (k === 'belt' && long)) continue;
      let mask = 0;
      if (k === 'top') for (const j in W) if (tier(W[j]) > tier(h)) mask |= W[j].mesh.over[s];
      const col = CUTS[h.it.sh].col;
      if (hood && h === hooded) mask |= bit('extra');
      if (k === 'top' && over && h !== hooded && col === 'hood') mask |= bit('extra');
      const o = { layer: h.ready ? h.layer : -1, cell: h.cell, mask, a: parseInt(h.it.c[0].slice(-6), 16), g: h.gloss, far: k === 'top' || k === 'outer' || k === 'bottom' || k === 'shoes' || k === 'hat' || k === 'bag' ? 1 : 0 };
      add(M[k], { ...o, bits: B | ((k === 'bottom' && long) || (k === 'top' && over) ? 2 : 0) });
      if (hood && h === hooded) add(hood, { ...o, mask: 0 });
    }
    L.props.forEach(([id, a, b], i) => add(props[i], { a, b, bits: B | 24, far: id === 'umbrella' || id === 'board' || id === 'shopper' || id === 'wrap' || id === 'helmet' ? 1 : 0 }));
    return (L.ds = D);
  }
  // the same for somebody close by: finer clothes, hair and body, a head and hands of their own.
  // What is not made yet is drawn as from afar
  close(L) {
    const D = this.draws(L); if (!L.whole || L.dn === this.ver) return L.whole ? L.dc : D;
    L.dn = this.ver; L.dc = [];
    const f = this.mesh('face', L.face, '', undefined, 1);
    for (const d of D) {
      const k = d.e.kind, fine = (k === 'cut' && !jewel(d.e.id)) || k === 'hair' || k === 'hood' || k === 'body' ? this.mesh(k, d.e.id, d.e.flags, d.e.sex, 1) : null, o = { ...d, e: fine && fine.ok ? fine : d.e };
      L.dc.push(o);
      if (d.face && f.ok && this.base[FACE0 + L.face]) { L.dc.push({ ...d, e: f, mask: d.mask & ~HEADS, bits: (d.bits & ~2) | 256, own: 1 }); if (o.mask & HANDS) L.dc[L.dc.length - 1].mask |= HANDS; o.mask |= HEADS | HANDS; o.bits |= 512; }
    }
    return L.dc;
  }
  // what the hair of this look lies on: collar, hood, coat, scarf (strands.js), all in one
  laid(L) {
    const s = L.sex, W = L.wear, T = []; if (L.hood) return null;
    for (const k of ['outer', W.outer ? '' : 'top', 'neck']) { const h = W[k], e = h && this.meshes.get(h.mesh.key + '|near'), c = e && e.ok && e.cloth && (e.cloth[s] || (CUTS[h.it.sh].sex !== 2 && e.cloth[0])); if (c) T.push(c); }
    if (T.length < 2) return T[0] || null; const o = T[0].slice(); for (const t of T.slice(1)) for (let i = 0; i < o.length; i++) if (t[i] > o[i]) o[i] = t[i]; return o;
  }
  begin() { for (const e of this.list) e.count = 0; }
  put(e, row, layer, cell, mask, a, b, bits, g) {
    if (!e.m || e.count >= this.cap) return;
    const j = e.count++ * 4, A = e.a.array, C = e.b.array;
    A[j] = row; A[j + 1] = layer; A[j + 2] = cell; A[j + 3] = mask; C[j] = a; C[j + 1] = b; C[j + 2] = bits; C[j + 3] = g;
  }
  end() {
    for (const e of this.list) {
      e.m.visible = e.count > 0; e.m.geometry.instanceCount = e.count;
      if (e.count) for (const a of [e.a, e.b]) { a.clearUpdateRanges(); a.addUpdateRange(0, e.count * 4); a.needsUpdate = true; }
    }
  }
  // is everything painted that the first people need?
  get full() { return this.handles.every((h) => h.ready || !h.it) && !!this.base[HAIR_L] && FACES.every((f, i) => this.base[FACE0 + i]); }
}
export { HAIR };
