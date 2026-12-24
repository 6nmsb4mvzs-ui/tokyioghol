// The shadows of the sun and the moon: two maps of different grain.
//
// The near map covers the streets right in front of the camera finely enough for fingers, chains
// and bicycle spokes; the far map covers the whole neighbourhood more coarsely and is drawn only
// every other frame (what it shows is far away or stands still). A surface asks the near map and,
// towards its edge, more and more the far one, so nothing ends in a visible line.
//
// Both maps move in whole texels and the direction of the light in small steps: otherwise every
// edge would crawl a little with each step of the player and each second of the clock.
//
// To the renderer the far map belongs to a second directional light that never shines; the
// shaders are taught here to use both maps for the first.
import * as THREE from 'three';

const C = THREE.ShaderChunk;
// (this module comes before all materials: they take these chunks apart when they are loaded)
{
  const a = C.lights_fragment_begin, i = a.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), j = a.indexOf('#endif', a.indexOf('#pragma unroll_loop_end', i)) + 6;
  if (i < 0 || j < 6) throw new Error('shadows: the renderer\'s light code has changed');
  const info = 'getDirectionalLightInfo( directionalLight, directLight );', re = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  // (written out for one light: whoever changes the code between these lines finds it only once)
  C.lights_fragment_begin = a.slice(0, i) + /* glsl */`
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
		#define SUN_LIGHTS 1
	#else
		#define SUN_LIGHTS NUM_DIR_LIGHTS
	#endif
	for ( int sunI = 0; sunI < SUN_LIGHTS; sunI ++ ) {
		directionalLight = directionalLights[ sunI ];
		${info}
		#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
		directLight.color *= ( directLight.visible && receiveShadow ) ? sunShade( 0.0 ) : 1.0;
		#endif
		${re}
	}
#endif` + a.slice(j);
  // the pooled lamps: most of them are idle or out of reach at any one spot, and working out how
  // the surface would shine in a light that is not there is the dearest part of it
  C.lights_fragment_begin = C.lights_fragment_begin.replace(re, 'if ( directLight.color.r + directLight.color.g + directLight.color.b > 0.0 ) ' + re);
  const p = C.shadowmap_pars_fragment, k = p.lastIndexOf('#endif');
  C.shadowmap_pars_fragment = p.slice(0, k) + /* glsl */`
	#if NUM_DIR_LIGHT_SHADOWS > 1
		// how much of the sun gets here; deep: how far into the shadow still counts as lit (metres)
		float sunShade( float deep ) {
			vec4 a = vDirectionalShadowCoord[ 0 ], b = vDirectionalShadowCoord[ 1 ]; a.z -= deep * ${(1 / 890).toFixed(7)}; b.z -= deep * ${(1 / 890).toFixed(7)};
			vec2 e = abs( a.xy - 0.5 ) * 2.0; float k = smoothstep( 0.8, 0.97, max( e.x, e.y ) ), s = 1.0;
			if ( k < 1.0 ) s = getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowIntensity, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, a );
			if ( k > 0.0 ) {
				vec2 f = abs( b.xy - 0.5 ) * 2.0; float q = smoothstep( 0.8, 0.98, max( f.x, f.y ) );
				float t = q < 1.0 ? mix( getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowIntensity, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, b ), 1.0, q ) : 1.0;
				s = mix( s, t, k );
			}
			return s;
		}
	#endif
` + p.slice(k);
}

export const LAYER_SHADOW = 3, LAYER_SHADOW_FAR = 4;
const D = 600, NEAR = 10, FAR = 900, AHEAD = 17;
// half the width of each map (m), its texels along one side, and how often the far one is drawn
const SETS = {
  medium: { near: 30, nearPx: 1536, far: 130, farPx: 1536, every: 3 },
  high: { near: 31, nearPx: 2048, far: 160, farPx: 2048, every: 2 },
  ultra: { near: 34, nearPx: 3072, far: 200, farPx: 3072, every: 2 },
};
const STEP = Math.PI / 180 * 0.06;     // the light turns in steps of this much
const _v = new THREE.Vector3(), _d = new THREE.Vector3(), _c = new THREE.Vector3(), _0 = new THREE.Vector3(), UP = THREE.Object3D.DEFAULT_UP;

export class SunShadows {
  constructor(scene, sun) {
    this.sun = sun; const far = this.far = new THREE.DirectionalLight(0x000000, 0); far.name = 'sun, far shadows'; scene.add(far, far.target);
    this.m = new THREE.Matrix4(); this.dir = new THREE.Vector3(); this.n = 0; this.drawn = false;
    // the blocks of space the two maps look at (visibility.js, flora.js): two directions and how far
    // along each it reaches, then towards the light
    this.near = { on: false, a: new Float64Array(16) }; this.wide = { on: false, a: new Float64Array(16) };
    for (const [l, k] of [[sun, LAYER_SHADOW], [far, LAYER_SHADOW_FAR]]) { const c = l.shadow.camera; l.castShadow = true; c.near = NEAR; c.far = FAR; c.layers.set(k); l.matrixAutoUpdate = true; }
    // (moving things say themselves whether they are large enough for the far map)
    sun.shadow.camera.layers.enable(0);
    far.shadow.autoUpdate = false; far.shadow.needsUpdate = true; far.shadow.camera.isFar = true;
    this.quality('high');
  }
  quality(preset) {
    const Q = this.Q = SETS[preset] || (preset === 'low' ? SETS.medium : SETS.high);
    for (const [l, r, px] of [[this.sun, Q.near, Q.nearPx], [this.far, Q.far, Q.farPx]]) {
      const s = l.shadow, c = s.camera, t = 2 * r / px; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix();
      if (s.mapSize.x !== px) { s.mapSize.set(px, px); if (s.map) { s.map.dispose(); s.map = null; } }
      // (as little as keeps a lit wall free of its own shadow: feet and tyres must touch theirs)
      s.bias = -(0.03 + t * 0.55) / (FAR - NEAR); s.normalBias = 0.012 + t * 0.6; s.radius = 1.25;
    }
    this.far.shadow.needsUpdate = true;
  }
  // both maps on or off (the number of lights with shadows is part of every shader)
  enable(on) { this.sun.castShadow = on; this.far.castShadow = on; this.far.visible = on; if (on) this.far.shadow.needsUpdate = true; }
  // dir: towards the light; focus: the player; camera: what is looked at; drawing: whether the light
  // is strong enough for shadows at all
  update(dir, focus, camera, drawing) {
    _d.set(dir.x, Math.max(0.08, dir.y), dir.z).normalize(); let turned = false;
    if (this.dir.angleTo(_d) > STEP) { this.dir.copy(_d); this.m.lookAt(_d, _0, UP); turned = true; }
    camera.getWorldDirection(_v); _v.y = 0; const l = _v.length(); if (l > 0.01) _v.multiplyScalar(AHEAD / l); _c.copy(camera.position).add(_v); _c.y = focus.y;
    this.place(this.sun, _c, this.Q.near, this.Q.nearPx, this.near);
    const f = this.far, moved = f.target.position.distanceToSquared(focus) > 400; this.n++;
    if (turned || moved || !this.drawn || this.n >= this.Q.every) f.shadow.needsUpdate = true;
    if (f.shadow.needsUpdate) { this.n = 0; this.place(f, focus, this.Q.far, this.Q.farPx, this.wide); }
    this.near.on = drawing; this.wide.on = drawing && f.shadow.needsUpdate; this.drawn = drawing;
  }
  place(l, c, r, px, box) {
    const e = this.m.elements, t = 2 * r / px, x = Math.round((c.x * e[0] + c.y * e[1] + c.z * e[2]) / t) * t, y = Math.round((c.x * e[4] + c.y * e[5] + c.z * e[6]) / t) * t, z = c.x * e[8] + c.y * e[9] + c.z * e[10];
    l.target.position.set(e[0] * x + e[4] * y + e[8] * z, e[1] * x + e[5] * y + e[9] * z, e[2] * x + e[6] * y + e[10] * z);
    l.position.copy(l.target.position).addScaledVector(_v.set(e[8], e[9], e[10]), D); l.updateMatrixWorld(); l.target.updateMatrixWorld();
    // (what stands further from the light than all the ground in the map throws no shadow into it)
    const a = box.a; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) a[i * 4 + k] = e[i * 4 + k]; a[3] = -x; a[7] = -y; a[11] = -z; a[12] = a[13] = r + 1; a[14] = r * 1.5 + 60;
  }
}

// whether a box throws its shadow into such a block of space
export function casts(a, x0, y0, z0, x1, y1, z1) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, hx = x1 - cx, hy = y1 - cy, hz = z1 - cz;
  for (let i = 0; i < 2; i++) { const o = i * 4, p = a[o], q = a[o + 1], r = a[o + 2]; if (Math.abs(p * cx + q * cy + r * cz + a[o + 3]) > a[12 + i] + Math.abs(p) * hx + Math.abs(q) * hy + Math.abs(r) * hz) return false; }
  return a[8] * cx + a[9] * cy + a[10] * cz + a[11] + Math.abs(a[8]) * hx + Math.abs(a[9]) * hy + Math.abs(a[10]) * hz > -a[14];
}
// the same for a round thing
export const castsRound = (a, x, y, z, r) => Math.abs(a[0] * x + a[1] * y + a[2] * z + a[3]) < a[12] + r && Math.abs(a[4] * x + a[5] * y + a[6] * z + a[7]) < a[13] + r && a[8] * x + a[9] * y + a[10] * z + a[11] > -a[14] - r;
