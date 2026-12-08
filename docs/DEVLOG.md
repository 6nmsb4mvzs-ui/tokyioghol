# Tokyo Nights: development log

## v0.10.1: no see-through ground, and no parts built through walls

### What changed

**See-through holes along curved roads and railways**
- The cut texture that opens the street grid and the land base under a curved road or
  railway opened more than the road or railway drew:
  - round caps past each end of a way (and a round joint at the next vertex where the end
    segment is short), while the way's own surface stops square;
  - whole pavement quads left out where one corner touched a grid street, and whole rail
    segments drawn as a level crossing where their midpoint did.
- The fixes:
  - the cut texture now uses its own square-ended field, clipped at the end planes;
  - pavements and ballast are decided per 1 m piece and left out only where the street is;
  - ways get a short apron past their ends;
  - the outer edge of a curved road's pavement goes down as a low embankment wall;
  - in the mountains the collision follows the road surface inside a way's corridor.
- A city-wide audit samples every way: 4,459 points over nothing before, 53 after, none
  of them see-through.

**Parts clipping into walls: a free-space system (`src/world/kit.js`)**
- Every building knows the shells around it: its own and its block neighbours', at their
  heights relative to its own pad.
- Each part checks the box it needs against those shells and against the space already
  claimed, then claims its own space.
- The order:
  1. Parts that are always drawn claim first: blade signs, floor signs, the fire stair,
     wall ads.
  2. The near detail (awnings, steps, stairs, balconies, AC units, cars) fits around them.
  3. The close dressing (window trims, drainpipes, meters, vents, conduits) fits around
     both.
- A part that doesn't fit gets shorter, moves along the wall, or is left out.
- Low parts in front of a lot stand on the ground, not the pad, so a neighbour on a higher
  pad counts as in the way whatever the pad heights say.

**What changed, by part**
- **Blade signs** move to the other corner when a neighbour or another blade is in the way,
  or are left out. Their LED screens follow them.
- **Rooftop billboards** are left out where their back lattice would run into a taller
  part of the building. Hotel neon strips break around blade-sign brackets.
- **Awnings, entrance canopies and machiya eaves** are as deep as the street front allows,
  and shorter where a neighbour stands further forward.
- **Wall ads** stay off apartment blocks' corridor and balcony sides.
- **Houses** were rebuilt around the carport:
  - the car is placed first, where it fits;
  - the gate and the garden-wall gaps follow it;
  - the door goes between the ground-floor windows;
  - the balcony, tree, pots, AC unit and bicycle each check for room.
- **AC units and stacks** on walls are checked for room. On the back walls of apaato
  blocks they now sit against the wall, not mostly inside it.
- **Vending machines, bicycles, crates, lantern rows, doorsteps and parking barriers** are
  checked for room.
- **Rooftop kit** keeps clear of taller parts of the building. Condenser ducts run only
  where their whole run is clear.
- **Fire stairs:** the treads leave room for the corner columns.
- **Field crop rows** stop short of the tool shed.
- **Wall dressing** (window trims, under-window AC units, drainpipes, meters, vents,
  condensers, conduits) checks for room. Drainpipes shift along the wall to find space,
  and go straight into the ground where a garden wall stands close.
- **Street side:**
  - Utility poles on lanes without a pavement used to stand inside walls built right at
    the street edge. They now step out into the lane, and their crossarms, transformers
    and cable clamps reach toward the road.
  - Street lamps, signal arms, traffic mirrors, vending rows and bike racks check the
    buildings around them.
  - Bridge railings and lamps stop short of buildings at the bridge ends.
- **Slope fences** are trimmed where a wall stands on the pad edge.

### Files
- Changed:
  - `src/world/kit.js` (free space: `shellsAround`, `isClear`, `claim`);
  - `src/world/buildings.js` (static claims, sign settling, fitted parts);
  - `src/world/dress.js` (free space on walls);
  - `src/world/world.js` (street furniture, poles, signals, bridges);
  - `src/world/cables.js` (pole arms and clamps);
  - `src/world/roof.js`, `src/world/slopes.js`, `src/world/props2.js` and
    `src/world/layout.js`;
  - the ground cut and way edges in the hole fix (commit `1a4bae0`).

### Testing
- **Clipping audit** (headless, all 1,035 chunks with buildings):
  - It records every box, rounded box, quad and sign drawn by the building detail, the
    static signs, the wall dressing and the street furniture.
  - Each one is tagged with the function and line that drew it and the building it
    belongs to.
  - Each part is tested against every building shell around it and against the other
    parts of its building.

  | Check | v0.10.0 | v0.10.1 |
  | --- | --- | --- |
  | Parts inside a neighbouring building | 3,825 | 1 |
  | Parts deep inside their own building | 1,231 | 0 |
  | Shells of two buildings overlapping | 0 | 0 |
  | Overlaps between features of one building | 97,242 | 76,969 |

  - The one neighbour hit left is the bar of a passage gate sign, meant to be fixed into
    the walls on both sides.
  - The remaining overlaps between features of one building are joins (stair treads into
    their stringers, tank legs in their stands, parapet coping under billboard legs, AC
    units against brackets), all within the same surface or less than 12 cm.
- **Detail kept:**
  - In six sample districts, 7.6% fewer parts are drawn than in v0.10.0.
  - Most are wall dressing that ran through balconies, wall ads, awnings, garden walls or
    neighbours, and ground AC units that had no room beside the wall.
- **Before and after screenshots** of spots the audit found:
  - an awning through a neighbour;
  - a blade sign through the next building;
  - rooftop kit under a billboard;
  - a house with its car and gate;
  - a corner lamp.
- No console errors.

### Performance
- Headless SwiftShader (software rendering), both builds run back to back on the same
  machine. Frame tick average / 95th percentile, v0.10.0 → v0.10.1:
  - night sprint, Shinjuku: 17.5 / 40.3 ms → 16.0 / 31.7 ms;
  - street fly-through at 25 m per frame (streaming stress): 23.9 / 46.4 ms → 23.9 /
    40.8 ms. World update (chunk building) averages 8.1 ms in both; its 95th percentile
    is 17.6 → 14.2 ms.
- The machine was busier than for the v0.10.0 timings below, so compare these numbers
  with each other, not with those.
- Load time: 26.3 s in both (headless).

### Limitations and remaining issues
- The audit checks boxes. Thin round parts (pipes, cables, wheels) are checked through the
  boxes of the parts they belong to, not one by one.
- Parts that don't fit are left out rather than redesigned, so a few facades are a little
  plainer than before.

## v0.10.0: hills, valleys and mountains, wind, rain drips and spatial audio

### What changed

**Terrain (new `src/world/terrain.js`)**
- **Natural relief by district:**
  - residential areas get hills, valleys and scarps;
  - commercial, industrial, port, waterfront and park land stays nearly flat;
  - the coast is raised above the sea wall;
  - mountain massifs on the island's edges close off the play area. The highest is 161 m.
    The landmark parks and temple grounds (Yoyogi, Central Park, Shiba, Asakusa) stay flat.
- **Grading:**
  - junction heights are slope-limited by road class: the steepest piece of street is 18%
    and the highest street is at 28.5 m;
  - each block is a Coons patch between its four streets;
  - each lot gets a flat pad (14,614 of them; the highest is at 28.7 m), with a retaining
    wall wherever the pad is cut into or raised above the slope.
- **Everything is lifted onto the ground** (`MeshBuilder.setLift`):
  - ground surfaces are tessellated until they follow the terrain within 2.5 cm, in
    pieces no longer than 12 m;
  - a building and its dressing sit on their pad; anything above head height (awnings,
    signs, balconies over the pavement) follows the pad; low things outside the lot stand
    on the ground;
  - rising damp and grime start at each wall's own foot (each vertex carries its ground
    height for the shader).
- **Collision, travel and reflections follow the terrain:**
  - the player can't walk up ground steeper than about 42° or step up more than a stair
    step, and slides along retaining walls instead of sticking;
  - on the mountains the collision follows the drawn 4 m triangles, not the smoother
    surface between them;
  - the wet-street mirror plane is the street under the camera.
- **Mountains (`src/world/shore.js`):**
  - ground cover by height and slope: bare rock, grass, broadleaf wood, cedar plantation,
    forest floor and scrub;
  - closed woods are drawn as canopy clumps (one lumpy crown for a few trees), with cedar
    stands, single trees along the edges and bare crags on steep faces;
  - hazy ranges rise behind the mainland towns to the north, east and west.
- **Summit lookouts:** each real mountain top gets a timber deck with:
  - railings, and an open pavilion with a lamp;
  - benches, coin binoculars and a name board;
  - steps down the back, colliders, and a clearing in the woods around it.

**Slope details (new `src/world/slopes.js`)**
- Entrance steps up to raised pads: 18 cm risers and 30 cm treads, in a straight or a side
  flight.
- Railings or concrete-block walls along high pad edges, with colliders.
- Weep holes in tall retaining walls.

**Wind (no per-object scripts)**
- Each vertex can carry a 4-bit flex weight. The city, sign and decal shaders move flexible
  vertices with the wind:
  - cables sag and sway by span and slack;
  - paper lanterns and nobori banners swing from their tops;
  - loose posters flap along their normal.

**Rain**
- Wet foliage darkens and shines, and walls darken toward their foot (puddles were
  already there).
- Rain drips off awning edges near the player. The drops are a pool of 220 line segments.

**Spatial audio (`src/audio/audio.js`)**
- Builders register sound emitters as they place things:
  - vending machines;
  - wall AC units;
  - transformers and utility cabinets (electrical hum);
  - awning drips.
- Small pools of Web Audio panners per kind (three vending machines, three AC units, two
  hums) follow the nearest emitters. Drips are one-shot sounds.
- Trains pass along the real railway lines (sound only), water laps near canals and the
  shore, and the rain has its own layer.

**Placement fixes from the audit**
- Ground drawn a hair under street level (the land base at −5 cm) followed the terrain
  only 98.6% of the way, because the lift fades out below ground for river and sea beds.
  On a 14 m hill that is 20 cm. The fade now starts at −0.6 m.
- Where two lots meet, the player stands on the higher pad, because the wall between them
  is drawn right there.
- Long colliders on slopes are cut into 3 m pieces.

### Files
- New: `src/world/terrain.js`, `src/world/slopes.js`.
- Changed:
  - `src/gfx/builder.js` (lift, tessellation, flex and ground-reference vertex data);
  - `src/gfx/materials.js` (wind, damp band, wet foliage and walls);
  - `src/gfx/weather.js` (drips) and `src/gfx/render.js` (reflection plane);
  - `src/audio/audio.js` (spatial emitters, trains, water);
  - `src/world/shore.js` (land base, mountains, forest, summit decks, ranges);
  - `src/world/world.js`, `kit.js`, `layout.js`, `collision.js`, `buildings.js`,
    `props.js`, `props2.js`, `cables.js`, `dress.js`;
  - `src/player/player.js` (slope and wall limits) and `src/main.js`.

### Testing
- **Placement audit** (headless): the static and near tiers are built around five hilly
  areas, rays are cast straight down at 1,881 random points, and the first visible surface
  is compared with the collision ground. Surfaces the shader cuts away are ignored.
  - Before the fixes: 31 points where the player would float more than 15 cm, and 2 where
    visible ground was above the player.
  - After: 8 floats and 0 sinks. Each of the 8 was checked:
    - six are on curved roads and the riverside, whose surfaces the headless audit does not
      build; screenshots show solid ground;
    - two are within 2 cm of a raised pad's edge, where the player stands on the pad.
- **In-game screenshots:**
  - forested mountains, and the summit decks at Hayama and Kitayama;
  - entrance steps, railings and block walls;
  - rain at night and in a storm, and dusk;
  - the aerial view with the horizon ranges;
  - the viaduct at its lowest clearance (4.5 m), a river quay, Asakusa and Yoyogi on flat
    ground;
  - the audit points.
- No console errors. The sound emitters register, and the AudioContext runs.

### Performance
- Headless SwiftShader (software rendering), frame tick average / 95th percentile, v0.9.0
  → v0.10.0:
  - night sprint, Shinjuku: 12.9 / 26.1 ms → 12.5 / 23.6 ms. World update 2.1 → 0.7 ms.
  - street fly-through at 25 m per frame (streaming stress): 16.3 / 31.7 ms → 18.7 /
    32.3 ms. Chunk building is about 25% more work (world update 5.0 → 6.3 ms), because
    of the slope details, tessellated ground and denser dressing.
  - rain starting at night: 10.6 / 13.7 ms → 10.9 / 17.3 ms.
  - dusk transition: 10.1 / 14.6 ms in both versions.
  - new: walking uphill in the rain at night, 8.9 / 14.6 ms; flying over the mountains,
    13.3 / 20.4 ms.
- Shader compiles during play: still none.
- Static tier: 5.36 M triangles, built in 8.3 s headless. The forest is drawn as canopy
  clumps merged into the static meshes, not as single trees.
- Audio uses at most 8 looping panners whatever the number of emitters. Wind and drips run
  on the GPU or in one shared pool.

### Limitations and remaining issues
- 127 lots whose front wall is 3 m or more above the pavement get no entrance steps. They
  read as buildings on a podium.
- Wet-street reflections use one mirror plane at the street under the camera. On a slope
  they are approximate.
- Mountain collision is exact on the drawn triangles, but trees and crags on the mountains
  have no colliders.
- All timings come from software rendering. Timings on a real GPU have not been measured.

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
