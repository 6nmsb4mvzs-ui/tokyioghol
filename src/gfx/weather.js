// Weather: clear / cloudy / rain / misty states with smooth transitions (which one when: see
// world/climate.js),
// rain streaks around the camera, ground wetness and drifting cherry petals.
import * as THREE from 'three';
import { U } from './materials.js';
import { RNG, clamp, lerp } from '../core/rng.js';
import { Climate } from '../world/climate.js';

const STATES = {
  clear:  { clouds: 0.15, overcast: 0.0, rain: 0, mist: 0.0 },
  cloudy: { clouds: 0.75, overcast: 0.35, rain: 0, mist: 0.15 },
  rain:   { clouds: 1.0, overcast: 0.85, rain: 0.75, mist: 0.35 },
  storm:  { clouds: 1.0, overcast: 1.0, rain: 1.0, mist: 0.5 },
  mist:   { clouds: 0.5, overcast: 0.5, rain: 0.0, mist: 1.0 },
  drizzle:{ clouds: 0.9, overcast: 0.6, rain: 0.3, mist: 0.3 },
};
export const WEATHER_NAMES = Object.keys(STATES);
// the same, by how much of it there is (0..1): a few clouds or many, light rain or heavy
const VARY = {
  clear: (k) => ({ clouds: 0.04 + 0.42 * k }), cloudy: (k) => ({ clouds: 0.62 + 0.3 * k, overcast: 0.18 + 0.5 * k }), rain: (k) => ({ rain: 0.5 + 0.38 * k }),
  drizzle: (k) => ({ rain: 0.18 + 0.24 * k }), mist: (k) => ({ mist: 0.5 + 0.5 * k }), storm: () => ({}),
};
// how wet the streets are once a state has settled in
const WET = { clear: 0, cloudy: 0, mist: 0.05, drizzle: 0.6, rain: 1, storm: 1 };

export class Weather {
  constructor(scene) {
    this.rng = new RNG(Date.now() & 0xffff);
    this.state = 'drizzle';
    this.target = { ...STATES[this.state] };
    Object.assign(this, { clouds: this.target.clouds, overcast: this.target.overcast, rain: this.target.rain, mist: this.target.mist });
    this.wet = WET[this.state];
    this.auto = true;
    this.climate = new Climate((Math.random() * 4294967296) >>> 0);
    this.now = null; this.last = null; this.haste = 0;
    // rain streaks
    const N = 9000;
    const pos = new Float32Array(N * 2 * 3);
    const seed = new Float32Array(N * 2);
    const rng = new RNG(5);
    for (let i = 0; i < N; i++) {
      const x = rng.range(-30, 30), y = rng.range(0, 30), z = rng.range(-30, 30);
      pos.set([x, y, z, x, y, z], i * 6);
      seed[i * 2] = 0; seed[i * 2 + 1] = 1;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aEnd', new THREE.BufferAttribute(seed, 1));
    this.rainMat = new THREE.ShaderMaterial({
      uniforms: { uTime: U.uTime, uCam: { value: new THREE.Vector3() }, uRainI: { value: 0 }, uNight: U.uNight, uWind: U.uWind, uCol: { value: new THREE.Color() },
        // no rain inside the room the player is in (interiors/manager.js)
        uDryMin: { value: new THREE.Vector3(1e9, 1e9, 1e9) }, uDryMax: { value: new THREE.Vector3(-1e9, -1e9, -1e9) } },
      vertexShader: /* glsl */`
        attribute float aEnd; uniform float uTime; uniform vec3 uCam; uniform float uWind; uniform vec3 uDryMin; uniform vec3 uDryMax; varying float vA; varying float vEnd; varying float vDry;
        void main() {
          vec3 p = position;
          float sp = 16.0 + fract(p.x * 13.1 + p.z * 7.7) * 6.0;
          float y = mod(p.y - uTime * sp, 30.0);
          vec3 w = vec3(p.x, y, p.z);
          w.xz = mod(w.xz - uCam.xz + 30.0, 60.0) - 30.0;
          w.y += uCam.y - 12.0;
          vec3 drift = vec3(0.35 + uWind * 0.6, -1.0, 0.18) * 0.065 * sp * aEnd;
          w += drift;
          vec3 wp = vec3(w.x + uCam.x, w.y, w.z + uCam.z);
          vA = (1.0 - smoothstep(10.0, 30.0, length(w.xz))) * (aEnd > 0.5 ? 0.0 : 1.0);
          vEnd = aEnd;
          vDry = all(greaterThan(wp, uDryMin)) && all(lessThan(wp, uDryMax)) ? 0.0 : 1.0;
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }`,
      fragmentShader: /* glsl */`
        uniform float uRainI; uniform vec3 uCol; varying float vA; varying float vEnd; varying float vDry;
        void main(){ if (vDry < 0.5) discard; gl_FragColor = vec4(uCol * (vA * 0.65 + 0.04) * uRainI, 1.0); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.rainMesh = new THREE.LineSegments(g, this.rainMat);
    this.rainMesh.frustumCulled = false;
    this.rainMesh.renderOrder = 5;
    scene.add(this.rainMesh);
    // petals
    const NP = 700;
    const pp = new Float32Array(NP * 3);
    for (let i = 0; i < NP; i++) pp.set([rng.range(-25, 25), rng.range(0, 14), rng.range(-25, 25)], i * 3);
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    this.petalMat = new THREE.ShaderMaterial({
      uniforms: { uTime: U.uTime, uCam: { value: new THREE.Vector3() }, uAmt: { value: 0 }, uPx: { value: 1 } },
      vertexShader: /* glsl */`
        uniform float uTime; uniform vec3 uCam; uniform float uAmt; uniform float uPx; varying float vA; varying float vS;
        void main(){
          vec3 p = position;
          float s = fract(sin(dot(p.xz, vec2(12.9, 78.2))) * 43758.5);
          float t = uTime * (0.25 + s * 0.2);
          vec3 w = vec3(p.x + uTime * 0.6 + sin(t * 3.0 + s * 9.0) * 1.2, mod(p.y - uTime * (0.45 + s * 0.3), 14.0), p.z + cos(t * 2.0 + s * 7.0) * 1.0);
          w.xz = mod(w.xz - uCam.xz + 25.0, 50.0) - 25.0;
          vec3 wp = vec3(w.x + uCam.x, w.y + uCam.y - 4.0, w.z + uCam.z);
          vA = uAmt * (1.0 - smoothstep(12.0, 25.0, length(w.xz))) * step(s, uAmt + 0.05);
          vS = s;
          vec4 mv = viewMatrix * vec4(wp, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uPx * (0.09 / -mv.z) * 900.0;
        }`,
      fragmentShader: /* glsl */`
        varying float vA; varying float vS;
        void main(){
          vec2 c = gl_PointCoord - 0.5;
          c = mat2(cos(vS * 6.0), -sin(vS * 6.0), sin(vS * 6.0), cos(vS * 6.0)) * c;
          float d = length(c * vec2(1.0, 1.8));
          if (d > 0.5 || vA < 0.01) discard;
          gl_FragColor = vec4(mix(vec3(1.0, 0.78, 0.86), vec3(1.0, 0.92, 0.95), vS) * 0.9, 1.0);
        }`,
    });
    this.petals = new THREE.Points(pg, this.petalMat);
    this.petals.frustumCulled = false;
    scene.add(this.petals);
    this.lightning = 0;
    this.flash = 0;
    // drops falling from the edges rain runs off (awnings), near the camera, while it rains
    // and for a while after; a handful of short streaks moved on the CPU
    const ND = 220;
    this.drops = [];
    for (let i = 0; i < ND; i++) this.drops.push({ x: 0, y: -1e4, z: 0, v: 0, g: 0, wait: Math.random() * 2 });
    const dg = new THREE.BufferGeometry();
    this.dropPos = new Float32Array(ND * 6).fill(-1e4);
    dg.setAttribute('position', new THREE.BufferAttribute(this.dropPos, 3));
    this.dropMat = new THREE.LineBasicMaterial({ color: 0x9aa6b4, transparent: true, opacity: 0.55, depthWrite: false });
    this.dropMesh = new THREE.LineSegments(dg, this.dropMat);
    this.dropMesh.frustumCulled = false;
    this.dropMesh.renderOrder = 5;
    scene.add(this.dropMesh);
  }

  // emitters: the near world's sound/drip points; groundY(x, z): where a drop lands
  drips(dt, cam, emitters, groundY, night) {
    const amt = Math.max(this.rain, (this.wet - 0.25) * 0.9);
    this.dropMesh.visible = amt > 0.03;
    if (!this.dropMesh.visible) return;
    const src = this._dripSrc || (this._dripSrc = []);
    // re-pick the nearby edges every so often
    this._dripScan = (this._dripScan || 0) - dt;
    if (this._dripScan <= 0) {
      this._dripScan = 0.7;
      src.length = 0;
      const p = cam.position;
      for (const e of emitters) if (e.type === 'drip' && Math.abs(e.x - p.x) < 28 && Math.abs(e.z - p.z) < 28 && Math.abs(e.y - p.y) < 20) src.push(e);
    }
    const P = this.dropPos, rate = 0.25 + amt * 1.4;
    this.dropMat.color.setRGB(0.6, 0.66, 0.74).multiplyScalar(lerp(1, 0.55, night));
    for (let i = 0; i < this.drops.length; i++) {
      const d = this.drops[i];
      if (d.y < -1e3) {
        d.wait -= dt * rate;
        if (d.wait > 0 || !src.length) { P.fill(-1e4, i * 6, i * 6 + 6); continue; }
        const e = src[Math.floor(Math.random() * src.length)], t = Math.random();
        d.x = e.x + (e.x1 - e.x) * t; d.z = e.z + (e.z1 - e.z) * t; d.y = e.y; d.v = 0;
        d.g = groundY(d.x, d.z, d.y - 0.1);
        if (!(d.g < d.y - 0.3)) { d.y = -1e4; d.wait = Math.random(); continue; }
      }
      d.v += 9.8 * dt; d.y -= d.v * dt;
      if (d.y <= d.g) { d.y = -1e4; d.wait = Math.random() * 1.5; P.fill(-1e4, i * 6, i * 6 + 6); continue; }
      const L = Math.min(0.35, 0.04 + d.v * 0.03);
      P[i * 6] = d.x; P[i * 6 + 1] = d.y + L; P[i * 6 + 2] = d.z;
      P[i * 6 + 3] = d.x; P[i * 6 + 4] = d.y; P[i * 6 + 5] = d.z;
    }
    this.dropMesh.geometry.attributes.position.needsUpdate = true;
  }

  set(name, instant = false, k = null) {
    if (!STATES[name]) return;
    this.state = name;
    this.target = { ...STATES[name], ...(k === null ? {} : VARY[name](k)) };
    if (instant) { Object.assign(this, { clouds: this.target.clouds, overcast: this.target.overcast, rain: this.target.rain, mist: this.target.mist }); this.wet = WET[name]; }
  }
  // chosen by hand: there in a few seconds (until the climate's next change, or for good)
  choose(name) { this.set(name); this.haste = 8; }
  // the weather the climate has for this day and hour (at once: the start of the game)
  follow(tod, instant = false) {
    const p = this.climate.at(tod.day, tod.hours);
    if (p === this.now && !instant) return;
    this.now = p;
    this.set(p[1], instant, p[2]);
  }

  update(dt, cam, tod, petalAmt, pixelRatio) {
    // the clock moved by hand: the weather catches up in a few seconds, the streets dry in between
    const t = tod.day * 24 + tod.hours, jump = this.last === null ? 0 : Math.abs(t - this.last);
    this.last = t;
    if (jump > 0.2) { this.haste = 8; if (this.rain < 0.05) this.wet = Math.max(0, this.wet - jump * 0.6); }
    this.haste = Math.max(0, this.haste - dt);
    if (this.auto) this.follow(tod); else this.now = null;
    const k = 1 - Math.exp(-dt / (this.haste > 0 ? 1.5 : 45));
    for (const key of ['clouds', 'overcast', 'rain', 'mist']) this[key] = lerp(this[key], this.target[key], k);
    // ground wetness follows rain, dries slowly (faster by day)
    // (puddles go first, then the damp: about an hour on the clock by day, two at night)
    if (this.rain > 0.05) this.wet = Math.min(1, this.wet + dt * this.rain * (this.haste > 0 ? 0.3 : 0.03));
    else this.wet = Math.max(0, this.wet - dt * (tod.night > 0.5 ? 0.0009 : 0.0018));
    U.uRain.value = this.rain;
    U.uWet.value = clamp(this.wet, 0, 1);
    U.uWind.value = 0.3 + this.overcast * 0.5 + (this.state === 'storm' ? 0.6 : 0);
    // rain visuals
    this.rainMat.uniforms.uCam.value.copy(cam.position);
    this.rainMat.uniforms.uRainI.value = smoothstep01(this.rain);
    this.rainMat.uniforms.uCol.value.setRGB(0.55, 0.6, 0.68).multiplyScalar(lerp(1.1, 0.45, tod.night));
    this.rainMesh.visible = this.rain > 0.02;
    this.petalMat.uniforms.uCam.value.copy(cam.position);
    this.petalMat.uniforms.uAmt.value = petalAmt * (1 - this.rain * 0.7);
    this.petalMat.uniforms.uPx.value = pixelRatio;
    this.petals.visible = petalAmt > 0.02;
    // lightning during storms
    this.flash = Math.max(0, this.flash - dt * 4);
    if (this.state === 'storm' && this.rain > 0.8 && this.rng.chance(dt * 0.05)) { this.flash = 1; this.thunderAt = 1.5 + this.rng.next() * 4; }
  }
}
function smoothstep01(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
