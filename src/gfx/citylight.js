// The light that does not come straight from the sun or a lamp right beside you.
//
// Around the camera lies a grid (one spot every 1.25 m, 320 m across, at four heights above the
// ground) that knows for every spot of the open air
//   · how much of the sky is seen from there: a wide crossing is open, a lane is not,
//   · how much sunlight the street and the walls around it throw back,
//   · how much light arrives from all the lamps, signs and shop fronts nearby, in which colour and
//     from which side; houses stand in its way.
// Every lit material asks the grid (the chunks of the renderer are extended here), so walls, cars,
// people and trees stand in the same light. The grid is worked out on the graphics card from a map
// of the roofs, a small step per frame, and only when the camera has moved on or the light changed.
//
// The second half of this file is what the grid is used for in the shaders.
import * as THREE from 'three';
import { SIGNS } from './signs.js';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

const N = 256, CELL = 1.25, SIZE = N * CELL;          // the grid
const M = 512, WIDE = M * CELL;                       // the map of the roofs reaches further
const S = 256;                                        // how high the shade stands, coarser
const E = 65;                                         // the lie of the land
const LEVELS = [1.2, 5, 13, 30];                      // metres above the ground
const MAXL = 5120, MAXB = 6144, MAXT = 4096;

const blank = (n) => { const t = new THREE.DataTexture(new Uint8Array(n), 1, 1); t.needsUpdate = true; return t; };
// shared by all lit materials
export const LIGHT = {
  uFieldA: { value: blank([0, 0, 0, 255]) }, uFieldB: { value: blank([0, 0, 0, 0]) },
  uField: { value: new THREE.Vector4(0, 0, 1 / SIZE, 0) },      // corner x, z, 1 / size, how much it counts
  uFieldK: { value: new THREE.Vector4(0, 0, 0, 0) },            // height of its zero, lamps, sky at night, -
  uFieldSun: { value: new THREE.Color(0, 0, 0) },               // sunlight thrown back by the ground
  uRoofs: { value: blank([0, 0, 0, 0]) }, uRoofR: { value: new THREE.Vector4(0, 0, 1 / WIDE, 0) },
  uShade: { value: blank([0, 0, 0, 0]) },                      // up to which height a spot lies in the houses' shade
  uShare: { value: 0 },                                         // 1 while the main picture is drawn
  uHead: { value: Array.from({ length: 12 }, () => new THREE.Vector4()) }, uHeadN: { value: 0 },   // headlights close by: place and strength, direction and half the gap between the lamps
};

// Leaves and hair spend their own alpha on soft edges (it chooses the samples), so they cannot say how
// much of their light comes from all around: one value for all of them, set with every picture.
export const COVER = { a: 1 };
export function softEdges(m) {
  Object.assign(m, { alphaToCoverage: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ConstantAlphaFactor, blendDstAlpha: THREE.ZeroFactor });
  Object.defineProperty(m, 'blendAlpha', { configurable: true, enumerable: true, get: () => (LIGHT.uShare.value > 0 ? COVER.a : 1), set() {} }); return m;
}

// ------------------------------------------------------------------- what the materials do with it
const C = THREE.ShaderChunk;
const need = (chunk, part) => { if (!C[chunk].includes(part)) throw new Error('citylight: the renderer\'s ' + chunk + ' has changed'); };
C.lights_pars_begin += /* glsl */`
#if defined( STANDARD ) && ! defined( INTERIOR )
	uniform sampler2D uFieldA; uniform sampler2D uFieldB; uniform vec4 uField; uniform vec4 uFieldK; uniform vec3 uFieldSun;
	// sky: how much of it is open; lamp: colour and strength of the light of the lamps around; side:
	// where most of it comes from (short: from everywhere); sun: how much of the ground is sunlit
	float cityLight( vec3 p, vec3 n, out float sky, out vec3 lamp, out vec3 side, out float sun ) {
		sky = 1.0; lamp = vec3( 0.0 ); side = vec3( 0.0, 1.0, 0.0 ); sun = 0.0;
		vec2 u = ( p.xz + n.xz * 1.1 - uField.xy ) * uField.z, e = abs( u - 0.5 ) * 2.0;
		float w = uField.w * ( 1.0 - smoothstep( 0.86, 0.985, max( e.x, e.y ) ) ); if ( w <= 0.0 ) return 0.0;
		vec2 v = vec2( u.x, u.y * 0.25 ); float h = p.y - uFieldK.x - texture2D( uFieldB, v ).w; w *= smoothstep( - 3.0, - 1.6, h ); if ( w <= 0.0 ) return 0.0;
		float l = clamp( h < 5.0 ? ( h - 1.2 ) / 3.8 : h < 13.0 ? 1.0 + ( h - 5.0 ) / 8.0 : 2.0 + ( h - 13.0 ) / 17.0, 0.0, 3.0 ), i = min( floor( l ), 2.0 ), f = l - i;
		v.y += i * 0.25; vec4 a = mix( texture2D( uFieldA, v ), texture2D( uFieldA, v + vec2( 0.0, 0.25 ) ), f ), b = mix( texture2D( uFieldB, v ), texture2D( uFieldB, v + vec2( 0.0, 0.25 ) ), f );
		lamp = a.rgb * exp( - max( 0.0, h - 30.0 ) * 0.07 ); sky = mix( a.a, 1.0, smoothstep( 32.0, 75.0, h ) ); side = vec3( b.x, ( 1.0 - min( 1.0, length( b.xy ) ) ) * 0.8 + 0.1, b.y ); sun = b.z;
		return w;
	}
	uniform vec4 uHead[ 12 ]; uniform float uHeadN;
	// the low beams of the cars around: a wide lobe cut off above the lamps, houses stand in its way
	float headLight( vec3 p, vec3 n ) {
		float e = 0.0;
		for ( int i = 0; i < 6; i ++ ) {
			if ( float( i ) >= uHeadN ) break; vec4 a = uHead[ i * 2 ], b = uHead[ i * 2 + 1 ]; vec3 v = p - a.xyz; float z = dot( v, b.xyz ); if ( z <= 0.03 || z > 44.0 ) continue;
			float x = max( 0.0, abs( v.x * b.z - v.z * b.x ) - b.w ) / ( z + 0.2 ), y = ( v.y - b.y * z ) / ( z + 0.05 ), d2 = dot( v, v ), s = max( 0.0, - dot( n, v ) / sqrt( d2 ) );
			float k = a.w * exp( - x * x * 5.0 ) * ( 0.05 + 0.95 * smoothstep( 0.045, - 0.03, y ) ) * exp( min( 0.0, y ) * 1.7 ) * ( 1.14 * s / ( s + 0.14 ) ) / ( 1.0 + d2 / 26.0 ) * smoothstep( 44.0, 24.0, z ) * smoothstep( 0.0, 0.6, z );
			if ( k < 0.004 ) continue;
			if ( z > 3.0 && texture2D( uRoofs, ( a.xz - uRoofR.xy ) * uRoofR.z ).r + uRoofR.w < a.y + 2.0 ) for ( int j = 1; j < 4; j ++ ) { vec3 q = a.xyz + v * ( float( j ) * 0.27 ); if ( texture2D( uRoofs, ( q.xz - uRoofR.xy ) * uRoofR.z ).r + uRoofR.w > q.y + 1.2 ) { k = 0.0; break; } }
			e += k;
		}
		return e;
	}
#endif`;
C.lights_fragment_end = /* glsl */`
#if defined( STANDARD ) && ! defined( INTERIOR ) && defined( RE_IndirectDiffuse )
	#if defined( RE_IndirectSpecular )
		vec3 clOpen = radiance;   // (what is mirrored if nothing stands in the way)
	#endif
	vec3 clAmb = irradiance;      // (and the light on the walls across)
	{
		vec3 clN = normalize( ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz ), clP = cameraPosition + ( vec4( geometryPosition, 0.0 ) * viewMatrix ).xyz, clL, clS; float clV, clB;
		if ( uHeadN > 0.0 ) reflectedLight.directDiffuse += headLight( clP, clN ) * vec3( 1.0, 0.91, 0.75 ) * BRDF_Lambert( material.diffuseContribution );
		float clW = cityLight( clP, clN, clV, clL, clS, clB );
		if ( clW > 0.0 ) {
			// a wall sees only the half of the sky in front of it: the grid counts the half behind it as closed
			float flat_ = abs( clN.y ), open = clN.y < 0.0 ? mix( min( 1.0, clV * 1.7 ), 1.0, flat_ ) : mix( min( 1.0, clV * 1.7 ), clV, flat_ );
			float amb = mix( 1.0, mix( uFieldK.z, uFieldK.w, open ), clW );
			// (light from the open sky has been thrown about by streets and walls before it comes in here: less blue)
			irradiance = mix( vec3( dot( irradiance, vec3( 0.3, 0.55, 0.15 ) ) ), irradiance, 1.0 - 0.45 * clW ) * amb;
			// what the sunlit street and the walls across throw back
			irradiance += uFieldSun * ( clB * clW * ( 1.0 - 0.35 * clN.y ) );
			// the lamps of the neighbourhood
			vec3 lamp = clL * ( uFieldK.y * clW ) * vec3( 1.03, 0.95, 1.0 ); lamp /= 1.0 + 0.75 * dot( lamp, vec3( 0.3, 0.55, 0.15 ) ); float side = dot( clN, clS );
			irradiance += lamp * ( 0.3 + 0.7 * max( 0.0, ( side + 0.35 ) / 1.35 ) );
			#if defined( USE_ENVMAP )
				iblIrradiance = mix( vec3( dot( iblIrradiance, vec3( 0.3, 0.55, 0.15 ) ) ), iblIrradiance, 1.0 - 0.55 * clW ) * amb;
				#if defined( RE_IndirectSpecular )
					vec3 clR = reflect( - ( vec4( geometryViewDir, 0.0 ) * viewMatrix ).xyz, clN );
					// what mirrors sees roofs and walls where the sky is shut out
					radiance = mix( vec3( dot( radiance, vec3( 0.3, 0.55, 0.15 ) ) ), radiance, 1.0 - 0.45 * clW );
					radiance *= mix( 1.0, clamp( clV * 0.9 + clR.y * ( 0.35 + 0.65 * clV ), 0.12, 1.0 ), clW );
					radiance += lamp * ( 0.05 + 0.3 * pow( max( 0.0, dot( clR, clS ) ), 3.0 ) );
				#endif
			#endif
		}
	}
#endif
` + C.lights_fragment_end;
// the share of a spot's light that comes from all around goes along in the alpha channel of the main
// picture: only that part is dimmed where things meet (occlusion.js), never the sun or a sign
need('opaque_fragment', '#ifdef OPAQUE');
C.opaque_fragment = /* glsl */`
#if defined( OPAQUE ) && defined( STANDARD )
	float clShare = 1.0;
	if ( uShare > 0.5 ) { const vec3 clY = vec3( 0.2126, 0.7152, 0.0722 ); float clI = dot( reflectedLight.indirectDiffuse + reflectedLight.indirectSpecular, clY ), clD = dot( outgoingLight, clY ); clShare = clamp( ( clI + 0.35 * max( 0.0, clD - clI - dot( totalEmissiveRadiance, clY ) ) * uLampShare() ) / max( clD, 1e-4 ), 0.0, 1.0 ); }
#endif
` + C.opaque_fragment.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `gl_FragColor = vec4( outgoingLight, diffuseColor.a );
#if defined( OPAQUE ) && defined( STANDARD )
	gl_FragColor.a = clShare;
#endif`);
need('opaque_fragment', 'gl_FragColor.a = clShare;');
// People are soft: the light that edges of stone and metal catch (occlusion.js) would draw the seams of
// their polygons on faces and shirts. They say so by the sign of that share
export const NO_EDGE = '#include <opaque_fragment>\n#if defined( OPAQUE ) && defined( STANDARD )\n if ( uShare > 0.5 ) gl_FragColor.a = - max( clShare, 0.004 );\n#endif';
// (at night the lamps have no shadows of their own: their light is partly dimmed as well)
C.common += /* glsl */`
#if defined( STANDARD )
	uniform float uShare; uniform vec2 uLampSh; float uLampShare() { return uLampSh.x; }
	uniform sampler2D uRoofs; uniform vec4 uRoofR;
#endif`;
LIGHT.uLampSh = { value: new THREE.Vector2(0, 0) };

// every standard material gets the shared values, whatever else is done to its shader
{
  const P = THREE.MeshStandardMaterial.prototype, own = THREE.Material.prototype.onBeforeCompile;
  Object.defineProperty(P, 'onBeforeCompile', {
    configurable: true,
    get() {
      if (this._clw) return this._clw; const m = this, f = this._clf || own, w = function (s, r) { for (const k in LIGHT) s.uniforms[k] = LIGHT[k]; return f.call(m, s, r); };
      w.toString = () => f.toString(); return (this._clw = w);
    },
    set(f) { this._clf = f; this._clw = null; },
  });
}

// ------------------------------------------------------------------- how the grid is worked out
const VERT = 'out vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
const HEAD = /* glsl */`
  precision highp float; precision highp sampler2D; in vec2 vUv;
  uniform sampler2D tRoof; uniform vec4 uRoof; uniform vec2 uAt; uniform float uLevel, uRow;
  float roof( vec2 p ) { return texture( tRoof, ( p - uRoof.xy ) * uRoof.z ).r; }
  float land( vec2 p ) { return texture( tRoof, ( p - uRoof.xy ) * uRoof.z ).g; }`;
// the land first, then every house as a box over it
const LAND = `${HEAD} uniform sampler2D tLand; layout( location = 0 ) out vec4 o; void main() { float h = texture( tLand, vUv * ${((E - 1) / E).toFixed(6)} + ${(0.5 / E).toFixed(6)} ).r; o = vec4( h, h, 0.0, - 999.0 ); }`;
const BOXV = 'in vec4 box; in vec2 top; uniform vec4 uRoof; out float vH; out float vG; void main() { vec2 p = mix( box.xy, box.zw, position.xy ); vH = top.x; vG = top.y; gl_Position = vec4( ( p - uRoof.xy ) * uRoof.z * 2.0 - 1.0, 0.0, 1.0 ); }';
const BOXF = 'precision highp float; in float vH; in float vG; layout( location = 0 ) out vec4 o; void main() { o = vec4( vH, - 999.0, 0.0, - 999.0 ); }';
// the crown of a tree: how thick it is here, and its top
const TREEV = 'in vec4 at; uniform vec4 uRoof; out vec2 vQ; out float vT; void main() { vQ = position.xy * 2.0 - 1.0; vT = at.w; gl_Position = vec4( ( at.xy + vQ * at.z - uRoof.xy ) * uRoof.z * 2.0 - 1.0, 0.0, 1.0 ); }';
const TREEF = 'precision highp float; in vec2 vQ; in float vT; layout( location = 0 ) out vec4 o; void main() { float d = dot( vQ, vQ ); if ( d > 1.0 ) discard; o = vec4( - 999.0, - 999.0, 1.0 - d * d, vT ); }';
// up to which height a spot lies in the shade
const SHADE = `${HEAD} uniform vec3 uSun; layout( location = 0 ) out vec4 o;
  void main() { vec2 p = uRoof.xy + vUv / uRoof.z, d = normalize( uSun.xz + vec2( 1e-5 ) ); float k = uSun.y / max( length( uSun.xz ), 1e-3 ), s = - 999.0, t = 1.6;
    for ( int i = 0; i < 26; i ++ ) { s = max( s, roof( p + d * t ) - t * k ); t = t * 1.13 + 1.3; } o = vec4( s, 0.0, 0.0, 1.0 ); }`;
// the open sky and the sunlight thrown back
const SKY = `${HEAD} uniform sampler2D tShade; uniform float uSunK; uniform vec3 uSun; layout( location = 0 ) out vec4 o;
  float lit( vec2 p, float y ) { return smoothstep( - 0.6, 0.6, y - texture( tShade, ( p - uRoof.xy ) * uRoof.z ).r ); }
  void main() {
    vec2 p = uAt + vUv * ${SIZE.toFixed(1)}; float g = land( p ), y = g + uLevel, sky = 0.0, sun = 0.0; vec2 sd = normalize( uSun.xz + vec2( 1e-5 ) );
    if ( roof( p ) > y + 0.3 ) { o = vec4( 1.0, 0.0, 0.0, 0.0 ); return; }
    for ( int i = 0; i < 12; i ++ ) {
      float a = ( float( i ) + 0.5 ) * 0.5235988, top = 0.0, t = 1.5, hit = - 1.0; vec2 d = vec2( cos( a ), sin( a ) );
      for ( int k = 0; k < 10; k ++ ) { float r = roof( p + d * t ) - y; if ( hit < 0.0 && r > 0.5 ) hit = t; top = max( top, r / t ); t = t * 1.42 + 0.7; }
      sky += 1.0 / ( 1.0 + top * top );
      if ( uSunK > 0.0 ) {
        // the ground on the way there
        float m = hit < 0.0 ? 60.0 : hit, q = 0.0, w = 0.0;
        for ( int k = 0; k < 4; k ++ ) { float s = 1.2 + float( k * k ) * 1.7, v = 1.0 / ( 1.0 + s * s / ( 9.0 + uLevel * uLevel * 0.6 ) ); w += v; if ( s < m ) { vec2 c = p + d * s; q += v * lit( c, land( c ) + 0.4 ); } }
        sun += q / w;
        // and the wall behind it, if the sun is on it
        if ( hit > 0.0 && hit < 45.0 ) { vec2 c = p + d * max( 0.5, hit - 2.6 ); sun += max( 0.0, dot( - d, sd ) ) * 0.9 * ( 0.5 * lit( c, y + 1.0 ) + 0.5 * lit( c, y + hit * 0.45 ) ) / ( 1.0 + hit * 0.045 ); }
      }
    }
    // under the crowns of the trees: less sky, and hardly a sunny spot on the ground
    float cov = 0.0;
    for ( int i = 0; i < 7; i ++ ) { float a = float( i ) * 1.0471976; vec4 c = texture( tRoof, ( p + ( i == 6 ? vec2( 0.0 ) : 3.6 * vec2( cos( a ), sin( a ) ) ) - uRoof.xy ) * uRoof.z ); float h = max( 0.5, c.a - g ); cov += c.b * ( 1.0 - smoothstep( 0.35 * h, h, uLevel ) ) * ( i == 6 ? 2.0 : 1.0 ); }
    cov /= 8.0; o = vec4( sky / 12.0 * ( 1.0 - 0.72 * cov ), sun / 12.0 * uSunK * ( 1.0 - 0.8 * cov ), 0.0, 1.0 );
  }`;
// one lamp: a round patch around it, darker with the distance, nothing behind a house
const LAMPV = `in vec4 at; in vec4 tint; uniform vec2 uAt; uniform float uLevel; out vec2 vP; flat out vec4 vAt; flat out vec3 vC;
  void main() { vAt = at; vC = tint.rgb; vec2 p = at.xz + ( position.xy * 2.0 - 1.0 ) * at.w; vP = p; gl_Position = vec4( ( p - uAt ) / ${SIZE.toFixed(1)} * 2.0 - 1.0, 0.0, 1.0 ); }`;
const LAMPF = `precision highp float; precision highp sampler2D; in vec2 vP; flat in vec4 vAt; flat in vec3 vC; uniform sampler2D tRoof; uniform vec4 uRoof; uniform float uLevel;
  layout( location = 0 ) out vec4 o; layout( location = 1 ) out vec4 q;
  void main() {
    vec2 g = texture( tRoof, ( vP - uRoof.xy ) * uRoof.z ).rg; vec3 d = vec3( vAt.x - vP.x, vAt.y - g.y - uLevel, vAt.z - vP.y ); float d2 = dot( d, d ), f = d2 / ( vAt.w * vAt.w ); if ( f >= 1.0 ) discard;
    for ( int i = 0; i < 6; i ++ ) { float t = ( float( i ) + 0.6 ) / 7.6; if ( texture( tRoof, ( vP + d.xz * t - uRoof.xy ) * uRoof.z ).r > g.y + uLevel + d.y * t + 0.45 ) discard; }
    f = 1.0 - f * f; float a = f * f / ( d2 * 0.55 + 4.0 ); vec3 c = vC * a; float l = dot( c, vec3( 0.3, 0.55, 0.15 ) ); o = vec4( c, l ); q = vec4( d / sqrt( d2 + 0.2 ) * l, 0.0 );
  }`;
// both together; spots inside a house take what stands in front of its wall
const JOIN = `precision highp float; precision highp sampler2D; in vec2 vUv; uniform sampler2D tSky, tLamp, tSide, tRoof; uniform vec4 uRoof; uniform vec2 uAt; uniform vec4 uLevels;
  layout( location = 0 ) out vec4 a; layout( location = 1 ) out vec4 b;
  void main() {
    ivec2 t = ivec2( gl_FragCoord.xy ); int l = t.y / ${N}; ivec2 lo = ivec2( 0, l * ${N} ), hi = lo + ${N - 1}; vec4 s = vec4( 0.0 ), c = vec4( 0.0 ), d = vec4( 0.0 ); float w = 0.0;
    vec4 m = texelFetch( tSky, t, 0 );
    if ( m.a > 0.5 ) { s = m; c = texelFetch( tLamp, t, 0 ); d = texelFetch( tSide, t, 0 ); w = 1.0; }
    else for ( int j = - 2; j <= 2; j ++ ) for ( int i = - 2; i <= 2; i ++ ) { ivec2 q = clamp( t + ivec2( i, j ), lo, hi ); vec4 k = texelFetch( tSky, q, 0 ); if ( k.a > 0.5 ) { float g = 1.0 / float( i * i + j * j ); s += k * g; c += texelFetch( tLamp, q, 0 ) * g; d += texelFetch( tSide, q, 0 ) * g; w += g; } }
    vec2 p = uAt + vec2( float( t.x ) + 0.5, float( t.y - lo.y ) + 0.5 ) * ${CELL.toFixed(2)}; float g = texture( tRoof, ( p - uRoof.xy ) * uRoof.z ).g;
    if ( w > 0.0 ) { s /= w; c /= w; d /= w; a = vec4( c.rgb, s.r ); b = vec4( d.xz / max( c.a, 1e-5 ), s.g, g ); } else { a = vec4( 0.0, 0.0, 0.0, 1.0 ); b = vec4( 0.0, 0.0, 0.0, g ); }
  }`;

const mat = (f, u, o = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false, ...o });
const target = (w, h, o = {}) => { const t = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o }); for (const x of t.textures) x.generateMipmaps = false; return t; };
const _c = new THREE.Color();

export class CityLight {
  constructor(renderer, city, world) {
    this.r = renderer; this.city = city; this.world = world; this.q = new FullScreenQuad(); this.u = LIGHT; this.on = true; this.steps = []; this.at = new THREE.Vector3(1e9, 0, 1e9); this.sunAt = new THREE.Vector3(); this.lampK = -1; this.ver = -1; this.n = 0;
    this.pair = [0, 1].map(() => ({ roof: target(M, M), shade: target(S, S) })); this.roof = this.pair[0].roof; this.shade = this.pair[0].shade; this.sky = target(N, N * 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.lamp = target(N, N * 4, { count: 2, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.out = [target(N, N * 4, { count: 2 }), target(N, N * 4, { count: 2 })]; this.i = 0;
    this.landH = new THREE.DataTexture(new Uint16Array(E * E), E, E, THREE.RedFormat, THREE.HalfFloatType); this.landH.minFilter = this.landH.magFilter = THREE.LinearFilter;
    const G = { tRoof: { value: this.roof.texture }, uRoof: { value: new THREE.Vector4(0, 0, 1 / WIDE, 0) }, uAt: { value: new THREE.Vector2() }, uLevel: { value: 0 }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunK: { value: 0 } }; this.G = G;
    this.mLand = mat(LAND, { ...G, tLand: { value: this.landH } }); this.mShade = mat(SHADE, G); this.mSky = mat(SKY, { ...G, tShade: { value: this.shade.texture } });
    this.mJoin = mat(JOIN, { ...G, tSky: { value: this.sky.texture }, tLamp: { value: this.lamp.textures[0] }, tSide: { value: this.lamp.textures[1] } });
    const quad = (n, A) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const [k, s] of A) { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.instanceCount = 0; return g; };
    const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.matrixAutoUpdate = false; const s = new THREE.Scene(); s.matrixWorldAutoUpdate = false; s.add(o); return s; };
    this.gBox = quad(MAXB, [['box', 4], ['top', 2]]); this.sBox = mesh(this.gBox, mat(BOXF, G, { vertexShader: BOXV, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide }));
    this.gTree = quad(MAXT, [['at', 4]]); this.sTree = mesh(this.gTree, mat(TREEF, G, { vertexShader: TREEV, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide }));
    this.flora = null; this.fv = -1; this.wood = 0;
    this.gLamp = quad(MAXL, [['at', 4], ['tint', 4]]); this.sLamp = mesh(this.gLamp, mat(LAMPF, G, { vertexShader: LAMPV, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide }));
    this.cam = new THREE.Camera();
    // the houses in squares, so that only those around are looked at
    this.grid = new Map(); for (const b of city.buildings) for (const s of b.shells || []) { const top = (b.pad || 0) + s.y1 + (s.pitched ? (s.roofH || 0) * 0.5 : 0); if (s.y1 - s.y0 < 2.4 || s.y0 > 4) continue; const k = Math.floor((s.x0 + s.x1) / 128) * 4096 + Math.floor((s.z0 + s.z1) / 128); let L = this.grid.get(k); if (!L) this.grid.set(k, L = []); L.push(s.x0, s.z0, s.x1, s.z1, top); }
    this.boards = null;
  }

  // every lit board, blade and big screen of the city throws its light on the street: where, how far, which
  // colour, how strong and from what hour (put together at the first dusk, in squares like the houses)
  signs() {
    const M = this.boards = new Map(), put = (x, y, z, nx, nz, area, c, em, thr) => { const i = Math.min(16, 0.13 * area * em), R = Math.min(46, 9 + 3.4 * Math.sqrt(area)), k = Math.floor(x / 64) * 4096 + Math.floor(z / 64); let L = M.get(k); if (!L) M.set(k, L = []); const o = Math.min(2.4, 0.9 + 0.12 * Math.sqrt(area)); L.push(x + nx * o, y, z + nz * o, R, c[0] * i, c[1] * i, c[2] * i, thr); };
    const mean = [0, 0, 0], A = SIGNS.billboard || []; for (const e of A) for (let i = 0; i < 3; i++) mean[i] += (e.tone ? e.tone[i] : 0.3) / A.length;
    const at = (list, f) => (list && list.length ? list[Math.floor(f * list.length)].tone : null) || mean;
    for (const b of this.city.buildings) {
      for (const s of b.screens || []) { const F = s.F, y = F.oy + s.y0 + s.h / 2, sn = Math.sin(F.yaw), cs = Math.cos(F.yaw); if (s.blade) { const z = (s.z0 + s.z1) / 2; for (const q of [-1, 1]) put(F.wx(s.x, z), y, F.wz(s.x, z), cs * q, -sn * q, (s.z1 - s.z0) * s.h * 0.6, mean, 1.5, 0); } else put(F.wx(s.x, s.z ?? 0.25), y, F.wz(s.x, s.z ?? 0.25), sn, cs, s.w * s.h, mean, s.kind === 'ticker' || s.kind === 'info' ? 0.5 : 1.5, 0); }
      for (const s of b.farSigns || []) { const F = s.F || b.F; if (!F || s.led) continue; const y = F.oy + s.y0, sn = Math.sin(F.yaw), cs = Math.cos(F.yaw);
        if (s.kind === 'vsign') { const h = s.y1 - s.y0, x = F.wx(s.x, 0.6), z = F.wz(s.x, 0.6), c = at(SIGNS.vsign, s.e); for (const q of [-1, 1]) put(x, y + Math.min(h / 2, 6), z, cs * q, -sn * q, s.out * h * 0.7, c, 2.4, 0.25); }
        else if (s.kind === 'roof') put(F.wx(s.x, s.z || 0), y + s.hgt / 2, F.wz(s.x, s.z || 0), sn, cs, s.w * s.hgt, (s.ad && s.ad.tone) || mean, 0.9, 0.3);
        else if (s.kind === 'hsign') put(F.wx(s.x, 0.2), y + s.hgt / 2, F.wz(s.x, 0.2), sn, cs, s.w * s.hgt, at(SIGNS.hsign, s.e), 2, 0.3); }
      for (const q of b.wallAds || []) put(q.x, (b.pad || 0) + q.y0 + q.h / 2, q.z, Math.sin(q.yaw), Math.cos(q.yaw), q.w * q.h, (q.e && q.e.tone) || mean, 1, q.thr);
    }
  }

  // ------------------------------------------------------------- the steps
  // where the grid is to lie, the land and the houses there
  place(x, z) {
    // (drawn into the pair that is not shown)
    const Q = this.pair[LIGHT.uRoofs.value === this.pair[0].roof.texture ? 1 : 0]; this.roof = Q.roof; this.shade = Q.shade; this.G.tRoof.value = Q.roof.texture; this.mSky.uniforms.tShade.value = Q.shade.texture;
    const K = CELL * 8; this.to = { x: Math.round(x / K) * K, z: Math.round(z / K) * K }; const o = this.to, T = this.city.terrain, X = o.x - WIDE / 2, Z = o.z - WIDE / 2, st = WIDE / (E - 1), D = this.landH.image.data; o.y = T ? Math.round(T.s(o.x, o.z)) : 0;
    for (let j = 0, k = 0; j < E; j++) for (let i = 0; i < E; i++) D[k++] = THREE.DataUtils.toHalfFloat(T ? T.s(X + i * st, Z + j * st) - o.y : 0); this.landH.needsUpdate = true;
    const B = this.gBox.attributes.box, H = this.gBox.attributes.top; let n = 0;
    for (let i = Math.floor(X / 64) - 1; i <= Math.floor((X + WIDE) / 64) + 1; i++) for (let j = Math.floor(Z / 64) - 1; j <= Math.floor((Z + WIDE) / 64) + 1; j++) { const L = this.grid.get(i * 4096 + j); if (L) for (let k = 0; k < L.length && n < MAXB; k += 5, n++) { const w = Math.min(0.35, (L[k + 2] - L[k]) * 0.2); B.setXYZW(n, L[k] + w, L[k + 1] + w, L[k + 2] - w, L[k + 3] - w); H.setXY(n, L[k + 4] - o.y, 0); } }
    B.clearUpdateRanges(); H.clearUpdateRanges(); B.addUpdateRange(0, n * 4); H.addUpdateRange(0, n * 2); B.needsUpdate = H.needsUpdate = true; this.gBox.instanceCount = n;
    this.trees(o);
    this.G.uRoof.value.set(X, Z, 1 / WIDE, 0); this.G.uAt.value.set(o.x - SIZE / 2, o.z - SIZE / 2);
  }
  // the trees that stand there by now
  trees(o) {
    const F = this.flora, A = this.gTree.attributes.at, h = SIZE / 2 + 12; let n = 0; if (!F) return;
    for (const b of F.batches) { if (Math.abs(b.x - o.x) > h + b.r || Math.abs(b.z - o.z) > h + b.r) continue; for (const [id, a] of b.m) { const S = F.shapes[id]; if (!S.tree) continue; for (let i = 0; i < a.length && n < MAXT; i += 8, n++) A.setXYZW(n, a[i], a[i + 2], S.R * a[i + 4] * 0.95, a[i + 1] + a[i + 7] - o.y); } }
    A.clearUpdateRanges(); A.addUpdateRange(0, n * 4); A.needsUpdate = true; this.gTree.instanceCount = n; this.wood = n;
  }
  draw(s, m, to, row = -1) { const r = this.r; if (row >= 0) { to.viewport.set(0, row * N, N, N); to.scissor.set(0, row * N, N, N); to.scissorTest = true; } else { to.viewport.set(0, 0, to.width, to.height); to.scissorTest = false; } r.setRenderTarget(to); if (s) r.render(s, this.cam); else { this.q.material = m; this.q.render(r); } }
  roofs() { this.draw(null, this.mLand, this.roof); this.draw(this.sBox, null, this.roof); if (this.wood) this.draw(this.sTree, null, this.roof); }
  lamps() {
    const L = this.world.activeLights(), o = this.to, A = this.gLamp.attributes.at, T = this.gLamp.attributes.tint, k = this.lampK, h = SIZE / 2; let n = 0;
    for (const l of L) {
      if (n >= MAXL) break; const f = l.always ? 1 : Math.min(1, (k - l.thr) / 0.06); if (!(f > 0)) continue; const R = Math.min(26, l.range * 1.7); if (Math.abs(l.x - o.x) > h + R || Math.abs(l.z - o.z) > h + R) continue;
      const i = l.i * Math.min(2.2, l.k || 1) * f * (l.always ? 0.8 : l.range >= 12 ? 2.6 : 1);   // (the lamps on poles light the street by themselves: hardly any painted pool under them)
      A.setXYZW(n, l.x, l.y - 0.15 - o.y, l.z, R); T.setXYZW(n, l.r * i, l.g * i, l.b * i, 0); n++;
    }
    if (!this.boards) this.signs();
    const q = h + 46; for (let i = Math.floor((o.x - q) / 64); i <= Math.floor((o.x + q) / 64); i++) for (let j = Math.floor((o.z - q) / 64); j <= Math.floor((o.z + q) / 64); j++) { const B = this.boards.get(i * 4096 + j); if (B) for (let m = 0; m < B.length && n < MAXL; m += 8) { const R = B[m + 3]; if (Math.abs(B[m] - o.x) > h + R || Math.abs(B[m + 2] - o.z) > h + R) continue; const f = Math.min(1, (k - B[m + 7]) / 0.1); if (!(f > 0)) continue; A.setXYZW(n, B[m], B[m + 1] - o.y, B[m + 2], R); T.setXYZW(n, B[m + 4] * f, B[m + 5] * f, B[m + 6] * f, 0); n++; } }
    A.clearUpdateRanges(); T.clearUpdateRanges(); A.addUpdateRange(0, n * 4); T.addUpdateRange(0, n * 4); A.needsUpdate = T.needsUpdate = true; this.gLamp.instanceCount = n;
  }
  plan(all, sun, lamps) {
    const L = this.steps; L.length = 0; const G = this.G, lv = (f) => LEVELS.map((h, i) => () => { G.uLevel.value = h; f(i); });
    if (all) L.push(() => this.roofs());
    if (all || sun) { if (G.uSunK.value > 0) L.push(() => this.draw(null, this.mShade, this.shade)); L.push(...lv((i) => this.draw(null, this.mSky, this.sky, i))); }
    if (all || lamps) { if (this.lampOn) { L.push(() => this.lamps()); L.push(...lv((i) => { this.clear(this.lamp, i); this.draw(this.sLamp, null, this.lamp, i); })); } else L.push(() => this.clear(this.lamp)); }
    L.push(() => { const t = this.out[1 - this.i], o = this.to, V = LIGHT; this.draw(null, this.mJoin, t); this.i = 1 - this.i; this.at.set(o.x, o.y, o.z); V.uFieldA.value = t.textures[0]; V.uFieldB.value = t.textures[1]; V.uField.value.set(o.x - SIZE / 2, o.z - SIZE / 2, 1 / SIZE, 1); V.uFieldK.value.x = o.y; V.uRoofs.value = this.roof.texture; V.uShade.value = this.shade.texture; V.uRoofR.value.set(o.x - WIDE / 2, o.z - WIDE / 2, 1 / WIDE, o.y); this.n++; });
  }
  clear(t, row = -1) { const r = this.r; if (row >= 0) { t.viewport.set(0, row * N, N, N); t.scissor.set(0, row * N, N, N); t.scissorTest = true; } else { t.viewport.set(0, 0, t.width, t.height); t.scissorTest = false; } r.setRenderTarget(t); r.clear(true, false, false); }

  // cam: where it is looked from; sunDir and how strong it shines; night 0..1; lamps: how far the evening is
  update(cam, sunDir, sunI, night, lamps, now) {
    const G = this.G, p = cam.position, far = Math.max(Math.abs(p.x - this.at.x), Math.abs(p.z - this.at.z)), hop = far > 90; this.lampOn = night > 0.03;
    if (hop || !this.steps.length || now) {
      // (trees that have been loaded since then)
      const F = this.flora, tn = performance.now(); let grown = false; if (F && F.ver !== this.fv && tn - (this.tF || 0) > 2500) { grown = true; this.fv = F.ver; this.tF = tn; }
      const all = hop || far > 14 || now || grown, sk = sunDir.y > 0.02 && sunI > 0.05 ? 1 : 0, sun = sk !== G.uSunK.value || (sk && this.sunAt.angleTo(sunDir) > 0.02);
      const v = this.world.lightsVersion || 0, lk = this.lampOn ? Math.round(lamps * 40) / 40 + 0.0125 : -1, dirty = this.lampOn && this.world.dirtyLights, lm = lk !== this.lampK || (this.lampOn && (dirty || v !== this.ver));
      if (all || sun || lm) {
        // (while the streets around are still being loaded the lamps change with every piece: not each time)
        const t = performance.now(); if (!all && !sun && lk === this.lampK && t - (this.tL || 0) < 700) return; this.tL = t;
        if (all) this.place(p.x, p.z); this.lampK = lk; this.ver = v; if (sun || all) { G.uSunK.value = sk; G.uSun.value.copy(sunDir); this.sunAt.copy(sunDir); } this.plan(all, sun, lm);
      }
    }
    if (!this.steps.length) return;
    const r = this.r, was = r.getRenderTarget(), ac = r.autoClear, a = r.getClearAlpha(), sm = r.shadowMap.autoUpdate, sn = r.shadowMap.needsUpdate; r.getClearColor(_c); r.setClearColor(0, 0); r.autoClear = false; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = false;
    do this.steps.shift()(); while (this.steps.length && (hop || now));
    r.setClearColor(_c, a); r.autoClear = ac; r.shadowMap.autoUpdate = sm; r.shadowMap.needsUpdate = sn; r.setRenderTarget(was);
  }
}
