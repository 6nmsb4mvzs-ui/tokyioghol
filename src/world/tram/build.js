// The avenues with a tram: the track bed down the middle of the road (a lawn with the rails in
// it, stone setts in the busy quarters, asphalt over the junctions and bridges), platforms with a
// roof and a railing, and the overhead wire on its posts between the tracks.
import { L } from '../../gfx/textures.js';
import { F_GROUND, F_ALWAYS } from '../../gfx/builder.js';
import { SIGN_BY_KEY } from '../../gfx/signs.js';
import { TR } from './route.js';

const PAVED = new Set(['neon', 'office', 'towers', 'entertainment', 'upscale', 'station', 'mixed', 'shotengai']);
const GAUGE = 0.5335, B1 = TR.p1;

// box / flat in road coordinates: along the avenue t0..t1, across o0..o1 (offset from its middle,
// as in world.js: + is towards +z on a road along x, towards +x on a road along z)
const flat = (mb, r, t0, t1, o0, o1, y, tile) => (r.axis === 'x' ? mb.flat(t0, r.c + o0, t1, r.c + o1, y, tile) : mb.flat(r.c + o0, t0, r.c + o1, t1, y, tile));
const box = (mb, r, t0, t1, o0, o1, y0, y1, o) => (r.axis === 'x' ? mb.box(t0, y0, r.c + o0, t1, y1, r.c + o1, o) : mb.box(r.c + o0, y0, t0, r.c + o1, y1, t1, o));
const col = (add, r, t0, t1, o0, o1, y0, y1) => add(r.axis === 'x' ? { t: 0, x0: t0, x1: t1, y0, y1, z0: r.c + o0, z1: r.c + o1, m: 0 } : { t: 0, z0: t0, z1: t1, y0, y1, x0: r.c + o0, x1: r.c + o1, m: 0 });
// the plan gives sides to the left of +t: along x that is towards -z
const side = (r, s) => (r.axis === 'x' ? -s : s);

const lineOf = (city, r) => city.tram.lines.find((l) => l.id === r.tram);

// what lies in the middle of the road between t0 and t1: [t0, t1, 'road' | 'lawn' | 'sett' | 'green']
export function bedOf(city, r, t0, t1) {
  const P = lineOf(city, r), cut = [], out = [];
  const add = (a, b, k) => { a = Math.max(a, t0); b = Math.min(b, t1); if (b - a > 0.01) cut.push([a, b, k]); };
  for (const c of P.cl) add(c.a - TR.near, c.b + TR.near, 'road');
  for (const b of city.bridges) if (b.road === r) add(b.a0 - 1, b.a1 + 1, 'road');
  cut.sort((a, b) => a[0] - b[0]);
  const e0 = P.front0 - P.len - 2.6, e1 = P.e.front + 1.6;
  const open = (a, b) => {
    if (b - a < 0.01) return;
    if (a < e0 && b > e0) { open(a, e0); open(e0, b); return; }
    if (a < e1 && b > e1) { open(a, e1); open(e1, b); return; }
    const m = (a + b) / 2, [x, z] = r.axis === 'x' ? [m, r.c] : [r.c, m];
    out.push([a, b, m < e0 || m > e1 ? 'green' : PAVED.has(city.districtAt(x, z).type) ? 'sett' : 'lawn']);
  };
  let t = t0;
  for (const [a, b, k] of cut) { if (a > t) open(t, a); if (b > t) out.push([Math.max(a, t), b, k]); t = Math.max(t, b); }
  open(t, t1);
  return out;
}

// the carriageway of a stretch t0..t1 with the track bed in the middle
export function tramRoad(city, mb, mk, r, t0, t1, fl, add, over) {
  const h = r.w / 2;
  mb.reset().white().mat(L.ASPHALT, 0, fl);
  flat(mb, r, t0, t1, -h, -B1, 0, 8); flat(mb, r, t0, t1, B1, h, 0, 8);
  for (const [a, b, k] of bedOf(city, r, t0, t1)) {
    if (k === 'road') { mb.white().mat(L.ASPHALT, 0, fl); flat(mb, r, a, b, -B1, B1, 0, 8); continue; }
    if (k === 'green') {
      mb.white().mat(L.ASPHALT, 0, fl); flat(mb, r, a, b, -B1, B1, 0, 8);
      const p = a + (a === t0 ? 0 : 0.6), q = b - (b === t1 ? 0 : 0.6);
      if (q - p < 0.5 || over) continue;
      mb.mat(L.CONCRETE, 0, fl).hex('#b8b4ac'); box(mb, r, p, q, -B1 + 0.1, B1 - 0.1, 0, 0.2, { topLayer: L.GRASS });
      col(add, r, p, q, -B1 + 0.1, B1 - 0.1, 0, 0.2);
      continue;
    }
    if (k === 'lawn') { mb.mat(L.GRASS, 0, fl).hex('#c9cdb4'); flat(mb, r, a, b, -B1, B1, 0, 4); }
    else { mb.mat(L.STONE_PATH, 0, fl).hex('#a39d92'); flat(mb, r, a, b, -B1, B1, 0, 3); }
    mb.mat(L.CONCRETE, 0, fl).hex('#bcb8b0');
    for (const s of [-1, 1]) box(mb, r, a, b, s > 0 ? B1 - 0.02 : -B1 - 0.1, s > 0 ? B1 + 0.1 : -B1 + 0.02, -0.05, 0.05);
  }
  mb.white();
  void mk;
}

// the lines beside the tracks and between the lanes
export function tramLines(city, r, s0, s1, stripe, dashed) {
  for (const s of [-1, 1]) {
    const line = (o) => [Math.min(s * o, s * (o + 0.15)), Math.max(s * o, s * (o + 0.15))];
    const [a0, a1] = line(4.72); for (const [a, b, k] of bedOf(city, r, s0, s1)) if (k !== 'road') stripe(a, b, a0, a1, '#cbcbc4');
    dashed(s * 8.1, 0.15, '#cbcbc4');
    const [b0, b1] = line(r.w / 2 - 0.5); stripe(s0 + 1, s1 - 1, b0, b1, '#cbcbc4');
  }
}

// the rails, wires, posts and platforms, sorted by the chunk they lie in
function byChunk(city) {
  const T = city.tram, M = new Map(), q = (x, z) => { const c = city.chunkAt(x, z), k = c ? c.id : -1; let o = M.get(k); if (!o) M.set(k, (o = { rails: [], wires: [], poles: [], plats: [], ends: [] })); return o; };
  for (const { line, path, from, to } of T.tracks) {
    const s0 = from ?? 0, s1 = to ?? path.total, P = {}, Q = {};
    // straight pieces as long as the chunk allows, short ones over the crossovers
    let s = s0; const o = (s) => { path.at(s, P); return line.axis === 'x' ? P.z : P.x; };
    while (s < s1 - 0.01) { const bend = Math.abs(o(s) - o(Math.min(s1, s + 2))) > 1e-3 || Math.abs(o(s) - o(Math.min(s1, s + 16))) > 1e-3, d = Math.min(s1 - s, bend ? 1.6 : 16); path.at(s, P); path.at(s + d, Q); const e = [P.x, P.z, Q.x, Q.z, line]; const m = q((P.x + Q.x) / 2, (P.z + Q.z) / 2); m.rails.push(e); m.wires.push(e); s += d; }
  }
  for (const p of T.poles) q(p.x, p.z).poles.push(p);
  for (const p of T.plats) { const r = lineRoad(p.line, (p.a0 + p.a1) / 2), m = (p.a0 + p.a1) / 2, o = r.c + side(r, p.side) * 3.7; q(r.axis === 'x' ? m : o, r.axis === 'x' ? o : m).plats.push({ ...p, r }); }
  for (const l of T.lines) for (const [t, d] of [[l.front0 - l.len - 1.5, -1], [l.e.front + 1.1, 1]]) if (d < 0 || l.e.i === l.cl.length) { const [x, z] = T.at(l, t, TR.TO); q(x, z).ends.push({ x, z, axis: l.axis, d }); }
  return M;
}
const lineRoad = (l, t) => l.roads.find((r) => t >= r.a0 && t <= r.a1) || l.roads[0];
const of = (city, ch) => (city.tram.byChunk || (city.tram.byChunk = byChunk(city))).get(ch.id);

export function tramStatic(city, ch, B, add) {
  const Q = city.tram && of(city, ch); if (!Q) return;
  const { marks: mk, shell: mb, fine: fn, sign: sb } = B;
  // rails: a strip of concrete, the steel and the groove beside it
  mk.reset().white();
  for (const [ax, az, bx, bz, l] of Q.rails) {
    const dx = bx - ax, dz = bz - az, d = Math.hypot(dx, dz), nx = -dz / d, nz = dx / d, r = lineRoad(l, l.axis === 'x' ? (ax + bx) / 2 : (az + bz) / 2), k = bedOf(city, r, (l.axis === 'x' ? Math.min(ax, bx) : Math.min(az, bz)) + 0.01, (l.axis === 'x' ? Math.max(ax, bx) : Math.max(az, bz)) - 0.01);
    const strip = (o0, o1, y, t0, t1) => { const x0 = ax + dx * t0, z0 = az + dz * t0, x1 = ax + dx * t1, z1 = az + dz * t1; mk.quad(x0 + nx * o0, y, z0 + nz * o0, x0 + nx * o1, y, z0 + nz * o1, x1 + nx * o1, y, z1 + nz * o1, x1 + nx * o0, y, z1 + nz * o0, 0, 0, 1, 1); };
    for (const s of [-1, 1]) {
      const o = s * GAUGE, up = (l.axis === 'x' ? bx > ax : bz > az), t = (v) => { const u = l.axis === 'x' ? (v - ax) / dx : (v - az) / dz; return Math.max(0, Math.min(1, u)); };
      for (const [a, b, kind] of k) { const p = up ? t(a - 0.01) : t(b + 0.01), q = up ? t(b + 0.01) : t(a - 0.01); mk.mat(L.CONCRETE, 0, F_GROUND).hex(kind === 'road' ? '#5a5856' : '#a29e96'); strip(o - 0.17, o + 0.17, 0.0135, p, q); }
      mk.mat(L.METAL, 0, F_GROUND).hex('#a7abae'); strip(o - 0.035, o + 0.035, 0.0165, 0, 1);
      mk.mat(L.CONCRETE, 0, F_GROUND).hex('#26262a'); strip(Math.min(o - s * 0.035, o - s * 0.085), Math.max(o - s * 0.035, o - s * 0.085), 0.0165, 0, 1);
    }
  }
  // the wires
  fn.reset().mat(L.METAL).hex('#23262a');
  for (const [ax, az, bx, bz] of Q.wires) fn.beam(ax, TR.wire, az, bx, TR.wire, bz, 0.022, 0.022);
  for (const p of Q.poles) {
    const X = p.axis === 'x', a = TR.TO + 0.3;
    mb.reset().mat(L.PAINT).hex('#3d4a45').cyl(p.x, 0, p.z, 0.1, 0.075, 5.1, 8, 1).cyl(p.x, 0, p.z, 0.16, 0.15, 0.5, 8, 1);
    fn.reset().mat(L.PAINT).hex('#3d4a45');
    if (X) fn.box(p.x - 0.03, 4.98, p.z - a, p.x + 0.03, 5.04, p.z + a, { bottom: true }); else fn.box(p.x - a, 4.98, p.z - 0.03, p.x + a, 5.04, p.z + 0.03, { bottom: true });
    for (const s of [-1, 1]) {
      const x = X ? p.x : p.x + s * TR.TO, z = X ? p.z + s * TR.TO : p.z;
      fn.mat(L.PAINT).hex('#3d4a45').beam(p.x, 4.55, p.z, X ? p.x : p.x + s * a * 0.8, 4.98, X ? p.z + s * a * 0.8 : p.z, 0.03, 0.03);
      fn.mat(L.METAL).hex('#7a5a40').box(x - 0.03, TR.wire + 0.01, z - 0.03, x + 0.03, 4.98, z + 0.03);
    }
    add({ t: 0, x0: p.x - 0.1, x1: p.x + 0.1, y0: 0, y1: 5.1, z0: p.z - 0.1, z1: p.z + 0.1, m: 0 });
  }
  // the ends of the track
  for (const e of Q.ends) {
    const X = e.axis === 'x', hx = X ? 0.25 : 1, hz = X ? 1 : 0.25;
    mb.reset().mat(L.CONCRETE).hex('#a8a49c').box(e.x - hx, 0, e.z - hz, e.x + hx, 0.7, e.z + hz);
    for (let k = 0; k < 5; k++) { const o = -0.8 + k * 0.4, f = e.d < 0 ? 0.255 : -0.255; mb.mat(L.PAINT).hex(k % 2 ? '#e8e4da' : '#c03a2c'); if (X) mb.box(e.x + Math.min(0, f), 0.32, e.z + o - 0.2, e.x + Math.max(0, f), 0.58, e.z + o + 0.2); else mb.box(e.x + o - 0.2, 0.32, e.z + Math.min(0, f), e.x + o + 0.2, 0.58, e.z + Math.max(0, f)); }
    add({ t: 0, x0: e.x - hx, x1: e.x + hx, y0: 0, y1: 0.75, z0: e.z - hz, z1: e.z + hz, m: 0 });
  }
  for (const p of Q.plats) platform(city, p, mb, fn, sb, add);
}

// where things stand on a platform: its middle (under the roof) and the end by the crossing
const mid = (p) => (p.end && p.ramp < 0 && p.a1 - p.a0 > 30 ? p.a1 - 11 : (p.a0 + p.a1) / 2);

function platform(city, p, mb, fn, sb, add) {
  const r = p.r, sd = side(r, p.side), O = (a, b) => [Math.min(sd * a, sd * b), Math.max(sd * a, sd * b)], [o0, o1] = O(TR.p0, TR.p1), H = TR.ph, RL = 1.7;
  const a0 = p.a0 + (p.ramp < 0 ? RL : 0), a1 = p.a1 - (p.ramp > 0 ? RL : 0);
  mb.reset().mat(L.CONCRETE).hex('#c2beb4'); box(mb, r, a0, a1, o0, o1, -0.05, H);
  // the ramp down to the crossing
  { const [e, f] = p.ramp > 0 ? [a1, p.a1] : [a0, p.a0], X = r.axis === 'x', P = (t, o) => (X ? [t, r.c + o] : [r.c + o, t]);
    const [ax, az] = P(e, o0), [bx, bz] = P(e, o1), [cx, cz] = P(f, o1), [dx, dz] = P(f, o0), up = ((bx - ax) * (dz - az) - (bz - az) * (dx - ax)) < 0;
    if (up) mb.quad(ax, H, az, bx, H, bz, cx, 0.02, cz, dx, 0.02, dz, 0, 0, 1, 1); else mb.quad(ax, H, az, dx, 0.02, dz, cx, 0.02, cz, bx, H, bz, 0, 0, 1, 1);
    for (const [x, z, x2, z2, s] of [[ax, az, dx, dz, 1], [bx, bz, cx, cz, -1]]) { const n = ((x2 - x) * (bz - az) - (z2 - z) * (bx - ax)) * s > 0; void n; mb.triFace(x, -0.05, z, x, H, z, x2, 0.02, z2); mb.triFace(x, -0.05, z, x2, 0.02, z2, x, H, z); }
    for (let k = 0; k < 4; k++) { const t0 = e + (f - e) * k / 4, t1 = e + (f - e) * (k + 1) / 4; col(add, r, Math.min(t0, t1), Math.max(t0, t1), o0, o1, 0, H * (1 - (k + 0.5) / 4)); } }
  col(add, r, a0, a1, o0, o1, 0, H);
  // the studded strip along the edge and the white line
  const g0 = O(TR.p0 + 0.02, TR.p0 + 0.1), g1 = O(TR.p0 + 0.3, TR.p0 + 0.6);
  mb.mat(L.PAINT).hex('#e4e2da'); flat(mb, r, a0, a1, g0[0], g0[1], H + 0.004, 2);
  mb.mat(L.TACTILE).hex('#ffffff'); flat(mb, r, a0 + 0.3, a1 - 0.3, g1[0], g1[1], H + 0.006, 0.6);
  // railing towards the cars: posts, two bars, glass between them
  const q = O(TR.p1 - 0.1, TR.p1 - 0.05), n = Math.round((a1 - a0) / 1.8);
  fn.reset().mat(L.METAL).hex('#8d9498'); box(fn, r, a0, a1, q[0], q[1], H + 1.02, H + 1.08, { bottom: true }); box(fn, r, a0, a1, q[0], q[1], H + 0.12, H + 0.16, { bottom: true });
  for (let k = 0; k <= n; k++) { const t = a0 + (a1 - a0) * k / n; box(fn, r, Math.max(a0, t - 0.025), Math.min(a1, t + 0.025), q[0], q[1], H, H + 1.05); }
  fn.mat(L.PAINT).hex('#8b9896'); const gq = O(TR.p1 - 0.085, TR.p1 - 0.065); box(fn, r, a0 + 0.05, a1 - 0.05, gq[0], gq[1], H + 0.16, H + 0.72);
  col(add, r, a0, a1, ...O(TR.p1 - 0.12, TR.p1), 0, H + 1.1);
  // roof over the middle
  const m = mid(p), hl = 4.6, back = O(TR.p1 - 0.16, TR.p1 - 0.06), rf = O(TR.p0 + 0.22, TR.p1 + 0.05), c = p.line.color;
  mb.mat(L.PAINT).hex('#39433f');
  for (const t of [m - hl + 0.5, m, m + hl - 0.5]) { box(mb, r, t - 0.05, t + 0.05, back[0], back[1], H, H + 2.35); col(add, r, t - 0.06, t + 0.06, ...O(TR.p1 - 0.18, TR.p1 - 0.04), 0, H + 2.35); }
  mb.hex('#d8d6cc'); box(mb, r, m - hl, m + hl, rf[0], rf[1], H + 2.35, H + 2.43, { bottom: true });
  const fa = O(TR.p0 + 0.2, TR.p0 + 0.23); mb.hex(c); box(mb, r, m - hl, m + hl, fa[0], fa[1], H + 2.31, H + 2.45, { bottom: true });
  const lt = O(3.55, 3.63); fn.mat(L.WHITE, 1.7, F_ALWAYS).hex('#fff1d8'); box(fn, r, m - hl + 0.6, m + hl - 0.6, lt[0], lt[1], H + 2.325, H + 2.35, { bottom: true });
  // the name of the stop: under the roof at both ends, facing along the platform
  const e = SIGN_BY_KEY['tramstop_' + p.st.id];
  if (e) for (const s of [-1, 1]) {
    const t = m + s * (hl - 0.35), o = sd * 3.72, x = r.axis === 'x' ? t : r.c + o, z = r.axis === 'x' ? r.c + o : t, yaw = r.axis === 'x' ? Math.PI / 2 : 0;
    fn.mat(L.METAL).hex('#2c3230'); box(fn, r, t - 0.03, t + 0.03, o - 0.52, o + 0.52, H + 1.93, H + 2.31, { bottom: true });
    sb.reset().mat(0, 0.5, F_ALWAYS, 0).white();
    for (const f of [0, 1]) sb.sign(x + (r.axis === 'x' ? (f ? -0.035 : 0.035) : 0), H + 1.945, z + (r.axis === 'x' ? 0 : (f ? -0.035 : 0.035)), 1, 0.35, yaw + f * Math.PI, e, false);
    sb.reset();
  }
  mb.reset(); fn.reset();
}

// close by: a bench, the timetable, the light on the platform
export function tramDetail(city, ch, ctx) {
  const Q = city.tram && of(city, ch); if (!Q) return;
  const mb = ctx.mb, H = TR.ph;
  for (const p of Q.plats) {
    const r = p.r, sd = side(r, p.side), m = mid(p), W = (t, o) => (r.axis === 'x' ? [t, r.c + sd * o] : [r.c + sd * o, t]);
    const [bx, bz] = W(m + 1.9, TR.p1 - 0.38), X = r.axis === 'x', hx = X ? 0.85 : 0.17, hz = X ? 0.17 : 0.85;
    mb.reset().mat(L.WOOD).hex('#a98c66').box(bx - hx, H + 0.4, bz - hz, bx + hx, H + 0.45, bz + hz, { bottom: true });
    mb.mat(L.METAL).hex('#4a5250'); for (const s of [-1, 1]) { const t = s * 0.6; mb.box(bx + (X ? t - 0.03 : -0.13), H, bz + (X ? -0.13 : t - 0.03), bx + (X ? t + 0.03 : 0.13), H + 0.4, bz + (X ? 0.13 : t + 0.03)); }
    ctx.box(bx - hx, 0, bz - hz, bx + hx, H + 0.45, bz + hz);
    // timetable in a frame on the railing
    const [tx, tz] = W(m - 1.7, TR.p1 - 0.14), ty = X ? (sd > 0 ? Math.PI : 0) : (sd > 0 ? -Math.PI / 2 : Math.PI / 2);
    mb.at(tx, 0, tz, ty).mat(L.METAL).hex('#30343a').box(-0.42, H + 0.95, 0, 0.42, H + 1.75, 0.05, { bottom: true });
    const e = SIGN_BY_KEY['trammap']; mb.reset();
    if (e) { ctx.sb.reset().mat(0, 0.55, F_ALWAYS, 0).white().at(tx, 0, tz, ty).sign(0, H + 0.99, 0.055, 0.76, 0.72, 0, e, false); ctx.sb.reset(); }
    const [lx, lz] = W(m, 3.6); ctx.light(lx, H + 2.25, lz, { r: 1, g: 0.86, b: 0.66 }, 1.3, 7, 0.1, { pool: 2.6, halo: 0.15 });
  }
}
