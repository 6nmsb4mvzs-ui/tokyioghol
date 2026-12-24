// What a crash leaves on a car. Every knock is kept as a dent in the car's own frame: where it
// was hit, which way it was pushed in, how deep and how wide. From these a copy of the body is
// bent (the skin is pushed in, folds behind the dent, the bonnet buckles up, the paint is
// scraped), lamps go out and lose their glass, the windscreen is crazed, a bumper comes off and
// lies in the road, wheels are knocked askew and the engine suffers. The far-off bodies stay
// whole; the copies are made for the damaged ones near by only.
//
// Frame: x to the car's left, y up, z along (front at +z), as in models.js.
import * as THREE from 'three';
import { MeshBuilder } from '../../gfx/builder.js';
import { M, GLASSC, TRIM } from './body.js';

const { min, max, abs, sin, cos, hypot, sign, random, PI } = Math;
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), sm = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
const _o = [0, 0, 0], _a = [0, 0, 0], _b = [0, 0, 0], _c = [0, 0, 0];
const MAXHITS = 16;

export function newDamage() { return { hits: [], n: 0, e: 0, pull: 0, lamps: 0, lost: 0, glass: 0, toe: [0, 0, 0, 0], skins: new Map(), cr: null, off: new Map(), k: random() * 50 }; }

// ------------------------------------------------------------------ dents
// how far the skin at (x, y, z) has been pushed in by all the hits
export function field(D, x, y, z, o) {
  o[0] = o[1] = o[2] = 0;
  for (const h of D.hits) {
    const qx = x - h.x, qz = z - h.z, s = qx * h.nx + qz * h.nz;
    if (s > h.L || s < -0.5) continue;
    const t = abs(qx * h.nz - qz * h.nx) - h.w;
    if (t > h.R) continue;
    const yk = y > h.y1 ? 1 - (y - h.y1) / 0.42 : y < 0.2 ? 0.45 + y * 2.75 : 1;
    if (yk <= 0) continue;
    const k = (t > 0 ? sm(1 - t / h.R) : 1) * (s > 0 ? 1 - sm(s / h.L) : 1) * sm(yk);
    // folds: the sheet does not go in evenly
    const f = 0.5 + 0.5 * sin(x * 9.3 + h.k) * sin(y * 11.7 + h.k * 1.7) * cos(z * 7.9 - h.k * 2.3), d = h.d * k * (0.78 + 0.44 * f);
    o[0] += h.nx * d; o[2] += h.nz * d;
    // .. and behind the dent it is thrown up (the bonnet, the boot lid)
    if (y > 0.55 && abs(h.nz) > 0.7 && s > 0) o[1] += h.d * 0.42 * sin(PI * cl(s / h.L)) * (t > 0 ? sm(1 - t / h.R) : 1) * sm((y - 0.55) / 0.2) * sm(1.4 - y + 0.35);
    else o[1] -= d * 0.12 * (f - 0.4);
  }
  return o;
}
// a knock at (x, z) pushing along (nx, nz) in the car's frame, dv the speed it took off (m/s),
// w half the width of what hit it, y1 how high it reaches. Returns what broke.
export function dent(D, S, x, y, z, nx, nz, dv, w, y1) {
  if (dv < 0.7) return null;
  // out to the surface, against the push
  let t = 9;
  if (abs(nx) > 1e-3) t = min(t, ((nx > 0 ? -S.hw : S.hw) - x) / -nx); if (abs(nz) > 1e-3) t = min(t, ((nz > 0 ? S.zMin : S.zMax) - z) / -nz);
  t = cl(t, 0, 3); x -= nx * t; z -= nz * t;
  const front = nz < -0.7, rear = nz > 0.7, side = !front && !rear, cap = front ? 0.4 : rear ? 0.36 : 0.2;
  let d = min(cap, 0.012 + 0.031 * (dv - 0.7) * (S.D && S.D.box ? 0.75 : 1));
  // the wheels stand right behind the wings: less room to give there
  const W = S.wheel; if (side && (abs(z - W.zf) < W.r + 0.16 || abs(z - W.zr) < W.r + 0.16)) d = min(d, 0.075);
  // the same place again: deeper, not another one
  let H = null; for (const h of D.hits) if (hypot(h.x - x, h.z - z) < 0.42 && h.nx * nx + h.nz * nz > 0.8) { H = h; break; }
  if (H) { const was = H.d; H.d = min(cap, hypot(H.d, d)); H.w = max(H.w, w * 0.8); H.y1 = max(H.y1, y1); d = H.d; if (d - was < 0.004) return null; }
  else {
    if (D.hits.length >= MAXHITS) { let b = 0; for (let i = 1; i < D.hits.length; i++) if (D.hits[i].d < D.hits[b].d) b = i; D.hits.splice(b, 1); }
    H = { x, y, z, nx, nz, d, w, y1, R: 0, L: 0, k: random() * 40 }; D.hits.push(H);
  }
  H.R = 0.22 + H.d * 1.3; H.L = side ? 0.16 + H.d * 1.6 : 0.3 + H.d * 2.7;
  D.n++; D.off.clear();
  const out = { lamps: [], lost: 0, glass: 0, wheel: -1, d, front, rear };
  // the lamps
  for (let i = 0; i < 4; i++) {
    if (D.lamps & (1 << i)) continue; const L = i < 2 ? S.lampF : S.lampT, sd = i & 1 ? -1 : 1; field(D, sd * L.x, L.y, L.z, _o);
    if (hypot(_o[0], _o[2]) > (i < 2 ? 0.035 : 0.045)) { D.lamps |= 1 << i; out.lamps.push([sd * L.x, L.y, L.z, i < 2]); }
  }
  // the bumpers: off for good after a hard one
  if (front && d > 0.17 && !(D.lost & 1) && !(S.D.box && S.h > 2.2)) { D.lost |= 1; out.lost = 1; } else if (rear && d > 0.17 && !(D.lost & 2) && !S.D.bed && !S.D.box) { D.lost |= 2; out.lost = 2; }
  // the panes
  if (front && dv > 6.5 && !(D.glass & 1)) { D.glass |= 1; out.glass = 1; } else if (rear && dv > 5.5 && !(D.glass & 2)) { D.glass |= 2; out.glass = 2; }
  if (side && dv > 4 && !(D.glass & (nx < 0 ? 4 : 8))) { D.glass |= nx < 0 ? 4 : 8; out.glass = 4; }
  // a wheel knocked askew
  if (side || abs(x) > S.hw * 0.6) for (let i = 0; i < 4; i++) {
    const wz = i < 2 ? W.zf : W.zr, sd = i & 1 ? -1 : 1; if (abs(z - wz) > W.r + (side ? 0.35 : 0.7) || sign(x) !== sd || dv < 2.6) continue;
    const q = cl((dv - 2) * 0.022, 0, 0.16) * (random() < 0.5 ? -1 : 1); D.toe[i] = cl(D.toe[i] + q, -0.22, 0.22); out.wheel = i; if (i < 2) D.pull = cl(D.pull + q * 0.3, -0.05, 0.05);
  }
  // the engine and what hangs on it
  const eng = /[mR]/.test(S.drv) ? rear : front; D.e = min(1, D.e + (eng ? max(0, dv - 2.2) * 0.052 : max(0, dv - 5) * 0.012));
  return out;
}
// where a lamp has gone, and whether it still burns
export function lampAt(D, S, L, sd) {
  const key = L.x * 31 + L.y * 7 + L.z * 3 + sd * 1000; let q = D.off.get(key);
  if (!q) { field(D, sd * L.x, L.y, L.z, _o); q = { x: _o[0], y: _o[1], z: _o[2], out: hypot(_o[0], _o[2]) > (L.z > 0 ? 0.035 : 0.045) || !!(D.lamps & (1 << ((L.z > 0 ? 0 : 2) + (sd < 0 ? 1 : 0)))) && abs(L.z - (L.z > 0 ? S.lampF : S.lampT).z) < 0.3 && abs(L.y - (L.z > 0 ? S.lampF : S.lampT).y) < 0.2 }; D.off.set(key, q); }
  return q;
}

// ------------------------------------------------------------------ the bent body
// a bent copy of geometry g (kept until there is a new dent)
export function skin(D, S, g, now) {
  let K = D.skins.get(g);
  if (K && K.n === D.n) { K.at = now; return K.geo; }
  if (!g.attributes.position) return g;
  if (!K) {
    // (what belongs to bodies no longer in use goes)
    for (const [q, k] of D.skins) if (now - k.at > 8 || !q.attributes.position) { k.geo.dispose(); D.skins.delete(q); }
    const geo = new THREE.BufferGeometry(); for (const n in g.attributes) geo.setAttribute(n, g.attributes[n].clone()); geo.setIndex(g.index ? g.index.clone() : null);
    geo.userData.q = g.userData.q; if (g.groups.length) for (const q of g.groups) geo.addGroup(q.start, q.count, q.materialIndex); D.skins.set(g, (K = { geo, n: -1, at: now }));
  }
  K.n = D.n; K.at = now; bend(D, S, g, K.geo); return K.geo;
}
function bend(D, S, g, out) {
  const P = g.attributes.position.array, N = g.attributes.normal && g.attributes.normal.array, C = g.attributes.color && g.attributes.color.array, A = g.attributes.aData && g.attributes.aData.array;
  const p = out.attributes.position.array, n = N && out.attributes.normal.array, c = C && out.attributes.color.array, a = A && out.attributes.aData.array, ci = C ? g.attributes.color.itemSize : 0, c8 = C && !(C instanceof Float32Array) ? 255 : 1;
  p.set(P); if (n) n.set(N); if (c) c.set(C); if (a) a.set(A);
  const E = 0.012, ls = [], bf = D.lost & 1, br = D.lost & 2, by = 0.56;
  for (let i = 0; i < 4; i++) if (D.lamps & (1 << i)) { const L = i < 2 ? S.lampF : S.lampT; ls.push([(i & 1 ? -1 : 1) * L.x, L.y, L.z, L.w / 2 + 0.05, L.h / 2 + 0.05]); }
  for (let i = 0, k = P.length / 3; i < k; i++) {
    const i3 = i * 3, x = P[i3], y = P[i3 + 1], z = P[i3 + 2]; field(D, x, y, z, _o);
    const m = abs(_o[0]) + abs(_o[1]) + abs(_o[2]);
    if (m > 1e-4) {
      p[i3] = x + _o[0]; p[i3 + 1] = y + _o[1]; p[i3 + 2] = z + _o[2];
      if (n && m > 0.002) {
        // the normal turned with the bent sheet (the inverse transpose of how it was bent)
        field(D, x + E, y, z, _a); field(D, x, y + E, z, _b); field(D, x, y, z + E, _c);
        const a0 = 1 + (_a[0] - _o[0]) / E, a1 = (_a[1] - _o[1]) / E, a2 = (_a[2] - _o[2]) / E, b0 = (_b[0] - _o[0]) / E, b1 = 1 + (_b[1] - _o[1]) / E, b2 = (_b[2] - _o[2]) / E, c0 = (_c[0] - _o[0]) / E, c1 = (_c[1] - _o[1]) / E, c2 = 1 + (_c[2] - _o[2]) / E;
        const u = N[i3], v = N[i3 + 1], w = N[i3 + 2], X = (b1 * c2 - b2 * c1) * u + (a2 * c1 - a1 * c2) * v + (a1 * b2 - a2 * b1) * w, Y = (b2 * c0 - b0 * c2) * u + (a0 * c2 - a2 * c0) * v + (a2 * b0 - a0 * b2) * w, Z = (b0 * c1 - b1 * c0) * u + (a1 * c0 - a0 * c1) * v + (a0 * b1 - a1 * b0) * w, l = hypot(X, Y, Z);
        if (l > 1e-5) { n[i3] = X / l; n[i3 + 1] = Y / l; n[i3 + 2] = Z / l; }
      }
    }
    if (!c || ci < 3) continue;
    const j = i * ci;
    // scrapes where it was hit
    if (m > 0.03 || D.hits.length && y < 1.15) {
      let q = 0; for (const h of D.hits) { const s = (x - h.x) * h.nx + (z - h.z) * h.nz, t = abs((x - h.x) * h.nz - (z - h.z) * h.nx); if (s < 0.16 && s > -0.3 && t < h.w + h.R * 0.6 && y < h.y1 + 0.1) q = max(q, 1 - max(0, t - h.w) / (h.R * 0.6 + 0.01)); }
      // (drawn by the lacquer, paint.js: fine, along the car)
      if (a && q > 0.05 && A[i * 4 + 1] <= 0) a[i * 4 + 3] = min(1, q * (0.45 + m * 5));
    }
    // no bumper any more: the black beam behind it
    if ((bf && z > S.zMax - 0.42 || br && z < S.zMin + 0.42) && y < by && y > 0.06) { const f = sm((by - y) / 0.08); for (let e = 0; e < 3; e++) c[j + e] = c[j + e] * (1 - f) + 0.012 * c8 * f; if (a && f > 0.5) a[i * 4 + 2] = Math.round(a[i * 4 + 2]) & ~8; const s = z > 0 ? -1 : 1; p[i3 + 2] += s * 0.05 * f * sin((y - 0.06) / (by - 0.06) * PI); }
    for (const L of ls) if (abs(z - L[2]) < 0.24 && abs(x - L[0]) < L[3] && abs(y - L[1]) < L[4]) { for (let e = 0; e < 3; e++) c[j + e] *= 0.22; if (a && a[i * 4 + 1] > 0) a[i * 4 + 1] = 0; }
  }
  for (const k of ['position', 'normal', 'color', 'aData']) if (out.attributes[k]) out.attributes[k].needsUpdate = true;
  out.boundingSphere = g.boundingSphere ? g.boundingSphere.clone() : null; out.boundingBox = null;
}
// the meshes of a drivable car's rig, bent
export function bendRig(D, S, R, now) {
  const Mo = R.M; for (const [k, src] of [['ext', Mo.lv[0]], ['glass', Mo.glass], ['door', Mo.door], ['doorGl', Mo.doorGlass], ['lamps', Mo.lamps], ['tx', Mo.tx], ['doorTx', Mo.doorTx]]) if (src && R[k]) { const g = skin(D, S, src, now); if (R[k].geometry !== g) R[k].geometry = g; }
  R.doorGl.visible = !(D.glass & 8); R.bent = D;
}
export function unbendRig(R) { if (R.doorGl) R.doorGl.visible = true; R.bent = null; }
export function dropSkins(D) { if (!D) return; for (const k of D.skins.values()) k.geo.dispose(); D.skins.clear(); if (D.cr) { for (const m of D.cr) { m.removeFromParent(); m.geometry.dispose(); } D.cr = null; } }
// kept with the player's car
const r2 = (v) => Math.round(v * 100) / 100;
export function packDamage(D) { return D && D.n ? { h: D.hits.map((h) => [h.x, h.y, h.z, h.nx, h.nz, h.d, h.w, h.y1, h.R, h.L, h.k].map(r2)), e: r2(D.e), p: r2(D.pull * 10), l: D.lamps, o: D.lost, g: D.glass, t: D.toe.map(r2) } : undefined; }
export function unpackDamage(q) {
  if (!q || !Array.isArray(q.h)) return null; const D = newDamage(), F = (v, a, b) => cl(Number(v) || 0, a, b);
  for (const h of q.h.slice(0, MAXHITS)) if (Array.isArray(h) && h.length > 10) D.hits.push({ x: F(h[0], -2, 2), y: F(h[1], 0, 3), z: F(h[2], -7, 7), nx: F(h[3], -1, 1), nz: F(h[4], -1, 1), d: F(h[5], 0, 0.45), w: F(h[6], 0, 1.5), y1: F(h[7], 0, 3), R: F(h[8], 0.1, 1.2), L: F(h[9], 0.1, 1.8), k: F(h[10], 0, 60) });
  D.n = 1; D.e = F(q.e, 0, 1); D.pull = F(q.p, -0.5, 0.5) / 10; D.lamps = q.l & 15; D.lost = q.o & 3; D.glass = q.g & 15; if (Array.isArray(q.t)) for (let i = 0; i < 4; i++) D.toe[i] = F(q.t[i], -0.25, 0.25); return D;
}

// ------------------------------------------------------------------ crazed glass
let crackTex = null, crackMat = null;
function cracks() {
  if (crackMat) return crackMat;
  const W = 512, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647), cx = W * 0.36, cy = H * 0.52, arms = 22, A = [];
  x.clearRect(0, 0, W, H); const g = x.createRadialGradient(cx, cy, 2, cx, cy, 60); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = '#fff';
  for (let i = 0; i < arms; i++) { const a = (i + r() * 0.7) / arms * PI * 2, L = 70 + r() * 260, P = [[cx, cy]]; let b = a; for (let d = 10; d < L; d += 14 + r() * 16) { b += (r() - 0.5) * 0.22; const q = P[P.length - 1]; P.push([q[0] + cos(b) * (14 + d * 0.06), q[1] + sin(b) * (14 + d * 0.06)]); } A.push(P); x.beginPath(); P.forEach((q, k) => (k ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.lineWidth = 0.8 + r() * 0.9; x.globalAlpha = 0.55 + r() * 0.4; x.stroke(); }
  // rings from arm to arm
  for (let k = 1; k < 9; k++) for (let i = 0; i < arms; i++) { if (r() < 0.2 + k * 0.07) continue; const p = A[i][k], q = A[(i + 1) % arms][k]; if (!p || !q) continue; x.globalAlpha = 0.3 + r() * 0.4; x.lineWidth = 0.7; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); }
  crackTex = new THREE.CanvasTexture(cv); crackTex.anisotropy = 4; crackMat = new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, opacity: 0.8 }); return crackMat;
}
// the sheets over the panes that are cracked, bent like the car
function crackSheets(D, S, group) {
  const L = [], B = S.B; for (const [bit, end] of [[1, 'F'], [2, 'R']]) {
    if (!(D.glass & bit) || (end === 'R' && (S.D.box || S.D.bed))) continue; const nu = 9, nv = 6, p = [], u = [], ix = [], q = D.k % 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = -0.93 + 1.86 * i / nu, v = 0.05 + 0.9 * j / nv, [P] = B.pane(end, a, v, 0.007), y = P[1] - S.low; field(D, P[0], y, P[2], _o); p.push(P[0] + _o[0], y + _o[1], P[2] + _o[2]); u.push(q > 0.5 ? i / nu : 1 - i / nu, j / nv); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; ix.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix);
    const m = new THREE.Mesh(g, cracks()); m.matrixAutoUpdate = false; m.renderOrder = 4; m.frustumCulled = false; m.visible = false; group.add(m); L.push(m);
  }
  return L;
}

// ------------------------------------------------------------------ what lies about
const NB = 420;
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _col = new THREE.Color();
export class Bits {
  constructor(T) {
    this.T = T; const b = new MeshBuilder(64); M.matt(b, '#ffffff'); b.box(-0.5, 0, -0.5, 0.5, 1, 0.5); this.geo = b.toGeometry();
    // (the alpha marks what takes the colour of its instance)
    { const c = this.geo.attributes.color.array; for (let i = 3; i < c.length; i += 4) c[i] = 128; }
    const I = this.I = new THREE.InstancedMesh(this.geo, T.mats.wheel, NB); I.instanceMatrix.setUsage(THREE.DynamicDrawUsage); I.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NB * 3), 3); I.frustumCulled = false; I.count = 0; I.visible = false; I.receiveShadow = true; T.group.add(I);
    this.L = []; this.parts = []; this.shown = [];
  }
  // n small pieces from a point, thrown along (vx, vz); kind 'glass', 'amber', 'red', 'black' or a colour [r, g, b]
  spray(x, y, z, vx, vz, n, kind) {
    const C = { glass: [0.3, 0.35, 0.37], red: [0.3, 0.012, 0.012], black: [0.02, 0.02, 0.022] }[kind] || kind;
    for (let i = 0; i < n; i++) {
      if (this.L.length >= NB) this.L.shift(); const s = 0.007 + random() * random() * (kind === 'glass' ? 0.024 : 0.055), a = random() * PI * 2, v = random() * 2.6, k = 0.75 + random() * 0.5;
      this.L.push({ x: x + (random() - 0.5) * 0.3, y: y + (random() - 0.5) * 0.15, z: z + (random() - 0.5) * 0.3, vx: vx * (0.3 + random() * 0.8) + sin(a) * v, vy: 0.6 + random() * 2.6, vz: vz * (0.3 + random() * 0.8) + cos(a) * v, rx: random() * 6, ry: random() * 6, wx: (random() - 0.5) * 24, wy: (random() - 0.5) * 24, sx: s * (0.6 + random()), sy: kind === 'glass' ? 0.005 : 0.006 + random() * 0.012, sz: s * (0.6 + random()), c: [C[0] * k, C[1] * k, C[2] * k], t: 0, still: false, g: null });
    }
    this.dirty = true;
  }
  // a bumper (end 1 front, -1 rear) of a car in its colour, thrown off
  bumper(S, col, m, end, vx, vz) {
    const b = new MeshBuilder(400), n = 10, w = S.hw * 0.94, h = 0.26, P = (i, t, y) => { const u = -1 + 2 * i / n, a = abs(u); return [u * (w - t), y * h, -(a ** 4) * 0.34 - a * a * 0.07 - t]; };
    M.gloss(b, col); for (let i = 0; i < n; i++) { for (const [y0, y1, t0, t1] of [[0, 0.45, 0.02, 0], [0.45, 1, 0, 0.035]]) { const A = P(i, t0, y0), B = P(i + 1, t0, y0), C = P(i + 1, t1, y1), Q = P(i, t1, y1); b.quad(...A, ...B, ...C, ...Q); } }
    M.matt(b, TRIM); for (let i = 0; i < n; i++) { const A = P(i, 0.05, 0), B = P(i + 1, 0.05, 0), C = P(i + 1, 0.06, 1), Q = P(i, 0.06, 1), a = P(i, 0.02, 0), c = P(i + 1, 0.02, 0), d = P(i + 1, 0.035, 1), e = P(i, 0.035, 1); b.quad(...B, ...A, ...Q, ...C); b.quad(...c, ...a, ...A, ...B); b.quad(...e, ...d, ...C, ...Q); }
    M.gloss(b, GLASSC); { const y0 = 0.1, y1 = 0.34; for (let i = 3; i < n - 3; i++) { const A = P(i, 0.012, y0), B = P(i + 1, 0.012, y0), C = P(i + 1, -0.004, y1), Q = P(i, -0.004, y1); for (const q of [A, B, C, Q]) q[2] += 0.006; b.quad(...A, ...B, ...C, ...Q); } }
    const g = b.toGeometry(), T = this.T, me = T.mesh(g, T.mats.ext, T.group, { cast: true, recv: true }), e = m.elements;
    _p.set(0, 0.3, end > 0 ? S.zMax + 0.05 : S.zMin - 0.05).applyMatrix4(m); const yaw = Math.atan2(e[8], e[10]) + (end > 0 ? 0 : PI), a = random() < 0.5 ? -1 : 1;
    this.parts.push({ me, x: _p.x, y: _p.y, z: _p.z, vx: vx * 0.75 + (random() - 0.5) * 1.6, vy: 1.1 + random(), vz: vz * 0.75 + (random() - 0.5) * 1.6, yaw, wy: (random() - 0.5) * 3.4, pit: 0, pw: a * (1.5 + random() * 2.2), to: random() < 0.7 ? -PI / 2 : 0, t: 0, still: false, lift: 0.02 }); if (this.parts.length > 8) this.off(0);
  }
  off(i) { const P = this.parts[i]; P.me.removeFromParent(); P.me.geometry.dispose(); this.parts.splice(i, 1); }
  update(dt, cx, cz) {
    const col = this.T.col, floor = (o) => { const g = col.groundAt(o.x, o.z, o.y + 0.35); return isFinite(g) ? g : o.y - 1; };
    for (let i = this.L.length - 1; i >= 0; i--) {
      const o = this.L[i]; o.t += dt; if (o.t > 150 || abs(o.x - cx) + abs(o.z - cz) > 170) { this.L.splice(i, 1); this.dirty = true; continue; } if (o.still) continue; this.dirty = true;
      o.vy -= 9.81 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.rx += o.wx * dt; o.ry += o.wy * dt; const g = floor(o);
      if (o.y < g) { o.y = g; o.vy = -o.vy * 0.28; const k = 0.62; o.vx *= k; o.vz *= k; o.wx *= 0.4; o.wy *= 0.5; if (abs(o.vy) < 0.5 && hypot(o.vx, o.vz) < 0.5) { o.still = true; o.rx = 0; } }
    }
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const o = this.parts[i]; o.t += dt; if (o.t > 240 || abs(o.x - cx) + abs(o.z - cz) > 190) { this.off(i); continue; } if (o.still) continue;
      o.vy -= 9.81 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.yaw += o.wy * dt; o.pit += o.pw * dt; const g = floor(o) + 0.015;
      if (o.y < g) { o.y = g; if (o.vy < -1) o.vy *= -0.2; else o.vy = 0; const v = hypot(o.vx, o.vz), k = max(0, 1 - 5.5 * dt / max(v, 0.01)); o.vx *= k; o.vz *= k; o.wy *= Math.exp(-3 * dt); o.pw *= Math.exp(-9 * dt); o.pit += (o.to - o.pit) * min(1, dt * 9); if (v < 0.1 && abs(o.pit - o.to) < 0.02) o.still = true; }
      o.me.matrix.makeRotationFromEuler(_e.set(o.pit, o.yaw, 0, 'YXZ')).setPosition(o.x, o.y + (o.to ? 0.1 * abs(sin(o.pit)) : 0), o.z); o.me.matrixWorldNeedsUpdate = true;
    }
    if (!this.dirty) return; this.dirty = false; const I = this.I; let n = 0;
    for (const o of this.L) { _m.compose(_p.set(o.x, o.y + 0.002, o.z), _q.setFromEuler(_e.set(o.rx, o.ry, 0)), _s.set(o.sx, o.sy, o.sz)); I.setMatrixAt(n, _m); I.setColorAt(n++, _col.setRGB(o.c[0], o.c[1], o.c[2])); }
    I.count = n; I.visible = n > 0; I.instanceMatrix.needsUpdate = I.instanceColor.needsUpdate = true;
  }
  // the crazed panes of a car near by
  panes(D, S, m, day) {
    if (!D.glass) return; if (!D.cr || D.crn !== D.n) { if (D.cr) for (const q of D.cr) { q.removeFromParent(); q.geometry.dispose(); } D.cr = crackSheets(D, S, this.T.group); D.crn = D.n; } const l = 0.1 + 0.75 * day; cracks().color.setRGB(l, l, l);
    for (const q of D.cr) { q.matrix.copy(m); q.matrixWorldNeedsUpdate = true; q.visible = true; this.shown.push(q); }
  }
  frame() { for (const q of this.shown) q.visible = false; this.shown.length = 0; }
}
