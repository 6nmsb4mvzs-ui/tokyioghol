// Meshes for the people in the streets: one per cut, body, hairstyle and hand-held thing. A mesh
// holds both builds (a man's and a woman's points share one list of triangles), so everybody
// wearing the same cut is one draw call. Built in the painter's workers (jobs.js).
import { Mesher, add, scl, sub, norm } from './mesh.js';
import { TAU, lerp, sstep, CORE } from './rig.js';
import { ZONE } from './surf.js';
import { buildBody, headPoint, skullPoint, HEAD_V, SKIN_UV } from './body.js';
import { buildHead, useFace } from './head.js';
import { hand } from './hands.js';
import { FACES } from './face.js';
import { buildCut, buildHoodUp, CUTS } from './shapes.js';
import { buildHair, underHair, HAIR } from './hair.js';
import { outline } from './clear.js';
import { clothBox } from './strands.js';

const LAID = ['top', 'outer', 'neck'];
const f32 = (a) => (a instanceof Float32Array ? a : new Float32Array(a));
// under a raised hood: the fringe and what falls in front of the ears
function underHood(m) {
  const I = [], P = m.pos;
  for (let t = 0; t < m.idx.length; t += 3) {
    let ok = true;
    for (let k = 0; k < 3; k++) { const i = m.idx[t + k] * 3, y = P[i + 1]; if (P[i + 2] < (y > 1.655 ? -0.012 : 0.022)) ok = false; }
    if (ok) I.push(m.idx[t], m.idx[t + 1], m.idx[t + 2]);
  }
  return I;
}

// one of the faces, for somebody close by: the head with that person's own bones, lids that close and
// a jaw that opens, and hands with five fingers. The second set of points holds the way the lids go,
// the second normals the way the jaw goes
function buildFace(i) {
  const f = FACES[i], M = new Mesher(); useFace(f); buildHead(M, f.sex, 1, (u, v) => [u, v], { head: ZONE.head, neck: ZONE.neck }, true, 1); useFace(null);
  for (const sd of [-1, 1]) hand(M, f.sex, sd, 1, SKIN_UV.hand, 0, false, f.nail);
  const m = M.finish(f.sex); underHair(f.sex, m.pos); const N = new Float32Array(m.n * 3); return { ...m, move: [m.morph.blink || N, m.morph.jaw || N.slice()] };
}
// j: { kind: 'body' | 'cut' | 'hood' | 'hair' | 'prop' | 'face', id, flags, q: 1 close by }
export function crowdMesh(j) {
  const q = j.q ? 1 : 0, build = (sex) => (j.kind === 'body' ? buildBody(sex, q, (u, v) => [u, v], null, 0) : j.kind === 'cut' ? buildCut(j.id, sex, q, j.flags || '') : j.kind === 'hood' ? buildHoodUp(sex, q) : j.kind === 'hair' ? buildHair(j.id, sex, q ? 0.75 : 0, j.flags === 'hat' || j.flags === 'hood') : j.kind === 'face' ? buildFace(j.id) : buildProp(j.id, sex));
  const only = j.sex !== undefined ? j.sex : j.kind === 'cut' ? CUTS[j.id].sex : j.kind === 'hair' ? HAIR[j.id].sex : j.kind === 'face' ? FACES[j.id].sex : 2;
  const a = build(only === 1 ? 1 : 0), b = only === 2 ? build(1) : a;
  if (b.n !== a.n || b.idx.length !== a.idx.length) throw new Error('two builds of ' + j.kind + ' ' + j.id + ' differ');
  const n = a.n, aux = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { aux[i * 4] = a.ao[i]; aux[i * 4 + 1] = a.part[i]; aux[i * 4 + 2] = a.lo[i]; aux[i * 4 + 3] = b.lo[i]; }
  const idx = j.kind === 'hair' && j.flags === 'hood' ? underHood(only === 1 ? b : a) : a.idx;
  const two = a !== b;
  return {
    n, pos: f32(a.pos), nor: f32(a.nor), pos2: two ? f32(b.pos) : a.move ? f32(a.move[0]) : f32(a.pos).slice(), nor2: two ? f32(b.nor) : a.move ? f32(a.move[1]) : f32(a.nor).slice(),
    uv: f32(a.uv), si: new Uint8Array(a.si).map((k) => CORE[k]), sw: f32(a.sw), aux, idx: n < 65536 ? new Uint16Array(idx) : new Uint32Array(idx),
    // how far it reaches round the body (clear.js)
    vol: j.kind === 'body' || j.kind === 'cut' ? (two ? [a, b] : [a]).map((m) => outline(m.pos, m.idx, m.si, m.sw)) : null,
    // close by: the chains the hair moves by, and what the hair lies on (strands.js)
    gd: q && j.kind === 'hair' && a.gd ? a.gd : null, chains: q && j.kind === 'hair' ? a.chains || null : null, cloth: q && j.kind === 'cut' && LAID.includes(CUTS[j.id].slot) && CUTS[j.id].kind !== 'jewel' ? [clothBox([a]), two ? clothBox([b]) : null] : null,
    hide: [a.hide | 0, b.hide | 0], over: [a.over | 0, b.over | 0], lift: [a.lift || 0, b.lift || 0], long: [!!a.tuck, !!b.tuck],
  };
}
export const meshBuffers = (m) => [...new Set([...Object.values(m), ...Object.values(m.chains || {}), ...(m.cloth || [])].filter(ArrayBuffer.isView).map((a) => a.buffer))];

// ---------------------------------------------------------------- things carried and worn that
// are not clothes from the pool. Their "texture place" is a colour: 0 and 1 the two colours of the
// piece, 2 dark plastic, 3 metal, 4 white, 5 a lit screen.
export const PROPS = ['umbrella', 'phone', 'board', 'shopper', 'handbag', 'mask', 'headphones', 'helmet', 'wrap'];
function buildProp(id, sex) {
  const M = new Mesher(), C = (k) => [k + 0.5, 0.5], HR = [['handR', 1]], HD = [['head', 1]], CH = [['chest', 1]];
  // a rod between two points
  const rod = (a, b, r0, r1, col, w, nc = 5) => M.tube([{ c: a, rx: r0, rz: r0 }, { c: b, rx: r1, rz: r1 }], nc, { uv: () => C(col), w: () => w, up: Math.abs(norm(sub(b, a))[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1], cap0: { uv: C(col) }, cap1: { uv: C(col) } });
  const line = (P, r, col, w, nc = 4) => M.tube(P.map((c) => ({ c, rx: r, rz: r })), nc, { uv: () => C(col), w: () => w });
  if (id === 'umbrella') {
    // the shaft runs through the right fist (pose.js: umb), leaning in over the head
    const base = [0.2, 1.035, 0.285], top = [0.075, 2.03, 0.075], d = norm(sub(top, base)), n = 16;
    rod(add(base, scl(d, 0.12)), top, 0.0055, 0.0045, 3, CH);
    rod(base, add(base, scl(d, 0.13)), 0.0125, 0.0125, 2, CH, 6);
    const ax = norm([1, -d[0] / d[1], 0]), az = norm([0, -d[2] / d[1], 1]), R = 0.49, H = 0.2;
    M.grid(4, n, (i, q) => {
      const s = i / 4, a = (q / n) * TAU, rib = q % 2 === 0, r = R * Math.sin(s * 1.32) / Math.sin(1.32) * (rib ? 1 : 1 - 0.055 * s), h = -H * (1 - Math.cos(s * 1.32)) / (1 - Math.cos(1.32)) + (rib ? 0 : 0.012 * s);
      const p = add(add(top, scl(d, h)), add(scl(ax, Math.cos(a) * r), scl(az, Math.sin(a) * r)));
      return { p, uv: C(i === 4 ? 1 : 0), w: CH, ao: rib ? 0.9 : 1 };
    }, { ref: add(top, scl(d, -0.6)) });
    for (let k = 0; k < 8; k += 2) { const a = (k / 8) * TAU, p = add(add(top, scl(d, -H * 0.55)), add(scl(ax, Math.cos(a) * R * 0.66), scl(az, Math.sin(a) * R * 0.66))); rod(add(top, scl(d, -0.3)), p, 0.002, 0.002, 3, CH, 3); }
  } else if (id === 'phone') {
    // lying in the palm of the right hand, the screen turned to the face
    M.box([0.128, 0.755, 0.004], [0.0045, 0.073, 0.036], C(2), HR);
    M.box([0.1232, 0.755, 0.004], [0.0006, 0.069, 0.0335], C(5), HR);
  } else if (id === 'board') {
    // held by the front truck, the deck along the leg
    const cx = 0.176, dk = (y) => 0.012 * Math.max(0, Math.abs(y - 0.42) - 0.27) * 9;
    M.grid(8, 4, (i, q) => { const y = 0.02 + i * 0.1, e = Math.min(1, Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, Math.abs(y - 0.42) - 0.3) / 0.1, 2)))), z = lerp(-0.1, 0.1, q / 4) * Math.max(0.12, e); return { p: [cx + 0.006 - dk(y), y, z], uv: C(0), w: HR }; }, { dir: [1, 0, 0] });
    M.grid(8, 4, (i, q) => { const y = 0.02 + i * 0.1, e = Math.min(1, Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, Math.abs(y - 0.42) - 0.3) / 0.1, 2)))), z = lerp(-0.1, 0.1, q / 4) * Math.max(0.12, e); return { p: [cx - 0.006 - dk(y), y, z], uv: C(1), w: HR }; }, { dir: [-1, 0, 0] });
    for (const y of [0.2, 0.64]) { rod([cx + 0.04, y, -0.07], [cx + 0.04, y, 0.07], 0.009, 0.009, 3, HR, 4); M.box([cx + 0.02, y, 0], [0.018, 0.02, 0.018], C(3), HR); for (const z of [-0.082, 0.082]) rod([cx + 0.04, y, z - 0.016], [cx + 0.04, y, z + 0.016], 0.026, 0.026, 4, HR, 8); }
  } else if (id === 'shopper' || id === 'handbag') {
    // a paper carrier or a small bag hanging from the right hand
    const big = id === 'shopper', top = big ? 0.63 : 0.66, h = big ? 0.3 : 0.17, w2 = big ? 0.125 : 0.115, d2 = big ? 0.045 : 0.036, x = 0.148, hy = 0.765;
    M.grid(big ? 2 : 3, 8, (i, q) => { const s = i / (big ? 2 : 3), k = big ? 1 : lerp(0.86, 1.06, s), c = [[-1, -1], [-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1]][q]; return { p: [x + c[0] * d2 * k, top - s * h, c[1] * w2 * k], uv: C(0), w: HR, ao: lerp(1, 0.86, s) }; }, { ref: [x, top - h / 2, 0], cap0: { uv: C(big ? 1 : 0), p: big ? [x, top - 0.02, 0] : [x, top + 0.012, 0] }, cap1: { uv: C(0) } });
    for (const s of [-1, 1]) { const X = x + s * (big ? d2 * 0.8 : 0.012); line([[X, top - 0.01, -0.05], [x + s * 0.006, hy - 0.015, -0.026], [x + s * 0.004, hy, 0], [x + s * 0.006, hy - 0.015, 0.026], [X, top - 0.01, 0.05]], 0.003, 1, HR); }
    if (!big) M.box([x + d2 + 0.004, top - 0.05, 0], [0.003, 0.012, 0.016], C(3), HR);
  } else if (id === 'mask') {
    // over the nose and the mouth, loops to the ears
    const Y = [1.588, 1.575, 1.555, 1.535, 1.522];
    M.grid(4, 8, (i, q) => { const a = lerp(-1.02, 1.02, q / 8), y = Y[i] - 0.012 * Math.abs(a) * (i === 0 ? 1.1 : -0.4), p = headPoint(sex, a, y, 0.006 + (Math.abs(a) < 0.5 && i > 0 && i < 4 ? 0.004 : 0)); return { p, uv: C(0), w: HD, ao: i === 2 ? 0.93 : 1 }; }, { ref: [0, 1.55, -0.02] });
    for (const s of [-1, 1]) for (const y of [1.582, 1.536]) line([headPoint(sex, s * 1.0, y, 0.004), headPoint(sex, s * 1.4, lerp(y, 1.6, 0.6), 0.004), headPoint(sex, s * 1.66, 1.603, 0.008)], 0.0012, 0, HD, 3);
  } else if (id === 'headphones') {
    const P = []; for (let k = 0; k <= 10; k++) { const a = Math.PI * (k / 10), s = Math.sin(a); P.push([Math.cos(a) * lerp(0.088, 0.082, s), 1.615 + s * 0.142, -0.014]); }
    M.tube(P.map((c) => ({ c, rx: 0.0095, rz: 0.0055 })), 6, { uv: () => C(0), w: () => HD, up: [0, 0, 1] });
    for (const s of [-1, 1]) { const X = s * 0.08; M.tube([{ c: [X, 1.606, -0.012], rx: 0.03, rz: 0.037 }, { c: [X + s * 0.018, 1.606, -0.012], rx: 0.034, rz: 0.04 }, { c: [X + s * 0.028, 1.606, -0.012], rx: 0.026, rz: 0.031 }], 10, { uv: (u, v, i) => C(i === 2 ? 1 : 0), w: () => HD, up: [0, 1, 0], cap1: { uv: C(1) } }); }
  } else if (id === 'helmet') {
    // a builder's helmet
    M.grid(5, 14, (i, q) => { const a = -Math.PI + (q / 14) * TAU, s = i / 5, y = lerp(1.768, 1.672, Math.pow(s, 1.7)), p = skullPoint(sex, a, 1.672, 0.024, 0), k = Math.sin(Math.min(1, s * 1.02) * Math.PI / 2); return { p: [p[0] * k, y, -0.012 + (p[2] + 0.012) * k], uv: C(0), w: HD }; }, { ref: [0, 1.65, -0.01] });
    M.grid(1, 14, (i, q) => { const a = -Math.PI + (q / 14) * TAU, c = Math.max(0, Math.cos(a)), p = skullPoint(sex, a, 1.672, 0.024 + i * (0.008 + 0.034 * c * c), 0); return { p: [p[0], 1.674 - i * 0.008, p[2]], uv: C(0), w: HD, ao: 0.9 }; }, { dir: [0, 1, 0] });
  } else {
    // 'wrap': a towel round the neck
    const P = []; for (let k = 0; k <= 8; k++) { const a = lerp(0.35, TAU - 0.35, k / 8); P.push([Math.sin(a) * 0.072, 1.452 + 0.03 * sstep(0.2, -0.8, Math.cos(a)), -0.008 + Math.cos(a) * 0.075]); }
    P.unshift([0.052, 1.32, 0.125]); P.push([-0.05, 1.34, 0.125]);
    M.tube(P.map((c) => ({ c, rx: 0.02, rz: 0.012 })), 5, { uv: () => C(0), w: () => CH, cap0: { uv: C(0) }, cap1: { uv: C(0) } });
  }
  void HEAD_V;
  return { ...M.finish(), hide: 0, over: 0, lift: 0 };
}
