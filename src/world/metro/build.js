// The rooms of the underground, drawn when somebody comes near (system.js): the stairs from the
// pavement with the way to the station, the concourse with its gates, the island platform with
// its doors, and the tunnels. Every station is built in its own frame (st.F, u along the
// platform, v across it, y over the concourse floor); interiors/build.js has the builders.
import * as THREE from 'three';
import { L } from '../../gfx/textures.js';
import { F_ALWAYS, MeshBuilder } from '../../gfx/builder.js';
import { SIGN_BY_KEY } from '../../gfx/signs.js';
import { adFor } from '../adplaces.js';
import { writeText } from '../../gfx/glyphs.js';
import { Frame } from '../kit.js';
import { cutAll, polyUp, segParts, areaOf } from '../clip.js';
import { IB, makeMeshes } from '../interiors/build.js';
import { vendingIn, extinguisher, trashBin, clock, faceZ, signZ } from '../interiors/parts.js';
import { G, IN, stairOf, frameAt, spread } from './plan.js';

const PI = Math.PI, YP = -G.DROP, WALL = G.TO + G.SIDE, ENDU = G.PL + 2, DOORH = 1.32;
const RY = YP - G.RAIL, BED = RY - 0.22, CEIL = -1.2;
export const INNER = stairOf(G.DROP), HOLE = [6.4, IN.top];
// where the doors of a train stand along the platform (it always stops in the middle)
export const DOOR_U = (() => {
  const B = 8.75, xs = (a, b) => [0.5, 1.5, 2.5, 3.5].map((k) => a + k * (b - a) / 4), half = [...xs(-B, B).map((x) => 9 + x), ...xs(-B, B - 2.2).map((x) => 27 + x)];
  return [...half.map((u) => -u).reverse(), ...half];
})();
export const GATES = { v0: -3.3, pitch: 0.94, n: 7, half: 0.8, wide: [3.4, 4.5] };

// what each station is clad with: wall layer and colour, tile size, floor, dado
const LOOKS = {
  white: { wall: 'I_TILE_WHITE', col: '#e9e7df', tile: 1.2, floor: '#b7b3aa', dado: null, trim: '#5a5e62' },
  cream: { wall: 'TILE_SMALL', col: '#e2d6bb', tile: 1.6, floor: '#a9a294', dado: '#8a7a62', trim: '#5c5246' },
  sage: { wall: 'TILE_SMALL', col: '#b9c4b4', tile: 1.6, floor: '#9fa29a', dado: '#6c7a6c', trim: '#4c544c' },
  brick: { wall: 'BRICK_RED', col: '#c9a48e', tile: 2, floor: '#9c948a', dado: null, trim: '#4a3c34' },
  stone: { wall: 'I_MARBLE', col: '#d9d4c8', tile: 2.4, floor: '#c4beb2', dado: null, trim: '#7a6a4a' },
  blue: { wall: 'TILE_SMALL', col: '#b4c2ce', tile: 1.6, floor: '#a2a8ac', dado: '#5c7084', trim: '#46505a' },
  raw: { wall: 'I_CONCRETE', col: '#c2beb6', tile: 3, floor: '#94928c', dado: null, trim: '#3e4246' },
};
const LOOK_OF = { Shibuya: 'white', Tokyo: 'stone', Ginza: 'stone', Asakusa: 'brick', Yanaka: 'brick', Harajuku: 'sage', Ebisu: 'brick', Akihabara: 'blue', Tsukiji: 'blue', Shibaura: 'raw', Konan: 'raw', Tennōzu: 'raw', Akasaka: 'cream', Azabu: 'cream', Ikebukuro: 'white', 'Nishi-Shinjuku': 'raw', Setagaya: 'sage', Shinagawa: 'white' };
export const lookOf = (st) => st.look || (st.look = LOOKS[LOOK_OF[st.name.name] || ['white', 'cream', 'sage', 'blue', 'brick'][(st.k * 7 + st.line.id.charCodeAt(1)) % 5]]);

const layer = (n) => L[n] ?? L.I_TILE_WHITE;
function polyDown(mb, P, y, tile) {
  const a = areaOf(P); if (Math.abs(a) < 0.0004) return;
  const Q = a > 0 ? P : P.slice().reverse(); mb.grow(Q.length, (Q.length - 2) * 3); let i0 = -1;
  Q.forEach((p, k) => { const v = mb.vert(p[0], y, p[1], 0, -1, 0, p[0] / tile, p[1] / tile); if (!k) i0 = v; });
  for (let k = 1; k < Q.length - 1; k++) mb.tri(i0, i0 + k, i0 + k + 1);
}
const poly = (r) => [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]];
const room = (q, h) => ({ x0: q[0], z0: q[1], x1: q[2], z1: q[3], h });

// A stretch of wall from a to b (the room on the side of (-dz, dx)), clad in the station's look,
// with a skirting, the line's band and its collider behind it.
function wall(ib, A, a, b, y0, y1, o = {}) {
  const mb = ib.mb, len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.02) return;
  const dx = (b[0] - a[0]) / len, dz = (b[1] - a[1]) / len, nx = -dz, nz = dx, uo = a[0] * dx + a[1] * dz;
  const run = (lay, hex, ya, yb, tile, d, emis = 0) => { if (yb - ya < 0.01) return; ib.m(lay, emis, emis ? F_ALWAYS : 0).hex(hex); mb.wallT(a[0] + nx * d, a[1] + nz * d, b[0] + nx * d, b[1] + nz * d, ya, yb, tile, tile, uo); };
  const dado = A.dado && o.floor !== false ? Math.min(y1, y0 + 1.05) : y0;
  if (dado > y0) run(layer(A.wall), A.dado, y0, dado, A.tile, 0);
  run(layer(A.wall), A.col, dado, y1, A.tile, 0);
  const lip = (ya, yb, d, hex) => { ib.m(L.PAINT).hex(hex); mb.quad(a[0] + nx * d, ya, a[1] + nz * d, b[0] + nx * d, ya, b[1] + nz * d, b[0] + nx * d, yb, b[1] + nz * d, a[0] + nx * d, yb, a[1] + nz * d); mb.quad(a[0] + nx * d, yb, a[1] + nz * d, b[0] + nx * d, yb, b[1] + nz * d, b[0], yb, b[1], a[0], yb, a[1]); };
  if (o.floor !== false) lip(y0, y0 + 0.12, 0.012, A.trim);
  if (o.band && y1 - y0 > 2) lip(o.band, o.band + 0.16, 0.01, o.col);
  if (o.solid !== false) { const t = 0.4, x0 = Math.min(a[0], b[0], a[0] - nx * t, b[0] - nx * t), x1 = Math.max(a[0], b[0], a[0] - nx * t, b[0] - nx * t), z0 = Math.min(a[1], b[1], a[1] - nz * t, b[1] - nz * t), z1 = Math.max(a[1], b[1], a[1] - nz * t, b[1] - nz * t); ib.solid(x0, y0 - 0.3, z0, x1, y1 + 0.3, z1); }
  if (o.list) o.list.push({ a, b, len, dx, dz, nx, nz, yaw: Math.atan2(nx, nz) });
}

// Rooms on one level joined to each other: a floor and a ceiling for each, and walls along the
// parts of their outlines that lie in no other room (near: rooms that somebody else draws).
function shell(ib, A, own, near, o = {}) {
  const mb = ib.mb, walls = [], y = o.y || 0;
  own.forEach((r, i) => {
    const cut = [...near, ...own.slice(0, i)];
    ib.m(L.I_TERRAZZO).hex(A.floor); for (const P of cutAll(poly(r), [...cut, ...(o.holes || [])])) polyUp(mb, P, y, 2);
    ib.m(L.I_CEILING).hex(o.ceil || '#d9d8d2'); for (const P of cutAll(poly(r), cut)) polyDown(mb, P, y + r.h, 2.4);
    const all = [...near, ...own.filter((q) => q !== r)], E = [[[r.x0, r.z0], [r.x1, r.z0]], [[r.x1, r.z0], [r.x1, r.z1]], [[r.x1, r.z1], [r.x0, r.z1]], [[r.x0, r.z1], [r.x0, r.z0]]];
    for (const [a, b] of E) {
      const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      for (const [s, t] of segParts(a, b, all)) wall(ib, A, at(s), at(t), y, y + r.h, { band: y + 2.05, col: o.col, list: walls });
      // over an opening into a lower room
      for (const q of all) if (q.h < r.h - 0.02) for (const [s, t] of segParts(a, b, [q], true)) wall(ib, A, at(s), at(t), y + q.h, y + r.h, { floor: false });
    }
  });
  return walls;
}

// A flight of stairs in the frame of p (down along +x, from height 0): treads, risers, nosings
function flights(ib, p, parts, z0, z1, A, o = {}) {
  const mb = ib.mb, F = o.F;
  for (const q of parts) {
    ib.m(L.I_TERRAZZO).hex(o.col || '#a7a29a');
    if (!q.n) { mb.flat(q.x0, z0, q.x1, z1, q.y0, 2); ib.m(L.TACTILE).hex('#dcb42c'); mb.flat(q.x1 - 0.32, z0 + 0.1, q.x1 - 0.02, z1 - 0.1, q.y0 + 0.004, 0.3); F.box(ib.cc, q.x0, q.y0 - 0.4, z0, q.x1, q.y0, z1); continue; }
    const n = q.n, run = (q.x1 - q.x0) / n, rise = (q.y0 - q.y1) / n;
    for (let i = 0; i < n; i++) {
      const x = q.x0 + i * run, y = q.y0 - (i + 1) * rise;
      ib.m(L.I_TERRAZZO).hex(o.riser || '#8f8a82'); mb.wallT(x, z1, x, z0, y, y + rise, 2, 2);
      if (i < n - 1) { ib.m(L.I_TERRAZZO).hex(o.col || '#a7a29a'); mb.flat(x, z0, x + run, z1, y, 2); ib.m(L.PAINT).hex(i === 0 || i === n - 2 ? '#d8b02a' : '#4c4a46'); mb.flat(x + run - 0.045, z0, x + run - 0.002, z1, y + 0.003, 1); }
    }
    ib.m(L.PAINT).hex('#d8b02a'); mb.flat(q.x0 - 0.05, z0, q.x0 - 0.002, z1, q.y0 + 0.004, 1);
    F.ramp(ib.cc, q.x0, z0, q.x1, z1, q.y1 - rise * 0.5, q.y0 - rise * 0.5, '-x', 0, 0.45);
  }
}
// a rail along the wall of a stair (following its flights) at z, on brackets
function rail(ib, parts, z, zw, h, hex = '#b9bcbe') {
  const mb = ib.mb; ib.m(L.METAL).hex(hex);
  for (const q of parts) { mb.rod(q.x0, q.y0 + h, z, q.x1, q.y1 + h, z, 0.02, 0.02, 7, true); for (let x = q.x0 + 0.2; x < q.x1; x += 1.6) { const y = q.y0 + (q.y1 - q.y0) * (x - q.x0) / (q.x1 - q.x0) + h; mb.rod(x, y, z, x, y - 0.06, zw, 0.009, 0.009, 5, false); } }
}
// the line a head's height over a flight, from x a to b (lower than top)
function overhead(parts, h, top, a, b) {
  const Y = (x) => { for (const q of parts) if (x <= q.x1 + 1e-6) return q.y0 + (q.y1 - q.y0) * Math.max(0, x - q.x0) / (q.x1 - q.x0); return parts[parts.length - 1].y1; };
  const xs = [a, b]; for (const q of parts) { for (const x of [q.x0, q.x1]) if (x > a + 0.02 && x < b - 0.02) xs.push(x); const ya = q.y0 + h - top, yb = q.y1 + h - top; if (ya > 0 && yb < 0) { const x = q.x0 + (q.x1 - q.x0) * ya / (ya - yb); if (x > a + 0.02 && x < b - 0.02) xs.push(x); } }
  xs.sort((p, q) => p - q); return xs.map((x) => [x, Math.min(top, Y(x) + h)]);
}

const LAMP = '#fff6e6', COOL = '#f4f8ff';
// a lamp set into a ceiling at height y, from (x0, z0) to (x1, z1)
const strip = (ib, x0, z0, x1, z1, y, e = 1.5, col = LAMP) => { ib.m(L.WHITE, e, F_ALWAYS).hex(col); ib.mb.flat(x0, z0, x1, z1, y - 0.012, 1, true); ib.m(L.METAL).hex('#c9cbcb'); for (const [a, b, c, d] of [[x0 - 0.03, z0 - 0.03, x1 + 0.03, z0], [x0 - 0.03, z1, x1 + 0.03, z1 + 0.03], [x0 - 0.03, z0, x0, z1], [x1, z0, x1 + 0.03, z1]]) ib.mb.box(a, y - 0.02, b, c, y, d, { bottom: true, top: false }); };
const text = (ib, str, x, y, z, o = {}) => { ib.sb.mat(0, o.glow || 0, o.glow ? F_ALWAYS : 0, 0).hex(o.col || '#22262a'); return writeText(ib.sb, str, x, y, z, o); };
const entry = (k) => SIGN_BY_KEY[k];

// a lit box sign hanging from the ceiling, lettered on both sides by draw(side)
function hanging(ib, x, z, a, w, h, y, yc, body, draw) {
  for (const s of [0, 1]) {
    const p = ib.at(x, z, a + s * PI, 0);
    if (!s) { ib.m(L.PAINT).hex(body); ib.mb.box(-w / 2, y, -0.06, w / 2, y + h, 0.06, { sides: 15, bottom: true }); ib.m(L.METAL).hex('#8e9294'); for (const q of [-w * 0.36, w * 0.36]) ib.mb.box(q - 0.015, y + h, -0.015, q + 0.015, yc, 0.015); }
    draw(s); p.end();
  }
}
// the round mark of a line: a disc in its colour with its letter
function mark(ib, line, x, y, z, r, glow = 0.9) {
  ib.m(L.WHITE, glow * 0.55, F_ALWAYS).hex(line.color); const n = 22, mb = ib.mb; mb.grow(n + 1, n * 3); const c = mb.vert(x, y, z, 0, 0, 1, 0, 0);
  for (let i = 0; i < n; i++) mb.vert(x + Math.cos(i / n * 2 * PI) * r, y + Math.sin(i / n * 2 * PI) * r, z, 0, 0, 1, 0, 0); for (let i = 0; i < n; i++) mb.tri(c, c + 1 + i, c + 1 + (i + 1) % n);
  text(ib, line.code, x, y - r * 0.44, z + 0.004, { size: r * 1.24, face: 'sans', col: '#ffffff', glow });
}
const newIB = (F, y0, y1, seed, box) => { const ib = new IB({ F, room: { x0: box[0], z0: box[1], x1: box[2], z1: box[3], y0, y1 }, kind: 'metro', seed, theme: null, indoor: true, P: F.oy }); ib.variant = 0; ib.floor = 'stone'; ib.amb = 1; return ib; };
const hashOf = (st, n = 0) => (st.line.id.charCodeAt(1) * 7919 + st.k * 104729 + n * 1299709) >>> 0;

// The next advert for a place in the station (not one of the last few again)
function advert(ib, kinds, x, z) { const l = ib.advs || (ib.advs = []), e = adFor(kinds, ib.F.wx(x, z), ib.F.wz(x, z), l.n = (l.n || 0) + 1, { inside: true, not: l }); if (e.brand) { l.push(e.brand); if (l.length > 9) l.shift(); } return e; }

// What hangs on a stretch of wall: adverts in frames at eye height, here and there two sheets
// side by side or a wide one
function posters(ib, w, o = {}) {
  if (w.len < 2.4) return;
  const n = Math.max(1, Math.floor((w.len - 1) / (o.every || 3.4)));
  for (let i = 0; i < n; i++) {
    if (ib.rng.chance(o.skip ?? 0.25)) continue;
    const t = w.len * (i + 0.5) / n, x = w.a[0] + w.dx * t, z = w.a[1] + w.dz * t, q = ib.rng.next(), wide = q < 0.3 && w.len / n > 2.6, two = !wide && q < 0.55 && w.len / n > 2.2, h = wide ? 1.0 : 1.12, y = wide ? 0.86 : 0.78;
    if (o.keep && (o.keep(x, z) || ((wide || two) && [-0.8, 0.8].some((d) => o.keep(x + w.dx * d, z + w.dz * d))))) continue;
    const p = ib.at(x, z, w.yaw, o.y || 0), f = 0.03;
    for (const c of two ? [-0.46, 0.46] : [0]) {
      const e = advert(ib, wide ? 'billboard' : 'adt', x, z), ww = wide ? 2.0 : h * e.aspect, X = ww / 2; ib.m(L.METAL).hex('#9a9ea0');
      ib.mb.box(c - X - f, y - f, 0, c + X + f, y, 0.028).box(c - X - f, y + h, 0, c + X + f, y + h + f, 0.028).box(c - X - f, y, 0, c - X, y + h, 0.028).box(c + X, y, 0, c + X + f, y + h, 0.028);
      signZ(ib, 'adt', c, y, 0.012, ww, h, (o.lit ? 0.42 : 0.16) * (e.em ?? 1), false, e);
    }
    p.end();
  }
}
// a lit panel on a pillar, on the two sides one walks towards; s: half the pillar
function pillarAds(ib, u, v, s, y) {
  for (const g of [-1, 1]) { const e = advert(ib, 'adv', u, v), p = ib.at(u + g * s, v, g * PI / 2, y), h = 1.0, w = h * e.aspect; ib.m(L.METAL).hex('#2a2d30'); ib.mb.box(-w / 2 - 0.025, 0.9, 0, w / 2 + 0.025, 0.95 + h, 0.03, { sides: 15, bottom: true }); signZ(ib, 'adv', 0, 0.925, 0.032, w, h, 0.6 * (e.em ?? 1), false, e); p.end(); }
}

// ------------------------------------------------------------------ the way down from the street
// Stairs and corridor of one entrance, in the station's frame.
export function* entranceSteps(e, mats) {
  const st = e.st, F = st.F0 || (st.F0 = new Frame(st.F.ox, st.F.oz, st.F.yaw, st.yc)), A = lookOf(st), H = e.H, S = e.S, W = G.WO / 2, col = st.line.color;
  const legs = e.ways.map((q) => room(q, G.CH)), hall = room([-G.CU, -G.CV, G.CU, G.CV], G.HC), end = legs[legs.length - 1];
  // (the way reaches a little into the hall, so that the two are one)
  const grow = (r) => { if (r.z1 >= -G.CV - 0.01 && r.z1 <= -G.CV + 0.01) r.z1 += 0.1; if (r.z0 >= G.CV - 0.01 && r.z0 <= G.CV + 0.01) r.z0 -= 0.1; if (r.x1 >= -G.CU - 0.01 && r.x1 <= -G.CU + 0.01) r.x1 += 0.1; if (r.x0 >= G.CU - 0.01 && r.x0 <= G.CU + 0.01) r.x0 -= 0.1; };
  grow(end); e.rooms = legs;
  // (and each leg of it a little into the one before)
  for (let i = 1; i < legs.length; i++) {
    const a = legs[i - 1], b = legs[i], k = 0.1, t = (p, q) => Math.abs(p - q) < 0.02;
    if (t(b.z0, a.z1)) b.z0 -= k; else if (t(b.z1, a.z0)) b.z1 += k; else if (t(b.x0, a.x1)) b.x0 -= k; else if (t(b.x1, a.x0)) b.x1 += k;
  }
  const ib = newIB(F, 0, G.CH, hashOf(st, e.n + 1), [end.x0, end.z0, end.x1, end.z1]);
  // the shaft of the stair as a room of its own that is there already
  const E = e.F, loc = (x, z) => F.local(E.wx(x, z), E.wz(x, z)), s0 = loc(S.len - 2.6, -W), s1 = loc(S.len + 0.02, W), shaft = room([Math.min(s0[0], s1[0]), Math.min(s0[1], s1[1]), Math.max(s0[0], s1[0]), Math.max(s0[1], s1[1])], G.CH);
  const walls = shell(ib, A, legs, [hall, shaft], { col });
  yield;
  // the stair
  const a = E.yaw - F.yaw, first = F.local(e.tx, e.tz), p = ib.at(first[0], first[1], a, H), mb = ib.mb;
  flights(ib, p, S.parts, -W, W, A, { F: E });
  // (the last tread is the corridor's floor, up to its wall)
  ib.m(L.I_TERRAZZO).hex(A.floor); mb.flat(S.len - G.RUN, -W, S.len + 0.02, W, -H, 2);
  const top = overhead(S.parts, G.CH, -0.34, G.OL, S.len + 0.02);
  for (const s of [-1, 1]) {
    const wallAt = (x0, x1, y1) => { const q = s < 0 ? [x0, x1] : [x1, x0]; ib.m(layer(A.wall)).hex(A.col); mb.wallT(q[0], s * W, q[1], s * W, -H, y1, A.tile, A.tile, s < 0 ? x0 : -x1); };
    wallAt(0, G.OL, -0.9); wallAt(G.OL, S.len + 0.02, -0.33);
    E.box(ib.cc, -0.02, -H - 0.3, s < 0 ? -W - 0.35 : W, S.len, -0.32, s < 0 ? -W : W + 0.35);
    // the line's band runs down with the stair
    for (const q of S.parts) { ib.m(L.PAINT).hex(col); const y = 1.5, k = 0.12, z = s * (W - 0.012), P = s < 0 ? [q.x0, q.y0, q.x1, q.y1] : [q.x1, q.y1, q.x0, q.y0]; if (Math.min(q.y0, q.y1) + y < -0.4) mb.quad(P[0], Math.min(-0.36, P[1] + y), z, P[2], Math.min(-0.36, P[3] + y), z, P[2], Math.min(-0.34, P[3] + y + k), z, P[0], Math.min(-0.34, P[1] + y + k), z); }
    rail(ib, S.parts, s * (W - 0.09), s * W, 0.86);
  }
  // its ceiling: level under the pavement, then down with the steps
  ib.m(L.I_CEILING).hex('#d2d1cb');
  for (let i = 0; i + 1 < top.length; i++) {
    const [x0, y0] = top[i], [x1, y1] = top[i + 1]; mb.quad(x0, y0, -W, x1, y1, -W, x1, y1, W, x0, y0, W, x0 / 2.4, 0, x1 / 2.4, W * 2 / 2.4);
    if (Math.abs(y1 - y0) < 0.01) E.box(ib.cc, x0, y0, -W - 0.3, x1, y0 + 0.3, W + 0.3); else E.ramp(ib.cc, x0, -W - 0.3, x1, W + 0.3, y1 + 0.3, y0 + 0.3, '-x', 0, 0.3);
  }
  // lamps across it, every third metre
  for (let i = 0; i + 1 < top.length; i++) { const [x0, y0] = top[i], [x1, y1] = top[i + 1], n = x1 - x0 < 0.3 ? 0 : Math.max(1, Math.round((x1 - x0) / 2.6)); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, dy = (y1 - y0) / (x1 - x0) * 0.07; ib.m(L.WHITE, 1.5, F_ALWAYS).hex(LAMP); mb.quad(x - 0.07, y - dy - 0.012, -0.55, x + 0.07, y + dy - 0.012, -0.55, x + 0.07, y + dy - 0.012, 0.55, x - 0.07, y - dy - 0.012, 0.55); } }
  p.light(S.len * 0.62, -H * 0.62 + 2.1, 0, LAMP, 1.5, 7); p.light(S.len + 0.6, -H + 2.35, 0, LAMP, 1.5, 7);
  // over the foot of the stair, seen from below: the way out
  // (and from above: where it leads)
  { const q = ib.at(...loc(S.len + 0.095, 0), a - PI / 2, 0); ib.m(L.PAINT).hex('#22262a'); faceZ(ib.mb, -0.8, 2.12, 0.8, 2.48, 0.004, 0, 0, 1, 1); mark(ib, st.line, -0.6, 2.3, 0.008, 0.125); text(ib, st.line.name, -0.4, 2.235, 0.01, { size: 0.19, align: 'l', col: '#ffffff', glow: 0.8, maxW: 1.1 }); q.end(); }
  { const y = -H + 2.12, q = ib.at(...loc(S.len + 0.1, 0), a + PI / 2, 0), z = 0.03; ib.m(L.WHITE, 0.75, F_ALWAYS).hex('#e8bb1c'); ib.mb.box(-0.8, y + H, 0, 0.8, y + H + 0.36, z, { sides: 15, bottom: true }); const ex = entry('exitsign'); if (ex) signZ(ib, 'exit', -0.24, y + H + 0.03, z + 0.004, 1.06, 0.3, 0.5, false, ex); text(ib, String(e.n + 1), 0.58, y + H + 0.08, z + 0.004, { size: 0.3, glow: 0.2 }); q.end(); }
  p.end(); yield;
  // corridors: lamps along them, the guiding strip, posters and signs to the trains
  const intoEnd = end.x0 >= G.CU - 0.2 || end.x1 <= -G.CU + 0.2;
  for (const r of legs) {
    const alongX = r === end ? intoEnd : r.x1 - r.x0 > r.z1 - r.z0, L0 = alongX ? r.x1 - r.x0 : r.z1 - r.z0, n = Math.max(1, Math.round(L0 / 3)), cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    for (let i = 0; i < n; i++) { const t = (alongX ? r.x0 : r.z0) + L0 * (i + 0.5) / n; if (alongX) strip(ib, t - 0.6, cz - 0.09, t + 0.6, cz + 0.09, G.CH); else strip(ib, cx - 0.09, t - 0.6, cx + 0.09, t + 0.6, G.CH); if (i % 2 === 0) ib.light(alongX ? t : cx, G.CH - 0.35, alongX ? cz : t, LAMP, 1.5, 8); }
    ib.m(L.TACTILE).hex('#dcb42c'); if (alongX) mb.flat(r.x0 + G.CW / 2, cz - 0.15, r.x1 - (r === end ? 0 : G.CW / 2), cz + 0.15, 0.004, 0.3); else mb.flat(cx - 0.15, r.z0 + (r === end && r.z0 > 0 ? 0 : G.CW / 2), cx + 0.15, r.z1 - (r === end && r.z1 < 0 ? 0 : G.CW / 2), 0.004, 0.3);
  }
  for (const w of walls) posters(ib, w, { skip: 0.35, every: 3.6 });
  ib.solid(end.x0 - 1, -0.4, end.z0 - 1, end.x1 + 1, 0, end.z1 + 1); for (const r of legs) { ib.solid(r.x0 - 0.5, -0.4, r.z0 - 0.5, r.x1 + 0.5, 0, r.z1 + 0.5); ib.solid(r.x0, G.CH, r.z0, r.x1, G.CH + 0.3, r.z1); }
  E.box(ib.cc, S.len - 0.4, -H - 0.4, -W, S.len + 0.6, -H, W);
  // where the way enters the hall: the line, seen by those who come from the street
  {
    const horiz = intoEnd, sg = horiz ? Math.sign(end.x0 + end.x1) : Math.sign(end.z0 + end.z1), x = horiz ? sg * (G.CU + 1.2) : (end.x0 + end.x1) / 2, z = horiz ? (end.z0 + end.z1) / 2 : sg * (G.CV + 1.2), yaw = horiz ? sg * PI / 2 : sg > 0 ? 0 : PI;
    if ((horiz ? end.x1 - end.x0 : end.z1 - end.z0) > 3.2) hanging(ib, x, z, yaw, 2.3, 0.34, 2.18, G.CH, '#22262a', (s) => {
      if (s === 0) { mark(ib, st.line, -0.94, 2.35, 0.062, 0.125); text(ib, st.line.name, -0.72, 2.3, 0.064, { size: 0.19, align: 'l', col: '#ffffff', glow: 0.8 }); }
      else { ib.m(L.WHITE, 0.7, F_ALWAYS).hex('#e8bb1c'); faceZ(ib.mb, -1.12, 2.2, 1.12, 2.5, 0.062, 0, 0, 1, 1); const ex = entry('exitsign'); if (ex) signZ(ib, 'exit', -0.3, 2.21, 0.066, 0.98, 0.28, 0.4, false, ex); text(ib, String(e.n + 1), 0.6, 2.25, 0.066, { size: 0.28, glow: 0.2 }); }
    });
  }
  ib.home(); yield;
  const mm = makeMeshes(ib, [], mats);
  return { e, group: mm.group, meshes: mm.meshes, cols: ib.cols, lights: ib.lights, items: ib.items, seats: ib.seats, emit: ib.emit };
}

// ------------------------------------------------------------------ the station
export function* stationSteps(st, mats) {
  const F = st.F0 || (st.F0 = new Frame(st.F.ox, st.F.oz, st.F.yaw, st.yc)), A = lookOf(st), line = st.line, col = line.color, ib = newIB(F, 0, G.HC, hashOf(st), [-G.CU, -G.CV, G.CU, G.CV]), mb = ib.mb;
  const legs = st.ent.map((e) => { const q = e.ways[e.ways.length - 1], r = room(q, G.CH); if (r.z1 <= -G.CV + 0.01) r.z1 = -G.CV + 0.1; if (r.z0 >= G.CV - 0.01) r.z0 = G.CV - 0.1; if (r.x1 <= -G.CU + 0.01) r.x1 = -G.CU + 0.1; if (r.x0 >= G.CU - 0.01) r.x0 = G.CU - 0.1; return r; });
  const hall = room([-G.CU, -G.CV, G.CU, G.CV], G.HC), holes = [-1, 1].map((s) => ({ x0: s < 0 ? -HOLE[1] : HOLE[0], x1: s < 0 ? -HOLE[0] : HOLE[1], z0: -IN.wide, z1: IN.wide }));
  const walls = shell(ib, A, [hall], legs, { col, holes });
  // the floor as a solid, round the two openings
  for (const r of cutAll(poly({ x0: -G.CU - 0.5, x1: G.CU + 0.5, z0: -G.CV - 0.5, z1: G.CV + 0.5 }), holes)) ib.solid(Math.min(...r.map((p) => p[0])), CEIL, Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[0])), 0, Math.max(...r.map((p) => p[1])));
  ib.solid(-G.CU - 0.5, G.HC, -G.CV - 0.5, G.CU + 0.5, G.HC + 0.4, G.CV + 0.5);
  yield;
  // lamps: two rows along the hall, and a panel over each opening
  for (const v of [-4.9, 0, 4.9]) for (let u = -27; u <= 27.1; u += 4.5) { strip(ib, u - 1.25, v - 0.1, u + 1.25, v + 0.1, G.HC, 1.35); }
  for (let u = -27; u <= 27.1; u += 9) for (const v of [-4, 4]) ib.light(u, G.HC - 0.4, v, LAMP, 1.7, 11);
  // pillars
  const pil = [];
  for (const u of [-26.5, -20.8, -10, -3.4, 3.4, 10, 20.8, 26.5]) for (const v of [-4.75, 4.75]) {
    if (legs.some((r) => r.x0 < u + 0.6 && r.x1 > u - 0.6 && Math.sign(r.z0 + r.z1) === Math.sign(v) && (r.z1 - r.z0 < 9 || Math.abs(u) < 17))) { if (Math.abs(u) > 17 && legs.some((r) => Math.abs((r.x0 + r.x1) / 2 - u) < 1.2 && Math.abs(r.z0 + r.z1) > 2 * G.CV)) continue; }
    pil.push([u, v]); const s = 0.29;
    ib.m(layer(A.wall)).hex(A.dado || A.col); mb.box(u - s, 0.12, v - s, u + s, G.HC, v + s, { sides: 15, top: false, tile: A.tile }); if (Math.abs(u) < 25) pillarAds(ib, u, v, s, 0);
    ib.m(L.PAINT).hex(A.trim); mb.box(u - s - 0.012, 0, v - s - 0.012, u + s + 0.012, 0.12, v + s + 0.012, { sides: 15 }); ib.m(L.PAINT).hex(col); mb.box(u - s - 0.008, 2.05, v - s - 0.008, u + s + 0.008, 2.21, v + s + 0.008, { sides: 15, bottom: true }); ib.solid(u - s, 0, v - s, u + s, G.HC, v + s);
  }
  // guiding strips: along the hall, to the gates and the stairs
  ib.m(L.TACTILE).hex('#dcb42c'); for (const s of [-1, 1]) { const a = s * (IN.top + 0.55), b = s * (G.CU - 2.4), v = GATES.v0 + 3 * GATES.pitch + GATES.pitch / 2; mb.flat(Math.min(a, b), v - 0.15, Math.max(a, b), v + 0.15, 0.004, 0.3); mb.flat(Math.min(s * (IN.top + 0.05), s * (IN.top + 0.35)), -2.1, Math.max(s * (IN.top + 0.05), s * (IN.top + 0.35)), 2.1, 0.005, 0.3); }
  for (const s of [-1, 1]) gateLine(ib, s, st, A);
  yield;
  // the two openings: a glass balustrade on three sides, steel on top
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -HOLE[1] : HOLE[0], x1 = s < 0 ? -HOLE[0] : HOLE[1], w = IN.wide;
    const run = (ax, az, bx, bz) => {
      const X0 = Math.min(ax, bx), X1 = Math.max(ax, bx), Z0 = Math.min(az, bz), Z1 = Math.max(az, bz), h = X1 - X0 > Z1 - Z0;
      ib.m(L.METAL).hex('#c4c7c8'); mb.box(X0 - (h ? 0 : 0.03), 1.0, Z0 - (h ? 0.03 : 0), X1 + (h ? 0 : 0.03), 1.05, Z1 + (h ? 0.03 : 0), { sides: 15, bottom: true }); ib.m(L.PAINT).hex(A.trim); mb.box(X0 - (h ? 0 : 0.05), 0, Z0 - (h ? 0.05 : 0), X1 + (h ? 0 : 0.05), 0.14, Z1 + (h ? 0.05 : 0), { sides: 15 });
      const n = Math.max(1, Math.round((X1 - X0 + Z1 - Z0) / 1.5)); ib.m(L.METAL).hex('#a4a8aa'); for (let i = 0; i <= n; i++) { const x = X0 + (X1 - X0) * i / n, z = Z0 + (Z1 - Z0) * i / n; mb.box(x - 0.02, 0.14, z - 0.02, x + 0.02, 1.0, z + 0.02); }
      ib.gl.mat(0).hex('#cfe2e4').alpha(0.16); if (h) ib.gl.quad(X0, 0.14, Z0, X1, 0.14, Z0, X1, 1.0, Z0, X0, 1.0, Z0); else ib.gl.quad(X0, 0.14, Z0, X0, 0.14, Z1, X0, 1.0, Z1, X0, 1.0, Z0);
      ib.solid(X0 - 0.05, 0, Z0 - 0.05, X1 + 0.05, 1.05, Z1 + 0.05);
    };
    run(x0, -w - 0.05, x1, -w - 0.05); run(x0, w + 0.05, x1, w + 0.05); const e = s < 0 ? x1 : x0; run(e, -w - 0.05, e, w + 0.05);
    // the edge of the floor round it, as thick as the floor
    ib.m(L.I_PLASTER).hex('#cfccc4'); mb.wallT(x1, -w, x0, -w, CEIL, 0, 2.4, 2.4); mb.wallT(x0, w, x1, w, CEIL, 0, 2.4, 2.4); if (s < 0) mb.wallT(e, w, e, -w, CEIL, 0, 2.4, 2.4); else mb.wallT(e, -w, e, w, CEIL, 0, 2.4, 2.4);
  }
  // along the walls: machines and a map outside the gates; drinks, seats and posters within
  const spots = walls.map((w) => ({ ...w, u0: Math.min(w.a[0], w.b[0]), u1: Math.max(w.a[0], w.b[0]) })), used = [];
  const put = (w, t, half, f) => { const x = w.a[0] + w.dx * t, z = w.a[1] + w.dz * t; used.push([x, z, half]); f(x, z, w.yaw); };
  const roomOn = (w, t, half) => t - half > 0.15 && t + half < w.len - 0.15 && !used.some(([x, z, h]) => Math.hypot(x - w.a[0] - w.dx * t, z - w.a[1] - w.dz * t) < h + half + 0.1);
  const place = (test, half, f, n = 1) => { for (const w of spots) for (let t = half + 0.3; t < w.len - half - 0.2 && n > 0; t += 0.4) { const x = w.a[0] + w.dx * t; if (!test(x, w) || !roomOn(w, t, half)) continue; put(w, t, half, f); n--; } return n; };
  for (const s of [-1, 1]) {
    const out = (x) => s * x > G.CG + 1.2, inn = (x) => s * x < G.CG - 1.2 && s * x > -1;
    place(out, 1.75, (x, z, a) => ticketMachines(ib, x, z, a, st));
    place(out, 1.2, (x, z, a) => lineMap(ib, x, z, a, st));
    place(out, 0.62, (x, z, a) => vendingIn(ib, x, z, a));
    place(out, 1.05, (x, z, a) => lockers(ib, x, z, a));
    place(inn, 0.62, (x, z, a) => vendingIn(ib, x, z, a), s < 0 ? 2 : 1);
    place(inn, 1.2, (x, z, a) => bench(ib, x, z, a));
    place(inn, 1.2, (x, z, a) => lineMap(ib, x, z, a, st));
    place(inn, 0.3, (x, z, a) => { trashBin(ib, x, z, '#5c6266'); });
    place(inn, 0.2, (x, z, a) => extinguisher(ib, x, z, a));
  }
  for (const w of spots) posters(ib, w, { skip: 0.3, every: 2.6, lit: true, keep: (x, z) => used.some(([a, b, h]) => Math.hypot(a - x, b - z) < h + 0.55) });
  // signs under the ceiling: to the trains, and where the ways out are
  for (const s of [-1, 1]) {
    hanging(ib, s * (IN.top + 0.5), 0, s * PI / 2, 3.4, 0.4, 2.3, G.HC, '#22262a', (k) => {
      if (k === 0) { mark(ib, line, -1.45, 2.5, 0.062, 0.15); text(ib, line.name, -1.2, 2.43, 0.064, { size: 0.22, align: 'l', col: '#ffffff', glow: 0.8 }); text(ib, 'Platforms 1 · 2', 1.55, 2.44, 0.064, { size: 0.15, align: 'r', col: '#d8dcdc', glow: 0.7 }); }
      else exits(ib, st, s, 2.3);
    });
    hanging(ib, s * (G.CG + 5.5), 0, s * PI / 2, 3.0, 0.4, 2.3, G.HC, '#22262a', (k) => { if (k === 0) { mark(ib, line, -1.25, 2.5, 0.062, 0.15); text(ib, st.name.name, -1.0, 2.43, 0.064, { size: 0.22, align: 'l', col: '#ffffff', glow: 0.8, maxW: 2.3 }); } else exits(ib, st, s, 2.3); });
    const p = ib.at(s * 6.4, 0, 0, 0); p.end();
  }
  clock(ib, -HOLE[0] + 0.35, -G.CV + 0.02, 0, 2.45);
  yield;
  yield* platform(ib, st, A, mats);
  ib.home();
  const mm = makeMeshes(ib, [], mats);
  // the escalators hum at both ends
  const emit = (ib.emit || []).slice(); for (const s of [-1, 1]) { const f = innerFrame(st, s), z = (ESC.z0 + ESC.z1) / 2; for (const x of [1, INNER.len - 1]) emit.push({ type: 'escal', x: f.wx(x, z), y: st.yc - G.DROP * x / INNER.len, z: f.wz(x, z) }); }
  return { st, group: mm.group, meshes: mm.meshes, cols: ib.cols, lights: ib.lights, items: ib.items, seats: ib.seats, emit };
}
// the yellow side of a sign: which ways out lie ahead
function exits(ib, st, s, y) {
  const L0 = st.ent.filter((e) => (e.end ? 1 : -1) === s), ex = entry('exitsign'); ib.m(L.WHITE, 0.7, F_ALWAYS).hex('#e8bb1c'); faceZ(ib.mb, -1.4, y + 0.03, 1.4, y + 0.37, 0.062, 0, 0, 1, 1);
  if (ex) signZ(ib, 'exit', -0.68, y + 0.04, 0.066, 1.12, 0.32, 0.4, false, ex); text(ib, L0.map((e) => e.n + 1).join('  '), 0.55, y + 0.1, 0.066, { size: 0.3, glow: 0.2 });
}

function gateLine(ib, s, st, A) {
  const mb = ib.mb, X = s * G.CG, g = GATES, soft = mb.soft;
  const body = (v, i) => {
    mb.soft = 0.03; ib.m(L.PAINT).hex('#d3d6d6'); mb.box(X - g.half, 0.06, v - 0.1, X + g.half, 0.98, v + 0.1, { sides: 15 }); mb.soft = 0.01; ib.m(L.PAINT).hex('#35393c'); mb.box(X - g.half + 0.02, 0, v - 0.08, X + g.half - 0.02, 0.06, v + 0.08, { sides: 15, top: false }); mb.box(X - g.half + 0.06, 0.98, v - 0.09, X + g.half - 0.06, 1.0, v + 0.09, { sides: 15 });
    for (const q of [-1, 1]) { const x = X + q * (g.half - 0.3); ib.m(L.WHITE, 0.5, F_ALWAYS).hex('#5aa8e8'); mb.box(x - 0.11, 1.0, v - 0.075, x + 0.11, 1.014, v + 0.075, { sides: 15 }); ib.m(L.WHITE, 1.1, F_ALWAYS).hex(i === 0 || (i + (q > 0 ? 1 : 0)) % 4 !== 3 ? '#3fd06a' : '#e2452f'); mb.box(X + q * g.half - 0.004, 0.62, v - 0.055, X + q * (g.half + 0.006), 0.74, v + 0.055, { sides: 15 }); }
    ib.solid(X - g.half, 0, v - 0.1, X + g.half, 1.0, v + 0.1);
  };
  for (let i = 0; i <= g.n; i++) body(g.v0 + i * g.pitch, i); body(g.wide[1] + 0.1, 0);
  mb.soft = soft;
  // the booth at one side, glass at the other
  const b0 = -G.CV, b1 = g.v0 - 0.12, bx0 = X - 1.15, bx1 = X + 1.15;
  ib.m(L.I_PLASTER).hex('#c9c6bd'); mb.box(bx0, 0, b0, bx1, 0.98, b1, { sides: 13, top: false }); ib.m(L.I_MARBLE).hex('#5e6266'); mb.box(bx0 - 0.04, 0.98, b1 - 0.55, bx1 + 0.04, 1.02, b1 + 0.05, { sides: 15, bottom: true }); ib.m(L.I_PLASTER).hex('#c9c6bd'); mb.box(bx0, 2.05, b0, bx1, G.HC, b1, { sides: 13, top: false, bottom: true });
  ib.m(L.METAL).hex('#8c9194'); for (const x of [bx0 + 0.03, bx1 - 0.03, X]) mb.box(x - 0.03, 0.98, b1 - 0.06, x + 0.03, 2.05, b1, { sides: 15 }); for (const x of [bx0, bx1 - 0.06]) mb.box(x, 0.98, b0, x + 0.06, 2.05, b0 + 0.06, { sides: 15 });
  ib.gl.mat(0).hex('#cfe2e4').alpha(0.18); ib.gl.quad(bx0, 1.02, b1 - 0.03, bx1, 1.02, b1 - 0.03, bx1, 2.05, b1 - 0.03, bx0, 2.05, b1 - 0.03); for (const x of [bx0 + 0.03, bx1 - 0.03]) ib.gl.quad(x, 0.98, b0, x, 0.98, b1, x, 2.05, b1, x, 2.05, b0);
  ib.m(L.I_WOODFLOOR).hex('#8a7256'); mb.box(bx0 + 0.2, 0.72, b1 - 1.2, bx1 - 0.2, 0.76, b1 - 0.6, { sides: 15, bottom: true }); ib.m(L.PAINT).hex('#1e2124'); mb.box(X - 0.55, 0.76, b1 - 1.0, X - 0.1, 1.08, b1 - 0.94, { sides: 15 }); mb.box(X + 0.1, 0.76, b1 - 1.0, X + 0.55, 1.08, b1 - 0.94, { sides: 15 }); ib.m(L.WHITE, 0.6, F_ALWAYS).hex('#7fb4c8'); for (const x of [-0.55, 0.1]) mb.quad(X + x + 0.02, 0.78, b1 - 1.002, X + x + 0.02, 1.06, b1 - 1.002, X + x + 0.43, 1.06, b1 - 1.002, X + x + 0.43, 0.78, b1 - 1.002);
  const p = ib.at(X, b1, 0, 0); ib.m(L.WHITE, 0.7, F_ALWAYS).hex('#2c5f9e'); faceZ(mb, -0.8, 2.14, 0.8, 2.42, 0.012, 0, 0, 1, 1); text(ib, 'Station Office', 0, 2.21, 0.016, { size: 0.17, col: '#ffffff', glow: 0.8 }); p.end();
  ib.solid(bx0, 0, b0, bx1, G.HC, b1);
  { const a = g.wide[1] + 0.2, b = G.CV; ib.m(L.METAL).hex('#b4b8ba'); mb.box(X - 0.03, 1.12, a, X + 0.03, 1.17, b, { sides: 15, bottom: true }); mb.box(X - 0.03, 0, a, X + 0.03, 0.1, b, { sides: 15 }); for (let i = 0; i <= 2; i++) mb.box(X - 0.025, 0.1, a + (b - a) * i / 2 - 0.025, X + 0.025, 1.12, a + (b - a) * i / 2 + 0.025, { sides: 15 }); ib.gl.mat(0).hex('#cfe2e4').alpha(0.16); ib.gl.quad(X, 0.1, a, X, 0.1, b, X, 1.12, b, X, 1.12, a); ib.solid(X - 0.04, 0, a, X + 0.04, 1.17, b); }
  // over the gates
  hanging(ib, X, 0.6, s * PI / 2, 7.6, 0.42, 2.28, G.HC, '#22262a', (k) => {
    if (k === 0) { mark(ib, st.line, -3.5, 2.49, 0.062, 0.16); text(ib, st.name.name, -3.22, 2.41, 0.064, { size: 0.26, align: 'l', col: '#ffffff', glow: 0.8 }); text(ib, 'Tickets & Gates', 3.6, 2.43, 0.064, { size: 0.2, align: 'r', col: '#d8dcdc', glow: 0.7 }); }
    else { ib.m(L.WHITE, 0.7, F_ALWAYS).hex('#e8bb1c'); faceZ(mb, -3.7, 2.31, 3.7, 2.67, 0.062, 0, 0, 1, 1); const ex = entry('exitsign'); if (ex) signZ(ib, 'exit', -2.4, 2.32, 0.066, 1.2, 0.34, 0.4, false, ex); st.ent.filter((e) => (e.end ? 1 : -1) === s).forEach((e, i) => { ib.m(L.PAINT).hex('#22262a'); const x = -0.6 + i * 0.75; faceZ(mb, x - 0.2, 2.36, x + 0.2, 2.62, 0.066, 0, 0, 1, 1); text(ib, String(e.n + 1), x, 2.4, 0.07, { size: 0.24, col: '#f2c618', glow: 0.7 }); }); }
  });
  void A;
}

function ticketMachines(ib, x, z, a, st) {
  const p = ib.at(x, z, a, 0), mb = ib.mb, soft = mb.soft; mb.soft = 0.015;
  ib.m(L.PAINT).hex('#8e9498'); mb.box(-1.6, 0, 0, 1.6, 1.86, 0.1, { sides: 15 });
  for (const c of [-1.06, 0, 1.06]) {
    ib.m(L.PAINT).hex('#c5cacc'); mb.box(c - 0.46, 0.08, 0.1, c + 0.46, 1.74, 0.42, { sides: 15 }); ib.m(L.PAINT).hex('#2b3034'); mb.box(c - 0.42, 0, 0.1, c + 0.42, 0.08, 0.38, { sides: 15, top: false }); mb.box(c - 0.4, 0.98, 0.42, c + 0.4, 1.5, 0.432, { sides: 15 });
    ib.m(L.WHITE, 0.75, F_ALWAYS).hex('#dfeaf0'); faceZ(mb, c - 0.36, 1.04, c + 0.12, 1.46, 0.434, 0, 0, 1, 1); for (let i = 0; i < 6; i++) { ib.m(L.WHITE, 0.8, F_ALWAYS).hex(['#2f7ab8', '#2f7ab8', '#e8862a', '#c8323e', '#8e4a9e', '#3f9a58'][i]); const X = c - 0.31 + (i % 3) * 0.145, Y = 1.12 + Math.floor(i / 3) * 0.15; faceZ(mb, X, Y, X + 0.12, Y + 0.11, 0.436, 0, 0, 1, 1); }
    ib.m(L.METAL).hex('#8b9093'); mb.box(c + 0.18, 1.3, 0.432, c + 0.36, 1.34, 0.446, { sides: 15 }); mb.box(c + 0.18, 1.14, 0.432, c + 0.36, 1.2, 0.446, { sides: 15 }); ib.m(L.PAINT).hex('#17191b'); mb.box(c - 0.2, 0.68, 0.42, c + 0.2, 0.82, 0.428, { sides: 15 }); ib.m(L.WHITE, 0.6, F_ALWAYS).hex('#2c5f9e'); faceZ(mb, c - 0.42, 1.56, c + 0.42, 1.7, 0.422, 0, 0, 1, 1); text(ib, 'Tickets', c, 1.595, 0.426, { size: 0.1, col: '#ffffff', glow: 0.7 });
  }
  mb.soft = soft; p.solid(-1.6, 0, 0, 1.6, 1.86, 0.44); p.item(0, 1.2, 0.9, { label: 'Look at the ticket machine', text: 'Any stop on the three lines, one price. The machine wants exact change and gets none.', r: 1.1 });
  // the fare map over them
  const e = entry('metromap'); ib.m(L.METAL).hex('#9a9ea0'); mb.box(-1.2, 1.9, 0, 1.2, 2.62, 0.04, { sides: 15, bottom: true }); if (e) signZ(ib, 'metromap', 0, 1.93, 0.044, 2.32, 0.66, 0.35, false, e); p.light(0, 1.6, 1.0, COOL, 0.5, 3); p.end(); void st;
}
function lineMap(ib, x, z, a, st) {
  const p = ib.at(x, z, a, 0), e = entry('metroline_' + st.line.id), mb = ib.mb; ib.m(L.METAL).hex('#9a9ea0'); mb.box(-1.1, 0.82, 0, 1.1, 1.92, 0.05, { sides: 15, bottom: true }); ib.m(L.PAINT).hex('#f2f0ea'); faceZ(mb, -1.06, 0.86, 1.06, 1.88, 0.052, 0, 0, 1, 1);
  const m = entry('metromap'); if (m) signZ(ib, 'metromap', 0, 1.2, 0.056, 2.06, 0.62, 0.12, false, m); if (e) signZ(ib, 'metroline', 0, 0.92, 0.056, 2.06, 0.2, 0.12, false, e);
  p.item(0, 1.3, 0.5, { label: 'Look at the map', text: st.line.name + ', ' + st.line.st.length + ' stations. You are at ' + st.name.name + '.', r: 1.1 }); p.end();
}
function lockers(ib, x, z, a) {
  const p = ib.at(x, z, a, 0), mb = ib.mb; ib.m(L.PAINT).hex('#8a8f92'); mb.box(-0.98, 0, 0, 0.98, 1.86, 0.55, { sides: 15 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const X = -0.94 + i * 0.47, Y = 0.1 + j * 0.44, red = ib.rng.chance(0.35); ib.m(L.PAINT).hex(i === 3 ? '#d9cfb8' : '#d6d9d8'); mb.box(X + 0.01, Y, 0.55, X + 0.46, Y + 0.42, 0.565, { sides: 15 }); ib.m(L.METAL).hex('#6a6f72'); mb.box(X + 0.38, Y + 0.18, 0.565, X + 0.43, Y + 0.26, 0.58, { sides: 15 }); ib.m(L.WHITE, 0.9, F_ALWAYS).hex(red ? '#e2452f' : '#3fd06a'); faceZ(mb, X + 0.395, Y + 0.3, X + 0.415, Y + 0.32, 0.567, 0, 0, 1, 1); }
  p.solid(-0.98, 0, 0, 0.98, 1.86, 0.57); p.end();
}
function bench(ib, x, z, a, y = 0, both = false) {
  const p = ib.at(x, z, a, y), mb = ib.mb, soft = mb.soft; mb.soft = 0.02;
  for (const s of both ? [1, -1] : [1]) for (let i = 0; i < 4; i++) {
    const X = -0.93 + i * 0.62, q = (z0, z1) => (s > 0 ? [z0, z1] : [-z1, -z0]);
    ib.m(L.PAINT).hex('#4c7088'); let [a0, a1] = q(0.1, 0.5); mb.box(X - 0.25, 0.4, a0, X + 0.25, 0.44, a1, { sides: 15, bottom: true }); [a0, a1] = q(0.05, 0.1); mb.box(X - 0.25, 0.5, a0, X + 0.25, 0.86, a1, { sides: 15 });
    p.seat(X, s * 0.3, 0.44, s > 0 ? 0 : PI);
  }
  ib.m(L.METAL).hex('#7c8184'); mb.box(-1.2, 0.34, both ? -0.32 : 0.02, 1.2, 0.4, both ? 0.32 : 0.34, { sides: 15, bottom: true }); for (const X of [-0.9, 0.9]) mb.box(X - 0.04, 0, both ? -0.2 : 0.1, X + 0.04, 0.34, both ? 0.2 : 0.28, { sides: 15 });
  mb.soft = soft; p.solid(-1.2, 0, both ? -0.48 : 0, 1.2, 0.44, 0.48); p.solid(-1.2, 0.44, both ? -0.1 : 0, 1.2, 0.86, 0.1); p.end();
}

// ------------------------------------------------------------------ the platform
function* platform(ib, st, A, mats) {
  const mb = ib.mb, line = st.line, col = line.color, E = ENDU, W = G.PW;
  const du = st.axis === 'x' ? st.dir[0] : st.dir[1], out = -du;       // the side of the way out (of leg 0)
  // floor, its edges, the bed and the rails of both tracks
  ib.m(L.I_TERRAZZO).hex(A.floor); for (const P of cutAll(poly({ x0: -E, x1: E, z0: -W, z1: W }), [])) polyUp(mb, P, YP, 2);
  ib.solid(-E, YP - 1.6, -W, E, YP, W);
  for (const s of [-1, 1]) {
    ib.m(L.TACTILE).hex('#dcb42c'); mb.flat(-G.PL + 0.6, Math.min(s * 3.1, s * 3.4), G.PL - 0.6, Math.max(s * 3.1, s * 3.4), YP + 0.004, 0.3); ib.m(L.PAINT).hex('#e6e4de'); mb.flat(-E, Math.min(s * 3.9, s * W), E, Math.max(s * 3.9, s * W), YP + 0.004, 1);
    const wz = (z, x0, x1, y0, y1, lay, hex, tile = 2) => { ib.m(lay).hex(hex); if (s > 0) mb.wallT(x0, z, x1, z, y0, y1, tile, tile); else mb.wallT(x1, z, x0, z, y0, y1, tile, tile); };
    ib.m(L.I_CONCRETE).hex('#8c8a84'); mb.box(-E, YP - 0.16, Math.min(s * W, s * (W + 0.03)), E, YP, Math.max(s * W, s * (W + 0.03)), { sides: 15, bottom: true }); wz(s * W, -E, E, BED, YP - 0.16, L.I_CONCRETE, '#6b6862');
    ib.m(L.I_CONCRETE).hex('#5c5952'); mb.flat(-E, Math.min(s * W, s * WALL), E, Math.max(s * W, s * WALL), BED, 2);
    trackUV(ib, s * G.TO, -E, E);
    ib.solid(-E, BED - 0.4, Math.min(s * W, s * WALL), E, BED, Math.max(s * W, s * WALL));
  }
  // the walls behind the tracks: clad, with the station's name again and again and lit panels
  for (const s of [-1, 1]) {
    const z = s * WALL, q = (x0, x1) => (s < 0 ? [[x0, z], [x1, z]] : [[x1, z], [x0, z]]); wall(ib, A, ...q(-E, E), RY + 0.6, CEIL, { floor: false, band: YP + 2.02, col });
    ib.m(L.I_CONCRETE).hex('#5e5b55'); const [a, b] = q(-E, E); mb.wallT(a[0], a[1], b[0], b[1], BED, RY + 0.6, 2, 2); ib.solid(-E, BED - 0.4, s < 0 ? z - 0.4 : z, E, RY + 0.6, s < 0 ? z : z + 0.4);
    for (let i = -3; i <= 3; i++) { const u = i * 11; const p = ib.at(u, z, s < 0 ? 0 : PI, 0); nameBoard(ib, st, s, YP + 1.0, 2.6); p.end(); }
    for (let i = -3; i < 3; i++) for (const o of [-1.75, 1.75]) { if (ib.rng.chance(0.12)) continue; const u = i * 11 + 5.5 + o, e = advert(ib, 'billboard', u, z), w = 2.9, h = 1.45, p = ib.at(u, z, s < 0 ? 0 : PI, 0); ib.m(L.METAL).hex('#8d9194'); mb.box(-w / 2 - 0.05, YP + 0.36, 0, w / 2 + 0.05, YP + 0.46 + h, 0.05, { sides: 15, bottom: true }); signZ(ib, 'billboard', 0, YP + 0.41, 0.054, w, h, 0.55 * (e.em ?? 1), false, e); p.end(); }
  }
  yield;
  // the ends: a wall with the staff's door, a mouth for each track
  for (const s of [-1, 1]) {
    const x = s * E, w = G.TO - G.SIDE, q = s > 0 ? [[x, -w], [x, w]] : [[x, w], [x, -w]]; wall(ib, A, q[0], q[1], YP, CEIL, { band: YP + 2.05, col });
    const p = ib.at(x, 0, s > 0 ? -PI / 2 : PI / 2, YP); ib.m(L.PAINT).hex('#7d8386'); mb.box(-0.5, 0, 0, 0.5, 2.05, 0.03, { sides: 15 }); ib.m(L.METAL).hex('#c0c4c6'); mb.box(0.32, 0.95, 0.03, 0.42, 1.05, 0.07, { sides: 15 }); text(ib, 'Staff Only', 0, 1.55, 0.034, { size: 0.11, col: '#e8eaea' }); p.end();
    for (const v of [-1, 1]) { const a = v * w, b = v * W; ib.m(L.METAL).hex('#a9adaf'); mb.box(x - 0.03, YP + 1.1, Math.min(a, b), x + 0.03, YP + 1.16, Math.max(a, b), { sides: 15, bottom: true }); for (let i = 0; i <= 4; i++) mb.box(x - 0.012, YP, a + (b - a) * i / 4 - 0.012, x + 0.012, YP + 1.1, a + (b - a) * i / 4 + 0.012, { sides: 15 }); ib.solid(Math.min(x, x + s * 0.3), YP - 1, Math.min(v * w, v * WALL), Math.max(x, x + s * 0.3), CEIL, Math.max(v * w, v * WALL)); }
  }
  // the corners over each mouth, where the lining of the tunnel slants under its roof
  for (const s of [-1, 1]) for (const v of [-1, 1]) { const x = s * E, z = v * WALL, c = [x, RY + G.TUN - 0.74, z], d = [x, CEIL, v * (WALL - 0.74)], e = [x, CEIL, z], [m, n] = v === -s ? [d, e] : [e, d]; ib.m(L.I_CONCRETE).hex('#6a665f'); mb.quad(...c, ...m, ...n, ...n, 0, 0, 0.3, 0.3); }
  // where the line ends: the tunnel is walled up behind a buffer stop
  if (st.k === 0 || st.k === line.st.length - 1) {
    const s = st.k === 0 ? -du : du, x = s * E;
    for (const v of [-1, 1]) { const a = v * W, b = v * WALL, q = (s > 0) === (v > 0) ? [a, b] : [b, a]; ib.m(L.I_CONCRETE).hex('#6a665f'); mb.wallT(x, q[0], x, q[1], BED, CEIL, 2, 2); const c = v * G.TO, X = x - s * 0.7; ib.m(L.PAINT).hex('#b8322a'); mb.box(X - 0.12, RY + 0.55, c - 1.05, X + 0.12, RY + 0.95, c + 1.05, { sides: 15, bottom: true }); ib.m(L.PAINT).hex('#e8e6e0'); for (const o of [-0.7, 0, 0.7]) mb.box(X - s * 0.125 - 0.005, RY + 0.56, c + o - 0.14, X - s * 0.125 + 0.005, RY + 0.94, c + o + 0.14, { sides: 15 }); ib.m(L.METAL).hex('#4c4842'); for (const o of [-0.72, 0.72]) { mb.box(X - 0.06, RY, c + o - 0.06, X + 0.06, RY + 0.56, c + o + 0.06, { sides: 15 }); mb.beam(X, RY + 0.6, c + o, X + s * 0.6, RY, c + o, 0.08, 0.08); } }
  }
  // ceiling: round the openings over the stairs; lamps in rows, darker over the tracks
  const holes = [-1, 1].map((s) => ({ x0: s < 0 ? -HOLE[1] : HOLE[0], x1: s < 0 ? -HOLE[0] : HOLE[1], z0: -IN.wide, z1: IN.wide }));
  ib.m(L.I_CEILING).hex('#cfcec8'); for (const P of cutAll(poly({ x0: -E, x1: E, z0: -W, z1: W }), holes)) polyDown(mb, P, CEIL, 2.4);
  for (const s of [-1, 1]) { ib.m(L.I_CONCRETE).hex('#6d6a64'); mb.flat(-E, Math.min(s * W, s * WALL), E, Math.max(s * W, s * WALL), CEIL + 0.001, 3, true); ib.m(L.PAINT).hex(col); const z = s * W; mb.box(-E, CEIL - 0.14, z - 0.03, E, CEIL, z + 0.03, { sides: 15, bottom: true, top: false }); }
  for (const v of [-3.05, 3.05]) for (let u = -36; u <= 36.1; u += 4) strip(ib, u - 1.35, v - 0.09, u + 1.35, v + 0.09, CEIL, 1.5, LAMP);
  for (let u = -33; u <= 33.1; u += 8.25) for (const v of [-3.05, 3.05]) ib.light(u, CEIL - 0.45, v, LAMP, 1.6, 10);
  yield;
  for (const s of [-1, 1]) innerStair(ib, st, s, A);
  // pillars down the middle, with the name on them; seats, bins and drinks between
  for (const u of [0, 17.4, 23.4, 29.4, 35.4].flatMap((u) => (u ? [-u, u] : [0]))) {
    const s = 0.28; ib.m(layer(A.wall)).hex(A.dado || A.col); mb.box(u - s, YP + 0.12, -s, u + s, CEIL, s, { sides: 15, top: false, tile: A.tile }); ib.m(L.PAINT).hex(A.trim); mb.box(u - s - 0.012, YP, -s - 0.012, u + s + 0.012, YP + 0.12, s + 0.012, { sides: 15 }); ib.solid(u - s, YP, -s, u + s, CEIL, s);
    for (const v of [-1, 1]) { const p = ib.at(u, v * (s + 0.006), v > 0 ? 0 : PI, YP); ib.m(L.PAINT).hex(col); faceZ(mb, -s, 2.0, s, 2.16, 0, 0, 0, 1, 1); mark(ib, line, 0, 1.72, 0.004, 0.13, 0.5); text(ib, st.code, 0, 1.42, 0.004, { size: 0.12, col: '#2a2e31' }); p.end(); }
    if (u) pillarAds(ib, u, 0, s, YP);
  }
  for (const u of [-26.4, 20.4, 26.4, -32.4]) bench(ib, u, 0, 0, YP, true);
  for (const s of [-1, 1]) { const p = ib.at(s * 32.4, 0, 0, YP); p.end(); if (s > 0) { vend2(ib, 32.4, YP); } trashBinAt(ib, s * 18.6, 0.0, YP); }
  // over the platform: which side goes where, the clock, the ways out
  for (const u of [-18.6, 0, 18.6]) for (const v of [-1, 1]) {
    const L0 = line.route && line.route.legs[v === out ? 0 : 1], last = L0 && L0.to === st, p = ib.at(u, v * 2.05, 0, 0); ib.m(L.METAL).hex('#8e9294'); for (const q of [-0.9, 0.9]) mb.box(q - 0.015, YP + 2.72, -0.015, q + 0.015, CEIL, 0.015); ib.m(L.PAINT).hex('#1b1e21'); mb.box(-1.2, YP + 2.26, -0.07, 1.2, YP + 2.72, 0.07, { sides: 15, bottom: true }); p.end();
    for (const k of [0, 1]) { const r = ib.at(u, v * 2.05, k * PI, 0), e = L0 && entry('traindest_' + line.id + '_' + (v === out ? 0 : 1)); if (e && !last) signZ(ib, 'traindest', 0.18, YP + 2.31, 0.072, 1.96, 0.31, 0.9, false, e); else text(ib, 'This train terminates here', 0.15, YP + 2.42, 0.074, { size: 0.15, col: '#f0b040', glow: 0.9, maxW: 1.9 }); ib.m(L.WHITE, 0.8, F_ALWAYS).hex('#f2f2ee'); faceZ(mb, -1.14, YP + 2.32, -0.84, YP + 2.66, 0.072, 0, 0, 1, 1); text(ib, v === out ? '1' : '2', -0.99, YP + 2.375, 0.075, { size: 0.3, col: '#1b1e21', glow: 0.1 }); r.end(); }
  }
  yield; void mats;
}
function vend2(ib, u, y) { const p = [[0, 0.0], [0, PI]]; for (const [z, a] of p) { const y0 = ib.r.y0; ib.r.y0 = y; vendingIn(ib, u + (a ? 0 : 0), z, a); ib.r.y0 = y0; } }
function trashBinAt(ib, u, v, y) { const y0 = ib.r.y0; ib.r.y0 = y; trashBin(ib, u, v, '#5c6266'); ib.r.y0 = y0; }
function nameBoard(ib, st, s, y, w) {
  // the board reads to the right: along +u on the wall at -v, along -u on the other
  const du = st.axis === 'x' ? st.dir[0] : st.dir[1], e = entry('metronb_' + st.id + '_' + ((s < 0 ? 1 : -1) * du > 0 ? 0 : 1)), h = w * 0.27;
  ib.m(L.PAINT).hex('#9ca1a4'); ib.mb.box(-w / 2 - 0.05, y - 0.05, 0, w / 2 + 0.05, y + h + 0.05, 0.06, { sides: 15, bottom: true }); if (e) signZ(ib, 'metronb', 0, y, 0.064, w, h, 0.55, false, e);
}
// two rails on their sleepers along u at v, from u0 to u1, and the third rail on the far side
function trackUV(ib, v, u0, u1) {
  const mb = ib.mb, s = Math.sign(v); ib.m(L.I_CONCRETE).hex('#6f6c64'); for (let u = u0 + 0.4; u < u1; u += 0.75) mb.box(u - 0.12, BED, v - 1.05, u + 0.12, RY - 0.13, v + 1.05, { sides: 15 });
  for (const o of [-0.72, 0.72]) { ib.m(L.METAL).hex('#6b5a4c'); mb.box(u0, RY - 0.13, v + o - 0.05, u1, RY - 0.03, v + o + 0.05, { sides: 5, top: false }); ib.m(L.I_METAL).hex('#b9bcbe'); mb.box(u0, RY - 0.03, v + o - 0.035, u1, RY, v + o + 0.035, { sides: 5 }); }
  ib.m(L.PAINT).hex('#b48f2c'); const z = v + s * 1.55; mb.box(u0, RY + 0.02, z - 0.09, u1, RY + 0.16, z + 0.09, { sides: 5, bottom: true });
}

// The stairs and the escalator from the concourse to the platform (s: which of the two)
export const ESC = { z0: 0.95, z1: 1.95 };
export const innerFrame = (st, s) => { const F = st.F0; return new Frame(F.wx(s * IN.top, 0), F.wz(s * IN.top, 0), F.yaw + (s > 0 ? PI : 0), F.oy); };
// a piece of tiled wall under a slope (its joints stay level): x from a to b at z, facing n
function clad(mb, z, n, a, b, y0, ya, yb, t) {
  if (n < 0) { [a, b, ya, yb] = [b, a, yb, ya]; } mb.grow(4, 6); const i = mb.vert(a, y0, z, 0, 0, n, n * a / t, y0 / t); mb.vert(b, y0, z, 0, 0, n, n * b / t, y0 / t); mb.vert(b, yb, z, 0, 0, n, n * b / t, yb / t); mb.vert(a, ya, z, 0, 0, n, n * a / t, ya / t); mb.tri(i, i + 1, i + 2); mb.tri(i, i + 2, i + 3);
}
function innerStair(ib, st, s, A) {
  const S = INNER, fr = innerFrame(st, s), p = ib.at(s * IN.top, 0, s > 0 ? PI : 0, 0), mb = ib.mb, w = IN.wide, H = G.DROP, Zs = [-w + 0.12, 0.62], Ze = [ESC.z0, ESC.z1], K = G.RISE / G.RUN;
  flights(ib, p, S.parts, Zs[0], Zs[1], A, { F: fr });
  const Y = (x) => { for (const q of S.parts) if (x <= q.x1) return q.y0 + (q.y1 - q.y0) * (x - q.x0) / (q.x1 - q.x0); return -H; };
  // the escalator: a straight run as long as the stair
  const eY = (x) => Math.max(-H, Math.min(0, -(x - 0.55) * H / (S.len - 1.1)));
  // sides: closed below, glass above, along the slope
  const side = (z0, z1, f, up) => {
    const n = 12, zc = (z0 + z1) / 2;
    for (let i = 0; i < n; i++) { const a = S.len * i / n, b = S.len * (i + 1) / n, ya = f(a), yb = f(b), k = up; ib.m(up > 0.5 ? L.PAINT : L.METAL).hex(up > 0.5 ? '#9ea4a6' : '#c4c7c8');
      mb.quad(a, -H, z1, b, -H, z1, b, yb + k, z1, a, ya + k, z1); mb.quad(b, -H, z0, a, -H, z0, a, ya + k, z0, b, yb + k, z0); mb.quad(a, ya + k, z1, b, yb + k, z1, b, yb + k, z0, a, ya + k, z0);
      ib.gl.mat(0).hex('#cfe2e4').alpha(0.16); ib.gl.quad(a, ya + k, zc, b, yb + k, zc, b, yb + 0.92, zc, a, ya + 0.92, zc); ib.m(L.PAINT).hex('#26282a'); mb.rod(a, ya + 0.94, zc, b, yb + 0.94, zc, 0.035, 0.035, 8, i === 0 || i === n - 1);
      fr.box(ib.cc, a, -H, z0, b, Math.max(ya, yb) + 0.95, z1); }
    mb.quad(S.len, -H, z1, S.len, -H, z0, S.len, f(S.len) + up, z0, S.len, f(S.len) + up, z1);
  };
  side(-w, Zs[0], Y, 0.12); side(Zs[1], Ze[0], eY, 0.32); side(Ze[1], w, eY, 0.32);
  // outer cladding of the closed block under them, and its face under the top
  ib.m(layer(A.wall)).hex(A.dado || A.col); for (const z of [-w - 0.004, w + 0.004]) { const n = 12; for (let i = 0; i < n; i++) { const a = S.len * i / n, b = S.len * (i + 1) / n, ya = Math.min(CEIL, Y(a) - 0.05), yb = Math.min(CEIL, Y(b) - 0.05); clad(mb, z, z > 0 ? 1 : -1, a, b, -H, ya, yb, A.tile); } }
  mb.wallT(0, -w, 0, w, -H, CEIL, A.tile, A.tile); fr.box(ib.cc, -0.05, -H, -w, 0.3, CEIL, w); fr.box(ib.cc, 0, -H, -w, 5.2, -3.2 + 0.6, w);
  { const q = ib.at(s * IN.top + s * 0.02, 0, s * PI / 2, YP); lineBoard(ib, st); q.end(); ib.at(s * IN.top, 0, s > 0 ? PI : 0, 0); }
  // the escalator's plates, skirts and the plate over its machinery
  ib.m(L.I_METAL).hex('#b4b8ba'); mb.flat(-0.5, Ze[0], 0.55, Ze[1], 0.006, 0.5); mb.flat(S.len - 0.55, Ze[0], S.len + 0.6, Ze[1], -H + 0.006, 0.5); ib.m(L.PAINT).hex('#d8b02a'); mb.flat(0.51, Ze[0], 0.55, Ze[1], 0.008, 1); mb.flat(S.len - 0.55, Ze[0], S.len - 0.51, Ze[1], -H + 0.008, 1);
  fr.ramp(ib.cc, 0.55, Ze[0], S.len - 0.55, Ze[1], -H, 0, '-x', 0, 0.45); fr.box(ib.cc, 0, -0.4, Ze[0], 0.55, 0, Ze[1]);
  rail(ib, S.parts, Zs[0] + 0.07, Zs[0], 0.86); void K;
  p.end();
}
function lineBoard(ib, st) {
  const mb = ib.mb, e = entry('metronb_' + st.id + '_0'), m = entry('metromap'), l = entry('metroline_' + st.line.id); ib.m(L.METAL).hex('#8d9194'); mb.box(-1.5, 0.8, 0, 1.5, 2.62, 0.05, { sides: 15, bottom: true }); ib.m(L.PAINT).hex('#f0eee8'); faceZ(mb, -1.45, 0.85, 1.45, 2.57, 0.052, 0, 0, 1, 1);
  if (e) signZ(ib, 'metronb', 0, 1.84, 0.056, 2.6, 0.7, 0.3, false, e); if (m) signZ(ib, 'metromap', 0, 1.14, 0.056, 2.3, 0.66, 0.2, false, m); if (l) signZ(ib, 'metroline', 0, 0.89, 0.056, 2.3, 0.22, 0.2, false, l);
}
// the moving steps of one escalator, in the frame of innerFrame: shifted along the slope by the
// system, one step at the most
export function escalatorGeo() {
  const mb = new MeshBuilder(2048), S = INNER, x0 = 0.55, x1 = S.len - 0.55, H = G.DROP, n = Math.round((x1 - x0) / 0.4), run = (x1 - x0) / n, rise = H / n, [a, b] = [ESC.z0 + 0.02, ESC.z1 - 0.02];
  for (let i = -1; i < n; i++) { const x = x0 + i * run, y = -(i + 1) * rise; mb.mat(L.I_METAL, 0, 0, 1).hex('#8f9497').flat(x, a, x + run, b, y, 0.4); mb.mat(L.I_RUBBER, 0, 0, 1).hex('#3a3d40').wallT(x, b, x, a, y, y + rise, 0.4, 0.4); mb.mat(L.PAINT, 0, 0, 1).hex('#d8b02a').flat(x + run - 0.03, a, x + run, b, y + 0.002, 1); }
  return { geo: mb.toGeometry(), run, rise, n };
}

// ------------------------------------------------------------------ platform doors
// The fixed panels between the openings, one mesh for both sides (they are the same in every
// station), and one sliding leaf.
export const LEAF = 0.86;
export function doorPanels() {
  const mb = new MeshBuilder(8192), g = new MeshBuilder(1024), cols = [], U = G.PL + 0.0, z0 = 3.72, z1 = 3.88;
  const cuts = [-U, ...DOOR_U.flatMap((u) => [u - LEAF, u + LEAF]), U];
  for (const s of [-1, 1]) for (let i = 0; i < cuts.length; i += 2) {
    const a = cuts[i], b = cuts[i + 1], Z0 = Math.min(s * z0, s * z1), Z1 = Math.max(s * z0, s * z1); if (b - a < 0.05) continue;
    mb.soft = 0.015; mb.mat(L.PAINT, 0, 0, 1).hex('#d4d7d7').box(a, YP, Z0, b, YP + 0.62, Z1, { sides: 15 }).box(a, YP + DOORH - 0.08, Z0, b, YP + DOORH, Z1, { sides: 15, bottom: true }); for (const x of [a, b - 0.09]) mb.box(x, YP + 0.62, Z0, x + 0.09, YP + DOORH - 0.08, Z1, { sides: 15, top: false }); mb.soft = 0;
    g.mat(0).hex('#cfe2e4').alpha(0.2); g.quad(a + 0.09, YP + 0.62, s * 3.8, b - 0.09, YP + 0.62, s * 3.8, b - 0.09, YP + DOORH - 0.08, s * 3.8, a + 0.09, YP + DOORH - 0.08, s * 3.8);
    for (const x of [a, b]) if (Math.abs(x) < U - 0.1) mb.mat(L.WHITE, 0.9, F_ALWAYS, 1).hex('#5fd08a').box(x - (x === b ? 0.07 : 0.03), YP + DOORH, s * 3.8 - 0.03, x + (x === b ? 0.03 : 0.07), YP + DOORH + 0.02, s * 3.8 + 0.03, { sides: 15 });
    cols.push([a, YP - 0.2, Z0, b, YP + DOORH, Z1]);
  }
  return { geo: mb.toGeometry(), glass: g.toGeometry(), cols };
}
export function doorLeaf(col = '#e0e3e3') {
  const mb = new MeshBuilder(1024), g = new MeshBuilder(256), w = LEAF; mb.mat(L.PAINT, 0, 0, 1).hex(col).box(0, 0.03, -0.03, w, 0.62, 0.03, { sides: 15 }).box(0, 0.62, -0.03, 0.07, DOORH - 0.06, 0.03, { sides: 15, top: false }).box(w - 0.07, 0.62, -0.03, w, DOORH - 0.06, 0.03, { sides: 15, top: false }).box(0, DOORH - 0.06, -0.03, w, DOORH, 0.03, { sides: 15, bottom: true }); mb.mat(L.PAINT, 0, 0, 1).hex('#e8bb1c').box(0.0, 0.3, -0.032, 0.05, 1.0, 0.032, { sides: 15 });
  g.mat(0).hex('#cfe2e4').alpha(0.2); g.quad(0.07, 0.62, 0, w - 0.07, 0.62, 0, w - 0.07, DOORH - 0.06, 0, 0.07, DOORH - 0.06, 0);
  return { geo: mb.toGeometry(), glass: g.toGeometry() };
}
// one flap of a ticket gate, hinged at its origin, across +z
export function gateFlap() { const mb = new MeshBuilder(256); mb.soft = 0.012; mb.mat(L.PAINT, 0, 0, 1).hex('#e0653c').box(-0.018, 0.5, 0, 0.018, 0.88, 0.34, { sides: 15, bottom: true }); return mb.toGeometry(); }

// ------------------------------------------------------------------ tunnels
// A piece of tunnel of line l from s0 to s1: lining, bed, rails, cables, lamps
export function tunnelPiece(l, s0, s1, mats) {
  const W = l.way, n = Math.max(2, Math.ceil((s1 - s0) / 4)), mb = new MeshBuilder(16384), P = [], lights = [], T = G.TUN;
  for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n, a = frameAt(W, s - 2), b = frameAt(W, s + 2), f = frameAt(W, s), d = Math.hypot(b.x - a.x, b.z - a.z) || 1, tx = (b.x - a.x) / d, tz = (b.z - a.z) / d; P.push({ s, x: f.x, y: f.y, z: f.z, rx: -tz, rz: tx, w: spread(l, s) }); }
  // a strip along the piece between two lines given as (offset to the right, height), as functions
  const ribbon = (f, g, tile) => { for (let i = 0; i < n; i++) { const p = P[i], q = P[i + 1], [ao, ay] = f(p), [bo, by] = g(p), [co, cy] = g(q), [eo, ey] = f(q), w = Math.hypot(bo - ao, by - ay) / tile; mb.quad(p.x + p.rx * ao, p.y + ay, p.z + p.rz * ao, q.x + q.rx * eo, q.y + ey, q.z + q.rz * eo, q.x + q.rx * co, q.y + cy, q.z + q.rz * co, p.x + p.rx * bo, p.y + by, p.z + p.rz * bo, p.s / tile, 0, q.s / tile, w); } };
  const lin = (hex, lay = L.I_CONCRETE, e = 0) => mb.mat(lay, e, e ? F_ALWAYS : 0, e ? 0 : 0.42).hex(hex), e = (p) => p.w + G.SIDE;
  lin('#6e6a62'); ribbon((p) => [e(p), -0.22], (p) => [-e(p), -0.22], 3);
  lin('#8d897f'); ribbon((p) => [-e(p), -0.22], (p) => [-e(p), T - 0.7], 3); ribbon((p) => [e(p), T - 0.7], (p) => [e(p), -0.22], 3); ribbon((p) => [-e(p), T - 0.7], (p) => [-e(p) + 0.7, T], 3); ribbon((p) => [e(p) - 0.7, T], (p) => [e(p), T - 0.7], 3); ribbon((p) => [-e(p) + 0.7, T], (p) => [e(p) - 0.7, T], 3);
  // pillars between the tracks where they lie apart are left out: the box is one room
  const rails = (o) => { for (const r of [-0.72, 0.72]) { lin('#6b5a4c', L.METAL); ribbon((p) => [o(p) + r - 0.05, -0.18], (p) => [o(p) + r - 0.035, 0], 1); ribbon((p) => [o(p) + r + 0.035, 0], (p) => [o(p) + r + 0.05, -0.18], 1); lin('#aeb1b3', L.I_METAL); ribbon((p) => [o(p) + r + 0.035, 0], (p) => [o(p) + r - 0.035, 0], 1); } };
  rails((p) => -p.w); rails((p) => p.w);
  for (const s of [-1, 1]) { lin('#a8842a', L.PAINT); const o = (p) => s * (p.w + 1.55); ribbon((p) => [o(p) + 0.09, 0.16], (p) => [o(p) - 0.09, 0.16], 1); ribbon((p) => [o(p) - s * 0.09, s > 0 ? 0.02 : 0.16], (p) => [o(p) - s * 0.09, s > 0 ? 0.16 : 0.02], 1); }
  // cables along both walls, sleepers, lamps every 12 m
  for (const s of [-1, 1]) for (const [y, c] of [[1.9, '#2b2c2e'], [2.05, '#34302c'], [2.25, '#4a2f2a']]) { lin(c, L.PAINT); const o = (p) => s * (e(p) - 0.06); ribbon((p) => [o(p), y + (s > 0 ? 0.05 : -0.05)], (p) => [o(p), y + (s > 0 ? -0.05 : 0.05)], 1); }
  lin('#5f5c55'); for (let s = Math.ceil(s0 / 0.8) * 0.8; s < s1; s += 0.8) { const t = (s - s0) / (s1 - s0) * n, i = Math.min(n - 1, Math.floor(t)), k = t - i, a = P[i], b = P[i + 1], x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k, z = a.z + (b.z - a.z) * k, w = a.w + (b.w - a.w) * k, yaw = Math.atan2(-a.rx, -a.rz) + PI; for (const o of [-w, w]) { mb.at(x + a.rx * o, y, z + a.rz * o, yaw); mb.quad(-0.12, -0.14, 1.05, 0.12, -0.14, 1.05, 0.12, -0.14, -1.05, -0.12, -0.14, -1.05); } }
  for (let s = Math.ceil(s0 / 12) * 12; s < s1 - 0.01; s += 12) { const t = (s - s0) / (s1 - s0) * n, i = Math.min(n - 1, Math.floor(t)), k = t - i, a = P[i], b = P[i + 1], x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k, z = a.z + (b.z - a.z) * k, w = a.w + (b.w - a.w) * k + G.SIDE, yaw = Math.atan2(-a.rx, -a.rz) + PI, sd = Math.round(s / 12) % 2 ? 1 : -1, o = sd * (w - 0.05); mb.at(x + a.rx * o, y, z + a.rz * o, yaw); mb.mat(L.WHITE, 1.5, F_ALWAYS, 0).hex(COOL).box(-0.5, 2.72, -0.05, 0.5, 2.82, 0.05, { sides: 15, bottom: true }); lights.push({ x: x + a.rx * (o - sd * 0.7), y: y + 2.6, z: z + a.rz * (o - sd * 0.7), r: 0.9, g: 0.95, b: 1, i: 1.1, range: 10, thr: 0, indoor: true, always: true, off: false, grp: 'main', pri: 1.6 }); }
  mb.reset(); const m = new THREE.Mesh(mb.toGeometry(), mats.int); m.matrixAutoUpdate = false; m.castShadow = false;
  return { mesh: m, lights };
}
