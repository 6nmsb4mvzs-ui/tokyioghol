// The camera of a short scene between two people (somebody at a till, a waiter at a table): it
// leaves the player's back, flies to a spot from which both can be seen and goes round them
// slowly, then hands the view back. The spot is looked for each time: far enough from walls and
// furniture, with a clear line to both faces and nobody standing in between.
import * as THREE from 'three';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10), wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

export class SceneCam {
  constructor(game) { this.g = game; this.on = false; this.out = null; this.pos = new THREE.Vector3(); this.q = new THREE.Quaternion(); this.fov = 50; this.from = { p: new THREE.Vector3(), q: new THREE.Quaternion(), f: 50 }; this.aim = new THREE.Vector3(); }
  get col() { return this.g.collision; }
  // is the way from a to b free (for something r thick), up to `spare` before b
  clear(a, b, r = 0.05, spare = 0) { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz); if (d < 1e-3) return true; const L = d - spare; return L <= 0 || this.col.cast(a.x, a.y, a.z, dx / d, dy / d, dz / d, L, r) >= L - 0.02; }
  // somebody else in the picture: how near they stand to the line from the camera to b
  crowd(c, b, skip) {
    let w = 0; const P = this.g.people; if (!P) return 0; const dx = b.x - c.x, dz = b.z - c.z, L = dx * dx + dz * dz || 1;
    for (const p of P.people) {
      if (p.gone || skip.includes(p) || Math.abs(p.x - c.x) > 5 || Math.abs(p.z - c.z) > 5 || Math.abs(p.y - c.y + 1.4) > 2.2) continue;
      const near = Math.hypot(p.x - c.x, p.z - c.z); if (near < 0.75) w += 3; const t = clamp(((p.x - c.x) * dx + (p.z - c.z) * dz) / L, 0, 1); if (t > 0.94) continue;
      const d = Math.hypot(c.x + dx * t - p.x, c.z + dz * t - p.z), top = p.y + (p.st === 'sit' ? (p.seat || 0.45) + 0.98 : 1.76), y = c.y + (b.y - c.y) * t; if (d < 0.42 && y < top) w += d < 0.3 ? 1.9 : 1.3; else if (d < 0.38 && c.y + (b.y - 0.45 - c.y) * t < top) w += 0.45;
    } return w;
  }
  // a lamp hanging before the lens or in the way
  hung(c, b) {
    const I = this.g.interiors, B = I && I.inside && I.built.get(I.inside.id), Q = B && B.lamps; if (!Q) return 0; let w = 0; const dx = b.x - c.x, dy = b.y - c.y, dz = b.z - c.z, L = dx * dx + dy * dy + dz * dz || 1;
    for (const [x, y, z] of Q) { const t = clamp(((x - c.x) * dx + (y - c.y) * dy + (z - c.z) * dz) / L, 0, 1), d = Math.hypot(c.x + dx * t - x, (c.y + dy * t - y) * 0.9, c.z + dz * t - z); if (d < 0.36) w += t < 0.45 ? 2 : 1.2; } return w;
  }
  // two: [{ x, y, z, yaw }, { x, y, z, yaw }] the faces (yaw: where they look); o: { skip: [people], also: [points], look: () => point, cut, near }
  frame(two, o = {}) {
    const g = this.g, P = g.player, cam = g.camera, [a, b] = two, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, my = (a.y + b.y) / 2, floor = o.y ?? P.pos.y, ax = Math.atan2(b.x - a.x, b.z - a.z), sep = Math.hypot(b.x - a.x, b.z - a.z), skip = o.skip || [];
    let best = null, bs = -1e9; const here = cam.position;
    for (const side of [1, -1]) for (const th of [80, 60, 100, 40, 120, 25, 132, 145]) for (const D of [2.5, 2.1, 3, 1.7, 1.35]) for (const h of [1.5, 1.8, 2.1]) {
      const y = ax + side * th * Math.PI / 180, c = { x: mx + Math.sin(y) * D, y: floor + h, z: mz + Math.cos(y) * D };
      const cl = this.col.clearance(c.x, c.y, c.z, 0.34); if (cl < 0.2) continue;
      let s = (cl - 0.2) * 2 - Math.abs(th - 75) * 0.009 - Math.abs(D - 2.4) * 0.35 - Math.abs(h - 1.62) * 0.35;
      // both within the picture
      const u = Math.atan2(a.x - c.x, a.z - c.z), v = Math.atan2(b.x - c.x, b.z - c.z), w = Math.abs(wrapA(u - v)); if (w > 1.02) s -= (w - 1.02) * 4;
      for (const q of two) { if (!this.clear(c, q, 0.04, 0.2)) s -= 3; if (!this.clear(c, { x: q.x, y: q.y - 0.42, z: q.z }, 0.03, 0.24)) s -= 0.8; s -= this.crowd(c, q, skip) * 1.1 + this.hung(c, q); }
      for (const q of two) if (q.yaw !== undefined) s += 0.62 * Math.cos(Math.atan2(c.x - q.x, c.z - q.z) - q.yaw);
      if (o.also) for (const q of o.also) if (!this.clear(c, q, 0.03, 0.15)) s -= 0.7;
      // rather on the side one is already on
      const gone = Math.hypot(c.x - here.x, c.z - here.z); s -= gone * 0.12;
      if (s <= bs) continue; const way = !o.cut && this.clear(here, c, 0.12); if (way) s += 0.5; if (s > bs) { bs = s; best = { c, y, D, h, side, way, w }; }
    }
    if (!best || bs < -3.4) return false;
    // round them a little, and closer, where there is room
    const e = best, turn = [0.16, 0.1, 0.05, 0].find((t) => { const y = e.y + e.side * -t, D = e.D * 0.94, c = { x: mx + Math.sin(y) * D, y: e.c.y, z: mz + Math.cos(y) * D }; return !t || (this.col.clearance(c.x, c.y, c.z, 0.3) > 0.2 && this.clear(c, a, 0.04, 0.2) && this.clear(c, b, 0.04, 0.2)); });
    this.S = { mx, mz, y: e.y, D: e.D, h: e.c.y, turn: -e.side * turn, my: my - 0.2 - Math.max(0, 0.25 - sep * 0.1), t: 0, fov: clamp(38 + e.w * 16 + (e.D < 1.8 ? 6 : 0), 38, 56) };
    this.look = o.look || null; this.fly = e.way ? clamp(Math.hypot(e.c.x - here.x, e.c.y - here.y, e.c.z - here.z) * 0.42, 0.7, 1.7) : 0;
    if (!this.on && !P._held) { this.keep = { fov: cam.fov }; }
    this.from.p.copy(cam.position); this.from.q.copy(cam.quaternion); this.from.f = cam.fov; this.aim.set(mx, this.S.my, mz); if (this.look) this.aim.copy(this.look()); this.t = 0; this.on = true; this.out = null; P.shot = this;
    if (!P.view) P.view = { yaw: P.yaw, pitch: P.pitch, dist: P.dist }; this.vw = P.view; return true;
  }
  // give the view back: from here to behind the player
  end() {
    const P = this.g.player; if (!this.on) { if (P.view && P.view === this.vw) P.view = null; return; }
    this.on = false; const p = P.pos, fp = P._held && P._held.fp;
    if (!fp) { P.yaw = Math.atan2(this.pos.x - p.x, this.pos.z - p.z); P.pitch = -0.2; }
    if (P.view === this.vw) P.view = null; this.vw = null; this.out = { t: 0, p: this.pos.clone(), q: this.q.clone(), f: this.fov };
  }
  // every frame, from player.updateCamera: true when it holds the camera
  hold(dt, cam) {
    if (!this.on) return false; const S = this.S; S.t += dt; this.t += dt;
    const k = this.fly ? smooth(clamp(this.t / this.fly, 0, 1)) : 1, u = 1 - Math.exp(-S.t * 0.22), y = S.y + S.turn * u, D = S.D * (1 - 0.06 * u);
    _a.set(S.mx + Math.sin(y) * D, S.h - 0.05 * u, S.mz + Math.cos(y) * D);
    // what it looks at: the two of them, or somebody on the way
    if (this.look) _b.copy(this.look()); else _b.set(S.mx, S.my, S.mz); this.aim.lerp(_b, 1 - Math.exp(-dt * 3.2));
    _m.lookAt(_a, this.aim, UP); _q.setFromRotationMatrix(_m);
    if (k < 1) { this.pos.lerpVectors(this.from.p, _a, k); this.q.slerpQuaternions(this.from.q, _q, k); this.fov = this.from.f + (S.fov - this.from.f) * k; } else { this.pos.copy(_a); this.q.copy(_q); this.fov = S.fov; }
    cam.position.copy(this.pos); cam.quaternion.copy(this.q); if (Math.abs(cam.fov - this.fov) > 0.01) { cam.fov = this.fov; cam.updateProjectionMatrix(); } return true;
  }
  // after the usual camera has been placed: the flight back to it
  back(dt, cam) {
    const O = this.out; if (!O) { this.g.player.shot = null; return; }
    if (O.dur === undefined) { const d = O.p.distanceTo(cam.position); O.dur = d < 7 && this.clear(O.p, cam.position, 0.06) ? clamp(d * 0.4, 0.45, 1.1) : 0; }
    O.t += dt; if (O.t >= O.dur) { this.out = null; this.g.player.shot = null; return; }
    const k = smooth(O.t / O.dur), f = cam.fov; cam.position.lerpVectors(O.p, _a.copy(cam.position), k); cam.quaternion.slerpQuaternions(O.q, _q.copy(cam.quaternion), k); cam.fov = O.f + (f - O.f) * k; cam.updateProjectionMatrix();
  }
}
