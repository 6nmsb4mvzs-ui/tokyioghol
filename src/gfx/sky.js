// Sky dome (gradient, sun, moon, stars, clouds, distant mountain), the time-of-day
// model and the lighting it drives.
import * as THREE from 'three';
import { SunShadows } from './shadows.js';
import { U } from './materials.js';
import { clamp, smoothstep, lerp } from '../core/rng.js';
import { sunHours } from '../world/climate.js';

const skyVert = /* glsl */`
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww;
  }`;

const skyFrag = /* glsl */`
  uniform vec3 uSunDir; uniform vec3 uMoonDir;
  uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uGround; uniform vec3 uSunCol; uniform vec3 uGlowCol;
  uniform float uNightS; uniform float uCloud; uniform float uTime; uniform float uOvercast; uniform float uMoonPhase; uniform float uFogD;
  uniform vec3 uCityGlow; uniform float uFuji; uniform vec3 uFogColor;
  varying vec3 vDir;
  float h13(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(h12(i), h12(i+vec2(1,0)), f.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += vn(p) * a; p = p * 2.03 + 17.1; a *= 0.5; } return s; }
  void main() {
    vec3 d = normalize(vDir);
    float y = d.y;
    // base gradient
    float t = pow(clamp(y, 0.0, 1.0), 0.45);
    // a low sun warms its own side of the horizon; the side behind one's back stays cool
    float low = smoothstep(0.42, 0.04, uSunDir.y) * smoothstep(-0.22, -0.02, uSunDir.y) * (1.0 - uOvercast), az0 = dot(normalize(d.xz + 1e-5), normalize(uSunDir.xz + 1e-5)) * 0.5 + 0.5;
    vec3 hor = mix(uHorizon, mix(uHorizon * 0.62 + uZenith * 0.34, uHorizon * 0.78 + uGlowCol * 0.42, az0 * az0), low);
    vec3 col = mix(hor, uZenith, t);
    if (y < 0.0) col = mix(hor, uGround, clamp(-y * 6.0, 0.0, 1.0));
    // sun glow + disc
    float sd = max(dot(d, uSunDir), 0.0);
    col += uGlowCol * pow(sd, 6.0) * 0.35 * (1.0 - uOvercast * 0.8);
    col += uSunCol * pow(sd, 2500.0) * 30.0 * (1.0 - uOvercast) * step(0.0, uSunDir.y + 0.03);
    // city light pollution near the horizon at night
    col += uCityGlow * uNightS * exp(-max(y, 0.0) * 7.0) * (0.6 + 0.4 * uOvercast);
    // stars
    if (y > 0.0 && uNightS > 0.01) {
      vec3 sp = d * 420.0;
      vec3 cell = floor(sp);
      float h = h13(cell);
      float star = step(0.9975, h) * smoothstep(0.5, 0.0, length(fract(sp) - 0.5));
      float tw = 0.6 + 0.4 * sin(uTime * (2.0 + h * 5.0) + h * 40.0);
      col += vec3(0.85, 0.9, 1.0) * star * tw * uNightS * (1.0 - uOvercast) * smoothstep(0.0, 0.25, y) * 1.4;
    }
    // moon: a ball in slanting light, a little larger than the real one. Its dark side is sky; before night it is pale.
    float md = dot(d, uMoonDir);
    if (md > 0.99975) {
      vec3 mx = normalize(cross(uMoonDir, vec3(0.0, 1.0, 0.0))), my = cross(mx, uMoonDir);
      vec2 q = vec2(dot(d, mx), dot(d, my)) / 0.0195; float r2 = dot(q, q);
      float lit = smoothstep(-0.04, 0.42, dot(vec3(q, sqrt(max(0.0, 1.0 - r2))), normalize(vec3(uMoonPhase, 0.28, 0.55))));
      float sea = 1.0 - 0.3 * smoothstep(0.42, 0.68, vn(q * 1.9 + 4.7) * 0.7 + vn(q * 5.0 + 1.3) * 0.3);
      col = mix(col, vec3(1.0, 0.965, 0.89) * mix(1.1, 2.3, uNightS) * sea, smoothstep(1.0, 0.86, r2) * lit * mix(0.8, 1.0, uNightS) * (1.0 - uOvercast * 0.9));
    }
    col += vec3(0.55, 0.58, 0.66) * (pow(max(md, 0.0), 420.0) * 0.26 + pow(max(md, 0.0), 5000.0) * 0.3) * uNightS * (1.0 - uOvercast * 0.7);
    // distant mountain silhouette (to the south-west) with snow cap
    float az = atan(d.z, d.x);
    float fa = az - 2.55;
    float prof = 0.0;
    prof = max(prof, 0.055 - abs(fa) * 0.22);
    prof = max(prof, 0.012 - abs(fa + 0.5) * 0.03 + vn(vec2(az * 30.0, 2.0)) * 0.006);
    // (the low hills stand behind the mainland shores, not over the open sea to the south)
    float openSea = smoothstep(0.1, 0.6, d.z) * smoothstep(-0.6, -0.1, d.x);
    prof = max(prof, (0.01 + vn(vec2(az * 12.0, 7.0)) * 0.012) * (1.0 - openSea));
    float haze = 0.0;
    // (below the horizon the same haze goes on: seen from high up, the land ends before the horizon does)
    float foot0 = smoothstep(-0.18, -0.1, y);
    if (foot0 > 0.0 && y < prof && uFuji > 0.0) {
      vec3 mcol = mix(uHorizon * 0.55, uZenith * 0.4, 0.4);
      float snow = smoothstep(prof - 0.016, prof - 0.012, y) * step(abs(fa), 0.2);
      mcol = mix(mcol, uHorizon * 1.25 + uSunCol * 0.05, snow * 0.8);
      col = mix(col, mcol, uFuji * 0.85 * (1.0 - uOvercast) * foot0);
      // far behind the fogged-out mainland: the foot of the range dissolves into the same haze
      // (paler by day, and paler still when the air is thick: nothing far away is darker than what stands in front of it)
      float crest = mix(mix(0.8, 0.55, uNightS), 0.2, smoothstep(0.45, 0.25, abs(fa))); crest = mix(crest, 0.95, smoothstep(0.0014, 0.0026, uFogD));
      haze = mix(crest, 0.97, 1.0 - smoothstep(0.0, max(prof, 1e-4), y)) * uFuji * foot0;
    }
    // clouds on a virtual plane: heaps with a bright side towards the sun and a grey foot, thin streaks high above
    if (y > 0.012) {
      vec2 wind = vec2(uTime * 0.004, uTime * 0.0017), cp = d.xz / (y + 0.1) * 1.35 + wind, sd2 = normalize(uSunDir.xz + 1e-5) * 0.16;
      float f = fbm(cp * 2.9 + 7.3), n = fbm(cp) * 0.8 + f * 0.24, m = fbm(cp + sd2) * 0.8 + f * 0.24;
      float cov = mix(0.66, 0.24, uCloud), c = smoothstep(cov, cov + 0.17, n), deep = smoothstep(cov + 0.08, cov + 0.42, n);
      float lit = clamp(0.62 + (n - m) * 4.2 - deep * 0.34, 0.0, 1.0);
      vec3 top = mix(vec3(1.0, 0.985, 0.96) * mix(1.05, 0.62, uOvercast), uGlowCol * 1.15 + uHorizon * 0.25, low), foot = mix(uZenith * 0.42 + uHorizon * 0.34, uZenith * 0.5 + uHorizon * 0.3, low) * mix(1.0, 0.86, uOvercast);
      vec3 cc = mix(foot, top, lit) + uGlowCol * pow(sd, 7.0) * (1.0 - deep) * 0.7 * (1.0 - uOvercast);
      cc = mix(cc, uCityGlow * (0.55 + 0.75 * lit) * mix(1.15, 0.6, y) + uZenith * 0.6, uNightS);
      float ci = fbm(vec2(cp.x * 0.5 + cp.y * 0.3, cp.y * 2.6 - cp.x * 0.7) * 0.7 + 31.0); ci = smoothstep(0.46, 0.8, ci) * 0.24 * (1.0 - uNightS * 0.8) * (1.0 - uOvercast);
      col = mix(col, mix(top, hor, 0.25), ci * smoothstep(0.03, 0.3, y));
      // (near the horizon one looks through more air than cloud)
      col = mix(col, mix(hor, cc, smoothstep(0.02, 0.32, y) * 0.85 + 0.15), c * smoothstep(0.012, 0.13, y) * 0.95);
    }
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb = mix(gl_FragColor.rgb, uFogColor, haze);
  }`;

export class Sky {
  constructor(scene) {
    this.uniforms = {
      uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uMoonDir: { value: new THREE.Vector3(0, -1, 0) },
      uZenith: { value: new THREE.Color() },
      uHorizon: { value: new THREE.Color() },
      uGround: { value: new THREE.Color() },
      uSunCol: { value: new THREE.Color() },
      uGlowCol: { value: new THREE.Color() },
      uCityGlow: { value: new THREE.Color('#463d33') },
      uNightS: { value: 0 },
      uCloud: { value: 0.3 },
      uOvercast: { value: 0 },
      uTime: U.uTime,
      uMoonPhase: { value: 0.6 },
      uFuji: { value: 1 },
      uFogColor: U.uFogColor, uFogD: U.uFogDensity,
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms, vertexShader: skyVert, fragmentShader: skyFrag,
      side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false,
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(5000, 48, 24), mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -10;
    this.mesh.layers.enableAll();
    scene.add(this.mesh);
  }
  follow(cam) { this.mesh.position.copy(cam.position); }
}

// --------------------------------------------------------------------- time of day
const C = (h) => new THREE.Color(h).convertSRGBToLinear();
// what falls into the shade. Shade is grey rather than blue here, and at night the lamps of the whole
// city lie in it as a dull olive, so walls and pavements can be read in the dark
const dull = (h, k = 0.5) => { const c = C(h), l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; return c.lerp(new THREE.Color(l, l, l), k); }, raw = (r, g, b) => new THREE.Color(r, g, b);
// palette keys by sun elevation (degrees)
const KEYS = [
  { e: -18, zen: C('#050608'), hor: C('#1b1a17'), sun: C('#000000'), glow: C('#000000'), hemiS: raw(0.285, 0.272, 0.192), hemiG: raw(0.125, 0.108, 0.07), fog: C('#12120f') },
  { e: -8, zen: C('#0b0f1c'), hor: C('#2c2830'), sun: C('#3a2a40'), glow: C('#3a2038'), hemiS: raw(0.27, 0.262, 0.215), hemiG: raw(0.118, 0.104, 0.076), fog: C('#1e1d20') },
  { e: -2, zen: C('#1c3558'), hor: C('#8f7468'), sun: C('#ff8f58'), glow: C('#dc8258'), hemiS: raw(0.25, 0.25, 0.27), hemiG: raw(0.1, 0.082, 0.07), fog: C('#5a5050') },
  { e: 3, zen: C('#437ea6'), hor: C('#eec79c'), sun: C('#ffaa62'), glow: C('#f4ae6a'), hemiS: dull('#98a5b0'), hemiG: C('#4a3a30'), fog: C('#ada092') },
  { e: 12, zen: C('#4085bc'), hor: C('#e6d6c0'), sun: C('#ffe4bb'), glow: C('#ffd0a0'), hemiS: dull('#b4c7d8'), hemiG: C('#6a6050'), fog: C('#c6ced2') },
  { e: 35, zen: C('#317cc4'), hor: C('#c4d8ec'), sun: C('#fff6ea'), glow: C('#fff0d8'), hemiS: dull('#c8d2e2'), hemiG: C('#7a7466'), fog: C('#b8c8dc') },
  { e: 90, zen: C('#2672c2'), hor: C('#bcd4ee'), sun: C('#fffbf5'), glow: C('#fff8ec'), hemiS: dull('#ccd6e6'), hemiG: C('#80786a'), fog: C('#b4c6dc') },
];
function samplePal(e, out) {
  let i = 0;
  while (i < KEYS.length - 2 && e > KEYS[i + 1].e) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = clamp((e - a.e) / (b.e - a.e), 0, 1);
  for (const k of ['zen', 'hor', 'sun', 'glow', 'hemiS', 'hemiG', 'fog']) out[k].copy(a[k]).lerp(b[k], t);
  return out;
}

export class TimeOfDay {
  constructor() {
    this.hours = 20.5;
    this.speed = 1 / 600;       // hours per real second (an hour takes ten minutes)
    this.paused = false;
    this.sunDir = new THREE.Vector3();
    this.moonDir = new THREE.Vector3();
    this.pal = { zen: new THREE.Color(), hor: new THREE.Color(), sun: new THREE.Color(), glow: new THREE.Color(), hemiS: new THREE.Color(), hemiG: new THREE.Color(), fog: new THREE.Color() };
    this.day = 0;
    this.gone = 0;              // hours that went by since somebody last asked (the drugs do: subs/system.js)
  }
  update(dt) {
    if (!this.paused) {
      this.hours += dt * this.speed;
      if (this.hours >= 24) { this.hours -= 24; this.day++; }
    }
    const h = this.hours;
    // the sun's way: half a turn from its rise to its setting, the other half through the night
    const [up, down] = sunHours(this.day), len = down - up;
    const a = h >= up && h <= down ? (h - up) / len * Math.PI : Math.PI * (1 + (h > down ? h - down : h + 24 - down) / (24 - len));
    this.sunDir.set(Math.cos(a), Math.sin(a) * 0.86, Math.max(0, Math.sin(a)) * 0.42 + 0.08).normalize();
    const ma = a + Math.PI + 0.35;
    this.moonDir.set(Math.cos(ma) * 0.9, Math.sin(ma) * 0.75, 0.35).normalize();
    this.elev = Math.asin(this.sunDir.y) * 180 / Math.PI;
    samplePal(this.elev, this.pal);
    this.night = smoothstep(6, -7, this.elev);
    this.lamps = smoothstep(10, -9, this.elev);
    // window occupancy: busy evenings, sparse in the small hours
    let occ;
    if (h >= 17 || h < 0.5) occ = 0.95;
    else if (h < 4.5) occ = lerp(0.95, 0.42, smoothstep(0.5, 3.0, h));
    else occ = lerp(0.42, 0.75, smoothstep(4.5, 6.5, h));
    this.occ = occ;
    // offices empty out through the evening; a few floors work late
    let off;
    if (h >= 7 && h < 18.5) off = 1;
    else if (h >= 18.5) off = lerp(1, 0.32, smoothstep(18.5, 23.5, h));
    else if (h < 4) off = lerp(0.32, 0.14, smoothstep(0, 3, h));
    else off = lerp(0.14, 1, smoothstep(5, 7.5, h));
    this.office = off;
  }
  // the clock put on by some hours
  skip(n) {
    this.hours += n; this.gone += n;
    while (this.hours >= 24) { this.hours -= 24; this.day++; }
  }
  // on to an hour of a day; one that lies before now is another time altogether, days away
  to(day, hours) {
    const n = (day - this.day) * 24 + hours - this.hours;
    this.day = day; this.hours = hours; this.gone += n >= -0.01 ? Math.max(0, n) : 48;
  }
  // the next time it is this hour (the date stays as it is)
  at(hours) { const n = hours - this.hours; this.hours = hours; this.gone += n >= -0.01 ? Math.max(0, n) : n + 24; }
  label() {
    const h = Math.floor(this.hours), m = Math.floor((this.hours - h) * 60);
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }
}

// Lights driven by the time of day + weather
export class Lighting {
  constructor(scene) {
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 1);
    scene.add(this.sun);
    scene.add(this.sun.target);
    this.shadows = new SunShadows(scene, this.sun);
    this.fogColor = new THREE.Color();
  }
  update(tod, weather, sky, scene, focus, renderer, camera) {
    const p = tod.pal;
    const ov = weather.overcast;
    const day = 1 - tod.night;
    // sun or moon as the key light
    const useMoon = tod.sunDir.y < 0.02;
    const dir = useMoon ? tod.moonDir : tod.sunDir;
    const sunI = useMoon ? 0.22 * smoothstep(0.0, 0.25, tod.moonDir.y) * (1 - ov * 0.85) : 3.2 * smoothstep(-0.02, 0.12, tod.sunDir.y) * (1 - ov * 0.75);
    this.sun.intensity = sunI;
    if (useMoon) this.sun.color.set('#c2c8c0').convertSRGBToLinear(); else this.sun.color.copy(p.sun);
    // castShadow is part of the shader program key: keep it fixed and only stop refreshing
    // the shadow maps while the key light is too weak to cast a visible shadow
    const cast = this.shadowsEnabled !== false, on = sunI > 0.05 || !this.shadowMapReady;
    if (this.sun.castShadow !== cast) this.shadows.enable(cast);
    if (renderer) renderer.shadowMap.autoUpdate = on;
    this.shadows.update(dir, focus, camera, on && cast);
    this.shadowMapReady = true;
    // ambient
    const K = this._c || (this._c = { grey: new THREE.Color(0.32, 0.34, 0.38), rain: new THREE.Color(), night: new THREE.Color('#2a2822').convertSRGBToLinear(), zen: new THREE.Color() });
    const grey = K.grey;
    this.hemi.color.copy(p.hemiS).lerp(grey, ov * 0.6 * day);
    // light bouncing between close facades keeps shaded lanes readable by day
    this.hemi.groundColor.copy(p.hemiG).lerp(p.hemiS, 0.3 * day);
    this.hemi.intensity = lerp(0.4, 1.8, day) * (1 - ov * 0.25);
    // fog: denser in rain; tinted by city glow at night
    this.fogColor.copy(p.fog);
    const rainFog = K.rain.setRGB(0.32, 0.34, 0.37).multiplyScalar(lerp(0.12, 1, day));
    this.fogColor.lerp(rainFog, ov * 0.7);
    if (tod.night > 0) this.fogColor.lerp(K.night, tod.night * 0.45);
    scene.fog.color.copy(this.fogColor);
    scene.fog.density = lerp(0.0011, 0.0034, ov) * (1 + weather.mist * 1.5) * lerp(1.15, 1.0, day);
    U.uFogColor.value.copy(this.fogColor);
    U.uFogDensity.value = scene.fog.density;
    // sky uniforms
    const su = sky.uniforms;
    su.uSunDir.value.copy(tod.sunDir);
    su.uMoonDir.value.copy(tod.moonDir);
    su.uZenith.value.copy(p.zen).lerp(K.zen.setRGB(0.2, 0.22, 0.25).multiplyScalar(lerp(0.08, 1.0, day)), ov * 0.85);
    su.uHorizon.value.copy(p.hor).lerp(this.fogColor, 0.35 + ov * 0.6);
    su.uGround.value.copy(this.fogColor).multiplyScalar(0.6);
    su.uSunCol.value.copy(p.sun);
    su.uGlowCol.value.copy(p.glow);
    su.uNightS.value = tod.night;
    su.uCloud.value = weather.clouds;
    su.uOvercast.value = ov;
    su.uFuji.value = 1 - weather.mist;
    // global shading uniforms
    U.uNight.value = Math.max(tod.night, ov * 0.35 * day + 0.0);
    U.uLamps.value = Math.min(1, tod.lamps + ov * 0.45);
    U.uOcc.value = tod.occ;
    U.uOffice.value = tod.office;
    renderer.toneMappingExposure = lerp(1.05, 0.85, day) * (1 + ov * 0.22 * day);
  }
}
