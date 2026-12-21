// The fictional substances: what each one is, how it is carried and taken, and what it does to
// how the city looks, sounds and moves. Pure data: the effect stack (effects.js) blends the
// profiles, the perception layers (gfx/perception.js, audio/perception.js) and the player read
// the blended result, and the consumption code (player/subuse.js, player/gear.js) plays the
// animations named here. Nothing in this file names, or is modelled on, a real drug.
//
// A definition:
//   id, name, jp, cat         identifier, display name, a Japanese label, category
//   unit, desc                what one use is called, a line for the bag listing
//   item                      the prop (kind + colours) and how many uses a pack holds
//   use                       how it is taken: 'smoke' (the cigarette system, a dose per drag) or
//                             a consumption animation (pill, tab, caps, drops, gum) and its dose
//   time                      envelope in real seconds: delay before anything, rise (transition),
//                             sustain, fade; waves = slow swells during the sustain
//   fade                      'smooth' (eased all the way) or 'tail' (a long, slow last stretch)
//   visual / world / camera / audio / play   profile values at full strength (weight 1);
//                             the parameter table in effects.js says how each one combines
//   layers                    sound layers of its own while it is active (audio/perception.js)
//   stack                     priority (for averaged values), max (dose cap), tol (tolerance
//                             gained per dose), syn (extra intensity when overlapping another)
//   after                     an aftereffect started when this one begins to fade
//   msgs                      notes at onset, peak, fade and the end

export const CATS = {
  tobacco: { name: 'Tobacco', col: '#c8a070' },
  herbal: { name: 'Herbal', col: '#9ccf6a' },
  stimulant: { name: 'Stimulant', col: '#ff6a5a' },
  psychedelic: { name: 'Psychedelic', col: '#c88aff' },
  dissociative: { name: 'Dissociative', col: '#8ac8ff' },
  synesthetic: { name: 'Synesthetic', col: '#ffd86a' },
  after: { name: 'Aftereffect', col: '#8a8a96' },
};

export const SUBS = [
  {
    id: 'cig', name: 'Cigarette', jp: '煙草', cat: 'tobacco', unit: 'cigarette', hidden: true,
    desc: 'cigarettes and a lighter',
    use: { mode: 'smoke', drag: 0.1 },
    time: { delay: 0, rise: 6, sustain: 25, fade: 80 }, fade: 'smooth',
    visual: { sat: 0.04, contrast: 0.04, vignette: 0.03 },
    world: {}, camera: { sway: 0.03 }, audio: {},
    play: { stamina: 0.15 },
    stack: { priority: 0.3, max: 1, tol: 0.05 },
    msgs: {},
  },
  {
    id: 'ember', name: 'Ember cloves', jp: 'エンバー', cat: 'tobacco', unit: 'clove cigarette',
    desc: 'dark paper sticks that crackle as they burn; warm, sweet smoke',
    item: { kind: 'stick', paper: '#3a2418', band: '#c89a4a', ember: '#ff7a2a', uses: 4, price: 680 },
    use: { mode: 'smoke', drag: 0.13, crackle: true },
    time: { delay: 0, rise: 10, sustain: 60, fade: 150 }, fade: 'smooth',
    visual: { warm: 0.55, sat: 0.12, bloom: 0.25, bloomThr: -0.15, tint: '#ffc890', tintAmt: 0.12, vignette: 0.08, lightResp: 0.15 },
    world: { wHalo: 0.25, wNeon: 0.1, fogTint: '#c8a070', fogMul: 0.2 },
    camera: { fov: -1.5, sway: 0.15 },
    audio: { muffle: 0.12, reverb: 0.08, pitch: -0.01, amb: -0.1 },
    play: { speed: -0.03, stamina: 0.3, turn: -0.05 },
    stack: { priority: 0.6, max: 1.2, tol: 0.08 },
    msgs: { onset: 'A warm, spiced head rush.', end: 'The clove warmth has worn off.' },
  },
  {
    id: 'moss', name: 'Moss', jp: 'モス', cat: 'herbal', unit: 'roll',
    desc: 'loose rolls of something green and fragrant',
    item: { kind: 'roll', paper: '#f2ede0', band: '#8aa86a', ember: '#ff8a3a', uses: 2, price: 1800 },
    use: { mode: 'smoke', drag: 0.18 },
    time: { delay: 3, rise: 40, sustain: 200, fade: 260 }, fade: 'tail',
    visual: { sat: 0.28, warm: 0.3, contrast: -0.08, bloom: 0.45, bloomThr: -0.3, trails: 0.35, trailTime: 0.18, blur: 0.08, breathe: 0.25,
      lightResp: 0.25, vignette: 0.12, hueAmp: 0.08, hueRate: 0.05, tint: '#f0ffd8', tintAmt: 0.06 },
    world: { wHalo: 0.6, wNeon: 0.25, wPulse: 0.05, wRefl: 0.35 },
    camera: { camLag: 0.45, sway: 0.25, fov: 2, fovBreath: 0.8 },
    audio: { muffle: 0.18, reverb: 0.35, pitch: -0.03, delay: 0.12, delayTime: 0.42, delayFb: 0.3, width: 0.35, amb: -0.2, distance: 0.15 },
    play: { speed: -0.12, accel: -0.3, turn: -0.25, stamina: 0.4, hud: 0.15 },
    layers: ['pad'],
    stack: { priority: 1, max: 1.6, tol: 0.15, syn: { stardust: 0.45, lantern: 0.3, rainbell: 0.25 } },
    msgs: { onset: 'A slow warmth spreads behind your eyes.', peak: 'Everything is soft-edged and very interesting.', fade: 'The haze starts to lift.', end: 'Clear-headed again.' },
  },
  {
    id: 'spark', name: 'Spark', jp: 'スパーク', cat: 'stimulant', unit: 'tablet',
    desc: 'small red tablets in a foil strip',
    item: { kind: 'blister', foil: '#c8ccd4', pill: '#ff4a3a', uses: 4, price: 2400 },
    use: { mode: 'pill', dose: 1 },
    time: { delay: 15, rise: 35, sustain: 240, fade: 120 }, fade: 'smooth',
    visual: { contrast: 0.3, sharpen: 0.55, sat: 0.22, bright: 0.04, jitter: 0.35, ca: 0.0025, pulse: 0.35, vignette: -0.08 },
    world: { wNeon: 0.2, wPulse: 0.15 },
    camera: { fov: 5, shake: 0.25 },
    audio: { pitch: 0.05, thin: 0.15, delay: 0.14, delayTime: 0.11, delayFb: 0.15, drive: 0.12, amb: 0.25, heart: 0.6, heartRate: 2.0 },
    play: { speed: 0.16, accel: 0.35, turn: 0.3, stamina: -1, hud: 0.1 },
    layers: ['heart', 'whine'],
    after: { id: 'crash', dose: 1 },
    stack: { priority: 1.2, max: 1.4, tol: 0.35, syn: { mirror: 0.2 } },
    msgs: { onset: 'Your heart picks up. The night feels sharp.', peak: 'Everything is bright, fast and very clear.', fade: 'The edge is going off it.', end: 'Your pulse is back to normal.' },
  },
  {
    id: 'crash', name: 'Comedown', jp: '反動', cat: 'after', unit: '', hidden: true,
    time: { delay: 0, rise: 30, sustain: 120, fade: 150 }, fade: 'tail',
    visual: { sat: -0.35, contrast: -0.1, bright: -0.08, vignette: 0.2, blur: 0.1 },
    world: { wNeon: -0.25, fogMul: 0.3 },
    camera: { camLag: 0.2, fov: -2 },
    audio: { muffle: 0.25, amb: -0.3, pitch: -0.02 },
    play: { speed: -0.1, accel: -0.15, stamina: 1.2 },
    stack: { priority: 0.8, max: 1.2, tol: 0 },
    msgs: { onset: 'You feel drained. Your legs are heavy.', end: 'The heaviness passes.' },
  },
  {
    id: 'stardust', name: 'Stardust', jp: '星屑', cat: 'psychedelic', unit: 'tab',
    desc: 'a sheet of paper squares printed with tiny stars',
    item: { kind: 'tabs', paper: '#f4f0ff', ink: '#6a3ac8', uses: 4, price: 3000 },
    use: { mode: 'tab', dose: 1 },
    time: { delay: 30, rise: 90, sustain: 420, fade: 360, waves: [0.18, 45] }, fade: 'tail',
    visual: { sat: 0.55, hueAmp: 1.6, hueRate: 0.25, hueSpace: 0.9, fractal: 0.55, kaleido: 0.45, kSeg: 6, warp: 0.55, warpScale: 7,
      breathe: 0.6, trails: 0.6, trailTime: 0.35, edge: 0.35, lightResp: 0.8, prism: 0.45, ca: 0.004, bloom: 0.6, bloomThr: -0.35, contrast: 0.12 },
    world: { wHue: 0.85, wHueRate: 0.35, wNeon: 0.6, wHalo: 1.0, wBuild: 0.35, wBreath: 0.35, wPulse: 0.25, wRefl: 0.6, fogTint: '#8a60d0', fogMul: 0.15 },
    camera: { fovBreath: 3.5, fov: 4, sway: 0.35, roll: 0.25 },
    audio: { reverb: 0.6, delay: 0.3, delayTime: 0.375, delayFb: 0.45, pitch: 0.03, vibrato: 0.35, vibRate: 0.8, pan: 0.45, panRate: 0.12,
      width: 0.6, amb: -0.15, ambSwell: 0.5 },
    play: { speed: -0.04, turn: -0.1, hud: 0.7 },
    layers: ['shimmer'],
    stack: { priority: 3, max: 1.5, tol: 0.6, syn: { moss: 0.45, lantern: 0.35, rainbell: 0.4 } },
    msgs: { onset: 'The edges of the signs start to shimmer.', rise: 'Colours are coming loose from things.', peak: 'The city is breathing.', fade: 'Colours are settling back into place.', end: 'Everything looks ordinary again.' },
  },
  {
    id: 'lantern', name: 'Lantern caps', jp: '提灯茸', cat: 'psychedelic', unit: 'handful',
    desc: 'dried little caps in a paper pouch; they taste of earth',
    item: { kind: 'pouch', paper: '#c8a878', cap: '#b86a3a', uses: 2, price: 2800 },
    use: { mode: 'caps', dose: 1 },
    time: { delay: 45, rise: 100, sustain: 360, fade: 330, waves: [0.22, 60] }, fade: 'tail',
    visual: { hue: 0.35, hueAmp: 0.6, hueRate: 0.12, tint: '#b8ffcc', tintAmt: 0.18, cells: 0.6, drip: 0.55, ghost: 0.45, ghostOff: 0.012,
      warp: 0.35, warpScale: 4, breathe: 0.35, sat: 0.35, trails: 0.45, trailTime: 0.3, bloom: 0.4, contrast: -0.05, vignette: 0.15 },
    world: { wHue: 0.45, wHueRate: 0.12, wBuild: 0.55, wBreath: 0.5, wHalo: 0.6, wNeon: 0.2, fogTint: '#5a8a60', fogMul: 0.6 },
    camera: { sway: 0.5, roll: 0.4, camLag: 0.3, fov: -3, fovBreath: 2 },
    audio: { muffle: 0.35, distance: 0.5, reverb: 0.5, pitch: -0.06, vibrato: 0.2, vibRate: 0.4, amb: -0.35, ambSwell: 0.6, width: 0.4 },
    play: { speed: -0.1, accel: -0.2, turn: -0.2, stamina: 0.3, hud: 0.5 },
    layers: ['earth'],
    stack: { priority: 2.5, max: 1.5, tol: 0.5, syn: { stardust: 0.35, moss: 0.3 } },
    msgs: { onset: 'Your stomach turns over, then settles.', rise: 'Green creeps into the corners of everything.', peak: 'The walls are breathing slowly.', fade: 'The ground feels solid again.', end: 'The last of the green has drained away.' },
  },
  {
    id: 'mirror', name: 'Mirror drops', jp: '鏡の雫', cat: 'dissociative', unit: 'dose',
    desc: 'a tiny dropper bottle of something clear and bitter',
    item: { kind: 'vial', glass: '#bcd8f0', cap: '#2a2a34', uses: 3, price: 3200 },
    use: { mode: 'drops', dose: 1 },
    time: { delay: 20, rise: 50, sustain: 180, fade: 200 }, fade: 'smooth',
    visual: { sat: -0.45, ghost: 0.7, ghostOff: 0.02, tunnel: 0.55, blur: 0.15, swirl: 0.4, contrast: 0.15, tint: '#c8e0ff', tintAmt: 0.25,
      trails: 0.7, trailTime: 0.6, vignette: 0.2, bright: -0.05 },
    world: { wNeon: -0.15, wHalo: 0.3, fogTint: '#a0b8d0', fogMul: 1.2, wBreath: 0.15 },
    camera: { camLag: 0.75, fov: 7, roll: 0.3, sway: 0.3 },
    audio: { distance: 0.85, delay: 0.4, delayTime: 0.6, delayFb: 0.55, width: 0.9, pan: 0.3, panRate: 0.05, pitch: -0.1, reverb: 0.4, muffle: 0.25, amb: -0.5 },
    play: { speed: -0.18, accel: -0.4, turn: -0.4, inLag: 0.1, hud: 0.6 },
    layers: ['hollow'],
    stack: { priority: 2.2, max: 1.4, tol: 0.45, syn: { spark: 0.2, moss: 0.2 } },
    msgs: { onset: 'Your hands feel a long way away.', peak: 'You are watching yourself walk.', fade: 'You are slowly coming back into yourself.', end: 'You are all here again.' },
  },
  {
    id: 'rainbell', name: 'Rainbell', jp: '雨鈴', cat: 'synesthetic', unit: 'piece',
    desc: 'silver-wrapped gum that tastes like cold metal and rain',
    item: { kind: 'gum', wrap: '#d8e0ea', band: '#3a8ad8', uses: 5, price: 450 },
    use: { mode: 'gum', dose: 1 },
    time: { delay: 10, rise: 30, sustain: 180, fade: 120 }, fade: 'smooth',
    visual: { prism: 0.8, ca: 0.006, ripple: 0.6, pulse: 0.6, sat: 0.35, hueAmp: 0.5, hueRate: 0.6, lightResp: 0.6, moire: 0.25, edge: 0.15 },
    world: { wHue: 0.4, wHueRate: 0.8, wPulse: 0.4, wNeon: 0.3 },
    camera: { fovBreath: 1 },
    audio: { pitch: 0.06, tremolo: 0.35, tremRate: 6, width: 0.7, pan: 0.25, panRate: 0.4, reverb: 0.25, delay: 0.15, delayTime: 0.25 },
    play: { hud: 0.4, speed: 0.02 },
    layers: ['bells'], react: true,
    stack: { priority: 1.5, max: 1.3, tol: 0.25, syn: { stardust: 0.4, moss: 0.25 } },
    msgs: { onset: 'A taste like cold metal and rain.', peak: 'Every sound leaves a colour behind.', fade: 'Sounds are only sounds again, mostly.', end: 'The taste of rain is gone.' },
  },
];

export const SUB = Object.fromEntries(SUBS.map((d) => [d.id, d]));
// what can be carried in the bag (and bought), in the order the stash strip lists them
export const STASHABLE = SUBS.filter((d) => d.item);
// where they are sold: the counter of these venues
export const SOLD = {
  konbini: ['ember', 'rainbell'],
  vintage: ['moss', 'lantern'],
  bar: ['ember', 'moss'],
  club: ['spark', 'stardust', 'mirror', 'rainbell'],
};
// what the bag starts with
export const START_STASH = [['ember', 4], ['moss', 2], ['spark', 2], ['stardust', 2], ['lantern', 1], ['mirror', 2], ['rainbell', 5]];
// the envelope's total length
export const total = (d) => d.time.delay + d.time.rise + d.time.sustain + d.time.fade;
