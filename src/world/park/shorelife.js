// The rock a fall runs over: a step of stone across the brook, wet and dark, mossy at its sides.
import { L, rngOf, rock, at2 } from './kit.js';
export function fallRocks(ctx, it) {
  const mb = ctx.mb, r = rngOf(it), h = it.y0 - it.y1, f0 = ctx.liftFn; ctx.setLift(null); mb.at(it.x, 0, it.z, it.yaw).mat(L.CONCRETE).hex('#6f6a60'); const w = it.w / 2 + 0.7, n = 7, Z = (y, x) => -0.16 + (it.y0 - y) / h * (it.gap * 0.42) + Math.sin(x * 3.1 + y * 5) * 0.05;
  // the face, in courses that jut out unevenly
  for (let k = 0; k < 4; k++) { const a = it.y0 - 0.07 - h * k / 4, b = it.y0 - 0.07 - h * (k + 1) / 4 - (k === 3 ? 0.45 : 0); for (let i = 0; i < n; i++) { const xa = -w + 2 * w * i / n, xb = -w + 2 * w * (i + 1) / n; mb.hex(['#6f6a60', '#7a7468', '#645f56', '#75705f'][(i * 3 + k) % 4]).quad(xa, b, Z(b, xa), xb, b, Z(b, xb), xb, a, Z(a, xb), xa, a, Z(a, xa), i, b, i + 1, a); } }
  mb.hex('#7a7468').quad(-w, it.y0 - 0.07, Z(it.y0, -w), w, it.y0 - 0.07, Z(it.y0, w), w, it.y0 - 0.12, -1.5, -w, it.y0 - 0.12, -1.5);
  // boulders at its foot and shoulders
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const q = r.range(0.35, 0.62) * (k ? 0.8 : 1.1); rock(mb, s * (it.w / 2 + 0.35 + k * 0.32), (k ? it.y1 + 0.1 : it.y0 - 0.2), k ? 0.35 + k * 0.4 : -0.25, q, q * 0.8, q * 0.85, it.seed + k * 7 + (s > 0 ? 40 : 0), '#7a7468', 0.8); const [X, Zz] = at2(it, s * (it.w / 2 + 0.35 + k * 0.32), k ? 0.35 + k * 0.4 : -0.25); ctx.seg(X, Zz, X, Zz, it.y1 - 0.5, (k ? it.y1 + 0.1 : it.y0 - 0.2) + q * 0.7, q * 0.7); }
  mb.reset(); ctx.setLift(f0);
}
