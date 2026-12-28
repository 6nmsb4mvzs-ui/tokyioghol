// Rooms behind the glass of the ground floors: every painted shop front, restaurant, lobby and
// entrance hall is a pane one looks through into a room with depth. The room is worked out per
// pixel (a ray from the eye through the pane into a box with shelves, tables, a counter, lamps),
// so it costs no geometry and shifts the way a real one does when walking past. Where a place
// is near enough to be furnished for real (see world/interiors) its pane is cut away and the
// real room shows instead.
//
// What the fragment knows: vTUv.x runs in half bays from the left end of the front (two bays to
// a texture repeat), floor(vTUv.y) is the number that makes the place its own, and vData.w - 2
// is how many bays the front is wide (+0.5: a shop is let behind a lobby's glass).
import { L } from './textures.js';

export const SHOP_KIND = { G_SHOP: 2, G_RESTAURANT: 3, G_KONBINI: 4, G_LOBBY: 5, G_WOODSHOP: 6, G_APT_ENTRANCE: 7, G_GRILLE: 8 };

// the number of a texture layer, written into the shader
const n = (name) => L[name].toFixed(1);

export const GLSL_SHOP = /* glsl */`
  // the nearest box so far: distance, face normal, what it is made of, its near corner
  float bT; vec3 bN; float bM; vec3 bO;
  void sBox(vec3 ro, vec3 ird, vec3 a, vec3 b, float m) {
    vec3 p = (a - ro) * ird, q = (b - ro) * ird, lo = min(p, q), hi = max(p, q);
    float tn = max(max(lo.x, lo.y), lo.z), tf = min(min(hi.x, hi.y), hi.z);
    if (tn < tf && tn > 0.0 && tn < bT) { bT = tn; bM = m; bO = a; bN = step(vec3(tn), lo) * -sign(ird); }
  }
  // colours of packages, posters, cloth
  vec3 sHue(float h) {
    h = fract(h) * 9.0;
    return h < 1.0 ? vec3(0.78, 0.17, 0.13) : h < 2.0 ? vec3(0.92, 0.52, 0.16) : h < 3.0 ? vec3(0.94, 0.8, 0.3) : h < 4.0 ? vec3(0.3, 0.5, 0.26)
      : h < 5.0 ? vec3(0.17, 0.34, 0.62) : h < 6.0 ? vec3(0.93, 0.91, 0.86) : h < 7.0 ? vec3(0.47, 0.3, 0.19) : h < 8.0 ? vec3(0.45, 0.68, 0.78) : vec3(0.86, 0.6, 0.62);
  }
  // one design of a printed sheet of 4 x 4 (gfx/prints.js)
  vec3 sPrint(float layer, float i, vec2 uv, float lod) { return textureLod(uAlbedoArr, vec3((mod(i, 4.0) + clamp(uv.x, 0.02, 0.98)) * 0.25, 1.0 - (floor(mod(i, 16.0) / 4.0) + 1.0 - clamp(uv.y, 0.02, 0.98)) * 0.25, layer), lod).rgb; }
  // goods on a shelf: q metres along and up, rh the height of a row, sort what is sold (0 groceries,
  // 1 drinks in a cabinet, 2 books and magazines), px metres a pixel covers there, k how far the
  // detail has blurred into its average (0 sharp .. 1 average)
  vec3 sGoods(vec2 q, float sd, float rh, float sort, float px, float k) {
    float row = floor(q.y / rh), fy = q.y - row * rh - 0.03, h0 = h12(vec2(row * 3.7, sd)), h1 = h12(vec2(sd + 2.0, row * 5.1));
    float layer = ${n('P_BOX')}, ar = 0.72, tall = 0.2 + 0.05 * h1;
    if (sort > 1.5) { layer = h0 < 0.5 ? ${n('P_BOOK')} : ${n('P_MAG')}; ar = 0.72; tall = 0.22; }
    else if (sort > 0.5) { layer = h0 < 0.7 ? ${n('P_BOT')} : ${n('P_CAN')}; ar = h0 < 0.7 ? 0.38 : 0.55; tall = h0 < 0.7 ? 0.21 : 0.125; }
    else if (h0 < 0.3) { layer = ${n('P_BAG')}; ar = 0.72; tall = 0.2 + 0.06 * h1; }
    else if (h0 < 0.45) { layer = ${n('P_WIDE')}; ar = 1.7; tall = 0.11 + 0.04 * h1; }
    else if (h0 < 0.62) { layer = ${n('P_CARE')}; ar = 0.95; tall = 0.13; }
    tall = min(tall, rh - 0.07); float w = tall * ar;
    float ix = q.x / w + h1 * 9.0, it = floor(ix), fx = ix - it, run = floor(it / (2.0 + floor(3.0 * h1)));
    float id = floor(16.0 * h12(vec2(run + 0.5, row * 7.3 + sd))), lod = clamp(log2(max(px * 128.0 / w, 1.0)), 0.0, 5.0);
    vec2 uv = vec2(fx, fy / tall); vec3 c;
    if (sort > 0.5 && sort < 1.5 && h0 < 0.7) {
      // bottles: the sleeve, the neck and the cap
      float nk = abs(fx - 0.5); vec3 liquid = sPrint(layer, id, vec2(0.5, 0.06), 4.0);
      c = uv.y < 0.66 ? sPrint(layer, id, vec2(0.22 + 0.56 * fx, (uv.y - 0.08) / 0.55), lod) : uv.y < 0.92 ? liquid * 0.9 : vec3(0.85);
      if (uv.y > 0.66 && nk > mix(0.44, 0.15, smoothstep(0.66, 0.86, uv.y))) c = vec3(0.42, 0.44, 0.45);
      c *= 0.72 + 0.4 * sin(fx * 3.14);
    } else { bool tin = sort > 0.5 && sort < 1.5; c = sPrint(layer, id, tin ? vec2(0.22 + 0.56 * fx, uv.y) : uv, lod); if (tin) c *= 0.72 + 0.4 * sin(fx * 3.14); }
    // the next one stands close; over them the shade of the board above
    vec3 gap = sort > 0.5 && sort < 1.5 ? vec3(0.4, 0.42, 0.43) : vec3(0.11, 0.1, 0.09);
    float e = clamp(px / w, 0.012, 0.3); c = mix(gap, c, smoothstep(0.0, e, fx - 0.02) * smoothstep(0.0, e, 0.99 - fx));
    if (uv.y > 1.0 || h12(vec2(it, row + sd * 2.0)) < 0.05) c = gap * (1.5 - 1.1 * clamp(fy / rh, 0.0, 1.0));
    c *= 1.0 - 0.35 * smoothstep(rh * 0.55, rh, fy);
    vec3 avg = mix(gap, textureLod(uAlbedoArr, vec3(0.5, 0.5, layer), 8.0).rgb, 0.6);
    c = mix(c, avg, k * 0.75);
    // the edge of the board with its price tags
    if (fy < 0.0) c = textureLod(uAlbedoArr, vec3(q.x / 0.3 + h0, 0.995 - 0.115 * clamp(-fy / 0.03, 0.0, 1.0), ${n('P_TAG')}), clamp(log2(max(px * 512.0 / 0.3, 1.0)), 0.0, 4.5)).rgb * 0.92;
    return c;
  }
  // clothes on a rail
  vec3 sCloth(vec2 q, float sd, float k) {
    float it = floor(q.x / 0.055 + sd), fx = fract(q.x / 0.055 + sd), run = floor(it / 4.0);
    float h = h12(vec2(run, sd)), v = h12(vec2(run + 3.0, sd));
    vec3 c = mix(vec3(0.12 + 0.75 * v), sHue(h) * (0.3 + 0.6 * v), 0.45) * (0.62 + 0.5 * sin(fx * 3.14));
    if (q.y < 0.12 * h12(vec2(it, sd + 2.0))) c = vec3(0.05);
    return mix(c, vec3(0.42, 0.4, 0.4), k);
  }
  // wood grain
  vec3 sWood(vec2 q, vec3 c) { return c * (0.86 + 0.2 * vnoise(vec2(q.x * 1.5, q.y * 26.0))); }

  // ro: the point on the pane in metres (x along the front, y up from the pavement, z 0),
  // rd: view direction (z into the room), W the room's width, H its ceiling, sd its number,
  // px: metres a pixel covers at the pane. lamp: light the point gives off itself.
  vec3 shopView(float kind, vec3 ro, vec3 rd, float W, float H, float sd, float px, out float lamp) {
    float a = h12(vec2(sd, 1.7)), b = h12(vec2(sd, 5.3)), c = h12(vec2(sd, 9.1)), d = h12(vec2(sd, 13.9));
    vec3 ird = 1.0 / rd;
    lamp = 0.0;
    bool food = kind == 3.0, lobby = kind == 5.0, wood = kind == 6.0, hall = kind == 7.0, konb = kind == 4.0;
    float D = lobby ? 7.0 + 3.0 * a : konb ? 8.5 : food ? 5.0 + 1.5 * a : wood ? 4.2 : hall ? 3.4 : 5.5 + 2.5 * a;
    const float FY = 0.12;
    // --- the shell of the room
    float tx = ((rd.x > 0.0 ? W : 0.0) - ro.x) * ird.x, ty = ((rd.y > 0.0 ? H : FY) - ro.y) * ird.y, tz = D * ird.z;
    bT = min(max(tx, 0.0), min(max(ty, 0.0), tz)); bM = 0.0; bN = vec3(0.0); bO = vec3(0.0);
    float shell = bT == tz ? 0.0 : bT == max(tx, 0.0) ? 1.0 : rd.y < 0.0 ? 2.0 : 3.0;
    // --- what stands in it
    bool cloth = !food && !lobby && !wood && !hall && !konb && a > 0.45;
    float side = c < 0.5 ? 1.0 : 0.0;             // the counter's end of the room
    if (konb) {
      sBox(ro, ird, vec3(0.3, FY, 0.25), vec3(W * 0.62, FY + 1.25, 0.6), 11.0);      // magazines along the window
      float P = 2.1, k = floor((ro.x + rd.x * 1.9 * ird.z) / P);
      for (float i = -1.0; i < 2.0; i++) { float x = (k + i + 0.5) * P; if (x > 0.7 && x < W * 0.72) sBox(ro, ird, vec3(x - 0.42, FY, 1.9), vec3(x + 0.42, FY + 1.4, D - 2.0), 1.0); }
      sBox(ro, ird, vec3(W * 0.78, FY, 1.5), vec3(W - 0.9, FY + 1.0, D - 2.2), 2.0);
      sBox(ro, ird, vec3(W * 0.78, FY + 1.0, 1.7), vec3(W * 0.78 + 0.5, FY + 1.45, 3.0), 6.0);
      sBox(ro, ird, vec3(0.0, FY, D - 0.7), vec3(W, FY + 2.1, D), 6.0);
    } else if (food) {
      float P = 1.75;
      for (float r = 0.0; r < 2.0; r++) {
        float z = 1.0 + r * 1.75, k = floor((ro.x + rd.x * z * ird.z) / P);
        for (float i = -1.0; i < 2.0; i++) {
          float x = (k + i + 0.5) * P;
          if (x < 0.6 || x > W - 0.6 || z > D - 2.0) continue;
          sBox(ro, ird, vec3(x - 0.36, FY + 0.7, z), vec3(x + 0.36, FY + 0.74, z + 0.66), 3.0);
          sBox(ro, ird, vec3(x - 0.04, FY, z + 0.28), vec3(x + 0.04, FY + 0.7, z + 0.36), 4.0);
          sBox(ro, ird, vec3(x - 0.66, FY + 0.4, z + 0.12), vec3(x - 0.62, FY + 0.88, z + 0.52), 4.0);
          sBox(ro, ird, vec3(x + 0.62, FY + 0.4, z + 0.12), vec3(x + 0.66, FY + 0.88, z + 0.52), 4.0);
        }
      }
      sBox(ro, ird, vec3(0.8 * side, FY, D - 1.35), vec3(W - 0.8 * (1.0 - side), FY + 1.05, D - 0.85), 2.0);
      sBox(ro, ird, vec3(0.3, FY + 1.5, D - 0.3), vec3(W - 0.3, FY + 2.05, D), 10.0);
    } else if (lobby) {
      float cx = W * (0.35 + 0.3 * b);
      sBox(ro, ird, vec3(cx - 1.5, FY, D - 2.4), vec3(cx + 1.5, FY + 1.08, D - 1.7), 2.0);
      sBox(ro, ird, vec3(cx - 1.7, FY, D - 0.25), vec3(cx + 1.7, H - 0.5, D), 12.0);
      float P = 5.2, k = floor((ro.x + rd.x * 2.6 * ird.z) / P);
      for (float i = -1.0; i < 2.0; i++) {
        float x = (k + i + 0.5) * P; if (x < 1.0 || x > W - 1.0) continue;
        sBox(ro, ird, vec3(x - 0.3, FY, 2.6), vec3(x + 0.3, H, 3.2), 13.0);
        sBox(ro, ird, vec3(x + 0.9, FY, 1.3), vec3(x + 2.7, FY + 0.42, 1.95), 5.0);
        sBox(ro, ird, vec3(x + 0.9, FY + 0.42, 1.78), vec3(x + 2.7, FY + 0.78, 1.95), 5.0);
      }
    } else if (wood) {
      sBox(ro, ird, vec3(0.5, FY, 1.7), vec3(W - 0.5, FY + 1.02, 2.2), 3.0);
      float P = 0.75, k = floor((ro.x + rd.x * 1.2 * ird.z) / P);
      for (float i = -1.0; i < 2.0; i++) { float x = (k + i + 0.5) * P; if (x < 0.6 || x > W - 0.6) continue; sBox(ro, ird, vec3(x - 0.17, FY + 0.6, 1.12), vec3(x + 0.17, FY + 0.68, 1.46), 3.0); sBox(ro, ird, vec3(x - 0.03, FY, 1.26), vec3(x + 0.03, FY + 0.6, 1.32), 4.0); }
      sBox(ro, ird, vec3(0.2, FY + 1.0, D - 0.32), vec3(W - 0.2, FY + 2.1, D), 1.0);
    } else if (hall) {
      sBox(ro, ird, vec3(W * 0.5 - 0.95, FY, D - 0.12), vec3(W * 0.5 + 0.95, FY + 2.15, D), 14.0);
      sBox(ro, ird, vec3(0.0, FY + 0.7, 0.9), vec3(0.3, FY + 1.7, D - 0.6), 15.0);
    } else if (cloth) {
      // a boutique: rails along the walls, a table of folded things, a platform in the window
      sBox(ro, ird, vec3(0.0, FY, 0.35), vec3(W, FY + 0.18, 1.15), 5.0);
      sBox(ro, ird, vec3(0.1, FY + 0.55, 1.6), vec3(0.55, FY + 1.55, D - 1.0), 7.0);
      sBox(ro, ird, vec3(W - 0.55, FY + 0.55, 1.6), vec3(W - 0.1, FY + 1.55, D - 1.0), 7.0);
      float P = 2.6, k = floor((ro.x + rd.x * 2.4 * ird.z) / P);
      for (float i = -1.0; i < 2.0; i++) {
        float x = (k + i + 0.5) * P; if (x < 1.5 || x > W - 1.5) continue;
        sBox(ro, ird, vec3(x - 0.65, FY, 2.4), vec3(x + 0.65, FY + 0.72, 3.4), 3.0);
        sBox(ro, ird, vec3(x - 0.5, FY + 0.72, 2.55), vec3(x + 0.5, FY + 0.84, 3.25), 8.0);
      }
      sBox(ro, ird, vec3(W * 0.5 - 1.1, FY, D - 1.4), vec3(W * 0.5 + 1.1, FY + 1.0, D - 0.9), 2.0);
      sBox(ro, ird, vec3(0.6, FY + 0.9, D - 0.35), vec3(W * 0.5 - 1.4, FY + 1.95, D), 7.0);
    } else {
      // general goods: aisles, a full wall of shelves, the counter at one end
      float P = 2.0 + 0.4 * b, cw = 1.9, x0 = side * cw, x1 = W - (1.0 - side) * cw, k = floor((ro.x + rd.x * 1.6 * ird.z) / P);
      for (float i = -1.0; i < 2.0; i++) { float x = (k + i + 0.5) * P; if (x > x0 + 0.6 && x < x1 - 0.5) sBox(ro, ird, vec3(x - 0.4, FY, 1.6), vec3(x + 0.4, FY + 1.3, D - 1.6), 1.0); }
      sBox(ro, ird, vec3(0.0, FY, D - 0.45), vec3(W, FY + 2.1, D), 1.0);
      float cx = side > 0.5 ? 0.35 : W - 1.55;
      sBox(ro, ird, vec3(cx, FY, 1.3), vec3(cx + 1.2, FY + 0.95, 2.6), 2.0);
      sBox(ro, ird, vec3(cx + 0.35, FY + 0.95, 1.75), vec3(cx + 0.75, FY + 1.3, 2.1), 4.0);
      if (d < 0.6) sBox(ro, ird, vec3(x0 + 0.2, FY, 0.3), vec3(x1 - 0.8, FY + 0.7, 0.8), 1.0);
    }
    // --- what it is made of
    vec3 h = ro + rd * bT, col;
    float blur = smoothstep(0.02, 0.07, px * (1.0 + bT * 0.12)), pg = px * (1.0 + bT * 0.12) / max(0.3, abs(dot(rd, bN)) / length(rd));
    vec3 trim = mix(vec3(0.5), sHue(b * 3.0), 0.55) * (0.45 + 0.5 * d);
    vec3 woodC = c < 0.4 ? vec3(0.55, 0.38, 0.23) : c < 0.75 ? vec3(0.36, 0.23, 0.14) : vec3(0.68, 0.54, 0.37);
    vec3 wallC = food ? (b < 0.4 ? vec3(0.78, 0.66, 0.48) : b < 0.7 ? vec3(0.62, 0.42, 0.28) : vec3(0.83, 0.8, 0.72))
      : wood ? vec3(0.7, 0.56, 0.38) : lobby ? (b < 0.5 ? vec3(0.76, 0.73, 0.68) : vec3(0.6, 0.6, 0.62)) : hall ? vec3(0.8, 0.76, 0.68)
      : b < 0.45 ? vec3(0.9, 0.89, 0.86) : b < 0.6 ? mix(vec3(0.85), trim, 0.5) : b < 0.8 ? vec3(0.84, 0.78, 0.7) : vec3(0.32, 0.32, 0.34);
    if (bM < 0.5) {
      if (shell < 1.5) {
        vec2 q = shell < 0.5 ? h.xy : vec2(h.z, h.y);
        col = wallC * (shell < 0.5 ? 1.0 : 0.86);
        if (food || wood) col = mix(col, sWood(q, woodC), step(h.y, FY + 1.0));          // panelled up to the waist
        else if (lobby) col *= 0.9 + 0.1 * step(0.02, fract(q.x / 1.2)) * step(0.02, fract(q.y / 0.9));   // stone slabs
        col *= mix(0.75, 1.0, step(FY + 0.1, h.y));                                      // skirting
        // pictures, posters, a clock
        vec2 g = vec2(fract(q.x / 1.9 + a) - 0.5, h.y - FY - 1.65); float hg = h12(vec2(floor(q.x / 1.9 + a), sd + shell));
        if (!lobby && hg > 0.45 && abs(g.x) < 0.17 && abs(g.y) < 0.3) col = abs(g.x) > 0.155 || abs(g.y) > 0.27 ? vec3(0.15) : mix(vec3(0.9), sHue(hg * 5.0) * 0.8, step(0.5, vnoise(vec2(g.x * 12.0, g.y * 9.0) + hg * 40.0)));
      } else if (shell < 2.5) {
        // floor
        if (food || wood || cloth) col = sWood(vec2(h.z, h.x) * 1.0, woodC * 1.05) * (0.9 + 0.1 * step(0.03, fract(h.x * 7.0)));
        else { vec2 t = fract(h.xz / (lobby ? 0.9 : 0.45)); float jt = step(0.02, t.x) * step(0.02, t.y); col = (lobby ? vec3(0.62, 0.6, 0.57) : vec3(0.74, 0.73, 0.69)) * mix(1.0, 0.86 + 0.14 * jt, 1.0 - blur) * (0.94 + 0.08 * h12(floor(h.xz / (lobby ? 0.9 : 0.45)) + sd)); }
        // the ceiling lights mirrored in it
        if (lobby || konb) col += 0.18 * smoothstep(0.35, 0.0, abs(fract(h.z / 1.6) - 0.5)) * step(0.15, fract(h.x / 2.4));
      } else {
        // ceiling with its lamps
        col = food || wood ? woodC * 0.75 : wallC.r < 0.5 ? vec3(0.2) : vec3(0.86);
        if (konb || (!food && !wood && !lobby && !cloth && !hall)) lamp = step(abs(fract(h.z / 1.7) - 0.5), 0.05) * step(0.14, fract(h.x / 1.5));
        else lamp = smoothstep(0.11, 0.07, length(vec2(fract(h.x / 1.5) - 0.5, fract(h.z / 1.5) - 0.5) * 1.5));
        lamp *= 2.6;
      }
    } else {
      vec2 q = bN.x != 0.0 ? h.zy : bN.y != 0.0 ? h.xz : h.xy;
      if (bN.x < 0.0) q.x = -q.x;
      q.y -= bN.y != 0.0 ? 0.0 : FY;
      if (bM < 1.5) col = bN.y != 0.0 ? vec3(0.75, 0.73, 0.7) : sGoods(q, sd + floor(bO.x * 1.3) + bN.x * 3.0, wood ? 0.28 : 0.31, wood ? 2.0 : 0.0, pg, blur);
      else if (bM < 2.5) { col = bN.y != 0.0 ? vec3(0.8, 0.78, 0.74) : mix(woodC, trim, step(0.55, d)); if (bN.y == 0.0) col = sWood(q.yx, col); if (h.y > FY + 0.93 && bN.y == 0.0) col = vec3(0.82, 0.8, 0.77); }
      else if (bM < 3.5) col = sWood(q, woodC * 1.15);
      else if (bM < 4.5) col = vec3(0.1, 0.095, 0.09);
      else if (bM < 5.5) col = lobby ? mix(vec3(0.3), trim, 0.35) : vec3(0.8, 0.78, 0.75);
      else if (bM < 6.5) {
        // lit cabinets: glass doors, bottles and boxes behind them
        col = sGoods(vec2(q.x, q.y), sd + 21.0, 0.27, 1.0, pg, blur) * 1.15; lamp = 0.22;
        float dr = fract(q.x / 0.75); if (dr < 0.05 || dr > 0.95) { col = vec3(0.7, 0.72, 0.74); lamp = 0.0; }
      }
      else if (bM < 7.5) col = bN.y != 0.0 ? vec3(0.4) : sCloth(vec2(bN.x != 0.0 ? h.z : h.x, h.y - bO.y), sd + floor(bO.z), blur);
      else if (bM < 8.5) { vec2 t = floor(q / vec2(0.33, 0.35)); col = mix(vec3(0.3 + 0.6 * h12(t + sd)), sHue(h12(t + sd + 5.0)), 0.4) * (0.75 + 0.25 * step(0.08, fract(q.x / 0.33))); }
      else if (bM < 10.5) {
        // the menu on paper strips
        float it = floor(q.x / 0.24), fx = fract(q.x / 0.24); col = h12(vec2(it, sd)) < 0.78 && fx > 0.12 && fx < 0.88 ? vec3(0.93, 0.88, 0.74) * (1.0 - 0.65 * step(0.5, vnoise(vec2(fx * 5.0 + it * 7.0, q.y * 34.0))) * step(0.3, fx) * step(fx, 0.7)) : wallC * 0.8;
      }
      else if (bM < 11.5) col = bN.y != 0.0 ? vec3(0.8) : sGoods(q, sd + 33.0, 0.3, 2.0, pg, blur);
      else if (bM < 12.5) col = sWood(q.yx, woodC * 1.1) * (0.75 + 0.25 * step(0.1, fract(q.x / 0.16)));
      else if (bM < 13.5) col = wallC * 1.08;
      else if (bM < 14.5) { col = abs(fract((h.x - bO.x) / 0.95) - 0.5) > 0.44 ? vec3(0.25) : vec3(0.42, 0.5, 0.54); lamp = 0.12 * step(col.r, 0.43); }
      else { vec2 t = fract(vec2(q.x / 0.3, q.y / 0.25)); col = vec3(0.68, 0.7, 0.71) * (step(0.06, t.x) * step(0.08, t.y) > 0.5 ? 1.0 : 0.45); if (abs(t.y - 0.7) < 0.05 && abs(t.x - 0.5) < 0.25) col = vec3(0.15); }
    }
    // figures and lamps cut out of thin planes: mannequins in a boutique's window, pendant
    // lamps over the tables, a plant in a lobby
    if (cloth || food || lobby || wood) {
      float zc = cloth ? 0.75 : food ? 1.33 : lobby ? 0.8 : 1.95, P = cloth ? 1.3 : food ? 1.75 : lobby ? 6.5 : 1.5;
      float tc = zc * ird.z;
      if (tc < bT) {
        vec3 q = ro + rd * tc; float id = floor(q.x / P), fx = (fract(q.x / P) - 0.5) * P, y = q.y - FY; bool inR = q.x > 0.4 && q.x < W - 0.4;
        float hi = h12(vec2(id, sd + 2.0));
        if (cloth && inR && hi > 0.25 && y > 0.18) {
          y -= 0.18; float w = 0.0; vec3 g = mix(vec3(0.15 + 0.7 * hi), sHue(hi * 3.0), 0.45);
          if (y < 0.82) { w = abs(abs(fx) - 0.08) < 0.065 ? 1.0 : 0.0; g = h12(vec2(id, sd + 6.0)) < 0.5 ? vec3(0.12, 0.13, 0.2) : g * 0.5; if (hi > 0.7 && y > 0.4) { w = abs(fx) < 0.24 - 0.12 * y ? 1.0 : 0.0; } }
          else if (y < 1.42) w = abs(fx) < 0.15 + 0.05 * smoothstep(0.9, 1.38, y) - 0.12 * smoothstep(1.36, 1.42, y) + (y < 1.36 ? 0.05 : 0.0) ? 1.0 : 0.0;
          else { g = vec3(0.86, 0.82, 0.76); w = length(vec2(fx, (y - 1.6) * 0.8)) < 0.095 || (abs(fx) < 0.04 && y < 1.55) ? 1.0 : 0.0; }
          if (w > 0.5) { col = g * (0.8 + 0.8 * fx); bT = tc; lamp = 0.0; h = q; }
        } else if ((food || wood) && inR) {
          float cy = H - 1.15 - 0.25 * a, l = length(vec2(fx, (q.y - cy) * (b < 0.5 ? 1.0 : 1.5)));
          if (l < 0.15) { col = b < 0.5 ? vec3(1.0, 0.82, 0.55) : vec3(0.95, 0.5, 0.3); lamp = 1.3; bT = tc; h = q; }
          else if (abs(fx) < 0.008 && q.y > cy) { col = vec3(0.08); lamp = 0.0; }
        } else if (lobby && inR && hi > 0.4) {
          float l = vnoise(vec2(fx * 9.0, y * 7.0) + hi * 30.0);
          if (y > 0.55 && length(vec2(fx * 1.25, y - 1.15)) < 0.45 + 0.25 * l && l > 0.3) { col = vec3(0.16, 0.3, 0.12) * (0.6 + l); lamp = 0.0; bT = tc; h = q; }
          else if (y < 0.55 && abs(fx) < 0.2 + 0.1 * y) { col = vec3(0.72); lamp = 0.0; bT = tc; h = q; }
        }
      }
    }
    // --- its light: even from the lamps overhead, less under the tables, at the foot of the
    // walls and toward the back
    float up = clamp((h.y - FY) / (H - FY), 0.0, 1.0);
    float e = min(min(h.x, W - h.x), min(h.y - FY, H - h.y));
    if (bM < 0.5 && lamp < 0.01) col *= 1.0 - 0.3 * exp(-5.0 * max(e, 0.0)) * step(0.02, min(abs(D - h.z), 1.0) + 0.02);
    col *= mix(0.62, 1.05, smoothstep(0.0, 0.75, up)) * mix(1.0, 0.8, clamp(h.z / D, 0.0, 1.0)) * (bN.y > 0.5 ? 1.12 : bN.x != 0.0 ? 0.86 : 1.0);
    vec3 tint = food || wood ? vec3(1.12, 0.92, 0.7) : lobby || hall ? vec3(1.06, 0.98, 0.88) : cloth ? vec3(1.05, 1.0, 0.92) : vec3(0.98, 1.0, 1.02);
    return col * tint;
  }`;
