// How a chapter of the story looks and sounds from the inside: profiles for the effect stack
// (src/subs/effects.js), blended in by the strength the script gives (@fx trip 0.5).
const P = (visual, world = {}, camera = {}, audio = {}, play = {}) => ({ visual, world, camera, audio, play, stack: { priority: 1 } });
export const FEEL = {
  // the morning after: everything doubled, too bright, a long way off
  trip: P({ sat: -0.18, hueAmp: 0.16, hueRate: 0.12, contrast: 0.08, blur: 0.3, ghost: 0.42, ghostOff: 0.013, breathe: 0.3, swirl: 0.1, tunnel: 0.24, trails: 0.5, trailTime: 0.3, bloom: 0.3, vignette: 0.26, ca: 0.006 }, { wHalo: 0.4 }, { fovBreath: 3, sway: 0.45, roll: 0.3, camLag: 0.3 }, { muffle: 0.55, reverb: 0.35, distance: 0.3, heart: 0.75, heartRate: 1.05, amb: -0.2 }, { speed: -0.12, accel: -0.2, stagger: 0.35, hud: 0.3 }),
  // in love: warm, a little brighter, lights with a halo
  love: P({ sat: 0.2, warm: 0.28, bright: 0.03, contrast: 0.03, bloom: 0.22 }, { wHalo: 0.3, wNeon: 0.12 }, {}, { reverb: 0.05 }),
  // the habit: too loud, too bright, nothing holds still; and the hours in which it is quiet
  need: P({ sat: -0.24, contrast: 0.08, bright: 0.02, warm: -0.1, vignette: 0.16, ca: 0.0016, jitter: 0.05, tunnel: 0.08 }, { wHalo: 0.1 }, { shake: 0.1, sway: 0.16 }, { thin: 0.24, amb: 0.42, heart: 0.18, heartRate: 1.3 }, { speed: -0.07 }),
  quiet: P({ sat: 0.12, warm: 0.16, bloom: 0.18, contrast: 0.02 }, { wHalo: 0.26, wNeon: 0.1 }, { sway: 0.06 }, { muffle: 0.16, reverb: 0.08, amb: -0.14 }),
  // the days without anything in them
  low: P({ sat: -0.42, contrast: -0.05, bright: -0.05, warm: -0.16, vignette: 0.14, grain: 0.02 }, { wNeon: -0.12 }, {}, { muffle: 0.22, amb: -0.3 }, { speed: -0.05 }),
  // cold turkey
  sick: P({ sat: -0.26, warm: -0.1, tint: '#c8d8b8', tintAmt: 0.22, blur: 0.14, ghost: 0.2, ghostOff: 0.008, breathe: 0.36, tunnel: 0.2, vignette: 0.24, jitter: 0.12 }, {}, { sway: 0.4, shake: 0.22, roll: 0.12 }, { muffle: 0.28, thin: 0.2, heart: 0.6, heartRate: 1.7 }, { speed: -0.15, stagger: 0.3 }),
  // the relapse: slow, warm, sinking
  down: P({ sat: -0.14, warm: 0.14, blur: 0.4, ghost: 0.34, ghostOff: 0.016, tunnel: 0.44, trails: 0.62, trailTime: 0.45, vignette: 0.36, breathe: 0.16 }, { wHalo: 0.5 }, { sway: 0.75, roll: 0.55, camLag: 0.55 }, { muffle: 0.62, reverb: 0.4, distance: 0.35, pitch: -0.08, heart: 0.5, heartRate: 0.85 }, { speed: -0.22, accel: -0.4, turn: -0.2, stagger: 0.7, hud: 0.4 }),
  // when it is about somebody's life
  fear: P({ sat: -0.2, contrast: 0.12, tunnel: 0.26, vignette: 0.24, ca: 0.003 }, {}, { shake: 0.12, fovBreath: 1.4 }, { muffle: 0.2, heart: 0.95, heartRate: 2.1 }, { speed: 0.06, stamina: 1 }),
};
