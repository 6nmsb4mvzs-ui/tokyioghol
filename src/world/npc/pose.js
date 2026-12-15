// Procedural animation for the people: a pose is a set of joint angles (each bone's x, y, z
// Euler angles about its parent, order Ry * Rx * Rz) plus a root offset, blended from layers:
// standing (weight shifts, breathing, the odd fidget), walking (a gait cycle driven by the
// distance walked, with the stride, arm swing and bounce of the person), sitting on a bench or
// on the ground, and the upper-body overlays (talking with the hands, laughing, the phone, an
// umbrella, a bag in the hand, hands in the pockets, the head looking about). Forward kinematics
// then gives each bone's skin matrix in the person's own frame; the world placement is applied
// per frame (compose), so a person posed a few frames ago still moves smoothly.
//
// Angles: +x leans a spine bone forward and swings a hanging limb back (a knee bends with +x, an
// elbow with -x); +z swings a limb toward +x (out for the left side, in for the right); +y turns
// toward the left.
import { NB, BI, PARENT, REST } from './body.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (!(v > a) ? a : v > b ? b : v);
const ease = (cur, to, k) => cur + (to - cur) * k;

// angles: Float32Array(NB * 3); off: [x, y, z]
const A = new Float32Array(NB * 3);
const OFF = [0, 0, 0];
// arm postures (absolute angles, fitted so the hands land where they should)
const PH = [0.24, -0.86, 0.65];   // the phone hand's twist
export function _setPH(a) { PH[0] = a[0]; PH[1] = a[1]; PH[2] = a[2]; }
const ARMS = { hugL: [0.058, -0.039, -0.483, -1.427, -0.037], backL: [0.763, 0.007, -0.103, -0.581, 0.058] };
function add(b, x, y, z, w) { const i = b * 3; A[i] += x * w; A[i + 1] += y * w; A[i + 2] += z * w; }
const { hips, spine, chest, neck, head, upL, loL, handL, upR, loR, handR, thL, shL, ftL, thR, shR, ftR } = BI;

// Each person's own way of moving (from its seed): stride, arm swing, bounce, posture
export function gaitOf(h) {
  return {
    swing: 0.22 + h[0] * 0.25,      // arm swing
    stride: 0.92 + h[1] * 0.2,
    bounce: 0.6 + h[2] * 0.8,
    slouch: h[3] * 0.12 - 0.02,
    sway: 0.5 + h[4] * 0.9,
    elbow: 0.08 + h[5] * 0.25,
    turnOut: h[6] * 0.12,
  };
}

// The pose of person n at time t. n.k holds the layer weights the behaviour asks for (eased
// here); n.ph is the gait phase, n.v the speed, n.G the gait, n.seat the seat height (bench),
// n.look [yaw, pitch] for the head, n.lean the forward lean of a hurried walk.
export function posePerson(n, t, dt) {
  A.fill(0); OFF[0] = OFF[1] = OFF[2] = 0;
  const G = n.G, K = n.k, T = n.kt;   // current and target weights
  const e = 1 - Math.exp(-dt * 5);
  for (const key in T) K[key] = ease(K[key] || 0, T[key], e);
  const wWalk = clamp(K.walk, 0, 1), wSit = clamp(K.sit, 0, 1), wGnd = clamp(K.gnd, 0, 1), wStand = Math.max(0, 1 - wWalk - wSit - wGnd);
  const s0 = n.seed2 || 0;
  // ---- base posture: arms hanging a little out from the body, elbows soft
  add(upL, 0.02, 0, 0.07, 1); add(upR, 0.02, 0, -0.07, 1);
  add(loL, -G.elbow, 0, 0, 1); add(loR, -G.elbow, 0, 0, 1);
  add(handL, 0, -0.15, 0, 1); add(handR, 0, 0.15, 0, 1);
  add(spine, G.slouch, 0, 0, 1); add(neck, G.slouch * 0.4, 0, 0, 1); add(head, -G.slouch * 0.9, 0, 0, 1);
  add(thL, 0, -G.turnOut, 0, 1); add(thR, 0, G.turnOut, 0, 1);
  // ---- standing: weight on one leg, then the other; breathing; the odd shuffle
  if (wStand > 0.001) {
    const w = wStand;
    const sh = Math.sin(t * 0.21 + s0) * 0.6 + Math.sin(t * 0.083 + s0 * 2.1) * 0.4;
    const side = clamp(sh * 2.2, -1, 1);
    add(hips, 0, side * 0.04, -side * 0.035, w);
    OFF[0] += side * 0.025 * w;
    add(spine, 0, -side * 0.02, side * 0.03, w);
    // the relaxed leg bends at the knee
    const rl = Math.max(0, side), ll = Math.max(0, -side);
    add(thL, -0.05 * rl, 0, -0.03 * rl + 0.035 * side, w); add(shL, 0.16 * rl, 0, 0, w); add(ftL, -0.08 * rl, 0, 0, w);
    add(thR, -0.05 * ll, 0, 0.03 * ll + 0.035 * side, w); add(shR, 0.16 * ll, 0, 0, w); add(ftR, -0.08 * ll, 0, 0, w);
    OFF[1] -= 0.008 * Math.abs(side) * w;
    const br = Math.sin(t * 1.5 + s0) * 0.012;
    add(chest, -br, 0, 0, w); add(upL, 0, 0, br * 0.5, w); add(upR, 0, 0, -br * 0.5, w);
    // hands in the pockets
    const p = clamp(K.pockets, 0, 1) * w;
    if (p > 0.001) { add(upL, 0.16, 0, 0.12, p); add(loL, -0.55, 0.3, 0, p); add(upR, 0.16, 0, -0.12, p); add(loR, -0.55, -0.3, 0, p); }
  }
  // ---- walking
  if (wWalk > 0.001) {
    const w = wWalk, ph = n.ph * TAU, v = clamp(n.v, 0, 2.6);
    const amp = clamp(0.22 + v * 0.2, 0.18, 0.62) * G.stride;
    const sL = Math.sin(ph), cL = Math.cos(ph);
    // legs: the thigh swings, the knee folds in the swing phase and a little at heel strike
    const leg = (th, sh, ft, phl) => {
      const s = Math.sin(phl), c = Math.cos(phl);
      const thA = -amp * s;
      add(th, thA, 0, 0, w);
      // the knee folds through the swing (peaking as the foot passes under the body) and gives
      // a little as the heel takes the weight
      const sw = Math.max(0, Math.cos(phl + 0.2));
      const knee = 0.05 + (0.45 + v * 0.15) * sw * sw * sw + 0.1 * Math.max(0, Math.sin(phl - 0.4)) * Math.max(0, c + 0.2);
      add(sh, knee, 0, 0, w);
      // the foot: toes up at heel strike, flat in the stance, heel up at push-off
      const footW = -0.2 * Math.max(0, s) * Math.max(0, 1 - sw) + 0.55 * Math.pow(Math.max(0, -s), 4) + 0.1 * sw;
      add(ft, footW - thA - knee, 0, 0, w);
    };
    leg(thL, shL, ftL, ph);
    leg(thR, shR, ftR, ph + Math.PI);
    // pelvis: a bob twice a cycle, a sway over the standing leg, a turn with the stride
    OFF[1] += (-0.016 + 0.016 * Math.cos(ph * 2)) * G.bounce * clamp(v, 0.3, 1.6) * w;
    OFF[0] += 0.018 * sL * G.sway * w;
    add(hips, 0, -0.1 * sL * amp, -0.035 * sL * G.sway, w);
    add(spine, 0.03 + v * 0.03 + (n.lean || 0), 0.04 * sL * amp, 0.02 * sL * G.sway, w);
    add(chest, 0, 0.06 * sL * amp, 0, w);
    add(head, -0.03 - v * 0.02, -0.08 * sL * amp, 0, w);
    // arms swing against the legs (the right less with something in that hand)
    const sw = G.swing * (0.6 + v * 0.45);
    const carry = clamp(K.carry, 0, 1);
    add(upL, sw * sL, 0, 0.02, w);
    add(loL, -0.12 - 0.22 * Math.max(0, -sL) * (0.5 + v * 0.4), 0, 0, w);
    add(upR, -sw * sL * (1 - carry * 0.75), 0, -0.02 - carry * 0.07, w);
    add(loR, (-0.12 - 0.22 * Math.max(0, sL) * (0.5 + v * 0.4)) * (1 - carry * 0.8), 0, 0, w);
  }
  // ---- sitting on a bench: the thighs as level as the seat allows, the feet on the ground
  if (wSit > 0.001) {
    const w = wSit, sc = n.sc, l = n.legK;
    const H = (n.seat || 0.45) + 0.085;                   // the hip joints over the seat
    const Lt = 0.4 * l * sc, Ls = 0.4 * l * sc, K0 = 0.08 * sc + Ls;
    const th = Math.acos(clamp((H - K0) / Lt, 0, 1));
    OFF[1] += (H / sc - 0.92 * l + 0.04) * w;
    OFF[2] += -0.06 * w;
    const spread = 0.05 + ((s0 * 7) % 1) * 0.1;
    add(thL, -th, 0, spread, w); add(shL, th, 0, -spread * 0.5, w); add(thR, -th, 0, -spread, w); add(shR, th, 0, spread * 0.5, w);
    add(spine, -0.08, 0, 0, w); add(chest, 0.04, 0, 0, w);
    // hands resting on the thighs
    add(upL, -0.17, 0, -0.3, w); add(loL, -0.78, 0, 0, w); add(upR, -0.17, 0, 0.3, w); add(loR, -0.78, 0, 0, w);
  }
  // ---- sitting on the ground: knees up with the arms round them, or the legs out in front
  // leaning back on the hands (n.gv)
  if (wGnd > 0.001) {
    const w = wGnd, sc = n.sc, l = n.legK;
    if (!n.gv) {
      OFF[1] += (0.12 / sc - 0.92 * l + 0.04) * w;
      OFF[2] += -0.12 * w;
      add(thL, -2.4, 0, 0.1, w); add(shL, 2.95, 0, -0.06, w); add(ftL, -0.45, 0, 0, w);
      add(thR, -2.4, 0, -0.1, w); add(shR, 2.95, 0, 0.06, w); add(ftR, -0.45, 0, 0, w);
      add(spine, 0.14, 0, 0, w); add(chest, 0.08, 0, 0, w); add(head, -0.2, 0, 0, w);
      add(upL, ARMS.hugL[0], ARMS.hugL[1], ARMS.hugL[2], w); add(loL, ARMS.hugL[3], ARMS.hugL[4], 0, w);
      add(upR, ARMS.hugL[0], -ARMS.hugL[1], -ARMS.hugL[2], w); add(loR, ARMS.hugL[3], -ARMS.hugL[4], 0, w);
    } else {
      OFF[1] += (0.135 / sc - 0.92 * l + 0.04) * w;
      OFF[2] += -0.2 * w;
      add(thL, -1.55, 0, 0.12, w); add(shL, 0.05, 0, 0, w); add(ftL, 0.3, 0, 0, w);
      add(thR, -1.9, 0, -0.12, w); add(shR, 0.8, 0, 0, w); add(ftR, 1.0, 0, 0, w);
      add(spine, -0.32, 0, 0, w); add(chest, 0.05, 0, 0, w); add(head, 0.15, 0, 0, w);
      add(upL, ARMS.backL[0], ARMS.backL[1], ARMS.backL[2], w); add(loL, ARMS.backL[3], ARMS.backL[4], 0, w);
      add(upR, ARMS.backL[0], -ARMS.backL[1], -ARMS.backL[2], w); add(loR, ARMS.backL[3], -ARMS.backL[4], 0, w);
    }
  }
  // ---- upper-body overlays
  const talk = clamp(K.talk, 0, 1);
  if (talk > 0.001) {
    // the hands come up now and then to make a point; nods
    const g1 = Math.max(0, Math.sin(t * 0.9 + s0 * 3)) ** 3, g2 = Math.max(0, Math.sin(t * 0.7 + s0 * 5 + 2)) ** 3;
    const flick = Math.sin(t * 5.3 + s0) * 0.12;
    add(upR, -0.35 * g1, 0, 0.08 * g1, talk); add(loR, -0.9 * g1 + flick * g1, 0.4 * g1, 0, talk);
    add(upL, -0.25 * g2, 0, -0.05 * g2, talk); add(loL, -0.8 * g2 - flick * g2, -0.3 * g2, 0, talk);
    add(head, 0.05 * Math.sin(t * 2.3 + s0), 0.06 * Math.sin(t * 0.6 + s0), 0.03 * Math.sin(t * 0.8), talk);
  }
  const laugh = clamp(K.laugh, 0, 1);
  if (laugh > 0.001) {
    const q = Math.sin(t * 15) * 0.03;
    add(head, -0.22 + q, 0, 0, laugh); add(chest, -0.06 + q, 0, 0, laugh); add(spine, 0.05, 0, 0, laugh);
    add(upL, -0.2, 0, 0.05, laugh * 0.5); add(loL, -1.3, 0.2, 0, laugh * 0.5);
  }
  const phone = clamp(K.phone, 0, 1);
  if (phone > 0.001) {
    // the phone held in front of the chest, the head bent over it
    add(upR, -0.043, 0.011, 0.606, phone); add(loR, -1.531, 0, 0, phone); add(handR, PH[0], PH[1], PH[2], phone);
    add(upL, -0.18, -0.1, -0.1, phone * 0.6); add(loL, -1.3, 0.6, 0, phone * 0.6);
    add(head, 0.38, 0, 0, phone); add(neck, 0.1, 0, 0, phone);
  }
  const umb = clamp(K.umb, 0, 1);
  if (umb > 0.001) {
    // right hand up on the umbrella's shaft (the umbrella hangs on the chest bone)
    const kill = (b) => { const i = b * 3; A[i] *= 1 - umb; A[i + 1] *= 1 - umb; A[i + 2] *= 1 - umb; };
    kill(upR); kill(loR); kill(handR);
    add(upR, -0.178, 0.131, -0.037, umb); add(loR, -1.465, 0.448, 0, umb); add(handR, 0, 0.5, 0, umb);
  }
  const carry = clamp(K.carry, 0, 1);
  if (carry > 0.001 && wWalk < 0.999) add(upR, 0, 0, -0.08, carry * (1 - wWalk));
  if (n.extra) for (const [b, x, y, z] of n.extra) add(b, x, y, z, 1);
  // ---- the head looks about
  if (n.look) {
    const [ly, lp] = n.look;
    add(neck, lp * 0.3, ly * 0.35, 0, 1); add(head, lp * 0.7, ly * 0.65, 0, 1);
  }
  return n;
}

// Forward kinematics: the pose in A / OFF and the person's bone scales S (NB * 3) to skin
// matrices in the person's frame, out: NB rows of a 3x4 matrix.
const RW = new Float32Array(NB * 9), PW = new Float32Array(NB * 3);
export function fk(S, out) {
  for (let b = 0; b < NB; b++) {
    const i3 = b * 3;
    const x = A[i3], y = A[i3 + 1], z = A[i3 + 2];
    const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
    // R = Ry * Rx * Rz
    const r00 = cy * cz + sy * sx * sz, r01 = -cy * sz + sy * sx * cz, r02 = sy * cx;
    const r10 = cx * sz, r11 = cx * cz, r12 = -sx;
    const r20 = -sy * cz + cy * sx * sz, r21 = sy * sz + cy * sx * cz, r22 = cy * cx;
    const p = PARENT[b], o9 = b * 9, R = REST[b];
    let px, py, pz;
    if (p < 0) {
      RW[o9] = r00; RW[o9 + 1] = r01; RW[o9 + 2] = r02; RW[o9 + 3] = r10; RW[o9 + 4] = r11; RW[o9 + 5] = r12; RW[o9 + 6] = r20; RW[o9 + 7] = r21; RW[o9 + 8] = r22;
      px = R[0] + OFF[0]; py = R[1] + OFF[1]; pz = R[2] + OFF[2];
    } else {
      const q9 = p * 9, P = REST[p], q3 = p * 3;
      const a00 = RW[q9], a01 = RW[q9 + 1], a02 = RW[q9 + 2], a10 = RW[q9 + 3], a11 = RW[q9 + 4], a12 = RW[q9 + 5], a20 = RW[q9 + 6], a21 = RW[q9 + 7], a22 = RW[q9 + 8];
      RW[o9] = a00 * r00 + a01 * r10 + a02 * r20; RW[o9 + 1] = a00 * r01 + a01 * r11 + a02 * r21; RW[o9 + 2] = a00 * r02 + a01 * r12 + a02 * r22;
      RW[o9 + 3] = a10 * r00 + a11 * r10 + a12 * r20; RW[o9 + 4] = a10 * r01 + a11 * r11 + a12 * r21; RW[o9 + 5] = a10 * r02 + a11 * r12 + a12 * r22;
      RW[o9 + 6] = a20 * r00 + a21 * r10 + a22 * r20; RW[o9 + 7] = a20 * r01 + a21 * r11 + a22 * r21; RW[o9 + 8] = a20 * r02 + a21 * r12 + a22 * r22;
      // the offset from the parent, in the parent's scale
      const dx = (R[0] - P[0]) * S[q3], dy = (R[1] - P[1]) * S[q3 + 1], dz = (R[2] - P[2]) * S[q3 + 2];
      px = PW[q3] + a00 * dx + a01 * dy + a02 * dz;
      py = PW[q3 + 1] + a10 * dx + a11 * dy + a12 * dz;
      pz = PW[q3 + 2] + a20 * dx + a21 * dy + a22 * dz;
    }
    PW[i3] = px; PW[i3 + 1] = py; PW[i3 + 2] = pz;
    // skin = [Rw * diag(S)] (v - rest) + pw
    const s0 = S[i3], s1 = S[i3 + 1], s2 = S[i3 + 2];
    const m00 = RW[o9] * s0, m01 = RW[o9 + 1] * s1, m02 = RW[o9 + 2] * s2;
    const m10 = RW[o9 + 3] * s0, m11 = RW[o9 + 4] * s1, m12 = RW[o9 + 5] * s2;
    const m20 = RW[o9 + 6] * s0, m21 = RW[o9 + 7] * s1, m22 = RW[o9 + 8] * s2;
    const o = b * 12;
    out[o] = m00; out[o + 1] = m01; out[o + 2] = m02; out[o + 3] = px - (m00 * R[0] + m01 * R[1] + m02 * R[2]);
    out[o + 4] = m10; out[o + 5] = m11; out[o + 6] = m12; out[o + 7] = py - (m10 * R[0] + m11 * R[1] + m12 * R[2]);
    out[o + 8] = m20; out[o + 9] = m21; out[o + 10] = m22; out[o + 11] = pz - (m20 * R[0] + m21 * R[1] + m22 * R[2]);
  }
  return out;
}
// the world position of bone b after the last fk (in the person's frame)
export function boneAt(b) { return [PW[b * 3], PW[b * 3 + 1], PW[b * 3 + 2]]; }

// Place the person's frame in the world: out = T(x, y, z) * Ry(yaw) * scale(sc) * local
export function compose(local, x, y, z, yaw, sc, out) {
  const c = Math.cos(yaw) * sc, s = Math.sin(yaw) * sc;
  for (let b = 0; b < NB; b++) {
    const o = b * 12;
    const a0 = local[o], a1 = local[o + 1], a2 = local[o + 2], a3 = local[o + 3];
    const b0 = local[o + 4], b1 = local[o + 5], b2 = local[o + 6], b3 = local[o + 7];
    const c0 = local[o + 8], c1 = local[o + 9], c2 = local[o + 10], c3 = local[o + 11];
    // Ry rows: [c 0 s], [0 sc 0], [-s 0 c]
    out[o] = c * a0 + s * c0; out[o + 1] = c * a1 + s * c1; out[o + 2] = c * a2 + s * c2; out[o + 3] = c * a3 + s * c3 + x;
    out[o + 4] = sc * b0; out[o + 5] = sc * b1; out[o + 6] = sc * b2; out[o + 7] = sc * b3 + y;
    out[o + 8] = -s * a0 + c * c0; out[o + 9] = -s * a1 + c * c1; out[o + 10] = -s * a2 + c * c2; out[o + 11] = -s * a3 + c * c3 + z;
  }
  return out;
}
