# Tokyo Nights: development log

## v0.9.0: no lag spikes, visibility culling, collision and camera fixes

### What changed

**Lag spikes (profiled first, then fixed)**
- Shader compiles in the middle of play were the worst spikes (up to 1.7 s at dusk). Causes:
  - the start-up warm-up compiled the on-screen shader variants, while the game renders
    into the post-processing target, which needs different variants;
  - the number of visible point lights changed as the player moved;
  - shadows and the reflection clipping plane were switched on and off;
  - the shadow map's depth shaders for the character and the hand-held props were compiled
    the first time they were drawn into it (a 0.6 s frame on the first night shadow pass).
  - Fixes:
    - the warm-up now compiles for the real render targets (main and reflection);
    - the warm-up also runs one shadow pass with every shadow caster in it, once for each
      light setup the shadow pass can follow in play (dry and wet streets), because a depth
      shader's key includes the light counts;
    - all light slots stay in the scene, and idle lights are set to zero brightness;
    - the reflection uses an oblique projection instead of a clipping plane.
  - Result: no shader compiles at all during play, at dusk, in rain or with any prop out.
- The environment map for glossy surfaces was rebuilt too often. It now reuses its render
  targets and is rebuilt only when the sky has visibly changed. A sudden jump in the time
  of day or the weather is picked up at once.
- Chunk building used to run whole chunks in one frame. It is now time-sliced (generator
  jobs with a 4 ms budget per frame), and chunks in the view direction come first.
- The shadow map is re-rendered only while the sun is up. Temporary objects in the
  per-frame paths are reused.
- The GPU buffers of unloaded chunks are freed a few per frame, from the frame after the
  unload on, instead of all at once. Freeing five chunks' buffers in one frame lined up
  with the last 50–110 ms frames of the streaming test.

**Visibility (new `src/world/visibility.js`)**
- Every city mesh belongs to a cell:
  - one cell per 80 m chunk;
  - 160 m cells for landmarks, railways and lines;
  - 640 m cells for the mainland.
- Each mesh carries three layer bits that are recomputed every frame:
  - *view*: in the frustum, in range, not occluded;
  - *shadow*: near enough to cast into the shadow map;
  - *reflect*: drawn in the wet-street reflection.
- The main camera, the sun's shadow camera and the reflection camera each draw only their
  own layer. A building behind the camera still casts its shadow in front of it, and no
  shader ever changes.
- Culling, from cheap to precise:
  - **Distance.** Each graphics preset has its own ranges for full-detail buildings, fine
    detail (sign frames, clutter), road markings, shadows and reflections. Nothing is drawn
    past the point where the fog is opaque.
  - **LOD.** 2×2-chunk groups switch between the full meshes and a simplified copy, with a
    40 m hysteresis so nothing flickers at the boundary. In the simplified copy, rounded
    buildings become plain boxes and roof clutter becomes single blocks.
  - **Frustum**, per cell.
  - **Occlusion.** Building shells within 260 m are rasterised into a small, conservative
    software depth buffer (160 px wide, 8×8 tiles):
    - occluders are shrunk, and only pixels they cover completely are written;
    - occluders that contain the camera are ignored;
    - nothing within 30 m of the camera is ever occlusion-culled;
    - ground and road-marking meshes are tested on their own.
- **Interiors.** `addInterior()` registers meshes that are drawn only while the camera is
  inside or next to a volume. The walls of the building the player is in never hide the
  rest of the city. This is the hook for accessible interiors.
- Static geometry is split so culling has something to work with:
  - per chunk: ground, road markings (with a depth offset against z-fighting), building
    shells, fine detail and signs;
  - per building: occluder boxes.
- The "Show FPS" setting now also shows cells, hidden cells, far cells and draw calls.

**Collision**
- Stair flights are now sloped slabs, open underneath (0.6 m thick), not solid wedges.
  Before, the next flight up on switchback and fire-escape stairs hit the player's head
  near the top of the flight below (an invisible ceiling). The same model is used for
  ceilings and for the camera.
- A step up or down onto a new ground height must leave room for the body. The player can
  no longer climb a stair edge into the corridor slab above it.
- Gaps narrower than the body are no longer squeezed into. Before, the player shook back
  and forth in them. Now the move slides along one axis or is refused.
- Roads that ended in the middle of a river (their junction had been cut away) now end at
  the bank. There were 28 such dead-end bridges.
- Subway entrances were solid boxes with an open-looking stair (an invisible barrier).
  They now have a folding steel gate across the stairs, and the collider ends at the gate.
- Fixed a freeze. Standing over the water next to a curved road threw an error
  (`wayCorridorSD` was missing).
- Collision code in the per-frame paths no longer creates temporary objects.

**Camera**
- Third person:
  - a swept sphere replaces the single ray. The sphere is as big as the near plane, so the
    near plane can't cut into walls, stairs or ceilings at corners and edges;
  - the pivot follows the body's height with a short lag (no jolts on curbs and steps), is
    kept below low ceilings, and is nudged off a wall the player is pressed against;
  - the shoulder offset shrinks next to a wall;
  - pulls in at once, holds for 0.3 s, then eases out, so it no longer pumps in and out
    past pillars and doorways;
  - poles, thin rails and low clutter are ignored, so they no longer make the camera jump;
  - stays above the water surface;
  - mouse-wheel zoom is smoothed.
- First person: the eye leans and bobs ahead of the body, so it is cast from the body
  centre and kept out of walls.
- Both: in a gap narrower than the near plane, the near plane is shortened for that moment.

### Files
- New: `src/world/visibility.js`.
- Changed: `main.js`, `player/player.js`, `gfx/render.js`, `gfx/sky.js`, `gfx/builder.js`,
  `world/world.js`, `world/collision.js`, `world/buildings.js`, `world/facade.js`,
  `world/roof.js`, `world/dress.js`, `world/kit.js`, `world/layout.js`, `world/lines.js`,
  `world/modern.js`, `version.json`, `game/game.js`, `game/version.js`.

### Testing
- **Profiler** (headless Chromium: per-frame timings, draw calls and new shader programs).
  Scenarios:
  - sprinting through Shinjuku at night;
  - flying down a long street at 25 m per step (streaming stress);
  - rain starting at night;
  - the dusk transition;
  - every hand-held prop (smoke, phone, umbrella, board) in the rain and in first person.
- **Visibility.** Five views (street, rooftop and aerial; day and night) with culling on and
  off. The images match apart from film grain and animated lights. Unit tests cover the
  occlusion buffer (behind or over walls, near-plane clipping, the camera inside an
  occluder) and the visibility manager (interiors, distance ranges, removal): 19 checks,
  all pass.
- **Collision audit bot.** It runs the player's movement code against the real colliders in
  six districts:
  - 6,640 runs into walls at 5 angles and 2 frame rates;
  - 200 stair flights climbed;
  - 128 runs through fences and rails;
  - 59 bridge crossings.
  - Results: before, there were 200 penetration cases, stuck or shaking runs, 1 failed
    stair, 1 bridge that ended in the water, and the freeze over the water. Now there is
    1 transient 0.1 m overlap (stepping off a ledge beside a fence), and nothing else.
- **Camera audit** in the real game: 703 tight spots (pressed against walls, on and under
  stairs), 32 camera angles each, and a full orbit at each spot.

  | | Old camera | New camera |
  |---|---|---|
  | Near plane inside walls | 23 % of angles | 1 % |
  | Near plane inside small props | 407 | 17 |
  | Player hidden behind a wall | 705 | 11 |

  The remaining cases are spots in gaps narrower than the body, which the movement code no
  longer lets the player into.
- **Swept-sphere unit tests** (boxes, stair slabs, solid wedges, capsules, poles, ground,
  push-out under a flight, ceilings): 17 checks, all pass.
- **In-game screenshots:** the closed subway gate, switchback stairs, the camera pressed
  against a wall, first person nose-to-wall, and a fire escape.
- **Controls through the real input path:**
  - walk 1.9 m/s, run 6.2 m/s, sprint 9 m/s;
  - strafe and back;
  - jump 0.71 m, landing;
  - the first-person toggle and back.

### Performance
- Shader compiles during play: none, in every scenario. Worst frames, before vs after
  (SwiftShader, which is software rendering, so absolute times are high):
  - night sprint: 1,671 ms → 37 ms;
  - street fly-through at 25 m per frame (streaming stress): 592 ms → 35–54 ms over three
    runs;
  - rain starting at night: 26 ms; the dusk transition: 25–31 ms; every hand-held prop
    and first person in the rain: 48 ms.
- The first frame after a teleport is slower (about 65 ms) while the new area is set up.
- Draw calls, culling on vs off:
  - street by day: 808 vs 2,184;
  - rooftop: 288 vs 2,128;
  - aerial: 1,299 vs 2,311.
- Triangles drawn: about 2.0–2.8 M, down from 3.0–3.8 M.
- Visibility update: about 1.1–1.3 ms median and 2 ms max for about 2,000 cells, including
  the occlusion raster (0.4–0.7 ms). The first frame is slower while the code warms up.
- Collision: pushOut plus groundAt takes about 1.5 µs and a camera cast about 3 µs. The 8 m
  grid holds 2.8 colliders per cell on average (170 at most, in station blocks).

### Limitations and remaining issues
- There are still no accessible interiors or underground passages. Subway entrances are
  closed by their gates, and the interior visibility hook is ready but unused.
- The camera still pulls in instantly when something comes between it and the player.
  That is the price of never showing the inside of a wall. Orbiting along a wall can give
  2–3 such cuts per full turn.
- Occlusion uses building shells only. Signs, trees and railway viaducts don't hide
  anything.
- Within a single frame the occlusion buffer is conservative. Something just behind a wall
  whose bottom is at the wall's foot is still drawn.
- All timings come from headless software rendering. There, single frames of 50–100 ms
  still turn up now and then: they move between runs and line up with no shader compile,
  garbage collection or environment refresh. Timings on a real GPU have not been measured.

## v0.8.0: island world map, railways and a denser city

### What changed

**World map (island metropolis)**
- The city now sits on an island with an irregular coastline. Shore types: sea walls,
  promenades with steps down to the water, sandy beaches, quays with bollards, and rock
  revetments. Offshore there are an artificial island (Odaiba), a shrine islet and a
  lighthouse islet, plus piers, a marina and a container port.
- A river crosses the island, with canals branching off it and ponds. The river has terraced
  banks; the canals have stone walls. Streets cross on bridges, and a few footbridges cross
  as well.
- Curved and diagonal roads ("ways") run alongside the river and the coast, and across
  districts where a grid street would look wrong.
- Central Park takes up a large superblock. It has:
  - a perimeter wall with gates, a loop drive and a lake with a terrace and a stone arch
    bridge;
  - the Mall (a tree-lined promenade), a reservoir with a running track and an iron fence,
    and a bandshell;
  - the Great Lawn and the North Meadow with ballfields, and a pond with a gazebo;
  - woods with rock outcrops, footpaths and trails, lamps and benches.
- New district types (seaside, alt, suburb, shotengai, industrial, port) give the outskirts
  their own look.

**Railways**
- Elevated lines run on viaducts with piers. They skip roads and water and stand on the
  seabed where they cross the bay. Stations on these lines have widened decks, side
  platforms, canopies, name boards, stairs down to the street and catenary masts.
- Ground lines have platforms with ramps, station buildings, and level crossings (barriers,
  crossbucks, warning lamps). The track corridor is fenced off except at the crossings.
- A freight line ends in a yard with wagons, a diesel locomotive and floodlights.
- Subway entrances (stair halls with line-colour signs) sit on the pavements near each
  underground station.
- Railway foundations only: there are no moving trains.

**Density pass (cramped, cluttered, greener)**
- Streets are narrower: 8 m streets, 4.4 m lanes and 2.7 m alleys (previously 9 / 5.5 /
  3.6 m). Sidewalks are 0.5–1 m narrower.
- Blocks are smaller in the old and small districts, with more lanes and alleys between them.
- Back lots are built up with small houses, walk-ups and pencil buildings instead of
  parking lots and gardens. There are fewer parking lots and open plazas, and houses have
  smaller yards.
- Tourist hubs (Shinjuku, Shibuya, Ikebukuro, Akihabara, Kabukichō, and the towers and
  office districts):
  - Taller buildings. The median height in the neon districts went from 27 m to 48 m.
  - 20–40-storey towers whose podiums are wrapped in signs, with LED walls and LED bands up
    the tower face.
  - More blade signs, floor signs and rooftop billboards.
  - Signs on every street-facing side of a building, not only the front.
- Street-front clutter in the small districts (new module `clutter.js`). It depends on the
  building on each lot:
  - fronts: pot plants, styrofoam planters, bicycles and scooters, beer crates, gas bottles,
    rubbish bags, cardboard, water tanks, shop benches and bonsai racks;
  - back and side walls along lanes: AC units stacked up the floors, with pipes;
  - industrial lots: pallets and drums.
- More cables strung across lanes and alleys, and more vending machines in the small
  districts.
- Parks:
  - Central Park: denser groves between the lawns, an understory of shrubs in the woods,
    flowering shrub borders along the paths, and flower beds at the gates.
  - Yoyogi and Shiba: a shrub understory.
  - Pocket parks: a ring of trees and shrubs and a flower bed, instead of six trees on grass.
- Slightly stronger daytime sky light, so the narrower lanes stay readable.
- Fixes found while testing:
  - Station canopies: the pale panels under the roof were never drawn (the box was built
    with no faces), so the canopy undersides looked like dark sky. They now render.
  - Horizon: the painted range of hills in the sky ran all the way round the horizon and was
    darker than the fog. Where the fully fogged mainland stood in front of it, it looked like
    a skyline floating above the sea. The foot of the hills now fades into the same haze, the
    crest stays faint (except the snow peak in the west-south-west), and there are no hills
    over the open sea to the south.

### Files
- New: `src/world/geo.js`, `src/world/shore.js`, `src/world/lines.js`,
  `src/world/centralpark.js`, `src/world/clutter.js`.
- Changed: `layout.js`, `data.js`, `buildings.js`, `world.js`, `collision.js`, `rail.js`,
  `specials.js`, `dress.js`, `facade.js`, `props2.js`, `roof.js`, `vehicles.js`,
  `gfx/textures.js`, `gfx/materials.js`, `gfx/builder.js`, `gfx/signs.js`, `gfx/sky.js`,
  `gfx/water.js`, `ui/hud.js`, `main.js`, `player/player.js`.

### Systems introduced or affected
- **Geography fields** (`geo.js`). Signed distance fields on a 2 m grid for the coast,
  water and curved roads. They drive:
  - the ground cut in the city shader;
  - the ground height used for collision;
  - which lots survive in the layout.
- **Railway builder** (`lines.js`). It builds the static geometry and the oriented
  colliders, using capsule segments so that diagonal decks, stairs and platforms are
  walkable.
- **Cut-out material flag** (`F_CUTOUT`). Chain-link and netting are see-through.
- **Per-sign frames for far signs.** A building can carry signs on any face.
- **Street-front clutter** (`clutter.js`). It runs in the near-detail tier, so it costs
  nothing outside the streaming radius.

### Testing
- Headless Chromium (SwiftShader) screenshot passes, by day and at night. They covered:
  - Shinjuku, Kabukichō, Akihabara, Kōenji, Yanaka, Kagurazaka and Setagaya at street level;
  - Shinjuku and Central Park from the air;
  - Central Park at ground level;
  - the railway pass: elevated stations, platforms, a ground station, a level crossing, the
    freight yard, subway entrances and the Odaiba line;
  - lanes and alleys in Shinjuku, Meguro and Togoshi, Kabukichō by day, Ikebukuro at street
    level and from the air;
  - the horizon over the bay, out to the open sea and towards the snow peak.
- Layout statistics script (per district: lot cover, building cover, building mix,
  heights, road widths) before and after the density pass.
- Saves: the stored position goes through the existing safe-spot search, so an old save
  never spawns inside one of the new buildings.

### Performance
- Static geometry grew from about 2.5 M to about 3.4 M triangles (more buildings, the
  park). Street clutter and signs are streamed with the near-detail chunks.
- Load time in the headless test is about 20–24 s, the same as before the density pass.

### Limitations and remaining issues
- There are no trains, only the infrastructure for them. The subway is entrances only:
  there is no underground level.
- Lanes between the tower podiums in the neon districts have signs and service clutter,
  but less than the small districts.
- The mainland across the water is fully fogged by day. It shows as a pale silhouette, not
  as detailed buildings.
