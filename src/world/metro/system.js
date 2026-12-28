// The underground while the game runs. The plan (plan.js) says where everything is; here the
// stairs, stations and tunnels near the player are built a piece at a time and thrown away
// again, the gates, escalators and platform doors move, and the city above is left out of the
// picture for somebody who is down there.
import * as THREE from 'three';
import { L } from '../../gfx/textures.js';
import { MeshBuilder } from '../../gfx/builder.js';
import { Frame } from '../kit.js';
import { G } from './plan.js';
import { entranceSteps, stationSteps, tunnelPiece, escalatorGeo, innerFrame, doorPanels, doorLeaf, gateFlap, INNER, ESC, DOOR_U, LEAF, GATES } from './build.js';

const YP = -G.DROP, PIECE = 48, NEAR_E = 170, NEAR_S = 34, KEEP = 60, TUNNEL = 135, ESC_V = 0.55;
const _m = new THREE.Matrix4(), _s = new THREE.Vector3(1, 1, 1), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0), NONE = new THREE.Matrix4().makeScale(0, 0, 0);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const distR = (r, x, z) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));

export class Metro {
  constructor(game) {
    this.g = game; this.city = game.city; this.M = game.city.metro; this.col = game.collision; this.mats = game.interiors.mats;
    this.group = new THREE.Group(); this.group.name = 'metro'; game.scene.add(this.group);
    this.built = new Map(); this.job = null; this.lights = []; this.sounds = []; this.emit = []; this.lightT = 0;
    this.room = null;             // the room the player is in, and the one the camera is in
    this.eye = null; this.ride = false;
    this.under = false;           // the player is below the street
    this.deep = false;            // nothing of the city can be seen from where the camera is
    this.seen = false;            // the trains down here may come into the picture
    this.k = 0;                   // 0 out on the street .. 1 below: lamps instead of sky
    this.st = null;               // the station whose doors, gates and escalators run
    this.stats = { built: 0, ms: 0, worst: 0 }; this.gates = new Float32Array(16); this.doorK = [0, 0]; this.shut = [null, null]; this.phase = 0;
    this.lid = this.lids(); this.pieces = this.cut();
    this.shared();
  }
  // a dark cover just inside each opening for as long as the stair below it is not there
  lids() {
    const mb = new MeshBuilder(64); mb.mat(L.I_CONCRETE, 0, 0, 0.2).hex('#2b2927').flat(0, -G.WO / 2, G.OL, G.WO / 2, -0.55, 2);
    const E = this.M.entrances, m = new THREE.InstancedMesh(mb.toGeometry(), this.mats.int, E.length); m.frustumCulled = false; m.castShadow = false;
    E.forEach((e, i) => { e.i = i; e.live = false; m.setMatrixAt(i, this.at(e.F, 0, 0, 0, 0)); }); this.group.add(m); return m;
  }
  at(F, x, y, z, a = 0) { return _m.compose(_p.set(F.wx(x, z), F.oy + y, F.wz(x, z)), _q.setFromAxisAngle(_y, F.yaw + a), _s); }
  cover(e, on) { e.live = !on; this.lid.setMatrixAt(e.i, on ? this.at(e.F, 0, 0, 0, 0) : NONE); this.lid.instanceMatrix.needsUpdate = true; }
  // the tunnels between the stations in pieces
  cut() {
    const out = []; let id = 0;
    for (const l of this.M.lines) for (let k = 0; k < l.st.length - 1; k++) {
      const a = l.st[k].s + G.PL + 2, b = l.st[k + 1].s - G.PL - 2, n = Math.max(1, Math.round((b - a) / PIECE));
      for (let i = 0; i < n; i++) { const s0 = a + (b - a) * i / n, s1 = a + (b - a) * (i + 1) / n, P = l.way, m = (s0 + s1) / 2; let x = 0, z = 0; { const S = P.s; let j = 0; while (j < S.length - 2 && S[j + 1] < m) j++; x = P.pts[j][0]; z = P.pts[j][1]; } out.push({ id: 't' + id++, l, s0, s1, x, z }); }
    }
    return out;
  }
  // what every station has alike: door panels and leaves, escalator steps, gate flaps
  shared() {
    const S = this.sh = {}, M = this.mats, add = (geo, mat, order = 0) => { const m = new THREE.Mesh(geo, mat); m.matrixAutoUpdate = false; m.castShadow = false; m.renderOrder = order; m.visible = false; this.group.add(m); return m; };
    const inst = (geo, mat, n, order = 0) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = false; m.frustumCulled = false; m.renderOrder = order; m.visible = false; this.group.add(m); return m; };
    const D = doorPanels(), Lf = doorLeaf(), E = this.esc = escalatorGeo(), n = DOOR_U.length * 4;
    S.panels = add(D.geo, M.int); S.panelG = add(D.glass, M.glass, 3); S.leaf = inst(Lf.geo, M.int, n); S.leafG = inst(Lf.glass, M.glass, n, 3); S.esc = [add(E.geo, M.int), add(E.geo, M.int)]; S.flap = inst(gateFlap(), M.int, 32); this.panelCols = D.cols;
  }
  show(on) { for (const k in this.sh) for (const m of [].concat(this.sh[k])) m.visible = on; }

  // ------------------------------------------------------------------ building
  *make(kind, o) {
    const B = kind === 'e' ? yield* entranceSteps(o, this.mats) : yield* stationSteps(o, this.mats);
    return B;
  }
  put(id, B) {
    const old = this.built.get(id); if (old) return; B.id = id; B.group.name = id; this.group.add(B.group); B.group.updateMatrixWorld(true); this.built.set(id, B);
    if (B.cols) this.col.addChunk('metro:' + id, B.cols);
    if (B.e) this.cover(B.e, false); this.lightT = 0;
  }
  drop(id) {
    const B = this.built.get(id); if (!B) return; this.built.delete(id); this.group.remove(B.group); for (const m of B.meshes) m.geometry.dispose();
    if (B.cols) this.col.removeChunk('metro:' + id); if (B.e) this.cover(B.e, true); if (this.st && B.st === this.st) this.leave(); this.lightT = 0;
  }
  // what ought to be there now, the most urgent first
  want(p, cam) {
    const out = [], add = (d, id, kind, o) => out.push([d, id, kind, o]), at = this.room && this.room.st, on = this.ride && this.g.transit.ride.v;
    for (const e of this.M.entrances) {
      const d = Math.hypot(e.x - cam.x, e.z - cam.z), mine = at === e.st; if (d < NEAR_E && !this.ride) add(d, 'e' + e.id, 'e', e); else if (mine) add(60 + d, 'e' + e.id, 'e', e);
    }
    for (const st of this.M.stations) {
      let d = Infinity; if (at === st) d = -20; else for (const e of st.ent) d = Math.min(d, distR(e.box, p.x, p.z) * 1.0);
      if (d < NEAR_S || at === st) add(d - 5, 's' + st.id, 's', st);
      else if (on && on.route.lineId === st.line.id) { const L0 = on.route.legs[on.leg], q = L0.stops[on.next], b = q && q.st === st ? Math.max(0, q.s - on.s) : Infinity, was = on.atStop && on.atStop.st === st; if (b < 330 || was) add(was ? -30 : b / 4, 's' + st.id, 's', st); }
    }
    if (this.seen || this.ride) for (const t of this.pieces) { const d = Math.hypot(t.x - cam.x, t.z - cam.z) - PIECE / 2; if (d < TUNNEL && this.lineOf(at, on) === t.l) add(this.ride ? d / 3 - 10 : d / 2, t.id, 't', t); }
    return out.sort((a, b) => a[0] - b[0]);
  }
  lineOf(at, on) { return on ? this.M.lines.find((l) => l.id === on.route.lineId) : at ? at.line : null; }
  build(p, cam) {
    const t0 = performance.now(), W = this.want(p, cam), need = new Set(W.map((w) => w[1]));
    for (const [id, B] of this.built) if (!need.has(id)) { const x = B.o.x, z = B.o.z; if (Math.hypot(x - cam.x, z - cam.z) > (B.kind === 'e' ? NEAR_E + KEEP : B.kind === 's' ? 130 : TUNNEL + KEEP) || (this.job === null && this.built.size > 46)) this.drop(id); }
    if (this.job && !need.has(this.job.id)) this.job = null;
    const next = W.find((w) => !this.built.has(w[1]));
    if (next && (!this.job || (this.job.id !== next[1] && next[0] < 0 && this.job.d > 25))) this.job = { d: next[0], id: next[1], kind: next[2], o: next[3], it: next[2] === 't' ? null : this.make(next[2], next[3]) };
    const J = this.job; if (!J) return; const cap = J.d < 12 ? 9 : 2.5;
    do {
      const t1 = performance.now(); let B = null;
      if (J.kind === 't') { const T = tunnelPiece(J.o.l, J.o.s0, J.o.s1, this.mats), g = new THREE.Group(); g.matrixAutoUpdate = false; g.add(T.mesh); B = { group: g, meshes: [T.mesh], lights: T.lights }; }
      else { const r = J.it.next(); if (r.done) B = r.value; }
      this.stats.worst = Math.max(this.stats.worst, performance.now() - t1);
      if (B) { B.kind = J.kind; B.o = J.o; this.put(J.id, B); this.job = null; break; }
    } while (performance.now() - t0 < cap);
    this.stats.ms = performance.now() - t0;
  }
  // everything within reach at once (a loaded game, a jump on the map)
  now(p, cam = p) { for (let i = 0; i < 400; i++) { const n = this.want(p, cam).find((w) => !this.built.has(w[1])); if (!n) break; let B; if (n[2] === 't') { this.job = { d: 0, id: n[1], kind: 't', o: n[3] }; this.build(p, cam); continue; } const it = this.make(n[2], n[3]); for (;;) { const r = it.next(); if (r.done) { B = r.value; break; } } B.kind = n[2]; B.o = n[3]; this.put(n[1], B); } this.job = null; }

  // ------------------------------------------------------------------ the frame
  // before the player moves
  update(dt) {
    const g = this.g, P = g.player, p = P.pos, cam = g.debugCam || g.camera.position, M = this.M, R = g.transit.ride;
    this.ride = !!(R && R.v.route.kind === 'metro'); this.room = M.roomAt(p.x, p.y + 0.15, p.z); this.under = this.ride || !!this.room;
    M.free = this.ride ? p.y + 6 : -Infinity;
    this.look(cam); this.build(p, cam);
    this.k += ((this.deep ? 1 : this.eye ? clamp((this.eye.y1 - cam.y) / 2.2, 0, 1) : 0) - this.k) * (1 - Math.exp(-dt * 5)); if (this.k < 0.004) this.k = 0;
    const at = this.eye ? this.eye.st : this.room ? this.room.st : R && this.ride && R.v.atStop ? R.v.atStop.st : this.ride ? this.nearest(p) : null, B = at && this.built.get('s' + at.id);
    if (B && this.st !== at) { this.leave(); this.enter(at); } else if (!B && this.st) this.leave();
    if (this.st) this.run(dt, p);
    if ((this.lightT -= dt) < 0) { this.lightT = 0.3; this.gather(cam); if (g.water) this.dry(g.water, cam); }
  }
  // where the camera is: on a stair one still sees the street, further in no more
  look(cam) {
    const e = this.eye = this.M.roomAt(cam.x, cam.y, cam.z); let deep = this.ride;
    if (e && !deep) { if (e.kind === 'h' || e.kind === 'p') deep = true; else if (e.kind === 'w') { const E = e.e, x = E.F.wx(E.S.len, 0), z = E.F.wz(E.S.len, 0); deep = Math.hypot(cam.x - x, cam.z - z) > 4.2; } }
    // (the camera in a wall or over the tracks, for somebody well below)
    if (!e && !deep && this.room && this.room.kind !== 's') deep = true;
    this.deep = deep; this.seen = deep || !!e;
    for (const [, B] of this.built) if (B.kind === 's') B.group.visible = this.seen; else if (B.kind === 't') B.group.visible = deep && (!e || e.kind !== 'w'); else B.group.visible = this.seen || !this.g.debugCam || true;
  }
  nearest(p) { let b = null, bd = 90; for (const st of this.M.stations) { const d = Math.hypot(st.x - p.x, st.z - p.z); if (d < bd && this.built.has('s' + st.id) && Math.abs(st.yc - 5 - p.y) < 5) { bd = d; b = st; } } return b; }
  enter(st) {
    this.st = st; const F = st.F0, S = this.sh, m = this.at(F, 0, 0, 0).clone(); for (const q of [S.panels, S.panelG]) { q.matrix.copy(m); q.matrixWorldNeedsUpdate = true; } this.show(true);
    const cc = { cols: [], box(...a) { this.cols.push({ t: 0, m: 0, x0: a[0], y0: a[1], z0: a[2], x1: a[3], y1: a[4], z1: a[5], ...(a[6] || {}) }); }, ramp() {} };
    const B = this.built.get('s' + st.id), C = B.cc || cc; for (const [x0, y0, z0, x1, y1, z1] of this.panelCols) F.box(C, x0, y0, z0, x1, y1, z1); this.col.addChunk('metro:doors', C.cols);
    this.doorK = [0, 0]; this.gates.fill(0); this.esF = [-1, 1].map((s) => innerFrame(st, s)); this.leaves(0, 0); this.leaves(1, 0); this.flaps(); this.barrier(0, true); this.barrier(1, true);
  }
  leave() { if (!this.st) return; this.st = null; this.show(false); for (const k of ['doors', 'gate0', 'gate1']) this.col.removeChunk('metro:' + k); this.shut = [null, null]; }
  // the shut doors of one side of the platform as a wall
  barrier(i, on) {
    if (this.shut[i] === on) return; this.shut[i] = on; const id = 'metro:gate' + i; this.col.removeChunk(id); if (!on) return;
    const s = i ? 1 : -1, F = this.st.F0, cc = { cols: [], box(x0, y0, z0, x1, y1, z1, o = {}) { this.cols.push({ t: 0, m: 0, x0, y0, z0, x1, y1, z1, ...o }); } };
    for (const u of DOOR_U) F.box(cc, u - LEAF, YP - 0.2, Math.min(s * 3.74, s * 3.86), u + LEAF, YP + 1.32, Math.max(s * 3.74, s * 3.86)); this.col.addChunk(id, cc.cols);
  }
  leaves(i, k) {
    const s = i ? 1 : -1, F = this.st.F0, S = this.sh, n = DOOR_U.length, o = ease(k) * (LEAF - 0.06);
    for (let j = 0; j < n; j++) for (const q of [0, 1]) { const u = DOOR_U[j], m = q ? this.at(F, u + LEAF + o, YP, s * 3.8, Math.PI) : this.at(F, u - LEAF - o, YP, s * 3.8, 0), id = (i * n + j) * 2 + q; S.leaf.setMatrixAt(id, m); S.leafG.setMatrixAt(id, m); }
    S.leaf.instanceMatrix.needsUpdate = S.leafG.instanceMatrix.needsUpdate = true;
  }
  flaps() {
    const F = this.st.F0, S = this.sh, g = GATES; let id = 0;
    for (const [h, s] of [[0, -1], [1, 1]]) for (let i = 0; i < 8; i++) {
      const a = i < 7 ? g.v0 + i * g.pitch + 0.1 : g.wide[0], b = i < 7 ? g.v0 + (i + 1) * g.pitch - 0.1 : g.wide[1], k = ease(this.gates[h * 8 + i]) * 1.5, X = s * G.CG;
      S.flap.setMatrixAt(id++, this.at(F, X, 0, a, k)); S.flap.setMatrixAt(id++, this.at(F, X, 0, b, Math.PI - k));
    }
    S.flap.instanceMatrix.needsUpdate = true;
  }
  run(dt, p) {
    const st = this.st, F = st.F0, g = GATES, T = this.g.transit;
    // the platform's doors move with those of the train that stands there
    const k = [0, 0]; for (const v of T.vehicles) if (v.route.kind === 'metro' && v.atStop && v.atStop.st === st && v.cars[0].has) { const c = v.cars[1] || v.cars[0], z = F.local(c.x, c.z)[1]; k[z > 0 ? 1 : 0] = Math.max(k[z > 0 ? 1 : 0], v.door); }
    for (const i of [0, 1]) { if (Math.abs(k[i] - this.doorK[i]) > 1e-3) { this.doorK[i] = k[i]; this.leaves(i, k[i]); } this.barrier(i, k[i] < 0.55); }
    // the gates open for whoever walks up to them
    const [u, v] = F.local(p.x, p.z), y = p.y - st.yc; let moved = false;
    for (const [h, s] of [[0, -1], [1, 1]]) for (let i = 0; i < 8; i++) {
      const a = i < 7 ? g.v0 + i * g.pitch : g.wide[0], b = i < 7 ? a + g.pitch : g.wide[1], j = h * 8 + i, near = (Math.abs(y) < 1 && Math.abs(u - s * G.CG) < 1.9 && v > a - 0.05 && v < b + 0.05) || (this.guests && this.guests(st, s * G.CG, a, b)), q = clamp(this.gates[j] + (near ? 1 : -1) * dt / 0.22, 0, 1);
      if (near && this.gates[j] === 0) this.sounds.push({ type: 'gate', x: F.wx(s * G.CG, (a + b) / 2), y: st.yc + 1, z: F.wz(s * G.CG, (a + b) / 2) });
      if (q !== this.gates[j]) { this.gates[j] = q; moved = true; }
    }
    if (moved) this.flaps();
    // the escalators run up from the platform and take along whoever stands on them
    const E = this.esc, step = Math.hypot(E.run, E.rise); this.phase = (this.phase + ESC_V * dt / step) % 1;
    this.esF.forEach((f, i) => { const m = this.sh.esc[i]; m.matrix.copy(this.at(f, -this.phase * E.run, this.phase * E.rise, 0)); m.matrixWorldNeedsUpdate = true; const [x, z] = f.local(p.x, p.z); if (z > ESC.z0 - 0.05 && z < ESC.z1 + 0.05 && x > 0.35 && x < INNER.len - 0.45 && y < 0.2 && y > YP - 0.3 && this.g.player.grounded) { const d = ESC_V * dt * E.run / step; p.x += f.wx(-d, 0) - f.wx(0, 0); p.z += f.wz(-d, 0) - f.wz(0, 0); } });
  }
  gather(cam) {
    this.emit.length = 0; if (this.under) for (const [, B] of this.built) if (B.emit) for (const e of B.emit) { e.under = true; this.emit.push(e); }
    const out = this.lights = [], r = 40; if (!this.seen && !this.under) { for (const [, B] of this.built) if (B.kind === 'e' && Math.hypot(B.o.x - cam.x, B.o.z - cam.z) < 22) for (const l of B.lights) if (Math.hypot(l.x - cam.x, l.z - cam.z) < 14) out.push(l); return; }
    for (const [, B] of this.built) for (const l of B.lights) if (Math.abs(l.x - cam.x) < r && Math.abs(l.z - cam.z) < r && Math.abs(l.y - cam.y) < 7) { const d = Math.abs(l.y - cam.y); l.pri = d > 4 ? 6 : B.kind === 't' ? 1.6 : 1; out.push(l); }
  }
  activeLights() { return this.lights; }
  // the sheet of water under the whole city has no business in the stairs near the camera
  dry(W, cam) {
    const C = W.mat.uniforms.uCut.value, R = []; for (const e of this.M.entrances) { const d = Math.hypot(e.x - cam.x, e.z - cam.z); if (d < 60) R.push([d, e.box]); if (d < 40) for (const r of e.legs) R.push([d + 1, r]); }
    R.sort((a, b) => a[0] - b[0]); for (let i = 0; i < 8; i++) { const r = R[i] && R[i][1]; if (r) C[i].set(r.x0 - 0.3, r.z0 - 0.3, r.x1 + 0.3, r.z1 + 0.3); else C[i].set(1, 1, -1, -1); }
  }
  // things to use and to sit on around the player (interiors/manager.js offers them)
  things() { const st = this.room && this.room.st, B = st && this.built.get('s' + st.id); return B || null; }
  // rain falls as far as the openings
  dryBox(W) {
    const e = this.eye; if (!e || !W || !W.rainMat || !W.rainMat.uniforms.uDryMin) return; const u = W.rainMat.uniforms, y = e.e ? e.e.gy - 0.4 : e.st.yc + 4;
    if (this.g.camera.position.y < y + 0.6) { u.uDryMin.value.setScalar(-1e9); u.uDryMax.value.set(1e9, y, 1e9); }
  }
  // out from under the street at once (a jump on the map, a scene)
  up() { this.ride = this.under = this.deep = this.seen = false; this.room = this.eye = null; this.k = 0; this.M.free = -Infinity; this.col.under = false; }
  // the nearest way up, on the pavement at the head of a stair
  out(p) { let b = null, bd = Infinity; const at = this.room ? this.room.st : null; for (const e of this.M.entrances) { if (at && e.st !== at) continue; const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < bd) { bd = d; b = e; } } return b ? { x: b.F.wx(-1.6, 0), z: b.F.wz(-1.6, 0), y: b.gy, e: b } : null; }
}
void Frame;
