// Records the film behind the start screen and the pause menu (game/city.mp4) in the game itself.
//
//   node tools/film/record.cjs <folder for the clips> [shot ...]     every shot of shots.cjs as a clip of its own
//   node tools/film/join.cjs <folder with the clips>                 cross-fades them into game/city.mp4
//
// The game runs in a headless browser on a clock of its own: each picture is exactly 1/24 s later than
// the one before, however long it takes to draw. Before a shot starts everything round it is loaded
// and people and cars have had time to spread. Needs Playwright with Chromium, and ffmpeg.
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs');
const path = require('path'), SHOTS = require('./shots.cjs'), [, , OUT = 'clips', ...ONLY] = process.argv, W = +(process.env.W || 1600), H = +(process.env.H || 900), FPS = 24, SC = 1, DUR = 6.5;
(async () => {
  const t0 = Date.now(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: W, height: H } });
  const log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', ...a); p.on('pageerror', (e) => log('PAGEERROR', e.message, (e.stack || '').split('\n')[1])); p.on('console', (m) => { if (m.type() === 'error' && !/FILE_NOT/.test(m.text())) log('E', m.text().slice(0, 200)); });
  await p.addInitScript(() => {
    const raf = requestAnimationFrame.bind(window), st = setTimeout.bind(window), ct = clearTimeout.bind(window), si = setInterval.bind(window), ci = clearInterval.bind(window), pn = performance.now.bind(performance); window.__st = st; window.__pn = pn;
    window.requestAnimationFrame = (f) => (window.__stop ? 0 : raf(f)); window.AudioContext = window.webkitAudioContext = undefined;
    const V = window.__V = { on: false, t: 0, q: new Map(), n: 1e9, run(ms) { const end = V.t + ms; for (;;) { let best = null; for (const e of V.q.values()) if (e.at <= end && (!best || e.at < best.at)) best = e; if (!best) break; V.t = Math.max(V.t, best.at); if (best.ev) best.at += best.ev; else V.q.delete(best.id); best.f(...best.a); } V.t = end; } };
    window.setTimeout = (f, ms = 0, ...a) => { if (!V.on) return st(f, ms, ...a); const id = ++V.n; V.q.set(id, { id, f, a, at: V.t + ms }); return id; }; window.clearTimeout = (id) => { V.q.delete(id) || ct(id); };
    window.setInterval = (f, ms = 0, ...a) => { if (!V.on) return si(f, ms, ...a); const id = ++V.n; V.q.set(id, { id, f, a, at: V.t + ms, ev: Math.max(4, ms) }); return id; }; window.clearInterval = (id) => { V.q.delete(id) || ci(id); };
    Element.prototype.requestPointerLock = () => Promise.resolve(); performance.now = () => (V.on ? V.base + V.t : pn()); V.go = () => { V.base = pn(); V.on = true; };
  });
  await p.goto('file://' + path.join(__dirname, '../../game/index.html')); for (let i = 0; i < 400; i++) { await p.waitForTimeout(400); if (await p.evaluate(() => { const o = document.getElementById('start').classList.contains('open'); if (o) window.__stop = true; return o; })) break; }
  log('loaded');
  await p.evaluate(async ({ FPS, SC }) => {
    const g = window.game, st = document.createElement('style'); st.textContent = 'body > *:not(canvas) { display: none !important; } canvas#game { display: block !important; }'; document.head.appendChild(st);
    g.title.on = false; document.body.classList.remove('title'); g.hud.show(null); g.started = true; g.settings.manual = true; g.story.noSave = true; g.saveState = () => {}; g.tod.paused = true; g.weather.auto = false; g.keep.write = () => {};
    Object.assign(g.rnd.quality, { scale: SC }); g.rnd.resize(); window.IDLE = (ms) => new Promise((r) => __st(r, ms));
    const col = g.collision, base = (x, z) => col.baseHeight(x, z), sm = (u) => u * u * (3 - 2 * u);
    // one shot: { h, w, day, fov, a: [x, y over the ground, z], b, la: [x, y, z] looked at first, lb, flat }: the camera glides from a to b
    const F = window.FILM = { alone: true, near: 0.3, u: 0, q: null, hold(dt, cam) { const q = F.q; if (!q) return false; const u = q.ease ? sm(F.u) : F.u, m = (a, b, i) => a[i] + (b[i] - a[i]) * u; cam.position.set(m(q.A, q.B, 0), m(q.A, q.B, 1), m(q.A, q.B, 2)); cam.up.set(0, 1, 0); const C = [0, 1, 2].map((i) => m(q.LA, q.LB, i)); cam.lookAt(C[0], C[1], C[2]); if (cam.fov !== q.fov) { cam.fov = q.fov; cam.updateProjectionMatrix(); } return true; }, back() {} };
    const abs = (v, o) => [v[0], (o && o.abs ? 0 : base(v[0], v[2])) + v[1], v[2]];
    window.SET = (q) => { q.b = q.b || q.a; q.lb = q.lb || q.la; q.A = abs(q.a, q); q.B = abs(q.b, q); if (!q.abs) { const y = Math.max(q.A[1] - q.a[1], 0), y2 = Math.max(q.B[1] - q.b[1], 0); q.A[1] = y + q.a[1]; q.B[1] = y2 + q.b[1]; } q.LA = abs(q.la, q); q.LB = abs(q.lb, q); q.fov = q.fov || 40; F.q = q; F.u = 0; g.player.shot = F; g.tod.hours = q.h; if (q.day !== undefined) g.tod.day = q.day; g.weather.auto = false; g.weather.lent = null; g.weather.set(q.w || 'clear', true); g.weather.fog = q.fog || 0; if (q.wet !== undefined) g.weather.wet = q.wet; g.envT = 99; g.lightT = 0; };
    const real = g.rnd.render; window.k = 0;
    window.STEP = async (draw, dt = 1 / FPS) => { __V.run(dt * 1000); const P = g.player, q = F.q; if (q) { const x = q.A[0], z = q.A[2]; P.pos.set(q.px !== undefined ? q.px : x, 0, q.pz !== undefined ? q.pz : z); P.pos.y = base(P.pos.x, P.pos.z); if (P.vel) P.vel.set(0, 0, 0); P.shot = F; } g.rnd.render = draw ? function (...a) { g.rnd.r.shadowMap.autoUpdate = window.SHALL || k % 2 === 0; real.apply(g.rnd, a); } : () => {}; g.tick(dt); g.rnd.render = real; g.input.endFrame(); k++; if (g.hud.open) g.hud.show(null); };
    // everything round the shot loaded, people and cars out, light settled
    window.SETTLE = async (n = 60) => { for (let i = 0; i < 14; i++) { g.world.update(F.q.A[0], F.q.A[2], 1e9); await STEP(i % 5 === 4, 1 / 12); await IDLE(30); } for (let i = 0; i < n; i++) { await STEP(i % 20 === 19, 1 / 12); if (i % 10 === 0) await IDLE(15); } };
    { const W = g.wildlife; W.update = () => {}; }
    // run on (without drawing) until a train comes over the viaduct, a tram stands in the street ahead
    window.TRAIN = async (what) => { if (what === 'walk') { const n = g.city.nodes.find((q) => q.scramble), P = () => (((g.signalTime + n.phase) % 80) + 80) % 80; for (let i = 0; i < 3000; i++) { await STEP(false, 1 / 12); if (i > 600 && P() > 54.5 && P() < 56) return 'walk ' + i; if (i % 60 === 0) await IDLE(5); } return 'none'; } const R = { train: (v, h) => Math.abs(h.x + 640) < 45 && h.z < 5 && h.z > -25 && h.z < v.tail.z - 1, tram: (v, h) => Math.abs(h.z - 220) < 14 && h.x > -938 && h.x < -915 && h.x > v.tail.x + 1 }[what], no = { train: ['tram', 'bus', 'metro'], tram: [] }[what]; for (let i = 0; i < 3600; i++) { await STEP(false, 1 / 12); for (const v of g.transit.vehicles) if (v.head && (what !== 'tram' || v.route.kind === 'tram') && !no.includes(v.route.kind) && v.v > 4 && R(v, v.head)) return [i, v.route.kind, v.route.name, Math.round(v.head.x), Math.round(v.head.y), Math.round(v.head.z)].join(' '); if (i % 60 === 0) await IDLE(5); } return 'none ' + JSON.stringify([...new Set(g.transit.vehicles.map((v) => v.route.kind + ' ' + v.route.name))]); };
    __V.go();
  }, { FPS, SC });
  // rec: every frame of it to a clip
  const rec = async (name, q) => {
    const N = Math.round(DUR * FPS), t = Date.now(), f = path.join(OUT, name + '.mp4'); await p.evaluate((q) => SET(q), q); await p.evaluate(() => SETTLE(90)); if (q.wait) log(q.wait, await p.evaluate((w) => TRAIN(w), q.wait));
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', f], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < N; i++) { await p.evaluate((u) => { FILM.u = u; return STEP(true); }, i / (N - 1)); const im = await p.screenshot({ type: 'jpeg', quality: 95 }); if (!ff.stdin.write(im)) await new Promise((r) => ff.stdin.once('drain', r)); if (i % 48 === 47) log(name, i + 1, '/', N, ((Date.now() - t) / 1000).toFixed(0) + 's'); }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r)); log(name, 'recorded', N, ((Date.now() - t) / 1000).toFixed(0) + 's');
  };
  fs.mkdirSync(OUT, { recursive: true }); for (const k of ONLY.length ? ONLY : Object.keys(SHOTS)) await rec(k, SHOTS[k]);
  await b.close(); process.exit(0);
})().catch((e) => { console.log('ERR', (e.stack || e.message).slice(0, 900)); process.exit(1); });
