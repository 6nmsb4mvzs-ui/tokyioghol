// The perception layer: how the substances (subs/) change what the player sees, without ever
// changing the world itself.
//
//  - The view: the colour grade pass doubles as the perception pass (no extra full-screen
//    pass): colour and hue, contrast, chromatic and prismatic splits, warping, breathing,
//    dripping, swirling, a kaleidoscope round the edges, blur, tunnel vision, double images,
//    sharpening, jitter, patterns (fractal folds, organic cells, moire), coloured edges, odd
//    responses to bright light, a pulse, and visual trails. While sober a single uniform
//    switch skips all of it.
//  - Trails need the last frames: a half-resolution history target, made when trails start
//    and released a few seconds after they stop.
//  - The world: shared uniforms the city's materials read (materials.js, GLSL_PERC_*): neon
//    and window light hue and brightness, halo size, building colours, distant geometry
//    breathing, light pulses, stronger wet reflections. Fog colour and density, the bloom and
//    the camera (field of view, a lagging, swaying, rolling view) are changed too.
//
// Everything is applied in begin(), just before the frame is culled and rendered, and put back
// in end(), right after: the game's logic, the audio listener, the save and the next frame
// always see the real camera, fog, bloom and uniforms.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { U } from './materials.js';

// ------------------------------------------------------------------ the grade + perception shader
export const GRADE_UNIFORMS = () => ({
  tDiffuse: { value: null },
  uTime: { value: 0 },
  uVignette: { value: 0.22 },
  uGrain: { value: 0.05 },
  uSat: { value: 1 }, uOld: { value: new THREE.Vector3(1, 1, 1) }, uLift: { value: new THREE.Vector3() },
  uCA: { value: 0.0006 },
  uTint: { value: new THREE.Vector3(1, 1, 1) },
  uWetLens: { value: 0 },
  // perception (neutral values)
  uPOn: { value: 0 },
  uRes: { value: new THREE.Vector2(1280, 720) },
  tHist: { value: null },
  uTrails: { value: 0 }, uTrailAmt: { value: 0 },
  uPHue: { value: 0 }, uPHueAmp: { value: 0 }, uPHuePh: { value: 0 }, uPHueSpace: { value: 0.5 },
  uPSat: { value: 1 }, uPContrast: { value: 0 }, uPBright: { value: 0 }, uPWarm: { value: 0 },
  uPTint: { value: new THREE.Vector3(1, 1, 1) }, uPTintAmt: { value: 0 },
  uPCA: { value: 0 }, uPPrism: { value: 0 }, uPPrismPh: { value: 0 },
  uPWarp: { value: 0 }, uPWarpScale: { value: 6 }, uPBreathe: { value: 0 }, uPDrip: { value: 0 }, uPSwirl: { value: 0 },
  uPKaleido: { value: 0 }, uPKSeg: { value: 6 }, uPRipple: { value: 0 },
  uPBlur: { value: 0 }, uPTunnel: { value: 0 }, uPGhost: { value: 0 }, uPGhostOff: { value: 0.012 },
  uPSharpen: { value: 0 }, uPJitter: { value: 0 }, uPFractal: { value: 0 }, uPCells: { value: 0 }, uPMoire: { value: 0 }, uPEdge: { value: 0 },
  uPLight: { value: 0 }, uPPulse: { value: 0 }, uPVig: { value: 0 }, uPGrain: { value: 0 },
});

export const GRADE_VERT = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

export const GRADE_FRAG = /* glsl */`
  uniform sampler2D tDiffuse; uniform float uTime; uniform float uVignette; uniform float uGrain; uniform float uSat; uniform vec3 uOld; uniform vec3 uLift; uniform float uCA; uniform vec3 uTint;
  uniform float uPOn; uniform vec2 uRes; uniform sampler2D tHist; uniform float uTrails; uniform float uTrailAmt;
  uniform float uPHue; uniform float uPHueAmp; uniform float uPHuePh; uniform float uPHueSpace;
  uniform float uPSat; uniform float uPContrast; uniform float uPBright; uniform float uPWarm; uniform vec3 uPTint; uniform float uPTintAmt;
  uniform float uPCA; uniform float uPPrism; uniform float uPPrismPh;
  uniform float uPWarp; uniform float uPWarpScale; uniform float uPBreathe; uniform float uPDrip; uniform float uPSwirl;
  uniform float uPKaleido; uniform float uPKSeg; uniform float uPRipple;
  uniform float uPBlur; uniform float uPTunnel; uniform float uPGhost; uniform float uPGhostOff;
  uniform float uPSharpen; uniform float uPJitter; uniform float uPFractal; uniform float uPCells; uniform float uPMoire; uniform float uPEdge;
  uniform float uPLight; uniform float uPPulse; uniform float uPVig; uniform float uPGrain;
  varying vec2 vUv;
  const vec3 LUM = vec3(0.2126, 0.7152, 0.0722);
  float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h12(i), h12(i + vec2(1.0, 0.0)), f.x), mix(h12(i + vec2(0.0, 1.0)), h12(i + vec2(1.0, 1.0)), f.x), f.y); }
  vec3 hueRot(vec3 c, float a) {
    float cs = cos(a), sn = sin(a);
    vec3 q = vec3(dot(c, vec3(0.299, 0.587, 0.114)), dot(c, vec3(0.596, -0.274, -0.322)), dot(c, vec3(0.211, -0.523, 0.312)));
    q.yz = vec2(q.y * cs - q.z * sn, q.y * sn + q.z * cs);
    return vec3(dot(q, vec3(1.0, 0.956, 0.621)), dot(q, vec3(1.0, -0.272, -0.647)), dot(q, vec3(1.0, -1.106, 1.703)));
  }
  vec3 rainbow(float t) { return 0.5 + 0.5 * cos(6.2832 * (t + vec3(0.0, 0.33, 0.67))); }
  vec3 tap(vec2 u) { return texture2D(tDiffuse, clamp(u, vec2(0.001), vec2(0.999))).rgb; }

  // where this pixel looks in the frame: the geometric distortions
  vec2 lookup(vec2 uv, out float r) {
    float asp = uRes.x / uRes.y;
    vec2 c = (uv - 0.5) * vec2(asp, 1.0);
    r = length(c);
    // the whole view swelling and settling, like breathing
    if (uPBreathe > 0.0) c *= 1.0 - uPBreathe * 0.022 * sin(uTime * 0.55 + r * 2.5);
    // a slow twist round the middle
    if (uPSwirl > 0.0) { float a = uPSwirl * 0.45 * sin(uTime * 0.23) * smoothstep(0.9, 0.0, r); float cs = cos(a), sn = sin(a); c = vec2(c.x * cs - c.y * sn, c.x * sn + c.y * cs); }
    // kaleidoscope: mirrored segments, only toward the edges so the middle stays readable
    if (uPKaleido > 0.0) {
      float k = uPKaleido * smoothstep(0.14, 0.55, r);
      float seg = 6.2832 / uPKSeg;
      float a = atan(c.y, c.x) + uTime * 0.03;
      float am = abs(mod(a, seg) - seg * 0.5) - uTime * 0.03;
      c = mix(c, vec2(cos(am), sin(am)) * r, k);
    }
    // rings running out from the middle (sounds)
    if (uPRipple > 0.0 && r > 0.001) c += (c / r) * uPRipple * 0.005 * sin(r * 38.0 - uTime * 7.0) * smoothstep(0.0, 0.2, r);
    vec2 u = c / vec2(asp, 1.0) + 0.5;
    // liquid waves
    if (uPWarp > 0.0) {
      float s = uPWarpScale;
      u += uPWarp * 0.008 * vec2(sin(u.y * s + uTime * 0.9) + 0.5 * sin(u.y * s * 2.3 - uTime * 1.3 + u.x * 4.0),
                                 cos(u.x * s * 1.2 + uTime * 0.7) + 0.5 * cos(u.x * s * 2.1 + uTime * 1.1 + u.y * 3.0));
    }
    // dripping: columns of the picture sliding down and back
    if (uPDrip > 0.0) { float n = vn(vec2(u.x * 14.0, uTime * 0.12)); u.y += uPDrip * 0.028 * n * n * (0.6 + 0.4 * sin(uTime * 0.3 + u.x * 9.0)); }
    // jitter: the picture never quite holds still
    if (uPJitter > 0.0) { float f = floor(uTime * 20.0); u += (vec2(h12(vec2(f, 1.3)), h12(vec2(f, 7.1))) - 0.5) * uPJitter * 0.0035; }
    return u;
  }

  // patterns on the surfaces (0..~1)
  float patterns(vec2 q) {
    float pat = 0.0;
    if (uPFractal > 0.0) {
      float t = uTime * 0.04, cs = cos(t), sn = sin(t);
      vec2 z = vec2(q.x * cs - q.y * sn, q.x * sn + q.y * cs) * 2.2;
      float acc = 0.0;
      for (int i = 0; i < 6; i++) { z = abs(z) / max(dot(z, z), 0.002) - vec2(0.92 + 0.06 * sin(uTime * 0.11), 0.62 + 0.06 * cos(uTime * 0.07)); acc += exp(-abs(length(z) - 1.0) * 3.0); }
      pat += uPFractal * acc / 6.0;
    }
    if (uPCells > 0.0) {
      vec2 g = q * 6.0 + vec2(0.0, uTime * 0.04);
      vec2 ip = floor(g), fp = fract(g);
      float d1 = 8.0, d2 = 8.0;
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        vec2 o = vec2(float(i), float(j));
        vec2 pt = vec2(h12(ip + o), h12(ip + o + 17.3));
        pt = 0.5 + 0.45 * sin(uTime * 0.35 + 6.2832 * pt);
        float d = length(o + pt - fp);
        if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
      }
      pat += uPCells * ((1.0 - smoothstep(0.0, 0.1, d2 - d1)) * 0.8 + 0.25 * (1.0 - d1));
    }
    if (uPMoire > 0.0) {
      float a1 = uTime * 0.05, a2 = -uTime * 0.04 + 0.1;
      pat += uPMoire * 0.8 * (0.5 + 0.5 * sin(dot(q, vec2(cos(a1), sin(a1))) * 90.0) * sin(dot(q, vec2(cos(a2), sin(a2))) * 92.0));
    }
    return pat;
  }

  void main() {
    vec3 col;
    vec2 c = vUv - 0.5;
    float r2 = dot(c, c);
    if (uPOn < 0.5) {
      // sober: the plain grade
      vec2 off = c * uCA * (1.0 + r2 * 4.0);
      col.r = texture2D(tDiffuse, vUv + off).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - off).b;
    } else {
      float rr;
      vec2 u = clamp(lookup(vUv, rr), vec2(0.001), vec2(0.999));
      vec2 cu = u - 0.5;
      vec2 off = cu * (uCA + uPCA) * (1.0 + r2 * 4.0);
      vec2 po = uPPrism > 0.0 ? vec2(cos(uPPrismPh), sin(uPPrismPh)) * uPPrism * 0.004 : vec2(0.0);
      col.r = tap(u + off + po).r;
      col.g = tap(u).g;
      col.b = tap(u - off - po).b;
      // blur: a ring of taps, wider toward the edges with tunnel vision
      float bl = uPBlur + uPTunnel * smoothstep(0.03, 0.3, r2) * 1.6;
      if (bl > 0.01) {
        vec3 acc = col; float rad = bl * 0.007;
        for (int i = 0; i < 8; i++) {
          float a = float(i) * 0.785398 + 0.3, k = mod(float(i), 2.0) < 0.5 ? 1.0 : 0.55;
          acc += tap(u + vec2(cos(a) * uRes.y / uRes.x, sin(a)) * rad * k);
        }
        col = mix(col, acc / 9.0, clamp(bl * 1.5, 0.0, 1.0));
      }
      // a second, drifting image over the first
      if (uPGhost > 0.0) {
        vec2 go = uPGhostOff * vec2(sin(uTime * 0.41), 0.6 * cos(uTime * 0.29));
        col = mix(col, tap(u + go), uPGhost * 0.5);
      }
      // sharpening and coloured outlines from a cross of taps
      if (uPSharpen + uPEdge > 0.0) {
        vec2 px = 1.5 / uRes;
        vec3 a = tap(u + vec2(px.x, 0.0)), b = tap(u - vec2(px.x, 0.0)), cc = tap(u + vec2(0.0, px.y)), d = tap(u - vec2(0.0, px.y));
        col += (col - (a + b + cc + d) * 0.25) * uPSharpen * 1.6;
        float e = length(vec2(dot(a - b, vec3(0.333)), dot(cc - d, vec3(0.333))));
        // outlines take the brightness of what they outline: dark streets do not turn grey
        float el = dot(col, LUM);
        col += rainbow(uTime * 0.11 + rr * 1.5) * smoothstep(0.04, 0.3, e) * uPEdge * 0.7 * (0.12 + min(el, 1.0));
      }
      col = max(col, 0.0);
      float l = dot(col, LUM);
      vec2 q = c * vec2(uRes.x / uRes.y, 1.0);
      float pat = patterns(q);
      float mid = smoothstep(0.02, 0.15, l) * (1.0 - smoothstep(0.8, 3.0, l));
      // hue: a turn, a slow swing across the view; patterns and bright lights push it further
      float ha = uPHue + uPHueAmp * sin(uPHuePh + (q.x * 1.3 + q.y) * uPHueSpace * 3.0) + pat * mid * 1.8
        + uPLight * smoothstep(0.6, 2.5, l) * 1.2 * sin(uTime * 0.4);
      if (abs(ha) > 0.001) col = max(hueRot(col, ha), 0.0);
      col *= 1.0 + pat * mid * 0.25;
      // bright things grow coloured fringes
      if (uPLight > 0.0) col += rainbow(l * 0.3 + uTime * 0.07) * max(l - 0.7, 0.0) * uPLight * 0.35;
      l = dot(col, LUM);
      col = mix(vec3(l), col, uPSat);
      col = max((col - 0.18) * (1.0 + uPContrast) + 0.18, 0.0);
      col *= 1.0 + uPBright + uPPulse * 0.3;
      col *= vec3(1.0 + 0.12 * uPWarm, 1.0 + 0.015 * uPWarm, 1.0 - 0.16 * uPWarm);
      col *= mix(vec3(1.0), uPTint, uPTintAmt);
      col *= 1.0 - uPTunnel * smoothstep(0.04, 0.32, r2) * 0.8;
      // highlights are rolled off (keeping their colour), so stacked brightening stays readable
      float lm = dot(col, LUM);
      if (lm > 1.0) col *= (1.0 + (lm - 1.0) / (1.0 + (lm - 1.0) * 0.7)) / lm;
    }
    float l = dot(col, LUM);
    // like an old tape: loud colours keep less of themselves than quiet ones, everything leans towards
    // brown paper except what really shines, and the darkest places are never quite black
    float hiC = max(col.r, max(col.g, col.b)), loC = min(col.r, min(col.g, col.b));
    col = mix(vec3(l), col, uSat * (1.0 - 0.3 * smoothstep(0.55, 1.0, (hiC - loC) / (hiC + 1e-3)) * (1.0 - smoothstep(1.0, 3.0, l))));
    col *= uTint * mix(uOld, vec3(1.0), smoothstep(1.2, 4.0, l));
    col += uLift * (1.0 - smoothstep(0.0, 0.32, l));
    col *= 1.0 - (uVignette + uPVig) * smoothstep(0.08, 0.7, r2 * 1.6);
    // (in proportion to the light: a fixed amount would drown the dark half of a night in snow)
    col *= 1.0 + (h12(vUv * 1931.0 + fract(uTime) * 91.0) - 0.5) * (uGrain * (1.0 - 0.6 * smoothstep(0.2, 1.0, l)));
    col += (h12(vUv * 1931.0 + fract(uTime) * 91.0) - 0.5) * uPGrain * (0.4 + 0.6 * (1.0 - smoothstep(0.0, 0.5, l)));
    // trails: what was just seen lingers (the last frames, kept at half resolution)
    if (uTrailAmt > 0.001) {
      vec3 h = texture2D(tHist, vUv).rgb;
      col = mix(col, max(col, h * uTrails), uTrailAmt);
      col = mix(col, h, uTrailAmt * uTrails * 0.3);
    }
    gl_FragColor = vec4(max(col, 0.0), 1.0);
  }`;

// copies the graded frame into the trails history (only while there are trails)
export class TrailPass extends Pass {
  constructor() {
    super();
    this.needsSwap = false;
    this.enabled = false;
    this.target = null;
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: null } },
      vertexShader: GRADE_VERT,
      fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tDiffuse, vUv); }',
      depthTest: false, depthWrite: false,
    }));
  }
  render(renderer, writeBuffer, readBuffer) {
    if (!this.target) return;
    this.quad.material.uniforms.tDiffuse.value = readBuffer.texture;
    renderer.setRenderTarget(this.target);
    this.quad.render(renderer); this.ran = true;
  }
  dispose() { this.quad.dispose(); this.quad.material.dispose(); }
}

// ------------------------------------------------------------------ the controller
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color(), _v2 = new THREE.Vector2();
const lum = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

export class Perception {
  constructor(rnd, camera, scene) {
    this.rnd = rnd; this.camera = camera; this.scene = scene;
    this.t = 0;
    this.huePh = 0; this.wPh = 0; this.prismPh = 0; this.heartPh = 0;
    this.lagQ = new THREE.Quaternion(); this.lagOn = false;
    this.saved = { q: new THREE.Quaternion(), fov: 0, fogC: new THREE.Color(), fogD: 0, uFogC: new THREE.Color(), uFogD: 0, bloomS: 0, bloomT: 0, active: false };
    this.hist = null; this.histIdle = 0; this.histFresh = false;
    this.blackTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.blackTex.needsUpdate = true;
    this.beat = 0;          // the heartbeat's thump (0..1), shared with the audio
    this.level = 0;         // the sound level fed back for synesthesia (audio/perception.js)
    this.stats = { on: false, trails: false, hist: 0 };
  }

  // a heartbeat: lub-dub at rate (Hz), returns the thump envelope 0..1
  heartbeat(dt, rate) {
    this.heartPh = (this.heartPh + dt * rate) % 1;
    const p = this.heartPh;
    const k = (x, w) => Math.exp(-((x / w) ** 2));
    return Math.max(k(p - 0.05, 0.035), 0.7 * k(p - 0.2, 0.035));
  }

  // apply the blended effects for this frame (o = EffectStack.out, vis = its visual strength)
  begin(dt, o, vis, react) {
    const S = this.saved, cam = this.camera, rnd = this.rnd, G = rnd.grade.uniforms;
    this.t += dt;
    const t = this.t;
    // ---- the view
    const on = vis > 0.0005;
    G.uPOn.value = on ? 1 : 0;
    this.stats.on = on;
    rnd.r.getDrawingBufferSize(_v2);
    G.uRes.value.copy(_v2);
    this.huePh += dt * o.hueRate * 2.0;
    this.prismPh += dt * (0.6 + o.prism);
    this.beat = this.heartbeat(dt, o.heartRate);
    const pulse = Math.max(o.heart > 0.01 ? this.beat : 0.5 + 0.5 * Math.sin(t * 1.7), react ? this.level : 0);
    if (on) {
      G.uPHue.value = o.hue; G.uPHueAmp.value = o.hueAmp; G.uPHuePh.value = this.huePh; G.uPHueSpace.value = o.hueSpace;
      G.uPSat.value = 1 + o.sat; G.uPContrast.value = o.contrast; G.uPBright.value = o.bright; G.uPWarm.value = o.warm;
      G.uPTint.value.set(o.tint[0], o.tint[1], o.tint[2]); G.uPTintAmt.value = o.tintAmt;
      G.uPCA.value = o.ca; G.uPPrism.value = o.prism * (react ? 0.4 + this.level : 1); G.uPPrismPh.value = this.prismPh;
      G.uPWarp.value = o.warp; G.uPWarpScale.value = o.warpScale; G.uPBreathe.value = o.breathe; G.uPDrip.value = o.drip; G.uPSwirl.value = o.swirl;
      G.uPKaleido.value = o.kaleido; G.uPKSeg.value = Math.round(o.kSeg); G.uPRipple.value = o.ripple * (react ? 0.3 + this.level * 1.4 : 1);
      G.uPBlur.value = o.blur; G.uPTunnel.value = o.tunnel; G.uPGhost.value = o.ghost; G.uPGhostOff.value = o.ghostOff;
      G.uPSharpen.value = o.sharpen; G.uPJitter.value = o.jitter; G.uPFractal.value = o.fractal; G.uPCells.value = o.cells; G.uPMoire.value = o.moire; G.uPEdge.value = o.edge;
      G.uPLight.value = o.lightResp; G.uPPulse.value = o.pulse * pulse; G.uPVig.value = o.vignette; G.uPGrain.value = o.grain;
    }
    // ---- trails: the history target lives only while there are trails
    const trails = on && o.trails > 0.003;
    if (trails) {
      this.histIdle = 0;
      const w = Math.max(16, Math.floor(_v2.x / 2)), h = Math.max(16, Math.floor(_v2.y / 2));
      if (!this.hist) { this.hist = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false }); this.histFresh = true; }
      else if (this.hist.width !== w || this.hist.height !== h) { this.hist.setSize(w, h); this.histFresh = true; }
      // how much of the last frame survives this one (frame-rate independent)
      const tau = o.trailTime * (0.5 + o.trails);
      G.uTrails.value = Math.exp(-dt / Math.max(0.02, tau));
      // (fresh until a frame has really been drawn into it)
      if (this.histFresh === true) { this.histFresh = 1; rnd.trail.ran = false; } else if (rnd.trail.ran) this.histFresh = false;
      G.uTrailAmt.value = this.histFresh ? 0 : o.trails;
      G.tHist.value = this.hist.texture;
    } else {
      G.uTrailAmt.value = 0; G.uTrails.value = 0; G.tHist.value = this.blackTex;
      if (this.hist && (this.histIdle += dt) > 3) { this.hist.dispose(); this.hist = null; }
    }
    rnd.trail.enabled = trails;
    rnd.trail.target = trails ? this.hist : null;
    this.stats.trails = trails; this.stats.hist = this.hist ? 1 : 0;
    // ---- the world (shared uniforms; put back in end())
    this.wPh += dt * o.wHueRate * 2.0;
    U.uPHueW.value = o.wHue; U.uPPhW.value = this.wPh; U.uPNeon.value = 1 + o.wNeon; U.uPHalo.value = 1 + o.wHalo;
    U.uPBuild.value = o.wBuild; U.uPBreath.value = o.wBreath; U.uPPulseW.value = o.wPulse * (react ? 0.4 + this.level : 1); U.uPRefl.value = o.wRefl;
    // ---- fog, bloom, camera: saved, changed, restored in end()
    const fog = this.scene.fog;
    S.active = true;
    S.fogD = fog ? fog.density : 0; if (fog) S.fogC.copy(fog.color);
    S.uFogD = U.uFogDensity.value; S.uFogC.copy(U.uFogColor.value);
    if (fog && (Math.abs(o.fogMul) > 0.001 || o.fogTint[0] + o.fogTint[1] + o.fogTint[2] < 2.999)) {
      const m = 1 + o.fogMul;
      fog.density *= m; U.uFogDensity.value *= Math.sqrt(m);
      // tint the fog toward the colour, keeping its brightness
      const tl = Math.max(0.05, lum(o.fogTint[0], o.fogTint[1], o.fogTint[2])), k = Math.min(1, Math.abs(o.fogMul) + 0.3) * 0.7;
      _c.setRGB(o.fogTint[0] / tl, o.fogTint[1] / tl, o.fogTint[2] / tl);
      fog.color.lerp(_c.multiply(fog.color), k);
      U.uFogColor.value.copy(fog.color);
    }
    const B = rnd.bloom;
    S.bloomS = B.strength; S.bloomT = B.threshold;
    // bloom builds up fast when several effects lift it at once: a bounded rise in strength and
    // a bounded drop in threshold, so the night does not wash out to white
    B.strength = Math.max(0, B.strength + Math.min(0.35, o.bloom * 0.3));
    B.threshold = Math.max(0.6, B.threshold + o.bloomThr * 0.6);
    // the camera: a lagging view, sway, roll and shake on top of where the player looks
    S.q.copy(cam.quaternion); S.fov = cam.fov;
    const lag = o.camLag;
    if (lag > 0.002) {
      if (!this.lagOn || this.lagQ.angleTo(cam.quaternion) > 1.2) this.lagQ.copy(cam.quaternion);
      this.lagOn = true;
      const rate = 25 * (1 - lag) * (1 - lag) + 2;
      this.lagQ.slerp(cam.quaternion, 1 - Math.exp(-rate * dt));
      cam.quaternion.copy(this.lagQ);
    } else this.lagOn = false;
    const sw = o.sway * 0.035, rl = o.roll * 0.075, sh = o.shake * 0.004;
    if (sw + rl + sh > 1e-5) {
      _e.set(sw * (Math.sin(t * 0.43) * 0.6 + Math.sin(t * 0.91 + 1) * 0.4) + sh * (Math.sin(t * 37) + Math.sin(t * 53)),
        sw * (Math.sin(t * 0.31 + 2) * 0.7 + Math.sin(t * 0.77) * 0.3) + sh * Math.sin(t * 41 + 1),
        rl * (Math.sin(t * 0.37) * 0.7 + Math.sin(t * 0.61 + 0.5) * 0.3), 'YXZ');
      cam.quaternion.multiply(_q.setFromEuler(_e));
    }
    const fov = cam.fov + o.fov + o.fovBreath * Math.sin(t * 0.5);
    if (Math.abs(fov - cam.fov) > 1e-4) { cam.fov = Math.max(30, Math.min(110, fov)); cam.updateProjectionMatrix(); }
    cam.updateMatrixWorld();
  }

  // put everything back as it was before begin()
  end() {
    const S = this.saved, cam = this.camera;
    if (!S.active) return;
    S.active = false;
    cam.quaternion.copy(S.q);
    if (cam.fov !== S.fov) { cam.fov = S.fov; cam.updateProjectionMatrix(); }
    cam.updateMatrixWorld();
    const fog = this.scene.fog;
    if (fog) { fog.density = S.fogD; fog.color.copy(S.fogC); }
    U.uFogDensity.value = S.uFogD; U.uFogColor.value.copy(S.uFogC);
    this.rnd.bloom.strength = S.bloomS; this.rnd.bloom.threshold = S.bloomT;
    U.uPHueW.value = 0; U.uPNeon.value = 1; U.uPHalo.value = 1; U.uPBuild.value = 0; U.uPBreath.value = 0; U.uPPulseW.value = 0; U.uPRefl.value = 0;
  }

  dispose() {
    if (this.hist) { this.hist.dispose(); this.hist = null; }
    this.blackTex.dispose();
  }
}
