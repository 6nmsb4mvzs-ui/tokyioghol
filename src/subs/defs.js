// The drugs: what each one is, how it is carried and taken, and what it does to how the city
// looks, sounds and moves. Pure data: the effect stack (effects.js) blends the profiles, the
// perception layers (gfx/perception.js, audio/perception.js) and the player read the blended
// result, and the consumption code (player/subuse.js, player/gear.js) plays the animations
// named here. Each one is modelled on the real drug: its usual way of being taken, its onset,
// peak and duration (on a clock of its own: a real minute stands for an hour, so `time` below is
// in minutes of the real thing), and the character of its effects, turned into the game's visual, audio and
// movement parameters. Doses are abstract (a drag, a tab, a pill, a bump), never amounts.
//
// A definition:
//   id, name, jp, cat         identifier, display name, a Japanese label, category
//   unit, desc                what one use is called, a line for the bag listing
//   item                      the prop (kind + colours) and how many uses a pack holds
//   use                       how it is taken: 'smoke' (the cigarette system, a dose per drag) or
//                             a consumption animation (pill, bagpill, tab, caps, bump, gum)
//   time                      envelope in seconds (= minutes of the real thing): delay before anything,
//                             rise (transition), sustain, fade; waves = slow swells in the sustain
//   fade                      'smooth' (eased all the way) or 'tail' (a long, slow last stretch)
//   visual / world / camera / audio / play   profile values at full strength (weight 1);
//                             the parameter table in effects.js says how each one combines
//   layers                    sound layers of its own while it is active (audio/perception.js)
//   stack                     priority (for averaged values), max (dose cap), tol (tolerance
//                             gained per dose), cross (tolerance shared with another),
//                             syn (extra intensity when overlapping another)
//   after                     an aftereffect started when this one begins to fade
//   msgs                      notes at onset, peak, fade and the end

export const CATS = {
  tobacco: { name: 'Tobacco', col: '#c8a070' },
  cannabis: { name: 'Cannabis', col: '#9ccf6a' },
  stimulant: { name: 'Stimulant', col: '#ff6a5a' },
  empathogen: { name: 'Empathogen', col: '#ff8ad0' },
  psychedelic: { name: 'Psychedelic', col: '#c88aff' },
  dissociative: { name: 'Dissociative', col: '#8ac8ff' },
  alcohol: { name: 'Alcohol', col: '#ffcf6a' },
  after: { name: 'Aftereffect', col: '#8a8a96' },
};

export const SUBS = [
  // ---- tobacco: a short nicotine lift per drag; nothing much to see
  {
    id: 'cig', name: 'Cigarette', jp: '煙草', cat: 'tobacco', unit: 'cigarette', hidden: true,
    desc: 'cigarettes and a lighter',
    use: { mode: 'smoke', drag: 0.1 },
    time: { delay: 0, rise: 5, sustain: 10, fade: 30 }, fade: 'smooth',
    visual: { sat: 0.03, contrast: 0.03, vignette: 0.04 },
    world: {}, camera: { sway: 0.04 }, audio: {},
    play: { stamina: 0.15 },
    stack: { priority: 0.3, max: 1, tol: 0.05, cross: { kretek: 1, nicgum: 1 } },
    msgs: {},
  },
  {
    // clove cigarettes: named for the crackle the cloves make as they burn; strong in nicotine
    id: 'kretek', name: 'Kretek', jp: 'クレテック', cat: 'tobacco', unit: 'clove cigarette',
    desc: 'clove cigarettes; sweet, spiced smoke that crackles as it burns',
    item: { kind: 'stick', paper: '#3a2418', band: '#c89a4a', ember: '#ff7a2a', uses: 4, price: 700 },
    use: { mode: 'smoke', drag: 0.14, crackle: true },
    time: { delay: 0, rise: 5, sustain: 12, fade: 35 }, fade: 'smooth',
    visual: { warm: 0.12, sat: 0.04, vignette: 0.08, blur: 0.02 },
    world: {},
    camera: { sway: 0.1 },
    audio: { muffle: 0.04 },
    play: { stamina: 0.25 },
    stack: { priority: 0.5, max: 1.2, tol: 0.08, cross: { cig: 1, nicgum: 1 } },
    msgs: { onset: 'A sweet clove taste on your lips and a light-headed nicotine rush.', end: 'The nicotine buzz has faded.' },
  },
  {
    // nicotine gum: absorbed slowly through the mouth; a mild, late, short lift
    id: 'nicgum', name: 'Nicotine gum', jp: 'ニコチンガム', cat: 'tobacco', unit: 'piece',
    desc: 'mint nicotine gum; peppery once you chew it',
    item: { kind: 'gum', wrap: '#e8ecef', band: '#3aa86a', uses: 6, price: 1500 },
    use: { mode: 'gum', dose: 1 },
    time: { delay: 3, rise: 15, sustain: 20, fade: 30 }, fade: 'smooth',
    visual: { contrast: 0.03, sat: 0.02, vignette: 0.02 },
    world: {}, camera: { sway: 0.02 }, audio: {},
    play: { stamina: 0.05 },
    stack: { priority: 0.3, max: 1, tol: 0.1, cross: { cig: 1, kretek: 1 } },
    msgs: { onset: 'A peppery tingle in your mouth, then a mild nicotine buzz.', end: 'The nicotine has worn off.' },
  },
  // ---- cannabis: smoked, comes on within minutes, lasts two to three hours
  {
    id: 'joint', name: 'Joint', jp: '大麻', cat: 'cannabis', unit: 'joint',
    desc: 'two pre-rolled joints of cannabis',
    item: { kind: 'roll', paper: '#f2ede0', band: '#d8c8a0', ember: '#ff8a3a', uses: 2, price: 3000 },
    use: { mode: 'smoke', drag: 0.2 },
    time: { delay: 2, rise: 15, sustain: 60, fade: 110 }, fade: 'tail',
    visual: { sat: 0.18, warm: 0.15, contrast: -0.04, bloom: 0.2, bloomThr: -0.1, trails: 0.12, trailTime: 0.12, blur: 0.04, breathe: 0.08,
      lightResp: 0.15, vignette: 0.1 },
    world: { wHalo: 0.35, wNeon: 0.15, wRefl: 0.2 },
    camera: { camLag: 0.35, sway: 0.15, fovBreath: 0.4 },
    audio: { reverb: 0.25, width: 0.3, muffle: 0.06, pitch: -0.015, delay: 0.06, delayTime: 0.4, delayFb: 0.25, amb: -0.1, ambSwell: 0.25 },
    play: { speed: -0.08, accel: -0.2, turn: -0.15, stamina: 0.25, hud: 0.1 },
    stack: { priority: 1, max: 1.5, tol: 0.12, syn: { lsd: 0.4, mushrooms: 0.35, mdma: 0.2, ketamine: 0.2 } },
    msgs: { onset: 'A relaxed warmth settles in behind your eyes.', peak: 'Everything is slow, funny and very interesting. You are starving.', fade: 'The high is starting to lift.', end: 'Clear-headed again.' },
  },
  // ---- stimulants: a racing heart, speed and focus, then a comedown
  {
    id: 'amphetamine', name: 'Amphetamine', jp: 'アンフェタミン', cat: 'stimulant', unit: 'tablet',
    desc: 'amphetamine tablets in a pharmacy foil strip',
    item: { kind: 'blister', foil: '#c8ccd4', pill: '#f0a040', uses: 4, price: 4000 },
    use: { mode: 'pill', dose: 1 },
    time: { delay: 25, rise: 40, sustain: 180, fade: 120 }, fade: 'smooth',
    visual: { contrast: 0.15, sharpen: 0.35, sat: 0.1, jitter: 0.06, pulse: 0.12, vignette: -0.05, bloom: 0.1 },
    world: { wNeon: 0.12 },
    camera: { fov: 2.5, shake: 0.08 },
    audio: { thin: 0.08, drive: 0.05, amb: 0.15, heart: 0.35, heartRate: 1.7, pitch: 0.02 },
    play: { speed: 0.1, accel: 0.25, turn: 0.2, stamina: -0.8, hud: 0.05 },
    layers: ['heart'],
    after: { id: 'crash', dose: 0.8 },
    stack: { priority: 1.1, max: 1.4, tol: 0.3, cross: { cocaine: 0.5 }, syn: { mdma: 0.2 } },
    msgs: { onset: 'Your heart picks up and your thoughts get very clear.', peak: 'Focused, restless and wide awake. You could walk all night.', fade: 'The edge is going off it. Your jaw aches.', end: 'Your pulse is back to normal.' },
  },
  {
    // snorted: on in a couple of minutes, gone within the hour, and wanting more
    id: 'cocaine', name: 'Cocaine', jp: 'コカイン', cat: 'stimulant', unit: 'bump',
    desc: 'a small screw-top vial of white powder',
    item: { kind: 'bullet', glass: '#dde6ee', powder: '#f6f6f2', cap: '#1c1c1e', uses: 5, price: 15000 },
    use: { mode: 'bump', dose: 1 },
    time: { delay: 2, rise: 5, sustain: 22, fade: 35 }, fade: 'smooth',
    visual: { contrast: 0.28, sharpen: 0.45, sat: 0.25, bright: 0.05, jitter: 0.12, ca: 0.002, pulse: 0.3, bloom: 0.15, vignette: -0.06 },
    world: { wNeon: 0.25, wPulse: 0.1 },
    camera: { fov: 4, shake: 0.15 },
    audio: { thin: 0.12, drive: 0.1, delay: 0.08, delayTime: 0.09, delayFb: 0.1, amb: 0.3, heart: 0.7, heartRate: 2.1, pitch: 0.04 },
    play: { speed: 0.18, accel: 0.4, turn: 0.3, stamina: -1, hud: 0.1 },
    layers: ['heart', 'whine'],
    after: { id: 'crash', dose: 1 },
    stack: { priority: 1.3, max: 1.5, tol: 0.45, cross: { amphetamine: 0.5 }, syn: { amphetamine: 0.15, mdma: 0.15 } },
    msgs: { onset: 'A numb nose and throat, then a rush of confidence. Your heart is pounding.', peak: 'Everything is bright and fast and you feel unstoppable.', fade: 'It is already slipping away. You want more.', end: 'The rush is gone and you feel flat.' },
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
    msgs: { onset: 'You feel drained, low and irritable. Your legs are heavy.', end: 'The heaviness passes.' },
  },
  // ---- an empathogen: warmth, lights and music, a clenched jaw, a comedown later
  {
    id: 'mdma', name: 'MDMA', jp: 'エクスタシー', cat: 'empathogen', unit: 'pill',
    desc: 'a small zip bag of pressed ecstasy pills',
    item: { kind: 'baggie', bag: '#e8f0f4', zip: '#d83a3a', pill: '#8ad0ff', uses: 2, price: 5000 },
    use: { mode: 'bagpill', dose: 1 },
    time: { delay: 35, rise: 30, sustain: 130, fade: 90 }, fade: 'smooth',
    visual: { sat: 0.4, warm: 0.2, bright: 0.04, bloom: 0.35, bloomThr: -0.2, lightResp: 0.45, pulse: 0.45, jitter: 0.1, ghost: 0.12, ghostOff: 0.004,
      hueAmp: 0.15, contrast: 0.08 },
    world: { wNeon: 0.45, wHalo: 0.6, wPulse: 0.45, wRefl: 0.3 },
    camera: { fovBreath: 0.6, sway: 0.1 },
    audio: { width: 0.6, reverb: 0.2, ambSwell: 0.3, amb: 0.1, heart: 0.25, heartRate: 1.6 },
    play: { speed: 0.05, accel: 0.1, stamina: -0.5, jaw: 0.8, hud: 0.2 },
    layers: ['heart'], react: true,
    after: { id: 'crash', dose: 0.7 },
    stack: { priority: 1.6, max: 1.4, tol: 0.7, syn: { lsd: 0.45, mushrooms: 0.3, joint: 0.2, ketamine: 0.2 } },
    msgs: { onset: 'A tingling rush comes up through you. Your jaw tightens.', rise: 'A wave of warmth. The lights look incredible.', peak: 'The music is inside you and everyone looks friendly.', fade: 'The glow is softening. You are very thirsty.', end: 'It has worn off and you feel a little empty.' },
  },
  // ---- psychedelics: a slow onset, hours of altered perception, a long tail
  {
    id: 'lsd', name: 'LSD', jp: 'LSD', cat: 'psychedelic', unit: 'tab',
    desc: 'a strip of blotter paper tabs printed with stars',
    item: { kind: 'tabs', paper: '#f4f0ff', ink: '#6a3ac8', uses: 4, price: 4000 },
    use: { mode: 'tab', dose: 1 },
    time: { delay: 35, rise: 60, sustain: 270, fade: 240, waves: [0.15, 50] }, fade: 'tail',
    visual: { sat: 0.5, hueAmp: 1.1, hueRate: 0.2, hueSpace: 0.8, fractal: 0.4, kaleido: 0.15, kSeg: 6, warp: 0.45, warpScale: 7,
      breathe: 0.6, trails: 0.6, trailTime: 0.35, edge: 0.25, lightResp: 0.6, prism: 0.3, ca: 0.003, bloom: 0.4, bloomThr: -0.25, contrast: 0.2 },
    world: { wHue: 0.75, wHueRate: 0.3, wNeon: 0.55, wHalo: 0.9, wBuild: 0.35, wBreath: 0.35, wPulse: 0.2, wRefl: 0.6, fogTint: '#8a60d0', fogMul: 0.15 },
    camera: { fovBreath: 2.5, fov: 3, sway: 0.25, roll: 0.15 },
    audio: { reverb: 0.55, delay: 0.25, delayTime: 0.375, delayFb: 0.4, pitch: 0.03, vibrato: 0.3, vibRate: 0.8, pan: 0.4, panRate: 0.12,
      width: 0.6, amb: -0.15, ambSwell: 0.5 },
    play: { speed: -0.04, turn: -0.1, hud: 0.6 },
    layers: ['shimmer'],
    stack: { priority: 3, max: 1.5, tol: 0.8, cross: { mushrooms: 0.8 }, syn: { joint: 0.4, mushrooms: 0.35, mdma: 0.45 } },
    msgs: { onset: 'A tingle in your stomach. The edges of the signs start to shimmer.', rise: 'Colours are coming loose from things.', peak: 'The city is breathing. Time has stopped making sense.', fade: 'Colours are settling back into place, slowly.', end: 'Everything looks ordinary again.' },
  },
  {
    id: 'mushrooms', name: 'Magic mushrooms', jp: 'マジックマッシュルーム', cat: 'psychedelic', unit: 'handful',
    desc: 'dried psilocybin mushrooms in a paper pouch; they taste of earth',
    item: { kind: 'pouch', paper: '#c8a878', cap: '#8a6a4a', uses: 2, price: 5000 },
    use: { mode: 'caps', dose: 1 },
    time: { delay: 25, rise: 35, sustain: 130, fade: 130, waves: [0.2, 40] }, fade: 'tail',
    visual: { hue: 0.12, hueAmp: 0.5, hueRate: 0.12, tint: '#d8ffd0', tintAmt: 0.08, cells: 0.5, drip: 0.4, ghost: 0.3, ghostOff: 0.01,
      warp: 0.35, warpScale: 4, breathe: 0.45, sat: 0.4, trails: 0.4, trailTime: 0.3, bloom: 0.3, contrast: -0.03, vignette: 0.12 },
    world: { wHue: 0.35, wHueRate: 0.12, wBuild: 0.5, wBreath: 0.5, wHalo: 0.5, wNeon: 0.2, fogTint: '#7a9a70', fogMul: 0.4 },
    camera: { sway: 0.4, roll: 0.3, camLag: 0.25, fov: -2, fovBreath: 1.8 },
    audio: { muffle: 0.3, distance: 0.45, reverb: 0.5, pitch: -0.05, vibrato: 0.2, vibRate: 0.4, amb: -0.3, ambSwell: 0.6, width: 0.4 },
    play: { speed: -0.1, accel: -0.2, turn: -0.2, stamina: 0.3, hud: 0.5 },
    layers: ['earth'],
    stack: { priority: 2.5, max: 1.5, tol: 0.8, cross: { lsd: 0.8 }, syn: { lsd: 0.35, joint: 0.3, mdma: 0.3 } },
    msgs: { onset: 'Your stomach turns over, then settles. You keep yawning.', rise: 'Patterns creep across the pavement.', peak: 'The walls are breathing slowly. Everything feels connected.', fade: 'The ground feels solid again.', end: 'The last of it has drained away.' },
  },
  // ---- a dissociative: snorted, quick and short; numb, detached, unsteady
  {
    id: 'ketamine', name: 'Ketamine', jp: 'ケタミン', cat: 'dissociative', unit: 'bump',
    desc: 'a small amber vial of crystalline powder',
    item: { kind: 'bullet', glass: '#a86a2a', powder: '#efede4', cap: '#e8e8ea', uses: 5, price: 8000 },
    use: { mode: 'bump', dose: 1 },
    time: { delay: 3, rise: 7, sustain: 25, fade: 40 }, fade: 'smooth',
    visual: { sat: -0.45, ghost: 0.7, ghostOff: 0.02, tunnel: 0.55, blur: 0.15, swirl: 0.4, contrast: 0.15, tint: '#c8e0ff', tintAmt: 0.25,
      trails: 0.7, trailTime: 0.6, vignette: 0.2, bright: -0.05 },
    world: { wNeon: -0.15, wHalo: 0.3, fogTint: '#a0b8d0', fogMul: 1.2, wBreath: 0.15 },
    camera: { camLag: 0.75, fov: 7, roll: 0.3, sway: 0.3 },
    audio: { distance: 0.85, delay: 0.4, delayTime: 0.6, delayFb: 0.55, width: 0.9, pan: 0.3, panRate: 0.05, pitch: -0.1, reverb: 0.4, muffle: 0.25, amb: -0.5 },
    play: { speed: -0.18, accel: -0.4, turn: -0.4, inLag: 0.1, hud: 0.6 },
    layers: ['hollow'],
    stack: { priority: 2.2, max: 1.6, tol: 0.4, syn: { mdma: 0.2, joint: 0.2 } },
    msgs: { onset: 'Your feet feel a long way away. Everything has gone numb and floaty.', peak: 'You are watching yourself walk from somewhere behind your head.', fade: 'You are slowly coming back into your body.', end: 'You are all here again.' },
  },
  // ---- drinks (bought at a bar or a table, shop/order.js): a dose with every sip, as strong as the
  // glass is; one warms, a few of them sway the street
  {
    id: 'alcohol', name: 'Alcohol', jp: 'アルコール', cat: 'alcohol', unit: 'drink', hidden: true,
    desc: 'whatever was in the glass',
    use: { mode: 'drink', dose: 1 },
    time: { delay: 2, rise: 16, sustain: 95, fade: 150, waves: [0.12, 22] }, fade: 'tail',
    visual: { warm: 0.16, sat: 0.1, bright: 0.015, blur: 0.07, ghost: 0.13, ghostOff: 0.009, trails: 0.2, trailTime: 0.18, bloom: 0.16, lightResp: 0.12, vignette: 0.09, breathe: 0.05 },
    world: { wNeon: 0.12, wHalo: 0.22 },
    camera: { sway: 0.26, roll: 0.2, camLag: 0.16, fovBreath: 0.8 },
    audio: { muffle: 0.12, reverb: 0.09, amb: 0.1, width: 0.12, pitch: -0.008 },
    play: { speed: -0.035, accel: -0.13, turn: -0.12, inLag: 0.018, stamina: -0.08, stagger: 0.3, hud: 0.12 },
    stack: { priority: 1, max: 3.2, tol: 0.03, syn: { joint: 0.3, ketamine: 0.3 } },
    msgs: { onset: 'It is warm in your chest and everybody here is lovely.', peak: 'The room has a slight lean to it. You are the one standing straight, of course.', fade: 'The edges of things are coming back.', end: 'Sober again, and a little thirsty.' },
  },
];

export const SUB = Object.fromEntries(SUBS.map((d) => [d.id, d]));
// what can be carried in the bag (and bought), in the order the stash strip lists them
export const STASHABLE = SUBS.filter((d) => d.item);
// where they are sold: the counter of these venues
export const SOLD = {
  konbini: ['kretek', 'nicgum'],
  vintage: ['joint', 'mushrooms'],
  bar: ['kretek', 'joint', 'amphetamine'],
  club: ['mdma', 'cocaine', 'ketamine', 'lsd'],
};
// what the bag starts with
export const START_STASH = [['kretek', 4], ['nicgum', 6], ['joint', 2], ['amphetamine', 2], ['cocaine', 3], ['mdma', 2], ['lsd', 2], ['mushrooms', 1], ['ketamine', 3]];
// the envelope's total length
export const total = (d) => d.time.delay + d.time.rise + d.time.sustain + d.time.fade;
