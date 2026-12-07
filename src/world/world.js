// World builder: static far geometry, streamed near-detail chunks, colliders, lights.
import * as THREE from 'three';
import { RNG, hashF, hashInt, clamp } from '../core/rng.js';
import { L } from '../gfx/textures.js';
import { MeshBuilder, F_GROUND, F_RIVERCUT, F_ALWAYS, F_GLASS, rrOutline, rrOffset } from '../gfx/builder.js';
import { SIGNS, SIGN_BY_KEY } from '../gfx/signs.js';
import { makeCityMaterial, makeSignMaterial, makeGlowMaterial, makeGrimeMaterial, makeDecalMaterial, U } from '../gfx/materials.js';
import { WORLD, DTYPES } from './data.js';
import { RIVER, RAIL, SCRAMBLE, riverSD, riverDist } from './layout.js';
import { buildShell, buildFarSigns, buildDetail, torii, stoneLantern } from './buildings.js';
import { BuildCtx, GlowBuilder, Frame, lin } from './kit.js';
import { streetLamp, wire, vending, tree, bollard, trafficMirror, roadSignPole, guardrail, chochin, bench, phoneBooth, mailbox, busStop, plantPot, trashBins, trafficCone, bicycle } from './props.js';
import { buildSpecialStatic, buildSpecialDetail } from './specials.js';
import { buildRailStatic, buildRailDetail } from './rail.js';
import { dressChunk } from './dress.js';
import { hydrant, utilityCabinet, garbagePoint, jizo, planter, noticeBoard, bikeRack, roadworks, signalController, delineator, parkingMeter } from './props2.js';
import { vehicle, scooter } from './vehicles.js';
import { pole, span, drop, facadePoint, blockAt, catenary } from './cables.js';
import { FB, footbridge, subwayEntrance, standSign, facadeUplights } from './modern.js';

const CURB = 0.14;
// street lamps per district: [brightness, colour] (null keeps each lamp's own colour)
const LAMP_DT = {
  office: [1.15, lin('#eef4ff')], towers: [1.2, lin('#eaf2ff')], upscale: [1.0, lin('#fff2dc')],
  neon: [1.2, null], entertainment: [1.15, null], mixed: [1.0, null],
  residential: [0.8, lin('#ffe6c4')], oldtown: [0.72, lin('#ffd49a')], harbor: [0.9, lin('#ffb060')],
};
const SUBWAY_DT = { office: 0.25, towers: 0.3, neon: 0.25, mixed: 0.12, upscale: 0.2, entertainment: 0.15 };
export const LAYER_REFLECT = 1;

const POLE_DT = { residential: 1, mixed: 1, oldtown: 1, neon: 1, entertainment: 1, harbor: 1 };

export class World {
  constructor(city, scene, collision, signTex, decalTex) {
    this.city = city;
    this.scene = scene;
    this.collision = collision;
    this.mat = makeCityMaterial(false);
    this.matD = makeCityMaterial(true);
    this.matD2 = makeCityMaterial(true, { doubleSide: true });
    this.signMat = makeSignMaterial(signTex, false);
    this.signMatD = makeSignMaterial(signTex, true);
    this.glowMat = makeGlowMaterial(true);
    this.glowMatS = makeGlowMaterial(false);
    // close tier: fine dressing + decals
    this.matC = makeCityMaterial(true, { close: true });
    this.grimeMat = decalTex ? makeGrimeMaterial(decalTex) : null;
    this.decalMat = decalTex ? makeDecalMaterial(decalTex) : null;
    this.close = new Map();
    this.closeRadius = 120;
    this.near = new Map(); // chunk id -> {meshes, cols, lights}
    this.queue = [];
    this.lights = [];       // active light candidates from near chunks
    this.signals = [];      // signal heads from near chunks
    this.crossings = [];
    this.nearRadius = 230;
    this.group = new THREE.Group();
    scene.add(this.group);
    this.inRiverBand = (x0, z0, x1, z1) => z1 > 560 && z0 < 1040 && x1 > -1220;
    this.planFootbridges();
  }

  // Pedestrian footbridges over the arterials: mid-block, where both pavements are wide
  // enough for a flight of stairs, away from the river, bridges, the railway and stations.
  planFootbridges() {
    const city = this.city;
    const out = [];
    const P = { office: 0.45, towers: 0.5, neon: 0.4, mixed: 0.3, entertainment: 0.3, upscale: 0.3, residential: 0.15, harbor: 0.1, oldtown: 0.05 };
    const railNear = (x, z) => { for (const p of city.rail.pts) if (Math.abs(p[0] - x) < 30 && Math.abs(p[1] - z) < 30) return true; return false; };
    for (const r of city.roads) {
      if (r.kind !== 'arterial' || !r.stops) continue;
      for (let i = 0; i < r.stops.length - 1; i++) {
        const a0 = r.stops[i].t, a1 = r.stops[i + 1].t;
        if (a1 - a0 < 70) continue;
        const mid = (a0 + a1) / 2 + (hashF(Math.round(r.c), Math.round(a0), 17) - 0.5) * (a1 - a0 - 60) * 0.6;
        const x = r.axis === 'x' ? mid : r.c, z = r.axis === 'x' ? r.c : mid;
        if (hashF(Math.round(r.c), Math.round(a0), 991) > (P[city.districtAt(x, z).type] ?? 0.2)) continue;
        const off = r.w / 2 + 1.5;
        const A = blockAt(city, r.axis === 'x' ? x : x - off, r.axis === 'x' ? z - off : z);
        const B = blockAt(city, r.axis === 'x' ? x : x + off, r.axis === 'x' ? z + off : z);
        if (!A || !B || A.type !== 'urban' || B.type !== 'urban') continue;
        const swA = A.sw[r.axis === 'x' ? 's' : 'e'], swB = B.sw[r.axis === 'x' ? 'n' : 'w'];
        if (!(swA >= 3.4) || !(swB >= 3.4)) continue;
        if (riverDist(city, x, z) < RIVER.half + 40 || this.onBridgeXZ(x, z) || railNear(x, z)) continue;
        if (city.stations.some((s) => Math.hypot(s.x - x, s.z - z) < 90)) continue;
        const o = r.w / 2 + 0.3 + FB.sw / 2;
        out.push({ x, z, axis: r.axis, a: mid, c: r.c, rw: r.w, oA: -o, oB: o, seed: hashInt(Math.round(x), Math.round(z), 7) });
      }
    }
    city.footbridges = out;
  }

  // ------------------------------------------------------------ static
  async buildStatic(onProgress) {
    const city = this.city;
    const g = city.chunkGrid;
    const SC = 4; // super chunk = 4x4 chunks
    const nsx = Math.ceil(g.nx / SC), nsz = Math.ceil(g.nz / SC);
    let done = 0;
    const total = nsx * nsz;
    // static colliders for all buildings and blocks
    for (const b of city.buildings) for (const c of b.cols) this.collision.addStatic(c);
    for (const blk of city.blocks) this.collision.addStatic({ t: 0, x0: blk.x0, y0: -5, z0: blk.z0, x1: blk.x1, y1: CURB, z1: blk.z1, m: 9 });
    for (let sj = 0; sj < nsz; sj++) {
      for (let si = 0; si < nsx; si++) {
        const mb = new MeshBuilder(65536);
        const sb = new MeshBuilder(8192);
        for (let j = sj * SC; j < Math.min(g.nz, (sj + 1) * SC); j++) {
          for (let i = si * SC; i < Math.min(g.nx, (si + 1) * SC); i++) {
            const ch = city.chunks[j * g.nx + i];
            this.chunkStatic(ch, mb, sb);
          }
        }
        this.addMesh(mb, this.mat, true, true, this.group);
        this.addMesh(sb, this.signMat, false, false, this.group, true);
        done++;
        onProgress && onProgress(done / total);
        if (done % 3 === 0) await new Promise((r) => setTimeout(r, 0));
      }
    }
    // specials, rail, river, outer city, bay
    {
      const mb = new MeshBuilder(65536), sb = new MeshBuilder(4096), gb = new GlowBuilder();
      const ctx = new BuildCtx(mb, sb, gb, new RNG(99));
      for (const sp of city.specials) buildSpecialStatic(sp, ctx, city);
      buildRailStatic(city, ctx);
      this.riverStatic(mb);
      this.outerCity(mb);
      this.addMesh(mb, this.mat, true, true, this.group);
      this.addMesh(sb, this.signMat, false, false, this.group, true);
      if (!gb.empty) {
        const m = new THREE.Mesh(gb.toGeometry(), this.glowMatS);
        m.frustumCulled = false; m.renderOrder = 2;
        this.group.add(m);
      }
      for (const c of ctx.cols) this.collision.addStatic(c);
      this.staticLights = ctx.lights;
    }
  }

  addMesh(mb, mat, cast, recv, parent, reflect = false) {
    if (mb.empty) return null;
    const m = new THREE.Mesh(mb.toGeometry(), mat);
    m.castShadow = cast;
    m.receiveShadow = recv;
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    if (reflect) m.layers.enable(LAYER_REFLECT);
    parent.add(m);
    return m;
  }

  chunkStatic(ch, mb, sb) {
    const city = this.city;
    const cut = this.inRiverBand(ch.x0, ch.z0, ch.x1, ch.z1) ? F_RIVERCUT : 0;
    // roads
    for (const e of ch.edges) this.roadEdge(mb, sb, e, cut);
    for (const n of ch.nodes) this.roadNode(mb, sb, n, cut);
    for (const br of ch.bridges) this.bridgeStatic(mb, br);
    // blocks
    for (const blk of ch.blocks) this.blockGround(mb, blk, cut);
    // buildings
    for (const lot of ch.lots) {
      if (!lot.b) continue;
      buildShell(lot.b, mb);
      buildFarSigns(lot.b, sb, mb);
      // reflective layer: shells are in the static mesh which is reflected via its own copy
    }
  }

  roadEdge(mb, sb, e, cut) {
    const r = e.road;
    const a = e.a, b = e.b;
    const alley = r.kind === 'alley';
    const layer = alley ? (r.c % 7 > 3 ? L.STONE_PATH : L.ASPHALT_LIGHT) : L.ASPHALT;
    const fl = F_GROUND | cut;
    mb.reset().white().mat(layer, 0, fl);
    let s0, s1;
    if (r.axis === 'x') {
      s0 = Math.min(a.x, b.x) + (Math.min(a.x, b.x) === a.x ? a.wx : b.wx) / 2;
      s1 = Math.max(a.x, b.x) - (Math.max(a.x, b.x) === a.x ? a.wx : b.wx) / 2;
      if (s1 <= s0) return;
      mb.flat(s0, r.c - r.w / 2, s1, r.c + r.w / 2, 0, 8);
    } else {
      s0 = Math.min(a.z, b.z) + (Math.min(a.z, b.z) === a.z ? a.wz : b.wz) / 2;
      s1 = Math.max(a.z, b.z) - (Math.max(a.z, b.z) === a.z ? a.wz : b.wz) / 2;
      if (s1 <= s0) return;
      mb.flat(r.c - r.w / 2, s0, r.c + r.w / 2, s1, 0, 8);
    }
    e.s0 = s0; e.s1 = s1;
    // markings
    const Y = 0.012;
    const stripe = (along0, along1, off0, off1, color) => {
      mb.hex(color);
      if (r.axis === 'x') mb.flat(along0, r.c + off0, along1, r.c + off1, Y, 4);
      else mb.flat(r.c + off0, along0, r.c + off1, along1, Y, 4);
    };
    const dashed = (off, w, color, dash = 5, gap = 5) => {
      for (let s = s0 + 2; s < s1 - 2; s += dash + gap) stripe(s, Math.min(s + dash, s1 - 2), off - w / 2, off + w / 2, color);
    };
    mb.mat(L.WHITE, 0, fl);
    if (r.kind === 'arterial') {
      // median handled as raised strip
      mb.mat(L.CONCRETE, 0, fl).hex('#b8b4ac');
      const m0 = s0 + 6.5, m1 = s1 - 6.5;
      if (m1 > m0 && r.w >= 20) {
        if (r.axis === 'x') mb.box(m0, 0, r.c - 1, m1, 0.2, r.c + 1, { topLayer: L.GRASS });
        else mb.box(r.c - 1, 0, m0, r.c + 1, 0.2, m1, { topLayer: L.GRASS });
        if (r.axis === 'x') this.collision.addStatic({ t: 0, x0: m0, y0: 0, z0: r.c - 1, x1: m1, y1: 0.2, z1: r.c + 1, m: 0 });
        else this.collision.addStatic({ t: 0, x0: r.c - 1, y0: 0, z0: m0, x1: r.c + 1, y1: 0.2, z1: m1, m: 0 });
      }
      mb.mat(L.WHITE, 0, fl);
      const half = r.w / 2;
      if (r.w >= 20) {
        dashed(4.6, 0.15, '#e8e8e4');
        dashed(-4.6, 0.15, '#e8e8e4');
        dashed(8.1, 0.15, '#e8e8e4');
        dashed(-8.1, 0.15, '#e8e8e4');
      } else dashed(0, 0.15, '#e8e8e4');
      stripe(s0 + 1, s1 - 1, half - 0.5, half - 0.35, '#e8e8e4');
      stripe(s0 + 1, s1 - 1, -half + 0.35, -half + 0.5, '#e8e8e4');
    } else if (r.kind === 'street') {
      if (hashF(r.id, 3) < 0.3) stripe(s0 + 1, s1 - 1, -0.08, 0.08, '#e8c23a');
      else dashed(0, 0.15, '#e8e8e4');
      stripe(s0 + 1, s1 - 1, r.w / 2 - 0.45, r.w / 2 - 0.3, '#e8e8e4');
      stripe(s0 + 1, s1 - 1, -r.w / 2 + 0.3, -r.w / 2 + 0.45, '#e8e8e4');
    } else if (r.kind === 'lane') {
      const green = hashF(r.id, 9) < 0.25;
      if (green) {
        stripe(s0 + 1, s1 - 1, r.w / 2 - 1.0, r.w / 2 - 0.15, '#4a8a4a');
        stripe(s0 + 1, s1 - 1, -r.w / 2 + 0.15, -r.w / 2 + 1.0, '#4a8a4a');
      }
      stripe(s0 + 1, s1 - 1, r.w / 2 - 1.05, r.w / 2 - 0.92, '#e8e8e4');
      stripe(s0 + 1, s1 - 1, -r.w / 2 + 0.92, -r.w / 2 + 1.05, '#e8e8e4');
    }
    // crosswalks and stop lines at the ends
    for (const [n, dir, sEdge] of [[r.axis === 'x' ? (a.x < b.x ? a : b) : (a.z < b.z ? a : b), 1, s0], [r.axis === 'x' ? (a.x < b.x ? b : a) : (a.z < b.z ? b : a), -1, s1]]) {
      if (alley) continue;
      const big = n.signal || (n.major && r.kind !== 'lane');
      if (big) {
        // zebra stripes run along the road direction
        const c0 = sEdge + dir * 1.0, c1 = sEdge + dir * 5.0;
        mb.mat(L.WHITE, 0, fl);
        for (let o = -r.w / 2 + 0.5; o < r.w / 2 - 0.4; o += 0.9) stripe(Math.min(c0, c1), Math.max(c0, c1), o, o + 0.45, '#ececea');
        // stop line on the approaching (left-hand traffic) half
        const sl = sEdge + dir * 6.5;
        const side = r.axis === 'x' ? (dir === 1 ? -1 : 1) : (dir === 1 ? 1 : -1);
        // approaching vehicles drive toward the node: heading = -dir along axis
        void side;
        const appr = r.axis === 'x' ? (dir === 1 ? 1 : -1) * -1 : (dir === 1 ? -1 : 1) * -1;
        const o0 = appr > 0 ? 0.2 : -r.w / 2 + 0.5, o1 = appr > 0 ? r.w / 2 - 0.5 : -0.2;
        stripe(Math.min(sl, sl + dir * 0.45), Math.max(sl, sl + dir * 0.45), o0, o1, '#ececea');
        this.crossings.push({ n, road: r, s: (c0 + c1) / 2, axis: r.axis });
      } else if (r.kind === 'lane' && n.roads.some((q) => q !== r && (q.kind === 'street' || q.kind === 'arterial' || q.axis !== r.axis))) {
        // 止まれ marking + stop line on the approaching half
        const sl = sEdge + dir * 1.5;
        mb.mat(L.WHITE, 0, fl);
        stripe(Math.min(sl, sl + dir * 0.4), Math.max(sl, sl + dir * 0.4), -r.w / 2 + 0.3, r.w / 2 - 0.3, '#ececea');
        const t = SIGN_BY_KEY['roadtext_止まれ'];
        if (t && hashF(n.id, r.id) < 0.8) {
          sb.reset().white().mat(0, 0, F_GROUND);
          const cx = sEdge + dir * 4.2, len = 3.2, wid = Math.min(1.4, r.w * 0.3);
          // text reads toward an approaching driver
          if (r.axis === 'x') {
            const xa = cx - len / 2, xb = cx + len / 2;
            if (dir === 1) sb.quad(xb, Y + 0.002, r.c - wid / 2, xb, Y + 0.002, r.c + wid / 2, xa, Y + 0.002, r.c + wid / 2, xa, Y + 0.002, r.c - wid / 2, t.u0, t.v0, t.u1, t.v1);
            else sb.quad(xa, Y + 0.002, r.c + wid / 2, xa, Y + 0.002, r.c - wid / 2, xb, Y + 0.002, r.c - wid / 2, xb, Y + 0.002, r.c + wid / 2, t.u0, t.v0, t.u1, t.v1);
          } else {
            const za = cx - len / 2, zb = cx + len / 2;
            if (dir === 1) sb.quad(r.c - wid / 2, Y + 0.002, za, r.c + wid / 2, Y + 0.002, za, r.c + wid / 2, Y + 0.002, zb, r.c - wid / 2, Y + 0.002, zb, t.u0, t.v0, t.u1, t.v1);
            else sb.quad(r.c + wid / 2, Y + 0.002, zb, r.c - wid / 2, Y + 0.002, zb, r.c - wid / 2, Y + 0.002, za, r.c + wid / 2, Y + 0.002, za, t.u0, t.v0, t.u1, t.v1);
          }
        }
      }
    }
  }

  roadNode(mb, sb, n, cut) {
    if (n.wx <= 0 || n.wz <= 0) return;
    const fl = F_GROUND | cut;
    mb.reset().white().mat(n.roads.every((r) => r.kind === 'alley') ? L.ASPHALT_LIGHT : L.ASPHALT, 0, fl);
    mb.flat(n.x - n.wx / 2, n.z - n.wz / 2, n.x + n.wx / 2, n.z + n.wz / 2, 0, 8);
    if (n.scramble) {
      // diagonal zebra crossings
      mb.mat(L.WHITE, 0, fl).hex('#ececea');
      const hw = n.wx / 2 - 1.5, hz = n.wz / 2 - 1.5;
      for (const sgn of [1, -1]) {
        const len = Math.hypot(hw * 2, hz * 2);
        const ang = Math.atan2(hz * 2 * sgn, hw * 2);
        const ca = Math.cos(ang), sa = Math.sin(ang);
        for (let o = -2; o <= 2; o += 0.9) {
          const ox = -sa * o, oz = ca * o;
          const x0 = n.x - ca * len / 2 + ox, z0 = n.z - sa * len / 2 + oz, x1 = n.x + ca * len / 2 + ox, z1 = n.z + sa * len / 2 + oz;
          const px = -sa * 0.22, pz = ca * 0.22;
          mb.quad(x0 - px, 0.013, z0 - pz, x1 - px, 0.013, z1 - pz, x1 + px, 0.013, z1 + pz, x0 + px, 0.013, z0 + pz);
        }
      }
    }
  }

  bridgeStatic(mb, br) {
    const r = br.road;
    mb.reset().white().mat(L.ASPHALT, 0, F_GROUND);
    if (br.axis === 'x') {
      mb.flat(br.a0, r.z0, br.a1, r.z1, 0.004, 8);
      mb.mat(L.CONCRETE).hex('#a8a49c').box(br.a0, -1.4, r.z0 - 0.6, br.a1, -0.01, r.z1 + 0.6, { top: false, bottom: true });
      mb.box(br.a0, 0, r.z0 - 0.6, br.a1, 0.9, r.z0);
      mb.box(br.a0, 0, r.z1, br.a1, 0.9, r.z1 + 0.6);
      this.collision.addStatic({ t: 0, x0: br.a0, y0: 0, z0: r.z0 - 0.6, x1: br.a1, y1: 0.9, z1: r.z0, m: 0 });
      this.collision.addStatic({ t: 0, x0: br.a0, y0: 0, z0: r.z1, x1: br.a1, y1: 0.9, z1: r.z1 + 0.6, m: 0 });
    } else {
      mb.flat(r.x0, br.a0, r.x1, br.a1, 0.004, 8);
      mb.mat(L.CONCRETE).hex('#a8a49c').box(r.x0 - 0.6, -1.4, br.a0, r.x1 + 0.6, -0.01, br.a1, { top: false, bottom: true });
      mb.box(r.x0 - 0.6, 0, br.a0, r.x0, 0.9, br.a1);
      mb.box(r.x1, 0, br.a0, r.x1 + 0.6, 0.9, br.a1);
      this.collision.addStatic({ t: 0, x0: r.x0 - 0.6, y0: 0, z0: br.a0, x1: r.x0, y1: 0.9, z1: br.a1, m: 0 });
      this.collision.addStatic({ t: 0, x0: r.x1, y0: 0, z0: br.a0, x1: r.x1 + 0.6, y1: 0.9, z1: br.a1, m: 0 });
    }
  }

  blockGround(mb, blk, cut) {
    const fl = F_GROUND | cut;
    const { x0, z0, x1, z1 } = blk;
    const sw = blk.sw;
    mb.reset().white();
    const dt = blk.dtype;
    const nearSt = this.city.stations.some((s) => Math.hypot(s.x - (x0 + x1) / 2, s.z - (z0 + z1) / 2) < 160);
    let innerL = L.CONCRETE_DARK;
    if (blk.type === 'park') innerL = blk.special === 'asakusa' ? L.STONE_PATH : L.GRASS;
    else if (blk.type === 'temple') innerL = L.GRAVEL;
    else if (blk.type === 'pocketpark') innerL = L.DIRT;
    else if (nearSt || dt === 'towers' || dt === 'upscale' || dt === 'office') innerL = L.PLAZA;
    else if (dt === 'residential' || dt === 'oldtown') innerL = L.GRAVEL;
    const swL = dt === 'upscale' || nearSt ? L.SIDEWALK_RED : L.SIDEWALK;
    // rounded corners where two sidewalks meet at a street corner
    const cr = (a, b) => (a > 0.5 && b > 0.5 ? clamp(Math.min(a, b) * 0.85, 1.0, 3.2) : 0);
    const R = [cr(sw.n, sw.w), cr(sw.w, sw.s), cr(sw.s, sw.e), cr(sw.e, sw.n)];
    blk.rc = R;
    const SEG = 5;
    const outer = rrOutline(x0, z0, x1, z1, R, SEG);
    const bev = rrOffset(x0, z0, x1, z1, R, SEG, -0.05);
    const stone = rrOffset(x0, z0, x1, z1, R, SEG, -0.2);
    // inner rectangle points matched one-to-one to the outline (arc points share their corner)
    const ix0 = x0 + Math.max(sw.w, 0.2), iz0 = z0 + Math.max(sw.n, 0.2), ix1 = x1 - Math.max(sw.e, 0.2), iz1 = z1 - Math.max(sw.s, 0.2);
    const IC = [[ix0, iz0], [ix0, iz1], [ix1, iz1], [ix1, iz0]];
    const inner = [];
    for (let k = 0; k < 4; k++) {
      const n = R[k] > 0.01 ? SEG + 1 : 1;
      for (let i = 0; i < n; i++) inner.push({ x: IC[k][0], z: IC[k][1] });
    }
    // sidewalk ring, curbstone band, bevel and curb face
    mb.mat(swL, 0, fl).white().outlineRing(stone, inner, CURB, 3);
    mb.mat(L.CONCRETE, 0, fl).hex('#c4c0b8').outlineRing(bev, stone, CURB, 2);
    mb.hex('#b8b4ac').outlineSlope(outer, bev, CURB - 0.04, CURB);
    mb.mat(L.CONCRETE, 0, cut).hex('#a8a49c').outlineWalls(outer, 0, CURB - 0.04, 2);
    mb.mat(innerL, 0, innerL === L.GRASS || innerL === L.DIRT ? cut : fl).white();
    mb.flat(ix0, iz0, ix1, iz1, CURB, 4);
    // asphalt fills the corner left outside the curve
    mb.mat(L.ASPHALT, 0, fl).white();
    const CC = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
    let p = 0;
    for (let k = 0; k < 4; k++) {
      if (!(R[k] > 0.01)) { p++; continue; }
      const arc = outer.slice(p, p + SEG + 1);
      p += SEG + 1;
      const [cx, cz] = CC[k];
      mb.grow(arc.length + 1, arc.length * 3);
      const c0 = mb.vert(cx, 0.002, cz, 0, 1, 0, cx / 8, -cz / 8);
      for (const q of arc) mb.vert(q.x, 0.002, q.z, 0, 1, 0, q.x / 8, -q.z / 8);
      for (let i = 0; i < arc.length - 1; i++) {
        // keep the fan facing up whichever way the arc runs
        const ax = arc[i].x - cx, az = arc[i].z - cz, bx = arc[i + 1].x - cx, bz = arc[i + 1].z - cz;
        if (az * bx - ax * bz > 0) mb.tri(c0, c0 + 1 + i, c0 + 2 + i); else mb.tri(c0, c0 + 2 + i, c0 + 1 + i);
      }
    }
    mb.white();
  }

  riverStatic(mb) {
    const city = this.city;
    const pts = city.river.pts;
    const h = RIVER.half;
    const off = (i, s) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
      return [pts[i][0] - (dz / l) * s, pts[i][1] + (dx / l) * s];
    };
    mb.reset().white();
    for (let i = 0; i < pts.length - 1; i++) {
      const L0 = off(i, h), L1 = off(i + 1, h), R0 = off(i, -h), R1 = off(i + 1, -h);
      // walls (concrete with stains)
      mb.mat(L.CONCRETE_DARK).hex('#a29e96');
      mb.quad(L1[0], CURB, L1[1], L0[0], CURB, L0[1], L0[0], RIVER.bed, L0[1], L1[0], RIVER.bed, L1[1], 0, 1, 1, 0);
      mb.quad(R0[0], CURB, R0[1], R1[0], CURB, R1[1], R1[0], RIVER.bed, R1[1], R0[0], RIVER.bed, R0[1], 0, 1, 1, 0);
      // river bed
      mb.mat(L.DIRT).hex('#5a5048');
      mb.quad(R0[0], RIVER.bed, R0[1], R1[0], RIVER.bed, R1[1], L1[0], RIVER.bed, L1[1], L0[0], RIVER.bed, L0[1], 0, 0, 1, 1);
      // coping on top
      const Lo0 = off(i, h + 0.5), Lo1 = off(i + 1, h + 0.5), Ro0 = off(i, -h - 0.5), Ro1 = off(i + 1, -h - 0.5);
      mb.mat(L.CONCRETE).hex('#c8c4bc');
      mb.quad(L0[0], CURB + 0.01, L0[1], L1[0], CURB + 0.01, L1[1], Lo1[0], CURB + 0.01, Lo1[1], Lo0[0], CURB + 0.01, Lo0[1], 0, 0, 1, 1);
      mb.quad(Ro0[0], CURB + 0.01, Ro0[1], Ro1[0], CURB + 0.01, Ro1[1], R1[0], CURB + 0.01, R1[1], R0[0], CURB + 0.01, R0[1], 0, 0, 1, 1);
    }
    // seawall + bay edge
    mb.mat(L.CONCRETE_DARK).hex('#9a968e').wall(WORLD.coastX, 1210, WORLD.coastX, -1210, -4, CURB, 0, -1, 600, 1);
    mb.mat(L.CONCRETE).hex('#c0bcb4').flat(WORLD.coastX - 0.6, -1210, WORLD.coastX, 1210, CURB + 0.02, 4);
  }

  outerCity(mb) {
    // a ring of non-collidable city blocks beyond the playable area, fading into fog
    const rng = new RNG(31337);
    mb.reset();
    const facs = [L.F_TILE_WHITE, L.F_TILE_BEIGE, L.F_TILE_GREY, L.F_OFFICE_PUNCH, L.F_APT_BALCONY, L.F_GLASS_BLUE, L.F_TILE_BROWN, L.F_OFFICE_RIBBON, L.F_APT_PLAIN, L.F_MORTAR_OLD, L.F_MOSAIC];
    const ground = (x0, z0, x1, z1) => { mb.white().mat(L.ASPHALT, 0, F_GROUND).flat(x0, z0, x1, z1, -0.01, 8); };
    const zone = (x0, z0, x1, z1) => {
      ground(x0, z0, x1, z1);
      const step = 46;
      for (let x = x0; x < x1 - step / 2; x += step) {
        for (let z = z0; z < z1 - step / 2; z += step) {
          const dist = Math.max(Math.max(-1200 - x, x - 1000, 0), Math.max(-1200 - z, z - 1200, 0));
          const nb = rng.int(2, 4);
          for (let k = 0; k < nb; k++) {
            const w = rng.range(12, 22), d = rng.range(12, 22);
            const bx = x + 4 + rng.range(0, step - w - 8), bz = z + 4 + rng.range(0, step - d - 8);
            const tall = rng.chance(0.08) ? rng.range(60, 160) : rng.range(8, 40) * (1 + Math.max(0, 1 - dist / 2500));
            const fac = rng.pick(facs);
            mb.hex(rng.pick(['#ffffff', '#f0ece4', '#e4e8ec', '#f4ece0']));
            mb.mat(fac, 0, 0, rng.range(0.3, 1));
            const bays = Math.max(1, Math.round(w / 3.4)), fl = tall / 3.4;
            mb.wall(bx + w, bz, bx, bz, 0, tall, 0, 0, bays / 4, fl / 4);
            mb.wall(bx + w, bz + d, bx + w, bz, 0, tall, 0, 0, bays / 4, fl / 4);
            mb.wall(bx, bz + d, bx + w, bz + d, 0, tall, 0, 0, bays / 4, fl / 4);
            mb.wall(bx, bz, bx, bz + d, 0, tall, 0, 0, bays / 4, fl / 4);
            mb.mat(L.ROOF_CONCRETE).white().flat(bx, bz, bx + w, bz + d, tall, 6);
            if (tall > 70) {
              this.outerAviation = this.outerAviation || [];
              this.outerAviation.push([bx + w / 2, tall + 2, bz + d / 2]);
            }
          }
        }
      }
    };
    zone(-3000, -3000, -1215, 3000);   // west
    zone(-1215, -3000, 1000, -1215);   // north
    zone(-1215, 1215, 1000, 3000);     // south
    // far shore across the bay
    zone(2600, -2400, 3400, 2400);
  }

  // ------------------------------------------------------------ near detail streaming
  update(px, pz, budgetMs = 6) {
    const city = this.city;
    const g = city.chunkGrid;
    const R = this.nearRadius;
    const want = new Set();
    const i0 = clamp(Math.floor((px - R - g.x0) / g.C), 0, g.nx - 1), i1 = clamp(Math.floor((px + R - g.x0) / g.C), 0, g.nx - 1);
    const j0 = clamp(Math.floor((pz - R - g.z0) / g.C), 0, g.nz - 1), j1 = clamp(Math.floor((pz + R - g.z0) / g.C), 0, g.nz - 1);
    const cand = [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const ch = city.chunks[j * g.nx + i];
      const cx = Math.max(ch.x0, Math.min(px, ch.x1)), cz = Math.max(ch.z0, Math.min(pz, ch.z1));
      const d = Math.hypot(cx - px, cz - pz);
      if (d < R) { want.add(ch.id); if (!this.near.has(ch.id)) cand.push([d, ch]); }
    }
    // unload far chunks (with hysteresis)
    for (const [id, nc] of this.near) {
      if (want.has(id)) continue;
      const ch = city.chunks[id];
      const cx = Math.max(ch.x0, Math.min(px, ch.x1)), cz = Math.max(ch.z0, Math.min(pz, ch.z1));
      if (Math.hypot(cx - px, cz - pz) > R + 40) this.unload(id, nc);
    }
    cand.sort((a, b) => a[0] - b[0]);
    const t0 = performance.now();
    let built = 0;
    for (const [, ch] of cand) {
      if (built > 0 && performance.now() - t0 > budgetMs) break;
      this.load(ch);
      built++;
    }
    let left = cand.length - built;
    // close tier (fine dressing) only once the collidable near tier has caught up
    if (left === 0 && this.grimeMat) left += this.updateClose(px, pz, Math.max(0, budgetMs - (performance.now() - t0)), built === 0);
    return left;
  }

  updateClose(px, pz, budgetMs, mayBuild) {
    const city = this.city;
    const g = city.chunkGrid;
    const R = this.closeRadius;
    const i0 = clamp(Math.floor((px - R - g.x0) / g.C), 0, g.nx - 1), i1 = clamp(Math.floor((px + R - g.x0) / g.C), 0, g.nx - 1);
    const j0 = clamp(Math.floor((pz - R - g.z0) / g.C), 0, g.nz - 1), j1 = clamp(Math.floor((pz + R - g.z0) / g.C), 0, g.nz - 1);
    const dist = (ch) => Math.hypot(Math.max(ch.x0, Math.min(px, ch.x1)) - px, Math.max(ch.z0, Math.min(pz, ch.z1)) - pz);
    for (const [id, cc] of this.close) if (dist(city.chunks[id]) > R + 30) this.unloadClose(id, cc);
    const cand = [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const ch = city.chunks[j * g.nx + i];
      if (this.close.has(ch.id)) continue;
      const dd = dist(ch);
      if (dd < R) cand.push([dd, ch]);
    }
    if (!cand.length) return 0;
    cand.sort((a, b) => a[0] - b[0]);
    const t0 = performance.now();
    let built = 0;
    for (const [, ch] of cand) {
      if ((built > 0 || !mayBuild) && performance.now() - t0 > budgetMs) break;
      this.loadClose(ch);
      built++;
    }
    return cand.length - built;
  }

  loadClose(ch) {
    const d = { mb: new MeshBuilder(16384), gm: new MeshBuilder(4096), dm: new MeshBuilder(2048) };
    dressChunk(ch, d, this.city);
    const group = new THREE.Group();
    const meshes = [];
    const m1 = this.addMesh(d.mb, this.matC, true, false, group); if (m1) meshes.push(m1);
    const m2 = this.addMesh(d.gm, this.grimeMat, false, false, group); if (m2) { m2.renderOrder = 1; meshes.push(m2); }
    const m3 = this.addMesh(d.dm, this.decalMat, false, true, group); if (m3) meshes.push(m3);
    this.group.add(group);
    this.close.set(ch.id, { group, meshes });
  }

  unloadClose(id, cc) {
    this.group.remove(cc.group);
    for (const m of cc.meshes) m.geometry.dispose();
    this.close.delete(id);
  }

  loadAround(px, pz) { while (this.update(px, pz, 1e9) > 0); }

  load(ch) {
    const mb = new MeshBuilder(16384), sb = new MeshBuilder(2048), gb = new GlowBuilder();
    const rng = new RNG(ch.id * 7919 + 13);
    const ctx = new BuildCtx(mb, sb, gb, rng);
    ctx.signals = [];
    ctx.chunk = ch;
    ch.spots = ctx.spots;
    const city = this.city;
    for (const lot of ch.lots) if (lot.b) buildDetail(lot.b, ctx);
    ctx.rng = rng;
    for (const blk of ch.blocks) this.blockDetail(blk, ctx);
    for (const n of ch.nodes) this.nodeDetail(n, ctx);
    for (const br of ch.bridges) this.bridgeDetail(br, ctx);
    for (const fb of city.footbridges) if (fb.x >= ch.x0 && fb.x < ch.x1 && fb.z >= ch.z0 && fb.z < ch.z1) footbridge(ctx, fb, new RNG(fb.seed));
    for (const lot of ch.lots) if (lot.b) facadeUplights(lot.b, ctx, new RNG(lot.b.seed ^ 0x0b1e));
    if (this.inRiverBand(ch.x0, ch.z0, ch.x1, ch.z1)) this.riverDetail(ch, ctx);
    for (const sp of city.specials) buildSpecialDetail(sp, ctx, ch, city);
    buildRailDetail(city, ctx, ch);
    const group = new THREE.Group();
    const meshes = [];
    const m1 = this.addMesh(mb, this.matD, true, true, group); if (m1) meshes.push(m1);
    const m2 = this.addMesh(sb, this.signMatD, false, false, group, true); if (m2) meshes.push(m2);
    if (!gb.empty) {
      const gm = new THREE.Mesh(gb.toGeometry(), this.glowMat);
      gm.renderOrder = 2;
      gm.layers.enable(LAYER_REFLECT);
      group.add(gm);
      meshes.push(gm);
    }
    this.group.add(group);
    const handle = this.collision.addChunk(ch.id, ctx.cols);
    const nc = { group, meshes, lights: ctx.lights, signals: ctx.signals, handle };
    this.near.set(ch.id, nc);
    this.dirtyLights = true;
  }

  unload(id, nc) {
    this.group.remove(nc.group);
    for (const m of nc.meshes) m.geometry.dispose();
    this.collision.removeChunk(id);
    this.near.delete(id);
    this.dirtyLights = true;
  }

  activeLights() {
    if (this.dirtyLights) {
      this.lights = [];
      this.signals = [];
      for (const nc of this.near.values()) { for (const l of nc.lights) this.lights.push(l); for (const s of nc.signals) this.signals.push(s); }
      if (this.staticLights) for (const l of this.staticLights) this.lights.push(l);
      this.dirtyLights = false;
      this.lightsVersion = (this.lightsVersion || 0) + 1;
    }
    return this.lights;
  }

  // ------------------------------------------------------------ block-level props
  blockDetail(blk, ctx) {
    const city = this.city;
    const rng = new RNG(blk.seed);
    ctx.rng = rng;
    const P = DTYPES[blk.dtype] || DTYPES.residential;
    if (blk.type === 'pocketpark') return this.pocketPark(blk, ctx, rng);
    if (blk.type !== 'urban') return;
    const sides = [
      { k: 'n', ax: 'x', a0: blk.x0, a1: blk.x1, edge: blk.z0, inward: 1 },
      { k: 's', ax: 'x', a0: blk.x0, a1: blk.x1, edge: blk.z1, inward: -1 },
      { k: 'w', ax: 'z', a0: blk.z0, a1: blk.z1, edge: blk.x0, inward: 1 },
      { k: 'e', ax: 'z', a0: blk.z0, a1: blk.z1, edge: blk.x1, inward: -1 },
    ];
    const lampStyle = P.lamps;
    // street lighting differs by neighbourhood: brightness and colour temperature
    const LK = LAMP_DT[blk.dtype] || LAMP_DT.mixed;
    ctx.lampMul = LK[0] * (0.85 + 0.3 * hashF(Math.round(blk.x0), Math.round(blk.z0), 5));
    ctx.lampTint = LK[1];
    // occupied spots on the pavement so new props don't land on lamps, trees or each other
    const occ = [];
    const take = (x, z, r = 0.6) => occ.push(x, z, r);
    const free = (x, z, r = 0.6) => { for (let i = 0; i < occ.length; i += 3) if (Math.hypot(occ[i] - x, occ[i + 1] - z) < r + occ[i + 2]) return false; return true; };
    // footbridge stairs claim their strip of pavement first
    for (const fb of city.footbridges) {
      if (fb.x < blk.x0 - 25 || fb.x > blk.x1 + 25 || fb.z < blk.z0 - 25 || fb.z > blk.z1 + 25) continue;
      for (const o of [fb.oA, fb.oB]) for (let t = -FB.len - FB.half - 0.5; t <= FB.len + FB.half + 0.5; t += 1) {
        const across = -o; // local +x is world -z (axis x) / +x (axis z)
        const x = fb.axis === 'x' ? fb.a + t : fb.c + o, z = fb.axis === 'x' ? fb.c + across : fb.a + t;
        take(x, z, 1.1);
      }
    }
    if (blk.passages) for (const p of blk.passages) this.passageDetail(blk, p, ctx);
    for (const sd of sides) {
      const e = blk.edges[sd.k];
      const sw = blk.sw[sd.k];
      const len = sd.a1 - sd.a0;
      const pos = (a, o) => (sd.ax === 'x' ? [a, sd.edge + sd.inward * o] : [sd.edge + sd.inward * o, a]);
      // yaw facing the road (outward)
      const yawOut = sd.k === 'n' ? Math.PI : sd.k === 's' ? 0 : sd.k === 'w' ? -Math.PI / 2 : Math.PI / 2;
      const thr = () => rng.range(0.02, 0.35);
      if (e.kind === 'arterial' || (e.kind === 'street' && sw > 0)) {
        // lamps + trees along the curb
        const lampEvery = e.kind === 'arterial' ? 26 : 24;
        const off = 0.7;
        for (let a = sd.a0 + 8 + rng.range(0, 6); a < sd.a1 - 6; a += lampEvery) {
          const [x, z] = pos(a, off);
          if (riverDist(city, x, z) < RIVER.half + 2 || !free(x, z, 0.4)) continue;
          streetLamp(ctx, x, z, yawOut, lampStyle === 'pole' || lampStyle === 'lantern' ? 'modern' : lampStyle, thr());
          take(x, z, 0.5);
          ctx.box(x - 0.15, 0, z - 0.15, x + 0.15, 6, z + 0.15);
        }
        if (P.trees > 0.1 && sw >= 3) {
          const kind = blk.dtype === 'upscale' ? 'zelkova' : rng.chance(0.25) ? 'ginkgo' : rng.chance(0.3) ? 'cherry' : 'zelkova';
          for (let a = sd.a0 + 14; a < sd.a1 - 8; a += rng.range(9, 13)) {
            if (!rng.chance(P.trees)) continue;
            const [x, z] = pos(a, Math.min(1.4, sw * 0.35));
            if (riverDist(city, x, z) < RIVER.half + 2 || !free(x, z, 0.8)) continue;
            ctx.mb.reset().mat(L.CONCRETE).hex('#8a8680').box(x - 0.7, CURB, z - 0.7, x + 0.7, CURB + 0.12, z + 0.7);
            tree(ctx, x, z, kind, rng.range(0.85, 1.1), CURB);
            take(x, z, 0.9);
          }
        }
        if (e.kind === 'arterial' && sw >= 4) {
          // guardrail segments between crossings
          for (let a = sd.a0 + 12; a < sd.a1 - 12; a += 40) {
            const b2 = Math.min(a + rng.range(14, 26), sd.a1 - 12);
            if (rng.chance(0.5)) continue;
            const [x0, z0] = pos(a, 0.25), [x1, z1] = pos(b2, 0.25);
            if (riverDist(city, (x0 + x1) / 2, (z0 + z1) / 2) < RIVER.half + 4) continue;
            let clear = true;
            for (let t = 0; t <= 1.001 && clear; t += 0.1) clear = free(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, 0.15);
            if (!clear) continue;
            guardrail(ctx.mb, x0, z0, x1, z1);
            ctx.seg(x0, z0, x1, z1, 0, 0.9, 0.08);
          }
          // occasional bus stop, phone booth, mailbox
          if (rng.chance(0.25)) {
            const a = sd.a0 + len * rng.range(0.3, 0.7);
            const [x, z] = pos(a, sw * 0.55), [xa, za] = pos(a - 2, sw * 0.55), [xb, zb] = pos(a + 2.6, sw * 0.55);
            if (free(x, z, 1.1) && free(xa, za, 1.1) && free(xb, zb, 0.8)) { busStop(ctx, x, z, yawOut + Math.PI); take(x, z, 1.2); take(xa, za, 1.1); take(xb, zb, 0.8); }
          }
          if (rng.chance(0.15)) { const [x, z] = pos(sd.a0 + len * rng.range(0.2, 0.8), sw - 0.8); if (free(x, z, 0.6)) { phoneBooth(ctx, x, z, yawOut); take(x, z, 0.6); } }
          if (rng.chance(0.2)) { const [x, z] = pos(sd.a0 + len * rng.range(0.2, 0.8), sw - 0.6); if (free(x, z, 0.4)) { mailbox(ctx.mb, x, z, yawOut); take(x, z, 0.4); } }
        }
        // bollards near corners
        for (const a of [sd.a0 + 3, sd.a1 - 3]) {
          if (rng.chance(0.5)) continue;
          for (let k = 0; k < 3; k++) { const [x, z] = pos(a + (a < sd.a0 + 5 ? k : -k) * 1.2, 0.35); if (!free(x, z, 0.2)) continue; bollard(ctx.mb, x, z); take(x, z, 0.3); }
        }
        // bicycles parked on wide sidewalks in dense areas
        if ((blk.dtype === 'neon' || blk.dtype === 'mixed') && sw >= 3 && rng.chance(0.4)) {
          const a0 = sd.a0 + len * rng.range(0.2, 0.6);
          for (let k = 0; k < rng.int(3, 9); k++) {
            const [x, z] = pos(a0 + k * 0.65, sw - 0.9);
            if (!free(x, z, 0.35)) continue;
            bicycle(ctx.mb, x, z, yawOut + Math.PI / 2 + rng.range(-0.15, 0.15), rng.pick(['#c0c4c8', '#2a2a2a', '#c83030', '#3050a0', '#e8e8e0', '#e8c020']));
            take(x, z, 0.5);
          }
        }
        // overhead lines also run along ordinary streets outside the tower / upscale districts
        if (e.kind === 'street' && POLE_DT[blk.dtype] && hashF(Math.round(sd.edge), 78) < 0.5 === (sd.k === 'n' || sd.k === 'w')) {
          const crng = new RNG(blk.seed ^ 0x5be1 ^ (sd.k.charCodeAt(0) * 131));
          const poles = [];
          const yawAlong = sd.ax === 'x' ? 0 : Math.PI / 2;
          for (let a = sd.a0 + 5 + crng.range(0, 6); a < sd.a1 - 4; a += crng.range(24, 32)) {
            let [x, z] = pos(a, 0.3);
            if (!free(x, z, 0.7)) { a += 2.5; [x, z] = pos(a, 0.3); if (!free(x, z, 0.7)) continue; }
            if (riverDist(city, x, z) < RIVER.half + 2 || this.onBridgeXZ(x, z)) continue;
            const P = pole(ctx, x, z, yawAlong, crng, { transformer: crng.chance(0.25) });
            P.a = a;
            poles.push(P);
            take(x, z, 0.5);
            ctx.box(x - 0.2, 0, z - 0.2, x + 0.2, 9, z + 0.2);
          }
          this.poleLine(blk, sd, e, poles, pos, ctx, crng);
        }
      } else if (e.kind === 'lane' || (e.kind === 'street' && sw === 0)) {
        // utility poles and wires along one side; lamps on poles
        const poleSide = hashF(Math.round(sd.edge), 77) < 0.5;
        if ((sd.k === 'n' || sd.k === 'w') === poleSide) {
          const crng = new RNG(blk.seed ^ 0xca81 ^ (sd.k.charCodeAt(0) * 131));
          const poles = [];
          for (let a = sd.a0 + 4 + rng.range(0, 4); a < sd.a1 - 3; a += rng.range(22, 30)) {
            const [x, z] = pos(a, 0.35);
            if (riverDist(city, x, z) < RIVER.half + 1.5) continue;
            const yawAlong = sd.ax === 'x' ? 0 : Math.PI / 2;
            const P = pole(ctx, x, z, yawAlong, crng, { transformer: rng.chance(0.3) });
            P.a = a;
            poles.push(P);
            take(x, z, 0.5);
            ctx.box(x - 0.2, 0, z - 0.2, x + 0.2, 9, z + 0.2);
            if (blk.dtype === 'oldtown' && rng.chance(0.5)) {
              chochin(ctx, x + (sd.ax === 'z' ? sd.inward * 0.3 : 0), 3.2, z + (sd.ax === 'x' ? sd.inward * 0.3 : 0), thr(), 0.9);
            } else streetLamp(ctx, x, z, yawOut, 'pole', thr());
          }
          this.poleLine(blk, sd, e, poles, pos, ctx, crng);
        }
        if ((sd.k === 'n' || sd.k === 'w') && blk.dtype !== 'towers' && blk.dtype !== 'upscale') this.acrossCables(blk, sd, e, pos, ctx, 1 + Math.floor(len / 30));
        if (blk.dtype === 'oldtown' && lampStyle === 'lantern' && rng.chance(0.6)) {
          for (let a = sd.a0 + 10; a < sd.a1 - 6; a += 18) { const [x, z] = pos(a, 0.4); streetLamp(ctx, x, z, yawOut, 'lantern', thr()); }
        }
      } else if (e.kind === 'alley') {
        // lantern strings across alleys in nightlife districts
        if ((blk.dtype === 'entertainment' || blk.dtype === 'neon' || blk.dtype === 'oldtown') && (sd.k === 'n' || sd.k === 'w')) {
          for (let a = sd.a0 + 3; a < sd.a1 - 2; a += 2.2) {
            const [x, z] = pos(a, -e.w / 2);
            chochin(ctx, x, 3.4 + Math.sin(a * 0.7) * 0.15, z, thr() * 0.6, 0.75);
          }
          const [xa, za] = pos(sd.a0 + 2, -e.w / 2), [xb, zb] = pos(sd.a1 - 2, -e.w / 2);
          wire(ctx.mb, { x: xa, y: 4.1, z: za }, { x: xb, y: 4.1, z: zb }, 0.3, 0.02);
        }
        if (sd.k === 'n' || sd.k === 'w') this.acrossCables(blk, sd, e, pos, ctx, blk.dtype === 'towers' || blk.dtype === 'upscale' ? 0 : 2 + Math.floor(len / 14));
        // lit standing signs outside the bars and snacks along nightlife alleys
        if (blk.dtype === 'entertainment' || blk.dtype === 'neon' || blk.dtype === 'oldtown') {
          const srng = new RNG(blk.seed ^ 0x57a9 ^ sd.k.charCodeAt(0));
          const yawAlong = sd.ax === 'x' ? Math.PI / 2 : 0;
          for (let a = sd.a0 + srng.range(3, 7); a < sd.a1 - 3; a += srng.range(6, 12)) {
            if (!srng.chance(blk.dtype === 'oldtown' ? 0.35 : 0.6)) continue;
            const [x, z] = pos(a, -0.32);
            if (!free(x, z, 0.4) || riverDist(city, x, z) < RIVER.half + 2) continue;
            standSign(ctx, x, z, yawAlong + (srng.chance(0.5) ? 0 : Math.PI) + srng.range(-0.3, 0.3), srng, srng.range(0.02, 0.3));
            take(x, z, 0.5);
          }
        }
      }
      // vending machines against lot fronts (everywhere, very Tokyo)
      if (rng.chance(blk.dtype === 'residential' ? 0.45 : 0.3) && len > 14) {
        const a = sd.a0 + rng.range(5, len - 5);
        const o = sw + 0.85;
        const [x, z] = pos(a, o);
        if (riverDist(city, x, z) > RIVER.half + 3 && !this.blockedByBuilding(x, z, blk)) {
          vending(ctx, x, z, yawOut, rng.int(1, 3));
          take(x, z, 1.6);
          if (rng.chance(0.6)) { const [tx, tz] = pos(a + (rng.chance(0.5) ? 2 : -2), o - 0.3); trashBins(ctx.mb, tx, tz, yawOut); }
        }
      }
      this.streetFurniture(blk, sd, e, sw, len, pos, yawOut, ctx, take, free);
    }
  }

  // Walk-through passage between two buildings: a lit sign over the mouth, lanterns or
  // bare bulbs on a wire, crates, plants, a bicycle, cables overhead.
  passageDetail(blk, p, ctx) {
    const rng = new RNG(p.seed);
    const F = Frame.forRect(p, p.front);
    const mb = ctx.mb;
    const W = F.W, D = Math.min(F.D, 26);
    const night = blk.dtype === 'entertainment' || blk.dtype === 'neon' || blk.dtype === 'oldtown';
    // gate sign spanning the mouth
    if (night && rng.chance(0.75)) {
      const e = SIGNS.hsign[Math.floor(rng.next() * SIGNS.hsign.length)];
      const sw = Math.min(W + 0.6, 3.2), sh = sw / e.aspect;
      F.use(mb).mat(L.METAL).hex('#2a2a2e').box(-0.3, 3.4, -0.1, W + 0.3, 3.5, 0.05);
      F.use(ctx.sb).mat(0, 2.2, 0, rng.range(0.02, 0.2)).white().sign(W / 2, 3.5, 0.06, sw, Math.min(0.9, sh), 0, e, false);
      ctx.sb.reset();
      F.light(ctx, W / 2, 3.4, 0.8, lin(rng.pick(['#ffb070', '#ff8ab0', '#fff0d0'])), 1.6, 7, 0.1, { pool: 2.6, halo: 0.3, poolI: 0.5 });
    }
    // light string down the passage
    const lanterns = night || rng.chance(0.4);
    const yW = rng.range(3.0, 3.6);
    const xs = rng.range(0.3, 0.7) * W;
    if (lanterns) {
      wire(mb, { x: F.wx(xs, -0.5), y: yW + 0.2, z: F.wz(xs, -0.5) }, { x: F.wx(xs, -D + 1), y: yW + 0.2, z: F.wz(xs, -D + 1) }, 0.25, 0.015);
      const red = blk.dtype === 'entertainment' || blk.dtype === 'oldtown';
      for (let z = -1.2; z > -D + 1; z -= rng.range(2.2, 3.4)) {
        if (red) chochin(ctx, F.wx(xs, z), yW - 0.15, F.wz(xs, z), rng.range(0, 0.25), 0.7);
        else {
          F.use(mb).mat(L.WHITE, 3, 0, rng.range(0, 0.3)).hex('#ffe2b0').box(xs - 0.06, yW - 0.1, z - 0.06, xs + 0.06, yW + 0.02, z + 0.06);
          mb.reset();
        }
        if (Math.abs(z + 1.2) < 0.01 || rng.chance(0.35)) F.light(ctx, xs, yW - 0.3, z, lin(red ? '#ff9a5a' : '#ffd8a0'), 1.1, 5.5, 0.1, { pool: 2.2, halo: red ? 0 : 0.25, poolI: 0.45 });
      }
    }
    // clutter along the walls
    const n = rng.int(2, 6);
    for (let i = 0; i < n; i++) {
      const left = rng.chance(0.5);
      const x = left ? 0.35 : W - 0.35, z = -rng.range(1.5, D - 1);
      const k = rng.next();
      if (k < 0.3) plantPot(mb, F.wx(x, z), F.wz(x, z), rng.range(0.7, 1.1), rng);
      else if (k < 0.55) {
        F.use(mb).mat(L.PAINT).hex(rng.pick(['#d8262e', '#f2c21a', '#1d5fbf', '#2aa060']));
        const st = rng.int(1, 4);
        for (let j = 0; j < st; j++) mb.box(x - 0.22, j * 0.3, z - 0.18, x + 0.22, j * 0.3 + 0.28, z + 0.18);
        mb.reset();
      } else if (k < 0.7 && W > 2.2) bicycle(mb, F.wx(x, z), F.wz(x, z), F.yaw + Math.PI / 2 + rng.range(-0.1, 0.1), rng.pick(['#c0c4c8', '#2a2a2a', '#c83030']));
      else if (k < 0.85) {
        // blue plastic drum / bucket
        F.use(mb).mat(L.PAINT).hex(rng.pick(['#2a5ab8', '#3a7a3a', '#c8c8c0'])).cyl(x, 0, z, 0.25, 0.22, 0.7, 8, 1);
        mb.reset();
      } else {
        F.use(mb).mat(L.PAINT).hex('#b08a5a').box(x - 0.3, 0, z - 0.25, x + 0.3, rng.range(0.3, 0.6), z + 0.25);
        mb.reset();
      }
    }
    // a standing sign at the mouth
    if (night && rng.chance(0.6)) {
      const e = SIGNS.vsign[Math.floor(rng.next() * SIGNS.vsign.length)];
      F.use(ctx.sb).mat(0, 2.2, 0, 0.1).white().sign(W - 0.35, 0.1, -0.4, 0.32, 1.2, 0, e, true, false);
      ctx.sb.reset();
    }
  }

  // Wires between the poles of one side, plus service drops to the facades on both
  // sides of the street.
  poleLine(blk, sd, e, poles, pos, ctx, crng) {
    for (let i = 0; i < poles.length - 1; i++) span(ctx, poles[i], poles[i + 1], crng);
    const opp = { n: 's', s: 'n', w: 'e', e: 'w' }[sd.k];
    const [ox, oz] = pos((sd.a0 + sd.a1) / 2, -e.w - 2);
    const oblk = blockAt(this.city, ox, oz);
    for (const P of poles) {
      const nd = crng.int(0, 3);
      for (let k = 0; k < nd; k++) {
        const across = oblk && oblk.type === 'urban' && crng.chance(0.45);
        const w = across ? facadePoint(oblk, opp, P.a, crng, 7) : facadePoint(blk, sd.k, P.a, crng, 7);
        if (!w) continue;
        const a = crng.chance(0.5) ? P.lv[crng.int(0, 2)] : P.tel[crng.int(0, 2)];
        const d = Math.hypot(w.x - a.x, w.z - a.z);
        if (d < 1.5 || d > 18 || w.y > a.y + 0.5) continue;
        drop(ctx, a, w, crng, crng.chance(0.6));
      }
    }
  }

  // Loose cables strung across a lane or alley from facade to facade.
  acrossCables(blk, sd, e, pos, ctx, n) {
    if (n <= 0) return;
    const crng = new RNG(blk.seed ^ 0xac05 ^ (sd.k.charCodeAt(0) * 7));
    const opp = { n: 's', s: 'n', w: 'e', e: 'w' }[sd.k];
    const [ox, oz] = pos((sd.a0 + sd.a1) / 2, -e.w - 2);
    const oblk = blockAt(this.city, ox, oz);
    if (!oblk || oblk.type !== 'urban') return;
    const mb = ctx.mb;
    for (let i = 0; i < n; i++) {
      if (!crng.chance(0.7)) continue;
      const a = sd.a0 + crng.range(3, sd.a1 - sd.a0 - 3);
      const p = facadePoint(blk, sd.k, a, crng, 2), q = facadePoint(oblk, opp, a + crng.range(-4, 4), crng, 2);
      if (!p || !q) continue;
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      if (d < 2 || d > 22) continue;
      const m = crng.int(1, 3);
      for (let j = 0; j < m; j++) {
        mb.reset().mat(L.WHITE).hex('#141517');
        catenary(mb, { x: p.x + p.tx * j * 0.15, y: p.y - j * 0.12, z: p.z + p.tz * j * 0.15 }, { x: q.x + q.tx * j * 0.15, y: q.y - j * 0.1, z: q.z + q.tz * j * 0.15 }, crng.range(0.2, 0.55) + d * 0.02, crng.range(0.01, 0.018));
      }
      mb.mat(L.METAL).hex('#4a4c4e').pipe(p.x - p.nx * 0.1, p.y, p.z - p.nz * 0.1, p.x, p.y, p.z, 0.02, 4).pipe(q.x - q.nx * 0.1, q.y, q.z - q.nz * 0.1, q.x, q.y, q.z, 0.02, 4);
    }
    mb.reset();
  }

  // Hydrants, cabinets, planters, bike racks, garbage points, notice boards, jizo,
  // parked vans and kei trucks, taxi ranks and the odd roadworks (own random stream).
  streetFurniture(blk, sd, e, sw, len, pos, yawOut, ctx, take, free) {
    const city = this.city;
    const prng = new RNG(blk.seed ^ (sd.k.charCodeAt(0) * 977 + 31));
    const okAt = (x, z, r) => free(x, z, r) && riverDist(city, x, z) > RIVER.half + 2.5 && !this.onBridgeXZ(x, z);
    const yawAlong = sd.ax === 'x' ? 0 : Math.PI / 2;
    const drive = sd.ax === 'x' ? (sd.k === 'n' ? -Math.PI / 2 : Math.PI / 2) : (sd.k === 'w' ? 0 : Math.PI);
    const cx = (blk.x0 + blk.x1) / 2, cz = (blk.z0 + blk.z1) / 2;
    const nearSt = city.stations.some((s) => Math.hypot(s.x - cx, s.z - cz) < 220);
    const dt = blk.dtype;
    const quiet = dt === 'residential' || dt === 'oldtown' || dt === 'mixed';
    const lane = e.kind === 'lane' || e.kind === 'alley';
    if (sw >= 2) {
      if (prng.chance(0.4)) {
        const a = prng.chance(0.5) ? sd.a0 + prng.range(6, 10) : sd.a1 - prng.range(6, 10);
        const [x, z] = pos(a, 0.55);
        if (okAt(x, z, 0.8)) { hydrant(ctx, x, z, yawOut); take(x, z, 0.8); }
      }
      if (sw >= 3 && len > 20 && prng.chance(0.3)) {
        const [x, z] = pos(sd.a0 + prng.range(8, len - 8), sw - 0.45);
        if (okAt(x, z, 1.0)) { utilityCabinet(ctx, x, z, yawOut, prng); take(x, z, 1.0); }
      }
      if ((dt === 'upscale' || dt === 'office' || dt === 'towers') && sw >= 4) {
        for (let a = sd.a0 + 10; a < sd.a1 - 10; a += prng.range(12, 20)) {
          const [x, z] = pos(a, sw - 0.9);
          if (okAt(x, z, 1.7)) { planter(ctx, x, z, yawAlong, prng.range(2, 3.2), prng); take(x, z, 1.7); }
        }
      }
      if (nearSt && sw >= 3 && prng.chance(0.5)) {
        const n = prng.int(5, 12);
        const a = sd.a0 + prng.range(6, Math.max(6.1, len - 6 - n * 0.6));
        const [x, z] = pos(a + n * 0.3, sw - 0.6);
        if (okAt(x, z, n * 0.32)) { bikeRack(ctx, x, z, yawAlong, n, prng); take(x, z, n * 0.32); }
      }
      // subway entrances on wide pavements of the busy districts
      if (e.kind === 'arterial' && sw >= 4.6 && len > 30 && SUBWAY_DT[dt] && prng.chance(nearSt ? 0.4 : SUBWAY_DT[dt])) {
        const a = prng.chance(0.5) ? sd.a0 + prng.range(6, 10) : sd.a1 - prng.range(6, 10);
        const o = sw - 1.6;
        const pts = [-2.6, 0, 2.6].map((t) => pos(a + t, o));
        if (pts.every(([x, z]) => okAt(x, z, 1.3))) {
          const [x, z] = pts[1];
          const flip = prng.chance(0.5) ? 0 : Math.PI;
          // local +x along the pavement; open end towards the nearer corner
          subwayEntrance(ctx, x, z, yawOut + flip, prng);
          for (const [px, pz] of pts) take(px, pz, 1.4);
        }
      }
      // lightbox signs at shop fronts in the nightlife districts
      if ((dt === 'entertainment' || dt === 'neon') && sw >= 2.4) {
        for (let a = sd.a0 + prng.range(4, 8); a < sd.a1 - 4; a += prng.range(8, 16)) {
          if (!prng.chance(0.45)) continue;
          const [x, z] = pos(a, sw - 0.35);
          if (!okAt(x, z, 0.4)) continue;
          standSign(ctx, x, z, yawOut + prng.range(-0.4, 0.4), prng, prng.range(0.02, 0.3));
          take(x, z, 0.5);
        }
      }
      // coin parking meters with painted bays on quieter streets of busy districts
      if (e.kind === 'street' && e.w >= 7 && (dt === 'mixed' || dt === 'office' || dt === 'neon' || dt === 'upscale') && len > 40 && prng.chance(0.3)) {
        const n = prng.int(2, 5);
        const a0 = sd.a0 + prng.range(10, Math.max(10.1, len - 10 - n * 6));
        const mrng = new RNG(blk.seed ^ 0x9a4c ^ sd.k.charCodeAt(0));
        const bay = 6;
        let ok = true;
        for (let k = 0; k <= n && ok; k++) { const [x, z] = pos(a0 + k * bay, 0.35); ok = okAt(x, z, 0.4); }
        if (ok) {
          ctx.mb.reset().mat(L.PAINT, 0, F_GROUND).hex('#f0f0ea');
          for (let k = 0; k <= n; k++) {
            const [x, z] = pos(a0 + k * bay, 0.35);
            parkingMeter(ctx, x, z, yawOut, mrng);
            take(x, z, 0.4);
            // bay end lines and the outer line on the carriageway
            const [ax, az] = pos(a0 + k * bay - 0.06, -0.05), [bx, bz] = pos(a0 + k * bay + 0.06, -2.0);
            ctx.mb.reset().mat(L.PAINT, 0, F_GROUND).hex('#f0f0ea').flat(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), 0.018, 1);
          }
          const [ax, az] = pos(a0, -1.95), [bx, bz] = pos(a0 + n * bay, -2.07);
          ctx.mb.flat(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), 0.018, 1);
          ctx.mb.reset();
        }
      }
      if ((dt === 'neon' || dt === 'entertainment' || dt === 'mixed') && prng.chance(0.35)) {
        const a = sd.a0 + prng.range(4, len - 4);
        for (let k = 0; k < prng.int(1, 4); k++) {
          const [x, z] = pos(a + k * 0.9, sw - 0.7);
          if (okAt(x, z, 0.5)) { scooter(ctx, x, z, yawOut + Math.PI + prng.range(-0.2, 0.2), prng); take(x, z, 0.5); }
        }
      }
    }
    if (quiet && len > 12) {
      // garbage collection point at the lane edge
      if (prng.chance(lane ? 0.35 : 0.15)) {
        const a = sd.a0 + prng.range(5, len - 5);
        const [x, z] = sw > 1.8 ? pos(a, sw - 0.6) : pos(a, -0.75);
        if (okAt(x, z, 1.0)) { garbagePoint(ctx, x, z, yawOut + Math.PI, prng); take(x, z, 1.0); }
      }
      if (prng.chance(dt === 'oldtown' ? 0.3 : 0.15)) {
        const a = sd.a0 + prng.range(5, len - 5);
        const [x, z] = sw > 1.5 ? pos(a, sw - 0.3) : pos(a, -0.35);
        if (okAt(x, z, 0.8)) { noticeBoard(ctx, x, z, yawOut, prng); take(x, z, 0.8); }
      }
      if (prng.chance(dt === 'oldtown' ? 0.14 : 0.05)) {
        const a = sd.a0 + prng.range(3, 6);
        const [x, z] = pos(a, sw + 0.7);
        if (okAt(x, z, 0.9) && !this.blockedByBuilding(x, z, blk)) { jizo(ctx, x, z, yawOut, prng); take(x, z, 0.9); }
      }
    }
    // vehicles parked against the kerb: delivery vans, kei trucks, a taxi rank by stations
    if (e.kind !== 'alley' && e.w >= 6) {
      if (nearSt && (e.kind === 'arterial' || e.kind === 'street') && prng.chance(0.45)) {
        const n = prng.int(2, 5);
        const a0 = sd.a0 + prng.range(10, Math.max(10.1, len - 10 - n * 5.4));
        for (let k = 0; k < n; k++) {
          const [x, z] = pos(a0 + k * 5.4, -1.15);
          if (riverDist(city, x, z) > RIVER.half + 3 && !this.onBridgeXZ(x, z)) vehicle(ctx, x, z, drive, 'taxi', prng);
        }
      } else if (prng.chance(e.kind === 'arterial' ? 0.06 : quiet ? 0.18 : 0.1)) {
        const [x, z] = pos(sd.a0 + prng.range(10, Math.max(10.1, len - 10)), lane ? -1.0 : -1.15);
        const kind = dt === 'oldtown' || dt === 'residential' ? prng.pick(['truck', 'truck', 'kei', 'van']) : prng.pick(['van', 'van', 'truck', 'sedan']);
        if (riverDist(city, x, z) > RIVER.half + 3 && !this.onBridgeXZ(x, z)) vehicle(ctx, x, z, drive, kind, prng);
      }
      if (e.kind === 'street' && e.w >= 7 && prng.chance(0.05)) {
        const [x, z] = pos(sd.a0 + len * prng.range(0.3, 0.7), -0.45);
        if (riverDist(city, x, z) > RIVER.half + 6 && !this.onBridgeXZ(x, z)) roadworks(ctx, x, z, yawOut, prng);
      }
    }
  }

  onBridgeXZ(x, z) {
    for (const b of this.city.bridges) if (x > b.x0 - 2 && x < b.x1 + 2 && z > b.z0 - 2 && z < b.z1 + 2) return true;
    return false;
  }

  blockedByBuilding(x, z, blk) {
    for (const lot of blk.lots) {
      const b = lot.b;
      if (!b || !b.shells.length) continue;
      for (const s of b.shells) if (x > s.x0 - 0.9 && x < s.x1 + 0.9 && z > s.z0 - 0.9 && z < s.z1 + 0.9) return true;
    }
    return false;
  }

  pocketPark(blk, ctx, rng) {
    const mb = ctx.mb;
    const r = { x0: blk.x0 + blk.sw.w + 0.3, z0: blk.z0 + blk.sw.n + 0.3, x1: blk.x1 - blk.sw.e - 0.3, z1: blk.z1 - blk.sw.s - 0.3 };
    mb.reset().white().mat(L.GRASS, 0, F_GROUND).flat(r.x0 + 2, r.z0 + 2, r.x1 - 2, r.z1 - 2, CURB + 0.02, 4);
    const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    // playground: slide, swings, sandbox
    mb.mat(L.PAINT).hex('#e8a020');
    mb.box(cx - 1.2, CURB, cz - 0.6, cx - 0.2, CURB + 2, cz + 0.6);
    mb.hex('#3a8ae8').quad(cx - 0.2, CURB + 2, cz - 0.5, cx - 0.2, CURB + 2, cz + 0.5, cx + 2.5, CURB + 0.3, cz + 0.5, cx + 2.5, CURB + 0.3, cz - 0.5);
    ctx.box(cx - 1.2, 0, cz - 0.6, cx - 0.2, CURB + 2, cz + 0.6);
    mb.mat(L.METAL).hex('#d84a3a');
    const sx = cx - 5, sz = cz + 4;
    mb.beam(sx - 2, CURB, sz, sx - 1.5, CURB + 2.4, sz, 0.08, 0.08).beam(sx + 2, CURB, sz, sx + 1.5, CURB + 2.4, sz, 0.08, 0.08);
    mb.beam(sx - 1.5, CURB + 2.4, sz, sx + 1.5, CURB + 2.4, sz, 0.08, 0.08);
    mb.hex('#333').box(sx - 1, CURB + 0.45, sz - 0.2, sx - 0.4, CURB + 0.5, sz + 0.2).box(sx + 0.4, CURB + 0.45, sz - 0.2, sx + 1, CURB + 0.5, sz + 0.2);
    mb.mat(L.DIRT).hex('#d8c8a0').box(cx + 3, CURB, cz - 5, cx + 6, CURB + 0.2, cz - 2, { tile: 2 });
    mb.reset();
    for (let i = 0; i < 6; i++) {
      const x = rng.chance(0.5) ? rng.range(r.x0 + 1, r.x0 + 3) : rng.range(r.x1 - 3, r.x1 - 1);
      const z = rng.range(r.z0 + 1, r.z1 - 1);
      tree(ctx, x, z, rng.pick(['cherry', 'zelkova', 'ginkgo', 'cherry']), rng.range(0.8, 1.1), CURB);
    }
    bench(mb, cx, r.z0 + 3, 0);
    bench(mb, cx + 3, r.z1 - 3, Math.PI);
    streetLamp(ctx, cx - 6, cz - 4, 0, 'classic', 0.1);
    streetLamp(ctx, cx + 6, cz + 4, Math.PI, 'classic', 0.15);
    vending(ctx, r.x0 + 0.9, cz, Math.PI / 2, 2);
    // public toilet hut
    mb.mat(L.F_BLANK).hex('#d8d0c0').box(r.x1 - 4, CURB, r.z0 + 1, r.x1 - 1, CURB + 2.6, r.z0 + 3.5);
    mb.mat(L.ROOF_TILE_GREY).hex('#ffffff').hipRoof(r.x1 - 4, r.z0 + 1, r.x1 - 1, r.z0 + 3.5, CURB + 2.6, 0.8, 0.3);
    mb.reset();
    ctx.box(r.x1 - 4, 0, r.z0 + 1, r.x1 - 1, 3.4, r.z0 + 3.5);
  }

  // ------------------------------------------------------------ intersections
  nodeDetail(n, ctx) {
    const rng = ctx.rng;
    if (n.signal) {
      // four corner poles; heads face the approaching traffic
      const hx = n.wx / 2 + 1.2, hz = n.wz / 2 + 1.2;
      const corners = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]];
      corners.forEach(([ox, oz], i) => {
        const x = n.x + ox, z = n.z + oz;
        if (riverSD(this.city, x, z) < 1) return;
        const mb = ctx.mb;
        mb.reset().mat(L.METAL).hex('#8a9096').cyl(x, 0, z, 0.1, 0.09, 5.8, 6, 1);
        ctx.box(x - 0.12, 0, z - 0.12, x + 0.12, 5.8, z + 0.12);
        // vehicle head on a horizontal arm over the road (left-hand traffic: head over the approaching lanes)
        // corner i serves traffic approaching along one axis
        const alongX = i % 2 === 0;
        const dirSign = i === 0 || i === 3 ? 1 : -1;
        let armDx, armDz, yaw;
        if (alongX) { armDx = 0; armDz = -Math.sign(oz) * 4.5; yaw = ox < 0 ? -Math.PI / 2 : Math.PI / 2; }
        else { armDx = -Math.sign(ox) * 4.5; armDz = 0; yaw = oz < 0 ? Math.PI : 0; }
        void dirSign;
        const hxw = x + armDx, hzw = z + armDz;
        mb.beam(x, 5.6, z, hxw, 5.6, hzw, 0.1, 0.1);
        mb.at(hxw, 5.25, hzw, yaw).mat(L.METAL).hex('#3a3e44').box(-1.0, 0, -0.18, 1.0, 0.5, 0.0);
        mb.hex('#111').box(-1.2, 0.48, -0.25, 1.2, 0.52, 0.05);
        for (const lx of [-0.65, 0, 0.65]) mb.hex('#1a1a1a').cyl(lx, 0.25, 0.0, 0.17, 0.17, 0.01, 8, 0);
        mb.reset();
        ctx.signals.push({ kind: 'car', x: hxw, y: 5.5, z: hzw, yaw, node: n, axis: alongX ? 'x' : 'z' });
        // pedestrian head on the pole facing across the crosswalk
        const pyaw = alongX ? (oz < 0 ? 0 : Math.PI) : (ox < 0 ? Math.PI / 2 : -Math.PI / 2);
        mb.at(x, 2.6, z, pyaw).mat(L.METAL).hex('#3a3e44').box(-0.2, 0, 0.1, 0.2, 0.8, 0.35);
        mb.reset();
        ctx.signals.push({ kind: 'ped', x, y: 2.6, z, yaw: pyaw, node: n, axis: alongX ? 'z' : 'x' });
        // one controller cabinet per junction, strapped to the pole on the pavement side
        if (i === (n.id % 4)) signalController(ctx, x, z, Math.atan2(Math.sign(ox), Math.sign(oz)));
        // street name plate
        if (rng.chance(0.5)) {
          const pl = SIGN_BY_KEY['plaque_' + (this.city.districtAt(n.x, n.z).id)];
          if (pl) { ctx.sb.at(x, 0, z, yaw + Math.PI).mat(0, 0.3, 0, 1).white().sign(0, 4.2, 0.12, 1.1, 0.42, 0, pl, true, false); ctx.sb.reset(); }
        }
      });
      // tactile paving + extra lamps at big crossings
      if (n.major) {
        for (const [ox, oz] of corners) {
          const x = n.x + ox * 1.05, z = n.z + oz * 1.05;
          ctx.mb.reset().mat(L.TACTILE).hex('#ffffff').flat(x - 0.9, z - 0.9, x + 0.9, z + 0.9, CURB + 0.005, 0.6);
        }
      }
    } else if (n.roads.length >= 2 && n.roads.every((r) => r.kind === 'lane' || r.kind === 'alley' || r.kind === 'street')) {
      // convex traffic mirror on a corner of residential junctions
      if (rng.chance(0.55) && n.wx > 0 && n.wz > 0) {
        const sx = rng.sign(), sz = rng.sign();
        const x = n.x + sx * (n.wx / 2 + 0.4), z = n.z + sz * (n.wz / 2 + 0.4);
        if (riverSD(this.city, x, z) > 1) {
          trafficMirror(ctx, x, z, Math.atan2(-sx, -sz));
          ctx.box(x - 0.1, 0, z - 0.1, x + 0.1, 3, z + 0.1);
        }
      }
      // delineator posts guarding a corner of narrow junctions
      if (rng.chance(0.25) && n.wx > 0 && n.wz > 0) {
        const sx = rng.sign(), sz = rng.sign();
        const col = rng.chance(0.7) ? '#f06a1a' : '#f0f0ec';
        // only along a north-south arm that really continues on that side
        const zArm = n.roads.some((r) => r.axis === 'z' && Math.abs(r.c - n.x) < 0.6 && n.z + sz * 6 > r.a0 && n.z + sz * 6 < r.a1);
        for (let k = 0; zArm && k < 3; k++) {
          const x = n.x + sx * (n.wx / 2 - 0.2), z = n.z + sz * (n.wz / 2 + 0.6 + k * 0.8);
          if (riverSD(this.city, x, z) > 1) delineator(ctx.mb, x, z, col);
        }
      }
      if (rng.chance(0.3) && n.wx > 0) {
        const x = n.x - n.wx / 2 - 0.5, z = n.z + n.wz / 2 + 0.5;
        if (riverSD(this.city, x, z) > 1) roadSignPole(ctx, x, z, rng.pick([0, Math.PI / 2]), rng.int(0, 5));
      }
    }
    if (n.scramble) {
      // extra crowd-control fences and big lamps at the scramble crossing
      for (const [ox, oz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        streetLamp(ctx, n.x + ox * (n.wx / 2 + 2.5), n.z + oz * (n.wz / 2 + 2.5), Math.atan2(-ox, -oz), 'modern', 0.05);
      }
    }
  }

  bridgeDetail(br, ctx) {
    const r = br.road;
    const mb = ctx.mb;
    // lamps on the parapets and metal railings on top
    const len = br.a1 - br.a0;
    for (const side of [-1, 1]) {
      for (let a = br.a0 + 3; a < br.a1 - 2; a += Math.max(8, len / 3)) {
        const x = br.axis === 'x' ? a : r.c + side * (r.w / 2 + 0.3);
        const z = br.axis === 'x' ? r.c + side * (r.w / 2 + 0.3) : a;
        const yaw = br.axis === 'x' ? (side < 0 ? 0 : Math.PI) : side < 0 ? Math.PI / 2 : -Math.PI / 2;
        streetLamp(ctx, x, z, yaw, 'classic', 0.1 + ctx.rng.next() * 0.1);
      }
    }
    mb.reset().mat(L.METAL).hex('#4a5a6a');
    if (br.axis === 'x') {
      for (const z of [r.z0 - 0.3, r.z1 + 0.3]) mb.box(br.a0, 0.9, z - 0.04, br.a1, 1.25, z + 0.04);
    } else {
      for (const x of [r.x0 - 0.3, r.x1 + 0.3]) mb.box(x - 0.04, 0.9, br.a0, x + 0.04, 1.25, br.a1);
    }
  }

  riverDetail(ch, ctx) {
    const city = this.city;
    const pts = city.river.pts;
    const rng = new RNG(ch.id * 31 + 5);
    ctx.rng = rng;
    const h = RIVER.half;
    const inCh = (x, z) => x >= ch.x0 && x < ch.x1 && z >= ch.z0 && z < ch.z1;
    const onBridge = (x, z) => city.bridges.some((b) => x > b.x0 - 1 && x < b.x1 + 1 && z > b.z0 - 1 && z < b.z1 + 1);
    const off = (i, s) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
      return [pts[i][0] - (dz / l) * s, pts[i][1] + (dx / l) * s, dx / l, dz / l];
    };
    const mb = ctx.mb;
    let lastPost = { 1: null, '-1': null };
    for (let i = 0; i < pts.length - 1; i++) {
      for (const side of [1, -1]) {
        const p0 = off(i, side * (h + 0.25)), p1 = off(i + 1, side * (h + 0.25));
        const mx = (p0[0] + p1[0]) / 2, mz = (p0[1] + p1[1]) / 2;
        if (!inCh(mx, mz)) continue;
        if (onBridge(mx, mz)) { lastPost[side] = null; continue; }
        // railing segment (collider + geometry)
        mb.reset().mat(L.METAL).hex('#5a6a5a');
        mb.beam(p0[0], CURB + 1.05, p0[1], p1[0], CURB + 1.05, p1[1], 0.06, 0.06);
        mb.beam(p0[0], CURB + 0.55, p0[1], p1[0], CURB + 0.55, p1[1], 0.04, 0.04);
        mb.at(p0[0], CURB, p0[1], 0).cyl(0, 0, 0, 0.05, 0.05, 1.1, 4, 1);
        mb.reset();
        ctx.seg(p0[0], p0[1], p1[0], p1[1], -5, CURB + 1.1, 0.08);
        // cherry trees + bonbori lanterns on the promenade
        if (i % 2 === 0) {
          const t = off(i, side * (h + 3.2));
          if (inCh(t[0], t[1]) && !onBridge(t[0], t[1]) && !this.nearRoad(t[0], t[1])) {
            if (i % 4 === 0) tree(ctx, t[0], t[1], 'cherry', rng.range(1.0, 1.3), CURB);
            else {
              // lantern post with pink bonbori, wires between them
              mb.reset().mat(L.WOOD).hex('#6a4a30').at(t[0], CURB, t[1], 0).cbox(0, 0, 0, 0.14, 2.6, 0.14);
              mb.reset();
              const post = { x: t[0], y: CURB + 2.5, z: t[1] };
              chochin(ctx, t[0], CURB + 1.9, t[1], rng.range(0.05, 0.25), 0.9, 'bonbori');
              if (lastPost[side] && Math.hypot(lastPost[side].x - post.x, lastPost[side].z - post.z) < 30) wire(mb, lastPost[side], post, 0.4, 0.02);
              lastPost[side] = post;
              ctx.box(t[0] - 0.1, 0, t[1] - 0.1, t[0] + 0.1, 2.6, t[1] + 0.1);
            }
          }
        }
      }
    }
  }

  nearRoad(x, z) {
    const ch = this.city.chunkAt(x, z);
    for (const r of ch.roads) if (x > r.x0 - 1.5 && x < r.x1 + 1.5 && z > r.z0 - 1.5 && z < r.z1 + 1.5) return true;
    return false;
  }
}
