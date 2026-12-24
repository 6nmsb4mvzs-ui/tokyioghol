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

const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
const DEPTH = /* glsl */`
  uniform highp sampler2D tDepth; uniform vec3 uLin; uniform vec4 uProj;
  float lin( float d ) { return uLin.x / ( uLin.y - d * uLin.z ); }`;

const AO = /* glsl */`
  precision highp float; uniform ivec2 uFull;
  ${DEPTH}
  // where the surface seen at this point of the full-size picture lies (x right, y up, z ahead)
  vec3 at( ivec2 t ) { t = clamp( t, ivec2( 0 ), uFull - 1 ); float z = lin( texelFetch( tDepth, t, 0 ).r ); return vec3( ( ( vec2( t ) + 0.5 ) / vec2( uFull ) * 2.0 - 1.0 + uProj.zw ) * uProj.xy * z, z ); }
  void main() {
    ivec2 t = ivec2( gl_FragCoord.xy ) * 2; vec3 p = at( t ); float z = p.z;
    if ( z > 118.0 ) { gl_FragColor = vec4( 1.0, z, 0.0, 1.0 ); return; }
    vec3 a = at( t + ivec2( 1, 0 ) ) - p, b = p - at( t - ivec2( 1, 0 ) ), c = at( t + ivec2( 0, 1 ) ) - p, e = p - at( t - ivec2( 0, 1 ) );
    vec3 n = normalize( cross( abs( a.z ) < abs( b.z ) ? a : b, abs( c.z ) < abs( e.z ) ? c : e ) ); if ( dot( n, p ) > 0.0 ) n = -n;
    // how far around: a good arm's length, less for what is right before the eye
    float R = min( 1.4, 0.12 + z * 0.3 ), pr = R / ( uProj.y * z ) * 0.5 * float( uFull.y );
    if ( pr < 3.0 ) { gl_FragColor = vec4( 1.0, z, 0.0, 1.0 ); return; }
    float turn = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ), sum = 0.0;
    for ( int i = 0; i < TAPS; i ++ ) {
      float f = ( float( i ) + 0.3 + 0.7 * turn ) / float( TAPS ), g = 6.2832 * ( turn + f * 3.0 ); ivec2 o = ivec2( round( vec2( cos( g ), sin( g ) ) * f * f * pr ) );
      vec3 v = at( t + o ) - p; float l2 = dot( v, v ), w = max( 0.0, 1.0 - l2 / ( R * R ) );
      sum += w * max( 0.0, dot( v, n ) - 0.01 - z * 0.002 ) / ( sqrt( l2 ) + 0.02 );
    }
    float ao = clamp( 1.0 - 2.4 * sum / float( TAPS ), 0.0, 1.0 ); ao *= ao;
    gl_FragColor = vec4( mix( ao, 1.0, smoothstep( 60.0, 115.0, z ) ), z, 0.0, 1.0 );
  }`;

const BLUR = /* glsl */`
  precision highp float; varying vec2 vUv; uniform sampler2D tAO; uniform vec2 uDir;
  void main() {
    vec2 c = texture2D( tAO, vUv ).rg; float s = c.r * 0.3, w = 0.3, k = 26.0 / c.g; if ( c.g > 118.0 ) { gl_FragColor = vec4( c, 0.0, 1.0 ); return; }
    for ( int i = 1; i <= 3; i ++ ) { float g = i == 1 ? 0.22 : i == 2 ? 0.14 : 0.07;
      vec2 a = texture2D( tAO, vUv + uDir * float( i ) ).rg, b = texture2D( tAO, vUv - uDir * float( i ) ).rg;
      float wa = g * max( 0.0, 1.0 - abs( a.g - c.g ) * k ), wb = g * max( 0.0, 1.0 - abs( b.g - c.g ) * k ); s += a.r * wa + b.r * wb; w += wa + wb; }
    gl_FragColor = vec4( s / w, c.g, 0.0, 1.0 );
  }`;

const JOIN = /* glsl */`
  precision highp float; varying vec2 vUv; uniform sampler2D tScene; uniform sampler2D tAO; uniform sampler2D tEye; uniform vec2 uAO; uniform float uK; uniform float uDay;
  uniform vec3 uGlow; uniform vec3 uSunV; uniform float uHaze;
  ${DEPTH}
  void main() {
    vec4 c = texture2D( tScene, vUv ); float z = lin( texture2D( tDepth, vUv ).r );
    if ( uK > 0.0 && z < 118.0 ) {
      // the four nearest spots of the small picture that lie on the same surface
      vec2 h = vUv * uAO - 0.5, i = floor( h ), f = h - i; float s = 0.0, w = 0.0;
      for ( int k = 0; k < 4; k ++ ) { vec2 o = vec2( float( k & 1 ), float( k >> 1 ) ); vec2 t = texture2D( tAO, ( i + o + 0.5 ) / uAO ).rg;
        float q = mix( 1.0 - f.x, f.x, o.x ) * mix( 1.0 - f.y, f.y, o.y ) * ( 1.0 / ( 0.004 + abs( t.g - z ) / z ) ) + 1e-4; s += t.r * q; w += q; }
      c.rgb *= mix( mix( 1.0, s / w, uK ), 1.0, smoothstep( 0.75, 2.2, max( c.r, max( c.g, c.b ) ) ) );
    }
    if ( uHaze > 0.0 && z < uLin.y * 0.95 ) {
      vec3 v = normalize( vec3( ( vUv * 2.0 - 1.0 + uProj.zw ) * uProj.xy, -1.0 ) ); float a = max( 0.0, dot( v, uSunV ) ); a *= a; a *= a;
      c.rgb += uGlow * ( a * 0.75 + a * a * a * 0.5 ) * ( 1.0 - exp( - max( 0.0, z - 12.0 ) * uHaze ) );
    }
    if ( uDay > 0.0 ) {
      float e = mix( 1.0, texture2D( tEye, vec2( 0.5 ) ).r, uDay ), l = max( dot( c.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-5 );
      if ( l < 1.0 ) c.rgb *= e / ( 1.0 + ( e - 1.0 ) * l );
    }
    gl_FragColor = c;
  }`;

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
const small = (n = 4) => { const t = new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType, format: THREE.RGFormat, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); t.texture.generateMipmaps = false; return t; };

export class ScenePicture {
  constructor(w, h) {
    const dt = new THREE.DepthTexture(w, h, THREE.FloatType); dt.minFilter = dt.magFilter = THREE.NearestFilter;
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, depthTexture: dt }); this.rt.texture.generateMipmaps = false;
    this.a = small(); this.b = small(); this.e0 = small(1); this.e1 = small(1); this.q = new FullScreenQuad(); this.on = true;
    const D = { tDepth: { value: dt }, uLin: { value: new THREE.Vector3() }, uProj: { value: new THREE.Vector4() } };
    this.D = D; this.ao = mat(AO, { ...D, uFull: { value: new THREE.Vector2() } }, { TAPS: 12 });
    this.blur = mat(BLUR, { tAO: { value: null }, uDir: { value: new THREE.Vector2() } });
    this.join = mat(JOIN, { ...D, tScene: { value: this.rt.texture }, tAO: { value: this.a.texture }, uAO: { value: new THREE.Vector2() }, uK: { value: 0 }, tEye: { value: null }, uDay: { value: 0 }, uGlow: { value: new THREE.Color() }, uSunV: { value: new THREE.Vector3() }, uHaze: { value: 0 } });
    this.eye = mat(EYE, { tScene: { value: this.rt.texture }, tEye: { value: null }, uStep: { value: 1 } });
    // the air and the eye of this frame (main.js): how much of it is day, towards the sun, its glow, haze per metre
    this.air = { day: 0, sun: new THREE.Vector3(0, 1, 0), glow: new THREE.Color(), haze: 0 };
    this.setSize(w, h);
  }
  setSize(w, h) {
    this.rt.setSize(w, h); const x = Math.max(2, w >> 1), y = Math.max(2, h >> 1); this.a.setSize(x, y); this.b.setSize(x, y);
    this.ao.uniforms.uFull.value.set(w, h); this.join.uniforms.uAO.value.set(x, y); this.w = x; this.h = y;
  }
  pass(r, m, to) { this.q.material = m; r.setRenderTarget(to); this.q.render(r); }
  // from the finished scene (drawn with this camera) to `out`; own: a room of the story, in its own light
  finish(r, cam, out, dt, own) {
    const J = this.join.uniforms, A = this.air, e = cam.projectionMatrix.elements, n = cam.near, f = cam.far; J.uK.value = this.on ? 1 : 0;
    this.D.uLin.value.set(n * f, f, f - n); this.D.uProj.value.set(1 / e[0], 1 / e[5], e[8], e[9]);
    if (this.on) {
      this.pass(r, this.ao, this.a);
      const B = this.blur.uniforms; B.tAO.value = this.a.texture; B.uDir.value.set(1 / this.w, 0); this.pass(r, this.blur, this.b);
      B.tAO.value = this.b.texture; B.uDir.value.set(0, 1 / this.h); this.pass(r, this.blur, this.a);
    }
    J.uDay.value = own ? 0 : A.day; J.uHaze.value = own ? 0 : A.haze;
    if (J.uHaze.value > 0) { J.uSunV.value.copy(A.sun).transformDirection(cam.matrixWorldInverse); J.uGlow.value.copy(A.glow); }
    if (J.uDay.value > 0) {
      const E = this.eye.uniforms, t = this.e0; E.tEye.value = this.e1.texture; E.uStep.value = this.fresh ? 1 : 1 - Math.exp(-dt * 1.6); this.pass(r, this.eye, t); this.e0 = this.e1; this.e1 = t; J.tEye.value = t.texture; this.fresh = false;
    } else this.fresh = true;
    this.pass(r, this.join, out);
  }
}
