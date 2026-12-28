// What the street sees of the underground: over each stair in the pavement a stone parapet, on
// most of them glass and a flat roof with the line's colour round it, and a lit sign.
import { L } from '../../gfx/textures.js';
import { F_ALWAYS, F_GLASS } from '../../gfx/builder.js';
import { SIGN_BY_KEY } from '../../gfx/signs.js';
import { writeText } from '../../gfx/glyphs.js';
import { cutAll, meets, boxOf } from '../clip.js';
import { lin } from '../kit.js';
import { G } from './plan.js';

const W = G.WO / 2, T = 0.15, X1 = G.OL, HR = 2.42;
export const openAir = (e) => (e.n * 5 + e.st.k * 3 + e.line.id.charCodeAt(1)) % 3 === 0;

// a pavement ring (two outlines point for point) with the openings of the stairs left out
export function pavementRing(mb, outer, inner, y, tile, holes) {
  const n = outer.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = outer[i], b = outer[j], c = inner[j], d = inner[i];
    if (Math.hypot(b.x - a.x, b.z - a.z) < 1e-4 && Math.hypot(c.x - d.x, c.z - d.z) < 1e-4) continue;
    const P = [[a.x, a.z], [b.x, b.z], [c.x, c.z], [d.x, d.z]], H = holes.filter((h) => meets(boxOf(P), h));
    if (!H.length) { mb._quadUV(a.x, y, a.z, b.x, y, b.z, c.x, y, c.z, d.x, y, d.z, tile); continue; }
    for (const Q of cutAll(P, H)) for (let k = 1; k < Q.length - 1; k++) mb._triUV(Q[0][0], y, Q[0][1], Q[k][0], y, Q[k][1], Q[k + 1][0], y, Q[k + 1][1], tile);
  }
}

function disc(mb, x, y, z, r, back, seg = 20) {
  const s = back ? -1 : 1; mb.grow(seg + 1, seg * 3); const c = mb.vert(x, y, z, s, 0, 0, 0, 0);
  for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2; mb.vert(x, y + Math.sin(a) * r, z - Math.cos(a) * r * s, s, 0, 0, 0, 0); }
  for (let i = 0; i < seg; i++) mb.tri(c, c + 1 + i, c + 1 + (i + 1) % seg);
}

// (all heights over the pavement at the first step; the frame's x runs down with the stair)
export function entranceStreet(ctx, e) { ctx.withLift(null, () => draw(ctx, e)); }
function draw(ctx, e) {
  const mb = ctx.mb, sb = ctx.sb, F = e.F, col = e.line.color, open = openAir(e), st = e.st, R = e.horiz ? Math.sign(e.out * F.c) : Math.sign(e.out * F.s), g0 = mb.groundRef;
  mb.groundRef = () => e.gy; F.use(mb);
  const stone = ['#8c8a83', '#9a948a', '#7f8080', '#a09a90'][(st.k + e.line.id.charCodeAt(1)) % 4];
  // threshold, parapet on three sides (its foot reaches down into the opening), steel on top
  mb.mat(L.STONE_PATH).hex(stone); mb.box(-0.36, -0.7, -W - T, 0, 0.012, W + T, { tile: 1 });
  for (const s of [-1, 1]) mb.box(-0.02, -0.9, s < 0 ? -W - T : W, X1 + T, 1.0, s < 0 ? -W : W + T, { tile: 1 });
  mb.box(X1, -0.34, -W, X1 + T, 1.0, W, { tile: 1, bottom: true });
  mb.mat(L.TACTILE).hex('#dcb42c').flat(-0.33, -W + 0.05, -0.03, W - 0.05, 0.016, 0.3);
  mb.mat(L.METAL).hex('#b9bcbd'); for (const s of [-1, 1]) mb.box(-0.05, 1.0, s * (W + T / 2) - 0.1, X1 + T + 0.03, 1.03, s * (W + T / 2) + 0.1); mb.box(X1 - 0.03, 1.0, -W, X1 + T + 0.03, 1.03, W);
  for (const s of [-1, 1]) F.box(ctx, -0.02, -0.9, s < 0 ? -W - T : W, X1 + T, open ? 1.12 : HR, s < 0 ? -W : W + T);
  F.box(ctx, X1, -0.34, -W - T, X1 + T, open ? 1.12 : HR, W + T);
  if (!open) {
    // glass between slim posts, and the roof
    mb.mat(L.F_GLASS_SILVER, 0, F_GLASS).hex('#c6d2d8'); for (const s of [-1, 1]) mb.box(0.05, 1.03, s * (W + T / 2) - 0.012, X1 + 0.06, HR - 0.04, s * (W + T / 2) + 0.012); mb.box(X1 + T / 2 - 0.012, 1.03, -W, X1 + T / 2 + 0.012, HR - 0.04, W);
    mb.mat(L.METAL).hex('#5d6266'); for (let i = 0; i <= 4; i++) for (const s of [-1, 1]) { const x = 0.03 + (X1 + 0.02) * i / 4; mb.box(x - 0.03, 1.0, s * (W + T / 2) - 0.035, x + 0.03, HR, s * (W + T / 2) + 0.035); }
    mb.box(X1 + T / 2 - 0.03, 1.0, -0.03, X1 + T / 2 + 0.03, HR, 0.03);
    mb.mat(L.ROOF_METAL).hex('#b7bcbf').box(-0.5, HR, -W - T - 0.1, X1 + T + 0.12, HR + 0.15, W + T + 0.1, { bottom: true });
    mb.mat(L.PAINT).hex(col).box(-0.52, HR + 0.03, -W - T - 0.12, X1 + T + 0.14, HR + 0.12, W + T + 0.12, { top: false, bottom: false });
    mb.mat(L.WHITE, 1.7, 0, 0.05).hex('#fff2dc').box(0.3, HR - 0.03, -0.06, X1 - 0.4, HR, 0.06, { sides: 15, top: false, bottom: true });
    F.box(ctx, -0.5, HR, -W - T - 0.1, X1 + T + 0.12, HR + 0.15, W + T + 0.1);
    F.light(ctx, 1.4, HR - 0.25, 0, lin('#ffeed4'), 1.2, 6, 0.05, { pool: 2.3, halo: 0, groundY: e.gy + 0.02 });
  } else {
    // a rail over the stone, and a lamp on a short arm over the steps
    mb.mat(L.METAL).hex('#8b9093'); for (const s of [-1, 1]) { const z = s * (W + T / 2); mb.rod(0.02, 1.12, z, X1 + T / 2, 1.12, z, 0.025); for (let i = 0; i <= 4; i++) mb.box(0.03 + X1 * i / 4 - 0.015, 1.03, z - 0.015, 0.03 + X1 * i / 4 + 0.015, 1.12, z + 0.015); } mb.rod(X1 + T / 2, 1.12, -W - T / 2, X1 + T / 2, 1.12, W + T / 2, 0.025);
    mb.box(X1 + 0.05, 1.03, -0.05, X1 + 0.12, 2.75, 0.05); mb.box(X1 - 0.75, 2.68, -0.05, X1 + 0.12, 2.75, 0.05); mb.mat(L.WHITE, 1.8, 0, 0.05).hex('#fff2dc').box(X1 - 0.78, 2.64, -0.09, X1 - 0.28, 2.68, 0.09, { sides: 15, bottom: true });
    F.light(ctx, X1 - 0.6, 2.5, 0, lin('#ffeed4'), 1.2, 6, 0.05, { pool: 2.3, halo: 0.25, haloI: 0.25, groundY: e.gy + 0.02 });
  }
  // the sign: a lit box on a post at the open end, on the side away from the carriageway
  const pz = -R * (W + T / 2), px = -0.12, h0 = open ? 2.2 : 2.62, sg = SIGN_BY_KEY['metroent_' + st.id];
  F.use(mb).mat(L.METAL).hex('#4d5256').box(px - 0.05, 0, pz - 0.05, px + 0.05, h0 + 0.02, pz + 0.05, {}); F.box(ctx, px - 0.05, 0, pz - 0.05, px + 0.05, h0, pz + 0.05);
  mb.mat(L.PAINT).hex('#e4e5e2').box(px - 0.09, h0, pz - 0.34, px + 0.09, h0 + 0.68, pz + 0.34, { bottom: true });
  mb.mat(L.WHITE, 1.1, 0, 0.05).hex(col); disc(mb, px + 0.093, h0 + 0.34, pz, 0.27, false); disc(mb, px - 0.093, h0 + 0.34, pz, 0.27, true);
  const up = (f) => { sb.groundRef && 0; f(); sb.reset(); };
  up(() => { sb.mat(0, 1.3, 0, 0.05).white(); for (const s of [-1, 1]) { sb.at(F.wx(px, pz), F.oy, F.wz(px, pz), F.yaw + s * Math.PI / 2); writeText(sb, e.line.code, 0, h0 + 0.21, 0.097, { size: 0.36, face: 'sans' }); } });
  if (sg) {
    const w = 1.9, h = w / sg.aspect;
    if (!open) {
      // on the roof's edge over the way in, and along both sides
      F.use(mb).mat(L.METAL).hex('#4d5256').box(-0.5, HR + 0.15, -0.99, -0.44, HR + 0.2 + h, 0.99); for (const s of [-1, 1]) mb.box(X1 / 2 - 0.99, HR + 0.15, s * (W + T + 0.06) - 0.03, X1 / 2 + 0.99, HR + 0.2 + h, s * (W + T + 0.06) + 0.03);
      up(() => { F.use(sb).mat(0, 1.2, 0, 0.05).white(); sb.sign(-0.505, HR + 0.18, 0, w, h, -Math.PI / 2, sg, false); for (const s of [-1, 1]) sb.sign(X1 / 2, HR + 0.18, s * (W + T + 0.095), w, h, s > 0 ? 0 : Math.PI, sg, false); });
      F.use(mb);
    } else up(() => { F.use(sb).mat(0, 0.5, 0, 0.05).white(); for (const s of [-1, 1]) sb.sign(X1 * 0.55, 0.32, s * (W + T + 0.006), w * 0.9, h * 0.9, s > 0 ? 0 : Math.PI, sg, false); });
  }
  mb.groundRef = g0; mb.reset(); void F_ALWAYS;
}
