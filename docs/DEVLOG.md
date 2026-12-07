# Tokyo Nights: development log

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
