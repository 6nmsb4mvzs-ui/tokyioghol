// The parks' ground as meshes, and their open water: ponds with shallow edges, streams that
// run, falls and fountains.
import { FOUNT } from './build.js';
import * as THREE from 'three';
import { L } from '../../gfx/textures.js';
import { F_GROUND } from '../../gfx/builder.js';
import { makeCityMaterial, U } from '../../gfx/materials.js';

export function groundMeshes(P) {
  const M = P.map, T = M.pictures(), tex = (d) => { const t = new THREE.DataTexture(d, T.w, T.h, THREE.RGBAFormat, THREE.UnsignedByteType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  const mat = makeCityMaterial(false, { park: { a: tex(T.a), b: tex(T.b), rect: new THREE.Vector4(M.x0, M.z0, M.x1 - M.x0, M.z1 - M.z0) } });
  const out = [];
  M.tiles((q) => {
    const n = q.pos.length / 3, g = new THREE.BufferGeometry(), col = new Uint8Array(n * 4).fill(255), dat = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { dat[i * 4] = L.GRASS; dat[i * 4 + 2] = F_GROUND; }
    g.setAttribute('position', new THREE.Float32BufferAttribute(q.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(q.uv, 2));
    g.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('aData', new THREE.BufferAttribute(dat, 4)); g.setIndex(q.idx);
    out.push([q.x + ',' + q.z, g]);
  });
  return { mat, tiles: out };
}

// aW: depth of the water, foam (1 a fall, 2 a jet of a fountain), way along the stream (-1: still), across it
export function makeParkWater(base) {
  const uniforms = { ...U, uReflP: U.uReflP, uDeep: base.uDeep, uSunDirW: base.uSunDirW, uSunColW: base.uSunColW, uSkyCol: base.uSkyCol };
  return new THREE.ShaderMaterial({
    uniforms, side: THREE.DoubleSide, forceSinglePass: true, transparent: true, depthWrite: false,
    vertexShader: /* glsl */`
      attribute vec4 aW; varying vec3 vW; varying vec4 vR; varying vec4 vA; uniform mat4 uReflMat;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vA = aW; vR = uReflMat * w; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uRefl; uniform float uReflOn; uniform float uTime; uniform float uRain; uniform float uNight; uniform float uWind;
      uniform vec3 uFogColor; uniform float uFogDensity; uniform vec3 uDeep; uniform vec3 uSunDirW; uniform vec3 uSunColW; uniform vec3 uSkyCol; uniform float uSnow; uniform float uReflP;
      varying vec3 vW; varying vec4 vR; varying vec4 vA;
      float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h12(i), h12(i+vec2(1,0)), f.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), f.x), f.y); }
      float still(vec2 p) { float t = uTime; return (vn(p * 0.6 + vec2(t * 0.16, t * 0.07)) * 0.5 + vn(p * 1.7 - vec2(t * 0.14, -t * 0.19)) * 0.32 + vn(p * 4.1 + vec2(t * 0.35, t * 0.26)) * 0.18) * (0.35 + 0.65 * uWind); }
      float run(vec2 q) { float t = uTime; return vn(vec2(q.x * 0.9 - t * 1.1, q.y * 2.2)) * 0.5 + vn(vec2(q.x * 2.6 - t * 2.3, q.y * 5.0 + 3.0)) * 0.34 + vn(vec2(q.x * 6.0 - t * 4.0, q.y * 11.0)) * 0.16; }
      float rings(vec2 p) { vec2 c = floor(p), f = fract(p) - 0.5; float s = 0.0; for (int k = 0; k < 2; k++) { float ph = fract(uTime * 0.9 + h12(c + float(k) * 7.1)); vec2 o = vec2(h12(c + 1.3 + float(k)), h12(c + 2.7 + float(k))) - 0.5; float d = length(f - o * 0.6); s += sin(clamp((d - ph * 0.5) * 40.0, -3.1416, 3.1416)) * (1.0 - ph) * smoothstep(0.5, 0.0, d); } return s; }
      void main() {
        vec2 p = vW.xz; vec3 V = normalize(cameraPosition - vW); float d = length(cameraPosition - vW), day = 1.0 - uNight; vec3 sky = uSkyCol; float lit = dot(sky, vec3(0.3, 0.5, 0.2));
        vec3 col; float a;
        if (vA.y > 1.5) {
          // the jets of a fountain: broken threads of water, bright against the sky
          float s = vn(vec2(vA.w * 9.0, vA.z * 7.0 - uTime * 9.0)) * 0.6 + vn(vec2(vA.w * 23.0, vA.z * 17.0 - uTime * 15.0)) * 0.4, e = 1.0 - abs(vA.w * 2.0 - 1.0);
          a = smoothstep(0.32, 0.72, s + e * 0.25) * smoothstep(0.0, 0.4, e) * 0.62; col = mix(sky, vec3(1.0), 0.35) * (0.75 + 0.3 * day) + vec3(0.32, 0.27, 0.2) * uNight * 0.7;
        } else {
          float e = 0.07, flow = step(0.0, vA.z); vec3 n; float h0;
          if (flow > 0.5) { vec2 q = vec2(vA.z, vA.w); h0 = run(q); vec2 g = vec2(run(q + vec2(e, 0.0)) - h0, run(q + vec2(0.0, e)) - h0);
            // which way the stream runs here, from how its measures change over the screen
            vec2 dx = dFdx(p), dy = dFdy(p), qx = dFdx(q), qy = dFdy(q); float dt = dx.x * dy.y - dx.y * dy.x; dt = abs(dt) < 1e-8 ? 1e-8 : dt;
            vec2 gu = vec2(qx.x * dy.y - qy.x * dx.y, qy.x * dx.x - qx.x * dy.x) / dt, gv = vec2(qx.y * dy.y - qy.y * dx.y, qy.y * dx.x - qx.y * dy.x) / dt; gu /= max(1.0, length(gu)); gv /= max(1.0, length(gv));
            vec2 gw = gu * g.x + gv * g.y; n = normalize(vec3(-gw.x, e * 3.2, -gw.y)); }
          else { h0 = still(p); n = normalize(vec3(h0 - still(p + vec2(e, 0.0)), e * 2.1, h0 - still(p + vec2(0.0, e)))); }
          if (uRain > 0.01) { float r1 = rings(p * 1.9), r2 = rings(p * 1.9 + vec2(0.012, 0.0)), r3 = rings(p * 1.9 + vec2(0.0, 0.012)); n = normalize(n + vec3(r1 - r2, 0.0, r1 - r3) * 2.4 * uRain); }
          // ripples smaller than a dot of the screen level out
          n = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.82 * smoothstep(4.0, 55.0, d)));
          float fall = clamp(vA.y, 0.0, 1.0), ndv = clamp(dot(n, V), 0.0, 1.0), fres = 0.03 + 0.97 * pow(1.0 - ndv, 5.0), dep = max(vA.x, 0.0);
          // the sky high up, the trees round the shore low down; close by the true picture of them
          vec3 R = reflect(-V, n); float up = R.y + 0.035 * (vn(R.xz / max(0.05, length(R.xz)) * 9.0) - 0.5) * 2.0; vec3 refl = mix(vec3(0.075, 0.095, 0.045) * lit * 1.5 + uFogColor * 0.12, sky, smoothstep(0.10, 0.22, up)); if (uReflP > 0.01) { vec4 rc = vR; rc.xy += n.xz * 0.055 * rc.w; refl = mix(refl, texture2DProj(uRefl, rc).rgb, uReflP); }
          // clear at the edge, green and brown with depth
          vec3 body = mix(vec3(0.085, 0.115, 0.055), vec3(0.025, 0.06, 0.045), smoothstep(0.05, 0.6, dep)) * lit * 1.15;
          float ba = (1.0 - exp(-dep * 5.5)) * 0.95, f2 = min(1.0, fres * 1.1 + 0.05);
          col = mix(body, refl, f2); a = max(ba, f2) * smoothstep(0.0, 0.035, dep + 0.012 * h0);
          vec3 H = normalize(uSunDirW + V); col += uSunColW * pow(max(dot(n, H), 0.0), 260.0) * 2.0 * (1.0 - 0.7 * smoothstep(10.0, 60.0, d)) * step(0.0, uSunDirW.y);
          // white water: on a fall all over, on a stream where it is shallow
          float fo = flow * smoothstep(0.62, 0.8, h0 + 0.22 * (1.0 - smoothstep(0.0, 0.16, dep))) * 0.35;
          if (fall > 0.01) { float s = vn(vec2(vA.w * 14.0, vA.z * 2.4 - uTime * 4.2)) * 0.55 + vn(vec2(vA.w * 37.0, vA.z * 5.0 - uTime * 7.0)) * 0.45; fo = mix(fo, smoothstep(0.22, 0.66, s) * 0.9, fall); a = mix(a, 0.35 + 0.6 * s, fall); }
          col = mix(col, vec3(0.92, 0.95, 0.96) * (lit * 1.05 + 0.02), fo); a = max(a, fo);
        }
        float fog = 1.0 - exp(-uFogDensity * uFogDensity * d * d); col = mix(col, uFogColor, fog);
        gl_FragColor = vec4(col, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

class WaterBuilder {
  constructor() { this.p = []; this.w = []; this.i = []; }
  v(x, y, z, a, b, c, d) { this.p.push(x, y, z); this.w.push(a, b, c, d); return this.p.length / 3 - 1; }
  q(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(this.w, 4)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}
function pondSurface(W, M, p) {
  const st = 1, b = p.box, nx = Math.ceil((b[2] - b[0] + 4) / st), nz = Math.ceil((b[3] - b[1] + 4) / st), id = new Map(), x0 = b[0] - 2, z0 = b[1] - 2;
  const dep = (i, j) => p.water - M.y(x0 + i * st, z0 + j * st), near = (i, j) => p.sd(x0 + i * st, z0 + j * st) < 2.6;
  const v = (i, j) => { const k = j * 4096 + i; let q = id.get(k); if (q === undefined) { q = W.v(x0 + i * st, p.water, z0 + j * st, Math.max(-0.5, dep(i, j)), 0, -1, 0); id.set(k, q); } return q; };
  // whole squares of 4 in the open, single ones along the shore
  for (let j = 0; j < nz; j += 4) for (let i = 0; i < nx; i += 4) {
    let all = true, any = false; for (let a = 0; a <= 4; a++) for (let c = 0; c <= 4; c++) { const w = near(i + a, j + c) && dep(i + a, j + c) > 0; all = all && w && dep(i + a, j + c) > 0.5; any = any || w; }
    if (!any) continue;
    if (all) { W.q(v(i, j), v(i, j + 4), v(i + 4, j + 4), v(i + 4, j)); continue; }
    for (let a = 0; a < 4; a++) for (let c = 0; c < 4; c++) { const I = i + a, J = j + c; if ([[0, 0], [1, 0], [1, 1], [0, 1]].some(([u, w]) => near(I + u, J + w) && dep(I + u, J + w) > 0)) W.q(v(I, J), v(I, J + 1), v(I + 1, J + 1), v(I + 1, J)); }
  }
}
function streamSurface(W, M, s, next) {
  const P = s.pts, n = P.length, C = [-1, -0.55, 0, 0.55, 1]; let len = 0, prev = null;
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, hw = s.w / 2 + 0.55; if (i) len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    const steep = i < n - 1 ? (P[i][2] - P[i + 1][2]) / 0.8 : 0;
    const row = C.map((c) => { const x = P[i][0] + nx * hw * c, z = P[i][1] + nz * hw * c; return W.v(x, P[i][2], z, P[i][2] - M.y(x, z), Math.max(0, Math.min(0.75, (steep - 0.08) * 2.2)), len, c * hw); });
    if (prev) for (let k = 0; k < 4; k++) W.q(prev[k], prev[k + 1], row[k + 1], row[k]); prev = row;
  }
}
// falling water between two stretches of a stream: over the lip, down in a curve, into foam
export function fallSurface(W, f) {
  const c = Math.cos(f.yaw), s = Math.sin(f.yaw), h = f.y0 - f.y1, at = (x, y, z, d, fo, u) => W.v(f.x + x * c + z * s, y, f.z - x * s + z * c, d, fo, u, x), N = 9, g = (f.gap || 1.4) / 2;
  let prev = null;
  for (let i = 0; i <= N; i++) { const t = i / N, z = -g - 0.1 + t * (g * 2 - 0.1), y = f.y0 - h * Math.pow(Math.max(0, (t - 0.22) / 0.78), 1.75) + (i === N ? -0.03 : 0.0); const row = [-1, -0.5, 0, 0.5, 1].map((k) => at(k * f.w * 0.5, y, z, 0.3, i < 2 ? 0.25 : 1, t * h * 2.2)); if (prev) for (let k = 0; k < 4; k++) W.q(prev[k], prev[k + 1], row[k + 1], row[k]); prev = row; }
  // the churned water at its foot
  const r0 = [], M = 12; const m = at(0, f.y1 + 0.02, g + 0.25, 0.3, 0.85, 0); for (let i = 0; i < M; i++) { const a = i / M * Math.PI * 2; r0.push(at(Math.cos(a) * f.w * 0.62, f.y1 + 0.015, g + 0.3 + Math.sin(a) * 0.85, 0.2, 0, i)); } for (let i = 0; i < M; i++) W.i.push(m, r0[i], r0[(i + 1) % M]);
}
// a ribbon of spray along a thrown path: from (x, y, z), out (dx, dz) per second, up vy, down to y1
export function jet(W, x, y, z, dx, dz, vy, y1, w0, w1, ph = 0) {
  const T = (vy + Math.sqrt(vy * vy + 19.6 * Math.max(0, y - y1))) / 9.8, N = 9, l = Math.hypot(dx, dz) || 1; let A = null, B = null;
  for (let i = 0; i <= N; i++) {
    const t = T * i / N, X = x + dx * t, Y = Math.max(y1, y + vy * t - 4.9 * t * t), Z = z + dz * t, w = (w0 + (w1 - w0) * i / N) / 2, sx = -dz / l * w, sz = dx / l * w;
    const a = [W.v(X - sx, Y, Z - sz, 0.2, 2, t * 2 + ph, 0), W.v(X + sx, Y, Z + sz, 0.2, 2, t * 2 + ph, 1)], b = [W.v(X, Y - w, Z, 0.2, 2, t * 2 + ph + 3, 0), W.v(X, Y + w, Z, 0.2, 2, t * 2 + ph + 3, 1)];
    if (A) { W.q(A[0], A[1], a[1], a[0]); W.q(B[0], B[1], b[1], b[0]); } A = a; B = b;
  }
}
// a round sheet of still water in a basin
export function basin(W, x, y, z, R, depth = 0.4) { const m = W.v(x, y, z, depth, 0, -1, 0), r = []; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; r.push(W.v(x + Math.cos(a) * R, y, z + Math.sin(a) * R, depth, 0, -1, 0)); } for (let i = 0; i < 28; i++) W.i.push(m, r[(i + 1) % 28], r[i]); }
// water running over the lip of a bowl, all round
export function veil(W, x, y0, z, R0, y1, R1, n = 28) { let p = null, q0 = null; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), g = i % 2 ? 0.02 : 0, r = [W.v(x + c * R0, y0, z + s * R0, 0.2, 2, 0, (i * 0.31) % 1 * 0.6 + 0.2), W.v(x + c * (R0 + (R1 - R0) * 0.6 + g), (y0 + y1) / 2 + (y0 - y1) * 0.08, z + s * (R0 + (R1 - R0) * 0.6 + g), 0.2, 2, (y0 - y1) * 0.6, (i * 0.31) % 1 * 0.6 + 0.2), W.v(x + c * R1, y1, z + s * R1, 0.2, 2, (y0 - y1) * 1.2, (i * 0.31) % 1 * 0.6 + 0.2)]; if (p) { W.q(p[0], p[1], r[1], r[0]); W.q(p[1], p[2], r[2], r[1]); } p = r; q0 = q0 || r; } }

// all the open water of the parks, one mesh per park; o: { group, base (the river's uniforms) }
// the water of a fountain: basin, bowls that run over, jets round the rim and one at the top
function fountainWater(W, it, y) {
  const F = FOUNT(it), { x, z, R } = it, wl = y + F.h - 0.05; basin(W, x, wl, z, R - 0.01, 0.4); let up = null;
  F.bowls.forEach(([r, h], i) => { const Y = y + h - 0.015; basin(W, x, Y, z, r * 0.97, 0.12); veil(W, x, Y + 0.012, z, r * 1.0, i ? y + F.bowls[0][1] : wl, r * 1.1 + 0.06); up = Y; }); void up;
  const T = y + F.top, top = F.bowls[F.bowls.length - 1][1] + y; if (!it.figure) for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; jet(W, x, T, z, Math.cos(a) * 0.35, Math.sin(a) * 0.35, it.small ? 1.5 : 2.6, top, 0.02, 0.05, k * 0.17); }
  const n = it.small ? 6 : 12, v = it.small ? 2.0 : 3.6, t = 2 * v / 9.81, reach = R - 0.35 - F.bowls[0][0] * 1.05; for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = R - 0.3; jet(W, x + c * q, wl, z + s * q, -c * reach / t, -s * reach / t, v, wl, 0.018, 0.06, k * 0.13); }
}
export function buildParkWater(city, scene, baseMat) {
  if (!city.parks) return null;
  const mat = makeParkWater(baseMat.uniforms), meshes = [];
  for (const P of city.parks) {
    const W = new WaterBuilder(), M = P.map;
    for (const p of M.ponds) if (!p.walled) pondSurface(W, M, p);
    M.streams.forEach((s) => streamSurface(W, M, s));
    for (const it of P.items) if (it.k === 'fall') fallSurface(W, it);
    for (const it of P.items) if (it.k === 'fountain') fountainWater(W, it, M.y(it.x, it.z));
    if (!W.i.length) continue; const m = new THREE.Mesh(W.geo(), mat); m.renderOrder = 1; m.matrixAutoUpdate = false; m.name = 'parkwater'; scene.add(m); meshes.push(m);
  }
  return { mat, meshes };
}
