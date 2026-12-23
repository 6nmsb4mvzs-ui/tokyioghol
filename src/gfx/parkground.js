// What the ground of a park looks like: grass, meadow and wood floor flowing into each other,
// worn earth, trails with ragged edges, asphalt and stone paths with a stone edging, moss, wet
// shores, fallen leaves and petals. Painted per pixel from the park's two maps (park/map.js).
import { L } from './textures.js';

export const GLSL_PARK_HEAD = /* glsl */`
  uniform sampler2D uPkA; uniform sampler2D uPkB; uniform vec4 uPkRect; uniform vec4 uEarth;`;
export const GLSL_PARK = /* glsl */`
  vec3 pkL(float layer, vec2 uv) { return texture(uAlbedoArr, vec3(uv, layer)).rgb; }
  // small loose things on the ground (leaves, petals, blossoms): 0..1 cover, and a number per piece
  float pkBits(vec2 p, float dens, float size, out float id) {
    vec2 c = floor(p); float m = 0.0; id = 0.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 q = c + vec2(float(i), float(j)); float h = h12(q + 3.7); if (h > dens) continue;
      vec2 o = q + vec2(h12(q + 11.3), h12(q + 27.9)); float a = h12(q + 41.1) * 6.283; vec2 d = p - o; d = vec2(d.x * cos(a) + d.y * sin(a), (d.y * cos(a) - d.x * sin(a)) * 1.7);
      float r = size * (0.6 + 0.6 * h12(q + 5.5)), e = 1.0 - smoothstep(r * 0.75, r, length(d)); if (e > m) { m = e; id = h12(q + 71.7); }
    }
    return m;
  }
  // hard: how much of a paved (or beaten) surface it is, for puddles
  vec4 parkGround(vec3 w, float dist, out float hard) {
    vec2 p = w.xz, st = (p - uPkRect.xy) / uPkRect.zw; vec4 A = texture2D(uPkA, st), B = texture2D(uPkB, st);
    vec3 D = (A.rgb - 0.50196) * 8.0; float cover = A.a;
    vec4 n1 = texture2D(uDetail, p * 0.23 + 0.11), n2 = texture2D(uDetail, p * 0.061 + 0.53), n3 = texture2D(uDetail, p * 0.0127 + 0.29);
    float fine = 1.0 - smoothstep(18.0, 60.0, dist), rag = (n1.g - 0.5) * 0.9 + (n2.g - 0.5) * 0.7;
    // --- grass: two looks at different scales, laid over each other so that no tile shows
    vec3 ga = pkL(${L.GRASS}.0, p * 0.25), gb = pkL(${L.GRASS}.0, vec2(p.y, -p.x) * 0.091 + p.x * 0.031), g = mix(ga, gb, 0.35 + 0.3 * n2.r) * 1.25;
    float lush = clamp(n3.a * 0.7 + n2.a * 0.5 - 0.1, 0.0, 1.0);
    g *= mix(vec3(1.12, 1.0, 0.66), vec3(0.78, 1.04, 0.7), smoothstep(0.3, 0.7, lush));
    float mead = smoothstep(0.32, 0.5, cover) * (1.0 - smoothstep(0.62, 0.8, cover)), wood = smoothstep(0.6, 0.82, cover + rag * 0.16);
    g *= mix(vec3(1.0), vec3(0.94, 0.9, 0.74), mead);
    // mown stripes, barely there
    g *= 1.0 + 0.035 * (1.0 - smoothstep(0.2, 0.34, cover)) * sin(p.x * 1.15 + p.y * 0.42) * fine;
    g = mix(g, dot(g, vec3(0.36, 0.5, 0.14)) * vec3(1.5, 1.22, 0.66), uEarth.x * (0.55 + 0.35 * n2.g));
    g = mix(g, g * vec3(1.02, 1.16, 0.74), uEarth.z * 0.6);
    // --- the floor of a wood: dark earth, moss, old leaves
    vec3 soil = pkL(${L.DIRT}.0, p * 0.31) * mix(vec3(0.62, 0.55, 0.44), vec3(0.86, 0.76, 0.6), n2.g);
    vec3 floorC = soil * (0.75 + 0.5 * n1.r); float id; 
    float bits = fine > 0.01 ? pkBits(p * 7.0, 0.62, 0.42, id) * fine : 0.0;
    floorC = mix(floorC, mix(vec3(0.16, 0.085, 0.035), vec3(0.3, 0.19, 0.08), id) * (0.7 + 0.5 * n1.r), bits * 0.75);
    floorC = mix(floorC, g * 0.72, smoothstep(0.52, 0.68, n2.r * 0.6 + n1.a * 0.5) * 0.85);
    vec3 c = mix(g, floorC, wood);
    // --- worn earth: where people leave the path, under benches, round the trees
    float edge = max(D.x, max(D.y, D.z)), wear = max(B.r, 0.62 * (1.0 - smoothstep(0.0, 0.9, abs(edge + 0.35))));
    c = mix(c, soil * 1.12, smoothstep(0.42, 0.72, wear * 1.05 + rag * 0.55));
    c = mix(c, vec3(0.1, 0.16, 0.035) * (0.55 + 0.9 * n1.r), smoothstep(0.35, 0.7, B.b + rag * 0.4) * 0.9);
    hard = 0.0; float gl = 0.02;
    // --- trails: earth and gravel, their edges eaten into the grass
    float tr = smoothstep(-0.14, 0.14, D.y + rag * 0.75);
    if (tr > 0.0) {
      vec3 t = mix(pkL(${L.DIRT}.0, p * 0.27) * vec3(1.18, 1.12, 1.02), pkL(${L.GRAVEL}.0, p * 0.36) * vec3(0.8, 0.77, 0.7), smoothstep(0.35, 0.65, B.g + (n2.g - 0.5) * 0.5));
      t *= 0.86 + 0.22 * smoothstep(0.1, 0.9, D.y) + (n2.a - 0.5) * 0.2;
      c = mix(c, t, tr); hard = tr * 0.8;
    }
    // --- asphalt and stone, with a stone edging
    float fo = smoothstep(-0.02, 0.02, D.x), sf = smoothstep(-0.02, 0.02, D.z);
    if (fo > 0.0) {
      vec3 t = pkL(${L.ASPHALT_LIGHT}.0, p * 0.17) * vec3(1.42, 1.38, 1.28), k = pkL(${L.CONCRETE}.0, p * 0.4) * vec3(1.0, 0.97, 0.9) * (0.82 + 0.3 * step(0.05, fract((p.x + p.y) * 0.9)));
      t = mix(t, soil * 1.2, 0.3 * smoothstep(0.55, 0.8, n1.g) * (1.0 - smoothstep(0.1, 0.8, D.x)));
      c = mix(c, mix(k, t, smoothstep(0.13, 0.16, D.x)), fo); hard = max(hard, fo);
    }
    if (sf > 0.0) {
      vec3 t = pkL(${L.PLAZA}.0, p * 0.3333) * vec3(0.93, 0.9, 0.84), k = pkL(${L.CONCRETE}.0, p * 0.4) * vec3(0.86, 0.83, 0.77);
      t = mix(t, vec3(0.13, 0.17, 0.06), 0.45 * smoothstep(0.62, 0.86, n1.g * 0.6 + n2.g * 0.5) * (1.0 - smoothstep(0.2, 1.6, D.z)));
      c = mix(c, mix(k, t, smoothstep(0.17, 0.2, D.z)), sf); hard = max(hard, sf); gl = mix(gl, 0.12, sf);
    }
    // --- the shore: wet earth and pebbles, silt under the water
    float sh = smoothstep(0.25, 0.75, B.a + rag * 0.35 - B.b * 0.42) * (1.0 - hard);
    c = mix(c, mix(soil * 0.62, pkL(${L.GRAVEL}.0, p * 0.5) * vec3(0.42, 0.4, 0.34), smoothstep(0.45, 0.62, n2.g)), sh); gl = mix(gl, 0.25, sh);
    // --- fallen leaves in autumn, petals in spring, small flowers in the lawn in the warm months
    if (fine > 0.01) {
      float where = smoothstep(0.35, 0.8, n3.a * 0.8 + n2.g * 0.5 + cover * 0.35 - hard * 0.25);
      if (uEarth.y > 0.01) { float q = pkBits(p * 5.2 + 7.0, uEarth.y * 0.72 * where, 0.44, id); vec3 lf = id < 0.4 ? vec3(0.52, 0.3, 0.05) : id < 0.75 ? vec3(0.42, 0.13, 0.03) : vec3(0.3, 0.17, 0.06); c = mix(c, lf * (0.8 + 0.4 * n1.r), q * fine); }
      float fw = (1.0 - uEarth.x) * (1.0 - hard) * (1.0 - wood) * (1.0 - sh) * smoothstep(0.55, 0.72, n3.r * 0.5 + n2.b * 0.5 + mead * 0.2);
      if (fw > 0.01) { float q = pkBits(p * 6.5, 0.3 * fw, 0.2, id); c = mix(c, id < 0.6 ? vec3(0.8, 0.8, 0.74) : vec3(0.75, 0.55, 0.05), q * fine); }
    }
    return vec4(c, gl);
  }`;
