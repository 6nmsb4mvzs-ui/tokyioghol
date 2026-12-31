// Tokyo Nights — bootstrap, loading, game loop.
import * as THREE from 'three';
import { buildTextureArrays } from './gfx/textures.js';
import { buildSignAtlas, SIGNS } from './gfx/signs.js';
import { buildDetailTexture } from './gfx/weathering.js';
import { buildDecalAtlas } from './gfx/decals.js';
import { U, updateWindowKinds } from './gfx/materials.js';
import { AIR } from './gfx/air.js';
import { generateLayout } from './world/layout.js';
import { FIELD } from './world/geo.js';
import { Collision } from './world/collision.js';
import { Flora } from './world/flora/flora.js';
import { World } from './world/world.js';
import { LAYER_VIEW } from './world/visibility.js';
import { buildWater } from './gfx/water.js';
import { buildScreens } from './gfx/screens.js';
import { Sky, TimeOfDay, Lighting } from './gfx/sky.js';
import { CityLight, LIGHT, COVER } from './gfx/citylight.js';
import { Climate, yearDay, sunHours } from './world/climate.js';
import { SEASONS, seasonOf, groundOf } from './world/flora/season.js';
import { Weather } from './gfx/weather.js';
import { Renderer } from './gfx/render.js';
import { Pace } from './gfx/pace.js';
import { WORK } from './core/work.js';
import { Player, Input } from './player/player.js';
import { SignalLamps } from './world/signals.js';
import { HUD } from './ui/hud.js';
import { Phone } from './ui/phone.js';
import { StartScreen } from './ui/start.js';
import { CityFilm } from './ui/film.js';
import { Story } from './story/engine.js';
import { StreetTalk } from './story/street.js';
import { Wheels } from './ui/wheel.js';
import { LiftPanel } from './ui/lift.js';
import { RailMenu } from './ui/rail.js';
import { Market } from './shop/resell.js';
import { setDay } from './shop/stock.js';
import { Wardrobe } from './shop/wardrobe.js';
import { InkMap } from './wear/inkmap.js';
import { Checkout } from './shop/checkout.js';
import { Choice } from './ui/choice.js';
import { CarMenu } from './ui/carmenu.js';
import { Bag } from './shop/bag.js';
import { Updater } from './ui/updater.js';
import { Audio } from './audio/audio.js';
import { Interiors } from './world/interiors/manager.js';
import { Metro } from './world/metro/system.js';
import { Transit } from './world/transit/system.js';
import { Traffic } from './world/traffic/system.js';
import { Cycles } from './world/cycles.js';
import { Wildlife } from './world/wildlife/system.js';
import { FUR, FURS } from './world/wildlife/herd.js';
import { ParkAnimals } from './world/park/animals.js';
import { Closet } from './world/npc/closet.js';
import { People } from './world/npc/system.js';
import { ParkLife } from './world/park/events.js';
import { ChessTable } from './chess/table.js';
import { Street } from './world/street.js';
import { Substances } from './subs/system.js';
import { Keep } from './subs/keep.js';
import { Perception } from './gfx/perception.js';
import { smoothstep } from './core/rng.js';

const $ = (id) => document.getElementById(id);
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
// by lamplight people are not lit by the blue of the evening outside: same brightness, another colour
const _lamp = new THREE.Color();
function lampHue(h, k) { for (const c of [h.color, h.groundColor]) { const l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; c.lerp(_lamp.setRGB(1.13 * l, 0.98 * l, 0.83 * l), 0.85 * k); } }
const PRESETS = {
  low:    { scale: 0.6, shadows: false, reflections: false, bloom: true, lights: 4, draw: 170 },
  medium: { scale: 0.75, shadows: true, reflections: true, bloom: true, lights: 6, draw: 210 },
  high:   { scale: 0.85, shadows: true, reflections: true, bloom: true, lights: 10, draw: 240 },
  ultra:  { scale: 1.0, shadows: true, reflections: true, bloom: true, lights: 12, draw: 290 },
};
const DEFAULTS = { preset: 'high', ...PRESETS.high, fov: 62, sens: 1, invertY: false, volume: 0.8, timeSpeed: 1, showFps: false, autoScale: true };

class Game {
  constructor() {
    this.paused = false;
    this.pace = new Pace(); this.own = 0;
    this.started = false;
    this.settings = { ...DEFAULTS, ...this.loadJSON('tokyo.settings', {}) };
  }
  loadJSON(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  saveSettings() { try { localStorage.setItem('tokyo.settings', JSON.stringify(this.settings)); } catch (e) { /* ignore */ } }

  progress(frac, text) {
    $('load-bar').style.width = Math.round(frac * 100) + '%';
    if (text) $('load-text').textContent = text;
    if (this.closet) this.closet.upload(8);
    return new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  }

  async init() {
    const P = (a, b, t) => (f) => this.progress(a + (b - a) * f, t);
    await this.progress(0.01, 'Waking up the city…');
    const canvas = $('game');
    this.rnd = new Renderer(canvas);
    const r = this.rnd.r;
    if (!r.capabilities.isWebGL2) throw new Error('WebGL 2 is required');
    // the graphics card was reset (sleep, a driver update): what it held is gone for good, so
    // the game saves and starts afresh, back at the same place
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); try { this.saveState(); } catch { /* nothing to save yet */ } setTimeout(() => location.reload(), 600); });
    // the clothes, faces and bodies of the people: made in workers while the city is built
    this.closet = new Closet(r, { cap: 200, ...({ ultra: { size: 512, share: 1.1 }, high: { size: 512, share: 0.85 }, medium: { size: 256, share: 0.85 }, low: { size: 256, share: 0.6 } }[this.settings.preset] || { size: 512, share: 0.85 }) });
    this.closet.start();
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x101420, 0.0015);
    this.camera = new THREE.PerspectiveCamera(this.settings.fov, innerWidth / innerHeight, 0.3, 5600);
    // managed city meshes are drawn through the visibility layers (see world/visibility.js)
    this.camera.layers.enable(LAYER_VIEW);
    await this.progress(0.03, 'Painting textures…');
    const tex = await buildTextureArrays(r, P(0.03, 0.18, 'Painting textures…'));
    this.tex = tex;
    U.uAlbedoArr.value = tex.albedo;
    U.uEmissiveArr.value = tex.emissive;
    updateWindowKinds();
    U.uDetail.value = buildDetailTexture();
    await this.progress(0.18, 'Planning streets…');
    this.city = generateLayout(1337);
    // footbridges, subway entrances, train services and bus routes (the stops have name boards)
    World.plan(this.city);
    await this.progress(0.2, 'Writing signs…');
    const atlas = await buildSignAtlas(r, P(0.2, 0.3, 'Writing signs…'), this.city.transit, this.city.parks);
    this.atlas = atlas.texture;
    this.signs = SIGNS;
    this.decals = buildDecalAtlas(r);
    // geography cut texture (water, shore, curved roads, street-grid coverage) for the city shader
    const geo = this.city.geo;
    const ctex = new THREE.DataTexture(geo.tex, FIELD.nx, FIELD.nz, THREE.RGBAFormat, THREE.UnsignedByteType);
    ctex.magFilter = THREE.LinearFilter; ctex.minFilter = THREE.LinearFilter; ctex.needsUpdate = true;
    U.uCutTex.value = ctex;
    U.uCutRect.value.set(FIELD.x0, FIELD.z0, FIELD.nx * FIELD.cs, FIELD.nz * FIELD.cs);
    await this.progress(0.36, 'Raising buildings…');
    this.collision = new Collision(this.city);
    this.world = new World(this.city, this.scene, this.collision, this.atlas, this.decals);
    this.world.renderer = this.rnd.r;
    this.flora = this.world.flora = new Flora(this.scene);
    await this.world.buildStatic(P(0.36, 0.86, 'Raising buildings…'));
    await this.progress(0.87, 'Filling the river…');
    this.water = buildWater(this.city, this.scene);
    this.screens = buildScreens(this.city, this.scene, this.atlas);
    this.sky = new Sky(this.scene);
    this.tod = new TimeOfDay();
    this.lighting = new Lighting(this.scene); this.around = new CityLight(this.rnd.r, this.city, this.world); this.around.flora = this.flora;
    // the sun's shadow map draws layer 0 plus the meshes the visibility system marks as casters
    this.lighting.shadows.quality(this.settings.preset);
    this.weather = new Weather(this.scene);
    this.input = new Input(canvas);
    // what the player owns and wears (its own save)
    this.wardrobe = new Wardrobe();
    this.market = new Market(this);
    this.player = new Player(this.scene, this.collision, this.input, this.wardrobe.outfit(), this.wardrobe);
    { const F = this.player.char.fig, K = (this.player.char.ink = new InkMap(this.rnd.r, F)); K.bake(this.wardrobe.ink); K.rest(); }
    this.signals = new SignalLamps(this.scene);
    await this.progress(0.9, 'Switching on the signals…');
    this.signalTime = 0;
    this.rnd.init(this.scene, this.camera);
    // the drugs' perception layer: grade-pass effects, world uniforms, camera, fog, bloom,
    // applied around each frame's render and put back after it
    this.perc = new Perception(this.rnd, this.camera, this.scene);
    this.hud = new HUD(this);
    this.wheel = new Wheels(this);
    this.bagUse = new Bag(this);
    this.lift = new LiftPanel(this);
    // the clothes shops: the menu of a rail (and of the wardrobe), and paying at the till
    this.rail = new RailMenu(this);
    this.checkout = new Checkout(this);
    this.choice = new Choice(this);
    this.carMenu = new CarMenu(this);
    this.hud.renderMap(this.city);
    this.updater = new Updater(this.hud);
    this.audio = new Audio();
    // explorable venues: planned with the city, built lazily near the player
    this.interiors = new Interiors(this);
    // trains and buses running their routes (the player can ride them)
    this.transit = new Transit(this);
    // the stations, stairs and tunnels of the underground
    this.metro = new Metro(this);
    // road traffic, and the cars parked at the kerb the player can drive
    this.traffic = new Traffic(this);
    this.cycles = new Cycles(this);
    // stray cats, dogs and city birds, living where they are found (nothing to do with them)
    this.wildlife = new Wildlife(this);
    // the people of the city: walking its pavements, browsing, sitting, crossing, in groups
    this.people = new People(this);
    this.parkLife = new ParkLife(this);
    this.chess = new ChessTable(this);
    this.parkAnimals = new ParkAnimals(this);
    // benches, ledges, walls, railings, vending machines and bins the player can use
    this.street = new Street(this);
    this.player.people = this.people;
    // the drugs taken from the bag: the effect stack and its blended parameters
    this.subs = new Substances(this);
    this.keep = new Keep(this);
    // the story, the phone it comes over, and the screen one starts from
    this.story = new Story(this); this.talk = new StreetTalk(this);
    this.phone = this.story.phone = new Phone(this);
    this.title = new StartScreen(this); this.film = new CityFilm(this);
    this.pmrem = new THREE.PMREMGenerator(r);
    this.envScene = new THREE.Scene();
    this.envSky = new Sky(this.envScene);
    this.envSky.mesh.material = this.sky.mesh.material;
    // the sky is captured into one reused cube target and prefiltered into one reused PMREM
    // target: refreshing the reflections never allocates GPU memory mid-game
    this.envCubeRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: false });
    this.envCubeCam = new THREE.CubeCamera(1, 6000, this.envCubeRT);
    this.envKey = null;
    // restore the last session
    const st = this.loadJSON('tokyo.state', null);
    this.cycles.prepare(st && st.bikes); this.keep.read();
    this.player.safeSpot = (x, z) => this.safeSpot(x, z);
    // saved inside a venue: back in the same room (checked against the venue's box)
    const sv = st && st.venue !== null && st.venue !== undefined ? this.interiors.resolve(st.venue) : null;
    const inBox = sv && isFinite(st.y) && st.x > sv.box.x0 && st.x < sv.box.x1 && st.z > sv.box.z0 && st.z < sv.box.z1 && st.y > sv.box.y0 - 0.3 && st.y < sv.box.y1;
    if (inBox) {
      this.restoreIn = { v: sv, x: st.x, y: st.y, z: st.z };
      this.player.teleport(st.x, st.z); this.restoreSky(st);
    } else if (st && isFinite(st.x) && isFinite(st.z)) {
      const sp = this.safeSpot(st.x, st.z);
      this.player.teleport(sp.x, sp.z); this.restoreSky(st);
    } else {
      const sp = this.safeSpot(-592, 228);
      this.weather.follow(this.tod, true);
      this.player.teleport(sp.x, sp.z); this.player.yaw = Math.PI * 0.25; this.player.pitch = -0.22; this.player.dist = 6;
    }
    this.applySettings();
    await this.progress(0.93, 'Lighting lanterns…');
    this.world.loadAround(this.player.pos.x, this.player.pos.z);
    this.player.teleport(this.player.pos.x, this.player.pos.z);
    // the player's car where it was left (or with the player in it), the traffic round them
    if (st && st.car && !this.restoreIn) this.traffic.restore(st.car);
    this.traffic.garage.start();
    this.cycles.restore();
    this.traffic.prewarm();
    if (this.restoreIn) {
      // build and open the venue first so its floor and furniture are there to stand on
      const R = this.restoreIn;
      this.interiors.ensure(R.v);
      const gy = this.collision.groundAt(R.x, R.z, R.y + 0.6);
      this.player.pos.set(R.x, isFinite(gy) && Math.abs(gy - R.y) < 1 ? gy : R.y, R.z);
      this.player.vy = 0; this.player.vel.set(0, 0, 0);
      this.restoreIn = null;
    }
    // warm up shaders
    this.tick(0.016, true);
    this.warmShaders();
    this.ready = true;
    await this.progress(1, 'Ready');
    addEventListener('resize', () => this.rnd.resize());
    this.updater.start();
    $('loading').classList.add('done');
    this.input.wantLock = () => this.started && !this.hud.open && !this.wheel.isOpen;
    this.input.onFreeMode = () => this.hud.toast('Move the mouse to look. Hold it at the edge to keep turning');
    this.title.open();
    setInterval(() => this.saveState(), 8000);
    addEventListener('beforeunload', () => this.saveState());
    this.last = performance.now();
    this.fpsAcc = 0; this.fpsN = 0; this.slowT = 0; this.lightT = 0; this.envT = 99;
    requestAnimationFrame((t) => this.loop(t));
  }

  // from the start screen into the city
  begin() {
    this.started = true;
    this.audio.start();
    this.audio.setVolume(this.settings.volume);
    this.hud.show(null);
    this.input.requestLock(true);
  }

  // Compile every shader variant the game can need before play starts: hidden props
  // (umbrella, phone, lighter, skateboard) included, so taking one out never stalls a frame.
  // The scene is drawn into the composer's target (linear, no tone mapping), which selects
  // different program variants than the screen: compile with that target bound.
  warmShaders() {
    const r = this.rnd.r, hidden = [];
    if (this.people) this.people.warm();
    if (this.rail) this.rail.thumbs.warm();
    this.scene.traverse((o) => { if (!o.visible && !o.isLight) { hidden.push(o); o.visible = true; } });
    const rt = r.getRenderTarget();
    try {
      r.setRenderTarget(this.rnd.composer.renderTarget1);
      r.compile(this.scene, this.camera);
      this.warmShadowShaders();
      if (this.rnd.reflRT) { r.setRenderTarget(this.rnd.reflRT); r.compile(this.scene, this.rnd.reflCam); this.warmShadowShaders(); }
    } finally {
      r.setRenderTarget(rt);
      for (const o of hidden) o.visible = false;
    }
  }

  // The shadow map's depth shaders are compiled the first time each kind of caster (skinned,
  // textured, ...) is drawn into it, which would stall a frame in play: run one shadow pass now
  // with every caster in it, through a camera on a layer no mesh uses (so the pass itself
  // draws nothing on screen). A depth shader's key also holds the light counts of the light
  // setup before it: in play that is the main camera's (dry streets) or the reflection
  // camera's (wet streets, which sees no lights), so this runs after each of those compiles.
  // The warm camera sees the main camera's lights, so it leaves that same setup behind.
  warmShadowShaders() {
    const r = this.rnd.r, sun = this.lighting.sun, main = this.camera.layers;
    if (!r.shadowMap.enabled || !sun.castShadow) return;
    const saved = [];
    this.scene.traverse((o) => {
      if (o.isLight) { if (o.layers.test(main)) { saved.push(o, o.layers.mask, o.frustumCulled); o.layers.enable(31); } return; }
      if (!o.isMesh || !o.castShadow) return;
      saved.push(o, o.layers.mask, o.frustumCulled);
      o.layers.enable(0); o.frustumCulled = false;
    });
    const cam = this.warmCam || (this.warmCam = new THREE.PerspectiveCamera());
    const rt = this.warmRT || (this.warmRT = new THREE.WebGLRenderTarget(4, 4));
    cam.layers.set(31);
    try {
      r.shadowMap.needsUpdate = this.lighting.shadows.far.shadow.needsUpdate = true;
      r.setRenderTarget(rt);
      r.render(this.scene, cam);
    } finally {
      for (let i = 0; i < saved.length; i += 3) { saved[i].layers.mask = saved[i + 1]; saved[i].frustumCulled = saved[i + 2]; }
      r.shadowMap.needsUpdate = this.lighting.shadows.far.shadow.needsUpdate = true;   // redraw the real shadow map next frame
    }
  }

  // the clock, the day and the weather as they were saved
  restoreSky(st) {
    const T = this.tod, W = this.weather;
    if (isFinite(st.hours)) T.hours = clampN(st.hours, 0, 23.999);
    if (Number.isInteger(st.day) && st.day >= 0) T.day = st.day;
    if (Number.isInteger(st.wx)) W.climate = new Climate(st.wx);
    if (st.weather && Number.isInteger(st.wx)) { if (st.lent) W.lend(st.weather, T); else { W.auto = false; W.set(st.weather, true); } } else W.follow(T, true);
    if (st.snow > 0 && st.snow <= 1) W.cover = Math.max(W.cover, st.snow);
  }
  saveState() {
    if (!this.player || !this.started) return;
    this.keep.write();
    // (somebody below comes back at the head of the nearest stair)
    const at = this.story && this.story.standing(), up = !at && this.metro && this.metro.under ? this.metro.out(this.player.pos) : null, p = at || up || this.player.pos, I = this.interiors;
    // inside a venue the height and the venue are kept too (a room on an upper floor)
    const venue = !at && I && I.inside && I.indoorK > 0.5 ? I.inside.id : null;
    const car = this.traffic ? this.traffic.save() : null;
    try { localStorage.setItem('tokyo.state', JSON.stringify({ x: p.x, y: p.y, z: p.z, venue, hours: this.tod.hours, day: this.tod.day, wx: this.weather.climate.seed, weather: this.weather.auto ? null : this.weather.state, lent: this.weather.lent !== null || undefined, snow: Math.round(this.weather.cover * 100) / 100, car, bikes: this.cycles ? this.cycles.save() : undefined })); } catch (e) { /* ignore */ }
  }

  applyPreset(name) {
    if (PRESETS[name]) Object.assign(this.settings, PRESETS[name]);
    this.settings.preset = name;
    this.applySettings();
    this.hud && this.hud.syncSettings();
  }
  applySettings() {
    const S = this.settings, q = this.rnd.quality;
    // (a picture chosen by hand starts at its full resolution again)
    if (this.pace.on !== S.autoScale || this.pace.of !== S.preset + S.scale) { this.pace.on = S.autoScale; this.pace.of = S.preset + S.scale; this.pace.reset(1); }
    const scale = S.scale * this.pace.k, scaleChanged = q.scale !== scale;
    q.scale = scale; q.shadows = S.shadows; q.reflections = S.reflections; q.bloom = S.bloom; q.lights = Math.round(S.lights);
    q.ao = S.preset === 'high' || S.preset === 'ultra';
    q.reflScale = S.preset === 'ultra' ? 0.6 : S.preset === 'high' ? 0.5 : 0.35;
    this.lighting.shadowsEnabled = S.shadows; this.lighting.shadows.quality(S.preset); Object.assign(FUR, FURS[S.preset] || FURS.high);
    if (scaleChanged) this.rnd.resize();
    this.camera.fov = S.fov; this.camera.updateProjectionMatrix();
    if (this.player) this.player.fovSet = S.fov;
    this.input.sens = 0.0022 * S.sens;
    this.input.invertY = S.invertY;
    this.world.nearRadius = S.draw;
    this.world.vis.setQuality(S.preset, S.draw);
    this.flora.setQuality(S.preset);
    U.uFadeFar.value = S.draw; U.uFine.value = S.preset === 'low' ? 0 : 1; this.rnd.pic.banks = S.preset !== 'low';
    this.world.closeRadius = Math.round(clampN(S.draw * 0.46, 80, 135));
    U.uFadeClose.value = this.world.closeRadius;
    this.tod.speed = (1 / 600) * S.timeSpeed;
    if (this.audio) this.audio.setVolume(S.volume);
    $('fps').style.display = S.showFps ? 'block' : 'none';
    if (this.ready) {
      // a new light count or shadow setting needs new shader variants: build them now, in
      // the settings menu, rather than as a hitch during play
      this.lighting.shadows.enable(S.shadows);
      this.rnd.r.shadowMap.enabled = S.shadows;
      this.rnd.fadeLights(0);
      this.warmShaders();
    }
  }

  // A walkable spot at or near (x, z): on land, not in the water, not inside a building.
  // Saved positions from older versions of the map land on the nearest street corner.
  safeSpot(x, z) {
    const c = this.city;
    // (on the ground, not on a roof or a structure: within a step of the terrain there)
    const ok = (px, pz) => !c.blockedAt(px, pz, 0.6, false) && this.collision.groundAt(px, pz, 200) < this.collision.baseHeight(px, pz) + 1.2;
    if (ok(x, z)) return { x, z };
    let best = null, bd = Infinity;
    for (const n of c.nodes) {
      const d = (n.x - x) ** 2 + (n.z - z) ** 2;
      if (d >= bd || n.wx <= 0) continue;
      const px = n.x + n.wx / 2 + 2.5, pz = n.z + n.wz / 2 + 2.5;
      if (!ok(px, pz)) continue;
      bd = d; best = { x: px, z: pz };
    }
    return best || { x: -592, z: 228 };
  }

  // exact: the spot given (a venue's door from the map), else the nearest street corner
  travel(x, z, exact = false) {
    if (this.metro) this.metro.up();
    if (this.interiors && this.interiors.seated) this.interiors.standUp(this.player);
    if (this.transit) this.transit.leave();
    if (this.traffic) this.traffic.leave();
    if (this.cycles) this.cycles.leave();
    // snap to the nearest street corner that is dry and clear
    let best = null, bd = Infinity;
    if (!exact) for (const n of this.city.nodes) {
      const d = (n.x - x) ** 2 + (n.z - z) ** 2;
      if (d >= bd || n.wx <= 0) continue;
      if (this.city.blockedAt(n.x + n.wx / 2 + 2.5, n.z + n.wz / 2 + 2.5, 1)) continue;
      bd = d; best = n;
    }
    if (best) { x = best.x + best.wx / 2 + 2.5; z = best.z + best.wz / 2 + 2.5; }
    ({ x, z } = this.safeSpot(x, z));
    this.world.loadAround(x, z);
    this.player.teleport(x, z);
    this.hud.toast(this.city.districtAt(x, z).name);
  }

  // the season by the calendar; choosing one goes on to its middle (winter: to a day with snow)
  season() { return seasonOf(yearDay(this.tod.day)); }
  setSeason(s) {
    if (!(s in SEASONS)) return;
    const d = this.tod.day + ((SEASONS[s] - yearDay(this.tod.day) + 365) % 365);
    this.tod.to(d, this.tod.hours);
    if (s === 'winter') this.weather.climate.snowOn(d);
    if (this.weather.auto) { this.weather.follow(this.tod, true); if (s === 'winter') this.weather.cover = Math.max(this.weather.cover, 0.85); else this.weather.cover = 0; }
  }

  tick(dt, warm = false) {
    U.uTime.value += dt; WORK.begin();
    const S = this.settings;
    if (!this.paused || warm) {
      this.tod.update(dt);
      // petals while the cherries are out (along the rivers and in the parks), leaves in autumn
      const yd = yearDay(this.tod.day), out = Math.max(0, Math.min(1, (yd - 82) / 8, (118 - yd) / 10)), fall = groundOf(yd).fall, px = this.player.pos.x, pz = this.player.pos.z, green = out + fall > 0 && this.city.parkAt && this.city.parkAt(px, pz) ? 1 : 0;
      const river = out ? Math.max(0, 1 - (this.city.waterSD(px, pz) + 9) / 60) : 0;
      this.weather.update(dt, this.camera, this.tod, out * Math.max(river, green * 0.35), this.rnd.r.getPixelRatio(), fall * (green ? 0.5 : 0.12));
      if (this.world.emitters) this.weather.drips(dt, this.camera, this.world.emitters, this._dropGround || (this._dropGround = (x, z, y) => this.collision.groundAt(x, z, y)), this.tod.night);
      const I = this.interiors, TR = this.transit, TF = this.traffic;
      // the trains and buses move first, carrying a rider with them; then the player's car
      // and the traffic
      TR.update(dt); this.metro.update(dt);
      TF.update(dt);
      if (!warm) this.cycles.update(dt);
      // the selection wheels take their keys (and the mouse, while one is open) first
      if (!warm) { if (!this.lift.isOpen && !this.checkout.active) this.wheel.update(dt); this.bagUse.update(dt); this.lift.update(dt); this.rail.update(dt); this.checkout.update(dt); this.carMenu.update(dt); }
      // no rain on the player indoors (a venue, a train, a bus, a car)
      const cel = this.collision.cellar = this.story.cellar || null; this.collision.under = this.metro.under;
      AIR.own = 1 - Math.max(TR.indoorK, TF.indoorK); AIR.out = cel || this.story.under ? 0 : AIR.own * (1 - I.indoorK);
      // how warm it is and whether the sun is up: what the player does while standing about follows it
      if ((this.airT = (this.airT || 0) - dt) < 0) { this.airT = 1; const T = this.tod, [up, down] = sunHours(T.day), A = this.player.air || (this.player.air = { t: 15, out: 1, day: true }); A.t = this.phone.temp(T.day, T.hours, this.weather.word); A.day = T.hours > up && T.hours < down; } if (this.player.air) this.player.air.out = AIR.out;
      this.player.update(dt, this.camera, cel ? 0 : this.weather.rain * (1 - Math.max(I.indoorK, TR.indoorK, TF.indoorK))); this.collision.cellar = null; this.collision.under = false;
      if ((TF.drive || this.cycles.on || this.cycles.fallen) && !this.player.shot) TF.crash.shake(this.camera);
      TR.after(dt);
      TF.after(dt);
      this.wildlife.update(dt); this.parkAnimals.update(dt);
      this.parkLife.update(dt); this.chess.update(dt); this.people.update(dt); this.checkout.guests.update(dt);
      this.street.update(dt);
      // what the traffic yields to on the carriageway: people crossing, and animals
      {
        const peds = this._peds || (this._peds = []);
        peds.length = 0;
        for (const p of this.people.peds) peds.push(p);
        for (const p of this.wildlife.peds) peds.push(p);
        TF.peds = peds;
      }
      this.player.umbrellaOpen = this.player.char.umb.visible;
      // E: board, get off, sit in a train or bus; in the venues the door, seat or thing in
      // front; walking off a seat stands up
      if (this.input.pressed('KeyE') && !this.hud.open && !warm) {
        if (this.story.use()) { /* the story's */ }
        else if (this.cycles.focus) { const t = this.cycles.use(); if (t) this.hud.note(t); }
        else if (TF.focus) { const t = TF.use(); if (t) this.hud.note(t); }
        else if (TR.focus) { const t = TR.use(); if (t) this.hud.note(t); }
        else if (!I.focus && this.street.focus) { const t = this.street.use(); if (t) this.hud.note(t); }
        else if (!I.focus && this.talk.use()) { /* somebody on the street */ }
        else { const t = I.use(this.player); if (t) this.hud.note(t); }
      }
      if (this.player.wantStand) {
        this.player.wantStand = false;
        const st = this.player.seat;
        if (st && st.transit) TR.standUp(); else if (st && st.street) this.street.standUp(); else I.standUp(this.player);
      }
      // short notes from the player (hands full, not while running...)
      const pm = this.player.msgs;
      if (pm.length) { if (!warm) this.hud.note(pm[pm.length - 1]); pm.length = 0; }
      // the drugs: doses from the hands, the effect stack, its notes
      this.subs.update(dt);
      const sn = this.subs.notes;
      if (sn.length) { if (!warm) this.hud.note(sn[sn.length - 1]); sn.length = 0; }
      I.update(dt, this.player);
      // the story: who stands where, what is said, and the camera of a scene
      if (!warm) { this.title.update(dt); this.story.update(dt); this.talk.update(dt); setDay(this.tod.day); this.market.update(dt); }
      // a shorter camera boom in small rooms and inside a car
      const iv = I.inside;
      this.player.distCap = cel ? cel.dist : iv && I.indoorK > 0.3 ? clampN(Math.min(iv.room.x1 - iv.room.x0, iv.room.z1 - iv.room.z0) * 0.75, 2.2, 4.5) : TR.ride ? 3.4 : 99;
      // no rain inside the car either
      TR.dryBox(this.weather);
      TF.dryBox(this.weather);
      this.metro.dryBox(this.weather);
      // nor in the rooms of the story that lie under the ground
      if (this.story.under && !this.story.view && this.weather.rainMat) { const u = this.weather.rainMat.uniforms; u.uDryMin.value.setScalar(-1e9); u.uDryMax.value.setScalar(1e9); }
      this.signalTime += dt;
    }
    // free camera for screenshots / debugging: game.debugCam = { x, y, z, yaw, pitch }
    if (this.debugCam) { const c = this.debugCam; this.camera.position.set(c.x, c.y, c.z); this.camera.rotation.set(c.pitch, c.yaw, 0, 'YXZ'); }
    // in a room of the story with a window in the picture: the city is seen from where the room belongs
    const own = !warm && this.story && this.story.under, look = own && this.story.view, eye = look && look.best(this.camera) ? look : null; if (eye) { (this._cam0 = this._cam0 || new THREE.PerspectiveCamera()).copy(this.camera, false); eye.into(this.camera); }
    const vd = this._vd || (this._vd = new THREE.Vector3());
    this.camera.getWorldDirection(vd); vd.y = 0; vd.normalize();
    this.world.viewDir = vd;
    { const c = look ? look.at : (this.story && this.story.ahead) || this.camera.position; this.world.update(c.x, c.z, warm ? 1e9 : 4); }
    this.lighting.update(this.tod, this.weather, this.sky, this.scene, this.player.pos, this.rnd.r, this.camera);
    // out in a park no shop window or sign lights the ground: what the city throws up into the sky does
    const inPark = this.city.parkAt && this.city.parkAt(this.camera.position.x, this.camera.position.z) ? 1 : 0; this.parkK = warm || this.parkK === undefined ? inPark : this.parkK + (inPark - this.parkK) * Math.min(1, dt * 0.8);
    if (this.parkK > 0.01 && this.tod.night > 0) { const k = this.parkK * this.tod.night, h = this.lighting.hemi; h.intensity *= 1 + 0.25 * k; h.color.lerp(this._glowSky || (this._glowSky = new THREE.Color(0.25, 0.27, 0.26)), 0.6 * k); h.groundColor.lerp(this._glowSky, 0.35 * k); }
    // in a room
    const ik = this.interiors ? this.interiors.indoorK : 0;
    if (ik > 0.01) { lampHue(this.lighting.hemi, ik); this.lighting.hemi.intensity *= 1 - 0.7 * ik * this.tod.night; }
    this.rnd.mood(this.tod.night, own ? 1 : ik);
    // lightning flash
    if (this.weather.flash > 0) { this.lighting.hemi.intensity += this.weather.flash * 3; U.uNight.value *= 1 - this.weather.flash * 0.5; }
    const wm = this.water.mat.uniforms;
    wm.uSunDirW.value.copy(this.tod.sunDir.y > 0 ? this.tod.sunDir : this.tod.moonDir);
    wm.uSunColW.value.copy(this.lighting.sun.color).multiplyScalar(this.lighting.sun.intensity * 0.5);
    wm.uSkyCol.value.copy(this.lighting.fogColor);
    this.sky.follow(this.camera);
    this.lightT -= dt;
    if (this.lightT <= 0 || warm) {
      this.lightT = 0.15;
      const ind = this.interiors.activeLights(), trl = this.transit.activeLights(), tfl = this.traffic.activeLights(), stl = this.story.lights(), mtl = this.metro.activeLights(), deep = this.metro.deep;
      this.rnd.updateLights(deep ? [] : this.world.activeLights(), this.camera, U.uNight.value, U.uLamps.value, deep ? mtl.concat(trl) : trl.length || tfl.length || stl.length || mtl.length ? ind.concat(trl, tfl, mtl, own ? [] : stl) : ind);
    }
    this.rnd.fadeLights(warm ? 1 : dt);
    this.signals.update(this.world.signals, this.signalTime, this.camera.position);
    // what the eye and the air make of the picture (gfx/occlusion.js)
    { const A = this.rnd.pic.air, T = this.tod, up = T.sunDir.y, ov = this.weather.overcast; A.day = (1 - T.night * 0.55) * (1 - (this.interiors.indoorK || 0) * 0.8); A.sun.copy(T.sunDir); A.glow.copy(T.pal.glow).multiplyScalar(0.55 * (1 - T.night) * (1 - ov)); A.haze = up > -0.1 && ov < 0.95 ? (0.0011 + 0.0016 * Math.max(0, 1 - Math.abs(up) * 2.2)) * (1 - (this.interiors.indoorK || 0)) : 0; if (A.haze < 1e-4) A.haze = 0;
      // the air itself: over a street's length it takes colour out of things and puts its own in
      const L = this.lighting, ik = this.interiors.indoorK || 0; A.tint.copy(L.fogColor).lerp(this.sky.uniforms.uHorizon.value, 0.5 * (1 - T.night)); A.thick = (0.00085 + 0.0005 * ov + 0.0012 * this.weather.mist) * (1 - ik) * (1 - 0.25 * T.night); A.ground = this.around.at.y; A.key.copy(L.shadows.dir); A.lampV = T.night * (0.0004 + 0.0011 * Math.min(1, Math.max(ov * 0.5, U.uRain.value, this.weather.mist))) * (1 - ik); A.sunV = up > 0.03 && up < 0.75 ? 0.0007 * Math.min(1, (up - 0.03) * 12) * (1 - smoothstep(0.35, 0.75, up)) * (1 - ov) * (1 + 2 * this.weather.mist + 1.2 * this.weather.fog) * (1 - ik) : 0; A.sunC.copy(L.sun.color).multiplyScalar(L.sun.intensity);
      // thin fog: thicker by the water, among trees and on low ground than between the houses of the centre
      const W = this.weather; if (W.fog > 0.005 && ik < 1) { if ((this.fogT = (this.fogT || 0) - dt) <= 0 || warm) { const p = this.camera.position, C = this.city; this.fogT = 0.7; this.fogAt = 0.72 + 0.4 * Math.max(0, 1 - Math.max(0, C.waterSD(p.x, p.z)) / 110) + (C.parkAt && C.parkAt(p.x, p.z) ? 0.28 : 0); }
        this.fogK = warm || !this.fogK ? this.fogAt : this.fogK + (this.fogAt - this.fogK) * (1 - Math.exp(-dt / 5)); A.fog = W.fog * this.fogK * (1 - ik); } else { A.fog = 0; this.fogK = 0; this.fogT = 0; }
      { const n = T.night, d = 1 - n; A.fogC.setRGB(Math.max(A.tint.r, 0.11 * d + 0.021 * n), Math.max(A.tint.g, 0.12 * d + 0.0192 * n), Math.max(A.tint.b, 0.135 * d + 0.0175 * n)); A.fogL = 0.55 * n; } A.drift.x += dt * (0.004 + 0.008 * U.uWind.value); A.drift.y += dt * 0.0035; if (A.drift.x > 4096) A.drift.x = 0;
      A.keyK = up > 0.02 && L.sun.intensity > 0.2 ? 0.85 * (1 - ik) : 0; }
    // environment map for glossy surfaces, refreshed when the sky has visibly changed
    this.envT += dt; this.envCheck = (this.envCheck || 0) + dt;
    // a jump in the time of day or the weather (menu, debug keys) is picked up at once
    const ek = this.envKey;
    if (ek && (Math.abs(this.tod.sunDir.y - ek[0]) > 0.1 || Math.abs(this.weather.overcast - ek[5]) > 0.2)) this.envCheck = 3;
    if (this.envCheck > 2 || warm) {
      this.envCheck = 0;
      const L = this.lighting, key = [this.tod.sunDir.y, L.fogColor.r, L.fogColor.g, L.fogColor.b, L.sun.intensity, this.weather.overcast];
      const old = this.envKey;
      const changed = !old || warm || this.envT > 30 || key.some((v, i) => Math.abs(v - old[i]) > (i === 0 ? 0.02 : i === 4 ? 0.08 : 0.015));
      if (changed) {
        this.envT = 0;
        this.envKey = key;
        this.envSky.mesh.position.set(0, 0, 0);
        this.envCubeCam.update(this.rnd.r, this.envScene);
        this.envRT = this.pmrem.fromCubemap(this.envCubeRT.texture, this.envRT || null);
        this.scene.environment = this.envRT.texture;
        this.scene.environmentIntensity = 0.6;
      }
    }
    // the light that comes from all around: the open sky, sunlit streets, the lamps of the neighbourhood
    { const L = this.lighting, T = this.tod, n = U.uNight.value, K = LIGHT.uFieldK.value, sy = T.sunDir.y; this.around.update(this.camera, T.sunDir, sy > 0.02 ? L.sun.intensity : 0, n, U.uLamps.value, warm);
      K.y = 2.6 * n; K.z = 0.42 + 0.08 * T.night; K.w = 1.3 - 0.15 * T.night; LIGHT.uFieldSun.value.copy(L.sun.color).multiplyScalar(sy > 0.02 ? L.sun.intensity * (0.35 + 0.65 * sy) * 0.42 : 0); COVER.a = 1 - 0.38 * (1 - T.night) * (1 - this.weather.overcast); LIGHT.uLampSh.value.x = T.night; }
    this.camera.updateMatrixWorld();
    // trains and buses near the camera get their meshes (after the camera has moved)
    this.transit.present(this.camera);
    this.traffic.present(this.camera);
    this.wildlife.present(this.camera); this.parkAnimals.present(this.camera);
    this.people.present(this.camera);
    this.parkLife.present();
    this.checkout.present(); this.checkout.guests.present();
    // the room's walls hide the city behind them while the camera is inside
    this.world.vis.extraOcc = this.interiors.occluders(this.camera.position);
    // the drugs change how this frame is seen (camera, fog, bloom, world and grade
    // uniforms) and nothing else: end() puts it all back once the frame is drawn
    const fxa = this.audio && this.audio.fx;
    this.perc.level = fxa ? fxa.level : 0;
    this.perc.begin(dt, this.subs.stack.out, this.subs.stack.visual, fxa ? fxa.react : false);
    { const sm = this.rnd.r.shadowMap; this.world.vis.update(this.camera, this.player.pos, this.scene.fog.density, sm.enabled && (sm.autoUpdate || sm.needsUpdate) ? this.lighting.shadows : null, this.rnd.mirrors(this.world)); }
    this.interiors.cull(this.camera, this.world.vis.frustum);
    this.flora.season(this.tod);
    this.flora.update(this.camera, this.world.vis.fogCut, this.lighting.shadows);
    // (behind the start screen and the pause menu runs a film: the city needs no drawing then, ui/film.js)
    if (!warm) { this.film.update(dt); if (this.film.full) { this.perc.end(); this.hud.update(dt); if (this.audio) this.audio.update(dt, this); return; } }
    // (a tattoo studio: only its own room is drawn, shop/studio.js)
    if (this.checkout.studio.showing) { this.checkout.studio.draw(dt); this.perc.end(); this.hud.update(dt); if (this.audio) this.audio.update(dt, this); return; }
    // (the room itself: its own lamps, no sun, no rain, no sky)
    if (own) { const c = this._cam1 || (this._cam1 = new THREE.PerspectiveCamera()); c.copy(this.camera, false); if (eye) eye.back(c); c.layers.disable(LAYER_VIEW); this.rnd.second = { cam: c, plane: eye ? eye.plane : null, lights: this.story.lights(), begin: () => { this.roomLight(true); if (eye) { eye.dark(); eye.veil.visible = true; } }, end: () => { this.roomLight(false); if (eye) eye.veil.visible = false; } }; } else this.rnd.second = null;
    const deep = this.metro.deep && !own; if (deep) this.below(true); else if (!own || eye) this.rnd.renderReflection(this.world);
    if (this.metro.eye && !deep) this.water.sea.visible = false; this.rnd.render(dt); this.water.sea.visible = true; if (deep) this.below(false); if (eye) { this.camera.copy(this._cam0, false); this.camera.updateMatrixWorld(); }
    this.perc.end();
    this.hud.update(dt);
    if (this.audio) this.audio.update(dt, this);
    void S;
  }

  // down in the underground: nothing of the city is in the picture, no sun, no shadows of it
  below(on) {
    const L = this.lighting, S = this._below || (this._below = { hid: [] }), sm = this.rnd.r.shadowMap;
    if (!on) { for (const m of S.hid) m.visible = true; L.sun.intensity = S.sun; sm.autoUpdate = S.auto; return; }
    S.hid.length = 0; S.sun = L.sun.intensity; S.auto = sm.autoUpdate; L.sun.intensity = 0; sm.autoUpdate = false;
    for (const m of [this.world.group, this.sky.mesh, this.weather.rainMesh, this.weather.petals, this.weather.flakes, this.weather.dropMesh, this.water.sea, this.water.ponds, this.water.parks && this.water.parks.isObject3D ? this.water.parks : null, this.traffic.group, this.cycles.group, this.wildlife.group, this.parkLife.group, this.flora.group, this.screens, this.signals.mesh, this.interiors.group]) if (m && m.visible) { m.visible = false; S.hid.push(m); }
  }
  // the light for the rooms of the story, and back
  roomLight(on) {
    const L = this.lighting, h = L.hemi, S = this._out || (this._out = { a: new THREE.Color(), b: new THREE.Color(), hid: [] }); if (on) { S.a.copy(h.color); S.b.copy(h.groundColor); S.sun = L.sun.intensity; L.sun.intensity = 0; lampHue(h, 1); S.hid.length = 0; for (const m of [this.sky.mesh, this.weather.rainMesh, this.weather.petals, this.weather.flakes, this.weather.dropMesh]) if (m && m.visible) { m.visible = false; S.hid.push(m); } } else { h.color.copy(S.a); h.groundColor.copy(S.b); L.sun.intensity = S.sun; for (const m of S.hid) m.visible = true; }
  }
  loop(t) {
    requestAnimationFrame((tt) => this.loop(tt));
    const gap = t - this.last, dt = Math.min(0.05, Math.max(0.001, gap / 1000));
    this.last = t;
    // the inner resolution follows what the graphics card can do (before the picture is drawn)
    if (this.started && !this.paused && document.visibilityState === 'visible') { if (this.pace.frame(gap, this.own)) { this.rnd.quality.scale = this.settings.scale * this.pace.k; this.rnd.resize(); this.slowT = 0; } } else this.pace.reset();
    const t0 = performance.now();
    this.input.pollGamepad(dt);
    this.tick(dt);
    this.input.endFrame();
    this.own = performance.now() - t0;
    // fps + automatic quality fallback
    // (by the real time between the frames, not the capped step of the game)
    this.fpsAcc += Math.min(1, gap / 1000); this.fpsN++;
    if (this.fpsAcc > 1) {
      const fps = this.fpsN / this.fpsAcc;
      this.fpsText = Math.round(fps) + ' fps' + (this.pace.k < 1 ? ` (${Math.round(this.pace.k * 100)} %)` : '');
      if (this.settings.showFps) {
        const v = this.world.vis.stats, ri = this.rnd.r.info.render;
        const ts = this.traffic.stats;
        const ws = this.wildlife.stats;
        const ps = this.people.stats;
        this.fpsText += ` · ${v.inView} cells · ${v.occluded} hidden · ${v.lod} far · ${ri.calls} calls · ${ts.cars} cars · ${ps.people} people · ${ws.cats + ws.dogs} animals, ${ws.birds} birds`;
      }
      this.fpsAcc = 0; this.fpsN = 0;
      if (this.started && !this.paused && fps < 26) this.slowT++; else this.slowT = 0;
      if (this.slowT >= 6 && !this.settings.manual) {
        const order = ['ultra', 'high', 'medium', 'low'];
        const i = order.indexOf(this.settings.preset);
        if (i >= 0 && i < order.length - 1) { this.applyPreset(order[i + 1]); this.saveSettings(); this.hud.toast('Graphics set to ' + order[i + 1]); }
        this.slowT = 0;
      }
    }
  }
}

const game = new Game();
window.game = game;
game.init().catch((e) => {
  console.error(e);
  $('load-text').textContent = 'Something went wrong: ' + (e && e.message ? e.message : e);
  $('loading').classList.add('error');
});
