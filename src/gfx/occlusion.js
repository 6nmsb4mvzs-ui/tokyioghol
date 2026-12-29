// The picture of the 3D scene, and the soft darkening where things meet.
//
// The scene is drawn into a target of its own with smooth edges (multisampled); everything after
// it works on plain pictures of the same size, which need no smoothing and cost a quarter of the
// memory traffic. From the depth of that picture the ambient occlusion is worked out at half
// size: how much of the sky each spot is cut off from by what stands around it (a wheel on the
// road, a person against a wall, the corner under an eave). It is blurred along the surfaces, not
// across their edges, and laid over the picture; lamps, signs and windows stay as bright as they are.
//
// By day the eye gets used to the shade: the picture's own brightness (measured on the graphics
// card, never read back) lifts a dark lane or a wood while sunlit walls keep their colour, and the
// air towards a low sun glows with the distance.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { LIGHT } from './citylight.js';

const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
const DEPTH = /* glsl */`
  uniform highp sampler2D tDepth; uniform vec3 uLin; uniform vec4 uProj;
  float lin( float d ) { return uLin.x / ( uLin.y - d * uLin.z ); }`;

const AO = /* glsl */`
  precision highp float; uniform ivec2 uFull; uniform vec4 uKey;
  ${DEPTH}
  // where the surface seen at this point of the full-size picture lies (x right, y up, z ahead)
  vec3 at( ivec2 t ) { t = clamp( t, ivec2( 0 ), uFull - 1 ); float z = lin( texelFetch( tDepth, t, 0 ).r ); return vec3( ( ( vec2( t ) + 0.5 ) / vec2( uFull ) * 2.0 - 1.0 + uProj.zw ) * uProj.xy * z, z ); }
  void main() {
    ivec2 t = ivec2( gl_FragCoord.xy ) * 2; vec3 p = at( t ); float z = p.z;
    if ( z > 118.0 ) { gl_FragColor = vec4( 1.0, z, 1.0, 1.0 ); return; }
    vec3 a = at( t + ivec2( 1, 0 ) ) - p, b = p - at( t - ivec2( 1, 0 ) ), c = at( t + ivec2( 0, 1 ) ) - p, e = p - at( t - ivec2( 0, 1 ) ), V = - normalize( p );
    // (the first column and row have no neighbour before them)
    vec3 n = normalize( cross( t.x < 1 || ( t.x < uFull.x - 1 && abs( a.z ) < abs( b.z ) ) ? a : b, t.y < 1 || ( t.y < uFull.y - 1 && abs( c.z ) < abs( e.z ) ) ? c : e ) ); if ( dot( n, p ) > 0.0 ) n = - n;
    // (sixteen different turns that repeat every four points: exactly what the blur afterwards evens out)
    ivec2 pt = ivec2( gl_FragCoord.xy ); float turn = float( ( ( ( pt.x + pt.y ) & 3 ) << 2 ) + ( pt.x & 3 ) ) / 16.0, turn2 = float( ( pt.y - pt.x ) & 3 ) / 4.0, ao = 1.0, near = 1.0;
    // how far around: a good two arms' length, less for what is right before the eye
    float R = min( 2.3, 0.12 + z * 0.34 ), px = 0.5 * float( uFull.y ) / ( uProj.y * z ), pr = R * px;
    if ( pr > 3.0 ) {
      // along each line through the spot: how high its neighbours stand on both sides, and how much light
      // the gap between them lets in (Jimenez et al., Practical Realtime Strategies for Accurate Indirect Occlusion)
      float sum = 0.0;
      for ( int i = 0; i < SLICES; i ++ ) {
        float g = ( float( i ) + turn ) * 3.14159265 / float( SLICES ); vec2 o = vec2( cos( g ), sin( g ) ); vec3 D = vec3( o, 0.0 ), U = D - dot( D, V ) * V, A = normalize( cross( D, V ) ), q = n - A * dot( n, A );
        float len = max( length( q ), 1e-4 ), N = sign( dot( U, q ) ) * acos( clamp( dot( q, V ) / len, - 1.0, 1.0 ) ); vec2 h = vec2( - 1.0 );
        for ( int k = 0; k < STEPS; k ++ ) {
          float f = ( float( k ) + 0.25 + 0.75 * turn2 ) / float( STEPS ); vec2 m = o * max( 1.3, f * f * pr );
          ivec2 a = t + ivec2( round( m ) ), c = t - ivec2( round( m ) ); vec3 u = at( a ) - p, v = at( c ) - p; float lu = length( u ), lv = length( v );
          if ( a.x >= 0 && a.y >= 0 && a.x < uFull.x && a.y < uFull.y ) h.x = max( h.x, mix( - 1.0, dot( u, V ) / max( lu, 1e-4 ) - 0.02, clamp( 1.6 - 1.6 * lu / R, 0.0, 1.0 ) ) );
          if ( c.x >= 0 && c.y >= 0 && c.x < uFull.x && c.y < uFull.y ) h.y = max( h.y, mix( - 1.0, dot( v, V ) / max( lv, 1e-4 ) - 0.02, clamp( 1.6 - 1.6 * lv / R, 0.0, 1.0 ) ) );
        }
        float hx = N + min( acos( h.x ) - N, 1.5707963 ), hy = N + max( - acos( h.y ) - N, - 1.5707963 ), sn = sin( N ), cn = cos( N );
        sum += len * 0.25 * ( ( cn + 2.0 * hx * sn - cos( 2.0 * hx - N ) ) + ( cn + 2.0 * hy * sn - cos( 2.0 * hy - N ) ) );
      }
      ao = mix( clamp( sum / float( SLICES ), 0.0, 1.0 ), 1.0, smoothstep( 60.0, 115.0, z ) ); ao = pow( ao, 1.35 );
    }
    // the last hand's breadth of a shadow, where a shoe or a tyre stands on the ground: finer than the shadow map
    if ( uKey.w > 0.0 && z < 18.0 ) {
      float s = 0.0, L = min( 0.05 + z * 0.02, 0.2 ); vec3 q = p + n * ( 0.004 + z * 0.0016 );
      for ( int i = 0; i < 7; i ++ ) {
        vec3 r = q + uKey.xyz * L * ( float( i ) + 0.4 + 0.6 * fract( turn + turn2 * 0.25 ) ) / 7.0; vec2 m = ( r.xy / ( r.z * uProj.xy ) - uProj.zw ) * 0.5 + 0.5; if ( r.z < 0.05 || m.x < 0.0 || m.y < 0.0 || m.x > 1.0 || m.y > 1.0 ) break;
        float d = r.z - at( ivec2( m * vec2( uFull ) ) ).z; if ( d > 0.004 + z * 0.0012 && d < 0.09 + z * 0.008 ) s = max( s, 1.0 - float( i ) * 0.1 );
      }
      near = 1.0 - s * uKey.w * ( 1.0 - smoothstep( 9.0, 18.0, z ) );
    }
    gl_FragColor = vec4( ao, z, near, 1.0 );
  }`;

const BLUR = /* glsl */`
  precision highp float; varying vec2 vUv; uniform sampler2D tAO; uniform vec2 uDir;
  void main() {
    vec3 c = texture2D( tAO, vUv ).rgb; vec2 s = c.rb * 0.3; float w = 0.3, k = 26.0 / c.g; if ( c.g > 118.0 ) { gl_FragColor = vec4( c, 1.0 ); return; }
    for ( int i = 1; i <= 3; i ++ ) { float g = i == 1 ? 0.22 : i == 2 ? 0.14 : 0.07;
      vec3 a = texture2D( tAO, vUv + uDir * float( i ) ).rgb, b = texture2D( tAO, vUv - uDir * float( i ) ).rgb;
      float wa = g * max( 0.0, 1.0 - abs( a.g - c.g ) * k ), wb = g * max( 0.0, 1.0 - abs( b.g - c.g ) * k ); s += a.rb * wa + b.rb * wb; w += wa + wb; }
    s /= w; gl_FragColor = vec4( s.x, c.g, s.y, 1.0 );
  }`;

const JOIN = /* glsl */`
  precision highp float; varying vec2 vUv; uniform sampler2D tScene; uniform sampler2D tAO; uniform sampler2D tEye; uniform vec2 uAO; uniform float uK; uniform float uDay;
  uniform vec3 uGlow; uniform vec3 uSunV; uniform float uHaze; uniform vec3 uAir; uniform vec4 uAirK; uniform vec3 uUpV; uniform float uEdge; uniform ivec2 uFull; uniform sampler2D tVol; uniform vec3 uVolN; uniform vec3 uMist; uniform vec3 uMistC;
  ${DEPTH}
  float near1( ivec2 t ) { return 1.0 / lin( texelFetch( tDepth, clamp( t, ivec2( 0 ), uFull - 1 ), 0 ).r ); }
  void main() {
    // (alpha: how much of the light here comes from all around, see citylight.js)
    vec4 c = texture2D( tScene, vUv ); float z = lin( texture2D( tDepth, vUv ).r ), share = min( abs( c.a ), 1.0 );
    if ( uK > 0.0 && z < 118.0 ) {
      // the four nearest spots of the small picture that lie on the same surface
      // (each of its points was taken at an even point of this one)
      vec2 h = floor( gl_FragCoord.xy ) * 0.5, i = floor( h ), f = h - i, s = vec2( 0.0 ); float w = 0.0;
      for ( int k = 0; k < 4; k ++ ) { vec2 o = vec2( float( k & 1 ), float( k >> 1 ) ); vec3 t = texture2D( tAO, ( i + o + 0.5 ) / uAO ).rgb;
        float q = mix( 1.0 - f.x, f.x, o.x ) * mix( 1.0 - f.y, f.y, o.y ) * ( 1.0 / ( 0.004 + abs( t.g - z ) / z ) ) + 1e-4; s += t.rb * q; w += q; }
      s /= w; float hi = 1.0 - smoothstep( 1.0, 2.4, max( c.r, max( c.g, c.b ) ) );
      // (light thrown back between close surfaces keeps their colour: corners of a coloured wall do not turn grey)
      vec3 tone = c.rgb / max( max( c.r, max( c.g, c.b ) ), 1e-4 ), dim = pow( vec3( s.x ), mix( vec3( 1.0 ), vec3( 1.25 ) - 0.45 * tone, 0.6 ) );
      c.rgb *= mix( vec3( 1.0 ), dim, uK * max( share, 0.12 * hi ) ) * mix( 1.0, s.y, ( 1.0 - share ) * hi );
    }
    // edges as if they were broken by a finger's breadth: they catch a little light, inner corners lose
    // some (planes stay planes in 1 / distance, so only bends are found). Not on people: c.a < 0
    ivec2 rim = min( ivec2( gl_FragCoord.xy ), uFull - 1 - ivec2( gl_FragCoord.xy ) );
    if ( uEdge > 0.0 && c.a >= 0.0 && z < 24.0 && z > 0.5 && min( rim.x, rim.y ) >= 4 ) {
      float pa = uProj.y * 2.0 / float( uFull.y ), i0 = 1.0 / z; int o = int( clamp( 0.011 * i0 / pa + 0.5, 1.0, 4.0 ) ); ivec2 t = ivec2( gl_FragCoord.xy );
      vec2 k = ( 2.0 * i0 - vec2( near1( t + ivec2( o, 0 ) ) + near1( t - ivec2( o, 0 ) ), near1( t + ivec2( 0, o ) ) + near1( t - ivec2( 0, o ) ) ) ) * z / ( pa * float( o ) );
      vec2 q = abs( k ); q = smoothstep( 0.35, 1.5, q ) * ( 1.0 - smoothstep( 4.0, 9.0, q ) ) * sign( k ); float e = clamp( q.x + q.y, - 1.0, 1.0 ) * ( 1.0 - smoothstep( 9.0, 24.0, z ) );
      c.rgb *= 1.0 + uEdge * ( e > 0.0 ? e : 0.8 * e );
    }
    if ( z < uLin.y * 0.95 ) {
      vec3 v = vec3( ( vUv * 2.0 - 1.0 + uProj.zw ) * uProj.xy, - 1.0 ); float far_ = length( v ), d = max( 0.0, z * far_ - uAirK.y ); v /= far_;
      float up = dot( v, uUpV );
      // the air lies thicker close to the ground: along a line that climbs there is less of it
      if ( uAirK.x > 0.0 ) {
        float y = d * up * uAirK.z, m = uAirK.w * ( abs( y ) > 1e-3 ? ( 1.0 - exp( - y ) ) / y : 1.0 ), a = 1.0 - exp( - d * uAirK.x * min( m, 2.5 ) );
        float s = max( 0.0, dot( v, uSunV ) ); c.rgb = mix( c.rgb, uAir + uGlow * s * s * 0.35, a );
      }
      if ( uHaze > 0.0 ) { float a = max( 0.0, dot( v, uSunV ) ); a *= a; a *= a; c.rgb += uGlow * ( a * 0.75 + a * a * a * 0.5 ) * ( 1.0 - exp( - max( 0.0, z - 12.0 ) * uHaze ) ); }
    }
    if ( uVolN.z > 0.0 ) {
      vec2 h = vUv * uVolN.xy - 0.5, i = floor( h ), f = h - i; vec4 s = vec4( 0.0 ); float zz = min( z, 300.0 ), sw = 0.0;
      for ( int k = 0; k < 4; k ++ ) { ivec2 o = ivec2( k & 1, k >> 1 ); ivec2 u = clamp( ivec2( i ) + o, ivec2( 0 ), ivec2( uVolN.xy ) - 1 ); float there = min( lin( texelFetch( tDepth, min( u * 4 + 2, uFull - 1 ), 0 ).r ), 300.0 ), q = mix( 1.0 - f.x, f.x, float( o.x ) ) * mix( 1.0 - f.y, f.y, float( o.y ) ) / ( 0.02 + abs( there - zz ) / zz ) + 1e-4; s += texelFetch( tVol, u, 0 ) * q; sw += q; }
      s /= sw; c.rgb = c.rgb * s.a + s.rgb;
    }
    // the fog where the picture is made with less: one even layer
    if ( uMist.x > 0.0 ) {
      vec3 v = vec3( ( vUv * 2.0 - 1.0 + uProj.zw ) * uProj.xy, - 1.0 ); float k = length( v ), d = max( 0.0, min( z * k, 210.0 ) - 6.0 ), y = d * dot( v / k, uUpV ) * uMist.y;
      c.rgb = mix( c.rgb, uMistC, 1.0 - exp( - d * uMist.x * uMist.z * min( abs( y ) > 1e-3 ? ( 1.0 - exp( - y ) ) / y : 1.0, 4.0 ) ) );
    }
    if ( uDay > 0.0 ) {
      float e = mix( 1.0, texture2D( tEye, vec2( 0.5 ) ).r, uDay ), l = max( dot( c.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-5 );
      if ( l < 1.0 ) c.rgb *= e / ( 1.0 + ( e - 1.0 ) * l );
    }
    gl_FragColor = vec4( c.rgb, 1.0 );
  }`;

// light one can see in the air: sunlight between the houses while it comes in low, the glow around
// lamps and signs at night, more of it in rain and mist, and thin fog that lies on the ground in slowly
// drifting banks (a sixteenth of the picture's points, then smoothed). rgb: what the air adds, a: what it lets through
const VOL = /* glsl */`
  precision highp float; uniform ivec2 uFull; uniform mat4 uCamW; uniform vec4 uVol; uniform vec3 uSunC; uniform vec3 uSunD;
  uniform sampler2D uFieldA; uniform sampler2D uFieldB; uniform vec4 uField; uniform vec4 uFieldK; uniform sampler2D uShade; uniform vec4 uRoofR;
  uniform vec4 uFog; uniform vec3 uFogC; uniform vec2 uDrift;       // how thick, how fast it thins upwards, ground if unknown, light of lamps in it
  ${DEPTH}
  float hash( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
  float cloud( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hash( i ), hash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( hash( i + vec2( 0.0, 1.0 ) ), hash( i + 1.0 ), f.x ), f.y ); }
  void main() {
    ivec2 t = min( ivec2( gl_FragCoord.xy ) * 4 + 2, uFull - 1 ); float z = lin( texelFetch( tDepth, t, 0 ).r );
    vec3 v = vec3( ( ( vec2( t ) + 0.5 ) / vec2( uFull ) * 2.0 - 1.0 + uProj.zw ) * uProj.xy, - 1.0 ); float k = length( v ), len = min( z * k, uFog.x > 0.0 ? 210.0 : uVol.z ); vec3 d = mat3( uCamW ) * ( v / k ), o = uCamW[ 3 ].xyz, sum = vec3( 0.0 ), fog = vec3( 0.0 ); float clear = 1.0; int n = uFog.x > 0.0 ? 18 : 12;
    float turn = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ), sun = 0.0;
    for ( int i = 0; i < n; i ++ ) {
      float s = ( float( i ) + turn ) / float( n ), far_ = len * s * s; vec3 p = o + d * far_, lamp = vec3( 0.0 ); float w = 2.0 * s * len / float( n ), up = p.y - uFog.z;
      if ( uVol.x > 0.0 || uFog.x > 0.0 ) {
        vec2 u = ( p.xz - uField.xy ) * uField.z; if ( u.x > 0.01 && u.x < 0.99 && u.y > 0.01 && u.y < 0.99 ) {
          vec2 g = vec2( u.x, u.y * 0.25 ); float h = p.y - uFieldK.x - texture2D( uFieldB, g ).w, l = clamp( h < 5.0 ? ( h - 1.2 ) / 3.8 : h < 13.0 ? 1.0 + ( h - 5.0 ) / 8.0 : 2.0 + ( h - 13.0 ) / 17.0, 0.0, 3.0 ), j = min( floor( l ), 2.0 );
          g.y += j * 0.25; lamp = mix( texture2D( uFieldA, g ).rgb, texture2D( uFieldA, g + vec2( 0.0, 0.25 ) ).rgb, l - j ) * exp( - max( 0.0, h - 14.0 ) * 0.06 ); up = h; if ( far_ < uVol.z ) sum += lamp * w; }
      }
      if ( uVol.y > 0.0 ) { vec2 u = ( p.xz - uRoofR.xy ) * uRoofR.z; sun += w * ( u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0 ? smoothstep( - 1.2, 1.2, p.y - uRoofR.w - texture2D( uShade, u ).r ) : 1.0 ); }
      if ( uFog.x > 0.0 ) {
        float bank = cloud( p.xz * 0.017 + uDrift + vec2( p.y * 0.03, 0.0 ) ) * 0.65 + cloud( p.xz * 0.061 - uDrift * 1.7 + vec2( 0.0, p.y * 0.09 ) ) * 0.35;
        float thick = uFog.x * exp( - max( up, 0.0 ) * uFog.y ) * ( 0.3 + 1.5 * smoothstep( 0.28, 0.72, bank ) ) * smoothstep( - 4.0, - 1.0, up ) * smoothstep( 1.5, 14.0, far_ ), q = exp( - thick * w );
        lamp = mix( lamp, vec3( dot( lamp, vec3( 0.3, 0.59, 0.11 ) ) ), 0.35 ) * uFog.w; lamp /= 1.0 + 2.2 * max( lamp.r, max( lamp.g, lamp.b ) );
        fog += clear * ( 1.0 - q ) * ( uFogC + lamp ); clear *= q;
      }
    }
    // (much more light goes on in its own direction than to the side)
    sum = mix( sum, vec3( dot( sum, vec3( 0.3, 0.59, 0.11 ) ) ), 0.45 );
    float a = max( 0.0, dot( d, uSunD ) ); a = 0.16 + 0.5 * a * a + 1.5 * pow( a, 9.0 );
    sum = sum * uVol.x; sum /= 1.0 + 3.4 * max( sum.r, max( sum.g, sum.b ) ); gl_FragColor = vec4( sum + uSunC * ( sun * uVol.y * a ) + fog, clear );
  }`;
const SOFT = /* glsl */`
  precision highp float; uniform sampler2D tVol; uniform ivec2 uFull;
  ${DEPTH}
  float deep( ivec2 t ) { return min( lin( texelFetch( tDepth, min( t * 4 + 2, uFull - 1 ), 0 ).r ), 300.0 ); }
  void main() { ivec2 t = ivec2( gl_FragCoord.xy ), n = textureSize( tVol, 0 ) - 1; float z = deep( t ), sw = 0.0; vec4 s = vec4( 0.0 );
    for ( int j = - 2; j <= 2; j ++ ) for ( int i = - 2; i <= 2; i ++ ) { if ( abs( i * j ) == 4 ) continue; ivec2 u = clamp( t + ivec2( i, j ), ivec2( 0 ), n ); float w = 1.0 / ( 0.05 + abs( deep( u ) - z ) / z ); s += texelFetch( tVol, u, 0 ) * w; sw += w; }
    gl_FragColor = s / sw; }`;

// how much the shade is to be lifted, following the picture with a little delay (one single point)
const EYE = /* glsl */`
  precision highp float; uniform sampler2D tScene; uniform sampler2D tEye; uniform float uStep;
  void main() {
    float s = 0.0, w = 0.0;
    for ( int y = 0; y < 9; y ++ ) for ( int x = 0; x < 12; x ++ ) {
      vec2 u = ( vec2( float( x ), float( y ) ) + 0.5 ) / vec2( 12.0, 9.0 ); vec2 d = u - 0.5; float k = 1.0 - dot( d, d ) * 1.2;
      s += k * log( clamp( dot( texture2D( tScene, u ).rgb, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.004, 0.8 ) ); w += k; }
    float e = clamp( 0.2 / exp( s / w ), 1.0, 2.7 ), was = texture2D( tEye, vec2( 0.5 ) ).r;
    // (a broken pixel must not stay in the eye)
    if ( ! ( e >= 1.0 && e <= 2.7 ) ) e = 1.0;
    gl_FragColor = vec4( was > 0.5 && was < 3.0 ? mix( was, e, uStep ) : e, 0.0, 0.0, 1.0 );
  }`;

const mat = (frag, uniforms, defines = {}) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, defines, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false });
const small = (n = 4, format = THREE.RGFormat) => { const t = new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType, format, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); t.texture.generateMipmaps = false; return t; };

const _v = new THREE.Vector3();
const FOGGY = 0.0098, THIN = 1 / 11;            // the thickest fog: per metre at the ground, and how it thins out upwards

export class ScenePicture {
  constructor(w, h) {
    const dt = new THREE.DepthTexture(w, h, THREE.FloatType); dt.minFilter = dt.magFilter = THREE.NearestFilter;
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, depthTexture: dt }); this.rt.texture.generateMipmaps = false;
    this.a = small(4, THREE.RGBAFormat); this.b = small(4, THREE.RGBAFormat); this.e0 = small(1); this.e1 = small(1); this.q = new FullScreenQuad(); this.on = true;
    const D = { tDepth: { value: dt }, uLin: { value: new THREE.Vector3() }, uProj: { value: new THREE.Vector4() } };
    this.D = D; this.ao = mat(AO, { ...D, uFull: { value: new THREE.Vector2() }, uKey: { value: new THREE.Vector4() } }, { SLICES: 2, STEPS: 4 });
    this.blur = mat(BLUR, { tAO: { value: null }, uDir: { value: new THREE.Vector2() } });
    this.join = mat(JOIN, { ...D, tScene: { value: this.rt.texture }, tAO: { value: this.a.texture }, uAO: { value: new THREE.Vector2() }, uK: { value: 0 }, tEye: { value: null }, uDay: { value: 0 }, uGlow: { value: new THREE.Color() }, uSunV: { value: new THREE.Vector3() }, uHaze: { value: 0 }, uAir: { value: new THREE.Color() }, uAirK: { value: new THREE.Vector4() }, uUpV: { value: new THREE.Vector3() }, uEdge: { value: 0.2 }, uFull: { value: new THREE.Vector2() } });
    this.va = small(4, THREE.RGBAFormat); this.vb = small(4, THREE.RGBAFormat); this.volume = true;
    this.vol = mat(VOL, { ...D, uFull: { value: new THREE.Vector2() }, uCamW: { value: new THREE.Matrix4() }, uVol: { value: new THREE.Vector4(0, 0, 70, 0) }, uSunC: { value: new THREE.Color() }, uSunD: { value: new THREE.Vector3() }, uFieldA: LIGHT.uFieldA, uFieldB: LIGHT.uFieldB, uField: LIGHT.uField, uFieldK: LIGHT.uFieldK, uShade: LIGHT.uShade, uRoofR: LIGHT.uRoofR, uFog: { value: new THREE.Vector4() }, uFogC: { value: new THREE.Color() }, uDrift: { value: new THREE.Vector2() } });
    this.soft = mat(SOFT, { ...D, uFull: this.vol.uniforms.uFull, tVol: { value: this.va.texture } }); Object.assign(this.join.uniforms, { tVol: { value: this.vb.texture }, uVolN: { value: new THREE.Vector3() }, uMist: { value: new THREE.Vector3() }, uMistC: { value: this.vol.uniforms.uFogC.value } }); this.banks = true;
    this.eye = mat(EYE, { tScene: { value: this.rt.texture }, tEye: { value: null }, uStep: { value: 1 } });
    // the air and the eye of this frame (main.js): how much of it is day, towards the sun, its glow, haze per metre
    this.air = { day: 0, sun: new THREE.Vector3(0, 1, 0), glow: new THREE.Color(), haze: 0, tint: new THREE.Color(), thick: 0, from: 25, fall: 1 / 60, ground: 0, key: new THREE.Vector3(0, 1, 0), keyK: 0, lampV: 0, sunV: 0, sunC: new THREE.Color(), fog: 0, fogL: 0, fogC: new THREE.Color(), drift: new THREE.Vector2() }; this.edge = 0.2;
    this.setSize(w, h);
  }
  setSize(w, h) {
    this.rt.setSize(w, h); const x = Math.max(2, w >> 1), y = Math.max(2, h >> 1); this.a.setSize(x, y); this.b.setSize(x, y);
    this.ao.uniforms.uFull.value.set(w, h); this.join.uniforms.uFull.value.set(w, h); this.join.uniforms.uAO.value.set(x, y); this.w = x; this.h = y;
    const vx = Math.max(2, Math.ceil(w / 4)), vy = Math.max(2, Math.ceil(h / 4)); this.va.setSize(vx, vy); this.vb.setSize(vx, vy); this.vol.uniforms.uFull.value.set(w, h); this.join.uniforms.uVolN.value.set(vx, vy, 0);
  }
  pass(r, m, to) { this.q.material = m; r.setRenderTarget(to); this.q.render(r); }
  // from the finished scene (drawn with this camera) to `out`; own: a room of the story, in its own light
  finish(r, cam, out, dt, own) {
    const J = this.join.uniforms, A = this.air, e = cam.projectionMatrix.elements, n = cam.near, f = cam.far; J.uK.value = this.on ? 1 : 0;
    this.D.uLin.value.set(n * f, f, f - n); this.D.uProj.value.set(1 / e[0], 1 / e[5], e[8], e[9]);
    if (this.on) {
      // (in the picture's own space, z ahead)
      const K = this.ao.uniforms.uKey.value; _v.copy(A.key).transformDirection(cam.matrixWorldInverse); K.set(_v.x, _v.y, -_v.z, own ? 0 : A.keyK);
      this.pass(r, this.ao, this.a);
      const B = this.blur.uniforms; B.tAO.value = this.a.texture; B.uDir.value.set(1 / this.w, 0); this.pass(r, this.blur, this.b);
      B.tAO.value = this.b.texture; B.uDir.value.set(0, 1 / this.h); this.pass(r, this.blur, this.a);
    }
    const fog = own || A.fog < 0.01 ? 0 : A.fog * FOGGY, banks = fog > 0 && this.banks, seen = this.volume && !own && LIGHT.uField.value.w > 0 && (banks || (this.on && (A.lampV > 0 || A.sunV > 0))); J.uVolN.value.z = seen ? 1 : 0;
    J.uMist.value.set(seen && banks ? 0 : fog * 1.4, THIN, Math.exp(-Math.max(0, cam.matrixWorld.elements[13] - A.ground) * THIN));
    J.uMistC.value.copy(A.fogC);
    if (seen) { const V = this.vol.uniforms; V.uCamW.value.copy(cam.matrixWorld); V.uVol.value.set(this.on ? A.lampV : 0, this.on ? A.sunV : 0, 70, 0); V.uFog.value.set(banks ? fog : 0, THIN, A.ground, A.fogL); V.uDrift.value.copy(A.drift); V.uSunC.value.copy(A.sunC); V.uSunD.value.copy(A.sun); this.pass(r, this.vol, this.va); this.pass(r, this.soft, this.vb); }
    J.uDay.value = own ? 0 : A.day; J.uHaze.value = own ? 0 : A.haze; J.uEdge.value = this.on ? this.edge : 0;
    J.uSunV.value.copy(A.sun).transformDirection(cam.matrixWorldInverse); J.uGlow.value.copy(A.glow); J.uUpV.value.set(0, 1, 0).transformDirection(cam.matrixWorldInverse); J.uAir.value.copy(A.tint);
    J.uAirK.value.set(own ? 0 : A.thick, A.from, A.fall, Math.exp(-Math.max(0, cam.matrixWorld.elements[13] - A.ground - 10) * A.fall));
    if (J.uDay.value > 0) {
      const E = this.eye.uniforms, t = this.e0; E.tEye.value = this.e1.texture; E.uStep.value = this.fresh ? 1 : 1 - Math.exp(-dt * 1.6); this.pass(r, this.eye, t); this.e0 = this.e1; this.e1 = t; J.tEye.value = t.texture; this.fresh = false;
    } else this.fresh = true;
    this.pass(r, this.join, out);
  }
}
