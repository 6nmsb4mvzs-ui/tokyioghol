// Posters round the poles of the streets: a small band that plays on Saturday. They stay up where
// one has put them.
import * as THREE from 'three';

const { hypot, PI, atan2, abs } = Math;
const R = 0.1735, W = 0.235, H = 0.33;

// drawn here: a lift between two floors, four small figures in it, black and one red on yellowish paper
function art() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 360; const x = c.getContext('2d'); x.fillStyle = '#e9e0c6'; x.fillRect(0, 0, 256, 360); for (let i = 0; i < 900; i++) { x.fillStyle = 'rgba(90,70,40,' + (0.02 + 0.05 * ((i * 37) % 10) / 10) + ')'; x.fillRect((i * 71) % 256, (i * 113) % 360, 2, 1); }
  const K = '#1b1a1c', Q = '#b63d2b'; x.fillStyle = Q; x.fillRect(14, 14, 228, 178); x.fillStyle = K; x.fillRect(52, 28, 152, 164); x.fillStyle = '#e9e0c6'; x.fillRect(62, 38, 132, 154); x.fillStyle = K; x.fillRect(126, 38, 4, 154);
  [[78, 92, 1], [106, 84, 1.12], [146, 88, 1.06], [174, 98, 0.92]].forEach(([a, b, s], i) => { x.fillStyle = K; x.beginPath(); x.arc(a, b, 10 * s, 0, 7); x.fill(); x.fillRect(a - 11 * s, b + 10 * s, 22 * s, 96); if (i === 1) { x.fillStyle = Q; x.fillRect(a - 24, b + 52, 46, 9); } if (i !== 2) { x.fillStyle = '#e9e0c6'; x.fillRect(a - 6, b - 2, 4, 2.4); x.fillRect(a + 2, b - 2, 4, 2.4); } });
  x.fillStyle = K; x.beginPath(); x.moveTo(118, 22); x.lineTo(128, 12); x.lineTo(138, 22); x.fill(); x.font = '900 45px "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.fillText('SLOW', 128, 236, 226); x.font = '900 37px "Arial Black", Arial, sans-serif'; x.fillText('ELEVATOR', 128, 272, 226);
  x.fillStyle = Q; x.fillRect(16, 284, 224, 3); x.font = '700 17px Arial, sans-serif'; x.fillStyle = K; x.fillText('SATURDAY  ·  DOORS 19:00', 128, 310); x.font = '400 14px Arial, sans-serif'; x.fillText('the cellar behind the laundry', 128, 331); x.fillText('bring your cousin', 128, 348);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export class Posters {
  constructor(jobs) { this.J = jobs; this.g = jobs.g; this.M = new Map(); this.t = 0; }
  // the nearest poles one can walk up to, n of them, not all in one place
  poles(n) {
    const P = this.g.player.pos, C = this.g.collision, L = [], up = this.J.mem.up; for (const ch of this.g.city.chunks) for (const s of ch.spots || []) {
      if (s.kind !== 'pole') continue; const d = hypot(s.x - P.x, s.z - P.z); if (d > 130 || d < 3) continue; const y = C.groundAt(s.x + s.nx * 0.55, s.z + s.nz * 0.55, s.y); if (!isFinite(y) || abs(y - P.y) > 9 || C.penetration({ x: s.x + s.nx * 0.5, z: s.z + s.nz * 0.5 }, y, 1.7, 0.3, 0.3) > 0.02 || up.some((q) => hypot(q[0] - s.x, q[2] - s.z) < 0.5)) continue; if (C.cast(s.x + s.nx * 0.02, y + 1.45, s.z + s.nz * 0.02, s.nx, 0, s.nz, 0.8, 0.05) < 0.7) continue; L.push({ d, x: s.x, y, z: s.z, nx: s.nx, nz: s.nz });
    }
    L.sort((a, b) => a.d - b.d); const out = []; for (const gap of [14, 6, 1]) for (const p of L) { if (out.length >= n) break; if (!out.some((q) => hypot(q.x - p.x, q.z - p.z) < gap)) out.push(p); } return out.map((p) => ({ x: +p.x.toFixed(3), y: +p.y.toFixed(3), z: +p.z.toFixed(3), nx: +p.nx.toFixed(3), nz: +p.nz.toFixed(3) }));
  }
  put(p) {
    const k = p.x.toFixed(1) + ',' + p.z.toFixed(1); if (this.M.has(k)) return; if (!this.mat) { this.mat = new THREE.MeshStandardMaterial({ map: art(), roughness: 0.9, side: THREE.DoubleSide }); const a = W / R; this.geo = new THREE.CylinderGeometry(R, R + 0.003, H, 10, 1, true, -a / 2, a); }
    const m = new THREE.Mesh(this.geo, this.mat); m.position.set(p.x - p.nx * 0.165, p.y + 1.62, p.z - p.nz * 0.165); m.rotation.y = atan2(p.nx, p.nz); m.rotation.z = (((p.x * 17.3) % 1) - 0.5) * 0.05; m.castShadow = false; m.receiveShadow = true; this.g.scene.add(m); this.M.set(k, { m, p });
  }
  // those of earlier days
  update(dt) {
    if ((this.t -= dt) > 0) return; this.t = 1.1; const U = this.J.mem.up, P = this.g.player.pos; if (!U.length && !this.M.size) return; for (const q of U) if (hypot(q[0] - P.x, q[2] - P.z) < 95) this.put({ x: q[0], y: q[1], z: q[2], nx: q[3], nz: q[4] });
    for (const [k, e] of this.M) if (hypot(e.p.x - P.x, e.p.z - P.z) > 110 || !U.some((q) => q[0].toFixed(1) + ',' + q[2].toFixed(1) === k)) { e.m.removeFromParent(); this.M.delete(k); }
  }
}
void PI;
