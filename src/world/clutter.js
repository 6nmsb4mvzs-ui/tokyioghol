// Street-front clutter for the small, older and busier districts: pot plants lined up
// against house walls, bicycles and scooters, beer crates and gas bottles outside the
// bars, rubbish bags, cardboard, outdoor AC units, water tanks, benches, pallets and
// drums. Each lot gets items that suit the building on it. Everything sits on the
// road edge just outside the lot line, so it never ends up inside a building.
import { RNG, hashF } from '../core/rng.js';
import { L } from '../gfx/textures.js';
import { F_SWAY } from '../gfx/builder.js';
import { plantPot, bicycle, acUnit } from './props.js';
import { scooter } from './vehicles.js';
import { standSign } from './modern.js';
import { openAir } from './near.js';

const PI = Math.PI;

// share of the frontage that gets a cluster, per district
export const CLUTTER_DT = {
  alt: 0.9, shotengai: 0.85, oldtown: 0.85, entertainment: 0.8, residential: 0.72, mixed: 0.65,
  neon: 0.75, seaside: 0.55, suburb: 0.3, harbor: 0.35, industrial: 0.35,
};
// what each kind of building leaves outside
const POOL = {
  house: ['pots', 'pots', 'pots', 'bike', 'ac', 'tank', 'styro', 'pots'],
  machiya: ['pots', 'pots', 'bench', 'styro', 'rack', 'pots'],
  izakaya: ['crates', 'crates', 'gas', 'bags', 'sign', 'buckets', 'stools', 'boxes'],
  hotel: ['sign', 'bags', 'pots'],
  pencil: ['sign', 'bike', 'scooter', 'boxes', 'ac', 'crates', 'pots'],
  commercial: ['sign', 'bike', 'scooter', 'boxes', 'pots', 'sign'],
  tower: ['sign', 'bike', 'scooter', 'sign'],
  dept: ['sign', 'bike', 'pots'],
  apaato: ['bikes', 'bikes', 'pots', 'ac', 'scooter', 'tank'],
  apartment: ['bikes', 'bikes', 'pots', 'scooter'],
  warehouse: ['pallets', 'drums', 'boxes', 'pallets'],
  factory: ['pallets', 'drums', 'drums'],
};
// what piles up against the side and back walls facing a lane
const BACK = {
  house: ['ac', 'tank', 'pots', 'bike', 'gas', 'acwall'],
  machiya: ['pots', 'ac', 'gas', 'boxes', 'acwall'],
  izakaya: ['bags', 'crates', 'gas', 'acwall', 'buckets', 'boxes', 'crates'],
  hotel: ['acwall', 'bags', 'boxes'],
  pencil: ['acwall', 'acwall', 'bags', 'boxes', 'bike', 'crates'],
  commercial: ['acwall', 'acwall', 'bags', 'boxes', 'crates'],
  apaato: ['acwall', 'bikes', 'pots', 'bags'],
  apartment: ['acwall', 'bikes', 'bags', 'pots'],
  konbini: ['crates', 'boxes', 'bags'],
  warehouse: ['pallets', 'drums'],
  factory: ['pallets', 'drums'],
  dept: ['ac', 'bags', 'boxes', 'crates'],
  tower: ['ac', 'bags', 'boxes', 'crates', 'bike', 'scooter'],
  office: ['ac', 'bags', 'boxes', 'bike'],
};
const CRATE = ['#e8b820', '#c83028', '#2a58b0', '#2a8a48', '#e8e4dc', '#7a4a2a'];
const BIKE = ['#c0c4c8', '#2a2a2a', '#c83030', '#3050a0', '#e8e8e0', '#e8c020', '#5a8a4a'];

// The one lamp of a back alley: a caged bulkhead on the wall, old glass, more yellow-green than white
export function alleyLamps(city, blk, sd, e, pos, ctx, thr) {
  if (blk.type !== 'urban') return;
  const rng = new RNG(blk.seed ^ 0xa11e ^ (sd.k.charCodeAt(0) * 5077)), mb = ctx.mb, X = sd.ax === 'x', out = sd.k === 'n' ? PI : sd.k === 's' ? 0 : sd.k === 'w' ? -PI / 2 : PI / 2; let last = -99;
  for (const lot of blk.lots) {
    if (!lot.b || !(lot.touch && lot.touch[sd.k])) continue;
    for (const sh of lot.b.shells) {
      if ((sh.y0 || 0) > 0.5 || sh.y1 < 3.6) continue;
      const lo = X ? sh.x0 : sh.z0, hi = X ? sh.x1 : sh.z1, o = sd.k === 'n' ? sh.z0 - blk.z0 : sd.k === 's' ? blk.z1 - sh.z1 : sd.k === 'w' ? sh.x0 - blk.x0 : blk.x1 - sh.x1;
      if (o < -0.01 || o > 1.6 || hi - lo < 1.6) continue;
      for (let a = lo + rng.range(0.5, 1.2); a < hi - 0.5; a += 3.1) {
        if (Math.abs(a - last) < 7.5 + 4 * hashF(Math.round(a), blk.seed & 1023) || city.blockedAt(...pos(a, o), 1)) continue;
        const [x, z] = pos(a, o), [fx, fz] = pos(a - 0.12, o - 0.03), [lx, lz] = pos(a + 0.12, o - 0.2), y = 2.95; if (!openAir(ctx, fx, y - 0.2, fz, lx, y + 0.5, lz)) continue;
        last = a; const t = rng.chance(0.12) ? 2 : thr();
        mb.at(x, y, z, out).mat(L.PAINT).hex('#3c3a34').box(-0.09, -0.13, 0, 0.09, 0.13, 0.05).box(-0.012, 0.1, 0.01, 0.012, sh.y1 > 4.4 ? 1.1 : 0.5, 0.035).box(-0.1, 0.1, 0.04, 0.1, 0.125, 0.17);
        mb.mat(L.WHITE, 1.7, 0, t).hex('#e6d98a').box(-0.055, -0.1, 0.05, 0.055, 0.1, 0.13); mb.mat(L.PAINT).hex('#2c2a26'); for (const q of [-0.06, 0, 0.06]) mb.box(q - 0.005, -0.11, 0.13, q + 0.005, 0.11, 0.142); mb.reset();
        ctx.light(...((p) => [p[0], y - 0.05, p[1]])(pos(a, o - 0.4)), '#d6c878', 2.3, 10, t, { pool: 3, poolI: 0.42, halo: 0.36, haloI: 0.45 });
      }
    }
  }
}

export function frontClutter(city, blk, sd, e, sw, pos, yawOut, ctx, take, free) {
  const dens = CLUTTER_DT[blk.dtype];
  if (!dens || blk.type !== 'urban') return;
  const narrow = e.kind === 'alley';
  // narrow alleys keep a clear way through: one side only, and half as much
  if (narrow && (e.w < 3.2 && (sd.k === 's' || sd.k === 'e'))) return;
  const rng = new RNG(blk.seed ^ 0xc1a77 ^ (sd.k.charCodeAt(0) * 7919));
  const mb = ctx.mb;
  const yawPar = sd.ax === 'x' ? 0 : Math.PI / 2;        // local +x runs along the street
  const ok = (x, z, r) => free(x, z, r) && !city.blockedAt(x, z, 1.2);
  // across offset (from the block edge) of the ground-floor wall facing this side at a
  const wallO = (b, a) => {
    let best = null;
    for (const sh of b.shells) {
      if ((sh.y0 || 0) > 1) continue;
      const lo = sd.ax === 'x' ? sh.x0 : sh.z0, hi = sd.ax === 'x' ? sh.x1 : sh.z1;
      if (a < lo + 0.3 || a > hi - 0.3) continue;
      const o = sd.k === 'n' ? sh.z0 - blk.z0 : sd.k === 's' ? blk.z1 - sh.z1 : sd.k === 'w' ? sh.x0 - blk.x0 : blk.x1 - sh.x1;
      if (best === null || o < best) best = o;
    }
    return best;
  };
  for (const lot of blk.lots) {
    if (!lot.b || lot.interior) continue;
    const isFront = lot.front === sd.k;
    if (!isFront && !(lot.touch && lot.touch[sd.k])) continue;
    const pool = isFront ? POOL[lot.b.type] : BACK[lot.b.type];
    if (!pool) continue;
    const a0 = (sd.ax === 'x' ? lot.x0 : lot.z0) + 1.0, a1 = (sd.ax === 'x' ? lot.x1 : lot.z1) - 1.0;
    const FL = a1 - a0;
    if (FL < 1.2) continue;
    const n = Math.max(1, Math.round(FL / 5));
    for (let i = 0; i < n; i++) {
      if (!rng.chance(narrow ? dens * 0.5 : dens)) continue;
      const kind = rng.pick(pool);
      const a = a0 + (FL * (i + rng.range(0.15, 0.85))) / n;
      item(kind);
      function item(kind) {
        // o: across offset of the item centre (sw = lot line; smaller = towards the road)
        const at = (da, d) => pos(a + da, sw - d / 2 - 0.04);
        if (kind === 'pots') {
          const k = rng.int(2, narrow ? 3 : 7);
          const pts = [];
          for (let j = 0; j < k; j++) pts.push(at((j - (k - 1) / 2) * 0.5, 0.5));
          if (!pts.every(([x, z]) => ok(x, z, 0.28))) return;
          for (const [x, z] of pts) {
            const s = rng.range(0.6, 1.35);
            plantPot(mb, x, z, s, rng);
            if (rng.chance(0.25)) mb.at(x, 0, z, 0).mat(L.FOLIAGE, 0, F_SWAY).hex(rng.pick(['#5a8a3a', '#3f6b2e', '#6a9a40'])).blob(0, 0.9 * s, 0, 0.22 * s, 0.4 * s, 0.22 * s, 6, 4, 0.35, Math.round(x * 13));
            take(x, z, 0.28);
          }
          mb.reset();
        } else if (kind === 'styro') {
          // polystyrene fish boxes reused as vegetable planters
          const [x, z] = at(0, 0.45);
          if (!ok(x, z, 0.5)) return;
          const k = rng.int(1, 3);
          mb.at(x, 0, z, yawOut);
          for (let j = 0; j < k; j++) {
            const lx = (j - (k - 1) / 2) * 0.66;
            mb.mat(L.WHITE).hex('#eeeeea').box(lx - 0.3, 0, -0.2, lx + 0.3, 0.32, 0.2);
            mb.mat(L.DIRT).hex('#6a5038').box(lx - 0.27, 0.3, -0.17, lx + 0.27, 0.31, 0.17, { sides: 0 });
            mb.mat(L.FOLIAGE, 0, F_SWAY).hex(rng.pick(['#4a8a34', '#5a9a3a', '#3f7b2e'])).blob(lx, 0.45, 0, 0.26, 0.18, 0.16, 6, 3, 0.4, j + Math.round(x));
          }
          mb.reset();
          ctx.turned(x, z, yawOut, 0.33 * k, 0.21, 0, 0.5);
          take(x, z, 0.35 * k);
        } else if (kind === 'bike' || kind === 'bikes') {
          const many = kind === 'bikes' && sw >= 1.8;
          const k = many ? rng.int(3, 7) : rng.int(1, 2);
          for (let j = 0; j < k; j++) {
            const [x, z] = many ? pos(a + (j - (k - 1) / 2) * 0.62, sw - 0.85) : at((j - (k - 1) / 2) * 1.9, 0.5);
            if (!ok(x, z, many ? 0.3 : 0.5)) continue;
            bicycle(mb, x, z, (many ? yawPar + Math.PI / 2 : yawPar) + (rng.chance(0.5) ? Math.PI : 0) + rng.range(-0.08, 0.08), rng.pick(BIKE));
            take(x, z, many ? 0.3 : 0.5);
          }
          mb.reset();
        } else if (kind === 'scooter') {
          const [x, z] = at(0, 0.5);
          if (!ok(x, z, 0.7)) return;
          scooter(ctx, x, z, yawPar + Math.PI / 2 + (rng.chance(0.5) ? Math.PI : 0), rng);
          take(x, z, 0.7);
        } else if (kind === 'ac' || kind === 'acwall') {
          // outdoor units against the wall, stacked up the floors on brackets for 'acwall'
          const wo = wallO(lot.b, a);
          // (against the wall itself: not at the kerb of a yard, nor sunk into a raised pad or a garden wall)
          if (wo === null || wo > sw + (lot.pad > 0.05 || lot.b.type === 'house' ? 0.02 : 0.3)) return;
          const [x, z] = pos(a, Math.min(wo, sw + 0.3) - 0.3);
          if (!ok(x, z, 0.5)) return;
          acUnit(mb, x, 0, z, yawOut);
          if (rng.chance(0.4)) acUnit(mb, x, 0.62, z, yawOut);
          if (kind === 'acwall' && lot.b.floors > 1) {
            const fh = lot.b.fh || 3;
            const top = Math.min(lot.b.floors, 8);
            const [wx, wz] = pos(a, wo - 0.3);
            for (let f = 1; f < top; f++) {
              if (!rng.chance(0.6)) continue;
              const da = rng.range(-1.5, 1.5);
              const [ux, uz] = pos(a + da, wo - 0.3);
              const y = f * fh + 0.25;
              acUnit(mb, ux, y, uz, yawOut);
              const [bx, bz] = pos(a + da, wo - 0.15);
              mb.at(bx, y - 0.06, bz, yawOut).mat(L.METAL).hex('#6a6c6e').box(-0.42, 0, -0.18, 0.42, 0.05, 0.18);
              // refrigerant pipe running down to the ground
              if (rng.chance(0.35)) mb.at(0, 0, 0, 0).mat(L.PAINT).hex('#d8d4c8').pipe(bx + (sd.ax === 'x' ? 0.5 : 0), y + 0.3, bz + (sd.ax === 'x' ? 0 : 0.5), bx + (sd.ax === 'x' ? 0.5 : 0), 0.1, bz + (sd.ax === 'x' ? 0 : 0.5), 0.04, 4);
            }
            void wx; void wz;
          }
          mb.reset();
          take(x, z, 0.5);
        } else if (kind === 'tank') {
          // blue poly water tank or a rain barrel
          const [x, z] = at(0, 0.6);
          if (!ok(x, z, 0.4)) return;
          mb.at(x, 0, z, 0).mat(L.PAINT).hex(rng.pick(['#2a5ab8', '#3a6ac8', '#4a7a4a'])).cyl(0, 0, 0, 0.28, 0.28, 0.9, 8, 1);
          mb.hex('#1a1a1a').cyl(0, 0.9, 0, 0.12, 0.12, 0.06, 6, 1);
          mb.reset();
          take(x, z, 0.4);
          ctx.box(x - 0.3, 0, z - 0.3, x + 0.3, 0.95, z + 0.3);
        } else if (kind === 'crates') {
          // stacked beer crates waiting for pickup
          const k = rng.int(1, 3);
          const pts = [];
          for (let j = 0; j < k; j++) pts.push(at((j - (k - 1) / 2) * 0.5, 0.48));
          if (!pts.every(([x, z]) => ok(x, z, 0.3))) return;
          const col = rng.pick(CRATE);
          for (const [x, z] of pts) {
            const hgt = rng.int(1, 6);
            for (let c = 0; c < hgt; c++) {
              mb.at(x, c * 0.3, z, yawOut + rng.range(-0.12, 0.12)).mat(L.PAINT).hex(rng.chance(0.85) ? col : rng.pick(CRATE));
              mb.box(-0.2, 0, -0.23, 0.2, 0.29, 0.23);
              if (c === hgt - 1) mb.hex('#1a1a1a').box(-0.17, 0.29, -0.2, 0.17, 0.296, 0.2, { sides: 0, bottom: false });
            }
            take(x, z, 0.3);
            ctx.box(x - 0.25, 0, z - 0.25, x + 0.25, hgt * 0.3, z + 0.25);
          }
          mb.reset();
        } else if (kind === 'gas') {
          // propane bottles chained to the wall
          const k = rng.int(1, 3);
          const [x, z] = at(0, 0.4);
          if (!ok(x, z, 0.25 * k + 0.1)) return;
          mb.at(x, 0, z, yawOut);
          for (let j = 0; j < k; j++) {
            const lx = (j - (k - 1) / 2) * 0.4;
            mb.mat(L.PAINT).hex(rng.pick(['#d8dcde', '#c8ccd0', '#b8c4cc'])).cyl(lx, 0, 0, 0.17, 0.17, 1.0, 8, 0);
            mb.blob(lx, 1.0, 0, 0.17, 0.08, 0.17, 8, 2, 0, 1);
            mb.mat(L.METAL).hex('#4a4c4e').cyl(lx, 1.06, 0, 0.05, 0.05, 0.1, 5, 1);
          }
          mb.mat(L.METAL).hex('#8a8c8e').beam(-0.25 * k, 0.8, -0.2, 0.25 * k, 0.8, -0.2, 0.015, 0.015);
          mb.reset();
          take(x, z, 0.25 * k + 0.1);
          ctx.turned(x, z, yawOut, 0.24 * k, 0.22, 0, 1.1);
        } else if (kind === 'bags') {
          // rubbish bags under a green net
          const [x, z] = at(0, 0.8);
          if (!ok(x, z, 0.6)) return;
          mb.at(x, 0, z, yawOut + rng.range(-0.3, 0.3));
          const k = rng.int(3, 8);
          for (let j = 0; j < k; j++) {
            const lx = rng.range(-0.45, 0.45), lz = rng.range(-0.25, 0.25), s = rng.range(0.7, 1.1);
            mb.mat(L.WHITE_GLOSS).hex(rng.pick(['#e4e8ec', '#c8d8e8', '#d8dcd8', '#2a2c30', '#e8e0c8'])).blob(lx, 0.2 * s + (j > 4 ? 0.25 : 0), lz, 0.28 * s, 0.24 * s, 0.26 * s, 6, 4, 0.25, j * 7 + Math.round(x));
          }
          if (rng.chance(0.6)) {
            // (the net lies over them, its hem on the ground)
            const h = k > 5 ? 0.66 : 0.46, a = 0.46, b = 0.24, A = 0.76, B = 0.54;
            mb.mat(L.NETTING).hex('#3a8a4a').quad(-a, h, b, a, h, b, a, h, -b, -a, h, -b);
            mb.quad(-A, 0.02, B, A, 0.02, B, a, h, b, -a, h, b).quad(A, 0.02, -B, -A, 0.02, -B, -a, h, -b, a, h, -b);
            mb.quad(A, 0.02, B, A, 0.02, -B, a, h, -b, a, h, b).quad(-A, 0.02, -B, -A, 0.02, B, -a, h, b, -a, h, -b);
          }
          mb.reset();
          take(x, z, 0.6);
          ctx.turned(x, z, yawOut, 0.6, 0.42, 0, 0.55);
        } else if (kind === 'sign') {
          const [x, z] = at(0, 0.5);
          if (!ok(x, z, 0.45)) return;
          standSign(ctx, x, z, yawPar + (rng.chance(0.5) ? 0 : Math.PI) + rng.range(-0.3, 0.3), rng, rng.range(0.02, 0.3));
          take(x, z, 0.45);
          ctx.box(x - 0.3, 0, z - 0.3, x + 0.3, 1.2, z + 0.3);
        } else if (kind === 'buckets') {
          const [x, z] = at(0, 0.4);
          if (!ok(x, z, 0.4)) return;
          const k = rng.int(2, 4);
          for (let j = 0; j < k; j++) {
            mb.at(x + rng.range(-0.25, 0.25), 0, z + rng.range(-0.15, 0.15), 0).mat(L.PAINT).hex(rng.pick(['#2a58b0', '#c83028', '#e8c020', '#e8e8e0', '#3a8a4a']));
            mb.cyl(0, 0, 0, 0.15, 0.12, 0.3, 7, 1);   // turned over to dry
          }
          mb.reset();
          take(x, z, 0.4);
        } else if (kind === 'stools') {
          // upturned crates with a cushion: the overflow seating outside a tiny bar
          const k = rng.int(2, 4);
          const pts = [];
          for (let j = 0; j < k; j++) pts.push(at((j - (k - 1) / 2) * 0.6, 0.4));
          if (!pts.every(([x, z]) => ok(x, z, 0.28))) return;
          for (const [x, z] of pts) {
            mb.at(x, 0, z, yawOut + rng.range(-0.4, 0.4)).mat(L.PAINT).hex(rng.pick(CRATE)).box(-0.18, 0, -0.18, 0.18, 0.4, 0.18);
            mb.hex(rng.pick(['#c83028', '#2a2a2a', '#2a58b0'])).box(-0.16, 0.4, -0.16, 0.16, 0.45, 0.16);
            take(x, z, 0.28);
            ctx.box(x - 0.2, 0, z - 0.2, x + 0.2, 0.45, z + 0.2);
          }
          mb.reset();
        } else if (kind === 'boxes') {
          const [x, z] = at(0, 0.6);
          if (!ok(x, z, 0.5)) return;
          mb.at(x, 0, z, yawOut + rng.range(-0.2, 0.2)).mat(L.PAINT);
          let y = 0;
          const k = rng.int(1, 4);
          for (let j = 0; j < k; j++) {
            const w = rng.range(0.35, 0.6), h = rng.range(0.25, 0.45), d = rng.range(0.3, 0.5);
            const ox = rng.range(-0.1, 0.1);
            mb.hex(rng.pick(['#b08a5a', '#a07a4a', '#c09a6a', '#9a8a70'])).box(ox - w / 2, y, -d / 2, ox + w / 2, y + h, d / 2);
            y += h;
          }
          mb.reset();
          take(x, z, 0.5);
          ctx.box(x - 0.3, 0, z - 0.3, x + 0.3, y, z + 0.3);
        } else if (kind === 'bench') {
          // wooden shop bench (縁台)
          const [x, z] = at(0, 0.45);
          if (!ok(x, z, 0.8)) return;
          mb.at(x, 0, z, yawOut).mat(L.WOOD).hex(rng.pick(['#8a6a48', '#6a4a30', '#a08060']));
          mb.box(-0.75, 0.38, -0.2, 0.75, 0.44, 0.2);
          for (const lx of [-0.65, 0.65]) mb.box(lx - 0.04, 0, -0.17, lx + 0.04, 0.38, 0.17);
          if (rng.chance(0.5)) mb.mat(L.PAINT).hex('#c83028').box(-0.7, 0.44, -0.18, 0.7, 0.46, 0.18, { bottom: false });
          mb.reset();
          take(x, z, 0.8);
          ctx.turned(x, z, yawOut, 0.75, 0.2, 0, 0.44);
        } else if (kind === 'rack') {
          // stepped shelf of bonsai and pots
          const [x, z] = at(0, 0.5);
          if (!ok(x, z, 0.7)) return;
          mb.at(x, 0, z, yawOut).mat(L.WOOD).hex('#7a5a3a');
          mb.box(-0.6, 0.3, -0.24, 0.6, 0.34, -0.04).box(-0.6, 0.6, -0.24, 0.6, 0.64, -0.04);
          mb.box(-0.6, 0.3, 0.02, 0.6, 0.34, 0.22);
          for (const lx of [-0.56, 0.56]) mb.box(lx - 0.03, 0, -0.24, lx + 0.03, 0.64, 0.22);
          for (let j = 0; j < 6; j++) {
            const lx = -0.45 + (j % 3) * 0.45, top = j < 3;
            mb.mat(L.CONCRETE).hex(rng.pick(['#6a4a3a', '#4a4a4a', '#8a6a5a'])).cyl(lx, top ? 0.64 : 0.34, top ? -0.14 : 0.12, 0.08, 0.1, 0.12, 6, 1);
            mb.mat(L.FOLIAGE, 0, F_SWAY).hex(rng.pick(['#3a5a2a', '#4a7a34'])).blob(lx, (top ? 0.64 : 0.34) + 0.22, top ? -0.14 : 0.12, 0.16, 0.12, 0.12, 5, 3, 0.4, j);
          }
          mb.reset();
          take(x, z, 0.7);
          ctx.turned(x, z, yawOut, 0.6, 0.25, 0, 0.85);
        } else if (kind === 'pallets') {
          const [x, z] = at(0, 1.0);
          if (sw < 1.2 && e.kind !== 'street' && e.kind !== 'arterial') return;
          if (!ok(x, z, 0.8)) return;
          const k = rng.int(2, 9);
          mb.at(x, 0, z, yawOut + rng.range(-0.15, 0.15)).mat(L.WOOD).hex(rng.pick(['#a88a5a', '#8a6a48', '#b09a70']));
          for (let j = 0; j < k; j++) mb.box(-0.6 + rng.range(-0.04, 0.04), j * 0.14, -0.5, 0.6, j * 0.14 + 0.13, 0.5, { bottom: false });
          mb.reset();
          take(x, z, 0.8);
          ctx.turned(x, z, yawOut, 0.62, 0.5, 0, k * 0.14);
        } else if (kind === 'drums') {
          const [x, z] = at(0, 0.6);
          if (!ok(x, z, 0.7)) return;
          const k = rng.int(1, 4);
          for (let j = 0; j < k; j++) {
            const lx = (j % 2) * 0.62 - 0.3, lz = j > 1 ? 0.3 : -0.3;
            const [dx, dz] = sd.ax === 'x' ? [lx, lz] : [lz, lx];
            mb.at(x + dx, 0, z + dz, 0).mat(L.METAL).hex(rng.pick(['#2a58b0', '#b83028', '#5a4a3a', '#3a6a3a', '#8a8c8e'])).cyl(0, 0, 0, 0.29, 0.29, 0.88, 8, 1);
            ctx.seg(x + dx, z + dz, x + dx, z + dz, 0, 0.88, 0.29);
          }
          mb.reset();
          take(x, z, 0.7);
        }
      }
    }
  }
}
