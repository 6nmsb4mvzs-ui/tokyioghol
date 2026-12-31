// The bus stops of the routes, on the pavement beside the kerb the buses pull in to: a glass
// shelter where the pavement is wide enough, and always the stop pole by the front door of a
// stopped bus with the stop's name board, the route number plates and a lit timetable.
import { openAir } from '../near.js';
import { L } from '../../gfx/textures.js';
import { F_ALWAYS } from '../../gfx/builder.js';
import { SIGN_BY_KEY } from '../../gfx/signs.js';
import { busStop, COOLW } from '../props.js';

// direction of the buses along a block side: the kerb is on their left
const DIR = { n: -1, s: 1, w: 1, e: -1 };

export function routeStop(ctx, q, sd, sw, pos, yawOut, take) {
  const dir = DIR[sd.k];
  const mb = ctx.mb, sb = ctx.sb;
  // the doors of a bus standing at the stop (its front 4.5 m past the stop point)
  const door = q.a + dir * 3.1, mid = q.a - dir * 0.75;
  // keep the kerb clear where the doors open
  for (let a = Math.min(mid, door) - 1.2; a <= Math.max(mid, door) + 1.2; a += 1.0) { const [x, z] = pos(a, 0.7); take(x, z, 0.65); }
  if (q.shelter) {
    const [x, z] = pos(q.a - dir * 1.3, sw * 0.55);
    busStop(ctx, x, z, yawOut + Math.PI, { pole: false });
    for (const k of [-2, 0, 2]) { const [tx, tz] = pos(q.a - dir * 1.3 + k, sw * 0.55); take(tx, tz, 1.1); }
  }
  // the stop pole just ahead of the front door
  // (a little along where a house stands right at the kerb)
  let px = 0, pz = 0, free = false;
  for (const k of [4.0, 4.8, 5.6, 1.6, 6.6, 0.6, -1.4, 8, -3, -5, 10, -7, 12, -9, 14]) { [px, pz] = pos(q.a + dir * k, 0.5); if ((free = openAir(ctx, px - 0.36, 0, pz - 0.36, px + 0.36, 2.6, pz + 0.36))) break; }
  if (!free) return;
  take(px, pz, 0.5);
  mb.reset().at(px, 0, pz, 0).mat(L.METAL).hex('#c8ccce').cyl(0, 0, 0, 0.045, 0.045, 2.62, 6, 1);
  // round top marker
  const along = sd.ax === 'x' ? Math.PI / 2 : 0;
  mb.reset().at(px, 0, pz, along).mat(L.PAINT).hex('#1d5fbf').xcyl(-0.03, 0.03, 2.62, 0, 0.26, 16);
  // name board, route plates (facing along the kerb, both ways), timetable box (facing the pavement)
  mb.mat(L.METAL).hex('#2a2e34').box(-0.03, 1.86, -0.36, 0.03, 2.3, 0.36);
  const rp = q.routes.length;
  mb.box(-0.025, 1.84 - rp * 0.19, -0.18, 0.025, 1.84, 0.18);
  mb.reset().at(px, 0, pz, yawOut + Math.PI).mat(L.METAL).hex('#30343a').box(-0.24, 0.95, 0.05, 0.24, 1.55, 0.17);
  mb.mat(L.WHITE, 0.42, F_ALWAYS, 0).hex('#eceee6').box(-0.2, 0.99, 0.171, 0.2, 1.51, 0.18, { sides: 4, top: false });
  // (the sheet in it: a coloured head, the hours down the side, the minutes in rows)
  const strip = (x0, y0, x1, y1) => mb.quad(x0, y0, 0.183, x1, y0, 0.183, x1, y1, 0.183, x0, y1, 0.183);
  mb.mat(L.WHITE, 0.3, F_ALWAYS, 0).hex('#1d5fbf'); strip(-0.19, 1.44, 0.19, 1.5); strip(-0.19, 1.0, -0.15, 1.43);
  mb.hex('#50565c'); for (let i = 0; i < 11; i++) strip(-0.135, 1.012 + i * 0.038, -0.135 + 0.07 + 0.24 * ((((i * 7 + 3) % 11) + 1) / 12), 1.026 + i * 0.038);
  mb.reset();
  const e = SIGN_BY_KEY['busstop_' + q.id];
  sb.reset().mat(0, 0.35, F_ALWAYS, 0).white();
  const fx = Math.sin(along), fz = Math.cos(along);
  if (e) for (const sg of [1, -1]) sb.sign(px + fx * 0.035 * sg, 1.88, pz + fz * 0.035 * sg, 0.68, 0.4, along + (sg < 0 ? Math.PI : 0), e, false);
  q.routes.forEach((r, i) => {
    const pe = SIGN_BY_KEY['busplate_' + r.id];
    if (!pe) return;
    for (const sg of [1, -1]) sb.sign(px + fx * 0.03 * sg, 1.84 - (i + 1) * 0.19 + 0.02, pz + fz * 0.03 * sg, 0.32, 0.16, along + (sg < 0 ? Math.PI : 0), pe, false);
  });
  sb.reset();
  // the timetable glows a little at night
  ctx.light(px - Math.sin(yawOut) * 0.3, 1.3, pz - Math.cos(yawOut) * 0.3, COOLW, 0.5, 3, 0, { always: true, pool: 1.0, halo: 0, poolI: 0.4 });
  ctx.box(px - 0.12, 0, pz - 0.12, px + 0.12, 2.7, pz + 0.12);
}
