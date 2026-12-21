# Tokyo Nights 東京ナイツ

An open-world, low-poly Tokyo to wander through, in the spirit of the PS2-era
open-world games. You explore on foot through a city on an island: cramped neon
alleys under sign-covered towers, cluttered back lanes, wet scramble crossings,
apartment corridors and stairwells, elevated and ground-level stations, a river
and canals lined with cherry trees, a big central park, shrines, beaches,
promenades, quays and a container port. There is a full day/night cycle and
changing weather.

Thousands of buildings can be walked into: convenience stores, clothing, vintage
and boutique shops, cafés, ramen shops, izakaya and diners, bars, nightclubs, game
centres, coin laundries, office lobbies, department stores, apartment halls and
flats. Doors open, lights switch on and off, and you can sit down, play a crane
game or get a can from a vending machine with **E**. Nothing is required: there are
no missions.

The city is static: there are no cars, pedestrians or trains, just the place itself
(the shops and bars are open, but nobody is inside).
The advertising on billboards, screens and posters is made up: invented brands and
campaigns drawn in the style of Tokyo street ads.

## Play on a Mac

**Easiest: one line in Terminal**

```bash
curl -fsSL https://raw.githubusercontent.com/6nmsb4mvzs-ui/tokyioghol/main/macos/install.sh | bash
```

This puts **Tokyo Nights** in `~/Applications` and starts it. After that, open it
like any other app (Launchpad, Spotlight, or double-click it in Finder).

**Or download the ZIP**

1. On GitHub, choose *Code → Download ZIP* and unzip it.
2. Double-click **Tokyo Nights.app**.
3. The app isn't signed by Apple, so the first time macOS will refuse to open it.
   - macOS 15 Sequoia and later: open *System Settings → Privacy & Security*,
     scroll down and click **Open Anyway** next to "Tokyo Nights".
   - Older macOS: right-click the app → **Open** → **Open**.
   - If it still won't start, double-click **Play Tokyo Nights.command** instead.

**Or clone with git**: `git clone https://github.com/6nmsb4mvzs-ui/tokyioghol.git`,
then double-click `Tokyo Nights.app` in the folder.

### Updates

Every time you start the game, the launcher checks this repository's `main` branch.
If there is a newer build, it downloads and installs it before the game opens.
While you play, the game also checks every 10 minutes and shows a banner when an
update is out. Quit and reopen the app to install it.

The game files live in `~/Library/Application Support/Tokyo Nights/`. The
launcher log is `launcher.log` in that folder.

### Which browser engine?

The game runs on WebGL 2 in its own window without browser bars. If Google Chrome,
Microsoft Edge, Brave, Chromium or Vivaldi is installed, it uses that (it runs
best in Chrome). Otherwise it opens in Safari. Your browser profile isn't touched:
the game window uses its own separate profile.

## Controls

| Action | Keys |
| --- | --- |
| Walk | W A S D / arrow keys |
| Run / sprint | Shift / Shift + Ctrl |
| Jump, climb out of the river | Space |
| Use: doors, seats, machines, switches (a prompt shows what) | E |
| Look around | Mouse (click the game to capture it) |
| Zoom the camera | Mouse wheel |
| First-person view (you see your own hands and body) | V |
| Umbrella auto / off / on | U |
| Skateboard: pull it off the backpack and ride / step off | B |
| On the board: push and steer / brake / ollie | W A S D / S / Space (Shift pushes harder) |
| Phone out of the pocket / away | 7 |
| Cigarette from the backpack: light up / flick it away | 8 |
| Drugs: pick one from your stash / take it (more at konbini, bar, vintage and club counters) | J / K |
| Emotes: wave, dance, sit, selfie, stretch, squat | 1 – 6 (any movement cancels) |
| Get into a parked car (walk up to the driver's door) / get out | E |
| Drive: accelerate / brake, then reverse from a standstill | W / S (or RT / LT) |
| Steer | A / D (or the left stick) |
| Handbrake / horn | Space / Q (or A / LB) |
| Headlights auto / on / off · cruise control | L · C |
| Cabin view from the driver's seat | V |
| Map (click to travel) | M |
| Skip one hour ahead | T |
| Cycle weather | R |
| Photo mode (hide the HUD) | P |
| Show / hide the controls help | H |
| Pause and settings | Esc |

A gamepad works too.

## Settings

The pause menu has graphics presets (Low / Medium / High / Ultra), field of view,
mouse sensitivity, volume and day length. If the frame rate stays low, the game
drops to a lower preset by itself.

## Building from source

```bash
npm install
npm run build        # bundles src/ → game/game.js and stamps game/version.js
```

Open `game/index.html` in a browser to test. To publish an update, raise `build`
(and `version`) in `version.json`, add release notes, run the build, and push to `main`.

Project layout:

- `src/world/`: city layout, buildings, props, roads, rail, specials, collision, and visibility culling (`visibility.js`: distance, LOD, frustum and occlusion)
- `src/world/interiors/`: the buildings you can enter: planning (`plan.js`), room and door building (`build.js`), furniture (`parts.js`), layouts per kind (`layouts.js`) and the run-time manager (`manager.js`)
- `src/gfx/`: textures and weathering, signs and ad artwork, materials, sky and time of day, weather, water, renderer
- `src/player/`: the character (`model.js` geometry, `skin.js` painted textures, `rig.js` head shape), procedural animation (`anim.js`), camera and input
- `src/ui/`: HUD, map, menus, update checker
- `src/audio/`: procedural soundscape and the venues' synthesized background music (`music.js`)
- `macos/`: launcher and installer scripts; `Tokyo Nights.app` is the double-click launcher
