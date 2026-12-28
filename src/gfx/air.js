// Moving air and what hangs in it. One wind for the whole city (its way and strength, with gusts),
// and how hair answers to it: every lock on its own, the free end the most, never into the head.
import * as THREE from 'three';

// the wind outside, m/s in the world; a running phase that goes faster the harder it blows
// out: how much of it is felt where the player is, own: how much of the wind of one's own way (set
// by the game: 0 in a room, in a car, in a train)
export const AIR = { v: new THREE.Vector3(1.5, 0, 0.7), t: 0, out: 1, own: 1 };
const DIR = [0.9, 0.44];
// k: the weather's wind (0.3 calm .. 1.4 storm)
export function blow(dt, t, k) {
  // gusts: long ones with short ones on top, and lulls between them
  const g = 0.62 + 0.26 * Math.sin(t * 0.37 + Math.sin(t * 0.11) * 2) + 0.16 * Math.sin(t * 1.13 + 1.7) + 0.1 * Math.sin(t * 2.71 + 0.4), turn = 0.3 * Math.sin(t * 0.17) + 0.12 * Math.sin(t * 0.61);
  const s = (0.7 + 5.2 * k) * Math.max(0.1, g), c = Math.cos(turn), q = Math.sin(turn);
  AIR.v.set((DIR[0] * c - DIR[1] * q) * s, 0, (DIR[1] * c + DIR[0] * q) * s); AIR.t += dt * (0.55 + 0.11 * Math.min(12, s));
}
// code: how loose the point is (wear/loose.js); N: away from the head; air: how the air goes past, m/s; t: the phase
export const BLOW = /* glsl */`
vec3 hairBlow(float code, vec3 N, vec3 air, float t) {
  float s = length(air); if (s < 0.05 || code < 0.001) return vec3(0.0);
  float l = fract(code) * 0.5, h = floor(code), k = s / (s + 6.5);
  vec3 d = air / s; d -= N * min(0.0, dot(d, N));
  float a = sin(t * (5.1 + h * 0.63) + h * 2.4 - l * 15.0), b = sin(t * (10.7 + h) + h * 4.1 - l * 27.0);
  return (l / (1.0 + 2.6 * l)) * k * (d * (0.78 + 0.34 * a) + N * (0.1 + 0.17 * b) + cross(N, d) * 0.24 * (a * 0.6 + b * 0.4));
}`;
